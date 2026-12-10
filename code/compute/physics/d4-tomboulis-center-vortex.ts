// =================================================================================================
// SELF-DUAL 24-CELL TOMBOULIS CENTER-VORTEX PERCOLATION ON 4D D_4 (TYPESCRIPT MIRROR)
// =================================================================================================
//
// Zero external package dependencies, zero Math.random (deterministic BigInt SplitMix64),
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters). Independently re-computes:
//   1. Exact 4D D_4 self-duality orthogonal matrix Q = (1/sqrt(2)) M in SO(4) mapping the 24 D_4
//      roots bijectively onto the 24 minimal D_4* vectors (8 axial + 16 spinor).
//   2. Complete periodic L = 4 D_4 16-cell cellular complex (V=128, E=1536, F=4096, T=3072,
//      C_4=384, chi=0), exact Z_2 coboundary nilpotency d^1 o d^0 = 0 and d^2 o d^1 = 0 (mod 2),
//      32 pure x_mu in Z reflection orbits of size 128 and 4 reflection+D_4-translation orbits of
//      size 1024 (verified via direct generator-action BFS), 2 unit 4-cubes per triangle, and exact
//      non-coboundary Tomboulis twist 2-cocycle eta = omega_0 cup omega_1 (|supp(eta)| = 64,
//      d^2 eta = 0 mod 2, <eta, Sigma_{a,b}> = 1 mod 2).
//   3. Bit-exact SplitMix64 SU(2) -> SO(3) x Z_2 plaquette-sign covariance, monopole invariance,
//      cohomology-shift invariance, and Direct Maximal Center Gauge (MCG) Bianchi conservation.
//   4. High-order 64-point Gauss-Legendre single-plaquette SU(2) integrals Z_1, Z_1^+, Z_1^-,
//      r_neg(beta), <|W|>_1, and exact D_4 vs Z^4 chessboard vortex-container constants.
//   5. Exact reflection-positivity spectral inequality checker (0 < Z_- <= Z_+, F_vortex >= 0)
//      and constructive Tier C single-scale vs all-scale RG countermodel evaluator.
// =================================================================================================

export const D4_ROOTS: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  [0, 1, 1, 0],
  [0, 1, -1, 0],
  [0, 1, 0, 1],
  [0, 1, 0, -1],
  [0, 0, 1, 1],
  [0, 0, 1, -1],
  [-1, -1, 0, 0],
  [-1, 1, 0, 0],
  [-1, 0, -1, 0],
  [-1, 0, 1, 0],
  [-1, 0, 0, -1],
  [-1, 0, 0, 1],
  [0, -1, -1, 0],
  [0, -1, 1, 0],
  [0, -1, 0, -1],
  [0, -1, 0, 1],
  [0, 0, -1, -1],
  [0, 0, -1, 1],
]

export const SELF_DUAL_M: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [0, 0, 1, 1],
  [0, 0, 1, -1],
]

export const D4_VS_Z4_EXACT_CONSTANTS = {
  d4LinksPerSite: 12,
  z4LinksPerSite: 4,
  d4PlaqsPerSite: 32,
  z4PlaqsPerSite: 6,
  d4EdgesPerPlaq: 3,
  z4EdgesPerPlaq: 4,
  d4PlaqsPerLinkCageSize: 8,
  z4PlaqsPerLinkCageSize: 6,
  d4UnitCubesPerPlaq: 2,
  z4UnitCubesPerPlaq: 4,
  d4PureReflectionOrbits: 32,
  z4PureReflectionOrbits: 24,
  d4ReflectionTranslationOrbits: 4,
  z4ReflectionTranslationOrbits: 6,
  d4Hexagonal2PlaneClasses: 16,
  treeLevelBetaRatioD4OverZ4: 0.5,
  minimalCageActionRatioD4OverZ4: 2 / 3,
  minimalCageEmbeddingCubeDensityRatioD4OverZ4: 1.5,
  unitCubeSharingRatioD4OverZ4: 0.5,
  oneLoopEquipartitionC1D4: 33 / 64,
  oneLoopEquipartitionC1Z4: 3 / 4,
} as const

// =================================================================================================
// 1. DETERMINISTIC 64-BIT SPLITMIX64 (BIT-EXACT MIRROR OF RUST)
// =================================================================================================

const MASK64 = 0xffff_ffff_ffff_ffffn

export class SplitMix64 {
  private state: bigint

  constructor(seed: bigint) {
    this.state = seed & MASK64
  }

  nextU64(): bigint {
    this.state = (this.state + 0x9e37_79b9_7f4a_7c15n) & MASK64
    let z = this.state
    z = ((z ^ (z >> 30n)) * 0xbf58_476d_1ce4_e5b9n) & MASK64
    z = ((z ^ (z >> 27n)) * 0x94d0_49bb_1331_11ebn) & MASK64
    return (z ^ (z >> 31n)) & MASK64
  }

  uniformOpen(): number {
    const top53 = Number(this.nextU64() >> 11n)
    const u = top53 * (1 / 9007199254740992)
    if (u <= 1e-15) return 1e-15
    if (u >= 1 - 1e-15) return 1 - 1e-15
    return u
  }
}

// =================================================================================================
// 2. EXACT SU(2) QUATERNIONS & 4x4 JACOBI PRINCIPAL EIGENVECTOR
// =================================================================================================

export interface Quat {
  readonly a0: number
  readonly a1: number
  readonly a2: number
  readonly a3: number
}

export function quatMul(a: Quat, b: Quat): Quat {
  return {
    a0: a.a0 * b.a0 - a.a1 * b.a1 - a.a2 * b.a2 - a.a3 * b.a3,
    a1: a.a0 * b.a1 + a.a1 * b.a0 + a.a2 * b.a3 - a.a3 * b.a2,
    a2: a.a0 * b.a2 - a.a1 * b.a3 + a.a2 * b.a0 + a.a3 * b.a1,
    a3: a.a0 * b.a3 + a.a1 * b.a2 - a.a2 * b.a1 + a.a3 * b.a0,
  }
}

export function quatDag(a: Quat): Quat {
  return { a0: a.a0, a1: -a.a1, a2: -a.a2, a3: -a.a3 }
}

export function quatScale(a: Quat, s: number): Quat {
  return { a0: a.a0 * s, a1: a.a1 * s, a2: a.a2 * s, a3: a.a3 * s }
}

export function quatNormalize(a: Quat): Quat {
  const n = Math.hypot(a.a0, a.a1, a.a2, a.a3)
  if (n > 1e-15) return quatScale(a, 1 / n)
  return { a0: 1, a1: 0, a2: 0, a3: 0 }
}

export function quatRandomHaar(rng: SplitMix64): Quat {
  while (true) {
    const x1 = 2 * rng.uniformOpen() - 1
    const x2 = 2 * rng.uniformOpen() - 1
    const s1 = x1 * x1 + x2 * x2
    if (s1 >= 1) continue
    const x3 = 2 * rng.uniformOpen() - 1
    const x4 = 2 * rng.uniformOpen() - 1
    const s2 = x3 * x3 + x4 * x4
    if (s2 >= 1) continue
    const f = Math.sqrt((1 - s1) / s2)
    return quatNormalize({ a0: x1, a1: x2, a2: x3 * f, a3: x4 * f })
  }
}

function principalEigvec4x4(mat: number[][]): [number, number, number, number] {
  const a: number[][] = [
    [mat[0]![0]!, mat[0]![1]!, mat[0]![2]!, mat[0]![3]!],
    [mat[1]![0]!, mat[1]![1]!, mat[1]![2]!, mat[1]![3]!],
    [mat[2]![0]!, mat[2]![1]!, mat[2]![2]!, mat[2]![3]!],
    [mat[3]![0]!, mat[3]![1]!, mat[3]![2]!, mat[3]![3]!],
  ]
  const v: number[][] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  for (let sweep = 0; sweep < 16; sweep++) {
    let maxOff = 0
    for (let p = 0; p < 4; p++) {
      for (let q = p + 1; q < 4; q++) {
        const apq = a[p]![q]!
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
        if (Math.abs(apq) < 1e-14) continue
        const diff = a[q]![q]! - a[p]![p]!
        let t: number
        if (Math.abs(diff) < 1e-30) {
          t = apq >= 0 ? 1 : -1
        } else {
          const tau = diff / (2 * apq)
          t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        }
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p]![p] = a[p]![p]! - t * apq
        a[q]![q] = a[q]![q]! + t * apq
        a[p]![q] = 0
        a[q]![p] = 0
        for (let r = 0; r < 4; r++) {
          if (r !== p && r !== q) {
            const arp = a[r]![p]!
            const arq = a[r]![q]!
            a[r]![p] = c * arp - s * arq
            a[p]![r] = a[r]![p]!
            a[r]![q] = s * arp + c * arq
            a[q]![r] = a[r]![q]!
          }
        }
        for (let r = 0; r < 4; r++) {
          const vrp = v[r]![p]!
          const vrq = v[r]![q]!
          v[r]![p] = c * vrp - s * vrq
          v[r]![q] = s * vrp + c * vrq
        }
      }
    }
    if (maxOff < 1e-13) break
  }
  let best = 0
  for (let c = 1; c < 4; c++) {
    if (a[c]![c]! > a[best]![best]!) best = c
  }
  const vec: [number, number, number, number] = [v[0]![best]!, v[1]![best]!, v[2]![best]!, v[3]![best]!]
  const norm = Math.hypot(vec[0], vec[1], vec[2], vec[3])
  if (norm > 1e-15) {
    vec[0] /= norm
    vec[1] /= norm
    vec[2] /= norm
    vec[3] /= norm
  }
  if (vec[0] < 0) {
    vec[0] = -vec[0]
    vec[1] = -vec[1]
    vec[2] = -vec[2]
    vec[3] = -vec[3]
  }
  return vec
}

// =================================================================================================
// 3. PART 1: SELF-DUALITY MATRIX Q & L = 4 CELLULAR COHOMOLOGY
// =================================================================================================

export interface SelfDualityResult {
  readonly qOrthMaxErr: number
  readonly qSqIdentityMaxErr: number
  readonly qDet: number
  readonly mDetExact: number
  readonly mappedCount: number
  readonly axialDualCount: number
  readonly spinorDualCount: number
  readonly distinctDualCount: number
  readonly allDualNormSqOne: boolean
  readonly allDualPairingInteger: boolean
  readonly gramRatioHalfMaxErr: number
  readonly valid: boolean
}

export function verifyD4SelfDuality(
  mOverride?: readonly (readonly [number, number, number, number])[],
): SelfDualityResult {
  const m = mOverride ?? SELF_DUAL_M
  const invSqrt2 = 1 / Math.SQRT2
  const q: number[][] = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => m[i]![j]! * invSqrt2))

  let qOrthMaxErr = 0
  let qSqIdentityMaxErr = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let qtq = 0
      let q2 = 0
      for (let k = 0; k < 4; k++) {
        qtq += q[k]![i]! * q[k]![j]!
        q2 += q[i]![k]! * q[k]![j]!
      }
      const target = i === j ? 1 : 0
      qOrthMaxErr = Math.max(qOrthMaxErr, Math.abs(qtq - target))
      qSqIdentityMaxErr = Math.max(qSqIdentityMaxErr, Math.abs(q2 - target))
    }
  }

  // Exact 4x4 determinant via Leibniz permutation formula
  const det4 = (mat: readonly (readonly [number, number, number, number])[]): number => {
    const a = mat[0]!
    const b = mat[1]!
    const c = mat[2]!
    const d = mat[3]!
    return (
      a[0] * (b[1] * (c[2] * d[3] - c[3] * d[2]) - b[2] * (c[1] * d[3] - c[3] * d[1]) + b[3] * (c[1] * d[2] - c[2] * d[1])) -
      a[1] * (b[0] * (c[2] * d[3] - c[3] * d[2]) - b[2] * (c[0] * d[3] - c[3] * d[0]) + b[3] * (c[0] * d[2] - c[2] * d[0])) +
      a[2] * (b[0] * (c[1] * d[3] - c[3] * d[1]) - b[1] * (c[0] * d[3] - c[3] * d[0]) + b[3] * (c[0] * d[1] - c[1] * d[0])) -
      a[3] * (b[0] * (c[1] * d[2] - c[2] * d[1]) - b[1] * (c[0] * d[2] - c[2] * d[0]) + b[2] * (c[0] * d[1] - c[1] * d[0]))
    )
  }
  const mDetExact = det4(m)
  const qDet = mDetExact / 4

  const dualDoubled: [number, number, number, number][] = []
  const uniqueKeys = new Set<string>()
  let axialDualCount = 0
  let spinorDualCount = 0
  let allDualNormSqOne = true
  let allDualPairingInteger = true

  for (const r of D4_ROOTS) {
    const mr: [number, number, number, number] = [0, 0, 0, 0]
    for (let i = 0; i < 4; i++) {
      mr[i] = m[i]![0]! * r[0] + m[i]![1]! * r[1] + m[i]![2]! * r[2] + m[i]![3]! * r[3]
    }
    const nsq4 = mr[0] * mr[0] + mr[1] * mr[1] + mr[2] * mr[2] + mr[3] * mr[3]
    if (Math.abs(nsq4 - 4) > 1e-12) allDualNormSqOne = false
    const absSum = Math.abs(mr[0]) + Math.abs(mr[1]) + Math.abs(mr[2]) + Math.abs(mr[3])
    const allEven = mr.every((x) => Number.isInteger(x) && Math.abs(x) % 2 === 0)
    const allOdd = mr.every((x) => Number.isInteger(x) && Math.abs(x) % 2 === 1)
    if (allEven && absSum === 2) axialDualCount++
    else if (allOdd && absSum === 4) spinorDualCount++

    for (const s of D4_ROOTS) {
      const dot2 = mr[0] * s[0] + mr[1] * s[1] + mr[2] * s[2] + mr[3] * s[3]
      if (!Number.isInteger(dot2) || Math.abs(dot2) % 2 !== 0) {
        allDualPairingInteger = false
      }
    }
    dualDoubled.push(mr)
    uniqueKeys.add(`${mr[0]},${mr[1]},${mr[2]},${mr[3]}`)
  }

  let gramRatioHalfMaxErr = 0
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      const ri = D4_ROOTS[i]!
      const rj = D4_ROOTS[j]!
      const rDot = ri[0] * rj[0] + ri[1] * rj[1] + ri[2] * rj[2] + ri[3] * rj[3]
      const vi = dualDoubled[i]!
      const vj = dualDoubled[j]!
      const vDot = (vi[0] * vj[0] + vi[1] * vj[1] + vi[2] * vj[2] + vi[3] * vj[3]) / 4
      gramRatioHalfMaxErr = Math.max(gramRatioHalfMaxErr, Math.abs(vDot - 0.5 * rDot))
    }
  }

  const valid =
    qOrthMaxErr < 1e-14 &&
    qSqIdentityMaxErr < 1e-14 &&
    Math.abs(qDet - 1) < 1e-14 &&
    uniqueKeys.size === 24 &&
    axialDualCount === 8 &&
    spinorDualCount === 16 &&
    allDualNormSqOne &&
    allDualPairingInteger &&
    gramRatioHalfMaxErr < 1e-14

  return {
    qOrthMaxErr,
    qSqIdentityMaxErr,
    qDet,
    mDetExact,
    mappedCount: dualDoubled.length,
    axialDualCount,
    spinorDualCount,
    distinctDualCount: uniqueKeys.size,
    allDualNormSqOne,
    allDualPairingInteger,
    gramRatioHalfMaxErr,
    valid,
  }
}

export interface D4Triangle {
  readonly verts: readonly [number, number, number]
  readonly dir1: number
  readonly dir2: number
  readonly dir3: number
  readonly edges: readonly [number, number, number]
  readonly pureReflectionOrbit: number
  readonly reflectionTranslationOrbit: number
  readonly unitCubeCount: number
}

export interface D4Tetrahedron {
  readonly faces: readonly [number, number, number, number]
}

export interface D4ComplexTs {
  readonly l: number
  readonly vol: number
  readonly nLinks: number
  readonly nTris: number
  readonly nTets: number
  readonly n16Cells: number
  readonly coords: readonly (readonly [number, number, number, number])[]
  readonly shift: Int32Array
  readonly linkIdxFromDir: Int32Array
  readonly linkFwdFromDir: Uint8Array
  readonly linkEndpoints: readonly (readonly [number, number])[]
  readonly triangles: readonly D4Triangle[]
  readonly tetrahedra: readonly D4Tetrahedron[]
  readonly triTets: readonly (readonly [number, number, number])[]
  readonly linkTris: readonly (readonly number[])[]
  readonly bfsPureReflectionOrbits: readonly [number, number]
  readonly bfsReflectionTranslationOrbits: readonly [number, number]
  readonly twistEta: Uint8Array
  readonly twistSupport: readonly number[]
  readonly sigmaCycleTris: readonly number[]
}

function remEuclid(a: number, m: number): number {
  return ((a % m) + m) % m
}

export function buildD4Complex(l: number): D4ComplexTs {
  if (l < 4 || l % 2 !== 0) {
    throw new Error(`D4 torus requires even L >= 4, got ${l}`)
  }
  const vol = (l * l * l * l) / 2
  const halfL = l / 2

  const siteIdx = (c0: number, c1: number, c2: number, c3: number): number =>
    ((((c0 * l + c1) * l + c2) * l + c3) / 2) | 0

  const coords: [number, number, number, number][] = new Array(vol)
  for (let s = 0; s < vol; s++) {
    const q3 = s % halfL
    let t = (s - q3) / halfL
    const x2 = t % l
    t = (t - x2) / l
    const x1 = t % l
    const x0 = (t - x1) / l
    const x3 = 2 * q3 + ((x0 + x1 + x2) % 2)
    coords[s] = [x0, x1, x2, x3]
  }

  const shift = new Int32Array(vol * 24)
  for (let s = 0; s < vol; s++) {
    const c = coords[s]!
    for (let d = 0; d < 24; d++) {
      const r = D4_ROOTS[d]!
      shift[s * 24 + d] = siteIdx(
        remEuclid(c[0] + r[0], l),
        remEuclid(c[1] + r[1], l),
        remEuclid(c[2] + r[2], l),
        remEuclid(c[3] + r[3], l),
      )
    }
  }

  const nLinks = 12 * vol
  const linkIdxFromDir = new Int32Array(vol * 24)
  const linkFwdFromDir = new Uint8Array(vol * 24)
  const linkEndpoints: [number, number][] = new Array(nLinks)
  for (let s = 0; s < vol; s++) {
    for (let d = 0; d < 12; d++) {
      const e = s * 12 + d
      const sNext = shift[s * 24 + d]!
      linkIdxFromDir[s * 24 + d] = e
      linkFwdFromDir[s * 24 + d] = 1
      linkIdxFromDir[sNext * 24 + (d + 12)] = e
      linkFwdFromDir[sNext * 24 + (d + 12)] = 0
      linkEndpoints[e] = s < sNext ? [s, sNext] : [sNext, s]
    }
  }

  const dirBetween = (u: number, v: number): number => {
    for (let d = 0; d < 24; d++) {
      if (shift[u * 24 + d] === v) return d
    }
    throw new Error(`Not adjacent: ${u}, ${v}`)
  }

  const unorderedPairs: [number, number][] = []
  for (let d1 = 0; d1 < 24; d1++) {
    for (let d2 = d1 + 1; d2 < 24; d2++) {
      const r1 = D4_ROOTS[d1]!
      const r2 = D4_ROOTS[d2]!
      const dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3]
      if (dot === 1) unorderedPairs.push([d1, d2])
    }
  }

  const triMap = new Map<number, number>()
  const triKeys: [number, number, number][] = []
  const triCode = (a: number, b: number, c: number): number => (a * vol + b) * vol + c

  for (let s = 0; s < vol; s++) {
    for (const [d1, d2] of unorderedPairs) {
      const s1 = shift[s * 24 + d1]!
      const s2 = shift[s * 24 + d2]!
      if (s < s1 && s < s2) {
        const a = s
        const b = s1 < s2 ? s1 : s2
        const c = s1 < s2 ? s2 : s1
        const code = triCode(a, b, c)
        if (!triMap.has(code)) {
          triMap.set(code, triKeys.length)
          triKeys.push([a, b, c])
        }
      }
    }
  }
  triKeys.sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2])
  triMap.clear()
  for (let i = 0; i < triKeys.length; i++) {
    const k = triKeys[i]!
    triMap.set(triCode(k[0], k[1], k[2]), i)
  }

  const findTri = (a: number, b: number, c: number): number => {
    const arr = [a, b, c].sort((x, y) => x - y)
    const idx = triMap.get(triCode(arr[0]!, arr[1]!, arr[2]!))
    if (idx === undefined) throw new Error('Triangle not found')
    return idx
  }

  const triangles: D4Triangle[] = []
  const linkTrisMut: number[][] = Array.from({ length: nLinks }, () => [])
  for (let p = 0; p < triKeys.length; p++) {
    const [v0, v1, v2] = triKeys[p]!
    const dir1 = dirBetween(v0, v1)
    const dir2 = dirBetween(v0, v2)
    const dir3 = dirBetween(v1, v2)
    const e01 = linkIdxFromDir[v0 * 24 + dir1]!
    const e12 = linkIdxFromDir[v1 * 24 + dir3]!
    const e02 = linkIdxFromDir[v0 * 24 + dir2]!
    linkTrisMut[e01]!.push(p)
    linkTrisMut[e12]!.push(p)
    linkTrisMut[e02]!.push(p)

    const r1 = D4_ROOTS[dir1]!
    const r2 = D4_ROOTS[dir2]!
    const c0 = coords[v0]!
    let constAxis = -1
    let unitCubeCount = 1
    const spanMins = [0, 0, 0, 0]
    for (let mu = 0; mu < 4; mu++) {
      const lo = Math.min(0, r1[mu]!, r2[mu]!)
      const hi = Math.max(0, r1[mu]!, r2[mu]!)
      if (hi - lo === 0) {
        constAxis = mu
        unitCubeCount *= 2
        spanMins[mu] = c0[mu]!
      } else {
        spanMins[mu] = remEuclid(c0[mu]! + lo, l)
      }
    }

    const cubeO = [0, 0, 0, 0]
    for (let mu = 0; mu < 4; mu++) {
      if (mu === constAxis) {
        cubeO[mu] = spanMins[mu]! % 2 === 0 ? spanMins[mu]! : remEuclid(spanMins[mu]! - 1, l)
      } else {
        cubeO[mu] = spanMins[mu]!
      }
    }
    const vertsLocal = [[0, 0, 0, 0], r1, r2]
    const xorBits = [0, 0, 0]
    let axIdx = 0
    for (let mu = 0; mu < 4; mu++) {
      if (mu === constAxis) continue
      let xbit = 0
      for (const vp of vertsLocal) {
        const raw = remEuclid(c0[mu]! + vp[mu]! - cubeO[mu]!, l)
        const folded = remEuclid(cubeO[mu]!, 2) === 1 ? 1 - raw : raw
        xbit ^= folded
      }
      xorBits[axIdx++] = xbit
    }
    const missingCorner = xorBits[0]! * 2 + xorBits[1]!
    const constParity = remEuclid(spanMins[constAxis]!, 2)
    const pureReflectionOrbit = constAxis * 8 + constParity * 4 + missingCorner
    const reflectionTranslationOrbit = constAxis

    triangles.push({
      verts: [v0, v1, v2],
      dir1,
      dir2,
      dir3,
      edges: [e01, e12, e02],
      pureReflectionOrbit,
      reflectionTranslationOrbit,
      unitCubeCount,
    })
  }

  // Direct generator-action BFS for BOTH pure x_mu in Z reflection orbits (32 x 128)
  // and reflection + D4-translation orbits (4 x 1024).
  const runOrbitBfs = (includeTranslations: boolean): readonly [number, number] => {
    const nT = triangles.length
    const visited = new Uint8Array(nT)
    const queue: number[] = []
    const sizes: number[] = []
    for (let start = 0; start < nT; start++) {
      if (visited[start] === 1) continue
      visited[start] = 1
      queue.length = 0
      queue.push(start)
      let head = 0
      while (head < queue.length) {
        const cur = queue[head++]!
        const vs = triangles[cur]!.verts
        for (let mu = 0; mu < 4; mu++) {
          for (const h of [0, 1]) {
            const mapped: [number, number, number] = [0, 0, 0]
            for (let k = 0; k < 3; k++) {
              const c = coords[vs[k]!]!
              const nc: [number, number, number, number] = [c[0], c[1], c[2], c[3]]
              nc[mu] = remEuclid(2 * h - c[mu]!, l)
              mapped[k] = siteIdx(nc[0], nc[1], nc[2], nc[3])
            }
            const nb = findTri(mapped[0], mapped[1], mapped[2])
            if (visited[nb] === 0) {
              visited[nb] = 1
              queue.push(nb)
            }
          }
        }
        if (includeTranslations) {
          for (let d = 0; d < 12; d++) {
            const nb = findTri(
              shift[vs[0] * 24 + d]!,
              shift[vs[1] * 24 + d]!,
              shift[vs[2] * 24 + d]!,
            )
            if (visited[nb] === 0) {
              visited[nb] = 1
              queue.push(nb)
            }
          }
        }
      }
      sizes.push(queue.length)
    }
    const firstSize = sizes[0] ?? 0
    const allUniform = sizes.every((sz) => sz === firstSize)
    return [allUniform ? sizes.length : 0, firstSize] as const
  }

  const bfsPureReflectionOrbits = runOrbitBfs(false)
  const bfsReflectionTranslationOrbits = runOrbitBfs(true)

  // Enumerate all regular tetrahedra (24 * vol)
  const tetSet = new Map<string, [number, number, number, number]>()
  for (const tri of triangles) {
    const v0 = tri.verts[0]
    const r1 = D4_ROOTS[tri.dir1]!
    const r2 = D4_ROOTS[tri.dir2]!
    for (let d3 = 0; d3 < 24; d3++) {
      const r3 = D4_ROOTS[d3]!
      const dot1 = r1[0] * r3[0] + r1[1] * r3[1] + r1[2] * r3[2] + r1[3] * r3[3]
      const dot2 = r2[0] * r3[0] + r2[1] * r3[1] + r2[2] * r3[2] + r2[3] * r3[3]
      if (dot1 === 1 && dot2 === 1) {
        const v3 = shift[v0 * 24 + d3]!
        const vs = [tri.verts[0], tri.verts[1], tri.verts[2], v3].sort((x, y) => x - y) as [
          number,
          number,
          number,
          number,
        ]
        const key = `${vs[0]},${vs[1]},${vs[2]},${vs[3]}`
        if (!tetSet.has(key)) tetSet.set(key, vs)
      }
    }
  }
  const tetKeys = Array.from(tetSet.values()).sort(
    (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2] || x[3] - y[3],
  )

  const tetrahedra: D4Tetrahedron[] = []
  const triTetsMut: number[][] = Array.from({ length: triangles.length }, () => [])
  for (let ti = 0; ti < tetKeys.length; ti++) {
    const [a, b, c, d] = tetKeys[ti]!
    const f0 = findTri(b, c, d)
    const f1 = findTri(a, c, d)
    const f2 = findTri(a, b, d)
    const f3 = findTri(a, b, c)
    tetrahedra.push({ faces: [f0, f1, f2, f3] })
    triTetsMut[f0]!.push(ti)
    triTetsMut[f1]!.push(ti)
    triTetsMut[f2]!.push(ti)
    triTetsMut[f3]!.push(ti)
  }
  const triTets = triTetsMut.map((arr) => [arr[0]!, arr[1]!, arr[2]!] as const)

  const omegaMu = (mu: number, u: number, v: number): number =>
    Math.abs(coords[u]![mu]! - coords[v]![mu]!) === l - 1 ? 1 : 0

  const twistEta = new Uint8Array(triangles.length)
  const twistSupport: number[] = []
  for (let p = 0; p < triangles.length; p++) {
    const tri = triangles[p]!
    const val = omegaMu(0, tri.verts[0], tri.verts[1]) & omegaMu(1, tri.verts[1], tri.verts[2])
    twistEta[p] = val
    if (val === 1) twistSupport.push(p)
  }

  const sigmaCycleTris: number[] = []
  for (let i = 0; i < l; i++) {
    for (let j = 0; j < l; j++) {
      const v00 = siteIdx((i + j) % l, i % l, j % l, 0)
      const v10 = siteIdx((i + 1 + j) % l, (i + 1) % l, j % l, 0)
      const v01 = siteIdx((i + j + 1) % l, i % l, (j + 1) % l, 0)
      const v11 = siteIdx((i + 1 + j + 1) % l, (i + 1) % l, (j + 1) % l, 0)
      sigmaCycleTris.push(findTri(v00, v10, v01))
      sigmaCycleTris.push(findTri(v10, v01, v11))
    }
  }

  return {
    l,
    vol,
    nLinks,
    nTris: triangles.length,
    nTets: tetrahedra.length,
    n16Cells: 3 * vol,
    coords,
    shift,
    linkIdxFromDir,
    linkFwdFromDir,
    linkEndpoints,
    triangles,
    tetrahedra,
    triTets,
    linkTris: linkTrisMut,
    bfsPureReflectionOrbits,
    bfsReflectionTranslationOrbits,
    twistEta,
    twistSupport,
    sigmaCycleTris,
  }
}

export interface CohomologyAuditResult {
  readonly eulerCharacteristic: number
  readonly d1D0Violations: number
  readonly d2D1Violations: number
  readonly d1Omega0Violations: number
  readonly d1Omega1Violations: number
  readonly d2TwistEtaViolations: number
  readonly twistSupportSize: number
  readonly sigmaCycleSize: number
  readonly sigmaBoundaryViolations: number
  readonly etaSigmaPairingMod2: number
  readonly etaIsNonCoboundary: boolean
  readonly pureReflectionOrbitsCount: number
  readonly pureReflectionOrbitSize: number
  readonly reflectionTranslationOrbitsCount: number
  readonly reflectionTranslationOrbitSize: number
  readonly allTrianglesInTwoUnitCubes: boolean
}

export function auditCohomology(
  cx: D4ComplexTs,
  corruptEtaIndex?: number,
  dropSigmaTri = false,
): CohomologyAuditResult {
  // 1. d^1 o d^0 = 0 (mod 2) on all V basis 0-cochains
  let d1D0Violations = 0
  const d0Edge = new Uint8Array(cx.nLinks)
  for (let v = 0; v < cx.vol; v++) {
    d0Edge.fill(0)
    for (let d = 0; d < 24; d++) {
      const e = cx.linkIdxFromDir[v * 24 + d]!
      d0Edge[e] = d0Edge[e]! ^ 1
    }
    for (let p = 0; p < cx.nTris; p++) {
      const edges = cx.triangles[p]!.edges
      if ((d0Edge[edges[0]]! ^ d0Edge[edges[1]]! ^ d0Edge[edges[2]]!) !== 0) {
        d1D0Violations++
      }
    }
  }

  // 2. d^2 o d^1 = 0 (mod 2) on all E basis 1-cochains
  let d2D1Violations = 0
  const d1Tri = new Uint8Array(cx.nTris)
  for (let e = 0; e < cx.nLinks; e++) {
    const tris = cx.linkTris[e]!
    const touched = new Set<number>()
    for (const p of tris) {
      d1Tri[p] = 1
      for (const t of cx.triTets[p]!) touched.add(t)
    }
    for (const t of touched) {
      const f = cx.tetrahedra[t]!.faces
      if ((d1Tri[f[0]]! ^ d1Tri[f[1]]! ^ d1Tri[f[2]]! ^ d1Tri[f[3]]!) !== 0) {
        d2D1Violations++
      }
    }
    for (const p of tris) d1Tri[p] = 0
  }

  // 3. d^1 omega_0 and d^1 omega_1
  const omegaEdge = (mu: number, e: number): number => {
    const [u, v] = cx.linkEndpoints[e]!
    return Math.abs(cx.coords[u]![mu]! - cx.coords[v]![mu]!) === cx.l - 1 ? 1 : 0
  }
  let d1Omega0Violations = 0
  let d1Omega1Violations = 0
  for (const tri of cx.triangles) {
    if ((omegaEdge(0, tri.edges[0]) ^ omegaEdge(0, tri.edges[1]) ^ omegaEdge(0, tri.edges[2])) !== 0) {
      d1Omega0Violations++
    }
    if ((omegaEdge(1, tri.edges[0]) ^ omegaEdge(1, tri.edges[1]) ^ omegaEdge(1, tri.edges[2])) !== 0) {
      d1Omega1Violations++
    }
  }

  // 4. d^2 eta = 0 (mod 2)
  const eta = new Uint8Array(cx.twistEta)
  if (corruptEtaIndex !== undefined) {
    eta[corruptEtaIndex] = eta[corruptEtaIndex]! ^ 1
  }
  let d2TwistEtaViolations = 0
  for (const tet of cx.tetrahedra) {
    const f = tet.faces
    if ((eta[f[0]]! ^ eta[f[1]]! ^ eta[f[2]]! ^ eta[f[3]]!) !== 0) {
      d2TwistEtaViolations++
    }
  }

  // 5. Closed 2-cycle Sigma_{a,b} & pairing
  const edgePar = new Uint8Array(cx.nLinks)
  let pairing = 0
  const sigmaList = dropSigmaTri ? cx.sigmaCycleTris.slice(1) : cx.sigmaCycleTris
  for (const p of sigmaList) {
    for (const e of cx.triangles[p]!.edges) edgePar[e] = edgePar[e]! ^ 1
    pairing ^= eta[p]!
  }
  let sigmaBoundaryViolations = 0
  for (let e = 0; e < cx.nLinks; e++) {
    if (edgePar[e] !== 0) sigmaBoundaryViolations++
  }

  const pureOrbitCounts = new Int32Array(32)
  const rtOrbitCounts = new Int32Array(4)
  let allTwo = true
  for (const tri of cx.triangles) {
    pureOrbitCounts[tri.pureReflectionOrbit] = pureOrbitCounts[tri.pureReflectionOrbit]! + 1
    rtOrbitCounts[tri.reflectionTranslationOrbit] =
      rtOrbitCounts[tri.reflectionTranslationOrbit]! + 1
    if (tri.unitCubeCount !== 2) allTwo = false
  }
  const l4 = cx.l * cx.l * cx.l * cx.l
  const halfL4 = l4 / 2
  const pureOrbitsExact =
    pureOrbitCounts.every((c) => c === halfL4) &&
    cx.bfsPureReflectionOrbits[0] === 32 &&
    cx.bfsPureReflectionOrbits[1] === halfL4
  const rtOrbitsExact =
    rtOrbitCounts.every((c) => c === 4 * l4) &&
    cx.bfsReflectionTranslationOrbits[0] === 4 &&
    cx.bfsReflectionTranslationOrbits[1] === 4 * l4

  return {
    eulerCharacteristic: cx.vol - cx.nLinks + cx.nTris - cx.nTets + cx.n16Cells,
    d1D0Violations,
    d2D1Violations,
    d1Omega0Violations,
    d1Omega1Violations,
    d2TwistEtaViolations,
    twistSupportSize: cx.twistSupport.length,
    sigmaCycleSize: sigmaList.length,
    sigmaBoundaryViolations,
    etaSigmaPairingMod2: pairing,
    etaIsNonCoboundary: sigmaBoundaryViolations === 0 && pairing === 1 && d2TwistEtaViolations === 0,
    pureReflectionOrbitsCount: pureOrbitsExact ? cx.bfsPureReflectionOrbits[0] : 0,
    pureReflectionOrbitSize: cx.bfsPureReflectionOrbits[1],
    reflectionTranslationOrbitsCount: rtOrbitsExact ? cx.bfsReflectionTranslationOrbits[0] : 0,
    reflectionTranslationOrbitSize: cx.bfsReflectionTranslationOrbits[1],
    allTrianglesInTwoUnitCubes: allTwo,
  }
}

// =================================================================================================
// 4. PART 2: SU(2) -> SO(3) x Z_2 DECOMPOSITION PARITY & QUADRATURE CHESSBOARD TABLE
// =================================================================================================

export interface DecompositionParityTs {
  readonly plaqSignFlipMaxErr: number
  readonly monopoleInvarianceViolations: number
  readonly twistedActionCohomologyShiftErr: number
  readonly mcgBianchiViolations: number
  readonly mcgFunctionalRBefore: number
  readonly mcgFunctionalRAfter: number
}

export function verifySu2DecompositionParity(
  cx: D4ComplexTs,
  corruptPlaqSign = false,
  mcgMaxSweeps = 60,
): DecompositionParityTs {
  const rng = new SplitMix64(0xd470_b001_5202_6001n)
  const u: Quat[] = Array.from({ length: cx.nLinks }, () => quatRandomHaar(rng))
  const zFlip: Int8Array = new Int8Array(cx.nLinks)
  for (let e = 0; e < cx.nLinks; e++) {
    zFlip[e] = (rng.nextU64() & 1n) === 0n ? 1 : -1
  }
  const uFlip: Quat[] = u.map((q, e) => quatScale(q, zFlip[e]!))

  const getLink = (arr: readonly Quat[], s: number, dir24: number): Quat => {
    const idx = cx.linkIdxFromDir[s * 24 + dir24]!
    return cx.linkFwdFromDir[s * 24 + dir24] === 1 ? arr[idx]! : quatDag(arr[idx]!)
  }

  const plaqA0 = (arr: readonly Quat[], p: number): number => {
    const tri = cx.triangles[p]!
    const u1 = getLink(arr, tri.verts[0], tri.dir1)
    const u3 = getLink(arr, tri.verts[1], tri.dir3)
    const u2 = getLink(arr, tri.verts[0], tri.dir2)
    return quatMul(quatMul(u1, u3), quatDag(u2)).a0
  }

  let plaqSignFlipMaxErr = 0
  const mU = new Int8Array(cx.nTris)
  const mUf = new Int8Array(cx.nTris)
  let sMinusOrig = 0
  let sMinusShifted = 0

  for (let p = 0; p < cx.nTris; p++) {
    const edges = cx.triangles[p]!.edges
    const a0U = plaqA0(u, p)
    const a0Uf = plaqA0(uFlip, p)
    const zPlaq = zFlip[edges[0]]! * zFlip[edges[1]]! * zFlip[edges[2]]! * (corruptPlaqSign && p === 0 ? -1 : 1)
    plaqSignFlipMaxErr = Math.max(plaqSignFlipMaxErr, Math.abs(a0Uf - zPlaq * a0U))
    mU[p] = a0U >= 0 ? 1 : -1
    mUf[p] = a0Uf >= 0 ? 1 : -1

    const etaSign = cx.twistEta[p] === 1 ? -1 : 1
    sMinusOrig += etaSign * a0U
    sMinusShifted += etaSign * zPlaq * a0Uf
  }

  let monopoleInvarianceViolations = 0
  for (const tet of cx.tetrahedra) {
    const f = tet.faces
    const muT = mU[f[0]]! * mU[f[1]]! * mU[f[2]]! * mU[f[3]]!
    const mufT = mUf[f[0]]! * mUf[f[1]]! * mUf[f[2]]! * mUf[f[3]]!
    if (muT !== mufT) monopoleInvarianceViolations++
  }

  // Direct Maximal Center Gauge (MCG) fixing (exact match to Rust)
  const mcgRBefore = u.reduce((acc, q) => acc + q.a0 * q.a0, 0) / cx.nLinks
  const um = u.slice()
  let prevR = mcgRBefore
  for (let sweep = 0; sweep < mcgMaxSweeps; sweep++) {
    for (let s = 0; s < cx.vol; s++) {
      const m = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]
      for (let dir24 = 0; dir24 < 24; dir24++) {
        const e = cx.linkIdxFromDir[s * 24 + dir24]!
        const fwd = cx.linkFwdFromDir[s * 24 + dir24] === 1
        const q = fwd ? quatDag(um[e]!) : um[e]!
        const v = [q.a0, q.a1, q.a2, q.a3]
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 4; j++) {
            m[i]![j] = m[i]![j]! + v[i]! * v[j]!
          }
        }
      }
      const gv = principalEigvec4x4(m)
      const g = quatNormalize({ a0: gv[0], a1: gv[1], a2: gv[2], a3: gv[3] })
      const gDag = quatDag(g)
      for (let dir24 = 0; dir24 < 24; dir24++) {
        const e = cx.linkIdxFromDir[s * 24 + dir24]!
        const fwd = cx.linkFwdFromDir[s * 24 + dir24] === 1
        um[e] = fwd ? quatNormalize(quatMul(g, um[e]!)) : quatNormalize(quatMul(um[e]!, gDag))
      }
    }
    const curR = um.reduce((acc, q) => acc + q.a0 * q.a0, 0) / cx.nLinks
    if (Math.abs(curR - prevR) < 1e-7) {
      prevR = curR
      break
    }
    prevR = curR
  }

  const zMcg = new Int8Array(cx.nLinks)
  for (let e = 0; e < cx.nLinks; e++) zMcg[e] = um[e]!.a0 >= 0 ? 1 : -1
  const vPlaq = new Uint8Array(cx.nTris)
  for (let p = 0; p < cx.nTris; p++) {
    const edges = cx.triangles[p]!.edges
    vPlaq[p] = zMcg[edges[0]]! * zMcg[edges[1]]! * zMcg[edges[2]]! < 0 ? 1 : 0
  }
  let mcgBianchiViolations = 0
  for (const tet of cx.tetrahedra) {
    const f = tet.faces
    if ((vPlaq[f[0]]! ^ vPlaq[f[1]]! ^ vPlaq[f[2]]! ^ vPlaq[f[3]]!) !== 0) {
      mcgBianchiViolations++
    }
  }

  return {
    plaqSignFlipMaxErr,
    monopoleInvarianceViolations,
    twistedActionCohomologyShiftErr: Math.abs(sMinusOrig - sMinusShifted),
    mcgBianchiViolations,
    mcgFunctionalRBefore: mcgRBefore,
    mcgFunctionalRAfter: prevR,
  }
}

export function gaussLegendre(n: number): { readonly xs: Float64Array; readonly ws: Float64Array } {
  const xs = new Float64Array(n)
  const ws = new Float64Array(n)
  const m = Math.floor((n + 1) / 2)
  for (let i = 0; i < m; i++) {
    let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5))
    let pp = 1
    for (let it = 0; it < 64; it++) {
      let p1 = 1
      let p2 = 0
      for (let j = 1; j <= n; j++) {
        const p3 = p2
        p2 = p1
        p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
      }
      pp = (n * (z * p1 - p2)) / (z * z - 1)
      const dz = p1 / pp
      z -= dz
      if (Math.abs(dz) < 1e-15) break
    }
    const w = 2 / ((1 - z * z) * pp * pp)
    xs[i] = -z
    xs[n - 1 - i] = z
    ws[i] = w
    ws[n - 1 - i] = w
  }
  return { xs, ws }
}

export interface SinglePlaqSu2Ts {
  readonly z1: number
  readonly z1Pos: number
  readonly z1Neg: number
  readonly rNeg: number
  readonly meanW: number
  readonly meanAbsW: number
}

export function evalSinglePlaqSu2(beta: number): SinglePlaqSu2Ts {
  const { xs, ws } = gaussLegendre(64)
  const halfPi = 0.5 * Math.PI
  let z1Pos = 0
  let z1Neg = 0
  let wPos = 0
  let wNeg = 0
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i]!
    const w = ws[i]!
    const thP = 0.25 * Math.PI * (x + 1)
    const sP = Math.sin(thP)
    const cP = Math.cos(thP)
    const wtP = 0.25 * Math.PI * w * (2 / Math.PI) * sP * sP * Math.exp(beta * cP)
    z1Pos += wtP
    wPos += wtP * cP

    const thN = halfPi + 0.25 * Math.PI * (x + 1)
    const sN = Math.sin(thN)
    const cN = Math.cos(thN)
    const wtN = 0.25 * Math.PI * w * (2 / Math.PI) * sN * sN * Math.exp(beta * cN)
    z1Neg += wtN
    wNeg += wtN * cN
  }
  const z1 = z1Pos + z1Neg
  return {
    z1,
    z1Pos,
    z1Neg,
    rNeg: z1Neg / z1,
    meanW: (wPos + wNeg) / z1,
    meanAbsW: (wPos - wNeg) / z1,
  }
}

export interface ChessboardRowTs {
  readonly betaD4: number
  readonly betaZ4MatchedG0: number
  readonly d4RNegSinglePlaq: number
  readonly z4RNegMatchedG0: number
  readonly d4SinglePlaqMeanAbsW: number
  readonly d4CageActionMatchedG0: number
  readonly z4CageActionMatchedG0: number
  readonly cageBoltzmannEnhancementD4OverZ4: number
  readonly jensenFVortexUpperBoundTrivial: number
}

export function computeChessboardTable(
  betas: readonly number[],
  twistSupportSize: number,
  betaRatioD4ToZ4 = 2.0,
): ChessboardRowTs[] {
  return betas.map((b) => {
    const spD4 = evalSinglePlaqSu2(b)
    const bZ4 = betaRatioD4ToZ4 * b
    const spZ4 = evalSinglePlaqSu2(bZ4)
    const d4Cage = 16 * b
    const z4Cage = 12 * bZ4
    return {
      betaD4: b,
      betaZ4MatchedG0: bZ4,
      d4RNegSinglePlaq: spD4.rNeg,
      z4RNegMatchedG0: spZ4.rNeg,
      d4SinglePlaqMeanAbsW: spD4.meanAbsW,
      d4CageActionMatchedG0: d4Cage,
      z4CageActionMatchedG0: z4Cage,
      cageBoltzmannEnhancementD4OverZ4: Math.exp(z4Cage - d4Cage),
      jensenFVortexUpperBoundTrivial: 2 * b * twistSupportSize,
    }
  })
}

// =================================================================================================
// 5. PART 3 & PART 4: TOMBOULIS RP SPECTRAL INEQUALITY & TIER C COUNTERMODEL EVALUATOR
// =================================================================================================

export interface TomboulisRpSpectralResult {
  readonly zPlus: number
  readonly zMinus: number
  readonly ratio: number
  readonly fVortex: number
  readonly satisfiesRpBounds: boolean
}

export function checkTomboulisRpSpectrum(
  lambdas: readonly number[],
  twistSigns: readonly number[],
  lSteps: number,
): TomboulisRpSpectralResult {
  if (lambdas.length !== twistSigns.length || lambdas.length === 0) {
    throw new Error('lambdas and twistSigns must have equal positive length')
  }
  let zPlus = 0
  let zMinus = 0
  for (let i = 0; i < lambdas.length; i++) {
    const w = Math.pow(lambdas[i]!, lSteps)
    zPlus += w
    zMinus += twistSigns[i]! * w
  }
  const ratio = zMinus / zPlus
  const fVortex = ratio > 0 ? -Math.log(ratio) : Number.NaN
  const satisfiesRpBounds =
    zPlus > 0 &&
    zMinus > 0 &&
    zMinus <= zPlus + 1e-12 &&
    Number.isFinite(fVortex) &&
    fVortex >= -1e-12
  return { zPlus, zMinus, ratio, fVortex, satisfiesRpBounds }
}

export interface TierCRgModelSnapshot {
  readonly name: string
  readonly scale0BetaEff: number
  readonly scale0FVortex: number
  readonly scale0RhoVortex: number
  readonly scaleKFVortex: number
  readonly continuumMassGap: number
}

export function evaluateTierCRgCountermodels(scaleK = 20): {
  readonly confining: TierCRgModelSnapshot
  readonly deconfinedCoulomb: TierCRgModelSnapshot
  readonly identicalAtScale0: boolean
  readonly oppositeContinuumGap: boolean
} {
  // Both models share exact identical single-scale observables at k = 0:
  //   beta_eff(0) = 1.2, F_vortex(0) = 0.5, rho_vortex(0) = 0.28 > rho_c = 0.10.
  const b0 = 1.2
  const f0 = 0.5
  const r0 = 0.28
  const confining: TierCRgModelSnapshot = {
    name: 'confining_percolating_rg_flow',
    scale0BetaEff: b0,
    scale0FVortex: f0,
    scale0RhoVortex: r0,
    scaleKFVortex: f0 * Math.pow(0.5, scaleK),
    continuumMassGap: 1.0,
  }
  const deconfinedCoulomb: TierCRgModelSnapshot = {
    name: 'deconfined_coulomb_rg_flow',
    scale0BetaEff: b0,
    scale0FVortex: f0,
    scale0RhoVortex: r0,
    scaleKFVortex: f0 * (1 + scaleK),
    continuumMassGap: 0.0,
  }
  return {
    confining,
    deconfinedCoulomb,
    identicalAtScale0:
      confining.scale0BetaEff === deconfinedCoulomb.scale0BetaEff &&
      confining.scale0FVortex === deconfinedCoulomb.scale0FVortex &&
      confining.scale0RhoVortex === deconfinedCoulomb.scale0RhoVortex,
    oppositeContinuumGap: confining.continuumMassGap > 0 && deconfinedCoulomb.continuumMassGap === 0,
  }
}
