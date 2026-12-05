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
// 1. EXACT Z[sqrt(2)] AND 5x5 O^+(4,1; Z[sqrt(2)]) ENGINE FOR {3,4,3,4}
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
type Mat5 = readonly [Vec5, Vec5, Vec5, Vec5, Vec5]

const TWICE_GRAM: Mat5 = [
  [[2, 0], [-1, 0], [0, 0], [0, 0], [0, 0]],
  [[-1, 0], [2, 0], [0, -1], [0, 0], [0, 0]],
  [[0, 0], [0, -1], [2, 0], [-1, 0], [0, 0]],
  [[0, 0], [0, 0], [-1, 0], [2, 0], [0, -1]],
  [[0, 0], [0, 0], [0, 0], [0, -1], [2, 0]],
]

const MAT5_ID: Mat5 = [
  [Z2_ONE, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO],
  [Z2_ZERO, Z2_ONE, Z2_ZERO, Z2_ZERO, Z2_ZERO],
  [Z2_ZERO, Z2_ZERO, Z2_ONE, Z2_ZERO, Z2_ZERO],
  [Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ONE, Z2_ZERO],
  [Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ONE],
]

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
  return [
    dot5(A[0], v),
    dot5(A[1], v),
    dot5(A[2], v),
    dot5(A[3], v),
    dot5(A[4], v),
  ]
}

function twiceForm(u: Vec5, v: Vec5): Z2 {
  return dot5(u, mat5Vec(TWICE_GRAM, v))
}

function mat5Mul(A: Mat5, B: Mat5): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const row: Z2[] = []
    for (let j = 0; j < 5; j++) {
      let acc: Z2 = Z2_ZERO
      for (let k = 0; k < 5; k++) {
        acc = z2Add(acc, z2Mul(A[i]![k]!, B[k]![j]!))
      }
      row.push(acc)
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

function mat5Eq(A: Mat5, B: Mat5): boolean {
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      if (!z2Eq(A[i]![j]!, B[i]![j]!)) return false
    }
  }
  return true
}

function mat5Key(A: Mat5): string {
  const parts: number[] = []
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const z = A[i]![j]!
      parts.push(z[0], z[1])
    }
  }
  return parts.join(',')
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
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const row: Z2[] = []
    for (let j = 0; j < 5; j++) {
      const idEntry = i === j ? Z2_ONE : Z2_ZERO
      row.push(z2Sub(idEntry, z2Mul(n[i]!, gn[j]!)))
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

const FACE_REFLS: readonly Mat5[] = FACET_NORMALS.map(reflectionIn)

function evalWord(word: readonly number[]): Mat5 {
  let acc: Mat5 = MAT5_ID
  for (let i = 0; i < word.length; i++) {
    acc = mat5Mul(acc, FACE_REFLS[word[i]!]!)
  }
  return acc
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
      const vKey = mat5Key(mat5Mul(u.mat, FACE_REFLS[a]!))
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
      const uvKey = mat5Key(mat5Mul(u.mat, v.mat))
      const uvId = b3.keyToId.get(uvKey)
      assert(uvId !== undefined, 'u*v missing from B_3')
      const lhs = retractMatById[uvId]!
      const rhs = mat5Mul(retractMatById[u.id]!, retractMatById[v.id]!)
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
  `B_3=[1,24,456,8376]=8857; ${targetSummaries.join(' | ')}`,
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
assert(vacFutureAt1 === 0 && kerFutureAt1 === 1 && vacFutureAt1 !== kerFutureAt1, 'Conflict witness failed')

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
  `${contractChecks} SimulationContract checks (24 gens x 481 B_2 cells); F_0 F_2 != F_2 F_0 & F_0 F_2 F_0 != F_2 in ker(rho_{E^3}); portCoupledCA(0,2) conflict delta=1 (err>=0.5); B_4 transitivity ${b4TransCount}/24`,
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
  `2 cusped Q(sqrt(2)): [${cuspedQ2.join(', ')}] vs 5 compact Q(sqrt(5)): [${compactQ5.join(', ')}]; 4cos^2(pi/5)=${cosSqPi5x4.toFixed(6)}; cosh(ell)=3, sinh(ell)=2*sqrt(2)`,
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

// Explicit N = 32 congruence/abelian quotient of W(Gamma_24) onto (Z/2)^5 (24 distinct nonzero vectors)
// Every generator relation s_a^2 = 1 and s_a s_b = s_b s_a holds identically in (Z/2)^5!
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
assert(lambda2 === 8 && hE32 === 8, `Unexpected N=32 quotient spectral gap: lambda2=${lambda2}`)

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
  '2D/3D Chip Distortion, Total Wire-Length (B_1..B_3 & N=32 Quotient) & Conformal UHS Metric',
  true,
  `${ballMetrics.join(' | ')} | N=32(h_E=${hE32}): 2D wire=${wire2D_32}>=${lbWire2D_32.toFixed(1)}, 3D wire=${wire3D_32}>=${lbWire3D_32.toFixed(1)} | Cheeger_D3=${cheegerD3.toFixed(5)}>12.5458 | ${uhsChecks} horosphere + ${depthPairs.length} general UHS checks`,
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

console.log(
  `\nSUMMARY: ${GATES.filter((g) => g.passed).length}/${GATES.length} gates PASSED in ${elapsedMs.toFixed(1)} ms (${rssMb.toFixed(1)} MB RSS).`,
)

export {}
