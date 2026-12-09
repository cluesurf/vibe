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
//         computational-basis matrix-exponential continuation C_>(t - i beta) = C_<(t), quantum FDT
//         S_sym/chi'' = coth(beta*omega/2), exact Crooks detailed fluctuation theorem
//         P_F/P_R = (Z_B/Z_A) exp(beta W) (both DeltaF != 0 and symmetric DeltaF = 0), and exact
//         Jarzynski equality <exp(-beta W)> = Z_B / Z_A.
//       * Exact c = 1 unitary survival on a rooted non-amenable branching tree (b = 3, D_max = 5,
//         364 sites, plus b = 18 cusp tree at D_max = 2, 343 sites) and exact Cartier-Foata
//         {3,4,3,4} shell-weighted radial adjacency (sqrt(N_{d+1}/N_d)), compared directly against
//         equal-depth 1D Euclidean lines (D_max = 5 and D_max = 2) past wall reflection (T > 2 D_max)
//         and a 3D reflecting box, plus causal wall-return boundary t_wall >= 2 D_wall.
//   - Tier B (explicit 24 = 6 + 18 3D {4,3,4} horosphere + effective radial bulk channel):
//       * Live 3D {4,3,4} horosphere slice whose 18 transverse bulk ports are reduced to one
//         effective symmetric radial bulk channel per 3D site (D = 0..D_max), verifying exact local
//         3D continuity and global norm conservation N_husk + N_bulk = 1, measuring effective
//         Lindblad damping gamma_eff, and quantifying the exact non-Markovian memory kernel residual
//         ||Delta_nonMarkov|| from outward sink to strong bulk-husk backflow.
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
  readonly partitionFuncMatExpDiff: number
  readonly maxRhoEigOffDiag: number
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
  readonly treeBranchingB: number
  readonly treeDepthDMax: number
  readonly treeSites: number
  readonly treeWallDepth: number
  readonly treeWallSites: number
  readonly cuspTreeBranchingB: number
  readonly cuspTreeDepth: number
  readonly cuspTreeSites: number
  readonly box3DSide: number
  readonly cuspShellCounts: readonly number[]
  readonly cuspBranchingGe18: boolean
  readonly cfRadialSpectralRadius: number
  readonly lineRadialSpectralRadius: number
  readonly cfToLineSpectralRatio: number
  readonly cfRadialEigenResidual: number
  readonly treeNormDrift: number
  readonly lineEqualDepthNormDrift: number
  readonly treeCoherentNormDrift: number
  readonly treeWallNormDrift: number
  readonly cuspTreeNormDrift: number
  readonly lineCuspDepthNormDrift: number
  readonly box3DNormDrift: number
  readonly treeFinalP0: number
  readonly treeMeanLateP0: number
  readonly treeMaxLateP0: number
  readonly lineEqualDepthFinalP0: number
  readonly lineEqualDepthMeanLateP0: number
  readonly lineEqualDepthMaxLateP0: number
  readonly lineEqualDepthMaxRevivalStep: number
  readonly peakSuppressionRatioD5: number
  readonly meanSuppressionRatioD5: number
  readonly treeCoherentVsLineCoherentMaxDiff: number
  readonly treeCoherentMaxLateP0: number
  readonly treeWallPreHorizonMaxDiff: number
  readonly treeWallFirstDiffTick: number
  readonly treeWallPostHorizonMaxDiff: number
  readonly cuspTreeMaxLateP0: number
  readonly cuspTreeMeanLateP0: number
  readonly lineCuspDepthMaxLateP0: number
  readonly lineCuspDepthMeanLateP0: number
  readonly cuspPeakSuppressionRatioD2: number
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

function matTraceC(A: readonly (readonly Complex64[])[]): Complex64 {
  let acc = C_ZERO
  for (let i = 0; i < A.length; i++) {
    acc = cAdd(acc, at(at(A, i), i))
  }
  return acc
}

function matScaleC(z: Complex64, A: readonly (readonly Complex64[])[]): Complex64[][] {
  const n = A.length
  const out: Complex64[][] = Array.from({ length: n }, () => new Array<Complex64>(n).fill(C_ZERO))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      at(out, i)[j] = cMul(z, at(at(A, i), j))
    }
  }
  return out
}

function matDaggerC(A: readonly (readonly Complex64[])[]): Complex64[][] {
  const n = A.length
  const out: Complex64[][] = Array.from({ length: n }, () => new Array<Complex64>(n).fill(C_ZERO))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      at(out, i)[j] = cConj(at(at(A, j), i))
    }
  }
  return out
}

/**
 * Direct computational-basis complex matrix exponential `exp(M)` via scaling-and-squaring
 * Taylor series (`||M / 2^s||_F <= 0.25`, order `18`), completely independent of eigendecomposition.
 */
function matExpC(M: readonly (readonly Complex64[])[]): Complex64[][] {
  const n = M.length
  let normSq = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      normSq += cAbsSq(at(at(M, i), j))
    }
  }
  const normF = Math.sqrt(normSq)
  let s = 0
  let denom = 1
  while (normF / denom > 0.25) {
    s++
    denom *= 2
  }
  const invDenom = 1 / denom
  const X: Complex64[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => cScale(invDenom, at(at(M, i), j))),
  )
  let result: Complex64[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => (i === j ? C_ONE : C_ZERO)),
  )
  let term: Complex64[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => (i === j ? C_ONE : C_ZERO)),
  )
  for (let k = 1; k <= 18; k++) {
    const prod = matMulC(term, X)
    const invK = 1 / k
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const scaled = cScale(invK, at(at(prod, i), j))
        at(term, i)[j] = scaled
        at(result, i)[j] = cAdd(at(at(result, i), j), scaled)
      }
    }
  }
  for (let step = 0; step < s; step++) {
    result = matMulC(result, result)
  }
  return result
}

function matExpMinusI(H: readonly (readonly Complex64[])[], tau: number): Complex64[][] {
  return matExpC(matScaleC({ re: 0, im: -tau }, H))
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
  nonGibbsPerturbEps = 0,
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

  const vADag = matDaggerC(eigA.eigenvectors)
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

    // Build rho_beta = exp(-beta H_A) / Tr(exp(-beta H_A)) directly in the computational basis
    // via scaling-and-squaring complex matrix exponential (independent of eigendecomposition)
    const expNegBetaH = matExpC(matScaleC({ re: -beta, im: 0 }, hA))
    const zMat = matTraceC(expNegBetaH).re
    const partitionFuncMatExpDiff = Math.abs(zMat - zA) / zA
    const invZMat = 1 / zMat
    const rho: Complex64[][] = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (__, j) => {
        const g = cScale(invZMat, at(at(expNegBetaH, i), j))
        if (nonGibbsPerturbEps <= 0) return g
        // Genuine non-Gibbs density-matrix perturbation: rho' = (1 - eps) rho_beta + eps |0><0|
        const base = cScale(1 - nonGibbsPerturbEps, g)
        return i === 0 && j === 0 ? { re: base.re + nonGibbsPerturbEps, im: base.im } : base
      }),
    )

    // Transform the computational-basis state rho into H_A's eigenbasis: rho_eig = V_A^dagger rho V_A
    const rhoEig = matMulC(matMulC(vADag, rho), eigA.eigenvectors)
    let maxRhoEigOffDiag = 0
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) continue
        const off = cAbs(at(at(rhoEig, i), j))
        if (off > maxRhoEigOffDiag) maxRhoEigOffDiag = off
      }
    }

    // Spectral KMS & Quantum FDT evaluated from computational-basis matrix populations rho_eig[i][i]
    let transitionsChecked = 0
    let maxSpectralKmsRelErr = 0
    let maxQuantumFdtRelErr = 0
    for (let i = 0; i < n; i++) {
      const ei = at(eigA.eigenvalues, i)
      const pi = at(at(rhoEig, i), i).re
      for (let j = 0; j < n; j++) {
        const ej = at(eigA.eigenvalues, j)
        const omega = ej - ei
        const w = at(at(aEigWeight, i), j)
        if (omega <= 1e-8 || w <= 1e-10) continue
        transitionsChecked++
        const pj = at(at(rhoEig, j), j).re
        const gGt = pi * w
        const gLt = pj * w
        const ratio = gGt / gLt
        const target = Math.exp(beta * omega)
        const kmsErr = Math.abs(ratio - target) / target
        if (kmsErr > maxSpectralKmsRelErr) maxSpectralKmsRelErr = kmsErr

        const sSym = 0.5 * (gGt + gLt)
        const chiIm = 0.5 * (gGt - gLt)
        const fdtActual = Math.abs(chiIm) > 1e-15 ? sSym / chiIm : Number.POSITIVE_INFINITY
        const fdtExpected = 1 / Math.tanh(0.5 * beta * omega)
        const fdtErr = Math.abs(fdtActual - fdtExpected) / fdtExpected
        if (fdtErr > maxQuantumFdtRelErr) maxQuantumFdtRelErr = fdtErr
      }
    }

    // True computational-basis complex matrix-exponential KMS analytic continuation:
    //   C_>(t - i beta) = Tr(rho * exp(i H (t - i beta)) * A * exp(-i H (t - i beta)) * A)
    //   C_<(t)          = Tr(rho * A * exp(i H t) * A * exp(-i H t))
    // evaluated by full 16x16 complex matrix exponentials, matrix multiplication, and trace.
    let maxTimeDomainKmsErr = 0
    for (let k = 0; k <= 10; k++) {
      const t = 0.5 * k
      const uRealFwd = matExpC(matScaleC({ re: 0, im: t }, hA))
      const uRealInv = matExpC(matScaleC({ re: 0, im: -t }, hA))
      const uShiftFwd = matExpC(matScaleC({ re: beta, im: t }, hA))
      const uShiftInv = matExpC(matScaleC({ re: -beta, im: -t }, hA))

      const rhoUShiftFwd = matMulC(rho, uShiftFwd)
      const aUShiftInvA = matMulC(aMat, matMulC(uShiftInv, aMat))
      const cGtShifted = matTraceC(matMulC(rhoUShiftFwd, aUShiftInvA))

      const aRealT = matMulC(matMulC(uRealFwd, aMat), uRealInv)
      const cLt = matTraceC(matMulC(matMulC(rho, aMat), aRealT))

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
      partitionFuncMatExpDiff,
      maxRhoEigOffDiag,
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
 * Runs an exact `c = 1` alternating-tick staggered 1-hop unitary walk on a rooted `branchingB`-ary
 * tree of finite depth `dMax` (`N = (b^{dMax+1} - 1)/(b - 1)` for `b > 1`, `N = dMax + 1` for
 * `b = 1`).
 *
 * Each parent `u` at depth `d` couples unitarily to the normalized symmetric mode
 * `|w_u> = (1/sqrt(b)) sum_{c=0}^{b-1} |child(u, c)>` via the exact `(1 + b) x (1 + b)` star gate
 * rotating `span{|u>, |w_u>}` by `[[cos theta, -i sin theta], [-i sin theta, cos theta]]` while
 * fixing the `(b - 1)`-dimensional transverse subspace `|w_u>^perp`.
 *
 * When `phaseMixStrength > 0`, a strictly unitary deterministic site phase `exp(i phi_x)` (with
 * `phi_0 = 0`, prefix-invariant across `dMax` in BFS indexing) breaks `s`-wave recombination across
 * the `(b - 1)` transverse modes at each branching vertex. Setting `branchingB = 1` collapses the
 * tree identically to an equal-depth 1D Euclidean chain (`b - 1 = 0` transverse modes).
 */
export function runBranchingTreeSurvival(
  branchingB: number,
  dMax: number,
  stepsT: number,
  theta0: number,
  thetaBulk: number,
  phaseMixStrength: number,
): { readonly sites: number; readonly p0Series: readonly number[]; readonly maxNormDrift: number } {
  const shellStart: number[] = [0]
  const shellSize: number[] = [1]
  for (let d = 1; d <= dMax; d++) {
    const prevStart = at(shellStart, d - 1)
    const prevSize = at(shellSize, d - 1)
    shellStart.push(prevStart + prevSize)
    shellSize.push(prevSize * branchingB)
  }
  const sites = at(shellStart, dMax) + at(shellSize, dMax)

  const phaseExp: Complex64[] = new Array<Complex64>(sites).fill(C_ONE)
  if (phaseMixStrength !== 0) {
    for (let x = 1; x < sites; x++) {
      const hashInt = (x * 37 + (x % 13) * (x % 17) * 11) % 101
      const phi = phaseMixStrength * 2 * Math.PI * (hashInt / 101)
      phaseExp[x] = cExpI(phi)
    }
  }

  const psi: Complex64[] = new Array<Complex64>(sites).fill(C_ZERO)
  psi[0] = C_ONE
  const p0Series: number[] = [1.0]
  let maxNormDrift = 0

  const c0 = Math.cos(theta0)
  const s0 = Math.sin(theta0)
  const cb = Math.cos(thetaBulk)
  const sb = Math.sin(thetaBulk)
  const invSqrtB = 1 / Math.sqrt(branchingB)

  for (let t = 0; t < stepsT; t++) {
    const startDepth = t % 2
    for (let d = startDepth; d < dMax; d += 2) {
      const c = d === 0 ? c0 : cb
      const s = d === 0 ? s0 : sb
      const pStart = at(shellStart, d)
      const pCount = at(shellSize, d)
      const cStart = at(shellStart, d + 1)
      for (let loc = 0; loc < pCount; loc++) {
        const u = pStart + loc
        const cBase = cStart + loc * branchingB
        let w = C_ZERO
        for (let j = 0; j < branchingB; j++) {
          w = cAdd(w, cScale(invSqrtB, at(psi, cBase + j)))
        }
        const a = at(psi, u)
        const newA: Complex64 = { re: c * a.re + s * w.im, im: c * a.im - s * w.re }
        const newW: Complex64 = { re: c * w.re + s * a.im, im: c * w.im - s * a.re }
        const deltaW = cSub(newW, w)
        psi[u] = newA
        for (let j = 0; j < branchingB; j++) {
          psi[cBase + j] = cAdd(at(psi, cBase + j), cScale(invSqrtB, deltaW))
        }
      }
    }
    if (phaseMixStrength !== 0) {
      for (let x = 1; x < sites; x++) {
        psi[x] = cMul(at(phaseExp, x), at(psi, x))
      }
    }
    const drift = Math.abs(stateNormSq(psi) - 1)
    if (drift > maxNormDrift) maxNormDrift = drift
    p0Series.push(cAbsSq(at(psi, 0)))
  }

  return { sites, p0Series, maxNormDrift }
}

/**
 * Diagonalizes the exact `{3,4,3,4}` Cartier-Foata shell-weighted radial adjacency matrix
 * `H_CF[d, d+1] = sqrt(N_{d+1} / N_d)` (`d = 0..dMax-1`) directly from `exactCuspShellCounts(dMax)`
 * and compares its spectral radius against the equal-depth 1D Euclidean adjacency `H_1D[d, d+1] = 1`.
 */
function auditCartierFoataRadialAdjacency(dMax: number): {
  readonly cfSpectralRadius: number
  readonly lineSpectralRadius: number
  readonly cfToLineSpectralRatio: number
  readonly cfEigenResidual: number
} {
  const shells = exactCuspShellCounts(dMax)
  const n = dMax + 1
  const hCf: Complex64[][] = Array.from({ length: n }, () => new Array<Complex64>(n).fill(C_ZERO))
  const h1d: Complex64[][] = Array.from({ length: n }, () => new Array<Complex64>(n).fill(C_ZERO))
  for (let d = 0; d < dMax; d++) {
    const w = Math.sqrt(at(shells, d + 1) / at(shells, d))
    at(hCf, d)[d + 1] = { re: w, im: 0 }
    at(hCf, d + 1)[d] = { re: w, im: 0 }
    at(h1d, d)[d + 1] = C_ONE
    at(h1d, d + 1)[d] = C_ONE
  }
  const eigCf = diagonalizeHermitian(hCf)
  const eig1d = diagonalizeHermitian(h1d)
  let cfSpectralRadius = 0
  let lineSpectralRadius = 0
  for (const e of eigCf.eigenvalues) {
    if (Math.abs(e) > cfSpectralRadius) cfSpectralRadius = Math.abs(e)
  }
  for (const e of eig1d.eigenvalues) {
    if (Math.abs(e) > lineSpectralRadius) lineSpectralRadius = Math.abs(e)
  }
  return {
    cfSpectralRadius,
    lineSpectralRadius,
    cfToLineSpectralRatio: cfSpectralRadius / lineSpectralRadius,
    cfEigenResidual: eigCf.eigenResidual,
  }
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
  const kms = auditKmsAndJarzynskiCrooks(betas, false, 0)

  const stepsT = 60
  const theta0 = 0.65
  const thetaBulk = 0.44 * Math.PI
  const treeBranchingB = 3
  const treeDepthDMax = 5
  const treeWallDepth = 3
  const cuspTreeBranchingB = 18
  const cuspTreeDepth = 2
  const box3DSide = 5

  const cuspShellCounts = exactCuspShellCounts(6)
  let cuspBranchingGe18 = true
  for (let d = 0; d < cuspShellCounts.length - 1; d++) {
    if (at(cuspShellCounts, d + 1) < 18 * at(cuspShellCounts, d)) cuspBranchingGe18 = false
  }

  const cfRadial = auditCartierFoataRadialAdjacency(treeDepthDMax)

  // Primary equal-depth comparison at D_max = 5 over T = 60 beats (6x past wall reflection 2 D_max = 10):
  //   - Rooted non-amenable b = 3 tree (364 sites) with deterministic site phases
  //   - Equal-depth 1D Euclidean line (b = 1, 6 sites) with the IDENTICAL depth, angles, and site phase law
  //   - Zero-phase coherent s-wave controls (phaseMix = 0) proving coherent recombination collapses to 1D
  const tree = runBranchingTreeSurvival(treeBranchingB, treeDepthDMax, stepsT, theta0, thetaBulk, 1.0)
  const lineEqualDepth = runBranchingTreeSurvival(1, treeDepthDMax, stepsT, theta0, thetaBulk, 1.0)
  const treeCoherent = runBranchingTreeSurvival(treeBranchingB, treeDepthDMax, stepsT, theta0, thetaBulk, 0.0)
  const lineCoherent = runBranchingTreeSurvival(1, treeDepthDMax, stepsT, theta0, thetaBulk, 0.0)
  const treeWall = runBranchingTreeSurvival(treeBranchingB, treeWallDepth, stepsT, theta0, thetaBulk, 1.0)

  // Literal {3,4,3,4} b = 18 cusp-branching tree at D_max = 2 (1 + 18 + 324 = 343 sites)
  // vs equal-depth 1D Euclidean line at D_max = 2 (3 sites) over T = 60 beats (15x past wall reflection)
  const cuspTree = runBranchingTreeSurvival(cuspTreeBranchingB, cuspTreeDepth, stepsT, theta0, thetaBulk, 1.0)
  const lineCuspDepth = runBranchingTreeSurvival(1, cuspTreeDepth, stepsT, theta0, thetaBulk, 1.0)

  // 3D reflecting cubic box control (5x5x5 = 125 sites)
  const box3D = runReflecting3DBoxSurvival(box3DSide, stepsT, 0.35)

  // Late-time window t in [24, 60] (past both initial emission and wall reflection 2 * D_max = 10)
  const lateStart = 24
  const lateCount = stepsT - lateStart + 1
  let treeSumLate = 0
  let treeMaxLateP0 = 0
  let lineSumLate = 0
  let lineEqualDepthMaxLateP0 = 0
  let lineEqualDepthMaxRevivalStep = 0
  let treeCoherentMaxLateP0 = 0
  for (let t = lateStart; t <= stepsT; t++) {
    const tv = at(tree.p0Series, t)
    treeSumLate += tv
    if (tv > treeMaxLateP0) treeMaxLateP0 = tv

    const lv = at(lineEqualDepth.p0Series, t)
    lineSumLate += lv
    if (lv > lineEqualDepthMaxLateP0) lineEqualDepthMaxLateP0 = lv
    const lInc = lv - at(lineEqualDepth.p0Series, t - 1)
    if (lInc > lineEqualDepthMaxRevivalStep) lineEqualDepthMaxRevivalStep = lInc

    const cv = at(treeCoherent.p0Series, t)
    if (cv > treeCoherentMaxLateP0) treeCoherentMaxLateP0 = cv
  }
  const treeMeanLateP0 = treeSumLate / lateCount
  const lineEqualDepthMeanLateP0 = lineSumLate / lateCount
  const peakSuppressionRatioD5 = lineEqualDepthMaxLateP0 / treeMaxLateP0
  const meanSuppressionRatioD5 = lineEqualDepthMeanLateP0 / treeMeanLateP0

  let treeCoherentVsLineCoherentMaxDiff = 0
  for (let t = 0; t <= stepsT; t++) {
    const diff = Math.abs(at(treeCoherent.p0Series, t) - at(lineCoherent.p0Series, t))
    if (diff > treeCoherentVsLineCoherentMaxDiff) treeCoherentVsLineCoherentMaxDiff = diff
  }

  let treeWallPreHorizonMaxDiff = 0
  for (let t = 0; t <= 2 * treeWallDepth; t++) {
    const diff = Math.abs(at(treeWall.p0Series, t) - at(tree.p0Series, t))
    if (diff > treeWallPreHorizonMaxDiff) treeWallPreHorizonMaxDiff = diff
  }
  let treeWallFirstDiffTick = -1
  let treeWallPostHorizonMaxDiff = 0
  for (let t = 0; t <= stepsT; t++) {
    const diff = Math.abs(at(treeWall.p0Series, t) - at(tree.p0Series, t))
    if (treeWallFirstDiffTick === -1 && diff > 1e-12) treeWallFirstDiffTick = t
    if (t >= 2 * treeWallDepth && diff > treeWallPostHorizonMaxDiff) treeWallPostHorizonMaxDiff = diff
  }

  let cuspTreeMaxLateP0 = 0
  let cuspTreeSumLate = 0
  let lineCuspDepthMaxLateP0 = 0
  let lineCuspDepthSumLate = 0
  for (let t = lateStart; t <= stepsT; t++) {
    const cv = at(cuspTree.p0Series, t)
    cuspTreeSumLate += cv
    if (cv > cuspTreeMaxLateP0) cuspTreeMaxLateP0 = cv

    const lv = at(lineCuspDepth.p0Series, t)
    lineCuspDepthSumLate += lv
    if (lv > lineCuspDepthMaxLateP0) lineCuspDepthMaxLateP0 = lv
  }
  const cuspTreeMeanLateP0 = cuspTreeSumLate / lateCount
  const lineCuspDepthMeanLateP0 = lineCuspDepthSumLate / lateCount
  const cuspPeakSuppressionRatioD2 = lineCuspDepthMaxLateP0 / cuspTreeMaxLateP0

  let box3DMaxLateP0 = 0
  let box3DMaxRevivalStep = 0
  for (let t = lateStart; t <= stepsT; t++) {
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
      treeBranchingB,
      treeDepthDMax,
      treeSites: tree.sites,
      treeWallDepth,
      treeWallSites: treeWall.sites,
      cuspTreeBranchingB,
      cuspTreeDepth,
      cuspTreeSites: cuspTree.sites,
      box3DSide,
      cuspShellCounts,
      cuspBranchingGe18,
      cfRadialSpectralRadius: cfRadial.cfSpectralRadius,
      lineRadialSpectralRadius: cfRadial.lineSpectralRadius,
      cfToLineSpectralRatio: cfRadial.cfToLineSpectralRatio,
      cfRadialEigenResidual: cfRadial.cfEigenResidual,
      treeNormDrift: tree.maxNormDrift,
      lineEqualDepthNormDrift: lineEqualDepth.maxNormDrift,
      treeCoherentNormDrift: treeCoherent.maxNormDrift,
      treeWallNormDrift: treeWall.maxNormDrift,
      cuspTreeNormDrift: cuspTree.maxNormDrift,
      lineCuspDepthNormDrift: lineCuspDepth.maxNormDrift,
      box3DNormDrift: box3D.maxNormDrift,
      treeFinalP0: at(tree.p0Series, stepsT),
      treeMeanLateP0,
      treeMaxLateP0,
      lineEqualDepthFinalP0: at(lineEqualDepth.p0Series, stepsT),
      lineEqualDepthMeanLateP0,
      lineEqualDepthMaxLateP0,
      lineEqualDepthMaxRevivalStep,
      peakSuppressionRatioD5,
      meanSuppressionRatioD5,
      treeCoherentVsLineCoherentMaxDiff,
      treeCoherentMaxLateP0,
      treeWallPreHorizonMaxDiff,
      treeWallFirstDiffTick,
      treeWallPostHorizonMaxDiff,
      cuspTreeMaxLateP0,
      cuspTreeMeanLateP0,
      lineCuspDepthMaxLateP0,
      lineCuspDepthMeanLateP0,
      cuspPeakSuppressionRatioD2,
      box3DFinalP0: at(box3D.p0Series, stepsT),
      box3DMaxLateP0,
      box3DMaxRevivalStep,
    },
  }
}

// =================================================================================================
// 3. PART 3: DYNAMIC 3D {4,3,4} HOROSPHERE COLUMN-SUM HUSK CLOSURE (EFFECTIVE RADIAL BULK CHANNEL)
//    Note: The 18 transverse bulk ports per 3D horosphere site are reduced to one effective
//    symmetric radial bulk channel per 3D site (D = 0..D_max).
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
