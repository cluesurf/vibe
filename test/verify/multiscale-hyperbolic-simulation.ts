// =================================================================================================
// HYPER-SCALE MULTISCALE HYPERBOLIC SIMULATION VERIFIER ({3,4,3,4} & 4D D_4)
// =================================================================================================
//
// Deterministic (zero Math.random), fail-closed 5-gate verification suite:
//   - MHS-G1: Independent TS verification of bitmask Cartier-Foata right-multiplication cfMul
//             against exact BigInt 5x5 O^+(4,1; Z[sqrt2]) reflection matrices on all 481 cells
//             of B_2 (11,544 transitions, 0 mismatches).
//   - MHS-G2: Independent TS generation of W(F_4) (exact order 1,152), stabilizer orders
//             [1152, 48, 12, 2], W(F_4)-equivariance of the 24-channel collision rule, and exact
//             canonicalMemoEval invariance g_c^{-1} . U(g_c . c) = U(c).
//   - MHS-G3: Independent TS verification of the D_4 <-> Z^4 isomorphism, exact 16-coset
//             decomposition [D_4 : 2 D_4] = 16, K = 5 amplification 16^5 = 1,048,576, and
//             conservative L = 2 Voronoi seam flux balance on a 4^4 4D D_4 torus (< 1e-14 drift).
//   - MHS-G4: Independent TS verification of the 3x3 Steinberg transfer matrix T, exact B_0..B_15
//             volumes, reflection passivity |R(Y_0, Y)| <= 1, and Shannon/Kolmogorov bit floors.
//   - MHS-G5: Fail-closed audit of hyperbolic-multiscale-rust/results-full.json across all five
//             benchmarks including the honest high-entropy negative control.

import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const START_MS = performance.now()
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='
const DEG = 24

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, detail, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title} -> ${detail}`)
  assert(passed, `${id} failed: ${detail}`)
}

// =================================================================================================
// SHARED EXACT D_4 ROOTS, FACET NORMALS, AND CARTIER-FOATA NORMAL FORM
// =================================================================================================

const D4_ROOTS: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [-1, 1, 0, 0],
  [-1, -1, 0, 0],
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [-1, 0, 1, 0],
  [-1, 0, -1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  [-1, 0, 0, 1],
  [-1, 0, 0, -1],
  [0, 1, 1, 0],
  [0, 1, -1, 0],
  [0, -1, 1, 0],
  [0, -1, -1, 0],
  [0, 1, 0, 1],
  [0, 1, 0, -1],
  [0, -1, 0, 1],
  [0, -1, 0, -1],
  [0, 0, 1, 1],
  [0, 0, 1, -1],
  [0, 0, -1, 1],
  [0, 0, -1, -1],
]

const FACET_NORMALS: readonly (readonly (readonly [bigint, bigint])[])[] = [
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

const BASE_CENTER: readonly (readonly [bigint, bigint])[] = [
  [2n, 0n],
  [4n, 0n],
  [0n, 3n],
  [0n, 2n],
  [1n, 0n],
]

function oppSlot(a: number): number {
  return Math.floor(a / 4) * 4 + (3 - (a % 4))
}

function buildAdjMasks(): number[] {
  const masks: number[] = new Array<number>(DEG).fill(0)
  for (let a = 0; a < DEG; a++) {
    const ra = D4_ROOTS[a]!
    let m = 0
    for (let b = 0; b < DEG; b++) {
      const rb = D4_ROOTS[b]!
      const dot = ra[0] * rb[0] + ra[1] * rb[1] + ra[2] * rb[2] + ra[3] * rb[3]
      if (dot === 1) {
        m |= 1 << b
      }
    }
    masks[a] = m
  }
  return masks
}

const ADJ_MASKS = buildAdjMasks()
const FULL_24 = (1 << DEG) - 1

function pushNoCancel(blocks: number[], g: number): void {
  const bit = 1 << g
  const nonComm = ~ADJ_MASKS[g]! & FULL_24
  let k = blocks.length
  while (k > 0 && ((blocks[k - 1]! & nonComm) === 0)) {
    k -= 1
  }
  if (k < blocks.length) {
    blocks[k] = blocks[k]! | bit
  } else {
    blocks.push(bit)
  }
}

function cfMul(word: readonly number[], g: number): number[] {
  const out = word.slice()
  const bit = 1 << g
  const nonComm = ~ADJ_MASKS[g]! & FULL_24
  let k = out.length
  while (k > 0) {
    const prev = out[k - 1]!
    if ((prev & bit) !== 0) {
      const tail = out.slice(k)
      const rem = prev & ~bit
      out.length = rem === 0 ? k - 1 : k
      if (rem !== 0) {
        out[k - 1] = rem
      }
      for (const mask of tail) {
        let m = mask
        while (m !== 0) {
          const lsb = m & -m
          const h = Math.clz32(lsb) ^ 31
          m ^= lsb
          pushNoCancel(out, h)
        }
      }
      return out
    }
    if ((prev & nonComm) === 0) {
      k -= 1
    } else {
      break
    }
  }
  if (k < out.length) {
    out[k] = out[k]! | bit
  } else {
    out.push(bit)
  }
  return out
}

function cfKey(word: readonly number[]): string {
  return word.join(',')
}

// Exact Z[sqrt(2)] arithmetic
type Z2 = readonly [bigint, bigint]
type Vec5 = readonly Z2[]
type Mat5 = readonly (readonly Z2[])[]

function z2Add(x: Z2, y: Z2): Z2 {
  return [x[0] + y[0], x[1] + y[1]]
}

function z2Sub(x: Z2, y: Z2): Z2 {
  return [x[0] - y[0], x[1] - y[1]]
}

function z2Mul(x: Z2, y: Z2): Z2 {
  return [x[0] * y[0] + 2n * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
}

function z2Scale(k: bigint, x: Z2): Z2 {
  return [k * x[0], k * x[1]]
}

function twiceGramVec(v: Vec5): Vec5 {
  const s2: Z2 = [0n, 1n]
  return [
    z2Sub(z2Scale(2n, v[0]!), v[1]!),
    z2Sub(z2Sub(z2Scale(2n, v[1]!), v[0]!), z2Mul(s2, v[2]!)),
    z2Sub(z2Sub(z2Scale(2n, v[2]!), z2Mul(s2, v[1]!)), v[3]!),
    z2Sub(z2Sub(z2Scale(2n, v[3]!), v[2]!), z2Mul(s2, v[4]!)),
    z2Sub(z2Scale(2n, v[4]!), z2Mul(s2, v[3]!)),
  ]
}

function mat5Id(): Mat5 {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (__, j): Z2 => (i === j ? [1n, 0n] : [0n, 0n])),
  )
}

function mat5Mul(a: Mat5, b: Mat5): Mat5 {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (__, j): Z2 => {
      let s: Z2 = [0n, 0n]
      for (let k = 0; k < 5; k++) {
        s = z2Add(s, z2Mul(a[i]![k]!, b[k]![j]!))
      }
      return s
    }),
  )
}

function mat5Vec(m: Mat5, v: Vec5): Vec5 {
  return Array.from({ length: 5 }, (_, i): Z2 => {
    let s: Z2 = [0n, 0n]
    for (let k = 0; k < 5; k++) {
      s = z2Add(s, z2Mul(m[i]![k]!, v[k]!))
    }
    return s
  })
}

function vec5Key(v: Vec5): string {
  return v.map(z => `${z[0]}:${z[1]}`).join('|')
}

function buildFaceReflections(): Mat5[] {
  const id = mat5Id()
  return FACET_NORMALS.map(n => {
    const gn = twiceGramVec(n)
    return Array.from({ length: 5 }, (_, i) =>
      Array.from({ length: 5 }, (__, j): Z2 => z2Sub(id[i]![j]!, z2Mul(n[i]!, gn[j]!))),
    )
  })
}

// =================================================================================================
// GATE 1: INDEPENDENT CF BITMASK vs O^+(4,1; Z[sqrt2]) MATRIX PARITY ON B_2 (481 CELLS)
// =================================================================================================

function gate1CfVsCoxeterMatricesB2(): void {
  const t0 = performance.now()
  const refs = buildFaceReflections()
  const step1Centers = refs.map(r => mat5Vec(r, BASE_CENTER))

  const words: number[][] = [[]]
  const radii: number[] = [0]
  const mats: Mat5[] = [mat5Id()]
  const centers: Vec5[] = [BASE_CENTER]
  const wordToId = new Map<string, number>([['', 0]])
  const centerToId = new Map<string, number>([[vec5Key(BASE_CENTER), 0]])

  let head = 0
  while (head < words.length) {
    const r = radii[head]!
    if (r < 2) {
      const w = words[head]!
      const m = mats[head]!
      for (let g = 0; g < DEG; g++) {
        const nw = cfMul(w, g)
        const k = cfKey(nw)
        if (!wordToId.has(k)) {
          const nm = mat5Mul(m, refs[g]!)
          const nc = mat5Vec(nm, BASE_CENTER)
          const ck = vec5Key(nc)
          assert(!centerToId.has(ck), `distinct CF words collided on center ${ck}`)
          const id = words.length
          words.push(nw)
          radii.push(r + 1)
          mats.push(nm)
          centers.push(nc)
          wordToId.set(k, id)
          centerToId.set(ck, id)
        }
      }
    }
    head += 1
  }

  assert(words.length === 481, `expected |B_2| = 481, got ${words.length}`)

  let transitions = 0
  let mismatches = 0
  for (let i = 0; i < words.length; i++) {
    const w = words[i]!
    const m = mats[i]!
    for (let g = 0; g < DEG; g++) {
      transitions += 1
      const nw = cfMul(w, g)
      const back = cfMul(nw, g)
      if (cfKey(back) !== cfKey(w)) {
        mismatches += 1
      }
      const ncMat = mat5Vec(m, step1Centers[g]!)
      const id = wordToId.get(cfKey(nw))
      if (id !== undefined) {
        if (vec5Key(centers[id]!) !== vec5Key(ncMat)) {
          mismatches += 1
        }
      } else if (centerToId.has(vec5Key(ncMat))) {
        mismatches += 1
      }
    }
  }

  recordGate(
    'MHS-G1',
    'exact-algebra',
    'CF bitmask cfMul vs 5x5 O^+(4,1; Z[sqrt2]) matrices on B_2 (481 cells)',
    words.length === 481 && transitions === 11544 && mismatches === 0,
    `|B_2|=${words.length}, transitions=${transitions}, mismatches=${mismatches}`,
    t0,
  )
}

// =================================================================================================
// GATE 2: INDEPENDENT W(F_4) GROUP GENERATION & CANONICAL MEMO INVARIANCE
// =================================================================================================

function findRootIdx(v: readonly [number, number, number, number]): number {
  for (let i = 0; i < DEG; i++) {
    const r = D4_ROOTS[i]!
    if (r[0] === v[0] && r[1] === v[1] && r[2] === v[2] && r[3] === v[3]) {
      return i
    }
  }
  throw new Error(`D4 root not found: ${v.join(',')}`)
}

function generateWf4(): number[][] {
  const gens: number[][] = []
  const p0: number[] = []
  const p1: number[] = []
  const p2: number[] = []
  const p3: number[] = []
  const p4: number[] = []
  for (let i = 0; i < DEG; i++) {
    const r = D4_ROOTS[i]!
    p0.push(findRootIdx([r[1], r[0], r[2], r[3]]))
    p1.push(findRootIdx([r[0], r[2], r[1], r[3]]))
    p2.push(findRootIdx([r[0], r[1], r[3], r[2]]))
    p3.push(findRootIdx([-r[0], r[1], r[2], r[3]]))
    p4.push(
      findRootIdx([
        (r[0] + r[1] + r[2] + r[3]) / 2,
        (r[0] - r[1] + r[2] - r[3]) / 2,
        (r[0] + r[1] - r[2] - r[3]) / 2,
        (r[0] - r[1] - r[2] + r[3]) / 2,
      ]),
    )
  }
  gens.push(p0, p1, p2, p3, p4)

  const id = Array.from({ length: DEG }, (_, i) => i)
  const seen = new Set<string>([id.join(',')])
  const group: number[][] = [id]
  let head = 0
  while (head < group.length) {
    const cur = group[head]!
    for (const g of gens) {
      const nxt = new Array<number>(DEG)
      for (let i = 0; i < DEG; i++) {
        nxt[i] = g[cur[i]!]!
      }
      const key = nxt.join(',')
      if (!seen.has(key)) {
        seen.add(key)
        group.push(nxt)
      }
    }
    head += 1
  }
  return group
}

function permMask(perm: readonly number[], mask: number): number {
  let out = 0
  let m = mask
  while (m !== 0) {
    const lsb = m & -m
    const a = Math.clz32(lsb) ^ 31
    m ^= lsb
    out |= 1 << perm[a]!
  }
  return out
}

function invertPerm(perm: readonly number[]): number[] {
  const inv = new Array<number>(DEG)
  for (let i = 0; i < DEG; i++) {
    inv[perm[i]!] = i
  }
  return inv
}

const CROSS_POLYTOPES: readonly number[] = [
  0x00000f | (0x00000f << 20),
  (0x00000f << 4) | (0x00000f << 16),
  (0x00000f << 8) | (0x00000f << 12),
]

function wf4Collide24(mask: number): number {
  if (mask === 0) return 0
  let out = mask
  for (const cMask of CROSS_POLYTOPES) {
    const sub = mask & cMask
    if (sub === 0 || sub === cMask) continue
    let allPairs = true
    let m = sub
    while (m !== 0) {
      const lsb = m & -m
      const a = Math.clz32(lsb) ^ 31
      m ^= lsb
      if (((sub >>> oppSlot(a)) & 1) === 0) {
        allPairs = false
        break
      }
    }
    if (allPairs) {
      out ^= cMask
    }
  }
  return out
}

function eval1Hop(nbrs: readonly number[]): number {
  let out = 0
  for (let a = 0; a < DEG; a++) {
    const c = wf4Collide24(nbrs[a]!)
    if (((c >>> a) & 1) !== 0) {
      out |= 1 << oppSlot(a)
    }
  }
  return out
}

function gate2Wf4CanonicalizationInvariance(): void {
  const t0 = performance.now()
  const wf4 = generateWf4()
  assert(wf4.length === 1152, `expected |W(F_4)|=1152, got ${wf4.length}`)

  const stab1 = wf4.filter(p => p[0] === 0).length
  const stab2 = wf4.filter(p => (p[0] === 0 && p[4] === 4) || (p[0] === 4 && p[4] === 0)).length
  const stab3 = wf4.filter(p => p[0] === 0 && p[4] === 4 && p[8] === 8).length

  // Check W(F_4) equivariance of wf4Collide24 and canonical memo evaluation on 6 structured cones
  const sampleMasks = [
    0,
    (1 << 0) | (1 << 3),
    (1 << 0) | (1 << 3) | (1 << 20) | (1 << 23),
    (1 << 4) | (1 << 7) | (1 << 8) | (1 << 11),
    0x0000_0055,
    0x00aa_00ff,
  ]
  let eqMis = 0
  for (const p of wf4) {
    for (const m of sampleMasks) {
      if (wf4Collide24(permMask(p, m)) !== permMask(p, wf4Collide24(m))) {
        eqMis += 1
      }
    }
  }

  // Test exact canonicalMemoEval invariance g_c^{-1} . U(g_c . c) == U(c) on 12 orbit cones
  const baseNbrs = Array.from({ length: DEG }, (_, a) =>
    a % 3 === 0 ? (1 << a) | (1 << oppSlot(a)) : a % 5 === 0 ? (1 << 0) | (1 << 3) : 0,
  )
  const expectedBase = eval1Hop(baseNbrs)
  let memoMis = 0
  for (let idx = 0; idx < 12; idx++) {
    const g = wf4[(idx * 97) % wf4.length]!
    const invG = invertPerm(g)
    const rotNbrs = new Array<number>(DEG)
    for (let a = 0; a < DEG; a++) {
      rotNbrs[g[a]!] = permMask(g, baseNbrs[a]!)
    }
    const direct = eval1Hop(rotNbrs)
    const viaMemo = permMask(g, expectedBase)
    const unrot = permMask(invG, direct)
    if (direct !== viaMemo || unrot !== expectedBase) {
      memoMis += 1
    }
  }

  recordGate(
    'MHS-G2',
    'symmetry-dag',
    'W(F_4) order 1,152, stabilizers [1152,48,12,2], and canonicalMemoEval invariance',
    wf4.length === 1152 &&
      stab1 === 48 &&
      stab2 === 12 &&
      stab3 === 2 &&
      eqMis === 0 &&
      memoMis === 0,
    `|W(F_4)|=${wf4.length}, stabs=[${wf4.length},${stab1},${stab2},${stab3}], eqMis=${eqMis}, memoMis=${memoMis}`,
    t0,
  )
}

// =================================================================================================
// GATE 3: INDEPENDENT 4D D_4 VORONOI RG 16^5 COSETS & CONSERVATIVE SEAM FLUX BALANCE
// =================================================================================================

function z4ToD4(n: readonly [number, number, number, number]): [number, number, number, number] {
  return [n[0] + n[1], n[0] - n[1] + n[2], -n[2] + n[3], -n[3]]
}

function d4ToZ4(v: readonly [number, number, number, number]): [number, number, number, number] {
  return [
    (v[0] + v[1] + v[2] + v[3]) / 2,
    (v[0] - v[1] - v[2] - v[3]) / 2,
    -(v[2] + v[3]),
    -v[3],
  ]
}

function gate3D4VoronoiRgFluxConservation(): void {
  const t0 = performance.now()

  // Verify exact 16-coset bijection D_4 / 2 D_4 <-> {0,1}^4
  const cosetReps = new Set<string>()
  for (let bits = 0; bits < 16; bits++) {
    const n: [number, number, number, number] = [
      bits & 1,
      (bits >> 1) & 1,
      (bits >> 2) & 1,
      (bits >> 3) & 1,
    ]
    const v = z4ToD4(n)
    const sum = v[0] + v[1] + v[2] + v[3]
    assert(sum % 2 === 0, `z4ToD4 must land in D_4: sum=${sum}`)
    const back = d4ToZ4(v)
    assert(
      back[0] === n[0] && back[1] === n[1] && back[2] === n[2] && back[3] === n[3],
      'd4ToZ4(z4ToD4(n)) must equal n',
    )
    cosetReps.add(v.join(','))
  }
  assert(cosetReps.size === 16, `expected 16 distinct cosets, got ${cosetReps.size}`)

  const k5Amp = 16n ** 5n
  const effCells = 1_000_000_000n * k5Amp
  assert(k5Amp === 1_048_576n, `16^5 mismatch: ${k5Amp}`)
  assert(effCells > 10n ** 15n, `10^9 * 16^5 must exceed 10^15`)

  // Independent conservative L = 2 Voronoi seam flux balance on 4^4 = 256-site 4D D_4 torus
  const L = 4
  const nFine = L ** 4
  const Lc = L / 2
  const nCoarse = Lc ** 4
  const offs = D4_ROOTS.map(r => d4ToZ4(r))
  const idx4 = (x: number, y: number, z: number, w: number, s: number): number =>
    ((x * s + y) * s + z) * s + w
  const wrap = (a: number, d: number, s: number): number => (((a + d) % s) + s) % s

  const blockOf = new Int32Array(nFine)
  const nbr: number[][] = Array.from({ length: nFine }, () => new Array<number>(DEG))
  for (let x = 0; x < L; x++) {
    for (let y = 0; y < L; y++) {
      for (let z = 0; z < L; z++) {
        for (let w = 0; w < L; w++) {
          const u = idx4(x, y, z, w, L)
          blockOf[u] = idx4(x >> 1, y >> 1, z >> 1, w >> 1, Lc)
          for (let d = 0; d < DEG; d++) {
            const o = offs[d]!
            nbr[u]![d] = idx4(wrap(x, o[0], L), wrap(y, o[1], L), wrap(z, o[2], L), wrap(w, o[3], L), L)
          }
        }
      }
    }
  }

  // Refine only blocks 0..4 (mixed fine/coarse Voronoi seams!)
  const isRef = Array.from({ length: nCoarse }, (_, c) => c < 5)
  const phi = new Float64Array(nFine)
  const coarseTot = new Float64Array(nCoarse)
  for (let u = 0; u < nFine; u++) {
    const val = Math.exp(-(((u % 17) - 8) ** 2) / 12) / nFine
    phi[u] = val
    coarseTot[blockOf[u]!] = coarseTot[blockOf[u]!]! + val
  }
  for (let u = 0; u < nFine; u++) {
    const c = blockOf[u]!
    if (!isRef[c]) {
      phi[u] = coarseTot[c]! / 16
    }
  }
  let q0 = 0
  for (let c = 0; c < nCoarse; c++) {
    if (!isRef[c]) q0 += coarseTot[c]!
  }
  for (let u = 0; u < nFine; u++) {
    if (isRef[blockOf[u]!]) q0 += phi[u]!
  }

  const kappa = 0.02
  for (let step = 0; step < 10; step++) {
    const dPhi = new Float64Array(nFine)
    const dCoarse = new Float64Array(nCoarse)
    for (let u = 0; u < nFine; u++) {
      const cu = blockOf[u]!
      const pu = isRef[cu] ? phi[u]! : coarseTot[cu]! / 16
      for (let d = 0; d < DEG; d++) {
        const v = nbr[u]![d]!
        if (v <= u) continue
        const cv = blockOf[v]!
        if (!isRef[cu] && cu === cv) continue
        const pv = isRef[cv] ? phi[v]! : coarseTot[cv]! / 16
        const f = kappa * (pv - pu) * (1 + 0.1 * (pu * pu + pv * pv))
        if (isRef[cu]) dPhi[u] = dPhi[u]! + f
        else dCoarse[cu] = dCoarse[cu]! + f
        if (isRef[cv]) dPhi[v] = dPhi[v]! - f
        else dCoarse[cv] = dCoarse[cv]! - f
      }
    }
    for (let c = 0; c < nCoarse; c++) {
      if (!isRef[c]) coarseTot[c] = coarseTot[c]! + dCoarse[c]!
    }
    for (let u = 0; u < nFine; u++) {
      const c = blockOf[u]!
      if (isRef[c]) phi[u] = phi[u]! + dPhi[u]!
      else phi[u] = coarseTot[c]! / 16
    }
  }

  let q1 = 0
  for (let c = 0; c < nCoarse; c++) {
    if (!isRef[c]) q1 += coarseTot[c]!
  }
  for (let u = 0; u < nFine; u++) {
    if (isRef[blockOf[u]!]) q1 += phi[u]!
  }
  const drift = Math.abs(q1 - q0)

  recordGate(
    'MHS-G3',
    'voronoi-rg',
    'D_4/2D_4 16 cosets, 16^5 = 1,048,576x, and conservative seam flux balance',
    cosetReps.size === 16 && k5Amp === 1_048_576n && drift < 1e-14,
    `cosets=${cosetReps.size}, 16^5=${k5Amp.toString()}, eff=${effCells.toString()}, seamDrift=${drift.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 4: STEINBERG 3x3 MATRIX, IMPEDANCE PASSIVITY & SHANNON/KOLMOGOROV BIT FLOORS
// =================================================================================================

function exactBallVolumesBigInt(maxR: number): bigint[] {
  const vols: bigint[] = [1n]
  let v0 = 24n
  let v1 = 0n
  let v2 = 0n
  for (let r = 1; r <= maxR; r++) {
    const shell = v0 + v1 + v2
    vols.push(vols[r - 1]! + shell)
    const n0 = 15n * v0 + 11n * v1 + 9n * v2
    const n1 = 4n * v0 + 4n * v1 + 3n * v2
    const n2 = v1 + 2n * v2
    v0 = n0
    v1 = n1
    v2 = n2
  }
  return vols
}

function gate4SteinbergAndShannonNoGo(): { readonly vols: bigint[] } {
  const t0 = performance.now()
  const T = [
    [15, 11, 9],
    [4, 4, 3],
    [0, 1, 2],
  ] as const
  const tr = T[0][0] + T[1][1] + T[2][2]
  const det =
    T[0][0] * (T[1][1] * T[2][2] - T[1][2] * T[2][1]) -
    T[0][1] * (T[1][0] * T[2][2] - T[1][2] * T[2][0]) +
    T[0][2] * (T[1][0] * T[2][1] - T[1][1] * T[2][0])
  assert(tr === 21 && det === 23, `Steinberg trace/det mismatch: tr=${tr}, det=${det}`)

  // Verify characteristic polynomial root bracket 18.2787 < lambda < 18.2788
  const p = (x: number): number => x * x * x - 21 * x * x + 51 * x - 23
  assert(p(18) === -77 && p(19) === 224, `p(18)=${p(18)}, p(19)=${p(19)}`)
  assert(p(18.2787) < 0 && p(18.2788) > 0, 'Perron eigenvalue bracket failed')

  // Verify passive reflection coefficient |R(y0, y)| <= 1
  const refl = (y0: number, y: number): number => (y0 - y) / (y0 + y)
  assert(refl(18.27875, 0) === 1, 'reflective wall must give R=1')
  assert(refl(18.27875, 18.27875) === 0, 'matched Steinberg impedance must give R=0')
  let passivityOk = true
  for (const y of [0, 0.5, 5.0, 18.27875, 50.0, 1000.0]) {
    if (Math.abs(refl(18.27875, y)) > 1.0 + 1e-15) {
      passivityOk = false
    }
  }

  // Exact ball volumes and Shannon/Kolmogorov bit floor on B_10 and B_15
  const vols = exactBallVolumesBigInt(15)
  const b10 = vols[10]!
  const b12 = vols[12]!
  const b15 = vols[15]!
  assert(b10 === 6_044_731_352_545n, `|B_10| mismatch: ${b10}`)
  assert(b12 === 2_019_612_192_090_625n, `|B_12| mismatch: ${b12}`)
  assert(b15 === 12_334_014_453_764_797_273n, `|B_15| mismatch: ${b15}`)
  const b10Bits = Number(b10) * Math.log2(3)
  const b10Gb = b10Bits / (8 * 1e9)
  assert(b10Bits > 6e12 && b10Gb > 750, `Shannon B_10 floor too small: ${b10Gb} GB`)

  recordGate(
    'MHS-G4',
    'impedance-nogo',
    'Steinberg T (tr=21, det=23), impedance passivity, and B_10/B_15 Shannon bit floors',
    tr === 21 && det === 23 && passivityOk && b10Bits > 6e12 && b10Gb > 750,
    `tr=${tr}, det=${det}, |B_10|=${b10.toString()}, |B_15|=${b15.toString()}, B_10_min=${b10Gb.toFixed(1)} GB`,
    t0,
  )

  return { vols }
}

// =================================================================================================
// GATE 5: FAIL-CLOSED AUDIT OF RUST RESULTS-FULL.JSON ACROSS ALL FIVE BENCHMARKS
// =================================================================================================

type AmrPoint = {
  readonly eps_tol: number
  readonly refined_blocks: number
  readonly total_blocks: number
  readonly active_dof: number
  readonly fine_dof: number
  readonly l2_error: number
  readonly charge_drift: number
}

type RustResults = {
  readonly engine: string
  readonly total_elapsed_ms: number
  readonly exact_3434_ball_volumes: {
    readonly B_0: number
    readonly B_1: number
    readonly B_2: number
    readonly B_3: number
    readonly B_4: number
    readonly B_10: number
    readonly B_12: number
    readonly B_15: number
    readonly shell_4: number
  }
  readonly bench1_sparse_cf_causal_cone: {
    readonly b3_cells: number
    readonly b3_matrix_transitions_checked: number
    readonly b3_matrix_mismatches: number
    readonly b3_sparse_vs_dense_mismatches: number
    readonly b10_ambient_cells: number
    readonly b10_beats: number
    readonly b10_initial_particles: number
    readonly b10_final_particles: number
    readonly b10_max_active_cells: number
    readonly b10_max_radius: number
    readonly b10_reverse_mismatches: number
    readonly b10_ram_bytes_estimate: number
    readonly b15_ambient_cells: number
    readonly b15_beats: number
    readonly b15_initial_particles: number
    readonly b15_final_particles: number
    readonly b15_max_active_cells: number
    readonly b15_max_radius: number
    readonly b15_reverse_mismatches: number
    readonly b15_ram_bytes_estimate: number
  }
  readonly bench2_wf4_canonical_dag: {
    readonly wf4_order: number
    readonly wf4_equivariance_checks: number
    readonly wf4_equivariance_mismatches: number
    readonly stabilizer_orders: readonly number[]
    readonly b3_cells: number
    readonly b3_memo_lookups: number
    readonly b3_unique_canonical_cones: number
    readonly b3_dedup_ratio: number
    readonly b3_bruteforce_mismatches: number
    readonly r12_scope: string
    readonly r12_ambient_cells: number
    readonly r12_dag_intern_lookups: number
    readonly r12_dag_cache_hits: number
    readonly r12_dag_unique_nodes: number
    readonly r12_dag_compression_ratio: number
    readonly r12_defect_count: number
  }
  readonly bench3_d4_voronoi_amr_rg: {
    readonly fine_grid_side: number
    readonly fine_sites: number
    readonly coarse_blocks: number
    readonly voronoi_ratio_per_level: number
    readonly monotone_convergence: boolean
    readonly max_charge_drift: number
    readonly k5_amplification: number
    readonly k5_hexadecatree_levels: number
    readonly k5_hexadecatree_realized_leaves: number
    readonly k5_hexadecatree_leaves_by_depth: readonly number[]
    readonly k5_hexadecatree_virtual_cells_per_root: number
    readonly k5_restriction_conservation_drift: number
    readonly gpu_baseline_cells: number
    readonly k5_equivalent_uniform_virtual_cells_at_1e9_gpu: number
    readonly amr_sweep: readonly AmrPoint[]
  }
  readonly bench4_steinberg_impedance: {
    readonly b4_cells: number
    readonly b4_shell_counts: readonly number[]
    readonly b4_boundary_type_counts: readonly number[]
    readonly r_cut_channel: number
    readonly imp_truncated_len: number
    readonly beats: number
    readonly steinberg_channel_reflective_l2: number
    readonly steinberg_channel_neumann_l2: number
    readonly steinberg_channel_dtn_l2_error: number
    readonly steinberg_channel_suppression_vs_dirichlet: number
    readonly steinberg_channel_suppression_vs_neumann: number
    readonly b3_local_dtn_exterior_shells: number
    readonly b3_radial_dirichlet_l2: number
    readonly b3_radial_neumann_l2: number
    readonly b3_radial_local_dtn_l2: number
    readonly b3_radial_suppression_vs_dirichlet: number
    readonly b3_radial_suppression_vs_neumann: number
    readonly b3_dipole_global_mean_max_abs: number
    readonly b3_dipole_dirichlet_l2: number
    readonly b3_dipole_neumann_l2: number
    readonly b3_dipole_local_dtn_l2: number
    readonly b3_dipole_suppression_vs_dirichlet: number
    readonly b3_dipole_suppression_vs_neumann: number
    readonly b3_dipole_dtn_e_init: number
    readonly b3_dipole_dtn_e_final: number
    readonly b3_dipole_passive_admittance_y0: number
    readonly b3_dipole_passive_e_init: number
    readonly b3_dipole_passive_e_max: number
    readonly b3_dipole_passive_e_final: number
    readonly b3_dipole_passive_monotone: boolean
  }
  readonly bench5_high_entropy_negative_control: {
    readonly seed_hex: string
    readonly sparse_cf_total_cells: number
    readonly sparse_cf_active_cells: number
    readonly sparse_cf_compression_ratio: number
    readonly dag_total_cones: number
    readonly dag_unique_canonical_cones: number
    readonly dag_compression_ratio: number
    readonly amr_total_blocks: number
    readonly amr_refined_blocks: number
    readonly amr_compression_ratio: number
    readonly b10_ternary_min_bits: number
    readonly b10_ternary_min_gb: number
  }
}

function gate5AuditRustResults(vols: readonly bigint[]): RustResults {
  const t0 = performance.now()
  const here = dirname(fileURLToPath(import.meta.url))
  const jsonPath = resolve(
    here,
    '../../code/compute/multiscale/hyperbolic-multiscale-rust/results-full.json',
  )
  const raw = readFileSync(jsonPath, 'utf8')
  const data = JSON.parse(raw) as RustResults

  assert(data.engine === 'hyperbolic-multiscale-rust', `unexpected engine ${data.engine}`)
  assert(data.total_elapsed_ms < 15_000, `runtime exceeded 15s: ${data.total_elapsed_ms} ms`)

  // Exact ball volumes cross-check against TS BigInt
  assert(data.exact_3434_ball_volumes.B_3 === Number(vols[3]), 'B_3 volume mismatch')
  assert(data.exact_3434_ball_volumes.B_4 === Number(vols[4]), 'B_4 volume mismatch')
  assert(data.exact_3434_ball_volumes.B_10 === Number(vols[10]), 'B_10 volume mismatch')
  assert(data.exact_3434_ball_volumes.B_12 === Number(vols[12]), 'B_12 volume mismatch')

  // Bench 1: Sparse CF causal-cone engine
  const b1 = data.bench1_sparse_cf_causal_cone
  assert(b1.b3_cells === 8857 && b1.b3_matrix_transitions_checked === 212_568, 'B1 B_3 count mismatch')
  assert(b1.b3_matrix_mismatches === 0 && b1.b3_sparse_vs_dense_mismatches === 0, 'B1 parity mismatch')
  assert(
    b1.b10_beats === 12 &&
      b1.b10_max_radius <= 10 &&
      b1.b10_reverse_mismatches === 0 &&
      b1.b10_initial_particles === b1.b10_final_particles,
    'B1 B_10 run failed',
  )
  assert(
    b1.b15_beats === 12 && b1.b15_max_radius <= 15 && b1.b15_reverse_mismatches === 0,
    'B1 B_15 run failed',
  )

  // Bench 2: W(F_4)-modulo canonical DAG
  const b2 = data.bench2_wf4_canonical_dag
  assert(b2.wf4_order === 1152 && b2.wf4_equivariance_mismatches === 0, 'B2 W(F_4) equivariance failed')
  assert(b2.b3_cells === 8857 && b2.b3_bruteforce_mismatches === 0, 'B2 B_3 parity failed')
  assert(b2.b3_dedup_ratio > 100, `B2 B_3 dedup too low: ${b2.b3_dedup_ratio}`)
  assert(
    b2.r12_scope === 'wf4_symmetric_background_plus_localized_defect_cone' &&
      b2.r12_dag_cache_hits >= 5 &&
      b2.r12_dag_unique_nodes < 10_000 &&
      b2.r12_dag_compression_ratio > 1e11,
    'B2 R=12 canonical DAG check failed',
  )

  // Bench 3: 4D D_4 Voronoi AMR/RG + realized K = 5 hexadecatree
  const b3 = data.bench3_d4_voronoi_amr_rg
  assert(b3.fine_sites === 65_536 && b3.coarse_blocks === 4096 && b3.voronoi_ratio_per_level === 16, 'B3 grid mismatch')
  assert(b3.monotone_convergence, 'B3 AMR convergence must be monotone')
  assert(b3.max_charge_drift < 1e-13, `B3 max charge drift >= 1e-13: ${b3.max_charge_drift}`)
  assert(
    b3.k5_amplification === 1_048_576 &&
      b3.k5_hexadecatree_levels === 5 &&
      b3.k5_hexadecatree_realized_leaves > 100 &&
      b3.k5_hexadecatree_virtual_cells_per_root === 1_048_576 &&
      b3.k5_restriction_conservation_drift < 1e-14 &&
      b3.k5_equivalent_uniform_virtual_cells_at_1e9_gpu > 1e15,
    'B3 K=5 hexadecatree restriction check failed',
  )
  assert(b3.amr_sweep.length === 5 && b3.amr_sweep[4]!.l2_error < 1e-12, 'B3 exact fine limit mismatch')

  // Bench 4: Strictly truncated 3x3 Steinberg DtN + strictly local passive B_3 boundary
  const b4 = data.bench4_steinberg_impedance
  assert(b4.b4_cells === 162_049, 'B4 |B_4| mismatch')
  assert(
    b4.imp_truncated_len === 1 + 3 * b4.r_cut_channel && b4.r_cut_channel === 4,
    `B4 truncated DtN len must equal 1 + 3*r_cut=13, got ${b4.imp_truncated_len}`,
  )
  assert(
    b4.steinberg_channel_dtn_l2_error < 1e-13 &&
      b4.steinberg_channel_suppression_vs_dirichlet > 1e13 &&
      b4.steinberg_channel_suppression_vs_neumann > 1e13,
    'B4 strictly truncated Steinberg DtN channel failed',
  )
  assert(b4.b3_local_dtn_exterior_shells === 0, 'B4B local DtN must allocate zero exterior shells')
  assert(
    b4.b3_radial_suppression_vs_dirichlet > 1000 && b4.b3_radial_suppression_vs_neumann > 1000,
    `B4B radial local DtN suppression too low: ${b4.b3_radial_suppression_vs_dirichlet}`,
  )
  assert(
    b4.b3_dipole_global_mean_max_abs < 1e-14 &&
      b4.b3_dipole_suppression_vs_dirichlet > 1000 &&
      b4.b3_dipole_suppression_vs_neumann > 1000 &&
      b4.b3_dipole_passive_monotone &&
      b4.b3_dipole_passive_e_final < b4.b3_dipole_passive_e_init &&
      b4.b3_dipole_passive_e_max <= b4.b3_dipole_passive_e_init + 1e-13,
    'B4B zero-mean dipole local DtN / passivity check failed',
  )

  // Bench 5: Honest high-entropy negative control (neutral lowercase seed)
  const b5 = data.bench5_high_entropy_negative_control
  assert(b5.seed_hex === '0x7669626533343334', `B5 seed mismatch: ${b5.seed_hex}`)
  assert(
    b5.sparse_cf_active_cells === b5.sparse_cf_total_cells &&
      Math.abs(b5.sparse_cf_compression_ratio - 1.0) < 1e-6,
    'B5 sparse negative control must collapse to 1.0x',
  )
  assert(
    b5.dag_unique_canonical_cones === b5.dag_total_cones &&
      Math.abs(b5.dag_compression_ratio - 1.0) < 1e-6,
    'B5 DAG negative control must collapse to 1.0x',
  )
  assert(
    b5.amr_refined_blocks === b5.amr_total_blocks &&
      Math.abs(b5.amr_compression_ratio - 1.0) < 1e-6,
    'B5 AMR negative control must collapse to 1.0x',
  )
  assert(b5.b10_ternary_min_gb > 750, 'B5 B_10 Shannon floor must exceed 750 GB')

  recordGate(
    'MHS-G5',
    'rust-audit',
    'Fail-closed audit of hyperbolic-multiscale-rust/results-full.json (all 5 benchmarks)',
    true,
    `rust=${data.total_elapsed_ms.toFixed(1)}ms, ch_len=${b4.imp_truncated_len}, ch_dtn=${b4.steinberg_channel_dtn_l2_error.toExponential(2)}, rad_supp=${b4.b3_radial_suppression_vs_dirichlet.toFixed(1)}x, dip_supp=${b4.b3_dipole_suppression_vs_dirichlet.toFixed(1)}x, pass=${b4.b3_dipole_passive_monotone}`,
    t0,
  )

  return data
}

// =================================================================================================
// MAIN ENTRYPOINT
// =================================================================================================

function main(): void {
  gate1CfVsCoxeterMatricesB2()
  gate2Wf4CanonicalizationInvariance()
  gate3D4VoronoiRgFluxConservation()
  const { vols } = gate4SteinbergAndShannonNoGo()
  const rust = gate5AuditRustResults(vols)

  const totalMs = performance.now() - START_MS
  const passed = GATES.filter(g => g.passed).length
  console.log(`\nALL ${passed}/${GATES.length} GATES PASSED in ${totalMs.toFixed(1)} ms`)

  const metrics = {
    suite: 'multiscale-hyperbolic-simulation',
    gates_passed: passed,
    gates_total: GATES.length,
    total_ms: Number(totalMs.toFixed(2)),
    rust_elapsed_ms: rust.total_elapsed_ms,
    b3_matrix_mismatches: rust.bench1_sparse_cf_causal_cone.b3_matrix_mismatches,
    b10_reverse_mismatches: rust.bench1_sparse_cf_causal_cone.b10_reverse_mismatches,
    b15_reverse_mismatches: rust.bench1_sparse_cf_causal_cone.b15_reverse_mismatches,
    wf4_order: rust.bench2_wf4_canonical_dag.wf4_order,
    b3_dag_dedup_ratio: rust.bench2_wf4_canonical_dag.b3_dedup_ratio,
    r12_dag_unique_nodes: rust.bench2_wf4_canonical_dag.r12_dag_unique_nodes,
    r12_dag_cache_hits: rust.bench2_wf4_canonical_dag.r12_dag_cache_hits,
    d4_amr_max_charge_drift: rust.bench3_d4_voronoi_amr_rg.max_charge_drift,
    d4_k5_hexadecatree_leaves: rust.bench3_d4_voronoi_amr_rg.k5_hexadecatree_realized_leaves,
    d4_k5_restriction_drift: rust.bench3_d4_voronoi_amr_rg.k5_restriction_conservation_drift,
    steinberg_channel_truncated_len: rust.bench4_steinberg_impedance.imp_truncated_len,
    steinberg_channel_dtn_error: rust.bench4_steinberg_impedance.steinberg_channel_dtn_l2_error,
    steinberg_b3_radial_suppression:
      rust.bench4_steinberg_impedance.b3_radial_suppression_vs_dirichlet,
    steinberg_b3_dipole_suppression:
      rust.bench4_steinberg_impedance.b3_dipole_suppression_vs_dirichlet,
    steinberg_b3_dipole_passive_monotone:
      rust.bench4_steinberg_impedance.b3_dipole_passive_monotone,
    negative_control_compression: [
      rust.bench5_high_entropy_negative_control.sparse_cf_compression_ratio,
      rust.bench5_high_entropy_negative_control.dag_compression_ratio,
      rust.bench5_high_entropy_negative_control.amr_compression_ratio,
    ],
  }
  console.log(`${METRICS_PREFIX}${JSON.stringify(metrics)}`)
}

main()
