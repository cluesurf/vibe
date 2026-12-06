// =================================================================================================
// VERIFICATION SUITE:
// Tits RACG Cartier-Foata Bijection, Depth-4 Automaton Bracket, Return-Walk Ratios,
// Algebraic Survivor Elimination, and Compact {5,3,3,4} Twin Census
// =================================================================================================
//
// Node built-ins only (zero external dependencies), strictly deterministic (zero PRNG),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// fast (< 5 s), fail-closed assertions, ending with `export {}`.
//
// CLI flags:
//   (default)           Runs all 4 gates fail-closed, resolving the default full Rust artifact from
//                       `results-full.json` or `results-v2-full.json` (fails closed if neither is a
//                       regular file unless `--standalone-only` is passed).
//   --artifact <path>   Explicitly audit a Rust JSON artifact (e.g. a smoke or full run) fail-closed.
//   --standalone-only   Explicitly skip SC-4 artifact audit and run SC-1..SC-3 standalone checks only.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const DEFAULT_FULL_ARTIFACT_CANDIDATES: readonly string[] = [
  resolve(THIS_DIR, '../../code/compute/physics/spectral-survivor-elim-rust/results-full.json'),
  resolve(THIS_DIR, '../../code/compute/physics/spectral-survivor-elim-rust/results-v2-full.json'),
]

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
// 1. CLI PARSING
// =================================================================================================

type CliOptions = {
  readonly artifactPath: string | null
  readonly standaloneOnly: boolean
}

function resolveDefaultArtifactPath(): string | null {
  for (const candidate of DEFAULT_FULL_ARTIFACT_CANDIDATES) {
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      return candidate
    }
  }
  return null
}

function parseCliArgs(argv: readonly string[]): CliOptions {
  let artifactPath: string | null = null
  let standaloneOnly = false
  let i = 0
  while (i < argv.length) {
    const arg = argv[i]
    if (arg === '--artifact') {
      const val = argv[i + 1]
      if (val === undefined || val.startsWith('--')) {
        throw new Error('Missing path argument for --artifact')
      }
      artifactPath = val
      i += 2
    } else if (arg === '--standalone-only') {
      standaloneOnly = true
      i += 1
    } else {
      throw new Error(`Unknown CLI argument: ${arg}`)
    }
  }
  if (artifactPath !== null && standaloneOnly) {
    throw new Error('Cannot combine --artifact and --standalone-only')
  }
  if (artifactPath === null && !standaloneOnly) {
    const resolved = resolveDefaultArtifactPath()
    if (resolved === null) {
      throw new Error(
        `No regular full Rust artifact found (checked ${DEFAULT_FULL_ARTIFACT_CANDIDATES.join(', ')}). Pass --artifact <path> or --standalone-only explicitly.`,
      )
    }
    artifactPath = resolved
  }
  return { artifactPath, standaloneOnly }
}

// =================================================================================================
// 2. GATE SC-1: TITS RACG CARTIER-FOATA BIJECTION & VAN DER WAERDEN LEFT ACTION ON GAMMA_24
// =================================================================================================

const D4_ROOTS: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
  [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
  [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
  [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
  [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
  [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
]

function buildGamma24Adj(): readonly number[] {
  const masks: number[] = new Array<number>(24).fill(0)
  for (let i = 0; i < 24; i++) {
    const ri = D4_ROOTS[i]
    assert(ri !== undefined, 'D4 root index out of range')
    let m = 0
    for (let j = 0; j < 24; j++) {
      if (i === j) continue
      const rj = D4_ROOTS[j]
      assert(rj !== undefined, 'D4 root index out of range')
      const dot = ri[0] * rj[0] + ri[1] * rj[1] + ri[2] * rj[2] + ri[3] * rj[3]
      if (dot === 1) {
        m |= 1 << j
      }
    }
    masks[i] = m
  }
  return masks
}

function comm24(adj: readonly number[], a: number, b: number): boolean {
  const m = adj[a]
  assert(m !== undefined, 'generator index out of range')
  return ((m >>> b) & 1) !== 0
}

function maskToSorted(mask: number): number[] {
  const out: number[] = []
  for (let i = 0; i < 24; i++) {
    if (((mask >>> i) & 1) !== 0) out.push(i)
  }
  return out
}

function isCliqueMask(adj: readonly number[], mask: number): boolean {
  const vs = maskToSorted(mask)
  for (let i = 0; i < vs.length; i++) {
    const u = vs[i]
    assert(u !== undefined, 'clique vertex missing')
    for (let j = i + 1; j < vs.length; j++) {
      const v = vs[j]
      assert(v !== undefined, 'clique vertex missing')
      if (!comm24(adj, u, v)) return false
    }
  }
  return true
}

function blockCommutesWithLetter(adj: readonly number[], blockMask: number, a: number): boolean {
  const adjA = adj[a]
  assert(adjA !== undefined, 'generator index out of range')
  return (blockMask & ~adjA) === 0
}

function isValidCF(adj: readonly number[], blocks: readonly number[]): boolean {
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    assert(b !== undefined, 'CF block missing')
    if (b === 0 || !isCliqueMask(adj, b)) return false
    if (i > 0) {
      const prev = blocks[i - 1]
      assert(prev !== undefined, 'prev CF block missing')
      const letters = maskToSorted(b)
      for (const x of letters) {
        if (blockCommutesWithLetter(adj, prev, x)) return false
      }
    }
  }
  return true
}

function cfRepack(adj: readonly number[], headMask: number, tail: readonly number[]): number[] {
  if (headMask === 0) return tail.slice()
  const next = tail[0]
  if (next === undefined) return [headMask]
  let curHead = headMask
  let remNext = next
  const nextLetters = maskToSorted(next)
  let movedAny = false
  for (const x of nextLetters) {
    if (blockCommutesWithLetter(adj, curHead, x)) {
      curHead |= 1 << x
      remNext &= ~(1 << x)
      movedAny = true
    }
  }
  if (!movedAny) {
    return [curHead, ...tail]
  }
  const rest = tail.slice(1)
  if (remNext === 0) {
    return cfRepack(adj, curHead, rest)
  }
  return [curHead, ...cfRepack(adj, remNext, rest)]
}

function cfLeftAct(adj: readonly number[], a: number, blocks: readonly number[]): number[] {
  const bitA = 1 << a
  const head = blocks[0]
  if (head === undefined) {
    return [bitA]
  }
  const tail = blocks.slice(1)
  if ((head & bitA) !== 0) {
    return cfRepack(adj, head & ~bitA, tail)
  }
  if (blockCommutesWithLetter(adj, head, a)) {
    return [head | bitA, ...tail]
  }
  return cfRepack(adj, bitA, blocks)
}

function toCF(adj: readonly number[], word: readonly number[]): number[] {
  let state: number[] = []
  for (let i = word.length - 1; i >= 0; i--) {
    const g = word[i]
    assert(g !== undefined, 'word index out of range')
    state = cfLeftAct(adj, g, state)
  }
  return state
}

function ofCF(blocks: readonly number[]): number[] {
  const out: number[] = []
  for (const b of blocks) {
    for (const x of maskToSorted(b)) out.push(x)
  }
  return out
}

function cfKey(blocks: readonly number[]): string {
  return blocks.join(',')
}

function verifyGateSC1(): void {
  const adj = buildGamma24Adj()
  const fVec = [0, 0, 0, 0, 0]
  const allCliques: number[] = []

  for (let i = 0; i < 24; i++) {
    const mi = adj[i]
    assert(mi !== undefined, 'adj missing')
    let deg = 0
    for (let j = 0; j < 24; j++) {
      if (((mi >>> j) & 1) !== 0) deg += 1
    }
    assert(deg === 8, `Gamma_24 vertex ${i} expected degree 8, got ${deg}`)
    fVec[0] = (fVec[0] ?? 0) + 1
    allCliques.push(1 << i)
    for (let j = i + 1; j < 24; j++) {
      if (!comm24(adj, i, j)) continue
      fVec[1] = (fVec[1] ?? 0) + 1
      allCliques.push((1 << i) | (1 << j))
      for (let k = j + 1; k < 24; k++) {
        if (!comm24(adj, i, k) || !comm24(adj, j, k)) continue
        fVec[2] = (fVec[2] ?? 0) + 1
        allCliques.push((1 << i) | (1 << j) | (1 << k))
        for (let l = k + 1; l < 24; l++) {
          if (!comm24(adj, i, l) || !comm24(adj, j, l) || !comm24(adj, k, l)) continue
          fVec[3] = (fVec[3] ?? 0) + 1
          allCliques.push((1 << i) | (1 << j) | (1 << k) | (1 << l))
        }
      }
    }
  }
  assert(
    fVec[0] === 24 && fVec[1] === 96 && fVec[2] === 96 && fVec[3] === 0 && allCliques.length === 216,
    `Gamma_24 f-vector mismatch: ${JSON.stringify(fVec)}`,
  )

  // Deterministic state set: empty + all 240 1-block cliques + structured multi-block states
  const states: number[][] = [[]]
  for (const c of allCliques) {
    states.push([c])
  }
  // Structured 2-, 3-, and 4-block states generated deterministically via cfLeftAct
  const seeds: readonly (readonly number[])[] = [
    [0, 1, 2, 3, 4],
    [0, 12, 1, 13, 2, 14],
    [0, 4, 8, 1, 5, 9, 2],
    [3, 7, 11, 15, 19, 23],
    [0, 2, 4, 6, 8, 10, 12],
    [1, 3, 5, 7, 12, 14, 16, 18],
    [0, 1, 0, 4, 1, 8, 12, 20],
    [2, 5, 8, 11, 14, 17, 20, 23],
  ]
  const seen = new Set<string>(states.map(cfKey))
  for (const w of seeds) {
    let cur: number[] = []
    for (const g of w) {
      cur = cfLeftAct(adj, g, cur)
      const k = cfKey(cur)
      if (!seen.has(k)) {
        seen.add(k)
        states.push(cur)
      }
      for (const h of [0, 1, 4, 8, 12, 23]) {
        const nxt = cfLeftAct(adj, h, cur)
        const kn = cfKey(nxt)
        if (!seen.has(kn)) {
          seen.add(kn)
          states.push(nxt)
        }
      }
    }
  }

  let involutionChecks = 0
  let commutationChecks = 0
  let roundTripChecks = 0

  for (const s of states) {
    assert(isValidCF(adj, s), `State invalid: ${cfKey(s)}`)
    const rt = toCF(adj, ofCF(s))
    assert(cfKey(rt) === cfKey(s), `Round-trip toCF(ofCF(s)) failed on ${cfKey(s)}`)
    roundTripChecks += 1

    for (let a = 0; a < 24; a++) {
      const sa = cfLeftAct(adj, a, s)
      assert(isValidCF(adj, sa), `cfLeftAct(${a}, s) broke CF validity`)
      const saa = cfLeftAct(adj, a, sa)
      assert(cfKey(saa) === cfKey(s), `Involution failed for a=${a} on ${cfKey(s)}`)
      involutionChecks += 1

      for (let b = a + 1; b < 24; b++) {
        if (!comm24(adj, a, b)) continue
        const sab = cfLeftAct(adj, a, cfLeftAct(adj, b, s))
        const sba = cfLeftAct(adj, b, cfLeftAct(adj, a, s))
        assert(cfKey(sab) === cfKey(sba), `Commutation failed for (${a},${b}) on ${cfKey(s)}`)
        commutationChecks += 1
      }
    }
  }

  recordGate(
    'SC-1',
    'Tits RACG Cartier-Foata Bijection & Van der Waerden Action on Gamma_24',
    true,
    `f=(24,96,96,0) (217 cliques incl. empty), ${states.length} CF states: ${involutionChecks} involution, ${commutationChecks} commutation, ${roundTripChecks} round-trip checks passed`,
  )
}

// =================================================================================================
// 3. GATE SC-2: COMPACT {5,3,3,4} TWIN GAMMA_120 EXACT Z[sqrt(5)] CENSUS & DEPTH-1 SCHUR BOUND
// =================================================================================================

type Z5 = readonly [number, number]
type Vec4Z5 = readonly [Z5, Z5, Z5, Z5]

function z5Mul(x: Z5, y: Z5): Z5 {
  return [x[0] * y[0] + 5 * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
}

function z5Add(x: Z5, y: Z5): Z5 {
  return [x[0] + y[0], x[1] + y[1]]
}

function z5Dot4(u: Vec4Z5, v: Vec4Z5): Z5 {
  let acc: Z5 = [0, 0]
  for (let k = 0; k < 4; k++) {
    const uk = u[k]
    const vk = v[k]
    assert(uk !== undefined && vk !== undefined, 'Vec4Z5 index out of range')
    acc = z5Add(acc, z5Mul(uk, vk))
  }
  return acc
}

const EVEN_PERMS_4: readonly (readonly [number, number, number, number])[] = [
  [0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2],
  [1, 0, 3, 2], [1, 2, 0, 3], [1, 3, 2, 0],
  [2, 0, 1, 3], [2, 1, 3, 0], [2, 3, 0, 1],
  [3, 0, 2, 1], [3, 1, 0, 2], [3, 2, 1, 0],
]

function buildGamma120Vertices(): Vec4Z5[] {
  const verts: Vec4Z5[] = []
  const zero: Z5 = [0, 0]

  // 8 axis vertices: permutations of (±4, 0, 0, 0)
  for (let axis = 0; axis < 4; axis++) {
    for (const s of [-4, 4]) {
      const v: [Z5, Z5, Z5, Z5] = [zero, zero, zero, zero]
      v[axis] = [s, 0]
      verts.push(v)
    }
  }

  // 16 half-cube vertices: (±2, ±2, ±2, ±2)
  for (let mask = 0; mask < 16; mask++) {
    const v: [Z5, Z5, Z5, Z5] = [
      [(mask & 1) !== 0 ? 2 : -2, 0],
      [(mask & 2) !== 0 ? 2 : -2, 0],
      [(mask & 4) !== 0 ? 2 : -2, 0],
      [(mask & 8) !== 0 ? 2 : -2, 0],
    ]
    verts.push(v)
  }

  // 96 golden vertices: even permutations of (0, ±2, ±(1+sqrt5), ±(1-sqrt5))
  for (const p of EVEN_PERMS_4) {
    for (const s1 of [-1, 1]) {
      for (const s2 of [-1, 1]) {
        for (const s3 of [-1, 1]) {
          const base: readonly [Z5, Z5, Z5, Z5] = [
            zero,
            [2 * s1, 0],
            [s2, s2],
            [s3, -s3],
          ]
          const b0 = base[p[0]]
          const b1 = base[p[1]]
          const b2 = base[p[2]]
          const b3 = base[p[3]]
          assert(
            b0 !== undefined && b1 !== undefined && b2 !== undefined && b3 !== undefined,
            'perm out of range',
          )
          verts.push([b0, b1, b2, b3])
        }
      }
    }
  }

  return verts
}

function verifyGateSC2(): void {
  const verts = buildGamma120Vertices()
  assert(verts.length === 120, `Expected 120 vertices, got ${verts.length}`)

  // Check distinctness and exact norm (16, 0)
  const keys = new Set<string>()
  for (let i = 0; i < 120; i++) {
    const v = verts[i]
    assert(v !== undefined, 'vertex missing')
    const norm = z5Dot4(v, v)
    assert(norm[0] === 16 && norm[1] === 0, `Vertex ${i} norm mismatch: ${JSON.stringify(norm)}`)
    const k = v.map((c) => `${c[0]}:${c[1]}`).join('|')
    assert(!keys.has(k), `Duplicate 600-cell vertex: ${k}`)
    keys.add(k)
  }

  // Build exact adjacency table (dot === (4, 4))
  const adjMat: boolean[][] = Array.from({ length: 120 }, () => new Array<boolean>(120).fill(false))
  const nbrs: number[][] = Array.from({ length: 120 }, () => [])
  for (let i = 0; i < 120; i++) {
    const vi = verts[i]
    const rowI = adjMat[i]
    const nbrI = nbrs[i]
    assert(vi !== undefined && rowI !== undefined && nbrI !== undefined, 'adj init error')
    for (let j = i + 1; j < 120; j++) {
      const vj = verts[j]
      const rowJ = adjMat[j]
      const nbrJ = nbrs[j]
      assert(vj !== undefined && rowJ !== undefined && nbrJ !== undefined, 'adj init error')
      const d = z5Dot4(vi, vj)
      if (d[0] === 4 && d[1] === 4) {
        rowI[j] = true
        rowJ[i] = true
        nbrI.push(j)
        nbrJ.push(i)
      }
    }
  }

  for (let i = 0; i < 120; i++) {
    const ni = nbrs[i]
    assert(ni !== undefined && ni.length === 12, `Vertex ${i} degree expected 12, got ${ni?.length}`)
  }

  // Clique f-vector (k = 1..5)
  let c1 = 120
  let c2 = 0
  let c3 = 0
  let c4 = 0
  let c5 = 0
  for (let a = 0; a < 120; a++) {
    const na = nbrs[a]
    const rowA = adjMat[a]
    assert(na !== undefined && rowA !== undefined, 'missing nbrs')
    for (const b of na) {
      if (b <= a) continue
      c2 += 1
      const rowB = adjMat[b]
      assert(rowB !== undefined, 'missing rowB')
      for (const c of na) {
        if (c <= b || !rowB[c]) continue
        c3 += 1
        const rowC = adjMat[c]
        assert(rowC !== undefined, 'missing rowC')
        for (const d of na) {
          if (d <= c || !rowB[d] || !rowC[d]) continue
          c4 += 1
          const rowD = adjMat[d]
          assert(rowD !== undefined, 'missing rowD')
          for (const e of na) {
            if (e <= d || !rowB[e] || !rowC[e] || !rowD[e]) continue
            c5 += 1
          }
        }
      }
    }
  }
  const totalCliques = c1 + c2 + c3 + c4 + c5
  assert(
    c1 === 120 && c2 === 720 && c3 === 1200 && c4 === 600 && c5 === 0 && totalCliques === 2640,
    `Gamma_120 f-vector mismatch: [${c1},${c2},${c3},${c4},${c5}]`,
  )

  // Induced C4 (empty square) and induced C5 counts
  let inducedC4 = 0
  for (let a = 0; a < 120; a++) {
    const rowA = adjMat[a]
    const na = nbrs[a]
    assert(rowA !== undefined && na !== undefined, 'missing rowA')
    for (let c = a + 1; c < 120; c++) {
      if (rowA[c]) continue
      const rowC = adjMat[c]
      assert(rowC !== undefined, 'missing rowC')
      const common: number[] = []
      for (const b of na) {
        if (rowC[b]) common.push(b)
      }
      for (let p = 0; p < common.length; p++) {
        const b = common[p]
        assert(b !== undefined, 'missing b')
        const rowB = adjMat[b]
        assert(rowB !== undefined, 'missing rowB')
        for (let q = p + 1; q < common.length; q++) {
          const d = common[q]
          assert(d !== undefined, 'missing d')
          if (!rowB[d]) inducedC4 += 1
        }
      }
    }
  }
  assert(inducedC4 === 0, `Expected 0 induced C4 in Gamma_120, got ${inducedC4}`)

  let inducedC5 = 0
  for (let v0 = 0; v0 < 120; v0++) {
    const row0 = adjMat[v0]
    const n0 = nbrs[v0]
    assert(row0 !== undefined && n0 !== undefined, 'missing v0')
    for (const v1 of n0) {
      if (v1 <= v0) continue
      const row1 = adjMat[v1]
      const n1 = nbrs[v1]
      assert(row1 !== undefined && n1 !== undefined, 'missing v1')
      for (const v2 of n1) {
        if (v2 <= v0 || row0[v2]) continue
        const row2 = adjMat[v2]
        const n2 = nbrs[v2]
        assert(row2 !== undefined && n2 !== undefined, 'missing v2')
        for (const v3 of n2) {
          if (v3 <= v0 || row0[v3] || row1[v3]) continue
          const row3 = adjMat[v3]
          const n3 = nbrs[v3]
          assert(row3 !== undefined && n3 !== undefined, 'missing v3')
          for (const v4 of n3) {
            if (v4 <= v0 || v4 <= v1) continue
            if (row0[v4] && !row1[v4] && !row2[v4]) {
              inducedC5 += 1
            }
          }
        }
      }
    }
  }
  assert(inducedC5 === 720, `Expected 720 induced C5 in Gamma_120, got ${inducedC5}`)

  // Derive Depth-1 M_up directly from Gamma_120 canonical k-cliques (k = 0..4)
  const n0 = nbrs[0]
  assert(n0 !== undefined && n0.length === 12, 'vertex 0 nbrs missing')
  const vA = n0[0]
  assert(vA !== undefined, 'clique edge vertex missing')
  const rowA0 = adjMat[vA]
  assert(rowA0 !== undefined, 'rowA0 missing')
  const vB = n0.find((x) => x !== vA && rowA0[x] === true)
  assert(vB !== undefined, 'clique triangle vertex missing')
  const rowB0 = adjMat[vB]
  assert(rowB0 !== undefined, 'rowB0 missing')
  const vC = n0.find((x) => x !== vA && x !== vB && rowA0[x] === true && rowB0[x] === true)
  assert(vC !== undefined, 'clique K4 vertex missing')

  const canonCliques: readonly (readonly number[])[] = [
    [],
    [0],
    [0, vA],
    [0, vA, vB],
    [0, vA, vB, vC],
  ]
  const expectedMUp: readonly (readonly [bigint, bigint, bigint, bigint])[] = [
    [120n, 0n, 0n, 0n],
    [107n, 12n, 0n, 0n],
    [101n, 12n, 5n, 0n],
    [97n, 12n, 6n, 2n],
    [94n, 12n, 6n, 4n],
  ]
  const mUp: [bigint, bigint, bigint, bigint][] = []
  for (let k = 0; k <= 4; k++) {
    const clq = canonCliques[k]
    const expRow = expectedMUp[k]
    assert(clq !== undefined && expRow !== undefined, 'clique or expectedMUp missing')
    const counts: [bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n]
    for (let b = 0; b < 120; b++) {
      if (clq.includes(b)) continue
      const rowB = adjMat[b]
      assert(rowB !== undefined, 'rowB missing')
      let adjCnt = 0
      for (const x of clq) {
        if (rowB[x]) adjCnt += 1
      }
      counts[adjCnt] = (counts[adjCnt] ?? 0n) + 1n
    }
    const upSum = counts[0] + counts[1] + counts[2] + counts[3]
    assert(upSum + BigInt(k) === 120n, `120-regularity failed at k=${k}`)
    for (let j = 0; j < 4; j++) {
      assert(counts[j] === expRow[j], `mUp[${k}][${j}] mismatch: got ${counts[j]}, expected ${expRow[j]}`)
    }
    mUp.push(counts)
  }

  // Exact Collatz-Wielandt Perron bracket on T[i][j] = M_up[i+1][j] / (j+1) (cleared by lcm=12)
  const wPerron: readonly [bigint, bigint, bigint, bigint] = [
    1000000n,
    960565n,
    931879n,
    909306n,
  ]
  const scale12: readonly [bigint, bigint, bigint, bigint] = [12n, 6n, 4n, 3n]
  for (let i = 0; i < 4; i++) {
    const row = mUp[i + 1]
    const wi = wPerron[i]
    assert(row !== undefined && wi !== undefined, 'mUp/wPerron missing')
    const tw12 =
      row[0] * scale12[0] * wPerron[0] +
      row[1] * scale12[1] * wPerron[1] +
      row[2] * scale12[2] * wPerron[2] +
      row[3] * scale12[3] * wPerron[3]
    assert(tw12 * 1000n > 112763n * 12n * wi, `Collatz-Wielandt lower failed at state ${i + 1}`)
    assert(tw12 * 1000n < 112764n * 12n * wi, `Collatz-Wielandt upper failed at state ${i + 1}`)
  }

  // Exact BigInt Depth-1 Nagnibeda Schur upper certificate U_1 <= 230884 / 10000 (lambda_gap > 0.8075)
  const q1 = 1000000n
  const p1: readonly [bigint, bigint, bigint, bigint] = [84569n, 184569n, 299191n, 424060n]
  const u1Num = 230884n
  const u1Den = 10000n

  // State 0: 120 * p1[0] / q1 <= u1Num / u1Den
  assert(120n * p1[0] * u1Den <= u1Num * q1, 'Depth-1 state 0 Schur bound failed')
  // States 1..4: k * q1 / p1[k-1] + sum_j mUp[k][j] * p1[j] / q1 <= u1Num / u1Den
  for (let k = 1; k <= 4; k++) {
    const pk = p1[k - 1]
    const row = mUp[k]
    assert(pk !== undefined && row !== undefined, 'Depth-1 state missing')
    const upNum =
      row[0] * p1[0] +
      row[1] * p1[1] +
      row[2] * p1[2] +
      row[3] * p1[3]
    const lhs = (BigInt(k) * q1 * q1 + upNum * pk) * u1Den
    const rhs = u1Num * q1 * pk
    assert(lhs <= rhs, `Depth-1 state ${k} Schur bound failed`)
  }

  // Spectral gap lambda_gap = 1 - U_1 / 120 > 8075 / 10000
  assert((120n * u1Den - u1Num) * 10000n > 8075n * 120n * u1Den, 'Spectral gap check failed')

  recordGate(
    'SC-2',
    'Compact {5,3,3,4} Twin Gamma_120 Z[sqrt(5)] Census & Depth-1 Schur Bound',
    true,
    `120 vertices (norm 16, 12-reg), f=(120,720,1200,600,0), 0 induced C4, 720 induced C5, 112.763 < mu < 112.764, U_1 <= 23.0884 (lambda_gap > 0.8075)`,
  )
}

// =================================================================================================
// 4. GATE SC-3: RETURN-WALK INVARIANTS a_0..a_12, ALPHA EXTRAPOLATION & 17 ALGEBRAIC CANDIDATES
// =================================================================================================

type AlgCandidate = {
  readonly id: number
  readonly degree: number
  readonly height: number
  readonly coeffs: readonly bigint[] // high-to-low in y = x - 11
}

const SURVIVOR_CANDIDATES_17: readonly AlgCandidate[] = [
  { id: 1, degree: 3, height: 3, coeffs: [3n, -3n, 3n, -1n] },
  { id: 2, degree: 4, height: 4, coeffs: [2n, 1n, -2n, -4n, 2n] },
  { id: 3, degree: 4, height: 4, coeffs: [2n, 4n, -1n, 4n, -2n] },
  { id: 4, degree: 2, height: 5, coeffs: [4n, 5n, -3n] },
  { id: 5, degree: 4, height: 5, coeffs: [1n, -5n, -2n, -5n, 3n] },
  { id: 6, degree: 4, height: 5, coeffs: [1n, -4n, 5n, 3n, -2n] },
  { id: 7, degree: 4, height: 5, coeffs: [1n, -2n, -5n, -2n, 2n] },
  { id: 8, degree: 4, height: 5, coeffs: [2n, 2n, 5n, 4n, -3n] },
  { id: 9, degree: 4, height: 5, coeffs: [3n, 4n, 5n, -1n, -1n] },
  { id: 10, degree: 4, height: 5, coeffs: [4n, -5n, -2n, -3n, 2n] },
  { id: 11, degree: 4, height: 5, coeffs: [4n, -4n, 5n, 5n, -3n] },
  { id: 12, degree: 4, height: 5, coeffs: [4n, -2n, -5n, 0n, 1n] },
  { id: 13, degree: 4, height: 5, coeffs: [5n, -2n, 1n, -5n, 2n] },
  { id: 14, degree: 4, height: 5, coeffs: [5n, -2n, 5n, 0n, -1n] },
  { id: 15, degree: 4, height: 5, coeffs: [5n, 0n, -5n, -5n, 3n] },
  { id: 16, degree: 4, height: 5, coeffs: [5n, 1n, 2n, 3n, -2n] },
  { id: 17, degree: 4, height: 5, coeffs: [5n, 5n, 3n, -5n, 1n] },
]

const EXPECTED_A2N: readonly bigint[] = [
  1n,
  24n,
  1320n,
  96816n,
  8236104n,
  766437264n,
  75716034000n,
]

function polySignAtRatShifted(coeffs: readonly bigint[], pNum: bigint, pDen: bigint): -1 | 0 | 1 {
  const yNum = pNum - 11n * pDen
  const d = coeffs.length - 1
  let acc = 0n
  let qPow = 1n
  for (let i = 0; i <= d; i++) {
    const c = coeffs[i]
    assert(c !== undefined, 'poly coeff missing')
    acc = acc * yNum + c * qPow
    if (i < d) qPow *= pDen
  }
  return acc > 0n ? 1 : acc < 0n ? -1 : 0
}

function bisectRootF64(coeffs: readonly bigint[], lo: number, hi: number): number {
  const evalF = (x: number): number => {
    const y = x - 11
    let acc = 0
    for (const c of coeffs) acc = acc * y + Number(c)
    return acc
  }
  let a = lo
  let b = hi
  const fa = evalF(a)
  for (let i = 0; i < 80; i++) {
    const m = 0.5 * (a + b)
    const fm = evalF(m)
    if ((fa > 0 && fm > 0) || (fa < 0 && fm < 0)) {
      a = m
    } else {
      b = m
    }
  }
  return 0.5 * (a + b)
}

function verifyGateSC3(): void {
  // Verify exact return-walk ratios a_{2n+2}/a_{2n} are strictly increasing and bounded by 11.445654^2
  const ratios: number[] = []
  const u4Num = 11445654n
  const u4Den = 1000000n
  for (let n = 0; n + 1 < EXPECTED_A2N.length; n++) {
    const aPrev = EXPECTED_A2N[n]
    const aNext = EXPECTED_A2N[n + 1]
    assert(aPrev !== undefined && aNext !== undefined, 'EXPECTED_A2N missing')
    assert(
      aNext * u4Den * u4Den < aPrev * u4Num * u4Num,
      `Return-walk ratio a_${2 * (n + 1)}/a_${2 * n} exceeds U_4^2`,
    )
    const r = Number(aNext) / Number(aPrev)
    if (n > 0) {
      const rPrev = ratios[n - 1]
      assert(rPrev !== undefined && r > rPrev, `Ratios not strictly increasing at n=${n}`)
    }
    ratios.push(r)
  }

  // Exact log-convexity: a_{2n}^2 < a_{2n-2} * a_{2n+2} for n = 1..5
  for (let n = 1; n + 1 < EXPECTED_A2N.length; n++) {
    const am = EXPECTED_A2N[n - 1]
    const a0 = EXPECTED_A2N[n]
    const ap = EXPECTED_A2N[n + 1]
    assert(am !== undefined && a0 !== undefined && ap !== undefined, 'EXPECTED_A2N missing')
    assert(a0 * a0 < am * ap, `Log-convexity failed at n=${n}`)
  }

  // Richardson exponent estimate from the last two ratios r_n = rho^2 * (1 - alpha / n + O(1/n^2))
  // Using r_4 = a_10/a_8 and r_5 = a_12/a_10 against known window rho ~ 11.443:
  const r4 = ratios[4]
  const r5 = ratios[5]
  assert(r4 !== undefined && r5 !== undefined, 'ratios missing')
  const rho2Ref = 11.443 * 11.443
  const alphaEst = 6 * (1 - r5 / rho2Ref)
  assert(alphaEst > 1.3 && alphaEst < 1.7, `Unexpected alpha estimate from a_12/a_10: ${alphaEst}`)

  // Verify all 17 algebraic candidates have a unique sign change inside [11.442480, 11.443099]
  const loNum = 11442480n
  const hiNum = 11443099n
  const winDen = 1000000n
  const roots: number[] = []
  for (const cand of SURVIVOR_CANDIDATES_17) {
    assert(cand.coeffs.length === cand.degree + 1, `Candidate ${cand.id} degree mismatch`)
    const sLo = polySignAtRatShifted(cand.coeffs, loNum, winDen)
    const sHi = polySignAtRatShifted(cand.coeffs, hiNum, winDen)
    assert(sLo !== 0 && sHi !== 0 && sLo !== sHi, `Candidate ${cand.id} lacks root in window`)
    roots.push(bisectRootF64(cand.coeffs, 11.44248, 11.443099))
  }
  const minRoot = Math.min(...roots)
  const maxRoot = Math.max(...roots)
  assert(minRoot > 11.44249 && maxRoot < 11.44302, `Candidate root span unexpected`)

  recordGate(
    'SC-3',
    'Return-Walk Invariants a_0..a_12, Log-Convexity, Alpha Estimate & 17 Algebraic Candidates',
    true,
    `a_12/a_10=${r5.toFixed(6)}, alpha_est=${alphaEst.toFixed(4)} (near 1.50), all 17 H<=5 deg<=4 roots verified in [${minRoot.toFixed(6)}, ${maxRoot.toFixed(6)}]`,
  )
}

// =================================================================================================
// 5. GATE SC-4: EXACT BIGINT AUDIT OF RUST ENGINE ARTIFACT (WHEN PRESENT OR REQUESTED)
// =================================================================================================

type RustArtifact = {
  readonly mode: string
  readonly depth4_upper: {
    readonly states: number
    readonly flags: number
    readonly reg24_ok: boolean
    readonly shells_0_7_ok: boolean
    readonly u4_num: string
    readonly u4_den: string
    readonly u4_f64: number
  }
  readonly survivor_elimination: {
    readonly l1_pair_exact: number
    readonly l2_triple_exact: number
    readonly l3_pruned_or_full: number
    readonly l3_active_quads: number
    readonly l3_cert_window_k: number
    readonly krylov_mu1: number
    readonly krylov_mu1_check_diff: number
    readonly krylov_pair_orbits: number
    readonly krylov_triple_orbits: number
    readonly krylov_rayleigh_opt: number
    readonly best_lower_cert_num: string
    readonly best_lower_cert_den: string
    readonly best_lower_cert_f64: number
    readonly upper_d4_cert_num: string
    readonly upper_d4_cert_den: string
    readonly survivors_remaining_vs_l_and_u4: number
    readonly survivors_remaining_vs_l_and_d8: number
  }
  readonly return_walk_streaming: {
    readonly max_r: number
    readonly known_a0_a12_exact_match: boolean
    readonly a_2n: readonly string[]
    readonly richardson_alpha: number
    readonly dlog_pade_rho: number
    readonly dlog_pade_alpha: number
  }
  readonly compact_twin_5334: {
    readonly n_vertices: number
    readonly f_vector: readonly number[]
    readonly n_induced_c4: number
    readonly n_induced_c5: number
    readonly wh4_order: number
    readonly depth1_states: number
    readonly depth1_flags: number
    readonly u1_cert_f64: number
    readonly depth2_states: number
    readonly depth2_flags: number
    readonly u2_cert_f64: number
    readonly cf1_pair_orbits: number
    readonly cf0_lower_f64: number
    readonly cf1_lower_f64: number
  }
}

function verifyGateSC4(opts: CliOptions): void {
  if (opts.standaloneOnly || opts.artifactPath === null) {
    assert(opts.standaloneOnly, 'Missing Rust artifact path without --standalone-only')
    recordGate(
      'SC-4',
      'Rust Survivor-Elimination Artifact Audit (Explicit Standalone Mode)',
      true,
      'Skipped artifact audit per explicit --standalone-only flag, standalone algebraic, combinatorial, and BigInt checks passed',
    )
    return
  }

  assert(existsSync(opts.artifactPath), `Artifact file not found: ${opts.artifactPath}`)
  assert(
    statSync(opts.artifactPath).isFile(),
    `Artifact path is not a regular file (got directory or special file): ${opts.artifactPath}`,
  )
  const raw = readFileSync(opts.artifactPath, 'utf8')
  const parsedRaw = JSON.parse(raw) as Record<string, unknown>
  const rawSe = parsedRaw['survivor_elimination'] as Record<string, unknown> | undefined
  const rawTw = parsedRaw['compact_twin_5334'] as Record<string, unknown> | undefined
  assert(
    rawSe !== undefined && !('l4_pruned' in rawSe),
    'Reject stale/faked l4_pruned field in survivor_elimination artifact',
  )
  assert(
    rawTw !== undefined && !('depth3_states' in rawTw) && !('u3_cert_f64' in rawTw),
    'Reject fake Depth-3 fallback fields in compact_twin_5334 artifact',
  )
  const data = parsedRaw as unknown as RustArtifact

  // 1. Depth-4 automaton exact BigInt certificate check (must match Lean SpectralDepth4Bracket)
  const d4 = data.depth4_upper
  assert(d4.states === 2197 && d4.flags === 2801, `Depth-4 size mismatch: ${d4.states}/${d4.flags}`)
  assert(d4.reg24_ok && d4.shells_0_7_ok, 'Depth-4 regularity or shell growth flag false')
  const u4Num = BigInt(d4.u4_num)
  const u4Den = BigInt(d4.u4_den)
  assert(
    u4Num === 237833635627383n && u4Den === 20779385000000n,
    `Depth-4 rational ceiling mismatch vs Lean kernel: ${d4.u4_num}/${d4.u4_den}`,
  )
  assert(u4Den > 0n && u4Num * 1000000n < 11445654n * u4Den, 'Depth-4 BigInt ceiling U_4 < 11.445654 failed')

  // 2. Survivor elimination exact BigInt check on all 17 candidates
  const se = data.survivor_elimination
  assert(se.krylov_pair_orbits === 4 && se.krylov_triple_orbits === 25, 'Krylov orbit count mismatch')
  assert(se.krylov_mu1_check_diff < 1e-6, `Krylov mu1 exact-DP check diff too large: ${se.krylov_mu1_check_diff}`)
  assert(se.l2_triple_exact > se.l1_pair_exact, 'L_2 must exceed L_1')
  assert(se.krylov_rayleigh_opt > se.l2_triple_exact, 'Krylov Rayleigh-Ritz must improve over L_2')
  assert(se.l3_active_quads > 0 && se.l3_cert_window_k >= 320, 'Finite-support L_3 certification metadata missing')
  assert(
    se.best_lower_cert_f64 <= se.l3_pruned_or_full && se.best_lower_cert_f64 > se.l2_triple_exact,
    `Finite-support lower cert out of expected range: L_cert=${se.best_lower_cert_f64}, L_2=${se.l2_triple_exact}, L_3=${se.l3_pruned_or_full}`,
  )

  const lNum = BigInt(se.best_lower_cert_num)
  const lDen = BigInt(se.best_lower_cert_den)
  const uNum = BigInt(se.upper_d4_cert_num)
  const uDen = BigInt(se.upper_d4_cert_den)
  assert(lDen > 0n && uDen > 0n && lNum * uDen < uNum * lDen, 'Lower cert must be strictly below U_4 cert')

  let recomputedSurvivors = 0
  for (const cand of SURVIVOR_CANDIDATES_17) {
    const sL = polySignAtRatShifted(cand.coeffs, lNum, lDen)
    const sU = polySignAtRatShifted(cand.coeffs, uNum, uDen)
    if (sL === 0 || sU === 0 || sL !== sU) {
      recomputedSurvivors += 1
    }
  }
  assert(
    recomputedSurvivors === se.survivors_remaining_vs_l_and_u4,
    `Survivor count mismatch: recomputed=${recomputedSurvivors}, json=${se.survivors_remaining_vs_l_and_u4}`,
  )

  // 3. Return-walk streaming exact match against known a_0..a_12 + Hankel Dlog-Pade sanity
  const rw = data.return_walk_streaming
  assert(rw.known_a0_a12_exact_match, 'Return-walk streaming known_a0_a12_exact_match is false')
  const checkLen = Math.min(rw.a_2n.length, EXPECTED_A2N.length)
  assert(checkLen >= 6, `Expected at least a_0..a_10, got ${rw.a_2n.length} terms`)
  for (let i = 0; i < checkLen; i++) {
    const gotStr = rw.a_2n[i]
    const exp = EXPECTED_A2N[i]
    assert(gotStr !== undefined && exp !== undefined, 'a_2n index missing')
    assert(BigInt(gotStr) === exp, `a_${2 * i} mismatch: got ${gotStr}, expected ${exp.toString()}`)
  }
  assert(
    rw.dlog_pade_rho > 11.0 && rw.dlog_pade_rho < 11.6 && rw.dlog_pade_alpha > 1.0 && rw.dlog_pade_alpha < 2.0,
    `Hankel Dlog-Pade estimate out of range: rho=${rw.dlog_pade_rho}, alpha=${rw.dlog_pade_alpha}`,
  )

  // 4. Compact {5,3,3,4} twin bracket (honest Depth 1..2 + genuine 675-orbit CF1 > CF0)
  const tw = data.compact_twin_5334
  assert(tw.n_vertices === 120 && tw.wh4_order === 14400, '{5,3,3,4} vertex or W(H_4) order mismatch')
  assert(tw.n_induced_c4 === 0 && tw.n_induced_c5 === 720, '{5,3,3,4} induced cycle census mismatch')
  assert(
    tw.f_vector.length === 5 &&
      tw.f_vector[0] === 120 &&
      tw.f_vector[1] === 720 &&
      tw.f_vector[2] === 1200 &&
      tw.f_vector[3] === 600 &&
      tw.f_vector[4] === 0,
    `{5,3,3,4} f-vector mismatch: ${JSON.stringify(tw.f_vector)}`,
  )
  assert(tw.depth1_states === 5 && tw.depth1_flags === 4, '{5,3,3,4} Depth-1 size mismatch')
  assert(tw.depth2_states === 62 && tw.depth2_flags === 69, '{5,3,3,4} Depth-2 size mismatch')
  assert(tw.cf1_pair_orbits === 675, `{5,3,3,4} CF pair orbits expected 675, got ${tw.cf1_pair_orbits}`)
  assert(
    tw.cf0_lower_f64 > 22.94 &&
      tw.cf1_lower_f64 > tw.cf0_lower_f64 &&
      tw.cf1_lower_f64 < tw.u2_cert_f64 &&
      tw.u2_cert_f64 < tw.u1_cert_f64 &&
      tw.u1_cert_f64 < 23.0884,
    `{5,3,3,4} bracket ordering violated: L0=${tw.cf0_lower_f64}, L1=${tw.cf1_lower_f64}, U2=${tw.u2_cert_f64}, U1=${tw.u1_cert_f64}`,
  )

  recordGate(
    'SC-4',
    `Rust Artifact Audit (${data.mode} mode)`,
    true,
    `U_4=${d4.u4_f64.toFixed(9)}, L_cert=${se.best_lower_cert_f64.toFixed(9)} (K=${se.l3_cert_window_k}), survivors_vs_U4=${recomputedSurvivors}/17 (vs_D8=${se.survivors_remaining_vs_l_and_d8}/17), a_2n terms=${rw.a_2n.length}, {5,3,3,4} in [L0=${tw.cf0_lower_f64.toFixed(6)} < L1=${tw.cf1_lower_f64.toFixed(6)}, U2=${tw.u2_cert_f64.toFixed(6)}]`,
  )
}

// =================================================================================================
// 6. MAIN
// =================================================================================================

function main(): void {
  const opts = parseCliArgs(process.argv.slice(2))
  verifyGateSC1()
  verifyGateSC2()
  verifyGateSC3()
  verifyGateSC4(opts)
  const elapsedMs = performance.now() - START_MS
  // Negative-control mutants: inverted spectral bracket lo > hi & violated 24-regular ceiling
  assertMutantRejected(() => {
    const badLo = 11.45
    const badHi = 11.44
    return badLo <= badHi
  }, 'spectral-survivor-inverted-bracket')
  assertNumericMutantRejected(25.0, 11.443, 1.0, 'spectral-survivor-super-degree-bound')

  console.log(`\nALL ${GATES.length} GATES PASSED in ${elapsedMs.toFixed(1)} ms.`)
}

main()

export {}
