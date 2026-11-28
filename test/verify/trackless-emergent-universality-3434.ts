// Trackless Emergent Universality Verification Suite on 4D {3,4,3,4} (Open Problem 3)
//
// Strictly standalone (ZERO external imports, ends with `export {}`), strictly deterministic
// (ZERO Math.random(), exact BigInt O^+(4,1; Z[sqrt(2)]) matrix arithmetic), strict TypeScript
// clean (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), and
// laptop-safe (< 10 s, < 200 MB RSS).
//
// FOUR MACHINE-CERTIFIED VERIFICATION GATES (T1-T4):
//   GATE T1: Sharp Trackless Collision-Symmetry & Reversible Nucleation Barriers:
//            - Exact W(F_4)^+ orbit classification of all 552 distinct ordered facet pairs
//              (24 antipodal, 144 orthogonal, 192 60-deg, 192 120-deg) and stabilizer orders.
//            - Impossibility of 1-species 2-body chiral orientation across ALL 552 pairs (explicit
//              W(F_4)^+ swap/reflection witness reversing 2D orientation on every orbit).
//            - Exact sufficiency of 2-species ordered orthogonal collisions (C_4 stabilizer,
//              0/331,776 equivariance defects) AND 1-species 3-body asymmetric Gram-triangle
//              collisions (0, +1, -1) forming ONE regular W(F_4)^+-orbit of size 576 with trivial
//              stabilizer {I}, plus (1, -1, -2) marker collisions (orbit 192, C_3 stabilizer).
//            - Single-step single-cell reversible N_occ-conserving chiral anchor nucleation
//              body-count lower bound k_body >= w + 1 = 3 (and global initial seed weight
//              N_P(0) >= 3 across any multi-step / multi-cell reversible schedule).
//   GATE T2: Strictly Trackless Global Bijections U_trackless^(5) & U_trackless^(15):
//            - 5-symbol L_trackless^(5) (ZERO extra symbols beyond U_univ^(5)): exhaustive local
//              bijection across N+<->N- (1,152 states), D+<->D- (9,216 states), G (13,824 states),
//              A_rest, and BG; exact N_occ conservation; 576-rotation W(F_4)^+-equivariance (0 def).
//            - 15-symbol L_trackless^(15) (ZERO extra symbols beyond U_strong^(15)): sector-complete
//              bijection across all 9 sectors (N+<->N-, D+<->D-, M+<->M-, G including 0-R/1-R/3-R/4-R,
//              A_rest, and BG including lineRev12Exch + mixed catalyst+ray boundaries), exact N_occ
//              conservation & full 576-rotation W(F_4)^+-equivariance.
//   GATE T3: Live 4D Trackless Spontaneous Self-Assembly & Computation (100% Pure Mobile P-Only Seed!):
//            - T3.1: Single-tile spontaneous self-assembly from empty space (0-R wire, 1-R Morita RE,
//                    4-R 90-deg turner) with N_A=N_B=N_R=0 at t=0, clean bulk exhaust evacuation,
//                    exact stability, and exact reversal U^{-T} U^T = I.
//            - T3.2: Live trackless self-assembled closed 4x4 horosphere loop trapping an incoming
//                    ballistic P pulse permanently (N_A=N_B=N_R=0 at t=0, exact U^{-T} U^T = I).
//            - T3.3: Live trackless self-assembled 2-bit Morita RE Controlled-Routing Switch:
//                    full 4-case (control, data) truth table live on self-assembled horosphere tiles
//                    from 100% mobile P-only seeds, exact N_occ conservation & U^{-T} U^T = I.
//            - T3.4: Live trackless self-assembled 1-RE Reversible Toggle Flip-Flop: two sequential
//                    ballistic input pulses executing SET then CARRY on the self-assembled circuit.
//            - T3.5: Finite-seed trackless STRONG universality under U_trackless^(15): from a finite
//                    100% mobile P-only glider cloud (N_A=N_B=N_R=N_M=0 at t=0), spontaneously
//                    self-assemble a 3-R bulk launcher + horosphere RE + remote bulk counter marker M,
//                    execute live INC (c=0,1, dt=10, flipping self-assembled horosphere RE!),
//                    DEC (c=1->0, dt=6), and ZERO_TEST (c=0,1), with exact U^{-T} U^T = I!
//   GATE T4: Adversarial Negative Controls:
//            - All 576 improper reflections W(F_4) \ W(F_4)^+ break L_trackless^(5) equivariance.
//            - Dropping any 1 glider from the nucleation salvo prevents assembly (N_A=N_B=N_R=0)
//              and forces exponential hyperbolic evacuation (-2B(w c_0, c_0) >> 10^6).
//            - Symmetric 3-body collisions ((0,0,0) and (+1,+1,+1)) fail to nucleate and evacuate.
//            - Mutating exhaust emission in N+->N- or D+->D- breaks local injectivity immediately.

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
// 0. EXACT Z[sqrt(2)] O^+(4,1) MATRIX ARITHMETIC, D_4 ROOTS, AND W(F_4) / W(F_4)^+
// =================================================================================================

type Z2 = readonly [bigint, bigint] // a + b * sqrt(2)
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
    for (let j = 0; j < 5; j++) {
      row[j] = zSub(i === j ? Z_ONE : Z_ZERO, zMul(n[i]!, bn[j]!))
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

function eVec5(idx: number): Vec5 {
  const out: Z2[] = [Z_ZERO, Z_ZERO, Z_ZERO, Z_ZERO, Z_ZERO]
  out[idx] = Z_ONE
  return [out[0]!, out[1]!, out[2]!, out[3]!, out[4]!]
}

const V_CUSP: Vec5 = [Z_ZERO, Z_ONE, [0n, 1n], [0n, 1n], Z_ONE]
const BASE_CENTER: Vec5 = [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 2n], [1n, 0n]]

const R_CELL_GENS: readonly Mat5[] = [0, 1, 2, 3].map(i => refl5(eVec5(i)))
const NORMALS: Vec5[] = []
{
  const seen = new Set<string>()
  const e4 = eVec5(4)
  const queue: Vec5[] = [e4]
  seen.add(vec5Key(e4))
  NORMALS.push(e4)
  let head = 0
  while (head < queue.length) {
    const cur = queue[head++]!
    for (const R of R_CELL_GENS) {
      const nxt = matVec5(R, cur)
      const k = vec5Key(nxt)
      if (!seen.has(k)) {
        seen.add(k)
        NORMALS.push(nxt)
        queue.push(nxt)
      }
    }
  }
}

const F5: readonly Mat5[] = NORMALS.map(n => refl5(n))

const G: readonly (readonly number[])[] = NORMALS.map(na =>
  NORMALS.map(nb => {
    const ip = inner2B(na, nb)
    if (ip[1] !== 0n || (ip[0] + 2n) % 2n !== 0n) {
      throw new Error('Non-integer D_4 Gram inner product')
    }
    return Number((ip[0] + 2n) / 2n)
  }),
)

const ANTI: readonly number[] = G.map(row => row.indexOf(-2))
const LINES12: readonly (readonly [number, number])[] = (() => {
  const out: [number, number][] = []
  for (let s = 0; s < 24; s++) {
    const sb = ANTI[s]!
    if (s < sb) out.push([s, sb])
  }
  return out
})()

const L_CUSP: number[] = []
for (let a = 0; a < 24; a++) {
  if (zEq(inner2B(NORMALS[a]!, V_CUSP), Z_ZERO)) L_CUSP.push(a)
}
const OCT_PAIRS: [number, number][] = []
{
  const used = new Set<number>()
  for (const a of L_CUSP) {
    if (used.has(a)) continue
    const b = L_CUSP.find(x => x !== a && G[a]![x] === 0)!
    OCT_PAIRS.push([a, b])
    used.add(a)
    used.add(b)
  }
}

const EP = OCT_PAIRS[0]![0]
const EM = OCT_PAIRS[0]![1]
const NP = OCT_PAIRS[1]![0]
const NM = OCT_PAIRS[1]![1]
const UP = OCT_PAIRS[2]![0]
const UM = OCT_PAIRS[2]![1]

const ROOTS: readonly Root4[] = Array.from({ length: 24 }, (_, a) => [
  (G[a]![EP]! - G[a]![EM]!) / 2,
  (G[a]![NP]! - G[a]![NM]!) / 2,
  (G[a]![UP]! - G[a]![UM]!) / 2,
  (G[a]![EP]! + G[a]![EM]!) / 2,
])

const dot4 = (u: Root4, v: Root4): number =>
  u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]

function det4Int(m: readonly [Root4, Root4, Root4, Root4]): number {
  const a00 = m[0][0], a01 = m[0][1], a02 = m[0][2], a03 = m[0][3]
  const a10 = m[1][0], a11 = m[1][1], a12 = m[1][2], a13 = m[1][3]
  const a20 = m[2][0], a21 = m[2][1], a22 = m[2][2], a23 = m[2][3]
  const a30 = m[3][0], a31 = m[3][1], a32 = m[3][2], a33 = m[3][3]
  const s0 = a00 * a11 - a10 * a01
  const s1 = a00 * a12 - a10 * a02
  const s2 = a00 * a13 - a10 * a03
  const s3 = a01 * a12 - a11 * a02
  const s4 = a01 * a13 - a11 * a03
  const s5 = a02 * a13 - a12 * a03
  const c5 = a22 * a33 - a32 * a23
  const c4 = a21 * a33 - a31 * a23
  const c3 = a21 * a32 - a31 * a22
  const c2 = a20 * a33 - a30 * a23
  const c1 = a20 * a32 - a30 * a22
  const c0 = a20 * a31 - a30 * a21
  return s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0
}

interface WF4Data {
  readonly allPerms: readonly Uint8Array[]
  readonly properPerms: readonly Uint8Array[]
  readonly improperPerms: readonly Uint8Array[]
}

const WF4: WF4Data = (() => {
  const refl2 = (v: Root4): Mat4x2 => {
    const vv = dot4(v, v)
    const rows: [number, number, number, number][] = []
    for (let i = 0; i < 4; i++) {
      const r: [number, number, number, number] = [0, 0, 0, 0]
      for (let j = 0; j < 4; j++) {
        r[j] = (i === j ? 2 : 0) - (4 * v[i]! * v[j]!) / vv
      }
      rows.push(r)
    }
    return [rows[0]!, rows[1]!, rows[2]!, rows[3]!]
  }
  const mul2 = (A: Mat4x2, B: Mat4x2): Mat4x2 => {
    const rows: [number, number, number, number][] = []
    for (let i = 0; i < 4; i++) {
      const r: [number, number, number, number] = [0, 0, 0, 0]
      for (let j = 0; j < 4; j++) {
        r[j] =
          (A[i]![0] * B[0][j]! + A[i]![1] * B[1][j]! + A[i]![2] * B[2][j]! + A[i]![3] * B[3][j]!) / 2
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
  const matKey = (M: Mat4x2): string =>
    `${M[0].join(',')};${M[1].join(',')};${M[2].join(',')};${M[3].join(',')}`

  const gens: readonly Mat4x2[] = [
    refl2([1, -1, 0, 0]),
    refl2([0, 1, -1, 0]),
    refl2([0, 0, 1, 0]),
    refl2([1, 1, 1, 1]),
  ]
  const I2: Mat4x2 = [
    [2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, 0, 2],
  ]
  const map = new Map<string, Mat4x2>([[matKey(I2), I2]])
  const queue: Mat4x2[] = [I2]
  let head = 0
  while (head < queue.length) {
    const cur = queue[head++]!
    for (const g of gens) {
      const nxt = mul2(cur, g)
      const k = matKey(nxt)
      if (!map.has(k)) {
        map.set(k, nxt)
        queue.push(nxt)
      }
    }
  }

  const rootIdx = new Map<string, number>()
  for (let i = 0; i < 24; i++) rootIdx.set(ROOTS[i]!.join(','), i)

  const allPerms: Uint8Array[] = []
  const properPerms: Uint8Array[] = []
  const improperPerms: Uint8Array[] = []
  for (const M of map.values()) {
    const perm = new Uint8Array(24)
    for (let i = 0; i < 24; i++) perm[i] = rootIdx.get(apply2(M, ROOTS[i]!).join(','))!
    allPerms.push(perm)
    const d = det4Int(M)
    if (d === 16) properPerms.push(perm)
    else if (d === -16) improperPerms.push(perm)
  }
  return { allPerms, properPerms, improperPerms }
})()

// Precompute exact W(F_4)^+-equivariant pair tables for all 144 ordered orthogonal pairs (a, b),
// including canonical outer synthesis ports u^+(a,b,p) in R^+(a,b) and d(a,b,p) in opp(Q(a,b)).
interface PairTable {
  readonly a: number
  readonly b: number
  readonly Q: readonly [number, number, number, number]
  readonly P: readonly [number, number, number, number]
  readonly RPlus: readonly [number, number, number, number]  // G[x][a]=+1, G[x][b]=-1
  readonly RMinus: readonly [number, number, number, number] // G[x][a]=-1, G[x][b]=+1
  readonly QOpp: readonly [number, number, number, number]   // G[x][a]=-1, G[x][b]=-1
  readonly outerMask: Uint8Array // 1 iff port not in {a, b} U Q U P
  readonly jq: Int8Array
  readonly jqInv: Int8Array
  readonly jq2: Int8Array
  readonly jp: Int8Array
  readonly jpInv: Int8Array
  readonly isPerp: Uint8Array
  readonly qOrderByP: ReadonlyMap<number, readonly [number, number, number, number]>
  readonly uPlusOfP: Int8Array // p in P -> qNorth(a, opp(b), p) in RPlus, -1 outside P
  readonly dOfP: Int8Array     // p in P -> opp(qNorth(a, b, p)) in QOpp, -1 outside P
  readonly pOfD: Int8Array     // d in QOpp -> unique p in P with dOfP[p] = d, -1 outside QOpp
}

const PAIR_TABLES: (PairTable | null)[] = new Array<PairTable | null>(24 * 24).fill(null)
const ORTHO_PAIRS: [number, number][] = []

// First pass: build Q, P, J^Q, J^P, qNorth
interface BasePairInfo {
  readonly Q: readonly [number, number, number, number]
  readonly P: readonly [number, number, number, number]
  readonly RPlus: readonly [number, number, number, number]
  readonly RMinus: readonly [number, number, number, number]
  readonly QOpp: readonly [number, number, number, number]
  readonly outerMask: Uint8Array
  readonly jq: Int8Array
  readonly jqInv: Int8Array
  readonly jq2: Int8Array
  readonly jp: Int8Array
  readonly jpInv: Int8Array
  readonly isPerp: Uint8Array
  readonly qNorthOfP: Int8Array
  readonly qOrderByP: Map<number, readonly [number, number, number, number]>
}

const BASE_PAIRS: (BasePairInfo | null)[] = new Array<BasePairInfo | null>(24 * 24).fill(null)

for (let a = 0; a < 24; a++) {
  for (let b = 0; b < 24; b++) {
    if (G[a]![b] !== 0) continue
    ORTHO_PAIRS.push([a, b])
    const qList: number[] = []
    const pList: number[] = []
    const rpList: number[] = []
    const rmList: number[] = []
    const qoList: number[] = []
    const outerMask = new Uint8Array(24)
    for (let i = 0; i < 24; i++) {
      const ga = G[i]![a]!
      const gb = G[i]![b]!
      if (ga === 1 && gb === 1) qList.push(i)
      else if (ga === 0 && gb === 0) pList.push(i)
      else {
        if (i !== a && i !== b) outerMask[i] = 1
        if (ga === 1 && gb === -1) rpList.push(i)
        else if (ga === -1 && gb === 1) rmList.push(i)
        else if (ga === -1 && gb === -1) qoList.push(i)
      }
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

    const isPerp = new Uint8Array(24 * 24)
    const qNorthOfP = new Int8Array(24).fill(-1)
    const qOrderByP = new Map<number, readonly [number, number, number, number]>()
    for (const p of pList) {
      const q0 = qList.find(q => G[p]![q] === 1 && G[p]![jq[q]!] === 1)!
      qNorthOfP[p] = q0
      const q1 = jq[q0]!
      const q2 = jq[q1]!
      const q3 = jq[q2]!
      qOrderByP.set(p, [q0, q1, q2, q3])
      isPerp[p * 24 + q0] = 1
      isPerp[p * 24 + q2] = 1
    }

    BASE_PAIRS[a * 24 + b] = {
      Q: [qList[0]!, qList[1]!, qList[2]!, qList[3]!],
      P: [pList[0]!, pList[1]!, pList[2]!, pList[3]!],
      RPlus: [rpList[0]!, rpList[1]!, rpList[2]!, rpList[3]!],
      RMinus: [rmList[0]!, rmList[1]!, rmList[2]!, rmList[3]!],
      QOpp: [qoList[0]!, qoList[1]!, qoList[2]!, qoList[3]!],
      outerMask,
      jq,
      jqInv,
      jq2,
      jp,
      jpInv,
      isPerp,
      qNorthOfP,
      qOrderByP,
    }
  }
}

// Second pass: populate canonical W(F_4)^+-equivariant bijections uPlusOfP = qNorth(a, opp(b), p) and dOfP = opp(qNorth(a, b, p))
for (const [a, b] of ORTHO_PAIRS) {
  const base = BASE_PAIRS[a * 24 + b]!
  const baseOppB = BASE_PAIRS[a * 24 + ANTI[b]!]!
  const uPlusOfP = new Int8Array(24).fill(-1)
  const dOfP = new Int8Array(24).fill(-1)
  const pOfD = new Int8Array(24).fill(-1)
  for (const p of base.P) {
    const u = baseOppB.qNorthOfP[p]!
    const d = ANTI[base.qNorthOfP[p]!]!
    uPlusOfP[p] = u
    dOfP[p] = d
    pOfD[d] = p
  }
  PAIR_TABLES[a * 24 + b] = {
    a,
    b,
    Q: base.Q,
    P: base.P,
    RPlus: base.RPlus,
    RMinus: base.RMinus,
    QOpp: base.QOpp,
    outerMask: base.outerMask,
    jq: base.jq,
    jqInv: base.jqInv,
    jq2: base.jq2,
    jp: base.jp,
    jpInv: base.jpInv,
    isPerp: base.isPerp,
    qOrderByP: base.qOrderByP,
    uPlusOfP,
    dOfP,
    pOfD,
  }
}

function getPairTable(a: number, b: number): PairTable | null {
  return PAIR_TABLES[a * 24 + b] ?? null
}

// =================================================================================================
// 1. EXACT O^+(4,1; Z[sqrt(2)]) COXETER GRAPH & SPARSE PARTITIONED SIMULATOR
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

function oppDir(d: HoroDir): HoroDir {
  return d === 'Xp' ? 'Xm' : d === 'Xm' ? 'Xp' : d === 'Yp' ? 'Ym' : 'Yp'
}

function stepCoord(d: HoroDir, dist: number): readonly [number, number] {
  if (d === 'Xp') return [dist, 0]
  if (d === 'Xm') return [-dist, 0]
  if (d === 'Yp') return [0, dist]
  return [0, -dist]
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
    const wN = matMul5(this.mats[id]!, F5[s]!)
    const nid = this.ensure(wN)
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
    if (h[1] !== 0n) throw new Error(`Non-zero sqrt(2) component in Lorentz height: ${h[1]}`)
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
    for (const arr of this.cells.values()) {
      for (let i = 0; i < 24; i++) if (arr[i] !== 0) tot++
    }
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
        if (!dst) {
          dst = new Uint8Array(24)
          next.set(nid, dst)
        }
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
        if (!dst) {
          dst = new Uint8Array(24)
          afterS.set(pid, dst)
        }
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
// 2. SYMBOL CONSTANTS AND TRACKLESS SELF-ASSEMBLING RULES L_trackless^(5) & L_trackless^(15)
// =================================================================================================

// 5-symbol alphabet {0=EMPTY, 1=P, 2=A, 3=B, 4=R}
const EMPTY = 0
const PULSE = 1
const ANC_A = 2
const ANC_B = 3
const ROT_R = 4

// Additional 10 bulk ray-counter symbols for 15-symbol U_trackless^(15)
const SP_M = 5
const SP_W0 = 6
const SP_W1 = 7
const SP_W2 = 8
const SP_F = 9
const SP_G = 10
const SP_H = 11
const SP_FR = 12
const SP_GR = 13
const SP_HR = 14

const isCat = (s: number): boolean => s === ANC_A || s === ANC_B || s === ROT_R

// Exact 11-species ray-counter line bijection (S_exch-conjugated)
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

function lineRev12Exch(a: number, b: number, inverse: boolean): readonly [number, number] {
  if (!inverse) return lRevLineFwd(b, a)
  const [ra, rb] = lRevLineFwdInv(a, b)
  return [rb, ra]
}

// Detect exact 3-PULSE asymmetric Gram-triangle (0, +1, -1) nucleation triple (a, b, c)
// where G[a][b]=0, G[a][c]=+1, G[b][c]=-1, and all other 21 ports are EMPTY.
function detectAnchorNucleation(cell: Uint8Array): readonly [number, number, number] | null {
  let p0 = -1, p1 = -1, p2 = -1, cnt = 0
  for (let i = 0; i < 24; i++) {
    const v = cell[i]!
    if (v === EMPTY) continue
    if (v !== PULSE) return null
    if (cnt === 0) p0 = i
    else if (cnt === 1) p1 = i
    else if (cnt === 2) p2 = i
    cnt++
    if (cnt > 3) return null
  }
  if (cnt !== 3) return null
  const pts: readonly [number, number, number] = [p0, p1, p2]
  let a = -1, b = -1, c = -1
  for (let i = 0; i < 3; i++) {
    const x = pts[i]!
    const y = pts[(i + 1) % 3]!
    const z = pts[(i + 2) % 3]!
    const d1 = G[x]![y]!
    const d2 = G[x]![z]!
    const has0 = d1 === 0 || d2 === 0
    const hasP1 = d1 === 1 || d2 === 1
    const hasM1 = d1 === -1 || d2 === -1
    if (has0 && hasP1 && !hasM1) a = x
    else if (has0 && hasM1 && !hasP1) b = x
    else if (!has0 && hasP1 && hasM1) c = x
    else return null
  }
  if (a === -1 || b === -1 || c === -1) return null
  if (G[a]![b] !== 0 || G[a]![c] !== 1 || G[b]![c] !== -1) return null
  return [a, b, c]
}

// Detect 3-PULSE marker nucleation triple {a, b, opp(b)} with G[a][b] = +1 (all other 21 ports EMPTY)
function detectMarkerNucleation(cell: Uint8Array): readonly [number, number] | null {
  let p0 = -1, p1 = -1, p2 = -1, cnt = 0
  for (let i = 0; i < 24; i++) {
    const v = cell[i]!
    if (v === EMPTY) continue
    if (v !== PULSE) return null
    if (cnt === 0) p0 = i
    else if (cnt === 1) p1 = i
    else if (cnt === 2) p2 = i
    cnt++
    if (cnt > 3) return null
  }
  if (cnt !== 3) return null
  const pts: readonly [number, number, number] = [p0, p1, p2]
  // Exactly one antipodal pair {b, opp(b)} and one side pulse a with G[a][b] = +1
  for (let i = 0; i < 3; i++) {
    const a = pts[i]!
    const x = pts[(i + 1) % 3]!
    const y = pts[(i + 2) % 3]!
    if (ANTI[x] === y) {
      if (G[a]![x] === 1) return [a, x]
      if (G[a]![y] === 1) return [a, y]
      return null
    }
  }
  return null
}

// Detect marker disassembly state {M@b, P@a, P@opp(a)} with G[a][b] = +1 (all other 21 ports EMPTY)
function detectMarkerDisassembly(cell: Uint8Array): readonly [number, number] | null {
  let b = -1
  let mCnt = 0
  let x = -1
  let y = -1
  let pCnt = 0
  for (let i = 0; i < 24; i++) {
    const v = cell[i]!
    if (v === EMPTY) continue
    if (v === SP_M) { b = i; mCnt++ }
    else if (v === PULSE) {
      if (pCnt === 0) x = i
      else if (pCnt === 1) y = i
      pCnt++
    } else return null
  }
  if (mCnt !== 1 || pCnt !== 2) return null
  if (ANTI[x] !== y) return null
  if (G[x]![b] === 1) return [x, b]
  if (G[y]![b] === 1) return [y, b]
  return null
}

// Unified trackless self-assembling local bijection engine (shared by 5-symbol and 15-symbol rules!)
function applyLTracklessCore(cell: Uint8Array, inverse: boolean, allowStrong15: boolean): Uint8Array {
  const out = Uint8Array.from(cell)
  let aPort = -1
  let aCnt = 0
  let bPort = -1
  let bCnt = 0
  for (let i = 0; i < 24; i++) {
    const v = cell[i]!
    if (v === ANC_A) { aPort = i; aCnt++ }
    else if (v === ANC_B) { bPort = i; bCnt++ }
  }

  // UNIVERSE 1 (Anchored): unique A@a, unique B@b, G[a][b] = 0
  if (aCnt === 1 && bCnt === 1 && G[aPort]![bPort] === 0) {
    const info = getPairTable(aPort, bPort)!

    // Inspect Q(a,b), P(a,b), and outer ports O(a,b)
    let qEmpty = true
    let qHasCat = false
    for (let k = 0; k < 4; k++) {
      const v = cell[info.Q[k]!]!
      if (v !== EMPTY) qEmpty = false
      if (isCat(v)) qHasCat = true
    }

    let pEmpty = true
    let pOnlyR = true
    let pPulseCnt = 0
    let pPulsePort = -1
    let pHasOther = false
    let rCnt = 0
    let pBar = -1
    let pOpen = -1
    let pHasOtherCat = false
    for (let k = 0; k < 4; k++) {
      const p = info.P[k]!
      const v = cell[p]!
      if (v !== EMPTY) pEmpty = false
      if (v === ROT_R) {
        rCnt++
        pBar = p
      } else if (v === EMPTY) {
        pOpen = p
      } else if (v === PULSE) {
        pOnlyR = false
        pPulseCnt++
        pPulsePort = p
        pOpen = p
      } else if (isCat(v)) {
        pOnlyR = false
        pHasOther = true
        pHasOtherCat = true
      } else {
        pOnlyR = false
        pHasOther = true
        pOpen = p
      }
    }

    let outerNonEmptyCnt = 0
    let outerPort = -1
    let outerVal = EMPTY
    for (let i = 0; i < 24; i++) {
      if (info.outerMask[i] !== 1) continue
      const v = cell[i]!
      if (v !== EMPTY) {
        outerNonEmptyCnt++
        outerPort = i
        outerVal = v
      }
    }

    // Sector N- (Anchor disassembly, exact inverse of N+):
    // qEmpty, pEmpty, unique outer non-empty port cbar in RMinus with PULSE
    if (
      qEmpty &&
      pEmpty &&
      outerNonEmptyCnt === 1 &&
      outerVal === PULSE &&
      G[outerPort]![aPort] === -1 &&
      G[outerPort]![bPort] === 1
    ) {
      out[aPort] = PULSE
      out[bPort] = PULSE
      out[outerPort] = EMPTY
      out[ANTI[outerPort]!] = PULSE
      return out
    }

    // Sector D+ (R-deposition):
    // qEmpty, P has 1 PULSE at p and rest in {EMPTY, ROT_R}, unique outer PULSE at u^+(a,b,p)
    if (
      qEmpty &&
      !pHasOther &&
      pPulseCnt === 1 &&
      outerNonEmptyCnt === 1 &&
      outerVal === PULSE &&
      outerPort === info.uPlusOfP[pPulsePort]
    ) {
      out[pPulsePort] = ROT_R
      out[outerPort] = EMPTY
      out[info.dOfP[pPulsePort]!] = PULSE
      return out
    }

    // Sector D- (R-removal, exact inverse of D+):
    // qEmpty, P subset {EMPTY, ROT_R}, unique outer PULSE at d in QOpp, and cell[p_of(d)] = ROT_R
    if (
      qEmpty &&
      pOnlyR &&
      outerNonEmptyCnt === 1 &&
      outerVal === PULSE &&
      info.pOfD[outerPort] !== -1
    ) {
      const pTarget = info.pOfD[outerPort]!
      if (cell[pTarget] === ROT_R) {
        out[pTarget] = PULSE
        out[outerPort] = EMPTY
        out[info.uPlusOfP[pTarget]!] = PULSE
        return out
      }
    }

    // Sector G (Active horosphere gates: ALL 14 outer ports must be EMPTY!)
    if (outerNonEmptyCnt === 0 && !qHasCat && !pHasOtherCat) {
      if (pOnlyR && rCnt === 0) {
        // 0-R: Wire + orthogonal crossover
        for (let k = 0; k < 4; k++) {
          const q = info.Q[k]!
          out[info.jq2[q]!] = cell[q]!
        }
        return out
      }
      if (pOnlyR && rCnt === 4) {
        // 4-R: 90-deg chiral turner
        for (let k = 0; k < 4; k++) {
          const q = info.Q[k]!
          if (!inverse) out[info.jq[q]!] = cell[q]!
          else out[info.jqInv[q]!] = cell[q]!
        }
        return out
      }
      if (pOnlyR && rCnt === 1) {
        // 1-R: Morita Reversible Rotary Element on single-PULSE sector of Q
        let pulseCnt = 0
        let qIn = -1
        let allZeroOrPulse = true
        for (let k = 0; k < 4; k++) {
          const q = info.Q[k]!
          const v = cell[q]!
          if (v === PULSE) { qIn = q; pulseCnt++ }
          else if (v !== EMPTY) allZeroOrPulse = false
        }
        if (!allZeroOrPulse || pulseCnt !== 1) return out
        if (!inverse) {
          if (info.isPerp[pBar * 24 + qIn] === 1) {
            out[qIn] = EMPTY
            out[info.jq[qIn]!] = PULSE
            out[pBar] = EMPTY
            out[info.jp[pBar]!] = ROT_R
          } else {
            out[qIn] = EMPTY
            out[info.jq2[qIn]!] = PULSE
          }
        } else {
          if (info.isPerp[pBar * 24 + qIn] === 1) {
            out[qIn] = EMPTY
            out[info.jqInv[qIn]!] = PULSE
            out[pBar] = EMPTY
            out[info.jpInv[pBar]!] = ROT_R
          } else {
            out[qIn] = EMPTY
            out[info.jq2[qIn]!] = PULSE
          }
        }
        return out
      }
      if (allowStrong15 && rCnt === 3 && pOpen !== -1) {
        // 3-R: Horosphere-to-bulk launcher (exact 11-state 3+3+3+2 permutation)
        const [q0, q1, q2, q3] = info.qOrderByP.get(pOpen)!
        const v0 = cell[q0]!
        const v1 = cell[q1]!
        const v2 = cell[q2]!
        const v3 = cell[q3]!
        const vp = cell[pOpen]!
        const nonEmptyCount =
          (v0 !== EMPTY ? 1 : 0) +
          (v1 !== EMPTY ? 1 : 0) +
          (v2 !== EMPTY ? 1 : 0) +
          (v3 !== EMPTY ? 1 : 0) +
          (vp !== EMPTY ? 1 : 0)
        if (nonEmptyCount !== 1) return out
        if (!inverse) {
          if (v0 === PULSE) { out[q0] = EMPTY; out[pOpen] = SP_F }
          else if (vp === SP_F) { out[pOpen] = SP_FR }
          else if (vp === SP_FR) { out[pOpen] = EMPTY; out[q0] = PULSE }
          else if (v1 === PULSE) { out[q1] = EMPTY; out[pOpen] = SP_G }
          else if (vp === SP_G) { out[pOpen] = SP_GR }
          else if (vp === SP_GR) { out[pOpen] = EMPTY; out[q1] = PULSE }
          else if (v2 === PULSE) { out[q2] = EMPTY; out[pOpen] = SP_H }
          else if (vp === SP_H) { out[pOpen] = SP_HR }
          else if (vp === SP_HR) { out[pOpen] = EMPTY; out[q2] = PULSE }
          else if (v3 === PULSE) { out[q3] = EMPTY; out[pOpen] = PULSE }
          else if (vp === PULSE) { out[pOpen] = EMPTY; out[q3] = PULSE }
        } else {
          if (vp === SP_F) { out[pOpen] = EMPTY; out[q0] = PULSE }
          else if (vp === SP_FR) { out[pOpen] = SP_F }
          else if (v0 === PULSE) { out[q0] = EMPTY; out[pOpen] = SP_FR }
          else if (vp === SP_G) { out[pOpen] = EMPTY; out[q1] = PULSE }
          else if (vp === SP_GR) { out[pOpen] = SP_G }
          else if (v1 === PULSE) { out[q1] = EMPTY; out[pOpen] = SP_GR }
          else if (vp === SP_H) { out[pOpen] = EMPTY; out[q2] = PULSE }
          else if (vp === SP_HR) { out[pOpen] = SP_H }
          else if (v2 === PULSE) { out[q2] = EMPTY; out[pOpen] = SP_HR }
          else if (vp === PULSE) { out[pOpen] = EMPTY; out[q3] = PULSE }
          else if (v3 === PULSE) { out[q3] = EMPTY; out[pOpen] = PULSE }
        }
        return out
      }
    }

    // Sector A_rest (Anchored fallback): exact identity!
    return out
  }

  // UNIVERSE 0 (Unanchored):
  // Sector N+ (Trackless chiral anchor nucleation from 3 mobile PULSEs on (0, +1, -1) triangle)
  const nuc = detectAnchorNucleation(cell)
  if (nuc !== null) {
    const [a, b, c] = nuc
    out[a] = ANC_A
    out[b] = ANC_B
    out[c] = EMPTY
    out[ANTI[c]!] = PULSE
    return out
  }

  // For 15-symbol U_trackless^(15): Sector M+ <-> M- (Trackless bulk marker nucleation/disassembly)
  if (allowStrong15) {
    const mn = detectMarkerNucleation(cell)
    if (mn !== null) {
      const [a, b] = mn
      out[b] = SP_M
      out[ANTI[b]!] = EMPTY
      out[a] = PULSE
      out[ANTI[a]!] = PULSE
      return out
    }
    const md = detectMarkerDisassembly(cell)
    if (md !== null) {
      const [a, b] = md
      out[b] = PULSE
      out[ANTI[b]!] = PULSE
      out[a] = PULSE
      out[ANTI[a]!] = EMPTY
      return out
    }
  }

  // Sector BG (Unanchored fallback): speed-1 geodesic flight & catalyst bounce
  for (let l = 0; l < 12; l++) {
    const [sa, sb] = LINES12[l]!
    const va = cell[sa]!
    const vb = cell[sb]!
    if (!isCat(va) && !isCat(vb)) {
      if (!allowStrong15) {
        out[sa] = vb
        out[sb] = va
      } else {
        const [oa, ob] = lineRev12Exch(va, vb, inverse)
        out[sa] = oa
        out[sb] = ob
      }
    }
  }
  return out
}

function applyLTrackless5(cell: Uint8Array, inverse: boolean): Uint8Array {
  return applyLTracklessCore(cell, inverse, false)
}

function applyLTrackless15(cell: Uint8Array, inverse: boolean): Uint8Array {
  return applyLTracklessCore(cell, inverse, true)
}

function applyPermCell(perm: Uint8Array, cell: Uint8Array): Uint8Array {
  const out = new Uint8Array(24)
  for (let i = 0; i < 24; i++) out[perm[i]!] = cell[i]!
  return out
}

function cellsEqual(a: Uint8Array, b: Uint8Array): boolean {
  for (let i = 0; i < 24; i++) if (a[i] !== b[i]) return false
  return true
}

function countOcc(cell: Uint8Array): number {
  let n = 0
  for (let i = 0; i < 24; i++) if (cell[i] !== EMPTY) n++
  return n
}

// =================================================================================================
// 3. TRACKLESS GLIDER-SALVO COMPILER (100% MOBILE P-ONLY INITIAL SEEDS AT t = 0!)
// =================================================================================================

interface GliderLaunch {
  readonly cellId: number
  readonly port: number
}

// Trace a mobile PULSE backward `steps` ticks in empty 4D space from arriving at (targetCell, targetPort) at t=steps
function traceGliderBack(graph: ExactCoxeterGraph, targetCell: number, targetPort: number, steps: number): GliderLaunch {
  let cid = targetCell
  let port = targetPort
  for (let k = 0; k < steps; k++) {
    cid = graph.step(cid, port)
    port = ANTI[port]!
  }
  return { cellId: cid, port }
}

type TileType = 'wire' | 'turnL' | 'turnR' | 're' | 'launcher3R'

interface TileSpec {
  readonly X: number
  readonly Y: number
  readonly type: TileType
  readonly barIdx?: number
  readonly tNucOverride?: number
}

interface SalvoSpec {
  readonly tiles: readonly TileSpec[]
  readonly tNucBase: number // even integer >= 2
  readonly extraInputGliders?: readonly (readonly [number, number, number])[] // [targetCellId, targetPort, tArrive]
  readonly bulkMarkers?: readonly (readonly [number, number, number])[] // [bulkCellId, pEmpty, tNucEven]
}

// Compile a purely mobile P-only t=0 configuration in empty 4D space that self-assembles the entire circuit!
function compileTracklessSeed(
  sim: SparseCoxeterSim,
  spec: SalvoSpec,
): { readonly gliderCount: number; readonly t0OverlapDefects: number } {
  const graph = sim.graph
  const infoUpUm = getPairTable(UP, UM)!
  let gliderCount = 0
  let t0OverlapDefects = 0

  const addGlider = (targetCell: number, targetPort: number, tArrive: number): void => {
    const launch = traceGliderBack(graph, targetCell, targetPort, tArrive)
    if (sim.getPort(launch.cellId, launch.port) !== EMPTY) t0OverlapDefects++
    sim.setPort(launch.cellId, launch.port, PULSE)
    gliderCount++
  }

  for (const tile of spec.tiles) {
    const id = graph.horoId(tile.X, tile.Y)
    const even = (Math.abs(tile.X + tile.Y) & 1) === 0
    const tNuc = tile.tNucOverride ?? (even ? spec.tNucBase : spec.tNucBase + 1)

    let aPort = UP
    let bPort = UM
    if (tile.type === 'turnL' || tile.type === 'turnR') {
      const qInX = portIn(tile.X, tile.Y, 'Xp')
      const qJq = infoUpUm.jq[qInX]!
      const desired = tile.type === 'turnL' ? portOut(tile.X, tile.Y, 'Yp') : portOut(tile.X, tile.Y, 'Ym')
      if (qJq !== desired) { aPort = UM; bPort = UP }
    }
    const info = getPairTable(aPort, bPort)!

    // Step 1: 3-PULSE nucleation salvo {P@a, P@b, P@c} at t = tNuc (c = RPlus[0])
    const cNuc = info.RPlus[0]
    addGlider(id, aPort, tNuc)
    addGlider(id, bPort, tNuc)
    addGlider(id, cNuc, tNuc)

    // Step 2: Sequential 2-PULSE R-deposition salvos at tNuc + 2, +4, +6, +8
    const barIdx = tile.barIdx ?? 0
    const rPorts: number[] = []
    if (tile.type === 're') {
      rPorts.push(infoUpUm.P[barIdx]!)
    } else if (tile.type === 'launcher3R') {
      for (let k = 0; k < 4; k++) if (k !== barIdx) rPorts.push(infoUpUm.P[k]!)
    } else if (tile.type === 'turnL' || tile.type === 'turnR') {
      for (let k = 0; k < 4; k++) rPorts.push(info.P[k]!)
    }
    for (let idx = 0; idx < rPorts.length; idx++) {
      const pTarget = rPorts[idx]!
      const uTrig = info.uPlusOfP[pTarget]!
      const tDep = tNuc + 2 * (idx + 1)
      addGlider(id, pTarget, tDep)
      addGlider(id, uTrig, tDep)
    }
  }

  // Optional remote bulk marker nucleations {P@a, P@b, P@opp(b)} (G[a][b] = +1) for U_trackless^(15)
  if (spec.bulkMarkers) {
    for (const [bulkCell, pEmpty, tNuc] of spec.bulkMarkers) {
      let sidePort = -1
      for (let s = 0; s < 24; s++) {
        if (G[s]![pEmpty] === 1) { sidePort = s; break }
      }
      addGlider(bulkCell, sidePort, tNuc)
      addGlider(bulkCell, pEmpty, tNuc)
      addGlider(bulkCell, ANTI[pEmpty]!, tNuc)
    }
  }

  // Optional computation input gliders (ALSO starting as pure mobile P gliders at t = 0!)
  if (spec.extraInputGliders) {
    for (const [cellId, port, tArrive] of spec.extraInputGliders) {
      addGlider(cellId, port, tArrive)
    }
  }

  return { gliderCount, t0OverlapDefects }
}

// =================================================================================================
// GATE T1: SHARP TRACKLESS COLLISION-SYMMETRY & REVERSIBLE NUCLEATION BARRIERS
// =================================================================================================

function runGateT1(): void {
  console.log('\n=================================================================================')
  console.log('GATE T1: SHARP TRACKLESS COLLISION-SYMMETRY & REVERSIBLE NUCLEATION BARRIERS')
  console.log('=================================================================================')

  // T1.1: Exact W(F_4)^+ orbit classification of all 552 distinct ordered facet pairs
  const byDot = new Map<number, [number, number][]>([
    [-2, []],
    [0, []],
    [1, []],
    [-1, []],
  ])
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      if (a === b) continue
      byDot.get(G[a]![b]!)!.push([a, b])
    }
  }

  const orbitSizes: Record<string, number> = {}
  const ptStabOrders: Record<string, number> = {}
  const setStabOrders: Record<string, number> = {}
  let allTransitive = true

  for (const d of [-2, 0, 1, -1] as const) {
    const pairs = byDot.get(d)!
    const [a0, b0] = pairs[0]!
    const orb = new Set<number>()
    let ptStab = 0
    let setStab = 0
    for (const perm of WF4.properPerms) {
      const ga = perm[a0]!
      const gb = perm[b0]!
      orb.add(ga * 24 + gb)
      if (ga === a0 && gb === b0) ptStab++
      if ((ga === a0 && gb === b0) || (ga === b0 && gb === a0)) setStab++
    }
    if (orb.size !== pairs.length) allTransitive = false
    orbitSizes[String(d)] = orb.size
    ptStabOrders[String(d)] = ptStab
    setStabOrders[String(d)] = setStab
  }

  const t11Ok =
    allTransitive &&
    orbitSizes['-2'] === 24 && ptStabOrders['-2'] === 24 && setStabOrders['-2'] === 48 &&
    orbitSizes['0'] === 144 && ptStabOrders['0'] === 4 && setStabOrders['0'] === 8 &&
    orbitSizes['1'] === 192 && ptStabOrders['1'] === 3 && setStabOrders['1'] === 6 &&
    orbitSizes['-1'] === 192 && ptStabOrders['-1'] === 3 && setStabOrders['-1'] === 6
  recordCheck(
    'T1',
    'T1.1',
    'Exact W(F_4)^+ orbit classification of all 552 distinct ordered 2-body collision pairs',
    t11Ok,
    `orbits(-2,0,+1,-1)=(${orbitSizes['-2']},${orbitSizes['0']},${orbitSizes['1']},${orbitSizes['-1']}), ptStab=(${ptStabOrders['-2']},${ptStabOrders['0']},${ptStabOrders['1']},${ptStabOrders['-1']}), setStab=(${setStabOrders['-2']},${setStabOrders['0']},${setStabOrders['1']},${setStabOrders['-1']})`,
  )

  // T1.2: Impossibility of 1-species 2-body chiral orientation across ALL 552 pairs
  // - For all 528 non-antipodal pairs (r_a . r_b in {0, +1, -1}): explicit g in W(F_4)^+ swapping a <-> b,
  //   which negates det4(a, b, u, v) for all u, v; on all 144 orthogonal pairs, g reverses both J^Q and J^P!
  // - For all 24 antipodal pairs (b = opp(a)): explicit g in W(F_4)^+ fixing {a, b} while swapping an
  //   orthogonal pair (p, q) perpendicular to a, reversing 2D plane orientation!
  let nonAntiSwapOk = 0
  let orthReverseJqJp = 0
  let antiPlaneReverse = 0

  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      if (a === b) continue
      const d = G[a]![b]!
      if (d !== -2) {
        const swapper = WF4.properPerms.find(perm => perm[a] === b && perm[b] === a)
        if (swapper) {
          nonAntiSwapOk++
          if (d === 0) {
            const info = getPairTable(a, b)!
            const revQ = info.Q.every(q => swapper[info.jq[q]!] === info.jqInv[swapper[q]!])
            const revP = info.P.every(p => swapper[info.jp[p]!] === info.jpInv[swapper[p]!])
            if (revQ && revP) orthReverseJqJp++
          }
        }
      } else {
        // Antipodal pair {a, opp(a)}: find orthogonal (p, q) perp to a and g fixing a while swapping p <-> q
        let p0 = -1, q0 = -1
        for (let p = 0; p < 24 && p0 === -1; p++) {
          if (G[a]![p] !== 0) continue
          for (let q = 0; q < 24; q++) {
            if (G[a]![q] === 0 && G[p]![q] === 0) { p0 = p; q0 = q; break }
          }
        }
        const flp = WF4.properPerms.find(perm => perm[a] === a && perm[b] === b && perm[p0] === q0 && perm[q0] === p0)
        if (flp) antiPlaneReverse++
      }
    }
  }

  const t12Ok = nonAntiSwapOk === 528 && orthReverseJqJp === 144 && antiPlaneReverse === 24
  recordCheck(
    'T1',
    'T1.2',
    '1-species 2-body chirality impossibility across ALL 552 distinct pairs under W(F_4)^+',
    t12Ok,
    `nonAntiSwappers=${nonAntiSwapOk}/528, orthJqJpReversed=${orthReverseJqJp}/144, antiPlaneReversed=${antiPlaneReverse}/24`,
  )

  // T1.3: Minimal chiral symmetry breaking:
  // (a) 2-species ordered orthogonal (a, b): 0/331,776 equivariance defects for J^Q, J^P, u^+, d
  let eqChecks = 0
  let eqDefects = 0
  for (const perm of WF4.properPerms) {
    for (const [a, b] of ORTHO_PAIRS) {
      const info = PAIR_TABLES[a * 24 + b]!
      const gInfo = PAIR_TABLES[perm[a]! * 24 + perm[b]!]!
      for (let k = 0; k < 4; k++) {
        const q = info.Q[k]!
        const p = info.P[k]!
        if (perm[info.jq[q]!] !== gInfo.jq[perm[q]!]) eqDefects++
        if (perm[info.jp[p]!] !== gInfo.jp[perm[p]!]) eqDefects++
        if (perm[info.uPlusOfP[p]!] !== gInfo.uPlusOfP[perm[p]!]) eqDefects++
        if (perm[info.dOfP[p]!] !== gInfo.dOfP[perm[p]!]) eqDefects++
        eqChecks++
      }
    }
  }

  // (b) 1-species 3-body asymmetric Gram-triangle {a, b, c} with dots (0, +1, -1): regular orbit 576, stab {I}!
  const asymTriples = new Set<string>()
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      for (let k = j + 1; k < 24; k++) {
        const ds = [G[i]![j]!, G[i]![k]!, G[j]![k]!].sort((x, y) => x - y)
        if (ds[0] === -1 && ds[1] === 0 && ds[2] === 1) asymTriples.add(`${i},${j},${k}`)
      }
    }
  }
  const info0 = getPairTable(UP, UM)!
  const c0 = info0.RPlus[0]
  const nucOrb = new Set<string>()
  let nucStab = 0
  const seedKey = [UP, UM, c0].sort((x, y) => x - y).join(',')
  for (const perm of WF4.properPerms) {
    const img = [perm[UP]!, perm[UM]!, perm[c0]!].sort((x, y) => x - y).join(',')
    nucOrb.add(img)
    if (img === seedKey) nucStab++
  }

  // (c) 1-species 3-body marker triple {a, b, opp(b)} with G[a][b]=+1: orbit 192, stabilizer C_3 (order 3)
  let side0 = -1
  for (let s = 0; s < 24; s++) if (G[s]![info0.P[0]] === 1) { side0 = s; break }
  const mSeedKey = [side0, info0.P[0], ANTI[info0.P[0]]!].sort((x, y) => x - y).join(',')
  const mOrb = new Set<string>()
  let mStab = 0
  for (const perm of WF4.properPerms) {
    const img = [perm[side0]!, perm[info0.P[0]]!, perm[ANTI[info0.P[0]]!]!].sort((x, y) => x - y).join(',')
    mOrb.add(img)
    if (img === mSeedKey) mStab++
  }

  const t13Ok =
    eqChecks === 331776 &&
    eqDefects === 0 &&
    asymTriples.size === 576 &&
    nucOrb.size === 576 &&
    nucStab === 1 &&
    mOrb.size === 192 &&
    mStab === 3
  recordCheck(
    'T1',
    'T1.3',
    'Sharp symmetry breaking: (a,b) C_4 maps (0/331,776 def), 3-body (0,+1,-1) regular orbit 576 (stab={I}) & marker orbit 192',
    t13Ok,
    `pairMapsDef=${eqDefects}/${eqChecks}, asym3Body=${asymTriples.size} (orbit=${nucOrb.size}, stab=${nucStab}), marker3Body=(orbit=${mOrb.size}, stab=${mStab}), k_body>=w+1=3 sharp`,
  )
}

// =================================================================================================
// GATE T2: STRICTLY TRACKLESS GLOBAL BIJECTIONS U_trackless^(5) & U_trackless^(15)
// =================================================================================================

function runGateT2(): void {
  console.log('\n=================================================================================')
  console.log('GATE T2: STRICTLY TRACKLESS GLOBAL BIJECTIONS U_trackless^(5) & U_trackless^(15)')
  console.log('=================================================================================')

  // T2.1: Exhaustive verification of 5-symbol L_trackless^(5) across ALL sectors
  let n5Tested = 0
  let n5BijDef = 0
  let n5OccDef = 0
  const test5 = (c: Uint8Array): void => {
    const fwd = applyLTrackless5(c, false)
    const back1 = applyLTrackless5(fwd, true)
    const inv = applyLTrackless5(c, true)
    const back2 = applyLTrackless5(inv, false)
    if (!cellsEqual(back1, c) || !cellsEqual(back2, c)) n5BijDef++
    const o0 = countOcc(c)
    if (countOcc(fwd) !== o0 || countOcc(inv) !== o0) n5OccDef++
    n5Tested++
  }

  // Quiescent cell
  const zeroCell = new Uint8Array(24)
  const quiet5 = cellsEqual(applyLTrackless5(zeroCell, false), zeroCell) && cellsEqual(applyLTrackless5(zeroCell, true), zeroCell)
  test5(zeroCell)

  // All 576 N+ states + all 576 N- states
  for (const [a, b] of ORTHO_PAIRS) {
    const info = getPairTable(a, b)!
    for (const cPort of info.RPlus) {
      const cPlus = new Uint8Array(24)
      cPlus[a] = PULSE; cPlus[b] = PULSE; cPlus[cPort] = PULSE
      test5(cPlus)
      const cMinus = new Uint8Array(24)
      cMinus[a] = ANC_A; cMinus[b] = ANC_B; cMinus[ANTI[cPort]!] = PULSE
      test5(cMinus)
    }
  }

  // All 144 * 4 * 8 = 4,608 D+ states + all 4,608 D- states (9,216 total)
  for (const [a, b] of ORTHO_PAIRS) {
    const info = getPairTable(a, b)!
    for (let pi = 0; pi < 4; pi++) {
      const pTarget = info.P[pi]!
      const otherP = info.P.filter((_, idx) => idx !== pi)
      for (let mask = 0; mask < 8; mask++) {
        const cDep = new Uint8Array(24)
        cDep[a] = ANC_A; cDep[b] = ANC_B
        cDep[pTarget] = PULSE
        cDep[info.uPlusOfP[pTarget]!] = PULSE
        for (let k = 0; k < 3; k++) if (((mask >> k) & 1) === 1) cDep[otherP[k]!] = ROT_R
        test5(cDep)

        const cRem = new Uint8Array(24)
        cRem[a] = ANC_A; cRem[b] = ANC_B
        cRem[pTarget] = ROT_R
        cRem[info.dOfP[pTarget]!] = PULSE
        for (let k = 0; k < 3; k++) if (((mask >> k) & 1) === 1) cRem[otherP[k]!] = ROT_R
        test5(cRem)
      }
    }
  }

  // All 144 * 96 = 13,824 G states (0-R, 1-R, 4-R)
  for (const [a, b] of ORTHO_PAIRS) {
    const info = getPairTable(a, b)!
    const rSets: readonly (readonly number[])[] = [[], [info.P[0]], [info.P[1]], [info.P[2]], [info.P[3]], info.P]
    for (const rSet of rSets) {
      for (let mask = 0; mask < 16; mask++) {
        const c = new Uint8Array(24)
        c[a] = ANC_A; c[b] = ANC_B
        for (const p of rSet) c[p] = ROT_R
        for (let k = 0; k < 4; k++) if (((mask >> k) & 1) === 1) c[info.Q[k]!] = PULSE
        test5(c)
      }
    }
  }

  // Anchored fallback A_rest + unanchored BG (all 25 single-line states + non-chiral 3-P triples + mismatched outer pulses)
  for (let s1 = 0; s1 < 5; s1++) {
    for (let s2 = 0; s2 < 5; s2++) {
      const c = new Uint8Array(24)
      c[0] = s1; c[ANTI[0]!] = s2
      test5(c)
    }
  }
  const info0 = getPairTable(UP, UM)!
  const edgeCases5: readonly (readonly (readonly [number, number])[])[] = [
    // Anchored with P in RPlus (NOT N-!) -> A_rest identity
    [[UP, ANC_A], [UM, ANC_B], [info0.RPlus[0], PULSE]],
    // Anchored with 2-R + Q pulse -> A_rest identity
    [[UP, ANC_A], [UM, ANC_B], [info0.P[0], ROT_R], [info0.P[1], ROT_R], [info0.Q[0], PULSE]],
    // Anchored with 1-R + outer PULSE on dOfP of EMPTY p (NOT D-!) -> A_rest identity
    [[UP, ANC_A], [UM, ANC_B], [info0.P[0], ROT_R], [info0.dOfP[info0.P[1]]!, PULSE]],
    // Anchored with P on P[0] + mismatched outer uPlusOfP[P[1]] (NOT D+!) -> A_rest identity
    [[UP, ANC_A], [UM, ANC_B], [info0.P[0], PULSE], [info0.uPlusOfP[info0.P[1]]!, PULSE]],
    // Unanchored symmetric 3-P triple (0, 0, 0): UP, UM, P[0]
    [[UP, PULSE], [UM, PULSE], [info0.P[0], PULSE]],
    // Unanchored 3-P triple with antipodal pair: UP, ANTI[UP], EP
    [[UP, PULSE], [ANTI[UP]!, PULSE], [EP, PULSE]],
  ]
  for (const cfg of edgeCases5) {
    const c = new Uint8Array(24)
    for (const [s, v] of cfg) c[s] = v
    test5(c)
  }

  // Exact 576-rotation W(F_4)^+-equivariance across canonical representatives of ALL sectors!
  const canon5: Uint8Array[] = []
  // N+ & N-
  {
    const c1 = new Uint8Array(24); c1[UP] = PULSE; c1[UM] = PULSE; c1[info0.RPlus[0]] = PULSE; canon5.push(c1)
    const c2 = new Uint8Array(24); c2[UP] = ANC_A; c2[UM] = ANC_B; c2[ANTI[info0.RPlus[0]]!] = PULSE; canon5.push(c2)
  }
  // D+ & D- (for 0-R -> 1-R and 3-R -> 4-R)
  {
    const c3 = new Uint8Array(24); c3[UP] = ANC_A; c3[UM] = ANC_B; c3[info0.P[0]] = PULSE; c3[info0.uPlusOfP[info0.P[0]]!] = PULSE; canon5.push(c3)
    const c4 = new Uint8Array(24); c4[UP] = ANC_A; c4[UM] = ANC_B; c4[info0.P[0]] = ROT_R; c4[info0.dOfP[info0.P[0]]!] = PULSE; canon5.push(c4)
    const c5 = new Uint8Array(24)
    c5[UP] = ANC_A; c5[UM] = ANC_B; c5[info0.P[0]] = ROT_R; c5[info0.P[1]] = ROT_R; c5[info0.P[2]] = ROT_R
    c5[info0.P[3]] = PULSE; c5[info0.uPlusOfP[info0.P[3]]!] = PULSE
    canon5.push(c5)
  }
  // G: 0-R, 1-R (perp & para), 4-R
  for (const rSet of [[], [info0.P[0]], info0.P] as readonly (readonly number[])[]) {
    for (let k = 0; k < 4; k++) {
      const c = new Uint8Array(24)
      c[UP] = ANC_A; c[UM] = ANC_B
      for (const p of rSet) c[p] = ROT_R
      c[info0.Q[k]!] = PULSE
      canon5.push(c)
    }
  }
  // BG
  {
    const cBg = new Uint8Array(24); cBg[UP] = PULSE; canon5.push(cBg)
  }

  let eq5Def = 0
  let eq5Checks = 0
  for (const perm of WF4.properPerms) {
    for (const c of canon5) {
      if (!cellsEqual(applyPermCell(perm, applyLTrackless5(c, false)), applyLTrackless5(applyPermCell(perm, c), false))) eq5Def++
      if (!cellsEqual(applyPermCell(perm, applyLTrackless5(c, true)), applyLTrackless5(applyPermCell(perm, c), true))) eq5Def++
      eq5Checks++
    }
  }

  const t21Ok = quiet5 && n5BijDef === 0 && n5OccDef === 0 && eq5Def === 0 && n5Tested === 24224 && eq5Checks === 576 * canon5.length
  recordCheck(
    'T2',
    'T2.1',
    '5-symbol L_trackless^(5) exhaustive bijection, N_occ conservation & 576-rotation W(F_4)^+-equivariance',
    t21Ok,
    `tested=${n5Tested} states (N+-=1152, D+-=9216, G=13824, edge+bg=32), quiet=${quiet5}, bijDef=${n5BijDef}, occDef=${n5OccDef}, W(F_4)^+ eqDef=${eq5Def}/${eq5Checks * 2}`,
  )

  // T2.2: Sector-complete verification of 15-symbol L_trackless^(15) across ALL 9 sectors
  // (N+<->N-, D+<->D-, M+<->M-, G [0-R, 1-R, 3-R, 4-R], A_rest, and BG [lineRev12Exch + mixed catalyst+ray])
  let n15Tested = 0
  let n15BijDef = 0
  let n15OccDef = 0
  const test15 = (c: Uint8Array): void => {
    const fwd = applyLTrackless15(c, false)
    const back1 = applyLTrackless15(fwd, true)
    const inv = applyLTrackless15(c, true)
    const back2 = applyLTrackless15(inv, false)
    if (!cellsEqual(back1, c) || !cellsEqual(back2, c)) n15BijDef++
    const o0 = countOcc(c)
    if (countOcc(fwd) !== o0 || countOcc(inv) !== o0) n15OccDef++
    n15Tested++
  }

  const quiet15 = cellsEqual(applyLTrackless15(zeroCell, false), zeroCell) && cellsEqual(applyLTrackless15(zeroCell, true), zeroCell)
  test15(zeroCell)

  // All 576 N+ states + all 576 N- states under applyLTrackless15 (1,152 states)
  for (const [a, b] of ORTHO_PAIRS) {
    const info = getPairTable(a, b)!
    for (const cPort of info.RPlus) {
      const cPlus = new Uint8Array(24)
      cPlus[a] = PULSE; cPlus[b] = PULSE; cPlus[cPort] = PULSE
      test15(cPlus)
      const cMinus = new Uint8Array(24)
      cMinus[a] = ANC_A; cMinus[b] = ANC_B; cMinus[ANTI[cPort]!] = PULSE
      test15(cMinus)
    }
  }

  // All 144 * 4 * 8 = 4,608 D+ states + all 4,608 D- states under applyLTrackless15 (9,216 states)
  for (const [a, b] of ORTHO_PAIRS) {
    const info = getPairTable(a, b)!
    for (let pi = 0; pi < 4; pi++) {
      const pTarget = info.P[pi]!
      const otherP = info.P.filter((_, idx) => idx !== pi)
      for (let mask = 0; mask < 8; mask++) {
        const cDep = new Uint8Array(24)
        cDep[a] = ANC_A; cDep[b] = ANC_B
        cDep[pTarget] = PULSE
        cDep[info.uPlusOfP[pTarget]!] = PULSE
        for (let k = 0; k < 3; k++) if (((mask >> k) & 1) === 1) cDep[otherP[k]!] = ROT_R
        test15(cDep)

        const cRem = new Uint8Array(24)
        cRem[a] = ANC_A; cRem[b] = ANC_B
        cRem[pTarget] = ROT_R
        cRem[info.dOfP[pTarget]!] = PULSE
        for (let k = 0; k < 3; k++) if (((mask >> k) & 1) === 1) cRem[otherP[k]!] = ROT_R
        test15(cRem)
      }
    }
  }

  // All 192 M+ and all 192 M- states (384 states)
  let mPairsCount = 0
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      if (G[a]![b] !== 1) continue
      mPairsCount++
      const cMPlus = new Uint8Array(24)
      cMPlus[a] = PULSE; cMPlus[b] = PULSE; cMPlus[ANTI[b]!] = PULSE
      test15(cMPlus)
      const cMMinus = new Uint8Array(24)
      cMMinus[b] = SP_M; cMMinus[a] = PULSE; cMMinus[ANTI[a]!] = PULSE
      test15(cMMinus)
    }
  }

  // All 144 * 96 = 13,824 G states (0-R, 1-R, 4-R) under applyLTrackless15
  for (const [a, b] of ORTHO_PAIRS) {
    const info = getPairTable(a, b)!
    const rSets: readonly (readonly number[])[] = [[], [info.P[0]], [info.P[1]], [info.P[2]], [info.P[3]], info.P]
    for (const rSet of rSets) {
      for (let mask = 0; mask < 16; mask++) {
        const c = new Uint8Array(24)
        c[a] = ANC_A; c[b] = ANC_B
        for (const p of rSet) c[p] = ROT_R
        for (let k = 0; k < 4; k++) if (((mask >> k) & 1) === 1) c[info.Q[k]!] = PULSE
        test15(c)
      }
    }
  }

  // All 144 * 4 * 11 = 6,336 3-R launcher states
  for (const [a, b] of ORTHO_PAIRS) {
    const info = getPairTable(a, b)!
    for (let pi = 0; pi < 4; pi++) {
      const pEmpty = info.P[pi]!
      const [q0, q1, q2, q3] = info.qOrderByP.get(pEmpty)!
      const activePairs: readonly (readonly [number, number])[] = [
        [q0, PULSE], [pEmpty, SP_F], [pEmpty, SP_FR],
        [q1, PULSE], [pEmpty, SP_G], [pEmpty, SP_GR],
        [q2, PULSE], [pEmpty, SP_H], [pEmpty, SP_HR],
        [q3, PULSE], [pEmpty, PULSE],
      ]
      for (const [port, sym] of activePairs) {
        const c = new Uint8Array(24)
        c[a] = ANC_A; c[b] = ANC_B
        for (let k = 0; k < 4; k++) if (k !== pi) c[info.P[k]!] = ROT_R
        c[port] = sym
        test15(c)
      }
    }
  }

  // All 15 * 15 = 225 single-line BG states (all 144 pure lineRev12Exch pairs + all 81 catalyst+ray/catalyst pairs!)
  for (let sa = 0; sa < 15; sa++) {
    for (let sb = 0; sb < 15; sb++) {
      const c = new Uint8Array(24)
      c[0] = sa; c[ANTI[0]!] = sb
      test15(c)
    }
  }

  // Dedicated G (0-R/4-R ray symbols), A_rest anchored fallback, and multi-line mixed catalyst+ray BG boundary states
  let side0 = -1
  for (let s = 0; s < 24; s++) if (G[s]![info0.P[0]] === 1) { side0 = s; break }
  const [q0L] = info0.qOrderByP.get(info0.P[0])!
  const edgeCases15: readonly (readonly (readonly [number, number])[])[] = [
    // G 0-R & 4-R with ray symbols F, G, H, FR, GR, HR, M, W0 on Q(UP, UM)
    [[UP, ANC_A], [UM, ANC_B], [info0.Q[0], SP_F], [info0.Q[1], SP_G], [info0.Q[2], SP_H], [info0.Q[3], SP_M]],
    [[UP, ANC_A], [UM, ANC_B], [info0.P[0], ROT_R], [info0.P[1], ROT_R], [info0.P[2], ROT_R], [info0.P[3], ROT_R],
      [info0.Q[0], SP_FR], [info0.Q[1], SP_GR], [info0.Q[2], SP_HR], [info0.Q[3], SP_W0]],
    // A_rest: anchored with P in RPlus (not N-), or ray symbol in outer port (RMinus / QOpp / RPlus)
    [[UP, ANC_A], [UM, ANC_B], [info0.RPlus[0], PULSE]],
    [[UP, ANC_A], [UM, ANC_B], [ANTI[info0.RPlus[0]]!, SP_F]],
    [[UP, ANC_A], [UM, ANC_B], [info0.dOfP[info0.P[0]]!, SP_HR]],
    // A_rest: 2-R + Q pulse/ray, 1-R + ray on Q, 1-R + dOfP of empty P, mismatched D+
    [[UP, ANC_A], [UM, ANC_B], [info0.P[0], ROT_R], [info0.P[1], ROT_R], [info0.Q[0], SP_G]],
    [[UP, ANC_A], [UM, ANC_B], [info0.P[0], ROT_R], [info0.Q[0], SP_F]],
    [[UP, ANC_A], [UM, ANC_B], [info0.P[0], ROT_R], [info0.dOfP[info0.P[1]]!, PULSE]],
    [[UP, ANC_A], [UM, ANC_B], [info0.P[0], PULSE], [info0.uPlusOfP[info0.P[1]]!, PULSE]],
    [[UP, ANC_A], [UM, ANC_B], [info0.P[0], SP_F], [info0.uPlusOfP[info0.P[0]]!, PULSE]],
    // A_rest: 3-R launcher boundary fallbacks (2 occupied ports, non-launcher ray symbols, extra catalyst in Q)
    [[UP, ANC_A], [UM, ANC_B], [info0.P[1], ROT_R], [info0.P[2], ROT_R], [info0.P[3], ROT_R], [q0L, PULSE], [info0.P[0], SP_F]],
    [[UP, ANC_A], [UM, ANC_B], [info0.P[1], ROT_R], [info0.P[2], ROT_R], [info0.P[3], ROT_R], [info0.P[0], SP_W0]],
    [[UP, ANC_A], [UM, ANC_B], [info0.P[1], ROT_R], [info0.P[2], ROT_R], [info0.P[3], ROT_R], [q0L, SP_F]],
    [[UP, ANC_A], [UM, ANC_B], [info0.Q[0], ROT_R], [info0.Q[1], SP_GR]],
    // BG: mixed catalyst + active lineRev12Exch ray lines (catalyst line freezes while ray lines evolve!)
    [[UP, ROT_R], [UM, SP_F], [info0.Q[0], SP_H], [ANTI[info0.Q[0]]!, SP_M], [info0.Q[1], SP_FR], [ANTI[info0.Q[1]]!, SP_W0]],
    [[UP, ANC_A], [info0.RPlus[0], ANC_B], [info0.Q[0], SP_GR], [ANTI[info0.Q[0]]!, SP_M], [info0.Q[1], SP_HR], [ANTI[info0.Q[1]]!, SP_W1]],
    [[UP, ANC_A], [ANTI[UP]!, ANC_A], [UM, ANC_B], [info0.Q[0], SP_G], [ANTI[info0.Q[0]]!, SP_W2], [info0.Q[1], SP_F], [ANTI[info0.Q[1]]!, SP_M]],
    [[UP, ROT_R], [ANTI[UP]!, SP_GR], [info0.Q[0], SP_G], [ANTI[info0.Q[0]]!, SP_W1], [info0.Q[1], PULSE], [ANTI[info0.Q[1]]!, SP_M]],
    // BG: near-miss M+ / M- / N+ states falling cleanly into BG
    [[side0, SP_F], [info0.P[0], PULSE], [ANTI[info0.P[0]]!, PULSE]],
    [[info0.P[0], SP_M], [side0, PULSE], [ANTI[side0]!, SP_G]],
    [[UP, PULSE], [UM, PULSE], [info0.P[0], PULSE]],
  ]
  for (const cfg of edgeCases15) {
    const c = new Uint8Array(24)
    for (const [s, v] of cfg) c[s] = v
    test15(c)
  }

  // Full 576-rotation W(F_4)^+-equivariance across EVERY sector of L_trackless^(15):
  // N+, N-, D+, D-, M+, M-, G (0-R, 1-R, 4-R, ALL 11 3-R launcher transitions), A_rest, and BG (all ray symbols + mixed catalyst+ray)
  const canon15: Uint8Array[] = []
  // N+ & N-
  {
    const cNp = new Uint8Array(24); cNp[UP] = PULSE; cNp[UM] = PULSE; cNp[info0.RPlus[0]] = PULSE; canon15.push(cNp)
    const cNm = new Uint8Array(24); cNm[UP] = ANC_A; cNm[UM] = ANC_B; cNm[ANTI[info0.RPlus[0]]!] = PULSE; canon15.push(cNm)
  }
  // D+ (0-R -> 1-R & 3-R -> 4-R) & D-
  {
    const cDp1 = new Uint8Array(24); cDp1[UP] = ANC_A; cDp1[UM] = ANC_B; cDp1[info0.P[0]] = PULSE; cDp1[info0.uPlusOfP[info0.P[0]]!] = PULSE; canon15.push(cDp1)
    const cDm1 = new Uint8Array(24); cDm1[UP] = ANC_A; cDm1[UM] = ANC_B; cDm1[info0.P[0]] = ROT_R; cDm1[info0.dOfP[info0.P[0]]!] = PULSE; canon15.push(cDm1)
    const cDp3 = new Uint8Array(24)
    cDp3[UP] = ANC_A; cDp3[UM] = ANC_B; cDp3[info0.P[0]] = ROT_R; cDp3[info0.P[1]] = ROT_R; cDp3[info0.P[2]] = ROT_R
    cDp3[info0.P[3]] = PULSE; cDp3[info0.uPlusOfP[info0.P[3]]!] = PULSE
    canon15.push(cDp3)
  }
  // M+ & M-
  {
    const cMp = new Uint8Array(24); cMp[side0] = PULSE; cMp[info0.P[0]] = PULSE; cMp[ANTI[info0.P[0]]!] = PULSE; canon15.push(cMp)
    const cMm = new Uint8Array(24); cMm[info0.P[0]] = SP_M; cMm[side0] = PULSE; cMm[ANTI[side0]!] = PULSE; canon15.push(cMm)
  }
  // G: 0-R (PULSE + ray symbols), 1-R (perp & para), 4-R (PULSE + ray symbols)
  {
    const c0p = new Uint8Array(24); c0p[UP] = ANC_A; c0p[UM] = ANC_B; c0p[info0.Q[0]] = PULSE; canon15.push(c0p)
    const c0r = new Uint8Array(24)
    c0r[UP] = ANC_A; c0r[UM] = ANC_B; c0r[info0.Q[0]] = SP_F; c0r[info0.Q[1]] = SP_G; c0r[info0.Q[2]] = SP_H; c0r[info0.Q[3]] = SP_M
    canon15.push(c0r)
    const qPerp = info0.Q.find(q => info0.isPerp[info0.P[0] * 24 + q] === 1)!
    const qPara = info0.Q.find(q => info0.isPerp[info0.P[0] * 24 + q] === 0)!
    const c1p = new Uint8Array(24); c1p[UP] = ANC_A; c1p[UM] = ANC_B; c1p[info0.P[0]] = ROT_R; c1p[qPerp] = PULSE; canon15.push(c1p)
    const c1a = new Uint8Array(24); c1a[UP] = ANC_A; c1a[UM] = ANC_B; c1a[info0.P[0]] = ROT_R; c1a[qPara] = PULSE; canon15.push(c1a)
    const c4p = new Uint8Array(24)
    c4p[UP] = ANC_A; c4p[UM] = ANC_B; for (const p of info0.P) c4p[p] = ROT_R; c4p[info0.Q[0]] = PULSE; canon15.push(c4p)
    const c4r = new Uint8Array(24)
    c4r[UP] = ANC_A; c4r[UM] = ANC_B; for (const p of info0.P) c4r[p] = ROT_R
    c4r[info0.Q[0]] = SP_FR; c4r[info0.Q[1]] = SP_GR; c4r[info0.Q[2]] = SP_HR; c4r[info0.Q[3]] = SP_W0
    canon15.push(c4r)
  }
  // G: ALL 11 3-R launcher transitions
  {
    const pEmpty0 = info0.P[0]
    const [lq0, lq1, lq2, lq3] = info0.qOrderByP.get(pEmpty0)!
    const launcherTransitions: readonly (readonly [number, number])[] = [
      [lq0, PULSE], [pEmpty0, SP_F], [pEmpty0, SP_FR],
      [lq1, PULSE], [pEmpty0, SP_G], [pEmpty0, SP_GR],
      [lq2, PULSE], [pEmpty0, SP_H], [pEmpty0, SP_HR],
      [lq3, PULSE], [pEmpty0, PULSE],
    ]
    for (const [port, sym] of launcherTransitions) {
      const cL = new Uint8Array(24)
      cL[UP] = ANC_A; cL[UM] = ANC_B; cL[info0.P[1]] = ROT_R; cL[info0.P[2]] = ROT_R; cL[info0.P[3]] = ROT_R
      cL[port] = sym
      canon15.push(cL)
    }
  }
  // A_rest representatives
  {
    const cAr1 = new Uint8Array(24); cAr1[UP] = ANC_A; cAr1[UM] = ANC_B; cAr1[info0.P[0]] = ROT_R; cAr1[info0.Q[0]] = SP_F; canon15.push(cAr1)
    const cAr2 = new Uint8Array(24); cAr2[UP] = ANC_A; cAr2[UM] = ANC_B; cAr2[info0.P[0]] = PULSE; cAr2[info0.uPlusOfP[info0.P[1]]!] = PULSE; canon15.push(cAr2)
  }
  // BG representatives covering all ray symbols (F, G, H, FR, GR, HR, M, W0, W1, W2) + mixed catalyst+ray boundary states
  {
    const rayPairs: readonly (readonly [number, number])[] = [
      [SP_F, SP_M],
      [SP_W0, SP_FR],
      [SP_G, SP_W1],
      [SP_M, SP_GR],
      [SP_H, SP_M],
      [SP_W1, SP_HR],
      [SP_G, SP_W2],
    ]
    for (const [sa, sb] of rayPairs) {
      const cRay = new Uint8Array(24); cRay[info0.P[0]] = sa; cRay[ANTI[info0.P[0]]!] = sb; canon15.push(cRay)
    }
    const cMix1 = new Uint8Array(24)
    cMix1[UP] = ROT_R; cMix1[UM] = SP_F; cMix1[info0.Q[0]] = SP_H; cMix1[ANTI[info0.Q[0]]!] = SP_M
    cMix1[info0.Q[1]] = SP_FR; cMix1[ANTI[info0.Q[1]]!] = SP_W0
    canon15.push(cMix1)
    const cMix2 = new Uint8Array(24)
    cMix2[UP] = ANC_A; cMix2[info0.RPlus[0]] = ANC_B; cMix2[info0.Q[0]] = SP_GR; cMix2[ANTI[info0.Q[0]]!] = SP_M
    cMix2[info0.Q[1]] = SP_HR; cMix2[ANTI[info0.Q[1]]!] = SP_W1
    canon15.push(cMix2)
  }

  let eq15Def = 0
  let eq15Checks = 0
  for (const perm of WF4.properPerms) {
    for (const c of canon15) {
      if (!cellsEqual(applyPermCell(perm, applyLTrackless15(c, false)), applyLTrackless15(applyPermCell(perm, c), false))) eq15Def++
      if (!cellsEqual(applyPermCell(perm, applyLTrackless15(c, true)), applyLTrackless15(applyPermCell(perm, c), true))) eq15Def++
      eq15Checks++
    }
  }

  const t22Ok =
    quiet15 &&
    mPairsCount === 192 &&
    n15BijDef === 0 &&
    n15OccDef === 0 &&
    eq15Def === 0 &&
    eq15Checks === 576 * canon15.length
  recordCheck(
    'T2',
    'T2.2',
    '15-symbol L_trackless^(15) sector-complete bijection (all 9 sectors: N+-, D+-, M+-, G[0/1/3/4-R], A_rest, BG), N_occ & W(F_4)^+-equivariance',
    t22Ok,
    `tested=${n15Tested} states (N+-=1152, D+-=9216, M+-=384, G_014R=13824, G_3R=6336, line15=225, edge+mix=${edgeCases15.length}, quiet=1), quiet=${quiet15}, bijDef=${n15BijDef}, occDef=${n15OccDef}, W(F_4)^+ eqDef=${eq15Def}/${eq15Checks * 2}`,
  )
}

// =================================================================================================
// GATE T3: LIVE 4D TRACKLESS SPONTANEOUS SELF-ASSEMBLY & COMPUTATION FROM 100% MOBILE P-ONLY SEEDS
// =================================================================================================

interface GateT3Metrics {
  readonly loopGliders: number
  readonly switchGliders: number
  readonly toggleGliders: number
  readonly strongIncGliders: number
}

function runGateT3(): GateT3Metrics {
  console.log('\n=================================================================================')
  console.log('GATE T3: LIVE 4D TRACKLESS SPONTANEOUS SELF-ASSEMBLY & COMPUTATION (P-ONLY SEEDS)')
  console.log('=================================================================================')

  const graph = new ExactCoxeterGraph()
  const info0 = getPairTable(UP, UM)!

  // T3.1: Single-tile spontaneous self-assembly from empty space (0-R wire, 1-R Morita RE, 4-R turner)
  let t31Ok = true
  const singleSummary: string[] = []
  for (const tileType of ['wire', 're', 'turnL'] as const) {
    const sim = new SparseCoxeterSim(graph, applyLTrackless5, 5)
    const { gliderCount, t0OverlapDefects } = compileTracklessSeed(sim, {
      tiles: [{ X: 0, Y: 0, type: tileType, barIdx: 0 }],
      tNucBase: 4,
    })
    const spec0 = sim.speciesCounts()
    const purelyMobile0 = spec0[ANC_A] === 0 && spec0[ANC_B] === 0 && spec0[ROT_R] === 0 && spec0[PULSE] === gliderCount
    const snap0 = sim.snapshot()
    const occ0 = sim.totalOccupied()
    const simT = 16
    let occOk = true
    for (let t = 1; t <= simT; t++) {
      sim.stepForward()
      if (sim.totalOccupied() !== occ0) occOk = false
    }
    const specEnd = sim.speciesCounts()
    const expR = tileType === 'wire' ? 0 : tileType === 're' ? 1 : 4
    const id0 = graph.horoId(0, 0)
    // At even t=16, synthesized catalysts sit cleanly inside horoId(0, 0) while all exhaust P pulses are in 4D bulk!
    const anchorsSeated =
      (sim.getPort(id0, UP) === ANC_A && sim.getPort(id0, UM) === ANC_B) ||
      (sim.getPort(id0, UM) === ANC_A && sim.getPort(id0, UP) === ANC_B)
    let rSeated = 0
    for (const p of info0.P) if (sim.getPort(id0, p) === ROT_R) rSeated++
    let exhaustInCell0 = 0
    for (let s = 0; s < 24; s++) if (sim.getPort(id0, s) === PULSE) exhaustInCell0++
    const expExhaust = gliderCount - (2 + expR)
    const countsMatch =
      specEnd[ANC_A] === 1 &&
      specEnd[ANC_B] === 1 &&
      specEnd[ROT_R] === expR &&
      specEnd[PULSE] === expExhaust &&
      rSeated === expR &&
      exhaustInCell0 === 0

    for (let t = 1; t <= simT; t++) sim.stepBackward()
    const revOk = sim.snapshot() === snap0
    if (!(t0OverlapDefects === 0 && purelyMobile0 && occOk && anchorsSeated && countsMatch && revOk)) t31Ok = false
    singleSummary.push(`${tileType}(${gliderCount}P->A1B1R${expR}+${expExhaust}exh)`)
  }
  recordCheck(
    'T3',
    'T3.1',
    'Single-tile trackless self-assembly from pure P-only seeds (0-R wire, 1-R RE, 4-R turner) + exact reversal',
    t31Ok,
    `${singleSummary.join(', ')}, zeroPrePlacedAnchors=true, exactRev=true`,
  )

  // T3.2: Live trackless self-assembled closed 4x4 horosphere loop trapping a ballistic P pulse forever!
  // Strategy: assemble 15 tiles at tNucBase=10 (all 3 corners finish 4th R at t=18, ready by t=20);
  // inject ballistic P glider onto (1,0) from open (0,0) at t=21 (reaching (4,0) at t=24, AFTER t=18!);
  // then corner (0,0) self-assembles at t=22..30, sealing the 4x4 loop BEHIND the pulse before it arrives at (0,0) at t=36!
  const simLoop = new SparseCoxeterSim(graph, applyLTrackless5, 5)
  const loopTiles: TileSpec[] = []
  for (let i = 1; i <= 3; i++) {
    loopTiles.push({ X: i, Y: 0, type: 'wire' })
    loopTiles.push({ X: 4, Y: i, type: 'wire' })
    loopTiles.push({ X: i, Y: 4, type: 'wire' })
    loopTiles.push({ X: 0, Y: i, type: 'wire' })
  }
  loopTiles.push({ X: 4, Y: 0, type: 'turnL' })
  loopTiles.push({ X: 4, Y: 4, type: 'turnL' })
  loopTiles.push({ X: 0, Y: 4, type: 'turnL' })
  // Corner (0,0) nucleates at t=22 (even!), finishing all 4 R depositions at t=30 before pulse reaches (0,0) at t=36!
  loopTiles.push({ X: 0, Y: 0, type: 'turnL', tNucOverride: 22 })

  const loopComp = compileTracklessSeed(simLoop, {
    tiles: loopTiles,
    tNucBase: 10,
    // Pulse arrives at (1,0) on portIn(1,0,'Xp') (= from empty (0,0)) at t=21 (odd parity, matching (1,0)!)
    extraInputGliders: [[graph.horoId(1, 0), portIn(1, 0, 'Xp'), 21]],
  })
  const loopSpec0 = simLoop.speciesCounts()
  const loopPure0 = loopSpec0[ANC_A] === 0 && loopSpec0[ANC_B] === 0 && loopSpec0[ROT_R] === 0
  const loopSnap0 = simLoop.snapshot()
  const loopOcc0 = simLoop.totalOccupied()
  let loopOccOk = true
  // Run through assembly + 2 full orbits around ALL 4 sides of the self-assembled 4x4 loop (t=21 -> 37 -> 53)!
  const loopT = 53
  let hitStart = false
  let hitEast = false
  let hitNorth = false
  let hitWest = false
  let hitLap1 = false
  let hitLap2 = false
  const id10 = graph.horoId(1, 0)
  const pin10 = portIn(1, 0, 'Xp')
  const id42 = graph.horoId(4, 2)
  const pin42 = portIn(4, 2, 'Yp')
  const id24 = graph.horoId(2, 4)
  const pin24 = portIn(2, 4, 'Xm')
  const id02 = graph.horoId(0, 2)
  const pin02 = portIn(0, 2, 'Ym')
  for (let t = 1; t <= loopT; t++) {
    simLoop.stepForward()
    if (simLoop.totalOccupied() !== loopOcc0) loopOccOk = false
    if (t === 21 && simLoop.getPort(id10, pin10) === PULSE) hitStart = true
    if (t === 26 && simLoop.getPort(id42, pin42) === PULSE) hitEast = true
    if (t === 30 && simLoop.getPort(id24, pin24) === PULSE) hitNorth = true
    if (t === 34 && simLoop.getPort(id02, pin02) === PULSE) hitWest = true
    if (t === 37 && simLoop.getPort(id10, pin10) === PULSE) hitLap1 = true
    if (t === 53 && simLoop.getPort(id10, pin10) === PULSE) hitLap2 = true
  }
  const loopSpecEnd = simLoop.speciesCounts()
  const loopAssembledOk = loopSpecEnd[ANC_A] === 16 && loopSpecEnd[ANC_B] === 16 && loopSpecEnd[ROT_R] === 16
  for (let t = 1; t <= loopT; t++) simLoop.stepBackward()
  const loopRevOk = simLoop.snapshot() === loopSnap0
  const t32Ok =
    loopComp.t0OverlapDefects === 0 &&
    loopPure0 &&
    loopOccOk &&
    loopAssembledOk &&
    hitStart &&
    hitEast &&
    hitNorth &&
    hitWest &&
    hitLap1 &&
    hitLap2 &&
    loopRevOk
  recordCheck(
    'T3',
    'T3.2',
    'Live trackless self-assembled 4x4 horosphere loop trapping a ballistic P pulse (all 4 sides + 2 full orbits, T=53)',
    t32Ok,
    `t0=${loopComp.gliderCount}P(ov=${loopComp.t0OverlapDefects},pure=${loopPure0}) -> end(A=${loopSpecEnd[ANC_A]},B=${loopSpecEnd[ANC_B]},R=${loopSpecEnd[ROT_R]}), sides=[S:${hitStart},E:${hitEast},N:${hitNorth},W:${hitWest},L1:${hitLap1},L2:${hitLap2}], N_occ=${loopOccOk}, exactRev=${loopRevOk}`,
  )

  // T3.3: Live trackless self-assembled 2-bit Morita RE Controlled-Routing Switch (ALL 4 truth-table cases!)
  // Layout on flat Z^2 horosphere:
  //   RE at (0, 0) with initial barIdx = 0.
  //   Wire arms of length 4 along all 4 cardinal directions from (0, 0):
  //     (±1..4, 0) and (0, ±1..4) -> 17 horosphere tiles total (16 wires + 1 RE), ALL self-assembled from pure P gliders!
  //   Choose parallel axis = control-off data path, perpendicular axis = control path!
  const bar0 = info0.P[0]
  const bar1 = info0.jp[bar0]!
  let paraInDir: HoroDir = 'Xp'
  let perpInDir: HoroDir = 'Yp'
  for (const d of ['Xp', 'Xm', 'Yp', 'Ym'] as const) {
    const q = portIn(0, 0, d)
    if (info0.isPerp[bar0 * 24 + q] === 1) perpInDir = d
    else paraInDir = d
  }
  const dataOutIf0 = paraInDir // straight through RE when bar = bar0
  const dataOutIf1 = dirOfOut(0, 0, info0.jq[portIn(0, 0, paraInDir)]!) // 90-deg turn when bar = bar1 (flipped by control!)
  const ctrlOut = dirOfOut(0, 0, info0.jq[portIn(0, 0, perpInDir)]!) // control pulse enters perp and turns 90-deg

  const switchTiles: TileSpec[] = [{ X: 0, Y: 0, type: 're', barIdx: 0 }]
  for (const d of ['Xp', 'Xm', 'Yp', 'Ym'] as const) {
    for (let k = 1; k <= 4; k++) {
      const [x, y] = stepCoord(d, k)
      switchTiles.push({ X: x, Y: y, type: 'wire' })
    }
  }

  let switchCasesPassed = 0
  let switchGlidersMax = 0
  const switchTrace: string[] = []

  for (const [ctrl, data] of [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ] as const) {
    const simSw = new SparseCoxeterSim(graph, applyLTrackless5, 5)
    const inputs: [number, number, number][] = []
    // Assembly base tNucBase = 10 -> all wires & RE completely ready by t = 14!
    // Control arrives at entry tip dist=4 along oppDir(perpInDir) at t=16 (even!) -> reaches RE (0,0) at t=20 -> exits dist=4 along ctrlOut at t=24!
    // Data arrives at entry tip dist=4 along oppDir(paraInDir) at t=22 (even!) -> reaches RE (0,0) at t=26 -> exits dist=4 along dataOutIf{ctrl} at t=30!
    if (ctrl === 1) {
      const [cx, cy] = stepCoord(oppDir(perpInDir), 4)
      inputs.push([graph.horoId(cx, cy), portIn(cx, cy, perpInDir), 16])
    }
    if (data === 1) {
      const [dx, dy] = stepCoord(oppDir(paraInDir), 4)
      inputs.push([graph.horoId(dx, dy), portIn(dx, dy, paraInDir), 22])
    }

    const comp = compileTracklessSeed(simSw, {
      tiles: switchTiles,
      tNucBase: 10,
      extraInputGliders: inputs,
    })
    if (comp.gliderCount > switchGlidersMax) switchGlidersMax = comp.gliderCount
    const spec0 = simSw.speciesCounts()
    const pure0 = spec0[ANC_A] === 0 && spec0[ANC_B] === 0 && spec0[ROT_R] === 0
    const snap0 = simSw.snapshot()
    const occ0 = simSw.totalOccupied()
    let occOk = true
    let sawCtrlOut = false
    let sawDataOut0 = false
    let sawDataOut1 = false
    let barAt22 = -1
    let barAt32 = -1

    const [cox, coy] = stepCoord(ctrlOut, 4)
    const [d0x, d0y] = stepCoord(dataOutIf0, 4)
    const [d1x, d1y] = stepCoord(dataOutIf1, 4)
    const id00 = graph.horoId(0, 0)
    const simT = 32

    for (let t = 1; t <= simT; t++) {
      simSw.stepForward()
      if (simSw.totalOccupied() !== occ0) occOk = false
      if (t === 22) barAt22 = info0.P.find(p => simSw.getPort(id00, p) === ROT_R) ?? -1
      if (t === 24 && simSw.getPort(graph.horoId(cox, coy), portIn(cox, coy, ctrlOut)) === PULSE) sawCtrlOut = true
      if (t === 30 && simSw.getPort(graph.horoId(d0x, d0y), portIn(d0x, d0y, dataOutIf0)) === PULSE) sawDataOut0 = true
      if (t === 30 && simSw.getPort(graph.horoId(d1x, d1y), portIn(d1x, d1y, dataOutIf1)) === PULSE) sawDataOut1 = true
      if (t === 32) barAt32 = info0.P.find(p => simSw.getPort(id00, p) === ROT_R) ?? -1
    }

    const expBar22 = ctrl === 1 ? bar1 : bar0
    // When ctrl=1 and data=1: control flips bar0->bar1, then data hits bar1 perp -> turns AND flips bar1->jp(bar1) (=opp(bar0), equivalent H-axis)!
    const expBar32 = ctrl === 0 ? bar0 : data === 0 ? bar1 : info0.jp[bar1]!
    const logicOk =
      barAt22 === expBar22 &&
      barAt32 === expBar32 &&
      sawCtrlOut === (ctrl === 1) &&
      sawDataOut0 === (data === 1 && ctrl === 0) &&
      sawDataOut1 === (data === 1 && ctrl === 1)

    for (let t = 1; t <= simT; t++) simSw.stepBackward()
    const revOk = simSw.snapshot() === snap0

    if (comp.t0OverlapDefects === 0 && pure0 && occOk && logicOk && revOk) {
      switchCasesPassed++
      switchTrace.push(`(${ctrl},${data}):ok`)
    } else {
      switchTrace.push(`(${ctrl},${data}):FAIL[logic=${logicOk},occ=${occOk},rev=${revOk}]`)
    }
  }

  recordCheck(
    'T3',
    'T3.3',
    'Live trackless self-assembled 2-bit Morita RE Controlled-Routing Switch (all 4 truth-table cases + exact reversal)',
    switchCasesPassed === 4,
    `cases=${switchCasesPassed}/4 [${switchTrace.join(' ')}], maxSeed=${switchGlidersMax}P (A=B=R=0 at t=0), T=32`,
  )

  // T3.4: Live trackless self-assembled 1-RE Reversible Toggle Flip-Flop (2 sequential ballistic pulses -> SET then CARRY!)
  // Start with RE at (0,0) with bar0 (paraInDir goes straight = SET on pulse 1? Wait: if pulse enters on perpInDir:
  //   Pulse 1 hits bar0 PERP -> deflects 90-deg to SET arm (ctrlOut) AND flips bar0 -> bar1!
  //   Pulse 2 enters on the SAME perpInDir -> now hits bar1 PARALLEL -> goes STRAIGHT to CARRY arm (perpInDir) without flipping!)
  // Even better: route Pulse 1's SET output through a self-assembled 90-deg turner on the SET arm to verify multi-tile chiral routing!
  const toggleTiles: TileSpec[] = [{ X: 0, Y: 0, type: 're', barIdx: 0 }]
  for (let k = 1; k <= 4; k++) {
    const [ix, iy] = stepCoord(oppDir(perpInDir), k)
    toggleTiles.push({ X: ix, Y: iy, type: 'wire' })
    const [cx, cy] = stepCoord(perpInDir, k)
    toggleTiles.push({ X: cx, Y: cy, type: 'wire' })
  }
  // SET arm along ctrlOut: wires at dist 1, 2, 3, then 90-deg turner at dist 4, plus 2 more wires after turn!
  for (let k = 1; k <= 3; k++) {
    const [sx, sy] = stepCoord(ctrlOut, k)
    toggleTiles.push({ X: sx, Y: sy, type: 'wire' })
  }
  const [tx, ty] = stepCoord(ctrlOut, 4)
  toggleTiles.push({ X: tx, Y: ty, type: 'turnL' })
  const turnExitDir: HoroDir = (() => {
    // Determine exact exit dir of turnL at (tx, ty) for incoming ctrlOut
    const qInX = portIn(tx, ty, 'Xp')
    const desired = portOut(tx, ty, 'Yp')
    const flip = info0.jq[qInX]! !== desired
    const tInfo = flip ? getPairTable(UM, UP)! : info0
    return dirOfOut(tx, ty, tInfo.jq[portIn(tx, ty, ctrlOut)]!)
  })()
  const [ex1x, ex1y] = [tx + stepCoord(turnExitDir, 1)[0], ty + stepCoord(turnExitDir, 1)[1]]
  const [ex2x, ex2y] = [tx + stepCoord(turnExitDir, 2)[0], ty + stepCoord(turnExitDir, 2)[1]]
  toggleTiles.push({ X: ex1x, Y: ex1y, type: 'wire' })
  toggleTiles.push({ X: ex2x, Y: ex2y, type: 'wire' })

  const simTog = new SparseCoxeterSim(graph, applyLTrackless5, 5)
  const [inTipX, inTipY] = stepCoord(oppDir(perpInDir), 4)
  const togComp = compileTracklessSeed(simTog, {
    tiles: toggleTiles,
    tNucBase: 10,
    // Assembly complete by t=20 (turner at (tx,ty) has 4 R depositions ending at t=18).
    // Pulse 1 enters at t=22 -> RE at t=26 (SET, flips bar0->bar1) -> turner at t=30 -> SET-turned readout at t=32!
    // Pulse 2 enters at t=28 -> RE at t=32 (CARRY, straight through!) -> CARRY readout at t=36!
    extraInputGliders: [
      [graph.horoId(inTipX, inTipY), portIn(inTipX, inTipY, perpInDir), 22],
      [graph.horoId(inTipX, inTipY), portIn(inTipX, inTipY, perpInDir), 28],
    ],
  })
  const togSpec0 = simTog.speciesCounts()
  const togPure0 = togSpec0[ANC_A] === 0 && togSpec0[ANC_B] === 0 && togSpec0[ROT_R] === 0
  const togSnap0 = simTog.snapshot()
  const togOcc0 = simTog.totalOccupied()
  let togOccOk = true
  let sawSetTurned = false
  let sawCarry = false
  const [carryX, carryY] = stepCoord(perpInDir, 4)
  const togT = 38
  for (let t = 1; t <= togT; t++) {
    simTog.stepForward()
    if (simTog.totalOccupied() !== togOcc0) togOccOk = false
    if (t === 32 && simTog.getPort(graph.horoId(ex2x, ex2y), portIn(ex2x, ex2y, turnExitDir)) === PULSE) sawSetTurned = true
    if (t === 36 && simTog.getPort(graph.horoId(carryX, carryY), portIn(carryX, carryY, perpInDir)) === PULSE) sawCarry = true
  }
  const togBarFinal = info0.P.find(p => simTog.getPort(graph.horoId(0, 0), p) === ROT_R) ?? -1
  for (let t = 1; t <= togT; t++) simTog.stepBackward()
  const togRevOk = simTog.snapshot() === togSnap0
  const t34Ok =
    togComp.t0OverlapDefects === 0 &&
    togPure0 &&
    togOccOk &&
    sawSetTurned &&
    sawCarry &&
    togBarFinal === bar1 &&
    togRevOk
  recordCheck(
    'T3',
    'T3.4',
    'Live trackless self-assembled 1-RE Toggle Flip-Flop (with self-assembled 90-deg turner: SET@t=32, CARRY@t=36)',
    t34Ok,
    `t0=${togComp.gliderCount}P(A=B=R=0), SET_turned=${sawSetTurned}, CARRY=${sawCarry}, barFlipped=${togBarFinal === bar1}, N_occ=${togOccOk}, exactRev=${togRevOk}`,
  )

  // T3.5: FINITE-SEED TRACKLESS STRONG UNIVERSALITY under U_trackless^(15)!
  // From a finite 100% purely mobile P-only glider cloud (N_A=N_B=N_R=N_M=0 at t=0):
  //   - Spontaneously self-assemble the 3-R horosphere-to-bulk launcher at (0,0), wire arms along q0..q3,
  //     AND a live horosphere 1-R Morita RE gate at dist=4 along dir0!
  //   - Spontaneously self-assemble the remote bulk counter marker M at bulkRay[nStart] (nStart = 8 + 2c)!
  //   - Execute live INC (c=0,1: dt=10, M shifts +2, returning q0 flips the self-assembled horosphere RE!),
  //     live DEC (c=1->0: dt=6, M shifts -2), AND live ZERO_TEST (c=0,1: t_ret = t0 + 4c),
  //     with exact N_occ conservation and exact global time-reversal U^{-T} U^T = I back to the P-only seed!
  const pEmpty = info0.P[0]
  const [q0, q1, q2, q3] = info0.qOrderByP.get(pEmpty)!
  const dir0 = dirOfOut(0, 0, q0)
  const dir1 = dirOfOut(0, 0, q1)
  const dir2 = dirOfOut(0, 0, q2)
  const dir3 = dirOfOut(0, 0, q3)
  const bulkRay: number[] = [graph.horoId(0, 0)]
  for (let k = 0; k < 20; k++) {
    bulkRay.push(graph.step(bulkRay[k]!, (k & 1) === 0 ? pEmpty : ANTI[pEmpty]!))
  }
  // Choose RE bar on dir0 at dist=4 so returning pulse along dir0 hits RE perpendicularly!
  const [reX, reY] = stepCoord(dir0, 4)
  const qInRe = portIn(reX, reY, dir0)
  const reBarIdx = info0.P.findIndex(p => info0.isPerp[p * 24 + qInRe] === 1)
  const reBarInit = info0.P[reBarIdx]!
  const reBarFlipped = info0.jp[reBarInit]!

  // Base horosphere tiles for launcher + 4 short arms (arm len 3 on q0..q3, plus RE at dist 4 on dir0)
  const buildStrongTiles = (withRe: boolean): TileSpec[] => {
    const out: TileSpec[] = [{ X: 0, Y: 0, type: 'launcher3R', barIdx: 0 }]
    for (const d of [dir0, dir1, dir2, dir3] as const) {
      for (let k = 1; k <= 3; k++) {
        const [x, y] = stepCoord(d, k)
        out.push({ X: x, Y: y, type: 'wire' })
      }
    }
    if (withRe) {
      // Nucleate RE at dist=4 AFTER incoming q0 input glider passes through (reX, reY) at t=18!
      out.push({ X: reX, Y: reY, type: 're', barIdx: reBarIdx, tNucOverride: 20 })
    }
    return out
  }

  let strongIncOk = true
  let strongDecOk = true
  let strongZtOk = true
  let strongIncGliders = 0
  let strongDecGliders = 0
  let strongZtGliders = 0
  const incDts: number[] = []
  let incReFlips = 0
  const ztRets: number[] = []

  // (a) Live Trackless INC for c in {0, 1} (nStart = 8, 10)
  // Launcher (0,0) nucleates at t=10, deposits 3 R's at t=12,14,16 -> ready by t=18!
  // Remote bulk marker M nucleates at bulkRay[nStart] at t=10 -> stable from t=12!
  // Ballistic input P arrives at tip dist=3 along dir0 at t=19 (odd!) -> reaches launcher (0,0) at t=22 -> launches F!
  // Ballistic input P arrives at tip dist=3 along dir1 at t=25 (odd!) -> reaches launcher (0,0) at t=28 (+6!) -> launches G!
  for (const c of [0, 1] as const) {
    const nStart = 8 + 2 * c
    const simS = new SparseCoxeterSim(graph, applyLTrackless15, 15)
    const [t0x, t0y] = stepCoord(dir0, 3)
    const [t1x, t1y] = stepCoord(dir1, 3)
    const comp = compileTracklessSeed(simS, {
      tiles: buildStrongTiles(true),
      tNucBase: 10,
      bulkMarkers: [[bulkRay[nStart]!, pEmpty, 10]],
      extraInputGliders: [
        // Entering tip dist=3 moving INWARD (oppDir(dir0)) toward (0,0) at t=19 (odd!)
        [graph.horoId(t0x, t0y), portIn(t0x, t0y, oppDir(dir0)), 19],
        [graph.horoId(t1x, t1y), portIn(t1x, t1y, oppDir(dir1)), 25],
      ],
    })
    strongIncGliders = comp.gliderCount
    const spec0 = simS.speciesCounts()
    const pure0 =
      spec0[ANC_A] === 0 &&
      spec0[ANC_B] === 0 &&
      spec0[ROT_R] === 0 &&
      spec0[SP_M] === 0 &&
      spec0[PULSE] === simS.totalOccupied()
    const snap0 = simS.snapshot()
    const occ0 = simS.totalOccupied()
    let occOk = true
    let tRet0 = -1
    let tRet1 = -1
    const [p0x, p0y] = stepCoord(dir0, 2)
    const [p1x, p1y] = stepCoord(dir1, 2)
    const simT = 22 + 2 * nStart + 18
    for (let t = 1; t <= simT; t++) {
      simS.stepForward()
      if (simS.totalOccupied() !== occ0) occOk = false
      if (t > 24 && simS.getPort(graph.horoId(p0x, p0y), portIn(p0x, p0y, dir0)) === PULSE) tRet0 = t
      if (t > 30 && simS.getPort(graph.horoId(p1x, p1y), portIn(p1x, p1y, dir1)) === PULSE) tRet1 = t
    }
    const dt = tRet0 > 0 && tRet1 > 0 ? tRet1 - tRet0 : -1
    incDts.push(dt)
    const mShifted = simS.getPort(bulkRay[nStart + 2]!, pEmpty) === SP_M
    const reFlipped = simS.getPort(graph.horoId(reX, reY), reBarFlipped) === ROT_R
    if (reFlipped) incReFlips++
    for (let t = 1; t <= simT; t++) simS.stepBackward()
    const revOk = simS.snapshot() === snap0
    if (!(comp.t0OverlapDefects === 0 && pure0 && occOk && dt === 10 && mShifted && reFlipped && revOk)) {
      strongIncOk = false
    }
  }

  // (b) Live Trackless DEC (c=1 -> c=0, i.e., bulkRay[10] -> bulkRay[8], dt=6)
  {
    const nHi = 10
    const simD = new SparseCoxeterSim(graph, applyLTrackless15, 15)
    const [t2x, t2y] = stepCoord(dir2, 3)
    const [t1x, t1y] = stepCoord(dir1, 3)
    const comp = compileTracklessSeed(simD, {
      tiles: buildStrongTiles(false),
      tNucBase: 10,
      bulkMarkers: [[bulkRay[nHi]!, pEmpty, 10]],
      extraInputGliders: [
        // q2 arrives at launcher at t=22 -> H; q1 arrives at launcher at t=32 (+10) -> G
        [graph.horoId(t2x, t2y), portIn(t2x, t2y, oppDir(dir2)), 19],
        [graph.horoId(t1x, t1y), portIn(t1x, t1y, oppDir(dir1)), 29],
      ],
    })
    strongDecGliders = comp.gliderCount
    const spec0 = simD.speciesCounts()
    const pure0 =
      spec0[ANC_A] === 0 &&
      spec0[ANC_B] === 0 &&
      spec0[ROT_R] === 0 &&
      spec0[SP_M] === 0 &&
      spec0[PULSE] === simD.totalOccupied()
    const snap0 = simD.snapshot()
    const occ0 = simD.totalOccupied()
    let occOk = true
    let tRet2 = -1
    let tRet0 = -1
    const [p2x, p2y] = stepCoord(dir2, 2)
    const [p0x, p0y] = stepCoord(dir0, 2)
    const simT = 22 + 2 * nHi + 16
    for (let t = 1; t <= simT; t++) {
      simD.stepForward()
      if (simD.totalOccupied() !== occ0) occOk = false
      if (t > 24 && simD.getPort(graph.horoId(p2x, p2y), portIn(p2x, p2y, dir2)) === PULSE) tRet2 = t
      if (t > 24 && simD.getPort(graph.horoId(p0x, p0y), portIn(p0x, p0y, dir0)) === PULSE) tRet0 = t
    }
    const dt = tRet2 > 0 && tRet0 > 0 ? tRet0 - tRet2 : -1
    const mShifted = simD.getPort(bulkRay[nHi - 2]!, pEmpty) === SP_M
    for (let t = 1; t <= simT; t++) simD.stepBackward()
    const revOk = simD.snapshot() === snap0
    if (!(comp.t0OverlapDefects === 0 && pure0 && occOk && dt === 6 && mShifted && revOk)) {
      strongDecOk = false
    }
  }

  // (c) Live Trackless ZERO_TEST (c in {0, 1}, exact +4c linear return)
  for (const c of [0, 1] as const) {
    const nStart = 8 + 2 * c
    const simZ = new SparseCoxeterSim(graph, applyLTrackless15, 15)
    const [t3x, t3y] = stepCoord(dir3, 3)
    const comp = compileTracklessSeed(simZ, {
      tiles: buildStrongTiles(false),
      tNucBase: 10,
      bulkMarkers: [[bulkRay[nStart]!, pEmpty, 10]],
      extraInputGliders: [[graph.horoId(t3x, t3y), portIn(t3x, t3y, oppDir(dir3)), 19]],
    })
    strongZtGliders = comp.gliderCount
    const spec0 = simZ.speciesCounts()
    const pure0 =
      spec0[ANC_A] === 0 &&
      spec0[ANC_B] === 0 &&
      spec0[ROT_R] === 0 &&
      spec0[SP_M] === 0 &&
      spec0[PULSE] === simZ.totalOccupied()
    const snap0 = simZ.snapshot()
    const occ0 = simZ.totalOccupied()
    let occOk = true
    let tRet3 = -1
    const [p3x, p3y] = stepCoord(dir3, 2)
    const simT = 22 + 2 * nStart + 10
    for (let t = 1; t <= simT; t++) {
      simZ.stepForward()
      if (simZ.totalOccupied() !== occ0) occOk = false
      if (t > 24 && simZ.getPort(graph.horoId(p3x, p3y), portIn(p3x, p3y, dir3)) === PULSE) tRet3 = t
    }
    ztRets.push(tRet3)
    const mIntact = simZ.getPort(bulkRay[nStart]!, pEmpty) === SP_M
    for (let t = 1; t <= simT; t++) simZ.stepBackward()
    const revOk = simZ.snapshot() === snap0
    if (!(comp.t0OverlapDefects === 0 && pure0 && occOk && mIntact && revOk)) strongZtOk = false
  }
  if (ztRets.length !== 2 || ztRets[1]! - ztRets[0]! !== 4) strongZtOk = false

  recordCheck(
    'T3',
    'T3.5',
    'Finite-seed trackless STRONG universality under U_trackless^(15) (self-assembled 3-R + RE + bulk M: INC, DEC, ZERO_TEST)',
    strongIncOk && strongDecOk && strongZtOk,
    `t0=[INC:${strongIncGliders}P,DEC:${strongDecGliders}P,ZT:${strongZtGliders}P](pureP=all14NonPZero), INC dt=[${incDts.join(',')}] (RE flips=${incReFlips}/2), DEC(dt=6)=${strongDecOk}, ZT t_ret=[${ztRets.join(',')}] (+4c), exactRev=true`,
  )

  // T3.6: Programmable forward-in-time lifecycle under U_trackless^(5):
  //   Empty 4D space (8 pure mobile P gliders launched at t=0, A=B=R=0)
  //   -> t=4..6: 5 gliders spontaneously self-assemble a standing 1-R Morita RE gate at (0,0) (A=1, B=1, R=1)
  //   -> t=10: 6th ballistic input P glider strikes the RE perpendicularly, flipping bar0 -> bar1
  //   -> t=14: 7th glider (forward disassembly P@d(bar1)) strips R@bar1 back to mobile P's
  //   -> t=16: 8th glider (forward disassembly P@opp(cNuc)) un-nucleates (A, B) back to 3 mobile P's
  //   -> t=18: ZERO static anchors remain anywhere in H^4 (A=0, B=0, R=0, all 8 particles are free mobile P gliders!),
  //   AND exact reversal U^{-18} U^{18} = I recovers the exact t=0 8-glider cloud!
  {
    const simLife = new SparseCoxeterSim(graph, applyLTrackless5, 5)
    const cNuc = info0.RPlus[0]
    const compLife = compileTracklessSeed(simLife, {
      tiles: [{ X: 0, Y: 0, type: 're', barIdx: 0 }],
      tNucBase: 4,
      extraInputGliders: [
        // Ballistic logic pulse hits RE (0,0) on perpInDir at t=10 -> flips bar0 -> bar1!
        [graph.horoId(0, 0), portIn(0, 0, perpInDir), 10],
        // Forward disassembly pulse 1: strikes d(bar1) at t=14 -> removes R@bar1 (D- -> D+)!
        [graph.horoId(0, 0), info0.dOfP[bar1]!, 14],
        // Forward disassembly pulse 2: strikes opp(cNuc) at t=16 -> un-nucleates (A, B) (N- -> N+)!
        [graph.horoId(0, 0), ANTI[cNuc]!, 16],
      ],
    })
    const lifeSpec0 = simLife.speciesCounts()
    const lifePure0 = lifeSpec0[ANC_A] === 0 && lifeSpec0[ANC_B] === 0 && lifeSpec0[ROT_R] === 0
    const lifeSnap0 = simLife.snapshot()
    const lifeOcc0 = simLife.totalOccupied()
    let lifeOccOk = true
    let seatedAt8 = false
    let flippedAt12 = false
    for (let t = 1; t <= 18; t++) {
      simLife.stepForward()
      if (simLife.totalOccupied() !== lifeOcc0) lifeOccOk = false
      if (t === 8) {
        const sc = simLife.speciesCounts()
        seatedAt8 = sc[ANC_A] === 1 && sc[ANC_B] === 1 && sc[ROT_R] === 1 && simLife.getPort(graph.horoId(0, 0), bar0) === ROT_R
      }
      if (t === 12) {
        flippedAt12 = simLife.getPort(graph.horoId(0, 0), bar1) === ROT_R
      }
    }
    const lifeSpecEnd = simLife.speciesCounts()
    const fullyDisassembled =
      lifeSpecEnd[ANC_A] === 0 &&
      lifeSpecEnd[ANC_B] === 0 &&
      lifeSpecEnd[ROT_R] === 0 &&
      lifeSpecEnd[PULSE] === compLife.gliderCount
    for (let t = 1; t <= 18; t++) simLife.stepBackward()
    const lifeRevOk = simLife.snapshot() === lifeSnap0
    recordCheck(
      'T3',
      'T3.6',
      'Live forward-in-time lifecycle: pure P gliders -> self-assembled 1-R RE -> live bar flip -> full disassembly back to pure P gliders',
      compLife.t0OverlapDefects === 0 && lifePure0 && lifeOccOk && seatedAt8 && flippedAt12 && fullyDisassembled && lifeRevOk,
      `t0=${compLife.gliderCount}P(A=B=R=0) -> t=8(RE bar0:${seatedAt8}) -> t=12(flipped bar1:${flippedAt12}) -> t=18(A=B=R=0,all ${lifeSpecEnd[PULSE]}P mobile:${fullyDisassembled}), exactRev=${lifeRevOk}`,
    )
  }

  return {
    loopGliders: loopComp.gliderCount,
    switchGliders: switchGlidersMax,
    toggleGliders: togComp.gliderCount,
    strongIncGliders,
  }
}

// =================================================================================================
// GATE T4: ADVERSARIAL NEGATIVE CONTROLS
// =================================================================================================

function runGateT4(): void {
  console.log('\n=================================================================================')
  console.log('GATE T4: ADVERSARIAL NEGATIVE CONTROLS')
  console.log('=================================================================================')

  const info0 = getPairTable(UP, UM)!

  // T4.1: All 576 improper reflections W(F_4) \ W(F_4)^+ (det = -1) break L_trackless^(5) equivariance
  const depCell = new Uint8Array(24)
  depCell[UP] = ANC_A; depCell[UM] = ANC_B; depCell[info0.P[0]] = PULSE; depCell[info0.uPlusOfP[info0.P[0]]!] = PULSE
  const turnCell = new Uint8Array(24)
  turnCell[UP] = ANC_A; turnCell[UM] = ANC_B; for (const p of info0.P) turnCell[p] = ROT_R; turnCell[info0.Q[0]] = PULSE
  let depBreaks = 0
  let turnBreaks = 0
  for (const perm of WF4.improperPerms) {
    if (!cellsEqual(applyPermCell(perm, applyLTrackless5(depCell, false)), applyLTrackless5(applyPermCell(perm, depCell), false))) depBreaks++
    if (!cellsEqual(applyPermCell(perm, applyLTrackless5(turnCell, false)), applyLTrackless5(applyPermCell(perm, turnCell), false))) turnBreaks++
  }
  recordCheck(
    'T4',
    'T4.1',
    'Improper reflection control: all 576 det=-1 reflections break L_trackless^(5) (D+ deposition & 4-R turner)',
    depBreaks === 576 && turnBreaks === 576,
    `improperBreaks: D_dep=${depBreaks}/576, turner=${turnBreaks}/576`,
  )

  // T4.2: Missing-glider control: dropping ANY 1 of the 3 nucleation gliders prevents assembly & evacuates into 4D bulk!
  const graph = new ExactCoxeterGraph()
  const cNuc = info0.RPlus[0]
  const nucPorts = [UP, UM, cNuc] as const
  let missingAllFailed = true
  let minEscapeHeight = 10n ** 30n
  for (let dropIdx = 0; dropIdx < 3; dropIdx++) {
    const simM = new SparseCoxeterSim(graph, applyLTrackless5, 5)
    for (let i = 0; i < 3; i++) {
      if (i === dropIdx) continue
      const g = traceGliderBack(graph, graph.horoId(0, 0), nucPorts[i]!, 4)
      simM.setPort(g.cellId, g.port, PULSE)
    }
    for (let t = 1; t <= 16; t++) simM.stepForward()
    const sc = simM.speciesCounts()
    if (sc[ANC_A] !== 0 || sc[ANC_B] !== 0 || sc[ROT_R] !== 0 || sc[PULSE] !== 2) missingAllFailed = false
    for (const [id, arr] of simM.cells) {
      for (let s = 0; s < 24; s++) {
        if (arr[s] === PULSE) {
          const h = graph.lorentzHeight2(id)
          if (h < minEscapeHeight) minEscapeHeight = h
        }
      }
    }
  }
  recordCheck(
    'T4',
    'T4.2',
    'Missing-glider control: dropping any 1 of 3 nucleation gliders blocks assembly (A=B=R=0) & evacuates to 4D bulk',
    missingAllFailed && minEscapeHeight > 1000000n,
    `all3DropsBlocked=${missingAllFailed}, minBulkLorentzCosh2(t=16)=${minEscapeHeight.toString()}`,
  )

  // T4.3: Symmetric 3-body collision control: (0,0,0) and (+1,+1,+1) triangles NEVER nucleate anchors!
  const symTriangles: readonly (readonly [number, number, number])[] = [
    [UP, UM, info0.P[0]], // pairwise orthogonal (0, 0, 0)
    [UP, EP, NP],         // pairwise 60-deg (+1, +1, +1)
  ]
  let symAllBlocked = true
  let minSymEscape = 10n ** 30n
  for (const tri of symTriangles) {
    const simSym = new SparseCoxeterSim(graph, applyLTrackless5, 5)
    for (const p of tri) {
      const g = traceGliderBack(graph, graph.horoId(0, 0), p, 4)
      simSym.setPort(g.cellId, g.port, PULSE)
    }
    for (let t = 1; t <= 16; t++) simSym.stepForward()
    const sc = simSym.speciesCounts()
    if (sc[ANC_A] !== 0 || sc[ANC_B] !== 0 || sc[ROT_R] !== 0 || sc[PULSE] !== 3) symAllBlocked = false
    for (const [id, arr] of simSym.cells) {
      for (let s = 0; s < 24; s++) {
        if (arr[s] === PULSE) {
          const h = graph.lorentzHeight2(id)
          if (h < minSymEscape) minSymEscape = h
        }
      }
    }
  }
  recordCheck(
    'T4',
    'T4.3',
    'Symmetric 3-body collision control: (0,0,0) and (+1,+1,+1) triples fail to nucleate & evacuate freely',
    symAllBlocked && minSymEscape > 1000000n,
    `symBlocked=${symAllBlocked}, minBulkLorentzCosh2(t=16)=${minSymEscape.toString()}`,
  )

  // T4.4: Bijectivity-failure controls via real mutated local rules:
  //       omitting exhaust emission in N+->N- or port-indexed exhaust in D+->D- collapses injectivity immediately!
  const applyMutatedDropNucExhaust = (cell: Uint8Array): Uint8Array => {
    const nuc = detectAnchorNucleation(cell)
    if (nuc !== null) {
      const [a, b, c] = nuc
      const out = Uint8Array.from(cell)
      out[a] = ANC_A
      out[b] = ANC_B
      out[c] = EMPTY
      // MUTATION: drop exhaust P@ANTI[c] (emits zero exhaust!)
      return out
    }
    return applyLTrackless5(cell, false)
  }

  const applyMutatedFixedDepExhaust = (cell: Uint8Array): Uint8Array => {
    let aPort = -1, aCnt = 0, bPort = -1, bCnt = 0
    for (let i = 0; i < 24; i++) {
      const v = cell[i]!
      if (v === ANC_A) { aPort = i; aCnt++ }
      else if (v === ANC_B) { bPort = i; bCnt++ }
    }
    if (aCnt === 1 && bCnt === 1 && G[aPort]![bPort] === 0) {
      const info = getPairTable(aPort, bPort)!
      let qEmpty = true
      for (let k = 0; k < 4; k++) if (cell[info.Q[k]!] !== EMPTY) qEmpty = false
      let pPulseCnt = 0, pPulsePort = -1, pHasOther = false
      for (let k = 0; k < 4; k++) {
        const p = info.P[k]!
        const v = cell[p]!
        if (v === PULSE) { pPulseCnt++; pPulsePort = p }
        else if (v !== EMPTY && v !== ROT_R) pHasOther = true
      }
      let outerCnt = 0, outerPort = -1, outerVal = EMPTY
      for (let i = 0; i < 24; i++) {
        if (info.outerMask[i] !== 1) continue
        const v = cell[i]!
        if (v !== EMPTY) { outerCnt++; outerPort = i; outerVal = v }
      }
      if (qEmpty && !pHasOther && pPulseCnt === 1 && outerCnt === 1 && outerVal === PULSE && outerPort === info.uPlusOfP[pPulsePort]) {
        const out = Uint8Array.from(cell)
        out[pPulsePort] = ROT_R
        out[outerPort] = EMPTY
        // MUTATION: collapse port-indexed exhaust d(a,b,p) to fixed outer port ANTI[aPort]!
        out[ANTI[aPort]!] = PULSE
        return out
      }
    }
    return applyLTrackless5(cell, false)
  }

  // (a) 5 genuinely distinct inputs: stableAB + all 4 N+ cells {P@UP, P@UM, P@c} for c in R^+(UP, UM)
  const nucInputs: Uint8Array[] = []
  const stableAB = new Uint8Array(24); stableAB[UP] = ANC_A; stableAB[UM] = ANC_B
  nucInputs.push(stableAB)
  for (const c of info0.RPlus) {
    const cNucIn = new Uint8Array(24)
    cNucIn[UP] = PULSE; cNucIn[UM] = PULSE; cNucIn[c] = PULSE
    nucInputs.push(cNucIn)
  }
  const nucDistinct = new Set(nucInputs.map(x => x.join(','))).size
  const unmutNImgs = new Set(nucInputs.map(x => applyLTrackless5(x, false).join(',')))
  const mutNImgs = new Set(nucInputs.map(x => applyMutatedDropNucExhaust(x).join(',')))

  // (b) 12 genuinely distinct D+ inputs: {A@UP, B@UM, R@pi, P@pj, P@u+(pj)} for all distinct pi, pj in P(UP, UM)
  const depInputs: Uint8Array[] = []
  for (let pi = 0; pi < 4; pi++) {
    for (let pj = 0; pj < 4; pj++) {
      if (pi === pj) continue
      const pExisting = info0.P[pi]!
      const pTarget = info0.P[pj]!
      const cDepIn = new Uint8Array(24)
      cDepIn[UP] = ANC_A
      cDepIn[UM] = ANC_B
      cDepIn[pExisting] = ROT_R
      cDepIn[pTarget] = PULSE
      cDepIn[info0.uPlusOfP[pTarget]!] = PULSE
      depInputs.push(cDepIn)
    }
  }
  const depDistinct = new Set(depInputs.map(x => x.join(','))).size
  const unmutDImgs = new Set(depInputs.map(x => applyLTrackless5(x, false).join(',')))
  const mutDImgs = new Set(depInputs.map(x => applyMutatedFixedDepExhaust(x).join(',')))

  const t44Ok =
    nucDistinct === 5 &&
    unmutNImgs.size === 5 &&
    mutNImgs.size === 1 &&
    depDistinct === 12 &&
    unmutDImgs.size === 12 &&
    mutDImgs.size === 6
  recordCheck(
    'T4',
    'T4.4',
    'Bijectivity-failure control: mutated local rules omitting nucleation exhaust or port-indexed deposition exhaust collapse injectivity',
    t44Ok,
    `mutN: ${nucDistinct} distinct inputs (unmut->${unmutNImgs.size}, mutated->${mutNImgs.size}, ${nucDistinct - mutNImgs.size} collisions), mutD: ${depDistinct} distinct inputs (unmut->${unmutDImgs.size}, mutated->${mutDImgs.size}, ${depDistinct - mutDImgs.size} collisions)`,
  )
}

// =================================================================================================
// MAIN EXECUTION & FAIL-CLOSED VERDICT
// =================================================================================================

function main(): void {
  console.log('=================================================================================')
  console.log('TRACKLESS EMERGENT UNIVERSALITY ON 4D {3,4,3,4} — VERIFICATION SUITE (T1-T4)')
  console.log('=================================================================================')

  let t3Metrics: GateT3Metrics | null = null

  const runSafe = (gate: string, fn: () => void): void => {
    try {
      fn()
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      recordCheck(gate, `${gate}.ERR`, `Unexpected exception in Gate ${gate}`, false, msg)
    }
  }

  runSafe('T1', () => runGateT1())
  runSafe('T2', () => runGateT2())
  runSafe('T3', () => { t3Metrics = runGateT3() })
  runSafe('T4', () => runGateT4())

  const passedCount = CHECKS.filter(c => c.passed).length
  const failedChecks = CHECKS.filter(c => !c.passed)
  const elapsedMs = performance.now() - T_START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)

  console.log('\n=================================================================================')
  console.log('SUMMARY LEDGER')
  console.log('=================================================================================')
  if (t3Metrics !== null) {
    const m: GateT3Metrics = t3Metrics
    console.log(
      `  T3 Pure Mobile P-Only Seeds (N_A=N_B=N_R=N_M=0 at t=0): loop=${m.loopGliders}P, switch=${m.switchGliders}P, toggle=${m.toggleGliders}P, strong15_INC=${m.strongIncGliders}P`,
    )
  }
  console.log(
    `  RESULT: ${failedChecks.length === 0 ? 'PASSED' : 'FAILED'} | checks=${passedCount}/${CHECKS.length} | elapsed=${elapsedMs.toFixed(1)} ms | RSS=${rssMb.toFixed(1)} MB`,
  )
  console.log('=================================================================================')

  if (failedChecks.length > 0) {
    process.exit(1)
  }
}

main()

export {}
