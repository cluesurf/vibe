// Asymptotic qLDPC Congruence-Cover Systolic Bounds, Single-Shot 4D Threshold Crossings,
// Non-Amenable Bethe/Cayley Tree Thermodynamics, 24 = 6 + 18 Landauer Keeping Budgets,
// and Canonical Link-Bearing U_* Rule-Grown Pointer Records.
//
// Strictly deterministic (exact 64-bit SplitMix64 streams ONLY for 80-Pauli qLDPC noise trials
// and flat D_4 Metropolis control sweeps; zero non-deterministic RNG; zero PRNGs in Bethe recursions,
// Landauer budgets, or U_* unitary evolution). Zero external runtime dependencies, strict
// TypeScript clean, bit-for-bit algorithm parity with
// code/compute/physics/asymptotic-qldpc-thermo-rust/src/main.rs.

// =================================================================================================
// 0. DETERMINISTIC SPLITMIX64 RNG AND EXACT HERMITIAN JACOBI LINEAR ALGEBRA
// =================================================================================================

const MASK64 = 0xffffffffffffffffn
const GOLDEN64 = 0x9e3779b97f4a7c15n
const STREAM_OFFSET64 = 0x517cc1b727220a95n
const MIX_MUL1 = 0xbf58476d1ce4e5b9n
const MIX_MUL2 = 0x94d049bb133111ebn
const INV_2POW53 = 1 / 9007199254740992
export const WILSON_Z95 = 1.959963984540054
const BASE_SEED = 0x5649424532313630n // "VIBE2160"

const GOLDEN_HI = 0x9e3779b9
const GOLDEN_LO = 0x7f4a7c15
const MUL1_HI = 0xbf58476d
const MUL1_LO = 0x1ce4e5b9
const MUL2_HI = 0x94d049bb
const MUL2_LO = 0x133111eb

function splitmix64Mix(zIn: bigint): bigint {
  let z = zIn & MASK64
  z = ((z ^ (z >> 30n)) * MIX_MUL1) & MASK64
  z = ((z ^ (z >> 27n)) * MIX_MUL2) & MASK64
  return (z ^ (z >> 31n)) & MASK64
}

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
      ((((streamId + 1n) * GOLDEN64) & MASK64) + STREAM_OFFSET64) & MASK64,
    )
    return new DetRng(splitmix64Mix(baseSeed ^ inner))
  }

  private step64(): void {
    const lo = (this.sLo + GOLDEN_LO) >>> 0
    const hi = (this.sHi + GOLDEN_HI + (lo < this.sLo ? 1 : 0)) >>> 0
    this.sHi = hi
    this.sLo = lo

    let zLo = (lo ^ ((lo >>> 30) | (hi << 2))) >>> 0
    let zHi = (hi ^ (hi >>> 30)) >>> 0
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

  nextUnit(): number {
    this.step64()
    return (this.outHi * 2097152 + (this.outLo >>> 11)) * INV_2POW53
  }

  samplePauli80XTrit(): number {
    this.step64()
    // 2^32 mod 80 = 16, exact 64-bit modulo 80 without BigInt overhead
    const mod80 = ((this.outHi % 80) * 16 + (this.outLo % 80)) % 80
    return (mod80 + 1) % 3
  }
}

export interface Complex {
  readonly re: number
  readonly im: number
}

const C_ZERO: Complex = { re: 0, im: 0 }

function cNew(re: number, im: number): Complex {
  return { re, im }
}

function cPolar(r: number, theta: number): Complex {
  return { re: r * Math.cos(theta), im: r * Math.sin(theta) }
}

function cAdd(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cSub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im }
}

function cMul(a: Complex, b: Complex): Complex {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cConj(a: Complex): Complex {
  return { re: a.re, im: -a.im }
}

function cScale(a: Complex, s: number): Complex {
  return { re: a.re * s, im: a.im * s }
}

function cNormSq(a: Complex): number {
  return a.re * a.re + a.im * a.im
}

function cAbs(a: Complex): number {
  return Math.sqrt(cNormSq(a))
}

function mod3(x: number): number {
  return ((x % 3) + 3) % 3
}

function divEuclid(a: number, b: number): number {
  return Math.floor(a / b)
}

function remEuclid(a: number, b: number): number {
  return ((a % b) + b) % b
}

export function wilsonInterval(k: number, n: number, z = WILSON_Z95): readonly [number, number] {
  const p = k / n
  const z2 = z * z
  const denom = n + z2
  const center = (n * p + 0.5 * z2) / denom
  const half = (z * Math.sqrt(n * p * (1 - p) + 0.25 * z2)) / denom
  const lo = k === 0 ? 0 : Math.max(0, center - half)
  const hi = k === n ? 1 : Math.min(1, center + half)
  return [lo, hi]
}

function hermitianEigenvalues(n: number, h: readonly Complex[]): { eigs: number[]; res: number } {
  const m = 2 * n
  const a = new Float64Array(m * m)
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const z = h[r * n + c]!
      a[r * m + c] = z.re
      a[r * m + (n + c)] = -z.im
      a[(n + r) * m + c] = z.im
      a[(n + r) * m + (n + c)] = z.re
    }
  }
  const aOrig = new Float64Array(a)
  const v = new Float64Array(m * m)
  for (let i = 0; i < m; i++) {
    v[i * m + i] = 1
  }

  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < m; p++) {
      for (let q = p + 1; q < m; q++) {
        const val = Math.abs(a[p * m + q]!)
        if (val > maxOff) maxOff = val
      }
    }
    if (maxOff < 1e-15) break

    for (let p = 0; p < m; p++) {
      for (let q = p + 1; q < m; q++) {
        const apq = a[p * m + q]!
        if (Math.abs(apq) < 1e-16) continue
        const app = a[p * m + p]!
        const aqq = a[q * m + q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c

        a[p * m + p] = app - t * apq
        a[q * m + q] = aqq + t * apq
        a[p * m + q] = 0
        a[q * m + p] = 0

        for (let k = 0; k < m; k++) {
          if (k !== p && k !== q) {
            const akp = a[k * m + p]!
            const akq = a[k * m + q]!
            const np = c * akp - s * akq
            const nq = s * akp + c * akq
            a[k * m + p] = np
            a[p * m + k] = np
            a[k * m + q] = nq
            a[q * m + k] = nq
          }
          const vkp = v[k * m + p]!
          const vkq = v[k * m + q]!
          v[k * m + p] = c * vkp - s * vkq
          v[k * m + q] = s * vkp + c * vkq
        }
      }
    }
  }

  const diag: number[] = []
  for (let i = 0; i < m; i++) {
    diag.push(a[i * m + i]!)
  }
  let resSq = 0
  for (let col = 0; col < m; col++) {
    const lam = diag[col]!
    for (let row = 0; row < m; row++) {
      let sum = 0
      const rowOff = row * m
      for (let k = 0; k < m; k++) {
        sum += aOrig[rowOff + k]! * v[k * m + col]!
      }
      const diff = sum - lam * v[rowOff + col]!
      resSq += diff * diff
    }
  }
  diag.sort((x, y) => y - x)
  const eigs: number[] = []
  for (let i = 0; i < n; i++) {
    eigs.push(0.5 * (diag[2 * i]! + diag[2 * i + 1]!))
  }
  return { eigs, res: Math.sqrt(resSq) }
}

function entropyBitsFromEigs(eigs: readonly number[]): number {
  let h = 0
  for (const p of eigs) {
    if (p > 1e-15) {
      h -= p * Math.log2(p)
    }
  }
  return h
}

// =================================================================================================
// 1. PART 1: CONGRUENCE-COVER SYSTOLIC GROWTH AND SINGLE-SHOT 4D qLDPC THRESHOLD CROSSING
// =================================================================================================

export interface CongruenceRow {
  readonly prime: number
  readonly psl2Order: string
  readonly so5Order: string
  readonly o5Order: string
  readonly lnPsl2Order: number
  readonly lnO5Order: number
  readonly sharpWitnessDet: number
  readonly sharpWitnessAbsTrace: number
  readonly systoleLowerBoundSl2: number
  readonly systoleLowerBoundO41: number
  readonly ratioSl2: number
  readonly ratioO5: number
}

export interface O41WitnessP7 {
  readonly prime: number
  readonly isOrth: boolean
  readonly det: number
  readonly congruentModP: boolean
  readonly trace: number
  readonly traceModP2: number
  readonly translationLength: number
  readonly boundO41: number
  readonly boundSl2Spinor: number
  readonly beatsO41Bound: boolean
  readonly belowSl2SpinorBound: boolean
}

export function verifyO41WitnessP7(): O41WitnessP7 {
  const p = 7
  const m: readonly (readonly number[])[] = [
    [99, 70, 70, 0, 0],
    [70, 50, 49, 0, 0],
    [70, 49, 50, 0, 0],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 0, 1],
  ]
  const jDiag: readonly number[] = [-1, 1, 1, 1, 1]
  let isOrth = true
  for (let a = 0; a < 5; a++) {
    for (let b = 0; b < 5; b++) {
      let acc = 0
      for (let k = 0; k < 5; k++) {
        acc += m[k]![a]! * jDiag[k]! * m[k]![b]!
      }
      const expected = a === b ? jDiag[a]! : 0
      if (acc !== expected) isOrth = false
    }
  }
  const det =
    m[0]![0]! * (m[1]![1]! * m[2]![2]! - m[1]![2]! * m[2]![1]!) -
    m[0]![1]! * (m[1]![0]! * m[2]![2]! - m[1]![2]! * m[2]![0]!) +
    m[0]![2]! * (m[1]![0]! * m[2]![1]! - m[1]![1]! * m[2]![0]!)
  let congruentModP = true
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const diff = m[i]![j]! - (i === j ? 1 : 0)
      if (diff % p !== 0) congruentModP = false
    }
  }
  let trace = 0
  for (let i = 0; i < 5; i++) trace += m[i]![i]!
  const traceModP2 = ((trace % (p * p)) + p * p) % (p * p)
  const translationLength = Math.acosh(99)
  const boundO41 = Math.acosh((p * p + 2) / 2)
  const boundSl2Spinor = 2 * Math.acosh((p * p - 2) / 2)
  return {
    prime: 7,
    isOrth,
    det,
    congruentModP,
    trace,
    traceModP2,
    translationLength,
    boundO41,
    boundSl2Spinor,
    beatsO41Bound: translationLength >= boundO41,
    belowSl2SpinorBound: translationLength < boundSl2Spinor,
  }
}

export function computeCongruenceTower(primes: readonly number[] = [3, 5, 7, 11, 13, 17, 19, 23]): {
  readonly rows: CongruenceRow[]
  readonly minRatioSl2: number
  readonly minRatioO5: number
  readonly o41WitnessP7: O41WitnessP7
} {
  const rows: CongruenceRow[] = []
  let minRatioSl2 = Number.POSITIVE_INFINITY
  let minRatioO5 = Number.POSITIVE_INFINITY

  for (const p of primes) {
    const pb = BigInt(p)
    const p2 = pb * pb
    const p4 = p2 * p2
    const psl2 = (pb * (p2 - 1n)) / 2n
    const so5 = p4 * (p2 - 1n) * (p4 - 1n)
    const o5 = 2n * so5

    const lnPsl2Order = Math.log((p * (p * p - 1)) / 2)
    const lnO5Order =
      Math.log(2) + 4 * Math.log(p) + Math.log(p * p - 1) + Math.log(p ** 4 - 1)

    const m00 = 1 - p * p
    const m01 = -p
    const m10 = p
    const m11 = 1
    const sharpWitnessDet = m00 * m11 - m01 * m10
    const sharpWitnessAbsTrace = Math.abs(m00 + m11)

    const systoleLowerBoundSl2 = 2 * Math.acosh(sharpWitnessAbsTrace / 2)
    const systoleLowerBoundO41 = Math.acosh((p * p + 2) / 2)
    const ratioSl2 = systoleLowerBoundSl2 / lnPsl2Order
    const ratioO5 = systoleLowerBoundO41 / lnO5Order
    if (ratioSl2 < minRatioSl2) minRatioSl2 = ratioSl2
    if (ratioO5 < minRatioO5) minRatioO5 = ratioO5

    rows.push({
      prime: p,
      psl2Order: psl2.toString(),
      so5Order: so5.toString(),
      o5Order: o5.toString(),
      lnPsl2Order,
      lnO5Order,
      sharpWitnessDet,
      sharpWitnessAbsTrace,
      systoleLowerBoundSl2,
      systoleLowerBoundO41,
      ratioSl2,
      ratioO5,
    })
  }
  return { rows, minRatioSl2, minRatioO5, o41WitnessP7: verifyO41WitnessP7() }
}

type SparseRow = Array<readonly [number, number]>

export interface CssCodeComplex {
  readonly name: string
  readonly dimLabel: string
  readonly sideL: number
  readonly nData: number
  readonly kLogical: number
  readonly mZ: number
  readonly mX: number
  readonly rZ: number
  readonly hzRows: SparseRow[]
  readonly hzCols: SparseRow[]
  readonly mzRows: SparseRow[]
  readonly mzCols: SparseRow[]
  readonly lxRows: SparseRow[]
  readonly cssOrthViolations: number
  readonly metaOrthViolations: number
  readonly logicalOrthViolations: number
}

function verifySparseMulZeroMod3(aRows: readonly SparseRow[], bRows: readonly SparseRow[]): number {
  let maxCol = 0
  for (const row of bRows) {
    for (const [j] of row) {
      if (j > maxCol) maxCol = j
    }
  }
  const acc = new Uint8Array(maxCol + 1)
  const touched: number[] = []
  let violations = 0
  for (const row of aRows) {
    touched.length = 0
    for (const [k, aik] of row) {
      for (const [j, bkj] of bRows[k]!) {
        if (acc[j] === 0) touched.push(j)
        acc[j] = (acc[j]! + aik * bkj) % 3
      }
    }
    for (let i = 0; i < touched.length; i++) {
      const j = touched[i]!
      if (acc[j] !== 0) {
        violations++
        acc[j] = 0
      }
    }
  }
  return violations
}

function d4ToBasis(x: readonly [number, number, number, number]): [number, number, number, number] {
  const c0 = (x[0] + x[1] + x[2] + x[3]) / 2
  const c1 = x[0] - c0
  const c2 = -x[2] - x[3]
  const c3 = -x[3]
  return [c0, c1, c2, c3]
}

function cmpVec4(a: readonly [number, number, number, number], b: readonly [number, number, number, number]): number {
  for (let i = 0; i < 4; i++) {
    if (a[i]! !== b[i]!) return a[i]! - b[i]!
  }
  return 0
}

function sortVec4WithSign(
  ptsIn: readonly [number, number, number, number][],
): { sorted: [number, number, number, number][]; sign: number } {
  const pts = ptsIn.map((p) => [p[0], p[1], p[2], p[3]] as [number, number, number, number])
  let sign = 1
  for (let i = 0; i < pts.length; i++) {
    for (let j = 0; j < pts.length - 1 - i; j++) {
      if (cmpVec4(pts[j]!, pts[j + 1]!) > 0) {
        const tmp = pts[j]!
        pts[j] = pts[j + 1]!
        pts[j + 1] = tmp
        sign = -sign
      }
    }
  }
  return { sorted: pts, sign }
}

function encodeV(c: readonly [number, number, number, number], l: number): number {
  const c0 = remEuclid(c[0], l)
  const c1 = remEuclid(c[1], l)
  const c2 = remEuclid(c[2], l)
  const c3 = remEuclid(c[3], l)
  return ((c0 * l + c1) * l + c2) * l + c3
}

export function buildD43343Code(l: number): CssCodeComplex {
  const centers: readonly [number, number, number, number][] = [
    [2, 0, 0, 0],
    [1, 1, 1, 1],
    [1, 1, 1, -1],
  ]
  const axes: readonly (readonly [number, number, number, number][])[] = [
    [
      [2, 0, 0, 0],
      [0, 2, 0, 0],
      [0, 0, 2, 0],
      [0, 0, 0, 2],
    ],
    [
      [1, 1, 1, 1],
      [1, 1, -1, -1],
      [1, -1, 1, -1],
      [1, -1, -1, 1],
    ],
    [
      [1, 1, 1, -1],
      [1, 1, -1, 1],
      [1, -1, 1, 1],
      [-1, 1, 1, 1],
    ],
  ]

  const tetShapes = new Map<string, number>()
  const triShapes = new Map<string, number>()
  const edgeShapes = new Map<string, number>()

  type LocalBdy = Array<{ off: [number, number, number, number]; id: number; coeff: number }>
  const cellBdy: [LocalBdy, LocalBdy, LocalBdy] = [[], [], []]
  const tetBdyMap = new Map<number, LocalBdy>()
  const triBdyMap = new Map<number, LocalBdy>()
  const triShapeVecs = new Map<
    number,
    [[number, number, number, number], [number, number, number, number]]
  >()

  for (let t = 0; t < 3; t++) {
    const verts: [number, number, number, number][][] = []
    for (let a = 0; a < 4; a++) {
      const pair: [number, number, number, number][] = []
      for (let si = 0; si < 2; si++) {
        const s = si === 0 ? -1 : 1
        const x: [number, number, number, number] = [
          (centers[t]![0] + s * axes[t]![a]![0]) / 2,
          (centers[t]![1] + s * axes[t]![a]![1]) / 2,
          (centers[t]![2] + s * axes[t]![a]![2]) / 2,
          (centers[t]![3] + s * axes[t]![a]![3]) / 2,
        ]
        pair.push(d4ToBasis(x))
      }
      verts.push(pair)
    }

    for (let mask = 0; mask < 16; mask++) {
      const s0 = (mask >> 0) & 1
      const s1 = (mask >> 1) & 1
      const s2 = (mask >> 2) & 1
      const s3 = (mask >> 3) & 1
      const ori = (s0 + s1 + s2 + s3) % 2 === 0 ? 1 : -1
      const { sorted, sign: psign } = sortVec4WithSign([
        verts[0]![s0]!,
        verts[1]![s1]!,
        verts[2]![s2]!,
        verts[3]![s3]!,
      ])
      const anchor = sorted[0]!
      const rel: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [
          sorted[1]![0] - anchor[0],
          sorted[1]![1] - anchor[1],
          sorted[1]![2] - anchor[2],
          sorted[1]![3] - anchor[3],
        ],
        [
          sorted[2]![0] - anchor[0],
          sorted[2]![1] - anchor[1],
          sorted[2]![2] - anchor[2],
          sorted[2]![3] - anchor[3],
        ],
        [
          sorted[3]![0] - anchor[0],
          sorted[3]![1] - anchor[1],
          sorted[3]![2] - anchor[2],
          sorted[3]![3] - anchor[3],
        ],
      ]
      const tKey = `${rel[0].join(',')}|${rel[1].join(',')}|${rel[2].join(',')}`
      let tid = tetShapes.get(tKey)
      if (tid === undefined) {
        tid = tetShapes.size
        tetShapes.set(tKey, tid)
      }
      cellBdy[t]!.push({ off: anchor, id: tid, coeff: mod3(ori * psign) })

      if (!tetBdyMap.has(tid)) {
        const q: [number, number, number, number][] = [[0, 0, 0, 0], rel[0], rel[1], rel[2]]
        const tb: LocalBdy = []
        for (let omit = 0; omit < 4; omit++) {
          const signFace = omit % 2 === 0 ? 1 : -1
          const fpts: [number, number, number, number][] = []
          for (let j = 0; j < 4; j++) {
            if (j !== omit) fpts.push(q[j]!)
          }
          const fAnchor = fpts[0]!
          const fRel: [[number, number, number, number], [number, number, number, number]] = [
            [
              fpts[1]![0] - fAnchor[0],
              fpts[1]![1] - fAnchor[1],
              fpts[1]![2] - fAnchor[2],
              fpts[1]![3] - fAnchor[3],
            ],
            [
              fpts[2]![0] - fAnchor[0],
              fpts[2]![1] - fAnchor[1],
              fpts[2]![2] - fAnchor[2],
              fpts[2]![3] - fAnchor[3],
            ],
          ]
          const fKey = `${fRel[0].join(',')}|${fRel[1].join(',')}`
          let fid = triShapes.get(fKey)
          if (fid === undefined) {
            fid = triShapes.size
            triShapes.set(fKey, fid)
            triShapeVecs.set(fid, fRel)
          }
          tb.push({ off: fAnchor, id: fid, coeff: mod3(signFace) })

          if (!triBdyMap.has(fid)) {
            const fq: [number, number, number, number][] = [[0, 0, 0, 0], fRel[0], fRel[1]]
            const fb: LocalBdy = []
            for (let eOmit = 0; eOmit < 3; eOmit++) {
              const esign = eOmit % 2 === 0 ? 1 : -1
              const epts: [number, number, number, number][] = []
              for (let j = 0; j < 3; j++) {
                if (j !== eOmit) epts.push(fq[j]!)
              }
              const eAnchor = epts[0]!
              const eRel: [number, number, number, number] = [
                epts[1]![0] - eAnchor[0],
                epts[1]![1] - eAnchor[1],
                epts[1]![2] - eAnchor[2],
                epts[1]![3] - eAnchor[3],
              ]
              const eKey = eRel.join(',')
              let eid = edgeShapes.get(eKey)
              if (eid === undefined) {
                eid = edgeShapes.size
                edgeShapes.set(eKey, eid)
              }
              fb.push({ off: eAnchor, id: eid, coeff: mod3(esign) })
            }
            triBdyMap.set(fid, fb)
          }
        }
        tetBdyMap.set(tid, tb)
      }
    }
  }

  const nTetShapes = tetShapes.size
  const nTriShapes = triShapes.size
  const nEdgeShapes = edgeShapes.size
  const vCount = l * l * l * l
  const nData = nTriShapes * vCount
  const mZ = nTetShapes * vCount
  const mX = nEdgeShapes * vCount
  const rZ = 3 * vCount

  const hzRows: SparseRow[] = Array.from({ length: mZ }, () => [])
  const hzCols: SparseRow[] = Array.from({ length: nData }, () => [])
  const hxRows: SparseRow[] = Array.from({ length: mX }, () => [])
  const mzRows: SparseRow[] = Array.from({ length: rZ }, () => [])
  const mzCols: SparseRow[] = Array.from({ length: mZ }, () => [])
  const lxRows: SparseRow[] = Array.from({ length: 6 }, () => [])

  let coordIdx = 0
  for (let c0 = 0; c0 < l; c0++) {
    for (let c1 = 0; c1 < l; c1++) {
      for (let c2 = 0; c2 < l; c2++) {
        for (let c3 = 0; c3 < l; c3++) {
          const base: [number, number, number, number] = [c0, c1, c2, c3]
          for (let t = 0; t < 3; t++) {
            const metaId = coordIdx * 3 + t
            for (const item of cellBdy[t]!) {
              const vTet = encodeV(
                [
                  base[0] + item.off[0],
                  base[1] + item.off[1],
                  base[2] + item.off[2],
                  base[3] + item.off[3],
                ],
                l,
              )
              const zId = vTet * nTetShapes + item.id
              mzRows[metaId]!.push([zId, item.coeff])
              mzCols[zId]!.push([metaId, item.coeff])
            }
          }
          for (let tid = 0; tid < nTetShapes; tid++) {
            const zId = coordIdx * nTetShapes + tid
            for (const item of tetBdyMap.get(tid)!) {
              const vTri = encodeV(
                [
                  base[0] + item.off[0],
                  base[1] + item.off[1],
                  base[2] + item.off[2],
                  base[3] + item.off[3],
                ],
                l,
              )
              const fId = vTri * nTriShapes + item.id
              hzRows[zId]!.push([fId, item.coeff])
              hzCols[fId]!.push([zId, item.coeff])
            }
          }
          for (let fid = 0; fid < nTriShapes; fid++) {
            const fId = coordIdx * nTriShapes + fid
            for (const item of triBdyMap.get(fid)!) {
              const vEdge = encodeV(
                [
                  base[0] + item.off[0],
                  base[1] + item.off[1],
                  base[2] + item.off[2],
                  base[3] + item.off[3],
                ],
                l,
              )
              const eId = vEdge * nEdgeShapes + item.id
              hxRows[eId]!.push([fId, item.coeff])
            }
            const fRel = triShapeVecs.get(fid)!
            const alpha01 = [0, 0, 0, 0]
            const alpha12 = [0, 0, 0, 0]
            for (let a = 0; a < 4; a++) {
              const w1 = divEuclid(base[a]! + fRel[0][a]!, l)
              const w2 = divEuclid(base[a]! + fRel[1][a]!, l)
              alpha01[a] = w1
              alpha12[a] = w2 - w1
            }
            let pairIdx = 0
            for (let a = 0; a < 4; a++) {
              for (let b = a + 1; b < 4; b++) {
                const val = mod3(alpha01[a]! * alpha12[b]!)
                if (val !== 0) {
                  lxRows[pairIdx]!.push([fId, val])
                }
                pairIdx++
              }
            }
          }
          coordIdx++
        }
      }
    }
  }

  const cssOrthViolations = verifySparseMulZeroMod3(hxRows, hzCols)
  const metaOrthViolations = verifySparseMulZeroMod3(mzRows, hzRows)
  const lxCols: SparseRow[] = Array.from({ length: nData }, () => [])
  for (let li = 0; li < lxRows.length; li++) {
    for (const [fId, coeff] of lxRows[li]!) {
      lxCols[fId]!.push([li, coeff])
    }
  }
  const logicalOrthViolations = verifySparseMulZeroMod3(hzRows, lxCols)

  return {
    name: `d4_3343_L${l}`,
    dimLabel: '4D_D4_3343',
    sideL: l,
    nData,
    kLogical: 6,
    mZ,
    mX,
    rZ,
    hzRows,
    hzCols,
    mzRows,
    mzCols,
    lxRows,
    cssOrthViolations,
    metaOrthViolations,
    logicalOrthViolations,
  }
}

export function buildToric4dCode(l: number): CssCodeComplex {
  const vCount = l * l * l * l
  const nData = 6 * vCount
  const mZ = 4 * vCount
  const mX = 4 * vCount
  const rZ = vCount

  const pairId = (a: number, b: number): number => {
    if (a === 0 && b === 1) return 0
    if (a === 0 && b === 2) return 1
    if (a === 0 && b === 3) return 2
    if (a === 1 && b === 2) return 3
    if (a === 1 && b === 3) return 4
    return 5
  }
  const vid = (c: readonly [number, number, number, number]): number =>
    ((c[0] * l + c[1]) * l + c[2]) * l + c[3]
  const shift = (c: readonly [number, number, number, number], ax: number): number => {
    const nc: [number, number, number, number] = [c[0], c[1], c[2], c[3]]
    nc[ax] = (nc[ax]! + 1) % l
    return vid(nc)
  }

  const hzRows: SparseRow[] = Array.from({ length: mZ }, () => [])
  const hzCols: SparseRow[] = Array.from({ length: nData }, () => [])
  const hxRows: SparseRow[] = Array.from({ length: mX }, () => [])
  const mzRows: SparseRow[] = Array.from({ length: rZ }, () => [])
  const mzCols: SparseRow[] = Array.from({ length: mZ }, () => [])
  const lxRows: SparseRow[] = Array.from({ length: 6 }, () => [])

  for (let c0 = 0; c0 < l; c0++) {
    for (let c1 = 0; c1 < l; c1++) {
      for (let c2 = 0; c2 < l; c2++) {
        for (let c3 = 0; c3 < l; c3++) {
          const c: [number, number, number, number] = [c0, c1, c2, c3]
          const v = vid(c)
          for (let d = 0; d < 4; d++) {
            const sD = d % 2 === 0 ? 1 : -1
            const zPos = shift(c, d) * 4 + d
            const zNeg = v * 4 + d
            const cp = mod3(sD)
            const cn = mod3(-sD)
            mzRows[v]!.push([zPos, cp])
            mzCols[zPos]!.push([v, cp])
            mzRows[v]!.push([zNeg, cn])
            mzCols[zNeg]!.push([v, cn])
          }
          for (let d = 0; d < 4; d++) {
            const zId = v * 4 + d
            const rem: number[] = []
            for (let ax = 0; ax < 4; ax++) {
              if (ax !== d) rem.push(ax)
            }
            for (let k = 0; k < 3; k++) {
              const sK = k % 2 === 0 ? 1 : -1
              const axStep = rem[k]!
              const p0 = k === 0 ? rem[1]! : rem[0]!
              const p1 = k === 2 ? rem[1]! : rem[2]!
              const pid = pairId(p0, p1)
              const fPos = shift(c, axStep) * 6 + pid
              const fNeg = v * 6 + pid
              const cp = mod3(sK)
              const cn = mod3(-sK)
              hzRows[zId]!.push([fPos, cp])
              hzCols[fPos]!.push([zId, cp])
              hzRows[zId]!.push([fNeg, cn])
              hzCols[fNeg]!.push([zId, cn])
            }
          }
          for (let a = 0; a < 4; a++) {
            for (let b = a + 1; b < 4; b++) {
              const pid = pairId(a, b)
              const fId = v * 6 + pid
              hxRows[shift(c, a) * 4 + b]!.push([fId, 1])
              hxRows[v * 4 + b]!.push([fId, 2])
              hxRows[shift(c, b) * 4 + a]!.push([fId, 2])
              hxRows[v * 4 + a]!.push([fId, 1])
              if (c[a] === 0 && c[b] === 0) {
                lxRows[pid]!.push([fId, 1])
              }
            }
          }
        }
      }
    }
  }

  const cssOrthViolations = verifySparseMulZeroMod3(hxRows, hzCols)
  const metaOrthViolations = verifySparseMulZeroMod3(mzRows, hzRows)
  const lxCols: SparseRow[] = Array.from({ length: nData }, () => [])
  for (let li = 0; li < lxRows.length; li++) {
    for (const [fId, coeff] of lxRows[li]!) {
      lxCols[fId]!.push([li, coeff])
    }
  }
  const logicalOrthViolations = verifySparseMulZeroMod3(hzRows, lxCols)

  return {
    name: `toric4d_L${l}`,
    dimLabel: '4D_Hypercubic_4334',
    sideL: l,
    nData,
    kLogical: 6,
    mZ,
    mX,
    rZ,
    hzRows,
    hzCols,
    mzRows,
    mzCols,
    lxRows,
    cssOrthViolations,
    metaOrthViolations,
    logicalOrthViolations,
  }
}

export function buildMraCompactCode(): CssCodeComplex {
  const vIdMap = new Map<string, number>()
  let vCount = 0
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      vIdMap.set(`0:${x}:${y}`, vCount++)
    }
  }
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      if (x <= 1 && y <= 1) {
        vIdMap.set(`1:${x}:${y}`, vIdMap.get(`0:${x}:${y}`)!)
      } else {
        vIdMap.set(`1:${x}:${y}`, vCount++)
      }
    }
  }

  const edgeMap = new Map<string, number>()
  const edges: Array<readonly [number, number]> = []
  const getEdge = (u: number, v: number): readonly [number, number] => {
    if (u < v) {
      const k = `${u}:${v}`
      let id = edgeMap.get(k)
      if (id === undefined) {
        id = edges.length
        edges.push([u, v])
        edgeMap.set(k, id)
      }
      return [id, 1]
    }
    const k = `${v}:${u}`
    let id = edgeMap.get(k)
    if (id === undefined) {
      id = edges.length
      edges.push([v, u])
      edgeMap.set(k, id)
    }
    return [id, -1]
  }

  const faceBdy: Array<Array<readonly [number, number]>> = []
  for (let copy = 0; copy < 2; copy++) {
    const ori = copy === 0 ? 1 : -1
    for (let x = 0; x < 3; x++) {
      for (let y = 0; y < 3; y++) {
        if (x === 0 && y === 0) continue
        const v00 = vIdMap.get(`${copy}:${x}:${y}`)!
        const v10 = vIdMap.get(`${copy}:${(x + 1) % 3}:${y}`)!
        const v11 = vIdMap.get(`${copy}:${(x + 1) % 3}:${(y + 1) % 3}`)!
        const v01 = vIdMap.get(`${copy}:${x}:${(y + 1) % 3}`)!
        const loopE = [
          getEdge(v00, v10),
          getEdge(v10, v11),
          getEdge(v11, v01),
          getEdge(v01, v00),
        ]
        faceBdy.push(loopE.map(([eid, s]) => [eid, s * ori] as const))
      }
    }
  }

  const eCount = edges.length
  const fCount = faceBdy.length
  const cocycles1: number[][] = Array.from({ length: 4 }, () => new Array<number>(eCount).fill(0))
  for (let copy = 0; copy < 2; copy++) {
    for (let y = 0; y < 3; y++) {
      const u = vIdMap.get(`${copy}:2:${y}`)!
      const v = vIdMap.get(`${copy}:0:${y}`)!
      const [eid, s] = u < v ? [edgeMap.get(`${u}:${v}`)!, 1] : [edgeMap.get(`${v}:${u}`)!, -1]
      cocycles1[copy * 2]![eid] = s
    }
    for (let x = 0; x < 3; x++) {
      const u = vIdMap.get(`${copy}:${x}:2`)!
      const v = vIdMap.get(`${copy}:${x}:0`)!
      const [eid, s] = u < v ? [edgeMap.get(`${u}:${v}`)!, 1] : [edgeMap.get(`${v}:${u}`)!, -1]
      cocycles1[copy * 2 + 1]![eid] = s
    }
  }

  const c1VeOff = eCount * vCount
  const c2EeOff = fCount * vCount
  const c2VfOff = c2EeOff + eCount * eCount
  const c3EfOff = fCount * eCount

  const nData = c2VfOff + vCount * fCount
  const mZ = c3EfOff + eCount * fCount
  const mX = c1VeOff + vCount * eCount
  const rZ = fCount * fCount

  const hzRows: SparseRow[] = Array.from({ length: mZ }, () => [])
  const hzCols: SparseRow[] = Array.from({ length: nData }, () => [])
  const hxRows: SparseRow[] = Array.from({ length: mX }, () => [])
  const mzRows: SparseRow[] = Array.from({ length: rZ }, () => [])
  const mzCols: SparseRow[] = Array.from({ length: mZ }, () => [])

  for (let f1 = 0; f1 < fCount; f1++) {
    for (let f2 = 0; f2 < fCount; f2++) {
      const hId = f1 * fCount + f2
      for (const [e1, s1] of faceBdy[f1]!) {
        const zId = c3EfOff + e1 * fCount + f2
        const c = mod3(s1)
        mzRows[hId]!.push([zId, c])
        mzCols[zId]!.push([hId, c])
      }
      for (const [e2, s2] of faceBdy[f2]!) {
        const zId = f1 * eCount + e2
        const c = mod3(s2)
        mzRows[hId]!.push([zId, c])
        mzCols[zId]!.push([hId, c])
      }
    }
  }

  for (let f1 = 0; f1 < fCount; f1++) {
    for (let e2 = 0; e2 < eCount; e2++) {
      const zId = f1 * eCount + e2
      for (const [e1, s1] of faceBdy[f1]!) {
        const dId = c2EeOff + e1 * eCount + e2
        const c = mod3(s1)
        hzRows[zId]!.push([dId, c])
        hzCols[dId]!.push([zId, c])
      }
      const [u2, v2] = edges[e2]!
      const dV = f1 * vCount + v2
      const dU = f1 * vCount + u2
      hzRows[zId]!.push([dV, 1])
      hzCols[dV]!.push([zId, 1])
      hzRows[zId]!.push([dU, 2])
      hzCols[dU]!.push([zId, 2])
    }
  }
  for (let e1 = 0; e1 < eCount; e1++) {
    const [u1, v1] = edges[e1]!
    for (let f2 = 0; f2 < fCount; f2++) {
      const zId = c3EfOff + e1 * fCount + f2
      const dV = c2VfOff + v1 * fCount + f2
      const dU = c2VfOff + u1 * fCount + f2
      hzRows[zId]!.push([dV, 1])
      hzCols[dV]!.push([zId, 1])
      hzRows[zId]!.push([dU, 2])
      hzCols[dU]!.push([zId, 2])
      for (const [e2, s2] of faceBdy[f2]!) {
        const dId = c2EeOff + e1 * eCount + e2
        const c = mod3(-s2)
        hzRows[zId]!.push([dId, c])
        hzCols[dId]!.push([zId, c])
      }
    }
  }

  for (let f1 = 0; f1 < fCount; f1++) {
    for (let v2 = 0; v2 < vCount; v2++) {
      const dId = f1 * vCount + v2
      for (const [e1, s1] of faceBdy[f1]!) {
        hxRows[e1 * vCount + v2]!.push([dId, mod3(s1)])
      }
    }
  }
  for (let e1 = 0; e1 < eCount; e1++) {
    const [u1, v1] = edges[e1]!
    for (let e2 = 0; e2 < eCount; e2++) {
      const [u2, v2] = edges[e2]!
      const dId = c2EeOff + e1 * eCount + e2
      hxRows[c1VeOff + v1 * eCount + e2]!.push([dId, 1])
      hxRows[c1VeOff + u1 * eCount + e2]!.push([dId, 2])
      hxRows[e1 * vCount + v2]!.push([dId, 2])
      hxRows[e1 * vCount + u2]!.push([dId, 1])
    }
  }
  for (let v1 = 0; v1 < vCount; v1++) {
    for (let f2 = 0; f2 < fCount; f2++) {
      const dId = c2VfOff + v1 * fCount + f2
      for (const [e2, s2] of faceBdy[f2]!) {
        hxRows[c1VeOff + v1 * eCount + e2]!.push([dId, mod3(s2)])
      }
    }
  }

  const lxRows: SparseRow[] = []
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      const row: SparseRow = []
      for (let e1 = 0; e1 < eCount; e1++) {
        const ca = cocycles1[a]![e1]!
        if (ca === 0) continue
        for (let e2 = 0; e2 < eCount; e2++) {
          const cb = cocycles1[b]![e2]!
          if (cb === 0) continue
          row.push([c2EeOff + e1 * eCount + e2, mod3(ca * cb)])
        }
      }
      lxRows.push(row)
    }
  }
  const r1: SparseRow = []
  for (let v2 = 0; v2 < vCount; v2++) r1.push([v2, 1])
  lxRows.push(r1)
  const r2: SparseRow = []
  for (let v1 = 0; v1 < vCount; v1++) r2.push([c2VfOff + v1 * fCount, 1])
  lxRows.push(r2)

  const cssOrthViolations = verifySparseMulZeroMod3(hxRows, hzCols)
  const metaOrthViolations = verifySparseMulZeroMod3(mzRows, hzRows)
  const lxCols: SparseRow[] = Array.from({ length: nData }, () => [])
  for (let li = 0; li < lxRows.length; li++) {
    for (const [fId, coeff] of lxRows[li]!) {
      lxCols[fId]!.push([li, coeff])
    }
  }
  const logicalOrthViolations = verifySparseMulZeroMod3(hzRows, lxCols)

  return {
    name: 'mra_compact',
    dimLabel: '4D_M_RA_Compact',
    sideL: 3,
    nData,
    kLogical: 18,
    mZ,
    mX,
    rZ,
    hzRows,
    hzCols,
    mzRows,
    mzCols,
    lxRows,
    cssOrthViolations,
    metaOrthViolations,
    logicalOrthViolations,
  }
}

export function buildToric2dCode(l: number): CssCodeComplex {
  const nData = 2 * l * l
  const mZ = l * l
  const mX = l * l
  const hzRows: SparseRow[] = Array.from({ length: mZ }, () => [])
  const hzCols: SparseRow[] = Array.from({ length: nData }, () => [])
  const hxRows: SparseRow[] = Array.from({ length: mX }, () => [])
  const lxRows: SparseRow[] = [[], []]

  const hEdge = (x: number, y: number): number => (x * l + y) * 2
  const vEdge = (x: number, y: number): number => (x * l + y) * 2 + 1

  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      const p = x * l + y
      const eBot = hEdge(x, y)
      const eRight = vEdge((x + 1) % l, y)
      const eTop = hEdge(x, (y + 1) % l)
      const eLeft = vEdge(x, y)
      for (const [e, c] of [
        [eBot, 1],
        [eRight, 1],
        [eTop, 2],
        [eLeft, 2],
      ] as const) {
        hzRows[p]!.push([e, c])
        hzCols[e]!.push([p, c])
      }
      hxRows[p]!.push([eBot, 1])
      hxRows[p]!.push([hEdge((x + l - 1) % l, y), 2])
      hxRows[p]!.push([eLeft, 1])
      hxRows[p]!.push([vEdge(x, (y + l - 1) % l), 2])
    }
  }
  for (let y = 0; y < l; y++) lxRows[0]!.push([hEdge(0, y), 1])
  for (let x = 0; x < l; x++) lxRows[1]!.push([vEdge(x, 0), 1])

  const cssOrthViolations = verifySparseMulZeroMod3(hxRows, hzCols)
  const lxCols: SparseRow[] = Array.from({ length: nData }, () => [])
  for (let li = 0; li < lxRows.length; li++) {
    for (const [eId, coeff] of lxRows[li]!) {
      lxCols[eId]!.push([li, coeff])
    }
  }
  const logicalOrthViolations = verifySparseMulZeroMod3(hzRows, lxCols)

  return {
    name: `toric2d_L${l}`,
    dimLabel: '2D_Toric_Control',
    sideL: l,
    nData,
    kLogical: 2,
    mZ,
    mX,
    rZ: 0,
    hzRows,
    hzCols,
    mzRows: [],
    mzCols: [],
    lxRows,
    cssOrthViolations,
    metaOrthViolations: 0,
    logicalOrthViolations,
  }
}

interface SingleShotScratch {
  readonly mHat: Uint8Array
  readonly metaSyn: Uint8Array
  readonly visited: Uint32Array
  readonly parentR: Int32Array
  readonly parentZ: Int32Array
  bfsStamp: number
  readonly syn1: Uint8Array
  readonly eHat1: Uint8Array
  readonly seenQ1: Uint32Array
  seenStamp1: number
  readonly visitedZ1: Uint32Array
  visZStamp1: number
  readonly syn2: Uint8Array
  readonly eHat2: Uint8Array
  readonly seenQ2: Uint32Array
  seenStamp2: number
  readonly visitedZ2: Uint32Array
  visZStamp2: number
  readonly syn2d: Uint8Array
  readonly eHat2d: Uint8Array
}

function makeSingleShotScratch(code: CssCodeComplex): SingleShotScratch {
  return {
    mHat: new Uint8Array(code.mZ),
    metaSyn: new Uint8Array(code.rZ),
    visited: new Uint32Array(code.rZ),
    parentR: new Int32Array(code.rZ),
    parentZ: new Int32Array(code.rZ),
    bfsStamp: 0,
    syn1: new Uint8Array(code.mZ),
    eHat1: new Uint8Array(code.nData),
    seenQ1: new Uint32Array(code.nData),
    seenStamp1: 0,
    visitedZ1: new Uint32Array(code.mZ),
    visZStamp1: 0,
    syn2: new Uint8Array(code.mZ),
    eHat2: new Uint8Array(code.nData),
    seenQ2: new Uint32Array(code.nData),
    seenStamp2: 0,
    visitedZ2: new Uint32Array(code.mZ),
    visZStamp2: 0,
    syn2d: new Uint8Array(code.mZ),
    eHat2d: new Uint8Array(code.nData),
  }
}

function repairMetaSyndrome(
  code: CssCodeComplex,
  sNoisy: Uint8Array,
  disableMeta = false,
  scratch?: SingleShotScratch,
): Uint8Array {
  const mHat = scratch ? scratch.mHat : new Uint8Array(code.mZ)
  if (scratch) mHat.fill(0)
  if (code.rZ === 0 || disableMeta) return mHat

  const metaSyn = scratch ? scratch.metaSyn : new Uint8Array(code.rZ)
  let activeMeta: number[] = []
  for (let r = 0; r < code.rZ; r++) {
    let acc = 0
    for (const [z, c] of code.mzRows[r]!) {
      const sz = sNoisy[z]!
      if (sz !== 0) acc = (acc + c * sz) % 3
    }
    metaSyn[r] = acc
    if (acc !== 0) activeMeta.push(r)
  }
  if (activeMeta.length === 0) return mHat

  let changed = true
  while (changed) {
    changed = false
    const nextActive: number[] = []
    for (const r of activeMeta) {
      if (metaSyn[r] === 0) continue
      let paired = false
      for (const [z, cR] of code.mzRows[r]!) {
        const col = code.mzCols[z]!
        if (col.length !== 2) continue
        const [otherR, cO] = col[0]![0] === r ? col[1]! : col[0]!
        if (metaSyn[otherR] === 0) continue
        for (let delta = 1; delta <= 2; delta++) {
          const nr = (metaSyn[r]! + 3 - ((cR * delta) % 3)) % 3
          const no = (metaSyn[otherR]! + 3 - ((cO * delta) % 3)) % 3
          if (nr === 0 && no === 0) {
            metaSyn[r] = 0
            metaSyn[otherR] = 0
            mHat[z] = (mHat[z]! + delta) % 3
            changed = true
            paired = true
            break
          }
        }
        if (paired) break
      }
      if (!paired && metaSyn[r] !== 0) nextActive.push(r)
    }
    activeMeta = nextActive
  }

  const visited = scratch ? scratch.visited : new Uint32Array(code.rZ)
  const parentR = scratch ? scratch.parentR : new Int32Array(code.rZ)
  const parentZ = scratch ? scratch.parentZ : new Int32Array(code.rZ)
  let bfsStamp = scratch ? scratch.bfsStamp : 0

  for (const src of activeMeta) {
    if (metaSyn[src] === 0) continue
    bfsStamp++
    if (bfsStamp === 0xffffffff) {
      visited.fill(0)
      bfsStamp = 1
    }
    const qU: number[] = [src]
    const qD: number[] = [0]
    visited[src] = bfsStamp
    let head = 0
    let target = -1

    while (head < qU.length) {
      const u = qU[head]!
      const dist = qD[head]!
      head++
      if (dist >= 4) continue
      for (const [z] of code.mzRows[u]!) {
        const col = code.mzCols[z]!
        if (col.length !== 2) continue
        const v = col[0]![0] === u ? col[1]![0] : col[0]![0]
        if (visited[v] === bfsStamp) continue
        visited[v] = bfsStamp
        parentR[v] = u
        parentZ[v] = z
        if (metaSyn[v] !== 0) {
          target = v
          break
        }
        qU.push(v)
        qD.push(dist + 1)
      }
      if (target >= 0) break
    }

    if (target >= 0) {
      const pathZ: number[] = []
      const pathU: number[] = []
      let cur = target
      while (cur !== src) {
        pathZ.push(parentZ[cur]!)
        pathU.push(parentR[cur]!)
        cur = parentR[cur]!
      }
      pathZ.reverse()
      pathU.reverse()
      for (let i = 0; i < pathZ.length; i++) {
        const u = pathU[i]!
        const z = pathZ[i]!
        const col = code.mzCols[z]!
        const [cU, v, cV] =
          col[0]![0] === u ? [col[0]![1], col[1]![0], col[1]![1]] : [col[1]![1], col[0]![0], col[0]![1]]
        const delta = (metaSyn[u]! * cU) % 3
        if (delta !== 0) {
          metaSyn[u] = (metaSyn[u]! + 3 - ((cU * delta) % 3)) % 3
          metaSyn[v] = (metaSyn[v]! + 3 - ((cV * delta) % 3)) % 3
          mHat[z] = (mHat[z]! + delta) % 3
        }
      }
    }
  }
  if (scratch) scratch.bfsStamp = bfsStamp
  return mHat
}

function solveGf3Linear(
  rows: number,
  cols: number,
  mat: Uint8Array[],
  rhs: Uint8Array,
): Uint8Array | null {
  const pivotColForRow = new Int32Array(rows).fill(-1)
  let r = 0
  for (let c = 0; c < cols; c++) {
    if (r >= rows) break
    let piv = -1
    for (let i = r; i < rows; i++) {
      if (mat[i]![c] !== 0) {
        piv = i
        break
      }
    }
    if (piv < 0) continue
    if (piv !== r) {
      const tmpRow = mat[piv]!
      mat[piv] = mat[r]!
      mat[r] = tmpRow
      const tmpRhs = rhs[piv]!
      rhs[piv] = rhs[r]!
      rhs[r] = tmpRhs
    }
    const rowR = mat[r]!
    if (rowR[c] === 2) {
      for (let j = c; j < cols; j++) rowR[j] = (rowR[j]! * 2) % 3
      rhs[r] = (rhs[r]! * 2) % 3
    }
    for (let i = 0; i < rows; i++) {
      if (i === r) continue
      const rowI = mat[i]!
      const factor = rowI[c]!
      if (factor !== 0) {
        for (let j = c; j < cols; j++) {
          const v = rowR[j]!
          if (v !== 0) {
            rowI[j] = (rowI[j]! + 3 - ((factor * v) % 3)) % 3
          }
        }
        rhs[i] = (rhs[i]! + 3 - ((factor * rhs[r]!) % 3)) % 3
      }
    }
    pivotColForRow[r] = c
    r++
  }
  for (let i = r; i < rows; i++) {
    if (rhs[i] !== 0) return null
  }
  const x = new Uint8Array(cols)
  for (let i = 0; i < r; i++) {
    const pc = pivotColForRow[i]!
    if (pc >= 0) x[pc] = rhs[i]!
  }
  return x
}

function decode2dToricBfs(
  code: CssCodeComplex,
  sTarget: Uint8Array,
  routeStrayToOrigin: boolean,
  scratch?: SingleShotScratch,
): { eHat: Uint8Array; synWt: number } {
  const l = code.sideL
  const hEdge = (x: number, y: number): number => (x * l + y) * 2
  const vEdge = (x: number, y: number): number => (x * l + y) * 2 + 1

  const syn = scratch ? scratch.syn2d : new Uint8Array(code.mZ)
  syn.set(sTarget)
  const eHat = scratch ? scratch.eHat2d : new Uint8Array(code.nData)
  if (scratch) eHat.fill(0)

  const applyStep = (cur: number, next: number, edge: number, cCur: number, cNext: number): void => {
    const delta = (syn[cur]! * cCur) % 3
    if (delta !== 0) {
      syn[cur] = (syn[cur]! + 3 - ((cCur * delta) % 3)) % 3
      syn[next] = (syn[next]! + 3 - ((cNext * delta) % 3)) % 3
      eHat[edge] = (eHat[edge]! + delta) % 3
    }
  }

  for (;;) {
    const active: number[] = []
    for (let p = 0; p < code.mZ; p++) {
      if (syn[p] !== 0) active.push(p)
    }
    if (active.length < 2) break

    let bestDist = Number.MAX_SAFE_INTEGER
    let bestNeutral = 2
    let bestU = 0
    let bestV = 0
    for (let i = 0; i < active.length; i++) {
      const u = active[i]!
      const xu = Math.floor(u / l)
      const yu = u % l
      for (let j = i + 1; j < active.length; j++) {
        const v = active[j]!
        const xv = Math.floor(v / l)
        const yv = v % l
        const dxPos = (xv + l - xu) % l
        const dxNeg = (xu + l - xv) % l
        const dyPos = (yv + l - yu) % l
        const dyNeg = (yu + l - yv) % l
        const dist = Math.min(dxPos, dxNeg) + Math.min(dyPos, dyNeg)
        const neutral = (syn[u]! + syn[v]!) % 3 === 0 ? 0 : 1
        if (dist < bestDist || (dist === bestDist && neutral < bestNeutral)) {
          bestDist = dist
          bestNeutral = neutral
          bestU = u
          bestV = v
        }
      }
    }

    let x = Math.floor(bestU / l)
    let y = bestU % l
    const xv = Math.floor(bestV / l)
    const yv = bestV % l
    const dxPos = (xv + l - x) % l
    const dxNeg = (x + l - xv) % l
    if (dxPos <= dxNeg) {
      for (let step = 0; step < dxPos; step++) {
        const nx = (x + 1) % l
        applyStep(x * l + y, nx * l + y, vEdge(nx, y), 1, 2)
        x = nx
      }
    } else {
      for (let step = 0; step < dxNeg; step++) {
        const nx = (x + l - 1) % l
        applyStep(x * l + y, nx * l + y, vEdge(x, y), 2, 1)
        x = nx
      }
    }
    const dyPos = (yv + l - y) % l
    const dyNeg = (y + l - yv) % l
    if (dyPos <= dyNeg) {
      for (let step = 0; step < dyPos; step++) {
        const ny = (y + 1) % l
        applyStep(x * l + y, x * l + ny, hEdge(x, ny), 2, 1)
        y = ny
      }
    } else {
      for (let step = 0; step < dyNeg; step++) {
        const ny = (y + l - 1) % l
        applyStep(x * l + y, x * l + ny, hEdge(x, y), 1, 2)
        y = ny
      }
    }
  }

  if (routeStrayToOrigin) {
    let stray = -1
    for (let p = 0; p < code.mZ; p++) {
      if (syn[p] !== 0) {
        stray = p
        break
      }
    }
    if (stray >= 0) {
      let x = Math.floor(stray / l)
      let y = stray % l
      while (x > 0) {
        const nx = x - 1
        applyStep(x * l + y, nx * l + y, vEdge(x, y), 2, 1)
        x = nx
      }
      while (y > 0) {
        const ny = y - 1
        applyStep(x * l + y, x * l + ny, hEdge(x, y), 1, 2)
        y = ny
      }
    }
  }

  let synWt = 0
  for (let p = 0; p < code.mZ; p++) {
    if (syn[p] !== 0) synWt++
  }
  return { eHat, synWt }
}

function decodeHzSparse(
  code: CssCodeComplex,
  sTarget: Uint8Array,
  maxSweeps: number,
  useClusterRref: boolean,
  scratch?: SingleShotScratch,
  slot: 1 | 2 = 1,
): { eHat: Uint8Array; synWt: number } {
  const syn = scratch ? (slot === 1 ? scratch.syn1 : scratch.syn2) : new Uint8Array(code.mZ)
  syn.set(sTarget)
  let synWt = 0
  let activeChecks: number[] = []
  for (let z = 0; z < code.mZ; z++) {
    if (syn[z] !== 0) {
      synWt++
      activeChecks.push(z)
    }
  }
  const eHat = scratch ? (slot === 1 ? scratch.eHat1 : scratch.eHat2) : new Uint8Array(code.nData)
  if (scratch) eHat.fill(0)
  if (synWt === 0) return { eHat, synWt: 0 }

  const seenQ = scratch ? (slot === 1 ? scratch.seenQ1 : scratch.seenQ2) : new Uint32Array(code.nData)
  let stamp = scratch ? (slot === 1 ? scratch.seenStamp1 : scratch.seenStamp2) : 0

  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    if (synWt === 0) break
    stamp++
    if (stamp === 0xffffffff) {
      seenQ.fill(0)
      stamp = 1
    }
    const candQ: number[] = []
    for (const z of activeChecks) {
      if (syn[z] === 0) continue
      for (const [q] of code.hzRows[z]!) {
        if (seenQ[q] !== stamp) {
          seenQ[q] = stamp
          candQ.push(q)
        }
      }
    }
    candQ.sort((a, b) => a - b)
    let anyFlip = false
    const nextActive: number[] = []
    for (const q of candQ) {
      const col = code.hzCols[q]!
      let bestDelta = 0
      let bestGain = 0
      for (let delta = 1; delta <= 2; delta++) {
        let gain = 0
        for (const [z, c] of col) {
          const oldV = syn[z]!
          const newV = (oldV + 3 - ((c * delta) % 3)) % 3
          if (oldV !== 0 && newV === 0) gain++
          else if (oldV === 0 && newV !== 0) gain--
        }
        if (gain > bestGain) {
          bestGain = gain
          bestDelta = delta
        }
      }
      if (bestDelta !== 0) {
        eHat[q] = (eHat[q]! + bestDelta) % 3
        for (const [z, c] of col) {
          const oldV = syn[z]!
          const newV = (oldV + 3 - ((c * bestDelta) % 3)) % 3
          syn[z] = newV
          if (oldV !== 0 && newV === 0) synWt--
          else if (oldV === 0 && newV !== 0) {
            synWt++
            nextActive.push(z)
          }
        }
        anyFlip = true
      }
    }
    if (!anyFlip) break
    for (const z of activeChecks) {
      if (syn[z] !== 0) nextActive.push(z)
    }
    activeChecks = nextActive
  }
  if (scratch) {
    if (slot === 1) scratch.seenStamp1 = stamp
    else scratch.seenStamp2 = stamp
  }

  if (synWt === 0 || !useClusterRref || synWt > 128) return { eHat, synWt }

  if (code.rZ === 0) {
    const { eHat: e2d, synWt: remWt } = decode2dToricBfs(code, syn, false, scratch)
    for (let q = 0; q < code.nData; q++) {
      eHat[q] = (eHat[q]! + e2d[q]!) % 3
    }
    return { eHat, synWt: remWt }
  }

  const visitedZ = scratch ? (slot === 1 ? scratch.visitedZ1 : scratch.visitedZ2) : new Uint32Array(code.mZ)
  let visStamp = scratch ? (slot === 1 ? scratch.visZStamp1 : scratch.visZStamp2) : 0
  visStamp++
  if (visStamp === 0xffffffff) {
    visitedZ.fill(0)
    visStamp = 1
  }
  if (scratch) {
    if (slot === 1) scratch.visZStamp1 = visStamp
    else scratch.visZStamp2 = visStamp
  }
  for (let seedZ = 0; seedZ < code.mZ; seedZ++) {
    if (visitedZ[seedZ] === visStamp || syn[seedZ] === 0) continue
    const compZ: number[] = [seedZ]
    visitedZ[seedZ] = visStamp
    let head = 0
    while (head < compZ.length && compZ.length <= 64) {
      const z = compZ[head++]!
      if (code.mzCols.length > 0) {
        for (const [r] of code.mzCols[z]!) {
          for (const [z2] of code.mzRows[r]!) {
            if (syn[z2] !== 0 && visitedZ[z2] !== visStamp) {
              visitedZ[z2] = visStamp
              compZ.push(z2)
            }
          }
        }
      }
      for (const [q] of code.hzRows[z]!) {
        for (const [z2] of code.hzCols[q]!) {
          if (syn[z2] !== 0 && visitedZ[z2] !== visStamp) {
            visitedZ[z2] = visStamp
            compZ.push(z2)
          }
        }
      }
    }
    if (compZ.length > 64) continue

    const qSet = new Map<number, number>()
    const qList: number[] = []
    for (const z of compZ) {
      for (const [q] of code.hzRows[z]!) {
        if (!qSet.has(q)) {
          qSet.set(q, qList.length)
          qList.push(q)
        }
      }
    }

    for (let expandStep = 0; expandStep < 2; expandStep++) {
      if (expandStep === 1 && code.mzCols.length > 0) {
        const touchedSet = new Set<number>()
        for (const z of compZ) {
          for (const [r] of code.mzCols[z]!) touchedSet.add(r)
        }
        const touchedSorted = Array.from(touchedSet).sort((a, b) => a - b)
        for (const r of touchedSorted) {
          for (const [z2] of code.mzRows[r]!) {
            for (const [q2] of code.hzRows[z2]!) {
              if (qList.length >= 220) break
              if (!qSet.has(q2)) {
                qSet.set(q2, qList.length)
                qList.push(q2)
              }
            }
          }
        }
      }
      if (qList.length > 220) break

      const zSet = new Map<number, number>()
      const zList: number[] = []
      for (const z of compZ) {
        if (!zSet.has(z)) {
          zSet.set(z, zList.length)
          zList.push(z)
        }
      }
      for (const q of qList) {
        for (const [z] of code.hzCols[q]!) {
          if (!zSet.has(z)) {
            zSet.set(z, zList.length)
            zList.push(z)
          }
        }
      }
      if (zList.length > 260) break

      const rows = zList.length
      const cols = qList.length
      const mat = Array.from({ length: rows }, () => new Uint8Array(cols))
      const rhs = new Uint8Array(rows)
      for (let ri = 0; ri < rows; ri++) {
        const z = zList[ri]!
        rhs[ri] = syn[z]!
        for (const [q, c] of code.hzRows[z]!) {
          const ci = qSet.get(q)
          if (ci !== undefined) {
            mat[ri]![ci] = (mat[ri]![ci]! + c) % 3
          }
        }
      }
      const sol = solveGf3Linear(rows, cols, mat, rhs)
      if (sol !== null) {
        for (let ci = 0; ci < cols; ci++) {
          const val = sol[ci]!
          if (val !== 0) {
            const q = qList[ci]!
            eHat[q] = (eHat[q]! + val) % 3
            for (const [z, c] of code.hzCols[q]!) {
              const oldV = syn[z]!
              const newV = (oldV + 3 - ((c * val) % 3)) % 3
              syn[z] = newV
              if (oldV !== 0 && newV === 0) synWt--
              else if (oldV === 0 && newV !== 0) synWt++
            }
          }
        }
        break
      }
    }
  }
  return { eHat, synWt }
}

export interface SingleShotPoint {
  readonly pNoise: number
  readonly trials: number
  readonly failures: number
  readonly failRate: number
  readonly wilsonLow: number
  readonly wilsonHigh: number
  readonly meanResidualMeasRate: number
}

export interface SingleShotCodeReport {
  readonly name: string
  readonly dimLabel: string
  readonly sideL: number
  readonly nData: number
  readonly kLogical: number
  readonly mZ: number
  readonly mX: number
  readonly rZ: number
  readonly cssOrthViolations: number
  readonly metaOrthViolations: number
  readonly logicalOrthViolations: number
  readonly points: SingleShotPoint[]
}

export function runSingleShotSweep(
  code: CssCodeComplex,
  pGrid: readonly number[],
  trials: number,
  streamBase: bigint,
  disableMeta = false,
  zeroMeasNoise = false,
): SingleShotCodeReport {
  const points: SingleShotPoint[] = []
  const eData = new Uint8Array(code.nData)
  const mErr = new Uint8Array(code.mZ)
  const sNoisy = new Uint8Array(code.mZ)
  const sRep = new Uint8Array(code.mZ)
  const eRem = new Uint8Array(code.nData)
  const sIdeal = new Uint8Array(code.mZ)
  const scratch = makeSingleShotScratch(code)

  for (let pi = 0; pi < pGrid.length; pi++) {
    const pNoise = pGrid[pi]!
    const rng = DetRng.fromStream(BASE_SEED, streamBase + BigInt(pi) * 17n)
    let failures = 0
    let totalResMeas = 0

    for (let t = 0; t < trials; t++) {
      for (let q = 0; q < code.nData; q++) {
        eData[q] = rng.nextUnit() < pNoise ? rng.samplePauli80XTrit() : 0
      }
      for (let z = 0; z < code.mZ; z++) {
        mErr[z] = !zeroMeasNoise && rng.nextUnit() < pNoise ? rng.samplePauli80XTrit() : 0
      }
      for (let z = 0; z < code.mZ; z++) {
        let acc = mErr[z]!
        for (const [q, c] of code.hzRows[z]!) {
          const eq = eData[q]!
          if (eq !== 0) acc = (acc + c * eq) % 3
        }
        sNoisy[z] = acc
      }

      const mHat = repairMetaSyndrome(code, sNoisy, disableMeta, scratch)
      for (let z = 0; z < code.mZ; z++) {
        if (mHat[z] !== mErr[z]) totalResMeas++
        sRep[z] = (sNoisy[z]! + 3 - mHat[z]!) % 3
      }

      const { eHat: eHat1 } =
        code.rZ === 0
          ? decode2dToricBfs(code, sRep, true, scratch)
          : decodeHzSparse(code, sRep, 6, false, scratch, 1)
      for (let q = 0; q < code.nData; q++) {
        eRem[q] = (eData[q]! + 3 - eHat1[q]!) % 3
      }

      for (let z = 0; z < code.mZ; z++) {
        let acc = 0
        for (const [q, c] of code.hzRows[z]!) {
          const eq = eRem[q]!
          if (eq !== 0) acc = (acc + c * eq) % 3
        }
        sIdeal[z] = acc
      }

      // Identical Bombín / Campbell ideal-readout follow-up criterion across ALL codes and disableMeta
      let failed = false
      const { eHat: eHat2, synWt } = decodeHzSparse(code, sIdeal, 8, true, scratch, 2)
      if (synWt > 0) {
        failed = true
      } else {
        for (const row of code.lxRows) {
          let acc = 0
          for (const [q, c] of row) {
            const ef = (eRem[q]! + 3 - eHat2[q]!) % 3
            if (ef !== 0) acc = (acc + c * ef) % 3
          }
          if (acc !== 0) {
            failed = true
            break
          }
        }
      }

      if (failed) failures++
    }

    const failRate = failures / trials
    const [wilsonLow, wilsonHigh] = wilsonInterval(failures, trials, WILSON_Z95)
    const meanResidualMeasRate = totalResMeas / (trials * code.mZ)
    points.push({
      pNoise,
      trials,
      failures,
      failRate,
      wilsonLow,
      wilsonHigh,
      meanResidualMeasRate,
    })
  }

  return {
    name: code.name,
    dimLabel: code.dimLabel,
    sideL: code.sideL,
    nData: code.nData,
    kLogical: code.kLogical,
    mZ: code.mZ,
    mX: code.mX,
    rZ: code.rZ,
    cssOrthViolations: code.cssOrthViolations,
    metaOrthViolations: code.metaOrthViolations,
    logicalOrthViolations: code.logicalOrthViolations,
    points,
  }
}

// =================================================================================================
// 2. PART 2: NON-AMENABLE BETHE/CAYLEY TREE THERMODYNAMICS & FLAT D_4 NEGATIVE CONTROL
// =================================================================================================

export interface BetheSamplePoint {
  readonly label: string
  readonly beta: number
  readonly theta: number
  readonly bThetaSq: number
  readonly mWired: number
  readonly mFree: number
  readonly fixedPointResidual: number
  readonly freeTwoPointD12: number
  readonly freeStateExtremal: boolean
}

export interface BetheTreeReport {
  readonly qStates: number
  readonly degreeZ: number
  readonly branchingB: number
  readonly betaU: number
  readonly betaCoex: number
  readonly betaLin: number
  readonly betaSg: number
  readonly treeBetaFIsInfinite: boolean
  readonly strictWindowWidth: number
  readonly samples: BetheSamplePoint[]
}

export function solveIsingWired(beta: number, b: number): { mRoot: number; res: number } {
  const th = Math.tanh(beta)
  let h = 2.0
  for (let i = 0; i < 2000; i++) {
    const nextH = b * Math.atanh(th * Math.tanh(h))
    const diff = Math.abs(nextH - h)
    h = nextH
    if (diff < 1e-15) break
  }
  const res = Math.abs(b * Math.atanh(th * Math.tanh(h)) - h)
  const mRoot = Math.tanh((b + 1) * Math.atanh(th * Math.tanh(h)))
  return { mRoot, res }
}

function potts3Step(beta: number, b: number, r: number): number {
  const x = Math.exp(beta)
  return Math.pow((x * r + 2) / (r + x + 1), b)
}

function potts3BetheFreeEnergyDiff(beta: number, b: number, r: number): number {
  const z = b + 1
  const x = Math.exp(beta)
  const p0 = r / (r + 2)
  const p1 = 1 / (r + 2)
  const a0 = x * p0 + 2 * p1
  const a1 = p0 + (x + 1) * p1
  const zSite = Math.pow(a0, z) + 2 * Math.pow(a1, z)
  const zEdge = x * (p0 * p0 + 2 * p1 * p1) + 2 * (2 * p0 * p1 + p1 * p1)
  const phiR = Math.log(zSite) - 0.5 * z * Math.log(zEdge)
  const phi1 = Math.log(3) + 0.5 * z * Math.log((x + 2) / 3)
  return phiR - phi1
}

export function solvePotts3Wired(beta: number, b: number): { r: number; mRoot: number; res: number } {
  let r = 1e6
  for (let i = 0; i < 4000; i++) {
    const nr = potts3Step(beta, b, r)
    const rel = Math.abs(nr - r) / (1 + Math.abs(nr))
    r = nr
    if (rel < 1e-15) break
  }
  const res = Math.abs(potts3Step(beta, b, r) - r) / (1 + Math.abs(r))
  const x = Math.exp(beta)
  const rootRatio = Math.pow((x * r + 2) / (r + x + 1), b + 1)
  const pRoot0 = rootRatio / (rootRatio + 2)
  const mRoot = (3 * pRoot0 - 1) / 2
  return { r, mRoot, res }
}

function findPotts3BetaU(b: number): number {
  const betaLin = Math.log((b + 2) / (b - 1))
  let lo = 0.5 * betaLin
  let hi = betaLin
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi)
    const { r } = solvePotts3Wired(mid, b)
    if (r > 1 + 1e-6) hi = mid
    else lo = mid
  }
  return 0.5 * (lo + hi)
}

function findPotts3BetaCoex(b: number, betaU: number, betaLin: number): number {
  let lo = betaU + 1e-12
  let hi = betaLin
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi)
    const { r } = solvePotts3Wired(mid, b)
    if (potts3BetheFreeEnergyDiff(mid, b, r) > 0) hi = mid
    else lo = mid
  }
  return 0.5 * (lo + hi)
}

export function computeBetheReport(q: number, b: number): BetheTreeReport {
  if (q === 2) {
    const betaU = b === 1 ? Number.POSITIVE_INFINITY : Math.atanh(1 / b)
    const betaSg = b === 1 ? Number.POSITIVE_INFINITY : Math.atanh(1 / Math.sqrt(b))
    const samples: BetheSamplePoint[] = []
    if (b >= 2) {
      const betas: readonly (readonly [string, number])[] = [
        ['sub_uniqueness', 0.7 * betaU],
        ['coexistence_window', 0.5 * (betaU + betaSg)],
        ['reconstruction_regime', 1.4 * betaSg],
      ]
      for (const [label, beta] of betas) {
        const theta = Math.tanh(beta)
        const { mRoot, res } = solveIsingWired(beta, b)
        samples.push({
          label,
          beta,
          theta,
          bThetaSq: b * theta * theta,
          mWired: mRoot,
          mFree: 0,
          fixedPointResidual: res,
          freeTwoPointD12: Math.pow(theta, 12),
          freeStateExtremal: b * theta * theta < 1,
        })
      }
    }
    return {
      qStates: 2,
      degreeZ: b + 1,
      branchingB: b,
      betaU,
      betaCoex: betaU,
      betaLin: betaU,
      betaSg,
      treeBetaFIsInfinite: true,
      strictWindowWidth: b === 1 ? 0 : betaSg - betaU,
      samples,
    }
  }
  const betaLin = Math.log((b + 2) / (b - 1))
  const betaU = findPotts3BetaU(b)
  const betaCoex = findPotts3BetaCoex(b, betaU, betaLin)
  const betaSg = Math.log((Math.sqrt(b) + 2) / (Math.sqrt(b) - 1))
  const betas: readonly (readonly [string, number])[] = [
    ['sub_uniqueness', 0.7 * betaU],
    ['coexistence_window', 0.5 * (betaLin + betaSg)],
    ['reconstruction_regime', 1.4 * betaSg],
  ]
  const samples: BetheSamplePoint[] = []
  for (const [label, beta] of betas) {
    const x = Math.exp(beta)
    const theta = (x - 1) / (x + 2)
    const { mRoot, res } = solvePotts3Wired(beta, b)
    samples.push({
      label,
      beta,
      theta,
      bThetaSq: b * theta * theta,
      mWired: mRoot,
      mFree: 0,
      fixedPointResidual: res,
      freeTwoPointD12: Math.pow(theta, 12),
      freeStateExtremal: b * theta * theta < 1,
    })
  }
  return {
    qStates: 3,
    degreeZ: b + 1,
    branchingB: b,
    betaU,
    betaCoex,
    betaLin,
    betaSg,
    treeBetaFIsInfinite: true,
    strictWindowWidth: betaSg - betaU,
    samples,
  }
}

export interface D4PatchControlPoint {
  readonly beta: number
  readonly hotMeanAbsM: number
  readonly coldMeanAbsM: number
  readonly hotAntipodeCorr: number
  readonly coldAntipodeCorr: number
  readonly bethe23WiredM: number
  readonly bethe23FreeD4Corr: number
}

export function runD4AmenableControl(thermSweeps: number, measSweeps: number): D4PatchControlPoint[] {
  const l = 4
  const nSites = l * l * l * l
  const rootsBasis: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const x: [number, number, number, number] = [0, 0, 0, 0]
          x[i] = si
          x[j] = sj
          rootsBasis.push(d4ToBasis(x))
        }
      }
    }
  }
  const neighbors: number[][] = Array.from({ length: nSites }, () => new Array<number>(24).fill(0))
  const antipode = new Int32Array(nSites)
  for (let c0 = 0; c0 < l; c0++) {
    for (let c1 = 0; c1 < l; c1++) {
      for (let c2 = 0; c2 < l; c2++) {
        for (let c3 = 0; c3 < l; c3++) {
          const u = encodeV([c0, c1, c2, c3], l)
          antipode[u] = encodeV([c0 + 2, c1 + 2, c2 + 2, c3 + 2], l)
          for (let k = 0; k < 24; k++) {
            const r = rootsBasis[k]!
            neighbors[u]![k] = encodeV([c0 + r[0], c1 + r[1], c2 + r[2], c3 + r[3]], l)
          }
        }
      }
    }
  }

  const betas = [0.03, 0.1, 0.25]
  const out: D4PatchControlPoint[] = []
  for (let bi = 0; bi < betas.length; bi++) {
    const beta = betas[bi]!
    const resPair: [number, number][] = [
      [0, 0],
      [0, 0],
    ]
    for (let startMode = 0; startMode < 2; startMode++) {
      const rng = DetRng.fromStream(BASE_SEED, 9000n + BigInt(bi) * 10n + BigInt(startMode))
      const spins = new Int8Array(nSites).fill(1)
      if (startMode === 0) {
        for (let u = 0; u < nSites; u++) {
          spins[u] = rng.nextUnit() < 0.5 ? 1 : -1
        }
      }
      let mSum = 0
      let corrSum = 0
      const totalSweeps = thermSweeps + measSweeps
      for (let sweep = 0; sweep < totalSweeps; sweep++) {
        for (let u = 0; u < nSites; u++) {
          const nb = neighbors[u]!
          let nbSum = 0
          for (let k = 0; k < 24; k++) nbSum += spins[nb[k]!]!
          const de = 2 * spins[u]! * nbSum
          if (de <= 0 || rng.nextUnit() < Math.exp(-(beta * de))) {
            spins[u] = -spins[u]!
          }
        }
        if (sweep >= thermSweeps) {
          let mag = 0
          let ac = 0
          for (let u = 0; u < nSites; u++) {
            const su = spins[u]!
            mag += su
            ac += su * spins[antipode[u]!]!
          }
          mSum += Math.abs(mag) / nSites
          corrSum += ac / nSites
        }
      }
      resPair[startMode] = [mSum / measSweeps, corrSum / measSweeps]
    }
    const { mRoot: bethe23WiredM } = solveIsingWired(beta, 23)
    out.push({
      beta,
      hotMeanAbsM: resPair[0]![0],
      coldMeanAbsM: resPair[1]![0],
      hotAntipodeCorr: resPair[0]![1],
      coldAntipodeCorr: resPair[1]![1],
      bethe23WiredM,
      bethe23FreeD4Corr: Math.pow(Math.tanh(beta), 4),
    })
  }
  return out
}

// =================================================================================================
// 3. PART 3: 24 = 6 + 18 LANDAUER KEEPING BUDGETS & CANONICAL U_* RULE-GROWN POINTER RECORDS
// =================================================================================================

export interface LandauerRadiusRow {
  readonly radiusR: number
  readonly volumeBlocks: number
  readonly surfaceFaces: number
  readonly euclidHeadroom: number
  readonly euclidExcessRate: number
  readonly euclidEntropyT50: number
  readonly euclidMeltdown: boolean
  readonly huskHeadroom: number
  readonly huskCheegerHeadroom: number
  readonly huskExcessRate: number
  readonly huskMeltdown: boolean
}

export function computeLandauerBudget(sDotBits = 0.25): {
  readonly cPortBits: number
  readonly rMaxEuclid: number
  readonly rows: LandauerRadiusRow[]
} {
  const cPortBits = Math.log2(3)
  const cheegerLower = 12.55
  const rMaxEuclid = (6 * cPortBits) / sDotBits
  const radii = [2, 4, 8, 16, 32, 64, 128]
  const rows: LandauerRadiusRow[] = []

  for (const r of radii) {
    const euclidCap = (6 * cPortBits) / r
    const euclidExcess = Math.max(0, sDotBits - euclidCap)
    const huskCap = 18 * cPortBits + euclidCap
    const huskCheegerCap = cheegerLower * cPortBits + euclidCap
    const huskExcess = Math.max(0, sDotBits - huskCap)
    rows.push({
      radiusR: r,
      volumeBlocks: r * r * r,
      surfaceFaces: 6 * r * r,
      euclidHeadroom: euclidCap / sDotBits,
      euclidExcessRate: euclidExcess,
      euclidEntropyT50: 50 * euclidExcess,
      euclidMeltdown: euclidExcess > 1e-12,
      huskHeadroom: huskCap / sDotBits,
      huskCheegerHeadroom: huskCheegerCap / sDotBits,
      huskExcessRate: huskExcess,
      huskMeltdown: huskExcess > 1e-12,
    })
  }
  return { cPortBits, rMaxEuclid, rows }
}

export interface PointerRegimeReport {
  readonly name: string
  readonly hSBits: number
  readonly normDrift: number
  readonly maxJacobiRes: number
  readonly antisymMaxErr: number
  readonly noSignalingRhoSErr: number
  readonly miRatios: number[]
  readonly miBits: number[]
  readonly cmiBits: number[]
  readonly monotonicCmi: boolean
}

type Gate3 = readonly [
  readonly [Complex, Complex, Complex],
  readonly [Complex, Complex, Complex],
  readonly [Complex, Complex, Complex],
]

function applySingleQutritGate(psi: Complex[], site: number, gate: Gate3): void {
  const stride = 3 ** (5 - site)
  const block = stride * 3
  for (let base = 0; base < 729; base += block) {
    for (let off = 0; off < stride; off++) {
      const i0 = base + off
      const i1 = i0 + stride
      const i2 = i1 + stride
      const v0 = psi[i0]!
      const v1 = psi[i1]!
      const v2 = psi[i2]!
      psi[i0] = cAdd(cAdd(cMul(gate[0][0], v0), cMul(gate[0][1], v1)), cMul(gate[0][2], v2))
      psi[i1] = cAdd(cAdd(cMul(gate[1][0], v0), cMul(gate[1][1], v1)), cMul(gate[1][2], v2))
      psi[i2] = cAdd(cAdd(cMul(gate[2][0], v0), cMul(gate[2][1], v1)), cMul(gate[2][2], v2))
    }
  }
}

function applyUStarLinkGate(psi: Complex[], envSite: number, phaseIdx: number): void {
  const strideS = 243
  const strideE = 3 ** (5 - envSite)
  const out: Complex[] = new Array<Complex>(729).fill(C_ZERO)
  const twoPi9 = (2 * Math.PI) / 9

  for (let idx = 0; idx < 729; idx++) {
    const s = Math.floor(idx / strideS)
    const b = Math.floor(idx / strideE) % 3
    const bNew = (b + s) % 3
    const dst = idx + bNew * strideE - b * strideE
    const ph = cPolar(1, twoPi9 * (s * phaseIdx))
    out[dst] = cAdd(out[dst]!, cMul(psi[idx]!, ph))
  }
  for (let i = 0; i < 729; i++) psi[i] = out[i]!
}

function qutritXMixGate(eps: number): Gate3 {
  const twoPi3 = (2 * Math.PI) / 3
  const rows: [Complex, Complex, Complex][] = []
  for (let a = 0; a < 3; a++) {
    const row: [Complex, Complex, Complex] = [C_ZERO, C_ZERO, C_ZERO]
    for (let b = 0; b < 3; b++) {
      let acc = C_ZERO
      const diff = (a + 3 - b) % 3
      for (let k = 0; k < 3; k++) {
        const eig = Math.cos(twoPi3 * k)
        acc = cAdd(acc, cMul(cPolar(1, twoPi3 * diff * k), cPolar(1, -eps * eig)))
      }
      row[b] = cScale(acc, 1 / 3)
    }
    rows.push(row)
  }
  return [rows[0]!, rows[1]!, rows[2]!]
}

function groverC3Gate(): Gate3 {
  const d = cNew(-1 / 3, 0)
  const o = cNew(2 / 3, 0)
  return [
    [d, o, o],
    [o, d, o],
    [o, o, d],
  ]
}

function applyControlledPhasePair(psi: Complex[], siteA: number, siteB: number, angle: number): void {
  const sa = 3 ** (5 - siteA)
  const sb = 3 ** (5 - siteB)
  for (let idx = 0; idx < 729; idx++) {
    const a = Math.floor(idx / sa) % 3
    const b = Math.floor(idx / sb) % 3
    const ph = cPolar(1, angle * (a * b + a + 2 * b))
    psi[idx] = cMul(psi[idx]!, ph)
  }
}

function reducedDensityMatrix(psi: readonly Complex[], keepSites: readonly number[]): { rho: Complex[]; dim: number } {
  const traceSites: number[] = []
  for (let s = 0; s < 6; s++) {
    if (!keepSites.includes(s)) traceSites.push(s)
  }
  const dimK = 3 ** keepSites.length
  const dimT = 3 ** traceSites.length
  const keepStrides = keepSites.map((s) => 3 ** (5 - s))
  const traceStrides = traceSites.map((s) => 3 ** (5 - s))

  const mat: Complex[] = new Array<Complex>(dimK * dimT).fill(C_ZERO)
  for (let idx = 0; idx < 729; idx++) {
    let kIdx = 0
    for (const st of keepStrides) kIdx = kIdx * 3 + (Math.floor(idx / st) % 3)
    let tIdx = 0
    for (const st of traceStrides) tIdx = tIdx * 3 + (Math.floor(idx / st) % 3)
    mat[kIdx * dimT + tIdx] = psi[idx]!
  }

  const rho: Complex[] = new Array<Complex>(dimK * dimK).fill(C_ZERO)
  for (let i = 0; i < dimK; i++) {
    for (let j = 0; j < dimK; j++) {
      let acc = C_ZERO
      const offI = i * dimT
      const offJ = j * dimT
      for (let t = 0; t < dimT; t++) {
        acc = cAdd(acc, cMul(mat[offI + t]!, cConj(mat[offJ + t]!)))
      }
      rho[i * dimK + j] = acc
    }
  }
  return { rho, dim: dimK }
}

function subsetEntropy(psi: readonly Complex[], sites: readonly number[]): { h: number; res: number } {
  if (sites.length === 0 || sites.length === 6) return { h: 0, res: 0 }
  const target =
    sites.length <= 3 ? sites : [0, 1, 2, 3, 4, 5].filter((s) => !sites.includes(s))
  const { rho, dim } = reducedDensityMatrix(psi, target)
  const { eigs, res } = hermitianEigenvalues(dim, rho)
  return { h: entropyBitsFromEigs(eigs), res }
}

export function evaluatePointerRegime(
  name: string,
  mode: 0 | 1 | 2,
  corruptNonUnitaryEnv = false,
): PointerRegimeReport {
  const psi: Complex[] = new Array<Complex>(729).fill(C_ZERO)
  psi[0] = cNew(Math.sqrt(0.5), 0)
  psi[243] = cPolar(Math.sqrt(0.3), 0.5)
  psi[486] = cPolar(Math.sqrt(0.2), -0.9)

  if (mode === 0) {
    for (let m = 1; m <= 5; m++) {
      applyUStarLinkGate(psi, m, m)
    }
  } else if (mode === 1) {
    const sWeak = qutritXMixGate(0.14)
    for (let m = 1; m <= 5; m++) {
      applyUStarLinkGate(psi, m, m)
      if (m < 5) applySingleQutritGate(psi, 0, sWeak)
    }
  } else {
    const c3 = groverC3Gate()
    const mixA = qutritXMixGate(0.73)
    for (let beat = 0; beat < 5; beat++) {
      for (let s = 0; s < 6; s++) applySingleQutritGate(psi, s, c3)
      for (let s = 0; s < 5; s++) {
        applyControlledPhasePair(psi, s, s + 1, 0.61 + 0.17 * (beat + s))
      }
      applyControlledPhasePair(psi, 5, 0, 0.89 + 0.13 * beat)
      for (let s = 0; s < 6; s++) {
        if ((s + beat) % 2 === 0) applySingleQutritGate(psi, s, mixA)
      }
    }
  }

  let normSq = 0
  for (const z of psi) normSq += cNormSq(z)
  const normDrift = Math.abs(normSq - 1)

  const { rho: rhoSBefore } = reducedDensityMatrix(psi, [0])
  const psiEnvRot = psi.slice()
  const envU = qutritXMixGate(1.13)
  for (let m = 1; m <= 5; m++) applySingleQutritGate(psiEnvRot, m, envU)
  applyControlledPhasePair(psiEnvRot, 1, 2, 0.91)
  if (corruptNonUnitaryEnv) {
    // Non-unitary damping on F_1 = 0 breaks U_E^H U_E = I and corrupts rho_S
    for (let idx = 0; idx < 729; idx++) {
      const f1 = Math.floor(idx / 81) % 3
      if (f1 === 0) psiEnvRot[idx] = cScale(psiEnvRot[idx]!, 0.5)
    }
  }
  const { rho: rhoSAfter } = reducedDensityMatrix(psiEnvRot, [0])
  let noSignalingRhoSErr = 0
  for (let i = 0; i < 9; i++) {
    const d = cAbs(cSub(rhoSBefore[i]!, rhoSAfter[i]!))
    if (d > noSignalingRhoSErr) noSignalingRhoSErr = d
  }

  const { h: hSBits, res: resS } = subsetEntropy(psi, [0])
  let maxJacobiRes = resS
  const miBits: number[] = []
  const miRatios: number[] = []

  for (let k = 1; k <= 5; k++) {
    const fk: number[] = []
    for (let m = 1; m <= k; m++) fk.push(m)
    const sfk = [0, ...fk]
    const { h: hFk, res: r1 } = subsetEntropy(psi, fk)
    const { h: hSfk, res: r2 } = subsetEntropy(psi, sfk)
    if (r1 > maxJacobiRes) maxJacobiRes = r1
    if (r2 > maxJacobiRes) maxJacobiRes = r2
    const mi = hSBits + hFk - hSfk
    miBits.push(mi)
    miRatios.push(mi / hSBits)
  }

  let antisymMaxErr = 0
  for (let k = 1; k <= 4; k++) {
    const comp: number[] = []
    for (let m = k + 1; m <= 5; m++) comp.push(m)
    const sComp = [0, ...comp]
    const { h: hComp } = subsetEntropy(psi, comp)
    const { h: hSComp } = subsetEntropy(psi, sComp)
    const miComp = hSBits + hComp - hSComp
    const err = Math.abs(miBits[k - 1]! + miComp - 2 * hSBits)
    if (err > antisymMaxErr) antisymMaxErr = err
  }

  const cmiBits: number[] = []
  let monotonicCmi = true
  for (let k = 1; k < 5; k++) {
    const cmi = miBits[k]! - miBits[k - 1]!
    if (cmi < -1e-12) monotonicCmi = false
    cmiBits.push(cmi)
  }

  return {
    name,
    hSBits,
    normDrift,
    maxJacobiRes,
    antisymMaxErr,
    noSignalingRhoSErr,
    miRatios,
    miBits,
    cmiBits,
    monotonicCmi,
  }
}

// =================================================================================================
// 4. FULL SUITE RUNNER
// =================================================================================================

export interface AsymptoticQldpcThermoFullSuite {
  readonly mode: 'smoke' | 'full'
  readonly qldpc: {
    readonly minRatioSl2: number
    readonly minRatioO5: number
    readonly o41WitnessP7: O41WitnessP7
    readonly polynomialDistanceOpen: boolean
    readonly toric4dCrossingLowP: number
    readonly toric4dCrossingHighP: number
    readonly congruenceRows: CongruenceRow[]
    readonly singleShotReports: SingleShotCodeReport[]
  }
  readonly betheThermo: {
    readonly trees: BetheTreeReport[]
    readonly d4AmenableControl: D4PatchControlPoint[]
  }
  readonly landauerAndPointer: {
    readonly cPortBits: number
    readonly sDotBits: number
    readonly rMaxEuclid: number
    readonly landauerRows: LandauerRadiusRow[]
    readonly pointerRegimes: PointerRegimeReport[]
  }
}

export function runAsymptoticQldpcAndThermoSuite(smoke: boolean): AsymptoticQldpcThermoFullSuite {
  const { rows: congruenceRows, minRatioSl2, minRatioO5, o41WitnessP7 } = computeCongruenceTower()

  const pGrid = [0.002, 0.005, 0.01, 0.02, 0.04, 0.07, 0.11]
  const trials = smoke ? 50 : 120

  const d4L2 = buildD43343Code(2)
  const d4L3 = buildD43343Code(3)
  const d4L4 = buildD43343Code(4)
  const t4dL2 = buildToric4dCode(2)
  const t4dL3 = buildToric4dCode(3)
  const t4dL4 = buildToric4dCode(4)
  const mra = buildMraCompactCode()
  const t2dL2 = buildToric2dCode(2)
  const t2dL3 = buildToric2dCode(3)
  const t2dL4 = buildToric2dCode(4)

  const singleShotReports = [
    runSingleShotSweep(d4L2, pGrid, trials, 1000n),
    runSingleShotSweep(d4L3, pGrid, trials, 2000n),
    runSingleShotSweep(d4L4, pGrid, trials, 3000n),
    runSingleShotSweep(t4dL2, pGrid, trials, 3200n),
    runSingleShotSweep(t4dL3, pGrid, trials, 3400n),
    runSingleShotSweep(t4dL4, pGrid, trials, 3600n),
    runSingleShotSweep(mra, pGrid, trials, 4000n),
    runSingleShotSweep(t2dL2, pGrid, trials, 5000n),
    runSingleShotSweep(t2dL3, pGrid, trials, 6000n),
    runSingleShotSweep(t2dL4, pGrid, trials, 7000n),
  ]

  let toric4dCrossingLowP = pGrid[0]!
  let toric4dCrossingHighP = pGrid[pGrid.length - 1]!
  for (let i = 1; i < pGrid.length - 1; i++) {
    const r2A = singleShotReports[3]!.points[i]!.failRate
    const r4A = singleShotReports[5]!.points[i]!.failRate
    const r2B = singleShotReports[3]!.points[i + 1]!.failRate
    const r4B = singleShotReports[5]!.points[i + 1]!.failRate
    if (r4A <= r2A && r4B > r2B) {
      toric4dCrossingLowP = pGrid[i]!
      toric4dCrossingHighP = pGrid[i + 1]!
    }
  }

  const trees = [
    computeBetheReport(2, 23),
    computeBetheReport(2, 17),
    computeBetheReport(3, 23),
    computeBetheReport(3, 17),
  ]

  const d4AmenableControl = smoke ? runD4AmenableControl(80, 80) : runD4AmenableControl(200, 200)

  const sDotBits = 0.25
  const { cPortBits, rMaxEuclid, rows: landauerRows } = computeLandauerBudget(sDotBits)

  const pointerRegimes = [
    evaluatePointerRegime('u_star_exact', 0),
    evaluatePointerRegime('u_star_detuned', 1),
    evaluatePointerRegime('u_zero_bare_control', 2),
  ]

  return {
    mode: smoke ? 'smoke' : 'full',
    qldpc: {
      minRatioSl2,
      minRatioO5,
      o41WitnessP7,
      polynomialDistanceOpen: true,
      toric4dCrossingLowP,
      toric4dCrossingHighP,
      congruenceRows,
      singleShotReports,
    },
    betheThermo: {
      trees,
      d4AmenableControl,
    },
    landauerAndPointer: {
      cPortBits,
      sDotBits,
      rMaxEuclid,
      landauerRows,
      pointerRegimes,
    },
  }
}
