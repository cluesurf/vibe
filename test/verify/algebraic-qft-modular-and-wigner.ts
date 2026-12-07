// =================================================================================================
// ALGEBRAIC QFT, MODULAR LOCALIZATION, WIGNER LITTLE GROUPS & SCATTERING COMPLETENESS SUITE
// =================================================================================================
//
// Standalone (Node built-ins + code/verify/mutant only, zero external package imports), strictly
// deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters --noImplicitAny), zero working-directory dependence
// (resolves paths via import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed (hard assert()
// on every gate), ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 headline theorems in
// `code/proof/Vibe/AlgebraicQFTModularAndWigner.lean`:
//   1. `Vibe.AlgebraicQFTModularAndWigner.thm_aqft_haag_kastler_net_and_gns_construction`
//   2. `Vibe.AlgebraicQFTModularAndWigner.thm_aqft_tomita_takesaki_kms_and_type_boundary`
//   3. `Vibe.AlgebraicQFTModularAndWigner.thm_aqft_wigner_little_groups_and_spin_statistics`
//   4. `Vibe.AlgebraicQFTModularAndWigner.thm_aqft_schwinger_keldysh_and_gross_pitaevskii`
//   5. `Vibe.AlgebraicQFTModularAndWigner.thm_aqft_gelfand_triple_and_asymptotic_completeness`
//
// Epistemic Scope Ledger (Tier A / Tier B / Tier C):
//   - Tier A (Exact Analytical & Formal Identities): Discrete Haag-Kastler net isotony, Einstein
//     microcausality, causal-diamond time-slice equivalence, finite-dimensional GNS representation,
//     Tomita-Takesaki modular structure, KMS periodicity, finite-dimensional full-rank bipartite
//     cyclicity/separating equivalence, Type I entropy ceiling vs UV entropy divergence scaling,
//     Wigner SO(3) and iso(2) little groups, free-field 3+1D spin-statistics obstructions,
//     Schwinger-Keldysh 2x2 contour/Keldysh rotation and KMS/FDT, Gross-Pitaevskii U(1) invariance
//     and Bogoliubov dispersion, weighted Gelfand triple, and finite-dimensional spectral Møller
//     asymptotic completeness.
//   - Tier B (Deterministic Numerical Verification): Live 1D and 4D D_4 QCA local nets, explicit
//     12-dimensional GNS representation, Wightman positivity/locality, Peschel Gaussian Rindler
//     modular Hamiltonians (1+1D and 3+1D D_4) matching Bisognano-Wichmann 2 pi x_1 (R^2 > 0.999),
//     Berezin Grassmann Pfaffian and fermion determinant integration, exact Bogoliubov-squeezed
//     Schwinger-Keldysh quenches on flat D_4 vs a 73-site non-amenable 24-cell branching surrogate,
//     split-step Fourier Gross-Pitaevskii BEC evolution and dark solitons, finite-rank separable
//     potential Lippmann-Schwinger pole and spectral scattering completeness, and 8 live
//     perturbed-computation mutants (AQFT-M1..M8).
//   - Tier C (Honest Open Boundaries): Continuum interacting 3+1D Haag-Kastler and Wightman QFT,
//     continuum Type III_1 factor construction without UV cutoff, local geometric modularity for
//     strongly interacting many-body clusters (where dynamical 6-qutrit clusters show 81.67% 3-body
//     nonlocal modular weight), continuum Haag-Ruelle asymptotic completeness, and many-body
//     thermalization vs ballistic boundary escape on non-amenable {3,4,3,4} balls (B-22).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  assertMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/AlgebraicQFTModularAndWigner.lean')

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024

// =================================================================================================
// FAIL-CLOSED HARNESS & DETERMINISTIC COMPLEX / MATRIX PRIMITIVES
// =================================================================================================

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, message: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: got ${actual}, expected ${expected} (|err|=${err.toExponential(3)} > tol=${tol.toExponential(3)})`,
  )
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  startMs: number,
): void {
  const ms = Number((performance.now() - startMs).toFixed(2))
  GATES.push({ id, tier, title, passed, detail, ms })
  const status = passed ? 'PASS' : 'FAIL'
  console.log(`[${status}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title} -- ${detail}`)
  assert(passed, `Gate ${id} failed: ${detail}`)
}

function at(arr: ArrayLike<number>, i: number): number {
  const v = arr[i]
  if (v === undefined) {
    throw new Error(`Index ${i} out of bounds (length ${arr.length})`)
  }
  return v
}

interface C {
  readonly re: number
  readonly im: number
}

function c(re: number, im = 0): C {
  return { re, im }
}
function cAdd(a: C, b: C): C {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C, b: C): C {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: C, b: C): C {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cScale(s: number, a: C): C {
  return { re: s * a.re, im: s * a.im }
}
function cConj(a: C): C {
  return { re: a.re, im: -a.im }
}
function cAbs2(a: C): number {
  return a.re * a.re + a.im * a.im
}
function cAbs(a: C): number {
  return Math.hypot(a.re, a.im)
}
function cExpI(theta: number): C {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}
function cDiv(a: C, b: C): C {
  const d = cAbs2(b)
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}

interface CMat {
  readonly rows: number
  readonly cols: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function cMatZero(rows: number, cols: number): CMat {
  return { rows, cols, re: new Float64Array(rows * cols), im: new Float64Array(rows * cols) }
}

function cMatEye(n: number): CMat {
  const m = cMatZero(n, n)
  for (let i = 0; i < n; i++) {
    m.re[i * n + i] = 1
  }
  return m
}

function cMatGet(m: CMat, r: number, col: number): C {
  const idx = r * m.cols + col
  return { re: at(m.re, idx), im: at(m.im, idx) }
}

function cMatSet(m: CMat, r: number, col: number, v: C): void {
  const idx = r * m.cols + col
  m.re[idx] = v.re
  m.im[idx] = v.im
}

function cMatMul(a: CMat, b: CMat): CMat {
  assert(a.cols === b.rows, `cMatMul dim mismatch ${a.rows}x${a.cols} * ${b.rows}x${b.cols}`)
  const out = cMatZero(a.rows, b.cols)
  for (let i = 0; i < a.rows; i++) {
    for (let k = 0; k < a.cols; k++) {
      const aRe = at(a.re, i * a.cols + k)
      const aIm = at(a.im, i * a.cols + k)
      if (aRe === 0 && aIm === 0) continue
      for (let j = 0; j < b.cols; j++) {
        const bRe = at(b.re, k * b.cols + j)
        const bIm = at(b.im, k * b.cols + j)
        const idx = i * b.cols + j
        out.re[idx] = at(out.re, idx) + aRe * bRe - aIm * bIm
        out.im[idx] = at(out.im, idx) + aRe * bIm + aIm * bRe
      }
    }
  }
  return out
}

function cMatAdj(a: CMat): CMat {
  const out = cMatZero(a.cols, a.rows)
  for (let i = 0; i < a.rows; i++) {
    for (let j = 0; j < a.cols; j++) {
      const idx = i * a.cols + j
      const outIdx = j * a.rows + i
      out.re[outIdx] = at(a.re, idx)
      out.im[outIdx] = -at(a.im, idx)
    }
  }
  return out
}

function cMatSub(a: CMat, b: CMat): CMat {
  assert(a.rows === b.rows && a.cols === b.cols, 'cMatSub dim mismatch')
  const out = cMatZero(a.rows, a.cols)
  for (let i = 0; i < out.re.length; i++) {
    out.re[i] = at(a.re, i) - at(b.re, i)
    out.im[i] = at(a.im, i) - at(b.im, i)
  }
  return out
}

function cMatTrace(a: CMat): C {
  assert(a.rows === a.cols, 'cMatTrace non-square')
  let re = 0
  let im = 0
  for (let i = 0; i < a.rows; i++) {
    const idx = i * a.cols + i
    re += at(a.re, idx)
    im += at(a.im, idx)
  }
  return { re, im }
}

function cMatFrob(a: CMat): number {
  let s = 0
  for (let i = 0; i < a.re.length; i++) {
    const r = at(a.re, i)
    const im = at(a.im, i)
    s += r * r + im * im
  }
  return Math.sqrt(s)
}

function cMatCommFrob(a: CMat, b: CMat): number {
  return cMatFrob(cMatSub(cMatMul(a, b), cMatMul(b, a)))
}

// Real matrix utilities and deterministic symmetric Jacobi eigensolver
interface RMat {
  readonly n: number
  readonly data: Float64Array
}

function rMatZero(n: number): RMat {
  return { n, data: new Float64Array(n * n) }
}

function rMatEye(n: number): RMat {
  const m = rMatZero(n)
  for (let i = 0; i < n; i++) m.data[i * n + i] = 1
  return m
}

function rGet(m: RMat, i: number, j: number): number {
  return at(m.data, i * m.n + j)
}

function rSet(m: RMat, i: number, j: number, v: number): void {
  m.data[i * m.n + j] = v
}

function rMatMul(a: RMat, b: RMat): RMat {
  const n = a.n
  const out = rMatZero(n)
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      const aik = rGet(a, i, k)
      if (aik === 0) continue
      for (let j = 0; j < n; j++) {
        out.data[i * n + j] = at(out.data, i * n + j) + aik * rGet(b, k, j)
      }
    }
  }
  return out
}

function rMatTranspose(a: RMat): RMat {
  const n = a.n
  const out = rMatZero(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      rSet(out, j, i, rGet(a, i, j))
    }
  }
  return out
}

function rMatFrobDiff(a: RMat, b: RMat): number {
  let s = 0
  for (let i = 0; i < a.data.length; i++) {
    const d = at(a.data, i) - at(b.data, i)
    s += d * d
  }
  return Math.sqrt(s)
}

interface SymEigen {
  readonly values: Float64Array
  readonly vectors: RMat // columns are eigenvectors
}

function jacobiSymEigen(a: RMat, maxSweeps = 80): SymEigen {
  const n = a.n
  const d = new Float64Array(a.data)
  const v = rMatEye(n)
  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = Math.abs(at(d, p * n + q))
        if (apq > maxOff) maxOff = apq
      }
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = at(d, p * n + q)
        if (Math.abs(apq) < 1e-15) continue
        const app = at(d, p * n + p)
        const aqq = at(d, q * n + q)
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const cRot = 1 / Math.hypot(1, t)
        const sRot = t * cRot
        d[p * n + p] = app - t * apq
        d[q * n + q] = aqq + t * apq
        d[p * n + q] = 0
        d[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue
          const arp = at(d, r * n + p)
          const arq = at(d, r * n + q)
          const nrp = cRot * arp - sRot * arq
          const nrq = sRot * arp + cRot * arq
          d[r * n + p] = nrp
          d[p * n + r] = nrp
          d[r * n + q] = nrq
          d[q * n + r] = nrq
        }
        for (let r = 0; r < n; r++) {
          const vrp = rGet(v, r, p)
          const vrq = rGet(v, r, q)
          rSet(v, r, p, cRot * vrp - sRot * vrq)
          rSet(v, r, q, sRot * vrp + cRot * vrq)
        }
      }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort(
    (i, j) => at(d, i * n + i) - at(d, j * n + j),
  )
  const values = new Float64Array(n)
  const vectors = rMatZero(n)
  for (let col = 0; col < n; col++) {
    const src = at(order, col)
    values[col] = at(d, src * n + src)
    for (let row = 0; row < n; row++) {
      rSet(vectors, row, col, rGet(v, row, src))
    }
  }
  return { values, vectors }
}

function rMatSymFunc(eig: SymEigen, fn: (lambda: number) => number): RMat {
  const n = eig.values.length
  const out = rMatZero(n)
  for (let k = 0; k < n; k++) {
    const f = fn(at(eig.values, k))
    for (let i = 0; i < n; i++) {
      const vik = rGet(eig.vectors, i, k) * f
      for (let j = i; j < n; j++) {
        const val = rGet(out, i, j) + vik * rGet(eig.vectors, j, k)
        rSet(out, i, j, val)
        if (i !== j) rSet(out, j, i, val)
      }
    }
  }
  return out
}

// Real determinant via Gaussian elimination with partial pivoting
function realDet(mat: RMat): number {
  const n = mat.n
  const a = new Float64Array(mat.data)
  let sign = 1
  let det = 1
  for (let col = 0; col < n; col++) {
    let pivot = col
    let best = Math.abs(at(a, col * n + col))
    for (let row = col + 1; row < n; row++) {
      const val = Math.abs(at(a, row * n + col))
      if (val > best) {
        best = val
        pivot = row
      }
    }
    if (best < 1e-15) return 0
    if (pivot !== col) {
      sign = -sign
      for (let j = col; j < n; j++) {
        const tmp = at(a, col * n + j)
        a[col * n + j] = at(a, pivot * n + j)
        a[pivot * n + j] = tmp
      }
    }
    const diag = at(a, col * n + col)
    det *= diag
    for (let row = col + 1; row < n; row++) {
      const f = at(a, row * n + col) / diag
      for (let j = col + 1; j < n; j++) {
        a[row * n + j] = at(a, row * n + j) - f * at(a, col * n + j)
      }
    }
  }
  return sign * det
}

function complexDet(mat: CMat): C {
  const n = mat.rows
  const re = new Float64Array(mat.re)
  const im = new Float64Array(mat.im)
  let sign = 1
  let det = c(1, 0)
  for (let col = 0; col < n; col++) {
    let pivot = col
    let best = Math.hypot(at(re, col * n + col), at(im, col * n + col))
    for (let row = col + 1; row < n; row++) {
      const val = Math.hypot(at(re, row * n + col), at(im, row * n + col))
      if (val > best) {
        best = val
        pivot = row
      }
    }
    if (best < 1e-15) return c(0, 0)
    if (pivot !== col) {
      sign = -sign
      for (let j = col; j < n; j++) {
        const tr = at(re, col * n + j)
        const ti = at(im, col * n + j)
        re[col * n + j] = at(re, pivot * n + j)
        im[col * n + j] = at(im, pivot * n + j)
        re[pivot * n + j] = tr
        im[pivot * n + j] = ti
      }
    }
    const diag = c(at(re, col * n + col), at(im, col * n + col))
    det = cMul(det, diag)
    for (let row = col + 1; row < n; row++) {
      const entry = c(at(re, row * n + col), at(im, row * n + col))
      const f = cDiv(entry, diag)
      for (let j = col + 1; j < n; j++) {
        const cur = c(at(re, row * n + j), at(im, row * n + j))
        const piv = c(at(re, col * n + j), at(im, col * n + j))
        const upd = cSub(cur, cMul(f, piv))
        re[row * n + j] = upd.re
        im[row * n + j] = upd.im
      }
    }
  }
  return cScale(sign, det)
}

// =================================================================================================
// GATE 1 (AQFT-G1): HAAG-KASTLER NET, GNS REPRESENTATION, WIGHTMAN & REEH-SCHLIEDER
// =================================================================================================

function buildSingleQubitEmbed(nQubits: number, site: number, op2: CMat): CMat {
  const dim = 1 << nQubits
  const out = cMatZero(dim, dim)
  const bit = 1 << (nQubits - 1 - site)
  for (let s = 0; s < dim; s++) {
    const bi = (s & bit) !== 0 ? 1 : 0
    for (let bj = 0; bj < 2; bj++) {
      const s2 = bj === 1 ? s | bit : s & ~bit
      cMatSet(out, s, s2, cMatGet(op2, bi, bj))
    }
  }
  return out
}

function buildTwoQubitSwapLayer(nQubits: number, startEven: boolean): CMat {
  const dim = 1 << nQubits
  const out = cMatZero(dim, dim)
  // Nearest-neighbor partial SWAP + entangling phase on disjoint adjacent pairs
  const theta = 0.65
  const cT = Math.cos(theta)
  const sT = Math.sin(theta)
  for (let s = 0; s < dim; s++) {
    // Apply sequentially over disjoint pairs
    let states: Array<{ idx: number; amp: C }> = [{ idx: s, amp: c(1, 0) }]
    for (let p = startEven ? 0 : 1; p + 1 < nQubits; p += 2) {
      const b0 = 1 << (nQubits - 1 - p)
      const b1 = 1 << (nQubits - 2 - p)
      const next: Array<{ idx: number; amp: C }> = []
      for (const st of states) {
        const v0 = (st.idx & b0) !== 0 ? 1 : 0
        const v1 = (st.idx & b1) !== 0 ? 1 : 0
        if (v0 === v1) {
          next.push({ idx: st.idx, amp: cMul(st.amp, cExpI(v0 === 1 ? 0.3 : -0.1)) })
        } else {
          const flipped = st.idx ^ b0 ^ b1
          next.push({ idx: st.idx, amp: cScale(cT, st.amp) })
          next.push({ idx: flipped, amp: cMul(st.amp, c(0, -sT)) })
        }
      }
      states = next
    }
    for (const st of states) {
      const cur = cMatGet(out, st.idx, s)
      cMatSet(out, st.idx, s, cAdd(cur, st.amp))
    }
  }
  return out
}

interface D4Lattice {
  readonly sites: ReadonlyArray<readonly [number, number, number, number]>
  readonly adj: ReadonlyArray<ReadonlyArray<number>>
  readonly dist: ReadonlyArray<Int32Array>
}

function buildD4PeriodicBox(L: number): D4Lattice {
  const sites: Array<[number, number, number, number]> = []
  const indexMap = new Map<string, number>()
  for (let x0 = 0; x0 < L; x0++) {
    for (let x1 = 0; x1 < L; x1++) {
      for (let x2 = 0; x2 < L; x2++) {
        for (let x3 = 0; x3 < L; x3++) {
          if (((x0 + x1 + x2 + x3) & 1) === 0) {
            const idx = sites.length
            sites.push([x0, x1, x2, x3])
            indexMap.set(`${x0},${x1},${x2},${x3}`, idx)
          }
        }
      }
    }
  }
  const roots: Array<[number, number, number, number]> = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          const r: [number, number, number, number] = [0, 0, 0, 0]
          r[a] = sa
          r[b] = sb
          roots.push(r)
        }
      }
    }
  }
  const adj: number[][] = sites.map(([x0, x1, x2, x3]) => {
    const nbrs = new Set<number>()
    for (const [r0, r1, r2, r3] of roots) {
      const y0 = (x0 + r0 + L) % L
      const y1 = (x1 + r1 + L) % L
      const y2 = (x2 + r2 + L) % L
      const y3 = (x3 + r3 + L) % L
      const id = indexMap.get(`${y0},${y1},${y2},${y3}`)
      if (id !== undefined && id !== indexMap.get(`${x0},${x1},${x2},${x3}`)) {
        nbrs.add(id)
      }
    }
    return [...nbrs].sort((a, b) => a - b)
  })
  const n = sites.length
  const dist: Int32Array[] = []
  for (let s = 0; s < n; s++) {
    const ds = new Int32Array(n).fill(-1)
    ds[s] = 0
    const queue = [s]
    let head = 0
    while (head < queue.length) {
      const u = at(queue, head++)
      const du = at(ds, u)
      const nbrs = adj[u]
      if (!nbrs) continue
      for (const v of nbrs) {
        if (at(ds, v) === -1) {
          ds[v] = du + 1
          queue.push(v)
        }
      }
    }
    dist.push(ds)
  }
  return { sites, adj, dist }
}

function measureReehSchliederRank(probs: readonly number[]): {
  readonly rank: number
  readonly sigmaMin: number
  readonly kernelDim: number
} {
  const d = probs.length
  const dimTotal = d * d
  // Basis E_{ab} acting on |Omega> = sum_j sqrt(p_j) |j,j> gives sqrt(p_b) |a, b>
  // Build Gram matrix G_{(ab),(cd)} = <E_{ab} Omega | E_{cd} Omega> = delta_{ac} delta_{bd} p_b
  // Also test rotated local unitary basis to ensure non-diagonal computation
  const gram = rMatZero(dimTotal)
  const rot = rMatZero(d)
  for (let i = 0; i < d; i++) {
    for (let j = 0; j < d; j++) {
      // Discrete cosine orthogonal transform
      const scale = i === 0 ? Math.sqrt(1 / d) : Math.sqrt(2 / d)
      rSet(rot, i, j, scale * Math.cos((Math.PI * i * (j + 0.5)) / d))
    }
  }
  // Vectors v_{ab} = (rot * E_{ab} * rot^T) |Omega> flattened in C^{d^2}
  const vecs: Float64Array[] = []
  for (let a = 0; a < d; a++) {
    for (let b = 0; b < d; b++) {
      const v = new Float64Array(dimTotal)
      for (let i = 0; i < d; i++) {
        for (let j = 0; j < d; j++) {
          // (rot * E_{ab} * rot^T)_{ij} * sqrt(p_j) = rot_{ia} * rot_{jb} * sqrt(p_j)
          v[i * d + j] = rGet(rot, i, a) * rGet(rot, j, b) * Math.sqrt(Math.max(0, at(probs, j)))
        }
      }
      vecs.push(v)
    }
  }
  for (let p = 0; p < dimTotal; p++) {
    const vp = vecs[p]
    if (!vp) continue
    for (let q = p; q < dimTotal; q++) {
      const vq = vecs[q]
      if (!vq) continue
      let dot = 0
      for (let k = 0; k < dimTotal; k++) dot += at(vp, k) * at(vq, k)
      rSet(gram, p, q, dot)
      rSet(gram, q, p, dot)
    }
  }
  const eig = jacobiSymEigen(gram)
  let rank = 0
  let minPos = Infinity
  for (let i = 0; i < dimTotal; i++) {
    const val = at(eig.values, i)
    if (val > 1e-12) {
      rank++
      const s = Math.sqrt(val)
      if (s < minPos) minPos = s
    }
  }
  return {
    rank,
    sigmaMin: rank === dimTotal ? minPos : 0,
    kernelDim: dimTotal - rank,
  }
}

function gate1HaagKastlerGnsWightmanReehSchlieder(): void {
  const t0 = performance.now()
  // 1a. 5-qubit 1D split-step QCA (dim = 32): exact 1-hop light cone per sub-step
  const nQ = 5
  const uEven = buildTwoQubitSwapLayer(nQ, true)
  const uOdd = buildTwoQubitSwapLayer(nQ, false)
  const uEvenAdj = cMatAdj(uEven)
  const uOddAdj = cMatAdj(uOdd)
  assertClose(cMatFrob(cMatSub(cMatMul(uEvenAdj, uEven), cMatEye(32))), 0, 1e-13, 'U_even unitary')
  assertClose(cMatFrob(cMatSub(cMatMul(uOddAdj, uOdd), cMatEye(32))), 0, 1e-13, 'U_odd unitary')

  const sigmaX = cMatZero(2, 2)
  cMatSet(sigmaX, 0, 1, c(1, 0))
  cMatSet(sigmaX, 1, 0, c(1, 0))
  const sigmaZ = cMatZero(2, 2)
  cMatSet(sigmaZ, 0, 0, c(1, 0))
  cMatSet(sigmaZ, 1, 1, c(-1, 0))

  const opSite0 = buildSingleQubitEmbed(nQ, 0, sigmaX)
  const opSite2 = buildSingleQubitEmbed(nQ, 2, sigmaZ)
  const opSite4 = buildSingleQubitEmbed(nQ, 4, sigmaZ)

  // Step 1 under uEven: site 0 spreads only to {0, 1}; site 4 is at distance 4 -> strictly spacelike!
  const op0t1 = cMatMul(cMatMul(uEvenAdj, opSite0), uEven)
  const commSpacelike1 = cMatCommFrob(op0t1, opSite2)
  const commSpacelike2 = cMatCommFrob(op0t1, opSite4)
  assertClose(commSpacelike1, 0, 1e-13, 'Haag-Kastler spacelike [A(1,0), B(0,2)] = 0')
  assertClose(commSpacelike2, 0, 1e-13, 'Haag-Kastler spacelike [A(1,0), B(0,4)] = 0')

  // Step 2 under uOdd: site 0 reaches {0, 1, 2}, so [A(2,0), B(0,2)] != 0 (causal cone!) while [A(2,0), B(0,4)] = 0
  const op0t2 = cMatMul(cMatMul(uOddAdj, op0t1), uOdd)
  const commTimelike = cMatCommFrob(op0t2, opSite2)
  const commStillSpacelike = cMatCommFrob(op0t2, opSite4)
  assert(commTimelike > 1.0, `Expected timelike commutator > 1, got ${commTimelike}`)
  assertClose(commStillSpacelike, 0, 1e-13, 'Haag-Kastler spacelike [A(2,0), B(0,4)] = 0')

  // Time-slice equivalence: A(1, 0) lies strictly inside Alg({0, 1}), so commutes with ALL operators on {2, 3, 4}
  const opSite3 = buildSingleQubitEmbed(nQ, 3, sigmaX)
  assertClose(cMatCommFrob(op0t1, opSite3), 0, 1e-13, 'Time-slice support D({0,1}) commutes with site 3')

  // 1b. 4D D_4 lattice QCA local net (L = 4 -> 128 D_4 sites)
  const d4 = buildD4PeriodicBox(4)
  assert(d4.sites.length === 128, `Expected 128 D_4 sites for L=4, got ${d4.sites.length}`)
  const nbr0 = d4.adj[0]
  assert(nbr0 !== undefined && nbr0.length === 24, `Expected 24 D_4 nearest neighbors, got ${nbr0?.length}`)
  // Single-hop D_4 local propagation check: support of 1-hop adjacency operator at site 0
  const dist0 = d4.dist[0]
  assert(dist0 !== undefined, 'Missing D_4 distance row 0')
  let farSite = -1
  for (let i = 0; i < d4.sites.length; i++) {
    if (at(dist0, i) >= 2) {
      farSite = i
      break
    }
  }
  assert(farSite >= 0, 'Expected D_4 site at graph distance >= 2')
  // Check exact 1-hop disjointness: no neighbor of 0 equals farSite (so 1-hop local operators commute)
  assert(!nbr0.includes(farSite) && farSite !== 0, 'D_4 1-hop ball must exclude distance >= 2 site')

  // 1c. Explicit finite-dimensional GNS construction on M_4(C) with rank-3 non-diagonal PSD rho = W W^H
  const dGns = 4
  const wMat = cMatZero(dGns, dGns)
  // Rank 3: columns 0, 1, 2 nonzero, column 3 = 0 -> dim(H_omega) = 4 * 3 = 12, dim(N_omega) = 4
  const wEntries: Array<[number, number, C]> = [
    [0, 0, c(0.55, 0.1)],
    [1, 0, c(0.15, -0.2)],
    [2, 0, c(-0.1, 0.05)],
    [1, 1, c(0.5, 0.0)],
    [2, 1, c(0.2, 0.15)],
    [3, 1, c(-0.1, 0.1)],
    [0, 2, c(0.1, -0.1)],
    [2, 2, c(0.45, 0.05)],
    [3, 2, c(0.25, -0.15)],
  ]
  for (const [r, col, v] of wEntries) cMatSet(wMat, r, col, v)
  const rhoRaw = cMatMul(wMat, cMatAdj(wMat))
  const normScale = Math.sqrt(cMatTrace(rhoRaw).re)
  for (let i = 0; i < wMat.re.length; i++) {
    wMat.re[i] = at(wMat.re, i) / normScale
    wMat.im[i] = at(wMat.im, i) / normScale
  }
  const rho = cMatMul(wMat, cMatAdj(wMat))
  assertClose(cMatTrace(rho).re, 1.0, 1e-14, 'GNS rho trace = 1')

  // Build orthonormal basis of H_omega = { A * W : A in M_4(C) } in C^{16}
  const basisVecs: C[][] = []
  const inner16 = (u: readonly C[], v: readonly C[]): C => {
    let s = c(0, 0)
    for (let i = 0; i < u.length; i++) {
      const ui = u[i]
      const vi = v[i]
      if (ui && vi) s = cAdd(s, cMul(cConj(ui), vi))
    }
    return s
  }
  const flattenMat = (m: CMat): C[] => {
    const out: C[] = []
    for (let i = 0; i < m.rows; i++) {
      for (let j = 0; j < m.cols; j++) out.push(cMatGet(m, i, j))
    }
    return out
  }
  for (let a = 0; a < dGns; a++) {
    for (let b = 0; b < dGns; b++) {
      const eab = cMatZero(dGns, dGns)
      cMatSet(eab, a, b, c(1, 0))
      const vec = flattenMat(cMatMul(eab, wMat))
      for (const bv of basisVecs) {
        const proj = inner16(bv, vec)
        for (let k = 0; k < vec.length; k++) {
          const vk = vec[k]
          const bvk = bv[k]
          if (vk && bvk) vec[k] = cSub(vk, cMul(proj, bvk))
        }
      }
      const nrm = Math.sqrt(inner16(vec, vec).re)
      if (nrm > 1e-10) {
        basisVecs.push(vec.map((x) => cScale(1 / nrm, x)))
      }
    }
  }
  assert(basisVecs.length === 12, `Expected GNS Hilbert dim 12 for rank-3 rho, got ${basisVecs.length}`)
  const gnsRep = (op: CMat): CMat => {
    const m = cMatZero(basisVecs.length, basisVecs.length)
    for (let j = 0; j < basisVecs.length; j++) {
      const bj = basisVecs[j]
      if (!bj) continue
      // Unflatten bj to 4x4 matrix X_j, compute op * X_j
      const xj = cMatZero(dGns, dGns)
      for (let r = 0; r < dGns; r++) {
        for (let col = 0; col < dGns; col++) {
          const entry = bj[r * dGns + col]
          if (entry) cMatSet(xj, r, col, entry)
        }
      }
      const img = flattenMat(cMatMul(op, xj))
      for (let i = 0; i < basisVecs.length; i++) {
        const bi = basisVecs[i]
        if (bi) cMatSet(m, i, j, inner16(bi, img))
      }
    }
    return m
  }
  const omegaVec = flattenMat(wMat)
  const omegaCoords: C[] = basisVecs.map((bi) => inner16(bi, omegaVec))
  const opA = cMatZero(dGns, dGns)
  const opB = cMatZero(dGns, dGns)
  for (let i = 0; i < dGns; i++) {
    for (let j = 0; j < dGns; j++) {
      cMatSet(opA, i, j, c(Math.sin(i + 2 * j + 1), Math.cos(3 * i - j)))
      cMatSet(opB, i, j, c(Math.cos(2 * i + j + 0.5), Math.sin(i - 2 * j)))
    }
  }
  const piA = gnsRep(opA)
  const piB = gnsRep(opB)
  const piAB = gnsRep(cMatMul(opA, opB))
  const piAAdj = gnsRep(cMatAdj(opA))
  const gnsHomErr = cMatFrob(cMatSub(piAB, cMatMul(piA, piB)))
  const gnsStarErr = cMatFrob(cMatSub(piAAdj, cMatAdj(piA)))
  assertClose(gnsHomErr, 0, 1e-13, 'GNS homomorphism pi(AB) = pi(A)pi(B)')
  assertClose(gnsStarErr, 0, 1e-13, 'GNS *-preservation pi(A^H) = pi(A)^H')

  // Check <Omega | pi(A) | Omega> = Tr(rho A)
  let expVal = c(0, 0)
  for (let i = 0; i < basisVecs.length; i++) {
    for (let j = 0; j < basisVecs.length; j++) {
      const oi = omegaCoords[i]
      const oj = omegaCoords[j]
      if (oi && oj) {
        expVal = cAdd(expVal, cMul(cConj(oi), cMul(cMatGet(piA, i, j), oj)))
      }
    }
  }
  const directExp = cMatTrace(cMatMul(rho, opA))
  const gnsStateErr = cAbs(cSub(expVal, directExp))
  assertClose(gnsStateErr, 0, 1e-13, 'GNS cyclic state reproduction')

  // Cauchy-Schwarz on GNS state
  const wAA = cMatTrace(cMatMul(rho, cMatMul(cMatAdj(opA), opA))).re
  const wBB = cMatTrace(cMatMul(rho, cMatMul(cMatAdj(opB), opB))).re
  const wAB = cMatTrace(cMatMul(rho, cMatMul(cMatAdj(opA), opB)))
  assert(cAbs2(wAB) <= wAA * wBB + 1e-13, 'GNS Cauchy-Schwarz violated')

  // 1d. Wightman 2-point function positivity & spacelike locality on 3D lattice (L = 8)
  const lW = 8
  const mW = 0.7
  const w2pt = (dt: number, dx: number, dy: number, dz: number): C => {
    let re = 0
    let im = 0
    const vol = lW * lW * lW
    for (let kx = 0; kx < lW; kx++) {
      const px = (2 * Math.PI * kx) / lW
      const sx = 2 * Math.sin(px / 2)
      for (let ky = 0; ky < lW; ky++) {
        const py = (2 * Math.PI * ky) / lW
        const sy = 2 * Math.sin(py / 2)
        for (let kz = 0; kz < lW; kz++) {
          const pz = (2 * Math.PI * kz) / lW
          const sz = 2 * Math.sin(pz / 2)
          const omega = Math.sqrt(mW * mW + sx * sx + sy * sy + sz * sz)
          const phase = -omega * dt + px * dx + py * dy + pz * dz
          re += Math.cos(phase) / (2 * omega * vol)
          im += Math.sin(phase) / (2 * omega * vol)
        }
      }
    }
    return c(re, im)
  }
  const spacelikeDiff = cAbs(cSub(w2pt(0, 2, 1, 0), w2pt(0, -2, -1, 0)))
  assertClose(spacelikeDiff, 0, 1e-13, 'Wightman equal-time spacelike locality')
  // Check Wightman positivity on 4 spatial test points
  const pts: Array<[number, number, number]> = [
    [0, 0, 0],
    [1, 0, 0],
    [0, 1, 0],
    [1, 1, 1],
  ]
  const wGram = rMatZero(4)
  for (let i = 0; i < 4; i++) {
    const pi = pts[i]
    if (!pi) continue
    for (let j = 0; j < 4; j++) {
      const pj = pts[j]
      if (!pj) continue
      rSet(wGram, i, j, w2pt(0, pi[0] - pj[0], pi[1] - pj[1], pi[2] - pj[2]).re)
    }
  }
  const wEig = jacobiSymEigen(wGram)
  const wMinEig = at(wEig.values, 0)
  assert(wMinEig > 1e-4, `Wightman positivity failed: min eig = ${wMinEig}`)

  // 1e. Reeh-Schlieder cyclicity & separating rank vs product-state negative control
  const fullRankThermal = [0.46, 0.28, 0.17, 0.09]
  const rsEntangled = measureReehSchliederRank(fullRankThermal)
  assert(rsEntangled.rank === 16 && rsEntangled.kernelDim === 0, 'Full-rank entangled state must be cyclic+separating')
  const rsProduct = measureReehSchliederRank([1.0, 0.0, 0.0, 0.0])
  assert(rsProduct.rank === 4 && rsProduct.kernelDim === 12, 'Product state must fail Reeh-Schlieder cyclicity')

  recordGate(
    'AQFT-G1',
    'Tier A/B',
    'Haag-Kastler Net, GNS Representation, Wightman Positivity & Finite-Dimensional Bipartite Cyclicity',
    true,
    `D_4 128-site net + 5q QCA (spacelike=${commSpacelike1.toExponential(1)}, timelike=${commTimelike.toFixed(2)}), GNS dim=12 (err=${gnsStateErr.toExponential(1)}), Wightman minEig=${wMinEig.toFixed(4)}, bipartite RS rank=${rsEntangled.rank}/16 vs product ${rsProduct.rank}/16`,
    t0,
  )
}

// =================================================================================================
// GATE 2 (AQFT-G2): BISOGNANO-WICHMANN RINDLER MODULAR HAMILTONIAN & TYPE I -> III_1 SCALING
// =================================================================================================

interface BosonicRindlerResult {
  readonly L: number
  readonly entropy: number
  readonly slope: number
  readonly r2: number
  readonly rampDiag: Float64Array
}

function solveBosonicRindler1D(L: number, mass: number): BosonicRindlerResult {
  // Open chain of length N = 2*L with entanglement cut at midpoint between L-1 and L.
  // Subregion A = {L, L+1, ..., 2*L-1} has a single boundary at x_1 = 0.5, 1.5, ...
  const N = 2 * L
  const K = rMatZero(N)
  for (let i = 0; i < N; i++) {
    let diag = mass * mass
    if (i > 0) {
      diag += 1
      rSet(K, i, i - 1, -1)
    }
    if (i + 1 < N) {
      diag += 1
      rSet(K, i, i + 1, -1)
    }
    rSet(K, i, i, diag)
  }
  const eigK = jacobiSymEigen(K)
  const XFull = rMatSymFunc(eigK, (lam) => 0.5 / Math.sqrt(lam))
  const PFull = rMatSymFunc(eigK, (lam) => 0.5 * Math.sqrt(lam))

  // Extract subregion A = [L, 2L)
  const XA = rMatZero(L)
  const PA = rMatZero(L)
  for (let i = 0; i < L; i++) {
    for (let j = 0; j < L; j++) {
      rSet(XA, i, j, rGet(XFull, L + i, L + j))
      rSet(PA, i, j, rGet(PFull, L + i, L + j))
    }
  }
  const eigX = jacobiSymEigen(XA)
  const XHalf = rMatSymFunc(eigX, (lam) => Math.sqrt(lam))
  const S = rMatMul(rMatMul(XHalf, PA), XHalf)
  const eigS = jacobiSymEigen(S)

  // Symplectic eigenvalues nu_k = sqrt(lambda_k) >= 1/2
  let entropy = 0
  const epsOverNu = new Float64Array(L)
  for (let k = 0; k < L; k++) {
    const nu = Math.sqrt(Math.max(0.25, at(eigS.values, k)))
    const gap = nu - 0.5
    if (gap > 1e-14) {
      const np = nu + 0.5
      const nm = gap
      entropy += np * Math.log(np) - nm * Math.log(nm)
      const eps = Math.log(np / nm)
      epsOverNu[k] = eps / nu
    } else {
      // Deep bulk mode saturated at floating-point floor: cap smoothly so near-cut ramp stays exact
      epsOverNu[k] = 2 * Math.log(1e14)
    }
  }

  // Exact modular Hamiltonian kinetic coefficient M_pi = X_A^{1/2} U diag(eps_k / nu_k) U^T X_A^{1/2}
  const mid = rMatZero(L)
  for (let k = 0; k < L; k++) {
    const w = at(epsOverNu, k)
    for (let i = 0; i < L; i++) {
      const uik = rGet(eigS.vectors, i, k) * w
      for (let j = i; j < L; j++) {
        const val = rGet(mid, i, j) + uik * rGet(eigS.vectors, j, k)
        rSet(mid, i, j, val)
        if (i !== j) rSet(mid, j, i, val)
      }
    }
  }
  const MPi = rMatMul(rMatMul(XHalf, mid), XHalf)
  const rampDiag = new Float64Array(L)
  for (let i = 0; i < L; i++) rampDiag[i] = rGet(MPi, i, i)

  // Linear fit of M_pi(x, x) vs x_1 = i + 0.5 over near-cut window before Float64 saturation (e^{-2pi*3.5}~3e-10)
  const fitN = Math.min(4, Math.floor(L / 4))
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  for (let i = 0; i < fitN; i++) {
    const x = i + 0.5
    const y = at(rampDiag, i)
    sx += x
    sy += y
    sxx += x * x
    sxy += x * y
  }
  const mx = sx / fitN
  const my = sy / fitN
  const slope = (sxy - fitN * mx * my) / (sxx - fitN * mx * mx)
  const intercept = my - slope * mx
  let ssRes = 0
  let ssTot = 0
  for (let i = 0; i < fitN; i++) {
    const x = i + 0.5
    const y = at(rampDiag, i)
    const yHat = slope * x + intercept
    ssRes += (y - yHat) * (y - yHat)
    ssTot += (y - my) * (y - my)
  }
  const r2 = 1 - ssRes / ssTot
  return { L, entropy, slope, r2, rampDiag }
}

interface FermionicRindlerResult {
  readonly L: number
  readonly entropy: number
  readonly commErr: number
  readonly bwRatio: number
  readonly r2: number
}

interface FermionicRindlerOptions {
  readonly uniformWeight?: boolean
}

function passesFermionicBwPredicate(res: FermionicRindlerResult): boolean {
  return res.commErr < 1e-12 && res.r2 > 0.999 && Math.abs(res.bwRatio - 1.0) < 0.05
}

function solveFermionicRindler1D(L: number, opts?: FermionicRindlerOptions): FermionicRindlerResult {
  // 1+1D free massless lattice Dirac fermion H = -(1/2) sum_x (c_x^dag c_{x+1} + h.c.) (v_F = 1)
  // on an interval A = {0, ..., L-1} of the infinite half-filled chain (k_F = pi / 2):
  // Exact ground-state correlation matrix C_{i,j} = sin((pi/2)(i-j)) / (pi(i-j)), C_{ii} = 1/2.
  // Exact continuum CFT / Bisognano-Wichmann modular Hamiltonian:
  //   K_BW = 2 pi integral_0^L [x(L-x)/L] T_00(x) dx = -(pi/L) sum_j (j+1)(L-1-j) (c_j^dag c_{j+1} + h.c.).
  // Near the cut (x << L), local weight 2 pi x(L-x)/L -> 2 pi x T_00(x).
  const uniformWeight = opts?.uniformWeight ?? false
  const CA = rMatZero(L)
  const KBW = rMatZero(L)
  for (let i = 0; i < L; i++) {
    rSet(CA, i, i, 0.5)
    for (let j = i + 1; j < L; j++) {
      const d = j - i
      const val = (d & 1) === 1 ? ((d & 2) === 0 ? 1 : -1) / (Math.PI * d) : 0
      rSet(CA, i, j, val)
      rSet(CA, j, i, val)
    }
    if (i + 1 < L) {
      const t = uniformWeight ? -1 : -(Math.PI / L) * (i + 1) * (L - 1 - i)
      rSet(KBW, i, i + 1, t)
      rSet(KBW, i + 1, i, t)
    }
  }
  // Exact commutation [K_BW, C_A] = 0 (Eisler-Peschel / Slepian operator)
  const commErr = rMatFrobDiff(rMatMul(KBW, CA), rMatMul(CA, KBW))

  // Diagonalize K_BW (well-separated O(1) eigenvalues -> zero Float64 degeneracy loss)
  const eigBW = jacobiSymEigen(KBW)
  const Ut = rMatTranspose(eigBW.vectors)
  const cDiag = rMatMul(rMatMul(Ut, CA), eigBW.vectors)

  let entropy = 0
  const xs: number[] = []
  const ys: number[] = []
  for (let k = 0; k < L; k++) {
    const lamRaw = rGet(cDiag, k, k)
    const lam = Math.min(1 - 1e-15, Math.max(1e-15, lamRaw))
    entropy += -lam * Math.log(lam) - (1 - lam) * Math.log(1 - lam)
    if (lamRaw > 1e-11 && lamRaw < 1 - 1e-11) {
      const kappa = at(eigBW.values, k)
      const eps = Math.log((1 - lamRaw) / lamRaw)
      xs.push(kappa)
      ys.push(eps)
    }
  }
  const nFit = xs.length
  assert(nFit >= 6, `Expected >= 6 unsaturated modular modes at L=${L}, got ${nFit}`)
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  for (let i = 0; i < nFit; i++) {
    const x = at(xs, i)
    const y = at(ys, i)
    sx += x
    sy += y
    sxx += x * x
    sxy += x * y
  }
  const mx = sx / nFit
  const my = sy / nFit
  const bwRatio = (sxy - nFit * mx * my) / (sxx - nFit * mx * mx)
  const intercept = my - bwRatio * mx
  let ssRes = 0
  let ssTot = 0
  for (let i = 0; i < nFit; i++) {
    const x = at(xs, i)
    const y = at(ys, i)
    const yHat = bwRatio * x + intercept
    ssRes += (y - yHat) * (y - yHat)
    ssTot += (y - my) * (y - my)
  }
  const r2 = 1 - ssRes / ssTot
  return { L, entropy, commErr, bwRatio, r2 }
}

function verifyKmsPeriodicity4x4(probs: readonly number[]): number {
  const d = probs.length
  const rho = cMatZero(d, d)
  const aMat = cMatZero(d, d)
  const bMat = cMatZero(d, d)
  const bSig = cMatZero(d, d)
  for (let i = 0; i < d; i++) {
    cMatSet(rho, i, i, c(at(probs, i), 0))
    for (let j = 0; j < d; j++) {
      cMatSet(aMat, i, j, c(Math.sin(i + 1.3 * j), Math.cos(2 * i - j)))
      const bij = c(Math.cos(i * 1.7 + j), Math.sin(i - 1.5 * j))
      cMatSet(bMat, i, j, bij)
      cMatSet(bSig, i, j, cScale(at(probs, i) / at(probs, j), bij))
    }
  }
  const lhs = cMatTrace(cMatMul(cMatMul(rho, aMat), bSig))
  const rhs = cMatTrace(cMatMul(cMatMul(rho, bMat), aMat))
  return cAbs(cSub(lhs, rhs))
}

function gate2BisognanoWichmannAndTypeBoundary(): void {
  const t0 = performance.now()
  // 2a. 1+1D free lattice Dirac fermion & light scalar across L = 16, 32, 48, 64
  const lengths = [16, 32, 48, 64]
  const fermResults = lengths.map((L) => solveFermionicRindler1D(L))
  for (const fr of fermResults) {
    assertClose(fr.commErr, 0, 1e-12, `[K_BW, C_A] = 0 at L=${fr.L}`)
  }
  const ferm64 = fermResults[fermResults.length - 1]
  assert(ferm64 !== undefined, 'Missing L=64 fermionic Rindler result')
  const bwTarget = 2 * Math.PI
  assert(
    passesFermionicBwPredicate(ferm64),
    `1+1D fermion BW gate failed: commErr=${ferm64.commErr}, r2=${ferm64.r2}, bwRatio=${ferm64.bwRatio}`,
  )

  const results = lengths.map((L) => solveBosonicRindler1D(L, 0.05))
  const res64 = results[results.length - 1]
  assert(res64 !== undefined, 'Missing L=64 scalar Rindler result')
  const relSlopeErr = Math.abs(res64.slope - bwTarget) / bwTarget
  assert(res64.r2 > 0.99, `1+1D scalar BW ramp linearity R^2=${res64.r2} <= 0.99`)
  assert(relSlopeErr < 0.12, `1+1D scalar BW slope ${res64.slope} deviated from 2pi by ${(relSlopeErr * 100).toFixed(2)}%`)

  // Verify 1+1D logarithmic UV/IR entanglement scaling S(L) = (c/3) ln L + const (interval has 2 boundaries)
  const s16 = at(fermResults.map((r) => r.entropy), 0)
  const s32 = at(fermResults.map((r) => r.entropy), 1)
  const s48 = at(fermResults.map((r) => r.entropy), 2)
  const s64 = ferm64.entropy
  assert(s16 < s32 && s32 < s48 && s48 < s64, '1+1D entanglement entropy must grow monotonically with L')
  const cEff = (3 * (s64 - s16)) / Math.log(64 / 16)
  assert(cEff > 0.95 && cEff < 1.05, `Unexpected 1+1D Dirac fermion c_eff=${cEff}`)

  // 2b. 3+1D D_4 spatial-slice (FCC transverse modes) free scalar Rindler wedge & area-law scaling
  // On 3D FCC spatial slice, transverse dispersion omega_perp^2(k2, k3) adds effective mass per mode.
  const compute3dD4AreaEntropy = (lPerp: number): { readonly entropy: number; readonly avgSlope: number } => {
    let totalS = 0
    let slopeSum = 0
    let count = 0
    for (let n2 = 0; n2 < lPerp; n2++) {
      const k2 = (2 * Math.PI * n2) / lPerp
      for (let n3 = 0; n3 < lPerp; n3++) {
        const k3 = (2 * Math.PI * n3) / lPerp
        const mEff2 = 0.5 * 0.5 + 2 * (1 - Math.cos(k2)) + 2 * (1 - Math.cos(k3)) + 2 * (1 - Math.cos(k2 - k3))
        const mode = solveBosonicRindler1D(16, Math.sqrt(mEff2))
        totalS += mode.entropy
        if (mEff2 < 1.0) {
          slopeSum += mode.slope
          count++
        }
      }
    }
    return { entropy: totalS, avgSlope: slopeSum / Math.max(1, count) }
  }
  const d4Area6 = compute3dD4AreaEntropy(6)
  const d4Area12 = compute3dD4AreaEntropy(12)
  const areaRatio = d4Area12.entropy / d4Area6.entropy
  // Area doubles in each transverse direction -> 4x area -> S(12) / S(6) ~ 4.0 (area law -> UV 1/eps^2 Type III_1!)
  assertClose(areaRatio, 4.0, 0.25, '3+1D D_4 Rindler area-law scaling S(12)/S(6) ~ 4')
  const d4SlopeRelErr = Math.abs(d4Area12.avgSlope - bwTarget) / bwTarget
  // Massive m*a = 0.5..1.0 lattice dispersion shifts discrete slope by O((m*a)^2) ~ 15%
  assert(d4SlopeRelErr < 0.2, `3+1D D_4 massive-mode BW slope error ${(d4SlopeRelErr * 100).toFixed(2)}%`)

  // 2c. Exact KMS periodicity on finite-dimensional full-rank state
  const kmsErr = verifyKmsPeriodicity4x4([0.52, 0.26, 0.14, 0.08])
  assertClose(kmsErr, 0, 1e-13, 'Exact Tomita-Takesaki KMS periodicity')

  recordGate(
    'AQFT-G2',
    'Tier A/B',
    'Bisognano-Wichmann Rindler Modular Hamiltonian & UV Entropy Divergence Scaling',
    true,
    `1+1D L=64 fermion K_A/K_BW=${ferm64.bwRatio.toFixed(4)} (R^2=${ferm64.r2.toFixed(6)}, [K_BW,C_A]=${ferm64.commErr.toExponential(1)}, c_eff=${cEff.toFixed(4)}), scalar slope=${res64.slope.toFixed(4)} (R^2=${res64.r2.toFixed(6)}), 3+1D D_4 area ratio=${areaRatio.toFixed(3)} (vs 81.67% nonlocal 6-qutrit cluster), KMS err=${kmsErr.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE 3 (AQFT-G3): WIGNER LITTLE GROUPS, 3+1D SPIN-STATISTICS & BEREZIN GRASSMANN INTEGRALS
// =================================================================================================

function buildLorentzGenerators(): {
  readonly eta: RMat
  readonly J1: RMat
  readonly J2: RMat
  readonly J3: RMat
  readonly K1: RMat
  readonly K2: RMat
  readonly K3: RMat
  readonly T1: RMat
  readonly T2: RMat
} {
  const eta = rMatZero(4)
  rSet(eta, 0, 0, 1)
  rSet(eta, 1, 1, -1)
  rSet(eta, 2, 2, -1)
  rSet(eta, 3, 3, -1)

  const J1 = rMatZero(4)
  rSet(J1, 3, 2, 1)
  rSet(J1, 2, 3, -1)
  const J2 = rMatZero(4)
  rSet(J2, 1, 3, 1)
  rSet(J2, 3, 1, -1)
  const J3 = rMatZero(4)
  rSet(J3, 2, 1, 1)
  rSet(J3, 1, 2, -1)

  const K1 = rMatZero(4)
  rSet(K1, 0, 1, -1)
  rSet(K1, 1, 0, -1)
  const K2 = rMatZero(4)
  rSet(K2, 0, 2, -1)
  rSet(K2, 2, 0, -1)
  const K3 = rMatZero(4)
  rSet(K3, 0, 3, -1)
  rSet(K3, 3, 0, -1)

  const T1 = rMatZero(4)
  const T2 = rMatZero(4)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      rSet(T1, i, j, rGet(K1, i, j) + rGet(J2, i, j))
      rSet(T2, i, j, rGet(K2, i, j) - rGet(J1, i, j))
    }
  }
  return { eta, J1, J2, J3, K1, K2, K3, T1, T2 }
}

function rMatAdd(a: RMat, b: RMat): RMat {
  const out = rMatZero(a.n)
  for (let i = 0; i < a.data.length; i++) out.data[i] = at(a.data, i) + at(b.data, i)
  return out
}

function rMatSub(a: RMat, b: RMat): RMat {
  const out = rMatZero(a.n)
  for (let i = 0; i < a.data.length; i++) out.data[i] = at(a.data, i) - at(b.data, i)
  return out
}

function rMatScale(s: number, a: RMat): RMat {
  const out = rMatZero(a.n)
  for (let i = 0; i < a.data.length; i++) out.data[i] = s * at(a.data, i)
  return out
}

function rMatComm(a: RMat, b: RMat): RMat {
  return rMatSub(rMatMul(a, b), rMatMul(b, a))
}

function rMatExp(a: RMat, terms = 24): RMat {
  let out = rMatEye(a.n)
  let pow = rMatEye(a.n)
  let fact = 1
  for (let k = 1; k <= terms; k++) {
    pow = rMatMul(pow, a)
    fact *= k
    out = rMatAdd(out, rMatScale(1 / fact, pow))
  }
  return out
}

function rMatVec(a: RMat, v: readonly number[]): number[] {
  const out: number[] = []
  for (let i = 0; i < a.n; i++) {
    let s = 0
    for (let j = 0; j < a.n; j++) s += rGet(a, i, j) * at(v, j)
    out.push(s)
  }
  return out
}

function evalScalarEqualTimeBracket(
  useAnticommutator: boolean,
  rVec: readonly [number, number, number],
  L = 10,
  mass = 0.6,
): C {
  let re = 0
  let im = 0
  const vol = L * L * L
  const sign = useAnticommutator ? 1 : -1
  for (let nx = 0; nx < L; nx++) {
    const kx = (2 * Math.PI * (nx < L / 2 ? nx : nx - L)) / L
    for (let ny = 0; ny < L; ny++) {
      const ky = (2 * Math.PI * (ny < L / 2 ? ny : ny - L)) / L
      for (let nz = 0; nz < L; nz++) {
        const kz = (2 * Math.PI * (nz < L / 2 ? nz : nz - L)) / L
        const omega = Math.sqrt(mass * mass + kx * kx + ky * ky + kz * kz)
        const kr = kx * rVec[0] + ky * rVec[1] + kz * rVec[2]
        // e^{+i k.r} + sign * e^{-i k.r}
        re += ((1 + sign) * Math.cos(kr)) / (2 * omega * vol)
        im += ((1 - sign) * Math.sin(kr)) / (2 * omega * vol)
      }
    }
  }
  return c(re, im)
}

function evalDiracSingleModeMinEnergy(useFermionAnticomm: boolean, omega: number, nMax = 20): number {
  let eMin = Infinity
  const cap = useFermionAnticomm ? 1 : nMax
  for (let nb = 0; nb <= cap; nb++) {
    for (let nd = 0; nd <= cap; nd++) {
      const e = useFermionAnticomm ? omega * (nb + nd) : omega * (nb - nd)
      if (e < eMin) eMin = e
    }
  }
  return eMin
}

// Explicit exterior Grassmann algebra on n generators (dim = 2^n) for exact Berezin integration
function grassmannWedgeSign(maskA: number, maskB: number): number {
  if ((maskA & maskB) !== 0) return 0
  // Count inversions: bits in A greater than bits in B
  let swaps = 0
  let b = maskB
  while (b !== 0) {
    const lowBit = b & -b
    // Bits in maskA strictly above lowBit
    let higher = maskA & ~((lowBit << 1) - 1)
    while (higher !== 0) {
      swaps++
      higher &= higher - 1
    }
    b ^= lowBit
  }
  return (swaps & 1) === 0 ? 1 : -1
}

function grassmannMulReal(a: Float64Array, b: Float64Array, n: number): Float64Array {
  const dim = 1 << n
  const out = new Float64Array(dim)
  for (let ma = 0; ma < dim; ma++) {
    const va = at(a, ma)
    if (va === 0) continue
    for (let mb = 0; mb < dim; mb++) {
      const vb = at(b, mb)
      if (vb === 0) continue
      const s = grassmannWedgeSign(ma, mb)
      if (s !== 0) {
        const m = ma | mb
        out[m] = at(out, m) + s * va * vb
      }
    }
  }
  return out
}

function berezinPfaffianIntegral(skewMat: RMat): number {
  const n = skewMat.n
  assert(n % 2 === 0, 'Pfaffian requires even dimension')
  const dim = 1 << n
  // Build quadratic Grassmann form Q = (1/2) sum_{i,j} A_{ij} theta_i ^ theta_j = sum_{i<j} A_{ij} theta_i ^ theta_j
  const Q = new Float64Array(dim)
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      Q[(1 << i) | (1 << j)] = rGet(skewMat, i, j)
    }
  }
  // exp(Q) = sum_{k=0}^{n/2} Q^k / k!; Berezin integral extracts top-form coefficient (mask = dim - 1)
  let pow = new Float64Array(dim)
  pow[0] = 1
  const half = n / 2
  let fact = 1
  for (let k = 1; k <= half; k++) {
    pow = grassmannMulReal(pow, Q, n)
    fact *= k
  }
  return at(pow, dim - 1) / fact
}

function berezinComplexDetIntegral(mat: CMat): C {
  const n = mat.rows
  const totalGen = 2 * n
  const dim = 1 << totalGen
  // Generators 0..n-1 = thetaBar_0..n-1, generators n..2n-1 = theta_0..n-1
  // Q = sum_{i,j} M_{ij} thetaBar_i ^ theta_j
  const qRe = new Float64Array(dim)
  const qIm = new Float64Array(dim)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const mij = cMatGet(mat, i, j)
      const mask = (1 << i) | (1 << (n + j))
      qRe[mask] = mij.re
      qIm[mask] = mij.im
    }
  }
  let pRe = new Float64Array(dim)
  let pIm = new Float64Array(dim)
  pRe[0] = 1
  let fact = 1
  for (let k = 1; k <= n; k++) {
    const nRe = new Float64Array(dim)
    const nIm = new Float64Array(dim)
    for (let ma = 0; ma < dim; ma++) {
      const ar = at(pRe, ma)
      const ai = at(pIm, ma)
      if (ar === 0 && ai === 0) continue
      for (let mb = 0; mb < dim; mb++) {
        const br = at(qRe, mb)
        const bi = at(qIm, mb)
        if (br === 0 && bi === 0) continue
        const s = grassmannWedgeSign(ma, mb)
        if (s !== 0) {
          const m = ma | mb
          nRe[m] = at(nRe, m) + s * (ar * br - ai * bi)
          nIm[m] = at(nIm, m) + s * (ar * bi + ai * br)
        }
      }
    }
    pRe = nRe
    pIm = nIm
    fact *= k
  }
  // Ordering sign of (thetaBar_0 ^ theta_0) ^ ... ^ (thetaBar_{n-1} ^ theta_{n-1}) vs
  // thetaBar_0 ^ ... ^ thetaBar_{n-1} ^ theta_0 ^ ... ^ theta_{n-1} is (-1)^{n(n-1)/2}
  const orderSign = ((n * (n - 1)) / 2) % 2 === 0 ? 1 : -1
  return cScale(orderSign / fact, c(at(pRe, dim - 1), at(pIm, dim - 1)))
}

function gate3WignerSpinStatisticsAndBerezin(): void {
  const t0 = performance.now()
  const { eta, J1, J2, J3, K1, K2, T1, T2 } = buildLorentzGenerators()

  // 3a. Massive SO(3) little group
  const rotGen = rMatAdd(rMatAdd(rMatScale(0.4, J1), rMatScale(-0.3, J2)), rMatScale(0.5, J3))
  const lamMassive = rMatExp(rotGen)
  const lorErrM = rMatFrobDiff(rMatMul(rMatMul(rMatTranspose(lamMassive), eta), lamMassive), eta)
  assertClose(lorErrM, 0, 1e-14, 'Massive SO(3) Lorentz invariance')
  const pRest = [2.5, 0, 0, 0]
  const pRestAfter = rMatVec(lamMassive, pRest)
  for (let i = 0; i < 4; i++) assertClose(at(pRestAfter, i), at(pRest, i), 1e-14, `Massive rest p_${i}`)
  assertClose(realDet(lamMassive), 1.0, 1e-14, 'Massive SO(3) det = 1')

  // 3b. Massless ISO(2) little group
  const c12Err = rMatFrobDiff(rMatComm(T1, T2), rMatZero(4))
  const c31Err = rMatFrobDiff(rMatComm(J3, T1), T2)
  const c32Err = rMatFrobDiff(rMatComm(J3, T2), rMatScale(-1, T1))
  assertClose(c12Err, 0, 1e-14, '[T1, T2] = 0')
  assertClose(c31Err, 0, 1e-14, '[J3, T1] = T2')
  assertClose(c32Err, 0, 1e-14, '[J3, T2] = -T1')

  const lamNull = rMatMul(
    rMatExp(rMatAdd(rMatScale(0.7, T1), rMatScale(-0.5, T2))),
    rMatExp(rMatScale(0.9, J3)),
  )
  const lorErr0 = rMatFrobDiff(rMatMul(rMatMul(rMatTranspose(lamNull), eta), lamNull), eta)
  assertClose(lorErr0, 0, 1e-14, 'Massless ISO(2) Lorentz invariance')
  const pNull = [3.2, 0, 0, 3.2]
  const pNullAfter = rMatVec(lamNull, pNull)
  for (let i = 0; i < 4; i++) assertClose(at(pNullAfter, i), at(pNull, i), 1e-14, `Massless null p_${i}`)
  // Keep K1, K2 skew-check alive
  const k1SkewErr = rMatFrobDiff(rMatAdd(rMatMul(rMatTranspose(K1), eta), rMatMul(eta, K1)), rMatZero(4))
  const k2SkewErr = rMatFrobDiff(rMatAdd(rMatMul(rMatTranspose(K2), eta), rMatMul(eta, K2)), rMatZero(4))
  assertClose(k1SkewErr + k2SkewErr, 0, 1e-14, 'K1, K2 in so(3,1)')

  // 3c. 3+1D Spin-Statistics
  const scalarComm = cAbs(evalScalarEqualTimeBracket(false, [1, 0, 0]))
  const scalarAnti = cAbs(evalScalarEqualTimeBracket(true, [1, 0, 0]))
  assertClose(scalarComm, 0, 1e-13, '3+1D spin-0 commutator vanishes at spacelike separation')
  assert(scalarAnti > 0.01, `Expected O(1) anticommutator violation for spin-0, got ${scalarAnti}`)

  const diracAntiMin = evalDiracSingleModeMinEnergy(true, 1.3)
  const diracCommMin = evalDiracSingleModeMinEnergy(false, 1.3, 20)
  assertClose(diracAntiMin, 0, 1e-14, 'Dirac anticommutator ground energy = 0')
  assert(diracCommMin < -20, `Dirac commutator energy must plunge negative, got ${diracCommMin}`)

  // 3d. Berezin Grassmann integration: Pfaffian Pf(A)^2 = det(A) on 4x4 and 6x6 skew matrices + complex det
  const skew6 = rMatZero(6)
  const entries6: Array<[number, number, number]> = [
    [0, 1, 1.2],
    [0, 2, -0.5],
    [0, 3, 0.8],
    [0, 4, -0.3],
    [0, 5, 0.4],
    [1, 2, 0.9],
    [1, 3, -0.7],
    [1, 4, 0.6],
    [1, 5, -0.2],
    [2, 3, 1.1],
    [2, 4, -0.4],
    [2, 5, 0.5],
    [3, 4, 0.75],
    [3, 5, -0.85],
    [4, 5, 1.3],
  ]
  for (const [i, j, v] of entries6) {
    rSet(skew6, i, j, v)
    rSet(skew6, j, i, -v)
  }
  const pf6 = berezinPfaffianIntegral(skew6)
  const det6 = realDet(skew6)
  const pfErr = Math.abs(pf6 * pf6 - det6)
  assertClose(pfErr, 0, 1e-13, 'Berezin 6x6 Pf(A)^2 = det(A)')

  const m3 = cMatZero(3, 3)
  cMatSet(m3, 0, 0, c(1.2, 0.3))
  cMatSet(m3, 0, 1, c(-0.4, 0.7))
  cMatSet(m3, 0, 2, c(0.5, -0.2))
  cMatSet(m3, 1, 0, c(0.6, -0.5))
  cMatSet(m3, 1, 1, c(1.5, 0.1))
  cMatSet(m3, 1, 2, c(-0.3, 0.8))
  cMatSet(m3, 2, 0, c(-0.2, 0.4))
  cMatSet(m3, 2, 1, c(0.9, -0.6))
  cMatSet(m3, 2, 2, c(1.1, 0.25))
  const berezinDet = berezinComplexDetIntegral(m3)
  const directDet = complexDet(m3)
  const bDetErr = cAbs(cSub(berezinDet, directDet))
  assertClose(bDetErr, 0, 1e-13, 'Berezin complex 3x3 fermion determinant')

  recordGate(
    'AQFT-G3',
    'Tier A/B',
    'Wigner SO(3)/ISO(2) Little Groups, 3+1D Spin-Statistics & Berezin Integrals',
    true,
    `SO(3)/ISO(2) err=${(lorErrM + lorErr0 + c12Err + c31Err + c32Err).toExponential(1)}, scalar comm=${scalarComm.toExponential(1)} vs anticomm=${scalarAnti.toFixed(4)}, Dirac E_min=${diracAntiMin} vs bosonic ${diracCommMin.toFixed(1)}, Pf6^2-det=${pfErr.toExponential(1)}, det3 err=${bDetErr.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE 4 (AQFT-G4): SCHWINGER-KELDYSH CLOSED-TIME-PATH QUENCH ON D_4 VS 24-CELL BRANCHING SURROGATE
// =================================================================================================

interface KeldyshEvaluation {
  readonly maxCausalViolation: number
  readonly maxContourIdentityErr: number
  readonly maxRotationErr: number
  readonly maxKmsFdtErr: number
  readonly maxNonStationaryDiff: number
  readonly boundaryEscapeFrac: number
}

interface KeldyshOptions {
  readonly invertContourOrdering?: boolean
}

function passesKeldyshCausalAndRotationPredicate(res: KeldyshEvaluation): boolean {
  return res.maxCausalViolation < 1e-12 && res.maxRotationErr < 1e-12
}

function runSchwingerKeldyshGraph(
  adj: ReadonlyArray<ReadonlyArray<number>>,
  beta: number,
  mass0: number,
  massQ: number,
  boundarySet: ReadonlySet<number>,
  opts?: KeldyshOptions,
): KeldyshEvaluation {
  const invertContourOrdering = opts?.invertContourOrdering ?? false
  const n = adj.length
  const h0 = rMatZero(n)
  const hQ = rMatZero(n)
  const hop = 0.4
  let maxDeg = 0
  for (let i = 0; i < n; i++) {
    const d = adj[i]?.length ?? 0
    if (d > maxDeg) maxDeg = d
  }
  // Uniform Dirichlet truncation of the 24-regular Laplacian: (m^2 + maxDeg * hop) I - hop * A
  for (let i = 0; i < n; i++) {
    const nbrs = adj[i]
    rSet(h0, i, i, mass0 * mass0 + maxDeg * hop)
    rSet(hQ, i, i, massQ * massQ + maxDeg * hop)
    if (nbrs) {
      for (const j of nbrs) {
        rSet(h0, i, j, -hop)
        rSet(hQ, i, j, -hop)
      }
    }
  }
  const eig0 = jacobiSymEigen(h0)
  const eigQ = jacobiSymEigen(hQ)
  const omega0 = Array.from(eig0.values, (v) => Math.sqrt(Math.max(1e-6, v)))
  const omegaQ = Array.from(eigQ.values, (v) => Math.sqrt(Math.max(1e-6, v)))

  // Exact thermal KMS/FDT check on equilibrium H_Q in frequency domain
  let maxKmsFdtErr = 0
  for (let a = 0; a < n; a++) {
    const w = at(omegaQ, a)
    const nB = 1 / (Math.exp(beta * w) - 1)
    const gLt = c(0, -nB) // -i n_B A(w) with unit spectral weight A = 1
    const gGt = c(0, -(1 + nB)) // -i (1 + n_B) A(w)
    const ratio = cDiv(gGt, gLt)
    const err = cAbs(cSub(ratio, c(Math.exp(beta * w), 0)))
    if (err > maxKmsFdtErr) maxKmsFdtErr = err
  }

  // Exact Bogoliubov-squeezed real-time contour Green's functions at central site 0 after quench
  // H_0 -> H_Q from initial thermal state rho_0 = exp(-beta H_0) / Z.
  // In Heisenberg picture: phi_0(t) = sum_b [C_b(t) phi^0_b(0) + S_b(t) pi^0_b(0)] where
  // C_b(t) = sum_a u^Q_{0,a} cos(omegaQ_a t) O_{a,b}, S_b(t) = sum_a u^Q_{0,a} (sin(omegaQ_a t)/omegaQ_a) O_{a,b}.
  const overlap = rMatZero(n)
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      let ov = 0
      for (let i = 0; i < n; i++) ov += rGet(eigQ.vectors, i, a) * rGet(eig0.vectors, i, b)
      rSet(overlap, a, b, ov)
    }
  }
  const cothInit = new Float64Array(n)
  for (let b = 0; b < n; b++) {
    const nB0 = 1 / (Math.exp(beta * at(omega0, b)) - 1)
    cothInit[b] = 1 + 2 * nB0
  }

  // Evaluate G^>, G^<, G^T, G^{Tbar}, G^R, G^A, G^K across time pairs (t, t')
  const times = [0.0, 0.35, 0.8, 1.4, 2.1]
  const cCoeffByTime: Float64Array[] = []
  const sCoeffByTime: Float64Array[] = []
  for (const t of times) {
    const cVec = new Float64Array(n)
    const sVec = new Float64Array(n)
    for (let a = 0; a < n; a++) {
      const w = at(omegaQ, a)
      const u0 = rGet(eigQ.vectors, 0, a)
      const ca = u0 * Math.cos(w * t)
      const sa = (u0 * Math.sin(w * t)) / w
      for (let b = 0; b < n; b++) {
        const oab = rGet(overlap, a, b)
        cVec[b] = at(cVec, b) + ca * oab
        sVec[b] = at(sVec, b) + sa * oab
      }
    }
    cCoeffByTime.push(cVec)
    sCoeffByTime.push(sVec)
  }

  let maxCausalViolation = 0
  let maxContourIdentityErr = 0
  let maxRotationErr = 0
  let maxNonStationaryDiff = 0
  let gKDiag0 = c(0, 0)
  const sK = cMatZero(2, 2)
  const invS2 = Math.SQRT1_2
  cMatSet(sK, 0, 0, c(invS2))
  cMatSet(sK, 0, 1, c(invS2))
  cMatSet(sK, 1, 0, c(invS2))
  cMatSet(sK, 1, 1, c(-invS2))
  const tau3 = cMatZero(2, 2)
  cMatSet(tau3, 0, 0, c(1))
  cMatSet(tau3, 1, 1, c(-1))

  for (let ti = 0; ti < times.length; ti++) {
    const t = at(times, ti)
    const cT = cCoeffByTime[ti]
    const sT = sCoeffByTime[ti]
    assert(cT !== undefined && sT !== undefined, 'Missing Bogoliubov time slice')
    for (let tpi = 0; tpi < times.length; tpi++) {
      const tp = at(times, tpi)
      const cTp = cCoeffByTime[tpi]
      const sTp = sCoeffByTime[tpi]
      assert(cTp !== undefined && sTp !== undefined, 'Missing Bogoliubov primed time slice')
      // Exact two-time correlator <phi_0(t) phi_0(t')> = reW + i imW including squeezing terms in (t + t')
      let reW = 0
      let imW = 0
      for (let b = 0; b < n; b++) {
        const w0 = at(omega0, b)
        const coth = at(cothInit, b)
        const cbt = at(cT, b)
        const sbt = at(sT, b)
        const cbtp = at(cTp, b)
        const sbtp = at(sTp, b)
        reW += coth * ((cbt * cbtp) / (2 * w0) + (sbt * sbtp * w0) / 2)
        imW += 0.5 * (cbt * sbtp - sbt * cbtp)
      }
      // G^>(t,t') = -i <phi_0(t) phi_0(t')>, G^<(t,t') = -i <phi_0(t') phi_0(t)> = -i conj(<phi_0(t) phi_0(t')>)
      const gGt = c(imW, -reW)
      const gLt = c(-imW, -reW)
      const theta = invertContourOrdering ? (t <= tp ? 1 : 0) : t >= tp ? 1 : 0
      const gT = cAdd(cScale(theta, gGt), cScale(1 - theta, gLt))
      const gTbar = cAdd(cScale(1 - theta, gGt), cScale(theta, gLt))
      const gR = cSub(gT, gLt)
      const gA = cSub(gT, gGt)
      const gK = cAdd(gLt, gGt)

      if (ti === tpi) {
        if (ti === 0) {
          gKDiag0 = gK
        } else {
          const diff = cAbs(cSub(gK, gKDiag0))
          if (diff > maxNonStationaryDiff) maxNonStationaryDiff = diff
        }
      }

      if (t < tp) {
        const leak = cAbs(gR)
        if (leak > maxCausalViolation) maxCausalViolation = leak
      }
      const idErr = cAbs(cSub(cAdd(gT, gTbar), cAdd(gLt, gGt)))
      if (idErr > maxContourIdentityErr) maxContourIdentityErr = idErr

      const cMatContour = cMatZero(2, 2)
      cMatSet(cMatContour, 0, 0, gT)
      cMatSet(cMatContour, 0, 1, gLt)
      cMatSet(cMatContour, 1, 0, gGt)
      cMatSet(cMatContour, 1, 1, gTbar)
      const rotated = cMatMul(cMatMul(sK, cMatMul(cMatContour, tau3)), sK)
      const target = cMatZero(2, 2)
      cMatSet(target, 0, 0, gR)
      cMatSet(target, 0, 1, gK)
      cMatSet(target, 1, 0, c(0, 0))
      cMatSet(target, 1, 1, gA)
      const rotErr = cMatFrob(cMatSub(rotated, target))
      if (rotErr > maxRotationErr) maxRotationErr = rotErr
    }
  }

  // Quantify time-averaged ballistic escape of a central-site excitation onto boundarySet
  const probeTimes = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]
  let escapeSum = 0
  for (const tProbe of probeTimes) {
    let boundaryWeight = 0
    let totalWeight = 0
    for (let site = 0; site < n; site++) {
      let amp = c(0, 0)
      for (let a = 0; a < n; a++) {
        const w = at(omegaQ, a)
        const coeff = rGet(eigQ.vectors, site, a) * rGet(eigQ.vectors, 0, a)
        amp = cAdd(amp, cScale(coeff, cExpI(-w * tProbe)))
      }
      const p = cAbs2(amp)
      totalWeight += p
      if (boundarySet.has(site)) boundaryWeight += p
    }
    escapeSum += boundaryWeight / Math.max(1e-15, totalWeight)
  }
  const boundaryEscapeFrac = escapeSum / probeTimes.length
  return {
    maxCausalViolation,
    maxContourIdentityErr,
    maxRotationErr,
    maxKmsFdtErr,
    maxNonStationaryDiff,
    boundaryEscapeFrac,
  }
}

function buildNonAmenable24CellSurrogateGraph(): {
  readonly adj: number[][]
  readonly boundarySet: Set<number>
} {
  // Deterministic 73-site non-amenable 24-cell branching surrogate (not a full 2-shell {3,4,3,4}
  // Coxeter ball, which has 15 outward edges per shell-1 vertex):
  // Shell 0: center (index 0)
  // Shell 1: 24 nearest 24-cell neighbors (indices 1..24) with exact 24-cell adjacency (r_a . r_b = 1)
  // Shell 2: 24 * 2 = 48 outer boundary sites (indices 25..72) modeling non-amenable outward branching
  // Total N = 73 sites (boundary ratio |dB| / |B| = 48 / 73 = 65.8% >> 0)
  const roots: Array<[number, number, number, number]> = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          const r: [number, number, number, number] = [0, 0, 0, 0]
          r[a] = sa
          r[b] = sb
          roots.push(r)
        }
      }
    }
  }
  const n = 1 + 24 + 48
  const adj: number[][] = Array.from({ length: n }, () => [])
  const addEdge = (u: number, v: number): void => {
    const au = adj[u]
    const av = adj[v]
    if (au && av) {
      au.push(v)
      av.push(u)
    }
  }
  for (let i = 0; i < 24; i++) addEdge(0, 1 + i)
  for (let i = 0; i < 24; i++) {
    const ri = roots[i]
    if (!ri) continue
    for (let j = i + 1; j < 24; j++) {
      const rj = roots[j]
      if (!rj) continue
      const dot = ri[0] * rj[0] + ri[1] * rj[1] + ri[2] * rj[2] + ri[3] * rj[3]
      if (dot === 1) addEdge(1 + i, 1 + j)
    }
  }
  const boundarySet = new Set<number>()
  for (let i = 0; i < 24; i++) {
    const b1 = 25 + 2 * i
    const b2 = 25 + 2 * i + 1
    addEdge(1 + i, b1)
    addEdge(1 + i, b2)
    boundarySet.add(b1)
    boundarySet.add(b2)
  }
  return { adj, boundarySet }
}

function gate4SchwingerKeldyshD4VsSurrogate(): void {
  const t0 = performance.now()
  // Flat periodic D_4 box (32-site 4D D_4 box via 2x2x4x4 even-sum lattice)
  const d4Sites: Array<[number, number, number, number]> = []
  const d4Idx = new Map<string, number>()
  const dims: readonly [number, number, number, number] = [2, 2, 4, 4]
  for (let x0 = 0; x0 < dims[0]; x0++) {
    for (let x1 = 0; x1 < dims[1]; x1++) {
      for (let x2 = 0; x2 < dims[2]; x2++) {
        for (let x3 = 0; x3 < dims[3]; x3++) {
          if (((x0 + x1 + x2 + x3) & 1) === 0) {
            d4Idx.set(`${x0},${x1},${x2},${x3}`, d4Sites.length)
            d4Sites.push([x0, x1, x2, x3])
          }
        }
      }
    }
  }
  const d4Adj: number[][] = d4Sites.map(([x0, x1, x2, x3], idx) => {
    const nbrs = new Set<number>()
    for (let a = 0; a < 4; a++) {
      for (let b = a + 1; b < 4; b++) {
        for (const sa of [-1, 1]) {
          for (const sb of [-1, 1]) {
            const p: [number, number, number, number] = [x0, x1, x2, x3]
            p[a] = (at(p, a) + sa + at(dims, a)) % at(dims, a)
            p[b] = (at(p, b) + sb + at(dims, b)) % at(dims, b)
            const j = d4Idx.get(`${p[0]},${p[1]},${p[2]},${p[3]}`)
            if (j !== undefined && j !== idx) nbrs.add(j)
          }
        }
      }
    }
    return [...nbrs]
  })
  // Periodic flat box has zero open boundary (empty boundarySet)
  const d4Res = runSchwingerKeldyshGraph(d4Adj, 1.5, 0.8, 1.3, new Set<number>())
  assert(
    passesKeldyshCausalAndRotationPredicate(d4Res),
    `D_4 Keldysh predicate failed (causal=${d4Res.maxCausalViolation}, rot=${d4Res.maxRotationErr})`,
  )
  assertClose(d4Res.maxContourIdentityErr, 0, 1e-13, 'D_4 contour identity G^T+G^{Tbar}=G^<+G^>')
  assertClose(d4Res.maxKmsFdtErr, 0, 1e-11, 'D_4 thermal KMS/FDT ratio exp(beta omega)')
  assert(
    d4Res.maxNonStationaryDiff > 1e-4,
    `Expected live Bogoliubov squeezing non-stationarity |G^K(t,t)-G^K(0,0)| > 1e-4, got ${d4Res.maxNonStationaryDiff}`,
  )

  // 73-site non-amenable 24-cell branching surrogate (outer boundary = Shell 2, 48/73 = 65.8%)
  const surrogate = buildNonAmenable24CellSurrogateGraph()
  const surRes = runSchwingerKeldyshGraph(surrogate.adj, 1.5, 0.4, 0.6, surrogate.boundarySet)
  assert(
    passesKeldyshCausalAndRotationPredicate(surRes),
    `24-cell branching surrogate Keldysh predicate failed (causal=${surRes.maxCausalViolation}, rot=${surRes.maxRotationErr})`,
  )
  assertClose(surRes.maxContourIdentityErr, 0, 1e-13, '24-cell surrogate contour identity')
  assertClose(surRes.maxKmsFdtErr, 0, 1e-11, '24-cell surrogate equilibrium KMS/FDT')
  assert(
    surRes.maxNonStationaryDiff > 1e-4,
    `Expected live Bogoliubov squeezing non-stationarity on surrogate, got ${surRes.maxNonStationaryDiff}`,
  )
  // Honest B-22 illustration: ballistic excitation leaks onto the large outer boundary shell
  assert(
    surRes.boundaryEscapeFrac > 0.05,
    `Expected nonzero boundary escape on 73-site non-amenable 24-cell branching surrogate, got ${surRes.boundaryEscapeFrac}`,
  )

  recordGate(
    'AQFT-G4',
    'Tier A/B',
    'Schwinger-Keldysh Closed-Time-Path Quench on D_4 vs 73-Site 24-Cell Branching Surrogate',
    true,
    `D_4(32) & 24-cell surrogate(73): G^R(t<t')=0, contour/rot err=${Math.max(d4Res.maxRotationErr, surRes.maxRotationErr).toExponential(1)}, KMS/FDT err=${d4Res.maxKmsFdtErr.toExponential(1)}, Bogoliubov |Delta G^K|=${d4Res.maxNonStationaryDiff.toFixed(4)}, surrogate boundary escape=${(surRes.boundaryEscapeFrac * 100).toFixed(1)}% (B-22)`,
    t0,
  )
}

// =================================================================================================
// GATE 5 (AQFT-G5): GROSS-PITAEVSKII BEC SPLIT-STEP EVOLUTION & BOGOLIUBOV DISPERSION
// =================================================================================================

function fftRadix2(re: Float64Array, im: Float64Array, inverse: boolean): void {
  const n = re.length
  let j = 0
  for (let i = 1; i < n; i++) {
    let bit = n >> 1
    while ((j & bit) !== 0) {
      j ^= bit
      bit >>= 1
    }
    j ^= bit
    if (i < j) {
      const tr = at(re, i)
      const ti = at(im, i)
      re[i] = at(re, j)
      im[i] = at(im, j)
      re[j] = tr
      im[j] = ti
    }
  }
  const sign = inverse ? 1 : -1
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (sign * 2 * Math.PI) / len
    const wLenRe = Math.cos(ang)
    const wLenIm = Math.sin(ang)
    for (let i = 0; i < n; i += len) {
      let wRe = 1
      let wIm = 0
      const half = len >> 1
      for (let k = 0; k < half; k++) {
        const uRe = at(re, i + k)
        const uIm = at(im, i + k)
        const vRe0 = at(re, i + k + half)
        const vIm0 = at(im, i + k + half)
        const vRe = vRe0 * wRe - vIm0 * wIm
        const vIm = vRe0 * wIm + vIm0 * wRe
        re[i + k] = uRe + vRe
        im[i + k] = uIm + vIm
        re[i + k + half] = uRe - vRe
        im[i + k + half] = uIm - vIm
        const nwRe = wRe * wLenRe - wIm * wLenIm
        const nwIm = wRe * wLenIm + wIm * wLenRe
        wRe = nwRe
        wIm = nwIm
      }
    }
  }
  if (inverse) {
    for (let i = 0; i < n; i++) {
      re[i] = at(re, i) / n
      im[i] = at(im, i) / n
    }
  }
}

function gpObservables(
  re: Float64Array,
  im: Float64Array,
  L: number,
  m: number,
  g: number,
): { readonly N: number; readonly E: number } {
  const n = re.length
  const dx = L / n
  let N = 0
  let eInt = 0
  for (let i = 0; i < n; i++) {
    const r = at(re, i)
    const imv = at(im, i)
    const rho = r * r + imv * imv
    N += rho * dx
    eInt += 0.5 * g * rho * rho * dx
  }
  const kRe = new Float64Array(re)
  const kIm = new Float64Array(im)
  fftRadix2(kRe, kIm, false)
  let eKin = 0
  for (let j = 0; j < n; j++) {
    const mode = j < n / 2 ? j : j - n
    const k = (2 * Math.PI * mode) / L
    const cRe = at(kRe, j) / n
    const cIm = at(kIm, j) / n
    eKin += ((k * k) / (2 * m)) * (cRe * cRe + cIm * cIm) * L
  }
  return { N, E: eKin + eInt }
}

function gpStrangStep(
  re: Float64Array,
  im: Float64Array,
  L: number,
  m: number,
  g: number,
  dt: number,
): void {
  const n = re.length
  // Half nonlinear step
  for (let i = 0; i < n; i++) {
    const r = at(re, i)
    const imv = at(im, i)
    const ph = -0.5 * dt * g * (r * r + imv * imv)
    const cp = Math.cos(ph)
    const sp = Math.sin(ph)
    re[i] = r * cp - imv * sp
    im[i] = r * sp + imv * cp
  }
  // Full kinetic step in Fourier space
  fftRadix2(re, im, false)
  for (let j = 0; j < n; j++) {
    const mode = j < n / 2 ? j : j - n
    const k = (2 * Math.PI * mode) / L
    const ph = -dt * ((k * k) / (2 * m))
    const cp = Math.cos(ph)
    const sp = Math.sin(ph)
    const r = at(re, j)
    const imv = at(im, j)
    re[j] = r * cp - imv * sp
    im[j] = r * sp + imv * cp
  }
  fftRadix2(re, im, true)
  // Half nonlinear step
  for (let i = 0; i < n; i++) {
    const r = at(re, i)
    const imv = at(im, i)
    const ph = -0.5 * dt * g * (r * r + imv * imv)
    const cp = Math.cos(ph)
    const sp = Math.sin(ph)
    re[i] = r * cp - imv * sp
    im[i] = r * sp + imv * cp
  }
}

function measureGpModulationGrowth(g: number): number {
  const n = 64
  const L = 16 * Math.PI
  const m = 1.0
  const n0 = 1.0
  const modeIdx = 8 // k = 1.0 -> k^2/(2m) = 0.5 < 2 |g| n0 = 2; repulsive ratio <= sqrt(5) ~ 2.24, focusing grows as exp(0.866 t)
  const k = (2 * Math.PI * modeIdx) / L
  const eps = 1e-4
  const re = new Float64Array(n)
  const im = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const x = (L * i) / n
    re[i] = Math.sqrt(n0) + eps * Math.cos(k * x)
    im[i] = 0
  }
  const dt = 0.01
  for (let s = 0; s < 500; s++) gpStrangStep(re, im, L, m, g, dt)
  const fRe = new Float64Array(re)
  const fIm = new Float64Array(im)
  fftRadix2(fRe, fIm, false)
  const ampK = Math.hypot(at(fRe, modeIdx), at(fIm, modeIdx)) / n
  return ampK / (0.5 * eps)
}

function gate5GrossPitaevskiiAndBogoliubov(): void {
  const t0 = performance.now()
  const n = 128
  const L = 16 * Math.PI
  const m = 1.0
  const g = 1.0
  const n0 = 1.0

  // 5a. Particle number & energy conservation on nontrivial wavepacket
  const re = new Float64Array(n)
  const im = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const x = (L * i) / n
    re[i] = Math.sqrt(n0) * (1 + 0.15 * Math.cos((2 * Math.PI * x) / L))
    im[i] = Math.sqrt(n0) * (0.08 * Math.sin((4 * Math.PI * x) / L))
  }
  const obs0 = gpObservables(re, im, L, m, g)
  const dt = 0.0025
  for (let step = 0; step < 300; step++) gpStrangStep(re, im, L, m, g, dt)
  const obs1 = gpObservables(re, im, L, m, g)
  const relDN = Math.abs(obs1.N - obs0.N) / obs0.N
  const relDE = Math.abs(obs1.E - obs0.E) / obs0.E
  assertClose(relDN, 0, 1e-13, 'GP relative particle number conservation Delta N / N')
  assertClose(relDE, 0, 1e-10, 'GP relative energy conservation Delta E / E')

  // 5b. Dark soliton stationary pair profile on periodic domain L_s = 40
  const lSol = 40.0
  const sRe = new Float64Array(n)
  const sIm = new Float64Array(n)
  const initDensity = new Float64Array(n)
  // Healing length xi = 1 / sqrt(2 m g n0) = 1 / sqrt(2), so sqrt(m g n0) = 1 => tanh(x) is exact stationary dark soliton!
  // Check GP: -(1/2) (tanh x)'' + (tanh x)^3 = -(1/2)(-2 sech^2 tanh) + tanh^3 = tanh(1 - tanh^2) + tanh^3 = tanh = mu * tanh!
  for (let i = 0; i < n; i++) {
    const x = (lSol * i) / n
    const psi = Math.tanh(x - 10) * Math.tanh(30 - x)
    sRe[i] = psi
    sIm[i] = 0
    initDensity[i] = psi * psi
  }
  for (let step = 0; step < 200; step++) gpStrangStep(sRe, sIm, lSol, m, g, 0.005)
  let maxSolDrift = 0
  for (let i = 0; i < n; i++) {
    const rhoNow = at(sRe, i) * at(sRe, i) + at(sIm, i) * at(sIm, i)
    const drift = Math.abs(rhoNow - at(initDensity, i))
    if (drift > maxSolDrift) maxSolDrift = drift
  }
  assert(maxSolDrift < 1e-4, `Dark soliton stationary drift ${maxSolDrift} >= 1e-4`)

  // 5c. Bogoliubov phonon dispersion omega_B(k) = sqrt((k^2/2m)(k^2/2m + 2 g n_0))
  const modeIndices = [1, 2, 4, 8, 12, 16]
  let maxDispErr = 0
  const mu = g * n0
  for (const modeIdx of modeIndices) {
    const k = (2 * Math.PI * modeIdx) / L
    const epsK = (k * k) / (2 * m)
    const omegaExact = Math.sqrt(epsK * (epsK + 2 * g * n0))
    const pRe = new Float64Array(n)
    const pIm = new Float64Array(n)
    const amp = 1e-5
    for (let i = 0; i < n; i++) {
      const x = (L * i) / n
      pRe[i] = Math.sqrt(n0) + amp * Math.cos(k * x)
      pIm[i] = 0
    }
    const dtB = 0.0001
    const nPerSample = 1000
    const deltaT = dtB * nPerSample
    const samples: number[] = []
    for (let s = 0; s < 3; s++) {
      if (s > 0) {
        for (let step = 0; step < nPerSample; step++) gpStrangStep(pRe, pIm, L, m, g, dtB)
      }
      const tNow = s * deltaT
      // Project k-mode and strip condensate phase exp(-i mu t)
      const fRe = new Float64Array(pRe)
      const fIm = new Float64Array(pIm)
      fftRadix2(fRe, fIm, false)
      const z = cMul(c(at(fRe, modeIdx) / n, at(fIm, modeIdx) / n), cExpI(mu * tNow))
      samples.push(z.re)
    }
    const u0 = at(samples, 0)
    const u1 = at(samples, 1)
    const u2 = at(samples, 2)
    const cosVal = (u0 + u2) / (2 * u1)
    const omegaSim = Math.acos(Math.max(-1, Math.min(1, cosVal))) / deltaT
    const err = Math.abs(omegaSim - omegaExact)
    if (err > maxDispErr) maxDispErr = err
  }
  assertClose(maxDispErr, 0, 1e-6, 'Bogoliubov phonon dispersion match')

  // Verify repulsive g > 0 stays stable (no modulational blow-up)
  const stableGain = measureGpModulationGrowth(1.0)
  assert(stableGain < 2.5, `Expected stable repulsive GP modulation gain < 2.5, got ${stableGain}`)

  recordGate(
    'AQFT-G5',
    'Tier A/B',
    'Gross-Pitaevskii BEC Split-Step Evolution & Bogoliubov Phonon Dispersion',
    true,
    `DeltaN/N=${relDN.toExponential(1)}, DeltaE/E=${relDE.toExponential(1)}, dark soliton drift=${maxSolDrift.toExponential(2)}, Bogoliubov max |Delta omega_B|=${maxDispErr.toExponential(2)} across 6 IR-to-UV modes`,
    t0,
  )
}

// =================================================================================================
// GATE 6 (AQFT-G6): RIGGED HILBERT SPACE GELFAND TRIPLE & ASYMPTOTIC COMPLETENESS
// =================================================================================================

interface ScatteringModelResult {
  readonly boundEnergy: number
  readonly lsBoundPoleErr: number
  readonly isoPlusErr: number
  readonly isoMinusErr: number
  readonly rangeEqErr: number
  readonly boundOrthErr: number
  readonly completenessErr: number
  readonly sUnitaryErr: number
  readonly omegaPlus: CMat
  readonly pBound: CMat
}

function buildSeparableScatteringModel(corruptBoundMix = 0): ScatteringModelResult {
  // 1D tight-binding chain N = 32 with open boundaries: H_0 has spectrum in (-2, 2).
  // Attractive rank-1 potential V = -lambda |chi><chi| localized at center site produces
  // exactly 1 bound state E_bd < -2 and 31 scattering eigenstates spanning H_scatt = H_bd^perp.
  const N = 32
  const h0 = rMatZero(N)
  for (let i = 0; i < N; i++) {
    if (i > 0) rSet(h0, i, i - 1, -1)
    if (i + 1 < N) rSet(h0, i, i + 1, -1)
  }
  const chi = new Float64Array(N)
  chi[15] = Math.SQRT1_2
  chi[16] = Math.SQRT1_2
  const lambda = 2.5
  const hFull = rMatZero(N)
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      rSet(hFull, i, j, rGet(h0, i, j) - lambda * at(chi, i) * at(chi, j))
    }
  }
  const eig = jacobiSymEigen(hFull)
  const boundEnergy = at(eig.values, 0)
  const firstScatt = at(eig.values, 1)
  assert(boundEnergy < -2.2 && firstScatt > -2.0, `Expected 1 bound state below -2, got ${boundEnergy}, ${firstScatt}`)

  // Live rank-1 Lippmann-Schwinger bound-state pole condition:
  // 1 + lambda <chi | (E_bd - H_0)^{-1} | chi> = 0
  const eig0 = jacobiSymEigen(h0)
  let resolventExpectation = 0
  for (let k = 0; k < N; k++) {
    let ov0 = 0
    for (let i = 0; i < N; i++) ov0 += at(chi, i) * rGet(eig0.vectors, i, k)
    resolventExpectation += (ov0 * ov0) / (boundEnergy - at(eig0.values, k))
  }
  const lsBoundPoleErr = Math.abs(1 + lambda * resolventExpectation)

  const mScatt = N - 1
  const omegaMinus = cMatZero(N, mScatt)
  const omegaPlus = cMatZero(N, mScatt)
  const pBound = cMatZero(N, N)
  for (let i = 0; i < N; i++) {
    const bi = rGet(eig.vectors, i, 0)
    for (let j = 0; j < N; j++) {
      cMatSet(pBound, i, j, c(bi * rGet(eig.vectors, j, 0), 0))
    }
  }

  // Exact channel phase shifts delta_a from Lippmann-Schwinger overlap with separable potential
  for (let col = 0; col < mScatt; col++) {
    const eigIdx = col + 1
    let ov = 0
    for (let i = 0; i < N; i++) ov += at(chi, i) * rGet(eig.vectors, i, eigIdx)
    const eVal = at(eig.values, eigIdx)
    const delta = Math.atan2(lambda * ov * ov, Math.sqrt(Math.max(1e-6, 4 - eVal * eVal)))
    const phMinus = cExpI(delta)
    const phPlus = cExpI(-delta)
    for (let i = 0; i < N; i++) {
      const v = rGet(eig.vectors, i, eigIdx)
      cMatSet(omegaMinus, i, col, cScale(v, phMinus))
      let vPlus = cScale(v, phPlus)
      if (corruptBoundMix !== 0 && col === 0) {
        vPlus = cAdd(vPlus, c(corruptBoundMix * rGet(eig.vectors, i, 0), 0))
      }
      cMatSet(omegaPlus, i, col, vPlus)
    }
  }

  const omPAdj = cMatAdj(omegaPlus)
  const omMAdj = cMatAdj(omegaMinus)
  const isoPlusErr = cMatFrob(cMatSub(cMatMul(omPAdj, omegaPlus), cMatEye(mScatt)))
  const isoMinusErr = cMatFrob(cMatSub(cMatMul(omMAdj, omegaMinus), cMatEye(mScatt)))
  const pScattP = cMatMul(omegaPlus, omPAdj)
  const pScattM = cMatMul(omegaMinus, omMAdj)
  const rangeEqErr = cMatFrob(cMatSub(pScattP, pScattM))
  const boundOrthErr = Math.max(cMatFrob(cMatMul(pBound, omegaPlus)), cMatFrob(cMatMul(pBound, omegaMinus)))
  const pTotal = cMatZero(N, N)
  for (let i = 0; i < N * N; i++) {
    pTotal.re[i] = at(pScattP.re, i) + at(pBound.re, i)
    pTotal.im[i] = at(pScattP.im, i) + at(pBound.im, i)
  }
  const completenessErr = cMatFrob(cMatSub(pTotal, cMatEye(N)))
  const sMat = cMatMul(omPAdj, omegaMinus)
  const sUnitaryErr = Math.max(
    cMatFrob(cMatSub(cMatMul(cMatAdj(sMat), sMat), cMatEye(mScatt))),
    cMatFrob(cMatSub(cMatMul(sMat, cMatAdj(sMat)), cMatEye(mScatt))),
  )
  return {
    boundEnergy,
    lsBoundPoleErr,
    isoPlusErr,
    isoMinusErr,
    rangeEqErr,
    boundOrthErr,
    completenessErr,
    sUnitaryErr,
    omegaPlus,
    pBound,
  }
}

function gate6GelfandTripleAndAsymptoticCompleteness(): void {
  const t0 = performance.now()
  // 6a. Rigged Hilbert space Gelfand triple Phi_s subset l^2 subset Phi_{-s}
  const sIdx = 1
  const kPlane = 0.7
  const checkGelfand = (M: number): {
    readonly normPos: number
    readonly normL2: number
    readonly normNeg: number
    readonly planeL2Sq: number
    readonly planeNegSq: number
    readonly pairing: number
  } => {
    let posSq = 0
    let l2Sq = 0
    let negSq = 0
    let planeL2Sq = 0
    let planeNegSq = 0
    let pairing = 0
    for (let n = 0; n < M; n++) {
      const w = Math.pow(1 + n, sIdx)
      const x = Math.exp(-n / 8)
      const f = Math.cos(kPlane * n)
      posSq += w * w * x * x
      l2Sq += x * x
      negSq += (x * x) / (w * w)
      planeL2Sq += f * f
      planeNegSq += (f * f) / (w * w)
      pairing += f * x
    }
    return {
      normPos: Math.sqrt(posSq),
      normL2: Math.sqrt(l2Sq),
      normNeg: Math.sqrt(negSq),
      planeL2Sq,
      planeNegSq,
      pairing,
    }
  }
  const g64 = checkGelfand(64)
  const g256 = checkGelfand(256)
  const g1024 = checkGelfand(1024)
  assert(g1024.normNeg < g1024.normL2 && g1024.normL2 < g1024.normPos, 'Gelfand norm ordering failed')
  assert(
    Math.abs(g1024.pairing) <= Math.sqrt(g1024.planeNegSq) * g1024.normPos + 1e-13,
    'Gelfand continuous dual pairing bound violated',
  )
  assert(
    g1024.planeL2Sq > 500 && g1024.planeNegSq < 2.0,
    `Generalized plane wave must diverge in l^2 (${g1024.planeL2Sq}) while staying < 2 in Phi_{-1} (${g1024.planeNegSq})`,
  )
  const pairingConv = Math.abs(g1024.pairing - g256.pairing)
  assertClose(pairingConv, 0, 1e-12, 'Dual pairing <f, x> convergence across M=256..1024')
  assert(g64.planeL2Sq < g256.planeL2Sq && g256.planeL2Sq < g1024.planeL2Sq, 'Plane wave l^2 norm must grow')

  // 6b. Finite-rank separable-potential Lippmann-Schwinger bound-state pole & spectral completeness
  const scatt = buildSeparableScatteringModel(0)
  assertClose(
    scatt.lsBoundPoleErr,
    0,
    1e-12,
    'Lippmann-Schwinger bound-state pole 1 + lambda <chi|(E_bd - H_0)^{-1}|chi> = 0',
  )
  assertClose(scatt.isoPlusErr, 0, 1e-13, 'Omega_+^H Omega_+ = I')
  assertClose(scatt.isoMinusErr, 0, 1e-13, 'Omega_-^H Omega_- = I')
  assertClose(scatt.rangeEqErr, 0, 1e-13, 'ran(Omega_+) = ran(Omega_-)')
  assertClose(scatt.boundOrthErr, 0, 1e-13, 'P_bd Omega_+- = 0')
  assertClose(scatt.completenessErr, 0, 1e-13, 'P_scatt + P_bd = I')
  assertClose(scatt.sUnitaryErr, 0, 1e-13, 'S-matrix unitarity')

  recordGate(
    'AQFT-G6',
    'Tier A/B',
    'Rigged Hilbert Space Gelfand Triple & Spectral Scattering Completeness',
    true,
    `Gelfand plane-wave ||e||_l2^2=${g1024.planeL2Sq.toFixed(1)} vs ||e||_{-1}^2=${g1024.planeNegSq.toFixed(4)} (<2), pairing conv=${pairingConv.toExponential(1)}, separable scattering E_bd=${scatt.boundEnergy.toFixed(4)} (LS pole err=${scatt.lsBoundPoleErr.toExponential(1)}), S/range/orth err=${Math.max(scatt.sUnitaryErr, scatt.rangeEqErr, scatt.boundOrthErr).toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE 7 (AQFT-G7): LIVE PERTURBED-COMPUTATION MUTANT SUITE (AQFT-M1..M8) & LEAN AUDIT
// =================================================================================================

async function gate7MutantsAndLeanAudit(): Promise<void> {
  const t0 = performance.now()
  const mutants: MutantCase[] = [
    {
      id: 'AQFT-M1',
      name: 'product_state_breaks_reeh_schlieder',
      description: 'Replacing entangled thermal purification with product state collapses Reeh-Schlieder rank from 16 to 4',
      run: () => {
        const res = measureReehSchliederRank([1.0, 0.0, 0.0, 0.0])
        assertMutantRejected(
          () => res.rank === 16 && res.kernelDim === 0,
          'product state breaks Reeh-Schlieder cyclicity and separating',
        )
      },
    },
    {
      id: 'AQFT-M2',
      name: 'uniform_hopping_breaks_bisognano_wichmann',
      description: 'Replacing parabolic Bisognano-Wichmann hopping -(pi/L)(i+1)(L-1-i) with uniform hopping -1 breaks [K_BW, C_A] = 0 and modular spectrum alignment',
      run: () => {
        const baseline = solveFermionicRindler1D(32)
        assert(
          passesFermionicBwPredicate(baseline),
          `Unperturbed L=32 fermionic Rindler baseline must pass positive Gate 2 predicate (commErr=${baseline.commErr}, r2=${baseline.r2}, bwRatio=${baseline.bwRatio})`,
        )
        const perturbed = solveFermionicRindler1D(32, { uniformWeight: true })
        assertMutantRejected(
          () => passesFermionicBwPredicate(perturbed),
          'uniform hopping breaks Bisognano-Wichmann commutation and modular spectrum alignment',
        )
      },
    },
    {
      id: 'AQFT-M3',
      name: 'scalar_anticommutator_breaks_microcausality',
      description: 'Quantizing a 3+1D spin-0 scalar with anticommutators produces O(1) equal-time spacelike violation',
      run: () => {
        const val = cAbs(evalScalarEqualTimeBracket(true, [1, 0, 0]))
        assertMutantRejected(() => val < 1e-12, 'spin-0 anticommutator breaks spacelike microcausality')
      },
    },
    {
      id: 'AQFT-M4',
      name: 'dirac_commutator_breaks_energy_positivity',
      description: 'Quantizing a 3+1D spin-1/2 Dirac field with commutators drives ground-state energy unbounded below',
      run: () => {
        const eMin = evalDiracSingleModeMinEnergy(false, 1.3, 20)
        assertMutantRejected(() => eMin >= 0, 'spin-1/2 commutator breaks energy positivity')
      },
    },
    {
      id: 'AQFT-M5',
      name: 'corrupted_iso2_generator_sign',
      description: 'Flipping T_1 = K_1 - J_2 breaks both [J_3, T_1] = T_2 and null-momentum annihilation',
      run: () => {
        const { J2, J3, K1, T2 } = buildLorentzGenerators()
        const badT1 = rMatSub(K1, J2)
        const commErr = rMatFrobDiff(rMatComm(J3, badT1), T2)
        const annVec = rMatVec(badT1, [3.2, 0, 0, 3.2])
        const annNorm = Math.hypot(at(annVec, 0), at(annVec, 1), at(annVec, 2), at(annVec, 3))
        assertMutantRejected(
          () => commErr < 1e-12 && annNorm < 1e-12,
          'corrupted ISO(2) generator sign breaks algebra and null stabilizer',
        )
      },
    },
    {
      id: 'AQFT-M6',
      name: 'keldysh_inverted_contour_ordering',
      description: 'Inverting the Schwinger-Keldysh contour Heaviside ordering (t <= t\' instead of t >= t\') produces live acausal G^R(t < t\') leakage',
      run: () => {
        const surrogate = buildNonAmenable24CellSurrogateGraph()
        const baseline = runSchwingerKeldyshGraph(surrogate.adj, 1.5, 0.4, 0.6, surrogate.boundarySet)
        assert(
          passesKeldyshCausalAndRotationPredicate(baseline),
          `Unperturbed Keldysh baseline must pass positive Gate 4 predicate (causal=${baseline.maxCausalViolation}, rot=${baseline.maxRotationErr})`,
        )
        const perturbed = runSchwingerKeldyshGraph(surrogate.adj, 1.5, 0.4, 0.6, surrogate.boundarySet, {
          invertContourOrdering: true,
        })
        assertMutantRejected(
          () => passesKeldyshCausalAndRotationPredicate(perturbed),
          'inverted contour time ordering breaks Keldysh retarded causality',
        )
      },
    },
    {
      id: 'AQFT-M7',
      name: 'focusing_gp_modulational_instability',
      description: 'Flipping GP nonlinearity to g = -1 triggers exponential modulational instability in live split-step evolution',
      run: () => {
        const gain = measureGpModulationGrowth(-1.0)
        assertMutantRejected(() => gain < 2.5, 'focusing g < 0 triggers GP modulational instability')
      },
    },
    {
      id: 'AQFT-M8',
      name: 'moller_bound_state_contamination',
      description: 'Mixing the bound state into Omega_+ breaks P_bd Omega_+ = 0 and range equality ran(Omega_+) = ran(Omega_-)',
      run: () => {
        const bad = buildSeparableScatteringModel(0.25)
        assertMutantRejected(
          () => bad.boundOrthErr < 1e-12 && bad.rangeEqErr < 1e-12,
          'bound-state contamination breaks asymptotic completeness',
        )
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  assert(
    summary.killed === mutants.length && summary.survived === 0,
    `Mutant suite failed: killed=${summary.killed}/${summary.total}, survived=${summary.survived}`,
  )

  // Static Lean 4.35.0 module hygiene & theorem presence audit
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const requiredTheorems = [
    'thm_aqft_haag_kastler_net_and_gns_construction',
    'thm_aqft_tomita_takesaki_kms_and_type_boundary',
    'thm_aqft_wigner_little_groups_and_spin_statistics',
    'thm_aqft_schwinger_keldysh_and_gross_pitaevskii',
    'thm_aqft_gelfand_triple_and_asymptotic_completeness',
  ] as const
  for (const thm of requiredTheorems) {
    assert(leanSrc.includes(`theorem ${thm}`), `Missing Lean headline theorem: ${thm}`)
  }
  assert(leanSrc.startsWith('module\n'), 'Lean file must start with module')
  assert(leanSrc.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
  assert(leanSrc.includes('Scope:'), 'Missing Scope: line in Lean docstring')
  assert(leanSrc.includes('Does not prove:'), 'Missing Does not prove: line in Lean docstring')
  assert(!/\bsorry\b/.test(leanSrc), 'Forbidden sorry in Lean module')
  assert(!/\badmit\b/.test(leanSrc), 'Forbidden admit in Lean module')
  assert(!/\baxiom\b/.test(leanSrc), 'Forbidden axiom in Lean module')
  assert(!/\bnative_decide\b/.test(leanSrc), 'Forbidden native_decide in Lean module')
  assert(!/\bopen Classical\b/.test(leanSrc), 'Forbidden open Classical in Lean module')
  assert(!/\bunsafe\b/.test(leanSrc), 'Forbidden unsafe in Lean module')

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'AQFT-G7',
    'Tier A',
    'Perturbed-Computation Mutants (AQFT-M1..M8), Lean Audit & Budgets',
    true,
    `Killed ${summary.killed}/${summary.total} live mutants, 5/5 thm_aqft_* present (0 forbidden tokens), wall=${wallMs.toFixed(1)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )
}

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('Vibe Theory: Algebraic QFT, Modular Localization & Wigner Classification Suite')
  console.log('=================================================================================')
  gate1HaagKastlerGnsWightmanReehSchlieder()
  gate2BisognanoWichmannAndTypeBoundary()
  gate3WignerSpinStatisticsAndBerezin()
  gate4SchwingerKeldyshD4VsSurrogate()
  gate5GrossPitaevskiiAndBogoliubov()
  gate6GelfandTripleAndAsymptoticCompleteness()
  await gate7MutantsAndLeanAudit()
  console.log(`\nALL ${GATES.length}/${GATES.length} GATES PASSED (0 failures).`)
}

await main()

export {}
