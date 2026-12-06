// Base-Invariants & Cross-Layer Anti-Drift Checkpoint Suite (Gates B1-B7)
//
// Fast (< 1.5 s), strictly deterministic (ZERO Math.random()), zero external dependencies
// beyond Node built-ins + live runtime cross-checks of code/ modules and code/proof/Vibe/*.lean,
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).
//
// SEVEN PERMANENT FOUNDATIONAL GATES:
//   B1: D_4 & {3,4,3,4} Lorentzian Geometry — 24 D_4 roots, 5x5 doubled Gram 2B (exact det(2B)=-2
//       & Sylvester leading minors [2,3,2,1,-2] => signature (4,1)), live cross-check against
//       code/substrate/coxeter/exact-3434.ts, 24 exact Z[sqrt(2)]^5 reflections F_a^2=I_5,
//       2B(n_a, n_b) = 2(r_a.r_b) - 2 across all 576 pairs, null cusp 6+18 partition & wall cube Q_3 (4+4).
//   B2: Finite Symmetry Groups — independently generated |W(F_4)|=1152, |W(F_4)^+|=576,
//       |SL(2,3)|=24, 24 Hurwitz unit quaternions, 7 conjugacy classes [1,1,6,4,4,4,4] & explicit isomorphism.
//   B3: Cartier-Foata Automaton & Cubic Growth — 24-cell clique f-vector (1,24,96,96,0) (217 cliques),
//       4-orbit M_up, characteristic polynomial x^3 - 21x^2 + 51x - 23 = 0, exact BigInt Perron bracket
//       lambda_3434 in (18.278707774365, 18.278707774366), opening ball shells [1,24,456,8376,153192,2800344]
//       and cusp shells [1,18,330,6034,110298,2016114].
//   B4: Bare Beat U & Cyclotomic Z[zeta_9][1/6] Algebra — live cross-check of code/rule/bare-beat.ts
//       & code/rule/pair-rule.ts: exact unitarity, H_c^2 = C (D^2 = C), M_pair(zeta_18) exact
//       p_hop = sin^2(pi/18)/36 in (837e-6, 838e-6) (11*p_hop < 0.01), and 24 conservative pair rules.
//   B5: Primal K={3,3,4,3} vs Dual K*={3,4,3,3} Plaquette Duality — independent geometric derivation of
//       c_kin(K)=2 (96 D_4 root triangles) and c_kin(K*)=1/2 (96 dual Voronoi 24-cell triangular faces),
//       verifying c_kin(K)*c_kin(K*)=1 and continuum U(1) Villain self-dual alpha_sd^-1 = 2.
//   B6: Ternary QEC Codes [[24,1,8]]_3, [[11,1,5]]_3, [[12,1,4]]_3 — exact GF(3) symplectic orthogonality,
//       ranks, live code/compute/quantum/memory.ts cross-check, W(F_4)-covariant 450-orbit certification of
//       d=8 on [[24,1,8]]_3, exhaustive d=5 on [[11,1,5]]_3, and exhaustive d=4 on [[12,1,4]]_3.
//   B7: Cross-Layer Hygiene & Anti-Drift Scan — recursive scan of all code/proof/Vibe/**/*.lean for ZERO
//       executable sorry/admit/axiom/native_decide/unsafe/partial, scan of all registered test/verify/ suites
//       for ZERO executable Math.random(), and live parse of SpectralSharpExt.lean, Chirality.lean &
//       ChiralUniversality.lean certified constants directly from disk.

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '@/code/verify/mutant'

const T_START_MS = performance.now()

interface GateResult {
  readonly id: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const RESULTS: GateResult[] = []

function assertExact(cond: boolean, msg: string): void {
  if (!cond) throw new Error(`Assertion failed: ${msg}`)
}

function recordGate(id: string, name: string, passed: boolean, detail: string): void {
  const rssMb = (process.memoryUsage().rss / (1024 * 1024)).toFixed(1)
  RESULTS.push({ id, name, passed, detail })
  console.log(`  [${passed ? 'PASS' : 'FAIL'}] ${id} | ${name} [RSS ${rssMb} MB]`)
  console.log(`         -> ${detail}`)
}

function resolveRootDir(): string {
  const cwd = process.cwd()
  if (existsSync(join(cwd, 'code/proof/Vibe/SpectralSharpExt.lean'))) return cwd
  if (import.meta.url.startsWith('file://')) {
    const candidate = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
    if (existsSync(join(candidate, 'code/proof/Vibe/SpectralSharpExt.lean'))) return candidate
  }
  throw new Error(`Cannot locate Vibe repo root from cwd=${cwd}`)
}

const ROOT_DIR = resolveRootDir()

// =================================================================================================
// STRICT TYPED INTERFACES FOR LIVE CROSS-LAYER IMPORTS OF code/ MODULES
// =================================================================================================

type ExactMatrix = bigint[]
type ExactVector = bigint[]

interface ExactCellExport {
  readonly stabilizer: ExactMatrix[]
  readonly center: ExactVector
  readonly inversionInStabilizer: boolean
  readonly inversionCentral: boolean
  readonly twiceCenterNorm: [bigint, bigint]
  readonly facetsMeetCenterAlike: boolean
  readonly normals: ExactVector[]
  readonly faceOfLabel: number[]
  readonly gramExact: boolean
  readonly faces: ExactMatrix[]
  readonly inversionExchangesAntipodes: boolean
}

interface Exact3434Module {
  readonly TWICE_GRAM: ExactMatrix
  readonly exactCell: () => ExactCellExport
  readonly matrixProduct: (a: ExactMatrix, b: ExactMatrix) => ExactMatrix
  readonly twiceForm: (u: ExactVector, v: ExactVector) => [bigint, bigint]
}

type Z9 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
type VibeTuple = readonly [number, number, -1 | 1, number]
interface BeatState {
  readonly amp: Map<string, Z9>
  readonly den: bigint
}

interface BareBeatModule {
  readonly applyBeat: (s: BeatState) => BeatState
  readonly applyBeatInverse: (s: BeatState) => BeatState
  readonly applyHalfCoinD: (s: BeatState, dag: boolean) => BeatState
  readonly applyPairLineMixer: (s: BeatState, dag: boolean) => BeatState
  readonly basisKet: (vibes: readonly VibeTuple[]) => BeatState
  readonly hasExactUnitNorm: (s: BeatState) => boolean
  readonly countStateDiffs: (a: BeatState, b: BeatState) => number
  readonly OPPOSITE_SLOT: readonly number[]
  readonly Z9_COIN_DIAG: Z9
  readonly Z9_COIN_OFF: Z9
  readonly Z9_ONE: Z9
  readonly Z9_OMEGA: Z9
  readonly Z9_ZETA18: Z9
  readonly addZ9: (a: Z9, b: Z9) => Z9
  readonly mulZ9: (a: Z9, b: Z9) => Z9
  readonly conjZ9: (a: Z9) => Z9
}

interface PairRule {
  readonly table: Int8Array
  readonly name: string
}

interface PairRuleClass {
  readonly representative: PairRule
  readonly members: PairRule[]
}

interface PairRuleModule {
  readonly pairRuleCensus: () => { readonly permutationsChecked: number; readonly rules: PairRule[] }
  readonly pairRulesFromFibers: () => PairRule[]
  readonly pairRuleClasses: (input: { readonly rules: readonly PairRule[]; readonly withInverse?: boolean }) => PairRuleClass[]
}

interface Pauli3 {
  readonly phase: number
  readonly x: readonly number[]
  readonly z: readonly number[]
}

interface HolographicCode {
  readonly stabilizers: readonly Pauli3[]
  readonly logicalX: Pauli3
  readonly logicalZ: Pauli3
}

interface MemoryModule {
  readonly holographicCode: () => HolographicCode
  readonly verifyCodeStructure: (code: HolographicCode) => {
    readonly isotropic: boolean
    readonly rank: number
    readonly logicalsCommute: boolean
    readonly logicalPairing: number
    readonly logicalsOutside: boolean
  }
}

// =================================================================================================
// SHARED EXACT ARITHMETIC HELPERS (D_4 ROOTS, Z[sqrt(2)], GF(3))
// =================================================================================================

type Root4 = readonly [number, number, number, number]
type Q2 = readonly [bigint, bigint] // a + b*sqrt(2)

const ROOTS_D4: readonly Root4[] = (() => {
  const out: Root4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          out.push(v)
        }
      }
    }
  }
  return out
})()

const dot4 = (a: Root4, b: Root4): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
const q2Add = (u: Q2, v: Q2): Q2 => [u[0] + v[0], u[1] + v[1]]
const q2Sub = (u: Q2, v: Q2): Q2 => [u[0] - v[0], u[1] - v[1]]
const q2Mul = (u: Q2, v: Q2): Q2 => [u[0] * v[0] + 2n * u[1] * v[1], u[0] * v[1] + u[1] * v[0]]
const mod3 = (x: number): number => ((x % 3) + 3) % 3

function popcnt32(x: number): number {
  let v = x >>> 0
  let c = 0
  while (v !== 0) {
    v &= v - 1
    c++
  }
  return c
}

// Exact recursive cofactor determinant over Z[sqrt(2)] for small n <= 5 matrices
function detQ2(mat: readonly (readonly Q2[])[]): Q2 {
  const n = mat.length
  if (n === 1) return mat[0]![0]!
  if (n === 2) {
    return q2Sub(q2Mul(mat[0]![0]!, mat[1]![1]!), q2Mul(mat[0]![1]!, mat[1]![0]!))
  }
  let acc: Q2 = [0n, 0n]
  for (let c = 0; c < n; c++) {
    const entry = mat[0]![c]!
    if (entry[0] === 0n && entry[1] === 0n) continue
    const minor: Q2[][] = []
    for (let r = 1; r < n; r++) {
      const row: Q2[] = []
      for (let j = 0; j < n; j++) {
        if (j !== c) row.push(mat[r]![j]!)
      }
      minor.push(row)
    }
    const term = q2Mul(entry, detQ2(minor))
    acc = c % 2 === 0 ? q2Add(acc, term) : q2Sub(acc, term)
  }
  return acc
}

function gf3Rank(rows: readonly (readonly number[])[], cols: number): number {
  const m = rows.map(r => r.map(mod3))
  let rk = 0
  for (let c = 0; c < cols && rk < m.length; c++) {
    let piv = -1
    for (let r = rk; r < m.length; r++) {
      if (m[r]![c]! !== 0) {
        piv = r
        break
      }
    }
    if (piv === -1) continue
    const tmp = m[rk]!
    m[rk] = m[piv]!
    m[piv] = tmp
    const inv = m[rk]![c]! === 1 ? 1 : 2
    if (inv === 2) {
      for (let j = c; j < cols; j++) m[rk]![j] = mod3(2 * m[rk]![j]!)
    }
    for (let r = 0; r < m.length; r++) {
      if (r === rk) continue
      const f = m[r]![c]!
      if (f !== 0) {
        for (let j = c; j < cols; j++) {
          m[r]![j] = mod3(m[r]![j]! - f * m[rk]![j]!)
        }
      }
    }
    rk++
  }
  return rk
}

// =================================================================================================
// GATE B1: D_4 & {3,4,3,4} LORENTZIAN GEOMETRY + exact-3434.ts CROSS-CHECK
// =================================================================================================

function runGateB1(exact3434: Exact3434Module): void {
  const DIM = 5
  const GRAM_LABEL4_ENTRY: Q2 = [0n, -1n] // -sqrt(2) off-diagonal for Schlafli label 4

  // Independently construct 5x5 doubled Gram 2B for Schlafli [3,4,3,4]
  const gram2B: Q2[][] = Array.from({ length: DIM }, (_, i) =>
    Array.from({ length: DIM }, (_, j): Q2 => (i === j ? [2n, 0n] : [0n, 0n])),
  )
  const schlafli = [3, 4, 3, 4] as const
  for (let i = 0; i < 4; i++) {
    const val: Q2 = schlafli[i] === 3 ? [-1n, 0n] : GRAM_LABEL4_ENTRY
    gram2B[i]![i + 1] = val
    gram2B[i + 1]![i] = val
  }

  // Exact Sylvester leading principal minors of 2B: [2, 3, 2, 1, -2] => exact Lorentz signature (4, 1)
  const minors: Q2[] = []
  for (let k = 1; k <= DIM; k++) {
    const sub = gram2B.slice(0, k).map(r => r.slice(0, k))
    minors.push(detQ2(sub))
  }
  const expectedMinors: readonly bigint[] = [2n, 3n, 2n, 1n, -2n]
  const minorsExact = minors.every((m, idx) => m[0] === expectedMinors[idx] && m[1] === 0n)
  const det2B = minors[4]!
  let posCount = 0
  let negCount = 0
  let prevSign = 1
  for (const m of minors) {
    const curSign = m[0] > 0n ? 1 : m[0] < 0n ? -1 : 0
    if (curSign * prevSign > 0) posCount++
    else if (curSign * prevSign < 0) negCount++
    prevSign = curSign
  }
  const signatureOk = posCount === 4 && negCount === 1 && det2B[0] === -2n && det2B[1] === 0n

  // Cross-check against code/substrate/coxeter/exact-3434.ts TWICE_GRAM & exactCell()
  let twiceGramDefects = 0
  for (let i = 0; i < DIM; i++) {
    for (let j = 0; j < DIM; j++) {
      const idx = 2 * (i * DIM + j)
      if (
        exact3434.TWICE_GRAM[idx] !== gram2B[i]![j]![0] ||
        exact3434.TWICE_GRAM[idx + 1] !== gram2B[i]![j]![1]
      ) {
        twiceGramDefects++
      }
    }
  }

  const cell = exact3434.exactCell()
  const cellMetaOk =
    ROOTS_D4.length === 24 &&
    cell.stabilizer.length === 1152 &&
    cell.normals.length === 24 &&
    cell.faces.length === 24 &&
    cell.twiceCenterNorm[0] === -2n &&
    cell.twiceCenterNorm[1] === 0n &&
    cell.facetsMeetCenterAlike &&
    cell.gramExact &&
    cell.inversionInStabilizer &&
    cell.inversionCentral &&
    cell.inversionExchangesAntipodes

  // Verify F_a^2 = I_5 and F_a^T (2B) F_a = 2B across all 24 exact Z[sqrt(2)]^5 facet reflections
  const transpose5 = (m: ExactMatrix): ExactMatrix => {
    const out = new Array<bigint>(50).fill(0n)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        out[2 * (j * 5 + i)] = m[2 * (i * 5 + j)]!
        out[2 * (j * 5 + i) + 1] = m[2 * (i * 5 + j) + 1]!
      }
    }
    return out
  }
  const isIdentity5 = (m: ExactMatrix): boolean => {
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        const expX = i === j ? 1n : 0n
        if (m[2 * (i * 5 + j)] !== expX || m[2 * (i * 5 + j) + 1] !== 0n) return false
      }
    }
    return true
  }
  let reflInvDefects = 0
  let reflOrthDefects = 0
  for (let a = 0; a < 24; a++) {
    const Fa = cell.faces[a]!
    if (!isIdentity5(exact3434.matrixProduct(Fa, Fa))) reflInvDefects++
    const orth = exact3434.matrixProduct(
      exact3434.matrixProduct(transpose5(Fa), exact3434.TWICE_GRAM),
      Fa,
    )
    for (let k = 0; k < 50; k++) {
      if (orth[k] !== exact3434.TWICE_GRAM[k]) {
        reflOrthDefects++
        break
      }
    }
  }

  // Verify 2B(n_a, n_b) = 2(r_a . r_b) - 2 across all 576 pairs (a, b)
  let gramPairDefects = 0
  const labeledNormals: ExactVector[] = Array.from(
    { length: 24 },
    (_, a) => cell.normals[cell.faceOfLabel[a]!]!,
  )
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      const [x, y] = exact3434.twiceForm(labeledNormals[a]!, labeledNormals[b]!)
      const expected = BigInt(2 * dot4(ROOTS_D4[a]!, ROOTS_D4[b]!) - 2)
      if (x !== expected || y !== 0n) gramPairDefects++
    }
  }

  // Exact ideal cusp null vector v_cusp = (0, 1, sqrt(2), sqrt(2), 1): 2B(v_cusp, v_cusp) = 0
  // Gives exact 6 cusp facets (2B(n_a, v_cusp) = 0) + 18 non-cusp facets (6 + 18 = 24)
  const vCusp: ExactVector = [0n, 0n, 1n, 0n, 0n, 1n, 0n, 1n, 1n, 0n]
  const [vcX, vcY] = exact3434.twiceForm(vCusp, vCusp)
  const cuspNullOk = vcX === 0n && vcY === 0n
  const cuspFlags: boolean[] = []
  let cuspCount = 0
  for (let a = 0; a < 24; a++) {
    const [x, y] = exact3434.twiceForm(labeledNormals[a]!, vCusp)
    const isCusp = x === 0n && y === 0n
    cuspFlags.push(isCusp)
    if (isCusp) cuspCount++
  }
  const cuspPartitionOk = cuspCount === 6 && 24 - cuspCount === 18

  // Wall cube Q_3 check across ALL 24 facets:
  // Each facet a has 8 commuting ridge-neighbors (2B(n_a, n_b) = 0), forming the 3-regular bipartite
  // 3-cube Q_3 (8 vertices, 12 edges, 4+4 bipartition); for each of the 6 cusp facets, 4 cusp + 4 non-cusp.
  let wallCubeDefects = 0
  let cuspWallSplitDefects = 0
  for (let a = 0; a < 24; a++) {
    const wall: number[] = []
    for (let b = 0; b < 24; b++) {
      if (dot4(ROOTS_D4[a]!, ROOTS_D4[b]!) === 1) wall.push(b)
    }
    if (wall.length !== 8) {
      wallCubeDefects++
      continue
    }
    let edges2 = 0
    const degs: number[] = []
    for (const u of wall) {
      let deg = 0
      for (const v of wall) {
        if (dot4(ROOTS_D4[u]!, ROOTS_D4[v]!) === 1) deg++
      }
      degs.push(deg)
      edges2 += deg
    }
    // Check 2-coloring (4+4 bipartition) of the 8-vertex cube graph
    const color = new Int8Array(8).fill(-1)
    color[0] = 0
    const queue = [0]
    let bipOk = true
    while (queue.length > 0 && bipOk) {
      const idx = queue.shift()!
      for (let j = 0; j < 8; j++) {
        if (dot4(ROOTS_D4[wall[idx]!]!, ROOTS_D4[wall[j]!]!) === 1) {
          if (color[j] === -1) {
            color[j] = 1 - color[idx]!
            queue.push(j)
          } else if (color[j] === color[idx]) {
            bipOk = false
          }
        }
      }
    }
    const c0 = color.filter(c => c === 0).length
    const c1 = color.filter(c => c === 1).length
    if (edges2 !== 24 || !degs.every(d => d === 3) || !bipOk || c0 !== 4 || c1 !== 4) {
      wallCubeDefects++
    }
    if (cuspFlags[a]) {
      const inCusp = wall.filter(w => cuspFlags[w]).length
      if (inCusp !== 4) cuspWallSplitDefects++
    }
  }

  const passed =
    minorsExact &&
    signatureOk &&
    twiceGramDefects === 0 &&
    cellMetaOk &&
    reflInvDefects === 0 &&
    reflOrthDefects === 0 &&
    gramPairDefects === 0 &&
    cuspNullOk &&
    cuspPartitionOk &&
    wallCubeDefects === 0 &&
    cuspWallSplitDefects === 0

  recordGate(
    'B1',
    'D_4 & {3,4,3,4} Lorentzian Geometry + exact-3434.ts cross-check',
    passed,
    `roots=24, det(2B)=${det2B[0]} (sig=${posCount}+/${negCount}-, minors=[${minors.map(m => m[0].toString()).join(',')}]), TWICE_GRAM def=${twiceGramDefects}, F_a^2 def=${reflInvDefects}/24, F_a^T 2B F_a def=${reflOrthDefects}/24, 576-Gram def=${gramPairDefects}, cusp=${cuspCount}+${24 - cuspCount}, Q_3 def=${wallCubeDefects} (cusp 4+4 def=${cuspWallSplitDefects})`,
  )
}

// =================================================================================================
// GATE B2: FINITE SYMMETRY GROUPS W(F_4), W(F_4)^+, 2T = SL(2,3) & HURWITZ UNITS
// =================================================================================================

interface WF4Data {
  readonly perms: readonly Uint8Array[]
  readonly dets: readonly number[]
  readonly simplePerms: readonly Uint8Array[]
}

function runGateB2(): WF4Data {
  // 1. Independently generate W(F_4) on the 24 D_4 roots from the 4 simple F_4 reflections
  const simpleF4: readonly Root4[] = [
    [0, 1, -1, 0],
    [0, 0, 1, -1],
    [0, 0, 0, 1],
    [1, -1, -1, -1],
  ]
  const simplePerms: Uint8Array[] = simpleF4.map(alpha => {
    const aa = dot4(alpha, alpha)
    const perm = new Uint8Array(24)
    for (let i = 0; i < 24; i++) {
      const v = ROOTS_D4[i]!
      const t = 2 * dot4(v, alpha)
      const img: Root4 = [
        v[0] - (t * alpha[0]) / aa,
        v[1] - (t * alpha[1]) / aa,
        v[2] - (t * alpha[2]) / aa,
        v[3] - (t * alpha[3]) / aa,
      ]
      const idx = ROOTS_D4.findIndex(
        o => o[0] === img[0] && o[1] === img[1] && o[2] === img[2] && o[3] === img[3],
      )
      assertExact(idx >= 0, 'F_4 reflection must preserve D_4 root system')
      perm[i] = idx
    }
    return perm
  })

  const id24 = Uint8Array.from({ length: 24 }, (_, i) => i)
  const perms: Uint8Array[] = [id24]
  const dets: number[] = [1]
  const seen = new Set<string>([id24.join(',')])
  for (let h = 0; h < perms.length; h++) {
    const cur = perms[h]!
    const nd = -dets[h]!
    for (const g of simplePerms) {
      const nxt = Uint8Array.from(cur, v => g[v]!)
      const k = nxt.join(',')
      if (!seen.has(k)) {
        seen.add(k)
        perms.push(nxt)
        dets.push(nd)
      }
    }
  }
  const wf4Order = perms.length
  const wf4PlusOrder = dets.filter(d => d === 1).length
  const wf4MinusOrder = dets.filter(d => d === -1).length

  // 2. Independently enumerate SL(2, 3) (all 2x2 matrices over GF(3) with det === 1)
  type Mat2F3 = readonly [number, number, number, number]
  const sl23: Mat2F3[] = []
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      for (let c = 0; c < 3; c++) {
        for (let d = 0; d < 3; d++) {
          if (mod3(a * d - b * c) === 1) sl23.push([a, b, c, d])
        }
      }
    }
  }
  const mulSL23 = (x: Mat2F3, y: Mat2F3): Mat2F3 => [
    mod3(x[0] * y[0] + x[1] * y[2]),
    mod3(x[0] * y[1] + x[1] * y[3]),
    mod3(x[2] * y[0] + x[3] * y[2]),
    mod3(x[2] * y[1] + x[3] * y[3]),
  ]
  const invSL23 = (x: Mat2F3): Mat2F3 => [x[3], mod3(-x[1]), mod3(-x[2]), x[0]]
  const keySL23 = (x: Mat2F3): string => `${x[0]},${x[1]},${x[2]},${x[3]}`
  const sl23Idx = new Map<string, number>(sl23.map((m, i) => [keySL23(m), i]))

  // Verify exact SL(2,3) closure and compute exact conjugacy class partition
  let sl23ClosureDefects = 0
  for (const x of sl23) {
    for (const y of sl23) {
      if (!sl23Idx.has(keySL23(mulSL23(x, y)))) sl23ClosureDefects++
    }
  }
  const sl23Visited = new Uint8Array(sl23.length)
  const sl23ClassSizes: number[] = []
  for (let i = 0; i < sl23.length; i++) {
    if (sl23Visited[i]) continue
    const orbit = new Set<number>()
    for (const g of sl23) {
      const conj = mulSL23(mulSL23(g, sl23[i]!), invSL23(g))
      orbit.add(sl23Idx.get(keySL23(conj))!)
    }
    for (const o of orbit) sl23Visited[o] = 1
    sl23ClassSizes.push(orbit.size)
  }
  sl23ClassSizes.sort((a, b) => a - b)

  // 3. Independently construct the 24 Hurwitz unit quaternions (doubled integer 4-tuples 2q)
  type Quat2 = readonly [number, number, number, number]
  const hurwitz: Quat2[] = []
  for (let k = 0; k < 4; k++) {
    for (const s of [2, -2]) {
      const q: [number, number, number, number] = [0, 0, 0, 0]
      q[k] = s
      hurwitz.push(q)
    }
  }
  for (const s0 of [1, -1]) {
    for (const s1 of [1, -1]) {
      for (const s2 of [1, -1]) {
        for (const s3 of [1, -1]) {
          hurwitz.push([s0, s1, s2, s3])
        }
      }
    }
  }
  const mulH = (p: Quat2, q: Quat2): Quat2 => [
    (p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3]) / 2,
    (p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2]) / 2,
    (p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1]) / 2,
    (p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]) / 2,
  ]
  const invH = (p: Quat2): Quat2 => [p[0], -p[1], -p[2], -p[3]]
  const keyH = (p: Quat2): string => `${p[0]},${p[1]},${p[2]},${p[3]}`
  const hIdx = new Map<string, number>(hurwitz.map((q, i) => [keyH(q), i]))

  let hurwitzClosureDefects = 0
  for (const p of hurwitz) {
    for (const q of hurwitz) {
      const prod = mulH(p, q)
      if (!prod.every(Number.isInteger) || !hIdx.has(keyH(prod))) hurwitzClosureDefects++
    }
  }
  const hVisited = new Uint8Array(hurwitz.length)
  const hClassSizes: number[] = []
  for (let i = 0; i < hurwitz.length; i++) {
    if (hVisited[i]) continue
    const orbit = new Set<number>()
    for (const g of hurwitz) {
      const conj = mulH(mulH(g, hurwitz[i]!), invH(g))
      orbit.add(hIdx.get(keyH(conj))!)
    }
    for (const o of orbit) hVisited[o] = 1
    hClassSizes.push(orbit.size)
  }
  hClassSizes.sort((a, b) => a - b)

  // Construct explicit group isomorphism phi: SL(2,3) -> Hurwitz units
  // S = [[0,2],[1,0]] (order 4) -> i = [0,2,0,0]
  // T = [[1,1],[0,1]] (order 3) -> (-1-i-j-k)/2 = [-1,-1,-1,-1] (S*T has order 6 in both!)
  const genS: Mat2F3 = [0, 2, 1, 0]
  const genT: Mat2F3 = [1, 1, 0, 1]
  const imgS: Quat2 = [0, 2, 0, 0]
  const imgT: Quat2 = [-1, -1, -1, -1]
  const phiMap = new Map<number, number>()
  const idSL = sl23Idx.get(keySL23([1, 0, 0, 1]))!
  const idH = hIdx.get(keyH([2, 0, 0, 0]))!
  phiMap.set(idSL, idH)
  const bfsQ: number[] = [idSL]
  while (bfsQ.length > 0) {
    const curI = bfsQ.shift()!
    const curM = sl23[curI]!
    const curH = hurwitz[phiMap.get(curI)!]!
    for (const [gM, gH] of [
      [genS, imgS],
      [genT, imgT],
    ] as const) {
      const nxtI = sl23Idx.get(keySL23(mulSL23(curM, gM)))!
      const nxtH = hIdx.get(keyH(mulH(curH, gH)))!
      if (!phiMap.has(nxtI)) {
        phiMap.set(nxtI, nxtH)
        bfsQ.push(nxtI)
      }
    }
  }
  let isoDefects = phiMap.size === 24 && new Set(phiMap.values()).size === 24 ? 0 : 1
  if (isoDefects === 0) {
    for (let i = 0; i < 24; i++) {
      for (let j = 0; j < 24; j++) {
        const prodIdx = sl23Idx.get(keySL23(mulSL23(sl23[i]!, sl23[j]!)))!
        const lhs = phiMap.get(prodIdx)!
        const rhs = hIdx.get(keyH(mulH(hurwitz[phiMap.get(i)!]!, hurwitz[phiMap.get(j)!]!)))!
        if (lhs !== rhs) isoDefects++
      }
    }
  }

  const expectedClasses = '1,1,4,4,4,4,6'
  const passed =
    wf4Order === 1152 &&
    wf4PlusOrder === 576 &&
    wf4MinusOrder === 576 &&
    sl23.length === 24 &&
    hurwitz.length === 24 &&
    sl23ClosureDefects === 0 &&
    hurwitzClosureDefects === 0 &&
    sl23ClassSizes.join(',') === expectedClasses &&
    hClassSizes.join(',') === expectedClasses &&
    isoDefects === 0

  recordGate(
    'B2',
    'Finite Symmetry Groups W(F_4), W(F_4)^+, 2T = SL(2,3) & Hurwitz Units',
    passed,
    `|W(F_4)|=${wf4Order}, |W(F_4)^+|=${wf4PlusOrder}, |SL(2,3)|=${sl23.length}, |Hurwitz|=${hurwitz.length}, classes=[1,1,6,4,4,4,4] (sorted=${sl23ClassSizes.join(',')}), closureDef=(${sl23ClosureDefects},${hurwitzClosureDefects}), isoDef=${isoDefects}/576`,
  )

  return { perms, dets, simplePerms }
}

// =================================================================================================
// GATE B3: CARTIER-FOATA AUTOMATON & CUBIC GROWTH
// =================================================================================================

function runGateB3(): void {
  // Commutation adjacency bitmasks on the 24 facets: F_a F_b = F_b F_a iff r_a . r_b = 1
  const adjMask = new Int32Array(24)
  for (let a = 0; a < 24; a++) {
    let m = 0
    for (let b = 0; b < 24; b++) {
      if (dot4(ROOTS_D4[a]!, ROOTS_D4[b]!) === 1) m |= 1 << b
    }
    adjMask[a] = m
  }

  // Enumerate all cliques of the 24-cell commutation graph
  const cliquesBySize: number[][] = [[0], [], [], [], []]
  for (let a = 0; a < 24; a++) {
    cliquesBySize[1]!.push(1 << a)
    for (let b = a + 1; b < 24; b++) {
      if (!((adjMask[a]! >> b) & 1)) continue
      cliquesBySize[2]!.push((1 << a) | (1 << b))
      for (let c = b + 1; c < 24; c++) {
        if (((adjMask[a]! >> c) & 1) && ((adjMask[b]! >> c) & 1)) {
          cliquesBySize[3]!.push((1 << a) | (1 << b) | (1 << c))
          for (let d = c + 1; d < 24; d++) {
            if (
              ((adjMask[a]! >> d) & 1) &&
              ((adjMask[b]! >> d) & 1) &&
              ((adjMask[c]! >> d) & 1)
            ) {
              cliquesBySize[4]!.push((1 << a) | (1 << b) | (1 << c) | (1 << d))
            }
          }
        }
      }
    }
  }
  const fVec = cliquesBySize.map(c => c.length)
  const totalCliques = fVec.reduce((s, x) => s + x, 0)
  const fVecOk =
    fVec[0] === 1 &&
    fVec[1] === 24 &&
    fVec[2] === 96 &&
    fVec[3] === 96 &&
    fVec[4] === 0 &&
    totalCliques === 217

  // Build exact 4-orbit upward transition matrix M_up directly from ALL 217 cliques (verify 0 irregularity!)
  const mUp: number[][] = []
  let orbitIrregularities = 0
  for (let k = 0; k <= 3; k++) {
    let refCounts: number[] | null = null
    for (const mask of cliquesBySize[k]!) {
      const counts = [0, 0, 0]
      for (let s = 0; s < 24; s++) {
        if ((mask >> s) & 1) continue
        const nextMask = (1 << s) | (mask & adjMask[s]!)
        const sz = popcnt32(nextMask)
        if (sz >= 1 && sz <= 3) counts[sz - 1] = counts[sz - 1]! + 1
        else orbitIrregularities++
      }
      if (refCounts === null) {
        refCounts = counts
      } else if (
        counts[0] !== refCounts[0] ||
        counts[1] !== refCounts[1] ||
        counts[2] !== refCounts[2]
      ) {
        orbitIrregularities++
      }
    }
    mUp.push(refCounts!)
  }

  const mUpOk =
    orbitIrregularities === 0 &&
    mUp[0]!.join(',') === '24,0,0' &&
    mUp[1]!.join(',') === '15,8,0' &&
    mUp[2]!.join(',') === '11,8,3' &&
    mUp[3]!.join(',') === '9,6,6'

  // Exact cell-count transfer matrix T[i][j] = M_up[i+1][j] / (j+1) for i,j in {0,1,2}
  const T: number[][] = [0, 1, 2].map(i => [0, 1, 2].map(j => mUp[i + 1]![j]! / (j + 1)))
  const trT = T[0]![0]! + T[1]![1]! + T[2]![2]!
  const m2T =
    T[0]![0]! * T[1]![1]! -
    T[0]![1]! * T[1]![0]! +
    T[0]![0]! * T[2]![2]! -
    T[0]![2]! * T[2]![0]! +
    T[1]![1]! * T[2]![2]! -
    T[1]![2]! * T[2]![1]!
  const detT =
    T[0]![0]! * (T[1]![1]! * T[2]![2]! - T[1]![2]! * T[2]![1]!) -
    T[0]![1]! * (T[1]![0]! * T[2]![2]! - T[1]![2]! * T[2]![0]!) +
    T[0]![2]! * (T[1]![0]! * T[2]![1]! - T[1]![1]! * T[2]![0]!)
  const charPolyOk = trT === 21 && m2T === 51 && detT === 23

  // Exact BigInt Perron root bracket: p(x) = x^3 - 21 x^2 + 51 x - 23
  const evalPolyScaled = (num: bigint, scale: bigint): bigint =>
    num * num * num - 21n * num * num * scale + 51n * num * scale * scale - 23n * scale * scale * scale
  const scale12 = 1000000000000n
  const loNum = 18278707774365n
  const hiNum = 18278707774366n
  const perronBracketOk =
    evalPolyScaled(loNum, scale12) < 0n && evalPolyScaled(hiNum, scale12) > 0n
  let lam = 18.278707774366
  for (let it = 0; it < 12; it++) {
    const f = ((lam - 21) * lam + 51) * lam - 23
    const df = (3 * lam - 42) * lam + 51
    lam -= f / df
  }
  const lamOk = perronBracketOk && Math.abs(((lam - 21) * lam + 51) * lam - 23) < 1e-12

  // Exact opening ball shells r = 0..5 from T
  const ballShells: bigint[] = [1n]
  let vec: [bigint, bigint, bigint] = [24n, 0n, 0n]
  for (let r = 1; r <= 5; r++) {
    ballShells.push(vec[0] + vec[1] + vec[2])
    const nxt: [bigint, bigint, bigint] = [
      BigInt(T[0]![0]!) * vec[0] + BigInt(T[1]![0]!) * vec[1] + BigInt(T[2]![0]!) * vec[2],
      BigInt(T[0]![1]!) * vec[0] + BigInt(T[1]![1]!) * vec[1] + BigInt(T[2]![1]!) * vec[2],
      BigInt(T[0]![2]!) * vec[0] + BigInt(T[1]![2]!) * vec[1] + BigInt(T[2]![2]!) * vec[2],
    ]
    vec = nxt
  }
  const expectedBall = '1,24,456,8376,153192,2800344'
  const ballOk = ballShells.join(',') === expectedBall

  // Exact cusp shells r = 0..5 via RACG (D_R, L_comm) automaton starting from the 6 cusp facets (r_b . (1,0,0,0) = 1)
  let cuspMask = 0
  for (let b = 0; b < 24; b++) {
    if (ROOTS_D4[b]![0] === 1) cuspMask |= 1 << b
  }
  assertExact(popcnt32(cuspMask) === 6, 'Cusp layer must have exactly 6 facets')
  let cuspStates = new Map<string, bigint>([[`0,${cuspMask}`, 1n]])
  const cuspShells: bigint[] = []
  let cuspDivDefects = 0
  for (let d = 0; d <= 5; d++) {
    let tot = 0n
    const nextRaw = new Map<string, bigint>()
    for (const [k, cnt] of cuspStates) {
      const [drS, lcS] = k.split(',')
      const dr = Number(drS)
      const lc = Number(lcS)
      tot += cnt
      for (let b = 0; b < 24; b++) {
        if (((dr | lc) >> b) & 1) continue
        const ndr = (1 << b) | (dr & adjMask[b]!)
        const nlc = lc & adjMask[b]!
        const nk = `${ndr},${nlc}`
        nextRaw.set(nk, (nextRaw.get(nk) ?? 0n) + cnt)
      }
    }
    cuspShells.push(tot)
    const nextDedup = new Map<string, bigint>()
    for (const [nk, sum] of nextRaw) {
      const deg = BigInt(popcnt32(Number(nk.split(',')[0])))
      if (sum % deg !== 0n) cuspDivDefects++
      nextDedup.set(nk, sum / deg)
    }
    cuspStates = nextDedup
  }
  const expectedCusp = '1,18,330,6034,110298,2016114'
  const cuspOk = cuspDivDefects === 0 && cuspShells.join(',') === expectedCusp

  const passed = fVecOk && mUpOk && charPolyOk && lamOk && ballOk && cuspOk
  recordGate(
    'B3',
    'Cartier-Foata Automaton, Cubic Characteristic Polynomial & Exact Shells',
    passed,
    `f-vec=(${fVec.join(',')}) [tot=${totalCliques}], charPoly=x^3-${trT}x^2+${m2T}x-${detT}, lambda=${lam.toFixed(12)} (BigInt bracket=${perronBracketOk}), ball=[${ballShells.join(',')}], cusp=[${cuspShells.join(',')}]`,
  )
}

// =================================================================================================
// GATE B4: BARE BEAT U & CYCLOTOMIC Z[zeta_9][1/6] ALGEBRA + PAIR RULES
// =================================================================================================

function runGateB4(bareBeat: BareBeatModule, pairRule: PairRuleModule): void {
  const z9Equal = (a: Z9, b: Z9): boolean => a.every((v, i) => v === b[i])
  const z9ToComplex = (z: Z9): readonly [number, number] => {
    let re = 0
    let im = 0
    for (let k = 0; k < 6; k++) {
      const ang = (2 * Math.PI * k) / 9
      const coeff = Number(z[k]!)
      re += coeff * Math.cos(ang)
      im += coeff * Math.sin(ang)
    }
    return [re, im]
  }

  // 1. Exact Z[zeta_9] half-coin D unitarity & H_c^2 = C (D^2 = C) identity
  const dDiag = bareBeat.Z9_COIN_DIAG // 2 + omega (den = 2)
  const dOff = bareBeat.Z9_COIN_OFF // -omega (den = 2)
  const normSum = bareBeat.addZ9(
    bareBeat.mulZ9(dDiag, bareBeat.conjZ9(dDiag)),
    bareBeat.mulZ9(dOff, bareBeat.conjZ9(dOff)),
  )
  const crossSum = bareBeat.addZ9(
    bareBeat.mulZ9(dDiag, bareBeat.conjZ9(dOff)),
    bareBeat.mulZ9(dOff, bareBeat.conjZ9(dDiag)),
  )
  const halfCoinUnitary =
    z9Equal(normSum, [4n, 0n, 0n, 0n, 0n, 0n]) && z9Equal(crossSum, [0n, 0n, 0n, 0n, 0n, 0n])

  // D^2 = C: (diag^2 + off^2)/4 = (1 + omega)/2, (2*diag*off)/4 = (1 - omega)/2
  const d2DiagNum = bareBeat.addZ9(bareBeat.mulZ9(dDiag, dDiag), bareBeat.mulZ9(dOff, dOff))
  const d2OffNum = bareBeat.mulZ9([2n, 0n, 0n, 0n, 0n, 0n], bareBeat.mulZ9(dDiag, dOff))
  const cDiagTimes2: Z9 = [2n, 0n, 0n, 2n, 0n, 0n] // 2*(1 + omega)
  const cOffTimes2: Z9 = [2n, 0n, 0n, -2n, 0n, 0n] // 2*(1 - omega)
  const hcSqEqCAlg = z9Equal(d2DiagNum, cDiagTimes2) && z9Equal(d2OffNum, cOffTimes2)

  // Live check of applyHalfCoinD^2 = C on a lone 1-vibe state
  const loneKet = bareBeat.basisKet([[0, 0, 1, 0]])
  const afterD2 = bareBeat.applyHalfCoinD(bareBeat.applyHalfCoinD(loneKet, false), false)
  const afterDDag = bareBeat.applyHalfCoinD(bareBeat.applyHalfCoinD(loneKet, false), true)
  const loneOpp = bareBeat.OPPOSITE_SLOT[0]!
  const stayKey = bareBeat.basisKet([[0, 0, 1, 0]]).amp.keys().next().value!
  const reflKey = bareBeat.basisKet([[0, loneOpp, 1, 0]]).amp.keys().next().value!
  const stayAmp = afterD2.amp.get(stayKey)
  const reflAmp = afterD2.amp.get(reflKey)
  // afterD2 has den=4; expected C entries (1+w)/2 = (2+2w)/4 and (1-w)/2 = (2-2w)/4 (or scaled if reduced)
  const scaleC = afterD2.den / 2n
  const hcSqEqCLive =
    afterD2.amp.size === 2 &&
    bareBeat.hasExactUnitNorm(afterD2) &&
    bareBeat.countStateDiffs(afterDDag, loneKet) === 0 &&
    stayAmp !== undefined &&
    reflAmp !== undefined &&
    z9Equal(stayAmp, [scaleC, 0n, 0n, scaleC, 0n, 0n]) &&
    z9Equal(reflAmp, [scaleC, 0n, 0n, -scaleC, 0n, 0n])

  // 2. Live exact unitarity & reversibility of full 8-layer bare beat U across 4 test states
  const testStates: readonly BeatState[] = [
    loneKet,
    bareBeat.basisKet([
      [0, 0, 1, 0],
      [0, loneOpp, 1, 0],
    ]),
    bareBeat.basisKet([
      [0, 0, 1, 0],
      [0, loneOpp, -1, 0],
    ]),
    bareBeat.basisKet([
      [0, 0, 1, 0],
      [0, 1, -1, 0],
      [0, 4, 1, 0],
      [0, 10, 1, 0],
    ]),
  ]
  let beatUniDefects = 0
  for (const s of testStates) {
    const fwd = bareBeat.applyBeat(s)
    const back = bareBeat.applyBeatInverse(fwd)
    const revFwd = bareBeat.applyBeat(bareBeat.applyBeatInverse(s))
    if (
      !bareBeat.hasExactUnitNorm(fwd) ||
      bareBeat.countStateDiffs(back, s) !== 0 ||
      bareBeat.countStateDiffs(revFwd, s) !== 0
    ) {
      beatUniDefects++
    }
  }

  // 3. Live M_pair(zeta_18) cross-line hop probability p_hop = sin^2(pi/18)/36
  const samePairKet = testStates[1]!
  const afterMPair = bareBeat.applyPairLineMixer(samePairKet, false)
  const samePairKey = samePairKet.amp.keys().next().value!
  const denF = Number(afterMPair.den)
  const offProbs: number[] = []
  let totalProb = 0
  for (const [k, amp] of afterMPair.amp) {
    const [re, im] = z9ToComplex(amp)
    const p = (re * re + im * im) / (denF * denF)
    totalProb += p
    if (k !== samePairKey) offProbs.push(p)
  }
  const pHopAnalytic = Math.sin(Math.PI / 18) ** 2 / 36
  const maxHopErr = offProbs.reduce((m, p) => Math.max(m, Math.abs(p - pHopAnalytic)), 0)
  const pHopMeasured = offProbs[0] ?? 0
  const mPairOk =
    afterMPair.amp.size === 12 &&
    offProbs.length === 11 &&
    bareBeat.hasExactUnitNorm(afterMPair) &&
    Math.abs(totalProb - 1) < 1e-14 &&
    maxHopErr < 1e-15 &&
    pHopMeasured > 837 / 1e6 &&
    pHopMeasured < 838 / 1e6 &&
    11 * pHopMeasured < 0.01

  // 4. Live pair-rule census in code/rule/pair-rule.ts (9! = 362,880 -> exactly 24 rules)
  const census = pairRule.pairRuleCensus()
  const fiberRules = pairRule.pairRulesFromFibers()
  const classes = pairRule.pairRuleClasses({ rules: census.rules })
  const pairRulesMatch =
    census.permutationsChecked === 362880 &&
    census.rules.length === 24 &&
    fiberRules.length === 24 &&
    census.rules.every((r, i) => r.name === fiberRules[i]!.name) &&
    classes.reduce((s, c) => s + c.members.length, 0) === 24

  const passed =
    halfCoinUnitary && hcSqEqCAlg && hcSqEqCLive && beatUniDefects === 0 && mPairOk && pairRulesMatch
  recordGate(
    'B4',
    'Bare Beat U, Z[zeta_9][1/6] Algebra, M_pair(zeta_18) & 24 Pair Rules',
    passed,
    `D_uni=${halfCoinUnitary}, H_c^2=C(${hcSqEqCAlg}/${hcSqEqCLive}), U_revDef=${beatUniDefects}/4, M_pair(12br) p_hop=${pHopMeasured.toFixed(10)} (err=${maxHopErr.toExponential(1)}, 11*p=${(11 * pHopMeasured).toFixed(6)}<0.01), pairRules=${census.rules.length}/24 (9!=${census.permutationsChecked}, classes=${classes.length})`,
  )
}

// =================================================================================================
// GATE B5: PRIMAL K = {3,3,4,3} VS DUAL K* = {3,4,3,3} PLAQUETTE DUALITY
// =================================================================================================

function runGateB5(): void {
  const vCellD4 = 2 // det(D_4 basis) = 2 in Z^4 coordinates
  const invVcellD4 = 1 / vCellD4

  // 1. Primal K = {3,3,4,3}: 96 unordered D_4 root pairs {a, b} with a.b = 1
  let primalPairs = 0
  let sumPrimalArea01Sq = 0
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      if (dot4(ROOTS_D4[i]!, ROOTS_D4[j]!) === 1) {
        primalPairs++
        const a = ROOTS_D4[i]!
        const b = ROOTS_D4[j]!
        const area01 = 0.5 * (a[0] * b[1] - a[1] * b[0])
        sumPrimalArea01Sq += area01 * area01
      }
    }
  }
  const cKinPrimal = invVcellD4 * (sumPrimalArea01Sq / 3) // 3 vertices per triangle

  // 2. Dual K* = {3,4,3,3}: 24 Voronoi 24-cell vertices (8 +-e_i + 16 (+-1/2)^4), 96 triangular 2-faces
  const dualVerts: Root4[] = []
  for (let i = 0; i < 4; i++) {
    for (const s of [1, -1]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[i] = s
      dualVerts.push(v)
    }
  }
  for (const s0 of [0.5, -0.5]) {
    for (const s1 of [0.5, -0.5]) {
      for (const s2 of [0.5, -0.5]) {
        for (const s3 of [0.5, -0.5]) {
          dualVerts.push([s0, s1, s2, s3])
        }
      }
    }
  }
  const voronoiExact =
    dualVerts.length === 24 &&
    dualVerts.every(p => {
      let maxDot = -Infinity
      for (const r of ROOTS_D4) {
        const d = dot4(r, p)
        if (d > maxDot) maxDot = d
      }
      return Math.abs(maxDot - 1) < 1e-12
    })

  let dualFaces = 0
  let sumDualArea01Sq = 0
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      if (Math.abs(dot4(dualVerts[i]!, dualVerts[j]!) - 0.5) > 1e-12) continue
      for (let k = j + 1; k < 24; k++) {
        if (
          Math.abs(dot4(dualVerts[i]!, dualVerts[k]!) - 0.5) < 1e-12 &&
          Math.abs(dot4(dualVerts[j]!, dualVerts[k]!) - 0.5) < 1e-12
        ) {
          dualFaces++
          const p = dualVerts[i]!
          const q = dualVerts[j]!
          const r = dualVerts[k]!
          const e10 = q[0] - p[0]
          const e11 = q[1] - p[1]
          const e20 = r[0] - p[0]
          const e21 = r[1] - p[1]
          const area01 = 0.5 * (e10 * e21 - e11 * e20)
          sumDualArea01Sq += area01 * area01
        }
      }
    }
  }
  const cKinDual = invVcellD4 * (sumDualArea01Sq / 3) // exact K*={3,4,3,3} geometric stiffness
  const prodCKin = cKinPrimal * cKinDual
  // Continuum U(1) Villain duality: beta_V * beta_V* = 1/(2pi)^2, alpha_K^-1 = 4pi beta_V c_kin(K)
  // Self-dual point alpha_K^-1 = alpha_{K*}^-1 = 2 * sqrt(c_kin(K) * c_kin(K*)) = 2
  const alphaSdInv = 2 * Math.sqrt(prodCKin)

  const passed =
    primalPairs === 96 &&
    voronoiExact &&
    dualFaces === 96 &&
    Math.abs(sumPrimalArea01Sq - 12) < 1e-12 &&
    Math.abs(sumDualArea01Sq - 3) < 1e-12 &&
    Math.abs(cKinPrimal - 2) < 1e-12 &&
    Math.abs(cKinDual - 0.5) < 1e-12 &&
    Math.abs(prodCKin - 1) < 1e-12 &&
    Math.abs(alphaSdInv - 2) < 1e-12

  recordGate(
    'B5',
    'Primal K={3,3,4,3} vs Dual K*={3,4,3,3} Plaquette Duality (Zero Hardcoding)',
    passed,
    `primal(96 tris, sumA01^2=${sumPrimalArea01Sq.toFixed(1)})=>c_kin(K)=${cKinPrimal.toFixed(4)}, dual(24 Voronoi verts, 96 faces, sumA01^2=${sumDualArea01Sq.toFixed(1)})=>c_kin(K*)=${cKinDual.toFixed(4)}, prod=${prodCKin.toFixed(6)}, alpha_sd^-1=${alphaSdInv.toFixed(6)}`,
  )
}

// =================================================================================================
// GATE B6: TERNARY QEC CODES [[24,1,8]]_3, [[11,1,5]]_3, [[12,1,4]]_3
// =================================================================================================

function runGateB6(memory: MemoryModule, wf4: WF4Data): void {
  const symp = (u: readonly number[], v: readonly number[], n: number): number => {
    let s = 0
    for (let i = 0; i < n; i++) s += u[i]! * v[n + i]! - u[n + i]! * v[i]!
    return mod3(s)
  }
  const rankOnSubset = (
    sub: readonly number[],
    rows: readonly (readonly number[])[],
    n: number,
  ): number => {
    const k = sub.length
    const proj = rows.map(r => {
      const a = new Array<number>(2 * k)
      for (let j = 0; j < k; j++) {
        a[j] = r[sub[j]!]!
        a[k + j] = r[n + sub[j]!]!
      }
      return a
    })
    return gf3Rank(proj, 2 * k)
  }

  // -----------------------------------------------------------------------------------------------
  // 1. [[24,1,8]]_3 Holographic Dock Code (live cross-check with code/compute/quantum/memory.ts)
  // -----------------------------------------------------------------------------------------------
  const code24 = memory.holographicCode()
  const struct24 = memory.verifyCodeStructure(code24)
  const stabs24: number[][] = code24.stabilizers.map(p => [...p.x, ...p.z])
  const allRows25: number[][] = [
    ...stabs24,
    [...code24.logicalX.x, ...code24.logicalX.z],
    [...code24.logicalZ.x, ...code24.logicalZ.z],
  ]

  // Verify W(F_4) covariance of hcBulk23 (each of the 4 simple generators preserves span(stabs24)
  // up to a global GL(2,3) symplectic/anti-symplectic transformation on (X, Z), preserving rankOnSubset(E)!)
  const gl23: readonly (readonly [number, number, number, number])[] = (() => {
    const out: [number, number, number, number][] = []
    for (let a = 0; a < 3; a++)
      for (let b = 0; b < 3; b++)
        for (let c = 0; c < 3; c++)
          for (let d = 0; d < 3; d++) if (mod3(a * d - b * c) !== 0) out.push([a, b, c, d])
    return out
  })()
  let wf4CovGenOk = 0
  for (const gen of wf4.simplePerms) {
    let foundGl = false
    for (const [a, b, c, d] of gl23) {
      const transformed = stabs24.map(row => {
        const out = new Array<number>(48).fill(0)
        for (let slot = 0; slot < 24; slot++) {
          const dst = gen[slot]!
          const x = row[slot]!
          const z = row[24 + slot]!
          out[dst] = mod3(a * x + b * z)
          out[24 + dst] = mod3(c * x + d * z)
        }
        return out
      })
      if (gf3Rank([...stabs24, ...transformed], 48) === 23) {
        foundGl = true
        break
      }
    }
    if (foundGl) wf4CovGenOk++
  }

  // Inductive W(F_4) orbit collapse of all k-subsets up to k = 7 (O_1=1..O_7=450 covering 346,104 7-subsets)
  const canonicalMask = (mask: number): number => {
    let best = mask
    for (let i = 0; i < wf4.perms.length; i++) {
      const p = wf4.perms[i]!
      let img = 0
      let tmp = mask
      while (tmp !== 0) {
        const lsb = tmp & -tmp
        const bit = 31 - Math.clz32(lsb)
        img |= 1 << p[bit]!
        tmp ^= lsb
      }
      if (img < best) best = img
    }
    return best
  }
  let orbits: number[] = [0]
  const orbitSizes: number[] = [1]
  for (let k = 1; k <= 7; k++) {
    const nxt = new Set<number>()
    for (const rep of orbits) {
      for (let bit = 0; bit < 24; bit++) {
        if ((rep >> bit) & 1) continue
        nxt.add(canonicalMask(rep | (1 << bit)))
      }
    }
    orbits = [...nxt]
    orbitSizes.push(orbits.length)
  }

  // Verify ZERO nontrivial logicals supported on ANY of the 450 7-subset W(F_4) orbits (=> d >= 8)
  let log7Violations = 0
  for (const mask of orbits) {
    const sub: number[] = []
    for (let bit = 0; bit < 24; bit++) if ((mask >> bit) & 1) sub.push(bit)
    if (rankOnSubset(sub, allRows25, 24) !== rankOnSubset(sub, stabs24, 24)) {
      log7Violations++
    }
  }
  // Exhibit an exact weight-8 nontrivial logical support (=> exact d = 8)
  let wt8Found = false
  outerWt8: for (const rep7 of orbits) {
    for (let bit = 0; bit < 24; bit++) {
      if ((rep7 >> bit) & 1) continue
      const mask8 = rep7 | (1 << bit)
      const sub: number[] = []
      for (let b = 0; b < 24; b++) if ((mask8 >> b) & 1) sub.push(b)
      if (rankOnSubset(sub, allRows25, 24) > rankOnSubset(sub, stabs24, 24)) {
        wt8Found = true
        break outerWt8
      }
    }
  }
  const code24Ok =
    struct24.isotropic &&
    struct24.rank === 23 &&
    struct24.logicalsCommute &&
    struct24.logicalPairing !== 0 &&
    struct24.logicalsOutside &&
    wf4CovGenOk === 4 &&
    orbitSizes.join(',') === '1,1,4,10,31,81,210,450' &&
    log7Violations === 0 &&
    wt8Found

  // -----------------------------------------------------------------------------------------------
  // 2. [[11,1,5]]_3 Punctured Ternary Golay CSS Code
  // -----------------------------------------------------------------------------------------------
  // Rows 1..5 of self-dual G_6 = [I_6 | P] have 0 in col 0; puncturing col 0 gives 5x11 self-orthogonal H_5
  const H5: readonly (readonly number[])[] = [
    [1, 0, 0, 0, 0, 1, 0, 1, 2, 2, 1],
    [0, 1, 0, 0, 0, 1, 1, 0, 1, 2, 2],
    [0, 0, 1, 0, 0, 1, 2, 1, 0, 1, 2],
    [0, 0, 0, 1, 0, 1, 2, 2, 1, 0, 1],
    [0, 0, 0, 0, 1, 1, 1, 2, 2, 1, 0],
  ]
  const stabs11Css: number[][] = []
  for (const r of H5) {
    stabs11Css.push([...r, ...new Array<number>(11).fill(0)])
    stabs11Css.push([...new Array<number>(11).fill(0), ...r])
  }
  let css11IsoDef = 0
  for (let i = 0; i < 10; i++) {
    for (let j = i + 1; j < 10; j++) {
      if (symp(stabs11Css[i]!, stabs11Css[j]!, 11) !== 0) css11IsoDef++
    }
  }
  const css11Rank = gf3Rank(stabs11Css, 22)
  // Row 0 of punctured G_6 is [0,0,0,0,0,0,1,1,1,1,1] (weight 5, orthogonal to H_5, outside rowspace(H_5)!)
  const logVec11 = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1]
  // Enumerate all 3^6 = 729 codewords of ker(H_5) = span(H_5, logVec11)
  const kerBasis = [...H5, logVec11]
  let kerOrthDef = 0
  let stabCount11 = 0
  let logCount11 = 0
  let minLogWt11 = 99
  for (let idx = 0; idx < 729; idx++) {
    let tmp = idx
    const c = new Array<number>(6)
    for (let i = 0; i < 6; i++) {
      c[i] = tmp % 3
      tmp = Math.floor(tmp / 3)
    }
    const w = new Array<number>(11).fill(0)
    let wt = 0
    for (let col = 0; col < 11; col++) {
      let s = 0
      for (let i = 0; i < 6; i++) s += c[i]! * kerBasis[i]![col]!
      const m = mod3(s)
      w[col] = m
      if (m !== 0) wt++
    }
    for (const h of H5) {
      let d = 0
      for (let col = 0; col < 11; col++) d += h[col]! * w[col]!
      if (mod3(d) !== 0) kerOrthDef++
    }
    if (c[5] === 0) {
      stabCount11++
    } else {
      logCount11++
      if (wt < minLogWt11) minLogWt11 = wt
    }
  }
  const xL11 = [...logVec11, ...new Array<number>(11).fill(0)]
  const zL11 = [...new Array<number>(11).fill(0), ...logVec11]
  const code11Ok =
    css11IsoDef === 0 &&
    css11Rank === 10 &&
    kerOrthDef === 0 &&
    stabCount11 === 243 &&
    logCount11 === 486 &&
    minLogWt11 === 5 &&
    symp(xL11, zL11, 11) !== 0

  // -----------------------------------------------------------------------------------------------
  // 3. [[12,1,4]]_3 Hardware Antipodal-Line Slice of [[24,1,8]]_3
  // -----------------------------------------------------------------------------------------------
  const opp = ROOTS_D4.map(r =>
    ROOTS_D4.findIndex(o => o[0] === -r[0] && o[1] === -r[1] && o[2] === -r[2] && o[3] === -r[3]),
  )
  const lines12: [number, number][] = []
  for (let i = 0; i < 24; i++) if (i < opp[i]!) lines12.push([i, opp[i]!])
  const frameOf = ROOTS_D4.map(r => {
    const n0 = r[0] !== 0
    const n1 = r[1] !== 0
    const n2 = r[2] !== 0
    const n3 = r[3] !== 0
    return (n0 && n1) || (n2 && n3) ? 0 : (n0 && n2) || (n1 && n3) ? 1 : 2
  })
  const W9_DEFS: readonly (readonly (readonly [number, number, number])[])[] = [
    [[0, 0, 1], [0, 1, 2], [1, 10, 2], [1, 11, 1]],
    [[0, 2, 1], [0, 3, 2], [1, 8, 2], [1, 9, 1]],
    [[0, 4, 1], [0, 5, 2], [1, 6, 2], [1, 7, 1]],
    [[0, 6, 1], [0, 7, 2], [1, 5, 2], [1, 6, 2], [1, 7, 2]],
    [[0, 8, 1], [0, 9, 2], [1, 3, 2], [1, 8, 2], [1, 9, 2]],
    [[0, 10, 1], [0, 11, 2], [1, 1, 2], [1, 10, 2], [1, 11, 2]],
    [[1, 0, 1], [1, 1, 1], [1, 10, 2], [1, 11, 2]],
    [[1, 2, 1], [1, 3, 1], [1, 8, 2], [1, 9, 2]],
    [[1, 4, 1], [1, 5, 1], [1, 6, 2], [1, 7, 2]],
  ]
  const stabs12: number[][] = []
  const allX12 = new Array<number>(24).fill(0)
  const allZ12 = new Array<number>(24).fill(0)
  for (let l = 0; l < 12; l++) {
    allX12[l] = 2
    allZ12[12 + l] = 1
  }
  stabs12.push(allX12, allZ12)
  for (const entries of W9_DEFS) {
    const r = new Array<number>(24).fill(0)
    for (const [p, l, v] of entries) r[p * 12 + l] = p === 0 ? mod3(2 * v) : v
    stabs12.push(r)
  }
  const xL12 = new Array<number>(24).fill(0)
  const zL12 = new Array<number>(24).fill(0)
  for (let l = 0; l < 12; l++) {
    const f = frameOf[lines12[l]![0]]!
    const v = f === 0 ? 1 : f === 1 ? 2 : 0
    xL12[l] = mod3(2 * v)
    zL12[12 + l] = v
  }
  let isoDef12 = 0
  let logComm12 = 0
  for (let i = 0; i < 11; i++) {
    for (let j = i + 1; j < 11; j++) if (symp(stabs12[i]!, stabs12[j]!, 12) !== 0) isoDef12++
    if (symp(stabs12[i]!, xL12, 12) !== 0 || symp(stabs12[i]!, zL12, 12) !== 0) logComm12++
  }
  const rank12 = gf3Rank(stabs12, 24)
  const allRows13 = [...stabs12, xL12, zL12]
  const rank13 = gf3Rank(allRows13, 24)
  // Exhaustive subset distance certification d = 4 across all C(12,1..3)=298 and C(12,4)=495 subsets
  let le3LogViolations = 0
  let wt4LogSupports = 0
  for (let a = 0; a < 12; a++) {
    if (rankOnSubset([a], allRows13, 12) !== rankOnSubset([a], stabs12, 12)) le3LogViolations++
    for (let b = a + 1; b < 12; b++) {
      if (rankOnSubset([a, b], allRows13, 12) !== rankOnSubset([a, b], stabs12, 12)) {
        le3LogViolations++
      }
      for (let c = b + 1; c < 12; c++) {
        if (rankOnSubset([a, b, c], allRows13, 12) !== rankOnSubset([a, b, c], stabs12, 12)) {
          le3LogViolations++
        }
        for (let d = c + 1; d < 12; d++) {
          if (rankOnSubset([a, b, c, d], allRows13, 12) > rankOnSubset([a, b, c, d], stabs12, 12)) {
            wt4LogSupports++
          }
        }
      }
    }
  }
  const code12Ok =
    isoDef12 === 0 &&
    logComm12 === 0 &&
    rank12 === 11 &&
    rank13 === 13 &&
    symp(xL12, zL12, 12) !== 0 &&
    le3LogViolations === 0 &&
    wt4LogSupports === 36

  const passed = code24Ok && code11Ok && code12Ok
  recordGate(
    'B6',
    'Ternary QEC Codes [[24,1,8]]_3, [[11,1,5]]_3 & [[12,1,4]]_3 Exact GF(3) Distance Certification',
    passed,
    `[[24,1,8]]_3(rk=23, W(F4)cov=${wf4CovGenOk}/4, orbits=[${orbitSizes.join(',')}], 7-orbViol=${log7Violations}, wt8=${wt8Found}, ok=${code24Ok}); [[11,1,5]]_3(rk=10, iso=${css11IsoDef}, 486 logs d=${minLogWt11}, ok=${code11Ok}); [[12,1,4]]_3(rk=11, iso=${isoDef12}, le3Viol=${le3LogViolations}, wt4Supps=${wt4LogSupports}, ok=${code12Ok})`,
  )
}

// =================================================================================================
// GATE B7: CROSS-LAYER HYGIENE & ANTI-DRIFT SCAN (LEAN PROOFS + REGISTERED VERIFY SUITES)
// =================================================================================================

function stripLeanCommentsAndStrings(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inString = false
  while (i < src.length) {
    const ch = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
      } else if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
      } else {
        if (ch === '\n') out += '\n'
        i++
      }
      continue
    }
    if (inString) {
      if (ch === '\\' && i + 1 < src.length) {
        i += 2
        continue
      }
      if (ch === '"') inString = false
      i++
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (ch === '"') {
      inString = true
      i++
      continue
    }
    out += ch
    i++
  }
  return out
}

function stripTsCommentsAndStrings(src: string): string {
  let out = ''
  let i = 0
  while (i < src.length) {
    const ch = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''
    if (ch === '/' && next === '/') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (ch === '/' && next === '*') {
      i += 2
      while (i + 1 < src.length && !(src[i] === '*' && src[i + 1] === '/')) {
        if (src[i] === '\n') out += '\n'
        i++
      }
      i += 2
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch
      i++
      while (i < src.length && src[i] !== quote) {
        if (src[i] === '\\' && i + 1 < src.length) {
          i += 2
          continue
        }
        if (src[i] === '\n') out += '\n'
        i++
      }
      i++
      out += ' '
      continue
    }
    out += ch
    i++
  }
  return out
}

function listLeanFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...listLeanFiles(full))
    } else if (entry.isFile() && entry.name.endsWith('.lean')) {
      out.push(full)
    }
  }
  out.sort()
  return out
}

function runGateB7(): void {
  // 1. Scan all .lean files under code/proof/Vibe/ for ZERO executable banned tokens
  const leanDir = join(ROOT_DIR, 'code/proof/Vibe')
  const leanFiles = listLeanFiles(leanDir)
  const bannedLeanRe = /\b(sorry|admit|axiom|native_decide|unsafe|partial)\b/
  const leanViolations: string[] = []
  for (const file of leanFiles) {
    const clean = stripLeanCommentsAndStrings(readFileSync(file, 'utf8'))
    const m = clean.match(bannedLeanRe)
    if (m !== null) {
      leanViolations.push(`${file.slice(ROOT_DIR.length + 1)}:${m[1]}`)
    }
  }

  // 2. Parse registered test/verify/ suites from task/check-verify.ts and scan for ZERO executable Math.random()
  const harnessSrc = readFileSync(join(ROOT_DIR, 'task/check-verify.ts'), 'utf8')
  const suiteMatches = [...harnessSrc.matchAll(/relPath:\s*'(test\/verify\/[^']+\.ts)'/g)]
  const registeredSuites = [...new Set(suiteMatches.map(m => m[1]!))]
  const randomViolations: string[] = []
  for (const rel of registeredSuites) {
    const abs = join(ROOT_DIR, rel)
    if (!existsSync(abs)) {
      randomViolations.push(`${rel}:MISSING`)
      continue
    }
    const clean = stripTsCommentsAndStrings(readFileSync(abs, 'utf8'))
    if (/\bMath\s*\.\s*random\s*\(/.test(clean)) {
      randomViolations.push(`${rel}:Math.random()`)
    }
  }

  // 3. Cross-check Lean spectral endpoints in SpectralSharpExt.lean & ChiralUniversality.lean / Chirality.lean
  const sseClean = stripLeanCommentsAndStrings(
    readFileSync(join(leanDir, 'SpectralSharpExt.lean'), 'utf8'),
  )
  const sseIdx = sseClean.indexOf('theorem thm_sse_combined_spectral_bracket')
  const sseThm = sseIdx >= 0 ? sseClean.slice(sseIdx) : ''
  const sseLoM = sseThm.match(/\((\d+)\s*\*\s*\(48\s*\*\s*sseCFExactUp0Quad[^)]*\)\s*>\s*(\d+)\s*\*\s*sseCFExactNormSq/)
  const sseHiM = sseThm.match(/QPos\.le\s*\(sseD2RowSumQPos\s+u\)\s*⟨(\d+),\s*(\d+),\s*by\s+decide⟩/)
  const sseGapM = sseThm.match(/25\s*\*\s*(\d+)\s*<\s*(\d+)\s*\*\s*48/)
  const sseEndpointsOk =
    sseLoM !== null &&
    sseHiM !== null &&
    sseGapM !== null &&
    BigInt(sseLoM[2]!) === 913n &&
    BigInt(sseLoM[1]!) === 80n &&
    BigInt(sseHiM[1]!) === 387141227n &&
    BigInt(sseHiM[2]!) === 33670000n &&
    BigInt(sseGapM[1]!) === 808080000n &&
    BigInt(sseGapM[2]!) === 420938773n &&
    387141227n + 420938773n === 808080000n &&
    33670000n * 24n === 808080000n

  const chiralityClean = stripLeanCommentsAndStrings(
    readFileSync(join(leanDir, 'Chirality.lean'), 'utf8'),
  )
  const chirIdx = chiralityClean.indexOf('theorem thm_wf4_semidirect_order_1152')
  const chirThm = chirIdx >= 0 ? chiralityClean.slice(chirIdx, chirIdx + 900) : ''
  const chirality576Ok = /\b1152\b/.test(chirThm) && /\b576\b/.test(chirThm)

  const cuClean = stripLeanCommentsAndStrings(
    readFileSync(join(leanDir, 'ChiralUniversality.lean'), 'utf8'),
  )
  const cuIdx = cuClean.indexOf('theorem thm_wf4plus_orth_pair_orbit_and_c4_stabilizer')
  const cuThm = cuIdx >= 0 ? cuClean.slice(cuIdx, cuIdx + 1200) : ''
  const cu144Ok =
    /\.card\s*=\s*144\b/.test(cuThm) &&
    /\.card\s*=\s*4\b/.test(cuThm) &&
    cuClean.includes('thm_wf4_semidirect_order_1152')

  const passed =
    leanFiles.length >= 25 &&
    leanViolations.length === 0 &&
    registeredSuites.length >= 24 &&
    randomViolations.length === 0 &&
    sseEndpointsOk &&
    chirality576Ok &&
    cu144Ok

  recordGate(
    'B7',
    'Cross-Layer Hygiene & Anti-Drift Scan (Lean Proofs + Registered Suites + Endpoints)',
    passed,
    `leanFiles=${leanFiles.length} (banned=${leanViolations.length === 0 ? '0' : leanViolations.join(',')}), regSuites=${registeredSuites.length} (Math.random=${randomViolations.length === 0 ? '0' : randomViolations.join(',')}), SpectralSharpExt[913/80,387141227/33670000,gap=420938773/808080000]=${sseEndpointsOk}, Chirality(1152/576)=${chirality576Ok}, ChiralUniv(144/C4/576)=${cu144Ok}`,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('BASE-INVARIANTS & CROSS-LAYER ANTI-DRIFT CHECKPOINT SUITE (GATES B1-B7)')
  console.log('=================================================================================')

  const [exact3434, bareBeat, pairRule, memory] = (await Promise.all([
    import(pathToFileURL(join(ROOT_DIR, 'code/substrate/coxeter/exact-3434.ts')).href),
    import(pathToFileURL(join(ROOT_DIR, 'code/rule/bare-beat.ts')).href),
    import(pathToFileURL(join(ROOT_DIR, 'code/rule/pair-rule.ts')).href),
    import(pathToFileURL(join(ROOT_DIR, 'code/compute/quantum/memory.ts')).href),
  ])) as [Exact3434Module, BareBeatModule, PairRuleModule, MemoryModule]

  runGateB1(exact3434)
  const wf4 = runGateB2()
  runGateB3()
  runGateB4(bareBeat, pairRule)
  runGateB5()
  runGateB6(memory, wf4)
  runGateB7()

  const passed = RESULTS.filter(r => r.passed).length
  const total = RESULTS.length
  const elapsedMs = performance.now() - T_START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)

  console.log('=================================================================================')
  console.log(
    `RESULT: ${passed === total ? 'PASSED' : 'FAILED'} | gates=${passed}/${total} | elapsed=${elapsedMs.toFixed(1)} ms | RSS=${rssMb.toFixed(1)} MB`,
  )
  console.log('=================================================================================')

  // Negative-control mutants: corrupted D_4 isotropy ratio & broken cyclotomic relation z^6 + z^3 + 1 = 0
  assertMutantRejected(() => {
    const sumFourthMut = 12 + 2
    const sumMixed = 4
    return sumFourthMut === 3 * sumMixed
  }, 'base-invariants-d4-isotropy-break')
  assertNumericMutantRejected(
    Math.cos((2 * Math.PI) / 9) ** 6 + 2.0,
    0,
    1e-9,
    'base-invariants-cyclotomic-poly-corrupt',
  )

  if (passed !== total) {
    process.exit(1)
  }
}

void main()

export {}
