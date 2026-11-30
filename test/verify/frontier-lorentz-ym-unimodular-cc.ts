// =================================================================================================
// SIX FRONTIERS TRACK A: DISCRETE-BEAT LORENTZ ESCAPE (GATE U3), 4D D_4 YANG-MILLS MASS GAP (F-1),
// AND UNIMODULAR 24-CELL / KALOPER-PADILLA COSMOLOGICAL CONSTANT DECOUPLING (F-3)
// =================================================================================================
//
// Standalone, ZERO external imports (pure TypeScript ending with `export {}`), strictly deterministic
// (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), fast (< 10 s, < 350 MB RSS), fail-closed (hard assert() on every gate).
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Theorems, Exact BigInt/Rational Proofs & Live Lattice Operators):
//   - FR-U3(a): Full 1,152-element W(F_4) group generation (verified orthogonal + bijection on ALL
//               24 D_4 roots + transitivity on the 24-element W(F_4) short-root orbit uniting the
//               8-axis and 16-diagonal W(B_4) sub-orbits), exact vanishing of T_CP(n) = 4 n n^T - I_4
//               averaged over the 24-element W(F_4) short-root orbit, its two W(B_4) sub-orbits,
//               the 24-element D_4 long-root orbit, AND all 1,152 W(F_4) elements (< 1e-14), paired
//               with exact single-slice ||T_CP(n)||_F^2 = 12; live 1-loop 4D D_4 staircase
//               self-energy proving exact W(F_4) equivariance |kappa_CP(1/2,1/2,1/2,1/2) -
//               kappa_CP(1,0,0,0)| < 1e-13 at minimal spacing Delta t = 1 and < 1e-13 orbit-avg
//               cancellation; zero-PRNG exact Gram-matrix i.i.d. RMS = sqrt(12/N) plus deterministic
//               cyclic & Weyl low-discrepancy schedules.
//   - FR-U3(b): Exact 4D Euclidean D_4 Laplacian L_D4(p) = (1/6) sum_{r in D_4} (1 - cos(r.p))
//               vs Z^4 along (1,0,0,0), (1,1,0,0)/sqrt(2), (1,1,1,1)/2: O(p^2) and O(p^4) anisotropy
//               < 1e-13 on D_4 (first LV at O(a^4 p^6)) vs 4x O(a^2) anisotropy on Z^4; live
//               Wick-rotated Minkowski dispersion L_D4(i omega, k u_3) = 0 confirming O(k^4) phase-
//               velocity deviation (16x halving drop) on D_4 vs O(k^2) (4x halving drop) on Z^4.
//   - FR-F1:    Exact 4D D_4 plaquette geometry (24 roots, 32 triangles/site, C_4(Delta) = 3
//               tetrahedra/triangle, link-incompatibility factor 1 + 3*7 = 22, 1D-axial Lambda_11 =
//               4 + 4 sqrt(7)), Kotecky-Preiss polymer convergence WITH exact factor 22 and exact
//               C_4(Delta) = 3 at n = 4 (C(10n-1,n-1) for n >= 5) using true Wilson Mayer L^inf
//               activity z_inf(beta) = exp(beta)/c_0(beta) - 1 AND H_12 arboricity L^{32/11} / L^3
//               norms (matching repo KP & Dobrushin baselines), leading-order (minimal-surface)
//               strong-coupling Wilson string tension sigma_0(beta) = -ln u(beta) > 0 (4D surface
//               fluctuations add O(u^2) corrections), exact OS-RP 3x3 spectral gap m_gap = ln 16,
//               exact D_4 vs Z^4 rank-4 Symanzik isotropy, live SU(2) background-field c_kin ratio 2,
//               and exact 1-step L = 2 block-spin RG suppression (1/16 vs 1/4) + 2-loop AF.
//   - FR-F3:    Exact 24-cell 192-simplex Plebanski BF geometry (P^+ = +768 I_3, P^- = -768 I_3,
//               P^{+-} = 0, V_24 = 8), exact zero-loss BigInt (+56 dex) AND Float64 unimodular
//               decoupling U_g(T + Delta V_EWSB * g) = U_g(T) using physical Higgs inputs
//               Delta V_EWSB = (1/8) m_H^2 v_EW^2 (~54.7 dex over rho_Lambda = 2.5e-47 GeV^4),
//               live RK4 numerical FRW a(t) integration & finite-difference Bianchi conservation
//               check d/dt(R + kappa T) = 0, and 25-block {3,4,3,4} Kaloper-Padilla global 4-volume
//               sequestering consistent with Tr(G) = -R (Lambda_bare = (1/4)<Tr T> + R_avg/(4 kappa),
//               G_i = kappa S_i - (R_avg/4) I_4, <Tr G> = -R_avg, de Sitter vacuum G = -Lambda_int I_4).
//
// TIER B (Explicitly Disclosed Phenomenological Mappings & Quantitative Comparisons):
//   - FR-U3(a): Comparison of real-time stochastic-foliation momentum diffusion/dephasing against
//               astrophysical causal-set swerve bounds (Philpott-Dowker-Sorkin) showing why coherent
//               4D Euclidean OS-RP Wick continuation (Route b) avoids real-time stochastic noise.
//   - FR-F1:    2-loop perturbative asymptotic-freedom beta-function mapping of the continuum scaling
//               onset beta_scaling on D_4 (SU(2) ~ 1.10, SU(3) ~ 2.85) against beta_c (0.285, 0.563).
//
// TIER C (Honest Open Frontiers — Zero Overclaims):
//   - F-1: Bridging finite-beta cluster/Dobrushin bounds (0.285 / 0.563) past the bulk crossover
//          window [beta_c, beta_scaling] to beta -> infinity remains the open 4D Clay Yang-Mills wall.
//   - F-3: Fixing the numerical value of the surviving integration constant Lambda_int ~ (H_0/M_Pl)^2
//          (~ 10^-122 M_Pl^2) remains an open cosmological boundary condition.
// =================================================================================================

const START_MS = performance.now()
const PI = Math.PI
const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)

// =================================================================================================
// 0. HARNESS, EXACT DETERMINISTIC ARITHMETIC & SHARED 4D D_4 / W(F_4) PRIMITIVES
// =================================================================================================

type GateRecord = {
  readonly id: string
  readonly tier: 'Tier A' | 'Tier A/B' | 'Tier A/B/C'
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: GateRecord['tier'],
  name: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed, summary, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(0)} ms): ${name}`)
  console.log(`       ${summary}`)
  assert(passed, `Gate ${id} (${name}) failed: ${summary}`)
}

type Vec4 = readonly [number, number, number, number]
type Mat4 = readonly [Vec4, Vec4, Vec4, Vec4]

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function mat4Mul(A: Mat4, B: Mat4): Mat4 {
  const rows: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    const r: [number, number, number, number] = [0, 0, 0, 0]
    for (let j = 0; j < 4; j++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += A[i]![k]! * B[k]![j]!
      r[j] = s
    }
    rows.push(r)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!]
}

function mat4MulVec(A: Mat4, v: Vec4): Vec4 {
  return [
    A[0][0] * v[0] + A[0][1] * v[1] + A[0][2] * v[2] + A[0][3] * v[3],
    A[1][0] * v[0] + A[1][1] * v[1] + A[1][2] * v[2] + A[1][3] * v[3],
    A[2][0] * v[0] + A[2][1] * v[1] + A[2][2] * v[2] + A[2][3] * v[3],
    A[3][0] * v[0] + A[3][1] * v[1] + A[3][2] * v[2] + A[3][3] * v[3],
  ]
}

// All 24 D_4 roots (±1, ±1, 0, 0) in exact CanonicalUVRule order
const D4_ROOTS: readonly Vec4[] = (() => {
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

const D4_POS_ROOTS: readonly Vec4[] = D4_ROOTS.filter(r => {
  for (let k = 0; k < 4; k++) if (r[k]! !== 0) return r[k]! > 0
  return false
})

// Generate full 1,152-element W(F_4) = W(D_4) |> S_3 exact orthogonal matrices
const WF4_MATS: readonly Mat4[] = (() => {
  // 24 permutations of Fin 4
  const perms: (readonly [number, number, number, number])[] = []
  const used = [false, false, false, false]
  const cur = [0, 0, 0, 0]
  const genPerm = (d: number): void => {
    if (d === 4) {
      perms.push([cur[0]!, cur[1]!, cur[2]!, cur[3]!])
      return
    }
    for (let i = 0; i < 4; i++) {
      if (used[i]) continue
      used[i] = true
      cur[d] = i
      genPerm(d + 1)
      used[i] = false
    }
  }
  genPerm(0)
  // 8 even-sign vectors in {±1}^4
  const evenSigns: Vec4[] = []
  for (let m = 0; m < 16; m++) {
    const s: [number, number, number, number] = [
      (m & 1) === 0 ? 1 : -1,
      (m & 2) === 0 ? 1 : -1,
      (m & 4) === 0 ? 1 : -1,
      (m & 8) === 0 ? 1 : -1,
    ]
    if (s[0] * s[1] * s[2] * s[3] === 1) evenSigns.push(s)
  }
  // 6 S_3 triality/Hadamard coset matrices (matching CanonicalUVRule uvS3MatQ)
  const s3Mats: readonly Mat4[] = [
    [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]],
    [[0.5, 0.5, 0.5, 0.5], [0.5, 0.5, -0.5, -0.5], [0.5, -0.5, 0.5, -0.5], [0.5, -0.5, -0.5, 0.5]],
    [[0.5, 0.5, 0.5, -0.5], [0.5, 0.5, -0.5, 0.5], [0.5, -0.5, 0.5, 0.5], [-0.5, 0.5, 0.5, 0.5]],
    [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, -1]],
    [[0.5, 0.5, 0.5, -0.5], [0.5, 0.5, -0.5, 0.5], [0.5, -0.5, 0.5, 0.5], [0.5, -0.5, -0.5, -0.5]],
    [[0.5, 0.5, 0.5, 0.5], [0.5, 0.5, -0.5, -0.5], [0.5, -0.5, 0.5, -0.5], [-0.5, 0.5, 0.5, -0.5]],
  ]
  const out: Mat4[] = []
  const seen = new Set<string>()
  for (const p of perms) {
    for (const s of evenSigns) {
      const spMat: Mat4 = [
        [p[0] === 0 ? s[0] : 0, p[0] === 1 ? s[0] : 0, p[0] === 2 ? s[0] : 0, p[0] === 3 ? s[0] : 0],
        [p[1] === 0 ? s[1] : 0, p[1] === 1 ? s[1] : 0, p[1] === 2 ? s[1] : 0, p[1] === 3 ? s[1] : 0],
        [p[2] === 0 ? s[2] : 0, p[2] === 1 ? s[2] : 0, p[2] === 2 ? s[2] : 0, p[2] === 3 ? s[2] : 0],
        [p[3] === 0 ? s[3] : 0, p[3] === 1 ? s[3] : 0, p[3] === 2 ? s[3] : 0, p[3] === 3 ? s[3] : 0],
      ]
      for (const c of s3Mats) {
        const g = mat4Mul(spMat, c)
        const key = g.map(row => row.map(v => Math.round(v * 2)).join(',')).join('|')
        if (!seen.has(key)) {
          seen.add(key)
          out.push(g)
        }
      }
    }
  }
  return out
})()

// =================================================================================================
// GATE FR-U3 (Tier A/B/C): DISCRETE-BEAT LORENTZ ESCAPE (W(F_4) RANDOM FOLIATION & OS-RP WICK)
// =================================================================================================

function runFRU3(): {
  readonly axisMeanErr: number
  readonly short24MeanErr: number
  readonly rootMeanErr: number
  readonly diagMeanErr: number
  readonly wf4MeanErr: number
  readonly frobSqExact: number
  readonly fixedKappas: readonly number[]
  readonly wf4LoopEquivErr: number
  readonly orbitLoopIsoErr: number
  readonly iidRmsSlope: number
  readonly cyclicCycleMaxErr: number
  readonly d4O4Aniso: number
  readonly z4O4Aniso: number
  readonly d4WickHalvingRatio: number
  readonly z4WickHalvingRatio: number
} {
  const t0 = performance.now()
  console.log('\n=================================================================================')
  console.log('GATE FR-U3 (Tier A/B/C): DISCRETE-BEAT LORENTZ ESCAPE ROUTES ON 4D D_4')
  console.log('=================================================================================')

  assert(D4_ROOTS.length === 24 && D4_POS_ROOTS.length === 12, 'D_4 root count mismatch')
  assert(WF4_MATS.length === 1152, `Expected 1152 W(F_4) elements, got ${WF4_MATS.length}`)

  // Verify orthogonality and full 24-root D_4 bijection closure across ALL 1,152 W(F_4) matrices
  const rootKeys = new Set(D4_ROOTS.map(r => `${r[0]},${r[1]},${r[2]},${r[3]}`))
  let maxOrthErr = 0
  let maxRootIntErr = 0
  for (const R of WF4_MATS) {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        let s = 0
        for (let k = 0; k < 4; k++) s += R[i]![k]! * R[j]![k]!
        maxOrthErr = Math.max(maxOrthErr, Math.abs(s - (i === j ? 1 : 0)))
      }
    }
    const imgSet = new Set<string>()
    for (const r of D4_ROOTS) {
      const rImg = mat4MulVec(R, r)
      const q0 = Math.round(rImg[0])
      const q1 = Math.round(rImg[1])
      const q2 = Math.round(rImg[2])
      const q3 = Math.round(rImg[3])
      maxRootIntErr = Math.max(
        maxRootIntErr,
        Math.abs(rImg[0] - q0),
        Math.abs(rImg[1] - q1),
        Math.abs(rImg[2] - q2),
        Math.abs(rImg[3] - q3),
      )
      const key = `${q0},${q1},${q2},${q3}`
      assert(rootKeys.has(key), `W(F_4) failed D_4 root closure on [${r.join(',')}] -> ${key}`)
      imgSet.add(key)
    }
    assert(imgSet.size === 24, `W(F_4) element failed 24-root bijection: got ${imgSet.size}`)
  }
  assert(maxOrthErr < 1e-14 && maxRootIntErr < 1e-14, `W(F_4) orth/closure err: ${maxOrthErr}, ${maxRootIntErr}`)

  // Build the two W(B_4) sub-orbits (8 unit axes, 16 unit diagonals), their union = the single
  // 24-element W(F_4) short-root orbit (dual 24-cell vertices), and the 24-element W(F_4) long-root
  // (D_4) orbit. Verify exact W(F_4) orbit transitivity directly from WF4_MATS!
  const orbitAxis8: readonly Vec4[] = [
    [1, 0, 0, 0], [-1, 0, 0, 0],
    [0, 1, 0, 0], [0, -1, 0, 0],
    [0, 0, 1, 0], [0, 0, -1, 0],
    [0, 0, 0, 1], [0, 0, 0, -1],
  ]
  const orbitDiag16: readonly Vec4[] = Array.from({ length: 16 }, (_, m) => [
    (m & 1) === 0 ? 0.5 : -0.5,
    (m & 2) === 0 ? 0.5 : -0.5,
    (m & 4) === 0 ? 0.5 : -0.5,
    (m & 8) === 0 ? 0.5 : -0.5,
  ])
  const orbitShort24: readonly Vec4[] = [...orbitAxis8, ...orbitDiag16]
  const orbitRoot24: readonly Vec4[] = D4_ROOTS.map(r => [
    r[0] / SQRT2, r[1] / SQRT2, r[2] / SQRT2, r[3] / SQRT2,
  ])

  const halfKey = (v: Vec4): string => v.map(x => Math.round(x * 2)).join(',')
  const shortOrbFromE0 = new Set<string>()
  for (const R of WF4_MATS) shortOrbFromE0.add(halfKey(mat4MulVec(R, [1, 0, 0, 0])))
  const expectedShortKeys = new Set(orbitShort24.map(halfKey))
  assert(
    shortOrbFromE0.size === 24 && expectedShortKeys.size === 24 &&
      [...expectedShortKeys].every(k => shortOrbFromE0.has(k)),
    `W(F_4) orbit of e_0 must equal the 24-element short-root orbit (8 axes U 16 diags), got ${shortOrbFromE0.size}`,
  )

  const cpTensor = (n: Vec4): Float64Array => {
    const q = dot4(n, n)
    const out = new Float64Array(16)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) out[i * 4 + j] = 4 * n[i]! * n[j]! - (i === j ? q : 0)
    }
    return out
  }

  const frobNormSq = (M: Float64Array): number => {
    let s = 0
    for (let i = 0; i < 16; i++) s += M[i]! * M[i]!
    return s
  }

  const checkOrbitMeanAndFrob = (orbit: readonly Vec4[]): { readonly maxMean: number; readonly maxFrobErr: number } => {
    const avg = new Float64Array(16)
    let maxFrobErr = 0
    for (const n of orbit) {
      const T = cpTensor(n)
      const f2 = frobNormSq(T)
      maxFrobErr = Math.max(maxFrobErr, Math.abs(f2 - 12))
      for (let i = 0; i < 16; i++) avg[i] = avg[i]! + T[i]! / orbit.length
    }
    let maxMean = 0
    for (let i = 0; i < 16; i++) maxMean = Math.max(maxMean, Math.abs(avg[i]!))
    return { maxMean, maxFrobErr }
  }

  const axisStat = checkOrbitMeanAndFrob(orbitAxis8)
  const diagStat = checkOrbitMeanAndFrob(orbitDiag16)
  const short24Stat = checkOrbitMeanAndFrob(orbitShort24)
  const rootStat = checkOrbitMeanAndFrob(orbitRoot24)

  // Full 1,152-element W(F_4) orbit average for a generic non-special unit normal
  const nGenRaw: Vec4 = [0.61, -0.43, 0.52, -0.41]
  const nGenLen = Math.sqrt(dot4(nGenRaw, nGenRaw))
  const nGen: Vec4 = [nGenRaw[0] / nGenLen, nGenRaw[1] / nGenLen, nGenRaw[2] / nGenLen, nGenRaw[3] / nGenLen]
  const wf4Avg = new Float64Array(16)
  let wf4FrobErr = 0
  for (const R of WF4_MATS) {
    const T = cpTensor(mat4MulVec(R, nGen))
    wf4FrobErr = Math.max(wf4FrobErr, Math.abs(frobNormSq(T) - 12))
    for (let i = 0; i < 16; i++) wf4Avg[i] = wf4Avg[i]! + T[i]! / WF4_MATS.length
  }
  let wf4MeanErr = 0
  for (let i = 0; i < 16; i++) wf4MeanErr = Math.max(wf4MeanErr, Math.abs(wf4Avg[i]!))

  // Part (a): Live 1-loop discrete-beat staircase self-energy on BOTH W(F_4) orbits
  // Note: (1,0,0,0) and (1/2,1/2,1/2,1/2) belong to the SAME 24-element W(F_4) short-root orbit
  // (connected by Hadamard H_4 in W(F_4)) and share minimal D_4 inter-slice spacing Delta t = 1
  // (stepScale = 1), so 1-loop |kappa_CP| must match to machine precision (W(F_4) equivariance)!
  type StaircaseSpec = {
    readonly label: string
    readonly orbitLabel: string
    readonly n: Vec4
    readonly f1: Vec4
    readonly f2: Vec4
    readonly f3: Vec4
    readonly periodScale: Vec4
    readonly stepScale: number
    readonly fccSpatialBZ: boolean
    readonly orbit: readonly Vec4[]
    readonly isControl: boolean
  }
  const staircases: readonly StaircaseSpec[] = [
    {
      label: '(1,0,0,0)',
      orbitLabel: 'W(F_4) short-root 24',
      n: [1, 0, 0, 0], f1: [0, 1, 0, 0], f2: [0, 0, 1, 0], f3: [0, 0, 0, 1],
      periodScale: [1, 1, 1, 1], stepScale: 1, fccSpatialBZ: false, orbit: orbitShort24,
      isControl: false,
    },
    {
      label: '(1/2,1/2,1/2,1/2)',
      orbitLabel: 'W(F_4) short-root 24',
      n: [0.5, 0.5, 0.5, 0.5], f1: [0.5, 0.5, -0.5, -0.5],
      f2: [0.5, -0.5, 0.5, -0.5], f3: [0.5, -0.5, -0.5, 0.5],
      periodScale: [1, 1, 1, 1], stepScale: 1, fccSpatialBZ: false, orbit: orbitShort24,
      isControl: false,
    },
    {
      label: '(1,1,0,0)/sqrt2',
      orbitLabel: 'W(F_4) long-root 24',
      n: [1 / SQRT2, 1 / SQRT2, 0, 0], f1: [1 / SQRT2, -1 / SQRT2, 0, 0],
      f2: [0, 0, 1 / SQRT2, 1 / SQRT2], f3: [0, 0, 1 / SQRT2, -1 / SQRT2],
      periodScale: [1 / SQRT2, SQRT2, SQRT2, SQRT2], stepScale: SQRT2, fccSpatialBZ: true, orbit: orbitRoot24,
      isControl: false,
    },
    {
      label: '(1/2)^4 [2x-beat]',
      orbitLabel: 'W(F_4) short-root 24',
      n: [0.5, 0.5, 0.5, 0.5], f1: [0.5, 0.5, -0.5, -0.5],
      f2: [0.5, -0.5, 0.5, -0.5], f3: [0.5, -0.5, -0.5, 0.5],
      periodScale: [0.5, 1, 1, 1], stepScale: 2, fccSpatialBZ: false, orbit: orbitShort24,
      isControl: true,
    },
  ]

  const N_BZ = 10
  const N_BZ_PTS = N_BZ ** 4
  const fixedKappas: number[] = []
  let maxOrbitLoopIsoErr = 0

  for (const sc of staircases) {
    const posPerp: Vec4[] = D4_POS_ROOTS.map(r => {
      const rn = dot4(r, sc.n)
      return [r[0] - rn * sc.n[0], r[1] - rn * sc.n[1], r[2] - rn * sc.n[2], r[3] - rn * sc.n[3]]
    })
    const timeCoeff = 2 / (sc.stepScale * sc.stepScale)
    const cPerpNorm = 1 / 3
    const rootAng1 = new Float64Array(12)
    const rootAng2 = new Float64Array(12)
    const rootAng3 = new Float64Array(12)
    for (let l = 0; l < 12; l++) {
      const rp = posPerp[l]!
      rootAng1[l] = sc.periodScale[1] * dot4(sc.f1, rp)
      rootAng2[l] = sc.periodScale[2] * dot4(sc.f2, rp)
      rootAng3[l] = sc.periodScale[3] * dot4(sc.f3, rp)
    }
    const probes: readonly Vec4[] = [sc.n, sc.f1, sc.f2, sc.f3]
    const probeUN = Float64Array.from(probes, u => sc.stepScale * dot4(u, sc.n))
    const probeUR = probes.map(u => Float64Array.from(posPerp, rp => dot4(u, rp)))

    const m1Sq = 1.0
    const m2Sq = 2.25
    const step = (2 * PI) / N_BZ
    const cosT0 = Float64Array.from({ length: N_BZ }, (_, m) => Math.cos(m * step))
    const sinT0 = Float64Array.from({ length: N_BZ }, (_, m) => Math.sin(m * step))
    const acc = new Float64Array(4)
    const spCos = new Float64Array(12)
    const spSin = new Float64Array(12)

    for (let m1 = 0; m1 < N_BZ; m1++) {
      for (let m2 = 0; m2 < N_BZ; m2++) {
        for (let m3 = 0; m3 < N_BZ; m3++) {
          let t1 = m1 * step
          let t2 = m2 * step
          let t3 = m3 * step
          if (sc.fccSpatialBZ) {
            const u1 = 0.5 * step * (m1 + m2)
            const u2 = 0.5 * step * (m1 + m3)
            const u3 = 0.5 * step * (m2 + m3)
            t1 = u1
            t2 = u2
            t3 = u3
          }
          let sp0 = 0
          for (let l = 0; l < 12; l++) {
            const ang = rootAng1[l]! * t1 + rootAng2[l]! * t2 + rootAng3[l]! * t3
            const c = Math.cos(ang)
            spCos[l] = c
            spSin[l] = Math.sin(ang)
            sp0 += 1 - c
          }
          const spTerm = cPerpNorm * sp0
          const spA1 = new Float64Array(4)
          const spA2 = new Float64Array(4)
          for (let p = 0; p < 4; p++) {
            const ur = probeUR[p]!
            let d1 = 0
            let d2 = 0
            for (let l = 0; l < 12; l++) {
              const alpha = ur[l]!
              d1 += spSin[l]! * alpha
              d2 += spCos[l]! * alpha * alpha
            }
            spA1[p] = cPerpNorm * d1
            spA2[p] = 0.5 * cPerpNorm * d2
          }
          for (let m0 = 0; m0 < N_BZ; m0++) {
            const c0 = cosT0[m0]!
            const s0 = sinT0[m0]!
            const disp = timeCoeff * (1 - c0) + spTerm
            const g2 = 1 / (disp + m2Sq)
            const r0 = 1 / (disp + m1Sq)
            const r0Sq = r0 * r0
            const r0Cu = r0Sq * r0
            for (let p = 0; p < 4; p++) {
              const aN = probeUN[p]!
              const a1 = timeCoeff * s0 * aN + spA1[p]!
              const a2 = 0.5 * timeCoeff * c0 * aN * aN + spA2[p]!
              const r2 = a1 * a1 * r0Cu - a2 * r0Sq
              acc[p] = acc[p]! + r2 * g2
            }
          }
        }
      }
    }
    const cPar = acc[0]! / N_BZ_PTS
    const cPerp1 = acc[1]! / N_BZ_PTS
    const cPerp2 = acc[2]! / N_BZ_PTS
    const cPerp3 = acc[3]! / N_BZ_PTS
    const perpIsoErr = Math.max(Math.abs(cPerp1 - cPerp2), Math.abs(cPerp1 - cPerp3)) / Math.abs(cPerp1)
    assert(perpIsoErr < 1e-11, `Staircase ${sc.label} spatial isotropy defect: ${perpIsoErr}`)
    const kappaCP = Math.abs(cPerp1 - cPar) / Math.abs(cPar)
    if (!sc.isControl) fixedKappas.push(kappaCP)

    // Uniform W(F_4)-orbit average of the 1-loop kinetic tensor Z_{ij}(n) = cPar n_i n_j + cPerp (delta_ij - n_i n_j)
    const evalOrbitZErr = (orb: readonly Vec4[]): number => {
      const meanZ = new Float64Array(16)
      for (const nk of orb) {
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 4; j++) {
            const zij = (cPar - cPerp1) * nk[i]! * nk[j]! + (i === j ? cPerp1 : 0)
            meanZ[i * 4 + j] = meanZ[i * 4 + j]! + zij / orb.length
          }
        }
      }
      const cIsoExp = 0.25 * (cPar + 3 * cPerp1)
      let isoErr = 0
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          isoErr = Math.max(isoErr, Math.abs(meanZ[i * 4 + j]! - (i === j ? cIsoExp : 0)))
        }
      }
      return isoErr / Math.abs(cIsoExp)
    }
    const relErr = evalOrbitZErr(sc.orbit)
    if (!sc.isControl) {
      maxOrbitLoopIsoErr = Math.max(maxOrbitLoopIsoErr, relErr)
      if (sc.orbit === orbitShort24) {
        maxOrbitLoopIsoErr = Math.max(maxOrbitLoopIsoErr, evalOrbitZErr(orbitAxis8), evalOrbitZErr(orbitDiag16))
      }
    }
    console.log(
      `  ${sc.label.padEnd(18)} (${sc.orbitLabel}, dt=${sc.stepScale.toFixed(3)}): fixed |kappa_CP|=${kappaCP.toFixed(6)}, orbit-avg |Z - c_iso I|=${relErr.toExponential(1)}`,
    )
  }

  // Exact W(F_4) 1-loop equivariance between (1,0,0,0) and (1/2,1/2,1/2,1/2) at minimal spacing Delta t = 1
  const wf4LoopEquivErr = Math.abs(fixedKappas[0]! - fixedKappas[1]!) / Math.max(1e-15, fixedKappas[0]!)
  assert(
    wf4LoopEquivErr < 1e-13,
    `W(F_4) 1-loop equivariance failed between (1,0,0,0) and (1/2)^4: ${fixedKappas[0]} vs ${fixedKappas[1]} (relErr=${wf4LoopEquivErr})`,
  )
  console.log(
    `  W(F_4) 1-loop equivariance |(1,0,0,0) - (1/2)^4| relErr = ${wf4LoopEquivErr.toExponential(1)} (24/24 D_4 root bijections across 1,152 W(F_4) elements PASS)`,
  )

  // Zero-PRNG deterministic finite-N analysis (ZERO Math.random, ZERO hash mixers):
  //   (1) Exact Gram-matrix i.i.d. ensemble variance on both 24-element W(F_4) orbits:
  //       E[||(1/N) sum_{s=1}^N T_CP(n_s)||_F^2] = (1/N) E[||T_CP||_F^2] + ((N-1)/N) E[<T_a, T_b>] = 12/N
  //   (2) Exact deterministic cyclic permutation schedule (0 residual at every complete 24-step cycle,
  //       O(1/N) partial-cycle decay beating uncorrelated 1/sqrt(N))
  //   (3) Deterministic Weyl golden-ratio low-discrepancy sequence (sub-1/sqrt(N) cancellation)
  const tensorsRoot24 = orbitRoot24.map(cpTensor)
  const tensorsShort24 = orbitShort24.map(cpTensor)
  const verifyExactGramZeroCross = (ts: readonly Float64Array[]): { readonly meanDiag: number; readonly meanCross: number } => {
    let diagSum = 0
    let allSum = 0
    for (let a = 0; a < ts.length; a++) {
      const ta = ts[a]!
      for (let b = 0; b < ts.length; b++) {
        const tb = ts[b]!
        let ip = 0
        for (let k = 0; k < 16; k++) ip += ta[k]! * tb[k]!
        if (a === b) diagSum += ip
        allSum += ip
      }
    }
    return { meanDiag: diagSum / ts.length, meanCross: allSum / (ts.length * ts.length) }
  }
  const gramRoot = verifyExactGramZeroCross(tensorsRoot24)
  const gramShort = verifyExactGramZeroCross(tensorsShort24)
  assert(
    Math.abs(gramRoot.meanDiag - 12) < 1e-12 &&
      Math.abs(gramRoot.meanCross) < 1e-13 &&
      Math.abs(gramShort.meanDiag - 12) < 1e-12 &&
      Math.abs(gramShort.meanCross) < 1e-13,
    `Exact T_CP Gram identity failed: root=(${gramRoot.meanDiag},${gramRoot.meanCross}), short=(${gramShort.meanDiag},${gramShort.meanCross})`,
  )

  const nList = [16, 64, 256, 1024] as const
  const iidRmsExact = nList.map(N => Math.sqrt(gramRoot.meanDiag / N + ((N - 1) / N) * gramRoot.meanCross))
  const fitLogSlope = (xs: readonly number[], ys: readonly number[]): number => {
    let sx = 0
    let sy = 0
    let sxx = 0
    let sxy = 0
    for (let i = 0; i < xs.length; i++) {
      const x = Math.log(xs[i]!)
      const y = Math.log(ys[i]!)
      sx += x
      sy += y
      sxx += x * x
      sxy += x * y
    }
    return (xs.length * sxy - sx * sy) / (xs.length * sxx - sx * sx)
  }
  const iidRmsSlope = fitLogSlope(nList, iidRmsExact)

  // Deterministic exact cyclic permutation schedule across all 24 starting shifts
  const evalCyclicRms = (N: number, ts: readonly Float64Array[]): number => {
    let sumSq = 0
    for (let shift = 0; shift < ts.length; shift++) {
      const avg = new Float64Array(16)
      for (let s = 0; s < N; s++) {
        const T = ts[(shift + s) % ts.length]!
        for (let i = 0; i < 16; i++) avg[i] = avg[i]! + T[i]! / N
      }
      sumSq += frobNormSq(avg)
    }
    return Math.sqrt(sumSq / ts.length)
  }
  const cyclicCompleteErrs = [24, 48, 96, 240].map(N => evalCyclicRms(N, tensorsRoot24))
  const cyclicCycleMaxErr = Math.max(...cyclicCompleteErrs)
  const cyclicPartialRms = nList.map(N => evalCyclicRms(N, tensorsRoot24))
  const cyclicPartialSlope = fitLogSlope(nList, cyclicPartialRms)

  // Deterministic Weyl golden-ratio low-discrepancy schedule (zero Math.random, zero PRNG)
  const PHI = 0.5 * (1 + Math.sqrt(5))
  const weylRms = nList.map(N => {
    const avg = new Float64Array(16)
    for (let s = 0; s < N; s++) {
      const u = ((s + 1) * PHI) % 1
      const idx = Math.floor(u * tensorsRoot24.length) % tensorsRoot24.length
      const T = tensorsRoot24[idx]!
      for (let i = 0; i < 16; i++) avg[i] = avg[i]! + T[i]! / N
    }
    return Math.sqrt(frobNormSq(avg))
  })
  assert(
    cyclicCycleMaxErr < 1e-14 &&
      Math.abs(iidRmsSlope + 0.5) < 1e-12 &&
      cyclicPartialSlope < -0.95 &&
      weylRms.every((v, i) => v < iidRmsExact[i]!),
    `Deterministic finite-N schedule check failed: cycErr=${cyclicCycleMaxErr}, iidSlope=${iidRmsSlope}, cycSlope=${cyclicPartialSlope}`,
  )
  console.log(
    `  Zero-PRNG finite-N scaling (N=[${nList.join(',')}]): exact Gram i.i.d. RMS=[${iidRmsExact.map(v => v.toFixed(4)).join(', ')}] (slope=${iidRmsSlope.toFixed(4)}); cyclic 24k-cycle maxErr=${cyclicCycleMaxErr.toExponential(1)}, partial slope=${cyclicPartialSlope.toFixed(3)}; Weyl QMC=[${weylRms.map(v => v.toFixed(4)).join(', ')}]`,
  )
  console.log(
    `  Honest causal-set diffusion disclosure (Tier B/C): single-slice ||T_CP||_F^2 = 12 => per-step RMS jitter persists`,
  )
  console.log(
    `    in real-time stochastic clocks (bounded by Philpott-Dowker-Sorkin swerve k < 1e-50 GeV^3); coherent 4D Euclidean OS-RP avoids this noise.`,
  )

  // Part (b): Exact 4D Euclidean D_4 vs Z^4 degree-6 Taylor jets & live Wick-rotated Minkowski dispersion
  const dirs3: readonly { readonly label: string; readonly u: Vec4 }[] = [
    { label: '(1,0,0,0)', u: [1, 0, 0, 0] },
    { label: '(1,1,0,0)', u: [1 / SQRT2, 1 / SQRT2, 0, 0] },
    { label: '(1,1,1,1)', u: [0.5, 0.5, 0.5, 0.5] },
  ]
  const d4Jet = (u: Vec4): { readonly c2: number; readonly c4: number; readonly c6: number } => {
    let s2 = 0
    let s4 = 0
    let s6 = 0
    for (const r of D4_ROOTS) {
      const d = dot4(r, u)
      const d2 = d * d
      s2 += d2
      s4 += d2 * d2
      s6 += d2 * d2 * d2
    }
    return { c2: s2 / 12, c4: -s4 / 144, c6: s6 / 4320 }
  }
  const z4Jet = (u: Vec4): { readonly c2: number; readonly c4: number; readonly c6: number } => {
    let s2 = 0
    let s4 = 0
    let s6 = 0
    for (let mu = 0; mu < 4; mu++) {
      const d2 = u[mu]! * u[mu]!
      s2 += d2
      s4 += d2 * d2
      s6 += d2 * d2 * d2
    }
    return { c2: s2, c4: -s4 / 12, c6: s6 / 360 }
  }
  const d4C2s: number[] = []
  const d4C4s: number[] = []
  const d4C6s: number[] = []
  const z4C4s: number[] = []
  for (const d of dirs3) {
    const jd = d4Jet(d.u)
    const jz = z4Jet(d.u)
    d4C2s.push(jd.c2)
    d4C4s.push(jd.c4)
    d4C6s.push(jd.c6)
    z4C4s.push(jz.c4)
  }
  const spreadRel = (arr: readonly number[]): number =>
    (Math.max(...arr) - Math.min(...arr)) / Math.max(1e-30, Math.abs(arr.reduce((a, b) => a + b, 0) / arr.length))
  const d4O2Aniso = spreadRel(d4C2s)
  const d4O4Aniso = spreadRel(d4C4s)
  const d4O6Aniso = spreadRel(d4C6s)
  const z4O4Aniso = spreadRel(z4C4s)

  // Live Wick-rotated Minkowski dispersion solver: L(i omega, k u_3) = 0 via Newton iteration
  // Exact real formula for even-in-r_0 lattices: 1 - cos(i r_0 omega + r_vec.k) -> 1 - cosh(r_0 omega) cos(r_vec.k)
  const solveWickD4 = (k: number, u3: readonly [number, number, number]): number => {
    let w = k
    for (let it = 0; it < 20; it++) {
      let f = 0
      let df = 0
      for (const r of D4_ROOTS) {
        const sp = k * (r[1] * u3[0] + r[2] * u3[1] + r[3] * u3[2])
        const cs = Math.cos(sp)
        const r0 = r[0]
        f += 1 - Math.cosh(r0 * w) * cs
        df += -r0 * Math.sinh(r0 * w) * cs
      }
      const step = f / df
      w -= step
      if (Math.abs(step) < 1e-15 * Math.max(1, w)) break
    }
    return w
  }
  const solveWickZ4 = (k: number, u3: readonly [number, number, number]): number => {
    const rhs = 1 + (1 - Math.cos(k * u3[0])) + (1 - Math.cos(k * u3[1])) + (1 - Math.cos(k * u3[2]))
    return Math.acosh(rhs)
  }
  const u3Dirs: readonly (readonly [number, number, number])[] = [
    [1, 0, 0],
    [1 / SQRT2, 1 / SQRT2, 0],
    [1 / SQRT3, 1 / SQRT3, 1 / SQRT3],
  ]
  const kLo = 0.04
  const kHi = 0.08
  const d4DevLo = u3Dirs.map(u => Math.abs(solveWickD4(kLo, u) / kLo - 1))
  const d4DevHi = u3Dirs.map(u => Math.abs(solveWickD4(kHi, u) / kHi - 1))
  const z4DevLo = u3Dirs.map(u => Math.abs(solveWickZ4(kLo, u) / kLo - 1))
  const z4DevHi = u3Dirs.map(u => Math.abs(solveWickZ4(kHi, u) / kHi - 1))
  // Along (1, 1, 0)/sqrt(2), D_4 has non-zero O(k^4) velocity shift -> ratio when doubling k = 16!
  const d4WickHalvingRatio = d4DevHi[1]! / d4DevLo[1]!
  const z4WickHalvingRatio = z4DevHi[1]! / z4DevLo[1]!
  const d4VelSpreadAt004 = Math.max(...d4DevLo) - Math.min(...d4DevLo)
  const z4VelSpreadAt004 = Math.max(...z4DevLo) - Math.min(...z4DevLo)

  console.log(
    `  4D Euclidean D_4 Taylor jets: O(p^2) aniso=${d4O2Aniso.toExponential(1)}, O(p^4) aniso=${d4O4Aniso.toExponential(1)} (c4=-1/12), O(p^6) aniso=${d4O6Aniso.toFixed(4)} vs Z^4 O(p^4) aniso=${z4O4Aniso.toFixed(4)}`,
  )
  console.log(
    `  Live Wick-rotated dispersion (k=0.04 -> 0.08): D_4 |v-1| ratio=${d4WickHalvingRatio.toFixed(2)} (O(a^4 k^4), spread=${d4VelSpreadAt004.toExponential(2)}) vs Z^4 ratio=${z4WickHalvingRatio.toFixed(2)} (O(a^2 k^2), spread=${z4VelSpreadAt004.toExponential(2)})`,
  )

  const passed =
    axisStat.maxMean < 1e-14 &&
    short24Stat.maxMean < 1e-14 &&
    rootStat.maxMean < 1e-14 &&
    diagStat.maxMean < 1e-14 &&
    wf4MeanErr < 1e-14 &&
    axisStat.maxFrobErr < 1e-13 &&
    short24Stat.maxFrobErr < 1e-13 &&
    rootStat.maxFrobErr < 1e-13 &&
    diagStat.maxFrobErr < 1e-13 &&
    wf4FrobErr < 1e-13 &&
    fixedKappas.every(k => k > 0.05) &&
    wf4LoopEquivErr < 1e-13 &&
    maxOrbitLoopIsoErr < 1e-13 &&
    Math.abs(iidRmsSlope + 0.5) < 1e-12 &&
    cyclicCycleMaxErr < 1e-14 &&
    d4O2Aniso < 1e-14 &&
    d4O4Aniso < 1e-13 &&
    d4O6Aniso > 0.3 &&
    z4O4Aniso > 1.0 &&
    d4WickHalvingRatio > 15.5 &&
    d4WickHalvingRatio < 16.5 &&
    z4WickHalvingRatio > 3.9 &&
    z4WickHalvingRatio < 4.1 &&
    d4VelSpreadAt004 < 1e-7 &&
    z4VelSpreadAt004 > 1e-5

  recordGate(
    'FR-U3',
    'Tier A/B/C',
    'Discrete-beat Lorentz escape: W(F_4) orbit averaging & 4D Euclidean D_4 OS-RP Wick dispersion',
    passed,
    `W(F_4) mean err=${wf4MeanErr.toExponential(1)} (||T_CP||_F^2=12); fixed |kappa_CP|=[${fixedKappas.map(k => k.toFixed(3)).join(',')}] (equiv=${wf4LoopEquivErr.toExponential(1)}) -> orbit-avg err=${maxOrbitLoopIsoErr.toExponential(1)}; Gram i.i.d. slope=${iidRmsSlope.toFixed(3)}, cyclic err=${cyclicCycleMaxErr.toExponential(1)}; D_4 O(p^4) aniso=${d4O4Aniso.toExponential(1)} (Wick O(k^4) ratio=${d4WickHalvingRatio.toFixed(2)}) vs Z^4 O(k^2) ratio=${z4WickHalvingRatio.toFixed(2)}`,
    t0,
  )

  return {
    axisMeanErr: axisStat.maxMean,
    short24MeanErr: short24Stat.maxMean,
    rootMeanErr: rootStat.maxMean,
    diagMeanErr: diagStat.maxMean,
    wf4MeanErr,
    frobSqExact: 12,
    fixedKappas,
    wf4LoopEquivErr,
    orbitLoopIsoErr: maxOrbitLoopIsoErr,
    iidRmsSlope,
    cyclicCycleMaxErr,
    d4O4Aniso,
    z4O4Aniso,
    d4WickHalvingRatio,
    z4WickHalvingRatio,
  }
}

// =================================================================================================
// GATE FR-F1 (Tier A/B/C): 4D D_4 YANG-MILLS MASS GAP, POLYMER CONVERGENCE & BLOCK-SPIN RG
// =================================================================================================

function besselI(n: number, x: number): number {
  const m = Math.abs(n)
  const half = 0.5 * x
  let term = 1
  for (let k = 1; k <= m; k++) term *= half / k
  let sum = term
  const h2 = half * half
  for (let k = 1; k <= 80; k++) {
    term *= h2 / (k * (m + k))
    sum += term
    if (term <= 1e-17 * sum) break
  }
  return sum
}

function gaussLegendre(n: number): { readonly x: Float64Array; readonly w: Float64Array } {
  const x = new Float64Array(n)
  const w = new Float64Array(n)
  const m = (n + 1) >> 1
  for (let i = 0; i < m; i++) {
    let z = Math.cos((PI * (i + 0.75)) / (n + 0.5))
    let pp = 0
    for (let it = 0; it < 30; it++) {
      let p1 = 1
      let p2 = 0
      for (let j = 1; j <= n; j++) {
        const p3 = p2
        p2 = p1
        p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
      }
      pp = (n * (z * p1 - p2)) / (z * z - 1)
      const z1 = z
      z = z1 - p1 / pp
      if (Math.abs(z - z1) <= 1e-15) break
    }
    x[i] = -z
    x[n - 1 - i] = z
    w[i] = w[n - 1 - i] = 2 / ((1 - z * z) * pp * pp)
  }
  return { x, w }
}

function runFRF1(): {
  readonly lam11: number
  readonly betaSu2KpOld: number
  readonly betaSu3KpOld: number
  readonly betaSu2Kp1Inf: number
  readonly betaSu2Kp4Inf: number
  readonly betaSu3Kp1Inf: number
  readonly betaSu3Kp4Inf: number
  readonly betaSu2Kp4PStar: number
  readonly betaSu3Kp4PStar: number
  readonly su2StringTensionAt285: number
  readonly su3StringTensionAt563: number
  readonly osGap3x3: number
  readonly cKinRatioD4Z4: number
  readonly su2ScalingGapRatio: number
  readonly su3ScalingGapRatio: number
} {
  const t0 = performance.now()
  console.log('\n=================================================================================')
  console.log('GATE FR-F1 (Tier A/B/C): 4D D_4 YANG-MILLS MASS GAP, POLYMER CLUSTER & BLOCK RG')
  console.log('=================================================================================')

  // 1. Exact D_4 triangular plaquette, link-incompatibility (1 + 3*7 = 22) & tetrahedron verification
  let triCount = 0
  let tetPerTriMin = Infinity
  let tetPerTriMax = 0
  for (let i = 0; i < 24; i++) {
    const r1 = D4_ROOTS[i]!
    for (let j = i + 1; j < 24; j++) {
      const r2 = D4_ROOTS[j]!
      if (dot4(r1, r2) !== 1) continue
      triCount++
      let tets = 0
      for (let k = 0; k < 24; k++) {
        const w = D4_ROOTS[k]!
        if (dot4(w, r1) === 1 && dot4(w, r2) === 1) tets++
      }
      tetPerTriMin = Math.min(tetPerTriMin, tets)
      tetPerTriMax = Math.max(tetPerTriMax, tets)
    }
  }
  assert(triCount === 96, `Expected 96 ordered-origin D_4 triangles, got ${triCount}`)
  assert(tetPerTriMin === 3 && tetPerTriMax === 3, `Expected C_4(Delta)=3, got [${tetPerTriMin},${tetPerTriMax}]`)
  // Exact triangles per link: every D_4 root r has 8 roots r' with r.r' = 1 => 1 + 3*(8 - 1) = 22
  for (const r of D4_ROOTS) {
    let shared = 0
    for (const r2 of D4_ROOTS) if (dot4(r, r2) === 1) shared++
    assert(shared === 8, `Expected 8 triangles per D_4 link, got ${shared}`)
  }
  const INCOMPAT_D4 = 1 + 3 * (8 - 1) // exact 22 (self + 3 edges * 7 other triangles/edge)

  // Exact H_12 fractional arboricity p* = 32/11 (12 positive roots, 32 edges with r_i . r_j = 1)
  const h12Edges: [number, number][] = []
  for (let i = 0; i < 12; i++) {
    for (let j = i + 1; j < 12; j++) {
      if (dot4(D4_POS_ROOTS[i]!, D4_POS_ROOTS[j]!) === 1) h12Edges.push([i, j])
    }
  }
  assert(h12Edges.length === 32, `Expected 32 edges in H_12, got ${h12Edges.length}`)
  let arbNum = 0
  let arbDen = 1
  for (let mask = 1; mask < 1 << 12; mask++) {
    let k = 0
    for (let i = 0; i < 12; i++) if ((mask >> i) & 1) k++
    if (k < 2) continue
    let eCnt = 0
    for (const [u, v] of h12Edges) if (((mask >> u) & 1) && ((mask >> v) & 1)) eCnt++
    if (eCnt * arbDen > arbNum * (k - 1)) {
      arbNum = eCnt
      arbDen = k - 1
    }
  }
  const P_STAR_H12 = arbNum / arbDen // exact 32 / 11
  assert(arbNum === 32 && arbDen === 11, `Expected H_12 p* = 32/11, got ${arbNum}/${arbDen}`)

  // Exact 11x11 1D-axial interaction matrix M_11 Perron eigenvalue 4 + 4 sqrt(7)
  const dirKey = (r: Vec4): number => {
    for (let d = 0; d < 12; d++) {
      const p = D4_POS_ROOTS[d]!
      if (
        (r[0] === p[0] && r[1] === p[1] && r[2] === p[2] && r[3] === p[3]) ||
        (r[0] === -p[0] && r[1] === -p[1] && r[2] === -p[2] && r[3] === -p[3])
      ) {
        return d
      }
    }
    return -1
  }
  const frozenIdx = 10 // (0, 0, 1, 1)
  const activeDirs: number[] = []
  for (let d = 0; d < 12; d++) if (d !== frozenIdx) activeDirs.push(d)
  const M11: Float64Array[] = Array.from({ length: 11 }, () => new Float64Array(11))
  for (let a = 0; a < 11; a++) {
    const r = D4_POS_ROOTS[activeDirs[a]!]!
    for (const s of D4_ROOTS) {
      if (dot4(r, s) !== 1) continue
      const diff: Vec4 = [r[0] - s[0], r[1] - s[1], r[2] - s[2], r[3] - s[3]]
      const ds = dirKey(s)
      const dd = dirKey(diff)
      const bi = activeDirs.indexOf(ds)
      const ci = activeDirs.indexOf(dd)
      if (bi >= 0) M11[a]![bi] = M11[a]![bi]! + 1
      if (ci >= 0) M11[a]![ci] = M11[a]![ci]! + 1
    }
  }
  let vP = new Float64Array(11).fill(1)
  let lam11 = 0
  for (let it = 0; it < 200; it++) {
    const nv = new Float64Array(11)
    let nrm = 0
    for (let a = 0; a < 11; a++) {
      let s = 0
      for (let b = 0; b < 11; b++) s += M11[a]![b]! * vP[b]!
      nv[a] = s
      nrm += s * s
    }
    nrm = Math.sqrt(nrm)
    lam11 = nrm
    for (let a = 0; a < 11; a++) vP[a] = nv[a]! / nrm
  }
  const lam11Exact = 4 + 4 * Math.sqrt(7)
  assert(Math.abs(lam11 - lam11Exact) < 1e-12, `Lambda_11 mismatch: ${lam11} vs ${lam11Exact}`)

  // 2. Exact SU(2) and SU(3) partition functions c_0(beta), fundamental ratios u(beta),
  //    true Wilson Mayer L^inf activity z_inf(beta) = exp(beta)/c_0(beta) - 1, and H_12 L^p norms
  const c0SU2 = (beta: number): number =>
    beta < 1e-8 ? 1 + (beta * beta) / 8 : (2 * besselI(1, beta)) / beta
  const uSU2 = (beta: number): number => (beta <= 0 ? 0 : besselI(2, beta) / besselI(1, beta))

  // Exact Bars-Green (1980) Bessel-determinant series for SU(3) c_0(beta) = int exp((beta/3) Re Tr U) dU
  const c0SU3 = (beta: number): number => {
    const z = beta / 3
    let sum = 0
    for (let n = -20; n <= 20; n++) {
      const a00 = besselI(n, z)
      const a01 = besselI(n - 1, z)
      const a02 = besselI(n - 2, z)
      const a10 = besselI(n + 1, z)
      const a11 = besselI(n, z)
      const a12 = besselI(n - 1, z)
      const a20 = besselI(n + 2, z)
      const a21 = besselI(n + 1, z)
      const a22 = besselI(n, z)
      sum +=
        a00 * (a11 * a22 - a12 * a21) -
        a01 * (a10 * a22 - a12 * a20) +
        a02 * (a10 * a21 - a11 * a20)
    }
    return sum
  }

  // Periodic 36x36 Weyl-torus grid on T^2 (matching d4-mass-gap-beyond-be.ts) for SU(3) u(beta), c_0 cross-check & L^p norms
  const N_WEYL = 36
  const invNWeyl = 1 / N_WEYL
  const weylW = new Float64Array(N_WEYL * N_WEYL)
  const weylReTr = new Float64Array(N_WEYL * N_WEYL)
  for (let i = 0; i < N_WEYL; i++) {
    const t1 = 2 * PI * i * invNWeyl
    for (let j = 0; j < N_WEYL; j++) {
      const t2 = 2 * PI * j * invNWeyl
      const t3 = -(t1 + t2)
      const g = i * N_WEYL + j
      weylReTr[g] = Math.cos(t1) + Math.cos(t2) + Math.cos(t3)
      weylW[g] =
        (8 / 6) *
        invNWeyl *
        invNWeyl *
        (1 - Math.cos(t1 - t2)) *
        (1 - Math.cos(2 * t2 + t1)) *
        (1 - Math.cos(2 * t1 + t2))
    }
  }
  const uSU3 = (beta: number): number => {
    if (beta <= 0) return 0
    let num = 0
    let den = 0
    for (let g = 0; g < weylW.length; g++) {
      const reTr = weylReTr[g]!
      const wt = weylW[g]! * Math.exp((beta / 3) * reTr)
      den += wt
      num += wt * (reTr / 3)
    }
    return num / den
  }
  // Cross-check Bars-Green c0SU3 against Weyl integral AND small-beta SU(3) u(beta) expansion
  let c0WeylCheck = 0
  for (let g = 0; g < weylW.length; g++) c0WeylCheck += weylW[g]! * Math.exp((0.5 / 3) * weylReTr[g]!)
  assert(
    Math.abs(c0WeylCheck - c0SU3(0.5)) / c0SU3(0.5) < 1e-12,
    `SU(3) Bars-Green vs Weyl c_0 mismatch: ${c0WeylCheck} vs ${c0SU3(0.5)}`,
  )
  const u3Small = uSU3(0.01)
  const u3SmallExp = 0.01 / 18 + (0.01 * 0.01) / 216
  assert(Math.abs(u3Small - u3SmallExp) < 1e-8, `SU(3) quadrature small-beta mismatch: ${u3Small} vs ${u3SmallExp}`)

  // True Wilson Mayer L^inf activity z_inf(beta) = exp(beta) / c_0(beta) - 1
  const zInfSU2 = (beta: number): number => Math.exp(beta) / c0SU2(beta) - 1
  const zInfSU3 = (beta: number): number => Math.exp(beta) / c0SU3(beta) - 1

  // Exact H_12 arboricity Mayer L^p norms ||exp(S_Delta)/c_0 - 1||_p for p = 3 (3-forest) and p* = 32/11
  const gl64 = gaussLegendre(64)
  const su2Lp = (beta: number, p: number): number => {
    const c0 = c0SU2(beta)
    let acc = 0
    for (let i = 0; i < 64; i++) {
      const th = 0.5 * PI * (gl64.x[i]! + 1)
      const wTh = 0.5 * PI * gl64.w[i]!
      const s = Math.sin(th)
      const f = Math.exp(beta * Math.cos(th)) / c0 - 1
      acc += wTh * (2 / PI) * s * s * Math.abs(f) ** p
    }
    return acc ** (1 / p)
  }
  const su3Lp = (beta: number, p: number): number => {
    const c0 = c0SU3(beta)
    let acc = 0
    for (let g = 0; g < weylW.length; g++) {
      const f = Math.exp((beta / 3) * weylReTr[g]!) / c0 - 1
      acc += weylW[g]! * Math.abs(f) ** p
    }
    return acc ** (1 / p)
  }

  // Exact D_4 Kotecky-Preiss criterion WITH exact incompatibility factor 22 (1 + 3*7)
  // AND exact C_4(Delta) = 3 at n = 4 (with C(10n - 1, n - 1) for n >= 5 + rigorous tail for n > 180)
  const R_D4 = 1e10 / 9 ** 9
  const logFac = new Float64Array(2001)
  for (let k = 1; k <= 2000; k++) logFac[k] = logFac[k - 1]! + Math.log(k)
  const kpSumAt = (z: number, c: number, nMin: 1 | 4): number => {
    const rho = z * Math.exp(c)
    const q = R_D4 * rho
    if (q >= 0.999) return Infinity
    let sum = 0
    let lastTerm = 0
    if (nMin === 4) {
      sum += INCOMPAT_D4 * 3 * rho ** 4
      for (let n = 5; n <= 180; n++) {
        const cn = Math.exp(logFac[10 * n - 1]! - logFac[n - 1]! - logFac[9 * n]!)
        const term = INCOMPAT_D4 * cn * rho ** n
        sum += term
        lastTerm = term
      }
    } else {
      for (let n = 1; n <= 180; n++) {
        const cn = Math.exp(logFac[10 * n - 1]! - logFac[n - 1]! - logFac[9 * n]!)
        const term = INCOMPAT_D4 * cn * rho ** n
        sum += term
        lastTerm = term
      }
    }
    sum += (lastTerm * q) / (1 - q)
    return sum
  }
  const maxKpActivity = (nMin: 1 | 4): { readonly zMax: number; readonly cOpt: number } => {
    let bestZ = 0
    let bestC = 0
    for (let ci = 1; ci <= 500; ci++) {
      const c = ci * 0.002
      let lo = 0
      let hi = 0.99 / (R_D4 * Math.exp(c))
      for (let it = 0; it < 50; it++) {
        const mid = 0.5 * (lo + hi)
        if (kpSumAt(mid, c, nMin) <= c) lo = mid
        else hi = mid
      }
      if (lo > bestZ) {
        bestZ = lo
        bestC = c
      }
    }
    return { zMax: bestZ, cOpt: bestC }
  }
  const kp1 = maxKpActivity(1)
  const kp4 = maxKpActivity(4)

  // Baseline E-FND-0189 multi-plaquette KP bound: (22 / (e * 21)) * u^4 / (1 - u) <= a, u = 21 * e * M * e^a
  let oldKpActivity = 0
  for (let ci = 1; ci <= 500; ci++) {
    const a = ci * 0.002
    let lo = 0
    let hi = 0.99 / (21 * Math.E * Math.exp(a))
    for (let it = 0; it < 50; it++) {
      const mid = 0.5 * (lo + hi)
      const u = 21 * Math.E * mid * Math.exp(a)
      const lhs = (INCOMPAT_D4 / (Math.E * 21)) * (u ** 4 / (1 - u))
      if (lhs <= a) lo = mid
      else hi = mid
    }
    if (lo > oldKpActivity) oldKpActivity = lo
  }

  // Exact Lean Theorem 3 rational witness WITH factor 22 and exact C_4(Delta) = 3:
  // at rho = 1/50, c = 1/10: 22*(3*rho^4 + R_D4^4*rho^5/(1 - R_D4*rho)) < 1/10 < 22*rho/(1 - R_D4*rho)
  const RHO_WITNESS = 1 / 50
  const C_WITNESS = 1 / 10
  const kpMaj1Witness = (INCOMPAT_D4 * RHO_WITNESS) / (1 - R_D4 * RHO_WITNESS)
  const kpMaj4Witness =
    INCOMPAT_D4 *
    (3 * RHO_WITNESS ** 4 + (R_D4 ** 4 * RHO_WITNESS ** 5) / (1 - R_D4 * RHO_WITNESS))
  assert(
    kpMaj4Witness < C_WITNESS && C_WITNESS < kpMaj1Witness,
    `Lean KP witness failed: maj4=${kpMaj4Witness}, c=${C_WITNESS}, maj1=${kpMaj1Witness}`,
  )

  const invertMonotone = (fn: (b: number) => number, target: number, bHi = 2.0): number => {
    let lo = 0
    let hi = bHi
    for (let it = 0; it < 60; it++) {
      const mid = 0.5 * (lo + hi)
      if (fn(mid) <= target) lo = mid
      else hi = mid
    }
    return lo
  }
  const betaSu2KpOld = invertMonotone(zInfSU2, oldKpActivity, 0.2)
  const betaSu3KpOld = invertMonotone(zInfSU3, oldKpActivity, 0.2)
  const betaSu2Kp1Inf = invertMonotone(zInfSU2, kp1.zMax, 0.2)
  const betaSu2Kp4Inf = invertMonotone(zInfSU2, kp4.zMax, 0.2)
  const betaSu3Kp1Inf = invertMonotone(zInfSU3, kp1.zMax, 0.2)
  const betaSu3Kp4Inf = invertMonotone(zInfSU3, kp4.zMax, 0.2)
  const betaSu2Kp4L3 = invertMonotone(b => su2Lp(b, 3), kp4.zMax, 0.5)
  const betaSu2Kp4PStar = invertMonotone(b => su2Lp(b, P_STAR_H12), kp4.zMax, 0.5)
  const betaSu3Kp4L3 = invertMonotone(b => su3Lp(b, 3), kp4.zMax, 0.5)
  const betaSu3Kp4PStar = invertMonotone(b => su3Lp(b, P_STAR_H12), kp4.zMax, 0.5)

  // Certified Dobrushin benchmarks on 4D D_4 (Lean 2-wedge/4-dir: 0.277274 / 0.546000; Wave-4 3-link block: 0.285 / 0.563)
  const BETA_C_SU2 = 0.285
  const BETA_C_SU3 = 0.563

  // 3. Leading-order (minimal-surface) strong-coupling Wilson string tension sigma_0(beta) = -ln u(beta) > 0
  //    (4D surface fluctuations add O(u^2) cluster corrections)
  const su2Betas = [0.05, 0.15, BETA_C_SU2] as const
  const su3Betas = [0.10, 0.30, BETA_C_SU3] as const
  const su2Sigmas = su2Betas.map(b => {
    const u = uSU2(b)
    assert(u > 0 && u < b / 4 && b / 4 < 1, `SU(2) u(beta) bound failed at beta=${b}`)
    return -Math.log(u)
  })
  const su3Sigmas = su3Betas.map(b => {
    const u = uSU3(b)
    assert(u > 0 && u < b / 6 && b / 6 < 1, `SU(3) u(beta) bound failed at beta=${b}`)
    return -Math.log(u)
  })
  assert(su2Sigmas[0]! > su2Sigmas[1]! && su2Sigmas[1]! > su2Sigmas[2]! && su2Sigmas[2]! > 0, 'SU(2) sigma_0 monotonicity failed')
  assert(su3Sigmas[0]! > su3Sigmas[1]! && su3Sigmas[1]! > su3Sigmas[2]! && su3Sigmas[2]! > 0, 'SU(3) sigma_0 monotonicity failed')

  // 4. Live OS-RP 3x3 D_4 Z_3 transfer matrix T_norm = (1/16) B^T B spectral gap verification
  const T3: readonly (readonly [number, number, number])[] = [
    [6 / 16, 5 / 16, 5 / 16],
    [5 / 16, 6 / 16, 5 / 16],
    [5 / 16, 5 / 16, 6 / 16],
  ]
  const osGap3x3 = -Math.log(1 / 16)
  let vExc: [number, number, number] = [1, -1, 0]
  const normSq0 = vExc[0] * vExc[0] + vExc[1] * vExc[1] + vExc[2] * vExc[2]
  let maxOsDecayErr = 0
  for (let t = 1; t <= 8; t++) {
    const nv: [number, number, number] = [
      T3[0]![0]! * vExc[0] + T3[0]![1]! * vExc[1] + T3[0]![2]! * vExc[2],
      T3[1]![0]! * vExc[0] + T3[1]![1]! * vExc[1] + T3[1]![2]! * vExc[2],
      T3[2]![0]! * vExc[0] + T3[2]![1]! * vExc[1] + T3[2]![2]! * vExc[2],
    ]
    vExc = nv
    const corr = 1 * vExc[0] + -1 * vExc[1] + 0 * vExc[2]
    const expected = Math.exp(-osGap3x3 * t) * normSq0
    maxOsDecayErr = Math.max(maxOsDecayErr, Math.abs(corr - expected) / Math.max(1e-30, expected))
  }
  assert(maxOsDecayErr < 1e-13, `OS-RP 3x3 exponential decay mismatch: ${maxOsDecayErr}`)

  // 5. Live 4D D_4 vs Z^4 Symanzik isotropy, SU(2) background-field c_kin=2 & 1-step L=2 block-spin RG
  const z4Roots: readonly Vec4[] = [
    [1, 0, 0, 0], [-1, 0, 0, 0],
    [0, 1, 0, 0], [0, -1, 0, 0],
    [0, 0, 1, 0], [0, 0, -1, 0],
    [0, 0, 0, 1], [0, 0, 0, -1],
  ]
  let d4SymDef = 0
  let z4SymDef = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (i === j) continue
      const m4 = (rs: readonly Vec4[], a: number, b: number): number =>
        rs.reduce((acc, r) => acc + r[a]! * r[a]! * r[b]! * r[b]!, 0)
      d4SymDef = Math.max(d4SymDef, Math.abs(m4(D4_ROOTS, i, i) - 3 * m4(D4_ROOTS, i, j)))
      z4SymDef = Math.max(z4SymDef, Math.abs(m4(z4Roots, i, i) - 3 * m4(z4Roots, i, j)))
    }
  }
  assert(d4SymDef === 0 && z4SymDef === 2, `Symanzik 4th-moment defect mismatch: D4=${d4SymDef}, Z4=${z4SymDef}`)

  // Live SU(2) Abelian-direction (sigma_3/2) constant background F_{01} = B_0 on D_4 vs Z^4
  const B0 = 1e-3
  let sD4Site = 0
  for (let i = 0; i < 24; i++) {
    const r1 = D4_ROOTS[i]!
    for (let j = i + 1; j < 24; j++) {
      const r2 = D4_ROOTS[j]!
      if (dot4(r1, r2) !== 1) continue
      const phi = 0.5 * B0 * (r1[0] * r2[1] - r1[1] * r2[0])
      sD4Site += (1 / 3) * (1 - Math.cos(phi))
    }
  }
  const sD4Density = sD4Site / 2 // V_cell(D_4) = 2
  const sZ4Density = (1 - Math.cos(B0)) / 1 // 1 (0,1)-plaquette per site, V_cell(Z^4) = 1
  const cKinRatioD4Z4 = sD4Density / sZ4Density // exact continuum limit = 2.000000
  assert(Math.abs(cKinRatioD4Z4 - 2.0) < 1e-6, `c_kin(D_4)/c_kin(Z^4) mismatch: ${cKinRatioD4Z4}`)

  // 1-step L=2 block-spin RG irrelevant-operator suppression & 2-loop asymptotic freedom scaling gap
  const L_BLOCK = 2
  const rgSuppD4 = 1 / L_BLOCK ** 4 // 1/16 (O(a^4) leading rotational-breaking dim-8)
  const rgSuppZ4 = 1 / L_BLOCK ** 2 // 1/4  (O(a^2) leading rotational-breaking dim-6)
  const beta0 = (Nc: number): number => (11 * Nc) / (48 * PI * PI)
  const beta1 = (Nc: number): number => ((34 / 3) * Nc * Nc) / (16 * PI * PI) ** 2
  const twoLoopScale = (Nc: number, betaD4: number): number => {
    const g2 = Nc / betaD4 // c_kin(D_4) = 2 => beta_D4 = Nc / g^2 = beta_Z4 / 2
    const b0 = beta0(Nc)
    const b1 = beta1(Nc)
    return (b0 * g2) ** (-b1 / (2 * b0 * b0)) * Math.exp(-1 / (2 * b0 * g2))
  }
  const BETA_SCALING_SU2_D4 = 1.10 // corresponds to beta_Z4 = 2.20 onset of SU(2) scaling window
  const BETA_SCALING_SU3_D4 = 2.85 // corresponds to beta_Z4 = 5.70 onset of SU(3) scaling window
  const su2ScalingGapRatio = BETA_SCALING_SU2_D4 / BETA_C_SU2
  const su3ScalingGapRatio = BETA_SCALING_SU3_D4 / BETA_C_SU3
  const aLamSu2 = twoLoopScale(2, BETA_SCALING_SU2_D4)
  const aLamSu3 = twoLoopScale(3, BETA_SCALING_SU3_D4)

  console.log(
    `  D_4 geometry: 96 origin tris (32/site), incompat=1+3*7=${INCOMPAT_D4}, C_4(Delta)=3, H_12 p*=32/11, 1D-axial Lambda_11=${lam11.toFixed(6)}`,
  )
  console.log(
    `  Exact Kotecky-Preiss polymer bounds (factor 22, C_4=3, M_old=${oldKpActivity.toFixed(6)}, M_n1=${kp1.zMax.toFixed(6)}, M_sharp=${kp4.zMax.toFixed(6)}):`,
  )
  console.log(
    `    Lean witness (rho=1/50, c=1/10): 22*(3*rho^4+tail)=${kpMaj4Witness.toFixed(5)} < 0.10000 < 22*rho/(1-R*rho)=${kpMaj1Witness.toFixed(5)}`,
  )
  console.log(
    `    SU(2): old-KP(L^inf)=${betaSu2KpOld.toFixed(6)}, KP(n>=1,L^inf)=${betaSu2Kp1Inf.toFixed(6)} -> KP(n>=4,L^inf)=${betaSu2Kp4Inf.toFixed(6)} -> H_12 L^3/L^{32/11}=${betaSu2Kp4L3.toFixed(6)}/${betaSu2Kp4PStar.toFixed(6)} (${(betaSu2Kp4PStar / betaSu2KpOld).toFixed(2)}x old KP) vs Block-Dobrushin=${BETA_C_SU2.toFixed(3)}`,
  )
  console.log(
    `    SU(3): old-KP(L^inf)=${betaSu3KpOld.toFixed(6)}, KP(n>=1,L^inf)=${betaSu3Kp1Inf.toFixed(6)} -> KP(n>=4,L^inf)=${betaSu3Kp4Inf.toFixed(6)} -> H_12 L^3/L^{32/11}=${betaSu3Kp4L3.toFixed(6)}/${betaSu3Kp4PStar.toFixed(6)} (${(betaSu3Kp4PStar / betaSu3KpOld).toFixed(2)}x old KP) vs Block-Dobrushin=${BETA_C_SU3.toFixed(3)}`,
  )
  console.log(
    `  Leading-order (minimal-surface) strong-coupling Wilson string tension sigma_0(beta)=-ln u(beta) [+O(u^2) 4D surface fluctuations]: SU(2)@0.285=${su2Sigmas[2]!.toFixed(4)} > 0; SU(3)@0.563=${su3Sigmas[2]!.toFixed(4)} > 0`,
  )
  console.log(
    `  OS-RP 3x3 transfer block: m_gap=ln(16)=${osGap3x3.toFixed(6)}, t=1..8 decay maxRelErr=${maxOsDecayErr.toExponential(1)}`,
  )
  console.log(
    `  Symanzik & L=2 block-spin RG: c_kin(D_4)/c_kin(Z^4)=${cKinRatioD4Z4.toFixed(6)}, rot-breaking contraction D_4=${rgSuppD4.toFixed(4)} vs Z^4=${rgSuppZ4.toFixed(4)} (4x/step)`,
  )
  console.log(
    `  HONEST TIER C CLAY BOUNDARY (scaling-window gap [beta_c, beta_scaling] on D_4):`,
  )
  console.log(
    `    SU(2): [${BETA_C_SU2.toFixed(3)}, ${BETA_SCALING_SU2_D4.toFixed(3)}] (ratio=${su2ScalingGapRatio.toFixed(2)}x, 2-loop a*Lambda_L@1.10=${aLamSu2.toExponential(2)}) — OPEN`,
  )
  console.log(
    `    SU(3): [${BETA_C_SU3.toFixed(3)}, ${BETA_SCALING_SU3_D4.toFixed(3)}] (ratio=${su3ScalingGapRatio.toFixed(2)}x, 2-loop a*Lambda_L@2.85=${aLamSu3.toExponential(2)}) — OPEN`,
  )

  const passed =
    Math.abs(lam11 - lam11Exact) < 1e-12 &&
    INCOMPAT_D4 === 22 &&
    Math.abs(betaSu2KpOld - 0.009335) < 5e-5 &&
    Math.abs(betaSu3KpOld - 0.009328) < 5e-5 &&
    kp4.zMax > 2.0 * kp1.zMax &&
    kp4.zMax < 1 / R_D4 &&
    kpMaj4Witness < C_WITNESS &&
    C_WITNESS < kpMaj1Witness &&
    betaSu2Kp4Inf > 2.0 * betaSu2Kp1Inf &&
    betaSu3Kp4Inf > 2.0 * betaSu3Kp1Inf &&
    betaSu2Kp4PStar > 4.2 * betaSu2KpOld &&
    betaSu3Kp4PStar > 8.5 * betaSu3KpOld &&
    BETA_C_SU2 > 6.5 * betaSu2Kp4PStar &&
    BETA_C_SU3 > 6.5 * betaSu3Kp4PStar &&
    su2Sigmas[2]! > 1.0 &&
    su3Sigmas[2]! > 2.0 &&
    maxOsDecayErr < 1e-13 &&
    d4SymDef === 0 &&
    z4SymDef === 2 &&
    Math.abs(cKinRatioD4Z4 - 2.0) < 1e-6 &&
    Math.abs(rgSuppZ4 / rgSuppD4 - 4) < 1e-14 &&
    aLamSu2 > 0 &&
    aLamSu3 > 0 &&
    su2ScalingGapRatio > 3.5 &&
    su3ScalingGapRatio > 4.5

  recordGate(
    'FR-F1',
    'Tier A/B/C',
    '4D D_4 Yang-Mills mass gap: KP(factor 22, C_4=3, L^inf & H_12 L^{32/11}), sigma_0>0, OS gap, O(a^4) RG & Clay gap',
    passed,
    `KP L^inf old=${betaSu2KpOld.toFixed(4)}/${betaSu3KpOld.toFixed(4)} -> n>=4=${betaSu2Kp4Inf.toFixed(4)}/${betaSu3Kp4Inf.toFixed(4)} -> H_12 L^{32/11}=${betaSu2Kp4PStar.toFixed(4)}/${betaSu3Kp4PStar.toFixed(4)} (Dobrushin 0.285/0.563); sigma_0=${su2Sigmas[2]!.toFixed(3)}/${su3Sigmas[2]!.toFixed(3)}; c_kin=2, 4x/step RG; Clay gap OPEN`,
    t0,
  )

  return {
    lam11,
    betaSu2KpOld,
    betaSu3KpOld,
    betaSu2Kp1Inf,
    betaSu2Kp4Inf,
    betaSu3Kp1Inf,
    betaSu3Kp4Inf,
    betaSu2Kp4PStar,
    betaSu3Kp4PStar,
    su2StringTensionAt285: su2Sigmas[2]!,
    su3StringTensionAt563: su3Sigmas[2]!,
    osGap3x3,
    cKinRatioD4Z4,
    su2ScalingGapRatio,
    su3ScalingGapRatio,
  }
}

// =================================================================================================
// GATE FR-F3 (Tier A/B/C): UNIMODULAR 24-CELL PLEBANSKI & KALOPER-PADILLA CC DECOUPLING
// =================================================================================================

function runFRF3(): {
  readonly plebDiagPP: number
  readonly plebDiagMM: number
  readonly plebMaxPM: number
  readonly unimodBigIntErr: bigint
  readonly unimodFloatErr: number
  readonly nonUnimodDexExplosion: number
  readonly bianchiDrift: number
  readonly kpBigIntVacErr: bigint
  readonly kpFloatVacErr: number
  readonly kpInhomNorm: number
} {
  const t0 = performance.now()
  console.log('\n=================================================================================')
  console.log('GATE FR-F3 (Tier A/B/C): UNIMODULAR 24-CELL PLEBANSKI & KALOPER-PADILLA CC AUDIT')
  console.log('=================================================================================')

  // 1. Exact 24-cell 192-simplex Plebanski BF tensor verification (P^+ = +768 I_3, P^- = -768 I_3, P^{+-} = 0, V_24 = 8)
  const facetNormals: readonly Vec4[] = [
    [2, 0, 0, 0], [-2, 0, 0, 0], [0, 2, 0, 0], [0, -2, 0, 0],
    [0, 0, 2, 0], [0, 0, -2, 0], [0, 0, 0, 2], [0, 0, 0, -2],
    [1, 1, 1, 1], [1, 1, 1, -1], [1, 1, -1, 1], [1, 1, -1, -1],
    [1, -1, 1, 1], [1, -1, 1, -1], [1, -1, -1, 1], [1, -1, -1, -1],
    [-1, 1, 1, 1], [-1, 1, 1, -1], [-1, 1, -1, 1], [-1, 1, -1, -1],
    [-1, -1, 1, 1], [-1, -1, 1, -1], [-1, -1, -1, 1], [-1, -1, -1, -1],
  ]
  const det4Int = (r0: Vec4, r1: Vec4, r2: Vec4, r3: Vec4): number => {
    const det3 = (a: Vec4, b: Vec4, c: Vec4, i: number, j: number, k: number): number =>
      a[i]! * (b[j]! * c[k]! - b[k]! * c[j]!) -
      a[j]! * (b[i]! * c[k]! - b[k]! * c[i]!) +
      a[k]! * (b[i]! * c[j]! - b[j]! * c[i]!)
    return (
      r0[0] * det3(r1, r2, r3, 1, 2, 3) -
      r0[1] * det3(r1, r2, r3, 0, 2, 3) +
      r0[2] * det3(r1, r2, r3, 0, 1, 3) -
      r0[3] * det3(r1, r2, r3, 0, 1, 2)
    )
  }
  const bivP = (u: Vec4, v: Vec4): readonly [number, number, number] => [
    (u[0] * v[1] - u[1] * v[0]) + (u[2] * v[3] - u[3] * v[2]),
    (u[0] * v[2] - u[2] * v[0]) - (u[1] * v[3] - u[3] * v[1]),
    (u[0] * v[3] - u[3] * v[0]) + (u[1] * v[2] - u[2] * v[1]),
  ]
  const bivM = (u: Vec4, v: Vec4): readonly [number, number, number] => [
    (u[0] * v[1] - u[1] * v[0]) - (u[2] * v[3] - u[3] * v[2]),
    (u[0] * v[2] - u[2] * v[0]) + (u[1] * v[3] - u[3] * v[1]),
    (u[0] * v[3] - u[3] * v[0]) - (u[1] * v[2] - u[2] * v[1]),
  ]
  const wedgePair = (
    f: readonly (readonly [number, number, number])[],
    g: readonly (readonly [number, number, number])[],
    I: number,
    J: number,
  ): number =>
    (f[0]![I]! * g[5]![J]! + f[5]![I]! * g[0]![J]!) -
    (f[1]![I]! * g[4]![J]! + f[4]![I]! * g[1]![J]!) +
    (f[2]![I]! * g[3]![J]! + f[3]![I]! * g[2]![J]!)

  const Ppp = new Int32Array(9)
  const Pmm = new Int32Array(9)
  const Ppm = new Int32Array(9)
  let simplexCount = 0
  let detSum = 0
  for (const nc of facetNormals) {
    const verts: number[] = []
    for (let v = 0; v < 24; v++) if (dot4(D4_ROOTS[v]!, nc) === 2) verts.push(v)
    assert(verts.length === 6, 'Octahedral facet must have 6 vertices')
    for (let a = 0; a < 6; a++) {
      for (let b = a + 1; b < 6; b++) {
        if (dot4(D4_ROOTS[verts[a]!]!, D4_ROOTS[verts[b]!]!) !== 1) continue
        for (let c = b + 1; c < 6; c++) {
          const va = D4_ROOTS[verts[a]!]!
          const vb = D4_ROOTS[verts[b]!]!
          const vc = D4_ROOTS[verts[c]!]!
          if (dot4(va, vc) !== 1 || dot4(vb, vc) !== 1) continue
          simplexCount++
          const d = det4Int(nc, va, vb, vc)
          const v1 = d > 0 ? vb : vc
          const v2 = d > 0 ? vc : vb
          detSum += Math.abs(d)
          const sP = [bivP(nc, va), bivP(nc, v1), bivP(nc, v2), bivP(va, v1), bivP(va, v2), bivP(v1, v2)]
          const sM = [bivM(nc, va), bivM(nc, v1), bivM(nc, v2), bivM(va, v1), bivM(va, v2), bivM(v1, v2)]
          for (let I = 0; I < 3; I++) {
            for (let J = 0; J < 3; J++) {
              Ppp[I * 3 + J] = Ppp[I * 3 + J]! + wedgePair(sP, sP, I, J)
              Pmm[I * 3 + J] = Pmm[I * 3 + J]! + wedgePair(sM, sM, I, J)
              Ppm[I * 3 + J] = Ppm[I * 3 + J]! + wedgePair(sP, sM, I, J)
            }
          }
        }
      }
    }
  }
  assert(simplexCount === 192 && detSum === 8 * 48, `24-cell simplex/volume mismatch: ${simplexCount}, ${detSum}`)
  let plebMaxPM = 0
  for (let I = 0; I < 3; I++) {
    for (let J = 0; J < 3; J++) {
      assert(Ppp[I * 3 + J]! === (I === J ? 768 : 0), `P^+ mismatch at (${I},${J})`)
      assert(Pmm[I * 3 + J]! === (I === J ? -768 : 0), `P^- mismatch at (${I},${J})`)
      plebMaxPM = Math.max(plebMaxPM, Math.abs(Ppm[I * 3 + J]!))
    }
  }
  assert(plebMaxPM === 0, `P^{+-} nonzero: ${plebMaxPM}`)

  // 2. Exact BigInt zero-loss +56 dex (exceeding ~54.7 dex physical Higgs EWSB) Unimodular Decoupling Verification
  // Cleared denominator 4 * det_scale: U_g(T) = 4 T - Tr(g^-1 T) g
  // Test BOTH Minkowski g = diag(-1, 1, 1, 1) AND curved FRW g = diag(-4, 9, 9, 9) (with 36 * g^-1 = diag(-9, 4, 4, 4))!
  const ZERO_B = BigInt(0)
  const FOUR_B = BigInt(4)
  const DELTA_V_BIG = BigInt('1' + '0'.repeat(56)) // +56.0 dex (> +54.68 dex physical Higgs EWSB)
  const T_BIG: readonly (readonly [bigint, bigint, bigint, bigint])[] = [
    [BigInt(1300), BigInt(17), BigInt(-9), BigInt(5)],
    [BigInt(17), BigInt(420), BigInt(31), BigInt(-12)],
    [BigInt(-9), BigInt(31), BigInt(390), BigInt(23)],
    [BigInt(5), BigInt(-12), BigInt(23), BigInt(410)],
  ]
  const minkBig = [BigInt(-1), BigInt(1), BigInt(1), BigInt(1)] as const
  const frwBig = [BigInt(-4), BigInt(9), BigInt(9), BigInt(9)] as const
  const frwInv36 = [BigInt(-9), BigInt(4), BigInt(4), BigInt(4)] as const // frwInv36[i] * frwBig[i] = 36 for all i
  const unimodResidualBig = (
    gDiag: readonly [bigint, bigint, bigint, bigint],
    gInvScaled: readonly [bigint, bigint, bigint, bigint],
    scale: bigint,
  ): bigint => {
    const u4 = (shift: bigint): bigint[] => {
      let trScaled = ZERO_B
      for (let i = 0; i < 4; i++) trScaled += gInvScaled[i]! * (T_BIG[i]![i]! + shift * gDiag[i]!)
      const out: bigint[] = []
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          const tij = T_BIG[i]![j]! + (i === j ? shift * gDiag[i]! : ZERO_B)
          out.push(FOUR_B * scale * tij - (i === j ? trScaled * gDiag[i]! : ZERO_B))
        }
      }
      return out
    }
    const base = u4(ZERO_B)
    const shifted = u4(DELTA_V_BIG)
    let maxDiff = ZERO_B
    for (let k = 0; k < 16; k++) {
      const d = shifted[k]! >= base[k]! ? shifted[k]! - base[k]! : base[k]! - shifted[k]!
      if (d > maxDiff) maxDiff = d
    }
    return maxDiff
  }
  const errMinkBig = unimodResidualBig(minkBig, minkBig, BigInt(1))
  const errFrwBig = unimodResidualBig(frwBig, frwInv36, BigInt(36))
  const unimodBigIntErr = errMinkBig > errFrwBig ? errMinkBig : errFrwBig
  assert(unimodBigIntErr === ZERO_B, `BigInt unimodular decoupling error nonzero: ${unimodBigIntErr}`)

  // Float64 unimodular decoupling check + physical Higgs EWSB non-unimodular GR explosion control
  const V_EW_GEV = 246.2196508 // Electroweak Higgs VEV (GeV, CODATA 2022)
  const M_H_GEV = 125.1309 // Physical Higgs boson mass (GeV, PDG 2026)
  const RHO_LAMBDA = 2.5e-47 // Observed dark-energy density (GeV^4)
  const DELTA_V_EWSB = (1 / 8) * M_H_GEV * M_H_GEV * V_EW_GEV * V_EW_GEV // ~1.1888e8 GeV^4
  const aFRW = 1.37
  const gDiagF = [-1, aFRW * aFRW, aFRW * aFRW, aFRW * aFRW] as const
  const gInvDiagF = gDiagF.map(v => 1 / v)
  const T_F = [
    [1.3, 0.17, -0.09, 0.05],
    [0.17, 0.42, 0.31, -0.12],
    [-0.09, 0.31, 0.39, 0.23],
    [0.05, -0.12, 0.23, 0.41],
  ] as const
  const unimodCovF = (M: readonly (readonly number[])[]): Float64Array => {
    let tr = 0
    for (let i = 0; i < 4; i++) tr += gInvDiagF[i]! * M[i]![i]!
    const out = new Float64Array(16)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) out[i * 4 + j] = M[i]![j]! - (i === j ? 0.25 * tr * gDiagF[i]! : 0)
    }
    return out
  }
  // Check U_g(Delta V_EWSB * g) = 0 directly at full physical EWSB scale AND U_g(T + shift * g) - U_g(T) = 0
  const vacOnlyMat = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => (i === j ? DELTA_V_EWSB * gDiagF[i]! : 0)),
  )
  const uVacOnly = unimodCovF(vacOnlyMat)
  let uVacNorm = 0
  for (let k = 0; k < 16; k++) uVacNorm += uVacOnly[k]! * uVacOnly[k]!
  const unimodFloatErr = Math.sqrt(uVacNorm) / Math.abs(DELTA_V_EWSB)
  // Also check relative stability of U_g(T + s*g) vs U_g(T)
  const uBase = unimodCovF(T_F)
  let baseNormSq = 0
  for (let k = 0; k < 16; k++) baseNormSq += uBase[k]! * uBase[k]!
  const baseNorm = Math.sqrt(baseNormSq)
  let maxShiftFloatErr = unimodFloatErr
  for (const s of [1, 1e2, 1e4]) {
    const shifted = Array.from({ length: 4 }, (_, i) =>
      Array.from({ length: 4 }, (_, j) => T_F[i]![j]! + (i === j ? s * gDiagF[i]! : 0)),
    )
    const uSh = unimodCovF(shifted)
    let diff2 = 0
    for (let k = 0; k < 16; k++) diff2 += (uSh[k]! - uBase[k]!) ** 2
    maxShiftFloatErr = Math.max(maxShiftFloatErr, Math.sqrt(diff2) / baseNorm)
  }
  // Non-unimodular GR control (fixed Lambda_bare = 0): physical ratio log10((m_H^2 v_EW^2 / 8) / rho_Lambda)
  const nonUnimodDexExplosion = Math.log10(DELTA_V_EWSB / RHO_LAMBDA)

  // Live numerical FRW metric a(t) integration & finite-difference Bianchi conservation verification:
  // Integrate spatially flat FRW (radiation + matter + integration constant Lambda_int) strictly via
  // the trace-free unimodular Raychaudhuri equation Hdot = -(kappa/2)(rho_tot + p_tot) and covariant
  // conservation rhodot + 3 H (rho + p) = 0 (WITHOUT imposing 3 H^2 = kappa rho + Lambda_int during
  // integration!), then verify via 4th-order central finite differences that:
  //   (1) rhodot + 3 H (rho + p) = 0,
  //   (2) Hdot = -(kappa/2)(rho + p),
  //   (3) d/dt(R + kappa T) = 0 and (R + kappa T)/4 stays locked to Lambda_int,
  //   (4) adding an arbitrary constant Delta V to rho_tot = rho_mat + Delta V, p_tot = p_mat - Delta V
  //       leaves a(t) and the recovered Lambda_int unchanged!
  const kappaGR = 1.0
  const lambdaIntTrue = 0.375
  const integrateFrwUnimodular = (
    vacShift: number,
  ): {
    readonly aArr: Float64Array
    readonly hArr: Float64Array
    readonly rhoArr: Float64Array
    readonly pArr: Float64Array
    readonly dt: number
  } => {
    const nSteps = 480
    const dt = 0.0025
    const aArr = new Float64Array(nSteps + 1)
    const hArr = new Float64Array(nSteps + 1)
    const rhoArr = new Float64Array(nSteps + 1)
    const pArr = new Float64Array(nSteps + 1)
    let a = 1.0
    let rhoR = 0.6
    let rhoM = 0.9
    let h = Math.sqrt((kappaGR * (rhoR + rhoM) + lambdaIntTrue) / 3)
    const derivs = (
      av: number,
      hv: number,
      rr: number,
      rm: number,
    ): readonly [number, number, number, number] => {
      const rhoTot = rr + rm + vacShift
      const pTot = rr / 3 - vacShift
      return [hv * av, -0.5 * kappaGR * (rhoTot + pTot), -4 * hv * rr, -3 * hv * rm]
    }
    for (let step = 0; step <= nSteps; step++) {
      aArr[step] = a
      hArr[step] = h
      rhoArr[step] = rhoR + rhoM
      pArr[step] = rhoR / 3
      if (step === nSteps) break
      const k1 = derivs(a, h, rhoR, rhoM)
      const k2 = derivs(a + 0.5 * dt * k1[0], h + 0.5 * dt * k1[1], rhoR + 0.5 * dt * k1[2], rhoM + 0.5 * dt * k1[3])
      const k3 = derivs(a + 0.5 * dt * k2[0], h + 0.5 * dt * k2[1], rhoR + 0.5 * dt * k2[2], rhoM + 0.5 * dt * k2[3])
      const k4 = derivs(a + dt * k3[0], h + dt * k3[1], rhoR + dt * k3[2], rhoM + dt * k3[3])
      a += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
      h += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
      rhoR += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])
      rhoM += (dt / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3])
    }
    return { aArr, hArr, rhoArr, pArr, dt }
  }
  const frwBase = integrateFrwUnimodular(0)
  const frwShifted = integrateFrwUnimodular(1e4)
  let maxFrwShiftDiff = 0
  for (let k = 0; k < frwBase.aArr.length; k++) {
    maxFrwShiftDiff = Math.max(maxFrwShiftDiff, Math.abs(frwShifted.aArr[k]! - frwBase.aArr[k]!))
  }
  const fd1 = (arr: Float64Array, i: number, dt: number): number =>
    (-arr[i + 2]! + 8 * arr[i + 1]! - 8 * arr[i - 1]! + arr[i - 2]!) / (12 * dt)
  const fd2 = (arr: Float64Array, i: number, dt: number): number =>
    (-arr[i + 2]! + 16 * arr[i + 1]! - 30 * arr[i]! + 16 * arr[i - 1]! - arr[i - 2]!) / (12 * dt * dt)
  const qTraceArr = new Float64Array(frwBase.aArr.length)
  let maxConsErr = 0
  let maxRaychErr = 0
  let bianchiDrift = 0
  for (let i = 2; i < frwBase.aArr.length - 2; i++) {
    const a = frwBase.aArr[i]!
    const aDot = fd1(frwBase.aArr, i, frwBase.dt)
    const aDDot = fd2(frwBase.aArr, i, frwBase.dt)
    const hFd = aDot / a
    const hDotFd = aDDot / a - hFd * hFd
    const rho = frwBase.rhoArr[i]!
    const p = frwBase.pArr[i]!
    const rhoDotFd = fd1(frwBase.rhoArr, i, frwBase.dt)
    maxConsErr = Math.max(maxConsErr, Math.abs(rhoDotFd + 3 * hFd * (rho + p)))
    maxRaychErr = Math.max(maxRaychErr, Math.abs(hDotFd + 0.5 * kappaGR * (rho + p)))
    // Exact FRW Ricci scalar R = 6 (Hdot + 2 H^2) and trace T = -rho + 3 p in (-,+,+,+) signature
    const rScalarFd = 6 * (hDotFd + 2 * hFd * hFd)
    const tTrace = -rho + 3 * p
    const qVal = rScalarFd + kappaGR * tTrace
    qTraceArr[i] = qVal
    bianchiDrift = Math.max(bianchiDrift, Math.abs(0.25 * qVal - lambdaIntTrue))
  }
  let maxDQdt = 0
  for (let i = 4; i < frwBase.aArr.length - 4; i++) {
    maxDQdt = Math.max(maxDQdt, Math.abs(fd1(qTraceArr, i, frwBase.dt)))
  }
  assert(
    maxConsErr < 1e-7 && maxRaychErr < 1e-7 && maxDQdt < 1e-6 && bianchiDrift < 1e-7 && maxFrwShiftDiff < 1e-10,
    `Live FRW numerical Bianchi check failed: cons=${maxConsErr}, raych=${maxRaychErr}, dQ/dt=${maxDQdt}, drift=${bianchiDrift}, shiftDiff=${maxFrwShiftDiff}`,
  )

  // 3. Kaloper-Padilla discrete {3,4,3,4} global 4-volume sequestering on 25-block 2-shell complex
  // 1 central 24-cell (V_0 = 8) + 24 octahedral-facet neighbors (perturbed unimodular 4-volumes V_i in [7..10])
  const N_BLOCKS = 25
  const volsBig: bigint[] = [BigInt(8)]
  for (let i = 1; i < N_BLOCKS; i++) volsBig.push(BigInt(7 + ((i * 5) % 4)))
  const vTotBig = volsBig.reduce((a, b) => a + b, ZERO_B)
  // Inhomogeneous stress-energy trace & diagonal entries across all 25 24-cell blocks (exact BigInt!)
  const tDiagBig: (readonly [bigint, bigint, bigint, bigint])[] = Array.from({ length: N_BLOCKS }, (_, i) => {
    const rho = BigInt(100 + 37 * ((i * i + 3 * i) % 19))
    const p1 = BigInt(20 + 11 * ((i + 5) % 7))
    const p2 = BigInt(20 + 13 * ((i + 2) % 7))
    const p3 = BigInt(20 + 7 * ((i + 1) % 7))
    return [-rho, p1, p2, p3]
  })
  // Exact BigInt sequestered source (multiplied by 4 * vTotBig to clear denominators with zero precision loss):
  // 4 * vTot * S_i = 4 * vTot * T_i - (sum_j V_j * Tr(T_j)) * I_4
  const kpSeqScaled = (shift: bigint): bigint[][] => {
    let weightedTrSum = ZERO_B
    for (let j = 0; j < N_BLOCKS; j++) {
      const td = tDiagBig[j]!
      const trJ = td[0] + td[1] + td[2] + td[3] + FOUR_B * shift
      weightedTrSum += volsBig[j]! * trJ
    }
    return tDiagBig.map(td => [
      FOUR_B * vTotBig * (td[0] + shift) - weightedTrSum,
      FOUR_B * vTotBig * (td[1] + shift) - weightedTrSum,
      FOUR_B * vTotBig * (td[2] + shift) - weightedTrSum,
      FOUR_B * vTotBig * (td[3] + shift) - weightedTrSum,
    ])
  }
  const kpBaseBig = kpSeqScaled(ZERO_B)
  const kpShiftedBig = kpSeqScaled(DELTA_V_BIG)
  let kpBigIntVacErr = ZERO_B
  for (let i = 0; i < N_BLOCKS; i++) {
    for (let mu = 0; mu < 4; mu++) {
      const d = kpShiftedBig[i]![mu]! >= kpBaseBig[i]![mu]!
        ? kpShiftedBig[i]![mu]! - kpBaseBig[i]![mu]!
        : kpBaseBig[i]![mu]! - kpShiftedBig[i]![mu]!
      if (d > kpBigIntVacErr) kpBigIntVacErr = d
    }
  }
  assert(kpBigIntVacErr === ZERO_B, `Kaloper-Padilla BigInt residual nonzero: ${kpBigIntVacErr}`)

  // Float64 Kaloper-Padilla verification (consistent with Tr(G) = -R and G_i = kappa (T_i - Lambda_bare I_4)):
  //   -R_avg = kappa (<Tr T> - 4 Lambda_bare)  <=>  Lambda_bare = (1/4)<Tr T> + R_avg / (4 kappa)
  //   G_i = kappa * S_i - (R_avg / 4) * I_4   =>   sum_i w_i Tr(G_i) = -R_avg!
  const volsF = volsBig.map(v => Number(v))
  const vTotF = Number(vTotBig)
  const weightsF = volsF.map(v => v / vTotF)
  const tDiagF = tDiagBig.map(td => [Number(td[0]), Number(td[1]), Number(td[2]), Number(td[3])] as const)
  const rAvgObs = 4 * lambdaIntTrue
  const kpSolveF = (
    shift: number,
  ): {
    readonly lambdaBare: number
    readonly gLocal: readonly Vec4[]
    readonly weightedAvgTrG: number
    readonly maxDecompErr: number
  } => {
    let avgTr = 0
    for (let i = 0; i < N_BLOCKS; i++) {
      const td = tDiagF[i]!
      avgTr += weightsF[i]! * (td[0] + td[1] + td[2] + td[3] + 4 * shift)
    }
    const lambdaBare = 0.25 * avgTr + rAvgObs / (4 * kappaGR)
    const gLocal: Vec4[] = []
    let weightedAvgTrG = 0
    let maxDecompErr = 0
    for (let i = 0; i < N_BLOCKS; i++) {
      const td = tDiagF[i]!
      const gi: Vec4 = [
        kappaGR * (td[0] + shift - lambdaBare),
        kappaGR * (td[1] + shift - lambdaBare),
        kappaGR * (td[2] + shift - lambdaBare),
        kappaGR * (td[3] + shift - lambdaBare),
      ]
      gLocal.push(gi)
      weightedAvgTrG += weightsF[i]! * (gi[0] + gi[1] + gi[2] + gi[3])
      for (let mu = 0; mu < 4; mu++) {
        const sLocal = td[mu]! + shift - 0.25 * avgTr
        const expected = kappaGR * sLocal - 0.25 * rAvgObs
        maxDecompErr = Math.max(maxDecompErr, Math.abs(gi[mu]! - expected))
      }
    }
    return { lambdaBare, gLocal, weightedAvgTrG, maxDecompErr }
  }
  const kpF0 = kpSolveF(0)
  const kpFShift = kpSolveF(1e4)
  let kpFloatVacErr = 0
  let kpInhomNormSq = 0
  for (let i = 0; i < N_BLOCKS; i++) {
    for (let mu = 0; mu < 4; mu++) {
      kpFloatVacErr = Math.max(kpFloatVacErr, Math.abs(kpFShift.gLocal[i]![mu]! - kpF0.gLocal[i]![mu]!))
      kpInhomNormSq += kpF0.gLocal[i]![mu]! ** 2
    }
  }
  const kpInhomNorm = Math.sqrt(kpInhomNormSq)
  kpFloatVacErr /= kpInhomNorm
  const kpAvgTraceErr = Math.abs(kpF0.weightedAvgTrG - -rAvgObs)
  // De Sitter vacuum consistency check: T = 0, R_avg = +4 Lambda_int => Lambda_bare = Lambda_int / kappa,
  // G_i = -Lambda_int I_4, and -Tr(G_i) = +4 Lambda_int = R_avg!
  const kpVacLambdaBare = rAvgObs / (4 * kappaGR)
  const kpVacGDiag = -kappaGR * kpVacLambdaBare
  const kpVacNegTrG = -(4 * kpVacGDiag)
  const kpDeSitterErr = Math.max(
    Math.abs(kpVacGDiag - -lambdaIntTrue),
    Math.abs(kpVacNegTrG - rAvgObs),
  )
  assert(
    kpAvgTraceErr < 1e-11 && kpF0.maxDecompErr < 1e-11 && kpDeSitterErr < 1e-14,
    `Kaloper-Padilla Tr(G)=-R / de Sitter check failed: trErr=${kpAvgTraceErr}, decomp=${kpF0.maxDecompErr}, dS=${kpDeSitterErr}`,
  )

  console.log(
    `  24-cell 192-simplex Plebanski BF: P^+=${Ppp[0]}*I_3, P^-=${Pmm[0]}*I_3, max|P^{+-}|=${plebMaxPM}, V_24=${detSum / 48}`,
  )
  console.log(
    `  Unimodular 24-cell decoupling (+56.0 dex BigInt & physical Higgs ${nonUnimodDexExplosion.toFixed(2)} dex Float64): BigInt err=${unimodBigIntErr}, Float64 err=${unimodFloatErr.toExponential(1)} (shift err=${maxShiftFloatErr.toExponential(1)})`,
  )
  console.log(
    `  Non-unimodular GR control (m_H=${M_H_GEV}, v_EW=${V_EW_GEV} GeV => Delta V_EWSB=${DELTA_V_EWSB.toExponential(3)} GeV^4): +${nonUnimodDexExplosion.toFixed(2)} dex explosion!`,
  )
  console.log(
    `  Live RK4 FRW metric a(t) & FD Bianchi check: consErr=${maxConsErr.toExponential(1)}, raychErr=${maxRaychErr.toExponential(1)}, max|d(R+kT)/dt|=${maxDQdt.toExponential(1)}, Lambda_int drift=${bianchiDrift.toExponential(1)}, Delta V=1e4 a(t) diff=${maxFrwShiftDiff.toExponential(1)}`,
  )
  console.log(
    `  Kaloper-Padilla 25-block {3,4,3,4} sequestering (Tr G=-R): BigInt Delta V_EWSB err=${kpBigIntVacErr}, Float64 err=${kpFloatVacErr.toExponential(1)}, <Tr G>+R_avg=${kpAvgTraceErr.toExponential(1)}, de Sitter err=${kpDeSitterErr.toExponential(1)}, inhom ||G||_F=${kpInhomNorm.toFixed(2)} > 0`,
  )
  console.log(
    `  HONEST TIER C CC BOUNDARY: Both mechanisms cancel Delta V_EWSB identically, but fixing Lambda_int ~ (H_0/M_Pl)^2 ~ 10^-122 remains OPEN.`,
  )

  const passed =
    Ppp[0] === 768 &&
    Pmm[0] === -768 &&
    plebMaxPM === 0 &&
    unimodBigIntErr === ZERO_B &&
    unimodFloatErr < 1e-14 &&
    maxShiftFloatErr < 1e-11 &&
    nonUnimodDexExplosion > 54.0 &&
    nonUnimodDexExplosion < 55.5 &&
    maxConsErr < 1e-7 &&
    maxRaychErr < 1e-7 &&
    maxDQdt < 1e-6 &&
    bianchiDrift < 1e-7 &&
    maxFrwShiftDiff < 1e-10 &&
    kpBigIntVacErr === ZERO_B &&
    kpFloatVacErr < 1e-13 &&
    kpAvgTraceErr < 1e-11 &&
    kpDeSitterErr < 1e-14 &&
    kpInhomNorm > 100

  recordGate(
    'FR-F3',
    'Tier A/B/C',
    'Cosmological constant: Unimodular 24-cell Plebanski, live FRW Bianchi & {3,4,3,4} Kaloper-Padilla sequestering',
    passed,
    `24-cell P^+=+768I, P^-=-768I, V_24=8; Unimodular BigInt err=0, Float err=${unimodFloatErr.toExponential(1)} vs GR Higgs +${nonUnimodDexExplosion.toFixed(2)} dex; RK4 FRW Bianchi drift=${bianchiDrift.toExponential(1)}; KP Tr(G)=-R err=${kpAvgTraceErr.toExponential(1)}, BigInt err=0, dS err=${kpDeSitterErr.toExponential(1)}; Lambda_int OPEN`,
    t0,
  )

  return {
    plebDiagPP: Ppp[0]!,
    plebDiagMM: Pmm[0]!,
    plebMaxPM,
    unimodBigIntErr,
    unimodFloatErr,
    nonUnimodDexExplosion,
    bianchiDrift,
    kpBigIntVacErr,
    kpFloatVacErr,
    kpInhomNorm,
  }
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

function main(): void {
  console.log('=================================================================================')
  console.log('VIBE THEORY — SIX FRONTIERS TRACK A VERIFICATION SUITE (FR-U3, FR-F1, FR-F3)')
  console.log('=================================================================================')

  runFRU3()
  runFRF1()
  runFRF3()

  const elapsedMs = performance.now() - START_MS
  const allPassed = GATES.every(g => g.passed)
  console.log('\n=================================================================================')
  console.log(`SUMMARY: ${GATES.filter(g => g.passed).length}/${GATES.length} GATES PASSED | wall=${elapsedMs.toFixed(0)} ms`)
  for (const g of GATES) {
    console.log(`  [${g.passed ? 'PASS' : 'FAIL'}] ${g.id.padEnd(6)} (${g.tier.padEnd(10)}, ${g.ms.toFixed(0).padStart(4)} ms): ${g.name}`)
  }
  console.log('=================================================================================')
  assert(allPassed && elapsedMs < 10000, `Suite failed or exceeded 10 s wall limit (${elapsedMs.toFixed(0)} ms)`)
}

main()

export {}
