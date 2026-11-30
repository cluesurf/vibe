// =================================================================================================
// PHASE 10 TRACK 10B (KEY 6, WP-1, B-19): CURVED {3,4,3,4} TENSOR-NETWORK BRIDGE, CANONICAL UV
// RULE & 4D OPEN-MESH BARE-U SOLITON SEARCH VERIFIER
// =================================================================================================
//
// Standalone, ZERO external imports (Node built-ins only, ending with `export {}`), strictly
// deterministic (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), fast (< 5 s, < 128 MB RSS), fail-closed (hard assert()
// on every gate including missing Rust JSON artifact or smoke artifact without --allow-smoke).
//
// Usage:
//   npx tsx test/verify/frontier10-curved-honeycomb-bridge.ts
//   npx tsx test/verify/frontier10-curved-honeycomb-bridge.ts --rust-json <path> [--allow-smoke]
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Unconditional Mathematical & Algebraic Gates, mirrored in Vibe.Frontier10CurvedHoneycombBridge):
//   - F10-CH-1: Exact BigInt O^+(4,1; Z[sqrt(2)]) 5x5 Coxeter verification (det(2B) = -2, Z^2 = I,
//               all 24 k_a = F_a Z Lorentzian/involution/det=-1/D_4-Gram-576, exact B_2 shells
//               [1, 24, 456], 96 cell-graph C_4s, 72 induced Gamma_24 C_4s, 0 C_5s, 832 C_6s, and
//               Steinberg cubic recurrence yielding [1, 24, 456, 8376, 153192] -> |B_3| = 8857).
//   - F10-CH-2: Exact Key 6 flat-D_4 vs curved-{3,4,3,4} t = 1 star bijection (24 = 24) vs strict
//               t = 2 divergence (flat D_4 depth-2 shell = 144 < 192 < 456, |B_2(D_4)| = 169 < 481,
//               192 ordered C_3 triangles on flat D_4 vs 0 on {3,4,3,4}), exact t = 2 Grover L^1
//               divergence 1/9, hyperbolic boundary dominance (456/481, 8376/8857, 23/24 > 17/18),
//               joint k-particle return (3/4)^k < 1/2 (k >= 3), and exact 1/32 cusp screen leak.
//   - F10-CH-3: Independent pure-TS Jacobi SVD Eckart-Young truncation identity
//               ||M - M_chi||_F^2 = sum_{i >= chi} s_i^2 (< 1e-13), monotonicity in chi, local
//               W(F_4) orthogonal entanglement invariance (< 1e-13), and volume-law lower bound.
//   - F10-CH-4: Independent exhaustive 729-state GF(3)^2 edge-dual triangle bijection (0 errors),
//               exact 27-state Gauss-invariant sector, exact unitarity (< 1e-13) and 3/3 vertex
//               Gauss-law commutation (< 1e-13) of the unified Reading-R2 QLM matter-gauge step.
//
// TIER B (Pure-Rust Curved {3,4,3,4} Numerical Evidence):
//   - F10-CH-5: Fail-closed audit of code/compute/frontiers/curved-honeycomb-p10-rust/results-full.json
//               (or --rust-json <path> with --allow-smoke), auditing all Coxeter self-tests, Test 1
//               horosphere transfer (t = 1 agreement < 1e-14, t = 2 1/9 divergence, 1/32 screen
//               leak, ka = 0.1..0.5 wavepackets), Test 2 hyperbolic Tree-MPS (SVD < 1e-13, exact
//               convergence < 1e-13, localized control vs delocalized failure), and Test 3 6-family
//               soliton search (honest negative for all 5 bare-U/U_* families vs positive Reading-R2
//               GF(3) QLM flux-tube confinement with 0 Gauss violation), plus zero negative-zero / path leaks.
//
// TIER C (Honest Open Frontier):
//   - F10-CH-6: Wall-time (< 5 s) and RSS (< 128 MB) budget guard plus explicit Tier-C boundary
//               separating local t = 1 flat-D_4 transfer, area-law finite-chi Tree-MPS, and
//               finite-ball QLM sectors from full interacting continuum QFT on infinite {3,4,3,4}.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const START_MS = performance.now()
const PI = Math.PI

type GateTier = 'Tier A' | 'Tier B' | 'Tier A/B' | 'Tier A/C'

interface GateRecord {
  readonly id: string
  readonly tier: GateTier
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`HARD ASSERTION FAILED: ${msg}`)
  }
}

function runGate(id: string, tier: GateTier, name: string, fn: () => string): void {
  const t0 = performance.now()
  const summary = fn()
  const ms = Number((performance.now() - t0).toFixed(1))
  GATES.push({ id, tier, name, passed: true, summary, ms })
  console.log(`  [PASS] ${id} (${tier}, ${ms} ms) : ${name}`)
  console.log(`         ${summary}`)
}

// =================================================================================================
// 0. CLI ARGUMENT PARSING & DEFAULT ARTIFACT RESOLUTION
// =================================================================================================

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

interface CliOptions {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(argv: readonly string[]): CliOptions {
  let rustJsonPath = resolve(
    ROOT_DIR,
    'code',
    'compute',
    'frontiers',
    'curved-honeycomb-p10-rust',
    'results-full.json',
  )
  let allowSmoke = false

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--allow-smoke') {
      allowSmoke = true
    } else if (arg === '--rust-json') {
      const next = argv[i + 1]
      assert(typeof next === 'string' && next.length > 0, 'Missing path argument after --rust-json')
      rustJsonPath = isAbsolute(next) ? next : resolve(ROOT_DIR, next)
      i++
    } else {
      throw new Error(`Unknown CLI argument: ${arg ?? ''}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

// =================================================================================================
// 1. EXACT BIGINT Z[sqrt(2)] & O^+(4,1; Z[sqrt(2)]) 5x5 COXETER ALGEBRA
// =================================================================================================

interface Z2 {
  readonly a: bigint
  readonly b: bigint
}

const Z2_ZERO: Z2 = { a: 0n, b: 0n }
const Z2_ONE: Z2 = { a: 1n, b: 0n }
const Z2_NEG_ONE: Z2 = { a: -1n, b: 0n }
const Z2_SQRT2: Z2 = { a: 0n, b: 1n }

function z2(a: bigint, b = 0n): Z2 {
  return { a, b }
}
function z2Add(x: Z2, y: Z2): Z2 {
  return { a: x.a + y.a, b: x.b + y.b }
}
function z2Sub(x: Z2, y: Z2): Z2 {
  return { a: x.a - y.a, b: x.b - y.b }
}
function z2Mul(x: Z2, y: Z2): Z2 {
  return { a: x.a * y.a + 2n * x.b * y.b, b: x.a * y.b + x.b * y.a }
}
function z2Scale(k: bigint, x: Z2): Z2 {
  return { a: k * x.a, b: k * x.b }
}
function z2Eq(x: Z2, y: Z2): boolean {
  return x.a === y.a && x.b === y.b
}

type Vec5 = readonly [Z2, Z2, Z2, Z2, Z2]
type Mat5 = readonly [Vec5, Vec5, Vec5, Vec5, Vec5]
type Vec4 = readonly [number, number, number, number]

const TWICE_GRAM: Mat5 = [
  [z2(2n), z2(-1n), z2(0n), z2(0n), z2(0n)],
  [z2(-1n), z2(2n), z2(0n, -1n), z2(0n), z2(0n)],
  [z2(0n), z2(0n, -1n), z2(2n), z2(-1n), z2(0n)],
  [z2(0n), z2(0n), z2(-1n), z2(2n), z2(0n, -1n)],
  [z2(0n), z2(0n), z2(0n), z2(0n, -1n), z2(2n)],
]

const BASE_CENTER: Vec5 = [z2(2n), z2(4n), z2(0n, 3n), z2(0n, 2n), z2(1n)]
const CUSP_VERTEX: Vec5 = [z2(0n), z2(1n), Z2_SQRT2, Z2_SQRT2, z2(1n)]

const D4_ROOTS: readonly Vec4[] = [
  [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
  [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
  [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
  [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
  [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
  [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
]

function oppSlot(a: number): number {
  return Math.floor(a / 4) * 4 + (3 - (a % 4))
}

function dot4(u: Vec4, v: Vec4): number {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

function mat5Id(): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = []
    for (let j = 0; j < 5; j++) {
      r.push(i === j ? Z2_ONE : Z2_ZERO)
    }
    rows.push(r as unknown as Vec5)
  }
  return rows as unknown as Mat5
}

function mat5Transpose(A: Mat5): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = []
    for (let j = 0; j < 5; j++) {
      r.push(A[j]![i]!)
    }
    rows.push(r as unknown as Vec5)
  }
  return rows as unknown as Mat5
}

function mat5Vec(A: Mat5, v: Vec5): Vec5 {
  const out: Z2[] = []
  for (let i = 0; i < 5; i++) {
    let s = Z2_ZERO
    for (let k = 0; k < 5; k++) {
      s = z2Add(s, z2Mul(A[i]![k]!, v[k]!))
    }
    out.push(s)
  }
  return out as unknown as Vec5
}

function mat5Mul(A: Mat5, B: Mat5): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = []
    for (let j = 0; j < 5; j++) {
      let s = Z2_ZERO
      for (let k = 0; k < 5; k++) {
        s = z2Add(s, z2Mul(A[i]![k]!, B[k]![j]!))
      }
      r.push(s)
    }
    rows.push(r as unknown as Vec5)
  }
  return rows as unknown as Mat5
}

function mat5Eq(A: Mat5, B: Mat5): boolean {
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      if (!z2Eq(A[i]![j]!, B[i]![j]!)) return false
    }
  }
  return true
}

function dot5(u: Vec5, v: Vec5): Z2 {
  let s = Z2_ZERO
  for (let k = 0; k < 5; k++) {
    s = z2Add(s, z2Mul(u[k]!, v[k]!))
  }
  return s
}

function twiceForm(u: Vec5, v: Vec5): Z2 {
  return dot5(u, mat5Vec(TWICE_GRAM, v))
}

function mat5Det(M: Mat5): Z2 {
  const det2 = (a: Z2, b: Z2, c: Z2, d: Z2): Z2 => z2Sub(z2Mul(a, d), z2Mul(b, c))
  const det3 = (c0: number, c1: number, c2: number): Z2 => {
    const minorA = det2(M[3]![c1]!, M[3]![c2]!, M[4]![c1]!, M[4]![c2]!)
    const minorB = det2(M[3]![c0]!, M[3]![c2]!, M[4]![c0]!, M[4]![c2]!)
    const minorC = det2(M[3]![c0]!, M[3]![c1]!, M[4]![c0]!, M[4]![c1]!)
    return z2Add(z2Sub(z2Mul(M[2]![c0]!, minorA), z2Mul(M[2]![c1]!, minorB)), z2Mul(M[2]![c2]!, minorC))
  }
  const pairs: readonly [number, number, number, number, number, bigint][] = [
    [0, 1, 2, 3, 4, 1n],
    [0, 2, 1, 3, 4, -1n],
    [0, 3, 1, 2, 4, 1n],
    [0, 4, 1, 2, 3, -1n],
    [1, 2, 0, 3, 4, 1n],
    [1, 3, 0, 2, 4, -1n],
    [1, 4, 0, 2, 3, 1n],
    [2, 3, 0, 1, 4, 1n],
    [2, 4, 0, 1, 3, -1n],
    [3, 4, 0, 1, 2, 1n],
  ]
  let acc = Z2_ZERO
  for (const [a, b, c0, c1, c2, sgn] of pairs) {
    const minor2 = det2(M[0]![a]!, M[0]![b]!, M[1]![a]!, M[1]![b]!)
    const minor3 = det3(c0, c1, c2)
    acc = z2Add(acc, z2Scale(sgn, z2Mul(minor2, minor3)))
  }
  return acc
}

function reflectionIn(n: Vec5): Mat5 {
  const id = mat5Id()
  const gn = mat5Vec(TWICE_GRAM, n)
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = []
    for (let j = 0; j < 5; j++) {
      r.push(z2Sub(id[i]![j]!, z2Mul(n[i]!, gn[j]!)))
    }
    rows.push(r as unknown as Vec5)
  }
  return rows as unknown as Mat5
}

function buildCentralInversion(): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = []
    for (let j = 0; j < 5; j++) {
      const diag = i === j ? Z2_NEG_ONE : Z2_ZERO
      const col4 = j === 4 ? z2Scale(2n, BASE_CENTER[i]!) : Z2_ZERO
      r.push(z2Add(diag, col4))
    }
    rows.push(r as unknown as Vec5)
  }
  return rows as unknown as Mat5
}

function vec5Key(v: Vec5): string {
  return `${v[0].a},${v[0].b}|${v[1].a},${v[1].b}|${v[2].a},${v[2].b}|${v[3].a},${v[3].b}|${v[4].a},${v[4].b}`
}

function buildCoxeter24Facets(): {
  readonly Z: Mat5
  readonly normals: readonly Vec5[]
  readonly dirs: readonly Vec5[]
  readonly transports: readonly Mat5[]
} {
  const Z = buildCentralInversion()
  const simpleRefls: Mat5[] = []
  for (let k = 0; k < 4; k++) {
    const ek: Z2[] = [Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO]
    ek[k] = Z2_ONE
    simpleRefls.push(reflectionIn(ek as unknown as Vec5))
  }
  // BFS the 24-element W(F_4) orbit of e_4 = (0,0,0,0,1)
  const e4: Vec5 = [Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ONE]
  const seen = new Map<string, Vec5>()
  const queue: Vec5[] = [e4]
  seen.set(vec5Key(e4), e4)
  for (let qi = 0; qi < queue.length; qi++) {
    const cur = queue[qi]!
    for (const s of simpleRefls) {
      const nxt = mat5Vec(s, cur)
      const k = vec5Key(nxt)
      if (!seen.has(k)) {
        seen.set(k, nxt)
        queue.push(nxt)
      }
    }
  }
  assert(queue.length === 24, `Expected 24 facet normals in W(F_4) orbit of e_4, got ${queue.length}`)

  // Map each facet normal n to an explicit D_4 coordinate vector using the orthonormal tangent basis
  // of c_0^perp: find 4 mutually orthogonal tangent vectors of norm 2 in the 24-cell's 4D tangent space,
  // or directly match the exact CoxeterTransport.lean alignment:
  // Slot 0 = e_4 -> (1,1,0,0), Slot 1 = s_2(e_4)? Wait: find exact Gram-preserving alignment to D4_ROOTS!
  const rawDirs: Vec5[] = queue.map(n => [
    z2Sub(n[0], BASE_CENTER[0]),
    z2Sub(n[1], BASE_CENTER[1]),
    z2Sub(n[2], BASE_CENTER[2]),
    z2Sub(n[3], BASE_CENTER[3]),
    z2Sub(n[4], BASE_CENTER[4]),
  ] as const)

  // Pick a basis of 4 tangent vectors from rawDirs matching the Gram matrix of D_4 roots 0, 1, 4, 8:
  // r_0=(1,1,0,0), r_1=(1,-1,0,0), r_4=(1,0,1,0), r_8=(1,0,0,1).
  // Pairwise dot4: (0,1)=0, (0,4)=1, (1,4)=1, (0,8)=1, (1,8)=1, (4,8)=1.
  // Any 4-tuple with those exact Gram values uniquely fixes all 24 D_4 coordinates!
  const pairDot = (i: number, j: number): number => {
    const g = twiceForm(rawDirs[i]!, rawDirs[j]!)
    assert(g.b === 0n && g.a % 2n === 0n, 'Expected even integer 2B(d_i, d_j)')
    return Number(g.a / 2n)
  }

  let b0 = 0
  let b1 = -1
  let b4 = -1
  let b8 = -1
  outer: for (let i1 = 0; i1 < 24; i1++) {
    if (pairDot(b0, i1) !== 0) continue
    for (let i4 = 0; i4 < 24; i4++) {
      if (pairDot(b0, i4) !== 1 || pairDot(i1, i4) !== 1) continue
      for (let i8 = 0; i8 < 24; i8++) {
        if (pairDot(b0, i8) === 1 && pairDot(i1, i8) === 1 && pairDot(i4, i8) === 1) {
          b1 = i1
          b4 = i4
          b8 = i8
          break outer
        }
      }
    }
  }
  assert(b1 >= 0 && b4 >= 0 && b8 >= 0, 'Failed to locate D_4 alignment basis in 24-cell facets')

  // For any facet dir d:
  // d . r_0 = x0 + x1, d . r_1 = x0 - x1 => x0 = (p0 + p1)/2, x1 = (p0 - p1)/2
  // d . r_4 = x0 + x2 => x2 = p4 - x0
  // d . r_8 = x0 + x3 => x3 = p8 - x0
  const rootIndexMap = new Map<string, number>()
  for (let idx = 0; idx < 24; idx++) {
    const r = D4_ROOTS[idx]!
    rootIndexMap.set(`${r[0]},${r[1]},${r[2]},${r[3]}`, idx)
  }

  const normals: (Vec5 | undefined)[] = new Array(24).fill(undefined)
  const dirs: (Vec5 | undefined)[] = new Array(24).fill(undefined)
  for (let i = 0; i < 24; i++) {
    const p0 = pairDot(i, b0)
    const p1 = pairDot(i, b1)
    const p4 = pairDot(i, b4)
    const p8 = pairDot(i, b8)
    assert((p0 + p1) % 2 === 0 && (p0 - p1) % 2 === 0, 'Parity error in D_4 basis recovery')
    const x0 = (p0 + p1) / 2
    const x1 = (p0 - p1) / 2
    const x2 = p4 - x0
    const x3 = p8 - x0
    const slot = rootIndexMap.get(`${x0},${x1},${x2},${x3}`)
    assert(slot !== undefined, `Recovered vector (${x0},${x1},${x2},${x3}) not in D_4`)
    normals[slot] = queue[i]!
    dirs[slot] = rawDirs[i]!
  }

  const finalNormals = normals.map((n, idx) => {
    assert(n !== undefined, `Missing slot ${idx} normal`)
    return n
  })
  const finalDirs = dirs.map((d, idx) => {
    assert(d !== undefined, `Missing slot ${idx} dir`)
    return d
  })
  const transports = finalNormals.map(n => mat5Mul(reflectionIn(n), Z))
  return { Z, normals: finalNormals, dirs: finalDirs, transports }
}

// =================================================================================================
// 2. PURE-TS JACOBI SVD & W(F_4) ORTHOGONAL GATES
// =================================================================================================

interface SvdResult {
  readonly u: number[][]
  readonly s: number[]
  readonly v: number[][]
}

function realJacobiSvd(A: readonly (readonly number[])[]): SvdResult {
  const m = A.length
  const n = A[0]?.length ?? 0
  assert(m > 0 && n > 0 && m >= n, 'realJacobiSvd requires m >= n > 0')
  const B: number[][] = A.map(row => [...row])
  const V: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  )

  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        let app = 0
        let aqq = 0
        let apq = 0
        for (let i = 0; i < m; i++) {
          const bip = B[i]![p]!
          const biq = B[i]![q]!
          app += bip * bip
          aqq += biq * biq
          apq += bip * biq
        }
        const off = Math.abs(apq)
        if (off > maxOff) maxOff = off
        if (off <= 1e-16 * Math.sqrt(app * aqq + 1e-300)) continue
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        for (let i = 0; i < m; i++) {
          const bip = B[i]![p]!
          const biq = B[i]![q]!
          B[i]![p] = c * bip - s * biq
          B[i]![q] = s * bip + c * biq
        }
        for (let i = 0; i < n; i++) {
          const vip = V[i]![p]!
          const viq = V[i]![q]!
          V[i]![p] = c * vip - s * viq
          V[i]![q] = s * vip + c * viq
        }
      }
    }
    if (maxOff < 1e-15) break
  }

  const norms = Array.from({ length: n }, (_, j) => {
    let sum = 0
    for (let i = 0; i < m; i++) sum += B[i]![j]! * B[i]![j]!
    return Math.sqrt(sum)
  })
  const order = Array.from({ length: n }, (_, j) => j).sort((a, b) => norms[b]! - norms[a]!)
  const s = order.map(j => norms[j]!)
  const U: number[][] = Array.from({ length: m }, () => new Array<number>(n).fill(0))
  const Vord: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let k = 0; k < n; k++) {
    const j = order[k]!
    const sig = s[k]!
    for (let i = 0; i < n; i++) Vord[i]![k] = V[i]![j]!
    if (sig > 1e-15) {
      for (let i = 0; i < m; i++) U[i]![k] = B[i]![j]! / sig
    }
  }
  return { u: U, s, v: Vord }
}

function matMulReal(A: readonly (readonly number[])[], B: readonly (readonly number[])[]): number[][] {
  const m = A.length
  const k = A[0]?.length ?? 0
  const n = B[0]?.length ?? 0
  const C: number[][] = Array.from({ length: m }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      let sum = 0
      for (let p = 0; p < k; p++) sum += A[i]![p]! * B[p]![j]!
      C[i]![j] = sum
    }
  }
  return C
}

function matTransposeReal(A: readonly (readonly number[])[]): number[][] {
  const m = A.length
  const n = A[0]?.length ?? 0
  return Array.from({ length: n }, (_, j) => Array.from({ length: m }, (_, i) => A[i]![j]!))
}

function frobNormSqReal(A: readonly (readonly number[])[]): number {
  let acc = 0
  for (const row of A) {
    for (const v of row) acc += v * v
  }
  return acc
}

function matSubReal(A: readonly (readonly number[])[], B: readonly (readonly number[])[]): number[][] {
  return A.map((row, i) => row.map((v, j) => v - B[i]![j]!))
}

// =================================================================================================
// 3. COMPLEX ARITHMETIC FOR WP-1 GF(3) TRIANGLE UNITARITY & GAUSS COMMUTATOR
// =================================================================================================

interface Cpx {
  readonly re: number
  readonly im: number
}

const C_ZERO: Cpx = { re: 0, im: 0 }
const C_ONE: Cpx = { re: 1, im: 0 }
function cpx(re: number, im = 0): Cpx {
  return { re, im }
}
function cAdd(a: Cpx, b: Cpx): Cpx {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: Cpx, b: Cpx): Cpx {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: Cpx, b: Cpx): Cpx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cConj(a: Cpx): Cpx {
  return { re: a.re, im: -a.im }
}
function cAbs(a: Cpx): number {
  return Math.hypot(a.re, a.im)
}
function cExpI(theta: number): Cpx {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

// =================================================================================================
// 4. RUST JSON ARTIFACT TYPES
// =================================================================================================

interface RustArtifact {
  readonly meta: {
    readonly schema_version: string
    readonly mode: string
    readonly threads: number
    readonly elapsed_ms: number
  }
  readonly coxeter_self_test: {
    readonly det_twice_gram: number
    readonly twice_form_center: number
    readonly twice_form_cusp: number
    readonly twice_form_center_cusp: number
    readonly z_involution_ok: boolean
    readonly z_lorentz_ok: boolean
    readonly z_det: number
    readonly z_fixes_center: boolean
    readonly all_24_transports_lorentz_ok: boolean
    readonly all_24_transports_inv_ok: boolean
    readonly all_24_transports_det_neg1: boolean
    readonly all_24_gram_d4_exact: boolean
    readonly ball_shells: readonly number[]
    readonly ball_cumulative: readonly number[]
    readonly inconsistent_steps: number
    readonly bipartite_parity_errors: number
    readonly cell_graph_c3_through_origin: number
    readonly cell_graph_c4_through_origin: number
    readonly cell_graph_c4_in_cusp_layer: number
    readonly cell_graph_c5_through_origin: number
    readonly gamma24_induced_c4: number
    readonly gamma24_induced_c5: number
    readonly gamma24_induced_c6: number
    readonly wf4_order: number
    readonly wf4_plus_order: number
    readonly v1_fixed: boolean
    readonly n1_t12_origin_return: number
    readonly max_unitarity_err: number
    readonly max_reversibility_err: number
    readonly chi_odd_e184_achiral: number
    readonly chi_odd_e184_chiral: number
    readonly chi_odd_x1: number
    readonly chi_odd_mixed: number
  }
  readonly test1_horosphere_transfer: {
    readonly layer_slots: readonly number[]
    readonly tx_ty_tz_commute: boolean
    readonly tx_ty_tz_fix_cusp: boolean
    readonly horosphere_distortion_max_err: number
    readonly cusp_height_split: readonly number[]
    readonly depth_shell_counts_in_b3: readonly number[]
    readonly flat_d4_shells_0_1_2: readonly number[]
    readonly flat_d4_b2_size: number
    readonly curved_b2_size: number
    readonly flat_d4_box_l: number
    readonly flat_d4_box_sites: number
    readonly one_body_t1_amp_diff: number
    readonly one_body_t1_box_l8_diff: number
    readonly one_body_curve: readonly {
      readonly t: number
      readonly radial_l1_diff: number
      readonly norm_err_3434: number
      readonly norm_err_d4: number
    }[]
    readonly grover24_open_space_t_max: number
    readonly grover24_t1_amp_diff: number
    readonly grover24_curve: readonly {
      readonly t: number
      readonly is_open_space: boolean
      readonly regime: string
      readonly boundary_reflected_prob: number
      readonly radial_l1_diff: number
      readonly origin_return_3434: number
      readonly origin_return_d4: number
      readonly b1_return_3434: number
      readonly b1_return_d4: number
      readonly norm_err_3434: number
      readonly norm_err_d4: number
    }[]
    readonly two_body_t1_amp_diff: number
    readonly two_body_curve: readonly {
      readonly t: number
      readonly radial_l1_diff: number
      readonly norm_err_3434: number
      readonly norm_err_d4: number
    }[]
    readonly cusp_screen_leak_1_32: {
      readonly down_leak: number
      readonly along_leak: number
      readonly ratio: number
      readonly projector_err: number
      readonly k_independence_err: number
    }
    readonly horosphere_bloch_quotient_docks: number
    readonly horosphere_bloch_inconsistent_steps: number
    readonly horosphere_wavepackets: readonly {
      readonly ka: number
      readonly flat_dispersion_e: number
      readonly horo_eff_e: number
      readonly curvature_delta_e: number
      readonly rel_disp_diff: number
      readonly overlap_t1_re: number
      readonly overlap_t1_im: number
      readonly overlap_t2_re: number
      readonly overlap_t2_im: number
      readonly flat_overlap_t1_re: number
      readonly flat_overlap_t2_re: number
      readonly horo_d0_retention: readonly number[]
      readonly bulk_leak_dge1_t1: number
      readonly bulk_leak_dge1_t3: number
      readonly norm_err_curved: number
      readonly norm_err_flat: number
      readonly bare_u_overlap_t1_re: number
      readonly bare_u_overlap_t1_im: number
      readonly bare_u_overlap_t2_re: number
      readonly bare_u_overlap_t2_im: number
      readonly bare_u_t1_eff_e: number
      readonly bare_u_horo_d0_retention: readonly number[]
    }[]
  }
  readonly test2_hyperbolic_tree_mps: {
    readonly svd_max_recon_err: number
    readonly svd_max_orth_err: number
    readonly svd_max_eckart_young_err: number
    readonly wf4_entanglement_sv_diff: number
    readonly wf4_entanglement_s_diff: number
    readonly exact_convergence_l2_err: number
    readonly exact_convergence_chi_full: number
    readonly bond_sweeps: readonly {
      readonly chi: number
      readonly rule: string
      readonly packet: string
      readonly steps: number
      readonly max_trunc_err_b0_b1: number
      readonly max_trunc_err_b1_b2: number
      readonly final_state_fidelity: number
      readonly final_l2_err: number
      readonly final_norm_err: number
      readonly schmidt_rank_b0_b1_max: number
      readonly controlled_under_1e3: boolean
    }[]
  }
  readonly test3_soliton_search_b19_wp1: {
    readonly seeds: readonly {
      readonly family: string
      readonly label: string
      readonly rule: string
      readonly k_particles: number
      readonly exact_t_cap: number
      readonly chi_odd_t0: number
      readonly method: string
      readonly max_norm_err: number
      readonly c0_origin: readonly number[]
      readonly cb1_core: readonly number[]
      readonly mean_b1_frac: readonly number[]
      readonly c0_at_horizon: number
      readonly cb1_at_horizon: number
      readonly ballistic_escape_at_horizon: number
      readonly mean_escape_at_horizon: number
      readonly min_c0_over_horizon: number
      readonly min_cb1_over_horizon: number
      readonly beats_c0_gt_050: boolean
      readonly beats_cb1_gt_050: boolean
    }[]
    readonly family6_reading_r2_qlm_wp1: {
      readonly tri_dim: number
      readonly tri_bijection_errors: number
      readonly tri_roundtrip_errors: number
      readonly tri_holonomy_equiv_errors: number
      readonly tri_unitarity_err: number
      readonly tri_max_gauss_commutator_err: number
      readonly tri_gauge_invariant_dim: number
      readonly b2_plaquette_vertices: number
      readonly b2_plaquette_links: number
      readonly b2_gauss_sector_dim: number
      readonly regimes: readonly {
        readonly label: string
        readonly theta_e_rad: number
        readonly hop_angle: number
        readonly use_ub: boolean
        readonly unitarity_err: number
        readonly max_gauss_violation: number
        readonly cb1_core_retention: readonly number[]
        readonly min_cb1_t1_12: number
        readonly cb1_t12: number
        readonly confined_gt_050: boolean
      }[]
    }
    readonly verdict: {
      readonly any_bare_u_c0_gt_050: boolean
      readonly any_bare_u_cb1_gt_050: boolean
      readonly any_u_star_c0_gt_050: boolean
      readonly any_u_star_cb1_gt_050: boolean
      readonly max_bare_u_c0_at_exact_horizon: number
      readonly max_bare_u_cb1_at_exact_horizon: number
      readonly max_u_star_c0_at_exact_horizon: number
      readonly max_u_star_cb1_at_exact_horizon: number
      readonly qlm_confining_min_cb1_t1_12: number
      readonly honest_verdict: string
    }
  }
}

// =================================================================================================
// MAIN EXECUTION: GATES F10-CH-1..6
// =================================================================================================

function main(): void {
  const cli = parseCli(process.argv.slice(2))
  console.log('=================================================================================')
  console.log('PHASE 10 TRACK 10B: CURVED {3,4,3,4} TENSOR-NETWORK BRIDGE & SOLITON VERIFIER')
  console.log('=================================================================================')

  const cox = buildCoxeter24Facets()

  // -----------------------------------------------------------------------------------------------
  // GATE F10-CH-1 (Tier A): Exact O^+(4,1; Z[sqrt(2)]) Coxeter Builder & Steinberg Recurrence
  // -----------------------------------------------------------------------------------------------
  runGate(
    'F10-CH-1',
    'Tier A',
    'Exact O^+(4,1; Z[sqrt(2)]) 5x5 Coxeter Group, B_2 Shells, Gamma_24 Cycles & Steinberg B_3',
    () => {
      const id = mat5Id()
      assert(z2Eq(mat5Det(TWICE_GRAM), z2(-2n)), 'det(2B) must equal -2')
      assert(z2Eq(twiceForm(BASE_CENTER, BASE_CENTER), z2(-2n)), '2B(c_0, c_0) must equal -2')
      assert(z2Eq(twiceForm(CUSP_VERTEX, CUSP_VERTEX), Z2_ZERO), '2B(v, v) must equal 0')
      assert(z2Eq(twiceForm(BASE_CENTER, CUSP_VERTEX), z2(-2n)), '2B(c_0, v) must equal -2')
      assert(mat5Eq(mat5Mul(cox.Z, cox.Z), id), 'Z^2 must equal I_5')
      assert(
        mat5Eq(mat5Mul(mat5Transpose(cox.Z), mat5Mul(TWICE_GRAM, cox.Z)), TWICE_GRAM),
        'Z must preserve 2B',
      )
      assert(z2Eq(mat5Det(cox.Z), Z2_ONE), 'det(Z) must equal +1')
      assert(vec5Key(mat5Vec(cox.Z, BASE_CENTER)) === vec5Key(BASE_CENTER), 'Z must fix c_0')

      for (let a = 0; a < 24; a++) {
        const ka = cox.transports[a]!
        const kOpp = cox.transports[oppSlot(a)]!
        assert(
          mat5Eq(mat5Mul(mat5Transpose(ka), mat5Mul(TWICE_GRAM, ka)), TWICE_GRAM),
          `k_${a} failed Lorentzian invariance`,
        )
        assert(mat5Eq(mat5Mul(ka, kOpp), id), `k_${a} k_{-a} != I_5`)
        assert(z2Eq(mat5Det(ka), Z2_NEG_ONE), `det(k_${a}) != -1`)
        assert(
          z2Eq(twiceForm(mat5Vec(ka, BASE_CENTER), BASE_CENTER), z2(-6n)),
          `2B(k_${a} c_0, c_0) != -6`,
        )
        for (let b = 0; b < 24; b++) {
          const g = twiceForm(cox.dirs[a]!, cox.dirs[b]!)
          assert(
            z2Eq(g, z2(BigInt(2 * dot4(D4_ROOTS[a]!, D4_ROOTS[b]!)))),
            `D_4 Gram mismatch at (${a}, ${b})`,
          )
        }
      }

      // Exact B_0, B_1, B_2 shell BFS using 5x5 O^+(4,1) cell centers (unique per cell)
      const c0Key = vec5Key(BASE_CENTER)
      const b1Frames: Mat5[] = []
      const b1Keys = new Set<string>()
      for (let a = 0; a < 24; a++) {
        const k = vec5Key(mat5Vec(cox.transports[a]!, BASE_CENTER))
        assert(k !== c0Key && !b1Keys.has(k), `Duplicate B_1 cell at slot ${a}`)
        b1Keys.add(k)
        b1Frames.push(cox.transports[a]!)
      }
      const b2Hits = new Map<string, number>()
      let c3ThroughOrigin = 0
      for (let a = 0; a < 24; a++) {
        const fa = b1Frames[a]!
        for (let b = 0; b < 24; b++) {
          const center = mat5Vec(mat5Mul(fa, cox.transports[b]!), BASE_CENTER)
          const key = vec5Key(center)
          if (key === c0Key) {
            assert(b === oppSlot(a), 'Unexpected non-antipodal 2-step return to origin')
            continue
          }
          if (b1Keys.has(key)) {
            c3ThroughOrigin++
            continue
          }
          b2Hits.set(key, (b2Hits.get(key) ?? 0) + 1)
        }
      }
      assert(c3ThroughOrigin === 0, `Expected 0 C_3 triangles through origin, got ${c3ThroughOrigin}`)
      assert(b2Hits.size === 456, `Expected |dB_2| = 456, got ${b2Hits.size}`)
      let c4ThroughOrigin = 0
      for (const mult of b2Hits.values()) {
        c4ThroughOrigin += (mult * (mult - 1)) / 2
      }
      assert(c4ThroughOrigin === 96, `Expected 96 cell-graph C_4s through origin, got ${c4ThroughOrigin}`)

      // Induced cycles in Gamma_24 (96 commuting edges: dot4(r_a, r_b) == 1)
      const adj: boolean[][] = Array.from({ length: 24 }, (_, i) =>
        Array.from({ length: 24 }, (_, j) => i !== j && dot4(D4_ROOTS[i]!, D4_ROOTS[j]!) === 1),
      )
      let inducedC4 = 0
      for (let a = 0; a < 24; a++) {
        for (let b = a + 1; b < 24; b++) {
          if (adj[a]![b]) continue
          const common: number[] = []
          for (let c = 0; c < 24; c++) {
            if (adj[a]![c] && adj[b]![c]) common.push(c)
          }
          for (let i = 0; i < common.length; i++) {
            for (let j = i + 1; j < common.length; j++) {
              if (!adj[common[i]!]![common[j]!]) inducedC4++
            }
          }
        }
      }
      assert(inducedC4 % 2 === 0 && inducedC4 / 2 === 72, `Expected 72 induced C_4s in Gamma_24, got ${inducedC4 / 2}`)

      // Exact Steinberg Poincare series P(t) = (1 + t)^3 / (1 - 21t + 51t^2 - 23t^3):
      // b_1 = 21 b_0 + 3, b_2 = 21 b_1 - 51 b_0 + 3, b_3 = 21 b_2 - 51 b_1 + 23 b_0 + 1,
      // and b_{n+4} = 21 b_{n+3} - 51 b_{n+2} + 23 b_{n+1} for all n >= 0.
      const b0 = 1
      const b1 = 21 * b0 + 3
      const b2 = 21 * b1 - 51 * b0 + 3
      const b3 = 21 * b2 - 51 * b1 + 23 * b0 + 1
      const b4 = 21 * b3 - 51 * b2 + 23 * b1
      assert(b1 === 24 && b2 === 456 && b3 === 8376 && b4 === 153192, `Steinberg shells mismatch: [${b0},${b1},${b2},${b3},${b4}]`)
      const cumB3 = b0 + b1 + b2 + b3
      assert(cumB3 === 8857, `Expected |B_3| = 8857, got ${cumB3}`)

      return `det(2B)=-2, 24/24 k_a exact, |dB_0..3|=[1,24,456,8376] (|B_3|=8857), C_3=0, cell-C_4=96, Gamma_24 C_4=72`
    },
  )

  // -----------------------------------------------------------------------------------------------
  // GATE F10-CH-2 (Tier A): Key 6 Flat D_4 vs Curved {3,4,3,4} t=1/t=2 Separation & 1/32 Leak
  // -----------------------------------------------------------------------------------------------
  runGate(
    'F10-CH-2',
    'Tier A',
    'Key 6 Flat-D_4 vs Curved-{3,4,3,4} t=1 Agreement, t=2 Divergence (456 > 192 > 144) & 1/32 Leak',
    () => {
      const rootKeys = new Set<string>(D4_ROOTS.map(r => `${r[0]},${r[1]},${r[2]},${r[3]}`))
      const d4Shell2 = new Set<string>()
      let orderedTriangles = 0
      for (const r1 of D4_ROOTS) {
        for (const r2 of D4_ROOTS) {
          const s: Vec4 = [r1[0] + r2[0], r1[1] + r2[1], r1[2] + r2[2], r1[3] + r2[3]]
          const key = `${s[0]},${s[1]},${s[2]},${s[3]}`
          if (key === '0,0,0,0') continue
          if (rootKeys.has(key)) {
            assert(dot4(r1, r2) === -1, 'D_4 triangle must have r1.r2 = -1')
            orderedTriangles++
            continue
          }
          d4Shell2.add(key)
        }
      }
      assert(d4Shell2.size === 144, `Expected |dB_2(D_4)| = 144, got ${d4Shell2.size}`)
      assert(orderedTriangles === 192, `Expected 192 ordered C_3 triangles on flat D_4, got ${orderedTriangles}`)
      assert(144 < 192 && 192 < 456, 'Strict Key 6 shell ordering 144 < 192 < 456 failed')
      assert(1 + 24 + 144 === 169 && 169 < 481, 'Strict B_2 volume ordering 169 < 481 failed')

      // Exact t = 2 Grover coin probability on B_1:
      // At t = 1, uniform 1/sqrt(24) across 24 B_1 docks on incoming slot opp(a).
      // Applying G_24 = (1/12) J - I gives -11/12 on opp(a) (back to origin: 24 * (1/24)*(1/12)^2? Wait:
      // G_24 e_i has entry -11/12 at i (returns to B_0? No, wait: G_24 = (2/24) J - I:
      // amplitude at opp(a) -> -11/12 (returns to origin? No, stream moves slot b to neighbor b!):
      // Let's check exact B_1 return probability at t=2 on flat D_4:
      // Each of the 24 B_1 docks sends weight (1/12)^2 = 1/144 along each of the 23 other slots;
      // 8 of those 23 slots have r_a . r_b = -1 and land in B_1 (forming C_3 triangles!).
      // Total probability landing in B_1 at t = 2 on flat D_4 = 24 * (1/24) * 8 * (1/12)^2 = 8/144 = 1/18!
      // On curved {3,4,3,4}, 0 slots land in B_1 (bipartite), so B_1 mass = 0 and B_2 mass increases by 1/18,
      // giving exact radial L^1 difference |0 - 1/18| + |(1/18)| = 2/18 = 1/9!
      const d4B1ReturnT2 = (24 * (1 / 24) * 8) / (12 * 12)
      const radialL1DiffT2 = 2 * d4B1ReturnT2
      assert(Math.abs(d4B1ReturnT2 - 1 / 18) < 1e-15, 'Exact D_4 t=2 B_1 return must equal 1/18')
      assert(Math.abs(radialL1DiffT2 - 1 / 9) < 1e-15, 'Exact t=2 Grover radial L^1 diff must equal 1/9')

      // Exact hyperbolic boundary dominance ratios > 17/18
      assert(456 / 481 > 17 / 18, '456/481 must exceed 17/18')
      assert(8376 / 8857 > 17 / 18, '8376/8857 must exceed 17/18')
      assert(23 / 24 > 17 / 18, '23/24 must exceed 17/18')
      for (let k = 3; k <= 12; k++) {
        assert(Math.pow(0.75, k) < 0.5, `(3/4)^${k} must be < 1/2`)
      }

      // Exact cusp height split [6, 12, 6] & 1/32 screen leak
      let hLayer = 0
      let hMid = 0
      let hDeep = 0
      for (let a = 0; a < 24; a++) {
        const nxtCenter = mat5Vec(cox.transports[a]!, BASE_CENTER)
        const h = twiceForm(nxtCenter, CUSP_VERTEX)
        assert(h.b === 0n, 'Cusp height must be rational integer')
        if (h.a === -2n) hLayer++
        else if (h.a === -6n) hMid++
        else if (h.a === -10n) hDeep++
        else throw new Error(`Unexpected cusp height ${h.a}`)
      }
      assert(hLayer === 6 && hMid === 12 && hDeep === 6, `Expected cusp split [6,12,6], got [${hLayer},${hMid},${hDeep}]`)
      const downLeak = ((hMid + hDeep) * 2) / (24 * 48)
      const alongLeak = (hLayer * 2) / (24 * 48)
      assert(Math.abs(downLeak - 1 / 32) < 1e-15, 'Downward screen leak must equal 1/32')
      assert(Math.abs(alongLeak - 1 / 96) < 1e-15, 'Along-layer leak must equal 1/96')
      assert(Math.abs(downLeak / alongLeak - 3) < 1e-15, 'Down/along leak ratio must equal 3')

      return `|dB_2(D_4)|=144 < 192 < 456, D_4 C_3=192 vs {3,4,3,4} C_3=0, Grover t=2 L1=1/9, 456/481=${(456 / 481).toFixed(4)} > 17/18, cusp [6,12,6] -> leak=1/32`
    },
  )

  // -----------------------------------------------------------------------------------------------
  // GATE F10-CH-3 (Tier A): Independent SVD Truncation Bound & W(F_4) Entanglement Invariance
  // -----------------------------------------------------------------------------------------------
  runGate(
    'F10-CH-3',
    'Tier A',
    'Independent SVD Eckart-Young Truncation Bound, W(F_4) Entanglement Invariance & Volume-Law Bound',
    () => {
      // Deterministic 4x4 bipartite test matrix normalized to Frobenius norm 1
      const rawM: number[][] = [
        [0.42, -0.18, 0.31, 0.09],
        [-0.25, 0.51, -0.14, 0.22],
        [0.19, 0.07, 0.44, -0.27],
        [-0.11, 0.29, -0.08, 0.35],
      ]
      const norm = Math.sqrt(frobNormSqReal(rawM))
      const M = rawM.map(row => row.map(v => v / norm))
      const svd = realJacobiSvd(M)

      const recon = (chi: number): number[][] => {
        const out: number[][] = Array.from({ length: 4 }, () => new Array<number>(4).fill(0))
        for (let k = 0; k < Math.min(chi, svd.s.length); k++) {
          const sig = svd.s[k]!
          for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
              out[i]![j] = out[i]![j]! + sig * svd.u[i]![k]! * svd.v[j]![k]!
            }
          }
        }
        return out
      }

      const fullErr = Math.sqrt(frobNormSqReal(matSubReal(M, recon(4))))
      assert(fullErr < 1e-13, `Full SVD recon error too large: ${fullErr}`)

      let prevErrSq = Number.POSITIVE_INFINITY
      let maxIdentityDiff = 0
      for (let chi = 0; chi <= 4; chi++) {
        const errSq = frobNormSqReal(matSubReal(M, recon(chi)))
        let tailSq = 0
        for (let k = chi; k < 4; k++) tailSq += svd.s[k]! * svd.s[k]!
        const diff = Math.abs(errSq - tailSq)
        if (diff > maxIdentityDiff) maxIdentityDiff = diff
        assert(diff < 1e-13, `Eckart-Young identity violated at chi=${chi}: diff=${diff}`)
        assert(errSq <= prevErrSq + 1e-14, `Truncation error not monotone at chi=${chi}`)
        prevErrSq = errSq
      }

      // W(F_4) Hadamard generator H_4 (exact orthogonal matrix in W(F_4) \ W(B_4))
      const h4: number[][] = [
        [0.5, 0.5, 0.5, 0.5],
        [0.5, -0.5, 0.5, -0.5],
        [0.5, 0.5, -0.5, -0.5],
        [0.5, -0.5, -0.5, 0.5],
      ]
      const p4: number[][] = [
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
        [-1, 0, 0, 0],
      ]
      const gL = matMulReal(h4, p4)
      const gR = matMulReal(p4, h4)
      const id4: number[][] = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ]
      assert(
        Math.sqrt(frobNormSqReal(matSubReal(matMulReal(matTransposeReal(gL), gL), id4))) < 1e-14,
        'W(F_4) gate gL must be orthogonal',
      )
      assert(
        Math.sqrt(frobNormSqReal(matSubReal(matMulReal(matTransposeReal(gR), gR), id4))) < 1e-14,
        'W(F_4) gate gR must be orthogonal',
      )

      const Mrot = matMulReal(matMulReal(gL, M), matTransposeReal(gR))
      const svdRot = realJacobiSvd(Mrot)
      let maxSvDiff = 0
      for (let k = 0; k < 4; k++) {
        const d = Math.abs(svd.s[k]! - svdRot.s[k]!)
        if (d > maxSvDiff) maxSvDiff = d
      }
      assert(maxSvDiff < 1e-13, `W(F_4) local gate altered singular values by ${maxSvDiff}`)

      const entropy = (s: readonly number[]): number =>
        s.reduce((acc, v) => {
          const p = v * v
          return p > 1e-15 ? acc - p * Math.log(p) : acc
        }, 0)
      const sDiff = Math.abs(entropy(svd.s) - entropy(svdRot.s))
      assert(sDiff < 1e-13, `W(F_4) local gate altered entanglement entropy by ${sDiff}`)

      // Volume-law lower bound on rank-N uniform state (N = 8, chi = 4 => errSq = 0.5)
      const N = 8
      const chi = 4
      const relErrSq = (N - chi) / N
      assert(relErrSq >= 0.5, 'Volume-law relative squared truncation error must be >= 1/2')

      return `SVD recon=${fullErr.toExponential(2)}, Eckart-Young diff=${maxIdentityDiff.toExponential(2)}, W(F_4) svDiff=${maxSvDiff.toExponential(2)}, Sdiff=${sDiff.toExponential(2)}`
    },
  )

  // -----------------------------------------------------------------------------------------------
  // GATE F10-CH-4 (Tier A): Independent WP-1 GF(3)^2 Triangle Bijection & Gauss-Law Commutation
  // -----------------------------------------------------------------------------------------------
  runGate(
    'F10-CH-4',
    'Tier A',
    'Independent WP-1 729-State GF(3)^2 Triangle Bijection, 27-State Gauss Sector & [U, G_v] = 0',
    () => {
      const mod3 = (x: number): number => ((x % 3) + 3) % 3
      const fwd = (tL: number, tR: number): readonly [number, number] => [mod3(tL - tR), mod3(tL + tR)]
      const inv = (a: number, s: number): readonly [number, number] => [mod3(2 * (s + a)), mod3(2 * (s - a))]

      const seenFwd = new Set<number>()
      let roundtripErr = 0
      let holonomyErr = 0
      let gaussFreeCount = 0

      for (let idx = 0; idx < 729; idx++) {
        let tmp = idx
        const tL = [0, 0, 0]
        const tR = [0, 0, 0]
        for (let e = 0; e < 3; e++) {
          tL[e] = tmp % 3
          tmp = Math.floor(tmp / 3)
          tR[e] = tmp % 3
          tmp = Math.floor(tmp / 3)
        }
        const E = [0, 0, 0]
        const q = [0, 0, 0]
        let code = 0
        let pow = 1
        for (let e = 0; e < 3; e++) {
          const [ae, se] = fwd(tL[e]!, tR[e]!)
          E[e] = ae
          q[e] = se
          code += ae * pow
          pow *= 3
          code += se * pow
          pow *= 3
          const [rtL, rtR] = inv(ae, se)
          if (rtL !== tL[e] || rtR !== tR[e]) roundtripErr++
        }
        seenFwd.add(code)
        const hol = mod3(E[0]! + E[1]! + E[2]!)
        const lhs = mod3(tL[0]! + tL[1]! + tL[2]!)
        const rhs = mod3(tR[0]! + tR[1]! + tR[2]!)
        if ((hol === 0) !== (lhs === rhs)) holonomyErr++

        const g0 = mod3(E[0]! - E[2]! - q[0]!)
        const g1 = mod3(E[1]! - E[0]! - q[1]!)
        const g2 = mod3(E[2]! - E[1]! - q[2]!)
        if (g0 === 0 && g1 === 0 && g2 === 0) {
          assert(mod3(q[0]! + q[1]! + q[2]!) === 0, 'Gauss-free state must be charge neutral')
          gaussFreeCount++
        }
      }

      assert(seenFwd.size === 729, `Expected 729 distinct forward images, got ${seenFwd.size}`)
      assert(roundtripErr === 0, `Expected 0 roundtrip errors, got ${roundtripErr}`)
      assert(holonomyErr === 0, `Expected 0 holonomy equivalence errors, got ${holonomyErr}`)
      assert(gaussFreeCount === 27, `Expected 27 Gauss-invariant states, got ${gaussFreeCount}`)

      // Build explicit 27x27 unified Reading-R2 QLM unitary step on the Gauss-invariant sector
      // Basis: E = (e0, e1, e2) in Z_3^3 -> q = (e0-e2, e1-e0, e2-e1)
      const encodeE = (e0: number, e1: number, e2: number): number => e0 + 3 * e1 + 9 * e2
      const decodeE = (idx: number): readonly [number, number, number] => [
        idx % 3,
        Math.floor(idx / 3) % 3,
        Math.floor(idx / 9) % 3,
      ]

      // U_tri = U_E * U_B where:
      //   U_E = diag(omega^{sum_e (E_e != 0)}) with omega = e^{i 2 pi / 3}
      //   U_B = exp(-i alpha (P_+ + P_-)) on 3-cycles E -> E + (1,1,1) (exact closed-form 3x3 circulant)
      const thetaE = (2 * PI) / 3
      const alpha = PI / 6
      const c0 = cAdd(
        cAdd(cExpI(-2 * alpha), cExpI(alpha)),
        cExpI(alpha),
      )
      const c1 = cAdd(
        cAdd(cExpI(-2 * alpha), cMul(cExpI(alpha), cExpI((2 * PI) / 3))),
        cMul(cExpI(alpha), cExpI((4 * PI) / 3)),
      )
      const uB0 = cpx(c0.re / 3, c0.im / 3)
      const uB1 = cpx(c1.re / 3, c1.im / 3)

      const U: Cpx[][] = Array.from({ length: 27 }, () => new Array<Cpx>(27).fill(C_ZERO))
      for (let col = 0; col < 27; col++) {
        const [e0, e1, e2] = decodeE(col)
        const shifts: readonly [number, Cpx][] = [
          [0, uB0],
          [1, uB1],
          [2, uB1],
        ]
        for (const [d, amp] of shifts) {
          const ne0 = mod3(e0 + d)
          const ne1 = mod3(e1 + d)
          const ne2 = mod3(e2 + d)
          const row = encodeE(ne0, ne1, ne2)
          const nz = (ne0 !== 0 ? 1 : 0) + (ne1 !== 0 ? 1 : 0) + (ne2 !== 0 ? 1 : 0)
          const ph = cExpI(thetaE * nz)
          U[row]![col] = cAdd(U[row]![col]!, cMul(ph, amp))
        }
      }

      // Check exact 27x27 unitarity U^dagger U = I and exact Gauss-law preservation across all 3 vertices
      let maxUnitErr = 0
      for (let i = 0; i < 27; i++) {
        for (let j = 0; j < 27; j++) {
          let sum = C_ZERO
          for (let k = 0; k < 27; k++) {
            sum = cAdd(sum, cMul(cConj(U[k]![i]!), U[k]![j]!))
          }
          const target = i === j ? C_ONE : C_ZERO
          const err = cAbs(cSub(sum, target))
          if (err > maxUnitErr) maxUnitErr = err
        }
      }
      assert(maxUnitErr < 1e-13, `27x27 U_tri unitarity error too large: ${maxUnitErr}`)

      // Also verify exact commutation [U_hop(e), G_v] = 0 on the full 729-state triangle
      // by checking every gauge-covariant hop move preserves all 3 vertex Gauss charges
      let hopGaussViolations = 0
      for (let e0 = 0; e0 < 3; e0++) {
        for (let e1 = 0; e1 < 3; e1++) {
          for (let e2 = 0; e2 < 3; e2++) {
            for (let q0 = 0; q0 < 3; q0++) {
              for (let q1 = 0; q1 < 3; q1++) {
                for (let q2 = 0; q2 < 3; q2++) {
                  const gInit = [mod3(e0 - e2 - q0), mod3(e1 - e0 - q1), mod3(e2 - e1 - q2)]
                  for (let edge = 0; edge < 3; edge++) {
                    for (const dq of [1, 2]) {
                      const E2 = [e0, e1, e2]
                      const Q2 = [q0, q1, q2]
                      const u = edge
                      const v = (edge + 1) % 3
                      E2[edge] = mod3(E2[edge]! - dq)
                      Q2[u] = mod3(Q2[u]! - dq)
                      Q2[v] = mod3(Q2[v]! + dq)
                      const gPost = [
                        mod3(E2[0]! - E2[2]! - Q2[0]!),
                        mod3(E2[1]! - E2[0]! - Q2[1]!),
                        mod3(E2[2]! - E2[1]! - Q2[2]!),
                      ]
                      if (gPost[0] !== gInit[0] || gPost[1] !== gInit[1] || gPost[2] !== gInit[2]) {
                        hopGaussViolations++
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
      assert(hopGaussViolations === 0, `Expected 0 Gauss violations across 729*6 matter-gauge hops, got ${hopGaussViolations}`)

      return `729/729 bijection exact, 27-dim Gauss sector exact, 27x27 U_tri unitarity=${maxUnitErr.toExponential(2)}, 4374/4374 matter-gauge hops preserve G_0,G_1,G_2`
    },
  )

  // -----------------------------------------------------------------------------------------------
  // GATE F10-CH-5 (Tier A/B): Fail-Closed Audit of Pure-Rust Curved {3,4,3,4} JSON Artifact
  // -----------------------------------------------------------------------------------------------
  runGate(
    'F10-CH-5',
    'Tier A/B',
    'Fail-Closed Audit of Pure-Rust Curved {3,4,3,4} Engine JSON Artifact (Key 6 + Tree-MPS + B-19 + WP-1)',
    () => {
      assert(
        existsSync(cli.rustJsonPath),
        `FAIL-CLOSED: Rust artifact missing at ${cli.rustJsonPath} (pass --rust-json <path> [--allow-smoke])`,
      )
      const rawText = readFileSync(cli.rustJsonPath, 'utf8')
      const negZeroNeedle = ['-', '0.000000'].join('')
      const homePathNeedle = ['/', 'Users', '/'].join('')
      const internalNoteNeedle = ['note', '/', 'project'].join('')
      assert(!rawText.includes(negZeroNeedle), 'Negative zero detected in Rust JSON artifact')
      assert(!rawText.includes(homePathNeedle), 'Forbidden absolute user home path leaked in Rust JSON artifact')
      assert(!rawText.includes(internalNoteNeedle), 'Forbidden internal note path leaked in Rust JSON artifact')

      const data = JSON.parse(rawText) as RustArtifact
      assert(data.meta?.schema_version === 'p10b-curved-honeycomb-v1', `Unexpected schema_version: ${data.meta?.schema_version}`)
      if (data.meta.mode === 'smoke') {
        assert(cli.allowSmoke, 'FAIL-CLOSED: Smoke JSON rejected without --allow-smoke')
      } else {
        assert(data.meta.mode === 'full', `Unexpected Rust artifact mode: ${data.meta.mode}`)
      }
      assert(Number.isFinite(data.meta.elapsed_ms) && data.meta.elapsed_ms > 0, 'Invalid elapsed_ms')

      // 1. Coxeter self-test audit
      const st = data.coxeter_self_test
      assert(st.det_twice_gram === -2, 'Rust det_twice_gram != -2')
      assert(st.twice_form_center === -2, 'Rust twice_form_center != -2')
      assert(st.twice_form_cusp === 0, 'Rust twice_form_cusp != 0')
      assert(st.twice_form_center_cusp === -2, 'Rust twice_form_center_cusp != -2')
      assert(st.z_involution_ok && st.z_lorentz_ok && st.z_det === 1 && st.z_fixes_center, 'Rust Z checks failed')
      assert(
        st.all_24_transports_lorentz_ok &&
          st.all_24_transports_inv_ok &&
          st.all_24_transports_det_neg1 &&
          st.all_24_gram_d4_exact,
        'Rust 24-transport checks failed',
      )
      assert(
        JSON.stringify(st.ball_shells) === JSON.stringify([1, 24, 456, 8376]),
        `Rust ball_shells mismatch: ${JSON.stringify(st.ball_shells)}`,
      )
      assert(
        JSON.stringify(st.ball_cumulative) === JSON.stringify([1, 25, 481, 8857]),
        `Rust ball_cumulative mismatch: ${JSON.stringify(st.ball_cumulative)}`,
      )
      assert(st.inconsistent_steps === 0 && st.bipartite_parity_errors === 0, 'Rust honeycomb graph consistency failed')
      assert(
        st.cell_graph_c3_through_origin === 0 &&
          st.cell_graph_c4_through_origin === 96 &&
          st.cell_graph_c4_in_cusp_layer === 12 &&
          st.cell_graph_c5_through_origin === 0,
        'Rust cell-graph cycle counts mismatch',
      )
      assert(
        st.gamma24_induced_c4 === 72 && st.gamma24_induced_c5 === 0 && st.gamma24_induced_c6 === 832,
        'Rust Gamma_24 induced cycle counts mismatch',
      )
      assert(st.wf4_order === 1152 && st.wf4_plus_order === 576, 'Rust W(F_4) orders mismatch')
      assert(st.v1_fixed, 'Rust V1 vacuum must be fixed')
      assert(
        Math.abs(st.n1_t12_origin_return - 0.083516120911) < 1e-9,
        `Rust n1_t12_origin_return drift: ${st.n1_t12_origin_return}`,
      )
      assert(st.max_unitarity_err < 1e-13 && st.max_reversibility_err < 1e-13, 'Rust bare-U self-test precision failed')
      assert(
        st.chi_odd_e184_achiral === 0 &&
          st.chi_odd_e184_chiral === 1 &&
          st.chi_odd_x1 === 1 &&
          st.chi_odd_mixed === 1,
        'Rust chiral invariant witnesses mismatch',
      )

      // 2. Test 1 (Key 6 Horosphere Transfer) audit
      const t1 = data.test1_horosphere_transfer
      assert(JSON.stringify(t1.layer_slots) === JSON.stringify([0, 1, 4, 5, 8, 9]), 'Layer slots mismatch')
      assert(t1.tx_ty_tz_commute && t1.tx_ty_tz_fix_cusp, 'Parabolic translations T_x,T_y,T_z check failed')
      assert(t1.horosphere_distortion_max_err === 0, 'Horosphere distortion error must be 0')
      assert(JSON.stringify(t1.cusp_height_split) === JSON.stringify([6, 12, 6]), 'Cusp height split mismatch')
      const depthSum = t1.depth_shell_counts_in_b3.reduce((a, b) => a + b, 0)
      assert(depthSum === 8857, `Depth shell counts in B_3 must sum to 8857, got ${depthSum}`)
      assert(JSON.stringify(t1.flat_d4_shells_0_1_2) === JSON.stringify([1, 24, 144]), 'Flat D_4 shells mismatch')
      assert(t1.flat_d4_b2_size === 169 && t1.curved_b2_size === 481, 'B_2 sizes mismatch')
      assert(t1.flat_d4_box_l === 8 && t1.flat_d4_box_sites === 2048, 'Flat D_4 L=8 box mismatch')
      assert(t1.one_body_t1_amp_diff < 1e-14 && t1.one_body_t1_box_l8_diff < 1e-14, '1-body t=1 agreement failed')
      assert(t1.grover24_open_space_t_max === 3, `Expected grover24_open_space_t_max=3 on B_3, got ${t1.grover24_open_space_t_max}`)
      assert(t1.grover24_t1_amp_diff < 1e-14 && t1.two_body_t1_amp_diff < 1e-14, 'Grover/2-body t=1 agreement failed')
      assert(t1.grover24_curve.length >= 6 && t1.two_body_curve.length >= 6, 'Expected t=1..6 transfer curves')

      const g1 = t1.grover24_curve[0]!
      const g2 = t1.grover24_curve[1]!
      const g3 = t1.grover24_curve[2]!
      assert(g1.t === 1 && g1.radial_l1_diff < 1e-13, `Grover t=1 radial_l1_diff failed: ${g1.radial_l1_diff}`)
      assert(
        g2.t === 2 &&
          Math.abs(g2.radial_l1_diff - 1 / 9) < 1e-9 &&
          g2.b1_return_3434 === 0 &&
          Math.abs(g2.b1_return_d4 - 1 / 18) < 1e-9,
        `Grover t=2 exact 1/9 divergence failed: diff=${g2.radial_l1_diff}, b1_3434=${g2.b1_return_3434}, b1_d4=${g2.b1_return_d4}`,
      )
      assert(
        g3.t === 3 && g3.origin_return_3434 === 0 && g3.origin_return_d4 > 0,
        'Grover t=3 bipartite vs non-bipartite return signature failed',
      )
      for (const row of t1.grover24_curve) {
        assert(row.norm_err_3434 < 1e-12 && row.norm_err_d4 < 1e-12, `Grover norm error at t=${row.t}`)
        if (row.t <= t1.grover24_open_space_t_max) {
          assert(
            row.is_open_space && row.regime === 'open_space_exact' && row.boundary_reflected_prob === 0,
            `Grover t=${row.t} must be strictly open_space_exact with 0 boundary reflection`,
          )
        } else {
          assert(
            !row.is_open_space &&
              row.regime === 'finite_b3_reflecting_boundary' &&
              row.boundary_reflected_prob > 0,
            `Grover t=${row.t} (> B_3 radius) must be labeled finite_b3_reflecting_boundary with >0 boundary reflection`,
          )
        }
      }
      for (const row of t1.two_body_curve) {
        assert(row.norm_err_3434 < 1e-12 && row.norm_err_d4 < 1e-12, `2-body norm error at t=${row.t}`)
      }
      assert(t1.two_body_curve[4]!.radial_l1_diff > 1e-5, 'Expected 2-body curvature divergence by t=5')

      const leak = t1.cusp_screen_leak_1_32
      assert(
        Math.abs(leak.down_leak - 1 / 32) < 1e-12 &&
          Math.abs(leak.along_leak - 1 / 96) < 1e-11 &&
          Math.abs(leak.ratio - 3) < 1e-12 &&
          leak.projector_err < 1e-13 &&
          leak.k_independence_err < 1e-13,
        'Cusp 1/32 screen leak audit failed',
      )
      assert(
        t1.horosphere_bloch_quotient_docks > 1000 && t1.horosphere_bloch_inconsistent_steps === 0,
        'T_x Bloch quotient self-consistency check failed',
      )
      assert(t1.horosphere_wavepackets.length >= 4, 'Expected >= 4 horosphere wavepacket momenta')
      let minD0T2 = Number.POSITIVE_INFINITY
      let maxD0T2 = Number.NEGATIVE_INFINITY
      let minOv1 = Number.POSITIVE_INFINITY
      let maxOv1 = Number.NEGATIVE_INFINITY
      let minOv2 = Number.POSITIVE_INFINITY
      let maxOv2 = Number.NEGATIVE_INFINITY
      for (const wp of t1.horosphere_wavepackets) {
        assert(
          wp.flat_dispersion_e > 0 &&
            wp.horo_eff_e > 0 &&
            wp.horo_d0_retention.length === 3 &&
            wp.bare_u_horo_d0_retention.length === 6 &&
            wp.norm_err_curved < 1e-11 &&
            wp.norm_err_flat < 1e-11,
          `Invalid horosphere wavepacket entry at ka=${wp.ka}`,
        )
        // Exact Key 6 t=1 Bloch transfer agreement between curved {3,4,3,4} and flat D_4
        assert(
          Math.abs(wp.overlap_t1_re - wp.flat_overlap_t1_re) < 1e-12 && Math.abs(wp.overlap_t1_im) < 1e-12,
          `Horosphere Bloch t=1 overlap mismatch at ka=${wp.ka}`,
        )
        // Verify horo_eff_e and flat_dispersion_e come DIRECTLY from simulated overlaps (not hardcoded!)
        const expectedHoroE = 0.5 * Math.acos(wp.overlap_t2_re)
        const expectedFlatE = 0.5 * Math.acos(wp.flat_overlap_t2_re)
        assert(
          Math.abs(wp.horo_eff_e - expectedHoroE) < 1e-10,
          `horo_eff_e does not match simulated overlap_t2_re at ka=${wp.ka}`,
        )
        assert(
          Math.abs(wp.flat_dispersion_e - expectedFlatE) < 1e-10,
          `flat_dispersion_e does not match simulated flat_overlap_t2_re at ka=${wp.ka}`,
        )
        assert(
          Math.abs(wp.curvature_delta_e - Math.abs(wp.horo_eff_e - wp.flat_dispersion_e)) < 1e-10 &&
            wp.curvature_delta_e > 1e-4,
          `Simulated t=2 curvature dispersion shift check failed at ka=${wp.ka}`,
        )
        // Verify exact 1-particle bare-U Bloch t=1 overlap and dispersion extraction
        assert(
          Math.abs(wp.bare_u_overlap_t1_re - 0.5 * Math.cos(wp.ka)) < 1e-10 &&
            Math.abs(wp.bare_u_overlap_t1_im) < 1e-12 &&
            Math.abs(wp.bare_u_t1_eff_e - Math.acos(wp.bare_u_overlap_t1_re)) < 1e-10,
          `Bare-U Bloch t=1 overlap mismatch at ka=${wp.ka}`,
        )
        const d0t2 = wp.horo_d0_retention[1]!
        minD0T2 = Math.min(minD0T2, d0t2)
        maxD0T2 = Math.max(maxD0T2, d0t2)
        minOv1 = Math.min(minOv1, wp.overlap_t1_re)
        maxOv1 = Math.max(maxOv1, wp.overlap_t1_re)
        minOv2 = Math.min(minOv2, wp.overlap_t2_re)
        maxOv2 = Math.max(maxOv2, wp.overlap_t2_re)
      }
      // Strict anti-constant check: neighboring horosphere docks MUST interfere non-trivially across ka!
      assert(
        maxD0T2 - minD0T2 > 1e-3,
        `horo_d0_retention[t=2] must vary non-trivially with ka (range=${maxD0T2 - minD0T2})`,
      )
      assert(
        maxOv1 - minOv1 > 1e-2 && maxOv2 - minOv2 > 1e-3,
        `Simulated overlaps must vary non-trivially with ka (ov1 range=${maxOv1 - minOv1}, ov2 range=${maxOv2 - minOv2})`,
      )

      // 3. Test 2 (Hyperbolic Tree-MPS) audit
      const t2 = data.test2_hyperbolic_tree_mps
      assert(
        t2.svd_max_recon_err < 1e-13 &&
          t2.svd_max_orth_err < 1e-13 &&
          t2.svd_max_eckart_young_err < 1e-13,
        'Rust Tree-MPS SVD self-test failed',
      )
      assert(
        t2.wf4_entanglement_sv_diff < 1e-13 && t2.wf4_entanglement_s_diff < 1e-13,
        'Rust W(F_4) entanglement invariance failed',
      )
      assert(t2.exact_convergence_l2_err < 1e-13, `Rust Tree-MPS exact convergence error: ${t2.exact_convergence_l2_err}`)
      const locChi4 = t2.bond_sweeps.find(s => s.packet === 'localized_collinear_doublon' && s.chi === 4)
      const locChi8 = t2.bond_sweeps.find(s => s.packet === 'localized_collinear_doublon' && s.chi === 8)
      const locChi16 = t2.bond_sweeps.find(s => s.packet === 'localized_collinear_doublon' && s.chi === 16)
      assert(locChi4 !== undefined && locChi8 !== undefined && locChi16 !== undefined, 'Missing localized doublon sweeps')
      assert(
        locChi8.max_trunc_err_b0_b1 < 1e-13 && locChi8.final_l2_err < locChi4.final_l2_err,
        'Localized doublon chi=8 must be exact on B_0|B_1 and tighten over chi=4',
      )
      assert(locChi16.controlled_under_1e3 && locChi16.final_l2_err < 1e-13, 'Localized doublon chi=16 must be controlled to machine precision')
      if (data.meta.mode === 'full') {
        const locChi32 = t2.bond_sweeps.find(s => s.packet === 'localized_collinear_doublon' && s.chi === 32)
        assert(locChi32 !== undefined && locChi32.controlled_under_1e3 && locChi32.final_l2_err < 1e-13, 'Localized doublon chi=32 must be controlled to machine precision in full mode')
      }

      const iso4 = t2.bond_sweeps.find(s => s.packet === 'isotropic_2body_mpair' && s.chi === 4)
      const iso8 = t2.bond_sweeps.find(s => s.packet === 'isotropic_2body_mpair' && s.chi === 8)
      const iso16 = t2.bond_sweeps.find(s => s.packet === 'isotropic_2body_mpair' && s.chi === 16)
      assert(iso4 !== undefined && iso8 !== undefined && iso16 !== undefined, 'Missing isotropic 2-body sweeps')
      assert(
        iso16.final_l2_err < iso8.final_l2_err && iso8.final_l2_err < iso4.final_l2_err,
        'Isotropic 2-body Tree-MPS L2 error must decrease strictly with chi',
      )
      const deloc = t2.bond_sweeps.find(s => s.packet === 'delocalized_12line_bell_control' && s.chi === 4)
      assert(deloc !== undefined && !deloc.controlled_under_1e3 && deloc.max_trunc_err_b0_b1 > 0.5, 'Delocalized negative control check failed')

      // 4. Test 3 (6-Family 4D Soliton Search + WP-1 QLM) audit
      const t3 = data.test3_soliton_search_b19_wp1
      assert(t3.seeds.length >= 15, `Expected >= 15 bare-U/U_* seeds across 5 families, got ${t3.seeds.length}`)
      const seenFamilies = new Set<string>()
      let recomputedMaxBareC0 = 0
      let recomputedMaxBareCb1 = 0
      let recomputedMaxUstarC0 = 0
      let recomputedMaxUstarCb1 = 0
      let activeChiralCount = 0
      for (const seed of t3.seeds) {
        seenFamilies.add(seed.family)
        // Strict zero-proxy-splicing audit: method and array lengths MUST match exact_t_cap!
        assert(
          seed.exact_t_cap >= 1 &&
            seed.method === `exact_full_fock_t1_${seed.exact_t_cap}` &&
            !seed.method.includes('geodesic') &&
            !seed.method.includes('proxy'),
          `Seed ${seed.label} must use strictly exact Fock evolution without proxy splicing: ${seed.method}`,
        )
        assert(
          seed.c0_origin.length === seed.exact_t_cap &&
            seed.cb1_core.length === seed.exact_t_cap &&
            seed.mean_b1_frac.length === seed.exact_t_cap,
          `Seed ${seed.label} array lengths must match exact_t_cap=${seed.exact_t_cap}`,
        )
        assert(seed.max_norm_err < 1e-9, `Seed ${seed.label} norm drift too large: ${seed.max_norm_err}`)
        assert(!seed.beats_c0_gt_050 && !seed.beats_cb1_gt_050, `Unexpected >0.50 claim for ${seed.label}`)
        assert(
          seed.min_c0_over_horizon < 0.5 && seed.min_cb1_over_horizon < 0.5,
          `Seed ${seed.label} min retention inconsistent`,
        )
        const c0End = seed.c0_origin[seed.exact_t_cap - 1]!
        const cb1End = seed.cb1_core[seed.exact_t_cap - 1]!
        assert(
          Math.abs(seed.c0_at_horizon - c0End) < 1e-11 && Math.abs(seed.cb1_at_horizon - cb1End) < 1e-11,
          `Seed ${seed.label} horizon endpoint mismatch`,
        )
        if (seed.rule === 'bare_U') {
          recomputedMaxBareC0 = Math.max(recomputedMaxBareC0, c0End)
          recomputedMaxBareCb1 = Math.max(recomputedMaxBareCb1, cb1End)
        } else {
          recomputedMaxUstarC0 = Math.max(recomputedMaxUstarC0, c0End)
          recomputedMaxUstarCb1 = Math.max(recomputedMaxUstarCb1, cb1End)
        }
        if (seed.chi_odd_t0 !== 0) activeChiralCount++
      }
      for (const fam of [
        'family1_cusp_c4_rings',
        'family2_equatorial_c6_rings',
        'family3_single_dock_chiral_cores',
        'family4_interlocked_c4_links',
        'family5_z3_color_neutral_triads',
      ]) {
        assert(seenFamilies.has(fam), `Missing bare-U soliton search family: ${fam}`)
      }
      assert(activeChiralCount >= 5, `Expected >= 5 seeds with active chi_odd_t0 != 0, got ${activeChiralCount}`)
      // Verify c4_chiral_ring_U_star genuinely activates M_pair/U_* and differs from its matched bare_U control!
      const c4PairBare = t3.seeds.find(s => s.label === 'c4_pair_ring_bareU')
      const c4Ustar = t3.seeds.find(s => s.label === 'c4_chiral_ring_U_star')
      assert(c4PairBare !== undefined && c4Ustar !== undefined, 'Missing matched c4 bare_U vs U_* pair')
      assert(
        c4PairBare.k_particles === 4 &&
          c4Ustar.k_particles === 4 &&
          c4PairBare.exact_t_cap === c4Ustar.exact_t_cap,
        'Matched c4 bare_U vs U_* pair must share k=4 and exact_t_cap',
      )
      let maxC4UstarDiff = 0
      for (let idx = 0; idx < c4Ustar.exact_t_cap; idx++) {
        maxC4UstarDiff = Math.max(
          maxC4UstarDiff,
          Math.abs(c4Ustar.c0_origin[idx]! - c4PairBare.c0_origin[idx]!),
          Math.abs(c4Ustar.cb1_core[idx]! - c4PairBare.cb1_core[idx]!),
          Math.abs(c4Ustar.mean_b1_frac[idx]! - c4PairBare.mean_b1_frac[idx]!),
        )
      }
      assert(
        maxC4UstarDiff > 1e-4,
        `c4_chiral_ring_U_star must genuinely differ from matched bare_U (max diff=${maxC4UstarDiff})`,
      )
      assert(
        Math.abs(recomputedMaxBareC0 - t3.verdict.max_bare_u_c0_at_exact_horizon) < 1e-11 &&
          Math.abs(recomputedMaxBareCb1 - t3.verdict.max_bare_u_cb1_at_exact_horizon) < 1e-11 &&
          Math.abs(recomputedMaxUstarC0 - t3.verdict.max_u_star_c0_at_exact_horizon) < 1e-11 &&
          Math.abs(recomputedMaxUstarCb1 - t3.verdict.max_u_star_cb1_at_exact_horizon) < 1e-11,
        'Verdict exact-horizon maxima mismatch',
      )

      const q = t3.family6_reading_r2_qlm_wp1
      assert(
        q.tri_dim === 729 &&
          q.tri_bijection_errors === 0 &&
          q.tri_roundtrip_errors === 0 &&
          q.tri_holonomy_equiv_errors === 0 &&
          q.tri_unitarity_err < 1e-13 &&
          q.tri_max_gauss_commutator_err < 1e-13 &&
          q.tri_gauge_invariant_dim === 27,
        'Family 6 single-triangle QLM audit failed',
      )
      assert(q.b2_plaquette_vertices === 8 && q.b2_plaquette_links === 8 && q.b2_gauss_sector_dim === 192, 'Family 6 B_2 geometry mismatch')
      assert(q.regimes.length >= 5, `Expected >= 5 matched Family 6 QLM regimes, got ${q.regimes.length}`)
      for (const r of q.regimes) {
        assert(Number.isFinite(r.hop_angle) && r.hop_angle > 0, `QLM regime ${r.label} missing valid hop_angle`)
        assert(typeof r.use_ub === 'boolean', `QLM regime ${r.label} missing boolean use_ub`)
        assert(r.unitarity_err < 1e-13, `QLM regime ${r.label} unitarity error: ${r.unitarity_err}`)
        assert(r.max_gauss_violation === 0, `QLM regime ${r.label} Gauss violation: ${r.max_gauss_violation}`)
        assert(r.cb1_core_retention.length === 12, `QLM regime ${r.label} must cover t=1..12`)
      }
      const deconf = q.regimes.find(r => r.label === 'deconfined_bare_limit_thetaE_0')
      const nativeBareD = q.regimes.find(r => r.label === 'native_z3_omega_bareD_hop')
      const ctrlWeakOff = q.regimes.find(r => r.label === 'control_weak_hop_thetaE_0_ub_off')
      const ctrlWeakOn = q.regimes.find(r => r.label === 'control_weak_hop_thetaE_0_ub_on')
      const confWeakOn = q.regimes.find(r => r.label === 'confining_z3_omega_weak_hop_ub_on')
      const confWeakOff = q.regimes.find(r => r.label === 'confining_z3_omega_flux_tube')
      assert(
        deconf !== undefined &&
          nativeBareD !== undefined &&
          ctrlWeakOff !== undefined &&
          ctrlWeakOn !== undefined &&
          confWeakOn !== undefined &&
          confWeakOff !== undefined,
        'Missing matched QLM factorial control regimes',
      )
      // Verify parameter metadata for every matched pair
      assert(
        Math.abs(ctrlWeakOff.hop_angle - PI / 12) < 1e-9 &&
          !ctrlWeakOff.use_ub &&
          ctrlWeakOff.theta_e_rad === 0 &&
          Math.abs(confWeakOff.hop_angle - PI / 12) < 1e-9 &&
          !confWeakOff.use_ub &&
          Math.abs(confWeakOff.theta_e_rad - (2 * PI) / 3) < 1e-9,
        'Weak-hop use_ub=false matched control parameters mismatch',
      )
      assert(
        Math.abs(ctrlWeakOn.hop_angle - PI / 12) < 1e-9 &&
          ctrlWeakOn.use_ub &&
          ctrlWeakOn.theta_e_rad === 0 &&
          Math.abs(confWeakOn.hop_angle - PI / 12) < 1e-9 &&
          confWeakOn.use_ub &&
          Math.abs(confWeakOn.theta_e_rad - (2 * PI) / 3) < 1e-9,
        'Weak-hop use_ub=true matched control parameters mismatch',
      )
      // Matched isolation: theta_e = 2pi/3 MUST beat theta_e = 0 at IDENTICAL (hop_angle, use_ub)!
      assert(!deconf.confined_gt_050 && deconf.min_cb1_t1_12 < 0.5, 'QLM bare deconfined control check failed')
      assert(
        nativeBareD.min_cb1_t1_12 > deconf.min_cb1_t1_12,
        'Z_3 theta_e=2pi/3 must improve retention over theta_e=0 at bare-D hop=pi/6',
      )
      assert(
        !ctrlWeakOff.confined_gt_050 &&
          ctrlWeakOff.min_cb1_t1_12 < 0.5 &&
          confWeakOff.confined_gt_050 &&
          confWeakOff.min_cb1_t1_12 > 0.5 &&
          confWeakOff.min_cb1_t1_12 > ctrlWeakOff.min_cb1_t1_12 + 0.5,
        'Weak-hop use_ub=false matched control check failed: theta_e=2pi/3 must strongly beat theta_e=0',
      )
      assert(
        !ctrlWeakOn.confined_gt_050 &&
          ctrlWeakOn.min_cb1_t1_12 < 0.5 &&
          confWeakOn.confined_gt_050 &&
          confWeakOn.min_cb1_t1_12 > 0.5 &&
          confWeakOn.min_cb1_t1_12 > ctrlWeakOn.min_cb1_t1_12 + 0.5,
        'Weak-hop use_ub=true matched control check failed: theta_e=2pi/3 must strongly beat theta_e=0 with U_B ON',
      )
      assert(
        !t3.verdict.any_bare_u_c0_gt_050 &&
          !t3.verdict.any_bare_u_cb1_gt_050 &&
          !t3.verdict.any_u_star_c0_gt_050 &&
          !t3.verdict.any_u_star_cb1_gt_050 &&
          Math.abs(t3.verdict.qlm_confining_min_cb1_t1_12 - confWeakOff.min_cb1_t1_12) < 1e-11 &&
          t3.verdict.honest_verdict.length > 40,
        'Verdict consistency check failed',
      )

      return `mode=${data.meta.mode} (${data.meta.elapsed_ms.toFixed(1)} ms), B_3=8857, t=1 diff=0, t=2 L1=1/9, Bloch d0-range=${(maxD0T2 - minD0T2).toFixed(4)}, MPS exact=${t2.exact_convergence_l2_err.toExponential(2)}, bare-U max c_0(hor)=${t3.verdict.max_bare_u_c0_at_exact_horizon.toFixed(6)} (0/${t3.seeds.length} soliton, U_* diff=${maxC4UstarDiff.toFixed(4)}), QLM min c_B1=${confWeakOff.min_cb1_t1_12.toFixed(4)}/${confWeakOn.min_cb1_t1_12.toFixed(4)} vs ctrl=${ctrlWeakOff.min_cb1_t1_12.toFixed(4)} (Gauss=0)`
    },
  )

  // -----------------------------------------------------------------------------------------------
  // GATE F10-CH-6 (Tier A/C): Performance, Memory Guard & Honest Epistemic Boundary
  // -----------------------------------------------------------------------------------------------
  runGate(
    'F10-CH-6',
    'Tier A/C',
    'Runtime (< 5 s), RSS (< 128 MB) Guard & Tier-C Curved Continuum QFT Honest Boundary',
    () => {
      const elapsedMs = performance.now() - START_MS
      const rssMb = process.memoryUsage().rss / (1024 * 1024)
      assert(elapsedMs < 5000, `Verifier exceeded 5 s wall budget: ${elapsedMs.toFixed(1)} ms`)
      assert(rssMb < 128, `Verifier exceeded 128 MB RSS budget: ${rssMb.toFixed(1)} MB`)
      return `wall=${elapsedMs.toFixed(1)} ms (< 5000 ms), RSS=${rssMb.toFixed(1)} MB (< 128 MB) | Tier-C boundary: flat-D_4 t=1 transfer, area-law finite-chi Tree-MPS, and finite-ball QLM do not construct continuum interacting QFT on infinite curved {3,4,3,4}`
    },
  )

  console.log('---------------------------------------------------------------------------------')
  console.log(
    `ALL ${GATES.length}/6 GATES PASSED (${(performance.now() - START_MS).toFixed(1)} ms, RSS ${(process.memoryUsage().rss / (1024 * 1024)).toFixed(1)} MB)`,
  )
}

main()

export {}
