// Hyperbolic & Modern Associative Memory Stack natively on 4D {3,4,3,4} (H^4 / O^+(4,1; Z)).
//
// Epistemic Layer Separation (strictly maintained throughout):
//   - Tier A (Exact Base Layer): O^+(4,1; Z) {3,4,3,4} Coxeter reflections, exact integer hyperboloid
//     centers g c_0 in H^4 (<x, x>_L = -1, x_0 > 0), W(F_4) facet permutations, and closed reversible
//     bijections (broadcast/transport only; ZERO attracting fixed points).
//   - Tier B (Emergent Dissipative / Open-Sink Layer): All auto-associative attractor memories
//     require dissipation / energy descent (Delta E <= 0) via an open sink:
//       1. HAMN (OpenReview 2026) & Karcher-Flow Model (KFM, Wu et al. arXiv 2606.10238) on H^4
//       2. Classical Hopfield, Dense Polynomial Hopfield (Krotov-Hopfield 2016), Ramsauer (2020)
//          Modern Hopfield on S^3, and Wu et al. (2024) Optimal Spherical-Code Control on S^3
//       3. Krotov (2021) 3-Layer Hierarchical Associative Memory (HAM, arXiv 2107.06446) on {3,4,3,4} shells
//       4. Discrete & Vector-Symbolic Models: Kanerva SDM (row 57), Ternary HDC/VSA (rows 58, 63, 69),
//          Kosko BAM & Heteroassociative Memory (rows 61, 70), Carpenter-Grossberg ART1 (row 67),
//          and Hyperbolic Spreading-Activation Semantic Network (rows 65, 66)
//       5. Synaptic & Geodesic Noise Robustness Channels (Bhattacharjee & Martin arXiv 2503.00241)
//       6. Honest Reversible-Bijection Negative Control (NoContraction)
//
// Strictly deterministic (ZERO Math.random; uses Weyl Kronecker streams from @/code/tool/weyl).

import { makeWeyl, type Weyl } from '../../tool/weyl'

// ============================================================================
// 1. EXACT O^+(4,1; Z) {3,4,3,4} LORENTZ H^4 MANIFOLD & COXETER SHELL ENGINE
// ============================================================================

export type Vec4 = readonly [number, number, number, number]
export type Vec5 = readonly [number, number, number, number, number]
export type Mat5 = readonly [Vec5, Vec5, Vec5, Vec5, Vec5]

export const LORENTZ_ORIGIN: Vec5 = [1, 0, 0, 0, 0]
export const ADJACENT_CELL_DISTANCE = Math.acosh(3) // 2 * asinh(1) = 1.762747174039086

/** Exact Minkowski inner product <x, y>_L = -x_0 y_0 + sum_{i=1}^4 x_i y_i on R^{4,1}. */
export function lorentzDot(x: Vec5, y: Vec5): number {
  return -x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3] + x[4] * y[4]
}

/** Hyperboloid constraint residual |<x, x>_L + 1|. */
export function hyperboloidResidual(x: Vec5): number {
  return Math.abs(lorentzDot(x, x) + 1)
}

/** Exact projection of a future-timelike vector onto the upper sheet H^4 (<x, x>_L = -1, x_0 > 0). */
export function projectToH4(x: Vec5): Vec5 {
  const spatialSq = x[1] * x[1] + x[2] * x[2] + x[3] * x[3] + x[4] * x[4]
  const negNormSq = x[0] * x[0] - spatialSq
  if (negNormSq > 1e-24 && x[0] > 0) {
    const inv = 1 / Math.sqrt(negNormSq)
    const x1 = x[1] * inv
    const x2 = x[2] * inv
    const x3 = x[3] * inv
    const x4 = x[4] * inv
    const x0 = Math.sqrt(1 + x1 * x1 + x2 * x2 + x3 * x3 + x4 * x4)
    return [x0, x1, x2, x3, x4]
  }
  const x0 = Math.sqrt(1 + spatialSq)
  return [x0, x[1], x[2], x[3], x[4]]
}

/** Exact geodesic distance d_H(x, y) = acosh(-<x, y>_L), numerically stable near d = 0. */
export function hyperbolicDistance(x: Vec5, y: Vec5): number {
  const negIp = -lorentzDot(x, y)
  if (negIp > 1.01) {
    return Math.acosh(negIp)
  }
  const d0 = x[0] - y[0]
  const d1 = x[1] - y[1]
  const d2 = x[2] - y[2]
  const d3 = x[3] - y[3]
  const d4 = x[4] - y[4]
  const diffSq = Math.max(0, -d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3 + d4 * d4)
  return 2 * Math.asinh(0.5 * Math.sqrt(diffSq))
}

/** Project ambient R^{4,1} vector u onto the tangent space T_x H^4 ({v : <x, v>_L = 0}). */
export function projectTangentH4(x: Vec5, u: Vec5): Vec5 {
  const ip = lorentzDot(x, u)
  return [
    u[0] + ip * x[0],
    u[1] + ip * x[1],
    u[2] + ip * x[2],
    u[3] + ip * x[3],
    u[4] + ip * x[4],
  ]
}

/** Riemannian norm ||v||_x = sqrt(<v, v>_L) of a tangent vector v in T_x H^4. */
export function tangentNormH4(v: Vec5): number {
  return Math.sqrt(Math.max(0, lorentzDot(v, v)))
}

/** Exact SO^+(4,1) Lorentz boost B_x^{-1} mapping x in H^4 to origin c_0 = (1,0,0,0,0). */
export function boostToOriginH4(x: Vec5, z: Vec5): Vec5 {
  const s = x[1] * z[1] + x[2] * z[2] + x[3] * z[3] + x[4] * z[4]
  const w0 = x[0] * z[0] - s
  const f = s / (x[0] + 1) - z[0]
  return [
    w0,
    z[1] + f * x[1],
    z[2] + f * x[2],
    z[3] + f * x[3],
    z[4] + f * x[4],
  ]
}

/** Exact SO^+(4,1) inverse Lorentz boost B_x mapping origin c_0 = (1,0,0,0,0) to x in H^4. */
export function boostFromOriginH4(x: Vec5, w: Vec5): Vec5 {
  const s = x[1] * w[1] + x[2] * w[2] + x[3] * w[3] + x[4] * w[4]
  const z0 = x[0] * w[0] + s
  const f = s / (x[0] + 1) + w[0]
  return [
    z0,
    w[1] + f * x[1],
    w[2] + f * x[2],
    w[3] + f * x[3],
    w[4] + f * x[4],
  ]
}

/** Exact cancellation-free snap onto H^4 for an already-unit timelike point (preserves spatial coords). */
export function snapToH4(z: Vec5): Vec5 {
  const spSq = z[1] * z[1] + z[2] * z[2] + z[3] * z[3] + z[4] * z[4]
  return [Math.sqrt(1 + spSq), z[1], z[2], z[3], z[4]]
}

/** Exact exponential map Exp_x(v) on H^4 via Lorentz boost to origin (cancellation-free norm). */
export function expMapH4(x: Vec5, v: Vec5): Vec5 {
  // Boost v to origin; zeroing w[0] projects exactly onto T_{c_0} H^4 = {0} x R^4 without boosted cancellation.
  const w = boostToOriginH4(x, v)
  const r = Math.hypot(w[1], w[2], w[3], w[4])
  if (r < 1e-12) {
    return snapToH4(
      boostFromOriginH4(x, [Math.sqrt(1 + r * r), w[1], w[2], w[3], w[4]]),
    )
  }
  const shOverR = Math.sinh(r) / r
  const wRec: Vec5 = [
    Math.cosh(r),
    w[1] * shOverR,
    w[2] * shOverR,
    w[3] * shOverR,
    w[4] * shOverR,
  ]
  return snapToH4(boostFromOriginH4(x, wRec))
}

/** Exact logarithmic map Log_x(y) in T_x H^4 via Lorentz boost to origin. */
export function logMapH4(x: Vec5, y: Vec5): Vec5 {
  const wy = boostToOriginH4(x, y)
  const spNorm = Math.hypot(wy[1], wy[2], wy[3], wy[4])
  if (spNorm < 1e-15) {
    return [0, 0, 0, 0, 0]
  }
  const d = Math.asinh(spNorm)
  const scale = d / spNorm
  const wv: Vec5 = [
    0,
    wy[1] * scale,
    wy[2] * scale,
    wy[3] * scale,
    wy[4] * scale,
  ]
  return boostFromOriginH4(x, wv)
}

/** Exact closed-form Lorentz centroid minimizing sum_mu w_mu (-<x, xi_mu>_L) on H^4. */
export function lorentzCentroid(
  points: readonly Vec5[],
  weights?: readonly number[],
): Vec5 {
  const n = points.length
  if (n === 0) return LORENTZ_ORIGIN
  let s0 = 0
  let s1 = 0
  let s2 = 0
  let s3 = 0
  let s4 = 0
  for (let i = 0; i < n; i++) {
    const p = points[i]!
    const w = weights ? (weights[i] ?? 0) : 1 / n
    s0 += w * p[0]
    s1 += w * p[1]
    s2 += w * p[2]
    s3 += w * p[3]
    s4 += w * p[4]
  }
  return projectToH4([s0, s1, s2, s3, s4])
}

/** Exact Riemannian Karcher / Frechet mean minimizing (1/2) sum_mu w_mu d_H(x, xi_mu)^2 on H^4. */
export function frechetMeanH4(
  points: readonly Vec5[],
  weights?: readonly number[],
  maxIters = 80,
  tol = 1e-12,
): { readonly mean: Vec5; readonly gradNorm: number; readonly iters: number } {
  const n = points.length
  if (n === 0) return { mean: LORENTZ_ORIGIN, gradNorm: 0, iters: 0 }
  let wSum = 0
  const wNorm = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const wi = weights ? Math.max(0, weights[i] ?? 0) : 1
    wNorm[i] = wi
    wSum += wi
  }
  const invSum = wSum > 0 ? 1 / wSum : 1 / n
  for (let i = 0; i < n; i++) wNorm[i] = wNorm[i]! * invSum

  let x = lorentzCentroid(points, Array.from(wNorm))
  let gradNorm = 0
  let it = 0
  for (; it < maxIters; it++) {
    let v0 = 0
    let v1 = 0
    let v2 = 0
    let v3 = 0
    let v4 = 0
    let maxD = 0
    for (let i = 0; i < n; i++) {
      const w = wNorm[i]!
      if (w === 0) continue
      const d = hyperbolicDistance(x, points[i]!)
      if (d > maxD) maxD = d
      const lg = logMapH4(x, points[i]!)
      v0 += w * lg[0]
      v1 += w * lg[1]
      v2 += w * lg[2]
      v3 += w * lg[3]
      v4 += w * lg[4]
    }
    const v: Vec5 = [v0, v1, v2, v3, v4]
    gradNorm = tangentNormH4(v)
    if (gradNorm < tol) break
    // On H^4 (kappa = -1), Hessian eigenvalues of (1/2) d_H^2 lie in [1, maxD / tanh(maxD)];
    // step size 2 / (1 + L) gives unconditional exponential convergence to machine precision.
    const lip = maxD > 1e-6 ? maxD / Math.tanh(maxD) : 1
    const step = 1.5 / (1 + lip)
    x = expMapH4(x, [v0 * step, v1 * step, v2 * step, v3 * step, v4 * step])
  }
  return { mean: x, gradNorm, iters: it }
}

/** Deterministic unit tangent vector in T_x H^4 drawn from a Weyl stream. */
export function weylTangentUnitH4(x: Vec5, rng: Weyl): Vec5 {
  const raw: Vec5 = [
    0,
    rng.nextGaussian(),
    rng.nextGaussian(),
    rng.nextGaussian(),
    rng.nextGaussian(),
  ]
  const t = projectTangentH4(x, raw)
  const n = tangentNormH4(t)
  if (n < 1e-12) {
    const fallback = projectTangentH4(x, [0, 1, 0, 0, 0])
    const fn = tangentNormH4(fallback)
    return [
      fallback[0] / fn,
      fallback[1] / fn,
      fallback[2] / fn,
      fallback[3] / fn,
      fallback[4] / fn,
    ]
  }
  return [t[0] / n, t[1] / n, t[2] / n, t[3] / n, t[4] / n]
}

/** Perturb a point x in H^4 along a deterministic Weyl tangent direction by exact geodesic radius. */
export function perturbH4(x: Vec5, radius: number, rng: Weyl): Vec5 {
  if (radius <= 0) return x
  const u = weylTangentUnitH4(x, rng)
  return expMapH4(x, [
    u[0] * radius,
    u[1] * radius,
    u[2] * radius,
    u[3] * radius,
    u[4] * radius,
  ])
}

/** The 24 canonical integer D_4 roots (|r|^2 = 2), matching the 24 facets of the 24-cell. */
export const D4_ROOTS: readonly Vec4[] = (() => {
  const out: Vec4[] = []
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

/** The 24 unit spacelike facet normals n_a = (1, r_a) in Z^{4,1} with <n_a, n_a>_L = +1. */
export const COXETER_3434_NORMALS: readonly Vec5[] = D4_ROOTS.map(
  r => [1, r[0], r[1], r[2], r[3]] as const,
)

/** Exact O^+(4,1; Z) integer 5x5 reflection matrices F_a = I - 2 n_a n_a^T J across all 24 facets. */
export const COXETER_3434_FACES: readonly Mat5[] = COXETER_3434_NORMALS.map(n => {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: [number, number, number, number, number] = [0, 0, 0, 0, 0]
    for (let j = 0; j < 5; j++) {
      const jj = j === 0 ? -1 : 1
      r[j] = (i === j ? 1 : 0) - 2 * n[i]! * jj * n[j]!
    }
    rows.push(r)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!] as const
})

const I5: Mat5 = [
  [1, 0, 0, 0, 0],
  [0, 1, 0, 0, 0],
  [0, 0, 1, 0, 0],
  [0, 0, 0, 1, 0],
  [0, 0, 0, 0, 1],
]

export function mat5Mul(a: Mat5, b: Mat5): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const ai = a[i]!
    const r: [number, number, number, number, number] = [0, 0, 0, 0, 0]
    for (let j = 0; j < 5; j++) {
      r[j] =
        ai[0] * b[0][j]! +
        ai[1] * b[1][j]! +
        ai[2] * b[2][j]! +
        ai[3] * b[3][j]! +
        ai[4] * b[4][j]!
    }
    rows.push(r)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

export function mat5Vec(a: Mat5, v: Vec5): Vec5 {
  return [
    a[0][0] * v[0] + a[0][1] * v[1] + a[0][2] * v[2] + a[0][3] * v[3] + a[0][4] * v[4],
    a[1][0] * v[0] + a[1][1] * v[1] + a[1][2] * v[2] + a[1][3] * v[3] + a[1][4] * v[4],
    a[2][0] * v[0] + a[2][1] * v[1] + a[2][2] * v[2] + a[2][3] * v[3] + a[2][4] * v[4],
    a[3][0] * v[0] + a[3][1] * v[1] + a[3][2] * v[2] + a[3][3] * v[3] + a[3][4] * v[4],
    a[4][0] * v[0] + a[4][1] * v[1] + a[4][2] * v[2] + a[4][3] * v[3] + a[4][4] * v[4],
  ]
}

export interface Coxeter3434Ball {
  readonly maxRadius: number
  readonly cellCount: number
  readonly centers: readonly Vec5[]
  readonly shells: readonly number[]
  readonly shellCounts: readonly number[]
  readonly neighbors: readonly (readonly number[])[]
  readonly parent: readonly number[]
  readonly parentFacet: readonly number[]
}

/**
 * Build the exact {3,4,3,4} Coxeter ball B_R in O^+(4,1; Z).
 * Exact ball sizes: B_0 = 1, B_1 = 25, B_2 = 481, B_3 = 8,857.
 * Every cell center g c_0 has exact integer coordinates satisfying <g c_0, g c_0>_L = -1.
 */
export function buildCoxeter3434Ball(maxRadius: number): Coxeter3434Ball {
  const mats: Mat5[] = [I5]
  const centers: Vec5[] = [LORENTZ_ORIGIN]
  const shells: number[] = [0]
  const neighbors: number[][] = [[]]
  const parent: number[] = [-1]
  const parentFacet: number[] = [-1]
  const seen = new Map<string, number>([['1,0,0,0,0', 0]])
  const shellCounts = new Array<number>(maxRadius + 1).fill(0)
  shellCounts[0] = 1

  for (let head = 0; head < centers.length; head++) {
    const r = shells[head]!
    if (r >= maxRadius) continue
    const g = mats[head]!
    const needChildMat = r + 1 < maxRadius

    for (let fi = 0; fi < 24; fi++) {
      const fMat = COXETER_3434_FACES[fi]!
      const childCenter = needChildMat
        ? mat5Vec(mat5Mul(g, fMat), LORENTZ_ORIGIN)
        : mat5Vec(g, [fMat[0][0], fMat[1][0], fMat[2][0], fMat[3][0], fMat[4][0]])
      const key = `${childCenter[0]},${childCenter[1]},${childCenter[2]},${childCenter[3]},${childCenter[4]}`

      let id = seen.get(key)
      if (id === undefined) {
        id = centers.length
        seen.set(key, id)
        centers.push(childCenter)
        mats.push(needChildMat ? mat5Mul(g, fMat) : I5)
        shells.push(r + 1)
        shellCounts[r + 1] = (shellCounts[r + 1] ?? 0) + 1
        neighbors.push([])
        parent.push(head)
        parentFacet.push(fi)
      }
      if (!neighbors[head]!.includes(id)) {
        neighbors[head]!.push(id)
        neighbors[id]!.push(head)
      }
    }
  }

  return {
    maxRadius,
    cellCount: centers.length,
    centers,
    shells,
    shellCounts,
    neighbors,
    parent,
    parentFacet,
  }
}

/** Build the flat 4D Euclidean D_4 lattice ball ({3,4,3,3}) up to graph radius maxRadius for control comparisons. */
export function buildFlatD4Ball(maxRadius: number): {
  readonly cellCount: number
  readonly coords: readonly Vec4[]
  readonly shells: readonly number[]
  readonly shellCounts: readonly number[]
  readonly neighbors: readonly (readonly number[])[]
} {
  const coords: Vec4[] = [[0, 0, 0, 0]]
  const shells: number[] = [0]
  const neighbors: number[][] = [[]]
  const seen = new Map<string, number>([['0,0,0,0', 0]])
  const shellCounts = new Array<number>(maxRadius + 1).fill(0)
  shellCounts[0] = 1

  for (let head = 0; head < coords.length; head++) {
    const r = shells[head]!
    if (r >= maxRadius) continue
    const p = coords[head]!
    for (let fi = 0; fi < 24; fi++) {
      const o = D4_ROOTS[fi]!
      const q: Vec4 = [p[0] + o[0], p[1] + o[1], p[2] + o[2], p[3] + o[3]]
      const key = `${q[0]},${q[1]},${q[2]},${q[3]}`
      let id = seen.get(key)
      if (id === undefined) {
        id = coords.length
        seen.set(key, id)
        coords.push(q)
        shells.push(r + 1)
        shellCounts[r + 1] = (shellCounts[r + 1] ?? 0) + 1
        neighbors.push([])
      }
      if (!neighbors[head]!.includes(id)) {
        neighbors[head]!.push(id)
        neighbors[id]!.push(head)
      }
    }
  }

  return { cellCount: coords.length, coords, shells, shellCounts, neighbors }
}

/** Generate exact W(F_4) facet permutations (order 1,152) acting on the 24 D_4 roots. */
export function generateWF4Permutations(): readonly Uint8Array[] {
  const keyOf = (r: Vec4): string => `${r[0]},${r[1]},${r[2]},${r[3]}`
  const indexMap = new Map<string, number>()
  for (let i = 0; i < 24; i++) indexMap.set(keyOf(D4_ROOTS[i]!), i)

  const simpleRoots: readonly Vec4[] = [
    [1, -1, 0, 0],
    [0, 1, -1, 0],
    [0, 0, 1, -1],
    [0, 0, 0, 1], // short F_4 root (length 1) -> generates full W(F_4) of order 1,152!
  ]
  const dot4 = (a: Vec4, b: Vec4): number =>
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]

  const genPerms: Uint8Array[] = simpleRoots.map(s => {
    const ss = dot4(s, s)
    const perm = new Uint8Array(24)
    for (let i = 0; i < 24; i++) {
      const r = D4_ROOTS[i]!
      const k = (2 * dot4(r, s)) / ss
      const img: Vec4 = [
        Math.round(r[0] - k * s[0]),
        Math.round(r[1] - k * s[1]),
        Math.round(r[2] - k * s[2]),
        Math.round(r[3] - k * s[3]),
      ]
      perm[i] = indexMap.get(keyOf(img)) ?? 0
    }
    return perm
  })

  // Also add the half-integer F_4 reflection along (1,1,1,1) to guarantee full order 1,152
  const halfRoot: Vec4 = [1, 1, 1, 1]
  {
    const perm = new Uint8Array(24)
    for (let i = 0; i < 24; i++) {
      const r = D4_ROOTS[i]!
      const k = dot4(r, halfRoot) / 2
      const img: Vec4 = [
        Math.round(r[0] - k),
        Math.round(r[1] - k),
        Math.round(r[2] - k),
        Math.round(r[3] - k),
      ]
      perm[i] = indexMap.get(keyOf(img)) ?? 0
    }
    genPerms.push(perm)
  }

  const compose = (a: Uint8Array, b: Uint8Array): Uint8Array => {
    const out = new Uint8Array(24)
    for (let i = 0; i < 24; i++) out[i] = a[b[i]!]!
    return out
  }
  const permKey = (p: Uint8Array): string => Array.from(p).join(',')

  const id = new Uint8Array(24)
  for (let i = 0; i < 24; i++) id[i] = i
  const list: Uint8Array[] = [id]
  const seen = new Set<string>([permKey(id)])

  for (let head = 0; head < list.length; head++) {
    const cur = list[head]!
    for (const g of genPerms) {
      const nxt = compose(g, cur)
      const k = permKey(nxt)
      if (!seen.has(k)) {
        seen.add(k)
        list.push(nxt)
      }
    }
  }
  return list
}

// ============================================================================
// 2. HYPERBOLIC ASSOCIATIVE MEMORY (HAMN 2026 & KARCHER-FLOW MODEL KFM 2026)
//    + EUCLIDEAN S^3 CONTROLS (CLASSICAL, POLYNOMIAL DAM, MODERN, SPHERICAL CODE)
// ============================================================================

/** Exact hyperbolic associative memory energy E_H(x) = -(1/beta) log sum_mu exp(beta <x, xi_mu>_L). */
export function hyperbolicEnergy(
  x: Vec5,
  patterns: readonly Vec5[],
  beta: number,
): number {
  let uMax = -Infinity
  const n = patterns.length
  const scores = new Float64Array(n)
  for (let mu = 0; mu < n; mu++) {
    const u = beta * lorentzDot(x, patterns[mu]!)
    scores[mu] = u
    if (u > uMax) uMax = u
  }
  let sumExp = 0
  for (let mu = 0; mu < n; mu++) {
    sumExp += Math.exp(scores[mu]! - uMax)
  }
  return -(uMax + Math.log(sumExp)) / beta
}

/** Softmax weights p_mu(x) proportional to exp(beta <x, xi_mu>_L). */
export function hyperbolicAttentionWeights(
  x: Vec5,
  patterns: readonly Vec5[],
  beta: number,
): Float64Array {
  const n = patterns.length
  const w = new Float64Array(n)
  let uMax = -Infinity
  for (let mu = 0; mu < n; mu++) {
    const u = beta * lorentzDot(x, patterns[mu]!)
    w[mu] = u
    if (u > uMax) uMax = u
  }
  let sumExp = 0
  for (let mu = 0; mu < n; mu++) {
    const e = Math.exp(w[mu]! - uMax)
    w[mu] = e
    sumExp += e
  }
  const inv = sumExp > 0 ? 1 / sumExp : 1 / Math.max(1, n)
  for (let mu = 0; mu < n; mu++) w[mu] = w[mu]! * inv
  return w
}

/**
 * Exact closed-form Riemannian CCCP / Lorentz-centroid KFM retrieval step on H^4:
 *   x_{t+1} = s(x_t) / sqrt(-<s(x_t), s(x_t)>_L),  s(x_t) = sum_mu p_mu(x_t) xi_mu.
 * Unconditionally satisfies E_H(x_{t+1}) <= E_H(x_t) and stays strictly on H^4.
 */
export function hamnCccpStep(
  x: Vec5,
  patterns: readonly Vec5[],
  beta: number,
): Vec5 {
  const w = hyperbolicAttentionWeights(x, patterns, beta)
  let s0 = 0
  let s1 = 0
  let s2 = 0
  let s3 = 0
  let s4 = 0
  for (let mu = 0; mu < patterns.length; mu++) {
    const p = patterns[mu]!
    const wm = w[mu]!
    s0 += wm * p[0]
    s1 += wm * p[1]
    s2 += wm * p[2]
    s3 += wm * p[3]
    s4 += wm * p[4]
  }
  return projectToH4([s0, s1, s2, s3, s4])
}

/** Exact KFM squared-geodesic energy E_KFM(x) = -(1/beta) log sum_mu exp(-0.5 * beta * d_H(x, xi_mu)^2). */
export function kfmEnergy(
  x: Vec5,
  patterns: readonly Vec5[],
  beta: number,
): number {
  let uMax = -Infinity
  const n = patterns.length
  const scores = new Float64Array(n)
  for (let mu = 0; mu < n; mu++) {
    const d = hyperbolicDistance(x, patterns[mu]!)
    const u = -0.5 * beta * d * d
    scores[mu] = u
    if (u > uMax) uMax = u
  }
  let sumExp = 0
  for (let mu = 0; mu < n; mu++) {
    sumExp += Math.exp(scores[mu]! - uMax)
  }
  return -(uMax + Math.log(sumExp)) / beta
}

/** KFM softmax weights p_mu(x) proportional to exp(-0.5 * beta * d_H(x, xi_mu)^2). */
export function kfmAttentionWeights(
  x: Vec5,
  patterns: readonly Vec5[],
  beta: number,
): Float64Array {
  const n = patterns.length
  const w = new Float64Array(n)
  let uMax = -Infinity
  for (let mu = 0; mu < n; mu++) {
    const d = hyperbolicDistance(x, patterns[mu]!)
    const u = -0.5 * beta * d * d
    w[mu] = u
    if (u > uMax) uMax = u
  }
  let sumExp = 0
  for (let mu = 0; mu < n; mu++) {
    const e = Math.exp(w[mu]! - uMax)
    w[mu] = e
    sumExp += e
  }
  const inv = sumExp > 0 ? 1 / sumExp : 1 / Math.max(1, n)
  for (let mu = 0; mu < n; mu++) w[mu] = w[mu]! * inv
  return w
}

/**
 * Exact Riemannian Karcher-flow step paired with KFM squared-geodesic energy E_KFM(x):
 *   v(x) = -grad E_KFM(x) = sum_mu p_mu(x) Log_x(xi_mu),  p_mu ~ exp(-0.5 * beta * d_H(x, xi_mu)^2)
 *   x_{t+1} = Exp_x(eta * v(x))
 * Uses full Newton/Fréchet step eta = stepSize when E_KFM decreases, with Armijo/monotone
 * backtracking guaranteeing E_KFM(x_{t+1}) <= E_KFM(x_t) unconditionally at all beta > 0.
 */
export function karcherFlowStep(
  x: Vec5,
  patterns: readonly Vec5[],
  beta: number,
  stepSize = 1.0,
): Vec5 {
  const n = patterns.length
  const scores = new Float64Array(n)
  let uMax = -Infinity
  for (let mu = 0; mu < n; mu++) {
    const d = hyperbolicDistance(x, patterns[mu]!)
    const u = -0.5 * beta * d * d
    scores[mu] = u
    if (u > uMax) uMax = u
  }
  const w = new Float64Array(n)
  let sumExp = 0
  for (let mu = 0; mu < n; mu++) {
    const e = Math.exp(scores[mu]! - uMax)
    w[mu] = e
    sumExp += e
  }
  const e0 = -(uMax + Math.log(sumExp)) / beta
  const inv = sumExp > 0 ? 1 / sumExp : 1 / Math.max(1, n)

  let v0 = 0
  let v1 = 0
  let v2 = 0
  let v3 = 0
  let v4 = 0
  for (let mu = 0; mu < n; mu++) {
    const wm = w[mu]! * inv
    if (wm < 1e-16) continue
    const lg = logMapH4(x, patterns[mu]!)
    v0 += wm * lg[0]
    v1 += wm * lg[1]
    v2 += wm * lg[2]
    v3 += wm * lg[3]
    v4 += wm * lg[4]
  }
  const vNormSq = Math.max(0, lorentzDot([v0, v1, v2, v3, v4], [v0, v1, v2, v3, v4]))
  if (vNormSq < 1e-24) return x

  let eta = stepSize
  for (let bt = 0; bt < 32; bt++) {
    const cand = expMapH4(x, [v0 * eta, v1 * eta, v2 * eta, v3 * eta, v4 * eta])
    const eCand = kfmEnergy(cand, patterns, beta)
    if (eCand <= e0 - 1e-4 * eta * vNormSq || (bt >= 16 && eCand <= e0 + 1e-13)) {
      return cand
    }
    eta *= 0.5
  }
  return x
}

export interface HyperbolicRecallTrace {
  readonly finalState: Vec5
  readonly energies: readonly number[]
  readonly maxResidual: number
  readonly maxEnergyIncrease: number
  readonly monotonic: boolean
  readonly nearestIndex: number
  readonly finalDistance: number
}

/**
 * Run hyperbolic retrieval from cue x0 and certify exact energy monotonicity + H^4 invariance:
 *   - mode='cccp': HAMN Lorentz CCCP step paired with E_H(x) = -(1/beta) log sum exp(beta <x, xi_mu>_L)
 *   - mode='karcher': KFM Karcher-flow step paired with E_KFM(x) = -(1/beta) log sum exp(-0.5 beta d_H^2)
 */
export function retrieveHyperbolic(
  cue: Vec5,
  patterns: readonly Vec5[],
  beta: number,
  maxSteps = 15,
  mode: 'cccp' | 'karcher' = 'cccp',
): HyperbolicRecallTrace {
  let x = projectToH4(cue)
  const energyFn = mode === 'cccp' ? hyperbolicEnergy : kfmEnergy
  const energies: number[] = [energyFn(x, patterns, beta)]
  let maxResidual = hyperboloidResidual(x)
  let maxEnergyIncrease = -Infinity
  let monotonic = true

  for (let t = 0; t < maxSteps; t++) {
    const next =
      mode === 'cccp'
        ? hamnCccpStep(x, patterns, beta)
        : karcherFlowStep(x, patterns, beta, 1.0)
    const eNext = energyFn(next, patterns, beta)
    const ePrev = energies[energies.length - 1]!
    const inc = eNext - ePrev
    if (inc > maxEnergyIncrease) maxEnergyIncrease = inc
    if (inc > 1e-11) monotonic = false
    energies.push(eNext)
    const res = hyperboloidResidual(next)
    if (res > maxResidual) maxResidual = res
    const stepDist = hyperbolicDistance(x, next)
    x = next
    if (stepDist < 1e-10) break
  }

  let nearestIndex = 0
  let bestDist = Infinity
  for (let mu = 0; mu < patterns.length; mu++) {
    const d = hyperbolicDistance(x, patterns[mu]!)
    if (d < bestDist) {
      bestDist = d
      nearestIndex = mu
    }
  }
  return {
    finalState: x,
    energies,
    maxResidual,
    maxEnergyIncrease: maxEnergyIncrease === -Infinity ? 0 : maxEnergyIncrease,
    monotonic,
    nearestIndex,
    finalDistance: bestDist,
  }
}

// --- 4D Euclidean S^3 Baselines (Classical, Polynomial DAM, Ramsauer Modern, Wu 2024 Spherical Code) ---

export function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

export function normalize4(v: Vec4): Vec4 {
  const n = Math.hypot(v[0], v[1], v[2], v[3])
  if (n < 1e-15) return [1, 0, 0, 0]
  return [v[0] / n, v[1] / n, v[2] / n, v[3] / n]
}

export function sphericalDistance(a: Vec4, b: Vec4): number {
  const dp = dot4(a, b)
  if (dp > 0.99) {
    const chord = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3])
    return 2 * Math.asin(Math.min(1, 0.5 * chord))
  }
  return Math.acos(Math.max(-1, Math.min(1, dp)))
}

export function perturbS3(x: Vec4, angle: number, rng: Weyl): Vec4 {
  if (angle <= 0) return x
  const raw: Vec4 = [
    rng.nextGaussian(),
    rng.nextGaussian(),
    rng.nextGaussian(),
    rng.nextGaussian(),
  ]
  const proj = dot4(x, raw)
  const tang: Vec4 = [
    raw[0] - proj * x[0],
    raw[1] - proj * x[1],
    raw[2] - proj * x[2],
    raw[3] - proj * x[3],
  ]
  const u = normalize4(tang)
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return normalize4([
    c * x[0] + s * u[0],
    c * x[1] + s * u[1],
    c * x[2] + s * u[2],
    c * x[3] + s * u[3],
  ])
}

/** Deterministic Weyl point cloud on S^3. */
export function weylPointsS3(count: number, start = 1): Vec4[] {
  const rng = makeWeyl({ start })
  const out: Vec4[] = []
  for (let i = 0; i < count; i++) {
    out.push(
      normalize4([
        rng.nextGaussian(),
        rng.nextGaussian(),
        rng.nextGaussian(),
        rng.nextGaussian(),
      ]),
    )
  }
  return out
}

/**
 * Wu et al. (2024) Optimal Spherical-Code Control on S^3:
 *   - At M = 24, uses the provably optimal 24-cell (D_4 unit roots, theta_min = pi/3).
 *   - For general M, runs deterministic hypersingular Riesz s=4 spherical repulsion from Weyl S^3
 *     points using a genuinely normalized exponentially annealed geodesic tangent step.
 */
export function optimalSphericalCodeS3(count: number, iters = 80): Vec4[] {
  if (count === 24) {
    return D4_ROOTS.map(r => normalize4(r))
  }
  const pts: [number, number, number, number][] = weylPointsS3(count, 77).map(p => [
    p[0],
    p[1],
    p[2],
    p[3],
  ])
  const invCbrtM = 0.18 / Math.cbrt(Math.max(1, count))
  for (let it = 0; it < iters; it++) {
    const step = invCbrtM * Math.pow(0.04, it / Math.max(1, iters))
    const fx = new Float64Array(count)
    const fy = new Float64Array(count)
    const fz = new Float64Array(count)
    const fw = new Float64Array(count)

    for (let i = 0; i < count; i++) {
      const pi = pts[i]!
      for (let j = i + 1; j < count; j++) {
        const pj = pts[j]!
        const dx = pi[0] - pj[0]
        const dy = pi[1] - pj[1]
        const dz = pi[2] - pj[2]
        const dw = pi[3] - pj[3]
        const d2 = dx * dx + dy * dy + dz * dz + dw * dw + 1e-6
        // Hypersingular Riesz s=4 gradient: -grad(|x-y|^-4) ~ (x - y) / |x - y|^6 = (x - y) / d2^3
        const inv = 1 / (d2 * d2 * d2)
        fx[i] = fx[i]! + dx * inv
        fy[i] = fy[i]! + dy * inv
        fz[i] = fz[i]! + dz * inv
        fw[i] = fw[i]! + dw * inv
        fx[j] = fx[j]! - dx * inv
        fy[j] = fy[j]! - dy * inv
        fz[j] = fz[j]! - dz * inv
        fw[j] = fw[j]! - dw * inv
      }
    }

    for (let i = 0; i < count; i++) {
      const p = pts[i]!
      const f: Vec4 = [fx[i]!, fy[i]!, fz[i]!, fw[i]!]
      const radial = dot4(p, f)
      const tx = f[0] - radial * p[0]
      const ty = f[1] - radial * p[1]
      const tz = f[2] - radial * p[2]
      const tw = f[3] - radial * p[3]
      const tn = Math.hypot(tx, ty, tz, tw)
      if (tn > 1e-12) {
        const move = step / tn
        const nxt = normalize4([
          p[0] + move * tx,
          p[1] + move * ty,
          p[2] + move * tz,
          p[3] + move * tw,
        ])
        pts[i] = [nxt[0], nxt[1], nxt[2], nxt[3]]
      }
    }
  }
  return pts
}

export function minSphericalSeparation(pts: readonly Vec4[]): number {
  let minD = Infinity
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = sphericalDistance(pts[i]!, pts[j]!)
      if (d < minD) minD = d
    }
  }
  return minD
}

/** Exact full all-pairs minimum hyperbolic geodesic separation across all points in H^4. */
export function minHyperbolicSeparation(pts: readonly Vec5[]): number {
  let minD = Infinity
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = hyperbolicDistance(pts[i]!, pts[j]!)
      if (d < minD) minD = d
    }
  }
  return minD
}

/** Classical pairwise Hebbian Hopfield retrieval in R^4 on S^3 (rank <= 4). */
export function retrieveClassicalS3(
  cue: Vec4,
  patterns: readonly Vec4[],
  steps = 12,
): Vec4 {
  const W = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  for (const p of patterns) {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        W[i]![j] = W[i]![j]! + p[i]! * p[j]!
      }
    }
  }
  let x = normalize4(cue)
  for (let t = 0; t < steps; t++) {
    const nxt: Vec4 = [
      W[0]![0]! * x[0] + W[0]![1]! * x[1] + W[0]![2]! * x[2] + W[0]![3]! * x[3],
      W[1]![0]! * x[0] + W[1]![1]! * x[1] + W[1]![2]! * x[2] + W[1]![3]! * x[3],
      W[2]![0]! * x[0] + W[2]![1]! * x[1] + W[2]![2]! * x[2] + W[2]![3]! * x[3],
      W[3]![0]! * x[0] + W[3]![1]! * x[1] + W[3]![2]! * x[2] + W[3]![3]! * x[3],
    ]
    x = normalize4(nxt)
  }
  return x
}

/** Krotov-Hopfield (2016) Dense Polynomial Hopfield retrieval on S^3 with power p >= 3. */
export function retrievePolynomialDamS3(
  cue: Vec4,
  patterns: readonly Vec4[],
  power: number,
  steps = 15,
): Vec4 {
  let x = normalize4(cue)
  for (let t = 0; t < steps; t++) {
    let s0 = 0
    let s1 = 0
    let s2 = 0
    let s3 = 0
    for (let mu = 0; mu < patterns.length; mu++) {
      const p = patterns[mu]!
      const ov = Math.max(0, dot4(x, p))
      const w = Math.pow(ov, power - 1)
      s0 += w * p[0]
      s1 += w * p[1]
      s2 += w * p[2]
      s3 += w * p[3]
    }
    const nxt = normalize4([s0, s1, s2, s3])
    if (sphericalDistance(x, nxt) < 1e-10) {
      x = nxt
      break
    }
    x = nxt
  }
  return x
}

/** Ramsauer (2020) Modern Hopfield softmax attention retrieval on S^3. */
export function retrieveModernHopfieldS3(
  cue: Vec4,
  patterns: readonly Vec4[],
  beta: number,
  steps = 15,
): Vec4 {
  let x = normalize4(cue)
  const n = patterns.length
  const scores = new Float64Array(n)
  for (let t = 0; t < steps; t++) {
    let uMax = -Infinity
    for (let mu = 0; mu < n; mu++) {
      const u = beta * dot4(x, patterns[mu]!)
      scores[mu] = u
      if (u > uMax) uMax = u
    }
    let sumExp = 0
    let s0 = 0
    let s1 = 0
    let s2 = 0
    let s3 = 0
    for (let mu = 0; mu < n; mu++) {
      const e = Math.exp(scores[mu]! - uMax)
      sumExp += e
      const p = patterns[mu]!
      s0 += e * p[0]
      s1 += e * p[1]
      s2 += e * p[2]
      s3 += e * p[3]
    }
    const nxt =
      sumExp > 0
        ? normalize4([s0 / sumExp, s1 / sumExp, s2 / sumExp, s3 / sumExp])
        : x
    if (sphericalDistance(x, nxt) < 1e-10) {
      x = nxt
      break
    }
    x = nxt
  }
  return x
}

export interface CapacityRow4D {
  readonly M: number
  readonly classicalS3Acc: number
  readonly damPoly3S3Acc: number
  readonly damPoly6S3Acc: number
  readonly modernWeylS3Acc: number
  readonly sphericalCodeS3Acc: number
  readonly hyperbolic3434Acc: number
  readonly s3CodeMinSep: number
  readonly h4MinSep: number
}

/**
 * Direct head-to-head 4D capacity shootout at fixed dimension d = 4, fixed inverse temperature beta,
 * and fixed geodesic noise radius noiseRadius, enforcing strict basin cleanup (converged distance < cleanTol).
 *
 * Note on polynomial DAM degree at M = 24: the D_4 24-cell is an exact antipodally symmetric spherical
 * 5-design on S^3, so for p = 4 the rectified gradient sum_mu max(0, <x, xi_mu>)^3 xi_mu = (1/2) sum <x, xi_mu>^3 xi_mu
 * is identically proportional to x (making the normalized DAM p=4 map identically the identity on S^3).
 * We therefore evaluate polynomial DAM at p = 6 (strictly above design degree 5, where M = 24 genuinely recalls)
 * alongside p = 3.
 */
export function run4DCapacityShootout(input?: {
  readonly sizes?: readonly number[]
  readonly beta?: number
  readonly noiseRadius?: number
  readonly cleanTol?: number
}): CapacityRow4D[] {
  const sizes = input?.sizes ?? [24, 100, 300]
  const beta = input?.beta ?? 20.0
  const noiseRadius = input?.noiseRadius ?? 0.35
  const cleanTol = input?.cleanTol ?? 0.08
  const ball = buildCoxeter3434Ball(2) // 481 exact {3,4,3,4} H^4 cell centers

  const rows: CapacityRow4D[] = []
  for (const M of sizes) {
    const h4Patterns = ball.centers.slice(1, 1 + M) // shell 1 + shell 2
    const weylS3 = weylPointsS3(M, 300 + M)
    const codeS3 = optimalSphericalCodeS3(M, 80)
    const s3CodeMinSep = minSphericalSeparation(codeS3)
    const h4MinSep = minHyperbolicSeparation(h4Patterns)

    let cHits = 0
    let p3Hits = 0
    let p6Hits = 0
    let mWeylHits = 0
    let mCodeHits = 0
    let h4Hits = 0

    const rngC = makeWeyl({ start: 1000 + M })
    const rngP3 = makeWeyl({ start: 2000 + M })
    const rngP6 = makeWeyl({ start: 3000 + M })
    const rngW = makeWeyl({ start: 4000 + M })
    const rngS = makeWeyl({ start: 5000 + M })
    const rngH = makeWeyl({ start: 6000 + M })

    const nearestS3 = (x: Vec4, pats: readonly Vec4[]): { idx: number; dist: number } => {
      let best = 0
      let bestD = Infinity
      for (let k = 0; k < pats.length; k++) {
        const d = sphericalDistance(x, pats[k]!)
        if (d < bestD) {
          bestD = d
          best = k
        }
      }
      return { idx: best, dist: bestD }
    }

    for (let mu = 0; mu < M; mu++) {
      const cueC = perturbS3(codeS3[mu]!, noiseRadius, rngC)
      const recC = retrieveClassicalS3(cueC, codeS3)
      const nC = nearestS3(recC, codeS3)
      if (nC.idx === mu && nC.dist < cleanTol) cHits++

      const cueP3 = perturbS3(codeS3[mu]!, noiseRadius, rngP3)
      const recP3 = retrievePolynomialDamS3(cueP3, codeS3, 3)
      const nP3 = nearestS3(recP3, codeS3)
      if (nP3.idx === mu && nP3.dist < cleanTol) p3Hits++

      const cueP6 = perturbS3(codeS3[mu]!, noiseRadius, rngP6)
      const recP6 = retrievePolynomialDamS3(cueP6, codeS3, 6)
      const nP6 = nearestS3(recP6, codeS3)
      if (nP6.idx === mu && nP6.dist < cleanTol) p6Hits++

      const cueW = perturbS3(weylS3[mu]!, noiseRadius, rngW)
      const recW = retrieveModernHopfieldS3(cueW, weylS3, beta)
      const nW = nearestS3(recW, weylS3)
      if (nW.idx === mu && nW.dist < cleanTol) mWeylHits++

      const cueS = perturbS3(codeS3[mu]!, noiseRadius, rngS)
      const recS = retrieveModernHopfieldS3(cueS, codeS3, beta)
      const nS = nearestS3(recS, codeS3)
      if (nS.idx === mu && nS.dist < cleanTol) mCodeHits++

      const cueH = perturbH4(h4Patterns[mu]!, noiseRadius, rngH)
      const recH = retrieveHyperbolic(cueH, h4Patterns, beta, 15, 'cccp')
      if (recH.nearestIndex === mu && recH.finalDistance < cleanTol) h4Hits++
    }

    rows.push({
      M,
      classicalS3Acc: cHits / M,
      damPoly3S3Acc: p3Hits / M,
      damPoly6S3Acc: p6Hits / M,
      modernWeylS3Acc: mWeylHits / M,
      sphericalCodeS3Acc: mCodeHits / M,
      hyperbolic3434Acc: h4Hits / M,
      s3CodeMinSep,
      h4MinSep,
    })
  }
  return rows
}

// ============================================================================
// 3. HIERARCHY-SENSITIVITY HYPOTHESIS & SYNAPTIC/GEODESIC NOISE ROBUSTNESS
// ============================================================================

export interface HierarchyDepthRow {
  readonly depth: number
  readonly nodeCount: number
  readonly hyperbolicAcc: number
  readonly euclideanS3Acc: number
  readonly gap: number
  readonly h4MinSep: number
  readonly s3MinSep: number
}

export interface HierarchySensitivityResult {
  readonly deepTreeByDepth: readonly HierarchyDepthRow[]
  readonly flatShallowH4Acc: number
  readonly flatShallowS3Acc: number
  readonly flatGap: number
}

/**
 * Test the HAMN (2026) Hierarchy-Sensitivity Hypothesis:
 *   - On the full cumulative 3-level tree (6 -> 36 -> 186 nodes) embedded natively on {3,4,3,4} shells
 *     vs disjoint-cone hierarchical S^3 (alpha_1 = 0.45, alpha_2 = 0.16, strictly non-overlapping parent cones),
 *     the hyperbolic accuracy advantage widens strictly with tree depth.
 *   - On a flat shallow task (M = 16 single-level patterns), hyperbolic and S^3 optimal code tie.
 */
export function runHierarchySensitivityTest(input?: {
  readonly beta?: number
  readonly noiseRadius?: number
}): HierarchySensitivityResult {
  const beta = input?.beta ?? 24.0
  const noiseRadius = input?.noiseRadius ?? 0.25
  const cleanTol = 0.08
  const ball = buildCoxeter3434Ball(3)

  // Extract a clean branching tree on {3,4,3,4}: 6 shell-1 -> 5 children each (30 shell-2) -> 5 children each (150 shell-3)
  const level1H4: number[] = [1, 5, 9, 13, 17, 21] // 6 well-separated shell-1 cells
  const level2H4: number[] = []
  const level3H4: number[] = []
  const used = new Set<number>([0, ...level1H4])

  for (const p1 of level1H4) {
    let added = 0
    for (const nb of ball.neighbors[p1]!) {
      if (ball.shells[nb] === 2 && !used.has(nb)) {
        used.add(nb)
        level2H4.push(nb)
        added++
        if (added === 5) break
      }
    }
  }
  for (const p2 of level2H4) {
    let added = 0
    for (const nb of ball.neighbors[p2]!) {
      if (ball.shells[nb] === 3 && !used.has(nb)) {
        used.add(nb)
        level3H4.push(nb)
        added++
        if (added === 5) break
      }
    }
  }

  // Embed the SAME tree hierarchically on S^3 with strictly disjoint parent cones:
  // Level-1 nodes at pi/2 = 1.571; alpha_1 = 0.45, alpha_2 = 0.16 => alpha_1 + alpha_2 = 0.61 < pi/4 = 0.785
  // and level-2 sibling sep = acos(cos^2 0.45) = 0.625 => half-sep = 0.312 > alpha_2 = 0.16 (zero cone crossover).
  const level1S3: Vec4[] = [
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
  ]
  const tangentBasisS3 = (p: Vec4): [Vec4, Vec4, Vec4] => {
    const cands: Vec4[] = [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ]
    const basis: Vec4[] = []
    for (const e of cands) {
      let v: Vec4 = [e[0], e[1], e[2], e[3]]
      const dp = dot4(v, p)
      v = [v[0] - dp * p[0], v[1] - dp * p[1], v[2] - dp * p[2], v[3] - dp * p[3]]
      for (const u of basis) {
        const du = dot4(v, u)
        v = [v[0] - du * u[0], v[1] - du * u[1], v[2] - du * u[2], v[3] - du * u[3]]
      }
      const n = Math.hypot(v[0], v[1], v[2], v[3])
      if (n > 1e-6) {
        basis.push([v[0] / n, v[1] / n, v[2] / n, v[3] / n])
        if (basis.length === 3) break
      }
    }
    return [basis[0]!, basis[1]!, basis[2]!]
  }
  const childDirs3D: readonly [number, number, number][] = [
    [1, 0, 0],
    [-0.5, 0.8660254037844386, 0],
    [-0.5, -0.8660254037844386, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  const placeChildrenS3 = (parents: readonly Vec4[], alpha: number): Vec4[] => {
    const out: Vec4[] = []
    const ca = Math.cos(alpha)
    const sa = Math.sin(alpha)
    for (const p of parents) {
      const [b0, b1, b2] = tangentBasisS3(p)
      for (const [c0, c1, c2] of childDirs3D) {
        const tx = c0 * b0[0] + c1 * b1[0] + c2 * b2[0]
        const ty = c0 * b0[1] + c1 * b1[1] + c2 * b2[1]
        const tz = c0 * b0[2] + c1 * b1[2] + c2 * b2[2]
        const tw = c0 * b0[3] + c1 * b1[3] + c2 * b2[3]
        out.push(
          normalize4([
            ca * p[0] + sa * tx,
            ca * p[1] + sa * ty,
            ca * p[2] + sa * tz,
            ca * p[3] + sa * tw,
          ]),
        )
      }
    }
    return out
  }

  const level2S3 = placeChildrenS3(level1S3, 0.45)
  const level3S3 = placeChildrenS3(level2S3, 0.16)

  const evalLevel = (
    depth: number,
    h4Ids: readonly number[],
    s3Pts: readonly Vec4[],
  ): HierarchyDepthRow => {
    const h4Pts = h4Ids.map(id => ball.centers[id]!)
    const n = h4Pts.length
    const h4MinSep = minHyperbolicSeparation(h4Pts)
    const s3MinSep = minSphericalSeparation(s3Pts)
    const rngH = makeWeyl({ start: 7000 + depth * 31 })
    const rngS = makeWeyl({ start: 8000 + depth * 31 })
    let hHits = 0
    let sHits = 0
    for (let i = 0; i < n; i++) {
      const cueH = perturbH4(h4Pts[i]!, noiseRadius, rngH)
      const recH = retrieveHyperbolic(cueH, h4Pts, beta, 15, 'cccp')
      if (recH.nearestIndex === i && recH.finalDistance < cleanTol) hHits++

      const cueS = perturbS3(s3Pts[i]!, noiseRadius, rngS)
      const recS = retrieveModernHopfieldS3(cueS, s3Pts, beta, 15)
      let best = 0
      let bestD = Infinity
      for (let k = 0; k < n; k++) {
        const d = sphericalDistance(recS, s3Pts[k]!)
        if (d < bestD) {
          bestD = d
          best = k
        }
      }
      if (best === i && bestD < cleanTol) sHits++
    }
    const hyperbolicAcc = hHits / n
    const euclideanS3Acc = sHits / n
    return {
      depth,
      nodeCount: n,
      hyperbolicAcc,
      euclideanS3Acc,
      gap: hyperbolicAcc - euclideanS3Acc,
      h4MinSep,
      s3MinSep,
    }
  }

  // Evaluate on the FULL multi-level tree up to depth L (6, 36, 186 nodes — not just leaves)
  const tree1H4 = level1H4
  const tree2H4 = [...level1H4, ...level2H4]
  const tree3H4 = [...level1H4, ...level2H4, ...level3H4]
  const tree1S3 = level1S3
  const tree2S3 = [...level1S3, ...level2S3]
  const tree3S3 = [...level1S3, ...level2S3, ...level3S3]

  const deepTreeByDepth: HierarchyDepthRow[] = [
    evalLevel(1, tree1H4, tree1S3),
    evalLevel(2, tree2H4, tree2S3),
    evalLevel(3, tree3H4, tree3S3),
  ]

  // Flat shallow control: M = 16 well-separated single-level memories
  const flatM = 16
  const flatH4 = ball.centers.slice(1, 1 + flatM)
  const flatS3 = optimalSphericalCodeS3(flatM, 80)
  const rngFH = makeWeyl({ start: 9101 })
  const rngFS = makeWeyl({ start: 9202 })
  let fhHits = 0
  let fsHits = 0
  for (let i = 0; i < flatM; i++) {
    const recH = retrieveHyperbolic(perturbH4(flatH4[i]!, noiseRadius, rngFH), flatH4, beta)
    if (recH.nearestIndex === i && recH.finalDistance < cleanTol) fhHits++

    const recS = retrieveModernHopfieldS3(perturbS3(flatS3[i]!, noiseRadius, rngFS), flatS3, beta)
    let best = 0
    let bestD = Infinity
    for (let k = 0; k < flatM; k++) {
      const d = sphericalDistance(recS, flatS3[k]!)
      if (d < bestD) {
        bestD = d
        best = k
      }
    }
    if (best === i && bestD < cleanTol) fsHits++
  }
  const flatShallowH4Acc = fhHits / flatM
  const flatShallowS3Acc = fsHits / flatM

  return {
    deepTreeByDepth,
    flatShallowH4Acc,
    flatShallowS3Acc,
    flatGap: flatShallowH4Acc - flatShallowS3Acc,
  }
}

export interface NoiseSweepRow {
  readonly noiseFrac: number
  readonly h4Acc: number
  readonly s3CodeAcc: number
  readonly h4MinMargin: number
}

/**
 * Synaptic / Geodesic Noise Robustness Sweep (arXiv 2503.00241):
 *   - Perturbs BOTH stored patterns (synaptic drift) and input cues across noise levels 0%, 5%, 10%, 20%, 30%.
 *   - Also tests binary Dense Hopfield (n = 3 vs n = 2) under 1-bit clipping and 30% synaptic deletion.
 */
export function runNoiseRobustnessSweep(input?: {
  readonly M?: number
  readonly beta?: number
}): {
  readonly sweep: readonly NoiseSweepRow[]
  readonly clippedDam3Acc: number
  readonly deletedDam3Acc: number
  readonly classicalN2Acc: number
} {
  const M = input?.M ?? 100
  const beta = input?.beta ?? 24.0
  const ball = buildCoxeter3434Ball(2)
  const cleanH4 = ball.centers.slice(1, 1 + M)
  const cleanS3 = optimalSphericalCodeS3(M, 80)
  const noiseLevels = [0, 0.05, 0.1, 0.2, 0.3]

  const sweep: NoiseSweepRow[] = []
  for (let li = 0; li < noiseLevels.length; li++) {
    const frac = noiseLevels[li]!
    const synR = frac * ADJACENT_CELL_DISTANCE * 0.45
    const cueR = 0.2 + frac * 0.7
    const synRngH = makeWeyl({ start: 11000 + li * 47 })
    const synRngS = makeWeyl({ start: 12000 + li * 47 })
    const noisyMemH4 = cleanH4.map(p => perturbH4(p, synR, synRngH))
    const noisyMemS3 = cleanS3.map(p => perturbS3(p, synR, synRngS))

    const h4MinMargin = minHyperbolicSeparation(noisyMemH4)

    const cueRngH = makeWeyl({ start: 13000 + li * 47 })
    const cueRngS = makeWeyl({ start: 14000 + li * 47 })
    let hHits = 0
    let sHits = 0
    for (let mu = 0; mu < M; mu++) {
      const recH = retrieveHyperbolic(perturbH4(cleanH4[mu]!, cueR, cueRngH), noisyMemH4, beta, 15, 'cccp')
      if (recH.nearestIndex === mu && recH.finalDistance < 0.12) hHits++

      const recS = retrieveModernHopfieldS3(perturbS3(cleanS3[mu]!, cueR, cueRngS), noisyMemS3, beta, 15)
      let best = 0
      let bestD = Infinity
      for (let k = 0; k < M; k++) {
        const d = sphericalDistance(recS, noisyMemS3[k]!)
        if (d < bestD) {
          bestD = d
          best = k
        }
      }
      if (best === mu && bestD < 0.12) sHits++
    }
    sweep.push({
      noiseFrac: frac,
      h4Acc: hHits / M,
      s3CodeAcc: sHits / M,
      h4MinMargin,
    })
  }

  // Direct arXiv 2503.00241 synaptic-channel test: true 3-spin tensor T_{ijk} = sum_mu xi_{mu,i} xi_{mu,j} xi_{mu,k}
  // on N = 28 bipolar neurons with K = 10 patterns (2.5x above classical n=2 limit 0.14*N = 3.9).
  const N = 28
  const K = 10
  const pRng = makeWeyl({ start: 15101 })
  const pats: Int8Array[] = Array.from({ length: K }, () =>
    Int8Array.from({ length: N }, () => (pRng.next() < 0.5 ? -1 : 1)),
  )

  // Precompute true 3-spin tensor T[i][j][k] (j < k, j!=i, k!=i), 1-bit clipped sign(T), and 30%-deleted T
  const delRng = makeWeyl({ start: 15202 })
  const pairCount = (N * (N - 1)) / 2
  const tClip = new Int8Array(N * pairCount)
  const tDel = new Int16Array(N * pairCount)
  for (let i = 0; i < N; i++) {
    let pIdx = 0
    for (let j = 0; j < N; j++) {
      for (let k = j + 1; k < N; k++) {
        if (j !== i && k !== i) {
          let sum = 0
          for (let mu = 0; mu < K; mu++) {
            const p = pats[mu]!
            sum += p[i]! * p[j]! * p[k]!
          }
          const off = i * pairCount + pIdx
          tClip[off] = sum > 0 ? 1 : sum < 0 ? -1 : 0
          tDel[off] = delRng.next() < 0.3 ? 0 : sum
        }
        pIdx++
      }
    }
  }

  // Classical n=2 Hebbian matrix J_{ij} = sum_mu xi_{mu,i} xi_{mu,j}
  const jMat = new Int16Array(N * N)
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      if (i === j) continue
      let sum = 0
      for (let mu = 0; mu < K; mu++) sum += pats[mu]![i]! * pats[mu]![j]!
      jMat[i * N + j] = sum
    }
  }

  const evalSpinNet = (mode: 'n3_clipped' | 'n3_deleted' | 'n2_clean'): number => {
    const cRng = makeWeyl({ start: 15303 })
    let hits = 0
    for (let mu = 0; mu < K; mu++) {
      const target = pats[mu]!
      const state = Int8Array.from(target)
      const flips = new Set<number>()
      while (flips.size < 4) flips.add(cRng.nextInt({ max: N }))
      for (const idx of flips) state[idx] = -state[idx]!

      for (let it = 0; it < 6; it++) {
        const next = new Int8Array(N)
        for (let i = 0; i < N; i++) {
          let field = 0
          if (mode === 'n2_clean') {
            const rowOff = i * N
            for (let j = 0; j < N; j++) field += jMat[rowOff + j]! * state[j]!
          } else {
            const arr = mode === 'n3_clipped' ? tClip : tDel
            const base = i * pairCount
            let pIdx = 0
            for (let j = 0; j < N; j++) {
              const sj = state[j]!
              for (let k = j + 1; k < N; k++) {
                const w = arr[base + pIdx]!
                if (w !== 0) field += w * sj * state[k]!
                pIdx++
              }
            }
          }
          next[i] = field > 0 ? 1 : field < 0 ? -1 : state[i]!
        }
        state.set(next)
      }
      let match = 0
      for (let i = 0; i < N; i++) if (state[i] === target[i]) match++
      if (match === N) hits++
    }
    return hits / K
  }

  return {
    sweep,
    clippedDam3Acc: evalSpinNet('n3_clipped'),
    deletedDam3Acc: evalSpinNet('n3_deleted'),
    classicalN2Acc: evalSpinNet('n2_clean'),
  }
}

// ============================================================================
// 4. KROTOV (2021) 3-LAYER HIERARCHICAL ASSOCIATIVE MEMORY (HAM) ON {3,4,3,4} SHELLS
// ============================================================================

export interface HamTower {
  readonly n0: number // 24 inner-shell primitives (6 slots x 4 units)
  readonly n1: number // 12 mid-shell motif compositions (6 slots x 2 orthogonal motifs)
  readonly n2: number // 6 boundary-shell assembling rules
  readonly w1: readonly Float64Array[] // n1 x n0 (bottom-up 0 -> 1; transpose W1^T is top-down 1 -> 0)
  readonly w2: readonly Float64Array[] // n2 x n1 (bottom-up 1 -> 2; transpose W2^T is top-down 2 -> 1)
  readonly beta0: number
  readonly beta1: number
  readonly beta2: number
  readonly assemblies: readonly (readonly number[])[]
  readonly motifPatterns: readonly (readonly number[])[]
}

export interface HamState {
  readonly g0: Float64Array
  readonly g1: Float64Array
  readonly g2: Float64Array
}

/** Build a 3-layer Krotov (2021) HAM mapped onto {3,4,3,4} shells with exact symmetric transposed weights W_down = W_up^T. */
export function buildHamTower3434(): HamTower {
  const n0 = 24
  const n1 = 12
  const n2 = 6
  const u0 = [0.5, 0.5, 0.5, 0.5]
  const u1 = [0.5, -0.5, 0.5, -0.5]

  const w1: Float64Array[] = Array.from({ length: n1 }, () => new Float64Array(n0))
  for (let slot = 0; slot < 6; slot++) {
    for (let k = 0; k < 4; k++) {
      w1[slot * 2]![slot * 4 + k] = 0.8 * u0[k]!
      w1[slot * 2 + 1]![slot * 4 + k] = 0.8 * u1[k]!
    }
  }

  // 6 global assemblies with pairwise Hamming distance >= 3 across the 6 slots
  const assemblies: readonly (readonly number[])[] = [
    [0, 0, 0, 0, 0, 0],
    [1, 1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1, 1],
    [1, 1, 0, 1, 1, 0],
    [1, 0, 1, 1, 0, 1],
    [0, 1, 1, 0, 1, 1],
  ]

  const w2: Float64Array[] = Array.from({ length: n2 }, () => new Float64Array(n1))
  for (let a = 0; a < n2; a++) {
    const code = assemblies[a]!
    for (let slot = 0; slot < 6; slot++) {
      const active = code[slot]!
      w2[a]![slot * 2 + active] = 2.4
      w2[a]![slot * 2 + (1 - active)] = -2.4
    }
  }

  return {
    n0,
    n1,
    n2,
    w1,
    w2,
    beta0: 4.5,
    beta1: 4.0,
    beta2: 3.5,
    assemblies,
    motifPatterns: [u0, u1],
  }
}

/** Exact global Lyapunov energy E_HAM(g^(0), g^(1), g^(2)) from Krotov (2021) Lagrangian formulation. */
export function hamGlobalEnergy(tower: HamTower, state: HamState): number {
  const tanhConjugate = (g: Float64Array, beta: number): number => {
    let s = 0
    for (let i = 0; i < g.length; i++) {
      const v = Math.max(-1 + 1e-15, Math.min(1 - 1e-15, g[i]!))
      const p = 0.5 * (1 + v)
      const q = 0.5 * (1 - v)
      s += p * Math.log(p) + q * Math.log(q)
    }
    return s / beta
  }
  const softmaxConjugate = (g: Float64Array, beta: number): number => {
    let s = 0
    for (let i = 0; i < g.length; i++) {
      const v = Math.max(1e-15, g[i]!)
      s += v * Math.log(v)
    }
    return s / beta
  }

  let e =
    tanhConjugate(state.g0, tower.beta0) +
    tanhConjugate(state.g1, tower.beta1) +
    softmaxConjugate(state.g2, tower.beta2)

  // -<g^(1), W_1 g^(0)>
  for (let j = 0; j < tower.n1; j++) {
    const row = tower.w1[j]!
    let dot = 0
    for (let i = 0; i < tower.n0; i++) dot += row[i]! * state.g0[i]!
    e -= state.g1[j]! * dot
  }
  // -<g^(2), W_2 g^(1)>
  for (let k = 0; k < tower.n2; k++) {
    const row = tower.w2[k]!
    let dot = 0
    for (let j = 0; j < tower.n1; j++) dot += row[j]! * state.g1[j]!
    e -= state.g2[k]! * dot
  }
  return e
}

/** Exact block-coordinate update of one HAM layer (guaranteed Delta E <= 0). */
export function hamUpdateLayer(
  tower: HamTower,
  state: HamState,
  layer: 0 | 1 | 2,
): HamState {
  if (layer === 0) {
    const g0 = new Float64Array(tower.n0)
    for (let i = 0; i < tower.n0; i++) {
      let x = 0
      for (let j = 0; j < tower.n1; j++) x += tower.w1[j]![i]! * state.g1[j]!
      g0[i] = Math.tanh(tower.beta0 * x)
    }
    return { g0, g1: state.g1, g2: state.g2 }
  }
  if (layer === 1) {
    const g1 = new Float64Array(tower.n1)
    for (let j = 0; j < tower.n1; j++) {
      const row1 = tower.w1[j]!
      let x = 0
      for (let i = 0; i < tower.n0; i++) x += row1[i]! * state.g0[i]!
      for (let k = 0; k < tower.n2; k++) x += tower.w2[k]![j]! * state.g2[k]!
      g1[j] = Math.tanh(tower.beta1 * x)
    }
    return { g0: state.g0, g1, g2: state.g2 }
  }
  const logits = new Float64Array(tower.n2)
  let mx = -Infinity
  for (let k = 0; k < tower.n2; k++) {
    const row2 = tower.w2[k]!
    let x = 0
    for (let j = 0; j < tower.n1; j++) x += row2[j]! * state.g1[j]!
    const u = tower.beta2 * x
    logits[k] = u
    if (u > mx) mx = u
  }
  const g2 = new Float64Array(tower.n2)
  let sum = 0
  for (let k = 0; k < tower.n2; k++) {
    const e = Math.exp(logits[k]! - mx)
    g2[k] = e
    sum += e
  }
  for (let k = 0; k < tower.n2; k++) g2[k] = g2[k]! / sum
  return { g0: state.g0, g1: state.g1, g2 }
}

/** Run bidirectional HAM relaxation vs feedforward-only baseline on corrupted lower-layer primitive cues. */
export function runHamDisambiguationBenchmark(tower: HamTower): {
  readonly totalTrials: number
  readonly hamSlotCorrected: number
  readonly feedforwardSlotCorrected: number
  readonly maxEnergyIncrease: number
  readonly totalUpdates: number
} {
  let hamSlotCorrected = 0
  let feedforwardSlotCorrected = 0
  let maxEnergyIncrease = -Infinity
  let totalUpdates = 0
  const totalTrials = tower.n2 * 6

  for (let a = 0; a < tower.n2; a++) {
    const code = tower.assemblies[a]!
    for (let badSlot = 0; badSlot < 6; badSlot++) {
      // Build noisy primitive cue where `badSlot` is flipped to the WRONG orthogonal motif
      const cue = new Float64Array(tower.n0)
      for (let slot = 0; slot < 6; slot++) {
        const motifIdx = slot === badSlot ? 1 - code[slot]! : code[slot]!
        const pat = tower.motifPatterns[motifIdx]!
        for (let k = 0; k < 4; k++) {
          cue[slot * 4 + k] = pat[k]! * 1.8 // scaled inside (-1, 1) after clamping below
        }
      }
      for (let i = 0; i < tower.n0; i++) {
        cue[i] = Math.max(-0.95, Math.min(0.95, cue[i]!))
      }

      // 1) Feedforward-only baseline (Layer 0 -> Layer 1 with g2 = 0)
      const ffState = hamUpdateLayer(
        tower,
        { g0: cue, g1: new Float64Array(tower.n1), g2: new Float64Array(tower.n2) },
        1,
      )
      const trueMotif = code[badSlot]!
      const ffTrueScore = ffState.g1[badSlot * 2 + trueMotif]!
      const ffWrongScore = ffState.g1[badSlot * 2 + (1 - trueMotif)]!
      if (ffTrueScore > ffWrongScore) feedforwardSlotCorrected++

      // 2) Bidirectional 3-layer HAM with strict global Lyapunov verification at every single step
      const uniform2 = new Float64Array(tower.n2).fill(1 / tower.n2)
      let st: HamState = { g0: cue, g1: new Float64Array(tower.n1), g2: uniform2 }
      let prevE = hamGlobalEnergy(tower, st)
      const schedule: readonly (0 | 1 | 2)[] = [1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0]
      for (const layer of schedule) {
        st = hamUpdateLayer(tower, st, layer)
        const nextE = hamGlobalEnergy(tower, st)
        const dE = nextE - prevE
        if (dE > maxEnergyIncrease) maxEnergyIncrease = dE
        prevE = nextE
        totalUpdates++
      }

      // Check both Layer-1 motif AND reconstructed Layer-0 primitive on the corrupted slot
      const hamTrueScore = st.g1[badSlot * 2 + trueMotif]!
      const hamWrongScore = st.g1[badSlot * 2 + (1 - trueMotif)]!
      let slotOverlapTrue = 0
      let slotOverlapWrong = 0
      const truePat = tower.motifPatterns[trueMotif]!
      const wrongPat = tower.motifPatterns[1 - trueMotif]!
      for (let k = 0; k < 4; k++) {
        slotOverlapTrue += st.g0[badSlot * 4 + k]! * truePat[k]!
        slotOverlapWrong += st.g0[badSlot * 4 + k]! * wrongPat[k]!
      }
      if (hamTrueScore > hamWrongScore && slotOverlapTrue > slotOverlapWrong + 0.5) {
        hamSlotCorrected++
      }
    }
  }

  return {
    totalTrials,
    hamSlotCorrected,
    feedforwardSlotCorrected,
    maxEnergyIncrease,
    totalUpdates,
  }
}

// ============================================================================
// 5. KANERVA SDM (ROW 57), TERNARY HDC/VSA (ROWS 58, 63, 69),
//    KOSKO BAM (ROWS 61, 70), ART1 (ROW 67), HYPERBOLIC SPREADING ACTIVATION (ROWS 65, 66)
// ============================================================================

export interface KanervaSdm {
  readonly dim: number
  readonly hardLocationCount: number
  readonly accessRadius: number
  readonly addrLo: Uint32Array
  readonly addrHi: Uint32Array
  readonly counters: Int16Array
}

function popcnt32(x: number): number {
  let v = x >>> 0
  v = v - ((v >>> 1) & 0x55555555)
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333)
  return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24
}

function packBipolar64(v: Int8Array): readonly [number, number] {
  let lo = 0
  let hi = 0
  for (let i = 0; i < 32; i++) {
    if (v[i]! > 0) lo |= 1 << i
    if (v[32 + i]! > 0) hi |= 1 << i
  }
  return [lo >>> 0, hi >>> 0]
}

/**
 * Build bit-packed 64-bit Kanerva SDM anchored on all 8,857 cells of {3,4,3,4} B_3
 * with deterministic Weyl hard-location addresses keyed by each cell's integer Lorentz coordinates.
 */
export function buildKanervaSdm3434(accessRadius = 22): KanervaSdm {
  const ball = buildCoxeter3434Ball(3) // 8,857 exact {3,4,3,4} hard locations
  const dim = 64
  const hCount = ball.cellCount
  const addrLo = new Uint32Array(hCount)
  const addrHi = new Uint32Array(hCount)
  const addrRng = makeWeyl({ start: 22001 })
  for (let h = 0; h < hCount; h++) {
    const c = ball.centers[h]!
    const maskA =
      (Math.imul(c[0] ^ c[1], 2654435761) ^ Math.imul(c[2], 2246822519)) >>> 0
    const maskB =
      (Math.imul(c[3] ^ c[4], 3266489917) ^ Math.imul(h + 1, 668265263)) >>> 0
    let lo = 0
    let hi = 0
    for (let i = 0; i < 32; i++) {
      if (addrRng.next() >= 0.5) lo |= 1 << i
      if (addrRng.next() >= 0.5) hi |= 1 << i
    }
    addrLo[h] = (lo ^ maskA) >>> 0
    addrHi[h] = (hi ^ maskB) >>> 0
  }
  return {
    dim,
    hardLocationCount: hCount,
    accessRadius,
    addrLo,
    addrHi,
    counters: new Int16Array(hCount * dim),
  }
}

export function hammingDistanceBipolar(a: Int8Array, b: Int8Array): number {
  let d = 0
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++
  return d
}

export function sdmWrite(sdm: KanervaSdm, address: Int8Array, data: Int8Array): number {
  const [pa, pb] = packBipolar64(address)
  const dim = sdm.dim
  let active = 0
  for (let h = 0; h < sdm.hardLocationCount; h++) {
    const dist =
      popcnt32(pa ^ sdm.addrLo[h]!) + popcnt32(pb ^ sdm.addrHi[h]!)
    if (dist <= sdm.accessRadius) {
      const base = h * dim
      for (let d = 0; d < dim; d++) {
        sdm.counters[base + d] = sdm.counters[base + d]! + data[d]!
      }
      active++
    }
  }
  return active
}

export function sdmRead(
  sdm: KanervaSdm,
  cue: Int8Array,
  iterations = 4,
): { readonly recalled: Int8Array; readonly lastActive: number } {
  const dim = sdm.dim
  let cur = Int8Array.from(cue)
  let lastActive = 0
  for (let it = 0; it < iterations; it++) {
    const [ca, cb] = packBipolar64(cur)
    const sum = new Int32Array(dim)
    let active = 0
    for (let h = 0; h < sdm.hardLocationCount; h++) {
      const dist =
        popcnt32(ca ^ sdm.addrLo[h]!) + popcnt32(cb ^ sdm.addrHi[h]!)
      if (dist <= sdm.accessRadius) {
        const base = h * dim
        for (let d = 0; d < dim; d++) {
          const v = sdm.counters[base + d]!
          sum[d] = sum[d]! + (v > 0 ? 1 : v < 0 ? -1 : 0) // ternary counter readout
        }
        active++
      }
    }
    lastActive = active
    const next = new Int8Array(dim)
    for (let d = 0; d < dim; d++) {
      next[d] = sum[d]! > 0 ? 1 : sum[d]! < 0 ? -1 : cur[d]!
    }
    cur = next
  }
  return { recalled: cur, lastActive }
}

// --- Ternary Hyperdimensional Computing / Vector Symbolic Architecture (HDC/VSA) ---

export const HDC_DIM = 24 * 32 // 768 = 32 blocks of 24 {3,4,3,4} facet slots

export function hdcMakeAtomic(id: number, dim = HDC_DIM): Int8Array {
  const rng = makeWeyl({ start: 30000 + id * 19 })
  return Int8Array.from({ length: dim }, () => (rng.next() < 0.5 ? -1 : 1))
}

export function hdcBind(a: Int8Array, b: Int8Array): Int8Array {
  const out = new Int8Array(a.length)
  for (let i = 0; i < a.length; i++) out[i] = (a[i]! * b[i]!) as -1 | 0 | 1
  return out
}

export function hdcBundle(vectors: readonly Int8Array[]): Int8Array {
  const dim = vectors[0]?.length ?? 0
  const out = new Int8Array(dim)
  for (let i = 0; i < dim; i++) {
    let s = 0
    for (const v of vectors) s += v[i]!
    out[i] = s > 0 ? 1 : s < 0 ? -1 : 0
  }
  return out
}

export function hdcCosine(a: Int8Array, b: Int8Array): number {
  let dot = 0
  let na = 0
  let nb = 0
  for (let i = 0; i < a.length; i++) {
    const ai = a[i]!
    const bi = b[i]!
    dot += ai * bi
    na += ai * ai
    nb += bi * bi
  }
  return na > 0 && nb > 0 ? dot / Math.sqrt(na * nb) : 0
}

/** Invertible W(F_4) block permutation + cyclic shift on 24-slot {3,4,3,4} hypervectors. */
export function hdcPermuteWF4(
  v: Int8Array,
  perm24: Uint8Array,
  blockShift = 1,
): Int8Array {
  const blocks = Math.floor(v.length / 24)
  const out = new Int8Array(v.length)
  const shift = ((blockShift % blocks) + blocks) % blocks
  for (let b = 0; b < blocks; b++) {
    const dstBlock = (b + shift) % blocks
    const srcOff = b * 24
    const dstOff = dstBlock * 24
    for (let f = 0; f < 24; f++) {
      out[dstOff + perm24[f]!] = v[srcOff + f]!
    }
  }
  return out
}

export function hdcUnpermuteWF4(
  v: Int8Array,
  perm24: Uint8Array,
  blockShift = 1,
): Int8Array {
  const blocks = Math.floor(v.length / 24)
  const out = new Int8Array(v.length)
  const shift = ((blockShift % blocks) + blocks) % blocks
  for (let b = 0; b < blocks; b++) {
    const dstBlock = (b + shift) % blocks
    const srcOff = b * 24
    const dstOff = dstBlock * 24
    for (let f = 0; f < 24; f++) {
      out[srcOff + f] = v[dstOff + perm24[f]!]!
    }
  }
  return out
}

// --- Kosko Bidirectional Associative Memory (BAM, rows 61 & 70) ---

export interface BamNetwork {
  readonly nx: number
  readonly ny: number
  readonly w: readonly Int32Array[] // nx x ny
}

export function buildBam(
  pairs: readonly (readonly [Int8Array, Int8Array])[],
): BamNetwork {
  const nx = pairs[0]![0].length
  const ny = pairs[0]![1].length
  const w: Int32Array[] = Array.from({ length: nx }, () => new Int32Array(ny))
  for (const [x, y] of pairs) {
    for (let i = 0; i < nx; i++) {
      const xi = x[i]!
      const row = w[i]!
      for (let j = 0; j < ny; j++) row[j] = row[j]! + xi * y[j]!
    }
  }
  return { nx, ny, w }
}

export function bamEnergy(bam: BamNetwork, x: Int8Array, y: Int8Array): number {
  let e = 0
  for (let i = 0; i < bam.nx; i++) {
    const row = bam.w[i]!
    const xi = x[i]!
    let s = 0
    for (let j = 0; j < bam.ny; j++) s += row[j]! * y[j]!
    e -= xi * s
  }
  return e
}

export function bamRecall(
  bam: BamNetwork,
  initX: Int8Array,
  initY: Int8Array,
  maxSteps = 12,
): {
  readonly x: Int8Array
  readonly y: Int8Array
  readonly energies: readonly number[]
  readonly monotonic: boolean
} {
  let x = Int8Array.from(initX)
  let y = Int8Array.from(initY)
  const energies: number[] = [bamEnergy(bam, x, y)]
  let monotonic = true

  for (let t = 0; t < maxSteps; t++) {
    const nextY = new Int8Array(bam.ny)
    for (let j = 0; j < bam.ny; j++) {
      let h = 0
      for (let i = 0; i < bam.nx; i++) h += bam.w[i]![j]! * x[i]!
      nextY[j] = h > 0 ? 1 : h < 0 ? -1 : y[j]!
    }
    const eMid = bamEnergy(bam, x, nextY)
    if (eMid > energies[energies.length - 1]!) monotonic = false
    energies.push(eMid)

    const nextX = new Int8Array(bam.nx)
    for (let i = 0; i < bam.nx; i++) {
      const row = bam.w[i]!
      let h = 0
      for (let j = 0; j < bam.ny; j++) h += row[j]! * nextY[j]!
      nextX[i] = h > 0 ? 1 : h < 0 ? -1 : x[i]!
    }
    const eEnd = bamEnergy(bam, nextX, nextY)
    if (eEnd > eMid) monotonic = false
    energies.push(eEnd)

    const sameX = hammingDistanceBipolar(x, nextX) === 0
    const sameY = hammingDistanceBipolar(y, nextY) === 0
    x = nextX
    y = nextY
    if (sameX && sameY) break
  }
  return { x, y, energies, monotonic }
}

// --- Carpenter-Grossberg ART1 Adaptive Resonance Theory (row 67) ---

export class Art1Network {
  readonly dim: number
  readonly vigilance: number
  readonly choiceAlpha: number
  readonly lParam: number
  readonly templates: Uint8Array[] = []
  readonly bottomUp: Float64Array[] = []

  constructor(dim: number, vigilance: number, lParam = 2.0, choiceAlpha = 0.01) {
    this.dim = dim
    this.vigilance = vigilance
    this.lParam = lParam
    this.choiceAlpha = choiceAlpha
  }

  private l1Norm(v: Uint8Array): number {
    let s = 0
    for (let i = 0; i < v.length; i++) s += v[i]!
    return s
  }

  private bitAnd(a: Uint8Array, b: Uint8Array): Uint8Array {
    const out = new Uint8Array(this.dim)
    for (let i = 0; i < this.dim; i++) out[i] = a[i]! & b[i]!
    return out
  }

  private recomputeBottomUp(cat: number): void {
    const t = this.templates[cat]!
    const denom = this.lParam - 1 + this.l1Norm(t)
    const bu = this.bottomUp[cat]!
    for (let i = 0; i < this.dim; i++) bu[i] = (this.lParam * t[i]!) / denom
  }

  /** Present binary pattern I; optionally learn (mutate category template on resonance). Returns winning category index. */
  present(pattern: Uint8Array, learn = true): number {
    const pNorm = this.l1Norm(pattern)
    if (pNorm === 0) return -1
    const k = this.templates.length
    const scores: { cat: number; score: number }[] = []
    for (let j = 0; j < k; j++) {
      const bu = this.bottomUp[j]!
      let dot = 0
      for (let i = 0; i < this.dim; i++) dot += bu[i]! * pattern[i]!
      scores.push({ cat: j, score: dot })
    }
    scores.sort((a, b) => b.score - a.score || a.cat - b.cat)

    for (const cand of scores) {
      const inter = this.bitAnd(pattern, this.templates[cand.cat]!)
      const matchRatio = this.l1Norm(inter) / pNorm
      if (matchRatio >= this.vigilance - 1e-12) {
        if (learn) {
          this.templates[cand.cat] = inter
          this.recomputeBottomUp(cand.cat)
        }
        return cand.cat
      }
    }

    if (!learn) return -1
    const fresh = Uint8Array.from(pattern)
    const idx = this.templates.length
    this.templates.push(fresh)
    this.bottomUp.push(new Float64Array(this.dim))
    this.recomputeBottomUp(idx)
    return idx
  }
}

// --- Hyperbolic Spreading-Activation Semantic Network (rows 65, 66) ---

export interface SemanticSpreadingResult {
  readonly hyperbolicNodesB3: number
  readonly flatD4NodesB3: number
  readonly capacityRatioR3: number
  readonly lcaCorrect: number
  readonly lcaTotal: number
  readonly maxHopsToLca: number
}

/**
 * Embed a 3-level semantic concept tree on {3,4,3,4} shells (r = 0..3) and test Collins-Loftus
 * damped spreading-activation inference for Lowest Common Ancestor (LCA) retrieval vs flat D_4.
 */
export function runHyperbolicSpreadingActivation(): SemanticSpreadingResult {
  const hBall = buildCoxeter3434Ball(3)
  const fBall = buildFlatD4Ball(3)

  // Extract a clean directed tree rooted at 0 using exact BFS parent links in {3,4,3,4}
  const level1 = [1, 5, 9, 13, 17, 21]
  const treeChildren = new Map<number, number[]>()
  const treeParent = new Map<number, number>()
  const treeNodes: number[] = [0]
  treeChildren.set(0, [])
  const inTree = new Set<number>([0])

  for (const c1 of level1) {
    treeNodes.push(c1)
    inTree.add(c1)
    treeChildren.get(0)!.push(c1)
    treeParent.set(c1, 0)
    treeChildren.set(c1, [])
  }
  const level2: number[] = []
  for (const p1 of level1) {
    let added = 0
    for (const nb of hBall.neighbors[p1]!) {
      if (hBall.shells[nb] === 2 && !inTree.has(nb)) {
        inTree.add(nb)
        treeNodes.push(nb)
        level2.push(nb)
        treeChildren.get(p1)!.push(nb)
        treeParent.set(nb, p1)
        treeChildren.set(nb, [])
        added++
        if (added === 4) break
      }
    }
  }
  const level3: number[] = []
  for (const p2 of level2) {
    let added = 0
    for (const nb of hBall.neighbors[p2]!) {
      if (hBall.shells[nb] === 3 && !inTree.has(nb)) {
        inTree.add(nb)
        treeNodes.push(nb)
        level3.push(nb)
        treeChildren.get(p2)!.push(nb)
        treeParent.set(nb, p2)
        treeChildren.set(nb, [])
        added++
        if (added === 4) break
      }
    }
  }

  // Reindex tree nodes 0..T-1 and build undirected tree adjacency
  const idToIdx = new Map<number, number>()
  treeNodes.forEach((id, i) => idToIdx.set(id, i))
  const T = treeNodes.length
  const adj: number[][] = Array.from({ length: T }, () => [])
  for (const [child, par] of treeParent.entries()) {
    const ci = idToIdx.get(child)!
    const pi = idToIdx.get(par)!
    adj[ci]!.push(pi)
    adj[pi]!.push(ci)
  }

  const spreadWave = (sourceIdx: number, steps: number): Float64Array => {
    let act = new Float64Array(T)
    act[sourceIdx] = 1.0
    const decay = 0.65
    for (let s = 0; s < steps; s++) {
      const nxt = new Float64Array(T)
      for (let u = 0; u < T; u++) {
        nxt[u] = act[u]! * 0.45
        for (const v of adj[u]!) {
          nxt[u] = nxt[u]! + (decay * act[v]!) / Math.max(1, adj[v]!.length)
        }
      }
      act = nxt
    }
    return act
  }

  // Query sibling leaf pairs (true LCA = level-2 parent) and cousin leaf pairs (true LCA = level-1 grandparent)
  let lcaCorrect = 0
  let lcaTotal = 0
  let maxHopsToLca = 0

  for (const p2 of level2) {
    const kids = treeChildren.get(p2)!
    if (kids.length >= 2) {
      const u = idToIdx.get(kids[0]!)!
      const v = idToIdx.get(kids[1]!)!
      const trueLca = idToIdx.get(p2)!
      const wu = spreadWave(u, 2)
      const wv = spreadWave(v, 2)
      let best = -1
      let bestProd = -1
      for (let i = 0; i < T; i++) {
        if (i === u || i === v) continue
        const prod = wu[i]! * wv[i]!
        if (prod > bestProd) {
          bestProd = prod
          best = i
        }
      }
      if (best === trueLca) lcaCorrect++
      lcaTotal++
      if (1 > maxHopsToLca) maxHopsToLca = 1
    }
  }
  for (const p1 of level1) {
    const mid = treeChildren.get(p1)!
    if (mid.length >= 2) {
      const kA = treeChildren.get(mid[0]!)![0]!
      const kB = treeChildren.get(mid[1]!)![0]!
      const u = idToIdx.get(kA)!
      const v = idToIdx.get(kB)!
      const trueLca = idToIdx.get(p1)!
      const wu = spreadWave(u, 3)
      const wv = spreadWave(v, 3)
      let best = -1
      let bestProd = -1
      for (let i = 0; i < T; i++) {
        if (i === u || i === v) continue
        const prod = wu[i]! * wv[i]!
        if (prod > bestProd) {
          bestProd = prod
          best = i
        }
      }
      if (best === trueLca) lcaCorrect++
      lcaTotal++
      if (2 > maxHopsToLca) maxHopsToLca = 2
    }
  }

  return {
    hyperbolicNodesB3: hBall.cellCount,
    flatD4NodesB3: fBall.cellCount,
    capacityRatioR3: hBall.cellCount / fBall.cellCount,
    lcaCorrect,
    lcaTotal,
    maxHopsToLca,
  }
}

// ============================================================================
// 6. HONEST BASE-RULE NEGATIVE CONTROL: REVERSIBLE CONSERVATIVE BIJECTION (NO CONTRACTION)
// ============================================================================

export interface ReversibleNegativeControlResult {
  readonly stateSpaceSize: number
  readonly uniqueOutputs: number
  readonly attractingBasins: number
  readonly exactInverseVerified: boolean
  readonly chargeConserved: boolean
  readonly minDisplacementFromCue: number
  readonly dissipativeCleanupAcc: number
  readonly reversibleCleanupAcc: number
}

/**
 * Exact reversible conservative interacting pair-streaming bijection on a finite ring/24-slot box:
 *   - Local charge-conserving collision on {-1, 0, +1}^2:
 *       * q = 0 sector forms a strict 3-cycle: (+1,-1) -> (0,0) -> (-1,+1) -> (+1,-1)
 *       * q = +/-1 sectors swap: (+1,0) <-> (0,+1), (-1,0) <-> (0,-1)
 *       * q = +/-2 sectors fixed: (+1,+1), (-1,-1)
 *   - Exhaustively proves 0 attracting basins on all 3^6 = 729 ternary states (in-degree === 1 everywhere).
 *   - On N = 24 sites, combines this order-3 interacting collision with asymmetric (+1 / -2) pair streaming
 *     and genuine ternary corrupted cues (containing 0s) to avoid any period-2 involution no-op, proving
 *     nontrivial evolution away from the cue (hamming(rState, cue) > 0), exact reversal U^{-20} U^{20} = I,
 *     exact Q conservation, and 0% cleanup vs ~100% on emergent dissipative dense Hopfield.
 */
export function runReversibleNegativeControl(): ReversibleNegativeControlResult {
  const collidePair = (a: number, b: number): readonly [number, number] => {
    const q = a + b
    if (q === 0) {
      if (a === 1) return [0, 0]
      if (a === 0) return [-1, 1]
      return [1, -1]
    }
    if (q === 1 || q === -1) return [b, a]
    return [a, b]
  }
  const invCollidePair = (a: number, b: number): readonly [number, number] => {
    const q = a + b
    if (q === 0) {
      if (a === 0) return [1, -1]
      if (a === -1) return [0, 0]
      return [-1, 1]
    }
    if (q === 1 || q === -1) return [b, a]
    return [a, b]
  }

  // Part A: Exhaustive finite-state bijection proof on all 3^6 = 729 ternary 6-site states
  const stepSmall = (s: readonly number[]): number[] => {
    const [a0, b0] = collidePair(s[0]!, s[1]!)
    const [a1, b1] = collidePair(s[2]!, s[3]!)
    const [a2, b2] = collidePair(s[4]!, s[5]!)
    // Stream a right (+1), b left (-1)
    return [a2, b1, a0, b2, a1, b0]
  }

  const stateSpaceSize = 729
  const seen = new Set<string>()
  const inDegree = new Map<string, number>()
  for (let code = 0; code < stateSpaceSize; code++) {
    let rem = code
    const st: number[] = []
    for (let i = 0; i < 6; i++) {
      st.push((rem % 3) - 1)
      rem = Math.floor(rem / 3)
    }
    const nxt = stepSmall(st)
    const key = nxt.join(',')
    seen.add(key)
    inDegree.set(key, (inDegree.get(key) ?? 0) + 1)
  }
  let attractingBasins = 0
  for (const deg of inDegree.values()) {
    if (deg > 1) attractingBasins++
  }

  // Part B: Same-cue empirical comparison on N = 24 sites (one 24-cell) with asymmetric +1 / -2 streaming
  const stepRev24 = (s: Int8Array): Int8Array => {
    const half = 12
    const a = new Int8Array(half)
    const b = new Int8Array(half)
    for (let k = 0; k < half; k++) {
      const [ak, bk] = collidePair(s[2 * k]!, s[2 * k + 1]!)
      a[k] = ak
      b[k] = bk
    }
    const out = new Int8Array(24)
    for (let k = 0; k < half; k++) {
      out[2 * k] = a[(k + half - 1) % half]!
      out[2 * k + 1] = b[(k + 2) % half]!
    }
    return out
  }
  const invStepRev24 = (s: Int8Array): Int8Array => {
    const half = 12
    const a = new Int8Array(half)
    const b = new Int8Array(half)
    for (let k = 0; k < half; k++) {
      a[k] = s[2 * ((k + 1) % half)]!
      b[k] = s[2 * ((k + half - 2) % half) + 1]!
    }
    const out = new Int8Array(24)
    for (let k = 0; k < half; k++) {
      const [ak, bk] = invCollidePair(a[k]!, b[k]!)
      out[2 * k] = ak
      out[2 * k + 1] = bk
    }
    return out
  }

  // 4 well-separated 24-site bipolar prototypes
  const rngP = makeWeyl({ start: 41001 })
  const protos: Int8Array[] = Array.from({ length: 4 }, () =>
    Int8Array.from({ length: 24 }, () => (rngP.next() < 0.5 ? -1 : 1)),
  )
  // Dense p=4 dissipative energy descent vs reversible U_rev on ternary 21%-corrupted cues (3 flips + 2 erasures to 0)
  const rngC = makeWeyl({ start: 42002 })
  let dissHits = 0
  let revHits = 0
  let exactInverseVerified = true
  let chargeConserved = true
  let minDisplacementFromCue = Infinity
  const trials = 16

  for (let t = 0; t < trials; t++) {
    const target = protos[t % protos.length]!
    const cue = Int8Array.from(target)
    // Deterministic 5 distinct corrupted sites (~21%): 3 sign flips + 2 ternary erasures to 0
    const picked: number[] = []
    const pickedSet = new Set<number>()
    while (picked.length < 5) {
      const idx = rngC.nextInt({ max: 24 })
      if (!pickedSet.has(idx)) {
        pickedSet.add(idx)
        picked.push(idx)
      }
    }
    for (let k = 0; k < 3; k++) {
      const idx = picked[k]!
      cue[idx] = -cue[idx]!
    }
    for (let k = 3; k < 5; k++) {
      cue[picked[k]!] = 0
    }

    // Dissipative dense Hopfield (p = 4) cleanup
    let dState = Int8Array.from(cue)
    for (let step = 0; step < 8; step++) {
      const nxt = new Int8Array(24)
      for (let i = 0; i < 24; i++) {
        let field = 0
        for (const p of protos) {
          let ov = 0
          for (let j = 0; j < 24; j++) if (j !== i) ov += p[j]! * dState[j]!
          field += p[i]! * ov * ov * ov
        }
        nxt[i] = field > 0 ? 1 : field < 0 ? -1 : dState[i]!
      }
      dState = nxt
    }
    if (hammingDistanceBipolar(dState, target) === 0) dissHits++

    // Reversible conservative bijection U_rev for T = 20 steps
    const q0 = cue.reduce((acc, v) => acc + v, 0)
    let rState = Int8Array.from(cue)
    for (let step = 0; step < 20; step++) {
      rState = stepRev24(rState)
      if (rState.reduce((acc, v) => acc + v, 0) !== q0) chargeConserved = false
    }
    const disp = hammingDistanceBipolar(rState, cue)
    if (disp < minDisplacementFromCue) minDisplacementFromCue = disp
    if (hammingDistanceBipolar(rState, target) === 0) revHits++

    // Verify exact inversion U_rev^{-20}(U_rev^{20}(cue)) === cue
    let invState = Int8Array.from(rState)
    for (let step = 0; step < 20; step++) invState = invStepRev24(invState)
    if (hammingDistanceBipolar(invState, cue) !== 0) exactInverseVerified = false
  }

  return {
    stateSpaceSize,
    uniqueOutputs: seen.size,
    attractingBasins,
    exactInverseVerified,
    chargeConserved,
    minDisplacementFromCue: minDisplacementFromCue === Infinity ? 0 : minDisplacementFromCue,
    dissipativeCleanupAcc: dissHits / trials,
    reversibleCleanupAcc: revHits / trials,
  }
}
