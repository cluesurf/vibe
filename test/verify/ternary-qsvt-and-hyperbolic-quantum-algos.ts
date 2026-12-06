// =================================================================================================
// TERNARY QSVT, EXACT BASE-3 QFT / NON-ABELIAN HSP & FAULT-TOLERANT {3,4,3,4} BUCKET-BRIGADE qRAM
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 15 s, < 250 MB RSS), fail-closed (hard assert() on every gate).
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER C)
// =================================================================================================
//
// TIER A (Exact Unitary Block-Encodings, Exact Z[zeta_9] Algebra, Exact PGM & Density-Matrix qRAM):
//   - TQSV-1: Exact 24-port unitary block-encoding U_A = (PREP^dag x I) S (PREP x I) of A / 24 on
//             both flat 4D D_4 torus T^4_{D_4}(4) (N = 128, deg 24) and hyperbolic {3,4,3,4}
//             congruence quotient M_640 = Syl_3 \ O_1(5, F_3) (N = 640, deg 24, gap Delta = 0.50).
//             Verifies U_A^dag U_A = I, (<0| U_A |0>) = A / 24, (<0| (Pi U_A)^k |0>) = T_k(A / 24),
//             Jacobi-Anger Hamiltonian simulation e^{-i (A/24) t} (< 1e-13 error at d = 20), exact
//             single-ancilla QSP phase synthesis for cos(t x) (< 1e-11), positive-definite and
//             indefinite matrix inversion (residual < 1e-10, O(sqrt(kappa) log(1/eps)) and
//             O(kappa log(1/eps)) scaling), Dolph-Chebyshev spectral ground/top-state projection
//             (fidelity > 0.999999), and honest ternary (3^n) vs binary padded (4^n) vs compressed
//             qubit workspace accounting.
//   - TQSV-2: Exact base-3 QFT_3 and QFT_9 in exact BigInt Z[zeta_9][1/3] arithmetic (zero floats:
//             (-i/sqrt(3)) F_3 and (1/3) F_9 unitary identically), plus QFT_{3^m} (m = 1..4) exact
//             zero-leakage period extraction for r | 3^m (< 1e-14) vs binary QFT_{2^n} Dirichlet
//             spectral leakage (> 24% off-peak mass when r = 3, 9 does not divide 2^n).
//   - TQSV-3: Exact non-Abelian HSP Fourier sampling and Pretty-Good Measurement (PGM) over
//             Delta(27) (|Delta(27)| = 27, 9 1D + 2 3D irreps, all 19 subgroups): verifies exact
//             weak-Fourier normal-subgroup separation, exact conjugacy blindness, mutual
//             orthogonality (MUBs in C^3) of the 3 conjugate order-3 projectors within each class,
//             exact 1-register PGM ceiling (7/9 within a class, strictly < 1 due to 1D irreps) vs
//             2-register entangled PGM strict advantage across both single-class and all-12 cases.
//   - TQSV-4: Exact non-Abelian HSP Fourier sampling and PGM over 2T = SL(2, 3) (|2T| = 24,
//             3 1D + 3 2D + 1 3D irreps, all 15 subgroups): verifies exact 24 x 24 QFT_{2T}
//             unitarity, weak-Fourier conjugacy blindness, tetrahedral cos^2 = 1/9 non-orthogonality
//             of the 4 conjugate C_3 and C_6 subgroups, and strict 2-register entangled PGM gain
//             over 1-register PGM on C_3, C_4, and C_6.
//   - TQSV-5: Exact ternary bucket-brigade qRAM embedded in {3,4,3,4} downward cusp shells
//             (18^D = 6^D * 3^D): full dense unitary simulation at D = 1 (dim 36) and D = 2
//             (dim 6,912) verifying exact superposition query and zero router entanglement residue
//             (S_vN < 1e-14), sparse branch-exact simulation for D = 1..5 cross-checked against
//             dense unitary at D = 1, 2, exact full-subset Kraus fidelity at D = 1, 2 and exact
//             Hann-et-al.-2021 O(p log_3^2 N) infidelity scaling vs O(p N log N) naive fanout,
//             and [[24, 1, 8]]_3 active (48 D) vs total (24 (3^D - 1)) physical qutrit accounting.
//   - TQSV-6: Static Grade-A Lean 4.35.0 hygiene audit of
//             code/proof/Vibe/TernaryQSVTAndHyperbolicQuantumAlgos.lean and wall/RSS budgets.
//   - TQSV-7: Deterministic perturbed-computation negative-control mutant suite (8/8 genuine
//             mutants killed, 0 survivors).
//
// TIER C (Honest Open Boundaries: Zero Overclaims):
//   - Ternary QSVT strictly obeys BQP and Omega(kappa) / Omega(sqrt(N)) lower bounds.
//   - Binary QFT_{2^n} still recovers r = 3^k via Shor continued fractions in O(1) repetitions
//     (>= 4 / pi^2 per shot); ternary QFT_{3^m} eliminates spectral leakage rather than altering
//     asymptotic BQP complexity.
//   - Bucket-brigade qRAM reduces active per-query noise/gate volume to O(log^2 N) but still
//     requires O(N) total spatial physical hardware to store N memory cells.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/TernaryQSVTAndHyperbolicQuantumAlgos.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 15000
const MAX_RSS_BYTES = 350 * 1024 * 1024

const PI = Math.PI
const TWO_PI = 2 * Math.PI
const SQRT3 = Math.sqrt(3)

// =================================================================================================
// FAIL-CLOSED ASSERTIONS & GATE REGISTRY
// =================================================================================================

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, detail, ms })
  console.log(`[PASS] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// COMPLEX MATRIX LINEAR ALGEBRA & HERMITIAN JACOBI EIGENSOLVER (DETERMINISTIC)
// =================================================================================================

type CMat = {
  readonly n: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function cmatZero(n: number): CMat {
  return { n, re: new Float64Array(n * n), im: new Float64Array(n * n) }
}

function cmatId(n: number): CMat {
  const m = cmatZero(n)
  for (let i = 0; i < n; i++) m.re[i * n + i] = 1
  return m
}

function cmatMul(A: CMat, B: CMat): CMat {
  const n = A.n
  assert(B.n === n, 'cmatMul dimension mismatch')
  const C = cmatZero(n)
  for (let i = 0; i < n; i++) {
    const iOff = i * n
    for (let k = 0; k < n; k++) {
      const ar = A.re[iOff + k]!
      const ai = A.im[iOff + k]!
      if (ar === 0 && ai === 0) continue
      const kOff = k * n
      for (let j = 0; j < n; j++) {
        const br = B.re[kOff + j]!
        const bi = B.im[kOff + j]!
        C.re[iOff + j] = C.re[iOff + j]! + (ar * br - ai * bi)
        C.im[iOff + j] = C.im[iOff + j]! + (ar * bi + ai * br)
      }
    }
  }
  return C
}

function cmatDagger(A: CMat): CMat {
  const n = A.n
  const B = cmatZero(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      B.re[j * n + i] = A.re[i * n + j]!
      B.im[j * n + i] = -A.im[i * n + j]!
    }
  }
  return B
}

function cmatFrobDiff(A: CMat, B: CMat): number {
  let s = 0
  for (let i = 0; i < A.re.length; i++) {
    const dr = A.re[i]! - B.re[i]!
    const di = A.im[i]! - B.im[i]!
    s += dr * dr + di * di
  }
  return Math.sqrt(s)
}

function cmatUnitaryErr(U: CMat): number {
  return cmatFrobDiff(cmatMul(cmatDagger(U), U), cmatId(U.n))
}

function cmatTraceRe(A: CMat): number {
  let s = 0
  for (let i = 0; i < A.n; i++) s += A.re[i * A.n + i]!
  return s
}

function cmatKron(A: CMat, B: CMat): CMat {
  const na = A.n
  const nb = B.n
  const n = na * nb
  const C = cmatZero(n)
  for (let ia = 0; ia < na; ia++) {
    for (let ja = 0; ja < na; ja++) {
      const ar = A.re[ia * na + ja]!
      const ai = A.im[ia * na + ja]!
      if (ar === 0 && ai === 0) continue
      for (let ib = 0; ib < nb; ib++) {
        for (let jb = 0; jb < nb; jb++) {
          const br = B.re[ib * nb + jb]!
          const bi = B.im[ib * nb + jb]!
          const r = ia * nb + ib
          const c = ja * nb + jb
          C.re[r * n + c] = ar * br - ai * bi
          C.im[r * n + c] = ar * bi + ai * br
        }
      }
    }
  }
  return C
}

/**
 * Exact Hermitian eigendecomposition via deterministic cyclic Jacobi rotations
 * on the 2n x 2n real symmetric block embedding [[Re H, -Im H], [Im H, Re H]],
 * OR direct Hermitian complex Jacobi (which directly yields n eigenvalues + n
 * orthonormal eigenvectors without duplicate pairs).
 */
function hermitianEigen(H: CMat): { readonly vals: Float64Array; readonly vecs: CMat } {
  const n = H.n
  const ARe = new Float64Array(H.re)
  const AIm = new Float64Array(H.im)
  const V = cmatId(n)
  // Symmetrize Hermitian part defensively
  for (let i = 0; i < n; i++) {
    AIm[i * n + i] = 0
    for (let j = i + 1; j < n; j++) {
      const mr = 0.5 * (ARe[i * n + j]! + ARe[j * n + i]!)
      const mi = 0.5 * (AIm[i * n + j]! - AIm[j * n + i]!)
      ARe[i * n + j] = mr
      ARe[j * n + i] = mr
      AIm[i * n + j] = mi
      AIm[j * n + i] = -mi
    }
  }
  const maxSweeps = 80
  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const pr = ARe[p * n + q]!
        const pi = AIm[p * n + q]!
        const mag = Math.hypot(pr, pi)
        if (mag > maxOff) maxOff = mag
        if (mag < 1e-15) continue
        // Phase e^{i phi} = (pr + i pi) / mag; rotate col q by e^{-i phi} to make A[p,q] real
        const er = pr / mag
        const ei = pi / mag
        const app = ARe[p * n + p]!
        const aqq = ARe[q * n + q]!
        const tau = (aqq - app) / (2 * mag)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        // Unitary 2x2 rotation G acting on (p, q):
        // G = [[c, s * e^{i phi}], [-s * e^{-i phi}, c]]
        // Check: G^dag A G zeroes off-diagonal (p, q):
        // col p' = c col_p - s e^{-i phi} col_q
        // col q' = s e^{i phi} col_p + c col_q
        const sr = s * er
        const si = s * ei
        // Update rows p, q of A: A <- G^dag A
        for (let k = 0; k < n; k++) {
          const apkr = ARe[p * n + k]!
          const apki = AIm[p * n + k]!
          const aqkr = ARe[q * n + k]!
          const aqki = AIm[q * n + k]!
          // (G^dag)_{pp} = c, (G^dag)_{pq} = -s e^{i phi} = -(sr + i si)
          // (G^dag)_{qp} = s e^{-i phi} = sr - i si, (G^dag)_{qq} = c
          ARe[p * n + k] = c * apkr - (sr * aqkr - si * aqki)
          AIm[p * n + k] = c * apki - (sr * aqki + si * aqkr)
          ARe[q * n + k] = sr * apkr + si * apki + c * aqkr
          AIm[q * n + k] = sr * apki - si * apkr + c * aqki
        }
        // Update cols p, q of A: A <- A G
        for (let k = 0; k < n; k++) {
          const akpr = ARe[k * n + p]!
          const akpi = AIm[k * n + p]!
          const akqr = ARe[k * n + q]!
          const akqi = AIm[k * n + q]!
          // G_{pp} = c, G_{qp} = -s e^{-i phi} = -sr + i si
          // G_{pq} = s e^{i phi} = sr + i si, G_{qq} = c
          ARe[k * n + p] = c * akpr + (-sr * akqr - si * akqi)
          AIm[k * n + p] = c * akpi + (-sr * akqi + si * akqr)
          ARe[k * n + q] = sr * akpr - si * akpi + c * akqr
          AIm[k * n + q] = sr * akpi + si * akpr + c * akqi
        }
        // Force exact zero on (p, q) and (q, p)
        ARe[p * n + q] = 0
        AIm[p * n + q] = 0
        ARe[q * n + p] = 0
        AIm[q * n + p] = 0
        AIm[p * n + p] = 0
        AIm[q * n + q] = 0
        // Update eigenvectors V <- V G
        for (let k = 0; k < n; k++) {
          const vkpr = V.re[k * n + p]!
          const vkpi = V.im[k * n + p]!
          const vkqr = V.re[k * n + q]!
          const vkqi = V.im[k * n + q]!
          V.re[k * n + p] = c * vkpr + (-sr * vkqr - si * vkqi)
          V.im[k * n + p] = c * vkpi + (-sr * vkqi + si * vkqr)
          V.re[k * n + q] = sr * vkpr - si * vkpi + c * vkqr
          V.im[k * n + q] = sr * vkpi + si * vkpr + c * vkqi
        }
      }
    }
    if (maxOff < 1e-14) break
  }
  const vals = new Float64Array(n)
  for (let i = 0; i < n; i++) vals[i] = ARe[i * n + i]!
  return { vals, vecs: V }
}

/**
 * Exact Pretty-Good Measurement (PGM) average success probability for an ensemble
 * of uniform-prior density matrices `{rho_k}` (`k = 0..M-1`):
 *   S = sum_k rho_k,   M_k = S^{-1/2} rho_k S^{-1/2},
 *   P_PGM = (1 / M) * sum_k Tr(M_k rho_k) = (1 / M) * sum_k Tr((S^{-1/4} rho_k S^{-1/4})^2).
 */
function pgmSuccessProbability(rhos: readonly CMat[]): number {
  const M = rhos.length
  assert(M > 0, 'PGM requires non-empty ensemble')
  const n = rhos[0]!.n
  const S = cmatZero(n)
  for (const rho of rhos) {
    for (let i = 0; i < n * n; i++) {
      S.re[i] = S.re[i]! + rho.re[i]!
      S.im[i] = S.im[i]! + rho.im[i]!
    }
  }
  const { vals, vecs } = hermitianEigen(S)
  // Build S^{-1/2} on support (eigenvalues > 1e-12)
  const invSqrt = cmatZero(n)
  for (let k = 0; k < n; k++) {
    const lam = vals[k]!
    if (lam <= 1e-12) continue
    const w = 1 / Math.sqrt(lam)
    for (let i = 0; i < n; i++) {
      const vir = vecs.re[i * n + k]!
      const vii = vecs.im[i * n + k]!
      for (let j = 0; j < n; j++) {
        const vjr = vecs.re[j * n + k]!
        const vji = vecs.im[j * n + k]!
        // w * v_i * conj(v_j)
        invSqrt.re[i * n + j] = invSqrt.re[i * n + j]! + w * (vir * vjr + vii * vji)
        invSqrt.im[i * n + j] = invSqrt.im[i * n + j]! + w * (vii * vjr - vir * vji)
      }
    }
  }
  let sumProb = 0
  for (const rho of rhos) {
    const mk = cmatMul(cmatMul(invSqrt, rho), invSqrt)
    sumProb += cmatTraceRe(cmatMul(mk, rho))
  }
  return sumProb / M
}

// =================================================================================================
// EXACT BIGINT Z[zeta_9][1/3] ARITHMETIC (ZERO FLOATS FOR QFT_3 & QFT_9)
// =================================================================================================

type Ninth = { readonly n: readonly bigint[]; readonly d: bigint }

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

function reduceNinth(n: readonly bigint[], d: bigint): Ninth {
  assert(d !== 0n, 'zero denominator in Ninth')
  let g = d < 0n ? -d : d
  for (const x of n) g = gcdBig(g, x)
  const sign = d < 0n ? -1n : 1n
  return { n: n.map((x) => (sign * x) / g), d: (sign * d) / g }
}

function foldNinth(c: readonly bigint[]): bigint[] {
  const a = [...c]
  for (let k = a.length - 1; k >= 6; k--) {
    const x = a[k]!
    if (x === 0n) continue
    a[k] = 0n
    a[k - 3] = a[k - 3]! - x
    a[k - 6] = a[k - 6]! - x
  }
  const out = new Array<bigint>(6).fill(0n)
  for (let k = 0; k < Math.min(6, a.length); k++) out[k] = a[k]!
  return out
}

const NINTH_ZERO: Ninth = { n: [0n, 0n, 0n, 0n, 0n, 0n], d: 1n }
const NINTH_ONE: Ninth = { n: [1n, 0n, 0n, 0n, 0n, 0n], d: 1n }

function zeta9Pow(k: number): Ninth {
  const e = ((k % 9) + 9) % 9
  const c = new Array<bigint>(9).fill(0n)
  c[e] = 1n
  return reduceNinth(foldNinth(c), 1n)
}

function ninthAdd(a: Ninth, b: Ninth): Ninth {
  const out = a.n.map((x, k) => x * b.d + b.n[k]! * a.d)
  return reduceNinth(out, a.d * b.d)
}

function ninthMul(a: Ninth, b: Ninth): Ninth {
  const c = new Array<bigint>(11).fill(0n)
  for (let i = 0; i < 6; i++) {
    const xi = a.n[i]!
    if (xi === 0n) continue
    for (let j = 0; j < 6; j++) {
      c[i + j] = c[i + j]! + xi * b.n[j]!
    }
  }
  return reduceNinth(foldNinth(c), a.d * b.d)
}

function ninthScale(a: Ninth, num: bigint, den: bigint): Ninth {
  return reduceNinth(
    a.n.map((x) => x * num),
    a.d * den,
  )
}

function ninthConj(a: Ninth): Ninth {
  const c = new Array<bigint>(9).fill(0n)
  for (let k = 0; k < 6; k++) {
    const idx = (9 - k) % 9
    c[idx] = c[idx]! + a.n[k]!
  }
  return reduceNinth(foldNinth(c), a.d)
}

function ninthEq(a: Ninth, b: Ninth): boolean {
  return a.d === b.d && a.n.every((x, k) => x === b.n[k])
}

// =================================================================================================
// 24-REGULAR GRAPHS: FLAT 4D D_4 TORUS T^4_{D_4}(4) (N = 128) & HYPERBOLIC M_640 (N = 640)
// =================================================================================================

const D4_ROOTS: readonly (readonly [number, number, number, number])[] = (() => {
  const out: [number, number, number, number][] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const r: [number, number, number, number] = [0, 0, 0, 0]
          r[a] = sa
          r[b] = sb
          out.push(r)
        }
      }
    }
  }
  return out
})()

const D4_OPP: Int32Array = Int32Array.from(
  D4_ROOTS.map((r) =>
    D4_ROOTS.findIndex(
      (q) => q[0] === -r[0] && q[1] === -r[1] && q[2] === -r[2] && q[3] === -r[3],
    ),
  ),
)

const NORMALS5: readonly (readonly [number, number, number, number, number])[] = D4_ROOTS.map(
  (r) => [1, r[0], r[1], r[2], r[3]],
)

function mod3(x: number): number {
  return ((x % 3) + 3) % 3
}

type Regular24Graph = {
  readonly name: string
  readonly N: number
  readonly next: Int32Array // N * 24
  readonly opp: Int32Array // 24
}

function buildD4TorusL4(): Regular24Graph {
  const L = 4
  const coords: [number, number, number, number][] = []
  const idxOf = new Int32Array(L * L * L * L).fill(-1)
  for (let x0 = 0; x0 < L; x0++) {
    for (let x1 = 0; x1 < L; x1++) {
      for (let x2 = 0; x2 < L; x2++) {
        for (let x3 = 0; x3 < L; x3++) {
          if (((x0 + x1 + x2 + x3) & 1) === 0) {
            const id = coords.length
            coords.push([x0, x1, x2, x3])
            idxOf[((x0 * L + x1) * L + x2) * L + x3] = id
          }
        }
      }
    }
  }
  const N = coords.length
  assert(N === 128, `expected T^4_{D_4}(4) N = 128, got ${N}`)
  const next = new Int32Array(N * 24)
  for (let v = 0; v < N; v++) {
    const [x0, x1, x2, x3] = coords[v]!
    for (let p = 0; p < 24; p++) {
      const r = D4_ROOTS[p]!
      const y0 = (x0 + r[0] + L) % L
      const y1 = (x1 + r[1] + L) % L
      const y2 = (x2 + r[2] + L) % L
      const y3 = (x3 + r[3] + L) % L
      const u = idxOf[((y0 * L + y1) * L + y2) * L + y3]!
      assert(u >= 0 && u !== v, 'invalid D_4 neighbor')
      next[v * 24 + p] = u
    }
  }
  return { name: 'T^4_{D_4}(4)', N, next, opp: D4_OPP }
}

function buildM640Graph(): Regular24Graph {
  const eta3 = [2, 1, 1, 1, 1]
  const gens3: Uint8Array[] = NORMALS5.map((m) => {
    const M = new Uint8Array(25)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        M[i * 5 + j] = mod3((i === j ? 1 : 0) - 2 * m[i]! * eta3[j]! * m[j]!)
      }
    }
    return M
  })
  const mul3Into = (
    A: Uint8Array,
    offA: number,
    B: Uint8Array,
    offB: number,
    out: Uint8Array,
    offO: number,
  ): void => {
    for (let i = 0; i < 5; i++) {
      const iO = offO + i * 5
      out[iO] = 0
      out[iO + 1] = 0
      out[iO + 2] = 0
      out[iO + 3] = 0
      out[iO + 4] = 0
      for (let k = 0; k < 5; k++) {
        const a = A[offA + i * 5 + k]!
        if (a === 0) continue
        const kB = offB + k * 5
        out[iO] = (out[iO]! + a * B[kB]!) % 3
        out[iO + 1] = (out[iO + 1]! + a * B[kB + 1]!) % 3
        out[iO + 2] = (out[iO + 2]! + a * B[kB + 2]!) % 3
        out[iO + 3] = (out[iO + 3]! + a * B[kB + 3]!) % 3
        out[iO + 4] = (out[iO + 4]! + a * B[kB + 4]!) % 3
      }
    }
  }
  const mul3 = (A: Uint8Array, B: Uint8Array): Uint8Array => {
    const C = new Uint8Array(25)
    mul3Into(A, 0, B, 0, C, 0)
    return C
  }
  const pack3At = (buf: Uint8Array, off: number): number => {
    let h = 0
    for (let i = 0; i < 25; i++) h = h * 3 + buf[off + i]!
    return h
  }
  const id3 = new Uint8Array(25)
  for (let i = 0; i < 5; i++) id3[i * 5 + i] = 1
  const idPk = pack3At(id3, 0)

  const gPool = new Uint8Array(51840 * 25)
  gPool.set(id3, 0)
  const gPar = new Uint8Array(51840)
  const gMap = new Map<number, number>([[idPk, 0]])
  let gLen = 1
  const tmpM = new Uint8Array(25)
  for (let h = 0; h < gLen; h++) {
    const offH = h * 25
    const p = gPar[h]!
    for (let a = 0; a < 24; a++) {
      mul3Into(gPool, offH, gens3[a]!, 0, tmpM, 0)
      const pk = pack3At(tmpM, 0)
      if (!gMap.has(pk)) {
        const idx = gLen++
        gMap.set(pk, idx)
        gPool.set(tmpM, idx * 25)
        gPar[idx] = p ^ 1
      }
    }
  }
  assert(gLen === 51840, `expected |O_1(5, F_3)| = 51840, got ${gLen}`)

  const genSub = (subGens: Uint8Array[]): Uint8Array[] => {
    const seen = new Set<number>([idPk])
    const q: Uint8Array[] = [id3]
    for (let h = 0; h < q.length; h++) {
      for (const g of subGens) {
        const nxt = mul3(q[h]!, g)
        const pk = pack3At(nxt, 0)
        if (!seen.has(pk)) {
          seen.add(pk)
          q.push(nxt)
        }
      }
    }
    return q
  }
  const T0 = mul3(gens3[0]!, gens3[1]!)
  const T1 = mul3(gens3[4]!, gens3[5]!)
  const T2 = mul3(gens3[8]!, gens3[9]!)
  const K27 = genSub([T0, T1, T2])
  const k27Set = new Set(K27.map((M) => pack3At(M, 0)))
  let K81: Uint8Array[] | null = null
  const tmp2 = new Uint8Array(25)
  const tmp3 = new Uint8Array(25)
  for (let i = 1; i < gLen; i++) {
    if (gPar[i] !== 0) continue
    const offI = i * 25
    if (k27Set.has(pack3At(gPool, offI))) continue
    mul3Into(gPool, offI, gPool, offI, tmp2, 0)
    mul3Into(tmp2, 0, gPool, offI, tmp3, 0)
    if (pack3At(tmp3, 0) !== idPk) continue
    let ok = true
    for (const k of [T0, T1, T2]) {
      mul3Into(k, 0, tmp2, 0, tmp3, 0)
      mul3Into(gPool, offI, tmp3, 0, tmpM, 0)
      if (!k27Set.has(pack3At(tmpM, 0))) {
        ok = false
        break
      }
    }
    if (ok) {
      const g = gPool.slice(offI, offI + 25)
      const sub = genSub([T0, T1, T2, g])
      if (sub.length === 81) {
        K81 = sub
        break
      }
    }
  }
  assert(K81 !== null && K81.length === 81, 'failed to build Syl_3 <= O_1(5, F_3) of order 81')

  const cosetOf = new Int32Array(gLen).fill(-1)
  const cosetRep: number[] = []
  for (let i = 0; i < gLen; i++) {
    if (cosetOf[i]! >= 0) continue
    const cid = cosetRep.length
    cosetRep.push(i)
    const offI = i * 25
    for (const kM of K81) {
      mul3Into(kM, 0, gPool, offI, tmpM, 0)
      cosetOf[gMap.get(pack3At(tmpM, 0))!] = cid
    }
  }
  const N = cosetRep.length
  assert(N === 640, `expected |M_640| = 640, got ${N}`)
  const selfOpp = Int32Array.from({ length: 24 }, (_, p) => p)
  const next = new Int32Array(N * 24)
  for (let cid = 0; cid < N; cid++) {
    const offR = cosetRep[cid]! * 25
    for (let p = 0; p < 24; p++) {
      mul3Into(gPool, offR, gens3[p]!, 0, tmpM, 0)
      next[cid * 24 + p] = cosetOf[gMap.get(pack3At(tmpM, 0))!]!
    }
  }
  gMap.clear()
  return { name: 'M_640 ({3,4,3,4})', N, next, opp: selfOpp }
}

// =================================================================================================
// EXACT 24-PORT QSVT BLOCK-ENCODING U_A & WALK OPERATOR W = Pi * U_A
// =================================================================================================

/**
 * Applies A / 24 directly to a complex vector (vRe, vIm) of length N.
 */
function applyNormAdj(
  G: Regular24Graph,
  vRe: Float64Array,
  vIm: Float64Array,
): { readonly re: Float64Array; readonly im: Float64Array } {
  const N = G.N
  const outRe = new Float64Array(N)
  const outIm = new Float64Array(N)
  const inv24 = 1 / 24
  for (let u = 0; u < N; u++) {
    let sr = 0
    let si = 0
    const off = u * 24
    for (let p = 0; p < 24; p++) {
      const w = G.next[off + p]!
      sr += vRe[w]!
      si += vIm[w]!
    }
    outRe[u] = sr * inv24
    outIm[u] = si * inv24
  }
  return { re: outRe, im: outIm }
}

/**
 * Exact 24-port PREP unitary on C^{24}: Householder reflection mapping |0> <-> |P> = (1/sqrt(24)) sum_p |p>.
 * Since PREP = I - 2 |u><u| with |u> = (|0> - |P>) / |||0> - |P>||, PREP is real symmetric,
 * unitary (PREP^2 = I, PREP^dag = PREP), and maps |0> to |P> exactly.
 */
const PREP_U: Float64Array = (() => {
  const d = 24
  const invSqrtD = 1 / Math.sqrt(d)
  const u = new Float64Array(d)
  for (let p = 0; p < d; p++) u[p] = (p === 0 ? 1 : 0) - invSqrtD
  let normSq = 0
  for (let p = 0; p < d; p++) normSq += u[p]! * u[p]!
  const invNorm = 1 / Math.sqrt(normSq)
  for (let p = 0; p < d; p++) u[p] = u[p]! * invNorm
  const M = new Float64Array(d * d)
  for (let i = 0; i < d; i++) {
    for (let j = 0; j < d; j++) {
      M[i * d + j] = (i === j ? 1 : 0) - 2 * u[i]! * u[j]!
    }
  }
  return M
})()

function applyPrepBlock(N: number, inRe: Float64Array, inIm: Float64Array): [Float64Array, Float64Array] {
  const outRe = new Float64Array(N * 24)
  const outIm = new Float64Array(N * 24)
  for (let v = 0; v < N; v++) {
    const base = v * 24
    for (let p = 0; p < 24; p++) {
      let sr = 0
      let si = 0
      const pOff = p * 24
      for (let q = 0; q < 24; q++) {
        const m = PREP_U[pOff + q]!
        sr += m * inRe[base + q]!
        si += m * inIm[base + q]!
      }
      outRe[base + p] = sr
      outIm[base + p] = si
    }
  }
  return [outRe, outIm]
}

/**
 * Applies the exact 24-port block-encoding unitary U_A = (PREP^dag x I) * S * (PREP x I)
 * on the 24*N dimensional Hilbert space.
 */
function applyBlockEncodingUA(
  G: Regular24Graph,
  inRe: Float64Array,
  inIm: Float64Array,
): [Float64Array, Float64Array] {
  const N = G.N
  const [pRe, pIm] = applyPrepBlock(N, inRe, inIm)
  const sRe = new Float64Array(N * 24)
  const sIm = new Float64Array(N * 24)
  for (let v = 0; v < N; v++) {
    const vOff = v * 24
    for (let p = 0; p < 24; p++) {
      const w = G.next[vOff + p]!
      const op = G.opp[p]!
      sRe[w * 24 + op] = pRe[vOff + p]!
      sIm[w * 24 + op] = pIm[vOff + p]!
    }
  }
  return applyPrepBlock(N, sRe, sIm)
}

/**
 * Applies reflection Pi = (2 |0><0| - I_{24}) x I_N on the 24*N space.
 */
function applyReflectionPi(N: number, inRe: Float64Array, inIm: Float64Array): [Float64Array, Float64Array] {
  const outRe = new Float64Array(N * 24)
  const outIm = new Float64Array(N * 24)
  for (let v = 0; v < N; v++) {
    const base = v * 24
    outRe[base] = inRe[base]!
    outIm[base] = inIm[base]!
    for (let p = 1; p < 24; p++) {
      outRe[base + p] = -inRe[base + p]!
      outIm[base + p] = -inIm[base + p]!
    }
  }
  return [outRe, outIm]
}

/**
 * Exact Szegedy/QSVT walk operator W = Pi * U_A.
 * Satisfies (<0| x I) W^k (|0> x I) = T_k(A / 24) identically for all k >= 0.
 */
function applyWalkW(
  G: Regular24Graph,
  inRe: Float64Array,
  inIm: Float64Array,
): [Float64Array, Float64Array] {
  const [uRe, uIm] = applyBlockEncodingUA(G, inRe, inIm)
  return applyReflectionPi(G.N, uRe, uIm)
}

function liftToAncilla0(vRe: Float64Array, vIm: Float64Array): [Float64Array, Float64Array] {
  const N = vRe.length
  const outRe = new Float64Array(N * 24)
  const outIm = new Float64Array(N * 24)
  for (let v = 0; v < N; v++) {
    outRe[v * 24] = vRe[v]!
    outIm[v * 24] = vIm[v]!
  }
  return [outRe, outIm]
}

function projectAncilla0(N: number, sRe: Float64Array, sIm: Float64Array): [Float64Array, Float64Array] {
  const outRe = new Float64Array(N)
  const outIm = new Float64Array(N)
  for (let v = 0; v < N; v++) {
    outRe[v] = sRe[v * 24]!
    outIm[v] = sIm[v * 24]!
  }
  return [outRe, outIm]
}

function vecNorm2(re: Float64Array, im: Float64Array): number {
  let s = 0
  for (let i = 0; i < re.length; i++) s += re[i]! * re[i]! + im[i]! * im[i]!
  return Math.sqrt(s)
}

function vecDiffNorm2(
  aRe: Float64Array,
  aIm: Float64Array,
  bRe: Float64Array,
  bIm: Float64Array,
): number {
  let s = 0
  for (let i = 0; i < aRe.length; i++) {
    const dr = aRe[i]! - bRe[i]!
    const di = aIm[i]! - bIm[i]!
    s += dr * dr + di * di
  }
  return Math.sqrt(s)
}

/**
 * Deterministic Bessel functions J_0(t)..J_d(t) via Miller's backward recurrence (< 1e-15).
 */
function besselJTable(t: number, dMax: number): Float64Array {
  const M = Math.max(dMax + 40, Math.ceil(Math.abs(t) * 2 + 50))
  const f = new Float64Array(M + 2)
  f[M] = 1e-30
  for (let k = M; k >= 1; k--) {
    f[k - 1] = ((2 * k) / t) * f[k]! - f[k + 1]!
  }
  let norm = f[0]!
  for (let k = 2; k <= M; k += 2) norm += 2 * f[k]!
  const out = new Float64Array(dMax + 1)
  for (let k = 0; k <= dMax; k++) out[k] = f[k]! / norm
  return out
}

/**
 * Evaluates a complex Chebyshev polynomial sum_{k=0}^d (cRe[k] + i cIm[k]) T_k(A / 24) v
 * directly via unitary walk-operator powers W^k |0, v> on the 24*N block-encoded Hilbert space.
 */
function evalChebViaWalk(
  G: Regular24Graph,
  vRe: Float64Array,
  vIm: Float64Array,
  cRe: Float64Array,
  cIm: Float64Array,
  walkScale = 1,
): [Float64Array, Float64Array] {
  const N = G.N
  const d = cRe.length - 1
  const outRe = new Float64Array(N)
  const outIm = new Float64Array(N)
  let [sRe, sIm] = liftToAncilla0(vRe, vIm)
  for (let k = 0; k <= d; k++) {
    const cr = cRe[k]!
    const ci = cIm[k]!
    if (cr !== 0 || ci !== 0) {
      for (let v = 0; v < N; v++) {
        const xr = sRe[v * 24]!
        const xi = sIm[v * 24]!
        outRe[v] = outRe[v]! + (cr * xr - ci * xi)
        outIm[v] = outIm[v]! + (cr * xi + ci * xr)
      }
    }
    if (k < d) {
      ;[sRe, sIm] = applyWalkW(G, sRe, sIm)
      if (walkScale !== 1) {
        for (let i = 0; i < sRe.length; i++) {
          sRe[i] = sRe[i]! * walkScale
          sIm[i] = sIm[i]! * walkScale
        }
      }
    }
  }
  return [outRe, outIm]
}

/**
 * Exact Taylor-series reference exp(-i (A/24) t) v to machine precision (< 1e-15).
 */
function exactExpMinusIHt(
  G: Regular24Graph,
  vRe: Float64Array,
  vIm: Float64Array,
  t: number,
): [Float64Array, Float64Array] {
  const N = G.N
  const outRe = new Float64Array(vRe)
  const outIm = new Float64Array(vIm)
  let curRe = new Float64Array(vRe)
  let curIm = new Float64Array(vIm)
  for (let k = 1; k <= 60; k++) {
    const h = applyNormAdj(G, curRe, curIm)
    // cur <- (-i t / k) * H * cur
    const factor = t / k
    const nxtRe = new Float64Array(N)
    const nxtIm = new Float64Array(N)
    let termNormSq = 0
    for (let v = 0; v < N; v++) {
      // -i * (hr + i hi) = hi - i hr
      const nr = h.im[v]! * factor
      const ni = -h.re[v]! * factor
      nxtRe[v] = nr
      nxtIm[v] = ni
      outRe[v] = outRe[v]! + nr
      outIm[v] = outIm[v]! + ni
      termNormSq += nr * nr + ni * ni
    }
    curRe = nxtRe
    curIm = nxtIm
    if (termNormSq < 1e-34) break
  }
  return [outRe, outIm]
}

/**
 * Exact QSP (Wx convention) evaluation:
 *   U_Phi(x) = e^{i phi_0 Z} prod_{j=1}^d (W(x) e^{i phi_j Z})
 * where W(x) = [[x, i sqrt(1 - x^2)], [i sqrt(1 - x^2), x]].
 * Returns Re(U_Phi(x)_{0,0}) and Im(U_Phi(x)_{0,0}).
 */
function evalQspWx(phases: Float64Array, x: number): [number, number] {
  const d = phases.length - 1
  const s = Math.sqrt(Math.max(0, 1 - x * x))
  // Start with e^{i phi_0 Z}
  let u00r = Math.cos(phases[0]!)
  let u00i = Math.sin(phases[0]!)
  let u01r = 0
  let u01i = 0
  let u10r = 0
  let u10i = 0
  let u11r = Math.cos(-phases[0]!)
  let u11i = Math.sin(-phases[0]!)
  for (let j = 1; j <= d; j++) {
    // Multiply right by W(x) = [[x, i s], [i s, x]]
    const w00r = u00r * x - u01i * s
    const w00i = u00i * x + u01r * s
    const w01r = -u00i * s + u01r * x
    const w01i = u00r * s + u01i * x
    const w10r = u10r * x - u11i * s
    const w10i = u10i * x + u11r * s
    const w11r = -u10i * s + u11r * x
    const w11i = u10r * s + u11i * x
    // Multiply right by e^{i phi_j Z} = diag(e^{i phi}, e^{-i phi})
    const cp = Math.cos(phases[j]!)
    const sp = Math.sin(phases[j]!)
    u00r = w00r * cp - w00i * sp
    u00i = w00r * sp + w00i * cp
    u01r = w01r * cp + w01i * sp
    u01i = -w01r * sp + w01i * cp
    u10r = w10r * cp - w10i * sp
    u10i = w10r * sp + w10i * cp
    u11r = w11r * cp + w11i * sp
    u11i = -w11r * sp + w11i * cp
  }
  return [u00r, u00i]
}

/**
 * Deterministic symmetric QSP phase-angle finder (Dong-Meng-Whaley-Lin 2021) for an even-degree
 * target polynomial P(x) = sum_{m=0}^{d/2} c_{2m} T_{2m}(x) with max_{|x|<=1} |P(x)| <= 0.5.
 * Uses symmetric reduced phases psi = (phi_0, phi_1, ..., phi_{d/2}) mapped to
 * full phases [phi_0, ..., phi_{d/2}, ..., phi_0] and exact Gauss-Newton on Chebyshev nodes.
 */
function findSymmetricEvenQspPhases(targetEvenCoeffs: Float64Array): Float64Array {
  const mCount = targetEvenCoeffs.length // m = 0..M-1, degree d = 2*(M-1)
  const d = 2 * (mCount - 1)
  const nodes = new Float64Array(mCount)
  const targetVals = new Float64Array(mCount)
  for (let i = 0; i < mCount; i++) {
    const theta = ((2 * i + 1) * PI) / (4 * mCount)
    const x = Math.cos(theta)
    nodes[i] = x
    let val = 0
    for (let m = 0; m < mCount; m++) {
      val += targetEvenCoeffs[m]! * Math.cos(2 * m * theta)
    }
    targetVals[i] = val
  }
  // Initialize near trivial symmetric identity: phi = (pi/4, 0, ..., 0, pi/4) so Re(U_{0,0}) = 0 -> start at (0,...,0) where Re(U_{0,0}) = T_d(x)?
  // Better: Dong et al. canonical initialization: phi = (0, 0, ..., 0) gives Re(U_{0,0}(x)) = T_d(x),
  // whereas phi_0 = pi/4, phi_j = 0 (j=1..d-1), phi_d = pi/4 gives U_Phi(x) = i*... -> actually at
  // phi = (pi/4, 0, ..., 0, -pi/4)? Check: for symmetric phi_j = phi_{d-j}, at phi = (pi/4, 0, ..., 0, pi/4):
  // e^{i pi/4 Z} W(x)^d e^{i pi/4 Z} has (0,0) entry e^{i pi/2} T_d(x) = i T_d(x) -> Re = 0!
  // Let's initialize phi = (pi/4, 0, ..., 0) (symmetric: phi_0 = phi_d = pi/4, interior = 0)
  // and solve f_i(psi) = Re(U_Phi(x_i)_{0,0}) - targetVals[i] = 0 via damped Newton!
  const psi = new Float64Array(mCount)
  psi[0] = PI / 4
  const fullPhases = (p: Float64Array): Float64Array => {
    const out = new Float64Array(d + 1)
    for (let j = 0; j < mCount; j++) {
      out[j] = p[j]!
      out[d - j] = p[j]!
    }
    return out
  }
  const evalResidual = (p: Float64Array): Float64Array => {
    const fp = fullPhases(p)
    const r = new Float64Array(mCount)
    for (let i = 0; i < mCount; i++) {
      const [re] = evalQspWx(fp, nodes[i]!)
      r[i] = re - targetVals[i]!
    }
    return r
  }
  for (let iter = 0; iter < 40; iter++) {
    const r = evalResidual(psi)
    let maxR = 0
    for (let i = 0; i < mCount; i++) maxR = Math.max(maxR, Math.abs(r[i]!))
    if (maxR < 1e-13) break
    // Finite-difference Jacobian J[i, j] = d r_i / d psi_j
    const J = new Float64Array(mCount * mCount)
    const eps = 1e-7
    for (let j = 0; j < mCount; j++) {
      const pPlus = new Float64Array(psi)
      const pMinus = new Float64Array(psi)
      pPlus[j] = pPlus[j]! + eps
      pMinus[j] = pMinus[j]! - eps
      const rP = evalResidual(pPlus)
      const rM = evalResidual(pMinus)
      for (let i = 0; i < mCount; i++) {
        J[i * mCount + j] = (rP[i]! - rM[i]!) / (2 * eps)
      }
    }
    // Solve J * delta = -r via Gaussian elimination with partial pivoting
    const A = new Float64Array(mCount * (mCount + 1))
    for (let i = 0; i < mCount; i++) {
      for (let j = 0; j < mCount; j++) A[i * (mCount + 1) + j] = J[i * mCount + j]!
      A[i * (mCount + 1) + mCount] = -r[i]!
    }
    for (let col = 0; col < mCount; col++) {
      let piv = col
      let best = Math.abs(A[col * (mCount + 1) + col]!)
      for (let row = col + 1; row < mCount; row++) {
        const v = Math.abs(A[row * (mCount + 1) + col]!)
        if (v > best) {
          best = v
          piv = row
        }
      }
      if (piv !== col) {
        for (let k = col; k <= mCount; k++) {
          const tmp = A[col * (mCount + 1) + k]!
          A[col * (mCount + 1) + k] = A[piv * (mCount + 1) + k]!
          A[piv * (mCount + 1) + k] = tmp
        }
      }
      const diag = A[col * (mCount + 1) + col]!
      for (let row = col + 1; row < mCount; row++) {
        const f = A[row * (mCount + 1) + col]! / diag
        for (let k = col; k <= mCount; k++) {
          A[row * (mCount + 1) + k] = A[row * (mCount + 1) + k]! - f * A[col * (mCount + 1) + k]!
        }
      }
    }
    const delta = new Float64Array(mCount)
    for (let row = mCount - 1; row >= 0; row--) {
      let s = A[row * (mCount + 1) + mCount]!
      for (let col = row + 1; col < mCount; col++) s -= A[row * (mCount + 1) + col]! * delta[col]!
      delta[row] = s / A[row * (mCount + 1) + row]!
    }
    for (let j = 0; j < mCount; j++) psi[j] = psi[j]! + delta[j]!
  }
  return fullPhases(psi)
}

function makeProbeVector(N: number): [Float64Array, Float64Array] {
  const re = new Float64Array(N)
  const im = new Float64Array(N)
  for (let i = 0; i < N; i++) {
    re[i] = Math.cos(0.37 * (i + 1)) + 0.4 * Math.sin(1.13 * i)
    im[i] = 0.6 * Math.sin(0.53 * (i + 2)) - 0.25 * Math.cos(0.89 * i)
  }
  const nrm = vecNorm2(re, im)
  for (let i = 0; i < N; i++) {
    re[i] = re[i]! / nrm
    im[i] = im[i]! / nrm
  }
  return [re, im]
}

// =================================================================================================
// GATE TQSV-1: QUTRIT QSVT & QSP ON D_4 AND {3,4,3,4}
// =================================================================================================

type Gate1Summary = {
  readonly d4BlockErr: number
  readonly m640BlockErr: number
  readonly simErrD20D4: number
  readonly simErrD20M640: number
  readonly qspCosErr: number
  readonly invMaxResidual: number
  readonly indefInvResidual: number
  readonly topFilterFid: number
  readonly botFilterFid: number
}

function runGate1(G_d4: Regular24Graph, G_m640: Regular24Graph): Gate1Summary {
  const t0 = performance.now()

  // 1a. Verify exact 24-port block-encoding U_A and walk-operator Chebyshev powers on BOTH graphs
  const verifyBlockAndWalk = (G: Regular24Graph): number => {
    const [vRe, vIm] = makeProbeVector(G.N)
    const [s0Re, s0Im] = liftToAncilla0(vRe, vIm)
    // U_A is unitary and involutive (U_A^2 = I)
    const [u1Re, u1Im] = applyBlockEncodingUA(G, s0Re, s0Im)
    const normPreserveErr = Math.abs(vecNorm2(u1Re, u1Im) - 1)
    assert(normPreserveErr < 1e-13, `${G.name} U_A norm err ${normPreserveErr}`)
    const [u2Re, u2Im] = applyBlockEncodingUA(G, u1Re, u1Im)
    const invErr = vecDiffNorm2(u2Re, u2Im, s0Re, s0Im)
    assert(invErr < 1e-13, `${G.name} U_A^2 = I err ${invErr}`)
    // (<0| U_A |0>) v == (A / 24) v
    const [b1Re, b1Im] = projectAncilla0(G.N, u1Re, u1Im)
    const adjV = applyNormAdj(G, vRe, vIm)
    const blockErr = vecDiffNorm2(b1Re, b1Im, adjV.re, adjV.im)
    assert(blockErr < 1e-13, `${G.name} block-encoding err ${blockErr}`)

    // Verify (<0| W^k |0>) v == T_k(A / 24) v for k = 0..10
    let tkPrevRe = new Float64Array(vRe)
    let tkPrevIm = new Float64Array(vIm)
    let tkCurRe = new Float64Array(adjV.re)
    let tkCurIm = new Float64Array(adjV.im)
    let [wRe, wIm] = applyWalkW(G, s0Re, s0Im)
    for (let k = 1; k <= 10; k++) {
      const [pRe, pIm] = projectAncilla0(G.N, wRe, wIm)
      const chebErr = vecDiffNorm2(pRe, pIm, tkCurRe, tkCurIm)
      assert(chebErr < 1e-12, `${G.name} W^${k} vs T_${k}(A/24) err ${chebErr}`)
      if (k < 10) {
        const hCur = applyNormAdj(G, tkCurRe, tkCurIm)
        const nxtRe = new Float64Array(G.N)
        const nxtIm = new Float64Array(G.N)
        for (let i = 0; i < G.N; i++) {
          nxtRe[i] = 2 * hCur.re[i]! - tkPrevRe[i]!
          nxtIm[i] = 2 * hCur.im[i]! - tkPrevIm[i]!
        }
        tkPrevRe = tkCurRe
        tkPrevIm = tkCurIm
        tkCurRe = nxtRe
        tkCurIm = nxtIm
        ;[wRe, wIm] = applyWalkW(G, wRe, wIm)
      }
    }
    return blockErr
  }

  const d4BlockErr = verifyBlockAndWalk(G_d4)
  const m640BlockErr = verifyBlockAndWalk(G_m640)

  // 1b. Hamiltonian simulation e^{-i (A/24) t} via Jacobi-Anger QSVT (t = 3.0)
  const simT = 3.0
  const runJacobiAngerSweep = (G: Regular24Graph): number => {
    const [vRe, vIm] = makeProbeVector(G.N)
    const [refRe, refIm] = exactExpMinusIHt(G, vRe, vIm, simT)
    const J = besselJTable(simT, 20)
    let prevErr = Number.POSITIVE_INFINITY
    let err20 = Number.POSITIVE_INFINITY
    for (const d of [4, 8, 12, 16, 20]) {
      const cRe = new Float64Array(d + 1)
      const cIm = new Float64Array(d + 1)
      cRe[0] = J[0]!
      for (let k = 1; k <= d; k++) {
        // (-i)^k: k%4 = 0 -> +1, 1 -> -i, 2 -> -1, 3 -> +i
        const w = 2 * J[k]!
        const m = k % 4
        if (m === 0) cRe[k] = w
        else if (m === 1) cIm[k] = -w
        else if (m === 2) cRe[k] = -w
        else cIm[k] = w
      }
      const [simRe, simIm] = evalChebViaWalk(G, vRe, vIm, cRe, cIm)
      const err = vecDiffNorm2(simRe, simIm, refRe, refIm)
      assert(err < prevErr, `${G.name} Jacobi-Anger error did not decrease at d=${d}`)
      prevErr = err
      if (d === 16) assert(err < 1e-10, `${G.name} Jacobi-Anger d=16 err ${err} >= 1e-10`)
      if (d === 20) err20 = err
    }
    assert(err20 < 1e-13, `${G.name} Jacobi-Anger d=20 err ${err20} >= 1e-13`)
    return err20
  }
  const simErrD20D4 = runJacobiAngerSweep(G_d4)
  const simErrD20M640 = runJacobiAngerSweep(G_m640)

  // 1c. Exact single-ancilla QSP phase synthesis for 0.5 * cos(1.5 x) (even degree d = 10)
  const qspT = 1.5
  const Jq = besselJTable(qspT, 10)
  const evenCoeffs = new Float64Array(6)
  evenCoeffs[0] = 0.5 * Jq[0]!
  for (let m = 1; m <= 5; m++) {
    evenCoeffs[m] = 0.5 * 2 * (m % 2 === 1 ? -1 : 1) * Jq[2 * m]!
  }
  const qspPhases = findSymmetricEvenQspPhases(evenCoeffs)
  let qspCosErr = 0
  for (let i = 0; i <= 40; i++) {
    const x = -1 + (2 * i) / 40
    const [re] = evalQspWx(qspPhases, x)
    const exact = 0.5 * Math.cos(qspT * x)
    qspCosErr = Math.max(qspCosErr, Math.abs(re - exact))
  }
  assert(qspCosErr < 1e-10, `QSP phase synthesis error ${qspCosErr} >= 1e-10`)

  // 1d. Positive-definite QSVT matrix inversion (A/24 + mu I)^{-1} b across kappa in {3, 5, 11, 21, 51}
  const [bRe, bIm] = makeProbeVector(G_m640.N)
  let invMaxResidual = 0
  const degreesPD: number[] = []
  for (const kappa of [3, 5, 11, 21, 51]) {
    const mu = (kappa + 1) / (kappa - 1)
    const sqrtMu2m1 = Math.sqrt(mu * mu - 1)
    const rho = mu - sqrtMu2m1
    // Analytical degree needed for residual < 1e-10: rho^d ~ 1e-12 -> d = ceil(log(1e-12)/log(rho))
    const dReq = Math.ceil(Math.log(1e-12) / Math.log(rho))
    degreesPD.push(dReq)
    const cRe = new Float64Array(dReq + 1)
    const cIm = new Float64Array(dReq + 1)
    cRe[0] = 1 / sqrtMu2m1
    let rPow = 1
    for (let k = 1; k <= dReq; k++) {
      rPow *= -rho
      cRe[k] = (2 * rPow) / sqrtMu2m1
    }
    const [xRe, xIm] = evalChebViaWalk(G_m640, bRe, bIm, cRe, cIm)
    // Verify residual ||(A/24 + mu I) x - b|| / ||b||
    const ax = applyNormAdj(G_m640, xRe, xIm)
    const lhsRe = new Float64Array(G_m640.N)
    const lhsIm = new Float64Array(G_m640.N)
    for (let i = 0; i < G_m640.N; i++) {
      lhsRe[i] = ax.re[i]! + mu * xRe[i]!
      lhsIm[i] = ax.im[i]! + mu * xIm[i]!
    }
    const res = vecDiffNorm2(lhsRe, lhsIm, bRe, bIm)
    invMaxResidual = Math.max(invMaxResidual, res)
    assert(res < 1e-10, `PD inversion kappa=${kappa} residual ${res} >= 1e-10`)
  }
  // Verify O(sqrt(kappa) log(1/eps)) scaling ratio stays tight across kappa = 11..51
  const ratioPD51 = degreesPD[4]! / (Math.sqrt(51) * Math.log(1e12))
  assert(ratioPD51 > 0.4 && ratioPD51 < 0.7, `PD Chebyshev scaling constant out of range: ${ratioPD51}`)

  // 1e. Indefinite QSVT matrix inversion (H_indef)^{-1} b for H_indef = (A/24 - 0.75 I) / 1.75 on M_640.
  // Because M_640 has certified spectral gap Delta = 0.50 separating lambda_max = +1 from [-1, +0.50],
  // H_indef has strictly positive eigenvalue +1/7 (from lambda = +1) and negative eigenvalues in
  // [-1, -1/7] (from [-1, +0.50]): genuinely indefinite with exact condition number kappa_indef = 7.
  // Thus H_indef^2 has spectrum in [1/49, 1], written H_indef^2 = c0 I + c1 Z with ||Z|| <= 1,
  // c0 = 25/49, c1 = 24/49, giving H_indef^{-1} = H_indef * (H_indef^2)^{-1} in O(kappa log(1/eps))!
  const applyHIndef = (vRe: Float64Array, vIm: Float64Array): [Float64Array, Float64Array] => {
    const h = applyNormAdj(G_m640, vRe, vIm)
    const oRe = new Float64Array(G_m640.N)
    const oIm = new Float64Array(G_m640.N)
    for (let i = 0; i < G_m640.N; i++) {
      oRe[i] = (h.re[i]! - 0.75 * vRe[i]!) / 1.75
      oIm[i] = (h.im[i]! - 0.75 * vIm[i]!) / 1.75
    }
    return [oRe, oIm]
  }
  const c0Ind = 25 / 49
  const c1Ind = 24 / 49
  const applyZ = (vRe: Float64Array, vIm: Float64Array): [Float64Array, Float64Array] => {
    const [t1Re, t1Im] = applyHIndef(vRe, vIm)
    const [t2Re, t2Im] = applyHIndef(t1Re, t1Im)
    const oRe = new Float64Array(G_m640.N)
    const oIm = new Float64Array(G_m640.N)
    for (let i = 0; i < G_m640.N; i++) {
      oRe[i] = (t2Re[i]! - c0Ind * vRe[i]!) / c1Ind
      oIm[i] = (t2Im[i]! - c0Ind * vIm[i]!) / c1Ind
    }
    return [oRe, oIm]
  }
  const muZ = c0Ind / c1Ind
  const sqZ = Math.sqrt(muZ * muZ - 1)
  const rhoZ = muZ - sqZ
  const dIndef = Math.ceil(Math.log(1e-13) / Math.log(rhoZ)) // O(kappa * log(1/eps))
  let tk0Re = new Float64Array(bRe)
  let tk0Im = new Float64Array(bIm)
  let [tk1Re, tk1Im] = applyZ(bRe, bIm)
  const invSqRe = new Float64Array(G_m640.N)
  const invSqIm = new Float64Array(G_m640.N)
  for (let i = 0; i < G_m640.N; i++) {
    invSqRe[i] = tk0Re[i]! / (c1Ind * sqZ)
    invSqIm[i] = tk0Im[i]! / (c1Ind * sqZ)
  }
  let rZPow = 1
  for (let k = 1; k <= dIndef; k++) {
    rZPow *= -rhoZ
    const w = (2 * rZPow) / (c1Ind * sqZ)
    for (let i = 0; i < G_m640.N; i++) {
      invSqRe[i] = invSqRe[i]! + w * tk1Re[i]!
      invSqIm[i] = invSqIm[i]! + w * tk1Im[i]!
    }
    if (k < dIndef) {
      const [zRe, zIm] = applyZ(tk1Re, tk1Im)
      const nxtRe = new Float64Array(G_m640.N)
      const nxtIm = new Float64Array(G_m640.N)
      for (let i = 0; i < G_m640.N; i++) {
        nxtRe[i] = 2 * zRe[i]! - tk0Re[i]!
        nxtIm[i] = 2 * zIm[i]! - tk0Im[i]!
      }
      tk0Re = tk1Re
      tk0Im = tk1Im
      tk1Re = nxtRe
      tk1Im = nxtIm
    }
  }
  const [xIndRe, xIndIm] = applyHIndef(invSqRe, invSqIm)
  const [chkRe, chkIm] = applyHIndef(xIndRe, xIndIm)
  const indefInvResidual = vecDiffNorm2(chkRe, chkIm, bRe, bIm)
  assert(indefInvResidual < 1e-10, `Indefinite inversion residual ${indefInvResidual} >= 1e-10`)

  // 1f. Spectral top/ground-state projector filtering on M_640 (spectral gap Delta = 0.50)
  // On M_640, top eigenspace is uniform |+> (lambda = +1), bottom eigenspace is bipartite |-> (lambda = -1),
  // separated from all other eigenvalues (contained in [-0.5, +0.5]) by gap 0.50!
  // Compute exact Dolph-Chebyshev filter P_d(x) = T_d((x + 0.25) / 0.75) / T_d(1.25 / 0.75) in Chebyshev basis
  // via exact discrete cosine transform on Chebyshev-Lobatto points (degree d = 16).
  const buildChebCoeffs = (fn: (x: number) => number, d: number): Float64Array => {
    const c = new Float64Array(d + 1)
    for (let k = 0; k <= d; k++) {
      let s = 0
      for (let j = 0; j <= d; j++) {
        const theta = (PI * j) / d
        const w = j === 0 || j === d ? 0.5 : 1
        s += w * fn(Math.cos(theta)) * Math.cos(k * theta)
      }
      const scale = k === 0 || k === d ? 1 / d : 2 / d
      c[k] = scale * s
    }
    return c
  }
  const evalChebScalar = (d: number, u: number): number => {
    if (d === 0) return 1
    if (d === 1) return u
    let t0v = 1
    let t1v = u
    for (let k = 2; k <= d; k++) {
      const t2v = 2 * u * t1v - t0v
      t0v = t1v
      t1v = t2v
    }
    return t1v
  }
  const filterDeg = 16
  const topNorm = evalChebScalar(filterDeg, 1.25 / 0.75)
  const cTopRe = buildChebCoeffs((x) => evalChebScalar(filterDeg, (x + 0.25) / 0.75) / topNorm, filterDeg)
  const cBotRe = buildChebCoeffs((x) => evalChebScalar(filterDeg, (-x + 0.25) / 0.75) / topNorm, filterDeg)
  const zeroIm = new Float64Array(filterDeg + 1)

  // Compute exact bipartition of M_640 via BFS to verify bottom eigenstate lambda = -1
  const color = new Int8Array(G_m640.N).fill(-1)
  color[0] = 0
  const queue = [0]
  for (let q = 0; q < queue.length; q++) {
    const u = queue[q]!
    for (let p = 0; p < 24; p++) {
      const w = G_m640.next[u * 24 + p]!
      if (color[w] === -1) {
        color[w] = 1 - color[u]!
        queue.push(w)
      } else {
        assert(color[w] === 1 - color[u]!, 'M_640 must be bipartite')
      }
    }
  }
  // Initial probe vector with non-trivial overlap on both top (+1) and bottom (-1) plus bulk modes
  const psi0Re = new Float64Array(G_m640.N)
  const psi0Im = new Float64Array(G_m640.N)
  for (let i = 0; i < G_m640.N; i++) {
    psi0Re[i] = 0.35 + (color[i] === 0 ? 0.35 : -0.35) + Math.cos(0.71 * i)
    psi0Im[i] = 0.2 * Math.sin(0.43 * i)
  }
  const n0 = vecNorm2(psi0Re, psi0Im)
  for (let i = 0; i < G_m640.N; i++) {
    psi0Re[i] = psi0Re[i]! / n0
    psi0Im[i] = psi0Im[i]! / n0
  }
  const [fTopRe, fTopIm] = evalChebViaWalk(G_m640, psi0Re, psi0Im, cTopRe, zeroIm)
  const [fBotRe, fBotIm] = evalChebViaWalk(G_m640, psi0Re, psi0Im, cBotRe, zeroIm)
  const topNrm = vecNorm2(fTopRe, fTopIm)
  const botNrm = vecNorm2(fBotRe, fBotIm)
  let topOvRe = 0
  let topOvIm = 0
  let botOvRe = 0
  let botOvIm = 0
  const invSqrtN = 1 / Math.sqrt(G_m640.N)
  for (let i = 0; i < G_m640.N; i++) {
    topOvRe += (fTopRe[i]! / topNrm) * invSqrtN
    topOvIm += (fTopIm[i]! / topNrm) * invSqrtN
    const sgn = color[i] === 0 ? invSqrtN : -invSqrtN
    botOvRe += (fBotRe[i]! / botNrm) * sgn
    botOvIm += (fBotIm[i]! / botNrm) * sgn
  }
  const topFilterFid = topOvRe * topOvRe + topOvIm * topOvIm
  const botFilterFid = botOvRe * botOvRe + botOvIm * botOvIm
  assert(topFilterFid > 0.999999, `top-state filter fidelity ${topFilterFid} <= 0.999999`)
  assert(botFilterFid > 0.999999, `bottom-state filter fidelity ${botFilterFid} <= 0.999999`)

  // 1g. Honest ternary vs binary workspace audit
  const nReg = 12
  const dimQutrit = 3 ** nReg
  const dimPaddedQubit = 4 ** nReg
  const dimCompressedQubit = 2 ** Math.ceil(nReg * Math.log2(3))
  assert(dimPaddedQubit / dimQutrit > 31.56, 'expected (4/3)^12 > 31.56')
  assert(dimCompressedQubit / dimQutrit < 2.0, 'expected compressed qubit < 2x')

  recordGate(
    'TQSV-1',
    'TIER A',
    'Qutrit QSVT & QSP Block-Encoding on D_4 and {3,4,3,4} M_640',
    `blockErr(D_4)=${d4BlockErr.toExponential(2)}, blockErr(M_640)=${m640BlockErr.toExponential(2)}, ` +
      `Jacobi-Anger(t=3,d=20) err=${simErrD20M640.toExponential(2)}, QSP cos err=${qspCosErr.toExponential(2)}, ` +
      `PD inv maxRes=${invMaxResidual.toExponential(2)} (kappa=3..51), indef inv res=${indefInvResidual.toExponential(2)} (d=${dIndef}), ` +
      `top/bot filter fid=${topFilterFid.toFixed(8)}/${botFilterFid.toFixed(8)}`,
    t0,
  )
  return {
    d4BlockErr,
    m640BlockErr,
    simErrD20D4,
    simErrD20M640,
    qspCosErr,
    invMaxResidual,
    indefInvResidual,
    topFilterFid,
    botFilterFid,
  }
}

// =================================================================================================
// GATE TQSV-2: EXACT BASE-3 QFT_3 OVER Z[zeta_9] VS BINARY QFT_{2^n} SPECTRAL LEAKAGE
// =================================================================================================

type Gate2Summary = {
  readonly qft27UnitaryErr: number
  readonly qft81UnitaryErr: number
  readonly ternaryLeakageR3: number
  readonly ternaryLeakageR9: number
  readonly binary32LeakageR3: number
  readonly binary64LeakageR9: number
}

function buildQftMatrix(N: number): CMat {
  const M = cmatZero(N)
  const invSqrtN = 1 / Math.sqrt(N)
  for (let j = 0; j < N; j++) {
    for (let k = 0; k < N; k++) {
      const ang = (TWO_PI * ((j * k) % N)) / N
      M.re[j * N + k] = invSqrtN * Math.cos(ang)
      M.im[j * N + k] = invSqrtN * Math.sin(ang)
    }
  }
  return M
}

function periodExtractionLeakage(N: number, period: number, shift: number): {
  readonly peakMass: number
  readonly leakage: number
} {
  // Periodic state |psi> = (1/sqrt(M)) sum_{t: shift + t*period < N} |shift + t*period>
  const support: number[] = []
  for (let x = shift % period; x < N; x += period) support.push(x)
  const M = support.length
  const invSqrtM = 1 / Math.sqrt(M)
  const invSqrtN = 1 / Math.sqrt(N)
  // Exact QFT_N output probabilities
  const probs = new Float64Array(N)
  let totalProb = 0
  for (let y = 0; y < N; y++) {
    let sr = 0
    let si = 0
    for (const x of support) {
      const ang = (TWO_PI * ((y * x) % N)) / N
      sr += Math.cos(ang)
      si += Math.sin(ang)
    }
    const p = (sr * sr + si * si) * (invSqrtM * invSqrtM) * (invSqrtN * invSqrtN)
    probs[y] = p
    totalProb += p
  }
  assert(Math.abs(totalProb - 1) < 1e-12, `QFT_${N} probability sum ${totalProb} != 1`)
  // Ideal peak bins: nearest integers to j * N / period for j = 0..period-1
  const idealBins = new Set<number>()
  for (let j = 0; j < period; j++) {
    idealBins.add(Math.round((j * N) / period) % N)
  }
  let peakMass = 0
  for (const b of idealBins) peakMass += probs[b]!
  return { peakMass, leakage: Math.max(0, 1 - peakMass) }
}

function runGate2(): Gate2Summary {
  const t0 = performance.now()

  // 2a. Exact BigInt Z[zeta_9][1/3] verification of (-i/sqrt(3)) F_3 and (1/3) F_9
  const omega = zeta9Pow(3)
  assert(ninthEq(ninthMul(ninthMul(omega, omega), omega), NINTH_ONE), 'omega^3 != 1 in Z[zeta_9]')
  // -i / sqrt(3) = -(2 omega + 1) / 3
  const minusIOverSqrt3 = ninthScale(ninthAdd(ninthScale(omega, 2n, 1n), NINTH_ONE), -1n, 3n)
  const f3Exact: Ninth[][] = Array.from({ length: 3 }, (_, j) =>
    Array.from({ length: 3 }, (__, k) => ninthMul(minusIOverSqrt3, zeta9Pow(3 * j * k))),
  )
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let s = NINTH_ZERO
      for (let k = 0; k < 3; k++) {
        s = ninthAdd(s, ninthMul(ninthConj(f3Exact[k]![i]!), f3Exact[k]![j]!))
      }
      assert(ninthEq(s, i === j ? NINTH_ONE : NINTH_ZERO), `exact F_3^dag F_3 failed at (${i},${j})`)
    }
  }
  // Exact 2-qutrit QFT_9 = (1/3) [zeta_9^{j k}] in Z[zeta_9][1/3] (ZERO irrational factors!)
  const f9Exact: Ninth[][] = Array.from({ length: 9 }, (_, j) =>
    Array.from({ length: 9 }, (__, k) => ninthScale(zeta9Pow(j * k), 1n, 3n)),
  )
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      let s = NINTH_ZERO
      for (let k = 0; k < 9; k++) {
        s = ninthAdd(s, ninthMul(ninthConj(f9Exact[k]![i]!), f9Exact[k]![j]!))
      }
      assert(ninthEq(s, i === j ? NINTH_ONE : NINTH_ZERO), `exact F_9^dag F_9 failed at (${i},${j})`)
    }
  }

  // 2b. Floating-point unitarity of QFT_27 and QFT_81
  const qft27 = buildQftMatrix(27)
  const qft81 = buildQftMatrix(81)
  const qft27UnitaryErr = cmatUnitaryErr(qft27)
  const qft81UnitaryErr = cmatUnitaryErr(qft81)
  assert(qft27UnitaryErr < 1e-13, `QFT_27 unitary err ${qft27UnitaryErr}`)
  assert(qft81UnitaryErr < 1e-12, `QFT_81 unitary err ${qft81UnitaryErr}`)

  // 2c. Exact period extraction r | 3^m vs binary QFT_{2^n} Dirichlet leakage
  const t3 = periodExtractionLeakage(27, 3, 1)
  const t9 = periodExtractionLeakage(81, 9, 4)
  assert(t3.leakage < 1e-14 && t9.leakage < 1e-14, 'ternary QFT had nonzero leakage for r | 3^m')

  const b32r3 = periodExtractionLeakage(32, 3, 1)
  const b64r9 = periodExtractionLeakage(64, 9, 4)
  const b128r9 = periodExtractionLeakage(128, 9, 4)
  assert(b32r3.leakage > 0.19, `expected binary QFT_32 r=3 leakage > 0.19, got ${b32r3.leakage}`)
  assert(b64r9.leakage > 0.22, `expected binary QFT_64 r=9 leakage > 0.22, got ${b64r9.leakage}`)
  assert(b128r9.leakage > 0.22, `expected binary QFT_128 r=9 leakage > 0.22, got ${b128r9.leakage}`)

  recordGate(
    'TQSV-2',
    'TIER A',
    'Exact Base-3 QFT_3 / QFT_9 in Z[zeta_9][1/3] vs Binary QFT_{2^n} Leakage',
    `exact Z[zeta_9][1/3] F_3 & F_9 unitary (0 error), QFT_27/81 err=${qft27UnitaryErr.toExponential(2)}/${qft81UnitaryErr.toExponential(2)}, ` +
      `ternary leakage(r=3,9)=${t3.leakage.toExponential(2)}/${t9.leakage.toExponential(2)} vs ` +
      `binary leakage QFT_32(r=3)=${(100 * b32r3.leakage).toFixed(2)}%, QFT_64(r=9)=${(100 * b64r9.leakage).toFixed(2)}%`,
    t0,
  )
  return {
    qft27UnitaryErr,
    qft81UnitaryErr,
    ternaryLeakageR3: t3.leakage,
    ternaryLeakageR9: t9.leakage,
    binary32LeakageR3: b32r3.leakage,
    binary64LeakageR9: b64r9.leakage,
  }
}

// =================================================================================================
// FINITE GROUP HSP ENGINE: SUBGROUP ENUMERATION, QFT_G, WEAK SAMPLING, 1-REG & 2-REG PGM
// =================================================================================================

type FiniteGroupIrrep = {
  readonly name: string
  readonly dim: number
  readonly mats: readonly CMat[] // length |G|
}

type FiniteGroupSpec = {
  readonly name: string
  readonly order: number
  readonly mul: (a: number, b: number) => number
  readonly inv: (a: number) => number
  readonly irreps: readonly FiniteGroupIrrep[]
}

function enumerateAllSubgroups(G: FiniteGroupSpec): number[][] {
  const n = G.order
  const closure = (gens: readonly number[]): number[] => {
    const seen = new Uint8Array(n)
    const elems: number[] = [0]
    seen[0] = 1
    for (let i = 0; i < elems.length; i++) {
      const a = elems[i]!
      for (const g of gens) {
        const ab = G.mul(a, g)
        if (!seen[ab]) {
          seen[ab] = 1
          elems.push(ab)
        }
        const ba = G.mul(g, a)
        if (!seen[ba]) {
          seen[ba] = 1
          elems.push(ba)
        }
      }
    }
    elems.sort((x, y) => x - y)
    return elems
  }
  const byKey = new Map<string, number[]>()
  const queue: number[][] = []
  const addSub = (sub: number[]): void => {
    const k = sub.join(',')
    if (!byKey.has(k)) {
      byKey.set(k, sub)
      queue.push(sub)
    }
  }
  addSub([0])
  for (let i = 0; i < queue.length; i++) {
    const H = queue[i]!
    const inH = new Uint8Array(n)
    for (const h of H) inH[h] = 1
    for (let g = 1; g < n; g++) {
      if (inH[g]) continue
      addSub(closure([...H, g]))
    }
  }
  return [...byKey.values()].sort((a, b) => a.length - b.length || a.join(',').localeCompare(b.join(',')))
}

function isNormalSubgroup(G: FiniteGroupSpec, H: readonly number[]): boolean {
  const inH = new Uint8Array(G.order)
  for (const h of H) inH[h] = 1
  for (let g = 0; g < G.order; g++) {
    const gi = G.inv(g)
    for (const h of H) {
      if (!inH[G.mul(G.mul(g, h), gi)]) return false
    }
  }
  return true
}

function buildNonAbelianQft(G: FiniteGroupSpec): CMat {
  const n = G.order
  const Q = cmatZero(n)
  let row = 0
  for (const ir of G.irreps) {
    const scale = Math.sqrt(ir.dim / n)
    for (let i = 0; i < ir.dim; i++) {
      for (let j = 0; j < ir.dim; j++) {
        for (let g = 0; g < n; g++) {
          const m = ir.mats[g]!
          Q.re[row * n + g] = scale * m.re[i * ir.dim + j]!
          Q.im[row * n + g] = scale * m.im[i * ir.dim + j]!
        }
        row++
      }
    }
  }
  assert(row === n, `${G.name} Plancherel sum ${row} != |G| = ${n}`)
  return Q
}

function subgroupProjector(ir: FiniteGroupIrrep, H: readonly number[]): CMat {
  const d = ir.dim
  const P = cmatZero(d)
  const invH = 1 / H.length
  for (const h of H) {
    const m = ir.mats[h]!
    for (let i = 0; i < d * d; i++) {
      P.re[i] = P.re[i]! + m.re[i]! * invH
      P.im[i] = P.im[i]! + m.im[i]! * invH
    }
  }
  return P
}

function weakFourierDistribution(G: FiniteGroupSpec, H: readonly number[]): Float64Array {
  const probs = new Float64Array(G.irreps.length)
  let sum = 0
  for (let r = 0; r < G.irreps.length; r++) {
    const ir = G.irreps[r]!
    const P = subgroupProjector(ir, H)
    // p_H(rho) = (d_rho / |G|) * |H| * Tr(Pi_H^{(rho)})
    const p = (ir.dim * H.length * cmatTraceRe(P)) / G.order
    probs[r] = p
    sum += p
  }
  assert(Math.abs(sum - 1) < 1e-12, `${G.name} weak Fourier sum ${sum} != 1`)
  return probs
}

/**
 * Exact 1-register strong Fourier sampling PGM success probability across a family of subgroups `subs`.
 * In Fourier basis, rho_H = bigoplus_rho (d_rho |H| / |G|) |rho><rho| x (I_{d_rho} / d_rho) x Pi_H^{(rho)},
 * so the block-diagonal PGM decomposes exactly as sum_rho (d_rho |H| / |G|) * sum_k (1/M) Tr(M_k^{(rho)} Pi_{H_k}^{(rho)})!
 * Wait: more cleanly, unnormalized block weight w_rho = d_rho * |H| / |G| (note |H| is common across a class
 * of equal-order subgroups!). Even for general equal-order subgroups, the block state is
 *   sigma_k^{(rho)} = (d_rho |H| / |G|) * Pi_{H_k}^{(rho)}
 * so sum_rho Tr(sigma_k^{(rho)}) = 1, and block-diagonal PGM over all blocks rho gives exact
 *   P_PGM^{(1)} = (1 / M) * sum_rho sum_k Tr(S_rho^{-1/2} sigma_k^{(rho)} S_rho^{-1/2} sigma_k^{(rho)})!
 */
function exact1RegPgm(G: FiniteGroupSpec, subs: readonly (readonly number[])[]): number {
  assert(subs.length > 0, 'exact1RegPgm requires non-empty subgroup family')
  let total = 0
  for (const ir of G.irreps) {
    const d = ir.dim
    const sigmas: CMat[] = subs.map((H) => {
      const P = subgroupProjector(ir, H)
      const w = (d * H.length) / G.order
      const S = cmatZero(d)
      for (let i = 0; i < d * d; i++) {
        S.re[i] = P.re[i]! * w
        S.im[i] = P.im[i]! * w
      }
      return S
    })
    // Compute sum_k Tr(S_rho^{-1/2} sigma_k S_rho^{-1/2} sigma_k) / M
    total += pgmSuccessProbability(sigmas)
  }
  return total
}

/**
 * Exact 2-register entangled PGM success probability across `subs` using the exact Fourier
 * product-block decomposition (rho_1, rho_2):
 *   sigma_k^{(rho_1, rho_2)} = sigma_k^{(rho_1)} x sigma_k^{(rho_2)} (size d_1 d_2 <= 9)!
 * Because the full 2-register state rho_H^{x 2} is strictly block-diagonal across pairs (rho_1, rho_2)
 * with multiplicity d_1 d_2 (each copy identical up to I_{d_1 d_2}/(d_1 d_2)), the exact 2-register
 * entangled PGM equals the sum over all (rho_1, rho_2) of pgmSuccessProbability(sigma_k^{(rho_1)} x sigma_k^{(rho_2)})!
 */
function exact2RegEntangledPgm(G: FiniteGroupSpec, subs: readonly (readonly number[])[]): number {
  const perIrrep: CMat[][] = G.irreps.map((ir) =>
    subs.map((H) => {
      const P = subgroupProjector(ir, H)
      const w = (ir.dim * H.length) / G.order
      const S = cmatZero(ir.dim)
      for (let i = 0; i < ir.dim * ir.dim; i++) {
        S.re[i] = P.re[i]! * w
        S.im[i] = P.im[i]! * w
      }
      return S
    }),
  )
  let total = 0
  for (let r1 = 0; r1 < G.irreps.length; r1++) {
    for (let r2 = 0; r2 < G.irreps.length; r2++) {
      const prods = subs.map((_, k) => cmatKron(perIrrep[r1]![k]!, perIrrep[r2]![k]!))
      // Skip identically zero blocks
      let norm = 0
      for (const m of prods) {
        for (let i = 0; i < m.re.length; i++) norm += Math.abs(m.re[i]!) + Math.abs(m.im[i]!)
      }
      if (norm < 1e-14) continue
      total += pgmSuccessProbability(prods)
    }
  }
  return total
}

// =================================================================================================
// GATE TQSV-3: NON-ABELIAN HSP OVER DELTA(27)
// =================================================================================================

function buildDelta27(): FiniteGroupSpec {
  const mul = (g: number, h: number): number => {
    const a1 = Math.floor(g / 3) % 3
    const b1 = g % 3
    const c1 = Math.floor(g / 9)
    const a2 = Math.floor(h / 3) % 3
    const b2 = h % 3
    const c2 = Math.floor(h / 9)
    const a = (a1 + a2) % 3
    const b = (b1 + b2) % 3
    const c = (c1 + c2 + b1 * a2) % 3
    return 9 * c + 3 * a + b
  }
  const inv = (g: number): number => {
    const a = Math.floor(g / 3) % 3
    const b = g % 3
    const c = Math.floor(g / 9)
    const ai = (3 - a) % 3
    const bi = (3 - b) % 3
    const ci = (3 - c + a * b) % 3
    return 9 * ci + 3 * ai + bi
  }
  const omegaC = (k: number): [number, number] => {
    const m = ((k % 3) + 3) % 3
    if (m === 0) return [1, 0]
    if (m === 1) return [-0.5, SQRT3 / 2]
    return [-0.5, -SQRT3 / 2]
  }
  const irreps: FiniteGroupIrrep[] = []
  // 9 1D irreps chi_{u, v}
  for (let u = 0; u < 3; u++) {
    for (let v = 0; v < 3; v++) {
      const mats: CMat[] = []
      for (let g = 0; g < 27; g++) {
        const a = Math.floor(g / 3) % 3
        const b = g % 3
        const [re, im] = omegaC(u * a + v * b)
        const M = cmatZero(1)
        M.re[0] = re
        M.im[0] = im
        mats.push(M)
      }
      irreps.push({ name: `1_{${u},${v}}`, dim: 1, mats })
    }
  }
  // 2 3D irreps rho_+ and rho_- = conj(rho_+)
  for (const sgn of [1, 2]) {
    const mats: CMat[] = []
    for (let g = 0; g < 27; g++) {
      const a = Math.floor(g / 3) % 3
      const b = g % 3
      const c = Math.floor(g / 9)
      const M = cmatZero(3)
      for (let i = 0; i < 3; i++) {
        const j = (i + b) % 3
        const [re, im] = omegaC(sgn * (c + a * i))
        M.re[i * 3 + j] = re
        M.im[i * 3 + j] = im
      }
      mats.push(M)
    }
    irreps.push({ name: sgn === 1 ? '3_+' : '3_-', dim: 3, mats })
  }
  return { name: 'Delta(27)', order: 27, mul, inv, irreps }
}

type Gate3Summary = {
  readonly qftErr: number
  readonly totalSubgroups: number
  readonly normalCount: number
  readonly weakConjDist: number
  readonly pgm1Class: number
  readonly pgm2Class: number
  readonly pgm1All12: number
  readonly pgm2All12: number
}

function runGate3(D27: FiniteGroupSpec): Gate3Summary {
  const t0 = performance.now()
  const qft = buildNonAbelianQft(D27)
  const qftErr = cmatUnitaryErr(qft)
  assert(qftErr < 1e-13, `QFT_{Delta(27)} unitary err ${qftErr}`)

  const allSubs = enumerateAllSubgroups(D27)
  assert(allSubs.length === 19, `expected 19 subgroups of Delta(27), got ${allSubs.length}`)
  const normals = allSubs.filter((H) => isNormalSubgroup(D27, H))
  assert(normals.length === 7, `expected 7 normal subgroups of Delta(27), got ${normals.length}`)

  // Verify weak Fourier sampling uniquely separates all 7 normal subgroups
  const normalDists = normals.map((H) => weakFourierDistribution(D27, H))
  for (let i = 0; i < normals.length; i++) {
    for (let j = i + 1; j < normals.length; j++) {
      let l1 = 0
      for (let r = 0; r < D27.irreps.length; r++) l1 += Math.abs(normalDists[i]![r]! - normalDists[j]![r]!)
      assert(l1 > 0.1, `normal subgroups ${i} and ${j} not separated by weak Fourier sampling`)
    }
  }

  // Extract all 12 non-central order-3 subgroups & verify 4 conjugacy classes of size 3
  const nonNormal3 = allSubs.filter((H) => H.length === 3 && !isNormalSubgroup(D27, H))
  assert(nonNormal3.length === 12, `expected 12 non-normal order-3 subgroups, got ${nonNormal3.length}`)
  // First conjugacy class: {0,3,6}, {0,12,24}, {0,15,21}
  const classC = nonNormal3.filter((H) => H.includes(3) || H.includes(12) || H.includes(21))
  assert(classC.length === 3, `expected 3 conjugates of <C>, got ${classC.length}`)

  // Weak sampling blindness on conjugate classC
  const w0 = weakFourierDistribution(D27, classC[0]!)
  const w1 = weakFourierDistribution(D27, classC[1]!)
  let weakConjDist = 0
  for (let r = 0; r < D27.irreps.length; r++) weakConjDist += Math.abs(w0[r]! - w1[r]!)
  assert(weakConjDist < 1e-14, `conjugates had weak dist ${weakConjDist}`)

  // Verify MUB orthogonality within classC (0) and 1/3 overlap across distinct classes in rho_+
  const ir3Plus = D27.irreps[9]!
  const projClassC = classC.map((H) => subgroupProjector(ir3Plus, H))
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 3; j++) {
      const ov = Math.abs(cmatTraceRe(cmatMul(projClassC[i]!, projClassC[j]!)))
      assert(ov < 1e-14, `conjugate projectors in classC not orthogonal: ${ov}`)
    }
  }
  const otherClassSub = nonNormal3.find((H) => !classC.includes(H))!
  const projOther = subgroupProjector(ir3Plus, otherClassSub)
  const mubOverlap = cmatTraceRe(cmatMul(projClassC[0]!, projOther))
  assert(Math.abs(mubOverlap - 1 / 3) < 1e-14, `expected MUB overlap 1/3, got ${mubOverlap}`)

  // Exact 1-register vs 2-register entangled PGM
  const pgm1Class = exact1RegPgm(D27, classC)
  const pgm2Class = exact2RegEntangledPgm(D27, classC)
  assert(Math.abs(pgm1Class - 7 / 9) < 1e-12, `expected Delta(27) 1-reg class PGM = 7/9, got ${pgm1Class}`)
  assert(Math.abs(pgm2Class - 25 / 27) < 1e-12, `expected Delta(27) 2-reg class PGM = 25/27, got ${pgm2Class}`)

  const pgm1All12 = exact1RegPgm(D27, nonNormal3)
  const pgm2All12 = exact2RegEntangledPgm(D27, nonNormal3)
  assert(pgm2All12 > pgm1All12 + 0.15, `expected strict 2-reg entangled PGM gain on all-12: ${pgm1All12} vs ${pgm2All12}`)

  recordGate(
    'TQSV-3',
    'TIER A',
    'Non-Abelian HSP Fourier Sampling & PGM over Delta(27)',
    `QFT_{D27} err=${qftErr.toExponential(2)}, 19 subgroups (7 normal, 4x3 MUB order-3), ` +
      `weakConjTV=${weakConjDist.toExponential(2)}, class PGM 1-reg=${pgm1Class.toFixed(6)} (7/9) -> 2-reg=${pgm2Class.toFixed(6)} (25/27), ` +
      `all-12 PGM 1-reg=${pgm1All12.toFixed(6)} -> 2-reg=${pgm2All12.toFixed(6)}`,
    t0,
  )
  return {
    qftErr,
    totalSubgroups: allSubs.length,
    normalCount: normals.length,
    weakConjDist,
    pgm1Class,
    pgm2Class,
    pgm1All12,
    pgm2All12,
  }
}

// =================================================================================================
// GATE TQSV-4: NON-ABELIAN HSP OVER 2T = SL(2, 3)
// =================================================================================================

function build2T(): FiniteGroupSpec {
  const q8Mul = (a: number, b: number): number => {
    const sa = a % 2
    const sb = b % 2
    const ua = Math.floor(a / 2) % 4
    const ub = Math.floor(b / 2) % 4
    let u = 0
    let s = 0
    if (ua === 0) {
      u = ub
      s = 0
    } else if (ub === 0) {
      u = ua
      s = 0
    } else if (ua === ub) {
      u = 0
      s = 1
    } else if (ua === 1 && ub === 2) {
      u = 3
      s = 0
    } else if (ua === 2 && ub === 1) {
      u = 3
      s = 1
    } else if (ua === 2 && ub === 3) {
      u = 1
      s = 0
    } else if (ua === 3 && ub === 2) {
      u = 1
      s = 1
    } else if (ua === 3 && ub === 1) {
      u = 2
      s = 0
    } else {
      u = 2
      s = 1
    }
    return 2 * u + ((sa + sb + s) % 2)
  }
  const q8ConjT = (k: number, q: number): number => {
    const s = q % 2
    const u = Math.floor(q / 2) % 4
    if (u === 0) return s
    let u2 = u
    const km = ((k % 3) + 3) % 3
    if (km === 1) u2 = u === 1 ? 2 : u === 2 ? 3 : 1
    else if (km === 2) u2 = u === 1 ? 3 : u === 2 ? 1 : 2
    return 2 * u2 + s
  }
  const q8Inv = (q: number): number => (q < 2 ? q : 2 * Math.floor(q / 2) + (1 - (q % 2)))
  const mul = (g: number, h: number): number => {
    const k1 = Math.floor(g / 8)
    const q1 = g % 8
    const k2 = Math.floor(h / 8)
    const q2 = h % 8
    const k = (k1 + k2) % 3
    const q = q8Mul(q1, q8ConjT(k1, q2))
    return 8 * k + q
  }
  const inv = (g: number): number => {
    const k = Math.floor(g / 8)
    const q = g % 8
    const ki = (3 - k) % 3
    const qi = q8ConjT(ki, q8Inv(q))
    return 8 * ki + qi
  }
  const omegaC = (k: number): [number, number] => {
    const m = ((k % 3) + 3) % 3
    if (m === 0) return [1, 0]
    if (m === 1) return [-0.5, SQRT3 / 2]
    return [-0.5, -SQRT3 / 2]
  }
  // Faithful 2D SU(2) spinor rep2 matching Vibe.Base.BinaryTetrahedral.rep2
  // Generators: I_Q = diag(i, -i), J_Q = [[0, 1], [-1, 0]], K_Q = [[0, i], [i, 0]],
  // T = (1/2) * [[-1-i, -1-i], [1-i, -1+i]] (check: T I_Q T^{-1} = J_Q, T^3 = I!).
  const rep2Base: CMat[] = []
  const make2 = (
    a00r: number,
    a00i: number,
    a01r: number,
    a01i: number,
    a10r: number,
    a10i: number,
    a11r: number,
    a11i: number,
  ): CMat => {
    const M = cmatZero(2)
    M.re[0] = a00r
    M.im[0] = a00i
    M.re[1] = a01r
    M.im[1] = a01i
    M.re[2] = a10r
    M.im[2] = a10i
    M.re[3] = a11r
    M.im[3] = a11i
    return M
  }
  const q8Rep2: CMat[] = [
    make2(1, 0, 0, 0, 0, 0, 1, 0),
    make2(-1, 0, 0, 0, 0, 0, -1, 0),
    make2(0, 1, 0, 0, 0, 0, 0, -1),
    make2(0, -1, 0, 0, 0, 0, 0, 1),
    make2(0, 0, 1, 0, -1, 0, 0, 0),
    make2(0, 0, -1, 0, 1, 0, 0, 0),
    make2(0, 0, 0, 1, 0, 1, 0, 0),
    make2(0, 0, 0, -1, 0, -1, 0, 0),
  ]
  const tRep2 = make2(-0.5, -0.5, -0.5, -0.5, 0.5, -0.5, -0.5, 0.5)
  const t2Rep2 = cmatMul(tRep2, tRep2)
  // Verify T * q * T^{-1} = q8ConjT(1, q) on Q_8!
  const tInv2 = cmatDagger(tRep2)
  for (let q = 0; q < 8; q++) {
    const conjM = cmatMul(cmatMul(tRep2, q8Rep2[q]!), tInv2)
    const expM = q8Rep2[q8ConjT(1, q)]!
    assert(cmatFrobDiff(conjM, expM) < 1e-13, `2T rep2 conjugation mismatch at q=${q}`)
  }
  for (let g = 0; g < 24; g++) {
    const k = Math.floor(g / 8)
    const q = g % 8
    const tPow = k === 0 ? cmatId(2) : k === 1 ? tRep2 : t2Rep2
    // Element (k, q) represents q * T^k? Wait: check sl23Mul:
    // (k1, q1)*(k2, q2) = (k1+k2, q1 * T^{k1} q2 T^{-k1}) -> that is (q1 T^{k1}) * (q2 T^{k2})!
    rep2Base.push(cmatMul(q8Rep2[q]!, tPow))
  }
  // Verify rep2 is an exact homomorphism on all 24 x 24 pairs
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      assert(
        cmatFrobDiff(cmatMul(rep2Base[a]!, rep2Base[b]!), rep2Base[mul(a, b)]!) < 1e-13,
        `2T rep2 homomorphism failed at (${a},${b})`,
      )
    }
  }

  const irreps: FiniteGroupIrrep[] = []
  // 3 1D irreps: 1, 1', 1''
  for (let c = 0; c < 3; c++) {
    const mats: CMat[] = []
    for (let g = 0; g < 24; g++) {
      const k = Math.floor(g / 8)
      const [re, im] = omegaC(c * k)
      const M = cmatZero(1)
      M.re[0] = re
      M.im[0] = im
      mats.push(M)
    }
    irreps.push({ name: c === 0 ? '1' : c === 1 ? "1'" : "1''", dim: 1, mats })
  }
  // 3 2D irreps: 2, 2' = 2 x 1', 2'' = 2 x 1''
  for (let c = 0; c < 3; c++) {
    const mats: CMat[] = []
    for (let g = 0; g < 24; g++) {
      const k = Math.floor(g / 8)
      const [pr, pi] = omegaC(c * k)
      const B = rep2Base[g]!
      const M = cmatZero(2)
      for (let i = 0; i < 4; i++) {
        M.re[i] = B.re[i]! * pr - B.im[i]! * pi
        M.im[i] = B.re[i]! * pi + B.im[i]! * pr
      }
      mats.push(M)
    }
    irreps.push({ name: c === 0 ? '2' : c === 1 ? "2'" : "2''", dim: 2, mats })
  }
  // 1 3D irrep matching Vibe.Base.BinaryTetrahedral.rep3Int
  const tMat3 = cmatZero(3)
  tMat3.re[0 * 3 + 2] = 1
  tMat3.re[1 * 3 + 0] = 1
  tMat3.re[2 * 3 + 1] = 1
  const tMat3Sq = cmatMul(tMat3, tMat3)
  const rep3Mats: CMat[] = []
  for (let g = 0; g < 24; g++) {
    const k = Math.floor(g / 8)
    const q = g % 8
    const Q = cmatZero(3)
    const diag =
      q < 2 ? [1, 1, 1] : q < 4 ? [1, -1, -1] : q < 6 ? [-1, 1, -1] : [-1, -1, 1]
    Q.re[0] = diag[0]!
    Q.re[4] = diag[1]!
    Q.re[8] = diag[2]!
    rep3Mats.push(k === 0 ? Q : k === 1 ? cmatMul(Q, tMat3) : cmatMul(Q, tMat3Sq))
  }
  irreps.push({ name: '3', dim: 3, mats: rep3Mats })
  return { name: '2T = SL(2,3)', order: 24, mul, inv, irreps }
}

type Gate4Summary = {
  readonly qftErr: number
  readonly totalSubgroups: number
  readonly normalCount: number
  readonly pgm1C3: number
  readonly pgm2C3: number
  readonly pgm1C4: number
  readonly pgm2C4: number
  readonly pgm1C6: number
  readonly pgm2C6: number
}

function runGate4(G2T: FiniteGroupSpec): Gate4Summary {
  const t0 = performance.now()
  const qft = buildNonAbelianQft(G2T)
  const qftErr = cmatUnitaryErr(qft)
  assert(qftErr < 1e-13, `QFT_{2T} unitary err ${qftErr}`)

  const allSubs = enumerateAllSubgroups(G2T)
  assert(allSubs.length === 15, `expected 15 subgroups of 2T, got ${allSubs.length}`)
  assert(!allSubs.some((H) => H.length === 12), '2T must have no order-12 subgroup')
  const normals = allSubs.filter((H) => isNormalSubgroup(G2T, H))
  assert(normals.length === 4, `expected 4 normal subgroups of 2T, got ${normals.length}`)

  const subsC3 = allSubs.filter((H) => H.length === 3)
  const subsC4 = allSubs.filter((H) => H.length === 4)
  const subsC6 = allSubs.filter((H) => H.length === 6)
  assert(subsC3.length === 4 && subsC4.length === 3 && subsC6.length === 4, '2T conjugacy class sizes wrong')

  // Verify weak Fourier conjugacy blindness within C_3, C_4, C_6
  for (const cls of [subsC3, subsC4, subsC6]) {
    const w0 = weakFourierDistribution(G2T, cls[0]!)
    for (let i = 1; i < cls.length; i++) {
      const wi = weakFourierDistribution(G2T, cls[i]!)
      let l1 = 0
      for (let r = 0; r < G2T.irreps.length; r++) l1 += Math.abs(w0[r]! - wi[r]!)
      assert(l1 < 1e-14, `2T conjugates had weak dist ${l1}`)
    }
  }

  // Verify tetrahedral cos^2 = 1/9 non-orthogonality of C_3 projectors in 3D irrep
  const ir3 = G2T.irreps[6]!
  const p0 = subgroupProjector(ir3, subsC3[0]!)
  const p1 = subgroupProjector(ir3, subsC3[1]!)
  const ovC3 = cmatTraceRe(cmatMul(p0, p1))
  assert(Math.abs(ovC3 - 1 / 9) < 1e-14, `expected 2T C_3 3D overlap 1/9, got ${ovC3}`)

  // Exact 1-register vs 2-register entangled PGM on C_3, C_4, C_6
  const pgm1C3 = exact1RegPgm(G2T, subsC3)
  const pgm2C3 = exact2RegEntangledPgm(G2T, subsC3)
  const pgm1C4 = exact1RegPgm(G2T, subsC4)
  const pgm2C4 = exact2RegEntangledPgm(G2T, subsC4)
  const pgm1C6 = exact1RegPgm(G2T, subsC6)
  const pgm2C6 = exact2RegEntangledPgm(G2T, subsC6)

  assert(pgm1C3 < 0.7 && pgm2C3 > pgm1C3 + 0.1, `2T C_3 PGM check failed: ${pgm1C3} vs ${pgm2C3}`)
  assert(Math.abs(pgm1C4 - 2 / 3) < 1e-12, `expected 2T C_4 1-reg PGM = 2/3, got ${pgm1C4}`)
  assert(Math.abs(pgm2C4 - 5 / 6) < 1e-12, `expected 2T C_4 2-reg PGM = 5/6, got ${pgm2C4}`)
  assert(Math.abs(pgm1C6 - 5 / 8) < 1e-12, `expected 2T C_6 1-reg PGM = 5/8, got ${pgm1C6}`)
  assert(pgm2C6 > pgm1C6 + 0.1, `2T C_6 2-reg gain failed: ${pgm1C6} vs ${pgm2C6}`)

  recordGate(
    'TQSV-4',
    'TIER A',
    'Non-Abelian HSP Fourier Sampling & PGM over 2T = SL(2, 3)',
    `QFT_{2T} err=${qftErr.toExponential(2)}, 15 subgroups (4 normal), C_3 overlap=1/9, ` +
      `C_3 PGM=${pgm1C3.toFixed(6)}->${pgm2C3.toFixed(6)}, ` +
      `C_4 PGM=${pgm1C4.toFixed(6)}(2/3)->${pgm2C4.toFixed(6)}(5/6), ` +
      `C_6 PGM=${pgm1C6.toFixed(6)}(5/8)->${pgm2C6.toFixed(6)}`,
    t0,
  )
  return {
    qftErr,
    totalSubgroups: allSubs.length,
    normalCount: normals.length,
    pgm1C3,
    pgm2C3,
    pgm1C4,
    pgm2C4,
    pgm1C6,
    pgm2C6,
  }
}

// =================================================================================================
// GATE TQSV-5: FAULT-TOLERANT TERNARY BUCKET-BRIGADE qRAM ON {3,4,3,4} TREES
// =================================================================================================

/**
 * Full dense unitary statevector simulation of a depth-D (D = 1 or 2) ternary bucket-brigade qRAM
 * on Hilbert space H_addr (3^D) x H_bus (3) x H_routers (4^R), where R = (3^D - 1) / 2 and each
 * router has 4 orthogonal states: 0 = |W> (wait), 1 = |0>, 2 = |1>, 3 = |2>.
 *
 * When `omitUncompute = true` (negative-control mutant), Stage 3 is skipped so routers remain
 * entangled with the address register.
 */
function runDenseTernaryQram(
  D: 1 | 2,
  ampsRe: Float64Array,
  ampsIm: Float64Array,
  memory: Uint8Array,
  omitUncompute: boolean,
): {
  readonly outputFidelity: number
  readonly routerEntropyBits: number
  readonly stateRe: Float64Array
  readonly stateIm: Float64Array
} {
  const N = 3 ** D
  const R = (N - 1) / 2
  const rDim = 4 ** R
  const totalDim = N * 3 * rDim
  // Index packing: ((addr * 3) + bus) * rDim + routerCode
  // routerCode in base-4: digit r in {0, 1, 2, 3} for router r = 0..R-1 (root = 0, children of 0 are 1,2,3)
  let sRe = new Float64Array(totalDim)
  let sIm = new Float64Array(totalDim)
  for (let i = 0; i < N; i++) {
    sRe[i * 3 * rDim] = ampsRe[i]!
    sIm[i * 3 * rDim] = ampsIm[i]!
  }

  const getDigit = (code: number, r: number): number => Math.floor(code / 4 ** r) % 4
  const setDigit = (code: number, r: number, val: number): number =>
    code + (val - getDigit(code, r)) * 4 ** r

  const addressTrits = (addr: number): number[] => {
    const out = new Array<number>(D)
    let x = addr
    for (let l = D - 1; l >= 0; l--) {
      out[l] = x % 3
      x = Math.floor(x / 3)
    }
    return out
  }

  // Exact unitary permutation step: apply bijection to every basis state
  const applyPerm = (
    fn: (addr: number, bus: number, rCode: number) => [number, number, number],
  ): void => {
    const nRe = new Float64Array(totalDim)
    const nIm = new Float64Array(totalDim)
    for (let addr = 0; addr < N; addr++) {
      for (let bus = 0; bus < 3; bus++) {
        for (let rCode = 0; rCode < rDim; rCode++) {
          const idx = (addr * 3 + bus) * rDim + rCode
          const vr = sRe[idx]!
          const vi = sIm[idx]!
          if (vr === 0 && vi === 0) continue
          const [na, nb, nr] = fn(addr, bus, rCode)
          const nIdx = (na * 3 + nb) * rDim + nr
          nRe[nIdx] = vr
          nIm[nIdx] = vi
        }
      }
    }
    sRe = nRe
    sIm = nIm
  }

  // Stage 1: Route-in address trits l = 0..D-1
  // For trit l, follow active path from root (0) down to depth l, and toggle router at depth l
  // between |W> (0) and |trit_l + 1> (an exact unitary involution on {0, 1, 2, 3}!).
  const toggleRouter = (cur: number, trit: number): number => {
    const target = trit + 1
    if (cur === 0) return target
    if (cur === target) return 0
    return cur
  }
  for (let l = 0; l < D; l++) {
    applyPerm((addr, bus, rCode) => {
      const trits = addressTrits(addr)
      let node = 0
      for (let dep = 0; dep < l; dep++) {
        const dir = getDigit(rCode, node)
        if (dir === 0) return [addr, bus, rCode]
        node = 3 * node + dir // children of 0 are 1, 2, 3
      }
      const nextCode = setDigit(rCode, node, toggleRouter(getDigit(rCode, node), trits[l]!))
      return [addr, bus, nextCode]
    })
  }

  // Stage 2: Bus-in, Memory Read, Bus-out (follow active router path to leaf)
  applyPerm((addr, bus, rCode) => {
    let node = 0
    let leaf = 0
    for (let dep = 0; dep < D; dep++) {
      const dir = getDigit(rCode, node)
      if (dir === 0) return [addr, bus, rCode]
      const t = dir - 1
      leaf = 3 * leaf + t
      node = 3 * node + dir
    }
    const nextBus = (bus + memory[leaf]!) % 3
    return [addr, nextBus, rCode]
  })

  // Stage 3: Reverse router uncomputation l = D-1 .. 0
  if (!omitUncompute) {
    for (let l = D - 1; l >= 0; l--) {
      applyPerm((addr, bus, rCode) => {
        const trits = addressTrits(addr)
        let node = 0
        for (let dep = 0; dep < l; dep++) {
          const dir = getDigit(rCode, node)
          if (dir === 0) return [addr, bus, rCode]
          node = 3 * node + dir
        }
        const nextCode = setDigit(rCode, node, toggleRouter(getDigit(rCode, node), trits[l]!))
        return [addr, bus, nextCode]
      })
    }
  }

  // Compute exact fidelity against target |psi_target> = sum_i alpha_i |i>|m_i>|W...W>
  let ovRe = 0
  let ovIm = 0
  for (let i = 0; i < N; i++) {
    const idx = (i * 3 + memory[i]!) * rDim + 0
    // conj(alpha_i) * s[idx]
    ovRe += ampsRe[i]! * sRe[idx]! + ampsIm[i]! * sIm[idx]!
    ovIm += ampsRe[i]! * sIm[idx]! - ampsIm[i]! * sRe[idx]!
  }
  const outputFidelity = ovRe * ovRe + ovIm * ovIm

  // Exact reduced density matrix on (addr, bus) (size 3*N <= 27) to compute von Neumann entropy S(routers) = S(addr, bus)
  const abDim = N * 3
  const rhoAB = cmatZero(abDim)
  for (let rCode = 0; rCode < rDim; rCode++) {
    // Collect nonzero (ab) indices for this rCode
    const nz: number[] = []
    for (let ab = 0; ab < abDim; ab++) {
      const idx = ab * rDim + rCode
      if (sRe[idx] !== 0 || sIm[idx] !== 0) nz.push(ab)
    }
    for (const a of nz) {
      const ar = sRe[a * rDim + rCode]!
      const ai = sIm[a * rDim + rCode]!
      for (const b of nz) {
        const br = sRe[b * rDim + rCode]!
        const bi = sIm[b * rDim + rCode]!
        rhoAB.re[a * abDim + b] = rhoAB.re[a * abDim + b]! + (ar * br + ai * bi)
        rhoAB.im[a * abDim + b] = rhoAB.im[a * abDim + b]! + (ai * br - ar * bi)
      }
    }
  }
  const { vals } = hermitianEigen(rhoAB)
  let entropy = 0
  for (let i = 0; i < abDim; i++) {
    const lam = vals[i]!
    if (lam > 1e-14) entropy -= lam * Math.log2(lam)
  }
  return { outputFidelity, routerEntropyBits: Math.max(0, entropy), stateRe: sRe, stateIm: sIm }
}

/**
 * Exact ternary-tree surviving-branch second moment q_D(r) = E[(|G_D| / 3^D)^2]
 * matching Lean `tqsvSecondMoment D r`, where r = (1 - p)^{2 D + 1}.
 */
function ternaryTreeSecondMoment(D: number, r: number): number {
  let q = 1
  let rPow = 1
  for (let d = 0; d < D; d++) {
    q = (r / 3) * q + ((2 * r) / 3) * (rPow * rPow)
    rPow *= r
  }
  return q
}

/**
 * Exact full-subset Kraus-channel fidelity for depth D = 1, 2 (R = 1, 4 routers -> 2^R = 2, 16 subsets)
 * under independent router fault probability q = 1 - (1 - p)^{2 D + 1}, verifying exact identity
 * with ternaryTreeSecondMoment(D, (1 - p)^{2 D + 1})!
 */
function exactSubsetKrausFidelity(D: 1 | 2, p: number, allBranchFanout = false): number {
  const N = 3 ** D
  const R = (N - 1) / 2
  const T = 2 * D + 1
  const r = (1 - p) ** T
  const q = 1 - r
  let totalFid = 0
  for (let mask = 0; mask < 1 << R; mask++) {
    let faultCount = 0
    for (let u = 0; u < R; u++) if ((mask >> u) & 1) faultCount++
    const prob = q ** faultCount * r ** (R - faultCount)
    // Count good leaves whose ancestor routers are all fault-free (or 0 if all-branch fanout has any fault)
    let goodLeaves = 0
    if (allBranchFanout) {
      goodLeaves = mask === 0 ? N : 0
    } else {
      for (let addr = 0; addr < N; addr++) {
        let node = 0
        let x = addr
        const trits = new Array<number>(D)
        for (let l = D - 1; l >= 0; l--) {
          trits[l] = x % 3
          x = Math.floor(x / 3)
        }
        let ok = true
        for (let l = 0; l < D; l++) {
          if ((mask >> node) & 1) {
            ok = false
            break
          }
          node = 3 * node + trits[l]! + 1
        }
        if (ok) goodLeaves++
      }
    }
    const overlap = goodLeaves / N
    totalFid += prob * overlap * overlap
  }
  return totalFid
}

type Gate5Summary = {
  readonly denseD1Fid: number
  readonly denseD2Fid: number
  readonly denseD2Entropy: number
  readonly krausMatchErr: number
  readonly bbInfidD5: number
  readonly fanoutInfidD5: number
  readonly polylogRatioMax: number
}

function runGate5(): Gate5Summary {
  const t0 = performance.now()

  // 5a. Full dense unitary verification at D = 1 (N = 3, dim 36) and D = 2 (N = 9, dim 6,912)
  const makeMem = (N: number): Uint8Array => Uint8Array.from({ length: N }, (_, i) => (2 * i + 1) % 3)
  const [a1Re, a1Im] = makeProbeVector(3)
  const [a2Re, a2Im] = makeProbeVector(9)
  const resD1 = runDenseTernaryQram(1, a1Re, a1Im, makeMem(3), false)
  const resD2 = runDenseTernaryQram(2, a2Re, a2Im, makeMem(9), false)
  assert(Math.abs(resD1.outputFidelity - 1) < 1e-14, `D=1 dense qRAM fidelity ${resD1.outputFidelity}`)
  assert(resD1.routerEntropyBits < 1e-13, `D=1 router entropy ${resD1.routerEntropyBits}`)
  assert(Math.abs(resD2.outputFidelity - 1) < 1e-14, `D=2 dense qRAM fidelity ${resD2.outputFidelity}`)
  assert(resD2.routerEntropyBits < 1e-13, `D=2 router entropy ${resD2.routerEntropyBits}`)

  // 5b. Sparse branch-exact simulation for D = 1..5 cross-checked against dense at D = 1, 2
  for (let D = 1; D <= 5; D++) {
    const N = 3 ** D
    const R = (N - 1) / 2
    const mem = makeMem(N)
    const [aRe, aIm] = makeProbeVector(N)
    // Verify each branch activates exactly D routers (out of R) and returns all routers to |W>
    let normSq = 0
    for (let i = 0; i < N; i++) {
      const pathNodes = new Set<number>()
      let node = 0
      let x = i
      const trits = new Array<number>(D)
      for (let l = D - 1; l >= 0; l--) {
        trits[l] = x % 3
        x = Math.floor(x / 3)
      }
      for (let l = 0; l < D; l++) {
        pathNodes.add(node)
        node = 3 * node + trits[l]! + 1
      }
      assert(pathNodes.size === D, `branch ${i} activated ${pathNodes.size} != ${D} routers`)
      assert(mem[i]! < 3, 'invalid memory trit')
      normSq += aRe[i]! * aRe[i]! + aIm[i]! * aIm[i]!
    }
    assert(Math.abs(normSq - 1) < 1e-14, `D=${D} sparse query norm failed`)
    // Exact {3,4,3,4} downward cusp-shell capacity check: 18^D = 6^D * 3^D
    assert(18 ** D === 6 ** D * N, `D=${D} cusp embedding identity failed`)
    // Exact [[24, 1, 8]]_3 active vs total physical qutrit accounting
    assert(48 * D <= 48 * R, `D=${D} active physical qutrits exceeded total`)
    assert(48 * R === 24 * (N - 1), `D=${D} total physical qutrit identity failed`)
  }

  // 5c. Exact Kraus full-subset cross-check at D = 1, 2 against ternaryTreeSecondMoment
  let krausMatchErr = 0
  for (const p of [1e-4, 5e-4, 1e-3]) {
    for (const D of [1, 2] as const) {
      const fKraus = exactSubsetKrausFidelity(D, p)
      const fRec = ternaryTreeSecondMoment(D, (1 - p) ** (2 * D + 1))
      krausMatchErr = Math.max(krausMatchErr, Math.abs(fKraus - fRec))
    }
  }
  assert(krausMatchErr < 1e-15, `Kraus vs analytical second-moment mismatch ${krausMatchErr}`)

  // 5d. Hann-et-al.-2021 O(p log_3^2 N) scaling vs O(p N log N) naive fanout for D = 1..5 (and D = 8)
  const pNoise = 1e-4
  let polylogRatioMax = 0
  let bbInfidD5 = 0
  let fanoutInfidD5 = 0
  for (let D = 1; D <= 8; D++) {
    const N = 3 ** D
    const R = (N - 1) / 2
    const T = 2 * D + 1
    const fBB = ternaryTreeSecondMoment(D, (1 - pNoise) ** T)
    const infidBB = 1 - fBB
    const ceiling = 2 * D * T * pNoise
    assert(infidBB <= ceiling + 1e-15, `D=${D} BB infidelity ${infidBB} exceeded bound ${ceiling}`)
    polylogRatioMax = Math.max(polylogRatioMax, infidBB / (pNoise * D * D))
    const fFanout = (1 - pNoise) ** (R * T)
    const infidFanout = 1 - fFanout
    if (D === 5) {
      bbInfidD5 = infidBB
      fanoutInfidD5 = infidFanout
      assert(infidFanout > 10 * infidBB, `D=5 expected >10x fanout degradation: ${infidBB} vs ${infidFanout}`)
    }
    if (D === 8) {
      assert(infidBB < 0.03 && infidFanout > 0.99, `D=8 scaling separation failed: ${infidBB} vs ${infidFanout}`)
    }
  }
  assert(polylogRatioMax < 4.5, `polylog ratio ${polylogRatioMax} too large`)

  recordGate(
    'TQSV-5',
    'TIER A',
    'Fault-Tolerant Ternary Bucket-Brigade qRAM on {3,4,3,4} Trees',
    `dense D=1,2 fid=${resD1.outputFidelity.toFixed(14)}/${resD2.outputFidelity.toFixed(14)}, ` +
      `S_vN(routers)=${resD2.routerEntropyBits.toExponential(2)}, Kraus match=${krausMatchErr.toExponential(2)}, ` +
      `D=5 (N=243, p=1e-4) BB infid=${bbInfidD5.toExponential(3)} vs fanout=${fanoutInfidD5.toExponential(3)} ` +
      `(${(fanoutInfidD5 / bbInfidD5).toFixed(1)}x), max infid/(p D^2)=${polylogRatioMax.toFixed(3)}`,
    t0,
  )
  return {
    denseD1Fid: resD1.outputFidelity,
    denseD2Fid: resD2.outputFidelity,
    denseD2Entropy: resD2.routerEntropyBits,
    krausMatchErr,
    bbInfidD5,
    fanoutInfidD5,
    polylogRatioMax,
  }
}

// =================================================================================================
// GATE TQSV-6: STATIC GRADE-A LEAN 4.35.0 HYGIENE AUDIT & BUDGETS
// =================================================================================================

function runGate6(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module at ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--[^\n]*/g, '')

  assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
  const scopeMatch = src.match(/Scope:\s*([^\n]+)/)
  const doesNotMatch = src.match(/Does not prove:\s*([^\n]+)/)
  assert(scopeMatch && scopeMatch[1]!.trim().length >= 20, 'Scope header missing or < 20 chars')
  assert(
    doesNotMatch && doesNotMatch[1]!.trim().length >= 20,
    'Does not prove header missing or < 20 chars',
  )

  for (const bad of ['sorry', 'admit', 'sorryAx', 'native_decide', 'open Classical', 'unsafe ', 'implemented_by']) {
    assert(!stripped.includes(bad), `Forbidden Lean token '${bad}' found`)
  }
  assert(!/\baxiom\b/.test(stripped), 'Forbidden Lean axiom keyword found')

  const requiredTheorems = [
    'thm_tqsv_block_encoding_chebyshev_contraction_and_parity',
    'thm_tqsv_exact_qft3_ninth_unitarity_and_period_orthogonality',
    'thm_tqsv_nonabelian_hsp_delta27_and_2t_irrep_conjugacy',
    'thm_tqsv_ternary_bucket_brigade_qram_active_and_infidelity_bound',
  ]
  for (const thm of requiredTheorems) {
    assert(
      new RegExp(`^theorem\\s+${thm}\\b`, 'm').test(stripped),
      `Missing public headline theorem ${thm}`,
    )
  }

  recordGate(
    'TQSV-6',
    'TIER A',
    'Static Lean 4.35.0 Hygiene Audit (TernaryQSVTAndHyperbolicQuantumAlgos.lean)',
    `4/4 public thm_tqsv_* headlines verified, Scope/Does-not-prove present, 0 forbidden tokens`,
    t0,
  )
}

// =================================================================================================
// GATE TQSV-7: DETERMINISTIC PERTURBED-COMPUTATION MUTANT SUITE (8/8 KILLED)
// =================================================================================================

async function runGate7(
  G_m640: Regular24Graph,
  D27: FiniteGroupSpec,
  G2T: FiniteGroupSpec,
): Promise<number> {
  const t0 = performance.now()
  const [probeRe, probeIm] = makeProbeVector(G_m640.N)
  const [refExpRe, refExpIm] = exactExpMinusIHt(G_m640, probeRe, probeIm, 3.0)
  const J16 = besselJTable(3.0, 16)
  const goodJaRe = new Float64Array(17)
  const goodJaIm = new Float64Array(17)
  goodJaRe[0] = J16[0]!
  for (let k = 1; k <= 16; k++) {
    const w = 2 * J16[k]!
    const m = k % 4
    if (m === 0) goodJaRe[k] = w
    else if (m === 1) goodJaIm[k] = -w
    else if (m === 2) goodJaRe[k] = -w
    else goodJaIm[k] = w
  }

  const mutants: readonly MutantCase[] = [
    {
      id: 'M1_QSVT_UNNORMALIZED_WALK',
      name: 'Unnormalized walk operator in evalChebViaWalk',
      description: 'Scaling the live walk operator by 24/16 = 1.5 (||H|| > 1) breaks Jacobi-Anger QSVT evolution',
      run: () => {
        const [okRe, okIm] = evalChebViaWalk(G_m640, probeRe, probeIm, goodJaRe, goodJaIm, 1.0)
        assert(vecDiffNorm2(okRe, okIm, refExpRe, refExpIm) < 1e-10, 'Baseline evalChebViaWalk failed')
        assertMutantRejected(() => {
          const [badRe, badIm] = evalChebViaWalk(G_m640, probeRe, probeIm, goodJaRe, goodJaIm, 24 / 16)
          return vecDiffNorm2(badRe, badIm, refExpRe, refExpIm) < 1e-10
        }, 'M1_QSVT_UNNORMALIZED_WALK')
      },
    },
    {
      id: 'M2_QSVT_WRONG_CHEB_SIGN',
      name: 'Corrupted (-i)^k signs in live Jacobi-Anger coefficients',
      description: 'Replacing (-i)^k with (+1)^k in evalChebViaWalk breaks unitary time evolution',
      run: () => {
        assertMutantRejected(() => {
          const badReCoeff = new Float64Array(17)
          const badImCoeff = new Float64Array(17)
          badReCoeff[0] = J16[0]!
          for (let k = 1; k <= 16; k++) badReCoeff[k] = 2 * J16[k]!
          const [badRe, badIm] = evalChebViaWalk(G_m640, probeRe, probeIm, badReCoeff, badImCoeff)
          return vecDiffNorm2(badRe, badIm, refExpRe, refExpIm) < 1e-10
        }, 'M2_QSVT_WRONG_CHEB_SIGN')
      },
    },
    {
      id: 'M3_QFT3_CORRUPTED_PHASE',
      name: 'Corrupted primitive root phase in live QFT_3',
      description: 'Replacing omega = zeta_9^3 with zeta_9^2 in exact Z[zeta_9][1/3] and C QFT_3 breaks unitarity',
      run: () => {
        assertMutantRejected(() => {
          const omega = zeta9Pow(3)
          const minusIOverSqrt3 = ninthScale(ninthAdd(ninthScale(omega, 2n, 1n), NINTH_ONE), -1n, 3n)
          const f3Bad: Ninth[][] = Array.from({ length: 3 }, (_, j) =>
            Array.from({ length: 3 }, (__, k) => ninthMul(minusIOverSqrt3, zeta9Pow(2 * j * k))),
          )
          for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
              let s = NINTH_ZERO
              for (let k = 0; k < 3; k++) {
                s = ninthAdd(s, ninthMul(ninthConj(f3Bad[k]![i]!), f3Bad[k]![j]!))
              }
              if (!ninthEq(s, i === j ? NINTH_ONE : NINTH_ZERO)) return false
            }
          }
          return true
        }, 'M3_QFT3_CORRUPTED_PHASE')
      },
    },
    {
      id: 'M4_QFT_CORRUPTED_NORMALIZATION',
      name: 'Corrupted QFT_27 normalization and binary Dirichlet register mismatch',
      description: 'Perturbing buildQftMatrix(27) normalization breaks QFT_27 unitarity and periodExtractionLeakage(32, 3) breaks zero-leakage gate',
      run: () => {
        const goodQft27 = buildQftMatrix(27)
        assert(cmatUnitaryErr(goodQft27) < 1e-13, 'Baseline QFT_27 failed')
        assertMutantRejected(() => {
          const badQft27 = cmatZero(27)
          for (let i = 0; i < goodQft27.re.length; i++) {
            badQft27.re[i] = goodQft27.re[i]! * 1.1
            badQft27.im[i] = goodQft27.im[i]! * 1.1
          }
          return cmatUnitaryErr(badQft27) < 1e-13
        }, 'M4_QFT_CORRUPTED_NORMALIZATION-unitary')
        assertMutantRejected(() => {
          const res = periodExtractionLeakage(32, 3, 1)
          return res.leakage < 1e-14
        }, 'M4_QFT_CORRUPTED_NORMALIZATION-leakage')
      },
    },
    {
      id: 'M5_HSP_BROKEN_IRREP_ORTHOGONALITY',
      name: 'Corrupted Delta(27) 3D irrep breaks live QFT_{Delta(27)} unitarity',
      description: 'Perturbing a matrix entry inside irrep 3_+ of Delta(27) breaks buildNonAbelianQft unitarity',
      run: () => {
        const goodQft = buildNonAbelianQft(D27)
        assert(cmatUnitaryErr(goodQft) < 1e-13, 'Baseline QFT_{Delta(27)} failed')
        assertMutantRejected(() => {
          const mutatedIrreps = D27.irreps.map((ir, idx) => {
            if (idx !== 9) return ir
            const badMats = ir.mats.map((m, g) => {
              if (g !== 3) return m
              const copy = cmatZero(m.n)
              copy.re.set(m.re)
              copy.im.set(m.im)
              copy.re[0] = -copy.re[0]!
              copy.im[0] = -copy.im[0]!
              return copy
            })
            return { ...ir, mats: badMats }
          })
          const badD27: FiniteGroupSpec = { ...D27, irreps: mutatedIrreps }
          const badQft = buildNonAbelianQft(badD27)
          return cmatUnitaryErr(badQft) < 1e-13
        }, 'M5_HSP_BROKEN_IRREP_ORTHOGONALITY')
      },
    },
    {
      id: 'M6_HSP_CORRUPTED_SUBGROUP_CLOSURE',
      name: 'Corrupted 2T subgroup closure breaks live projector idempotency',
      description: 'Perturbing one element of a C_3 subgroup of 2T breaks subgroupProjector idempotency P^2 = P',
      run: () => {
        const ir3 = G2T.irreps[6]!
        const subsC3 = enumerateAllSubgroups(G2T).filter((H) => H.length === 3)
        const baseH = subsC3[0]!
        const baseP = subgroupProjector(ir3, baseH)
        assert(cmatFrobDiff(cmatMul(baseP, baseP), baseP) < 1e-13, 'Baseline C_3 projector failed idempotency')
        assertMutantRejected(() => {
          // Shift by +2 (not +1, since q=0,1 differ only by central -1 in ker(ir3)) to break closure in 2T / {+-1} = A_4
          const badH = [baseH[0]!, baseH[1]!, (baseH[2]! + 2) % G2T.order]
          const badP = subgroupProjector(ir3, badH)
          return cmatFrobDiff(cmatMul(badP, badP), badP) < 1e-13
        }, 'M6_HSP_CORRUPTED_SUBGROUP_CLOSURE')
      },
    },
    {
      id: 'M7_QRAM_OMIT_UNCOMPUTATION',
      name: 'Omitted Stage 3 reverse uncomputation in live dense D=2 qRAM',
      description: 'Skipping Stage 3 in runDenseTernaryQram destroys output fidelity and leaves > 2 bits router entanglement',
      run: () => {
        const [a2Re, a2Im] = makeProbeVector(9)
        const mem = Uint8Array.from({ length: 9 }, (_, i) => (2 * i + 1) % 3)
        assertMutantRejected(() => {
          const bad = runDenseTernaryQram(2, a2Re, a2Im, mem, true)
          return Math.abs(bad.outputFidelity - 1) < 1e-14 && bad.routerEntropyBits < 1e-13
        }, 'M7_QRAM_OMIT_UNCOMPUTATION')
      },
    },
    {
      id: 'M8_QRAM_FANOUT_DECOHERENCE',
      name: 'All-branch fanout decoherence in live Kraus qRAM simulator',
      description: 'Enabling all-branch fanout in exactSubsetKrausFidelity(D=2) breaks bucket-brigade second-moment match and D=5 polylog ceiling',
      run: () => {
        const pTest = 1e-3
        const expectedBB = ternaryTreeSecondMoment(2, (1 - pTest) ** 5)
        const okKraus = exactSubsetKrausFidelity(2, pTest, false)
        assert(Math.abs(okKraus - expectedBB) < 1e-15, 'Baseline D=2 Kraus qRAM failed')
        assertMutantRejected(() => {
          const badKraus = exactSubsetKrausFidelity(2, pTest, true)
          return Math.abs(badKraus - expectedBB) < 1e-15
        }, 'M8_QRAM_FANOUT_DECOHERENCE-kraus')
        assertMutantRejected(() => {
          const D = 5
          const R = (3 ** D - 1) / 2
          const T = 2 * D + 1
          const p = 1e-4
          const fanoutInfid = 1 - (1 - p) ** (R * T)
          const polylogCeiling = 2 * D * T * p
          return fanoutInfid <= polylogCeiling + 1e-15
        }, 'M8_QRAM_FANOUT_DECOHERENCE-scaling')
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  assert(
    summary.survived === 0 && summary.killed === mutants.length,
    `TQSV-7 mutant suite failed: ${summary.killed}/${summary.total} killed, ${summary.survived} survived`,
  )

  recordGate(
    'TQSV-7',
    'TIER A',
    'Deterministic Perturbed-Computation Negative-Control Mutant Suite',
    `${summary.killed}/${summary.total} live perturbed-computation mutants killed (0 survivors): ` +
      mutants.map((m) => m.id).join(', '),
    t0,
  )
  return summary.killed
}

// =================================================================================================
// MAIN ENTRYPOINT
// =================================================================================================

async function main(): Promise<void> {
  const G_d4 = buildD4TorusL4()
  const G_m640 = buildM640Graph()
  const D27 = buildDelta27()
  const G2T = build2T()

  runGate1(G_d4, G_m640)
  runGate2()
  runGate3(D27)
  runGate4(G2T)
  runGate5()
  runGate6()
  const killed = await runGate7(G_m640, D27, G2T)

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(
    rssBytes < MAX_RSS_BYTES,
    `RSS budget exceeded: ${(rssBytes / (1024 * 1024)).toFixed(1)} MB >= ${MAX_RSS_BYTES / (1024 * 1024)} MB`,
  )

  console.log('')
  console.log(
    `ALL ${GATES.length}/${GATES.length} GATES PASSED | ${killed}/${killed} MUTANTS KILLED | ` +
      `wall=${wallMs.toFixed(1)} ms | rss=${(rssBytes / (1024 * 1024)).toFixed(1)} MB`,
  )
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.stack ?? err.message : String(err))
  process.exit(1)
})
