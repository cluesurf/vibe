// Deterministic Hyperbolic Vector Index, Three-Bank Prefix Filter, and Balanced-Ternary E_8 Quantizer:
//   1. HAnnIndex: Zero-randomness {3,4,3,4} Cartier-Foata hyperbolic navigable vector index paired
//      with exact O(d) Conway-Sloane E_8 / D_4 Voronoi lattice quantization (36 bytes/vector at 64D).
//   2. TriBankFilter: Compact 48-bit (6 bytes/key) hierarchical prefix and O(1) LCA upper-bound
//      filter mapping the exact 24 = 8 + 8 + 8 inscribed 16-cell partition of the 24-cell onto
//      three disjoint 8-trit banks inside a single 64-bit word.
//   3. BalancedTernaryMatrix & E8ExactIntMatrix: Strictly zero-float, bit-identical exact-integer
//      quantizer runtimes supporting 5-trits-per-byte (1.60 bits/weight) multiplication-free
//      balanced-ternary matmul and exact-integer Conway-Sloane E_8 block-quantized matmul.
//
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript clean.

import {
  ADJ24,
  CUSP_LAYER_FACETS,
  DOWNWARD_CUSP_18,
  coxeterDistance,
  coxeterLeftDescents,
  coxeterRelWord,
  coxeterRightDescents,
  coxeterWordKey,
  reduceCartierFoata,
  type CoxeterWord,
} from './hyperbolic-runtime'
import { THREE_BANKS_16CELL, type Trit } from './hyperbolic-knowledge-tree'

// =================================================================================================
// 0. BOUNDS HELPER, DETERMINISTIC HASHING, HALTON INTEGER SEQUENCES, AND EXACT FNV-1A 64-BIT
// =================================================================================================

function at<T>(arr: ArrayLike<T>, idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

const PRIMES_12: readonly bigint[] = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]
const PRIMES_16_NUM: readonly number[] = [
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53,
]
const U64_MASK = 0xffff_ffff_ffff_ffffn
const FNV64_OFFSET = 0xcbf2_9ce4_8422_2325n
const FNV64_PRIME = 0x0000_0100_0000_01b3n
const CUSP_LAYER_SET = new Set<number>(CUSP_LAYER_FACETS)

export function mixU32(seed: number): number {
  let z = (seed + 0x9e3779b9) >>> 0
  z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0
  z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0
  return (z ^ (z >>> 16)) >>> 0
}

export function hashBytesUtf8(text: string, salt: number): number {
  let h = (0x811c9dc5 ^ salt) >>> 0
  const bytes = new TextEncoder().encode(text)
  for (let i = 0; i < bytes.length; i++) {
    h = Math.imul((h ^ at(bytes, i)) >>> 0, 0x01000193) >>> 0
  }
  return mixU32((h ^ bytes.length) >>> 0)
}

export function fnv1a64SignedSliceHex(vals: readonly bigint[]): string {
  let h = FNV64_OFFSET
  for (let i = 0; i < vals.length; i++) {
    const u = BigInt.asUintN(64, at(vals, i))
    for (let shift = 0n; shift < 64n; shift += 8n) {
      const b = (u >> shift) & 0xffn
      h = ((h ^ b) * FNV64_PRIME) & U64_MASK
    }
  }
  return h.toString(16).padStart(16, '0')
}

export function fnv1a64UnsignedSliceHex(vals: readonly bigint[]): string {
  return fnv1a64SignedSliceHex(vals)
}

/**
 * Exact integer Halton (Van der Corput) value scaled to [0, 1024).
 * Zero floating point; bit-identical to Rust halton_int_1024.
 */
export function haltonInt1024(index: bigint, base: bigint): bigint {
  let idx = index
  let num = 0n
  let den = 1n
  while (idx > 0n) {
    const d = idx % base
    num = num * base + d
    den *= base
    idx /= base
    if (den > 1_000_000_000_000n) {
      break
    }
  }
  return (num * 1024n) / den
}

/**
 * Exact integer Irwin-Hall(12) quasi-Gaussian sample (zero floats, sigma ~= 1024).
 * Bit-identical to Rust deterministic_int_gaussian_1024.
 */
export function deterministicIntGaussian1024(idx: bigint): bigint {
  let sum = 0n
  for (let k = 0; k < PRIMES_12.length; k++) {
    const p = at(PRIMES_12, k)
    const shifted = idx + BigInt(k + 1) * 131n
    sum += haltonInt1024(shifted, p) - 512n
  }
  return sum
}

export function haltonF64(index: number, base: number): number {
  let idx = index
  let f = 1.0
  let r = 0.0
  while (idx > 0) {
    f /= base
    r += f * (idx % base)
    idx = Math.floor(idx / base)
  }
  return r
}

export function deterministicF64Gaussian(idx: number, dim: number): number {
  const baseIdx = idx * 67 + dim * 97 + 17
  let s = 0.0
  for (let k = 0; k < 12; k++) {
    const p = at(PRIMES_16_NUM, (dim + k) % PRIMES_16_NUM.length)
    s += haltonF64(baseIdx + k * 13 + 1, p) - 0.5
  }
  return s
}

function floorDivBigInt(a: bigint, b: bigint): bigint {
  const q = a / b
  const r = a % b
  return r < 0n ? q - 1n : q
}

function absBigInt(a: bigint): bigint {
  return a < 0n ? -a : a
}

// =================================================================================================
// 1. EXACT {3,4,3,4} ZERO-TABLE CARTIER-FOATA ROUTING & CUSP SHELL C_2
// =================================================================================================

export function hasLeftLayerDescent(word: CoxeterWord): boolean {
  const ldesc = coxeterLeftDescents(word)
  for (let i = 0; i < ldesc.length; i++) {
    if (CUSP_LAYER_SET.has(at(ldesc, i))) return true
  }
  return false
}

export function greedyNextHopCartierFoata(
  u: CoxeterWord,
  v: CoxeterWord,
  opts?: { readonly corruptWrongDirection?: boolean },
): number[] {
  if (coxeterWordKey(u) === coxeterWordKey(v)) {
    return u.slice()
  }
  if (opts?.corruptWrongDirection) {
    // Mutant: append a non-descent downward facet instead of a left descent of delta.
    const delta = coxeterRelWord(u, v)
    const ldesc = new Set<number>(coxeterLeftDescents(delta))
    for (const g of DOWNWARD_CUSP_18) {
      if (!ldesc.has(g)) {
        return reduceCartierFoata([...u, g])
      }
    }
  }
  const delta = coxeterRelWord(u, v)
  const ldesc = coxeterLeftDescents(delta)
  const rdescU = new Set<number>(coxeterRightDescents(u))
  for (let i = 0; i < ldesc.length; i++) {
    const g = at(ldesc, i)
    if (rdescU.has(g)) {
      return reduceCartierFoata([...u, g])
    }
  }
  for (let i = 0; i < ldesc.length; i++) {
    const g = at(ldesc, i)
    const cand = reduceCartierFoata([...u, g])
    if (!hasLeftLayerDescent(cand)) {
      return cand
    }
  }
  return reduceCartierFoata([...u, at(ldesc, 0)])
}

export interface CuspShellC2 {
  readonly cells: readonly number[][]
  readonly depth1Count: number
  readonly depth2Count: number
}

export function buildCuspC2(): CuspShellC2 {
  const cells: number[][] = [[]]
  const seen = new Set<string>([''])
  let depth1Count = 0
  for (const g1 of DOWNWARD_CUSP_18) {
    const w = [g1]
    const k = coxeterWordKey(w)
    if (!seen.has(k)) {
      seen.add(k)
      cells.push(w)
      depth1Count++
    }
  }
  const d1Snapshot = cells.slice(1)
  let depth2Count = 0
  for (const w1 of d1Snapshot) {
    for (let g2 = 0; g2 < 24; g2++) {
      const canon = reduceCartierFoata([...w1, g2])
      if (canon.length === 2 && !hasLeftLayerDescent(canon)) {
        const k = coxeterWordKey(canon)
        if (!seen.has(k)) {
          seen.add(k)
          cells.push(canon)
          depth2Count++
        }
      }
    }
  }
  return { cells, depth1Count, depth2Count }
}

// =================================================================================================
// 2. CONWAY-SLOANE D_4 & E_8 QUANTIZERS (FLOAT + EXACT-INTEGER ZERO-FLOAT + 4-BIT VORONOI CODEC)
// =================================================================================================

export function quantizeD4F64(x: readonly number[]): [number, number, number, number] {
  const f: [number, number, number, number] = [0, 0, 0, 0]
  let sum = 0
  let worstIdx = 0
  let worstErr = -1
  for (let i = 0; i < 4; i++) {
    const xi = at(x, i)
    const fi = Math.round(xi)
    f[i] = fi
    sum += fi
    const err = Math.abs(xi - fi)
    if (err > worstErr) {
      worstErr = err
      worstIdx = i
    }
  }
  if ((sum & 1) !== 0) {
    f[worstIdx] = at(f, worstIdx) + (at(x, worstIdx) >= at(f, worstIdx) ? 1 : -1)
  }
  return f
}

export function quantizeD8F64(
  x: readonly number[],
  opts?: { readonly skipParityFlip?: boolean },
): { readonly point: number[]; readonly sqDist: number } {
  const f = new Array<number>(8)
  let sum = 0
  let worstIdx = 0
  let worstErr = -1
  for (let i = 0; i < 8; i++) {
    const xi = at(x, i)
    const fi = Math.round(xi)
    f[i] = fi
    sum += fi
    const err = Math.abs(xi - fi)
    if (err > worstErr) {
      worstErr = err
      worstIdx = i
    }
  }
  if (!opts?.skipParityFlip && (sum & 1) !== 0) {
    f[worstIdx] = at(f, worstIdx) + (at(x, worstIdx) >= at(f, worstIdx) ? 1 : -1)
  }
  let sqDist = 0
  for (let i = 0; i < 8; i++) {
    const d = at(x, i) - at(f, i)
    sqDist += d * d
  }
  return { point: f, sqDist }
}

export function quantizeE8DoubledF64(
  x: readonly number[],
  opts?: { readonly skipParityFlip?: boolean; readonly dropHalfCoset?: boolean },
): number[] {
  const d8Int = quantizeD8F64(x, { skipParityFlip: opts?.skipParityFlip })
  if (opts?.dropHalfCoset) {
    return d8Int.point.map(v => 2 * v)
  }
  const shifted = x.map(v => v - 0.5)
  const d8Half = quantizeD8F64(shifted, { skipParityFlip: opts?.skipParityFlip })
  if (d8Int.sqDist <= d8Half.sqDist) {
    return d8Int.point.map(v => 2 * v)
  }
  return d8Half.point.map(v => 2 * v + 1)
}

/**
 * Strictly zero-float, exact-integer O(8) Conway-Sloane E_8 quantizer using BigInt.
 * Bit-identical to Rust quantize_e8_doubled_exact_int.
 */
export function quantizeE8DoubledExactInt(
  w: readonly bigint[],
  scale: bigint,
  opts?: { readonly skipParityFlip?: boolean },
): bigint[] {
  if (scale <= 0n) {
    throw new Error(`scale must be > 0, got ${scale}`)
  }
  const twoScale = 2n * scale
  const f = new Array<bigint>(8)
  const rInt = new Array<bigint>(8)
  let sumF = 0n
  let worstI = 0
  let worstAbsR = -1n
  for (let i = 0; i < 8; i++) {
    const wi = at(w, i)
    const fi = floorDivBigInt(2n * wi + scale, twoScale)
    f[i] = fi
    sumF += fi
    const ri = wi - scale * fi
    rInt[i] = ri
    const ar = absBigInt(ri)
    if (ar > worstAbsR) {
      worstAbsR = ar
      worstI = i
    }
  }
  if (!opts?.skipParityFlip && (sumF & 1n) !== 0n) {
    f[worstI] = at(f, worstI) + (at(rInt, worstI) >= 0n ? 1n : -1n)
  }
  let distD8 = 0n
  for (let i = 0; i < 8; i++) {
    const d = at(w, i) - scale * at(f, i)
    distD8 += d * d
  }

  const g = new Array<bigint>(8)
  const rHalf = new Array<bigint>(8)
  let sumG = 0n
  let worstH = 0
  let worstAbsRh = -1n
  for (let i = 0; i < 8; i++) {
    const wi = at(w, i)
    const gi = floorDivBigInt(wi, scale)
    g[i] = gi
    sumG += gi
    const rhi = 2n * wi - scale * (2n * gi + 1n)
    rHalf[i] = rhi
    const ar = absBigInt(rhi)
    if (ar > worstAbsRh) {
      worstAbsRh = ar
      worstH = i
    }
  }
  if (!opts?.skipParityFlip && (sumG & 1n) !== 0n) {
    g[worstH] = at(g, worstH) + (at(rHalf, worstH) >= 0n ? 1n : -1n)
  }
  let distH8x4 = 0n
  for (let i = 0; i < 8; i++) {
    const d = 2n * at(w, i) - scale * (2n * at(g, i) + 1n)
    distH8x4 += d * d
  }

  if (4n * distD8 <= distH8x4) {
    return f.map(v => 2n * v)
  }
  return g.map(v => 2n * v + 1n)
}

export function isE8Doubled(u: readonly number[]): boolean {
  if (u.length !== 8) return false
  const p0 = ((at(u, 0) % 2) + 2) % 2
  let sum = 0
  for (let i = 0; i < 8; i++) {
    const ui = at(u, i)
    if (!Number.isInteger(ui)) return false
    if (((ui % 2) + 2) % 2 !== p0) return false
    sum += ui
  }
  return ((sum % 4) + 4) % 4 === 0
}

export function isE8DoubledBigInt(u: readonly bigint[]): boolean {
  if (u.length !== 8) return false
  const p0 = ((at(u, 0) % 2n) + 2n) % 2n
  let sum = 0n
  for (let i = 0; i < 8; i++) {
    const ui = at(u, i)
    if (((ui % 2n) + 2n) % 2n !== p0) return false
    sum += ui
  }
  return ((sum % 4n) + 4n) % 4n === 0n
}

export function e8DoubledToUnimodular(u: readonly number[]): number[] {
  const c7 = at(u, 7)
  const c = new Array<number>(8)
  c[7] = c7
  for (let i = 6; i >= 1; i--) {
    const rhs = i === 6 ? at(u, 6) - c7 : at(u, i) + 2 * at(c, i + 1) - c7
    c[i] = rhs / 2
  }
  c[0] = (at(u, 0) + 2 * at(c, 1) - c7) / 4
  return c
}

export function e8UnimodularToDoubled(
  c: readonly number[],
  opts?: { readonly corruptB0?: boolean },
): number[] {
  const c7 = at(c, 7)
  const u = new Array<number>(8)
  const b0Mul = opts?.corruptB0 ? 2 : 4
  u[0] = b0Mul * at(c, 0) - 2 * at(c, 1) + c7
  for (let i = 1; i < 6; i++) {
    u[i] = 2 * at(c, i) - 2 * at(c, i + 1) + c7
  }
  u[6] = 2 * at(c, 6) + c7
  u[7] = c7
  return u
}

export function e8Voronoi4BitPack(u: readonly number[]): number {
  const c = e8DoubledToUnimodular(u)
  let word = 0
  for (let i = 0; i < 8; i++) {
    const nib = ((at(c, i) % 16) + 16) % 16
    word = (word | (nib << (4 * i))) >>> 0
  }
  return word >>> 0
}

export function e8Voronoi4BitUnpackExactInt(
  word: number,
  opts?: { readonly corruptB0?: boolean },
): bigint[] {
  const c = new Array<number>(8)
  for (let i = 0; i < 8; i++) {
    c[i] = (word >>> (4 * i)) & 0xf
  }
  const uRaw = e8UnimodularToDoubled(c, opts).map(v => BigInt(v))
  const uQ = quantizeE8DoubledExactInt(uRaw, 32n)
  return uRaw.map((v, i) => v - 16n * at(uQ, i))
}

export function e8Voronoi4BitUnpack(
  word: number,
  opts?: { readonly corruptB0?: boolean },
): number[] {
  return e8Voronoi4BitUnpackExactInt(word, opts).map(v => Number(v))
}

// =================================================================================================
// 3. PILLAR 1: DETERMINISTIC HYPERBOLIC VECTOR INDEX (H-ANN)
// =================================================================================================

export interface E8PackedVec64 {
  readonly codes: readonly number[] // length 8 (u32 each)
  readonly scale: number // f32
}

export function encodeE8Vec64(
  v: readonly number[],
  opts?: { readonly corruptVoronoiScaleTooSmall?: boolean },
): {
  readonly packed: E8PackedVec64
  readonly recon: number[]
} {
  let maxBlkL2 = 0
  for (let blk = 0; blk < 8; blk++) {
    let s2 = 0
    for (let j = 0; j < 8; j++) {
      const x = at(v, blk * 8 + j)
      s2 += x * x
    }
    const l2 = Math.sqrt(s2)
    if (l2 > maxBlkL2) maxBlkL2 = l2
  }
  if (opts?.corruptVoronoiScaleTooSmall) {
    // Live mutant: divide by 24.0 instead of 10.6 and omit wrap retries so blocks exceed V(16 E_8)!
    const scale = Math.fround(maxBlkL2 > 1e-12 ? maxBlkL2 / 24.0 : 1.0)
    const invS = 1.0 / scale
    const codes = new Array<number>(8)
    const recon = new Array<number>(64)
    for (let blk = 0; blk < 8; blk++) {
      const x = new Array<number>(8)
      for (let j = 0; j < 8; j++) x[j] = at(v, blk * 8 + j) * invS
      const u = quantizeE8DoubledF64(x)
      codes[blk] = e8Voronoi4BitPack(u)
      for (let j = 0; j < 8; j++) recon[blk * 8 + j] = at(u, j) * 0.5 * scale
    }
    return { packed: { codes, scale }, recon }
  }
  let scaleF64 = maxBlkL2 > 1e-12 ? maxBlkL2 / 10.6 : 1.0
  for (let attempt = 0; attempt < 4; attempt++) {
    const scale = Math.fround(scaleF64)
    const invS = 1.0 / scale
    const codes = new Array<number>(8)
    const recon = new Array<number>(64)
    let wrapped = false
    for (let blk = 0; blk < 8; blk++) {
      const x = new Array<number>(8)
      for (let j = 0; j < 8; j++) x[j] = at(v, blk * 8 + j) * invS
      const u = quantizeE8DoubledF64(x)
      const code = e8Voronoi4BitPack(u)
      const uDec = e8Voronoi4BitUnpack(code)
      for (let j = 0; j < 8; j++) {
        if (at(uDec, j) !== at(u, j)) {
          wrapped = true
          break
        }
      }
      if (wrapped) break
      codes[blk] = code
      for (let j = 0; j < 8; j++) recon[blk * 8 + j] = at(uDec, j) * 0.5 * scale
    }
    if (!wrapped) {
      return { packed: { codes, scale }, recon }
    }
    scaleF64 *= 1.15
  }
  const scale = Math.fround(scaleF64)
  const invS = 1.0 / scale
  const codes = new Array<number>(8)
  const recon = new Array<number>(64)
  for (let blk = 0; blk < 8; blk++) {
    const x = new Array<number>(8)
    for (let j = 0; j < 8; j++) x[j] = at(v, blk * 8 + j) * invS
    const u = quantizeE8DoubledF64(x)
    const code = e8Voronoi4BitPack(u)
    const uDec = e8Voronoi4BitUnpack(code)
    codes[blk] = code
    for (let j = 0; j < 8; j++) recon[blk * 8 + j] = at(uDec, j) * 0.5 * scale
  }
  return { packed: { codes, scale }, recon }
}

export function decodeE8Vec64(packed: E8PackedVec64): number[] {
  const recon = new Array<number>(64)
  for (let blk = 0; blk < 8; blk++) {
    const uDec = e8Voronoi4BitUnpack(at(packed.codes, blk))
    for (let j = 0; j < 8; j++) {
      recon[blk * 8 + j] = at(uDec, j) * 0.5 * packed.scale
    }
  }
  return recon
}

function l2SqQueryE8Packed(query: readonly number[], packed: E8PackedVec64): number {
  const halfS = packed.scale * 0.5
  let acc = 0
  for (let blk = 0; blk < 8; blk++) {
    const uDec = e8Voronoi4BitUnpack(at(packed.codes, blk))
    const off = blk * 8
    for (let j = 0; j < 8; j++) {
      const d = at(query, off + j) - at(uDec, j) * halfS
      acc += d * d
    }
  }
  return acc
}

function l2Sq64(a: readonly number[], b: readonly number[]): number {
  let acc = 0
  for (let i = 0; i < 64; i++) {
    const d = at(a, i) - at(b, i)
    acc += d * d
  }
  return acc
}

function deterministicKmeans64(
  data: readonly (readonly number[])[],
  indices: readonly number[],
  k: number,
  iters: number,
): number[][] {
  if (indices.length === 0 || k === 0) return []
  const effK = Math.min(k, indices.length)
  const mean = new Array<number>(64).fill(0)
  for (let p = 0; p < indices.length; p++) {
    const v = at(data, at(indices, p))
    for (let d = 0; d < 64; d++) mean[d] = at(mean, d) + at(v, d)
  }
  for (let d = 0; d < 64; d++) mean[d] = at(mean, d) / indices.length

  let firstIdx = at(indices, 0)
  let bestD = -1
  for (let p = 0; p < indices.length; p++) {
    const idx = at(indices, p)
    const dist = l2Sq64(at(data, idx), mean)
    if (dist > bestD) {
      bestD = dist
      firstIdx = idx
    }
  }

  const centroids: number[][] = [at(data, firstIdx).slice()]
  const minDist = new Array<number>(indices.length).fill(Infinity)
  for (let c = 1; c < effK; c++) {
    const last = at(centroids, centroids.length - 1)
    let farPos = 0
    let farD = -1
    for (let p = 0; p < indices.length; p++) {
      const d = l2Sq64(at(data, at(indices, p)), last)
      if (d < at(minDist, p)) minDist[p] = d
      if (at(minDist, p) > farD) {
        farD = at(minDist, p)
        farPos = p
      }
    }
    centroids.push(at(data, at(indices, farPos)).slice())
  }

  for (let it = 0; it < iters; it++) {
    const sums = Array.from({ length: effK }, () => new Array<number>(64).fill(0))
    const counts = new Array<number>(effK).fill(0)
    for (let p = 0; p < indices.length; p++) {
      const v = at(data, at(indices, p))
      let bestC = 0
      let bestDist = Infinity
      for (let c = 0; c < effK; c++) {
        const d = l2Sq64(v, at(centroids, c))
        if (d < bestDist) {
          bestDist = d
          bestC = c
        }
      }
      counts[bestC] = at(counts, bestC) + 1
      const sc = at(sums, bestC)
      for (let d = 0; d < 64; d++) sc[d] = at(sc, d) + at(v, d)
    }
    for (let c = 0; c < effK; c++) {
      const cnt = at(counts, c)
      if (cnt > 0) {
        const sc = at(sums, c)
        const cent = at(centroids, c)
        for (let d = 0; d < 64; d++) cent[d] = at(sc, d) / cnt
      }
    }
  }
  return centroids
}

export interface HAnnSearchResult {
  readonly ids: readonly number[]
  readonly candidateEvals: number
  readonly coxeterGeodesicHops: number
}

/**
 * Deterministic Zero-Randomness Hyperbolic Vector Index (H-ANN):
 * Combines 36-byte/vector E_8 / 16 E_8 Voronoi codes decoded on the fly (zero cached f64
 * reconstructions) with the 349-cell {3,4,3,4} depth-2 cusp hybrid navigable cell graph
 * (18 depth-1 cones, 330 depth-2 cells, 12 Euclidean + up to 6 Coxeter C_2 neighbors).
 */
export class HAnnIndex {
  readonly d1Centroids: readonly number[][]
  readonly d2Cells: readonly number[][]
  readonly d2WordToId: ReadonlyMap<string, number>
  readonly d1Children: readonly number[][]
  readonly d2Centroids: readonly number[][]
  readonly d2Neighbors: readonly number[][]
  readonly d2Buckets: readonly number[][]
  readonly e8Packed: readonly E8PackedVec64[]

  private constructor(
    d1Centroids: number[][],
    d2Cells: number[][],
    d2WordToId: Map<string, number>,
    d1Children: number[][],
    d2Centroids: number[][],
    d2Neighbors: number[][],
    d2Buckets: number[][],
    e8Packed: E8PackedVec64[],
  ) {
    this.d1Centroids = d1Centroids
    this.d2Cells = d2Cells
    this.d2WordToId = d2WordToId
    this.d1Children = d1Children
    this.d2Centroids = d2Centroids
    this.d2Neighbors = d2Neighbors
    this.d2Buckets = d2Buckets
    this.e8Packed = e8Packed
  }

  static build(data: readonly (readonly number[])[]): HAnnIndex {
    const c2 = buildCuspC2()
    const d1Words = c2.cells.slice(1, 1 + c2.depth1Count)
    const d2Cells = c2.cells.slice(1 + c2.depth1Count)
    const nD2 = d2Cells.length
    const d2WordToId = new Map<string, number>()
    for (let i = 0; i < nD2; i++) {
      d2WordToId.set(coxeterWordKey(at(d2Cells, i)), i)
    }

    const facetToCone = new Map<number, number>()
    for (let i = 0; i < d1Words.length; i++) {
      facetToCone.set(at(at(d1Words, i), 0), i)
    }
    const d1Children: number[][] = Array.from({ length: 18 }, () => [])
    for (let i = 0; i < nD2; i++) {
      const ldesc = coxeterLeftDescents(at(d2Cells, i))
      const cone = facetToCone.get(at(ldesc, 0)) ?? 0
      at(d1Children, cone).push(i)
    }

    const e8Packed: E8PackedVec64[] = []
    const buildRecon: number[][] = []
    for (let i = 0; i < data.length; i++) {
      const enc = encodeE8Vec64(at(data, i))
      e8Packed.push(enc.packed)
      buildRecon.push(enc.recon)
    }

    const allIdx = Array.from({ length: data.length }, (_, i) => i)
    const d1Centroids = deterministicKmeans64(buildRecon, allIdx, 18, 4)
    const coneMembers: number[][] = Array.from({ length: 18 }, () => [])
    for (let i = 0; i < buildRecon.length; i++) {
      let bestC = 0
      let bestD = Infinity
      for (let c = 0; c < d1Centroids.length; c++) {
        const d = l2Sq64(at(buildRecon, i), at(d1Centroids, c))
        if (d < bestD) {
          bestD = d
          bestC = c
        }
      }
      at(coneMembers, bestC).push(i)
    }

    const d2Centroids: number[][] = Array.from({ length: nD2 }, () => new Array<number>(64).fill(0))
    const d2Buckets: number[][] = Array.from({ length: nD2 }, () => [])
    for (let cone = 0; cone < 18; cone++) {
      const children = at(d1Children, cone)
      const members = at(coneMembers, cone)
      if (members.length === 0) {
        const fallback = at(d1Centroids, Math.min(cone, d1Centroids.length - 1))
        for (const cid of children) d2Centroids[cid] = fallback.slice()
        continue
      }
      const subCents = deterministicKmeans64(buildRecon, members, children.length, 3)
      for (let p = 0; p < children.length; p++) {
        d2Centroids[at(children, p)] = at(subCents, p % subCents.length).slice()
      }
      for (const vid of members) {
        let bestCid = at(children, 0)
        let bestD = Infinity
        for (const cid of children) {
          const d = l2Sq64(at(buildRecon, vid), at(d2Centroids, cid))
          if (d < bestD) {
            bestD = d
            bestCid = cid
          }
        }
        at(d2Buckets, bestCid).push(vid)
      }
    }

    const d2Neighbors: number[][] = Array.from({ length: nD2 }, () => [])
    for (let i = 0; i < nD2; i++) {
      const scores: Array<{ readonly id: number; readonly dist: number }> = []
      for (let j = 0; j < nD2; j++) {
        if (i !== j) scores.push({ id: j, dist: l2Sq64(at(d2Centroids, i), at(d2Centroids, j)) })
      }
      scores.sort((a, b) => a.dist - b.dist || a.id - b.id)
      const nbrs = scores.slice(0, 12).map(s => s.id)
      const nbrSet = new Set<number>(nbrs)
      for (let j = 0; j < nD2 && nbrs.length < 18; j++) {
        if (i !== j && !nbrSet.has(j) && coxeterDistance(at(d2Cells, i), at(d2Cells, j)) <= 2) {
          nbrs.push(j)
          nbrSet.add(j)
        }
      }
      d2Neighbors[i] = nbrs
    }

    return new HAnnIndex(
      d1Centroids,
      d2Cells,
      d2WordToId,
      d1Children,
      d2Centroids,
      d2Neighbors,
      d2Buckets,
      e8Packed,
    )
  }

  search(
    query: readonly number[],
    k: number,
    efCells: number,
    rawData?: readonly (readonly number[])[],
    rerankTop = 32,
  ): HAnnSearchResult {
    let evals = 0
    let geodesicHops = 0
    const coneDists: Array<{ readonly id: number; readonly dist: number }> = []
    for (let c = 0; c < this.d1Centroids.length; c++) {
      evals++
      coneDists.push({ id: c, dist: l2Sq64(query, at(this.d1Centroids, c)) })
    }
    coneDists.sort((a, b) => a.dist - b.dist || a.id - b.id)

    const visited = new Uint8Array(this.d2Cells.length)
    const frontier: Array<{ readonly id: number; readonly dist: number }> = []
    const coneBestCell: Array<number | undefined> = [undefined, undefined]
    for (let t = 0; t < Math.min(2, coneDists.length); t++) {
      const cone = at(coneDists, t).id
      let bestCid: number | undefined
      let bestD = Infinity
      for (const cid of at(this.d1Children, cone)) {
        if (visited[cid] === 0) {
          visited[cid] = 1
          evals++
          const d = l2Sq64(query, at(this.d2Centroids, cid))
          if (d < bestD) {
            bestD = d
            bestCid = cid
          }
          frontier.push({ id: cid, dist: d })
        }
      }
      coneBestCell[t] = bestCid
    }

    const c0 = coneBestCell[0]
    const c1 = coneBestCell[1]
    if (c0 !== undefined && c1 !== undefined) {
      let curWord = at(this.d2Cells, c0).slice()
      const dstWord = at(this.d2Cells, c1)
      const dstKey = coxeterWordKey(dstWord)
      while (coxeterWordKey(curWord) !== dstKey && geodesicHops < 6) {
        curWord = greedyNextHopCartierFoata(curWord, dstWord)
        geodesicHops++
        const cid = this.d2WordToId.get(coxeterWordKey(curWord))
        if (cid !== undefined && visited[cid] === 0) {
          visited[cid] = 1
          evals++
          frontier.push({ id: cid, dist: l2Sq64(query, at(this.d2Centroids, cid)) })
        }
      }
    }

    const candidates: Array<{ readonly id: number; readonly dist: number }> = []
    let probed = 0
    while (frontier.length > 0 && (probed < efCells || candidates.length < k)) {
      frontier.sort((a, b) => a.dist - b.dist || a.id - b.id)
      const cur = frontier.shift()!
      probed++
      for (const vid of at(this.d2Buckets, cur.id)) {
        evals++
        candidates.push({ id: vid, dist: l2SqQueryE8Packed(query, at(this.e8Packed, vid)) })
      }
      for (const nbr of at(this.d2Neighbors, cur.id)) {
        if (visited[nbr] === 0) {
          visited[nbr] = 1
          evals++
          frontier.push({ id: nbr, dist: l2Sq64(query, at(this.d2Centroids, nbr)) })
        }
      }
    }

    candidates.sort((a, b) => a.dist - b.dist || a.id - b.id)
    if (rawData) {
      const rr = Math.min(Math.max(rerankTop, k), candidates.length)
      const reranked: Array<{ readonly id: number; readonly dist: number }> = []
      for (let i = 0; i < rr; i++) {
        const vid = at(candidates, i).id
        evals++
        reranked.push({ id: vid, dist: l2Sq64(query, at(rawData, vid)) })
      }
      reranked.sort((a, b) => a.dist - b.dist || a.id - b.id)
      return {
        ids: reranked.slice(0, k).map(x => x.id),
        candidateEvals: evals,
        coxeterGeodesicHops: geodesicHops,
      }
    }
    return {
      ids: candidates.slice(0, k).map(x => x.id),
      candidateEvals: evals,
      coxeterGeodesicHops: geodesicHops,
    }
  }
}

// =================================================================================================
// 4. PILLAR 2: COMPACT THREE-BANK 48-BIT PREFIX & O(1) LCA FILTER (BIG-ENDIAN MSB HIERARCHICAL)
// =================================================================================================

export const BANK0_MASK_48 = 0x0000_ffff_0000_0000n
export const BANK1_MASK_48 = 0x0000_0000_ffff_0000n
export const BANK2_MASK_48 = 0x0000_0000_0000_ffffn
export const ALL3_MASK_48 = BANK0_MASK_48 | BANK1_MASK_48 | BANK2_MASK_48

/**
 * Encodes a u32 hash into 8 balanced trits packed into base-3 integer [0, 6560] (< 2^16).
 * Bit-identical to Rust encode_bank8_from_hash.
 */
export function encodeBank8FromHash(hash: number): number {
  let x = hash >>> 0
  let val = 0
  let pow3 = 1
  for (let i = 0; i < 8; i++) {
    const d = x % 3
    val += d * pow3
    pow3 *= 3
    x = Math.floor(x / 3)
    if (i === 4) {
      x = mixU32((hash ^ 0x517cc1b7) >>> 0)
    }
  }
  return val
}

export function decodeBank8ToTrits(code: number): readonly Trit[] {
  if (!Number.isInteger(code) || code < 0 || code >= 6561) {
    throw new Error(`Invalid bank8 code ${code} (expected 0..6560)`)
  }
  const out: Trit[] = new Array<Trit>(8)
  let rem = code
  for (let i = 0; i < 8; i++) {
    const d = rem % 3
    out[i] = d === 0 ? -1 : d === 1 ? 0 : 1
    rem = Math.floor(rem / 3)
  }
  return out
}

export function packTriBank48(
  b0: number,
  b1: number,
  b2: number,
  opts?: { readonly corruptOverlapBanks?: boolean; readonly corruptLsbOrder?: boolean },
): bigint {
  if (b0 < 0 || b0 >= 6561 || b1 < 0 || b1 >= 6561 || b2 < 0 || b2 >= 6561) {
    throw new Error(`Bank code out of [0, 6560]: (${b0}, ${b1}, ${b2})`)
  }
  if (opts?.corruptOverlapBanks) {
    // Mutant: shift b1 by 28 bits instead of 16, overlapping into Bank 0 (bits 32..47)!
    return (BigInt(b0) << 32n) | (BigInt(b1) << 28n) | BigInt(b2)
  }
  if (opts?.corruptLsbOrder) {
    // Mutant: inverted LSB Tier-0 layout breaking contiguous sorted prefix ranges!
    return BigInt(b0) | (BigInt(b1) << 16n) | (BigInt(b2) << 32n)
  }
  return (BigInt(b0) << 32n) | (BigInt(b1) << 16n) | BigInt(b2)
}

export function unpackTriBank48(word: bigint): readonly [number, number, number] {
  const b0 = Number((word >> 32n) & 0xffffn)
  const b1 = Number((word >> 16n) & 0xffffn)
  const b2 = Number(word & 0xffffn)
  return [b0, b1, b2]
}

/**
 * Computes the exact 48-bit (6-byte) hierarchical TriBank signature word for a path's segments.
 * Bit-identical to Rust tribank_word_for_segments.
 */
export function triBankWordForSegments(
  segs: readonly string[],
  tier0Depth: number,
  tier1Depth: number,
  opts?: { readonly corruptOverlapBanks?: boolean; readonly corruptLsbOrder?: boolean },
): bigint {
  let h0 = (0x811c9dc5 ^ 0x1001) >>> 0
  let h1 = (0x811c9dc5 ^ 0x2002) >>> 0
  let h2 = (0x811c9dc5 ^ 0x3003) >>> 0
  for (let i = 0; i < segs.length; i++) {
    const salt = (Math.imul(i, 0x9e37) ^ 0x4004) >>> 0
    const sh = hashBytesUtf8(at(segs, i), salt)
    if (i < tier0Depth) {
      h0 = mixU32(Math.imul((h0 ^ sh) >>> 0, 0x01000193) >>> 0)
    }
    if (i < tier1Depth) {
      h1 = mixU32(Math.imul((h1 ^ sh) >>> 0, 0x01000193) >>> 0)
    }
    h2 = mixU32(Math.imul((h2 ^ sh) >>> 0, 0x01000193) >>> 0)
  }
  return packTriBank48(
    encodeBank8FromHash(h0),
    encodeBank8FromHash(h1),
    encodeBank8FromHash(h2),
    opts,
  )
}

/**
 * Exact O(1) sound LCA depth upper bound from two 48-bit TriBank words.
 */
export function triBankLcaUpperBound(
  wordA: bigint,
  wordB: bigint,
  tier0Depth: number,
  tier1Depth: number,
  maxDepth: number,
  opts?: { readonly corruptOffByOne?: boolean },
): number {
  const diff = wordA ^ wordB
  const delta = opts?.corruptOffByOne ? 2 : 1
  if ((diff & BANK0_MASK_48) !== 0n) {
    return Math.max(0, tier0Depth - delta)
  }
  if ((diff & BANK1_MASK_48) !== 0n) {
    return Math.max(0, tier1Depth - delta)
  }
  if ((diff & BANK2_MASK_48) !== 0n) {
    return Math.max(0, maxDepth - delta)
  }
  return maxDepth
}

export function triBankWordTo24CellDock(word: bigint): readonly Trit[] {
  const [b0, b1, b2] = unpackTriBank48(word)
  const t0 = decodeBank8ToTrits(b0)
  const t1 = decodeBank8ToTrits(b1)
  const t2 = decodeBank8ToTrits(b2)
  const dock: Trit[] = new Array<Trit>(24).fill(0)
  for (let i = 0; i < 8; i++) dock[at(THREE_BANKS_16CELL[0], i)] = at(t0, i)
  for (let i = 0; i < 8; i++) dock[at(THREE_BANKS_16CELL[1], i)] = at(t1, i)
  for (let i = 0; i < 8; i++) dock[at(THREE_BANKS_16CELL[2], i)] = at(t2, i)
  return dock
}

export class TriBankFilter {
  readonly tier0Depth: number
  readonly tier1Depth: number
  readonly maxDepth: number
  private readonly words: bigint[] = []
  private readonly segsList: string[][] = []
  private readonly corruptOverlapBanks: boolean

  constructor(
    tier0Depth = 2,
    tier1Depth = 3,
    maxDepth = 4,
    opts?: { readonly corruptOverlapBanks?: boolean },
  ) {
    if (tier0Depth < 1 || tier1Depth <= tier0Depth || maxDepth < tier1Depth) {
      throw new Error(`Invalid depths: (${tier0Depth}, ${tier1Depth}, ${maxDepth})`)
    }
    this.tier0Depth = tier0Depth
    this.tier1Depth = tier1Depth
    this.maxDepth = maxDepth
    this.corruptOverlapBanks = opts?.corruptOverlapBanks ?? false
  }

  get size(): number {
    return this.words.length
  }

  insert(segs: readonly string[]): number {
    const id = this.words.length
    const w = triBankWordForSegments(segs, this.tier0Depth, this.tier1Depth, {
      corruptOverlapBanks: this.corruptOverlapBanks,
    })
    this.words.push(w)
    this.segsList.push(segs.slice())
    return id
  }

  wordOf(id: number): bigint {
    return at(this.words, id, 'TriBankFilter id')
  }

  segmentsOf(id: number): readonly string[] {
    return at(this.segsList, id, 'TriBankFilter id')
  }

  queryMask(querySegs: readonly string[], tier: 0 | 1 | 2): number[] {
    const qw = triBankWordForSegments(querySegs, this.tier0Depth, this.tier1Depth, {
      corruptOverlapBanks: this.corruptOverlapBanks,
    })
    const mask =
      tier === 0
        ? BANK0_MASK_48
        : tier === 1
          ? BANK0_MASK_48 | BANK1_MASK_48
          : ALL3_MASK_48
    const out: number[] = []
    for (let i = 0; i < this.words.length; i++) {
      if (((at(this.words, i) ^ qw) & mask) === 0n) {
        out.push(i)
      }
    }
    return out
  }

  querySortedRange(querySegs: readonly string[], tier: 0 | 1 | 2): number[] {
    const qw = triBankWordForSegments(querySegs, this.tier0Depth, this.tier1Depth, {
      corruptOverlapBanks: this.corruptOverlapBanks,
    })
    const pairs = this.words.map((word, id) => ({ word, id }))
    pairs.sort((a, b) => (a.word < b.word ? -1 : a.word > b.word ? 1 : a.id - b.id))
    let lo: bigint
    let hi: bigint
    if (tier === 0) {
      lo = qw & BANK0_MASK_48
      hi = lo + (1n << 32n)
    } else if (tier === 1) {
      lo = qw & (BANK0_MASK_48 | BANK1_MASK_48)
      hi = lo + (1n << 16n)
    } else {
      lo = qw
      hi = qw + 1n
    }
    const lowerBound = (target: bigint): number => {
      let l = 0
      let r = pairs.length
      while (l < r) {
        const m = (l + r) >>> 1
        if (at(pairs, m).word < target) l = m + 1
        else r = m
      }
      return l
    }
    const start = lowerBound(lo)
    const end = lowerBound(hi)
    const out: number[] = []
    for (let i = start; i < end; i++) {
      out.push(at(pairs, i).id)
    }
    out.sort((a, b) => a - b)
    return out
  }

  lcaUpperBoundById(idA: number, idB: number, opts?: { readonly corruptOffByOne?: boolean }): number {
    return triBankLcaUpperBound(
      this.wordOf(idA),
      this.wordOf(idB),
      this.tier0Depth,
      this.tier1Depth,
      this.maxDepth,
      opts,
    )
  }
}

// =================================================================================================
// 5. PILLAR 3: BALANCED-TERNARY (1.58-BIT, 5 TRITS/BYTE) + E_8 ZERO-FLOAT INTEGER MATMUL RUNTIME
// =================================================================================================

export function pack5Trits(trits: readonly [Trit, Trit, Trit, Trit, Trit]): number {
  let acc = 0
  let p = 1
  for (let i = 0; i < 5; i++) {
    const d = at(trits, i) + 1
    acc += d * p
    p *= 3
  }
  return acc
}

export function unpack5Trits(
  byte: number,
  opts?: { readonly allowSentinels?: boolean },
): readonly [Trit, Trit, Trit, Trit, Trit] | null {
  if (!Number.isInteger(byte) || byte < 0 || byte > 255) return null
  if (!opts?.allowSentinels && byte >= 243) return null
  let rem = byte
  const out: Trit[] = [0, 0, 0, 0, 0]
  for (let i = 0; i < 5; i++) {
    const d = rem % 3
    out[i] = d === 0 ? -1 : d === 1 ? 0 : 1
    rem = Math.floor(rem / 3)
  }
  return [at(out, 0), at(out, 1), at(out, 2), at(out, 3), at(out, 4)]
}

export function build5TritLut(): readonly (readonly [Trit, Trit, Trit, Trit, Trit])[] {
  const lut: Array<readonly [Trit, Trit, Trit, Trit, Trit]> = new Array(243)
  for (let b = 0; b < 243; b++) {
    const unpacked = unpack5Trits(b)
    if (unpacked === null) throw new Error(`Unexpected null unpack for byte ${b}`)
    lut[b] = unpacked
  }
  return lut
}

export class BalancedTernaryMatrix {
  readonly rows: number
  readonly cols: number
  readonly bytesPerRow: number
  readonly packed: Uint8Array
  readonly rowGamma: readonly bigint[]

  private constructor(
    rows: number,
    cols: number,
    bytesPerRow: number,
    packed: Uint8Array,
    rowGamma: bigint[],
  ) {
    this.rows = rows
    this.cols = cols
    this.bytesPerRow = bytesPerRow
    this.packed = packed
    this.rowGamma = rowGamma
  }

  /**
   * Zero-float deterministic AbsMean ternary quantization (BitNet b1.58 style) packed 5 trits/byte.
   * Bit-identical to Rust TernaryPackedMatrix::quantize_from_int.
   */
  static quantizeFromInt(
    weights: readonly bigint[],
    rows: number,
    cols: number,
  ): BalancedTernaryMatrix {
    const bytesPerRow = Math.ceil(cols / 5)
    const packed = new Uint8Array(rows * bytesPerRow)
    const rowGamma = new Array<bigint>(rows)
    const colsBig = BigInt(cols)
    for (let r = 0; r < rows; r++) {
      let absSum = 0n
      for (let c = 0; c < cols; c++) {
        absSum += absBigInt(at(weights, r * cols + c))
      }
      const rawGamma = absSum / colsBig
      const gamma = rawGamma > 1n ? rawGamma : 1n
      rowGamma[r] = gamma
      for (let blk = 0; blk < bytesPerRow; blk++) {
        const trits: [Trit, Trit, Trit, Trit, Trit] = [0, 0, 0, 0, 0]
        for (let j = 0; j < 5; j++) {
          const c = blk * 5 + j
          if (c < cols) {
            const w = at(weights, r * cols + c)
            trits[j] = 2n * w > gamma ? 1 : 2n * w < -gamma ? -1 : 0
          }
        }
        packed[r * bytesPerRow + blk] = pack5Trits(trits)
      }
    }
    return new BalancedTernaryMatrix(rows, cols, bytesPerRow, packed, rowGamma)
  }

  /**
   * Multiplication-free exact integer matvec: 0 multiplications in the inner loop!
   * Pure conditional add/sub/skip on BigInt, bit-identical to Rust i64 matvec_mulfree.
   */
  matvecMulFree(
    x: readonly bigint[],
    lut: readonly (readonly [Trit, Trit, Trit, Trit, Trit])[],
    opts?: { readonly corruptFlipNegToPos?: boolean },
  ): bigint[] {
    const y = new Array<bigint>(this.rows)
    for (let r = 0; r < this.rows; r++) {
      let acc = 0n
      let col = 0
      const rowBase = r * this.bytesPerRow
      for (let blk = 0; blk < this.bytesPerRow; blk++) {
        const b = this.packed[rowBase + blk]!
        const trits = at(lut, b)
        for (let j = 0; j < 5 && col < this.cols; j++) {
          const t = at(trits, j)
          if (t === 1) {
            acc += at(x, col)
          } else if (t === -1) {
            if (opts?.corruptFlipNegToPos) {
              acc += at(x, col)
            } else {
              acc -= at(x, col)
            }
          }
          col++
        }
      }
      y[r] = acc
    }
    return y
  }
}

export class E8ExactIntMatrix {
  readonly rows: number
  readonly cols: number
  readonly scaleStep: bigint
  readonly voronoi4Bit: readonly number[]
  readonly maxAbsDoubledCoord: bigint
  readonly voronoiWrapCount: number

  private constructor(
    rows: number,
    cols: number,
    scaleStep: bigint,
    voronoi4Bit: number[],
    maxAbsDoubledCoord: bigint,
    voronoiWrapCount: number,
  ) {
    this.rows = rows
    this.cols = cols
    this.scaleStep = scaleStep
    this.voronoi4Bit = voronoi4Bit
    this.maxAbsDoubledCoord = maxAbsDoubledCoord
    this.voronoiWrapCount = voronoiWrapCount
  }

  /**
   * Strictly zero-float, exact-integer E_8 block quantization storing ONLY packed 4-bit Voronoi
   * codes (exact 4.000 bits/weight, zero pre-unpacked shadow array) with fail-closed i8 and
   * Voronoi roundtrip checks. Bit-identical to Rust E8ExactIntMatrix::quantize_from_int.
   */
  static quantizeFromInt(
    weights: readonly bigint[],
    rows: number,
    cols: number,
    scaleStep: bigint,
    opts?: { readonly skipParityFlip?: boolean },
  ): E8ExactIntMatrix {
    if (cols % 8 !== 0) {
      throw new Error(`cols must be multiple of 8, got ${cols}`)
    }
    const blocksPerRow = cols / 8
    const voronoi4Bit = new Array<number>(rows * blocksPerRow)
    let maxAbsDoubledCoord = 0n
    let voronoiWrapCount = 0
    for (let r = 0; r < rows; r++) {
      for (let b = 0; b < blocksPerRow; b++) {
        const base = r * cols + b * 8
        const wBlk = weights.slice(base, base + 8)
        const u = quantizeE8DoubledExactInt(wBlk, scaleStep, opts)
        for (let j = 0; j < 8; j++) {
          const v = at(u, j)
          const av = absBigInt(v)
          if (av > maxAbsDoubledCoord) maxAbsDoubledCoord = av
          if (!opts?.skipParityFlip && (v < -128n || v > 127n)) {
            throw new Error(`E_8 doubled coordinate ${v} exceeded checked i8 range [-128, 127]`)
          }
        }
        if (opts?.skipParityFlip) {
          voronoi4Bit[r * blocksPerRow + b] = 0
        } else {
          const code = e8Voronoi4BitPack(u.map(v => Number(v)))
          const uDec = e8Voronoi4BitUnpackExactInt(code)
          for (let j = 0; j < 8; j++) {
            if (at(uDec, j) !== at(u, j)) {
              voronoiWrapCount++
              break
            }
          }
          voronoi4Bit[r * blocksPerRow + b] = code
        }
      }
    }
    if (!opts?.skipParityFlip && voronoiWrapCount > 0) {
      throw new Error(`E_8 4-bit Voronoi packing wrapped ${voronoiWrapCount} blocks`)
    }
    return new E8ExactIntMatrix(
      rows,
      cols,
      scaleStep,
      voronoi4Bit,
      maxAbsDoubledCoord,
      voronoiWrapCount,
    )
  }

  /**
   * Unpacks 4-bit E_8 Voronoi codes directly on the fly using strictly zero-float BigInt arithmetic.
   */
  matvecExactDoubled(x: readonly bigint[]): bigint[] {
    const blocksPerRow = this.cols / 8
    const y = new Array<bigint>(this.rows)
    for (let r = 0; r < this.rows; r++) {
      let acc = 0n
      const rowCodeBase = r * blocksPerRow
      for (let b = 0; b < blocksPerRow; b++) {
        const u = e8Voronoi4BitUnpackExactInt(at(this.voronoi4Bit, rowCodeBase + b))
        const off = b * 8
        for (let j = 0; j < 8; j++) {
          acc += at(u, j) * at(x, off + j)
        }
      }
      y[r] = acc
    }
    return y
  }
}

export const ADJ24_REF = ADJ24
