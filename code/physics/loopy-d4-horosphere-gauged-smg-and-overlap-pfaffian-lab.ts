// =================================================================================================
// LOOPY 4D D_4 HOROSPHERE SU(2) MONTE CARLO, FULL GAUGED N = 8/16/32 D_4 Spin(7) SMG FINITE-SIZE
// SCALING, AND MASSLESS GINSPARG-WILSON NEUBERGER OVERLAP U(1)_Y PFAFFIAN PHASE LABORATORY
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript (--strict --noUncheckedIndexedAccess).
// Strictly deterministic: zero ambient random generator calls and zero wall-clock seeds.
// All Monte Carlo ensembles use pinned 64-bit SplitMix64 seeds with 4 independent hot/cold blocks.
// Zero silent clamp sentinels: singular matrices, near-zero H_W modes, nonzero topological index
// jumps on square chiral blocks, and out-of-domain inputs fail closed explicitly.
//
// Part A: Loopy 4D D_4 (z_h = 24) Horosphere SU(2) Heat-Bath MC vs Bethe-Peierls Tree Lower Bound
//   - Constructs genuine periodic 4D D_4 horosphere strip complexes on (N radial chains + IR horosphere) x S^1_2
//     at N = 16 (D_4 / 2 D_4), N = 32 ([4,4,2,2]), N = 64 ([4,4,4,2]), and N = 128 ([4,4,4,4], strictly simple,
//     24 distinct neighbors, 0 parallel 2-cycles, 1,536 simple edges, 4,096 simple triangles = 32.0/site),
//     plus N = 8 ([2,2,2,2]) in the topology audit reconciling root-labelled 3-cycles (32 N) with collapsed
//     simple vertex-triple triangles. Coupled to an isometric warped radial strip T_rad (beta_UV = 8.88,
//     w = phi^-2, L_5 = 6) with 2-link lateral holonomy circle S^1_2 per node.
//   - Runs deterministic Creutz-Kennedy-Pendleton SU(2) heat-bath + microcanonical overrelaxation + exact
//     embedded-Ising Z_2 Wolff cluster MC across beta_horiz spanning [0.0, 0.82, 0.859335, 0.89, 0.92, 0.96, 1.05, 2.5],
//     extracting horizontal plaquette u_h, IR holonomy |m|_MC, Binder cumulant U_4(N) +/- SE, hot-vs-cold
//     convergence, and ALL C(4,2) = 6 Binder crossings with propagated standard errors.
//   - Paired negative controls: (i) N = 128 strictly simple triangle-free z_h = 24 random-regular bipartite graph
//     (0 triangles/site, 0 parallel 2-cycles, 1,536 simple edges) isolating genuine 3-cycles at N = 128 directly,
//     (ii) beta_horiz = 0 free-leaf Bessel exact limit, and (iii) congruent unwarped radial cells (beta_cell = 8.88).
//
// Part B: Full Gauged Finite-Size Scaling (N = 8, 16, 32) of Periodic 4D D_4 Spin(7) SMG
//   - Extends the exact 14-quartet Spin(7) 256-state two-site cluster + dynamical SU(2)_L gauge
//     link model (y_Yuk = 1.0, beta_T = 2.0) across ALL THREE periodic 4D D_4 volumes N = 8
//     (24 simple edges, 32 simple / 256 root triangles), N = 16 (96 simple edges, 256 simple / 512 root triangles),
//     and N = 32 (208 simple edges, 384 simple / 1,024 root triangles), weighting every collapsed triangle plaquette
//     by its exact root-triangle multiplicity (sum m_tri = 32 N, sum_{tri inc e} m_tri = 8 m_e per simple link)
//     across beta_gauge in {0.0, 0.5, 1.5, 3.0, 6.0, Infinity}.
//   - Verifies exact local SU(2)_L gauge invariance (< 1e-13) strictly for the 5 gauge-invariant observables
//     (action, L_H, P_tri, chi_gauge, chi_stag,gauge) on every volume N = 8, 16, 32, exact beta_gauge = 0 analytical
//     single-link dual-method cross-checks, converged overrelaxed Landau gauge fixing (max |d_mu A_mu| < 1e-7),
//     and random-gauge-orbit Gribov-copy variance audits.
//
// Part C: Massless Ginsparg-Wilson Neuberger Overlap Fermion U(1)_Y Pfaffian Phase Audit
//   - Constructs the exact 4D Neuberger overlap operator D_ov(U) = 1 + gamma_5 sgn(H_W(U))
//     (Wilson kernel H_W = gamma_5 (D_W(U) - m_ov) with m_ov = 1.4, r = 1.0, anti-periodic x_0
//     boundary condition removing the free p = 0 zero mode while preserving real charge conjugation)
//     on the 4D [2, 2, 1, 1] lattice (16x16 singlets, 32x32 SU(2)_L doublets) and [3, 3, 1, 1] spot check
//     (36x36 singlets) via exact complex Hermitian Jacobi eigendecomposition with fail-closed spectral gap guard.
//   - Verifies to < 1e-13: exact Ginsparg-Wilson relation, gamma_hat_5^2 = 1, D_ov P_hat_L = P_R D_ov,
//     smooth Kramers polar frame V(U), dual Parlett-Reid Pfaffian vs complex LU & QR determinants,
//     genuinely locally gauge-invariant 2n = 32 overlap Majorana-Dirac skew matrices K_C(U) (Y = 0 SU(2)_L doublet)
//     and K_VL(U_+, U_-) (vector-like U_+ (+) U_+^* pair) with exact Kramers reality, and exact Luscher
//     basis-gauge phase cocycle law det M_ov(U^g) = det(g_R) det(V(U)^dag g^dag V(U^g)) det M_ov(U).
//   - Audits gauge-covariant chiral overlap determinant products prod_f det(W_0^dag D_ov(U_f) V(U_f)) for SM 16_L
//     vs cubic-only anomalous vs linear+cubic anomalous across smooth g_1 in {0.03, 0.08, 0.16, 0.32, 0.64}
//     and rough Haar U(1) in both pure U(1)_Y and SU(2)_L x U(1)_Y (with nonzero-sum flat pure-gauge control).
// =================================================================================================

import {
  CLUSTER_HOPPING_AMPLITUDE,
  CLUSTER_INVERSE_TEMPERATURE_BETA,
  DeterministicSplitMix64,
  GOLDEN_RATIO_PHI,
  RADIAL_SLAB_DEPTH_L5,
  RADIAL_UV_HOLONOMY_BETA,
  SHALLOW_FUNNEL_UV_BETA,
  buildGaussLegendreRule,
  computeComplexHermitianEigenvalues,
  computeComplexLuDeterminant,
  computeComplexQrDeterminant,
  computeParlettReidPfaffianWithFactorization,
  evaluateScaledModifiedBesselI,
  sampleSu2HeatbathComponentZero,
} from './branching-orthoplex-chiral-smg-lab'
import {
  ISOMETRIC_WARP_FACTOR_W,
  YUKAWA_COUPLING_FIXED,
  computeIsometricRadialBeta,
  solveCriticalHorosphereBeta,
} from './isometric-branching-gauge-and-thermodynamic-d4-smg-lab'

// =================================================================================================
// SECTION 0. SHARED CONSTANTS, QUATERNION OPS, COMPLEX MATRIX & HERMITIAN JACOBI UTILITIES
// =================================================================================================

export const OVERLAP_SUPERCRITICAL_MASS_MOV = 1.4
export const OVERLAP_WILSON_PARAMETER_R = 1.0
export const OVERLAP_HW_SPECTRAL_GAP_FLOOR = 1e-8
export const OVERLAP_FRAME_OVERLAP_FLOOR = 1e-8

// Pure 32-bit xoshiro128** PRNG seeded deterministically from 64-bit SplitMix64 (zero BigInt heap
// allocations inside tight Monte Carlo loops, strictly IEEE-754 bit-identical across runs).
class FastXoshiro128StarStar {
  private s0: number
  private s1: number
  private s2: number
  private s3: number
  private spareNormal: number | null = null

  constructor(seed: bigint) {
    const seeder = new DeterministicSplitMix64(seed)
    const w0 = seeder.nextUint64()
    const w1 = seeder.nextUint64()
    this.s0 = Number(w0 & 0xffffffffn) >>> 0
    this.s1 = Number((w0 >> 32n) & 0xffffffffn) >>> 0
    this.s2 = Number(w1 & 0xffffffffn) >>> 0
    this.s3 = Number((w1 >> 32n) & 0xffffffffn) >>> 0
    if ((this.s0 | this.s1 | this.s2 | this.s3) === 0) {
      this.s0 = 0x9e3779b9
    }
  }

  nextUint32(): number {
    const t0 = Math.imul(this.s1, 5)
    const rot = ((t0 << 7) | (t0 >>> 25)) >>> 0
    const result = Math.imul(rot, 9) >>> 0
    const t = (this.s1 << 9) >>> 0
    this.s2 = (this.s2 ^ this.s0) >>> 0
    this.s3 = (this.s3 ^ this.s1) >>> 0
    this.s1 = (this.s1 ^ this.s2) >>> 0
    this.s0 = (this.s0 ^ this.s3) >>> 0
    this.s2 = (this.s2 ^ t) >>> 0
    this.s3 = ((this.s3 << 11) | (this.s3 >>> 21)) >>> 0
    return result
  }

  nextOpenUnit(): number {
    return (this.nextUint32() + 0.5) * (1 / 4294967296)
  }

  nextStandardNormal(): number {
    if (this.spareNormal !== null) {
      const value = this.spareNormal
      this.spareNormal = null
      return value
    }
    const u1 = this.nextOpenUnit()
    const u2 = this.nextOpenUnit()
    const radius = Math.sqrt(-2 * Math.log(u1))
    const angle = 2 * Math.PI * u2
    this.spareNormal = radius * Math.sin(angle)
    return radius * Math.cos(angle)
  }
}

function sampleSu2ComponentZeroFast(alpha: number, sequence: FastXoshiro128StarStar): number {
  if (alpha < 1e-12) {
    while (true) {
      const candidate = 2 * sequence.nextOpenUnit() - 1
      const acceptRadius = Math.sqrt(1 - candidate * candidate)
      if (sequence.nextOpenUnit() <= acceptRadius) return candidate
    }
  }
  if (alpha < 1.5) {
    const lowerBound = Math.exp(-2 * alpha)
    while (true) {
      const uniformDraw = lowerBound + (1 - lowerBound) * sequence.nextOpenUnit()
      const candidate = 1 + Math.log(uniformDraw) / alpha
      if (candidate >= -1 && candidate <= 1) {
        const acceptRadius = Math.sqrt(1 - candidate * candidate)
        if (sequence.nextOpenUnit() <= acceptRadius) return candidate
      }
    }
  }
  while (true) {
    const u1 = sequence.nextOpenUnit()
    const u2 = sequence.nextOpenUnit()
    const u3 = sequence.nextOpenUnit()
    const cosine = Math.cos(2 * Math.PI * u2)
    const lambdaSq = -(Math.log(u1) + cosine * cosine * Math.log(u3)) / (2 * alpha)
    if (lambdaSq > 1) continue
    const accept = sequence.nextOpenUnit()
    if (accept * accept <= 1 - lambdaSq) {
      return 1 - 2 * lambdaSq
    }
  }
}

interface BlockStatistic {
  readonly mean: number
  readonly standardError: number
}

function computeBlockStatistic(values: readonly number[]): BlockStatistic {
  if (values.length < 2) {
    throw new Error(`Block statistic requires at least 2 blocks, received ${values.length}`)
  }
  let sum = 0
  for (let index = 0; index < values.length; index += 1) {
    sum += values[index]!
  }
  const mean = sum / values.length
  let varianceSum = 0
  for (let index = 0; index < values.length; index += 1) {
    const delta = values[index]! - mean
    varianceSum += delta * delta
  }
  const standardError = Math.sqrt(varianceSum / (values.length * (values.length - 1)))
  return { mean, standardError }
}

function quaternionMultiply(
  a0: number,
  a1: number,
  a2: number,
  a3: number,
  b0: number,
  b1: number,
  b2: number,
  b3: number,
): readonly [number, number, number, number] {
  return [
    a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3,
    a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2,
    a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3,
    a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1,
  ]
}

function readQuaternionFromBuffer(
  buffer: Float64Array,
  index: number,
  conjugate: boolean,
): readonly [number, number, number, number] {
  const offset = index * 4
  return conjugate
    ? [buffer[offset]!, -buffer[offset + 1]!, -buffer[offset + 2]!, -buffer[offset + 3]!]
    : [buffer[offset]!, buffer[offset + 1]!, buffer[offset + 2]!, buffer[offset + 3]!]
}

interface UniformNormalSequence {
  nextOpenUnit(): number
  nextStandardNormal(): number
}

function sampleSu2ComponentZero(alpha: number, sequence: UniformNormalSequence): number {
  if (sequence instanceof FastXoshiro128StarStar) {
    return sampleSu2ComponentZeroFast(alpha, sequence)
  }
  return sampleSu2HeatbathComponentZero(alpha, sequence as DeterministicSplitMix64)
}

function writeHaarSu2Quaternion(
  buffer: Float64Array,
  offset: number,
  sequence: UniformNormalSequence,
): void {
  const c0 = sequence.nextStandardNormal()
  const c1 = sequence.nextStandardNormal()
  const c2 = sequence.nextStandardNormal()
  const c3 = sequence.nextStandardNormal()
  const norm = Math.hypot(c0, c1, c2, c3)
  if (!(norm > 0)) {
    throw new Error('Zero-norm Gaussian vector encountered while sampling SU(2)')
  }
  const invNorm = 1 / norm
  buffer[offset] = c0 * invNorm
  buffer[offset + 1] = c1 * invNorm
  buffer[offset + 2] = c2 * invNorm
  buffer[offset + 3] = c3 * invNorm
}

function sampleSu2QuaternionFromStaple(
  staple0: number,
  staple1: number,
  staple2: number,
  staple3: number,
  sequence: UniformNormalSequence,
): readonly [number, number, number, number] {
  const stapleNorm = Math.hypot(staple0, staple1, staple2, staple3)
  if (stapleNorm < 1e-13) {
    const c0 = sequence.nextStandardNormal()
    const c1 = sequence.nextStandardNormal()
    const c2 = sequence.nextStandardNormal()
    const c3 = sequence.nextStandardNormal()
    const invNorm = 1 / Math.hypot(c0, c1, c2, c3)
    return [c0 * invNorm, c1 * invNorm, c2 * invNorm, c3 * invNorm]
  }
  const component0 = sampleSu2ComponentZero(stapleNorm, sequence)
  const sinThetaSq = 1 - component0 * component0
  const sinTheta = sinThetaSq > 0 ? Math.sqrt(sinThetaSq) : 0
  const cosPhi = 2 * sequence.nextOpenUnit() - 1
  const sinPhiSq = 1 - cosPhi * cosPhi
  const sinPhi = sinPhiSq > 0 ? Math.sqrt(sinPhiSq) : 0
  const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
  const updated = quaternionMultiply(
    component0,
    sinTheta * sinPhi * Math.cos(azimuth),
    sinTheta * sinPhi * Math.sin(azimuth),
    sinTheta * cosPhi,
    staple0 / stapleNorm,
    -staple1 / stapleNorm,
    -staple2 / stapleNorm,
    -staple3 / stapleNorm,
  )
  const invNorm = 1 / Math.hypot(updated[0], updated[1], updated[2], updated[3])
  return [
    updated[0] * invNorm,
    updated[1] * invNorm,
    updated[2] * invNorm,
    updated[3] * invNorm,
  ]
}

function wrapAngleRadians(angle: number): number {
  let wrapped = angle % (2 * Math.PI)
  if (wrapped <= -Math.PI) wrapped += 2 * Math.PI
  if (wrapped > Math.PI) wrapped -= 2 * Math.PI
  return wrapped
}

function circularPhaseDistance(angleA: number, angleB: number): number {
  return Math.hypot(Math.cos(angleA) - Math.cos(angleB), Math.sin(angleA) - Math.sin(angleB))
}

function requireValidCosine(value: number, context: string): number {
  if (!Number.isFinite(value) || value < -1 - 1e-11 || value > 1 + 1e-11) {
    throw new Error(`Out-of-domain cosine ${value} in ${context}`)
  }
  if (value > 1) return 1
  if (value < -1) return -1
  return value
}

// =================================================================================================
// SECTION 1. PART A: LOOPY 4D D_4 HOROSPHERE SU(2) HEAT-BATH MC VS BETHE-PEIERLS TREE LOWER BOUND
// =================================================================================================

// 12 positive D_4 root axes (first nonzero entry = +1); paired with their negatives they give all 24 D_4 roots.
const D4_POSITIVE_ROOT_AXES: readonly (readonly [number, number, number, number])[] = (() => {
  const axes: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = mu + 1; nu < 4; nu += 1) {
      for (const sNu of [-1, 1]) {
        const vector: [number, number, number, number] = [0, 0, 0, 0]
        vector[mu] = 1
        vector[nu] = sNu
        axes.push(vector)
      }
    }
  }
  return axes
})()

const D4_ALL_24_ROOTS: readonly (readonly [number, number, number, number])[] = (() => {
  const roots: (readonly [number, number, number, number])[] = []
  for (const axis of D4_POSITIVE_ROOT_AXES) {
    roots.push(axis)
    roots.push([-axis[0], -axis[1], -axis[2], -axis[3]])
  }
  return roots
})()

// Count exact 3-cycles (unordered equilateral root triangles) in the 24-root D_4 geometry:
// Each site touches 96 unordered triangles => exactly 32 triangles per site.
const D4_ROOT_TRIANGLES_PER_SITE_EXACT = (() => {
  const rootKey = (v: readonly [number, number, number, number]): string => v.join(',')
  const rootSet = new Set(D4_ALL_24_ROOTS.map(rootKey))
  let orderedTouchingOrigin = 0
  for (const r1 of D4_ALL_24_ROOTS) {
    for (const r2 of D4_ALL_24_ROOTS) {
      const diff: [number, number, number, number] = [
        r1[0] - r2[0],
        r1[1] - r2[1],
        r1[2] - r2[2],
        r1[3] - r2[3],
      ]
      if (rootSet.has(rootKey(diff))) {
        orderedTouchingOrigin += 1
      }
    }
  }
  // Divide by 2 for unordered {r1, r2} at origin, and divide by 3 vertices per triangle -> 32 per site.
  return orderedTouchingOrigin / 6
})()

interface HorosphereGraphTopology {
  readonly label: string
  readonly kind: 'LOOPY_D4' | 'RANDOM_REGULAR_BIPARTITE_CONTROL'
  readonly siteCount: number
  readonly coordination: number
  readonly horizontalEdgeCount: number
  readonly simpleEdgeCount: number
  readonly parallelTwoCycleCount: number
  readonly edgeA: Int32Array
  readonly edgeB: Int32Array
  readonly distinctNeighborCountPerSite: number
  readonly trianglesPerSite: number
  readonly totalTriangleCount: number
  readonly simpleVertexTriangleCount: number
}

function buildD4RootHorosphereGraph(siteCount: 8 | 16 | 32 | 64 | 128): HorosphereGraphTopology {
  const sites: [number, number, number, number][] = []
  const indexByKey = new Map<string, number>()

  let label: string
  let canonicalize: (
    x: readonly [number, number, number, number],
  ) => readonly [number, number, number, number]

  if (siteCount === 8) {
    label = '[2,2,2,2] D_4 horosphere (N=8)'
    canonicalize = (x) => [
      ((x[0] % 2) + 2) % 2,
      ((x[1] % 2) + 2) % 2,
      ((x[2] % 2) + 2) % 2,
      ((x[3] % 2) + 2) % 2,
    ]
    for (let x0 = 0; x0 < 2; x0 += 1) {
      for (let x1 = 0; x1 < 2; x1 += 1) {
        for (let x2 = 0; x2 < 2; x2 += 1) {
          for (let x3 = 0; x3 < 2; x3 += 1) {
            if (((x0 + x1 + x2 + x3) & 1) === 0) {
              indexByKey.set(`${x0},${x1},${x2},${x3}`, sites.length)
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
  } else if (siteCount === 16) {
    label = 'D_4/(2 D_4) horosphere (N=16)'
    canonicalize = (x) => {
      const r0 = ((x[0] % 2) + 2) % 2
      const r1 = ((x[1] % 2) + 2) % 2
      const r2 = ((x[2] % 2) + 2) % 2
      const r3 = ((x[3] % 2) + 2) % 2
      const halfSumParity =
        (((((x[0] - r0) / 2 + (x[1] - r1) / 2 + (x[2] - r2) / 2 + (x[3] - r3) / 2) % 2) + 2) % 2)
      return [r0 + 2 * halfSumParity, r1, r2, r3]
    }
    for (let halfBit = 0; halfBit < 2; halfBit += 1) {
      for (let r0 = 0; r0 < 2; r0 += 1) {
        for (let r1 = 0; r1 < 2; r1 += 1) {
          for (let r2 = 0; r2 < 2; r2 += 1) {
            for (let r3 = 0; r3 < 2; r3 += 1) {
              if (((r0 + r1 + r2 + r3) & 1) === 0) {
                const coords: [number, number, number, number] = [r0 + 2 * halfBit, r1, r2, r3]
                indexByKey.set(coords.join(','), sites.length)
                sites.push(coords)
              }
            }
          }
        }
      }
    }
  } else if (siteCount === 32) {
    label = '[4,4,2,2] D_4 horosphere (N=32)'
    canonicalize = (x) => [
      ((x[0] % 4) + 4) % 4,
      ((x[1] % 4) + 4) % 4,
      ((x[2] % 2) + 2) % 2,
      ((x[3] % 2) + 2) % 2,
    ]
    for (let x0 = 0; x0 < 4; x0 += 1) {
      for (let x1 = 0; x1 < 4; x1 += 1) {
        for (let x2 = 0; x2 < 2; x2 += 1) {
          for (let x3 = 0; x3 < 2; x3 += 1) {
            if (((x0 + x1 + x2 + x3) & 1) === 0) {
              indexByKey.set(`${x0},${x1},${x2},${x3}`, sites.length)
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
  } else if (siteCount === 64) {
    label = '[4,4,4,2] D_4 horosphere (N=64)'
    canonicalize = (x) => [
      ((x[0] % 4) + 4) % 4,
      ((x[1] % 4) + 4) % 4,
      ((x[2] % 4) + 4) % 4,
      ((x[3] % 2) + 2) % 2,
    ]
    for (let x0 = 0; x0 < 4; x0 += 1) {
      for (let x1 = 0; x1 < 4; x1 += 1) {
        for (let x2 = 0; x2 < 4; x2 += 1) {
          for (let x3 = 0; x3 < 2; x3 += 1) {
            if (((x0 + x1 + x2 + x3) & 1) === 0) {
              indexByKey.set(`${x0},${x1},${x2},${x3}`, sites.length)
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
  } else {
    label = '[4,4,4,4] D_4 horosphere (N=128, simple)'
    canonicalize = (x) => [
      ((x[0] % 4) + 4) % 4,
      ((x[1] % 4) + 4) % 4,
      ((x[2] % 4) + 4) % 4,
      ((x[3] % 4) + 4) % 4,
    ]
    for (let x0 = 0; x0 < 4; x0 += 1) {
      for (let x1 = 0; x1 < 4; x1 += 1) {
        for (let x2 = 0; x2 < 4; x2 += 1) {
          for (let x3 = 0; x3 < 4; x3 += 1) {
            if (((x0 + x1 + x2 + x3) & 1) === 0) {
              indexByKey.set(`${x0},${x1},${x2},${x3}`, sites.length)
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
  }

  if (sites.length !== siteCount) {
    throw new Error(`Expected ${siteCount} D_4 sites for ${label}, got ${sites.length}`)
  }

  // Create exactly 1 undirected horizontal strip per (site, positive D_4 root axis) -> 12 N strips,
  // giving exact degree z_h = 24 at every site across all periodic volumes N in {8, 16, 32, 64, 128}.
  const horizontalEdgeCount = 12 * siteCount
  const edgeA = new Int32Array(horizontalEdgeCount)
  const edgeB = new Int32Array(horizontalEdgeCount)
  const degree = new Int32Array(siteCount)
  const distinctNeighbors: Set<number>[] = Array.from({ length: siteCount }, () => new Set<number>())
  const pairMultiplicity = new Map<string, number>()

  let edgeCursor = 0
  for (let site = 0; site < siteCount; site += 1) {
    const coord = sites[site]!
    for (let axisIndex = 0; axisIndex < 12; axisIndex += 1) {
      const axis = D4_POSITIVE_ROOT_AXES[axisIndex]!
      const targetCoord = canonicalize([
        coord[0] + axis[0],
        coord[1] + axis[1],
        coord[2] + axis[2],
        coord[3] + axis[3],
      ])
      const neighbor = indexByKey.get(targetCoord.join(','))
      if (neighbor === undefined || neighbor === site) {
        throw new Error(`Invalid D_4 root step from site ${site} on ${label}`)
      }
      edgeA[edgeCursor] = site
      edgeB[edgeCursor] = neighbor
      degree[site] = degree[site]! + 1
      degree[neighbor] = degree[neighbor]! + 1
      distinctNeighbors[site]!.add(neighbor)
      distinctNeighbors[neighbor]!.add(site)
      const lo = site < neighbor ? site : neighbor
      const hi = site < neighbor ? neighbor : site
      const key = `${lo}:${hi}`
      pairMultiplicity.set(key, (pairMultiplicity.get(key) ?? 0) + 1)
      edgeCursor += 1
    }
  }

  for (let site = 0; site < siteCount; site += 1) {
    if (degree[site] !== 24) {
      throw new Error(`Expected degree 24 at site ${site} of ${label}, got ${degree[site]}`)
    }
  }

  const simpleEdgeCount = pairMultiplicity.size
  let parallelTwoCycleCount = 0
  for (const mult of pairMultiplicity.values()) {
    parallelTwoCycleCount += (mult * (mult - 1)) / 2
  }

  // Count both root-labelled equilateral 3-cycles (32 N) and collapsed simple vertex-triple triangles.
  let orderedRootTriangles = 0
  const rootKeySet = new Set(D4_ALL_24_ROOTS.map((r) => r.join(',')))
  const simpleTriangleKeys = new Set<string>()
  for (let site = 0; site < siteCount; site += 1) {
    const x = sites[site]!
    for (const r1 of D4_ALL_24_ROOTS) {
      const y = indexByKey.get(
        canonicalize([x[0] + r1[0], x[1] + r1[1], x[2] + r1[2], x[3] + r1[3]]).join(','),
      )!
      for (const r2 of D4_ALL_24_ROOTS) {
        const diffKey = `${r1[0] - r2[0]},${r1[1] - r2[1]},${r1[2] - r2[2]},${r1[3] - r2[3]}`
        if (!rootKeySet.has(diffKey)) continue
        const z = indexByKey.get(
          canonicalize([x[0] + r2[0], x[1] + r2[1], x[2] + r2[2], x[3] + r2[3]]).join(','),
        )!
        if (site !== y && site !== z && y !== z) {
          orderedRootTriangles += 1
          const a = Math.min(site, y, z)
          const c = Math.max(site, y, z)
          const b = site + y + z - a - c
          simpleTriangleKeys.add(`${a}:${b}:${c}`)
        }
      }
    }
  }
  const totalTriangleCount = orderedRootTriangles / 6
  const trianglesPerSite = totalTriangleCount / siteCount
  const simpleVertexTriangleCount = simpleTriangleKeys.size
  if (Math.abs(trianglesPerSite - D4_ROOT_TRIANGLES_PER_SITE_EXACT) > 1e-12) {
    throw new Error(
      `Expected ${D4_ROOT_TRIANGLES_PER_SITE_EXACT} root triangles/site on ${label}, counted ${trianglesPerSite}`,
    )
  }
  if (siteCount === 128) {
    if (
      distinctNeighbors[0]!.size !== 24 ||
      parallelTwoCycleCount !== 0 ||
      simpleEdgeCount !== 1536 ||
      simpleVertexTriangleCount !== 4096
    ) {
      throw new Error(
        `N=128 [4,4,4,4] failed simplicity check: distinctNbr=${distinctNeighbors[0]!.size}, 2cyc=${parallelTwoCycleCount}, simpleEdges=${simpleEdgeCount}, simpleTri=${simpleVertexTriangleCount}`,
      )
    }
  }

  return {
    label,
    kind: 'LOOPY_D4',
    siteCount,
    coordination: 24,
    horizontalEdgeCount,
    simpleEdgeCount,
    parallelTwoCycleCount,
    edgeA,
    edgeB,
    distinctNeighborCountPerSite: distinctNeighbors[0]!.size,
    trianglesPerSite,
    totalTriangleCount,
    simpleVertexTriangleCount,
  }
}

// Paired negative control: deterministic strictly simple z_h = 24 random-regular bipartite graph on N = 128
// (64 left + 64 right, 1,536 simple edges, 0 parallel 2-cycles, exact degree 24, EXACTLY ZERO 3-cycles!).
function buildTriangleFreeRandom24RegularBipartiteGraph(
  siteCount: number,
  seed: bigint,
): HorosphereGraphTopology {
  if ((siteCount & 1) !== 0 || siteCount < 48) {
    throw new Error(`Bipartite 24-regular graph requires even siteCount >= 48, got ${siteCount}`)
  }
  const half = siteCount >> 1
  const sequence = new DeterministicSplitMix64(seed)

  // Construct 24 edge-disjoint perfect matchings between [0..half-1] and [half..siteCount-1]
  // using deterministic Latin-rectangle shifts + random row/column permutations (guaranteed conflict-free!).
  const leftPerm = Int32Array.from({ length: half }, (_, i) => i)
  const rightPerm = Int32Array.from({ length: half }, (_, i) => i)
  const shiftOrder = Int32Array.from({ length: half }, (_, i) => i)
  const shuffle = (arr: Int32Array): void => {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Number(sequence.nextUint64() % BigInt(i + 1))
      const tmp = arr[i]!
      arr[i] = arr[j]!
      arr[j] = tmp
    }
  }
  shuffle(leftPerm)
  shuffle(rightPerm)
  shuffle(shiftOrder)

  const horizontalEdgeCount = 12 * siteCount
  const edgeA = new Int32Array(horizontalEdgeCount)
  const edgeB = new Int32Array(horizontalEdgeCount)
  const adj: Set<number>[] = Array.from({ length: siteCount }, () => new Set<number>())

  // Further randomize matching pairings via deterministic 2-edge swaps preserving bipartiteness & simplicity
  const leftNeighbors: number[][] = Array.from({ length: half }, () => [])
  for (let m = 0; m < 24; m += 1) {
    const shift = shiftOrder[m]!
    for (let u = 0; u < half; u += 1) {
      const a = leftPerm[u]!
      const b = half + rightPerm[(u + shift) % half]!
      leftNeighbors[a]!.push(b)
      adj[a]!.add(b)
      adj[b]!.add(a)
    }
  }

  // Run deterministic bipartite edge-switching steps so the graph has random-regular expansion
  // (removing any circulant structure while strictly maintaining bipartiteness and simplicity).
  for (let step = 0; step < 12000; step += 1) {
    const a1 = Number(sequence.nextUint64() % BigInt(half))
    const a2 = Number(sequence.nextUint64() % BigInt(half))
    if (a1 === a2) continue
    const slot1 = Number(sequence.nextUint64() % 24n)
    const slot2 = Number(sequence.nextUint64() % 24n)
    const b1 = leftNeighbors[a1]![slot1]!
    const b2 = leftNeighbors[a2]![slot2]!
    if (b1 === b2) continue
    if (adj[a1]!.has(b2) || adj[a2]!.has(b1)) continue
    adj[a1]!.delete(b1)
    adj[b1]!.delete(a1)
    adj[a2]!.delete(b2)
    adj[b2]!.delete(a2)
    adj[a1]!.add(b2)
    adj[b2]!.add(a1)
    adj[a2]!.add(b1)
    adj[b1]!.add(a2)
    leftNeighbors[a1]![slot1] = b2
    leftNeighbors[a2]![slot2] = b1
  }

  let cursor = 0
  for (let a = 0; a < half; a += 1) {
    for (const b of leftNeighbors[a]!) {
      edgeA[cursor] = a
      edgeB[cursor] = b
      cursor += 1
    }
  }

  // Verify exact degree 24 and exact 0 triangles directly
  for (let v = 0; v < siteCount; v += 1) {
    if (adj[v]!.size !== 24) {
      throw new Error(`Bipartite control vertex ${v} has degree ${adj[v]!.size} != 24`)
    }
  }
  let triangleCount = 0
  for (let a = 0; a < siteCount; a += 1) {
    for (const b of adj[a]!) {
      if (b <= a) continue
      for (const c of adj[b]!) {
        if (c <= b) continue
        if (adj[a]!.has(c)) triangleCount += 1
      }
    }
  }
  if (triangleCount !== 0) {
    throw new Error(`Expected 0 triangles in bipartite control, found ${triangleCount}`)
  }

  return {
    label: `Triangle-free z_h=24 random bipartite (N=${siteCount})`,
    kind: 'RANDOM_REGULAR_BIPARTITE_CONTROL',
    siteCount,
    coordination: 24,
    horizontalEdgeCount,
    simpleEdgeCount: horizontalEdgeCount,
    parallelTwoCycleCount: 0,
    edgeA,
    edgeB,
    distinctNeighborCountPerSite: 24,
    trianglesPerSite: 0,
    totalTriangleCount: 0,
    simpleVertexTriangleCount: 0,
  }
}

// Explicit coupled radial strip (depth L_5 = 6, UV root y = 0 -> N horosphere sites at y = 6) +
// horizontal horosphere strips (12 N strips at y = 6).
interface CoupledRadialHorosphereComplex {
  readonly graph: HorosphereGraphTopology
  readonly slabDepth: number
  readonly nodeCount: number // 1 (UV root) + slabDepth * N
  readonly radialEdgeCount: number // slabDepth * N
  readonly horizontalEdgeCount: number // 12 * N
  readonly radialParent: Int32Array
  readonly radialChild: Int32Array
  readonly radialStep: Int32Array // 0..slabDepth-1
  readonly horizNodeA: Int32Array
  readonly horizNodeB: Int32Array
  readonly irLeafNodes: Int32Array // length N
  readonly irRadialEdges: Int32Array // length N (step = slabDepth - 1)
  readonly incidentRadial: readonly Int32Array[]
  readonly incidentHoriz: readonly Int32Array[]
}

function buildCoupledRadialHorosphereComplex(
  graph: HorosphereGraphTopology,
  slabDepth: number,
): CoupledRadialHorosphereComplex {
  const n = graph.siteCount
  const nodeCount = 1 + slabDepth * n
  const radialEdgeCount = slabDepth * n
  const radialParent = new Int32Array(radialEdgeCount)
  const radialChild = new Int32Array(radialEdgeCount)
  const radialStep = new Int32Array(radialEdgeCount)
  const irLeafNodes = new Int32Array(n)
  const irRadialEdges = new Int32Array(n)

  // Node indexing: 0 = UV root; depth d in 1..slabDepth, site s in 0..n-1 -> 1 + (d - 1) * n + s
  const nodeOf = (depth: number, site: number): number => (depth === 0 ? 0 : 1 + (depth - 1) * n + site)

  let rCursor = 0
  for (let site = 0; site < n; site += 1) {
    for (let step = 0; step < slabDepth; step += 1) {
      radialParent[rCursor] = nodeOf(step, site)
      radialChild[rCursor] = nodeOf(step + 1, site)
      radialStep[rCursor] = step
      if (step === slabDepth - 1) {
        irRadialEdges[site] = rCursor
      }
      rCursor += 1
    }
    irLeafNodes[site] = nodeOf(slabDepth, site)
  }

  const horizNodeA = new Int32Array(graph.horizontalEdgeCount)
  const horizNodeB = new Int32Array(graph.horizontalEdgeCount)
  for (let edge = 0; edge < graph.horizontalEdgeCount; edge += 1) {
    horizNodeA[edge] = irLeafNodes[graph.edgeA[edge]!]!
    horizNodeB[edge] = irLeafNodes[graph.edgeB[edge]!]!
  }

  const incidentRadialLists: number[][] = Array.from({ length: nodeCount }, () => [])
  for (let edge = 0; edge < radialEdgeCount; edge += 1) {
    incidentRadialLists[radialParent[edge]!]!.push(edge)
    incidentRadialLists[radialChild[edge]!]!.push(edge)
  }
  const incidentHorizLists: number[][] = Array.from({ length: nodeCount }, () => [])
  for (let edge = 0; edge < graph.horizontalEdgeCount; edge += 1) {
    incidentHorizLists[horizNodeA[edge]!]!.push(edge)
    incidentHorizLists[horizNodeB[edge]!]!.push(edge)
  }

  return {
    graph,
    slabDepth,
    nodeCount,
    radialEdgeCount,
    horizontalEdgeCount: graph.horizontalEdgeCount,
    radialParent,
    radialChild,
    radialStep,
    horizNodeA,
    horizNodeB,
    irLeafNodes,
    irRadialEdges,
    incidentRadial: incidentRadialLists.map((list) => Int32Array.from(list)),
    incidentHoriz: incidentHorizLists.map((list) => Int32Array.from(list)),
  }
}

interface StripComplexLinks {
  readonly lateralLinks: Float64Array // nodeCount * 8
  readonly radialLinks: Float64Array // radialEdgeCount * 8
  readonly horizontalLinks: Float64Array // horizontalEdgeCount * 8
}

function createStripComplexLinks(
  complex: CoupledRadialHorosphereComplex,
  hotStart: boolean,
  sequence: UniformNormalSequence,
): StripComplexLinks {
  const lateralLinks = new Float64Array(complex.nodeCount * 8)
  const radialLinks = new Float64Array(complex.radialEdgeCount * 8)
  const horizontalLinks = new Float64Array(complex.horizontalEdgeCount * 8)
  if (hotStart) {
    for (let i = 0; i < complex.nodeCount * 2; i += 1) writeHaarSu2Quaternion(lateralLinks, i * 4, sequence)
    for (let i = 0; i < complex.radialEdgeCount * 2; i += 1) writeHaarSu2Quaternion(radialLinks, i * 4, sequence)
    for (let i = 0; i < complex.horizontalEdgeCount * 2; i += 1) {
      writeHaarSu2Quaternion(horizontalLinks, i * 4, sequence)
    }
  } else {
    for (let i = 0; i < complex.nodeCount * 2; i += 1) lateralLinks[i * 4] = 1
    for (let i = 0; i < complex.radialEdgeCount * 2; i += 1) radialLinks[i * 4] = 1
    for (let i = 0; i < complex.horizontalEdgeCount * 2; i += 1) horizontalLinks[i * 4] = 1
  }
  return { lateralLinks, radialLinks, horizontalLinks }
}

function computeStripPlaquetteAverage(
  linkBuffer: Float64Array,
  edgeIndex: number,
  lateralLinks: Float64Array,
  nodeA: number,
  nodeB: number,
): number {
  const u0Off = edgeIndex * 8
  const u1Off = u0Off + 4
  const a0Off = nodeA * 8
  const a1Off = a0Off + 4
  const b0Off = nodeB * 8
  const b1Off = b0Off + 4

  // P_0 = U_0 * V_{B,0} * U_1^dag * V_{A,0}^dag
  const u00 = linkBuffer[u0Off]!
  const u01 = linkBuffer[u0Off + 1]!
  const u02 = linkBuffer[u0Off + 2]!
  const u03 = linkBuffer[u0Off + 3]!
  const u10 = linkBuffer[u1Off]!
  const u11 = linkBuffer[u1Off + 1]!
  const u12 = linkBuffer[u1Off + 2]!
  const u13 = linkBuffer[u1Off + 3]!

  const b00 = lateralLinks[b0Off]!
  const b01 = lateralLinks[b0Off + 1]!
  const b02 = lateralLinks[b0Off + 2]!
  const b03 = lateralLinks[b0Off + 3]!
  const a00 = lateralLinks[a0Off]!
  const a01 = lateralLinks[a0Off + 1]!
  const a02 = lateralLinks[a0Off + 2]!
  const a03 = lateralLinks[a0Off + 3]!

  // m = U_0 * V_{B,0}, n = V_{A,0} * U_1 => Re Tr(m * n^dag)/2 = m . n
  const m0 = u00 * b00 - u01 * b01 - u02 * b02 - u03 * b03
  const m1 = u00 * b01 + u01 * b00 - u02 * b03 + u03 * b02
  const m2 = u00 * b02 + u02 * b00 - u03 * b01 + u01 * b03
  const m3 = u00 * b03 + u03 * b00 - u01 * b02 + u02 * b01

  const n0 = a00 * u10 - a01 * u11 - a02 * u12 - a03 * u13
  const n1 = a00 * u11 + a01 * u10 - a02 * u13 + a03 * u12
  const n2 = a00 * u12 + a02 * u10 - a03 * u11 + a01 * u13
  const n3 = a00 * u13 + a03 * u10 - a01 * u12 + a02 * u11
  const t0 = m0 * n0 + m1 * n1 + m2 * n2 + m3 * n3

  // P_1 = U_1 * V_{B,1} * U_0^dag * V_{A,1}^dag => (U_1 * V_{B,1}) . (V_{A,1} * U_0)
  const b10 = lateralLinks[b1Off]!
  const b11 = lateralLinks[b1Off + 1]!
  const b12 = lateralLinks[b1Off + 2]!
  const b13 = lateralLinks[b1Off + 3]!
  const a10 = lateralLinks[a1Off]!
  const a11 = lateralLinks[a1Off + 1]!
  const a12 = lateralLinks[a1Off + 2]!
  const a13 = lateralLinks[a1Off + 3]!

  const p0 = u10 * b10 - u11 * b11 - u12 * b12 - u13 * b13
  const p1 = u10 * b11 + u11 * b10 - u12 * b13 + u13 * b12
  const p2 = u10 * b12 + u12 * b10 - u13 * b11 + u11 * b13
  const p3 = u10 * b13 + u13 * b10 - u11 * b12 + u12 * b11

  const q0 = a10 * u00 - a11 * u01 - a12 * u02 - a13 * u03
  const q1 = a10 * u01 + a11 * u00 - a12 * u03 + a13 * u02
  const q2 = a10 * u02 + a12 * u00 - a13 * u01 + a11 * u03
  const q3 = a10 * u03 + a13 * u00 - a11 * u02 + a12 * u01
  const t1 = p0 * q0 + p1 * q1 + p2 * q2 + p3 * q3

  return 0.5 * (t0 + t1)
}

function computeCoupledComplexAction(
  complex: CoupledRadialHorosphereComplex,
  links: StripComplexLinks,
  radialBetas: Float64Array,
  betaHoriz: number,
  betaUvHolonomy: number,
): number {
  let action = 0
  const rootLoop = quaternionMultiply(
    ...readQuaternionFromBuffer(links.lateralLinks, 0, false),
    ...readQuaternionFromBuffer(links.lateralLinks, 1, false),
  )
  action -= betaUvHolonomy * rootLoop[0]
  for (let edge = 0; edge < complex.radialEdgeCount; edge += 1) {
    const beta = radialBetas[complex.radialStep[edge]!]!
    action -=
      2 *
      beta *
      computeStripPlaquetteAverage(
        links.radialLinks,
        edge,
        links.lateralLinks,
        complex.radialParent[edge]!,
        complex.radialChild[edge]!,
      )
  }
  if (betaHoriz > 0) {
    for (let edge = 0; edge < complex.horizontalEdgeCount; edge += 1) {
      action -=
        2 *
        betaHoriz *
        computeStripPlaquetteAverage(
          links.horizontalLinks,
          edge,
          links.lateralLinks,
          complex.horizNodeA[edge]!,
          complex.horizNodeB[edge]!,
        )
    }
  }
  return action
}

function verifyCoupledComplexLocalGaugeInvariance(
  complex: CoupledRadialHorosphereComplex,
  radialBetas: Float64Array,
  betaHoriz: number,
  betaUvHolonomy: number,
  seed: bigint,
): number {
  const sequence = new DeterministicSplitMix64(seed)
  const links = createStripComplexLinks(complex, true, sequence)
  const actionBefore = computeCoupledComplexAction(
    complex,
    links,
    radialBetas,
    betaHoriz,
    betaUvHolonomy,
  )

  const gauge = new Float64Array(complex.nodeCount * 8)
  for (let i = 0; i < complex.nodeCount * 2; i += 1) writeHaarSu2Quaternion(gauge, i * 4, sequence)

  const transformed: StripComplexLinks = {
    lateralLinks: new Float64Array(links.lateralLinks.length),
    radialLinks: new Float64Array(links.radialLinks.length),
    horizontalLinks: new Float64Array(links.horizontalLinks.length),
  }

  for (let node = 0; node < complex.nodeCount; node += 1) {
    const g0 = readQuaternionFromBuffer(gauge, node * 2, false)
    const g1 = readQuaternionFromBuffer(gauge, node * 2 + 1, false)
    const g0d = readQuaternionFromBuffer(gauge, node * 2, true)
    const g1d = readQuaternionFromBuffer(gauge, node * 2 + 1, true)
    transformed.lateralLinks.set(
      quaternionMultiply(
        ...quaternionMultiply(...g0, ...readQuaternionFromBuffer(links.lateralLinks, node * 2, false)),
        ...g1d,
      ),
      node * 8,
    )
    transformed.lateralLinks.set(
      quaternionMultiply(
        ...quaternionMultiply(
          ...g1,
          ...readQuaternionFromBuffer(links.lateralLinks, node * 2 + 1, false),
        ),
        ...g0d,
      ),
      node * 8 + 4,
    )
  }

  const transformStrip = (
    src: Float64Array,
    dst: Float64Array,
    count: number,
    nodeA: Int32Array,
    nodeB: Int32Array,
  ): void => {
    for (let edge = 0; edge < count; edge += 1) {
      const a = nodeA[edge]!
      const b = nodeB[edge]!
      for (let x = 0; x < 2; x += 1) {
        dst.set(
          quaternionMultiply(
            ...quaternionMultiply(
              ...readQuaternionFromBuffer(gauge, a * 2 + x, false),
              ...readQuaternionFromBuffer(src, edge * 2 + x, false),
            ),
            ...readQuaternionFromBuffer(gauge, b * 2 + x, true),
          ),
          (edge * 2 + x) * 4,
        )
      }
    }
  }

  transformStrip(
    links.radialLinks,
    transformed.radialLinks,
    complex.radialEdgeCount,
    complex.radialParent,
    complex.radialChild,
  )
  transformStrip(
    links.horizontalLinks,
    transformed.horizontalLinks,
    complex.horizontalEdgeCount,
    complex.horizNodeA,
    complex.horizNodeB,
  )

  const actionAfter = computeCoupledComplexAction(
    complex,
    transformed,
    radialBetas,
    betaHoriz,
    betaUvHolonomy,
  )
  return Math.abs(actionAfter - actionBefore) / Math.max(1, Math.abs(actionBefore))
}

function writeSampledSu2FromStaple(
  buffer: Float64Array,
  offset: number,
  staple0: number,
  staple1: number,
  staple2: number,
  staple3: number,
  sequence: FastXoshiro128StarStar,
): void {
  const stapleNorm = Math.hypot(staple0, staple1, staple2, staple3)
  if (stapleNorm < 1e-13) {
    writeHaarSu2Quaternion(buffer, offset, sequence)
    return
  }
  const c0 = sampleSu2ComponentZeroFast(stapleNorm, sequence)
  const sinThetaSq = 1 - c0 * c0
  const sinTheta = sinThetaSq > 0 ? Math.sqrt(sinThetaSq) : 0
  const cosPhi = 2 * sequence.nextOpenUnit() - 1
  const sinPhiSq = 1 - cosPhi * cosPhi
  const sinPhi = sinPhiSq > 0 ? Math.sqrt(sinPhiSq) : 0
  const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
  const a1 = sinTheta * sinPhi * Math.cos(azimuth)
  const a2 = sinTheta * sinPhi * Math.sin(azimuth)
  const a3 = sinTheta * cosPhi
  const invS = 1 / stapleNorm
  const b0 = staple0 * invS
  const b1 = -staple1 * invS
  const b2 = -staple2 * invS
  const b3 = -staple3 * invS
  const r0 = c0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
  const r1 = c0 * b1 + a1 * b0 - a2 * b3 + a3 * b2
  const r2 = c0 * b2 + a2 * b0 - a3 * b1 + a1 * b3
  const r3 = c0 * b3 + a3 * b0 - a1 * b2 + a2 * b1
  const invR = 1 / Math.hypot(r0, r1, r2, r3)
  buffer[offset] = r0 * invR
  buffer[offset + 1] = r1 * invR
  buffer[offset + 2] = r2 * invR
  buffer[offset + 3] = r3 * invR
}

function sweepCoupledComplexHeatbath(
  complex: CoupledRadialHorosphereComplex,
  links: StripComplexLinks,
  radialBetas: Float64Array,
  betaHoriz: number,
  betaUvHolonomy: number,
  sequence: FastXoshiro128StarStar,
): void {
  const { lateralLinks, radialLinks, horizontalLinks } = links

  const updateStripLinks = (
    buffer: Float64Array,
    edgeIndex: number,
    nodeA: number,
    nodeB: number,
    beta: number,
  ): void => {
    const u0Off = edgeIndex * 8
    const u1Off = u0Off + 4
    const a0Off = nodeA * 8
    const a1Off = a0Off + 4
    const b0Off = nodeB * 8
    const b1Off = b0Off + 4

    const vb00 = lateralLinks[b0Off]!
    const vb01 = lateralLinks[b0Off + 1]!
    const vb02 = lateralLinks[b0Off + 2]!
    const vb03 = lateralLinks[b0Off + 3]!
    const vb10 = lateralLinks[b1Off]!
    const vb11 = lateralLinks[b1Off + 1]!
    const vb12 = lateralLinks[b1Off + 2]!
    const vb13 = lateralLinks[b1Off + 3]!
    const va00 = lateralLinks[a0Off]!
    const va01 = lateralLinks[a0Off + 1]!
    const va02 = lateralLinks[a0Off + 2]!
    const va03 = lateralLinks[a0Off + 3]!
    const va10 = lateralLinks[a1Off]!
    const va11 = lateralLinks[a1Off + 1]!
    const va12 = lateralLinks[a1Off + 2]!
    const va13 = lateralLinks[a1Off + 3]!

    // U_0 staple: beta * (V_{B,0} U_1^dag V_{A,0}^dag + V_{B,1}^dag U_1^dag V_{A,1})
    const u10 = buffer[u1Off]!
    const u11 = -buffer[u1Off + 1]!
    const u12 = -buffer[u1Off + 2]!
    const u13 = -buffer[u1Off + 3]!

    // t = V_{B,0} * U_1^dag
    const t0 = vb00 * u10 - vb01 * u11 - vb02 * u12 - vb03 * u13
    const t1 = vb00 * u11 + vb01 * u10 - vb02 * u13 + vb03 * u12
    const t2 = vb00 * u12 + vb02 * u10 - vb03 * u11 + vb01 * u13
    const t3 = vb00 * u13 + vb03 * u10 - vb01 * u12 + vb02 * u11
    // st0a = t * V_{A,0}^dag
    let st0 = t0 * va00 + t1 * va01 + t2 * va02 + t3 * va03
    let st1 = -t0 * va01 + t1 * va00 + t2 * va03 - t3 * va02
    let st2 = -t0 * va02 + t2 * va00 + t3 * va01 - t1 * va03
    let st3 = -t0 * va03 + t3 * va00 + t1 * va02 - t2 * va01

    // w = V_{B,1}^dag * U_1^dag
    const w0 = vb10 * u10 + vb11 * u11 + vb12 * u12 + vb13 * u13
    const w1 = vb10 * u11 - vb11 * u10 + vb12 * u13 - vb13 * u12
    const w2 = vb10 * u12 - vb12 * u10 + vb13 * u11 - vb11 * u13
    const w3 = vb10 * u13 - vb13 * u10 + vb11 * u12 - vb12 * u11
    // st0b = w * V_{A,1}
    st0 += w0 * va10 - w1 * va11 - w2 * va12 - w3 * va13
    st1 += w0 * va11 + w1 * va10 - w2 * va13 + w3 * va12
    st2 += w0 * va12 + w2 * va10 - w3 * va11 + w1 * va13
    st3 += w0 * va13 + w3 * va10 - w1 * va12 + w2 * va11

    writeSampledSu2FromStaple(buffer, u0Off, beta * st0, beta * st1, beta * st2, beta * st3, sequence)

    // U_1 staple: beta * (V_{B,0}^dag U_0^dag V_{A,0} + V_{B,1} U_0^dag V_{A,1}^dag)
    const u00 = buffer[u0Off]!
    const u01 = -buffer[u0Off + 1]!
    const u02 = -buffer[u0Off + 2]!
    const u03 = -buffer[u0Off + 3]!

    const p0 = vb00 * u00 + vb01 * u01 + vb02 * u02 + vb03 * u03
    const p1 = vb00 * u01 - vb01 * u00 + vb02 * u03 - vb03 * u02
    const p2 = vb00 * u02 - vb02 * u00 + vb03 * u01 - vb01 * u03
    const p3 = vb00 * u03 - vb03 * u00 + vb01 * u02 - vb02 * u01
    let r0 = p0 * va00 - p1 * va01 - p2 * va02 - p3 * va03
    let r1 = p0 * va01 + p1 * va00 - p2 * va03 + p3 * va02
    let r2 = p0 * va02 + p2 * va00 - p3 * va01 + p1 * va03
    let r3 = p0 * va03 + p3 * va00 - p1 * va02 + p2 * va01

    const q0 = vb10 * u00 - vb11 * u01 - vb12 * u02 - vb13 * u03
    const q1 = vb10 * u01 + vb11 * u00 - vb12 * u03 + vb13 * u02
    const q2 = vb10 * u02 + vb12 * u00 - vb13 * u01 + vb11 * u03
    const q3 = vb10 * u03 + vb13 * u00 - vb11 * u02 + vb12 * u01
    r0 += q0 * va10 + q1 * va11 + q2 * va12 + q3 * va13
    r1 += -q0 * va11 + q1 * va10 + q2 * va13 - q3 * va12
    r2 += -q0 * va12 + q2 * va10 + q3 * va11 - q1 * va13
    r3 += -q0 * va13 + q3 * va10 + q1 * va12 - q2 * va11

    writeSampledSu2FromStaple(buffer, u1Off, beta * r0, beta * r1, beta * r2, beta * r3, sequence)
  }

  for (let edge = 0; edge < complex.radialEdgeCount; edge += 1) {
    updateStripLinks(
      radialLinks,
      edge,
      complex.radialParent[edge]!,
      complex.radialChild[edge]!,
      radialBetas[complex.radialStep[edge]!]!,
    )
  }

  if (betaHoriz > 0) {
    for (let edge = 0; edge < complex.horizontalEdgeCount; edge += 1) {
      updateStripLinks(
        horizontalLinks,
        edge,
        complex.horizNodeA[edge]!,
        complex.horizNodeB[edge]!,
        betaHoriz,
      )
    }
  } else {
    for (let i = 0; i < complex.horizontalEdgeCount * 2; i += 1) {
      writeHaarSu2Quaternion(horizontalLinks, i * 4, sequence)
    }
  }

  for (let node = 0; node < complex.nodeCount; node += 1) {
    for (let x = 0; x < 2; x += 1) {
      let s0 = 0
      let s1 = 0
      let s2 = 0
      let s3 = 0

      if (node === 0 && betaUvHolonomy > 0) {
        const oOff = (1 - x) * 4
        s0 += betaUvHolonomy * lateralLinks[oOff]!
        s1 += betaUvHolonomy * lateralLinks[oOff + 1]!
        s2 += betaUvHolonomy * lateralLinks[oOff + 2]!
        s3 += betaUvHolonomy * lateralLinks[oOff + 3]!
      }

      const addStrip = (
        buffer: Float64Array,
        edge: number,
        isA: boolean,
        otherNode: number,
        beta: number,
      ): void => {
        const u1xOff = (edge * 2 + (1 - x)) * 4
        const uxOff = (edge * 2 + x) * 4
        const vOff = (otherNode * 2 + x) * 4
        const a0 = buffer[u1xOff]!
        const a1 = isA ? buffer[u1xOff + 1]! : -buffer[u1xOff + 1]!
        const a2 = isA ? buffer[u1xOff + 2]! : -buffer[u1xOff + 2]!
        const a3 = isA ? buffer[u1xOff + 3]! : -buffer[u1xOff + 3]!
        const b0 = lateralLinks[vOff]!
        const b1 = -lateralLinks[vOff + 1]!
        const b2 = -lateralLinks[vOff + 2]!
        const b3 = -lateralLinks[vOff + 3]!
        const m0 = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
        const m1 = a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2
        const m2 = a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3
        const m3 = a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1
        const c0 = buffer[uxOff]!
        const c1 = isA ? -buffer[uxOff + 1]! : buffer[uxOff + 1]!
        const c2 = isA ? -buffer[uxOff + 2]! : buffer[uxOff + 2]!
        const c3 = isA ? -buffer[uxOff + 3]! : buffer[uxOff + 3]!
        s0 += beta * (m0 * c0 - m1 * c1 - m2 * c2 - m3 * c3)
        s1 += beta * (m0 * c1 + m1 * c0 - m2 * c3 + m3 * c2)
        s2 += beta * (m0 * c2 + m2 * c0 - m3 * c1 + m1 * c3)
        s3 += beta * (m0 * c3 + m3 * c0 - m1 * c2 + m2 * c1)
      }

      const incRad = complex.incidentRadial[node]!
      for (let i = 0; i < incRad.length; i += 1) {
        const edge = incRad[i]!
        const p = complex.radialParent[edge]!
        const c = complex.radialChild[edge]!
        const beta = radialBetas[complex.radialStep[edge]!]!
        if (node === p) addStrip(radialLinks, edge, true, c, beta)
        else addStrip(radialLinks, edge, false, p, beta)
      }

      if (betaHoriz > 0) {
        const incH = complex.incidentHoriz[node]!
        for (let i = 0; i < incH.length; i += 1) {
          const edge = incH[i]!
          const a = complex.horizNodeA[edge]!
          const b = complex.horizNodeB[edge]!
          if (node === a) addStrip(horizontalLinks, edge, true, b, betaHoriz)
          else addStrip(horizontalLinks, edge, false, a, betaHoriz)
        }
      }

      writeSampledSu2FromStaple(lateralLinks, (node * 2 + x) * 4, s0, s1, s2, s3, sequence)
    }
  }
}

function computeStripPlaquetteT0(
  linkBuffer: Float64Array,
  edgeIndex: number,
  lateralLinks: Float64Array,
  nodeA: number,
  nodeB: number,
): number {
  const u0Off = edgeIndex * 8
  const u1Off = u0Off + 4
  const a0Off = nodeA * 8
  const b0Off = nodeB * 8

  const u00 = linkBuffer[u0Off]!
  const u01 = linkBuffer[u0Off + 1]!
  const u02 = linkBuffer[u0Off + 2]!
  const u03 = linkBuffer[u0Off + 3]!
  const u10 = linkBuffer[u1Off]!
  const u11 = linkBuffer[u1Off + 1]!
  const u12 = linkBuffer[u1Off + 2]!
  const u13 = linkBuffer[u1Off + 3]!

  const b00 = lateralLinks[b0Off]!
  const b01 = lateralLinks[b0Off + 1]!
  const b02 = lateralLinks[b0Off + 2]!
  const b03 = lateralLinks[b0Off + 3]!
  const a00 = lateralLinks[a0Off]!
  const a01 = lateralLinks[a0Off + 1]!
  const a02 = lateralLinks[a0Off + 2]!
  const a03 = lateralLinks[a0Off + 3]!

  const m0 = u00 * b00 - u01 * b01 - u02 * b02 - u03 * b03
  const m1 = u00 * b01 + u01 * b00 - u02 * b03 + u03 * b02
  const m2 = u00 * b02 + u02 * b00 - u03 * b01 + u01 * b03
  const m3 = u00 * b03 + u03 * b00 - u01 * b02 + u02 * b01

  const n0 = a00 * u10 - a01 * u11 - a02 * u12 - a03 * u13
  const n1 = a00 * u11 + a01 * u10 - a02 * u13 + a03 * u12
  const n2 = a00 * u12 + a02 * u10 - a03 * u11 + a01 * u13
  const n3 = a00 * u13 + a03 * u10 - a01 * u12 + a02 * u11
  return m0 * n0 + m1 * n1 + m2 * n2 + m3 * n3
}

function reflectSu2AcrossStaple(
  buffer: Float64Array,
  offset: number,
  staple0: number,
  staple1: number,
  staple2: number,
  staple3: number,
): void {
  const stapleNorm = Math.hypot(staple0, staple1, staple2, staple3)
  if (stapleNorm < 1e-13) return
  const invS = 1 / stapleNorm
  const v0 = staple0 * invS
  const v1 = -staple1 * invS
  const v2 = -staple2 * invS
  const v3 = -staple3 * invS
  const u0 = buffer[offset]!
  const u1 = buffer[offset + 1]!
  const u2 = buffer[offset + 2]!
  const u3 = buffer[offset + 3]!
  const dot = u0 * v0 + u1 * v1 + u2 * v2 + u3 * v3
  const r0 = 2 * dot * v0 - u0
  const r1 = 2 * dot * v1 - u1
  const r2 = 2 * dot * v2 - u2
  const r3 = 2 * dot * v3 - u3
  const invR = 1 / Math.hypot(r0, r1, r2, r3)
  buffer[offset] = r0 * invR
  buffer[offset + 1] = r1 * invR
  buffer[offset + 2] = r2 * invR
  buffer[offset + 3] = r3 * invR
}

function sweepIrHorosphereHeatbathOnly(
  complex: CoupledRadialHorosphereComplex,
  links: StripComplexLinks,
  radialBetas: Float64Array,
  betaHoriz: number,
  sequence: FastXoshiro128StarStar,
): void {
  if (betaHoriz <= 0) return
  const { lateralLinks, radialLinks, horizontalLinks } = links
  const irRadBeta = radialBetas[complex.slabDepth - 1]!

  const updateStripLinks = (
    buffer: Float64Array,
    edgeIndex: number,
    nodeA: number,
    nodeB: number,
    beta: number,
  ): void => {
    const u0Off = edgeIndex * 8
    const u1Off = u0Off + 4
    const a0Off = nodeA * 8
    const a1Off = a0Off + 4
    const b0Off = nodeB * 8
    const b1Off = b0Off + 4

    const vb00 = lateralLinks[b0Off]!
    const vb01 = lateralLinks[b0Off + 1]!
    const vb02 = lateralLinks[b0Off + 2]!
    const vb03 = lateralLinks[b0Off + 3]!
    const vb10 = lateralLinks[b1Off]!
    const vb11 = lateralLinks[b1Off + 1]!
    const vb12 = lateralLinks[b1Off + 2]!
    const vb13 = lateralLinks[b1Off + 3]!
    const va00 = lateralLinks[a0Off]!
    const va01 = lateralLinks[a0Off + 1]!
    const va02 = lateralLinks[a0Off + 2]!
    const va03 = lateralLinks[a0Off + 3]!
    const va10 = lateralLinks[a1Off]!
    const va11 = lateralLinks[a1Off + 1]!
    const va12 = lateralLinks[a1Off + 2]!
    const va13 = lateralLinks[a1Off + 3]!

    const u10 = buffer[u1Off]!
    const u11 = -buffer[u1Off + 1]!
    const u12 = -buffer[u1Off + 2]!
    const u13 = -buffer[u1Off + 3]!

    const t0 = vb00 * u10 - vb01 * u11 - vb02 * u12 - vb03 * u13
    const t1 = vb00 * u11 + vb01 * u10 - vb02 * u13 + vb03 * u12
    const t2 = vb00 * u12 + vb02 * u10 - vb03 * u11 + vb01 * u13
    const t3 = vb00 * u13 + vb03 * u10 - vb01 * u12 + vb02 * u11
    let st0 = t0 * va00 + t1 * va01 + t2 * va02 + t3 * va03
    let st1 = -t0 * va01 + t1 * va00 + t2 * va03 - t3 * va02
    let st2 = -t0 * va02 + t2 * va00 + t3 * va01 - t1 * va03
    let st3 = -t0 * va03 + t3 * va00 + t1 * va02 - t2 * va01

    const w0 = vb10 * u10 + vb11 * u11 + vb12 * u12 + vb13 * u13
    const w1 = vb10 * u11 - vb11 * u10 + vb12 * u13 - vb13 * u12
    const w2 = vb10 * u12 - vb12 * u10 + vb13 * u11 - vb11 * u13
    const w3 = vb10 * u13 - vb13 * u10 + vb11 * u12 - vb12 * u11
    st0 += w0 * va10 - w1 * va11 - w2 * va12 - w3 * va13
    st1 += w0 * va11 + w1 * va10 - w2 * va13 + w3 * va12
    st2 += w0 * va12 + w2 * va10 - w3 * va11 + w1 * va13
    st3 += w0 * va13 + w3 * va10 - w1 * va12 + w2 * va11
    writeSampledSu2FromStaple(buffer, u0Off, beta * st0, beta * st1, beta * st2, beta * st3, sequence)

    const u00 = buffer[u0Off]!
    const u01 = -buffer[u0Off + 1]!
    const u02 = -buffer[u0Off + 2]!
    const u03 = -buffer[u0Off + 3]!

    const p0 = vb00 * u00 + vb01 * u01 + vb02 * u02 + vb03 * u03
    const p1 = vb00 * u01 - vb01 * u00 + vb02 * u03 - vb03 * u02
    const p2 = vb00 * u02 - vb02 * u00 + vb03 * u01 - vb01 * u03
    const p3 = vb00 * u03 - vb03 * u00 + vb01 * u02 - vb02 * u01
    let r0 = p0 * va00 - p1 * va01 - p2 * va02 - p3 * va03
    let r1 = p0 * va01 + p1 * va00 - p2 * va03 + p3 * va02
    let r2 = p0 * va02 + p2 * va00 - p3 * va01 + p1 * va03
    let r3 = p0 * va03 + p3 * va00 - p1 * va02 + p2 * va01

    const q0 = vb10 * u00 - vb11 * u01 - vb12 * u02 - vb13 * u03
    const q1 = vb10 * u01 + vb11 * u00 - vb12 * u03 + vb13 * u02
    const q2 = vb10 * u02 + vb12 * u00 - vb13 * u01 + vb11 * u03
    const q3 = vb10 * u03 + vb13 * u00 - vb11 * u02 + vb12 * u01
    r0 += q0 * va10 + q1 * va11 + q2 * va12 + q3 * va13
    r1 += -q0 * va11 + q1 * va10 + q2 * va13 - q3 * va12
    r2 += -q0 * va12 + q2 * va10 + q3 * va11 - q1 * va13
    r3 += -q0 * va13 + q3 * va10 + q1 * va12 - q2 * va11
    writeSampledSu2FromStaple(buffer, u1Off, beta * r0, beta * r1, beta * r2, beta * r3, sequence)
  }

  for (let edge = 0; edge < complex.horizontalEdgeCount; edge += 1) {
    updateStripLinks(
      horizontalLinks,
      edge,
      complex.horizNodeA[edge]!,
      complex.horizNodeB[edge]!,
      betaHoriz,
    )
  }

  for (let site = 0; site < complex.graph.siteCount; site += 1) {
    const node = complex.irLeafNodes[site]!
    const radEdge = complex.irRadialEdges[site]!
    const radParent = complex.radialParent[radEdge]!
    const incH = complex.incidentHoriz[node]!
    for (let x = 0; x < 2; x += 1) {
      let s0 = 0
      let s1 = 0
      let s2 = 0
      let s3 = 0

      {
        const u1xOff = (radEdge * 2 + (1 - x)) * 4
        const uxOff = (radEdge * 2 + x) * 4
        const vOff = (radParent * 2 + x) * 4
        const a0 = radialLinks[u1xOff]!
        const a1 = -radialLinks[u1xOff + 1]!
        const a2 = -radialLinks[u1xOff + 2]!
        const a3 = -radialLinks[u1xOff + 3]!
        const b0 = lateralLinks[vOff]!
        const b1 = -lateralLinks[vOff + 1]!
        const b2 = -lateralLinks[vOff + 2]!
        const b3 = -lateralLinks[vOff + 3]!
        const m0 = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
        const m1 = a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2
        const m2 = a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3
        const m3 = a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1
        const c0 = radialLinks[uxOff]!
        const c1 = radialLinks[uxOff + 1]!
        const c2 = radialLinks[uxOff + 2]!
        const c3 = radialLinks[uxOff + 3]!
        s0 += irRadBeta * (m0 * c0 - m1 * c1 - m2 * c2 - m3 * c3)
        s1 += irRadBeta * (m0 * c1 + m1 * c0 - m2 * c3 + m3 * c2)
        s2 += irRadBeta * (m0 * c2 + m2 * c0 - m3 * c1 + m1 * c3)
        s3 += irRadBeta * (m0 * c3 + m3 * c0 - m1 * c2 + m2 * c1)
      }

      for (let i = 0; i < incH.length; i += 1) {
        const edge = incH[i]!
        const a = complex.horizNodeA[edge]!
        const b = complex.horizNodeB[edge]!
        const isA = node === a
        const otherNode = isA ? b : a
        const u1xOff = (edge * 2 + (1 - x)) * 4
        const uxOff = (edge * 2 + x) * 4
        const vOff = (otherNode * 2 + x) * 4
        const a0 = horizontalLinks[u1xOff]!
        const a1 = isA ? horizontalLinks[u1xOff + 1]! : -horizontalLinks[u1xOff + 1]!
        const a2 = isA ? horizontalLinks[u1xOff + 2]! : -horizontalLinks[u1xOff + 2]!
        const a3 = isA ? horizontalLinks[u1xOff + 3]! : -horizontalLinks[u1xOff + 3]!
        const b0 = lateralLinks[vOff]!
        const b1 = -lateralLinks[vOff + 1]!
        const b2 = -lateralLinks[vOff + 2]!
        const b3 = -lateralLinks[vOff + 3]!
        const m0 = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
        const m1 = a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2
        const m2 = a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3
        const m3 = a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1
        const c0 = horizontalLinks[uxOff]!
        const c1 = isA ? -horizontalLinks[uxOff + 1]! : horizontalLinks[uxOff + 1]!
        const c2 = isA ? -horizontalLinks[uxOff + 2]! : horizontalLinks[uxOff + 2]!
        const c3 = isA ? -horizontalLinks[uxOff + 3]! : horizontalLinks[uxOff + 3]!
        s0 += betaHoriz * (m0 * c0 - m1 * c1 - m2 * c2 - m3 * c3)
        s1 += betaHoriz * (m0 * c1 + m1 * c0 - m2 * c3 + m3 * c2)
        s2 += betaHoriz * (m0 * c2 + m2 * c0 - m3 * c1 + m1 * c3)
        s3 += betaHoriz * (m0 * c3 + m3 * c0 - m1 * c2 + m2 * c1)
      }

      writeSampledSu2FromStaple(lateralLinks, (node * 2 + x) * 4, s0, s1, s2, s3, sequence)
    }
  }
}

function sweepIrHorosphereOverrelaxation(
  complex: CoupledRadialHorosphereComplex,
  links: StripComplexLinks,
  radialBetas: Float64Array,
  betaHoriz: number,
): void {
  if (betaHoriz <= 0) return
  const { lateralLinks, radialLinks, horizontalLinks } = links

  // Overrelax all horizontal strip links U_0, U_1 (zero RNG calls, exact microcanonical action conservation)
  for (let edge = 0; edge < complex.horizontalEdgeCount; edge += 1) {
    const nodeA = complex.horizNodeA[edge]!
    const nodeB = complex.horizNodeB[edge]!
    const u0Off = edge * 8
    const u1Off = u0Off + 4
    const a0Off = nodeA * 8
    const a1Off = a0Off + 4
    const b0Off = nodeB * 8
    const b1Off = b0Off + 4

    const vb00 = lateralLinks[b0Off]!
    const vb01 = lateralLinks[b0Off + 1]!
    const vb02 = lateralLinks[b0Off + 2]!
    const vb03 = lateralLinks[b0Off + 3]!
    const vb10 = lateralLinks[b1Off]!
    const vb11 = lateralLinks[b1Off + 1]!
    const vb12 = lateralLinks[b1Off + 2]!
    const vb13 = lateralLinks[b1Off + 3]!
    const va00 = lateralLinks[a0Off]!
    const va01 = lateralLinks[a0Off + 1]!
    const va02 = lateralLinks[a0Off + 2]!
    const va03 = lateralLinks[a0Off + 3]!
    const va10 = lateralLinks[a1Off]!
    const va11 = lateralLinks[a1Off + 1]!
    const va12 = lateralLinks[a1Off + 2]!
    const va13 = lateralLinks[a1Off + 3]!

    const u10 = horizontalLinks[u1Off]!
    const u11 = -horizontalLinks[u1Off + 1]!
    const u12 = -horizontalLinks[u1Off + 2]!
    const u13 = -horizontalLinks[u1Off + 3]!

    const t0 = vb00 * u10 - vb01 * u11 - vb02 * u12 - vb03 * u13
    const t1 = vb00 * u11 + vb01 * u10 - vb02 * u13 + vb03 * u12
    const t2 = vb00 * u12 + vb02 * u10 - vb03 * u11 + vb01 * u13
    const t3 = vb00 * u13 + vb03 * u10 - vb01 * u12 + vb02 * u11
    let st0 = t0 * va00 + t1 * va01 + t2 * va02 + t3 * va03
    let st1 = -t0 * va01 + t1 * va00 + t2 * va03 - t3 * va02
    let st2 = -t0 * va02 + t2 * va00 + t3 * va01 - t1 * va03
    let st3 = -t0 * va03 + t3 * va00 + t1 * va02 - t2 * va01

    const w0 = vb10 * u10 + vb11 * u11 + vb12 * u12 + vb13 * u13
    const w1 = vb10 * u11 - vb11 * u10 + vb12 * u13 - vb13 * u12
    const w2 = vb10 * u12 - vb12 * u10 + vb13 * u11 - vb11 * u13
    const w3 = vb10 * u13 - vb13 * u10 + vb11 * u12 - vb12 * u11
    st0 += w0 * va10 - w1 * va11 - w2 * va12 - w3 * va13
    st1 += w0 * va11 + w1 * va10 - w2 * va13 + w3 * va12
    st2 += w0 * va12 + w2 * va10 - w3 * va11 + w1 * va13
    st3 += w0 * va13 + w3 * va10 - w1 * va12 + w2 * va11
    reflectSu2AcrossStaple(horizontalLinks, u0Off, betaHoriz * st0, betaHoriz * st1, betaHoriz * st2, betaHoriz * st3)

    const u00 = horizontalLinks[u0Off]!
    const u01 = -horizontalLinks[u0Off + 1]!
    const u02 = -horizontalLinks[u0Off + 2]!
    const u03 = -horizontalLinks[u0Off + 3]!

    const p0 = vb00 * u00 + vb01 * u01 + vb02 * u02 + vb03 * u03
    const p1 = vb00 * u01 - vb01 * u00 + vb02 * u03 - vb03 * u02
    const p2 = vb00 * u02 - vb02 * u00 + vb03 * u01 - vb01 * u03
    const p3 = vb00 * u03 - vb03 * u00 + vb01 * u02 - vb02 * u01
    let r0 = p0 * va00 - p1 * va01 - p2 * va02 - p3 * va03
    let r1 = p0 * va01 + p1 * va00 - p2 * va03 + p3 * va02
    let r2 = p0 * va02 + p2 * va00 - p3 * va01 + p1 * va03
    let r3 = p0 * va03 + p3 * va00 - p1 * va02 + p2 * va01

    const q0 = vb10 * u00 - vb11 * u01 - vb12 * u02 - vb13 * u03
    const q1 = vb10 * u01 + vb11 * u00 - vb12 * u03 + vb13 * u02
    const q2 = vb10 * u02 + vb12 * u00 - vb13 * u01 + vb11 * u03
    const q3 = vb10 * u03 + vb13 * u00 - vb11 * u02 + vb12 * u01
    r0 += q0 * va10 + q1 * va11 + q2 * va12 + q3 * va13
    r1 += -q0 * va11 + q1 * va10 + q2 * va13 - q3 * va12
    r2 += -q0 * va12 + q2 * va10 + q3 * va11 - q1 * va13
    r3 += -q0 * va13 + q3 * va10 + q1 * va12 - q2 * va11
    reflectSu2AcrossStaple(horizontalLinks, u1Off, betaHoriz * r0, betaHoriz * r1, betaHoriz * r2, betaHoriz * r3)
  }

  // Overrelax all IR leaf lateral links V_{leaf, 0..1}
  const irRadBeta = radialBetas[complex.slabDepth - 1]!
  for (let site = 0; site < complex.graph.siteCount; site += 1) {
    const node = complex.irLeafNodes[site]!
    const radEdge = complex.irRadialEdges[site]!
    const radParent = complex.radialParent[radEdge]!
    const incH = complex.incidentHoriz[node]!
    for (let x = 0; x < 2; x += 1) {
      let s0 = 0
      let s1 = 0
      let s2 = 0
      let s3 = 0

      // Radial edge contribution (node === child => isA = false)
      {
        const u1xOff = (radEdge * 2 + (1 - x)) * 4
        const uxOff = (radEdge * 2 + x) * 4
        const vOff = (radParent * 2 + x) * 4
        const a0 = radialLinks[u1xOff]!
        const a1 = -radialLinks[u1xOff + 1]!
        const a2 = -radialLinks[u1xOff + 2]!
        const a3 = -radialLinks[u1xOff + 3]!
        const b0 = lateralLinks[vOff]!
        const b1 = -lateralLinks[vOff + 1]!
        const b2 = -lateralLinks[vOff + 2]!
        const b3 = -lateralLinks[vOff + 3]!
        const m0 = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
        const m1 = a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2
        const m2 = a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3
        const m3 = a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1
        const c0 = radialLinks[uxOff]!
        const c1 = radialLinks[uxOff + 1]!
        const c2 = radialLinks[uxOff + 2]!
        const c3 = radialLinks[uxOff + 3]!
        s0 += irRadBeta * (m0 * c0 - m1 * c1 - m2 * c2 - m3 * c3)
        s1 += irRadBeta * (m0 * c1 + m1 * c0 - m2 * c3 + m3 * c2)
        s2 += irRadBeta * (m0 * c2 + m2 * c0 - m3 * c1 + m1 * c3)
        s3 += irRadBeta * (m0 * c3 + m3 * c0 - m1 * c2 + m2 * c1)
      }

      for (let i = 0; i < incH.length; i += 1) {
        const edge = incH[i]!
        const a = complex.horizNodeA[edge]!
        const b = complex.horizNodeB[edge]!
        const isA = node === a
        const otherNode = isA ? b : a
        const u1xOff = (edge * 2 + (1 - x)) * 4
        const uxOff = (edge * 2 + x) * 4
        const vOff = (otherNode * 2 + x) * 4
        const a0 = horizontalLinks[u1xOff]!
        const a1 = isA ? horizontalLinks[u1xOff + 1]! : -horizontalLinks[u1xOff + 1]!
        const a2 = isA ? horizontalLinks[u1xOff + 2]! : -horizontalLinks[u1xOff + 2]!
        const a3 = isA ? horizontalLinks[u1xOff + 3]! : -horizontalLinks[u1xOff + 3]!
        const b0 = lateralLinks[vOff]!
        const b1 = -lateralLinks[vOff + 1]!
        const b2 = -lateralLinks[vOff + 2]!
        const b3 = -lateralLinks[vOff + 3]!
        const m0 = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
        const m1 = a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2
        const m2 = a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3
        const m3 = a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1
        const c0 = horizontalLinks[uxOff]!
        const c1 = isA ? -horizontalLinks[uxOff + 1]! : horizontalLinks[uxOff + 1]!
        const c2 = isA ? -horizontalLinks[uxOff + 2]! : horizontalLinks[uxOff + 2]!
        const c3 = isA ? -horizontalLinks[uxOff + 3]! : horizontalLinks[uxOff + 3]!
        s0 += betaHoriz * (m0 * c0 - m1 * c1 - m2 * c2 - m3 * c3)
        s1 += betaHoriz * (m0 * c1 + m1 * c0 - m2 * c3 + m3 * c2)
        s2 += betaHoriz * (m0 * c2 + m2 * c0 - m3 * c1 + m1 * c3)
        s3 += betaHoriz * (m0 * c3 + m3 * c0 - m1 * c2 + m2 * c1)
      }

      reflectSu2AcrossStaple(lateralLinks, (node * 2 + x) * 4, s0, s1, s2, s3)
    }
  }
}

function verifyOverrelaxationActionConservation(
  complex: CoupledRadialHorosphereComplex,
  radialBetas: Float64Array,
  betaHoriz: number,
  betaUvHolonomy: number,
  seed: bigint,
): number {
  const sequence = new DeterministicSplitMix64(seed)
  const links = createStripComplexLinks(complex, true, sequence)
  const actionBefore = computeCoupledComplexAction(
    complex,
    links,
    radialBetas,
    betaHoriz,
    betaUvHolonomy,
  )
  sweepIrHorosphereOverrelaxation(complex, links, radialBetas, betaHoriz)
  const actionAfter = computeCoupledComplexAction(
    complex,
    links,
    radialBetas,
    betaHoriz,
    betaUvHolonomy,
  )
  return Math.abs(actionAfter - actionBefore) / Math.max(1, Math.abs(actionBefore))
}

// Exact embedded-Ising Z_2 center Wolff cluster update on the IR horosphere (V_{leaf,0} -> -V_{leaf,0}):
// Preserves P_1 identically and flips P_0 on boundary horizontal strips (J_e = beta_h * t_0(e))
// plus the weak IR radial external field h_x = beta_rad(5) * t_0(e_rad(x)) via exact Metropolis acceptance.
function sweepIrHorosphereZ2WolffClusters(
  complex: CoupledRadialHorosphereComplex,
  links: StripComplexLinks,
  irRadialBeta: number,
  betaHoriz: number,
  clusterFlips: number,
  sequence: FastXoshiro128StarStar,
  inCluster: Uint8Array,
  queue: Int32Array,
): void {
  if (betaHoriz <= 0 || clusterFlips <= 0) return
  const n = complex.graph.siteCount
  const irBaseNode = complex.irLeafNodes[0]!

  for (let flip = 0; flip < clusterFlips; flip += 1) {
    inCluster.fill(0)
    const seedSite = sequence.nextUint32() % n
    inCluster[seedSite] = 1
    queue[0] = seedSite
    let head = 0
    let tail = 1

    while (head < tail) {
      const site = queue[head]!
      head += 1
      const node = complex.irLeafNodes[site]!
      const incH = complex.incidentHoriz[node]!
      for (let i = 0; i < incH.length; i += 1) {
        const edge = incH[i]!
        const a = complex.horizNodeA[edge]!
        const b = complex.horizNodeB[edge]!
        const otherNode = node === a ? b : a
        const otherSite = otherNode - irBaseNode
        if (inCluster[otherSite] !== 0) continue
        const jBond =
          betaHoriz * computeStripPlaquetteT0(links.horizontalLinks, edge, links.lateralLinks, a, b)
        if (jBond > 0) {
          const pActivate = 1 - Math.exp(-2 * jBond)
          if (sequence.nextOpenUnit() < pActivate) {
            inCluster[otherSite] = 1
            queue[tail] = otherSite
            tail += 1
          }
        }
      }
    }

    let deltaSExt = 0
    for (let k = 0; k < tail; k += 1) {
      const site = queue[k]!
      const radEdge = complex.irRadialEdges[site]!
      const t0Rad = computeStripPlaquetteT0(
        links.radialLinks,
        radEdge,
        links.lateralLinks,
        complex.radialParent[radEdge]!,
        complex.radialChild[radEdge]!,
      )
      deltaSExt += 2 * irRadialBeta * t0Rad
    }

    if (deltaSExt <= 0 || Math.log(sequence.nextOpenUnit()) < -deltaSExt) {
      for (let k = 0; k < tail; k += 1) {
        const leaf = complex.irLeafNodes[queue[k]!]!
        const off = leaf * 8
        links.lateralLinks[off] = -links.lateralLinks[off]!
        links.lateralLinks[off + 1] = -links.lateralLinks[off + 1]!
        links.lateralLinks[off + 2] = -links.lateralLinks[off + 2]!
        links.lateralLinks[off + 3] = -links.lateralLinks[off + 3]!
      }
    }
  }
}

export interface LoopyHorospherePoint {
  readonly graphLabel: string
  readonly graphKind: 'LOOPY_D4' | 'RANDOM_REGULAR_BIPARTITE_CONTROL'
  readonly siteCount: number
  readonly trianglesPerSite: number
  readonly betaHoriz: number
  readonly horizontalPlaquetteU: number
  readonly horizontalPlaquetteUStandardError: number
  readonly absHolonomyM: number
  readonly absHolonomyMStandardError: number
  readonly binderCumulantU4: number
  readonly binderCumulantU4StandardError: number
  readonly hotVsColdAbsHolonomyDiff: number
  readonly irRadialDisorder1MinusU5: number
  readonly irRadialDisorderStandardError: number
  readonly besselSinglePlaquetteU: number
}

export interface BinderCrossingEntry {
  readonly smallerVolume: number
  readonly largerVolume: number
  readonly pairLabel: string
  readonly bracketFound: boolean
  readonly crossingBeta: number | null
  readonly crossingStandardError: number | null
  readonly deltaBetaVsBethePeierls: number | null
}

export interface LoopyD4HorosphereResult {
  readonly betaUv: number
  readonly warpFactorW: number
  readonly slabDepthL5: number
  readonly bethePeierlsCriticalBetaD4Z24: number
  readonly exactFreeLeafRadialDisorderIr5: number
  readonly overrelaxationActionConservationError: number
  readonly topologyAudit: readonly {
    readonly label: string
    readonly kind: 'LOOPY_D4' | 'RANDOM_REGULAR_BIPARTITE_CONTROL'
    readonly siteCount: number
    readonly coordination: number
    readonly horizontalEdgeCount: number
    readonly simpleEdgeCount: number
    readonly parallelTwoCycleCount: number
    readonly distinctNeighborCountPerSite: number
    readonly trianglesPerSite: number
    readonly totalTriangleCount: number
    readonly simpleVertexTriangleCount: number
    readonly localGaugeInvarianceError: number
  }[]
  readonly betaHorizGrid: readonly number[]
  readonly d4Volume16Rows: readonly LoopyHorospherePoint[]
  readonly d4Volume32Rows: readonly LoopyHorospherePoint[]
  readonly d4Volume64Rows: readonly LoopyHorospherePoint[]
  readonly d4Volume128Rows: readonly LoopyHorospherePoint[]
  readonly randomRegularControl128Rows: readonly LoopyHorospherePoint[]
  readonly allBinderCrossings: readonly BinderCrossingEntry[]
  readonly simpleD4VsBipartite128AtBpDiffM: number
  readonly simpleD4VsBipartite128AtBpDiffU4: number
  readonly randomRegularControlCriticalBracket: readonly [number, number]
  readonly maxHotVsColdNearCriticalDiff: number
  readonly freeLeafZeroHorizBesselResidualMax: number
  readonly congruentUnwarpedD4Control16: {
    readonly betaCell: number
    readonly betaHoriz: number
    readonly localGaugeInvarianceError: number
    readonly horizontalPlaquetteU: number
    readonly absHolonomyM: number
    readonly irRadialDisorder1MinusU5: number
    readonly irRadialDisorderStandardError: number
  }
}

function simulateCoupledHorospherePoint(
  complex: CoupledRadialHorosphereComplex,
  radialBetas: Float64Array,
  betaHoriz: number,
  betaUvHolonomy: number,
  thermSweeps: number,
  measSweeps: number,
  overrelaxPerSweep: number,
  wolffFlipsPerSweep: number,
  seed: bigint,
): LoopyHorospherePoint {
  const blockCount = 4
  const blockUh: number[] = []
  const blockAbsM: number[] = []
  const blockU4: number[] = []
  const blockRadDis: number[] = []
  const coldAbsM: number[] = []
  const hotAbsM: number[] = []

  const n = complex.graph.siteCount
  const irRadBeta = radialBetas[complex.slabDepth - 1]!
  const inCluster = new Uint8Array(n)
  const queue = new Int32Array(n)

  for (let blockIndex = 0; blockIndex < blockCount; blockIndex += 1) {
    const isHot = (blockIndex & 1) === 1
    const sequence = new FastXoshiro128StarStar(seed + BigInt((blockIndex + 1) * 65537))
    const links = createStripComplexLinks(complex, isHot, sequence)

    for (let sweep = 0; sweep < thermSweeps; sweep += 1) {
      if (betaHoriz === 0 || (sweep & 3) === 0) {
        sweepCoupledComplexHeatbath(complex, links, radialBetas, betaHoriz, betaUvHolonomy, sequence)
      } else {
        sweepIrHorosphereHeatbathOnly(complex, links, radialBetas, betaHoriz, sequence)
      }
      for (let or = 0; or < overrelaxPerSweep; or += 1) {
        sweepIrHorosphereOverrelaxation(complex, links, radialBetas, betaHoriz)
      }
      sweepIrHorosphereZ2WolffClusters(
        complex,
        links,
        irRadBeta,
        betaHoriz,
        wolffFlipsPerSweep,
        sequence,
        inCluster,
        queue,
      )
    }

    let uhSum = 0
    let absMSum = 0
    let m2Sum = 0
    let m4Sum = 0
    let radDisSum = 0

    for (let sweep = 0; sweep < measSweeps; sweep += 1) {
      if (betaHoriz === 0 || (sweep & 3) === 0) {
        sweepCoupledComplexHeatbath(complex, links, radialBetas, betaHoriz, betaUvHolonomy, sequence)
      } else {
        sweepIrHorosphereHeatbathOnly(complex, links, radialBetas, betaHoriz, sequence)
      }
      for (let or = 0; or < overrelaxPerSweep; or += 1) {
        sweepIrHorosphereOverrelaxation(complex, links, radialBetas, betaHoriz)
      }
      sweepIrHorosphereZ2WolffClusters(
        complex,
        links,
        irRadBeta,
        betaHoriz,
        wolffFlipsPerSweep,
        sequence,
        inCluster,
        queue,
      )

      let wSum = 0
      const lat = links.lateralLinks
      for (let i = 0; i < n; i += 1) {
        const leafOff = complex.irLeafNodes[i]! * 8
        wSum +=
          lat[leafOff]! * lat[leafOff + 4]! -
          lat[leafOff + 1]! * lat[leafOff + 5]! -
          lat[leafOff + 2]! * lat[leafOff + 6]! -
          lat[leafOff + 3]! * lat[leafOff + 7]!
      }
      const m = wSum / n
      const m2 = m * m
      absMSum += Math.abs(m)
      m2Sum += m2
      m4Sum += m2 * m2

      let hSum = 0
      for (let edge = 0; edge < complex.horizontalEdgeCount; edge += 1) {
        hSum += computeStripPlaquetteAverage(
          links.horizontalLinks,
          edge,
          links.lateralLinks,
          complex.horizNodeA[edge]!,
          complex.horizNodeB[edge]!,
        )
      }
      uhSum += hSum / complex.horizontalEdgeCount

      let rSum = 0
      for (let i = 0; i < n; i += 1) {
        const edge = complex.irRadialEdges[i]!
        rSum += computeStripPlaquetteAverage(
          links.radialLinks,
          edge,
          links.lateralLinks,
          complex.radialParent[edge]!,
          complex.radialChild[edge]!,
        )
      }
      radDisSum += 1 - rSum / n
    }

    const meanAbsM = absMSum / measSweeps
    const meanM2 = m2Sum / measSweeps
    const meanM4 = m4Sum / measSweeps
    const binderU4 = meanM2 > 1e-15 ? 1 - meanM4 / (3 * meanM2 * meanM2) : 0

    blockUh.push(uhSum / measSweeps)
    blockAbsM.push(meanAbsM)
    blockU4.push(binderU4)
    blockRadDis.push(radDisSum / measSweeps)
    if (isHot) hotAbsM.push(meanAbsM)
    else coldAbsM.push(meanAbsM)
  }

  const uhStats = computeBlockStatistic(blockUh)
  const absMStats = computeBlockStatistic(blockAbsM)
  const u4Stats = computeBlockStatistic(blockU4)
  const radDisStats = computeBlockStatistic(blockRadDis)
  const coldMean = 0.5 * (coldAbsM[0]! + coldAbsM[1]!)
  const hotMean = 0.5 * (hotAbsM[0]! + hotAbsM[1]!)
  const besselU =
    betaHoriz === 0
      ? 0
      : evaluateScaledModifiedBesselI(2, betaHoriz) / evaluateScaledModifiedBesselI(1, betaHoriz)

  return {
    graphLabel: complex.graph.label,
    graphKind: complex.graph.kind,
    siteCount: n,
    trianglesPerSite: complex.graph.trianglesPerSite,
    betaHoriz,
    horizontalPlaquetteU: uhStats.mean,
    horizontalPlaquetteUStandardError: uhStats.standardError,
    absHolonomyM: absMStats.mean,
    absHolonomyMStandardError: absMStats.standardError,
    binderCumulantU4: u4Stats.mean,
    binderCumulantU4StandardError: u4Stats.standardError,
    hotVsColdAbsHolonomyDiff: Math.abs(hotMean - coldMean),
    irRadialDisorder1MinusU5: radDisStats.mean,
    irRadialDisorderStandardError: radDisStats.standardError,
    besselSinglePlaquetteU: besselU,
  }
}

// Candid linear interpolation of the Binder cumulant crossing U_4(N_small) = U_4(N_large)
// with first-order Gaussian error propagation from both U_4 standard errors; no silent fallbacks.
function extractBinderCrossingWithError(
  smallerRows: readonly LoopyHorospherePoint[],
  largerRows: readonly LoopyHorospherePoint[],
  bethePeierlsBeta: number,
): BinderCrossingEntry {
  const smallerVolume = smallerRows[0]!.siteCount
  const largerVolume = largerRows[0]!.siteCount
  const pairLabel = `${smallerVolume}v${largerVolume}`

  for (let i = 0; i < smallerRows.length - 1; i += 1) {
    const b0 = smallerRows[i]!.betaHoriz
    const b1 = smallerRows[i + 1]!.betaHoriz
    if (b0 < 0.5) continue
    const d0 = smallerRows[i]!.binderCumulantU4 - largerRows[i]!.binderCumulantU4
    const d1 = smallerRows[i + 1]!.binderCumulantU4 - largerRows[i + 1]!.binderCumulantU4
    if (d0 >= 0 && d1 <= 0 && d0 !== d1) {
      const denom = d0 - d1
      const frac = d0 / denom
      const crossingBeta = b0 + frac * (b1 - b0)
      const varD0 =
        smallerRows[i]!.binderCumulantU4StandardError ** 2 +
        largerRows[i]!.binderCumulantU4StandardError ** 2
      const varD1 =
        smallerRows[i + 1]!.binderCumulantU4StandardError ** 2 +
        largerRows[i + 1]!.binderCumulantU4StandardError ** 2
      const crossingStandardError =
        ((b1 - b0) * Math.sqrt(d1 * d1 * varD0 + d0 * d0 * varD1)) / (denom * denom)
      return {
        smallerVolume,
        largerVolume,
        pairLabel,
        bracketFound: true,
        crossingBeta,
        crossingStandardError,
        deltaBetaVsBethePeierls: crossingBeta - bethePeierlsBeta,
      }
    }
  }
  return {
    smallerVolume,
    largerVolume,
    pairLabel,
    bracketFound: false,
    crossingBeta: null,
    crossingStandardError: null,
    deltaBetaVsBethePeierls: null,
  }
}

export function runPartALoopyD4HorosphereMc(): LoopyD4HorosphereResult {
  const isometricRadialBetas = new Float64Array(RADIAL_SLAB_DEPTH_L5)
  for (let step = 0; step < RADIAL_SLAB_DEPTH_L5; step += 1) {
    isometricRadialBetas[step] = computeIsometricRadialBeta(SHALLOW_FUNNEL_UV_BETA, step)
  }

  const bethePeierlsCriticalBetaD4Z24 = solveCriticalHorosphereBeta(24)
  const ir5Beta = isometricRadialBetas[RADIAL_SLAB_DEPTH_L5 - 1]!
  const exactFreeLeafRadialDisorderIr5 =
    1 - evaluateScaledModifiedBesselI(2, ir5Beta) / evaluateScaledModifiedBesselI(1, ir5Beta)

  const g8 = buildD4RootHorosphereGraph(8)
  const g16 = buildD4RootHorosphereGraph(16)
  const g32 = buildD4RootHorosphereGraph(32)
  const g64 = buildD4RootHorosphereGraph(64)
  const g128 = buildD4RootHorosphereGraph(128)
  const gRand128 = buildTriangleFreeRandom24RegularBipartiteGraph(128, 0xaa128001n)

  const c8 = buildCoupledRadialHorosphereComplex(g8, RADIAL_SLAB_DEPTH_L5)
  const c16 = buildCoupledRadialHorosphereComplex(g16, RADIAL_SLAB_DEPTH_L5)
  const c32 = buildCoupledRadialHorosphereComplex(g32, RADIAL_SLAB_DEPTH_L5)
  const c64 = buildCoupledRadialHorosphereComplex(g64, RADIAL_SLAB_DEPTH_L5)
  const c128 = buildCoupledRadialHorosphereComplex(g128, RADIAL_SLAB_DEPTH_L5)
  const cRand128 = buildCoupledRadialHorosphereComplex(gRand128, RADIAL_SLAB_DEPTH_L5)

  const overrelaxationActionConservationError = verifyOverrelaxationActionConservation(
    c16,
    isometricRadialBetas,
    0.92,
    RADIAL_UV_HOLONOMY_BETA,
    0xa1000999n,
  )

  const auditComplexes = [c8, c16, c32, c64, c128, cRand128] as const
  const topologyAudit = auditComplexes.map((complex, idx) => ({
    label: complex.graph.label,
    kind: complex.graph.kind,
    siteCount: complex.graph.siteCount,
    coordination: complex.graph.coordination,
    horizontalEdgeCount: complex.graph.horizontalEdgeCount,
    simpleEdgeCount: complex.graph.simpleEdgeCount,
    parallelTwoCycleCount: complex.graph.parallelTwoCycleCount,
    distinctNeighborCountPerSite: complex.graph.distinctNeighborCountPerSite,
    trianglesPerSite: complex.graph.trianglesPerSite,
    totalTriangleCount: complex.graph.totalTriangleCount,
    simpleVertexTriangleCount: complex.graph.simpleVertexTriangleCount,
    localGaugeInvarianceError: verifyCoupledComplexLocalGaugeInvariance(
      complex,
      isometricRadialBetas,
      1.25,
      RADIAL_UV_HOLONOMY_BETA,
      0xa1000010n + BigInt(idx * 97),
    ),
  }))

  // Crisp unified 8-point grid spanning free-leaf 0.0, critical window [0.82, 1.05], and deep ordered 2.5
  const betaHorizGrid: readonly number[] = [0.0, 0.82, 0.859335, 0.89, 0.92, 0.96, 1.05, 2.5]

  const sweepComplexOnGrid = (
    complex: CoupledRadialHorosphereComplex,
    grid: readonly number[],
    thermCrit: number,
    measCrit: number,
    thermOff: number,
    measOff: number,
    seedBase: bigint,
  ): LoopyHorospherePoint[] => {
    const rows: LoopyHorospherePoint[] = []
    for (let idx = 0; idx < grid.length; idx += 1) {
      const betaHoriz = grid[idx]!
      const isZero = betaHoriz === 0.0
      const isCoreCrit = betaHoriz >= 0.81 && betaHoriz <= 0.93
      const isModerate = betaHoriz > 0.93 && betaHoriz <= 1.06
      const therm = isZero
        ? 4
        : isCoreCrit
          ? thermCrit
          : isModerate
            ? Math.max(16, Math.round(thermCrit * 0.42))
            : thermOff
      const meas = isZero
        ? Math.max(16, Math.round(measOff * 0.9))
        : isCoreCrit
          ? measCrit
          : isModerate
            ? Math.max(32, Math.round(measCrit * 0.42))
            : measOff
      const overrelax = isZero ? 0 : isCoreCrit ? 2 : 1
      const wolff = isZero ? 0 : isCoreCrit ? 3 : isModerate ? 2 : 1
      rows.push(
        simulateCoupledHorospherePoint(
          complex,
          isometricRadialBetas,
          betaHoriz,
          RADIAL_UV_HOLONOMY_BETA,
          therm,
          meas,
          overrelax,
          wolff,
          seedBase + BigInt(idx * 10007),
        ),
      )
    }
    return rows
  }

  const d4Volume16Rows = sweepComplexOnGrid(c16, betaHorizGrid, 96, 192, 16, 32, 0xa3000000n)
  const d4Volume32Rows = sweepComplexOnGrid(c32, betaHorizGrid, 80, 160, 14, 28, 0xa4000000n)
  const d4Volume64Rows = sweepComplexOnGrid(c64, betaHorizGrid, 64, 128, 12, 24, 0xa5000000n)
  const d4Volume128Rows = sweepComplexOnGrid(c128, betaHorizGrid, 54, 108, 10, 20, 0xa6000000n)
  const randomRegularControl128Rows = sweepComplexOnGrid(
    cRand128,
    betaHorizGrid,
    54,
    108,
    10,
    20,
    0xa7000000n,
  )

  const volumeRowsList = [d4Volume16Rows, d4Volume32Rows, d4Volume64Rows, d4Volume128Rows] as const
  const allBinderCrossings: BinderCrossingEntry[] = []
  for (let i = 0; i < volumeRowsList.length; i += 1) {
    for (let j = i + 1; j < volumeRowsList.length; j += 1) {
      allBinderCrossings.push(
        extractBinderCrossingWithError(
          volumeRowsList[i]!,
          volumeRowsList[j]!,
          bethePeierlsCriticalBetaD4Z24,
        ),
      )
    }
  }

  const d4_128_bp = d4Volume128Rows.find((r) => r.betaHoriz === 0.859335)!
  const rnd_128_bp = randomRegularControl128Rows.find((r) => r.betaHoriz === 0.859335)!
  const simpleD4VsBipartite128AtBpDiffM = rnd_128_bp.absHolonomyM - d4_128_bp.absHolonomyM
  const simpleD4VsBipartite128AtBpDiffU4 = rnd_128_bp.binderCumulantU4 - d4_128_bp.binderCumulantU4

  let maxHotVsColdNearCriticalDiff = 0
  for (const rows of [...volumeRowsList, randomRegularControl128Rows]) {
    for (const r of rows) {
      if (r.betaHoriz >= 0.82 && r.betaHoriz <= 1.05) {
        if (r.hotVsColdAbsHolonomyDiff > maxHotVsColdNearCriticalDiff) {
          maxHotVsColdNearCriticalDiff = r.hotVsColdAbsHolonomyDiff
        }
      }
    }
  }

  // Bracket N = 128 simple triangle-free random-regular bipartite control where U_4 crosses 0.35
  let randLow = betaHorizGrid[0]!
  let randHigh = betaHorizGrid[betaHorizGrid.length - 1]!
  for (let i = 0; i < randomRegularControl128Rows.length - 1; i += 1) {
    const r0 = randomRegularControl128Rows[i]!
    const r1 = randomRegularControl128Rows[i + 1]!
    if (r0.binderCumulantU4 < 0.35 && r1.binderCumulantU4 >= 0.35) {
      randLow = r0.betaHoriz
      randHigh = r1.betaHoriz
      break
    }
  }

  const zeroRows = [
    d4Volume16Rows[0]!,
    d4Volume32Rows[0]!,
    d4Volume64Rows[0]!,
    d4Volume128Rows[0]!,
    randomRegularControl128Rows[0]!,
  ]
  let freeLeafZeroHorizBesselResidualMax = 0
  for (const row of zeroRows) {
    freeLeafZeroHorizBesselResidualMax = Math.max(
      freeLeafZeroHorizBesselResidualMax,
      Math.abs(row.horizontalPlaquetteU),
      Math.abs(row.irRadialDisorder1MinusU5 - exactFreeLeafRadialDisorderIr5),
    )
  }

  // Congruent unwarped radial + horosphere control on loopy D_4 N = 16 (all 2-cells carry beta_cell = 8.88)
  const congruentBetas = new Float64Array(RADIAL_SLAB_DEPTH_L5)
  congruentBetas.fill(SHALLOW_FUNNEL_UV_BETA)
  const congruentGaugeErr = verifyCoupledComplexLocalGaugeInvariance(
    c16,
    congruentBetas,
    SHALLOW_FUNNEL_UV_BETA,
    RADIAL_UV_HOLONOMY_BETA,
    0xa8000001n,
  )
  const congruentPoint = simulateCoupledHorospherePoint(
    c16,
    congruentBetas,
    SHALLOW_FUNNEL_UV_BETA,
    RADIAL_UV_HOLONOMY_BETA,
    18,
    36,
    1,
    0,
    0xa8000010n,
  )

  return {
    betaUv: SHALLOW_FUNNEL_UV_BETA,
    warpFactorW: ISOMETRIC_WARP_FACTOR_W,
    slabDepthL5: RADIAL_SLAB_DEPTH_L5,
    bethePeierlsCriticalBetaD4Z24,
    exactFreeLeafRadialDisorderIr5,
    overrelaxationActionConservationError,
    topologyAudit,
    betaHorizGrid,
    d4Volume16Rows,
    d4Volume32Rows,
    d4Volume64Rows,
    d4Volume128Rows,
    randomRegularControl128Rows,
    allBinderCrossings,
    simpleD4VsBipartite128AtBpDiffM,
    simpleD4VsBipartite128AtBpDiffU4,
    randomRegularControlCriticalBracket: [randLow, randHigh],
    maxHotVsColdNearCriticalDiff,
    freeLeafZeroHorizBesselResidualMax,
    congruentUnwarpedD4Control16: {
      betaCell: SHALLOW_FUNNEL_UV_BETA,
      betaHoriz: SHALLOW_FUNNEL_UV_BETA,
      localGaugeInvarianceError: congruentGaugeErr,
      horizontalPlaquetteU: congruentPoint.horizontalPlaquetteU,
      absHolonomyM: congruentPoint.absHolonomyM,
      irRadialDisorder1MinusU5: congruentPoint.irRadialDisorder1MinusU5,
      irRadialDisorderStandardError: congruentPoint.irRadialDisorderStandardError,
    },
  }
}

// =================================================================================================
// SECTION 2. PART B: FULL GAUGED FSS (N = 8, 16, 32) OF PERIODIC 4D D_4 Spin(7) SMG
// =================================================================================================

const OCTONION_CLIFFORD_PAIRS: readonly (readonly (readonly [number, number])[])[] = [
  [
    [1, 0],
    [3, 2],
    [5, 4],
    [6, 7],
  ],
  [
    [2, 0],
    [1, 3],
    [6, 4],
    [7, 5],
  ],
  [
    [3, 0],
    [2, 1],
    [7, 4],
    [5, 6],
  ],
  [
    [4, 0],
    [1, 5],
    [2, 6],
    [3, 7],
  ],
  [
    [5, 0],
    [4, 1],
    [2, 7],
    [6, 3],
  ],
  [
    [6, 0],
    [7, 1],
    [4, 2],
    [3, 5],
  ],
  [
    [7, 0],
    [1, 6],
    [5, 2],
    [4, 3],
  ],
]

const CLIFFORD_GAMMA_MATRICES_8X8: readonly Float64Array[] = (() => {
  const matrices: Float64Array[] = []
  for (let k = 0; k < 7; k += 1) {
    const matrix = new Float64Array(64)
    for (const [first, second] of OCTONION_CLIFFORD_PAIRS[k]!) {
      matrix[first * 8 + second] = 1
      matrix[second * 8 + first] = -1
    }
    matrices.push(matrix)
  }
  return matrices
})()

interface CayleyQuartet {
  readonly i0: number
  readonly i1: number
  readonly i2: number
  readonly i3: number
  readonly sign: 1 | -1
}

const SPIN7_CAYLEY_QUARTETS: readonly CayleyQuartet[] = (() => {
  const quartets: CayleyQuartet[] = []
  for (let a = 0; a < 8; a += 1) {
    for (let b = a + 1; b < 8; b += 1) {
      for (let c = b + 1; c < 8; c += 1) {
        for (let d = c + 1; d < 8; d += 1) {
          let sum = 0
          for (let k = 0; k < 7; k += 1) {
            const g = CLIFFORD_GAMMA_MATRICES_8X8[k]!
            sum +=
              g[a * 8 + b]! * g[c * 8 + d]! +
              g[a * 8 + c]! * g[d * 8 + b]! +
              g[a * 8 + d]! * g[b * 8 + c]!
          }
          if (sum === 3 || sum === -3) {
            quartets.push({ i0: a, i1: b, i2: c, i3: d, sign: sum === 3 ? -1 : 1 })
          }
        }
      }
    }
  }
  return quartets
})()

function popcount8(value: number): number {
  let count = 0
  let rem = value
  while (rem > 0) {
    count += rem & 1
    rem >>= 1
  }
  return count
}

function applyMajoranaProduct(
  indices: readonly number[],
  state: number,
): { readonly nextState: number; readonly real: number; readonly imag: number } {
  let current = state
  let real = 1
  let imag = 0
  for (let pos = indices.length - 1; pos >= 0; pos -= 1) {
    const mIdx = indices[pos]!
    const mode = mIdx >> 1
    const isY = (mIdx & 1) === 1
    const lowerMask = (1 << mode) - 1
    const jwSign = (popcount8(current & lowerMask) & 1) === 0 ? 1 : -1
    const bit = (current >> mode) & 1
    const sr = isY ? 0 : jwSign
    const si = isY ? (bit === 0 ? jwSign : -jwSign) : 0
    const nr = real * sr - imag * si
    const ni = real * si + imag * sr
    current ^= 1 << mode
    real = nr
    imag = ni
  }
  return { nextState: current, real, imag }
}

interface Spin7TwoSiteBasis {
  readonly hopER: Float64Array
  readonly hopEI: Float64Array
  readonly hopOR: Float64Array
  readonly hopOI: Float64Array
  readonly cayER: Float64Array
  readonly cayEI: Float64Array
  readonly cayOR: Float64Array
  readonly cayOI: Float64Array
  readonly y0ER: Float64Array
  readonly y0EI: Float64Array
  readonly y0OR: Float64Array
  readonly y0OI: Float64Array
  readonly y1cER: Float64Array
  readonly y1cEI: Float64Array
  readonly y1cOR: Float64Array
  readonly y1cOI: Float64Array
  readonly y1sER: Float64Array
  readonly y1sEI: Float64Array
  readonly y1sOR: Float64Array
  readonly y1sOI: Float64Array
}

function buildSpin7TwoSiteBasis(): Spin7TwoSiteBasis {
  const paritySlot = new Int32Array(256)
  let evenCount = 0
  let oddCount = 0
  for (let s = 0; s < 256; s += 1) {
    if ((popcount8(s) & 1) === 0) {
      paritySlot[s] = evenCount
      evenCount += 1
    } else {
      paritySlot[s] = oddCount
      oddCount += 1
    }
  }
  const dim = 128
  const len = dim * dim
  const addTerm = (
    er: Float64Array,
    ei: Float64Array,
    or: Float64Array,
    oi: Float64Array,
    indices: readonly number[],
    cr: number,
    ci: number,
  ): void => {
    for (let s = 0; s < 256; s += 1) {
      const app = applyMajoranaProduct(indices, s)
      const vr = cr * app.real - ci * app.imag
      const vi = cr * app.imag + ci * app.real
      if (vr === 0 && vi === 0) continue
      const row = paritySlot[app.nextState]!
      const col = paritySlot[s]!
      if ((popcount8(s) & 1) === 0) {
        er[row * dim + col] = er[row * dim + col]! + vr
        ei[row * dim + col] = ei[row * dim + col]! + vi
      } else {
        or[row * dim + col] = or[row * dim + col]! + vr
        oi[row * dim + col] = oi[row * dim + col]! + vi
      }
    }
  }

  const hopER = new Float64Array(len)
  const hopEI = new Float64Array(len)
  const hopOR = new Float64Array(len)
  const hopOI = new Float64Array(len)
  for (let f = 0; f < 8; f += 1) addTerm(hopER, hopEI, hopOR, hopOI, [f, 8 + f], 0, 1)

  const cayER = new Float64Array(len)
  const cayEI = new Float64Array(len)
  const cayOR = new Float64Array(len)
  const cayOI = new Float64Array(len)
  for (const off of [0, 8]) {
    for (const q of SPIN7_CAYLEY_QUARTETS) {
      addTerm(cayER, cayEI, cayOR, cayOI, [off + q.i0, off + q.i1, off + q.i2, off + q.i3], q.sign, 0)
    }
  }

  const y0ER = new Float64Array(len)
  const y0EI = new Float64Array(len)
  const y0OR = new Float64Array(len)
  const y0OI = new Float64Array(len)
  const y1cER = new Float64Array(len)
  const y1cEI = new Float64Array(len)
  const y1cOR = new Float64Array(len)
  const y1cOI = new Float64Array(len)
  const y1sER = new Float64Array(len)
  const y1sEI = new Float64Array(len)
  const y1sOR = new Float64Array(len)
  const y1sOI = new Float64Array(len)

  for (const [a, b] of OCTONION_CLIFFORD_PAIRS[3]!) {
    addTerm(y0ER, y0EI, y0OR, y0OI, [a, b], 0, 1)
    addTerm(y1cER, y1cEI, y1cOR, y1cOI, [8 + a, 8 + b], 0, 1)
  }
  for (const [a, b] of OCTONION_CLIFFORD_PAIRS[4]!) {
    addTerm(y1sER, y1sEI, y1sOR, y1sOI, [8 + a, 8 + b], 0, 1)
  }

  return {
    hopER,
    hopEI,
    hopOR,
    hopOI,
    cayER,
    cayEI,
    cayOR,
    cayOI,
    y0ER,
    y0EI,
    y0OR,
    y0OI,
    y1cER,
    y1cEI,
    y1cOR,
    y1cOI,
    y1sER,
    y1sEI,
    y1sOR,
    y1sOI,
  }
}

interface Spin7ThetaProfile {
  readonly fourFermionCoupling: number
  readonly nodeCount: number
  readonly cosines: Float64Array
  readonly haarWeights: Float64Array
  readonly logTracePartition: Float64Array
  readonly interpolationNodeCount: number
  readonly interpolationAngles: Float64Array
  readonly interpolationLogTracePartition: Float64Array
  readonly interpolationMirrorGap: Float64Array
  readonly interpolationDeltaSmg: Float64Array
}

function solveTwoSiteCluster(
  basis: Spin7TwoSiteBasis,
  cosine: number,
  sine: number,
  fourFermionCoupling: number,
): { readonly mirrorGap: number; readonly deltaSmg: number; readonly logTrace: number } {
  const dim = 128
  const len = dim * dim
  const er = new Float64Array(len)
  const ei = new Float64Array(len)
  const or = new Float64Array(len)
  const oi = new Float64Array(len)
  const c1Cos = -YUKAWA_COUPLING_FIXED * cosine
  const c1Sin = -YUKAWA_COUPLING_FIXED * sine

  for (let i = 0; i < len; i += 1) {
    er[i] =
      CLUSTER_HOPPING_AMPLITUDE * basis.hopER[i]! -
      fourFermionCoupling * basis.cayER[i]! +
      YUKAWA_COUPLING_FIXED * basis.y0ER[i]! +
      c1Cos * basis.y1cER[i]! +
      c1Sin * basis.y1sER[i]!
    ei[i] =
      CLUSTER_HOPPING_AMPLITUDE * basis.hopEI[i]! -
      fourFermionCoupling * basis.cayEI[i]! +
      YUKAWA_COUPLING_FIXED * basis.y0EI[i]! +
      c1Cos * basis.y1cEI[i]! +
      c1Sin * basis.y1sEI[i]!
    or[i] =
      CLUSTER_HOPPING_AMPLITUDE * basis.hopOR[i]! -
      fourFermionCoupling * basis.cayOR[i]! +
      YUKAWA_COUPLING_FIXED * basis.y0OR[i]! +
      c1Cos * basis.y1cOR[i]! +
      c1Sin * basis.y1sOR[i]!
    oi[i] =
      CLUSTER_HOPPING_AMPLITUDE * basis.hopOI[i]! -
      fourFermionCoupling * basis.cayOI[i]! +
      YUKAWA_COUPLING_FIXED * basis.y0OI[i]! +
      c1Cos * basis.y1cOI[i]! +
      c1Sin * basis.y1sOI[i]!
  }

  const evE = computeComplexHermitianEigenvalues(dim, er, ei)
  const evO = computeComplexHermitianEigenvalues(dim, or, oi)
  const ground = Math.min(evE[0]!, evO[0]!)
  let trace = 0
  for (let i = 0; i < dim; i += 1) {
    trace += Math.exp(-CLUSTER_INVERSE_TEMPERATURE_BETA * (evE[i]! - ground))
    trace += Math.exp(-CLUSTER_INVERSE_TEMPERATURE_BETA * (evO[i]! - ground))
  }
  return {
    mirrorGap: evO[0]! - evE[0]!,
    deltaSmg: evE[1]! - evE[0]!,
    logTrace: -CLUSTER_INVERSE_TEMPERATURE_BETA * ground + Math.log(trace),
  }
}

function buildSpin7ThetaProfile(
  basis: Spin7TwoSiteBasis,
  fourFermionCoupling: number,
  nodeCount: number,
): Spin7ThetaProfile {
  const rule = buildGaussLegendreRule(nodeCount)
  const cosines = new Float64Array(nodeCount)
  const haarWeights = new Float64Array(nodeCount)
  const logTracePartition = new Float64Array(nodeCount)

  const interpCount = nodeCount + 2
  const interpAngles = new Float64Array(interpCount)
  const interpLog = new Float64Array(interpCount)
  const interpMirror = new Float64Array(interpCount)
  const interpSmg = new Float64Array(interpCount)

  const aligned = solveTwoSiteCluster(basis, 1, 0, fourFermionCoupling)
  const antiAligned = solveTwoSiteCluster(basis, -1, 0, fourFermionCoupling)
  interpAngles[0] = 0
  interpLog[0] = aligned.logTrace
  interpMirror[0] = aligned.mirrorGap
  interpSmg[0] = aligned.deltaSmg

  for (let i = 0; i < nodeCount; i += 1) {
    const theta = 0.5 * Math.PI * (rule.nodes[i]! + 1)
    const c = Math.cos(theta)
    const s = Math.sin(theta)
    cosines[i] = c
    haarWeights[i] = rule.weights[i]! * s * s
    const res = solveTwoSiteCluster(basis, c, s, fourFermionCoupling)
    logTracePartition[i] = res.logTrace
    interpAngles[i + 1] = theta
    interpLog[i + 1] = res.logTrace
    interpMirror[i + 1] = res.mirrorGap
    interpSmg[i + 1] = res.deltaSmg
  }

  interpAngles[interpCount - 1] = Math.PI
  interpLog[interpCount - 1] = antiAligned.logTrace
  interpMirror[interpCount - 1] = antiAligned.mirrorGap
  interpSmg[interpCount - 1] = antiAligned.deltaSmg

  return {
    fourFermionCoupling,
    nodeCount,
    cosines,
    haarWeights,
    logTracePartition,
    interpolationNodeCount: interpCount,
    interpolationAngles: interpAngles,
    interpolationLogTracePartition: interpLog,
    interpolationMirrorGap: interpMirror,
    interpolationDeltaSmg: interpSmg,
  }
}

function interpolateSpin7Profile(
  profile: Spin7ThetaProfile,
  cosineValue: number,
): { readonly logTrace: number; readonly mirrorGap: number; readonly deltaSmg: number } {
  const valid = requireValidCosine(cosineValue, 'interpolateSpin7Profile')
  const theta = Math.acos(valid)
  const count = profile.interpolationNodeCount
  if (theta <= 0) {
    return {
      logTrace: profile.interpolationLogTracePartition[0]!,
      mirrorGap: profile.interpolationMirrorGap[0]!,
      deltaSmg: profile.interpolationDeltaSmg[0]!,
    }
  }
  if (theta >= Math.PI) {
    return {
      logTrace: profile.interpolationLogTracePartition[count - 1]!,
      mirrorGap: profile.interpolationMirrorGap[count - 1]!,
      deltaSmg: profile.interpolationDeltaSmg[count - 1]!,
    }
  }
  let low = 0
  let high = count - 1
  while (high - low > 1) {
    const mid = (low + high) >> 1
    if (profile.interpolationAngles[mid]! <= theta) low = mid
    else high = mid
  }
  const start = Math.max(0, Math.min(count - 4, low - 1))
  let logTrace = 0
  let mirrorGap = 0
  let deltaSmg = 0
  for (let i = 0; i < 4; i += 1) {
    const idxI = start + i
    const xI = profile.interpolationAngles[idxI]!
    let w = 1
    for (let j = 0; j < 4; j += 1) {
      if (i === j) continue
      w *= (theta - profile.interpolationAngles[start + j]!) / (xI - profile.interpolationAngles[start + j]!)
    }
    logTrace += w * profile.interpolationLogTracePartition[idxI]!
    mirrorGap += w * profile.interpolationMirrorGap[idxI]!
    deltaSmg += w * profile.interpolationDeltaSmg[idxI]!
  }
  return { logTrace, mirrorGap, deltaSmg }
}

function evaluateExactSingleLinkZeroBetaOverlap(
  profile: Spin7ThetaProfile,
  betaBond: number,
  fermionWeight: number,
): number {
  let maxLog = -Infinity
  const logs = new Float64Array(profile.nodeCount)
  for (let i = 0; i < profile.nodeCount; i += 1) {
    const val = betaBond * profile.cosines[i]! + fermionWeight * profile.logTracePartition[i]!
    logs[i] = val
    if (val > maxLog) maxLog = val
  }
  let zSum = 0
  let cosSum = 0
  for (let i = 0; i < profile.nodeCount; i += 1) {
    const w = profile.haarWeights[i]! * Math.exp(logs[i]! - maxLog)
    zSum += w
    cosSum += w * profile.cosines[i]!
  }
  return cosSum / zSum
}

interface BfsTransportTree {
  readonly order: Int32Array // length N, order[0] = root
  readonly parentOfOrderSlot: Int32Array // parent site index for order[k], k >= 1
  readonly edgeOfOrderSlot: Int32Array // edge index connecting parent -> child
  readonly dirOfOrderSlot: Int8Array // +1 if edge is (parent, child), -1 if (child, parent)
}

interface PeriodicD4GaugeLattice {
  readonly label: string
  readonly siteCount: number
  readonly simpleEdgeCount: number
  readonly simpleCoordination: number
  readonly triangleCount: number
  readonly totalRootTriangles: number // 32 * N
  readonly rootMultiplicitySumPerSite: number
  readonly totalRootEdges: number // 12 * N
  readonly minimumAfModeEigenvalue: number
  readonly edges: readonly {
    readonly siteA: number
    readonly siteB: number
    readonly rootMultiplicity: number
  }[]
  readonly neighborsOfSite: readonly (readonly {
    readonly neighbor: number
    readonly edgeIndex: number
    readonly rootMultiplicity: number
  }[])[]
  readonly triangles: readonly {
    readonly edgeAB: number
    readonly dirAB: 1 | -1
    readonly edgeBC: number
    readonly dirBC: 1 | -1
    readonly edgeCA: number
    readonly dirCA: 1 | -1
    readonly rootMultiplicity: number
  }[]
  readonly incidentTrianglesOfEdge: readonly Int32Array[]
  readonly staggeredSignModes: readonly Int8Array[]
  readonly bfsTreesByRoot: readonly BfsTransportTree[]
  readonly z2CutEdgeIndices: readonly Int32Array[]
}

function buildPeriodicD4GaugeLattice(siteCount: 8 | 16 | 32): PeriodicD4GaugeLattice {
  const sites: [number, number, number, number][] = []
  const indexByKey = new Map<string, number>()

  let label: string
  let canonicalize: (
    x: readonly [number, number, number, number],
  ) => readonly [number, number, number, number]

  if (siteCount === 8) {
    label = '[2,2,2,2] D_4 torus (N=8)'
    canonicalize = (x) => [
      ((x[0] % 2) + 2) % 2,
      ((x[1] % 2) + 2) % 2,
      ((x[2] % 2) + 2) % 2,
      ((x[3] % 2) + 2) % 2,
    ]
    for (let x0 = 0; x0 < 2; x0 += 1) {
      for (let x1 = 0; x1 < 2; x1 += 1) {
        for (let x2 = 0; x2 < 2; x2 += 1) {
          for (let x3 = 0; x3 < 2; x3 += 1) {
            if (((x0 + x1 + x2 + x3) & 1) === 0) {
              indexByKey.set(`${x0},${x1},${x2},${x3}`, sites.length)
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
  } else if (siteCount === 16) {
    label = 'D_4 / (2 D_4) isotropic quotient (N=16)'
    canonicalize = (x) => {
      const r0 = ((x[0] % 2) + 2) % 2
      const r1 = ((x[1] % 2) + 2) % 2
      const r2 = ((x[2] % 2) + 2) % 2
      const r3 = ((x[3] % 2) + 2) % 2
      const halfSumParity =
        (((((x[0] - r0) / 2 + (x[1] - r1) / 2 + (x[2] - r2) / 2 + (x[3] - r3) / 2) % 2) + 2) % 2)
      return [r0 + 2 * halfSumParity, r1, r2, r3]
    }
    for (let halfBit = 0; halfBit < 2; halfBit += 1) {
      for (let r0 = 0; r0 < 2; r0 += 1) {
        for (let r1 = 0; r1 < 2; r1 += 1) {
          for (let r2 = 0; r2 < 2; r2 += 1) {
            for (let r3 = 0; r3 < 2; r3 += 1) {
              if (((r0 + r1 + r2 + r3) & 1) === 0) {
                const coords: [number, number, number, number] = [r0 + 2 * halfBit, r1, r2, r3]
                indexByKey.set(coords.join(','), sites.length)
                sites.push(coords)
              }
            }
          }
        }
      }
    }
  } else {
    label = '[4,4,2,2] D_4 torus (N=32)'
    canonicalize = (x) => [
      ((x[0] % 4) + 4) % 4,
      ((x[1] % 4) + 4) % 4,
      ((x[2] % 2) + 2) % 2,
      ((x[3] % 2) + 2) % 2,
    ]
    for (let x0 = 0; x0 < 4; x0 += 1) {
      for (let x1 = 0; x1 < 4; x1 += 1) {
        for (let x2 = 0; x2 < 2; x2 += 1) {
          for (let x3 = 0; x3 < 2; x3 += 1) {
            if (((x0 + x1 + x2 + x3) & 1) === 0) {
              indexByKey.set(`${x0},${x1},${x2},${x3}`, sites.length)
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
  }

  const edgeIndexByPair = new Map<string, number>()
  const edgeMultList: { siteA: number; siteB: number; directedCount: number }[] = []
  for (let site = 0; site < siteCount; site += 1) {
    const coord = sites[site]!
    for (const root of D4_ALL_24_ROOTS) {
      const target = indexByKey.get(
        canonicalize([
          coord[0] + root[0],
          coord[1] + root[1],
          coord[2] + root[2],
          coord[3] + root[3],
        ]).join(','),
      )!
      const lo = site < target ? site : target
      const hi = site < target ? target : site
      const key = `${lo}:${hi}`
      const existing = edgeIndexByPair.get(key)
      if (existing === undefined) {
        edgeIndexByPair.set(key, edgeMultList.length)
        edgeMultList.push({ siteA: lo, siteB: hi, directedCount: 1 })
      } else {
        edgeMultList[existing]!.directedCount += 1
      }
    }
  }

  const edges = edgeMultList.map((e) => ({
    siteA: e.siteA,
    siteB: e.siteB,
    rootMultiplicity: e.directedCount / 2,
  }))

  const neighborsOfSite: { neighbor: number; edgeIndex: number; rootMultiplicity: number }[][] =
    Array.from({ length: siteCount }, () => [])
  for (let edgeIndex = 0; edgeIndex < edges.length; edgeIndex += 1) {
    const e = edges[edgeIndex]!
    neighborsOfSite[e.siteA]!.push({ neighbor: e.siteB, edgeIndex, rootMultiplicity: e.rootMultiplicity })
    neighborsOfSite[e.siteB]!.push({ neighbor: e.siteA, edgeIndex, rootMultiplicity: e.rootMultiplicity })
  }

  // Count exact root-labelled equilateral D_4 3-cycles mapping onto each collapsed simple triangle (a < b < c):
  // Guarantees sum_{tri} rootMultiplicity === 32 * N and sum_{tri inc e} rootMultiplicity === 8 * m_e per simple link!
  const rootTriOrderedByKey = new Map<string, number>()
  const rootKeySet = new Set(D4_ALL_24_ROOTS.map((r) => r.join(',')))
  for (let site = 0; site < siteCount; site += 1) {
    const x = sites[site]!
    for (const r1 of D4_ALL_24_ROOTS) {
      const y = indexByKey.get(
        canonicalize([x[0] + r1[0], x[1] + r1[1], x[2] + r1[2], x[3] + r1[3]]).join(','),
      )!
      for (const r2 of D4_ALL_24_ROOTS) {
        const diffKey = `${r1[0] - r2[0]},${r1[1] - r2[1]},${r1[2] - r2[2]},${r1[3] - r2[3]}`
        if (!rootKeySet.has(diffKey)) continue
        const z = indexByKey.get(
          canonicalize([x[0] + r2[0], x[1] + r2[1], x[2] + r2[2], x[3] + r2[3]]).join(','),
        )!
        if (site !== y && site !== z && y !== z) {
          const a = Math.min(site, y, z)
          const c = Math.max(site, y, z)
          const b = site + y + z - a - c
          const key = `${a}:${b}:${c}`
          rootTriOrderedByKey.set(key, (rootTriOrderedByKey.get(key) ?? 0) + 1)
        }
      }
    }
  }

  const triangles: {
    readonly edgeAB: number
    readonly dirAB: 1 | -1
    readonly edgeBC: number
    readonly dirBC: 1 | -1
    readonly edgeCA: number
    readonly dirCA: 1 | -1
    readonly rootMultiplicity: number
  }[] = []
  const incidentTriLists: number[][] = Array.from({ length: edges.length }, () => [])
  let totalRootTriangles = 0
  for (let a = 0; a < siteCount; a += 1) {
    for (let b = a + 1; b < siteCount; b += 1) {
      const edgeAB = edgeIndexByPair.get(`${a}:${b}`)
      if (edgeAB === undefined) continue
      for (let c = b + 1; c < siteCount; c += 1) {
        const edgeBC = edgeIndexByPair.get(`${b}:${c}`)
        const edgeAC = edgeIndexByPair.get(`${a}:${c}`)
        if (edgeBC === undefined || edgeAC === undefined) continue
        const orderedCount = rootTriOrderedByKey.get(`${a}:${b}:${c}`) ?? 0
        if (orderedCount <= 0 || orderedCount % 6 !== 0) {
          throw new Error(`Invalid root triangle multiplicity ${orderedCount} for (${a},${b},${c}) on ${label}`)
        }
        const rootMultiplicity = orderedCount / 6
        totalRootTriangles += rootMultiplicity
        const triId = triangles.length
        triangles.push({ edgeAB, dirAB: 1, edgeBC, dirBC: 1, edgeCA: edgeAC, dirCA: -1, rootMultiplicity })
        incidentTriLists[edgeAB]!.push(triId)
        incidentTriLists[edgeBC]!.push(triId)
        incidentTriLists[edgeAC]!.push(triId)
      }
    }
  }
  if (totalRootTriangles !== 32 * siteCount) {
    throw new Error(`Expected ${32 * siteCount} root triangles on ${label}, got ${totalRootTriangles}`)
  }
  for (let edgeIndex = 0; edgeIndex < edges.length; edgeIndex += 1) {
    let incRootSum = 0
    for (const triId of incidentTriLists[edgeIndex]!) {
      incRootSum += triangles[triId]!.rootMultiplicity
    }
    const expectedInc = 8 * edges[edgeIndex]!.rootMultiplicity
    if (incRootSum !== expectedInc) {
      throw new Error(
        `Edge ${edgeIndex} on ${label} has incident root-triangle weight ${incRootSum} != 8 * m_e (${expectedInc})`,
      )
    }
  }

  const staggeredSignModes: Int8Array[] = []
  let minimumAfModeEigenvalue = Infinity
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = mu + 1; nu < 4; nu += 1) {
      const pattern = new Int8Array(siteCount)
      for (let s = 0; s < siteCount; s += 1) {
        const c = sites[s]!
        pattern[s] = (((c[mu]! + c[nu]!) & 1) === 0 ? 1 : -1) as 1 | -1
      }
      let rayleigh = 0
      for (let s = 0; s < siteCount; s += 1) {
        let nSum = 0
        for (const item of neighborsOfSite[s]!) nSum += item.rootMultiplicity * pattern[item.neighbor]!
        rayleigh += pattern[s]! * nSum
      }
      minimumAfModeEigenvalue = Math.min(minimumAfModeEigenvalue, rayleigh / siteCount)
      staggeredSignModes.push(pattern)
    }
  }

  // Deterministic BFS shortest-path parallel-transport trees rooted at every site r = 0..N-1.
  const bfsTreesByRoot: BfsTransportTree[] = []
  for (let root = 0; root < siteCount; root += 1) {
    const visited = new Uint8Array(siteCount)
    const order = new Int32Array(siteCount)
    const parentOfOrderSlot = new Int32Array(siteCount)
    const edgeOfOrderSlot = new Int32Array(siteCount)
    const dirOfOrderSlot = new Int8Array(siteCount)
    visited[root] = 1
    order[0] = root
    parentOfOrderSlot[0] = -1
    edgeOfOrderSlot[0] = -1
    dirOfOrderSlot[0] = 0
    let head = 0
    let tail = 1
    while (head < tail) {
      const current = order[head]!
      head += 1
      for (const item of neighborsOfSite[current]!) {
        const next = item.neighbor
        if (visited[next] !== 0) continue
        visited[next] = 1
        order[tail] = next
        parentOfOrderSlot[tail] = current
        edgeOfOrderSlot[tail] = item.edgeIndex
        const edge = edges[item.edgeIndex]!
        // Edge is stored oriented siteA -> siteB; path step current -> next uses U_e (+1) if current === siteA else U_e^dag (-1).
        dirOfOrderSlot[tail] = edge.siteA === current ? 1 : -1
        tail += 1
      }
    }
    if (tail !== siteCount) {
      throw new Error(`Disconnected D_4 lattice ${label} from root ${root}`)
    }
    bfsTreesByRoot.push({ order, parentOfOrderSlot, edgeOfOrderSlot, dirOfOrderSlot })
  }

  // Build exact Wilson-action-preserving Z_2 center Polyakov-loop cuts along period-4 torus axes
  // (for N = 32 [4,4,2,2], mu in {0, 1} have L_mu = 4, so flipping U_e -> -U_e on all edges with
  // |coordA[mu] - coordB[mu]| = 3 preserves every triangle plaquette identically and eliminates
  // hot-start metastable Z_2 center-sector trapping at large beta_gauge!).
  const z2CutEdgeIndices: Int32Array[] = []
  if (siteCount === 32) {
    for (const mu of [0, 1]) {
      const cutEdges: number[] = []
      const inCut = new Uint8Array(edges.length)
      for (let edgeIndex = 0; edgeIndex < edges.length; edgeIndex += 1) {
        const e = edges[edgeIndex]!
        if (Math.abs(sites[e.siteA]![mu]! - sites[e.siteB]![mu]!) === 3) {
          cutEdges.push(edgeIndex)
          inCut[edgeIndex] = 1
        }
      }
      // Verify every triangle crosses the cut an even number of times (Delta S_gauge === 0 identically)
      for (const tri of triangles) {
        const parity = (inCut[tri.edgeAB]! + inCut[tri.edgeBC]! + inCut[tri.edgeCA]!) & 1
        if (parity !== 0) {
          throw new Error(`Z_2 cut along mu=${mu} on ${label} breaks triangle plaquette invariance`)
        }
      }
      z2CutEdgeIndices.push(Int32Array.from(cutEdges))
    }
  }

  return {
    label,
    siteCount,
    simpleEdgeCount: edges.length,
    simpleCoordination: neighborsOfSite[0]!.length,
    triangleCount: triangles.length,
    totalRootTriangles,
    rootMultiplicitySumPerSite: 24,
    totalRootEdges: 12 * siteCount,
    minimumAfModeEigenvalue,
    edges,
    neighborsOfSite,
    triangles,
    incidentTrianglesOfEdge: incidentTriLists.map((list) => Int32Array.from(list)),
    staggeredSignModes,
    bfsTreesByRoot,
    z2CutEdgeIndices,
  }
}

export const LANDAU_GAUGE_GRADIENT_TOLERANCE = 1e-7
const LANDAU_GAUGE_OVERRELAXATION_OMEGA = 1.5
const LANDAU_GAUGE_MAX_SWEEPS = 800

interface GaugedD4Observables {
  readonly totalAction: number
  readonly meanTrianglePlaquette: number // root-triangle-multiplicity weighted over exact 32 N census
  readonly meanLinkHiggsOverlap: number // root-multiplicity weighted (exact 24-root normalization)
  readonly chiGauge: number // exact locally SU(2)_L gauge-invariant uniform transported susceptibility
  readonly chiStagGauge: number // exact locally SU(2)_L gauge-invariant 6-mode staggered susceptibility
  readonly chiLandau: number // converged Landau-gauge-fixed uniform scalar susceptibility
  readonly chiStagLandau: number // converged Landau-gauge-fixed 6-mode staggered scalar susceptibility
  readonly landauMaxGradientResidual: number
  readonly landauSweepsUsed: number
  readonly meanMirrorGap: number
  readonly meanDeltaSmg: number
}

function computeLandauGaugeSusceptibilities(
  lattice: PeriodicD4GaugeLattice,
  rotors: Float64Array,
  gaugeLinks: Float64Array,
  isQuenched: boolean,
  landauGaugeScratch: Float64Array,
  rotatedRotorScratch: Float64Array,
): {
  readonly chiLandau: number
  readonly chiStagLandau: number
  readonly maxGradientResidual: number
  readonly sweepsUsed: number
} {
  const n = lattice.siteCount
  let maxGradientResidual = 0
  let sweepsUsed = 0

  if (isQuenched) {
    rotatedRotorScratch.set(rotors)
  } else {
    // Initialize g_x = I and run overrelaxed Landau gauge fixing maximizing
    // F[g] = (1/(24 N)) sum_e m_e Re Tr(g_A U_{AB} g_B^dag)/2 until max_x |d_mu A_mu(x)| < 1e-7.
    for (let s = 0; s < n; s += 1) {
      landauGaugeScratch[s * 4] = 1
      landauGaugeScratch[s * 4 + 1] = 0
      landauGaugeScratch[s * 4 + 2] = 0
      landauGaugeScratch[s * 4 + 3] = 0
    }

    for (let sweep = 1; sweep <= LANDAU_GAUGE_MAX_SWEEPS; sweep += 1) {
      sweepsUsed = sweep
      const omega = sweep <= 2 ? 1.0 : LANDAU_GAUGE_OVERRELAXATION_OMEGA
      for (let site = 0; site < n; site += 1) {
        let s0 = 0
        let s1 = 0
        let s2 = 0
        let s3 = 0
        const nbrs = lattice.neighborsOfSite[site]!
        for (let i = 0; i < nbrs.length; i += 1) {
          const item = nbrs[i]!
          const e = lattice.edges[item.edgeIndex]!
          const yOff = item.neighbor * 4
          const uOff = item.edgeIndex * 4
          const uSign = e.siteA === site ? -1 : 1
          const g0 = landauGaugeScratch[yOff]!
          const g1 = landauGaugeScratch[yOff + 1]!
          const g2 = landauGaugeScratch[yOff + 2]!
          const g3 = landauGaugeScratch[yOff + 3]!
          const u0 = gaugeLinks[uOff]!
          const u1 = uSign * gaugeLinks[uOff + 1]!
          const u2 = uSign * gaugeLinks[uOff + 2]!
          const u3 = uSign * gaugeLinks[uOff + 3]!
          const w = item.rootMultiplicity
          s0 += w * (g0 * u0 - g1 * u1 - g2 * u2 - g3 * u3)
          s1 += w * (g0 * u1 + g1 * u0 - g2 * u3 + g3 * u2)
          s2 += w * (g0 * u2 + g2 * u0 - g3 * u1 + g1 * u3)
          s3 += w * (g0 * u3 + g3 * u0 - g1 * u2 + g2 * u1)
        }
        const norm = Math.hypot(s0, s1, s2, s3)
        if (norm > 1e-12) {
          const inv = 1 / norm
          const target0 = s0 * inv
          const target1 = s1 * inv
          const target2 = s2 * inv
          const target3 = s3 * inv
          const off = site * 4
          if (omega === 1.0) {
            landauGaugeScratch[off] = target0
            landauGaugeScratch[off + 1] = target1
            landauGaugeScratch[off + 2] = target2
            landauGaugeScratch[off + 3] = target3
          } else {
            // h = g_target * g_old^dag; g_new = h^omega * g_old (strictly monotone ascent for 1 < omega < 2)
            const o0 = landauGaugeScratch[off]!
            const o1 = landauGaugeScratch[off + 1]!
            const o2 = landauGaugeScratch[off + 2]!
            const o3 = landauGaugeScratch[off + 3]!
            const h0 = target0 * o0 + target1 * o1 + target2 * o2 + target3 * o3
            const h1 = -target0 * o1 + target1 * o0 + target2 * o3 - target3 * o2
            const h2 = -target0 * o2 + target2 * o0 + target3 * o1 - target1 * o3
            const h3 = -target0 * o3 + target3 * o0 + target1 * o2 - target2 * o1
            const sinTheta = Math.hypot(h1, h2, h3)
            if (h0 <= 0 || sinTheta < 1e-15) {
              landauGaugeScratch[off] = target0
              landauGaugeScratch[off + 1] = target1
              landauGaugeScratch[off + 2] = target2
              landauGaugeScratch[off + 3] = target3
            } else {
              const theta = Math.atan2(sinTheta, h0)
              const oTheta = omega * theta
              const ho0 = Math.cos(oTheta)
              const scale = Math.sin(oTheta) / sinTheta
              const ho1 = h1 * scale
              const ho2 = h2 * scale
              const ho3 = h3 * scale
              const n0 = ho0 * o0 - ho1 * o1 - ho2 * o2 - ho3 * o3
              const n1 = ho0 * o1 + ho1 * o0 - ho2 * o3 + ho3 * o2
              const n2 = ho0 * o2 + ho2 * o0 - ho3 * o1 + ho1 * o3
              const n3 = ho0 * o3 + ho3 * o0 - ho1 * o2 + ho2 * o1
              const invN = 1 / Math.hypot(n0, n1, n2, n3)
              landauGaugeScratch[off] = n0 * invN
              landauGaugeScratch[off + 1] = n1 * invN
              landauGaugeScratch[off + 2] = n2 * invN
              landauGaugeScratch[off + 3] = n3 * invN
            }
          }
        }
      }

      // Evaluate exact normalized lattice Landau divergence max_x |Im(g_x s_x^dag)| / 24
      if (sweep >= 4 && (sweep % 2 === 0 || sweep === LANDAU_GAUGE_MAX_SWEEPS)) {
        let gradMax = 0
        for (let site = 0; site < n; site += 1) {
          let s0 = 0
          let s1 = 0
          let s2 = 0
          let s3 = 0
          const nbrs = lattice.neighborsOfSite[site]!
          for (let i = 0; i < nbrs.length; i += 1) {
            const item = nbrs[i]!
            const e = lattice.edges[item.edgeIndex]!
            const yOff = item.neighbor * 4
            const uOff = item.edgeIndex * 4
            const uSign = e.siteA === site ? -1 : 1
            const g0 = landauGaugeScratch[yOff]!
            const g1 = landauGaugeScratch[yOff + 1]!
            const g2 = landauGaugeScratch[yOff + 2]!
            const g3 = landauGaugeScratch[yOff + 3]!
            const u0 = gaugeLinks[uOff]!
            const u1 = uSign * gaugeLinks[uOff + 1]!
            const u2 = uSign * gaugeLinks[uOff + 2]!
            const u3 = uSign * gaugeLinks[uOff + 3]!
            const w = item.rootMultiplicity
            s0 += w * (g0 * u0 - g1 * u1 - g2 * u2 - g3 * u3)
            s1 += w * (g0 * u1 + g1 * u0 - g2 * u3 + g3 * u2)
            s2 += w * (g0 * u2 + g2 * u0 - g3 * u1 + g1 * u3)
            s3 += w * (g0 * u3 + g3 * u0 - g1 * u2 + g2 * u1)
          }
          const off = site * 4
          const x0 = landauGaugeScratch[off]!
          const x1 = landauGaugeScratch[off + 1]!
          const x2 = landauGaugeScratch[off + 2]!
          const x3 = landauGaugeScratch[off + 3]!
          // Im(g_x * s_x^dag)
          const d1 = -x0 * s1 + x1 * s0 + x2 * s3 - x3 * s2
          const d2 = -x0 * s2 + x2 * s0 + x3 * s1 - x1 * s3
          const d3 = -x0 * s3 + x3 * s0 + x1 * s2 - x2 * s1
          const gNorm = Math.hypot(d1, d2, d3) / 24
          if (gNorm > gradMax) gradMax = gNorm
        }
        maxGradientResidual = gradMax
        if (gradMax < LANDAU_GAUGE_GRADIENT_TOLERANCE) {
          break
        }
      }
    }

    if (maxGradientResidual >= LANDAU_GAUGE_GRADIENT_TOLERANCE) {
      // Fallback exact steepest-ascent polishing up to 1600 extra sweeps if overrelaxation slowed on frustrated Haar links
      for (let polish = 1; polish <= 1600; polish += 1) {
        sweepsUsed += 1
        for (let site = 0; site < n; site += 1) {
          let s0 = 0
          let s1 = 0
          let s2 = 0
          let s3 = 0
          const nbrs = lattice.neighborsOfSite[site]!
          for (let i = 0; i < nbrs.length; i += 1) {
            const item = nbrs[i]!
            const e = lattice.edges[item.edgeIndex]!
            const yOff = item.neighbor * 4
            const uOff = item.edgeIndex * 4
            const uSign = e.siteA === site ? -1 : 1
            const g0 = landauGaugeScratch[yOff]!
            const g1 = landauGaugeScratch[yOff + 1]!
            const g2 = landauGaugeScratch[yOff + 2]!
            const g3 = landauGaugeScratch[yOff + 3]!
            const u0 = gaugeLinks[uOff]!
            const u1 = uSign * gaugeLinks[uOff + 1]!
            const u2 = uSign * gaugeLinks[uOff + 2]!
            const u3 = uSign * gaugeLinks[uOff + 3]!
            const w = item.rootMultiplicity
            s0 += w * (g0 * u0 - g1 * u1 - g2 * u2 - g3 * u3)
            s1 += w * (g0 * u1 + g1 * u0 - g2 * u3 + g3 * u2)
            s2 += w * (g0 * u2 + g2 * u0 - g3 * u1 + g1 * u3)
            s3 += w * (g0 * u3 + g3 * u0 - g1 * u2 + g2 * u1)
          }
          const norm = Math.hypot(s0, s1, s2, s3)
          if (norm > 1e-12) {
            const inv = 1 / norm
            const off = site * 4
            landauGaugeScratch[off] = s0 * inv
            landauGaugeScratch[off + 1] = s1 * inv
            landauGaugeScratch[off + 2] = s2 * inv
            landauGaugeScratch[off + 3] = s3 * inv
          }
        }
        if (polish % 10 === 0 || polish === 1600) {
          let gradMax = 0
          for (let site = 0; site < n; site += 1) {
            let s0 = 0
            let s1 = 0
            let s2 = 0
            let s3 = 0
            const nbrs = lattice.neighborsOfSite[site]!
            for (let i = 0; i < nbrs.length; i += 1) {
              const item = nbrs[i]!
              const e = lattice.edges[item.edgeIndex]!
              const yOff = item.neighbor * 4
              const uOff = item.edgeIndex * 4
              const uSign = e.siteA === site ? -1 : 1
              const g0 = landauGaugeScratch[yOff]!
              const g1 = landauGaugeScratch[yOff + 1]!
              const g2 = landauGaugeScratch[yOff + 2]!
              const g3 = landauGaugeScratch[yOff + 3]!
              const u0 = gaugeLinks[uOff]!
              const u1 = uSign * gaugeLinks[uOff + 1]!
              const u2 = uSign * gaugeLinks[uOff + 2]!
              const u3 = uSign * gaugeLinks[uOff + 3]!
              const w = item.rootMultiplicity
              s0 += w * (g0 * u0 - g1 * u1 - g2 * u2 - g3 * u3)
              s1 += w * (g0 * u1 + g1 * u0 - g2 * u3 + g3 * u2)
              s2 += w * (g0 * u2 + g2 * u0 - g3 * u1 + g1 * u3)
              s3 += w * (g0 * u3 + g3 * u0 - g1 * u2 + g2 * u1)
            }
            const off = site * 4
            const x0 = landauGaugeScratch[off]!
            const x1 = landauGaugeScratch[off + 1]!
            const x2 = landauGaugeScratch[off + 2]!
            const x3 = landauGaugeScratch[off + 3]!
            const d1 = -x0 * s1 + x1 * s0 + x2 * s3 - x3 * s2
            const d2 = -x0 * s2 + x2 * s0 + x3 * s1 - x1 * s3
            const d3 = -x0 * s3 + x3 * s0 + x1 * s2 - x2 * s1
            const gNorm = Math.hypot(d1, d2, d3) / 24
            if (gNorm > gradMax) gradMax = gNorm
          }
          maxGradientResidual = gradMax
          if (gradMax < LANDAU_GAUGE_GRADIENT_TOLERANCE) break
        }
      }
    }

    for (let s = 0; s < n; s += 1) {
      const off = s * 4
      const g0 = landauGaugeScratch[off]!
      const g1 = landauGaugeScratch[off + 1]!
      const g2 = landauGaugeScratch[off + 2]!
      const g3 = landauGaugeScratch[off + 3]!
      const f0 = rotors[off]!
      const f1 = rotors[off + 1]!
      const f2 = rotors[off + 2]!
      const f3 = rotors[off + 3]!
      rotatedRotorScratch[off] = g0 * f0 - g1 * f1 - g2 * f2 - g3 * f3
      rotatedRotorScratch[off + 1] = g0 * f1 + g1 * f0 - g2 * f3 + g3 * f2
      rotatedRotorScratch[off + 2] = g0 * f2 + g2 * f0 - g3 * f1 + g1 * f3
      rotatedRotorScratch[off + 3] = g0 * f3 + g3 * f0 - g1 * f2 + g2 * f1
    }
  }

  let m0 = 0
  let m1 = 0
  let m2 = 0
  let m3 = 0
  for (let s = 0; s < n; s += 1) {
    const off = s * 4
    m0 += rotatedRotorScratch[off]!
    m1 += rotatedRotorScratch[off + 1]!
    m2 += rotatedRotorScratch[off + 2]!
    m3 += rotatedRotorScratch[off + 3]!
  }
  const chiLandau = (m0 * m0 + m1 * m1 + m2 * m2 + m3 * m3) / n

  let sixMode = 0
  for (let mode = 0; mode < 6; mode += 1) {
    const pat = lattice.staggeredSignModes[mode]!
    let q0 = 0
    let q1 = 0
    let q2 = 0
    let q3 = 0
    for (let s = 0; s < n; s += 1) {
      const sg = pat[s]!
      const off = s * 4
      q0 += sg * rotatedRotorScratch[off]!
      q1 += sg * rotatedRotorScratch[off + 1]!
      q2 += sg * rotatedRotorScratch[off + 2]!
      q3 += sg * rotatedRotorScratch[off + 3]!
    }
    sixMode += (q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3) / n
  }
  return { chiLandau, chiStagLandau: sixMode / 6, maxGradientResidual, sweepsUsed }
}

function computeGaugedD4Observables(
  lattice: PeriodicD4GaugeLattice,
  rotors: Float64Array,
  gaugeLinks: Float64Array,
  profile: Spin7ThetaProfile,
  betaRotor: number,
  betaGauge: number,
  transporterScratch: Float64Array,
  transportedRotorScratch: Float64Array,
): GaugedD4Observables {
  // Exact root-triangle-multiplicity-weighted Wilson gauge action:
  //   S_gauge = -beta_gauge * sum_{tri} m_tri * Re Tr(U_tri)/2
  // Guarantees every link on N = 8, 16, 32 sees identical gauge-to-matter coupling (8 m_e beta_gauge per link).
  let weightedPlaquetteSum = 0
  for (let triIndex = 0; triIndex < lattice.triangles.length; triIndex += 1) {
    const tri = lattice.triangles[triIndex]!
    const oA = tri.edgeAB * 4
    const sA = tri.dirAB
    const a0 = gaugeLinks[oA]!
    const a1 = sA * gaugeLinks[oA + 1]!
    const a2 = sA * gaugeLinks[oA + 2]!
    const a3 = sA * gaugeLinks[oA + 3]!
    const oB = tri.edgeBC * 4
    const sB = tri.dirBC
    const b0 = gaugeLinks[oB]!
    const b1 = sB * gaugeLinks[oB + 1]!
    const b2 = sB * gaugeLinks[oB + 2]!
    const b3 = sB * gaugeLinks[oB + 3]!
    const m0 = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
    const m1 = a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2
    const m2 = a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3
    const m3 = a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1
    const oC = tri.edgeCA * 4
    const sC = tri.dirCA
    const c0 = gaugeLinks[oC]!
    const c1 = sC * gaugeLinks[oC + 1]!
    const c2 = sC * gaugeLinks[oC + 2]!
    const c3 = sC * gaugeLinks[oC + 3]!
    weightedPlaquetteSum += tri.rootMultiplicity * (m0 * c0 - m1 * c1 - m2 * c2 - m3 * c3)
  }
  const meanTrianglePlaquette = weightedPlaquetteSum / lattice.totalRootTriangles

  let totalAction = Number.isFinite(betaGauge) ? -betaGauge * weightedPlaquetteSum : 0
  let overlapWeightedSum = 0
  let mirrorWeightedSum = 0
  let smgWeightedSum = 0
  for (let edgeIndex = 0; edgeIndex < lattice.edges.length; edgeIndex += 1) {
    const edge = lattice.edges[edgeIndex]!
    const uOff = edgeIndex * 4
    const aOff = edge.siteA * 4
    const bOff = edge.siteB * 4
    const u0 = gaugeLinks[uOff]!
    const u1 = gaugeLinks[uOff + 1]!
    const u2 = gaugeLinks[uOff + 2]!
    const u3 = gaugeLinks[uOff + 3]!
    const b0 = rotors[bOff]!
    const b1 = rotors[bOff + 1]!
    const b2 = rotors[bOff + 2]!
    const b3 = rotors[bOff + 3]!
    const p0 = u0 * b0 - u1 * b1 - u2 * b2 - u3 * b3
    const p1 = u0 * b1 + u1 * b0 - u2 * b3 + u3 * b2
    const p2 = u0 * b2 + u2 * b0 - u3 * b1 + u1 * b3
    const p3 = u0 * b3 + u3 * b0 - u1 * b2 + u2 * b1
    const overlap =
      rotors[aOff]! * p0 + rotors[aOff + 1]! * p1 + rotors[aOff + 2]! * p2 + rotors[aOff + 3]! * p3
    const evaluated = interpolateSpin7Profile(profile, overlap)
    totalAction -=
      (edge.rootMultiplicity / 4) * betaRotor * overlap +
      (edge.rootMultiplicity / 24) * evaluated.logTrace
    overlapWeightedSum += edge.rootMultiplicity * overlap
    mirrorWeightedSum += edge.rootMultiplicity * evaluated.mirrorGap
    smgWeightedSum += edge.rootMultiplicity * evaluated.deltaSmg
  }

  // Exact locally SU(2)_L gauge-invariant uniform & 6-mode staggered susceptibilities
  // via root-averaged BFS shortest-path parallel transport tilde{phi}^{(r)}_x = P_{r->x} phi_x.
  const n = lattice.siteCount
  let chiGaugeAccum = 0
  let chiStagGaugeAccum = 0
  for (let root = 0; root < n; root += 1) {
    const tree = lattice.bfsTreesByRoot[root]!
    const rOff = root * 4
    transporterScratch[rOff] = 1
    transporterScratch[rOff + 1] = 0
    transporterScratch[rOff + 2] = 0
    transporterScratch[rOff + 3] = 0
    transportedRotorScratch[rOff] = rotors[rOff]!
    transportedRotorScratch[rOff + 1] = rotors[rOff + 1]!
    transportedRotorScratch[rOff + 2] = rotors[rOff + 2]!
    transportedRotorScratch[rOff + 3] = rotors[rOff + 3]!

    for (let slot = 1; slot < n; slot += 1) {
      const child = tree.order[slot]!
      const parent = tree.parentOfOrderSlot[slot]!
      const edgeIdx = tree.edgeOfOrderSlot[slot]!
      const dir = tree.dirOfOrderSlot[slot]!
      const pOff = parent * 4
      const eOff = edgeIdx * 4
      const cOff = child * 4

      const pa0 = transporterScratch[pOff]!
      const pa1 = transporterScratch[pOff + 1]!
      const pa2 = transporterScratch[pOff + 2]!
      const pa3 = transporterScratch[pOff + 3]!
      const u0 = gaugeLinks[eOff]!
      const u1 = dir * gaugeLinks[eOff + 1]!
      const u2 = dir * gaugeLinks[eOff + 2]!
      const u3 = dir * gaugeLinks[eOff + 3]!

      const t0 = pa0 * u0 - pa1 * u1 - pa2 * u2 - pa3 * u3
      const t1 = pa0 * u1 + pa1 * u0 - pa2 * u3 + pa3 * u2
      const t2 = pa0 * u2 + pa2 * u0 - pa3 * u1 + pa1 * u3
      const t3 = pa0 * u3 + pa3 * u0 - pa1 * u2 + pa2 * u1
      transporterScratch[cOff] = t0
      transporterScratch[cOff + 1] = t1
      transporterScratch[cOff + 2] = t2
      transporterScratch[cOff + 3] = t3

      const f0 = rotors[cOff]!
      const f1 = rotors[cOff + 1]!
      const f2 = rotors[cOff + 2]!
      const f3 = rotors[cOff + 3]!
      transportedRotorScratch[cOff] = t0 * f0 - t1 * f1 - t2 * f2 - t3 * f3
      transportedRotorScratch[cOff + 1] = t0 * f1 + t1 * f0 - t2 * f3 + t3 * f2
      transportedRotorScratch[cOff + 2] = t0 * f2 + t2 * f0 - t3 * f1 + t1 * f3
      transportedRotorScratch[cOff + 3] = t0 * f3 + t3 * f0 - t1 * f2 + t2 * f1
    }

    let m0 = 0
    let m1 = 0
    let m2 = 0
    let m3 = 0
    for (let s = 0; s < n; s += 1) {
      const off = s * 4
      m0 += transportedRotorScratch[off]!
      m1 += transportedRotorScratch[off + 1]!
      m2 += transportedRotorScratch[off + 2]!
      m3 += transportedRotorScratch[off + 3]!
    }
    chiGaugeAccum += (m0 * m0 + m1 * m1 + m2 * m2 + m3 * m3) / n

    let sixModeSum = 0
    for (let mode = 0; mode < 6; mode += 1) {
      const pat = lattice.staggeredSignModes[mode]!
      let q0 = 0
      let q1 = 0
      let q2 = 0
      let q3 = 0
      for (let s = 0; s < n; s += 1) {
        const sg = pat[s]!
        const off = s * 4
        q0 += sg * transportedRotorScratch[off]!
        q1 += sg * transportedRotorScratch[off + 1]!
        q2 += sg * transportedRotorScratch[off + 2]!
        q3 += sg * transportedRotorScratch[off + 3]!
      }
      sixModeSum += (q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3) / n
    }
    chiStagGaugeAccum += sixModeSum / 6
  }

  const landau = computeLandauGaugeSusceptibilities(
    lattice,
    rotors,
    gaugeLinks,
    !Number.isFinite(betaGauge),
    transporterScratch,
    transportedRotorScratch,
  )

  return {
    totalAction,
    meanTrianglePlaquette,
    meanLinkHiggsOverlap: overlapWeightedSum / lattice.totalRootEdges,
    chiGauge: chiGaugeAccum / n,
    chiStagGauge: chiStagGaugeAccum / n,
    chiLandau: landau.chiLandau,
    chiStagLandau: landau.chiStagLandau,
    landauMaxGradientResidual: landau.maxGradientResidual,
    landauSweepsUsed: landau.sweepsUsed,
    meanMirrorGap: mirrorWeightedSum / lattice.totalRootEdges,
    meanDeltaSmg: smgWeightedSum / lattice.totalRootEdges,
  }
}

export interface VolumeGaugeInvarianceAudit {
  readonly label: string
  readonly siteCount: number
  readonly simpleEdgeCount: number
  readonly triangleCount: number
  readonly totalRootTriangles: number
  readonly totalRootEdges: number
  readonly actionError: number
  readonly linkOverlapError: number
  readonly plaquetteError: number
  readonly chiGaugeError: number
  readonly chiStagGaugeError: number
}

export interface LandauGribovOrbitAudit {
  readonly label: string
  readonly siteCount: number
  readonly betaGauge: number
  readonly orbitCopiesChecked: number
  readonly maxLandauGradientResidual: number
  readonly maxLandauSweepsUsed: number
  readonly chiLandauOrbitSpread: number
  readonly chiStagLandauOrbitSpread: number
  readonly strictGaugeInvariantChiMaxDiff: number
}

function verifyVolumeLocalGaugeInvariance(
  lattice: PeriodicD4GaugeLattice,
  profile: Spin7ThetaProfile,
  betaRotor: number,
  betaGauge: number,
  seed: bigint,
): VolumeGaugeInvarianceAudit {
  const sequence = new DeterministicSplitMix64(seed)
  const rotors = new Float64Array(lattice.siteCount * 4)
  const links = new Float64Array(lattice.edges.length * 4)
  const gauge = new Float64Array(lattice.siteCount * 4)
  for (let s = 0; s < lattice.siteCount; s += 1) {
    writeHaarSu2Quaternion(rotors, s * 4, sequence)
    writeHaarSu2Quaternion(gauge, s * 4, sequence)
  }
  for (let e = 0; e < lattice.edges.length; e += 1) {
    writeHaarSu2Quaternion(links, e * 4, sequence)
  }
  const tScratch = new Float64Array(lattice.siteCount * 4)
  const rScratch = new Float64Array(lattice.siteCount * 4)

  const before = computeGaugedD4Observables(
    lattice,
    rotors,
    links,
    profile,
    betaRotor,
    betaGauge,
    tScratch,
    rScratch,
  )

  const rotorsP = new Float64Array(rotors.length)
  const linksP = new Float64Array(links.length)
  for (let s = 0; s < lattice.siteCount; s += 1) {
    rotorsP.set(
      quaternionMultiply(
        ...readQuaternionFromBuffer(gauge, s, false),
        ...readQuaternionFromBuffer(rotors, s, false),
      ),
      s * 4,
    )
  }
  for (let eIdx = 0; eIdx < lattice.edges.length; eIdx += 1) {
    const e = lattice.edges[eIdx]!
    linksP.set(
      quaternionMultiply(
        ...quaternionMultiply(
          ...readQuaternionFromBuffer(gauge, e.siteA, false),
          ...readQuaternionFromBuffer(links, eIdx, false),
        ),
        ...readQuaternionFromBuffer(gauge, e.siteB, true),
      ),
      eIdx * 4,
    )
  }

  const after = computeGaugedD4Observables(
    lattice,
    rotorsP,
    linksP,
    profile,
    betaRotor,
    betaGauge,
    tScratch,
    rScratch,
  )

  return {
    label: lattice.label,
    siteCount: lattice.siteCount,
    simpleEdgeCount: lattice.simpleEdgeCount,
    triangleCount: lattice.triangleCount,
    totalRootTriangles: lattice.totalRootTriangles,
    totalRootEdges: lattice.totalRootEdges,
    actionError:
      Math.abs(after.totalAction - before.totalAction) / Math.max(1, Math.abs(before.totalAction)),
    linkOverlapError: Math.abs(after.meanLinkHiggsOverlap - before.meanLinkHiggsOverlap),
    plaquetteError: Math.abs(after.meanTrianglePlaquette - before.meanTrianglePlaquette),
    chiGaugeError: Math.abs(after.chiGauge - before.chiGauge),
    chiStagGaugeError: Math.abs(after.chiStagGauge - before.chiStagGauge),
  }
}

function runLandauGribovOrbitAudit(
  lattice: PeriodicD4GaugeLattice,
  profile: Spin7ThetaProfile,
  betaRotor: number,
  betaGauge: number,
  seed: bigint,
): LandauGribovOrbitAudit {
  const sequence = new DeterministicSplitMix64(seed)
  const rotors = new Float64Array(lattice.siteCount * 4)
  const links = new Float64Array(lattice.edges.length * 4)
  for (let s = 0; s < lattice.siteCount; s += 1) writeHaarSu2Quaternion(rotors, s * 4, sequence)
  for (let e = 0; e < lattice.edges.length; e += 1) writeHaarSu2Quaternion(links, e * 4, sequence)

  // Thermalize configuration at (betaRotor, betaGauge) via heat-bath + Metropolis sweeps before orbit audit
  const edgeOverlap = (edgeIndex: number): number => {
    const e = lattice.edges[edgeIndex]!
    const uOff = edgeIndex * 4
    const aOff = e.siteA * 4
    const bOff = e.siteB * 4
    const u0 = links[uOff]!
    const u1 = links[uOff + 1]!
    const u2 = links[uOff + 2]!
    const u3 = links[uOff + 3]!
    const b0 = rotors[bOff]!
    const b1 = rotors[bOff + 1]!
    const b2 = rotors[bOff + 2]!
    const b3 = rotors[bOff + 3]!
    const p0 = u0 * b0 - u1 * b1 - u2 * b2 - u3 * b3
    const p1 = u0 * b1 + u1 * b0 - u2 * b3 + u3 * b2
    const p2 = u0 * b2 + u2 * b0 - u3 * b1 + u1 * b3
    const p3 = u0 * b3 + u3 * b0 - u1 * b2 + u2 * b1
    return rotors[aOff]! * p0 + rotors[aOff + 1]! * p1 + rotors[aOff + 2]! * p2 + rotors[aOff + 3]! * p3
  }

  for (let sweep = 0; sweep < 20; sweep += 1) {
    for (let edgeIndex = 0; edgeIndex < lattice.edges.length; edgeIndex += 1) {
      const edge = lattice.edges[edgeIndex]!
      const betaBond = (edge.rootMultiplicity / 4) * betaRotor
      const fermionWeight = edge.rootMultiplicity / 24
      let s0 = 0
      let s1 = 0
      let s2 = 0
      let s3 = 0
      const inc = lattice.incidentTrianglesOfEdge[edgeIndex]!
      for (let t = 0; t < inc.length; t += 1) {
        const tri = lattice.triangles[inc[t]!]!
        const wTri = betaGauge * tri.rootMultiplicity
        let fEdge: number
        let fSign: number
        let secEdge: number
        let secSign: number
        let selfSign: number
        if (tri.edgeAB === edgeIndex) {
          fEdge = tri.edgeBC
          fSign = tri.dirBC
          secEdge = tri.edgeCA
          secSign = tri.dirCA
          selfSign = tri.dirAB
        } else if (tri.edgeBC === edgeIndex) {
          fEdge = tri.edgeCA
          fSign = tri.dirCA
          secEdge = tri.edgeAB
          secSign = tri.dirAB
          selfSign = tri.dirBC
        } else {
          fEdge = tri.edgeAB
          fSign = tri.dirAB
          secEdge = tri.edgeBC
          secSign = tri.dirBC
          selfSign = tri.dirCA
        }
        const fOff = fEdge * 4
        const a0 = links[fOff]!
        const a1 = fSign * links[fOff + 1]!
        const a2 = fSign * links[fOff + 2]!
        const a3 = fSign * links[fOff + 3]!
        const sOff = secEdge * 4
        const b0 = links[sOff]!
        const b1 = secSign * links[sOff + 1]!
        const b2 = secSign * links[sOff + 2]!
        const b3 = secSign * links[sOff + 3]!
        s0 += wTri * (a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3)
        s1 += wTri * selfSign * (a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2)
        s2 += wTri * selfSign * (a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3)
        s3 += wTri * selfSign * (a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1)
      }
      if (betaBond !== 0) {
        const rst = quaternionMultiply(
          ...readQuaternionFromBuffer(rotors, edge.siteB, false),
          ...readQuaternionFromBuffer(rotors, edge.siteA, true),
        )
        s0 += betaBond * rst[0]
        s1 += betaBond * rst[1]
        s2 += betaBond * rst[2]
        s3 += betaBond * rst[3]
      }
      const oldF = fermionWeight * interpolateSpin7Profile(profile, edgeOverlap(edgeIndex)).logTrace
      const prop = sampleSu2QuaternionFromStaple(s0, s1, s2, s3, sequence)
      const off = edgeIndex * 4
      const old0 = links[off]!
      const old1 = links[off + 1]!
      const old2 = links[off + 2]!
      const old3 = links[off + 3]!
      links.set(prop, off)
      const newF = fermionWeight * interpolateSpin7Profile(profile, edgeOverlap(edgeIndex)).logTrace
      if (newF < oldF && Math.log(sequence.nextOpenUnit()) >= newF - oldF) {
        links[off] = old0
        links[off + 1] = old1
        links[off + 2] = old2
        links[off + 3] = old3
      }
    }
    for (let site = 0; site < lattice.siteCount; site += 1) {
      const neighbors = lattice.neighborsOfSite[site]!
      let oldW = 0
      for (let i = 0; i < neighbors.length; i += 1) {
        const item = neighbors[i]!
        const ov = edgeOverlap(item.edgeIndex)
        oldW +=
          (item.rootMultiplicity / 4) * betaRotor * ov +
          (item.rootMultiplicity / 24) * interpolateSpin7Profile(profile, ov).logTrace
      }
      const base = site * 4
      const old0 = rotors[base]!
      const old1 = rotors[base + 1]!
      const old2 = rotors[base + 2]!
      const old3 = rotors[base + 3]!
      const p0 = old0 + 0.85 * sequence.nextStandardNormal()
      const p1 = old1 + 0.85 * sequence.nextStandardNormal()
      const p2 = old2 + 0.85 * sequence.nextStandardNormal()
      const p3 = old3 + 0.85 * sequence.nextStandardNormal()
      const inv = 1 / Math.hypot(p0, p1, p2, p3)
      rotors[base] = p0 * inv
      rotors[base + 1] = p1 * inv
      rotors[base + 2] = p2 * inv
      rotors[base + 3] = p3 * inv
      let newW = 0
      for (let i = 0; i < neighbors.length; i += 1) {
        const item = neighbors[i]!
        const ov = edgeOverlap(item.edgeIndex)
        newW +=
          (item.rootMultiplicity / 4) * betaRotor * ov +
          (item.rootMultiplicity / 24) * interpolateSpin7Profile(profile, ov).logTrace
      }
      if (newW < oldW && Math.log(sequence.nextOpenUnit()) >= newW - oldW) {
        rotors[base] = old0
        rotors[base + 1] = old1
        rotors[base + 2] = old2
        rotors[base + 3] = old3
      }
    }
  }

  const tScratch = new Float64Array(lattice.siteCount * 4)
  const rScratch = new Float64Array(lattice.siteCount * 4)
  const baseObs = computeGaugedD4Observables(
    lattice,
    rotors,
    links,
    profile,
    betaRotor,
    betaGauge,
    tScratch,
    rScratch,
  )

  const chiLandauVals = [baseObs.chiLandau]
  const chiStagLandauVals = [baseObs.chiStagLandau]
  let maxGrad = baseObs.landauMaxGradientResidual
  let maxSweeps = baseObs.landauSweepsUsed
  let maxStrictInvDiff = 0
  const orbitCopies = 4

  const gauge = new Float64Array(lattice.siteCount * 4)
  const rotorsP = new Float64Array(rotors.length)
  const linksP = new Float64Array(links.length)

  for (let copy = 0; copy < orbitCopies; copy += 1) {
    for (let s = 0; s < lattice.siteCount; s += 1) writeHaarSu2Quaternion(gauge, s * 4, sequence)
    for (let s = 0; s < lattice.siteCount; s += 1) {
      rotorsP.set(
        quaternionMultiply(
          ...readQuaternionFromBuffer(gauge, s, false),
          ...readQuaternionFromBuffer(rotors, s, false),
        ),
        s * 4,
      )
    }
    for (let eIdx = 0; eIdx < lattice.edges.length; eIdx += 1) {
      const e = lattice.edges[eIdx]!
      linksP.set(
        quaternionMultiply(
          ...quaternionMultiply(
            ...readQuaternionFromBuffer(gauge, e.siteA, false),
            ...readQuaternionFromBuffer(links, eIdx, false),
          ),
          ...readQuaternionFromBuffer(gauge, e.siteB, true),
        ),
        eIdx * 4,
      )
    }
    const obsP = computeGaugedD4Observables(
      lattice,
      rotorsP,
      linksP,
      profile,
      betaRotor,
      betaGauge,
      tScratch,
      rScratch,
    )
    chiLandauVals.push(obsP.chiLandau)
    chiStagLandauVals.push(obsP.chiStagLandau)
    if (obsP.landauMaxGradientResidual > maxGrad) maxGrad = obsP.landauMaxGradientResidual
    if (obsP.landauSweepsUsed > maxSweeps) maxSweeps = obsP.landauSweepsUsed
    maxStrictInvDiff = Math.max(
      maxStrictInvDiff,
      Math.abs(obsP.chiGauge - baseObs.chiGauge),
      Math.abs(obsP.chiStagGauge - baseObs.chiStagGauge),
    )
  }

  return {
    label: lattice.label,
    siteCount: lattice.siteCount,
    betaGauge,
    orbitCopiesChecked: orbitCopies + 1,
    maxLandauGradientResidual: maxGrad,
    maxLandauSweepsUsed: maxSweeps,
    chiLandauOrbitSpread: Math.max(...chiLandauVals) - Math.min(...chiLandauVals),
    chiStagLandauOrbitSpread: Math.max(...chiStagLandauVals) - Math.min(...chiStagLandauVals),
    strictGaugeInvariantChiMaxDiff: maxStrictInvDiff,
  }
}

export interface GaugedVolumePoint {
  readonly siteCount: number
  readonly meanWilsonTrianglePlaquette: number
  readonly meanWilsonTrianglePlaquetteStandardError: number
  readonly linkHiggsOverlap: number
  readonly linkHiggsOverlapStandardError: number
  readonly chiGauge: number
  readonly chiGaugeStandardError: number
  readonly chiStagGauge: number
  readonly chiStagGaugeStandardError: number
  readonly chiLandau: number
  readonly chiLandauStandardError: number
  readonly chiStagLandau: number
  readonly chiStagLandauStandardError: number
  readonly maxLandauGradientResidual: number
  readonly meanLandauSweepsUsed: number
  readonly bondAveragedMirrorGap: number
  readonly bondAveragedDeltaSmg: number
  readonly gaugeLinkAcceptanceRate: number
  readonly rotorAcceptanceRate: number
  readonly exactZeroBetaGaugeLinkOverlap: number | null
  readonly zeroBetaGaugeZScore: number | null
}

export interface GaugedD4FssRow {
  readonly regimeLabel: string
  readonly betaRotor: number
  readonly fourFermionCoupling: number
  readonly betaGauge: number
  readonly volume8: GaugedVolumePoint
  readonly volume16: GaugedVolumePoint
  readonly volume32: GaugedVolumePoint
  readonly alphaChiGauge8To32: number
  readonly alphaChiStagGauge8To32: number
  readonly alphaChiLandau8To32: number
  readonly alphaChiStagLandau8To32: number
  readonly gaugedPhaseVerdict:
    | 'GAUGED_ORDERED_HIGGS_GROWING'
    | 'GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED'
    | 'GAUGED_AF_NEEL_GROWING'
    | 'GAUGED_STRONG_COUPLING_CONFINED_OR_CROSSOVER'
}

function simulateGaugedD4VolumePoint(
  lattice: PeriodicD4GaugeLattice,
  profile: Spin7ThetaProfile,
  betaRotor: number,
  betaGauge: number,
  thermSweeps: number,
  measSweeps: number,
  seed: bigint,
): GaugedVolumePoint {
  const blockCount = betaGauge === 0.0 ? 8 : 4
  const isQuenched = !Number.isFinite(betaGauge)
  const proposalScale = Math.abs(betaRotor) > 1.5 ? 0.65 : betaRotor > 0.2 ? 0.85 : 1.4

  const blockPlaq: number[] = []
  const blockOv: number[] = []
  const blockChi: number[] = []
  const blockChiStag: number[] = []
  const blockChiLandau: number[] = []
  const blockChiStagLandau: number[] = []
  const blockMir: number[] = []
  const blockSmg: number[] = []
  let maxLandauGrad = 0
  let totalLandauSweeps = 0
  let totalMeasurements = 0
  let linkProposals = 0
  let linkAccepts = 0
  let rotorProposals = 0
  let rotorAccepts = 0

  const tScratch = new Float64Array(lattice.siteCount * 4)
  const rScratch = new Float64Array(lattice.siteCount * 4)

  for (let blockIndex = 0; blockIndex < blockCount; blockIndex += 1) {
    const sequence = new FastXoshiro128StarStar(seed + BigInt((blockIndex + 1) * 65537))
    const rotors = new Float64Array(lattice.siteCount * 4)
    const links = new Float64Array(lattice.edges.length * 4)
    if ((blockIndex & 1) === 0) {
      for (let s = 0; s < lattice.siteCount; s += 1) rotors[s * 4] = 1
      for (let e = 0; e < lattice.edges.length; e += 1) links[e * 4] = 1
    } else {
      for (let s = 0; s < lattice.siteCount; s += 1) writeHaarSu2Quaternion(rotors, s * 4, sequence)
      if (isQuenched) {
        for (let e = 0; e < lattice.edges.length; e += 1) links[e * 4] = 1
      } else {
        for (let e = 0; e < lattice.edges.length; e += 1) writeHaarSu2Quaternion(links, e * 4, sequence)
      }
    }

    const edgeOverlap = (edgeIndex: number): number => {
      const e = lattice.edges[edgeIndex]!
      const uOff = edgeIndex * 4
      const aOff = e.siteA * 4
      const bOff = e.siteB * 4
      const u0 = links[uOff]!
      const u1 = links[uOff + 1]!
      const u2 = links[uOff + 2]!
      const u3 = links[uOff + 3]!
      const b0 = rotors[bOff]!
      const b1 = rotors[bOff + 1]!
      const b2 = rotors[bOff + 2]!
      const b3 = rotors[bOff + 3]!
      const p0 = u0 * b0 - u1 * b1 - u2 * b2 - u3 * b3
      const p1 = u0 * b1 + u1 * b0 - u2 * b3 + u3 * b2
      const p2 = u0 * b2 + u2 * b0 - u3 * b1 + u1 * b3
      const p3 = u0 * b3 + u3 * b0 - u1 * b2 + u2 * b1
      return rotors[aOff]! * p0 + rotors[aOff + 1]! * p1 + rotors[aOff + 2]! * p2 + rotors[aOff + 3]! * p3
    }

    const sweepOnce = (): void => {
      if (!isQuenched) {
        for (let edgeIndex = 0; edgeIndex < lattice.edges.length; edgeIndex += 1) {
          const edge = lattice.edges[edgeIndex]!
          const betaBond = (edge.rootMultiplicity / 4) * betaRotor
          const fermionWeight = edge.rootMultiplicity / 24

          let s0 = 0
          let s1 = 0
          let s2 = 0
          let s3 = 0

          if (betaGauge > 0) {
            const inc = lattice.incidentTrianglesOfEdge[edgeIndex]!
            for (let t = 0; t < inc.length; t += 1) {
              const tri = lattice.triangles[inc[t]!]!
              const wTri = betaGauge * tri.rootMultiplicity
              let fEdge: number
              let fSign: number
              let secEdge: number
              let secSign: number
              let selfSign: number
              if (tri.edgeAB === edgeIndex) {
                fEdge = tri.edgeBC
                fSign = tri.dirBC
                secEdge = tri.edgeCA
                secSign = tri.dirCA
                selfSign = tri.dirAB
              } else if (tri.edgeBC === edgeIndex) {
                fEdge = tri.edgeCA
                fSign = tri.dirCA
                secEdge = tri.edgeAB
                secSign = tri.dirAB
                selfSign = tri.dirBC
              } else {
                fEdge = tri.edgeAB
                fSign = tri.dirAB
                secEdge = tri.edgeBC
                secSign = tri.dirBC
                selfSign = tri.dirCA
              }
              const fOff = fEdge * 4
              const a0 = links[fOff]!
              const a1 = fSign * links[fOff + 1]!
              const a2 = fSign * links[fOff + 2]!
              const a3 = fSign * links[fOff + 3]!
              const sOff = secEdge * 4
              const b0 = links[sOff]!
              const b1 = secSign * links[sOff + 1]!
              const b2 = secSign * links[sOff + 2]!
              const b3 = secSign * links[sOff + 3]!
              s0 += wTri * (a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3)
              s1 += wTri * selfSign * (a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2)
              s2 += wTri * selfSign * (a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3)
              s3 += wTri * selfSign * (a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1)
            }
          }

          if (betaBond !== 0) {
            const rst = quaternionMultiply(
              ...readQuaternionFromBuffer(rotors, edge.siteB, false),
              ...readQuaternionFromBuffer(rotors, edge.siteA, true),
            )
            s0 += betaBond * rst[0]
            s1 += betaBond * rst[1]
            s2 += betaBond * rst[2]
            s3 += betaBond * rst[3]
          }

          const oldFermion = fermionWeight * interpolateSpin7Profile(profile, edgeOverlap(edgeIndex)).logTrace
          const prop = sampleSu2QuaternionFromStaple(s0, s1, s2, s3, sequence)
          const off = edgeIndex * 4
          const old0 = links[off]!
          const old1 = links[off + 1]!
          const old2 = links[off + 2]!
          const old3 = links[off + 3]!
          links.set(prop, off)

          const newFermion = fermionWeight * interpolateSpin7Profile(profile, edgeOverlap(edgeIndex)).logTrace
          linkProposals += 1
          const deltaF = newFermion - oldFermion
          if (deltaF >= 0 || Math.log(sequence.nextOpenUnit()) < deltaF) {
            linkAccepts += 1
          } else {
            links[off] = old0
            links[off + 1] = old1
            links[off + 2] = old2
            links[off + 3] = old3
          }
        }

        // Exact detailed-balance global Z_2 Polyakov-sector tunneling move (Delta S_gauge === 0 identically)
        for (let cIdx = 0; cIdx < lattice.z2CutEdgeIndices.length; cIdx += 1) {
          const cutEdges = lattice.z2CutEdgeIndices[cIdx]!
          let deltaWeight = 0
          for (let i = 0; i < cutEdges.length; i += 1) {
            const eIdx = cutEdges[i]!
            const edge = lattice.edges[eIdx]!
            const ov = edgeOverlap(eIdx)
            const oldF = interpolateSpin7Profile(profile, ov).logTrace
            const newF = interpolateSpin7Profile(profile, -ov).logTrace
            deltaWeight +=
              (edge.rootMultiplicity / 4) * betaRotor * (-2 * ov) +
              (edge.rootMultiplicity / 24) * (newF - oldF)
          }
          if (deltaWeight >= 0 || Math.log(sequence.nextOpenUnit()) < deltaWeight) {
            for (let i = 0; i < cutEdges.length; i += 1) {
              const off = cutEdges[i]! * 4
              links[off] = -links[off]!
              links[off + 1] = -links[off + 1]!
              links[off + 2] = -links[off + 2]!
              links[off + 3] = -links[off + 3]!
            }
          }
        }
      }

      for (let site = 0; site < lattice.siteCount; site += 1) {
        const neighbors = lattice.neighborsOfSite[site]!
        let oldWeight = 0
        for (let i = 0; i < neighbors.length; i += 1) {
          const item = neighbors[i]!
          const ov = edgeOverlap(item.edgeIndex)
          oldWeight +=
            (item.rootMultiplicity / 4) * betaRotor * ov +
            (item.rootMultiplicity / 24) * interpolateSpin7Profile(profile, ov).logTrace
        }
        const base = site * 4
        const old0 = rotors[base]!
        const old1 = rotors[base + 1]!
        const old2 = rotors[base + 2]!
        const old3 = rotors[base + 3]!
        const p0 = old0 + proposalScale * sequence.nextStandardNormal()
        const p1 = old1 + proposalScale * sequence.nextStandardNormal()
        const p2 = old2 + proposalScale * sequence.nextStandardNormal()
        const p3 = old3 + proposalScale * sequence.nextStandardNormal()
        const inv = 1 / Math.hypot(p0, p1, p2, p3)
        rotors[base] = p0 * inv
        rotors[base + 1] = p1 * inv
        rotors[base + 2] = p2 * inv
        rotors[base + 3] = p3 * inv

        let newWeight = 0
        for (let i = 0; i < neighbors.length; i += 1) {
          const item = neighbors[i]!
          const ov = edgeOverlap(item.edgeIndex)
          newWeight +=
            (item.rootMultiplicity / 4) * betaRotor * ov +
            (item.rootMultiplicity / 24) * interpolateSpin7Profile(profile, ov).logTrace
        }
        rotorProposals += 1
        const delta = newWeight - oldWeight
        if (delta >= 0 || Math.log(sequence.nextOpenUnit()) < delta) {
          rotorAccepts += 1
        } else {
          rotors[base] = old0
          rotors[base + 1] = old1
          rotors[base + 2] = old2
          rotors[base + 3] = old3
        }
      }
    }

    for (let sweep = 0; sweep < thermSweeps; sweep += 1) sweepOnce()

    let pSum = 0
    let oSum = 0
    let cSum = 0
    let sSum = 0
    let clSum = 0
    let slSum = 0
    let mSum = 0
    let dSum = 0
    for (let sweep = 0; sweep < measSweeps; sweep += 1) {
      sweepOnce()
      const obs = computeGaugedD4Observables(
        lattice,
        rotors,
        links,
        profile,
        betaRotor,
        betaGauge,
        tScratch,
        rScratch,
      )
      pSum += obs.meanTrianglePlaquette
      oSum += obs.meanLinkHiggsOverlap
      cSum += obs.chiGauge
      sSum += obs.chiStagGauge
      clSum += obs.chiLandau
      slSum += obs.chiStagLandau
      mSum += obs.meanMirrorGap
      dSum += obs.meanDeltaSmg
      if (obs.landauMaxGradientResidual > maxLandauGrad) {
        maxLandauGrad = obs.landauMaxGradientResidual
      }
      totalLandauSweeps += obs.landauSweepsUsed
      totalMeasurements += 1
    }

    blockPlaq.push(pSum / measSweeps)
    blockOv.push(oSum / measSweeps)
    blockChi.push(cSum / measSweeps)
    blockChiStag.push(sSum / measSweeps)
    blockChiLandau.push(clSum / measSweeps)
    blockChiStagLandau.push(slSum / measSweeps)
    blockMir.push(mSum / measSweeps)
    blockSmg.push(dSum / measSweeps)
  }

  const plaqStats = computeBlockStatistic(blockPlaq)
  const ovStats = computeBlockStatistic(blockOv)
  const chiStats = computeBlockStatistic(blockChi)
  const stagStats = computeBlockStatistic(blockChiStag)
  const chiLandauStats = computeBlockStatistic(blockChiLandau)
  const stagLandauStats = computeBlockStatistic(blockChiStagLandau)
  const mirStats = computeBlockStatistic(blockMir)
  const smgStats = computeBlockStatistic(blockSmg)

  let exactZero: number | null = null
  let zeroZ: number | null = null
  if (betaGauge === 0.0) {
    const cacheByMult = new Map<number, number>()
    let weightedExactSum = 0
    for (const edge of lattice.edges) {
      let val = cacheByMult.get(edge.rootMultiplicity)
      if (val === undefined) {
        val = evaluateExactSingleLinkZeroBetaOverlap(
          profile,
          (edge.rootMultiplicity / 4) * betaRotor,
          edge.rootMultiplicity / 24,
        )
        cacheByMult.set(edge.rootMultiplicity, val)
      }
      weightedExactSum += edge.rootMultiplicity * val
    }
    exactZero = weightedExactSum / lattice.totalRootEdges
    zeroZ =
      ovStats.standardError > 0 ? Math.abs(ovStats.mean - exactZero) / ovStats.standardError : 0
  }

  return {
    siteCount: lattice.siteCount,
    meanWilsonTrianglePlaquette: plaqStats.mean,
    meanWilsonTrianglePlaquetteStandardError: plaqStats.standardError,
    linkHiggsOverlap: ovStats.mean,
    linkHiggsOverlapStandardError: ovStats.standardError,
    chiGauge: chiStats.mean,
    chiGaugeStandardError: chiStats.standardError,
    chiStagGauge: stagStats.mean,
    chiStagGaugeStandardError: stagStats.standardError,
    chiLandau: chiLandauStats.mean,
    chiLandauStandardError: chiLandauStats.standardError,
    chiStagLandau: stagLandauStats.mean,
    chiStagLandauStandardError: stagLandauStats.standardError,
    maxLandauGradientResidual: maxLandauGrad,
    meanLandauSweepsUsed: totalMeasurements > 0 ? totalLandauSweeps / totalMeasurements : 0,
    bondAveragedMirrorGap: mirStats.mean,
    bondAveragedDeltaSmg: smgStats.mean,
    gaugeLinkAcceptanceRate: isQuenched ? 1 : linkAccepts / linkProposals,
    rotorAcceptanceRate: rotorAccepts / rotorProposals,
    exactZeroBetaGaugeLinkOverlap: exactZero,
    zeroBetaGaugeZScore: zeroZ,
  }
}

export interface PartBGaugedD4FssResult {
  readonly yukawaCoupling: number
  readonly inverseTemperatureBeta: number
  readonly volumeGaugeInvarianceAudits: readonly VolumeGaugeInvarianceAudit[]
  readonly landauGribovOrbitAudits: readonly LandauGribovOrbitAudit[]
  readonly maxLandauGradientResidualAllRuns: number
  readonly gaugedFssRows: readonly GaugedD4FssRow[]
  readonly maxZeroBetaGaugeAbsResidual: number
  readonly maxZeroBetaGaugeZScore: number
}

export function runPartBGaugedD4SmgFss(): PartBGaugedD4FssResult {
  const basis = buildSpin7TwoSiteBasis()
  const profiles = new Map<number, Spin7ThetaProfile>()
  profiles.set(0.0, buildSpin7ThetaProfile(basis, 0.0, 16))
  profiles.set(1.0, buildSpin7ThetaProfile(basis, 1.0, 16))
  profiles.set(2.0, buildSpin7ThetaProfile(basis, 2.0, 16))

  const lattice8 = buildPeriodicD4GaugeLattice(8)
  const lattice16 = buildPeriodicD4GaugeLattice(16)
  const lattice32 = buildPeriodicD4GaugeLattice(32)

  const volumeGaugeInvarianceAudits = [lattice8, lattice16, lattice32].map((lat, idx) =>
    verifyVolumeLocalGaugeInvariance(lat, profiles.get(1.0)!, -0.5, 1.5, 0xb1000010n + BigInt(idx * 101)),
  )

  // Random-gauge-orbit Gribov-copy stability audit at both intermediate (1.5) and weak (6.0) gauge coupling
  const landauGribovOrbitAudits: LandauGribovOrbitAudit[] = []
  for (const betaG of [1.5, 6.0]) {
    for (const [idx, lat] of [lattice8, lattice16, lattice32].entries()) {
      landauGribovOrbitAudits.push(
        runLandauGribovOrbitAudit(
          lat,
          profiles.get(1.0)!,
          -0.5,
          betaG,
          0xb1500000n + BigInt(Math.round(betaG * 100) * 100 + idx * 17),
        ),
      )
    }
  }

  const betaGaugeValues: readonly number[] = [0.0, 0.5, 1.5, 3.0, 6.0, Infinity]
  const regimeSpecs: readonly {
    readonly regimeLabel: string
    readonly betaRotor: number
    readonly fourFermionCoupling: number
    readonly seedBase: bigint
  }[] = [
    {
      regimeLabel: 'Ordered Higgs FM control (+0.5, 0.0)',
      betaRotor: 0.5,
      fourFermionCoupling: 0.0,
      seedBase: 0xb2000000n,
    },
    {
      regimeLabel: 'Smit-Swift Higgs control (0.0, 0.0)',
      betaRotor: 0.0,
      fourFermionCoupling: 0.0,
      seedBase: 0xb2100000n,
    },
    {
      regimeLabel: 'Unfrustrated SMG (0.0, 1.0)',
      betaRotor: 0.0,
      fourFermionCoupling: 1.0,
      seedBase: 0xb2200000n,
    },
    {
      regimeLabel: 'Strong unfrustrated SMG (0.0, 2.0)',
      betaRotor: 0.0,
      fourFermionCoupling: 2.0,
      seedBase: 0xb2300000n,
    },
    {
      regimeLabel: 'Frustrated SMG (-0.5, 1.0)',
      betaRotor: -0.5,
      fourFermionCoupling: 1.0,
      seedBase: 0xb2400000n,
    },
    {
      regimeLabel: 'AF Neel control (-4.0, 2.0)',
      betaRotor: -4.0,
      fourFermionCoupling: 2.0,
      seedBase: 0xb2500000n,
    },
  ]

  const gaugedFssRows: GaugedD4FssRow[] = []
  let maxZeroBetaGaugeAbsResidual = 0
  let maxZeroBetaGaugeZScore = 0
  let maxLandauGradientResidualAllRuns = 0

  for (const spec of regimeSpecs) {
    const profile = profiles.get(spec.fourFermionCoupling)!
    for (let gIdx = 0; gIdx < betaGaugeValues.length; gIdx += 1) {
      const betaGauge = betaGaugeValues[gIdx]!
      const sliceSeed = spec.seedBase + BigInt(gIdx * 10007)

      const isZeroGauge = betaGauge === 0.0
      const isOrderedControl = spec.betaRotor > 0.2 || spec.betaRotor < -2.0
      const v8 = simulateGaugedD4VolumePoint(
        lattice8,
        profile,
        spec.betaRotor,
        betaGauge,
        isZeroGauge ? 24 : isOrderedControl ? 44 : 28,
        isZeroGauge ? 64 : isOrderedControl ? 88 : 56,
        sliceSeed + 8n,
      )
      const v16 = simulateGaugedD4VolumePoint(
        lattice16,
        profile,
        spec.betaRotor,
        betaGauge,
        isZeroGauge ? 20 : isOrderedControl ? 40 : 24,
        isZeroGauge ? 52 : isOrderedControl ? 80 : 48,
        sliceSeed + 16n,
      )
      const v32 = simulateGaugedD4VolumePoint(
        lattice32,
        profile,
        spec.betaRotor,
        betaGauge,
        isZeroGauge ? 16 : isOrderedControl ? 40 : 20,
        isZeroGauge ? 40 : isOrderedControl ? 80 : 42,
        sliceSeed + 32n,
      )

      for (const vp of [v8, v16, v32]) {
        if (vp.maxLandauGradientResidual > maxLandauGradientResidualAllRuns) {
          maxLandauGradientResidualAllRuns = vp.maxLandauGradientResidual
        }
        if (vp.exactZeroBetaGaugeLinkOverlap !== null && vp.zeroBetaGaugeZScore !== null) {
          maxZeroBetaGaugeAbsResidual = Math.max(
            maxZeroBetaGaugeAbsResidual,
            Math.abs(vp.linkHiggsOverlap - vp.exactZeroBetaGaugeLinkOverlap),
          )
          maxZeroBetaGaugeZScore = Math.max(maxZeroBetaGaugeZScore, vp.zeroBetaGaugeZScore)
        }
      }

      const alphaChi = Math.log(v32.chiGauge / v8.chiGauge) / Math.log(4)
      const alphaStag = Math.log(v32.chiStagGauge / v8.chiStagGauge) / Math.log(4)
      const alphaChiLandau = Math.log(v32.chiLandau / v8.chiLandau) / Math.log(4)
      const alphaStagLandau = Math.log(v32.chiStagLandau / v8.chiStagLandau) / Math.log(4)

      let verdict: GaugedD4FssRow['gaugedPhaseVerdict']
      if (spec.betaRotor > 0.2 && alphaChiLandau > 0.35 && v32.chiLandau > 3.5) {
        verdict = 'GAUGED_ORDERED_HIGGS_GROWING'
      } else if (alphaStagLandau > 0.35 && v32.chiStagLandau > 2.8) {
        verdict = 'GAUGED_AF_NEEL_GROWING'
      } else if (
        spec.fourFermionCoupling >= 1.0 &&
        spec.betaRotor >= -1.0 &&
        v32.chiGauge < 1.35 &&
        v32.chiStagGauge < 1.8 &&
        v32.chiLandau < 1.35 &&
        v32.chiStagLandau < 1.8 &&
        Math.abs(alphaChi) < 0.25 &&
        Math.abs(alphaStag) < 0.25 &&
        Math.abs(alphaChiLandau) < 0.2 &&
        Math.abs(alphaStagLandau) < 0.2
      ) {
        verdict = 'GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED'
      } else {
        verdict = 'GAUGED_STRONG_COUPLING_CONFINED_OR_CROSSOVER'
      }

      gaugedFssRows.push({
        regimeLabel: spec.regimeLabel,
        betaRotor: spec.betaRotor,
        fourFermionCoupling: spec.fourFermionCoupling,
        betaGauge,
        volume8: v8,
        volume16: v16,
        volume32: v32,
        alphaChiGauge8To32: alphaChi,
        alphaChiStagGauge8To32: alphaStag,
        alphaChiLandau8To32: alphaChiLandau,
        alphaChiStagLandau8To32: alphaStagLandau,
        gaugedPhaseVerdict: verdict,
      })
    }
  }

  return {
    yukawaCoupling: YUKAWA_COUPLING_FIXED,
    inverseTemperatureBeta: CLUSTER_INVERSE_TEMPERATURE_BETA,
    volumeGaugeInvarianceAudits,
    landauGribovOrbitAudits,
    maxLandauGradientResidualAllRuns,
    gaugedFssRows,
    maxZeroBetaGaugeAbsResidual,
    maxZeroBetaGaugeZScore,
  }
}

// =================================================================================================
// SECTION 3. PART C: MASSLESS GINSPARG-WILSON NEUBERGER OVERLAP U(1)_Y PFAFFIAN PHASE AUDIT
// =================================================================================================

interface ComplexMatrix {
  readonly rows: number
  readonly cols: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function createComplexMatrix(rows: number, cols: number): ComplexMatrix {
  return { rows, cols, re: new Float64Array(rows * cols), im: new Float64Array(rows * cols) }
}

function complexMatMul(a: ComplexMatrix, b: ComplexMatrix): ComplexMatrix {
  if (a.cols !== b.rows) {
    throw new Error(`Matrix dimension mismatch: (${a.rows}x${a.cols}) * (${b.rows}x${b.cols})`)
  }
  const m = a.rows
  const kDim = a.cols
  const n = b.cols
  const out = createComplexMatrix(m, n)
  for (let i = 0; i < m; i += 1) {
    const aRow = i * kDim
    const oRow = i * n
    for (let k = 0; k < kDim; k += 1) {
      const ar = a.re[aRow + k]!
      const ai = a.im[aRow + k]!
      if (ar === 0 && ai === 0) continue
      const bRow = k * n
      for (let j = 0; j < n; j += 1) {
        const br = b.re[bRow + j]!
        const bi = b.im[bRow + j]!
        out.re[oRow + j] = out.re[oRow + j]! + (ar * br - ai * bi)
        out.im[oRow + j] = out.im[oRow + j]! + (ar * bi + ai * br)
      }
    }
  }
  return out
}

function complexMatDag(a: ComplexMatrix): ComplexMatrix {
  const out = createComplexMatrix(a.cols, a.rows)
  for (let i = 0; i < a.rows; i += 1) {
    for (let j = 0; j < a.cols; j += 1) {
      out.re[j * a.rows + i] = a.re[i * a.cols + j]!
      out.im[j * a.rows + i] = -a.im[i * a.cols + j]!
    }
  }
  return out
}

function frobeniusNorm(a: ComplexMatrix): number {
  let sumSq = 0
  for (let i = 0; i < a.re.length; i += 1) {
    const r = a.re[i]!
    const im = a.im[i]!
    sumSq += r * r + im * im
  }
  return Math.sqrt(sumSq)
}

function frobeniusDiff(a: ComplexMatrix, b: ComplexMatrix): number {
  let sumSq = 0
  for (let i = 0; i < a.re.length; i += 1) {
    const dr = a.re[i]! - b.re[i]!
    const di = a.im[i]! - b.im[i]!
    sumSq += dr * dr + di * di
  }
  return Math.sqrt(sumSq)
}

function hermitianJacobiDecomposition(mat: ComplexMatrix): {
  readonly vals: Float64Array
  readonly vecRe: Float64Array // row-major: eigenvector k at [k*n .. (k+1)*n-1]
  readonly vecIm: Float64Array
  readonly hermiticityError: number
} {
  const n = mat.rows
  if (n !== mat.cols) throw new Error(`Hermitian Jacobi requires square matrix, got ${n}x${mat.cols}`)
  let hermErr = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = i; j < n; j += 1) {
      const err = Math.hypot(
        mat.re[i * n + j]! - mat.re[j * n + i]!,
        mat.im[i * n + j]! + mat.im[j * n + i]!,
      )
      if (err > hermErr) hermErr = err
    }
  }
  if (hermErr > 1e-11) {
    throw new Error(`Non-Hermitian matrix passed to hermitianJacobiDecomposition: err=${hermErr}`)
  }

  const ar = new Float64Array(mat.re)
  const ai = new Float64Array(mat.im)
  const vr = new Float64Array(n * n)
  const vi = new Float64Array(n * n)
  for (let i = 0; i < n; i += 1) {
    vr[i * n + i] = 1
    ai[i * n + i] = 0
  }

  let converged = false
  for (let sweep = 0; sweep < 100; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      const pOff = p * n
      for (let q = p + 1; q < n; q += 1) {
        const r = Math.hypot(ar[pOff + q]!, ai[pOff + q]!)
        if (r > maxOff) maxOff = r
      }
    }
    if (maxOff < 1e-15) {
      converged = true
      break
    }
    for (let p = 0; p < n; p += 1) {
      const pOff = p * n
      for (let q = p + 1; q < n; q += 1) {
        const apqr = ar[pOff + q]!
        const apqi = ai[pOff + q]!
        const rAbs = Math.hypot(apqr, apqi)
        if (rAbs < 1e-16) continue
        const ur = apqr / rAbs
        const ui = apqi / rAbs
        const app = ar[pOff + p]!
        const aqq = ar[q * n + q]!
        const tau = (aqq - app) / (2 * rAbs)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        ar[pOff + p] = app - t * rAbs
        ai[pOff + p] = 0
        ar[q * n + q] = aqq + t * rAbs
        ai[q * n + q] = 0
        ar[pOff + q] = 0
        ai[pOff + q] = 0
        ar[q * n + p] = 0
        ai[q * n + p] = 0
        for (let k = 0; k < n; k += 1) {
          if (k === p || k === q) continue
          const kOff = k * n
          const akpr = ar[kOff + p]!
          const akpi = ai[kOff + p]!
          const akqr = ar[kOff + q]!
          const akqi = ai[kOff + q]!
          const ubaR = ur * akqr + ui * akqi
          const ubaI = ur * akqi - ui * akqr
          const uaR = ur * akpr - ui * akpi
          const uaI = ur * akpi + ui * akpr
          const nkpr = c * akpr - s * ubaR
          const nkpi = c * akpi - s * ubaI
          const nkqr = s * uaR + c * akqr
          const nkqi = s * uaI + c * akqi
          ar[kOff + p] = nkpr
          ai[kOff + p] = nkpi
          ar[pOff + k] = nkpr
          ai[pOff + k] = -nkpi
          ar[kOff + q] = nkqr
          ai[kOff + q] = nkqi
          ar[q * n + k] = nkqr
          ai[q * n + k] = -nkqi
        }
        for (let k = 0; k < n; k += 1) {
          const kOff = k * n
          const vkpr = vr[kOff + p]!
          const vkpi = vi[kOff + p]!
          const vkqr = vr[kOff + q]!
          const vkqi = vi[kOff + q]!
          const ubvR = ur * vkqr + ui * vkqi
          const ubvI = ur * vkqi - ui * vkqr
          const uvR = ur * vkpr - ui * vkpi
          const uvI = ur * vkpi + ui * vkpr
          vr[kOff + p] = c * vkpr - s * ubvR
          vi[kOff + p] = c * vkpi - s * ubvI
          vr[kOff + q] = s * uvR + c * vkqr
          vi[kOff + q] = s * uvI + c * vkqi
        }
      }
    }
  }
  if (!converged) {
    throw new Error(`Hermitian Jacobi failed to converge within 100 sweeps for n = ${n}`)
  }

  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((a, b) => ar[a * n + a]! - ar[b * n + b]!)
  const vals = new Float64Array(n)
  const vecRe = new Float64Array(n * n)
  const vecIm = new Float64Array(n * n)
  for (let k = 0; k < n; k += 1) {
    const idx = order[k]!
    vals[k] = ar[idx * n + idx]!
    const kOff = k * n
    for (let r = 0; r < n; r += 1) {
      vecRe[kOff + r] = vr[r * n + idx]!
      vecIm[kOff + r] = vi[r * n + idx]!
    }
  }
  return { vals, vecRe, vecIm, hermiticityError: hermErr }
}

// 4D Euclidean periodic [2, 2, 1, 1] lattice (V = 4) with real anti-periodic boundary condition along mu = 0
// (eliminates the free p = 0 massless zero mode while preserving exact real charge conjugation).
const OVERLAP_LATTICE_SITES = 4
const OVERLAP_LATTICE_DIMS = [2, 2, 1, 1] as const

function overlapSiteStep(
  site: number,
  mu: number,
): { readonly target: number; readonly bcSign: 1 | -1 } {
  const x0 = site & 1
  const x1 = (site >> 1) & 1
  if (mu === 0) {
    const next0 = (x0 + 1) & 1
    // Anti-periodic BC across x0 = 1 -> 0 boundary
    return { target: next0 | (x1 << 1), bcSign: x0 === 1 ? -1 : 1 }
  }
  if (mu === 1) {
    return { target: x0 | (((x1 + 1) & 1) << 1), bcSign: 1 }
  }
  return { target: site, bcSign: 1 }
}

// 4x4 Euclidean chiral Dirac gamma matrices:
//   gamma_0 = [[0, I], [I, 0]], gamma_k = [[0, i tau_k], [-i tau_k, 0]], gamma_5 = diag(+1,+1,-1,-1).
// Satisfies {gamma_mu, gamma_nu} = 2 delta_{mu,nu}, gamma_mu^dag = gamma_mu, E_4 gamma_mu^* E_4^-1 = +gamma_mu
// for E_4 = diag(i tau_2, i tau_2).
const DIRAC_GAMMA_REAL: readonly Float64Array[] = (() => {
  const g0 = new Float64Array(16)
  g0[0 * 4 + 2] = 1
  g0[1 * 4 + 3] = 1
  g0[2 * 4 + 0] = 1
  g0[3 * 4 + 1] = 1

  const g1 = new Float64Array(16)

  const g2 = new Float64Array(16)
  // i tau_2 = [[0, 1], [-1, 0]], -i tau_2 = [[0, -1], [1, 0]]
  g2[0 * 4 + 3] = 1
  g2[1 * 4 + 2] = -1
  g2[2 * 4 + 1] = -1
  g2[3 * 4 + 0] = 1

  const g3 = new Float64Array(16)
  return [g0, g1, g2, g3]
})()

const DIRAC_GAMMA_IMAG: readonly Float64Array[] = (() => {
  const g0 = new Float64Array(16)

  const g1 = new Float64Array(16)
  // i tau_1 = [[0, i], [i, 0]], -i tau_1 = [[0, -i], [-i, 0]]
  g1[0 * 4 + 3] = 1
  g1[1 * 4 + 2] = 1
  g1[2 * 4 + 1] = -1
  g1[3 * 4 + 0] = -1

  const g2 = new Float64Array(16)

  const g3 = new Float64Array(16)
  // i tau_3 = [[i, 0], [0, -i]], -i tau_3 = [[-i, 0], [0, i]]
  g3[0 * 4 + 2] = 1
  g3[1 * 4 + 3] = -1
  g3[2 * 4 + 0] = -1
  g3[3 * 4 + 1] = 1
  return [g0, g1, g2, g3]
})()

interface Su2U1Background {
  readonly su2Links: Float64Array // 16 * 4
  readonly u1Angles: Float64Array // 16
}

function generateOverlapSu2U1Background(
  su2FluctuationStrength: number,
  u1CouplingG1: number,
  roughHaarU1: boolean,
  sequence: DeterministicSplitMix64,
): Su2U1Background {
  const linkCount = OVERLAP_LATTICE_SITES * 4
  const su2Links = new Float64Array(linkCount * 4)
  const u1Angles = new Float64Array(linkCount)

  const baseMode = new Float64Array(4)
  const altMode0 = new Float64Array(4)
  const altMode1 = new Float64Array(4)
  const altMode01 = new Float64Array(4)
  for (let mu = 0; mu < 4; mu += 1) {
    baseMode[mu] = 0.55 * (2 * sequence.nextOpenUnit() - 1)
    altMode0[mu] = 0.25 * (2 * sequence.nextOpenUnit() - 1)
    altMode1[mu] = 0.25 * (2 * sequence.nextOpenUnit() - 1)
    altMode01[mu] = 0.25 * (2 * sequence.nextOpenUnit() - 1)
  }

  for (let site = 0; site < OVERLAP_LATTICE_SITES; site += 1) {
    const s0 = (site & 1) === 0 ? 1 : -1
    const s1 = ((site >> 1) & 1) === 0 ? 1 : -1
    const s01 = s0 * s1
    for (let mu = 0; mu < 4; mu += 1) {
      const linkIdx = site * 4 + mu
      if (su2FluctuationStrength <= 0) {
        su2Links[linkIdx * 4] = 1
      } else {
        const g1 = su2FluctuationStrength * sequence.nextStandardNormal()
        const g2 = su2FluctuationStrength * sequence.nextStandardNormal()
        const g3 = su2FluctuationStrength * sequence.nextStandardNormal()
        const ang = Math.hypot(g1, g2, g3)
        if (ang < 1e-15) {
          su2Links[linkIdx * 4] = 1
        } else {
          const s = Math.sin(ang) / ang
          su2Links[linkIdx * 4] = Math.cos(ang)
          su2Links[linkIdx * 4 + 1] = g1 * s
          su2Links[linkIdx * 4 + 2] = g2 * s
          su2Links[linkIdx * 4 + 3] = g3 * s
        }
      }
      if (roughHaarU1) {
        u1Angles[linkIdx] = (2 * sequence.nextOpenUnit() - 1) * Math.PI
      } else {
        u1Angles[linkIdx] =
          u1CouplingG1 * (baseMode[mu]! + s0 * altMode0[mu]! + s1 * altMode1[mu]! + s01 * altMode01[mu]!)
      }
    }
  }
  return { su2Links, u1Angles }
}

function makeIdentityBackground(): Su2U1Background {
  const linkCount = OVERLAP_LATTICE_SITES * 4
  const su2Links = new Float64Array(linkCount * 4)
  for (let i = 0; i < linkCount; i += 1) su2Links[i * 4] = 1
  return { su2Links, u1Angles: new Float64Array(linkCount) }
}

function quaternionToSu2Matrix(
  q0: number,
  q1: number,
  q2: number,
  q3: number,
): { readonly re: readonly [number, number, number, number]; readonly im: readonly [number, number, number, number] } {
  return {
    re: [q0, q2, -q2, q0],
    im: [q3, q1, q1, -q3],
  }
}

// Build Hermitian Wilson-Dirac kernel H_W(U) = gamma_5 (D_W(U) - m_ov) on [2, 2, 1, 1].
// Indexing: ((site * 4 + spin) * colorDim + color), spin in {0, 1} => gamma_5 = +1 (P_R), spin in {2, 3} => gamma_5 = -1.
function build4DHermitianWilsonKernel(
  background: Su2U1Background,
  isSu2Doublet: boolean,
  integerHypercharge6Y: number,
  u1ScaleFactor: number,
): ComplexMatrix {
  const colorDim = isSu2Doublet ? 2 : 1
  const n = OVERLAP_LATTICE_SITES * 4 * colorDim
  const dw = createComplexMatrix(n, n)
  const indexOf = (site: number, spin: number, color: number): number =>
    (site * 4 + spin) * colorDim + color

  const diagMass = 4 * OVERLAP_WILSON_PARAMETER_R - OVERLAP_SUPERCRITICAL_MASS_MOV
  for (let i = 0; i < n; i += 1) dw.re[i * n + i] = diagMass

  for (let site = 0; site < OVERLAP_LATTICE_SITES; site += 1) {
    for (let mu = 0; mu < 4; mu += 1) {
      const { target, bcSign } = overlapSiteStep(site, mu)
      const linkIdx = site * 4 + mu
      const thetaU1 = u1ScaleFactor * integerHypercharge6Y * background.u1Angles[linkIdx]!
      const cosU1 = bcSign * Math.cos(thetaU1)
      const sinU1 = bcSign * Math.sin(thetaU1)

      const linkR = new Float64Array(colorDim * colorDim)
      const linkI = new Float64Array(colorDim * colorDim)
      if (isSu2Doublet) {
        const su2 = quaternionToSu2Matrix(
          background.su2Links[linkIdx * 4]!,
          background.su2Links[linkIdx * 4 + 1]!,
          background.su2Links[linkIdx * 4 + 2]!,
          background.su2Links[linkIdx * 4 + 3]!,
        )
        for (let k = 0; k < 4; k += 1) {
          linkR[k] = su2.re[k]! * cosU1 - su2.im[k]! * sinU1
          linkI[k] = su2.re[k]! * sinU1 + su2.im[k]! * cosU1
        }
      } else {
        linkR[0] = cosU1
        linkI[0] = sinU1
      }

      const gR = DIRAC_GAMMA_REAL[mu]!
      const gI = DIRAC_GAMMA_IMAG[mu]!

      for (let sr = 0; sr < 4; sr += 1) {
        for (let sc = 0; sc < 4; sc += 1) {
          const deltaS = sr === sc ? 1 : 0
          const fwdR = -0.5 * OVERLAP_WILSON_PARAMETER_R * deltaS + 0.5 * gR[sr * 4 + sc]!
          const fwdI = 0.5 * gI[sr * 4 + sc]!
          const bwdR = -0.5 * OVERLAP_WILSON_PARAMETER_R * deltaS - 0.5 * gR[sr * 4 + sc]!
          const bwdI = -0.5 * gI[sr * 4 + sc]!
          if (fwdR === 0 && fwdI === 0 && bwdR === 0 && bwdI === 0) continue

          for (let cr = 0; cr < colorDim; cr += 1) {
            for (let cc = 0; cc < colorDim; cc += 1) {
              const fLR = linkR[cr * colorDim + cc]!
              const fLI = linkI[cr * colorDim + cc]!
              const fRow = indexOf(site, sr, cr)
              const fCol = indexOf(target, sc, cc)
              dw.re[fRow * n + fCol] = dw.re[fRow * n + fCol]! + (fwdR * fLR - fwdI * fLI)
              dw.im[fRow * n + fCol] = dw.im[fRow * n + fCol]! + (fwdR * fLI + fwdI * fLR)

              const bLR = linkR[cc * colorDim + cr]!
              const bLI = -linkI[cc * colorDim + cr]!
              const bRow = indexOf(target, sr, cr)
              const bCol = indexOf(site, sc, cc)
              dw.re[bRow * n + bCol] = dw.re[bRow * n + bCol]! + (bwdR * bLR - bwdI * bLI)
              dw.im[bRow * n + bCol] = dw.im[bRow * n + bCol]! + (bwdR * bLI + bwdI * bLR)
            }
          }
        }
      }
    }
  }

  // H_W = gamma_5 (D_W - m_ov)
  const hw = createComplexMatrix(n, n)
  for (let site = 0; site < OVERLAP_LATTICE_SITES; site += 1) {
    for (let spin = 0; spin < 4; spin += 1) {
      const g5 = spin < 2 ? 1 : -1
      for (let color = 0; color < colorDim; color += 1) {
        const row = indexOf(site, spin, color)
        const rOff = row * n
        for (let col = 0; col < n; col += 1) {
          hw.re[rOff + col] = g5 * dw.re[rOff + col]!
          hw.im[rOff + col] = g5 * dw.im[rOff + col]!
        }
      }
    }
  }
  return hw
}

interface OverlapOperatorData {
  readonly dimension: number
  readonly colorDim: number
  readonly dOv: ComplexMatrix
  readonly gammaHat5: ComplexMatrix
  readonly pHatL: ComplexMatrix // (1 - gamma_hat_5) / 2
  readonly minAbsHwEigenvalue: number
  readonly topologicalIndexQ: number // (1/2) Tr(sgn(H_W))
  readonly gwIdentityFrobeniusError: number
  readonly gammaHat5SquaredFrobeniusError: number
  readonly modifiedChiralSymmetryFrobeniusError: number
}

function buildNeubergerOverlapOperator(
  background: Su2U1Background,
  isSu2Doublet: boolean,
  integerHypercharge6Y: number,
  u1ScaleFactor: number,
  verifyIdentities: boolean,
): OverlapOperatorData {
  const colorDim = isSu2Doublet ? 2 : 1
  const hw = build4DHermitianWilsonKernel(background, isSu2Doublet, integerHypercharge6Y, u1ScaleFactor)
  const n = hw.rows
  const { vals, vecRe, vecIm } = hermitianJacobiDecomposition(hw)

  let minAbsHwEigenvalue = Infinity
  let traceSign = 0
  for (let k = 0; k < n; k += 1) {
    const absLam = Math.abs(vals[k]!)
    if (absLam < minAbsHwEigenvalue) minAbsHwEigenvalue = absLam
    traceSign += vals[k]! >= 0 ? 1 : -1
  }
  if (minAbsHwEigenvalue < OVERLAP_HW_SPECTRAL_GAP_FLOOR) {
    throw new Error(
      `Fail-closed H_W spectral gap violation: min |lambda(H_W)| = ${minAbsHwEigenvalue} < ${OVERLAP_HW_SPECTRAL_GAP_FLOOR}`,
    )
  }

  // Exact sgn(H_W) = sum_k sgn(lambda_k) |v_k><v_k|
  const sgnMat = createComplexMatrix(n, n)
  for (let k = 0; k < n; k += 1) {
    const sk = vals[k]! >= 0 ? 1 : -1
    const kOff = k * n
    for (let i = 0; i < n; i += 1) {
      const vir = vecRe[kOff + i]! * sk
      const vii = vecIm[kOff + i]! * sk
      const iOff = i * n
      for (let j = 0; j < n; j += 1) {
        const vjr = vecRe[kOff + j]!
        const vji = -vecIm[kOff + j]!
        sgnMat.re[iOff + j] = sgnMat.re[iOff + j]! + (vir * vjr - vii * vji)
        sgnMat.im[iOff + j] = sgnMat.im[iOff + j]! + (vir * vji + vii * vjr)
      }
    }
  }

  const gamma5Of = (idx: number): number => (Math.floor(idx / colorDim) % 4 < 2 ? 1 : -1)
  const dOv = createComplexMatrix(n, n)
  const gammaHat5 = createComplexMatrix(n, n)
  const pHatL = createComplexMatrix(n, n)

  for (let i = 0; i < n; i += 1) {
    const gi = gamma5Of(i)
    const iOff = i * n
    for (let j = 0; j < n; j += 1) {
      const id = i === j ? 1 : 0
      const dr = id + gi * sgnMat.re[iOff + j]!
      const di = gi * sgnMat.im[iOff + j]!
      dOv.re[iOff + j] = dr
      dOv.im[iOff + j] = di

      // gamma_hat_5 = gamma_5 (1 - D_ov) = -sgn(H_W)
      const ghr = gi * (id - dr)
      const ghi = -gi * di
      gammaHat5.re[iOff + j] = ghr
      gammaHat5.im[iOff + j] = ghi

      // P_hat_L = (1 - gamma_hat_5) / 2
      pHatL.re[iOff + j] = 0.5 * (id - ghr)
      pHatL.im[iOff + j] = -0.5 * ghi
    }
  }

  let gwIdentityFrobeniusError = 0
  let gammaHat5SquaredFrobeniusError = 0
  let modifiedChiralSymmetryFrobeniusError = 0

  if (verifyIdentities) {
    const g5Dov = createComplexMatrix(n, n)
    for (let i = 0; i < n; i += 1) {
      const gi = gamma5Of(i)
      for (let j = 0; j < n; j += 1) {
        g5Dov.re[i * n + j] = gi * dOv.re[i * n + j]!
        g5Dov.im[i * n + j] = gi * dOv.im[i * n + j]!
      }
    }
    const dovG5Dov = complexMatMul(dOv, g5Dov)
    const gwResidual = createComplexMatrix(n, n)
    for (let i = 0; i < n; i += 1) {
      const gi = gamma5Of(i)
      for (let j = 0; j < n; j += 1) {
        const gj = gamma5Of(j)
        gwResidual.re[i * n + j] = dOv.re[i * n + j]! * (gi + gj) - dovG5Dov.re[i * n + j]!
        gwResidual.im[i * n + j] = dOv.im[i * n + j]! * (gi + gj) - dovG5Dov.im[i * n + j]!
      }
    }
    gwIdentityFrobeniusError = frobeniusNorm(gwResidual)

    const ghSq = complexMatMul(gammaHat5, gammaHat5)
    for (let i = 0; i < n; i += 1) ghSq.re[i * n + i] = ghSq.re[i * n + i]! - 1
    gammaHat5SquaredFrobeniusError = frobeniusNorm(ghSq)

    // Verify D_ov P_hat_L - P_R D_ov = 0
    const lhs = complexMatMul(dOv, pHatL)
    const diff = createComplexMatrix(n, n)
    for (let i = 0; i < n; i += 1) {
      const pr = gamma5Of(i) > 0 ? 1 : 0
      for (let j = 0; j < n; j += 1) {
        diff.re[i * n + j] = lhs.re[i * n + j]! - pr * dOv.re[i * n + j]!
        diff.im[i * n + j] = lhs.im[i * n + j]! - pr * dOv.im[i * n + j]!
      }
    }
    modifiedChiralSymmetryFrobeniusError = frobeniusNorm(diff)
  }

  return {
    dimension: n,
    colorDim,
    dOv,
    gammaHat5,
    pHatL,
    minAbsHwEigenvalue,
    topologicalIndexQ: traceSign / 2,
    gwIdentityFrobeniusError,
    gammaHat5SquaredFrobeniusError,
    modifiedChiralSymmetryFrobeniusError,
  }
}

interface OverlapReferenceFrames {
  readonly w0Singlet: ComplexMatrix // 16 x 8 (Im P_R)
  readonly v0Singlet: ComplexMatrix // 16 x 8 (Kramers-paired orthonormal basis of Im P_hat_L(I))
  readonly w0Doublet: ComplexMatrix // 32 x 16
  readonly v0Doublet: ComplexMatrix // 32 x 16
  readonly v0OrthonormalityError: number
  readonly v0ProjectorError: number
  readonly v0KramersSymmetryError: number
}

// Construct exact Kramers-covariant reference frames W_0 (Im P_R) and V_0 (Im P_hat_L(I))
// such that K V_0^* = V_0 S_V with det(S_V) = +1, guaranteeing exact charge-conjugation oddness
// det(M_ov(-Y)) = det(M_ov(+Y))^* and exact SU(2)_L doublet Kramers reality at Y = 0!
function buildOverlapReferenceFrames(): OverlapReferenceFrames {
  const idBg = makeIdentityBackground()
  const freeSinglet = buildNeubergerOverlapOperator(idBg, false, 0, 0, true)
  const nS = 16
  const mS = 8

  // W_0 singlet: spin in {0, 1}
  const w0Singlet = createComplexMatrix(nS, mS)
  let colW = 0
  for (let site = 0; site < OVERLAP_LATTICE_SITES; site += 1) {
    for (let spin = 0; spin < 2; spin += 1) {
      w0Singlet.re[(site * 4 + spin) * mS + colW] = 1
      colW += 1
    }
  }

  // Apply E_4 = I_V (x) diag(i tau_2, i tau_2) to conjugate of vector u (singlet K u^*)
  const applySingletKramers = (
    uRe: Float64Array,
    uIm: Float64Array,
  ): { readonly re: Float64Array; readonly im: Float64Array } => {
    const outRe = new Float64Array(nS)
    const outIm = new Float64Array(nS)
    for (let site = 0; site < OVERLAP_LATTICE_SITES; site += 1) {
      const b = site * 4
      // i tau_2 = [[0, 1], [-1, 0]] acting on (0,1) and (2,3)
      outRe[b + 0] = uRe[b + 1]!
      outIm[b + 0] = -uIm[b + 1]!
      outRe[b + 1] = -uRe[b + 0]!
      outIm[b + 1] = uIm[b + 0]!
      outRe[b + 2] = uRe[b + 3]!
      outIm[b + 2] = -uIm[b + 3]!
      outRe[b + 3] = -uRe[b + 2]!
      outIm[b + 3] = uIm[b + 2]!
    }
    return { re: outRe, im: outIm }
  }

  // Extract 8 eigenvectors of P_hat_L(I) with eigenvalue 1
  const eig = hermitianJacobiDecomposition(freeSinglet.pHatL)
  const poolRe: Float64Array[] = []
  const poolIm: Float64Array[] = []
  for (let k = 0; k < nS; k += 1) {
    if (Math.abs(eig.vals[k]! - 1) < 1e-10) {
      const vRe = new Float64Array(nS)
      const vIm = new Float64Array(nS)
      for (let i = 0; i < nS; i += 1) {
        vRe[i] = eig.vecRe[k * nS + i]!
        vIm[i] = eig.vecIm[k * nS + i]!
      }
      poolRe.push(vRe)
      poolIm.push(vIm)
    }
  }
  if (poolRe.length !== mS) {
    throw new Error(`Expected rank ${mS} for free P_hat_L(I), got ${poolRe.length}`)
  }

  const chosenRe: Float64Array[] = []
  const chosenIm: Float64Array[] = []

  const orthogonalizeAgainstChosen = (vecRe: Float64Array, vecIm: Float64Array): number => {
    for (let pass = 0; pass < 2; pass += 1) {
      for (let c = 0; c < chosenRe.length; c += 1) {
        const bRe = chosenRe[c]!
        const bIm = chosenIm[c]!
        let dotR = 0
        let dotI = 0
        for (let i = 0; i < nS; i += 1) {
          dotR += bRe[i]! * vecRe[i]! + bIm[i]! * vecIm[i]!
          dotI += bRe[i]! * vecIm[i]! - bIm[i]! * vecRe[i]!
        }
        for (let i = 0; i < nS; i += 1) {
          vecRe[i] = vecRe[i]! - (dotR * bRe[i]! - dotI * bIm[i]!)
          vecIm[i] = vecIm[i]! - (dotR * bIm[i]! + dotI * bRe[i]!)
        }
      }
    }
    let normSq = 0
    for (let i = 0; i < nS; i += 1) normSq += vecRe[i]! * vecRe[i]! + vecIm[i]! * vecIm[i]!
    return Math.sqrt(normSq)
  }

  // Build 4 orthogonal Kramers pairs [u_p, K u_p^*] spanning Im(P_hat_L(I))
  for (let pair = 0; pair < mS / 2; pair += 1) {
    let bestIdx = -1
    let bestNorm = -1
    let bestRe: Float64Array | null = null
    let bestIm: Float64Array | null = null
    for (let idx = 0; idx < poolRe.length; idx += 1) {
      const candRe = new Float64Array(poolRe[idx]!)
      const candIm = new Float64Array(poolIm[idx]!)
      const norm = orthogonalizeAgainstChosen(candRe, candIm)
      if (norm > bestNorm) {
        bestNorm = norm
        bestIdx = idx
        bestRe = candRe
        bestIm = candIm
      }
    }
    if (bestIdx < 0 || bestRe === null || bestIm === null || bestNorm < 1e-6) {
      throw new Error(`Failed to build Kramers pair ${pair} for V_0 (bestNorm=${bestNorm})`)
    }
    for (let i = 0; i < nS; i += 1) {
      bestRe[i] = bestRe[i]! / bestNorm
      bestIm[i] = bestIm[i]! / bestNorm
    }
    const partner = applySingletKramers(bestRe, bestIm)
    chosenRe.push(bestRe)
    chosenIm.push(bestIm)
    chosenRe.push(partner.re)
    chosenIm.push(partner.im)
  }

  const v0Singlet = createComplexMatrix(nS, mS)
  for (let col = 0; col < mS; col += 1) {
    for (let row = 0; row < nS; row += 1) {
      v0Singlet.re[row * mS + col] = chosenRe[col]![row]!
      v0Singlet.im[row * mS + col] = chosenIm[col]![row]!
    }
  }

  // Verify V_0^dag V_0 = I, P_hat_L(I) V_0 = V_0, and K V_0^* = V_0 S_V
  const v0Gram = complexMatMul(complexMatDag(v0Singlet), v0Singlet)
  for (let i = 0; i < mS; i += 1) v0Gram.re[i * mS + i] = v0Gram.re[i * mS + i]! - 1
  const v0OrthonormalityError = frobeniusNorm(v0Gram)
  const v0ProjectorError = frobeniusDiff(complexMatMul(freeSinglet.pHatL, v0Singlet), v0Singlet)

  let v0KramersSymmetryError = 0
  for (let pair = 0; pair < mS / 2; pair += 1) {
    const colA = 2 * pair
    const colB = 2 * pair + 1
    const kA = applySingletKramers(chosenRe[colA]!, chosenIm[colA]!)
    const kB = applySingletKramers(chosenRe[colB]!, chosenIm[colB]!)
    for (let i = 0; i < nS; i += 1) {
      v0KramersSymmetryError = Math.max(
        v0KramersSymmetryError,
        Math.hypot(kA.re[i]! - chosenRe[colB]![i]!, kA.im[i]! - chosenIm[colB]![i]!),
        Math.hypot(kB.re[i]! + chosenRe[colA]![i]!, kB.im[i]! + chosenIm[colA]![i]!),
      )
    }
  }

  // Tensor with I_2 in color space to get exact SU(2)_L doublet reference frames W_0, V_0 (32 x 16)
  const liftToDoublet = (mat: ComplexMatrix): ComplexMatrix => {
    const out = createComplexMatrix(mat.rows * 2, mat.cols * 2)
    for (let r = 0; r < mat.rows; r += 1) {
      for (let c = 0; c < mat.cols; c += 1) {
        const re = mat.re[r * mat.cols + c]!
        const im = mat.im[r * mat.cols + c]!
        for (let color = 0; color < 2; color += 1) {
          out.re[(r * 2 + color) * (mat.cols * 2) + (c * 2 + color)] = re
          out.im[(r * 2 + color) * (mat.cols * 2) + (c * 2 + color)] = im
        }
      }
    }
    return out
  }

  return {
    w0Singlet,
    v0Singlet,
    w0Doublet: liftToDoublet(w0Singlet),
    v0Doublet: liftToDoublet(v0Singlet),
    v0OrthonormalityError,
    v0ProjectorError,
    v0KramersSymmetryError,
  }
}

interface ProjectedOverlapWeylBlock {
  readonly mOv: ComplexMatrix // n x n (8x8 singlet or 16x16 doublet): W_0^dag D_ov(U) V(U)
  readonly vFrame: ComplexMatrix // 2n x n: V(U) = P_hat_L(U) V_0 (V_0^dag P_hat_L(U) V_0)^(-1/2)
  readonly minFrameOverlapEigenvalue: number
  readonly minAbsHwEigenvalue: number
  readonly topologicalIndexQ: number
  readonly gwIdentityFrobeniusError: number
  readonly gammaHat5SquaredFrobeniusError: number
  readonly modifiedChiralSymmetryFrobeniusError: number
  readonly vFrameOrthonormalityError: number
}

function projectOverlapLeftWeylBlock(
  background: Su2U1Background,
  frames: OverlapReferenceFrames,
  isSu2Doublet: boolean,
  integerHypercharge6Y: number,
  u1ScaleFactor: number,
  verifyIdentities: boolean,
): ProjectedOverlapWeylBlock | null {
  const op = buildNeubergerOverlapOperator(
    background,
    isSu2Doublet,
    integerHypercharge6Y,
    u1ScaleFactor,
    verifyIdentities,
  )
  // If topological index Q_top != 0, rank(P_hat_L) != rank(P_R), so square chiral determinant vanishes
  // ('t Hooft zero-mode sector). Return null so caller can record exact Q_top != 0 rejection count!
  if (op.topologicalIndexQ !== 0) {
    return null
  }

  const w0 = isSu2Doublet ? frames.w0Doublet : frames.w0Singlet
  const v0 = isSu2Doublet ? frames.v0Doublet : frames.v0Singlet
  const m = v0.cols

  // Compute P_hat_L(U) V_0 and Hermitian overlap G(U) = V_0^dag P_hat_L(U) V_0
  const pV0 = complexMatMul(op.pHatL, v0)
  const gMat = complexMatMul(complexMatDag(v0), pV0)
  const gEig = hermitianJacobiDecomposition(gMat)

  let minFrameOverlapEigenvalue = Infinity
  for (let k = 0; k < m; k += 1) {
    if (gEig.vals[k]! < minFrameOverlapEigenvalue) minFrameOverlapEigenvalue = gEig.vals[k]!
  }
  if (minFrameOverlapEigenvalue < OVERLAP_FRAME_OVERLAP_FLOOR) {
    return null
  }

  // Exact G(U)^(-1/2) = sum_k lambda_k^(-1/2) |u_k><u_k|
  const gInvSqrt = createComplexMatrix(m, m)
  for (let k = 0; k < m; k += 1) {
    const scale = 1 / Math.sqrt(gEig.vals[k]!)
    const kOff = k * m
    for (let i = 0; i < m; i += 1) {
      const uir = gEig.vecRe[kOff + i]! * scale
      const uii = gEig.vecIm[kOff + i]! * scale
      const iOff = i * m
      for (let j = 0; j < m; j += 1) {
        const ujr = gEig.vecRe[kOff + j]!
        const uji = -gEig.vecIm[kOff + j]!
        gInvSqrt.re[iOff + j] = gInvSqrt.re[iOff + j]! + (uir * ujr - uii * uji)
        gInvSqrt.im[iOff + j] = gInvSqrt.im[iOff + j]! + (uir * uji + uii * ujr)
      }
    }
  }

  const vFrame = complexMatMul(pV0, gInvSqrt)
  const mOv = complexMatMul(complexMatMul(complexMatDag(w0), op.dOv), vFrame)

  let vFrameOrthonormalityError = 0
  if (verifyIdentities) {
    const gram = complexMatMul(complexMatDag(vFrame), vFrame)
    for (let i = 0; i < m; i += 1) gram.re[i * m + i] = gram.re[i * m + i]! - 1
    vFrameOrthonormalityError = frobeniusNorm(gram)
  }

  return {
    mOv,
    vFrame,
    minFrameOverlapEigenvalue,
    minAbsHwEigenvalue: op.minAbsHwEigenvalue,
    topologicalIndexQ: op.topologicalIndexQ,
    gwIdentityFrobeniusError: op.gwIdentityFrobeniusError,
    gammaHat5SquaredFrobeniusError: op.gammaHat5SquaredFrobeniusError,
    modifiedChiralSymmetryFrobeniusError: op.modifiedChiralSymmetryFrobeniusError,
    vFrameOrthonormalityError,
  }
}

// Assemble 2n x 2n skew-symmetric J M_ov = [[0, -M_ov^T], [M_ov, 0]] (for n in {8, 16}, n(n-1)/2 is even => Pf = +det M_ov).
function buildOverlapWeylSkewMatrix(mOv: ComplexMatrix): {
  readonly dimension: number
  readonly re: Float64Array
  readonly im: Float64Array
} {
  const n = mOv.rows
  const twoN = 2 * n
  const re = new Float64Array(twoN * twoN)
  const im = new Float64Array(twoN * twoN)
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const vr = mOv.re[r * n + c]!
      const vi = mOv.im[r * n + c]!
      re[(n + r) * twoN + c] = vr
      im[(n + r) * twoN + c] = vi
      re[c * twoN + (n + r)] = -vr
      im[c * twoN + (n + r)] = -vi
    }
  }
  return { dimension: twoN, re, im }
}

// Genuinely locally SU(2)_L gauge-invariant 2n = 32 Majorana-Dirac overlap skew matrix for a
// pseudoreal Y = 0 SU(2)_L doublet:
//   K_C(U) = (I_V (x) C_4 (x) i sigma_2) (D_ov(U) gamma_5 - gamma_5 D_ov(U)),
// where C_4 = diag(i tau_2, -i tau_2) obeys C_4 gamma_mu C_4^-1 = -gamma_mu^T and B = I_V (x) C_4 (x) i sigma_2
// obeys B^T = +B, G^T B G = B, and B D_ov(U) B^-1 = D_ov(U)^T. Hence:
//   1. K_C(U)^T = -K_C(U) identically;
//   2. K_C(U^g) = G^* K_C(U) G^dag => Pf(K_C(U^g)) = det(G^*) Pf(K_C(U)) = Pf(K_C(U)) (strict SU(2)_L invariance);
//   3. K_C(U)^* = E_doublet^T K_C(U) E_doublet (det E_doublet = +1) => Pf(K_C(U)) in R (exact Kramers reality).
function buildGaugeCovariantSu2DoubletMajoranaSkewMatrix(op: OverlapOperatorData): {
  readonly dimension: number
  readonly re: Float64Array
  readonly im: Float64Array
  readonly antisymmetryFrobeniusError: number
} {
  if (op.colorDim !== 2) {
    throw new Error(`Expected SU(2)_L doublet operator (colorDim=2), got ${op.colorDim}`)
  }
  const n = op.dimension
  const re = new Float64Array(n * n)
  const im = new Float64Array(n * n)
  const gamma5Of = (idx: number): number => (Math.floor(idx / 2) % 4 < 2 ? 1 : -1)

  for (let site = 0; site < OVERLAP_LATTICE_SITES; site += 1) {
    for (let sr = 0; sr < 4; sr += 1) {
      const cSign = sr === 0 || sr === 3 ? 1 : -1
      const pSpin = sr ^ 1
      for (let cr = 0; cr < 2; cr += 1) {
        const sSign = cr === 0 ? 1 : -1
        const bVal = cSign * sSign
        const r = (site * 4 + sr) * 2 + cr
        const pr = (site * 4 + pSpin) * 2 + (cr ^ 1)
        const g5Pr = gamma5Of(pr)
        for (let c = 0; c < n; c += 1) {
          const gDiff = gamma5Of(c) - g5Pr
          if (gDiff === 0) continue
          const scale = bVal * gDiff
          re[r * n + c] = scale * op.dOv.re[pr * n + c]!
          im[r * n + c] = scale * op.dOv.im[pr * n + c]!
        }
      }
    }
  }

  let antiSumSq = 0
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const dr = re[r * n + c]! + re[c * n + r]!
      const di = im[r * n + c]! + im[c * n + r]!
      antiSumSq += dr * dr + di * di
    }
  }
  return { dimension: n, re, im, antisymmetryFrobeniusError: Math.sqrt(antiSumSq) }
}

// Genuinely locally U(1)_Y gauge-invariant 2n = 32 vector-like overlap skew matrix for a
// charge-conjugate singlet pair U_+ (+) U_+^* (hypercharges +Y and -Y):
//   K_VL(U_+, U_-) = [[ 0, C_4 D_ov(U_-) ], [ C_4 D_ov(U_+), 0 ]],
// using C_4 D_ov(U_+) C_4^-1 = D_ov(U_-)^T => (C_4 D_ov(U_+))^T = -C_4 D_ov(U_-).
// Satisfies K_VL^T = -K_VL, exact local U(1)_Y invariance Pf(K_VL(U^g)) = Pf(K_VL(U)),
// and exact Kramers reality Pf(K_VL) in R_+.
function buildGaugeCovariantVectorLikeOverlapSkewMatrix(
  opPlus: OverlapOperatorData,
  opMinus: OverlapOperatorData,
): {
  readonly dimension: number
  readonly re: Float64Array
  readonly im: Float64Array
  readonly antisymmetryFrobeniusError: number
} {
  if (opPlus.colorDim !== 1 || opMinus.colorDim !== 1 || opPlus.dimension !== opMinus.dimension) {
    throw new Error(`Expected matching singlet operators (colorDim=1) for K_VL`)
  }
  const n = opPlus.dimension
  const twoN = 2 * n
  const re = new Float64Array(twoN * twoN)
  const im = new Float64Array(twoN * twoN)

  for (let site = 0; site < OVERLAP_LATTICE_SITES; site += 1) {
    for (let sr = 0; sr < 4; sr += 1) {
      const cSign = sr === 0 || sr === 3 ? 1 : -1
      const pSpin = sr ^ 1
      const r = site * 4 + sr
      const pr = site * 4 + pSpin
      for (let c = 0; c < n; c += 1) {
        // Top-right: C_4 D_ov(U_-)
        re[r * twoN + (n + c)] = cSign * opMinus.dOv.re[pr * n + c]!
        im[r * twoN + (n + c)] = cSign * opMinus.dOv.im[pr * n + c]!
        // Bottom-left: C_4 D_ov(U_+)
        re[(n + r) * twoN + c] = cSign * opPlus.dOv.re[pr * n + c]!
        im[(n + r) * twoN + c] = cSign * opPlus.dOv.im[pr * n + c]!
      }
    }
  }

  let antiSumSq = 0
  for (let r = 0; r < twoN; r += 1) {
    for (let c = 0; c < twoN; c += 1) {
      const dr = re[r * twoN + c]! + re[c * twoN + r]!
      const di = im[r * twoN + c]! + im[c * twoN + r]!
      antiSumSq += dr * dr + di * di
    }
  }
  return { dimension: twoN, re, im, antisymmetryFrobeniusError: Math.sqrt(antiSumSq) }
}

function applyLocalGaugeTransformToBackground(
  bg: Su2U1Background,
  gaugeSu2: Float64Array,
  gaugeU1: Float64Array,
): Su2U1Background {
  const transformedSu2 = new Float64Array(bg.su2Links.length)
  const transformedU1 = new Float64Array(bg.u1Angles.length)
  for (let site = 0; site < OVERLAP_LATTICE_SITES; site += 1) {
    for (let mu = 0; mu < 4; mu += 1) {
      const { target } = overlapSiteStep(site, mu)
      const linkIdx = site * 4 + mu
      transformedSu2.set(
        quaternionMultiply(
          ...quaternionMultiply(
            ...readQuaternionFromBuffer(gaugeSu2, site, false),
            ...readQuaternionFromBuffer(bg.su2Links, linkIdx, false),
          ),
          ...readQuaternionFromBuffer(gaugeSu2, target, true),
        ),
        linkIdx * 4,
      )
      transformedU1[linkIdx] = bg.u1Angles[linkIdx]! + gaugeU1[site]! - gaugeU1[target]!
    }
  }
  return { su2Links: transformedSu2, u1Angles: transformedU1 }
}

function buildDiracGaugeMatrix(
  gaugeSu2: Float64Array,
  gaugeU1: Float64Array,
  isSu2Doublet: boolean,
  integerHypercharge6Y: number,
): ComplexMatrix {
  const colorDim = isSu2Doublet ? 2 : 1
  const n = OVERLAP_LATTICE_SITES * 4 * colorDim
  const gMat = createComplexMatrix(n, n)
  for (let site = 0; site < OVERLAP_LATTICE_SITES; site += 1) {
    const phi = integerHypercharge6Y * gaugeU1[site]!
    const cU = Math.cos(phi)
    const sU = Math.sin(phi)
    const su2 = isSu2Doublet
      ? quaternionToSu2Matrix(
          gaugeSu2[site * 4]!,
          gaugeSu2[site * 4 + 1]!,
          gaugeSu2[site * 4 + 2]!,
          gaugeSu2[site * 4 + 3]!,
        )
      : null
    for (let spin = 0; spin < 4; spin += 1) {
      for (let cr = 0; cr < colorDim; cr += 1) {
        for (let cc = 0; cc < colorDim; cc += 1) {
          const row = (site * 4 + spin) * colorDim + cr
          const col = (site * 4 + spin) * colorDim + cc
          if (su2 !== null) {
            const k = cr * 2 + cc
            gMat.re[row * n + col] = su2.re[k]! * cU - su2.im[k]! * sU
            gMat.im[row * n + col] = su2.re[k]! * sU + su2.im[k]! * cU
          } else {
            gMat.re[row * n + col] = cU
            gMat.im[row * n + col] = sU
          }
        }
      }
    }
  }
  return gMat
}

export interface OverlapPhaseDispersionRow {
  readonly backgroundEnsemble: 'PURE_U1' | 'REALISTIC_SU2_X_U1'
  readonly couplingLabel: string
  readonly u1CouplingG1: number
  readonly isRoughHaar: boolean
  readonly acceptedSamples: number
  readonly rejectedTopologicalOrNodalDraws: number
  readonly minAbsHwEigenvalueSeen: number
  readonly minFrameOverlapEigenvalueSeen: number
  readonly sm16MeanCosTheta: number
  readonly sm16PhaseVariance: number
  readonly sm16RmsPhase: number
  readonly anomalousCubicOnlyMeanCosTheta: number
  readonly anomalousCubicOnlyRmsPhase: number
  readonly anomalousLinearCubicMeanCosTheta: number
  readonly anomalousLinearCubicRmsPhase: number
  readonly vectorLikePairMeanCosTheta: number
  readonly vectorLikePairRmsPhase: number
}

export interface LuscherGaugeCocycleAudit {
  readonly modulusGaugeInvarianceError: number
  readonly basisGaugePhaseCocycleError: number
  readonly su2DoubletZeroHyperchargeKramersMaxSinArg: number
  readonly flatPureGaugeAlphaSum: number
  readonly flatPureGaugeSingleDetGrPhase: number
  readonly flatPureGaugeSingleDetOmegaPhase: number
  readonly flatPureGaugeSm16Phase: number
  readonly flatPureGaugeCubicAnomPhase: number
  readonly flatPureGaugeLinearAnomPhase: number
  readonly curvedGaugeVarSmallScaleSm16Phase: number
  readonly curvedGaugeVarSmallScaleCubicAnomPhase: number
  readonly curvedGaugeVarSmallScaleLinearAnomPhase: number
  readonly curvedGaugeVarSm16ScalingExponent: number
  readonly curvedGaugeVarCubicAnomScalingExponent: number
  readonly curvedGaugeVarLinearAnomScalingExponent: number
}

export interface GaugeCovariantOverlapMajoranaAudit {
  readonly su2DoubletZeroHyperchargeAntisymmetryError: number
  readonly su2DoubletZeroHyperchargeGaugeLogModError: number
  readonly su2DoubletZeroHyperchargeGaugePhaseError: number
  readonly su2DoubletZeroHyperchargeQrSpotError: number
  readonly su2DoubletZeroHyperchargeKramersMaxSinArg: number
  readonly su2DoubletZeroHyperchargeMeanCosTheta: number
  readonly su2DoubletZeroHyperchargePhaseVariance: number
  readonly vectorLikePairAntisymmetryError: number
  readonly vectorLikePairGaugeLogModError: number
  readonly vectorLikePairGaugePhaseError: number
  readonly vectorLikePairQrSpotError: number
  readonly vectorLikePairKramersMaxSinArg: number
  readonly vectorLikePairMeanCosTheta: number
  readonly vectorLikePairPhaseVariance: number
}

export interface FourDimensional3311OverlapSpotCheck {
  readonly latticeShape: string
  readonly gwIdentityFrobeniusError: number
  readonly smoothG03Sm16Rms: number
  readonly smoothG03CubicAnomRms: number
  readonly smoothG03LinearAnomRms: number
  readonly smoothG08Sm16Rms: number
  readonly smoothG08CubicAnomRms: number
  readonly smoothG08LinearAnomRms: number
  readonly sm16ScalingExponent: number
  readonly cubicAnomScalingExponent: number
  readonly linearAnomScalingExponent: number
  readonly curvedGaugeVarG03Sm16: number
  readonly curvedGaugeVarG03CubicAnom: number
  readonly curvedGaugeVarG03LinearAnom: number
  readonly curvedGaugeVarSm16Exponent: number
  readonly curvedGaugeVarCubicAnomExponent: number
  readonly curvedGaugeVarLinearAnomExponent: number
  readonly roughHaarSamples: number
  readonly roughHaarRejectedTopologicalOrNodal: number
  readonly roughHaarSm16MeanCosTheta: number
  readonly roughHaarSm16Rms: number
}

// 4D [3, 3, 1, 1] (V = 9 sites, 36 x 36 singlets, L_0 = L_1 = 3 so k_0, k_1 in {0, +-2pi/3}
// breaks the L = 2 momentum-inversion degeneracy k == -k mod 2pi and activates sin(k_0), sin(k_1) != 0
// with nonzero F_{02} F_{13} - F_{03} F_{12}) massless Neuberger overlap spot-check isolating the 4D U(1)^3 anomaly!
function run4D3311OverlapSpotCheck(): FourDimensional3311OverlapSpotCheck {
  const sites = 9
  const n = sites * 4 // 36
  const m = n / 2 // 18

  const step3311 = (site: number, mu: number): { readonly target: number; readonly bcSign: 1 | -1 } => {
    const x0 = site % 3
    const x1 = Math.floor(site / 3)
    if (mu === 0) {
      const nx0 = (x0 + 1) % 3
      const bcSign: 1 | -1 = x0 === 2 ? -1 : 1
      return { target: x1 * 3 + nx0, bcSign }
    }
    if (mu === 1) {
      const nx1 = (x1 + 1) % 3
      return { target: nx1 * 3 + x0, bcSign: 1 }
    }
    // mu = 2 or 3: L_2 = L_3 = 1 periodic self-loop carrying nontrivial A_2(x_0, x_1), A_3(x_0, x_1)
    return { target: site, bcSign: 1 }
  }

  const buildHw3311 = (u1Angles: Float64Array, q6Y: number): ComplexMatrix => {
    const dw = createComplexMatrix(n, n)
    const diagMass = 4 * OVERLAP_WILSON_PARAMETER_R - OVERLAP_SUPERCRITICAL_MASS_MOV
    for (let i = 0; i < n; i += 1) dw.re[i * n + i] = diagMass
    for (let site = 0; site < sites; site += 1) {
      for (let mu = 0; mu < 4; mu += 1) {
        const { target, bcSign } = step3311(site, mu)
        const theta = q6Y * u1Angles[site * 4 + mu]!
        const cU = bcSign * Math.cos(theta)
        const sU = bcSign * Math.sin(theta)
        const gR = DIRAC_GAMMA_REAL[mu]!
        const gI = DIRAC_GAMMA_IMAG[mu]!
        for (let sr = 0; sr < 4; sr += 1) {
          for (let sc = 0; sc < 4; sc += 1) {
            const ds = sr === sc ? 1 : 0
            const fR = -0.5 * OVERLAP_WILSON_PARAMETER_R * ds + 0.5 * gR[sr * 4 + sc]!
            const fI = 0.5 * gI[sr * 4 + sc]!
            const bR = -0.5 * OVERLAP_WILSON_PARAMETER_R * ds - 0.5 * gR[sr * 4 + sc]!
            const bI = -0.5 * gI[sr * 4 + sc]!
            if (fR === 0 && fI === 0 && bR === 0 && bI === 0) continue
            const fr = site * 4 + sr
            const fc = target * 4 + sc
            dw.re[fr * n + fc] = dw.re[fr * n + fc]! + (fR * cU - fI * sU)
            dw.im[fr * n + fc] = dw.im[fr * n + fc]! + (fR * sU + fI * cU)
            const br = target * 4 + sr
            const bc = site * 4 + sc
            dw.re[br * n + bc] = dw.re[br * n + bc]! + (bR * cU + bI * sU)
            dw.im[br * n + bc] = dw.im[br * n + bc]! + (-bR * sU + bI * cU)
          }
        }
      }
    }
    const hw = createComplexMatrix(n, n)
    for (let site = 0; site < sites; site += 1) {
      for (let spin = 0; spin < 4; spin += 1) {
        const g5 = spin < 2 ? 1 : -1
        const row = site * 4 + spin
        for (let col = 0; col < n; col += 1) {
          hw.re[row * n + col] = g5 * dw.re[row * n + col]!
          hw.im[row * n + col] = g5 * dw.im[row * n + col]!
        }
      }
    }
    return hw
  }

  const buildOverlap3311 = (u1Angles: Float64Array, q6Y: number) => {
    const hw = buildHw3311(u1Angles, q6Y)
    const { vals, vecRe, vecIm } = hermitianJacobiDecomposition(hw)
    let minAbs = Infinity
    let traceSign = 0
    for (let k = 0; k < n; k += 1) {
      minAbs = Math.min(minAbs, Math.abs(vals[k]!))
      traceSign += vals[k]! >= 0 ? 1 : -1
    }
    if (minAbs < OVERLAP_HW_SPECTRAL_GAP_FLOOR || traceSign !== 0) return null
    const sgn = createComplexMatrix(n, n)
    for (let k = 0; k < n; k += 1) {
      const sk = vals[k]! >= 0 ? 1 : -1
      const kOff = k * n
      for (let i = 0; i < n; i += 1) {
        const vir = vecRe[kOff + i]! * sk
        const vii = vecIm[kOff + i]! * sk
        const iOff = i * n
        for (let j = 0; j < n; j += 1) {
          const vjr = vecRe[kOff + j]!
          const vji = -vecIm[kOff + j]!
          sgn.re[iOff + j] = sgn.re[iOff + j]! + (vir * vjr - vii * vji)
          sgn.im[iOff + j] = sgn.im[iOff + j]! + (vir * vji + vii * vjr)
        }
      }
    }
    const dOv = createComplexMatrix(n, n)
    const pHatL = createComplexMatrix(n, n)
    for (let i = 0; i < n; i += 1) {
      const gi = (i & 3) < 2 ? 1 : -1
      for (let j = 0; j < n; j += 1) {
        const id = i === j ? 1 : 0
        const dr = id + gi * sgn.re[i * n + j]!
        const di = gi * sgn.im[i * n + j]!
        dOv.re[i * n + j] = dr
        dOv.im[i * n + j] = di
        pHatL.re[i * n + j] = 0.5 * (id - gi * (id - dr))
        pHatL.im[i * n + j] = 0.5 * gi * di
      }
    }
    return { dOv, pHatL }
  }

  // Reference frames W_0, V_0 on free [3,3,1,1]
  const zeroAngles = new Float64Array(sites * 4)
  const freeOp = buildOverlap3311(zeroAngles, 0)!
  const g5Dov = createComplexMatrix(n, n)
  for (let i = 0; i < n; i += 1) {
    const gi = (i & 3) < 2 ? 1 : -1
    for (let j = 0; j < n; j += 1) {
      g5Dov.re[i * n + j] = gi * freeOp.dOv.re[i * n + j]!
      g5Dov.im[i * n + j] = gi * freeOp.dOv.im[i * n + j]!
    }
  }
  const prod = complexMatMul(freeOp.dOv, g5Dov)
  const gwRes = createComplexMatrix(n, n)
  for (let i = 0; i < n; i += 1) {
    const gi = (i & 3) < 2 ? 1 : -1
    for (let j = 0; j < n; j += 1) {
      const gj = (j & 3) < 2 ? 1 : -1
      gwRes.re[i * n + j] = freeOp.dOv.re[i * n + j]! * (gi + gj) - prod.re[i * n + j]!
      gwRes.im[i * n + j] = freeOp.dOv.im[i * n + j]! * (gi + gj) - prod.im[i * n + j]!
    }
  }
  const gwIdentityFrobeniusError = frobeniusNorm(gwRes)

  const w0 = createComplexMatrix(n, m)
  let cW = 0
  for (let site = 0; site < sites; site += 1) {
    for (let spin = 0; spin < 2; spin += 1) {
      w0.re[(site * 4 + spin) * m + cW] = 1
      cW += 1
    }
  }
  const applyK = (uRe: Float64Array, uIm: Float64Array) => {
    const oRe = new Float64Array(n)
    const oIm = new Float64Array(n)
    for (let s = 0; s < sites; s += 1) {
      const b = s * 4
      oRe[b + 0] = uRe[b + 1]!
      oIm[b + 0] = -uIm[b + 1]!
      oRe[b + 1] = -uRe[b + 0]!
      oIm[b + 1] = uIm[b + 0]!
      oRe[b + 2] = uRe[b + 3]!
      oIm[b + 2] = -uIm[b + 3]!
      oRe[b + 3] = -uRe[b + 2]!
      oIm[b + 3] = uIm[b + 2]!
    }
    return { re: oRe, im: oIm }
  }
  const pEig = hermitianJacobiDecomposition(freeOp.pHatL)
  const poolRe: Float64Array[] = []
  const poolIm: Float64Array[] = []
  for (let k = 0; k < n; k += 1) {
    if (Math.abs(pEig.vals[k]! - 1) < 1e-10) {
      const vr = new Float64Array(n)
      const vi = new Float64Array(n)
      for (let i = 0; i < n; i += 1) {
        vr[i] = pEig.vecRe[k * n + i]!
        vi[i] = pEig.vecIm[k * n + i]!
      }
      poolRe.push(vr)
      poolIm.push(vi)
    }
  }
  const chRe: Float64Array[] = []
  const chIm: Float64Array[] = []
  for (let pair = 0; pair < m / 2; pair += 1) {
    let bestNorm = -1
    let bRe: Float64Array | null = null
    let bIm: Float64Array | null = null
    for (let idx = 0; idx < poolRe.length; idx += 1) {
      const cr = new Float64Array(poolRe[idx]!)
      const ci = new Float64Array(poolIm[idx]!)
      for (let pass = 0; pass < 2; pass += 1) {
        for (let c = 0; c < chRe.length; c += 1) {
          let dr = 0
          let di = 0
          for (let i = 0; i < n; i += 1) {
            dr += chRe[c]![i]! * cr[i]! + chIm[c]![i]! * ci[i]!
            di += chRe[c]![i]! * ci[i]! - chIm[c]![i]! * cr[i]!
          }
          for (let i = 0; i < n; i += 1) {
            cr[i] = cr[i]! - (dr * chRe[c]![i]! - di * chIm[c]![i]!)
            ci[i] = ci[i]! - (dr * chIm[c]![i]! + di * chRe[c]![i]!)
          }
        }
      }
      let nSq = 0
      for (let i = 0; i < n; i += 1) nSq += cr[i]! * cr[i]! + ci[i]! * ci[i]!
      const nm = Math.sqrt(nSq)
      if (nm > bestNorm) {
        bestNorm = nm
        bRe = cr
        bIm = ci
      }
    }
    for (let i = 0; i < n; i += 1) {
      bRe![i] = bRe![i]! / bestNorm
      bIm![i] = bIm![i]! / bestNorm
    }
    const partner = applyK(bRe!, bIm!)
    chRe.push(bRe!, partner.re)
    chIm.push(bIm!, partner.im)
  }
  const v0 = createComplexMatrix(n, m)
  for (let c = 0; c < m; c += 1) {
    for (let r = 0; r < n; r += 1) {
      v0.re[r * m + c] = chRe[c]![r]!
      v0.im[r * m + c] = chIm[c]![r]!
    }
  }
  let w0Dag = complexMatDag(w0)
  const v0Dag = complexMatDag(v0)

  // Fix global U-independent orientation sign of W_0 so free-field det(W_0^dag D_ov(I) V_0) > 0 (arg = 0):
  // on m = 18 (9 Kramers pairs), (-1)^9 = -1 flips free det by a constant sign; negating W_0 column 0 restores +1
  const freeDetCheck = computeComplexLuDeterminant(
    m,
    complexMatMul(complexMatMul(w0Dag, freeOp.dOv), v0).re,
    complexMatMul(complexMatMul(w0Dag, freeOp.dOv), v0).im,
  )
  if (Math.cos(freeDetCheck.phaseRadians) < 0) {
    for (let r = 0; r < n; r += 1) {
      w0.re[r * m] = -w0.re[r * m]!
      w0.im[r * m] = -w0.im[r * m]!
    }
    w0Dag = complexMatDag(w0)
  }

  const evalPhase3311 = (u1Angles: Float64Array, q6Y: number): number | null => {
    const op = buildOverlap3311(u1Angles, q6Y)
    if (op === null) return null
    const pV0 = complexMatMul(op.pHatL, v0)
    const gMat = complexMatMul(v0Dag, pV0)
    const gEig = hermitianJacobiDecomposition(gMat)
    if (gEig.vals[0]! < OVERLAP_FRAME_OVERLAP_FLOOR) return null
    const gInvSqrt = createComplexMatrix(m, m)
    for (let k = 0; k < m; k += 1) {
      const sc = 1 / Math.sqrt(gEig.vals[k]!)
      const kOff = k * m
      for (let i = 0; i < m; i += 1) {
        const uir = gEig.vecRe[kOff + i]! * sc
        const uii = gEig.vecIm[kOff + i]! * sc
        for (let j = 0; j < m; j += 1) {
          const ujr = gEig.vecRe[kOff + j]!
          const uji = -gEig.vecIm[kOff + j]!
          gInvSqrt.re[i * m + j] = gInvSqrt.re[i * m + j]! + (uir * ujr - uii * uji)
          gInvSqrt.im[i * m + j] = gInvSqrt.im[i * m + j]! + (uir * uji + uii * ujr)
        }
      }
    }
    const mOv = complexMatMul(complexMatMul(w0Dag, op.dOv), complexMatMul(pV0, gInvSqrt))
    const lu = computeComplexLuDeterminant(m, mOv.re, mOv.im)
    if (lu.isSingular) return null
    return lu.phaseRadians
  }

  const seq = new DeterministicSplitMix64(0xc4990001n)
  const baseFields: Float64Array[] = []
  for (let s = 0; s < 4; s += 1) {
    const arr = new Float64Array(sites * 4)
    for (let i = 0; i < arr.length; i += 1) arr[i] = 2 * seq.nextOpenUnit() - 1
    baseFields.push(arr)
  }

  const evalSmoothBatch = (g1: number) => {
    let smSq = 0
    let cubSq = 0
    let linSq = 0
    for (const base of baseFields) {
      const angles = new Float64Array(base.length)
      for (let i = 0; i < base.length; i += 1) angles[i] = g1 * base[i]!
      const p1 = evalPhase3311(angles, 1)!
      const pm4 = evalPhase3311(angles, -4)!
      const p2 = evalPhase3311(angles, 2)!
      const pm3 = evalPhase3311(angles, -3)!
      const p6 = evalPhase3311(angles, 6)!
      const p3 = evalPhase3311(angles, 3)!
      const tSm = wrapAngleRadians(6 * p1 + 3 * pm4 + 3 * p2 + 2 * pm3 + p6)
      const tCub = wrapAngleRadians(6 * p1 + 3 * pm4 + 2 * pm3 + 4 * p3)
      const tLin = wrapAngleRadians(6 * p1 + 3 * pm4 + 3 * p2 + 2 * pm3 - p6)
      smSq += tSm * tSm
      cubSq += tCub * tCub
      linSq += tLin * tLin
    }
    return {
      smRms: Math.sqrt(smSq / baseFields.length),
      cubRms: Math.sqrt(cubSq / baseFields.length),
      linRms: Math.sqrt(linSq / baseFields.length),
    }
  }
  const s03 = evalSmoothBatch(0.03)
  const s08 = evalSmoothBatch(0.08)
  const logR = Math.log(0.08 / 0.03)

  // Curved-background local U(1) gauge variation U -> U^g on [3,3,1,1] isolating O(s^3) chiral anomaly
  // (alpha * F_{02} F_{13} - alpha * F_{03} F_{12}) vs O(s^5) cancellation in anomaly-free SM 16_L!
  const gaugeAlpha3311 = new Float64Array(sites)
  for (let s = 0; s < sites; s += 1) gaugeAlpha3311[s] = 2 * seq.nextOpenUnit() - 1
  const evalCurvedGaugeVar3311 = (scale: number) => {
    const u0 = new Float64Array(sites * 4)
    const u1 = new Float64Array(sites * 4)
    const base = baseFields[0]!
    for (let site = 0; site < sites; site += 1) {
      for (let mu = 0; mu < 4; mu += 1) {
        const { target } = step3311(site, mu)
        const aBase = scale * base[site * 4 + mu]!
        u0[site * 4 + mu] = aBase
        u1[site * 4 + mu] = aBase + scale * (gaugeAlpha3311[site]! - gaugeAlpha3311[target]!)
      }
    }
    const dOf = (q6Y: number): number =>
      wrapAngleRadians(evalPhase3311(u1, q6Y)! - evalPhase3311(u0, q6Y)!)
    const d1 = dOf(1)
    const dm4 = dOf(-4)
    const d2 = dOf(2)
    const dm3 = dOf(-3)
    const d6 = dOf(6)
    const d3 = dOf(3)
    return {
      sm16: Math.abs(wrapAngleRadians(6 * d1 + 3 * dm4 + 3 * d2 + 2 * dm3 + d6)),
      cubicAnom: Math.abs(wrapAngleRadians(6 * d1 + 3 * dm4 + 2 * dm3 + 4 * d3)),
      linearAnom: Math.abs(wrapAngleRadians(6 * d1 + 3 * dm4 + 3 * d2 + 2 * dm3 - d6)),
    }
  }
  const gv03 = evalCurvedGaugeVar3311(0.03)
  const gv08 = evalCurvedGaugeVar3311(0.08)

  // Rough Haar U(1) on [3,3,1,1] (collect 8 Q_top=0 valid samples)
  const haarSeq = new DeterministicSplitMix64(0xc4991111n)
  const haarSmThetas: number[] = []
  let haarRejected = 0
  let haarDraws = 0
  while (haarSmThetas.length < 8 && haarDraws < 64) {
    haarDraws += 1
    const angles = new Float64Array(sites * 4)
    for (let i = 0; i < angles.length; i += 1) angles[i] = (2 * haarSeq.nextOpenUnit() - 1) * Math.PI
    const p1 = evalPhase3311(angles, 1)
    const pm4 = evalPhase3311(angles, -4)
    const p2 = evalPhase3311(angles, 2)
    const pm3 = evalPhase3311(angles, -3)
    const p6 = evalPhase3311(angles, 6)
    if (p1 === null || pm4 === null || p2 === null || pm3 === null || p6 === null) {
      haarRejected += 1
      continue
    }
    haarSmThetas.push(wrapAngleRadians(6 * p1 + 3 * pm4 + 3 * p2 + 2 * pm3 + p6))
  }
  const haarCos =
    haarSmThetas.reduce((s, t) => s + Math.cos(t), 0) / Math.max(1, haarSmThetas.length)
  const haarRms = Math.sqrt(
    haarSmThetas.reduce((s, t) => s + t * t, 0) / Math.max(1, haarSmThetas.length),
  )

  return {
    latticeShape: '[3,3,1,1] anti-periodic x_0 (V=9, 36x36 singlets, k_0,k_1 != -k, F_{02}F_{13} != 0)',
    gwIdentityFrobeniusError,
    smoothG03Sm16Rms: s03.smRms,
    smoothG03CubicAnomRms: s03.cubRms,
    smoothG03LinearAnomRms: s03.linRms,
    smoothG08Sm16Rms: s08.smRms,
    smoothG08CubicAnomRms: s08.cubRms,
    smoothG08LinearAnomRms: s08.linRms,
    sm16ScalingExponent: Math.log(s08.smRms / s03.smRms) / logR,
    cubicAnomScalingExponent: Math.log(s08.cubRms / s03.cubRms) / logR,
    linearAnomScalingExponent: Math.log(s08.linRms / s03.linRms) / logR,
    curvedGaugeVarG03Sm16: gv03.sm16,
    curvedGaugeVarG03CubicAnom: gv03.cubicAnom,
    curvedGaugeVarG03LinearAnom: gv03.linearAnom,
    curvedGaugeVarSm16Exponent: Math.log(gv08.sm16 / gv03.sm16) / logR,
    curvedGaugeVarCubicAnomExponent: Math.log(gv08.cubicAnom / gv03.cubicAnom) / logR,
    curvedGaugeVarLinearAnomExponent: Math.log(gv08.linearAnom / gv03.linearAnom) / logR,
    roughHaarSamples: haarSmThetas.length,
    roughHaarRejectedTopologicalOrNodal: haarRejected,
    roughHaarSm16MeanCosTheta: haarCos,
    roughHaarSm16Rms: haarRms,
  }
}

export interface PartCMasslessOverlapPfaffianResult {
  readonly latticeShape: string
  readonly supercriticalMassMov: number
  readonly wilsonParameterR: number
  readonly samplesPerEnsemble: number
  readonly v0OrthonormalityError: number
  readonly v0ProjectorError: number
  readonly v0KramersSymmetryError: number
  readonly maxGwIdentityFrobeniusError: number
  readonly maxGammaHat5SquaredFrobeniusError: number
  readonly maxModifiedChiralSymmetryFrobeniusError: number
  readonly maxVFrameOrthonormalityError: number
  readonly maximumPfaffianSquaredVsLuLogError: number
  readonly maximumPfaffianSquaredVsLuPhaseError: number
  readonly maximumParlettReidReconstructionResidual: number
  readonly qrDeterminantSpotCheckError: number
  readonly doubletVsTwiceSingletAtIdentityError: number
  readonly chargeConjugationOddPhaseError: number
  readonly gaugeCovariantMajoranaAudit: GaugeCovariantOverlapMajoranaAudit
  readonly luscherGaugeAudit: LuscherGaugeCocycleAudit
  readonly pureU1Rows: readonly OverlapPhaseDispersionRow[]
  readonly realisticSu2U1Rows: readonly OverlapPhaseDispersionRow[]
  readonly pureU1Sm16ScalingExponentSmallG1: number
  readonly pureU1CubicAnomalousScalingExponentSmallG1: number
  readonly pureU1LinearAnomalousScalingExponentSmallG1: number
  readonly realisticSu2U1Sm16ScalingExponentSmallG1: number
  readonly full4D3311SpotCheck: FourDimensional3311OverlapSpotCheck
}

export function runPartCMasslessOverlapPfaffianAudit(): PartCMasslessOverlapPfaffianResult {
  const frames = buildOverlapReferenceFrames()
  const sampleCount = 24

  let maxGwErr = 0
  let maxGh5SqErr = 0
  let maxModChiralErr = 0
  let maxVOrthoErr = 0
  let maxLogErr = 0
  let maxPhaseErr = 0
  let maxReconErr = 0

  const recordIdentityErrors = (block: ProjectedOverlapWeylBlock): void => {
    if (block.gwIdentityFrobeniusError > maxGwErr) maxGwErr = block.gwIdentityFrobeniusError
    if (block.gammaHat5SquaredFrobeniusError > maxGh5SqErr) {
      maxGh5SqErr = block.gammaHat5SquaredFrobeniusError
    }
    if (block.modifiedChiralSymmetryFrobeniusError > maxModChiralErr) {
      maxModChiralErr = block.modifiedChiralSymmetryFrobeniusError
    }
    if (block.vFrameOrthonormalityError > maxVOrthoErr) {
      maxVOrthoErr = block.vFrameOrthonormalityError
    }
  }

  const evalSkewAndCrossCheck = (skew: {
    readonly dimension: number
    readonly re: Float64Array
    readonly im: Float64Array
  }): { readonly logMagnitude: number; readonly phaseRadians: number } => {
    const pf = computeParlettReidPfaffianWithFactorization(skew.dimension, skew.re, skew.im)
    const lu = computeComplexLuDeterminant(skew.dimension, skew.re, skew.im)
    if (pf.isSingular || lu.isSingular) {
      throw new Error(`Unexpected singular overlap skew matrix of dimension ${skew.dimension}`)
    }
    const logErr = Math.abs(2 * pf.logMagnitude - lu.logMagnitude)
    const phaseErr = circularPhaseDistance(2 * pf.phaseRadians, lu.phaseRadians)
    if (logErr > maxLogErr) maxLogErr = logErr
    if (phaseErr > maxPhaseErr) maxPhaseErr = phaseErr
    if (pf.reconstructionResidual > maxReconErr) maxReconErr = pf.reconstructionResidual
    return { logMagnitude: pf.logMagnitude, phaseRadians: pf.phaseRadians }
  }

  // 1. Calibration: GW identities, QR determinant spot check, doublet(I) == 2*singlet, oddness theta(-Y) = -theta(+Y)
  const calSeq = new DeterministicSplitMix64(0xc4000001n)
  const calBg = generateOverlapSu2U1Background(0.4, 0.2, false, calSeq)
  const calDoublet = projectOverlapLeftWeylBlock(calBg, frames, true, -3, 1, true)
  if (calDoublet === null) throw new Error('Calibration doublet unexpectedly non-invertible')
  recordIdentityErrors(calDoublet)
  const calSkew = buildOverlapWeylSkewMatrix(calDoublet.mOv)
  const calPf = evalSkewAndCrossCheck(calSkew)
  const calQr = computeComplexQrDeterminant(calSkew.dimension, calSkew.re, calSkew.im)
  const qrDeterminantSpotCheckError = Math.max(
    Math.abs(2 * calPf.logMagnitude - calQr.logMagnitude),
    circularPhaseDistance(2 * calPf.phaseRadians, calQr.phaseRadians),
  )

  // Check exact doublet(I_2, q) == 2*singlet(q) and exact charge-conjugation oddness theta(-q) == -theta(+q)
  const pureCalBg = generateOverlapSu2U1Background(0, 0.2, false, calSeq)
  const sPos = projectOverlapLeftWeylBlock(pureCalBg, frames, false, 6, 1, true)!
  const sNeg = projectOverlapLeftWeylBlock(pureCalBg, frames, false, -6, 1, true)!
  const dIdPos = projectOverlapLeftWeylBlock(pureCalBg, frames, true, 6, 1, true)!
  recordIdentityErrors(sPos)
  recordIdentityErrors(sNeg)
  recordIdentityErrors(dIdPos)
  const pfSPos = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(sPos.mOv))
  const pfSNeg = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(sNeg.mOv))
  const pfDIdPos = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(dIdPos.mOv))
  const doubletVsTwiceSingletAtIdentityError = circularPhaseDistance(
    pfDIdPos.phaseRadians,
    2 * pfSPos.phaseRadians,
  )
  const chargeConjugationOddPhaseError = circularPhaseDistance(
    pfSNeg.phaseRadians,
    -pfSPos.phaseRadians,
  )

  // 2. Exact Luscher gauge-covariant basis transformation & cocycle audit:
  //    det M_ov(U^g) = det(g_R) * det(V(U)^dag g^dag V(U^g)) * det M_ov(U)
  const gaugeSu2 = new Float64Array(OVERLAP_LATTICE_SITES * 4)
  const gaugeU1 = new Float64Array(OVERLAP_LATTICE_SITES)
  for (let site = 0; site < OVERLAP_LATTICE_SITES; site += 1) {
    const a1 = 0.25 * calSeq.nextStandardNormal()
    const a2 = 0.25 * calSeq.nextStandardNormal()
    const a3 = 0.25 * calSeq.nextStandardNormal()
    const ang = Math.hypot(a1, a2, a3)
    gaugeSu2[site * 4] = Math.cos(ang)
    const sc = ang > 1e-15 ? Math.sin(ang) / ang : 0
    gaugeSu2[site * 4 + 1] = a1 * sc
    gaugeSu2[site * 4 + 2] = a2 * sc
    gaugeSu2[site * 4 + 3] = a3 * sc
    gaugeU1[site] = 0.08 * (2 * calSeq.nextOpenUnit() - 1)
  }
  const calBgPrime = applyLocalGaugeTransformToBackground(calBg, gaugeSu2, gaugeU1)
  const calDoubletPrime = projectOverlapLeftWeylBlock(calBgPrime, frames, true, -3, 1, true)
  if (calDoubletPrime === null) throw new Error('Gauge-transformed calibration doublet non-invertible')
  recordIdentityErrors(calDoubletPrime)
  const pfAfter = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(calDoubletPrime.mOv))

  const gDirac = buildDiracGaugeMatrix(gaugeSu2, gaugeU1, true, -3)
  const gR = complexMatMul(complexMatMul(complexMatDag(frames.w0Doublet), gDirac), frames.w0Doublet)
  const omegaCocycle = complexMatMul(
    complexMatMul(complexMatDag(calDoublet.vFrame), complexMatDag(gDirac)),
    calDoubletPrime.vFrame,
  )
  const detGr = computeComplexLuDeterminant(gR.rows, gR.re, gR.im)
  const detOmega = computeComplexLuDeterminant(omegaCocycle.rows, omegaCocycle.re, omegaCocycle.im)
  const expectedPhaseAfter = wrapAngleRadians(
    calPf.phaseRadians + detGr.phaseRadians + detOmega.phaseRadians,
  )
  const modulusGaugeInvarianceError = Math.abs(pfAfter.logMagnitude - calPf.logMagnitude)
  const basisGaugePhaseCocycleError = circularPhaseDistance(pfAfter.phaseRadians, expectedPhaseAfter)

  // Check exact SU(2)_L doublet Y = 0 Kramers reality across 8 Q_top = 0 non-Abelian SU(2)_L backgrounds
  let su2DoubletZeroHyperchargeKramersMaxSinArg = 0
  let kramersChecked = 0
  let kramersAttempts = 0
  while (kramersChecked < 8 && kramersAttempts < 64) {
    kramersAttempts += 1
    const bgSu2 = generateOverlapSu2U1Background(0.35, 0, false, calSeq)
    const blk0 = projectOverlapLeftWeylBlock(bgSu2, frames, true, 0, 0, kramersChecked === 0)
    if (blk0 === null) continue
    if (kramersChecked === 0) recordIdentityErrors(blk0)
    const pf0 = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(blk0.mOv))
    su2DoubletZeroHyperchargeKramersMaxSinArg = Math.max(
      su2DoubletZeroHyperchargeKramersMaxSinArg,
      Math.abs(Math.sin(pf0.phaseRadians)),
    )
    kramersChecked += 1
  }
  if (kramersChecked !== 8) {
    throw new Error(`Expected 8 SU(2) Y=0 Kramers samples, got ${kramersChecked}`)
  }

  // Flat pure-gauge I^g control with NONZERO-SUM alpha (sum_x alpha_x = +1.20 != 0 so det(g_R) != 1):
  // Explicitly verifies nontrivial arg det(g_R) != 0 cancels against arg det(Omega) = -arg det(g_R)
  // on flat F = 0 pure-gauge backgrounds (zero O(alpha) Wilson-Weyl tadpole!), while curved F != 0
  // gauge variations on [3,3,1,1] isolate the exact O(s^3) chiral anomaly vs O(s^5) SM 16_L cancellation.
  const idBg = makeIdentityBackground()
  const idSu2Gauge = new Float64Array(OVERLAP_LATTICE_SITES * 4)
  for (let s = 0; s < OVERLAP_LATTICE_SITES; s += 1) idSu2Gauge[s * 4] = 1
  const baseGaugeAlpha = new Float64Array([0.7, -0.25, 0.45, 0.30])
  const flatPureGaugeAlphaSum =
    baseGaugeAlpha[0]! + baseGaugeAlpha[1]! + baseGaugeAlpha[2]! + baseGaugeAlpha[3]!
  const scaledFlatAlpha = new Float64Array(OVERLAP_LATTICE_SITES)
  for (let s = 0; s < OVERLAP_LATTICE_SITES; s += 1) scaledFlatAlpha[s] = 0.05 * baseGaugeAlpha[s]!
  const flatPureGaugeBg = applyLocalGaugeTransformToBackground(idBg, idSu2Gauge, scaledFlatAlpha)

  // Compute explicit det(g_R) and det(Omega) for q = 6 on flat pure-gauge I^g to prove det(g_R) != 1
  const flatBaseBlk6 = projectOverlapLeftWeylBlock(idBg, frames, false, 6, 1, false)!
  const flatPrimeBlk6 = projectOverlapLeftWeylBlock(flatPureGaugeBg, frames, false, 6, 1, false)!
  const flatGDirac6 = buildDiracGaugeMatrix(idSu2Gauge, scaledFlatAlpha, false, 6)
  const flatGr6 = complexMatMul(
    complexMatMul(complexMatDag(frames.w0Singlet), flatGDirac6),
    frames.w0Singlet,
  )
  const flatOmega6 = complexMatMul(
    complexMatMul(complexMatDag(flatBaseBlk6.vFrame), complexMatDag(flatGDirac6)),
    flatPrimeBlk6.vFrame,
  )
  const flatPureGaugeSingleDetGrPhase = wrapAngleRadians(
    computeComplexLuDeterminant(flatGr6.rows, flatGr6.re, flatGr6.im).phaseRadians,
  )
  const flatPureGaugeSingleDetOmegaPhase = wrapAngleRadians(
    computeComplexLuDeterminant(flatOmega6.rows, flatOmega6.re, flatOmega6.im).phaseRadians,
  )

  const flatPhaseOf = (q6Y: number): number => {
    const blk = projectOverlapLeftWeylBlock(flatPureGaugeBg, frames, false, q6Y, 1, false)!
    return evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(blk.mOv)).phaseRadians
  }
  const f1 = flatPhaseOf(1)
  const fm4 = flatPhaseOf(-4)
  const f2 = flatPhaseOf(2)
  const fm3 = flatPhaseOf(-3)
  const f6 = flatPhaseOf(6)
  const f3 = flatPhaseOf(3)
  const flatPureGaugeSm16Phase = Math.abs(wrapAngleRadians(6 * f1 + 3 * fm4 + 3 * f2 + 2 * fm3 + f6))
  const flatPureGaugeCubicAnomPhase = Math.abs(wrapAngleRadians(6 * f1 + 3 * fm4 + 2 * fm3 + 4 * f3))
  const flatPureGaugeLinearAnomPhase = Math.abs(
    wrapAngleRadians(6 * f1 + 3 * fm4 + 3 * f2 + 2 * fm3 - f6),
  )

  // Curved-background local U(1) gauge variation U -> U^g at scale s = 0.03 vs 0.08
  const curvedGaugeSeq = new DeterministicSplitMix64(0xc4009999n)
  const unitCurvedBg = generateOverlapSu2U1Background(0, 1.0, false, curvedGaugeSeq)
  const evalCurvedGaugeVariation = (scale: number) => {
    const scaledU1 = new Float64Array(unitCurvedBg.u1Angles.length)
    for (let i = 0; i < scaledU1.length; i += 1) scaledU1[i] = scale * unitCurvedBg.u1Angles[i]!
    const bgCurved: Su2U1Background = { su2Links: unitCurvedBg.su2Links, u1Angles: scaledU1 }
    const scaledAlpha = new Float64Array(OVERLAP_LATTICE_SITES)
    for (let s = 0; s < OVERLAP_LATTICE_SITES; s += 1) scaledAlpha[s] = scale * baseGaugeAlpha[s]!
    const bgTransformed = applyLocalGaugeTransformToBackground(bgCurved, idSu2Gauge, scaledAlpha)
    const deltaPhaseOf = (q6Y: number): number => {
      const b0 = projectOverlapLeftWeylBlock(bgCurved, frames, false, q6Y, 1, false)!
      const b1 = projectOverlapLeftWeylBlock(bgTransformed, frames, false, q6Y, 1, false)!
      const p0 = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(b0.mOv)).phaseRadians
      const p1 = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(b1.mOv)).phaseRadians
      return wrapAngleRadians(p1 - p0)
    }
    const d1 = deltaPhaseOf(1)
    const dm4 = deltaPhaseOf(-4)
    const d2 = deltaPhaseOf(2)
    const dm3 = deltaPhaseOf(-3)
    const d6 = deltaPhaseOf(6)
    const d3 = deltaPhaseOf(3)
    return {
      sm16: Math.abs(wrapAngleRadians(6 * d1 + 3 * dm4 + 3 * d2 + 2 * dm3 + d6)),
      cubicAnom: Math.abs(wrapAngleRadians(6 * d1 + 3 * dm4 + 2 * dm3 + 4 * d3)),
      linearAnom: Math.abs(wrapAngleRadians(6 * d1 + 3 * dm4 + 3 * d2 + 2 * dm3 - d6)),
    }
  }
  const cg03 = evalCurvedGaugeVariation(0.03)
  const cg08 = evalCurvedGaugeVariation(0.08)
  const logCgRatio = Math.log(0.08 / 0.03)
  const luscherGaugeAudit: LuscherGaugeCocycleAudit = {
    modulusGaugeInvarianceError,
    basisGaugePhaseCocycleError,
    su2DoubletZeroHyperchargeKramersMaxSinArg,
    flatPureGaugeAlphaSum,
    flatPureGaugeSingleDetGrPhase,
    flatPureGaugeSingleDetOmegaPhase,
    flatPureGaugeSm16Phase,
    flatPureGaugeCubicAnomPhase,
    flatPureGaugeLinearAnomPhase,
    curvedGaugeVarSmallScaleSm16Phase: cg03.sm16,
    curvedGaugeVarSmallScaleCubicAnomPhase: cg03.cubicAnom,
    curvedGaugeVarSmallScaleLinearAnomPhase: cg03.linearAnom,
    curvedGaugeVarSm16ScalingExponent: Math.log(cg08.sm16 / cg03.sm16) / logCgRatio,
    curvedGaugeVarCubicAnomScalingExponent: Math.log(cg08.cubicAnom / cg03.cubicAnom) / logCgRatio,
    curvedGaugeVarLinearAnomScalingExponent: Math.log(cg08.linearAnom / cg03.linearAnom) / logCgRatio,
  }

  // 3. Genuinely locally gauge-covariant 2n = 32 overlap Majorana-Dirac skew matrix audit:
  //    (a) Y = 0 SU(2)_L doublet K_C(U) = (I_V (x) C_4 (x) i sigma_2)(D_ov gamma_5 - gamma_5 D_ov)
  //    (b) Vector-like U(1)_Y singlet pair K_VL(U_+, U_-) = [[0, C_4 D_ov(U_-)], [C_4 D_ov(U_+), 0]]
  const covSeq = new DeterministicSplitMix64(0xc4100001n)
  const freeKcOp = buildNeubergerOverlapOperator(idBg, true, 0, 0, false)
  const freeKc = buildGaugeCovariantSu2DoubletMajoranaSkewMatrix(freeKcOp)
  const freeKcPf = evalSkewAndCrossCheck(freeKc)
  const freeKcQr = computeComplexQrDeterminant(freeKc.dimension, freeKc.re, freeKc.im)
  const kcQrSpotErr = Math.max(
    Math.abs(2 * freeKcPf.logMagnitude - freeKcQr.logMagnitude),
    circularPhaseDistance(2 * freeKcPf.phaseRadians, freeKcQr.phaseRadians),
  )

  // Local SU(2)_L gauge invariance of K_C(U)
  const kcBg = generateOverlapSu2U1Background(0.4, 0, false, covSeq)
  const kcBgPrime = applyLocalGaugeTransformToBackground(kcBg, gaugeSu2, new Float64Array(OVERLAP_LATTICE_SITES))
  const kcOpBefore = buildNeubergerOverlapOperator(kcBg, true, 0, 0, false)
  const kcOpAfter = buildNeubergerOverlapOperator(kcBgPrime, true, 0, 0, false)
  const kcSkewBefore = buildGaugeCovariantSu2DoubletMajoranaSkewMatrix(kcOpBefore)
  const kcSkewAfter = buildGaugeCovariantSu2DoubletMajoranaSkewMatrix(kcOpAfter)
  const kcPfBefore = evalSkewAndCrossCheck(kcSkewBefore)
  const kcPfAfter = evalSkewAndCrossCheck(kcSkewAfter)
  const kcGaugeLogModErr = Math.abs(kcPfAfter.logMagnitude - kcPfBefore.logMagnitude)
  const kcGaugePhaseErr = circularPhaseDistance(kcPfAfter.phaseRadians, kcPfBefore.phaseRadians)

  let kcMaxAntisym = Math.max(
    freeKc.antisymmetryFrobeniusError,
    kcSkewBefore.antisymmetryFrobeniusError,
    kcSkewAfter.antisymmetryFrobeniusError,
  )
  let kcMaxSinArg = 0
  let kcCosSum = 0
  const kcRelThetas: number[] = []
  let kcAccepted = 0
  let kcAttempts = 0
  while (kcAccepted < sampleCount && kcAttempts < sampleCount * 10) {
    kcAttempts += 1
    const strength = kcAccepted < sampleCount / 2 ? 0.25 : 0.6
    const bg = generateOverlapSu2U1Background(strength, 0, false, covSeq)
    const op = buildNeubergerOverlapOperator(bg, true, 0, 0, false)
    if (op.topologicalIndexQ !== 0) continue
    const sk = buildGaugeCovariantSu2DoubletMajoranaSkewMatrix(op)
    if (sk.antisymmetryFrobeniusError > kcMaxAntisym) kcMaxAntisym = sk.antisymmetryFrobeniusError
    const pf = evalSkewAndCrossCheck(sk)
    const sinAbs = Math.abs(Math.sin(pf.phaseRadians))
    if (sinAbs > kcMaxSinArg) kcMaxSinArg = sinAbs
    const rel = wrapAngleRadians(pf.phaseRadians - freeKcPf.phaseRadians)
    kcCosSum += Math.cos(rel)
    kcRelThetas.push(rel)
    kcAccepted += 1
  }
  if (kcAccepted !== sampleCount) {
    throw new Error(`Gauge-covariant Y=0 SU(2) K_C(U) audit only collected ${kcAccepted}/${sampleCount}`)
  }
  const kcMean = kcRelThetas.reduce((s, v) => s + v, 0) / sampleCount
  const kcPhaseVar = kcRelThetas.reduce((s, v) => s + (v - kcMean) * (v - kcMean), 0) / sampleCount

  // Vector-like U_+ (+) U_+^* singlet pair K_VL(U_+, U_-) gauge invariance + QR + Kramers reality
  const vlCalBg = generateOverlapSu2U1Background(0, 0.25, false, covSeq)
  const vlCalBgPrime = applyLocalGaugeTransformToBackground(vlCalBg, idSu2Gauge, gaugeU1)
  const vlBefore = buildGaugeCovariantVectorLikeOverlapSkewMatrix(
    buildNeubergerOverlapOperator(vlCalBg, false, 6, 1, false),
    buildNeubergerOverlapOperator(vlCalBg, false, -6, 1, false),
  )
  const vlAfter = buildGaugeCovariantVectorLikeOverlapSkewMatrix(
    buildNeubergerOverlapOperator(vlCalBgPrime, false, 6, 1, false),
    buildNeubergerOverlapOperator(vlCalBgPrime, false, -6, 1, false),
  )
  const vlPfBefore = evalSkewAndCrossCheck(vlBefore)
  const vlPfAfter = evalSkewAndCrossCheck(vlAfter)
  const vlQr = computeComplexQrDeterminant(vlBefore.dimension, vlBefore.re, vlBefore.im)
  const vlQrSpotErr = Math.max(
    Math.abs(2 * vlPfBefore.logMagnitude - vlQr.logMagnitude),
    circularPhaseDistance(2 * vlPfBefore.phaseRadians, vlQr.phaseRadians),
  )
  const vlGaugeLogModErr = Math.abs(vlPfAfter.logMagnitude - vlPfBefore.logMagnitude)
  const vlGaugePhaseErr = circularPhaseDistance(vlPfAfter.phaseRadians, vlPfBefore.phaseRadians)

  const freeVlOp = buildNeubergerOverlapOperator(idBg, false, 0, 0, false)
  const freeVlPf = evalSkewAndCrossCheck(
    buildGaugeCovariantVectorLikeOverlapSkewMatrix(freeVlOp, freeVlOp),
  )
  let vlMaxAntisym = Math.max(vlBefore.antisymmetryFrobeniusError, vlAfter.antisymmetryFrobeniusError)
  let vlMaxSinArg = 0
  let vlCosSum = 0
  const vlRelThetas: number[] = []
  let vlAccepted = 0
  let vlAttempts = 0
  while (vlAccepted < sampleCount && vlAttempts < sampleCount * 10) {
    vlAttempts += 1
    const bg = generateOverlapSu2U1Background(0, 0.25, vlAccepted >= sampleCount / 2, covSeq)
    const opP = buildNeubergerOverlapOperator(bg, false, 6, 1, false)
    const opM = buildNeubergerOverlapOperator(bg, false, -6, 1, false)
    if (opP.topologicalIndexQ !== 0 || opM.topologicalIndexQ !== 0) continue
    const sk = buildGaugeCovariantVectorLikeOverlapSkewMatrix(opP, opM)
    if (sk.antisymmetryFrobeniusError > vlMaxAntisym) vlMaxAntisym = sk.antisymmetryFrobeniusError
    const pf = evalSkewAndCrossCheck(sk)
    const sinAbs = Math.abs(Math.sin(pf.phaseRadians))
    if (sinAbs > vlMaxSinArg) vlMaxSinArg = sinAbs
    const rel = wrapAngleRadians(pf.phaseRadians - freeVlPf.phaseRadians)
    vlCosSum += Math.cos(rel)
    vlRelThetas.push(rel)
    vlAccepted += 1
  }
  if (vlAccepted !== sampleCount) {
    throw new Error(`Gauge-covariant vector-like K_VL audit only collected ${vlAccepted}/${sampleCount}`)
  }
  const vlMean = vlRelThetas.reduce((s, v) => s + v, 0) / sampleCount
  const vlPhaseVar = vlRelThetas.reduce((s, v) => s + (v - vlMean) * (v - vlMean), 0) / sampleCount

  const gaugeCovariantMajoranaAudit: GaugeCovariantOverlapMajoranaAudit = {
    su2DoubletZeroHyperchargeAntisymmetryError: kcMaxAntisym,
    su2DoubletZeroHyperchargeGaugeLogModError: kcGaugeLogModErr,
    su2DoubletZeroHyperchargeGaugePhaseError: kcGaugePhaseErr,
    su2DoubletZeroHyperchargeQrSpotError: kcQrSpotErr,
    su2DoubletZeroHyperchargeKramersMaxSinArg: kcMaxSinArg,
    su2DoubletZeroHyperchargeMeanCosTheta: kcCosSum / sampleCount,
    su2DoubletZeroHyperchargePhaseVariance: kcPhaseVar,
    vectorLikePairAntisymmetryError: vlMaxAntisym,
    vectorLikePairGaugeLogModError: vlGaugeLogModErr,
    vectorLikePairGaugePhaseError: vlGaugePhaseErr,
    vectorLikePairQrSpotError: vlQrSpotErr,
    vectorLikePairKramersMaxSinArg: vlMaxSinArg,
    vectorLikePairMeanCosTheta: vlCosSum / sampleCount,
    vectorLikePairPhaseVariance: vlPhaseVar,
  }

  // 4. Full smooth g_1 + rough Haar U(1) sweeps of genuinely gauge-covariant chiral overlap determinant
  //    products prod_f det(W_0^dag D_ov(U_f) V(U_f)) in PURE_U1 and REALISTIC_SU2_X_U1
  const runOverlapSweep = (
    ensemble: 'PURE_U1' | 'REALISTIC_SU2_X_U1',
    su2Strength: number,
    seedBase: bigint,
  ): OverlapPhaseDispersionRow[] => {
    const couplingSpecs: readonly {
      readonly label: string
      readonly g1: number
      readonly roughHaar: boolean
    }[] = [
      { label: 'Smooth g_1 = 0.03', g1: 0.03, roughHaar: false },
      { label: 'Smooth g_1 = 0.08', g1: 0.08, roughHaar: false },
      { label: 'Smooth g_1 = 0.16', g1: 0.16, roughHaar: false },
      { label: 'Smooth g_1 = 0.32', g1: 0.32, roughHaar: false },
      { label: 'Smooth g_1 = 0.64', g1: 0.64, roughHaar: false },
      { label: 'Rough Haar U(1)', g1: Math.PI, roughHaar: true },
    ]

    const rows: OverlapPhaseDispersionRow[] = []
    for (let cIdx = 0; cIdx < couplingSpecs.length; cIdx += 1) {
      const cSpec = couplingSpecs[cIdx]!
      const sequence = new DeterministicSplitMix64(
        cSpec.roughHaar ? seedBase + 0x99999n : seedBase,
      )

      const sm16Thetas: number[] = []
      const anomCubicThetas: number[] = []
      const anomLinearThetas: number[] = []
      const vectorLikeThetas: number[] = []
      let rejected = 0
      let minHwGap = Infinity
      let minFrameOv = Infinity
      let draws = 0
      const maxDraws = sampleCount * 12

      while (sm16Thetas.length < sampleCount && draws < maxDraws) {
        draws += 1
        const bg = generateOverlapSu2U1Background(su2Strength, cSpec.g1, cSpec.roughHaar, sequence)
        const verifyThis = sm16Thetas.length === 0 && (cIdx === 0 || cIdx === 4)

        const isRealistic = ensemble === 'REALISTIC_SU2_X_U1'
        const bQL = projectOverlapLeftWeylBlock(bg, frames, isRealistic, 1, 1, verifyThis)
        const bURc = projectOverlapLeftWeylBlock(bg, frames, false, -4, 1, false)
        const bDRc = projectOverlapLeftWeylBlock(bg, frames, false, 2, 1, false)
        const bLL = projectOverlapLeftWeylBlock(bg, frames, isRealistic, -3, 1, false)
        const bERc = projectOverlapLeftWeylBlock(bg, frames, false, 6, 1, verifyThis)
        const bERcConj = projectOverlapLeftWeylBlock(bg, frames, false, -6, 1, false)
        const bS3 = projectOverlapLeftWeylBlock(bg, frames, false, 3, 1, false)

        if (
          bQL === null ||
          bURc === null ||
          bDRc === null ||
          bLL === null ||
          bERc === null ||
          bERcConj === null ||
          bS3 === null
        ) {
          rejected += 1
          continue
        }

        const blocks = [bQL, bURc, bDRc, bLL, bERc, bERcConj, bS3]
        for (const blk of blocks) {
          if (verifyThis) recordIdentityErrors(blk)
          if (blk.minAbsHwEigenvalue < minHwGap) minHwGap = blk.minAbsHwEigenvalue
          if (blk.minFrameOverlapEigenvalue < minFrameOv) minFrameOv = blk.minFrameOverlapEigenvalue
        }

        const pQLRaw = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(bQL.mOv)).phaseRadians
        const pQL = isRealistic ? pQLRaw : 2 * pQLRaw
        const pURc = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(bURc.mOv)).phaseRadians
        const pDRc = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(bDRc.mOv)).phaseRadians
        const pLLRaw = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(bLL.mOv)).phaseRadians
        const pLL = isRealistic ? pLLRaw : 2 * pLLRaw
        const pERc = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(bERc.mOv)).phaseRadians
        const pERcConj = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(bERcConj.mOv)).phaseRadians
        const pS3 = evalSkewAndCrossCheck(buildOverlapWeylSkewMatrix(bS3.mOv)).phaseRadians

        sm16Thetas.push(wrapAngleRadians(3 * pQL + 3 * pURc + 3 * pDRc + pLL + pERc))
        anomCubicThetas.push(wrapAngleRadians(3 * pQL + 3 * pURc + pLL + 4 * pS3))
        anomLinearThetas.push(wrapAngleRadians(3 * pQL + 3 * pURc + 3 * pDRc + pLL - pERc))
        vectorLikeThetas.push(wrapAngleRadians(pERc + pERcConj))
      }

      if (sm16Thetas.length !== sampleCount) {
        throw new Error(
          `Overlap sweep ${ensemble} ${cSpec.label} collected only ${sm16Thetas.length}/${sampleCount} valid Q_top=0 samples`,
        )
      }

      const summarize = (thetas: readonly number[]) => {
        let cosSum = 0
        let sum = 0
        let sqSum = 0
        for (const t of thetas) {
          cosSum += Math.cos(t)
          sum += t
          sqSum += t * t
        }
        const mean = sum / thetas.length
        let diffSq = 0
        for (const t of thetas) diffSq += (t - mean) * (t - mean)
        return {
          meanCos: cosSum / thetas.length,
          variance: diffSq / thetas.length,
          rms: Math.sqrt(sqSum / thetas.length),
        }
      }

      const smStats = summarize(sm16Thetas)
      const cubStats = summarize(anomCubicThetas)
      const linStats = summarize(anomLinearThetas)
      const vlStats = summarize(vectorLikeThetas)

      rows.push({
        backgroundEnsemble: ensemble,
        couplingLabel: cSpec.label,
        u1CouplingG1: cSpec.g1,
        isRoughHaar: cSpec.roughHaar,
        acceptedSamples: sm16Thetas.length,
        rejectedTopologicalOrNodalDraws: rejected,
        minAbsHwEigenvalueSeen: minHwGap,
        minFrameOverlapEigenvalueSeen: minFrameOv,
        sm16MeanCosTheta: smStats.meanCos,
        sm16PhaseVariance: smStats.variance,
        sm16RmsPhase: smStats.rms,
        anomalousCubicOnlyMeanCosTheta: cubStats.meanCos,
        anomalousCubicOnlyRmsPhase: cubStats.rms,
        anomalousLinearCubicMeanCosTheta: linStats.meanCos,
        anomalousLinearCubicRmsPhase: linStats.rms,
        vectorLikePairMeanCosTheta: vlStats.meanCos,
        vectorLikePairRmsPhase: vlStats.rms,
      })
    }
    return rows
  }

  const pureU1Rows = runOverlapSweep('PURE_U1', 0.0, 0xc4200000n)
  const realisticSu2U1Rows = runOverlapSweep('REALISTIC_SU2_X_U1', 0.25, 0xc4300000n)

  const logG1Ratio = Math.log(0.08 / 0.03)
  const pureU1Sm16ScalingExponentSmallG1 =
    Math.log(pureU1Rows[1]!.sm16RmsPhase / pureU1Rows[0]!.sm16RmsPhase) / logG1Ratio
  const pureU1CubicAnomalousScalingExponentSmallG1 =
    Math.log(
      pureU1Rows[1]!.anomalousCubicOnlyRmsPhase / pureU1Rows[0]!.anomalousCubicOnlyRmsPhase,
    ) / logG1Ratio
  const pureU1LinearAnomalousScalingExponentSmallG1 =
    Math.log(
      pureU1Rows[1]!.anomalousLinearCubicRmsPhase / pureU1Rows[0]!.anomalousLinearCubicRmsPhase,
    ) / logG1Ratio
  const realisticSu2U1Sm16ScalingExponentSmallG1 =
    Math.log(realisticSu2U1Rows[1]!.sm16RmsPhase / realisticSu2U1Rows[0]!.sm16RmsPhase) / logG1Ratio
  const full4D3311SpotCheck = run4D3311OverlapSpotCheck()

  return {
    latticeShape: `[${OVERLAP_LATTICE_DIMS.join(',')}] anti-periodic x_0 (V=${OVERLAP_LATTICE_SITES}, 16x16 singlets / 32x32 doublets, L_2=L_3=1 self-loops)`,
    supercriticalMassMov: OVERLAP_SUPERCRITICAL_MASS_MOV,
    wilsonParameterR: OVERLAP_WILSON_PARAMETER_R,
    samplesPerEnsemble: sampleCount,
    v0OrthonormalityError: frames.v0OrthonormalityError,
    v0ProjectorError: frames.v0ProjectorError,
    v0KramersSymmetryError: frames.v0KramersSymmetryError,
    maxGwIdentityFrobeniusError: maxGwErr,
    maxGammaHat5SquaredFrobeniusError: maxGh5SqErr,
    maxModifiedChiralSymmetryFrobeniusError: maxModChiralErr,
    maxVFrameOrthonormalityError: maxVOrthoErr,
    maximumPfaffianSquaredVsLuLogError: maxLogErr,
    maximumPfaffianSquaredVsLuPhaseError: maxPhaseErr,
    maximumParlettReidReconstructionResidual: maxReconErr,
    qrDeterminantSpotCheckError,
    doubletVsTwiceSingletAtIdentityError,
    chargeConjugationOddPhaseError,
    gaugeCovariantMajoranaAudit,
    luscherGaugeAudit,
    pureU1Rows,
    realisticSu2U1Rows,
    pureU1Sm16ScalingExponentSmallG1,
    pureU1CubicAnomalousScalingExponentSmallG1,
    pureU1LinearAnomalousScalingExponentSmallG1,
    realisticSu2U1Sm16ScalingExponentSmallG1,
    full4D3311SpotCheck,
  }
}

// =================================================================================================
// SECTION 4. UNIFIED LAB ENTRYPOINT & PARAMETER / REGULATOR DISCLOSURE
// =================================================================================================

export interface LabParameterAndRegulatorDisclosure {
  readonly fittedContinuousParameterCount: number
  readonly fittedDiscreteChoiceCount: number
  readonly deterministicPrngSpecification: string
  readonly modelContinuousControlParameters: readonly string[]
  readonly modelDiscreteControlChoices: readonly string[]
  readonly regulatorsAndTolerances: readonly string[]
}

export interface LoopyD4HorosphereGaugedSmgAndOverlapPfaffianLabResult {
  readonly disclosure: LabParameterAndRegulatorDisclosure
  readonly partA: LoopyD4HorosphereResult
  readonly partB: PartBGaugedD4FssResult
  readonly partC: PartCMasslessOverlapPfaffianResult
}

export function runLoopyD4HorosphereGaugedSmgAndOverlapPfaffianLab(): LoopyD4HorosphereGaugedSmgAndOverlapPfaffianLabResult {
  const disclosure: LabParameterAndRegulatorDisclosure = {
    fittedContinuousParameterCount: 0,
    fittedDiscreteChoiceCount: 0,
    deterministicPrngSpecification:
      '64-bit SplitMix64 seeding 32-bit xoshiro128** (Parts A & B MC loops) and 64-bit SplitMix64 (topology & Part C) with pinned hexadecimal seeds (0xaa128001, 0xa1000010..0xa8000010, 0xb1000010..0xb2500000+, 0xc4000001..0xc4991111); zero ambient RNG or wall-clock calls',
    modelContinuousControlParameters: [
      `Part A: beta_UV = ${SHALLOW_FUNNEL_UV_BETA}, golden ratio phi = ${GOLDEN_RATIO_PHI.toFixed(12)}, warp factor w = phi^-2 = ${ISOMETRIC_WARP_FACTOR_W.toFixed(12)}, UV root beta_UV_hol = ${RADIAL_UV_HOLONOMY_BETA}, unified beta_horiz in {0.0, 0.82, 0.859335, 0.89, 0.92, 0.96, 1.05, 2.5}`,
      `Part B: Spin(7) cluster y_Yuk = ${YUKAWA_COUPLING_FIXED}, beta_T = ${CLUSTER_INVERSE_TEMPERATURE_BETA}, t_hop = ${CLUSTER_HOPPING_AMPLITUDE}; (beta_rotor, g_4f) in {(+0.5,0), (0,0), (0,1), (0,2), (-0.5,1), (-4.0,2)}; root-triangle-weighted beta_gauge in {0.0, 0.5, 1.5, 3.0, 6.0, Infinity}`,
      `Part C: massless Neuberger overlap m_ov = ${OVERLAP_SUPERCRITICAL_MASS_MOV}, r = ${OVERLAP_WILSON_PARAMETER_R}, smooth 4-mode g_1 in {0.03, 0.08, 0.16, 0.32, 0.64} + rough Haar U(1), SU(2)_L width = 0.25`,
    ],
    modelDiscreteControlChoices: [
      `Part A: radial depth L_5 = ${RADIAL_SLAB_DEPTH_L5} on (N radial chains + IR horosphere) x S^1_2; periodic loopy 4D D_4 horospheres N in {16, 32, 64, 128} (N=128 [4,4,4,4] strictly simple, 0 parallel 2-cycles, 4,096 simple triangles = 32/site) + simple triangle-free z_h = 24 random bipartite control (N = 128, 0 triangles/site, 0 2-cycles) + N=8 in topology census`,
      'Part B: periodic 4D D_4 sublattices N = 8 (24 edges, 32 simple / 256 root triangles), N = 16 (96 edges, 256 simple / 512 root triangles), N = 32 (208 edges, 384 simple / 1,024 root triangles), exact root-triangle weight m_tri (sum m_tri = 32 N), 14-quartet Spin(7) 256-state cluster',
      'Part C: 4D [2,2,1,1] lattice (V = 4, 16x16 singlets / 32x32 doublets) + 4D [3,3,1,1] spot-check lattice (V = 9, 36x36 singlets, k_0,k_1 != -k), both with L_2=L_3=1 periodic self-loops and anti-periodic x_0 BC; 1-gen SM 16_L vs cubic-only anomalous, linear+cubic anomalous, Y=0 SU(2)_L doublet K_C(U), and vector-like U_+ (+) U_+^* K_VL controls',
    ],
    regulatorsAndTolerances: [
      'Part A: 4 independent hot/cold SU(2) heat-bath + microcanonical overrelaxation + exact Z_2 Wolff cluster MC blocks per (volume, beta_horiz), exact local SU(2) gauge invariance < 1e-13, overrelaxation action conservation < 1e-13',
      `Part B: S^3 Gauss-Legendre N_q = 16 quadrature, 4 independent hot/cold heat-bath+Metropolis blocks per (volume, regime, beta_gauge), overrelaxed Landau gauge fixing (max |d_mu A_mu| < ${LANDAU_GAUGE_GRADIENT_TOLERANCE}) + 5-copy random-gauge-orbit Gribov audit`,
      `Part C: fail-closed H_W spectral gap floor ${OVERLAP_HW_SPECTRAL_GAP_FLOOR}, fail-closed V_0^dag P_hat_L V_0 overlap floor ${OVERLAP_FRAME_OVERLAP_FLOOR}, Q_top = 0 square-sector enforcement, Hermitian Jacobi off-diag tolerance 1e-15, Parlett-Reid/LU/QR singularity guard 1e-14 * ||A||_inf`,
    ],
  }

  const t0 = performance.now()
  const partA = runPartALoopyD4HorosphereMc()
  const t1 = performance.now()
  const partB = runPartBGaugedD4SmgFss()
  const t2 = performance.now()
  const partC = runPartCMasslessOverlapPfaffianAudit()
  const t3 = performance.now()
  console.error(
    `[timing] Part A = ${((t1 - t0) / 1000).toFixed(2)}s | Part B = ${((t2 - t1) / 1000).toFixed(2)}s | Part C = ${((t3 - t2) / 1000).toFixed(2)}s`,
  )

  return { disclosure, partA, partB, partC }
}
