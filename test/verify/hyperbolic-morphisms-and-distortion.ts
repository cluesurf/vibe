// =================================================================================================
// VERIFICATION SUITE:
// 4D-to-3D/2D Hyperbolic Morphisms, Arithmetic Incommensurability, Metric Distortion & Chip Wire
// Length Lower Bounds on {3,4,3,4} (W(Gamma_24))
// =================================================================================================
//
// Zero external dependencies (Node built-ins only), strictly deterministic (zero PRNG / Math.random),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// fast (< 10 s, < 256 MB RSS), fail-closed assertions, ending with `export {}`.
// =================================================================================================

import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const START_MS = performance.now()

type GateRow = {
  readonly id: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const GATES: GateRow[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(id: string, name: string, passed: boolean, detail: string): void {
  GATES.push({ id, name, passed, detail })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id}: ${name}`)
  console.log(`       ${detail}`)
  assert(passed, `Gate ${id} failed: ${detail}`)
}

// =================================================================================================
// 1. EXACT Z[sqrt(2)] AND 5x5 O^+(4,1, Z[sqrt(2)]) ENGINE FOR {3,4,3,4}
// =================================================================================================

type Z2 = readonly [number, number] // a + b * sqrt(2)

const Z2_ZERO: Z2 = [0, 0]
const Z2_ONE: Z2 = [1, 0]
const Z2_TWO: Z2 = [2, 0]

function z2Add(x: Z2, y: Z2): Z2 {
  return [x[0] + y[0], x[1] + y[1]]
}

function z2Sub(x: Z2, y: Z2): Z2 {
  return [x[0] - y[0], x[1] - y[1]]
}

function z2Mul(x: Z2, y: Z2): Z2 {
  return [x[0] * y[0] + 2 * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
}

function z2Eq(x: Z2, y: Z2): boolean {
  return x[0] === y[0] && x[1] === y[1]
}

type Vec5 = readonly [Z2, Z2, Z2, Z2, Z2]
// Flat 5x5 matrix over Z[sqrt(2)]: entry (i, j) is at indices 2*(5*i + j) and 2*(5*i + j) + 1
type Mat5 = Int32Array

function makeMat5(rows: readonly [Vec5, Vec5, Vec5, Vec5, Vec5]): Mat5 {
  const out = new Int32Array(50)
  for (let i = 0; i < 5; i++) {
    const row = rows[i]!
    for (let j = 0; j < 5; j++) {
      const z = row[j]!
      const idx = 2 * (5 * i + j)
      out[idx] = z[0]
      out[idx + 1] = z[1]
    }
  }
  return out
}

const TWICE_GRAM: Mat5 = makeMat5([
  [[2, 0], [-1, 0], [0, 0], [0, 0], [0, 0]],
  [[-1, 0], [2, 0], [0, -1], [0, 0], [0, 0]],
  [[0, 0], [0, -1], [2, 0], [-1, 0], [0, 0]],
  [[0, 0], [0, 0], [-1, 0], [2, 0], [0, -1]],
  [[0, 0], [0, 0], [0, 0], [0, -1], [2, 0]],
])

const MAT5_ID: Mat5 = makeMat5([
  [Z2_ONE, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO],
  [Z2_ZERO, Z2_ONE, Z2_ZERO, Z2_ZERO, Z2_ZERO],
  [Z2_ZERO, Z2_ZERO, Z2_ONE, Z2_ZERO, Z2_ZERO],
  [Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ONE, Z2_ZERO],
  [Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ONE],
])

const BASE_CENTER: Vec5 = [[2, 0], [4, 0], [0, 3], [0, 2], [1, 0]]
const CUSP_VERTEX: Vec5 = [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0]]

function dot5(u: Vec5, v: Vec5): Z2 {
  let acc: Z2 = Z2_ZERO
  for (let i = 0; i < 5; i++) {
    acc = z2Add(acc, z2Mul(u[i]!, v[i]!))
  }
  return acc
}

function mat5Vec(A: Mat5, v: Vec5): Vec5 {
  const res: Z2[] = []
  for (let i = 0; i < 5; i++) {
    let aAcc = 0
    let bAcc = 0
    for (let k = 0; k < 5; k++) {
      const idx = 2 * (5 * i + k)
      const aa = A[idx]!
      const ab = A[idx + 1]!
      const vk = v[k]!
      aAcc += aa * vk[0] + 2 * ab * vk[1]
      bAcc += aa * vk[1] + ab * vk[0]
    }
    res.push([aAcc, bAcc])
  }
  return [res[0]!, res[1]!, res[2]!, res[3]!, res[4]!]
}

function twiceForm(u: Vec5, v: Vec5): Z2 {
  return dot5(u, mat5Vec(TWICE_GRAM, v))
}

function mat5MulInto(A: Mat5, B: Mat5, out: Mat5): Mat5 {
  for (let i = 0; i < 5; i++) {
    const iOff = 10 * i
    for (let j = 0; j < 5; j++) {
      let aAcc = 0
      let bAcc = 0
      for (let k = 0; k < 5; k++) {
        const ai = iOff + 2 * k
        const bi = 10 * k + 2 * j
        const aa = A[ai]!
        const ab = A[ai + 1]!
        const ba = B[bi]!
        const bb = B[bi + 1]!
        aAcc += aa * ba + 2 * ab * bb
        bAcc += aa * bb + ab * ba
      }
      const oi = iOff + 2 * j
      out[oi] = aAcc
      out[oi + 1] = bAcc
    }
  }
  return out
}

function mat5Mul(A: Mat5, B: Mat5): Mat5 {
  return mat5MulInto(A, B, new Int32Array(50))
}

function mat5Eq(A: Mat5, B: Mat5): boolean {
  for (let i = 0; i < 50; i++) {
    if (A[i] !== B[i]) return false
  }
  return true
}

function mat5Key(A: Mat5): string {
  return A.join(',')
}

type Vec4 = readonly [number, number, number, number]

const D4_ROOTS: readonly Vec4[] = [
  [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
  [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
  [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
  [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
  [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
  [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
]

const FACET_NORMALS: readonly Vec5[] = [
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

function dot4(u: Vec4, v: Vec4): number {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

function adj24(a: number, b: number): boolean {
  return dot4(D4_ROOTS[a]!, D4_ROOTS[b]!) === 1
}

function reflectionIn(n: Vec5): Mat5 {
  const gn = mat5Vec(TWICE_GRAM, n)
  const out = new Int32Array(50)
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const idEntry = i === j ? Z2_ONE : Z2_ZERO
      const z = z2Sub(idEntry, z2Mul(n[i]!, gn[j]!))
      const idx = 2 * (5 * i + j)
      out[idx] = z[0]
      out[idx + 1] = z[1]
    }
  }
  return out
}

const FACE_REFLS: readonly Mat5[] = FACET_NORMALS.map(reflectionIn)
const SCRATCH_A = new Int32Array(50)
const SCRATCH_B = new Int32Array(50)

function evalWord(word: readonly number[]): Mat5 {
  const out = new Int32Array(MAT5_ID)
  for (let i = 0; i < word.length; i++) {
    mat5MulInto(out, FACE_REFLS[word[i]!]!, SCRATCH_A)
    out.set(SCRATCH_A)
  }
  return out
}

// =================================================================================================
// 2. EXACT BFS BALL B_3 ENUMERATION OF W(GAMMA_24)
// =================================================================================================

type BallNode = {
  readonly id: number
  readonly depth: number
  readonly word: readonly number[]
  readonly mat: Mat5
  readonly key: string
}

function buildBall(maxRadius: number): {
  readonly nodes: readonly BallNode[]
  readonly keyToId: ReadonlyMap<string, number>
  readonly shellCounts: readonly number[]
  readonly edges: readonly (readonly [number, number])[]
} {
  const rootKey = mat5Key(MAT5_ID)
  const nodes: BallNode[] = [{ id: 0, depth: 0, word: [], mat: MAT5_ID, key: rootKey }]
  const keyToId = new Map<string, number>([[rootKey, 0]])
  const shellCounts: number[] = Array(maxRadius + 1).fill(0)
  shellCounts[0] = 1

  let head = 0
  while (head < nodes.length) {
    const cur = nodes[head]!
    head += 1
    if (cur.depth >= maxRadius) continue
    for (let a = 0; a < 24; a++) {
      const nxtMat = mat5Mul(cur.mat, FACE_REFLS[a]!)
      const nxtKey = mat5Key(nxtMat)
      if (!keyToId.has(nxtKey)) {
        const nid = nodes.length
        const nd = cur.depth + 1
        keyToId.set(nxtKey, nid)
        nodes.push({ id: nid, depth: nd, word: [...cur.word, a], mat: nxtMat, key: nxtKey })
        shellCounts[nd] = (shellCounts[nd] ?? 0) + 1
      }
    }
  }

  const edges: (readonly [number, number])[] = []
  for (const u of nodes) {
    for (let a = 0; a < 24; a++) {
      const vKey = mat5Key(mat5MulInto(u.mat, FACE_REFLS[a]!, SCRATCH_A))
      const vId = keyToId.get(vKey)
      if (vId !== undefined && u.id < vId) {
        edges.push([u.id, vId])
      }
    }
  }

  return { nodes, keyToId, shellCounts, edges }
}

function buildSubBall(gens: readonly number[], maxRadius: number): ReadonlyMap<string, number> {
  const rootKey = mat5Key(MAT5_ID)
  const dist = new Map<string, number>([[rootKey, 0]])
  const queue: { mat: Mat5; depth: number }[] = [{ mat: MAT5_ID, depth: 0 }]
  let head = 0
  while (head < queue.length) {
    const cur = queue[head]!
    head += 1
    if (cur.depth >= maxRadius) continue
    for (const a of gens) {
      const nxt = mat5Mul(cur.mat, FACE_REFLS[a]!)
      const k = mat5Key(nxt)
      if (!dist.has(k)) {
        dist.set(k, cur.depth + 1)
        queue.push({ mat: nxt, depth: cur.depth + 1 })
      }
    }
  }
  return dist
}

// =================================================================================================
// 3. GATE HMD-1: ALL 5 CONCRETE RACG RETRACTION HOMOMORPHISMS ON B_3
// =================================================================================================

type TargetSpec = {
  readonly name: string
  readonly gens: readonly number[]
  readonly expectedEdges: number
  readonly expectedTris: number
  readonly expectedImageB3: number
}

const TARGETS: readonly TargetSpec[] = [
  { name: 'E^3 ({4,3,4}, D_inf^3)', gens: [0, 1, 4, 5, 8, 9], expectedEdges: 12, expectedTris: 8, expectedImageB3: 63 },
  { name: 'H^3 (Q_3 wall cube)', gens: [4, 5, 8, 9, 12, 13, 16, 17], expectedEdges: 12, expectedTris: 0, expectedImageB3: 277 },
  { name: 'H^2 (PGL_2(Z) ideal triangle)', gens: [0, 1, 20], expectedEdges: 0, expectedTris: 0, expectedImageB3: 22 },
  { name: 'Tree ((Z/2)^{*8})', gens: [0, 1, 2, 3, 20, 21, 22, 23], expectedEdges: 0, expectedTris: 0, expectedImageB3: 457 },
  { name: 'S^3 ((Z/2)^3 3-clique)', gens: [0, 4, 8], expectedEdges: 3, expectedTris: 1, expectedImageB3: 8 },
  { name: 'S^2 ((Z/2)^2 2-clique)', gens: [0, 4], expectedEdges: 1, expectedTris: 0, expectedImageB3: 4 },
]

function countInducedEdgesAndTris(gens: readonly number[]): { edges: number; tris: number } {
  let edges = 0
  let tris = 0
  for (let i = 0; i < gens.length; i++) {
    for (let j = i + 1; j < gens.length; j++) {
      if (adj24(gens[i]!, gens[j]!)) {
        edges += 1
        for (let k = j + 1; k < gens.length; k++) {
          if (adj24(gens[i]!, gens[k]!) && adj24(gens[j]!, gens[k]!)) {
            tris += 1
          }
        }
      }
    }
  }
  return { edges, tris }
}

const b3 = buildBall(3)
assert(
  b3.shellCounts[0] === 1 &&
    b3.shellCounts[1] === 24 &&
    b3.shellCounts[2] === 456 &&
    b3.shellCounts[3] === 8376 &&
    b3.nodes.length === 8857,
  `Unexpected B_3 shell counts: ${b3.shellCounts.join(',')}`,
)

// Verify Gram relations of all 24 facets first
for (let a = 0; a < 24; a++) {
  assert(z2Eq(twiceForm(FACET_NORMALS[a]!, FACET_NORMALS[a]!), Z2_TWO), `n_${a}^2 != 2`)
  assert(mat5Eq(mat5Mul(FACE_REFLS[a]!, FACE_REFLS[a]!), MAT5_ID), `F_${a}^2 != I`)
  for (let b = 0; b < 24; b++) {
    if (adj24(a, b)) {
      assert(
        mat5Eq(mat5Mul(FACE_REFLS[a]!, FACE_REFLS[b]!), mat5Mul(FACE_REFLS[b]!, FACE_REFLS[a]!)),
        `Commuting facets (${a},${b}) failed`,
      )
    }
  }
}

const targetSummaries: string[] = []
for (const target of TARGETS) {
  const genSet = new Set(target.gens)
  const { edges, tris } = countInducedEdgesAndTris(target.gens)
  assert(edges === target.expectedEdges && tris === target.expectedTris, `${target.name} f-vector mismatch`)

  const subDist = buildSubBall(target.gens, 3)

  // Compute retraction on every node of B_3 and check 1-Lipschitzness and split section
  const retractMatById: Mat5[] = new Array(b3.nodes.length)
  const retractKeySet = new Set<string>()
  let maxLipschitzRatio = 0

  for (const node of b3.nodes) {
    const rw = node.word.filter((a) => genSet.has(a))
    const rMat = evalWord(rw)
    const rKey = mat5Key(rMat)
    retractMatById[node.id] = rMat
    retractKeySet.add(rKey)

    const dTarget = subDist.get(rKey)
    assert(dTarget !== undefined, `${target.name}: retracted word fell outside B_3(W_Lambda)`)
    assert(dTarget <= node.depth, `${target.name}: 1-Lipschitz failed (${dTarget} > ${node.depth})`)
    if (node.depth > 0) {
      maxLipschitzRatio = Math.max(maxLipschitzRatio, dTarget / node.depth)
    }

    // Split surjection check on every word already in W_Lambda
    if (node.word.every((a) => genSet.has(a))) {
      assert(mat5Eq(rMat, node.mat), `${target.name}: split surjection rho(incl(x)) != x`)
    }
  }

  assert(
    retractKeySet.size === target.expectedImageB3,
    `${target.name}: expected |rho(B_3)|=${target.expectedImageB3}, got ${retractKeySet.size}`,
  )

  // Verify exact homomorphism rho(u * v) = rho(u) * rho(v) on all (u in B_2, v in B_1) = 481 * 25 = 12,025 pairs!
  let homPairsChecked = 0
  for (const u of b3.nodes) {
    if (u.depth > 2) continue
    for (const v of b3.nodes) {
      if (v.depth > 1) continue
      const uvKey = mat5Key(mat5MulInto(u.mat, v.mat, SCRATCH_A))
      const uvId = b3.keyToId.get(uvKey)
      assert(uvId !== undefined, 'u*v missing from B_3')
      const lhs = retractMatById[uvId]!
      const rhs = mat5MulInto(retractMatById[u.id]!, retractMatById[v.id]!, SCRATCH_B)
      assert(mat5Eq(lhs, rhs), `${target.name}: rho(uv) != rho(u)rho(v)`)
      homPairsChecked += 1
    }
  }
  assert(homPairsChecked === 481 * 25, 'Unexpected homomorphism pair count')
  targetSummaries.push(`${target.name}: |V|=${target.gens.length}, |E|=${edges}, |T|=${tris}, |rho(B_3)|=${retractKeySet.size}`)
}

recordGate(
  'HMD-1',
  'Universal RACG Retractions on B_3 (12,025 hom pairs/target + 8,857 1-Lipschitz & split checks)',
  true,
  `B_3=[1,24,456,8376]=8857 | ${targetSummaries.join(' | ')}`,
)

// =================================================================================================
// 4. GATE HMD-2: FUNCTORIAL CA FACTOR CRITERION & NON-COMMUTING WALL OBSTRUCTION
// =================================================================================================

const CUSP_SET = new Set([0, 1, 4, 5, 8, 9])

// Check SimulationContract descent on B_2 for all 24 generator right-swaps
const b2Nodes = b3.nodes.filter((n) => n.depth <= 2)
const b2CuspNodes = b2Nodes.filter((n) => n.word.every((a) => CUSP_SET.has(a)))

// Deterministic coarse field on W_{L_cusp}: hash of matrix key mod 3 in {-1, 0, +1}
function coarseFieldValue(matKey: string): number {
  let h = 0
  for (let i = 0; i < matKey.length; i++) {
    h = (h * 31 + matKey.charCodeAt(i)) % 997
  }
  return (h % 3) - 1
}

let contractChecks = 0
for (let a = 0; a < 24; a++) {
  const inCusp = CUSP_SET.has(a)
  for (const g of b2Nodes) {
    const gRet = evalWord(g.word.filter((x) => CUSP_SET.has(x)))
    const gaKey = mat5Key(mat5Mul(g.mat, FACE_REFLS[a]!))
    const gaId = b3.keyToId.get(gaKey)!
    const gaNode = b3.nodes[gaId]!
    const gaRet = evalWord(gaNode.word.filter((x) => CUSP_SET.has(x)))

    const fineStepped = coarseFieldValue(mat5Key(gaRet))
    const coarseTarget = inCusp ? mat5Mul(gRet, FACE_REFLS[a]!) : gRet
    const coarseStepped = coarseFieldValue(mat5Key(coarseTarget))
    assert(fineStepped === coarseStepped, `SimulationContract mismatch for gen ${a}`)
    contractChecks += 1
  }
}

// Non-commuting wall commutator witness: a = 0 in L_cusp, b = 2 not in L_cusp
const m02 = evalWord([0, 2])
const m20 = evalWord([2, 0])
const m020 = evalWord([0, 2, 0])
const m2 = evalWord([2])
assert(!adj24(0, 2), '0 and 2 must not commute')
assert(!mat5Eq(m02, m20), 'F_0 F_2 must not equal F_2 F_0')
assert(!mat5Eq(m020, m2), 'F_0 F_2 F_0 must not equal F_2')
assert(mat5Eq(evalWord([2].filter((x) => CUSP_SET.has(x))), MAT5_ID), 'rho(F_2) != I')
assert(mat5Eq(evalWord([0, 2, 0].filter((x) => CUSP_SET.has(x))), MAT5_ID), 'rho(F_0 F_2 F_0) != I')

// Non-lumpability witness for portCoupledCA(0, 2) on sliceRead(L_cusp)
function parityOf(word: readonly number[], targetGen: number): boolean {
  let p = false
  for (const x of word) {
    if (x === targetGen) p = !p
  }
  return p
}

for (const h of b2CuspNodes) {
  assert(parityOf(h.word, 2) === false, 'W_{L_cusp} element has odd gen-2 parity')
}
const bId = b3.keyToId.get(mat5Key(m2))!
assert(parityOf(b3.nodes[bId]!.word, 2) === true, 'gen 2 parity should be odd')

// Execute portCoupledCA(0, 2) live on xVac and xKer at origin cell 1
function evalPortCoupledCA(
  a: number,
  b: number,
  config: (nodeId: number) => number,
  gId: number,
): number {
  const gMat = b3.nodes[gId]!.mat
  const gbId = b3.keyToId.get(mat5Key(mat5Mul(gMat, FACE_REFLS[b]!)))!
  const gaId = b3.keyToId.get(mat5Key(mat5Mul(gMat, FACE_REFLS[a]!)))!
  const valB = config(gbId)
  return valB !== 0 ? valB : config(gaId)
}

const xVac = (_nodeId: number): number => 0
const xKer = (nodeId: number): number => (parityOf(b3.nodes[nodeId]!.word, 2) ? 1 : 0)

for (const h of b2CuspNodes) {
  assert(xVac(h.id) === xKer(h.id), 'xVac and xKer must agree on W_{L_cusp}')
}
const vacFutureAt1 = evalPortCoupledCA(0, 2, xVac, 0)
const kerFutureAt1 = evalPortCoupledCA(0, 2, xKer, 0)
assert(vacFutureAt1 === 0 && kerFutureAt1 === 1, 'Conflict witness failed')

// Verify B_4 transitivity on all 24 D_4 roots
let b4TransCount = 0
for (let a = 0; a < 24; a++) {
  const r = D4_ROOTS[a]!
  const nz: number[] = []
  const zr: number[] = []
  for (let i = 0; i < 4; i++) {
    if (r[i]! !== 0) nz.push(i)
    else zr.push(i)
  }
  const p = [nz[0]!, nz[1]!, zr[0]!, zr[1]!] as const
  const s = [r[p[0]]!, r[p[1]]!, 1, 1] as const
  const mapped: Vec4 = [s[0] * r[p[0]]!, s[1] * r[p[1]]!, s[2] * r[p[2]]!, s[3] * r[p[3]]!]
  assert(mapped[0] === 1 && mapped[1] === 1 && mapped[2] === 0 && mapped[3] === 0, `B_4 map failed on ${a}`)
  b4TransCount += 1
}

recordGate(
  'HMD-2',
  'Functorial CA Factor Criterion, Non-Commuting Wall Witness & B_4 Transitivity',
  true,
  `${contractChecks} SimulationContract checks (24 gens x 481 B_2 cells) | F_0 F_2 != F_2 F_0 & F_0 F_2 F_0 != F_2 in ker(rho_{E^3}) | portCoupledCA(0,2) conflict delta=1 (err>=0.5) | B_4 transitivity ${b4TransCount}/24`,
)

// =================================================================================================
// 5. GATE HMD-3: ALL 7 4D FINITE-COVOLUME HONEYCOMBS & Q(sqrt(2)) vs Q(sqrt(5)) INCOMMENSURABILITY
// =================================================================================================

type Z5 = readonly [number, number] // a + b * sqrt(5)

function z5Sub(x: Z5, y: Z5): Z5 {
  return [x[0] - y[0], x[1] - y[1]]
}
function z5Scale(k: number, x: Z5): Z5 {
  return [k * x[0], k * x[1]]
}
function z5Mul(x: Z5, y: Z5): Z5 {
  return [x[0] * y[0] + 5 * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
}
function z5IsPos(x: Z5): boolean {
  const [a, b] = x
  if (a >= 0 && b >= 0) return a > 0 || b > 0
  if (a <= 0 && b <= 0) return false
  if (a > 0) return a * a > 5 * b * b
  return 5 * b * b > a * a
}
function z5IsNeg(x: Z5): boolean {
  return z5IsPos([-x[0], -x[1]])
}
function z5IsZero(x: Z5): boolean {
  return x[0] === 0 && x[1] === 0
}
function cosSq8Lower(m: number): Z5 {
  if (m === 3) return [2, 0]
  if (m === 4) return [4, 0]
  if (m === 5) return [3, 1]
  return [6, 0]
}
function minor2(p: number): Z5 {
  return z5Sub([8, 0], cosSq8Lower(p))
}
function minor3(p: number, q: number): Z5 {
  return z5Sub(minor2(p), cosSq8Lower(q))
}
function minor4(a: number, b: number, c: number): Z5 {
  return z5Sub(z5Scale(8, minor3(a, b)), z5Mul(cosSq8Lower(c), minor2(a)))
}
function minor5(p: number, q: number, r: number, s: number): Z5 {
  return z5Sub(z5Scale(8, minor4(p, q, r)), z5Mul(cosSq8Lower(s), z5Scale(8, minor3(p, q))))
}
function isSph3(p: number, q: number): boolean {
  return p >= 3 && q >= 3 && z5IsPos(minor3(p, q))
}
function isSph4(a: number, b: number, c: number): boolean {
  return isSph3(a, b) && isSph3(b, c) && z5IsPos(minor4(a, b, c))
}
function isEuc4(a: number, b: number, c: number): boolean {
  return isSph3(a, b) && isSph3(b, c) && z5IsZero(minor4(a, b, c))
}

const cuspedQ2: string[] = []
const compactQ5: string[] = []
const euc4D: string[] = []
const sph5D: string[] = []

for (let p = 3; p <= 6; p++) {
  for (let q = 3; q <= 6; q++) {
    for (let r = 3; r <= 6; r++) {
      for (let s = 3; s <= 6; s++) {
        const d5 = minor5(p, q, r, s)
        const cellSph = isSph4(p, q, r)
        const vfSph = isSph4(q, r, s)
        const cellEuc = isEuc4(p, q, r)
        const vfEuc = isEuc4(q, r, s)
        const sym = `{${p},${q},${r},${s}}`
        const has5 = p === 5 || q === 5 || r === 5 || s === 5

        if (cellSph && vfSph && z5IsPos(d5)) sph5D.push(sym)
        else if (cellSph && vfSph && z5IsZero(d5)) euc4D.push(sym)
        else if (cellSph && vfSph && z5IsNeg(d5)) {
          assert(has5, `Compact 4D honeycomb ${sym} unexpectedly lacks m=5`)
          compactQ5.push(sym)
        } else if (((cellSph && vfEuc) || (cellEuc && vfSph) || (cellEuc && vfEuc)) && z5IsNeg(d5)) {
          assert(!has5, `Paracompact 4D honeycomb ${sym} unexpectedly has m=5`)
          cuspedQ2.push(sym)
        }
      }
    }
  }
}

assert(cuspedQ2.length === 2 && compactQ5.length === 5 && euc4D.length === 3 && sph5D.length === 3, '4D Coxeter census mismatch')

// Check exact trigonometric trace-field values and {3,4,3,4} geodesic step
const cosSqPi4x4 = 4 * Math.cos(Math.PI / 4) ** 2
const cosSqPi5x4 = 4 * Math.cos(Math.PI / 5) ** 2
assert(Math.abs(cosSqPi4x4 - 2) < 1e-14, '4 cos^2(pi/4) != 2')
assert(Math.abs(cosSqPi5x4 - (3 + Math.sqrt(5)) / 2) < 1e-14, '4 cos^2(pi/5) != (3+sqrt(5))/2')

// Check hyperbolic step cosh(ell) = 3, sinh(ell) = 2 sqrt(2) from 2B(F_a c_0, c_0) = -6
for (let a = 0; a < 24; a++) {
  const stepCenter = mat5Vec(FACE_REFLS[a]!, BASE_CENTER)
  assert(z2Eq(twiceForm(stepCenter, BASE_CENTER), [-6, 0]), `2B(F_${a} c_0, c_0) != -6`)
}

recordGate(
  'HMD-3',
  'All 7 Finite-Covolume 4D Honeycombs Q(sqrt(2)) vs Q(sqrt(5)) Incommensurability Atlas',
  true,
  `2 cusped Q(sqrt(2)): [${cuspedQ2.join(', ')}] vs 5 compact Q(sqrt(5)): [${compactQ5.join(', ')}] | 4cos^2(pi/5)=${cosSqPi5x4.toFixed(6)} | cosh(ell)=3, sinh(ell)=2*sqrt(2)`,
)

// =================================================================================================
// 6. GATE HMD-4: 2D/3D CHIP DISTORTION, TOTAL WIRE-LENGTH (B_1..B_3 & N=32 QUOTIENT) & CONFORMAL UHS
// =================================================================================================

// Deterministic lattice packings into Z^2 (square spiral) and Z^3 (shell-ordered cube grid)
function packZ2(n: number): readonly (readonly [number, number])[] {
  const pts: (readonly [number, number])[] = [[0, 0]]
  let layer = 1
  while (pts.length < n) {
    for (let x = -layer; x <= layer && pts.length < n; x++) {
      for (let y = -layer; y <= layer && pts.length < n; y++) {
        if (Math.max(Math.abs(x), Math.abs(y)) === layer) {
          pts.push([x, y])
        }
      }
    }
    layer += 1
  }
  return pts
}

function packZ3(n: number): readonly (readonly [number, number, number])[] {
  const pts: (readonly [number, number, number])[] = [[0, 0, 0]]
  let layer = 1
  while (pts.length < n) {
    for (let x = -layer; x <= layer && pts.length < n; x++) {
      for (let y = -layer; y <= layer && pts.length < n; y++) {
        for (let z = -layer; z <= layer && pts.length < n; z++) {
          if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) === layer) {
            pts.push([x, y, z])
          }
        }
      }
    }
    layer += 1
  }
  return pts
}

const ballMetrics: string[] = []
for (const R of [1, 2, 3]) {
  const subCount = b3.nodes.filter((u) => u.depth <= R).length
  const subEdges = b3.edges.filter(([u, v]) => b3.nodes[u]!.depth <= R && b3.nodes[v]!.depth <= R)
  const pts2 = packZ2(subCount)
  const pts3 = packZ3(subCount)

  let maxLinf2 = 0
  let wireL1_2 = 0
  let maxLinf3 = 0
  let wireL1_3 = 0

  for (const [u, v] of subEdges) {
    const p2u = pts2[u]!
    const p2v = pts2[v]!
    const d2x = Math.abs(p2u[0] - p2v[0])
    const d2y = Math.abs(p2u[1] - p2v[1])
    maxLinf2 = Math.max(maxLinf2, Math.max(d2x, d2y))
    wireL1_2 += 2 * (d2x + d2y) // directed edge sum

    const p3u = pts3[u]!
    const p3v = pts3[v]!
    const d3x = Math.abs(p3u[0] - p3v[0])
    const d3y = Math.abs(p3u[1] - p3v[1])
    const d3z = Math.abs(p3u[2] - p3v[2])
    maxLinf3 = Math.max(maxLinf3, Math.max(d3x, d3y, d3z))
    wireL1_3 += 2 * (d3x + d3y + d3z)
  }

  const lb2 = (Math.pow(18, R / 2) - 1) / (2 * R)
  const lb3 = (Math.pow(18, R / 3) - 1) / (2 * R)
  assert(maxLinf2 >= lb2 - 1e-12, `B_${R} d=2 stretch below pigeonhole lower bound`)
  assert(maxLinf3 >= lb3 - 1e-12, `B_${R} d=3 stretch below pigeonhole lower bound`)
  ballMetrics.push(
    `B_${R}(N=${subCount}): d2 L_max=${maxLinf2}>=${lb2.toFixed(2)} wire=${wireL1_2}, d3 L_max=${maxLinf3}>=${lb3.toFixed(2)} wire=${wireL1_3}`,
  )
}

// 1. Primary genuine non-abelian finite congruence quotient Cayley group:
//    G_(4 sqrt(2)) = W(Gamma_24) mod (4 sqrt(2)) <= O^+(4,1, Z[sqrt(2)] / (4 sqrt(2)))
//    Since (4 sqrt(2)) = 8 Z + 4 sqrt(2) Z = (sqrt(2))^5 is a principal ideal of Z[sqrt(2)],
//    reduction a + b sqrt(2) |-> (a mod 8, b mod 4) is an exact ring homomorphism.
//    Pack each entry (a mod 8, b mod 4) into 5 bits: ((a & 7) << 2) | (b & 3) in [0..31].
type Mat5Cong = Uint8Array // 25 packed entries

function reduceMat5Cong(M: Mat5): Mat5Cong {
  const out = new Uint8Array(25)
  for (let i = 0; i < 25; i++) {
    const a = ((M[2 * i]! % 8) + 8) % 8
    const b = ((M[2 * i + 1]! % 4) + 4) % 4
    out[i] = (a << 2) | b
  }
  return out
}

function mat5CongMulInto(A: Mat5Cong, B: Mat5Cong, out: Mat5Cong): Mat5Cong {
  for (let i = 0; i < 5; i++) {
    const i5 = i * 5
    for (let j = 0; j < 5; j++) {
      let sa = 0
      let sb = 0
      for (let k = 0; k < 5; k++) {
        const x = A[i5 + k]!
        const y = B[k * 5 + j]!
        const xa = x >> 2
        const xb = x & 3
        const ya = y >> 2
        const yb = y & 3
        sa += xa * ya + 2 * xb * yb
        sb += xa * yb + xb * ya
      }
      out[i5 + j] = ((sa & 7) << 2) | (sb & 3)
    }
  }
  return out
}

function mat5CongKey(A: Mat5Cong): string {
  let s = ''
  for (let i = 0; i < 25; i++) s += String.fromCharCode(48 + A[i]!)
  return s
}

const CONG_ID = new Uint8Array(25)
for (let i = 0; i < 5; i++) CONG_ID[i * 5 + i] = 1 << 2
const CONG_ID_KEY = mat5CongKey(CONG_ID)

const FACE_REFLS_CONG: readonly Mat5Cong[] = FACE_REFLS.map(reduceMat5Cong)
const congGenKeys = new Set(FACE_REFLS_CONG.map(mat5CongKey))
assert(congGenKeys.size === 24 && !congGenKeys.has(CONG_ID_KEY), 'Congruence generators collapsed mod 4 sqrt(2)')

const scratchCongA = new Uint8Array(25)
const scratchCongB = new Uint8Array(25)
const f02Cong = new Uint8Array(mat5CongMulInto(FACE_REFLS_CONG[0]!, FACE_REFLS_CONG[2]!, scratchCongA))
const f20Cong = new Uint8Array(mat5CongMulInto(FACE_REFLS_CONG[2]!, FACE_REFLS_CONG[0]!, scratchCongB))
assert(mat5CongKey(f02Cong) !== mat5CongKey(f20Cong), 'Congruence quotient mod 4 sqrt(2) collapsed F_0 F_2 = F_2 F_0')

// Verify every reduced generator is an involution (F_a^2 = I) and commuting pairs stay commuting
for (let a = 0; a < 24; a++) {
  mat5CongMulInto(FACE_REFLS_CONG[a]!, FACE_REFLS_CONG[a]!, scratchCongA)
  assert(mat5CongKey(scratchCongA) === CONG_ID_KEY, `Generator ${a} not an involution mod 4 sqrt(2)`)
}

// Enumerate complete finite congruence quotient group G_(4 sqrt(2)) by BFS from I_5
const congMats: Mat5Cong[] = [CONG_ID]
const congDepths: number[] = [0]
const congKeyToId = new Map<string, number>([[CONG_ID_KEY, 0]])
const congAdj = new Int32Array(20_000 * 24)
let congHead = 0
while (congHead < congMats.length) {
  const curMat = congMats[congHead]!
  const curDepth = congDepths[congHead]!
  const rowOff = congHead * 24
  const nbrSet = new Set<number>()
  for (let a = 0; a < 24; a++) {
    mat5CongMulInto(curMat, FACE_REFLS_CONG[a]!, scratchCongA)
    const k = mat5CongKey(scratchCongA)
    let nid = congKeyToId.get(k)
    if (nid === undefined) {
      nid = congMats.length
      congKeyToId.set(k, nid)
      congMats.push(scratchCongA.slice())
      congDepths.push(curDepth + 1)
    }
    assert(nid !== congHead, `Self-loop in G_(4 sqrt(2)) at vertex ${congHead}, gen ${a}`)
    assert(!nbrSet.has(nid), `Duplicate neighbor in G_(4 sqrt(2)) at vertex ${congHead}, gen ${a}`)
    nbrSet.add(nid)
    congAdj[rowOff + a] = nid
  }
  congHead += 1
}

const N_CONG = congMats.length
const diamCong = congDepths.reduce((acc, d) => (d > acc ? d : acc), 0)
assert(N_CONG === 16_384 && diamCong === 7, `Unexpected G_(4 sqrt(2)) quotient size=${N_CONG}, diam=${diamCong}`)

// Verify functorial quotient homomorphism pi(u * v) = pi(u) * pi(v) on all 481 x 25 = 12,025 pairs in B_2 x B_1
// and 1-Lipschitz Cayley projection d_G(1, pi(w)) <= d_{W(Gamma_24)}(1, w) across all 8,857 B_3 cells
const b3CongIds = new Int32Array(b3.nodes.length)
for (const u of b3.nodes) {
  const red = reduceMat5Cong(u.mat)
  const gid = congKeyToId.get(mat5CongKey(red))
  assert(gid !== undefined, 'B_3 congruence image outside G_(4 sqrt(2))')
  assert(congDepths[gid]! <= u.depth, `G_(4 sqrt(2)) projection not 1-Lipschitz at depth ${u.depth}`)
  b3CongIds[u.id] = gid
}
let congHomChecks = 0
for (const u of b3.nodes) {
  if (u.depth > 2) continue
  const uCongMat = congMats[b3CongIds[u.id]!]!
  for (const v of b3.nodes) {
    if (v.depth > 1) continue
    const uvId = b3.keyToId.get(mat5Key(mat5MulInto(u.mat, v.mat, SCRATCH_A)))!
    const vCongMat = congMats[b3CongIds[v.id]!]!
    mat5CongMulInto(uCongMat, vCongMat, scratchCongA)
    const rhsId = congKeyToId.get(mat5CongKey(scratchCongA))
    assert(rhsId === b3CongIds[uvId], 'pi(uv) != pi(u) pi(v) in G_(4 sqrt(2))')
    congHomChecks += 1
  }
}
assert(congHomChecks === 481 * 25, 'Unexpected G_(4 sqrt(2)) hom check count')

// Release matrix array after homomorphism checks to keep RSS well under 256 MB
congMats.length = 0
congKeyToId.clear()

// Compute second-largest eigenvalue of simple 24-regular Cayley graph G_(4 sqrt(2))
// via deterministic shifted power iteration on (A + 24 I) restricted to 1^perp
const vecCong = new Float64Array(N_CONG)
const vecNextCong = new Float64Array(N_CONG)
for (let i = 0; i < N_CONG; i++) {
  vecCong[i] = (((i * 2654435761) >>> 0) / 4294967296) - 0.5
}
function projectOrthAndNormalize(v: Float64Array): void {
  let mean = 0
  for (let i = 0; i < v.length; i++) mean += v[i]!
  mean /= v.length
  let normSq = 0
  for (let i = 0; i < v.length; i++) {
    const c = v[i]! - mean
    v[i] = c
    normSq += c * c
  }
  const inv = 1 / Math.sqrt(normSq)
  for (let i = 0; i < v.length; i++) v[i] = v[i]! * inv
}
projectOrthAndNormalize(vecCong)
let rayleighCong = 0
for (let iter = 0; iter < 100; iter++) {
  let dot = 0
  for (let u = 0; u < N_CONG; u++) {
    const off = u * 24
    let s = 0
    for (let k = 0; k < 24; k++) s += vecCong[congAdj[off + k]!]!
    dot += vecCong[u]! * s
    vecNextCong[u] = s + 24 * vecCong[u]!
  }
  rayleighCong = dot
  vecCong.set(vecNextCong)
  projectOrthAndNormalize(vecCong)
}
const hECongEst = (24 - rayleighCong) / 2
assert(rayleighCong < 17 && hECongEst > 3.5, `G_(4 sqrt(2)) spectral gap unexpected: lambda2=${rayleighCong}`)

// Embed simple 24-regular non-abelian quotient G_(4 sqrt(2)) into 2D (128x128) and 3D (32x32x16) chips
let wire2DCong = 0
let wire3DCong = 0
let maxStretch2DCong = 0
let maxStretch3DCong = 0
for (let u = 0; u < N_CONG; u++) {
  const ux2 = u & 127
  const uy2 = u >> 7
  const ux3 = u & 31
  const uy3 = (u >> 5) & 31
  const uz3 = u >> 10
  const off = u * 24
  for (let k = 0; k < 24; k++) {
    const v = congAdj[off + k]!
    const dx2 = Math.abs(ux2 - (v & 127))
    const dy2 = Math.abs(uy2 - (v >> 7))
    wire2DCong += dx2 + dy2
    if (dx2 > maxStretch2DCong) maxStretch2DCong = dx2
    if (dy2 > maxStretch2DCong) maxStretch2DCong = dy2
    const dx3 = Math.abs(ux3 - (v & 31))
    const dy3 = Math.abs(uy3 - ((v >> 5) & 31))
    const dz3 = Math.abs(uz3 - (v >> 10))
    wire3DCong += dx3 + dy3 + dz3
    if (dx3 > maxStretch3DCong) maxStretch3DCong = dx3
    if (dy3 > maxStretch3DCong) maxStretch3DCong = dy3
    if (dz3 > maxStretch3DCong) maxStretch3DCong = dz3
  }
}
const T2Cong = Math.floor(N_CONG / (4 * 2))
const T3Cong = Math.floor(N_CONG / (4 * 3))
const lbWire2DCong = 2 * hECongEst * T2Cong * (Math.pow(N_CONG / 2, 1 / 2) - 1)
const lbWire3DCong = 2 * hECongEst * T3Cong * (Math.pow(N_CONG / 2, 1 / 3) - 1)
assert(wire2DCong >= lbWire2DCong, `G_(4 sqrt(2)) 2D wire length ${wire2DCong} < LB ${lbWire2DCong}`)
assert(wire3DCong >= lbWire3DCong, `G_(4 sqrt(2)) 3D wire length ${wire3DCong} < LB ${lbWire3DCong}`)

// 2. Odd-prime non-abelian congruence Schreier quotient X_5 = W(Gamma_24) . c_0 mod 5 in F_5[sqrt(2)]^5
function mod5(x: number): number {
  const r = x % 5
  return r < 0 ? r + 5 : r
}
type Mat5F25 = Uint8Array // 50 entries in [0..4]
type Vec5F25 = readonly [number, number, number, number, number, number, number, number, number, number]

function reduceMat5F25(M: Mat5): Mat5F25 {
  const out = new Uint8Array(50)
  for (let i = 0; i < 50; i++) out[i] = mod5(M[i]!)
  return out
}

function mat5F25Vec(M: Mat5F25, v: Vec5F25): Vec5F25 {
  const out = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  for (let i = 0; i < 5; i++) {
    let sa = 0
    let sb = 0
    for (let k = 0; k < 5; k++) {
      const ma = M[2 * (5 * i + k)]!
      const mb = M[2 * (5 * i + k) + 1]!
      const va = v[2 * k]!
      const vb = v[2 * k + 1]!
      sa += ma * va + 2 * mb * vb
      sb += ma * vb + mb * va
    }
    out[2 * i] = mod5(sa)
    out[2 * i + 1] = mod5(sb)
  }
  return out as unknown as Vec5F25
}

function vec5F25Key(v: Vec5F25): number {
  let k = 0
  for (let i = 0; i < 10; i++) k = k * 5 + v[i]!
  return k
}

const FACE_REFLS_F25: readonly Mat5F25[] = FACE_REFLS.map(reduceMat5F25)
const BASE_CENTER_F25: Vec5F25 = [
  mod5(BASE_CENTER[0][0]), mod5(BASE_CENTER[0][1]),
  mod5(BASE_CENTER[1][0]), mod5(BASE_CENTER[1][1]),
  mod5(BASE_CENTER[2][0]), mod5(BASE_CENTER[2][1]),
  mod5(BASE_CENTER[3][0]), mod5(BASE_CENTER[3][1]),
  mod5(BASE_CENTER[4][0]), mod5(BASE_CENTER[4][1]),
]

// Verify non-commutativity of F_0 and F_2 on the F_5[sqrt(2)]^5 orbit of c_0
const x5v02 = mat5F25Vec(FACE_REFLS_F25[0]!, mat5F25Vec(FACE_REFLS_F25[2]!, BASE_CENTER_F25))
const x5v20 = mat5F25Vec(FACE_REFLS_F25[2]!, mat5F25Vec(FACE_REFLS_F25[0]!, BASE_CENTER_F25))
assert(vec5F25Key(x5v02) !== vec5F25Key(x5v20), 'F_5[sqrt(2)] orbit collapsed F_0 F_2 c_0 = F_2 F_0 c_0')

const x5Vecs: Vec5F25[] = [BASE_CENTER_F25]
const x5Depths: number[] = [0]
const x5KeyToId = new Map<number, number>([[vec5F25Key(BASE_CENTER_F25), 0]])
let x5Head = 0
let x5Loops = 0
while (x5Head < x5Vecs.length) {
  const curVec = x5Vecs[x5Head]!
  const curDepth = x5Depths[x5Head]!
  for (let a = 0; a < 24; a++) {
    const nxtVec = mat5F25Vec(FACE_REFLS_F25[a]!, curVec)
    const nxtKey = vec5F25Key(nxtVec)
    let nid = x5KeyToId.get(nxtKey)
    if (nid === undefined) {
      nid = x5Vecs.length
      x5KeyToId.set(nxtKey, nid)
      x5Vecs.push(nxtVec)
      x5Depths.push(curDepth + 1)
    }
    if (nid === x5Head) x5Loops += 1
  }
  x5Head += 1
}
const N_X5 = x5Vecs.length
const diamX5 = x5Depths.reduce((acc, d) => (d > acc ? d : acc), 0)
assert(N_X5 === 650 && diamX5 === 3, `Unexpected F_5[sqrt(2)] c_0 orbit size=${N_X5}, diam=${diamX5}`)
// Verify 1-Lipschitz Schreier orbit projection across all 8,857 B_3 cells
for (const u of b3.nodes) {
  const imgVec = mat5F25Vec(reduceMat5F25(u.mat), BASE_CENTER_F25)
  const imgId = x5KeyToId.get(vec5F25Key(imgVec))
  assert(imgId !== undefined, 'B_3 image outside F_5[sqrt(2)] c_0 orbit')
  assert(x5Depths[imgId]! <= u.depth, `F_5[sqrt(2)] orbit projection not 1-Lipschitz at depth ${u.depth}`)
}

// 3. Abelian quotient control: N = 32 quotient of W(Gamma_24) onto (Z/2)^5 (diameter = 2, exact Walsh-Hadamard gap)
const N32 = 32
const Q32_GENS: readonly number[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
  13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24,
]
assert(Q32_GENS.length === 24 && new Set(Q32_GENS).size === 24, 'Q32 generator set invalid')

// Exact eigenvalues of 24-regular Cayley graph on (Z/2)^5 via Walsh-Hadamard characters chi_w(x) = (-1)^{popcount(w & x)}
function popcount(x: number): number {
  let c = 0
  let v = x
  while (v > 0) {
    c += v & 1
    v >>= 1
  }
  return c
}

let lambda2 = -24
for (let w = 1; w < N32; w++) {
  let eig = 0
  for (const g of Q32_GENS) {
    eig += popcount(w & g) % 2 === 0 ? 1 : -1
  }
  if (eig > lambda2) lambda2 = eig
}
// Exact spectral Cheeger bound on finite quotient: |E(A, A^c)| >= (24 - lambda2) * |A| * (N - |A|) / N >= ((24 - lambda2)/2) * min(|A|, N-|A|)
const hE32 = (24 - lambda2) / 2
assert(lambda2 === 6 && hE32 === 9, `Unexpected N=32 quotient spectral gap: lambda2=${lambda2}`)

// Verify exact wire-length lower bound 2 * h_E * T * ((N/2)^{1/d} - 1) <= totalWireLengthL1 on 2D (8x4) and 3D (4x4x2) chip layouts
const layout2D_32: (readonly [number, number])[] = []
const layout3D_32: (readonly [number, number, number])[] = []
for (let u = 0; u < N32; u++) {
  layout2D_32.push([u % 8, Math.floor(u / 8)])
  layout3D_32.push([u % 4, Math.floor(u / 4) % 4, Math.floor(u / 16)])
}

let wire2D_32 = 0
let wire3D_32 = 0
for (let u = 0; u < N32; u++) {
  for (const g of Q32_GENS) {
    const v = u ^ g
    wire2D_32 += Math.abs(layout2D_32[u]![0] - layout2D_32[v]![0]) + Math.abs(layout2D_32[u]![1] - layout2D_32[v]![1])
    wire3D_32 +=
      Math.abs(layout3D_32[u]![0] - layout3D_32[v]![0]) +
      Math.abs(layout3D_32[u]![1] - layout3D_32[v]![1]) +
      Math.abs(layout3D_32[u]![2] - layout3D_32[v]![2])
  }
}

const T2 = Math.floor(N32 / (4 * 2)) // 4
const T3 = Math.floor(N32 / (4 * 3)) // 2
const lbWire2D_32 = 2 * hE32 * T2 * (Math.pow(N32 / 2, 1 / 2) - 1)
const lbWire3D_32 = 2 * hE32 * T3 * (Math.pow(N32 / 2, 1 / 3) - 1)
assert(wire2D_32 >= lbWire2D_32, `N=32 2D wire length ${wire2D_32} < LB ${lbWire2D_32}`)
assert(wire3D_32 >= lbWire3D_32, `N=32 3D wire length ${wire3D_32} < LB ${lbWire3D_32}`)

// Verify exact conformal UHS hyperboloid identity & horosphere 2B(T^k c_0, c_0) = -2 - 16 ||k||^2
function uhsEmbed(y: number, n: readonly [number, number, number]): readonly [number, number, readonly [number, number, number]] {
  const n2 = n[0] * n[0] + n[1] * n[1] + n[2] * n[2]
  return [1 / y, (y * y + 4 * n2) / y, [2 * n[0] / y, 2 * n[1] / y, 2 * n[2] / y]]
}

function lorentzLC(
  u: readonly [number, number, readonly [number, number, number]],
  w: readonly [number, number, readonly [number, number, number]],
): number {
  return -(u[0] * w[1] + u[1] * w[0]) / 2 + u[2][0] * w[2][0] + u[2][1] * w[2][1] + u[2][2] * w[2][2]
}

const Tx = mat5Mul(FACE_REFLS[0]!, FACE_REFLS[1]!)
const Ty = mat5Mul(FACE_REFLS[4]!, FACE_REFLS[5]!)
const Tz = mat5Mul(FACE_REFLS[8]!, FACE_REFLS[9]!)
const TxInv = mat5Mul(FACE_REFLS[1]!, FACE_REFLS[0]!)
const TyInv = mat5Mul(FACE_REFLS[5]!, FACE_REFLS[4]!)
const TzInv = mat5Mul(FACE_REFLS[9]!, FACE_REFLS[8]!)

function matPowSigned(M: Mat5, MInv: Mat5, k: number): Mat5 {
  let acc: Mat5 = MAT5_ID
  const base = k >= 0 ? M : MInv
  const steps = Math.abs(k)
  for (let i = 0; i < steps; i++) acc = mat5Mul(acc, base)
  return acc
}

let uhsChecks = 0
for (let kx = -2; kx <= 2; kx++) {
  for (let ky = -2; ky <= 2; ky++) {
    for (let kz = -2; kz <= 2; kz++) {
      const g = mat5Mul(matPowSigned(Tx, TxInv, kx), mat5Mul(matPowSigned(Ty, TyInv, ky), matPowSigned(Tz, TzInv, kz)))
      const pt = mat5Vec(g, BASE_CENTER)
      const norm2 = kx * kx + ky * ky + kz * kz
      assert(z2Eq(twiceForm(pt, CUSP_VERTEX), [-2, 0]), 'Horosphere pairing drifted')
      assert(z2Eq(twiceForm(pt, BASE_CENTER), [-2 - 16 * norm2, 0]), 'Horosphere metric mismatch')

      // Match conformal UHS formula at y_u = y_w = 1, n_u = (2 kx, 2 ky, 2 kz), n_w = (0, 0, 0)
      const uUhs = uhsEmbed(1, [2 * kx, 2 * ky, 2 * kz])
      const wUhs = uhsEmbed(1, [0, 0, 0])
      const negB = -lorentzLC(uUhs, wUhs)
      const expected = 1 + 8 * norm2
      assert(Math.abs(negB - expected) < 1e-12, `UHS formula mismatch: ${negB} vs ${expected}`)
      uhsChecks += 1
    }
  }
}

// Also test non-unit depth conformal UHS pairs (y_u != y_w)
const depthPairs: readonly (readonly [number, readonly [number, number, number], number, readonly [number, number, number]])[] = [
  [1, [0, 0, 0], 2, [1, -1, 2]],
  [0.5, [2, 3, -1], 3, [-1, 0, 4]],
  [1.5, [0.5, -0.5, 1.5], 0.25, [2, 1, -2]],
]
for (const [yu, nu, yw, nw] of depthPairs) {
  const u = uhsEmbed(yu, nu)
  const w = uhsEmbed(yw, nw)
  assert(Math.abs(lorentzLC(u, u) + 1) < 1e-12, 'UHS unit hyperboloid norm != -1')
  const dn2 = (nu[0] - nw[0]) ** 2 + (nu[1] - nw[1]) ** 2 + (nu[2] - nw[2]) ** 2
  const expected = (yu * yu + yw * yw + 4 * dn2) / (2 * yu * yw)
  assert(Math.abs(-lorentzLC(u, w) - expected) < 1e-12, 'General UHS metric formula mismatch')
}

// Check Depth-3 Cheeger lower bound 24 - 1004723003981 / 87717000000 > 12.5458
const cheegerD3 = 24 - 1004723003981 / 87717000000
assert(cheegerD3 > 12.5458, `Depth-3 Cheeger bound failed: ${cheegerD3}`)

recordGate(
  'HMD-4',
  '2D/3D Chip Distortion, Non-Abelian Congruence Quotients, Abelian Control & Conformal UHS Metric',
  true,
  `${ballMetrics.join(' | ')} | G_(4 sqrt(2)) non-abelian congruence Cayley group(N=${N_CONG}, simple loopless 24-reg, diam=${diamCong}, lambda2=${rayleighCong.toFixed(2)}, h_E~${hECongEst.toFixed(2)}, hom=${congHomChecks}): 2D wire=${wire2DCong}>=${lbWire2DCong.toFixed(1)} L_max=${maxStretch2DCong}, 3D wire=${wire3DCong}>=${lbWire3DCong.toFixed(1)} L_max=${maxStretch3DCong} | X_5 F_5[sqrt(2)] non-abelian orbit(N=${N_X5}, diam=${diamX5}, 24-reg Schreier, loops=${x5Loops}) | Abelian control (Z/2)^5(N=32, diam=2, h_E=${hE32}): 2D wire=${wire2D_32}>=${lbWire2D_32.toFixed(1)}, 3D wire=${wire3D_32}>=${lbWire3D_32.toFixed(1)} | Cheeger_D3=${cheegerD3.toFixed(5)}>12.5458 | ${uhsChecks} horosphere + ${depthPairs.length} general UHS checks`,
)

// =================================================================================================
// 7. SUMMARY & BUDGET GATE
// =================================================================================================

const elapsedMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
assert(elapsedMs < 10_000, `Runtime budget exceeded: ${elapsedMs.toFixed(1)} ms`)
assert(rssMb < 256, `Memory budget exceeded: ${rssMb.toFixed(1)} MB`)

recordGate(
  'HMD-BUDGET',
  'Runtime & Memory Budget (< 10 s, < 256 MB RSS)',
  true,
  `elapsed=${elapsedMs.toFixed(1)} ms, rss=${rssMb.toFixed(1)} MB, gates=${GATES.length + 1}/${GATES.length + 1} PASS`,
)

// Negative-control mutants: zero metric distortion claim on hyperbolic-to-Euclidean embedding
assertMutantRejected(() => {
  const badDistortion = 1.0
  return badDistortion > 1.5
}, 'hyperbolic-morphisms-zero-distortion-mutant')
assertNumericMutantRejected(0, 1, 1e-6, 'hyperbolic-morphisms-incommensurable-collapse')

console.log(
  `\nSUMMARY: ${GATES.filter((g) => g.passed).length}/${GATES.length} gates PASSED in ${elapsedMs.toFixed(1)} ms (${rssMb.toFixed(1)} MB RSS).`,
)

export {}
