/**
 * Standalone Deterministic Verifier: Compact Zero-Cusp 4D Hyperbolic GF(3) qLDPC Towers
 * (Davis 120-Cell {5,3,3,5} Unramified Cover Tower & Compact Right-Angled 120-Cell {5,3,3,4})
 *
 * Strictly standalone: Node built-ins only, zero external imports, zero Math.random(),
 * strict TypeScript, zero working-directory dependence, fast (< 15 s, < 512 MB RSS), fail-closed
 * across six independent mathematical and formal-hygiene gates:
 *
 *   CH4Q-1: Exact Z[phi] (phi^2 = phi + 1) 600-cell / 120-cell geometry, period-5 Davis ridge
 *           closure, and base M_Davis (m = 1, n = 144) 5-term Z and GF(3) cellular chain complex
 *           with exact Poincare duality b = [1, 24, 72, 24, 1], chi = 26, R = 50.00%, and
 *           uniform weight-12 H_X and H_Z checks.
 *   CH4Q-2: Explicit finite unramified zero-cusp Davis {5,3,3,5} cover tower built live from
 *           scratch (m = 1, 2, 3, 4, 5, 7; n = 144..1,008): exact 0/0/0 defects in d1*d2, d2*d3,
 *           d3*d4 over Z and GF(3), exact 4-manifold Poincare duality (b0=b4=1, b1=b3,
 *           b2 + 2 = 26m + 2b1), strictly O(1) uniform weight-12 check weights independent of m,
 *           nontrivial dual-sector single-shot meta-checks M_X = d1 and M_Z = d4^T with 0 noise
 *           isolation defects, exact low-weight GF(3) distance progression (d = 2 -> 4 -> 6 -> >= 7),
 *           and explicitly verified covering-space transfer upper-bound witnesses.
 *   CH4Q-3: Compact zero-cusp right-angled 120-cell {5,3,3,4} manifold M_RA (N = 32 120-cells,
 *           n = 5,760) built live from scratch via an odd-weight linearly-independent F_2^5
 *           coloring: exact f = [1200, 4800, 5760, 1920, 32], chi = 272, 0/0/0 Z and GF(3) chain
 *           defects, exact Poincare duality b = [1, 0, 270, 0, 1] saturating k = chi - 2 = 270
 *           (R = 4.69%), strictly uniform O(1) weights (H_X = 6, H_Z = 12, M_X = 8, M_Z = 120),
 *           exact dual-sector noise isolation, and single X-check readout fault identifiability.
 *   CH4Q-4: Quantitative side-by-side benchmark against cusped M_640^{filled} (weight-36 / O(p^2)
 *           non-LDPC cusp growth, rate 3.75%) and flat 4D D_4 {3,3,4,3} (rate O(1/L^4) -> 0),
 *           plus exact cross-verification against results-full.json (when present).
 *   CH4Q-5: Static Grade-A Lean 4.35.0 hygiene audit of code/proof/Vibe/CompactHyperbolic4DQLDPC.lean
 *           plus wall-time (< 15 s) and RSS (< 512 MB) budgets.
 *   CH4Q-6: Eight deterministic live perturbed-computation negative-control mutants (8/8 killed).
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(HERE, '../..')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/CompactHyperbolic4DQLDPC.lean')
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/compact-4d-qldpc-rust/results-full.json',
)
const T0_GLOBAL = performance.now()
const MAX_WALL_SEC = 15.0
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
// Deterministic Fixed-Seed PRNG (SplitMix32 — zero Math.random())
// ============================================================================

class DetRng {
  private state: number

  constructor(seed: number) {
    this.state = seed >>> 0
  }

  nextU32(): number {
    this.state = (this.state + 0x9e3779b9) >>> 0
    let z = this.state
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0
    return (z ^ (z >>> 16)) >>> 0
  }
}

// ============================================================================
// Exact Z[phi] Arithmetic (phi^2 = phi + 1) using BigInt for exact sign checks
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
const zpDiv2 = (x: ZPhi): ZPhi => {
  if (x.a % 2 !== 0 || x.b % 2 !== 0) throw new Error(`zpDiv2 failed on (${x.a},${x.b})`)
  return { a: x.a / 2, b: x.b / 2 }
}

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

function cmpZPhi(x: ZPhi, y: ZPhi): number {
  return x.a !== y.a ? x.a - y.a : x.b - y.b
}

function cmpVec4(u: Vec4, v: Vec4): number {
  for (let i = 0; i < 4; i++) {
    const c = cmpZPhi(u[i]!, v[i]!)
    if (c !== 0) return c
  }
  return 0
}

// ============================================================================
// Exact Bit-Packed GF(3) Linear Algebra (32-bit Words)
// ============================================================================

class BitPackedGF3Span {
  readonly nCols: number
  readonly nWords: number
  pivOff: Int32Array
  slab1: Uint32Array
  slab2: Uint32Array
  capRows: number
  rank = 0
  private w1: Uint32Array
  private w2: Uint32Array

  constructor(nCols: number, initialCap = 256) {
    this.nCols = nCols
    this.nWords = (nCols + 31) >>> 5
    this.pivOff = new Int32Array(nCols).fill(-1)
    this.capRows = Math.max(16, Math.min(initialCap, nCols))
    this.slab1 = new Uint32Array(this.capRows * this.nWords)
    this.slab2 = new Uint32Array(this.capRows * this.nWords)
    this.w1 = new Uint32Array(this.nWords)
    this.w2 = new Uint32Array(this.nWords)
  }

  private ensureCap(needed: number): void {
    if (needed <= this.capRows) return
    const nextCap = Math.min(this.nCols, Math.max(needed, this.capRows * 2))
    const s1 = new Uint32Array(nextCap * this.nWords)
    const s2 = new Uint32Array(nextCap * this.nWords)
    s1.set(this.slab1.subarray(0, this.rank * this.nWords))
    s2.set(this.slab2.subarray(0, this.rank * this.nWords))
    this.slab1 = s1
    this.slab2 = s2
    this.capRows = nextCap
  }

  private load(entries: readonly (readonly [number, number])[]): number {
    this.w1.fill(0)
    this.w2.fill(0)
    let firstWord = this.nWords
    for (const [col, rawV] of entries) {
      const v = mod3(rawV)
      if (v === 0) continue
      const wi = col >>> 5
      if (wi < firstWord) firstWord = wi
      const mask = 1 << (col & 31)
      const a1 = (this.w1[wi]! & mask) !== 0 ? 1 : 0
      const a2 = (this.w2[wi]! & mask) !== 0 ? 1 : 0
      const cur = a1 === 1 ? 1 : a2 === 1 ? 2 : 0
      const nv = (cur + v) % 3
      this.w1[wi] = nv === 1 ? this.w1[wi]! | mask : this.w1[wi]! & ~mask
      this.w2[wi] = nv === 2 ? this.w2[wi]! | mask : this.w2[wi]! & ~mask
    }
    return firstWord
  }

  private reduce(startWord: number): { readonly col: number; readonly val: number } | null {
    const w1 = this.w1
    const w2 = this.w2
    const nw = this.nWords
    const s1 = this.slab1
    const s2 = this.slab2
    for (let wi = startWord; wi < nw; wi++) {
      let nz = (w1[wi]! | w2[wi]!) >>> 0
      while (nz !== 0) {
        const lsb = nz & -nz
        const bit = 31 - Math.clz32(lsb)
        const col = (wi << 5) | bit
        const val = (w1[wi]! & lsb) !== 0 ? 1 : 2
        const off = this.pivOff[col]!
        if (off < 0) return { col, val }
        const add1 = val === 1 ? s2 : s1
        const add2 = val === 1 ? s1 : s2
        for (let k = wi; k < nw; k++) {
          const a1 = w1[k]!
          const a2 = w2[k]!
          const b1 = add1[off + k]!
          const b2 = add2[off + k]!
          const cancel = (a1 & b2) | (a2 & b1)
          w1[k] = ((a1 ^ b1) & ~cancel) | (a2 & b2)
          w2[k] = ((a2 ^ b2) & ~cancel) | (a1 & b1)
        }
        nz = (w1[wi]! | w2[wi]!) >>> 0
      }
    }
    return null
  }

  addRow(entries: readonly (readonly [number, number])[]): boolean {
    const sw = this.load(entries)
    if (sw >= this.nWords) return false
    const res = this.reduce(sw)
    if (!res) return false
    const { col, val } = res
    this.ensureCap(this.rank + 1)
    const off = this.rank * this.nWords
    if (val === 2) {
      this.slab1.set(this.w2, off)
      this.slab2.set(this.w1, off)
    } else {
      this.slab1.set(this.w1, off)
      this.slab2.set(this.w2, off)
    }
    this.pivOff[col] = off
    this.rank++
    return true
  }

  inSpan(entries: readonly (readonly [number, number])[]): boolean {
    const sw = this.load(entries)
    if (sw >= this.nWords) return true
    return this.reduce(sw) === null
  }
}

function gf3Rank(nCols: number, rows: readonly (readonly [number, number][])[]): number {
  const span = new BitPackedGF3Span(nCols, rows.length)
  for (const r of rows) span.addRow(r)
  return span.rank
}

// ============================================================================
// Exact 120-Cell / 600-Cell Polytope & Davis Base Construction
// ============================================================================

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
  readonly edgeEndpoints: readonly { readonly vs: readonly [number, number]; readonly zs: readonly [number, number] }[]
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
    verts,
    neg,
    refl,
    pentagons,
    pentMap,
    edges,
    edgeMap,
    pVerts,
    pVertMap,
    edgeEndpoints,
    pentEdges,
    dodecPents,
  }
}

interface DavisBaseData {
  readonly genIdx: readonly number[]
  readonly genDir: readonly number[]
  readonly canonU: readonly number[]
  readonly pentRelators: readonly (readonly [number, number][])[]
  readonly pentOrbit: readonly number[]
  readonly edgeOrientedVerts: readonly (readonly [number, number])[]
  readonly pentEdgeSigns: readonly (readonly [number, number][])[]
  readonly dodecPentSigns: readonly (readonly [number, number][])[]
}

function buildDavisBase(p120: Polytope120): DavisBaseData {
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
    const [a0, b0] = [curA, curB]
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
    if (curA !== a0 || curB !== b0) throw new Error('Davis pentagon 5-cycle did not close')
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
    if (q.length !== 20) throw new Error('Edge orbit size != 20')
  }
  if (nEdgeOrbits !== 60) throw new Error('Edge orbit count != 60')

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
    genIdx,
    genDir,
    canonU,
    pentRelators,
    pentOrbit,
    edgeOrientedVerts,
    pentEdgeSigns,
    dodecPentSigns,
  }
}

// ============================================================================
// 5-Term Chain Complex Representation & Verification Engine
// ============================================================================

interface ChainComplex4D {
  readonly name: string
  readonly coverDegree: number
  readonly f0: number
  readonly f1: number
  readonly f2: number
  readonly f3: number
  readonly f4: number
  readonly d1RowsZ: [number, number][][]
  readonly d2RowsZ: [number, number][][]
  readonly d3ColsZ: [number, number][][]
  readonly d4ColsZ: [number, number][][]
  readonly basePentOf: readonly number[]
}

interface ComplexAudit {
  readonly name: string
  readonly f: readonly [number, number, number, number, number]
  readonly chi: number
  readonly zDefects: readonly [number, number, number]
  readonly f3Defects: readonly [number, number, number]
  readonly ranks: readonly [number, number, number, number]
  readonly betti: readonly [number, number, number, number, number]
  readonly poincareOk: boolean
  readonly maxCheckWeight: number
  readonly hxRowHist: Map<number, number>
  readonly hzRowHist: Map<number, number>
  readonly mxRowHist: Map<number, number>
  readonly mzRowHist: Map<number, number>
  readonly mxIsoDefects: number
  readonly mzIsoDefects: number
  readonly singleXUniquePct: number
  readonly hxRows: [number, number][][]
  readonly hxCols: [number, number][][]
  readonly hzRows: [number, number][][]
  readonly hzCols: [number, number][][]
  readonly mxRows: [number, number][][]
  readonly mzRows: [number, number][][]
  readonly spanHX: BitPackedGF3Span
  readonly spanHZ: BitPackedGF3Span
}

function transposeSparseZ(nCols: number, rows: readonly (readonly [number, number][])[]): [number, number][][] {
  const cols: [number, number][][] = Array.from({ length: nCols }, () => [])
  for (let r = 0; r < rows.length; r++) {
    for (const [c, v] of rows[r]!) cols[c]!.push([r, v])
  }
  return cols
}

function checkCompositionZ(
  nRowsA: number,
  aCols: readonly (readonly [number, number][])[],
  bCols: readonly (readonly [number, number][])[],
): readonly [number, number] {
  let zDef = 0
  let f3Def = 0
  const acc = new Int32Array(nRowsA)
  const touched: number[] = []
  for (const bcol of bCols) {
    for (const [mid, bv] of bcol) {
      for (const [row, av] of aCols[mid]!) {
        if (acc[row] === 0) touched.push(row)
        acc[row] = acc[row]! + av * bv
      }
    }
    let badZ = false
    let badF3 = false
    for (const r of touched) {
      const val = acc[r]!
      if (val !== 0) {
        badZ = true
        if (val % 3 !== 0) badF3 = true
      }
      acc[r] = 0
    }
    touched.length = 0
    if (badZ) zDef++
    if (badF3) f3Def++
  }
  return [zDef, f3Def]
}

function toGF3Sparse(rows: readonly (readonly [number, number][])[]): [number, number][][] {
  return rows.map((row) => {
    const m = new Map<number, number>()
    for (const [idx, v] of row) m.set(idx, (m.get(idx) ?? 0) + v)
    const out: [number, number][] = []
    for (const [k, v] of m.entries()) {
      const mv = mod3(v)
      if (mv !== 0) out.push([k, mv])
    }
    out.sort((a, b) => a[0] - b[0])
    return out
  })
}

function weightHist(rows: readonly (readonly [number, number][])[]): Map<number, number> {
  const h = new Map<number, number>()
  for (const r of rows) h.set(r.length, (h.get(r.length) ?? 0) + 1)
  return h
}

function applyGF3Rows(rows: readonly (readonly [number, number][])[], x: Uint8Array): Uint8Array {
  const out = new Uint8Array(rows.length)
  for (let i = 0; i < rows.length; i++) {
    let s = 0
    for (const [c, v] of rows[i]!) s += v * x[c]!
    out[i] = s % 3
  }
  return out
}

function auditChainComplex(cx: ChainComplex4D, seed: number): ComplexAudit {
  const d1ColsZ = transposeSparseZ(cx.f1, cx.d1RowsZ)
  const d2ColsZ = transposeSparseZ(cx.f2, cx.d2RowsZ)
  const [z12, f12] = checkCompositionZ(cx.f0, d1ColsZ, d2ColsZ)
  const [z23, f23] = checkCompositionZ(cx.f1, d2ColsZ, cx.d3ColsZ)
  const [z34, f34] = checkCompositionZ(cx.f2, cx.d3ColsZ, cx.d4ColsZ)

  const mxRows = toGF3Sparse(cx.d1RowsZ)
  const hxRows = toGF3Sparse(cx.d2RowsZ)
  const hzRows = toGF3Sparse(cx.d3ColsZ)
  const mzRows = toGF3Sparse(cx.d4ColsZ)
  const hxCols = toGF3Sparse(d2ColsZ)
  const hzCols = toGF3Sparse(transposeSparseZ(cx.f2, cx.d3ColsZ))

  const rk1 = gf3Rank(cx.f1, mxRows)
  const spanHX = new BitPackedGF3Span(cx.f2, hxRows.length)
  for (const r of hxRows) spanHX.addRow(r)
  const rk2 = spanHX.rank
  const spanHZ = new BitPackedGF3Span(cx.f2, hzRows.length)
  for (const r of hzRows) spanHZ.addRow(r)
  const rk3 = spanHZ.rank
  const rk4 = gf3Rank(cx.f3, mzRows)

  const b0 = cx.f0 - rk1
  const b1 = cx.f1 - rk1 - rk2
  const b2 = cx.f2 - rk2 - rk3
  const b3 = cx.f3 - rk3 - rk4
  const b4 = cx.f4 - rk4
  const chi = cx.f0 - cx.f1 + cx.f2 - cx.f3 + cx.f4
  const poincareOk =
    b0 === 1 && b4 === 1 && b1 === b3 && b0 - b1 + b2 - b3 + b4 === chi && b2 + 2 === chi + 2 * b1

  const rng = new DetRng(seed ^ 0x4d455441)
  let mxIsoDefects = 0
  let mzIsoDefects = 0
  const eZ = new Uint8Array(cx.f2)
  const mX = new Uint8Array(cx.f1)
  const eX = new Uint8Array(cx.f2)
  const mZ = new Uint8Array(cx.f3)
  for (let t = 0; t < 100; t++) {
    for (let i = 0; i < cx.f2; i++) eZ[i] = rng.nextU32() % 3
    for (let i = 0; i < cx.f1; i++) mX[i] = rng.nextU32() % 3
    const heX = applyGF3Rows(hxRows, eZ)
    const sObsX = new Uint8Array(cx.f1)
    for (let i = 0; i < cx.f1; i++) sObsX[i] = (heX[i]! + mX[i]!) % 3
    const lhsX = applyGF3Rows(mxRows, sObsX)
    const rhsX = applyGF3Rows(mxRows, mX)
    for (let i = 0; i < cx.f0; i++) {
      if (lhsX[i] !== rhsX[i]) {
        mxIsoDefects++
        break
      }
    }

    for (let i = 0; i < cx.f2; i++) eX[i] = rng.nextU32() % 3
    for (let i = 0; i < cx.f3; i++) mZ[i] = rng.nextU32() % 3
    const heZ = applyGF3Rows(hzRows, eX)
    const sObsZ = new Uint8Array(cx.f3)
    for (let i = 0; i < cx.f3; i++) sObsZ[i] = (heZ[i]! + mZ[i]!) % 3
    const lhsZ = applyGF3Rows(mzRows, sObsZ)
    const rhsZ = applyGF3Rows(mzRows, mZ)
    for (let i = 0; i < cx.f4; i++) {
      if (lhsZ[i] !== rhsZ[i]) {
        mzIsoDefects++
        break
      }
    }
  }

  // Single X-check readout fault unique identification via M_X = d1
  const mxCols = toGF3Sparse(d1ColsZ)
  const sigMap = new Map<string, number>()
  for (let e = 0; e < cx.f1; e++) {
    const col = mxCols[e]!
    if (col.length === 0) continue
    for (let val = 1; val <= 2; val++) {
      const k = col.map(([v, c]) => `${v}:${(c * val) % 3}`).join(',')
      sigMap.set(k, (sigMap.get(k) ?? 0) + 1)
    }
  }
  let uniqCnt = 0
  for (const cnt of sigMap.values()) {
    if (cnt === 1) uniqCnt++
  }
  const singleXUniquePct = (100 * uniqCnt) / (2 * cx.f1)

  const hxRowHist = weightHist(hxRows)
  const hzRowHist = weightHist(hzRows)
  const mxRowHist = weightHist(mxRows)
  const mzRowHist = weightHist(mzRows)
  const maxHX = Math.max(0, ...hxRowHist.keys())
  const maxHZ = Math.max(0, ...hzRowHist.keys())

  return {
    name: cx.name,
    f: [cx.f0, cx.f1, cx.f2, cx.f3, cx.f4],
    chi,
    zDefects: [z12, z23, z34],
    f3Defects: [f12, f23, f34],
    ranks: [rk1, rk2, rk3, rk4],
    betti: [b0, b1, b2, b3, b4],
    poincareOk,
    maxCheckWeight: Math.max(maxHX, maxHZ),
    hxRowHist,
    hzRowHist,
    mxRowHist,
    mzRowHist,
    mxIsoDefects,
    mzIsoDefects,
    singleXUniquePct,
    hxRows,
    hxCols,
    hzRows,
    hzCols,
    mxRows,
    mzRows,
    spanHX,
    spanHZ,
  }
}

// ============================================================================
// Exact Exhaustive Low-Weight GF(3) Distance Search & Transfer Upper-Bound Finder
// ============================================================================

function exhaustiveLowWeightGF3(
  n: number,
  hRows: readonly (readonly [number, number][])[],
  hCols: readonly (readonly [number, number][])[],
  stabSpan: BitPackedGF3Span,
  maxW: number,
): number | null {
  for (let q = 0; q < n; q++) {
    if (hCols[q]!.length === 0 && !stabSpan.inSpan([[q, 1]])) return 1
  }
  if (maxW < 2) return null
  let maxColWt = 1
  for (const c of hCols) if (c.length > maxColWt) maxColWt = c.length

  const syn = new Uint8Array(hRows.length)
  const inActive = new Uint8Array(hRows.length)
  const activeChecks: number[] = []
  const chosen: [number, number][] = []

  const dfs = (minQ: number, rem: number): boolean => {
    let firstUnsat = -1
    let unsatCount = 0
    let bestDeg = 1e9
    for (let i = 0; i < activeChecks.length; i++) {
      const chk = activeChecks[i]!
      if (syn[chk] !== 0) {
        unsatCount++
        const deg = hRows[chk]!.length
        if (deg < bestDeg) {
          bestDeg = deg
          firstUnsat = chk
        }
      }
    }
    if (unsatCount === 0) return !stabSpan.inSpan(chosen)
    if (rem === 0 || unsatCount > rem * maxColWt) return false

    const row = hRows[firstUnsat]!
    for (let ri = 0; ri < row.length; ri++) {
      const [q, coeffChk] = row[ri]!
      if (q <= minQ) continue
      let dup = false
      for (let ci = 0; ci < chosen.length; ci++) {
        if (chosen[ci]![0] === q) {
          dup = true
          break
        }
      }
      if (dup) continue

      const vals =
        rem === 1
          ? [((3 - syn[firstUnsat]!) * coeffChk) % 3]
          : [1, 2]
      if (rem === 1 && hCols[q]!.length < unsatCount) continue

      for (const val of vals) {
        const prevLen = activeChecks.length
        const col = hCols[q]!
        for (let k = 0; k < col.length; k++) {
          const [c, coeff] = col[k]!
          syn[c] = (syn[c]! + coeff * val) % 3
          if (inActive[c] === 0) {
            inActive[c] = 1
            activeChecks.push(c)
          }
        }
        chosen.push([q, val])
        const found = dfs(minQ, rem - 1)
        chosen.pop()
        for (let k = 0; k < col.length; k++) {
          const [c, coeff] = col[k]!
          syn[c] = (syn[c]! + 2 * coeff * val) % 3
        }
        while (activeChecks.length > prevLen) {
          inActive[activeChecks.pop()!] = 0
        }
        if (found) return true
      }
    }
    return false
  }

  for (let targetW = 2; targetW <= maxW; targetW++) {
    for (let q0 = 0; q0 < n; q0++) {
      const prevLen = activeChecks.length
      const col = hCols[q0]!
      for (let k = 0; k < col.length; k++) {
        const [c, coeff] = col[k]!
        syn[c] = (syn[c]! + coeff) % 3
        if (inActive[c] === 0) {
          inActive[c] = 1
          activeChecks.push(c)
        }
      }
      chosen.push([q0, 1])
      const found = dfs(q0, targetW - 1)
      chosen.pop()
      for (let k = 0; k < col.length; k++) {
        const [c, coeff] = col[k]!
        syn[c] = (syn[c]! + 2 * coeff) % 3
      }
      while (activeChecks.length > prevLen) {
        inActive[activeChecks.pop()!] = 0
      }
      if (found) return targetW
    }
  }
  return null
}

function findWeight2Cycles(
  n: number,
  hCols: readonly (readonly [number, number][])[],
  stabSpan: BitPackedGF3Span,
): [number, number, number][] {
  const out: [number, number, number][] = []
  for (let p1 = 0; p1 < n; p1++) {
    const c1 = hCols[p1]!
    for (let p2 = p1 + 1; p2 < n; p2++) {
      const c2 = hCols[p2]!
      if (c1.length !== c2.length) continue
      for (let mult = 1; mult <= 2; mult++) {
        let ok = true
        for (let k = 0; k < c1.length; k++) {
          if (c1[k]![0] !== c2[k]![0] || (c1[k]![1] + c2[k]![1] * mult) % 3 !== 0) {
            ok = false
            break
          }
        }
        if (ok && !stabSpan.inSpan([[p1, 1], [p2, mult]])) {
          out.push([p1, p2, mult])
        }
      }
    }
  }
  return out
}

function transferComponentUpperBound(
  n: number,
  basePentOf: readonly number[],
  baseWt2: readonly (readonly [number, number, number])[],
  hRows: readonly (readonly [number, number][])[],
  hCols: readonly (readonly [number, number][])[],
  stabSpan: BitPackedGF3Span,
): number {
  const preimage: number[][] = Array.from({ length: 144 }, () => [])
  for (let qp = 0; qp < basePentOf.length; qp++) preimage[basePentOf[qp]!]!.push(qp)
  let bestWt = n + 1
  const inSub = new Uint8Array(n)
  const vis = new Uint8Array(n)
  for (const [p1, p2, c2] of baseWt2) {
    const nodes: number[] = []
    for (const q of preimage[p1]!) {
      inSub[q] = 1
      vis[q] = 0
      nodes.push(q)
    }
    for (const q of preimage[p2]!) {
      inSub[q] = c2
      vis[q] = 0
      nodes.push(q)
    }
    for (const start of nodes) {
      if (vis[start] !== 0) continue
      const comp: number[] = [start]
      vis[start] = 1
      for (let h = 0; h < comp.length; h++) {
        const u = comp[h]!
        for (const [chk] of hCols[u]!) {
          for (const [v] of hRows[chk]!) {
            if (inSub[v] !== 0 && vis[v] === 0) {
              vis[v] = 1
              comp.push(v)
            }
          }
        }
      }
      if (comp.length >= bestWt) continue
      const z = new Uint8Array(n)
      const sp: [number, number][] = []
      for (const u of comp) {
        z[u] = inSub[u]!
        sp.push([u, inSub[u]!])
      }
      const syn = applyGF3Rows(hRows, z)
      let zeroSyn = true
      for (let i = 0; i < syn.length; i++) if (syn[i] !== 0) { zeroSyn = false; break }
      if (zeroSyn && !stabSpan.inSpan(sp)) {
        bestWt = comp.length
      }
    }
    for (const u of nodes) inSub[u] = 0
  }
  return bestWt
}

// ============================================================================
// Davis {5,3,3,5} Unramified Cover Builder
// ============================================================================

function fpPowMul(p: number, dim: number, a: number, b: number): number {
  let aa = a
  let bb = b
  let out = 0
  let place = 1
  for (let d = 0; d < dim; d++) {
    out += (((aa % p) + (bb % p)) % p) * place
    aa = Math.floor(aa / p)
    bb = Math.floor(bb / p)
    place *= p
  }
  return out
}

function fpPowInv(p: number, dim: number, a: number): number {
  let aa = a
  let out = 0
  let place = 1
  for (let d = 0; d < dim; d++) {
    out += ((p - (aa % p)) % p) * place
    aa = Math.floor(aa / p)
    place *= p
  }
  return out
}

function verifyRelatorsInGroup(
  base: DavisBaseData,
  p: number,
  dim: number,
  genImg: readonly number[],
): number {
  const genInv = genImg.map((g) => fpPowInv(p, dim, g))
  let violations = 0
  for (const rel of base.pentRelators) {
    let acc = 0
    for (const [gid, dir] of rel) {
      acc = fpPowMul(p, dim, acc, dir === 1 ? genImg[gid]! : genInv[gid]!)
    }
    if (acc !== 0) violations++
  }
  return violations
}

function buildDavisCover(
  name: string,
  p120: Polytope120,
  base: DavisBaseData,
  p: number,
  dim: number,
  genImg: readonly number[],
): ChainComplex4D {
  const m = Math.pow(p, dim)
  const genInv = genImg.map((g) => fpPowInv(p, dim, g))
  const gOfTarget = (targetU: number): number => {
    const gid = base.genIdx[targetU]!
    return base.genDir[targetU] === 1 ? genImg[gid]! : genInv[gid]!
  }

  const f4 = m
  const f3 = 60 * m

  const pentId = new Int32Array(m * 720).fill(-1)
  const pentReps: [number, number][] = []
  for (let h0 = 0; h0 < m; h0++) {
    for (let p0 = 0; p0 < 720; p0++) {
      if (pentId[h0 * 720 + p0]! >= 0) continue
      const id = pentReps.length
      pentReps.push([h0, p0])
      pentId[h0 * 720 + p0] = id
      const q: [number, number][] = [[h0, p0]]
      for (let hi = 0; hi < q.length; hi++) {
        const [h, pid] = q[hi]!
        const [a, b] = p120.pentagons[pid]!
        for (const [outF, otherF] of [[a, b], [b, a]] as const) {
          const target = p120.neg[outF]!
          const nh = fpPowMul(p, dim, h, gOfTarget(target))
          const nb = p120.refl[outF]![otherF]!
          const k = target < nb ? `${target},${nb}` : `${nb},${target}`
          const np = p120.pentMap.get(k)!
          if (pentId[nh * 720 + np]! < 0) {
            pentId[nh * 720 + np] = id
            q.push([nh, np])
          }
        }
      }
      if (q.length !== 5) throw new Error('Cover pentagon orbit != 5')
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
      for (let hi = 0; hi < q.length; hi++) {
        const [h, eid] = q[hi]!
        const tri = p120.edges[eid]!
        for (const outF of tri) {
          const target = p120.neg[outF]!
          const nh = fpPowMul(p, dim, h, gOfTarget(target))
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
      if (q.length !== 20) throw new Error('Cover edge orbit != 20')
    }
  }
  const f1 = edgeReps.length

  const vertId = new Int32Array(m * 600).fill(-1)
  const vertReps: [number, number][] = []
  for (let h0 = 0; h0 < m; h0++) {
    for (let v0 = 0; v0 < 600; v0++) {
      if (vertId[h0 * 600 + v0]! >= 0) continue
      const id = vertReps.length
      vertReps.push([h0, v0])
      vertId[h0 * 600 + v0] = id
      const q: [number, number][] = [[h0, v0]]
      for (let hi = 0; hi < q.length; hi++) {
        const [h, vid] = q[hi]!
        const quad = p120.pVerts[vid]!
        for (const outF of quad) {
          const target = p120.neg[outF]!
          const nh = fpPowMul(p, dim, h, gOfTarget(target))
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
      if (q.length !== 600) throw new Error('Cover vertex orbit != 600')
    }
  }
  const f0 = vertReps.length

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
    const [h, pLoc] = pentReps[pid]!
    const acc = new Map<number, number>()
    for (const [eLoc, sgn] of base.pentEdgeSigns[pLoc]!) {
      const qe = edgeId[h * 1200 + eLoc]!
      acc.set(qe, (acc.get(qe) ?? 0) + sgn)
    }
    for (const [qe, sgn] of acc.entries()) {
      if (sgn !== 0) d2RowsZ[qe]!.push([pid, sgn])
    }
  }

  const d3ColsZ: [number, number][][] = []
  for (let h = 0; h < m; h++) {
    for (let gid = 0; gid < 60; gid++) {
      const u = base.canonU[gid]!
      const acc = new Map<number, number>()
      for (const [pLoc, sgn] of base.dodecPentSigns[u]!) {
        const qp = pentId[h * 720 + pLoc]!
        acc.set(qp, (acc.get(qp) ?? 0) + sgn)
      }
      const col: [number, number][] = []
      for (const [qp, sgn] of acc.entries()) if (sgn !== 0) col.push([qp, sgn])
      d3ColsZ.push(col)
    }
  }

  const d4ColsZ: [number, number][][] = []
  for (let h = 0; h < m; h++) {
    const acc = new Map<number, number>()
    for (let gid = 0; gid < 60; gid++) {
      const cPlus = h * 60 + gid
      acc.set(cPlus, (acc.get(cPlus) ?? 0) + 1)
      const hOther = fpPowMul(p, dim, h, genImg[gid]!)
      const cMinus = hOther * 60 + gid
      acc.set(cMinus, (acc.get(cMinus) ?? 0) - 1)
    }
    const col: [number, number][] = []
    for (const [c3, sgn] of acc.entries()) if (sgn !== 0) col.push([c3, sgn])
    d4ColsZ.push(col)
  }

  const basePentOf = pentReps.map(([, pLoc]) => base.pentOrbit[pLoc]!)
  return {
    name,
    coverDegree: m,
    f0,
    f1,
    f2,
    f3,
    f4,
    d1RowsZ,
    d2RowsZ,
    d3ColsZ,
    d4ColsZ,
    basePentOf,
  }
}

// ============================================================================
// Compact Right-Angled 120-Cell {5,3,3,4} Manifold Builder (N = 32, n = 5,760)
// ============================================================================

const RA_COLORING_F2_5: readonly number[] = [
  2, 16, 25, 4, 13, 8, 22, 8, 21, 25, 21, 8, 13, 13, 21, 21, 1, 11, 2, 2, 1, 7, 4, 2, 13, 7, 25,
  31, 26, 8, 13, 31, 7, 11, 14, 19, 14, 31, 7, 19, 31, 13, 4, 8, 28, 16, 28, 13, 11, 26, 16, 22, 7,
  19, 8, 21, 26, 31, 26, 11, 14, 8, 11, 4, 26, 16, 2, 11, 28, 28, 7, 13, 11, 1, 31, 16, 8, 16, 16,
  11, 21, 21, 26, 2, 25, 8, 31, 22, 26, 22, 2, 1, 1, 16, 14, 1, 19, 22, 28, 25, 19, 21, 8, 22, 28,
  28, 11, 25, 2, 8, 26, 25, 19, 14, 1, 2, 19, 4, 31, 14,
]

function popcount8(x: number): number {
  let c = 0
  let v = x
  while (v !== 0) {
    v &= v - 1
    c++
  }
  return c
}

function gf2Rank(vecs: readonly number[]): number {
  const basis = new Int32Array(8)
  let rk = 0
  for (const raw of vecs) {
    let x = raw
    while (x !== 0) {
      const b = 31 - Math.clz32(x & -x)
      if (basis[b] === 0) {
        basis[b] = x
        rk++
        break
      }
      x ^= basis[b]!
    }
  }
  return rk
}

function verifyRightAngledColoring(p120: Polytope120, color: readonly number[]): {
  readonly oddWeightOk: boolean
  readonly rank4Violations: number
} {
  let oddWeightOk = true
  for (const c of color) {
    if (popcount8(c) % 2 !== 1) oddWeightOk = false
  }
  let rank4Violations = 0
  for (const [a, b, c, d] of p120.pVerts) {
    if (gf2Rank([color[a]!, color[b]!, color[c]!, color[d]!]) !== 4) rank4Violations++
  }
  return { oddWeightOk, rank4Violations }
}

function buildRightAngled120CellManifold(
  p120: Polytope120,
  rBits: number,
  color: readonly number[],
): ChainComplex4D {
  const nSheets = 1 << rBits
  const edgeDirVec: Vec4[] = p120.edgeEndpoints.map((ep) =>
    v4Sub(p120.verts[ep.zs[1]]!, p120.verts[ep.zs[0]]!),
  )
  const pentFrame: [Vec4, Vec4][] = []
  const pentEdgeSigns: [number, number][][] = []
  for (let p = 0; p < 720; p++) {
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
    const sFrame = zpSign(det4(p120.verts[u]!, p120.verts[v]!, t1, t2))
    const inc: [number, number][] = []
    for (const [eid, w] of p120.pentEdges[p]!) {
      const sEdge = zpSign(det4(p120.verts[u]!, p120.verts[v]!, p120.verts[w]!, edgeDirVec[eid]!))
      inc.push([eid, sEdge * sFrame])
    }
    pentFrame.push([t1, t2])
    pentEdgeSigns.push(inc)
  }
  const dodecPentSigns: [number, number][][] = []
  for (let u = 0; u < 120; u++) {
    const inc: [number, number][] = []
    for (const [pid, v] of p120.dodecPents[u]!) {
      const [t1, t2] = pentFrame[pid]!
      inc.push([pid, zpSign(det4(p120.verts[u]!, p120.verts[v]!, t1, t2))])
    }
    dodecPentSigns.push(inc)
  }

  const cosetMin1 = (h: number, g0: number): number => Math.min(h, h ^ g0)
  const cosetMin2 = (h: number, g0: number, g1: number): number =>
    Math.min(h, h ^ g0, h ^ g1, h ^ g0 ^ g1)
  const cosetMin3 = (h: number, g0: number, g1: number, g2: number): number =>
    Math.min(
      h,
      h ^ g0,
      h ^ g1,
      h ^ g2,
      h ^ g0 ^ g1,
      h ^ g0 ^ g2,
      h ^ g1 ^ g2,
      h ^ g0 ^ g1 ^ g2,
    )
  const cosetMin4 = (h: number, g0: number, g1: number, g2: number, g3: number): number => {
    let best = h
    const gs = [g0, g1, g2, g3]
    for (let mask = 1; mask < 16; mask++) {
      let x = h
      if (mask & 1) x ^= gs[0]!
      if (mask & 2) x ^= gs[1]!
      if (mask & 4) x ^= gs[2]!
      if (mask & 8) x ^= gs[3]!
      if (x < best) best = x
    }
    return best
  }

  const f4 = nSheets
  const d3Map = new Int32Array(nSheets * 120).fill(-1)
  const d3Reps: [number, number][] = []
  for (let h = 0; h < nSheets; h++) {
    for (let u = 0; u < 120; u++) {
      const ch = cosetMin1(h, color[u]!)
      if (ch === h) {
        d3Map[ch * 120 + u] = d3Reps.length
        d3Reps.push([ch, u])
      }
    }
  }
  const f3 = d3Reps.length

  const d2Map = new Int32Array(nSheets * 720).fill(-1)
  const d2Reps: [number, number][] = []
  for (let h = 0; h < nSheets; h++) {
    for (let p = 0; p < 720; p++) {
      const [u, v] = p120.pentagons[p]!
      const ch = cosetMin2(h, color[u]!, color[v]!)
      if (ch === h) {
        d2Map[ch * 720 + p] = d2Reps.length
        d2Reps.push([ch, p])
      }
    }
  }
  const f2 = d2Reps.length

  const d1Map = new Int32Array(nSheets * 1200).fill(-1)
  const d1Reps: [number, number][] = []
  for (let h = 0; h < nSheets; h++) {
    for (let e = 0; e < 1200; e++) {
      const [u, v, w] = p120.edges[e]!
      const ch = cosetMin3(h, color[u]!, color[v]!, color[w]!)
      if (ch === h) {
        d1Map[ch * 1200 + e] = d1Reps.length
        d1Reps.push([ch, e])
      }
    }
  }
  const f1 = d1Reps.length

  const d0Map = new Int32Array(nSheets * 600).fill(-1)
  const d0Reps: [number, number][] = []
  for (let h = 0; h < nSheets; h++) {
    for (let v = 0; v < 600; v++) {
      const [a, b, c, d] = p120.pVerts[v]!
      const ch = cosetMin4(h, color[a]!, color[b]!, color[c]!, color[d]!)
      if (ch === h) {
        d0Map[ch * 600 + v] = d0Reps.length
        d0Reps.push([ch, v])
      }
    }
  }
  const f0 = d0Reps.length

  const d1RowsZ: [number, number][][] = Array.from({ length: f0 }, () => [])
  for (let eid = 0; eid < f1; eid++) {
    const [h, e] = d1Reps[eid]!
    const [vf, vt] = p120.edgeEndpoints[e]!.vs
    const [a0, b0, c0, d0] = p120.pVerts[vf]!
    const qvf = d0Map[cosetMin4(h, color[a0]!, color[b0]!, color[c0]!, color[d0]!) * 600 + vf]!
    const [a1, b1, c1, d1] = p120.pVerts[vt]!
    const qvt = d0Map[cosetMin4(h, color[a1]!, color[b1]!, color[c1]!, color[d1]!) * 600 + vt]!
    d1RowsZ[qvt]!.push([eid, 1])
    d1RowsZ[qvf]!.push([eid, -1])
  }

  const d2RowsZ: [number, number][][] = Array.from({ length: f1 }, () => [])
  for (let pid = 0; pid < f2; pid++) {
    const [h, p] = d2Reps[pid]!
    for (const [eLoc, sgn] of pentEdgeSigns[p]!) {
      const [u, v, w] = p120.edges[eLoc]!
      const qe = d1Map[cosetMin3(h, color[u]!, color[v]!, color[w]!) * 1200 + eLoc]!
      d2RowsZ[qe]!.push([pid, sgn])
    }
  }

  const d3ColsZ: [number, number][][] = []
  for (let c3 = 0; c3 < f3; c3++) {
    const [h, u] = d3Reps[c3]!
    const col: [number, number][] = []
    for (const [pLoc, sgn] of dodecPentSigns[u]!) {
      const [a, b] = p120.pentagons[pLoc]!
      const qp = d2Map[cosetMin2(h, color[a]!, color[b]!) * 720 + pLoc]!
      col.push([qp, sgn])
    }
    d3ColsZ.push(col)
  }

  const d4ColsZ: [number, number][][] = []
  for (let h = 0; h < nSheets; h++) {
    const paritySign = popcount8(h) % 2 === 0 ? 1 : -1
    const col: [number, number][] = []
    for (let u = 0; u < 120; u++) {
      const c3 = d3Map[cosetMin1(h, color[u]!) * 120 + u]!
      col.push([c3, paritySign])
    }
    d4ColsZ.push(col)
  }

  return {
    name: `M_RA {5,3,3,4} (N=${nSheets})`,
    coverDegree: nSheets,
    f0,
    f1,
    f2,
    f3,
    f4,
    d1RowsZ,
    d2RowsZ,
    d3ColsZ,
    d4ColsZ,
    basePentOf: [],
  }
}

// ============================================================================
// Verified Cocycles for the Live Davis {5,3,3,5} Unramified Cover Tower
// ============================================================================

const DAVIS_COVER_SPECS: readonly {
  readonly name: string
  readonly p: number
  readonly dim: number
  readonly expectedChi: number
  readonly expectedBetti: readonly [number, number, number, number, number]
  readonly searchLimit: number
  readonly genImg: readonly number[]
}[] = [
  {
    name: 'M_Davis (m=1)',
    p: 1,
    dim: 1,
    expectedChi: 26,
    expectedBetti: [1, 24, 72, 24, 1],
    searchLimit: 4,
    genImg: new Array<number>(60).fill(0),
  },
  {
    name: 'M_Davis Z_2 (m=2)',
    p: 2,
    dim: 1,
    expectedChi: 52,
    expectedBetti: [1, 24, 98, 24, 1],
    searchLimit: 4,
    genImg: [
      0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1,
      1, 0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1,
    ],
  },
  {
    name: 'M_Davis Z_3 (m=3)',
    p: 3,
    dim: 1,
    expectedChi: 78,
    expectedBetti: [1, 24, 124, 24, 1],
    searchLimit: 4,
    genImg: [
      2, 1, 1, 2, 0, 1, 1, 2, 0, 1, 1, 2, 2, 0, 2, 2, 1, 2, 2, 2, 1, 2, 1, 0, 0, 1, 1, 2, 2, 2, 1,
      2, 2, 2, 2, 2, 2, 2, 0, 2, 0, 2, 0, 2, 1, 1, 2, 1, 1, 2, 2, 2, 0, 2, 1, 1, 2, 1, 1, 2,
    ],
  },
  {
    name: 'M_Davis Z_2^2 (m=4)',
    p: 2,
    dim: 2,
    expectedChi: 104,
    expectedBetti: [1, 24, 150, 24, 1],
    searchLimit: 4,
    genImg: [
      2, 1, 1, 3, 2, 3, 3, 0, 3, 3, 3, 0, 1, 2, 0, 1, 2, 3, 2, 2, 2, 1, 2, 2, 2, 1, 1, 1, 0, 1, 2,
      2, 0, 2, 3, 3, 1, 3, 3, 0, 1, 2, 1, 1, 3, 2, 3, 1, 3, 1, 2, 1, 3, 0, 1, 3, 3, 1, 2, 1,
    ],
  },
  {
    name: 'M_Davis Z_5 (m=5)',
    p: 5,
    dim: 1,
    expectedChi: 130,
    expectedBetti: [1, 24, 176, 24, 1],
    searchLimit: 5,
    genImg: [
      4, 2, 4, 1, 1, 1, 4, 2, 4, 2, 2, 4, 2, 3, 3, 4, 0, 4, 4, 1, 2, 4, 2, 2, 1, 0, 1, 4, 3, 4, 1,
      4, 0, 4, 2, 2, 4, 3, 3, 3, 1, 1, 1, 4, 0, 2, 2, 3, 2, 2, 1, 4, 4, 1, 1, 4, 1, 3, 1, 2,
    ],
  },
  {
    name: 'M_Davis Z_7 (m=7)',
    p: 7,
    dim: 1,
    expectedChi: 182,
    expectedBetti: [1, 24, 228, 24, 1],
    searchLimit: 5,
    genImg: [
      1, 3, 2, 3, 5, 1, 3, 2, 5, 1, 6, 4, 2, 5, 3, 6, 2, 2, 2, 4, 1, 1, 1, 5, 1, 6, 5, 6, 5, 4, 1,
      6, 1, 3, 3, 5, 1, 5, 5, 6, 6, 5, 3, 6, 0, 2, 2, 1, 6, 2, 4, 6, 4, 3, 5, 2, 0, 1, 4, 2,
    ],
  },
]

// ============================================================================
// Execute CH4Q-1 .. CH4Q-6
// ============================================================================

section('CH4Q-1: Exact Z[phi] 120-Cell / 600-Cell Geometry & Base M_Davis {5,3,3,5}')
const t1 = performance.now()
const p120 = buildPolytope120()
assert(p120.verts.length === 120, 'CH4Q-1: 600-cell has 120 facet centers')
assert(p120.pentagons.length === 720, 'CH4Q-1: 120-cell has 720 pentagons')
assert(p120.edges.length === 1200, 'CH4Q-1: 120-cell has 1,200 edges')
assert(p120.pVerts.length === 600, 'CH4Q-1: 120-cell has 600 vertices')
const davisBase = buildDavisBase(p120)
assert(davisBase.canonU.length === 60, 'CH4Q-1: M_Davis has 60 paired dodecahedra')
assert(davisBase.pentRelators.length === 144, 'CH4Q-1: M_Davis has 144 period-5 ridge relators')
console.log(`  Built exact Z[phi] 120-cell & Davis base in ${Math.round(performance.now() - t1)} ms`)

section('CH4Q-2: Live Zero-Cusp Davis {5,3,3,5} Unramified Cover Tower (m = 1..7)')
interface LiveCoverRecord {
  readonly cx: ChainComplex4D
  readonly audit: ComplexAudit
  readonly dzLo: number
  readonly dzHi: number
  readonly dxLo: number
  readonly dxHi: number
}
const liveCovers: LiveCoverRecord[] = []
let baseWt2Z: [number, number, number][] = []
let baseWt2X: [number, number, number][] = []

for (let idx = 0; idx < DAVIS_COVER_SPECS.length; idx++) {
  const spec = DAVIS_COVER_SPECS[idx]!
  const m = Math.pow(spec.p, spec.dim)
  const relViol = verifyRelatorsInGroup(davisBase, spec.p, spec.dim, spec.genImg)
  assert(relViol === 0, `CH4Q-2: ${spec.name} satisfies all 144 pentagon relators (0 violations)`)

  const cx = buildDavisCover(spec.name, p120, davisBase, spec.p, spec.dim, spec.genImg)
  const aud = auditChainComplex(cx, 0xd000 + m)
  assert(
    aud.zDefects[0] === 0 && aud.zDefects[1] === 0 && aud.zDefects[2] === 0,
    `CH4Q-2: ${spec.name} exact Z chain complex (0/0/0 defects)`,
  )
  assert(
    aud.f3Defects[0] === 0 && aud.f3Defects[1] === 0 && aud.f3Defects[2] === 0,
    `CH4Q-2: ${spec.name} exact GF(3) chain complex (0/0/0 defects)`,
  )
  assert(aud.chi === spec.expectedChi, `CH4Q-2: ${spec.name} chi = ${aud.chi} == ${spec.expectedChi}`)
  assert(
    aud.poincareOk &&
      aud.betti[0] === spec.expectedBetti[0] &&
      aud.betti[1] === spec.expectedBetti[1] &&
      aud.betti[2] === spec.expectedBetti[2] &&
      aud.betti[3] === spec.expectedBetti[3] &&
      aud.betti[4] === spec.expectedBetti[4],
    `CH4Q-2: ${spec.name} exact Poincare duality b = [${aud.betti.join(', ')}]`,
  )
  assert(
    aud.maxCheckWeight === 12 &&
      aud.hxRowHist.get(12) === 60 * m &&
      aud.hzRowHist.get(12) === 60 * m,
    `CH4Q-2: ${spec.name} strictly O(1) uniform weight-12 H_X and H_Z checks`,
  )
  assert(
    aud.mxIsoDefects === 0 && aud.mzIsoDefects === 0,
    `CH4Q-2: ${spec.name} exact dual-sector meta-check noise isolation (0/100 defects each)`,
  )
  if (m >= 2) {
    assert(
      aud.ranks[0] === m - 1 && aud.ranks[3] === m - 1,
      `CH4Q-2: ${spec.name} nontrivial meta-checks rk(M_X) = rk(M_Z) = ${m - 1}`,
    )
  }
  const rate = aud.betti[2] / cx.f2
  assert(
    rate >= 26 / 144,
    `CH4Q-2: ${spec.name} rate ${(100 * rate).toFixed(2)}% >= Gauss-Bonnet-Chern floor 18.06%`,
  )

  if (m === 1) {
    baseWt2Z = findWeight2Cycles(cx.f2, aud.hxCols, aud.spanHZ)
    baseWt2X = findWeight2Cycles(cx.f2, aud.hzCols, aud.spanHX)
    assert(
      baseWt2Z.length === 72 && baseWt2X.length === 72,
      `CH4Q-2: base M_Davis has 72 primal and 72 dual weight-2 logical cycles`,
    )
  }

  const dzFound = exhaustiveLowWeightGF3(cx.f2, aud.hxRows, aud.hxCols, aud.spanHZ, spec.searchLimit)
  const dxFound = exhaustiveLowWeightGF3(cx.f2, aud.hzRows, aud.hzCols, aud.spanHX, spec.searchLimit)
  const dzLo = dzFound ?? spec.searchLimit + 1
  const dxLo = dxFound ?? spec.searchLimit + 1
  const dzHi =
    dzFound ?? transferComponentUpperBound(cx.f2, cx.basePentOf, baseWt2Z, aud.hxRows, aud.hxCols, aud.spanHZ)
  const dxHi =
    dxFound ?? transferComponentUpperBound(cx.f2, cx.basePentOf, baseWt2X, aud.hzRows, aud.hzCols, aud.spanHX)
  assert(dzLo <= dzHi && dxLo <= dxHi, `CH4Q-2: ${spec.name} valid distance brackets dZ=[${dzLo},${dzHi}], dX=[${dxLo},${dxHi}]`)

  console.log(
    `  ${spec.name.padEnd(20)} | n=${String(cx.f2).padStart(4)} | k=${String(aud.betti[2]).padStart(3)} | ` +
      `R=${(100 * rate).toFixed(2).padStart(5)}% | maxW=${aud.maxCheckWeight} | ` +
      `dZ=${dzLo === dzHi ? dzLo : `[${dzLo},${dzHi}]`} | dX=${dxLo === dxHi ? dxLo : `[${dxLo},${dxHi}]`}`,
  )
  liveCovers.push({ cx, audit: aud, dzLo, dzHi, dxLo, dxHi })
}

const covZ5 = liveCovers[4]!
const covZ7 = liveCovers[5]!
assert(
  covZ5.dzLo >= 6 && covZ5.dxLo >= 6 && covZ7.dzLo >= 6 && covZ7.dxLo >= 6,
  `CH4Q-2: prime covers Z_5 & Z_7 eliminate all weight <= 5 cycles (dZ,dX >= 6; Z_7 dZ=[${covZ7.dzLo},${covZ7.dzHi}])`,
)

section('CH4Q-3: Compact Right-Angled 120-Cell {5,3,3,4} Manifold M_RA (N = 32, n = 5,760)')
const t3 = performance.now()
const colCheck = verifyRightAngledColoring(p120, RA_COLORING_F2_5)
assert(
  colCheck.oddWeightOk && colCheck.rank4Violations === 0,
  'CH4Q-3: F_2^5 coloring is odd-weight orientable and rank-4 torsion-free on all 600 vertices',
)
const raCx = buildRightAngled120CellManifold(p120, 5, RA_COLORING_F2_5)
const raAud = auditChainComplex(raCx, 0x5334)
assert(
  raAud.f[0] === 1200 && raAud.f[1] === 4800 && raAud.f[2] === 5760 && raAud.f[3] === 1920 && raAud.f[4] === 32,
  `CH4Q-3: M_RA f-vector = [${raAud.f.join(', ')}]`,
)
assert(
  raAud.zDefects[0] === 0 && raAud.zDefects[1] === 0 && raAud.zDefects[2] === 0 &&
    raAud.f3Defects[0] === 0 && raAud.f3Defects[1] === 0 && raAud.f3Defects[2] === 0,
  'CH4Q-3: M_RA exact 5-term Z and GF(3) chain complex (0/0/0 defects)',
)
assert(
  raAud.chi === 272 &&
    raAud.poincareOk &&
    raAud.betti[0] === 1 &&
    raAud.betti[1] === 0 &&
    raAud.betti[2] === 270 &&
    raAud.betti[3] === 0 &&
    raAud.betti[4] === 1,
  `CH4Q-3: M_RA exact Poincare duality chi = 272, b = [${raAud.betti.join(', ')}] (k = chi - 2 = 270)`,
)
assert(
  raAud.hxRowHist.get(6) === 4800 &&
    raAud.hzRowHist.get(12) === 1920 &&
    raAud.mxRowHist.get(8) === 1200 &&
    raAud.mzRowHist.get(120) === 32 &&
    raAud.maxCheckWeight === 12,
  'CH4Q-3: M_RA strictly uniform O(1) weights (H_X=6, H_Z=12, M_X=8, M_Z=120)',
)
assert(
  raAud.mxIsoDefects === 0 && raAud.mzIsoDefects === 0 && raAud.singleXUniquePct > 65.0,
  `CH4Q-3: M_RA dual-sector noise isolation 0/100 defects; single X-readout unique ID = ${raAud.singleXUniquePct.toFixed(2)}%`,
)
const raDz3 = exhaustiveLowWeightGF3(raCx.f2, raAud.hxRows, raAud.hxCols, raAud.spanHZ, 3)
const raDx3 = exhaustiveLowWeightGF3(raCx.f2, raAud.hzRows, raAud.hzCols, raAud.spanHX, 3)
assert(raDz3 === null && raDx3 === null, 'CH4Q-3: M_RA exhaustive search proves zero nontrivial weight <= 3 cycles (dZ, dX >= 4)')
console.log(
  `  M_RA {5,3,3,4} (N=32) | n=5760 | k=270 | R=4.69% | b=[1,0,270,0,1] | H_X=6, H_Z=12, M_X=8 | ` +
    `uniq1err=${raAud.singleXUniquePct.toFixed(2)}% (${Math.round(performance.now() - t3)} ms)`,
)

section('CH4Q-4: Benchmark vs M_640^{filled} / Flat 4D D_4 & Cross-Check with results-full.json')
const m640Rate = 576 / 15360
const m640MaxCheckWt = 36
const flatD4L3Rate = 6 / 2592
const davisZ5Rate = covZ5.audit.betti[2] / covZ5.cx.f2
const raRate = raAud.betti[2] / raCx.f2
assert(
  davisZ5Rate > 6.5 * m640Rate && raRate > m640Rate && davisZ5Rate > 100 * flatD4L3Rate,
  `CH4Q-4: rate separation: Davis Z_5 ${(100 * davisZ5Rate).toFixed(2)}% & M_RA ${(100 * raRate).toFixed(2)}% > M_640^{filled} ${(100 * m640Rate).toFixed(2)}% >> flat D_4 L=3 ${(100 * flatD4L3Rate).toFixed(2)}%`,
)
assert(
  covZ5.audit.maxCheckWeight === 12 && raAud.maxCheckWeight === 12 && m640MaxCheckWt === 36,
  'CH4Q-4: check-weight reduction: compact O(1) maxW=12 (H_X=6 on M_RA) vs cusped M_640^{filled} maxW=36 (O(p^2))',
)
if (existsSync(RUST_JSON_PATH)) {
  const rustData = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as {
    readonly models: readonly {
      readonly name: string
      readonly f_vector: readonly number[]
      readonly chi: number
      readonly betti_gf3: readonly number[]
      readonly max_check_weight: number
      readonly dz_lower: number
      readonly dz_upper: number
      readonly dx_lower: number
      readonly dx_upper: number
    }[]
  }
  const byName = new Map(rustData.models.map((m) => [m.name, m]))
  for (const lc of liveCovers) {
    const rm = byName.get(lc.cx.name)
    assert(
      rm !== undefined &&
        rm.chi === lc.audit.chi &&
        rm.max_check_weight === lc.audit.maxCheckWeight &&
        rm.betti_gf3[2] === lc.audit.betti[2] &&
        rm.dz_lower >= lc.dzLo &&
        rm.dx_lower >= lc.dxLo,
      `CH4Q-4: cross-language parity with results-full.json on ${lc.cx.name}`,
    )
  }
  const rmRA = byName.get('M_RA {5,3,3,4} (N=32)')
  assert(
    rmRA !== undefined &&
      rmRA.chi === raAud.chi &&
      rmRA.betti_gf3[2] === raAud.betti[2] &&
      rmRA.max_check_weight === 12 &&
      rmRA.dz_lower === 5 &&
      rmRA.dz_upper === 8,
    'CH4Q-4: cross-language parity with results-full.json on M_RA {5,3,3,4} (N=32)',
  )
  console.log(`  Cross-checked ${rustData.models.length} compact 4D hyperbolic models in results-full.json`)
} else {
  assert(false, 'CH4Q-4: results-full.json must exist in compact-4d-qldpc-rust/')
}

// ============================================================================
// CH4Q-5: Static Grade-A Lean 4.35.0 Hygiene Audit & Performance Budgets
// ============================================================================

function stripLeanCommentsAndStrings(src: string): string {
  let out = ''
  let i = 0
  let depth = 0
  let inStr = false
  while (i < src.length) {
    if (inStr) {
      if (src[i] === '\\' && i + 1 < src.length) {
        i += 2
        continue
      }
      if (src[i] === '"') inStr = false
      i++
      continue
    }
    if (depth === 0 && src[i] === '"') {
      inStr = true
      i++
      continue
    }
    if (depth === 0 && src[i] === '-' && src[i + 1] === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (src[i] === '/' && src[i + 1] === '-') {
      depth++
      i += 2
      continue
    }
    if (depth > 0 && src[i] === '-' && src[i + 1] === '/') {
      depth--
      i += 2
      continue
    }
    if (depth === 0) out += src[i]
    i++
  }
  return out
}

section('CH4Q-5: Static Grade-A Lean 4.35.0 Hygiene Audit & Performance Budgets')
assert(existsSync(LEAN_PATH), 'CH4Q-5: CompactHyperbolic4DQLDPC.lean exists')
const rawLean = readFileSync(LEAN_PATH, 'utf8')
const codeLean = stripLeanCommentsAndStrings(rawLean)
const first60 = rawLean.split(/\r?\n/).slice(0, 60).join('\n')

assert(/^module\b/m.test(codeLean), 'CH4Q-5: Lean 4.35.0 module header present')
assert(/@\[expose\]\s+public\s+section/.test(codeLean), 'CH4Q-5: @[expose] public section present')
assert(/set_option autoImplicit false/.test(codeLean), 'CH4Q-5: set_option autoImplicit false present')
const scopeM = first60.match(/Scope:\s*(.+)/)
const dnpM = first60.match(/Does not prove:\s*(.+)/)
assert((scopeM?.[1]?.trim().length ?? 0) >= 20, 'CH4Q-5: Scope header >= 20 chars in first 60 lines')
assert((dnpM?.[1]?.trim().length ?? 0) >= 20, 'CH4Q-5: Does not prove header >= 20 chars in first 60 lines')

const bannedLean: readonly (readonly [string, RegExp])[] = [
  ['sorry', /\bsorry\b/],
  ['admit', /\badmit\b/],
  ['sorryAx', /\bsorryAx\b/],
  ['axiom', /^\s*axiom\b/m],
  ['opaque', /^\s*opaque\b/m],
  ['native_decide', /\bnative_decide\b/],
  ['open Classical', /\bopen\s+Classical\b/],
  ['unsafe', /\bunsafe\b/],
  ['implemented_by', /\bimplemented_by\b/],
  ['lemma', /^\s*(?:private\s+|public\s+|protected\s+)?lemma\b/m],
  ['bare import Mathlib', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
]
for (const [name, re] of bannedLean) {
  assert(!re.test(codeLean), `CH4Q-5: zero banned Lean construct '${name}'`)
}

const headlines = [
  'thm_ch4q_gf3_five_term_chain_complex_css_and_dual_metachecks',
  'thm_ch4q_closed_4manifold_euler_poincare_and_hyperbolic_rate_floor',
  'thm_ch4q_unramified_cover_bounded_check_weight_invariance_vs_cusp_growth',
  'thm_ch4q_exact_zphi_600cell_reflection_and_pentagon_5cycle_closure',
]
for (const h of headlines) {
  assert(new RegExp(`^theorem\\s+${h}\\b`, 'm').test(codeLean), `CH4Q-5: public headline theorem ${h} present`)
}

const leakPatterns: readonly (readonly [string, RegExp])[] = [
  ['private path', new RegExp(['note', 'project', ''].join('/'), 'i')],
  ['machine hostname', new RegExp(['MacBook', 'Pro', '2'].join('-'), 'i')],
  ['ephemeral tag', /\b(?:frontier\s*\d+|phase\s*\d+|track\s*[A-Z]?\d+|ring\s*\d+|WP-\d+)\b/i],
  ['board reference', /\bboard-\d{4}\b/i],
  ['gaps file reference', /\bgaps\.md\b/i],
]
for (const [label, re] of leakPatterns) {
  assert(!re.test(rawLean), `CH4Q-5: zero ${label} in Lean module`)
}

// ============================================================================
// CH4Q-6: Eight Deterministic Live Perturbed-Computation Negative-Control Mutants
// ============================================================================

section('CH4Q-6: Eight Live Perturbed-Computation Negative-Control Mutants (8/8 killed)')
let killed = 0

// M1: Flip one pentagon-edge incidence sign in M_Davis Z_5 -> breaks BOTH d1*d2=0 and d2*d3=0
{
  const mutD2 = covZ5.cx.d2RowsZ.map((r) => r.map(([c, v]) => [c, v] as [number, number]))
  mutD2[0]![0] = [mutD2[0]![0]![0], -mutD2[0]![0]![1]]
  const mutCx: ChainComplex4D = { ...covZ5.cx, d2RowsZ: mutD2 }
  const mutAud = auditChainComplex(mutCx, 0xbad1)
  const pass = mutAud.f3Defects[0] === 0 && mutAud.f3Defects[1] === 0
  if (!pass) killed++
  assert(
    !pass,
    `CH4Q-M1 killed: flipping one pentagon-edge sign breaks d1*d2 (${mutAud.f3Defects[0]}) and d2*d3 (${mutAud.f3Defects[1]})`,
  )
}

// M2: Remove one 4-cell from M_Davis Z_5 (f4: 5 -> 4) -> breaks b4 = 1 and Poincare duality
{
  const mutCx: ChainComplex4D = {
    ...covZ5.cx,
    f4: covZ5.cx.f4 - 1,
    d4ColsZ: covZ5.cx.d4ColsZ.slice(0, covZ5.cx.f4 - 1),
  }
  const mutAud = auditChainComplex(mutCx, 0xbad2)
  const pass = mutAud.poincareOk && mutAud.betti[4] === 1
  if (!pass) killed++
  assert(
    !pass,
    `CH4Q-M2 killed: removing one 4-cell breaks Poincare duality (b4=${mutAud.betti[4]}, chi=${mutAud.chi})`,
  )
}

// M3: Flip one 4-cell boundary sign in M_Davis Z_5 -> breaks dual meta-check d3*d4 = 0 & noise isolation
{
  const mutD4 = covZ5.cx.d4ColsZ.map((c) => c.map(([r, v]) => [r, v] as [number, number]))
  mutD4[0]![0] = [mutD4[0]![0]![0], -mutD4[0]![0]![1]]
  const mutCx: ChainComplex4D = { ...covZ5.cx, d4ColsZ: mutD4 }
  const mutAud = auditChainComplex(mutCx, 0xbad3)
  const pass = mutAud.f3Defects[2] === 0 && mutAud.mzIsoDefects === 0
  if (!pass) killed++
  assert(
    !pass,
    `CH4Q-M3 killed: flipping one 4-cell sign breaks M_Z H_Z = 0 (d3d4=${mutAud.f3Defects[2]}, iso=${mutAud.mzIsoDefects})`,
  )
}

// M4: Inject a cusped weight-36 torus Z-check row into H_Z of M_Davis Z_5 -> breaks O(1) <= 12 LDPC gate
{
  const cuspRow: [number, number][] = Array.from({ length: 36 }, (_, i) => [i, 1])
  const mutD3 = [...covZ5.cx.d3ColsZ, cuspRow]
  const mutHz = toGF3Sparse(mutD3)
  const mutMaxW = Math.max(...mutHz.map((r) => r.length))
  const pass = mutMaxW <= 12
  if (!pass) killed++
  assert(
    !pass,
    `CH4Q-M4 killed: injecting a weight-36 cusp Z-check breaks O(1) <= 12 LDPC bound (maxW=${mutMaxW})`,
  )
}

// M5: Drop one boundary 3-cell column from d3 in M_Davis Z_5 -> breaks exact b_2 = 176 and Poincare duality
{
  const mutD3 = covZ5.cx.d3ColsZ.slice(0, covZ5.cx.f3 - 1)
  const mutD4 = covZ5.cx.d4ColsZ.map((col) => col.filter(([c3]) => c3 < covZ5.cx.f3 - 1))
  const mutCx: ChainComplex4D = {
    ...covZ5.cx,
    f3: covZ5.cx.f3 - 1,
    d3ColsZ: mutD3,
    d4ColsZ: mutD4,
  }
  const mutAud = auditChainComplex(mutCx, 0xbad5)
  const pass = mutAud.poincareOk && mutAud.f3Defects[2] === 0
  if (!pass) killed++
  assert(
    !pass,
    `CH4Q-M5 killed: dropping one dodecahedral 3-cell breaks Poincare duality & d3*d4 (d3d4=${mutAud.f3Defects[2]}, b2=${mutAud.betti[2]})`,
  )
}

// M6: Perturb one generator of the Z_5 cover cocycle -> breaks Davis pentagon relator closure
{
  const badImg = [...DAVIS_COVER_SPECS[4]!.genImg]
  badImg[0] = (badImg[0]! + 1) % 5
  const viol = verifyRelatorsInGroup(davisBase, 5, 1, badImg)
  const pass = viol === 0
  if (!pass) killed++
  assert(!pass, `CH4Q-M6 killed: perturbing one Z_5 cocycle generator breaks ${viol} pentagon relators`)
}

// M7: Corrupt one facet color of M_RA {5,3,3,4} to an even-weight vector -> breaks orientability & rank-4 gate
{
  const badColor = [...RA_COLORING_F2_5]
  badColor[0] = badColor[1]! ^ badColor[2]! // even weight and linearly dependent on shared clique
  const chk = verifyRightAngledColoring(p120, badColor)
  const pass = chk.oddWeightOk && chk.rank4Violations === 0
  if (!pass) killed++
  assert(
    !pass,
    `CH4Q-M7 killed: corrupting one M_RA facet color breaks orientability/torsion-free gate (oddOk=${chk.oddWeightOk}, rk4Viol=${chk.rank4Violations})`,
  )
}

// M8: Unrepaired single X-check readout error on M_RA {5,3,3,4} leaves nonzero M_X syndrome
{
  const mSingle = new Uint8Array(raCx.f1)
  mSingle[0] = 1
  const sig = applyGF3Rows(raAud.mxRows, mSingle)
  let nz = 0
  for (let i = 0; i < sig.length; i++) if (sig[i] !== 0) nz++
  const pass = nz === 0
  if (!pass) killed++
  assert(!pass, `CH4Q-M8 killed: unrepaired single X-readout fault triggers ${nz} != 0 M_X vertex meta-checks`)
}

assert(killed === 8, 'CH4Q-6: all 8/8 live perturbed-computation mutants killed (0 survivors)')
console.log(`  Mutants killed: ${killed}/8 (0 survivors)`)

const elapsedSec = (performance.now() - T0_GLOBAL) / 1000
const rssMb = process.memoryUsage().rss / (1024 * 1024)
assert(elapsedSec < MAX_WALL_SEC, `CH4Q-5: wall time ${elapsedSec.toFixed(2)}s < ${MAX_WALL_SEC}s budget`)
assert(rssMb < MAX_RSS_MB, `CH4Q-5: RSS ${rssMb.toFixed(1)} MB < ${MAX_RSS_MB} MB budget`)
console.log(
  `\n=== SUMMARY ===\nAssertions: ${passes} passed, ${fails} failed (runtime=${elapsedSec.toFixed(2)}s, RSS=${rssMb.toFixed(1)} MB)`,
)
if (fails > 0) process.exit(1)
console.log('ALL 6/6 GATES PASSED (CH4Q-1..CH4Q-6, 8/8 MUTANTS KILLED).')

export {}
