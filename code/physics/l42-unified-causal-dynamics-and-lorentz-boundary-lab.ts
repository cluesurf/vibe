// =================================================================================================
// UNIFIED CAUSAL QUANTUM DYNAMICS ON D_{3,1} SUBSET L_{4,2} = D_{3,1} (+) U
// AND UNIVERSAL RADIATIVE LORENTZ BOUNDARY LAB
// =================================================================================================
//
// Strictly deterministic (zero Math.random(), zero wall-clock seeds, zero silent clamp sentinels),
// zero external dependencies, strict TypeScript clean (--strict --noUncheckedIndexedAccess).
//
// Mirrors the three Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/L42UnifiedCausalDynamicsAndLorentzBoundary.lean`:
//   1. `thm_l42_unified_spinor_link_gauss_and_monodromy`
//   2. `thm_l42_universal_finite_degree_lorentz_tensor_floor`
//   3. `thm_l42_warped_ir_lorentz_suppression_dichotomy`

const PI = Math.PI
export const PHI_GOLD = 0.5 * (1 + Math.sqrt(5))
export const WARP_LAMBDA_CELL = PHI_GOLD * PHI_GOLD // (3 + sqrt(5)) / 2 = 2.618033988749895
export const CRAB_NEBULA_LV_BOUND = 1.0e-15

// =================================================================================================
// COMPLEX ARITHMETIC & MATRIX HELPERS
// =================================================================================================

export interface Complex {
  readonly re: number
  readonly im: number
}

export const C0: Complex = { re: 0, im: 0 }
export const C1: Complex = { re: 1, im: 0 }
export const CI: Complex = { re: 0, im: 1 }

export function cx(re: number, im = 0): Complex {
  return { re, im }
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

export function cScale(s: number, a: Complex): Complex {
  return { re: s * a.re, im: s * a.im }
}

export function cConj(a: Complex): Complex {
  return { re: a.re, im: -a.im }
}

export function cAbsSq(a: Complex): number {
  return a.re * a.re + a.im * a.im
}

export function cAbs(a: Complex): number {
  return Math.hypot(a.re, a.im)
}

export function cDiv(a: Complex, b: Complex): Complex {
  const denom = cAbsSq(b)
  return {
    re: (a.re * b.re + a.im * b.im) / denom,
    im: (a.im * b.re - a.re * b.im) / denom,
  }
}

export function cExpI(theta: number): Complex {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

export type CMat = readonly (readonly Complex[])[]

export function cMatZero(rows: number, cols: number): Complex[][] {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => C0))
}

export function cMatEye(n: number): Complex[][] {
  const m = cMatZero(n, n)
  for (let i = 0; i < n; i += 1) m[i]![i] = C1
  return m
}

export function cMatMul(a: CMat, b: CMat): Complex[][] {
  const m = a.length
  const k = b.length
  const n = b[0]!.length
  const out = cMatZero(m, n)
  for (let i = 0; i < m; i += 1) {
    for (let j = 0; j < n; j += 1) {
      let re = 0
      let im = 0
      for (let r = 0; r < k; r += 1) {
        const av = a[i]![r]!
        const bv = b[r]![j]!
        re += av.re * bv.re - av.im * bv.im
        im += av.re * bv.im + av.im * bv.re
      }
      out[i]![j] = { re, im }
    }
  }
  return out
}

export function cMatDag(a: CMat): Complex[][] {
  const m = a.length
  const n = a[0]!.length
  const out = cMatZero(n, m)
  for (let i = 0; i < m; i += 1) {
    for (let j = 0; j < n; j += 1) {
      out[j]![i] = cConj(a[i]![j]!)
    }
  }
  return out
}

export function cMatSub(a: CMat, b: CMat): Complex[][] {
  return a.map((row, i) => row.map((v, j) => cSub(v, b[i]![j]!)))
}

export function cMatFrobNorm(a: CMat): number {
  let sum = 0
  for (let i = 0; i < a.length; i += 1) {
    const row = a[i]!
    for (let j = 0; j < row.length; j += 1) {
      sum += cAbsSq(row[j]!)
    }
  }
  return Math.sqrt(sum)
}

export function cMatTrace(a: CMat): Complex {
  let s = C0
  for (let i = 0; i < a.length; i += 1) s = cAdd(s, a[i]![i]!)
  return s
}

export function cDet2(m: CMat): Complex {
  return cSub(cMul(m[0]![0]!, m[1]![1]!), cMul(m[0]![1]!, m[1]![0]!))
}

export function cMatVec(a: CMat, v: readonly Complex[]): Complex[] {
  const m = a.length
  const n = v.length
  const out: Complex[] = new Array<Complex>(m)
  for (let i = 0; i < m; i += 1) {
    let re = 0
    let im = 0
    const row = a[i]!
    for (let j = 0; j < n; j += 1) {
      const av = row[j]!
      const bv = v[j]!
      re += av.re * bv.re - av.im * bv.im
      im += av.re * bv.im + av.im * bv.re
    }
    out[i] = { re, im }
  }
  return out
}

export function cVecInner(a: readonly Complex[], b: readonly Complex[]): Complex {
  let re = 0
  let im = 0
  for (let i = 0; i < a.length; i += 1) {
    const av = a[i]!
    const bv = b[i]!
    re += av.re * bv.re + av.im * bv.im
    im += av.re * bv.im - av.im * bv.re
  }
  return { re, im }
}

// =================================================================================================
// PART A: D_{3,1} SUBSET L_{4,2} GEOMETRY, 2T = SL(2,3) DOUBLE COVER, AND UNIFIED RULE U_DAGGER
// =================================================================================================

export type Vec4Int = readonly [number, number, number, number]

export const MINIMAL_D4_VECS: readonly Vec4Int[] = [
  // 6 future null rays (Delta t = +1, eta = 0)
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  // 12 spacelike D_3 links (Delta t = 0, eta = +2)
  [0, 1, 1, 0],
  [0, 1, -1, 0],
  [0, -1, 1, 0],
  [0, -1, -1, 0],
  [0, 1, 0, 1],
  [0, 1, 0, -1],
  [0, -1, 0, 1],
  [0, -1, 0, -1],
  [0, 0, 1, 1],
  [0, 0, 1, -1],
  [0, 0, -1, 1],
  [0, 0, -1, -1],
  // 6 past null rays (Delta t = -1, eta = 0)
  [-1, 1, 0, 0],
  [-1, -1, 0, 0],
  [-1, 0, 1, 0],
  [-1, 0, -1, 0],
  [-1, 0, 0, 1],
  [-1, 0, 0, -1],
]

export const FUTURE_NULL_RAYS: readonly (readonly [number, number, number])[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
]

export const SPACELIKE_D3_LINKS: readonly (readonly [number, number, number])[] =
  MINIMAL_D4_VECS.slice(6, 18).map((v) => [v[1], v[2], v[3]] as const)

export function minkowskiQuad4(v: Vec4Int): number {
  return -v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + v[3] * v[3]
}

export function euclidSq4(v: Vec4Int): number {
  return v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + v[3] * v[3]
}

export interface L42IncidenceAudit {
  readonly totalMinimalVectors: number
  readonly futureNullCount: number
  readonly spacelikeD3Count: number
  readonly pastNullCount: number
  readonly orderedOrthogonalNullPairs: number
  readonly orthogonalPairDifferencesInD3: number
  readonly octahedralCubicAnisotropy: number
  readonly d3LinkCubicAnisotropy: number
  readonly euclideanD4AnisotropyCancelSum: number
}

export function auditL42Incidence(): L42IncidenceAudit {
  let futureNullCount = 0
  let spacelikeD3Count = 0
  let pastNullCount = 0
  for (const v of MINIMAL_D4_VECS) {
    const q = minkowskiQuad4(v)
    if (v[0] === 1 && q === 0) futureNullCount += 1
    else if (v[0] === 0 && q === 2) spacelikeD3Count += 1
    else if (v[0] === -1 && q === 0) pastNullCount += 1
  }
  const d3Set = new Set(SPACELIKE_D3_LINKS.map((d) => `${d[0]},${d[1]},${d[2]}`))
  let orderedOrthogonalNullPairs = 0
  let orthogonalPairDifferencesInD3 = 0
  for (let a = 0; a < 6; a += 1) {
    for (let b = 0; b < 6; b += 1) {
      const ea = FUTURE_NULL_RAYS[a]!
      const eb = FUTURE_NULL_RAYS[b]!
      const dot = ea[0] * eb[0] + ea[1] * eb[1] + ea[2] * eb[2]
      if (dot === 0) {
        orderedOrthogonalNullPairs += 1
        const key = `${eb[0] - ea[0]},${eb[1] - ea[1]},${eb[2] - ea[2]}`
        if (d3Set.has(key)) orthogonalPairDifferencesInD3 += 1
      }
    }
  }
  // 4th-moment cubic anisotropy: x1^4 + x2^4 + x3^4 - 3 (x1^2 x2^2 + x2^2 x3^2 + x3^2 x1^2).
  // Each future null ray (+-1, 0, 0) contributes +1 (6 rays sum to +6).
  // Each spacelike D3 link (+-1, +-1, 0) contributes 2 - 3 = -1 (12 links sum to -12).
  // Including both future and past null shells (12 total) gives 2 * (+6) + (-12) = 0.
  const aniso = (x: readonly [number, number, number]): number =>
    x[0] ** 4 +
    x[1] ** 4 +
    x[2] ** 4 -
    3 * (x[0] ** 2 * x[1] ** 2 + x[1] ** 2 * x[2] ** 2 + x[2] ** 2 * x[0] ** 2)
  let octAniso = 0
  for (const r of FUTURE_NULL_RAYS) octAniso += aniso(r)
  let d3Aniso = 0
  for (const d of SPACELIKE_D3_LINKS) d3Aniso += aniso(d)
  return {
    totalMinimalVectors: MINIMAL_D4_VECS.length,
    futureNullCount,
    spacelikeD3Count,
    pastNullCount,
    orderedOrthogonalNullPairs,
    orthogonalPairDifferencesInD3,
    octahedralCubicAnisotropy: octAniso,
    d3LinkCubicAnisotropy: d3Aniso,
    euclideanD4AnisotropyCancelSum: 2 * octAniso + d3Aniso,
  }
}

// --- Exact 2T = SL(2, 3) subset SU(2) and SO(3) adjoint A_4 representation ---

export type Quat = readonly [number, number, number, number]

export function quatToSu2(q: Quat): Complex[][] {
  const [a, b, c, d] = q
  return [
    [cx(a, -d), cx(-c, -b)],
    [cx(c, -b), cx(a, d)],
  ]
}

export function su2ToSo3(u: CMat): number[][] {
  const sigmas: readonly CMat[] = [
    [
      [C0, C1],
      [C1, C0],
    ],
    [
      [C0, cx(0, -1)],
      [cx(0, 1), C0],
    ],
    [
      [C1, C0],
      [C0, cx(-1, 0)],
    ],
  ]
  const ud = cMatDag(u)
  const out: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let a = 0; a < 3; a += 1) {
    for (let b = 0; b < 3; b += 1) {
      const prod = cMatMul(cMatMul(sigmas[a]!, u), cMatMul(sigmas[b]!, ud))
      out[a]![b] = 0.5 * cMatTrace(prod).re
    }
  }
  return out
}

export function build2TGroup(): {
  readonly quats: readonly Quat[]
  readonly su2: readonly (readonly (readonly Complex[])[])[]
  readonly so3: readonly (readonly (readonly number[])[])[]
} {
  const quats: Quat[] = [
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
    [0, 0, 0, 1],
    [0, 0, 0, -1],
  ]
  for (const s0 of [-0.5, 0.5]) {
    for (const s1 of [-0.5, 0.5]) {
      for (const s2 of [-0.5, 0.5]) {
        for (const s3 of [-0.5, 0.5]) {
          quats.push([s0, s1, s2, s3])
        }
      }
    }
  }
  const su2 = quats.map(quatToSu2)
  const so3 = su2.map(su2ToSo3)
  return { quats, su2, so3 }
}

// Embed 2x2 SU(2) matrix into 3x3 gauge-matter matrix diag(U, 1) on C^3 = C^2_doublet (+) C^1_singlet
export function embedSu2In3(u2: CMat): Complex[][] {
  return [
    [u2[0]![0]!, u2[0]![1]!, C0],
    [u2[1]![0]!, u2[1]![1]!, C0],
    [C0, C0, C1],
  ]
}

// Smooth SU(2) rotation exp(-i (angle/2) (n . sigma))
export function su2FromAxisAngle(nx: number, ny: number, nz: number, angle: number): Complex[][] {
  const norm = Math.hypot(nx, ny, nz)
  if (norm === 0) return cMatEye(2)
  const ux = nx / norm
  const uy = ny / norm
  const uz = nz / norm
  const c = Math.cos(0.5 * angle)
  const s = Math.sin(0.5 * angle)
  return quatToSu2([c, s * ux, s * uy, s * uz])
}

// Hermitian unitary 6x6 octahedral Weyl reflection coin C_{Weyl, R} = 2 V_+ V_+^dag - I_6
export function buildOctahedralWeylCoin6(): Complex[][] {
  const a = 1 / Math.sqrt(6)
  const b = 1 / Math.sqrt(3)
  const vp: CMat = [
    [cx(a, 0), cx(a, 0)],
    [cx(a, 0), cx(-a, 0)],
    [cx(a, 0), cx(0, -a)],
    [cx(a, 0), cx(0, a)],
    [cx(b, 0), C0],
    [C0, cx(b, 0)],
  ]
  const prod = cMatMul(vp, cMatDag(vp))
  const out = cMatZero(6, 6)
  for (let i = 0; i < 6; i += 1) {
    for (let j = 0; j < 6; j += 1) {
      const val = cScale(2, prod[i]![j]!)
      out[i]![j] = i === j ? cSub(val, C1) : val
    }
  }
  return out
}

// Exact matrix exponential exp(i H) for small Hermitian matrix H via scaling-and-squaring Taylor series
export function hermExpI(h: CMat): Complex[][] {
  const n = h.length
  const norm = cMatFrobNorm(h)
  const s = Math.max(0, Math.ceil(Math.log2(Math.max(1, norm * 4))))
  const scale = 1 / 2 ** s
  const a: Complex[][] = h.map((row) => row.map((v) => cx(-v.im * scale, v.re * scale)))
  let sum = cMatEye(n)
  let term = cMatEye(n)
  for (let k = 1; k <= 24; k += 1) {
    term = cMatMul(term, a).map((row) => row.map((v) => cScale(1 / k, v)))
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        sum[i]![j] = cAdd(sum[i]![j]!, term[i]![j]!)
      }
    }
    if (cMatFrobNorm(term) < 1e-16) break
  }
  for (let p = 0; p < s; p += 1) {
    sum = cMatMul(sum, sum)
  }
  return sum
}

export interface UnifiedRulePartAResult {
  readonly incidence: L42IncidenceAudit
  readonly group2TOrder: number
  readonly groupA4DistinctCount: number
  readonly group2TUnitarityMaxErr: number
  readonly group2TDetMaxErr: number
  readonly group2TClosureVerified: boolean
  readonly spinorMonodromy2PiOverlapRe: number
  readonly spinorMonodromy2PiOverlapIm: number
  readonly bosonA4Control2PiOverlapRe: number
  readonly path2PiSpinorCosPhase: number
  readonly path2PiBosonCosPhase: number
  readonly latticeDim: number
  readonly unitarityErr: number
  readonly gauge2TCovarianceErr: number
  readonly gaugeSu2CovarianceErr: number
  readonly zeroLinkControlGaugeViolation: number
  readonly dynamicalGaussG0Err: number
  readonly dynamicalGaussG1Err: number
  readonly dynamicalElectricUnitarityErr: number
  readonly dynamicalElectricHopNonCommNorm: number
  readonly dynamicalZeroLinkGaussViolation: number
  readonly spacelikeMaxCommutatorT1: number
  readonly spacelikeMaxCommutatorT2: number
  readonly lightconeMinSignalT1: number
  readonly lightconeMinSignalT2: number
  readonly lightconeStateNormErrT2: number
  readonly twoBodyUnitarityErr: number
  readonly scatteringResults: readonly {
    readonly k: number
    readonly sUnitarityErr: number
    readonly sNontrivialNorm: number
    readonly freeControlNorm: number
    readonly opticalTheoremErr: number
    readonly liveWavepacketAgreementErr: number
  }[]
}

function siteIndex(x: number, y: number, z: number, lx: number, ly: number, lz: number): number {
  const xm = ((x % lx) + lx) % lx
  const ym = ((y % ly) + ly) % ly
  const zm = ((z % lz) + lz) % lz
  return (xm * ly + ym) * lz + zm
}

// Operator 1: Dense unitary U_dagger on a periodic Lx x Ly x Lz 3D spatial lattice with unified
// 36-dim site register (6 null rays x 2 Weyl spinor x 3 gauge-matter).
export function buildDenseUnifiedRule(
  lx: number,
  ly: number,
  lz: number,
  nullLinks: readonly (readonly CMat[])[],
  d3Links: readonly (readonly CMat[])[],
  gPlaq: number,
): Complex[][] {
  const nSites = lx * ly * lz
  const siteDim = 36
  const totalDim = nSites * siteDim
  const coin6 = buildOctahedralWeylCoin6()
  const out = cMatZero(totalDim, totalDim)

  // Elementary D_3 triangle at site x using three exact spacelike D_3 links:
  //   d_0 = (1, 1, 0), d_6 = (-1, 0, 1), and d_0 + d_6 = d_8 = (0, 1, 1).
  // Closed holonomy P(x) = U(x, d_8)^dag * U(x + d_0, d_6) * U(x, d_0) transforms adjointly at x.
  const wPlaqPerSite: Complex[][][] = new Array(nSites)
  for (let x = 0; x < lx; x += 1) {
    for (let y = 0; y < ly; y += 1) {
      for (let z = 0; z < lz; z += 1) {
        const s = siteIndex(x, y, z, lx, ly, lz)
        const sMid = siteIndex(x + 1, y + 1, z, lx, ly, lz)
        const u1 = d3Links[s]![0]!
        const u2 = d3Links[sMid]![6]!
        const u3 = d3Links[s]![8]!
        const p2 = cMatMul(cMatMul(cMatDag(u3), u2), u1)
        const p3 = embedSu2In3(p2)
        const p3d = cMatDag(p3)
        const hGauge = cMatZero(3, 3)
        for (let a = 0; a < 3; a += 1) {
          for (let b = 0; b < 3; b += 1) {
            const diff = cSub(p3[a]![b]!, p3d[a]![b]!)
            hGauge[a]![b] = cx(0.5 * diff.im, -0.5 * diff.re)
          }
        }
        const hLoc = cMatZero(6, 6)
        for (let sp = 0; sp < 2; sp += 1) {
          const sign = sp === 0 ? 1 : -1
          for (let a = 0; a < 3; a += 1) {
            for (let b = 0; b < 3; b += 1) {
              hLoc[sp * 3 + a]![sp * 3 + b] = cScale(gPlaq * sign, hGauge[a]![b]!)
            }
          }
        }
        wPlaqPerSite[s] = hermExpI(hLoc)
      }
    }
  }

  for (let x = 0; x < lx; x += 1) {
    for (let y = 0; y < ly; y += 1) {
      for (let z = 0; z < lz; z += 1) {
        const sSrc = siteIndex(x, y, z, lx, ly, lz)
        for (let rIn = 0; rIn < 6; rIn += 1) {
          const er = FUTURE_NULL_RAYS[rIn]!
          const sDst = siteIndex(x + er[0], y + er[1], z + er[2], lx, ly, lz)
          const uLink3 = embedSu2In3(nullLinks[sSrc]![rIn]!)
          const wDst = wPlaqPerSite[sDst]!
          const smOp = cMatZero(6, 6)
          for (let spOut = 0; spOut < 2; spOut += 1) {
            for (let cOut = 0; cOut < 3; cOut += 1) {
              for (let spIn = 0; spIn < 2; spIn += 1) {
                for (let cIn = 0; cIn < 3; cIn += 1) {
                  let acc = C0
                  for (let cm = 0; cm < 3; cm += 1) {
                    acc = cAdd(acc, cMul(wDst[spOut * 3 + cOut]![spIn * 3 + cm]!, uLink3[cm]![cIn]!))
                  }
                  smOp[spOut * 3 + cOut]![spIn * 3 + cIn] = acc
                }
              }
            }
          }
          for (let rOut = 0; rOut < 6; rOut += 1) {
            const cVal = coin6[rOut]![rIn]!
            if (cAbsSq(cVal) < 1e-32) continue
            for (let smOut = 0; smOut < 6; smOut += 1) {
              const rowIdx = sDst * siteDim + rOut * 6 + smOut
              for (let smIn = 0; smIn < 6; smIn += 1) {
                const colIdx = sSrc * siteDim + rIn * 6 + smIn
                out[rowIdx]![colIdx] = cAdd(
                  out[rowIdx]![colIdx]!,
                  cMul(cVal, smOp[smOut]![smIn]!),
                )
              }
            }
          }
        }
      }
    }
  }
  return out
}

export function gaugeTransformLinks(
  lx: number,
  ly: number,
  lz: number,
  nullLinks: readonly (readonly CMat[])[],
  d3Links: readonly (readonly CMat[])[],
  omegaPerSite: readonly CMat[],
): {
  readonly nullPrime: Complex[][][][]
  readonly d3Prime: Complex[][][][]
  readonly omegaGlobal: Complex[][]
} {
  const nSites = lx * ly * lz
  const siteDim = 36
  const nullPrime: Complex[][][][] = new Array(nSites)
  const d3Prime: Complex[][][][] = new Array(nSites)
  for (let x = 0; x < lx; x += 1) {
    for (let y = 0; y < ly; y += 1) {
      for (let z = 0; z < lz; z += 1) {
        const s = siteIndex(x, y, z, lx, ly, lz)
        const omSrcDag = cMatDag(omegaPerSite[s]!)
        nullPrime[s] = FUTURE_NULL_RAYS.map((er, r) => {
          const sDst = siteIndex(x + er[0], y + er[1], z + er[2], lx, ly, lz)
          return cMatMul(cMatMul(omegaPerSite[sDst]!, nullLinks[s]![r]!), omSrcDag)
        })
        d3Prime[s] = SPACELIKE_D3_LINKS.map((d, j) => {
          const sDst = siteIndex(x + d[0], y + d[1], z + d[2], lx, ly, lz)
          return cMatMul(cMatMul(omegaPerSite[sDst]!, d3Links[s]![j]!), omSrcDag)
        })
      }
    }
  }
  const omegaGlobal = cMatZero(nSites * siteDim, nSites * siteDim)
  for (let s = 0; s < nSites; s += 1) {
    const om3 = embedSu2In3(omegaPerSite[s]!)
    for (let r = 0; r < 6; r += 1) {
      for (let sp = 0; sp < 2; sp += 1) {
        const base = s * siteDim + r * 6 + sp * 3
        for (let a = 0; a < 3; a += 1) {
          for (let b = 0; b < 3; b += 1) {
            omegaGlobal[base + a]![base + b] = om3[a]![b]!
          }
        }
      }
    }
  }
  return { nullPrime, d3Prime, omegaGlobal }
}

// Operator 2: Dynamical 2-site 2T quantum-link system on C^2_site (x) C^2_color (x) C[2T] (dim = 96).
// Includes BOTH covariant hopping U_hop AND a genuinely non-commuting conjugation-invariant
// electric-field link kinetic unitary U_E = exp(i eps H_E) built from the order-4 conjugacy class
// C_4 = {+-Q_i, +-Q_j, +-Q_k} of 2T. Verifies [U_E U_hop, G_0(g)] = 0 and [U_E U_hop, G_1(g)] = 0
// for all 24 elements g in 2T, verifies [U_E, U_hop] != 0 (non-static link dynamics), and verifies
// the 0-link (frozen identity link) control violates G_0(g) commutation.
function verifyDynamicalQuantumLinkGaussLaw(group2T: readonly CMat[]): {
  readonly g0Err: number
  readonly g1Err: number
  readonly electricUnitarityErr: number
  readonly electricHopNonCommNorm: number
  readonly zeroLinkGaussViolation: number
} {
  const nG = group2T.length
  const findIdx = (m: CMat): number => {
    for (let k = 0; k < nG; k += 1) {
      if (cMatFrobNorm(cMatSub(m, group2T[k]!)) < 1e-11) return k
    }
    throw new Error('2T group closure failed')
  }
  const mulTable: number[][] = Array.from({ length: nG }, (_, i) =>
    Array.from({ length: nG }, (_, j) => findIdx(cMatMul(group2T[i]!, group2T[j]!))),
  )
  const invTable: number[] = Array.from({ length: nG }, (_, i) => findIdx(cMatDag(group2T[i]!)))

  const dim = 2 * 2 * nG
  const idx = (site: number, col: number, h: number): number => (site * 2 + col) * nG + h

  // Covariant hopping unitary U_hop
  const invSqrt2 = Math.SQRT1_2
  const uHop = cMatZero(dim, dim)
  const uHopFrozen = cMatZero(dim, dim)
  const eye2 = cMatEye(2)
  for (let h = 0; h < nG; h += 1) {
    const uh = group2T[h]!
    const uhd = cMatDag(uh)
    for (let c = 0; c < 2; c += 1) {
      const col0 = idx(0, c, h)
      const col1 = idx(1, c, h)
      uHop[idx(0, c, h)]![col0] = cx(invSqrt2, 0)
      uHop[idx(1, c, h)]![col1] = cx(invSqrt2, 0)
      uHopFrozen[idx(0, c, h)]![col0] = cx(invSqrt2, 0)
      uHopFrozen[idx(1, c, h)]![col1] = cx(invSqrt2, 0)
      for (let cp = 0; cp < 2; cp += 1) {
        uHop[idx(1, cp, h)]![col0] = cScale(invSqrt2, uh[cp]![c]!)
        uHop[idx(0, cp, h)]![col1] = cScale(-invSqrt2, uhd[cp]![c]!)
        uHopFrozen[idx(1, cp, h)]![col0] = cScale(invSqrt2, eye2[cp]![c]!)
        uHopFrozen[idx(0, cp, h)]![col1] = cScale(-invSqrt2, eye2[cp]![c]!)
      }
    }
  }

  // Conjugation-invariant electric-field Hamiltonian H_E on C[2T]:
  // Indices 2..7 in build2TGroup() are the exact order-6 conjugacy class C_4 = {+-Q_i, +-Q_j, +-Q_k}.
  // (H_E)_{h', h} = 1 if h' * h^{-1} in C_4, else 0. Since C_4 = C_4^{-1} and g C_4 g^{-1} = C_4,
  // H_E is Hermitian and commutes with both left and right regular representations of 2T!
  const class4 = [2, 3, 4, 5, 6, 7]
  const hElec24 = cMatZero(nG, nG)
  for (let h = 0; h < nG; h += 1) {
    for (const cIdx of class4) {
      const hp = mulTable[cIdx]![h]!
      hElec24[hp]![h] = cAdd(hElec24[hp]![h]!, C1)
    }
  }
  const epsElec = 0.45
  const hElecScaled = hElec24.map((row) => row.map((v) => cScale(epsElec, v)))
  const uElec24 = hermExpI(hElecScaled)
  const electricUnitarityErr = cMatFrobNorm(
    cMatSub(cMatMul(cMatDag(uElec24), uElec24), cMatEye(nG)),
  )

  // Lift U_E = I_site (x) I_color (x) uElec24 to full 96-dim Hilbert space
  const uElecFull = cMatZero(dim, dim)
  for (let site = 0; site < 2; site += 1) {
    for (let c = 0; c < 2; c += 1) {
      for (let hp = 0; hp < nG; hp += 1) {
        for (let h = 0; h < nG; h += 1) {
          uElecFull[idx(site, c, hp)]![idx(site, c, h)] = uElec24[hp]![h]!
        }
      }
    }
  }

  const uDyn = cMatMul(uElecFull, uHop)
  const electricHopNonCommNorm = cMatFrobNorm(
    cMatSub(cMatMul(uElecFull, uHop), cMatMul(uHop, uElecFull)),
  )

  let g0Err = 0
  let g1Err = 0
  let zeroLinkGaussViolation = 0
  for (let g = 0; g < nG; g += 1) {
    const ug = group2T[g]!
    const gInv = invTable[g]!
    // G_0(g): matter at site 0 transforms by ug, site 1 invariant, link h -> h * g^{-1}
    const g0Mat = cMatZero(dim, dim)
    // G_1(g): matter at site 1 transforms by ug, site 0 invariant, link h -> g * h
    const g1Mat = cMatZero(dim, dim)
    for (let h = 0; h < nG; h += 1) {
      const hRight = mulTable[h]![gInv]!
      const hLeft = mulTable[g]![h]!
      for (let c = 0; c < 2; c += 1) {
        for (let cp = 0; cp < 2; cp += 1) {
          g0Mat[idx(0, cp, hRight)]![idx(0, c, h)] = ug[cp]![c]!
          g1Mat[idx(1, cp, hLeft)]![idx(1, c, h)] = ug[cp]![c]!
        }
        g0Mat[idx(1, c, hRight)]![idx(1, c, h)] = C1
        g1Mat[idx(0, c, hLeft)]![idx(0, c, h)] = C1
      }
    }
    const e0 = cMatFrobNorm(cMatSub(cMatMul(uDyn, g0Mat), cMatMul(g0Mat, uDyn)))
    const e1 = cMatFrobNorm(cMatSub(cMatMul(uDyn, g1Mat), cMatMul(g1Mat, uDyn)))
    const eFrozen = cMatFrobNorm(
      cMatSub(cMatMul(uHopFrozen, g0Mat), cMatMul(g0Mat, uHopFrozen)),
    )
    if (e0 > g0Err) g0Err = e0
    if (e1 > g1Err) g1Err = e1
    if (eFrozen > zeroLinkGaussViolation) zeroLinkGaussViolation = eFrozen
  }
  return {
    g0Err,
    g1Err,
    electricUnitarityErr,
    electricHopNonCommNorm,
    zeroLinkGaussViolation,
  }
}

// Operator 3: Sparse 7x7x7 3D Minkowski light-cone causality walk using genuine non-Abelian
// 2T subset SU(2) link matrices on C^6_ray (x) C^2_doublet (siteDim = 12, total dim = 4,116).
function verifyStrictLightconeCausality3D(group2T: readonly CMat[]): {
  readonly spacelikeMaxT1: number
  readonly spacelikeMaxT2: number
  readonly lightconeMinT1: number
  readonly lightconeMinT2: number
  readonly stateNormErrT2: number
} {
  const L = 7
  const nSites = L * L * L
  const siteDim = 12 // 6 future null rays x 2 SU(2) doublet components
  const coin6 = buildOctahedralWeylCoin6()
  const linkPerSiteRay: CMat[][] = Array.from({ length: nSites }, (_, s) =>
    Array.from({ length: 6 }, (_, r) => group2T[(s * 7 + r * 5 + 3) % 24]!),
  )

  const step = (psi: readonly Complex[]): Complex[] => {
    const tmp = new Array<Complex>(psi.length).fill(C0)
    for (let x = 0; x < L; x += 1) {
      for (let y = 0; y < L; y += 1) {
        for (let z = 0; z < L; z += 1) {
          const sSrc = siteIndex(x, y, z, L, L, L)
          for (let r = 0; r < 6; r += 1) {
            const er = FUTURE_NULL_RAYS[r]!
            const sDst = siteIndex(x + er[0], y + er[1], z + er[2], L, L, L)
            const u = linkPerSiteRay[sSrc]![r]!
            const v0 = psi[sSrc * siteDim + r * 2 + 0]!
            const v1 = psi[sSrc * siteDim + r * 2 + 1]!
            tmp[sDst * siteDim + r * 2 + 0] = cAdd(cMul(u[0]![0]!, v0), cMul(u[0]![1]!, v1))
            tmp[sDst * siteDim + r * 2 + 1] = cAdd(cMul(u[1]![0]!, v0), cMul(u[1]![1]!, v1))
          }
        }
      }
    }
    const out = new Array<Complex>(psi.length).fill(C0)
    for (let s = 0; s < nSites; s += 1) {
      const base = s * siteDim
      for (let rOut = 0; rOut < 6; rOut += 1) {
        let acc0 = C0
        let acc1 = C0
        for (let rIn = 0; rIn < 6; rIn += 1) {
          const cVal = coin6[rOut]![rIn]!
          acc0 = cAdd(acc0, cMul(cVal, tmp[base + rIn * 2 + 0]!))
          acc1 = cAdd(acc1, cMul(cVal, tmp[base + rIn * 2 + 1]!))
        }
        out[base + rOut * 2 + 0] = acc0
        out[base + rOut * 2 + 1] = acc1
      }
    }
    return out
  }

  const s0 = siteIndex(3, 3, 3, L, L, L)
  const psi0 = new Array<Complex>(nSites * siteDim).fill(C0)
  for (let r = 0; r < 6; r += 1) {
    psi0[s0 * siteDim + r * 2 + 0] = cx(1 / Math.sqrt(12), 0)
    psi0[s0 * siteDim + r * 2 + 1] = cx(0, 1 / Math.sqrt(12))
  }
  const psi1 = step(psi0)
  const psi2 = step(psi1)

  const measureAt = (
    psi: readonly Complex[],
    t: number,
  ): { spacelikeMax: number; lightconeMin: number; totalNormSq: number } => {
    let spacelikeMax = 0
    let lightconeMin = Number.POSITIVE_INFINITY
    let totalNormSq = 0
    for (let x = 0; x < L; x += 1) {
      for (let y = 0; y < L; y += 1) {
        for (let z = 0; z < L; z += 1) {
          const dx = x - 3
          const dy = y - 3
          const dz = z - 3
          const r2 = dx * dx + dy * dy + dz * dz
          const l1 = Math.abs(dx) + Math.abs(dy) + Math.abs(dz)
          const s = siteIndex(x, y, z, L, L, L)
          let normSq = 0
          for (let k = 0; k < siteDim; k += 1) normSq += cAbsSq(psi[s * siteDim + k]!)
          totalNormSq += normSq
          const amp = Math.sqrt(normSq)
          if (r2 > t * t) {
            if (amp > spacelikeMax) spacelikeMax = amp
          } else if (l1 === t) {
            if (amp < lightconeMin) lightconeMin = amp
          }
        }
      }
    }
    return { spacelikeMax, lightconeMin, totalNormSq }
  }

  const m1 = measureAt(psi1, 1)
  const m2 = measureAt(psi2, 2)
  return {
    spacelikeMaxT1: m1.spacelikeMax,
    spacelikeMaxT2: m2.spacelikeMax,
    lightconeMinT1: m1.lightconeMin,
    lightconeMinT2: m2.lightconeMin,
    stateNormErrT2: Math.abs(m2.totalNormSq - 1),
  }
}

// Operator 4: Live 2-wavepacket interacting scattering on a 1D null-ray channel of U_dagger.
function runLiveTwoWavepacketScattering(gInt: number): {
  readonly twoBodyUnitarityErr: number
  readonly results: readonly {
    readonly k: number
    readonly sUnitarityErr: number
    readonly sNontrivialNorm: number
    readonly freeControlNorm: number
    readonly opticalTheoremErr: number
    readonly liveWavepacketAgreementErr: number
  }[]
} {
  const theta = 0.55
  const cT = Math.cos(theta)
  const sT = Math.sin(theta)
  const coin2: CMat = [
    [cx(cT, 0), cx(0, -sT)],
    [cx(0, -sT), cx(cT, 0)],
  ]

  const coin4 = cMatZero(4, 4)
  for (let a = 0; a < 2; a += 1) {
    for (let b = 0; b < 2; b += 1) {
      for (let ap = 0; ap < 2; ap += 1) {
        for (let bp = 0; bp < 2; bp += 1) {
          coin4[a * 2 + b]![ap * 2 + bp] = cMul(coin2[a]![ap]!, coin2[b]![bp]!)
        }
      }
    }
  }

  const lRing = 24
  const dimRing = 4 * lRing
  const uRel = cMatZero(dimRing, dimRing)
  const phaseInt = cExpI(gInt)
  for (let r = 0; r < lRing; r += 1) {
    for (let sIn = 0; sIn < 4; sIn += 1) {
      const s1 = sIn >> 1
      const s2 = sIn & 1
      const dr = 2 * (s2 - s1)
      const rDst = (((r + dr) % lRing) + lRing) % lRing
      const intFac = rDst === 0 ? phaseInt : C1
      for (let sOut = 0; sOut < 4; sOut += 1) {
        uRel[rDst * 4 + sOut]![r * 4 + sIn] = cMul(intFac, coin4[sOut]![sIn]!)
      }
    }
  }
  const twoBodyUnitarityErr = cMatFrobNorm(cMatSub(cMatMul(cMatDag(uRel), uRel), cMatEye(dimRing)))

  const oneBodyEig = (
    k: number,
  ): { readonly E: number; readonly vPlus: readonly [Complex, Complex]; readonly vel: number } => {
    const cosE = cT * Math.cos(k)
    const E = Math.acos(cosE)
    const a00 = cSub(cScale(cT, cExpI(-k)), cExpI(-E))
    const a01 = cMul(cx(0, -sT), cExpI(k))
    const v0 = a01
    const v1 = cScale(-1, a00)
    const norm = Math.sqrt(cAbsSq(v0) + cAbsSq(v1))
    const vel = (cT * Math.sin(k)) / Math.sin(E)
    return { E, vPlus: [cScale(1 / norm, v0), cScale(1 / norm, v1)], vel }
  }

  const solveExactScattering = (
    k: number,
    gVal: number,
  ): { readonly tAmp: Complex; readonly rAmp: Complex; readonly S2: Complex[][] } => {
    const { E, vPlus } = oneBodyEig(k)
    const z = cExpI(-2 * E)
    const q = 2 * k
    const { vPlus: vMinus } = oneBodyEig(-k)
    const chiRight: Complex[] = [
      cMul(vPlus[0], vMinus[0]),
      cMul(vPlus[0], vMinus[1]),
      cMul(vPlus[1], vMinus[0]),
      cMul(vPlus[1], vMinus[1]),
    ]
    const chiLeft: Complex[] = [
      cMul(vMinus[0], vPlus[0]),
      cMul(vMinus[0], vPlus[1]),
      cMul(vMinus[1], vPlus[0]),
      cMul(vMinus[1], vPlus[1]),
    ]

    const inv2 = (m: CMat): Complex[][] => {
      const det = cDet2(m)
      return [
        [cDiv(m[1]![1]!, det), cDiv(cScale(-1, m[0]![1]!), det)],
        [cDiv(cScale(-1, m[1]![0]!), det), cDiv(m[0]![0]!, det)],
      ]
    }
    const stayIdx = [0, 3] as const
    const moveIdx = [1, 2] as const
    const sub2 = (
      rows: readonly [number, number],
      cols: readonly [number, number],
    ): Complex[][] => [
      [coin4[rows[0]]![cols[0]]!, coin4[rows[0]]![cols[1]]!],
      [coin4[rows[1]]![cols[0]]!, coin4[rows[1]]![cols[1]]!],
    ]
    const css = sub2(stayIdx, stayIdx)
    const csm = sub2(stayIdx, moveIdx)
    const cms = sub2(moveIdx, stayIdx)
    const cmm = sub2(moveIdx, moveIdx)

    const scatter2 = (phi: Complex): Complex[][] => {
      const lhs: Complex[][] = [
        [cSub(z, cMul(phi, css[0]![0]!)), cScale(-1, cMul(phi, css[0]![1]!))],
        [cScale(-1, cMul(phi, css[1]![0]!)), cSub(z, cMul(phi, css[1]![1]!))],
      ]
      const lhsInv = inv2(lhs)
      const corr = cMatMul(cMatMul(cms, lhsInv), csm)
      const out = cMatZero(2, 2)
      for (let i = 0; i < 2; i += 1) {
        for (let j = 0; j < 2; j += 1) {
          const inner = cAdd(cmm[i]![j]!, cMul(phi, corr[i]![j]!))
          out[i]![j] = cDiv(cMul(phi, inner), z)
        }
      }
      return out
    }

    const mDef = scatter2(cExpI(gVal))
    const bR = chiRight[1]!
    const cR = chiRight[2]!
    const bL = chiLeft[1]!
    const cL = chiLeft[2]!
    const ep = cExpI(q)
    const em = cExpI(-q)

    const aMat: Complex[][] = [
      [
        cSub(bR, cMul(mDef[0]![1]!, cMul(ep, cR))),
        cScale(-1, cMul(mDef[0]![0]!, cMul(ep, bL))),
      ],
      [
        cScale(-1, cMul(mDef[1]![1]!, cMul(ep, cR))),
        cSub(cL, cMul(mDef[1]![0]!, cMul(ep, bL))),
      ],
    ]
    const rhs0 = cMul(mDef[0]![0]!, cMul(em, bR))
    const rhs1 = cSub(cMul(mDef[1]![0]!, cMul(em, bR)), cR)
    const aInv = inv2(aMat)
    const tAmp = cAdd(cMul(aInv[0]![0]!, rhs0), cMul(aInv[0]![1]!, rhs1))
    const rAmp = cAdd(cMul(aInv[1]![0]!, rhs0), cMul(aInv[1]![1]!, rhs1))

    const aMatL: Complex[][] = [
      [
        cScale(-1, cMul(mDef[0]![0]!, cMul(ep, bL))),
        cSub(bR, cMul(mDef[0]![1]!, cMul(ep, cR))),
      ],
      [
        cSub(cL, cMul(mDef[1]![0]!, cMul(ep, bL))),
        cScale(-1, cMul(mDef[1]![1]!, cMul(ep, cR))),
      ],
    ]
    const rhsL0 = cSub(cMul(mDef[0]![1]!, cMul(em, cL)), bL)
    const rhsL1 = cMul(mDef[1]![1]!, cMul(em, cL))
    const aInvL = inv2(aMatL)
    const tAmpL = cAdd(cMul(aInvL[0]![0]!, rhsL0), cMul(aInvL[0]![1]!, rhsL1))
    const rAmpL = cAdd(cMul(aInvL[1]![0]!, rhsL0), cMul(aInvL[1]![1]!, rhsL1))
    const S2: Complex[][] = [
      [tAmp, rAmpL],
      [rAmp, tAmpL],
    ]
    return { tAmp, rAmp, S2 }
  }

  const runLivePacketCollision = (
    k: number,
    gVal: number,
  ): { readonly transProb: number; readonly reflProb: number } => {
    const lSim = 128
    const mid = 64
    const m0 = 36
    const sigma = 5.5
    const { vPlus, vel } = oneBodyEig(k)
    const { vPlus: vMinus } = oneBodyEig(-k)
    const chiR: Complex[] = [
      cMul(vPlus[0], vMinus[0]),
      cMul(vPlus[0], vMinus[1]),
      cMul(vPlus[1], vMinus[0]),
      cMul(vPlus[1], vMinus[1]),
    ]
    let psi = new Array<Complex>(4 * lSim).fill(C0)
    let normSq = 0
    for (let m = 0; m < lSim; m += 1) {
      const dm = m - m0
      const env = Math.exp(-(dm * dm) / (2 * sigma * sigma))
      const ph = cExpI(2 * k * dm)
      for (let s = 0; s < 4; s += 1) {
        const val = cScale(env, cMul(ph, chiR[s]!))
        psi[m * 4 + s] = val
        normSq += cAbsSq(val)
      }
    }
    const invN = 1 / Math.sqrt(normSq)
    psi = psi.map((v) => cScale(invN, v))

    const pInt = cExpI(gVal)
    const steps = Math.max(40, Math.min(80, Math.round(52 / Math.max(0.45, Math.abs(vel)))))
    for (let t = 0; t < steps; t += 1) {
      const next = new Array<Complex>(4 * lSim).fill(C0)
      for (let m = 0; m < lSim; m += 1) {
        const mPrev = (m - 1 + lSim) % lSim
        const mNext = (m + 1) % lSim
        const inVec: readonly Complex[] = [
          psi[m * 4 + 0]!,
          psi[mPrev * 4 + 1]!,
          psi[mNext * 4 + 2]!,
          psi[m * 4 + 3]!,
        ]
        const fac = m === mid ? pInt : C1
        for (let sOut = 0; sOut < 4; sOut += 1) {
          let acc = C0
          for (let sIn = 0; sIn < 4; sIn += 1) {
            acc = cAdd(acc, cMul(coin4[sOut]![sIn]!, inVec[sIn]!))
          }
          next[m * 4 + sOut] = cMul(fac, acc)
        }
      }
      psi = next
    }
    let reflProb = 0
    let transProb = 0
    for (let m = 0; m < lSim; m += 1) {
      let siteProb = 0
      for (let s = 0; s < 4; s += 1) siteProb += cAbsSq(psi[m * 4 + s]!)
      if (m < mid) reflProb += siteProb
      else if (m > mid) transProb += siteProb
    }
    return { transProb, reflProb }
  }

  const ks = [0.45, 0.75, 1.05, 1.35]
  const results = ks.map((k) => {
    const exact = solveExactScattering(k, gInt)
    const free = solveExactScattering(k, 0)
    const sUnitarityErr = cMatFrobNorm(cMatSub(cMatMul(cMatDag(exact.S2), exact.S2), cMatEye(2)))
    const sNontrivialNorm = cMatFrobNorm(cMatSub(exact.S2, cMatEye(2)))
    const freeControlNorm = cMatFrobNorm(cMatSub(free.S2, cMatEye(2)))

    const fMat = cMatSub(exact.S2, cMatEye(2)).map((row) => row.map((v) => cx(v.im, -v.re)))
    let opticalTheoremErr = 0
    for (let a = 0; a < 2; a += 1) {
      const lhs = 2 * fMat[a]![a]!.im
      const rhs = cAbsSq(fMat[0]![a]!) + cAbsSq(fMat[1]![a]!)
      const err = Math.abs(lhs - rhs)
      if (err > opticalTheoremErr) opticalTheoremErr = err
    }

    const live = runLivePacketCollision(k, gInt)
    const exactTProb = cAbsSq(exact.tAmp)
    const exactRProb = cAbsSq(exact.rAmp)
    const liveWavepacketAgreementErr = Math.max(
      Math.abs(live.transProb - exactTProb),
      Math.abs(live.reflProb - exactRProb),
    )

    return {
      k,
      sUnitarityErr,
      sNontrivialNorm,
      freeControlNorm,
      opticalTheoremErr,
      liveWavepacketAgreementErr,
    }
  })

  return { twoBodyUnitarityErr, results }
}

export function runPartAUnifiedRule(): UnifiedRulePartAResult {
  const incidence = auditL42Incidence()
  const { su2, so3 } = build2TGroup()

  let group2TUnitarityMaxErr = 0
  let group2TDetMaxErr = 0
  const eye2 = cMatEye(2)
  for (const u of su2) {
    const uErr = cMatFrobNorm(cMatSub(cMatMul(cMatDag(u), u), eye2))
    const dErr = cAbs(cSub(cDet2(u), C1))
    if (uErr > group2TUnitarityMaxErr) group2TUnitarityMaxErr = uErr
    if (dErr > group2TDetMaxErr) group2TDetMaxErr = dErr
  }
  let group2TClosureVerified = true
  for (let i = 0; i < 24; i += 1) {
    for (let j = 0; j < 24; j += 1) {
      const prod = cMatMul(su2[i]!, su2[j]!)
      let found = false
      for (let k = 0; k < 24; k += 1) {
        if (cMatFrobNorm(cMatSub(prod, su2[k]!)) < 1e-12) {
          found = true
          break
        }
      }
      if (!found) group2TClosureVerified = false
    }
  }
  const so3Keys = new Set(
    so3.map((r) =>
      r.map((row) => row.map((v) => Math.round(v * 1e6)).join(',')).join(';'),
    ),
  )

  // Single-spinor 2pi rotational double-cover monodromy in 2T subset SU(2) vs A_4 subset SO(3):
  // Method 1: Exact group square Q_i^2 = -I_2 versus R_x^2 = +I_3.
  const qi = su2[2]!
  const qiSq = cMatMul(qi, qi)
  const psiSpin: readonly Complex[] = [cx(Math.SQRT1_2, 0), cx(0, Math.SQRT1_2)]
  const spinOverlap = cVecInner(psiSpin, cMatVec(qiSq, psiSpin))

  const rx = so3[2]!
  const rxSq: number[][] = [0, 1, 2].map((a) =>
    [0, 1, 2].map(
      (b) => rx[a]![0]! * rx[0]![b]! + rx[a]![1]! * rx[1]![b]! + rx[a]![2]! * rx[2]![b]!,
    ),
  )
  const vBoson: readonly [number, number, number] = [
    1 / Math.sqrt(3),
    1 / Math.sqrt(3),
    1 / Math.sqrt(3),
  ]
  const vBosonAfter: readonly [number, number, number] = [
    rxSq[0]![0]! * vBoson[0] + rxSq[0]![1]! * vBoson[1] + rxSq[0]![2]! * vBoson[2],
    rxSq[1]![0]! * vBoson[0] + rxSq[1]![1]! * vBoson[1] + rxSq[1]![2]! * vBoson[2],
    rxSq[2]![0]! * vBoson[0] + rxSq[2]![1]! * vBoson[1] + rxSq[2]![2]! * vBoson[2],
  ]
  const bosonA4Control2PiOverlapRe =
    vBoson[0] * vBosonAfter[0] + vBoson[1] * vBosonAfter[1] + vBoson[2] * vBosonAfter[2]

  // Method 2: 32-step discretized SU(2) vs SO(3) 2pi rotational path product
  const stepsPath = 32
  let spinFrame = cMatEye(2)
  let bosonFrame: number[][] = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
  const dStepSu2 = su2FromAxisAngle(1, 0, 0, (2 * PI) / stepsPath)
  const dStepSo3 = su2ToSo3(dStepSu2)
  for (let k = 0; k < stepsPath; k += 1) {
    spinFrame = cMatMul(dStepSu2, spinFrame)
    bosonFrame = [0, 1, 2].map((a) =>
      [0, 1, 2].map(
        (b) =>
          dStepSo3[a]![0]! * bosonFrame[0]![b]! +
          dStepSo3[a]![1]! * bosonFrame[1]![b]! +
          dStepSo3[a]![2]! * bosonFrame[2]![b]!,
      ),
    )
  }
  const path2PiSpinorCosPhase = cVecInner(psiSpin, cMatVec(spinFrame, psiSpin)).re
  const path2PiBosonCosPhase =
    vBoson[0] *
      (bosonFrame[0]![0]! * vBoson[0] +
        bosonFrame[0]![1]! * vBoson[1] +
        bosonFrame[0]![2]! * vBoson[2]) +
    vBoson[1] *
      (bosonFrame[1]![0]! * vBoson[0] +
        bosonFrame[1]![1]! * vBoson[1] +
        bosonFrame[1]![2]! * vBoson[2]) +
    vBoson[2] *
      (bosonFrame[2]![0]! * vBoson[0] +
        bosonFrame[2]![1]! * vBoson[1] +
        bosonFrame[2]![2]! * vBoson[2])

  // Operator 1: Dense 288x288 unified rule U_dagger on a 2x2x2 periodic lattice with 2T links
  const lx = 2
  const ly = 2
  const lz = 2
  const nSites = lx * ly * lz
  const nullLinks: CMat[][] = Array.from({ length: nSites }, (_, s) =>
    Array.from({ length: 6 }, (_, r) => su2[(s * 5 + r * 3 + 2) % 24]!),
  )
  const d3Links: CMat[][] = Array.from({ length: nSites }, (_, s) =>
    Array.from({ length: 12 }, (_, j) => su2[(s * 7 + j * 5 + 9) % 24]!),
  )
  const gPlaq = 0.65
  const uDagger = buildDenseUnifiedRule(lx, ly, lz, nullLinks, d3Links, gPlaq)
  const unitarityErr = cMatFrobNorm(
    cMatSub(cMatMul(cMatDag(uDagger), uDagger), cMatEye(uDagger.length)),
  )

  const omega2T: CMat[] = Array.from({ length: nSites }, (_, s) => su2[(s * 11 + 8) % 24]!)
  const tr2T = gaugeTransformLinks(lx, ly, lz, nullLinks, d3Links, omega2T)
  const uDaggerPrime2T = buildDenseUnifiedRule(lx, ly, lz, tr2T.nullPrime, tr2T.d3Prime, gPlaq)
  const gauge2TCovarianceErr = cMatFrobNorm(
    cMatSub(cMatMul(uDaggerPrime2T, tr2T.omegaGlobal), cMatMul(tr2T.omegaGlobal, uDagger)),
  )

  const omegaSu2: CMat[] = Array.from({ length: nSites }, (_, s) =>
    su2FromAxisAngle(s + 1, 2 * s + 3, 3 * s + 1, 0.41 * (s + 1)),
  )
  const trSu2 = gaugeTransformLinks(lx, ly, lz, nullLinks, d3Links, omegaSu2)
  const uDaggerPrimeSu2 = buildDenseUnifiedRule(lx, ly, lz, trSu2.nullPrime, trSu2.d3Prime, gPlaq)
  const gaugeSu2CovarianceErr = cMatFrobNorm(
    cMatSub(cMatMul(uDaggerPrimeSu2, trSu2.omegaGlobal), cMatMul(trSu2.omegaGlobal, uDagger)),
  )

  const eyeLinksNull: CMat[][] = Array.from({ length: nSites }, () =>
    Array.from({ length: 6 }, () => eye2),
  )
  const eyeLinksD3: CMat[][] = Array.from({ length: nSites }, () =>
    Array.from({ length: 12 }, () => eye2),
  )
  const uZeroLink = buildDenseUnifiedRule(lx, ly, lz, eyeLinksNull, eyeLinksD3, gPlaq)
  const zeroLinkControlGaugeViolation = cMatFrobNorm(
    cMatSub(cMatMul(uZeroLink, tr2T.omegaGlobal), cMatMul(tr2T.omegaGlobal, uZeroLink)),
  )

  // Operator 2: Dynamical 2-site 2T quantum-link Gauss law with non-commuting electric-field step U_E
  const dyn = verifyDynamicalQuantumLinkGaussLaw(su2)

  // Operator 3: 7x7x7 3D light-cone causality walk with genuine 2T subset SU(2) link matrices
  const lc = verifyStrictLightconeCausality3D(su2)

  // Operator 4: 1D channel 2-wavepacket interacting scattering
  const scat = runLiveTwoWavepacketScattering(1.15)

  return {
    incidence,
    group2TOrder: su2.length,
    groupA4DistinctCount: so3Keys.size,
    group2TUnitarityMaxErr,
    group2TDetMaxErr,
    group2TClosureVerified,
    spinorMonodromy2PiOverlapRe: spinOverlap.re,
    spinorMonodromy2PiOverlapIm: spinOverlap.im,
    bosonA4Control2PiOverlapRe,
    path2PiSpinorCosPhase,
    path2PiBosonCosPhase,
    latticeDim: uDagger.length,
    unitarityErr,
    gauge2TCovarianceErr,
    gaugeSu2CovarianceErr,
    zeroLinkControlGaugeViolation,
    dynamicalGaussG0Err: dyn.g0Err,
    dynamicalGaussG1Err: dyn.g1Err,
    dynamicalElectricUnitarityErr: dyn.electricUnitarityErr,
    dynamicalElectricHopNonCommNorm: dyn.electricHopNonCommNorm,
    dynamicalZeroLinkGaussViolation: dyn.zeroLinkGaussViolation,
    spacelikeMaxCommutatorT1: lc.spacelikeMaxT1,
    spacelikeMaxCommutatorT2: lc.spacelikeMaxT2,
    lightconeMinSignalT1: lc.lightconeMinT1,
    lightconeMinSignalT2: lc.lightconeMinT2,
    lightconeStateNormErrT2: lc.stateNormErrT2,
    twoBodyUnitarityErr: scat.twoBodyUnitarityErr,
    scatteringResults: scat.results,
  }
}

// =================================================================================================
// PART B: UNIVERSAL RADIATIVE LORENTZ FLOOR VS CAUSAL-SET ESCAPE & WARPED {3,3,3,4,3} IR-RG
// =================================================================================================

export const BOOST_XY: readonly (readonly [number, number, number, number])[] = [
  [3, 2, 2, 0],
  [2, 2, 1, 0],
  [2, 1, 2, 0],
  [0, 0, 0, 1],
]

export const BOOST_111: readonly (readonly [number, number, number, number])[] = [
  [7, 4, 4, 4],
  [4, 3, 2, 2],
  [4, 2, 3, 2],
  [4, 2, 2, 3],
]

export function applyMat4Vec(
  m: readonly (readonly [number, number, number, number])[],
  v: readonly [number, number, number, number],
): [number, number, number, number] {
  return [
    m[0]![0] * v[0] + m[0]![1] * v[1] + m[0]![2] * v[2] + m[0]![3] * v[3],
    m[1]![0] * v[0] + m[1]![1] * v[1] + m[1]![2] * v[2] + m[1]![3] * v[3],
    m[2]![0] * v[0] + m[2]![1] * v[1] + m[2]![2] * v[2] + m[2]![3] * v[3],
    m[3]![0] * v[0] + m[3]![1] * v[1] + m[3]![2] * v[2] + m[3]![3] * v[3],
  ]
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y !== 0n) {
    const t = x % y
    x = y
    y = t
  }
  return x
}

function exactNullspaceDimBigInt(rowsIn: readonly (readonly bigint[])[], nCols: number): number {
  const rows: bigint[][] = rowsIn.map((r) => [...r])
  let pivotRow = 0
  for (let col = 0; col < nCols && pivotRow < rows.length; col += 1) {
    let found = -1
    for (let r = pivotRow; r < rows.length; r += 1) {
      if (rows[r]![col]! !== 0n) {
        found = r
        break
      }
    }
    if (found < 0) continue
    if (found !== pivotRow) {
      const tmp = rows[pivotRow]!
      rows[pivotRow] = rows[found]!
      rows[found] = tmp
    }
    const pRow = rows[pivotRow]!
    const pVal = pRow[col]!
    for (let r = pivotRow + 1; r < rows.length; r += 1) {
      const cur = rows[r]!
      const factor = cur[col]!
      if (factor === 0n) continue
      let g = 0n
      for (let c = col; c < nCols; c += 1) {
        cur[c] = cur[c]! * pVal - pRow[c]! * factor
        if (cur[c]! !== 0n) g = g === 0n ? (cur[c]! < 0n ? -cur[c]! : cur[c]!) : gcdBig(g, cur[c]!)
      }
      if (g > 1n) {
        for (let c = col; c < nCols; c += 1) cur[c] = cur[c]! / g
      }
    }
    pivotRow += 1
  }
  return nCols - pivotRow
}

// Compute exact O_h vs O_h + Lambda_xy traceless rank-2 invariant dimension and verify live
// conjugation of lvTensor = diag(-3/4, 1/4, 1/4, 1/4) under all 5 O_h generators and both boosts.
export function verifyTracelessRank2InvariantDim(): {
  readonly dimOhOnly: number
  readonly dimOhPlusBoost: number
  readonly lvTensorOhResidue: number
  readonly lvTensorBoostNorm: number
  readonly boostRatioGamma3Matrix: number
  readonly boostRatioGamma7Matrix: number
  readonly boostRatioFormulaErr: number
} {
  const gensOh: readonly (readonly (readonly [bigint, bigint, bigint, bigint])[])[] = [
    [
      [1n, 0n, 0n, 0n],
      [0n, -1n, 0n, 0n],
      [0n, 0n, 1n, 0n],
      [0n, 0n, 0n, 1n],
    ],
    [
      [1n, 0n, 0n, 0n],
      [0n, 1n, 0n, 0n],
      [0n, 0n, -1n, 0n],
      [0n, 0n, 0n, 1n],
    ],
    [
      [1n, 0n, 0n, 0n],
      [0n, 1n, 0n, 0n],
      [0n, 0n, 1n, 0n],
      [0n, 0n, 0n, -1n],
    ],
    [
      [1n, 0n, 0n, 0n],
      [0n, 0n, 1n, 0n],
      [0n, 1n, 0n, 0n],
      [0n, 0n, 0n, 1n],
    ],
    [
      [1n, 0n, 0n, 0n],
      [0n, 1n, 0n, 0n],
      [0n, 0n, 0n, 1n],
      [0n, 0n, 1n, 0n],
    ],
  ]
  const boostBig: readonly (readonly [bigint, bigint, bigint, bigint])[] = [
    [3n, 2n, 2n, 0n],
    [2n, 2n, 1n, 0n],
    [2n, 1n, 2n, 0n],
    [0n, 0n, 0n, 1n],
  ]

  const buildRows = (
    gens: readonly (readonly (readonly [bigint, bigint, bigint, bigint])[])[],
  ): bigint[][] => {
    const eqs: bigint[][] = []
    const trRow = new Array<bigint>(16).fill(0n)
    trRow[0] = 1n
    trRow[5] = 1n
    trRow[10] = 1n
    trRow[15] = 1n
    eqs.push(trRow)
    const eta = [-1n, 1n, 1n, 1n] as const
    for (let i = 0; i < 4; i += 1) {
      for (let j = i + 1; j < 4; j += 1) {
        const symRow = new Array<bigint>(16).fill(0n)
        symRow[i * 4 + j] = eta[i]!
        symRow[j * 4 + i] = -eta[j]!
        eqs.push(symRow)
      }
    }
    for (const g of gens) {
      for (let i = 0; i < 4; i += 1) {
        for (let j = 0; j < 4; j += 1) {
          const row = new Array<bigint>(16).fill(0n)
          for (let k = 0; k < 4; k += 1) {
            row[k * 4 + j] = row[k * 4 + j]! + g[i]![k]!
            row[i * 4 + k] = row[i * 4 + k]! - g[k]![j]!
          }
          eqs.push(row)
        }
      }
    }
    return eqs
  }

  const dimOhOnly = exactNullspaceDimBigInt(buildRows(gensOh), 16)
  const dimOhPlusBoost = exactNullspaceDimBigInt(buildRows([...gensOh, boostBig]), 16)

  // Compute live O_h commutator residue max_{G in gensOh} ||G * lv - lv * G||_F (never hardcoded)
  const lv = [-0.75, 0.25, 0.25, 0.25] as const
  let lvTensorOhResidue = 0
  for (const g of gensOh) {
    let normSq = 0
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        const diff = Number(g[i]![j]!) * (lv[j]! - lv[i]!)
        normSq += diff * diff
      }
    }
    const norm = Math.sqrt(normSq)
    if (norm > lvTensorOhResidue) lvTensorOhResidue = norm
  }

  let lvTensorBoostNormSq = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      const diff = BOOST_XY[i]![j]! * (lv[j]! - lv[i]!)
      lvTensorBoostNormSq += diff * diff
    }
  }

  // Explicit matrix conjugation T' = Lambda^T * (eta * lv) * Lambda for Lambda_xy (gamma=3)
  // and Lambda_111 (gamma=7), verifying T'_{00} / T_{00} = (gamma^2 - 1/4) / (3/4).
  const tLoweredDiag = [0.75, 0.25, 0.25, 0.25] as const
  const conjugated00 = (lam: readonly (readonly [number, number, number, number])[]): number => {
    let s = 0
    for (let k = 0; k < 4; k += 1) {
      s += lam[k]![0]! * tLoweredDiag[k]! * lam[k]![0]!
    }
    return s
  }
  const boostRatioGamma3Matrix = conjugated00(BOOST_XY) / tLoweredDiag[0]
  const boostRatioGamma7Matrix = conjugated00(BOOST_111) / tLoweredDiag[0]
  const boostRatioFormulaErr = Math.max(
    Math.abs(boostRatioGamma3Matrix - (9 - 0.25) / 0.75),
    Math.abs(boostRatioGamma7Matrix - (49 - 0.25) / 0.75),
  )

  return {
    dimOhOnly,
    dimOhPlusBoost,
    lvTensorOhResidue,
    lvTensorBoostNorm: Math.sqrt(lvTensorBoostNormSq),
    boostRatioGamma3Matrix,
    boostRatioGamma7Matrix,
    boostRatioFormulaErr,
  }
}

// --- Dynamics 1 & 2: Wick-Rotated Euclidean 1-Loop 4D Brillouin-Zone Radiative Speed Splitting ---

export type DispersionKind =
  | 'z4_euclidean_control'
  | 'octahedral_d3_fixed_clock'
  | 'octahedral_6ray_weyl'
  | 'd31_shell_R1_single'
  | 'd31_shell_R1_x_d3_coupled'
  | 'd31_shell_R2'
  | 'd31_shell_R3'

interface StencilShell {
  readonly rMax: number
  readonly vectors: readonly Vec4Int[]
  readonly weights: readonly number[]
  readonly ohPreservedCount: number
  readonly boostXYEscapeCount: number
  readonly boostXYMaxNormSq: number
}

function buildD31TruncatedShell(rMax: number): StencilShell {
  const vectors: Vec4Int[] = []
  const maxCoord = Math.ceil(Math.sqrt(2 * rMax))
  for (let t = -maxCoord; t <= maxCoord; t += 1) {
    for (let x = -maxCoord; x <= maxCoord; x += 1) {
      for (let y = -maxCoord; y <= maxCoord; y += 1) {
        for (let z = -maxCoord; z <= maxCoord; z += 1) {
          if (((t + x + y + z) & 1) !== 0) continue
          const n2 = t * t + x * x + y * y + z * z
          if (n2 > 0 && n2 <= 2 * rMax) {
            vectors.push([t, x, y, z])
          }
        }
      }
    }
  }
  const vecSet = new Set(vectors.map((v) => `${v[0]},${v[1]},${v[2]},${v[3]}`))
  let ohPreservedCount = 0
  let boostXYEscapeCount = 0
  let boostXYMaxNormSq = 0
  // Verify ALL 5 spatial O_h generators: flip1, flip2, flip3, swap12, swap23.
  for (const v of vectors) {
    const imgs: readonly Vec4Int[] = [
      [v[0], -v[1], v[2], v[3]],
      [v[0], v[1], -v[2], v[3]],
      [v[0], v[1], v[2], -v[3]],
      [v[0], v[2], v[1], v[3]],
      [v[0], v[1], v[3], v[2]],
    ]
    const allIn = imgs.every((w) => vecSet.has(`${w[0]},${w[1]},${w[2]},${w[3]}`))
    if (allIn) ohPreservedCount += 1

    const vb = applyMat4Vec(BOOST_XY, v)
    const n2b = euclidSq4(vb)
    if (n2b > boostXYMaxNormSq) boostXYMaxNormSq = n2b
    if (!vecSet.has(`${vb[0]},${vb[1]},${vb[2]},${vb[3]}`)) {
      boostXYEscapeCount += 1
    }
  }
  // Assign positive Minkowski-interval-weighted Euclidean stencil weights w(v) > 0 distinguishing
  // timelike (s^2 < 0), null (s^2 = 0), and spacelike (s^2 > 0) vectors while normalizing to exact
  // tree-level c_tree = 1. For R=1 there are only two O_h orbits (null and spacelike), so exact
  // c_tree = 1 forces accidental Euclidean W(F_4) k0 <-> k1 symmetry for a single scalar species.
  const rawTime = vectors.map((v) => {
    const n2 = euclidSq4(v)
    const s2 = minkowskiQuad4(v)
    const decay = 0.25 ** (n2 / 2 - 1)
    const causalBoost = s2 < 0 ? 2.5 : s2 === 0 ? 1.5 : 0.6
    return v[0] !== 0 ? decay * causalBoost : 0
  })
  const rawSpace = vectors.map((v) => {
    const n2 = euclidSq4(v)
    const decay = 0.25 ** (n2 / 2 - 1)
    return v[0] === 0 ? decay : 0
  })
  let c00T = 0
  let c11T = 0
  let c11S = 0
  for (let i = 0; i < vectors.length; i += 1) {
    const v = vectors[i]!
    c00T += 0.5 * rawTime[i]! * v[0] * v[0]
    c11T += 0.5 * rawTime[i]! * v[1] * v[1]
    c11S += 0.5 * rawSpace[i]! * v[1] * v[1]
  }
  const alpha = 1 / c00T
  const beta = (1 - alpha * c11T) / c11S
  const weights = vectors.map((_, i) => alpha * rawTime[i]! + beta * rawSpace[i]!)
  return {
    rMax,
    vectors,
    weights,
    ohPreservedCount,
    boostXYEscapeCount,
    boostXYMaxNormSq,
  }
}

const D31_SHELLS: Readonly<Record<1 | 2 | 3, StencilShell>> = {
  1: buildD31TruncatedShell(1),
  2: buildD31TruncatedShell(2),
  3: buildD31TruncatedShell(3),
}

function evalKineticAndDerivs(
  kind: DispersionKind,
  k0: number,
  k1: number,
  k2: number,
  k3: number,
): {
  readonly K: number
  readonly d0: number
  readonly d00: number
  readonly d1: number
  readonly d11: number
} {
  if (kind === 'z4_euclidean_control') {
    const K =
      2 - 2 * Math.cos(k0) + (2 - 2 * Math.cos(k1)) + (2 - 2 * Math.cos(k2)) + (2 - 2 * Math.cos(k3))
    return {
      K,
      d0: 2 * Math.sin(k0),
      d00: 2 * Math.cos(k0),
      d1: 2 * Math.sin(k1),
      d11: 2 * Math.cos(k1),
    }
  }
  if (kind === 'octahedral_d3_fixed_clock') {
    const c1 = Math.cos(k1)
    const c2 = Math.cos(k2)
    const c3 = Math.cos(k3)
    const s1 = Math.sin(k1)
    const K = 2 - 2 * Math.cos(k0) + (3 - (c1 * c2 + c2 * c3 + c3 * c1))
    return {
      K,
      d0: 2 * Math.sin(k0),
      d00: 2 * Math.cos(k0),
      d1: s1 * (c2 + c3),
      d11: c1 * (c2 + c3),
    }
  }
  if (kind === 'octahedral_6ray_weyl') {
    const s1Sq = 0.5 * (1 - Math.cos(k1))
    const c1Sq = 0.5 * (1 + Math.cos(k1))
    const s2Sq = 0.5 * (1 - Math.cos(k2))
    const c2Sq = 0.5 * (1 + Math.cos(k2))
    const s3Sq = 0.5 * (1 - Math.cos(k3))
    const c3Sq = 0.5 * (1 + Math.cos(k3))
    const coeff1 = 4 * (c2Sq * c3Sq - (s2Sq * c3Sq + c2Sq * s3Sq))
    const K =
      2 - 2 * Math.cos(k0) + 4 * (s1Sq * c2Sq * c3Sq + c1Sq * s2Sq * c3Sq + c1Sq * c2Sq * s3Sq)
    return {
      K,
      d0: 2 * Math.sin(k0),
      d00: 2 * Math.cos(k0),
      d1: 0.5 * coeff1 * Math.sin(k1),
      d11: 0.5 * coeff1 * Math.cos(k1),
    }
  }
  const shell =
    kind === 'd31_shell_R1_single' || kind === 'd31_shell_R1_x_d3_coupled'
      ? D31_SHELLS[1]
      : kind === 'd31_shell_R2'
        ? D31_SHELLS[2]
        : D31_SHELLS[3]
  let K = 0
  let d0 = 0
  let d00 = 0
  let d1 = 0
  let d11 = 0
  for (let i = 0; i < shell.vectors.length; i += 1) {
    const v = shell.vectors[i]!
    const w = shell.weights[i]!
    const dot = k0 * v[0] + k1 * v[1] + k2 * v[2] + k3 * v[3]
    const cd = Math.cos(dot)
    const sd = Math.sin(dot)
    K += w * (1 - cd)
    if (v[0] !== 0) {
      d0 += w * v[0] * sd
      d00 += w * v[0] * v[0] * cd
    }
    if (v[1] !== 0) {
      d1 += w * v[1] * sd
      d11 += w * v[1] * v[1] * cd
    }
  }
  return { K, d0, d00, d1, d11 }
}

export interface OneLoopSplittingResult {
  readonly kind: DispersionKind
  readonly partnerKind: DispersionKind
  readonly nGrid: number
  readonly mIr: number
  readonly a0Analytic: number
  readonly asAnalytic: number
  readonly deltaCOverG2Analytic: number
  readonly deltaCOverG2FiniteDiff: number
  readonly dualMethodDiff: number
  readonly rank2ProjGamma3: number
  readonly rank2ProjGamma7: number
}

// Wick-rotated Euclidean 1-loop bubble self-energy Pi(p) = int_{BZ_4} (d^4k / (2pi)^4) G_A(k) G_B(p - k)
// where G(k) = (K_E(k) + m_IR^2)^{-1}. For single-species dynamics G_A = G_B; for the explicit
// 2-species benchmark `d31_shell_R1_x_d3_coupled`, G_A uses `octahedral_d3_fixed_clock` and G_B uses
// `d31_shell_R1_single`.
export function computeOneLoopRadiativeSplitting(
  kind: DispersionKind,
  nGrid: number,
  mIr = 0.5,
): OneLoopSplittingResult {
  const m2 = mIr * mIr
  const step = (2 * PI) / nGrid
  const norm = 1 / nGrid ** 4
  const ks = Array.from({ length: nGrid }, (_, i) => -PI + (i + 0.5) * step)
  const dp = 5e-4

  const partnerKind: DispersionKind =
    kind === 'd31_shell_R1_x_d3_coupled' ? 'octahedral_d3_fixed_clock' : kind

  let sumA0 = 0
  let sumAs = 0
  let pi0 = 0
  let piP0 = 0
  let piM0 = 0
  let piP1 = 0
  let piM1 = 0

  for (let i0 = 0; i0 < nGrid; i0 += 1) {
    const k0 = ks[i0]!
    for (let i1 = 0; i1 < nGrid; i1 += 1) {
      const k1 = ks[i1]!
      for (let i2 = 0; i2 < nGrid; i2 += 1) {
        const k2 = ks[i2]!
        for (let i3 = 0; i3 < nGrid; i3 += 1) {
          const k3 = ks[i3]!
          const eB = evalKineticAndDerivs(kind, k0, k1, k2, k3)
          const invB = 1 / (eB.K + m2)
          const gA =
            partnerKind === kind
              ? invB
              : 1 / (evalKineticAndDerivs(partnerKind, k0, k1, k2, k3).K + m2)
          const invB2 = invB * invB
          const invB3 = invB2 * invB
          sumA0 += 0.5 * gA * (-eB.d00 * invB2 + 2 * eB.d0 * eB.d0 * invB3)
          sumAs += 0.5 * gA * (-eB.d11 * invB2 + 2 * eB.d1 * eB.d1 * invB3)

          pi0 += gA * invB
          piP0 += gA / (evalKineticAndDerivs(kind, k0 + dp, k1, k2, k3).K + m2)
          piM0 += gA / (evalKineticAndDerivs(kind, k0 - dp, k1, k2, k3).K + m2)
          piP1 += gA / (evalKineticAndDerivs(kind, k0, k1 + dp, k2, k3).K + m2)
          piM1 += gA / (evalKineticAndDerivs(kind, k0, k1 - dp, k2, k3).K + m2)
        }
      }
    }
  }

  const a0Analytic = sumA0 * norm
  const asAnalytic = sumAs * norm
  const deltaCOverG2Analytic = 0.5 * (a0Analytic - asAnalytic)

  const a0Fd = (0.5 * (piP0 - 2 * pi0 + piM0) * norm) / (dp * dp)
  const asFd = (0.5 * (piP1 - 2 * pi0 + piM1) * norm) / (dp * dp)
  const deltaCOverG2FiniteDiff = 0.5 * (a0Fd - asFd)
  const dualMethodDiff = Math.abs(deltaCOverG2Analytic - deltaCOverG2FiniteDiff)

  // Analytical rank-2 Lorentz tensor projection ((gamma^2 - 1/4) / (3/4)) |Delta c / g^2|
  const absDc = Math.abs(deltaCOverG2Analytic)
  return {
    kind,
    partnerKind,
    nGrid,
    mIr,
    a0Analytic,
    asAnalytic,
    deltaCOverG2Analytic,
    deltaCOverG2FiniteDiff,
    dualMethodDiff,
    rank2ProjGamma3: (absDc * (9 - 0.25)) / 0.75,
    rank2ProjGamma7: (absDc * (49 - 0.25)) / 0.75,
  }
}

// --- Dynamics 3: Foliation-Free Poisson-Sprinkled Lorentzian Causal-Set Dynamics ---

class DeterministicStream {
  private state: bigint

  constructor(seed: bigint) {
    this.state = seed & 0xffffffffffffffffn
  }

  nextUint64(): bigint {
    this.state = (this.state + 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn
    let z = this.state
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn
    return (z ^ (z >> 31n)) & 0xffffffffffffffffn
  }

  nextUniform01(): number {
    const top53 = this.nextUint64() >> 11n
    return Number(top53) / 9007199254740992
  }
}

type Event4 = readonly [number, number, number, number]

export type BoostFrameKind = 'rest' | 'boost_xy' | 'boost_111'

// Native boosted-frame Poisson sprinkling directly inside the boosted Alexandrov diamond
// D(Lambda p, Lambda q) with p = (-1, 0, 0, 0) and q = (+1, 0, 0, 0).
// Draws directly in the boosted-frame null-aligned slab (u', v', w1', w2') where
//   u' = t' - n . x' in [-exp(-eta), +exp(-eta)],
//   v' = t' + n . x' in [-exp(+eta), +exp(+eta)],
//   w1', w2' in [-1, 1] (transverse boosted coordinates),
// reconstructs boosted Minkowski coordinates (t', x', y', z') directly, and accepts strictly via
// the boosted Alexandrov light-cone inequalities p' < x' < q' in boosted coordinates.
// Because the Jacobian |d(t', x') / d(u', v')| = 1/2 is constant everywhere, uniform draws in
// (u', v', w1', w2') yield exact Lorentz-invariant 4-volume measure d^4x' without ever generating
// rest-frame points.
// When `preferredFrameAlpha > 0`, applies the frame-dependent coordinate-time density weight
// exp(-preferredFrameAlpha * t'^2) directly on the coordinate time t' of the active frame, testing
// genuine boost-frame violation in Mutant M5.
export function sprinkleBoostedDiamondNative(
  nEvents: number,
  seed: bigint,
  frame: BoostFrameKind,
  preferredFrameAlpha = 0,
): Event4[] {
  const rng = new DeterministicStream(seed)

  // Boost axis unit vector n, orthonormal transverse basis (e1, e2), and exact eigenvalues e^{+-eta}
  let nx = 1
  let ny = 0
  let nz = 0
  let e1: readonly [number, number, number] = [0, 1, 0]
  let e2: readonly [number, number, number] = [0, 0, 1]
  let expPlus = 1
  let expMinus = 1
  let pTip: Event4 = [-1, 0, 0, 0]
  let qTip: Event4 = [1, 0, 0, 0]

  if (frame === 'boost_xy') {
    const s = Math.SQRT1_2
    nx = s
    ny = s
    nz = 0
    e1 = [-s, s, 0]
    e2 = [0, 0, 1]
    expPlus = 3 + 2 * Math.SQRT2
    expMinus = 3 - 2 * Math.SQRT2
    pTip = applyMat4Vec(BOOST_XY, [-1, 0, 0, 0])
    qTip = applyMat4Vec(BOOST_XY, [1, 0, 0, 0])
  } else if (frame === 'boost_111') {
    const s3 = 1 / Math.sqrt(3)
    const s2 = Math.SQRT1_2
    const s6 = 1 / Math.sqrt(6)
    nx = s3
    ny = s3
    nz = s3
    e1 = [s2, -s2, 0]
    e2 = [s6, s6, -2 * s6]
    expPlus = 7 + 4 * Math.sqrt(3)
    expMinus = 7 - 4 * Math.sqrt(3)
    pTip = applyMat4Vec(BOOST_111, [-1, 0, 0, 0])
    qTip = applyMat4Vec(BOOST_111, [1, 0, 0, 0])
  }

  const pts: Event4[] = []
  while (pts.length < nEvents) {
    const uP = (2 * rng.nextUniform01() - 1) * expMinus
    const vP = (2 * rng.nextUniform01() - 1) * expPlus
    const w1 = 2 * rng.nextUniform01() - 1
    const w2 = 2 * rng.nextUniform01() - 1

    const tP = 0.5 * (uP + vP)
    const sPar = 0.5 * (vP - uP)
    const xP = sPar * nx + w1 * e1[0] + w2 * e2[0]
    const yP = sPar * ny + w1 * e1[1] + w2 * e2[1]
    const zP = sPar * nz + w1 * e1[2] + w2 * e2[2]

    // Direct boosted Alexandrov diamond membership check: pTip < x' < qTip
    const dt1 = tP - pTip[0]
    const dt2 = qTip[0] - tP
    if (dt1 <= 0 || dt2 <= 0) continue
    const d1Sq =
      dt1 * dt1 - ((xP - pTip[1]) ** 2 + (yP - pTip[2]) ** 2 + (zP - pTip[3]) ** 2)
    if (d1Sq < 0) continue
    const d2Sq =
      dt2 * dt2 - ((qTip[1] - xP) ** 2 + (qTip[2] - yP) ** 2 + (qTip[3] - zP) ** 2)
    if (d2Sq < 0) continue

    if (preferredFrameAlpha > 0) {
      const keepProb = Math.exp(-preferredFrameAlpha * tP * tP)
      if (rng.nextUniform01() > keepProb) continue
    }
    pts.push([tP, xP, yP, zP])
  }

  pts.sort((a, b) => a[0] - b[0])
  return pts
}

export interface IntrinsicPosetStats {
  readonly causalPairs: number
  readonly orderingFraction: number
  readonly threeChainFraction: number
  readonly myrheimMeyerDim: number
  readonly johnstonRetardedObservable: number
  readonly johnstonLinearResidual: number
  readonly causalMatrix: Uint8Array
}

// Compute strictly intrinsic poset observables purely from the discrete causal matrix C
// (zero continuum tau^2 coordinates):
//   1. Ordering fraction R_2(C) = 2 |C| / (N (N - 1)) and Myrheim-Meyer dimension d_MM
//      via exact inversion of R_MM(d) = Gamma(d + 1) Gamma(d / 2) / (2 Gamma(3d / 2)) (= 1/10 at d = 4).
//   2. Exact 3-chain fraction R_3(C) = 6 (sum_j d_in(j) d_out(j)) / (N (N - 1) (N - 2)).
//   3. Exact Johnston massive retarded Green's function K_R(C) = (1/N) C (I + (m_0^2 / N) C)^{-1}
//      solved by exact triangular back-substitution (I + (m_0^2 / N) C) phi = (1/N) C u on the
//      uniform poset source u = (1, ..., 1)^T, yielding I_Johnston(C) = (1/N) sum_i phi_i^2.
export function analyzeIntrinsicCausalPoset(events: readonly Event4[]): IntrinsicPosetStats {
  const n = events.length
  const cMat = new Uint8Array(n * n)
  const outLists: number[][] = Array.from({ length: n }, () => [])
  const dIn = new Int32Array(n)
  const dOut = new Int32Array(n)
  let causalPairs = 0

  for (let i = 0; i < n; i += 1) {
    const ei = events[i]!
    const rowOff = i * n
    const listI = outLists[i]!
    for (let j = i + 1; j < n; j += 1) {
      const ej = events[j]!
      const dt = ej[0] - ei[0]
      if (dt <= 0) continue
      const dx = ej[1] - ei[1]
      const dy = ej[2] - ei[2]
      const dz = ej[3] - ei[3]
      if (dt * dt > dx * dx + dy * dy + dz * dz) {
        cMat[rowOff + j] = 1
        listI.push(j)
        dOut[i] = dOut[i]! + 1
        dIn[j] = dIn[j]! + 1
        causalPairs += 1
      }
    }
  }

  const orderingFraction = (2 * causalPairs) / (n * (n - 1))
  let threeChains = 0
  for (let j = 0; j < n; j += 1) {
    threeChains += dIn[j]! * dOut[j]!
  }
  const threeChainFraction = (6 * threeChains) / (n * (n - 1) * (n - 2))

  // Exact triangular back-substitution for Johnston retarded field (I + alpha C) phi = (1/N) C u
  const m0Sq = 4.0
  const alpha = m0Sq / n
  const invN = 1 / n
  const phi = new Float64Array(n)
  for (let i = n - 1; i >= 0; i -= 1) {
    const listI = outLists[i]!
    let cPhi = 0
    for (let idxJ = 0; idxJ < listI.length; idxJ += 1) {
      cPhi += phi[listI[idxJ]!]!
    }
    phi[i] = invN * dOut[i]! - alpha * cPhi
  }

  // Verify exact residual ||(I + alpha C) phi - (1/N) C u||_inf
  let maxRes = 0
  let phiNormSq = 0
  for (let i = 0; i < n; i += 1) {
    const listI = outLists[i]!
    let cPhi = 0
    for (let idxJ = 0; idxJ < listI.length; idxJ += 1) {
      cPhi += phi[listI[idxJ]!]!
    }
    const res = Math.abs(phi[i]! + alpha * cPhi - invN * dOut[i]!)
    if (res > maxRes) maxRes = res
    phiNormSq += phi[i]! * phi[i]!
  }
  const johnstonRetardedObservable = phiNormSq / n

  // Invert exact unordered Myrheim-Meyer ordering fraction R_MM(d) = Gamma(d+1) Gamma(d/2) / (2 Gamma(3d/2))
  // At d = 4: R_MM(4) = 24 * 1 / (2 * 120) = 1/10 = 0.10.
  const logGamma = (z: number): number => {
    const coeffs = [
      76.18009172947146,
      -86.50532032941677,
      24.01409824083091,
      -1.231739572450155,
      0.1208650973866179e-2,
      -0.5395239384953e-5,
    ]
    let x = z
    let y = z
    let tmp = x + 5.5
    tmp -= (x + 0.5) * Math.log(tmp)
    let ser = 1.000000000190015
    for (let k = 0; k < coeffs.length; k += 1) {
      y += 1
      ser += coeffs[k]! / y
    }
    return -tmp + Math.log((2.5066282746310005 * ser) / x)
  }
  const mmFrac = (d: number): number =>
    Math.exp(logGamma(d + 1) + logGamma(0.5 * d) - Math.log(2) - logGamma(1.5 * d))
  let dEst = 4.0
  for (let iter = 0; iter < 15; iter += 1) {
    const fVal = mmFrac(dEst) - orderingFraction
    const h = 1e-5
    const df = (mmFrac(dEst + h) - mmFrac(dEst - h)) / (2 * h)
    dEst -= fVal / df
  }

  return {
    causalPairs,
    orderingFraction,
    threeChainFraction,
    myrheimMeyerDim: dEst,
    johnstonRetardedObservable,
    johnstonLinearResidual: maxRes,
    causalMatrix: cMat,
  }
}

export interface CausalSetScalingRow {
  readonly nEvents: number
  readonly exactBoostXYMatrixDiffCount: number
  readonly exactBoost111MatrixDiffCount: number
  readonly exactBoostXYJohnstonDiff: number
  readonly exactBoost111JohnstonDiff: number
  readonly maxJohnstonResidual: number
  readonly meanJohnstonRest: number
  readonly meanJohnstonBoostXYNative: number
  readonly meanJohnstonBoost111Native: number
  readonly rmsFluctuationRest: number
  readonly sysBiasGamma3: number
  readonly sysBiasGamma7: number
  readonly meanThreeChainRest: number
  readonly meanMyrheimMeyerDim: number
  readonly biasedFrameRestVal: number
  readonly biasedFrameGamma3Val: number
  readonly biasedBoostDiscrepancy: number
}

export function runCausalSetSprinklingBenchmark(): {
  readonly rows: readonly CausalSetScalingRow[]
  readonly fittedRmsExponent: number
} {
  const nList = [200, 500, 1000, 2000]
  const nRealizations = 24
  const rows: CausalSetScalingRow[] = []

  for (const nEvents of nList) {
    // 1. Exact same-sprinkling boost invariance check (Lambda_xy and Lambda_111)
    const baseEvents = sprinkleBoostedDiamondNative(nEvents, BigInt(70000 + nEvents), 'rest')
    const baseStats = analyzeIntrinsicCausalPoset(baseEvents)

    const boostedXY = baseEvents.map((e) => applyMat4Vec(BOOST_XY, e))
    boostedXY.sort((a, b) => a[0] - b[0])
    const statsXYExact = analyzeIntrinsicCausalPoset(boostedXY)

    const boosted111 = baseEvents.map((e) => applyMat4Vec(BOOST_111, e))
    boosted111.sort((a, b) => a[0] - b[0])
    const stats111Exact = analyzeIntrinsicCausalPoset(boosted111)

    let exactBoostXYMatrixDiffCount = 0
    let exactBoost111MatrixDiffCount = 0
    for (let i = 0; i < nEvents; i += 1) {
      const eiXY = applyMat4Vec(BOOST_XY, baseEvents[i]!)
      const ei111 = applyMat4Vec(BOOST_111, baseEvents[i]!)
      for (let j = i + 1; j < nEvents; j += 1) {
        const ejXY = applyMat4Vec(BOOST_XY, baseEvents[j]!)
        const ej111 = applyMat4Vec(BOOST_111, baseEvents[j]!)
        const dtXY = ejXY[0] - eiXY[0]
        const tauXY =
          dtXY * dtXY -
          ((ejXY[1] - eiXY[1]) ** 2 + (ejXY[2] - eiXY[2]) ** 2 + (ejXY[3] - eiXY[3]) ** 2)
        const relXY = dtXY > 0 && tauXY > 0 ? 1 : 0
        if (relXY !== baseStats.causalMatrix[i * nEvents + j]!) exactBoostXYMatrixDiffCount += 1

        const dt111 = ej111[0] - ei111[0]
        const tau111 =
          dt111 * dt111 -
          ((ej111[1] - ei111[1]) ** 2 + (ej111[2] - ei111[2]) ** 2 + (ej111[3] - ei111[3]) ** 2)
        const rel111 = dt111 > 0 && tau111 > 0 ? 1 : 0
        if (rel111 !== baseStats.causalMatrix[i * nEvents + j]!) exactBoost111MatrixDiffCount += 1
      }
    }

    const exactBoostXYJohnstonDiff = Math.abs(
      statsXYExact.johnstonRetardedObservable - baseStats.johnstonRetardedObservable,
    )
    const exactBoost111JohnstonDiff = Math.abs(
      stats111Exact.johnstonRetardedObservable - baseStats.johnstonRetardedObservable,
    )

    // 2. Native boosted-diamond ensembles across M = 12 independent deterministic realizations
    //    in rest (gamma=1), boost_xy (gamma=3), and boost_111 (gamma=7) frames, PLUS genuine
    //    preferred-frame boost-discrepancy control (same weight exp(-1.5 t'^2) evaluated in rest
    //    frame vs gamma=3 boosted frame).
    const restVals: number[] = []
    const xyVals: number[] = []
    const b111Vals: number[] = []
    const chain3Vals: number[] = []
    const dimVals: number[] = []
    const biasedRestVals: number[] = []
    const biasedGamma3Vals: number[] = []
    let maxRes = Math.max(
      baseStats.johnstonLinearResidual,
      statsXYExact.johnstonLinearResidual,
      stats111Exact.johnstonLinearResidual,
    )

    for (let m = 0; m < nRealizations; m += 1) {
      const sRest = analyzeIntrinsicCausalPoset(
        sprinkleBoostedDiamondNative(nEvents, BigInt(100000 + nEvents * 31 + m), 'rest'),
      )
      const sXY = analyzeIntrinsicCausalPoset(
        sprinkleBoostedDiamondNative(nEvents, BigInt(200000 + nEvents * 31 + m), 'boost_xy'),
      )
      const s111 = analyzeIntrinsicCausalPoset(
        sprinkleBoostedDiamondNative(nEvents, BigInt(300000 + nEvents * 31 + m), 'boost_111'),
      )
      const sBiasedRest = analyzeIntrinsicCausalPoset(
        sprinkleBoostedDiamondNative(nEvents, BigInt(400000 + nEvents * 31 + m), 'rest', 1.5),
      )
      const sBiasedGamma3 = analyzeIntrinsicCausalPoset(
        sprinkleBoostedDiamondNative(nEvents, BigInt(500000 + nEvents * 31 + m), 'boost_xy', 1.5),
      )
      restVals.push(sRest.johnstonRetardedObservable)
      xyVals.push(sXY.johnstonRetardedObservable)
      b111Vals.push(s111.johnstonRetardedObservable)
      chain3Vals.push(sRest.threeChainFraction)
      dimVals.push(sRest.myrheimMeyerDim)
      biasedRestVals.push(sBiasedRest.johnstonRetardedObservable)
      biasedGamma3Vals.push(sBiasedGamma3.johnstonRetardedObservable)
      maxRes = Math.max(maxRes, sRest.johnstonLinearResidual, sXY.johnstonLinearResidual, s111.johnstonLinearResidual)
    }

    const mean = (arr: readonly number[]): number => arr.reduce((a, b) => a + b, 0) / arr.length
    const std = (arr: readonly number[]): number => {
      const mu = mean(arr)
      return Math.sqrt(arr.reduce((a, x) => a + (x - mu) * (x - mu), 0) / (arr.length - 1))
    }

    const meanJohnstonRest = mean(restVals)
    const meanJohnstonBoostXYNative = mean(xyVals)
    const meanJohnstonBoost111Native = mean(b111Vals)
    const rmsFluctuationRest = std(restVals)
    const biasedFrameRestVal = mean(biasedRestVals)
    const biasedFrameGamma3Val = mean(biasedGamma3Vals)

    rows.push({
      nEvents,
      exactBoostXYMatrixDiffCount,
      exactBoost111MatrixDiffCount,
      exactBoostXYJohnstonDiff,
      exactBoost111JohnstonDiff,
      maxJohnstonResidual: maxRes,
      meanJohnstonRest,
      meanJohnstonBoostXYNative,
      meanJohnstonBoost111Native,
      rmsFluctuationRest,
      sysBiasGamma3: Math.abs(meanJohnstonBoostXYNative - meanJohnstonRest) / meanJohnstonRest,
      sysBiasGamma7: Math.abs(meanJohnstonBoost111Native - meanJohnstonRest) / meanJohnstonRest,
      meanThreeChainRest: mean(chain3Vals),
      meanMyrheimMeyerDim: mean(dimVals),
      biasedFrameRestVal,
      biasedFrameGamma3Val,
      biasedBoostDiscrepancy:
        Math.abs(biasedFrameGamma3Val - biasedFrameRestVal) / biasedFrameRestVal,
    })
  }

  const xs = rows.map((r) => Math.log(r.nEvents))
  const ys = rows.map((r) => Math.log(r.rmsFluctuationRest))
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length
  const my = ys.reduce((a, b) => a + b, 0) / ys.length
  let num = 0
  let den = 0
  for (let i = 0; i < xs.length; i += 1) {
    num += (xs[i]! - mx) * (ys[i]! - my)
    den += (xs[i]! - mx) ** 2
  }
  const fittedRmsExponent = num / den

  return { rows, fittedRmsExponent }
}

// --- Dynamics 4: Coupled 5D {3,3,3,4,3} Horosphere / Warped IR-RG Suppression Test ---

export interface WarpedModeRow {
  readonly cLoc: number
  readonly regime: 'IR_localized' | 'critical_flat' | 'UV_localized'
  readonly nCells: number
  readonly decades: number
  readonly uvOverlapCont: number
  readonly uvOverlapDisc: number
  readonly uvFloorBound: number
  readonly deltaCIrFromContOverlap: number
  readonly deltaCIrFromDiscOverlap: number
  readonly passesCrabBound: boolean
}

export interface WarpedRgRow {
  readonly gammaLv: number
  readonly nCells: number
  readonly decades: number
  readonly uvSplitting: number
  readonly irSplitting: number
  readonly passesCrabBound: boolean
}

export interface WarpedSuppressionResult {
  readonly warpLambdaCell: number
  readonly cellLogFactor: number
  readonly nCells17Decades: number
  readonly warpScaleAt41Cells: number
  readonly uvInputSplitting: number
  readonly rgRows: readonly WarpedRgRow[]
  readonly modeRows: readonly WarpedModeRow[]
}

export function runWarped5DSuppressionAudit(uvInputSplitting: number): WarpedSuppressionResult {
  const lambda = WARP_LAMBDA_CELL
  const cellLog = Math.log(lambda)
  const nCells17Decades = 41
  const zIr = lambda ** nCells17Decades
  const decades = Math.log10(zIr)

  const gammas = [0.75, 15 / 17, 1.0, 1.2]
  const rgRows: WarpedRgRow[] = gammas.map((gammaLv) => {
    const irSplitting = uvInputSplitting * zIr ** -gammaLv
    return {
      gammaLv,
      nCells: nCells17Decades,
      decades,
      uvSplitting: uvInputSplitting,
      irSplitting,
      passesCrabBound: irSplitting < CRAB_NEBULA_LV_BOUND,
    }
  })

  const cList = [-0.5, 0.0, 1 / 17, 0.25, 0.5, 0.6, 0.75, 1.0]
  const modeRows: WarpedModeRow[] = cList.map((cLoc) => {
    const eps = 1 - 2 * cLoc
    let uvOverlapCont: number
    let uvOverlapDisc: number
    let uvFloorBound: number
    let regime: 'IR_localized' | 'critical_flat' | 'UV_localized'

    if (Math.abs(eps) < 1e-12) {
      regime = 'critical_flat'
      uvOverlapCont = 1 / Math.log(zIr)
      uvOverlapDisc = 1 / (nCells17Decades + 1)
      uvFloorBound = 0
    } else if (cLoc < 0.5) {
      regime = 'IR_localized'
      uvOverlapCont = eps / (zIr ** eps - 1)
      let sum = 0
      for (let k = 0; k <= nCells17Decades; k += 1) sum += lambda ** (k * eps)
      uvOverlapDisc = 1 / sum
      uvFloorBound = 0
    } else {
      regime = 'UV_localized'
      const alpha = 2 * cLoc - 1
      uvOverlapCont = alpha / (1 - zIr ** -alpha)
      let sum = 0
      for (let k = 0; k <= nCells17Decades; k += 1) sum += lambda ** (-k * alpha)
      uvOverlapDisc = 1 / sum
      uvFloorBound = alpha
    }

    const deltaCIrFromContOverlap = uvInputSplitting * uvOverlapCont
    const deltaCIrFromDiscOverlap = uvInputSplitting * uvOverlapDisc
    return {
      cLoc,
      regime,
      nCells: nCells17Decades,
      decades,
      uvOverlapCont,
      uvOverlapDisc,
      uvFloorBound,
      deltaCIrFromContOverlap,
      deltaCIrFromDiscOverlap,
      passesCrabBound: deltaCIrFromContOverlap < CRAB_NEBULA_LV_BOUND,
    }
  })

  return {
    warpLambdaCell: lambda,
    cellLogFactor: cellLog,
    nCells17Decades,
    warpScaleAt41Cells: zIr,
    uvInputSplitting,
    rgRows,
    modeRows,
  }
}

export interface PartBFullResult {
  readonly rank2Rigidity: ReturnType<typeof verifyTracelessRank2InvariantDim>
  readonly oneLoopComparisons: readonly OneLoopSplittingResult[]
  readonly gridConvergenceOctahedral: readonly OneLoopSplittingResult[]
  readonly shellGeometry: readonly {
    readonly rMax: number
    readonly vectorCount: number
    readonly ohPreservedCount: number
    readonly boostXYEscapeCount: number
    readonly boostXYMaxNormSq: number
  }[]
  readonly causalSet: ReturnType<typeof runCausalSetSprinklingBenchmark>
  readonly warped5D: WarpedSuppressionResult
}

export function runPartBLorentzBoundary(): PartBFullResult {
  const rank2Rigidity = verifyTracelessRank2InvariantDim()
  const nMain = 12
  const kinds: readonly DispersionKind[] = [
    'z4_euclidean_control',
    'octahedral_d3_fixed_clock',
    'octahedral_6ray_weyl',
    'd31_shell_R1_single',
    'd31_shell_R1_x_d3_coupled',
    'd31_shell_R2',
    'd31_shell_R3',
  ]
  const oneLoopComparisons = kinds.map((k) => computeOneLoopRadiativeSplitting(k, nMain, 0.5))
  const gridConvergenceOctahedral = [8, 10, 12, 16].map((n) =>
    computeOneLoopRadiativeSplitting('octahedral_d3_fixed_clock', n, 0.5),
  )
  const shellGeometry = ([1, 2, 3] as const).map((r) => {
    const s = D31_SHELLS[r]
    return {
      rMax: r,
      vectorCount: s.vectors.length,
      ohPreservedCount: s.ohPreservedCount,
      boostXYEscapeCount: s.boostXYEscapeCount,
      boostXYMaxNormSq: s.boostXYMaxNormSq,
    }
  })
  const causalSet = runCausalSetSprinklingBenchmark()
  const warped5D = runWarped5DSuppressionAudit(1.0e-2)

  return {
    rank2Rigidity,
    oneLoopComparisons,
    gridConvergenceOctahedral,
    shellGeometry,
    causalSet,
    warped5D,
  }
}
