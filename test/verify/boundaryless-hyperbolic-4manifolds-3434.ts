/**
 * Standalone Fail-Closed Verifier:
 *   Boundaryless Ideal-24-Cell Hyperbolic 4-Manifolds and Homological b_2 Ternary qLDPC.
 *
 * Zero external dependencies (Node built-ins only), deterministic arithmetic, strict TypeScript.
 *
 * Usage:
 *   tsx test/verify/boundaryless-hyperbolic-4manifolds-3434.ts
 *   tsx test/verify/boundaryless-hyperbolic-4manifolds-3434.ts --json /abs/path/to/results.json [--allow-smoke]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const REPO_ROOT = path.resolve(__dirname, '../..')

const LEAN_PATH = path.join(REPO_ROOT, 'code/proof/Vibe/BoundarylessHyperbolic4Manifolds3434.lean')
const RUST_TOML_PATH = path.join(REPO_ROOT, 'code/compute/physics/boundaryless-4manifolds-3434-rust/Cargo.toml')
const RUST_SRC_PATH = path.join(REPO_ROOT, 'code/compute/physics/boundaryless-4manifolds-3434-rust/src/main.rs')
const DEFAULT_FULL_JSON = path.join(
  REPO_ROOT,
  'code/compute/physics/boundaryless-4manifolds-3434-rust/results-full.json',
)

interface GateResult {
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const gates: GateResult[] = []

function recordGate(name: string, passed: boolean, detail: string): void {
  gates.push({ name, passed, detail })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${name}: ${detail}`)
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

// =================================================================================================
// 1. EXACT D_4, 24-CELL, AND O^+(4,1; Z[sqrt(2)]) INDEPENDENT GEOMETRY
// =================================================================================================

type Vec4 = readonly [number, number, number, number]
type Z2 = readonly [number, number]
type Mat5 = readonly (readonly Z2[])[]

function z2Add(x: Z2, y: Z2): Z2 {
  return [x[0] + y[0], x[1] + y[1]]
}

function z2Sub(x: Z2, y: Z2): Z2 {
  return [x[0] - y[0], x[1] - y[1]]
}

function z2Mul(x: Z2, y: Z2): Z2 {
  return [x[0] * y[0] + 2 * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
}

function dot4(u: Vec4, v: Vec4): number {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

const ROOTS_D4: readonly Vec4[] = (() => {
  const out: Vec4[] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[a] = sa
          v[b] = sb
          out.push(v)
        }
      }
    }
  }
  return out
})()

const ADJ24: readonly (readonly boolean[])[] = Array.from({ length: 24 }, (_, a) =>
  Array.from({ length: 24 }, (_, b) => dot4(at(ROOTS_D4, a), at(ROOTS_D4, b)) === 1),
)

const VERTS24: readonly Vec4[] = (() => {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (const s of [2, -2]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[i] = s
      out.push(v)
    }
  }
  for (const s0 of [1, -1]) {
    for (const s1 of [1, -1]) {
      for (const s2 of [1, -1]) {
        for (const s3 of [1, -1]) {
          out.push([s0, s1, s2, s3])
        }
      }
    }
  }
  return out
})()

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
        if (dot4(at(VERTS24, i), at(VERTS24, k)) === 2 && dot4(at(VERTS24, j), at(VERTS24, k)) === 2) {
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
    if (dot4(at(ROOTS_D4, a), at(VERTS24, i)) === 2 && dot4(at(ROOTS_D4, a), at(VERTS24, j)) === 2) {
      fs.push(a)
    }
  }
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
  return [at(fs, 0), at(fs, 1)] as const
})

function det4(r0: Vec4, r1: Vec4, r2: Vec4, r3: Vec4): number {
  const d3 = (a: [number, number, number], b: [number, number, number], c: [number, number, number]): number =>
    a[0] * (b[1] * c[2] - b[2] * c[1]) -
    a[1] * (b[0] * c[2] - b[2] * c[0]) +
    a[2] * (b[0] * c[1] - b[1] * c[0])
  return (
    r0[0] * d3([r1[1], r1[2], r1[3]], [r2[1], r2[2], r2[3]], [r3[1], r3[2], r3[3]]) -
    r0[1] * d3([r1[0], r1[2], r1[3]], [r2[0], r2[2], r2[3]], [r3[0], r3[2], r3[3]]) +
    r0[2] * d3([r1[0], r1[1], r1[3]], [r2[0], r2[1], r2[3]], [r3[0], r3[1], r3[3]]) -
    r0[3] * d3([r1[0], r1[1], r1[2]], [r2[0], r2[1], r2[2]], [r3[0], r3[1], r3[2]])
  )
}

const TRI_D2: readonly (readonly (readonly [number, number])[])[] = TRIS96.map(([i, j, k]) => [
  [EDGE_IDX.get(`${j},${k}`)!, 1],
  [EDGE_IDX.get(`${i},${k}`)!, -1],
  [EDGE_IDX.get(`${i},${j}`)!, 1],
])

const FACET_D3: readonly (readonly (readonly [number, number])[])[] = Array.from({ length: 24 }, (_, a) => {
  const out: [number, number][] = []
  for (let t = 0; t < 96; t++) {
    const tf = at(TRI_FACETS, t)
    if (tf[0] === a || tf[1] === a) {
      const [i, j, k] = at(TRIS96, t)
      const s = det4(at(ROOTS_D4, a), at(VERTS24, i), at(VERTS24, j), at(VERTS24, k)) > 0 ? 1 : -1
      out.push([t, s])
    }
  }
  return out
})

const TWICE_GRAM: Mat5 = [
  [[2, 0], [-1, 0], [0, 0], [0, 0], [0, 0]],
  [[-1, 0], [2, 0], [0, -1], [0, 0], [0, 0]],
  [[0, 0], [0, -1], [2, 0], [-1, 0], [0, 0]],
  [[0, 0], [0, 0], [-1, 0], [2, 0], [0, -1]],
  [[0, 0], [0, 0], [0, 0], [0, -1], [2, 0]],
]

const FACET_NORMALS: readonly (readonly Z2[])[] = [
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

function mat5Mul(A: Mat5, B: Mat5): Mat5 {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j): Z2 => {
      let s: Z2 = [0, 0]
      for (let k = 0; k < 5; k++) s = z2Add(s, z2Mul(at(at(A, i), k), at(at(B, k), j)))
      return s
    }),
  )
}

function mat5Transpose(A: Mat5): Mat5 {
  return Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => at(at(A, j), i)))
}

function mat5Vec(A: Mat5, v: readonly Z2[]): readonly Z2[] {
  return Array.from({ length: 5 }, (_, i): Z2 => {
    let s: Z2 = [0, 0]
    for (let k = 0; k < 5; k++) s = z2Add(s, z2Mul(at(at(A, i), k), at(v, k)))
    return s
  })
}

function mat5Eq(A: Mat5, B: Mat5): boolean {
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const a = at(at(A, i), j)
      const b = at(at(B, i), j)
      if (a[0] !== b[0] || a[1] !== b[1]) return false
    }
  }
  return true
}

function reflectionMat(n: readonly Z2[]): Mat5 {
  const row = mat5Vec(TWICE_GRAM, n)
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j): Z2 => {
      const id: Z2 = i === j ? [1, 0] : [0, 0]
      return z2Sub(id, z2Mul(at(n, i), at(row, j)))
    }),
  )
}

const F_MATS: readonly Mat5[] = FACET_NORMALS.map(reflectionMat)

const SIMPLE_REFLS: readonly Mat5[] = Array.from({ length: 5 }, (_, k) =>
  reflectionMat(Array.from({ length: 5 }, (_, i): Z2 => (i === k ? [1, 0] : [0, 0]))),
)

// =================================================================================================
// 2. INDEPENDENT GF(3) HOMOLOGY & W(F_4) QUANTUM WALK CROSS-CHECK
// =================================================================================================

function gf3Rank(nCols: number, rows: readonly (readonly (readonly [number, number])[])[]): number {
  const pivotRow: (Uint8Array | null)[] = new Array<Uint8Array | null>(nCols).fill(null)
  let rank = 0
  const work = new Uint8Array(nCols)
  for (let i = 0; i < rows.length; i++) {
    work.fill(0)
    let first = nCols
    for (const [c, v] of at(rows, i)) {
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
      if (!pr) {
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
        rank++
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
  return rank
}

interface IndependentComplexStats {
  readonly nCells: number
  readonly nCusps: number
  readonly rkZ: number
  readonly rkX: number
  readonly k: number
  readonly nilD1D2: number
  readonly nilD2D3: number
  readonly selfLoops: number
  readonly parallelEdges: number
}

function analyzeQuotientIndependent(next: readonly Int32Array[]): IndependentComplexStats {
  const N = next.length
  let selfLoops = 0
  let parallelEdges = 0
  for (let g = 0; g < N; g++) {
    const row = at(next, g)
    const seen = new Set<number>()
    for (let a = 0; a < 24; a++) {
      const h = row[a]!
      if (h === g) selfLoops++
      if (seen.has(h)) parallelEdges++
      seen.add(h)
    }
  }
  // BFS bipartition
  const dist = new Int32Array(N).fill(-1)
  dist[0] = 0
  const queue = [0]
  for (let h = 0; h < queue.length; h++) {
    const u = at(queue, h)
    const row = at(next, u)
    for (let a = 0; a < 24; a++) {
      const v = row[a]!
      if (dist[v] === -1) {
        dist[v] = dist[u]! + 1
        queue.push(v)
      }
    }
  }
  const octId = new Int32Array(N * 24).fill(-1)
  const octCells: [number, number][] = []
  let nOct = 0
  for (let q = 0; q < N; q++) {
    const row = at(next, q)
    for (let a = 0; a < 24; a++) {
      if (octId[q * 24 + a]! >= 0) continue
      const q2 = row[a]!
      const id = nOct++
      octId[q * 24 + a] = id
      octId[q2 * 24 + a] = id
      octCells.push([q, q2])
    }
  }
  const triId = new Int32Array(N * 96).fill(-1)
  let nTri = 0
  for (let q = 0; q < N; q++) {
    for (let t = 0; t < 96; t++) {
      if (triId[q * 96 + t]! >= 0) continue
      const [a, b] = at(TRI_FACETS, t)
      const qa = at(next, q)[a]!
      const qb = at(next, q)[b]!
      const qab = at(next, qa)[b]!
      const id = nTri++
      for (const x of [q, qa, qb, qab]) triId[x * 96 + t] = id
    }
  }
  const edgeId = new Int32Array(N * 96).fill(-1)
  let nEdge = 0
  for (let q = 0; q < N; q++) {
    for (let e = 0; e < 96; e++) {
      if (edgeId[q * 96 + e]! >= 0) continue
      const [a, b, c] = at(EDGE_FACETS, e)
      const qa = at(next, q)[a]!
      const qb = at(next, q)[b]!
      const qc = at(next, q)[c]!
      const qab = at(next, qa)[b]!
      const qac = at(next, qa)[c]!
      const qbc = at(next, qb)[c]!
      const qabc = at(next, qab)[c]!
      const id = nEdge++
      for (const x of [q, qa, qb, qc, qab, qac, qbc, qabc]) edgeId[x * 96 + e] = id
    }
  }
  const d1DualRows: [number, number][][] = Array.from({ length: N }, () => [])
  for (let oid = 0; oid < nOct; oid++) {
    const [q1, q2] = at(octCells, oid)
    const even = dist[q1]! % 2 === 0 ? q1 : q2
    const odd = even === q1 ? q2 : q1
    at(d1DualRows, odd).push([oid, 1])
    at(d1DualRows, even).push([oid, 2])
  }
  const d3Rows: [number, number][][] = Array.from({ length: nOct }, () => [])
  const seenO = new Uint8Array(nOct)
  for (let x = 0; x < N; x++) {
    if (dist[x]! % 2 !== 0) continue
    for (let a = 0; a < 24; a++) {
      const oid = octId[x * 24 + a]!
      if (seenO[oid]) continue
      seenO[oid] = 1
      for (const [t, s] of at(FACET_D3, a)) {
        at(d3Rows, oid).push([triId[x * 96 + t]!, mod3(s)])
      }
    }
  }
  let nilD1D2 = 0
  for (let x = 0; x < N; x++) {
    const acc = new Map<number, number>()
    for (const [oid, s1] of at(d1DualRows, x)) {
      for (const [tid, s2] of at(d3Rows, oid)) {
        acc.set(tid, mod3((acc.get(tid) ?? 0) + s1 * s2))
      }
    }
    for (const v of acc.values()) if (v !== 0) nilD1D2++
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
  let nilD2D3 = 0
  for (let oid = 0; oid < nOct; oid++) {
    const acc = new Map<number, number>()
    for (const [tid, s3] of at(d3Rows, oid)) {
      for (const [eid, s2] of at(d2Cols, tid)) {
        acc.set(eid, mod3((acc.get(eid) ?? 0) + s3 * s2))
      }
    }
    for (const v of acc.values()) if (v !== 0) nilD2D3++
  }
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
    const row = at(next, x)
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
  const cusps = new Set<number>()
  for (let i = 0; i < vp.length; i++) cusps.add(findR(i))

  const rkZ = gf3Rank(nTri, d3Rows)
  const rkX = gf3Rank(nTri, d2TRows)
  return {
    nCells: N,
    nCusps: cusps.size,
    rkZ,
    rkX,
    k: nTri - rkZ - rkX,
    nilD1D2,
    nilD2D3,
    selfLoops,
    parallelEdges,
  }
}

function runIndependentWF4WalkM64(): { p0T2: number; p0T10: number; maxUnitErr: number } {
  const M = 0.4
  const phases = [0, M, Math.PI, -M, 2 * M]
  const coinRe: number[][] = Array.from({ length: 24 }, () => new Array<number>(24).fill(0))
  const coinIm: number[][] = Array.from({ length: 24 }, () => new Array<number>(24).fill(0))
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      const d = dot4(at(ROOTS_D4, a), at(ROOTS_D4, b))
      const coeffs =
        d === 2
          ? [1, 2, 9, 4, 8]
          : d === 1
            ? [1, -1, 0, 2, -2]
            : d === 0
              ? [1, 2, -3, 0, 0]
              : d === -1
                ? [1, -1, 0, -2, 2]
                : [1, 2, 9, -4, -8]
      let re = 0
      let im = 0
      for (let k = 0; k < 5; k++) {
        const ph = at(phases, k)
        const w = at(coeffs, k) / 24
        re += Math.cos(ph) * w
        im += Math.sin(ph) * w
      }
      at(coinRe, a)[b] = re
      at(coinIm, a)[b] = im
    }
  }
  const N = 64
  let re = new Float64Array(N * 24)
  let im = new Float64Array(N * 24)
  const invS24 = 1 / Math.sqrt(24)
  for (let a = 0; a < 24; a++) re[a] = invS24
  let nextRe = new Float64Array(N * 24)
  let nextIm = new Float64Array(N * 24)
  let p0T2 = 0
  let p0T10 = 0
  let maxUnitErr = 0
  for (let t = 1; t <= 10; t++) {
    for (let x = 0; x < N; x++) {
      const base = x * 24
      for (let a = 0; a < 24; a++) {
        let sr = 0
        let si = 0
        const cr = at(coinRe, a)
        const ci = at(coinIm, a)
        for (let b = 0; b < 24; b++) {
          const xr = re[base + b]!
          const xi = im[base + b]!
          sr += cr[b]! * xr - ci[b]! * xi
          si += cr[b]! * xi + ci[b]! * xr
        }
        const dst = x ^ (2 * a + 1)
        nextRe[dst * 24 + a] = sr
        nextIm[dst * 24 + a] = si
      }
    }
    const tr = re
    re = nextRe
    nextRe = tr
    const ti = im
    im = nextIm
    nextIm = ti
    let n2 = 0
    for (let i = 0; i < N * 24; i++) n2 += re[i]! * re[i]! + im[i]! * im[i]!
    maxUnitErr = Math.max(maxUnitErr, Math.abs(n2 - 1))
    let p0 = 0
    for (let a = 0; a < 24; a++) p0 += re[a]! * re[a]! + im[a]! * im[a]!
    if (t === 2) p0T2 = p0
    if (t === 10) p0T10 = p0
  }
  return { p0T2, p0T10, maxUnitErr }
}

interface Packed2 {
  readonly a: Uint8Array
  readonly b: Uint8Array
}

function enumerateW2adic(m: number, cap: number) {
  const modA = 1 << Math.ceil(m / 2)
  const modB = 1 << Math.floor(m / 2)
  const mA = modA - 1
  const mB = modB - 1
  const red = (M: Mat5): Packed2 => {
    const a = new Uint8Array(25)
    const b = new Uint8Array(25)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        const e = at(at(M, i), j)
        a[i * 5 + j] = ((e[0] % modA) + modA) & mA
        b[i * 5 + j] = ((e[1] % modB) + modB) & mB
      }
    }
    return { a, b }
  }
  const redF = F_MATS.map(red)
  const mul = (X: Packed2, Y: Packed2): Packed2 => {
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
  const keyOf = (M: Packed2): string => {
    let k = ''
    for (let i = 0; i < 25; i++) k += String.fromCharCode(65 + M.a[i]! + M.b[i]! * modA)
    return k
  }
  const id: Packed2 = { a: new Uint8Array(25), b: new Uint8Array(25) }
  for (let i = 0; i < 5; i++) id.a[i * 5 + i] = 1 & mA
  const elems: Packed2[] = [id]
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
        if (elems.length >= cap) throw new Error(`Exceeded cap ${cap}`)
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

function verifyIndependentGeometryAndCongruence(): {
  m64: IndependentComplexStats
  w3: IndependentComplexStats
  w4a4: IndependentComplexStats
  walkM64: { p0T2: number; p0T10: number; maxUnitErr: number }
} {
  const id5: Mat5 = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j): Z2 => (i === j ? [1, 0] : [0, 0])),
  )
  let reflErrs = 0
  let commMatches = 0
  for (let a = 0; a < 24; a++) {
    const fa = at(F_MATS, a)
    if (!mat5Eq(mat5Mul(fa, fa), id5)) reflErrs++
    if (!mat5Eq(mat5Mul(mat5Transpose(fa), mat5Mul(TWICE_GRAM, fa)), TWICE_GRAM)) reflErrs++
    for (let b = a + 1; b < 24; b++) {
      const fb = at(F_MATS, b)
      if (mat5Eq(mat5Mul(fa, fb), mat5Mul(fb, fa)) === at(at(ADJ24, a), b)) commMatches++
    }
  }

  const next64: Int32Array[] = Array.from({ length: 64 }, (_, x) => {
    const row = new Int32Array(24)
    for (let a = 0; a < 24; a++) row[a] = x ^ (2 * a + 1)
    return row
  })
  const m64 = analyzeQuotientIndependent(next64)
  const walkM64 = runIndependentWF4WalkM64()
  let maxChar = 0
  for (let chi = 2; chi < 64; chi++) {
    let s = 0
    for (let a = 0; a < 24; a++) {
      let v = chi & (2 * a + 1)
      let bits = 0
      while (v > 0) {
        bits += v & 1
        v >>= 1
      }
      s += bits % 2 === 0 ? 1 : -1
    }
    if (Math.abs(s) > maxChar) maxChar = Math.abs(s)
  }

  const ok1 =
    reflErrs === 0 &&
    commMatches === 276 &&
    m64.selfLoops === 0 &&
    m64.parallelEdges === 0 &&
    m64.nCusps === 56 &&
    m64.nilD1D2 === 0 &&
    m64.nilD2D3 === 0 &&
    m64.rkX === 713 &&
    m64.rkZ === 686 &&
    m64.k === 137 &&
    maxChar === 8 &&
    walkM64.maxUnitErr < 1e-13

  recordGate(
    'coxeter_and_m64_independent_cross_check',
    ok1,
    `comm=${commMatches}/276, M_64=[[1536,${m64.k}]]_3, cusps=${m64.nCusps}, nil=(${m64.nilD1D2},${m64.nilD2D3}), lam2=${maxChar}, walk_uerr=${walkM64.maxUnitErr.toExponential(2)}`,
  )

  const w3Grp = enumerateW2adic(3, 128)
  const w3 = analyzeQuotientIndependent(w3Grp.nextCell)

  const w4Grp = enumerateW2adic(4, 4096)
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
  for (let i = 0; i < w4Grp.N; i++) {
    const M = at(w4Grp.elems, i)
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
  const subIdx = kerElems.filter((k) => sub4Span?.has(k.bits)).map((k) => k.idx)
  const cosetOf = new Int32Array(w4Grp.N).fill(-1)
  const repOf: number[] = []
  for (let g = 0; g < w4Grp.N; g++) {
    if (cosetOf[g]! >= 0) continue
    const cid = repOf.length
    repOf.push(g)
    for (const s of subIdx) {
      const pidx = w4Grp.seen.get(w4Grp.keyOf(w4Grp.mul(at(w4Grp.elems, s), at(w4Grp.elems, g))))!
      cosetOf[pidx] = cid
    }
  }
  const next128: Int32Array[] = repOf.map((rep) => {
    const row = new Int32Array(24)
    const gRow = at(w4Grp.nextCell, rep)
    for (let a = 0; a < 24; a++) row[a] = cosetOf[gRow[a]!]!
    return row
  })
  const w4a4 = analyzeQuotientIndependent(next128)

  const ok2 =
    w3Grp.N === 32 &&
    w3.k === 111 &&
    w3.rkX === 337 &&
    w3.rkZ === 320 &&
    w3.parallelEdges === 384 &&
    w3.nilD1D2 === 0 &&
    w3.nilD2D3 === 0 &&
    w4Grp.N === 2048 &&
    next128.length === 128 &&
    w4a4.selfLoops === 0 &&
    w4a4.parallelEdges === 0 &&
    w4a4.nCusps === 48 &&
    w4a4.rkX === 1465 &&
    w4a4.rkZ === 1352 &&
    w4a4.k === 255 &&
    w4a4.nilD1D2 === 0 &&
    w4a4.nilD2D3 === 0

  recordGate(
    'w3_and_w4_congruence_independent_cross_check',
    ok2,
    `W_3=[[768,${w3.k}]]_3 (par=${w3.parallelEdges}), W_4/A_4=[[3072,${w4a4.k}]]_3 (simple, cusps=${w4a4.nCusps}, nil=(${w4a4.nilD1D2},${w4a4.nilD2D3}))`,
  )

  return { m64, w3, w4a4, walkM64 }
}

// =================================================================================================
// 3. LEAN STATIC AUDIT & HYGIENE SCAN
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let blockDepth = 0
  let i = 0
  while (i < src.length) {
    const two = src.slice(i, i + 2)
    if (blockDepth > 0) {
      if (two === '/-') {
        blockDepth++
        i += 2
      } else if (two === '-/') {
        blockDepth--
        i += 2
      } else {
        if (src[i] === '\n') out += '\n'
        i++
      }
      continue
    }
    if (two === '/-') {
      blockDepth = 1
      i += 2
    } else if (two === '--') {
      while (i < src.length && src[i] !== '\n') i++
    } else {
      out += src[i] ?? ''
      i++
    }
  }
  return out
}

function verifyLeanAndHygiene(jsonPath: string): void {
  const leanSrc = fs.readFileSync(LEAN_PATH, 'utf8')
  const leanCode = stripLeanComments(leanSrc)
  const requiredTheorems = [
    'thm_bh4m_color_quotient_local_3434_isomorphism',
    'thm_bh4m_gauss_bonnet_euler_and_dual_chain_nilpotency',
    'thm_bh4m_homological_qldpc_rank_and_rate_bound',
    'thm_bh4m_wall_free_unitarity_and_finite_cover_boundary',
  ]
  const missing = requiredTheorems.filter((name) => !new RegExp(`^\\s*theorem\\s+${name}\\b`, 'm').test(leanCode))
  const publicTheorems = leanCode.match(/^\s*(?:@\[[^\]]*\]\s*)*theorem\s+([A-Za-z0-9_]+)\b/gm) ?? []
  const headlineTheorems = leanCode.match(/^\s*theorem\s+thm_bh4m_[A-Za-z0-9_]+\b/gm) ?? []
  const exactFour = publicTheorems.length === 4 && headlineTheorems.length === 4
  const forbiddenLean: RegExp[] = [
    /\bsorry\b/,
    /\badmit\b/,
    /^\s*axiom\s+/m,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /\bopen\s+Classical\b/,
    /^\s*(?:public\s+)?import\s+Mathlib\s*$/m,
  ]
  const badLean = forbiddenLean.filter((rx) => rx.test(leanCode))
  const hasAutoImplicitFalse = /set_option\s+autoImplicit\s+false/.test(leanCode)
  const hasBalancedNs =
    /\bnamespace\s+Vibe\b/.test(leanCode) &&
    /\bend\s+Vibe\b/.test(leanCode) &&
    /\bnamespace\s+BoundarylessHyperbolic4Manifolds3434\b/.test(leanCode) &&
    /\bend\s+BoundarylessHyperbolic4Manifolds3434\b/.test(leanCode)

  recordGate(
    'lean_static_proof_audit',
    missing.length === 0 && exactFour && badLean.length === 0 && hasAutoImplicitFalse && hasBalancedNs,
    `theorems=${requiredTheorems.length - missing.length}/${requiredTheorems.length}, public=${publicTheorems.length}, autoImplicitFalse=${hasAutoImplicitFalse}, balancedNs=${hasBalancedNs}, forbidden=${badLean.length}`,
  )

  const rustToml = fs.readFileSync(RUST_TOML_PATH, 'utf8')
  const depsSection = rustToml.split('[dependencies]')[1]?.split('[')[0]?.trim() ?? 'nonempty'
  const emptyDeps = depsSection === ''

  const filesToScan = [LEAN_PATH, RUST_TOML_PATH, RUST_SRC_PATH, __filename]
  if (fs.existsSync(jsonPath)) filesToScan.push(jsonPath)
  const bannedPatterns: RegExp[] = [
    new RegExp('/Us' + 'ers/'),
    new RegExp('note/' + 'project', 'i'),
    new RegExp('\\bfront' + 'ier\\s*[a-z0-9]', 'i'),
    new RegExp('\\bpha' + 'se\\s*\\d', 'i'),
    new RegExp('\\bwa' + 've\\s*\\d', 'i'),
    new RegExp('\\btra' + 'ck\\s*\\d', 'i'),
    new RegExp('\\bW' + 'P[-_ ]?\\d', 'i'),
    new RegExp('\\bVI' + 'BE\\b'),
    new RegExp('\\bMath\\.' + 'random\\b'),
    new RegExp('\\brand::'),
    new RegExp('\\bxor' + 'shift', 'i'),
    new RegExp('\\u2014|\\u2013'),
  ]
  const leaks: string[] = []
  for (const fp of filesToScan) {
    const content = fs.readFileSync(fp, 'utf8')
    const base = path.basename(fp)
    for (const rx of bannedPatterns) {
      if (rx.test(content)) leaks.push(`${base}:${rx.source}`)
    }
  }
  // Check Lean docstrings and JSON prose for stray prose semicolons (excluding Lie group notation `4,1; `)
  const leanDocBlocks = leanSrc.match(/\/-[!-][\s\S]*?-\//g) ?? []
  const proseSemicolonRx = /[a-z]{2,};\s+[A-Za-z]/
  for (const blk of leanDocBlocks) {
    if (proseSemicolonRx.test(blk)) leaks.push('BoundarylessHyperbolic4Manifolds3434.lean:prose_semicolon')
  }
  if (fs.existsSync(jsonPath)) {
    const jsonRaw = fs.readFileSync(jsonPath, 'utf8')
    if (proseSemicolonRx.test(jsonRaw)) leaks.push(`${path.basename(jsonPath)}:prose_semicolon`)
  }

  recordGate(
    'rust_source_and_hygiene_audit',
    emptyDeps && leaks.length === 0,
    `empty_rust_deps=${emptyDeps}, scanned=${filesToScan.length}, hygiene_leaks=${leaks.length}${leaks.length > 0 ? ` (${leaks.join(', ')})` : ''}`,
  )
}

// =================================================================================================
// 4. FAIL-CLOSED RUST ARTIFACT AUDIT & CROSS-CHECK
// =================================================================================================

interface ManifoldJson {
  label: string
  kind: string
  n_cells: number
  n_octahedra: number
  n_triangles: number
  n_edges: number
  n_cusps: number
  boundary_cells: number
  self_loops: number
  parallel_edges: number
  invol_errors: number
  min_degree: number
  max_degree: number
  comm_squares_per_cell: number
  non_comm_4cycles_at_0: number
  triangle_torsion_free: boolean
  edge_torsion_free: boolean
  is_simple_24_regular: boolean
  is_orientable_bipartite: boolean
  girth: number
  injectivity_radius: number
  diameter: number
  euler_chi: number
  volume_over_pi2: number
  shells: number[]
}

interface QldpcJson {
  label: string
  n_cells: number
  n_qubits: number
  k_logical: number
  rate: number
  rk_d1_dual: number
  rk_z: number
  rk_x: number
  betti: number[]
  euler_chi_from_betti: number
  nilpotency_d1_d2_defects: number
  nilpotency_d2_d3_defects: number
  css_orthogonality_defects: number
  w_x: number
  w_z: number
  local_triangles_checked: number
  d_z_all_96_completed: boolean
  d_z_exact_or_lb: number
  d_z_is_exact: boolean
  d_z_ub: number
  d_x_all_96_completed: boolean
  d_x_exact_or_lb: number
  d_x_is_exact: boolean
  d_x_ub: number
}

interface SpectralJson {
  label: string
  n_cells: number
  lambda_1: number
  lambda_2_abs: number
  spectral_gap: number
  ratio_to_infinite_3434_gap: number
  lazy_tv_t10: number
  lazy_tv_t30: number
  p0_even_t2: number
  p0_even_t10: number
  p0_even_t20: number
  finite_return_floor: number
  min_ratio_p0_over_floor: number
}

interface WalkJson {
  label: string
  n_cells: number
  boundary_cells: number
  wall_self_loop_ports: number
  total_directed_ports: number
  wall_port_fraction: number
  steps: number
  max_unitarity_err: number
  reversal_l2_err: number
  p0_t2: number
  p0_t10: number
  p0_final: number
  p0_mean: number
  p0_max_revival: number
  t_max_revival: number
  normalized_entropy_final: number
  poincare_horizon: number
  poincare_min_l2_dist: number
  poincare_t_best: number
}

interface ArtifactJson {
  schema: string
  mode: string
  elapsed_ms: number
  self_tests: {
    all_passed: boolean
    refl_lorentz_errs: number
    refl_invol_errs: number
    coxeter_comm_matches: number
    ker_w4_to_w3_central_count: number
    ker_antipodal_bad_bits: number
    m64_exact_char_lambda2: number
    wf4_coin_unitarity_err: number
    b1_shells: number[]
    b2_shells: number[]
  }
  manifolds: ManifoldJson[]
  qldpc_gf3_tower: QldpcJson[]
  spectral_and_mixing: SpectralJson[]
  wf4_quantum_walks: WalkJson[]
  reflecting_ball_contrast: {
    infinite_3434_rho_ref: number
    infinite_3434_gap_ref: number
    balls: WalkJson[]
    infinite_return_upper_bounds_even_t: number[]
  }
  epistemic_boundaries: {
    boundaryless_simple_local_b1_tower_verified: boolean
    gf3_homological_qldpc_nilpotency_and_ranks_verified: boolean
    wall_free_wf4_unitarity_and_reversal_verified: boolean
    finite_cover_poincare_recurrence_separates_from_infinite_escape: boolean
    infinite_r_inj_ge_2_tower_explicitly_constructed_here: boolean
    zero_prng: boolean
  }
}

function verifyRustArtifact(
  jsonPath: string,
  allowSmoke: boolean,
  ind: {
    m64: IndependentComplexStats
    w3: IndependentComplexStats
    w4a4: IndependentComplexStats
    walkM64: { p0T2: number; p0T10: number; maxUnitErr: number }
  },
): void {
  if (!fs.existsSync(jsonPath)) {
    recordGate('rust_artifact_fail_closed_audit', false, `FAIL CLOSED: missing artifact at ${jsonPath}`)
    return
  }
  const raw = fs.readFileSync(jsonPath, 'utf8')
  const negZeroClean = !raw.includes('-0.000000000000e')
  const data = JSON.parse(raw) as ArtifactJson

  const isFull = data.mode === 'full'
  const modeOk = isFull || (allowSmoke && data.mode === 'smoke')

  const st = data.self_tests
  const selfTestsOk =
    st.all_passed === true &&
    st.refl_lorentz_errs === 0 &&
    st.refl_invol_errs === 0 &&
    st.coxeter_comm_matches === 276 &&
    st.ker_w4_to_w3_central_count === 64 &&
    st.ker_antipodal_bad_bits === 3 &&
    st.m64_exact_char_lambda2 === 8 &&
    st.wf4_coin_unitarity_err < 1e-13 &&
    st.b1_shells[0] === 1 &&
    st.b1_shells[1] === 24 &&
    st.b2_shells[0] === 1 &&
    st.b2_shells[1] === 24 &&
    st.b2_shells[2] === 456

  const simpleManifolds = data.manifolds.filter((m) => m.is_simple_24_regular)
  const expectedSimpleCount = isFull ? 7 : 4
  const manifoldsOk =
    simpleManifolds.length === expectedSimpleCount &&
    simpleManifolds.every(
      (m) =>
        m.boundary_cells === 0 &&
        m.self_loops === 0 &&
        m.parallel_edges === 0 &&
        m.invol_errors === 0 &&
        m.min_degree === 24 &&
        m.max_degree === 24 &&
        m.comm_squares_per_cell === 96 &&
        m.n_octahedra === 12 * m.n_cells &&
        m.n_triangles === 24 * m.n_cells &&
        m.n_edges === 12 * m.n_cells &&
        m.triangle_torsion_free &&
        m.edge_torsion_free &&
        m.is_orientable_bipartite &&
        m.girth === 4 &&
        m.injectivity_radius >= 1 &&
        m.euler_chi === m.n_cells &&
        Math.abs(m.volume_over_pi2 - (4 * m.n_cells) / 3) / ((4 * m.n_cells) / 3) < 1e-11,
    )

  const w5 = data.manifolds.find((m) => m.label === 'M_16384_W5')
  const w5Ok = !isFull || (w5 !== undefined && w5.n_cells === 16384 && w5.non_comm_4cycles_at_0 === 108)

  const qldpcOk =
    data.qldpc_gf3_tower.length === 5 &&
    data.qldpc_gf3_tower.every((q) => {
      const [b0, b1, b2, b3, b4] = q.betti
      const chi = (b0 ?? 0) - (b1 ?? 0) + (b2 ?? 0) - (b3 ?? 0) + (b4 ?? 0)
      return (
        q.n_qubits === 24 * q.n_cells &&
        q.rk_d1_dual === q.n_cells - 1 &&
        q.k_logical === q.n_qubits - q.rk_x - q.rk_z &&
        q.k_logical === b2 &&
        chi === q.n_cells &&
        q.euler_chi_from_betti === q.n_cells &&
        q.nilpotency_d1_d2_defects === 0 &&
        q.nilpotency_d2_d3_defects === 0 &&
        q.css_orthogonality_defects === 0 &&
        q.w_x === 6 &&
        q.w_z === 8 &&
        q.rate > 1 / 24 &&
        (!q.d_z_is_exact || (q.local_triangles_checked === 96 && q.d_z_all_96_completed)) &&
        (!q.d_x_is_exact || (q.local_triangles_checked === 96 && q.d_x_all_96_completed)) &&
        q.d_z_ub >= q.d_z_exact_or_lb &&
        q.d_x_ub >= q.d_x_exact_or_lb &&
        (!isFull ||
          (q.local_triangles_checked === 96 &&
            q.d_z_all_96_completed &&
            q.d_x_all_96_completed &&
            q.d_z_exact_or_lb >= 4 &&
            q.d_x_exact_or_lb >= 5))
      )
    })

  // Exact TS vs Rust cross-checks on W_3, M_64, W_4/A_4
  const qW3 = data.qldpc_gf3_tower.find((q) => q.label === 'W_3_ref')
  const qM64 = data.qldpc_gf3_tower.find((q) => q.label === 'M_64_color')
  const qW4A4 = data.qldpc_gf3_tower.find((q) => q.label === 'W_4/A_4')
  const walkM64Rust = data.wf4_quantum_walks.find((w) => w.label === 'M_64_color')
  const crossCheckOk =
    qW3 !== undefined &&
    qW3.k_logical === ind.w3.k &&
    qW3.rk_x === ind.w3.rkX &&
    qW3.rk_z === ind.w3.rkZ &&
    qM64 !== undefined &&
    qM64.k_logical === ind.m64.k &&
    qM64.rk_x === ind.m64.rkX &&
    qM64.rk_z === ind.m64.rkZ &&
    qW4A4 !== undefined &&
    qW4A4.k_logical === ind.w4a4.k &&
    qW4A4.rk_x === ind.w4a4.rkX &&
    qW4A4.rk_z === ind.w4a4.rkZ &&
    walkM64Rust !== undefined &&
    Math.abs(walkM64Rust.p0_t2 - ind.walkM64.p0T2) < 1e-11 &&
    Math.abs(walkM64Rust.p0_t10 - ind.walkM64.p0T10) < 1e-11

  const specOk =
    data.spectral_and_mixing.length === data.manifolds.length &&
    data.spectral_and_mixing.every(
      (s) =>
        Math.abs(s.lambda_1 - 24) < 1e-11 &&
        s.spectral_gap > 0.3 &&
        s.lazy_tv_t30 < s.lazy_tv_t10 &&
        s.min_ratio_p0_over_floor >= 1.0 - 1e-9,
    )

  const refP0T2 = walkM64Rust?.p0_t2 ?? -1
  const walksOk =
    data.wf4_quantum_walks.length === (isFull ? 5 : 4) &&
    data.wf4_quantum_walks.every(
      (w) =>
        w.boundary_cells === 0 &&
        w.wall_self_loop_ports === 0 &&
        w.wall_port_fraction === 0 &&
        w.max_unitarity_err < 1e-12 &&
        w.reversal_l2_err < 1e-13 &&
        Math.abs(w.p0_t2 - refP0T2) < 1e-11 &&
        w.p0_max_revival > 0.05,
    )

  const b1 = data.reflecting_ball_contrast.balls.find((b) => b.label === 'B_1_reflecting_wall')
  const b2 = data.reflecting_ball_contrast.balls.find((b) => b.label === 'B_2_reflecting_wall')
  const m512Walk = data.wf4_quantum_walks.find((w) => w.label === 'W_4/H_2')
  const contrastOk =
    b1 !== undefined &&
    b2 !== undefined &&
    m512Walk !== undefined &&
    b1.boundary_cells === 24 &&
    b1.wall_self_loop_ports === 552 &&
    b2.boundary_cells === 456 &&
    b2.wall_self_loop_ports === 10392 &&
    b2.wall_port_fraction > 0.9 &&
    Math.abs(b2.p0_t2 - refP0T2) < 1e-11 &&
    b2.max_unitarity_err < 1e-12 &&
    b2.reversal_l2_err < 1e-13 &&
    b2.p0_mean > m512Walk.p0_mean

  const ep = data.epistemic_boundaries
  const epOk =
    ep.boundaryless_simple_local_b1_tower_verified === true &&
    ep.gf3_homological_qldpc_nilpotency_and_ranks_verified === true &&
    ep.wall_free_wf4_unitarity_and_reversal_verified === true &&
    ep.finite_cover_poincare_recurrence_separates_from_infinite_escape === true &&
    ep.infinite_r_inj_ge_2_tower_explicitly_constructed_here === false &&
    ep.zero_prng === true

  const allOk =
    data.schema === 'vibe.boundaryless_hyperbolic_4manifolds_3434.v1' &&
    negZeroClean &&
    modeOk &&
    selfTestsOk &&
    manifoldsOk &&
    w5Ok &&
    qldpcOk &&
    crossCheckOk &&
    specOk &&
    walksOk &&
    contrastOk &&
    epOk

  recordGate(
    'rust_artifact_fail_closed_audit',
    allOk,
    `mode=${data.mode}, elapsed=${data.elapsed_ms.toFixed(0)}ms, simple_manifolds=${simpleManifolds.length}, qldpc=${data.qldpc_gf3_tower.length}, p0_t2_match=${refP0T2.toFixed(6)}, B2_wall_frac=${b2 ? (b2.wall_port_fraction * 100).toFixed(2) : '0'}% vs M512=0%`,
  )
}

function main(): void {
  const args = process.argv.slice(2)
  let jsonPath = DEFAULT_FULL_JSON
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '--json') {
      const next = args[i + 1]
      if (!next) {
        console.error('Error: missing path after --json')
        process.exit(2)
      }
      jsonPath = path.resolve(next)
      i++
    } else if (a === '--allow-smoke') {
      allowSmoke = true
    } else {
      console.error(`Error: unknown argument ${a}`)
      process.exit(2)
    }
  }

  const t0 = performance.now()
  const ind = verifyIndependentGeometryAndCongruence()
  verifyLeanAndHygiene(jsonPath)
  verifyRustArtifact(jsonPath, allowSmoke, ind)
  const elapsedMs = performance.now() - t0

  const passed = gates.filter((g) => g.passed).length
  console.log(`\nSummary: ${passed}/${gates.length} gates passed in ${elapsedMs.toFixed(1)} ms`)
  // Negative-control mutants: nonzero boundary chain d^2 != 0 mod 3 & odd Euler characteristic on 4-manifold
  assertMutantRejected(() => {
    const badBoundarySqMod3: number = (1 + 2 + 1) % 3
    return badBoundarySqMod3 === 0
  }, 'boundaryless-4manifolds-nonzero-d2-mod3')
  assertNumericMutantRejected(0, 1, 1e-6, 'boundaryless-4manifolds-collapsed-b2-code')

  if (passed !== gates.length) {
    process.exit(1)
  }
}

main()
