// Hurwitz Composition-Algebra Theorem, Uniform 3-Symbol Steinberg 2-IPDA Contours,
// Catalyst-Free Full-W(F_4) Ballistic Self-Assembly & 24-Color forwardOrder Verification Suite
//
// Strictly standalone (ZERO external imports, ends with `export {}`), strictly deterministic
// (fully deterministic, exact integer / BigInt & Cartier-Foata RACG arithmetic), strict TypeScript
// clean (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), fast (< 10 s).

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
// SHARED 4D D_4 / Γ_24 GEOMETRY, FULL 1,152-ELEMENT W(F_4), AND EXACT CARTIER-FOATA RACG W(Γ_24)
// =================================================================================================

type Root4 = readonly [number, number, number, number]

const D4_ROOTS: readonly Root4[] = [
  [ 1,  1,  0,  0], [ 1, -1,  0,  0], [-1,  1,  0,  0], [-1, -1,  0,  0],
  [ 1,  0,  1,  0], [ 1,  0, -1,  0], [-1,  0,  1,  0], [-1,  0, -1,  0],
  [ 1,  0,  0,  1], [ 1,  0,  0, -1], [-1,  0,  0,  1], [-1,  0,  0, -1],
  [ 0,  1,  1,  0], [ 0,  1, -1,  0], [ 0, -1,  1,  0], [ 0, -1, -1,  0],
  [ 0,  1,  0,  1], [ 0,  1,  0, -1], [ 0, -1,  0,  1], [ 0, -1,  0, -1],
  [ 0,  0,  1,  1], [ 0,  0,  1, -1], [ 0,  0, -1,  1], [ 0,  0, -1, -1],
]

function dot4(a: number, b: number): number {
  const u = D4_ROOTS[a]!
  const v = D4_ROOTS[b]!
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

function det4(a: number, b: number, c: number, d: number): number {
  const m = [D4_ROOTS[a]!, D4_ROOTS[b]!, D4_ROOTS[c]!, D4_ROOTS[d]!]
  const det3 = (r0: number, r1: number, r2: number, c0: number, c1: number, c2: number): number =>
    m[r0]![c0]! * (m[r1]![c1]! * m[r2]![c2]! - m[r1]![c2]! * m[r2]![c1]!) -
    m[r0]![c1]! * (m[r1]![c0]! * m[r2]![c2]! - m[r1]![c2]! * m[r2]![c0]!) +
    m[r0]![c2]! * (m[r1]![c0]! * m[r2]![c1]! - m[r1]![c1]! * m[r2]![c0]!)
  return (
    m[0]![0]! * det3(1, 2, 3, 1, 2, 3) -
    m[0]![1]! * det3(1, 2, 3, 0, 2, 3) +
    m[0]![2]! * det3(1, 2, 3, 0, 1, 3) -
    m[0]![3]! * det3(1, 2, 3, 0, 1, 2)
  )
}

const OPP_SLOT: number[] = Array.from({ length: 24 }, (_, a) => {
  for (let b = 0; b < 24; b++) if (dot4(a, b) === -2) return b
  throw new Error(`No antipodal slot for ${a}`)
})

const ADJ_MASK: number[] = new Array<number>(24).fill(0)
const ADJ_LIST: number[][] = Array.from({ length: 24 }, () => [])
for (let a = 0; a < 24; a++) {
  for (let b = 0; b < 24; b++) {
    if (dot4(a, b) === 1) {
      ADJ_MASK[a] = ADJ_MASK[a]! | (1 << b)
      ADJ_LIST[a]!.push(b)
    }
  }
}

function popcount(m: number): number {
  let c = 0
  let x = m
  while (x !== 0) {
    x &= x - 1
    c++
  }
  return c
}

function bitsOf(m: number): number[] {
  const res: number[] = []
  for (let i = 0; i < 24; i++) if ((m & (1 << i)) !== 0) res.push(i)
  return res
}

function canonicalize(word: readonly number[]): number[] {
  const rem = word.slice()
  const out: number[] = []
  while (rem.length > 0) {
    let blocked = 0
    const layerIdx: number[] = []
    for (let i = 0; i < rem.length; i++) {
      const g = rem[i]!
      if ((blocked & (1 << g)) === 0) layerIdx.push(i)
      blocked |= (~ADJ_MASK[g]!) & ((1 << 24) - 1)
    }
    const layer = layerIdx.map(i => rem[i]!).sort((a, b) => a - b)
    for (const g of layer) out.push(g)
    for (let k = layerIdx.length - 1; k >= 0; k--) rem.splice(layerIdx[k]!, 1)
  }
  return out
}

function racgMul(word: readonly number[], g: number): number[] {
  for (let i = word.length - 1; i >= 0; i--) {
    const w = word[i]!
    if (w === g) return canonicalize(word.slice(0, i).concat(word.slice(i + 1)))
    if ((ADJ_MASK[w]! & (1 << g)) === 0) break
  }
  return canonicalize(word.concat([g]))
}

function rightDescentMask(word: readonly number[]): number {
  let mask = 0
  let blocked = 0
  for (let i = word.length - 1; i >= 0; i--) {
    const g = word[i]!
    if ((blocked & (1 << g)) === 0) mask |= (1 << g)
    blocked |= (~ADJ_MASK[g]!) & ((1 << 24) - 1)
  }
  return mask
}

function leftDescentMask(word: readonly number[]): number {
  let mask = 0
  let blocked = 0
  for (let i = 0; i < word.length; i++) {
    const g = word[i]!
    if ((blocked & (1 << g)) === 0) mask |= (1 << g)
    blocked |= (~ADJ_MASK[g]!) & ((1 << 24) - 1)
  }
  return mask
}

// Generate full 1,152-element W(F_4) as permutations of Fin 24
const ROOT_MAP = new Map<string, number>()
D4_ROOTS.forEach((r, i) => ROOT_MAP.set(r.join(','), i))

function reflectRoot(v: Root4, n: Root4): Root4 {
  const d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2] + v[3] * n[3]
  const nn = n[0] * n[0] + n[1] * n[1] + n[2] * n[2] + n[3] * n[3]
  return [
    Math.round(v[0] - (2 * d * n[0]) / nn),
    Math.round(v[1] - (2 * d * n[1]) / nn),
    Math.round(v[2] - (2 * d * n[2]) / nn),
    Math.round(v[3] - (2 * d * n[3]) / nn),
  ]
}

const F4_NORMALS: readonly Root4[] = [
  [1, -1, 0, 0],
  [0, 1, -1, 0],
  [0, 0, 1, 0],
  [-1, -1, -1, -1],
]

const F4_GEN_PERMS: number[][] = F4_NORMALS.map(n =>
  D4_ROOTS.map(r => {
    const idx = ROOT_MAP.get(reflectRoot(r, n).join(','))
    if (idx === undefined) throw new Error('Reflection left D_4')
    return idx
  }),
)

const WF4_PERMS: number[][] = [Array.from({ length: 24 }, (_, i) => i)]
const WF4_SEEN = new Set<string>([WF4_PERMS[0]!.join(',')])
for (let head = 0; head < WF4_PERMS.length; head++) {
  const p = WF4_PERMS[head]!
  for (const g of F4_GEN_PERMS) {
    const q = p.map(x => g[x]!)
    const k = q.join(',')
    if (!WF4_SEEN.has(k)) {
      WF4_SEEN.add(k)
      WF4_PERMS.push(q)
    }
  }
}

// =================================================================================================
// GATE 1: HURWITZ COMPOSITION-ALGEBRA THEOREM (R, C, H, O + NEGATIVE CONTROLS n = 3, 5, 6)
// =================================================================================================

console.log('\n=== GATE 1: HURWITZ COMPOSITION-ALGEBRA THEOREM (dim in {1, 2, 4, 8}) ===')

function normSqBig(v: readonly bigint[]): bigint {
  let s = 0n
  for (const x of v) s += x * x
  return s
}

const mulR = (x: readonly bigint[], y: readonly bigint[]): bigint[] => [x[0]! * y[0]!]

const mulC = (x: readonly bigint[], y: readonly bigint[]): bigint[] => [
  x[0]! * y[0]! - x[1]! * y[1]!,
  x[0]! * y[1]! + x[1]! * y[0]!,
]

const mulH = (x: readonly bigint[], y: readonly bigint[]): bigint[] => [
  x[0]! * y[0]! - x[1]! * y[1]! - x[2]! * y[2]! - x[3]! * y[3]!,
  x[0]! * y[1]! + x[1]! * y[0]! + x[2]! * y[3]! - x[3]! * y[2]!,
  x[0]! * y[2]! - x[1]! * y[3]! + x[2]! * y[0]! + x[3]! * y[1]!,
  x[0]! * y[3]! + x[1]! * y[2]! - x[2]! * y[1]! + x[3]! * y[0]!,
]

const mulO = (x: readonly bigint[], y: readonly bigint[]): bigint[] => [
  x[0]! * y[0]! - x[1]! * y[1]! - x[2]! * y[2]! - x[3]! * y[3]! - x[4]! * y[4]! - x[5]! * y[5]! - x[6]! * y[6]! - x[7]! * y[7]!,
  x[0]! * y[1]! + x[1]! * y[0]! + x[2]! * y[3]! - x[3]! * y[2]! + x[4]! * y[5]! - x[5]! * y[4]! - x[6]! * y[7]! + x[7]! * y[6]!,
  x[0]! * y[2]! - x[1]! * y[3]! + x[2]! * y[0]! + x[3]! * y[1]! + x[4]! * y[6]! + x[5]! * y[7]! - x[6]! * y[4]! - x[7]! * y[5]!,
  x[0]! * y[3]! + x[1]! * y[2]! - x[2]! * y[1]! + x[3]! * y[0]! + x[4]! * y[7]! - x[5]! * y[6]! + x[6]! * y[5]! - x[7]! * y[4]!,
  x[0]! * y[4]! - x[1]! * y[5]! - x[2]! * y[6]! - x[3]! * y[7]! + x[4]! * y[0]! + x[5]! * y[1]! + x[6]! * y[2]! + x[7]! * y[3]!,
  x[0]! * y[5]! + x[1]! * y[4]! - x[2]! * y[7]! + x[3]! * y[6]! - x[4]! * y[1]! + x[5]! * y[0]! - x[6]! * y[3]! + x[7]! * y[2]!,
  x[0]! * y[6]! + x[1]! * y[7]! + x[2]! * y[4]! - x[3]! * y[5]! - x[4]! * y[2]! + x[5]! * y[3]! + x[6]! * y[0]! - x[7]! * y[1]!,
  x[0]! * y[7]! - x[1]! * y[6]! + x[2]! * y[5]! + x[3]! * y[4]! - x[4]! * y[3]! - x[5]! * y[2]! + x[6]! * y[1]! + x[7]! * y[0]!,
]

function detVec(dim: number, seed: number): bigint[] {
  const out: bigint[] = []
  for (let i = 0; i < dim; i++) {
    const val = ((seed * (i + 3) + (i * i + 1) * 7) % 11) - 5
    out.push(BigInt(val))
  }
  return out
}

const hurwitzWitnesses: readonly [number, string, (x: readonly bigint[], y: readonly bigint[]) => bigint[]][] = [
  [1, 'R', mulR],
  [2, 'C', mulC],
  [4, 'H', mulH],
  [8, 'O', mulO],
]

let hurwitzPairsTested = 0
let hurwitzDefects = 0
for (const [dim, , mul] of hurwitzWitnesses) {
  for (let s1 = 1; s1 <= 16; s1++) {
    const x = detVec(dim, s1)
    for (let s2 = 1; s2 <= 16; s2++) {
      const y = detVec(dim, s2 + 100)
      const lhs = normSqBig(mul(x, y))
      const rhs = normSqBig(x) * normSqBig(y)
      hurwitzPairsTested++
      if (lhs !== rhs) hurwitzDefects++
    }
  }
}

recordCheck(
  'G1',
  'G1.1',
  'Exact BigInt norm multiplicativity for R, C, H, O (dim 1, 2, 4, 8)',
  hurwitzDefects === 0 && hurwitzPairsTested === 1024,
  `tested=${hurwitzPairsTested} pairs across dim={1,2,4,8}, defects=${hurwitzDefects}`,
)

// Negative controls for n = 3, 5, 6:
// (1) Exact real Clifford Cl_{0, n-1} minimal real representation dimension obstruction (dim_R(irrep) > n)
// (2) Concrete odd-dimension skew-symmetric determinant collapse det(S) = 0 in n = 3 and n = 5
// (3) Concrete n = 6 obstruction: J_1^2 = -I_6 splits R^6 = C^3, so any J_2 anticommuting with J_1
//     induces a 3x3 complex skew-symmetric matrix B (B^T = -B), which always has det(B) = 0 (3 is odd)
// (4) Concrete 3D cross-product norm-multiplicativity failure witness
function minimalRealCliffordModuleDim(m: number): number {
  // Real Clifford algebra Cl_{0, m} (Bott period 8): minimal faithful real module dimension
  // m mod 8: 0->1, 1->2, 2->4, 3->4, 4->8, 5->8, 6->8, 7->8, multiplying by 16 per +8
  const base = [1, 2, 4, 4, 8, 8, 8, 8] as const
  const q = Math.floor(m / 8)
  const r = m % 8
  return base[r]! * (1 << (4 * q))
}

function hurwitzCliffordAllows(n: number): boolean {
  // For an n-dimensional composition algebra, R^n carries a real Cl_{0, n-1} module, so
  // minimalRealCliffordModuleDim(n - 1) must divide n (and in particular be <= n).
  const minDim = minimalRealCliffordModuleDim(n - 1)
  return n >= minDim && n % minDim === 0
}

function detBig(M: readonly (readonly bigint[])[]): bigint {
  const n = M.length
  if (n === 1) return M[0]![0]!
  if (n === 2) return M[0]![0]! * M[1]![1]! - M[0]![1]! * M[1]![0]!
  let sum = 0n
  for (let c = 0; c < n; c++) {
    const sub: bigint[][] = []
    for (let r = 1; r < n; r++) {
      const row: bigint[] = []
      for (let j = 0; j < n; j++) if (j !== c) row.push(M[r]![j]!)
      sub.push(row)
    }
    const term = M[0]![c]! * detBig(sub)
    sum += c % 2 === 0 ? term : -term
  }
  return sum
}

function skewMatrixBig(n: number, seed: number): bigint[][] {
  const M = Array.from({ length: n }, () => Array<bigint>(n).fill(0n))
  let idx = 1
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const v = BigInt(((seed * (idx + 3) + idx * idx * 5) % 9) - 4)
      M[i]![j] = v
      M[j]![i] = -v
      idx++
    }
  }
  return M
}

// Verify exact det = 0 for 32 deterministic skew-symmetric 3x3 and 5x5 matrices
let oddSkewNonZero = 0
for (let s = 1; s <= 16; s++) {
  if (detBig(skewMatrixBig(3, s)) !== 0n) oddSkewNonZero++
  if (detBig(skewMatrixBig(5, s)) !== 0n) oddSkewNonZero++
}

// Verify n = 6 obstruction: any 6x6 real skew-symmetric J_2 anticommuting with J_1 = diag(J, J, J)
// takes block form [[A, B], [B, -A]] with A^T = -A and B^T = -B in 3x3, so its C^3 matrix (A + i B)
// is 3x3 complex skew-symmetric and det(J_2) = |det_C(A + i B)|^2 = 0 identically!
let n6AntiCommNonZero = 0
for (let s = 1; s <= 16; s++) {
  const A = skewMatrixBig(3, s)
  const B = skewMatrixBig(3, s + 50)
  const J2: bigint[][] = Array.from({ length: 6 }, () => Array<bigint>(6).fill(0n))
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      J2[i]![j] = A[i]![j]!
      J2[i]![j + 3] = B[i]![j]!
      J2[i + 3]![j] = B[i]![j]!
      J2[i + 3]![j + 3] = -A[i]![j]!
    }
  }
  if (detBig(J2) !== 0n) n6AntiCommNonZero++
}

const allowed1to16: number[] = []
for (let n = 1; n <= 16; n++) if (hurwitzCliffordAllows(n)) allowed1to16.push(n)

// Explicit n = 3 cross-product failure witness: u = (1, 1, 0), v = (1, 0, 1) -> ||u x v||^2 = 3 != 4 = ||u||^2 ||v||^2
const u3 = [1n, 1n, 0n] as const
const v3 = [1n, 0n, 1n] as const
const cross3 = [
  u3[1] * v3[2] - u3[2] * v3[1],
  u3[2] * v3[0] - u3[0] * v3[2],
  u3[0] * v3[1] - u3[1] * v3[0],
] as const
const n3CrossFails = normSqBig(cross3) !== normSqBig(u3) * normSqBig(v3)
const neg356Blocked =
  !hurwitzCliffordAllows(3) &&
  !hurwitzCliffordAllows(5) &&
  !hurwitzCliffordAllows(6) &&
  minimalRealCliffordModuleDim(2) === 4 &&
  minimalRealCliffordModuleDim(4) === 8 &&
  minimalRealCliffordModuleDim(5) === 8

recordCheck(
  'G1',
  'G1.2',
  'Hurwitz negative controls for n = 3, 5, 6 (Clifford module dims, skew det=0 obstructions, 3D failure)',
  allowed1to16.join(',') === '1,2,4,8' && neg356Blocked && oddSkewNonZero === 0 && n6AntiCommNonZero === 0 && n3CrossFails,
  `allowed(1..16)=[${allowed1to16.join(',')}], minClDim(3,5,6)=(4,8,8), skewDet!=0(n=3,5)=${oddSkewNonZero}/32, n=6 antiCommDet!=0=${n6AntiCommNonZero}/16, 3D ||u x v||^2=${normSqBig(cross3)} != ${normSqBig(u3) * normSqBig(v3)}`,
)

// =================================================================================================
// GATE 2: UNIFORM 3-SYMBOL STEINBERG COLLAPSE, MASLOV LEVEL-2 2-IPDA, DUAL GRAPH & CUSP EULER LAW
// =================================================================================================

console.log('\n=== GATE 2: UNIFORM 3-SYMBOL STEINBERG 2-IPDA CONTOURS & DUAL-GRAPH LAWS ===')

const EDGES: [number, number][] = []
const EDGE_IDX = new Map<string, number>()
for (let a = 0; a < 24; a++) {
  for (let b = a + 1; b < 24; b++) {
    if (dot4(a, b) === 1) {
      EDGE_IDX.set(`${a},${b}`, EDGES.length)
      EDGES.push([a, b])
    }
  }
}

const TRIS: [number, number, number][] = []
for (let a = 0; a < 24; a++) {
  for (let b = a + 1; b < 24; b++) {
    if (dot4(a, b) !== 1) continue
    for (let c = b + 1; c < 24; c++) {
      if (dot4(a, c) === 1 && dot4(b, c) === 1) TRIS.push([a, b, c])
    }
  }
}

const CYCLIC_BITS =
  '001111000011110000111100001111000000110000110000110000111100110011001100110011001100110011111111'

const dirEdge = (u: number, v: number): number => {
  if (dot4(u, v) !== 1) return 0
  if (u < v) return CYCLIC_BITS[EDGE_IDX.get(`${u},${v}`)!] === '0' ? 1 : 0
  return CYCLIC_BITS[EDGE_IDX.get(`${v},${u}`)!] === '1' ? 1 : 0
}

// Explicit 96 <-> 96 K_3 <-> K_2 perfect matching
const TRI_TO_EDGE = [
  2, 33, 0, 1, 3, 40, 56, 7, 4, 73, 6, 5, 8, 11, 35, 10, 39, 9, 57, 15, 14, 12, 84, 13,
  44, 45, 16, 18, 17, 21, 64, 19, 20, 23, 22, 77, 24, 27, 47, 50, 25, 53, 26, 69, 28, 31, 30, 29,
  32, 62, 34, 75, 36, 37, 38, 43, 78, 79, 42, 41, 48, 49, 74, 46, 82, 83, 67, 51, 52, 55, 54, 87,
  58, 59, 92, 93, 60, 63, 94, 61, 88, 89, 66, 65, 68, 71, 70, 95, 72, 90, 76, 91, 80, 81, 86, 85,
] as const

const all96Cyclic = TRIS.every(([a, b, c]) =>
  (dirEdge(a, b) === 1 && dirEdge(b, c) === 1 && dirEdge(c, a) === 1) ||
  (dirEdge(a, c) === 1 && dirEdge(c, b) === 1 && dirEdge(b, a) === 1),
)
const all24OutDeg4 = Array.from({ length: 24 }, (_, u) =>
  ADJ_LIST[u]!.reduce((acc, v) => acc + dirEdge(u, v), 0),
).every(d => d === 4)

const edgeMatchSet = new Set<number>(TRI_TO_EDGE)
const matchingValid =
  edgeMatchSet.size === 96 &&
  TRIS.every(([a, b, c], ti) => {
    const [u, v] = EDGES[TRI_TO_EDGE[ti]!]!
    return (u === a && v === b) || (u === a && v === c) || (u === b && v === c)
  })

// Build exact Cartier-Foata shells S_0..S_3 and verify live preferred-son uniformity on S_1 -> S_2 -> S_3
const SHELLS: number[][][] = [[[]]]
const SHELL_MAPS: Map<string, number>[] = [new Map([['', 0]])]
for (let r = 0; r < 3; r++) {
  const nextShell: number[][] = []
  const nextMap = new Map<string, number>()
  for (const w of SHELLS[r]!) {
    const dm = rightDescentMask(w)
    for (let g = 0; g < 24; g++) {
      if ((dm & (1 << g)) !== 0) continue
      const nw = racgMul(w, g)
      const k = nw.join(',')
      if (!nextMap.has(k)) {
        nextMap.set(k, nextShell.length)
        nextShell.push(nw)
      }
    }
  }
  SHELLS.push(nextShell)
  SHELL_MAPS.push(nextMap)
}

const triMaskToPrefEdge = new Map<number, number>()
TRIS.forEach(([a, b, c], ti) => {
  const [u, v] = EDGES[TRI_TO_EDGE[ti]!]!
  triMaskToPrefEdge.set((1 << a) | (1 << b) | (1 << c), (1 << u) | (1 << v))
})

let uniformBranchOK = true
for (let r = 1; r <= 2; r++) {
  const Scur = SHELLS[r]!
  const Snext = SHELLS[r + 1]!
  const counts: [number, number, number][] = Scur.map(() => [0, 0, 0])
  for (const w of Snext) {
    const mask = rightDescentMask(w)
    const d = bitsOf(mask)
    let pGen = d[0]!
    if (d.length === 2) {
      const [a, b] = d
      pGen = dirEdge(a!, b!) === 1 ? b! : a!
    } else if (d.length === 3) {
      const prefEdge = triMaskToPrefEdge.get(mask)!
      pGen = bitsOf(mask ^ prefEdge)[0]!
    }
    const pw = racgMul(w, pGen)
    const pIdx = SHELL_MAPS[r]!.get(pw.join(','))!
    counts[pIdx]![d.length - 1] = counts[pIdx]![d.length - 1]! + 1
  }
  for (let i = 0; i < Scur.length; i++) {
    const m = popcount(rightDescentMask(Scur[i]!))
    const sig = counts[i]!.join(',')
    const want = m === 1 ? '15,4,0' : m === 2 ? '11,4,1' : '9,3,2'
    if (sig !== want) uniformBranchOK = false
  }
}

recordCheck(
  'G2',
  'G2.1',
  '96-cyclic-triangle orientation + 96<->96 matching -> uniform 3-symbol spanning tree on S_1..S_3',
  all96Cyclic && all24OutDeg4 && matchingValid && uniformBranchOK &&
    SHELLS[1]!.length === 24 && SHELLS[2]!.length === 456 && SHELLS[3]!.length === 8376,
  `cyclic96=${all96Cyclic}, outDeg4=${all24OutDeg4}, matching96=${matchingValid}, uniform(15,4,0|11,4,1|9,3,2)=${uniformBranchOK}, shells=[24,456,8376]`,
)

// True Maslov Level-2 2-IPDA (strictly push1, pop1, push2, pop2)
function run2IPDA(
  prods: Readonly<Record<string, readonly string[]>>,
  axiom: readonly string[],
  depth: number,
  input?: readonly string[],
): { generated: string[]; accepted: boolean } {
  const outer: string[][] = []
  for (let i = axiom.length - 1; i >= 0; i--) {
    const inner: string[] = ['$']
    for (let d = 0; d < depth; d++) inner.push('D')
    inner.push(axiom[i]!)
    outer.push(inner)
  }
  const generated: string[] = []
  let pos = 0
  while (outer.length > 0) {
    const top = outer[outer.length - 1]!
    const sym = top.pop()! // pop1
    const below = top[top.length - 1]!
    if (below === '$') {
      outer.pop() // pop2
      generated.push(sym)
      if (input !== undefined) {
        if (pos >= input.length || input[pos] !== sym) return { generated, accepted: false }
        pos++
      }
    } else if (below === 'D') {
      top.pop() // pop1('D')
      const rhs = prods[sym]!
      const baseCopy = top.slice()
      top.push(rhs[rhs.length - 1]!) // push1
      for (let k = rhs.length - 2; k >= 0; k--) {
        const dup = baseCopy.slice() // push2
        dup.push(rhs[k]!) // push1
        outer.push(dup)
      }
    } else {
      throw new Error(`Invalid stack symbol: ${below}`)
    }
  }
  return { generated, accepted: input === undefined ? true : pos === input.length }
}

const SPHERE_PRODS: Record<string, string[]> = {
  A: [...new Array<string>(15).fill('A'), ...new Array<string>(4).fill('B')],
  B: [...new Array<string>(11).fill('A'), ...new Array<string>(4).fill('B'), 'C'],
  C: [...new Array<string>(9).fill('A'), ...new Array<string>(3).fill('B'), ...new Array<string>(2).fill('C')],
}
const HORO_PRODS: Record<string, string[]> = {
  P: ['P'],
  Q: ['Q', 'R', 'R', 'F'],
  R: ['R', 'F'],
  F: ['F'],
}

let ipdaSphereOK = true
const sphereLens: number[] = []
for (let r = 1; r <= 3; r++) {
  const res = run2IPDA(SPHERE_PRODS, new Array<string>(24).fill('A'), r - 1)
  sphereLens.push(res.generated.length)
  const acc = run2IPDA(SPHERE_PRODS, new Array<string>(24).fill('A'), r - 1, res.generated).accepted
  const bad = res.generated.slice()
  const mid = Math.floor(bad.length / 2)
  bad[mid] = bad[mid] === 'A' ? 'B' : 'A'
  const rej = !run2IPDA(SPHERE_PRODS, new Array<string>(24).fill('A'), r - 1, bad).accepted
  if (res.generated.length !== SHELLS[r]!.length || !acc || !rej) ipdaSphereOK = false
}

let ipdaHoroOK = true
const horoLens: number[] = []
for (let r = 1; r <= 6; r++) {
  const res = run2IPDA(HORO_PRODS, ['P', 'P', 'Q', 'Q', 'Q', 'Q'], r - 1)
  horoLens.push(res.generated.length)
  if (res.generated.length !== 4 * r * r + 2) ipdaHoroOK = false
}

recordCheck(
  'G2',
  'G2.2',
  'Maslov Level-2 2-IPDA exact generation & recognition for {3,4,3,4} shells & {4,3,4} horosphere',
  ipdaSphereOK && ipdaHoroOK,
  `sphere=[${sphereLens.join(',')}] (corrupt rejected), horo(r=1..6)=[${horoLens.join(',')}]`,
)

// Dual graph G_2(S_r) universal degree law deg = m(9-m) & punctured-S^3 cusp Euler law V - E + F = 2
const L_CUSP = new Set<number>([0, 1, 4, 5, 8, 9])
let dualDegDefects = 0
let cuspEulerOK = true
const cuspSummaries: string[] = []

for (let r = 1; r <= 3; r++) {
  const S = SHELLS[r]!
  const map = SHELL_MAPS[r]!
  const gAdj: number[][] = Array.from({ length: S.length }, () => [])
  for (let i = 0; i < S.length; i++) {
    const w = S[i]!
    const dm = rightDescentMask(w)
    const dBits = bitsOf(dm)
    const nbs = new Set<number>()
    for (const a of dBits) {
      const parent = racgMul(w, a)
      for (const b of ADJ_LIST[a]!) {
        if ((dm & (1 << b)) !== 0) continue
        const j = map.get(racgMul(parent, b).join(','))
        if (j !== undefined && j !== i) nbs.add(j)
      }
    }
    gAdj[i] = [...nbs]
    const m = dBits.length
    if (gAdj[i]!.length !== m * (9 - m)) dualDegDefects++
  }
  const inCusp: number[] = []
  for (let i = 0; i < S.length; i++) {
    if (S[i]!.every(g => L_CUSP.has(g))) inCusp.push(i)
  }
  const cuspSet = new Set<number>(inCusp)
  const cuspAdj = new Map<number, Set<number>>()
  let cuspEdges = 0
  for (const u of inCusp) {
    const nbs = new Set<number>()
    for (const v of gAdj[u]!) {
      if (cuspSet.has(v)) {
        nbs.add(v)
        cuspEdges++
      }
    }
    cuspAdj.set(u, nbs)
  }
  cuspEdges /= 2
  // Explicitly enumerate every actual triangular face (unordered 3-cycle {u, v, w} with u < v < w)
  // in the induced cusp L^1-sphere graph G_2(S_r) ∩ L_CUSP (zero formula hardcoding!)
  let cuspFaces = 0
  for (let a = 0; a < inCusp.length; a++) {
    const u = inCusp[a]!
    const uNbs = cuspAdj.get(u)!
    for (let b = a + 1; b < inCusp.length; b++) {
      const v = inCusp[b]!
      if (!uNbs.has(v)) continue
      const vNbs = cuspAdj.get(v)!
      for (let c = b + 1; c < inCusp.length; c++) {
        const w = inCusp[c]!
        if (uNbs.has(w) && vNbs.has(w)) cuspFaces++
      }
    }
  }
  const V = inCusp.length
  const E = cuspEdges
  const F = cuspFaces
  const chi = V - E + F
  cuspSummaries.push(`r=${r}:(V=${V},E=${E},F=${F},chi=${chi})`)
  if (V !== 4 * r * r + 2 || E !== 12 * r * r || F !== 8 * r * r || chi !== 2) cuspEulerOK = false
}

recordCheck(
  'G2',
  'G2.3',
  'Universal dual-graph degree law deg(w)=m(9-m) & cusp-intersection Euler law chi=2 (r=1..3)',
  dualDegDefects === 0 && cuspEulerOK,
  `degDefects=${dualDegDefects}/8856, ${cuspSummaries.join(' ')}`,
)

// =================================================================================================
// GATE 3: TRULY CATALYST-FREE FULL-W(F_4) SELF-ASSEMBLY & SHARP |Σ|=3 / |Σ|=2 MINIMUM
// =================================================================================================

console.log('\n=== GATE 3: CATALYST-FREE FULL-W(F_4) SELF-ASSEMBLY & MINIMUM ALPHABET ===')

const isInQ = (a: number, b: number, x: number): boolean => dot4(x, a) === 1 && dot4(x, b) === 1
const isInP = (a: number, b: number, x: number): boolean => dot4(x, a) === 0 && dot4(x, b) === 0
const P01 = Array.from({ length: 24 }, (_, i) => i).filter(i => isInP(0, 1, i)) // [20,21,22,23]
const Q01 = Array.from({ length: 24 }, (_, i) => i).filter(i => isInQ(0, 1, i)) // [4,5,8,9]
const CANON_QUAD = [0, 1, 12, 11] as const
const CHOSEN_E5 = 17
const CHOSEN_OPP_E5 = OPP_SLOT[17]! // 18
const U_CANON = [2, 3, 6, 7] as const
const D_CANON = [10, 13, 14, 15] as const

const QUAD_TO_PERM = new Map<string, number[]>()
for (const g of WF4_PERMS) QUAD_TO_PERM.set(`${g[0]!},${g[1]!},${g[12]!},${g[11]!}`, g)

const ROT_Q_CANON = new Map<number, number>()
const ROT_P_CANON = new Map<number, number>()
const Q_NORTH_CANON = new Map<number, number>()
for (const q of Q01) for (const q2 of Q01) if (det4(0, 1, q, q2) === 2) ROT_Q_CANON.set(q, q2)
for (const p of P01) for (const p2 of P01) if (det4(0, 1, p, p2) === 4) ROT_P_CANON.set(p, p2)
for (const p of P01) {
  for (const q of Q01) if (dot4(p, q) === 1 && dot4(p, ROT_Q_CANON.get(q)!) === 1) Q_NORTH_CANON.set(p, q)
}
const isPerpQCanon = (p: number, q: number): boolean => {
  const qn = Q_NORTH_CANON.get(p)!
  return q === qn || q === ROT_Q_CANON.get(ROT_Q_CANON.get(qn)!)!
}

const ASYM_TRIPLES: [number, number, number][] = []
for (let a = 0; a < 24; a++) {
  for (let b = 0; b < 24; b++) {
    if (dot4(a, b) !== 0) continue
    for (let c = 0; c < 24; c++) {
      if (dot4(a, c) === 1 && dot4(b, c) === -1) ASYM_TRIPLES.push([a, b, c])
    }
  }
}

type Cell5 = Uint8Array

function bgStep5(cell: Cell5): Cell5 {
  const out = new Uint8Array(24)
  for (let i = 0; i < 24; i++) {
    const oi = OPP_SLOT[i]!
    out[i] = (cell[i]! >= 2 || cell[oi]! >= 2) ? cell[i]! : cell[oi]!
  }
  return out
}

function extractMMinus(cell: Cell5): [number, number, number] | null {
  let nP = 0
  let nR = 0
  let ra = -1
  const pSlots: number[] = []
  for (let i = 0; i < 24; i++) {
    const v = cell[i]!
    if (v === 2 || v === 3) return null
    if (v === 4) { nR++; ra = i }
    else if (v === 1) { nP++; pSlots.push(i) }
  }
  if (nR !== 1 || nP !== 2) return null
  let u = -1
  let v = -1
  for (const x of pSlots) {
    const d = dot4(ra, x)
    if (d === 0) u = x
    else if (d === 1) v = x
  }
  if (u !== -1 && v !== -1 && dot4(u, v) === -1) return [ra, u, v]
  return null
}

function findQuadPerm(cell: Cell5): { g: number[]; gInv: number[] } | null {
  let a = -1
  const bs: number[] = []
  for (let i = 0; i < 24; i++) {
    const v = cell[i]!
    if (v === 2) { if (a !== -1) return null; a = i }
    else if (v === 3) bs.push(i)
  }
  if (a === -1 || bs.length !== 3) return null
  let b = -1
  let c = -1
  let d = -1
  for (const x of bs) {
    const da = dot4(a, x)
    if (da === 0) b = x
    else if (da === 1) c = x
    else if (da === -1) d = x
  }
  if (b === -1 || c === -1 || d === -1 || dot4(b, c) !== -1 || dot4(b, d) !== -1 || dot4(c, d) !== 0) return null
  const g = QUAD_TO_PERM.get(`${a},${b},${c},${d}`)
  if (!g) return null
  const gInv = new Array<number>(24)
  for (let i = 0; i < 24; i++) gInv[g[i]!] = i
  return { g, gInv }
}

function localCatalystFree5(cell: Cell5, inverse = false): Cell5 {
  const out = new Uint8Array(cell)
  let nP = 0
  let nA = 0
  let nB = 0
  let nR = 0
  const pSlots: number[] = []
  const rSlots: number[] = []
  for (let i = 0; i < 24; i++) {
    const v = cell[i]!
    if (v === 1) { nP++; pSlots.push(i) }
    else if (v === 2) nA++
    else if (v === 3) nB++
    else if (v === 4) { nR++; rSlots.push(i) }
  }
  // Sector M+
  if (nP === 3 && nA === 0 && nB === 0 && nR === 0) {
    let a = -1
    let b = -1
    let c = -1
    for (const x of pSlots) {
      const s = pSlots.filter(y => y !== x).reduce((acc, y) => acc + dot4(x, y), 0)
      if (s === 1) a = x
      else if (s === -1) b = x
      else if (s === 0) c = x
    }
    if (a !== -1 && b !== -1 && c !== -1 && dot4(a, b) === 0 && dot4(a, c) === 1 && dot4(b, c) === -1) {
      out.fill(0)
      out[OPP_SLOT[a]!] = 4
      out[OPP_SLOT[b]!] = 1
      out[OPP_SLOT[c]!] = 1
      return out
    }
  }
  // Sector M-
  const mm = extractMMinus(cell)
  if (mm !== null) {
    out.fill(0)
    out[OPP_SLOT[mm[0]]!] = 1
    out[OPP_SLOT[mm[1]]!] = 1
    out[OPP_SLOT[mm[2]]!] = 1
    return out
  }
  // Sector N+
  if (nP === 5 && nA === 0 && nB === 0 && nR === 0) {
    let a = -1
    let b = -1
    let c = -1
    let d = -1
    let e = -1
    const sums = new Map<number, number>()
    for (const x of pSlots) {
      const s = pSlots.filter(y => y !== x).reduce((acc, y) => acc + dot4(x, y), 0)
      sums.set(x, s)
      if (s === -3) b = x
      else if (s === -1) d = x
      else if (s === 2) e = x
    }
    if (b !== -1 && d !== -1 && e !== -1) {
      for (const x of pSlots) {
        if (sums.get(x) !== 1) continue
        const db = dot4(x, b)
        if (db === 0) a = x
        else if (db === -1) c = x
      }
      if (
        a !== -1 && c !== -1 &&
        dot4(a, b) === 0 && dot4(a, c) === 1 && dot4(b, c) === -1 &&
        dot4(d, a) === -1 && dot4(d, b) === -1 && dot4(c, d) === 0 &&
        dot4(e, a) === 1 && dot4(e, b) === -1 && dot4(e, c) === 1 && dot4(e, d) === 1
      ) {
        out.fill(0)
        out[a] = 2
        out[b] = 3
        out[c] = 3
        out[d] = 3
        out[OPP_SLOT[e]!] = 1
        return out
      }
    }
  }
  // Anchored sectors
  const quad = findQuadPerm(cell)
  if (quad !== null) {
    const { g, gInv } = quad
    const cCell = new Uint8Array(24)
    for (let i = 0; i < 24; i++) cCell[i] = cell[g[i]!]!
    const cOut = new Uint8Array(cCell)
    // N-
    if (nR === 0 && nP === 1 && cCell[CHOSEN_OPP_E5] === 1) {
      cOut.fill(0)
      cOut[0] = 1
      cOut[1] = 1
      cOut[12] = 1
      cOut[11] = 1
      cOut[CHOSEN_E5] = 1
      for (let i = 0; i < 24; i++) out[g[i]!] = cOut[i]!
      return out
    }
    const allRInP = rSlots.every(s => P01.includes(gInv[s]!))
    if (allRInP) {
      // D+
      if (nP === 2) {
        for (let k = 0; k < 4; k++) {
          if (cCell[P01[k]!] === 1 && cCell[U_CANON[k]!] === 1) {
            cOut[P01[k]!] = 4
            cOut[U_CANON[k]!] = 0
            cOut[D_CANON[k]!] = 1
            for (let i = 0; i < 24; i++) out[g[i]!] = cOut[i]!
            return out
          }
        }
      }
      // D-
      if (nP === 1) {
        for (let k = 0; k < 4; k++) {
          if (cCell[P01[k]!] === 4 && cCell[D_CANON[k]!] === 1) {
            cOut[P01[k]!] = 1
            cOut[D_CANON[k]!] = 0
            cOut[U_CANON[k]!] = 1
            for (let i = 0; i < 24; i++) out[g[i]!] = cOut[i]!
            return out
          }
        }
      }
      // Active horosphere gates G
      const allPInQ = pSlots.every(s => Q01.includes(gInv[s]!))
      if (allPInQ) {
        if (nR === 0) {
          for (const q of Q01) cOut[ROT_Q_CANON.get(ROT_Q_CANON.get(q)!)!] = cCell[q]!
        } else if (nR === 4) {
          for (const q of Q01) {
            const q2 = inverse ? ROT_Q_CANON.get(ROT_Q_CANON.get(ROT_Q_CANON.get(q)!)!)! : ROT_Q_CANON.get(q)!
            cOut[q2] = cCell[q]!
          }
        } else if (nR === 1 && nP === 1) {
          const p = gInv[rSlots[0]!]!
          const q = gInv[pSlots[0]!]!
          if (!inverse) {
            if (isPerpQCanon(p, q)) {
              cOut[p] = 0
              cOut[ROT_P_CANON.get(p)!] = 4
              cOut[q] = 0
              cOut[ROT_Q_CANON.get(q)!] = 1
            } else {
              cOut[q] = 0
              cOut[ROT_Q_CANON.get(ROT_Q_CANON.get(q)!)!] = 1
            }
          } else {
            const pPrev = ROT_P_CANON.get(ROT_P_CANON.get(ROT_P_CANON.get(p)!)!)!
            const qPrev = ROT_Q_CANON.get(ROT_Q_CANON.get(ROT_Q_CANON.get(q)!)!)!
            if (isPerpQCanon(pPrev, qPrev)) {
              cOut[p] = 0
              cOut[pPrev] = 4
              cOut[q] = 0
              cOut[qPrev] = 1
            } else {
              cOut[q] = 0
              cOut[ROT_Q_CANON.get(ROT_Q_CANON.get(q)!)!] = 1
            }
          }
        }
        for (let i = 0; i < 24; i++) out[g[i]!] = cOut[i]!
        return out
      }
    }
    return out
  }
  // M-Guard preserves bijectivity against bgStep5 mapping into M-
  const bg = bgStep5(cell)
  if (extractMMinus(bg) !== null) return out
  return bg
}

// Verify full bijectivity + 1,152-element W(F_4) equivariance across EVERY sector (including M-Guard)
const mkCell = (entries: readonly (readonly [number, number])[]): Cell5 => {
  const c = new Uint8Array(24)
  for (const [s, v] of entries) c[s] = v
  return c
}

const SECTOR_REPS: readonly Cell5[] = [
  mkCell([[0, 1], [1, 1], [12, 1]]), // M+
  mkCell([[OPP_SLOT[0]!, 4], [OPP_SLOT[1]!, 1], [OPP_SLOT[12]!, 1]]), // M-
  mkCell([[OPP_SLOT[0]!, 4], [1, 1], [12, 1]]), // M-Guard
  mkCell([[0, 1], [1, 1], [12, 1], [11, 1], [CHOSEN_E5, 1]]), // N+
  mkCell([[0, 2], [1, 3], [12, 3], [11, 3], [CHOSEN_OPP_E5, 1]]), // N-
  mkCell([[0, 2], [1, 3], [12, 3], [11, 3], [P01[0]!, 1], [U_CANON[0]!, 1]]), // D+
  mkCell([[0, 2], [1, 3], [12, 3], [11, 3], [P01[0]!, 4], [D_CANON[0]!, 1]]), // D-
  mkCell([[0, 2], [1, 3], [12, 3], [11, 3], [Q01[0]!, 1]]), // G 0-R
  mkCell([[0, 2], [1, 3], [12, 3], [11, 3], [P01[0]!, 4], [P01[1]!, 4], [P01[2]!, 4], [P01[3]!, 4], [Q01[0]!, 1]]), // G 4-R
  mkCell([[0, 2], [1, 3], [12, 3], [11, 3], [P01[0]!, 4], [Q_NORTH_CANON.get(P01[0]!)!, 1]]), // G 1-R perp
  mkCell([[0, 2], [1, 3], [12, 3], [11, 3], [P01[0]!, 4], [ROT_Q_CANON.get(Q_NORTH_CANON.get(P01[0]!)!)!, 1]]), // G 1-R para
  mkCell([[0, 2], [1, 3], [12, 3], [11, 3], [2, 1]]), // Anchored-Idle
  mkCell([[4, 1]]), // BG lone pulse
  mkCell([[4, 4]]), // BG lone mirror
  mkCell([[4, 1], [OPP_SLOT[4]!, 4]]), // BG pulse bounces mirror
]

let cf5BijDefects = 0
let cf5EqvDefects = 0
for (const c of SECTOR_REPS) {
  const f = localCatalystFree5(c, false)
  const b1 = localCatalystFree5(f, true)
  const invC = localCatalystFree5(c, true)
  const b2 = localCatalystFree5(invC, false)
  if (b1.join(',') !== c.join(',') || b2.join(',') !== c.join(',')) cf5BijDefects++
  for (const g of WF4_PERMS) {
    const gc = new Uint8Array(24)
    const gf = new Uint8Array(24)
    for (let i = 0; i < 24; i++) {
      gc[g[i]!] = c[i]!
      gf[g[i]!] = f[i]!
    }
    if (localCatalystFree5(gc, false).join(',') !== gf.join(',')) cf5EqvDefects++
  }
}

recordCheck(
  'G3',
  'G3.1',
  'localCatalystFree5 bijectivity & full 1,152-element W(F_4) equivariance across all 15 sectors',
  WF4_PERMS.length === 1152 && ASYM_TRIPLES.length === 576 && cf5BijDefects === 0 && cf5EqvDefects === 0,
  `|W(F_4)|=${WF4_PERMS.length}, asymTriples=${ASYM_TRIPLES.length}, bijDefects=${cf5BijDefects}/15, eqvDefects=${cf5EqvDefects}/${15 * 1152}`,
)

// Live end-to-end 20-pulse 0-catalyst Morita RE self-assembly on infinite {3,4,3,4} (t = 0..24)
type GlobalCfg5 = Map<string, { word: number[]; cell: Cell5 }>

function stepGlobalCF5(cfg: GlobalCfg5): GlobalCfg5 {
  const afterLocal: GlobalCfg5 = new Map()
  for (const [k, { word, cell }] of cfg) {
    const nc = localCatalystFree5(cell, false)
    if (nc.some(v => v !== 0)) afterLocal.set(k, { word, cell: nc })
  }
  const next: GlobalCfg5 = new Map()
  for (const { word, cell } of afterLocal.values()) {
    for (let s = 0; s < 24; s++) {
      const val = cell[s]!
      if (val === 0) continue
      const nw = racgMul(word, s)
      const nk = nw.join(',')
      let entry = next.get(nk)
      if (!entry) {
        entry = { word: nw, cell: new Uint8Array(24) }
        next.set(nk, entry)
      }
      entry.cell[s] = val
    }
  }
  return next
}

function backprop(w0: readonly number[], s0: number, steps: number): { word: number[]; slot: number } {
  let w = w0.slice()
  let s = s0
  for (let i = 0; i < steps; i++) {
    w = racgMul(w, s)
    s = OPP_SLOT[s]!
  }
  return { word: w, slot: s }
}

const qCycle: number[] = [Q_NORTH_CANON.get(P01[0]!)!]
for (let i = 1; i < 4; i++) qCycle.push(ROT_Q_CANON.get(qCycle[i - 1]!)!)

const initCF5: GlobalCfg5 = new Map()
const placePulse = (w: readonly number[], s: number, t: number): void => {
  const { word, slot } = backprop(w, s, t)
  const k = word.join(',')
  let entry = initCF5.get(k)
  if (!entry) {
    entry = { word, cell: new Uint8Array(24) }
    initCF5.set(k, entry)
  }
  if (entry.cell[slot] !== 0) throw new Error(`Initial collision at ${k}:${slot}`)
  entry.cell[slot] = 1
}

for (let j = 0; j < 4; j++) {
  const qj = qCycle[j]!
  const mj = OPP_SLOT[qj]!
  const Mtile = racgMul([qj], mj)
  const tri = ASYM_TRIPLES.find(([a, b, c]) => a === qj && b !== mj && c !== mj)!
  const arriveT = j === 0 ? 10 : 4
  for (const s of tri) placePulse(Mtile, s, arriveT)
}
for (const s of [...CANON_QUAD, CHOSEN_E5]) placePulse([], s, 4)
placePulse([], P01[0]!, 6)
placePulse([], U_CANON[0]!, 6)
placePulse([], qCycle[0]!, 8)

let initPulseCount = 0
let initCatCount = 0
for (const { cell } of initCF5.values()) {
  for (let i = 0; i < 24; i++) {
    if (cell[i] === 1) initPulseCount++
    else if (cell[i]! >= 2) initCatCount++
  }
}

let curCF5 = initCF5
const barTrace: number[] = []
let mirrorsAt12 = 0
let mirrorsAt24 = 0
const countMirrors = (cfg: GlobalCfg5): number => {
  let ok = 0
  for (const qj of qCycle) {
    const mj = OPP_SLOT[qj]!
    const Mtile = racgMul([qj], mj)
    if (cfg.get(Mtile.join(','))?.cell[mj] === 4) ok++
  }
  return ok
}

for (let t = 1; t <= 24; t++) {
  curCF5 = stepGlobalCF5(curCF5)
  if (t === 12) mirrorsAt12 = countMirrors(curCF5)
  if (t === 24) mirrorsAt24 = countMirrors(curCF5)
  if (t >= 8 && t % 2 === 0) {
    const center = curCF5.get('')?.cell
    let rSlot = -1
    if (center) {
      for (const p of P01) if (center[p] === 4) rSlot = p
    }
    barTrace.push(rSlot)
  }
}

const expectedTrace = '20,21,23,22,20,21,23,22,20'
recordCheck(
  'G3',
  'G3.2',
  'Live 20-pulse 0-catalyst Morita RE self-assembly & period-4 cycle on {3,4,3,4} (t=0..24)',
  initPulseCount === 20 && initCatCount === 0 && mirrorsAt12 === 4 && mirrorsAt24 === 4 &&
    barTrace.join(',') === expectedTrace,
  `t=0:(pulses=${initPulseCount},catalysts=${initCatCount}), mirrors(t=12,24)=(${mirrorsAt12}/4,${mirrorsAt24}/4), barTrace=[${barTrace.join(',')}]`,
)

// Sharp |Σ| = 3 (A_bin U {0}) & |Σ| = 2 pure-binary 4-cycle breather nucleation ({0,4,1,12} <-> {0,4,2,15})
const A_BIN = new Set<number>([2, 6, 7, 10, 12, 14])
const A_BIN_0 = new Set<number>([0, 2, 6, 7, 10, 12, 14])
const stabAbin = WF4_PERMS.filter(g => [...A_BIN].every(x => A_BIN.has(g[x]!)))
const stabAbin0 = WF4_PERMS.filter(g => [...A_BIN_0].every(x => A_BIN_0.has(g[x]!)))
const opp0Outer = OPP_SLOT[0] === 3 && !A_BIN.has(3) && !P01.includes(3) && !Q01.includes(3)

const B_IN = new Set<number>([0, 4, 1, 12])
const B_OUT = new Set<number>([0, 4, 2, 15])
const stabBIn = WF4_PERMS.filter(g => [...B_IN].every(x => B_IN.has(g[x]!)))
const stabBOut = WF4_PERMS.filter(g => [...B_OUT].every(x => B_OUT.has(g[x]!)))
const bDisjoint = WF4_PERMS.every(g => ![...B_IN].every(x => B_OUT.has(g[x]!)))
const bPres04 =
  stabBIn.every(g => (g[0] === 0 && g[4] === 4) || (g[0] === 4 && g[4] === 0)) &&
  stabBOut.every(g => (g[0] === 0 && g[4] === 4) || (g[0] === 4 && g[4] === 0))

recordCheck(
  'G3',
  'G3.3',
  'Sharp |Sigma|=3 (A_bin U {0}) & |Sigma|=2 binary 4-cycle breather nucleation witnesses',
  stabAbin.length === 1 && stabAbin0.length === 1 && opp0Outer &&
    dot4(0, 4) === 1 && bDisjoint && stabBIn.length === stabBOut.length && bPres04,
  `|Stab(A_bin)|=${stabAbin.length}, |Stab(A_bin U {0})|=${stabAbin0.length}, opp(0)=3 outer=${opp0Outer}, |Sigma|=2 disjoint=${bDisjoint}, |Stab|=${stabBIn.length}=${stabBOut.length}`,
)

// =================================================================================================
// GATE 4: 24-COLOR `forwardOrder = [0..23]` GEODESIC, T4, T5 COUNTER & ALL 8 ONE-SIDED WIRES
// =================================================================================================

console.log('\n=== GATE 4: 24-COLOR forwardOrder GEODESIC, T4, T5 & ALL 8 ONE-SIDED WIRES ===')

const wForward = canonicalize(Array.from({ length: 24 }, (_, i) => i))
const dR = bitsOf(rightDescentMask(wForward))
const dL = bitsOf(leftDescentMask(wForward))
let wk: number[] = []
const wkLens: number[] = []
for (let k = 1; k <= 5; k++) {
  for (let g = 0; g < 24; g++) wk = racgMul(wk, g)
  wkLens.push(wk.length)
}

recordCheck(
  'G4',
  'G4.1',
  'Coxeter element w = s_0..s_23 descents D_R={23}, D_L={0} & exact geodesic growth |w^k|=24k',
  dR.join(',') === '23' && dL.join(',') === '0' && wkLens.join(',') === '24,48,72,96,120',
  `D_R=[${dR.join(',')}], D_L=[${dL.join(',')}], |w^1..5|=[${wkLens.join(',')}]`,
)

type Tone = -1 | 0 | 1
type Pair = readonly [Tone, Tone]

interface RuleSpec {
  readonly name: string
  readonly fn: (a: Tone, b: Tone) => Pair
}

const S3_PERMS: readonly (readonly [string, readonly [Pair, Pair, Pair]])[] = [
  ['ABC', [[-1, 1], [0, 0], [1, -1]]],
  ['ACB', [[-1, 1], [1, -1], [0, 0]]],
  ['BAC', [[0, 0], [-1, 1], [1, -1]]],
  ['BCA', [[0, 0], [1, -1], [-1, 1]]],
  ['CAB', [[1, -1], [-1, 1], [0, 0]]],
  ['CBA', [[1, -1], [0, 0], [-1, 1]]],
]

const RULES_24: RuleSpec[] = []
for (const sm of ['id', 'swap'] as const) {
  for (const [s0Name, s0Map] of S3_PERMS) {
    for (const sp of ['id', 'swap'] as const) {
      RULES_24.push({
        name: `${sm}.${s0Name}.${sp}`,
        fn: (a: Tone, b: Tone): Pair => {
          const sum = a + b
          if (sum === -2 || sum === 2) return [a, b]
          if (sum === -1) return sm === 'id' ? [a, b] : [b, a]
          if (sum === 1) return sp === 'id' ? [a, b] : [b, a]
          return s0Map[a === -1 ? 0 : a === 0 ? 1 : 2]!
        },
      })
    }
  }
}

const TONES: readonly Tone[] = [-1, 0, 1]
function pairMove(fn: (a: Tone, b: Tone) => Pair, a: Tone, b: Tone): 'keep' | 'swap' | null {
  const [x, y] = fn(a, b)
  if (x === a && y === b) return 'keep'
  if (x === b && y === a) return 'swap'
  return null
}

interface CellSpec {
  readonly rule: RuleSpec
  readonly bg: Tone
  readonly wireSide?: 'right' | 'left'
}

const T4_CELLS: CellSpec[] = []
const T5_CELLS: CellSpec[] = []
const WIRE_CELLS: CellSpec[] = []

for (const r of RULES_24) {
  for (const bg of TONES) {
    const [q0, q1] = r.fn(bg, bg)
    if (q0 !== bg || q1 !== bg) continue
    const ex = TONES.filter(t => t !== bg)
    const isSpecies = TONES.every(a => TONES.every(b => pairMove(r.fn, a, b) !== null))
    if (isSpecies) {
      const lu = pairMove(r.fn, ex[0]!, bg)!
      const lv = pairMove(r.fn, ex[1]!, bg)!
      const m = pairMove(r.fn, ex[0]!, ex[1]!)!
      if (lu !== lv && m === 'keep') T4_CELLS.push({ rule: r, bg })
      if (lu !== lv && m === 'swap') T5_CELLS.push({ rule: r, bg })
    } else {
      const passR = ex.every(t => { const [x, y] = r.fn(t, bg); return x === bg && y === t })
      const passL = ex.every(t => { const [x, y] = r.fn(bg, t); return x === t && y === bg })
      if (passR && !passL) WIRE_CELLS.push({ rule: r, bg, wireSide: 'right' })
      if (passL && !passR) WIRE_CELLS.push({ rule: r, bg, wireSide: 'left' })
    }
  }
}

type TileState = Map<string, { word: number[]; tone: Tone }>

function stepColorFO(
  fn: (a: Tone, b: Tone) => Pair,
  bg: Tone,
  state: TileState,
  g: number,
): { next: TileState; nonPass: number; meetings: number } {
  const visited = new Set<string>()
  const next: TileState = new Map()
  let nonPass = 0
  let meetings = 0
  for (const [k, { word, tone }] of state) {
    if (visited.has(k)) continue
    const mw = racgMul(word, g)
    const mk = mw.join(',')
    visited.add(k)
    visited.add(mk)
    const mtone: Tone = state.get(mk)?.tone ?? bg
    const uLeads = word.length < mw.length
    const lw = uLeads ? word : mw
    const tw = uLeads ? mw : word
    const lt = uLeads ? tone : mtone
    const tt = uLeads ? mtone : tone
    const [o1, o2] = fn(lt, tt)
    if (o1 !== tt || o2 !== lt) nonPass++
    if (lt !== bg && tt !== bg && lt !== tt) meetings++
    if (o1 !== bg) next.set(lw.join(','), { word: lw, tone: o1 })
    if (o2 !== bg) next.set(tw.join(','), { word: tw, tone: o2 })
  }
  return { next, nonPass, meetings }
}

function runFO(
  fn: (a: Tone, b: Tone) => Pair,
  bg: Tone,
  init: readonly { word: number[]; tone: Tone }[],
  rounds: number,
): { state: TileState; totalMeetings: number; lastMeeting: number; totalNonPass: number; lastNonPass: number } {
  let state: TileState = new Map()
  for (const item of init) if (item.tone !== bg) state.set(item.word.join(','), item)
  let totalMeetings = 0
  let lastMeeting = -1
  let totalNonPass = 0
  let lastNonPass = -1
  for (let t = 0; t < rounds; t++) {
    let rm = 0
    let rnp = 0
    for (let g = 0; g < 24; g++) {
      const res = stepColorFO(fn, bg, state, g)
      state = res.next
      rm += res.meetings
      rnp += res.nonPass
    }
    totalMeetings += rm
    totalNonPass += rnp
    if (rm > 0) lastMeeting = t
    if (rnp > 0) lastNonPass = t
  }
  return { state, totalMeetings, lastMeeting, totalNonPass, lastNonPass }
}

function powW(k: number): number[] {
  let u: number[] = []
  const seq = k >= 0 ? Array.from({ length: 24 }, (_, i) => i) : Array.from({ length: 24 }, (_, i) => 23 - i)
  for (let rep = 0; rep < Math.abs(k); rep++) for (const g of seq) u = racgMul(u, g)
  return u
}

// T4 24-mirror cavity & T5 3-mover counter under 24-color forwardOrder
const t4 = T4_CELLS[0]!
const t4Ex = TONES.filter(t => t !== t4.bg)
const t4Mirror = pairMove(t4.rule.fn, t4Ex[0]!, t4.bg) === 'keep' ? t4Ex[0]! : t4Ex[1]!
const t4Mover = t4Mirror === t4Ex[0] ? t4Ex[1]! : t4Ex[0]!
const t4CavInit: { word: number[]; tone: Tone }[] = [{ word: [], tone: t4Mover }]
for (let g = 0; g < 24; g++) t4CavInit.push({ word: [g], tone: t4Mirror })
const resT4Cav = runFO(t4.rule.fn, t4.bg, t4CavInit, 10)
const resT4Open = runFO(t4.rule.fn, t4.bg, [
  { word: [], tone: t4Mover }, { word: [0], tone: t4Mirror }, { word: [23], tone: t4Mirror },
], 10)
const t4OpenDist = [...resT4Open.state.values()].find(x => x.tone === t4Mover)?.word.length ?? 0

const t5 = T5_CELLS[0]!
const t5Ex = TONES.filter(t => t !== t5.bg)
const t5Pushed = pairMove(t5.rule.fn, t5Ex[0]!, t5.bg) === 'keep' ? t5Ex[0]! : t5Ex[1]!
const t5Mover = t5Pushed === t5Ex[0] ? t5Ex[1]! : t5Ex[0]!
const resT5 = runFO(t5.rule.fn, t5.bg, [
  { word: powW(2), tone: t5Pushed },
  { word: powW(0), tone: t5Mover },
  { word: powW(-1), tone: t5Mover },
  { word: powW(-2), tone: t5Mover },
], 8)
const pushedFinal = [...resT5.state.values()].find(x => x.tone === t5Pushed)!.word
const expectedPushed = racgMul(racgMul(racgMul(powW(2), 23), 22), 21)

recordCheck(
  'G4',
  'G4.2',
  '24-color forwardOrder T4 24-mirror cavity vs escape & T5 exact 3-mover register counter',
  T4_CELLS.length === 6 && T5_CELLS.length === 6 &&
    resT4Cav.totalMeetings === 240 && resT4Cav.lastMeeting === 9 && t4OpenDist >= 200 &&
    resT5.totalMeetings === 3 && pushedFinal.join(',') === expectedPushed.join(','),
  `T4:(cavMeetings=${resT4Cav.totalMeetings},openEscDist=${t4OpenDist}), T5:(meetings=${resT5.totalMeetings},pushedMatch=${pushedFinal.join(',') === expectedPushed.join(',')})`,
)

// All 8 one-sided-wire reactive cells: invariants, dense cluster termination & 0 post-split recollisions
let wireInvOK = WIRE_CELLS.length === 8
let wireMaxLastNP = -1
for (const wc of WIRE_CELLS) {
  const b = wc.bg
  const d1: Tone = 0
  const d2: Tone = (-b) as Tone
  const [a0, b0] = wc.rule.fn(d1, b)
  const [a1, b1] = wc.rule.fn(b, d1)
  if (a0 !== b || b0 !== d1 || a1 !== d1 || b1 !== b) wireInvOK = false
  for (const u of TONES) {
    for (const v of TONES) {
      const [ou, ov] = wc.rule.fn(u, v)
      if (Math.abs(ou - b) + Math.abs(ov - b) !== Math.abs(u - b) + Math.abs(v - b)) wireInvOK = false
    }
  }
  const clusterRes = runFO(wc.rule.fn, b, [
    { word: [], tone: d2 },
    { word: [0], tone: d1 },
    { word: [1], tone: d2 },
    { word: [2], tone: d1 },
    { word: [0, 1], tone: d2 },
  ], 12)
  if (clusterRes.lastNonPass > wireMaxLastNP) wireMaxLastNP = clusterRes.lastNonPass
}

let postSplitRecollisions = 0
for (let a = 0; a < 24; a++) {
  let diff: number[] = [a]
  for (let step = 1; step <= 72; step++) {
    const h = (a + step) % 24
    if (diff.length === 1 && diff[0] === h) postSplitRecollisions++
    diff = racgMul(canonicalize([h, ...diff]), h)
  }
}

recordCheck(
  'G4',
  'G4.3',
  'All 8 one-sided-wire cells under 24-color forwardOrder: invariants, termination & 0 recollisions',
  wireInvOK && wireMaxLastNP <= 0 && postSplitRecollisions === 0,
  `wireCells=${WIRE_CELLS.length}, invariantsOK=${wireInvOK}, maxLastNonPassRound=${wireMaxLastNP}, recollisions(24x72)=${postSplitRecollisions}`,
)

// =================================================================================================
// FINAL SUMMARY
// =================================================================================================

const elapsedMs = Math.round(performance.now() - T_START_MS)
const failed = CHECKS.filter(c => !c.passed)
console.log(`\nSUMMARY: ${CHECKS.length - failed.length}/${CHECKS.length} checks PASSED in ${elapsedMs} ms`)
if (failed.length > 0) {
  console.error('FAILED CHECKS:', failed.map(f => f.id).join(', '))
  process.exit(1)
}

export {}
