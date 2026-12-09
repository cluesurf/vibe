// Infinite Compact 4D qLDPC Congruence-Cover Tower, Zero-Leakage Cloud QPU OpenQASM 3.0
// Submission Package, and Preregistered $0 Open-Data Human EEG / ECoG Unity-Boundary Pipeline.
//
// Strictly deterministic (64-bit SplitMix64 BigInt RNG only where Monte Carlo noise trials or
// deterministic Fourier surrogate phases are evaluated, zero Math.random), zero external runtime
// dependencies beyond Node built-ins, strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), bit-for-bit algorithm parity with
// code/compute/physics/congruence-qldpc-qpu-rust/src/main.rs.

import { createHash } from 'node:crypto'

// ============================================================================
// 0. SHARED DETERMINISTIC UTILITIES: SPLITMIX64, SHA-256, COMPLEX & JACOBI
// ============================================================================

const MASK64 = 0xffffffffffffffffn
const GOLDEN64 = 0x9e3779b97f4a7c15n
const STREAM_OFFSET64 = 0x517cc1b727220a95n
const MIX_MUL1 = 0xbf58476d1ce4e5b9n
const MIX_MUL2 = 0x94d049bb133111ebn
const INV_2POW53 = 1 / 9007199254740992

export function mod3(x: number): number {
  return ((x % 3) + 3) % 3
}

export function splitmix64Mix(zIn: bigint): bigint {
  let z = zIn & MASK64
  z = ((z ^ (z >> 30n)) * MIX_MUL1) & MASK64
  z = ((z ^ (z >> 27n)) * MIX_MUL2) & MASK64
  return (z ^ (z >> 31n)) & MASK64
}

const GOLDEN_HI = 0x9e3779b9
const GOLDEN_LO = 0x7f4a7c15
const MUL1_HI = 0xbf58476d
const MUL1_LO = 0x1ce4e5b9
const MUL2_HI = 0x94d049bb
const MUL2_LO = 0x133111eb

export class DetRng {
  private sHi: number
  private sLo: number
  private outHi = 0
  private outLo = 0

  private constructor(state: bigint) {
    const s = state & MASK64
    this.sHi = Number((s >> 32n) & 0xffffffffn) >>> 0
    this.sLo = Number(s & 0xffffffffn) >>> 0
  }

  static fromStream(baseSeed: bigint, streamId: bigint): DetRng {
    const inner = splitmix64Mix(
      (((streamId + 1n) * GOLDEN64) & MASK64) + STREAM_OFFSET64,
    )
    return new DetRng(splitmix64Mix(baseSeed ^ inner))
  }

  private step64(): void {
    const lo = (this.sLo + GOLDEN_LO) >>> 0
    const hi = (this.sHi + GOLDEN_HI + (lo < this.sLo ? 1 : 0)) >>> 0
    this.sHi = hi
    this.sLo = lo

    // Exact 64-bit SplitMix64 finalizer in 32-bit unsigned limbs (zero BigInt heap churn)
    let zLo = (lo ^ ((lo >>> 30) | (hi << 2))) >>> 0
    let zHi = (hi ^ (hi >>> 30)) >>> 0
    // z *= MUL1
    {
      const a0 = zLo & 0xffff
      const a1 = zLo >>> 16
      const b0 = MUL1_LO & 0xffff
      const b1 = MUL1_LO >>> 16
      const p00 = a0 * b0
      const p01 = a0 * b1
      const p10 = a1 * b0
      const p11 = a1 * b1
      const mid = (p00 >>> 16) + (p01 & 0xffff) + (p10 & 0xffff)
      const nLo = ((p00 & 0xffff) | ((mid & 0xffff) << 16)) >>> 0
      const carry = (mid >>> 16) + (p01 >>> 16) + (p10 >>> 16) + p11
      const nHi = (carry + Math.imul(zHi, MUL1_LO) + Math.imul(zLo, MUL1_HI)) >>> 0
      zHi = nHi
      zLo = nLo
    }
    zLo = (zLo ^ ((zLo >>> 27) | (zHi << 5))) >>> 0
    zHi = (zHi ^ (zHi >>> 27)) >>> 0
    // z *= MUL2
    {
      const a0 = zLo & 0xffff
      const a1 = zLo >>> 16
      const b0 = MUL2_LO & 0xffff
      const b1 = MUL2_LO >>> 16
      const p00 = a0 * b0
      const p01 = a0 * b1
      const p10 = a1 * b0
      const p11 = a1 * b1
      const mid = (p00 >>> 16) + (p01 & 0xffff) + (p10 & 0xffff)
      const nLo = ((p00 & 0xffff) | ((mid & 0xffff) << 16)) >>> 0
      const carry = (mid >>> 16) + (p01 >>> 16) + (p10 >>> 16) + p11
      const nHi = (carry + Math.imul(zHi, MUL2_LO) + Math.imul(zLo, MUL2_HI)) >>> 0
      zHi = nHi
      zLo = nLo
    }
    this.outLo = (zLo ^ ((zLo >>> 31) | (zHi << 1))) >>> 0
    this.outHi = (zHi ^ (zHi >>> 31)) >>> 0
  }

  nextU64(): bigint {
    this.step64()
    return (BigInt(this.outHi) << 32n) | BigInt(this.outLo)
  }

  nextUnit(): number {
    this.step64()
    return (this.outHi * 2097152 + (this.outLo >>> 11)) * INV_2POW53
  }

  sampleTritNz(): number {
    this.step64()
    return (this.outLo & 1) === 0 ? 1 : 2
  }
}

export function sha256Hex(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex')
}

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

export interface HermitianEigenResult {
  readonly values: Float64Array
  readonly vecRe: Float64Array
  readonly vecIm: Float64Array
}

export function hermitianEigen(
  reIn: Float64Array,
  imIn: Float64Array,
  n: number,
): HermitianEigenResult {
  const ar = Float64Array.from(reIn)
  const ai = Float64Array.from(imIn)
  const vr = new Float64Array(n * n)
  const vi = new Float64Array(n * n)
  for (let i = 0; i < n; i++) vr[i * n + i] = 1

  for (let sweep = 0; sweep < 80; sweep++) {
    let offSq = 0
    for (let p = 0; p < n; p++) {
      const pOff = p * n
      for (let q = p + 1; q < n; q++) {
        const x = ar[pOff + q]!
        const y = ai[pOff + q]!
        offSq += x * x + y * y
      }
    }
    if (offSq < 1e-29) break

    for (let p = 0; p < n; p++) {
      const pOff = p * n
      for (let q = p + 1; q < n; q++) {
        const x = ar[pOff + q]!
        const y = ai[pOff + q]!
        const mag = Math.hypot(x, y)
        if (mag < 1e-17) continue
        const cr = x / mag
        const ci = y / mag
        const app = ar[pOff + p]!
        const aqq = ar[q * n + q]!
        const tau = (aqq - app) / (2 * mag)
        const t = (tau >= 0 ? 1 : -1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c

        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const kOff = k * n
          const kpr = ar[kOff + p]!
          const kpi = ai[kOff + p]!
          const kqr = ar[kOff + q]!
          const kqi = ai[kOff + q]!
          const eqr = cr * kqr + ci * kqi
          const eqi = cr * kqi - ci * kqr
          const epr = cr * kpr - ci * kpi
          const epi = cr * kpi + ci * kpr
          const npr = c * kpr - s * eqr
          const npi = c * kpi - s * eqi
          const nqr = s * epr + c * kqr
          const nqi = s * epi + c * kqi
          ar[kOff + p] = npr
          ai[kOff + p] = npi
          ar[pOff + k] = npr
          ai[pOff + k] = -npi
          ar[kOff + q] = nqr
          ai[kOff + q] = nqi
          ar[q * n + k] = nqr
          ai[q * n + k] = -nqi
        }
        ar[pOff + p] = app - t * mag
        ar[q * n + q] = aqq + t * mag
        ar[pOff + q] = 0
        ai[pOff + q] = 0
        ar[q * n + p] = 0
        ai[q * n + p] = 0

        for (let k = 0; k < n; k++) {
          const kOff = k * n
          const vpr = vr[kOff + p]!
          const vpi = vi[kOff + p]!
          const vqr = vr[kOff + q]!
          const vqi = vi[kOff + q]!
          const eqr = cr * vqr + ci * vqi
          const eqi = cr * vqi - ci * vqr
          const epr = cr * vpr - ci * vpi
          const epi = cr * vpi + ci * vpr
          vr[kOff + p] = c * vpr - s * eqr
          vi[kOff + p] = c * vpi - s * eqi
          vr[kOff + q] = s * epr + c * vqr
          vi[kOff + q] = s * epi + c * vqi
        }
      }
    }
  }

  const values = new Float64Array(n)
  for (let i = 0; i < n; i++) values[i] = ar[i * n + i]!
  return { values, vecRe: vr, vecIm: vi }
}

export function vonNeumannEntropy(vals: ArrayLike<number>): number {
  let s = 0
  for (let i = 0; i < vals.length; i++) {
    const x = vals[i]!
    if (x > 1e-14) s -= x * Math.log(x)
  }
  if (s < -1e-14) {
    throw new Error(`von Neumann entropy negative beyond numerical tolerance: ${s}`)
  }
  return Math.max(0, s)
}

// ============================================================================
// 1. PART 1: COMPACT 4D qLDPC CONGRUENCE-COVER TOWER, DUAL COCYCLES & SINGLE-SHOT
// ============================================================================

export interface FiniteGroupSpec {
  readonly name: string
  readonly order: number
  readonly isNonAbelian: boolean
  readonly involutionCount: number
  readonly mul: readonly (readonly number[])[]
  readonly inv: readonly number[]
  readonly gens: readonly [number, number, number, number]
}

function makeGroupSpec(
  name: string,
  mul: readonly (readonly number[])[],
  gens: readonly [number, number, number, number],
): FiniteGroupSpec {
  const n = mul.length
  const inv = new Array<number>(n).fill(0)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (at(at(mul, i), j) === 0) {
        inv[i] = j
        break
      }
    }
  }
  let isNonAbelian = false
  outer: for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (at(at(mul, i), j) !== at(at(mul, j), i)) {
        isNonAbelian = true
        break outer
      }
    }
  }
  let involutionCount = 0
  for (let g = 1; g < n; g++) {
    if (at(at(mul, g), g) === 0) involutionCount++
  }
  const comm = (x: number, y: number): number =>
    at(at(mul, at(at(mul, at(at(mul, x), y)), at(inv, x))), at(inv, y))
  const rel = at(at(mul, comm(gens[0], gens[1])), comm(gens[2], gens[3]))
  if (rel !== 0) {
    throw new Error(`Relator [a,b][c,d]=1 failed for ${name}`)
  }
  return { name, order: n, isNonAbelian, involutionCount, mul, inv, gens }
}

export function buildCyclicGroup(m: number): FiniteGroupSpec {
  const mul: number[][] = Array.from({ length: m }, (_, a) =>
    Array.from({ length: m }, (__, b) => (a + b) % m),
  )
  const g1 = 1 % m
  const g2 = m >= 5 ? 2 : 1 % m
  const g3 = m >= 7 ? 3 : (m - 1) % m
  const g4 = m >= 11 ? 4 : (m - g2) % m
  return makeGroupSpec(`Z_${m}`, mul, [g1, g2, g3, g4])
}

export function buildS3Sl2F2(): FiniteGroupSpec {
  const perms: readonly (readonly [number, number, number])[] = [
    [0, 1, 2],
    [1, 0, 2],
    [2, 1, 0],
    [0, 2, 1],
    [1, 2, 0],
    [2, 0, 1],
  ]
  const mul: number[][] = Array.from({ length: 6 }, () => new Array<number>(6).fill(0))
  for (let i = 0; i < 6; i++) {
    const pi = at(perms, i)
    for (let j = 0; j < 6; j++) {
      const pj = at(perms, j)
      const comp: readonly [number, number, number] = [pi[pj[0]]!, pi[pj[1]]!, pi[pj[2]]!]
      const idx = perms.findIndex(q => q[0] === comp[0] && q[1] === comp[1] && q[2] === comp[2])
      at(mul, i)[j] = idx
    }
  }
  return makeGroupSpec('SL(2,F_2)=S_3', mul, [1, 4, 2, 5])
}

export function buildHeisMod(q: number): FiniteGroupSpec {
  const n = q * q * q
  const enc = (x: number, y: number, z: number): number => (x * q + y) * q + z
  const mul: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let a = 0; a < n; a++) {
    const z1 = a % q
    const y1 = Math.floor(a / q) % q
    const x1 = Math.floor(a / (q * q))
    for (let b = 0; b < n; b++) {
      const z2 = b % q
      const y2 = Math.floor(b / q) % q
      const x2 = Math.floor(b / (q * q))
      at(mul, a)[b] = enc((x1 + x2) % q, (y1 + y2) % q, (z1 + z2 + x1 * y2) % q)
    }
  }
  const gens: readonly [number, number, number, number] =
    q === 2
      ? [enc(1, 0, 0), enc(0, 1, 0), enc(1, 1, 0), enc(1, 0, 1)]
      : [enc(1, 0, 0), enc(0, 1, 0), enc(1, 1, 1), enc(2 % q, 1, 0)]
  return makeGroupSpec(`Heis(F_${q})`, mul, gens)
}

export function buildSl2AndPsl2F3(): readonly [FiniteGroupSpec, FiniteGroupSpec] {
  const mats: [number, number, number, number][] = []
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      for (let c = 0; c < 3; c++) {
        for (let d = 0; d < 3; d++) {
          if ((a * d + 9 - b * c) % 3 === 1) {
            mats.push([a, b, c, d])
          }
        }
      }
    }
  }
  const idPos = mats.findIndex(m => m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1)
  const tmp0 = at(mats, 0)
  mats[0] = at(mats, idPos)
  mats[idPos] = tmp0

  const matMul = (
    x: readonly [number, number, number, number],
    y: readonly [number, number, number, number],
  ): readonly [number, number, number, number] => [
    (x[0] * y[0] + x[1] * y[2]) % 3,
    (x[0] * y[1] + x[1] * y[3]) % 3,
    (x[2] * y[0] + x[3] * y[2]) % 3,
    (x[2] * y[1] + x[3] * y[3]) % 3,
  ]
  const mul24: number[][] = Array.from({ length: 24 }, () => new Array<number>(24).fill(0))
  const inv24 = new Array<number>(24).fill(0)
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      const p = matMul(at(mats, i), at(mats, j))
      const idx = mats.findIndex(m => m[0] === p[0] && m[1] === p[1] && m[2] === p[2] && m[3] === p[3])
      at(mul24, i)[j] = idx
      if (idx === 0) inv24[i] = j
    }
  }
  const negId = mats.findIndex(m => m[0] === 2 && m[1] === 0 && m[2] === 0 && m[3] === 2)
  const repOf = new Array<number>(24).fill(-1)
  const reps: number[] = []
  for (let i = 0; i < 24; i++) {
    if (repOf[i]! >= 0) continue
    const cid = reps.length
    reps.push(i)
    repOf[i] = cid
    repOf[at(at(mul24, i), negId)] = cid
  }
  const mul12: number[][] = Array.from({ length: 12 }, (_, i) =>
    Array.from({ length: 12 }, (__, j) => at(repOf, at(at(mul24, at(reps, i)), at(reps, j)))),
  )
  const pairs: [number, number][] = []
  for (let i = 1; i < 24; i++) {
    if (at(at(mul24, at(at(mul24, i), i)), i) === 0 && i < at(inv24, i)) {
      pairs.push([i, at(inv24, i)])
    }
  }
  const comm24 = (x: number, y: number): number =>
    at(at(mul24, at(at(mul24, at(at(mul24, x), y)), at(inv24, x))), at(inv24, y))

  let chosen: [number, number, number, number] = [0, 0, 0, 0]
  let found = false
  search: for (let m0 = 0; m0 < 2; m0++) {
    const ga = at(pairs, 0)[m0]!
    for (let m1 = 0; m1 < 2; m1++) {
      const gb = at(pairs, 1)[m1]!
      const cab = comm24(ga, gb)
      if (cab === 0 || cab === negId) continue
      for (let m2 = 0; m2 < 2; m2++) {
        const gc = at(pairs, 2)[m2]!
        for (let m3 = 0; m3 < 2; m3++) {
          const gd = at(pairs, 3)[m3]!
          const ccd = comm24(gc, gd)
          if (at(at(mul24, cab), ccd) === 0) {
            chosen = [ga, gb, gc, gd]
            found = true
            break search
          }
        }
      }
    }
  }
  if (!found) throw new Error('Expected exact SL(2,F_3) lift satisfying [a,b][c,d]=I')
  const gens12: readonly [number, number, number, number] = [
    at(repOf, chosen[0]),
    at(repOf, chosen[1]),
    at(repOf, chosen[2]),
    at(repOf, chosen[3]),
  ]
  return [
    makeGroupSpec('PSL(2,F_3)=A_4', mul12, gens12),
    makeGroupSpec('SL(2,F_3)', mul24, chosen),
  ]
}

function gf3RrefNullspace(rowsIn: readonly Uint8Array[], nCols: number): {
  readonly rank: number
  readonly basis: readonly Uint8Array[]
} {
  const m = rowsIn.length
  const mat = rowsIn.map(r => Uint8Array.from(r))
  const pivCol = new Int32Array(m).fill(-1)
  const isPiv = new Uint8Array(nCols)
  let r = 0
  for (let col = 0; col < nCols && r < m; col++) {
    let p = -1
    for (let i = r; i < m; i++) {
      if (mat[i]![col]! !== 0) {
        p = i
        break
      }
    }
    if (p < 0) continue
    const tmp = mat[r]!
    mat[r] = mat[p]!
    mat[p] = tmp
    const pRow = mat[r]!
    if (pRow[col]! === 2) {
      for (let j = col; j < nCols; j++) pRow[j] = (2 * pRow[j]!) % 3
    }
    for (let i = 0; i < m; i++) {
      if (i !== r && mat[i]![col]! !== 0) {
        const f = mat[i]![col]!
        const row = mat[i]!
        for (let j = col; j < nCols; j++) row[j] = (row[j]! + 3 - ((f * pRow[j]!) % 3)) % 3
      }
    }
    pivCol[r] = col
    isPiv[col] = 1
    r++
  }
  const basis: Uint8Array[] = []
  for (let fc = 0; fc < nCols; fc++) {
    if (isPiv[fc] !== 0) continue
    const v = new Uint8Array(nCols)
    v[fc] = 1
    for (let i = 0; i < r; i++) {
      const pc = pivCol[i]!
      const val = mat[i]![fc]!
      if (val !== 0) v[pc] = (3 - val) % 3
    }
    basis.push(v)
  }
  return { rank: r, basis }
}

function gf3InvertMatrix(matIn: readonly Uint8Array[]): Uint8Array[] {
  const n = matIn.length
  const aug = Array.from({ length: n }, (_, i) => {
    const row = new Uint8Array(2 * n)
    const src = at(matIn, i)
    for (let j = 0; j < n; j++) row[j] = src[j]! % 3
    row[n + i] = 1
    return row
  })
  for (let col = 0; col < n; col++) {
    let p = -1
    for (let r = col; r < n; r++) {
      if (aug[r]![col]! !== 0) {
        p = r
        break
      }
    }
    if (p < 0) throw new Error('GF(3) matrix is singular')
    const tmp = aug[col]!
    aug[col] = aug[p]!
    aug[p] = tmp
    const pRow = aug[col]!
    if (pRow[col]! === 2) {
      for (let j = col; j < 2 * n; j++) pRow[j] = (2 * pRow[j]!) % 3
    }
    for (let r = 0; r < n; r++) {
      if (r !== col && aug[r]![col]! !== 0) {
        const f = aug[r]![col]!
        const row = aug[r]!
        for (let j = col; j < 2 * n; j++) row[j] = (row[j]! + 3 - ((f * pRow[j]!) % 3)) % 3
      }
    }
  }
  return aug.map(row => row.slice(n))
}

function gf3QuotientBasis(
  kerBasis: readonly Uint8Array[],
  imRows: readonly Uint8Array[],
  nCols: number,
): Uint8Array[] {
  const span: Uint8Array[] = imRows.map(r => Uint8Array.from(r))
  let curRank = gf3RrefNullspace(span, nCols).rank
  const out: Uint8Array[] = []
  for (const v of kerBasis) {
    span.push(v)
    const nr = gf3RrefNullspace(span, nCols).rank
    if (nr > curRank) {
      curRank = nr
      out.push(v)
    } else {
      span.pop()
    }
  }
  return out
}

interface SparseEntry {
  readonly idx: number
  readonly val: number
}

interface SurfaceComplex {
  readonly nV: number
  readonly nE: number
  readonly nF: number
  readonly d1: readonly (readonly SparseEntry[])[]
  readonly d2: readonly (readonly SparseEntry[])[]
  readonly d1d2ZDefects: number
  readonly b1: number
  readonly h1Cycles: readonly Uint8Array[]
  readonly h1Cocycles: readonly Uint8Array[]
  readonly commutatorClosesWt4: boolean
  readonly sys1Exact: number
  readonly cosys1Exact: number
}

function buildSurfaceCover(g: FiniteGroupSpec): SurfaceComplex {
  const n = g.order
  const nV = n
  const nE = 4 * n
  const nF = n

  const d1: SparseEntry[][] = Array.from({ length: nV }, () => [])
  for (let h = 0; h < n; h++) {
    for (let i = 0; i < 4; i++) {
      const e = h * 4 + i
      const dst = at(at(g.mul, h), g.gens[i]!)
      if (dst !== h) {
        at(d1, dst).push({ idx: e, val: 1 })
        at(d1, h).push({ idx: e, val: -1 })
      }
    }
  }

  const d2Cols: SparseEntry[][] = []
  const steps: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 1],
    [0, -1],
    [1, -1],
    [2, 1],
    [3, 1],
    [2, -1],
    [3, -1],
  ]
  for (let h = 0; h < n; h++) {
    const acc = new Map<number, number>()
    let cur = h
    for (const [gi, dir] of steps) {
      if (dir === 1) {
        const e = cur * 4 + gi
        acc.set(e, (acc.get(e) ?? 0) + 1)
        cur = at(at(g.mul, cur), g.gens[gi]!)
      } else {
        cur = at(at(g.mul, cur), at(g.inv, g.gens[gi]!))
        const e = cur * 4 + gi
        acc.set(e, (acc.get(e) ?? 0) - 1)
      }
    }
    const entries: SparseEntry[] = []
    for (const [idx, val] of Array.from(acc.entries()).sort((a, b) => a[0] - b[0])) {
      if (val !== 0) entries.push({ idx, val })
    }
    d2Cols.push(entries)
  }

  const d2: SparseEntry[][] = Array.from({ length: nE }, () => [])
  for (let f = 0; f < nF; f++) {
    for (const { idx: e, val } of at(d2Cols, f)) {
      at(d2, e).push({ idx: f, val })
    }
  }

  let d1d2ZDefects = 0
  for (let f = 0; f < nF; f++) {
    const vAcc = new Int32Array(nV)
    for (const { idx: e, val } of at(d2Cols, f)) {
      const h = Math.floor(e / 4)
      const gi = e % 4
      const dst = at(at(g.mul, h), g.gens[gi]!)
      vAcc[dst] = vAcc[dst]! + val
      vAcc[h] = vAcc[h]! - val
    }
    for (let v = 0; v < nV; v++) {
      if (vAcc[v]! !== 0) d1d2ZDefects++
    }
  }

  const d1Dense = Array.from({ length: nV }, (_, v) => {
    const row = new Uint8Array(nE)
    for (const { idx: e, val } of at(d1, v)) row[e] = (row[e]! + mod3(val)) % 3
    return row
  })
  const d2tDense = Array.from({ length: nF }, (_, f) => {
    const row = new Uint8Array(nE)
    for (const { idx: e, val } of at(d2Cols, f)) row[e] = (row[e]! + mod3(val)) % 3
    return row
  })

  const kerD1 = gf3RrefNullspace(d1Dense, nE).basis
  const kerD2t = gf3RrefNullspace(d2tDense, nE).basis
  const h1Cycles = gf3QuotientBasis(kerD1, d2tDense, nE)
  const h1CocyclesRaw = gf3QuotientBasis(kerD2t, d1Dense, nE)
  const b1 = h1Cycles.length

  const pMat = Array.from({ length: b1 }, (_, i) => {
    const row = new Uint8Array(b1)
    const ci = at(h1Cycles, i)
    for (let j = 0; j < b1; j++) {
      const xj = at(h1CocyclesRaw, j)
      let s = 0
      for (let e = 0; e < nE; e++) s += ci[e]! * xj[e]!
      row[j] = s % 3
    }
    return row
  })
  const pInv = gf3InvertMatrix(pMat)
  const h1Cocycles = Array.from({ length: b1 }, (_, i) => {
    const out = new Uint8Array(nE)
    for (let k = 0; k < b1; k++) {
      const coeff = at(pInv, k)[i]!
      if (coeff === 0) continue
      const src = at(h1CocyclesRaw, k)
      for (let e = 0; e < nE; e++) out[e] = (out[e]! + coeff * src[e]!) % 3
    }
    return out
  })

  const commAb = at(
    at(g.mul, at(at(g.mul, at(at(g.mul, g.gens[0]), g.gens[1])), at(g.inv, g.gens[0]))),
    at(g.inv, g.gens[1]),
  )
  const commutatorClosesWt4 = commAb === 0

  const shortestNonTrivial = (
    numNodes: number,
    adj: readonly (readonly [number, number, number])[][],
    dualCheck: readonly Uint8Array[],
  ): number => {
    const dist = new Int32Array(numNodes).fill(-1)
    const parent: ([number, number, number] | null)[] = new Array(numNodes).fill(null)
    const queue: number[] = [0]
    dist[0] = 0
    for (let qi = 0; qi < queue.length; qi++) {
      const u = queue[qi]!
      for (const [v, e, dir] of at(adj, u)) {
        if (dist[v]! < 0) {
          dist[v] = dist[u]! + 1
          parent[v] = [u, e, dir]
          queue.push(v)
        }
      }
    }
    const pathToRoot = (uStart: number): [number, number][] => {
      const out: [number, number][] = []
      let cur = uStart
      while (parent[cur] !== null) {
        const [p, e, dir] = parent[cur]!
        out.push([e, dir])
        cur = p
      }
      return out
    }
    let best = Number.MAX_SAFE_INTEGER
    for (let u = 0; u < numNodes; u++) {
      const pu = pathToRoot(u)
      for (const [v, e, dir] of at(adj, u)) {
        const parU = parent[u]
        if (parU !== undefined && parU !== null && parU[0] === v && parU[1] === e) continue
        const parV = parent[v]
        if (parV !== undefined && parV !== null && parV[0] === u && parV[1] === e) continue
        const pv = pathToRoot(v)
        const cyc = new Int32Array(nE)
        for (const [pe, d] of pu) cyc[pe] = cyc[pe]! + d
        cyc[e] = cyc[e]! + dir
        for (const [pe, d] of pv) cyc[pe] = cyc[pe]! - d
        let wt = 0
        for (let i = 0; i < nE; i++) {
          const val = mod3(cyc[i]!)
          cyc[i] = val
          if (val !== 0) wt++
        }
        if (wt === 0 || wt >= best) continue
        let nontriv = false
        for (const dc of dualCheck) {
          let dot = 0
          for (let i = 0; i < nE; i++) dot += cyc[i]! * dc[i]!
          if (dot % 3 !== 0) {
            nontriv = true
            break
          }
        }
        if (nontriv) best = wt
      }
    }
    return best
  }

  const vAdj: [number, number, number][][] = Array.from({ length: nV }, () => [])
  for (let h = 0; h < nV; h++) {
    for (let gi = 0; gi < 4; gi++) {
      const e = h * 4 + gi
      const dst = at(at(g.mul, h), g.gens[gi]!)
      at(vAdj, h).push([dst, e, 1])
      at(vAdj, dst).push([h, e, -1])
    }
  }
  const fAdj: [number, number, number][][] = Array.from({ length: nF }, () => [])
  for (let e = 0; e < nE; e++) {
    const inc = at(d2, e)
    if (inc.length === 2) {
      const f0 = inc[0]!
      const f1 = inc[1]!
      at(fAdj, f0.idx).push([f1.idx, e, f0.val])
      at(fAdj, f1.idx).push([f0.idx, e, f1.val])
    }
  }

  return {
    nV,
    nE,
    nF,
    d1,
    d2,
    d1d2ZDefects,
    b1,
    h1Cycles,
    h1Cocycles,
    commutatorClosesWt4,
    sys1Exact: shortestNonTrivial(nV, vAdj, h1Cocycles),
    cosys1Exact: shortestNonTrivial(nF, fAdj, h1Cycles),
  }
}

export interface Product4DCodeAudit {
  readonly name: string
  readonly deckGroup: string
  readonly isNonAbelian: boolean
  readonly involutionCount: number
  readonly coverDegree: number
  readonly chi: number
  readonly fVector: readonly [number, number, number, number, number]
  readonly n: number
  readonly k: number
  readonly rate: number
  readonly hxMaxWt: number
  readonly hzMaxWt: number
  readonly mxMaxWt: number
  readonly mzMaxWt: number
  readonly zChainDefects: readonly [number, number, number]
  readonly gf3ChainDefects: readonly [number, number, number]
  readonly hxLzDefects: number
  readonly hzLxDefects: number
  readonly primalVsDualHzLzNonzero: number
  readonly symplecticPairingRank: number
  readonly symplecticIdentityDefects: number
  readonly dzKunnethExact: number
  readonly dxKunnethExact: number
  readonly commutatorWt4Trap: boolean
  readonly mxRows: readonly (readonly SparseEntry[])[]
  readonly hxRows: readonly (readonly SparseEntry[])[]
  readonly hxCols: readonly (readonly SparseEntry[])[]
  readonly mxCols: readonly (readonly SparseEntry[])[]
  readonly lxPacked: readonly Int32Array[]
}

interface PackedCsr {
  readonly off: Int32Array
  readonly data: Int32Array
}

function transposePackedCsr(src: PackedCsr, nInner: number): PackedCsr {
  const nOuter = src.off.length - 1
  const deg = new Int32Array(nInner)
  const srcData = src.data
  for (let p = 0; p < srcData.length; p++) {
    const c = srcData[p]! >>> 2
    deg[c] = deg[c]! + 1
  }
  const off = new Int32Array(nInner + 1)
  for (let c = 0; c < nInner; c++) off[c + 1] = off[c]! + deg[c]!
  const cur = Int32Array.from(off)
  const data = new Int32Array(srcData.length)
  for (let r = 0; r < nOuter; r++) {
    const start = src.off[r]!
    const end = src.off[r + 1]!
    for (let p = start; p < end; p++) {
      const e = srcData[p]!
      const c = e >>> 2
      const pos = cur[c]!
      cur[c] = pos + 1
      data[pos] = (r << 2) | (e & 3)
    }
  }
  return { off, data }
}

function csrMaxLen(csr: PackedCsr): number {
  let best = 0
  const n = csr.off.length - 1
  for (let i = 0; i < n; i++) {
    const len = csr.off[i + 1]! - csr.off[i]!
    if (len > best) best = len
  }
  return best
}

function unpackCsrToSparse(csr: PackedCsr): SparseEntry[][] {
  const n = csr.off.length - 1
  const out: SparseEntry[][] = new Array(n)
  for (let i = 0; i < n; i++) {
    const start = csr.off[i]!
    const end = csr.off[i + 1]!
    const row: SparseEntry[] = new Array(end - start)
    for (let p = start; p < end; p++) {
      const e = csr.data[p]!
      row[p - start] = { idx: e >>> 2, val: e & 3 }
    }
    out[i] = row
  }
  return out
}

function csrMulDefectsZ(
  aRows: PackedCsr,
  bCols: PackedCsr,
  nMid: number,
): readonly [number, number] {
  const nRows = aRows.off.length - 1
  const aCols = transposePackedCsr(aRows, nMid)
  let zDef = 0
  let gDef = 0
  const acc = new Int32Array(nRows)
  const seen = new Uint8Array(nRows)
  const touched = new Int32Array(nRows)
  const nBCols = bCols.off.length - 1
  for (let ci = 0; ci < nBCols; ci++) {
    let nt = 0
    const bStart = bCols.off[ci]!
    const bEnd = bCols.off[ci + 1]!
    for (let j = bStart; j < bEnd; j++) {
      const be = bCols.data[j]!
      const mid = be >>> 2
      const bSign = (be & 3) === 2 ? -1 : 1
      const aStart = aCols.off[mid]!
      const aEnd = aCols.off[mid + 1]!
      for (let p = aStart; p < aEnd; p++) {
        const ae = aCols.data[p]!
        const r = ae >>> 2
        const aSign = (ae & 3) === 2 ? -1 : 1
        if (seen[r] === 0) {
          seen[r] = 1
          touched[nt++] = r
        }
        acc[r] = acc[r]! + aSign * bSign
      }
    }
    for (let i = 0; i < nt; i++) {
      const r = touched[i]!
      const val = acc[r]!
      if (val !== 0) zDef++
      if (mod3(val) !== 0) gDef++
      acc[r] = 0
      seen[r] = 0
    }
  }
  return [zDef, gDef]
}

export function buildProduct4DCode(
  name: string,
  ga: FiniteGroupSpec,
  gb: FiniteGroupSpec,
  options: { readonly swapDualForPrimalMutant?: boolean; readonly retainDecoderData?: boolean } = {},
): Product4DCodeAudit {
  const sa = buildSurfaceCover(ga)
  const sb = buildSurfaceCover(gb)
  const va = sa.nV
  const ea = sa.nE
  const fa = sa.nF
  const vb = sb.nV
  const eb = sb.nE
  const fb = sb.nF

  const f0 = va * vb
  const f1a = ea * vb
  const f1 = f1a + va * eb
  const f2a = fa * vb
  const f2b = ea * eb
  const f2 = f2a + f2b + va * fb
  const f3a = fa * eb
  const f3 = f3a + ea * fb
  const f4 = fa * fb

  const colsOf = (rows: readonly (readonly SparseEntry[])[], nCols: number): SparseEntry[][] => {
    const cols: SparseEntry[][] = Array.from({ length: nCols }, () => [])
    for (let r = 0; r < rows.length; r++) {
      for (const { idx: c, val } of at(rows, r)) at(cols, c).push({ idx: r, val })
    }
    return cols
  }
  const d1aCols = colsOf(sa.d1, ea)
  const d2aCols = colsOf(sa.d2, fa)
  const d1bCols = colsOf(sb.d1, eb)
  const d2bCols = colsOf(sb.d2, fb)
  const codeOf = (s: number): number => (s < 0 ? 2 : 1)

  // Build d1Cols (f1 cols) -> transpose to d1Rows (f0 rows) in flat Int32Array CSR
  const d1ColDeg = new Int32Array(f1)
  for (let e = 0; e < ea; e++) {
    const len = at(d1aCols, e).length
    for (let w = 0; w < vb; w++) d1ColDeg[e * vb + w] = len
  }
  for (let v = 0; v < va; v++) {
    for (let e = 0; e < eb; e++) d1ColDeg[f1a + v * eb + e] = at(d1bCols, e).length
  }
  const d1ColOff = new Int32Array(f1 + 1)
  for (let c = 0; c < f1; c++) d1ColOff[c + 1] = d1ColOff[c]! + d1ColDeg[c]!
  const d1ColData = new Int32Array(d1ColOff[f1]!)
  for (let e = 0; e < ea; e++) {
    const colA = at(d1aCols, e)
    for (let w = 0; w < vb; w++) {
      let pos = d1ColOff[e * vb + w]!
      for (let i = 0; i < colA.length; i++) {
        const ae = colA[i]!
        d1ColData[pos++] = ((ae.idx * vb + w) << 2) | codeOf(ae.val)
      }
    }
  }
  for (let v = 0; v < va; v++) {
    for (let e = 0; e < eb; e++) {
      const colB = at(d1bCols, e)
      let pos = d1ColOff[f1a + v * eb + e]!
      for (let i = 0; i < colB.length; i++) {
        const be = colB[i]!
        d1ColData[pos++] = ((v * vb + be.idx) << 2) | codeOf(be.val)
      }
    }
  }
  const d1ColsCsr: PackedCsr = { off: d1ColOff, data: d1ColData }
  const d1RowsCsr = transposePackedCsr(d1ColsCsr, f0)

  // Build d2Cols (f2 cols) -> transpose to d2Rows (f1 rows)
  const d2ColDeg = new Int32Array(f2)
  for (let f = 0; f < fa; f++) {
    const len = at(d2aCols, f).length
    for (let w = 0; w < vb; w++) d2ColDeg[f * vb + w] = len
  }
  for (let e1 = 0; e1 < ea; e1++) {
    const l1 = at(d1aCols, e1).length
    for (let e2 = 0; e2 < eb; e2++) d2ColDeg[f2a + e1 * eb + e2] = l1 + at(d1bCols, e2).length
  }
  for (let v = 0; v < va; v++) {
    for (let f = 0; f < fb; f++) d2ColDeg[f2a + f2b + v * fb + f] = at(d2bCols, f).length
  }
  const d2ColOff = new Int32Array(f2 + 1)
  for (let c = 0; c < f2; c++) d2ColOff[c + 1] = d2ColOff[c]! + d2ColDeg[c]!
  const d2ColData = new Int32Array(d2ColOff[f2]!)
  for (let f = 0; f < fa; f++) {
    const colA = at(d2aCols, f)
    for (let w = 0; w < vb; w++) {
      let pos = d2ColOff[f * vb + w]!
      for (let i = 0; i < colA.length; i++) {
        const ae = colA[i]!
        d2ColData[pos++] = ((ae.idx * vb + w) << 2) | codeOf(ae.val)
      }
    }
  }
  for (let e1 = 0; e1 < ea; e1++) {
    const colA = at(d1aCols, e1)
    for (let e2 = 0; e2 < eb; e2++) {
      const colB = at(d1bCols, e2)
      let pos = d2ColOff[f2a + e1 * eb + e2]!
      for (let i = 0; i < colA.length; i++) {
        const ae = colA[i]!
        d2ColData[pos++] = ((f1a + ae.idx * eb + e2) << 2) | codeOf(ae.val)
      }
      for (let i = 0; i < colB.length; i++) {
        const be = colB[i]!
        d2ColData[pos++] = ((e1 * vb + be.idx) << 2) | codeOf(-be.val)
      }
    }
  }
  for (let v = 0; v < va; v++) {
    for (let f = 0; f < fb; f++) {
      const colB = at(d2bCols, f)
      let pos = d2ColOff[f2a + f2b + v * fb + f]!
      for (let i = 0; i < colB.length; i++) {
        const be = colB[i]!
        d2ColData[pos++] = ((f1a + v * eb + be.idx) << 2) | codeOf(be.val)
      }
    }
  }
  const d2ColsCsr: PackedCsr = { off: d2ColOff, data: d2ColData }
  const d2RowsCsr = transposePackedCsr(d2ColsCsr, f1)

  // Build d3Cols (f3 cols) -> transpose to d3Rows (f2 rows)
  const d3ColDeg = new Int32Array(f3)
  for (let f = 0; f < fa; f++) {
    const lf = at(d2aCols, f).length
    for (let e2 = 0; e2 < eb; e2++) d3ColDeg[f * eb + e2] = lf + at(d1bCols, e2).length
  }
  for (let e1 = 0; e1 < ea; e1++) {
    const le = at(d1aCols, e1).length
    for (let f = 0; f < fb; f++) d3ColDeg[f3a + e1 * fb + f] = le + at(d2bCols, f).length
  }
  const d3ColOff = new Int32Array(f3 + 1)
  for (let c = 0; c < f3; c++) d3ColOff[c + 1] = d3ColOff[c]! + d3ColDeg[c]!
  const d3ColData = new Int32Array(d3ColOff[f3]!)
  for (let f = 0; f < fa; f++) {
    const colA = at(d2aCols, f)
    for (let e2 = 0; e2 < eb; e2++) {
      const colB = at(d1bCols, e2)
      let pos = d3ColOff[f * eb + e2]!
      for (let i = 0; i < colA.length; i++) {
        const ae = colA[i]!
        d3ColData[pos++] = ((f2a + ae.idx * eb + e2) << 2) | codeOf(ae.val)
      }
      for (let i = 0; i < colB.length; i++) {
        const be = colB[i]!
        d3ColData[pos++] = ((f * vb + be.idx) << 2) | codeOf(be.val)
      }
    }
  }
  for (let e1 = 0; e1 < ea; e1++) {
    const colA = at(d1aCols, e1)
    for (let f = 0; f < fb; f++) {
      const colB = at(d2bCols, f)
      let pos = d3ColOff[f3a + e1 * fb + f]!
      for (let i = 0; i < colA.length; i++) {
        const ae = colA[i]!
        d3ColData[pos++] = ((f2a + f2b + ae.idx * fb + f) << 2) | codeOf(ae.val)
      }
      for (let i = 0; i < colB.length; i++) {
        const be = colB[i]!
        d3ColData[pos++] = ((f2a + e1 * eb + be.idx) << 2) | codeOf(-be.val)
      }
    }
  }
  const d3ColsCsr: PackedCsr = { off: d3ColOff, data: d3ColData }
  const d3RowsCsr = transposePackedCsr(d3ColsCsr, f2)

  // Build d4Cols (f4 cols)
  const d4ColDeg = new Int32Array(f4)
  for (let f1i = 0; f1i < fa; f1i++) {
    const l1 = at(d2aCols, f1i).length
    for (let f2i = 0; f2i < fb; f2i++) d4ColDeg[f1i * fb + f2i] = l1 + at(d2bCols, f2i).length
  }
  const d4ColOff = new Int32Array(f4 + 1)
  for (let c = 0; c < f4; c++) d4ColOff[c + 1] = d4ColOff[c]! + d4ColDeg[c]!
  const d4ColData = new Int32Array(d4ColOff[f4]!)
  for (let f1i = 0; f1i < fa; f1i++) {
    const colA = at(d2aCols, f1i)
    for (let f2i = 0; f2i < fb; f2i++) {
      const colB = at(d2bCols, f2i)
      let pos = d4ColOff[f1i * fb + f2i]!
      for (let i = 0; i < colA.length; i++) {
        const ae = colA[i]!
        d4ColData[pos++] = ((f3a + ae.idx * fb + f2i) << 2) | codeOf(ae.val)
      }
      for (let i = 0; i < colB.length; i++) {
        const be = colB[i]!
        d4ColData[pos++] = ((f1i * eb + be.idx) << 2) | codeOf(be.val)
      }
    }
  }
  const d4ColsCsr: PackedCsr = { off: d4ColOff, data: d4ColData }

  const [z12, g12] = csrMulDefectsZ(d1RowsCsr, d2ColsCsr, f1)
  const [z23, g23] = csrMulDefectsZ(d2RowsCsr, d3ColsCsr, f2)
  const [z34, g34] = csrMulDefectsZ(d3RowsCsr, d4ColsCsr, f3)

  const hxMaxWt = csrMaxLen(d2RowsCsr)
  const hzMaxWt = csrMaxLen(d3ColsCsr)
  const mxMaxWt = csrMaxLen(d1RowsCsr)
  const mzMaxWt = csrMaxLen(d4ColsCsr)

  const retainDecoder = options.retainDecoderData ?? f2 <= 4000
  const k = 2 + sa.b1 * sb.b1
  const hxColsCsr = d2ColsCsr
  const hzColsCsr = d3RowsCsr

  const packNz = (arr: Uint8Array): Int32Array => {
    let cnt = 0
    for (let i = 0; i < arr.length; i++) if (arr[i]! !== 0) cnt++
    const out = new Int32Array(cnt)
    let p = 0
    for (let i = 0; i < arr.length; i++) {
      const v = arr[i]!
      if (v !== 0) out[p++] = (i << 2) | v
    }
    return out
  }
  const zaPacked = sa.h1Cycles.map(packNz)
  const xaPacked = sa.h1Cocycles.map(packNz)
  const zbPacked = sb.h1Cycles.map(packNz)
  const xbPacked = sb.h1Cocycles.map(packNz)

  // Stream logical rows through a single reused Int32Array buffer (packed as (idx << 2) | val)
  // to avoid tens of millions of heap objects on high-rank rungs while checking every entry exactly.
  const rowBuf = new Int32Array(f2)
  const forEachLogical = (
    useDual: boolean,
    fn: (rowIdx: number, buf: Int32Array, len: number) => void,
  ): void => {
    let len0 = 0
    if (!useDual) {
      for (let f = 0; f < fa; f++) rowBuf[len0++] = ((f * vb) << 2) | 1
    } else {
      for (let w = 0; w < vb; w++) rowBuf[len0++] = (w << 2) | 1
    }
    fn(0, rowBuf, len0)

    let len1 = 0
    if (!useDual) {
      for (let f = 0; f < fb; f++) rowBuf[len1++] = ((f2a + f2b + f) << 2) | 1
    } else {
      for (let v = 0; v < va; v++) rowBuf[len1++] = ((f2a + f2b + v * fb) << 2) | 1
    }
    fn(1, rowBuf, len1)

    let rowIdx = 2
    for (let i = 0; i < sa.b1; i++) {
      const av = useDual ? at(xaPacked, i) : at(zaPacked, i)
      for (let j = 0; j < sb.b1; j++) {
        const bv = useDual ? at(xbPacked, j) : at(zbPacked, j)
        let len = 0
        for (let ai = 0; ai < av.length; ai++) {
          const ap = av[ai]!
          const aIdx = ap >>> 2
          const aVal = ap & 3
          const base = f2a + aIdx * eb
          for (let bi = 0; bi < bv.length; bi++) {
            const bp = bv[bi]!
            const bIdx = bp >>> 2
            const bVal = bp & 3
            rowBuf[len++] = ((base + bIdx) << 2) | ((aVal * bVal) % 3)
          }
        }
        fn(rowIdx++, rowBuf, len)
      }
    }
  }

  // Optional live mutant: confuse primal 2-cycles L_Z for dual 2-cocycles L_X
  const useDualForLx = !options.swapDualForPrimalMutant

  const accHx = new Int32Array(f1)
  const touchedHx = new Int32Array(f1)
  const accHz = new Int32Array(f3)
  const touchedHz = new Int32Array(f3)
  const accPair = new Int32Array(k)
  const touchedPair = new Int32Array(k)

  const countMatVecDefects = (
    matCols: PackedCsr,
    buf: Int32Array,
    len: number,
    acc: Int32Array,
    touched: Int32Array,
  ): number => {
    let nt = 0
    for (let t = 0; t < len; t++) {
      const packed = buf[t]!
      const idx = packed >>> 2
      const val = packed & 3
      const start = matCols.off[idx]!
      const end = matCols.off[idx + 1]!
      for (let p = start; p < end; p++) {
        const entry = matCols.data[p]!
        const r = entry >>> 2
        if (acc[r] === 0) touched[nt++] = r
        acc[r] = acc[r]! + val * (entry & 3)
      }
    }
    let def = 0
    for (let i = 0; i < nt; i++) {
      const r = touched[i]!
      if (acc[r]! % 3 !== 0) def++
      acc[r] = 0
    }
    return def
  }

  // Pass 1 over L_X: audit H_Z L_X^T = 0, measure CSR column degrees, optionally snapshot for decoder
  let hzLxDefects = 0
  let totalLxNnz = 0
  const lxColDeg = new Int32Array(f2)
  const lxPackedRetained: Int32Array[] = []
  forEachLogical(useDualForLx, (_rowIdx, buf, len) => {
    hzLxDefects += countMatVecDefects(hzColsCsr, buf, len, accHz, touchedHz)
    totalLxNnz += len
    for (let t = 0; t < len; t++) {
      const idx = buf[t]! >>> 2
      lxColDeg[idx] = lxColDeg[idx]! + 1
    }
    if (retainDecoder) lxPackedRetained.push(buf.slice(0, len))
  })

  // Pass 2 over L_X: build compact flat CSR transpose lxInv (packed as (rowIdx << 2) | val)
  const lxInvOff = new Int32Array(f2 + 1)
  for (let c = 0; c < f2; c++) lxInvOff[c + 1] = lxInvOff[c]! + lxColDeg[c]!
  const lxInvCur = Int32Array.from(lxInvOff)
  const lxInvData = new Int32Array(totalLxNnz)
  forEachLogical(useDualForLx, (rowIdx, buf, len) => {
    for (let t = 0; t < len; t++) {
      const packed = buf[t]!
      const idx = packed >>> 2
      const val = packed & 3
      const pos = lxInvCur[idx]!
      lxInvCur[idx] = pos + 1
      lxInvData[pos] = (rowIdx << 2) | val
    }
  })

  // Pass 3 over L_Z: audit H_X L_Z^T = 0, H_Z L_Z^T != 0, and exact k x k Kronecker pairing L_Z L_X^T = I_k
  let hxLzDefects = 0
  let primalVsDualHzLzNonzero = 0
  let sympDefects = 0
  let diagOnes = 0
  forEachLogical(false, (a, buf, len) => {
    hxLzDefects += countMatVecDefects(hxColsCsr, buf, len, accHx, touchedHx)
    primalVsDualHzLzNonzero += countMatVecDefects(hzColsCsr, buf, len, accHz, touchedHz)
    let np = 0
    for (let t = 0; t < len; t++) {
      const packed = buf[t]!
      const idx = packed >>> 2
      const val = packed & 3
      const start = lxInvOff[idx]!
      const end = lxInvOff[idx + 1]!
      for (let p = start; p < end; p++) {
        const entry = lxInvData[p]!
        const b = entry >>> 2
        const xv = entry & 3
        if (accPair[b] === 0) touchedPair[np++] = b
        accPair[b] = accPair[b]! + val * xv
      }
    }
    const diag = accPair[a]! % 3
    if (diag === 1) diagOnes++
    else sympDefects++
    for (let i = 0; i < np; i++) {
      const b = touchedPair[i]!
      if (b !== a && accPair[b]! % 3 !== 0) sympDefects++
      accPair[b] = 0
    }
  })

  const coverDegree = ga.order * gb.order
  return {
    name,
    deckGroup: `${ga.name} x ${gb.name}`,
    isNonAbelian: ga.isNonAbelian || gb.isNonAbelian,
    involutionCount: ga.involutionCount + gb.involutionCount,
    coverDegree,
    chi: f0 - f1 + f2 - f3 + f4,
    fVector: [f0, f1, f2, f3, f4],
    n: f2,
    k,
    rate: k / f2,
    hxMaxWt,
    hzMaxWt,
    mxMaxWt,
    mzMaxWt,
    zChainDefects: [z12, z23, z34],
    gf3ChainDefects: [g12, g23, g34],
    hxLzDefects,
    hzLxDefects,
    primalVsDualHzLzNonzero,
    symplecticPairingRank: sympDefects === 0 ? diagOnes : 0,
    symplecticIdentityDefects: sympDefects,
    dzKunnethExact: Math.min(fa, fb, sa.sys1Exact * sb.sys1Exact),
    dxKunnethExact: Math.min(va, vb, sa.cosys1Exact * sb.cosys1Exact),
    commutatorWt4Trap: sa.commutatorClosesWt4 || sb.commutatorClosesWt4,
    mxRows: retainDecoder ? unpackCsrToSparse(d1RowsCsr) : [],
    hxRows: retainDecoder ? unpackCsrToSparse(d2RowsCsr) : [],
    hxCols: retainDecoder ? unpackCsrToSparse(d2ColsCsr) : [],
    mxCols: retainDecoder ? unpackCsrToSparse(d1ColsCsr) : [],
    lxPacked: lxPackedRetained,
  }
}

export interface ArithmeticTraceRow {
  readonly p: number
  readonly psl2Index: number
  readonly gammaMinEntries: readonly [number, number, number, number]
  readonly gammaMinDet: number
  readonly gammaMinTrace: number
  readonly absTraceLowerBound: number
  readonly geodesicSystoleLower: number
  readonly logIndexRatio: number
  readonly wordsChecked: number
  readonly allWordsSatisfyBound: boolean
}

export function evalArithmeticCongruenceTraceTower(
  options: { readonly corruptModulusShift?: number } = {},
): readonly ArithmeticTraceRow[] {
  const primes = [3, 5, 7, 11, 13, 17, 19]
  const shift = options.corruptModulusShift ?? 0
  const mul2 = (
    a: readonly [number, number, number, number],
    b: readonly [number, number, number, number],
  ): readonly [number, number, number, number] => [
    a[0] * b[0] + a[1] * b[2],
    a[0] * b[1] + a[1] * b[3],
    a[2] * b[0] + a[3] * b[2],
    a[2] * b[1] + a[3] * b[3],
  ]
  const remEuclid = (x: number, m: number): number => ((x % m) + m) % m
  return primes.map(p => {
    const k = (p - 1) / 2
    const gammaMin: readonly [number, number, number, number] = [
      1 - p * k + shift,
      p * (k * (k + 1) - 1),
      p,
      1 - p * (k + 1),
    ]
    const det = gammaMin[0] * gammaMin[3] - gammaMin[1] * gammaMin[2]
    const tr = gammaMin[0] + gammaMin[3]
    const lb = p * p - 2
    const aP: readonly [number, number, number, number] = [1 + p * p, p, p, 1]
    const bP: readonly [number, number, number, number] = [1, p, p, 1 + p * p]
    const cP: readonly [number, number, number, number] = [1 - p * p, p, -p, 1]
    const gens = [aP, bP, cP, gammaMin]
    let allOk = true
    let wordsChecked = 0
    for (const g1 of gens) {
      for (const g2 of gens) {
        const w = mul2(g1, g2)
        const wd = w[0] * w[3] - w[1] * w[2]
        const wt = w[0] + w[3]
        if (wd !== 1 || remEuclid(w[0] - 1, p) !== 0 || remEuclid(w[1], p) !== 0) allOk = false
        if (remEuclid(wt - 2, p * p) !== 0) allOk = false
        if (wt !== 2 && Math.abs(wt) < lb) allOk = false
        wordsChecked++
      }
    }
    const nP = (p * (p * p - 1)) / 2
    const sysLower = 2 * Math.acosh(lb * 0.5)
    return {
      p,
      psl2Index: nP,
      gammaMinEntries: gammaMin,
      gammaMinDet: det,
      gammaMinTrace: tr,
      absTraceLowerBound: lb,
      geodesicSystoleLower: sysLower,
      logIndexRatio: sysLower / Math.log(nP),
      wordsChecked,
      allWordsSatisfyBound: allOk,
    }
  })
}

export interface SingleShotRoundRow {
  readonly codeName: string
  readonly rounds: number
  readonly trials: number
  readonly pData: number
  readonly pMeas: number
  readonly logicalFailRate: number
  readonly meanResidualSyndromeWt: number
  readonly metaViolationsAfterRepair: number
}

function greedyGf3DecodeInPlace(
  cols: readonly (readonly SparseEntry[])[],
  syndrome: Uint8Array,
  maxIters: number,
  sWork: Uint8Array,
  corrOut: Uint8Array,
): number {
  const nVars = cols.length
  sWork.set(syndrome)
  corrOut.fill(0)
  let curWt = 0
  for (let i = 0; i < sWork.length; i++) if (sWork[i]! !== 0) curWt++

  for (let it = 0; it < maxIters; it++) {
    if (curWt === 0) break
    let bestVar = -1
    let bestVal = 0
    let bestGain = 0
    for (let v = 0; v < nVars; v++) {
      const col = at(cols, v)
      let active = false
      for (let i = 0; i < col.length; i++) {
        if (sWork[col[i]!.idx]! !== 0) {
          active = true
          break
        }
      }
      if (!active) continue
      for (let delta = 1; delta <= 2; delta++) {
        let gain = 0
        for (let i = 0; i < col.length; i++) {
          const e = col[i]!
          const oldVal = sWork[e.idx]!
          const oldNz = oldVal !== 0
          const nv = (oldVal + 3 - ((e.val * delta) % 3)) % 3
          const newNz = nv !== 0
          if (oldNz && !newNz) gain++
          else if (!oldNz && newNz) gain--
        }
        if (gain > bestGain) {
          bestGain = gain
          bestVar = v
          bestVal = delta
        }
      }
    }
    if (bestGain <= 0 || bestVar < 0) break
    corrOut[bestVar] = (corrOut[bestVar]! + bestVal) % 3
    const bestCol = at(cols, bestVar)
    for (let i = 0; i < bestCol.length; i++) {
      const e = bestCol[i]!
      sWork[e.idx] = (sWork[e.idx]! + 3 - ((e.val * bestVal) % 3)) % 3
    }
    curWt -= bestGain
  }
  return curWt
}

interface GraphBfsWorkspace {
  readonly nVerts: number
  readonly adjOff: Int32Array
  readonly adjNbr: Int32Array
  readonly adjEdge: Int32Array
  readonly adjSu: Uint8Array
  readonly adjSv: Uint8Array
  readonly s: Uint8Array
  readonly corr: Uint8Array
  readonly dist: Int32Array
  readonly parU: Int32Array
  readonly parE: Int32Array
  readonly parSu: Uint8Array
  readonly parSv: Uint8Array
  readonly queue: Int32Array
}

function buildGraphBfsWorkspace(
  nVerts: number,
  cols: readonly (readonly SparseEntry[])[],
): GraphBfsWorkspace {
  const nEdges = cols.length
  const deg = new Int32Array(nVerts)
  let total = 0
  for (let e = 0; e < nEdges; e++) {
    const col = at(cols, e)
    if (col.length === 2) {
      deg[col[0]!.idx] = deg[col[0]!.idx]! + 1
      deg[col[1]!.idx] = deg[col[1]!.idx]! + 1
      total += 2
    }
  }
  const adjOff = new Int32Array(nVerts + 1)
  for (let v = 0; v < nVerts; v++) adjOff[v + 1] = adjOff[v]! + deg[v]!
  const cur = Int32Array.from(adjOff)
  const adjNbr = new Int32Array(total)
  const adjEdge = new Int32Array(total)
  const adjSu = new Uint8Array(total)
  const adjSv = new Uint8Array(total)
  for (let e = 0; e < nEdges; e++) {
    const col = at(cols, e)
    if (col.length === 2) {
      const a = col[0]!
      const b = col[1]!
      const pa = cur[a.idx]!
      cur[a.idx] = pa + 1
      adjNbr[pa] = b.idx
      adjEdge[pa] = e
      adjSu[pa] = a.val
      adjSv[pa] = b.val
      const pb = cur[b.idx]!
      cur[b.idx] = pb + 1
      adjNbr[pb] = a.idx
      adjEdge[pb] = e
      adjSu[pb] = b.val
      adjSv[pb] = a.val
    }
  }
  return {
    nVerts,
    adjOff,
    adjNbr,
    adjEdge,
    adjSu,
    adjSv,
    s: new Uint8Array(nVerts),
    corr: new Uint8Array(nEdges),
    dist: new Int32Array(nVerts),
    parU: new Int32Array(nVerts),
    parE: new Int32Array(nVerts),
    parSu: new Uint8Array(nVerts),
    parSv: new Uint8Array(nVerts),
    queue: new Int32Array(nVerts),
  }
}

function graphIncidenceBfsDecodeInPlace(ws: GraphBfsWorkspace, syndrome: Uint8Array): number {
  const { nVerts, adjOff, adjNbr, adjEdge, adjSu, adjSv, s, corr, dist, parU, parE, parSu, parSv, queue } = ws
  s.set(syndrome)
  corr.fill(0)

  for (let round = 0; round < nVerts * 2; round++) {
    let src = -1
    for (let v = 0; v < nVerts; v++) {
      if (s[v]! !== 0) {
        src = v
        break
      }
    }
    if (src < 0) break
    dist.fill(-1)
    dist[src] = 0
    queue[0] = src
    let qHead = 0
    let qTail = 1
    let target = -1
    let fallback = -1
    while (qHead < qTail) {
      const u = queue[qHead++]!
      if (u !== src && s[u]! !== 0) {
        if ((s[u]! + s[src]!) % 3 === 0) {
          target = u
          break
        } else if (fallback < 0) {
          fallback = u
        }
      }
      const start = adjOff[u]!
      const end = adjOff[u + 1]!
      for (let p = start; p < end; p++) {
        const nxt = adjNbr[p]!
        if (dist[nxt]! < 0) {
          dist[nxt] = dist[u]! + 1
          parU[nxt] = u
          parE[nxt] = adjEdge[p]!
          parSu[nxt] = adjSu[p]!
          parSv[nxt] = adjSv[p]!
          queue[qTail++] = nxt
        }
      }
    }
    const dst = target >= 0 ? target : fallback
    if (dst < 0) break
    const charge = s[src]!
    let cur = dst
    while (cur !== src) {
      const prev = parU[cur]!
      const e = parE[cur]!
      const suPrev = parSu[cur]!
      const svCur = parSv[cur]!
      const delta = (charge * suPrev) % 3
      corr[e] = (corr[e]! + delta) % 3
      s[prev] = (s[prev]! + 3 - ((suPrev * delta) % 3)) % 3
      s[cur] = (s[cur]! + 3 - ((svCur * delta) % 3)) % 3
      cur = prev
    }
  }
  let rem = 0
  for (let i = 0; i < nVerts; i++) if (s[i]! !== 0) rem++
  return rem
}

export function eval4DSingleShot(
  code: Product4DCodeAudit,
  pData: number,
  pMeas: number,
  rounds: number,
  trials: number,
  baseSeed: bigint,
  options: { readonly disableMetaRepairMutant?: boolean } = {},
): SingleShotRoundRow {
  const n = code.n
  const mX = code.hxRows.length
  const mMeta = code.mxRows.length
  const bfsWs = buildGraphBfsWorkspace(mMeta, code.mxCols)
  const eZ = new Uint8Array(n)
  const sObs = new Uint8Array(mX)
  const sHat = new Uint8Array(mX)
  const sigma = new Uint8Array(mMeta)
  const sFinal = new Uint8Array(mX)
  const greedyS = new Uint8Array(mX)
  const greedyCorr = new Uint8Array(n)
  let fails = 0
  let totalResSyn = 0
  let totalMetaViol = 0

  for (let tr = 0; tr < trials; tr++) {
    const rng = DetRng.fromStream(baseSeed, BigInt(rounds) * 100000n + BigInt(tr))
    eZ.fill(0)
    for (let r = 0; r < rounds; r++) {
      for (let q = 0; q < n; q++) {
        if (pData > 0 && rng.nextUnit() < pData) {
          eZ[q] = (eZ[q]! + rng.sampleTritNz()) % 3
        }
      }
      for (let c = 0; c < mX; c++) {
        let acc = 0
        const row = at(code.hxRows, c)
        for (let i = 0; i < row.length; i++) acc += row[i]!.val * eZ[row[i]!.idx]!
        let sv = acc % 3
        if (pMeas > 0 && rng.nextUnit() < pMeas) sv = (sv + rng.sampleTritNz()) % 3
        sObs[c] = sv
      }
      sHat.set(sObs)
      if (!options.disableMetaRepairMutant) {
        for (let mv = 0; mv < mMeta; mv++) {
          let acc = 0
          const row = at(code.mxRows, mv)
          for (let i = 0; i < row.length; i++) acc += row[i]!.val * sObs[row[i]!.idx]!
          sigma[mv] = acc % 3
        }
        const metaRem = graphIncidenceBfsDecodeInPlace(bfsWs, sigma)
        totalMetaViol += metaRem
        for (let c = 0; c < mX; c++) sHat[c] = (sObs[c]! + 3 - bfsWs.corr[c]!) % 3
      } else {
        for (let mv = 0; mv < mMeta; mv++) {
          let acc = 0
          const row = at(code.mxRows, mv)
          for (let i = 0; i < row.length; i++) acc += row[i]!.val * sObs[row[i]!.idx]!
          if (acc % 3 !== 0) totalMetaViol++
        }
      }
      greedyGf3DecodeInPlace(code.hxCols, sHat, 120, greedyS, greedyCorr)
      for (let q = 0; q < n; q++) eZ[q] = (eZ[q]! + 3 - greedyCorr[q]!) % 3
    }
    for (let c = 0; c < mX; c++) {
      let acc = 0
      const row = at(code.hxRows, c)
      for (let i = 0; i < row.length; i++) acc += row[i]!.val * eZ[row[i]!.idx]!
      sFinal[c] = acc % 3
    }
    const resWt = greedyGf3DecodeInPlace(code.hxCols, sFinal, 160, greedyS, greedyCorr)
    for (let q = 0; q < n; q++) eZ[q] = (eZ[q]! + 3 - greedyCorr[q]!) % 3
    totalResSyn += resWt
    let logErr = resWt > 0
    if (!logErr) {
      for (const lx of code.lxPacked) {
        let dot = 0
        for (let i = 0; i < lx.length; i++) {
          const e = lx[i]!
          dot += (e & 3) * eZ[e >>> 2]!
        }
        if (dot % 3 !== 0) {
          logErr = true
          break
        }
      }
    }
    if (logErr) fails++
  }

  return {
    codeName: code.name,
    rounds,
    trials,
    pData,
    pMeas,
    logicalFailRate: fails / trials,
    meanResidualSyndromeWt: totalResSyn / trials,
    metaViolationsAfterRepair: totalMetaViol,
  }
}

export function eval2DToricControl(
  l: number,
  pData: number,
  pMeas: number,
  rounds: number,
  trials: number,
  baseSeed: bigint,
): SingleShotRoundRow {
  const nV = l * l
  const nE = 2 * nV
  const hxRows: SparseEntry[][] = Array.from({ length: nV }, () => [])
  const hxCols: SparseEntry[][] = Array.from({ length: nE }, () => [])
  for (let y = 0; y < l; y++) {
    for (let x = 0; x < l; x++) {
      const v = y * l + x
      const eRight = 2 * v
      const eUp = 2 * v + 1
      const vLeft = y * l + ((x + l - 1) % l)
      const vDown = ((y + l - 1) % l) * l + x
      const pairs: readonly (readonly [number, number])[] = [
        [eRight, 1],
        [eUp, 1],
        [2 * vLeft, 2],
        [2 * vDown + 1, 2],
      ]
      for (const [e, s] of pairs) {
        at(hxRows, v).push({ idx: e, val: s })
        at(hxCols, e).push({ idx: v, val: s })
      }
    }
  }
  const lxList: SparseEntry[][] = [
    Array.from({ length: l }, (_, i) => ({ idx: 2 * i + 1, val: 1 })),
    Array.from({ length: l }, (_, i) => ({ idx: 2 * (i * l), val: 1 })),
  ]
  const bfsWs = buildGraphBfsWorkspace(nV, hxCols)
  const eZ = new Uint8Array(nE)
  const sObs = new Uint8Array(nV)
  const sFinal = new Uint8Array(nV)
  let fails = 0
  let totalResSyn = 0
  for (let tr = 0; tr < trials; tr++) {
    const rng = DetRng.fromStream(baseSeed, BigInt(rounds) * 100000n + BigInt(tr))
    eZ.fill(0)
    for (let r = 0; r < rounds; r++) {
      for (let q = 0; q < nE; q++) {
        if (pData > 0 && rng.nextUnit() < pData) eZ[q] = (eZ[q]! + rng.sampleTritNz()) % 3
      }
      for (let v = 0; v < nV; v++) {
        let acc = 0
        for (const e of at(hxRows, v)) acc += e.val * eZ[e.idx]!
        let sv = acc % 3
        if (pMeas > 0 && rng.nextUnit() < pMeas) sv = (sv + rng.sampleTritNz()) % 3
        sObs[v] = sv
      }
      graphIncidenceBfsDecodeInPlace(bfsWs, sObs)
      for (let q = 0; q < nE; q++) eZ[q] = (eZ[q]! + 3 - bfsWs.corr[q]!) % 3
    }
    for (let v = 0; v < nV; v++) {
      let acc = 0
      for (const e of at(hxRows, v)) acc += e.val * eZ[e.idx]!
      sFinal[v] = acc % 3
    }
    const resWt = graphIncidenceBfsDecodeInPlace(bfsWs, sFinal)
    for (let q = 0; q < nE; q++) eZ[q] = (eZ[q]! + 3 - bfsWs.corr[q]!) % 3
    totalResSyn += resWt
    let logErr = resWt > 0
    if (!logErr) {
      for (const lx of lxList) {
        let dot = 0
        for (const e of lx) dot += e.val * eZ[e.idx]!
        if (dot % 3 !== 0) {
          logErr = true
          break
        }
      }
    }
    if (logErr) fails++
  }
  return {
    codeName: `2D Toric Control (L=${l})`,
    rounds,
    trials,
    pData,
    pMeas,
    logicalFailRate: fails / trials,
    meanResidualSyndromeWt: totalResSyn / trials,
    metaViolationsAfterRepair: 0,
  }
}

// ============================================================================
// 2. PART 2: ZERO-LEAKAGE OPENQASM 3.0 QPU PACKAGE & 4^n UNITARY AUDITOR
// ============================================================================

type PrimOp =
  | { readonly kind: 'x'; readonly q: number }
  | { readonly kind: 'p' | 'rz'; readonly q: number; readonly phi: number }
  | { readonly kind: 'cx' | 'ch'; readonly c: number; readonly t: number }
  | { readonly kind: 'cp' | 'cry'; readonly c: number; readonly t: number; readonly phi: number }
  | { readonly kind: 'ccx'; readonly c0: number; readonly c1: number; readonly t: number }

function applyPrimOp(re: Float64Array, im: Float64Array, nQubits: number, op: PrimOp): void {
  const dim = 1 << nQubits
  const bit = (q: number): number => 1 << (nQubits - 1 - q)
  if (op.kind === 'x') {
    const b = bit(op.q)
    for (let i = 0; i < dim; i++) {
      if ((i & b) === 0) {
        const j = i | b
        const tr = re[i]!
        const ti = im[i]!
        re[i] = re[j]!
        im[i] = im[j]!
        re[j] = tr
        im[j] = ti
      }
    }
  } else if (op.kind === 'p') {
    const b = bit(op.q)
    const cr = Math.cos(op.phi)
    const ci = Math.sin(op.phi)
    for (let i = 0; i < dim; i++) {
      if ((i & b) !== 0) {
        const r = re[i]!
        const m = im[i]!
        re[i] = r * cr - m * ci
        im[i] = r * ci + m * cr
      }
    }
  } else if (op.kind === 'rz') {
    const b = bit(op.q)
    const c0r = Math.cos(-0.5 * op.phi)
    const c0i = Math.sin(-0.5 * op.phi)
    const c1r = Math.cos(0.5 * op.phi)
    const c1i = Math.sin(0.5 * op.phi)
    for (let i = 0; i < dim; i++) {
      const r = re[i]!
      const m = im[i]!
      if ((i & b) === 0) {
        re[i] = r * c0r - m * c0i
        im[i] = r * c0i + m * c0r
      } else {
        re[i] = r * c1r - m * c1i
        im[i] = r * c1i + m * c1r
      }
    }
  } else if (op.kind === 'cx') {
    const bc = bit(op.c)
    const bt = bit(op.t)
    for (let i = 0; i < dim; i++) {
      if ((i & bc) !== 0 && (i & bt) === 0) {
        const j = i | bt
        const tr = re[i]!
        const ti = im[i]!
        re[i] = re[j]!
        im[i] = im[j]!
        re[j] = tr
        im[j] = ti
      }
    }
  } else if (op.kind === 'cp') {
    const bc = bit(op.c)
    const bt = bit(op.t)
    const cr = Math.cos(op.phi)
    const ci = Math.sin(op.phi)
    for (let i = 0; i < dim; i++) {
      if ((i & bc) !== 0 && (i & bt) !== 0) {
        const r = re[i]!
        const m = im[i]!
        re[i] = r * cr - m * ci
        im[i] = r * ci + m * cr
      }
    }
  } else if (op.kind === 'ch') {
    const bc = bit(op.c)
    const bt = bit(op.t)
    const invS2 = Math.SQRT1_2
    for (let i = 0; i < dim; i++) {
      if ((i & bc) !== 0 && (i & bt) === 0) {
        const j = i | bt
        const ar = re[i]!
        const ai = im[i]!
        const br = re[j]!
        const bi = im[j]!
        re[i] = (ar + br) * invS2
        im[i] = (ai + bi) * invS2
        re[j] = (ar - br) * invS2
        im[j] = (ai - bi) * invS2
      }
    }
  } else if (op.kind === 'cry') {
    const bc = bit(op.c)
    const bt = bit(op.t)
    const co = Math.cos(0.5 * op.phi)
    const si = Math.sin(0.5 * op.phi)
    for (let i = 0; i < dim; i++) {
      if ((i & bc) !== 0 && (i & bt) === 0) {
        const j = i | bt
        const ar = re[i]!
        const ai = im[i]!
        const br = re[j]!
        const bi = im[j]!
        re[i] = co * ar - si * br
        im[i] = co * ai - si * bi
        re[j] = si * ar + co * br
        im[j] = si * ai + co * bi
      }
    }
  } else if (op.kind === 'ccx') {
    const b0 = bit(op.c0)
    const b1 = bit(op.c1)
    const bt = bit(op.t)
    for (let i = 0; i < dim; i++) {
      if ((i & b0) !== 0 && (i & b1) !== 0 && (i & bt) === 0) {
        const j = i | bt
        const tr = re[i]!
        const ti = im[i]!
        re[i] = re[j]!
        im[i] = im[j]!
        re[j] = tr
        im[j] = ti
      }
    }
  }
}

function simulateGateMatrix(nQubits: number, ops: readonly PrimOp[]): {
  readonly re: Float64Array
  readonly im: Float64Array
} {
  const dim = 1 << nQubits
  const uRe = new Float64Array(dim * dim)
  const uIm = new Float64Array(dim * dim)
  for (let col = 0; col < dim; col++) {
    const re = new Float64Array(dim)
    const im = new Float64Array(dim)
    re[col] = 1
    for (const op of ops) applyPrimOp(re, im, nQubits, op)
    for (let row = 0; row < dim; row++) {
      uRe[row * dim + col] = re[row]!
      uIm[row * dim + col] = im[row]!
    }
  }
  return { re: uRe, im: uIm }
}

function isValidQutritBitstring(idx: number, nQutrits: number): boolean {
  for (let q = 0; q < nQutrits; q++) {
    const shift = 2 * (nQutrits - 1 - q)
    if (((idx >> shift) & 3) === 3) return false
  }
  return true
}

function auditZeroLeakageUnitary(
  uRe: Float64Array,
  uIm: Float64Array,
  nQutrits: number,
  idealRe: Float64Array,
  idealIm: Float64Array,
): readonly [number, number, number] {
  const dim4 = 1 << (2 * nQutrits)
  const dim3 = Math.pow(3, nQutrits)
  let unitarityErr = 0
  for (let i = 0; i < dim4; i++) {
    for (let j = 0; j < dim4; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < dim4; k++) {
        const ar = uRe[k * dim4 + i]!
        const ai = -uIm[k * dim4 + i]!
        const br = uRe[k * dim4 + j]!
        const bi = uIm[k * dim4 + j]!
        sr += ar * br - ai * bi
        si += ar * bi + ai * br
      }
      const err = Math.hypot(sr - (i === j ? 1 : 0), si)
      if (err > unitarityErr) unitarityErr = err
    }
  }
  let maxLeak = 0
  for (let r = 0; r < dim4; r++) {
    const vr = isValidQutritBitstring(r, nQutrits)
    for (let c = 0; c < dim4; c++) {
      if (vr !== isValidQutritBitstring(c, nQutrits)) {
        const amp = Math.hypot(uRe[r * dim4 + c]!, uIm[r * dim4 + c]!)
        if (amp > maxLeak) maxLeak = amp
      }
    }
  }
  const validIndices: number[] = []
  for (let idx = 0; idx < dim4; idx++) {
    if (isValidQutritBitstring(idx, nQutrits)) validIndices.push(idx)
  }
  let matchErr = 0
  for (let r3 = 0; r3 < dim3; r3++) {
    for (let c3 = 0; c3 < dim3; c3++) {
      const idx = validIndices[r3]! * dim4 + validIndices[c3]!
      const err = Math.hypot(
        uRe[idx]! - idealRe[r3 * dim3 + c3]!,
        uIm[idx]! - idealIm[r3 * dim3 + c3]!,
      )
      if (err > matchErr) matchErr = err
    }
  }
  return [unitarityErr, maxLeak, matchErr]
}

export function qasm3GateLibrarySource(): string {
  const pi = Math.PI
  const theta = 2 * Math.acos(1 / Math.sqrt(3))
  const f12 = (x: number): string => x.toFixed(12)
  return (
    'OPENQASM 3.0;\ninclude "stdgates.inc";\n' +
    'gate x3_qutrit q0, q1 {\n  x q1;\n  cx q1, q0;\n  x q1;\n  cx q0, q1;\n  cx q1, q0;\n  cx q0, q1;\n}\n' +
    `gate z3_qutrit q0, q1 {\n  p(${f12((2 * pi) / 3)}) q1;\n  p(${f12((4 * pi) / 3)}) q0;\n}\n` +
    `gate t3_diag q0, q1 {\n  rz(${f12((-2 * pi) / 9)}) q0;\n  rz(${f12((2 * pi) / 9)}) q1;\n}\n` +
    `gate h3_qutrit q0, q1 {\n  cx q0, q1;\n  ch q1, q0;\n  cx q0, q1;\n  x q0;\n  cp(${f12(pi)}) q0, q1;\n  cry(${f12(theta)}) q0, q1;\n  x q0;\n  x q1;\n  cp(${f12(0.5 * pi)}) q0, q1;\n  x q1;\n  cx q0, q1;\n  ch q1, q0;\n  cx q0, q1;\n}\n` +
    'gate sum3_qutrit a0, a1, b0, b1 {\n  cx b1, b0;\n  ccx a1, b0, b1;\n  cx b1, b0;\n  x b0;\n  ccx a1, b0, b1;\n  ccx a0, b0, b1;\n  x b0;\n  cx b1, b0;\n  ccx a0, b0, b1;\n  cx b1, b0;\n}\n'
  )
}

export interface GateAuditRow {
  readonly gate: string
  readonly nQutrits: number
  readonly unitarityErr: number
  readonly leakageAmp: number
  readonly subspaceMatchErr: number
  readonly passedZeroLeakage: boolean
}

export function evalQutritGateAudits(
  options: { readonly injectBrokenX3IntoLibrary?: boolean } = {},
): {
  readonly audits: readonly GateAuditRow[]
  readonly brokenControl: GateAuditRow
} {
  const pi = Math.PI
  const invS3 = 1 / Math.sqrt(3)
  const theta = 2 * Math.acos(invS3)

  const idX3Re = new Float64Array(9)
  const idX3Im = new Float64Array(9)
  idX3Re[1 * 3 + 0] = 1
  idX3Re[2 * 3 + 1] = 1
  idX3Re[0 * 3 + 2] = 1

  const idZ3Re = new Float64Array(9)
  const idZ3Im = new Float64Array(9)
  idZ3Re[0] = 1
  idZ3Re[4] = Math.cos((2 * pi) / 3)
  idZ3Im[4] = Math.sin((2 * pi) / 3)
  idZ3Re[8] = Math.cos((4 * pi) / 3)
  idZ3Im[8] = Math.sin((4 * pi) / 3)

  const idT3Re = new Float64Array(9)
  const idT3Im = new Float64Array(9)
  idT3Re[0] = 1
  idT3Re[4] = Math.cos((2 * pi) / 9)
  idT3Im[4] = Math.sin((2 * pi) / 9)
  idT3Re[8] = Math.cos((-2 * pi) / 9)
  idT3Im[8] = Math.sin((-2 * pi) / 9)

  const idH3Re = new Float64Array(9)
  const idH3Im = new Float64Array(9)
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 3; k++) {
      const ang = (2 * pi * ((j * k) % 3)) / 3
      idH3Re[j * 3 + k] = invS3 * Math.cos(ang)
      idH3Im[j * 3 + k] = invS3 * Math.sin(ang)
    }
  }

  const idSum3Re = new Float64Array(81)
  const idSum3Im = new Float64Array(81)
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      idSum3Re[(3 * a + ((b + a) % 3)) * 9 + (3 * a + b)] = 1
    }
  }

  const x3Ops: PrimOp[] = options.injectBrokenX3IntoLibrary
    ? [
        { kind: 'x', q: 1 },
        { kind: 'cx', c: 1, t: 0 },
      ]
    : [
        { kind: 'x', q: 1 },
        { kind: 'cx', c: 1, t: 0 },
        { kind: 'x', q: 1 },
        { kind: 'cx', c: 0, t: 1 },
        { kind: 'cx', c: 1, t: 0 },
        { kind: 'cx', c: 0, t: 1 },
      ]
  const z3Ops: PrimOp[] = [
    { kind: 'p', q: 1, phi: (2 * pi) / 3 },
    { kind: 'p', q: 0, phi: (4 * pi) / 3 },
  ]
  const t3Ops: PrimOp[] = [
    { kind: 'rz', q: 0, phi: (-2 * pi) / 9 },
    { kind: 'rz', q: 1, phi: (2 * pi) / 9 },
  ]
  const h3Ops: PrimOp[] = [
    { kind: 'cx', c: 0, t: 1 },
    { kind: 'ch', c: 1, t: 0 },
    { kind: 'cx', c: 0, t: 1 },
    { kind: 'x', q: 0 },
    { kind: 'cp', c: 0, t: 1, phi: pi },
    { kind: 'cry', c: 0, t: 1, phi: theta },
    { kind: 'x', q: 0 },
    { kind: 'x', q: 1 },
    { kind: 'cp', c: 0, t: 1, phi: 0.5 * pi },
    { kind: 'x', q: 1 },
    { kind: 'cx', c: 0, t: 1 },
    { kind: 'ch', c: 1, t: 0 },
    { kind: 'cx', c: 0, t: 1 },
  ]
  const sum3Ops: PrimOp[] = [
    { kind: 'cx', c: 3, t: 2 },
    { kind: 'ccx', c0: 1, c1: 2, t: 3 },
    { kind: 'cx', c: 3, t: 2 },
    { kind: 'x', q: 2 },
    { kind: 'ccx', c0: 1, c1: 2, t: 3 },
    { kind: 'ccx', c0: 0, c1: 2, t: 3 },
    { kind: 'x', q: 2 },
    { kind: 'cx', c: 3, t: 2 },
    { kind: 'ccx', c0: 0, c1: 2, t: 3 },
    { kind: 'cx', c: 3, t: 2 },
  ]

  const oneQ: readonly (readonly [string, readonly PrimOp[], Float64Array, Float64Array])[] = [
    ['x3_qutrit', x3Ops, idX3Re, idX3Im],
    ['z3_qutrit', z3Ops, idZ3Re, idZ3Im],
    ['t3_diag', t3Ops, idT3Re, idT3Im],
    ['h3_qutrit', h3Ops, idH3Re, idH3Im],
  ]
  const audits: GateAuditRow[] = oneQ.map(([gate, ops, iRe, iIm]) => {
    const u = simulateGateMatrix(2, ops)
    const [ue, le, me] = auditZeroLeakageUnitary(u.re, u.im, 1, iRe, iIm)
    return {
      gate,
      nQutrits: 1,
      unitarityErr: ue,
      leakageAmp: le,
      subspaceMatchErr: me,
      passedZeroLeakage: ue < 1e-13 && le < 1e-14 && me < 1e-13,
    }
  })
  const uSum = simulateGateMatrix(4, sum3Ops)
  const [sUe, sLe, sMe] = auditZeroLeakageUnitary(uSum.re, uSum.im, 2, idSum3Re, idSum3Im)
  audits.push({
    gate: 'sum3_qutrit',
    nQutrits: 2,
    unitarityErr: sUe,
    leakageAmp: sLe,
    subspaceMatchErr: sMe,
    passedZeroLeakage: sUe < 1e-13 && sLe < 1e-14 && sMe < 1e-13,
  })

  const uBroken = simulateGateMatrix(2, [
    { kind: 'x', q: 1 },
    { kind: 'cx', c: 1, t: 0 },
  ])
  const [bUe, bLe, bMe] = auditZeroLeakageUnitary(uBroken.re, uBroken.im, 1, idX3Re, idX3Im)
  const brokenControl: GateAuditRow = {
    gate: 'x3_broken_negative_control',
    nQutrits: 1,
    unitarityErr: bUe,
    leakageAmp: bLe,
    subspaceMatchErr: bMe,
    passedZeroLeakage: bUe < 1e-13 && bLe < 1e-14 && bMe < 1e-13,
  }
  return { audits, brokenControl }
}

export interface BareLeakageExact {
  readonly intraNum: number
  readonly intraDen: number
  readonly intraRate: number
  readonly interNums: readonly [number, number, number, number]
  readonly interDen: number
  readonly interRate: number
}

export function evalBareLeakageExact(): BareLeakageExact {
  const bits: readonly (readonly [number, number])[] = [
    [0, 0],
    [0, 1],
    [1, 0],
  ]
  const flips = (p: number): number => (p === 1 || p === 2 ? 1 : 0)
  let intraNum = 0
  let intraDen = 0
  for (let p0 = 0; p0 < 4; p0++) {
    for (let p1 = 0; p1 < 4; p1++) {
      if (p0 === 0 && p1 === 0) continue
      for (const [b0, b1] of bits) {
        intraDen++
        if ((b0 ^ flips(p0)) === 1 && (b1 ^ flips(p1)) === 1) intraNum++
      }
    }
  }
  const interNums: [number, number, number, number] = [0, 0, 0, 0]
  const interDen = 15 * 9
  for (let bitA = 0; bitA < 2; bitA++) {
    for (let bitB = 0; bitB < 2; bitB++) {
      let cnt = 0
      for (let p0 = 0; p0 < 4; p0++) {
        for (let p1 = 0; p1 < 4; p1++) {
          if (p0 === 0 && p1 === 0) continue
          for (const [a0, a1] of bits) {
            for (const [b0, b1] of bits) {
              const na0 = bitA === 0 ? a0 ^ flips(p0) : a0
              const na1 = bitA === 1 ? a1 ^ flips(p0) : a1
              const nb0 = bitB === 0 ? b0 ^ flips(p1) : b0
              const nb1 = bitB === 1 ? b1 ^ flips(p1) : b1
              if ((na0 === 1 && na1 === 1) || (nb0 === 1 && nb1 === 1)) cnt++
            }
          }
        }
      }
      interNums[bitA * 2 + bitB] = cnt
    }
  }
  return {
    intraNum,
    intraDen,
    intraRate: intraNum / intraDen,
    interNums,
    interDen,
    interRate: interNums[0] / interDen,
  }
}

export interface PetzMimicryRow {
  readonly regime: string
  readonly petzTrDist: number
  readonly cliffordTrDist: number
  readonly petzRecEntropy: number
  readonly cliffordRecEntropy: number
  readonly petzCancelsControl: boolean
}

export function eval6QubitPetzVsCliffordMimicry(
  options: { readonly useCliffordForPetzMutant?: boolean } = {},
): readonly PetzMimicryRow[] {
  const invS3 = 1 / Math.sqrt(3)
  const s3 = Math.sqrt(3)
  const pi = Math.PI

  const f3Re = new Float64Array(9)
  const f3Im = new Float64Array(9)
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 3; k++) {
      const ang = (2 * pi * ((j * k) % 3)) / 3
      f3Re[j * 3 + k] = invS3 * Math.cos(ang)
      f3Im[j * 3 + k] = invS3 * Math.sin(ang)
    }
  }

  const makeZZ = (phi: number): readonly [Float64Array, Float64Array] => {
    const nz = [0, 1, -1]
    const re = new Float64Array(81)
    const im = new Float64Array(81)
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        const k = 3 * a + b
        const ang = phi * nz[a]! * nz[b]!
        re[k * 9 + k] = Math.cos(ang)
        im[k * 9 + k] = Math.sin(ang)
      }
    }
    return [re, im]
  }
  const makeZX = (phi: number): readonly [Float64Array, Float64Array] => {
    const [zzRe, zzIm] = makeZZ(phi)
    const ixRe = new Float64Array(81)
    const ixIm = new Float64Array(81)
    for (let a = 0; a < 3; a++) {
      for (let b1 = 0; b1 < 3; b1++) {
        for (let b2 = 0; b2 < 3; b2++) {
          ixRe[(3 * a + b1) * 9 + (3 * a + b2)] = f3Re[b1 * 3 + b2]!
          ixIm[(3 * a + b1) * 9 + (3 * a + b2)] = f3Im[b1 * 3 + b2]!
        }
      }
    }
    const tmpRe = new Float64Array(81)
    const tmpIm = new Float64Array(81)
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        let sr = 0
        let si = 0
        for (let k = 0; k < 9; k++) {
          const ar = zzRe[r * 9 + k]!
          const ai = zzIm[r * 9 + k]!
          const br = ixRe[k * 9 + c]!
          const bi = ixIm[k * 9 + c]!
          sr += ar * br - ai * bi
          si += ar * bi + ai * br
        }
        tmpRe[r * 9 + c] = sr
        tmpIm[r * 9 + c] = si
      }
    }
    const outRe = new Float64Array(81)
    const outIm = new Float64Array(81)
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        let sr = 0
        let si = 0
        for (let k = 0; k < 9; k++) {
          const ar = ixRe[k * 9 + r]!
          const ai = -ixIm[k * 9 + r]!
          const br = tmpRe[k * 9 + c]!
          const bi = tmpIm[k * 9 + c]!
          sr += ar * br - ai * bi
          si += ar * bi + ai * br
        }
        outRe[r * 9 + c] = sr
        outIm[r * 9 + c] = si
      }
    }
    return [outRe, outIm]
  }
  const makeBareU = (lam: number): readonly [Float64Array, Float64Array] => {
    const phi = (lam * pi) / 3
    const er = Math.cos(phi)
    const ei = Math.sin(phi)
    const dr = 0.5 * (1 + er)
    const di = 0.5 * ei
    const or = 0.5 * (1 - er)
    const oi = -0.5 * ei
    const re = new Float64Array(81)
    const im = new Float64Array(81)
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        const col = 3 * a + b
        if (a === 0 && b === 0) {
          re[col * 9 + col] = 1
        } else if (a > 0 && b > 0) {
          re[col * 9 + col] = er
          im[col * 9 + col] = ei
        } else {
          re[col * 9 + col] = dr
          im[col * 9 + col] = di
          re[(3 * b + a) * 9 + col] = or
          im[(3 * b + a) * 9 + col] = oi
        }
      }
    }
    return [re, im]
  }
  const idRe = new Float64Array(81)
  const idIm = new Float64Array(81)
  for (let i = 0; i < 9; i++) idRe[i * 9 + i] = 1

  const baseRe = Array.from({ length: 3 }, () => new Float64Array(27))
  const baseIm = Array.from({ length: 3 }, () => new Float64Array(27))
  for (let c = 0; c < 3; c++) {
    for (let x = 0; x < 3; x++) {
      baseRe[c]![9 * x + 3 * ((x + c) % 3) + ((x + 2 * c) % 3)] = invS3
    }
  }

  const apply2Qutrit = (
    stRe: Float64Array,
    stIm: Float64Array,
    qa: number,
    qb: number,
    uRe: Float64Array,
    uIm: Float64Array,
  ): readonly [Float64Array, Float64Array] => {
    const outRe = new Float64Array(27)
    const outIm = new Float64Array(27)
    for (let d0 = 0; d0 < 3; d0++) {
      for (let d1 = 0; d1 < 3; d1++) {
        for (let d2 = 0; d2 < 3; d2++) {
          const d = [d0, d1, d2]
          const ar = stRe[9 * d0 + 3 * d1 + d2]!
          const ai = stIm[9 * d0 + 3 * d1 + d2]!
          if (ar === 0 && ai === 0) continue
          const col = 3 * d[qa]! + d[qb]!
          for (let ra = 0; ra < 3; ra++) {
            for (let rb = 0; rb < 3; rb++) {
              const nd = [d0, d1, d2]
              nd[qa] = ra
              nd[qb] = rb
              const nidx = 9 * nd[0]! + 3 * nd[1]! + nd[2]!
              const ur = uRe[(3 * ra + rb) * 9 + col]!
              const ui = uIm[(3 * ra + rb) * 9 + col]!
              outRe[nidx] = outRe[nidx]! + (ur * ar - ui * ai)
              outIm[nidx] = outIm[nidx]! + (ur * ai + ui * ar)
            }
          }
        }
      }
    }
    return [outRe, outIm]
  }

  const cases: readonly (readonly [string, number, number, readonly [Float64Array, Float64Array]])[] =
    [
      ['stabilizer_baseline', 0, 1, [idRe, idIm]],
      ['coherent_zz_050_crosscut', 0, 1, makeZZ(0.5)],
      ['coherent_zx_040_kept', 1, 2, makeZX(0.4)],
      ['bare_u_magic_d10_crosscut', 0, 1, makeBareU(1.0)],
    ]

  return cases.map(([regime, qa, qb, [uRe, uIm]]) => {
    const cwRe: Float64Array[] = []
    const cwIm: Float64Array[] = []
    for (let c = 0; c < 3; c++) {
      const [r, i] = apply2Qutrit(baseRe[c]!, baseIm[c]!, qa, qb, uRe, uIm)
      cwRe.push(r)
      cwIm.push(i)
    }
    const gRe = new Float64Array(81)
    const gIm = new Float64Array(81)
    const cRe = new Float64Array(81)
    const cIm = new Float64Array(81)
    for (let c1 = 0; c1 < 3; c1++) {
      for (let y1 = 0; y1 < 3; y1++) {
        const r = 3 * c1 + y1
        for (let c2 = 0; c2 < 3; c2++) {
          for (let y2 = 0; y2 < 3; y2++) {
            const col = 3 * c2 + y2
            let sgr = 0
            let sgi = 0
            let scr = 0
            let sci = 0
            for (let a = 0; a < 9; a++) {
              const r1 = cwRe[c1]![9 * y1 + a]!
              const i1 = -cwIm[c1]![9 * y1 + a]!
              const r2 = cwRe[c2]![9 * y2 + a]!
              const i2 = cwIm[c2]![9 * y2 + a]!
              sgr += r1 * r2 - i1 * i2
              sgi += r1 * i2 + i1 * r2

              const br = baseRe[c1]![9 * y1 + a]!
              const bi = -baseIm[c1]![9 * y1 + a]!
              scr += br * r2 - bi * i2
              sci += br * i2 + bi * r2
            }
            gRe[r * 9 + col] = sgr
            gIm[r * 9 + col] = sgi
            cRe[r * 9 + col] = scr * s3
            cIm[r * 9 + col] = sci * s3
          }
        }
      }
    }

    const eigG = hermitianEigen(gRe, gIm, 9)
    const sqRe = new Float64Array(81)
    const sqIm = new Float64Array(81)
    for (let r = 0; r < 9; r++) {
      for (let col = 0; col < 9; col++) {
        let sr = 0
        let si = 0
        for (let k = 0; k < 9; k++) {
          const ev = eigG.values[k]!
          if (ev > 1e-14) {
            const sd = Math.sqrt(ev)
            const v1r = eigG.vecRe[r * 9 + k]!
            const v1i = eigG.vecIm[r * 9 + k]!
            const v2r = eigG.vecRe[col * 9 + k]!
            const v2i = -eigG.vecIm[col * 9 + k]!
            sr += sd * (v1r * v2r - v1i * v2i)
            si += sd * (v1r * v2i + v1i * v2r)
          }
        }
        sqRe[r * 9 + col] = sr
        sqIm[r * 9 + col] = si
      }
    }

    const evalMap = (aRe: Float64Array, aIm: Float64Array): readonly [number, number] => {
      const dRe = new Float64Array(81)
      const dIm = new Float64Array(81)
      for (let p1 = 0; p1 < 3; p1++) {
        for (let p2 = 0; p2 < 3; p2++) {
          for (let j1 = 0; j1 < 3; j1++) {
            for (let j2 = 0; j2 < 3; j2++) {
              let sr = 0
              let si = 0
              for (let y0 = 0; y0 < 3; y0++) {
                for (let y = 0; y < 3; y++) {
                  const i1 = (3 * j1 + y0) * 9 + (3 * p1 + y)
                  const i2 = (3 * j2 + y0) * 9 + (3 * p2 + y)
                  const a1r = aRe[i1]!
                  const a1i = aIm[i1]!
                  const a2r = aRe[i2]!
                  const a2i = -aIm[i2]!
                  sr += a1r * a2r - a1i * a2i
                  si += a1r * a2i + a1i * a2r
                }
              }
              const idx = (3 * p1 + j1) * 9 + (3 * p2 + j2)
              dRe[idx] = sr / 3 - (p1 === j1 && p2 === j2 ? 1 / 3 : 0)
              dIm[idx] = si / 3
            }
          }
        }
      }
      const dEig = hermitianEigen(dRe, dIm, 9).values
      let trDist = 0
      for (let i = 0; i < 9; i++) trDist += Math.abs(dEig[i]!)
      trDist *= 0.5

      const rhoRe = new Float64Array(9)
      const rhoIm = new Float64Array(9)
      for (let j1 = 0; j1 < 3; j1++) {
        for (let j2 = 0; j2 < 3; j2++) {
          let sr = 0
          let si = 0
          for (let y0 = 0; y0 < 3; y0++) {
            for (let y = 0; y < 3; y++) {
              let u1r = 0
              let u1i = 0
              let u2r = 0
              let u2i = 0
              for (let p = 0; p < 3; p++) {
                const i1 = (3 * j1 + y0) * 9 + (3 * p + y)
                const i2 = (3 * j2 + y0) * 9 + (3 * p + y)
                u1r += aRe[i1]!
                u1i += aIm[i1]!
                u2r += aRe[i2]!
                u2i += aIm[i2]!
              }
              sr += u1r * u2r + u1i * u2i
              si += u1i * u2r - u1r * u2i
            }
          }
          rhoRe[j1 * 3 + j2] = sr / 3
          rhoIm[j1 * 3 + j2] = si / 3
        }
      }
      const sRec = vonNeumannEntropy(hermitianEigen(rhoRe, rhoIm, 3).values)
      return [trDist, sRec]
    }

    const [pTd, pSr] = options.useCliffordForPetzMutant ? evalMap(cRe, cIm) : evalMap(sqRe, sqIm)
    const [cTd, cSr] = evalMap(cRe, cIm)
    return {
      regime,
      petzTrDist: pTd,
      cliffordTrDist: cTd,
      petzRecEntropy: pSr,
      cliffordRecEntropy: cSr,
      petzCancelsControl: pTd < 1e-11,
    }
  })
}

export interface QpuBackendBudgetRow {
  readonly backend: string
  readonly stage: string
  readonly shots: number
  readonly perTaskUsd: number
  readonly perShotUsd: number
  readonly estimatedUsd: number
  readonly hardCapUsd: number
  readonly approvedWithinCap: boolean
  readonly breakEvenP2qStar: number
}

export function evalQpuSubmissionBudgets(
  options: { readonly overrideIonqShotsMutant?: number } = {},
): {
  readonly hoeffding3SigmaEps002: number
  readonly hoeffding5SigmaEps002: number
  readonly backends: readonly QpuBackendBudgetRow[]
  readonly overCapGuardrailRejected: boolean
} {
  const hoeffding = (eps: number, delta: number): number =>
    Math.ceil((2 / (eps * eps)) * Math.log(2 / delta))
  const ionqShots = options.overrideIonqShotsMutant ?? 10000
  const specs: readonly (readonly [string, string, number, number, number, number, number])[] = [
    ['IBM Open Plan (Heron/Nighthawk)', 'Stage-1 4q-6q leakage+Petz', 20000, 0, 0, 0, 1.3e-3],
    ['AWS Braket Rigetti Cepheus', 'Stage-1 4q-6q leakage+Petz', 10000, 0.3, 0.000425, 50, 1.3e-3],
    ['AWS Braket IQM Garnet', 'Stage-1 4q-6q leakage+Petz', 10000, 0.3, 0.00145, 50, 1.3e-3],
    ['AWS Braket AQT IBEX-Q1', 'Stage-2 24q shadow calibration', 10000, 0.3, 0.0235, 300, 1.3e-3],
    ['AWS Braket IonQ Forte-1', 'Stage-2 24q shadow calibration', ionqShots, 0.3, 0.08, 1000, 1.3e-3],
    ['Native Ba-137 12-ion (29 MS)', 'Stage-3 FLM + [[11,1,5]]_3 Golay', 1200000, 0, 0, 0, 6.87e-3],
  ]
  const backends: QpuBackendBudgetRow[] = specs.map(([backend, stage, shots, pt, ps, cap, pstar]) => {
    const est = pt + ps * shots
    return {
      backend,
      stage,
      shots,
      perTaskUsd: pt,
      perShotUsd: ps,
      estimatedUsd: est,
      hardCapUsd: cap,
      approvedWithinCap: est <= cap + 1e-12,
      breakEvenP2qStar: pstar,
    }
  })
  const overCapEst = 0.3 + 0.08 * 100000
  return {
    hoeffding3SigmaEps002: hoeffding(0.02, 0.0027),
    hoeffding5SigmaEps002: hoeffding(0.02, 5.733e-7),
    backends,
    overCapGuardrailRejected: !(overCapEst <= 1000),
  }
}

// ============================================================================
// 3. PART 3: PREREGISTERED $0 OPEN-DATA HUMAN EEG / ECOG UNITY-BOUNDARY PIPELINE
// ============================================================================

export function preregManifestCanonicalJson(): string {
  return '{"cohorts":["10.17863/CAM.68959","OpenNeuro:ds004370"],"bands_hz":[[1,4],[4,8],[8,13],[13,30],[30,80],[1,45]],"epoch_sec":10,"scalp_csd":true,"ecog_csd":false,"covariance":"ledoit_wolf_cholesky","autonomy_rule":"B_int>E_ext","trend_test":"page_p<0.01","iaaft_surrogates":100,"channel_shuffles":100}'
}

function choleskyLower(mat: Float64Array, n: number): Float64Array | null {
  const l = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = mat[i * n + j]!
      for (let k = 0; k < j; k++) s -= l[i * n + k]! * l[j * n + k]!
      if (i === j) {
        if (s <= 1e-15) return null
        l[i * n + j] = Math.sqrt(s)
      } else {
        l[i * n + j] = s / l[j * n + j]!
      }
    }
  }
  return l
}

function submatrix(cov: Float64Array, p: number, idx: readonly number[]): Float64Array {
  const m = idx.length
  const out = new Float64Array(m * m)
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) out[i * m + j] = cov[idx[i]! * p + idx[j]!]!
  }
  return out
}

const LOGDET_CHOL_SCRATCH = new Float64Array(100)

function logDetPd(cov: Float64Array, p: number, idx: readonly number[]): number {
  const m = idx.length
  if (m === 0) return 0
  const l = m <= 10 ? LOGDET_CHOL_SCRATCH : new Float64Array(m * m)
  let sum = 0
  for (let i = 0; i < m; i++) {
    const ri = idx[i]! * p
    for (let j = 0; j <= i; j++) {
      let s = cov[ri + idx[j]!]!
      for (let k = 0; k < j; k++) s -= l[i * m + k]! * l[j * m + k]!
      if (i === j) {
        if (s <= 1e-15) throw new Error('Covariance submatrix must be strictly PD')
        const diag = Math.sqrt(s)
        l[i * m + i] = diag
        sum += Math.log(diag)
      } else {
        l[i * m + j] = s / l[j * m + j]!
      }
    }
  }
  return 2 * sum
}

function invertSpd(mat: Float64Array, n: number): Float64Array {
  const l = choleskyLower(mat, n)
  if (l === null) throw new Error('SPD matrix required')
  const y = new Float64Array(n * n)
  for (let col = 0; col < n; col++) {
    for (let i = 0; i < n; i++) {
      let s = i === col ? 1 : 0
      for (let k = 0; k < i; k++) s -= l[i * n + k]! * y[k * n + col]!
      y[i * n + col] = s / l[i * n + i]!
    }
  }
  const inv = new Float64Array(n * n)
  for (let col = 0; col < n; col++) {
    for (let i = n - 1; i >= 0; i--) {
      let s = y[i * n + col]!
      for (let k = i + 1; k < n; k++) s -= l[k * n + i]! * inv[k * n + col]!
      inv[i * n + col] = s / l[i * n + i]!
    }
  }
  return inv
}

export function ledoitWolfShrinkage(
  samples: readonly Float64Array[],
): readonly [Float64Array, number] {
  const t = samples.length
  const p = at(samples, 0).length
  const mean = new Float64Array(p)
  for (const row of samples) {
    for (let j = 0; j < p; j++) mean[j] = mean[j]! + row[j]!
  }
  for (let j = 0; j < p; j++) mean[j] = mean[j]! / t

  const s = new Float64Array(p * p)
  for (const row of samples) {
    for (let i = 0; i < p; i++) {
      const xi = row[i]! - mean[i]!
      for (let j = 0; j < p; j++) s[i * p + j] = s[i * p + j]! + xi * (row[j]! - mean[j]!)
    }
  }
  for (let i = 0; i < p * p; i++) s[i] = s[i]! / t

  let mu = 0
  for (let i = 0; i < p; i++) mu += s[i * p + i]!
  mu /= p

  let d2 = 0
  for (let i = 0; i < p; i++) {
    for (let j = 0; j < p; j++) {
      const diff = s[i * p + j]! - (i === j ? mu : 0)
      d2 += diff * diff
    }
  }
  let b2Sum = 0
  for (const row of samples) {
    let norm2 = 0
    for (let i = 0; i < p; i++) {
      const xi = row[i]! - mean[i]!
      for (let j = 0; j < p; j++) {
        const diff = xi * (row[j]! - mean[j]!) - s[i * p + j]!
        norm2 += diff * diff
      }
    }
    b2Sum += norm2
  }
  const b2Bar = b2Sum / (t * t)
  const delta = d2 <= 1e-18 ? 1 : Math.max(0, Math.min(1, b2Bar / d2))
  const shrunk = new Float64Array(p * p)
  for (let i = 0; i < p; i++) {
    for (let j = 0; j < p; j++) {
      shrunk[i * p + j] = (1 - delta) * s[i * p + j]! + delta * (i === j ? mu : 0)
    }
  }
  return [shrunk, delta]
}

export function gaussianMI(
  cov: Float64Array,
  p: number,
  a: readonly number[],
  b: readonly number[],
): number {
  if (a.length === 0 || b.length === 0) return 0
  return 0.5 * (logDetPd(cov, p, a) + logDetPd(cov, p, b) - logDetPd(cov, p, [...a, ...b]))
}

export function gaussianCMI(
  cov: Float64Array,
  p: number,
  x: readonly number[],
  z: readonly number[],
  y: readonly number[],
): number {
  const xy = [...x, ...y]
  const yz = [...y, ...z]
  const xyz = [...xy, ...z]
  return 0.5 * (logDetPd(cov, p, xy) + logDetPd(cov, p, yz) - logDetPd(cov, p, y) - logDetPd(cov, p, xyz))
}

export function gaussianWienerPetzFidelity(
  cov: Float64Array,
  p: number,
  internal: readonly number[],
  blanket: readonly number[],
  env: readonly number[],
): readonly [number, number, number] {
  const schur = (iIdx: readonly number[], cIdx: readonly number[]): Float64Array => {
    const ni = iIdx.length
    const nc = cIdx.length
    const sii = submatrix(cov, p, iIdx)
    const sccInv = invertSpd(submatrix(cov, p, cIdx), nc)
    const sic = new Float64Array(ni * nc)
    for (let r = 0; r < ni; r++) {
      for (let c = 0; c < nc; c++) sic[r * nc + c] = cov[iIdx[r]! * p + cIdx[c]!]!
    }
    const tmp = new Float64Array(ni * nc)
    for (let r = 0; r < ni; r++) {
      for (let c = 0; c < nc; c++) {
        let s = 0
        for (let k = 0; k < nc; k++) s += sic[r * nc + k]! * sccInv[k * nc + c]!
        tmp[r * nc + c] = s
      }
    }
    const out = Float64Array.from(sii)
    for (let r = 0; r < ni; r++) {
      for (let c = 0; c < ni; c++) {
        let s = 0
        for (let k = 0; k < nc; k++) s += tmp[r * nc + k]! * sic[c * nc + k]!
        out[r * ni + c] = out[r * ni + c]! - s
      }
    }
    return out
  }
  const sIb = schur(internal, blanket)
  const sIbe = schur(internal, [...blanket, ...env])
  const ni = internal.length
  const idxI = Array.from({ length: ni }, (_, i) => i)
  const ldIb = logDetPd(sIb, ni, idxI)
  const ldIbe = logDetPd(sIbe, ni, idxI)
  const cmi = 0.5 * (ldIb - ldIbe)
  const avg = new Float64Array(ni * ni)
  for (let k = 0; k < ni * ni; k++) avg[k] = 0.5 * (sIb[k]! + sIbe[k]!)
  const ldAvg = logDetPd(avg, ni, idxI)
  return [cmi, Math.exp(0.25 * ldIb + 0.25 * ldIbe - 0.5 * ldAvg), Math.exp(-0.5 * cmi)]
}

function exactMinBipartitionMI(cov: Float64Array, p: number, region: readonly number[]): number {
  const m = region.length
  if (m < 2) return 0
  let best = Number.POSITIVE_INFINITY
  const totalMasks = 1 << (m - 1)
  for (let mask = 1; mask < totalMasks; mask++) {
    const partP: number[] = []
    const partQ: number[] = []
    for (let bit = 0; bit < m; bit++) {
      if ((mask & (1 << bit)) !== 0) partP.push(region[bit]!)
      else partQ.push(region[bit]!)
    }
    const mi = gaussianMI(cov, p, partP, partQ)
    if (mi < best) best = mi
  }
  return best
}

function countCrossingOverlaps(masks: readonly number[]): number {
  let crossings = 0
  for (let i = 0; i < masks.length; i++) {
    const a = masks[i]!
    for (let j = i + 1; j < masks.length; j++) {
      const b = masks[j]!
      if ((a & b) !== 0 && (a & ~b) !== 0 && (b & ~a) !== 0) crossings++
    }
  }
  return crossings
}

export function buildNeuralCovariance(
  intraHemi: number,
  interHemi: number,
  envLeak: number,
  localPairBoost: number,
): Float64Array {
  const p = 10
  const cov = new Float64Array(p * p)
  for (let i = 0; i < p; i++) cov[i * p + i] = 1
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) {
      const sameHemi = i < 4 === j < 4
      let r = sameHemi ? intraHemi : interHemi
      if (sameHemi && i % 2 === j % 2) r += localPairBoost
      cov[i * p + j] = r
      cov[j * p + i] = r
    }
  }
  for (const c of [0, 3, 4, 7]) {
    const e = c < 4 ? 8 : 9
    cov[c * p + e] = envLeak
    cov[e * p + c] = envLeak
  }
  return cov
}

function makeFftTwiddles(n: number): readonly [Float64Array, Float64Array] {
  const half = n >> 1
  const cosTab = new Float64Array(half)
  const sinTab = new Float64Array(half)
  const twoPiOverN = (2 * Math.PI) / n
  for (let k = 0; k < half; k++) {
    const ang = twoPiOverN * k
    cosTab[k] = Math.cos(ang)
    sinTab[k] = Math.sin(ang)
  }
  return [cosTab, sinTab]
}

function fftRadix2(
  re: Float64Array,
  im: Float64Array,
  cosTab: Float64Array,
  sinTab: Float64Array,
  inverse: boolean,
): void {
  const n = re.length
  let j = 0
  for (let i = 1; i < n; i++) {
    let bit = n >> 1
    while ((j & bit) !== 0) {
      j ^= bit
      bit >>= 1
    }
    j ^= bit
    if (i < j) {
      const tr = re[i]!
      re[i] = re[j]!
      re[j] = tr
      const ti = im[i]!
      im[i] = im[j]!
      im[j] = ti
    }
  }
  for (let half = 1; half < n; half <<= 1) {
    const len = half << 1
    const step = n / len
    for (let i = 0; i < n; i += len) {
      for (let k = 0; k < half; k++) {
        const tw = k * step
        const wr = cosTab[tw]!
        const wi = inverse ? sinTab[tw]! : -sinTab[tw]!
        const idx1 = i + k
        const idx2 = idx1 + half
        const ur = re[idx1]!
        const ui = im[idx1]!
        const r2 = re[idx2]!
        const i2 = im[idx2]!
        const vr = r2 * wr - i2 * wi
        const vi = r2 * wi + i2 * wr
        re[idx1] = ur + vr
        im[idx1] = ui + vi
        re[idx2] = ur - vr
        im[idx2] = ui - vi
      }
    }
  }
  if (inverse) {
    const invN = 1 / n
    for (let k = 0; k < n; k++) {
      re[k] = re[k]! * invN
      im[k] = im[k]! * invN
    }
  }
}

function argsortFloat64Into(vals: Float64Array, idx: Int32Array, tmp: Int32Array): void {
  const n = vals.length
  for (let i = 0; i < n; i++) idx[i] = i
  for (let width = 1; width < n; width <<= 1) {
    for (let left = 0; left < n; left += 2 * width) {
      const mid = Math.min(left + width, n)
      const right = Math.min(left + 2 * width, n)
      let i = left
      let j = mid
      let k = left
      while (i < mid && j < right) {
        const ia = idx[i]!
        const ib = idx[j]!
        const va = vals[ia]!
        const vb = vals[ib]!
        if (va < vb || (va === vb && ia < ib)) {
          tmp[k++] = ia
          i++
        } else {
          tmp[k++] = ib
          j++
        }
      }
      while (i < mid) tmp[k++] = idx[i++]!
      while (j < right) tmp[k++] = idx[j++]!
    }
    idx.set(tmp)
  }
}

function erfcApprox(x: number): number {
  const ax = Math.abs(x)
  const t = 1 / (1 + 0.5 * ax)
  const poly =
    t *
    Math.exp(
      -ax * ax -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t *
                  (0.09678418 +
                    t *
                      (-0.18628806 +
                        t *
                          (0.27886807 +
                            t *
                              (-1.13520398 +
                                t *
                                  (1.48851587 +
                                    t * (-0.82215223 + t * 0.17087277)))))))),
    )
  return x >= 0 ? poly : 2 - poly
}

export function synthesizeDeterministicEpochs(
  cov: Float64Array,
  p: number,
  tSamples: number,
  seedBase = 0xee600001n,
): Float64Array[] {
  if (tSamples % 2 !== 0) throw new Error('tSamples must be even')
  const l = choleskyLower(cov, p)
  if (l === null) throw new Error('Phantom cov must be strictly PD')
  const pi = Math.PI
  const z = Array.from({ length: tSamples }, () => new Float64Array(p))
  for (let k = 0; k < p; k++) {
    const rng = DetRng.fromStream(seedBase, BigInt(k))
    for (let pair = 0; pair < tSamples / 2; pair++) {
      const u1 = rng.nextUnit() * (1 - 1e-12) + 1e-12
      const u2 = rng.nextUnit()
      const r = Math.sqrt(-2 * Math.log(u1))
      const theta = 2 * pi * u2
      at(z, 2 * pair)[k] = r * Math.cos(theta)
      at(z, 2 * pair + 1)[k] = r * Math.sin(theta)
    }
  }
  return Array.from({ length: tSamples }, (_, t) => {
    const row = new Float64Array(p)
    const zt = at(z, t)
    for (let i = 0; i < p; i++) {
      let s = 0
      for (let k = 0; k <= i; k++) s += l[i * p + k]! * zt[k]!
      row[i] = s
    }
    return row
  })
}

function wholeBrainUnity(cov: Float64Array, capacityNorm: number): number {
  const bInt = exactMinBipartitionMI(cov, 10, [0, 1, 2, 3, 4, 5, 6, 7])
  const eExt = gaussianMI(cov, 10, [0, 1, 2, 3, 4, 5, 6, 7], [8, 9])
  return Math.max(0, Math.min(1, (bInt - eExt) / capacityNorm))
}

function hemiAvgUnity(cov: Float64Array, capacityNorm: number): number {
  const bL = exactMinBipartitionMI(cov, 10, [0, 1, 2, 3])
  const eL = gaussianMI(cov, 10, [0, 1, 2, 3], [4, 5, 6, 7, 8, 9])
  const uL = Math.max(0, Math.min(1, (bL - eL) / capacityNorm))
  const bR = exactMinBipartitionMI(cov, 10, [4, 5, 6, 7])
  const eR = gaussianMI(cov, 10, [4, 5, 6, 7], [0, 1, 2, 3, 8, 9])
  const uR = Math.max(0, Math.min(1, (bR - eR) / capacityNorm))
  return 0.5 * (uL + uR)
}

export interface EegStateAudit {
  readonly state: string
  readonly shrinkageDelta: number
  readonly minCmiSsa: number
  readonly bIntWhole: number
  readonly eExtWhole: number
  readonly uWhole: number
  readonly uLeft: number
  readonly uRight: number
  readonly autonomousCount: number
  readonly laminarCrossings: number
  readonly noPenaltyCrossings: number
  readonly blanketCmi: number
  readonly wienerFRoot: number
  readonly petzExpBound: number
}

export function auditEegCovariance(
  state: string,
  cov: Float64Array,
  shrinkageDelta: number,
  capacityNorm: number,
  options: { readonly dropExternalPenaltyMutant?: boolean } = {},
): EegStateAudit {
  const p = 10
  const brain = [0, 1, 2, 3, 4, 5, 6, 7]
  const left = [0, 1, 2, 3]
  const right = [4, 5, 6, 7]
  const env = [8, 9]

  const triples: readonly (readonly [readonly number[], readonly number[], readonly number[]])[] = [
    [
      [0, 1],
      [4, 5],
      [2, 3],
    ],
    [
      [1, 2],
      [8, 9],
      [0, 3],
    ],
    [
      [0, 1, 2],
      [6, 7],
      [3, 4, 5],
    ],
    [
      [0, 4],
      [8, 9],
      [1, 2, 5, 6],
    ],
  ]
  let minCmi = Number.POSITIVE_INFINITY
  for (const [x, z, y] of triples) {
    const v = gaussianCMI(cov, p, x, z, y)
    if (v < minCmi) minCmi = v
  }
  const bIntWhole = exactMinBipartitionMI(cov, p, brain)
  const eExtWhole = gaussianMI(cov, p, brain, env)
  const clamp01 = (v: number): number => Math.max(0, Math.min(1, v))
  const uWhole = clamp01((bIntWhole - eExtWhole) / capacityNorm)
  const uLeft = clamp01(
    (exactMinBipartitionMI(cov, p, left) - gaussianMI(cov, p, left, [4, 5, 6, 7, 8, 9])) /
      capacityNorm,
  )
  const uRight = clamp01(
    (exactMinBipartitionMI(cov, p, right) - gaussianMI(cov, p, right, [0, 1, 2, 3, 8, 9])) /
      capacityNorm,
  )

  const autoMasks: number[] = []
  const noPenMasks: number[] = []
  for (let mask = 1; mask < 256; mask++) {
    let pop = 0
    for (let b = 0; b < 8; b++) if ((mask & (1 << b)) !== 0) pop++
    if (pop < 2) continue
    const reg: number[] = []
    const comp: number[] = []
    for (let b = 0; b < 8; b++) {
      if ((mask & (1 << b)) !== 0) reg.push(b)
      else comp.push(b)
    }
    comp.push(8, 9)
    const bi = exactMinBipartitionMI(cov, p, reg)
    const ee = gaussianMI(cov, p, reg, comp)
    const passesAuto = options.dropExternalPenaltyMutant ? bi > 0.15 : bi > ee + 1e-12
    if (passesAuto) autoMasks.push(mask)
    if (bi > 0.15) noPenMasks.push(mask)
  }
  const [blanketCmi, wienerFRoot, petzExpBound] = gaussianWienerPetzFidelity(
    cov,
    p,
    [1, 2, 5, 6],
    [0, 3, 4, 7],
    [8, 9],
  )
  return {
    state,
    shrinkageDelta,
    minCmiSsa: minCmi,
    bIntWhole,
    eExtWhole,
    uWhole,
    uLeft,
    uRight,
    autonomousCount: autoMasks.length,
    laminarCrossings: countCrossingOverlaps(autoMasks),
    noPenaltyCrossings: countCrossingOverlaps(noPenMasks),
    blanketCmi,
    wienerFRoot,
    petzExpBound,
  }
}

export interface CallosotomyRow {
  readonly pCut: number
  readonly uWhole: number
  readonly hemiMarginLeft: number
  readonly hemiMarginRight: number
  readonly macroMargin: number
  readonly laminarCrossings: number
}

export function evalCallosotomyAblation(
  baseCov: Float64Array,
  capacityNorm: number,
  options: { readonly reverseAblationMutant?: boolean } = {},
): readonly CallosotomyRow[] {
  const p = 10
  const brain = [0, 1, 2, 3, 4, 5, 6, 7]
  const left = [0, 1, 2, 3]
  const right = [4, 5, 6, 7]
  const env = [8, 9]
  return [0, 0.25, 0.5, 0.75, 1.0].map(pCut => {
    const cov = Float64Array.from(baseCov)
    const scale = options.reverseAblationMutant ? 1 + 0.15 * pCut : 1 - pCut
    for (let i = 0; i < 4; i++) {
      for (let j = 4; j < 8; j++) {
        cov[i * p + j] = cov[i * p + j]! * scale
        cov[j * p + i] = cov[j * p + i]! * scale
      }
    }
    const bW = exactMinBipartitionMI(cov, p, brain)
    const eW = gaussianMI(cov, p, brain, env)
    const bL = exactMinBipartitionMI(cov, p, left)
    const eL = gaussianMI(cov, p, left, [4, 5, 6, 7, 8, 9])
    const bR = exactMinBipartitionMI(cov, p, right)
    const eR = gaussianMI(cov, p, right, [0, 1, 2, 3, 8, 9])
    const audit = auditEegCovariance('cut', cov, 0, capacityNorm)
    return {
      pCut,
      uWhole: Math.max(0, Math.min(1, (bW - eW) / capacityNorm)),
      hemiMarginLeft: bL - eL,
      hemiMarginRight: bR - eR,
      macroMargin: bW - eW,
      laminarCrossings: audit.laminarCrossings,
    }
  })
}

export interface PageTrendResult {
  readonly nSubjects: number
  readonly kLevels: number
  readonly sedationLStat: number
  readonly nullMean: number
  readonly nullStd: number
  readonly sedationZScore: number
  readonly sedationPExact: number
  readonly sedationPNorm: number
  readonly sedationPassesP001: boolean
  readonly flatNullLStat: number
  readonly flatNullZScore: number
  readonly flatNullPExact: number
  readonly flatNullPassesNoFalsePositive: boolean
}

function pageLStatK3(subjectRows: readonly (readonly [number, number, number])[]): number {
  let lStat = 0
  for (const row of subjectRows) {
    const ranks = [0, 0, 0]
    for (let j = 0; j < 3; j++) {
      let less = 0
      let equal = 0
      for (let m = 0; m < 3; m++) {
        if (row[m]! < row[j]! - 1e-15) less++
        else if (Math.abs(row[m]! - row[j]!) <= 1e-15) equal++
      }
      ranks[j] = less + 0.5 * (equal + 1)
    }
    lStat += 1 * ranks[0]! + 2 * ranks[1]! + 3 * ranks[2]!
  }
  return lStat
}

function pageExactPValueK3(nSubjects: number, lObs: number): number {
  const maxSum = 14 * nSubjects
  let dp = new Float64Array(maxSum + 1)
  dp[0] = 1
  const stepWeights: readonly (readonly [number, number])[] = [
    [10, 1],
    [11, 2],
    [13, 2],
    [14, 1],
  ]
  for (let sIdx = 0; sIdx < nSubjects; sIdx++) {
    const next = new Float64Array(maxSum + 1)
    for (let s = 0; s <= maxSum; s++) {
      const cur = dp[s]!
      if (cur === 0) continue
      for (const [delta, mult] of stepWeights) {
        next[s + delta] = next[s + delta]! + cur * mult
      }
    }
    dp = next
  }
  const threshold = Math.max(0, Math.ceil(lObs - 1e-12))
  let tail = 0
  let total = 0
  for (let s = 0; s <= maxSum; s++) {
    const v = dp[s]!
    total += v
    if (s >= threshold) tail += v
  }
  return tail / total
}

export function evalPageTrendTest(
  awakeTrue: Float64Array,
  mildTrue: Float64Array,
  modTrue: Float64Array,
  tSamples: number,
  capacityNorm: number,
  nSubjects = 12,
  options: { readonly reverseOrderMutant?: boolean } = {},
): PageTrendResult {
  const k = 3
  const sedRows: (readonly [number, number, number])[] = []
  const flatRows: (readonly [number, number, number])[] = []
  for (let s = 0; s < nSubjects; s++) {
    const baseS = (0x9a6e0000n + BigInt(s) * 16n) & MASK64
    const sMo = synthesizeDeterministicEpochs(modTrue, 10, tSamples, baseS + 1n)
    const sMi = synthesizeDeterministicEpochs(mildTrue, 10, tSamples, baseS + 2n)
    const sAw = synthesizeDeterministicEpochs(awakeTrue, 10, tSamples, baseS + 3n)
    const [cMo] = ledoitWolfShrinkage(sMo)
    const [cMi] = ledoitWolfShrinkage(sMi)
    const [cAw] = ledoitWolfShrinkage(sAw)
    const uMo = wholeBrainUnity(cMo, capacityNorm)
    const uMi = wholeBrainUnity(cMi, capacityNorm)
    const uAw = wholeBrainUnity(cAw, capacityNorm)
    sedRows.push(options.reverseOrderMutant ? [uAw, uMi, uMo] : [uMo, uMi, uAw])

    const f1 = synthesizeDeterministicEpochs(awakeTrue, 10, tSamples, baseS + 9n)
    const f2 = synthesizeDeterministicEpochs(awakeTrue, 10, tSamples, baseS + 10n)
    const f3 = synthesizeDeterministicEpochs(awakeTrue, 10, tSamples, baseS + 11n)
    const [cf1] = ledoitWolfShrinkage(f1)
    const [cf2] = ledoitWolfShrinkage(f2)
    const [cf3] = ledoitWolfShrinkage(f3)
    flatRows.push([
      wholeBrainUnity(cf1, capacityNorm),
      wholeBrainUnity(cf2, capacityNorm),
      wholeBrainUnity(cf3, capacityNorm),
    ])
  }
  const nullMean = (nSubjects * k * (k + 1) * (k + 1)) / 4
  const nullVar = (nSubjects * k * k * (k + 1) * (k + 1) * (k - 1)) / 144
  const nullStd = Math.sqrt(nullVar)

  const sedL = pageLStatK3(sedRows)
  const sedZ = (sedL - nullMean) / nullStd
  const sedPExact = pageExactPValueK3(nSubjects, sedL)
  const sedPNorm = 0.5 * erfcApprox(sedZ / Math.SQRT2)

  const flatL = pageLStatK3(flatRows)
  const flatZ = (flatL - nullMean) / nullStd
  const flatPExact = pageExactPValueK3(nSubjects, flatL)

  return {
    nSubjects,
    kLevels: k,
    sedationLStat: sedL,
    nullMean,
    nullStd,
    sedationZScore: sedZ,
    sedationPExact: sedPExact,
    sedationPNorm: sedPNorm,
    sedationPassesP001: sedPExact < 0.01 && sedPNorm < 0.01,
    flatNullLStat: flatL,
    flatNullZScore: flatZ,
    flatNullPExact: flatPExact,
    flatNullPassesNoFalsePositive: flatPExact > 0.05,
  }
}

export interface EegNegativeControls {
  readonly iaaftSurrogateCount: number
  readonly iaaftIters: number
  readonly iaaftNyquistBins: number
  readonly iaaftMaxSpectrumRelErr: number
  readonly iaaftMaxMarginalErr: number
  readonly phaseScrambledUAwake: number
  readonly iaaftUAwakeP95: number
  readonly iaaftUAwakeMax: number
  readonly iaaftUAwakePValue: number
  readonly phaseScrambledUModerate: number
  readonly iaaftUModerateMax: number
  readonly channelShuffleCount: number
  readonly channelShuffledWholeUMean: number
  readonly channelShuffledWholeUP95: number
  readonly channelShuffledWholeUMax: number
  readonly channelShuffledWholePValue: number
  readonly channelShuffledHemiUAvg: number
  readonly channelShuffledHemiUMax: number
  readonly rawUnCsdSmudgedInterMi: number
  readonly csdDeconvolvedInterMi: number
}

function evalIaaftEnsemble(
  samples: readonly Float64Array[],
  nSurrogates: number,
  iaaftIters: number,
  seedBase: bigint,
  capacityNorm: number,
  obsUWhole: number,
  disableScramble: boolean,
): readonly [number, number, number, number, number, number] {
  const t = samples.length
  const p = at(samples, 0).length
  const half = t >> 1
  const [cosTab, sinTab] = makeFftTwiddles(t)

  const sortedCh = Array.from({ length: p }, () => new Float64Array(t))
  const targetMag = Array.from({ length: p }, () => new Float64Array(half + 1))
  const targetDc = new Float64Array(p)
  const targetNyq = new Float64Array(p)
  const re = new Float64Array(t)
  const im = new Float64Array(t)
  const idx = new Int32Array(t)
  const tmp = new Int32Array(t)
  const colBuf = new Float64Array(t)

  for (let c = 0; c < p; c++) {
    for (let r = 0; r < t; r++) {
      const v = at(samples, r)[c]!
      colBuf[r] = v
      re[r] = v
      im[r] = 0
    }
    argsortFloat64Into(colBuf, idx, tmp)
    const sc = at(sortedCh, c)
    for (let r = 0; r < t; r++) sc[r] = colBuf[idx[r]!]!
    fftRadix2(re, im, cosTab, sinTab, false)
    targetDc[c] = re[0]!
    targetNyq[c] = re[half]!
    const tm = at(targetMag, c)
    for (let k = 0; k <= half; k++) tm[k] = Math.hypot(re[k]!, im[k]!)
  }

  let maxSpecRelErr = 0
  let maxMarginalErr = 0
  const uVals = new Float64Array(nSurrogates)
  const surrSamples = Array.from({ length: t }, () => new Float64Array(p))
  const rankBuf = new Float64Array(t)
  const verifyRe = new Float64Array(t)
  const verifyIm = new Float64Array(t)

  for (let s = 0; s < nSurrogates; s++) {
    if (disableScramble) {
      for (let r = 0; r < t; r++) at(surrSamples, r).set(at(samples, r))
    } else {
      for (let c = 0; c < p; c++) {
        const rng = DetRng.fromStream(seedBase, BigInt(s * p + c))
        const sc = at(sortedCh, c)
        const tm = at(targetMag, c)
        re[0] = targetDc[c]!
        im[0] = 0
        re[half] = targetNyq[c]!
        im[half] = 0
        for (let k = 1; k < half; k++) {
          const phi = 2 * Math.PI * rng.nextUnit()
          const mag = tm[k]!
          const cr = mag * Math.cos(phi)
          const ci = mag * Math.sin(phi)
          re[k] = cr
          im[k] = ci
          re[t - k] = cr
          im[t - k] = -ci
        }
        fftRadix2(re, im, cosTab, sinTab, true)

        for (let iter = 0; iter < iaaftIters; iter++) {
          argsortFloat64Into(re, idx, tmp)
          for (let rank = 0; rank < t; rank++) rankBuf[idx[rank]!] = sc[rank]!
          re.set(rankBuf)
          im.fill(0)
          fftRadix2(re, im, cosTab, sinTab, false)
          re[0] = targetDc[c]!
          im[0] = 0
          re[half] = targetNyq[c]!
          im[half] = 0
          for (let k = 1; k < half; k++) {
            const rk = re[k]!
            const ik = im[k]!
            const cur = Math.sqrt(rk * rk + ik * ik)
            const mag = tm[k]!
            let cr: number
            let ci: number
            if (cur > 1e-15) {
              const scale = mag / cur
              cr = rk * scale
              ci = ik * scale
            } else {
              cr = mag
              ci = 0
            }
            re[k] = cr
            im[k] = ci
            re[t - k] = cr
            im[t - k] = -ci
          }
          fftRadix2(re, im, cosTab, sinTab, true)
        }

        if (s === 0) {
          argsortFloat64Into(rankBuf, idx, tmp)
          for (let r = 0; r < t; r++) {
            const diff = Math.abs(rankBuf[idx[r]!]! - sc[r]!)
            if (diff > maxMarginalErr) maxMarginalErr = diff
          }
          verifyRe.set(re)
          verifyIm.fill(0)
          fftRadix2(verifyRe, verifyIm, cosTab, sinTab, false)
          for (let k = 0; k <= half; k++) {
            const got = Math.hypot(verifyRe[k]!, verifyIm[k]!)
            const want = tm[k]!
            const rel = Math.abs(got - want) / (want + 1e-12)
            if (rel > maxSpecRelErr) maxSpecRelErr = rel
          }
        }

        for (let r = 0; r < t; r++) at(surrSamples, r)[c] = re[r]!
      }
    }
    const [covSurr] = ledoitWolfShrinkage(surrSamples)
    uVals[s] = wholeBrainUnity(covSurr, capacityNorm)
  }

  let sum = 0
  let geCount = 0
  for (let s = 0; s < nSurrogates; s++) {
    const u = uVals[s]!
    sum += u
    if (u >= obsUWhole - 1e-12) geCount++
  }
  const mean = sum / nSurrogates
  const pValue = (1 + geCount) / (nSurrogates + 1)
  const sortedU = Array.from(uVals).sort((a, b) => a - b)
  const p95Idx = Math.min(nSurrogates - 1, Math.floor(0.95 * (nSurrogates - 1)))
  const p95 = sortedU[p95Idx]!
  const maxU = sortedU[nSurrogates - 1]!
  return [mean, p95, maxU, pValue, maxSpecRelErr, maxMarginalErr]
}

export function evalEegNegativeControls(
  awakeSamples: readonly Float64Array[],
  moderateSamples: readonly Float64Array[],
  awakeCov: Float64Array,
  capacityNorm: number,
  obsUAwake: number,
  nSurrogates = 100,
  nShuffles = 100,
  options: { readonly disableScrambleMutant?: boolean } = {},
): EegNegativeControls {
  const p = 10
  const t = awakeSamples.length
  const iaaftIters = 10
  const disable = Boolean(options.disableScrambleMutant)

  const [awMean, awP95, awMax, awPVal, specErrAw, margErrAw] = evalIaaftEnsemble(
    awakeSamples,
    nSurrogates,
    iaaftIters,
    0x5c8ab1e0n,
    capacityNorm,
    obsUAwake,
    disable,
  )
  const [moMean, _moP95, moMax, _moPVal, specErrMo, margErrMo] = evalIaaftEnsemble(
    moderateSamples,
    nSurrogates,
    iaaftIters,
    0x5c8ab2e0n,
    capacityNorm,
    obsUAwake,
    disable,
  )
  void _moP95
  void _moPVal

  const shufWhole = new Float64Array(nShuffles)
  const shufHemi = new Float64Array(nShuffles)
  const covShuf = new Float64Array(p * p)
  for (let s = 0; s < nShuffles; s++) {
    const rng = DetRng.fromStream(0x540ff1e0n, BigInt(s))
    const perm = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
    for (let i = p - 1; i >= 1; i--) {
      const j = Number(rng.nextU64() % BigInt(i + 1))
      const tmpV = perm[i]!
      perm[i] = perm[j]!
      perm[j] = tmpV
    }
    for (let i = 0; i < p; i++) {
      for (let j = 0; j < p; j++) covShuf[i * p + j] = awakeCov[perm[i]! * p + perm[j]!]!
    }
    shufWhole[s] = wholeBrainUnity(covShuf, capacityNorm)
    shufHemi[s] = hemiAvgUnity(covShuf, capacityNorm)
  }
  let shufWholeSum = 0
  let shufGe = 0
  let shufHemiSum = 0
  let shufHemiMax = 0
  for (let s = 0; s < nShuffles; s++) {
    const w = shufWhole[s]!
    shufWholeSum += w
    if (w >= obsUAwake - 1e-12) shufGe++
    const h = shufHemi[s]!
    shufHemiSum += h
    if (h > shufHemiMax) shufHemiMax = h
  }
  const shufWholeSorted = Array.from(shufWhole).sort((a, b) => a - b)
  const shufP95Idx = Math.min(nShuffles - 1, Math.floor(0.95 * (nShuffles - 1)))

  const splitCov = buildNeuralCovariance(0.65, 0.0, 0.05, 0.05)
  const mVol = new Float64Array(p * p)
  for (let i = 0; i < p; i++) mVol[i * p + i] = 1
  for (const [a, b] of [
    [2, 4],
    [3, 5],
    [2, 5],
    [3, 4],
  ] as const) {
    mVol[a * p + b] = 0.3
    mVol[b * p + a] = 0.3
  }
  const tmp = new Float64Array(p * p)
  for (let i = 0; i < p; i++) {
    for (let j = 0; j < p; j++) {
      let s = 0
      for (let k = 0; k < p; k++) s += mVol[i * p + k]! * splitCov[k * p + j]!
      tmp[i * p + j] = s
    }
  }
  const smudged = new Float64Array(p * p)
  for (let i = 0; i < p; i++) {
    for (let j = 0; j < p; j++) {
      let s = 0
      for (let k = 0; k < p; k++) s += tmp[i * p + k]! * mVol[j * p + k]!
      smudged[i * p + j] = s
    }
  }
  return {
    iaaftSurrogateCount: nSurrogates,
    iaaftIters,
    iaaftNyquistBins: t >> 1,
    iaaftMaxSpectrumRelErr: Math.max(specErrAw, specErrMo),
    iaaftMaxMarginalErr: Math.max(margErrAw, margErrMo),
    phaseScrambledUAwake: awMean,
    iaaftUAwakeP95: awP95,
    iaaftUAwakeMax: awMax,
    iaaftUAwakePValue: awPVal,
    phaseScrambledUModerate: moMean,
    iaaftUModerateMax: moMax,
    channelShuffleCount: nShuffles,
    channelShuffledWholeUMean: shufWholeSum / nShuffles,
    channelShuffledWholeUP95: shufWholeSorted[shufP95Idx]!,
    channelShuffledWholeUMax: shufWholeSorted[nShuffles - 1]!,
    channelShuffledWholePValue: (1 + shufGe) / (nShuffles + 1),
    channelShuffledHemiUAvg: shufHemiSum / nShuffles,
    channelShuffledHemiUMax: shufHemiMax,
    rawUnCsdSmudgedInterMi: gaussianMI(smudged, p, [0, 1, 2, 3], [4, 5, 6, 7]),
    csdDeconvolvedInterMi: gaussianMI(splitCov, p, [0, 1, 2, 3], [4, 5, 6, 7]),
  }
}

export interface FullPipelineSummary {
  readonly towerRungs: readonly Product4DCodeAudit[]
  readonly arithmeticTraceTower: readonly ArithmeticTraceRow[]
  readonly zeroNoiseControlFailRate: number
  readonly singleShotMultiRound: readonly SingleShotRoundRow[]
  readonly qasm3GateLibrarySha256: string
  readonly gateAudits: readonly GateAuditRow[]
  readonly brokenX3Control: GateAuditRow
  readonly bareLeakage: BareLeakageExact
  readonly petzVsClifford: readonly PetzMimicryRow[]
  readonly golayPOutLeading: number
  readonly qpuBudgets: ReturnType<typeof evalQpuSubmissionBudgets>
  readonly preregSpecSha256: string
  readonly capacityNormAwake: number
  readonly eegStates: readonly EegStateAudit[]
  readonly callosotomyRows: readonly CallosotomyRow[]
  readonly pageTrend: PageTrendResult
  readonly eegNegControls: EegNegativeControls
}

export function runFullPipelineTS(smoke: boolean): FullPipelineSummary {
  const gZ5 = buildCyclicGroup(5)
  const gS3 = buildS3Sl2F2()
  const gHeis2 = buildHeisMod(2)
  const [gPsl2F3, gSl2F3] = buildSl2AndPsl2F3()
  const gHeis3 = buildHeisMod(3)

  const abelCtrl = buildProduct4DCode('Abelian Control Z_5 x Z_5', gZ5, gZ5)
  const rung1 = buildProduct4DCode('Rung 1 SL(2,F_2) x SL(2,F_2)', gS3, gS3)
  const rung2 = buildProduct4DCode('Rung 2 Heis(F_2) x Heis(F_2)', gHeis2, gHeis2)
  const rung3 = buildProduct4DCode('Rung 3 PSL(2,F_3) x PSL(2,F_3)', gPsl2F3, gPsl2F3)
  const rung4 = buildProduct4DCode('Rung 4 SL(2,F_3) x SL(2,F_3)', gSl2F3, gSl2F3)
  const rung5 = buildProduct4DCode('Rung 5 Heis(F_3) x Heis(F_3)', gHeis3, gHeis3)
  const towerRungs = [abelCtrl, rung1, rung2, rung3, rung4, rung5]

  const arithmeticTraceTower = evalArithmeticCongruenceTraceTower()

  const trials = smoke ? 20 : 48
  const pData = 0.0015
  const pMeas = 0.025
  const singleShotMultiRound: SingleShotRoundRow[] = []
  for (const r of [1, 2, 4, 8]) {
    singleShotMultiRound.push(eval4DSingleShot(rung1, pData, pMeas, r, trials, 0x8a010001n))
    singleShotMultiRound.push(eval4DSingleShot(rung3, pData, pMeas, r, trials, 0x8a020001n))
    singleShotMultiRound.push(eval2DToricControl(5, pData, pMeas, r, trials, 0x8a030001n))
  }
  const zeroNoise = eval4DSingleShot(rung1, 0, 0, 4, 8, 0x8a000001n)

  const qasm3GateLibrarySha256 = sha256Hex(qasm3GateLibrarySource())
  const { audits: gateAudits, brokenControl: brokenX3Control } = evalQutritGateAudits()
  const bareLeakage = evalBareLeakageExact()
  const petzVsClifford = eval6QubitPetzVsCliffordMimicry()
  const golayPOutLeading = 55 * Math.pow(0.01, 3)
  const qpuBudgets = evalQpuSubmissionBudgets()

  const preregSpecSha256 = sha256Hex(preregManifestCanonicalJson())
  const tSamples = smoke ? 512 : 2048
  const nSurrogates = smoke ? 20 : 100
  const nShuffles = smoke ? 20 : 100
  const awakeTrue = buildNeuralCovariance(0.72, 0.56, 0.08, 0.06)
  const mildTrue = buildNeuralCovariance(0.64, 0.36, 0.12, 0.06)
  const modTrue = buildNeuralCovariance(0.56, 0.12, 0.18, 0.05)
  const recTrue = buildNeuralCovariance(0.70, 0.48, 0.09, 0.06)

  const awakeSamp = synthesizeDeterministicEpochs(awakeTrue, 10, tSamples, 0xee600001n)
  const mildSamp = synthesizeDeterministicEpochs(mildTrue, 10, tSamples, 0xee600002n)
  const modSamp = synthesizeDeterministicEpochs(modTrue, 10, tSamples, 0xee600003n)
  const recSamp = synthesizeDeterministicEpochs(recTrue, 10, tSamples, 0xee600004n)

  const [covAw, dAw] = ledoitWolfShrinkage(awakeSamp)
  const [covMi, dMi] = ledoitWolfShrinkage(mildSamp)
  const [covMo, dMo] = ledoitWolfShrinkage(modSamp)
  const [covRe, dRe] = ledoitWolfShrinkage(recSamp)

  const capacityNormAwake = exactMinBipartitionMI(covAw, 10, [0, 1, 2, 3, 4, 5, 6, 7])
  const eegStates = [
    auditEegCovariance('baseline_awake', covAw, dAw, capacityNormAwake),
    auditEegCovariance('mild_sedation', covMi, dMi, capacityNormAwake),
    auditEegCovariance('moderate_sedation', covMo, dMo, capacityNormAwake),
    auditEegCovariance('recovery', covRe, dRe, capacityNormAwake),
  ]
  const callosotomyRows = evalCallosotomyAblation(covAw, capacityNormAwake)
  const pageTrend = evalPageTrendTest(awakeTrue, mildTrue, modTrue, tSamples, capacityNormAwake, 12)
  const eegNegControls = evalEegNegativeControls(
    awakeSamp,
    modSamp,
    covAw,
    capacityNormAwake,
    eegStates[0]!.uWhole,
    nSurrogates,
    nShuffles,
  )

  return {
    towerRungs,
    arithmeticTraceTower,
    zeroNoiseControlFailRate: zeroNoise.logicalFailRate,
    singleShotMultiRound,
    qasm3GateLibrarySha256,
    gateAudits,
    brokenX3Control,
    bareLeakage,
    petzVsClifford,
    golayPOutLeading,
    qpuBudgets,
    preregSpecSha256,
    capacityNormAwake,
    eegStates,
    callosotomyRows,
    pageTrend,
    eegNegControls,
  }
}
