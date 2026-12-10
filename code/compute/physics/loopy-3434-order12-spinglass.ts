// =================================================================================================
// LOOPY {3,4,3,4} ORDER-12 HIGH-TEMPERATURE SERIES, 24-CELL KIKUCHI CVM,
// SPIN-GLASS SUSCEPTIBILITY & EXACT RADIUS-4 O^+(5, F_23) QUOTIENT ENGINE
// =================================================================================================
//
// Strictly deterministic (zero stochastic PRNG calls), exact BigInt star-graph arithmetic,
// bit-for-bit parity with code/compute/physics/loopy-3434-order12-spinglass-rust.

const BASE_SEED_HI = 0x56494245
const BASE_SEED_LO = 0x32323134
const GOLDEN64_HI = 0x9e3779b9
const GOLDEN64_LO = 0x7f4a7c15
const MIX_MUL1_HI = 0xbf58476d
const MIX_MUL1_LO = 0x1ce4e5b9
const MIX_MUL2_HI = 0x94d049bb
const MIX_MUL2_LO = 0x133111eb

// Zero-allocation exact 64-bit SplitMix64 hash (bit-for-bit identical to Rust u64 mix64).
let _m64Lo = 0
let _m64Hi = 0

function mul64Set(aLo: number, aHi: number, bLo: number, bHi: number): void {
  const a0 = aLo & 0xffff
  const a1 = aLo >>> 16
  const b0 = bLo & 0xffff
  const b1 = bLo >>> 16
  const p00 = a0 * b0
  const p01 = a0 * b1
  const p10 = a1 * b0
  const p11 = a1 * b1
  const mid = (p00 >>> 16) + (p01 & 0xffff) + (p10 & 0xffff)
  _m64Lo = ((p00 & 0xffff) | ((mid & 0xffff) << 16)) >>> 0
  const carry = (mid >>> 16) + (p01 >>> 16) + (p10 >>> 16) + p11
  _m64Hi = (carry + (Math.imul(aLo, bHi) >>> 0) + (Math.imul(aHi, bLo) >>> 0)) >>> 0
}

function mix64Set(zLo: number, zHi: number): void {
  let lo = (zLo ^ ((zLo >>> 30) | (zHi << 2))) >>> 0
  let hi = (zHi ^ (zHi >>> 30)) >>> 0
  mul64Set(lo, hi, MIX_MUL1_LO, MIX_MUL1_HI)
  lo = (_m64Lo ^ ((_m64Lo >>> 27) | (_m64Hi << 5))) >>> 0
  hi = (_m64Hi ^ (_m64Hi >>> 27)) >>> 0
  mul64Set(lo, hi, MIX_MUL2_LO, MIX_MUL2_HI)
  _m64Lo = (_m64Lo ^ ((_m64Lo >>> 31) | (_m64Hi << 1))) >>> 0
  _m64Hi = (_m64Hi ^ (_m64Hi >>> 31)) >>> 0
}

function mix64Mod(zLo: number, zHi: number, modN: number): number {
  mix64Set(zLo, zHi)
  return ((_m64Hi % modN) * (4294967296 % modN) + (_m64Lo % modN)) % modN
}

function detEdgeSign32(seedLo: number, seedHi: number, u: number, v: number): number {
  const a = u < v ? u : v
  const b = u < v ? v : u
  mul64Set(a >>> 0, 0, GOLDEN64_LO, GOLDEN64_HI)
  const agLo = _m64Lo
  const agHi = _m64Hi
  mul64Set(b >>> 0, 0, MIX_MUL1_LO, MIX_MUL1_HI)
  mix64Set((seedLo ^ agLo ^ _m64Lo) >>> 0, (seedHi ^ agHi ^ _m64Hi) >>> 0)
  return (_m64Lo & 1) === 0 ? 1.0 : -1.0
}

// =================================================================================================
// 1. D4 ROOTS & RIGHT-ANGLED COXETER GROUP W({3,4,3,4})
// =================================================================================================

export const ROOTS24: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
  [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
  [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
  [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
  [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
  [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
]

function dot4(
  a: readonly [number, number, number, number],
  b: readonly [number, number, number, number],
): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

const COMM_MASK = new Int32Array(24)
for (let a = 0; a < 24; a++) {
  let mask = 0
  for (let b = 0; b < 24; b++) {
    if (dot4(ROOTS24[a]!, ROOTS24[b]!) === 1) {
      mask |= 1 << b
    }
  }
  COMM_MASK[a] = mask
}

// Pack a canonical shortlex RACG word of length <= 12 into a single BigInt:
// low 4 bits = len (0..12), followed by len * 5-bit letters (5 bits per letter in 0..23).
// Wait: max 4 + 12*5 = 64 bits -> fits cleanly in 1 BigInt (and for len <= 9 fits in a JS safe int!).
// Even faster: pack len <= 9 in a single safe JS number (4 + 9*5 = 49 bits < 53 bits!) and use BigInt only if needed.
// Actually for all words in stars with m <= 12, word lengths in common_neighbors / B3 / B4 / ears are <= 9!
// Let's keep canonical words as Uint8Array or packed BigInt so ANY length <= 12 is 100% exact.

function wordLen(w: bigint): number {
  return Number(w & 15n)
}

function wordLetter(w: bigint, idx: number): number {
  return Number((w >> BigInt(4 + idx * 5)) & 31n)
}

function packWord(letters: readonly number[], len: number): bigint {
  let w = BigInt(len)
  for (let i = 0; i < len; i++) {
    w |= BigInt(letters[i]!) << BigInt(4 + i * 5)
  }
  return w
}

function unpackWord(w: bigint): number[] {
  const len = wordLen(w)
  const arr: number[] = []
  for (let i = 0; i < len; i++) {
    arr.push(wordLetter(w, i))
  }
  return arr
}

function mulGenNoCancel(w: bigint, a: number): bigint {
  const l = wordLen(w)
  const commA = COMM_MASK[a]!
  let ins = l
  let p = l
  while (p > 0) {
    const prev = wordLetter(w, p - 1)
    if (((commA >> prev) & 1) === 0) break
    if (a < prev) ins = p - 1
    p--
  }
  const lowMask = (1n << BigInt(4 + ins * 5)) - 1n
  const lo = w & lowMask & ~15n
  const hi = (w >> BigInt(4 + ins * 5)) << BigInt(4 + (ins + 1) * 5)
  return BigInt(l + 1) | lo | (BigInt(a) << BigInt(4 + ins * 5)) | hi
}

function mulGen(w: bigint, a: number): bigint {
  const l = wordLen(w)
  const commA = COMM_MASK[a]!
  let pos = l
  while (pos > 0) {
    const prev = wordLetter(w, pos - 1)
    if (prev === a) {
      let res = BigInt(pos - 1) | (w & ((1n << BigInt(4 + (pos - 1) * 5)) - 1n) & ~15n)
      for (let i = pos; i < l; i++) {
        res = mulGenNoCancel(res, wordLetter(w, i))
      }
      return res
    }
    if (((commA >> prev) & 1) === 0) break
    pos--
  }
  return mulGenNoCancel(w, a)
}

function wordInv(w: bigint): bigint {
  const l = wordLen(w)
  let out = 0n
  for (let i = l - 1; i >= 0; i--) {
    out = mulGen(out, wordLetter(w, i))
  }
  return out
}

function wordMul(a: bigint, b: bigint): bigint {
  const lb = wordLen(b)
  let out = a
  for (let i = 0; i < lb; i++) {
    out = mulGen(out, wordLetter(b, i))
  }
  return out
}

function wordRightDescents(w: bigint): number[] {
  const l = wordLen(w)
  const out: number[] = []
  let blocked = 0
  for (let i = l - 1; i >= 0; i--) {
    const g = wordLetter(w, i)
    if (((blocked >> g) & 1) === 0) {
      out.push(g)
    }
    blocked |= ~COMM_MASK[g]!
  }
  return out
}

function wordCommonNeighbors(u: bigint, v: bigint): bigint[] {
  const diff = wordMul(wordInv(u), v)
  if (wordLen(diff) !== 2) return []
  const a = wordLetter(diff, 0)
  const b = wordLetter(diff, 1)
  if (((COMM_MASK[a]! >> b) & 1) !== 0) {
    return [mulGen(u, a), mulGen(u, b)]
  }
  return [mulGen(u, a)]
}

// Fast 32-bit SMI RACG word arithmetic for length <= 5 (4 + 5*5 = 29 bits < 30 bits, zero BigInt allocations).
function mulGenNoCancel32(w: number, a: number): number {
  const l = w & 15
  const commA = COMM_MASK[a]!
  let ins = l
  let p = l
  while (p > 0) {
    const prev = (w >>> (4 + (p - 1) * 5)) & 31
    if (((commA >> prev) & 1) === 0) break
    if (a < prev) ins = p - 1
    p--
  }
  const shift = 4 + ins * 5
  const lo = w & ((1 << shift) - 1) & ~15
  const hi = (w >>> shift) << (shift + 5)
  return (l + 1) | lo | (a << shift) | hi
}

function mulGen32(w: number, a: number): number {
  const l = w & 15
  const commA = COMM_MASK[a]!
  let pos = l
  while (pos > 0) {
    const prev = (w >>> (4 + (pos - 1) * 5)) & 31
    if (prev === a) {
      const shift = 4 + (pos - 1) * 5
      let res = (pos - 1) | (w & ((1 << shift) - 1) & ~15)
      for (let i = pos; i < l; i++) {
        res = mulGenNoCancel32(res, (w >>> (4 + i * 5)) & 31)
      }
      return res
    }
    if (((commA >> prev) & 1) === 0) break
    pos--
  }
  return mulGenNoCancel32(w, a)
}

function wordLeftMul32(a: number, w: number): number {
  let out = 1 | (a << 4)
  const l = w & 15
  for (let i = 0; i < l; i++) {
    out = mulGen32(out, (w >>> (4 + i * 5)) & 31)
  }
  return out
}

function unpackWord32(w: number): number[] {
  const l = w & 15
  const arr: number[] = []
  for (let i = 0; i < l; i++) arr.push((w >>> (4 + i * 5)) & 31)
  return arr
}

function wordMulSmall32(base: bigint, r32: number): bigint {
  const l = r32 & 15
  let out = base
  for (let i = 0; i < l; i++) {
    out = mulGen(out, (r32 >>> (4 + i * 5)) & 31)
  }
  return out
}

// =================================================================================================
// 2. PART 1: O^+(5, F_p) EXACT RADIUS-4 BALL B_4 & COLLISION WITNESSES
// =================================================================================================

function modP(x: number, p: number): number {
  const r = x % p
  return r < 0 ? r + p : r
}

function reflModP(a: number, p: number): Int32Array {
  const r = ROOTS24[a]!
  const n = [r[0], r[1], r[2], r[3], 1]
  const eta = [1, 1, 1, 1, -1]
  const m = new Int32Array(25)
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const delta = i === j ? 1 : 0
      m[i * 5 + j] = modP(delta - 2 * n[i]! * n[j]! * eta[j]!, p)
    }
  }
  return m
}

function mat5Id(): Int32Array {
  const m = new Int32Array(25)
  m[0] = 1
  m[6] = 1
  m[12] = 1
  m[18] = 1
  m[24] = 1
  return m
}

function mat5MulMod(a: Int32Array, b: Int32Array, p: number): Int32Array {
  const c = new Int32Array(25)
  for (let i = 0; i < 5; i++) {
    const i5 = i * 5
    for (let j = 0; j < 5; j++) {
      let s = 0
      for (let k = 0; k < 5; k++) {
        s += a[i5 + k]! * b[k * 5 + j]!
      }
      c[i5 + j] = modP(s, p)
    }
  }
  return c
}

function mat5Eq(a: Int32Array, b: Int32Array): boolean {
  for (let i = 0; i < 25; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

function applyReflLeft(
  a: number,
  m: Uint8Array | Int32Array,
  p: number,
  out: Uint8Array | Int32Array,
): void {
  const r = ROOTS24[a]!
  const r0 = r[0]
  const r1 = r[1]
  const r2 = r[2]
  const r3 = r[3]
  out.set(m)
  for (let j = 0; j < 5; j++) {
    const d = modP(
      r0 * m[j]! + r1 * m[5 + j]! + r2 * m[10 + j]! + r3 * m[15 + j]! - m[20 + j]!,
      p,
    )
    const t = (2 * d) % p
    if (t !== 0) {
      if (r0 !== 0) out[j] = modP(m[j]! - t * r0, p)
      if (r1 !== 0) out[5 + j] = modP(m[5 + j]! - t * r1, p)
      if (r2 !== 0) out[10 + j] = modP(m[10 + j]! - t * r2, p)
      if (r3 !== 0) out[15 + j] = modP(m[15 + j]! - t * r3, p)
      out[20 + j] = modP(m[20 + j]! - t, p)
    }
  }
}

export function evalWordMat5(word: readonly number[], p: number): Int32Array {
  let cur = mat5Id()
  const nxt = new Int32Array(25)
  for (let i = word.length - 1; i >= 0; i--) {
    applyReflLeft(word[i]!, cur, p, nxt)
    cur = new Int32Array(nxt)
  }
  return cur
}

function detModP(src: Int32Array, p: number): number {
  const a = new Int32Array(src)
  let det = 1
  for (let col = 0; col < 5; col++) {
    let pr = -1
    for (let row = col; row < 5; row++) {
      if (a[row * 5 + col]! !== 0) {
        pr = row
        break
      }
    }
    if (pr < 0) return 0
    if (pr !== col) {
      for (let j = 0; j < 5; j++) {
        const tmp = a[col * 5 + j]!
        a[col * 5 + j] = a[pr * 5 + j]!
        a[pr * 5 + j] = tmp
      }
      det = (p - det) % p
    }
    const pv = a[col * 5 + col]!
    det = (det * pv) % p
    let inv = 1
    for (let x = 1; x < p; x++) {
      if ((pv * x) % p === 1) {
        inv = x
        break
      }
    }
    for (let row = col + 1; row < 5; row++) {
      const f = (a[row * 5 + col]! * inv) % p
      if (f !== 0) {
        for (let j = col; j < 5; j++) {
          a[row * 5 + j] = modP(a[row * 5 + j]! - f * a[col * 5 + j]!, p)
        }
      }
    }
  }
  return modP(det, p)
}

// Fast open-addressed hash table for 25-entry mod-p matrices (p <= 23 -> 5 bits/entry -> 3 u32/f64 keys!)
// Packing: k0 = entries[0..10] base p (<= 23^10 < 2^46), k1 = entries[10..20] base p, k2 = entries[20..25] base p
class Mat5Map {
  private cap: number
  private mask: number
  private k0: Float64Array
  private k1: Float64Array
  private k2: Int32Array
  private vals: Int32Array

  constructor(minCap: number) {
    let c = 1024
    while (c < minCap) c <<= 1
    this.cap = c
    this.mask = c - 1
    this.k0 = new Float64Array(c)
    this.k1 = new Float64Array(c)
    this.k2 = new Int32Array(c)
    this.vals = new Int32Array(c)
    this.vals.fill(-1)
  }

  private hash(a: number, b: number, c: number): number {
    let h = ((a | 0) * 2654435761) ^ (((a / 4294967296) | 0) * 2246822519)
    h ^= ((b | 0) * 3266489917) ^ (((b / 4294967296) | 0) * 668265263)
    h ^= c * 374761393
    h ^= h >>> 16
    return h & this.mask
  }

  get(m: Uint8Array | Int32Array, p: number): number {
    let a = 0
    for (let i = 0; i < 10; i++) a = a * p + m[i]!
    let b = 0
    for (let i = 10; i < 20; i++) b = b * p + m[i]!
    let c = 0
    for (let i = 20; i < 25; i++) c = c * p + m[i]!
    let idx = this.hash(a, b, c)
    while (true) {
      const v = this.vals[idx]!
      if (v === -1) return -1
      if (this.k0[idx] === a && this.k1[idx] === b && this.k2[idx] === c) return v
      idx = (idx + 1) & this.mask
    }
  }

  getOrInsert(m: Uint8Array | Int32Array, p: number, newVal: number): number {
    let a = 0
    for (let i = 0; i < 10; i++) a = a * p + m[i]!
    let b = 0
    for (let i = 10; i < 20; i++) b = b * p + m[i]!
    let c = 0
    for (let i = 20; i < 25; i++) c = c * p + m[i]!
    let idx = this.hash(a, b, c)
    while (true) {
      const v = this.vals[idx]!
      if (v === -1) {
        this.k0[idx] = a
        this.k1[idx] = b
        this.k2[idx] = c
        this.vals[idx] = newVal
        return -1
      }
      if (this.k0[idx] === a && this.k1[idx] === b && this.k2[idx] === c) return v
      idx = (idx + 1) & this.mask
    }
  }

  get capacity(): number {
    return this.cap
  }
}

export interface CongruenceR4Entry {
  readonly primeP: number
  readonly orthogonalInvolutions: number
  readonly allDetMinusOne: boolean
  readonly commutingPairs: number
  readonly oppositePairOrder: number
  readonly oppositePairTrace5d: number
  readonly oppositePairTrace2d: number
  readonly s0: number
  readonly s1: number
  readonly s2: number
  readonly s3: number
  readonly s4: number
  readonly b3Size: number
  readonly b3Collisions: number
  readonly b4Size: number
  readonly b4Collisions: number
  readonly radius3Exact: boolean
  readonly radius4Exact: boolean
  readonly zeroSpuriousCyclesLe8: boolean
  readonly firstCollisionRadius: number
  readonly witnessWordU: readonly number[]
  readonly witnessWordV: readonly number[]
}

export function verifyCongruenceR4(p: number): CongruenceR4Entry {
  const gens: Int32Array[] = []
  for (let a = 0; a < 24; a++) gens.push(reflModP(a, p))
  const id = mat5Id()
  const eta = new Int32Array(25)
  eta[0] = 1
  eta[6] = 1
  eta[12] = 1
  eta[18] = 1
  eta[24] = p - 1

  let orthInv = 0
  let allDetM1 = true
  for (let a = 0; a < 24; a++) {
    const tr = new Int32Array(25)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) tr[i * 5 + j] = gens[a]![j * 5 + i]!
    }
    const o2 = mat5MulMod(mat5MulMod(tr, eta, p), gens[a]!, p)
    const sq = mat5MulMod(gens[a]!, gens[a]!, p)
    if (mat5Eq(o2, eta) && mat5Eq(sq, id)) orthInv++
    if (detModP(gens[a]!, p) !== p - 1) allDetM1 = false
  }
  let comm = 0
  let oppOrd = 0
  let oppTr5 = 0
  let oppTr2 = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      const ab = mat5MulMod(gens[a]!, gens[b]!, p)
      const ba = mat5MulMod(gens[b]!, gens[a]!, p)
      if (mat5Eq(ab, ba)) comm++
      if (a === 0 && dot4(ROOTS24[a]!, ROOTS24[b]!) === -2) {
        oppTr5 = modP(ab[0]! + ab[6]! + ab[12]! + ab[18]! + ab[24]!, p)
        oppTr2 = modP(oppTr5 - 3, p)
        let cur = ab
        for (let k = 1; k <= 256; k++) {
          if (mat5Eq(cur, id)) {
            oppOrd = k
            break
          }
          cur = mat5MulMod(cur, ab, p)
        }
      }
    }
  }

  const maxNodes = 165_000
  const seen = new Mat5Map(524_288)
  const matPool = new Uint8Array(maxNodes * 25)
  const words = new Int32Array(maxNodes)
  const dists = new Uint8Array(maxNodes)
  matPool.set(id, 0)
  seen.getOrInsert(id, p, 0)
  let count = 1
  const shells = [1, 0, 0, 0, 0]
  let head = 0
  let witnessU: number[] = []
  let witnessV: number[] = []
  let firstCollR = 0
  const curMat = new Uint8Array(25)
  const nxtMat = new Uint8Array(25)

  while (head < count) {
    const d = dists[head]!
    if (d >= 4) {
      head++
      continue
    }
    curMat.set(matPool.subarray(head * 25, head * 25 + 25))
    const curW = words[head]!
    head++
    for (let a = 0; a < 24; a++) {
      const nxtW = wordLeftMul32(a, curW)
      if ((nxtW & 15) <= d) continue
      applyReflLeft(a, curMat, p, nxtMat)
      const prev = seen.getOrInsert(nxtMat, p, count)
      if (prev >= 0) {
        if (words[prev]! !== nxtW && witnessU.length === 0) {
          firstCollR = d + 1
          witnessU = unpackWord32(words[prev]!)
          witnessV = unpackWord32(nxtW)
        }
      } else {
        matPool.set(nxtMat, count * 25)
        words[count] = nxtW
        dists[count] = d + 1
        shells[d + 1]!++
        count++
      }
    }
  }

  const b3 = shells[0]! + shells[1]! + shells[2]! + shells[3]!
  const b4 = b3 + shells[4]!
  const r3Exact = b3 === 8857 && shells[0] === 1 && shells[1] === 24 && shells[2] === 456 && shells[3] === 8376
  const r4Exact = r3Exact && shells[4] === 153192 && b4 === 162049
  return {
    primeP: p,
    orthogonalInvolutions: orthInv,
    allDetMinusOne: allDetM1,
    commutingPairs: comm,
    oppositePairOrder: oppOrd,
    oppositePairTrace5d: oppTr5,
    oppositePairTrace2d: oppTr2,
    s0: shells[0]!,
    s1: shells[1]!,
    s2: shells[2]!,
    s3: shells[3]!,
    s4: shells[4]!,
    b3Size: b3,
    b3Collisions: Math.max(0, 8857 - b3),
    b4Size: b4,
    b4Collisions: Math.max(0, 162049 - b4),
    radius3Exact: r3Exact,
    radius4Exact: r4Exact,
    zeroSpuriousCyclesLe8: r4Exact && allDetM1,
    firstCollisionRadius: firstCollR,
    witnessWordU: witnessU,
    witnessWordV: witnessV,
  }
}

export interface ExactB4CrossCheck {
  readonly nSites: number
  readonly s4ToS4Edges: number
  readonly undirected4CyclesOrigin: number
  readonly undirected6CyclesOrigin: number
  readonly undirected8CyclesOrigin: number
}

export function verifyB4BallO5F23Cycles(): ExactB4CrossCheck {
  const p = 23
  const id = mat5Id()
  const maxNodes = 165_000
  const seen = new Mat5Map(524_288)
  const matPool = new Uint8Array(maxNodes * 25)
  const dist = new Uint8Array(maxNodes)
  matPool.set(id, 0)
  seen.getOrInsert(id, p, 0)
  let n = 1
  let head = 0
  const curMat = new Uint8Array(25)
  const nxtMat = new Uint8Array(25)
  while (head < n) {
    const d = dist[head]!
    if (d >= 4) {
      head++
      continue
    }
    curMat.set(matPool.subarray(head * 25, head * 25 + 25))
    head++
    for (let a = 0; a < 24; a++) {
      applyReflLeft(a, curMat, p, nxtMat)
      if (seen.getOrInsert(nxtMat, p, n) === -1) {
        matPool.set(nxtMat, n * 25)
        dist[n] = d + 1
        n++
      }
    }
  }
  // Compact flat CSR adjacency (zero 162k JS array allocations; total directed edges <= 2 * 212,568 = 425,136)
  const adjOff = new Int32Array(n + 1)
  const adjDat = new Int32Array(450_000)
  let edgePtr = 0
  let s4s4 = 0
  for (let u = 0; u < n; u++) {
    adjOff[u] = edgePtr
    curMat.set(matPool.subarray(u * 25, u * 25 + 25))
    for (let a = 0; a < 24; a++) {
      applyReflLeft(a, curMat, p, nxtMat)
      const v = seen.get(nxtMat, p)
      if (v >= 0) {
        adjDat[edgePtr++] = v
        if (dist[u] === 4 && dist[v] === 4) s4s4++
      }
    }
  }
  adjOff[n] = edgePtr

  // Flat Int32Array linked-list buckets indexed directly by target node id (zero Maps / zero nested JS arrays)
  const deg2 = new Int32Array(n)
  for (let i1 = adjOff[0]!; i1 < adjOff[1]!; i1++) {
    const v1 = adjDat[i1]!
    for (let i2 = adjOff[v1]!; i2 < adjOff[v1 + 1]!; i2++) {
      const v2 = adjDat[i2]!
      if (v2 !== 0) deg2[v2]!++
    }
  }
  let c4 = 0
  for (let u = 0; u < n; u++) {
    const k = deg2[u]!
    if (k >= 2) c4 += (k * (k - 1)) / 2
  }

  const head3 = new Int32Array(n).fill(-1)
  const next3 = new Int32Array(14_000)
  const p3V1 = new Int32Array(14_000)
  const p3V2 = new Int32Array(14_000)
  let cnt3 = 0
  for (let i1 = adjOff[0]!; i1 < adjOff[1]!; i1++) {
    const v1 = adjDat[i1]!
    for (let i2 = adjOff[v1]!; i2 < adjOff[v1 + 1]!; i2++) {
      const v2 = adjDat[i2]!
      if (v2 === 0) continue
      for (let i3 = adjOff[v2]!; i3 < adjOff[v2 + 1]!; i3++) {
        const v3 = adjDat[i3]!
        if (v3 === v1 || v3 === 0) continue
        const idx = cnt3++
        p3V1[idx] = v1
        p3V2[idx] = v2
        next3[idx] = head3[v3]!
        head3[v3] = idx
      }
    }
  }
  let c6 = 0
  for (let u = 0; u < n; u++) {
    let i = head3[u]!
    while (i !== -1) {
      const a1 = p3V1[i]!, a2 = p3V2[i]!
      let j = next3[i]!
      while (j !== -1) {
        const b1 = p3V1[j]!, b2 = p3V2[j]!
        if (a1 !== b1 && a1 !== b2 && a2 !== b1 && a2 !== b2) c6++
        j = next3[j]!
      }
      i = next3[i]!
    }
  }

  const head4 = new Int32Array(n).fill(-1)
  const next4 = new Int32Array(310_000)
  const p4V1 = new Int32Array(310_000)
  const p4V2 = new Int32Array(310_000)
  const p4V3 = new Int32Array(310_000)
  let cnt4 = 0
  for (let i1 = adjOff[0]!; i1 < adjOff[1]!; i1++) {
    const v1 = adjDat[i1]!
    for (let i2 = adjOff[v1]!; i2 < adjOff[v1 + 1]!; i2++) {
      const v2 = adjDat[i2]!
      if (v2 === 0) continue
      for (let i3 = adjOff[v2]!; i3 < adjOff[v2 + 1]!; i3++) {
        const v3 = adjDat[i3]!
        if (v3 === v1 || v3 === 0) continue
        for (let i4 = adjOff[v3]!; i4 < adjOff[v3 + 1]!; i4++) {
          const v4 = adjDat[i4]!
          if (v4 === v2 || v4 === v1 || v4 === 0) continue
          const idx = cnt4++
          p4V1[idx] = v1
          p4V2[idx] = v2
          p4V3[idx] = v3
          next4[idx] = head4[v4]!
          head4[v4] = idx
        }
      }
    }
  }
  let c8 = 0
  for (let u = 0; u < n; u++) {
    let i = head4[u]!
    while (i !== -1) {
      const a1 = p4V1[i]!, a2 = p4V2[i]!, a3 = p4V3[i]!
      let j = next4[i]!
      while (j !== -1) {
        const b1 = p4V1[j]!, b2 = p4V2[j]!, b3 = p4V3[j]!
        if (
          a1 !== b1 && a1 !== b2 && a1 !== b3 &&
          a2 !== b1 && a2 !== b2 && a2 !== b3 &&
          a3 !== b1 && a3 !== b2 && a3 !== b3
        ) {
          c8++
        }
        j = next4[j]!
      }
      i = next4[i]!
    }
  }
  return {
    nSites: n,
    s4ToS4Edges: s4s4,
    undirected4CyclesOrigin: c4,
    undirected6CyclesOrigin: c6,
    undirected8CyclesOrigin: c8,
  }
}

// =================================================================================================
// 3. PART 2A: EXACT 2-CONNECTED STAR-GRAPH EXPANSION TO ORDER 12 (BIGINT)
// =================================================================================================

const ORD = 12
const LCM12 = 27720n

interface StarGraph {
  readonly n: number
  readonly m: number
  readonly adj: readonly number[]
  readonly edges: readonly (readonly [number, number])[]
  readonly autSize: number
  readonly canonKey: string
  subStars: Array<readonly [number, number]>
}

function popcount16(x: number): number {
  let c = 0
  let v = x
  while (v !== 0) {
    v &= v - 1
    c++
  }
  return c
}

function ctz16(x: number): number {
  let c = 0
  let v = x
  while ((v & 1) === 0) {
    v >>= 1
    c++
  }
  return c
}

function isBiconnected(n: number, adj: readonly number[]): boolean {
  if (n < 3) return false
  for (let skip = 0; skip < n; skip++) {
    const start = skip === 0 ? 1 : 0
    let vis = (1 << start) | (1 << skip)
    let stack = 1 << start
    while (stack !== 0) {
      const u = ctz16(stack)
      stack &= stack - 1
      const nxt = adj[u]! & ~vis
      vis |= nxt
      stack |= nxt
    }
    if (popcount16(vis) !== n) return false
  }
  return true
}

function hasK23(n: number, adj: readonly number[]): boolean {
  for (let u = 0; u < n; u++) {
    for (let v = u + 1; v < n; v++) {
      if (popcount16(adj[u]! & adj[v]!) >= 3) return true
    }
  }
  return false
}

function canonicalizeAndAut(n: number, adj: readonly number[]): { key: string; aut: number } {
  const deg = new Array<number>(n)
  for (let u = 0; u < n; u++) deg[u] = popcount16(adj[u]!)
  const sig: string[] = new Array<string>(n)
  for (let u = 0; u < n; u++) {
    let d2 = 0
    const nbDegs: number[] = []
    let mask = adj[u]!
    while (mask !== 0) {
      const v = ctz16(mask)
      mask &= mask - 1
      nbDegs.push(deg[v]!)
      d2 += deg[v]! * 17
    }
    nbDegs.sort((a, b) => a - b)
    sig[u] = `${deg[u]}_${d2}_${nbDegs.join(',')}`
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => (sig[a]! < sig[b]! ? -1 : sig[a]! > sig[b]! ? 1 : 0))
  const classes: number[][] = []
  for (const u of order) {
    const last = classes[classes.length - 1]
    if (last && sig[last[0]!] === sig[u]) last.push(u)
    else classes.push([u])
  }
  let best: number[] = []
  let aut = 0
  const perm = new Array<number>(n).fill(0)
  const curRows = new Array<number>(n).fill(0)
  let used = 0

  function dfs(pos: number, cIdx: number, cRem: number): void {
    if (pos === n) {
      if (best.length === 0) {
        best = curRows.slice()
        aut = 1
      } else {
        let cmp = 0
        for (let i = 0; i < n; i++) {
          if (curRows[i]! !== best[i]!) {
            cmp = curRows[i]! > best[i]! ? 1 : -1
            break
          }
        }
        if (cmp > 0) {
          best = curRows.slice()
          aut = 1
        } else if (cmp === 0) {
          aut++
        }
      }
      return
    }
    const ncIdx = cRem === 1 ? cIdx + 1 : cIdx
    const ncRem = cRem === 1 ? (ncIdx < classes.length ? classes[ncIdx]!.length : 0) : cRem - 1
    for (const v of classes[cIdx]!) {
      if ((used & (1 << v)) !== 0) continue
      let row = 0
      for (let j = 0; j < pos; j++) {
        if ((adj[v]! & (1 << perm[j]!)) !== 0) row |= 1 << (11 - j)
      }
      if (best.length > 0) {
        let cmp = 0
        for (let j = 0; j < pos; j++) {
          if (curRows[j]! !== best[j]!) {
            cmp = curRows[j]! > best[j]! ? 1 : -1
            break
          }
        }
        if (cmp < 0 || (cmp === 0 && row < best[pos]!)) continue
      }
      perm[pos] = v
      curRows[pos] = row
      used |= 1 << v
      dfs(pos + 1, ncIdx, ncRem)
      used &= ~(1 << v)
    }
  }
  dfs(0, 0, classes[0]!.length)
  return { key: best.join(','), aut }
}

function generateAllStars(maxEdges: number): StarGraph[] {
  const map = new Map<string, number>()
  const stars: StarGraph[] = []
  const queue: number[] = []

  function tryAdd(n: number, adj: number[]): void {
    let m2 = 0
    for (let u = 0; u < n; u++) m2 += popcount16(adj[u]!)
    const m = m2 / 2
    if (m > maxEdges || hasK23(n, adj) || !isBiconnected(n, adj)) return
    const { key, aut } = canonicalizeAndAut(n, adj)
    if (!map.has(key)) {
      const edges: Array<[number, number]> = []
      for (let u = 0; u < n; u++) {
        for (let v = u + 1; v < n; v++) {
          if ((adj[u]! & (1 << v)) !== 0) edges.push([u, v])
        }
      }
      const id = stars.length
      map.set(key, id)
      stars.push({ n, m, adj: adj.slice(), edges, autSize: aut, canonKey: key, subStars: [] })
      queue.push(id)
    }
  }

  for (let len = 4; len <= maxEdges; len += 2) {
    const adj = new Array<number>(12).fill(0)
    for (let i = 0; i < len; i++) {
      const j = (i + 1) % len
      adj[i]! |= 1 << j
      adj[j]! |= 1 << i
    }
    tryAdd(len, adj)
  }

  let qHead = 0
  while (qHead < queue.length) {
    const g = stars[queue[qHead++]!]!
    if (g.m >= maxEdges) continue
    const color = new Array<number>(g.n).fill(2)
    const bq: number[] = [0]
    color[0] = 0
    for (let qi = 0; qi < bq.length; qi++) {
      const u = bq[qi]!
      for (let v = 0; v < g.n; v++) {
        if ((g.adj[u]! & (1 << v)) !== 0 && color[v] === 2) {
          color[v] = color[u]! ^ 1
          bq.push(v)
        }
      }
    }
    const rem = maxEdges - g.m
    for (let u = 0; u < g.n; u++) {
      for (let v = u + 1; v < g.n; v++) {
        const minK = color[u] === color[v] ? 2 : 1
        for (let k = minK; k <= rem; k += 2) {
          if (k === 1 && (g.adj[u]! & (1 << v)) !== 0) continue
          const newN = g.n + (k - 1)
          if (newN > maxEdges) continue
          const nadj = g.adj.slice()
          if (k === 1) {
            nadj[u]! |= 1 << v
            nadj[v]! |= 1 << u
          } else {
            const first = g.n
            nadj[u]! |= 1 << first
            nadj[first]! |= 1 << u
            for (let st = 0; st < k - 2; st++) {
              const a = g.n + st
              const b = g.n + st + 1
              nadj[a]! |= 1 << b
              nadj[b]! |= 1 << a
            }
            const last = g.n + k - 2
            nadj[last]! |= 1 << v
            nadj[v]! |= 1 << last
          }
          tryAdd(newN, nadj)
        }
      }
    }
  }

  stars.sort((a, b) => a.m - b.m || a.n - b.n || (a.canonKey < b.canonKey ? -1 : a.canonKey > b.canonKey ? 1 : 0))
  map.clear()
  for (let i = 0; i < stars.length; i++) map.set(stars[i]!.canonKey, i)

  for (let i = 0; i < stars.length; i++) {
    const g = stars[i]!
    const counts = new Map<number, number>()
    const lim = (1 << g.m) - 1
    for (let mask = 1; mask < lim; mask++) {
      if (popcount16(mask) < 4) continue
      const subAdj = new Array<number>(12).fill(0)
      let active = 0
      for (let ei = 0; ei < g.m; ei++) {
        if (((mask >> ei) & 1) !== 0) {
          const [u, v] = g.edges[ei]!
          subAdj[u]! |= 1 << v
          subAdj[v]! |= 1 << u
          active |= (1 << u) | (1 << v)
        }
      }
      let ok = true
      const verts: number[] = []
      for (let u = 0; u < 12; u++) {
        if (((active >> u) & 1) !== 0) {
          if (popcount16(subAdj[u]!) < 2) { ok = false; break }
          verts.push(u)
        }
      }
      if (!ok) continue
      const vn = verts.length
      const compAdj = new Array<number>(12).fill(0)
      const idxOf = new Array<number>(12).fill(0)
      for (let ni = 0; ni < vn; ni++) idxOf[verts[ni]!] = ni
      for (let ei = 0; ei < g.m; ei++) {
        if (((mask >> ei) & 1) !== 0) {
          const [u, v] = g.edges[ei]!
          const a = idxOf[u]!, b = idxOf[v]!
          compAdj[a]! |= 1 << b
          compAdj[b]! |= 1 << a
        }
      }
      if (!isBiconnected(vn, compAdj)) continue
      const { key } = canonicalizeAndAut(vn, compAdj)
      const sid = map.get(key)!
      counts.set(sid, (counts.get(sid) ?? 0) + 1)
    }
    g.subStars = [...counts.entries()].sort((a, b) => a[0] - b[0])
  }
  return stars
}

type Poly = bigint[]

function polyZero(len = ORD + 1): Poly {
  return new Array<bigint>(len).fill(0n)
}

function polyMul(a: Poly, b: Poly): Poly {
  const c = polyZero()
  for (let i = 0; i <= ORD; i++) {
    const ai = a[i]!
    if (ai === 0n) continue
    for (let j = 0; j <= ORD - i; j++) {
      c[i + j] = c[i + j]! + ai * b[j]!
    }
  }
  return c
}

function polyDivUnit(a: Poly, b: Poly, deg = ORD): Poly {
  const q = polyZero(deg + 1)
  for (let k = 0; k <= deg; k++) {
    let s = a[k]!
    for (let j = 1; j <= k; j++) s -= q[k - j]! * b[j]!
    q[k] = s
  }
  return q
}

function starRawInvChi(n: number, m: number, cMat: Poly[][]): Poly {
  const y: Poly[] = Array.from({ length: n }, () => polyZero())
  for (let i = 0; i < n; i++) y[i]![0] = 1n
  for (let k = 1; k <= ORD; k++) {
    for (let i = 0; i < n; i++) {
      let s = 0n
      for (let j = 0; j < n; j++) {
        const cij = cMat[i]![j]!
        for (let t = 1; t <= k; t++) {
          const a = cij[t]!
          if (a !== 0n) s -= a * y[j]![k - t]!
        }
      }
      y[i]![k] = s
    }
  }
  const total = polyZero()
  for (let k = 0; k <= ORD; k++) {
    let s = 0n
    for (let i = 0; i < n; i++) s += y[i]![k]!
    total[k] = s
  }
  total[0] = total[0]! - BigInt(n)
  const bm = BigInt(m)
  for (let k = 1; k <= ORD; k++) {
    total[k] = total[k]! - bm * (k % 2 === 1 ? -2n : 2n)
  }
  return total
}

function polyLogScaled(p: Poly): Poly {
  const out = polyZero()
  let pow = p.slice()
  for (let k = 1; k <= ORD; k++) {
    const coeff = k % 2 === 1 ? LCM12 / BigInt(k) : -(LCM12 / BigInt(k))
    for (let i = 0; i <= ORD; i++) out[i] = out[i]! + coeff * pow[i]!
    if (k < ORD) pow = polyMul(pow, p)
  }
  return out
}

interface StarWeights {
  readonly phiIsingInvChi: Poly
  readonly phiIsingLnzScaled: Poly
  readonly phiPotts3InvChi: Poly
  readonly phiPotts3LnzScaled: Poly
  readonly phiSgInvChi: Poly
}

function computeAllStarWeights(stars: readonly StarGraph[]): StarWeights[] {
  const out: StarWeights[] = []
  for (const g of stars) {
    const { n, m } = g
    const parent = new Array<number>(n).fill(-1)
    const parentEdge = new Array<number>(n).fill(-1)
    const depth = new Array<number>(n).fill(0)
    const inTree = new Array<boolean>(n).fill(false)
    const treeEdge = new Array<boolean>(m).fill(false)
    inTree[0] = true
    const bq: number[] = [0]
    for (let qi = 0; qi < bq.length; qi++) {
      const u = bq[qi]!
      for (let ei = 0; ei < m; ei++) {
        const [a, b] = g.edges[ei]!
        const v = a === u ? b : b === u ? a : -1
        if (v >= 0 && !inTree[v]) {
          inTree[v] = true
          parent[v] = u
          parentEdge[v] = ei
          depth[v] = depth[u]! + 1
          treeEdge[ei] = true
          bq.push(v)
        }
      }
    }
    const chords: number[] = []
    for (let ei = 0; ei < m; ei++) if (!treeEdge[ei]) chords.push(ei)
    const nullity = chords.length

    function treePathSigned(u0: number, v0: number): number[] {
      let u = u0, v = v0
      const vec = new Array<number>(m).fill(0)
      while (depth[u]! > depth[v]!) {
        const p = parent[u]!, ei = parentEdge[u]!
        vec[ei] = g.edges[ei]![0] === u ? 1 : -1
        u = p
      }
      while (depth[v]! > depth[u]!) {
        const p = parent[v]!, ei = parentEdge[v]!
        vec[ei] = g.edges[ei]![0] === p ? 1 : -1
        v = p
      }
      while (u !== v) {
        const pu = parent[u]!, eiu = parentEdge[u]!
        vec[eiu] = g.edges[eiu]![0] === u ? 1 : -1
        u = pu
        const pv = parent[v]!, eiv = parentEdge[v]!
        vec[eiv] = g.edges[eiv]![0] === pv ? 1 : -1
        v = pv
      }
      return vec
    }

    const basisZ2: number[] = []
    const basisZ3: number[][] = []
    for (const ce of chords) {
      const [a, b] = g.edges[ce]!
      const p = treePathSigned(b, a)
      p[ce] = 1
      let mask = 0
      const z3 = new Array<number>(m).fill(0)
      for (let ei = 0; ei < m; ei++) {
        if (p[ei]! !== 0) {
          mask |= 1 << ei
          z3[ei] = p[ei]! > 0 ? 1 : 2
        }
      }
      basisZ2.push(mask)
      basisZ3.push(z3)
    }

    const nZ2 = 1 << nullity
    const cyclesZ2: number[] = []
    for (let cm = 0; cm < nZ2; cm++) {
      let mask = 0
      for (let b = 0; b < nullity; b++) if (((cm >> b) & 1) !== 0) mask ^= basisZ2[b]!
      cyclesZ2.push(mask)
    }

    // Ising
    const dIsing = polyZero()
    for (const c of cyclesZ2) {
      const w = popcount16(c)
      if (w <= ORD) dIsing[w] = dIsing[w]! + 1n
    }
    const dIsingP = dIsing.slice()
    dIsingP[0] = 0n
    const rawIsingLnz = polyLogScaled(dIsingP)
    const cIsing: Poly[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => polyZero()))
    for (let i = 0; i < n; i++) {
      cIsing[i]![i]![0] = 1n
      for (let j = i + 1; j < n; j++) {
        const ps = treePathSigned(i, j)
        let pMask = 0
        for (let ei = 0; ei < m; ei++) if (ps[ei] !== 0) pMask |= 1 << ei
        const num = polyZero()
        for (const c of cyclesZ2) {
          const w = popcount16(pMask ^ c)
          if (w <= ORD) num[w] = num[w]! + 1n
        }
        const qij = polyDivUnit(num, dIsing)
        cIsing[i]![j] = qij
        cIsing[j]![i] = qij
      }
    }
    const rawIsingInvChi = starRawInvChi(n, m, cIsing)

    // Spin Glass (exact over 2^nullity frustration gauge classes, order w^12 = v^24)
    const cSg: Poly[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => polyZero()))
    for (let i = 0; i < n; i++) cSg[i]![i]![0] = 1n
    const dTau: Poly[] = Array.from({ length: nZ2 }, () => polyZero(25))
    for (let tau = 0; tau < nZ2; tau++) {
      for (let cm = 0; cm < nZ2; cm++) {
        const sgn = (popcount16(tau & cm) & 1) === 0 ? 1n : -1n
        const w = popcount16(cyclesZ2[cm]!)
        if (w <= 24) dTau[tau]![w] = dTau[tau]![w]! + sgn
      }
    }
    const bnZ2 = BigInt(nZ2)
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const ps = treePathSigned(i, j)
        let pMask = 0
        for (let ei = 0; ei < m; ei++) if (ps[ei] !== 0) pMask |= 1 << ei
        const sumSq = polyZero()
        for (let tau = 0; tau < nZ2; tau++) {
          const num = polyZero(25)
          for (let cm = 0; cm < nZ2; cm++) {
            const sgn = (popcount16(tau & cm) & 1) === 0 ? 1n : -1n
            const w = popcount16(pMask ^ cyclesZ2[cm]!)
            if (w <= 24) num[w] = num[w]! + sgn
          }
          const qv = polyDivUnit(num, dTau[tau]!, 24)
          for (let k = 0; k <= ORD; k++) {
            const target = 2 * k
            let s = 0n
            for (let a = 0; a <= target; a++) s += qv[a]! * qv[target - a]!
            sumSq[k] = sumSq[k]! + s
          }
        }
        const qij = polyZero()
        for (let k = 0; k <= ORD; k++) qij[k] = sumSq[k]! / bnZ2
        cSg[i]![j] = qij
        cSg[j]![i] = qij
      }
    }
    const rawSgInvChi = starRawInvChi(n, m, cSg)

    // Potts-3 (exact over 3^nullity Z_3 flows)
    let nZ3 = 1
    for (let b = 0; b < nullity; b++) nZ3 *= 3
    const flowsZ3: number[][] = []
    for (let code = 0; code < nZ3; code++) {
      const f = new Array<number>(m).fill(0)
      let rem = code
      for (let b = 0; b < nullity; b++) {
        const coef = rem % 3
        rem = (rem - coef) / 3
        if (coef !== 0) {
          for (let ei = 0; ei < m; ei++) f[ei] = (f[ei]! + coef * basisZ3[b]![ei]!) % 3
        }
      }
      flowsZ3.push(f)
    }
    const dP3 = polyZero()
    for (const f of flowsZ3) {
      let w = 0
      for (let ei = 0; ei < m; ei++) if (f[ei] !== 0) w++
      if (w <= ORD) dP3[w] = dP3[w]! + 1n
    }
    const dP3P = dP3.slice()
    dP3P[0] = 0n
    const rawP3Lnz = polyLogScaled(dP3P)
    const cP3: Poly[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => polyZero()))
    for (let i = 0; i < n; i++) {
      cP3[i]![i]![0] = 1n
      for (let j = i + 1; j < n; j++) {
        const ps = treePathSigned(i, j)
        const pz3 = ps.map((x) => (x === 1 ? 1 : x === -1 ? 2 : 0))
        const num = polyZero()
        for (const f of flowsZ3) {
          let w = 0
          for (let ei = 0; ei < m; ei++) if ((pz3[ei]! + f[ei]!) % 3 !== 0) w++
          if (w <= ORD) num[w] = num[w]! + 1n
        }
        const qij = polyDivUnit(num, dP3)
        cP3[i]![j] = qij
        cP3[j]![i] = qij
      }
    }
    const rawP3InvChi = starRawInvChi(n, m, cP3)

    const phiIsingInvChi = rawIsingInvChi.slice()
    const phiIsingLnzScaled = rawIsingLnz.slice()
    const phiPotts3InvChi = rawP3InvChi.slice()
    const phiPotts3LnzScaled = rawP3Lnz.slice()
    const phiSgInvChi = rawSgInvChi.slice()
    for (const [sid, mult] of g.subStars) {
      const bm = BigInt(mult)
      const sub = out[sid]!
      for (let k = 0; k <= ORD; k++) {
        phiIsingInvChi[k] = phiIsingInvChi[k]! - bm * sub.phiIsingInvChi[k]!
        phiIsingLnzScaled[k] = phiIsingLnzScaled[k]! - bm * sub.phiIsingLnzScaled[k]!
        phiPotts3InvChi[k] = phiPotts3InvChi[k]! - bm * sub.phiPotts3InvChi[k]!
        phiPotts3LnzScaled[k] = phiPotts3LnzScaled[k]! - bm * sub.phiPotts3LnzScaled[k]!
        phiSgInvChi[k] = phiSgInvChi[k]! - bm * sub.phiSgInvChi[k]!
      }
    }
    out.push({
      phiIsingInvChi,
      phiIsingLnzScaled,
      phiPotts3InvChi,
      phiPotts3LnzScaled,
      phiSgInvChi,
    })
  }
  return out
}

function countEmbeddingsZ2(g: StarGraph): number {
  const n = g.n
  const order = [0]
  let placed = 1
  while (order.length < n) {
    let bestV = 0
    let bestPn = -1
    let bestDeg = -1
    for (let v = 0; v < n; v++) {
      if ((placed & (1 << v)) !== 0) continue
      const pn = popcount16(g.adj[v]! & placed)
      const deg = popcount16(g.adj[v]!)
      if (pn > bestPn || (pn === bestPn && deg > bestDeg)) {
        bestPn = pn
        bestDeg = deg
        bestV = v
      }
    }
    order.push(bestV)
    placed |= 1 << bestV
  }
  const prevNbs: number[][] = Array.from({ length: n }, () => [])
  for (let idx = 0; idx < n; idx++) {
    const v = order[idx]!
    for (let j = 0; j < idx; j++) {
      if ((g.adj[v]! & (1 << order[j]!)) !== 0) prevNbs[idx]!.push(j)
    }
  }
  const cx = new Int32Array(n)
  const cy = new Int32Array(n)
  const dirs: readonly (readonly [number, number])[] = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  let count = 0
  function dfs(idx: number): void {
    if (idx === n) { count++; return }
    const pn = prevNbs[idx]!
    const x0 = cx[pn[0]!]!, y0 = cy[pn[0]!]!
    for (const [dx, dy] of dirs) {
      const nx = x0 + dx, ny = y0 + dy
      let ok = true
      for (let j = 1; j < pn.length; j++) {
        const pj = pn[j]!
        if (Math.abs(nx - cx[pj]!) + Math.abs(ny - cy[pj]!) !== 1) { ok = false; break }
      }
      if (!ok) continue
      for (let k = 0; k < idx; k++) {
        if (cx[k] === nx && cy[k] === ny) { ok = false; break }
      }
      if (!ok) continue
      cx[idx] = nx
      cy[idx] = ny
      dfs(idx + 1)
    }
  }
  cx[0] = 0; cy[0] = 0
  cx[1] = 1; cy[1] = 0
  dfs(2)
  return (count * 4) / g.autSize
}

function buildWf4Perms(): Uint8Array[] {
  const findRoot = (r0: number, r1: number, r2: number, r3: number): number => {
    for (let i = 0; i < 24; i++) {
      const r = ROOTS24[i]!
      if (r[0] === r0 && r[1] === r1 && r[2] === r2 && r[3] === r3) return i
    }
    throw new Error('root not found')
  }
  const p01 = new Uint8Array(24)
  const p12 = new Uint8Array(24)
  const p23 = new Uint8Array(24)
  const neg3 = new Uint8Array(24)
  const had = new Uint8Array(24)
  for (let i = 0; i < 24; i++) {
    const r = ROOTS24[i]!
    p01[i] = findRoot(r[1], r[0], r[2], r[3])
    p12[i] = findRoot(r[0], r[2], r[1], r[3])
    p23[i] = findRoot(r[0], r[1], r[3], r[2])
    neg3[i] = findRoot(r[0], r[1], r[2], -r[3])
    const s = (r[0] + r[1] + r[2] + r[3]) / 2
    had[i] = findRoot(r[0] - s, r[1] - s, r[2] - s, r[3] - s)
  }
  const gens = [p01, p12, p23, neg3, had]
  const id = new Uint8Array(24)
  for (let i = 0; i < 24; i++) id[i] = i
  const seen = new Set<string>([id.join(',')])
  const elems: Uint8Array[] = [id]
  for (let head = 0; head < elems.length; head++) {
    const cur = elems[head]!
    for (const g of gens) {
      const nxt = new Uint8Array(24)
      for (let i = 0; i < 24; i++) nxt[i] = g[cur[i]!]!
      const k = nxt.join(',')
      if (!seen.has(k)) {
        seen.add(k)
        elems.push(nxt)
      }
    }
  }
  return elems
}

// Compact flat Int32Array open-addressed linked-list table for length-3 and length-4 RACG words.
// All words of length <= 4 fit in 24 bits (4 + 4*5), eliminating ~240 MB of Map<bigint, bigint[][]> heap bloat.
interface PathTable3 {
  readonly mask: number
  readonly keys: Int32Array
  readonly head: Int32Array
  readonly next: Int32Array
  readonly r1: Int32Array
  readonly r2: Int32Array
}

interface PathTable4 {
  readonly mask: number
  readonly keys: Int32Array
  readonly head: Int32Array
  readonly next: Int32Array
  readonly r1: Int32Array
  readonly r2: Int32Array
  readonly r3: Int32Array
}

interface PathTables {
  readonly p3: PathTable3
  readonly p4: PathTable4
}

function hashI32(k: number, mask: number): number {
  let h = Math.imul(k ^ (k >>> 16), 0x45d9f3b)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
  return (h ^ (h >>> 16)) & mask
}

function findOrInsertKey(keys: Int32Array, mask: number, key: number): number {
  let slot = hashI32(key, mask)
  while (true) {
    const cur = keys[slot]!
    if (cur === key) return slot
    if (cur === -1) {
      keys[slot] = key
      return slot
    }
    slot = (slot + 1) & mask
  }
}

function findKeySlot(keys: Int32Array, mask: number, key: number): number {
  let slot = hashI32(key, mask)
  while (true) {
    const cur = keys[slot]!
    if (cur === key) return slot
    if (cur === -1) return -1
    slot = (slot + 1) & mask
  }
}

function buildPathTables(): PathTables {
  const cap3 = 32_768
  const mask3 = cap3 - 1
  const keys3 = new Int32Array(cap3).fill(-1)
  const head3 = new Int32Array(cap3).fill(-1)
  const next3 = new Int32Array(13_500)
  const p3R1 = new Int32Array(13_500)
  const p3R2 = new Int32Array(13_500)
  let cnt3 = 0

  const cap4 = 524_288
  const mask4 = cap4 - 1
  const keys4 = new Int32Array(cap4).fill(-1)
  const head4 = new Int32Array(cap4).fill(-1)
  const next4 = new Int32Array(300_000)
  const p4R1 = new Int32Array(300_000)
  const p4R2 = new Int32Array(300_000)
  const p4R3 = new Int32Array(300_000)
  let cnt4 = 0

  for (let a = 0; a < 24; a++) {
    const v1 = mulGen32(0, a)
    for (let b = 0; b < 24; b++) {
      if (b === a) continue
      const v2 = mulGen32(v1, b)
      for (let c = 0; c < 24; c++) {
        if (c === b) continue
        const v3 = mulGen32(v2, c)
        const s3 = findOrInsertKey(keys3, mask3, v3)
        const i3 = cnt3++
        p3R1[i3] = v1
        p3R2[i3] = v2
        next3[i3] = head3[s3]!
        head3[s3] = i3
        for (let d = 0; d < 24; d++) {
          if (d === c) continue
          const v4 = mulGen32(v3, d)
          if (v4 === 0 || v4 === v2) continue
          const s4 = findOrInsertKey(keys4, mask4, v4)
          const i4 = cnt4++
          p4R1[i4] = v1
          p4R2[i4] = v2
          p4R3[i4] = v3
          next4[i4] = head4[s4]!
          head4[s4] = i4
        }
      }
    }
  }
  return {
    p3: { mask: mask3, keys: keys3, head: head3, next: next3, r1: p3R1, r2: p3R2 },
    p4: { mask: mask4, keys: keys4, head: head4, next: next4, r1: p4R1, r2: p4R2, r3: p4R3 },
  }
}

type EmbedOp =
  | { readonly kind: 'common'; readonly u: number; readonly p1: number; readonly p2: number; readonly extra: readonly number[] }
  | { readonly kind: 'ear3'; readonly p1: number; readonly u1: number; readonly u2: number; readonly p2: number }
  | { readonly kind: 'ear4'; readonly p1: number; readonly u1: number; readonly u2: number; readonly u3: number; readonly p2: number }
  | { readonly kind: 'stepTo'; readonly u: number; readonly p: number; readonly target: number; readonly maxDist: number; readonly extra: readonly number[] }
  | { readonly kind: 'stepFree'; readonly u: number; readonly p: number; readonly extra: readonly number[] }

function planEmbeddingOps(g: StarGraph, initPlaced: readonly number[]): EmbedOp[] {
  const n = g.n
  let placedMask = 0
  for (const v of initPlaced) placedMask |= 1 << v
  const ops: EmbedOp[] = []
  while (popcount16(placedMask) !== n) {
    let bestU = -1
    let bestCnt = 1
    for (let u = 0; u < n; u++) {
      if ((placedMask & (1 << u)) !== 0) continue
      const cnt = popcount16(g.adj[u]! & placedMask)
      if (cnt > bestCnt) { bestCnt = cnt; bestU = u }
    }
    if (bestU >= 0) {
      const nbs: number[] = []
      for (let v = 0; v < n; v++) if (((g.adj[bestU]! & placedMask) & (1 << v)) !== 0) nbs.push(v)
      ops.push({ kind: 'common', u: bestU, p1: nbs[0]!, p2: nbs[1]!, extra: nbs.slice(2) })
      placedMask |= 1 << bestU
      continue
    }
    let bestPath: number[] | null = null
    for (let s = 0; s < n; s++) {
      if ((placedMask & (1 << s)) === 0) continue
      const par = new Array<number>(12).fill(-1)
      let vis = placedMask
      const bq: number[] = []
      for (let u = 0; u < n; u++) {
        if ((g.adj[s]! & (1 << u)) !== 0 && (placedMask & (1 << u)) === 0) {
          par[u] = s
          vis |= 1 << u
          bq.push(u)
        }
      }
      for (let qi = 0; qi < bq.length; qi++) {
        const cur = bq[qi]!
        for (let nxt = 0; nxt < n; nxt++) {
          if ((g.adj[cur]! & (1 << nxt)) === 0) continue
          if ((placedMask & (1 << nxt)) !== 0 && nxt !== s) {
            const path = [nxt, cur]
            let x = cur
            while (par[x] !== s) { x = par[x]!; path.push(x) }
            path.push(s)
            path.reverse()
            if (!bestPath || path.length < bestPath.length) bestPath = path
          } else if ((vis & (1 << nxt)) === 0) {
            vis |= 1 << nxt
            par[nxt] = cur
            bq.push(nxt)
          }
        }
      }
    }
    if (bestPath) {
      const edgeLen = bestPath.length - 1
      if (edgeLen === 3) {
        const [p1, u1, u2, p2] = bestPath as [number, number, number, number]
        if ((g.adj[u1]! & placedMask) === (1 << p1) && (g.adj[u2]! & placedMask) === (1 << p2)) {
          ops.push({ kind: 'ear3', p1, u1, u2, p2 })
          placedMask |= (1 << u1) | (1 << u2)
          continue
        }
      } else if (edgeLen === 4) {
        const [p1, u1, u2, u3, p2] = bestPath as [number, number, number, number, number]
        if (
          (g.adj[u1]! & placedMask) === (1 << p1) &&
          (g.adj[u2]! & placedMask) === 0 &&
          (g.adj[u3]! & placedMask) === (1 << p2) &&
          (g.adj[u1]! & (1 << u3)) === 0
        ) {
          ops.push({ kind: 'ear4', p1, u1, u2, u3, p2 })
          placedMask |= (1 << u1) | (1 << u2) | (1 << u3)
          continue
        }
      }
      const p = bestPath[0]!, u = bestPath[1]!, target = bestPath[bestPath.length - 1]!
      const extra: number[] = []
      for (let v = 0; v < n; v++) if (v !== p && ((g.adj[u]! & placedMask) & (1 << v)) !== 0) extra.push(v)
      ops.push({ kind: 'stepTo', u, p, target, maxDist: edgeLen - 1, extra })
      placedMask |= 1 << u
    } else {
      let pickedU = -1, pickedP = -1
      outer: for (let u = 0; u < n; u++) {
        if ((placedMask & (1 << u)) !== 0) continue
        for (let p = 0; p < n; p++) {
          if (((g.adj[u]! & placedMask) & (1 << p)) !== 0) { pickedU = u; pickedP = p; break outer }
        }
      }
      ops.push({ kind: 'stepFree', u: pickedU, p: pickedP, extra: [] })
      placedMask |= 1 << pickedU
    }
  }
  return ops
}

function countEmbeddings3434(
  g: StarGraph,
  pt: PathTables,
  stab0: readonly Uint8Array[],
): number {
  const n = g.n
  const pos: bigint[] = new Array<bigint>(12).fill(0n)

  function notUsed(w: bigint, mask: number): boolean {
    let m = mask
    while (m !== 0) {
      const i = ctz16(m)
      m &= m - 1
      if (pos[i] === w) return false
    }
    return true
  }

  function adjAll(w: bigint, extra: readonly number[]): boolean {
    for (const e of extra) {
      if (wordLen(wordMul(wordInv(w), pos[e]!)) !== 1) return false
    }
    return true
  }

  let cnt = 0
  function runOps(opIdx: number, ops: readonly EmbedOp[], placedMask: number): void {
    if (opIdx === ops.length) { cnt++; return }
    const op = ops[opIdx]!
    if (op.kind === 'common') {
      const cands = wordCommonNeighbors(pos[op.p1]!, pos[op.p2]!)
      const nm = placedMask | (1 << op.u)
      for (const w of cands) {
        if (notUsed(w, placedMask) && adjAll(w, op.extra)) {
          pos[op.u] = w
          runOps(opIdx + 1, ops, nm)
        }
      }
    } else if (op.kind === 'ear3') {
      const diff = wordMul(wordInv(pos[op.p1]!), pos[op.p2]!)
      if (wordLen(diff) > 3) return
      const slot = findKeySlot(pt.p3.keys, pt.p3.mask, Number(diff))
      if (slot < 0) return
      const base = pos[op.p1]!
      const nm = placedMask | (1 << op.u1) | (1 << op.u2)
      let idx = pt.p3.head[slot]!
      while (idx !== -1) {
        const w1 = wordMulSmall32(base, pt.p3.r1[idx]!)
        if (notUsed(w1, placedMask)) {
          const w2 = wordMulSmall32(base, pt.p3.r2[idx]!)
          if (notUsed(w2, placedMask)) {
            pos[op.u1] = w1
            pos[op.u2] = w2
            runOps(opIdx + 1, ops, nm)
          }
        }
        idx = pt.p3.next[idx]!
      }
    } else if (op.kind === 'ear4') {
      const diff = wordMul(wordInv(pos[op.p1]!), pos[op.p2]!)
      if (wordLen(diff) > 4) return
      const slot = findKeySlot(pt.p4.keys, pt.p4.mask, Number(diff))
      if (slot < 0) return
      const base = pos[op.p1]!
      const nm = placedMask | (1 << op.u1) | (1 << op.u2) | (1 << op.u3)
      let idx = pt.p4.head[slot]!
      while (idx !== -1) {
        const w1 = wordMulSmall32(base, pt.p4.r1[idx]!)
        if (notUsed(w1, placedMask)) {
          const w2 = wordMulSmall32(base, pt.p4.r2[idx]!)
          if (notUsed(w2, placedMask)) {
            const w3 = wordMulSmall32(base, pt.p4.r3[idx]!)
            if (notUsed(w3, placedMask)) {
              pos[op.u1] = w1
              pos[op.u2] = w2
              pos[op.u3] = w3
              runOps(opIdx + 1, ops, nm)
            }
          }
        }
        idx = pt.p4.next[idx]!
      }
    } else if (op.kind === 'stepTo') {
      const diffP = wordMul(wordInv(pos[op.target]!), pos[op.p]!)
      const dp = wordLen(diffP)
      if (dp > op.maxDist + 1) return
      const nm = placedMask | (1 << op.u)
      if (dp === op.maxDist + 1) {
        for (const a of wordRightDescents(diffP)) {
          const w = mulGen(pos[op.p]!, a)
          if (notUsed(w, placedMask) && adjAll(w, op.extra)) {
            pos[op.u] = w
            runOps(opIdx + 1, ops, nm)
          }
        }
      } else {
        for (let a = 0; a < 24; a++) {
          const nd = wordLen(mulGen(diffP, a))
          if (nd <= op.maxDist && (nd & 1) === (op.maxDist & 1)) {
            const w = mulGen(pos[op.p]!, a)
            if (notUsed(w, placedMask) && adjAll(w, op.extra)) {
              pos[op.u] = w
              runOps(opIdx + 1, ops, nm)
            }
          }
        }
      }
    } else {
      const nm = placedMask | (1 << op.u)
      for (let a = 0; a < 24; a++) {
        const w = mulGen(pos[op.p]!, a)
        if (notUsed(w, placedMask) && adjAll(w, op.extra)) {
          pos[op.u] = w
          runOps(opIdx + 1, ops, nm)
        }
      }
    }
  }

  let foundC4: [number, number, number, number] | null = null
  c4: for (let v0 = 0; v0 < n; v0++) {
    for (let v1 = 0; v1 < n; v1++) {
      if ((g.adj[v0]! & (1 << v1)) === 0) continue
      for (let v2 = v1 + 1; v2 < n; v2++) {
        if ((g.adj[v0]! & (1 << v2)) === 0) continue
        const common = (g.adj[v1]! & g.adj[v2]!) & ~(1 << v0)
        if (common !== 0) {
          foundC4 = [v0, v1, v2, ctz16(common)]
          break c4
        }
      }
    }
  }
  if (foundC4) {
    const [v0, v1, v2, v3] = foundC4
    pos[v0] = 0n
    pos[v1] = mulGen(0n, 0)
    pos[v2] = mulGen(0n, 4)
    pos[v3] = mulGen(pos[v1]!, 4)
    const ops = planEmbeddingOps(g, [v0, v1, v2, v3])
    const mask = (1 << v0) | (1 << v1) | (1 << v2) | (1 << v3)
    cnt = 0
    runOps(0, ops, mask)
    return (cnt * 192) / g.autSize
  }

  let v0 = 0
  for (let u = 1; u < n; u++) if (popcount16(g.adj[u]!) > popcount16(g.adj[v0]!)) v0 = u
  const nbs0: number[] = []
  for (let v = 0; v < n; v++) if ((g.adj[v0]! & (1 << v)) !== 0) nbs0.push(v)
  const v1 = nbs0[0]!, v2 = nbs0[1]!
  const v3ParentIsV0 = nbs0.length >= 3
  const v3 = v3ParentIsV0 ? nbs0[2]! : ctz16(g.adj[v1]! & ~(1 << v0))
  const ops = planEmbeddingOps(g, [v0, v1, v2, v3])
  const mask = (1 << v0) | (1 << v1) | (1 << v2) | (1 << v3)
  const seenPair = new Uint8Array(24 * 24)
  let totalLabeled = 0
  for (let b = 1; b < 24; b++) {
    for (let c = 0; c < 24; c++) {
      if (v3ParentIsV0) { if (c === 0 || c === b) continue } else if (c === 0) continue
      if (seenPair[b * 24 + c]) continue
      let orbSize = 0
      for (const p of stab0) {
        const idx = p[b]! * 24 + p[c]!
        if (!seenPair[idx]) { seenPair[idx] = 1; orbSize++ }
      }
      pos[v0] = 0n
      pos[v1] = mulGen(0n, 0)
      pos[v2] = mulGen(0n, b)
      pos[v3] = v3ParentIsV0 ? mulGen(0n, c) : mulGen(pos[v1]!, c)
      cnt = 0
      runOps(0, ops, mask)
      totalLabeled += cnt * 24 * orbSize
    }
  }
  return totalLabeled / g.autSize
}

function invertSeriesFromInvChi(invChi: Poly): Poly {
  const one = polyZero()
  one[0] = 1n
  return polyDivUnit(one, invChi)
}

// =================================================================================================
// 4. PART 2B: DLOG-PADE & RATIO EXTRAPOLATION
// =================================================================================================

export interface DlogPadePole {
  readonly degL: number
  readonly degM: number
  readonly xCrit: number
  readonly gammaExp: number
  readonly valid: boolean
}

export interface SeriesAnalysis {
  readonly ratios4To12: readonly number[]
  readonly neville12: number
  readonly padePoles: readonly DlogPadePole[]
  readonly xCritMedian: number
  readonly gammaMedian: number
}

function solveLinearSystem(aIn: number[][], bIn: number[]): number[] | null {
  const n = bIn.length
  const a = aIn.map((r) => r.slice())
  const b = bIn.slice()
  for (let col = 0; col < n; col++) {
    let piv = col
    let best = Math.abs(a[col]![col]!)
    for (let row = col + 1; row < n; row++) {
      const v = Math.abs(a[row]![col]!)
      if (v > best) { best = v; piv = row }
    }
    if (best < 1e-18) return null
    if (piv !== col) {
      const tr = a[col]!; a[col] = a[piv]!; a[piv] = tr
      const tb = b[col]!; b[col] = b[piv]!; b[piv] = tb
    }
    const pv = a[col]![col]!
    for (let j = col; j < n; j++) a[col]![j] = a[col]![j]! / pv
    b[col] = b[col]! / pv
    for (let row = 0; row < n; row++) {
      if (row === col) continue
      const f = a[row]![col]!
      if (f !== 0) {
        for (let j = col; j < n; j++) a[row]![j] = a[row]![j]! - f * a[col]![j]!
        b[row] = b[row]! - f * b[col]!
      }
    }
  }
  return b
}

export function dlogPadeApproximant(
  coeffs: readonly bigint[],
  scale: number,
  degL: number,
  degM: number,
  targetYLo: number,
  targetYHi: number,
): DlogPadePole {
  const s = new Array<number>(13).fill(0)
  const sp = new Array<number>(12).fill(0)
  let powS = 1.0
  for (let n = 0; n <= 12; n++) {
    s[n] = Number(coeffs[n]!) / powS
    powS *= scale
  }
  for (let n = 0; n < 12; n++) sp[n] = (n + 1) * s[n + 1]!
  const d = new Array<number>(12).fill(0)
  for (let k = 0; k < 12; k++) {
    let acc = sp[k]!
    for (let j = 1; j <= k; j++) acc -= d[k - j]! * s[j]!
    d[k] = acc / s[0]!
  }
  const mat: number[][] = Array.from({ length: degM }, () => new Array<number>(degM).fill(0))
  const rhs = new Array<number>(degM).fill(0)
  for (let r = 0; r < degM; r++) {
    const k = degL + 1 + r
    rhs[r] = -d[k]!
    for (let j = 1; j <= degM; j++) mat[r]![j - 1] = k >= j ? d[k - j]! : 0
  }
  const qTail = solveLinearSystem(mat, rhs)
  if (!qTail) return { degL, degM, xCrit: Number.NaN, gammaExp: Number.NaN, valid: false }
  const q = [1.0, ...qTail]
  const p = new Array<number>(degL + 1).fill(0)
  for (let k = 0; k <= degL; k++) {
    let acc = 0
    for (let j = 0; j <= Math.min(degM, k); j++) acc += q[j]! * d[k - j]!
    p[k] = acc
  }
  const evalQ = (y: number): [number, number] => {
    let v = 0, dv = 0, py = 1.0
    for (let j = 0; j < q.length; j++) {
      const qj = q[j]!
      v += qj * py
      if (j >= 1) dv += j * qj * (py / y)
      py *= y
    }
    return [v, dv]
  }
  const evalP = (y: number): number => {
    let v = 0, py = 1.0
    for (const pj of p) { v += pj * py; py *= y }
    return v
  }
  const steps = 4000
  let bestY: number | null = null
  let bestGamma = 0
  let prevY = targetYLo
  let prevQ = evalQ(prevY)[0]
  for (let st = 1; st <= steps; st++) {
    const cy = targetYLo + ((targetYHi - targetYLo) * st) / steps
    const cq = evalQ(cy)[0]
    if (prevQ * cq <= 0) {
      let a = prevY, b = cy, qa = prevQ
      for (let it = 0; it < 60; it++) {
        const mid = 0.5 * (a + b)
        const qm = evalQ(mid)[0]
        if (qa * qm <= 0) b = mid
        else { a = mid; qa = qm }
      }
      const yr = 0.5 * (a + b)
      const [, dq] = evalQ(yr)
      const gamma = -evalP(yr) / dq
      if (gamma > 0.3 && gamma < 3.0) {
        if (bestY === null || Math.abs(yr - 1.0) < Math.abs(bestY - 1.0)) {
          bestY = yr
          bestGamma = gamma
        }
      }
    }
    prevY = cy
    prevQ = cq
  }
  return bestY === null
    ? { degL, degM, xCrit: Number.NaN, gammaExp: Number.NaN, valid: false }
    : { degL, degM, xCrit: bestY / scale, gammaExp: bestGamma, valid: true }
}

export function analyzeSeries(coeffs: readonly bigint[], scale: number, yLo: number, yHi: number): SeriesAnalysis {
  const ratios: number[] = []
  for (let n = 4; n <= 12; n++) ratios.push(Number(coeffs[n]!) / Number(coeffs[n - 1]!))
  const r11 = Number(coeffs[11]!) / Number(coeffs[10]!)
  const r12 = Number(coeffs[12]!) / Number(coeffs[11]!)
  const neville12 = 12 * r12 - 11 * r11
  const specs: readonly (readonly [number, number])[] = [[4, 4], [5, 4], [4, 5], [5, 5], [6, 5], [5, 6]]
  const poles: DlogPadePole[] = []
  const xs: number[] = []
  const gs: number[] = []
  for (const [l, m] of specs) {
    const pole = dlogPadeApproximant(coeffs, scale, l, m, yLo, yHi)
    if (pole.valid) { xs.push(pole.xCrit); gs.push(pole.gammaExp) }
    poles.push(pole)
  }
  xs.sort((a, b) => a - b)
  gs.sort((a, b) => a - b)
  const med = (v: number[]): number =>
    v.length === 0 ? 1 / neville12 : v.length % 2 === 1 ? v[(v.length - 1) / 2]! : 0.5 * (v[v.length / 2 - 1]! + v[v.length / 2]!)
  return { ratios4To12: ratios, neville12, padePoles: poles, xCritMedian: med(xs), gammaMedian: med(gs) }
}

// =================================================================================================
// 5. PART 2C: 24-CELL KIKUCHI CVM FREE-ENERGY FUNCTIONALS (ISING BETHE/C4/Q3 & POTTS-3 BETHE/C4)
// =================================================================================================

export function cvmIsingSquare(beta: number, z = 24.0, nSq = 24.0): { reducedF: number; invChi: number } {
  const baseF = Math.log(2.0) + 0.5 * z * Math.log(Math.cosh(beta))
  if (nSq === 0) return { reducedF: 0, invChi: 1 - z + z / (1 + Math.tanh(beta)) }
  const cSq = nSq
  const cE = 0.5 * z - 4 * nSq
  const cV = 1 + 4 * nSq - z
  const orbits: readonly (readonly [number, number, number, number, number, number])[] = [
    [2, 4, 2, 1, 4, 4],
    [8, 0, 0, -1, 2, -2],
    [4, 0, -2, 1, 0, 0],
    [2, -4, 2, 1, 0, 0],
  ]
  let z0 = 0, s1 = 0, s2 = 0, s4 = 0
  for (const [mult, e1, e2, e4] of orbits) {
    const w = mult * Math.exp(beta * e1)
    z0 += w; s1 += w * e1 * 0.25; s2 += w * e2 * 0.5; s4 += w * e4
  }
  let c1 = s1 / z0, c2 = s2 / z0, c4 = s4 / z0
  for (let it = 0; it < 60; it++) {
    const p = orbits.map(([, e1, e2, e4]) => (1 + c1 * e1 + c2 * e2 + c4 * e4) / 16)
    const g = [-0.5 * z * beta + 0.5 * cE * Math.log((1 + c1) / (1 - c1)), 0, 0]
    for (let i = 0; i < 4; i++) {
      const [mult, e1, e2, e4] = orbits[i]!
      const lp = Math.log(p[i]!)
      g[0]! += (cSq / 16) * mult * e1 * lp
      g[1]! += (cSq / 16) * mult * e2 * lp
      g[2]! += (cSq / 16) * mult * e4 * lp
    }
    if (Math.hypot(g[0]!, g[1]!, g[2]!) < 1e-14) break
    const jm: number[][] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
    for (let i = 0; i < 4; i++) {
      const [mult, e1, e2, e4] = orbits[i]!
      const v = [e1, e2, e4]
      const w = ((cSq / 256) * mult) / p[i]!
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) jm[a]![b]! += w * v[a]! * v[b]!
    }
    jm[0]![0]! += cE / (1 - c1 * c1)
    const delta = solveLinearSystem(jm, g)!
    let step = 1.0
    while (step > 1e-6) {
      const nc1 = c1 - step * delta[0]!, nc2 = c2 - step * delta[1]!, nc4 = c4 - step * delta[2]!
      let ok = Math.abs(nc1) < 1
      if (ok) {
        for (const [, e1, e2, e4] of orbits) {
          if (1 + nc1 * e1 + nc2 * e2 + nc4 * e4 <= 1e-12) { ok = false; break }
        }
      }
      if (ok) { c1 = nc1; c2 = nc2; c4 = nc4; break }
      step *= 0.5
    }
  }
  let sSq = 0, hMm = cV + (2 * cE) / (1 + c1), hMt = 0, hTt = 0
  for (const [mult, e1, e2, e4, m1, m3] of orbits) {
    const pi = (1 + c1 * e1 + c2 * e2 + c4 * e4) / 16
    sSq -= mult * pi * Math.log(pi)
    const w = ((cSq / 256) * mult) / pi
    hMm += w * m1 * m1; hMt += w * m1 * m3; hTt += w * m3 * m3
  }
  const pp = 0.25 * (1 + c1), pm = 0.25 * (1 - c1)
  const sE = -2 * pp * Math.log(pp) - 2 * pm * Math.log(pm)
  const fullF = 0.5 * z * beta * c1 + cSq * sSq + cE * sE + cV * Math.log(2)
  return { reducedF: fullF - baseF, invChi: hMm - (hMt * hMt) / hTt }
}

export function cvmIsingCube(beta: number, z = 24.0, nCube = 12.0, nSq = 24.0): { reducedF: number; invChi: number } {
  const baseF = Math.log(2.0) + 0.5 * z * Math.log(Math.cosh(beta))
  if (nCube === 0) return cvmIsingSquare(beta, z, nSq)
  const cCube = nCube
  const cSq = nSq - 6 * nCube
  const cE = 0.5 * z - 4 * nSq + 12 * nCube
  const cV = 1 - z + 4 * nSq - 8 * nCube
  const edges: readonly (readonly [number, number])[] = [
    [0, 1], [2, 3], [4, 5], [6, 7],
    [0, 2], [1, 3], [4, 6], [5, 7],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ]
  const fdiags: readonly (readonly [number, number])[] = [
    [0, 3], [1, 2], [4, 7], [5, 6],
    [0, 5], [1, 4], [2, 7], [3, 6],
    [0, 6], [2, 4], [1, 7], [3, 5],
  ]
  const faces: readonly (readonly [number, number, number, number])[] = [
    [0, 1, 3, 2], [4, 5, 7, 6],
    [0, 1, 5, 4], [2, 3, 7, 6],
    [0, 2, 6, 4], [1, 3, 7, 5],
  ]
  const cfg: Array<readonly [number, number, number, number, number]> = []
  for (let mask = 0; mask < 256; mask++) {
    const s = Array.from({ length: 8 }, (_, v) => (((mask >> v) & 1) === 0 ? 1 : -1))
    let e1 = 0, e2 = 0, e4 = 0, m3 = 0
    for (const [u, v] of edges) e1 += s[u]! * s[v]!
    for (const [u, v] of fdiags) e2 += s[u]! * s[v]!
    for (const [a, b, c, d] of faces) {
      const p = s[a]! * s[b]! * s[c]! * s[d]!
      e4 += p
      m3 += p * (s[a]! + s[b]! + s[c]! + s[d]!)
    }
    const m1 = s.reduce((acc, x) => acc + x, 0) / 8
    cfg.push([e1, e2, e4, m1, m3 / 24])
  }
  const orbitsSq: readonly (readonly [number, number, number, number, number, number])[] = [
    [2, 4, 2, 1, 1, 1],
    [8, 0, 0, -1, 0.5, -0.5],
    [4, 0, -2, 1, 0, 0],
    [2, -4, 2, 1, 0, 0],
  ]
  let l1 = beta, l2 = 0, l4 = 0, c1 = 0, c2 = 0, c4 = 0, zcFinal = 1
  const scales = [12, 12, 6]
  for (let it = 0; it < 45; it++) {
    let zc = 0
    const mE = [0, 0, 0]
    const sEe = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
    for (const [e1, e2, e4] of cfg) {
      const w = Math.exp(l1 * e1 + l2 * e2 + l4 * e4)
      zc += w
      const v = [e1, e2, e4]
      for (let a = 0; a < 3; a++) {
        mE[a]! += w * v[a]!
        for (let b = 0; b < 3; b++) sEe[a]![b]! += w * v[a]! * v[b]!
      }
    }
    zcFinal = zc
    for (let a = 0; a < 3; a++) mE[a]! /= zc
    c1 = mE[0]! / 12; c2 = mE[1]! / 12; c4 = mE[2]! / 6
    const dcDl = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) dcDl[a]![b] = (sEe[a]![b]! / zc - mE[a]! * mE[b]!) / scales[a]!
    const pSq = orbitsSq.map(([, e1, e2, e4]) => (1 + c1 * e1 + c2 * e2 + c4 * e4) / 16)
    const g = [
      cCube * 12 * l1 + 0.5 * cE * Math.log((1 + c1) / (1 - c1)) - 0.5 * z * beta,
      cCube * 12 * l2,
      cCube * 6 * l4,
    ]
    for (let i = 0; i < 4; i++) {
      const [mult, e1, e2, e4] = orbitsSq[i]!
      const lp = Math.log(pSq[i]!)
      g[0]! += (cSq / 16) * mult * e1 * lp
      g[1]! += (cSq / 16) * mult * e2 * lp
      g[2]! += (cSq / 16) * mult * e4 * lp
    }
    if (Math.hypot(g[0]!, g[1]!, g[2]!) < 1e-13) break
    const dgDc = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
    for (let i = 0; i < 4; i++) {
      const [mult, e1, e2, e4] = orbitsSq[i]!
      const v = [e1, e2, e4]
      const w = ((cSq / 256) * mult) / pSq[i]!
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) dgDc[a]![b]! += w * v[a]! * v[b]!
    }
    dgDc[0]![0]! += cE / (1 - c1 * c1)
    const jm = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
    for (let a = 0; a < 3; a++) {
      jm[a]![a] = cCube * scales[a]!
      for (let b = 0; b < 3; b++) for (let k = 0; k < 3; k++) jm[a]![b]! += dgDc[a]![k]! * dcDl[k]![b]!
    }
    const delta = solveLinearSystem(jm, g)!
    l1 -= delta[0]!; l2 -= delta[1]!; l4 -= delta[2]!
  }
  const sCube = Math.log(zcFinal) - (12 * l1 * c1 + 12 * l2 * c2 + 6 * l4 * c4)
  let sSq = 0
  for (const [mult, e1, e2, e4] of orbitsSq) {
    const p = (1 + c1 * e1 + c2 * e2 + c4 * e4) / 16
    sSq -= mult * p * Math.log(p)
  }
  const pp = 0.25 * (1 + c1), pm = 0.25 * (1 - c1)
  const sE = -2 * pp * Math.log(pp) - 2 * pm * Math.log(pm)
  const fullF = 0.5 * z * beta * c1 + cCube * sCube + cSq * sSq + cE * sE + cV * Math.log(2)

  let zc = 0, c00 = 0, c01 = 0, c11 = 0
  for (const [e1, e2, e4, m1, m3] of cfg) {
    const w = Math.exp(l1 * e1 + l2 * e2 + l4 * e4)
    zc += w; c00 += w * m1 * m1; c01 += w * m1 * m3; c11 += w * m3 * m3
  }
  c00 /= zc; c01 /= zc; c11 /= zc
  const detC = c00 * c11 - c01 * c01
  let s00 = 0, s01 = 0, s11 = 0
  for (const [mult, e1, e2, e4, m1, m3] of orbitsSq) {
    const p = (mult * (1 + c1 * e1 + c2 * e2 + c4 * e4)) / 16
    s00 += p * m1 * m1; s01 += p * m1 * m3; s11 += p * m3 * m3
  }
  const detS = s00 * s11 - s01 * s01
  const h00 = cCube * (c11 / detC) + cSq * (s11 / detS) + cE * (2 / (1 + c1)) + cV
  const h01 = cCube * (-c01 / detC) + cSq * (-s01 / detS)
  const h11 = cCube * (c00 / detC) + cSq * (s00 / detS)
  return { reducedF: fullF - baseF, invChi: h00 - (h01 * h01) / h11 }
}

export function cvmPotts3Square(beta: number, z = 24.0, nSq = 24.0): { reducedF: number; invChi: number } {
  const baseF = Math.log(3.0) + 0.5 * z * Math.log((Math.exp(beta) + 2.0) / 3.0)
  const u = (Math.exp(beta) - 1.0) / (Math.exp(beta) + 2.0)
  if (nSq === 0) return { reducedF: 0, invChi: (2 * (1 - (z - 1) * u)) / (1 + u) }
  const cSq = nSq
  const cE = 0.5 * z - 4 * nSq
  const cV = 1 + 4 * nSq - z
  const orbits: readonly (readonly [number, number])[] = [[3, 4], [24, 2], [12, 2], [6, 0], [24, 1], [12, 0]]
  const reOf = (lam: number): [number, number, number] => {
    let zq = 0, s1 = 0, s2 = 0
    for (const [m, e1] of orbits) {
      const w = m * Math.exp(lam * e1)
      zq += w; s1 += w * e1; s2 += w * e1 * e1
    }
    const me = s1 / zq
    return [me / 4, (s2 / zq - me * me) / 4, zq]
  }
  let lam = beta
  for (let it = 0; it < 50; it++) {
    const [re, dre] = reOf(lam)
    const g = 0.5 * z * beta - 4 * cSq * lam - cE * Math.log((2 * re) / (1 - re))
    if (Math.abs(g) < 1e-14) break
    const dg = -4 * cSq - (cE * dre) / (re * (1 - re))
    lam -= g / dg
  }
  const [re, , zq] = reOf(lam)
  const sSq = Math.log(zq) - 4 * lam * re
  const sE = -re * Math.log(re / 3) - (1 - re) * Math.log((1 - re) / 6)
  const fullF = 0.5 * z * beta * re + cSq * sSq + cE * sE + cV * Math.log(3)

  const phi = [1.0, -0.5, -0.5]
  let c00 = 0, c01 = 0, c11 = 0, z81 = 0
  for (let s0 = 0; s0 < 3; s0++) {
    for (let s1 = 0; s1 < 3; s1++) {
      for (let s2 = 0; s2 < 3; s2++) {
        for (let s3 = 0; s3 < 3; s3++) {
          const e1 = (s0 === s1 ? 1 : 0) + (s1 === s2 ? 1 : 0) + (s2 === s3 ? 1 : 0) + (s3 === s0 ? 1 : 0)
          const w = Math.exp(lam * e1)
          z81 += w
          const m1 = 0.25 * (phi[s0]! + phi[s1]! + phi[s2]! + phi[s3]!)
          let m2 = 0
          if (s0 === s1) m2 += phi[s0]!
          if (s1 === s2) m2 += phi[s1]!
          if (s2 === s3) m2 += phi[s2]!
          if (s3 === s0) m2 += phi[s3]!
          m2 *= 0.25
          c00 += w * m1 * m1; c01 += w * m1 * m2; c11 += w * m2 * m2
        }
      }
    }
  }
  c00 /= z81; c01 /= z81; c11 /= z81
  const detS = c00 * c11 - c01 * c01
  const e00 = (1 + 3 * re) / 8, e01 = 0.5 * re, e11 = 0.5 * re
  const detE = e00 * e11 - e01 * e01
  const h00 = cSq * (c11 / detS) + cE * (e11 / detE) + cV * 2
  const h01 = cSq * (-c01 / detS) + cE * (-e01 / detE)
  const h11 = cSq * (c00 / detS) + cE * (e00 / detE)
  return { reducedF: fullF - baseF, invChi: h00 - (h01 * h01) / h11 }
}

// =================================================================================================
// 6. PART 3: DETERMINISTIC CAVITY / BP VARIANCE PROPAGATION ON EXACT B_3(O^+(5, F_11))
// =================================================================================================

export interface BpPhasePoint {
  readonly beta: number
  readonly ferroWiredMCore: number
  readonly ferroFreeMCore: number
  readonly sgLinearGrowthRate: number
  readonly sgQEaCore: number
  readonly sgBpVarHCore: number
  readonly betheSgGrowthRate: number
  readonly regime: string
}

function runCavityBpO5F11(smoke: boolean): {
  nSites: number
  coreB2Sites: number
  ferroFreeScopeNote: string
  points: BpPhasePoint[]
} {
  const p = 11
  const id = mat5Id()
  const maxNodes = 9_000
  const seen = new Mat5Map(32_768)
  const matPool = new Uint8Array(maxNodes * 25)
  const dist = new Uint8Array(maxNodes)
  matPool.set(id, 0)
  seen.getOrInsert(id, p, 0)
  let n = 1
  const curMat = new Uint8Array(25)
  const nxtMat = new Uint8Array(25)
  for (let head = 0; head < n; head++) {
    const d = dist[head]!
    if (d >= 3) continue
    curMat.set(matPool.subarray(head * 25, head * 25 + 25))
    for (let a = 0; a < 24; a++) {
      applyReflLeft(a, curMat, p, nxtMat)
      if (seen.getOrInsert(nxtMat, p, n) === -1) {
        matPool.set(nxtMat, n * 25)
        dist[n] = d + 1
        n++
      }
    }
  }
  const adj: number[][] = Array.from({ length: n }, () => [])
  const missingDeg = new Int32Array(n)
  for (let u = 0; u < n; u++) {
    curMat.set(matPool.subarray(u * 25, u * 25 + 25))
    const row = adj[u]!
    for (let a = 0; a < 24; a++) {
      applyReflLeft(a, curMat, p, nxtMat)
      const v = seen.get(nxtMat, p)
      if (v >= 0) row.push(v)
      else missingDeg[u]!++
    }
  }

  const edgeU: number[] = []
  const edgeV: number[] = []
  const edgeSign: number[] = []
  const outEdges: number[][] = Array.from({ length: n }, () => [])
  const pairToEid = new Map<number, number>()
  for (let u = 0; u < n; u++) {
    for (const v of adj[u]!) {
      const eid = edgeU.length
      edgeU.push(u)
      edgeV.push(v)
      edgeSign.push(detEdgeSign32(BASE_SEED_LO, BASE_SEED_HI, u, v))
      outEdges[u]!.push(eid)
      pairToEid.set(u * n + v, eid)
    }
  }
  const mDir = edgeU.length
  const revEdge = new Int32Array(mDir)
  for (let e = 0; e < mDir; e++) revEdge[e] = pairToEid.get(edgeV[e]! * n + edgeU[e]!)!

  const coreSites: number[] = []
  for (let u = 0; u < n; u++) if (dist[u]! <= 2) coreSites.push(u)
  const coreEdges: number[] = []
  for (let e = 0; e < mDir; e++) if (dist[edgeU[e]!]! <= 1 && dist[edgeV[e]!]! <= 2) coreEdges.push(e)

  // Cleanly brackets both beta_u = 0.043536 (0.0435 vs 0.055) and beta_SG = 0.212107 (0.210 vs 0.220)
  const betas = [0.030, 0.040, 0.0435, 0.055, 0.100, 0.180, 0.210, 0.220, 0.240, 0.300, 0.450]
  const maxFerroIters = 400
  const linRealizations = smoke ? 4 : 6
  const linWarmup = 6
  const linWindow = smoke ? 12 : 16
  const nlIters = smoke ? 48 : 80
  const nlAvgTail = 8
  let hCur = new Float64Array(mDir)
  let hNxt = new Float64Array(mDir)
  const msgBuf = new Float64Array(mDir)
  const poolLen = coreEdges.length
  const clamp = (x: number): number => (x > 0.999999999 ? 0.999999999 : x < -0.999999999 ? -0.999999999 : x)
  const points: BpPhasePoint[] = []

  // Beta-independent multi-step geometric-mean (Lyapunov) linear variance growth factor Lambda_SG^(0)
  // (since h_{t+1} = tanh(beta) * B_J h_t scales variance by tanh^2(beta) at every step).
  let logRateSum = 0
  let logRateCnt = 0
  const sgnR = new Float64Array(mDir)
  for (let r = 0; r < linRealizations; r++) {
    mul64Set((r + 1) >>> 0, 0, GOLDEN64_LO, GOLDEN64_HI)
    const seedRLo = (BASE_SEED_LO ^ _m64Lo) >>> 0
    const seedRHi = (BASE_SEED_HI ^ _m64Hi) >>> 0
    for (let e = 0; e < mDir; e++) sgnR[e] = detEdgeSign32(seedRLo, seedRHi, edgeU[e]!, edgeV[e]!)
    mul64Set(r >>> 0, 0, MIX_MUL2_LO, MIX_MUL2_HI)
    const initLo = (BASE_SEED_LO ^ 0xa5a5 ^ _m64Lo) >>> 0
    const initHi = (BASE_SEED_HI ^ _m64Hi) >>> 0
    for (let e = 0; e < mDir; e++) hCur[e] = detEdgeSign32(initLo, initHi, e, edgeV[e]!) * 1e-4
    const sgnBaseLo = (BASE_SEED_LO ^ 0x55aa ^ ((r << 24) >>> 0)) >>> 0
    const sgnBaseHi = (BASE_SEED_HI ^ (r >>> 8)) >>> 0
    for (let it = 0; it < linWarmup + linWindow; it++) {
      let varBefore = 0
      for (const e of coreEdges) varBefore += hCur[e]! * hCur[e]!
      varBefore /= poolLen
      const stepHi = (BASE_SEED_HI ^ ((r << 16) >>> 0) ^ (it >>> 0)) >>> 0
      for (let u = 0; u < n; u++) {
        let total = 0
        const md = missingDeg[u]!
        const uLo = (BASE_SEED_LO ^ ((u << 16) >>> 0)) >>> 0
        const uHi = (stepHi ^ (u >>> 16)) >>> 0
        for (let k = 0; k < md; k++) {
          const pick = mix64Mod((uLo ^ k) >>> 0, uHi, poolLen)
          const sgn = detEdgeSign32(sgnBaseLo, sgnBaseHi, u * 31 + k, it + 7)
          total += sgn * hCur[coreEdges[pick]!]!
        }
        const oe = outEdges[u]!
        for (let k = 0; k < oe.length; k++) {
          const inE = revEdge[oe[k]!]!
          total += sgnR[inE]! * hCur[inE]!
        }
        for (let k = 0; k < oe.length; k++) {
          const outE = oe[k]!
          const inE = revEdge[outE]!
          hNxt[outE] = total - sgnR[inE]! * hCur[inE]!
        }
      }
      let varAfter = 0
      for (const e of coreEdges) varAfter += hNxt[e]! * hNxt[e]!
      varAfter /= poolLen
      if (varBefore > 1e-30 && varAfter > 1e-30) {
        if (it >= linWarmup) {
          logRateSum += Math.log(varAfter / varBefore)
          logRateCnt++
        }
        const norm = Math.sqrt(varAfter / 1e-8)
        if (norm > 1e-18) {
          for (let e = 0; e < mDir; e++) hNxt[e] = hNxt[e]! / norm
        }
      }
      const tmp = hCur; hCur = hNxt; hNxt = tmp
    }
  }
  const sgLyapBase = logRateCnt > 0 ? Math.exp(logRateSum / logRateCnt) : 0

  // 4. Nonlinear Spin-Glass undamped synchronous Mezard-Parisi cavity BP (damp = 1.0)
  // Batch all couplings through each (it, u, k) step so (pick, sgn) is hashed once across all 11 betas (11x faster, bit-for-bit identical).
  const nBetas = betas.length
  const tbs = new Float64Array(nBetas)
  const nlCur: Float64Array[] = []
  const nlNxt: Float64Array[] = []
  const nlMsg: Float64Array[] = []
  const nlCoreMsg: Float64Array[] = []
  const qEaAccArr = new Float64Array(nBetas)
  const varHAccArr = new Float64Array(nBetas)
  const nlInitLo = (BASE_SEED_LO ^ 0x3c3c) >>> 0
  const nlSgnLo = (BASE_SEED_LO ^ 0x7711) >>> 0
  const nlInit = new Float64Array(mDir)
  for (let e = 0; e < mDir; e++) nlInit[e] = detEdgeSign32(nlInitLo, BASE_SEED_HI, e, edgeV[e]!) * 0.35
  for (let b = 0; b < nBetas; b++) {
    tbs[b] = Math.tanh(betas[b]!)
    const c = new Float64Array(mDir)
    c.set(nlInit)
    nlCur.push(c)
    nlNxt.push(new Float64Array(mDir))
    nlMsg.push(new Float64Array(mDir))
    nlCoreMsg.push(new Float64Array(poolLen))
  }
  const totals = new Float64Array(nBetas)
  for (let it = 0; it < nlIters; it++) {
    for (let b = 0; b < nBetas; b++) {
      const tb = tbs[b]!
      const hc = nlCur[b]!
      const mb = nlMsg[b]!
      const cm = nlCoreMsg[b]!
      for (let e = 0; e < mDir; e++) mb[e] = Math.atanh(clamp(tb * edgeSign[e]! * Math.tanh(hc[e]!)))
      for (let pIdx = 0; pIdx < poolLen; pIdx++) cm[pIdx] = Math.atanh(clamp(tb * Math.tanh(hc[coreEdges[pIdx]!]!)))
    }
    const itHi = (BASE_SEED_HI ^ (it >>> 0)) >>> 0
    for (let u = 0; u < n; u++) {
      totals.fill(0)
      const md = missingDeg[u]!
      const uLo = (BASE_SEED_LO ^ ((u << 16) >>> 0)) >>> 0
      const uHi = (itHi ^ (u >>> 16)) >>> 0
      for (let k = 0; k < md; k++) {
        const pick = mix64Mod((uLo ^ k) >>> 0, uHi, poolLen)
        const sgn = detEdgeSign32(nlSgnLo, BASE_SEED_HI, u * 31 + k, it + 13)
        for (let b = 0; b < nBetas; b++) {
          totals[b] = totals[b]! + sgn * nlCoreMsg[b]![pick]!
        }
      }
      const oe = outEdges[u]!
      const oeLen = oe.length
      for (let b = 0; b < nBetas; b++) {
        let tot = totals[b]!
        const mb = nlMsg[b]!
        const hn = nlNxt[b]!
        for (let k = 0; k < oeLen; k++) tot += mb[revEdge[oe[k]!]!]!
        for (let k = 0; k < oeLen; k++) {
          const outE = oe[k]!
          hn[outE] = tot - mb[revEdge[outE]!]!
        }
      }
    }
    for (let b = 0; b < nBetas; b++) {
      const tmp = nlCur[b]!; nlCur[b] = nlNxt[b]!; nlNxt[b] = tmp
    }
    if (it + nlAvgTail >= nlIters) {
      for (let b = 0; b < nBetas; b++) {
        const tb = tbs[b]!
        const hc = nlCur[b]!
        let qEaIt = 0, varHIt = 0
        for (const u of coreSites) {
          let ht = 0
          for (const e of outEdges[u]!) {
            const inE = revEdge[e]!
            ht += Math.atanh(clamp(tb * edgeSign[inE]! * Math.tanh(hc[inE]!)))
          }
          const m = Math.tanh(ht)
          qEaIt += m * m
          varHIt += ht * ht
        }
        qEaAccArr[b] = qEaAccArr[b]! + qEaIt / coreSites.length
        varHAccArr[b] = varHAccArr[b]! + varHIt / coreSites.length
      }
    }
  }

  for (let bIdx = 0; bIdx < nBetas; bIdx++) {
    const beta = betas[bIdx]!
    const tb = tbs[bIdx]!

    // 1. Ferromagnetic wired BP on B_3(O^+(5, F_11)), iterated to 1e-10 convergence (<= 400 iters)
    hCur.fill(0.5)
    for (let it = 0; it < maxFerroIters; it++) {
      let sumCore = 0
      for (const e of coreEdges) sumCore += hCur[e]!
      const extMsg = Math.atanh(tb * Math.tanh(sumCore / coreEdges.length))
      for (let e = 0; e < mDir; e++) msgBuf[e] = Math.atanh(tb * Math.tanh(hCur[e]!))
      let maxDiff = 0
      for (let u = 0; u < n; u++) {
        let total = missingDeg[u]! * extMsg
        const oe = outEdges[u]!
        for (let k = 0; k < oe.length; k++) total += msgBuf[revEdge[oe[k]!]!]!
        for (let k = 0; k < oe.length; k++) {
          const e = oe[k]!
          const v = total - msgBuf[revEdge[e]!]!
          const d = Math.abs(v - hCur[e]!)
          if (d > maxDiff) maxDiff = d
          hNxt[e] = v
        }
      }
      const tmp = hCur; hCur = hNxt; hNxt = tmp
      if (maxDiff < 1e-10) break
    }
    let ferroWired = 0
    for (const u of coreSites) {
      let ht = 0
      for (const e of outEdges[u]!) ht += Math.atanh(tb * Math.tanh(hCur[revEdge[e]!]!))
      ferroWired += Math.tanh(ht)
    }
    ferroWired /= coreSites.length

    // 2. Ferromagnetic free BP on finite ball B_3(O^+(5, F_11)) (distinct from infinite-volume free-boundary magnetization)
    hCur.fill(0.05)
    for (let it = 0; it < maxFerroIters; it++) {
      for (let e = 0; e < mDir; e++) msgBuf[e] = Math.atanh(tb * Math.tanh(hCur[e]!))
      let maxDiff = 0
      for (let u = 0; u < n; u++) {
        let total = 0
        const oe = outEdges[u]!
        for (let k = 0; k < oe.length; k++) total += msgBuf[revEdge[oe[k]!]!]!
        for (let k = 0; k < oe.length; k++) {
          const e = oe[k]!
          const v = total - msgBuf[revEdge[e]!]!
          const d = Math.abs(v - hCur[e]!)
          if (d > maxDiff) maxDiff = d
          hNxt[e] = v
        }
      }
      const tmp = hCur; hCur = hNxt; hNxt = tmp
      if (maxDiff < 1e-10) break
    }
    let ferroFree = 0
    for (const u of coreSites) {
      let ht = 0
      for (const e of outEdges[u]!) ht += Math.atanh(tb * Math.tanh(hCur[revEdge[e]!]!))
      ferroFree += Math.abs(Math.tanh(ht))
    }
    ferroFree /= coreSites.length

    // 3. Linearized spin-glass variance growth rate Lambda_SG(beta) = Lambda_SG^(0) * tanh^2(beta)
    const growthRate = sgLyapBase * tb * tb
    const qEa = qEaAccArr[bIdx]! / nlAvgTail
    const varH = varHAccArr[bIdx]! / nlAvgTail

    const regime =
      beta < 0.043535
        ? 'unique_gibbs'
        : beta < 0.212107
          ? 'intermediate_nonunique_paramagnetic_free'
          : 'spin_glass_rsb_reconstruction_and_lro_window'
    points.push({
      beta,
      ferroWiredMCore: ferroWired,
      ferroFreeMCore: ferroFree,
      sgLinearGrowthRate: growthRate,
      sgQEaCore: qEa,
      sgBpVarHCore: varH,
      betheSgGrowthRate: 23.0 * tb * tb,
      regime,
    })
  }
  return {
    nSites: n,
    coreB2Sites: coreSites.length,
    ferroFreeScopeNote:
      'ferroFreeMCore is finite-ball B_3(O^+(5, F_11)) loopy BP with free boundary (distinct from infinite-volume free-boundary magnetization)',
    points,
  }
}

// =================================================================================================
// 7. FULL ENGINE ORCHESTRATOR & EXPORTED TYPES
// =================================================================================================

export interface FreeEnergyCvmPoint {
  readonly beta: number
  readonly fExact12: number
  readonly fBethe: number
  readonly fCvmC4: number
  readonly fCvmQ3?: number
  readonly errBethe: number
  readonly errCvmC4: number
  readonly errCvmQ3?: number
}

export interface FullLoopyOrder12Result {
  readonly mode: 'smoke' | 'full'
  readonly wallMs: number
  readonly part1Radius4Quotients: {
    readonly universalCoverCliques: readonly number[]
    readonly universalCoverShells: readonly number[]
    readonly universalCoverB3: number
    readonly universalCoverB4: number
    readonly volumeGrowthLambda: number
    readonly congruenceLadder: readonly CongruenceR4Entry[]
    readonly b4O5F23IndependentAudit: ExactB4CrossCheck
  }
  readonly part2Order12SeriesAndCvm: {
    readonly totalStarTopologiesMLe12: number
    readonly nonzero3434StarTopologies: number
    readonly simpleCyclesPerSite: readonly number[]
    readonly simpleCyclesThroughOrigin: readonly number[]
    readonly z2Validation: {
      readonly isingChi: readonly string[]
      readonly isingLnzScaled27720: readonly string[]
      readonly sgChi: readonly string[]
      readonly isingDlogPade: SeriesAnalysis
      readonly exactOnsagerVc: number
    }
    readonly betheT24Baseline: {
      readonly chi: readonly string[]
      readonly betaUIsing: number
      readonly betaFKFreePotts3: number
      readonly betaSg: number
    }
    readonly ising3434: {
      readonly chi: readonly string[]
      readonly invChi: readonly string[]
      readonly lnzScaled27720: readonly string[]
      readonly analysis: SeriesAnalysis
      readonly betaChiExtrapolated: number
    }
    readonly potts33434: {
      readonly chi: readonly string[]
      readonly invChi: readonly string[]
      readonly lnzScaled27720: readonly string[]
      readonly analysis: SeriesAnalysis
      readonly betaChiExtrapolated: number
    }
    readonly kikuchiCvm24Cell: {
      readonly isingBetaBethe: number
      readonly isingBetaCvmC4: number
      readonly isingBetaCvmQ3: number
      readonly potts3BetaBethe: number
      readonly potts3BetaCvmC4: number
      readonly isingFreeEnergyPoints: readonly FreeEnergyCvmPoint[]
      readonly potts3FreeEnergyPoints: readonly FreeEnergyCvmPoint[]
    }
  }
  readonly part3SpinGlassAndPhaseDiagram: {
    readonly sg3434: {
      readonly chiSgW: readonly string[]
      readonly invChiSgW: readonly string[]
      readonly analysis: SeriesAnalysis
      readonly betaSgExtrapolated: number
      readonly loopShiftOverBethe: number
    }
    readonly cavityBpO5F11B3: {
      readonly nSites: number
      readonly coreB2Sites: number
      readonly ferroFreeScopeNote: string
      readonly points: readonly BpPhasePoint[]
    }
    readonly phaseDiagramSummary: {
      readonly isingBetaULowerSaw4: number
      readonly isingBetaChiOrder12: number
      readonly isingBetaCvmQ3: number
      readonly isingBetaFkFreeUpperU4: number
      readonly isingBetaSgBethe: number
      readonly isingBetaSgOrder12: number
      readonly isingBetaFLroUpperPeierls: number
      readonly potts3BetaChiOrder12: number
      readonly potts3BetaCvmC4: number
      readonly potts3BetaFkFreeUpperU4: number
      readonly potts3BetaFLroUpperPeierls: number
      readonly tierCCaveat: string
    }
  }
}

function evalLnzSeries(lnzScaled: Poly, x: number): number {
  let sum = 0, px = 1
  for (let k = 0; k <= 12; k++) {
    if (lnzScaled[k] !== 0n) sum += (Number(lnzScaled[k]!) / Number(LCM12)) * px
    px *= x
  }
  return sum
}

export function runLoopy3434Order12SpinGlassAll(smoke = false): FullLoopyOrder12Result {
  const t0 = performance.now()
  const primes = [7, 11, 13, 17, 19, 23]
  const congruenceLadder = primes.map((p) => verifyCongruenceR4(p))
  const b4O5F23IndependentAudit = verifyB4BallO5F23Cycles()

  let lamVol = 18.288
  for (let i = 0; i < 30; i++) {
    const f = lamVol ** 3 - 21 * lamVol ** 2 + 51 * lamVol - 23
    const df = 3 * lamVol ** 2 - 42 * lamVol + 51
    lamVol -= f / df
  }

  const wf4 = buildWf4Perms()
  const stab0 = wf4.filter((p) => p[0] === 0)
  let pt: PathTables | null = buildPathTables()
  const stars = generateAllStars(ORD)
  const weights = computeAllStarWeights(stars)

  const z2IsingInvChi = polyZero()
  const z2IsingLnz = polyZero()
  const z2SgInvChi = polyZero()
  z2IsingInvChi[0] = 1n
  z2SgInvChi[0] = 1n
  for (let k = 1; k <= ORD; k++) {
    const base = k % 2 === 1 ? -4n : 4n
    z2IsingInvChi[k] = base
    z2SgInvChi[k] = base
  }
  for (let i = 0; i < stars.length; i++) {
    const emb = BigInt(countEmbeddingsZ2(stars[i]!))
    if (emb > 0n) {
      const w = weights[i]!
      for (let k = 0; k <= ORD; k++) {
        z2IsingInvChi[k] = z2IsingInvChi[k]! + emb * w.phiIsingInvChi[k]!
        z2IsingLnz[k] = z2IsingLnz[k]! + emb * w.phiIsingLnzScaled[k]!
        z2SgInvChi[k] = z2SgInvChi[k]! + emb * w.phiSgInvChi[k]!
      }
    }
  }
  const z2Chi = invertSeriesFromInvChi(z2IsingInvChi)
  const z2ChiSg = invertSeriesFromInvChi(z2SgInvChi)
  const z2Ana = analyzeSeries(z2Chi, 3.0, 0.9, 1.5)

  const hIsingInvChi = polyZero()
  const hIsingLnz = polyZero()
  const hP3InvChi = polyZero()
  const hP3Lnz = polyZero()
  const hSgInvChi = polyZero()
  hIsingInvChi[0] = 1n
  hP3InvChi[0] = 1n
  hSgInvChi[0] = 1n
  for (let k = 1; k <= ORD; k++) {
    const base = k % 2 === 1 ? -24n : 24n
    hIsingInvChi[k] = base
    hP3InvChi[k] = base
    hSgInvChi[k] = base
  }
  let nonzero3434 = 0
  const cycPerSite = new Array<number>(13).fill(0)
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i]!
    const emb = countEmbeddings3434(s, pt, stab0)
    if (emb > 0) {
      nonzero3434++
      if (s.n === s.m) cycPerSite[s.m] = emb
      const e = BigInt(emb)
      const w = weights[i]!
      for (let k = 0; k <= ORD; k++) {
        hIsingInvChi[k] = hIsingInvChi[k]! + e * w.phiIsingInvChi[k]!
        hIsingLnz[k] = hIsingLnz[k]! + e * w.phiIsingLnzScaled[k]!
        hP3InvChi[k] = hP3InvChi[k]! + e * w.phiPotts3InvChi[k]!
        hP3Lnz[k] = hP3Lnz[k]! + e * w.phiPotts3LnzScaled[k]!
        hSgInvChi[k] = hSgInvChi[k]! + e * w.phiSgInvChi[k]!
      }
    }
  }
  pt = null
  const hChiIsing = invertSeriesFromInvChi(hIsingInvChi)
  const hChiP3 = invertSeriesFromInvChi(hP3InvChi)
  const hChiSg = invertSeriesFromInvChi(hSgInvChi)

  const betheChi: bigint[] = [1n]
  let p23 = 1n
  for (let k = 1; k <= 12; k++) {
    betheChi.push(24n * p23)
    p23 *= 23n
  }

  const isingAna = analyzeSeries(hChiIsing, 23.0, 0.99, 1.01)
  const p3Ana = analyzeSeries(hChiP3, 23.0, 0.99, 1.01)
  const sgAna = analyzeSeries(hChiSg, 23.0, 0.99, 1.02)

  const betaChiIsing = Math.atanh(isingAna.xCritMedian)
  const betaChiP3 = Math.log((1 + 2 * p3Ana.xCritMedian) / (1 - p3Ana.xCritMedian))
  const betaSgLoopy = Math.atanh(Math.sqrt(sgAna.xCritMedian))
  const betaUBethe = Math.atanh(1 / 23)
  const betaP3Bethe = Math.log(25 / 22)
  const betaSgBethe = Math.atanh(1 / Math.sqrt(23))

  const solveZero = (lo0: number, hi0: number, f: (b: number) => number): number => {
    let lo = lo0, hi = hi0
    for (let it = 0; it < 70; it++) {
      const mid = 0.5 * (lo + hi)
      if (f(mid) > 0) lo = mid
      else hi = mid
    }
    return 0.5 * (lo + hi)
  }
  const isingBetaCvmC4 = solveZero(0.04, 0.05, (b) => cvmIsingSquare(b, 24, 24).invChi)
  const isingBetaCvmQ3 = solveZero(0.04, 0.05, (b) => cvmIsingCube(b, 24, 12, 24).invChi)
  const potts3BetaCvmC4 = solveZero(0.11, 0.14, (b) => cvmPotts3Square(b, 24, 24).invChi)

  const isingFreeEnergyPoints: FreeEnergyCvmPoint[] = [0.020, 0.030, 0.040, 0.0435].map((beta) => {
    const fExact12 = evalLnzSeries(hIsingLnz, Math.tanh(beta))
    const fCvmC4 = cvmIsingSquare(beta, 24, 24).reducedF
    const fCvmQ3 = cvmIsingCube(beta, 24, 12, 24).reducedF
    return {
      beta,
      fExact12,
      fBethe: 0,
      fCvmC4,
      fCvmQ3,
      errBethe: Math.abs(fExact12),
      errCvmC4: Math.abs(fCvmC4 - fExact12),
      errCvmQ3: Math.abs(fCvmQ3 - fExact12),
    }
  })

  const potts3FreeEnergyPoints: FreeEnergyCvmPoint[] = [0.050, 0.080, 0.110, 0.125].map((beta) => {
    const u = (Math.exp(beta) - 1) / (Math.exp(beta) + 2)
    const fExact12 = evalLnzSeries(hP3Lnz, u)
    const fCvmC4 = cvmPotts3Square(beta, 24, 24).reducedF
    return {
      beta,
      fExact12,
      fBethe: 0,
      fCvmC4,
      errBethe: Math.abs(fExact12),
      errCvmC4: Math.abs(fCvmC4 - fExact12),
    }
  })

  const cavityBpO5F11B3 = runCavityBpO5F11(smoke)

  const u4 = 237_833_635_627_383 / 20_779_385_000_000
  const hEU4 = 24 - u4
  const betaFkFreeUpperIsing = 0.5 * Math.log(1 + 2 / hEU4)
  const betaFkFreeUpperP3 = Math.log(1 + 3 / hEU4)
  const muCut = 23 * (23 / 22) ** 22
  const betaLroUpperIsing = 0.5 * Math.log(2 * muCut - 1)
  const betaLroUpperP3 = Math.log(3 * muCut - 2)

  return {
    mode: smoke ? 'smoke' : 'full',
    wallMs: performance.now() - t0,
    part1Radius4Quotients: {
      universalCoverCliques: [1, 24, 96, 96, 0],
      universalCoverShells: [1, 24, 456, 8376, 153192, 2800344],
      universalCoverB3: 8857,
      universalCoverB4: 162049,
      volumeGrowthLambda: lamVol,
      congruenceLadder,
      b4O5F23IndependentAudit,
    },
    part2Order12SeriesAndCvm: {
      totalStarTopologiesMLe12: stars.length,
      nonzero3434StarTopologies: nonzero3434,
      simpleCyclesPerSite: [cycPerSite[4]!, cycPerSite[6]!, cycPerSite[8]!, cycPerSite[10]!, cycPerSite[12]!],
      simpleCyclesThroughOrigin: [
        cycPerSite[4]! * 4,
        cycPerSite[6]! * 6,
        cycPerSite[8]! * 8,
        cycPerSite[10]! * 10,
        cycPerSite[12]! * 12,
      ],
      z2Validation: {
        isingChi: z2Chi.map(String),
        isingLnzScaled27720: z2IsingLnz.map(String),
        sgChi: z2ChiSg.map(String),
        isingDlogPade: z2Ana,
        exactOnsagerVc: Math.SQRT2 - 1,
      },
      betheT24Baseline: {
        chi: betheChi.map(String),
        betaUIsing: betaUBethe,
        betaFKFreePotts3: betaP3Bethe,
        betaSg: betaSgBethe,
      },
      ising3434: {
        chi: hChiIsing.map(String),
        invChi: hIsingInvChi.map(String),
        lnzScaled27720: hIsingLnz.map(String),
        analysis: isingAna,
        betaChiExtrapolated: betaChiIsing,
      },
      potts33434: {
        chi: hChiP3.map(String),
        invChi: hP3InvChi.map(String),
        lnzScaled27720: hP3Lnz.map(String),
        analysis: p3Ana,
        betaChiExtrapolated: betaChiP3,
      },
      kikuchiCvm24Cell: {
        isingBetaBethe: betaUBethe,
        isingBetaCvmC4,
        isingBetaCvmQ3,
        potts3BetaBethe: betaP3Bethe,
        potts3BetaCvmC4,
        isingFreeEnergyPoints,
        potts3FreeEnergyPoints,
      },
    },
    part3SpinGlassAndPhaseDiagram: {
      sg3434: {
        chiSgW: hChiSg.map(String),
        invChiSgW: hSgInvChi.map(String),
        analysis: sgAna,
        betaSgExtrapolated: betaSgLoopy,
        loopShiftOverBethe: betaSgLoopy - betaSgBethe,
      },
      cavityBpO5F11B3,
      phaseDiagramSummary: {
        isingBetaULowerSaw4: Math.atanh(500 / 11493),
        isingBetaChiOrder12: betaChiIsing,
        isingBetaCvmQ3,
        isingBetaFkFreeUpperU4: betaFkFreeUpperIsing,
        isingBetaSgBethe: betaSgBethe,
        isingBetaSgOrder12: betaSgLoopy,
        isingBetaFLroUpperPeierls: betaLroUpperIsing,
        potts3BetaChiOrder12: betaChiP3,
        potts3BetaCvmC4,
        potts3BetaFkFreeUpperU4: betaFkFreeUpperP3,
        potts3BetaFLroUpperPeierls: betaLroUpperP3,
        tierCCaveat:
          'Exact single-point analytic beta_f^LRO on infinite loopy {3,4,3,4} remains open inside the rigorous (beta_u, beta_Peierls] bracket',
      },
    },
  }
}

export { packWord, unpackWord }
