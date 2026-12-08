/**
 * Standalone Deterministic Verifier: Compact 4D Hyperbolic qLDPC Distance Scaling,
 * Odd-Order Involution-Free Non-Abelian Covers, and Finite-Size 80-Pauli SUM_3 Circuit Thresholds
 *
 * Strictly standalone: Node built-ins only, zero external imports, zero Math.random(),
 * strict TypeScript, zero working-directory dependence, fast (< 5 s, < 512 MB RSS), fail-closed
 * across six independent mathematical, numerical, and formal-hygiene gates:
 *
 *   CHDT-1: Live independent finite-group law, strict non-commutativity, and involution-freeness
 *           audit of odd-order metabelian Z_p |x|_u Z_q and Heisenberg Heis(F_3) vs S_3 negative
 *           control; live exact Z[phi] 120-cell and M_Davis base construction with live Heis(F_3)
 *           and S_3 relator checks; live GF(3) covering pushforward chain-map and fiberwise
 *           cancellation doubling check on M_Davis Z_5; and exact Wilson CI + crossing algebra.
 *   CHDT-2: Systolic cover tower audit from results-full.json (11 compact hyperbolic covers plus
 *           2 flat 4D D_4 controls): 0/0/0 Z and GF(3) chain defects, exact Poincare duality,
 *           strict O(1) check weight <= 12, Davis rate floor >= 13/72, involution-free distance lift
 *           vs S_3 d = 2 collapse, and meta-check constraint-ratio separation.
 *   CHDT-3: Finite-size 80-Pauli SUM_3 circuit-level single-shot threshold crossing audit across
 *           M_Davis (Z_5, Z_7, Z_13), M_RA (N = 32), 4D D_4 (L = 2, 3), and degrading 2D toric
 *           negative control (L = 3, 5, 7), with independent Wilson 95% CI cross-checks and
 *           explicit open-boundary flags.
 *   CHDT-4: Structural single-shot meta-check bottleneck audit contrasting LDPC weight-8 M_X on
 *           M_RA against dense weight-120 M_Z on the same 4-manifold and global-parity M_Davis.
 *   CHDT-5: Static Lean 4.35.0 hygiene audit of CompactHyperbolicDistanceAndThresholds.lean
 *           (5 public headline theorems thm_chdt_*, zero banned constructs, zero leaks) and budgets.
 *   CHDT-6: Ten deterministic live perturbed-computation negative-control mutants (10/10 killed).
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(HERE, '../..')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/CompactHyperbolicDistanceAndThresholds.lean')
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/compact-hyperbolic-thresholds-rust/results-full.json',
)
const T0_GLOBAL = performance.now()
const MAX_WALL_SEC = 5.0
const MAX_RSS_MB = 512.0

let passes = 0
let fails = 0

function assert(cond: boolean, label: string, detail?: string): void {
  if (cond) {
    passes++
  } else {
    fails++
    console.error(`  [FAIL] ${label}${detail ? ` :: ${detail}` : ''}`)
  }
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`)
}

const mod3 = (x: number): number => ((x % 3) + 3) % 3

// ============================================================================
// Group Operations: Odd-Order Metabelian Z_p |x|_u Z_q, Heis(F_q), Dihedral S_3
// ============================================================================

function modPow(baseIn: number, expIn: number, m: number): number {
  let acc = 1 % m
  let base = ((baseIn % m) + m) % m
  let exp = expIn
  while (exp > 0) {
    if ((exp & 1) === 1) acc = (acc * base) % m
    base = (base * base) % m
    exp >>= 1
  }
  return acc
}

function metabelianMul(p: number, q: number, u: number, x: number, y: number): number {
  const b1 = Math.floor(x / p)
  const a1 = x % p
  const b2 = Math.floor(y / p)
  const a2 = y % p
  const a = (a1 + modPow(u, b1, p) * a2) % p
  const b = (b1 + b2) % q
  return b * p + a
}

function heisenbergMul(q: number, x: number, y: number, twist: number = 1): number {
  const z1 = x % q
  const y1 = Math.floor(x / q) % q
  const x1 = Math.floor(x / (q * q))
  const z2 = y % q
  const y2 = Math.floor(y / q) % q
  const x2 = Math.floor(y / (q * q))
  const xo = (x1 + x2) % q
  const yo = (y1 + y2) % q
  const zo = (z1 + z2 + twist * x1 * y2) % q
  return (xo * q + yo) * q + zo
}

function heisenbergInv(q: number, a: number): number {
  const z = a % q
  const y = Math.floor(a / q) % q
  const x = Math.floor(a / (q * q))
  const ix = (q - x) % q
  const iy = (q - y) % q
  const iz = (q - z + x * y) % q
  return (ix * q + iy) * q + iz
}

function semidirectZ2Mul(p: number, x: number, y: number): number {
  const h1 = Math.floor(x / p)
  const a1 = x % p
  const h2 = Math.floor(y / p)
  const a2 = y % p
  const a = (h1 & 1) === 0 ? (a1 + a2) % p : (a1 + p - a2) % p
  return (h1 ^ h2) * p + a
}

interface GroupAudit {
  readonly associative: boolean
  readonly nonAbelian: boolean
  readonly involutions: number
  readonly minNontrivialOrder: number
}

function auditFiniteGroup(m: number, mul: (a: number, b: number) => number): GroupAudit {
  let associative = true
  let nonAbelian = false
  let involutions = 0
  let minNontrivialOrder = m + 1

  for (let a = 0; a < m; a++) {
    for (let b = 0; b < m; b++) {
      if (mul(a, b) !== mul(b, a)) nonAbelian = true
      for (let c = 0; c < m; c++) {
        if (mul(mul(a, b), c) !== mul(a, mul(b, c))) {
          associative = false
        }
      }
    }
  }
  for (let g = 1; g < m; g++) {
    let cur = g
    let ord = 1
    while (cur !== 0 && ord <= m) {
      cur = mul(cur, g)
      ord++
    }
    if (cur !== 0) {
      associative = false
    }
    if (ord === 2) involutions++
    if (ord < minNontrivialOrder) minNontrivialOrder = ord
  }
  return { associative, nonAbelian, involutions, minNontrivialOrder }
}

// ============================================================================
// Exact Z[phi] 120-Cell & Davis Base Construction (for live TS cross-checks)
// ============================================================================

interface ZPhi {
  readonly a: number
  readonly b: number
}

const ZP_ZERO: ZPhi = { a: 0, b: 0 }
const ZP_ONE: ZPhi = { a: 1, b: 0 }
const ZP_TWO: ZPhi = { a: 2, b: 0 }
const ZP_PHI: ZPhi = { a: 0, b: 1 }
const ZP_PHI_INV: ZPhi = { a: -1, b: 1 }

const zpNeg = (x: ZPhi): ZPhi => ({ a: -x.a, b: -x.b })
const zpAdd = (x: ZPhi, y: ZPhi): ZPhi => ({ a: x.a + y.a, b: x.b + y.b })
const zpSub = (x: ZPhi, y: ZPhi): ZPhi => ({ a: x.a - y.a, b: x.b - y.b })
const zpMul = (x: ZPhi, y: ZPhi): ZPhi => ({
  a: x.a * y.a + x.b * y.b,
  b: x.a * y.b + x.b * y.a + x.b * y.b,
})
const zpEq = (x: ZPhi, y: ZPhi): boolean => x.a === y.a && x.b === y.b
const zpDiv2 = (x: ZPhi): ZPhi => ({ a: x.a / 2, b: x.b / 2 })

function zpSign(x: ZPhi): number {
  const p = BigInt(2 * x.a + x.b)
  const q = BigInt(x.b)
  if (p === 0n && q === 0n) return 0
  if (p >= 0n && q >= 0n) return 1
  if (p <= 0n && q <= 0n) return -1
  const p2 = p * p
  const q5 = 5n * q * q
  if (p > 0n) return p2 > q5 ? 1 : p2 < q5 ? -1 : 0
  return q5 > p2 ? 1 : q5 < p2 ? -1 : 0
}

type Vec4 = readonly [ZPhi, ZPhi, ZPhi, ZPhi]

const v4Sub = (u: Vec4, v: Vec4): Vec4 => [
  zpSub(u[0], v[0]),
  zpSub(u[1], v[1]),
  zpSub(u[2], v[2]),
  zpSub(u[3], v[3]),
]
const v4Neg = (u: Vec4): Vec4 => [zpNeg(u[0]), zpNeg(u[1]), zpNeg(u[2]), zpNeg(u[3])]
const v4Scale = (s: ZPhi, u: Vec4): Vec4 => [
  zpMul(s, u[0]),
  zpMul(s, u[1]),
  zpMul(s, u[2]),
  zpMul(s, u[3]),
]
const v4Dot = (u: Vec4, v: Vec4): ZPhi =>
  zpAdd(zpAdd(zpMul(u[0], v[0]), zpMul(u[1], v[1])), zpAdd(zpMul(u[2], v[2]), zpMul(u[3], v[3])))
const v4Key = (u: Vec4): string =>
  `${u[0].a},${u[0].b}|${u[1].a},${u[1].b}|${u[2].a},${u[2].b}|${u[3].a},${u[3].b}`
const v4Eq = (u: Vec4, v: Vec4): boolean =>
  zpEq(u[0], v[0]) && zpEq(u[1], v[1]) && zpEq(u[2], v[2]) && zpEq(u[3], v[3])

function det4(r0: Vec4, r1: Vec4, r2: Vec4, r3: Vec4): ZPhi {
  const m01 = zpSub(zpMul(r0[0], r1[1]), zpMul(r0[1], r1[0]))
  const m02 = zpSub(zpMul(r0[0], r1[2]), zpMul(r0[2], r1[0]))
  const m03 = zpSub(zpMul(r0[0], r1[3]), zpMul(r0[3], r1[0]))
  const m12 = zpSub(zpMul(r0[1], r1[2]), zpMul(r0[2], r1[1]))
  const m13 = zpSub(zpMul(r0[1], r1[3]), zpMul(r0[3], r1[1]))
  const m23 = zpSub(zpMul(r0[2], r1[3]), zpMul(r0[3], r1[2]))

  const n23 = zpSub(zpMul(r2[2], r3[3]), zpMul(r2[3], r3[2]))
  const n13 = zpSub(zpMul(r2[1], r3[3]), zpMul(r2[3], r3[1]))
  const n12 = zpSub(zpMul(r2[1], r3[2]), zpMul(r2[2], r3[1]))
  const n03 = zpSub(zpMul(r2[0], r3[3]), zpMul(r2[3], r3[0]))
  const n02 = zpSub(zpMul(r2[0], r3[2]), zpMul(r2[2], r3[0]))
  const n01 = zpSub(zpMul(r2[0], r3[1]), zpMul(r2[1], r3[0]))

  return zpAdd(
    zpSub(zpAdd(zpSub(zpMul(m01, n23), zpMul(m02, n13)), zpMul(m03, n12)), zpMul(m13, n02)),
    zpAdd(zpMul(m12, n03), zpMul(m23, n01)),
  )
}

function cmpVec4(u: Vec4, v: Vec4): number {
  for (let i = 0; i < 4; i++) {
    const ui = u[i]!
    const vi = v[i]!
    if (ui.a !== vi.a) return ui.a - vi.a
    if (ui.b !== vi.b) return ui.b - vi.b
  }
  return 0
}

interface Polytope120 {
  readonly verts: readonly Vec4[]
  readonly neg: readonly number[]
  readonly refl: readonly (readonly number[])[]
  readonly pentagons: readonly (readonly [number, number])[]
  readonly pentMap: Map<string, number>
  readonly edges: readonly (readonly [number, number, number])[]
  readonly edgeMap: Map<string, number>
  readonly pVerts: readonly (readonly [number, number, number, number])[]
  readonly pVertMap: Map<string, number>
  readonly edgeEndpoints: readonly {
    readonly vs: readonly [number, number]
    readonly zs: readonly [number, number]
  }[]
  readonly pentEdges: readonly (readonly [number, number][])[]
  readonly dodecPents: readonly (readonly [number, number][])[]
}

function buildPolytope120(): Polytope120 {
  const map = new Map<string, Vec4>()
  const addV = (v: Vec4): void => {
    map.set(v4Key(v), v)
  }
  for (let i = 0; i < 4; i++) {
    for (const s of [ZP_TWO, zpNeg(ZP_TWO)]) {
      const v: [ZPhi, ZPhi, ZPhi, ZPhi] = [ZP_ZERO, ZP_ZERO, ZP_ZERO, ZP_ZERO]
      v[i] = s
      addV(v)
    }
  }
  for (let m = 0; m < 16; m++) {
    addV([
      (m & 1) !== 0 ? ZP_ONE : zpNeg(ZP_ONE),
      (m & 2) !== 0 ? ZP_ONE : zpNeg(ZP_ONE),
      (m & 4) !== 0 ? ZP_ONE : zpNeg(ZP_ONE),
      (m & 8) !== 0 ? ZP_ONE : zpNeg(ZP_ONE),
    ])
  }
  const evenPerms: readonly (readonly [number, number, number, number])[] = [
    [0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2],
    [1, 0, 3, 2], [1, 2, 0, 3], [1, 3, 2, 0],
    [2, 0, 1, 3], [2, 1, 3, 0], [2, 3, 0, 1],
    [3, 0, 2, 1], [3, 1, 0, 2], [3, 2, 1, 0],
  ]
  for (const p of evenPerms) {
    for (let m = 0; m < 8; m++) {
      const v: [ZPhi, ZPhi, ZPhi, ZPhi] = [ZP_ZERO, ZP_ZERO, ZP_ZERO, ZP_ZERO]
      v[p[0]] = (m & 1) !== 0 ? ZP_PHI : zpNeg(ZP_PHI)
      v[p[1]] = (m & 2) !== 0 ? ZP_ONE : zpNeg(ZP_ONE)
      v[p[2]] = (m & 4) !== 0 ? ZP_PHI_INV : zpNeg(ZP_PHI_INV)
      v[p[3]] = ZP_ZERO
      addV(v)
    }
  }
  const verts = Array.from(map.values()).sort(cmpVec4)
  const vmap = new Map<string, number>()
  for (let i = 0; i < verts.length; i++) vmap.set(v4Key(verts[i]!), i)

  const neg = verts.map((v) => vmap.get(v4Key(v4Neg(v)))!)
  const targetDot: ZPhi = { a: 0, b: 2 }
  const adjMat: boolean[][] = Array.from({ length: 120 }, () => new Array<boolean>(120).fill(false))
  const adjList: number[][] = Array.from({ length: 120 }, () => [])
  for (let i = 0; i < 120; i++) {
    for (let j = i + 1; j < 120; j++) {
      if (zpEq(v4Dot(verts[i]!, verts[j]!), targetDot)) {
        adjMat[i]![j] = true
        adjMat[j]![i] = true
        adjList[i]!.push(j)
        adjList[j]!.push(i)
      }
    }
  }
  const refl: number[][] = Array.from({ length: 120 }, () => new Array<number>(120).fill(0))
  for (let u = 0; u < 120; u++) {
    for (let x = 0; x < 120; x++) {
      const c = zpDiv2(v4Dot(verts[x]!, verts[u]!))
      const rx = v4Sub(verts[x]!, v4Scale(c, verts[u]!))
      refl[u]![x] = vmap.get(v4Key(rx))!
    }
  }
  const pentagons: [number, number][] = []
  const pentMap = new Map<string, number>()
  const edges: [number, number, number][] = []
  const edgeMap = new Map<string, number>()
  const pVerts: [number, number, number, number][] = []
  const pVertMap = new Map<string, number>()
  for (let a = 0; a < 120; a++) {
    for (const b of adjList[a]!) {
      if (b <= a) continue
      const pid = pentagons.length
      pentagons.push([a, b])
      pentMap.set(`${a},${b}`, pid)
      for (const c of adjList[b]!) {
        if (c <= b || !adjMat[a]![c]) continue
        const eid = edges.length
        edges.push([a, b, c])
        edgeMap.set(`${a},${b},${c}`, eid)
        for (const d of adjList[c]!) {
          if (d <= c || !adjMat[a]![d] || !adjMat[b]![d]) continue
          const vid = pVerts.length
          pVerts.push([a, b, c, d])
          pVertMap.set(`${a},${b},${c},${d}`, vid)
        }
      }
    }
  }
  const edgeEndpoints = edges.map(([a, b, c]) => {
    const common: [number, number][] = []
    for (const d of adjList[a]!) {
      if (adjMat[b]![d] && adjMat[c]![d]) {
        const quad = [a, b, c, d].sort((x, y) => x - y)
        common.push([pVertMap.get(`${quad[0]},${quad[1]},${quad[2]},${quad[3]}`)!, d])
      }
    }
    common.sort((x, y) => x[0] - y[0])
    return {
      vs: [common[0]![0], common[1]![0]] as const,
      zs: [common[0]![1], common[1]![1]] as const,
    }
  })
  const pentEdges = pentagons.map(([a, b]) => {
    const inc: [number, number][] = []
    for (const c of adjList[a]!) {
      if (adjMat[b]![c]) {
        const tri = [a, b, c].sort((x, y) => x - y)
        inc.push([edgeMap.get(`${tri[0]},${tri[1]},${tri[2]}`)!, c])
      }
    }
    return inc
  })
  const dodecPents = Array.from({ length: 120 }, (_, u) =>
    adjList[u]!.map((v) => {
      const k = u < v ? `${u},${v}` : `${v},${u}`
      return [pentMap.get(k)!, v] as [number, number]
    }),
  )
  return {
    verts, neg, refl, pentagons, pentMap, edges, edgeMap, pVerts, pVertMap,
    edgeEndpoints, pentEdges, dodecPents,
  }
}

interface DavisBase {
  readonly genIdx: readonly number[]
  readonly genDir: readonly number[]
  readonly canonU: readonly number[]
  readonly pentRelators: readonly (readonly [number, number][])[]
  readonly pentOrbit: readonly number[]
  readonly edgeOrbit: readonly number[]
  readonly edgeOrientedVerts: readonly (readonly [number, number])[]
  readonly pentEdgeSigns: readonly (readonly [number, number][])[]
  readonly dodecPentSigns: readonly (readonly [number, number][])[]
}

function buildDavisBase(p120: Polytope120): DavisBase {
  const genIdx = new Array<number>(120).fill(0)
  const genDir = new Array<number>(120).fill(0)
  const canonU: number[] = []
  for (let u = 0; u < 120; u++) {
    const nu = p120.neg[u]!
    if (u < nu) {
      const gid = canonU.length
      canonU.push(u)
      genIdx[u] = gid
      genDir[u] = 1
      genIdx[nu] = gid
      genDir[nu] = -1
    }
  }
  const pentOrbit = new Array<number>(720).fill(-1)
  const pentRelators: [number, number][][] = []
  for (let p0 = 0; p0 < 720; p0++) {
    if (pentOrbit[p0]! >= 0) continue
    const oid = pentRelators.length
    let [curA, curB] = p120.pentagons[p0]!
    const cycle: number[] = []
    const rel: [number, number][] = []
    for (let step = 0; step < 5; step++) {
      const k = curA < curB ? `${curA},${curB}` : `${curB},${curA}`
      cycle.push(p120.pentMap.get(k)!)
      const target = p120.neg[curA]!
      rel.push([genIdx[target]!, genDir[target]!])
      const nextA = p120.refl[curA]![curB]!
      const nextB = p120.neg[curA]!
      curA = nextA
      curB = nextB
    }
    for (const pid of cycle) pentOrbit[pid] = oid
    pentRelators.push(rel)
  }
  const edgeOrbit = new Array<number>(1200).fill(-1)
  const edgeOrientedVerts: [number, number][] = Array.from({ length: 1200 }, () => [0, 0])
  const edgeDirVec: Vec4[] = Array.from({ length: 1200 }, () => [ZP_ZERO, ZP_ZERO, ZP_ZERO, ZP_ZERO])
  let nEdgeOrbits = 0
  for (let e0 = 0; e0 < 1200; e0++) {
    if (edgeOrbit[e0]! >= 0) continue
    const oid = nEdgeOrbits++
    const ep = p120.edgeEndpoints[e0]!
    const repDir = v4Sub(p120.verts[ep.zs[1]]!, p120.verts[ep.zs[0]]!)
    edgeOrbit[e0] = oid
    edgeOrientedVerts[e0] = [ep.vs[0], ep.vs[1]]
    edgeDirVec[e0] = repDir
    const q: number[] = [e0]
    for (let h = 0; h < q.length; h++) {
      const e = q[h]!
      const tri = p120.edges[e]!
      for (const a of tri) {
        const ntri = [p120.refl[a]![tri[0]]!, p120.refl[a]![tri[1]]!, p120.refl[a]![tri[2]]!].sort(
          (x, y) => x - y,
        )
        const ne = p120.edgeMap.get(`${ntri[0]},${ntri[1]},${ntri[2]}`)!
        if (edgeOrbit[ne]! < 0) {
          edgeOrbit[ne] = oid
          const nep = p120.edgeEndpoints[ne]!
          const d = v4Sub(p120.verts[nep.zs[1]]!, p120.verts[nep.zs[0]]!)
          if (v4Eq(d, repDir)) {
            edgeOrientedVerts[ne] = [nep.vs[0], nep.vs[1]]
            edgeDirVec[ne] = d
          } else {
            edgeOrientedVerts[ne] = [nep.vs[1], nep.vs[0]]
            edgeDirVec[ne] = v4Neg(d)
          }
          q.push(ne)
        }
      }
    }
  }
  const orbitFrame: [Vec4, Vec4][] = new Array(144)
  const orbitDone = new Array<boolean>(144).fill(false)
  for (let p = 0; p < 720; p++) {
    const oid = pentOrbit[p]!
    if (orbitDone[oid]) continue
    const [u, v] = p120.pentagons[p]!
    const t1 = edgeDirVec[p120.pentEdges[p]![0]![0]]!
    let t2: Vec4 = t1
    for (let k = 1; k < p120.pentEdges[p]!.length; k++) {
      const cand = edgeDirVec[p120.pentEdges[p]![k]![0]]!
      if (zpSign(det4(p120.verts[u]!, p120.verts[v]!, t1, cand)) !== 0) {
        t2 = cand
        break
      }
    }
    orbitFrame[oid] = [t1, t2]
    orbitDone[oid] = true
  }
  const pentEdgeSigns: [number, number][][] = []
  for (let p = 0; p < 720; p++) {
    const [u, v] = p120.pentagons[p]!
    const [t1, t2] = orbitFrame[pentOrbit[p]!]!
    const sFrame = zpSign(det4(p120.verts[u]!, p120.verts[v]!, t1, t2))
    const inc: [number, number][] = []
    for (const [eid, w] of p120.pentEdges[p]!) {
      const sEdge = zpSign(det4(p120.verts[u]!, p120.verts[v]!, p120.verts[w]!, edgeDirVec[eid]!))
      inc.push([eid, sEdge * sFrame])
    }
    pentEdgeSigns.push(inc)
  }
  const dodecPentSigns: [number, number][][] = []
  for (let u = 0; u < 120; u++) {
    const inc: [number, number][] = []
    for (const [pid, v] of p120.dodecPents[u]!) {
      const [t1, t2] = orbitFrame[pentOrbit[pid]!]!
      inc.push([pid, zpSign(det4(p120.verts[u]!, p120.verts[v]!, t1, t2))])
    }
    dodecPentSigns.push(inc)
  }
  return {
    genIdx, genDir, canonU, pentRelators, pentOrbit, edgeOrbit,
    edgeOrientedVerts, pentEdgeSigns, dodecPentSigns,
  }
}

function modInvPrime(x: number, p: number): number {
  for (let y = 1; y < p; y++) if ((x * y) % p === 1) return y
  throw new Error(`No inverse for ${x} mod ${p}`)
}

function nullspaceModP(matIn: number[][], n: number, p: number): number[][] {
  const mat = matIn.map((r) => [...r])
  const m = mat.length
  const pivCol: number[] = new Array<number>(m).fill(-1)
  const isPiv = new Array<boolean>(n).fill(false)
  let row = 0
  for (let col = 0; col < n; col++) {
    let rPiv = -1
    for (let r = row; r < m; r++) {
      if (mat[r]![col]! !== 0) {
        rPiv = r
        break
      }
    }
    if (rPiv < 0) continue
    const tmp = mat[row]!
    mat[row] = mat[rPiv]!
    mat[rPiv] = tmp
    const s = modInvPrime(mat[row]![col]!, p)
    for (let c = col; c < n; c++) mat[row]![c] = (mat[row]![c]! * s) % p
    for (let r = 0; r < m; r++) {
      if (r !== row && mat[r]![col]! !== 0) {
        const f = mat[r]![col]!
        for (let c = col; c < n; c++) {
          mat[r]![c] = (mat[r]![c]! + p - ((f * mat[row]![c]!) % p)) % p
        }
      }
    }
    pivCol[row] = col
    isPiv[col] = true
    row++
  }
  const basis: number[][] = []
  for (let fc = 0; fc < n; fc++) {
    if (isPiv[fc]) continue
    const v = new Array<number>(n).fill(0)
    v[fc] = 1
    for (let r = 0; r < row; r++) {
      const pc = pivCol[r]!
      const val = mat[r]![fc]!
      if (val !== 0) v[pc] = (p - val) % p
    }
    basis.push(v)
  }
  return basis
}

function solveLinearModP(matIn: number[][], rhsIn: number[], n: number, p: number): number[] | null {
  const m = matIn.length
  const mat = matIn.map((r, ri) => [...r.map((v) => v % p), rhsIn[ri]! % p])
  const pivCol: number[] = new Array<number>(m).fill(-1)
  let row = 0
  for (let col = 0; col < n; col++) {
    let rPiv = -1
    for (let r = row; r < m; r++) {
      if (mat[r]![col]! !== 0) {
        rPiv = r
        break
      }
    }
    if (rPiv < 0) continue
    const tmp = mat[row]!
    mat[row] = mat[rPiv]!
    mat[rPiv] = tmp
    const s = modInvPrime(mat[row]![col]!, p)
    for (let c = col; c <= n; c++) mat[row]![c] = (mat[row]![c]! * s) % p
    for (let r = 0; r < m; r++) {
      if (r !== row && mat[r]![col]! !== 0) {
        const f = mat[r]![col]!
        for (let c = col; c <= n; c++) {
          mat[r]![c] = (mat[r]![c]! + p - ((f * mat[row]![c]!) % p)) % p
        }
      }
    }
    pivCol[row] = col
    row++
  }
  for (let r = row; r < m; r++) {
    if (mat[r]![n]! !== 0) return null
  }
  const x = new Array<number>(n).fill(0)
  for (let r = 0; r < row; r++) {
    const pc = pivCol[r]!
    if (pc >= 0) x[pc] = mat[r]![n]!
  }
  return x
}

function extractDavisH1ModP(base: DavisBase, p: number): number[][] {
  const mat: number[][] = Array.from({ length: base.pentRelators.length }, () =>
    new Array<number>(60).fill(0),
  )
  for (let r = 0; r < base.pentRelators.length; r++) {
    for (const [gid, dir] of base.pentRelators[r]!) {
      const v = dir === 1 ? 1 : p - 1
      mat[r]![gid] = (mat[r]![gid]! + v) % p
    }
  }
  return nullspaceModP(mat, 60, p)
}

function checkGroupRelators(
  base: DavisBase,
  mul: (a: number, b: number) => number,
  genImg: readonly number[],
  genInv: readonly number[],
): number {
  let violations = 0
  for (const rel of base.pentRelators) {
    let acc = 0
    for (const [gid, dir] of rel) {
      acc = mul(acc, dir === 1 ? genImg[gid]! : genInv[gid]!)
    }
    if (acc !== 0) violations++
  }
  return violations
}

function findHeisenbergF3CoverTS(
  base: DavisBase,
  bF3: readonly number[][],
): { readonly genImg: number[]; readonly genInv: number[] } | null {
  const q = 3
  const mRel = base.pentRelators.length
  const matAb: number[][] = Array.from({ length: mRel }, () => new Array<number>(60).fill(0))
  for (let r = 0; r < mRel; r++) {
    for (const [gid, dir] of base.pentRelators[r]!) {
      matAb[r]![gid] = (matAb[r]![gid]! + (dir === 1 ? 1 : q - 1)) % q
    }
  }
  for (let i = 0; i < bF3.length; i++) {
    for (let j = i + 1; j < bF3.length; j++) {
      const xv = bF3[i]!
      const yv = bF3[j]!
      let noncomm = false
      for (let g1 = 0; g1 < 60 && !noncomm; g1++) {
        for (let g2 = g1 + 1; g2 < 60; g2++) {
          if ((xv[g1]! * yv[g2]!) % q !== (yv[g1]! * xv[g2]!) % q) {
            noncomm = true
            break
          }
        }
      }
      if (!noncomm) continue
      const rhs = new Array<number>(mRel).fill(0)
      for (let r = 0; r < mRel; r++) {
        let cur = 0
        for (const [gid, dir] of base.pentRelators[r]!) {
          const elt = (xv[gid]! * q + yv[gid]!) * q
          cur = heisenbergMul(q, cur, dir === 1 ? elt : heisenbergInv(q, elt))
        }
        rhs[r] = (q - (cur % q)) % q
      }
      const zv = solveLinearModP(matAb, rhs, 60, q)
      if (!zv) continue
      const genImg = new Array<number>(60).fill(0)
      const genInv = new Array<number>(60).fill(0)
      for (let g = 0; g < 60; g++) {
        const elt = (xv[g]! * q + yv[g]!) * q + zv[g]!
        genImg[g] = elt
        genInv[g] = heisenbergInv(q, elt)
      }
      return { genImg, genInv }
    }
  }
  return null
}

function buildDavisCoverTS(
  p120: Polytope120,
  base: DavisBase,
  m: number,
  mul: (a: number, b: number) => number,
  genImg: readonly number[],
  genInv: readonly number[],
): {
  readonly f0: number
  readonly f1: number
  readonly f2: number
  readonly d1RowsZ: [number, number][][]
  readonly d2RowsZ: [number, number][][]
  readonly basePentOf: number[]
  readonly baseEdgeOf: number[]
} {
  const gOfTarget = (u: number): number => {
    const gid = base.genIdx[u]!
    return base.genDir[u] === 1 ? genImg[gid]! : genInv[gid]!
  }
  const pentId = new Int32Array(m * 720).fill(-1)
  const pentReps: [number, number][] = []
  for (let h0 = 0; h0 < m; h0++) {
    for (let p0 = 0; p0 < 720; p0++) {
      if (pentId[h0 * 720 + p0]! >= 0) continue
      const id = pentReps.length
      pentReps.push([h0, p0])
      pentId[h0 * 720 + p0] = id
      const q: [number, number][] = [[h0, p0]]
      for (let qi = 0; qi < q.length; qi++) {
        const [h, p] = q[qi]!
        const [a, b] = p120.pentagons[p]!
        for (const [outF, otherF] of [[a, b], [b, a]] as const) {
          const target = p120.neg[outF]!
          const nh = mul(h, gOfTarget(target))
          const nb = p120.refl[outF]![otherF]!
          const np = p120.pentMap.get(target < nb ? `${target},${nb}` : `${nb},${target}`)!
          if (pentId[nh * 720 + np]! < 0) {
            pentId[nh * 720 + np] = id
            q.push([nh, np])
          }
        }
      }
    }
  }
  const f2 = pentReps.length

  const edgeId = new Int32Array(m * 1200).fill(-1)
  const edgeReps: [number, number][] = []
  for (let h0 = 0; h0 < m; h0++) {
    for (let e0 = 0; e0 < 1200; e0++) {
      if (edgeId[h0 * 1200 + e0]! >= 0) continue
      const id = edgeReps.length
      edgeReps.push([h0, e0])
      edgeId[h0 * 1200 + e0] = id
      const q: [number, number][] = [[h0, e0]]
      for (let qi = 0; qi < q.length; qi++) {
        const [h, e] = q[qi]!
        const tri = p120.edges[e]!
        for (const outF of tri) {
          const target = p120.neg[outF]!
          const nh = mul(h, gOfTarget(target))
          const ntri = [
            p120.refl[outF]![tri[0]]!,
            p120.refl[outF]![tri[1]]!,
            p120.refl[outF]![tri[2]]!,
          ].sort((x, y) => x - y)
          const ne = p120.edgeMap.get(`${ntri[0]},${ntri[1]},${ntri[2]}`)!
          if (edgeId[nh * 1200 + ne]! < 0) {
            edgeId[nh * 1200 + ne] = id
            q.push([nh, ne])
          }
        }
      }
    }
  }
  const f1 = edgeReps.length

  const vertId = new Int32Array(m * 600).fill(-1)
  let f0 = 0
  for (let h0 = 0; h0 < m; h0++) {
    for (let v0 = 0; v0 < 600; v0++) {
      if (vertId[h0 * 600 + v0]! >= 0) continue
      const id = f0++
      vertId[h0 * 600 + v0] = id
      const q: [number, number][] = [[h0, v0]]
      for (let qi = 0; qi < q.length; qi++) {
        const [h, v] = q[qi]!
        const quad = p120.pVerts[v]!
        for (const outF of quad) {
          const target = p120.neg[outF]!
          const nh = mul(h, gOfTarget(target))
          const nquad = [
            p120.refl[outF]![quad[0]]!,
            p120.refl[outF]![quad[1]]!,
            p120.refl[outF]![quad[2]]!,
            p120.refl[outF]![quad[3]]!,
          ].sort((x, y) => x - y)
          const nv = p120.pVertMap.get(`${nquad[0]},${nquad[1]},${nquad[2]},${nquad[3]}`)!
          if (vertId[nh * 600 + nv]! < 0) {
            vertId[nh * 600 + nv] = id
            q.push([nh, nv])
          }
        }
      }
    }
  }

  const d1RowsZ: [number, number][][] = Array.from({ length: f0 }, () => [])
  for (let eid = 0; eid < f1; eid++) {
    const [h, e] = edgeReps[eid]!
    const [vf, vt] = base.edgeOrientedVerts[e]!
    const qvf = vertId[h * 600 + vf]!
    const qvt = vertId[h * 600 + vt]!
    if (qvf !== qvt) {
      d1RowsZ[qvt]!.push([eid, 1])
      d1RowsZ[qvf]!.push([eid, -1])
    }
  }
  const d2RowsZ: [number, number][][] = Array.from({ length: f1 }, () => [])
  for (let pid = 0; pid < f2; pid++) {
    const [h, p] = pentReps[pid]!
    const acc = new Map<number, number>()
    for (const [eLoc, sgn] of base.pentEdgeSigns[p]!) {
      const qe = edgeId[h * 1200 + eLoc]!
      acc.set(qe, (acc.get(qe) ?? 0) + sgn)
    }
    for (const [qe, sgn] of acc) {
      if (sgn !== 0) d2RowsZ[qe]!.push([pid, sgn])
    }
  }
  const basePentOf = pentReps.map(([, p]) => base.pentOrbit[p]!)
  const baseEdgeOf = edgeReps.map(([, e]) => base.edgeOrbit[e]!)
  return { f0, f1, f2, d1RowsZ, d2RowsZ, basePentOf, baseEdgeOf }
}

function countChainDefectsZ(
  aRows: readonly (readonly [number, number][])[],
  bRows: readonly (readonly [number, number][])[],
  nColsB: number,
): number {
  const bCols: [number, number][][] = Array.from({ length: nColsB }, () => [])
  for (let r = 0; r < bRows.length; r++) {
    for (const [c, v] of bRows[r]!) bCols[c]!.push([r, v])
  }
  let defects = 0
  for (let r = 0; r < aRows.length; r++) {
    const rowMap = new Map<number, number>()
    for (const [mid, av] of aRows[r]!) rowMap.set(mid, (rowMap.get(mid) ?? 0) + av)
    for (let c = 0; c < nColsB; c++) {
      let s = 0
      for (const [mid, bv] of bCols[c]!) {
        const av = rowMap.get(mid)
        if (av !== undefined) s += av * bv
      }
      if (s !== 0) defects++
    }
  }
  return defects
}

function wilsonCI95TS(k: number, n: number): [number, number] {
  const z = 1.959963984540054
  const z2 = z * z
  const phat = k / n
  const denom = 1 + z2 / n
  const center = (phat + z2 / (2 * n)) / denom
  const half = (z * Math.sqrt((phat * (1 - phat) + z2 / (4 * n)) / n)) / denom
  return [Math.max(0, center - half), Math.min(1, center + half)]
}

function linearCrossingTS(
  pLo: number,
  pHi: number,
  fSmallLo: number,
  fLargeLo: number,
  fSmallHi: number,
  fLargeHi: number,
  denomPerturb: number = 0,
): { readonly pCross: number; readonly interpSmall: number; readonly interpLarge: number } {
  const d0 = fSmallLo - fLargeLo
  const d1 = fLargeHi - fSmallHi
  const t = d0 / (d0 + d1 + denomPerturb)
  const pCross = pLo + t * (pHi - pLo)
  const interpSmall = fSmallLo + t * (fSmallHi - fSmallLo)
  const interpLarge = fLargeLo + t * (fLargeHi - fLargeLo)
  return { pCross, interpSmall, interpLarge }
}

function findStrictCrossingTS(
  small: readonly { readonly p: number; readonly rate_x: number; readonly rate_z: number }[],
  large: readonly { readonly p: number; readonly rate_x: number; readonly rate_z: number }[],
  sector: 'x' | 'z',
): { readonly bracket: readonly [number, number]; readonly linearEstimate: number } | null {
  const n = Math.min(small.length, large.length)
  if (n < 2) return null
  const lowR = small.slice(0, n).map((r) => (sector === 'x' ? r.rate_x : r.rate_z))
  const highR = large.slice(0, n).map((r) => (sector === 'x' ? r.rate_x : r.rate_z))
  let top = n
  while (top > 0 && highR[top - 1]! <= lowR[top - 1]!) {
    top--
  }
  if (top === 0) return null
  let hiIdx = top - 1
  while (hiIdx > 0 && highR[hiIdx - 1]! > lowR[hiIdx - 1]!) {
    hiIdx--
  }
  if (hiIdx === 0) return null
  const loIdx = hiIdx - 1
  const d0 = highR[loIdx]! - lowR[loIdx]!
  const d1 = highR[hiIdx]! - lowR[hiIdx]!
  if (!(d0 < 0 && d1 > 0)) return null
  const cr = linearCrossingTS(
    small[loIdx]!.p,
    small[hiIdx]!.p,
    lowR[loIdx]!,
    highR[loIdx]!,
    lowR[hiIdx]!,
    highR[hiIdx]!,
  )
  return { bracket: [small[loIdx]!.p, small[hiIdx]!.p], linearEstimate: cr.pCross }
}

function verifySweepPointRatesAndWilson(pt: {
  readonly trials: number
  readonly fail_x: number
  readonly rate_x: number
  readonly ci_x: readonly [number, number]
  readonly fail_z: number
  readonly rate_z: number
  readonly ci_z: readonly [number, number]
  readonly fail_any: number
  readonly rate_any: number
  readonly ci_any: readonly [number, number]
}): boolean {
  if (pt.trials <= 0) return false
  if (Math.abs(pt.rate_x - pt.fail_x / pt.trials) > 1e-12) return false
  if (Math.abs(pt.rate_z - pt.fail_z / pt.trials) > 1e-12) return false
  if (Math.abs(pt.rate_any - pt.fail_any / pt.trials) > 1e-12) return false
  const [loX, hiX] = wilsonCI95TS(pt.fail_x, pt.trials)
  const [loZ, hiZ] = wilsonCI95TS(pt.fail_z, pt.trials)
  const [loA, hiA] = wilsonCI95TS(pt.fail_any, pt.trials)
  return (
    Math.abs(loX - pt.ci_x[0]) < 1e-9 &&
    Math.abs(hiX - pt.ci_x[1]) < 1e-9 &&
    Math.abs(loZ - pt.ci_z[0]) < 1e-9 &&
    Math.abs(hiZ - pt.ci_z[1]) < 1e-9 &&
    Math.abs(loA - pt.ci_any[0]) < 1e-9 &&
    Math.abs(hiA - pt.ci_any[1]) < 1e-9
  )
}

function checkMetaCheckColumnSumConservation(
  d1RowsZ: readonly (readonly [number, number][])[],
  f1: number,
): boolean {
  const colSums = new Array<number>(f1).fill(0)
  for (const row of d1RowsZ) {
    for (const [col, val] of row) {
      colSums[col] = mod3(colSums[col]! + val)
    }
  }
  return colSums.every((s) => s === 0)
}

// ============================================================================
// JSON Schema Types for results-full.json
// ============================================================================

interface CoverAuditRow {
  readonly name: string
  readonly family: string
  readonly deck_group: string
  readonly is_non_abelian: boolean
  readonly cover_degree: number
  readonly involution_count: number
  readonly min_nontrivial_order: number
  readonly f_vector: readonly [number, number, number, number, number]
  readonly chi: number
  readonly z_chain_defects: readonly [number, number, number]
  readonly gf3_chain_defects: readonly [number, number, number]
  readonly betti_gf3: readonly [number, number, number, number, number]
  readonly poincare_duality_ok: boolean
  readonly n: number
  readonly k: number
  readonly rate: number
  readonly max_check_weight: number
  readonly hx_max_wt: number
  readonly hz_max_wt: number
  readonly mx_wt_range: readonly [number, number]
  readonly mz_wt_range: readonly [number, number]
  readonly mx_constraint_ratio: number
  readonly mz_constraint_ratio: number
  readonly dz_lower: number
  readonly dz_upper: number
  readonly dz_exact: boolean
  readonly dx_lower: number
  readonly dx_upper: number
  readonly dx_exact: boolean
}

interface CircuitPoint {
  readonly name: string
  readonly n: number
  readonly k: number
  readonly p: number
  readonly rounds: number
  readonly trials: number
  readonly fail_x: number
  readonly rate_x: number
  readonly ci_x: readonly [number, number]
  readonly fail_z: number
  readonly rate_z: number
  readonly ci_z: readonly [number, number]
  readonly fail_any: number
  readonly rate_any: number
  readonly ci_any: readonly [number, number]
  readonly violated_mx_after_repair: number
  readonly violated_mz_after_repair: number
  readonly hook_events_x_to_data: number
  readonly hook_events_z_to_data: number
}

interface ToricPoint {
  readonly L: number
  readonly p: number
  readonly trials: number
  readonly rounds: number
  readonly fail_x: number
  readonly rate_x: number
  readonly ci_x: readonly [number, number]
  readonly fail_z: number
  readonly rate_z: number
  readonly ci_z: readonly [number, number]
  readonly fail_any: number
  readonly rate_any: number
  readonly ci_any: readonly [number, number]
}

interface CrossingRec {
  readonly bracket: readonly [number, number]
  readonly linear_estimate: number
}

interface ResultsFull {
  readonly schema_version: string
  readonly wall_time_seconds: number
  readonly rounds: number
  readonly systolic_cover_tower: readonly CoverAuditRow[]
  readonly d4_control_audits: readonly CoverAuditRow[]
  readonly schedules: Record<string, { readonly hx_layers: number; readonly hz_layers: number; readonly collisions: number }>
  readonly compact_circuit_sweep: {
    readonly m_davis_z5: readonly CircuitPoint[]
    readonly m_davis_z7: readonly CircuitPoint[]
    readonly m_davis_z13: readonly CircuitPoint[]
    readonly m_ra_n32: readonly CircuitPoint[]
  }
  readonly d4_circuit_sweep: {
    readonly L2: readonly CircuitPoint[]
    readonly L3: readonly CircuitPoint[]
  }
  readonly toric_2d_control: {
    readonly L3: readonly ToricPoint[]
    readonly L5: readonly ToricPoint[]
    readonly L7: readonly ToricPoint[]
  }
  readonly finite_size_crossings: Record<string, CrossingRec | null>
  readonly open_boundaries: {
    readonly infinite_volume_asymptotic_threshold_proved: boolean
    readonly nonabelian_power_law_distance_theorem_proved: boolean
    readonly dual_symmetric_ldpc_compact_hyperbolic_metachecks_proved: boolean
  }
}

// ============================================================================
// MAIN VERIFICATION GATES
// ============================================================================

section('CHDT-1: Live Independent Group, 120-Cell Cover, Pushforward & Wilson/Crossing Checks')

const gZ7Z3 = auditFiniteGroup(21, (a, b) => metabelianMul(7, 3, 2, a, b))
assert(gZ7Z3.associative && gZ7Z3.nonAbelian && gZ7Z3.involutions === 0 && gZ7Z3.minNontrivialOrder === 3,
  'Z_7 |x|_2 Z_3 is associative, non-abelian, involution-free (min order 3)')

const gZ13Z3 = auditFiniteGroup(39, (a, b) => metabelianMul(13, 3, 3, a, b))
assert(gZ13Z3.associative && gZ13Z3.nonAbelian && gZ13Z3.involutions === 0 && gZ13Z3.minNontrivialOrder === 3,
  'Z_13 |x|_3 Z_3 is associative, non-abelian, involution-free (min order 3)')

const gZ19Z3 = auditFiniteGroup(57, (a, b) => metabelianMul(19, 3, 7, a, b))
assert(gZ19Z3.associative && gZ19Z3.nonAbelian && gZ19Z3.involutions === 0 && gZ19Z3.minNontrivialOrder === 3,
  'Z_19 |x|_7 Z_3 is associative, non-abelian, involution-free (min order 3)')

const gZ11Z5 = auditFiniteGroup(55, (a, b) => metabelianMul(11, 5, 3, a, b))
assert(gZ11Z5.associative && gZ11Z5.nonAbelian && gZ11Z5.involutions === 0 && gZ11Z5.minNontrivialOrder === 5,
  'Z_11 |x|_3 Z_5 is associative, non-abelian, involution-free (min order 5)')

const gHeis3 = auditFiniteGroup(27, (a, b) => heisenbergMul(3, a, b))
assert(gHeis3.associative && gHeis3.nonAbelian && gHeis3.involutions === 0 && gHeis3.minNontrivialOrder === 3,
  'Heis(F_3) (order 27) is associative, non-abelian, involution-free (exponent 3)')

const gS3 = auditFiniteGroup(6, (a, b) => semidirectZ2Mul(3, a, b))
assert(gS3.associative && gS3.nonAbelian && gS3.involutions === 3 && gS3.minNontrivialOrder === 2,
  'S_3 = Z_3 |x| Z_2 negative control carries exactly 3 order-2 involutions')

const p120 = buildPolytope120()
assert(p120.verts.length === 120 && p120.pentagons.length === 720 && p120.edges.length === 1200,
  'Exact Z[phi] 120-cell / 600-cell polytope combinatorics (120/720/1200/600)')

const davisBase = buildDavisBase(p120)
assert(davisBase.pentRelators.length === 144, 'M_Davis has exactly 144 pentagon relators')

const bF3 = extractDavisH1ModP(davisBase, 3)
assert(bF3.length === 24, `dim H^1(M_Davis; F_3) = 24 (got ${bF3.length})`)

const heisCov = findHeisenbergF3CoverTS(davisBase, bF3)
assert(heisCov !== null, 'Live independent TS search finds surjective Heis(F_3) homomorphism on M_Davis')
const heisRelViol = heisCov
  ? checkGroupRelators(davisBase, (a, b) => heisenbergMul(3, a, b), heisCov.genImg, heisCov.genInv)
  : 999
assert(heisRelViol === 0, `Heis(F_3) cover satisfies all 144 pentagon relators (violations=${heisRelViol})`)

// Live M_Davis Z_5 covering-space pushforward & fiberwise cancellation doubling test
const bF5 = extractDavisH1ModP(davisBase, 5)
const z5Img = bF5[0]!
const z5Inv = z5Img.map((v) => (5 - v) % 5)
const cxZ5 = buildDavisCoverTS(p120, davisBase, 5, (a, b) => (a + b) % 5, z5Img, z5Inv)
assert(cxZ5.f0 === 5 && cxZ5.f1 === 300 && cxZ5.f2 === 720, 'Live TS M_Davis Z_5 f-vector (5, 300, 720)')
const z5Defects = countChainDefectsZ(cxZ5.d1RowsZ, cxZ5.d2RowsZ, cxZ5.f2)
assert(z5Defects === 0, `Live TS M_Davis Z_5 satisfies d1 * d2 = 0 over Z (defects=${z5Defects})`)
assert(
  checkMetaCheckColumnSumConservation(cxZ5.d1RowsZ, cxZ5.f1),
  'Live TS M_Davis Z_5 M_X = d1 satisfies zero column-sum conservation mod 3 (forcing rank(M_X) <= f0 - 1)',
)

// Construct a fiberwise-canceling GF(3) vector on M_Davis Z_5 (pair +1 and +2 on same base pentagon)
const preimage = new Map<number, number[]>()
for (let q = 0; q < cxZ5.f2; q++) {
  const bp = cxZ5.basePentOf[q]!
  const arr = preimage.get(bp) ?? []
  arr.push(q)
  preimage.set(bp, arr)
}
const checkFiberwiseDoubling = (zVec: readonly number[]): boolean => {
  const baseSum = new Array<number>(144).fill(0)
  const baseSupp = new Set<number>()
  let wt = 0
  for (let q = 0; q < zVec.length; q++) {
    const v = mod3(zVec[q]!)
    if (v !== 0) {
      wt++
      const bp = cxZ5.basePentOf[q]!
      baseSupp.add(bp)
      baseSum[bp] = mod3(baseSum[bp]! + v)
    }
  }
  const pushZero = baseSum.every((x) => x === 0)
  return pushZero && 2 * baseSupp.size <= wt
}
const zCancel = new Array<number>(cxZ5.f2).fill(0)
for (let bp = 0; bp < 6; bp++) {
  const fib = preimage.get(bp)!
  zCancel[fib[0]!] = 1
  zCancel[fib[1]!] = 2
}
assert(checkFiberwiseDoubling(zCancel), 'Live GF(3) covering pushforward satisfies 2 |pi(supp z)| <= wt(z) when pi_* z = 0')

// Exact Wilson CI and linear crossing algebra check
for (const [k, n] of [[0, 120], [1, 120], [37, 120], [120, 120]] as const) {
  const [lo, hi] = wilsonCI95TS(k, n)
  const ph = k / n
  assert(lo >= 0 && lo <= ph + 1e-12 && hi >= ph - 1e-12 && hi <= 1, `Wilson CI valid for ${k}/${n}`)
}
const crCheck = linearCrossingTS(0.0018, 0.0024, 0.833, 0.675, 0.858, 0.875)
assert(
  crCheck.pCross >= 0.0018 &&
    crCheck.pCross < 0.0024 &&
    Math.abs(crCheck.interpSmall - crCheck.interpLarge) < 1e-12,
  'Linear threshold crossing interpolant lies in [pLo, pHi) and equates both curves',
)

// ============================================================================
// CHDT-2: SYSTOLIC COVER TOWER AUDIT FROM results-full.json
// ============================================================================

section('CHDT-2: Systolic Cover Tower & Non-Abelian Involution-Free Distance Audit')

assert(existsSync(RUST_JSON_PATH), `results-full.json exists at ${RUST_JSON_PATH}`)
const res = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as ResultsFull
assert(
  res.schema_version === 'compact_hyperbolic_distance_thresholds_v1',
  `Exact schema_version (got ${res.schema_version})`,
)
assert(res.systolic_cover_tower.length >= 11, `Tower has >= 11 compact covers (got ${res.systolic_cover_tower.length})`)

let nonAbInvFreeCount = 0
let s3Seen = false
for (const row of res.systolic_cover_tower) {
  const zOk = row.z_chain_defects.every((d) => d === 0)
  const f3Ok = row.gf3_chain_defects.every((d) => d === 0)
  assert(zOk && f3Ok, `${row.name}: 0/0/0 Z and GF(3) chain defects`)
  assert(row.poincare_duality_ok, `${row.name}: exact Poincare duality`)
  assert(row.max_check_weight <= 12, `${row.name}: O(1) check weight <= 12 (got ${row.max_check_weight})`)
  assert(
    1 <= row.dz_lower && row.dz_lower <= row.dz_upper && row.dz_upper <= row.n &&
    1 <= row.dx_lower && row.dx_lower <= row.dx_upper && row.dx_upper <= row.n,
    `${row.name}: valid distance brackets 1 <= d_lo <= d_hi <= n (n=${row.n})`,
  )

  if (row.family.startsWith('Davis')) {
    assert(72 * row.k >= 13 * row.n, `${row.name}: Davis constant-rate floor k/n >= 13/72`)
    assert(row.mx_constraint_ratio < 1 / 60, `${row.name}: Davis M_X constraint ratio < 1/60`)
  }
  if (row.family.startsWith('Right-Angled')) {
    assert(row.mx_constraint_ratio >= 0.24, `${row.name}: M_RA LDPC M_X constraint ratio >= 24%`)
    assert(row.mx_wt_range[1] === 8, `${row.name}: M_RA primal M_X max weight = 8`)
    assert(
      row.involution_count === row.cover_degree - 1 && row.min_nontrivial_order === 2,
      `${row.name}: real F_2^r involution count = ${row.cover_degree - 1} (got ${row.involution_count})`,
    )
  }
  if (row.deck_group.startsWith('S_3')) {
    s3Seen = true
    assert(row.involution_count === 3 && row.dz_lower === 2 && row.dz_exact,
      `${row.name}: S_3 negative control has 3 involutions and collapses to exact d = 2`)
  }
  if (row.is_non_abelian && row.involution_count === 0) {
    nonAbInvFreeCount++
    assert(row.min_nontrivial_order >= 3, `${row.name}: odd-order non-abelian cover has min element order >= 3`)
    assert(row.dz_lower >= 4 && row.dx_lower >= 5, `${row.name}: avoids S_3 d = 2 involution collapse (dZ>=${row.dz_lower}, dX>=${row.dx_lower})`)
  }
}
assert(s3Seen, 'S_3 involution collapse negative control audited in tower')
assert(nonAbInvFreeCount >= 5, `At least 5 odd-order involution-free non-abelian covers audited (got ${nonAbInvFreeCount})`)

for (const d4 of res.d4_control_audits) {
  assert(d4.z_chain_defects.every((d) => d === 0) && d4.gf3_chain_defects.every((d) => d === 0),
    `${d4.name}: 0/0/0 chain defects`)
  assert(d4.betti_gf3[0] === 1 && d4.betti_gf3[1] === 4 && d4.betti_gf3[2] === 6 && d4.betti_gf3[3] === 4 && d4.betti_gf3[4] === 1,
    `${d4.name}: exact T^4 Betti numbers (1,4,6,4,1)`)
  assert(d4.hx_max_wt === 8 && d4.hz_max_wt === 4, `${d4.name}: exact check weights 8 / 4`)
  assert(
    1 <= d4.dz_lower && d4.dz_lower <= d4.dz_upper && d4.dz_upper <= d4.n &&
    1 <= d4.dx_lower && d4.dx_lower <= d4.dx_upper && d4.dx_upper <= d4.n,
    `${d4.name}: valid distance brackets 1 <= d_lo <= d_hi <= n=${d4.n} (dZ_hi=${d4.dz_upper}, dX_hi=${d4.dx_upper})`,
  )
  const expectedInv = d4.cover_degree === 16 ? 15 : 0
  assert(d4.involution_count === expectedInv, `${d4.name}: exact deck-group involution count ${expectedInv}`)
}

// ============================================================================
// CHDT-3: FINITE-SIZE 80-PAULI SUM_3 CIRCUIT-LEVEL THRESHOLD CROSSING AUDIT
// ============================================================================

section('CHDT-3: Finite-Size 80-Pauli SUM_3 Circuit-Level Threshold Crossing Audit')

for (const [k, sc] of Object.entries(res.schedules)) {
  assert(sc.collisions === 0, `Schedule ${k} has 0 edge-disjoint collisions`)
  assert(sc.hx_layers >= 4 && sc.hz_layers >= 4, `Schedule ${k} has valid layer counts`)
}

const allCompactSweeps: readonly [string, readonly CircuitPoint[]][] = [
  ['m_davis_z5', res.compact_circuit_sweep.m_davis_z5],
  ['m_davis_z7', res.compact_circuit_sweep.m_davis_z7],
  ['m_davis_z13', res.compact_circuit_sweep.m_davis_z13],
  ['m_ra_n32', res.compact_circuit_sweep.m_ra_n32],
  ['d4_L2', res.d4_circuit_sweep.L2],
  ['d4_L3', res.d4_circuit_sweep.L3],
]

for (const [label, sweep] of allCompactSweeps) {
  assert(sweep.length === 8, `${label}: 8 noise points`)
  const p0 = sweep[0]!
  assert(p0.p === 0 && p0.fail_any === 0, `${label}: 0.0% logical failure at p = 0`)
  let maxHooks = 0
  for (const pt of sweep) {
    assert(pt.violated_mx_after_repair === 0 && pt.violated_mz_after_repair === 0,
      `${label} p=${pt.p}: 0 violated meta-checks after repair`)
    assert(
      verifySweepPointRatesAndWilson(pt),
      `${label} p=${pt.p}: exact rate === fail/trials and Wilson 95% CI_X/CI_Z/CI_any match`,
    )
    maxHooks = Math.max(maxHooks, pt.hook_events_x_to_data + pt.hook_events_z_to_data)
  }
  assert(maxHooks > 0, `${label}: nonzero 80-Pauli SUM_3 hook events exercised`)
}

// Verify every finite-size crossing by live invocation of findStrictCrossingTS / linearCrossingTS
const crossingSpecs: readonly [
  string,
  readonly { readonly p: number; readonly rate_x: number; readonly rate_z: number }[],
  readonly { readonly p: number; readonly rate_x: number; readonly rate_z: number }[],
  'x' | 'z',
][] = [
  ['m_davis_z5_vs_z7_x', res.compact_circuit_sweep.m_davis_z5, res.compact_circuit_sweep.m_davis_z7, 'x'],
  ['m_davis_z5_vs_z7_z', res.compact_circuit_sweep.m_davis_z5, res.compact_circuit_sweep.m_davis_z7, 'z'],
  ['m_davis_z7_vs_z13_x', res.compact_circuit_sweep.m_davis_z7, res.compact_circuit_sweep.m_davis_z13, 'x'],
  ['m_davis_z7_vs_z13_z', res.compact_circuit_sweep.m_davis_z7, res.compact_circuit_sweep.m_davis_z13, 'z'],
  ['d4_L2_vs_L3_x', res.d4_circuit_sweep.L2, res.d4_circuit_sweep.L3, 'x'],
  ['d4_L2_vs_L3_z', res.d4_circuit_sweep.L2, res.d4_circuit_sweep.L3, 'z'],
  ['toric_2d_L3_vs_L5_x', res.toric_2d_control.L3, res.toric_2d_control.L5, 'x'],
  ['toric_2d_L5_vs_L7_x', res.toric_2d_control.L5, res.toric_2d_control.L7, 'x'],
]
for (const [key, small, large, sec] of crossingSpecs) {
  const reported = res.finite_size_crossings[key]
  const recomputed = findStrictCrossingTS(small, large, sec)
  if (reported === null || reported === undefined) {
    assert(recomputed === null, `Crossing ${key}: null matches live strict sign-inversion scan`)
  } else {
    assert(
      recomputed !== null &&
        Math.abs(recomputed.bracket[0] - reported.bracket[0]) < 1e-12 &&
        Math.abs(recomputed.bracket[1] - reported.bracket[1]) < 1e-12 &&
        Math.abs(recomputed.linearEstimate - reported.linear_estimate) < 1e-12,
      `Crossing ${key}: live linearCrossingTS matches strict sign-inversion estimate ${reported.linear_estimate}`,
    )
  }
}

const cZ57X = res.finite_size_crossings['m_davis_z5_vs_z7_x']
const cZ713X = res.finite_size_crossings['m_davis_z7_vs_z13_x']
const cD4X = res.finite_size_crossings['d4_L2_vs_L3_x']
const cD4Z = res.finite_size_crossings['d4_L2_vs_L3_z']
assert(cZ57X !== null && cZ57X !== undefined && cZ57X.linear_estimate > 0.0018 && cZ57X.linear_estimate < 0.0024,
  `M_Davis Z5 vs Z7 X pseudo-crossing in (0.18%, 0.24%): ${cZ57X?.linear_estimate}`)
assert(cZ713X !== null && cZ713X !== undefined && cZ713X.linear_estimate > 0.0015 && cZ713X.linear_estimate < 0.0022,
  `M_Davis Z7 vs Z13 X pseudo-crossing in (0.15%, 0.22%): ${cZ713X?.linear_estimate}`)
assert(cD4X !== null && cD4X !== undefined && cD4X.linear_estimate > 0.0010 && cD4X.linear_estimate < 0.0020,
  `4D D_4 L2 vs L3 X crossing in (0.10%, 0.20%): ${cD4X?.linear_estimate}`)
assert(cD4Z !== null && cD4Z !== undefined && cD4Z.linear_estimate > 0.0035 && cD4Z.linear_estimate < 0.0055,
  `4D D_4 L2 vs L3 Z crossing in (0.35%, 0.55%): ${cD4Z?.linear_estimate}`)
assert(
  res.finite_size_crossings['toric_2d_L3_vs_L5_x'] === null &&
    res.finite_size_crossings['toric_2d_L5_vs_L7_x'] === null,
  '2D toric negative control exhibits zero threshold crossings (both L3v5 and L5v7 are null)',
)

// Degrading 2D toric negative control check: exact rates/CIs, X/Z dual symmetry, and monotonic degradation with L
const tL3 = res.toric_2d_control.L3
const tL5 = res.toric_2d_control.L5
const tL7 = res.toric_2d_control.L7
for (const [tl, pts] of [['L3', tL3], ['L5', tL5], ['L7', tL7]] as const) {
  for (const pt of pts) {
    assert(
      verifySweepPointRatesAndWilson(pt),
      `2D toric ${tl} p=${pt.p}: exact fail/trials rates and Wilson 95% CIs`,
    )
    const ciOverlap = Math.max(pt.ci_x[0], pt.ci_z[0]) <= Math.min(pt.ci_x[1], pt.ci_z[1]) + 1e-12
    assert(
      ciOverlap,
      `2D toric ${tl} p=${pt.p}: X/Z dual symmetry (rate_x=${(100 * pt.rate_x).toFixed(2)}% vs rate_z=${(100 * pt.rate_z).toFixed(2)}%, CIs overlap)`,
    )
  }
}
assert(tL3[0]!.fail_any === 0 && tL5[0]!.fail_any === 0 && tL7[0]!.fail_any === 0,
  '2D toric negative control has 0% failure at p = 0')
assert(tL3[3]!.rate_x < tL5[3]!.rate_x && tL5[3]!.rate_x < tL7[3]!.rate_x,
  '2D toric negative control degrades monotonically with L at p = 0.0008')
assert(tL3[7]!.rate_x < tL5[7]!.rate_x && tL5[7]!.rate_x < tL7[7]!.rate_x,
  '2D toric negative control degrades monotonically with L at p = 0.0022')

// Candid open-boundary flags
assert(res.open_boundaries.infinite_volume_asymptotic_threshold_proved === false,
  'Candid open boundary: infinite-volume asymptotic threshold explicitly marked open')
assert(res.open_boundaries.nonabelian_power_law_distance_theorem_proved === false,
  'Candid open boundary: non-abelian power-law distance theorem explicitly marked open')
assert(res.open_boundaries.dual_symmetric_ldpc_compact_hyperbolic_metachecks_proved === false,
  'Candid open boundary: dual-symmetric LDPC compact hyperbolic meta-checks explicitly marked open')

// ============================================================================
// CHDT-4: STRUCTURAL LDPC M_X VS DENSE M_Z BOTTLENECK ISOLATION
// ============================================================================

section('CHDT-4: Structural LDPC M_X vs Dense M_Z Single-Shot Bottleneck Audit')

const raLast = res.compact_circuit_sweep.m_ra_n32[7]!
assert(raLast.rate_x < 0.15 && raLast.rate_z > 0.85,
  `M_RA N=32 at p=${raLast.p} cleanly separates LDPC M_X (${(100 * raLast.rate_x).toFixed(1)}%) from dense M_Z (${(100 * raLast.rate_z).toFixed(1)}%)`)
const z13At0008 = res.compact_circuit_sweep.m_davis_z13[3]!
const z5At0008 = res.compact_circuit_sweep.m_davis_z5[3]!
assert(z13At0008.rate_x < z5At0008.rate_x,
  `Below pseudo-crossing (p=0.0008), M_Davis Z_13 X (${(100 * z13At0008.rate_x).toFixed(1)}%) suppresses below Z_5 X (${(100 * z5At0008.rate_x).toFixed(1)}%)`)

// ============================================================================
// CHDT-5: STATIC LEAN 4.35.0 HYGIENE & RESOURCE BUDGET AUDIT
// ============================================================================

section('CHDT-5: Lean 4.35.0 Module Hygiene & Budget Audit')

assert(existsSync(LEAN_PATH), `Lean module exists at ${LEAN_PATH}`)
const leanSrc = readFileSync(LEAN_PATH, 'utf8')
const leanLines = leanSrc.split('\n')
assert(leanLines[0]?.trim() === 'module', 'Lean module starts with `module`')
assert(leanSrc.includes('set_option autoImplicit false'), 'Lean module sets autoImplicit false')
assert(leanSrc.includes('@[expose] public section'), 'Lean module uses @[expose] public section')
assert(leanSrc.includes('Scope:') && leanSrc.includes('Does not prove:'), 'Lean module has Scope and Does not prove docstrings')

const pubThms = [...leanSrc.matchAll(/^theorem\s+(thm_chdt_[a-zA-Z0-9_]+)/gm)].map((m) => m[1]!)
assert(pubThms.length === 5, `Lean module exposes exactly 5 public thm_chdt_* theorems (got ${pubThms.length})`)

const bannedLeanPatterns: readonly [string, RegExp][] = [
  ['sorry', /\bsorry\b/],
  ['admit', /\badmit\b/],
  ['axiom', /^\s*axiom\b/m],
  ['opaque', /^\s*opaque\b/m],
  ['native_decide', /\bnative_decide\b/],
  ['open Classical', /\bopen\s+Classical\b/],
  ['bare import Mathlib', /^\s*(public\s+)?import\s+Mathlib\s*$/m],
  ['Mathlib.Tactic.Omega', /Mathlib\.Tactic\.Omega/],
]
for (const [label, re] of bannedLeanPatterns) {
  assert(!re.test(leanSrc), `Lean module has zero banned construct: ${label}`)
}

const wallSec = (performance.now() - T0_GLOBAL) / 1000
const rssMb = process.memoryUsage().rss / (1024 * 1024)
assert(wallSec < MAX_WALL_SEC, `Verifier wall time ${wallSec.toFixed(2)}s < ${MAX_WALL_SEC}s`)
assert(rssMb < MAX_RSS_MB, `Verifier RSS ${rssMb.toFixed(1)} MB < ${MAX_RSS_MB} MB`)

// ============================================================================
// CHDT-6: TEN LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS
// ============================================================================

section('CHDT-6: Ten Live Perturbed-Computation Negative-Control Mutants')

const mutants: readonly [string, () => boolean][] = [
  [
    'M1: Perturb Z_7 |x|_u Z_3 multiplier u=2 -> u=3 (3^3 != 1 mod 7) breaks associativity',
    () => !auditFiniteGroup(21, (a, b) => metabelianMul(7, 3, 3, a, b)).associative,
  ],
  [
    'M2: Zero out Heis(F_3) commutator twist (twist=0) kills non-commutativity',
    () => !auditFiniteGroup(27, (a, b) => heisenbergMul(3, a, b, 0)).nonAbelian,
  ],
  [
    'M3: Replace odd q=3 by even q=2 in Z_7 |x|_6 Z_2 creates 7 involutions',
    () => auditFiniteGroup(14, (a, b) => metabelianMul(7, 2, 6, a, b)).involutions > 0,
  ],
  [
    'M4: Perturb one Heis(F_3) generator image breaks M_Davis pentagon relators',
    () => {
      if (!heisCov) return false
      const badImg = [...heisCov.genImg]
      const badInv = [...heisCov.genInv]
      badImg[0] = heisenbergMul(3, badImg[0]!, 9)
      badInv[0] = heisenbergInv(3, badImg[0]!)
      return checkGroupRelators(davisBase, (a, b) => heisenbergMul(3, a, b), badImg, badInv) > 0
    },
  ],
  [
    'M5: Flip one incidence sign on a non-loop edge in M_Davis Z_5 d2 breaks d1 * d2 = 0 over Z',
    () => {
      const badD2 = cxZ5.d2RowsZ.map((r) => r.map(([c, v]): [number, number] => [c, v]))
      const nonLoopEdge = cxZ5.d1RowsZ.find((r) => r.length > 0)![0]![0]
      const row = badD2[nonLoopEdge]!
      row[0] = [row[0]![0], -row[0]![1]]
      return countChainDefectsZ(cxZ5.d1RowsZ, badD2, cxZ5.f2) > 0
    },
  ],
  [
    'M6: Inject singleton support on a base fiber breaks pi_* z = 0 fiberwise doubling',
    () => {
      const zBad = [...zCancel]
      const fib7 = preimage.get(7)!
      zBad[fib7[0]!] = 1
      return !checkFiberwiseDoubling(zBad)
    },
  ],
  [
    'M7: Perturb fail_x count by +1 on a live sweep point breaks verifySweepPointRatesAndWilson gate',
    () => {
      const livePt = res.compact_circuit_sweep.m_davis_z5[3]!
      const mutatedPt = { ...livePt, fail_x: livePt.fail_x + 1 }
      return !verifySweepPointRatesAndWilson(mutatedPt)
    },
  ],
  [
    'M8: Perturb linear crossing denominator breaks exact interpolant equality at p_cross',
    () => {
      const bad = linearCrossingTS(0.0018, 0.0024, 0.833, 0.675, 0.858, 0.875, 0.1)
      return Math.abs(bad.interpSmall - bad.interpLarge) > 1e-3
    },
  ],
  [
    'M9: Swap real D_4 L=2 and L=3 sweeps destroys strict sign-inversion crossing in findStrictCrossingTS',
    () => {
      const normalX = findStrictCrossingTS(res.d4_circuit_sweep.L2, res.d4_circuit_sweep.L3, 'x')
      const swappedX = findStrictCrossingTS(res.d4_circuit_sweep.L3, res.d4_circuit_sweep.L2, 'x')
      return normalX !== null && swappedX === null
    },
  ],
  [
    'M10: Flip one incidence sign in live M_Davis Z_5 d1 breaks M_X zero column-sum conservation mod 3',
    () => {
      const badD1 = cxZ5.d1RowsZ.map((r) => r.map(([c, v]): [number, number] => [c, v]))
      const rIdx = badD1.findIndex((r) => r.length > 0)
      badD1[rIdx]![0] = [badD1[rIdx]![0]![0], -badD1[rIdx]![0]![1]]
      return !checkMetaCheckColumnSumConservation(badD1, cxZ5.f1)
    },
  ],
]

let killed = 0
for (const [label, runMutant] of mutants) {
  const isKilled = runMutant()
  if (isKilled) killed++
  assert(isKilled, `Mutant killed: ${label}`)
}

// ============================================================================
// SUMMARY
// ============================================================================

const finalWall = (performance.now() - T0_GLOBAL) / 1000
console.log(
  `\nSummary: ${passes} passed, ${fails} failed, ${killed}/${mutants.length} live mutants killed (${finalWall.toFixed(2)}s, ${(process.memoryUsage().rss / (1024 * 1024)).toFixed(1)} MB RSS).`,
)
if (fails > 0 || killed !== mutants.length) {
  process.exit(1)
}

export {}
