// Linked-QCA Persistent 4D Carrier and Sustained C-Odd Cycle Simulator
// Proposed Extension Candidate U_*^{3x2} (NOT unmodified 0-link bare U).
//
// Strictly deterministic (zero PRNG calls), zero external imports, strict TypeScript.
// Provides independent TypeScript physics implementations matching the pure-Rust engine
// `code/compute/physics/linked-qca-persistent-carrier-rust/` across:
//   1. Exact {3,4,3,4} Coxeter ball B_2 (481 docks) and 0-link bare-U negative control (B-19, B-54)
//   2. Octahedral 24-cell facet (V=6, E=12, F=8) gauge QCA for Delta(27) x 2T and dense LPS S_5 / S_13
//   3. Exact analytic 8-plaquette octahedral Delta(27) character expansion (freezing benchmark)
//   4. Confining flux-loop / bag carrier inside U_*^{3x2} over 40 beats (zero external QEC)
//      plus exact Cayley energy-conserving unitary matching the Lean spectral gap lower bound
//   5. Sustained C-odd valence cycle (B-54) vs Phi_odd = 0 and unconfined alpha = 0 negative controls
//   6. Gauge-invariant Z_3 Wilson-loop memory counterfactual action (B-50) + open >= 18^D bulk sink

export const LQPC_R_MAX = 60
export const LQPC_N_BEATS = 40
export const LQPC_KAPPA_PORTAL = 0.55
export const LQPC_KAPPA_BULK = 1.15
export const LQPC_BETA_MIX = 0.45
export const LQPC_PHI_ODD = 0.5
export const LQPC_SIGMA_E_SU3 = 4 / 3
export const LQPC_SIGMA_E_D27 = 1.0
export const LQPC_ALPHA_SCAN: readonly number[] = [0.0, 0.25, 0.5, 1.0, 1.5, 2.0]

const PI = Math.PI
const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)

// =================================================================================================
// 1. COMPLEX ARITHMETIC & SMALL MATRIX ALGEBRA
// =================================================================================================

export interface Complex {
  readonly re: number
  readonly im: number
}

export const C_ZERO: Complex = { re: 0, im: 0 }
export const C_ONE: Complex = { re: 1, im: 0 }

export function cNew(re: number, im: number): Complex {
  return { re, im }
}

export function cExpI(theta: number): Complex {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

export function cAdd(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im }
}

export function cSub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im }
}

export function cMul(a: Complex, b: Complex): Complex {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

export function cDiv(a: Complex, b: Complex): Complex {
  const d = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}

export function cConj(a: Complex): Complex {
  return { re: a.re, im: -a.im }
}

export function cScale(a: Complex, s: number): Complex {
  return { re: a.re * s, im: a.im * s }
}

export function cNormSq(a: Complex): number {
  return a.re * a.re + a.im * a.im
}

export type Mat2 = readonly [readonly [Complex, Complex], readonly [Complex, Complex]]
export type Mat3 = readonly [
  readonly [Complex, Complex, Complex],
  readonly [Complex, Complex, Complex],
  readonly [Complex, Complex, Complex],
]

export const MAT2_ID: Mat2 = [
  [C_ONE, C_ZERO],
  [C_ZERO, C_ONE],
]

export const MAT3_ID: Mat3 = [
  [C_ONE, C_ZERO, C_ZERO],
  [C_ZERO, C_ONE, C_ZERO],
  [C_ZERO, C_ZERO, C_ONE],
]

export function mat2FromQuat(a: number, b: number, c: number, d: number): Mat2 {
  return [
    [cNew(a, d), cNew(c, b)],
    [cNew(-c, b), cNew(a, -d)],
  ]
}

export function mat2Mul(x: Mat2, y: Mat2): Mat2 {
  const r00 = cAdd(cMul(x[0][0], y[0][0]), cMul(x[0][1], y[1][0]))
  const r01 = cAdd(cMul(x[0][0], y[0][1]), cMul(x[0][1], y[1][1]))
  const r10 = cAdd(cMul(x[1][0], y[0][0]), cMul(x[1][1], y[1][0]))
  const r11 = cAdd(cMul(x[1][0], y[0][1]), cMul(x[1][1], y[1][1]))
  return [
    [r00, r01],
    [r10, r11],
  ]
}

export function mat2Dag(x: Mat2): Mat2 {
  return [
    [cConj(x[0][0]), cConj(x[1][0])],
    [cConj(x[0][1]), cConj(x[1][1])],
  ]
}

export function mat2ReTr(x: Mat2): number {
  return x[0][0].re + x[1][1].re
}

export function mat2FrobDiff(x: Mat2, y: Mat2): number {
  let s = 0
  for (let r = 0; r < 2; r += 1) {
    for (let c = 0; c < 2; c += 1) {
      s += cNormSq(cSub(x[r]![c]!, y[r]![c]!))
    }
  }
  return Math.sqrt(s)
}

export function mat3Mul(x: Mat3, y: Mat3): Mat3 {
  const rows: [Complex, Complex, Complex][] = []
  for (let r = 0; r < 3; r += 1) {
    const row: [Complex, Complex, Complex] = [C_ZERO, C_ZERO, C_ZERO]
    for (let c = 0; c < 3; c += 1) {
      let acc = C_ZERO
      for (let k = 0; k < 3; k += 1) {
        acc = cAdd(acc, cMul(x[r]![k]!, y[k]![c]!))
      }
      row[c] = acc
    }
    rows.push(row)
  }
  return [rows[0]!, rows[1]!, rows[2]!]
}

export function mat3Dag(x: Mat3): Mat3 {
  return [
    [cConj(x[0][0]), cConj(x[1][0]), cConj(x[2][0])],
    [cConj(x[0][1]), cConj(x[1][1]), cConj(x[2][1])],
    [cConj(x[0][2]), cConj(x[1][2]), cConj(x[2][2])],
  ]
}

export function mat3ReTr(x: Mat3): number {
  return x[0][0].re + x[1][1].re + x[2][2].re
}

export function mat3FrobDiff(x: Mat3, y: Mat3): number {
  let s = 0
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      s += cNormSq(cSub(x[r]![c]!, y[r]![c]!))
    }
  }
  return Math.sqrt(s)
}

export function mat3EmbedSu2(u: Mat2, i: 0 | 1 | 2, j: 0 | 1 | 2): Mat3 {
  const out: [Complex, Complex, Complex][] = [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, C_ONE, C_ZERO],
    [C_ZERO, C_ZERO, C_ONE],
  ]
  out[i]![i] = u[0][0]
  out[i]![j] = u[0][1]
  out[j]![i] = u[1][0]
  out[j]![j] = u[1][1]
  return [out[0]!, out[1]!, out[2]!]
}

export function denseUnitarityErr(re: Float64Array, im: Float64Array, n: number): number {
  let errSq = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      let accRe = 0
      let accIm = 0
      for (let k = 0; k < n; k += 1) {
        const aRe = re[k * n + i]!
        const aIm = -im[k * n + i]!
        const bRe = re[k * n + j]!
        const bIm = im[k * n + j]!
        accRe += aRe * bRe - aIm * bIm
        accIm += aRe * bIm + aIm * bRe
      }
      const dRe = accRe - (i === j ? 1 : 0)
      errSq += dRe * dRe + accIm * accIm
    }
  }
  return Math.sqrt(errSq)
}

// =================================================================================================
// 2. GROUPS: DELTA(27), 2T = SL(2, 3), AND DENSE LPS S_5 / S_13 WORD POOLS
// =================================================================================================

export interface Delta27Group {
  readonly mats: readonly Mat3[]
  readonly mul: readonly (readonly number[])[]
  readonly inv: readonly number[]
  readonly reTr: readonly number[]
}

export function buildDelta27(): Delta27Group {
  const omega: readonly Complex[] = [
    C_ONE,
    cNew(-0.5, 0.5 * SQRT3),
    cNew(-0.5, -0.5 * SQRT3),
  ]
  const mats: Mat3[] = []
  const reTr: number[] = []
  for (let g = 0; g < 27; g += 1) {
    const c = Math.floor(g / 9)
    const a = Math.floor(g / 3) % 3
    const b = g % 3
    const rows: [Complex, Complex, Complex][] = [
      [C_ZERO, C_ZERO, C_ZERO],
      [C_ZERO, C_ZERO, C_ZERO],
      [C_ZERO, C_ZERO, C_ZERO],
    ]
    for (let i = 0; i < 3; i += 1) {
      const j = (i + 3 - b) % 3
      rows[i]![j] = omega[(c + a * i) % 3]!
    }
    const m: Mat3 = [rows[0]!, rows[1]!, rows[2]!]
    mats.push(m)
    reTr.push(mat3ReTr(m))
  }
  const mul: number[][] = []
  const inv: number[] = new Array<number>(27).fill(0)
  for (let g = 0; g < 27; g += 1) {
    const cg = Math.floor(g / 9)
    const ag = Math.floor(g / 3) % 3
    const bg = g % 3
    const row: number[] = []
    for (let h = 0; h < 27; h += 1) {
      const ch = Math.floor(h / 9)
      const ah = Math.floor(h / 3) % 3
      const bh = h % 3
      const a = (ag + ah) % 3
      const b = (bg + bh) % 3
      const c = (cg + ch + 2 * bg * ah) % 3
      const p = 9 * c + 3 * a + b
      row.push(p)
      if (p === 0) inv[g] = h
    }
    mul.push(row)
  }
  return { mats, mul, inv, reTr }
}

export function buildGroup2T(): readonly Mat2[] {
  const mats: Mat2[] = [
    mat2FromQuat(1, 0, 0, 0),
    mat2FromQuat(-1, 0, 0, 0),
    mat2FromQuat(0, 1, 0, 0),
    mat2FromQuat(0, -1, 0, 0),
    mat2FromQuat(0, 0, 1, 0),
    mat2FromQuat(0, 0, -1, 0),
    mat2FromQuat(0, 0, 0, 1),
    mat2FromQuat(0, 0, 0, -1),
  ]
  for (const s0 of [-0.5, 0.5]) {
    for (const s1 of [-0.5, 0.5]) {
      for (const s2 of [-0.5, 0.5]) {
        for (const s3 of [-0.5, 0.5]) {
          mats.push(mat2FromQuat(s0, s1, s2, s3))
        }
      }
    }
  }
  return mats
}

export function buildLpsSu2Pool(prime: 5 | 13, maxDepth: number): readonly Mat2[] {
  const gens: readonly (readonly [number, number, number, number])[] =
    prime === 5
      ? [
          [1, 2, 0, 0],
          [1, -2, 0, 0],
          [1, 0, 2, 0],
          [1, 0, -2, 0],
          [1, 0, 0, 2],
          [1, 0, 0, -2],
        ]
      : (() => {
          const g: [number, number, number, number][] = [
            [3, 2, 0, 0],
            [3, -2, 0, 0],
            [3, 0, 2, 0],
            [3, 0, -2, 0],
            [3, 0, 0, 2],
            [3, 0, 0, -2],
          ]
          for (const s1 of [-2, 2]) {
            for (const s2 of [-2, 2]) {
              for (const s3 of [-2, 2]) {
                g.push([1, s1, s2, s3])
              }
            }
          }
          return g
        })()

  type Q4 = readonly [number, number, number, number]
  const qMul = (a: Q4, b: Q4): Q4 => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
  ]
  const gcd = (x: number, y: number): number => {
    let a = Math.abs(x)
    let b = Math.abs(y)
    while (b !== 0) {
      const t = a % b
      a = b
      b = t
    }
    return a
  }
  const reduce = (q: Q4): Q4 => {
    const g = gcd(gcd(q[0], q[1]), gcd(q[2], q[3]))
    const s = g > 1 ? g : 1
    let r0 = q[0] / s
    let r1 = q[1] / s
    let r2 = q[2] / s
    let r3 = q[3] / s
    if (r0 < 0) {
      r0 = -r0
      r1 = -r1
      r2 = -r2
      r3 = -r3
    }
    return [r0, r1, r2, r3]
  }
  const qKey = (q: Q4): string => `${q[0]},${q[1]},${q[2]},${q[3]}`

  let frontier: Q4[] = [[1, 0, 0, 0]]
  const seen = new Map<string, { readonly q: Q4; readonly cosHalf: number }>()
  for (let d = 0; d < maxDepth; d += 1) {
    const nextFront: Q4[] = []
    for (const cur of frontier) {
      for (const g of gens) {
        const prod = reduce(qMul(cur, g))
        const norm = Math.sqrt(
          prod[0] * prod[0] + prod[1] * prod[1] + prod[2] * prod[2] + prod[3] * prod[3],
        )
        const cosHalf = prod[0] / norm
        if (cosHalf > 0.9999999999) continue
        const key = qKey(prod)
        if (!seen.has(key)) {
          seen.set(key, { q: prod, cosHalf })
          if (nextFront.length < 320) nextFront.push(prod)
        }
      }
    }
    frontier = nextFront
  }

  const ranked = [...seen.values()].sort((a, b) => {
    if (b.cosHalf !== a.cosHalf) return b.cosHalf - a.cosHalf
    for (let k = 0; k < 4; k += 1) {
      if (a.q[k]! !== b.q[k]!) return a.q[k]! - b.q[k]!
    }
    return 0
  })

  const chosen: Q4[] = []
  for (const item of ranked.slice(0, 60)) {
    chosen.push(item.q, [item.q[0], -item.q[1], -item.q[2], -item.q[3]])
  }
  for (const g of gens) {
    chosen.push(g, [g[0], -g[1], -g[2], -g[3]])
  }
  return chosen.map((q) => {
    const norm = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3])
    return mat2FromQuat(q[0] / norm, q[1] / norm, q[2] / norm, q[3] / norm)
  })
}

export function buildLpsSu3Pool(su2Pool: readonly Mat2[]): readonly Mat3[] {
  const out: Mat3[] = []
  for (const u of su2Pool) {
    out.push(mat3EmbedSu2(u, 0, 1), mat3EmbedSu2(u, 1, 2), mat3EmbedSu2(u, 0, 2))
  }
  return out
}

// =================================================================================================
// 3. PART A: EXACT {3,4,3,4} COXETER BALL B_2 (481 DOCKS) & 0-LINK BARE-U NEGATIVE CONTROL
// =================================================================================================

type Q2 = readonly [bigint, bigint]
type Vec5 = readonly [Q2, Q2, Q2, Q2, Q2]
type Mat5 = readonly [Vec5, Vec5, Vec5, Vec5, Vec5]

const Q2_ZERO: Q2 = [0n, 0n]
const Q2_ONE: Q2 = [1n, 0n]
const addQ2 = (u: Q2, v: Q2): Q2 => [u[0] + v[0], u[1] + v[1]]
const subQ2 = (u: Q2, v: Q2): Q2 => [u[0] - v[0], u[1] - v[1]]
const mulQ2 = (u: Q2, v: Q2): Q2 => [u[0] * v[0] + 2n * u[1] * v[1], u[0] * v[1] + u[1] * v[0]]
const dot5 = (u: Vec5, v: Vec5): Q2 =>
  addQ2(
    addQ2(addQ2(mulQ2(u[0], v[0]), mulQ2(u[1], v[1])), addQ2(mulQ2(u[2], v[2]), mulQ2(u[3], v[3]))),
    mulQ2(u[4], v[4]),
  )
const matVec5 = (m: Mat5, v: Vec5): Vec5 => [
  dot5(m[0], v),
  dot5(m[1], v),
  dot5(m[2], v),
  dot5(m[3], v),
  dot5(m[4], v),
]
const matMul5 = (a: Mat5, b: Mat5): Mat5 => {
  const col = (j: 0 | 1 | 2 | 3 | 4): Vec5 => [b[0][j], b[1][j], b[2][j], b[3][j], b[4][j]]
  const c0 = col(0)
  const c1 = col(1)
  const c2 = col(2)
  const c3 = col(3)
  const c4 = col(4)
  const row = (r: 0 | 1 | 2 | 3 | 4): Vec5 => [
    dot5(a[r], c0),
    dot5(a[r], c1),
    dot5(a[r], c2),
    dot5(a[r], c3),
    dot5(a[r], c4),
  ]
  return [row(0), row(1), row(2), row(3), row(4)]
}
const vecKey5 = (v: Vec5): string =>
  `${v[0][0]},${v[0][1]}:${v[1][0]},${v[1][1]}:${v[2][0]},${v[2][1]}:${v[3][0]},${v[3][1]}:${v[4][0]},${v[4][1]}`

const EYE5: Mat5 = [
  [Q2_ONE, Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ZERO],
  [Q2_ZERO, Q2_ONE, Q2_ZERO, Q2_ZERO, Q2_ZERO],
  [Q2_ZERO, Q2_ZERO, Q2_ONE, Q2_ZERO, Q2_ZERO],
  [Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ONE, Q2_ZERO],
  [Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ONE],
]

const TWICE_GRAM5: Mat5 = [
  [[2n, 0n], [-1n, 0n], Q2_ZERO, Q2_ZERO, Q2_ZERO],
  [[-1n, 0n], [2n, 0n], [0n, -1n], Q2_ZERO, Q2_ZERO],
  [Q2_ZERO, [0n, -1n], [2n, 0n], [-1n, 0n], Q2_ZERO],
  [Q2_ZERO, Q2_ZERO, [-1n, 0n], [2n, 0n], [0n, -1n]],
  [Q2_ZERO, Q2_ZERO, Q2_ZERO, [0n, -1n], [2n, 0n]],
]

function reflect5(normal: Vec5): Mat5 {
  const dual = matVec5(TWICE_GRAM5, normal)
  const mkRow = (i: 0 | 1 | 2 | 3 | 4): Vec5 => [
    subQ2(EYE5[i][0], mulQ2(normal[i], dual[0])),
    subQ2(EYE5[i][1], mulQ2(normal[i], dual[1])),
    subQ2(EYE5[i][2], mulQ2(normal[i], dual[2])),
    subQ2(EYE5[i][3], mulQ2(normal[i], dual[3])),
    subQ2(EYE5[i][4], mulQ2(normal[i], dual[4])),
  ]
  return [mkRow(0), mkRow(1), mkRow(2), mkRow(3), mkRow(4)]
}

export interface BallB2Coxeter {
  readonly nDocks: number
  readonly shells: readonly [number, number, number]
  readonly oppSlot: readonly number[]
  readonly neighbors: readonly Int32Array[]
  readonly radiusOf: Int32Array
  readonly s1OutwardFrac: number
  readonly s2EscapeFrac: number
  readonly chiralSlots: readonly [number, number, number, number]
}

export function buildBallB2Coxeter(): BallB2Coxeter {
  const roots: [bigint, bigint, bigint, bigint][] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [1n, -1n]) {
        for (const sj of [1n, -1n]) {
          const r: [bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n]
          r[i] = si
          r[j] = sj
          roots.push(r)
        }
      }
    }
  }
  const oppSlot = roots.map((r) =>
    roots.findIndex((o) => o[0] === -r[0] && o[1] === -r[1] && o[2] === -r[2] && o[3] === -r[3]),
  )
  const findRoot = (t: readonly [bigint, bigint, bigint, bigint]): number =>
    roots.findIndex((r) => r[0] === t[0] && r[1] === t[1] && r[2] === t[2] && r[3] === t[3])
  const chiralSlots: readonly [number, number, number, number] = [
    findRoot([1n, 1n, 0n, 0n]),
    findRoot([1n, -1n, 0n, 0n]),
    findRoot([0n, 0n, 1n, 1n]),
    findRoot([0n, 0n, 1n, -1n]),
  ]

  const stabGens: readonly Mat5[] = [
    reflect5(EYE5[0]),
    reflect5(EYE5[1]),
    reflect5(EYE5[2]),
    reflect5(EYE5[3]),
  ]
  const facetNormals: Vec5[] = [EYE5[4]]
  const seenF = new Set<string>([vecKey5(EYE5[4])])
  for (let head = 0; head < facetNormals.length; head += 1) {
    const cur = facetNormals[head]!
    for (const g of stabGens) {
      const nxt = matVec5(g, cur)
      const key = vecKey5(nxt)
      if (!seenF.has(key)) {
        seenF.add(key)
        facetNormals.push(nxt)
      }
    }
  }
  const facetDot = (a: number, b: number): bigint =>
    (dot5(facetNormals[a]!, matVec5(TWICE_GRAM5, facetNormals[b]!))[0] + 2n) / 2n
  const orthoBasis: number[] = []
  for (let f = 0; f < 24 && orthoBasis.length < 4; f += 1) {
    if (orthoBasis.every((p) => facetDot(f, p) === 0n)) orthoBasis.push(f)
  }
  const facetRoots = facetNormals.map((_, f) => {
    const c0 = facetDot(f, orthoBasis[0]!)
    const c1 = facetDot(f, orthoBasis[1]!)
    const c2 = facetDot(f, orthoBasis[2]!)
    const c3 = facetDot(f, orthoBasis[3]!)
    return [(c0 + c1) / 2n, (c0 - c1) / 2n, (c2 + c3) / 2n, (c2 - c3) / 2n] as const
  })

  const baseCenter: Vec5 = [
    [2n, 0n],
    [4n, 0n],
    [0n, 3n],
    [0n, 2n],
    [1n, 0n],
  ]
  const mkCiRow = (i: 0 | 1 | 2 | 3 | 4): Vec5 => {
    const c = (j: 0 | 1 | 2 | 3 | 4): Q2 => [
      (j === 4 ? 2n * baseCenter[i][0] : 0n) - (i === j ? 1n : 0n),
      j === 4 ? 2n * baseCenter[i][1] : 0n,
    ]
    return [c(0), c(1), c(2), c(3), c(4)]
  }
  const centralInv: Mat5 = [mkCiRow(0), mkCiRow(1), mkCiRow(2), mkCiRow(3), mkCiRow(4)]
  const transports: readonly Mat5[] = roots.map((r) => {
    const fIdx = facetRoots.findIndex(
      (fr) => fr[0] === r[0] && fr[1] === r[1] && fr[2] === r[2] && fr[3] === r[3],
    )
    return matMul5(reflect5(facetNormals[fIdx]!), centralInv)
  })

  const frames: Mat5[] = [EYE5]
  const centerToId = new Map<string, number>([[vecKey5(baseCenter), 0]])
  const radii: number[] = [0]
  const neighbors: Int32Array[] = [new Int32Array(24).fill(-1)]

  for (let head = 0; head < frames.length; head += 1) {
    const r = radii[head]!
    if (r >= 2) break
    for (let s = 0; s < 24; s += 1) {
      if (neighbors[head]![s]! >= 0) continue
      const nf = matMul5(frames[head]!, transports[s]!)
      const key = vecKey5(matVec5(nf, baseCenter))
      let nxt = centerToId.get(key)
      if (nxt === undefined) {
        nxt = frames.length
        centerToId.set(key, nxt)
        frames.push(nf)
        radii.push(r + 1)
        neighbors.push(new Int32Array(24).fill(-1))
      }
      neighbors[head]![s] = nxt
      neighbors[nxt]![oppSlot[s]!] = head
    }
  }

  const shells: [number, number, number] = [0, 0, 0]
  for (const r of radii) shells[r] = (shells[r] ?? 0) + 1

  let s1Out = 0
  let s1Tot = 0
  let s2Out = 0
  let s2Tot = 0
  for (let d = 0; d < frames.length; d += 1) {
    if (radii[d] === 1) {
      for (let s = 0; s < 24; s += 1) {
        s1Tot += 1
        const nb = neighbors[d]![s]!
        if (nb >= 0 && radii[nb] === 2) s1Out += 1
      }
    } else if (radii[d] === 2) {
      for (let s = 0; s < 24; s += 1) {
        s2Tot += 1
        if (neighbors[d]![s]! < 0) {
          const nf = matMul5(frames[d]!, transports[s]!)
          const key = vecKey5(matVec5(nf, baseCenter))
          const existing = centerToId.get(key)
          if (existing !== undefined) {
            neighbors[d]![s] = existing
            neighbors[existing]![oppSlot[s]!] = d
          } else {
            s2Out += 1
          }
        }
      }
    }
  }

  return {
    nDocks: frames.length,
    shells,
    oppSlot,
    neighbors,
    radiusOf: Int32Array.from(radii),
    s1OutwardFrac: s1Out / s1Tot,
    s2EscapeFrac: s2Out / s2Tot,
    chiralSlots,
  }
}

export interface BareUNegativeControlResult {
  readonly nDocksB2: number
  readonly shellsB2: readonly [number, number, number]
  readonly cuspShells: readonly [number, number, number, number]
  readonly s1OutwardFrac: number
  readonly s2EscapeFrac: number
  readonly cT0: number
  readonly cT1: number
  readonly cT2: number
  readonly cT20: number
  readonly cT40: number
  readonly cB1T2: number
  readonly cB1T40: number
  readonly cMean1To40: number
  readonly vOddLinT0: number
  readonly vOddLinT1: number
  readonly vOddLinT2: number
  readonly vOddLinBeat2DropRatio: number
  readonly vOddLinMean1To40: number
  readonly vOddLinAbsMean1To40: number
  readonly slotOrientationCFlipMaxErr: number
  readonly fourVibeQuarticT2: number
  readonly fourVibeQuarticBeat2DropRatio: number
  readonly fourVibeQuarticMean1To40: number
}

export function runBareUNegativeControl(ball: BallB2Coxeter): BareUNegativeControlResult {
  const keepRe = 0.25
  const keepIm = 0.25 * SQRT3
  const flipRe = 0.75
  const flipIm = -0.25 * SQRT3
  const hopRe = (Math.cos(PI / 9) - 1) / 12
  const hopIm = Math.sin(PI / 9) / 12
  const dim = ball.nDocks * 24

  const evolveFromSlots = (
    initSlots: readonly [number, number, number, number],
  ): readonly [number[], number[], number[], number[]] => {
    const stRe = new Float64Array(dim)
    const stIm = new Float64Array(dim)
    for (const sl of initSlots) stRe[sl] = 0.5

    const coinRe = new Float64Array(dim)
    const coinIm = new Float64Array(dim)
    const mpRe = new Float64Array(dim)
    const mpIm = new Float64Array(dim)
    const nxtRe = new Float64Array(dim)
    const nxtIm = new Float64Array(dim)

    const measure = (): readonly [number, number, number, number] => {
      let p0Pos = 0
      let p0Neg = 0
      for (let s = 0; s < 24; s += 1) {
        const w = stRe[s]! * stRe[s]! + stIm[s]! * stIm[s]!
        if (s < ball.oppSlot[s]!) p0Pos += w
        else p0Neg += w
      }
      const p0 = p0Pos + p0Neg
      let pb1 = p0
      for (let d = 1; d < ball.nDocks; d += 1) {
        if (ball.radiusOf[d] === 1) {
          const off = d * 24
          for (let s = 0; s < 24; s += 1) {
            pb1 += stRe[off + s]! * stRe[off + s]! + stIm[off + s]! * stIm[off + s]!
          }
        }
      }
      return [p0, pb1, p0Pos - p0Neg, p0 * p0 * p0 * p0]
    }

    const cHist: number[] = []
    const b1Hist: number[] = []
    const vLinHist: number[] = []
    const p4Hist: number[] = []
    const m0 = measure()
    cHist.push(m0[0])
    b1Hist.push(m0[1])
    vLinHist.push(m0[2])
    p4Hist.push(m0[3])

    for (let t = 1; t <= LQPC_N_BEATS; t += 1) {
      for (let d = 0; d < ball.nDocks; d += 1) {
        const off = d * 24
        for (let s = 0; s < 24; s += 1) {
          const o = ball.oppSlot[s]!
          const aRe = stRe[off + s]!
          const aIm = stIm[off + s]!
          const bRe = stRe[off + o]!
          const bIm = stIm[off + o]!
          coinRe[off + s] = aRe * keepRe - aIm * keepIm + (bRe * flipRe - bIm * flipIm)
          coinIm[off + s] = aRe * keepIm + aIm * keepRe + (bRe * flipIm + bIm * flipRe)
        }
      }
      mpRe.set(coinRe)
      mpIm.set(coinIm)
      let lpRe = 0
      let lpIm = 0
      let lnRe = 0
      let lnIm = 0
      for (let s = 0; s < 24; s += 1) {
        if (s < ball.oppSlot[s]!) {
          lpRe += coinRe[s]!
          lpIm += coinIm[s]!
        } else {
          lnRe += coinRe[s]!
          lnIm += coinIm[s]!
        }
      }
      for (let s = 0; s < 24; s += 1) {
        const isPos = s < ball.oppSlot[s]!
        const lRe = isPos ? lpRe : lnRe
        const lIm = isPos ? lpIm : lnIm
        mpRe[s] = coinRe[s]! + (lRe * hopRe - lIm * hopIm)
        mpIm[s] = coinIm[s]! + (lRe * hopIm + lIm * hopRe)
      }
      nxtRe.fill(0)
      nxtIm.fill(0)
      for (let d = 0; d < ball.nDocks; d += 1) {
        const off = d * 24
        const nbs = ball.neighbors[d]!
        for (let s = 0; s < 24; s += 1) {
          const aRe = mpRe[off + s]!
          const aIm = mpIm[off + s]!
          if (aRe === 0 && aIm === 0) continue
          const nb = nbs[s]!
          if (nb >= 0) {
            const dst = nb * 24 + ball.oppSlot[s]!
            nxtRe[dst] = nxtRe[dst]! + aRe
            nxtIm[dst] = nxtIm[dst]! + aIm
          }
        }
      }
      stRe.set(nxtRe)
      stIm.set(nxtIm)
      const mt = measure()
      cHist.push(mt[0])
      b1Hist.push(mt[1])
      vLinHist.push(mt[2])
      p4Hist.push(mt[3])
    }
    return [cHist, b1Hist, vLinHist, p4Hist]
  }

  const [cHist, b1Hist, vLinPos, p4Hist] = evolveFromSlots(ball.chiralSlots)
  const flippedSlots: readonly [number, number, number, number] = [
    ball.oppSlot[ball.chiralSlots[0]]!,
    ball.oppSlot[ball.chiralSlots[1]]!,
    ball.oppSlot[ball.chiralSlots[2]]!,
    ball.oppSlot[ball.chiralSlots[3]]!,
  ]
  const [, , vLinNeg] = evolveFromSlots(flippedSlots)

  let slotCFlipErr = 0
  for (let t = 0; t <= LQPC_N_BEATS; t += 1) {
    slotCFlipErr = Math.max(slotCFlipErr, Math.abs(vLinPos[t]! + vLinNeg[t]!))
  }

  let cSum = 0
  let vLinSum = 0
  let vLinAbsSum = 0
  let p4Sum = 0
  for (let t = 1; t <= LQPC_N_BEATS; t += 1) {
    cSum += cHist[t]!
    vLinSum += vLinPos[t]!
    vLinAbsSum += Math.abs(vLinPos[t]!)
    p4Sum += p4Hist[t]!
  }
  const vLin2Abs = Math.abs(vLinPos[2]!)
  const p4T2 = p4Hist[2]!
  return {
    nDocksB2: ball.nDocks,
    shellsB2: ball.shells,
    cuspShells: [1, 18, 330, 6034],
    s1OutwardFrac: ball.s1OutwardFrac,
    s2EscapeFrac: ball.s2EscapeFrac,
    cT0: cHist[0]!,
    cT1: cHist[1]!,
    cT2: cHist[2]!,
    cT20: cHist[20]!,
    cT40: cHist[40]!,
    cB1T2: b1Hist[2]!,
    cB1T40: b1Hist[40]!,
    cMean1To40: cSum / LQPC_N_BEATS,
    vOddLinT0: vLinPos[0]!,
    vOddLinT1: vLinPos[1]!,
    vOddLinT2: vLinPos[2]!,
    vOddLinBeat2DropRatio: vLin2Abs > 1e-18 ? Math.abs(vLinPos[0]!) / vLin2Abs : 1e12,
    vOddLinMean1To40: vLinSum / LQPC_N_BEATS,
    vOddLinAbsMean1To40: vLinAbsSum / LQPC_N_BEATS,
    slotOrientationCFlipMaxErr: slotCFlipErr,
    fourVibeQuarticT2: p4T2,
    fourVibeQuarticBeat2DropRatio: p4T2 > 1e-18 ? p4Hist[0]! / p4T2 : 1e12,
    fourVibeQuarticMean1To40: p4Sum / LQPC_N_BEATS,
  }
}

// =================================================================================================
// 4. PART B: OCTAHEDRAL GAUGE CHECKS & EXACT ANALYTIC DELTA(27) CHARACTER EXPANSION
// =================================================================================================

export const OCT_EDGES: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 1],
  [1, 5],
  [2, 5],
  [3, 5],
  [4, 5],
]

export const OCT_FACES: readonly (readonly (readonly [number, boolean])[])[] = [
  [[0, true], [4, true], [1, false]],
  [[1, true], [5, true], [2, false]],
  [[2, true], [6, true], [3, false]],
  [[3, true], [7, true], [0, false]],
  [[9, false], [4, false], [8, true]],
  [[10, false], [5, false], [9, true]],
  [[11, false], [6, false], [10, true]],
  [[8, false], [7, false], [11, true]],
]

function buildOctPorts(): readonly (readonly (readonly [number, number, boolean, number])[])[] {
  const raw: [number, number, boolean][][] = Array.from({ length: 6 }, () => [])
  for (let e = 0; e < 12; e += 1) {
    const [u, v] = OCT_EDGES[e]!
    raw[u]!.push([v, e, true])
    raw[v]!.push([u, e, false])
  }
  return raw.map((list) =>
    list.map(([nb, e, fwd]) => {
      const arr = raw[nb]!.findIndex((x) => x[1] === e)
      return [nb, e, fwd, arr] as const
    }),
  )
}

function buildOctCovariantMatrix(
  ports: readonly (readonly (readonly [number, number, boolean, number])[])[],
  linksC: readonly Mat3[],
  linksW: readonly Mat2[],
  useLinks: boolean,
  beta3: number,
  beta2: number,
): { readonly re: Float64Array; readonly im: Float64Array } {
  const dim = 144
  const idx = (v: number, dir: number, w: number, c: number): number =>
    (((v * 4 + dir) * 2 + w) * 3) + c
  let ph = 0
  for (let f = 0; f < 8; f += 1) {
    let hc = MAT3_ID
    let hw = MAT2_ID
    for (const [e, fwd] of OCT_FACES[f]!) {
      hc = mat3Mul(fwd ? linksC[e]! : mat3Dag(linksC[e]!), hc)
      hw = mat2Mul(fwd ? linksW[e]! : mat2Dag(linksW[e]!), hw)
    }
    ph += beta3 * mat3ReTr(hc) + beta2 * mat2ReTr(hw)
  }
  const plaqPhase = cExpI(ph)
  const re = new Float64Array(dim * dim)
  const im = new Float64Array(dim * dim)

  for (let v = 0; v < 6; v += 1) {
    for (let dirIn = 0; dirIn < 4; dirIn += 1) {
      for (let wIn = 0; wIn < 2; wIn += 1) {
        for (let cIn = 0; cIn < 3; cIn += 1) {
          const col = idx(v, dirIn, wIn, cIn)
          for (let dirMid = 0; dirMid < 4; dirMid += 1) {
            const coin = dirMid === dirIn ? -0.5 : 0.5
            const [nb, e, fwd, arr] = ports[v]![dirMid]!
            const mc = useLinks ? (fwd ? linksC[e]! : mat3Dag(linksC[e]!)) : MAT3_ID
            const mw = useLinks ? (fwd ? linksW[e]! : mat2Dag(linksW[e]!)) : MAT2_ID
            for (let wOut = 0; wOut < 2; wOut += 1) {
              for (let cOut = 0; cOut < 3; cOut += 1) {
                const amp = cMul(cScale(cMul(mw[wOut]![wIn]!, mc[cOut]![cIn]!), coin), plaqPhase)
                const row = idx(nb, arr, wOut, cOut)
                re[row * dim + col] = re[row * dim + col]! + amp.re
                im[row * dim + col] = im[row * dim + col]! + amp.im
              }
            }
          }
        }
      }
    }
  }
  return { re, im }
}

function octGaussCovErr(
  ports: readonly (readonly (readonly [number, number, boolean, number])[])[],
  linksC: readonly Mat3[],
  linksW: readonly Mat2[],
  gvC: readonly Mat3[],
  gvW: readonly Mat2[],
  useLinks: boolean,
): number {
  const dim = 144
  const uOrig = buildOctCovariantMatrix(ports, linksC, linksW, useLinks, 0.35, 0.25)
  const linksCG = linksC.map((m, e) => {
    const [u, v] = OCT_EDGES[e]!
    return mat3Mul(mat3Mul(gvC[v]!, m), mat3Dag(gvC[u]!))
  })
  const linksWG = linksW.map((m, e) => {
    const [u, v] = OCT_EDGES[e]!
    return mat2Mul(mat2Mul(gvW[v]!, m), mat2Dag(gvW[u]!))
  })
  const uPrimed = buildOctCovariantMatrix(ports, linksCG, linksWG, useLinks, 0.35, 0.25)

  const idx = (v: number, dir: number, w: number, c: number): number =>
    (((v * 4 + dir) * 2 + w) * 3) + c
  const gRe = new Float64Array(dim * dim)
  const gIm = new Float64Array(dim * dim)
  for (let v = 0; v < 6; v += 1) {
    for (let dir = 0; dir < 4; dir += 1) {
      for (let wo = 0; wo < 2; wo += 1) {
        for (let wi = 0; wi < 2; wi += 1) {
          for (let co = 0; co < 3; co += 1) {
            for (let ci = 0; ci < 3; ci += 1) {
              const p = cMul(gvW[v]![wo]![wi]!, gvC[v]![co]![ci]!)
              const row = idx(v, dir, wo, co)
              const col = idx(v, dir, wi, ci)
              gRe[row * dim + col] = p.re
              gIm[row * dim + col] = p.im
            }
          }
        }
      }
    }
  }

  let errSq = 0
  for (let i = 0; i < dim; i += 1) {
    for (let j = 0; j < dim; j += 1) {
      let lRe = 0
      let lIm = 0
      let rRe = 0
      let rIm = 0
      for (let k = 0; k < dim; k += 1) {
        const upRe = uPrimed.re[i * dim + k]!
        const upIm = uPrimed.im[i * dim + k]!
        const gjRe = gRe[k * dim + j]!
        const gjIm = gIm[k * dim + j]!
        lRe += upRe * gjRe - upIm * gjIm
        lIm += upRe * gjIm + upIm * gjRe

        const giRe = gRe[i * dim + k]!
        const giIm = gIm[i * dim + k]!
        const uoRe = uOrig.re[k * dim + j]!
        const uoIm = uOrig.im[k * dim + j]!
        rRe += giRe * uoRe - giIm * uoIm
        rIm += giRe * uoIm + giIm * uoRe
      }
      const dRe = lRe - rRe
      const dIm = lIm - rIm
      errSq += dRe * dRe + dIm * dIm
    }
  }
  return Math.sqrt(errSq)
}

export function octBianchiErr(linksC: readonly Mat3[], includeStem = true): number {
  const faceMat = (f: number): Mat3 => {
    let h = MAT3_ID
    for (const [e, fwd] of OCT_FACES[f]!) {
      h = mat3Mul(fwd ? linksC[e]! : mat3Dag(linksC[e]!), h)
    }
    return h
  }
  const north = mat3Mul(mat3Mul(mat3Mul(faceMat(3), faceMat(2)), faceMat(1)), faceMat(0))
  const south = mat3Mul(mat3Mul(mat3Mul(faceMat(4), faceMat(5)), faceMat(6)), faceMat(7))
  if (!includeStem) return mat3FrobDiff(mat3Mul(north, south), MAT3_ID)
  const stem = mat3Mul(mat3Dag(linksC[0]!), mat3Dag(linksC[8]!))
  const southAtNorth = mat3Mul(mat3Mul(stem, south), mat3Dag(stem))
  return mat3FrobDiff(mat3Mul(north, southAtNorth), MAT3_ID)
}

export interface OctahedralGaugeSummary {
  readonly delta27UnitErr: number
  readonly delta27GaussErr: number
  readonly delta27BianchiErr: number
  readonly lpsS5UnitErr: number
  readonly lpsS5GaussErr: number
  readonly lpsS5BianchiErr: number
  readonly lpsS13UnitErr: number
  readonly lpsS13GaussErr: number
  readonly lpsS13BianchiErr: number
  readonly brokenLinkGaussErr: number
}

export function verifyOctahedralGaugeModels(
  d27: Delta27Group,
  g2t: readonly Mat2[],
  lpsS5Su2: readonly Mat2[],
  lpsS13Su2: readonly Mat2[],
): OctahedralGaugeSummary {
  const ports = buildOctPorts()
  const lpsS5Su3 = buildLpsSu3Pool(lpsS5Su2)
  const lpsS13Su3 = buildLpsSu3Pool(lpsS13Su2)

  const d27Idx = [1, 3, 4, 7, 10, 14, 17, 20, 22, 5, 11, 19]
  const t2Idx = [2, 4, 6, 9, 12, 15, 18, 21, 3, 8, 13, 23]
  const lcD27 = d27Idx.map((i) => d27.mats[i]!)
  const lw2t = t2Idx.map((i) => g2t[i]!)
  const gvCD27 = [1, 3, 7, 13, 19, 25].map((i) => d27.mats[i]!)
  const gvW2t = [2, 4, 9, 14, 19, 22].map((i) => g2t[i]!)

  const uD27 = buildOctCovariantMatrix(ports, lcD27, lw2t, true, 0.35, 0.25)
  const delta27UnitErr = denseUnitarityErr(uD27.re, uD27.im, 144)
  const delta27GaussErr = octGaussCovErr(ports, lcD27, lw2t, gvCD27, gvW2t, true)
  const delta27BianchiErr = octBianchiErr(lcD27, true)
  const brokenLinkGaussErr = octGaussCovErr(ports, lcD27, lw2t, gvCD27, gvW2t, false)

  const lcS5 = Array.from({ length: 12 }, (_, e) => lpsS5Su3[(e * 17 + 5) % lpsS5Su3.length]!)
  const lwS5 = Array.from({ length: 12 }, (_, e) => lpsS5Su2[(e * 7 + 3) % lpsS5Su2.length]!)
  const lcS13 = Array.from({ length: 12 }, (_, e) => lpsS13Su3[(e * 19 + 7) % lpsS13Su3.length]!)
  const lwS13 = Array.from({ length: 12 }, (_, e) => lpsS13Su2[(e * 11 + 5) % lpsS13Su2.length]!)
  const gvCS5 = [1, 11, 23, 37, 53, 71].map((i) => lpsS5Su3[i]!)
  const gvWS5 = [2, 7, 13, 19, 29, 41].map((i) => lpsS5Su2[i]!)
  const gvCS13 = [3, 17, 31, 47, 61, 83].map((i) => lpsS13Su3[i]!)
  const gvWS13 = [4, 9, 15, 27, 35, 49].map((i) => lpsS13Su2[i]!)

  const uS5 = buildOctCovariantMatrix(ports, lcS5, lwS5, true, 0.35, 0.25)
  const lpsS5UnitErr = denseUnitarityErr(uS5.re, uS5.im, 144)
  const lpsS5GaussErr = octGaussCovErr(ports, lcS5, lwS5, gvCS5, gvWS5, true)
  const lpsS5BianchiErr = octBianchiErr(lcS5, true)

  const uS13 = buildOctCovariantMatrix(ports, lcS13, lwS13, true, 0.35, 0.25)
  const lpsS13UnitErr = denseUnitarityErr(uS13.re, uS13.im, 144)
  const lpsS13GaussErr = octGaussCovErr(ports, lcS13, lwS13, gvCS13, gvWS13, true)
  const lpsS13BianchiErr = octBianchiErr(lcS13, true)

  return {
    delta27UnitErr,
    delta27GaussErr,
    delta27BianchiErr,
    lpsS5UnitErr,
    lpsS5GaussErr,
    lpsS5BianchiErr,
    lpsS13UnitErr,
    lpsS13GaussErr,
    lpsS13BianchiErr,
    brokenLinkGaussErr,
  }
}

export function computeOctahedralBrokenLinkGaussErr(
  d27: Delta27Group,
  g2t: readonly Mat2[],
): number {
  const ports = buildOctPorts()
  const d27Idx = [1, 3, 4, 7, 10, 14, 17, 20, 22, 5, 11, 19]
  const t2Idx = [2, 4, 6, 9, 12, 15, 18, 21, 3, 8, 13, 23]
  const lcD27 = d27Idx.map((i) => d27.mats[i]!)
  const lw2t = t2Idx.map((i) => g2t[i]!)
  const gvCD27 = [1, 3, 7, 13, 19, 25].map((i) => d27.mats[i]!)
  const gvW2t = [2, 4, 9, 14, 19, 22].map((i) => g2t[i]!)
  return octGaussCovErr(ports, lcD27, lw2t, gvCD27, gvW2t, false)
}

/**
 * Exact 8-plaquette octahedral Delta(27) character expansion harmonized to the SAME
 * Wilson action convention S = (beta / 3) * Re Tr(W) as the 4D D_4 / 3 D_4 Monte Carlo.
 * Under Re Tr(1) = 3, Re Tr(omega I) = -3/2, Re Tr(non-central) = 0:
 *   exp((beta/3) * (Re Tr - 3)) gives 1, ec = exp(-1.5 beta), en = exp(-1.0 beta).
 */
export function evalOctahedralDelta27Character(beta: number): {
  readonly plaq: number
  readonly cv: number
  readonly defectProb: number
} {
  const ec = Math.exp(-1.5 * beta)
  const en = Math.exp(-1.0 * beta)
  const ct = (1 + 2 * ec + 24 * en) / 27
  const ct1 = (-3 * ec - 24 * en) / 27
  const ct2 = (4.5 * ec + 24 * en) / 27
  const ca = (1 + 2 * ec - 3 * en) / 27
  const ca1 = (-3 * ec + 3 * en) / 27
  const ca2 = (4.5 * ec - 3 * en) / 27
  const c3 = (1 - ec) / 27
  const c31 = (1.5 * ec) / 27
  const c32 = (-2.25 * ec) / 27

  const term = (w: number, f: number, f1: number, f2: number): readonly [number, number, number] => {
    const f6 = f ** 6
    const f7 = f6 * f
    const f8 = f7 * f
    return [w * f8, w * 8 * f7 * f1, w * (56 * f6 * f1 * f1 + 8 * f7 * f2)]
  }
  const [z0, d10, d20] = term(1, ct, ct1, ct2)
  const [z1, d11, d21] = term(8, ca, ca1, ca2)
  const [z2, d12, d22] = term(18, c3, c31, c32)
  const z = z0 + z1 + z2
  const z1Tot = d10 + d11 + d12
  const z2Tot = d20 + d21 + d22
  const plaq = 1 + z1Tot / (8 * z)
  const d2LogZ = Math.max(0, (z2Tot * z - z1Tot * z1Tot) / (z * z))
  const cv = (beta * beta * d2LogZ) / 8
  const defectProb = (2 * ec + 24 * en) / (1 + 2 * ec + 24 * en)
  return { plaq, cv, defectProb }
}

// =================================================================================================
// 5. PARTS C & D: CONFINING FLUX-LOOP BAG CARRIER IN U_*^{3x2} & SUSTAINED C-ODD VALENCE CYCLE
// =================================================================================================

function applyBrickworkBond(
  re: Float64Array,
  im: Float64Array,
  i: number,
  j: number,
  angle: number,
): void {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const aRe = re[i]!
  const aIm = im[i]!
  const bRe = re[j]!
  const bIm = im[j]!
  re[i] = aRe * c + s * bIm
  im[i] = aIm * c - s * bRe
  re[j] = bRe * c + s * aIm
  im[j] = bIm * c - s * aRe
}

export function applyConfiningBagBeat(
  re: Float64Array,
  im: Float64Array,
  alpha: number,
  sigmaE = LQPC_SIGMA_E_SU3,
  kappaPortal = LQPC_KAPPA_PORTAL,
  kappaBulk = LQPC_KAPPA_BULK,
  betaMix = LQPC_BETA_MIX,
  phiOdd = LQPC_PHI_ODD,
): void {
  const nR = LQPC_R_MAX + 1
  const applyUe = (coeff: number): void => {
    for (let r = 0; r < nR; r += 1) {
      const th = -coeff * r
      const cs = Math.cos(th)
      const sn = Math.sin(th)
      for (let ch = 0; ch < 2; ch += 1) {
        const idx = 2 * r + ch
        const aRe = re[idx]!
        const aIm = im[idx]!
        re[idx] = aRe * cs - aIm * sn
        im[idx] = aRe * sn + aIm * cs
      }
    }
  }
  const applyHop = (dt: number): void => {
    const kp = kappaPortal * dt
    const kb = kappaBulk * dt
    for (let ch = 0; ch < 2; ch += 1) {
      for (let r = 0; r + 1 < nR; r += 2) {
        applyBrickworkBond(re, im, 2 * r + ch, 2 * (r + 1) + ch, r === 0 ? 0.5 * kp : 0.5 * kb)
      }
      for (let r = 1; r + 1 < nR; r += 2) {
        applyBrickworkBond(re, im, 2 * r + ch, 2 * (r + 1) + ch, kb)
      }
      for (let r = 0; r + 1 < nR; r += 2) {
        applyBrickworkBond(re, im, 2 * r + ch, 2 * (r + 1) + ch, r === 0 ? 0.5 * kp : 0.5 * kb)
      }
    }
  }
  const applyBagChiral = (): void => {
    const cHalf = Math.cos(0.5 * phiOdd)
    const sHalf = Math.sin(0.5 * phiOdd)
    const mulPhase = (idx: number, cs: number, sn: number): void => {
      const aRe = re[idx]!
      const aIm = im[idx]!
      re[idx] = aRe * cs - aIm * sn
      im[idx] = aRe * sn + aIm * cs
    }
    mulPhase(0, cHalf, -sHalf)
    mulPhase(1, cHalf, sHalf)
    applyBrickworkBond(re, im, 0, 1, betaMix)
    mulPhase(0, cHalf, -sHalf)
    mulPhase(1, cHalf, sHalf)
  }

  const dt = 0.25
  const eHalfSub = 0.5 * dt * alpha * sigmaE
  for (let s = 0; s < 2; s += 1) {
    applyUe(eHalfSub)
    applyHop(dt)
    applyUe(eHalfSub)
  }
  applyBagChiral()
  for (let s = 0; s < 2; s += 1) {
    applyUe(eHalfSub)
    applyHop(dt)
    applyUe(eHalfSub)
  }
}

export function confiningBagUnitarityErr(
  alpha: number,
  sigmaE = LQPC_SIGMA_E_SU3,
  betaMix = LQPC_BETA_MIX,
  phiOdd = LQPC_PHI_ODD,
): number {
  const dim = 2 * (LQPC_R_MAX + 1)
  const uRe = new Float64Array(dim * dim)
  const uIm = new Float64Array(dim * dim)
  for (let j = 0; j < dim; j += 1) {
    const re = new Float64Array(dim)
    const im = new Float64Array(dim)
    re[j] = 1
    applyConfiningBagBeat(re, im, alpha, sigmaE, LQPC_KAPPA_PORTAL, LQPC_KAPPA_BULK, betaMix, phiOdd)
    for (let i = 0; i < dim; i += 1) {
      uRe[i * dim + j] = re[i]!
      uIm[i * dim + j] = im[i]!
    }
  }
  return denseUnitarityErr(uRe, uIm, dim)
}

export interface AlphaScanRowResult {
  readonly alpha: number
  readonly sigmaE: number
  readonly cT0: number
  readonly cT2: number
  readonly cT10: number
  readonly cT20: number
  readonly cT40: number
  readonly cMean1To40: number
  readonly cMin1To40: number
  readonly cB1Mean1To40: number
  readonly leakS1Mean: number
  readonly leakS2Mean: number
  readonly leakS3Mean: number
  readonly leakOuterRGe4Mean: number
  readonly leakOuterRGe4T40: number
  readonly vOddCycleMean1To40: number
  readonly maxNormErr: number
  readonly cHist: readonly number[]
  readonly vOddHist: readonly number[]
}

/**
 * Effective 1D radial flux-string proxy on r = 0..LQPC_R_MAX (zero dynamical gauge links
 * or Gauss constraints on the 122-amplitude chain; radial potential V(r) = alpha * sigma_E * r).
 */
export function runConfiningBagTrajectoryWithKappas(
  alpha: number,
  sigmaE = LQPC_SIGMA_E_SU3,
  kappaPortal = LQPC_KAPPA_PORTAL,
  kappaBulk = LQPC_KAPPA_BULK,
  betaMix = LQPC_BETA_MIX,
  phiOdd = LQPC_PHI_ODD,
): AlphaScanRowResult {
  const dim = 2 * (LQPC_R_MAX + 1)
  const re = new Float64Array(dim)
  const im = new Float64Array(dim)
  re[0] = 1 / SQRT2
  re[1] = 1 / SQRT2

  const cHist: number[] = []
  const b1Hist: number[] = []
  const s1Hist: number[] = []
  const s2Hist: number[] = []
  const s3Hist: number[] = []
  const outHist: number[] = []
  const vHist: number[] = []
  let maxNormErr = 0

  const sample = (): void => {
    const p0p = re[0]! * re[0]! + im[0]! * im[0]!
    const p0m = re[1]! * re[1]! + im[1]! * im[1]!
    const p0 = p0p + p0m
    const p1 = re[2]! * re[2]! + im[2]! * im[2]! + re[3]! * re[3]! + im[3]! * im[3]!
    const p2 = re[4]! * re[4]! + im[4]! * im[4]! + re[5]! * re[5]! + im[5]! * im[5]!
    const p3 = re[6]! * re[6]! + im[6]! * im[6]! + re[7]! * re[7]! + im[7]! * im[7]!
    let pOut = 0
    for (let r = 4; r <= LQPC_R_MAX; r += 1) {
      pOut +=
        re[2 * r]! * re[2 * r]! +
        im[2 * r]! * im[2 * r]! +
        re[2 * r + 1]! * re[2 * r + 1]! +
        im[2 * r + 1]! * im[2 * r + 1]!
    }
    const normSq = p0 + p1 + p2 + p3 + pOut
    maxNormErr = Math.max(maxNormErr, Math.abs(normSq - 1))
    cHist.push(p0)
    b1Hist.push(p0 + p1)
    s1Hist.push(p1)
    s2Hist.push(p2)
    s3Hist.push(p3)
    outHist.push(pOut)
    vHist.push(p0p - p0m)
  }

  sample()
  for (let t = 1; t <= LQPC_N_BEATS; t += 1) {
    applyConfiningBagBeat(re, im, alpha, sigmaE, kappaPortal, kappaBulk, betaMix, phiOdd)
    sample()
  }

  let cSum = 0
  let cMin = Number.POSITIVE_INFINITY
  let b1Sum = 0
  let s1Sum = 0
  let s2Sum = 0
  let s3Sum = 0
  let outSum = 0
  let vSum = 0
  for (let t = 1; t <= LQPC_N_BEATS; t += 1) {
    cSum += cHist[t]!
    cMin = Math.min(cMin, cHist[t]!)
    b1Sum += b1Hist[t]!
    s1Sum += s1Hist[t]!
    s2Sum += s2Hist[t]!
    s3Sum += s3Hist[t]!
    outSum += outHist[t]!
    vSum += vHist[t]!
  }
  const invT = 1 / LQPC_N_BEATS
  return {
    alpha,
    sigmaE,
    cT0: cHist[0]!,
    cT2: cHist[2]!,
    cT10: cHist[10]!,
    cT20: cHist[20]!,
    cT40: cHist[40]!,
    cMean1To40: cSum * invT,
    cMin1To40: cMin,
    cB1Mean1To40: b1Sum * invT,
    leakS1Mean: s1Sum * invT,
    leakS2Mean: s2Sum * invT,
    leakS3Mean: s3Sum * invT,
    leakOuterRGe4Mean: outSum * invT,
    leakOuterRGe4T40: outHist[LQPC_N_BEATS]!,
    vOddCycleMean1To40: vSum * invT,
    maxNormErr,
    cHist,
    vOddHist: vHist,
  }
}

export function runConfiningBagTrajectory(
  alpha: number,
  sigmaE = LQPC_SIGMA_E_SU3,
  betaMix = LQPC_BETA_MIX,
  phiOdd = LQPC_PHI_ODD,
): AlphaScanRowResult {
  return runConfiningBagTrajectoryWithKappas(
    alpha,
    sigmaE,
    LQPC_KAPPA_PORTAL,
    LQPC_KAPPA_BULK,
    betaMix,
    phiOdd,
  )
}

export interface HyperbolicWalkControlResult {
  readonly alpha: number
  readonly cT2: number
  readonly cT10: number
  readonly cT40: number
  readonly cMean1To40: number
  readonly cB1Mean1To40: number
  readonly leakOuterRGe4Mean: number
  readonly maxNormErr: number
}

export function runHyperbolic1819WalkControl(
  alpha: number,
  sigmaE = LQPC_SIGMA_E_SU3,
): HyperbolicWalkControlResult {
  const len = LQPC_R_MAX + 1
  const stRe = new Float64Array(2 * len)
  const stIm = new Float64Array(2 * len)
  stRe[1] = 1
  const cosW = Math.sqrt(18 / 19)
  const sinW = Math.sqrt(1 / 19)

  const cHist: number[] = []
  const b1Hist: number[] = []
  const outHist: number[] = []
  let maxNormErr = 0

  const sample = (): void => {
    const pAt = (r: number): number =>
      stRe[2 * r]! * stRe[2 * r]! +
      stIm[2 * r]! * stIm[2 * r]! +
      stRe[2 * r + 1]! * stRe[2 * r + 1]! +
      stIm[2 * r + 1]! * stIm[2 * r + 1]!
    const p0 = pAt(0)
    const p1 = pAt(1)
    let tot = p0 + p1
    let pOut = 0
    for (let r = 2; r < len; r += 1) {
      const pr = pAt(r)
      tot += pr
      if (r >= 4) pOut += pr
    }
    maxNormErr = Math.max(maxNormErr, Math.abs(tot - 1))
    cHist.push(p0)
    b1Hist.push(p0 + p1)
    outHist.push(pOut)
  }

  sample()
  for (let t = 1; t <= LQPC_N_BEATS; t += 1) {
    for (let r = 0; r < len; r += 1) {
      const th = -0.5 * alpha * sigmaE * r
      const cs = Math.cos(th)
      const sn = Math.sin(th)
      for (let d = 0; d < 2; d += 1) {
        const idx = 2 * r + d
        const aRe = stRe[idx]!
        const aIm = stIm[idx]!
        stRe[idx] = aRe * cs - aIm * sn
        stIm[idx] = aRe * sn + aIm * cs
      }
    }
    const shRe = new Float64Array(2 * len)
    const shIm = new Float64Array(2 * len)
    for (let r = 0; r < len; r += 1) {
      if (r + 1 < len) {
        shRe[2 * (r + 1) + 1] = shRe[2 * (r + 1) + 1]! + stRe[2 * r + 1]!
        shIm[2 * (r + 1) + 1] = shIm[2 * (r + 1) + 1]! + stIm[2 * r + 1]!
      } else {
        shRe[2 * r] = shRe[2 * r]! + stRe[2 * r + 1]!
        shIm[2 * r] = shIm[2 * r]! + stIm[2 * r + 1]!
      }
      if (r > 0) {
        shRe[2 * (r - 1)] = shRe[2 * (r - 1)]! + stRe[2 * r]!
        shIm[2 * (r - 1)] = shIm[2 * (r - 1)]! + stIm[2 * r]!
      } else {
        shRe[1] = shRe[1]! + stRe[0]!
        shIm[1] = shIm[1]! + stIm[0]!
      }
    }
    stRe[0] = shRe[0]!
    stIm[0] = shIm[0]!
    stRe[1] = shRe[1]!
    stIm[1] = shIm[1]!
    for (let r = 1; r < len; r += 1) {
      const iRe = shRe[2 * r]!
      const iIm = shIm[2 * r]!
      const oRe = shRe[2 * r + 1]!
      const oIm = shIm[2 * r + 1]!
      stRe[2 * r] = cosW * iRe - sinW * oRe
      stIm[2 * r] = cosW * iIm - sinW * oIm
      stRe[2 * r + 1] = sinW * iRe + cosW * oRe
      stIm[2 * r + 1] = sinW * iIm + cosW * oIm
    }
    for (let r = 0; r < len; r += 1) {
      const th = -0.5 * alpha * sigmaE * r
      const cs = Math.cos(th)
      const sn = Math.sin(th)
      for (let d = 0; d < 2; d += 1) {
        const idx = 2 * r + d
        const aRe = stRe[idx]!
        const aIm = stIm[idx]!
        stRe[idx] = aRe * cs - aIm * sn
        stIm[idx] = aRe * sn + aIm * cs
      }
    }
    sample()
  }

  let cSum = 0
  let b1Sum = 0
  let outSum = 0
  for (let t = 1; t <= LQPC_N_BEATS; t += 1) {
    cSum += cHist[t]!
    b1Sum += b1Hist[t]!
    outSum += outHist[t]!
  }
  const invT = 1 / LQPC_N_BEATS
  return {
    alpha,
    cT2: cHist[2]!,
    cT10: cHist[10]!,
    cT40: cHist[40]!,
    cMean1To40: cSum * invT,
    cB1Mean1To40: b1Sum * invT,
    leakOuterRGe4Mean: outSum * invT,
    maxNormErr,
  }
}

export interface CayleyBoundCheckResult {
  readonly alpha: number
  readonly hopJ: number
  readonly deltaGap: number
  readonly bExt: number
  readonly leanLowerBound: number
  readonly measuredMinC40: number
  readonly measuredMeanC40: number
  readonly energyDriftMax: number
  readonly unitarityErr: number
}

function solveTridiagComplex(
  a: readonly Complex[],
  b: readonly Complex[],
  c: readonly Complex[],
  rhs: readonly Complex[],
): Complex[] {
  const n = b.length
  const cp: Complex[] = new Array<Complex>(n).fill(C_ZERO)
  const dp: Complex[] = new Array<Complex>(n).fill(C_ZERO)
  cp[0] = cDiv(c[0]!, b[0]!)
  dp[0] = cDiv(rhs[0]!, b[0]!)
  for (let i = 1; i < n; i += 1) {
    const denom = cSub(b[i]!, cMul(a[i]!, cp[i - 1]!))
    if (i + 1 < n) cp[i] = cDiv(c[i]!, denom)
    dp[i] = cDiv(cSub(rhs[i]!, cMul(a[i]!, dp[i - 1]!)), denom)
  }
  const x: Complex[] = new Array<Complex>(n).fill(C_ZERO)
  x[n - 1] = dp[n - 1]!
  for (let i = n - 2; i >= 0; i -= 1) {
    x[i] = cSub(dp[i]!, cMul(cp[i]!, x[i + 1]!))
  }
  return x
}

export function runCayleyEnergyBoundCheckKappas(
  alpha: number,
  hopJ0: number,
  hopJBulk: number,
): CayleyBoundCheckResult {
  const n = LQPC_R_MAX + 1
  const diagH = Array.from({ length: n }, (_, r) => alpha * LQPC_SIGMA_E_SU3 * r)
  const hopBetween = (r: number): number => (r === 0 ? hopJ0 : hopJBulk)
  const applyH = (v: readonly Complex[]): Complex[] => {
    const out: Complex[] = new Array<Complex>(n).fill(C_ZERO)
    for (let r = 0; r < n; r += 1) {
      let acc = cScale(v[r]!, diagH[r]!)
      if (r > 0) acc = cAdd(acc, cScale(v[r - 1]!, hopBetween(r - 1)))
      if (r + 1 < n) acc = cAdd(acc, cScale(v[r + 1]!, hopBetween(r)))
      out[r] = acc
    }
    return out
  }
  const aSub = Array.from({ length: n }, (_, r) => (r > 0 ? cNew(0, 0.5 * hopBetween(r - 1)) : C_ZERO))
  const cSup = Array.from({ length: n }, (_, r) => (r + 1 < n ? cNew(0, 0.5 * hopBetween(r)) : C_ZERO))
  const bDiag = diagH.map((d) => cNew(1, 0.5 * d))

  const step = (v: readonly Complex[]): Complex[] => {
    const hv = applyH(v)
    const rhs = v.map((vr, r) => cSub(vr, cNew(-0.5 * hv[r]!.im, 0.5 * hv[r]!.re)))
    return solveTridiagComplex(aSub, bDiag, cSup, rhs)
  }

  const uRe = new Float64Array(n * n)
  const uIm = new Float64Array(n * n)
  for (let j = 0; j < n; j += 1) {
    const e: Complex[] = new Array<Complex>(n).fill(C_ZERO)
    e[j] = C_ONE
    const col = step(e)
    for (let i = 0; i < n; i += 1) {
      uRe[i * n + j] = col[i]!.re
      uIm[i * n + j] = col[i]!.im
    }
  }
  const unitarityErr = denseUnitarityErr(uRe, uIm, n)

  let psi: Complex[] = new Array<Complex>(n).fill(C_ZERO)
  psi[0] = C_ONE
  let minC = 1
  let sumC = 0
  let maxDrift = 0
  for (let t = 1; t <= LQPC_N_BEATS; t += 1) {
    psi = step(psi)
    const c = cNormSq(psi[0]!)
    minC = Math.min(minC, c)
    sumC += c
    const hpsi = applyH(psi)
    let eExp = 0
    for (let r = 0; r < n; r += 1) eExp += cMul(cConj(psi[r]!), hpsi[r]!).re
    maxDrift = Math.max(maxDrift, Math.abs(eExp))
  }

  const deltaGap = alpha * LQPC_SIGMA_E_SU3
  const bExt = 2 * hopJBulk
  const leanLowerBound =
    deltaGap > bExt
      ? ((deltaGap - bExt) * (deltaGap - bExt)) /
        ((deltaGap - bExt) * (deltaGap - bExt) + 4 * hopJ0 * hopJ0)
      : 0

  return {
    alpha,
    hopJ: hopJ0,
    deltaGap,
    bExt,
    leanLowerBound,
    measuredMinC40: minC,
    measuredMeanC40: sumC / LQPC_N_BEATS,
    energyDriftMax: maxDrift,
    unitarityErr,
  }
}

export function runCayleyEnergyBoundCheck(alpha: number, hopJ = 0.45): CayleyBoundCheckResult {
  return runCayleyEnergyBoundCheckKappas(alpha, hopJ, hopJ)
}

export interface COddValenceCycleAudit {
  readonly confinedCycleMean: number
  readonly confinedCFlipMaxErr: number
  readonly cSymmetricPhi0CycleMean: number
  readonly cSymmetricPhi0MaxAbs: number
  readonly unconfinedAlpha0CycleMean: number
  readonly decoupledAnalyticOmegaEff: number
  readonly decoupledAnalyticAmp2NxNz: number
  readonly decoupledFormulaMaxErr: number
  readonly confinedVOddSeries: readonly number[]
}

export function runCOddValenceCycleAudit(
  alphaConf = 1.5,
  betaMix = LQPC_BETA_MIX,
  phiOdd = LQPC_PHI_ODD,
): COddValenceCycleAudit {
  const pos = runConfiningBagTrajectory(alphaConf, LQPC_SIGMA_E_SU3, betaMix, phiOdd)
  const neg = runConfiningBagTrajectory(alphaConf, LQPC_SIGMA_E_SU3, betaMix, -phiOdd)
  const sym = runConfiningBagTrajectory(alphaConf, LQPC_SIGMA_E_SU3, betaMix, 0)
  const unc = runConfiningBagTrajectory(0, LQPC_SIGMA_E_SU3, betaMix, phiOdd)

  let cFlipMaxErr = 0
  let phi0MaxAbs = 0
  for (let t = 1; t <= LQPC_N_BEATS; t += 1) {
    cFlipMaxErr = Math.max(cFlipMaxErr, Math.abs(pos.vOddHist[t]! + neg.vOddHist[t]!))
    phi0MaxAbs = Math.max(phi0MaxAbs, Math.abs(sym.vOddHist[t]!))
  }

  const cb = Math.cos(betaMix)
  const sb = Math.sin(betaMix)
  const sp = Math.sin(phiOdd)
  const cp = Math.cos(phiOdd)
  const cosOm = cb * cp
  const sinOm = Math.sqrt(sb * sb + cb * cb * sp * sp)
  const omegaEff = Math.atan2(sinOm, cosOm)
  const amp2NxNz = (2 * sb * cb * sp) / (sb * sb + cb * cb * sp * sp)

  const stRe = new Float64Array([1 / SQRT2, 1 / SQRT2])
  const stIm = new Float64Array([0, 0])
  const cHalf = Math.cos(0.5 * phiOdd)
  const sHalf = Math.sin(0.5 * phiOdd)
  let maxDecErr = 0
  for (let t = 1; t <= LQPC_N_BEATS; t += 1) {
    const mulP = (idx: number, cs: number, sn: number): void => {
      const aRe = stRe[idx]!
      const aIm = stIm[idx]!
      stRe[idx] = aRe * cs - aIm * sn
      stIm[idx] = aRe * sn + aIm * cs
    }
    mulP(0, cHalf, -sHalf)
    mulP(1, cHalf, sHalf)
    applyBrickworkBond(stRe, stIm, 0, 1, betaMix)
    mulP(0, cHalf, -sHalf)
    mulP(1, cHalf, sHalf)
    const numV =
      stRe[0]! * stRe[0]! + stIm[0]! * stIm[0]! - (stRe[1]! * stRe[1]! + stIm[1]! * stIm[1]!)
    const anaV = amp2NxNz * Math.sin(omegaEff * t) ** 2
    maxDecErr = Math.max(maxDecErr, Math.abs(numV - anaV))
  }

  return {
    confinedCycleMean: pos.vOddCycleMean1To40,
    confinedCFlipMaxErr: cFlipMaxErr,
    cSymmetricPhi0CycleMean: sym.vOddCycleMean1To40,
    cSymmetricPhi0MaxAbs: phi0MaxAbs,
    unconfinedAlpha0CycleMean: unc.vOddCycleMean1To40,
    decoupledAnalyticOmegaEff: omegaEff,
    decoupledAnalyticAmp2NxNz: amp2NxNz,
    decoupledFormulaMaxErr: maxDecErr,
    confinedVOddSeries: pos.vOddHist,
  }
}

// =================================================================================================
// 6. PART E: GENUINE COUPLED MULTI-BEAT UNITARY CIRCUIT ON H_bag x H_mem x H_act x H_wake (B-50)
// =================================================================================================

function herm3TraceDistance(
  rho1Re: readonly (readonly number[])[],
  rho1Im: readonly (readonly number[])[],
  rho0Re: readonly (readonly number[])[],
  rho0Im: readonly (readonly number[])[],
): number {
  const aRe: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  const aIm: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      aRe[i]![j] = rho1Re[i]![j]! - rho0Re[i]![j]!
      aIm[i]![j] = rho1Im[i]![j]! - rho0Im[i]![j]!
    }
  }
  const pairs: readonly (readonly [number, number])[] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ]
  for (let iter = 0; iter < 30; iter += 1) {
    for (const [p, q] of pairs) {
      const pqRe = aRe[p]![q]!
      const pqIm = aIm[p]![q]!
      const mag = Math.hypot(pqRe, pqIm)
      if (mag < 1e-15) continue
      const uRe = pqRe / mag
      const uIm = pqIm / mag
      const tau = (aRe[q]![q]! - aRe[p]![p]!) / (2 * mag)
      const t =
        tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
      const c = 1 / Math.sqrt(1 + t * t)
      const s = t * c
      const tmpRe = aRe.map((r) => [...r])
      const tmpIm = aIm.map((r) => [...r])
      for (let r = 0; r < 3; r += 1) {
        const rpRe = aRe[r]![p]!
        const rpIm = aIm[r]![p]!
        const rqRe = aRe[r]![q]!
        const rqIm = aIm[r]![q]!
        // rq * u^dag = (rqRe + i rqIm)(uRe - i uIm)
        const rqudRe = rqRe * uRe + rqIm * uIm
        const rqudIm = rqIm * uRe - rqRe * uIm
        // rp * u
        const rpuRe = rpRe * uRe - rpIm * uIm
        const rpuIm = rpRe * uIm + rpIm * uRe
        tmpRe[r]![p] = rpRe * c - rqudRe * s
        tmpIm[r]![p] = rpIm * c - rqudIm * s
        tmpRe[r]![q] = rpuRe * s + rqRe * c
        tmpIm[r]![q] = rpuIm * s + rqIm * c
      }
      for (let i = 0; i < 3; i += 1) {
        for (let j = 0; j < 3; j += 1) {
          aRe[i]![j] = tmpRe[i]![j]!
          aIm[i]![j] = tmpIm[i]![j]!
        }
      }
      for (let k = 0; k < 3; k += 1) {
        const pkRe = tmpRe[p]![k]!
        const pkIm = tmpIm[p]![k]!
        const qkRe = tmpRe[q]![k]!
        const qkIm = tmpIm[q]![k]!
        const qkuRe = qkRe * uRe - qkIm * uIm
        const qkuIm = qkRe * uIm + qkIm * uRe
        const pkudRe = pkRe * uRe + pkIm * uIm
        const pkudIm = pkIm * uRe - pkRe * uIm
        aRe[p]![k] = pkRe * c - qkuRe * s
        aIm[p]![k] = pkIm * c - qkuIm * s
        aRe[q]![k] = pkudRe * s + qkRe * c
        aIm[q]![k] = pkudIm * s + qkIm * c
      }
      aRe[p]![q] = 0
      aIm[p]![q] = 0
      aRe[q]![p] = 0
      aIm[q]![p] = 0
    }
  }
  return 0.5 * (Math.abs(aRe[0]![0]!) + Math.abs(aRe[1]![1]!) + Math.abs(aRe[2]![2]!))
}

function applyBag1dRadial(
  re: Float64Array,
  im: Float64Array,
  nBag: number,
  alpha: number,
  sigmaE: number,
  kappaPortal: number,
  kappaBulk: number,
  dagger: boolean,
): void {
  const sgn = dagger ? -1 : 1
  const dt = 0.25
  const eHalf = 0.5 * dt * alpha * sigmaE * sgn
  const kp = kappaPortal * dt * sgn
  const kb = kappaBulk * dt * sgn
  for (let s = 0; s < 4; s += 1) {
    for (let r = 0; r < nBag; r += 1) {
      const th = -eHalf * r
      const cs = Math.cos(th)
      const sn = Math.sin(th)
      const aRe = re[r]!
      const aIm = im[r]!
      re[r] = aRe * cs - aIm * sn
      im[r] = aRe * sn + aIm * cs
    }
    for (let r = 0; r + 1 < nBag; r += 2) {
      applyBrickworkBond(re, im, r, r + 1, r === 0 ? 0.5 * kp : 0.5 * kb)
    }
    for (let r = 1; r + 1 < nBag; r += 2) {
      applyBrickworkBond(re, im, r, r + 1, kb)
    }
    for (let r = 0; r + 1 < nBag; r += 2) {
      applyBrickworkBond(re, im, r, r + 1, r === 0 ? 0.5 * kp : 0.5 * kb)
    }
    for (let r = 0; r < nBag; r += 1) {
      const th = -eHalf * r
      const cs = Math.cos(th)
      const sn = Math.sin(th)
      const aRe = re[r]!
      const aIm = im[r]!
      re[r] = aRe * cs - aIm * sn
      im[r] = aRe * sn + aIm * cs
    }
  }
}

function applyWake1dStep(
  re: Float64Array,
  im: Float64Array,
  nWake: number,
  rWall: number,
  dagger: boolean,
): void {
  const cosW = Math.sqrt(18 / 19)
  const sinW = Math.sqrt(1 / 19)
  const lim = Math.min(rWall, nWake - 1)
  if (!dagger) {
    const shRe = new Float64Array(re)
    const shIm = new Float64Array(im)
    for (let r = 0; r <= lim; r += 1) {
      shRe[2 * r] = 0
      shIm[2 * r] = 0
      shRe[2 * r + 1] = 0
      shIm[2 * r + 1] = 0
    }
    for (let r = 0; r <= lim; r += 1) {
      if (r < lim) {
        shRe[2 * (r + 1) + 1] = shRe[2 * (r + 1) + 1]! + re[2 * r + 1]!
        shIm[2 * (r + 1) + 1] = shIm[2 * (r + 1) + 1]! + im[2 * r + 1]!
      } else {
        shRe[2 * r] = shRe[2 * r]! + re[2 * r + 1]!
        shIm[2 * r] = shIm[2 * r]! + im[2 * r + 1]!
      }
      if (r > 0) {
        shRe[2 * (r - 1)] = shRe[2 * (r - 1)]! + re[2 * r]!
        shIm[2 * (r - 1)] = shIm[2 * (r - 1)]! + im[2 * r]!
      } else {
        shRe[1] = shRe[1]! + re[0]!
        shIm[1] = shIm[1]! + im[0]!
      }
    }
    re[0] = shRe[0]!
    im[0] = shIm[0]!
    re[1] = shRe[1]!
    im[1] = shIm[1]!
    for (let r = 1; r <= lim; r += 1) {
      const iRe = shRe[2 * r]!
      const iIm = shIm[2 * r]!
      const oRe = shRe[2 * r + 1]!
      const oIm = shIm[2 * r + 1]!
      re[2 * r] = cosW * iRe - sinW * oRe
      im[2 * r] = cosW * iIm - sinW * oIm
      re[2 * r + 1] = sinW * iRe + cosW * oRe
      im[2 * r + 1] = sinW * iIm + cosW * oIm
    }
  } else {
    const tmpRe = new Float64Array(re)
    const tmpIm = new Float64Array(im)
    for (let r = 1; r <= lim; r += 1) {
      const iRe = re[2 * r]!
      const iIm = im[2 * r]!
      const oRe = re[2 * r + 1]!
      const oIm = im[2 * r + 1]!
      tmpRe[2 * r] = cosW * iRe + sinW * oRe
      tmpIm[2 * r] = cosW * iIm + sinW * oIm
      tmpRe[2 * r + 1] = -sinW * iRe + cosW * oRe
      tmpIm[2 * r + 1] = -sinW * iIm + cosW * oIm
    }
    const outRe = new Float64Array(tmpRe)
    const outIm = new Float64Array(tmpIm)
    for (let r = 0; r <= lim; r += 1) {
      outRe[2 * r] = 0
      outIm[2 * r] = 0
      outRe[2 * r + 1] = 0
      outIm[2 * r + 1] = 0
    }
    for (let r = 0; r <= lim; r += 1) {
      if (r < lim) {
        outRe[2 * r + 1] = outRe[2 * r + 1]! + tmpRe[2 * (r + 1) + 1]!
        outIm[2 * r + 1] = outIm[2 * r + 1]! + tmpIm[2 * (r + 1) + 1]!
      } else {
        outRe[2 * r + 1] = outRe[2 * r + 1]! + tmpRe[2 * r]!
        outIm[2 * r + 1] = outIm[2 * r + 1]! + tmpIm[2 * r]!
      }
      if (r > 0) {
        outRe[2 * r] = outRe[2 * r]! + tmpRe[2 * (r - 1)]!
        outIm[2 * r] = outIm[2 * r]! + tmpIm[2 * (r - 1)]!
      } else {
        outRe[0] = outRe[0]! + tmpRe[1]!
        outIm[0] = outIm[0]! + tmpIm[1]!
      }
    }
    re.set(outRe)
    im.set(outIm)
  }
}

function applyCoupledHoldStep(
  re: Float64Array,
  im: Float64Array,
  nBag: number,
  nWake: number,
  alpha: number,
  gMem: 0 | 1,
  rWall: number,
  dagger: boolean,
): void {
  const idx = (rb: number, m: number, wr: number, dir: number, sw: number): number =>
    ((((rb * 3 + m) * nWake + wr) * 2 + dir) * 2) + sw

  const applyBackflow = (dag: boolean): void => {
    if (gMem === 0) return
    const ang = dag ? -0.5 * PI : 0.5 * PI
    applyBrickworkBond(re, im, idx(0, 1, 0, 0, 1), idx(1, 0, 0, 0, 1), ang)
  }

  const applyBagAll = (dag: boolean): void => {
    const bRe = new Float64Array(nBag)
    const bIm = new Float64Array(nBag)
    for (let m = 0; m < 3; m += 1) {
      for (let wr = 0; wr < nWake; wr += 1) {
        for (let dir = 0; dir < 2; dir += 1) {
          for (let sw = 0; sw < 2; sw += 1) {
            for (let rb = 0; rb < nBag; rb += 1) {
              const k = idx(rb, m, wr, dir, sw)
              bRe[rb] = re[k]!
              bIm[rb] = im[k]!
            }
            applyBag1dRadial(
              bRe,
              bIm,
              nBag,
              alpha,
              LQPC_SIGMA_E_SU3,
              LQPC_KAPPA_PORTAL,
              LQPC_KAPPA_BULK,
              dag,
            )
            for (let rb = 0; rb < nBag; rb += 1) {
              const k = idx(rb, m, wr, dir, sw)
              re[k] = bRe[rb]!
              im[k] = bIm[rb]!
            }
          }
        }
      }
    }
  }

  const applyWakeAll = (dag: boolean): void => {
    const wRe = new Float64Array(2 * nWake)
    const wIm = new Float64Array(2 * nWake)
    for (let rb = 0; rb < nBag; rb += 1) {
      for (let m = 0; m < 3; m += 1) {
        for (let sw = 0; sw < 2; sw += 1) {
          for (let wr = 0; wr < nWake; wr += 1) {
            const k0 = idx(rb, m, wr, 0, sw)
            const k1 = idx(rb, m, wr, 1, sw)
            wRe[2 * wr] = re[k0]!
            wIm[2 * wr] = im[k0]!
            wRe[2 * wr + 1] = re[k1]!
            wIm[2 * wr + 1] = im[k1]!
          }
          applyWake1dStep(wRe, wIm, nWake, rWall, dag)
          for (let wr = 0; wr < nWake; wr += 1) {
            const k0 = idx(rb, m, wr, 0, sw)
            const k1 = idx(rb, m, wr, 1, sw)
            re[k0] = wRe[2 * wr]!
            im[k0] = wIm[2 * wr]!
            re[k1] = wRe[2 * wr + 1]!
            im[k1] = wIm[2 * wr + 1]!
          }
        }
      }
    }
  }

  if (!dagger) {
    applyBagAll(false)
    applyWakeAll(false)
    applyBackflow(false)
  } else {
    applyBackflow(true)
    applyWakeAll(true)
    applyBagAll(true)
  }
}

export interface CoupledMemoryCircuitResult {
  readonly deltaPTraceDist: number
  readonly maxNormErr: number
  readonly roundtripInvErr: number
  readonly pBag0S1: number
}

export function runCoupledMemoryCircuit(
  alpha: number,
  gMem: 0 | 1,
  rWall: number,
  tHold: number,
): CoupledMemoryCircuitResult {
  const nBag = 12
  const nWake = 12
  const dimHold = nBag * 3 * nWake * 4
  const idx = (rb: number, m: number, wr: number, dir: number, sw: number): number =>
    ((((rb * 3 + m) * nWake + wr) * 2 + dir) * 2) + sw

  const evolve = (sIn: 0 | 1): {
    readonly rhoRe: number[][]
    readonly rhoIm: number[][]
    readonly maxNormErr: number
    readonly roundtripInvErr: number
    readonly pBag0: number
  } => {
    const re = new Float64Array(dimHold)
    const im = new Float64Array(dimHold)
    const mWritten = (gMem * sIn) % 3
    re[idx(0, mWritten, 0, 1, sIn)] = 1
    const initRe = new Float64Array(re)
    const initIm = new Float64Array(im)

    let maxNormErr = 0
    for (let t = 0; t < tHold; t += 1) {
      applyCoupledHoldStep(re, im, nBag, nWake, alpha, gMem, rWall, false)
      let nsq = 0
      for (let k = 0; k < dimHold; k += 1) nsq += re[k]! * re[k]! + im[k]! * im[k]!
      maxNormErr = Math.max(maxNormErr, Math.abs(nsq - 1))
    }

    const revRe = new Float64Array(re)
    const revIm = new Float64Array(im)
    for (let t = 0; t < tHold; t += 1) {
      applyCoupledHoldStep(revRe, revIm, nBag, nWake, alpha, gMem, rWall, true)
    }
    let invErrSq = 0
    for (let k = 0; k < dimHold; k += 1) {
      const dr = revRe[k]! - initRe[k]!
      const di = revIm[k]! - initIm[k]!
      invErrSq += dr * dr + di * di
    }
    const roundtripInvErr = Math.sqrt(invErrSq)

    const rhoRe = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    const rhoIm = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    let pBag0 = 0
    for (let rb = 0; rb < nBag; rb += 1) {
      for (let m = 0; m < 3; m += 1) {
        const aOut = rb === 0 ? m : 0
        for (let wr = 0; wr < nWake; wr += 1) {
          for (let dir = 0; dir < 2; dir += 1) {
            for (let sw = 0; sw < 2; sw += 1) {
              const k = idx(rb, m, wr, dir, sw)
              const p = re[k]! * re[k]! + im[k]! * im[k]!
              rhoRe[aOut]![aOut] = rhoRe[aOut]![aOut]! + p
              if (rb === 0) pBag0 += p
            }
          }
        }
      }
    }
    return { rhoRe, rhoIm, maxNormErr, roundtripInvErr, pBag0 }
  }

  const r0 = evolve(0)
  const r1 = evolve(1)
  return {
    deltaPTraceDist: herm3TraceDistance(r1.rhoRe, r1.rhoIm, r0.rhoRe, r0.rhoIm),
    maxNormErr: Math.max(r0.maxNormErr, r1.maxNormErr),
    roundtripInvErr: Math.max(r0.roundtripInvErr, r1.roundtripInvErr),
    pBag0S1: r1.pBag0,
  }
}

export function coupledHoldDenseUnitarityErr(alpha: number, rWall: number): number {
  const nBag = 6
  const nWake = 4
  const subDim = nBag * 3 * nWake * 2
  const fullDim = subDim * 2
  const idxSub = (rb: number, m: number, wr: number, dir: number): number =>
    (((rb * 3 + m) * nWake + wr) * 2) + dir
  const idxFull = (rb: number, m: number, wr: number, dir: number, sw: number): number =>
    idxSub(rb, m, wr, dir) * 2 + sw

  const uRe = new Float64Array(subDim * subDim)
  const uIm = new Float64Array(subDim * subDim)
  for (let rb = 0; rb < nBag; rb += 1) {
    for (let m = 0; m < 3; m += 1) {
      for (let wr = 0; wr < nWake; wr += 1) {
        for (let dir = 0; dir < 2; dir += 1) {
          const j = idxSub(rb, m, wr, dir)
          const re = new Float64Array(fullDim)
          const im = new Float64Array(fullDim)
          re[idxFull(rb, m, wr, dir, 1)] = 1
          applyCoupledHoldStep(re, im, nBag, nWake, alpha, 1, rWall, false)
          for (let rb2 = 0; rb2 < nBag; rb2 += 1) {
            for (let m2 = 0; m2 < 3; m2 += 1) {
              for (let wr2 = 0; wr2 < nWake; wr2 += 1) {
                for (let dir2 = 0; dir2 < 2; dir2 += 1) {
                  const i = idxSub(rb2, m2, wr2, dir2)
                  const k = idxFull(rb2, m2, wr2, dir2, 1)
                  uRe[i * subDim + j] = re[k]!
                  uIm[i * subDim + j] = im[k]!
                }
              }
            }
          }
        }
      }
    }
  }
  return denseUnitarityErr(uRe, uIm, subDim)
}

export interface WilsonMemoryCounterfactualAudit {
  readonly wilsonCenterGaugeInvMaxErr: number
  readonly circuitDim: number
  readonly globalUnitarityErr: number
  readonly coupledHoldDim: number
  readonly coupledJointDimWithAct: number
  readonly coupledDense144UnitarityErr: number
  readonly coupledRoundtripInvErr: number
  readonly coupledMaxNormErr: number
  readonly tHoldBeats: number
  readonly confinedCarrierRetentionTHold: number
  readonly deltaPActionIdealCircuit: number
  readonly deltaPActionConfinedOpenSink: number
  readonly deltaPActionZeroMemoryControl: number
  readonly deltaPActionUnconfinedAlpha0: number
  readonly deltaPActionClosedSinkBackflow: number
  readonly deltaPOpenWindow6To14Mean: number
  readonly deltaPClosedWindow6To14Mean: number
  readonly wakeVentedB1T1: number
  readonly wakeVentedB2T2: number
  readonly wakeVentedB3T3: number
  readonly wakeReturnProbT4ToT40Max: number
  readonly closedSinkReturnProbMax: number
}

export function runWilsonMemoryCounterfactualAudit(
  d27: Delta27Group,
  tHold = 10,
  alphaConf = 1.5,
): WilsonMemoryCounterfactualAudit {
  let maxCenterErr = 0
  for (const mIdx of [0, 9, 18]) {
    const wm = d27.mats[mIdx]!
    for (let g = 0; g < 27; g += 1) {
      const conj = mat3Mul(mat3Mul(d27.mats[g]!, wm), d27.mats[d27.inv[g]!]!)
      maxCenterErr = Math.max(maxCenterErr, mat3FrobDiff(conj, wm))
    }
  }

  const nBulk = 18
  const dim = 3 * 3 * 3 * nBulk
  const encode = (s: number, m: number, a: number, b: number): number =>
    (((s * 3 + m) * 3 + a) * nBulk) + b

  const buildPerm = (gMem: 0 | 1): Int32Array => {
    const perm = new Int32Array(dim)
    for (let s = 0; s < 3; s += 1) {
      for (let m = 0; m < 3; m += 1) {
        for (let a = 0; a < 3; a += 1) {
          for (let b = 0; b < nBulk; b += 1) {
            const inp = encode(s, m, a, b)
            const m1 = (m + gMem * s) % 3
            const s2 = b % 3
            const b2 = (Math.floor(b / 3) * 3 + s + 3) % nBulk
            const a3 = (a + m1) % 3
            perm[inp] = encode(s2, m1, a3, b2)
          }
        }
      }
    }
    return perm
  }

  const permWired = buildPerm(1)
  const seenOut = new Uint8Array(dim)
  let maxPhaseModErr = 0
  for (let inp = 0; inp < dim; inp += 1) {
    const out = permWired[inp]!
    seenOut[out] = seenOut[out]! + 1
    const mOut = Math.floor(out / (3 * nBulk)) % 3
    const ph = cExpI((2 * PI * mOut) / 3)
    maxPhaseModErr = Math.max(maxPhaseModErr, Math.abs(cNormSq(ph) - 1))
  }
  const bijectionDefects = seenOut.reduce((acc, v) => acc + (v === 1 ? 0 : 1), 0)
  const globalUnitarityErr = bijectionDefects > 0 ? Math.sqrt(bijectionDefects) : maxPhaseModErr

  const actionDist = (perm: Int32Array, sIn: number): readonly [number, number, number] => {
    const out = perm[encode(sIn, 0, 0, 0)]!
    const aOut = Math.floor(out / nBulk) % 3
    return [aOut === 0 ? 1 : 0, aOut === 1 ? 1 : 0, aOut === 2 ? 1 : 0]
  }
  const tvDist = (
    p: readonly [number, number, number],
    q: readonly [number, number, number],
  ): number => 0.5 * (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]))

  const deltaPIdeal = tvDist(actionDist(permWired, 0), actionDist(permWired, 1))

  // Genuine coupled multi-beat unitary circuit on H_bag(12) x H_mem(3) x H_act(3) x H_wake(48)
  const coupledDense144UnitarityErr = Math.max(
    coupledHoldDenseUnitarityErr(alphaConf, 3),
    coupledHoldDenseUnitarityErr(alphaConf, 2),
  )
  const openRun = runCoupledMemoryCircuit(alphaConf, 1, 11, tHold)
  const zeroRun = runCoupledMemoryCircuit(alphaConf, 0, 11, tHold)
  const unconfRun = runCoupledMemoryCircuit(0, 1, 11, tHold)
  const closedRun = runCoupledMemoryCircuit(alphaConf, 1, 2, tHold)

  const windowTs = [6, 8, 10, 12, 14]
  let openWinSum = 0
  let closedWinSum = 0
  for (const th of windowTs) {
    openWinSum += runCoupledMemoryCircuit(alphaConf, 1, 11, th).deltaPTraceDist
    closedWinSum += runCoupledMemoryCircuit(alphaConf, 1, 2, th).deltaPTraceDist
  }

  const evolveWake = (closedBoxR: number): readonly [number, number, number, number] => {
    const len = closedBoxR + 1
    const stRe = new Float64Array(2 * len)
    const stIm = new Float64Array(2 * len)
    stRe[1] = 1
    let b1 = 0
    let b2 = 0
    let b3 = 0
    let maxRet = 0
    for (let t = 1; t <= LQPC_N_BEATS; t += 1) {
      applyWake1dStep(stRe, stIm, len, closedBoxR, false)
      const pAt = (r: number): number =>
        r < len
          ? stRe[2 * r]! * stRe[2 * r]! +
            stIm[2 * r]! * stIm[2 * r]! +
            stRe[2 * r + 1]! * stRe[2 * r + 1]! +
            stIm[2 * r + 1]! * stIm[2 * r + 1]!
          : 0
      if (t === 1) b1 = pAt(1)
      else if (t === 2) b2 = pAt(2)
      else if (t === 3) b3 = pAt(3)
      if (t >= 4) maxRet = Math.max(maxRet, pAt(0))
    }
    return [b1, b2, b3, maxRet]
  }

  const [wakeB1, wakeB2, wakeB3, openMaxRet] = evolveWake(LQPC_R_MAX)
  const [, , , closedMaxRet] = evolveWake(2)

  return {
    wilsonCenterGaugeInvMaxErr: maxCenterErr,
    circuitDim: dim,
    globalUnitarityErr,
    coupledHoldDim: 12 * 3 * 12 * 4,
    coupledJointDimWithAct: 12 * 3 * 3 * 12 * 4,
    coupledDense144UnitarityErr,
    coupledRoundtripInvErr: Math.max(
      openRun.roundtripInvErr,
      zeroRun.roundtripInvErr,
      unconfRun.roundtripInvErr,
      closedRun.roundtripInvErr,
    ),
    coupledMaxNormErr: Math.max(
      openRun.maxNormErr,
      zeroRun.maxNormErr,
      unconfRun.maxNormErr,
      closedRun.maxNormErr,
    ),
    tHoldBeats: tHold,
    confinedCarrierRetentionTHold: openRun.pBag0S1,
    deltaPActionIdealCircuit: deltaPIdeal,
    deltaPActionConfinedOpenSink: openRun.deltaPTraceDist,
    deltaPActionZeroMemoryControl: zeroRun.deltaPTraceDist,
    deltaPActionUnconfinedAlpha0: unconfRun.deltaPTraceDist,
    deltaPActionClosedSinkBackflow: closedRun.deltaPTraceDist,
    deltaPOpenWindow6To14Mean: openWinSum / windowTs.length,
    deltaPClosedWindow6To14Mean: closedWinSum / windowTs.length,
    wakeVentedB1T1: wakeB1,
    wakeVentedB2T2: wakeB2,
    wakeVentedB3T3: wakeB3,
    wakeReturnProbT4ToT40Max: openMaxRet,
    closedSinkReturnProbMax: closedMaxRet,
  }
}

export interface LinkedQcaPersistentCarrierReport {
  readonly modelStatus: 'Tier B Proposed Extension U_*^{3x2} (NOT unmodified 0-link bare U)'
  readonly bareUNegativeControl: BareUNegativeControlResult
  readonly octahedralGauge: OctahedralGaugeSummary
  readonly bagUnitarityErr: number
  readonly alphaScan: readonly AlphaScanRowResult[]
  readonly delta27CasimirBag: AlphaScanRowResult
  readonly cayleyChecks: readonly CayleyBoundCheckResult[]
  readonly cOddAudit: COddValenceCycleAudit
  readonly wilsonMemoryAudit: WilsonMemoryCounterfactualAudit
}

export function runLinkedQcaPersistentCarrierSuite(): LinkedQcaPersistentCarrierReport {
  const d27 = buildDelta27()
  const g2t = buildGroup2T()
  const lpsS5Su2 = buildLpsSu2Pool(5, 4)
  const lpsS13Su2 = buildLpsSu2Pool(13, 3)
  const ball = buildBallB2Coxeter()
  const bareUNegativeControl = runBareUNegativeControl(ball)
  const octahedralGauge = verifyOctahedralGaugeModels(d27, g2t, lpsS5Su2, lpsS13Su2)
  const bagUnitarityErr = confiningBagUnitarityErr(1.5)
  const alphaScan = LQPC_ALPHA_SCAN.map((a) => runConfiningBagTrajectory(a))
  const delta27CasimirBag = runConfiningBagTrajectory(1.5, LQPC_SIGMA_E_D27)
  const cayleyChecks = [0.0, 1.0, 1.5, 2.0].map((a) => runCayleyEnergyBoundCheck(a, 0.45))
  const cOddAudit = runCOddValenceCycleAudit()
  const wilsonMemoryAudit = runWilsonMemoryCounterfactualAudit(d27)
  return {
    modelStatus: 'Tier B Proposed Extension U_*^{3x2} (NOT unmodified 0-link bare U)',
    bareUNegativeControl,
    octahedralGauge,
    bagUnitarityErr,
    alphaScan,
    delta27CasimirBag,
    cayleyChecks,
    cOddAudit,
    wilsonMemoryAudit,
  }
}
