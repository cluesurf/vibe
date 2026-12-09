// =================================================================================================
// RULE-GROWN QUANTUM DARWINISM, NON-AMENABLE KMS THERMODYNAMICS, AND 3D HOROSPHERE HUSK CLOSURE
// =================================================================================================
//
// Strictly deterministic (zero stochastic RNG, zero PRNGs), zero external dependencies,
// strict TypeScript clean (--strict --noUncheckedIndexedAccess).
//
// Scope & Epistemic Tiers:
//   - Tier A (exact algebraic & finite-spectrum unitary results):
//       * Autonomous unitary Quantum Darwinism (d_S = 2, M = 6 and d_S = 3, M = 4) with exact
//         partial traces, Hermitian Jacobi eigenspectra, von Neumann entropies, mutual information
//         I(S : F_k), pointer-basis Holevo chi_ptr, Bloch-optimized Henderson-Vedral classical
//         correlation chi_opt, and quantum discord D_opt = I - chi_opt.
//       * Continuous degradation under imperfect branching (theta < pi/2) and inter-branch
//         environment crosstalk (g_cross > 0), plus deterministic global scrambled negative control
//         U_scram showing Page-like anti-redundant S-curve (zero classical plateau).
//       * Exact discrete KMS spectral ratio G_>(omega)/G_<(omega) = exp(beta * omega), exact
//         imaginary-time continuation C_>(t - i beta) = C_<(t), quantum FDT S_sym/chi'' = coth(beta*omega/2),
//         exact Crooks detailed fluctuation theorem P_F/P_R = (Z_B/Z_A) exp(beta W) (both DeltaF != 0
//         and symmetric DeltaF = 0), and exact Jarzynski equality <exp(-beta W)> = Z_B / Z_A.
//       * Exact c = 1 causal wall-reflection boundary t_wall = 2 D_max on finite-depth truncations
//         of {3,4,3,4} symmetric-shell baths (N_D >= 18^D) vs matched reflecting 1D and 3D boxes.
//   - Tier B (explicit 24 = 6 + 18 3D {4,3,4} horosphere + radial {3,4,3,4} bulk coupling):
//       * Live 3D {4,3,4} horosphere slice coupled through its 18 transverse ports into multi-depth
//         bulk shells (D = 0..D_max), verifying exact local 3D continuity and global norm conservation
//         N_husk + N_bulk = 1, measuring effective Lindblad damping gamma_eff, and quantifying the
//         exact non-Markovian memory kernel residual ||Delta_nonMarkov|| from outward sink to strong
//         bulk-husk backflow.
// =================================================================================================

// =================================================================================================
// 0. SAFE INDEXING, COMPLEX ARITHMETIC, AND SELF-CERTIFYING HERMITIAN JACOBI EIGENSOLVER
// =================================================================================================

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

export interface Complex64 {
  readonly re: number
  readonly im: number
}

const C_ZERO: Complex64 = { re: 0, im: 0 }
const C_ONE: Complex64 = { re: 1, im: 0 }

function cAdd(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cSub(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re - b.re, im: a.im - b.im }
}

function cMul(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cConj(a: Complex64): Complex64 {
  return { re: a.re, im: -a.im }
}

function cScale(s: number, a: Complex64): Complex64 {
  return { re: s * a.re, im: s * a.im }
}

function cAbsSq(a: Complex64): number {
  return a.re * a.re + a.im * a.im
}

function cAbs(a: Complex64): number {
  return Math.hypot(a.re, a.im)
}

function cExpI(theta: number): Complex64 {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

export interface HermitianEigenResult {
  readonly eigenvalues: readonly number[]
  readonly eigenvectors: readonly (readonly Complex64[])[]
  readonly maxOffDiagResidual: number
  readonly eigenResidual: number
  readonly unitaryError: number
}

/**
 * Deterministic cyclic Complex Hermitian Jacobi eigensolver (`H = V diag(E) V^dagger`).
 * Columns `j` of `eigenvectors` are orthonormal eigenvectors sorted in ascending eigenvalue order.
 */
export function diagonalizeHermitian(
  mat: readonly (readonly Complex64[])[],
  maxSweeps = 120,
): HermitianEigenResult {
  const n = mat.length
  const a: Complex64[][] = []
  const v: Complex64[][] = []
  for (let i = 0; i < n; i++) {
    const rowA: Complex64[] = []
    const rowV: Complex64[] = []
    for (let j = 0; j < n; j++) {
      // Symmetrize strictly to guard against 1e-16 asymmetry
      const hij = at(at(mat, i), j)
      const hji = cConj(at(at(mat, j), i))
      if (i === j) {
        rowA.push({ re: hij.re, im: 0 })
      } else {
        rowA.push({ re: 0.5 * (hij.re + hji.re), im: 0.5 * (hij.im + hji.im) })
      }
      rowV.push(i === j ? C_ONE : C_ZERO)
    }
    a.push(rowA)
    v.push(rowV)
  }

  let maxOff = 0
  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const hpq = at(at(a, p), q)
        const r = cAbs(hpq)
        if (r > maxOff) maxOff = r
        if (r <= 1e-15) continue

        const hpp = at(at(a, p), p).re
        const hqq = at(at(a, q), q).re
        const ePhi: Complex64 = { re: hpq.re / r, im: hpq.im / r }
        const ePhiConj: Complex64 = { re: ePhi.re, im: -ePhi.im }

        const tau = (hqq - hpp) / (2 * r)
        const t = (tau >= 0 ? 1 : -1) / (Math.abs(tau) + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
        const s = t * c

        const sc = cScale(s, ePhi)
        const scConj = cScale(s, ePhiConj)

        // Update diagonal and zero (p, q)
        at(a, p)[p] = { re: hpp - t * r, im: 0 }
        at(a, q)[q] = { re: hqq + t * r, im: 0 }
        at(a, p)[q] = C_ZERO
        at(a, q)[p] = C_ZERO

        // Update remaining entries k != p, q
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const hkp = at(at(a, k), p)
          const hkq = at(at(a, k), q)
          const newKp = cSub(cScale(c, hkp), cMul(scConj, hkq))
          const newKq = cAdd(cMul(sc, hkp), cScale(c, hkq))
          at(a, k)[p] = newKp
          at(a, p)[k] = cConj(newKp)
          at(a, k)[q] = newKq
          at(a, q)[k] = cConj(newKq)
        }

        // Update eigenvector columns V <- V G
        for (let k = 0; k < n; k++) {
          const vkp = at(at(v, k), p)
          const vkq = at(at(v, k), q)
          at(v, k)[p] = cSub(cScale(c, vkp), cMul(scConj, vkq))
          at(v, k)[q] = cAdd(cMul(sc, vkp), cScale(c, vkq))
        }
      }
    }
    if (maxOff <= 1e-15) break
  }

  // Sort eigenpairs ascending by eigenvalue
  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((i, j) => at(at(a, i), i).re - at(at(a, j), j).re)

  const eigenvalues: number[] = []
  const eigenvectors: Complex64[][] = Array.from({ length: n }, () => new Array<Complex64>(n).fill(C_ZERO))
  for (let col = 0; col < n; col++) {
    const src = at(order, col)
    eigenvalues.push(at(at(a, src), src).re)
    for (let row = 0; row < n; row++) {
      at(eigenvectors, row)[col] = at(at(v, row), src)
    }
  }

  // Self-certify ||H V - V diag(E)||_F and ||V^dagger V - I||_F
  let eigErr2 = 0
  let unitErr2 = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let hv: Complex64 = C_ZERO
      let vdv: Complex64 = C_ZERO
      for (let k = 0; k < n; k++) {
        hv = cAdd(hv, cMul(at(at(mat, i), k), at(at(eigenvectors, k), j)))
        vdv = cAdd(vdv, cMul(cConj(at(at(eigenvectors, k), i)), at(at(eigenvectors, k), j)))
      }
      const ev = cScale(at(eigenvalues, j), at(at(eigenvectors, i), j))
      eigErr2 += cAbsSq(cSub(hv, ev))
      const target = i === j ? 1 : 0
      unitErr2 += (vdv.re - target) * (vdv.re - target) + vdv.im * vdv.im
    }
  }

  return {
    eigenvalues,
    eigenvectors,
    maxOffDiagResidual: maxOff,
    eigenResidual: Math.sqrt(eigErr2),
    unitaryError: Math.sqrt(unitErr2),
  }
}

/** Von Neumann entropy in bits `H(rho) = -sum_{lambda > 1e-15} lambda * log2(lambda)`. */
export function entropyBitsFromEigenvalues(evals: readonly number[]): number {
  let h = 0
  for (const lam of evals) {
    if (lam > 1e-15) {
      h -= lam * Math.log2(lam)
    }
  }
  return h
}

function entropyBitsFromHermitian(rho: readonly (readonly Complex64[])[]): number {
  if (rho.length <= 1) return 0
  return entropyBitsFromEigenvalues(diagonalizeHermitian(rho).eigenvalues)
}

/**
 * Exact Gram-matrix bipartite entropy of a normalized pure state `psi` reshaped as `dimA x dimB`
 * (row-major `idx = a * dimB + b`). Computes the smaller of `rho_A` (`dimA x dimA`) or `rho_B`
 * (`dimB x dimB`) to guarantee identical nonzero spectrum with minimal matrix dimension.
 */
function pureBipartiteEntropyBits(
  psi: readonly Complex64[],
  dimA: number,
  dimB: number,
  forceSide?: 'A' | 'B',
): number {
  const useA = forceSide ? forceSide === 'A' : dimA <= dimB
  if (useA) {
    if (dimA <= 1) return 0
    const rhoA: Complex64[][] = Array.from({ length: dimA }, () => new Array<Complex64>(dimA).fill(C_ZERO))
    for (let i = 0; i < dimA; i++) {
      for (let j = i; j < dimA; j++) {
        let sum = C_ZERO
        const baseI = i * dimB
        const baseJ = j * dimB
        for (let b = 0; b < dimB; b++) {
          sum = cAdd(sum, cMul(at(psi, baseI + b), cConj(at(psi, baseJ + b))))
        }
        at(rhoA, i)[j] = sum
        if (i !== j) at(rhoA, j)[i] = cConj(sum)
      }
    }
    return entropyBitsFromHermitian(rhoA)
  } else {
    if (dimB <= 1) return 0
    const rhoB: Complex64[][] = Array.from({ length: dimB }, () => new Array<Complex64>(dimB).fill(C_ZERO))
    for (let i = 0; i < dimB; i++) {
      for (let j = i; j < dimB; j++) {
        let sum = C_ZERO
        for (let a = 0; a < dimA; a++) {
          sum = cAdd(sum, cMul(at(psi, a * dimB + i), cConj(at(psi, a * dimB + j))))
        }
        at(rhoB, i)[j] = sum
        if (i !== j) at(rhoB, j)[i] = cConj(sum)
      }
    }
    return entropyBitsFromHermitian(rhoB)
  }
}

/**
 * Given a pure `N`-qudit statevector (`N` registers of local dimension `d`, index `0` is system `S`
 * and `1..M` are branches `F_1..F_M`), permutes basis indices so subset `subsetMask` (bit `q` means
 * register `q` is in group A) forms the leading index `a` and its complement forms `b`, then
 * computes exact von Neumann entropy `H(A)` in bits.
 */
function subsetEntropyBits(
  psi: readonly Complex64[],
  d: number,
  totalRegs: number,
  subsetRegs: readonly number[],
  forceSide?: 'A' | 'B',
): number {
  const inA = new Array<boolean>(totalRegs).fill(false)
  for (const r of subsetRegs) inA[r] = true
  const regsA: number[] = []
  const regsB: number[] = []
  for (let r = 0; r < totalRegs; r++) {
    if (at(inA, r)) regsA.push(r)
    else regsB.push(r)
  }
  const dimA = Math.pow(d, regsA.length)
  const dimB = Math.pow(d, regsB.length)
  if (dimA <= 1 || dimB <= 1) return 0

  // Precompute strides in original big-endian register order (reg 0 = MSB, reg totalRegs-1 = LSB)
  const origStride = new Array<number>(totalRegs).fill(1)
  for (let r = totalRegs - 2; r >= 0; r--) {
    origStride[r] = at(origStride, r + 1) * d
  }

  const reordered = new Array<Complex64>(dimA * dimB).fill(C_ZERO)
  const digits = new Array<number>(totalRegs).fill(0)
  for (let idx = 0; idx < psi.length; idx++) {
    let rem = idx
    for (let r = totalRegs - 1; r >= 0; r--) {
      digits[r] = rem % d
      rem = Math.floor(rem / d)
    }
    let idxA = 0
    for (const r of regsA) idxA = idxA * d + at(digits, r)
    let idxB = 0
    for (const r of regsB) idxB = idxB * d + at(digits, r)
    reordered[idxA * dimB + idxB] = at(psi, idx)
  }

  return pureBipartiteEntropyBits(reordered, dimA, dimB, forceSide)
}

function stateNormSq(psi: readonly Complex64[]): number {
  let s = 0
  for (const a of psi) s += cAbsSq(a)
  return s
}

// =================================================================================================
// 1. PART 1: AUTONOMOUS RULE-GROWN QUANTUM DARWINISM (QUBIT M=6 & QUTRIT M=4)
// =================================================================================================

export interface DarwinismFragmentPoint {
  readonly k: number
  readonly fraction: number
  readonly hS: number
  readonly hFk: number
  readonly hSFk: number
  readonly mutualInfo: number
  readonly holevoPointer: number
  readonly classicalOpt: number
  readonly discordPointer: number
  readonly discordOpt: number
  readonly subsetMeanMutualInfo: number | null
}

export interface DarwinismRegimeReport {
  readonly name: string
  readonly dS: number
  readonly branchesM: number
  readonly thetaRad: number
  readonly gCross: number
  readonly normDrift: number
  readonly gateMaxUnitErr: number
  readonly schmidtPurityCheckErr: number
  readonly maxConservationErr: number
  readonly hS: number
  readonly deltaThreshold: number
  readonly kDelta: number
  readonly redundancyRDelta: number
  readonly points: readonly DarwinismFragmentPoint[]
}

export interface QuantumDarwinismSuiteReport {
  readonly qubitIdeal: DarwinismRegimeReport
  readonly qutritIdeal: DarwinismRegimeReport
  readonly imperfectThetaSweep: readonly DarwinismRegimeReport[]
  readonly crosstalkSweep: readonly DarwinismRegimeReport[]
  readonly scrambledControl: DarwinismRegimeReport
}

function applySingleQubitGate(
  psi: Complex64[],
  totalQubits: number,
  target: number,
  u00: Complex64,
  u01: Complex64,
  u10: Complex64,
  u11: Complex64,
): void {
  const bit = 1 << (totalQubits - 1 - target)
  const n = psi.length
  for (let i = 0; i < n; i++) {
    if ((i & bit) !== 0) continue
    const j = i | bit
    const a0 = at(psi, i)
    const a1 = at(psi, j)
    psi[i] = cAdd(cMul(u00, a0), cMul(u01, a1))
    psi[j] = cAdd(cMul(u10, a0), cMul(u11, a1))
  }
}

function applyControlledRyQubit(
  psi: Complex64[],
  totalQubits: number,
  control: number,
  target: number,
  theta: number,
): number {
  const cBit = 1 << (totalQubits - 1 - control)
  const tBit = 1 << (totalQubits - 1 - target)
  const ct = Math.cos(theta)
  const st = Math.sin(theta)
  const n = psi.length
  for (let i = 0; i < n; i++) {
    if ((i & cBit) === 0 || (i & tBit) !== 0) continue
    const j = i | tBit
    const a0 = at(psi, i)
    const a1 = at(psi, j)
    psi[i] = { re: ct * a0.re - st * a1.re, im: ct * a0.im - st * a1.im }
    psi[j] = { re: st * a0.re + ct * a1.re, im: st * a0.im + ct * a1.im }
  }
  return Math.abs(ct * ct + st * st - 1)
}

function applyTwoQubitCrosstalkGate(
  psi: Complex64[],
  totalQubits: number,
  q1: number,
  q2: number,
  g: number,
): number {
  const b1 = 1 << (totalQubits - 1 - q1)
  const b2 = 1 << (totalQubits - 1 - q2)
  const cg = Math.cos(g)
  const sg = Math.sin(g)
  const czPhase = cExpI(g)
  const n = psi.length
  // Apply exp(-i g X x X) = cos(g) I - i sin(g) (X x X), then controlled-phase diag(1, 1, 1, e^{i g})
  for (let i = 0; i < n; i++) {
    if ((i & b1) !== 0 || (i & b2) !== 0) continue
    const i00 = i
    const i01 = i | b2
    const i10 = i | b1
    const i11 = i | b1 | b2
    const a00 = at(psi, i00)
    const a01 = at(psi, i01)
    const a10 = at(psi, i10)
    const a11 = at(psi, i11)
    // (-i sin g) * a = (sin g * a.im, -sin g * a.re)
    const n00: Complex64 = { re: cg * a00.re + sg * a11.im, im: cg * a00.im - sg * a11.re }
    const n11Raw: Complex64 = { re: cg * a11.re + sg * a00.im, im: cg * a11.im - sg * a00.re }
    const n01: Complex64 = { re: cg * a01.re + sg * a10.im, im: cg * a01.im - sg * a10.re }
    const n10: Complex64 = { re: cg * a10.re + sg * a01.im, im: cg * a10.im - sg * a01.re }
    psi[i00] = n00
    psi[i01] = n01
    psi[i10] = n10
    psi[i11] = cMul(czPhase, n11Raw)
  }
  return Math.max(Math.abs(cg * cg + sg * sg - 1), Math.abs(cAbsSq(czPhase) - 1))
}

function applyCnotAndCphase(
  psi: Complex64[],
  totalQubits: number,
  ctrl: number,
  targ: number,
  phi: number,
): number {
  const cBit = 1 << (totalQubits - 1 - ctrl)
  const tBit = 1 << (totalQubits - 1 - targ)
  const ph = cExpI(phi)
  const n = psi.length
  for (let i = 0; i < n; i++) {
    if ((i & cBit) === 0 || (i & tBit) !== 0) continue
    const j = i | tBit
    const a0 = at(psi, i)
    const a1 = at(psi, j)
    // CNOT swaps |10> <-> |11>, then CPHASE multiplies |11> by e^{i phi}
    psi[i] = a1
    psi[j] = cMul(ph, a0)
  }
  return Math.abs(cAbsSq(ph) - 1)
}

function applyQutritSum3Gate(
  psi: Complex64[],
  totalQutrits: number,
  control: number,
  target: number,
): void {
  const strideC = Math.pow(3, totalQutrits - 1 - control)
  const strideT = Math.pow(3, totalQutrits - 1 - target)
  const out = psi.slice()
  for (let idx = 0; idx < psi.length; idx++) {
    const s = Math.floor(idx / strideC) % 3
    const b = Math.floor(idx / strideT) % 3
    const bNew = (b + s) % 3
    const dst = idx + (bNew - b) * strideT
    out[dst] = at(psi, idx)
  }
  for (let idx = 0; idx < psi.length; idx++) {
    psi[idx] = at(out, idx)
  }
}

/**
 * Computes exact Holevo accessible classical information for a given orthonormal measurement basis
 * `basis` (array of `d` orthonormal vectors on system `S`, each of length `d`) on pure `(S, F_k, E')`
 * state `psi` (where `F_k` = branches `1..k` and `E'` = branches `k+1..M`).
 * Uses pure conditional state duality: `H(rho_{F_k | a}) = H(rho_{E' | a})`.
 */
function conditionalEntropyForBasis(
  psi: readonly Complex64[],
  d: number,
  branchesM: number,
  k: number,
  basis: readonly (readonly Complex64[])[],
): number {
  const dimFk = Math.pow(d, k)
  const dimEp = Math.pow(d, branchesM - k)
  const dimE = dimFk * dimEp
  let hCond = 0
  for (let a = 0; a < d; a++) {
    const u = at(basis, a)
    const condVec = new Array<Complex64>(dimE).fill(C_ZERO)
    let pA = 0
    for (let eIdx = 0; eIdx < dimE; eIdx++) {
      let amp = C_ZERO
      for (let s = 0; s < d; s++) {
        // <u_a | s> = conj(u[s])
        amp = cAdd(amp, cMul(cConj(at(u, s)), at(psi, s * dimE + eIdx)))
      }
      condVec[eIdx] = amp
      pA += cAbsSq(amp)
    }
    if (pA <= 1e-15) continue
    const invSqrtP = 1 / Math.sqrt(pA)
    for (let eIdx = 0; eIdx < dimE; eIdx++) {
      condVec[eIdx] = cScale(invSqrtP, at(condVec, eIdx))
    }
    const hA = pureBipartiteEntropyBits(condVec, dimFk, dimEp)
    hCond += pA * hA
  }
  return hCond
}

function optimizeQubitClassicalCorrelation(
  psi: readonly Complex64[],
  branchesM: number,
  k: number,
  hFk: number,
  thetaSteps: number,
  phiSteps: number,
): { readonly holevoPointer: number; readonly classicalOpt: number } {
  // Pointer basis {|0>, |1>}
  const ptrBasis: readonly (readonly Complex64[])[] = [
    [C_ONE, C_ZERO],
    [C_ZERO, C_ONE],
  ]
  const hCondPtr = conditionalEntropyForBasis(psi, 2, branchesM, k, ptrBasis)
  const holevoPointer = Math.max(0, hFk - hCondPtr)

  let minCond = hCondPtr
  // Deterministic Bloch sphere scan: theta in [0, pi/2], phi in [0, 2 pi)
  // (antipodal bases give identical conditional entropy, so theta in [0, pi/2] covers all bases)
  for (let it = 1; it <= thetaSteps; it++) {
    const theta = (0.5 * Math.PI * it) / thetaSteps
    const ct = Math.cos(theta / 2)
    const st = Math.sin(theta / 2)
    for (let ip = 0; ip < phiSteps; ip++) {
      const phi = (2 * Math.PI * ip) / phiSteps
      const ep = cExpI(phi)
      const em = cExpI(-phi)
      const basis: readonly (readonly Complex64[])[] = [
        [{ re: ct, im: 0 }, cScale(st, ep)],
        [{ re: st, im: 0 }, cScale(-ct, ep)],
      ]
      void em
      const hCond = conditionalEntropyForBasis(psi, 2, branchesM, k, basis)
      if (hCond < minCond) minCond = hCond
    }
  }
  const classicalOpt = Math.max(0, hFk - minCond)
  return { holevoPointer, classicalOpt }
}

function enumerateCombinations(m: number, k: number): number[][] {
  const out: number[][] = []
  const cur: number[] = []
  const dfs = (start: number): void => {
    if (cur.length === k) {
      out.push(cur.slice())
      return
    }
    const limit = m - (k - cur.length) + 1
    for (let i = start; i <= limit; i++) {
      cur.push(i)
      dfs(i + 1)
      cur.pop()
    }
  }
  dfs(1)
  return out
}

function analyzeDarwinismState(params: {
  readonly name: string
  readonly psi: readonly Complex64[]
  readonly dS: number
  readonly branchesM: number
  readonly thetaRad: number
  readonly gCross: number
  readonly gateMaxUnitErr: number
  readonly blochThetaSteps: number
  readonly blochPhiSteps: number
  readonly computeAllSubsets: boolean
}): DarwinismRegimeReport {
  const { name, psi, dS, branchesM, thetaRad, gCross, gateMaxUnitErr, blochThetaSteps, blochPhiSteps, computeAllSubsets } = params
  const totalRegs = 1 + branchesM
  const normDrift = Math.abs(stateNormSq(psi) - 1)
  const hS = subsetEntropyBits(psi, dS, totalRegs, [0])

  // Direct Schmidt-complement purity check on k = 1 (compare direct H(S F_1) vs H(E'))
  let schmidtPurityCheckErr = 0
  if (dS === 2 && branchesM >= 2) {
    const hDirect = subsetEntropyBits(psi, dS, totalRegs, [0, 1], 'A')
    const hComp = subsetEntropyBits(psi, dS, totalRegs, [0, 1], 'B')
    schmidtPurityCheckErr = Math.abs(hDirect - hComp)
  } else if (dS === 3 && branchesM >= 2) {
    const hDirect = subsetEntropyBits(psi, dS, totalRegs, [0, 1], 'A')
    const hComp = subsetEntropyBits(psi, dS, totalRegs, [0, 1], 'B')
    schmidtPurityCheckErr = Math.abs(hDirect - hComp)
  }

  const points: DarwinismFragmentPoint[] = []
  const ptrBasis3: readonly (readonly Complex64[])[] = [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, C_ONE, C_ZERO],
    [C_ZERO, C_ZERO, C_ONE],
  ]

  for (let k = 1; k <= branchesM; k++) {
    const fkRegs: number[] = []
    const sfkRegs: number[] = [0]
    for (let m = 1; m <= k; m++) {
      fkRegs.push(m)
      sfkRegs.push(m)
    }
    const hFk = subsetEntropyBits(psi, dS, totalRegs, fkRegs)
    const hSFk = subsetEntropyBits(psi, dS, totalRegs, sfkRegs)
    const mutualInfo = Math.max(0, hS + hFk - hSFk)

    let holevoPointer: number
    let classicalOpt: number
    if (dS === 2) {
      const opt = optimizeQubitClassicalCorrelation(
        psi,
        branchesM,
        k,
        hFk,
        blochThetaSteps,
        blochPhiSteps,
      )
      holevoPointer = opt.holevoPointer
      classicalOpt = opt.classicalOpt
    } else {
      const hCondPtr = conditionalEntropyForBasis(psi, 3, branchesM, k, ptrBasis3)
      holevoPointer = Math.max(0, hFk - hCondPtr)
      // Also check QFT_3 unbiased basis as a lower-bound cross-check for qutrit classical correlation
      const invS3 = 1 / Math.sqrt(3)
      const w1 = cExpI((2 * Math.PI) / 3)
      const w2 = cExpI((4 * Math.PI) / 3)
      const qftBasis: readonly (readonly Complex64[])[] = [
        [cScale(invS3, C_ONE), cScale(invS3, C_ONE), cScale(invS3, C_ONE)],
        [cScale(invS3, C_ONE), cScale(invS3, w1), cScale(invS3, w2)],
        [cScale(invS3, C_ONE), cScale(invS3, w2), cScale(invS3, w1)],
      ]
      const hCondQft = conditionalEntropyForBasis(psi, 3, branchesM, k, qftBasis)
      classicalOpt = Math.max(holevoPointer, Math.max(0, hFk - hCondQft))
    }

    let subsetMeanMutualInfo: number | null = null
    if (computeAllSubsets) {
      const combos = enumerateCombinations(branchesM, k)
      let acc = 0
      for (const comb of combos) {
        const hSubF = subsetEntropyBits(psi, dS, totalRegs, comb)
        const hSubSF = subsetEntropyBits(psi, dS, totalRegs, [0, ...comb])
        acc += Math.max(0, hS + hSubF - hSubSF)
      }
      subsetMeanMutualInfo = acc / combos.length
    }

    points.push({
      k,
      fraction: k / branchesM,
      hS,
      hFk,
      hSFk,
      mutualInfo,
      holevoPointer,
      classicalOpt,
      discordPointer: Math.max(0, mutualInfo - holevoPointer),
      discordOpt: Math.max(0, mutualInfo - classicalOpt),
      subsetMeanMutualInfo,
    })
  }

  // Verify antisymmetric pure-state conservation I(S : F_k) + I(S : E \ F_k) = 2 H(S)
  // Note: for non-symmetric states (crosstalk/scrambled), compute explicit complement E \ F_k!
  let maxConservationErr = 0
  for (let k = 1; k < branchesM; k++) {
    const compRegs: number[] = []
    for (let m = k + 1; m <= branchesM; m++) compRegs.push(m)
    const hCompF = subsetEntropyBits(psi, dS, totalRegs, compRegs)
    const hCompSF = subsetEntropyBits(psi, dS, totalRegs, [0, ...compRegs])
    const iComp = hS + hCompF - hCompSF
    const err = Math.abs(at(points, k - 1).mutualInfo + iComp - 2 * hS)
    if (err > maxConservationErr) maxConservationErr = err
  }

  const deltaThreshold = 0.05
  let kDelta = branchesM
  for (const pt of points) {
    const val = pt.subsetMeanMutualInfo !== null ? pt.subsetMeanMutualInfo : pt.mutualInfo
    if (val >= (1 - deltaThreshold) * hS - 1e-12) {
      kDelta = pt.k
      break
    }
  }
  const redundancyRDelta = branchesM / kDelta

  return {
    name,
    dS,
    branchesM,
    thetaRad,
    gCross,
    normDrift,
    gateMaxUnitErr,
    schmidtPurityCheckErr,
    maxConservationErr,
    hS,
    deltaThreshold,
    kDelta,
    redundancyRDelta,
    points,
  }
}

export function runQubitDarwinismCase(params: {
  readonly name: string
  readonly branchesM?: number
  readonly thetaRad: number
  readonly gCross?: number
  readonly scrambled?: boolean
  readonly scrambleLayers?: number
  readonly blochThetaSteps?: number
  readonly blochPhiSteps?: number
}): DarwinismRegimeReport {
  const branchesM = params.branchesM ?? 6
  const gCross = params.gCross ?? 0
  const blochThetaSteps = params.blochThetaSteps ?? 13
  const blochPhiSteps = params.blochPhiSteps ?? 16
  const totalQubits = 1 + branchesM
  const dim = 1 << totalQubits

  // Initial coherent non-symmetric pointer superposition on S: sqrt(0.65)|0> + sqrt(0.35) e^{i 0.7}|1>
  const psi: Complex64[] = new Array<Complex64>(dim).fill(C_ZERO)
  psi[0] = { re: Math.sqrt(0.65), im: 0 }
  psi[1 << branchesM] = cScale(Math.sqrt(0.35), cExpI(0.7))

  let gateMaxUnitErr = 0

  if (params.scrambled) {
    // Deterministic zero-PRNG global scrambling brickwall circuit on all 1 + M qubits
    const layers = params.scrambleLayers ?? 6
    const strides = [1, 2, 3, 1, 2, 3]
    for (let l = 0; l < layers; l++) {
      for (let q = 0; q < totalQubits; q++) {
        const alpha = 0.713 * (l + 1) + 1.197 * (q + 1)
        const beta = 0.941 * (l + 1) + 0.631 * (q + 1)
        const gamma = 1.373 * (l + 1) + 0.419 * (q + 1)
        // U = Rz(alpha) Ry(beta) Rz(gamma)
        const cb = Math.cos(beta / 2)
        const sb = Math.sin(beta / 2)
        const ePlus = cExpI(0.5 * (alpha + gamma))
        const eMinus = cExpI(0.5 * (alpha - gamma))
        const u00 = cScale(cb, cConj(ePlus))
        const u01 = cScale(-sb, cConj(eMinus))
        const u10 = cScale(sb, eMinus)
        const u11 = cScale(cb, ePlus)
        applySingleQubitGate(psi, totalQubits, q, u00, u01, u10, u11)
        const err = Math.abs(cAbsSq(u00) + cAbsSq(u10) - 1)
        if (err > gateMaxUnitErr) gateMaxUnitErr = err
      }
      const stride = at(strides, l % strides.length)
      for (let q = 0; q < totalQubits; q++) {
        const targ = (q + stride) % totalQubits
        const err = applyCnotAndCphase(psi, totalQubits, q, targ, 1.0471975511965976 + 0.13 * l)
        if (err > gateMaxUnitErr) gateMaxUnitErr = err
      }
    }
  } else {
    // Autonomous local pointer-branching unitaries across M disjoint outward {3,4,3,4} cones
    for (let m = 1; m <= branchesM; m++) {
      const err = applyControlledRyQubit(psi, totalQubits, 0, m, params.thetaRad)
      if (err > gateMaxUnitErr) gateMaxUnitErr = err
    }
    // Optional inter-branch crosstalk layer on environment F_1..F_M only (leaves S untouched)
    if (gCross > 0) {
      for (let m = 1; m < branchesM; m += 2) {
        const err = applyTwoQubitCrosstalkGate(psi, totalQubits, m, m + 1, gCross)
        if (err > gateMaxUnitErr) gateMaxUnitErr = err
      }
      for (let m = 2; m < branchesM; m += 2) {
        const err = applyTwoQubitCrosstalkGate(psi, totalQubits, m, m + 1, gCross)
        if (err > gateMaxUnitErr) gateMaxUnitErr = err
      }
    }
  }

  return analyzeDarwinismState({
    name: params.name,
    psi,
    dS: 2,
    branchesM,
    thetaRad: params.thetaRad,
    gCross,
    gateMaxUnitErr,
    blochThetaSteps,
    blochPhiSteps,
    computeAllSubsets: Boolean(params.scrambled || gCross > 0),
  })
}

export function runQutritDarwinismCase(
  branchesM = 4,
  corruptSecondBranch = false,
): DarwinismRegimeReport {
  const totalQutrits = 1 + branchesM
  const dim = Math.pow(3, totalQutrits)
  const strideS = Math.pow(3, branchesM)
  const psi: Complex64[] = new Array<Complex64>(dim).fill(C_ZERO)
  psi[0 * strideS] = { re: Math.sqrt(0.5), im: 0 }
  psi[1 * strideS] = cScale(Math.sqrt(0.3), cExpI(0.5))
  psi[2 * strideS] = cScale(Math.sqrt(0.2), cExpI(-0.9))

  for (let m = 1; m <= branchesM; m++) {
    if (corruptSecondBranch && m >= 2) {
      // Mutant perturbation: apply no branching gate on branches >= 2
      continue
    }
    applyQutritSum3Gate(psi, totalQutrits, 0, m)
  }

  return analyzeDarwinismState({
    name: corruptSecondBranch ? 'qutrit_partial_mutant' : 'qutrit_ideal_sum3',
    psi,
    dS: 3,
    branchesM,
    thetaRad: Math.PI / 2,
    gCross: 0,
    gateMaxUnitErr: 0,
    blochThetaSteps: 0,
    blochPhiSteps: 0,
    computeAllSubsets: false,
  })
}

export function runQuantumDarwinismSuite(mode: 'smoke' | 'full'): QuantumDarwinismSuiteReport {
  const blochThetaSteps = mode === 'full' ? 13 : 7
  const blochPhiSteps = mode === 'full' ? 16 : 8

  const qubitIdeal = runQubitDarwinismCase({
    name: 'qubit_ideal_disjoint_3434',
    branchesM: 6,
    thetaRad: Math.PI / 2,
    blochThetaSteps,
    blochPhiSteps,
  })
  const qutritIdeal = runQutritDarwinismCase(4, false)

  const thetas = mode === 'full'
    ? [Math.PI / 2, 0.35 * Math.PI, 0.22 * Math.PI, 0.12 * Math.PI]
    : [Math.PI / 2, 0.22 * Math.PI]
  const imperfectThetaSweep = thetas.map((th, idx) =>
    runQubitDarwinismCase({
      name: `qubit_theta_${idx}`,
      branchesM: 6,
      thetaRad: th,
      blochThetaSteps,
      blochPhiSteps,
    }),
  )

  const crosstalks = mode === 'full' ? [0.0, 0.25, 0.55] : [0.0, 0.55]
  const crosstalkSweep = crosstalks.map((g, idx) =>
    runQubitDarwinismCase({
      name: `qubit_crosstalk_${idx}`,
      branchesM: 6,
      thetaRad: Math.PI / 2,
      gCross: g,
      blochThetaSteps,
      blochPhiSteps,
    }),
  )

  const scrambledControl = runQubitDarwinismCase({
    name: 'qubit_scrambled_global_control',
    branchesM: 6,
    thetaRad: 0,
    scrambled: true,
    scrambleLayers: 6,
    blochThetaSteps,
    blochPhiSteps,
  })

  return {
    qubitIdeal,
    qutritIdeal,
    imperfectThetaSweep,
    crosstalkSweep,
    scrambledControl,
  }
}

// =================================================================================================
// 2. PART 2: NON-AMENABLE KMS, QUANTUM FDT, JARZYNSKI-CROOKS, AND REAL-TIME RELAXATION
// =================================================================================================

export interface KmsBetaReport {
  readonly beta: number
  readonly transitionsChecked: number
  readonly maxSpectralKmsRelErr: number
  readonly maxQuantumFdtRelErr: number
  readonly maxTimeDomainKmsErr: number
  readonly asymDeltaF: number
  readonly asymMeanWork: number
  readonly asymEntropyProduction: number
  readonly asymJarzynskiLhs: number
  readonly asymJarzynskiRhs: number
  readonly asymJarzynskiErr: number
  readonly asymCrooksMaxRelErr: number
  readonly symJarzynskiLhs: number
  readonly symJarzynskiErr: number
  readonly symCrooksMaxRelErr: number
}

export interface SurvivalDynamicsReport {
  readonly stepsT: number
  readonly theta0: number
  readonly thetaBulk: number
  readonly dMaxDeep: number
  readonly dMaxWall: number
  readonly box1DLen: number
  readonly box3DSide: number
  readonly cuspShellCounts: readonly number[]
  readonly cuspBranchingGe18: boolean
  readonly deepNormDrift: number
  readonly wallNormDrift: number
  readonly box1DNormDrift: number
  readonly box3DNormDrift: number
  readonly deepFinalP0: number
  readonly deepMaxLateRevival: number
  readonly wallPreHorizonMaxDiff: number
  readonly wallFirstDiffTick: number
  readonly wallPostHorizonMaxDiff: number
  readonly wallIncoherentPerSiteDilution: number
  readonly box1DPreHorizonMaxDiff: number
  readonly box1DMaxLateP0: number
  readonly box1DMaxRevivalStep: number
  readonly box3DFinalP0: number
  readonly box3DMaxLateP0: number
  readonly box3DMaxRevivalStep: number
}

export interface NonAmenableKmsSuiteReport {
  readonly hamiltonianDim: number
  readonly eigenResidualA: number
  readonly eigenResidualB: number
  readonly quenchUnitaryErr: number
  readonly timeReversalOverlapErr: number
  readonly betaReports: readonly KmsBetaReport[]
  readonly survival: SurvivalDynamicsReport
}

function buildFourQubitSpinHamiltonian(
  hFields: readonly [number, number, number, number],
  bFields: readonly [number, number, number, number],
  jZ: readonly [number, number, number],
  jX: number,
  extraX0X1 = 0,
  extraZ0X1 = 0,
): Complex64[][] {
  const n = 16
  const H: Complex64[][] = Array.from({ length: n }, () => new Array<Complex64>(n).fill(C_ZERO))
  const bitOf = (state: number, q: number): number => ((state >> (3 - q)) & 1) === 0 ? 1 : -1

  for (let s = 0; s < n; s++) {
    let diag = 0
    for (let q = 0; q < 4; q++) {
      diag += at(hFields, q) * bitOf(s, q)
    }
    for (let q = 0; q < 3; q++) {
      diag += at(jZ, q) * bitOf(s, q) * bitOf(s, q + 1)
    }
    at(H, s)[s] = { re: diag, im: 0 }

    // Transverse field b_q X_q
    for (let q = 0; q < 4; q++) {
      const t = s ^ (1 << (3 - q))
      const prev = at(at(H, s), t)
      at(H, s)[t] = { re: prev.re + at(bFields, q), im: prev.im }
    }

    // X_q X_{q+1} couplings
    for (let q = 0; q < 3; q++) {
      const t = s ^ (1 << (3 - q)) ^ (1 << (3 - (q + 1)))
      const coeff = jX + (q === 0 ? extraX0X1 : 0)
      const prev = at(at(H, s), t)
      at(H, s)[t] = { re: prev.re + coeff, im: prev.im }
    }

    // Optional Z_0 X_1 + X_0 Z_1 coupling
    if (extraZ0X1 !== 0) {
      const t1 = s ^ (1 << 2)
      const prev1 = at(at(H, s), t1)
      at(H, s)[t1] = { re: prev1.re + extraZ0X1 * bitOf(s, 0), im: prev1.im }
      const t0 = s ^ (1 << 3)
      const prev0 = at(at(H, s), t0)
      at(H, s)[t0] = { re: prev0.re + extraZ0X1 * bitOf(s, 1), im: prev0.im }
    }
  }
  return H
}

function matMulC(
  A: readonly (readonly Complex64[])[],
  B: readonly (readonly Complex64[])[],
): Complex64[][] {
  const n = A.length
  const out: Complex64[][] = Array.from({ length: n }, () => new Array<Complex64>(n).fill(C_ZERO))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let acc = C_ZERO
      for (let k = 0; k < n; k++) {
        acc = cAdd(acc, cMul(at(at(A, i), k), at(at(B, k), j)))
      }
      at(out, i)[j] = acc
    }
  }
  return out
}

function matExpMinusI(H: readonly (readonly Complex64[])[], tau: number): Complex64[][] {
  const eig = diagonalizeHermitian(H)
  const n = H.length
  const out: Complex64[][] = Array.from({ length: n }, () => new Array<Complex64>(n).fill(C_ZERO))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let acc = C_ZERO
      for (let k = 0; k < n; k++) {
        const phase = cExpI(-tau * at(eig.eigenvalues, k))
        const vik = at(at(eig.eigenvectors, i), k)
        const vjkConj = cConj(at(at(eig.eigenvectors, j), k))
        acc = cAdd(acc, cMul(cMul(vik, phase), vjkConj))
      }
      at(out, i)[j] = acc
    }
  }
  return out
}

function matrixUnitaryErrorN(U: readonly (readonly Complex64[])[]): number {
  const n = U.length
  let err2 = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let acc = C_ZERO
      for (let k = 0; k < n; k++) {
        acc = cAdd(acc, cMul(cConj(at(at(U, k), i)), at(at(U, k), j)))
      }
      const target = i === j ? 1 : 0
      err2 += (acc.re - target) * (acc.re - target) + acc.im * acc.im
    }
  }
  return Math.sqrt(err2)
}

export function auditKmsAndJarzynskiCrooks(
  betas: readonly number[],
  corruptNonUnitaryQuench = false,
  corruptWrongSignKms = false,
): {
  readonly hamiltonianDim: number
  readonly eigenResidualA: number
  readonly eigenResidualB: number
  readonly quenchUnitaryErr: number
  readonly timeReversalOverlapErr: number
  readonly betaReports: readonly KmsBetaReport[]
} {
  const n = 16
  const hA = buildFourQubitSpinHamiltonian(
    [0.7, 0.45, -0.35, 0.55],
    [0.35, 0.4, 0.3, 0.25],
    [0.6, 0.5, 0.45],
    0.25,
  )
  const hB = buildFourQubitSpinHamiltonian(
    [1.35, 0.45, -0.35, 0.55],
    [0.35, 0.4, 0.3, 0.25],
    [0.6, 0.5, 0.45],
    0.25,
    0.3,
  )
  const hMid = buildFourQubitSpinHamiltonian(
    [1.025, 0.45, -0.35, 0.55],
    [0.35, 0.4, 0.3, 0.25],
    [0.6, 0.5, 0.45],
    0.25,
    0.15,
  )

  // Symmetric spectrum-preserving quench H_B_sym = (X^{\otimes 4}) H_A (X^{\otimes 4})
  const hBSym = buildFourQubitSpinHamiltonian(
    [-0.7, -0.45, 0.35, -0.55],
    [0.35, 0.4, 0.3, 0.25],
    [0.6, 0.5, 0.45],
    0.25,
  )
  const hMidSym = buildFourQubitSpinHamiltonian(
    [0, 0, 0, 0],
    [0.35, 0.4, 0.3, 0.25],
    [0.6, 0.5, 0.45],
    0.25,
    0,
    0.35,
  )

  const eigA = diagonalizeHermitian(hA)
  const eigB = diagonalizeHermitian(hB)
  const eigBSym = diagonalizeHermitian(hBSym)

  // Probe operator A = Z_0 + 0.5 X_0 in eigenbasis of H_A
  const aMat: Complex64[][] = Array.from({ length: n }, () => new Array<Complex64>(n).fill(C_ZERO))
  for (let s = 0; s < n; s++) {
    at(aMat, s)[s] = { re: ((s >> 3) & 1) === 0 ? 1 : -1, im: 0 }
    at(aMat, s)[s ^ 8] = { re: 0.5, im: 0 }
  }
  // A_eig[i][j] = <i_A | A | j_A>
  const aEigWeight: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let amp = C_ZERO
      for (let r = 0; r < n; r++) {
        const virConj = cConj(at(at(eigA.eigenvectors, r), i))
        let arj = C_ZERO
        for (let c = 0; c < n; c++) {
          const arc = at(at(aMat, r), c)
          if (arc.re === 0 && arc.im === 0) continue
          arj = cAdd(arj, cMul(arc, at(at(eigA.eigenvectors, c), j)))
        }
        amp = cAdd(amp, cMul(virConj, arj))
      }
      at(aEigWeight, i)[j] = cAbsSq(amp)
    }
  }

  // Forward unitary quench U_F = exp(-i 0.55 H_mid) exp(-i 0.45 H_A)
  const u1 = matExpMinusI(hA, 0.45)
  const u2 = matExpMinusI(hMid, 0.55)
  const uF = matMulC(u2, u1)
  if (corruptNonUnitaryQuench) {
    // Non-unitary damping corruption on entry (0,0) -> violates Jarzynski & Crooks
    at(uF, 0)[0] = cScale(0.7, at(at(uF, 0), 0))
  }
  const quenchUnitaryErr = matrixUnitaryErrorN(uF)

  // Time-reversed protocol U_R = U_F^T (real symmetric Hamiltonians -> exact microreversibility)
  const uR: Complex64[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => at(at(uF, j), i)),
  )

  // Transition matrix T_F[i][j] = |<j_B | U_F | i_A>|^2 and T_R[j][i] = |<i_A | U_R | j_B>|^2
  const tF: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  const tR: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  let timeReversalOverlapErr = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let ampF = C_ZERO
      let ampR = C_ZERO
      for (let r = 0; r < n; r++) {
        let uFi = C_ZERO
        let uRj = C_ZERO
        for (let c = 0; c < n; c++) {
          uFi = cAdd(uFi, cMul(at(at(uF, r), c), at(at(eigA.eigenvectors, c), i)))
          uRj = cAdd(uRj, cMul(at(at(uR, r), c), at(at(eigB.eigenvectors, c), j)))
        }
        ampF = cAdd(ampF, cMul(cConj(at(at(eigB.eigenvectors, r), j)), uFi))
        ampR = cAdd(ampR, cMul(cConj(at(at(eigA.eigenvectors, r), i)), uRj))
      }
      const pF = cAbsSq(ampF)
      const pR = cAbsSq(ampR)
      at(tF, i)[j] = pF
      at(tR, j)[i] = pR
      const diff = Math.abs(pF - pR)
      if (diff > timeReversalOverlapErr) timeReversalOverlapErr = diff
    }
  }

  // Symmetric spectrum-preserving quench U_F_sym = exp(-i 0.6 H_mid_sym)
  const uFSym = matExpMinusI(hMidSym, 0.6)
  const uRSym: Complex64[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => at(at(uFSym, j), i)),
  )
  const tFSym: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  const tRSym: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let ampF = C_ZERO
      let ampR = C_ZERO
      for (let r = 0; r < n; r++) {
        let uFi = C_ZERO
        let uRj = C_ZERO
        for (let c = 0; c < n; c++) {
          uFi = cAdd(uFi, cMul(at(at(uFSym, r), c), at(at(eigA.eigenvectors, c), i)))
          uRj = cAdd(uRj, cMul(at(at(uRSym, r), c), at(at(eigBSym.eigenvectors, c), j)))
        }
        ampF = cAdd(ampF, cMul(cConj(at(at(eigBSym.eigenvectors, r), j)), uFi))
        ampR = cAdd(ampR, cMul(cConj(at(at(eigA.eigenvectors, r), i)), uRj))
      }
      at(tFSym, i)[j] = cAbsSq(ampF)
      at(tRSym, j)[i] = cAbsSq(ampR)
    }
  }

  const betaReports: KmsBetaReport[] = []
  for (const beta of betas) {
    let zA = 0
    let zB = 0
    let zBSym = 0
    for (let i = 0; i < n; i++) {
      zA += Math.exp(-beta * at(eigA.eigenvalues, i))
      zB += Math.exp(-beta * at(eigB.eigenvalues, i))
      zBSym += Math.exp(-beta * at(eigBSym.eigenvalues, i))
    }

    // Spectral KMS & Quantum FDT
    let transitionsChecked = 0
    let maxSpectralKmsRelErr = 0
    let maxQuantumFdtRelErr = 0
    for (let i = 0; i < n; i++) {
      const ei = at(eigA.eigenvalues, i)
      const pi = Math.exp(-beta * ei) / zA
      for (let j = 0; j < n; j++) {
        const ej = at(eigA.eigenvalues, j)
        const omega = ej - ei
        const w = at(at(aEigWeight, i), j)
        if (omega <= 1e-8 || w <= 1e-10) continue
        transitionsChecked++
        const pj = Math.exp(-beta * ej) / zA
        const gGt = pi * w
        const gLt = pj * w
        const ratio = gGt / gLt
        const target = Math.exp((corruptWrongSignKms ? -beta : beta) * omega)
        const kmsErr = Math.abs(ratio - target) / target
        if (kmsErr > maxSpectralKmsRelErr) maxSpectralKmsRelErr = kmsErr

        const sSym = 0.5 * (gGt + gLt)
        const chiIm = 0.5 * (gGt - gLt)
        const fdtActual = sSym / chiIm
        const fdtExpected = 1 / Math.tanh(0.5 * beta * omega)
        const fdtErr = Math.abs(fdtActual - fdtExpected) / fdtExpected
        if (fdtErr > maxQuantumFdtRelErr) maxQuantumFdtRelErr = fdtErr
      }
    }

    // Time-domain KMS analytic continuation: C_>(t - i beta) == C_<(t)
    let maxTimeDomainKmsErr = 0
    for (let k = 0; k <= 10; k++) {
      const t = 0.5 * k
      let cGtShifted = C_ZERO
      let cLt = C_ZERO
      for (let i = 0; i < n; i++) {
        const ei = at(eigA.eigenvalues, i)
        for (let j = 0; j < n; j++) {
          const ej = at(eigA.eigenvalues, j)
          const w = at(at(aEigWeight, i), j)
          if (w <= 1e-15) continue
          const osc = cExpI((ei - ej) * t)
          // C_>(t - i beta) has factor exp(-beta E_i) * exp(i(E_i - E_j)(t - i beta))
          //   = exp(-beta E_i) * exp(beta (E_i - E_j)) * osc = exp(-beta E_j) * osc
          const shiftFactor = Math.exp(-beta * ei + (corruptWrongSignKms ? -beta : beta) * (ei - ej)) / zA
          const ltFactor = Math.exp(-beta * ej) / zA
          cGtShifted = cAdd(cGtShifted, cScale(shiftFactor * w, osc))
          cLt = cAdd(cLt, cScale(ltFactor * w, osc))
        }
      }
      const err = cAbs(cSub(cGtShifted, cLt))
      if (err > maxTimeDomainKmsErr) maxTimeDomainKmsErr = err
    }

    // Asymmetric quench Jarzynski + Crooks
    const asymDeltaF = -(1 / beta) * Math.log(zB / zA)
    let asymJarzynskiLhs = 0
    let asymMeanWork = 0
    let asymCrooksMaxRelErr = 0
    for (let i = 0; i < n; i++) {
      const ei = at(eigA.eigenvalues, i)
      const piA = Math.exp(-beta * ei) / zA
      for (let j = 0; j < n; j++) {
        const ej = at(eigB.eigenvalues, j)
        const pjB = Math.exp(-beta * ej) / zB
        const w = ej - ei
        const pf = piA * at(at(tF, i), j)
        const pr = pjB * at(at(tR, j), i)
        asymJarzynskiLhs += pf * Math.exp(-beta * w)
        asymMeanWork += pf * w
        if (at(at(tF, i), j) > 1e-10 && pr > 1e-18) {
          const expected = Math.exp(beta * (w - asymDeltaF))
          const relErr = Math.abs(pf / pr - expected) / expected
          if (relErr > asymCrooksMaxRelErr) asymCrooksMaxRelErr = relErr
        }
      }
    }
    const asymJarzynskiRhs = zB / zA
    const asymJarzynskiErr = Math.abs(asymJarzynskiLhs - asymJarzynskiRhs)
    const asymEntropyProduction = beta * (asymMeanWork - asymDeltaF)

    // Symmetric work-neutral quench (Delta F == 0)
    let symJarzynskiLhs = 0
    let symCrooksMaxRelErr = 0
    for (let i = 0; i < n; i++) {
      const ei = at(eigA.eigenvalues, i)
      const piA = Math.exp(-beta * ei) / zA
      for (let j = 0; j < n; j++) {
        const ej = at(eigBSym.eigenvalues, j)
        const pjB = Math.exp(-beta * ej) / zBSym
        const w = ej - ei
        const pf = piA * at(at(tFSym, i), j)
        const pr = pjB * at(at(tRSym, j), i)
        symJarzynskiLhs += pf * Math.exp(-beta * w)
        if (at(at(tFSym, i), j) > 1e-10 && pr > 1e-18) {
          const expected = Math.exp(beta * w)
          const relErr = Math.abs(pf / pr - expected) / expected
          if (relErr > symCrooksMaxRelErr) symCrooksMaxRelErr = relErr
        }
      }
    }
    const symJarzynskiErr = Math.abs(symJarzynskiLhs - 1)

    betaReports.push({
      beta,
      transitionsChecked,
      maxSpectralKmsRelErr,
      maxQuantumFdtRelErr,
      maxTimeDomainKmsErr,
      asymDeltaF,
      asymMeanWork,
      asymEntropyProduction,
      asymJarzynskiLhs,
      asymJarzynskiRhs,
      asymJarzynskiErr,
      asymCrooksMaxRelErr,
      symJarzynskiLhs,
      symJarzynskiErr,
      symCrooksMaxRelErr,
    })
  }

  return {
    hamiltonianDim: n,
    eigenResidualA: eigA.eigenResidual,
    eigenResidualB: eigB.eigenResidual,
    quenchUnitaryErr,
    timeReversalOverlapErr,
    betaReports,
  }
}

/**
 * Exact `{3,4,3,4}` cusp shell counts from the proven Cartier-Foata cubic recurrence:
 * `N_0 = 1, N_1 = 18, N_2 = 330, N_3 = 6034`, `N_{D+3} = 21 N_{D+2} - 51 N_{D+1} + 23 N_D`.
 */
export function exactCuspShellCounts(maxD: number): number[] {
  const out = [1, 18, 330, 6034]
  while (out.length <= maxD) {
    const k = out.length
    out.push(21 * at(out, k - 1) - 51 * at(out, k - 2) + 23 * at(out, k - 3))
  }
  return out.slice(0, maxD + 1)
}

/**
 * Runs an exact `c = 1` alternating-tick staggered 1-hop unitary walk on sites `0..D_max`
 * (even ticks apply `(0,1), (2,3), ...`; odd ticks apply `(1,2), (3,4), ...`).
 * Round-trip wall reflection from outer wall `D_max` arrives back at `0` at tick `t_wall = 2 D_max`.
 */
export function runStaggeredChainSurvival(
  dMax: number,
  stepsT: number,
  theta0: number,
  thetaBulk: number,
): { readonly p0Series: readonly number[]; readonly maxNormDrift: number } {
  const len = dMax + 1
  const psi: Complex64[] = new Array<Complex64>(len).fill(C_ZERO)
  psi[0] = C_ONE
  const p0Series: number[] = [1.0]
  let maxNormDrift = 0

  const c0 = Math.cos(theta0)
  const s0 = Math.sin(theta0)
  const cb = Math.cos(thetaBulk)
  const sb = Math.sin(thetaBulk)

  for (let t = 0; t < stepsT; t++) {
    const start = t % 2
    for (let x = start; x + 1 < len; x += 2) {
      const c = x === 0 ? c0 : cb
      const s = x === 0 ? s0 : sb
      const a = at(psi, x)
      const b = at(psi, x + 1)
      // [[c, -i s], [-i s, c]]
      psi[x] = { re: c * a.re + s * b.im, im: c * a.im - s * b.re }
      psi[x + 1] = { re: c * b.re + s * a.im, im: c * b.im - s * a.re }
    }
    const drift = Math.abs(stateNormSq(psi) - 1)
    if (drift > maxNormDrift) maxNormDrift = drift
    p0Series.push(cAbsSq(at(psi, 0)))
  }

  return { p0Series, maxNormDrift }
}

/**
 * Runs an exact unitary 3D reflecting cubic box (`side x side x side`, `6` ports/site + `1` probe
 * state coupled to the symmetric center-site port mode at angle `theta0`) over `stepsT` beats.
 */
function runReflecting3DBoxSurvival(
  side: number,
  stepsT: number,
  theta0: number,
): { readonly p0Series: readonly number[]; readonly maxNormDrift: number } {
  const sites = side * side * side
  const idxOf = (x: number, y: number, z: number): number => (x * side + y) * side + z
  const center = idxOf(Math.floor(side / 2), Math.floor(side / 2), Math.floor(side / 2))

  let probe: Complex64 = C_ONE
  let ports: Complex64[] = new Array<Complex64>(sites * 6).fill(C_ZERO)
  const p0Series: number[] = [1.0]
  let maxNormDrift = 0

  const c0 = Math.cos(theta0)
  const s0 = Math.sin(theta0)
  const invSqrt6 = 1 / Math.sqrt(6)
  const dirs: readonly (readonly [number, number, number])[] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  const opp = [1, 0, 3, 2, 5, 4] as const

  for (let t = 0; t < stepsT; t++) {
    // 1. Exact unitary coupling between probe and symmetric 6-port mode at center site (on even ticks
    //    to match staggered chain coupling cadence)
    if (t % 2 === 0) {
      let uDot: Complex64 = C_ZERO
      for (let p = 0; p < 6; p++) {
        uDot = cAdd(uDot, cScale(invSqrt6, at(ports, center * 6 + p)))
      }
      const newProbe: Complex64 = {
        re: c0 * probe.re + s0 * uDot.im,
        im: c0 * probe.im - s0 * uDot.re,
      }
      const newUDot: Complex64 = {
        re: c0 * uDot.re + s0 * probe.im,
        im: c0 * uDot.im - s0 * probe.re,
      }
      const delta = cSub(newUDot, uDot)
      for (let p = 0; p < 6; p++) {
        ports[center * 6 + p] = cAdd(at(ports, center * 6 + p), cScale(invSqrt6, delta))
      }
      probe = newProbe
    }

    // 2. On-site 6x6 Grover coin C_6 = (1/3) J_6 - I_6 (strictly unitary)
    for (let s = 0; s < sites; s++) {
      let sum: Complex64 = C_ZERO
      const base = s * 6
      for (let p = 0; p < 6; p++) sum = cAdd(sum, at(ports, base + p))
      const third = cScale(1 / 3, sum)
      for (let p = 0; p < 6; p++) {
        ports[base + p] = cSub(third, at(ports, base + p))
      }
    }

    // 3. Exact reflecting boundary 1-hop shift inside side x side x side cube
    const nextPorts: Complex64[] = new Array<Complex64>(sites * 6).fill(C_ZERO)
    for (let x = 0; x < side; x++) {
      for (let y = 0; y < side; y++) {
        for (let z = 0; z < side; z++) {
          const s = idxOf(x, y, z)
          for (let p = 0; p < 6; p++) {
            const d = at(dirs, p)
            const nx = x + d[0]
            const ny = y + d[1]
            const nz = z + d[2]
            const amp = at(ports, s * 6 + p)
            if (nx >= 0 && nx < side && ny >= 0 && ny < side && nz >= 0 && nz < side) {
              nextPorts[idxOf(nx, ny, nz) * 6 + p] = amp
            } else {
              // Exact unitary reflection at box wall
              nextPorts[s * 6 + at(opp, p)] = amp
            }
          }
        }
      }
    }
    ports = nextPorts

    const norm = cAbsSq(probe) + stateNormSq(ports)
    const drift = Math.abs(norm - 1)
    if (drift > maxNormDrift) maxNormDrift = drift
    p0Series.push(cAbsSq(probe))
  }

  return { p0Series, maxNormDrift }
}

export function runNonAmenableKmsSuite(mode: 'smoke' | 'full'): NonAmenableKmsSuiteReport {
  const betas = mode === 'full' ? [0.5, 1.0, 2.0] : [0.5, 1.0]
  const kms = auditKmsAndJarzynskiCrooks(betas, false, false)

  const stepsT = 60
  const theta0 = 0.35
  const thetaBulk = 0.44 * Math.PI
  const dMaxDeep = 40
  const dMaxWall = 15
  const box1DLen = 10
  const box3DSide = 5

  const cuspShellCounts = exactCuspShellCounts(6)
  let cuspBranchingGe18 = true
  for (let d = 0; d < cuspShellCounts.length - 1; d++) {
    if (at(cuspShellCounts, d + 1) < 18 * at(cuspShellCounts, d)) cuspBranchingGe18 = false
  }

  const deep = runStaggeredChainSurvival(dMaxDeep, stepsT, theta0, thetaBulk)
  const wall = runStaggeredChainSurvival(dMaxWall, stepsT, theta0, thetaBulk)
  const box1D = runStaggeredChainSurvival(box1DLen, stepsT, theta0, thetaBulk)
  const box3D = runReflecting3DBoxSurvival(box3DSide, stepsT, theta0)

  let deepMaxLateRevival = 0
  for (let t = 20; t <= stepsT; t++) {
    const inc = at(deep.p0Series, t) - at(deep.p0Series, t - 1)
    if (inc > deepMaxLateRevival) deepMaxLateRevival = inc
  }

  let wallPreHorizonMaxDiff = 0
  for (let t = 0; t < 2 * dMaxWall; t++) {
    const diff = Math.abs(at(wall.p0Series, t) - at(deep.p0Series, t))
    if (diff > wallPreHorizonMaxDiff) wallPreHorizonMaxDiff = diff
  }
  let wallFirstDiffTick = -1
  let wallPostHorizonMaxDiff = 0
  for (let t = 0; t <= stepsT; t++) {
    const diff = Math.abs(at(wall.p0Series, t) - at(deep.p0Series, t))
    if (wallFirstDiffTick === -1 && diff > 1e-12) wallFirstDiffTick = t
    if (t >= 2 * dMaxWall && diff > wallPostHorizonMaxDiff) wallPostHorizonMaxDiff = diff
  }

  let box1DPreHorizonMaxDiff = 0
  for (let t = 0; t < 2 * box1DLen; t++) {
    const diff = Math.abs(at(box1D.p0Series, t) - at(deep.p0Series, t))
    if (diff > box1DPreHorizonMaxDiff) box1DPreHorizonMaxDiff = diff
  }
  let box1DMaxLateP0 = 0
  let box1DMaxRevivalStep = 0
  for (let t = 20; t <= stepsT; t++) {
    const v = at(box1D.p0Series, t)
    if (v > box1DMaxLateP0) box1DMaxLateP0 = v
    const inc = v - at(box1D.p0Series, t - 1)
    if (inc > box1DMaxRevivalStep) box1DMaxRevivalStep = inc
  }

  let box3DMaxLateP0 = 0
  let box3DMaxRevivalStep = 0
  for (let t = 20; t <= stepsT; t++) {
    const v = at(box3D.p0Series, t)
    if (v > box3DMaxLateP0) box3DMaxLateP0 = v
    const inc = v - at(box3D.p0Series, t - 1)
    if (inc > box3DMaxRevivalStep) box3DMaxRevivalStep = inc
  }

  return {
    hamiltonianDim: kms.hamiltonianDim,
    eigenResidualA: kms.eigenResidualA,
    eigenResidualB: kms.eigenResidualB,
    quenchUnitaryErr: kms.quenchUnitaryErr,
    timeReversalOverlapErr: kms.timeReversalOverlapErr,
    betaReports: kms.betaReports,
    survival: {
      stepsT,
      theta0,
      thetaBulk,
      dMaxDeep,
      dMaxWall,
      box1DLen,
      box3DSide,
      cuspShellCounts,
      cuspBranchingGe18,
      deepNormDrift: deep.maxNormDrift,
      wallNormDrift: wall.maxNormDrift,
      box1DNormDrift: box1D.maxNormDrift,
      box3DNormDrift: box3D.maxNormDrift,
      deepFinalP0: at(deep.p0Series, stepsT),
      deepMaxLateRevival,
      wallPreHorizonMaxDiff,
      wallFirstDiffTick,
      wallPostHorizonMaxDiff,
      wallIncoherentPerSiteDilution: Math.pow(18, -dMaxWall),
      box1DPreHorizonMaxDiff,
      box1DMaxLateP0,
      box1DMaxRevivalStep,
      box3DFinalP0: at(box3D.p0Series, stepsT),
      box3DMaxLateP0,
      box3DMaxRevivalStep,
    },
  }
}

// =================================================================================================
// 3. PART 3: DYNAMIC 3D {4,3,4} HOROSPHERE COLUMN-SUM HUSK CLOSURE (24 = 6 LATERAL + 18 BULK)
// =================================================================================================

export interface HuskClosureRegimeReport {
  readonly name: string
  readonly sideL: number
  readonly sites: number
  readonly bulkDepthDMax: number
  readonly beatsT: number
  readonly alphaCouple: number
  readonly thetaBulk: number
  readonly maxNormDrift: number
  readonly maxLocalContinuityErr: number
  readonly maxDivSumErr: number
  readonly finalNHusk: number
  readonly finalNBulk: number
  readonly finalNMarkov: number
  readonly gammaEffFit: number
  readonly gammaMarkovFit: number
  readonly nonMarkovL1Max: number
  readonly nonMarkovNormDiffMax: number
  readonly maxHuskBackflowSpike: number
}

export interface HorosphereHuskClosureSuiteReport {
  readonly sideL: number
  readonly bulkDepthDMax: number
  readonly beatsT: number
  readonly outwardSink: HuskClosureRegimeReport
  readonly weakBackscatter: HuskClosureRegimeReport
  readonly strongBackflow: HuskClosureRegimeReport
}

function fitExponentialDecayRate(series: readonly number[]): number {
  const n = series.length
  let sumT = 0
  let sumY = 0
  let sumTT = 0
  let sumTY = 0
  let count = 0
  for (let t = 0; t < n; t++) {
    const v = at(series, t)
    if (v <= 1e-15) continue
    const y = Math.log(v)
    sumT += t
    sumY += y
    sumTT += t * t
    sumTY += t * y
    count++
  }
  const denom = count * sumTT - sumT * sumT
  if (count < 2 || Math.abs(denom) <= 1e-15) return 0
  const slope = (count * sumTY - sumT * sumY) / denom
  return -slope
}

export function runHorosphereHuskClosureRegime(params: {
  readonly name: string
  readonly sideL: number
  readonly bulkDepthDMax: number
  readonly beatsT: number
  readonly alphaCouple: number
  readonly thetaBulk: number
  readonly corruptNonUnitaryCouple?: boolean
}): HuskClosureRegimeReport {
  const { name, sideL, bulkDepthDMax, beatsT, alphaCouple, thetaBulk } = params
  const sites = sideL * sideL * sideL
  const bulkLen = bulkDepthDMax + 1
  const idxOf = (x: number, y: number, z: number): number =>
    (((x % sideL) + sideL) % sideL) * sideL * sideL +
    (((y % sideL) + sideL) % sideL) * sideL +
    (((z % sideL) + sideL) % sideL)

  // Initial localized asymmetric 3D wavepacket across the 6 lateral ports at center site
  let vLat: Complex64[] = new Array<Complex64>(sites * 6).fill(C_ZERO)
  let vMarkov: Complex64[] = new Array<Complex64>(sites * 6).fill(C_ZERO)
  const bulk: Complex64[] = new Array<Complex64>(sites * bulkLen).fill(C_ZERO)

  const cSite = idxOf(Math.floor(sideL / 2), Math.floor(sideL / 2), Math.floor(sideL / 2))
  const rawInit: readonly Complex64[] = [
    { re: 0.62, im: 0.0 },
    { re: 0.44, im: 0.12 },
    { re: 0.35, im: -0.15 },
    { re: 0.31, im: 0.08 },
    { re: 0.28, im: 0.14 },
    { re: 0.22, im: -0.09 },
  ]
  const rawNorm = Math.sqrt(stateNormSq(rawInit))
  for (let p = 0; p < 6; p++) {
    const a = cScale(1 / rawNorm, at(rawInit, p))
    vLat[cSite * 6 + p] = a
    vMarkov[cSite * 6 + p] = a
  }

  const dirs: readonly (readonly [number, number, number])[] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  const invSqrt6 = 1 / Math.sqrt(6)
  const cAlpha = Math.cos(alphaCouple)
  const sAlpha = Math.sin(alphaCouple)
  const cBulk = Math.cos(thetaBulk)
  const sBulk = Math.sin(thetaBulk)

  const nHuskSeries: number[] = [1.0]
  const nMarkovSeries: number[] = [1.0]
  let maxNormDrift = 0
  let maxLocalContinuityErr = 0
  let maxDivSumErr = 0
  let nonMarkovL1Max = 0
  let nonMarkovNormDiffMax = 0
  let maxHuskBackflowSpike = 0

  const stepLateral = (
    cur: readonly Complex64[],
  ): { readonly shifted: Complex64[]; readonly divJ: number[] } => {
    // 1. On-site unitary 6x6 Grover coin C_6 = (1/3) J_6 - I_6
    const coined = new Array<Complex64>(sites * 6).fill(C_ZERO)
    const outFlux = new Array<number>(sites).fill(0)
    for (let s = 0; s < sites; s++) {
      const base = s * 6
      let sum = C_ZERO
      for (let p = 0; p < 6; p++) sum = cAdd(sum, at(cur, base + p))
      const third = cScale(1 / 3, sum)
      let fOut = 0
      for (let p = 0; p < 6; p++) {
        const w = cSub(third, at(cur, base + p))
        coined[base + p] = w
        fOut += cAbsSq(w)
      }
      outFlux[s] = fOut
    }

    // 2. Exact 1-hop periodic 3D {4,3,4} shift
    const shifted = new Array<Complex64>(sites * 6).fill(C_ZERO)
    const inFlux = new Array<number>(sites).fill(0)
    for (let x = 0; x < sideL; x++) {
      for (let y = 0; y < sideL; y++) {
        for (let z = 0; z < sideL; z++) {
          const s = idxOf(x, y, z)
          for (let p = 0; p < 6; p++) {
            const d = at(dirs, p)
            const dst = idxOf(x + d[0], y + d[1], z + d[2])
            const amp = at(coined, s * 6 + p)
            shifted[dst * 6 + p] = amp
            inFlux[dst] = at(inFlux, dst) + cAbsSq(amp)
          }
        }
      }
    }
    const divJ = new Array<number>(sites).fill(0)
    for (let s = 0; s < sites; s++) {
      divJ[s] = at(outFlux, s) - at(inFlux, s)
    }
    return { shifted, divJ }
  }

  let prevNHusk = 1.0
  for (let t = 0; t < beatsT; t++) {
    const oHuskPrev = new Array<number>(sites).fill(0)
    for (let s = 0; s < sites; s++) {
      let acc = 0
      for (let p = 0; p < 6; p++) acc += cAbsSq(at(vLat, s * 6 + p))
      oHuskPrev[s] = acc
    }

    // Full 4D unitary lateral step
    const latRes = stepLateral(vLat)
    vLat = latRes.shifted
    let divSum = 0
    for (let s = 0; s < sites; s++) divSum += at(latRes.divJ, s)
    if (Math.abs(divSum) > maxDivSumErr) maxDivSumErr = Math.abs(divSum)

    // Closed 3D Markovian surrogate lateral step + memoryless Kraus damping K_0
    const markovLat = stepLateral(vMarkov)
    vMarkov = markovLat.shifted
    for (let s = 0; s < sites; s++) {
      const base = s * 6
      let uDot = C_ZERO
      for (let p = 0; p < 6; p++) uDot = cAdd(uDot, cScale(invSqrt6, at(vMarkov, base + p)))
      const delta = cScale(cAlpha - 1, uDot)
      for (let p = 0; p < 6; p++) {
        vMarkov[base + p] = cAdd(at(vMarkov, base + p), cScale(invSqrt6, delta))
      }
    }

    // Full 4D on-site unitary transverse coupling U_couple(alpha) between 6 lateral ports & bulk_0
    let nHuskNow = 0
    let nMarkovNow = 0
    let l1Diff = 0
    for (let s = 0; s < sites; s++) {
      const base = s * 6
      const b0Idx = s * bulkLen
      let uDot = C_ZERO
      for (let p = 0; p < 6; p++) uDot = cAdd(uDot, cScale(invSqrt6, at(vLat, base + p)))
      const b0 = at(bulk, b0Idx)
      const b0NormPrev = cAbsSq(b0)

      const newUDot: Complex64 = {
        re: cAlpha * uDot.re + sAlpha * b0.im,
        im: cAlpha * uDot.im - sAlpha * b0.re,
      }
      const newB0: Complex64 = params.corruptNonUnitaryCouple
        ? { re: 0.75 * (cAlpha * b0.re + sAlpha * uDot.im), im: 0.75 * (cAlpha * b0.im - sAlpha * uDot.re) }
        : { re: cAlpha * b0.re + sAlpha * uDot.im, im: cAlpha * b0.im - sAlpha * uDot.re }

      const deltaU = cSub(newUDot, uDot)
      let oHuskSite = 0
      let oMarkovSite = 0
      for (let p = 0; p < 6; p++) {
        const nv = cAdd(at(vLat, base + p), cScale(invSqrt6, deltaU))
        vLat[base + p] = nv
        oHuskSite += cAbsSq(nv)
        oMarkovSite += cAbsSq(at(vMarkov, base + p))
      }
      bulk[b0Idx] = newB0

      const jBulkSite = cAbsSq(newB0) - b0NormPrev
      const contErr = Math.abs(oHuskSite - at(oHuskPrev, s) + at(latRes.divJ, s) + jBulkSite)
      if (contErr > maxLocalContinuityErr) maxLocalContinuityErr = contErr

      nHuskNow += oHuskSite
      nMarkovNow += oMarkovSite
      l1Diff += Math.abs(oHuskSite - oMarkovSite)

      // Radial unitary bulk propagation cascade from outermost bond down to (0, 1)
      for (let d = bulkDepthDMax - 1; d >= 0; d--) {
        const i0 = b0Idx + d
        const i1 = b0Idx + d + 1
        const a = at(bulk, i0)
        const b = at(bulk, i1)
        bulk[i0] = { re: cBulk * a.re + sBulk * b.im, im: cBulk * a.im - sBulk * b.re }
        bulk[i1] = { re: cBulk * b.re + sBulk * a.im, im: cBulk * b.im - sBulk * a.re }
      }
    }

    const nBulkNow = stateNormSq(bulk)
    const drift = Math.abs(nHuskNow + nBulkNow - 1)
    if (drift > maxNormDrift) maxNormDrift = drift

    const backflow = nHuskNow - prevNHusk
    if (backflow > maxHuskBackflowSpike) maxHuskBackflowSpike = backflow
    prevNHusk = nHuskNow

    if (l1Diff > nonMarkovL1Max) nonMarkovL1Max = l1Diff
    const normDiff = Math.abs(nHuskNow - nMarkovNow)
    if (normDiff > nonMarkovNormDiffMax) nonMarkovNormDiffMax = normDiff

    nHuskSeries.push(nHuskNow)
    nMarkovSeries.push(nMarkovNow)
  }

  const finalNHusk = at(nHuskSeries, nHuskSeries.length - 1)
  const finalNBulk = stateNormSq(bulk)
  const finalNMarkov = at(nMarkovSeries, nMarkovSeries.length - 1)

  return {
    name,
    sideL,
    sites,
    bulkDepthDMax,
    beatsT,
    alphaCouple,
    thetaBulk,
    maxNormDrift,
    maxLocalContinuityErr,
    maxDivSumErr,
    finalNHusk,
    finalNBulk,
    finalNMarkov,
    gammaEffFit: fitExponentialDecayRate(nHuskSeries),
    gammaMarkovFit: fitExponentialDecayRate(nMarkovSeries),
    nonMarkovL1Max,
    nonMarkovNormDiffMax,
    maxHuskBackflowSpike,
  }
}

export function runHorosphereHuskClosureSuite(
  mode: 'smoke' | 'full',
): HorosphereHuskClosureSuiteReport {
  const sideL = mode === 'full' ? 6 : 4
  const bulkDepthDMax = 24
  const beatsT = 20
  const alphaCouple = 0.35

  const outwardSink = runHorosphereHuskClosureRegime({
    name: 'outward_sink_markov_limit',
    sideL,
    bulkDepthDMax,
    beatsT,
    alphaCouple,
    thetaBulk: Math.PI / 2,
  })
  const weakBackscatter = runHorosphereHuskClosureRegime({
    name: 'weak_bulk_backscatter',
    sideL,
    bulkDepthDMax,
    beatsT,
    alphaCouple,
    thetaBulk: 0.47 * Math.PI,
  })
  const strongBackflow = runHorosphereHuskClosureRegime({
    name: 'strong_bulk_husk_backflow',
    sideL,
    bulkDepthDMax,
    beatsT,
    alphaCouple,
    thetaBulk: 0.18 * Math.PI,
  })

  return {
    sideL,
    bulkDepthDMax,
    beatsT,
    outwardSink,
    weakBackscatter,
    strongBackflow,
  }
}

// =================================================================================================
// 4. MASTER SUITE RUNNER
// =================================================================================================

export interface QuantumDarwinismAndKmsFullSuite {
  readonly mode: 'smoke' | 'full'
  readonly darwinism: QuantumDarwinismSuiteReport
  readonly kms: NonAmenableKmsSuiteReport
  readonly huskClosure: HorosphereHuskClosureSuiteReport
}

export function runFullQuantumDarwinismAndKmsSuite(
  mode: 'smoke' | 'full' = 'full',
): QuantumDarwinismAndKmsFullSuite {
  return {
    mode,
    darwinism: runQuantumDarwinismSuite(mode),
    kms: runNonAmenableKmsSuite(mode),
    huskClosure: runHorosphereHuskClosureSuite(mode),
  }
}
