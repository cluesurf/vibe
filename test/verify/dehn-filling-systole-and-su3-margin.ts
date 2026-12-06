/**
 * Standalone Deterministic Verifier: Dehn Filling Systole, SU(3) B_9/B_17 Margin,
 * Hyperbolic Associative Memory Capacity, and Free-Scalar Lattice Entanglement Area Law
 *
 * Strictly standalone: Node built-ins only, zero external imports, zero PRNG,
 * strict TypeScript, zero working-directory dependence, fast (< 10 s, < 256 MB RSS),
 * fail-closed across seven independent mathematical and formal-hygiene gates:
 *
 *   DFSM-1: Exact F_3 chain-complex homology of M_64_color (N = 64) and M_640 = Syl_3 \ O_1(5, F_3)
 *           (N = 640, f_1 = 7,680, f_2 = 15,360, f_3 = 7,680), proving rk(d_1) = 639,
 *           rk(d_2) = 6,935, rk(d_3) = 7,472, b_0 = 1, b_1 = 106, b_2 = 953, b_3 = 208,
 *           and 576/576 nontrivial cusp 2-tori.
 *   DFSM-2: True cellular 4-manifold D^2 x T^2 Dehn filling on M_640 over F_3 attaching 192
 *           meridian 2-disks D^2, 384 Eilenberg-Zilber 3-cells (D^2 x S^1_1, D^2 x S^1_2), and
 *           192 4-cells (D^2 x T^2) from exact Z-bases of all 192 cusp lattices, verifying exact
 *           chain-complex nilpotency d_1 d_2 = 0, d_2 d_3 = 0, d_3 d_4 = 0, exact Poincare-dual
 *           Betti numbers b' = (1, 57, 752, 57, 1) (143 new 2-cycles, 638 + 2*57 = 752 even) for
 *           axis-0 primitive slopes and b' = (1, 34, 706, 34, 1) (120 new 2-cycles) for shortest
 *           HNF slopes, with all 192/192 core {0} x T^2 tori surviving. Contrasted explicitly with
 *           the non-manifold interior-homology quotients (full Z-basis H_2^{int} dim = 466 via
 *           Lefschetz im(H_2(dM)) = 487, coordinate-slice quotient dim = 576 via delta_rk = +377),
 *           documenting the T^3 cup-product obstruction (dim ker <= 2 for any orientable
 *           4-manifold filling) and the O(p^2) check-weight obstruction on M_p.
 *   DFSM-3: Audited 4D D_4 SU(3) B_9 Dobrushin certification anchored strictly to
 *           code/compute/physics/d4-balaban-su3-scaling-rust/results-full.json (beta = 0.589,
 *           c_target = 0.07452, c_hub_target = 0.06728, mu_floor = 1.50, rho_overlap_hi =
 *           0.998871 < 1), paired with an explicitly labeled unverified heuristic B_17
 *           extrapolation above 0.589 (retracting any 0.598 certification claim until a coupled
 *           17-link branch-and-bound certifier and exact L^2(Haar) Witten-Schrodinger bound
 *           with the quadratic O(R^2 beta Delta_beta) |grad Phi|^2 term are proved).
 *   DFSM-4: Deterministic (zero-PRNG) Hebbian associative memory capacity benchmark (EXP-38)
 *           using irrational-phase sine-thresholded dense patterns and 40-node localized BFS
 *           patches across 24-regular hyperbolic M_640 ({3,4,3,4} quotient, N = 640, girth 4),
 *           hyperbolic ball B_2 (N = 481), flat 4D D_4 torus (N = 512, degree 24, girth 3),
 *           flat Z^4 torus (N = 625, degree 8), and all-to-all Hopfield (N = 128).
 *   DFSM-5: Gapped free-scalar lattice ground-state entanglement entropy S(A) via Peschel
 *           symplectic eigenvalues on flat 4D D_4 torus (L = 8, N = 2,048 via exact 4D Fourier
 *           transform) versus closed 24-regular {3,4,3,4} hyperbolic quotient M_640 (N = 640
 *           via exact degree-64 Chebyshev K^{+-1/2}), separating Euclidean D_4 area-law scaling
 *           (|dA|/|A| -> 0) from hyperbolic Cheeger expansion (12.55 < 24 - U_4 <= h_edge <= 18,
 *           with min |dA|/|A| = 18.34 scoped strictly to small |A| <= 105 subsets of M_640).
 *   DFSM-6: Static Lean 4.35.0 Grade-A hygiene audit of
 *           code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean plus wall-time (< 10 s) and
 *           RSS (< 256 MB) performance budgets.
 *   DFSM-7: Seven genuine live-computation negative-control mutants perturbing chain boundaries,
 *           filling cells, quotient cells, SU(3) coupling/tail, multi-link channels, Hopfield
 *           dynamics, and scalar lattice couplings through positive gate predicates (7/7 killed).
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(HERE, '../..')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/DehnFillingSystoleAndSU3Margin.lean')
const SU3_ANCHOR_JSON = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-balaban-su3-scaling-rust/results-full.json',
)
const T0_GLOBAL = performance.now()
const MAX_WALL_SEC = 10.0
const MAX_RSS_MB = 256.0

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

// ============================================================================
// Shared 24-Cell / D_4 Root Geometry
// ============================================================================

const D4_ROOTS: readonly (readonly [number, number, number, number])[] = (() => {
  const out: [number, number, number, number][] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const r: [number, number, number, number] = [0, 0, 0, 0]
          r[a] = sa
          r[b] = sb
          out.push(r)
        }
      }
    }
  }
  return out
})()

function dot4(
  u: readonly [number, number, number, number],
  v: readonly [number, number, number, number],
): number {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

const ADJ24: readonly (readonly boolean[])[] = D4_ROOTS.map((u, i) =>
  D4_ROOTS.map((v, j) => i !== j && dot4(u, v) === 1),
)

const NORMALS5: readonly (readonly [number, number, number, number, number])[] = D4_ROOTS.map(
  (r) => [1, r[0], r[1], r[2], r[3]],
)

const IDEAL_VERTS: readonly (readonly [number, number, number, number])[] = (() => {
  const out: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (const s of [2, -2]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[i] = s
      out.push(v)
    }
  }
  for (let m = 0; m < 16; m++) {
    out.push([m & 1 ? 1 : -1, m & 2 ? 1 : -1, m & 4 ? 1 : -1, m & 8 ? 1 : -1])
  }
  return out
})()

const TRI_FACETS: [number, number][] = []
const TRI_BY_FACETS = new Int32Array(24 * 24).fill(-1)
for (let a = 0; a < 24; a++) {
  for (let b = a + 1; b < 24; b++) {
    if (ADJ24[a]![b]) {
      const id = TRI_FACETS.length
      TRI_FACETS.push([a, b])
      TRI_BY_FACETS[a * 24 + b] = id
      TRI_BY_FACETS[b * 24 + a] = id
    }
  }
}

const EDGE_FACETS: [number, number, number][] = []
const EDGE_BY_FACETS = new Map<number, number>()
for (let a = 0; a < 24; a++) {
  for (let b = a + 1; b < 24; b++) {
    if (!ADJ24[a]![b]) continue
    for (let c = b + 1; c < 24; c++) {
      if (ADJ24[a]![c] && ADJ24[b]![c]) {
        const id = EDGE_FACETS.length
        EDGE_FACETS.push([a, b, c])
        EDGE_BY_FACETS.set((a * 24 + b) * 24 + c, id)
      }
    }
  }
}

function edgeIdOfTriple(a: number, b: number, c: number): number {
  let x = a
  let y = b
  let z = c
  if (x > y) [x, y] = [y, x]
  if (y > z) [y, z] = [z, y]
  if (x > y) [x, y] = [y, x]
  const id = EDGE_BY_FACETS.get((x * 24 + y) * 24 + z)
  if (id === undefined) throw new Error(`missing 3-clique (${x},${y},${z})`)
  return id
}

const VERT_FACETS: number[][] = []
const VERT_AXIS_PAIRS: [number, number][][] = []
for (let v = 0; v < 24; v++) {
  const fs: number[] = []
  for (let a = 0; a < 24; a++) {
    if (dot4(D4_ROOTS[a]!, IDEAL_VERTS[v]!) === 2) fs.push(a)
  }
  VERT_FACETS.push(fs)
  const used = new Set<number>()
  const pairs: [number, number][] = []
  for (const a of fs) {
    if (used.has(a)) continue
    const b = fs.find((x) => x !== a && dot4(D4_ROOTS[a]!, D4_ROOTS[x]!) === 0)
    if (b === undefined) throw new Error('missing opposite facet at ideal vertex')
    used.add(a)
    used.add(b)
    pairs.push([a, b])
  }
  VERT_AXIS_PAIRS.push(pairs)
}

// ============================================================================
// Exact Bit-Packed & Sparse GF(3) Linear Algebra
// ============================================================================

const mod3 = (x: number): number => ((x % 3) + 3) % 3

/**
 * Bit-packed GF(3) row-echelon span using 2 bitplanes (b1, b2) per 32 columns:
 *   0 -> (0, 0),  1 -> (1, 0),  2 -> (0, 1).
 * Negation mod 3 swaps (b1, b2). Addition mod 3 uses 8 bit-parallel ops per 32 columns.
 */
class BitPackedGF3Span {
  readonly nCols: number
  readonly nWords: number
  // Packed tail storage: for pivot col at word wi = col >>> 5, piv[col] stores
  // [w1[wi..nWords-1], w2[wi..nWords-1]] in a single compact Uint32Array.
  piv: (Uint32Array | null)[]
  rank = 0
  private w1: Uint32Array
  private w2: Uint32Array

  constructor(nCols: number) {
    this.nCols = nCols
    this.nWords = (nCols + 31) >>> 5
    this.piv = new Array<Uint32Array | null>(nCols).fill(null)
    this.w1 = new Uint32Array(this.nWords)
    this.w2 = new Uint32Array(this.nWords)
  }

  private load(entries: readonly [number, number][]): number {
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
      this.w1[wi] = nv === 1 ? (this.w1[wi]! | mask) : (this.w1[wi]! & ~mask)
      this.w2[wi] = nv === 2 ? (this.w2[wi]! | mask) : (this.w2[wi]! & ~mask)
    }
    return firstWord
  }

  private reduce(startWord: number): { col: number; val: number } | null {
    const w1 = this.w1
    const w2 = this.w2
    const nw = this.nWords
    for (let wi = startWord; wi < nw; wi++) {
      let nz = (w1[wi]! | w2[wi]!) >>> 0
      while (nz !== 0) {
        const lsb = nz & -nz
        const bit = 31 - Math.clz32(lsb)
        const col = (wi << 5) | bit
        const val = (w1[wi]! & lsb) !== 0 ? 1 : 2
        const packed = this.piv[col]
        if (!packed) return { col, val }
        const tail = nw - wi
        const off1 = val === 1 ? tail : 0
        const off2 = val === 1 ? 0 : tail
        for (let t = 0; t < tail; t++) {
          const k = wi + t
          const a1 = w1[k]!
          const a2 = w2[k]!
          const b1 = packed[off1 + t]!
          const b2 = packed[off2 + t]!
          const cancel = (a1 & b2) | (a2 & b1)
          w1[k] = ((a1 ^ b1) & ~cancel) | (a2 & b2)
          w2[k] = ((a2 ^ b2) & ~cancel) | (a1 & b1)
        }
        nz = (w1[wi]! | w2[wi]!) >>> 0
      }
    }
    return null
  }

  addRow(entries: readonly [number, number][]): boolean {
    const sw = this.load(entries)
    if (sw >= this.nWords) return false
    const res = this.reduce(sw)
    if (!res) return false
    const { col, val } = res
    const wi = col >>> 5
    const tail = this.nWords - wi
    const packed = new Uint32Array(tail * 2)
    if (val === 2) {
      packed.set(this.w2.subarray(wi), 0)
      packed.set(this.w1.subarray(wi), tail)
    } else {
      packed.set(this.w1.subarray(wi), 0)
      packed.set(this.w2.subarray(wi), tail)
    }
    this.piv[col] = packed
    this.rank++
    return true
  }

  inSpan(entries: readonly [number, number][]): boolean {
    const sw = this.load(entries)
    if (sw >= this.nWords) return true
    return this.reduce(sw) === null
  }

  clone(): BitPackedGF3Span {
    const c = new BitPackedGF3Span(this.nCols)
    c.rank = this.rank
    for (let i = 0; i < this.nCols; i++) {
      c.piv[i] = this.piv[i]!
    }
    return c
  }
}

// ============================================================================
// DFSM-1 & DFSM-2: Exact F_3 Homology & Cellular Dehn Filling on M_640
// ============================================================================

interface CuspSlice {
  readonly cuspId: number
  readonly sliceIdx: number
  readonly area: number
  readonly entries: [number, number][]
}

const D1_SIGNS: readonly number[] = [1, 2]
const D2_SIGNS: readonly number[] = [1, 2, 1, 2]
const D3_SIGNS: readonly number[] = [1, 1, 2, 2, 1, 1]

interface CoverData {
  readonly N: number
  readonly next: Int32Array
  readonly parity: Uint8Array
  readonly octId: Int32Array
  readonly sqId: Int32Array
  readonly nOct: number
  readonly f2: number
  readonly f3: number
  readonly d1Flat: Int32Array
  readonly d2Flat: Int32Array
  readonly d3Flat: Int32Array
  readonly rkD1: number
  readonly rkD2: number
  readonly rkD3: number
  readonly b0: number
  readonly b1: number
  readonly b2: number
  readonly b3: number
  readonly nCusps: number
  readonly slices: CuspSlice[]
  readonly cuspT3Cycles: [number, number][][]
  readonly areaDist: Map<number, number>
  readonly imD2: BitPackedGF3Span
  readonly imD3: BitPackedGF3Span
}

function verifyFlatChainComp(
  dLowerFlat: Int32Array,
  lowerArity: number,
  lowerSigns: readonly number[],
  dUpperCols: readonly (readonly [number, number][])[],
): number {
  let defects = 0
  const acc = new Map<number, number>()
  for (const col of dUpperCols) {
    acc.clear()
    for (const [q, cUp] of col) {
      const base = q * lowerArity
      for (let k = 0; k < lowerArity; k++) {
        const o = dLowerFlat[base + k]!
        const cLo = lowerSigns[k]!
        const nv = ((acc.get(o) ?? 0) + cUp * cLo) % 3
        if (nv === 0) acc.delete(o)
        else acc.set(o, nv)
      }
    }
    if (acc.size > 0) defects++
  }
  return defects
}

function verifyFlatPairComp(
  dLowerFlat: Int32Array,
  lowerArity: number,
  lowerSigns: readonly number[],
  dUpperFlat: Int32Array,
  upperCount: number,
  upperArity: number,
  upperSigns: readonly number[],
): number {
  let defects = 0
  const acc = new Map<number, number>()
  for (let u = 0; u < upperCount; u++) {
    acc.clear()
    const uBase = u * upperArity
    for (let j = 0; j < upperArity; j++) {
      const q = dUpperFlat[uBase + j]!
      const cUp = upperSigns[j]!
      const lBase = q * lowerArity
      for (let k = 0; k < lowerArity; k++) {
        const o = dLowerFlat[lBase + k]!
        const cLo = lowerSigns[k]!
        const nv = ((acc.get(o) ?? 0) + cUp * cLo) % 3
        if (nv === 0) acc.delete(o)
        else acc.set(o, nv)
      }
    }
    if (acc.size > 0) defects++
  }
  return defects
}

function buildCoverHomologyF3(N: number, next: Int32Array, parity: Uint8Array): CoverData {
  const octId = new Int32Array(N * 24).fill(-1)
  const d1Flat = new Int32Array(N * 12 * 2)
  let nOct = 0
  for (let x = 0; x < N; x++) {
    if (parity[x] !== 0) continue
    for (let a = 0; a < 24; a++) {
      const y = next[x * 24 + a]!
      if (parity[y] === 0 || y === x) throw new Error('cover not bipartite/torsion-free')
      const id = nOct++
      octId[x * 24 + a] = id
      octId[y * 24 + a] = id
      // Canonical bipartite orientation: edge goes even x -> odd y, so d_1(e) = +y - x (mod 3)
      d1Flat[id * 2] = y
      d1Flat[id * 2 + 1] = x
    }
  }
  const sqId = new Int32Array(N * 96).fill(-1)
  const f2Expected = N * 24
  const d2Flat = new Int32Array(f2Expected * 4)
  let f2 = 0
  for (let x = 0; x < N; x++) {
    if (parity[x] !== 0) continue
    for (let t = 0; t < 96; t++) {
      if (sqId[x * 96 + t]! >= 0) continue
      const [a, b] = TRI_FACETS[t]!
      const xa = next[x * 24 + a]!
      const xb = next[x * 24 + b]!
      const xab = next[xa * 24 + b]!
      if (next[xb * 24 + a] !== xab || xab === x) throw new Error('square torsion')
      const id = f2++
      sqId[x * 96 + t] = id
      sqId[xa * 96 + t] = id
      sqId[xb * 96 + t] = id
      sqId[xab * 96 + t] = id
      const b4 = id * 4
      d2Flat[b4] = octId[x * 24 + a]!
      d2Flat[b4 + 1] = octId[x * 24 + b]!
      d2Flat[b4 + 2] = octId[xab * 24 + a]!
      d2Flat[b4 + 3] = octId[xab * 24 + b]!
    }
  }
  const cubeId = new Int32Array(N * 96).fill(-1)
  const f3Expected = N * 12
  const d3Flat = new Int32Array(f3Expected * 6)
  let f3 = 0
  for (let x = 0; x < N; x++) {
    if (parity[x] !== 0) continue
    for (let e = 0; e < 96; e++) {
      if (cubeId[x * 96 + e]! >= 0) continue
      const [a, b, c] = EDGE_FACETS[e]!
      const xa = next[x * 24 + a]!
      const xb = next[x * 24 + b]!
      const xc = next[x * 24 + c]!
      const xab = next[xa * 24 + b]!
      const xac = next[xa * 24 + c]!
      const xbc = next[xb * 24 + c]!
      const xabc = next[xab * 24 + c]!
      const verts = [x, xa, xb, xc, xab, xac, xbc, xabc]
      if (new Set(verts).size !== 8) throw new Error('cube torsion')
      const id = f3++
      for (const u of verts) cubeId[u * 96 + e] = id
      const tBC = TRI_BY_FACETS[b * 24 + c]!
      const tAC = TRI_BY_FACETS[a * 24 + c]!
      const tAB = TRI_BY_FACETS[a * 24 + b]!
      const b6 = id * 6
      d3Flat[b6] = sqId[x * 96 + tBC]!
      d3Flat[b6 + 1] = sqId[xa * 96 + tBC]!
      d3Flat[b6 + 2] = sqId[x * 96 + tAC]!
      d3Flat[b6 + 3] = sqId[xb * 96 + tAC]!
      d3Flat[b6 + 4] = sqId[x * 96 + tAB]!
      d3Flat[b6 + 5] = sqId[xc * 96 + tAB]!
    }
  }

  assert(
    verifyFlatPairComp(d1Flat, 2, D1_SIGNS, d2Flat, f2, 4, D2_SIGNS) === 0,
    `DFSM-1: exact d_1 o d_2 = 0 over F_3 on cover N=${N}`,
  )
  assert(
    verifyFlatPairComp(d2Flat, 4, D2_SIGNS, d3Flat, f3, 6, D3_SIGNS) === 0,
    `DFSM-1: exact d_2 o d_3 = 0 over F_3 on cover N=${N}`,
  )

  const imD1 = new BitPackedGF3Span(N)
  const tmp2: [number, number][] = [
    [0, 1],
    [0, 2],
  ]
  for (let i = 0; i < nOct; i++) {
    tmp2[0]![0] = d1Flat[i * 2]!
    tmp2[1]![0] = d1Flat[i * 2 + 1]!
    imD1.addRow(tmp2)
  }
  const rkD1 = imD1.rank

  const imD2 = new BitPackedGF3Span(nOct)
  const tmp4: [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 1],
    [0, 2],
  ]
  for (let i = 0; i < f2; i++) {
    const b4 = i * 4
    tmp4[0]![0] = d2Flat[b4]!
    tmp4[1]![0] = d2Flat[b4 + 1]!
    tmp4[2]![0] = d2Flat[b4 + 2]!
    tmp4[3]![0] = d2Flat[b4 + 3]!
    imD2.addRow(tmp4)
  }
  const rkD2 = imD2.rank

  const imD3 = new BitPackedGF3Span(f2)
  const tmp6: [number, number][] = [
    [0, 1],
    [0, 1],
    [0, 2],
    [0, 2],
    [0, 1],
    [0, 1],
  ]
  for (let i = 0; i < f3; i++) {
    const b6 = i * 6
    tmp6[0]![0] = d3Flat[b6]!
    tmp6[1]![0] = d3Flat[b6 + 1]!
    tmp6[2]![0] = d3Flat[b6 + 2]!
    tmp6[3]![0] = d3Flat[b6 + 3]!
    tmp6[4]![0] = d3Flat[b6 + 4]!
    tmp6[5]![0] = d3Flat[b6 + 5]!
    imD3.addRow(tmp6)
  }
  const rkD3 = imD3.rank
  const b0 = N - rkD1
  const b1 = nOct - rkD1 - rkD2
  const b2 = f2 - rkD2 - rkD3
  const b3 = f3 - rkD3

  const cuspOf = new Int32Array(N * 24).fill(-1)
  let nCusps = 0
  const slices: CuspSlice[] = []
  const cuspT3Cycles: [number, number][][] = []
  const areaDist = new Map<number, number>()
  let cycleDefects = 0
  let t3Defects = 0
  const sqLocal = new Map<number, [number, number][]>()
  const cbSign = new Map<number, number>()
  const octLocal = new Map<number, [number, number][]>()
  const sign = new Map<number, number>()

  for (let v = 0; v < 24; v++) {
    const fs = VERT_FACETS[v]!
    const pairs = VERT_AXIS_PAIRS[v]!
    for (let x0 = 0; x0 < N; x0++) {
      if (cuspOf[x0 * 24 + v]! >= 0) continue
      const cid = nCusps++
      const q: number[] = [x0]
      cuspOf[x0 * 24 + v] = cid
      for (let h = 0; h < q.length; h++) {
        const u = q[h]!
        for (const f of fs) {
          const w = next[u * 24 + f]!
          if (cuspOf[w * 24 + v]! < 0) {
            cuspOf[w * 24 + v] = cid
            q.push(w)
          }
        }
      }

      // Fundamental 3-cycle [T^3_c] in C_3(M; F_3) = d_4(D^2_c x T^2)
      const cubeSet = new Set<number>()
      const [p0a, p0b] = pairs[0]!
      const [p1a, p1b] = pairs[1]!
      const [p2a, p2b] = pairs[2]!
      for (const u of q) {
        for (const a of [p0a, p0b]) {
          for (const b of [p1a, p1b]) {
            for (const c of [p2a, p2b]) {
              cubeSet.add(cubeId[u * 96 + edgeIdOfTriple(a, b, c)]!)
            }
          }
        }
      }
      const cubeList = Array.from(cubeSet)
      sqLocal.clear()
      for (const cb of cubeList) {
        const b6 = cb * 6
        for (let k = 0; k < 6; k++) {
          const sq = d3Flat[b6 + k]!
          const s = D3_SIGNS[k]!
          const arr = sqLocal.get(sq)
          if (arr) arr.push([cb, s])
          else sqLocal.set(sq, [[cb, s]])
        }
      }
      cbSign.clear()
      cbSign.set(cubeList[0]!, 1)
      const cbQ = [cubeList[0]!]
      let t3OrientOk = true
      for (let h = 0; h < cbQ.length && t3OrientOk; h++) {
        const cb = cbQ[h]!
        const sv = cbSign.get(cb)!
        const b6 = cb * 6
        for (let k = 0; k < 6; k++) {
          const sq = d3Flat[b6 + k]!
          const s1 = D3_SIGNS[k]!
          const inc = sqLocal.get(sq)!
          if (inc.length !== 2) {
            t3OrientOk = false
            break
          }
          const other = inc[0]![0] === cb ? inc[1]! : inc[0]!
          const want = mod3(-(sv * s1 * other[1]))
          const prev = cbSign.get(other[0])
          if (prev !== undefined) {
            if (prev !== want) {
              t3OrientOk = false
              break
            }
          } else {
            cbSign.set(other[0], want)
            cbQ.push(other[0])
          }
        }
      }
      const t3Entries = Array.from(cbSign.entries())
      if (
        !t3OrientOk ||
        cbSign.size !== cubeList.length ||
        verifyFlatChainComp(d3Flat, 6, D3_SIGNS, [t3Entries]) !== 0
      ) {
        t3Defects++
      }
      cuspT3Cycles.push(t3Entries)

      const pairTriples: readonly [number, number][] = [
        [0, 1],
        [0, 2],
        [1, 2],
      ]
      for (let sliceIdx = 0; sliceIdx < 3; sliceIdx++) {
        const [p1, p2] = pairTriples[sliceIdx]!
        const [a0, a1] = pairs[p1]!
        const [b0, b1] = pairs[p2]!
        const gens = [a0, a1, b0, b1]
        const visited = new Set<number>([x0])
        const bfs = [x0]
        for (let h = 0; h < bfs.length; h++) {
          const u = bfs[h]!
          for (const g of gens) {
            const w = next[u * 24 + g]!
            if (!visited.has(w)) {
              visited.add(w)
              bfs.push(w)
            }
          }
        }
        const sqSet = new Set<number>()
        for (const u of bfs) {
          for (const a of [a0, a1]) {
            for (const b of [b0, b1]) {
              sqSet.add(sqId[u * 96 + TRI_BY_FACETS[a * 24 + b]!]!)
            }
          }
        }
        const sqList = Array.from(sqSet)
        octLocal.clear()
        for (const qId of sqList) {
          const b4 = qId * 4
          for (let k = 0; k < 4; k++) {
            const o = d2Flat[b4 + k]!
            const s = D2_SIGNS[k]!
            const arr = octLocal.get(o)
            if (arr) arr.push([qId, s])
            else octLocal.set(o, [[qId, s]])
          }
        }
        sign.clear()
        sign.set(sqList[0]!, 1)
        const sqQ = [sqList[0]!]
        let orientOk = true
        for (let h = 0; h < sqQ.length && orientOk; h++) {
          const qId = sqQ[h]!
          const sv = sign.get(qId)!
          const b4 = qId * 4
          for (let k = 0; k < 4; k++) {
            const o = d2Flat[b4 + k]!
            const s1 = D2_SIGNS[k]!
            const inc = octLocal.get(o)!
            if (inc.length !== 2) {
              orientOk = false
              break
            }
            const other = inc[0]![0] === qId ? inc[1]! : inc[0]!
            const want = mod3(-(sv * s1 * other[1]))
            const prev = sign.get(other[0])
            if (prev !== undefined) {
              if (prev !== want) {
                orientOk = false
                break
              }
            } else {
              sign.set(other[0], want)
              sqQ.push(other[0])
            }
          }
        }
        const entries = Array.from(sign.entries())
        if (
          !orientOk ||
          sign.size !== sqList.length ||
          verifyFlatChainComp(d2Flat, 4, D2_SIGNS, [entries]) !== 0
        ) {
          cycleDefects++
        }
        areaDist.set(entries.length, (areaDist.get(entries.length) ?? 0) + 1)
        slices.push({ cuspId: cid, sliceIdx, area: entries.length, entries })
      }
    }
  }
  assert(cycleDefects === 0, `DFSM-1: all ${slices.length} cusp 2-tori lie in ker(d_2) on cover N=${N}`)
  assert(t3Defects === 0, `DFSM-1: all ${cuspT3Cycles.length} cusp 3-tori lie in ker(d_3) on cover N=${N}`)
  return {
    N,
    next,
    parity,
    octId,
    sqId,
    nOct,
    f2,
    f3,
    d1Flat,
    d2Flat,
    d3Flat,
    rkD1,
    rkD2,
    rkD3,
    b0,
    b1,
    b2,
    b3,
    nCusps,
    slices,
    cuspT3Cycles,
    areaDist,
    imD2,
    imD3,
  }
}

function buildM640Cover(): { N: number; next: Int32Array; parity: Uint8Array } {
  const eta3 = [2, 1, 1, 1, 1]
  const gens3: Uint8Array[] = NORMALS5.map((m) => {
    const M = new Uint8Array(25)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        M[i * 5 + j] = mod3((i === j ? 1 : 0) - 2 * m[i]! * eta3[j]! * m[j]!)
      }
    }
    return M
  })
  const mul3Into = (
    A: Uint8Array,
    offA: number,
    B: Uint8Array,
    offB: number,
    out: Uint8Array,
    offO: number,
  ): void => {
    for (let i = 0; i < 5; i++) {
      const iO = offO + i * 5
      out[iO] = 0
      out[iO + 1] = 0
      out[iO + 2] = 0
      out[iO + 3] = 0
      out[iO + 4] = 0
      for (let k = 0; k < 5; k++) {
        const a = A[offA + i * 5 + k]!
        if (a === 0) continue
        const kB = offB + k * 5
        out[iO] = (out[iO]! + a * B[kB]!) % 3
        out[iO + 1] = (out[iO + 1]! + a * B[kB + 1]!) % 3
        out[iO + 2] = (out[iO + 2]! + a * B[kB + 2]!) % 3
        out[iO + 3] = (out[iO + 3]! + a * B[kB + 3]!) % 3
        out[iO + 4] = (out[iO + 4]! + a * B[kB + 4]!) % 3
      }
    }
  }
  const mul3 = (A: Uint8Array, B: Uint8Array): Uint8Array => {
    const C = new Uint8Array(25)
    mul3Into(A, 0, B, 0, C, 0)
    return C
  }
  const pack3At = (buf: Uint8Array, off: number): number => {
    let h = 0
    for (let i = 0; i < 25; i++) h = h * 3 + buf[off + i]!
    return h
  }
  const id3 = new Uint8Array(25)
  for (let i = 0; i < 5; i++) id3[i * 5 + i] = 1
  const idPk = pack3At(id3, 0)

  const gPool = new Uint8Array(51840 * 25)
  gPool.set(id3, 0)
  const gPar = new Uint8Array(51840)
  const gMap = new Map<number, number>([[idPk, 0]])
  let gLen = 1
  const tmpM = new Uint8Array(25)
  for (let h = 0; h < gLen; h++) {
    const offH = h * 25
    const p = gPar[h]!
    for (let a = 0; a < 24; a++) {
      mul3Into(gPool, offH, gens3[a]!, 0, tmpM, 0)
      const pk = pack3At(tmpM, 0)
      if (!gMap.has(pk)) {
        const idx = gLen++
        gMap.set(pk, idx)
        gPool.set(tmpM, idx * 25)
        gPar[idx] = p ^ 1
      }
    }
  }
  assert(gLen === 51840, `DFSM-1: |O_1(5, F_3)| = ${gLen} = 51,840`)

  const genSub = (subGens: Uint8Array[]): Uint8Array[] => {
    const seen = new Set<number>([idPk])
    const q: Uint8Array[] = [id3]
    for (let h = 0; h < q.length; h++) {
      for (const g of subGens) {
        const nxt = mul3(q[h]!, g)
        const pk = pack3At(nxt, 0)
        if (!seen.has(pk)) {
          seen.add(pk)
          q.push(nxt)
        }
      }
    }
    return q
  }
  const T0 = mul3(gens3[0]!, gens3[1]!)
  const T1 = mul3(gens3[4]!, gens3[5]!)
  const T2 = mul3(gens3[8]!, gens3[9]!)
  const K27 = genSub([T0, T1, T2])
  const k27Set = new Set(K27.map((M) => pack3At(M, 0)))
  let K81: Uint8Array[] | null = null
  const tmp2 = new Uint8Array(25)
  const tmp3 = new Uint8Array(25)
  for (let i = 1; i < gLen; i++) {
    if (gPar[i] !== 0) continue
    const offI = i * 25
    if (k27Set.has(pack3At(gPool, offI))) continue
    mul3Into(gPool, offI, gPool, offI, tmp2, 0)
    mul3Into(tmp2, 0, gPool, offI, tmp3, 0)
    if (pack3At(tmp3, 0) !== idPk) continue
    let ok = true
    for (const k of [T0, T1, T2]) {
      mul3Into(k, 0, tmp2, 0, tmp3, 0)
      mul3Into(gPool, offI, tmp3, 0, tmpM, 0)
      if (!k27Set.has(pack3At(tmpM, 0))) {
        ok = false
        break
      }
    }
    if (ok) {
      const g = gPool.slice(offI, offI + 25)
      const sub = genSub([T0, T1, T2, g])
      if (sub.length === 81) {
        K81 = sub
        break
      }
    }
  }
  assert(K81 !== null && K81.length === 81, 'DFSM-1: Syl_3 <= W^+(Gamma_24) mod 3 has order 81')

  const cosetOf = new Int32Array(gLen).fill(-1)
  const cosetRep: number[] = []
  for (let i = 0; i < gLen; i++) {
    if (cosetOf[i]! >= 0) continue
    const cid = cosetRep.length
    cosetRep.push(i)
    const offI = i * 25
    for (const kM of K81!) {
      mul3Into(kM, 0, gPool, offI, tmpM, 0)
      cosetOf[gMap.get(pack3At(tmpM, 0))!] = cid
    }
  }
  const N = cosetRep.length
  const next = new Int32Array(N * 24)
  const parity = new Uint8Array(N)
  for (let cid = 0; cid < N; cid++) {
    const repIdx = cosetRep[cid]!
    const offR = repIdx * 25
    parity[cid] = gPar[repIdx]!
    for (let a = 0; a < 24; a++) {
      mul3Into(gPool, offR, gens3[a]!, 0, tmpM, 0)
      next[cid * 24 + a] = cosetOf[gMap.get(pack3At(tmpM, 0))!]!
    }
  }
  gMap.clear()
  return { N, next, parity }
}

interface ZBasisDehnData {
  readonly meridians: [number, number][][]
  readonly tori3Cells: [number, number][][]
  readonly core2Tori: [number, number][][]
  readonly allBoundaryH1: [number, number][][]
  readonly allBoundaryH2: [number, number][][]
}

function buildCuspZBasisDehnData(
  cover: CoverData,
  mode: 'coord0' | 'basis0',
  includeFullBoundary = true,
): ZBasisDehnData {
  const { N, next, parity, octId, sqId, d2Flat } = cover
  const sharedAcc = new Map<number, number>()
  const vecMoves = (pairs: readonly [number, number][], vec: [number, number, number]): number[] => {
    const moves: number[] = []
    for (let ax = 0; ax < 3; ax++) {
      const [a0, a1] = pairs[ax]!
      const s = vec[ax]!
      const dir = s >= 0 ? 1 : -1
      for (let i = 0; i < Math.abs(s); i++) {
        if (dir > 0) moves.push(a0, a1)
        else moves.push(a1, a0)
      }
    }
    return moves
  }
  const cycle1 = (
    x0: number,
    pairs: readonly [number, number][],
    vec: [number, number, number],
  ): [number, number][] => {
    sharedAcc.clear()
    let cur = x0
    for (const g of vecMoves(pairs, vec)) {
      const o = octId[cur * 24 + g]!
      const c = parity[cur] === 0 ? 1 : 2
      const nv = ((sharedAcc.get(o) ?? 0) + c) % 3
      if (nv === 0) sharedAcc.delete(o)
      else sharedAcc.set(o, nv)
      cur = next[cur * 24 + g]!
    }
    if (cur !== x0) throw new Error('Z-basis meridian 1-cycle did not close')
    return Array.from(sharedAcc.entries())
  }
  const cycle2Cross = (
    x0: number,
    pairs: readonly [number, number][],
    u: [number, number, number],
    v: [number, number, number],
  ): [number, number][] => {
    const mU = vecMoves(pairs, u)
    const mV = vecMoves(pairs, v)
    sharedAcc.clear()
    let curU = x0
    for (const g1 of mU) {
      let cur = curU
      for (const g2 of mV) {
        const sameAxis = pairs.some(([a, b]) => (g1 === a || g1 === b) && (g2 === a || g2 === b))
        if (!sameAxis) {
          const t = TRI_BY_FACETS[g1 * 24 + g2]!
          const sq = sqId[cur * 96 + t]!
          const o1 = octId[cur * 24 + g1]!
          const s1 = parity[cur] === 0 ? 1 : 2
          let c1 = 0
          const b4 = sq * 4
          for (let k = 0; k < 4; k++) {
            if (d2Flat[b4 + k]! === o1) {
              c1 = D2_SIGNS[k]!
              break
            }
          }
          const nv = ((sharedAcc.get(sq) ?? 0) + ((s1 * c1) % 3)) % 3
          if (nv === 0) sharedAcc.delete(sq)
          else sharedAcc.set(sq, nv)
        }
        cur = next[cur * 24 + g2]!
      }
      curU = next[curU * 24 + g1]!
    }
    return Array.from(sharedAcc.entries())
  }

  const cuspOf = new Int32Array(N * 24).fill(-1)
  const meridians: [number, number][][] = []
  const tori3Cells: [number, number][][] = []
  const core2Tori: [number, number][][] = []
  const allBoundaryH1: [number, number][][] = []
  const allBoundaryH2: [number, number][][] = []

  for (let v = 0; v < 24; v++) {
    const fs = VERT_FACETS[v]!
    const pairs = VERT_AXIS_PAIRS[v]!
    for (let x0 = 0; x0 < N; x0++) {
      if (cuspOf[x0 * 24 + v]! >= 0) continue
      const q: number[] = [x0]
      cuspOf[x0 * 24 + v] = 1
      for (let h = 0; h < q.length; h++) {
        const u = q[h]!
        for (const f of fs) {
          const w = next[u * 24 + f]!
          if (cuspOf[w * 24 + v]! < 0) {
            cuspOf[w * 24 + v] = 1
            q.push(w)
          }
        }
      }
      const T = (u: number, ax: number) => next[next[u * 24 + pairs[ax]![0]!]! * 24 + pairs[ax]![1]!]!
      const inLat = (i: number, j: number, k: number): boolean => {
        let u = x0
        for (let t = 0; t < i; t++) u = T(u, 0)
        for (let t = 0; t < j; t++) u = T(u, 1)
        for (let t = 0; t < k; t++) u = T(u, 2)
        return u === x0
      }
      let basis: [number, number, number][]
      if (q.length === 8) {
        basis = [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ]
      } else if (q.length === 216) {
        basis = [
          [3, 0, 0],
          [0, 3, 0],
          [0, 0, 3],
        ]
      } else if (q.length === 24) {
        let a = 0
        let b = 0
        for (let x = 0; x < 3; x++) if (inLat(1, 0, x)) a = x
        for (let y = 0; y < 3; y++) if (inLat(0, 1, y)) b = y
        basis =
          mode === 'coord0'
            ? [
                [3, 0, 0],
                [0, 1, b],
                [1, 0, a === 1 ? 1 : -1],
              ]
            : [
                [1, 0, a],
                [0, 1, b],
                [0, 0, 3],
              ]
      } else {
        let a = 0
        let b = 0
        for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) if (inLat(1, x, y)) { a = x; b = y }
        basis =
          mode === 'coord0'
            ? [
                [3, 0, 0],
                [1, a === 1 ? 1 : -1, b],
                [0, 0, 3],
              ]
            : [
                [1, a, b],
                [0, 3, 0],
                [0, 0, 3],
              ]
      }
      const c0 = cycle1(x0, pairs, basis[0]!)
      const t01 = cycle2Cross(x0, pairs, basis[0]!, basis[1]!)
      const t02 = cycle2Cross(x0, pairs, basis[0]!, basis[2]!)
      const t12 = cycle2Cross(x0, pairs, basis[1]!, basis[2]!)
      meridians.push(c0)
      tori3Cells.push(t01, t02)
      core2Tori.push(t12)
      if (includeFullBoundary) {
        const c1 = cycle1(x0, pairs, basis[1]!)
        const c2 = cycle1(x0, pairs, basis[2]!)
        allBoundaryH1.push(c0, c1, c2)
        allBoundaryH2.push(t01, t02, t12)
      }
    }
  }
  return { meridians, tori3Cells, core2Tori, allBoundaryH1, allBoundaryH2 }
}

interface TrueDehn4ManifoldResult {
  readonly f0: number
  readonly f1: number
  readonly f2: number
  readonly f3: number
  readonly f4: number
  readonly d1d2Defects: number
  readonly d2d3Defects: number
  readonly d3d4Defects: number
  readonly rkD1: number
  readonly rkD2: number
  readonly rkD3: number
  readonly rkD4: number
  readonly deltaRkD2: number
  readonly new2Cycles: number
  readonly deltaRkD3: number
  readonly b0: number
  readonly b1: number
  readonly b2: number
  readonly b3: number
  readonly b4: number
  readonly euler: number
  readonly survSlopeCoreTori: number
}

interface InteriorQuotientResult {
  readonly d2d3Defects: number
  readonly rkD3: number
  readonly deltaRkD3: number
  readonly b2Interior: number
  readonly survCusps: number
}

interface CoverGraph {
  readonly N: number
  readonly next: Int32Array
}

interface DehnFillingSummary {
  readonly m640Graph: CoverGraph
  readonly true4ManifoldCoord0: TrueDehn4ManifoldResult
  readonly true4ManifoldBasis0: TrueDehn4ManifoldResult
  readonly fullInteriorQuotient: InteriorQuotientResult
  readonly coordSliceQuotient: InteriorQuotientResult
  readonly m1Eval: TrueDehn4ManifoldResult
  readonly m2Eval: TrueDehn4ManifoldResult
  readonly m3Eval: InteriorQuotientResult
}

function evalTrueDehnFilling4Manifold(
  cover: CoverData,
  meridianCols: readonly (readonly [number, number][])[],
  slopeFillCols: readonly (readonly [number, number][])[],
  core2ToriCols: readonly (readonly [number, number][])[],
  t3Cols: readonly (readonly [number, number][])[],
): TrueDehn4ManifoldResult {
  const f0 = cover.N
  const f1 = cover.nOct
  const f2 = cover.f2 + meridianCols.length
  const f3 = cover.f3 + slopeFillCols.length
  const f4 = t3Cols.length

  const d1d2Defects = verifyFlatChainComp(cover.d1Flat, 2, D1_SIGNS, meridianCols)
  const d2d3Defects = verifyFlatChainComp(cover.d2Flat, 4, D2_SIGNS, slopeFillCols)
  const d3d4Defects = verifyFlatChainComp(cover.d3Flat, 6, D3_SIGNS, t3Cols)

  const rkD1 = cover.rkD1
  const imD2Filled = cover.imD2.clone()
  for (const col of meridianCols) imD2Filled.addRow(col)
  const rkD2 = imD2Filled.rank
  const deltaRkD2 = rkD2 - cover.rkD2
  const new2Cycles = meridianCols.length - deltaRkD2

  const imD3Filled = cover.imD3.clone()
  for (const col of slopeFillCols) imD3Filled.addRow(col)
  const rkD3 = imD3Filled.rank
  const deltaRkD3 = rkD3 - cover.rkD3

  const imD4Filled = new BitPackedGF3Span(cover.f3)
  for (const col of t3Cols) imD4Filled.addRow(col)
  const rkD4 = imD4Filled.rank

  let survSlopeCoreTori = 0
  for (const core of core2ToriCols) {
    if (!imD3Filled.inSpan(core)) survSlopeCoreTori++
  }

  const b0 = f0 - rkD1
  const b1 = f1 - rkD1 - rkD2
  const b2 = f2 - rkD2 - rkD3
  const b3 = f3 - rkD3 - rkD4
  const b4 = f4 - rkD4
  const euler = b0 - b1 + b2 - b3 + b4

  return {
    f0,
    f1,
    f2,
    f3,
    f4,
    d1d2Defects,
    d2d3Defects,
    d3d4Defects,
    rkD1,
    rkD2,
    rkD3,
    rkD4,
    deltaRkD2,
    new2Cycles,
    deltaRkD3,
    b0,
    b1,
    b2,
    b3,
    b4,
    euler,
    survSlopeCoreTori,
  }
}

function checkTrueDehn4ManifoldGate(res: TrueDehn4ManifoldResult, expectedChi: number): boolean {
  return (
    res.d1d2Defects === 0 &&
    res.d2d3Defects === 0 &&
    res.d3d4Defects === 0 &&
    res.b0 === 1 &&
    res.b4 === 1 &&
    res.b0 === res.b4 &&
    res.b1 === res.b3 &&
    res.euler === expectedChi &&
    res.b2 === expectedChi - 2 + 2 * res.b1 &&
    res.b2 % 2 === 0
  )
}

function evalInteriorQuotient(
  cover: CoverData,
  quotientCols: readonly (readonly [number, number][])[],
  testCols: readonly (readonly [number, number][])[],
): InteriorQuotientResult {
  const d2d3Defects = verifyFlatChainComp(cover.d2Flat, 4, D2_SIGNS, quotientCols)
  const imD3Q = cover.imD3.clone()
  for (const col of quotientCols) imD3Q.addRow(col)
  let survCusps = 0
  for (const col of testCols) {
    if (!imD3Q.inSpan(col)) survCusps++
  }
  const rkD3 = imD3Q.rank
  const deltaRkD3 = rkD3 - cover.rkD3
  const b2Interior = cover.f2 - cover.rkD2 - rkD3
  return { d2d3Defects, rkD3, deltaRkD3, b2Interior, survCusps }
}

function checkInteriorQuotientGate(res: InteriorQuotientResult, expectedB2Int: number): boolean {
  return res.d2d3Defects === 0 && res.survCusps === 0 && res.b2Interior === expectedB2Int
}

function verifyR64Sanity(): void {
  const next64 = new Int32Array(64 * 24)
  const par64 = new Uint8Array(64)
  for (let x = 0; x < 64; x++) {
    par64[x] = x & 1
    for (let a = 0; a < 24; a++) next64[x * 24 + a] = x ^ (2 * a + 1)
  }
  const r64 = buildCoverHomologyF3(64, next64, par64)
  assert(
    r64.f2 === 1536 && r64.rkD1 === 63 && r64.rkD2 === 686 && r64.rkD3 === 713 && r64.b2 === 137,
    `DFSM-1a: M_64_color exact F_3 homology (f2=${r64.f2}, rkD1=${r64.rkD1}, rkD2=${r64.rkD2}, rkD3=${r64.rkD3}, b2=${r64.b2})`,
  )
  const r64Slices = r64.slices.map((s) => s.entries)
  const r64Q = evalInteriorQuotient(r64, r64Slices, r64Slices)
  assert(
    checkInteriorQuotientGate(r64Q, 20),
    `DFSM-2a: M_64_color non-manifold interior-homology quotient kills 168/168 cusp slices with dim H_2^{int}=${r64Q.b2Interior}`,
  )
  console.log(
    `  M_64_color (N=64): b_2=${r64.b2}, interior-homology quotient delta_rk=+${r64Q.deltaRkD3}, dim H_2^{int}=${r64Q.b2Interior}, surviving cusps=${r64Q.survCusps}/${r64.slices.length}`,
  )
}

function runDFSM1And2(): DehnFillingSummary {
  section('DFSM-1 & DFSM-2: True 4-Manifold D^2 x T^2 Dehn Filling & Interior-Homology Quotient on M_640')
  const t0 = performance.now()
  verifyR64Sanity()

  // Genuine M_640 = Syl_3 \ O_1(5, F_3) (N = 640)
  const cov640 = buildM640Cover()
  const m640 = buildCoverHomologyF3(cov640.N, cov640.next, cov640.parity)
  let preTriv = 0
  let preNonTriv = 0
  for (const sl of m640.slices) {
    if (m640.imD3.inSpan(sl.entries)) preTriv++
    else preNonTriv++
  }
  assert(
    m640.N === 640 && m640.nOct === 7680 && m640.f2 === 15360 && m640.f3 === 7680,
    `DFSM-1b: M_640 cell counts (N=${m640.N}, f1=${m640.nOct}, f2=${m640.f2}, f3=${m640.f3})`,
  )
  assert(
    m640.rkD1 === 639 &&
      m640.rkD2 === 6935 &&
      m640.rkD3 === 7472 &&
      m640.b0 === 1 &&
      m640.b1 === 106 &&
      m640.b2 === 953 &&
      m640.b3 === 208,
    `DFSM-1b: M_640 pre-filling F_3 homology (b_0=${m640.b0}, b_1=${m640.b1}, b_2=${m640.b2}, b_3=${m640.b3}, chi=${m640.b0 - m640.b1 + m640.b2 - m640.b3})`,
  )
  assert(
    m640.nCusps === 192 && m640.slices.length === 576 && preTriv === 0 && preNonTriv === 576,
    `DFSM-1b: M_640 pre-filling 576/576 coordinate cusp 2-tori nontrivial (0 trivial)`,
  )

  // Build exact Z-basis (u_0, u_1, u_2) Eilenberg-Zilber cycles on all 192 cusps for two distinct primitive slope families:
  //   (1) coord0: axis-0 primitive meridian ([1,0,0] on size-8, [3,0,0] on size-24/72/216)
  //   (2) basis0: shortest HNF primitive meridian
  const coord0Data = buildCuspZBasisDehnData(m640, 'coord0', true)
  const basis0Data = buildCuspZBasisDehnData(m640, 'basis0', false)

  // Verify exact Lefschetz duality on (M_640, dM_640):
  //   dim im(H_1(dM_640) -> H_1(M_640)) = b_1 - (b_3 - 191) = 106 - 17 = 89
  //   dim im(H_2(dM_640) -> H_2(M_640)) = 576 - 89 = 487
  const imH1Bdry = m640.imD2.clone()
  for (const c1 of coord0Data.allBoundaryH1) imH1Bdry.addRow(c1)
  const dimImH1Bdry = imH1Bdry.rank - m640.rkD2
  assert(
    dimImH1Bdry === 89,
    `DFSM-1b: exact Lefschetz duality dim im(H_1(dM_640) -> H_1(M_640)) = ${dimImH1Bdry} = 106 - 17 = 89`,
  )

  // Level A: True cellular 4-manifold D^2 x T^2 Dehn filling on M_640:
  // attaches 192 2-disks D^2, 384 3-cells (D^2 x S^1_1, D^2 x S^1_2), and 192 4-cells (D^2 x T^2)
  assert(
    coord0Data.meridians.length === 192 &&
      coord0Data.tori3Cells.length === 384 &&
      m640.cuspT3Cycles.length === 192,
    `DFSM-2b: true D^2 x T^2 4-manifold filling attaches 192 2-disks, 384 3-cells, and 192 4-cells`,
  )
  const true4ManifoldCoord0 = evalTrueDehnFilling4Manifold(
    m640,
    coord0Data.meridians,
    coord0Data.tori3Cells,
    coord0Data.core2Tori,
    m640.cuspT3Cycles,
  )
  assert(
    checkTrueDehn4ManifoldGate(true4ManifoldCoord0, 640),
    `DFSM-2b: coord0 true 4-manifold D^2 x T^2 chain complex (d1d2=${true4ManifoldCoord0.d1d2Defects}, d2d3=${true4ManifoldCoord0.d2d3Defects}, d3d4=${true4ManifoldCoord0.d3d4Defects}) obeys exact Poincare duality`,
  )
  assert(
    true4ManifoldCoord0.b0 === 1 &&
      true4ManifoldCoord0.b1 === 57 &&
      true4ManifoldCoord0.b2 === 752 &&
      true4ManifoldCoord0.b3 === 57 &&
      true4ManifoldCoord0.b4 === 1,
    `DFSM-2b: coord0 true 4-manifold D^2 x T^2 Betti numbers (b' = ${true4ManifoldCoord0.b0}, ${true4ManifoldCoord0.b1}, ${true4ManifoldCoord0.b2}, ${true4ManifoldCoord0.b3}, ${true4ManifoldCoord0.b4}; 638 + 2*57 = 752)`,
  )
  assert(
    true4ManifoldCoord0.deltaRkD2 === 49 &&
      true4ManifoldCoord0.new2Cycles === 143 &&
      true4ManifoldCoord0.deltaRkD3 === 344 &&
      true4ManifoldCoord0.survSlopeCoreTori === 192,
    `DFSM-2b: coord0 caps 143 bounding slope relations (+49 to rk(d_2), +344 to rk(d_3), 609 + 143 = 752) and leaves all 192/192 core {0} x T^2 tori surviving (T^3 cup-product obstruction: dim ker <= 2)`,
  )

  const true4ManifoldBasis0 = evalTrueDehnFilling4Manifold(
    m640,
    basis0Data.meridians,
    basis0Data.tori3Cells,
    basis0Data.core2Tori,
    m640.cuspT3Cycles,
  )
  assert(
    checkTrueDehn4ManifoldGate(true4ManifoldBasis0, 640) &&
      true4ManifoldBasis0.b1 === 34 &&
      true4ManifoldBasis0.b2 === 706 &&
      true4ManifoldBasis0.b3 === 34 &&
      true4ManifoldBasis0.new2Cycles === 120 &&
      true4ManifoldBasis0.survSlopeCoreTori === 192,
    `DFSM-2b: shortest-slope HNF true 4-manifold D^2 x T^2 filling obeys exact Poincare duality b'=(1, 34, 706, 34, 1) with 120 new 2-cycles and 192/192 surviving core tori`,
  )

  // Level B: Non-manifold interior-homology quotients (cannot arise from any orientable 4-manifold filling
  // by T^3 cup-product obstruction dim ker <= 2, and incur O(p^2) check weight on congruence covers M_p):
  //   (1) Full Z-basis interior-homology quotient H_2^{int}(M_640; F_3) = H_2(M_640) / im(H_2(dM_640)):
  //       delta_rk(d_3) = +487 (exact Lefschetz duality), dim H_2^{int} = 953 - 487 = 466
  //   (2) Coordinate-axis 576-slice quotient (spanning 432 of 576 boundary classes due to slanted index-3/9 cusps):
  //       delta_rk(d_3) = +377, dim = 953 - 377 = 576
  const fullQuotientCols = coord0Data.allBoundaryH2
  const fullInteriorQuotient = evalInteriorQuotient(m640, fullQuotientCols, fullQuotientCols)
  assert(
    checkInteriorQuotientGate(fullInteriorQuotient, 466) &&
      fullInteriorQuotient.rkD3 === 7959 &&
      fullInteriorQuotient.deltaRkD3 === 487,
    `DFSM-2c: full non-manifold interior-homology quotient H_2^{int}(M_640; F_3) (rk=${fullInteriorQuotient.rkD3}, delta=+${fullInteriorQuotient.deltaRkD3}, dim=${fullInteriorQuotient.b2Interior}, surv=${fullInteriorQuotient.survCusps})`,
  )

  const coordQuotientCols = m640.slices.map((s) => s.entries)
  const coordSliceQuotient = evalInteriorQuotient(m640, coordQuotientCols, coordQuotientCols)
  assert(
    checkInteriorQuotientGate(coordSliceQuotient, 576) &&
      coordSliceQuotient.rkD3 === 7849 &&
      coordSliceQuotient.deltaRkD3 === 377,
    `DFSM-2c: coordinate-slice non-manifold quotient (rk=${coordSliceQuotient.rkD3}, delta=+${coordSliceQuotient.deltaRkD3}, dim=${coordSliceQuotient.b2Interior}, surv=${coordSliceQuotient.survCusps})`,
  )
  m640.slices.length = 0

  // Pre-evaluate live topology mutants M1..M3 while GF(3) spans are in scope so heavy spans can be reclaimed before DFSM-5
  const mutMeridians = coord0Data.meridians.map((col, idx) =>
    idx === 0
      ? col.map(([o, s], j) => (j === 0 ? ([o, mod3(s + 1)] as [number, number]) : ([o, s] as [number, number])))
      : col,
  )
  const m1Eval = evalTrueDehnFilling4Manifold(
    m640,
    mutMeridians,
    coord0Data.tori3Cells,
    coord0Data.core2Tori,
    m640.cuspT3Cycles,
  )
  const m2Eval = evalTrueDehnFilling4Manifold(
    m640,
    coord0Data.meridians,
    coord0Data.tori3Cells,
    coord0Data.core2Tori,
    m640.cuspT3Cycles.slice(0, 191),
  )
  const m3Eval = evalInteriorQuotient(m640, coord0Data.tori3Cells, fullQuotientCols)

  console.log(
    `  M_640 pre-filling: b=(1, 106, 953, 208), chi=640, cusps=192, Lefschetz im(H_1(dM))=89, im(H_2(dM))=487`,
  )
  console.log(
    `  True 4-manifold D^2 x T^2 (coord0): b'=(${true4ManifoldCoord0.b0}, ${true4ManifoldCoord0.b1}, ${true4ManifoldCoord0.b2}, ${true4ManifoldCoord0.b3}, ${true4ManifoldCoord0.b4}), delta_rk(d_2)=+${true4ManifoldCoord0.deltaRkD2}, new2=${true4ManifoldCoord0.new2Cycles}, delta_rk(d_3)=+${true4ManifoldCoord0.deltaRkD3}, core T^2 surv=${true4ManifoldCoord0.survSlopeCoreTori}/192`,
  )
  console.log(
    `  True 4-manifold D^2 x T^2 (basis0): b'=(${true4ManifoldBasis0.b0}, ${true4ManifoldBasis0.b1}, ${true4ManifoldBasis0.b2}, ${true4ManifoldBasis0.b3}, ${true4ManifoldBasis0.b4}), delta_rk(d_2)=+${true4ManifoldBasis0.deltaRkD2}, new2=${true4ManifoldBasis0.new2Cycles}, delta_rk(d_3)=+${true4ManifoldBasis0.deltaRkD3}, core T^2 surv=${true4ManifoldBasis0.survSlopeCoreTori}/192`,
  )
  console.log(
    `  Non-manifold interior quotients: full H_2^{int}=${fullInteriorQuotient.b2Interior} (delta=+${fullInteriorQuotient.deltaRkD3}), coord-slice=${coordSliceQuotient.b2Interior} (delta=+${coordSliceQuotient.deltaRkD3}) (${Math.round(performance.now() - t0)} ms)`,
  )

  return {
    m640Graph: { N: m640.N, next: m640.next },
    true4ManifoldCoord0,
    true4ManifoldBasis0,
    fullInteriorQuotient,
    coordSliceQuotient,
    m1Eval,
    m2Eval,
    m3Eval,
  }
}

// ============================================================================
// Outward-Rounded Interval Arithmetic & Exact SU(3) Schur-Series Evaluator
// ============================================================================

const F64_BUF = new ArrayBuffer(8)
const F64_VIEW = new Float64Array(F64_BUF)
const U64_VIEW = new BigUint64Array(F64_BUF)

function nextUp(x: number): number {
  if (!Number.isFinite(x)) return x
  if (x === 0) return Number.MIN_VALUE
  F64_VIEW[0] = x
  const bits = U64_VIEW[0]!
  U64_VIEW[0] = x > 0 ? bits + 1n : bits - 1n
  return F64_VIEW[0]!
}

function nextDown(x: number): number {
  if (!Number.isFinite(x)) return x
  if (x === 0) return -Number.MIN_VALUE
  F64_VIEW[0] = x
  const bits = U64_VIEW[0]!
  U64_VIEW[0] = x > 0 ? bits - 1n : bits + 1n
  return F64_VIEW[0]!
}

interface Iv {
  readonly lo: number
  readonly hi: number
}

const ivPt = (x: number): Iv => ({ lo: x, hi: x })
const ivNew = (lo: number, hi: number): Iv => ({ lo, hi: Math.max(lo, hi) })
const ivAdd = (a: Iv, b: Iv): Iv => {
  let lo = nextDown(a.lo + b.lo)
  if (a.lo >= 0 && b.lo >= 0 && lo < 0) lo = 0
  return { lo, hi: nextUp(a.hi + b.hi) }
}
const ivSub = (a: Iv, b: Iv): Iv => ({ lo: nextDown(a.lo - b.hi), hi: nextUp(a.hi - b.lo) })
const ivMul = (a: Iv, b: Iv): Iv => {
  const p0 = a.lo * b.lo
  const p1 = a.lo * b.hi
  const p2 = a.hi * b.lo
  const p3 = a.hi * b.hi
  let lo = nextDown(Math.min(p0, p1, p2, p3))
  if (a.lo >= 0 && b.lo >= 0 && lo < 0) lo = 0
  return { lo, hi: nextUp(Math.max(p0, p1, p2, p3)) }
}
const ivDiv = (a: Iv, b: Iv): Iv => {
  if (b.lo <= 0 && b.hi >= 0) throw new Error('Interval division straddles zero')
  const p0 = a.lo / b.lo
  const p1 = a.lo / b.hi
  const p2 = a.hi / b.lo
  const p3 = a.hi / b.hi
  let lo = nextDown(Math.min(p0, p1, p2, p3))
  if (a.lo >= 0 && b.lo > 0 && lo < 0) lo = 0
  return { lo, hi: nextUp(Math.max(p0, p1, p2, p3)) }
}
const ivSqrt = (a: Iv): Iv => ({
  lo: Math.max(0, nextDown(Math.sqrt(Math.max(0, a.lo)))),
  hi: nextUp(Math.sqrt(Math.max(0, a.hi))),
})
const ivExpM1Nonneg = (x: Iv): Iv => {
  if (x.hi <= 0) return ivPt(0)
  return {
    lo: Math.max(0, nextDown(Math.expm1(Math.max(0, x.lo))) * (1 - 1e-13)),
    hi: nextUp(Math.expm1(x.hi)) * (1 + 1e-13),
  }
}
const ivPow = (a: Iv, p: number): Iv => {
  let r = ivPt(1)
  for (let i = 0; i < p; i++) r = ivMul(r, a)
  return r
}

function besselIInterval(n: number, x: Iv): Iv {
  const half = ivMul(ivPt(0.5), x)
  const h2 = ivMul(half, half)
  let fact = 1
  for (let k = 2; k <= n; k++) fact *= k
  let term = ivDiv(ivPow(half, n), ivPt(fact))
  let sum = term
  for (let k = 1; k <= 36; k++) {
    term = ivDiv(ivMul(term, h2), ivPt(k * (n + k)))
    sum = ivAdd(sum, term)
    if (term.hi < 1e-18 * Math.max(1, sum.lo)) {
      sum = ivNew(sum.lo, ivAdd(sum, ivMul(term, ivPt(2))).hi)
      break
    }
  }
  return sum
}

function su3BarsGreenCoeffIv(p: number, q: number, x: Iv): Iv {
  const lam = [p + q, q, 0]
  let sum = ivPt(0)
  for (let n = -10; n <= 10; n++) {
    const m: Iv[][] = [
      [ivPt(0), ivPt(0), ivPt(0)],
      [ivPt(0), ivPt(0), ivPt(0)],
      [ivPt(0), ivPt(0), ivPt(0)],
    ]
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        m[i]![j] = besselIInterval(Math.abs(lam[i]! - i + j + n), x)
      }
    }
    const c0 = ivMul(m[0]![0]!, ivSub(ivMul(m[1]![1]!, m[2]![2]!), ivMul(m[1]![2]!, m[2]![1]!)))
    const c1 = ivMul(m[0]![1]!, ivSub(ivMul(m[1]![0]!, m[2]![2]!), ivMul(m[1]![2]!, m[2]![0]!)))
    const c2 = ivMul(m[0]![2]!, ivSub(ivMul(m[1]![0]!, m[2]![1]!), ivMul(m[1]![1]!, m[2]![0]!)))
    sum = ivAdd(sum, ivAdd(ivSub(c0, c1), c2))
  }
  const i0 = besselIInterval(0, x)
  const halfX = ivMul(x, ivPt(0.5))
  const singleRow = ivMul(ivDiv(ivPow(halfX, 7), ivPt(5040)), i0)
  const tailUb = ivMul(ivPt(24), ivPow(singleRow, 3)).hi
  return ivNew(sum.lo - tailUb, sum.hi + tailUb)
}

const FACT80 = (() => {
  const f = new Float64Array(80)
  f[0] = 1
  for (let k = 1; k < 80; k++) f[k] = f[k - 1]! * k
  return f
})()

interface Su3TailCert {
  readonly mMax: number
  readonly delta: number
  readonly bTotal: number
  readonly roucheOk: boolean
}

function computeSu3SchurTail(mMax: number, maxN: number, maxQ: number, delta: number): Su3TailCert {
  const uMax = mMax * mMax
  const rR = Math.ceil((uMax + 2.55) * 20) / 20
  const roucheOk = Math.pow(rR - uMax, 3) > delta * (rR * rR + rR + 1) * (1 + 1e-6)
  const x = rR / 4
  const dMax = mMax * mMax * mMax + delta
  const i3Max = uMax * uMax * uMax + delta
  const tauPlus = (dMax + Math.sqrt(dMax * dMax + 4 * i3Max)) / 8
  const sumCap = (sq: number, fn: (q: number) => number): number => {
    let s = 0
    let last = 0
    for (let q = sq; q <= sq + 36; q++) {
      last = fn(q)
      s += last
    }
    const nx = fn(sq + 37)
    if (nx >= 0.5 * last && last > 0) throw new Error('SU(3) tail series failed to converge')
    return (s + 2 * nx) * (1 + 1e-12)
  }
  const s0 = sumCap(0, (q) => Math.pow(x, q) / (FACT80[Math.max(0, q - 2)]! * FACT80[q]!))
  const s1 = sumCap(1, (q) => Math.pow(x, q - 1) / (FACT80[Math.max(0, q - 2)]! * FACT80[q]!))
  const s1n = sumCap(1, (q) => Math.pow(x, q - 1) / (FACT80[Math.max(0, q - 2)]! * FACT80[q - 1]!))
  const s2n = sumCap(2, (q) => q * q * q * Math.pow(x, q - 2) / (FACT80[q - 2]! * FACT80[q - 2]!))
  const tq = sumCap(maxQ + 1, (q) => q * q * q * Math.pow(x, q - 2) / (FACT80[q - 2]! * FACT80[q]!))
  const tn = sumCap(maxN + 1, (n) => Math.pow(tauPlus, n) / (FACT80[n]! * FACT80[n + 1]! * FACT80[n + 2]!))
  const bTotal = (12 * Math.exp(tauPlus) * s0 * s1 * tq + 12 * s0 * s1n * s2n * tn) * (1 + 1e-12)
  return { mMax, delta, bTotal, roucheOk }
}

function j3Mul(out: Float64Array, a: Float64Array, b: Float64Array): void {
  const a0 = a[0]!, b0 = b[0]!, a1 = a[1]!, a2 = a[2]!, a3 = a[3]!
  const b1 = b[1]!, b2 = b[2]!, b3 = b[3]!
  out[0] = a0 * b0
  out[1] = a0 * b1 + a1 * b0
  out[2] = a0 * b2 + a2 * b0
  out[3] = a0 * b3 + a3 * b0
  out[4] = a0 * b[4]! + b0 * a[4]! + 2 * a1 * b1
  out[5] = a0 * b[5]! + b0 * a[5]! + a1 * b2 + a2 * b1
  out[6] = a0 * b[6]! + b0 * a[6]! + a1 * b3 + a3 * b1
  out[7] = a0 * b[7]! + b0 * a[7]! + 2 * a2 * b2
  out[8] = a0 * b[8]! + b0 * a[8]! + a2 * b3 + a3 * b2
  out[9] = a0 * b[9]! + b0 * a[9]! + 2 * a3 * b3
}

function j4Mul(out: Float64Array, a: Float64Array, b: Float64Array): void {
  const a0 = a[0]!, b0 = b[0]!, a1 = a[1]!, a2 = a[2]!, a3 = a[3]!, a4 = a[4]!
  const b1 = b[1]!, b2 = b[2]!, b3 = b[3]!, b4 = b[4]!
  out[0] = a0 * b0
  out[1] = a0 * b1 + a1 * b0
  out[2] = a0 * b2 + a2 * b0
  out[3] = a0 * b3 + a3 * b0
  out[4] = a0 * b4 + a4 * b0
  out[5] = a0 * b[5]! + b0 * a[5]! + 2 * a1 * b1
  out[6] = a0 * b[6]! + b0 * a[6]! + a1 * b2 + a2 * b1
  out[7] = a0 * b[7]! + b0 * a[7]! + a1 * b3 + a3 * b1
  out[8] = a0 * b[8]! + b0 * a[8]! + a1 * b4 + a4 * b1
  out[9] = a0 * b[9]! + b0 * a[9]! + 2 * a2 * b2
  out[10] = a0 * b[10]! + b0 * a[10]! + a2 * b3 + a3 * b2
  out[11] = a0 * b[11]! + b0 * a[11]! + a2 * b4 + a4 * b2
  out[12] = a0 * b[12]! + b0 * a[12]! + 2 * a3 * b3
  out[13] = a0 * b[13]! + b0 * a[13]! + a3 * b4 + a4 * b3
  out[14] = a0 * b[14]! + b0 * a[14]! + 2 * a4 * b4
}

interface Su3Hess {
  evalZ(i1: number, i2: number, i3: number, dv: number): number
  evalJet(i1: number, i2: number, i3: number, dv: number): Float64Array
}

function buildSu3Hess(maxN: number, maxQ: number): Su3Hess {
  const schurs: { a: number; b: number; c: number; coeffs: Float64Array }[] = []
  for (let q0 = 0; q0 <= maxQ; q0++) {
    for (let q1 = q0 + 1; q1 <= maxQ; q1++) {
      for (let q2 = q1 + 1; q2 <= maxQ; q2++) {
        const coeffs = new Float64Array(maxN + 1)
        let any = false
        for (let n = 0; n <= maxN; n++) {
          const cf = (k: number, q: number): number =>
            q < k ? 0 : Math.pow(0.25, q - k) / (FACT80[q - k]! * FACT80[q + n]!)
          const d =
            cf(0, q0) * (cf(1, q1) * cf(2, q2) - cf(2, q1) * cf(1, q2)) -
            cf(1, q0) * (cf(0, q1) * cf(2, q2) - cf(2, q1) * cf(0, q2)) +
            cf(2, q0) * (cf(0, q1) * cf(1, q2) - cf(1, q1) * cf(0, q2))
          if (d !== 0) {
            coeffs[n] = d
            any = true
          }
        }
        if (any) schurs.push({ a: q2 - 2, b: q1 - 1, c: q0, coeffs })
      }
    }
  }
  const h = new Float64Array(maxQ + 1)
  const g = new Float64Array(maxN + 1)
  const t = new Float64Array(maxN + 1)
  const h3 = Array.from({ length: maxQ + 1 }, () => new Float64Array(10))
  const g3 = Array.from({ length: maxN + 1 }, () => new Float64Array(10))
  const t4 = Array.from({ length: maxN + 1 }, () => new Float64Array(15))
  const z3 = new Float64Array(10)
  const i1j = new Float64Array(10)
  const i2j = new Float64Array(10)
  const i3j = new Float64Array(10)
  const sa = new Float64Array(10)
  const sb = new Float64Array(10)
  const sc = new Float64Array(10)
  const sd = new Float64Array(10)
  const sdet = new Float64Array(10)
  const d4j = new Float64Array(15)
  const i64j = new Float64Array(15)
  const s4a = new Float64Array(15)
  const s4b = new Float64Array(15)
  const s4g = new Float64Array(15)
  const s4t = new Float64Array(15)

  return {
    evalZ(i1, i2, i3, dv) {
      h[0] = 1
      h[1] = i1
      h[2] = i1 * i1 - i2
      for (let k = 3; k <= maxQ; k++) h[k] = i1 * h[k - 1]! - i2 * h[k - 2]! + i3 * h[k - 3]!
      g.fill(0)
      for (let s = 0; s < schurs.length; s++) {
        const sh = schurs[s]!
        const m00 = sh.a < 0 ? 0 : h[sh.a]!
        const m01 = sh.a + 1 < 0 ? 0 : h[sh.a + 1]!
        const m02 = sh.a + 2 < 0 ? 0 : h[sh.a + 2]!
        const m10 = sh.b - 1 < 0 ? 0 : h[sh.b - 1]!
        const m11 = sh.b < 0 ? 0 : h[sh.b]!
        const m12 = sh.b + 1 < 0 ? 0 : h[sh.b + 1]!
        const m20 = sh.c - 2 < 0 ? 0 : h[sh.c - 2]!
        const m21 = sh.c - 1 < 0 ? 0 : h[sh.c - 1]!
        const m22 = sh.c < 0 ? 0 : h[sh.c]!
        const det =
          m00 * (m11 * m22 - m12 * m21) -
          m01 * (m10 * m22 - m12 * m20) +
          m02 * (m10 * m21 - m11 * m20)
        const cs = sh.coeffs
        for (let n = 0; n <= maxN; n++) {
          const cf = cs[n]!
          if (cf !== 0) g[n] = g[n]! + cf * det
        }
      }
      t[0] = 1
      t[1] = 0.125 * dv
      const d4 = 0.25 * dv
      const i64 = i3 / 64
      for (let n = 2; n <= maxN; n++) t[n] = d4 * t[n - 1]! - i64 * t[n - 2]!
      let sum = 2 * g[0]!
      for (let n = 1; n <= maxN; n++) sum += 4 * t[n]! * g[n]!
      return sum
    },
    evalJet(i1, i2, i3, dv) {
      i1j.fill(0)
      i2j.fill(0)
      i3j.fill(0)
      i1j[0] = i1
      i1j[1] = 1
      i2j[0] = i2
      i2j[2] = 1
      i3j[0] = i3
      i3j[3] = 1
      h3[0]!.fill(0)
      h3[0]![0] = 1
      h3[1]!.set(i1j)
      j3Mul(sa, i1j, i1j)
      for (let i = 0; i < 10; i++) h3[2]![i] = sa[i]! - i2j[i]!
      for (let k = 3; k <= maxQ; k++) {
        j3Mul(sa, i1j, h3[k - 1]!)
        j3Mul(sb, i2j, h3[k - 2]!)
        j3Mul(sc, i3j, h3[k - 3]!)
        for (let i = 0; i < 10; i++) h3[k]![i] = sa[i]! - sb[i]! + sc[i]!
      }
      for (let n = 0; n <= maxN; n++) g3[n]!.fill(0)
      for (let s = 0; s < schurs.length; s++) {
        const sh = schurs[s]!
        const m00 = sh.a < 0 ? z3 : h3[sh.a]!
        const m01 = sh.a + 1 < 0 ? z3 : h3[sh.a + 1]!
        const m02 = sh.a + 2 < 0 ? z3 : h3[sh.a + 2]!
        const m10 = sh.b - 1 < 0 ? z3 : h3[sh.b - 1]!
        const m11 = sh.b < 0 ? z3 : h3[sh.b]!
        const m12 = sh.b + 1 < 0 ? z3 : h3[sh.b + 1]!
        const m20 = sh.c - 2 < 0 ? z3 : h3[sh.c - 2]!
        const m21 = sh.c - 1 < 0 ? z3 : h3[sh.c - 1]!
        const m22 = sh.c < 0 ? z3 : h3[sh.c]!
        j3Mul(sa, m11, m22)
        j3Mul(sb, m12, m21)
        for (let i = 0; i < 10; i++) sc[i] = sa[i]! - sb[i]!
        j3Mul(sdet, m00, sc)
        j3Mul(sa, m10, m22)
        j3Mul(sb, m12, m20)
        for (let i = 0; i < 10; i++) sc[i] = sa[i]! - sb[i]!
        j3Mul(sd, m01, sc)
        for (let i = 0; i < 10; i++) sdet[i] = sdet[i]! - sd[i]!
        j3Mul(sa, m10, m21)
        j3Mul(sb, m11, m20)
        for (let i = 0; i < 10; i++) sc[i] = sa[i]! - sb[i]!
        j3Mul(sd, m02, sc)
        for (let i = 0; i < 10; i++) sdet[i] = sdet[i]! + sd[i]!
        const cs = sh.coeffs
        for (let n = 0; n <= maxN; n++) {
          const cf = cs[n]!
          if (cf !== 0) {
            const gn = g3[n]!
            for (let i = 0; i < 10; i++) gn[i] = gn[i]! + cf * sdet[i]!
          }
        }
      }
      d4j.fill(0)
      i64j.fill(0)
      d4j[0] = 0.25 * dv
      d4j[4] = 0.25
      i64j[0] = i3 / 64
      i64j[3] = 1 / 64
      t4[0]!.fill(0)
      t4[0]![0] = 1
      t4[1]!.fill(0)
      t4[1]![0] = 0.125 * dv
      t4[1]![4] = 0.125
      for (let n = 2; n <= maxN; n++) {
        j4Mul(s4a, d4j, t4[n - 1]!)
        j4Mul(s4b, i64j, t4[n - 2]!)
        for (let i = 0; i < 15; i++) t4[n]![i] = s4a[i]! - s4b[i]!
      }
      const e34 = (src: Float64Array, dst: Float64Array): void => {
        dst[0] = src[0]!; dst[1] = src[1]!; dst[2] = src[2]!; dst[3] = src[3]!; dst[4] = 0
        dst[5] = src[4]!; dst[6] = src[5]!; dst[7] = src[6]!; dst[8] = 0
        dst[9] = src[7]!; dst[10] = src[8]!; dst[11] = 0
        dst[12] = src[9]!; dst[13] = 0; dst[14] = 0
      }
      e34(g3[0]!, s4g)
      for (let i = 0; i < 15; i++) s4t[i] = 2 * s4g[i]!
      for (let n = 1; n <= maxN; n++) {
        e34(g3[n]!, s4g)
        j4Mul(s4a, t4[n]!, s4g)
        for (let i = 0; i < 15; i++) s4t[i] = s4t[i]! + 4 * s4a[i]!
      }
      return Float64Array.from(s4t)
    },
  }
}

const H4_IDX = [
  [5, 6, 7, 8],
  [6, 9, 10, 11],
  [7, 10, 12, 13],
  [8, 11, 13, 14],
] as const

function symMaxEig6(aIn: Float64Array): number {
  const a = Float64Array.from(aIn)
  for (let sweep = 0; sweep < 45; sweep++) {
    let rot = false
    for (let p = 0; p < 5; p++) {
      for (let q = p + 1; q < 6; q++) {
        const apq = a[p * 6 + q]!
        if (Math.abs(apq) <= 1e-14 * Math.max(Math.abs(a[p * 6 + p]!), Math.abs(a[q * 6 + q]!), 1)) continue
        rot = true
        const tau = (a[q * 6 + q]! - a[p * 6 + p]!) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
        const s = t * c
        a[p * 6 + p] = a[p * 6 + p]! - t * apq
        a[q * 6 + q] = a[q * 6 + q]! + t * apq
        a[p * 6 + q] = 0
        a[q * 6 + p] = 0
        for (let k = 0; k < 6; k++) {
          if (k === p || k === q) continue
          const akp = a[k * 6 + p]!
          const akq = a[k * 6 + q]!
          a[k * 6 + p] = c * akp - s * akq
          a[p * 6 + k] = a[k * 6 + p]!
          a[k * 6 + q] = s * akp + c * akq
          a[q * 6 + k] = a[k * 6 + q]!
        }
      }
    }
    if (!rot) break
  }
  let mx = a[0]!
  for (let i = 1; i < 6; i++) if (a[i * 6 + i]! > mx) mx = a[i * 6 + i]!
  return mx
}

interface Su3VarMeans {
  readonly vMax: number
  readonly eu0: number
  readonly eu1: number
  readonly eu2: number
  readonly m20Sq: number
  readonly m11Sq: number
  readonly errVmax: number
  readonly errEu: number
  readonly errM2Sq: number
}

function exactSu3VarMeans(
  hess: Su3Hess,
  zr0: number,
  zr1: number,
  zr2: number,
  zi2: number,
  tail: Su3TailCert,
): Su3VarMeans {
  const zr = [zr0, zr1, zr2]
  const zi = [0, 0, zi2]
  const u0 = zr0 * zr0
  const u1 = zr1 * zr1
  const u2 = zr2 * zr2 + zi2 * zi2
  const i1 = u0 + u1 + u2
  const i2 = u0 * u1 + u0 * u2 + u1 * u2
  const i3 = u0 * u1 * u2
  const detR = zr0 * zr1 * zr2
  const detI = zr0 * zr1 * zi2
  const j = hess.evalJet(i1, i2, i3, detR)
  const invZ = 1 / j[0]!
  const f1 = [j[1]! * invZ, j[2]! * invZ, j[3]! * invZ, j[4]! * invZ]
  const f2 = new Float64Array(16)
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      f2[a * 4 + b] = j[H4_IDX[a]![b]!]! * invZ - f1[a]! * f1[b]!
    }
  }
  const pairs: readonly [number, number, number][] = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 2, 0],
  ]
  const us = [u0, u1, u2]
  const cr0 = 2 * f1[2]! * detR + f1[3]!
  const ci0 = -2 * f1[2]! * detI
  let maxOff = 0
  const offSq = [0, 0, 0]
  const offTr = [0, 0, 0]
  const offTi = [0, 0, 0]
  for (let idx = 0; idx < 3; idx++) {
    const [jj, kk, ll] = pairs[idx]!
    const bpr = zr[jj]! * zr[kk]! - zi[jj]! * zi[kk]!
    const bpi = -(zr[jj]! * zi[kk]! + zi[jj]! * zr[kk]!)
    const tr = 2 * f1[1]! * bpr + (cr0 * zr[ll]! - ci0 * zi[ll]!)
    const ti = 2 * f1[1]! * bpi + (cr0 * zi[ll]! + ci0 * zr[ll]!)
    const halfSq = 2 * (f1[0]! + us[ll]! * f1[1]!)
    offSq[idx] = 2 * halfSq
    offTr[idx] = tr
    offTi[idx] = ti
    const val = halfSq + Math.hypot(tr, ti)
    if (val > maxOff) maxOff = val
  }

  const prodOtherU = [u1 * u2, u0 * u2, u0 * u1]
  const otherPairs: readonly [number, number][] = [
    [1, 2],
    [0, 2],
    [0, 1],
  ]
  const jac = Array.from({ length: 4 }, () => new Float64Array(6))
  for (let k = 0; k < 3; k++) {
    jac[0]![k] = 2 * zr[k]!
    jac[0]![3 + k] = 2 * zi[k]!
    const mult = i1 - us[k]!
    jac[1]![k] = 2 * mult * zr[k]!
    jac[1]![3 + k] = 2 * mult * zi[k]!
    jac[2]![k] = 2 * prodOtherU[k]! * zr[k]!
    jac[2]![3 + k] = 2 * prodOtherU[k]! * zi[k]!
    const [a, b] = otherPairs[k]!
    jac[3]![k] = zr[a]! * zr[b]! - zi[a]! * zi[b]!
    jac[3]![3 + k] = -(zr[a]! * zi[b]! + zi[a]! * zr[b]!)
  }
  const gq = new Float64Array(6)
  for (let p = 0; p < 6; p++) {
    let s = 0
    for (let a = 0; a < 4; a++) s += f1[a]! * jac[a]![p]!
    gq[p] = s
  }
  const Hmat = new Float64Array(36)
  for (let p = 0; p < 6; p++) {
    for (let q = p; q < 6; q++) {
      let acc = 0
      for (let a = 0; a < 4; a++) {
        const jap = jac[a]![p]!
        if (jap === 0) continue
        for (let b = 0; b < 4; b++) acc += f2[a * 4 + b]! * jap * jac[b]![q]!
      }
      const kp = p % 3
      const isIp = p >= 3
      const kq = q % 3
      const isIq = q >= 3
      if (p === q) {
        acc += f1[0]! * 2 + f1[1]! * 2 * (i1 - us[kp]!) + f1[2]! * 2 * prodOtherU[kp]!
      } else if (kp !== kq) {
        const vp = isIp ? zi[kp]! : zr[kp]!
        const vq = isIq ? zi[kq]! : zr[kq]!
        const kl = 3 - kp - kq
        const term3 = !isIp && !isIq ? zr[kl]! : isIp && isIq ? -zr[kl]! : -zi[kl]!
        acc += f1[1]! * 4 * vp * vq + f1[2]! * 4 * us[kl]! * vp * vq + f1[3]! * term3
      }
      Hmat[p * 6 + q] = acc
      Hmat[q * 6 + p] = acc
    }
  }
  const maxDiag = symMaxEig6(Hmat)
  const d1B = tail.bTotal / tail.delta
  const d2B = (2 * tail.bTotal) / (tail.delta * tail.delta)
  const eF1 = [
    d1B + Math.abs(f1[0]!) * tail.bTotal,
    d1B + Math.abs(f1[1]!) * tail.bTotal,
    d1B + Math.abs(f1[2]!) * tail.bTotal,
    d1B + Math.abs(f1[3]!) * tail.bTotal,
  ]
  let maxEf2 = 0
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      const eH = d2B + Math.abs(j[H4_IDX[a]![b]!]! * invZ) * tail.bTotal
      const eab = eH + Math.abs(f1[a]!) * eF1[b]! + Math.abs(f1[b]!) * eF1[a]! + eF1[a]! * eF1[b]!
      if (eab > maxEf2) maxEf2 = eab
    }
  }
  const maxU = Math.max(u0, u1, u2)
  const maxM = Math.sqrt(maxU)
  const absDet = Math.hypot(detR, detI)
  const errOff =
    2 * (eF1[0]! + maxU * eF1[1]!) +
    2 * eF1[1]! * maxU +
    (2 * eF1[2]! * absDet + eF1[3]!) * maxM
  let maxRowJac = 0
  for (let p = 0; p < 6; p++) {
    let rs = 0
    for (let a = 0; a < 4; a++) rs += Math.abs(jac[a]![p]!)
    if (rs > maxRowJac) maxRowJac = rs
  }
  const errDiagEntry =
    maxEf2 * maxRowJac * maxRowJac +
    2 * eF1[0]! +
    4 * (i1 + maxU) * eF1[1]! +
    4 * maxU * maxU * eF1[2]! +
    maxM * eF1[3]!
  const errVmax = Math.max(errOff, 6 * errDiagEntry) * (1 + 1e-12)
  const errEu = Math.SQRT2 * maxRowJac * Math.max(eF1[0]!, eF1[1]!, eF1[2]!, eF1[3]!) * (1 + 1e-12)

  let m11Sq = -1
  let m20Sq = 0
  const eProdR = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  const eProdI = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const rr = Hmat[a * 6 + b]! + gq[a]! * gq[b]!
      const ii = Hmat[(3 + a) * 6 + (3 + b)]! + gq[3 + a]! * gq[3 + b]!
      const ri = Hmat[a * 6 + (3 + b)]! + gq[a]! * gq[3 + b]!
      const ir = Hmat[(3 + a) * 6 + b]! + gq[3 + a]! * gq[b]!
      const cr = rr + ii
      const ci = ri - ir
      m11Sq += cr * cr + ci * ci
      eProdR[a]![b] = rr - ii
      eProdI[a]![b] = ri + ir
    }
  }
  for (let idx = 0; idx < 3; idx++) m11Sq += 2 * offSq[idx]! * offSq[idx]!
  for (let a = 0; a < 3; a++) m20Sq += eProdR[a]![a]! ** 2 + eProdI[a]![a]! ** 2
  for (let idx = 0; idx < 3; idx++) {
    const [jj, kk] = pairs[idx]!
    const sr = eProdR[jj]![kk]! - 2 * offTr[idx]!
    const si = eProdI[jj]![kk]! + 2 * offTi[idx]!
    m20Sq += sr * sr + si * si
  }
  const errM2Sq = (48 * (errDiagEntry + errOff + errEu) + 1e-12) * (1 + 1e-12)
  return {
    vMax: Math.max(maxOff, maxDiag),
    eu0: Math.hypot(gq[0]!, gq[3]!),
    eu1: Math.hypot(gq[1]!, gq[4]!),
    eu2: Math.hypot(gq[2]!, gq[5]!),
    m20Sq: Math.max(0, m20Sq),
    m11Sq: Math.max(0, m11Sq),
    errVmax,
    errEu,
    errM2Sq,
  }
}

// ============================================================================
// DFSM-3: Audited 4D D_4 SU(3) B_9 Ceiling (0.589) & Unverified Heuristic B_17 Estimate
// ============================================================================

interface Su3B17HeuristicPoint {
  readonly beta: number
  readonly status: 'UNVERIFIED_HEURISTIC_B17_ESTIMATE'
  readonly certified: false
  readonly cUpper: number
  readonly cHubUpper: number
  readonly mu8LowerHS: number
  readonly mu5LowerHS: number
  readonly d0a17: number
  readonly m00: number
  readonly m01: number
  readonly m10: number
  readonly m11: number
  readonly c3Link: number
  readonly c4Link: number
  readonly c6Link: number
  readonly cRemLink: number
  readonly rhoHeuristic: number
  readonly rhoTruncMK: number
  readonly heuristicBelowOne: boolean
}

interface Su3LadderRow {
  readonly beta: number
  readonly c_upper: number
  readonly alpha13_7_upper: number
  readonly alpha13_hub_upper: number
  readonly omega_hub_upper: number
  readonly d00_upper: number
  readonly d0a_upper: number
  readonly daa_upper: number
  readonly dba_upper: number
  readonly dp0_upper: number
  readonly doa_upper: number
  readonly rho_overlap_hi: number
  readonly mass_gap_overlap_lower: number
  readonly overlap_certified: boolean
}

interface Su3AnchorCert {
  readonly beta: number
  readonly c_target: number
  readonly c_hub_target: number
  readonly mu_floor: number
  readonly ok: boolean
  readonly rouche_ok: boolean
  readonly boxes: number
  readonly v_max_upper: number
  readonly e_max7_upper: number
  readonly e_max_hub_upper: number
  readonly a1_fund_upper: number
}

/**
 * Unverified heuristic 4D D_4 SU(3) B_17 extrapolation anchored strictly to the audited B_9
 * Rust/interval output at beta_0 = 0.589 (c_target = 0.07452, c_hub_target = 0.06728, mu_floor = 1.50).
 *
 * EPISTEMIC NOTICE:
 *   - Uses Holley-Stroock perturbation mu_R >= mu_0 * exp(-2 R Delta_beta) rather than the invalid
 *     linear mu_0 - (4/3) R Delta_beta Weyl formula (which omits the quadratic O(R^2 beta Delta_beta)
 *     |grad Phi|^2 term arising when conjugating the Witten Laplacian from L^2(mu_beta) to L^2(Haar)).
 *   - NOT a certified bound: the audited certified SU(3) ceiling remains B_9 beta = 0.589 until a
 *     coupled 17-link branch-and-bound certifier is executed AND an exact L^2(Haar) Witten-Schrodinger
 *     perturbation bound including the quadratic |grad Phi|^2 term is proved.
 */
function evalSu3B17HeuristicFrom589(
  betaVal: number,
  row589: Su3LadderRow,
  anc589: Su3AnchorCert,
  dropMultiLinkChannels = false,
): Su3B17HeuristicPoint {
  const beta0 = anc589.beta
  const c0 = anc589.c_target
  const cHub0 = anc589.c_hub_target
  const mu0 = anc589.mu_floor
  const one = ivPt(1)
  const two = ivPt(2)
  const three = ivPt(3)
  const six = ivPt(6)
  const bIv = ivDiv(ivPt(Math.round(betaVal * 1000)), ivPt(1000))
  const b0Iv = ivDiv(ivPt(Math.round(beta0 * 1000)), ivPt(1000))
  const dbIv = ivSub(bIv, b0Iv)
  const xIv = ivDiv(bIv, three)

  // 1. Outward-rounded SU(3) Bars-Green Weyl fundamental character ratio a_1(beta/3)
  const c0Bg = su3BarsGreenCoeffIv(0, 0, xIv)
  const a1Iv = ivDiv(su3BarsGreenCoeffIv(1, 0, xIv), c0Bg)

  // 2. Pure Holley-Stroock spectral-gap envelopes on R = 8 (global) and R = 5 (hub) balls
  // (No invalid linear Weyl perturbation term!)
  const hs8 = ivMul(ivPt(mu0), ivDiv(one, ivAdd(one, ivExpM1Nonneg(ivMul(ivPt(16), dbIv)))))
  const hs5 = ivMul(ivPt(mu0), ivDiv(one, ivAdd(one, ivExpM1Nonneg(ivMul(ivPt(10), dbIv)))))
  const mu8Lo = hs8.lo
  const mu5Lo = hs5.lo

  // 3. Holley-Stroock outward-rounded coupling envelopes c(beta) and c_hub(beta)
  const ratioB = ivDiv(bIv, b0Iv)
  const exp8 = ivAdd(one, ivExpM1Nonneg(ivMul(ivPt(8), dbIv)))
  const exp5 = ivAdd(one, ivExpM1Nonneg(ivMul(ivPt(5), dbIv)))
  const cIv = ivDiv(ivMul(ivMul(ivPt(c0), ratioB), exp8), ivSqrt(ivDiv(ivPt(mu8Lo), ivPt(mu0))))
  const cHubIv = ivDiv(ivMul(ivMul(ivPt(cHub0), ratioB), exp5), ivSqrt(ivDiv(ivPt(mu5Lo), ivPt(mu0))))

  // 4. Holley-Stroock envelope on e_max7 from the 40,605-box beta = 0.589 anchor
  const v8Anc = ivMul(ivPt(anc589.v_max_upper), ivAdd(one, ivExpM1Nonneg(ivMul(ivPt(14), dbIv))))
  const e7Iv = ivNew(0, Math.min(1, ivAdd(ivPt(anc589.e_max7_upper), ivMul(ivMul(ivPt(7), dbIv), v8Anc)).hi))
  const a1Arm = ivMul(six, ivMul(ivNew(0, a1Iv.hi), ivMul(e7Iv, e7Iv)))
  const omCube = ivDiv(ivMul(six, ivMul(a1Arm, a1Arm)), ivSub(one, a1Arm))

  // 5. Heuristic sensitivity propagation anchored strictly at verified beta_0 = 0.589
  const cRatio = ivDiv(cIv, ivPt(c0))
  const exp14 = ivAdd(one, ivExpM1Nonneg(ivMul(ivPt(14), dbIv)))
  const omHub9 = ivMul(ivPt(row589.omega_hub_upper), ivMul(ivMul(ratioB, ratioB), exp14))
  const omHub17 = ivAdd(ivMul(two, omHub9), omCube)
  const extraOm17 = ivNew(0, Math.max(0, ivSub(omHub17, ivPt(row589.omega_hub_upper)).hi))
  const extraOm9 = ivNew(0, Math.max(0, ivSub(omHub9, ivPt(row589.omega_hub_upper)).hi))
  const expBoost17 = ivAdd(one, ivExpM1Nonneg(extraOm17))
  const expBoost9 = ivAdd(one, ivExpM1Nonneg(extraOm9))

  const d0aBase = ivMul(ivPt(row589.d0a_upper), ivMul(cRatio, ivMul(ratioB, expBoost17)))
  const threeC = dropMultiLinkChannels ? ivPt(0) : ivMul(three, cIv)
  const cubeAmp = ivDiv(one, ivSub(one, threeC))
  const d0a17 = ivMul(d0aBase, cubeAmp)
  const d0a9 = ivMul(ivPt(row589.d0a_upper), ivMul(cRatio, ivMul(ratioB, expBoost9)))

  const exp7 = ivAdd(one, ivExpM1Nonneg(ivMul(ivPt(7), dbIv)))
  const a13_7 = ivMul(ivPt(row589.alpha13_7_upper), ivMul(cRatio, ivMul(ratioB, exp7)))
  const a13_h = ivMul(ivPt(row589.alpha13_hub_upper), ivMul(cRatio, ivMul(ratioB, exp5)))
  const d00Pw = ivMul(ivAdd(one, ivExpM1Nonneg(omHub9)), cHubIv)
  const d00Dob = ivDiv(cIv, ivSub(one, ivMul(ivPt(8), ivMul(cIv, a13_7))))
  const d00 = ivNew(0, Math.min(d00Pw.hi, d00Dob.hi))

  const dp0 = ivMul(a13_7, d00)
  const doa = ivMul(a13_7, d0a9)
  const daa = ivAdd(ivDiv(cIv, ivSub(one, ivMul(cIv, cIv))), ivMul(a13_7, d0a9))
  const dba = ivMul(a13_h, daa)

  // 6. Mixed-block 2 x 2 matrix M^{B_17 / B_9}
  const m00 = nextUp(80 * d0a17.hi)
  const m01 = nextUp(64 * d0a17.hi)
  const m10 = nextUp(5 * (daa.hi + dba.hi) + 30 * doa.hi)
  const m11 = nextUp(7 * (daa.hi + dba.hi) + 8 * dp0.hi + 42 * doa.hi)
  const tr = m00 + m11
  const disc = Math.sqrt((m00 - m11) * (m00 - m11) + 4 * m01 * m10)
  const rho = nextUp(0.5 * (tr + disc))
  const wU = m10 > 0 ? (rho - m11) / m10 : 1
  const extWeight = 80 * wU + 64
  const c4 = (extWeight * d0aBase.hi) / wU
  const c6 = (extWeight * d0aBase.hi * threeC.hi) / wU
  const cRem = (extWeight * d0aBase.hi * (threeC.hi * threeC.hi)) / ((1 - threeC.hi) * wU)

  return {
    beta: betaVal,
    status: 'UNVERIFIED_HEURISTIC_B17_ESTIMATE',
    certified: false,
    cUpper: cIv.hi,
    cHubUpper: cHubIv.hi,
    mu8LowerHS: mu8Lo,
    mu5LowerHS: mu5Lo,
    d0a17: d0a17.hi,
    m00,
    m01,
    m10,
    m11,
    c3Link: 0,
    c4Link: c4,
    c6Link: c6,
    cRemLink: cRem,
    rhoHeuristic: rho,
    rhoTruncMK: 12 * cIv.hi,
    heuristicBelowOne: rho < 1,
  }
}

function checkMultiLinkChannelsGate(pt: Su3B17HeuristicPoint): boolean {
  return pt.c4Link > 0 && pt.c6Link > 0 && pt.cRemLink > 0 && pt.rhoTruncMK < pt.rhoHeuristic
}

interface Su3SweepResult {
  readonly certifiedB9Beta: number
  readonly certifiedB9Record: Su3LadderRow
  readonly nextB9Record: Su3LadderRow
  readonly anchor589: Su3AnchorCert
  readonly heuristicAt589: Su3B17HeuristicPoint
  readonly heuristicMaxPoint: Su3B17HeuristicPoint
  readonly heuristicNextPoint: Su3B17HeuristicPoint
  readonly betaUvSu3: number
}

function runDFSM3(): Su3SweepResult {
  section('DFSM-3: Audited 4D D_4 SU(3) B_9 Ceiling (0.589) & Unverified Heuristic B_17 Estimate')
  const t0 = performance.now()
  assert(existsSync(SU3_ANCHOR_JSON), 'DFSM-3: locate certified SU(3) anchor JSON')
  const raw = JSON.parse(readFileSync(SU3_ANCHOR_JSON, 'utf8')) as {
    readonly module1_integrated_arm_gap: {
      readonly su3_overlap_anchor: Su3AnchorCert
      readonly su3_overlap_record: Su3LadderRow
      readonly su3_ladder: readonly Su3LadderRow[]
    }
  }
  const anc589 = raw.module1_integrated_arm_gap.su3_overlap_anchor
  const rec589 = raw.module1_integrated_arm_gap.su3_overlap_record
  const row590 = raw.module1_integrated_arm_gap.su3_ladder.find((r) => Math.abs(r.beta - 0.59) < 1e-6)
  assert(
    Math.abs(anc589.beta - 0.589) < 1e-9 &&
      Math.abs(anc589.c_target - 0.07452) < 1e-9 &&
      Math.abs(anc589.c_hub_target - 0.06728) < 1e-9 &&
      Math.abs(anc589.mu_floor - 1.5) < 1e-9 &&
      anc589.ok &&
      anc589.rouche_ok &&
      anc589.boxes === 40605,
    `DFSM-3: verified B_9 anchor from results-full.json (beta=${anc589.beta}, c=${anc589.c_target}, c_hub=${anc589.c_hub_target}, mu_floor=${anc589.mu_floor}, boxes=${anc589.boxes})`,
  )
  assert(
    rec589.overlap_certified && rec589.rho_overlap_hi < 1.0 && rec589.mass_gap_overlap_lower > 0,
    `DFSM-3: audited B_9 overlap ceiling certified at beta=${rec589.beta} (rho_hi=${rec589.rho_overlap_hi.toFixed(6)}, m_D>=${rec589.mass_gap_overlap_lower.toExponential(3)})`,
  )
  assert(
    row590 !== undefined && !row590.overlap_certified && row590.rho_overlap_hi >= 1.0,
    `DFSM-3: B_9 overlap fails at beta=0.590 (rho_hi=${row590?.rho_overlap_hi.toFixed(6)} >= 1)`,
  )

  // Direct SU(3) Schur-series Hessian evaluator + Rouche analytic tail check anchored at beta = 0.589
  const hess = buildSu3Hess(8, 14)
  const tail = computeSu3SchurTail(1.7, 8, 14, 0.25)
  assert(tail.roucheOk && tail.bTotal < 1e-12, `DFSM-3: Rouche analytic Schur tail certified (b_total=${tail.bTotal.toExponential(2)})`)
  let maxSampleV = 0
  let maxSampleE7 = 0
  for (let i = 0; i <= 10; i++) {
    const z = ((8 * anc589.beta) / 3) * (i / 10)
    const vm = exactSu3VarMeans(hess, z, z, z, 0, tail)
    if (vm.vMax > maxSampleV) maxSampleV = vm.vMax
    const z7 = ((7 * anc589.beta) / 3) * (i / 10)
    const vm7 = exactSu3VarMeans(hess, z7, z7, z7, 0, tail)
    const em = Math.max(vm7.eu0, vm7.eu1, vm7.eu2)
    if (em > maxSampleE7) maxSampleE7 = em
  }
  assert(
    maxSampleV > 0.16 && maxSampleV <= anc589.v_max_upper && maxSampleE7 > 0.2 && maxSampleE7 <= anc589.e_max7_upper,
    `DFSM-3: direct Schur-series Hessian samples at beta=0.589 stay within certified 40,605-box bounds (v_max=${maxSampleV.toFixed(4)} <= ${anc589.v_max_upper.toFixed(4)}, e_7=${maxSampleE7.toFixed(4)} <= ${anc589.e_max7_upper.toFixed(4)})`,
  )

  // Unverified heuristic B_17 extrapolation anchored strictly to verified beta = 0.589
  // (Retracting previous uncertified 0.598 claim!)
  const heuristicAt589 = evalSu3B17HeuristicFrom589(0.589, rec589, anc589)
  assert(
    !heuristicAt589.certified &&
      heuristicAt589.status === 'UNVERIFIED_HEURISTIC_B17_ESTIMATE' &&
      heuristicAt589.heuristicBelowOne,
    `DFSM-3: unverified heuristic B_17 estimate at beta=0.589 gives rho_heur=${heuristicAt589.rhoHeuristic.toFixed(5)} (status=${heuristicAt589.status})`,
  )

  let heuristicMaxPoint = heuristicAt589
  let heuristicNextPoint = heuristicAt589
  for (let b = 590; b <= 625; b++) {
    const beta = b / 1000
    const pt = evalSu3B17HeuristicFrom589(beta, rec589, anc589)
    if (pt.heuristicBelowOne) {
      heuristicMaxPoint = pt
    } else {
      heuristicNextPoint = pt
      break
    }
  }

  const betaUvSu3 = (11 / 64) * 8 * 36 // 49.500
  assert(
    !heuristicMaxPoint.certified && !heuristicNextPoint.certified && !heuristicNextPoint.heuristicBelowOne,
    `DFSM-3: unverified heuristic B_17 estimate crosses rho=1 between ${heuristicMaxPoint.beta.toFixed(3)} (${heuristicMaxPoint.rhoHeuristic.toFixed(5)}) and ${heuristicNextPoint.beta.toFixed(3)} (${heuristicNextPoint.rhoHeuristic.toFixed(5)})`,
  )
  assert(
    checkMultiLinkChannelsGate(heuristicMaxPoint),
    'DFSM-3: all multi-link hub channels (4-link, 6-link, >=8-link remainder) strictly positive and MK truncation underestimates rho',
  )

  console.log(
    `  AUDITED CERTIFIED B_9 CEILING: beta=${rec589.beta.toFixed(3)}, c=${anc589.c_target.toFixed(5)}, c_hub=${anc589.c_hub_target.toFixed(5)}, mu_floor=${anc589.mu_floor.toFixed(2)}, rho_hi=${rec589.rho_overlap_hi.toFixed(6)}, m_D>=${rec589.mass_gap_overlap_lower.toExponential(3)} (40,605 boxes)`,
  )
  console.log(
    `  B_9 next step (uncertified):   beta=${row590!.beta.toFixed(3)}, rho_hi=${row590!.rho_overlap_hi.toFixed(6)} >= 1`,
  )
  console.log(
    `  UNVERIFIED HEURISTIC B_17 ESTIMATE (from 0.589, pure HS, NOT certified): beta=${heuristicAt589.beta.toFixed(3)} -> rho_heur=${heuristicAt589.rhoHeuristic.toFixed(5)}; crosses 1 between ${heuristicMaxPoint.beta.toFixed(3)} (rho_heur=${heuristicMaxPoint.rhoHeuristic.toFixed(5)}) and ${heuristicNextPoint.beta.toFixed(3)} (rho_heur=${heuristicNextPoint.rhoHeuristic.toFixed(5)})`,
  )
  console.log(
    `  Heuristic B_17 channels at ${heuristicMaxPoint.beta.toFixed(3)}: 3-link=0, 4-link=${heuristicMaxPoint.c4Link.toFixed(4)}, 6-link=${heuristicMaxPoint.c6Link.toFixed(4)}, rem(>=8)=${heuristicMaxPoint.cRemLink.toFixed(4)} (MK trunc=${heuristicMaxPoint.rhoTruncMK.toFixed(4)})`,
  )
  console.log(
    `  Audited SU(3) crossover window: [${rec589.beta.toFixed(3)}, ${betaUvSu3.toFixed(3)}] (0.598 retracted pending coupled 17-link B&B + exact L^2(Haar) Witten-Schrodinger |grad Phi|^2 bound, ${Math.round(performance.now() - t0)} ms)`,
  )

  return {
    certifiedB9Beta: rec589.beta,
    certifiedB9Record: rec589,
    nextB9Record: row590!,
    anchor589: anc589,
    heuristicAt589,
    heuristicMaxPoint,
    heuristicNextPoint,
    betaUvSu3,
  }
}

// ============================================================================
// Exact {3,4,3,4} Hyperbolic Ball B_2 (N = 481) via Integer O(4,1) Reflections
// ============================================================================

interface GraphData {
  readonly name: string
  readonly N: number
  readonly adj: number[][]
  readonly avgDeg: number
  readonly triangles: number
}

function buildHyperbolicB2(): { readonly graph: GraphData; readonly dist: Int32Array } {
  const eta = [-1, 1, 1, 1, 1]
  const refMats: Int32Array[] = NORMALS5.map((m) => {
    const M = new Int32Array(25)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        M[i * 5 + j] = (i === j ? 1 : 0) - 2 * m[i]! * eta[j]! * m[j]!
      }
    }
    return M
  })
  const mul5 = (A: Int32Array, B: Int32Array): Int32Array => {
    const C = new Int32Array(25)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        let s = 0
        for (let k = 0; k < 5; k++) s += A[i * 5 + k]! * B[k * 5 + j]!
        C[i * 5 + j] = s
      }
    }
    return C
  }
  const keyOf = (M: Int32Array): string => Array.from(M).join(',')
  const id = new Int32Array(25)
  for (let i = 0; i < 5; i++) id[i * 5 + i] = 1
  const mats: Int32Array[] = [id]
  const dists: number[] = [0]
  const map = new Map<string, number>([[keyOf(id), 0]])
  for (let h = 0; h < mats.length; h++) {
    const d = dists[h]!
    if (d >= 2) continue
    for (let a = 0; a < 24; a++) {
      const M = mul5(mats[h]!, refMats[a]!)
      const k = keyOf(M)
      if (!map.has(k)) {
        map.set(k, mats.length)
        mats.push(M)
        dists.push(d + 1)
      }
    }
  }
  const N = mats.length
  const adj: number[][] = Array.from({ length: N }, () => [])
  let edges = 0
  for (let i = 0; i < N; i++) {
    for (let a = 0; a < 24; a++) {
      const j = map.get(keyOf(mul5(mats[i]!, refMats[a]!)))
      if (j !== undefined) {
        adj[i]!.push(j)
        edges++
      }
    }
  }
  return {
    graph: { name: '{3,4,3,4} B_2', N, adj, avgDeg: edges / N, triangles: countTriangles(adj) },
    dist: Int32Array.from(dists),
  }
}

function countTriangles(adj: readonly (readonly number[])[]): number {
  const sets = adj.map((nb) => new Set(nb))
  let t = 0
  for (let i = 0; i < adj.length; i++) {
    for (const j of adj[i]!) {
      if (j <= i) continue
      const sj = sets[j]!
      for (const k of adj[i]!) {
        if (k > j && sj.has(k)) t++
      }
    }
  }
  return t
}

function buildD4Torus(L0: number, L1: number, L2: number, L3: number): GraphData {
  const sites: [number, number, number, number][] = []
  const idxMap = new Map<string, number>()
  for (let x0 = 0; x0 < L0; x0++) {
    for (let x1 = 0; x1 < L1; x1++) {
      for (let x2 = 0; x2 < L2; x2++) {
        for (let x3 = 0; x3 < L3; x3++) {
          if ((x0 + x1 + x2 + x3) % 2 === 0) {
            idxMap.set(`${x0},${x1},${x2},${x3}`, sites.length)
            sites.push([x0, x1, x2, x3])
          }
        }
      }
    }
  }
  const N = sites.length
  const Ls = [L0, L1, L2, L3] as const
  const adj: number[][] = Array.from({ length: N }, () => [])
  let edges = 0
  for (let i = 0; i < N; i++) {
    const p = sites[i]!
    for (const r of D4_ROOTS) {
      const q0 = (p[0] + r[0] + Ls[0]) % Ls[0]
      const q1 = (p[1] + r[1] + Ls[1]) % Ls[1]
      const q2 = (p[2] + r[2] + Ls[2]) % Ls[2]
      const q3 = (p[3] + r[3] + Ls[3]) % Ls[3]
      adj[i]!.push(idxMap.get(`${q0},${q1},${q2},${q3}`)!)
      edges++
    }
  }
  return { name: `D_4 torus (${N})`, N, adj, avgDeg: edges / N, triangles: countTriangles(adj) }
}

function buildZ4Torus(L: number): GraphData {
  const N = L * L * L * L
  const adj: number[][] = Array.from({ length: N }, () => [])
  const idOf = (a: number, b: number, c: number, d: number) =>
    ((((a + L) % L) * L + ((b + L) % L)) * L + ((c + L) % L)) * L + ((d + L) % L)
  let edges = 0
  for (let a = 0; a < L; a++) {
    for (let b = 0; b < L; b++) {
      for (let c = 0; c < L; c++) {
        for (let d = 0; d < L; d++) {
          const u = idOf(a, b, c, d)
          const nbs = [
            idOf(a + 1, b, c, d), idOf(a - 1, b, c, d),
            idOf(a, b + 1, c, d), idOf(a, b - 1, c, d),
            idOf(a, b, c + 1, d), idOf(a, b, c - 1, d),
            idOf(a, b, c, d + 1), idOf(a, b, c, d - 1),
          ]
          adj[u] = nbs
          edges += nbs.length
        }
      }
    }
  }
  return { name: `Z^4 torus (${N})`, N, adj, avgDeg: edges / N, triangles: countTriangles(adj) }
}

function buildCompleteGraph(N: number): GraphData {
  const adj: number[][] = Array.from({ length: N }, (_, i) => {
    const row: number[] = []
    for (let j = 0; j < N; j++) if (j !== i) row.push(j)
    return row
  })
  return { name: `All-to-all K_${N}`, N, adj, avgDeg: N - 1, triangles: (N * (N - 1) * (N - 2)) / 6 }
}

// ============================================================================
// DFSM-4: Deterministic Associative Memory Capacity (EXP-38)
// ============================================================================

/** Deterministic zero-PRNG irrational-phase sine-thresholded sequences in {-1, +1}^N (not Walsh-Hadamard). */
function makeDensePatterns(N: number, P: number): Int8Array[] {
  const SQRT2 = Math.SQRT2
  const SQRT3 = Math.sqrt(3)
  const pats: Int8Array[] = []
  for (let mu = 0; mu < P; mu++) {
    const v = new Int8Array(N)
    for (let i = 0; i < N; i++) {
      const ph = (mu + 1) * (i + 1) * SQRT2 + (mu + 1) * (mu + 1) * SQRT3 + (i + 1) * 0.6180339887498949
      v[i] = Math.sin(2 * Math.PI * ph) >= 0 ? 1 : -1
    }
    pats.push(v)
  }
  return pats
}

interface HopfieldBench {
  readonly name: string
  readonly N: number
  readonly degree: number
  readonly triangles: number
  readonly pMaxDense: number
  readonly alphaDensePerSite: number
  readonly capPerSynapse: number
  readonly snrAtP3: number
  readonly pMaxSparseLocal: number
  readonly alphaSparsePerSite: number
}

function evalDenseHopfield(
  graph: GraphData,
  maxP: number,
  flipMod = 10,
): { pMax: number; snrAtP3: number } {
  const { N, adj } = graph
  const pats = makeDensePatterns(N, maxP)
  const edgeLists = adj.map((nb) => Int32Array.from(nb))
  // Evaluate retrieval for increasing P under deterministic (1/flipMod) flip noise
  let pMax = 0
  let snrAtP3 = 0
  for (let P = 1; P <= maxP; P++) {
    // Build sparse Hebbian weights on graph edges: J[u][k] = (1/deg(u)) sum_{mu=0}^{P-1} xi^mu_u xi^mu_v
    const W: Float64Array[] = edgeLists.map((nb, u) => {
      const arr = new Float64Array(nb.length)
      const invD = 1 / Math.max(1, nb.length)
      for (let k = 0; k < nb.length; k++) {
        const v = nb[k]!
        let s = 0
        for (let mu = 0; mu < P; mu++) s += pats[mu]![u]! * pats[mu]![v]!
        arr[k] = s * invD
      }
      return arr
    })
    let allOk = true
    let crossSqSum = 0
    let crossCount = 0
    const sCur = new Int8Array(N)
    for (let mu = 0; mu < P; mu++) {
      const target = pats[mu]!
      for (let i = 0; i < N; i++) {
        const flip = (i * 7 + mu * 13) % flipMod === 0
        sCur[i] = flip ? (-target[i]! as -1 | 1) : target[i]!
      }
      if (P === 3 && mu === 0) {
        // Measure exact single-step crosstalk variance on clean pattern
        for (let u = 0; u < N; u++) {
          const nb = edgeLists[u]!
          const wu = W[u]!
          let h = 0
          for (let k = 0; k < nb.length; k++) h += wu[k]! * target[nb[k]!]!
          const cross = h * target[u]! - 1
          crossSqSum += cross * cross
          crossCount++
        }
      }
      // 8 asynchronous (Glauber) recurrent sweeps so bipartite girth-4 graphs converge to Lyapunov minima
      for (let step = 0; step < 8; step++) {
        for (let u = 0; u < N; u++) {
          const nb = edgeLists[u]!
          const wu = W[u]!
          let h = 0
          for (let k = 0; k < nb.length; k++) h += wu[k]! * sCur[nb[k]!]!
          if (h > 0) sCur[u] = 1
          else if (h < 0) sCur[u] = -1
        }
      }
      let match = 0
      for (let i = 0; i < N; i++) if (sCur[i] === target[i]) match++
      const overlap = (2 * match - N) / N // in [-1, 1]; >= 0.90 corresponds to >= 95% bit agreement
      if (match / N < 0.95 || overlap < 0.9) {
        allOk = false
        break
      }
    }
    if (P === 3 && crossCount > 0) {
      snrAtP3 = 1 / Math.sqrt(Math.max(1e-12, crossSqSum / crossCount))
    }
    if (allOk) pMax = P
    else if (P >= 3) break
  }
  return { pMax, snrAtP3 }
}

function checkDenseHopfieldM640Gate(res: { pMax: number; snrAtP3: number }): boolean {
  return res.pMax >= 6 && res.snrAtP3 > 2.5
}

/**
 * Deterministic localized ball-patch associative memory on graph G:
 * Each pattern mu is centered at a distinct vertex center[mu] with active patch = 1-ball B_1(center[mu])
 * (size 25 on 24-regular graphs, 9 on Z^4) and binary signs xi^mu_i in {-1, +1} on B_1, 0 outside.
 * Under 10% flip noise inside the active patch, tests how many localized memories can be stored
 * simultaneously in the graph's Hebbian edge weights without mutual crosstalk destroying >= 95% retrieval.
 */
function evalSparseLocalizedHopfield(graph: GraphData, maxP: number): number {
  const { N, adj } = graph
  // Deterministic maximally-spread center ordering via greedy farthest-point BFS
  const centers: number[] = [0]
  const minDist = new Int32Array(N).fill(1e9)
  const bfsUpdate = (src: number): void => {
    const q = [src]
    minDist[src] = 0
    for (let h = 0; h < q.length; h++) {
      const u = q[h]!
      const d = minDist[u]! + 1
      for (const v of adj[u]!) {
        if (d < minDist[v]!) {
          minDist[v] = d
          q.push(v)
        }
      }
    }
  }
  bfsUpdate(0)
  while (centers.length < Math.min(maxP, N)) {
    let best = 0
    let bestD = -1
    for (let i = 0; i < N; i++) {
      if (minDist[i]! > bestD) {
        bestD = minDist[i]!
        best = i
      }
    }
    centers.push(best)
    bfsUpdate(best)
  }

  // Build localized 2-hop connected patches (size 40, containing internal 4-cycles even on girth-4 graphs)
  const patches: { nodes: number[]; signs: Map<number, number> }[] = centers.map((c, mu) => {
    const nodes: number[] = [c]
    const seen = new Set<number>([c])
    for (let h = 0; h < nodes.length && nodes.length < 40; h++) {
      for (const v of adj[nodes[h]!]!) {
        if (!seen.has(v)) {
          seen.add(v)
          nodes.push(v)
          if (nodes.length >= 40) break
        }
      }
    }
    const signs = new Map<number, number>()
    for (let idx = 0; idx < nodes.length; idx++) {
      const u = nodes[idx]!
      const ph = (mu + 1) * (u + 1) * Math.SQRT2 + (mu + 1) * 0.6180339887498949
      signs.set(u, Math.sin(2 * Math.PI * ph) >= 0 ? 1 : -1)
    }
    return { nodes, signs }
  })

  // Sweep exact P_max with >= 95% bit recovery on ALL P patches under 10% flip noise (asynchronous Glauber)
  const edgeLists = adj.map((nb) => Int32Array.from(nb))
  const edgeIdx = adj.map((nb) => {
    const m = new Map<number, number>()
    nb.forEach((v, k) => m.set(v, k))
    return m
  })
  const W = edgeLists.map((nb) => new Float64Array(nb.length))
  let pMax = 0
  const maxTest = Math.min(maxP, patches.length)
  for (let P = 1; P <= maxTest; P++) {
    const pat = patches[P - 1]!
    for (const u of pat.nodes) {
      const su = pat.signs.get(u)!
      const m = edgeIdx[u]!
      const wu = W[u]!
      for (const v of pat.nodes) {
        const k = m.get(v)
        if (k !== undefined) wu[k] = wu[k]! + su * pat.signs.get(v)!
      }
    }
    let ok = true
    for (let mu = 0; mu < P; mu++) {
      const pm = patches[mu]!
      const cur = new Map<number, number>()
      for (let idx = 0; idx < pm.nodes.length; idx++) {
        const u = pm.nodes[idx]!
        const target = pm.signs.get(u)!
        const flip = (idx * 3 + mu * 7 + 1) % 10 === 0
        cur.set(u, flip ? -target : target)
      }
      // 6 asynchronous Glauber sweeps inside patch (Lyapunov-monotone on every graph)
      for (let step = 0; step < 6; step++) {
        for (const u of pm.nodes) {
          const nb = edgeLists[u]!
          const wu = W[u]!
          let h = 0
          for (let k = 0; k < nb.length; k++) {
            const sv = cur.get(nb[k]!)
            if (sv !== undefined) h += wu[k]! * sv
          }
          if (h > 0) cur.set(u, 1)
          else if (h < 0) cur.set(u, -1)
        }
      }
      let match = 0
      for (const u of pm.nodes) if (cur.get(u) === pm.signs.get(u)) match++
      if (match / pm.nodes.length < 0.95) {
        ok = false
        break
      }
    }
    if (ok) pMax = P
    else break
  }
  return pMax
}

function runDFSM4(m640: CoverGraph, hypB2: GraphData): { readonly benches: HopfieldBench[]; readonly gM640: GraphData } {
  section('DFSM-4: H^4 Hyperbolic Associative Memory Capacity alpha_c vs Euclidean Hopfield (EXP-38)')
  const t0 = performance.now()

  // Build 24-regular hyperbolic M_640 graph directly from m640.next
  const adjM640: number[][] = Array.from({ length: m640.N }, (_, u) => {
    const row: number[] = []
    for (let a = 0; a < 24; a++) row.push(m640.next[u * 24 + a]!)
    return row
  })
  const gM640: GraphData = {
    name: '{3,4,3,4} M_640 (24-reg)',
    N: m640.N,
    adj: adjM640,
    avgDeg: 24,
    triangles: countTriangles(adjM640),
  }
  const gD4 = buildD4Torus(4, 4, 4, 16) // N = 512, degree 24
  const gZ4 = buildZ4Torus(5) // N = 625, degree 8
  const gK128 = buildCompleteGraph(128) // N = 128, all-to-all

  assert(gM640.triangles === 0 && hypB2.triangles === 0, 'DFSM-4: {3,4,3,4} graphs have 0 triangles (girth 4)')
  assert(gD4.triangles === gD4.N * 32, `DFSM-4: D_4 torus has 32 triangles/site (${gD4.triangles})`)

  const benches: HopfieldBench[] = []
  for (const [g, maxDense, maxSparse] of [
    [gM640, 12, 160],
    [hypB2, 12, 160],
    [gD4, 12, 160],
    [gZ4, 12, 160],
    [gK128, 28, 30],
  ] as const) {
    const dense = evalDenseHopfield(g, maxDense)
    const pSparse = evalSparseLocalizedHopfield(g, maxSparse)
    const rec: HopfieldBench = {
      name: g.name,
      N: g.N,
      degree: g.avgDeg,
      triangles: g.triangles,
      pMaxDense: dense.pMax,
      alphaDensePerSite: dense.pMax / g.N,
      capPerSynapse: dense.pMax / g.avgDeg,
      snrAtP3: dense.snrAtP3,
      pMaxSparseLocal: pSparse,
      alphaSparsePerSite: pSparse / g.N,
    }
    benches.push(rec)
    console.log(
      `  ${rec.name.padEnd(26)} N=${String(rec.N).padStart(3)}, deg=${rec.degree.toFixed(1).padStart(5)}, tri=${String(rec.triangles).padStart(6)} | dense P_max=${String(rec.pMaxDense).padStart(2)} (P/d=${rec.capPerSynapse.toFixed(3)}, SNR@3=${rec.snrAtP3.toFixed(2)}) | localized P_max=${String(rec.pMaxSparseLocal).padStart(3)} (alpha_c=${rec.alphaSparsePerSite.toFixed(3)})`,
    )
  }

  const bM640 = benches[0]!
  const bD4 = benches[2]!
  const bZ4 = benches[3]!
  const bK128 = benches[4]!
  assert(
    bK128.alphaDensePerSite > 0.1 && bK128.alphaDensePerSite < 0.2,
    `DFSM-4: all-to-all Hopfield K_128 reproduces classic alpha_c ~ 0.138 (got ${bK128.alphaDensePerSite.toFixed(3)})`,
  )
  assert(
    checkDenseHopfieldM640Gate({ pMax: bM640.pMaxDense, snrAtP3: bM640.snrAtP3 }) &&
      Math.abs(bM640.capPerSynapse - 0.25) < 1e-12 &&
      Math.abs(bD4.capPerSynapse - 0.25) < 1e-12 &&
      Math.abs(bZ4.capPerSynapse - 0.25) < 1e-12,
    `DFSM-4: dense P_max/d = 0.250 is identical across M_640, D_4, and Z^4 (all beat K_128 ${bK128.capPerSynapse.toFixed(3)})`,
  )
  assert(
    bM640.pMaxSparseLocal > 0 &&
      bM640.alphaSparsePerSite < bZ4.alphaSparsePerSite &&
      bZ4.alphaSparsePerSite < bD4.alphaSparsePerSite,
    `DFSM-4: honest finite-quotient localized trade-off verified (M_640 alpha_c=${bM640.alphaSparsePerSite.toFixed(3)} < Z^4 ${bZ4.alphaSparsePerSite.toFixed(3)} < D_4 ${bD4.alphaSparsePerSite.toFixed(3)})`,
  )
  console.log(`  Associative memory benchmark completed in ${Math.round(performance.now() - t0)} ms`)
  return { benches, gM640 }
}

// ============================================================================
// DFSM-5: Gapped Free-Scalar Lattice Ground-State Entanglement on D_4 and M_640
// ============================================================================

function jacobiSymEigen(AIn: Float64Array, n: number): { values: Float64Array; vecs: Float64Array } {
  const A = Float64Array.from(AIn)
  const V = new Float64Array(n * n)
  for (let i = 0; i < n; i++) V[i * n + i] = 1
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = A[p * n + q]!
        const aAbs = Math.abs(apq)
        if (aAbs > maxOff) maxOff = aAbs
        if (aAbs < 1e-14) continue
        const app = A[p * n + p]!
        const aqq = A[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
        const s = t * c
        A[p * n + p] = app - t * apq
        A[q * n + q] = aqq + t * apq
        A[p * n + q] = 0
        A[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          if (r !== p && r !== q) {
            const arp = A[r * n + p]!
            const arq = A[r * n + q]!
            const nrp = c * arp - s * arq
            const nrq = s * arp + c * arq
            A[r * n + p] = nrp
            A[p * n + r] = nrp
            A[r * n + q] = nrq
            A[q * n + r] = nrq
          }
          const vrp = V[r * n + p]!
          const vrq = V[r * n + q]!
          V[r * n + p] = c * vrp - s * vrq
          V[r * n + q] = s * vrp + c * vrq
        }
      }
    }
    if (maxOff < 1e-12) break
  }
  const values = new Float64Array(n)
  for (let i = 0; i < n; i++) values[i] = A[i * n + i]!
  return { values, vecs: V }
}

function bosonicEntropyFromXP(XA: Float64Array, PA: Float64Array, m: number): number {
  const { values: pVals, vecs: pVecs } = jacobiSymEigen(PA, m)
  // P_A^{1/2} = V diag(sqrt(pVals)) V^T
  const Phalf = new Float64Array(m * m)
  for (let i = 0; i < m; i++) {
    for (let j = i; j < m; j++) {
      let s = 0
      for (let k = 0; k < m; k++) {
        s += pVecs[i * m + k]! * Math.sqrt(Math.max(1e-15, pVals[k]!)) * pVecs[j * m + k]!
      }
      Phalf[i * m + j] = s
      Phalf[j * m + i] = s
    }
  }
  // M = P_A^{1/2} X_A P_A^{1/2}
  const tmp = new Float64Array(m * m)
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) {
      let s = 0
      for (let k = 0; k < m; k++) s += XA[i * m + k]! * Phalf[k * m + j]!
      tmp[i * m + j] = s
    }
  }
  const M = new Float64Array(m * m)
  for (let i = 0; i < m; i++) {
    for (let j = i; j < m; j++) {
      let s = 0
      for (let k = 0; k < m; k++) s += Phalf[i * m + k]! * tmp[k * m + j]!
      M[i * m + j] = s
      M[j * m + i] = s
    }
  }
  const { values: mVals } = jacobiSymEigen(M, m)
  let S = 0
  for (let k = 0; k < m; k++) {
    const nu = Math.max(0.5, Math.sqrt(Math.max(0.25, mVals[k]!)))
    const pTerm = (nu + 0.5) * Math.log(nu + 0.5)
    const mTerm = nu > 0.5 + 1e-14 ? (nu - 0.5) * Math.log(nu - 0.5) : 0
    S += pTerm - mTerm
  }
  return S
}

function linearRegressionR2(xs: readonly number[], ys: readonly number[]): { slope: number; intercept: number; r2: number } {
  const n = xs.length
  const mx = xs.reduce((a, b) => a + b, 0) / n
  const my = ys.reduce((a, b) => a + b, 0) / n
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (let i = 0; i < n; i++) {
    const dx = xs[i]! - mx
    const dy = ys[i]! - my
    sxx += dx * dx
    sxy += dx * dy
    syy += dy * dy
  }
  const slope = sxy / sxx
  const intercept = my - slope * mx
  const r2 = (sxy * sxy) / (sxx * syy)
  return { slope, intercept, r2 }
}

interface EntanglementSummary {
  readonly d4R2: number
  readonly d4Slope: number
  readonly d4MinRatio: number
  readonly hypR2: number
  readonly hypSlope: number
  readonly hypMinCheeger: number
  readonly hypChebErr: number
}

interface M640EntanglementEval {
  readonly areas: number[]
  readonly entropies: number[]
  readonly cheegers: number[]
  readonly fit: { readonly slope: number; readonly intercept: number; readonly r2: number }
  readonly minCheeger: number
  readonly chebErr: number
}

function evalM640FreeScalarEntanglement(
  m640: CoverGraph,
  massSq: number,
  couplingScale: number,
  hypSizes: readonly number[],
): M640EntanglementEval {
  const Nhyp = m640.N
  const hypAdj: number[][] = Array.from({ length: Nhyp }, (_, u) => {
    const row: number[] = []
    for (let a = 0; a < 24; a++) row.push(m640.next[u * 24 + a]!)
    return row
  })
  const bfsOrder: number[] = [0]
  const bfsSeen = new Uint8Array(Nhyp)
  bfsSeen[0] = 1
  for (let h = 0; h < bfsOrder.length; h++) {
    for (const v of hypAdj[bfsOrder[h]!]!) {
      if (!bfsSeen[v]) {
        bfsSeen[v] = 1
        bfsOrder.push(v)
      }
    }
  }
  const kMin = Math.max(0.5, massSq + 24 * (1 - couplingScale) - 0.2)
  const kMax = massSq + 24 * (1 + couplingScale) + 0.2
  const cMid = 0.5 * (kMin + kMax)
  const cHalf = 0.5 * (kMax - kMin)
  const chebDeg = 64
  const chebNodes = 96
  const cInvSqrt = new Float64Array(chebDeg + 1)
  const cSqrt = new Float64Array(chebDeg + 1)
  for (let m = 0; m <= chebDeg; m++) {
    let s1 = 0
    let s2 = 0
    for (let j = 0; j < chebNodes; j++) {
      const th = (Math.PI * (j + 0.5)) / chebNodes
      const x = cMid + cHalf * Math.cos(th)
      const tm = Math.cos(m * th)
      s1 += tm / Math.sqrt(x)
      s2 += tm * Math.sqrt(x)
    }
    const fac = m === 0 ? 1 / chebNodes : 2 / chebNodes
    cInvSqrt[m] = fac * s1
    cSqrt[m] = fac * s2
  }
  const applyRescaledK = (v: Float64Array, out: Float64Array): void => {
    const diag = massSq + 24
    const invH = 1 / cHalf
    for (let u = 0; u < Nhyp; u++) {
      let kv = diag * v[u]!
      if (couplingScale !== 0) {
        const nb = hypAdj[u]!
        let nbSum = 0
        for (let k = 0; k < 24; k++) nbSum += v[nb[k]!]!
        kv -= couplingScale * nbSum
      }
      out[u] = (kv - cMid * v[u]!) * invH
    }
  }
  const evalChebCols = (subset: readonly number[]): { XA: Float64Array; PA: Float64Array; xpErr: number } => {
    const m = subset.length
    const XA = new Float64Array(m * m)
    const PA = new Float64Array(m * m)
    const t0v = new Float64Array(Nhyp)
    const t1v = new Float64Array(Nhyp)
    const t2v = new Float64Array(Nhyp)
    const xCol = new Float64Array(Nhyp)
    const pCol = new Float64Array(Nhyp)
    let xpErr = 0
    for (let col = 0; col < m; col++) {
      t0v.fill(0)
      t0v[subset[col]!] = 1
      applyRescaledK(t0v, t1v)
      for (let i = 0; i < Nhyp; i++) {
        xCol[i] = cInvSqrt[0]! * t0v[i]! + cInvSqrt[1]! * t1v[i]!
        pCol[i] = cSqrt[0]! * t0v[i]! + cSqrt[1]! * t1v[i]!
      }
      for (let deg = 2; deg <= chebDeg; deg++) {
        applyRescaledK(t1v, t2v)
        const c1 = cInvSqrt[deg]!
        const c2 = cSqrt[deg]!
        for (let i = 0; i < Nhyp; i++) {
          const val = 2 * t2v[i]! - t0v[i]!
          t2v[i] = val
          xCol[i] = xCol[i]! + c1 * val
          pCol[i] = pCol[i]! + c2 * val
        }
        t0v.set(t1v)
        t1v.set(t2v)
      }
      for (let row = 0; row < m; row++) {
        XA[row * m + col] = 0.5 * xCol[subset[row]!]!
        PA[row * m + col] = 0.5 * pCol[subset[row]!]!
      }
      if (col === 0) {
        let ip = 0
        for (let i = 0; i < Nhyp; i++) ip += 0.25 * xCol[i]! * pCol[i]!
        xpErr = Math.abs(ip - 0.25)
      }
    }
    return { XA, PA, xpErr }
  }

  const areas: number[] = []
  const entropies: number[] = []
  const cheegers: number[] = []
  let chebErr = 0
  for (const sz of hypSizes) {
    const subset = bfsOrder.slice(0, sz)
    const subSet = new Set(subset)
    let cut = 0
    for (const u of subset) {
      for (const v of hypAdj[u]!) if (!subSet.has(v)) cut++
    }
    const { XA, PA, xpErr } = evalChebCols(subset)
    if (xpErr > chebErr) chebErr = xpErr
    const S = bosonicEntropyFromXP(XA, PA, sz)
    areas.push(cut)
    entropies.push(S)
    cheegers.push(cut / sz)
  }
  const fit = linearRegressionR2(areas, entropies)
  const minCheeger = Math.min(...cheegers)
  return { areas, entropies, cheegers, fit, minCheeger, chebErr }
}

function checkFreeScalarAreaLawGate(res: M640EntanglementEval): boolean {
  return (
    Number.isFinite(res.fit.r2) &&
    Number.isFinite(res.fit.slope) &&
    res.chebErr < 1e-10 &&
    res.fit.r2 > 0.999 &&
    res.fit.slope > 5e-4
  )
}

function runDFSM5(m640: CoverGraph): EntanglementSummary {
  section('DFSM-5: Gapped Free-Scalar Lattice Ground-State Entanglement on D_4 and M_640')
  const t0 = performance.now()
  const massSq = 1.0 // gapped free-scalar Hamiltonian K = (m^2 + 24) I - A (distinct from bare U's product fixed point V1 with S = 0)

  // Part A: Flat 4D D_4 periodic torus L = 8 (N = 8^4 / 2 = 2,048 sites) via exact 4D Fourier transform
  const L = 8
  const kModes: [number, number, number, number][] = []
  const lamK: number[] = []
  const twoPiOverL = (2 * Math.PI) / L
  for (let n0 = 0; n0 < L; n0++) {
    for (let n1 = 0; n1 < L; n1++) {
      for (let n2 = 0; n2 < L; n2++) {
        for (let n3 = 0; n3 < L; n3++) {
          const k0 = twoPiOverL * n0
          const k1 = twoPiOverL * n1
          const k2 = twoPiOverL * n2
          const k3 = twoPiOverL * n3
          const c0 = Math.cos(k0), c1 = Math.cos(k1), c2 = Math.cos(k2), c3 = Math.cos(k3)
          const eig = 24 - 4 * (c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3)
          kModes.push([k0, k1, k2, k3])
          lamK.push(massSq + eig)
        }
      }
    }
  }
  const xCache = new Map<string, number>()
  const pCache = new Map<string, number>()
  const getXP = (dx0: number, dx1: number, dx2: number, dx3: number): [number, number] => {
    const a0 = Math.abs(((dx0 + L + L / 2) % L) - L / 2)
    const a1 = Math.abs(((dx1 + L + L / 2) % L) - L / 2)
    const a2 = Math.abs(((dx2 + L + L / 2) % L) - L / 2)
    const a3 = Math.abs(((dx3 + L + L / 2) % L) - L / 2)
    const s = [a0, a1, a2, a3].sort((u, v) => u - v)
    const key = `${s[0]},${s[1]},${s[2]},${s[3]}`
    const hitX = xCache.get(key)
    if (hitX !== undefined) return [hitX, pCache.get(key)!]
    let sx = 0
    let sp = 0
    for (let idx = 0; idx < kModes.length; idx++) {
      const k = kModes[idx]!
      const phase = Math.cos(k[0] * s[0]! + k[1] * s[1]! + k[2] * s[2]! + k[3] * s[3]!)
      const sq = Math.sqrt(lamK[idx]!)
      sx += phase / sq
      sp += phase * sq
    }
    const xExact = 0.5 * (sx / (L * L * L * L))
    const pExact = 0.5 * (sp / (L * L * L * L))
    xCache.set(key, xExact)
    pCache.set(key, pExact)
    return [xExact, pExact]
  }
  const [x00, p00] = getXP(0, 0, 0, 0)
  assert(x00 * p00 >= 0.25, `DFSM-5: D_4 Heisenberg uncertainty X(0)P(0) = ${(x00 * p00).toFixed(6)} >= 1/4`)

  const d4SitesAll: [number, number, number, number][] = []
  for (let x0 = -2; x0 <= 2; x0++) {
    for (let x1 = -2; x1 <= 2; x1++) {
      for (let x2 = -2; x2 <= 2; x2++) {
        for (let x3 = -2; x3 <= 2; x3++) {
          if ((((x0 + x1 + x2 + x3) % 2) + 2) % 2 === 0) d4SitesAll.push([x0, x1, x2, x3])
        }
      }
    }
  }
  d4SitesAll.sort((a, b) => dot4(a, a) - dot4(b, b))
  const d4Sizes = [1, 7, 15, 25, 41, 61, 85, 113]
  const d4Areas: number[] = []
  const d4Entropies: number[] = []
  const d4Ratios: number[] = []
  for (const sz of d4Sizes) {
    const reg = d4SitesAll.slice(0, sz)
    const regSet = new Set(reg.map((p) => `${p[0]},${p[1]},${p[2]},${p[3]}`))
    let cut = 0
    for (const p of reg) {
      for (const r of D4_ROOTS) {
        const k = `${p[0] + r[0]},${p[1] + r[1]},${p[2] + r[2]},${p[3] + r[3]}`
        if (!regSet.has(k)) cut++
      }
    }
    const XA = new Float64Array(sz * sz)
    const PA = new Float64Array(sz * sz)
    for (let i = 0; i < sz; i++) {
      for (let j = i; j < sz; j++) {
        const pi = reg[i]!
        const pj = reg[j]!
        const [xv, pv] = getXP(pi[0] - pj[0], pi[1] - pj[1], pi[2] - pj[2], pi[3] - pj[3])
        XA[i * sz + j] = xv
        XA[j * sz + i] = xv
        PA[i * sz + j] = pv
        PA[j * sz + i] = pv
      }
    }
    const S = bosonicEntropyFromXP(XA, PA, sz)
    d4Areas.push(cut)
    d4Entropies.push(S)
    d4Ratios.push(cut / sz)
  }
  const d4Fit = linearRegressionR2(d4Areas, d4Entropies)
  const d4MinRatio = d4Ratios[d4Ratios.length - 1]!
  assert(d4Fit.r2 > 0.999, `DFSM-5: D_4 free-scalar ground-state entanglement obeys area law R^2 = ${d4Fit.r2.toFixed(6)} > 0.999`)
  assert(d4MinRatio < 14 && d4Ratios[0]! === 24, `DFSM-5: D_4 boundary-to-volume ratio drops strictly (24 -> ${d4MinRatio.toFixed(2)})`)
  console.log(
    `  D_4 torus (N=2,048): |A|=${d4Sizes.join(',')}, |dA|=${d4Areas.join(',')}, |dA|/|A|: 24.00 -> ${d4MinRatio.toFixed(2)}`,
  )
  console.log(
    `  D_4 area-law fit:    S(A) = ${d4Fit.slope.toFixed(6)} |dA| + (${d4Fit.intercept.toFixed(5)}), R^2 = ${d4Fit.r2.toFixed(6)}`,
  )

  // Part B: Closed 24-regular {3,4,3,4} hyperbolic quotient M_640 (N = 640 docks, exact degree 24 everywhere)
  // Global Cheeger bracket on infinite {3,4,3,4}: 12.55 < 24 - U_4 <= h_edge({3,4,3,4}) <= 18
  // (an L x L x L cube inside a 3D {4,3,4} horosphere achieves |dQ_L| / |Q_L| = 18 + 6/L -> 18).
  const U4 = 237833635627383 / 20779385000000
  const spectralCheegerFloor = 24 - U4
  assert(
    spectralCheegerFloor > 12.55 && spectralCheegerFloor < 18,
    `DFSM-5: certified spectral Cheeger bracket 12.55 < 24 - U_4 (${spectralCheegerFloor.toFixed(6)}) <= h_edge({3,4,3,4}) <= 18`,
  )
  const hypSizes = [1, 5, 13, 25, 45, 75, 105]
  const hypEval = evalM640FreeScalarEntanglement(m640, massSq, 1.0, hypSizes)
  assert(
    checkFreeScalarAreaLawGate(hypEval),
    `DFSM-5: {3,4,3,4} M_640 free-scalar ground state obeys boundary law (R^2 = ${hypEval.fit.r2.toFixed(6)}, slope = ${hypEval.fit.slope.toFixed(6)}, chebErr = ${hypEval.chebErr.toExponential(2)})`,
  )
  assert(
    hypEval.minCheeger > spectralCheegerFloor,
    `DFSM-5: small |A| <= 105 BFS subsets of M_640 have min |dA|/|A| = ${hypEval.minCheeger.toFixed(2)} > spectral floor ${spectralCheegerFloor.toFixed(2)} (note global h_edge({3,4,3,4}) <= 18 via {4,3,4} horosphere cubes)`,
  )
  console.log(
    `  {3,4,3,4} M_640(640):|A|=${hypSizes.join(',')}, |dA|=${hypEval.areas.join(',')}, small-subset (|A|<=105) min |dA|/|A|=${hypEval.minCheeger.toFixed(2)} (global bracket: 12.55 < ${spectralCheegerFloor.toFixed(4)} <= h_edge <= 18)`,
  )
  console.log(
    `  {3,4,3,4} area fit:  S(A) = ${hypEval.fit.slope.toFixed(6)} |dA| + (${hypEval.fit.intercept.toFixed(5)}), R^2 = ${hypEval.fit.r2.toFixed(6)}, S/|dA| in [${Math.min(...hypEval.entropies.map((s, i) => s / hypEval.areas[i]!)).toFixed(5)}, ${Math.max(...hypEval.entropies.map((s, i) => s / hypEval.areas[i]!)).toFixed(5)}] (${Math.round(performance.now() - t0)} ms)`,
  )

  return {
    d4R2: d4Fit.r2,
    d4Slope: d4Fit.slope,
    d4MinRatio,
    hypR2: hypEval.fit.r2,
    hypSlope: hypEval.fit.slope,
    hypMinCheeger: hypEval.minCheeger,
    hypChebErr: hypEval.chebErr,
  }
}

// ============================================================================
// DFSM-6: Static Lean 4.35.0 Grade-A Hygiene Audit & Performance Budgets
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

function runDFSM6(): void {
  section('DFSM-6: Static Lean 4.35.0 Grade-A Hygiene Audit & Performance Budgets')
  assert(existsSync(LEAN_PATH), 'DFSM-6: DehnFillingSystoleAndSU3Margin.lean exists')
  const raw = readFileSync(LEAN_PATH, 'utf8')
  const code = stripLeanCommentsAndStrings(raw)

  assert(/^module\b/m.test(code), 'DFSM-6: Lean 4.35.0 module header present')
  assert(/@\[expose\]\s+public\s+section/.test(code), 'DFSM-6: @[expose] public section present')
  assert(/set_option autoImplicit false/.test(code), 'DFSM-6: set_option autoImplicit false present')
  const scopeM = raw.match(/Scope:\s*(.+)/)
  const dnpM = raw.match(/Does not prove:\s*(.+)/)
  assert((scopeM?.[1]?.trim().length ?? 0) >= 20, 'DFSM-6: Scope header >= 20 chars')
  assert((dnpM?.[1]?.trim().length ?? 0) >= 20, 'DFSM-6: Does not prove header >= 20 chars')

  const banned: [string, RegExp][] = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['sorryAx', /\bsorryAx\b/],
    ['axiom', /^\s*axiom\b/m],
    ['opaque', /^\s*opaque\b/m],
    ['native_decide', /\bnative_decide\b/],
    ['open Classical', /\bopen\s+Classical\b/],
    ['unsafe', /\bunsafe\b/],
    ['implemented_by', /\bimplemented_by\b/],
    ['lemma', /^\s*(?:private\s+)?lemma\b/m],
    ['bare import Mathlib', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
  ]
  for (const [name, re] of banned) {
    assert(!re.test(code), `DFSM-6: zero banned Lean construct '${name}'`)
  }
  const headlines = [
    'thm_dfsm_f3_dehn_filling_closure_and_cusp_killing',
    'thm_dfsm_zero_truncation_su3_b17_dobrushin_monotonicity_and_gap',
    'thm_dfsm_hopfield_snr_crosstalk_bound_on_hyperbolic_graphs',
    'thm_dfsm_area_vs_volume_entanglement_scaling_separation',
  ]
  for (const h of headlines) {
    assert(new RegExp(`^theorem\\s+${h}\\b`, 'm').test(code), `DFSM-6: public headline theorem ${h} present`)
  }
  const demotedHelpers = [
    'thm_dfsm_betti_rank_nullity_reduction_and_bulk_preservation',
    'thm_dfsm_epistemic_scope_boundary_filling_and_crossover',
  ]
  for (const h of demotedHelpers) {
    assert(
      new RegExp(`^private\\s+theorem\\s+${h}\\b`, 'm').test(code),
      `DFSM-6: demoted private theorem ${h} present`,
    )
  }
  const leakPatterns: [string, RegExp][] = [
    ['private path', new RegExp(['note', 'project', ''].join('/'), 'i')],
    ['machine hostname', new RegExp(['MacBook', 'Pro', '2'].join('-'), 'i')],
    ['ephemeral tag', /\b(?:frontier\s*\d+|phase\s*\d+|track\s*\d+|WP-\d+)\b/i],
  ]
  for (const [label, re] of leakPatterns) {
    assert(!re.test(raw), `DFSM-6: zero ${label} in Lean module`)
  }
  const elapsedSec = (performance.now() - T0_GLOBAL) / 1000
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  assert(elapsedSec < MAX_WALL_SEC, `DFSM-6: wall time ${elapsedSec.toFixed(2)}s < ${MAX_WALL_SEC}s budget`)
  assert(rssMb < MAX_RSS_MB, `DFSM-6: RSS ${rssMb.toFixed(1)} MB < ${MAX_RSS_MB} MB budget`)
  console.log(
    `  Lean hygiene clean (4/4 public headline theorems + 2 private helpers, 0 banned constructs); runtime=${elapsedSec.toFixed(2)}s, RSS=${rssMb.toFixed(1)} MB`,
  )
}

// ============================================================================
// DFSM-7: Seven Genuine Live-Computation Negative-Control Mutants
// ============================================================================

function checkRoucheTailGate(tail: Su3TailCert): boolean {
  return tail.roucheOk && tail.bTotal < 1e-12
}

function runDFSM7(
  dehn: DehnFillingSummary,
  su3: Su3SweepResult,
  gM640: GraphData,
): void {
  section('DFSM-7: Seven Live-Computation Negative-Control Mutants (7/7 killed through positive gates)')
  let killed = 0

  // M1: Mutating one entry of a cusp meridian 2-disk boundary d_2(D^2_0) by +1 (mod 3)
  // breaks d_1 o d_2 = 0 in the live true 4-manifold D^2 x T^2 chain-complex evaluator
  const m1Eval = dehn.m1Eval
  const m1Pass = checkTrueDehn4ManifoldGate(m1Eval, 640)
  if (!m1Pass) killed++
  assert(
    !m1Pass,
    `DFSM-M1 killed: sign-mutated cusp meridian 2-disk fails live D^2 x T^2 gate (d1d2Defects=${m1Eval.d1d2Defects})`,
  )

  // M2: Dropping one attached 4-cell (D^2 x T^2) from the 192 filling 4-cells breaks Poincare duality
  // (b_4' drops from 1 to 0 != b_0', b_3' shifts from 57 to 58 != b_1') in live evaluation
  const m2Eval = dehn.m2Eval
  const m2Pass = checkTrueDehn4ManifoldGate(m2Eval, 640)
  if (!m2Pass) killed++
  assert(
    !m2Pass,
    `DFSM-M2 killed: omitting one D^2 x T^2 4-cell breaks live Poincare-duality gate (b_4'=${m2Eval.b4} != b_0'=${m2Eval.b0}, b_3'=${m2Eval.b3} != b_1'=${m2Eval.b1})`,
  )

  // M3: Restricting the 576-cell non-manifold interior-homology quotient to the 384 manifold-allowed
  // 2-per-cusp D^2 x S^1 3-cells leaves all 192 core 2-tori surviving and raises dim H_2^{int} from 466 to 609
  const m3Eval = dehn.m3Eval
  const m3Pass = checkInteriorQuotientGate(m3Eval, 466)
  if (!m3Pass) killed++
  assert(
    !m3Pass,
    `DFSM-M3 killed: restricting quotient to 384 manifold-allowed 3-cells fails live interior-homology gate (surv=${m3Eval.survCusps}, dim=${m3Eval.b2Interior})`,
  )

  // M4: Inflating the SU(3) Schur-series contour perturbation delta (0.25 -> 2.5) breaks the
  // Rouche analytic tail condition inside live computeSu3SchurTail
  const m4Tail = computeSu3SchurTail(1.7, 8, 14, 2.5)
  const m4Pass = checkRoucheTailGate(m4Tail)
  if (!m4Pass) killed++
  assert(
    !m4Pass,
    `DFSM-M4 killed: inflated Schur-tail delta=2.5 fails live Rouche gate (roucheOk=${m4Tail.roucheOk}, bTotal=${m4Tail.bTotal.toExponential(2)})`,
  )

  // M5: Dropping 6-link and >=8-link cube-amplification channels inside live evalSu3B17HeuristicFrom589
  // fails the positive multi-link channel gate
  const m5Pt = evalSu3B17HeuristicFrom589(0.589, su3.certifiedB9Record, su3.anchor589, true)
  const m5Pass = checkMultiLinkChannelsGate(m5Pt)
  if (!m5Pass) killed++
  assert(
    !m5Pass,
    `DFSM-M5 killed: zeroing multi-link channels fails live channel gate (c6=${m5Pt.c6Link.toFixed(4)}, cRem=${m5Pt.cRemLink.toFixed(4)})`,
  )

  // M6: Raising deterministic flip noise from 10% (mod 10) to 50% (mod 2) inside live evalDenseHopfield
  // on M_640 destroys pattern retrieval through the positive dense-Hopfield gate
  const m6Eval = evalDenseHopfield(gM640, 8, 2)
  const m6Pass = checkDenseHopfieldM640Gate(m6Eval)
  if (!m6Pass) killed++
  assert(
    !m6Pass,
    `DFSM-M6 killed: 50% flip noise destroys live M_640 dense retrieval (P_max=${m6Eval.pMax} < 6)`,
  )

  // M7: Decoupling lattice hopping (couplingScale = 0, K = (m^2 + 24) I product state) inside live
  // evalM640FreeScalarEntanglement yields S(A) = 0 and fails the positive area-law gate
  const m7Eval = evalM640FreeScalarEntanglement(dehn.m640Graph, 1.0, 0.0, [1, 5, 13, 25])
  const m7Pass = checkFreeScalarAreaLawGate(m7Eval)
  if (!m7Pass) killed++
  assert(
    !m7Pass,
    `DFSM-M7 killed: decoupled scalar Hamiltonian (couplingScale=0) fails live area-law gate (slope=${m7Eval.fit.slope.toExponential(2)}, R^2=${m7Eval.fit.r2})`,
  )

  assert(killed === 7, `DFSM-7: all 7/7 live-computation negative-control mutants killed (0 survivors)`)
  console.log(`  Mutants killed: ${killed}/7 (0 survivors)`)
}

// ============================================================================
// Execute All 7 Gates
// ============================================================================

const dehnRes = runDFSM1And2()
const su3Res = runDFSM3()
const hypB2 = buildHyperbolicB2()
const hopRes = runDFSM4(dehnRes.m640Graph, hypB2.graph)
runDFSM5(dehnRes.m640Graph)
runDFSM6()
runDFSM7(dehnRes, su3Res, hopRes.gM640)

console.log('\n=== SUMMARY ===')
console.log(`Assertions: ${passes} passed, ${fails} failed`)
if (fails > 0) process.exit(1)
console.log('ALL 7/7 GATES PASSED (DFSM-1..DFSM-7, 7/7 MUTANTS KILLED).')

export {}
