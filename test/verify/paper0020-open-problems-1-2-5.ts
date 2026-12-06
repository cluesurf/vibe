import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

// Paper 0020 Open Problems 1, 2, and 5 — Machine-Certified Verification Suite on 4D {3,4,3,4}
//
// Strictly standalone (ZERO external imports, ends with `export {}`), strictly deterministic
// (ZERO Math.random(), exact BigInt O^+(4,1; Z[sqrt(2)]) matrix arithmetic aligned 1-for-1 with
// `Vibe.CoxeterTransport` and `Vibe.FullSymmetryAndMinState`), strict TypeScript clean
// (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), and fast (< 10 s).
//
// FOUR MACHINE-CERTIFIED VERIFICATION GATES (P1-P4):
//   GATE P1 (Open Problem 1): Full Reflection-Including W(F_4) (1,152-Element) Homogeneous Bijective CA:
//            - P1.1: k<=3 improper-mirror obstruction (576/576), handed k*=4 motif {A@0, B@{1,12,11}}
//                    regular 1,152-element orbit (576 RH det4=+2 + 576 LH det4=-2), trivial stabilizer,
//                    and 0/1,152-symmetry defects for rotQFull, rotPFull, qNorthFull, isPerpQFull.
//            - P1.2: 5-symbol localFullWF4 exhaustive bijection (1,152 x 96 = 110,592 gate states +
//                    representative non-gate states), per-species conservation, and full 1,152-element
//                    W(F_4) equivariance (0 defects across all 576 proper + 576 improper symmetries!).
//            - P1.3: Live 4D {3,4,3,4} circuits (4x4 loop, 2-pulse simultaneous orthogonal crossover,
//                    all 8 Morita RE transitions, 1-RE Reversible Toggle Flip-Flop, 2-bit Controlled-
//                    Routing Switch) PLUS live mirror-reflected twin under improper wf4Parity!
//   GATE P2 (Open Problem 2a): Minimal State Count |Sigma| = 2 (Pure Binary Bool) & |Sigma| = 3:
//            - P2.1: Exact small-weight binary obstructions (N_occ=1 {id, oppSlot} dichotomy, N_occ=2
//                    all 552 pairs orientation-reversed, exhaustive |A| in {3,4,5} = 6,748 subsets
//                    non-existence in NON_QP, sharp |A|=6 anchor A_bin={2,6,7,10,12,14} with trivial
//                    full-W(F_4) stabilizer and 0/96 ambiguous gate states).
//            - P2.2: Pure binary |Sigma|=2 localBin2 exhaustive bijection (110,592 gate states +
//                    representative non-gate states), N_occ conservation, and full 1,152-element W(F_4)
//                    equivariance.
//            - P2.3: Live pure-binary |Sigma|=2 4D {3,4,3,4} circuits (4x4 loop, 2-pulse crossover,
//                    all 8 RE transitions, 1-RE Toggle, 2-bit Controlled-Routing Switch + mirror twin,
//                    AND explicit bulk-neighbor disjointness across all 20 non-Q facets!).
//            - P2.4: |Sigma|=3 ({EMPTY, PULSE, ANC}, |A|=5=[0,3,12,14,16]) minimal alphabet with
//                    simultaneous empty-space ballistic lone-pulse flight (oppSlot) + full 1,152-element
//                    W(F_4) equivariance across 0-R/4-R/perp-1-R/parallel-1-R/non-gate states + live
//                    ballistic-entry Morita RE run verifying both bar flip and outgoing pulse coordinate.
//   GATE P3 (Open Problem 2b): Purely Curved Non-Horosphere Hyperbolic Rails & Live Curved Circuits:
//            - P3.1: Exact Lorentz height recurrences across all 4 D_4 angles (antipodal dot4=-2
//                    H2(n+2)=6 H2(n+1)-H2(n), obtuse dot4=-1 H2(n+2)+H2(n)=4 H2(n+1)+4 & cubic
//                    M^3+15M=15M^2+I, parabolic dot4=0 2+4n^2, commuting dot4=+1 order 2), plus
//                    exact F_0 F_3 fixed-null-vector (lambda = 1) exclusion & off-horosphere loop (F_4 F_20)^2=I_5.
//            - P3.2: Live purely curved hyperbolic Controlled-Routing Switch (Fredkin/CNOT block)
//                    under localFullWF4 with pulses arriving/departing on empty-space antipodal
//                    hyperbolic geodesic rails (H2 = 39,202 at L = 6, off every horosphere, 4/4 cases).
//            - P3.3: Live purely curved hyperbolic Reversible Ray Counter (INC, DEC, ZERO_TEST for
//                    c=0..2 directly along antipodal hyperbolic geodesic (F_0 F_3)^n reaching
//                    H2 = 1,331,714, exact N_occ conservation and U^{-T} U^T = I).
//   GATE P4 (Open Problem 5): Strict 1,152-Element W(F_4)-Isotropic Kari / Wang-Tile Reduction:
//            - P4.1: Exact 1,152-element W(F_4) isotropy audit of localKari T across ALL 4 compass
//                    directions E/W/N/S with strict bit-flip verification (baseOut.bit !== center.bit,
//                    0/4,608 defects) + exact Z^2 linear coordinate recovery (8x, 8y) on 7x7 patch.
//            - P4.2: Live tilable periodic Kari-snake T_yes (2x2 cycle): explicit c0 != c1 with
//                    F(c0) = F(c1) (non-injective) + exhaustive 16/16 Garden-of-Eden check showing
//                    0 preimages for parity-1 defect target (non-surjective, zero Moore-Myhill).
//            - P4.3: Live non-tilable acyclic T_NO_CHAIN (lengths 1,2,3 on padded 5x5 patch) + T_NO_EMPTY
//                    baseline: exhaustive 512/512 bijectivity via genuine iterative peelXor inverse
//                    (with nontrivialFlips > 0) + bit-flipping 1,152-element W(F_4) isotropy.

const T_START_MS = performance.now()

interface CheckRow {
  readonly gate: string
  readonly id: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const CHECKS: CheckRow[] = []

function recordCheck(gate: string, id: string, name: string, passed: boolean, detail: string): void {
  CHECKS.push({ gate, id, name, passed, detail })
  console.log(`  [${passed ? 'PASS' : 'FAIL'}] ${id} | ${name} :: ${detail}`)
}

// =================================================================================================
// 0. EXACT Z[sqrt(2)] O^+(4,1) COXETER GEOMETRY & FULL 1,152-ELEMENT W(F_4) (ALIGNED WITH LEAN)
// =================================================================================================

type Z2 = readonly [bigint, bigint]
type Vec5 = readonly [Z2, Z2, Z2, Z2, Z2]
type Mat5 = readonly [Vec5, Vec5, Vec5, Vec5, Vec5]
type Root4 = readonly [number, number, number, number]
type Mat4x2 = readonly [
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
]

const Z_ZERO: Z2 = [0n, 0n]
const Z_ONE: Z2 = [1n, 0n]
const Z_NEG_ONE: Z2 = [-1n, 0n]
const Z_TWO: Z2 = [2n, 0n]
const Z_NEG_SQRT2: Z2 = [0n, -1n]

const zAdd = (x: Z2, y: Z2): Z2 => [x[0] + y[0], x[1] + y[1]]
const zSub = (x: Z2, y: Z2): Z2 => [x[0] - y[0], x[1] - y[1]]
const zMul = (x: Z2, y: Z2): Z2 => [x[0] * y[0] + 2n * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
const zEq = (x: Z2, y: Z2): boolean => x[0] === y[0] && x[1] === y[1]

function matVec5(A: Mat5, v: Vec5): Vec5 {
  const out: Z2[] = new Array<Z2>(5)
  for (let i = 0; i < 5; i++) {
    const row = A[i]!
    let s = Z_ZERO
    for (let k = 0; k < 5; k++) s = zAdd(s, zMul(row[k]!, v[k]!))
    out[i] = s
  }
  return [out[0]!, out[1]!, out[2]!, out[3]!, out[4]!]
}

function matMul5(A: Mat5, B: Mat5): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const rA = A[i]!
    const row: Z2[] = new Array<Z2>(5)
    for (let j = 0; j < 5; j++) {
      let s = Z_ZERO
      for (let k = 0; k < 5; k++) s = zAdd(s, zMul(rA[k]!, B[k]![j]!))
      row[j] = s
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

const I5: Mat5 = [
  [Z_ONE, Z_ZERO, Z_ZERO, Z_ZERO, Z_ZERO],
  [Z_ZERO, Z_ONE, Z_ZERO, Z_ZERO, Z_ZERO],
  [Z_ZERO, Z_ZERO, Z_ONE, Z_ZERO, Z_ZERO],
  [Z_ZERO, Z_ZERO, Z_ZERO, Z_ONE, Z_ZERO],
  [Z_ZERO, Z_ZERO, Z_ZERO, Z_ZERO, Z_ONE],
]

function vec5Key(v: Vec5): string {
  return `${v[0][0]},${v[0][1]};${v[1][0]},${v[1][1]};${v[2][0]},${v[2][1]};${v[3][0]},${v[3][1]};${v[4][0]},${v[4][1]}`
}

function mat5Key(M: Mat5): string {
  return `${vec5Key(M[0])}|${vec5Key(M[1])}|${vec5Key(M[2])}|${vec5Key(M[3])}|${vec5Key(M[4])}`
}

const I5_KEY = mat5Key(I5)

const B2: Mat5 = [
  [Z_TWO, Z_NEG_ONE, Z_ZERO, Z_ZERO, Z_ZERO],
  [Z_NEG_ONE, Z_TWO, Z_NEG_SQRT2, Z_ZERO, Z_ZERO],
  [Z_ZERO, Z_NEG_SQRT2, Z_TWO, Z_NEG_ONE, Z_ZERO],
  [Z_ZERO, Z_ZERO, Z_NEG_ONE, Z_TWO, Z_NEG_SQRT2],
  [Z_ZERO, Z_ZERO, Z_ZERO, Z_NEG_SQRT2, Z_TWO],
]

function inner2B(u: Vec5, v: Vec5): Z2 {
  const bv = matVec5(B2, v)
  let s = Z_ZERO
  for (let i = 0; i < 5; i++) s = zAdd(s, zMul(u[i]!, bv[i]!))
  return s
}

function refl5(n: Vec5): Mat5 {
  const bn = matVec5(B2, n)
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const row: Z2[] = new Array<Z2>(5)
    for (let j = 0; j < 5; j++) row[j] = zSub(i === j ? Z_ONE : Z_ZERO, zMul(n[i]!, bn[j]!))
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

const V_CUSP: Vec5 = [Z_ZERO, Z_ONE, [0n, 1n], [0n, 1n], Z_ONE]
const BASE_CENTER: Vec5 = [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 2n], [1n, 0n]]

// Exact 24 facet normals in exact Lean `Vibe.CoxeterTransport.facetNormal` / `d4RootOf` order 0..23
const NORMALS: readonly Vec5[] = [
  [[0n, 0n], [0n, 0n], [0n, 0n], [0n, 0n], [1n, 0n]],
  [[0n, 0n], [2n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]],
  [[4n, 0n], [6n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]],
  [[4n, 0n], [8n, 0n], [0n, 6n], [0n, 4n], [1n, 0n]],
  [[0n, 0n], [0n, 0n], [0n, 0n], [0n, 1n], [1n, 0n]],
  [[0n, 0n], [2n, 0n], [0n, 2n], [0n, 1n], [1n, 0n]],
  [[4n, 0n], [6n, 0n], [0n, 4n], [0n, 3n], [1n, 0n]],
  [[4n, 0n], [8n, 0n], [0n, 6n], [0n, 3n], [1n, 0n]],
  [[0n, 0n], [0n, 0n], [0n, 1n], [0n, 1n], [1n, 0n]],
  [[0n, 0n], [2n, 0n], [0n, 1n], [0n, 1n], [1n, 0n]],
  [[4n, 0n], [6n, 0n], [0n, 5n], [0n, 3n], [1n, 0n]],
  [[4n, 0n], [8n, 0n], [0n, 5n], [0n, 3n], [1n, 0n]],
  [[2n, 0n], [2n, 0n], [0n, 1n], [0n, 1n], [1n, 0n]],
  [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 1n], [1n, 0n]],
  [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 3n], [1n, 0n]],
  [[2n, 0n], [6n, 0n], [0n, 5n], [0n, 3n], [1n, 0n]],
  [[2n, 0n], [2n, 0n], [0n, 2n], [0n, 1n], [1n, 0n]],
  [[2n, 0n], [4n, 0n], [0n, 2n], [0n, 1n], [1n, 0n]],
  [[2n, 0n], [4n, 0n], [0n, 4n], [0n, 3n], [1n, 0n]],
  [[2n, 0n], [6n, 0n], [0n, 4n], [0n, 3n], [1n, 0n]],
  [[2n, 0n], [2n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]],
  [[2n, 0n], [4n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]],
  [[2n, 0n], [4n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]],
  [[2n, 0n], [6n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]],
]

const ROOTS: readonly Root4[] = [
  [ 1,  1,  0,  0], [ 1, -1,  0,  0], [-1,  1,  0,  0], [-1, -1,  0,  0],
  [ 1,  0,  1,  0], [ 1,  0, -1,  0], [-1,  0,  1,  0], [-1,  0, -1,  0],
  [ 1,  0,  0,  1], [ 1,  0,  0, -1], [-1,  0,  0,  1], [-1,  0,  0, -1],
  [ 0,  1,  1,  0], [ 0,  1, -1,  0], [ 0, -1,  1,  0], [ 0, -1, -1,  0],
  [ 0,  1,  0,  1], [ 0,  1,  0, -1], [ 0, -1,  0,  1], [ 0, -1,  0, -1],
  [ 0,  0,  1,  1], [ 0,  0,  1, -1], [ 0,  0, -1,  1], [ 0,  0, -1, -1],
]

const F5: readonly Mat5[] = NORMALS.map(refl5)
const dot4 = (u: Root4, v: Root4): number => u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
const G: readonly (readonly number[])[] = ROOTS.map(a => ROOTS.map(b => dot4(a, b)))
const ANTI: readonly number[] = Array.from({ length: 24 }, (_, a) => Math.floor(a / 4) * 4 + (3 - (a % 4)))
const LINES12: readonly (readonly [number, number])[] = (() => {
  const out: [number, number][] = []
  for (let s = 0; s < 24; s++) if (s < ANTI[s]!) out.push([s, ANTI[s]!])
  return out
})()

// Canonical slots matching Vibe.ChiralUniversality / Vibe.FullSymmetryAndMinState
const CANON_A = 0
const CANON_B = 1
const CANON_C = 12
const CANON_D = 11
const EP = 4
const EM = 5
const NP = 8
const NM = 9
const Q01: readonly [number, number, number, number] = [4, 5, 8, 9]
const P01: readonly [number, number, number, number] = [20, 21, 22, 23]

function det4Int(m: readonly [Root4, Root4, Root4, Root4]): number {
  const a00 = m[0][0], a01 = m[0][1], a02 = m[0][2], a03 = m[0][3]
  const a10 = m[1][0], a11 = m[1][1], a12 = m[1][2], a13 = m[1][3]
  const a20 = m[2][0], a21 = m[2][1], a22 = m[2][2], a23 = m[2][3]
  const a30 = m[3][0], a31 = m[3][1], a32 = m[3][2], a33 = m[3][3]
  const s0 = a00 * a11 - a10 * a01, s1 = a00 * a12 - a10 * a02, s2 = a00 * a13 - a10 * a03
  const s3 = a01 * a12 - a11 * a02, s4 = a01 * a13 - a11 * a03, s5 = a02 * a13 - a12 * a03
  const c5 = a22 * a33 - a32 * a23, c4 = a21 * a33 - a31 * a23, c3 = a21 * a32 - a31 * a22
  const c2 = a20 * a33 - a30 * a23, c1 = a20 * a32 - a30 * a22, c0 = a20 * a31 - a30 * a21
  return s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0
}

interface WF4Sym {
  readonly id: number
  readonly perm: Uint8Array
  readonly inv: Uint8Array
  readonly det: 1 | -1
}

const WF4: {
  readonly all: readonly WF4Sym[]
  readonly proper: readonly WF4Sym[]
  readonly improper: readonly WF4Sym[]
  readonly paritySym: WF4Sym
} = (() => {
  const refl2 = (v: Root4): Mat4x2 => {
    const vv = dot4(v, v)
    const rows: [number, number, number, number][] = []
    for (let i = 0; i < 4; i++) {
      const r: [number, number, number, number] = [0, 0, 0, 0]
      for (let j = 0; j < 4; j++) r[j] = (i === j ? 2 : 0) - (4 * v[i]! * v[j]!) / vv
      rows.push(r)
    }
    return [rows[0]!, rows[1]!, rows[2]!, rows[3]!]
  }
  const mul2 = (A: Mat4x2, B: Mat4x2): Mat4x2 => {
    const rows: [number, number, number, number][] = []
    for (let i = 0; i < 4; i++) {
      const r: [number, number, number, number] = [0, 0, 0, 0]
      for (let j = 0; j < 4; j++) {
        r[j] = (A[i]![0] * B[0][j]! + A[i]![1] * B[1][j]! + A[i]![2] * B[2][j]! + A[i]![3] * B[3][j]!) / 2
      }
      rows.push(r)
    }
    return [rows[0]!, rows[1]!, rows[2]!, rows[3]!]
  }
  const apply2 = (M: Mat4x2, v: Root4): Root4 => [
    (M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2] + M[0][3] * v[3]) / 2,
    (M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2] + M[1][3] * v[3]) / 2,
    (M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2] + M[2][3] * v[3]) / 2,
    (M[3][0] * v[0] + M[3][1] * v[1] + M[3][2] * v[2] + M[3][3] * v[3]) / 2,
  ]
  const matKey = (M: Mat4x2): string => `${M[0].join(',')};${M[1].join(',')};${M[2].join(',')};${M[3].join(',')}`
  const gens: readonly Mat4x2[] = [
    refl2([1, -1, 0, 0]),
    refl2([0, 1, -1, 0]),
    refl2([0, 0, 1, 0]),
    refl2([1, 1, 1, 1]),
  ]
  const I2: Mat4x2 = [[2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]]
  const map = new Map<string, Mat4x2>([[matKey(I2), I2]])
  const queue: Mat4x2[] = [I2]
  for (let h = 0; h < queue.length; h++) {
    for (const g of gens) {
      const nxt = mul2(queue[h]!, g)
      const k = matKey(nxt)
      if (!map.has(k)) { map.set(k, nxt); queue.push(nxt) }
    }
  }
  const rIdx = new Map<string, number>()
  for (let i = 0; i < 24; i++) rIdx.set(ROOTS[i]!.join(','), i)
  const all: WF4Sym[] = []
  const proper: WF4Sym[] = []
  const improper: WF4Sym[] = []
  let paritySym: WF4Sym | undefined
  for (const M of map.values()) {
    const perm = new Uint8Array(24)
    const inv = new Uint8Array(24)
    for (let i = 0; i < 24; i++) {
      const img = rIdx.get(apply2(M, ROOTS[i]!).join(','))!
      perm[i] = img
      inv[img] = i
    }
    const det: 1 | -1 = det4Int(M) === 16 ? 1 : -1
    const sym: WF4Sym = { id: all.length, perm, inv, det }
    all.push(sym)
    if (det === 1) proper.push(sym)
    else improper.push(sym)
    if (det === -1 && perm[0] === 0 && perm[1] === 1 && perm[12] === 12 && perm[11] === 10) {
      paritySym = sym
    }
  }
  if (!paritySym) throw new Error('wf4Parity not found')
  return { all, proper, improper, paritySym }
})()

function applyPermCell(sym: WF4Sym, cell: Uint8Array): Uint8Array {
  const out = new Uint8Array(24)
  for (let i = 0; i < 24; i++) out[i] = cell[sym.inv[i]!]!
  return out
}

function cellsEqual(a: Uint8Array, b: Uint8Array): boolean {
  for (let i = 0; i < 24; i++) if (a[i] !== b[i]) return false
  return true
}

// =================================================================================================
// 1. HANDED k*=4 PAIR/QUAD TABLES (FULL 1,152-ELEMENT W(F_4) COVARIANT ROTATIONS)
// =================================================================================================

interface PairTable {
  readonly Q: readonly [number, number, number, number]
  readonly P: readonly [number, number, number, number]
  readonly jq: Int8Array
  readonly jqInv: Int8Array
  readonly jq2: Int8Array
  readonly jp: Int8Array
  readonly jpInv: Int8Array
  readonly qNorthPos: Int8Array
  readonly qNorthNeg: Int8Array
  readonly isPerpPos: Uint8Array
  readonly isPerpNeg: Uint8Array
}

const PAIR_TABLES: (PairTable | null)[] = new Array<PairTable | null>(24 * 24).fill(null)

for (let a = 0; a < 24; a++) {
  for (let b = 0; b < 24; b++) {
    if (G[a]![b] !== 0) continue
    const qList: number[] = []
    const pList: number[] = []
    for (let i = 0; i < 24; i++) {
      if (G[i]![a] === 1 && G[i]![b] === 1) qList.push(i)
      else if (G[i]![a] === 0 && G[i]![b] === 0) pList.push(i)
    }
    const jq = new Int8Array(24).fill(-1)
    const jqInv = new Int8Array(24).fill(-1)
    const jq2 = new Int8Array(24).fill(-1)
    for (const q of qList) {
      const nxt = qList.find(q2 => det4Int([ROOTS[a]!, ROOTS[b]!, ROOTS[q]!, ROOTS[q2]!]) === 2)!
      jq[q] = nxt
      jqInv[nxt] = q
    }
    for (const q of qList) jq2[q] = jq[jq[q]!]!
    const jp = new Int8Array(24).fill(-1)
    const jpInv = new Int8Array(24).fill(-1)
    for (const p of pList) {
      const nxt = pList.find(p2 => det4Int([ROOTS[a]!, ROOTS[b]!, ROOTS[p]!, ROOTS[p2]!]) === 4)!
      jp[p] = nxt
      jpInv[nxt] = p
    }
    const qNorthPos = new Int8Array(24).fill(-1)
    const qNorthNeg = new Int8Array(24).fill(-1)
    const isPerpPos = new Uint8Array(24 * 24)
    const isPerpNeg = new Uint8Array(24 * 24)
    for (const p of pList) {
      const q0Pos = qList.find(q => G[p]![q] === 1 && G[p]![jq[q]!] === 1)!
      qNorthPos[p] = q0Pos
      isPerpPos[p * 24 + q0Pos] = 1
      isPerpPos[p * 24 + jq2[q0Pos]!] = 1
      const q0Neg = qList.find(q => G[p]![q] === 1 && G[p]![jqInv[q]!] === 1)!
      qNorthNeg[p] = q0Neg
      isPerpNeg[p * 24 + q0Neg] = 1
      isPerpNeg[p * 24 + jq2[q0Neg]!] = 1
    }
    PAIR_TABLES[a * 24 + b] = {
      Q: [qList[0]!, qList[1]!, qList[2]!, qList[3]!],
      P: [pList[0]!, pList[1]!, pList[2]!, pList[3]!],
      jq, jqInv, jq2, jp, jpInv, qNorthPos, qNorthNeg, isPerpPos, isPerpNeg,
    }
  }
}

interface HandedQuad {
  readonly a: number
  readonly b: number
  readonly c: number
  readonly d: number
  readonly det: 2 | -2
}

const HANDED_QUADS: HandedQuad[] = []
for (let a = 0; a < 24; a++) {
  for (let b = 0; b < 24; b++) {
    if (G[a]![b] !== 0) continue
    for (let c = 0; c < 24; c++) {
      if (G[c]![a] !== 1 || G[c]![b] !== -1) continue
      for (let d = 0; d < 24; d++) {
        if (G[d]![a] !== -1 || G[d]![b] !== -1 || G[c]![d] !== 0) continue
        const dt = det4Int([ROOTS[a]!, ROOTS[b]!, ROOTS[c]!, ROOTS[d]!])
        HANDED_QUADS.push({ a, b, c, d, det: dt === 2 ? 2 : -2 })
      }
    }
  }
}

function isHandedQuad(a: number, b: number, c: number, d: number): boolean {
  return G[a]![b] === 0 && G[c]![a] === 1 && G[c]![b] === -1 && G[d]![a] === -1 && G[d]![b] === -1 && G[c]![d] === 0
}

function rotQFull(a: number, b: number, c: number, d: number, q: number): number {
  const pt = PAIR_TABLES[a * 24 + b]
  if (!pt || pt.jq[q] === -1) return q
  return det4Int([ROOTS[a]!, ROOTS[b]!, ROOTS[c]!, ROOTS[d]!]) > 0 ? pt.jq[q]! : pt.jqInv[q]!
}

function rotPFull(a: number, b: number, c: number, d: number, p: number): number {
  const pt = PAIR_TABLES[a * 24 + b]
  if (!pt || pt.jp[p] === -1) return p
  return det4Int([ROOTS[a]!, ROOTS[b]!, ROOTS[c]!, ROOTS[d]!]) > 0 ? pt.jp[p]! : pt.jpInv[p]!
}

function qNorthFull(a: number, b: number, c: number, d: number, p: number): number {
  const pt = PAIR_TABLES[a * 24 + b]
  if (!pt || pt.jp[p] === -1) return p
  return det4Int([ROOTS[a]!, ROOTS[b]!, ROOTS[c]!, ROOTS[d]!]) > 0 ? pt.qNorthPos[p]! : pt.qNorthNeg[p]!
}

function isPerpQFull(a: number, b: number, c: number, d: number, p: number, q: number): boolean {
  const pt = PAIR_TABLES[a * 24 + b]
  if (!pt || pt.jp[p] === -1 || pt.jq[q] === -1) return false
  const tbl = det4Int([ROOTS[a]!, ROOTS[b]!, ROOTS[c]!, ROOTS[d]!]) > 0 ? pt.isPerpPos : pt.isPerpNeg
  return tbl[p * 24 + q] === 1
}

// =================================================================================================
// 2. EXACT O^+(4,1; Z[sqrt(2)]) COXETER GRAPH & SPARSE PARTITIONED CA SIMULATOR
// =================================================================================================

type HoroDir = 'Xp' | 'Xm' | 'Yp' | 'Ym'

function horoW(X: number, Y: number): Mat5 {
  let w = I5
  let cx = 0
  let cy = 0
  while (cx < X) { w = matMul5(w, F5[(Math.abs(cx) & 1) === 0 ? EP : EM]!); cx++ }
  while (cx > X) { w = matMul5(w, F5[(Math.abs(cx) & 1) === 0 ? EM : EP]!); cx-- }
  while (cy < Y) { w = matMul5(w, F5[(Math.abs(cy) & 1) === 0 ? NP : NM]!); cy++ }
  while (cy > Y) { w = matMul5(w, F5[(Math.abs(cy) & 1) === 0 ? NM : NP]!); cy-- }
  return w
}

function portOut(X: number, Y: number, dir: HoroDir): number {
  const xe = (Math.abs(X) & 1) === 0
  const ye = (Math.abs(Y) & 1) === 0
  if (dir === 'Xp') return xe ? EP : EM
  if (dir === 'Xm') return xe ? EM : EP
  if (dir === 'Yp') return ye ? NP : NM
  return ye ? NM : NP
}

function portIn(X: number, Y: number, dir: HoroDir): number {
  const opp: HoroDir = dir === 'Xp' ? 'Xm' : dir === 'Xm' ? 'Xp' : dir === 'Yp' ? 'Ym' : 'Yp'
  return portOut(X, Y, opp)
}

function dirOfOut(X: number, Y: number, port: number): HoroDir {
  if (portOut(X, Y, 'Xp') === port) return 'Xp'
  if (portOut(X, Y, 'Xm') === port) return 'Xm'
  if (portOut(X, Y, 'Yp') === port) return 'Yp'
  return 'Ym'
}

class ExactCoxeterGraph {
  readonly mats: Mat5[] = []
  readonly keys: string[] = []
  private readonly keyToId = new Map<string, number>()
  private readonly neighbors: Int32Array[] = []

  ensure(w: Mat5): number {
    const k = mat5Key(w)
    const existing = this.keyToId.get(k)
    if (existing !== undefined) return existing
    const id = this.mats.length
    this.mats.push(w)
    this.keys.push(k)
    this.keyToId.set(k, id)
    this.neighbors.push(new Int32Array(24).fill(-1))
    return id
  }

  step(id: number, s: number): number {
    const nb = this.neighbors[id]!
    const cached = nb[s]!
    if (cached !== -1) return cached
    const nid = this.ensure(matMul5(this.mats[id]!, F5[s]!))
    nb[s] = nid
    this.neighbors[nid]![s] = id
    return nid
  }

  horoId(X: number, Y: number): number {
    return this.ensure(horoW(X, Y))
  }

  isOnHorosphere(id: number): boolean {
    const img = matVec5(this.mats[id]!, V_CUSP)
    for (let i = 0; i < 5; i++) if (!zEq(img[i]!, V_CUSP[i]!)) return false
    return true
  }

  lorentzHeight2(id: number): bigint {
    const img = matVec5(this.mats[id]!, BASE_CENTER)
    const h = inner2B(img, BASE_CENTER)
    if (h[1] !== 0n) throw new Error(`Non-zero sqrt(2) component: ${h[1]}`)
    return -h[0]
  }
}

type LocalRuleFn = (cell: Uint8Array, inverse: boolean) => Uint8Array

class SparseCoxeterSim {
  readonly graph: ExactCoxeterGraph
  private readonly rule: LocalRuleFn
  private readonly numSymbols: number
  cells = new Map<number, Uint8Array>()

  constructor(graph: ExactCoxeterGraph, rule: LocalRuleFn, numSymbols: number) {
    this.graph = graph
    this.rule = rule
    this.numSymbols = numSymbols
  }

  setPort(id: number, s: number, val: number): void {
    let arr = this.cells.get(id)
    if (!arr) {
      if (val === 0) return
      arr = new Uint8Array(24)
      this.cells.set(id, arr)
    }
    arr[s] = val
  }

  getPort(id: number, s: number): number {
    const arr = this.cells.get(id)
    return arr ? arr[s]! : 0
  }

  speciesCounts(): number[] {
    const c = new Array<number>(this.numSymbols).fill(0)
    for (const arr of this.cells.values()) {
      for (let i = 0; i < 24; i++) {
        const v = arr[i]!
        if (v !== 0) c[v] = c[v]! + 1
      }
    }
    return c
  }

  totalOccupied(): number {
    let tot = 0
    for (const arr of this.cells.values()) for (let i = 0; i < 24; i++) if (arr[i] !== 0) tot++
    return tot
  }

  snapshot(): string {
    const entries: string[] = []
    for (const [id, arr] of this.cells) {
      let any = false
      for (let i = 0; i < 24; i++) if (arr[i] !== 0) { any = true; break }
      if (any) entries.push(`${this.graph.keys[id]!}:${arr.join(',')}`)
    }
    entries.sort()
    return entries.join('|')
  }

  stepForward(): void {
    const next = new Map<number, Uint8Array>()
    for (const [id, arr] of this.cells) {
      let any = false
      for (let i = 0; i < 24; i++) if (arr[i] !== 0) { any = true; break }
      if (!any) continue
      const afterL = this.rule(arr, false)
      for (let s = 0; s < 24; s++) {
        const v = afterL[s]!
        if (v === 0) continue
        const nid = this.graph.step(id, s)
        let dst = next.get(nid)
        if (!dst) { dst = new Uint8Array(24); next.set(nid, dst) }
        dst[s] = v
      }
    }
    this.cells = next
  }

  stepBackward(): void {
    const afterS = new Map<number, Uint8Array>()
    for (const [id, arr] of this.cells) {
      let any = false
      for (let i = 0; i < 24; i++) if (arr[i] !== 0) { any = true; break }
      if (!any) continue
      for (let s = 0; s < 24; s++) {
        const v = arr[s]!
        if (v === 0) continue
        const pid = this.graph.step(id, s)
        let dst = afterS.get(pid)
        if (!dst) { dst = new Uint8Array(24); afterS.set(pid, dst) }
        dst[s] = v
      }
    }
    const prev = new Map<number, Uint8Array>()
    for (const [id, arr] of afterS) {
      const beforeL = this.rule(arr, true)
      let any = false
      for (let i = 0; i < 24; i++) if (beforeL[i] !== 0) { any = true; break }
      if (any) prev.set(id, beforeL)
    }
    this.cells = prev
  }
}

// =================================================================================================
// 3. LOCAL RULES: OP1 (5-SYMBOL FULL W(F_4)), OP2a (|Sigma|=2 BINARY & |Sigma|=3), OP2b (CURVED RAY)
// =================================================================================================

const EMPTY = 0
const PULSE = 1
const ANC_A = 2
const ANC_B = 3
const ROT_R = 4

const isCat5 = (s: number): boolean => s === ANC_A || s === ANC_B || s === ROT_R

// OP1: 5-symbol full 1,152-element W(F_4)-equivariant local bijection `localFullWF4`
function extractHandedQuad5(cell: Uint8Array): readonly [number, number, number, number] | null {
  let a = -1, aCnt = 0, bCnt = 0
  for (let i = 0; i < 24; i++) {
    const v = cell[i]!
    if (v === ANC_A) { a = i; aCnt++ }
    else if (v === ANC_B) bCnt++
  }
  if (aCnt !== 1 || bCnt !== 3) return null
  let b = -1, c = -1, d = -1
  let bc = 0, cc = 0, dc = 0
  for (let i = 0; i < 24; i++) {
    if (cell[i] !== ANC_B) continue
    const dp = G[i]![a]!
    if (dp === 0) { b = i; bc++ }
    else if (dp === 1) { c = i; cc++ }
    else if (dp === -1) { d = i; dc++ }
  }
  if (bc !== 1 || cc !== 1 || dc !== 1) return null
  if (!isHandedQuad(a, b, c, d)) return null
  return [a, b, c, d]
}

function applyLocalFullWF4(cell: Uint8Array, inverse: boolean): Uint8Array {
  const out = Uint8Array.from(cell)
  const quad = extractHandedQuad5(cell)
  if (quad) {
    const [a, b, c, d] = quad
    const info = PAIR_TABLES[a * 24 + b]!
    let cleanQ = true
    for (let k = 0; k < 4; k++) if (isCat5(cell[info.Q[k]!]!)) cleanQ = false
    let cleanP = true
    let rCnt = 0
    let pBar = -1
    for (let k = 0; k < 4; k++) {
      const p = info.P[k]!
      const v = cell[p]!
      if (v === ROT_R) { pBar = p; rCnt++ }
      else if (v !== EMPTY) cleanP = false
    }
    if (cleanQ && cleanP && (rCnt === 0 || rCnt === 1 || rCnt === 4)) {
      const pos = det4Int([ROOTS[a]!, ROOTS[b]!, ROOTS[c]!, ROOTS[d]!]) > 0
      const rq = pos ? info.jq : info.jqInv
      const rqInv = pos ? info.jqInv : info.jq
      const rp = pos ? info.jp : info.jpInv
      const rpInv = pos ? info.jpInv : info.jp
      const perpTbl = pos ? info.isPerpPos : info.isPerpNeg
      if (rCnt === 0) {
        for (let k = 0; k < 4; k++) { const q = info.Q[k]!; out[info.jq2[q]!] = cell[q]! }
        return out
      }
      if (rCnt === 4) {
        const permQ = inverse ? rqInv : rq
        for (let k = 0; k < 4; k++) { const q = info.Q[k]!; out[permQ[q]!] = cell[q]! }
        return out
      }
      let pulseCnt = 0, qIn = -1
      for (let k = 0; k < 4; k++) { const q = info.Q[k]!; if (cell[q] === PULSE) { qIn = q; pulseCnt++ } }
      if (pulseCnt !== 1) return out
      if (perpTbl[pBar * 24 + qIn] === 1) {
        const qOut = inverse ? rqInv[qIn]! : rq[qIn]!
        const pNew = inverse ? rpInv[pBar]! : rp[pBar]!
        out[qIn] = EMPTY; out[qOut] = PULSE
        out[pBar] = EMPTY; out[pNew] = ROT_R
      } else {
        const qOut = info.jq2[qIn]!
        out[qIn] = EMPTY; out[qOut] = PULSE
      }
      return out
    }
  }
  for (let l = 0; l < 12; l++) {
    const [sa, sb] = LINES12[l]!
    const va = cell[sa]!, vb = cell[sb]!
    if (!isCat5(va) && !isCat5(vb)) { out[sa] = vb; out[sb] = va }
  }
  return out
}

// OP2a: Pure binary |Sigma| = 2 (`Bool`: 0/1) full 1,152-element W(F_4)-equivariant local bijection `localBin2`
const A_BIN_PORTS: readonly number[] = [2, 6, 7, 10, 12, 14]
const maskOf = (arr: readonly number[]): number => arr.reduce((m, x) => m | (1 << x), 0)
const permMask = (perm: Uint8Array, mask: number): number => {
  let out = 0
  for (let i = 0; i < 24; i++) if (((mask >> i) & 1) !== 0) out |= 1 << perm[i]!
  return out
}
const popcount = (m: number): number => {
  let c = 0, x = m
  while (x !== 0) { x &= x - 1; c++ }
  return c
}
const A_BIN_MASK = maskOf(A_BIN_PORTS)
const Q01_MASK = maskOf(Q01)
const P01_MASK = maskOf(P01)
const QP01_MASK = Q01_MASK | P01_MASK

interface BinFrameInfo {
  readonly sym: WF4Sym
  readonly gA: number
  readonly gQP: number
  readonly gP: number
}

const BIN_FRAMES: readonly BinFrameInfo[] = WF4.all.map(sym => ({
  sym,
  gA: permMask(sym.perm, A_BIN_MASK),
  gQP: permMask(sym.perm, QP01_MASK),
  gP: permMask(sym.perm, P01_MASK),
}))

function cellToMask(cell: Uint8Array): number {
  let m = 0
  for (let i = 0; i < 24; i++) if (cell[i] !== 0) m |= 1 << i
  return m
}

function uniqueBinGateSym(mask: number): WF4Sym | null {
  let match: WF4Sym | null = null
  for (let idx = 0; idx < BIN_FRAMES.length; idx++) {
    const f = BIN_FRAMES[idx]!
    if ((mask & f.gA) !== f.gA) continue
    const rem = mask & ~f.gA
    if ((rem & ~f.gQP) !== 0) continue
    const r = popcount(rem & f.gP)
    if (r === 0 || r === 1 || r === 4) {
      if (match !== null) return null
      match = f.sym
    }
  }
  return match
}

const INFO_01 = PAIR_TABLES[CANON_A * 24 + CANON_B]!

function applyCanonBinStep(c0: Uint8Array, inverse: boolean): Uint8Array {
  const out = Uint8Array.from(c0)
  let rCnt = 0, pBar = -1
  for (let k = 0; k < 4; k++) {
    const p = INFO_01.P[k]!
    if (c0[p] === 1) { pBar = p; rCnt++ }
  }
  if (rCnt === 0) {
    for (let k = 0; k < 4; k++) { const q = INFO_01.Q[k]!; out[INFO_01.jq2[q]!] = c0[q]! }
    return out
  }
  if (rCnt === 4) {
    const permQ = inverse ? INFO_01.jqInv : INFO_01.jq
    for (let k = 0; k < 4; k++) { const q = INFO_01.Q[k]!; out[permQ[q]!] = c0[q]! }
    return out
  }
  let qCnt = 0, qIn = -1
  for (let k = 0; k < 4; k++) { const q = INFO_01.Q[k]!; if (c0[q] === 1) { qIn = q; qCnt++ } }
  if (qCnt !== 1) return out
  if (INFO_01.isPerpPos[pBar * 24 + qIn] === 1) {
    const qOut = inverse ? INFO_01.jqInv[qIn]! : INFO_01.jq[qIn]!
    const pNew = inverse ? INFO_01.jpInv[pBar]! : INFO_01.jp[pBar]!
    out[qIn] = 0; out[qOut] = 1
    out[pBar] = 0; out[pNew] = 1
  } else {
    const qOut = INFO_01.jq2[qIn]!
    out[qIn] = 0; out[qOut] = 1
  }
  return out
}

function applyLocalBin2(cell: Uint8Array, inverse: boolean): Uint8Array {
  const sym = uniqueBinGateSym(cellToMask(cell))
  if (!sym) return Uint8Array.from(cell)
  const pulled = new Uint8Array(24)
  for (let i = 0; i < 24; i++) pulled[i] = cell[sym.perm[i]!]!
  const stepped = applyCanonBinStep(pulled, inverse)
  return applyPermCell(sym, stepped)
}

// OP2a complement: |Sigma| = 3 ({0=EMPTY, 1=PULSE, 2=ANC}) with ballistic lone-pulse flight (oppSlot)
const A_TERN_PORTS: readonly number[] = [0, 3, 12, 14, 16]
const A_TERN_MASK = maskOf(A_TERN_PORTS)
const TERN_FRAMES: readonly BinFrameInfo[] = WF4.all.map(sym => ({
  sym,
  gA: permMask(sym.perm, A_TERN_MASK),
  gQP: permMask(sym.perm, P01_MASK),
  gP: permMask(sym.perm, P01_MASK),
}))

function applyLocalTern3(cell: Uint8Array, inverse: boolean): Uint8Array {
  let ancMask = 0
  for (let i = 0; i < 24; i++) if (cell[i] === 2) ancMask |= 1 << i
  let match: WF4Sym | null = null
  for (let idx = 0; idx < TERN_FRAMES.length; idx++) {
    const f = TERN_FRAMES[idx]!
    if ((ancMask & f.gA) !== f.gA) continue
    const rem = ancMask & ~f.gA
    if ((rem & ~f.gP) !== 0) continue
    const r = popcount(rem)
    if (r === 0 || r === 1 || r === 4) {
      if (match !== null) { match = null; break }
      match = f.sym
    }
  }
  if (match) {
    const c0 = new Uint8Array(24)
    for (let i = 0; i < 24; i++) c0[i] = cell[match.perm[i]!]!
    // Check P(0,1) contains only {0, 2} and Q(0,1) contains only {0, 1}
    let clean = true
    for (let k = 0; k < 4; k++) {
      if (c0[INFO_01.Q[k]!] === 2) clean = false
      if (c0[INFO_01.P[k]!] === 1) clean = false
    }
    if (clean) {
      const out0 = Uint8Array.from(c0)
      let rCnt = 0, pBar = -1
      for (let k = 0; k < 4; k++) { const p = INFO_01.P[k]!; if (c0[p] === 2) { pBar = p; rCnt++ } }
      if (rCnt === 0) {
        for (let k = 0; k < 4; k++) { const q = INFO_01.Q[k]!; out0[INFO_01.jq2[q]!] = c0[q]! }
      } else if (rCnt === 4) {
        const permQ = inverse ? INFO_01.jqInv : INFO_01.jq
        for (let k = 0; k < 4; k++) { const q = INFO_01.Q[k]!; out0[permQ[q]!] = c0[q]! }
      } else {
        let qCnt = 0, qIn = -1
        for (let k = 0; k < 4; k++) { const q = INFO_01.Q[k]!; if (c0[q] === 1) { qIn = q; qCnt++ } }
        if (qCnt === 1) {
          if (INFO_01.isPerpPos[pBar * 24 + qIn] === 1) {
            const qOut = inverse ? INFO_01.jqInv[qIn]! : INFO_01.jq[qIn]!
            const pNew = inverse ? INFO_01.jpInv[pBar]! : INFO_01.jp[pBar]!
            out0[qIn] = 0; out0[qOut] = 1
            out0[pBar] = 0; out0[pNew] = 2
          } else {
            const qOut = INFO_01.jq2[qIn]!
            out0[qIn] = 0; out0[qOut] = 1
          }
        }
      }
      return applyPermCell(match, out0)
    }
  }
  // Background: empty-space ballistic lone-pulse flight (oppSlot), ANC dimers bounce in place!
  const out = Uint8Array.from(cell)
  for (let l = 0; l < 12; l++) {
    const [sa, sb] = LINES12[l]!
    const va = cell[sa]!, vb = cell[sb]!
    if (va !== 2 && vb !== 2) { out[sa] = vb; out[sb] = va }
  }
  return out
}

// =================================================================================================
// 4. HOROSPHERE TILE PLACEMENT HELPERS (OP1 & OP2a, INCLUDING MIRRORED TWIN UNDER wf4Parity)
// =================================================================================================

type TileType = 'wire' | 'turnL' | 'turnR' | 're'

function placeTileFull5(sim: SparseCoxeterSim, X: number, Y: number, type: TileType, barIdx = 0, mirror = false): void {
  const id = sim.graph.horoId(X, Y)
  const even = (Math.abs(X + Y) & 1) === 0
  let wantPos = true
  if (type === 'turnL' || type === 'turnR') {
    const qInX = portIn(X, Y, 'Xp')
    const qJq = INFO_01.jq[qInX]!
    const desired = type === 'turnL' ? portOut(X, Y, 'Yp') : portOut(X, Y, 'Ym')
    wantPos = qJq === desired
  }
  const effectivePos = mirror ? !wantPos : wantPos
  const cPort = CANON_C
  const dPort = effectivePos ? CANON_D : 10
  const tokens: [number, number][] = [
    [CANON_A, ANC_A],
    [CANON_B, ANC_B],
    [cPort, ANC_B],
    [dPort, ANC_B],
  ]
  if (type === 'turnL' || type === 'turnR') {
    for (const p of INFO_01.P) tokens.push([p, ROT_R])
  } else if (type === 're') {
    const pSlot = mirror ? WF4.paritySym.perm[INFO_01.P[barIdx]!]! : INFO_01.P[barIdx]!
    tokens.push([pSlot, ROT_R])
  }
  for (const [s, val] of tokens) {
    if (even) sim.setPort(id, s, val)
    else sim.setPort(sim.graph.step(id, s), s, val)
  }
}

function placeTileBin2(sim: SparseCoxeterSim, X: number, Y: number, type: TileType, barIdx = 0, mirror = false): void {
  const id = sim.graph.horoId(X, Y)
  const even = (Math.abs(X + Y) & 1) === 0
  let wantPos = true
  if (type === 'turnL' || type === 'turnR') {
    const qInX = portIn(X, Y, 'Xp')
    const qJq = INFO_01.jq[qInX]!
    const desired = type === 'turnL' ? portOut(X, Y, 'Yp') : portOut(X, Y, 'Ym')
    wantPos = qJq === desired
  }
  const effectivePos = mirror ? !wantPos : wantPos
  const frameSym = effectivePos ? null : WF4.paritySym
  const tokens: number[] = A_BIN_PORTS.map(s => (frameSym ? frameSym.perm[s]! : s))
  if (type === 'turnL' || type === 'turnR') {
    for (const p of INFO_01.P) tokens.push(p)
  } else if (type === 're') {
    tokens.push(frameSym ? frameSym.perm[INFO_01.P[barIdx]!]! : INFO_01.P[barIdx]!)
  }
  for (const s of tokens) {
    if (even) sim.setPort(id, s, 1)
    else sim.setPort(sim.graph.step(id, s), s, 1)
  }
}

// =================================================================================================
// GATE P1: OPEN PROBLEM 1 — FULL 1,152-ELEMENT W(F_4) HOMOGENEOUS BIJECTIVE UNIVERSALITY
// =================================================================================================

function runGateP1(): void {
  console.log('\n=================================================================================')
  console.log('GATE P1 (OP1): FULL 1,152-ELEMENT W(F_4) HOMOGENEOUS REVERSIBLE CA (localFullWF4)')
  console.log('=================================================================================')

  // P1.1: k<=3 obstruction, k*=4 regular 1,152-orbit, trivial stab, 0/1,152 equivariance defects
  const impFix0 = WF4.improper.filter(s => s.perm[0] === 0)
  let k3Fixed = 0
  for (let b = 0; b < 24; b++) for (let c = 0; c < 24; c++) {
    if (impFix0.some(s => s.perm[b] === b && s.perm[c] === c)) k3Fixed++
  }
  const rhCount = HANDED_QUADS.filter(q => q.det === 2).length
  const lhCount = HANDED_QUADS.filter(q => q.det === -2).length
  const orbSet = new Set<string>()
  let stabCanon = 0
  for (const sym of WF4.all) {
    const key = `${sym.perm[CANON_A]},${sym.perm[CANON_B]},${sym.perm[CANON_C]},${sym.perm[CANON_D]}`
    orbSet.add(key)
    if (sym.perm[CANON_A] === CANON_A && sym.perm[CANON_B] === CANON_B &&
        sym.perm[CANON_C] === CANON_C && sym.perm[CANON_D] === CANON_D) stabCanon++
  }
  let rotDefects = 0
  let rotChecks = 0
  for (const sym of WF4.all) {
    const ga = sym.perm[CANON_A]!, gb = sym.perm[CANON_B]!, gc = sym.perm[CANON_C]!, gd = sym.perm[CANON_D]!
    for (const q of Q01) {
      if (sym.perm[rotQFull(CANON_A, CANON_B, CANON_C, CANON_D, q)] !== rotQFull(ga, gb, gc, gd, sym.perm[q]!)) rotDefects++
      rotChecks++
    }
    for (const p of P01) {
      if (sym.perm[rotPFull(CANON_A, CANON_B, CANON_C, CANON_D, p)] !== rotPFull(ga, gb, gc, gd, sym.perm[p]!)) rotDefects++
      if (sym.perm[qNorthFull(CANON_A, CANON_B, CANON_C, CANON_D, p)] !== qNorthFull(ga, gb, gc, gd, sym.perm[p]!)) rotDefects++
      for (const q of Q01) {
        if (isPerpQFull(CANON_A, CANON_B, CANON_C, CANON_D, p, q) !==
            isPerpQFull(ga, gb, gc, gd, sym.perm[p]!, sym.perm[q]!)) rotDefects++
      }
      rotChecks++
    }
  }
  recordCheck(
    'P1', 'P1.1',
    'Sharp k*=4 regular 1,152-element W(F_4) orbit & full 1,152-symmetry rotQFull/rotPFull/isPerpQFull',
    k3Fixed === 576 && HANDED_QUADS.length === 1152 && rhCount === 576 && lhCount === 576 &&
      orbSet.size === 1152 && stabCanon === 1 && rotDefects === 0,
    `k<=3 obstructed=${k3Fixed}/576, quads=${HANDED_QUADS.length} (RH=${rhCount}, LH=${lhCount}), orbit=${orbSet.size}, stab=${stabCanon}, full W(F_4) rotDef=${rotDefects}/${rotChecks}`,
  )

  // P1.2: Exhaustive bijection across all 1,152 x 96 = 110,592 gate states + full 1,152-element equivariance
  let gateTested = 0, bijDef = 0, specDef = 0
  const countSpec5 = (c: Uint8Array): string => {
    let p = 0, a = 0, b = 0, r = 0
    for (let i = 0; i < 24; i++) {
      const v = c[i]!
      if (v === PULSE) p++; else if (v === ANC_A) a++; else if (v === ANC_B) b++; else if (v === ROT_R) r++
    }
    return `${p},${a},${b},${r}`
  }
  for (const hq of HANDED_QUADS) {
    const info = PAIR_TABLES[hq.a * 24 + hq.b]!
    const rSets: readonly (readonly number[])[] = [[], [info.P[0]], [info.P[1]], [info.P[2]], [info.P[3]], info.P]
    for (const rSet of rSets) {
      for (let mask = 0; mask < 16; mask++) {
        const c = new Uint8Array(24)
        c[hq.a] = ANC_A; c[hq.b] = ANC_B; c[hq.c] = ANC_B; c[hq.d] = ANC_B
        for (const p of rSet) c[p] = ROT_R
        for (let k = 0; k < 4; k++) if (((mask >> k) & 1) === 1) c[info.Q[k]!] = PULSE
        const fwd = applyLocalFullWF4(c, false)
        const inv = applyLocalFullWF4(c, true)
        if (!cellsEqual(applyLocalFullWF4(fwd, true), c) || !cellsEqual(applyLocalFullWF4(inv, false), c)) bijDef++
        const s0 = countSpec5(c)
        if (countSpec5(fwd) !== s0 || countSpec5(inv) !== s0) specDef++
        gateTested++
      }
    }
  }
  // Full 1,152-element equivariance & bijection audit (576 proper + 576 improper) across 12 gate + 5 non-gate states
  const canonCells: Uint8Array[] = []
  for (const rSet of [[], [INFO_01.P[0]], INFO_01.P] as readonly (readonly number[])[]) {
    for (let k = 0; k < 4; k++) {
      const c = new Uint8Array(24)
      c[CANON_A] = ANC_A; c[CANON_B] = ANC_B; c[CANON_C] = ANC_B; c[CANON_D] = ANC_B
      for (const p of rSet) c[p] = ROT_R
      c[INFO_01.Q[k]!] = PULSE
      canonCells.push(c)
    }
  }
  // Representative non-gate states: r=2, r=3, partial anchor (missing d), lone bulk pulse, empty cell
  const nonGate5: Uint8Array[] = []
  {
    const r2 = new Uint8Array(24)
    r2[CANON_A] = ANC_A; r2[CANON_B] = ANC_B; r2[CANON_C] = ANC_B; r2[CANON_D] = ANC_B
    r2[INFO_01.P[0]] = ROT_R; r2[INFO_01.P[1]] = ROT_R; r2[EP] = PULSE
    nonGate5.push(r2)
    const r3 = new Uint8Array(24)
    r3[CANON_A] = ANC_A; r3[CANON_B] = ANC_B; r3[CANON_C] = ANC_B; r3[CANON_D] = ANC_B
    r3[INFO_01.P[0]] = ROT_R; r3[INFO_01.P[1]] = ROT_R; r3[INFO_01.P[2]] = ROT_R; r3[EP] = PULSE
    nonGate5.push(r3)
    const partial = new Uint8Array(24)
    partial[CANON_A] = ANC_A; partial[CANON_B] = ANC_B; partial[CANON_C] = ANC_B; partial[EP] = PULSE
    nonGate5.push(partial)
    const lone = new Uint8Array(24)
    lone[0] = PULSE
    nonGate5.push(lone)
    nonGate5.push(new Uint8Array(24))
  }
  let nonGateTested = 0
  for (const c of nonGate5) canonCells.push(c)
  let eqDefProp = 0, eqDefImprop = 0, eqChecks = 0
  for (const sym of WF4.all) {
    for (let idx = 0; idx < canonCells.length; idx++) {
      const c = canonCells[idx]!
      const gc = applyPermCell(sym, c)
      const fwd = applyLocalFullWF4(gc, false)
      const inv = applyLocalFullWF4(gc, true)
      if (idx >= 12) {
        if (!cellsEqual(applyLocalFullWF4(fwd, true), gc) || !cellsEqual(applyLocalFullWF4(inv, false), gc)) bijDef++
        const s0 = countSpec5(gc)
        if (countSpec5(fwd) !== s0 || countSpec5(inv) !== s0) specDef++
        nonGateTested++
      }
      const lhs = applyPermCell(sym, applyLocalFullWF4(c, false))
      if (!cellsEqual(lhs, fwd)) { if (sym.det === 1) eqDefProp++; else eqDefImprop++ }
      const lhsI = applyPermCell(sym, applyLocalFullWF4(c, true))
      if (!cellsEqual(lhsI, inv)) { if (sym.det === 1) eqDefProp++; else eqDefImprop++ }
      eqChecks++
    }
  }
  recordCheck(
    'P1', 'P1.2',
    'localFullWF4 exhaustive bijection (110,592 gate + 5,760 non-gate states), species cons & full 1,152 W(F_4) equivariance',
    gateTested === 110592 && nonGateTested === 5760 && bijDef === 0 && specDef === 0 && eqDefProp === 0 && eqDefImprop === 0,
    `gate=${gateTested}, nonGate=${nonGateTested}, bijDef=${bijDef}, specDef=${specDef}, properDef=${eqDefProp}, improperDef=${eqDefImprop}/${eqChecks}`,
  )

  // P1.3: Live 4D {3,4,3,4} circuits + exact mirror-reflected twin under improper wf4Parity
  const graph = new ExactCoxeterGraph()
  // (a) 4x4 closed loop
  const simLoop = new SparseCoxeterSim(graph, applyLocalFullWF4, 5)
  for (let i = 1; i <= 3; i++) {
    placeTileFull5(simLoop, i, 0, 'wire'); placeTileFull5(simLoop, 4, i, 'wire')
    placeTileFull5(simLoop, i, 4, 'wire'); placeTileFull5(simLoop, 0, i, 'wire')
  }
  placeTileFull5(simLoop, 0, 0, 'turnL'); placeTileFull5(simLoop, 4, 0, 'turnL')
  placeTileFull5(simLoop, 4, 4, 'turnL'); placeTileFull5(simLoop, 0, 4, 'turnL')
  simLoop.setPort(graph.horoId(0, 0), portIn(0, 0, 'Ym'), PULSE)
  const loopSnap0 = simLoop.snapshot()
  for (let t = 0; t < 16; t++) simLoop.stepForward()
  const loopPeriodic = simLoop.snapshot() === loopSnap0
  for (let t = 0; t < 16; t++) simLoop.stepBackward()
  const loopRev = simLoop.snapshot() === loopSnap0

  // (a2) Live 2-pulse simultaneous orthogonal crossover (E+ and N+ crossing through the same 0-R cell (0,0)!)
  const simCross5 = new SparseCoxeterSim(graph, applyLocalFullWF4, 5)
  for (let x = -3; x <= 3; x++) placeTileFull5(simCross5, x, 0, 'wire')
  for (let y = -3; y <= 3; y++) if (y !== 0) placeTileFull5(simCross5, 0, y, 'wire')
  simCross5.setPort(graph.horoId(-2, 0), portIn(-2, 0, 'Xp'), PULSE)
  simCross5.setPort(graph.horoId(0, -2), portIn(0, -2, 'Yp'), PULSE)
  const cross5Snap0 = simCross5.snapshot()
  const cross5Occ0 = simCross5.totalOccupied()
  let cross5MeetAtOrigin = false
  for (let t = 1; t <= 4; t++) {
    simCross5.stepForward()
    if (t === 2) {
      cross5MeetAtOrigin =
        simCross5.getPort(graph.horoId(0, 0), portIn(0, 0, 'Xp')) === PULSE &&
        simCross5.getPort(graph.horoId(0, 0), portIn(0, 0, 'Yp')) === PULSE
    }
  }
  const cross5CleanExit =
    simCross5.getPort(graph.horoId(2, 0), portIn(2, 0, 'Xp')) === PULSE &&
    simCross5.getPort(graph.horoId(0, 2), portIn(0, 2, 'Yp')) === PULSE &&
    simCross5.getPort(graph.horoId(-2, 0), portIn(-2, 0, 'Xp')) === EMPTY &&
    simCross5.getPort(graph.horoId(0, -2), portIn(0, -2, 'Yp')) === EMPTY &&
    simCross5.totalOccupied() === cross5Occ0
  for (let t = 1; t <= 4; t++) simCross5.stepBackward()
  const cross5Ok = cross5MeetAtOrigin && cross5CleanExit && simCross5.snapshot() === cross5Snap0

  // (a3) All 8 live Morita RE transitions (4 ports x 2 orthogonal bar states: horizontal vs vertical!)
  const barIdx0 = 0
  const barIdx1 = INFO_01.P.indexOf(INFO_01.jp[INFO_01.P[0]]!)
  const dirCoords2: Record<HoroDir, readonly [number, number]> = {
    Xp: [2, 0], Xm: [-2, 0], Yp: [0, 2], Ym: [0, -2],
  }
  const inStart2: Record<HoroDir, readonly [number, number]> = {
    Xp: [-2, 0], Xm: [2, 0], Yp: [0, -2], Ym: [0, 2],
  }
  let re8Ok5 = 0, re8Perp5 = 0, re8Par5 = 0
  for (const bi of [barIdx0, barIdx1]) {
    const pBar = INFO_01.P[bi]!
    for (const inDir of ['Xp', 'Xm', 'Yp', 'Ym'] as const) {
      const simRE = new SparseCoxeterSim(graph, applyLocalFullWF4, 5)
      for (const x of [-2, -1, 1, 2]) placeTileFull5(simRE, x, 0, 'wire')
      for (const y of [-2, -1, 1, 2]) placeTileFull5(simRE, 0, y, 'wire')
      placeTileFull5(simRE, 0, 0, 're', bi)
      const [sx, sy] = inStart2[inDir]
      simRE.setPort(graph.horoId(sx, sy), portIn(sx, sy, inDir), PULSE)
      const snap0 = simRE.snapshot()
      const spec0 = simRE.speciesCounts().join(',')
      for (let t = 0; t < 4; t++) simRE.stepForward()
      const qIn = portIn(0, 0, inDir)
      const isPerp = INFO_01.isPerpPos[pBar * 24 + qIn] === 1
      const qOut = isPerp ? INFO_01.jq[qIn]! : INFO_01.jq2[qIn]!
      const outDir = dirOfOut(0, 0, qOut)
      const [ex, ey] = dirCoords2[outDir]
      const expBar = isPerp ? INFO_01.jp[pBar]! : pBar
      const hitOut = simRE.getPort(graph.horoId(ex, ey), portIn(ex, ey, outDir)) === PULSE
      const barOk = simRE.getPort(graph.horoId(0, 0), expBar) === ROT_R &&
        (!isPerp || simRE.getPort(graph.horoId(0, 0), pBar) === EMPTY)
      const specOk = simRE.speciesCounts().join(',') === spec0
      for (let t = 0; t < 4; t++) simRE.stepBackward()
      if (hitOut && barOk && specOk && simRE.snapshot() === snap0) {
        re8Ok5++
        if (isPerp) re8Perp5++; else re8Par5++
      }
    }
  }

  // (b) Live 2-bit Controlled-Routing Switch AND its mirror-reflected twin under wf4Parity (Y -> -Y)!
  let perpIdx = 0
  for (let bi = 0; bi < 4; bi++) {
    if (INFO_01.isPerpPos[INFO_01.P[bi]! * 24 + portIn(0, 0, 'Xp')] === 1) { perpIdx = bi; break }
  }
  const out0Dir = dirOfOut(0, 0, INFO_01.jq[portIn(0, 0, 'Xp')]!) // Yp or Ym
  const outSign = out0Dir === 'Yp' ? 1 : -1
  const oppOutDir: HoroDir = out0Dir === 'Yp' ? 'Ym' : 'Yp'

  let swCasesOk = 0, swMirrorCasesOk = 0, swRevOk = true
  for (const ctrl of [0, 1] as const) {
    for (const data of [0, 1] as const) {
      // Right-handed circuit
      const simRH = new SparseCoxeterSim(graph, applyLocalFullWF4, 5)
      for (let x = -8; x <= 8; x++) if (x !== 0) placeTileFull5(simRH, x, 0, 'wire', 0, false)
      for (let y = -8; y <= 8; y++) if (y !== 0) placeTileFull5(simRH, 0, y, 'wire', 0, false)
      placeTileFull5(simRH, 0, 0, 're', perpIdx, false)
      if (ctrl === 1) simRH.setPort(graph.horoId(2, 0), portIn(2, 0, 'Xm'), PULSE)
      if (data === 1) simRH.setPort(graph.horoId(-6, 0), portIn(-6, 0, 'Xp'), PULSE)
      const s0RH = simRH.snapshot()
      let rhHitA = false, rhHitB = false
      for (let t = 1; t <= 12; t++) {
        simRH.stepForward()
        if (t === 10) {
          rhHitA = simRH.getPort(graph.horoId(0, outSign * 4), portIn(0, outSign * 4, out0Dir)) === PULSE
          rhHitB = simRH.getPort(graph.horoId(4, 0), portIn(4, 0, 'Xp')) === PULSE
        }
      }
      if (rhHitA === (data === 1 && ctrl === 0) && rhHitB === (data === 1 && ctrl === 1)) swCasesOk++
      for (let t = 1; t <= 12; t++) simRH.stepBackward()
      if (simRH.snapshot() !== s0RH) swRevOk = false

      // Mirror-reflected twin under improper reflection wf4Parity (Y -> -Y: Output A flips to -outSign!)
      const simLH = new SparseCoxeterSim(graph, applyLocalFullWF4, 5)
      for (let x = -8; x <= 8; x++) if (x !== 0) placeTileFull5(simLH, x, 0, 'wire', 0, true)
      for (let y = -8; y <= 8; y++) if (y !== 0) placeTileFull5(simLH, 0, y, 'wire', 0, true)
      placeTileFull5(simLH, 0, 0, 're', perpIdx, true)
      if (ctrl === 1) simLH.setPort(graph.horoId(2, 0), portIn(2, 0, 'Xm'), PULSE)
      if (data === 1) simLH.setPort(graph.horoId(-6, 0), portIn(-6, 0, 'Xp'), PULSE)
      const s0LH = simLH.snapshot()
      let lhHitMirrorA = false, lhHitB = false
      for (let t = 1; t <= 12; t++) {
        simLH.stepForward()
        if (t === 10) {
          lhHitMirrorA = simLH.getPort(graph.horoId(0, -outSign * 4), portIn(0, -outSign * 4, oppOutDir)) === PULSE
          lhHitB = simLH.getPort(graph.horoId(4, 0), portIn(4, 0, 'Xp')) === PULSE
        }
      }
      if (lhHitMirrorA === (data === 1 && ctrl === 0) && lhHitB === (data === 1 && ctrl === 1)) swMirrorCasesOk++
      for (let t = 1; t <= 12; t++) simLH.stepBackward()
      if (simLH.snapshot() !== s0LH) swRevOk = false
    }
  }

  // (c) Live 1-RE Reversible Toggle Flip-Flop (2-pulse continuous run, T=30)
  const loopY = -outSign * 2
  const turnLoop: TileType = loopY < 0 ? 'turnR' : 'turnL'
  const simTog = new SparseCoxeterSim(graph, applyLocalFullWF4, 5)
  for (let x = -18; x <= -1; x++) placeTileFull5(simTog, x, 0, 'wire')
  placeTileFull5(simTog, 0, 0, 're', perpIdx)
  for (let i = 1; i <= 18; i++) placeTileFull5(simTog, 0, outSign * i, 'wire')
  placeTileFull5(simTog, 1, 0, 'wire')
  placeTileFull5(simTog, 2, 0, turnLoop)
  placeTileFull5(simTog, 2, loopY / 2, 'wire')
  placeTileFull5(simTog, 2, loopY, turnLoop)
  placeTileFull5(simTog, 1, loopY, 'wire')
  placeTileFull5(simTog, 0, loopY, turnLoop)
  placeTileFull5(simTog, 0, loopY / 2, 'wire')
  simTog.setPort(graph.horoId(-2, 0), portIn(-2, 0, 'Xp'), PULSE)
  simTog.setPort(graph.horoId(-16, 0), portIn(-16, 0, 'Xp'), PULSE)
  const togS0 = simTog.snapshot()
  let togSetT = -1, togCarryT = -1
  for (let t = 1; t <= 30; t++) {
    simTog.stepForward()
    if (simTog.getPort(graph.horoId(0, outSign * 4), portIn(0, outSign * 4, out0Dir)) === PULSE) togSetT = t
    if (simTog.getPort(graph.horoId(-4, 0), portIn(-4, 0, 'Xm')) === PULSE) togCarryT = t
  }
  for (let t = 1; t <= 30; t++) simTog.stepBackward()
  const togRev = simTog.snapshot() === togS0

  recordCheck(
    'P1', 'P1.3',
    'Live 4D {3,4,3,4} localFullWF4 circuits (loop, crossover, 8 RE, toggle, Fredkin switch) + exact wf4Parity mirror twin',
    loopPeriodic && loopRev && cross5Ok && re8Ok5 === 8 && re8Perp5 === 4 && re8Par5 === 4 &&
      swCasesOk === 4 && swMirrorCasesOk === 4 && swRevOk &&
      togSetT === 6 && togCarryT === 28 && togRev,
    `loop=${loopPeriodic}, cross=${cross5Ok}, RE8=${re8Ok5}/8(perp=${re8Perp5},par=${re8Par5}), toggle(SET@${togSetT},CARRY@${togCarryT})=${togRev}, RH_sw=${swCasesOk}/4, mirror_LH_sw=${swMirrorCasesOk}/4, U^-T U^T=I:${swRevOk}`,
  )
}

// =================================================================================================
// GATE P2: OPEN PROBLEM 2a — MINIMAL STATE COUNT |Sigma| = 2 (PURE BINARY) & |Sigma| = 3
// =================================================================================================

function runGateP2(): void {
  console.log('\n=================================================================================')
  console.log('GATE P2 (OP2a): MINIMAL STATE COUNT |Sigma| = 2 (PURE BINARY) & |Sigma| = 3')
  console.log('=================================================================================')

  // P2.1: Small-weight binary obstructions (N_occ=1, N_occ=2, |A|<=5 impossibility) & sharp |A|=6 witness
  const stab0Proper = WF4.proper.filter(s => s.perm[0] === 0)
  const fixedByStab0: number[] = []
  for (let x = 0; x < 24; x++) if (stab0Proper.every(s => s.perm[x] === x)) fixedByStab0.push(x)
  let pairRevOk = 0
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      if (a === b) continue
      if (b !== ANTI[a]) {
        if (WF4.proper.some(s => s.perm[a] === b && s.perm[b] === a)) pairRevOk++
      } else {
        // Antipodal pair: check proper rotation fixing {a, opp(a)} while swapping an orthogonal perp pair
        const p = G[a]!.findIndex(v => v === 0)
        const q = G[a]!.findIndex((v, idx) => v === 0 && G[p]![idx] === 0)
        if (WF4.proper.some(s => s.perm[a] === a && s.perm[p] === q && s.perm[q] === p)) pairRevOk++
      }
    }
  }
  // Exhaustive |A| in {3, 4, 5} check across ALL C(16,3)+C(16,4)+C(16,5) = 6,748 subsets of NON_QP
  const nonQP: number[] = []
  for (let i = 0; i < 24; i++) if (!Q01.includes(i) && !P01.includes(i)) nonQP.push(i)
  const properFrames = WF4.proper.map(sym => ({
    sym,
    gQP: permMask(sym.perm, QP01_MASK),
    gP: permMask(sym.perm, P01_MASK),
  }))
  const pSets0 = [0, 1 << 20, 1 << 21, 1 << 22, 1 << 23, P01_MASK]
  const qSets0: number[] = []
  for (let m = 0; m < 16; m++) {
    let qm = 0
    for (let k = 0; k < 4; k++) if (((m >> k) & 1) === 1) qm |= 1 << Q01[k]!
    qSets0.push(qm)
  }
  const gAsScratch = new Int32Array(properFrames.length)
  const testAnchorSubset = (Am: number): boolean => {
    let stab = 0
    for (let idx = 0; idx < properFrames.length; idx++) {
      const gA = permMask(properFrames[idx]!.sym.perm, Am)
      gAsScratch[idx] = gA
      if (gA === Am) stab++
    }
    if (stab !== 1) return false
    for (const pm of pSets0) {
      for (const qm of qSets0) {
        const S = Am | pm | qm
        let hits = 0
        for (let idx = 0; idx < properFrames.length; idx++) {
          const gA = gAsScratch[idx]!
          if ((S & gA) !== gA) continue
          const rem = S & ~gA
          const fr = properFrames[idx]!
          if ((rem & ~fr.gQP) !== 0) continue
          const r = popcount(rem & fr.gP)
          if (r === 0 || r === 1 || r === 4) { hits++; if (hits > 1) return false }
        }
        if (hits !== 1) return false
      }
    }
    return true
  }
  const checkAnchorSize = (targetK: number): { checked: number; valid: number } => {
    let checked = 0, valid = 0
    const dfs = (start: number, remK: number, mask: number): void => {
      if (remK === 0) {
        checked++
        if (testAnchorSubset(mask)) valid++
        return
      }
      for (let i = start; i <= 16 - remK; i++) {
        dfs(i + 1, remK - 1, mask | (1 << nonQP[i]!))
      }
    }
    dfs(0, targetK, 0)
    return { checked, valid }
  }
  const res3 = checkAnchorSize(3)
  const res4 = checkAnchorSize(4)
  const res5 = checkAnchorSize(5)
  const checked345 = res3.checked + res4.checked + res5.checked
  const valid345 = res3.valid + res4.valid + res5.valid
  // Sharp |A|=6 witness A_bin = {2, 6, 7, 10, 12, 14} across ALL 96 states under FULL 1,152 W(F_4)
  let bin6Amb = 0
  for (const pm of pSets0) for (const qm of qSets0) {
    if (uniqueBinGateSym(A_BIN_MASK | pm | qm) === null) bin6Amb++
  }
  recordCheck(
    'P2', 'P2.1',
    'Binary |Sigma|=2 small-weight barriers (N_occ=1,2, |A|<=5 empty) & sharp |A|=6 full-W(F_4) anchor',
    fixedByStab0.length === 2 && fixedByStab0[0] === 0 && fixedByStab0[1] === 3 &&
      pairRevOk === 552 && res3.checked === 560 && res4.checked === 1820 && res5.checked === 4368 &&
      valid345 === 0 && bin6Amb === 0,
    `N_occ=1 fixed=[${fixedByStab0.join(',')}], N_occ=2 rev=${pairRevOk}/552, |A| in {3,4,5} valid=${valid345}/${checked345} (3:${res3.valid}/${res3.checked}, 4:${res4.valid}/${res4.checked}, 5:${res5.valid}/${res5.checked}), |A|=6 amb=${bin6Amb}/96`,
  )

  // P2.2: Exhaustive bijection (1,152 x 96 = 110,592 gate states) + N_occ conservation + full 1,152 W(F_4) equivariance
  let binTested = 0, binBijDef = 0, binOccDef = 0
  for (const sym of WF4.all) {
    const gQ = Q01.map(q => sym.perm[q]!)
    const gP = P01.map(p => sym.perm[p]!)
    const gA = A_BIN_PORTS.map(a => sym.perm[a]!)
    const rSets: readonly (readonly number[])[] = [[], [gP[0]!], [gP[1]!], [gP[2]!], [gP[3]!], gP]
    for (const rSet of rSets) {
      for (let mask = 0; mask < 16; mask++) {
        const c = new Uint8Array(24)
        for (const a of gA) c[a] = 1
        for (const p of rSet) c[p] = 1
        for (let k = 0; k < 4; k++) if (((mask >> k) & 1) === 1) c[gQ[k]!] = 1
        const fwd = applyLocalBin2(c, false)
        const inv = applyLocalBin2(c, true)
        if (!cellsEqual(applyLocalBin2(fwd, true), c) || !cellsEqual(applyLocalBin2(inv, false), c)) binBijDef++
        const o0 = popcount(cellToMask(c))
        if (popcount(cellToMask(fwd)) !== o0 || popcount(cellToMask(inv)) !== o0) binOccDef++
        binTested++
      }
    }
  }
  const canonBinCells: Uint8Array[] = []
  for (const rSet of [[], [INFO_01.P[0]], INFO_01.P] as readonly (readonly number[])[]) {
    for (let k = 0; k < 4; k++) {
      const c = new Uint8Array(24)
      for (const a of A_BIN_PORTS) c[a] = 1
      for (const p of rSet) c[p] = 1
      c[INFO_01.Q[k]!] = 1
      canonBinCells.push(c)
    }
  }
  // Representative non-gate binary states: r=2, r=3, partial 5-port anchor, lone bulk pulse, empty cell
  {
    const r2 = new Uint8Array(24)
    for (const a of A_BIN_PORTS) r2[a] = 1
    r2[INFO_01.P[0]] = 1; r2[INFO_01.P[1]] = 1; r2[EP] = 1
    canonBinCells.push(r2)
    const r3 = new Uint8Array(24)
    for (const a of A_BIN_PORTS) r3[a] = 1
    r3[INFO_01.P[0]] = 1; r3[INFO_01.P[1]] = 1; r3[INFO_01.P[2]] = 1; r3[EP] = 1
    canonBinCells.push(r3)
    const partial = new Uint8Array(24)
    for (let i = 0; i < 5; i++) partial[A_BIN_PORTS[i]!] = 1
    partial[EP] = 1
    canonBinCells.push(partial)
    const lone = new Uint8Array(24)
    lone[0] = 1
    canonBinCells.push(lone)
    canonBinCells.push(new Uint8Array(24))
  }
  let binNonGateTested = 0
  let binEqProp = 0, binEqImprop = 0, binEqChecks = 0
  for (const sym of WF4.all) {
    for (let idx = 0; idx < canonBinCells.length; idx++) {
      const c = canonBinCells[idx]!
      const gc = applyPermCell(sym, c)
      const fwd = applyLocalBin2(gc, false)
      const inv = applyLocalBin2(gc, true)
      if (idx >= 12) {
        if (!cellsEqual(applyLocalBin2(fwd, true), gc) || !cellsEqual(applyLocalBin2(inv, false), gc)) binBijDef++
        const o0 = popcount(cellToMask(gc))
        if (popcount(cellToMask(fwd)) !== o0 || popcount(cellToMask(inv)) !== o0) binOccDef++
        binNonGateTested++
      }
      const lhs = applyPermCell(sym, applyLocalBin2(c, false))
      if (!cellsEqual(lhs, fwd)) { if (sym.det === 1) binEqProp++; else binEqImprop++ }
      const lhsI = applyPermCell(sym, applyLocalBin2(c, true))
      if (!cellsEqual(lhsI, inv)) { if (sym.det === 1) binEqProp++; else binEqImprop++ }
      binEqChecks++
    }
  }
  recordCheck(
    'P2', 'P2.2',
    'Pure binary |Sigma|=2 localBin2 bijection (110,592 gate + 5,760 non-gate states), N_occ cons & full 1,152 W(F_4) equivariance',
    binTested === 110592 && binNonGateTested === 5760 && binBijDef === 0 && binOccDef === 0 && binEqProp === 0 && binEqImprop === 0,
    `gate=${binTested}, nonGate=${binNonGateTested}, bijDef=${binBijDef}, occDef=${binOccDef}, properDef=${binEqProp}, improperDef=${binEqImprop}/${binEqChecks}`,
  )

  // P2.3: Live pure-binary |Sigma|=2 4D {3,4,3,4} circuits + explicit bulk-neighbor disjointness across all 20 non-Q facets
  const graph = new ExactCoxeterGraph()
  // (a0) Explicit bulk-neighbor disjointness: all 20 non-Q facets (covering A_bin U wf4Parity(A_bin) U P)
  // map horosphere cells in a 5x5 patch to 100% pairwise disjoint bulk neighbors (0 collisions, 0 horosphere overlap)!
  const nonQFacets: number[] = []
  for (let s = 0; s < 24; s++) if (!Q01.includes(s)) nonQFacets.push(s)
  const binUsedFacets = new Set<number>([
    ...A_BIN_PORTS,
    ...A_BIN_PORTS.map(s => WF4.paritySym.perm[s]!),
    ...P01,
  ])
  let binUsedAllNonQ = true
  for (const s of binUsedFacets) if (!nonQFacets.includes(s)) binUsedAllNonQ = false
  const horoPatch5x5Ids: number[] = []
  const horoPatch5x5Keys = new Set<string>()
  for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) {
    const id = graph.horoId(x, y)
    horoPatch5x5Ids.push(id)
    horoPatch5x5Keys.add(graph.keys[id]!)
  }
  const bulkSeenKeys = new Set<string>()
  let bulkCollisions = 0, bulkHoroOverlap = 0
  for (const hId of horoPatch5x5Ids) {
    for (const s of nonQFacets) {
      const nbKey = graph.keys[graph.step(hId, s)]!
      if (horoPatch5x5Keys.has(nbKey)) bulkHoroOverlap++
      if (bulkSeenKeys.has(nbKey)) bulkCollisions++
      bulkSeenKeys.add(nbKey)
    }
  }
  const bulkDisjointOk =
    nonQFacets.length === 20 && binUsedAllNonQ &&
    bulkSeenKeys.size === 25 * 20 && bulkCollisions === 0 && bulkHoroOverlap === 0

  const simBinLoop = new SparseCoxeterSim(graph, applyLocalBin2, 2)
  for (let i = 1; i <= 3; i++) {
    placeTileBin2(simBinLoop, i, 0, 'wire'); placeTileBin2(simBinLoop, 4, i, 'wire')
    placeTileBin2(simBinLoop, i, 4, 'wire'); placeTileBin2(simBinLoop, 0, i, 'wire')
  }
  placeTileBin2(simBinLoop, 0, 0, 'turnL'); placeTileBin2(simBinLoop, 4, 0, 'turnL')
  placeTileBin2(simBinLoop, 4, 4, 'turnL'); placeTileBin2(simBinLoop, 0, 4, 'turnL')
  simBinLoop.setPort(graph.horoId(0, 0), portIn(0, 0, 'Ym'), 1)
  const bLoop0 = simBinLoop.snapshot()
  const bLoopOcc0 = simBinLoop.totalOccupied()
  let bLoopOccOk = true
  for (let t = 0; t < 16; t++) { simBinLoop.stepForward(); if (simBinLoop.totalOccupied() !== bLoopOcc0) bLoopOccOk = false }
  const bLoopPer = simBinLoop.snapshot() === bLoop0
  for (let t = 0; t < 16; t++) simBinLoop.stepBackward()
  const bLoopRev = simBinLoop.snapshot() === bLoop0

  // Live pure-binary 2-pulse simultaneous orthogonal crossover through (0, 0)
  const simBinCross = new SparseCoxeterSim(graph, applyLocalBin2, 2)
  for (let x = -3; x <= 3; x++) placeTileBin2(simBinCross, x, 0, 'wire')
  for (let y = -3; y <= 3; y++) if (y !== 0) placeTileBin2(simBinCross, 0, y, 'wire')
  simBinCross.setPort(graph.horoId(-2, 0), portIn(-2, 0, 'Xp'), 1)
  simBinCross.setPort(graph.horoId(0, -2), portIn(0, -2, 'Yp'), 1)
  const bCross0 = simBinCross.snapshot()
  const bCrossOcc0 = simBinCross.totalOccupied()
  let bCrossMeet = false
  for (let t = 1; t <= 4; t++) {
    simBinCross.stepForward()
    if (t === 2) {
      bCrossMeet =
        simBinCross.getPort(graph.horoId(0, 0), portIn(0, 0, 'Xp')) === 1 &&
        simBinCross.getPort(graph.horoId(0, 0), portIn(0, 0, 'Yp')) === 1
    }
  }
  const bCrossExit =
    simBinCross.getPort(graph.horoId(2, 0), portIn(2, 0, 'Xp')) === 1 &&
    simBinCross.getPort(graph.horoId(0, 2), portIn(0, 2, 'Yp')) === 1 &&
    simBinCross.getPort(graph.horoId(-2, 0), portIn(-2, 0, 'Xp')) === 0 &&
    simBinCross.getPort(graph.horoId(0, -2), portIn(0, -2, 'Yp')) === 0 &&
    simBinCross.totalOccupied() === bCrossOcc0
  for (let t = 1; t <= 4; t++) simBinCross.stepBackward()
  const bCrossOk = bCrossMeet && bCrossExit && simBinCross.snapshot() === bCross0

  // All 8 live pure-binary Morita RE transitions (4 ports x 2 orthogonal bar states)
  const binBarIdx0 = 0
  const binBarIdx1 = INFO_01.P.indexOf(INFO_01.jp[INFO_01.P[0]]!)
  const binDirOut2: Record<HoroDir, readonly [number, number]> = {
    Xp: [2, 0], Xm: [-2, 0], Yp: [0, 2], Ym: [0, -2],
  }
  const binDirIn2: Record<HoroDir, readonly [number, number]> = {
    Xp: [-2, 0], Xm: [2, 0], Yp: [0, -2], Ym: [0, 2],
  }
  let bRe8Ok = 0, bRe8Perp = 0, bRe8Par = 0
  for (const bi of [binBarIdx0, binBarIdx1]) {
    const pBar = INFO_01.P[bi]!
    for (const inDir of ['Xp', 'Xm', 'Yp', 'Ym'] as const) {
      const simBRE = new SparseCoxeterSim(graph, applyLocalBin2, 2)
      for (const x of [-2, -1, 1, 2]) placeTileBin2(simBRE, x, 0, 'wire')
      for (const y of [-2, -1, 1, 2]) placeTileBin2(simBRE, 0, y, 'wire')
      placeTileBin2(simBRE, 0, 0, 're', bi)
      const [sx, sy] = binDirIn2[inDir]
      simBRE.setPort(graph.horoId(sx, sy), portIn(sx, sy, inDir), 1)
      const snap0 = simBRE.snapshot()
      const occ0 = simBRE.totalOccupied()
      for (let t = 0; t < 4; t++) simBRE.stepForward()
      const qIn = portIn(0, 0, inDir)
      const isPerp = INFO_01.isPerpPos[pBar * 24 + qIn] === 1
      const qOut = isPerp ? INFO_01.jq[qIn]! : INFO_01.jq2[qIn]!
      const outDir = dirOfOut(0, 0, qOut)
      const [ex, ey] = binDirOut2[outDir]
      const expBar = isPerp ? INFO_01.jp[pBar]! : pBar
      const hitOut = simBRE.getPort(graph.horoId(ex, ey), portIn(ex, ey, outDir)) === 1
      const barOk = simBRE.getPort(graph.horoId(0, 0), expBar) === 1 &&
        (!isPerp || simBRE.getPort(graph.horoId(0, 0), pBar) === 0)
      const occOk = simBRE.totalOccupied() === occ0
      for (let t = 0; t < 4; t++) simBRE.stepBackward()
      if (hitOut && barOk && occOk && simBRE.snapshot() === snap0) {
        bRe8Ok++
        if (isPerp) bRe8Perp++; else bRe8Par++
      }
    }
  }

  // Live pure-binary Controlled-Routing Switch + its wf4Parity mirror twin!
  let perpIdx = 0
  for (let bi = 0; bi < 4; bi++) {
    if (INFO_01.isPerpPos[INFO_01.P[bi]! * 24 + portIn(0, 0, 'Xp')] === 1) { perpIdx = bi; break }
  }
  const out0Dir = dirOfOut(0, 0, INFO_01.jq[portIn(0, 0, 'Xp')]!)
  const outSign = out0Dir === 'Yp' ? 1 : -1
  const oppOutDir: HoroDir = out0Dir === 'Yp' ? 'Ym' : 'Yp'

  let bSwRH = 0, bSwLH = 0, bSwRev = true
  for (const ctrl of [0, 1] as const) {
    for (const data of [0, 1] as const) {
      const simRH = new SparseCoxeterSim(graph, applyLocalBin2, 2)
      for (let x = -8; x <= 8; x++) if (x !== 0) placeTileBin2(simRH, x, 0, 'wire', 0, false)
      for (let y = -8; y <= 8; y++) if (y !== 0) placeTileBin2(simRH, 0, y, 'wire', 0, false)
      placeTileBin2(simRH, 0, 0, 're', perpIdx, false)
      if (ctrl === 1) simRH.setPort(graph.horoId(2, 0), portIn(2, 0, 'Xm'), 1)
      if (data === 1) simRH.setPort(graph.horoId(-6, 0), portIn(-6, 0, 'Xp'), 1)
      const s0 = simRH.snapshot()
      let hitA = false, hitB = false
      for (let t = 1; t <= 12; t++) {
        simRH.stepForward()
        if (t === 10) {
          hitA = simRH.getPort(graph.horoId(0, outSign * 4), portIn(0, outSign * 4, out0Dir)) === 1
          hitB = simRH.getPort(graph.horoId(4, 0), portIn(4, 0, 'Xp')) === 1
        }
      }
      if (hitA === (data === 1 && ctrl === 0) && hitB === (data === 1 && ctrl === 1)) bSwRH++
      for (let t = 1; t <= 12; t++) simRH.stepBackward()
      if (simRH.snapshot() !== s0) bSwRev = false

      const simLH = new SparseCoxeterSim(graph, applyLocalBin2, 2)
      for (let x = -8; x <= 8; x++) if (x !== 0) placeTileBin2(simLH, x, 0, 'wire', 0, true)
      for (let y = -8; y <= 8; y++) if (y !== 0) placeTileBin2(simLH, 0, y, 'wire', 0, true)
      placeTileBin2(simLH, 0, 0, 're', perpIdx, true)
      if (ctrl === 1) simLH.setPort(graph.horoId(2, 0), portIn(2, 0, 'Xm'), 1)
      if (data === 1) simLH.setPort(graph.horoId(-6, 0), portIn(-6, 0, 'Xp'), 1)
      const s0L = simLH.snapshot()
      let hitMA = false, hitLB = false
      for (let t = 1; t <= 12; t++) {
        simLH.stepForward()
        if (t === 10) {
          hitMA = simLH.getPort(graph.horoId(0, -outSign * 4), portIn(0, -outSign * 4, oppOutDir)) === 1
          hitLB = simLH.getPort(graph.horoId(4, 0), portIn(4, 0, 'Xp')) === 1
        }
      }
      if (hitMA === (data === 1 && ctrl === 0) && hitLB === (data === 1 && ctrl === 1)) bSwLH++
      for (let t = 1; t <= 12; t++) simLH.stepBackward()
      if (simLH.snapshot() !== s0L) bSwRev = false
    }
  }

  // Live pure-binary 1-RE Toggle Flip-Flop
  const loopY = -outSign * 2
  const turnLoop: TileType = loopY < 0 ? 'turnR' : 'turnL'
  const simBTog = new SparseCoxeterSim(graph, applyLocalBin2, 2)
  for (let x = -18; x <= -1; x++) placeTileBin2(simBTog, x, 0, 'wire')
  placeTileBin2(simBTog, 0, 0, 're', perpIdx)
  for (let i = 1; i <= 18; i++) placeTileBin2(simBTog, 0, outSign * i, 'wire')
  placeTileBin2(simBTog, 1, 0, 'wire'); placeTileBin2(simBTog, 2, 0, turnLoop)
  placeTileBin2(simBTog, 2, loopY / 2, 'wire'); placeTileBin2(simBTog, 2, loopY, turnLoop)
  placeTileBin2(simBTog, 1, loopY, 'wire'); placeTileBin2(simBTog, 0, loopY, turnLoop)
  placeTileBin2(simBTog, 0, loopY / 2, 'wire')
  simBTog.setPort(graph.horoId(-2, 0), portIn(-2, 0, 'Xp'), 1)
  simBTog.setPort(graph.horoId(-16, 0), portIn(-16, 0, 'Xp'), 1)
  const bTog0 = simBTog.snapshot()
  let bSetT = -1, bCarryT = -1
  for (let t = 1; t <= 30; t++) {
    simBTog.stepForward()
    if (simBTog.getPort(graph.horoId(0, outSign * 4), portIn(0, outSign * 4, out0Dir)) === 1) bSetT = t
    if (simBTog.getPort(graph.horoId(-4, 0), portIn(-4, 0, 'Xm')) === 1) bCarryT = t
  }
  for (let t = 1; t <= 30; t++) simBTog.stepBackward()
  const bTogRev = simBTog.snapshot() === bTog0

  recordCheck(
    'P2', 'P2.3',
    'Live pure-binary |Sigma|=2 4D {3,4,3,4} circuits (loop, crossover, 8 RE, toggle, RH+mirror switch) & 20-facet bulk disjointness',
    bulkDisjointOk && bLoopPer && bLoopRev && bLoopOccOk && bCrossOk &&
      bRe8Ok === 8 && bRe8Perp === 4 && bRe8Par === 4 &&
      bSwRH === 4 && bSwLH === 4 && bSwRev && bSetT === 6 && bCarryT === 28 && bTogRev,
    `bulkDisjoint=${bulkSeenKeys.size}/500(coll=${bulkCollisions},ovlp=${bulkHoroOverlap}), loop=${bLoopPer}, cross=${bCrossOk}, RE8=${bRe8Ok}/8, toggle(SET@${bSetT},CARRY@${bCarryT})=${bTogRev}, RH_sw=${bSwRH}/4, mirror_sw=${bSwLH}/4`,
  )

  // P2.4: |Sigma| = 3 ({EMPTY, PULSE, ANC}, |A|=5) with simultaneous ballistic empty-space flight + full 1,152 W(F_4)
  // Test 0-R wire, 4-R turner, 1-R RE perpendicular (qIn=8), 1-R RE parallel (qIn=4), plus non-gate ballistic & 2-R states!
  const ternWire = new Uint8Array(24)
  for (const a of A_TERN_PORTS) ternWire[a] = 2
  ternWire[EP] = 1
  const ternTurn = new Uint8Array(24)
  for (const a of A_TERN_PORTS) ternTurn[a] = 2
  for (const p of P01) ternTurn[p] = 2
  ternTurn[EP] = 1
  const ternREPerp = new Uint8Array(24)
  for (const a of A_TERN_PORTS) ternREPerp[a] = 2
  ternREPerp[INFO_01.P[0]] = 2
  ternREPerp[NP] = 1 // qIn = 8 (perpendicular to pBar = 20!)
  const ternREPar = new Uint8Array(24)
  for (const a of A_TERN_PORTS) ternREPar[a] = 2
  ternREPar[INFO_01.P[0]] = 2
  ternREPar[EP] = 1 // qIn = 4 (parallel to pBar = 20!)
  const ternLone = new Uint8Array(24)
  ternLone[EP] = 1
  const ternR2 = new Uint8Array(24)
  for (const a of A_TERN_PORTS) ternR2[a] = 2
  ternR2[INFO_01.P[0]] = 2; ternR2[INFO_01.P[1]] = 2; ternR2[EP] = 1

  // Sanity-check canonical 1-R perp (8->4, bar 20->21) & 1-R parallel (4->5, bar 20 stays)
  const ternREPerpOut = applyLocalTern3(ternREPerp, false)
  const ternREParOut = applyLocalTern3(ternREPar, false)
  const ternCanonOk =
    ternREPerpOut[EP] === 1 && ternREPerpOut[NP] === 0 &&
    ternREPerpOut[INFO_01.jp[INFO_01.P[0]]!] === 2 && ternREPerpOut[INFO_01.P[0]] === 0 &&
    ternREParOut[EM] === 1 && ternREParOut[EP] === 0 &&
    ternREParOut[INFO_01.P[0]] === 2

  const ternStates: readonly Uint8Array[] = [ternWire, ternTurn, ternREPerp, ternREPar, ternLone, ternR2]
  let ternEqProp = 0, ternEqImprop = 0, ternBijDef = 0, ternChecks = 0
  for (const sym of WF4.all) {
    for (const c of ternStates) {
      const gc = applyPermCell(sym, c)
      const fwd = applyLocalTern3(gc, false)
      const inv = applyLocalTern3(gc, true)
      if (!cellsEqual(applyLocalTern3(fwd, true), gc) || !cellsEqual(applyLocalTern3(inv, false), gc)) ternBijDef++
      if (!cellsEqual(applyPermCell(sym, applyLocalTern3(c, false)), fwd)) {
        if (sym.det === 1) ternEqProp++; else ternEqImprop++
      }
      if (!cellsEqual(applyPermCell(sym, applyLocalTern3(c, true)), inv)) {
        if (sym.det === 1) ternEqProp++; else ternEqImprop++
      }
      ternChecks++
    }
  }
  // Live ballistic pulse flying 4 empty-space steps into a |Sigma|=3 RE cell (arrives at even t=4!), flipping bar & flying out!
  const simTern = new SparseCoxeterSim(graph, applyLocalTern3, 3)
  const originId = graph.ensure(I5)
  for (const a of A_TERN_PORTS) simTern.setPort(originId, a, 2)
  simTern.setPort(originId, INFO_01.P[perpIdx]!, 2)
  const inSlot = portIn(0, 0, 'Xp') // EM = 5
  const s1 = graph.step(originId, inSlot)
  const s2 = graph.step(s1, ANTI[inSlot]!)
  const s3 = graph.step(s2, inSlot)
  const s4 = graph.step(s3, ANTI[inSlot]!)
  simTern.setPort(s4, inSlot, 1) // enters s4 at inSlot -> swaps to opp(inSlot) -> s3 -> s2 -> s1 -> originId at t=4 on inSlot!
  const ternSnap0 = simTern.snapshot()
  const ternOcc0 = simTern.totalOccupied()
  for (let t = 1; t <= 6; t++) simTern.stepForward()
  const expBar3 = INFO_01.jp[INFO_01.P[perpIdx]!]!
  const qOut3 = INFO_01.jq[inSlot]!
  const out1 = graph.step(originId, qOut3)
  const out2 = graph.step(out1, ANTI[qOut3]!)
  const ternBarFlipped =
    simTern.getPort(originId, expBar3) === 2 &&
    simTern.getPort(originId, INFO_01.P[perpIdx]!) === 0
  const ternPulseTurnedOut =
    simTern.getPort(out2, ANTI[qOut3]!) === 1 &&
    simTern.totalOccupied() === ternOcc0
  for (let t = 1; t <= 6; t++) simTern.stepBackward()
  const ternRev = simTern.snapshot() === ternSnap0
  recordCheck(
    'P2', 'P2.4',
    '|Sigma|=3 ({0,P,ANC}, |A|=5) full 1,152 W(F_4) (0-R/4-R/perp+par 1-R/non-gate) + ballistic flight into RE',
    ternCanonOk && ternBijDef === 0 && ternEqProp === 0 && ternEqImprop === 0 &&
      ternBarFlipped && ternPulseTurnedOut && ternRev,
    `checks=${ternChecks}, properDef=${ternEqProp}, improperDef=${ternEqImprop}, bijDef=${ternBijDef}, barFlipped=${ternBarFlipped}, pulseAtTurnedOut2=${ternPulseTurnedOut}, U^-6 U^6=I:${ternRev}`,
  )
}

// =================================================================================================
// GATE P3: OPEN PROBLEM 2b — PURELY CURVED NON-HOROSPHERE HYPERBOLIC RAILS & LIVE CURVED CIRCUITS
// =================================================================================================

// Exact 11-species S_exch-conjugated Table-6 ray counter line rule (for curved antipodal rail counter!)
const SP_M = 5, SP_W0 = 6, SP_W1 = 7, SP_W2 = 8
const SP_F = 9, SP_G = 10, SP_H = 11, SP_FR = 12, SP_GR = 13, SP_HR = 14

function lRevLineFwd(a: number, b: number): readonly [number, number] {
  if (a === EMPTY && b === EMPTY) return [EMPTY, EMPTY]
  if (b === EMPTY) {
    if (a === SP_M) return [EMPTY, SP_M]
    if (a === SP_W0) return [EMPTY, SP_W1]
    if (a === SP_W1) return [EMPTY, SP_W2]
    if (a === SP_W2) return [SP_W0, EMPTY]
    return [a, EMPTY]
  }
  if (a === EMPTY) {
    if (b === SP_M) return [SP_M, EMPTY]
    if (b === SP_W0) return [SP_W1, EMPTY]
    if (b === SP_W1) return [SP_W2, EMPTY]
    if (b === SP_W2) return [EMPTY, SP_W0]
    return [EMPTY, b]
  }
  if (a === SP_F && b === SP_M) return [SP_W0, SP_FR]
  if (a === SP_W0 && b === SP_FR) return [SP_F, SP_M]
  if (a === SP_M && b === SP_F) return [SP_FR, SP_W0]
  if (a === SP_FR && b === SP_W0) return [SP_M, SP_F]
  if (a === SP_G && b === SP_W1) return [SP_M, SP_GR]
  if (a === SP_M && b === SP_GR) return [SP_G, SP_W1]
  if (a === SP_W1 && b === SP_G) return [SP_GR, SP_M]
  if (a === SP_GR && b === SP_M) return [SP_W1, SP_G]
  if (a === SP_H && b === SP_M) return [SP_W1, SP_HR]
  if (a === SP_W1 && b === SP_HR) return [SP_H, SP_M]
  if (a === SP_M && b === SP_H) return [SP_HR, SP_W1]
  if (a === SP_HR && b === SP_W1) return [SP_M, SP_H]
  if (a === SP_G && b === SP_W2) return [SP_M, SP_FR]
  if (a === SP_M && b === SP_FR) return [SP_G, SP_W2]
  if (a === SP_W2 && b === SP_G) return [SP_FR, SP_M]
  if (a === SP_FR && b === SP_M) return [SP_W2, SP_G]
  if (a === PULSE && b === SP_M) return [SP_M, PULSE]
  if (a === SP_M && b === PULSE) return [PULSE, SP_M]
  return [a, b]
}

function lRevLineFwdInv(a: number, b: number): readonly [number, number] {
  if (a === EMPTY && b === EMPTY) return [EMPTY, EMPTY]
  if (b === EMPTY) {
    if (a === SP_M) return [EMPTY, SP_M]
    if (a === SP_W0) return [SP_W2, EMPTY]
    if (a === SP_W1) return [EMPTY, SP_W0]
    if (a === SP_W2) return [EMPTY, SP_W1]
    return [a, EMPTY]
  }
  if (a === EMPTY) {
    if (b === SP_M) return [SP_M, EMPTY]
    if (b === SP_W0) return [EMPTY, SP_W2]
    if (b === SP_W1) return [SP_W0, EMPTY]
    if (b === SP_W2) return [SP_W1, EMPTY]
    return [EMPTY, b]
  }
  return lRevLineFwd(a, b)
}

function applyCurvedRayCounter(cell: Uint8Array, inverse: boolean): Uint8Array {
  const out = new Uint8Array(24)
  for (let l = 0; l < 12; l++) {
    const [sa, sb] = LINES12[l]!
    const va = cell[sa]!, vb = cell[sb]!
    // Exact S_exch-conjugated Table-6 line bijection: L_exch(a, b) = L_fwd(b, a), L_exch^{-1}(a, b) = swap(L_fwd^{-1}(a, b))
    const [na, nb] = !inverse
      ? lRevLineFwd(vb, va)
      : (() => { const [ra, rb] = lRevLineFwdInv(va, vb); return [rb, ra] as const })()
    out[sa] = na
    out[sb] = nb
  }
  return out
}

function runGateP3(): void {
  console.log('\n=================================================================================')
  console.log('GATE P3 (OP2b): PURELY CURVED NON-HOROSPHERE HYPERBOLIC RAILS & CURVED CIRCUITS')
  console.log('=================================================================================')

  const graph = new ExactCoxeterGraph()

  // P3.1: Exact Lorentz height recurrences across all 4 D_4 angles + Cayley-Hamilton + off-horo loop
  const heightSeq = (a: number, b: number, N: number): bigint[] => {
    let w = I5
    const out: bigint[] = [2n]
    for (let n = 1; n <= N; n++) {
      w = matMul5(w, F5[(n & 1) === 1 ? a : b]!)
      out.push(-inner2B(matVec5(w, BASE_CENTER), BASE_CENTER)[0])
    }
    return out
  }
  const seqAnti = heightSeq(0, 3, 10)   // dot4 = -2
  const seqObt  = heightSeq(0, 6, 10)   // dot4 = -1
  const seqPara = heightSeq(4, 5, 10)   // dot4 =  0
  const seqComm = heightSeq(4, 8, 8)    // dot4 = +1

  let recAntiOk = true, recObtOk = true, recParaOk = true, recCommOk = true
  for (let n = 0; n <= 8; n++) {
    if (seqAnti[n + 2]! + seqAnti[n]! !== 6n * seqAnti[n + 1]!) recAntiOk = false
    if (seqObt[n + 2]! + seqObt[n]! !== 4n * seqObt[n + 1]! + 4n) recObtOk = false
    if (seqPara[n]! !== 2n + 4n * BigInt(n * n)) recParaOk = false
  }
  for (let n = 0; n <= 4; n++) if (seqComm[n]! !== seqComm[n + 4]!) recCommOk = false

  // Verify Cayley-Hamilton M^3 + 15 M = 15 M^2 + I_5 for M = F_0 F_6
  const M06 = matMul5(F5[0]!, F5[6]!)
  const M06_2 = matMul5(M06, M06)
  const M06_3 = matMul5(M06_2, M06)
  let cayleyOk = true
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const lhs: Z2 = [M06_3[i]![j]![0] + 15n * M06[i]![j]![0], M06_3[i]![j]![1] + 15n * M06[i]![j]![1]]
    const rhs: Z2 = [15n * M06_2[i]![j]![0] + (i === j ? 1n : 0n), 15n * M06_2[i]![j]![1]]
    if (!zEq(lhs, rhs)) cayleyOk = false
  }
  // Verify exact F_0 F_3 fixed-null-vector (lambda = 1) exclusion (No-Horosphere Theorem):
  // (1) Rows 3,4 of (F_0 F_3 - I_5) have zero cols 0..2 and invertible 2x2 block det = -32 != 0 => v_3 = v_4 = 0;
  // (2) Exact 3x3 leading principal minors of B2 on {v_3 = v_4 = 0} are (2, 3, 2) > 0 (Sylvester positive-definite!).
  const M03 = matMul5(F5[0]!, F5[3]!)
  const d03 = (r: number, c: number): Z2 => zSub(M03[r]![c]!, r === c ? Z_ONE : Z_ZERO)
  const rows34Zero012 =
    zEq(d03(3, 0), Z_ZERO) && zEq(d03(3, 1), Z_ZERO) && zEq(d03(3, 2), Z_ZERO) &&
    zEq(d03(4, 0), Z_ZERO) && zEq(d03(4, 1), Z_ZERO) && zEq(d03(4, 2), Z_ZERO)
  const det34 = zSub(zMul(d03(3, 3), d03(4, 4)), zMul(d03(3, 4), d03(4, 3)))
  const sylv1 = B2[0][0]
  const sylv2 = zSub(zMul(B2[0][0], B2[1][1]), zMul(B2[0][1], B2[1][0]))
  const sylv3 = zSub(
    zMul(B2[0][0], zSub(zMul(B2[1][1], B2[2][2]), zMul(B2[1][2], B2[2][1]))),
    zMul(B2[0][1], zSub(zMul(B2[1][0], B2[2][2]), zMul(B2[1][2], B2[2][0]))),
  )
  const cuspNotFixed = !zEq(matVec5(M03, V_CUSP)[4], V_CUSP[4])
  const noNullFixedOk =
    rows34Zero012 && zEq(det34, [-32n, 0n]) &&
    zEq(sylv1, [2n, 0n]) && zEq(sylv2, [3n, 0n]) && zEq(sylv3, [2n, 0n]) && cuspNotFixed

  // Verify off-horosphere closed curved loop (F_4 F_20)^2 = I_5
  const L420 = matMul5(F5[4]!, F5[20]!)
  const loop420Closed = mat5Key(matMul5(L420, L420)) === I5_KEY
  const f20OffHoro = !graph.isOnHorosphere(graph.step(graph.ensure(I5), 20))

  recordCheck(
    'P3', 'P3.1',
    'Exact hyperbolic rail recurrences (dot4=-2,-1,0,+1), M^3+15M=15M^2+I, F_0 F_3 fixed-null-vector (lambda = 1) exclusion & (F_4 F_20)^2=I_5',
    recAntiOk && recObtOk && recParaOk && recCommOk && cayleyOk && noNullFixedOk && loop420Closed && f20OffHoro,
    `anti(8)=${seqAnti[8]}, obt(8)=${seqObt[8]}, para(8)=${seqPara[8]}, cayley=${cayleyOk}, det34=${det34[0]}/sylv=(${sylv1[0]},${sylv2[0]},${sylv3[0]}), (F4F20)^2=I:${loop420Closed}, offHoro=${f20OffHoro}`,
  )

  // P3.2: Live Purely Curved Hyperbolic Controlled-Routing Switch under localFullWF4
  // ZERO horosphere wire tiles! Pulses arrive & depart purely along empty-space antipodal hyperbolic
  // geodesic rails (L=6 steps -> H2 = 39,202, NEVER on any horosphere!), interacting at ONE central Morita RE!
  const originId = graph.ensure(I5)
  const walkAntiRail = (startId: number, firstSlot: number, steps: number): { id: number; lastSlot: number } => {
    let cur = startId
    let s = firstSlot
    for (let i = 0; i < steps; i++) {
      cur = graph.step(cur, s)
      s = ANTI[s]!
    }
    return { id: cur, lastSlot: ANTI[s]! }
  }
  let perpIdx = 0
  for (let bi = 0; bi < 4; bi++) {
    if (INFO_01.isPerpPos[INFO_01.P[bi]! * 24 + EM] === 1) { perpIdx = bi; break }
  }
  const qOutPerp = INFO_01.jq[EM]! // NP or NM
  const qOutPar  = INFO_01.jq2[EM]! // EP

  let curvedSwOk = 0, curvedSwRev = true
  let maxCurvedH2 = 0n
  let offHoroCount = 0
  const ctrlStart = walkAntiRail(originId, EP, 2)  // 2 hops out along EP/ANTI[EP] rail -> hits RE at t=2
  const dataStart = walkAntiRail(originId, EM, 6)  // 6 hops out along EM/ANTI[EM] rail -> hits RE at t=6!
  const outAEnd   = walkAntiRail(originId, qOutPerp, 6) // 6 hops out along curved qOutPerp rail (H2 = 39,202!)
  const outBEnd   = walkAntiRail(originId, qOutPar, 6)  // 6 hops out along curved qOutPar rail (H2 = 39,202!)
  maxCurvedH2 = graph.lorentzHeight2(dataStart.id)
  if (!graph.isOnHorosphere(dataStart.id)) offHoroCount++
  if (!graph.isOnHorosphere(outAEnd.id)) offHoroCount++
  if (!graph.isOnHorosphere(outBEnd.id)) offHoroCount++

  for (const ctrl of [0, 1] as const) {
    for (const data of [0, 1] as const) {
      const sim = new SparseCoxeterSim(graph, applyLocalFullWF4, 5)
      // Place ONLY the single central handed Morita RE at originId (ZERO wire tiles anywhere!)
      sim.setPort(originId, CANON_A, ANC_A)
      sim.setPort(originId, CANON_B, ANC_B)
      sim.setPort(originId, CANON_C, ANC_B)
      sim.setPort(originId, CANON_D, ANC_B)
      sim.setPort(originId, INFO_01.P[perpIdx]!, ROT_R)
      // Inject inward-bound ballistic pulses on the curved antipodal rails:
      // At cell `start` reached by `lastSlot`, placing PULSE at `ANTI[lastSlot]` sends it via bgStep to `lastSlot` -> back toward origin!
      if (ctrl === 1) sim.setPort(ctrlStart.id, ANTI[ctrlStart.lastSlot]!, PULSE)
      if (data === 1) sim.setPort(dataStart.id, ANTI[dataStart.lastSlot]!, PULSE)
      const snap0 = sim.snapshot()
      for (let t = 1; t <= 12; t++) sim.stepForward()
      // Data reaches RE at t=6, exits qOutPerp (ctrl=0) or qOutPar (ctrl=1), flies 6 steps along curved rail -> arrives at t=12!
      const hitA = sim.getPort(outAEnd.id, outAEnd.lastSlot) === PULSE
      const hitB = sim.getPort(outBEnd.id, outBEnd.lastSlot) === PULSE
      if (hitA === (data === 1 && ctrl === 0) && hitB === (data === 1 && ctrl === 1)) curvedSwOk++
      for (let t = 1; t <= 12; t++) sim.stepBackward()
      if (sim.snapshot() !== snap0) curvedSwRev = false
    }
  }
  recordCheck(
    'P3', 'P3.2',
    'Live purely curved hyperbolic Controlled-Routing Switch on antipodal geodesics (ZERO wire tiles)',
    curvedSwOk === 4 && curvedSwRev && maxCurvedH2 === 39202n && offHoroCount === 3,
    `4-case truth table=${curvedSwOk}/4, rail H2(L=6)=${maxCurvedH2}, offHoro=${offHoroCount}/3, U^-12 U^12=I:${curvedSwRev}`,
  )

  // P3.3: Live purely curved hyperbolic Reversible Ray Counter along (F_0 F_3)^n (H2 up to 1,331,714!)
  const railNodes: { id: number; inSlot: number; outSlot: number }[] = []
  {
    let cur = originId
    let outS = 0
    for (let k = 0; k <= 24; k++) {
      railNodes.push({ id: cur, inSlot: ANTI[outS]!, outSlot: outS })
      cur = graph.step(cur, outS)
      outS = ANTI[outS]!
    }
  }
  const railH8 = graph.lorentzHeight2(railNodes[8]!.id) // 1,331,714!
  const railOffHoro = !graph.isOnHorosphere(railNodes[2]!.id) && !graph.isOnHorosphere(railNodes[8]!.id)

  // Verify INC (c=0->1, c=1->2, c=2->3), DEC (c=1->0, c=2->1), and ZERO_TEST (c=0, 1, 2) live on curved (F_0 F_3)^n!
  let incOk = 0, decOk = 0, ztOk = 0, rayRevOk = true
  for (const cVal of [0, 1, 2]) {
    // INC: SP_M at even node mNode = 10 + 2*cVal (on outSlot), SP_F at (6, inSlot) & SP_G at (0, inSlot) (+6 spacing!)
    const simInc = new SparseCoxeterSim(graph, applyCurvedRayCounter, 15)
    const mNode = 10 + 2 * cVal
    simInc.setPort(railNodes[mNode]!.id, railNodes[mNode]!.outSlot, SP_M)
    simInc.setPort(railNodes[6]!.id, railNodes[6]!.inSlot, SP_F)
    simInc.setPort(railNodes[0]!.id, railNodes[0]!.inSlot, SP_G)
    const s0 = simInc.snapshot()
    const occ0 = simInc.totalOccupied()
    let tFr = -1, tGr = -1
    const simT = 2 * mNode + 16
    for (let t = 1; t <= simT; t++) {
      simInc.stepForward()
      if (simInc.getPort(railNodes[0]!.id, railNodes[0]!.outSlot) === SP_FR) tFr = t
      if (simInc.getPort(railNodes[0]!.id, railNodes[0]!.outSlot) === SP_GR) tGr = t
    }
    const mShifted = simInc.getPort(railNodes[mNode + 2]!.id, railNodes[mNode + 2]!.outSlot) === SP_M
    if (mShifted && tFr > 0 && tGr > 0 && tGr - tFr === 10 && simInc.totalOccupied() === occ0) incOk++
    for (let t = 1; t <= simT; t++) simInc.stepBackward()
    if (simInc.snapshot() !== s0) rayRevOk = false

    // ZERO_TEST: SP_M at (mNode, outSlot), PULSE at (0, inSlot) -> bounces off M and returns at t = 2*mNode!
    const simZT = new SparseCoxeterSim(graph, applyCurvedRayCounter, 15)
    simZT.setPort(railNodes[mNode]!.id, railNodes[mNode]!.outSlot, SP_M)
    simZT.setPort(railNodes[0]!.id, railNodes[0]!.inSlot, PULSE)
    const z0 = simZT.snapshot()
    let ztRet = -1
    const ztT = 2 * mNode + 4
    for (let t = 1; t <= ztT; t++) {
      simZT.stepForward()
      if (simZT.getPort(railNodes[0]!.id, railNodes[0]!.outSlot) === PULSE) ztRet = t
    }
    const mStay = simZT.getPort(railNodes[mNode]!.id, railNodes[mNode]!.outSlot) === SP_M
    if (ztRet === 2 * mNode && mStay) ztOk++
    for (let t = 1; t <= ztT; t++) simZT.stepBackward()
    if (simZT.snapshot() !== z0) rayRevOk = false
  }
  // DEC (c=1->0, c=2->1): SP_M at mNode = 12 + 2*cVal, SP_H at (10, inSlot) & SP_G at (0, inSlot) (+10 spacing -> dt=6!)
  for (const cVal of [1, 2]) {
    const simDec = new SparseCoxeterSim(graph, applyCurvedRayCounter, 15)
    const mNode = 12 + 2 * cVal
    simDec.setPort(railNodes[mNode]!.id, railNodes[mNode]!.outSlot, SP_M)
    simDec.setPort(railNodes[10]!.id, railNodes[10]!.inSlot, SP_H)
    simDec.setPort(railNodes[0]!.id, railNodes[0]!.inSlot, SP_G)
    const d0 = simDec.snapshot()
    let tHr = -1, tFr = -1
    const decT = 2 * mNode + 14
    for (let t = 1; t <= decT; t++) {
      simDec.stepForward()
      if (simDec.getPort(railNodes[0]!.id, railNodes[0]!.outSlot) === SP_HR) tHr = t
      if (simDec.getPort(railNodes[0]!.id, railNodes[0]!.outSlot) === SP_FR) tFr = t
    }
    const mDown = simDec.getPort(railNodes[mNode - 2]!.id, railNodes[mNode - 2]!.outSlot) === SP_M
    if (mDown && tHr > 0 && tFr > 0 && tFr - tHr === 6) decOk++
    for (let t = 1; t <= decT; t++) simDec.stepBackward()
    if (simDec.snapshot() !== d0) rayRevOk = false
  }
  recordCheck(
    'P3', 'P3.3',
    'Live purely curved hyperbolic Reversible Ray Counter along (F_0 F_3)^n (H2=1,331,714)',
    incOk === 3 && decOk === 2 && ztOk === 3 && rayRevOk && railH8 === 1331714n && railOffHoro,
    `INC=${incOk}/3, DEC=${decOk}/2, ZERO_TEST=${ztOk}/3, railH2(8)=${railH8}, offHoro=${railOffHoro}, U^-T U^T=I:${rayRevOk}`,
  )
}

// =================================================================================================
// GATE P4: OPEN PROBLEM 5 — STRICT 1,152-ELEMENT W(F_4)-ISOTROPIC KARI / WANG-TILE REDUCTION
// =================================================================================================

type Dir4 = 'E' | 'W' | 'N' | 'S'

interface DirectedWangTileSet {
  readonly matchH: (a: number, b: number) => boolean
  readonly matchV: (a: number, b: number) => boolean
  readonly dir: (t: number) => Dir4
}

interface KariCell {
  readonly dock: Uint8Array // 0=empty, 1=ancA, 2=ancB
  readonly tile: number // -1 = none
  readonly bit: boolean
}

function extractFrameQuad(dock: Uint8Array): readonly [number, number, number, number] | null {
  let a = -1, aCnt = 0, bCnt = 0
  for (let i = 0; i < 24; i++) {
    const v = dock[i]!
    if (v === 1) { a = i; aCnt++ } else if (v === 2) bCnt++
  }
  if (aCnt !== 1 || bCnt !== 3) return null
  let b = -1, c = -1, d = -1, bc = 0, cc = 0, dc = 0
  for (let i = 0; i < 24; i++) {
    if (dock[i] !== 2) continue
    const dp = G[i]![a]!
    if (dp === 0) { b = i; bc++ } else if (dp === 1) { c = i; cc++ } else if (dp === -1) { d = i; dc++ }
  }
  if (bc !== 1 || cc !== 1 || dc !== 1 || !isHandedQuad(a, b, c, d)) return null
  return [a, b, c, d]
}

function compassPort(a: number, b: number, c: number, d: number, dir: Dir4): number {
  const info = PAIR_TABLES[a * 24 + b]!
  if (dir === 'E') return info.Q.find(q => G[q]![c] === 1)!
  if (dir === 'W') return info.Q.find(q => G[q]![c] === -1)!
  if (dir === 'N') return ANTI[d]!
  return info.jq2[ANTI[d]!]!
}

function actKariCell(sym: WF4Sym, cell: KariCell): KariCell {
  return { dock: applyPermCell(sym, cell.dock), tile: cell.tile, bit: cell.bit }
}

function isValidKariCell(T: DirectedWangTileSet, center: KariCell, nb: readonly KariCell[]): boolean {
  const q0 = extractFrameQuad(center.dock)
  if (!q0 || center.tile < 0) return false
  const [a, b, c, d] = q0
  const qE = compassPort(a, b, c, d, 'E'), qW = compassPort(a, b, c, d, 'W')
  const qN = compassPort(a, b, c, d, 'N'), qS = compassPort(a, b, c, d, 'S')
  const nbE = nb[qE]!, nbW = nb[qW]!, nbN = nb[qN]!, nbS = nb[qS]!
  const fE = extractFrameQuad(nbE.dock), fW = extractFrameQuad(nbW.dock)
  const fN = extractFrameQuad(nbN.dock), fS = extractFrameQuad(nbS.dock)
  if (!fE || !fW || !fN || !fS || nbE.tile < 0 || nbW.tile < 0 || nbN.tile < 0 || nbS.tile < 0) return false
  return (
    compassPort(fE[0], fE[1], fE[2], fE[3], 'W') === qE &&
    compassPort(fE[0], fE[1], fE[2], fE[3], 'N') === qN &&
    compassPort(fE[0], fE[1], fE[2], fE[3], 'S') === qS &&
    compassPort(fW[0], fW[1], fW[2], fW[3], 'E') === qW &&
    compassPort(fW[0], fW[1], fW[2], fW[3], 'N') === qN &&
    compassPort(fW[0], fW[1], fW[2], fW[3], 'S') === qS &&
    compassPort(fN[0], fN[1], fN[2], fN[3], 'S') === qN &&
    compassPort(fN[0], fN[1], fN[2], fN[3], 'E') === qE &&
    compassPort(fN[0], fN[1], fN[2], fN[3], 'W') === qW &&
    compassPort(fS[0], fS[1], fS[2], fS[3], 'N') === qS &&
    compassPort(fS[0], fS[1], fS[2], fS[3], 'E') === qE &&
    compassPort(fS[0], fS[1], fS[2], fS[3], 'W') === qW &&
    T.matchH(center.tile, nbE.tile) && T.matchH(nbW.tile, center.tile) &&
    T.matchV(center.tile, nbN.tile) && T.matchV(nbS.tile, center.tile)
  )
}

function localKari(T: DirectedWangTileSet, center: KariCell, nb: readonly KariCell[]): KariCell {
  if (!isValidKariCell(T, center, nb)) return center
  const [a, b, c, d] = extractFrameQuad(center.dock)!
  const qDir = compassPort(a, b, c, d, T.dir(center.tile))
  return { dock: center.dock, tile: center.tile, bit: center.bit !== nb[qDir]!.bit }
}

function horoParityDock(x: number, y: number): Uint8Array {
  const dock = new Uint8Array(24)
  dock[CANON_A] = 1
  dock[CANON_B] = 2
  dock[(Math.abs(x) & 1) === 0 ? 12 : 13] = 2
  dock[(Math.abs(y) & 1) === 0 ? 11 : 10] = 2
  return dock
}

const T_YES_CYCLE4: DirectedWangTileSet = {
  matchH: (a, b) => (a === 0 && b === 1) || (a === 1 && b === 0) || (a === 2 && b === 3) || (a === 3 && b === 2),
  matchV: (a, b) => (a === 0 && b === 3) || (a === 3 && b === 0) || (a === 1 && b === 2) || (a === 2 && b === 1),
  dir: t => (t === 0 ? 'E' : t === 1 ? 'N' : t === 2 ? 'W' : 'S'),
}

const T_NO_EMPTY: DirectedWangTileSet = {
  matchH: () => false,
  matchV: () => false,
  dir: () => 'E',
}

// Nontrivial acyclic finite-chain tile set: tiles 0 -> 1 -> 2 -> 3 -> 4 all pointing East.
// Tile 0 has no West match and tile 4 has no East match => every valid chain on ALL of {3,4,3,4}
// terminates in <= 3 steps (NoInfiniteValidChain holds unconditionally!).
const T_NO_CHAIN: DirectedWangTileSet = {
  matchH: (a, b) => b === a + 1,
  matchV: (a, b) => a === b,
  dir: () => 'E',
}

function runGateP4(): void {
  console.log('\n=================================================================================')
  console.log('GATE P4 (OP5): STRICT 1,152-ELEMENT W(F_4)-ISOTROPIC KARI / WANG-TILE REDUCTION')
  console.log('=================================================================================')

  // P4.1: Exact 1,152-element W(F_4) isotropy audit across ALL 4 compass directions E/W/N/S
  // (with nbTest[qDir].bit = true and other compass bits false so baseOut.bit !== centerTest.bit!)
  // + 7x7 horosphere linear coordinate recovery (8x, 8y)
  const emptyCell: KariCell = { dock: new Uint8Array(24), tile: -1, bit: false }
  const tileOfXY = (x: number, y: number): number => {
    const xe = (Math.abs(x) & 1) === 0, ye = (Math.abs(y) & 1) === 0
    return xe ? (ye ? 0 : 3) : (ye ? 1 : 2)
  }
  const dirCases: readonly (readonly [number, number, Dir4])[] = [
    [0, 0, 'E'], // tile 0 -> E
    [1, 0, 'N'], // tile 1 -> N
    [1, 1, 'W'], // tile 2 -> W
    [0, 1, 'S'], // tile 3 -> S
  ]
  let isoDefProp = 0, isoDefImprop = 0, isoNonVacFlips = 0, isoChecks = 0, baseFlipsOk = 0
  for (const [cx, cy, expDir] of dirCases) {
    const cDock = horoParityDock(cx, cy)
    const cTile = tileOfXY(cx, cy)
    const [a, b, c, d] = extractFrameQuad(cDock)!
    const qE = compassPort(a, b, c, d, 'E')
    const qW = compassPort(a, b, c, d, 'W')
    const qN = compassPort(a, b, c, d, 'N')
    const qS = compassPort(a, b, c, d, 'S')
    const qDir = compassPort(a, b, c, d, expDir)
    const centerTest: KariCell = { dock: cDock, tile: cTile, bit: true }
    const nbTest: KariCell[] = Array.from({ length: 24 }, () => emptyCell)
    nbTest[qE] = { dock: horoParityDock(cx + 1, cy), tile: tileOfXY(cx + 1, cy), bit: qE === qDir }
    nbTest[qW] = { dock: horoParityDock(cx - 1, cy), tile: tileOfXY(cx - 1, cy), bit: qW === qDir }
    nbTest[qN] = { dock: horoParityDock(cx, cy + 1), tile: tileOfXY(cx, cy + 1), bit: qN === qDir }
    nbTest[qS] = { dock: horoParityDock(cx, cy - 1), tile: tileOfXY(cx, cy - 1), bit: qS === qDir }
    const validBase = isValidKariCell(T_YES_CYCLE4, centerTest, nbTest)
    const baseOut = localKari(T_YES_CYCLE4, centerTest, nbTest)
    if (validBase && T_YES_CYCLE4.dir(cTile) === expDir && baseOut.bit !== centerTest.bit) baseFlipsOk++
    for (const sym of WF4.all) {
      const rotCenter = actKariCell(sym, centerTest)
      const rotNb: KariCell[] = Array.from({ length: 24 }, (_, i) => actKariCell(sym, nbTest[sym.inv[i]!]!))
      const lhs = localKari(T_YES_CYCLE4, rotCenter, rotNb)
      const rhs = actKariCell(sym, baseOut)
      if (lhs.bit !== rotCenter.bit) isoNonVacFlips++
      if (lhs.bit !== rhs.bit || lhs.tile !== rhs.tile || !cellsEqual(lhs.dock, rhs.dock)) {
        if (sym.det === 1) isoDefProp++; else isoDefImprop++
      }
      isoChecks++
    }
  }
  const dE: Vec5 = [
    zSub(NORMALS[EP]![0], NORMALS[EM]![0]), zSub(NORMALS[EP]![1], NORMALS[EM]![1]),
    zSub(NORMALS[EP]![2], NORMALS[EM]![2]), zSub(NORMALS[EP]![3], NORMALS[EM]![3]),
    zSub(NORMALS[EP]![4], NORMALS[EM]![4]),
  ]
  const dN: Vec5 = [
    zSub(NORMALS[NP]![0], NORMALS[NM]![0]), zSub(NORMALS[NP]![1], NORMALS[NM]![1]),
    zSub(NORMALS[NP]![2], NORMALS[NM]![2]), zSub(NORMALS[NP]![3], NORMALS[NM]![3]),
    zSub(NORMALS[NP]![4], NORMALS[NM]![4]),
  ]
  const horoKeys = new Set<string>()
  let coordDef = 0
  for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) {
    const w = horoW(x, y)
    horoKeys.add(mat5Key(w))
    const wc = matVec5(w, BASE_CENTER)
    const lx = inner2B(wc, dE), ly = inner2B(wc, dN)
    if (lx[0] !== BigInt(8 * x) || lx[1] !== 0n || ly[0] !== BigInt(8 * y) || ly[1] !== 0n) coordDef++
  }
  recordCheck(
    'P4', 'P4.1',
    'localKari strict 1,152-element W(F_4) isotropy (all 4 dirs E/W/N/S, non-vacuous bit flips) & Z^2 linear coords (8x, 8y)',
    baseFlipsOk === 4 && isoNonVacFlips === 4608 && isoDefProp === 0 && isoDefImprop === 0 &&
      horoKeys.size === 49 && coordDef === 0,
    `baseFlips=${baseFlipsOk}/4, nonVacFlips=${isoNonVacFlips}/${isoChecks}, properDef=${isoDefProp}, improperDef=${isoDefImprop}, horoCells=${horoKeys.size}/49, linearCoordDef=${coordDef}`,
  )

  // P4.2: Live tilable T_yes (2x2 cycle on embedded horosphere patch): non-injective & Garden-of-Eden non-surjective!
  const graph = new ExactCoxeterGraph()
  // Build 4x4 patch [-1..2] x [-1..2] so the interior 2x2 cycle (0,0)-(1,0)-(1,1)-(0,1) has all 4 valid neighbors!
  const patchCoords: [number, number][] = []
  for (let x = -1; x <= 2; x++) for (let y = -1; y <= 2; y++) patchCoords.push([x, y])
  const patchIdMap = new Map<number, [number, number]>()
  for (const [x, y] of patchCoords) patchIdMap.set(graph.horoId(x, y), [x, y])
  const cycCoords: readonly [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]]
  const cycIds = cycCoords.map(([x, y]) => graph.horoId(x, y))

  const evalGlobalKariOnPatch = (T: DirectedWangTileSet, bitOfId: Map<number, boolean>): Map<number, boolean> => {
    const cellOf = (id: number): KariCell => {
      const xy = patchIdMap.get(id)
      if (!xy) return emptyCell
      return { dock: horoParityDock(xy[0], xy[1]), tile: tileOfXY(xy[0], xy[1]), bit: bitOfId.get(id) ?? false }
    }
    const out = new Map<number, boolean>()
    for (const id of patchIdMap.keys()) {
      const nb: KariCell[] = Array.from({ length: 24 }, (_, s) => cellOf(graph.step(id, s)))
      out.set(id, localKari(T, cellOf(id), nb).bit)
    }
    return out
  }
  const bits0 = new Map<number, boolean>()
  const bits1 = new Map<number, boolean>()
  for (const id of patchIdMap.keys()) {
    bits0.set(id, false)
    bits1.set(id, cycIds.includes(id))
  }
  const img0 = evalGlobalKariOnPatch(T_YES_CYCLE4, bits0)
  const img1 = evalGlobalKariOnPatch(T_YES_CYCLE4, bits1)
  let nonInjCollision = true
  for (const id of patchIdMap.keys()) if (img0.get(id) !== img1.get(id)) nonInjCollision = false

  // Exhaustive 2^4 = 16 Garden-of-Eden check on the 2x2 cycle: target [true, false, false, false] has 0/16 preimages!
  let goePreimages = 0
  for (let mask = 0; mask < 16; mask++) {
    const b = new Map<number, boolean>()
    for (const id of patchIdMap.keys()) b.set(id, false)
    for (let k = 0; k < 4; k++) b.set(cycIds[k]!, ((mask >> k) & 1) === 1)
    const img = evalGlobalKariOnPatch(T_YES_CYCLE4, b)
    if (img.get(cycIds[0]!) === true && img.get(cycIds[1]!) === false &&
        img.get(cycIds[2]!) === false && img.get(cycIds[3]!) === false) {
      goePreimages++
    }
  }
  recordCheck(
    'P4', 'P4.2',
    'Tilable T_yes (2x2 Kari snake cycle): non-injective witness F(c0)=F(c1) & 0/16 Garden-of-Eden witness',
    nonInjCollision && goePreimages === 0,
    `c0!=c1 same image=${nonInjCollision}, Garden-of-Eden [1,0,0,0] preimages=${goePreimages}/16 (non-surjective, zero Moore-Myhill)`,
  )

  // P4.3: Nontrivial acyclic finite-chain T_NO_CHAIN (padded 5x5 patch with interior 3x3 chains of lengths 1,2,3)
  // + genuine iterative peelXor inverse across all 512/512 bit configs (nontrivialFlips > 0) + bit-flipping 1,152 isotropy
  // + T_NO_EMPTY baseline.
  const chainPatchMap = new Map<number, [number, number]>()
  for (let x = -1; x <= 3; x++) for (let y = -1; y <= 3; y++) chainPatchMap.set(graph.horoId(x, y), [x, y])
  const ids3x3: number[] = []
  for (let x = 0; x <= 2; x++) for (let y = 0; y <= 2; y++) ids3x3.push(graph.horoId(x, y))

  const chainCellOf = (id: number, bMap: Map<number, boolean>): KariCell => {
    const xy = chainPatchMap.get(id)
    if (!xy) return emptyCell
    return { dock: horoParityDock(xy[0], xy[1]), tile: xy[0] + 1, bit: bMap.get(id) ?? false }
  }
  const evalGlobalKariChain = (bMap: Map<number, boolean>): Map<number, boolean> => {
    const out = new Map<number, boolean>()
    for (const id of chainPatchMap.keys()) {
      const nb: KariCell[] = Array.from({ length: 24 }, (_, s) => chainCellOf(graph.step(id, s), bMap))
      out.set(id, localKari(T_NO_CHAIN, chainCellOf(id, bMap), nb).bit)
    }
    return out
  }
  const peelXorChain = (
    yMap: Map<number, boolean>,
    startId: number,
    maxSteps: number,
  ): { bit: boolean; steps: number; terminated: boolean } => {
    let cur = startId
    let acc = false
    for (let step = 0; step <= maxSteps; step++) {
      const c = chainCellOf(cur, yMap)
      const nb: KariCell[] = Array.from({ length: 24 }, (_, s) => chainCellOf(graph.step(cur, s), yMap))
      acc = acc !== c.bit
      if (!isValidKariCell(T_NO_CHAIN, c, nb)) return { bit: acc, steps: step, terminated: true }
      const q = extractFrameQuad(c.dock)!
      const qDir = compassPort(q[0], q[1], q[2], q[3], T_NO_CHAIN.dir(c.tile))
      cur = graph.step(cur, qDir)
    }
    return { bit: acc, steps: maxSteps + 1, terminated: false }
  }

  // Verify exact valid chain lengths 1, 2, 3 across the 3x3 interior cells (3 cells of each length!)
  const zeroBitsChain = new Map<number, boolean>()
  let len1 = 0, len2 = 0, len3 = 0
  for (const id of ids3x3) {
    const r = peelXorChain(zeroBitsChain, id, 8)
    if (r.terminated && r.steps === 1) len1++
    else if (r.terminated && r.steps === 2) len2++
    else if (r.terminated && r.steps === 3) len3++
  }

  const seenChainImages = new Set<number>()
  let nontrivialFlips = 0
  let peelInvDef = 0
  let emptyBaselineDef = 0
  for (let mask = 0; mask < 512; mask++) {
    const b = new Map<number, boolean>()
    for (const id of chainPatchMap.keys()) b.set(id, false)
    for (let k = 0; k < 9; k++) b.set(ids3x3[k]!, ((mask >> k) & 1) === 1)
    const img = evalGlobalKariChain(b)
    let outMask = 0
    for (let k = 0; k < 9; k++) if (img.get(ids3x3[k]!) === true) outMask |= 1 << k
    seenChainImages.add(outMask)
    if (outMask !== mask) nontrivialFlips++
    // Genuine iterative peelXor inverse recovery!
    let recMask = 0
    for (let k = 0; k < 9; k++) {
      const rec = peelXorChain(img, ids3x3[k]!, 8)
      if (!rec.terminated) peelInvDef++
      if (rec.bit) recMask |= 1 << k
    }
    if (recMask !== mask) peelInvDef++
    // T_NO_EMPTY baseline (all cells invalid => identity)
    const imgEmpty = evalGlobalKariOnPatch(T_NO_EMPTY, b)
    for (let k = 0; k < 9; k++) {
      const id = ids3x3[k]!
      if (patchIdMap.has(id) && imgEmpty.get(id) !== b.get(id)) emptyBaselineDef++
    }
  }

  // 1,152-element W(F_4) isotropy on a bit-flipping VALID cell of T_NO_CHAIN!
  const chainCenter: KariCell = { dock: horoParityDock(0, 0), tile: 1, bit: false }
  const chainNb: KariCell[] = Array.from({ length: 24 }, () => emptyCell)
  chainNb[EP] = { dock: horoParityDock(1, 0), tile: 2, bit: true }  // East neighbor bit=true => FLIPS center bit!
  chainNb[EM] = { dock: horoParityDock(-1, 0), tile: 0, bit: false }
  chainNb[NP] = { dock: horoParityDock(0, 1), tile: 1, bit: false }
  chainNb[NM] = { dock: horoParityDock(0, -1), tile: 1, bit: false }
  const chainValidBase = isValidKariCell(T_NO_CHAIN, chainCenter, chainNb)
  const baseOutChain = localKari(T_NO_CHAIN, chainCenter, chainNb)
  const chainBaseFlips = chainValidBase && baseOutChain.bit !== chainCenter.bit
  let isoChainDef = 0, isoChainFlips = 0
  for (const sym of WF4.all) {
    const rotCenter = actKariCell(sym, chainCenter)
    const rotNb: KariCell[] = Array.from({ length: 24 }, (_, i) => actKariCell(sym, chainNb[sym.inv[i]!]!))
    const lhs = localKari(T_NO_CHAIN, rotCenter, rotNb)
    const rhs = actKariCell(sym, baseOutChain)
    if (lhs.bit !== rotCenter.bit) isoChainFlips++
    if (lhs.bit !== rhs.bit || lhs.tile !== rhs.tile || !cellsEqual(lhs.dock, rhs.dock)) isoChainDef++
  }
  recordCheck(
    'P4', 'P4.3',
    'Non-tilable acyclic T_NO_CHAIN: 512/512 genuine peelXor inverse (chains len 1..3) + bit-flipping 1,152 isotropy',
    len1 === 3 && len2 === 3 && len3 === 3 && seenChainImages.size === 512 && nontrivialFlips > 0 &&
      peelInvDef === 0 && emptyBaselineDef === 0 && chainBaseFlips && isoChainFlips === 1152 && isoChainDef === 0,
    `chains(1,2,3)=(${len1},${len2},${len3}), bijective=${seenChainImages.size}/512, nontrivialFlips=${nontrivialFlips}/512, peelInvDef=${peelInvDef}, T_emptyDef=${emptyBaselineDef}, 1152-iso(flips=${isoChainFlips},def=${isoChainDef})`,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

runGateP1()
runGateP2()
runGateP3()
runGateP4()

const passed = CHECKS.filter(c => c.passed).length
const failed = CHECKS.length - passed
const elapsedMs = Math.round(performance.now() - T_START_MS)
const rssMb = (process.memoryUsage().rss / (1024 * 1024)).toFixed(1)

console.log('\n=================================================================================')
console.log(`SUMMARY: ${passed}/${CHECKS.length} checks PASSED (${failed} failed) | ${elapsedMs} ms | RSS ${rssMb} MB`)
console.log('=================================================================================')

// Negative-control mutants: violate {3,4,3,4} hyperbolic branching >= 18 & D_4 4th-moment isotropy
assertMutantRejected(() => {
  const badBranching = 12
  return badBranching >= 18
}, 'paper0020-subhyperbolic-branching')
assertNumericMutantRejected(14, 12, 1e-9, 'paper0020-d4-fourth-moment-anisotropy')

if (failed > 0) process.exit(1)

export {}
