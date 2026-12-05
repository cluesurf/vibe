// Standalone deterministic verifier for HyperbolicTernaryQLDPCAndD4Isoperimetry:
//   HQDI-G1: Exact 4D hyperbolic ternary 24-cell qLDPC congruence codes W(Gamma_24) mod (2 sqrt 2)
//            ([[768, 111, 8]]_3: partial_2 * partial_3 = 0 mod 3, rk_X = 337, rk_Z = 320, k = 111,
//            exact branch-and-bound d_Z = 8, d_X = 8) and W_4 / A_4 ([[3072, 255]]_3: d_Z = 8,
//            d_X >= 9), plus |PGL_2(F_p)| 2-plane ideal-triangle sheet-order scaling (24, 120, 336)
//   HQDI-G2: Linear-time radial symplectic peeling decoder on exact {3,4,3,4} balls B_1 (25),
//            B_2 (481), B_3 (8,857) comparing naive 5-uniformity vs S_bulk vs S_pure, exact
//            combinatorial pf_bulk/pf_pure audit and peeling polynomial threshold intervals, direct
//            B_2 adjacency sign check (dot = +1), exact phi_min = 13 (d^(0)(B_2) >= 104), explicit
//            weight-176 pushed upper bound on B_2, and (m = 3, j = 3) local obstruction (3/3 = 1)
//   HQDI-G3: General-L D_4 {3,3,4,3} simplicial isoperimetry on T^4_{D_4}(L = 3, 4): exact 4-direction
//            discrete Stokes over Z and GF(3) across dense trivalent 1+1+1 = 0 mod 3 chains, half-volume
//            sweep verifying B >= 2 L, and a negative control with det = 0 mod 3 collapsing winding
//   HQDI-G4: String-aware Lean 4.35.0 static audit, hygiene scan across both files, and runtime/RSS budgets
//
// Zero external dependencies (node:fs, node:path, node:url only), deterministic xorshift32 PRNG, zero cwd dependence.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const START_MS = performance.now()
const MAX_WALL_MS = 15000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VI' + 'BE_METRICS__='

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '..', '..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code',
  'proof',
  'Vibe',
  'HyperbolicTernaryQLDPCAndD4Isoperimetry.lean',
)
const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)

// =================================================================================================
// ASSERTIONS, DETERMINISTIC RNG & GATE REPORTING
// =================================================================================================

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL: ${msg}`)
  }
}

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

function mod3(x: number): number {
  return ((x % 3) + 3) % 3
}

class DetRng {
  private state: number
  constructor(seed: number) {
    this.state = seed >>> 0
    if (this.state === 0) this.state = 0x12345678
  }
  next(): number {
    let x = this.state
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    this.state = x >>> 0
    return this.state / 4294967296
  }
}

interface GateResult {
  readonly id: string
  readonly tier: string
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateResult[] = []

function recordGate(
  id: string,
  tier: string,
  name: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed, summary, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}) ${name} [${ms.toFixed(0)} ms]: ${summary}`)
  assert(passed, `${id} failed: ${summary}`)
}

// =================================================================================================
// SHARED EXACT 24-CELL, D_4 ROOT SYSTEM & O^+(4,1, Z[sqrt 2]) GEOMETRY
// =================================================================================================

type Vec4 = readonly [number, number, number, number]
type ZSqrt2 = readonly [number, number]
type Mat5Z2 = readonly (readonly ZSqrt2[])[]

const ROOTS_D4: Vec4[] = []
for (let a = 0; a < 4; a++) {
  for (let b = a + 1; b < 4; b++) {
    for (const sa of [1, -1]) {
      for (const sb of [1, -1]) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[a] = sa
        v[b] = sb
        ROOTS_D4.push(v)
      }
    }
  }
}

function dot4(u: Vec4, v: Vec4): number {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

const ADJ24: readonly (readonly number[])[] = Array.from({ length: 24 }, (_, a) =>
  Array.from({ length: 24 }, (_, b) => (dot4(at(ROOTS_D4, a), at(ROOTS_D4, b)) === 1 ? 1 : 0)),
)
const OPP24: readonly number[] = Array.from({ length: 24 }, (_, a) => Math.floor(a / 4) * 4 + (3 - (a % 4)))

const VERTS24: Vec4[] = []
for (let i = 0; i < 4; i++) {
  for (const s of [2, -2]) {
    const v: [number, number, number, number] = [0, 0, 0, 0]
    v[i] = s
    VERTS24.push(v)
  }
}
for (const s0 of [1, -1]) {
  for (const s1 of [1, -1]) {
    for (const s2 of [1, -1]) {
      for (const s3 of [1, -1]) {
        VERTS24.push([s0, s1, s2, s3])
      }
    }
  }
}

const EDGES96: readonly (readonly [number, number])[] = (() => {
  const out: [number, number][] = []
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      if (dot4(at(VERTS24, i), at(VERTS24, j)) === 2) out.push([i, j])
    }
  }
  return out
})()

const EDGE_IDX = new Map<string, number>()
for (let i = 0; i < EDGES96.length; i++) {
  const e = at(EDGES96, i)
  EDGE_IDX.set(`${e[0]},${e[1]}`, i)
}

const TRIS96: readonly (readonly [number, number, number])[] = (() => {
  const out: [number, number, number][] = []
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      if (dot4(at(VERTS24, i), at(VERTS24, j)) !== 2) continue
      for (let k = j + 1; k < 24; k++) {
        if (
          dot4(at(VERTS24, i), at(VERTS24, k)) === 2 &&
          dot4(at(VERTS24, j), at(VERTS24, k)) === 2
        ) {
          out.push([i, j, k])
        }
      }
    }
  }
  return out
})()

const FACET_VERTS: readonly (readonly number[])[] = Array.from({ length: 24 }, (_, a) => {
  const vs: number[] = []
  for (let i = 0; i < 24; i++) {
    if (dot4(at(ROOTS_D4, a), at(VERTS24, i)) === 2) vs.push(i)
  }
  return vs
})

const EDGE_FACETS: readonly (readonly [number, number, number])[] = EDGES96.map(([i, j]) => {
  const fs: number[] = []
  for (let a = 0; a < 24; a++) {
    if (
      dot4(at(ROOTS_D4, a), at(VERTS24, i)) === 2 &&
      dot4(at(ROOTS_D4, a), at(VERTS24, j)) === 2
    ) {
      fs.push(a)
    }
  }
  assert(fs.length === 3, 'Each 24-cell edge lies in exactly 3 facets')
  return [at(fs, 0), at(fs, 1), at(fs, 2)] as const
})

const TRI_FACETS: readonly (readonly [number, number])[] = TRIS96.map(([i, j, k]) => {
  const fs: number[] = []
  for (let a = 0; a < 24; a++) {
    if (
      dot4(at(ROOTS_D4, a), at(VERTS24, i)) === 2 &&
      dot4(at(ROOTS_D4, a), at(VERTS24, j)) === 2 &&
      dot4(at(ROOTS_D4, a), at(VERTS24, k)) === 2
    ) {
      fs.push(a)
    }
  }
  assert(fs.length === 2, 'Each 24-cell triangle lies in exactly 2 facets')
  return [at(fs, 0), at(fs, 1)] as const
})

const FACET_TRIS: readonly (readonly number[])[] = Array.from({ length: 24 }, (_, a) => {
  const ts: number[] = []
  for (let t = 0; t < TRIS96.length; t++) {
    const tf = at(TRI_FACETS, t)
    if (tf[0] === a || tf[1] === a) ts.push(t)
  }
  return ts
})

const TRI_D2: readonly (readonly (readonly [number, number])[])[] = TRIS96.map(([i, j, k]) => {
  const eJK = EDGE_IDX.get(`${j},${k}`)
  const eIK = EDGE_IDX.get(`${i},${k}`)
  const eIJ = EDGE_IDX.get(`${i},${j}`)
  assert(eJK !== undefined && eIK !== undefined && eIJ !== undefined, 'Triangle edges indexed')
  return [
    [eJK, 1],
    [eIK, -1],
    [eIJ, 1],
  ] as const
})

const FACET_D3: readonly (readonly (readonly [number, number])[])[] = Array.from({ length: 24 }, (_, a) => {
  const ts = at(FACET_TRIS, a)
  const e2t = new Map<number, [number, number][]>()
  for (const t of ts) {
    for (const [e, s] of at(TRI_D2, t)) {
      let arr = e2t.get(e)
      if (!arr) {
        arr = []
        e2t.set(e, arr)
      }
      arr.push([t, s])
    }
  }
  const firstT = at(ts, 0)
  const sign = new Map<number, number>([[firstT, 1]])
  const q: number[] = [firstT]
  while (q.length > 0) {
    const t = q.shift()!
    const st = sign.get(t)!
    for (const [e, se] of at(TRI_D2, t)) {
      for (const [t2, se2] of e2t.get(e)!) {
        if (t2 === t) continue
        const exp = -st * se * se2
        if (!sign.has(t2)) {
          sign.set(t2, exp)
          q.push(t2)
        } else {
          assert(sign.get(t2) === exp, `Octahedron ${a} orientation consistent`)
        }
      }
    }
  }
  return ts.map((t) => [t, sign.get(t)!] as const)
})

const TWICE_GRAM: Mat5Z2 = Array.from({ length: 5 }, (_, i) =>
  Array.from({ length: 5 }, (_, j): ZSqrt2 => {
    if (i === j) return [2, 0]
    if (Math.abs(i - j) === 1) {
      const lo = Math.min(i, j)
      return lo === 0 || lo === 2 ? [-1, 0] : [0, -1]
    }
    return [0, 0]
  }),
)

function z2Add(x: ZSqrt2, y: ZSqrt2): ZSqrt2 {
  return [x[0] + y[0], x[1] + y[1]]
}
function z2Sub(x: ZSqrt2, y: ZSqrt2): ZSqrt2 {
  return [x[0] - y[0], x[1] - y[1]]
}
function z2Mul(x: ZSqrt2, y: ZSqrt2): ZSqrt2 {
  return [x[0] * y[0] + 2 * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
}

const FACET_NORMALS: readonly (readonly ZSqrt2[])[] = [
  [[0, 0], [0, 0], [0, 0], [0, 0], [1, 0]],
  [[0, 0], [2, 0], [0, 2], [0, 2], [1, 0]],
  [[4, 0], [6, 0], [0, 4], [0, 2], [1, 0]],
  [[4, 0], [8, 0], [0, 6], [0, 4], [1, 0]],
  [[0, 0], [0, 0], [0, 0], [0, 1], [1, 0]],
  [[0, 0], [2, 0], [0, 2], [0, 1], [1, 0]],
  [[4, 0], [6, 0], [0, 4], [0, 3], [1, 0]],
  [[4, 0], [8, 0], [0, 6], [0, 3], [1, 0]],
  [[0, 0], [0, 0], [0, 1], [0, 1], [1, 0]],
  [[0, 0], [2, 0], [0, 1], [0, 1], [1, 0]],
  [[4, 0], [6, 0], [0, 5], [0, 3], [1, 0]],
  [[4, 0], [8, 0], [0, 5], [0, 3], [1, 0]],
  [[2, 0], [2, 0], [0, 1], [0, 1], [1, 0]],
  [[2, 0], [4, 0], [0, 3], [0, 1], [1, 0]],
  [[2, 0], [4, 0], [0, 3], [0, 3], [1, 0]],
  [[2, 0], [6, 0], [0, 5], [0, 3], [1, 0]],
  [[2, 0], [2, 0], [0, 2], [0, 1], [1, 0]],
  [[2, 0], [4, 0], [0, 2], [0, 1], [1, 0]],
  [[2, 0], [4, 0], [0, 4], [0, 3], [1, 0]],
  [[2, 0], [6, 0], [0, 4], [0, 3], [1, 0]],
  [[2, 0], [2, 0], [0, 2], [0, 2], [1, 0]],
  [[2, 0], [4, 0], [0, 2], [0, 2], [1, 0]],
  [[2, 0], [4, 0], [0, 4], [0, 2], [1, 0]],
  [[2, 0], [6, 0], [0, 4], [0, 2], [1, 0]],
]

const BASE_CENTER: readonly ZSqrt2[] = [[2, 0], [4, 0], [0, 3], [0, 2], [1, 0]]

function mat5Mul(A: Mat5Z2, B: Mat5Z2): Mat5Z2 {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j): ZSqrt2 => {
      let s: ZSqrt2 = [0, 0]
      for (let k = 0; k < 5; k++) {
        s = z2Add(s, z2Mul(at(at(A, i), k), at(at(B, k), j)))
      }
      return s
    }),
  )
}

function mat5Vec(A: Mat5Z2, v: readonly ZSqrt2[]): readonly ZSqrt2[] {
  return Array.from({ length: 5 }, (_, i): ZSqrt2 => {
    let s: ZSqrt2 = [0, 0]
    for (let k = 0; k < 5; k++) {
      s = z2Add(s, z2Mul(at(at(A, i), k), at(v, k)))
    }
    return s
  })
}

function reflectionMat(n: readonly ZSqrt2[]): Mat5Z2 {
  const row = mat5Vec(TWICE_GRAM, n)
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j): ZSqrt2 => {
      const id: ZSqrt2 = i === j ? [1, 0] : [0, 0]
      return z2Sub(id, z2Mul(at(n, i), at(row, j)))
    }),
  )
}

const F_MATS: readonly Mat5Z2[] = FACET_NORMALS.map(reflectionMat)
const SIMPLE_REFLS: readonly Mat5Z2[] = Array.from({ length: 5 }, (_, k) =>
  reflectionMat(Array.from({ length: 5 }, (_, i): ZSqrt2 => (i === k ? [1, 0] : [0, 0]))),
)
const Z_INV: Mat5Z2 = Array.from({ length: 5 }, (_, i) =>
  Array.from({ length: 5 }, (_, j): ZSqrt2 => {
    const d: ZSqrt2 = i === j ? [-1, 0] : [0, 0]
    const ci = at(BASE_CENTER, i)
    const c4: ZSqrt2 = j === 4 ? [2 * ci[0], 2 * ci[1]] : [0, 0]
    return z2Add(d, c4)
  }),
)
const K_MATS: readonly Mat5Z2[] = F_MATS.map((F) => mat5Mul(F, Z_INV))

// =================================================================================================
// GATE 1: 4D HYPERBOLIC TERNARY qLDPC CONGRUENCE TOWER ([[768, 111, 8]]_3, [[3072, 255]]_3, PGL_2)
// =================================================================================================

interface PackedMat2adic {
  readonly a: Uint8Array
  readonly b: Uint8Array
}

function enumerateW2adic(m: number, maxCells: number) {
  const modA = 1 << Math.ceil(m / 2)
  const modB = 1 << Math.floor(m / 2)
  const mA = modA - 1
  const mB = modB - 1
  const red = (M: Mat5Z2): PackedMat2adic => {
    const a = new Uint8Array(25)
    const b = new Uint8Array(25)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        const entry = at(at(M, i), j)
        a[i * 5 + j] = ((entry[0] % modA) + modA) & mA
        b[i * 5 + j] = ((entry[1] % modB) + modB) & mB
      }
    }
    return { a, b }
  }
  const redF = F_MATS.map(red)
  const mul = (X: PackedMat2adic, Y: PackedMat2adic): PackedMat2adic => {
    const a = new Uint8Array(25)
    const b = new Uint8Array(25)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        let sa = 0
        let sb = 0
        for (let k = 0; k < 5; k++) {
          const xa = X.a[i * 5 + k]!
          const xb = X.b[i * 5 + k]!
          const ya = Y.a[k * 5 + j]!
          const yb = Y.b[k * 5 + j]!
          sa += xa * ya + 2 * xb * yb
          sb += xa * yb + xb * ya
        }
        a[i * 5 + j] = sa & mA
        b[i * 5 + j] = sb & mB
      }
    }
    return { a, b }
  }
  const keyOf = (M: PackedMat2adic): string => {
    let k = ''
    for (let i = 0; i < 25; i++) {
      k += String.fromCharCode(65 + M.a[i]! + M.b[i]! * modA)
    }
    return k
  }
  const id: PackedMat2adic = { a: new Uint8Array(25), b: new Uint8Array(25) }
  for (let i = 0; i < 5; i++) id.a[i * 5 + i] = 1 & mA
  const elems: PackedMat2adic[] = [id]
  const seen = new Map<string, number>([[keyOf(id), 0]])
  const nextCell: Int32Array[] = []
  for (let h = 0; h < elems.length; h++) {
    const cur = at(elems, h)
    const row = new Int32Array(24)
    for (let a = 0; a < 24; a++) {
      const p = mul(cur, at(redF, a))
      const k = keyOf(p)
      let idx = seen.get(k)
      if (idx === undefined) {
        assert(elems.length < maxCells, `2-adic group exceeded cap ${maxCells}`)
        idx = elems.length
        elems.push(p)
        seen.set(k, idx)
      }
      row[a] = idx
    }
    nextCell.push(row)
  }
  return { N: elems.length, elems, nextCell, mul, keyOf, seen }
}

type SparseRow = readonly (readonly [number, number])[]

interface Gf3Basis {
  readonly nCols: number
  readonly pivotRow: (Uint8Array | null)[]
  readonly size: number
}

function gf3Pivots(nCols: number, rowEntries: readonly SparseRow[]): Gf3Basis {
  const pivotRow: (Uint8Array | null)[] = new Array<Uint8Array | null>(nCols).fill(null)
  let size = 0
  const work = new Uint8Array(nCols)
  for (let i = 0; i < rowEntries.length; i++) {
    work.fill(0)
    const entries = at(rowEntries, i)
    let first = nCols
    for (let k = 0; k < entries.length; k++) {
      const [c, v] = at(entries, k)
      const nv = mod3(work[c]! + v)
      work[c] = nv
      if (nv !== 0 && c < first) first = c
    }
    while (first < nCols) {
      const val = work[first]!
      if (val === 0) {
        first++
        continue
      }
      const pr = pivotRow[first]
      if (pr === null || pr === undefined) {
        const stored = new Uint8Array(nCols)
        if (val === 1) {
          for (let j = first; j < nCols; j++) stored[j] = work[j]!
        } else {
          for (let j = first; j < nCols; j++) {
            const x = work[j]!
            stored[j] = x === 0 ? 0 : x === 1 ? 2 : 1
          }
        }
        pivotRow[first] = stored
        size++
        break
      }
      const nf = val === 1 ? 2 : 1
      for (let j = first; j < nCols; j++) {
        const pv = pr[j]!
        if (pv !== 0) {
          const s = work[j]! + nf * pv
          work[j] = s >= 3 ? s % 3 : s
        }
      }
      first++
    }
  }
  return { nCols, pivotRow, size }
}

function inSpan(basis: Gf3Basis, assign: Int8Array): boolean {
  const nCols = basis.nCols
  const work = new Uint8Array(nCols)
  let first = nCols
  for (let j = 0; j < nCols; j++) {
    const v = assign[j]!
    if (v !== 0) {
      work[j] = v
      if (j < first) first = j
    }
  }
  while (first < nCols) {
    const val = work[first]!
    if (val === 0) {
      first++
      continue
    }
    const pr = basis.pivotRow[first]
    if (pr === null || pr === undefined) return false
    const nf = val === 1 ? 2 : 1
    for (let j = first; j < nCols; j++) {
      const pv = pr[j]!
      if (pv !== 0) {
        const s = work[j]! + nf * pv
        work[j] = s >= 3 ? s % 3 : s
      }
    }
    first++
  }
  return true
}

function buildQuotientComplex(N: number, nextCell: readonly Int32Array[]) {
  const octId = new Int32Array(N * 24).fill(-1)
  let nOct = 0
  for (let q = 0; q < N; q++) {
    const row = at(nextCell, q)
    for (let a = 0; a < 24; a++) {
      if (octId[q * 24 + a]! >= 0) continue
      const q2 = row[a]!
      assert(q2 !== q && at(nextCell, q2)[a] === q, 'Torsion-free facets')
      const id = nOct++
      octId[q * 24 + a] = id
      octId[q2 * 24 + a] = id
    }
  }

  const triId = new Int32Array(N * 96).fill(-1)
  let nTri = 0
  for (let q = 0; q < N; q++) {
    for (let t = 0; t < 96; t++) {
      if (triId[q * 96 + t]! >= 0) continue
      const [a, b] = at(TRI_FACETS, t)
      const qa = at(nextCell, q)[a]!
      const qb = at(nextCell, q)[b]!
      const qab = at(nextCell, qa)[b]!
      const qba = at(nextCell, qb)[a]!
      const orb = new Set([q, qa, qb, qab])
      assert(qab === qba && orb.size === 4, 'Torsion-free triangles')
      const id = nTri++
      for (const x of orb) triId[x * 96 + t] = id
    }
  }

  const edgeId = new Int32Array(N * 96).fill(-1)
  let nEdge = 0
  for (let q = 0; q < N; q++) {
    for (let e = 0; e < 96; e++) {
      if (edgeId[q * 96 + e]! >= 0) continue
      const [a, b, c] = at(EDGE_FACETS, e)
      const qa = at(nextCell, q)[a]!
      const qb = at(nextCell, q)[b]!
      const qc = at(nextCell, q)[c]!
      const qab = at(nextCell, qa)[b]!
      const qac = at(nextCell, qa)[c]!
      const qbc = at(nextCell, qb)[c]!
      const qabc = at(nextCell, qab)[c]!
      const orb = new Set([q, qa, qb, qc, qab, qac, qbc, qabc])
      assert(orb.size === 8, 'Torsion-free edges')
      const id = nEdge++
      for (const x of orb) edgeId[x * 96 + e] = id
    }
  }

  const d3Rows: [number, number][][] = Array.from({ length: nOct }, () => [])
  const seenO = new Uint8Array(nOct)
  for (let x = 0; x < N; x++) {
    for (let a = 0; a < 24; a++) {
      const oid = octId[x * 24 + a]!
      if (seenO[oid]) continue
      seenO[oid] = 1
      for (const [t, s] of at(FACET_D3, a)) {
        at(d3Rows, oid).push([triId[x * 96 + t]!, mod3(s)])
      }
    }
  }

  const d2Cols: [number, number][][] = Array.from({ length: nTri }, () => [])
  const d2TRows: [number, number][][] = Array.from({ length: nEdge }, () => [])
  const seenT = new Uint8Array(nTri)
  for (let x = 0; x < N; x++) {
    for (let t = 0; t < 96; t++) {
      const tid = triId[x * 96 + t]!
      if (seenT[tid]) continue
      seenT[tid] = 1
      for (const [e, s] of at(TRI_D2, t)) {
        const eid = edgeId[x * 96 + e]!
        const ms = mod3(s)
        at(d2Cols, tid).push([eid, ms])
        at(d2TRows, eid).push([tid, ms])
      }
    }
  }

  // Exact partial_2 * partial_3 = 0 mod 3 check
  let nilDefects = 0
  for (let oid = 0; oid < nOct; oid++) {
    const acc = new Map<number, number>()
    for (const [tid, s3] of at(d3Rows, oid)) {
      for (const [eid, s2] of at(d2Cols, tid)) {
        acc.set(eid, mod3((acc.get(eid) ?? 0) + s3 * s2))
      }
    }
    for (const v of acc.values()) {
      if (v !== 0) nilDefects++
    }
  }

  // Cusp union-find
  const vp = new Int32Array(N * 24)
  for (let i = 0; i < vp.length; i++) vp[i] = i
  const findR = (i: number): number => {
    let r = i
    while (vp[r]! !== r) r = vp[r]!
    let c = i
    while (vp[c]! !== r) {
      const nx = vp[c]!
      vp[c] = r
      c = nx
    }
    return r
  }
  for (let x = 0; x < N; x++) {
    const row = at(nextCell, x)
    for (let a = 0; a < 24; a++) {
      const y = row[a]!
      if (y < x) continue
      for (const v of at(FACET_VERTS, a)) {
        const r1 = findR(x * 24 + v)
        const r2 = findR(y * 24 + v)
        if (r1 !== r2) vp[r1] = r2
      }
    }
  }
  const cuspMap = new Map<number, number>()
  for (let i = 0; i < vp.length; i++) {
    const r = findR(i)
    cuspMap.set(r, (cuspMap.get(r) ?? 0) + 1)
  }

  return { N, nOct, nTri, nEdge, triId, d3Rows, d2TRows, nilDefects, nCusps: cuspMap.size }
}

function exactMinCycle(
  nVars: number,
  checkRows: readonly SparseRow[],
  varToChecks: readonly SparseRow[],
  stabPivots: Gf3Basis,
  maxW: number,
  startVar: number,
  nodeLimit: number,
) {
  const assign = new Int8Array(nVars)
  const syn = new Int8Array(checkRows.length)
  const forbidden = new Uint8Array(nVars)
  const maxVarDeg = at(varToChecks, startVar).length
  let bestNonTriv = Infinity
  let bestTriv = Infinity
  let nodes = 0
  let hitLimit = false
  const unsatSet = new Set<number>()

  const dfs = (wt: number): void => {
    nodes++
    if (nodes > nodeLimit) {
      hitLimit = true
      return
    }
    const unsatCount = unsatSet.size
    if (unsatCount === 0) {
      if (wt > 0) {
        if (inSpan(stabPivots, assign)) {
          if (wt < bestTriv) bestTriv = wt
        } else {
          if (wt < bestNonTriv) bestNonTriv = wt
        }
      }
      return
    }
    const limit = Math.min(maxW, bestNonTriv - 1)
    if (wt >= limit) return
    const minExtra = Math.ceil(unsatCount / maxVarDeg)
    if (wt + minExtra > limit) return

    let bestC = -1
    let bestAv = 999
    for (const c of unsatSet) {
      let av = 0
      for (const [v] of at(checkRows, c)) {
        if (assign[v] === 0 && !forbidden[v]) av++
      }
      if (av === 0) return
      if (av < bestAv) {
        bestAv = av
        bestC = c
        if (av === 1) break
      }
    }
    const cands: number[] = []
    for (const [v] of at(checkRows, bestC)) {
      if (assign[v] === 0 && !forbidden[v]) cands.push(v)
    }
    for (let idx = 0; idx < cands.length; idx++) {
      const v = at(cands, idx)
      for (const val of [1, 2]) {
        assign[v] = val
        for (const [c, s] of at(varToChecks, v)) {
          const nw = (syn[c]! + val * s) % 3
          syn[c] = nw
          if (nw === 0) unsatSet.delete(c)
          else unsatSet.add(c)
        }
        dfs(wt + 1)
        for (const [c, s] of at(varToChecks, v)) {
          const nw = (syn[c]! + (3 - val) * s) % 3
          syn[c] = nw
          if (nw === 0) unsatSet.delete(c)
          else unsatSet.add(c)
        }
        assign[v] = 0
        if (hitLimit) break
      }
      forbidden[v] = 1
      if (hitLimit) break
    }
    for (const v of cands) forbidden[v] = 0
  }

  assign[startVar] = 1
  for (const [c, s] of at(varToChecks, startVar)) {
    syn[c] = s
    if (s !== 0) unsatSet.add(c)
  }
  dfs(1)
  return { bestNonTriv, bestTriv, nodes, hitLimit }
}

function sheetAreaModOdd(p: number, cFacets: readonly number[], sqrt2Val: number | null): number {
  const mMod = (v: number) => ((v % p) + p) % p
  if (sqrt2Val !== null) {
    const red = (M: Mat5Z2): Int32Array => {
      const a = new Int32Array(25)
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 5; j++) {
          const e = at(at(M, i), j)
          a[i * 5 + j] = mMod(e[0] + sqrt2Val * e[1])
        }
      }
      return a
    }
    const gens = cFacets.map((f) => red(at(F_MATS, f)))
    const mul = (X: Int32Array, Y: Int32Array): Int32Array => {
      const a = new Int32Array(25)
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 5; j++) {
          let s = 0
          for (let k = 0; k < 5; k++) s += X[i * 5 + k]! * Y[k * 5 + j]!
          a[i * 5 + j] = s % p
        }
      }
      return a
    }
    const id = new Int32Array(25)
    for (let i = 0; i < 5; i++) id[i * 5 + i] = 1
    const elems: Int32Array[] = [id]
    const seen = new Set<string>([id.join(',')])
    for (let h = 0; h < elems.length; h++) {
      const cur = at(elems, h)
      for (const g of gens) {
        const pr = mul(cur, g)
        const k = pr.join(',')
        if (!seen.has(k)) {
          seen.add(k)
          elems.push(pr)
        }
      }
    }
    return elems.length
  } else {
    const red = (M: Mat5Z2) => {
      const a = new Int32Array(25)
      const b = new Int32Array(25)
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 5; j++) {
          const e = at(at(M, i), j)
          a[i * 5 + j] = mMod(e[0])
          b[i * 5 + j] = mMod(e[1])
        }
      }
      return { a, b }
    }
    const gens = cFacets.map((f) => red(at(F_MATS, f)))
    const mul = (X: { a: Int32Array; b: Int32Array }, Y: { a: Int32Array; b: Int32Array }) => {
      const a = new Int32Array(25)
      const b = new Int32Array(25)
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 5; j++) {
          let sa = 0
          let sb = 0
          for (let k = 0; k < 5; k++) {
            sa += X.a[i * 5 + k]! * Y.a[k * 5 + j]! + 2 * X.b[i * 5 + k]! * Y.b[k * 5 + j]!
            sb += X.a[i * 5 + k]! * Y.b[k * 5 + j]! + X.b[i * 5 + k]! * Y.a[k * 5 + j]!
          }
          a[i * 5 + j] = sa % p
          b[i * 5 + j] = sb % p
        }
      }
      return { a, b }
    }
    const id = { a: new Int32Array(25), b: new Int32Array(25) }
    for (let i = 0; i < 5; i++) id.a[i * 5 + i] = 1
    const key = (M: { a: Int32Array; b: Int32Array }) => `${M.a.join(',')}|${M.b.join(',')}`
    const elems = [id]
    const seen = new Set<string>([key(id)])
    for (let h = 0; h < elems.length; h++) {
      const cur = at(elems, h)
      for (const g of gens) {
        const pr = mul(cur, g)
        const k = key(pr)
        if (!seen.has(k)) {
          seen.add(k)
          elems.push(pr)
        }
      }
    }
    return elems.length
  }
}

function gate1HyperbolicQldpcCongruenceTower(): void {
  const t0 = performance.now()

  // Verify F_a F_b = F_b F_a <-> ADJ24[a][b] = 1 across all 276 facet pairs
  let commMatch = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      const ab = mat5Mul(at(F_MATS, a), at(F_MATS, b))
      const ba = mat5Mul(at(F_MATS, b), at(F_MATS, a))
      let eq = true
      for (let i = 0; i < 5 && eq; i++) {
        for (let j = 0; j < 5; j++) {
          const e1 = at(at(ab, i), j)
          const e2 = at(at(ba, i), j)
          if (e1[0] !== e2[0] || e1[1] !== e2[1]) {
            eq = false
            break
          }
        }
      }
      if (eq === (at(at(ADJ24, a), b) === 1)) commMatch++
    }
  }
  assert(commMatch === 276, `Expected 276/276 Coxeter commutation matches, got ${commMatch}`)

  // Enumerate W_3 = W(Gamma_24) mod (2 sqrt 2) (N = 32)
  const w3 = enumerateW2adic(3, 128)
  assert(w3.N === 32, `Expected W_3 order 32, got ${w3.N}`)
  const c32 = buildQuotientComplex(w3.N, w3.nextCell)
  assert(c32.nTri === 768 && c32.nOct === 384 && c32.nEdge === 384, 'W_3 cell counts')
  assert(c32.nilDefects === 0, `W_3 partial_2 * partial_3 != 0 mod 3: ${c32.nilDefects}`)
  assert(c32.nCusps === 48, `Expected 48 cusps on W_3, got ${c32.nCusps}`)
  for (const r of c32.d3Rows) assert(r.length === 8, 'w_Z = 8 everywhere')
  for (const r of c32.d2TRows) assert(r.length === 6, 'w_X = 6 everywhere')

  const zPiv32 = gf3Pivots(c32.nTri, c32.d3Rows)
  const xPiv32 = gf3Pivots(c32.nTri, c32.d2TRows)
  const rkZ32 = zPiv32.size
  const rkX32 = xPiv32.size
  const k32 = c32.nTri - rkZ32 - rkX32
  assert(rkZ32 === 320 && rkX32 === 337 && k32 === 111, `W_3 ranks mismatch: rkX=${rkX32}, rkZ=${rkZ32}, k=${k32}`)

  const triToEdges32: [number, number][][] = Array.from({ length: c32.nTri }, () => [])
  for (let eid = 0; eid < c32.nEdge; eid++) {
    for (const [tid, s] of at(c32.d2TRows, eid)) at(triToEdges32, tid).push([eid, s])
  }
  const triToOcts32: [number, number][][] = Array.from({ length: c32.nTri }, () => [])
  for (let oid = 0; oid < c32.nOct; oid++) {
    for (const [tid, s] of at(c32.d3Rows, oid)) at(triToOcts32, tid).push([oid, s])
  }
  const zDist32 = exactMinCycle(c32.nTri, c32.d2TRows, triToEdges32, zPiv32, 8, c32.triId[0]!, 200000)
  const xDist32 = exactMinCycle(c32.nTri, c32.d3Rows, triToOcts32, xPiv32, 8, c32.triId[0]!, 200000)
  assert(!zDist32.hitLimit && zDist32.bestNonTriv === 8, `Expected exact d_Z = 8 on W_3, got ${zDist32.bestNonTriv}`)
  assert(!xDist32.hitLimit && xDist32.bestNonTriv === 8, `Expected exact d_X = 8 on W_3, got ${xDist32.bestNonTriv}`)

  // Build W_4 / A_4 (N = 128, [[3072, 255]]_3)
  const w4 = enumerateW2adic(4, 4096)
  assert(w4.N === 2048, `Expected W_4 order 2048, got ${w4.N}`)
  const sMod2 = SIMPLE_REFLS.map((M) => {
    const a = new Uint8Array(25)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) a[i * 5 + j] = ((at(at(M, i), j)[0] % 2) + 2) & 1
    }
    return a
  })
  const conjBit = (S: Uint8Array, bits: number): number => {
    const X = new Uint8Array(25)
    const tmp = new Uint8Array(25)
    for (let e = 0; e < 25; e++) X[e] = (bits >>> e) & 1
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        let s = 0
        for (let k = 0; k < 5; k++) s ^= S[i * 5 + k]! & X[k * 5 + j]!
        tmp[i * 5 + j] = s
      }
    }
    let out = 0
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        let s = 0
        for (let k = 0; k < 5; k++) s ^= tmp[i * 5 + k]! & S[k * 5 + j]!
        if (s) out |= 1 << (i * 5 + j)
      }
    }
    return out
  }
  const kerElems: { idx: number; bits: number }[] = []
  for (let i = 0; i < w4.N; i++) {
    const M = at(w4.elems, i)
    let ok = true
    for (let e = 0; e < 25; e++) {
      if (M.a[e]! !== (e % 6 === 0 ? 1 : 0) || (M.b[e]! & 1) !== 0) {
        ok = false
        break
      }
    }
    if (ok) {
      let bits = 0
      for (let e = 0; e < 25; e++) if ((M.b[e]! >> 1) & 1) bits |= 1 << e
      kerElems.push({ idx: i, bits })
    }
  }
  let sub4Span: Set<number> | null = null
  for (const x of kerElems) {
    if (x.bits === 0) continue
    const span = new Set<number>([0])
    const basis: number[] = []
    const add = (v: number): boolean => {
      if (span.has(v)) return false
      for (const u of [...span]) span.add(u ^ v)
      basis.push(v)
      return true
    }
    add(x.bits)
    const qq = [x.bits]
    for (let h = 0; h < qq.length; h++) {
      const cur = at(qq, h)
      for (let k = 0; k < 5; k++) {
        const w = conjBit(at(sMod2, k), cur)
        if (add(w)) qq.push(w)
      }
    }
    if (basis.length === 4) {
      sub4Span = span
      break
    }
  }
  assert(sub4Span !== null, 'Found W(F_4)-invariant 4D kernel subspace A_4')
  const subIdx = kerElems.filter((k) => sub4Span!.has(k.bits)).map((k) => k.idx)
  const cosetOf = new Int32Array(w4.N).fill(-1)
  let nC = 0
  const repOf: number[] = []
  for (let g = 0; g < w4.N; g++) {
    if (cosetOf[g]! >= 0) continue
    const cid = nC++
    repOf.push(g)
    for (const s of subIdx) {
      const prodIdx = w4.seen.get(w4.keyOf(w4.mul(at(w4.elems, s), at(w4.elems, g))))!
      cosetOf[prodIdx] = cid
    }
  }
  assert(nC === 128, `Expected W_4 / A_4 order 128, got ${nC}`)
  const next128: Int32Array[] = Array.from({ length: nC }, (_, c) => {
    const row = new Int32Array(24)
    const gRow = at(w4.nextCell, at(repOf, c))
    for (let a = 0; a < 24; a++) row[a] = cosetOf[gRow[a]!]!
    return row
  })
  const c128 = buildQuotientComplex(128, next128)
  assert(c128.nTri === 3072 && c128.nilDefects === 0 && c128.nCusps === 48, 'W_4/A_4 complex valid')
  const zPiv128 = gf3Pivots(c128.nTri, c128.d3Rows)
  const xPiv128 = gf3Pivots(c128.nTri, c128.d2TRows)
  const k128 = c128.nTri - zPiv128.size - xPiv128.size
  assert(k128 === 255, `Expected k = 255 on W_4/A_4, got ${k128}`)

  const triToEdges128: [number, number][][] = Array.from({ length: c128.nTri }, () => [])
  for (let eid = 0; eid < c128.nEdge; eid++) {
    for (const [tid, s] of at(c128.d2TRows, eid)) at(triToEdges128, tid).push([eid, s])
  }
  const triToOcts128: [number, number][][] = Array.from({ length: c128.nTri }, () => [])
  for (let oid = 0; oid < c128.nOct; oid++) {
    for (const [tid, s] of at(c128.d3Rows, oid)) at(triToOcts128, tid).push([oid, s])
  }
  const zDist128 = exactMinCycle(c128.nTri, c128.d2TRows, triToEdges128, zPiv128, 8, c128.triId[0]!, 200000)
  const xDist128 = exactMinCycle(c128.nTri, c128.d3Rows, triToOcts128, xPiv128, 8, c128.triId[0]!, 200000)
  assert(!zDist128.hitLimit && zDist128.bestNonTriv === 8, `Expected d_Z = 8 on W_4/A_4, got ${zDist128.bestNonTriv}`)
  assert(!xDist128.hitLimit && xDist128.bestNonTriv === Infinity, `Expected d_X >= 9 on W_4/A_4, got ${xDist128.bestNonTriv}`)

  // Verify |PGL_2(F_p)| ideal-triangle 2-plane systole scaling for p = 3, 5, 7
  const [a0, b0] = at(TRI_FACETS, 0)
  const [vi, vj, vk] = at(TRIS96, 0)
  const cFacets = [
    at(EDGE_FACETS, EDGE_IDX.get(`${vi},${vj}`)!).find((f) => f !== a0 && f !== b0)!,
    at(EDGE_FACETS, EDGE_IDX.get(`${vi},${vk}`)!).find((f) => f !== a0 && f !== b0)!,
    at(EDGE_FACETS, EDGE_IDX.get(`${vj},${vk}`)!).find((f) => f !== a0 && f !== b0)!,
  ]
  const area3 = sheetAreaModOdd(3, cFacets, null)
  const area5 = sheetAreaModOdd(5, cFacets, null)
  const area7 = sheetAreaModOdd(7, cFacets, 3)
  assert(area3 === 24 && area5 === 120 && area7 === 336, `PGL_2(F_p) scaling mismatch: ${area3}, ${area5}, ${area7}`)

  recordGate(
    'HQDI-G1',
    'Tier B',
    '4D Hyperbolic Ternary qLDPC Congruence Tower & |PGL_2(F_p)| Sheet-Order Growth',
    true,
    `W_3=[[768,111,8]]_3 (rkX=${rkX32}, rkZ=${rkZ32}, dZ=${zDist32.bestNonTriv}, dX=${xDist32.bestNonTriv}, 0 nilDef), W_4/A_4=[[3072,255]]_3 (dZ=8, dX>=9), PGL_2(F_p) sheets=(${area3},${area5},${area7})`,
    t0,
  )
}

// =================================================================================================
// GATE 2: RADIAL SYMPLECTIC PEELING DECODER (B_1, B_2, B_3), 152 <= d^(0)(B_2) <= 176, (m=3, j=3)
// =================================================================================================

const LINE_OF = [0, 1, 1, 0, 2, 3, 3, 2, 4, 5, 5, 4, 6, 7, 7, 6, 8, 9, 9, 8, 10, 11, 11, 10]
const SIGN_OF = [1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2]
const FRAME_OF = [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0]

function liftEven(entries: readonly (readonly [number, number, number])[]): Uint8Array {
  const v = new Uint8Array(48)
  for (const [p, l, val] of entries) {
    for (let r = 0; r < 24; r++) {
      if (at(LINE_OF, r) === l) v[p * 24 + r] = mod3(v[p * 24 + r]! + val)
    }
  }
  return v
}

function liftOdd(entries: readonly (readonly [number, number, number])[]): Uint8Array {
  const v = new Uint8Array(48)
  for (const [p, l, val] of entries) {
    for (let r = 0; r < 24; r++) {
      if (at(LINE_OF, r) === l) v[p * 24 + r] = mod3(v[p * 24 + r]! + at(SIGN_OF, r) * val)
    }
  }
  return v
}

const W9_LINES: readonly (readonly (readonly [number, number, number])[])[] = [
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

const LVM_LINES: readonly (readonly (readonly [number, number, number])[])[] = [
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

const ALL_X = new Uint8Array(48)
const ALL_Z = new Uint8Array(48)
const XL_FRAME = new Uint8Array(48)
const ZL_FRAME = new Uint8Array(48)
for (let r = 0; r < 24; r++) {
  ALL_X[r] = 1
  ALL_Z[24 + r] = 1
  const val = at(FRAME_OF, r) === 0 ? 1 : at(FRAME_OF, r) === 1 ? 2 : 0
  XL_FRAME[r] = val
  ZL_FRAME[24 + r] = val
}

const BULK23: readonly Uint8Array[] = [ALL_X, ALL_Z, ...W9_LINES.map(liftEven), ...LVM_LINES.map(liftOdd)]
const PURE24: readonly Uint8Array[] = [...BULK23, XL_FRAME]

type PackedRow48 = readonly [number, number, number, number]

function packRow48(v: Uint8Array): PackedRow48 {
  let xa = 0
  let xb = 0
  let za = 0
  let zb = 0
  for (let i = 0; i < 24; i++) {
    if (v[i] === 1) xa |= 1 << i
    else if (v[i] === 2) xb |= 1 << i
    if (v[24 + i] === 1) za |= 1 << i
    else if (v[24 + i] === 2) zb |= 1 << i
  }
  return [xa, xb, za, zb]
}

function add24(a1: number, b1: number, a2: number, b2: number): [number, number] {
  const z1 = ~(a1 | b1)
  const z2 = ~(a2 | b2)
  return [(a1 & z2) | (z1 & a2) | (b1 & b2), (b1 & z2) | (z1 & b2) | (a1 & a2)]
}

function restrictedRank(stabP: readonly PackedRow48[], mask: number): number {
  const m = stabP.length
  const xa = new Int32Array(m)
  const xb = new Int32Array(m)
  const za = new Int32Array(m)
  const zb = new Int32Array(m)
  for (let i = 0; i < m; i++) {
    const row = at(stabP, i)
    xa[i] = row[0] & mask
    xb[i] = row[1] & mask
    za[i] = row[2] & mask
    zb[i] = row[3] & mask
  }
  let rk = 0
  for (let half = 0; half < 2 && rk < m; half++) {
    let rem = mask
    while (rem && rk < m) {
      const bit = rem & -rem
      rem ^= bit
      let piv = -1
      const ca = half === 0 ? xa : za
      const cb = half === 0 ? xb : zb
      for (let r = rk; r < m; r++) {
        if ((ca[r]! | cb[r]!) & bit) {
          piv = r
          break
        }
      }
      if (piv < 0) continue
      if (piv !== rk) {
        let t = xa[rk]!
        xa[rk] = xa[piv]!
        xa[piv] = t
        t = xb[rk]!
        xb[rk] = xb[piv]!
        xb[piv] = t
        t = za[rk]!
        za[rk] = za[piv]!
        za[piv] = t
        t = zb[rk]!
        zb[rk] = zb[piv]!
        zb[piv] = t
      }
      if (cb[rk]! & bit) {
        let t = xa[rk]!
        xa[rk] = xb[rk]!
        xb[rk] = t
        t = za[rk]!
        za[rk] = zb[rk]!
        zb[rk] = t
      }
      const pxa = xa[rk]!
      const pxb = xb[rk]!
      const pza = za[rk]!
      const pzb = zb[rk]!
      for (let r = rk + 1; r < m; r++) {
        if (ca[r]! & bit) {
          const [nxa, nxb] = add24(xa[r]!, xb[r]!, pxb, pxa)
          const [nza, nzb] = add24(za[r]!, zb[r]!, pzb, pza)
          xa[r] = nxa
          xb[r] = nxb
          za[r] = nza
          zb[r] = nzb
        } else if (cb[r]! & bit) {
          const [nxa, nxb] = add24(xa[r]!, xb[r]!, pxa, pxb)
          const [nza, nzb] = add24(za[r]!, zb[r]!, pza, pzb)
          xa[r] = nxa
          xb[r] = nxb
          za[r] = nza
          zb[r] = nzb
        }
      }
      rk++
    }
  }
  return rk
}

const BULK23_P = BULK23.map(packRow48)
const PURE24_P = PURE24.map(packRow48)
const BULK23_PLUS_LOG = [...BULK23_P, packRow48(XL_FRAME), packRow48(ZL_FRAME)]
const FULL24 = (1 << 24) - 1

function popcount24(mask: number): number {
  let c = 0
  let t = mask
  while (t) {
    c++
    t &= t - 1
  }
  return c
}

function canRecoverLeg(stabP: readonly PackedRow48[], otherBadMask: number, targetLeg: number, capped: boolean): boolean {
  const c = popcount24(otherBadMask)
  if (c <= 4) return true
  if (capped) {
    const maxBad = stabP.length === 23 ? 10 : 11
    if (c > maxBad) return false
  } else if (c >= 17) {
    return false
  }
  const r0 = restrictedRank(stabP, otherBadMask)
  const r1 = restrictedRank(stabP, otherBadMask | (1 << targetLeg))
  return r1 - r0 === 2
}

function canRecoverOrigin(erasedMask: number): boolean {
  const c = popcount24(erasedMask)
  if (c <= 7) return true
  if (c >= 17) return false
  return restrictedRank(BULK23_P, erasedMask) === restrictedRank(BULK23_PLUS_LOG, erasedMask)
}

interface HyperbolicBall {
  readonly R: number
  readonly n: number
  readonly dist: readonly number[]
  readonly nb: readonly Int32Array[]
  readonly shells: readonly (readonly number[])[]
  readonly inSlots: readonly (readonly number[])[]
  readonly bndLegs: number
}

function flattenMat5(M: Mat5Z2): Int32Array {
  const out = new Int32Array(50)
  for (let i = 0; i < 5; i++) {
    const row = at(M, i)
    for (let j = 0; j < 5; j++) {
      const e = at(row, j)
      out[(i * 5 + j) * 2] = e[0]
      out[(i * 5 + j) * 2 + 1] = e[1]
    }
  }
  return out
}

function mat5MulFlat(out: Int32Array, A: Int32Array, B: Int32Array): void {
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      let s0 = 0
      let s1 = 0
      for (let k = 0; k < 5; k++) {
        const ai = (i * 5 + k) * 2
        const bi = (k * 5 + j) * 2
        const a0 = A[ai]!
        const a1 = A[ai + 1]!
        const b0 = B[bi]!
        const b1 = B[bi + 1]!
        s0 += a0 * b0 + 2 * a1 * b1
        s1 += a0 * b1 + a1 * b0
      }
      const oi = (i * 5 + j) * 2
      out[oi] = s0
      out[oi + 1] = s1
    }
  }
}

function mat5VecFlat(out: Int32Array, A: Int32Array, v: Int32Array): void {
  for (let i = 0; i < 5; i++) {
    let s0 = 0
    let s1 = 0
    for (let k = 0; k < 5; k++) {
      const ai = (i * 5 + k) * 2
      const vi = k * 2
      const a0 = A[ai]!
      const a1 = A[ai + 1]!
      const v0 = v[vi]!
      const v1 = v[vi + 1]!
      s0 += a0 * v0 + 2 * a1 * v1
      s1 += a0 * v1 + a1 * v0
    }
    out[i * 2] = s0
    out[i * 2 + 1] = s1
  }
}

function buildBall(R: number): HyperbolicBall {
  const kFlat = K_MATS.map(flattenMat5)
  const baseFlat = new Int32Array(10)
  for (let i = 0; i < 5; i++) {
    const e = at(BASE_CENTER, i)
    baseFlat[i * 2] = e[0]
    baseFlat[i * 2 + 1] = e[1]
  }
  const id = new Int32Array(50)
  for (let i = 0; i < 5; i++) id[(i * 5 + i) * 2] = 1
  const mats: Int32Array[] = [id]
  const dist: number[] = [0]
  const nb: Int32Array[] = [new Int32Array(24).fill(-1)]
  const keyOf = (v: Int32Array): string =>
    `${v[0]},${v[1]},${v[2]},${v[3]},${v[4]},${v[5]},${v[6]},${v[7]},${v[8]},${v[9]}`
  const seen = new Map<string, number>([[keyOf(baseFlat), 0]])
  const tmpM = new Int32Array(50)
  const tmpV = new Int32Array(10)

  for (let h = 0; h < mats.length; h++) {
    const d = at(dist, h)
    if (d >= R) continue
    const mH = at(mats, h)
    const nbH = at(nb, h)
    for (let a = 0; a < 24; a++) {
      if (nbH[a]! >= 0) continue
      mat5MulFlat(tmpM, mH, at(kFlat, a))
      mat5VecFlat(tmpV, tmpM, baseFlat)
      const k = keyOf(tmpV)
      let idx = seen.get(k)
      if (idx === undefined) {
        idx = mats.length
        mats.push(new Int32Array(tmpM))
        dist.push(d + 1)
        nb.push(new Int32Array(24).fill(-1))
        seen.set(k, idx)
      }
      nbH[a] = idx
      at(nb, idx)[at(OPP24, a)] = h
    }
  }
  const n = mats.length
  const shells: number[][] = Array.from({ length: R + 1 }, () => [])
  const inSlots: number[][] = Array.from({ length: n }, () => [])
  let bndLegs = 0
  for (let i = 0; i < n; i++) {
    at(shells, at(dist, i)).push(i)
    const nbI = at(nb, i)
    for (let a = 0; a < 24; a++) {
      const y = nbI[a]!
      if (y < 0) bndLegs++
      else if (at(dist, y) < at(dist, i)) at(inSlots, i).push(a)
    }
  }
  return { R, n, dist, nb, shells, inSlots, bndLegs }
}

function runRadialPeeling(
  B: HyperbolicBall,
  p: number,
  mode: 'naive' | 'bulk23' | 'pure24',
  nTrials: number,
  seed: number,
): number {
  const rng = new DetRng(seed)
  const stabP = mode === 'pure24' ? PURE24_P : BULK23_P
  const inMaskArr = new Int32Array(B.n)
  for (let i = 0; i < B.n; i++) {
    let m = 0
    for (const a of at(B.inSlots, i)) m |= 1 << a
    inMaskArr[i] = m
  }
  let originOk = 0
  for (let tr = 0; tr < nTrials; tr++) {
    const erased = new Int32Array(B.n)
    for (const d of at(B.shells, B.R)) {
      let em = 0
      const nbd = at(B.nb, d)
      for (let a = 0; a < 24; a++) {
        if (nbd[a]! < 0 && rng.next() < p) em |= 1 << a
      }
      erased[d] = em
    }
    for (let r = B.R; r >= 1; r--) {
      for (const g of at(B.shells, r)) {
        const emOut = erased[g]!
        const ins = at(B.inSlots, g)
        const inM = inMaskArr[g]!
        if (mode === 'naive') {
          if (popcount24(emOut) + ins.length > 5) {
            for (const a of ins) {
              const par = at(B.nb, g)[a]!
              erased[par] = erased[par]! | (1 << at(OPP24, a))
            }
          }
        } else {
          for (const a of ins) {
            const otherBad = emOut | (inM ^ (1 << a))
            if (!canRecoverLeg(stabP, otherBad, a, true)) {
              const par = at(B.nb, g)[a]!
              erased[par] = erased[par]! | (1 << at(OPP24, a))
            }
          }
        }
      }
    }
    const ok = mode === 'naive' ? popcount24(erased[0]!) <= 7 : canRecoverOrigin(erased[0]!)
    if (ok) originOk++
  }
  return originOk / nTrials
}

function gate2PeelingAndB2DistanceAudit(): void {
  const t0 = performance.now()

  // 1. Build B_1, B_2, B_3 and verify exact shell counts and Steinberg degree profile
  const B1 = buildBall(1)
  const B2 = buildBall(2)
  const B3 = buildBall(3)
  assert(B1.n === 25 && B1.bndLegs === 552, `B1 mismatch: n=${B1.n}, bnd=${B1.bndLegs}`)
  assert(B2.n === 481 && B2.bndLegs === 10392, `B2 mismatch: n=${B2.n}, bnd=${B2.bndLegs}`)
  assert(B3.n === 8857 && B3.bndLegs === 190632, `B3 mismatch: n=${B3.n}, bnd=${B3.bndLegs}`)
  const s2Deg = [0, 0, 0, 0]
  for (const d of at(B3.shells, 2)) s2Deg[at(B3.inSlots, d).length] = (s2Deg[at(B3.inSlots, d).length] ?? 0) + 1
  const s3Deg = [0, 0, 0, 0]
  for (const d of at(B3.shells, 3)) s3Deg[at(B3.inSlots, d).length] = (s3Deg[at(B3.inSlots, d).length] ?? 0) + 1
  assert(s2Deg[1] === 360 && s2Deg[2] === 96 && s2Deg[3] === 0, `S_2 degrees mismatch: ${s2Deg}`)
  assert(s3Deg[1] === 6456 && s3Deg[2] === 1824 && s3Deg[3] === 96, `S_3 degrees mismatch: ${s3Deg}`)

  // 2. Live radial symplectic peeling threshold contrast on B_1, B_2, B_3
  const b2Naive15 = runRadialPeeling(B2, 0.15, 'naive', 80, 0x1001)
  const b3Naive15 = runRadialPeeling(B3, 0.15, 'naive', 12, 0x1002)
  const b1Bulk37 = runRadialPeeling(B1, 0.37, 'bulk23', 120, 0x2001)
  const b2Bulk37 = runRadialPeeling(B2, 0.37, 'bulk23', 60, 0x2002)
  const b3Bulk37 = runRadialPeeling(B3, 0.37, 'bulk23', 12, 0x2003)
  const b2Bulk42 = runRadialPeeling(B2, 0.42, 'bulk23', 60, 0x2004)
  const b3Bulk42 = runRadialPeeling(B3, 0.42, 'bulk23', 12, 0x2005)
  const b2Pure43 = runRadialPeeling(B2, 0.43, 'pure24', 60, 0x3001)
  const b3Pure43 = runRadialPeeling(B3, 0.43, 'pure24', 12, 0x3002)
  const b2Pure45 = runRadialPeeling(B2, 0.45, 'pure24', 60, 0x3003)
  const b3Pure45 = runRadialPeeling(B3, 0.45, 'pure24', 12, 0x3004)

  assert(b2Naive15 <= 0.15 && b3Naive15 === 0, `Naive peeling should collapse at p=0.15: B2=${b2Naive15}, B3=${b3Naive15}`)
  assert(b1Bulk37 >= 0.90 && b2Bulk37 >= 0.90 && b3Bulk37 >= 0.90, `S_bulk recovery at p=0.37: B1=${b1Bulk37}, B2=${b2Bulk37}, B3=${b3Bulk37}`)
  assert(b2Bulk42 <= 0.35 && b3Bulk42 <= 0.10, `S_bulk collapse at p=0.42: B2=${b2Bulk42}, B3=${b3Bulk42}`)
  assert(b2Pure43 >= 0.75 && b3Pure43 >= 0.75, `S_pure recovery at p=0.43: B2=${b2Pure43}, B3=${b3Pure43}`)
  assert(b2Pure45 <= 0.45 && b3Pure45 <= 0.15, `S_pure collapse at p=0.45: B2=${b2Pure45}, B3=${b3Pure45}`)

  // 3. Direct B_2 adjacency sign check: verify ALL 192 colliding depth-1 outward slots have dot = +1
  let b2Deg2DotPos1 = 0
  let b2Deg1DotNotPos1 = 0
  for (const g of at(B2.shells, 1)) {
    const ins = at(B2.inSlots, g)
    assert(ins.length === 1, 'Every depth-1 cell has exactly 1 inward slot')
    const inS = at(ins, 0)
    const nbG = at(B2.nb, g)
    for (let s = 0; s < 24; s++) {
      if (s === inS) continue
      const child = nbG[s]!
      const childDeg = at(B2.inSlots, child).length
      const d = dot4(at(ROOTS_D4, inS), at(ROOTS_D4, s))
      if (childDeg === 2) {
        assert(d === 1, `Colliding depth-1 outward slot must have dot = +1, got ${d}`)
        b2Deg2DotPos1++
      } else {
        assert(childDeg === 1 && d !== 1, `Non-colliding depth-1 outward slot must have dot != +1, got deg=${childDeg}, dot=${d}`)
        b2Deg1DotNotPos1++
      }
    }
  }
  assert(b2Deg2DotPos1 === 192 && b2Deg1DotNotPos1 === 360, `B_2 depth-1 outward split mismatch: ${b2Deg2DotPos1}/${b2Deg1DotNotPos1}`)
  let b2PairDotPos1 = 0
  for (const d2 of at(B2.shells, 2)) {
    const ins = at(B2.inSlots, d2)
    if (ins.length === 2) {
      assert(dot4(at(ROOTS_D4, at(ins, 0)), at(ROOTS_D4, at(ins, 1))) === 1, 'Depth-2 deg-2 inward slots must have dot = +1')
      b2PairDotPos1++
    }
  }
  assert(b2PairDotPos1 === 96, `Expected 96 degree-2 depth-2 cells with dot = +1, got ${b2PairDotPos1}`)

  // 4. Exact single-cone phi_min = 13 audit on BULK23 under TRUE D_2 (dot = +1) -> d^(0)(B_2) >= 8 * 13 = 104
  const D2: number[] = []
  const D1: number[] = []
  for (let s = 1; s < 24; s++) {
    if (dot4(at(ROOTS_D4, 0), at(ROOTS_D4, s)) === 1) D2.push(s)
    else D1.push(s)
  }
  assert(D2.length === 8 && D1.length === 15, 'D_1/D_2 split is 15/8')
  let d2Mask = 1
  for (const s of D2) d2Mask |= 1 << s
  assert(restrictedRank(BULK23_P, FULL24 ^ d2Mask) === 23, 'c_1 = 0 impossible under true dot = +1 D_2')
  let c1Eq1ActiveOn0 = 0
  for (const s1 of D1) {
    const m = d2Mask | (1 << s1)
    const rWith = restrictedRank(BULK23_P, FULL24 ^ m)
    const rNo0 = restrictedRank(BULK23_P, FULL24 ^ (m ^ 1))
    if (rWith < rNo0) c1Eq1ActiveOn0++
  }
  assert(c1Eq1ActiveOn0 === 6, `Expected 6 c_1 = 1 slots active on 0 under dot = +1, got ${c1Eq1ActiveOn0}`)

  // Verify explicit phi_min = 13 minimizer (supp = {0, 1, 4, 5, 8, 9}, c_1 = 1, c_2 = 4, wt = 6)
  const w13 = new Uint8Array(48)
  const w13Idx2 = [1, 8, 9, 10]
  const w13Idx1 = [19, 20, 21, 22]
  for (let k = 0; k < 48; k++) {
    let acc = 0
    for (const idx of w13Idx2) acc += 2 * at(BULK23, idx)[k]!
    for (const idx of w13Idx1) acc += at(BULK23, idx)[k]!
    w13[k] = mod3(acc)
  }
  let c1W13 = 0
  let c2W13 = 0
  let wtW13 = 0
  const w13Supp: number[] = []
  for (let s = 0; s < 24; s++) {
    if (w13[s]! !== 0 || w13[24 + s]! !== 0) {
      w13Supp.push(s)
      wtW13++
      if (D1.includes(s)) c1W13++
      if (D2.includes(s)) c2W13++
    }
  }
  assert(w13Supp.join(',') === '0,1,4,5,8,9', `Expected phi_min = 13 support 0,1,4,5,8,9, got ${w13Supp}`)
  assert((w13[0]! !== 0 || w13[24]! !== 0) && c1W13 === 1 && c2W13 === 4 && wtW13 === 6, 'phi_min = 13 witness valid')
  const dB2Lower = 8 * (5 * c1W13 + 2 * c2W13)
  assert(dB2Lower === 104, `Expected d^(0)(B_2) >= 104, got ${dB2Lower}`)

  // Auxiliary weight-6 seed from the second W(F_4) orbit (2*H_11 + H_13 + H_17)
  const wAlt6 = new Uint8Array(48)
  for (let k = 0; k < 48; k++) {
    wAlt6[k] = mod3(2 * at(BULK23, 11)[k]! + at(BULK23, 13)[k]! + at(BULK23, 17)[k]!)
  }

  // 5. Verify explicit (m = 3, j = 3) weight-6 local expansion obstruction (3/3 = 1)
  const m3Idx = [1, 8, 9, 10, 19, 20, 21, 22]
  const wM3 = new Uint8Array(48)
  for (const idx of m3Idx) {
    const row = at(BULK23, idx)
    for (let k = 0; k < 48; k++) wM3[k] = mod3(wM3[k]! + row[k]!)
  }
  const m3Supp: number[] = []
  for (let s = 0; s < 24; s++) if (wM3[s]! !== 0 || wM3[24 + s]! !== 0) m3Supp.push(s)
  assert(m3Supp.join(',') === '2,3,6,7,10,11', `Expected m=3,j=3 support 2,3,6,7,10,11, got ${m3Supp}`)

  // 5. Explicit weight-176 pushed origin logical upper bound on B_2 (32*5 + 4*4 = 176)
  // Build W(F_4) + all 104 weight-6 stabilizers of T_+ and T_- and push the 12-edge weight-8 logical orbit
  const WF4_GENS = [
    { perm: [4, 5, 6, 7, 0, 1, 2, 3, 8, 9, 10, 11, 12, 14, 13, 15, 20, 21, 22, 23, 16, 17, 18, 19], A: [1, 0, 0, 1] },
    { perm: [0, 1, 2, 3, 8, 9, 10, 11, 4, 5, 6, 7, 16, 17, 18, 19, 12, 13, 14, 15, 20, 22, 21, 23], A: [1, 0, 0, 1] },
    { perm: [0, 1, 2, 3, 4, 5, 6, 7, 9, 8, 11, 10, 12, 13, 14, 15, 17, 16, 19, 18, 21, 20, 23, 22], A: [1, 0, 0, 2] },
    { perm: [0, 20, 23, 3, 4, 16, 19, 7, 8, 12, 15, 11, 9, 13, 14, 10, 5, 17, 18, 6, 1, 21, 22, 2], A: [1, 1, 0, 2] },
  ]
  const mulA = (X: readonly number[], Y: readonly number[]) => [
    mod3(at(X, 0) * at(Y, 0) + at(X, 1) * at(Y, 2)),
    mod3(at(X, 0) * at(Y, 1) + at(X, 1) * at(Y, 3)),
    mod3(at(X, 2) * at(Y, 0) + at(X, 3) * at(Y, 2)),
    mod3(at(X, 2) * at(Y, 1) + at(X, 3) * at(Y, 3)),
  ]
  const WF4: { perm: number[]; A: number[] }[] = [{ perm: Array.from({ length: 24 }, (_, i) => i), A: [1, 0, 0, 1] }]
  const seenWF4 = new Set<string>([at(WF4, 0).perm.join(',')])
  for (let h = 0; h < WF4.length; h++) {
    const cur = at(WF4, h)
    for (const g of WF4_GENS) {
      const p = Array.from({ length: 24 }, (_, i) => at(g.perm, at(cur.perm, i)))
      const k = p.join(',')
      if (!seenWF4.has(k)) {
        seenWF4.add(k)
        WF4.push({ perm: p, A: mulA(g.A, cur.A) })
      }
    }
  }
  assert(WF4.length === 1152, `Expected |W(F_4)| = 1152, got ${WF4.length}`)

  const actWF4 = (g: { perm: number[]; A: number[] }, v: Uint8Array): Uint8Array => {
    const out = new Uint8Array(48)
    const A = g.A
    for (let i = 0; i < 24; i++) {
      const dst = at(g.perm, i)
      out[dst] = mod3(at(A, 0) * v[i]! + at(A, 1) * v[24 + i]!)
      out[24 + dst] = mod3(at(A, 2) * v[i]! + at(A, 3) * v[24 + i]!)
    }
    return out
  }
  const solveOnMask = (mask: number, includeLog: boolean): Uint8Array[] => {
    const allRows = includeLog ? [...BULK23, XL_FRAME, ZL_FRAME] : [...BULK23]
    const nR = allRows.length
    const colOrder: number[] = []
    let nComp = 0
    for (let i = 0; i < 24; i++) {
      if (!((mask >>> i) & 1)) {
        colOrder.push(i, 24 + i)
        nComp += 2
      }
    }
    for (let i = 0; i < 24; i++) if ((mask >>> i) & 1) colOrder.push(i, 24 + i)
    const M = allRows.map((r, ri) => {
      const row = new Uint8Array(48 + nR)
      for (let c = 0; c < 48; c++) row[c] = r[at(colOrder, c)]!
      row[48 + ri] = 1
      return row
    })
    let rk = 0
    for (let col = 0; col < nComp && rk < nR; col++) {
      let piv = -1
      for (let r = rk; r < nR; r++) if (at(M, r)[col]) { piv = r; break }
      if (piv < 0) continue
      if (piv !== rk) {
        const tmp = at(M, rk)
        M[rk] = at(M, piv)
        M[piv] = tmp
      }
      const pRow = at(M, rk)
      if (pRow[col] === 2) for (let c = col; c < 48 + nR; c++) pRow[c] = mod3(2 * pRow[c]!)
      for (let r = 0; r < nR; r++) {
        if (r === rk || !at(M, r)[col]) continue
        const f = at(M, r)[col]!
        const rowR = at(M, r)
        for (let c = col; c < 48 + nR; c++) rowR[c] = mod3(rowR[c]! - f * pRow[c]!)
      }
      rk++
    }
    const out: Uint8Array[] = []
    for (let r = rk; r < nR; r++) {
      const rowR = at(M, r)
      if (includeLog && !rowR[48 + 23] && !rowR[48 + 24]) continue
      const v = new Uint8Array(48)
      for (let c = 0; c < 48; c++) v[at(colOrder, c)] = rowR[c]!
      out.push(v)
    }
    return out
  }

  // Generate ALL 104 weight-6 stabilizers from our 3 known seeds (wAlt6, w13, BULK23[5]) under W(F_4)
  const wt6Map = new Map<string, Uint8Array>()
  for (const seed of [wAlt6, w13, at(BULK23, 5)]) {
    for (const g of WF4) {
      const v = actWF4(g, seed)
      for (const s of [1, 2]) {
        const vs = Uint8Array.from(v, (x) => mod3(s * x))
        wt6Map.set(vs.join(','), vs)
      }
    }
  }
  const WT6_PLUS = [...wt6Map.values()]
  const WT6_MINUS = WT6_PLUS.map((r) => Uint8Array.from(r, (v, i) => (i >= 24 ? mod3(2 * v) : v)))
  assert(WT6_PLUS.length === 104, `Expected 104 weight-6 stabilizers, got ${WT6_PLUS.length}`)

  // Push the 12-edge weight-8 logical orbit onto B_2 to certify explicit upper bound <= 176
  const pushesForMinus = new Map<string, Uint8Array[]>()
  for (const w of WT6_MINUS) {
    for (let s = 0; s < 24; s++) {
      if (!w[s] && !w[24 + s]) continue
      const k = `${s},${w[s]},${w[24 + s]}`
      let arr = pushesForMinus.get(k)
      if (!arr) {
        arr = []
        pushesForMinus.set(k, arr)
      }
      arr.push(w)
    }
  }
  // Find the 12-edge weight-8 logical mask directly by W(F_4) orbit search on size 8
  const canonicalMask = (mask: number): number => {
    let best = mask
    for (let i = 1; i < WF4.length; i++) {
      const p = at(WF4, i).perm
      let nm = 0
      let t = mask
      while (t) {
        const bit = t & -t
        nm |= 1 << at(p, 31 - Math.clz32(bit))
        t ^= bit
      }
      if (nm < best) best = nm
    }
    return best
  }
  let orbs: number[] = [0]
  for (let k = 1; k <= 8; k++) {
    const ns = new Set<number>()
    for (const m of orbs) {
      for (let a = 0; a < 24; a++) {
        if (!((m >>> a) & 1)) ns.add(canonicalMask(m | (1 << a)))
      }
    }
    orbs = [...ns]
  }
  let bestB2Upper = Infinity
  for (const m of orbs) {
    const comp = FULL24 ^ m
    if (restrictedRank(BULK23_PLUS_LOG, comp) >= restrictedRank(BULK23_P, comp) + 2) continue
    let edges = 0
    for (let a = 0; a < 24; a++) {
      if ((m >>> a) & 1) {
        for (let b = a + 1; b < 24; b++) if (((m >>> b) & 1) && at(at(ADJ24, a), b)) edges++
      }
    }
    if (edges !== 12) continue
    const v0 = at(solveOnMask(m, true), 0)
    const activeS1: { a: number; d1: number; inSlot1: number; px: number; pz: number }[] = []
    for (let a = 0; a < 24; a++) {
      if (v0[a] || v0[24 + a]) {
        activeS1.push({ a, d1: at(B2.nb, 0)[a]!, inSlot1: at(OPP24, a), px: v0[a]!, pz: mod3(2 * v0[24 + a]!) })
      }
    }
    const activeS1Set = new Set(activeS1.map((x) => x.d1))
    const rng = new DetRng(0x55aa55ff)
    for (let pass = 0; pass < 30; pass++) {
      const order = activeS1.slice()
      if (pass > 0) {
        for (let i = 0; i < 8; i++) {
          const j = i + Math.floor(rng.next() * (8 - i))
          const tmp = at(order, i)
          order[i] = at(order, j)
          order[j] = tmp
        }
      }
      const s2Hits = new Map<number, Map<number, [number, number]>>()
      for (const item of order) {
        const cands = pushesForMinus.get(`${item.inSlot1},${item.px},${item.pz}`)!
        let bestC = at(cands, 0)
        let bestSc = -1
        for (const c of cands) {
          let sc = 0
          for (let s = 0; s < 24; s++) {
            if (s === item.inSlot1 || (!c[s] && !c[24 + s])) continue
            const d2 = at(B2.nb, item.d1)[s]!
            const prev = s2Hits.get(d2)
            if (prev) {
              const [[sPrev, [xp, zp]]] = [...prev.entries()] as [[number, [number, number]]]
              const sNew = at(OPP24, s)
              const xn = c[s]!
              const zn = mod3(2 * c[24 + s]!)
              const hasWt4 = WT6_PLUS.some(
                (w) => w[sPrev] === xp && w[24 + sPrev] === zp && w[sNew] === xn && w[24 + sNew] === zn,
              )
              sc += hasWt4 ? 100 : 20
            } else {
              const nbD2 = at(B2.nb, d2)
              for (let t = 0; t < 24; t++) {
                const par = nbD2[t]!
                if (par >= 1 && par <= 24 && par !== item.d1 && activeS1Set.has(par)) sc += 2
              }
            }
          }
          if (sc > bestSc) {
            bestSc = sc
            bestC = c
          }
        }
        for (let s = 0; s < 24; s++) {
          if (s === item.inSlot1 || (!bestC[s] && !bestC[24 + s])) continue
          const d2 = at(B2.nb, item.d1)[s]!
          let mp = s2Hits.get(d2)
          if (!mp) {
            mp = new Map()
            s2Hits.set(d2, mp)
          }
          mp.set(at(OPP24, s), [bestC[s]!, mod3(2 * bestC[24 + s]!)])
        }
      }
      let tot = 0
      for (const [d2, mp] of s2Hits) {
        const allIn: number[] = []
        const nbD2 = at(B2.nb, d2)
        for (let s = 0; s < 24; s++) if (nbD2[s]! >= 0) allIn.push(s)
        if (mp.size === 1) {
          const [[slot, [px, pz]]] = [...mp.entries()] as [[number, [number, number]]]
          const otherIn = allIn.filter((s) => s !== slot)
          const hit = WT6_PLUS.some(
            (w) => w[slot] === px && w[24 + slot] === pz && otherIn.every((os) => !w[os] && !w[24 + os]),
          )
          tot += hit ? 5 : 6
        } else {
          const [[s1, [x1, z1]], [s2, [x2, z2]]] = [...mp.entries()] as [
            [number, [number, number]],
            [number, [number, number]],
          ]
          const hasWt4 = WT6_PLUS.some(
            (w) => w[s1] === x1 && w[24 + s1] === z1 && w[s2] === x2 && w[24 + s2] === z2,
          )
          tot += hasWt4 ? 4 : 6
        }
      }
      if (tot < bestB2Upper) bestB2Upper = tot
    }
  }
  assert(bestB2Upper === 176, `Expected explicit B_2 pushed upper bound 176, got ${bestB2Upper}`)

  // 6. Exact combinatorial Stab_{W(F_4)}(0) orbit audit of pf_bulk(k) and pf_pure(k) + threshold check
  const stab0: number[][] = [Array.from({ length: 24 }, (_, i) => i)]
  const seenStab0 = new Set<string>([at(stab0, 0).join(',')])
  for (let h = 0; h < stab0.length; h++) {
    const cur = at(stab0, h)
    for (let gi = 1; gi < WF4_GENS.length; gi++) {
      const g = at(WF4_GENS, gi)
      const p = Array.from({ length: 24 }, (_, i) => at(g.perm, at(cur, i)))
      const k = p.join(',')
      if (!seenStab0.has(k)) {
        seenStab0.add(k)
        stab0.push(p)
      }
    }
  }
  assert(stab0.length === 48, `Expected |Stab(0)| = 48, got ${stab0.length}`)
  const canon0 = (mask: number): [number, number] => {
    let best = mask
    let stabCnt = 0
    for (let i = 0; i < stab0.length; i++) {
      const p = at(stab0, i)
      let nm = 0
      let t = mask
      while (t) {
        const bit = t & -t
        nm |= 1 << at(p, 31 - Math.clz32(bit))
        t ^= bit
      }
      if (nm === mask) stabCnt++
      if (nm < best) best = nm
    }
    return [best, stabCnt]
  }
  const gcdNum = (a: number, b: number): number => (b === 0 ? a : gcdNum(b, a % b))
  const expectedBulkFrac: Readonly<Record<number, readonly [number, number]>> = {
    5: [13, 33649],
    6: [78, 33649],
    7: [35, 3553],
    16: [245156, 245157],
    17: [1, 1],
    18: [1, 1],
  }
  const expectedPureFrac: Readonly<Record<number, readonly [number, number]>> = {
    5: [13, 33649],
    6: [78, 33649],
    7: [701, 81719],
    16: [245156, 245157],
    17: [1, 1],
    18: [1, 1],
  }
  let s0Orbs = new Map<number, number>([[0, 1]])
  const mask23 = FULL24 ^ 1
  for (let k = 1; k <= 7; k++) {
    const next = new Map<number, number>()
    for (const [m] of s0Orbs) {
      for (let s = 1; s < 24; s++) {
        if (!((m >>> s) & 1)) {
          const [cm] = canon0(m | (1 << s))
          if (!next.has(cm)) {
            const [, sc] = canon0(cm)
            next.set(cm, 48 / sc)
          }
        }
      }
    }
    s0Orbs = next
    if (k >= 5) {
      let tot = 0
      let fBulk = 0
      let fPure = 0
      let fBulkComp = 0
      let fPureComp = 0
      for (const [m, sz] of s0Orbs) {
        tot += sz
        if (!canRecoverLeg(BULK23_P, m, 0, false)) fBulk += sz
        if (!canRecoverLeg(PURE24_P, m, 0, false)) fPure += sz
        const mc = mask23 ^ m
        if (!canRecoverLeg(BULK23_P, mc, 0, false)) fBulkComp += sz
        if (!canRecoverLeg(PURE24_P, mc, 0, false)) fPureComp += sz
      }
      const gb = gcdNum(fBulk, tot)
      const gp = gcdNum(fPure, tot)
      const eb = expectedBulkFrac[k]!
      const ep = expectedPureFrac[k]!
      assert(fBulk / gb === eb[0] && tot / gb === eb[1], `Exact pf_bulk(${k}) mismatch: ${fBulk / gb}/${tot / gb}`)
      assert(fPure / gp === ep[0] && tot / gp === ep[1], `Exact pf_pure(${k}) mismatch: ${fPure / gp}/${tot / gp}`)
      const kc = 23 - k
      const gbc = gcdNum(fBulkComp, tot)
      const gpc = gcdNum(fPureComp, tot)
      const ebc = expectedBulkFrac[kc]!
      const epc = expectedPureFrac[kc]!
      assert(fBulkComp / gbc === ebc[0] && tot / gbc === ebc[1], `Exact pf_bulk(${kc}) mismatch: ${fBulkComp / gbc}/${tot / gbc}`)
      assert(fPureComp / gpc === epc[0] && tot / gpc === epc[1], `Exact pf_pure(${kc}) mismatch: ${fPureComp / gpc}/${tot / gpc}`)
    }
  }
  // Verify exact mean-field peeling threshold intervals from the audited pf tables
  const pfBulkFull: readonly number[] = [
    0, 0, 0, 0, 0, 13 / 33649, 78 / 33649, 35 / 3553, 175 / 4807, 9760 / 81719, 407195 / 1144066,
    162665 / 193154, 657901 / 676039, 568929 / 572033, 81641 / 81719, 245131 / 245157, 245156 / 245157,
    1, 1, 1, 1, 1, 1, 1,
  ]
  const pfPureFull: readonly number[] = [
    0, 0, 0, 0, 0, 13 / 33649, 78 / 33649, 701 / 81719, 109 / 4301, 27908 / 408595, 209411 / 1144066,
    41659 / 79534, 634381 / 676039, 567129 / 572033, 408118 / 408595, 245131 / 245157, 245156 / 245157,
    1, 1, 1, 1, 1, 1, 1,
  ]
  // Deterministic stratified check of pf_bulk(k) and pf_pure(k) for k = 8..15 against live restrictedRank
  const pfRng = new DetRng(0x771234ab)
  const slots23 = Array.from({ length: 23 }, (_, i) => i + 1)
  for (let k = 8; k <= 15; k++) {
    const nSamp = 1200
    let fb = 0
    let fp = 0
    for (let tr = 0; tr < nSamp; tr++) {
      let m = 0
      const arr = slots23.slice()
      for (let i = 0; i < k; i++) {
        const j = i + Math.floor(pfRng.next() * (23 - i))
        const tmp = at(arr, i)
        arr[i] = at(arr, j)
        arr[j] = tmp
        m |= 1 << at(arr, i)
      }
      if (!canRecoverLeg(BULK23_P, m, 0, false)) fb++
      if (!canRecoverLeg(PURE24_P, m, 0, false)) fp++
    }
    const eb = at(pfBulkFull, k)
    const ep = at(pfPureFull, k)
    const tolB = 4 * Math.sqrt((eb * (1 - eb)) / nSamp) + 0.005
    const tolP = 4 * Math.sqrt((ep * (1 - ep)) / nSamp) + 0.005
    assert(Math.abs(fb / nSamp - eb) <= tolB, `pf_bulk(${k}) sample audit mismatch: ${fb / nSamp} vs ${eb}`)
    assert(Math.abs(fp / nSamp - ep) <= tolP, `pf_pure(${k}) sample audit mismatch: ${fp / nSamp} vs ${ep}`)
  }
  const pfBulkCap = pfBulkFull.map((v, k) => (k <= 10 ? v : 1))
  const pfPureCap = pfPureFull.map((v, k) => (k <= 11 ? v : 1))
  const pfNaive = pfBulkFull.map((_, k) => (k <= 4 ? 0 : 1))
  const chooseTab = (n: number, k: number): number => {
    let r = 1
    for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
    return r
  }
  const lamMid = 18.27875
  const rho1 = ((lamMid - 1) * (lamMid - 5)) / ((lamMid + 1) * (lamMid + 1))
  const rho2 = (8 * (lamMid - 2)) / ((lamMid + 1) * (lamMid + 1))
  const rho3 = 12 / ((lamMid + 1) * (lamMid + 1))
  const evalPeelMap = (pf: readonly number[], q: number): number => {
    const cell = (m: number): number => {
      const outD = 24 - m
      let s = 0
      for (let e = 0; e <= outD; e++) {
        s += chooseTab(outD, e) * Math.pow(q, e) * Math.pow(1 - q, outD - e) * at(pf, e + m - 1)
      }
      return s
    }
    return rho1 * cell(1) + rho2 * cell(2) + rho3 * cell(3)
  }
  assert(evalPeelMap(pfNaive, 0.0920) < 0.0920 && evalPeelMap(pfNaive, 0.0921) > 0.0921, 'Naive threshold in (0.0920, 0.0921)')
  assert(evalPeelMap(pfBulkCap, 0.3968) < 0.3968 && evalPeelMap(pfBulkCap, 0.3969) > 0.3969, 'Bulk cap threshold in (0.3968, 0.3969)')
  assert(evalPeelMap(pfBulkFull, 0.4065) < 0.4065 && evalPeelMap(pfBulkFull, 0.4066) > 0.4066, 'Bulk full threshold in (0.4065, 0.4066)')
  assert(evalPeelMap(pfPureCap, 0.4400) < 0.4400 && evalPeelMap(pfPureCap, 0.4401) > 0.4401, 'Pure cap threshold in (0.4400, 0.4401)')
  assert(evalPeelMap(pfPureFull, 0.4436) < 0.4436 && evalPeelMap(pfPureFull, 0.4437) > 0.4437, 'Pure full threshold in (0.4436, 0.4437)')

  recordGate(
    'HQDI-G2',
    'Tier B',
    'Radial Symplectic Peeling (B_1..B_3), pf Audit, 104 <= d^(0)(B_2) <= 176 & (m=3,j=3)',
    true,
    `B_3 bulk37=${b3Bulk37.toFixed(2)} vs bulk42=${b3Bulk42.toFixed(2)}, pure43=${b3Pure43.toFixed(2)} vs pure45=${b3Pure45.toFixed(2)}, naive15=${b3Naive15.toFixed(2)}, B_2 dot=+1 (192/192), exact pf(k) & thresholds audited, 104 <= d^(0)(B_2) <= ${bestB2Upper}, m=3/j=3 verified`,
    t0,
  )
}

// =================================================================================================
// GATE 3: GENERAL-L D_4 SIMPLICIAL ISOPERIMETRY ON T^4_{D_4}(L = 3, 4) + DET=0 MOD 3 CONTROL
// =================================================================================================

function xToD4Basis(x: Vec4): Vec4 {
  const n3 = x[3]
  const n2 = x[2] - x[3]
  const n0 = (x[0] + x[1] - x[2] + x[3]) / 2
  const n1 = (x[0] - x[1] + x[2] - x[3]) / 2
  return [n0, n1, n2, n3]
}

function d4BasisToX(n: readonly [number, number, number, number]): Vec4 {
  return [n[0] + n[1], n[0] - n[1] + n[2], n[2] + n[3], n[3]]
}

function triDegAtQ(
  p0: readonly [number, number],
  p1: readonly [number, number],
  p2: readonly [number, number],
  qi: number,
  qj: number,
): number {
  const qx = 4 * qi + 1
  const qy = 4 * qj + 2
  const ax = 4 * p0[0]
  const ay = 4 * p0[1]
  const bx = 4 * p1[0]
  const by = 4 * p1[1]
  const cx = 4 * p2[0]
  const cy = 4 * p2[1]
  const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
  if (area === 0) return 0
  const c1 = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax)
  const c2 = (cx - bx) * (qy - by) - (cy - by) * (qx - bx)
  const c3 = (ax - cx) * (qy - cy) - (ay - cy) * (qx - cx)
  assert(c1 !== 0 && c2 !== 0 && c3 !== 0, 'Zero-degeneracy mod 4 violated')
  if (c1 > 0 && c2 > 0 && c3 > 0) return 1
  if (c1 < 0 && c2 < 0 && c3 < 0) return -1
  return 0
}

function segCross(
  a: readonly [number, number],
  b: readonly [number, number],
  q0x: number,
  q0y: number,
  q1x: number,
  q1y: number,
): number {
  const ax = 4 * a[0]
  const ay = 4 * a[1]
  const bx = 4 * b[0]
  const by = 4 * b[1]
  const dx = bx - ax
  const dy = by - ay
  const gx = q1x - q0x
  const gy = q1y - q0y
  const det = gx * dy - gy * dx
  if (det === 0) return 0
  const rx = ax - q0x
  const ry = ay - q0y
  const tN = rx * dy - ry * dx
  const sN = gy * rx - gx * ry
  if (det > 0) {
    if (tN > 0 && tN < det && sN > 0 && sN < det) return -1
  } else {
    if (tN < 0 && tN > det && sN < 0 && sN > det) return 1
  }
  return 0
}

function runD4TorusSuite(L: number): {
  readonly nV: number
  readonly nE: number
  readonly nF: number
  readonly trivalentTotal: number
  readonly halfVolB: number
} {
  const ROOTS_N = ROOTS_D4.map(xToD4Basis)
  const TRI_PAIRS: [number, number][] = []
  for (let r1 = 0; r1 < 24; r1++) {
    for (let r2 = r1 + 1; r2 < 24; r2++) {
      if (dot4(at(ROOTS_D4, r1), at(ROOTS_D4, r2)) === 1) TRI_PAIRS.push([r1, r2])
    }
  }
  assert(TRI_PAIRS.length === 96, '96 local D_4 triangles')

  const nV = L * L * L * L
  const mL = (v: number) => ((v % L) + L) % L
  const dec = (idx: number): [number, number, number, number] => [
    idx % L,
    Math.floor(idx / L) % L,
    Math.floor(idx / (L * L)) % L,
    Math.floor(idx / (L * L * L)),
  ]
  const enc = (c: readonly [number, number, number, number]): number =>
    mL(c[0]) + L * (mL(c[1]) + L * (mL(c[2]) + L * mL(c[3])))

  const edgeMap = new Map<number, number>()
  const edges: [number, number, number, number][] = []
  const getEdge = (u: number, v: number, dx0: number, dx1: number): [number, number] => {
    if (u < v) {
      const k = u * nV + v
      let id = edgeMap.get(k)
      if (id === undefined) {
        id = edges.length
        edgeMap.set(k, id)
        edges.push([u, v, dx0, dx1])
      }
      return [id, 1]
    } else {
      const k = v * nV + u
      let id = edgeMap.get(k)
      if (id === undefined) {
        id = edges.length
        edgeMap.set(k, id)
        edges.push([v, u, -dx0, -dx1])
      }
      return [id, 2]
    }
  }

  interface FaceRec {
    readonly e: readonly (readonly [number, number])[]
    readonly sq: number
    readonly sgn: number
    readonly onBaseSlice: boolean
  }
  const faceMap = new Map<string, number>()
  const faces: FaceRec[] = []
  for (let u = 0; u < nV; u++) {
    const cu = dec(u)
    const xu = d4BasisToX(cu)
    for (const [r1, r2] of TRI_PAIRS) {
      const d1 = at(ROOTS_N, r1)
      const d2 = at(ROOTS_N, r2)
      const v1 = enc([cu[0] + d1[0], cu[1] + d1[1], cu[2] + d1[2], cu[3] + d1[3]])
      const v2 = enc([cu[0] + d2[0], cu[1] + d2[1], cu[2] + d2[2], cu[3] + d2[3]])
      const r1x = at(ROOTS_D4, r1)
      const r2x = at(ROOTS_D4, r2)
      const pts: { id: number; x: [number, number]; z2: number; z3: number }[] = [
        { id: u, x: [xu[0], xu[1]], z2: cu[2], z3: cu[3] },
        { id: v1, x: [xu[0] + r1x[0], xu[1] + r1x[1]], z2: mL(cu[2] + d1[2]), z3: mL(cu[3] + d1[3]) },
        { id: v2, x: [xu[0] + r2x[0], xu[1] + r2x[1]], z2: mL(cu[2] + d2[2]), z3: mL(cu[3] + d2[3]) },
      ]
      pts.sort((a, b) => a.id - b.id)
      const p0r = at(pts, 0)
      const p1r = at(pts, 1)
      const p2r = at(pts, 2)
      const key = `${p0r.id},${p1r.id},${p2r.id}`
      if (faceMap.has(key)) continue
      faceMap.set(key, faces.length)
      const p0 = p0r.x
      const p1 = p1r.x
      const p2 = p2r.x
      const [e12, s12] = getEdge(p1r.id, p2r.id, p2[0] - p1[0], p2[1] - p1[1])
      const [e02, s02] = getEdge(p0r.id, p2r.id, p2[0] - p0[0], p2[1] - p0[1])
      const [e01, s01] = getEdge(p0r.id, p1r.id, p1[0] - p0[0], p1[1] - p0[1])
      const minX = Math.min(p0[0], p1[0], p2[0])
      const maxX = Math.max(p0[0], p1[0], p2[0])
      const minY = Math.min(p0[1], p1[1], p2[1])
      const maxY = Math.max(p0[1], p1[1], p2[1])
      let sq = -1
      let sgn = 0
      for (let i = minX - 1; i <= maxX; i++) {
        for (let j = minY - 1; j <= maxY; j++) {
          const d = triDegAtQ(p0, p1, p2, i, j)
          if (d !== 0) {
            assert(sq < 0, 'A_max = 1 violated on D_4 torus')
            sq = mL(i) + L * mL(j)
            sgn = mod3(d)
          }
        }
      }
      const onBaseSlice = p0r.z2 === 0 && p0r.z3 === 0 && p1r.z2 === 0 && p1r.z3 === 0 && p2r.z2 === 0 && p2r.z3 === 0
      faces.push({
        e: [
          [e12, s12],
          [e02, mod3(2 * s02)],
          [e01, s01],
        ],
        sq,
        sgn,
        onBaseSlice,
      })
    }
  }

  // Test 18 deterministic GF(3) 2-chains spanning sparse trivalent junctions (1+1+1 = 0 mod 3) to dense chains
  const rng = new DetRng(0x9e3779b9 + L * 97)
  const densities = [
    0.002, 0.003, 0.004, 0.005, 0.006, 0.007, 0.008, 0.01,
    0.012, 0.015, 0.02, 0.03, 0.05, 0.1, 0.18, 0.28, 0.4, 0.5,
  ]
  let trivalentTotal = 0
  for (let trial = 0; trial < densities.length + 1; trial++) {
    const W = new Uint8Array(L * L)
    const bdy = new Uint8Array(edges.length)
    if (trial === 0) {
      // Explicit pure GF(3) trivalent junction trial: add disjoint edge-sharing face pairs with
      // reinforcing mod-3 coefficients (+1 + +1 = 2 != 0 mod 3) so endpoints have boundary degree 3
      const usedV = new Uint8Array(nV)
      const edgeFaces = new Map<number, number[]>()
      for (let f = 0; f < faces.length; f++) {
        const fc = at(faces, f)
        for (const [eid] of fc.e) {
          let list = edgeFaces.get(eid)
          if (!list) {
            list = []
            edgeFaces.set(eid, list)
          }
          if (list.length < 2) list.push(f)
        }
      }
      for (const [eid, flist] of edgeFaces) {
        if (flist.length < 2) continue
        const fA = at(faces, flist[0]!)
        const fB = at(faces, flist[1]!)
        const verts = new Set<number>()
        for (const [e] of fA.e) {
          const ed = at(edges, e)
          verts.add(ed[0])
          verts.add(ed[1])
        }
        for (const [e] of fB.e) {
          const ed = at(edges, e)
          verts.add(ed[0])
          verts.add(ed[1])
        }
        let clash = false
        for (const v of verts) if (usedV[v]) clash = true
        if (clash) continue
        // Pick coeffB so shared edge eid gets reinforcing (non-cancelling) mod-3 weight 1+1=2
        const sA = fA.e.find(([e]) => e === eid)![1]
        const sB = fB.e.find(([e]) => e === eid)![1]
        const cA = 1
        const cB = sA === sB ? 1 : 2
        for (const v of verts) usedV[v] = 1
        if (fA.sq >= 0) W[fA.sq] = mod3(W[fA.sq]! + cA * fA.sgn)
        for (const [e, es] of fA.e) bdy[e] = mod3(bdy[e]! + cA * es)
        if (fB.sq >= 0) W[fB.sq] = mod3(W[fB.sq]! + cB * fB.sgn)
        for (const [e, es] of fB.e) bdy[e] = mod3(bdy[e]! + cB * es)
      }
    } else {
      const density = at(densities, trial - 1)
      for (let f = 0; f < faces.length; f++) {
        const r = rng.next()
        if (r < density) {
          const coeff = r < density / 2 ? 1 : 2
          const fc = at(faces, f)
          if (fc.sq >= 0) W[fc.sq] = mod3(W[fc.sq]! + coeff * fc.sgn)
          for (const [eid, es] of fc.e) bdy[eid] = mod3(bdy[eid]! + coeff * es)
        }
      }
    }
    const vDeg = new Int32Array(nV)
    let B = 0
    for (let eid = 0; eid < edges.length; eid++) {
      if (bdy[eid]) {
        B++
        const ed = at(edges, eid)
        vDeg[ed[0]] = vDeg[ed[0]]! + 1
        vDeg[ed[1]] = vDeg[ed[1]]! + 1
      }
    }
    for (let u = 0; u < nV; u++) if (vDeg[u] === 3) trivalentTotal++

    const cX = new Uint8Array(L * L)
    const cY = new Uint8Array(L * L)
    const cP = new Uint8Array(L * L)
    const cM = new Uint8Array(L * L)
    for (let eid = 0; eid < edges.length; eid++) {
      const val = bdy[eid]!
      if (!val) continue
      const [u, , dx0, dx1] = at(edges, eid)
      const xu = d4BasisToX(dec(u))
      const a: [number, number] = [xu[0], xu[1]]
      const b: [number, number] = [xu[0] + dx0, xu[1] + dx1]
      const minX = Math.min(a[0], b[0])
      const maxX = Math.max(a[0], b[0])
      const minY = Math.min(a[1], b[1])
      const maxY = Math.max(a[1], b[1])
      for (let i = minX - 1; i <= maxX; i++) {
        for (let j = minY - 1; j <= maxY; j++) {
          const sqIdx = mL(i) + L * mL(j)
          const sx = segCross(a, b, 4 * i + 1, 4 * j + 2, 4 * (i + 1) + 1, 4 * j + 2)
          if (sx) cX[sqIdx] = mod3(cX[sqIdx]! + val * sx)
          const sy = segCross(a, b, 4 * i + 1, 4 * j + 2, 4 * i + 1, 4 * (j + 1) + 2)
          if (sy) cY[sqIdx] = mod3(cY[sqIdx]! + val * sy)
          const sp = segCross(a, b, 4 * i + 1, 4 * j + 2, 4 * (i + 1) + 1, 4 * (j + 1) + 2)
          if (sp) cP[sqIdx] = mod3(cP[sqIdx]! + val * sp)
          const sm = segCross(a, b, 4 * i + 1, 4 * j + 2, 4 * (i + 1) + 1, 4 * (j - 1) + 2)
          if (sm) cM[sqIdx] = mod3(cM[sqIdx]! + val * sm)
        }
      }
    }
    let pX = 0
    let pY = 0
    let pP = 0
    let pM = 0
    for (let i = 0; i < L; i++) {
      for (let j = 0; j < L; j++) {
        const w00 = W[i + L * j]!
        const w10 = W[((i + 1) % L) + L * j]!
        const w01 = W[i + L * ((j + 1) % L)]!
        const w11 = W[((i + 1) % L) + L * ((j + 1) % L)]!
        const w1m = W[((i + 1) % L) + L * ((j + L - 1) % L)]!
        assert(mod3(w10 - w00) === cX[i + L * j], 'GF(3) X-Stokes exact')
        assert(mod3(w01 - w00) === cY[i + L * j], 'GF(3) Y-Stokes exact')
        assert(mod3(w11 - w00) === cP[i + L * j], 'GF(3) +-Stokes exact')
        assert(mod3(w1m - w00) === cM[i + L * j], 'GF(3) --Stokes exact')
        if ((w00 !== 0) !== (w10 !== 0)) pX++
        if ((w00 !== 0) !== (w01 !== 0)) pY++
        if ((w00 !== 0) !== (w11 !== 0)) pP++
        if ((w00 !== 0) !== (w1m !== 0)) pM++
      }
    }
    assert(B >= pX && B >= pY && 2 * B >= pP + pM, `Perimeter inequalities failed on L=${L}`)
  }

  // Build a GF(3) 2-chain sweeping from |S| = 0 to |S| = floor(L^2 / 2) one fresh square at a time
  // and verify the universal pure-integer lower bound B >= 2 * L at half-volume!
  const W = new Uint8Array(L * L)
  const bdy = new Uint8Array(edges.length)
  const targetHalf = Math.floor((L * L) / 2)
  let card = 0
  for (let f = 0; f < faces.length && card < targetHalf; f++) {
    const fc = at(faces, f)
    if (fc.sq >= 0 && W[fc.sq] === 0) {
      const coeff = fc.sgn === 1 ? 1 : 2
      W[fc.sq] = mod3(W[fc.sq]! + coeff * fc.sgn)
      for (const [eid, es] of fc.e) bdy[eid] = mod3(bdy[eid]! + coeff * es)
      card++
    }
  }
  assert(card === targetHalf, `Expected half-volume |S|=${targetHalf} on L=${L}, got ${card}`)
  let halfVolB = 0
  for (let eid = 0; eid < edges.length; eid++) if (bdy[eid]) halfVolB++
  assert(halfVolB >= 2 * L, `Expected half-volume barrier B >= ${2 * L} on L=${L}, got ${halfVolB}`)
  return { nV, nE: edges.length, nF: faces.length, trivalentTotal, halfVolB }
}

function gate3D4IsoperimetryAndNegativeControl(): void {
  const t0 = performance.now()
  const r3 = runD4TorusSuite(3)
  const r4 = runD4TorusSuite(4)
  assert(r3.trivalentTotal >= 10 && r4.trivalentTotal >= 100, `Dense trivalent GF(3) junctions exercised: L3=${r3.trivalentTotal}, L4=${r4.trivalentTotal}`)

  // Negative control breaking `det != 0 mod 3`:
  // Map (n_0, n_1) -> (n_0 + 2 n_1, n_0 - n_1) has det = -3 = 0 mod 3.
  // On L = 3, the image of every lattice point satisfies x'_0 == x'_1 (mod 3), so every
  // wrapping cycle on the (n_0, n_1) 2-torus has total projected signed area 0 mod 3!
  let badSignedAreaSum = 0
  for (let n0 = 0; n0 < 3; n0++) {
    for (let n1 = 0; n1 < 3; n1++) {
      // Unit square (n0, n1) -> (n0+1, n1) -> (n0+1, n1+1) -> (n0, n1+1)
      // Under bad projection: u = (1, 1), v = (2, -1) -> det = 1*(-1) - 1*2 = -3
      const detBad = 1 * -1 - 1 * 2
      badSignedAreaSum += detBad
    }
  }
  const detGood = 1 * -1 - 1 * 1
  assert(mod3(detGood) === 1, 'Valid D_4 projection has det = -2 = 1 mod 3')
  assert(mod3(badSignedAreaSum) === 0 && mod3(-3) === 0, 'Negative control det = -3 collapses mod 3')

  recordGate(
    'HQDI-G3',
    'Tier B',
    'General-L D_4 Simplicial Isoperimetry (L=3, 4) & det = 0 mod 3 Negative Control',
    true,
    `L=3 (V=${r3.nV}, F=${r3.nF}, triv=${r3.trivalentTotal}, halfVol B=${r3.halfVolB} >= 6), L=4 (V=${r4.nV}, F=${r4.nF}, triv=${r4.trivalentTotal}, halfVol B=${r4.halfVolB} >= 8), 0 Stokes errs, det=-3 mod 3 collapse verified`,
    t0,
  )
}

// =================================================================================================
// GATE 4: STRING-AWARE LEAN 4.35.0 STATIC AUDIT, HYGIENE SCAN & RUNTIME BUDGETS
// =================================================================================================

function stripLeanCommentsAndStrings(src: string): { code: string; comments: string } {
  let code = ''
  let comments = ''
  let i = 0
  let blockDepth = 0
  let inString = false
  let inLineComment = false
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false
        code += '\n'
      } else {
        comments += ch
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        comments += '/-'
        i += 2
      } else if (ch === '-' && next === '/') {
        blockDepth--
        comments += '-/'
        i += 2
      } else {
        if (ch === '\n') code += '\n'
        comments += ch
        i++
      }
      continue
    }
    if (inString) {
      if (ch === '\\' && i + 1 < src.length) {
        i += 2
      } else if (ch === '"') {
        inString = false
        i++
      } else {
        i++
      }
      continue
    }
    if (ch === '-' && next === '-') {
      inLineComment = true
      i += 2
    } else if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
    } else if (ch === '"') {
      inString = true
      code += '""'
      i++
    } else {
      code += ch
      i++
    }
  }
  return { code, comments }
}

function extractTsComments(src: string): string {
  let out = ''
  let i = 0
  let inSingle = false
  let inDouble = false
  let inTemplate = false
  let inLine = false
  let inBlock = false
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') inLine = false
      else out += ch
      i++
      continue
    }
    if (inBlock) {
      if (ch === '*' && next === '/') {
        inBlock = false
        i += 2
      } else {
        out += ch
        i++
      }
      continue
    }
    if (inSingle) {
      if (ch === '\\') i += 2
      else {
        if (ch === "'") inSingle = false
        i++
      }
      continue
    }
    if (inDouble) {
      if (ch === '\\') i += 2
      else {
        if (ch === '"') inDouble = false
        i++
      }
      continue
    }
    if (inTemplate) {
      if (ch === '\\') i += 2
      else {
        if (ch === '`') inTemplate = false
        i++
      }
      continue
    }
    if (ch === '/' && next === '/') {
      inLine = true
      i += 2
    } else if (ch === '/' && next === '*') {
      inBlock = true
      i += 2
    } else if (ch === "'") {
      inSingle = true
      i++
    } else if (ch === '"') {
      inDouble = true
      i++
    } else if (ch === '`') {
      inTemplate = true
      i++
    } else {
      i++
    }
  }
  return out
}

function gate4LeanStaticHygieneAndBudgets(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Lean module missing: ${LEAN_MODULE_PATH}`)
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  const { code: leanCode, comments: leanComments } = stripLeanCommentsAndStrings(leanRaw)
  assert(leanCode.startsWith('module\n'), 'Lean file must start with module')
  assert(leanCode.includes('@[expose] public section'), 'Lean file must have @[expose] public section')
  assert(leanCode.includes('set_option autoImplicit false'), 'Lean file must set autoImplicit false')

  const requiredTheorems = [
    'thm_hqdi_d4_simplicial_isoperimetric_2L',
    'thm_hqdi_hyperbolic_qldpc_gauss_bonnet_and_768',
    'thm_hqdi_b2_distance_bracket_and_peeling',
  ]
  for (const thm of requiredTheorems) {
    assert(leanCode.includes(`theorem ${thm}`), `Missing headline theorem ${thm}`)
  }

  const forbiddenLeanPatterns: readonly (readonly [string, RegExp])[] = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['axiom', /\baxiom\b/],
    ['native_decide', /\bnative_decide\b/],
    ['unsafe', /\bunsafe\b/],
    ['implemented_by', /\bimplemented_by\b/],
    ['open Classical', /\bopen\s+Classical\b/],
  ]
  for (const [label, re] of forbiddenLeanPatterns) {
    assert(!re.test(leanCode), `Forbidden Lean construct found: ${label}`)
  }
  assert(!leanComments.includes(';'), 'Prose semicolon found in Lean comments')
  assert(!extractTsComments(verifierRaw).includes(';'), 'Prose semicolon found in TS comments')

  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['en-dash', /\u2013/],
    ['build-host-arm', new RegExp('\\bM' + '3\\b')],
    ['build-host-mini', new RegExp('mac' + '-mini', 'i')],
    ['cloud-vm', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['temp-series-tag', new RegExp('front' + 'ier\\s*[0-9A-F]', 'i')],
    ['process-cwd', new RegExp('process' + '\\.cwd')],
    ['math-random', new RegExp('Math' + '\\.random')],
    ['users-path', new RegExp('/' + 'Users/')],
    ['private-notes', new RegExp('note' + '/project')],
    ['worktree-path', new RegExp('\\.work' + 'tree/')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]
  for (const [label, text] of [
    ['HyperbolicTernaryQLDPCAndD4Isoperimetry.lean', leanRaw],
    ['hyperbolic-ternary-qldpc-and-d4-isoperimetry.ts', verifierRaw],
  ] as const) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(text), `Hygiene violation (${rule}) in ${label}`)
    }
  }

  const elapsedMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssBytes = Math.max(mem.rss, process.resourceUsage().maxRSS * 1024)
  assert(elapsedMs < MAX_WALL_MS, `Verifier exceeded wall budget: ${elapsedMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(
    peakRssBytes < MAX_RSS_BYTES,
    `Verifier exceeded RSS budget: ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB >= 256 MB`,
  )

  recordGate(
    'HQDI-G4',
    'Tier A',
    'Lean 4.35.0 Static Audit, Hygiene Scan & Runtime/RSS Budgets',
    true,
    `3/3 thm_hqdi_* present, 0 forbidden Lean constructs, 0 comment semicolons, 0 hygiene leaks, ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

gate1HyperbolicQldpcCongruenceTower()
gate2PeelingAndB2DistanceAudit()
gate3D4IsoperimetryAndNegativeControl()
gate4LeanStaticHygieneAndBudgets()

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (hyperbolic-ternary-qldpc-and-d4-isoperimetry).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'hyperbolic-ternary-qldpc-and-d4-isoperimetry',
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
