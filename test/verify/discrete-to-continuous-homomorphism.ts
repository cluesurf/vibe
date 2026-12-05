// =================================================================================================
// DISCRETE-TO-CONTINUOUS HOMOMORPHISM VERIFIER (4D D_4 / {3,4,3,4})
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 15 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// Gates verified:
//   - DCH-G1: D_4 vs Z^4 4D Kempf-Shannon optimal sampling (2x compression, < 1e-13 bandlimited
//             reconstruction error on 200 off-grid 4D points, sqrt(2) Parseval unitarity, and
//             O(a^4) vs O(a^2) rotational aliasing suppression).
//   - DCH-G2: Exact continuous pseudo-differential PDE (i d_t psi = H_eff(-i grad) psi) matching
//             the live real-space 4D 24-port D_4 unitary walk to < 1e-13 at every (x, t) in
//             D_4 x Z, exact 1D bare-U functional wave equation 2 cos(E - pi/3) = cos(p), and
//             O(a^4) site-local W(F_4) coin C_local(M) convergence + magic phase phi_9*(M).
//   - DCH-G3: Exact D4Q24 Chapman-Enskog 4th-rank isotropic tensor across all 256 components
//             (0.0 anisotropy vs Z^4 D4Q8 failure) and live 4D shear-wave viscosity decay matching
//             continuous Navier-Stokes to < 1e-4 isotropically across axis, face, and body waves.
//   - DCH-G4: Palindromic BCH O(dt^2) odd-order cancellation vs non-palindromic O(dt) control,
//             exact 4D D_4 de Rham d_1 d_0 = 0 + 16-coset Voronoi partition of unity + multiscale
//             L = 2^k cochain tower (k = 1..4), and live Nyquist bandwidth-doubling foldover witness.
//   - DCH-G5: Lean 4.35.0 static proof integrity audit, determinism/hygiene scan, and runtime/RSS
//             resource budgets.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/DiscreteToContinuousHomomorphism.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 15000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

type Vec4 = readonly [number, number, number, number]
type Cplx = { readonly re: number; readonly im: number }

type GateRecord = {
  readonly id: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

function assert(cond: boolean, message: string): void {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${message}`)
  }
}

function at<T>(arr: readonly T[], idx: number, label = 'array'): T {
  const val = arr[idx]
  if (val === undefined) {
    throw new Error(`Out-of-bounds read on ${label} at index ${idx}`)
  }
  return val
}

function atF64(arr: Float64Array, idx: number, label = 'Float64Array'): number {
  const val = arr[idx]
  if (val === undefined) {
    throw new Error(`Out-of-bounds read on ${label} at index ${idx}`)
  }
  return val
}

function cAdd(a: Cplx, b: Cplx): Cplx {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cSub(a: Cplx, b: Cplx): Cplx {
  return { re: a.re - b.re, im: a.im - b.im }
}

function cMul(a: Cplx, b: Cplx): Cplx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cAbs(a: Cplx): number {
  return Math.hypot(a.re, a.im)
}

function cExpI(theta: number): Cplx {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

function cDiv(a: Cplx, b: Cplx): Cplx {
  const denom = b.re * b.re + b.im * b.im
  assert(denom > 1e-30, 'Complex division by zero')
  return {
    re: (a.re * b.re + a.im * b.im) / denom,
    im: (a.im * b.re - a.re * b.im) / denom,
  }
}

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function normSq4(a: Vec4): number {
  return dot4(a, a)
}

function buildD4Roots24(): readonly Vec4[] {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const s1 of [1, -1]) {
        for (const s2 of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = s1
          v[j] = s2
          out.push([v[0], v[1], v[2], v[3]])
        }
      }
    }
  }
  assert(out.length === 24, `Expected 24 D_4 roots, got ${out.length}`)
  return out
}

function buildD4PosRoots12(): readonly Vec4[] {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const s2 of [1, -1]) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[i] = 1
        v[j] = s2
        out.push([v[0], v[1], v[2], v[3]])
      }
    }
  }
  assert(out.length === 12, `Expected 12 positive D_4 roots, got ${out.length}`)
  return out
}

function buildD4Shell2(): readonly Vec4[] {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (const s of [2, -2]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[i] = s
      out.push([v[0], v[1], v[2], v[3]])
    }
  }
  for (let m = 0; m < 16; m++) {
    out.push([
      (m & 1) !== 0 ? 1 : -1,
      (m & 2) !== 0 ? 1 : -1,
      (m & 4) !== 0 ? 1 : -1,
      (m & 8) !== 0 ? 1 : -1,
    ])
  }
  assert(out.length === 24, `Expected 24 shell-2 vectors, got ${out.length}`)
  return out
}

function buildZ4Neighbors8(): readonly Vec4[] {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (const s of [1, -1]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[i] = s
      out.push([v[0], v[1], v[2], v[3]])
    }
  }
  assert(out.length === 8, `Expected 8 Z^4 neighbors, got ${out.length}`)
  return out
}

const D4_ROOTS_24 = buildD4Roots24()
const D4_POS_ROOTS_12 = buildD4PosRoots12()
const D4_SHELL2_24 = buildD4Shell2()
const Z4_NEIGHBORS_8 = buildZ4Neighbors8()

// Hermitian matrix eigendecomposition via cyclic Jacobi rotations (deterministic, zero deps).
// Input: n x n Hermitian matrix stored in row-major Float64Arrays (Hr, Hi).
// Output: real eigenvalues (length n) and unitary eigenvector columns (Vr, Vi).
function eigenHermitianJacobi(
  n: number,
  HrIn: Float64Array,
  HiIn: Float64Array,
): { readonly vals: Float64Array; readonly Vr: Float64Array; readonly Vi: Float64Array } {
  const Ar = Float64Array.from(HrIn)
  const Ai = Float64Array.from(HiIn)
  const Vr = new Float64Array(n * n)
  const Vi = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    Vr[i * n + i] = 1
  }

  for (let sweep = 0; sweep < 60; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const mag = Math.hypot(atF64(Ar, p * n + q), atF64(Ai, p * n + q))
        if (mag > maxOff) maxOff = mag
      }
    }
    if (maxOff < 1e-14) break

    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apqr = atF64(Ar, p * n + q)
        const apqi = atF64(Ai, p * n + q)
        const mag = Math.hypot(apqr, apqi)
        if (mag < 1e-15) continue

        // Phase u = apq / |apq| so u^* apq = |apq| is real positive
        const ur = apqr / mag
        const ui = apqi / mag
        const app = atF64(Ar, p * n + p)
        const aqq = atF64(Ar, q * n + q)
        const tau = (aqq - app) / (2 * mag)
        const t =
          tau >= 0
            ? 1 / (tau + Math.hypot(1, tau))
            : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
        const s = t * c
        // Unitary 2x2 rotation G acting on (p, q):
        //   G_{pp} = c,       G_{pq} = s * u
        //   G_{qp} = -s * u*, G_{qq} = c
        const sUr = s * ur
        const sUi = s * ui

        // Apply A <- G^H A G
        // Step 1: rows p, q <- G^H * rows (p, q)
        for (let k = 0; k < n; k++) {
          const rpr = atF64(Ar, p * n + k)
          const rpi = atF64(Ai, p * n + k)
          const rqr = atF64(Ar, q * n + k)
          const rqi = atF64(Ai, q * n + k)
          // G^H_{pp} = c, G^H_{pq} = -s u
          // G^H_{qp} = s u*, G^H_{qq} = c
          Ar[p * n + k] = c * rpr - (sUr * rqr - sUi * rqi)
          Ai[p * n + k] = c * rpi - (sUr * rqi + sUi * rqr)
          Ar[q * n + k] = (sUr * rpr + sUi * rpi) + c * rqr
          Ai[q * n + k] = (sUr * rpi - sUi * rpr) + c * rqi
        }
        // Step 2: cols p, q <- cols (p, q) * G
        for (let k = 0; k < n; k++) {
          const cpr = atF64(Ar, k * n + p)
          const cpi = atF64(Ai, k * n + p)
          const cqr = atF64(Ar, k * n + q)
          const cqi = atF64(Ai, k * n + q)
          // new_p = c * col_p + (-s u*) * col_q
          // new_q = (s u) * col_p + c * col_q
          Ar[k * n + p] = c * cpr - (sUr * cqr + sUi * cqi)
          Ai[k * n + p] = c * cpi - (sUr * cqi - sUi * cqr)
          Ar[k * n + q] = (sUr * cpr - sUi * cpi) + c * cqr
          Ai[k * n + q] = (sUr * cpi + sUi * cpr) + c * cqi

          const vpr = atF64(Vr, k * n + p)
          const vpi = atF64(Vi, k * n + p)
          const vqr = atF64(Vr, k * n + q)
          const vqi = atF64(Vi, k * n + q)
          Vr[k * n + p] = c * vpr - (sUr * vqr + sUi * vqi)
          Vi[k * n + p] = c * vpi - (sUr * vqi - sUi * vqr)
          Vr[k * n + q] = (sUr * vpr - sUi * vpi) + c * vqr
          Vi[k * n + q] = (sUr * vpi + sUi * vpr) + c * vqi
        }
        Ar[p * n + q] = 0
        Ai[p * n + q] = 0
        Ar[q * n + p] = 0
        Ai[q * n + p] = 0
      }
    }
  }

  const vals = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    vals[i] = atF64(Ar, i * n + i)
  }
  return { vals, Vr, Vi }
}

// Complex matrix multiplication C = A * B (n x n).
function cMatMul(
  n: number,
  Ar: Float64Array,
  Ai: Float64Array,
  Br: Float64Array,
  Bi: Float64Array,
): { readonly r: Float64Array; readonly i: Float64Array } {
  const Cr = new Float64Array(n * n)
  const Ci = new Float64Array(n * n)
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < n; k++) {
        const ar = atF64(Ar, row * n + k)
        const ai = atF64(Ai, row * n + k)
        const br = atF64(Br, k * n + col)
        const bi = atF64(Bi, k * n + col)
        sr += ar * br - ai * bi
        si += ar * bi + ai * br
      }
      Cr[row * n + col] = sr
      Ci[row * n + col] = si
    }
  }
  return { r: Cr, i: Ci }
}

// Matrix exponential exp(A) via scaling-and-squaring Taylor series (exact to < 1e-15 for ||A|| <= 10).
function cMatExp(
  n: number,
  Ar: Float64Array,
  Ai: Float64Array,
): { readonly r: Float64Array; readonly i: Float64Array } {
  let norm1 = 0
  for (let col = 0; col < n; col++) {
    let colSum = 0
    for (let row = 0; row < n; row++) {
      colSum += Math.hypot(atF64(Ar, row * n + col), atF64(Ai, row * n + col))
    }
    if (colSum > norm1) norm1 = colSum
  }
  const s = Math.max(0, Math.ceil(Math.log2(Math.max(norm1, 1e-12))) + 2)
  const scale = 1 / Math.pow(2, s)
  const Sr = new Float64Array(n * n)
  const Si = new Float64Array(n * n)
  for (let idx = 0; idx < n * n; idx++) {
    Sr[idx] = atF64(Ar, idx) * scale
    Si[idx] = atF64(Ai, idx) * scale
  }
  const Er = new Float64Array(n * n)
  const Ei = new Float64Array(n * n)
  const Tr = new Float64Array(n * n)
  const Ti = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    Er[i * n + i] = 1
    Tr[i * n + i] = 1
  }
  for (let k = 1; k <= 24; k++) {
    const prod = cMatMul(n, Tr, Ti, Sr, Si)
    const invK = 1 / k
    for (let idx = 0; idx < n * n; idx++) {
      const vr = atF64(prod.r, idx) * invK
      const vi = atF64(prod.i, idx) * invK
      Tr[idx] = vr
      Ti[idx] = vi
      Er[idx] = atF64(Er, idx) + vr
      Ei[idx] = atF64(Ei, idx) + vi
    }
  }
  let curR = Er
  let curI = Ei
  for (let sq = 0; sq < s; sq++) {
    const sqProd = cMatMul(n, curR, curI, curR, curI)
    curR = sqProd.r
    curI = sqProd.i
  }
  return { r: curR, i: curI }
}

// Unitary eigendecomposition for U (n x n unitary) via its Hermitian parts:
// H_cos = (U + U^H) / 2 and H_sin = (U - U^H) / (2i) commute because U is normal.
// A generic linear combination H_mix = H_cos + alpha * H_sin splits distinct eigenvalues cleanly,
// and exact eigenphases are extracted from <v_j | U | v_j> = e^{i theta_j} (verified to < 1e-13).
function eigenUnitary(
  n: number,
  Ur: Float64Array,
  Ui: Float64Array,
): { readonly phases: Float64Array; readonly Vr: Float64Array; readonly Vi: Float64Array } {
  // Deterministic irrational-like mixing weight breaks any cos(theta) = cos(-theta) degeneracy
  const alpha = 0.6180339887498949
  const Hr = new Float64Array(n * n)
  const Hi = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const uijr = atF64(Ur, i * n + j)
      const uiji = atF64(Ui, i * n + j)
      const ujir = atF64(Ur, j * n + i)
      const ujii = atF64(Ui, j * n + i)
      const cosR = 0.5 * (uijr + ujir)
      const cosI = 0.5 * (uiji - ujii)
      // (U - U^H)/(2i): Re = (uiji + ujii)/2, Im = -(uijr - ujir)/2
      const sinR = 0.5 * (uiji + ujii)
      const sinI = -0.5 * (uijr - ujir)
      Hr[i * n + j] = cosR + alpha * sinR
      Hi[i * n + j] = cosI + alpha * sinI
    }
  }
  const { Vr, Vi } = eigenHermitianJacobi(n, Hr, Hi)
  const phases = new Float64Array(n)
  for (let col = 0; col < n; col++) {
    let rqR = 0
    let rqI = 0
    for (let i = 0; i < n; i++) {
      let uvR = 0
      let uvI = 0
      for (let j = 0; j < n; j++) {
        const uijr = atF64(Ur, i * n + j)
        const uiji = atF64(Ui, i * n + j)
        const vjr = atF64(Vr, j * n + col)
        const vji = atF64(Vi, j * n + col)
        uvR += uijr * vjr - uiji * vji
        uvI += uijr * vji + uiji * vjr
      }
      const vir = atF64(Vr, i * n + col)
      const vii = atF64(Vi, i * n + col)
      rqR += vir * uvR + vii * uvI
      rqI += vir * uvI - vii * uvR
    }
    phases[col] = Math.atan2(rqI, rqR)
  }
  // Verify exact reconstruction ||V diag(e^{i phase}) V^H - U||_max < 1e-12
  let maxErr = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let sr = 0
      let si = 0
      for (let col = 0; col < n; col++) {
        const ph = atF64(phases, col)
        const lr = Math.cos(ph)
        const li = Math.sin(ph)
        const vir = atF64(Vr, i * n + col)
        const vii = atF64(Vi, i * n + col)
        const vjr = atF64(Vr, j * n + col)
        const vji = -atF64(Vi, j * n + col)
        // (vir + i vii) * (lr + i li) * (vjr + i vji)
        const t1r = vir * lr - vii * li
        const t1i = vir * li + vii * lr
        sr += t1r * vjr - t1i * vji
        si += t1r * vji + t1i * vjr
      }
      const err = Math.hypot(sr - atF64(Ur, i * n + j), si - atF64(Ui, i * n + j))
      if (err > maxErr) maxErr = err
    }
  }
  assert(maxErr < 1e-11, `Unitary eigendecomposition residual too large: ${maxErr}`)
  return { phases, Vr, Vi }
}

// =================================================================================================
// GATE 1: D_4 vs Z^4 4D KEMPF-SHANNON SAMPLING (2x COMPRESSION & O(a^4) ALIASING SUPPRESSION)
// =================================================================================================

function runGate1(): GateRecord {
  const t0 = performance.now()

  // 1a. Verify exact D_4 basis & dual basis orthogonality and minimal norms
  const B: readonly Vec4[] = [
    [1, -1, 0, 0],
    [1, 1, 0, 0],
    [0, 1, -1, 0],
    [0, 0, 1, -1],
  ]
  const BStar: readonly Vec4[] = [
    [0.5, -0.5, -0.5, -0.5],
    [0.5, 0.5, 0.5, 0.5],
    [0, 0, -1, -1],
    [0, 0, 0, -1],
  ]
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const d = dot4(at(B, i), at(BStar, j))
      assert(Math.abs(d - (i === j ? 1 : 0)) < 1e-15, `B * (B*)^T failed at (${i},${j})`)
    }
  }

  let minD4Sq = Infinity
  let minD4Count = 0
  for (let a = -2; a <= 2; a++) {
    for (let b = -2; b <= 2; b++) {
      for (let c = -2; c <= 2; c++) {
        for (let d = -2; d <= 2; d++) {
          if (a === 0 && b === 0 && c === 0 && d === 0) continue
          if ((a + b + c + d) % 2 !== 0) continue
          const sq = a * a + b * b + c * c + d * d
          if (sq < minD4Sq) {
            minD4Sq = sq
            minD4Count = 1
          } else if (sq === minD4Sq) {
            minD4Count++
          }
        }
      }
    }
  }
  assert(minD4Sq === 2 && minD4Count === 24, `D_4 minimal norm^2 expected 2 (24 roots), got ${minD4Sq} (${minD4Count})`)

  let minDualSq = Infinity
  let minDualCount = 0
  for (const half of [0, 0.5]) {
    for (let a = -2; a <= 2; a++) {
      for (let b = -2; b <= 2; b++) {
        for (let c = -2; c <= 2; c++) {
          for (let d = -2; d <= 2; d++) {
            const x = a + half
            const y = b + half
            const z = c + half
            const w = d + half
            const sq = x * x + y * y + z * z + w * w
            if (sq < 1e-12) continue
            if (sq < minDualSq - 1e-12) {
              minDualSq = sq
              minDualCount = 1
            } else if (Math.abs(sq - minDualSq) < 1e-12) {
              minDualCount++
            }
          }
        }
      }
    }
  }
  assert(
    Math.abs(minDualSq - 1) < 1e-14 && minDualCount === 24,
    `D_4* minimal norm^2 expected 1 (24 vectors), got ${minDualSq} (${minDualCount})`,
  )

  const deltaD4 = (Math.PI * Math.PI) / 16
  const deltaZ4 = (Math.PI * Math.PI) / 32
  assert(Math.abs(deltaD4 / deltaZ4 - 2) < 1e-15, 'Packing density ratio must equal 2')

  // 1b. Live 4D periodic Kempf-Shannon bandlimited sampling on L = 6 (D_4: 648 samples vs Z^4: 1296)
  const L = 6
  const d4Sites: Vec4[] = []
  for (let x0 = 0; x0 < L; x0++) {
    for (let x1 = 0; x1 < L; x1++) {
      for (let x2 = 0; x2 < L; x2++) {
        for (let x3 = 0; x3 < L; x3++) {
          if ((x0 + x1 + x2 + x3) % 2 === 0) {
            d4Sites.push([x0, x1, x2, x3])
          }
        }
      }
    }
  }
  const nZ4 = L * L * L * L
  const nD4 = d4Sites.length
  assert(nZ4 === 1296 && nD4 === 648 && nZ4 === 2 * nD4, 'Exact 2x D_4 sample compression failed')

  // Enumerate all 648 canonical BZ(D_4^*) modes m in {-2,-1,0,1,2,3}^4 with unique coset representative
  // under m ~ m + (3,3,3,3) (mod 6), selecting minimum Euclidean norm (the exact Voronoi BZ of D_4^*!).
  const bzModes: Vec4[] = []
  const seenCoset = new Set<string>()
  const modL = (v: number): number => ((v % L) + L) % L
  const centered = (v: number): number => {
    const r = modL(v)
    return r > L / 2 ? r - L : r
  }
  for (let m0 = 0; m0 < L; m0++) {
    for (let m1 = 0; m1 < L; m1++) {
      for (let m2 = 0; m2 < L; m2++) {
        for (let m3 = 0; m3 < L; m3++) {
          const keyA = `${m0},${m1},${m2},${m3}`
          const p0 = modL(m0 + L / 2)
          const p1 = modL(m1 + L / 2)
          const p2 = modL(m2 + L / 2)
          const p3 = modL(m3 + L / 2)
          const keyB = `${p0},${p1},${p2},${p3}`
          const canon = keyA < keyB ? keyA : keyB
          if (seenCoset.has(canon)) continue
          seenCoset.add(canon)
          const cA: Vec4 = [centered(m0), centered(m1), centered(m2), centered(m3)]
          const cB: Vec4 = [centered(p0), centered(p1), centered(p2), centered(p3)]
          const chosen = normSq4(cA) <= normSq4(cB) ? cA : cB
          bzModes.push(chosen)
        }
      }
    }
  }
  assert(bzModes.length === nD4, `Expected ${nD4} BZ(D_4^*) modes, got ${bzModes.length}`)

  // Build deterministic 16-mode continuous 4D wave strictly inside the inscribed 4D ball ||k||_2 < pi
  // (i.e. ||m||_2 < L/2 = 3, so ||m||^2 <= 8).
  const activeModeIndices: number[] = []
  const activeAmps: Cplx[] = []
  for (let idx = 0; idx < bzModes.length && activeModeIndices.length < 16; idx++) {
    const m = at(bzModes, idx)
    const sq = normSq4(m)
    if (sq > 0 && sq <= 8) {
      activeModeIndices.push(idx)
      const angle = 0.37 * (activeModeIndices.length) + 0.13 * sq
      const amp = 1 / (1 + 0.25 * sq)
      activeAmps.push({ re: amp * Math.cos(angle), im: amp * Math.sin(angle) })
    }
  }
  assert(activeModeIndices.length === 16, 'Expected 16 active bandlimited modes')

  const twoPiOverL = (2 * Math.PI) / L
  const evalTrueField = (x: Vec4): Cplx => {
    let re = 0
    let im = 0
    for (let j = 0; j < activeModeIndices.length; j++) {
      const m = at(bzModes, at(activeModeIndices, j))
      const c = at(activeAmps, j)
      const ph = twoPiOverL * dot4(m, x)
      const cs = Math.cos(ph)
      const sn = Math.sin(ph)
      re += c.re * cs - c.im * sn
      im += c.re * sn + c.im * cs
    }
    return { re, im }
  }

  // Sample ONLY on the 648 D_4 sites (2x fewer than Z^4's 1296!)
  const samples: Cplx[] = d4Sites.map(evalTrueField)

  // Compute exact D_4 DFT coefficients: c_hat(m) = (1 / nD4) sum_{x in D_4} f(x) e^{-i k_m . x}
  const reconCoeffs: Cplx[] = new Array(bzModes.length)
  let sumSamplesSq = 0
  for (let sIdx = 0; sIdx < samples.length; sIdx++) {
    const v = at(samples, sIdx)
    sumSamplesSq += v.re * v.re + v.im * v.im
  }
  let sumModesSq = 0
  for (let mIdx = 0; mIdx < bzModes.length; mIdx++) {
    const m = at(bzModes, mIdx)
    let re = 0
    let im = 0
    for (let sIdx = 0; sIdx < nD4; sIdx++) {
      const x = at(d4Sites, sIdx)
      const f = at(samples, sIdx)
      const ph = -twoPiOverL * dot4(m, x)
      const cs = Math.cos(ph)
      const sn = Math.sin(ph)
      re += f.re * cs - f.im * sn
      im += f.re * sn + f.im * cs
    }
    const c = { re: re / nD4, im: im / nD4 }
    reconCoeffs[mIdx] = c
    sumModesSq += c.re * c.re + c.im * c.im
  }

  // Verify Parseval unitarity: ||R s||_{L^2(torus)} = sqrt(2) * ||s||_{l^2(D_4)}
  // Here torus volume is L^4 = 2 * nD4, so ||R s||_{L^2}^2 = L^4 * sum |c_hat(m)|^2 = 2 * sum |s(x)|^2!
  const l2NormContinuous = Math.sqrt(nZ4 * sumModesSq)
  const l2NormDiscrete = Math.sqrt(sumSamplesSq)
  const parsevalRatio = l2NormContinuous / l2NormDiscrete
  const parsevalErr = Math.abs(parsevalRatio - Math.SQRT2)
  assert(parsevalErr < 1e-13, `Parseval sqrt(2) ratio error too large: ${parsevalErr}`)

  // Reconstruct continuous field at 200 off-grid non-integer 4D coordinates x in R^4!
  let maxReconErr = 0
  for (let pt = 0; pt < 200; pt++) {
    const x: Vec4 = [
      (0.173 * pt + 0.31) % L,
      (0.289 * pt + 1.47) % L,
      (0.419 * pt + 2.63) % L,
      (0.577 * pt + 3.89) % L,
    ]
    const truth = evalTrueField(x)
    let recRe = 0
    let recIm = 0
    for (let mIdx = 0; mIdx < bzModes.length; mIdx++) {
      const c = at(reconCoeffs, mIdx)
      if (Math.abs(c.re) < 1e-16 && Math.abs(c.im) < 1e-16) continue
      const m = at(bzModes, mIdx)
      const ph = twoPiOverL * dot4(m, x)
      const cs = Math.cos(ph)
      const sn = Math.sin(ph)
      recRe += c.re * cs - c.im * sn
      recIm += c.re * sn + c.im * cs
    }
    const err = Math.hypot(recRe - truth.re, recIm - truth.im)
    if (err > maxReconErr) maxReconErr = err
  }
  assert(maxReconErr < 1e-13, `Off-grid 4D Kempf-Shannon reconstruction error: ${maxReconErr}`)

  // 1c. Live O(a^4) vs O(a^2) rotational aliasing suppression (D_4 vs Z^4 Laplacian symbol)
  // Note: kBody = (1/2, 1/2, 1/2, 1/2) lies in the exact W(F_4) orbit of kAxis = (1, 0, 0, 0),
  // so D_4 agrees identically to ALL orders between kAxis and kBody while Z^4 breaks at O(a^2).
  // Comparing inequivalent orbits kAxis = (1,0,0,0) vs kFace = (1/sqrt(2), 1/sqrt(2), 0, 0)
  // isolates D_4's leading O(a^4) splitting vs Z^4's O(a^2) splitting!
  const kAxis: Vec4 = [1, 0, 0, 0]
  const kBody: Vec4 = [0.5, 0.5, 0.5, 0.5]
  const kFace: Vec4 = [Math.SQRT1_2, Math.SQRT1_2, 0, 0]
  const lapD4 = (a: number, k: Vec4): number => {
    let s = 0
    for (const r of D4_ROOTS_24) {
      s += 1 - Math.cos(a * dot4(r, k))
    }
    return s / (6 * a * a)
  }
  const lapZ4 = (a: number, k: Vec4): number => {
    let s = 0
    for (const e of Z4_NEIGHBORS_8) {
      s += 1 - Math.cos(a * dot4(e, k))
    }
    return s / (a * a)
  }
  const a1 = 0.2
  const a2 = 0.1
  const a3 = 0.05
  const wf4OrbitErr = Math.abs(lapD4(a1, kAxis) - lapD4(a1, kBody))
  assert(wf4OrbitErr < 1e-13, `W(F_4) orbit invariance kAxis vs kBody broken: ${wf4OrbitErr}`)

  const anisoD4_1 = Math.abs(lapD4(a1, kAxis) - lapD4(a1, kFace))
  const anisoD4_2 = Math.abs(lapD4(a2, kAxis) - lapD4(a2, kFace))
  const anisoD4_3 = Math.abs(lapD4(a3, kAxis) - lapD4(a3, kFace))
  const anisoZ4_1 = Math.abs(lapZ4(a1, kAxis) - lapZ4(a1, kFace))
  const anisoZ4_2 = Math.abs(lapZ4(a2, kAxis) - lapZ4(a2, kFace))
  const anisoZ4_3 = Math.abs(lapZ4(a3, kAxis) - lapZ4(a3, kFace))

  const slopeD4 = Math.log2(anisoD4_2 / anisoD4_3)
  const slopeZ4 = Math.log2(anisoZ4_2 / anisoZ4_3)
  const suppressionAt005 = anisoZ4_3 / anisoD4_3
  assert(
    slopeD4 > 3.98 && slopeD4 < 4.02,
    `D_4 anisotropy scaling slope expected ~4.0, got ${slopeD4}`,
  )
  assert(
    slopeZ4 > 1.98 && slopeZ4 < 2.02,
    `Z^4 anisotropy scaling slope expected ~2.0, got ${slopeZ4}`,
  )
  assert(
    anisoD4_1 > 0 && anisoZ4_1 > 0 && suppressionAt005 > 2000,
    `Expected > 2000x D_4 aliasing suppression at a=0.05, got ${suppressionAt005}`,
  )

  return {
    id: 'DCH-G1',
    title: 'D_4 vs Z^4 4D Kempf-Shannon 2x sampling & O(a^4) aliasing suppression',
    passed: true,
    detail: `samples D_4=${nD4} vs Z^4=${nZ4} (2.0x), offGridErr=${maxReconErr.toExponential(2)}, parsevalErr=${parsevalErr.toExponential(2)}, slopes D_4=${slopeD4.toFixed(3)} vs Z^4=${slopeZ4.toFixed(3)} (${suppressionAt005.toFixed(0)}x suppression at a=0.05)`,
    ms: performance.now() - t0,
  }
}

// =================================================================================================
// GATE 2: EXACT CONTINUOUS PSEUDO-DIFFERENTIAL PDE, 1D BARE-U EQUATION, & W(F_4) COIN C_local(M)
// =================================================================================================

function buildSiteLocalCoin24(
  M: number,
  phi9: number,
): { readonly r: Float64Array; readonly i: Float64Array } {
  // Exact W(F_4) 5-projector decomposition on the 24 D_4 roots (order 1,152):
  //   Pi_1 = (1/24) J                             (dim 1, even)
  //   Pi_2 = (1/8)(I + A_0 + P) - Pi_1            (dim 2, even, A_0: r_a . r_b = 0)
  //   Pi_9 = (1/2)(I + P) - Pi_1 - Pi_2           (dim 9, even)
  //   Pi_4 = (1/12)(r_a . r_b)                    (dim 4, odd)
  //   Pi_8 = (1/2)(I - P) - Pi_4                  (dim 8, odd)
  // Set theta_1 = +M, theta_4 = -M, theta_9 = phi9, theta_2 = pi, theta_8 = pi.
  const n = 24
  const Cr = new Float64Array(n * n)
  const Ci = new Float64Array(n * n)
  const e1 = cExpI(M)
  const e4 = cExpI(-M)
  const e9 = cExpI(phi9)
  const e2 = cExpI(Math.PI)
  const e8 = cExpI(Math.PI)

  for (let a = 0; a < n; a++) {
    const ra = at(D4_ROOTS_24, a)
    for (let b = 0; b < n; b++) {
      const rb = at(D4_ROOTS_24, b)
      const d = dot4(ra, rb)
      const isId = a === b ? 1 : 0
      const isAntipodal = d === -2 ? 1 : 0
      const isOrth = d === 0 ? 1 : 0

      const pi1 = 1 / 24
      const pi2 = (isId + isOrth + isAntipodal) / 8 - pi1
      const pi9 = 0.5 * (isId + isAntipodal) - pi1 - pi2
      const pi4 = d / 12
      const pi8 = 0.5 * (isId - isAntipodal) - pi4

      Cr[a * n + b] =
        e1.re * pi1 + e2.re * pi2 + e9.re * pi9 + e4.re * pi4 + e8.re * pi8
      Ci[a * n + b] =
        e1.im * pi1 + e2.im * pi2 + e9.im * pi9 + e4.im * pi4 + e8.im * pi8
    }
  }
  return { r: Cr, i: Ci }
}

function buildWalkBloch24(
  coinR: Float64Array,
  coinI: Float64Array,
  k: Vec4,
  scaleBySqrt2Inv: boolean,
): { readonly r: Float64Array; readonly i: Float64Array } {
  const n = 24
  const Ur = new Float64Array(n * n)
  const Ui = new Float64Array(n * n)
  const fac = scaleBySqrt2Inv ? Math.SQRT1_2 : 1
  for (let a = 0; a < n; a++) {
    const ph = fac * dot4(k, at(D4_ROOTS_24, a))
    const sr = Math.cos(ph)
    const si = Math.sin(ph)
    for (let b = 0; b < n; b++) {
      const cr = atF64(coinR, a * n + b)
      const ci = atF64(coinI, a * n + b)
      Ur[a * n + b] = sr * cr - si * ci
      Ui[a * n + b] = sr * ci + si * cr
    }
  }
  return { r: Ur, i: Ui }
}

function runGate2(): GateRecord {
  const t0 = performance.now()

  // 2a. Exact continuous pseudo-differential PDE vs live 4D 24-port D_4 unitary walk
  const M0 = 0.15
  const coin = buildSiteLocalCoin24(M0, Math.PI)

  // Verify unitarity of C_local(M0)
  let maxCoinUnitErr = 0
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      let sr = 0
      let si = 0
      for (let c = 0; c < 24; c++) {
        const ar = atF64(coin.r, c * 24 + a)
        const ai = -atF64(coin.i, c * 24 + a)
        const br = atF64(coin.r, c * 24 + b)
        const bi = atF64(coin.i, c * 24 + b)
        sr += ar * br - ai * bi
        si += ar * bi + ai * br
      }
      const err = Math.hypot(sr - (a === b ? 1 : 0), si)
      if (err > maxCoinUnitErr) maxCoinUnitErr = err
    }
  }
  assert(maxCoinUnitErr < 1e-14, `C_local unitarity failed: ${maxCoinUnitErr}`)

  // Build 4D periodic D_4 lattice with L = 4 (128 sites x 24 ports = 3,072 amplitudes)
  const L = 4
  const modL = (v: number): number => ((v % L) + L) % L
  const sites: Vec4[] = []
  const siteIdxMap = new Map<string, number>()
  for (let x0 = 0; x0 < L; x0++) {
    for (let x1 = 0; x1 < L; x1++) {
      for (let x2 = 0; x2 < L; x2++) {
        for (let x3 = 0; x3 < L; x3++) {
          if ((x0 + x1 + x2 + x3) % 2 === 0) {
            siteIdxMap.set(`${x0},${x1},${x2},${x3}`, sites.length)
            sites.push([x0, x1, x2, x3])
          }
        }
      }
    }
  }
  const nSites = sites.length
  assert(nSites === 128, `Expected 128 D_4 sites for L=4, got ${nSites}`)

  // Precompute exact 24-port shift table: dst[s * 24 + a] = index of site (x_s - r_a) mod L
  // so (S psi)(x, a) = psi(x - r_a, a) has Fourier symbol e^{-i k . r_a} -> or shift +r_a for e^{+i k . r_a}!
  // Let (S psi)(x, a) = psi(x + r_a, a), whose Fourier symbol on e^{i k . x} is e^{+i k . r_a}!
  const shiftSrc = new Int32Array(nSites * 24)
  for (let s = 0; s < nSites; s++) {
    const x = at(sites, s)
    for (let a = 0; a < 24; a++) {
      const r = at(D4_ROOTS_24, a)
      const nx0 = modL(x[0] + r[0])
      const nx1 = modL(x[1] + r[1])
      const nx2 = modL(x[2] + r[2])
      const nx3 = modL(x[3] + r[3])
      const idx = siteIdxMap.get(`${nx0},${nx1},${nx2},${nx3}`)
      assert(idx !== undefined, 'D_4 shift must stay inside D_4')
      shiftSrc[s * 24 + a] = idx as number
    }
  }

  // Construct 5-mode bandlimited initial state in k-space and synthesize exact real-space psi(x, 0)
  const kModes: readonly Vec4[] = [
    [0, 0, 0, 0],
    [Math.PI / 2, 0, 0, 0],
    [0, Math.PI / 2, Math.PI / 2, 0],
    [Math.PI / 2, -Math.PI / 2, 0, 0],
    [Math.PI / 2, 0, 0, Math.PI / 2],
  ]
  type ModeSpec = {
    readonly k: Vec4
    readonly phases: Float64Array
    readonly Vr: Float64Array
    readonly Vi: Float64Array
    readonly coeffsR: Float64Array
    readonly coeffsI: Float64Array
  }
  const modeSpecs: ModeSpec[] = []
  for (let mIdx = 0; mIdx < kModes.length; mIdx++) {
    const k = at(kModes, mIdx)
    const Uk = buildWalkBloch24(coin.r, coin.i, k, false)
    // U(k) = e^{-i H_eff(k)} => eigenvalues e^{i phase} = e^{-i omega}, so omega = -phase
    const eig = eigenUnitary(24, Uk.r, Uk.i)
    const coeffsR = new Float64Array(24)
    const coeffsI = new Float64Array(24)
    for (let j = 0; j < 24; j++) {
      const th = 0.41 * (mIdx + 1) + 0.19 * (j + 1)
      const amp = 1 / (1 + 0.15 * j + 0.3 * mIdx)
      coeffsR[j] = amp * Math.cos(th)
      coeffsI[j] = amp * Math.sin(th)
    }
    modeSpecs.push({ k, phases: eig.phases, Vr: eig.Vr, Vi: eig.Vi, coeffsR, coeffsI })
  }

  // Evaluate continuous PDE solution psi_cont(x, t) and its exact time derivative d_t psi_cont(x, t)
  // as well as H_eff(-i grad) psi_cont(x, t), verifying i d_t psi = H_eff(-i grad) psi identically.
  const evalContStateAtSite = (
    x: Vec4,
    t: number,
  ): {
    readonly psiR: Float64Array
    readonly psiI: Float64Array
    readonly idtR: Float64Array
    readonly idtI: Float64Array
    readonly heffR: Float64Array
    readonly heffI: Float64Array
  } => {
    const psiR = new Float64Array(24)
    const psiI = new Float64Array(24)
    const idtR = new Float64Array(24)
    const idtI = new Float64Array(24)
    const heffR = new Float64Array(24)
    const heffI = new Float64Array(24)

    for (const ms of modeSpecs) {
      const kx = dot4(ms.k, x)
      for (let j = 0; j < 24; j++) {
        const omega = -atF64(ms.phases, j)
        const totalPh = kx - t * omega
        const er = Math.cos(totalPh)
        const ei = Math.sin(totalPh)
        const cr = atF64(ms.coeffsR, j)
        const ci = atF64(ms.coeffsI, j)
        const ar = cr * er - ci * ei
        const ai = cr * ei + ci * er
        // d/dt (a e^{-i t omega}) = -i omega (a e^{-i t omega}), so i d/dt = omega * (a e^{-i t omega})
        for (let port = 0; port < 24; port++) {
          const vr = atF64(ms.Vr, port * 24 + j)
          const vi = atF64(ms.Vi, port * 24 + j)
          const termR = vr * ar - vi * ai
          const termI = vr * ai + vi * ar
          psiR[port] = atF64(psiR, port) + termR
          psiI[port] = atF64(psiI, port) + termI
          // Analytic i d_t term
          idtR[port] = atF64(idtR, port) + omega * termR
          idtI[port] = atF64(idtI, port) + omega * termI
          // H_eff(k) eigenvalue action term
          heffR[port] = atF64(heffR, port) + omega * termR
          heffI[port] = atF64(heffI, port) + omega * termI
        }
      }
    }
    return { psiR, psiI, idtR, idtI, heffR, heffI }
  }

  // Verify continuous PDE i d_t psi = H_eff(-i grad) psi at fractional t = 2.37 via high-order
  // Richardson finite difference against analytic H_eff action (< 1e-12)
  const testX: Vec4 = [0.73, 1.41, 2.19, 3.05]
  const testT = 2.37
  const hFd = 1e-4
  const st0 = evalContStateAtSite(testX, testT)
  const stP1 = evalContStateAtSite(testX, testT + hFd)
  const stM1 = evalContStateAtSite(testX, testT - hFd)
  const stP2 = evalContStateAtSite(testX, testT + 2 * hFd)
  const stM2 = evalContStateAtSite(testX, testT - 2 * hFd)
  let maxPdeErr = 0
  for (let port = 0; port < 24; port++) {
    // 4th-order central difference for d_t psi
    const dtr =
      (-atF64(stP2.psiR, port) +
        8 * atF64(stP1.psiR, port) -
        8 * atF64(stM1.psiR, port) +
        atF64(stM2.psiR, port)) /
      (12 * hFd)
    const dti =
      (-atF64(stP2.psiI, port) +
        8 * atF64(stP1.psiI, port) -
        8 * atF64(stM1.psiI, port) +
        atF64(stM2.psiI, port)) /
      (12 * hFd)
    // i * (dtr + i dti) = -dti + i dtr
    const err = Math.hypot(
      -dti - atF64(st0.heffR, port),
      dtr - atF64(st0.heffI, port),
    )
    if (err > maxPdeErr) maxPdeErr = err
  }
  assert(maxPdeErr < 1e-11, `Continuous pseudo-differential PDE check failed: ${maxPdeErr}`)

  // Initialize real-space 4D discrete QCA state at t = 0 and step t = 0..10
  let curR = new Float64Array(nSites * 24)
  let curI = new Float64Array(nSites * 24)
  for (let s = 0; s < nSites; s++) {
    const st = evalContStateAtSite(at(sites, s), 0)
    for (let port = 0; port < 24; port++) {
      curR[s * 24 + port] = atF64(st.psiR, port)
      curI[s * 24 + port] = atF64(st.psiI, port)
    }
  }

  let maxLatticeMatchErr = 0
  const nSteps = 10
  for (let step = 1; step <= nSteps; step++) {
    // Step 1: site-local coin C_local(M0)
    const afterCoinR = new Float64Array(nSites * 24)
    const afterCoinI = new Float64Array(nSites * 24)
    for (let s = 0; s < nSites; s++) {
      const off = s * 24
      for (let a = 0; a < 24; a++) {
        let sr = 0
        let si = 0
        for (let b = 0; b < 24; b++) {
          const cr = atF64(coin.r, a * 24 + b)
          const ci = atF64(coin.i, a * 24 + b)
          const pr = atF64(curR, off + b)
          const pi = atF64(curI, off + b)
          sr += cr * pr - ci * pi
          si += cr * pi + ci * pr
        }
        afterCoinR[off + a] = sr
        afterCoinI[off + a] = si
      }
    }
    // Step 2: 24-root shift S (psi_next(x, a) = afterCoin(x + r_a, a))
    const nextR = new Float64Array(nSites * 24)
    const nextI = new Float64Array(nSites * 24)
    for (let s = 0; s < nSites; s++) {
      const off = s * 24
      for (let a = 0; a < 24; a++) {
        const srcSite = shiftSrc[off + a] as number
        nextR[off + a] = atF64(afterCoinR, srcSite * 24 + a)
        nextI[off + a] = atF64(afterCoinI, srcSite * 24 + a)
      }
    }
    curR = nextR
    curI = nextI

    // Compare against exact continuous PDE at EVERY site x in D_4!
    for (let s = 0; s < nSites; s++) {
      const st = evalContStateAtSite(at(sites, s), step)
      const off = s * 24
      for (let port = 0; port < 24; port++) {
        const err = Math.hypot(
          atF64(curR, off + port) - atF64(st.psiR, port),
          atF64(curI, off + port) - atF64(st.psiI, port),
        )
        if (err > maxLatticeMatchErr) maxLatticeMatchErr = err
      }
    }
  }
  assert(
    maxLatticeMatchErr < 1e-13,
    `Discrete 24-port walk vs continuous PDE mismatch: ${maxLatticeMatchErr}`,
  )

  // 2a-ii. Explicit spatial Fourier (-i grad) pseudo-differential operator check on a generic
  // real-space localized 4D 24-port field (forward 4D D_4 DFT -> multiply by 24x24 H_eff(k)
  // and exp(-i t H_eff(k)) -> inverse 4D D_4 DFT) compared directly against 1-beat discrete
  // S C_local evolution and 4th-order time derivative i d_t psi!
  const bzModesL4: Vec4[] = []
  const seenCosetL4 = new Set<string>()
  const twoPiOverL4 = (2 * Math.PI) / L
  const centeredL4 = (v: number): number => {
    const r = modL(v)
    return r > L / 2 ? r - L : r
  }
  for (let m0 = 0; m0 < L; m0++) {
    for (let m1 = 0; m1 < L; m1++) {
      for (let m2 = 0; m2 < L; m2++) {
        for (let m3 = 0; m3 < L; m3++) {
          const keyA = `${m0},${m1},${m2},${m3}`
          const p0 = modL(m0 + L / 2)
          const p1 = modL(m1 + L / 2)
          const p2 = modL(m2 + L / 2)
          const p3 = modL(m3 + L / 2)
          const keyB = `${p0},${p1},${p2},${p3}`
          const canon = keyA < keyB ? keyA : keyB
          if (seenCosetL4.has(canon)) continue
          seenCosetL4.add(canon)
          const cA: Vec4 = [centeredL4(m0), centeredL4(m1), centeredL4(m2), centeredL4(m3)]
          const cB: Vec4 = [centeredL4(p0), centeredL4(p1), centeredL4(p2), centeredL4(p3)]
          const chosen = normSq4(cA) <= normSq4(cB) ? cA : cB
          bzModesL4.push([
            twoPiOverL4 * chosen[0],
            twoPiOverL4 * chosen[1],
            twoPiOverL4 * chosen[2],
            twoPiOverL4 * chosen[3],
          ])
        }
      }
    }
  }
  assert(bzModesL4.length === nSites, `Expected ${nSites} L=4 BZ(D_4^*) modes, got ${bzModesL4.length}`)

  // Build deterministic localized real-space 4D field directly in position space
  const locR = new Float64Array(nSites * 24)
  const locI = new Float64Array(nSites * 24)
  for (let s = 0; s < nSites; s++) {
    const x = at(sites, s)
    const dx0 = centeredL4(x[0])
    const dx1 = centeredL4(x[1])
    const dx2 = centeredL4(x[2])
    const dx3 = centeredL4(x[3])
    const r2 = dx0 * dx0 + dx1 * dx1 + dx2 * dx2 + dx3 * dx3
    const env = Math.exp(-0.5 * r2)
    for (let port = 0; port < 24; port++) {
      const ang = 0.23 * port + 0.17 * dx0 - 0.11 * dx1 + 0.07 * dx2 - 0.05 * dx3
      locR[s * 24 + port] = env * Math.cos(ang)
      locI[s * 24 + port] = env * Math.sin(ang)
    }
  }

  // Forward 4D D_4 spatial DFT: psiHat(k, port) = (1 / nSites) sum_x e^{-i k . x} psi(x, port)
  const hatR = new Float64Array(nSites * 24)
  const hatI = new Float64Array(nSites * 24)
  for (let kIdx = 0; kIdx < nSites; kIdx++) {
    const k = at(bzModesL4, kIdx)
    const kOff = kIdx * 24
    for (let s = 0; s < nSites; s++) {
      const ph = -dot4(k, at(sites, s))
      const cs = Math.cos(ph)
      const sn = Math.sin(ph)
      const sOff = s * 24
      for (let port = 0; port < 24; port++) {
        const pr = atF64(locR, sOff + port)
        const pi = atF64(locI, sOff + port)
        hatR[kOff + port] = atF64(hatR, kOff + port) + (pr * cs - pi * sn)
        hatI[kOff + port] = atF64(hatI, kOff + port) + (pr * sn + pi * cs)
      }
    }
    for (let port = 0; port < 24; port++) {
      hatR[kOff + port] = atF64(hatR, kOff + port) / nSites
      hatI[kOff + port] = atF64(hatI, kOff + port) / nSites
    }
  }

  // Multiply in Fourier space by H_eff(k) and exp(-i t H_eff(k)) for t in {1, +-h, +-2h}
  const hSpatial = 1e-4
  const hActHatR = new Float64Array(nSites * 24)
  const hActHatI = new Float64Array(nSites * 24)
  const beatHatR = new Float64Array(nSites * 24)
  const beatHatI = new Float64Array(nSites * 24)
  const dtHatR = new Float64Array(nSites * 24)
  const dtHatI = new Float64Array(nSites * 24)

  const vTmpR = new Float64Array(24)
  const vTmpI = new Float64Array(24)
  for (let kIdx = 0; kIdx < nSites; kIdx++) {
    const k = at(bzModesL4, kIdx)
    const Uk = buildWalkBloch24(coin.r, coin.i, k, false)
    const eig = eigenUnitary(24, Uk.r, Uk.i)
    const kOff = kIdx * 24
    // Project psiHat(k) into V(k) eigenbasis: c = V^H psiHat(k)
    for (let j = 0; j < 24; j++) {
      let sr = 0
      let si = 0
      for (let port = 0; port < 24; port++) {
        const vr = atF64(eig.Vr, port * 24 + j)
        const vi = -atF64(eig.Vi, port * 24 + j)
        const hr = atF64(hatR, kOff + port)
        const hi = atF64(hatI, kOff + port)
        sr += vr * hr - vi * hi
        si += vr * hi + vi * hr
      }
      vTmpR[j] = sr
      vTmpI[j] = si
    }
    // Reconstruct H_eff(k) psiHat, exp(-i H_eff(k)) psiHat, and 4th-order finite-diff i d_t psiHat
    for (let port = 0; port < 24; port++) {
      let hR = 0
      let hI = 0
      let bR = 0
      let bI = 0
      let p1R = 0
      let p1I = 0
      let m1R = 0
      let m1I = 0
      let p2R = 0
      let p2I = 0
      let m2R = 0
      let m2I = 0
      for (let j = 0; j < 24; j++) {
        const omega = -atF64(eig.phases, j)
        const cr = atF64(vTmpR, j)
        const ci = atF64(vTmpI, j)
        const vr = atF64(eig.Vr, port * 24 + j)
        const vi = atF64(eig.Vi, port * 24 + j)
        const modeR = vr * cr - vi * ci
        const modeI = vr * ci + vi * cr
        hR += omega * modeR
        hI += omega * modeI

        const c1 = Math.cos(-omega)
        const s1 = Math.sin(-omega)
        bR += modeR * c1 - modeI * s1
        bI += modeR * s1 + modeI * c1

        const ch1 = Math.cos(-hSpatial * omega)
        const sh1 = Math.sin(-hSpatial * omega)
        p1R += modeR * ch1 - modeI * sh1
        p1I += modeR * sh1 + modeI * ch1
        m1R += modeR * ch1 + modeI * sh1
        m1I += -modeR * sh1 + modeI * ch1

        const ch2 = Math.cos(-2 * hSpatial * omega)
        const sh2 = Math.sin(-2 * hSpatial * omega)
        p2R += modeR * ch2 - modeI * sh2
        p2I += modeR * sh2 + modeI * ch2
        m2R += modeR * ch2 + modeI * sh2
        m2I += -modeR * sh2 + modeI * ch2
      }
      hActHatR[kOff + port] = hR
      hActHatI[kOff + port] = hI
      beatHatR[kOff + port] = bR
      beatHatI[kOff + port] = bI
      const dtr = (-p2R + 8 * p1R - 8 * m1R + m2R) / (12 * hSpatial)
      const dti = (-p2I + 8 * p1I - 8 * m1I + m2I) / (12 * hSpatial)
      // i * (dtr + i dti) = -dti + i dtr
      dtHatR[kOff + port] = -dti
      dtHatI[kOff + port] = dtr
    }
  }

  // Apply 1 discrete real-space beat S C_local directly to locR/locI
  const locCoinR = new Float64Array(nSites * 24)
  const locCoinI = new Float64Array(nSites * 24)
  for (let s = 0; s < nSites; s++) {
    const off = s * 24
    for (let a = 0; a < 24; a++) {
      let sr = 0
      let si = 0
      for (let b = 0; b < 24; b++) {
        const cr = atF64(coin.r, a * 24 + b)
        const ci = atF64(coin.i, a * 24 + b)
        const pr = atF64(locR, off + b)
        const pi = atF64(locI, off + b)
        sr += cr * pr - ci * pi
        si += cr * pi + ci * pr
      }
      locCoinR[off + a] = sr
      locCoinI[off + a] = si
    }
  }
  const locDiscBeatR = new Float64Array(nSites * 24)
  const locDiscBeatI = new Float64Array(nSites * 24)
  for (let s = 0; s < nSites; s++) {
    const off = s * 24
    for (let a = 0; a < 24; a++) {
      const srcSite = shiftSrc[off + a] as number
      locDiscBeatR[off + a] = atF64(locCoinR, srcSite * 24 + a)
      locDiscBeatI[off + a] = atF64(locCoinI, srcSite * 24 + a)
    }
  }

  // Inverse 4D D_4 spatial DFT back to position space and compare!
  let maxSpatialFftBeatErr = 0
  let maxSpatialFftPdeErr = 0
  for (let s = 0; s < nSites; s++) {
    const x = at(sites, s)
    const sOff = s * 24
    for (let port = 0; port < 24; port++) {
      let beatR = 0
      let beatI = 0
      let heffR = 0
      let heffI = 0
      let idtR = 0
      let idtI = 0
      for (let kIdx = 0; kIdx < nSites; kIdx++) {
        const ph = dot4(at(bzModesL4, kIdx), x)
        const cs = Math.cos(ph)
        const sn = Math.sin(ph)
        const kOff = kIdx * 24 + port
        const br = atF64(beatHatR, kOff)
        const bi = atF64(beatHatI, kOff)
        beatR += br * cs - bi * sn
        beatI += br * sn + bi * cs

        const hr = atF64(hActHatR, kOff)
        const hi = atF64(hActHatI, kOff)
        heffR += hr * cs - hi * sn
        heffI += hr * sn + hi * cs

        const dr = atF64(dtHatR, kOff)
        const di = atF64(dtHatI, kOff)
        idtR += dr * cs - di * sn
        idtI += dr * sn + di * cs
      }
      const bErr = Math.hypot(
        beatR - atF64(locDiscBeatR, sOff + port),
        beatI - atF64(locDiscBeatI, sOff + port),
      )
      if (bErr > maxSpatialFftBeatErr) maxSpatialFftBeatErr = bErr
      const pErr = Math.hypot(idtR - heffR, idtI - heffI)
      if (pErr > maxSpatialFftPdeErr) maxSpatialFftPdeErr = pErr
    }
  }
  assert(
    maxSpatialFftBeatErr < 1e-12,
    `Spatial DFT exp(-i H_eff(-i grad)) vs 1-beat real-space D_4 walk mismatch: ${maxSpatialFftBeatErr}`,
  )
  assert(
    maxSpatialFftPdeErr < 1e-10,
    `Spatial DFT H_eff(-i grad) psi vs i d_t psi mismatch: ${maxSpatialFftPdeErr}`,
  )

  // 2b. Exact 1D bare-U functional wave equation: 2 cos(E - pi/3) = cos(p)
  const omega3 = cExpI((2 * Math.PI) / 3)
  const cKeep = { re: (1 + omega3.re) / 2, im: omega3.im / 2 }
  const cCross = { re: (1 - omega3.re) / 2, im: -omega3.im / 2 }
  let maxBare1DErr = 0
  for (let i = 0; i < 100; i++) {
    const p = -Math.PI + (2 * Math.PI * i) / 100
    const ep = cExpI(p)
    const em = cExpI(-p)
    const Ur = new Float64Array(4)
    const Ui = new Float64Array(4)
    const u00 = cMul(ep, cKeep)
    const u01 = cMul(ep, cCross)
    const u10 = cMul(em, cCross)
    const u11 = cMul(em, cKeep)
    Ur[0] = u00.re
    Ui[0] = u00.im
    Ur[1] = u01.re
    Ui[1] = u01.im
    Ur[2] = u10.re
    Ui[2] = u10.im
    Ur[3] = u11.re
    Ui[3] = u11.im
    const eig = eigenUnitary(2, Ur, Ui)
    for (let j = 0; j < 2; j++) {
      const E = atF64(eig.phases, j)
      const res = Math.abs(2 * Math.cos(E - Math.PI / 3) - Math.cos(p))
      if (res > maxBare1DErr) maxBare1DErr = res
    }
  }
  assert(maxBare1DErr < 1e-13, `1D bare-U dispersion error too large: ${maxBare1DErr}`)

  // 2c. Live O(a^4) continuum Klein-Gordon convergence & magic phase phi_9*(M) on full 24x24 C_local(M)
  const extractScalarBand24 = (M: number, phi9: number, k: Vec4): number => {
    const cMat = buildSiteLocalCoin24(M, phi9)
    const U = buildWalkBloch24(cMat.r, cMat.i, k, true)
    const eig = eigenUnitary(24, U.r, U.i)
    // Pick eigenvalue closest to +M
    let bestE = atF64(eig.phases, 0)
    let bestDist = Infinity
    for (let j = 0; j < 24; j++) {
      const ph = atF64(eig.phases, j)
      const d = Math.abs(ph - M)
      if (d < bestDist) {
        bestDist = d
        bestE = ph
      }
    }
    return bestE
  }

  const mTest = 0.2
  const cotAlphaStar = 1 / Math.tan(mTest) - Math.tan(mTest) / 3 - 1 / mTest
  const alphaStar = Math.atan(1 / cotAlphaStar)
  const phi9Star = mTest - 2 * alphaStar
  const cSqExact = (0.25 * mTest) / Math.tan(mTest)

  // Check isotropy between axis, body-diagonal (exact W(F_4) orbit), and face-diagonal (O(s^6))
  const sTest = 0.04
  const eAxis = extractScalarBand24(mTest, phi9Star, [sTest, 0, 0, 0])
  const eBody = extractScalarBand24(mTest, phi9Star, [sTest / 2, sTest / 2, sTest / 2, sTest / 2])
  const eFace = extractScalarBand24(mTest, phi9Star, [sTest * Math.SQRT1_2, sTest * Math.SQRT1_2, 0, 0])
  const walkAnisoBody = Math.abs(eAxis - eBody)
  const walkAniso = Math.abs(eAxis - eFace)
  assert(walkAnisoBody < 1e-13, `C_local(M) W(F_4) orbit isotropy broken: ${walkAnisoBody}`)
  assert(walkAniso < 1e-10, `C_local(M) O(k^4) face-diagonal isotropy broken: ${walkAniso}`)

  // Verify E(s)^2 - (M^2 + c(M)^2 s^2) scales as O(s^6) at phi_9*(M) (vs O(s^4) at naive phi_9 = -M!)
  const kgDefectMagic1 = Math.abs(
    eAxis * eAxis - (mTest * mTest + cSqExact * sTest * sTest),
  )
  const eAxisHalf = extractScalarBand24(mTest, phi9Star, [sTest / 2, 0, 0, 0])
  const kgDefectMagic2 = Math.abs(
    eAxisHalf * eAxisHalf - (mTest * mTest + cSqExact * (sTest / 2) * (sTest / 2)),
  )
  const magicOrder = Math.log2(kgDefectMagic1 / kgDefectMagic2)

  // Control: naive rank-1 coin phi_9 = -M has O(s^4) defect (order ~4)
  const eNaive1 = extractScalarBand24(mTest, -mTest, [sTest, 0, 0, 0])
  const eNaive2 = extractScalarBand24(mTest, -mTest, [sTest / 2, 0, 0, 0])
  const kgDefectNaive1 = Math.abs(
    eNaive1 * eNaive1 - (mTest * mTest + cSqExact * sTest * sTest),
  )
  const kgDefectNaive2 = Math.abs(
    eNaive2 * eNaive2 - (mTest * mTest + cSqExact * (sTest / 2) * (sTest / 2)),
  )
  const naiveOrder = Math.log2(kgDefectNaive1 / kgDefectNaive2)

  assert(
    magicOrder > 5.8 && magicOrder < 6.2,
    `Magic phase phi_9*(M) expected O(s^6) Klein-Gordon defect, got slope ${magicOrder}`,
  )
  assert(
    naiveOrder > 3.9 && naiveOrder < 4.1,
    `Naive rank-1 coin expected O(s^4) defect, got slope ${naiveOrder}`,
  )
  assert(
    kgDefectMagic1 < kgDefectNaive1 / 1000,
    `Magic phase should beat naive coin by > 1000x at s=0.04`,
  )

  // Also check continuum lattice-spacing scaling M = a * mPhys, s = a * kPhys:
  // (1) Isotropic KG convergence at phi_9 = pi scales cleanly as O(a^2) with ZERO O(a^2) rotational breaking.
  // (2) Rotational splitting |E_axis(a k)^2 - E_face(a k)^2| / a^2 scales strictly as O(a^4) (vs O(a^2) on Z^4).
  // (3) Magic phase phi_9*(a m) eliminates the O(|k|^4) kurtosis defect identically at every finite spacing a!
  const mPhys = 1.0
  const kPhys = 0.5
  const isoErrAtA = (a: number, useMagic: boolean): number => {
    const M = a * mPhys
    const s = a * kPhys
    const phi9 = useMagic
      ? M - 2 * Math.atan(1 / (1 / Math.tan(M) - Math.tan(M) / 3 - 1 / M))
      : Math.PI
    const E = extractScalarBand24(M, phi9, [s, 0, 0, 0])
    const cSq = (0.25 * M) / Math.tan(M)
    return Math.abs((E * E) / (a * a) - (mPhys * mPhys + cSq * kPhys * kPhys))
  }
  const rotErrAtA = (a: number): number => {
    const M = a * mPhys
    const s = a * kPhys
    const eA = extractScalarBand24(M, Math.PI, [s, 0, 0, 0])
    const eF = extractScalarBand24(M, Math.PI, [s * Math.SQRT1_2, s * Math.SQRT1_2, 0, 0])
    return Math.abs(eA * eA - eF * eF) / (a * a)
  }
  const contErrPi1 = isoErrAtA(0.1, false)
  const contErrPi2 = isoErrAtA(0.05, false)
  const contErrMagic2 = isoErrAtA(0.05, true)
  const contSlopePi = Math.log2(contErrPi1 / contErrPi2)
  const rotErr1 = rotErrAtA(0.2)
  const rotErr2 = rotErrAtA(0.1)
  const rotSlope = Math.log2(rotErr1 / rotErr2)
  assert(
    contSlopePi > 1.95 && contSlopePi < 2.05,
    `C_local(a m, pi) isotropic KG convergence expected O(a^2), got slope ${contSlopePi}`,
  )
  assert(
    rotSlope > 3.85 && rotSlope < 4.15,
    `C_local(a m, pi) rotational anisotropy expected O(a^4), got slope ${rotSlope}`,
  )
  assert(
    contErrMagic2 < contErrPi2 / 5,
    `Magic phase phi_9*(a m) should sharply beat phi_9=pi at a=0.05 (${contErrMagic2} vs ${contErrPi2})`,
  )

  return {
    id: 'DCH-G2',
    title: 'Exact continuous pseudo-differential PDE, 1D bare-U wave eq & W(F_4) C_local(M)',
    passed: true,
    detail: `realSpaceMatch=${maxLatticeMatchErr.toExponential(2)}, spatialFftBeat=${maxSpatialFftBeatErr.toExponential(2)}, spatialFftPde=${maxSpatialFftPdeErr.toExponential(2)}, pdeErr=${maxPdeErr.toExponential(2)}, bare1DErr=${maxBare1DErr.toExponential(2)}, walkAniso=${walkAniso.toExponential(2)}, phi9*Slope=O(k^${magicOrder.toFixed(2)}) vs naive O(k^${naiveOrder.toFixed(2)}), rotSlope=O(a^${rotSlope.toFixed(2)}), magicBoost=${(contErrPi2 / contErrMagic2).toFixed(1)}x`,
    ms: performance.now() - t0,
  }
}

// =================================================================================================
// GATE 3: EXACT D4Q24 CHAPMAN-ENSKOG 4TH-RANK TENSOR & LIVE 4D NAVIER-STOKES SHEAR-WAVE DECAY
// =================================================================================================

function runD4Q24ShearWave(
  N: number,
  tau: number,
  kInt: Vec4,
  ePerp: Vec4,
  nSteps: number,
): { readonly nuEff: number; readonly rSquared: number } {
  // Exact 1D-projected 4D D4Q24 BGK Lattice Boltzmann solver:
  // Because the plane wave depends only on integer phase s = (kInt . x) mod N,
  // streaming f_a(x + r_a, t + 1) = f_a^*(x, t) shifts slice s -> (s + kInt . r_a) mod N,
  // bit-for-bit identical to the full N^4 4D D_4 lattice!
  const shifts = new Int32Array(24)
  for (let a = 0; a < 24; a++) {
    shifts[a] = Math.round(dot4(kInt, at(D4_ROOTS_24, a)))
  }
  const modN = (v: number): number => ((v % N) + N) % N
  const kScale = (2 * Math.PI) / N
  const kSq = kScale * kScale * normSq4(kInt)
  const u0 = 1e-4

  let f = new Float64Array(N * 24)
  let fNext = new Float64Array(N * 24)

  // Initialize with exact Chapman-Enskog equilibrium at t = 0
  for (let s = 0; s < N; s++) {
    const amp = u0 * Math.cos(kScale * s)
    const ux = amp * ePerp[0]
    const uy = amp * ePerp[1]
    const uz = amp * ePerp[2]
    const uw = amp * ePerp[3]
    const u2 = ux * ux + uy * uy + uz * uz + uw * uw
    const off = s * 24
    for (let a = 0; a < 24; a++) {
      const r = at(D4_ROOTS_24, a)
      const ru = r[0] * ux + r[1] * uy + r[2] * uz + r[3] * uw
      f[off + a] = (1 / 24) * (1 + 2 * ru + 3 * ru * ru - 1.5 * u2)
    }
  }

  const invTau = 1 / tau
  const times: number[] = []
  const logAmps: number[] = []
  const tStartFit = Math.floor(nSteps / 3)

  for (let step = 0; step < nSteps; step++) {
    // Measure Fourier cosine mode amplitude of u . ePerp
    if (step >= tStartFit) {
      let proj = 0
      for (let s = 0; s < N; s++) {
        const off = s * 24
        let rho = 0
        let j0 = 0
        let j1 = 0
        let j2 = 0
        let j3 = 0
        for (let a = 0; a < 24; a++) {
          const fa = atF64(f, off + a)
          const r = at(D4_ROOTS_24, a)
          rho += fa
          j0 += r[0] * fa
          j1 += r[1] * fa
          j2 += r[2] * fa
          j3 += r[3] * fa
        }
        const uPerp =
          (j0 * ePerp[0] + j1 * ePerp[1] + j2 * ePerp[2] + j3 * ePerp[3]) / rho
        proj += uPerp * Math.cos(kScale * s)
      }
      const modeAmp = (2 * proj) / N
      assert(modeAmp > 0, `Shear wave amplitude went nonpositive at step ${step}`)
      times.push(step)
      logAmps.push(Math.log(modeAmp))
    }

    // BGK Collision + exact 4D D_4 streaming
    for (let s = 0; s < N; s++) {
      const off = s * 24
      let rho = 0
      let j0 = 0
      let j1 = 0
      let j2 = 0
      let j3 = 0
      for (let a = 0; a < 24; a++) {
        const fa = atF64(f, off + a)
        const r = at(D4_ROOTS_24, a)
        rho += fa
        j0 += r[0] * fa
        j1 += r[1] * fa
        j2 += r[2] * fa
        j3 += r[3] * fa
      }
      const ux = j0 / rho
      const uy = j1 / rho
      const uz = j2 / rho
      const uw = j3 / rho
      const u2 = ux * ux + uy * uy + uz * uz + uw * uw

      for (let a = 0; a < 24; a++) {
        const r = at(D4_ROOTS_24, a)
        const ru = r[0] * ux + r[1] * uy + r[2] * uz + r[3] * uw
        const feq = (rho / 24) * (1 + 2 * ru + 3 * ru * ru - 1.5 * u2)
        const fStar = atF64(f, off + a) - invTau * (atF64(f, off + a) - feq)
        const dstS = modN(s + (shifts[a] as number))
        fNext[dstS * 24 + a] = fStar
      }
    }
    const tmp = f
    f = fNext
    fNext = tmp
  }

  // Linear least-squares fit of log(A(t)) = intercept - (nu * kSq) * t
  const nPts = times.length
  let meanT = 0
  let meanY = 0
  for (let i = 0; i < nPts; i++) {
    meanT += at(times, i)
    meanY += at(logAmps, i)
  }
  meanT /= nPts
  meanY /= nPts
  let sTT = 0
  let sTY = 0
  let sYY = 0
  for (let i = 0; i < nPts; i++) {
    const dt = at(times, i) - meanT
    const dy = at(logAmps, i) - meanY
    sTT += dt * dt
    sTY += dt * dy
    sYY += dy * dy
  }
  const slope = sTY / sTT
  const nuEff = -slope / kSq
  const rSquared = (sTY * sTY) / (sTT * sYY)
  return { nuEff, rSquared }
}

function runZ4Q8AxisShearControl(N: number, tau: number, nSteps: number): number {
  // Negative control: 8-neighbor hypercubic Z^4 lattice (D4Q8) on axis shear wave k=(1,0,0,0), e=(0,1,0,0)
  // Because sum e_x^2 e_y^2 = 0 identically on Z^4, axial shear waves do NOT diffuse at all (nu_axis = 0)!
  const modN = (v: number): number => ((v % N) + N) % N
  const kScale = (2 * Math.PI) / N
  const u0 = 1e-4
  let f = new Float64Array(N * 8)
  let fNext = new Float64Array(N * 8)
  for (let s = 0; s < N; s++) {
    const uy = u0 * Math.cos(kScale * s)
    for (let a = 0; a < 8; a++) {
      const e = at(Z4_NEIGHBORS_8, a)
      const eu = e[1] * uy
      f[s * 8 + a] = (1 / 8) * (1 + 4 * eu)
    }
  }
  const invTau = 1 / tau
  const measureAmp = (): number => {
    let proj = 0
    for (let s = 0; s < N; s++) {
      let jy = 0
      for (let a = 0; a < 8; a++) {
        jy += at(Z4_NEIGHBORS_8, a)[1] * atF64(f, s * 8 + a)
      }
      proj += jy * Math.cos(kScale * s)
    }
    return (2 * proj) / N
  }
  const amp0 = measureAmp()
  for (let step = 0; step < nSteps; step++) {
    for (let s = 0; s < N; s++) {
      let rho = 0
      let j0 = 0
      let j1 = 0
      let j2 = 0
      let j3 = 0
      for (let a = 0; a < 8; a++) {
        const fa = atF64(f, s * 8 + a)
        const e = at(Z4_NEIGHBORS_8, a)
        rho += fa
        j0 += e[0] * fa
        j1 += e[1] * fa
        j2 += e[2] * fa
        j3 += e[3] * fa
      }
      for (let a = 0; a < 8; a++) {
        const e = at(Z4_NEIGHBORS_8, a)
        const eu = (e[0] * j0 + e[1] * j1 + e[2] * j2 + e[3] * j3) / rho
        const feq = (rho / 8) * (1 + 4 * eu)
        const fStar = atF64(f, s * 8 + a) - invTau * (atF64(f, s * 8 + a) - feq)
        const dstS = modN(s + e[0])
        fNext[dstS * 8 + a] = fStar
      }
    }
    const tmp = f
    f = fNext
    fNext = tmp
  }
  const ampEnd = measureAmp()
  return ampEnd / amp0
}

function runGate3(): GateRecord {
  const t0 = performance.now()

  // 3a. Exhaustive 4^4 = 256 component 4th-rank isotropic tensor check on D4Q24 vs Z^4 D4Q8
  let maxD4TensorErr = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      for (let k = 0; k < 4; k++) {
        for (let l = 0; l < 4; l++) {
          let sumD4 = 0
          for (const r of D4_ROOTS_24) {
            sumD4 += (r[i] as number) * (r[j] as number) * (r[k] as number) * (r[l] as number)
          }
          const dij = i === j ? 1 : 0
          const dkl = k === l ? 1 : 0
          const dik = i === k ? 1 : 0
          const djl = j === l ? 1 : 0
          const dil = i === l ? 1 : 0
          const djk = j === k ? 1 : 0
          const target = 4 * (dij * dkl + dik * djl + dil * djk)
          const err = Math.abs(sumD4 - target)
          if (err > maxD4TensorErr) maxD4TensorErr = err
        }
      }
    }
  }
  assert(maxD4TensorErr === 0, `D4Q24 4th-rank tensor must have 0 anisotropy, got ${maxD4TensorErr}`)

  let z4_0000 = 0
  let z4_0011 = 0
  for (const e of Z4_NEIGHBORS_8) {
    z4_0000 += e[0] * e[0] * e[0] * e[0]
    z4_0011 += e[0] * e[0] * e[1] * e[1]
  }
  assert(z4_0000 === 2 && z4_0011 === 0, `Z^4 D4Q8 control failed: (${z4_0000}, ${z4_0011})`)

  // 3b. Live 4D Navier-Stokes shear-wave viscosity decay across axis, face-diagonal, and body-diagonal
  // Use N = 512 (small |k| <= 2*(2pi/512) = 0.0245 so O(k^2) Burnett corrections are < 5e-5!)
  const N = 512
  const tau = 1.1
  const nuTheory = (tau - 0.5) / 3
  const nSteps = 60

  const resAxis = runD4Q24ShearWave(N, tau, [1, 0, 0, 0], [0, 1, 0, 0], nSteps)
  const resFace = runD4Q24ShearWave(
    N,
    tau,
    [1, 1, 0, 0],
    [Math.SQRT1_2, -Math.SQRT1_2, 0, 0],
    nSteps,
  )
  const resBody = runD4Q24ShearWave(
    N,
    tau,
    [1, 1, 1, 1],
    [Math.SQRT1_2, -Math.SQRT1_2, 0, 0],
    nSteps,
  )

  const relErrAxis = Math.abs(resAxis.nuEff - nuTheory) / nuTheory
  const relErrFace = Math.abs(resFace.nuEff - nuTheory) / nuTheory
  const relErrBody = Math.abs(resBody.nuEff - nuTheory) / nuTheory
  const maxRelErr = Math.max(relErrAxis, relErrFace, relErrBody)
  const maxAniso =
    Math.max(
      Math.abs(resAxis.nuEff - resFace.nuEff),
      Math.abs(resAxis.nuEff - resBody.nuEff),
      Math.abs(resFace.nuEff - resBody.nuEff),
    ) / nuTheory

  assert(
    maxRelErr < 1e-4,
    `D4Q24 Navier-Stokes shear viscosity relative error exceeded 1e-4: axis=${relErrAxis}, face=${relErrFace}, body=${relErrBody}`,
  )
  assert(
    maxAniso < 1e-4,
    `D4Q24 directional shear viscosity anisotropy exceeded 1e-4: ${maxAniso}`,
  )
  assert(
    resAxis.rSquared > 0.999999 && resFace.rSquared > 0.999999 && resBody.rSquared > 0.999999,
    'Exponential shear decay R^2 must exceed 0.999999',
  )

  // Negative control: Z^4 D4Q8 has ZERO axial shear decay (ampEnd / amp0 === 1.0!)
  const z4DecayRatio = runZ4Q8AxisShearControl(64, tau, 40)
  assert(
    Math.abs(z4DecayRatio - 1) < 1e-12,
    `Z^4 D4Q8 control expected zero axial shear diffusion (ratio 1.0), got ${z4DecayRatio}`,
  )

  return {
    id: 'DCH-G3',
    title: 'D4Q24 isotropic 4th-rank tensor & live 4D Navier-Stokes shear-wave decay',
    passed: true,
    detail: `tensorErr=0/256, nuTheory=${nuTheory.toFixed(6)}, nu(axis/face/body)=${resAxis.nuEff.toFixed(7)}/${resFace.nuEff.toFixed(7)}/${resBody.nuEff.toFixed(7)}, maxRelErr=${maxRelErr.toExponential(2)}, aniso=${maxAniso.toExponential(2)}, Z^4_ratio=${z4DecayRatio.toFixed(6)}`,
    ms: performance.now() - t0,
  }
}

// =================================================================================================
// GATE 4: PALINDROMIC BCH ODD-ORDER CANCELLATION, MULTISCALE COCHAIN TOWER & NYQUIST NO-GO
// =================================================================================================

function runGate4(): GateRecord {
  const t0 = performance.now()

  // 4a. Live palindromic BCH odd-order cancellation vs non-palindromic Lie-Trotter control
  // Construct two deterministic non-commuting 4x4 skew-Hermitian generators X, Y
  const n = 4
  const Xr = new Float64Array(n * n)
  const Xi = new Float64Array(n * n)
  const Yr = new Float64Array(n * n)
  const Yi = new Float64Array(n * n)
  // X = i * H_X, Y = i * H_Y with real symmetric + antisymmetric imaginary entries
  const setSkew = (
    Rr: Float64Array,
    Ri: Float64Array,
    i: number,
    j: number,
    re: number,
    im: number,
  ): void => {
    Rr[i * n + j] = re
    Ri[i * n + j] = im
    Rr[j * n + i] = -re
    Ri[j * n + i] = im
  }
  setSkew(Xr, Xi, 0, 0, 0, 0.7)
  setSkew(Xr, Xi, 1, 1, 0, -0.3)
  setSkew(Xr, Xi, 2, 2, 0, 0.5)
  setSkew(Xr, Xi, 3, 3, 0, -0.9)
  setSkew(Xr, Xi, 0, 1, 0.4, 0.25)
  setSkew(Xr, Xi, 1, 2, -0.35, 0.6)
  setSkew(Xr, Xi, 2, 3, 0.5, -0.2)

  setSkew(Yr, Yi, 0, 0, 0, -0.4)
  setSkew(Yr, Yi, 1, 1, 0, 0.8)
  setSkew(Yr, Yi, 2, 2, 0, -0.2)
  setSkew(Yr, Yi, 3, 3, 0, 0.3)
  setSkew(Yr, Yi, 0, 2, 0.6, 0.15)
  setSkew(Yr, Yi, 1, 3, -0.45, 0.55)
  setSkew(Yr, Yi, 0, 3, 0.25, -0.5)

  const scaleMat = (
    Ar: Float64Array,
    Ai: Float64Array,
    s: number,
  ): { readonly r: Float64Array; readonly i: Float64Array } => {
    const r = new Float64Array(n * n)
    const i = new Float64Array(n * n)
    for (let idx = 0; idx < n * n; idx++) {
      r[idx] = atF64(Ar, idx) * s
      i[idx] = atF64(Ai, idx) * s
    }
    return { r, i }
  }

  const maxDiff = (
    Ar: Float64Array,
    Ai: Float64Array,
    Br: Float64Array,
    Bi: Float64Array,
  ): number => {
    let m = 0
    for (let idx = 0; idx < n * n; idx++) {
      const d = Math.hypot(atF64(Ar, idx) - atF64(Br, idx), atF64(Ai, idx) - atF64(Bi, idx))
      if (d > m) m = d
    }
    return m
  }

  const buildPal = (dt: number) => {
    const sX = scaleMat(Xr, Xi, 0.5 * dt)
    const sY = scaleMat(Yr, Yi, dt)
    const eX = cMatExp(n, sX.r, sX.i)
    const eY = cMatExp(n, sY.r, sY.i)
    const t1 = cMatMul(n, eX.r, eX.i, eY.r, eY.i)
    return cMatMul(n, t1.r, t1.i, eX.r, eX.i)
  }

  const buildTrotter = (dt: number) => {
    const sX = scaleMat(Xr, Xi, dt)
    const sY = scaleMat(Yr, Yi, dt)
    const eX = cMatExp(n, sX.r, sX.i)
    const eY = cMatExp(n, sY.r, sY.i)
    return cMatMul(n, eX.r, eX.i, eY.r, eY.i)
  }

  const buildExact = (dt: number) => {
    const Sr = new Float64Array(n * n)
    const Si = new Float64Array(n * n)
    for (let idx = 0; idx < n * n; idx++) {
      Sr[idx] = dt * (atF64(Xr, idx) + atF64(Yr, idx))
      Si[idx] = dt * (atF64(Xi, idx) + atF64(Yi, idx))
    }
    return cMatExp(n, Sr, Si)
  }

  // Reconstruct effective generator H_eff(dt) = log(U(dt)) / dt via unitary eigendecomposition
  const effGen = (Ur: Float64Array, Ui: Float64Array, dt: number) => {
    const { phases, Vr, Vi } = eigenUnitary(n, Ur, Ui)
    const Gr = new Float64Array(n * n)
    const Gi = new Float64Array(n * n)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        let sr = 0
        let si = 0
        for (let k = 0; k < n; k++) {
          const lam = atF64(phases, k) / dt
          // (i * lam) * V_{ik} * V_{jk}^*
          const vir = atF64(Vr, i * n + k)
          const vii = atF64(Vi, i * n + k)
          const vjr = atF64(Vr, j * n + k)
          const vji = -atF64(Vi, j * n + k)
          const pr = vir * vjr - vii * vji
          const pi = vir * vji + vii * vjr
          sr += -lam * pi
          si += lam * pr
        }
        Gr[i * n + j] = sr
        Gi[i * n + j] = si
      }
    }
    return { r: Gr, i: Gi }
  }

  // Verify U_pal(-dt) * U_pal(dt) == I and H_eff^{pal}(-dt) == H_eff^{pal}(dt) (100% odd cancellation!)
  const dtRev = 0.25
  const uPalPos = buildPal(dtRev)
  const uPalNeg = buildPal(-dtRev)
  const prodRev = cMatMul(n, uPalNeg.r, uPalNeg.i, uPalPos.r, uPalPos.i)
  const idR = new Float64Array(n * n)
  const idI = new Float64Array(n * n)
  for (let i = 0; i < n; i++) idR[i * n + i] = 1
  const palRevErr = maxDiff(prodRev.r, prodRev.i, idR, idI)
  assert(palRevErr < 1e-14, `Palindromic U(-dt) U(dt) != I: ${palRevErr}`)

  const gPalPos = effGen(uPalPos.r, uPalPos.i, dtRev)
  const gPalNeg = effGen(uPalNeg.r, uPalNeg.i, -dtRev)
  const oddCancelErr = maxDiff(gPalPos.r, gPalPos.i, gPalNeg.r, gPalNeg.i)
  assert(oddCancelErr < 1e-13, `Palindromic odd-order cancellation failed: ${oddCancelErr}`)

  // Compare error scaling O(dt^2) vs O(dt) on generator defect (i.e. O(dt^3) vs O(dt^2) per step)
  const dtA = 0.1
  const dtB = 0.05
  const uExA = buildExact(dtA)
  const uExB = buildExact(dtB)
  const uPalA = buildPal(dtA)
  const uPalB = buildPal(dtB)
  const uLtA = buildTrotter(dtA)
  const uLtB = buildTrotter(dtB)
  const palStepErrA = maxDiff(uPalA.r, uPalA.i, uExA.r, uExA.i) / dtA
  const palStepErrB = maxDiff(uPalB.r, uPalB.i, uExB.r, uExB.i) / dtB
  const ltStepErrA = maxDiff(uLtA.r, uLtA.i, uExA.r, uExA.i) / dtA
  const ltStepErrB = maxDiff(uLtB.r, uLtB.i, uExB.r, uExB.i) / dtB
  const palSlope = Math.log2(palStepErrA / palStepErrB)
  const ltSlope = Math.log2(ltStepErrA / ltStepErrB)
  assert(palSlope > 1.98 && palSlope < 2.02, `Palindromic BCH slope expected ~2.0, got ${palSlope}`)
  assert(ltSlope > 0.98 && ltSlope < 1.02, `Lie-Trotter slope expected ~1.0, got ${ltSlope}`)

  // 4b. Exact 4D D_4 discrete de Rham cochain d_1 d_0 = 0 + 16-coset Voronoi partition + L = 2^k tower
  const findPosRoot = (v: Vec4): { readonly idx: number; readonly sign: 1 | -1 } => {
    for (let a = 0; a < 12; a++) {
      const r = at(D4_POS_ROOTS_12, a)
      if (r[0] === v[0] && r[1] === v[1] && r[2] === v[2] && r[3] === v[3]) {
        return { idx: a, sign: 1 }
      }
      if (r[0] === -v[0] && r[1] === -v[1] && r[2] === -v[2] && r[3] === -v[3]) {
        return { idx: a, sign: -1 }
      }
    }
    throw new Error('Vector is not a D_4 root')
  }
  type Tri = { readonly a: number; readonly b: number; readonly c: number; readonly sign: 1 | -1 }
  const tris32: Tri[] = []
  for (let a = 0; a < 12; a++) {
    for (let b = a + 1; b < 12; b++) {
      const ra = at(D4_POS_ROOTS_12, a)
      const rb = at(D4_POS_ROOTS_12, b)
      if (dot4(ra, rb) === 1) {
        const diff: Vec4 = [rb[0] - ra[0], rb[1] - ra[1], rb[2] - ra[2], rb[3] - ra[3]]
        const rc = findPosRoot(diff)
        tris32.push({ a, b, c: rc.idx, sign: rc.sign })
      }
    }
  }
  assert(tris32.length === 32, `Expected 32 oriented D_4 triangles, got ${tris32.length}`)

  const q0Sym = (p: Vec4): number => {
    let s = 1
    for (const r of D4_ROOTS_24) s += 0.5 * Math.cos(dot4(p, r))
    for (const v of D4_SHELL2_24) s += 0.125 * Math.cos(dot4(p, v))
    return s / 16
  }

  // Verify exact 16-coset partition of unity
  let maxCosetErr = 0
  for (let s = 0; s < 16; s++) {
    const b0 = (s & 1) !== 0 ? Math.PI : 0
    const b1 = (s & 2) !== 0 ? Math.PI : 0
    const b2 = (s & 4) !== 0 ? Math.PI : 0
    const b3 = (s & 8) !== 0 ? Math.PI : 0
    const p0 = 0.5 * (b0 + b1)
    const p1 = 0.5 * (b0 - b1)
    const p2 = p1 - b2
    const p3 = p2 - b3
    const val = q0Sym([p0, p1, p2, p3])
    const err = Math.abs(val - (s === 0 ? 1 : 0))
    if (err > maxCosetErr) maxCosetErr = err
  }
  assert(maxCosetErr < 1e-14, `16-coset Voronoi partition-of-unity error: ${maxCosetErr}`)

  // Verify d_1 d_0 = 0 and multiscale L = 2^k cochain tower (k = 1..4) across 64 deterministic momenta
  let maxD1D0Err = 0
  let maxTowerErr = 0
  for (let idx = 0; idx < 64; idx++) {
    const p: Vec4 = [
      0.13 * idx - 1.7,
      0.29 * idx - 0.9,
      -0.19 * idx + 1.1,
      0.37 * idx - 2.3,
    ]
    const d0: Cplx[] = D4_POS_ROOTS_12.map((r) => cSub(cExpI(dot4(p, r)), { re: 1, im: 0 }))
    for (const tri of tris32) {
      const termA = at(d0, tri.a)
      const termB = at(d0, tri.b)
      const termC = at(d0, tri.c)
      const phase = cExpI(dot4(p, at(D4_POS_ROOTS_12, tri.sign === 1 ? tri.a : tri.b)))
      const cTerm = cMul(phase, termC)
      const res =
        tri.sign === 1
          ? cAdd(cSub(termA, termB), cTerm)
          : cSub(cSub(termA, termB), cTerm)
      const err = cAbs(res)
      if (err > maxD1D0Err) maxD1D0Err = err
    }

    // Multiscale tower k = 1..4: (prod_{j=0}^{k-1} Q1(2^j p)) d0(p) == (1/2^k) d0(2^k p) (prod q0(2^j p))
    for (let a = 0; a < 12; a++) {
      const ra = at(D4_POS_ROOTS_12, a)
      let prodQ1: Cplx = { re: 1, im: 0 }
      let prodQ0 = 1
      for (let k = 1; k <= 4; k++) {
        const scale = Math.pow(2, k - 1)
        const pk: Vec4 = [scale * p[0], scale * p[1], scale * p[2], scale * p[3]]
        const q0v = q0Sym(pk)
        const edgeAvg = cMul({ re: 0.5 * q0v, im: 0 }, cAdd({ re: 1, im: 0 }, cExpI(dot4(pk, ra))))
        prodQ1 = cMul(prodQ1, edgeAvg)
        prodQ0 *= q0v

        const scale2 = Math.pow(2, k)
        const p2k: Vec4 = [scale2 * p[0], scale2 * p[1], scale2 * p[2], scale2 * p[3]]
        const d0Coarse = cSub(cExpI(dot4(p2k, ra)), { re: 1, im: 0 })
        const lhs = cMul(prodQ1, at(d0, a))
        const rhs = cMul({ re: prodQ0 / scale2, im: 0 }, d0Coarse)
        const err = cAbs(cSub(lhs, rhs))
        if (err > maxTowerErr) maxTowerErr = err
      }
    }
  }
  assert(maxD1D0Err < 1e-14, `Discrete de Rham d_1 d_0 != 0: ${maxD1D0Err}`)
  assert(maxTowerErr < 1e-14, `Multiscale cochain tower error: ${maxTowerErr}`)

  // 4c. Live Nyquist bandwidth-doubling foldover aliasing witness on phi^2
  const K = Math.PI
  const k1 = 0.75 * K
  const kSum = 1.5 * K
  const kAlias = -0.5 * K
  let maxSampleAliasErr = 0
  for (let nInt = -32; nInt <= 32; nInt++) {
    const x = (nInt * Math.PI) / K
    const f = cExpI(k1 * x)
    const fSq = cMul(f, f)
    const gAlias = cExpI(kAlias * x)
    const err = cAbs(cSub(fSq, gAlias))
    if (err > maxSampleAliasErr) maxSampleAliasErr = err
  }
  assert(
    maxSampleAliasErr < 1e-13,
    `Nyquist sample-grid foldover mismatch: ${maxSampleAliasErr}`,
  )
  const xMid = Math.PI / (2 * K)
  const trueMid = cExpI(kSum * xMid)
  const aliasedMid = cExpI(kAlias * xMid)
  const midpointDiscrepancy = cAbs(cSub(trueMid, aliasedMid))
  const phaseFlipRatio = cDiv(trueMid, aliasedMid)
  assert(
    Math.abs(midpointDiscrepancy - 2) < 1e-14 &&
      Math.abs(phaseFlipRatio.re + 1) < 1e-14 &&
      Math.abs(phaseFlipRatio.im) < 1e-14,
    `Expected exact -1 phase flip (discrepancy 2.0) at Nyquist midpoint, got ${midpointDiscrepancy}`,
  )

  return {
    id: 'DCH-G4',
    title: 'Palindromic BCH O(dt^2), multiscale D_4 cochain tower & Nyquist foldover witness',
    passed: true,
    detail: `palRevErr=${palRevErr.toExponential(2)}, oddCancel=${oddCancelErr.toExponential(2)}, slopes pal=${palSlope.toFixed(3)} vs LT=${ltSlope.toFixed(3)}, d1d0=${maxD1D0Err.toExponential(2)}, coset16=${maxCosetErr.toExponential(2)}, tower4=${maxTowerErr.toExponential(2)}, nyquistMidDiff=${midpointDiscrepancy.toFixed(12)}`,
    ms: performance.now() - t0,
  }
}

// =================================================================================================
// GATE 5: LEAN 4.35.0 STATIC PROOF AUDIT, HYGIENE & RESOURCE BUDGETS
// =================================================================================================

function stripLeanCommentsAndStrings(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inString = false
  while (i < src.length) {
    const ch = src[i] ?? ''
    const next = src[i + 1] ?? ''
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
      } else if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
      } else {
        if (ch === '\n') out += '\n'
        i++
      }
    } else if (inString) {
      if (ch === '\\') {
        i += 2
      } else if (ch === '"') {
        inString = false
        i++
      } else {
        i++
      }
    } else {
      if (ch === '/' && next === '-') {
        blockDepth = 1
        i += 2
      } else if (ch === '-' && next === '-') {
        while (i < src.length && src[i] !== '\n') i++
      } else if (ch === '"') {
        inString = true
        i++
      } else {
        out += ch
        i++
      }
    }
  }
  return out
}

function runGate5(): GateRecord {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module at ${LEAN_MODULE_PATH}`)
  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const verifierSrc = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')
  const codeOnly = stripLeanCommentsAndStrings(leanSrc)

  assert(/^module\b/m.test(codeOnly), 'Lean module must start with `module` header')
  assert(leanSrc.includes('@[expose] public section'), 'Missing `@[expose] public section`')
  assert(leanSrc.includes('public import Vibe.Base.D4Roots'), 'Must actively import Vibe.Base.D4Roots')
  assert(
    leanSrc.includes('public import Vibe.Base.RealAnalysis'),
    'Must actively import Vibe.Base.RealAnalysis',
  )

  const requiredTheorems = [
    'thm_dch_d4_kempf_shannon_2x_sampling',
    'thm_dch_exact_continuous_pde_representations',
    'thm_dch_d4q24_isotropic_navier_stokes',
    'thm_dch_palindromic_bch_and_cochain_tower',
    'thm_dch_nyquist_bandwidth_doubling_nogo',
  ]
  for (const thm of requiredTheorems) {
    assert(
      new RegExp(`\\btheorem\\s+${thm}\\b`).test(codeOnly),
      `Missing headline theorem ${thm} in Lean module`,
    )
  }

  // Zero forbidden proof shortcuts
  const forbiddenLean = [/\bsorry\b/, /\badmit\b/, /\baxiom\b/, /\bnative_decide\b/, /\bopen\s+Classical\b/]
  for (const rx of forbiddenLean) {
    assert(!rx.test(codeOnly), `Forbidden Lean construct matched: ${rx}`)
  }

  // Zero PRNG calls in verifier, zero private monorepo paths or temporary prefixes
  assert(!/\bMath\.random\b/.test(verifierSrc), 'Verifier must be strictly deterministic (zero PRNG)')
  const forbiddenHygiene = [
    new RegExp('note/' + 'project/'),
    new RegExp('front' + 'ier\\d+', 'i'),
    new RegExp('pha' + 'se\\s*\\d+', 'i'),
    new RegExp('MacBook' + '-Pro', 'i'),
    /\u2014/,
  ]
  for (const rx of forbiddenHygiene) {
    assert(!rx.test(leanSrc), `Hygiene violation in Lean module: ${rx}`)
    assert(!rx.test(verifierSrc), `Hygiene violation in TS verifier: ${rx}`)
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time exceeded budget: ${wallMs.toFixed(1)} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS exceeded budget: ${(rssBytes / (1024 * 1024)).toFixed(1)} MB`)

  return {
    id: 'DCH-G5',
    title: 'Lean 4.35.0 static proof integrity, determinism, hygiene & resource budgets',
    passed: true,
    detail: `theorems=${requiredTheorems.length}/5, forbidden=0, wall=${wallMs.toFixed(1)}ms, rss=${(rssBytes / (1024 * 1024)).toFixed(1)}MB`,
    ms: performance.now() - t0,
  }
}

function main(): void {
  const gates: GateRecord[] = [
    runGate1(),
    runGate2(),
    runGate3(),
    runGate4(),
    runGate5(),
  ]
  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  for (const g of gates) {
    console.log(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.id} (${g.ms.toFixed(1)} ms) - ${g.title}`)
    console.log(`       ${g.detail}`)
  }
  const metrics = {
    suite: 'discrete-to-continuous-homomorphism',
    gates_passed: gates.filter((g) => g.passed).length,
    gates_total: gates.length,
    all_passed: gates.every((g) => g.passed),
    wall_ms: Number(totalMs.toFixed(2)),
    rss_mb: Number(rssMb.toFixed(2)),
  }
  console.log(`${METRICS_PREFIX}${JSON.stringify(metrics)}`)
  assert(metrics.all_passed, 'Not all gates passed')
}

main()
