// Independent pure-TypeScript mirror for:
//   1. Weak-Coupling Polyakov-Loop Quartic Sign (b < 0 Hawking-Page Three-Saddle Transition)
//      on 24-Port D_4 Mode Shells (Dual-Method: Analytic Gaussian Elimination vs Direct Numerical u_2)
//   2. 4D PL = DIFF Smooth/PL Rigidity & Yamabe-Sign Boundary, Continuum Sakharov vs Curved D_4
//      Overlap Induced-Gravity Regulator Sign Map, and Spinless Modular Bootstrap Ceiling (Lambda_V)
//   3. Live Gapped vs Gapless Qutrit Modular Hamiltonian Locality Scaling (exact Lanczos + RDM
//      eigendecomposition + Mobius inclusion-exclusion & SU(3) Gell-Mann basis cross-check)
//
// Zero external dependencies, zero Math.random, 100% deterministic.

// =================================================================================================
// PAYLOAD TYPES (MATCHING RUST JSON SCHEMA)
// =================================================================================================

export interface PolyakovTempPointJson {
  x: number
  a: number
  b: number
  r_global_min_hawking_page: number
  v_global_min_hawking_page: number
  r_global_min_repulsive_control: number
  v_global_min_repulsive_control: number
}

export interface PolyakovPillarJson {
  d4_first_six_shell_multiplicities: number[]
  x_hagedorn: number
  x_hawking_page_critical: number
  x_c_strictly_below_x_hagedorn: boolean
  alpha2_at_xc: number
  b0_attractive: number
  gamma_attractive: number
  c_stabilizer: number
  b_analytic_at_xc: number
  b_numerical_fd_at_xc: number
  b_dual_method_diff: number
  a_critical: number
  r_small_analytic: number
  r_small_numerical: number
  r_small_diff: number
  r_large_analytic: number
  r_large_numerical: number
  r_large_diff: number
  barrier_height_analytic: number
  barrier_height_numerical: number
  barrier_height_diff: number
  v_at_zero: number
  v_at_r_large_numerical: number
  v_max_grid_dual_method_diff: number
  v_second_deriv_at_zero: number
  v_second_deriv_at_r_small: number
  v_second_deriv_at_r_large: number
  repulsive_control_b: number
  repulsive_control_min_v_for_r_gt_0: number
  repulsive_control_zero_barrier: boolean
  temperature_scan: PolyakovTempPointJson[]
}

export interface SakharovPointJson {
  xi_higgs: number
  w_spin_sm_45: number
  w_spin_sm_48: number
  attractive_sm_45: boolean
  attractive_sm_48: boolean
}

export interface OverlapRegulatorRowJson {
  label: string
  w_scalar: number
  w_weyl: number
  w_vector: number
  n_eff_sm_45: number
  n_eff_sm_48: number
  attractive_sm_45: boolean
  attractive_sm_48: boolean
}

export interface RigiditySignBootstrapPillarJson {
  yamabe_s4_exact: number
  yamabe_s4_from_vol_curvature: number
  yamabe_s4_identity_err: number
  hyperbolic_h4_scalar_curvature: number
  lichnerowicz_s4_gap_quarter_r: number
  negative_yamabe_obstructs_psc: boolean
  sakharov_zero_crossing_sm_45: number
  sakharov_zero_crossing_sm_48: number
  sakharov_xi_scan: SakharovPointJson[]
  d4_overlap_regulator_sign_map: OverlapRegulatorRowJson[]
  arcsinh_1_log_formula: number
  arcsinh_1_gauss_legendre: number
  arcsinh_1_dual_method_diff: number
  lambda_v_exact: number
  lambda_v_from_quadrature: number
  lambda_v_dual_method_diff: number
  gap_excess_over_c_over_12: number
  gap_excess_percent: number
  exceeds_pure_gravity_threshold_by_gt_31_pct: boolean
}

export interface ModularScalingRowJson {
  label: string
  n_sites: number
  la_sites: number
  delta_aniso: number
  h_x: number
  spectral_gap_e1_minus_e0: number | null
  entanglement_entropy_sa: number
  rho_min_eig: number
  rho_max_eig: number
  frob_norm_sq_traceless_ka: number
  weight_1body_frac: number
  weight_2body_frac: number
  weight_1plus2_local_frac: number
  weight_ge3_nonlocal_frac: number
  body_fracs_by_k: Record<string, number>
  gell_mann_vs_mobius_err: number | null
}

export interface ModularLocalityPillarJson {
  gell_mann_vs_mobius_max_err: number
  l6_gap_scan: ModularScalingRowJson[]
  gapped_chain_size_scaling: ModularScalingRowJson[]
  gapless_critical_uls_scaling: ModularScalingRowJson[]
  haar_random_negative_control: ModularScalingRowJson[]
  gapped_l6_local_exceeds_90_pct: boolean
  haar_l6_nonlocal_exceeds_65_pct: boolean
  gapped_vs_haar_separation_l6: number
}

export interface D4HawkingPageModularPayload {
  module: string
  mode: string
  wall_ms: number
  pillar1_polyakov_hawking_page: PolyakovPillarJson
  pillar2_rigidity_sign_bootstrap: RigiditySignBootstrapPillarJson
  pillar3_qutrit_modular_locality: ModularLocalityPillarJson
  tier_c_gravity_boundary: {
    full_4d_nonlinear_quantum_gravity_proved: boolean
    dynamical_diff_m_from_bare_qca_proved: boolean
    exotic_4d_sphere_existence_resolved: boolean
    spinless_bootstrap_derives_c_over_12: boolean
    uv_regulator_sign_sensitivity_present: boolean
  }
}

// =================================================================================================
// 1. PILLAR 1: 24-PORT D_4 POLYAKOV-LOOP HAWKING-PAGE EFFECTIVE POTENTIAL
// =================================================================================================

export function d4ShellMultiplicityTs(k: number): number {
  let sumOdd = 0
  for (let d = 1; d <= k; d += 1) {
    if (k % d === 0 && d % 2 === 1) sumOdd += d
  }
  return 24 * sumOdd
}

export function d4SingleLetterZTs(x: number, kMax = 32): number {
  let z = 0
  let xp = x
  for (let k = 1; k <= kMax; k += 1) {
    z += d4ShellMultiplicityTs(k) * xp
    xp *= x
  }
  return z
}

export function findHagedornXTs(kMax = 32): number {
  let lo = 1e-6
  let hi = 0.5
  for (let it = 0; it < 100; it += 1) {
    const mid = 0.5 * (lo + hi)
    if (d4SingleLetterZTs(mid, kMax) < 1) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

function goldenExtremumTs(
  fn: (x: number) => number,
  lo0: number,
  hi0: number,
  maximize: boolean,
): { x: number; val: number } {
  let lo = lo0
  let hi = hi0
  const phi = 0.5 * (Math.sqrt(5) - 1)
  let x1 = hi - phi * (hi - lo)
  let x2 = lo + phi * (hi - lo)
  let f1 = fn(x1)
  let f2 = fn(x2)
  for (let it = 0; it < 95; it += 1) {
    const chooseLeft = maximize ? f1 > f2 : f1 < f2
    if (chooseLeft) {
      hi = x2
      x2 = x1
      f2 = f1
      x1 = hi - phi * (hi - lo)
      f1 = fn(x1)
    } else {
      lo = x1
      x1 = x2
      f1 = f2
      x2 = lo + phi * (hi - lo)
      f2 = fn(x2)
    }
  }
  const xm = 0.5 * (lo + hi)
  return { x: xm, val: fn(xm) }
}

export function evaluatePolyakovHawkingPageTs(opts?: {
  b0?: number
  gamma?: number
  c?: number
  kMax?: number
  skipGaussianU2Shift?: boolean
  corruptBarrierDenominator108?: boolean
}): {
  d4FirstSix: number[]
  xHagedorn: number
  xCritical: number
  alpha2AtXc: number
  aCritical: number
  bAnalytic: number
  bNumericalFd: number
  bDualDiff: number
  rSmallAnalytic: number
  rSmallNumerical: number
  rLargeAnalytic: number
  rLargeNumerical: number
  barrierAnalytic: number
  barrierNumerical: number
  barrierDiff: number
  v2Zero: number
  v2Small: number
  v2Large: number
} {
  const b0 = opts?.b0 ?? 0.25
  const gamma = opts?.gamma ?? 0.65
  const c = opts?.c ?? 1.0
  const kMax = opts?.kMax ?? 32

  const d4FirstSix = [1, 2, 3, 4, 5, 6].map(d4ShellMultiplicityTs)
  const xH = findHagedornXTs(kMax)

  const aOfX = (x: number): number => 1 - d4SingleLetterZTs(x, kMax)
  const alpha2OfX = (x: number): number => 0.5 * (1 - d4SingleLetterZTs(x * x, kMax))
  const bOfX = (x: number): number =>
    opts?.skipGaussianU2Shift ? b0 : b0 - (gamma * gamma) / alpha2OfX(x)

  const vTwoMode = (x: number, r: number, u2: number): number => {
    const r2 = r * r
    return aOfX(x) * r2 + b0 * r2 * r2 + alpha2OfX(x) * u2 * u2 + 2 * gamma * r2 * u2 + c * r2 ** 3
  }
  const vNumU2 = (x: number, r: number): number => {
    const bound = 20 * r * r + 2
    const res = goldenExtremumTs((u2) => vTwoMode(x, r, u2), -bound, bound, false)
    let u2 = res.x
    const h = 1e-6
    for (let k = 0; k < 4; k += 1) {
      const fm = vTwoMode(x, r, u2 - h)
      const f0 = vTwoMode(x, r, u2)
      const fp = vTwoMode(x, r, u2 + h)
      const d1 = (fp - fm) / (2 * h)
      const d2 = (fp - 2 * f0 + fm) / (h * h)
      if (d2 > 1e-12) u2 -= d1 / d2
    }
    return vTwoMode(x, r, u2)
  }

  let lo = 1e-6
  let hi = xH
  for (let it = 0; it < 100; it += 1) {
    const mid = 0.5 * (lo + hi)
    const bm = bOfX(mid)
    const resid = aOfX(mid) - (bm * bm) / (4 * c)
    if (resid > 0) lo = mid
    else hi = mid
  }
  const xC = 0.5 * (lo + hi)
  const alpha2 = alpha2OfX(xC)
  const aC = aOfX(xC)
  const bAn = bOfX(xC)

  const h1 = 1e-2
  const h2 = 2e-2
  const g1 = (vNumU2(xC, h1) / (h1 * h1) - aC) / (h1 * h1)
  const g2 = (vNumU2(xC, h2) / (h2 * h2) - aC) / (h2 * h2)
  const bNum = (4 * g1 - g2) / 3

  const rLargeAn = bAn < 0 ? Math.sqrt(-bAn / (2 * c)) : 0
  const rSmallAn = bAn < 0 ? Math.sqrt(-bAn / (6 * c)) : 0
  const barrierDen = opts?.corruptBarrierDenominator108 ? 108 : 54
  const barrierAn = bAn < 0 ? (-bAn) ** 3 / (barrierDen * c * c) : 0

  const smallNum =
    bAn < 0 ? goldenExtremumTs((r) => vNumU2(xC, r), 0.05, rLargeAn * 0.9, true) : { x: 0, val: 0 }
  const largeNum =
    bAn < 0
      ? goldenExtremumTs((r) => vNumU2(xC, r), rSmallAn * 1.1, rLargeAn * 1.5, false)
      : { x: 0, val: 0 }

  return {
    d4FirstSix,
    xHagedorn: xH,
    xCritical: xC,
    alpha2AtXc: alpha2,
    aCritical: aC,
    bAnalytic: bAn,
    bNumericalFd: bNum,
    bDualDiff: Math.abs(bAn - bNum),
    rSmallAnalytic: rSmallAn,
    rSmallNumerical: smallNum.x,
    rLargeAnalytic: rLargeAn,
    rLargeNumerical: largeNum.x,
    barrierAnalytic: barrierAn,
    barrierNumerical: smallNum.val,
    barrierDiff: Math.abs(barrierAn - smallNum.val),
    v2Zero: (bAn * bAn) / (2 * c),
    v2Small: -(2 * bAn * bAn) / (3 * c),
    v2Large: (2 * bAn * bAn) / c,
  }
}

// =================================================================================================
// 2. PILLAR 2: YAMABE, SAKHAROV / D_4 OVERLAP SIGN MAP, & MODULAR BOOTSTRAP LAMBDA_V
// =================================================================================================

function gaussLegendreTs(n: number): { xs: number[]; ws: number[] } {
  const xs = new Array<number>(n).fill(0)
  const ws = new Array<number>(n).fill(0)
  const m = Math.floor((n + 1) / 2)
  for (let i = 0; i < m; i += 1) {
    let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5))
    let pp = 0
    for (let it = 0; it < 60; it += 1) {
      let p1 = 1
      let p2 = 0
      for (let j = 1; j <= n; j += 1) {
        const p3 = p2
        p2 = p1
        p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
      }
      pp = (n * (z * p1 - p2)) / (z * z - 1)
      const z1 = z
      z = z1 - p1 / pp
      if (Math.abs(z - z1) < 1e-15) break
    }
    xs[i] = -z
    xs[n - 1 - i] = z
    const w = 2 / ((1 - z * z) * pp * pp)
    ws[i] = w
    ws[n - 1 - i] = w
  }
  return { xs, ws }
}

export function sakharovSpinSumTs(nS: number, nW: number, nV: number, xiH: number): number {
  return nS * (1 - 6 * xiH) + nW - 4 * nV
}

export function overlapInducedGravityCountTs(
  nS: number,
  nW: number,
  nV: number,
  wS: number,
  wW: number,
  wV: number,
): number {
  return nS * wS + nW * wW + nV * wV
}

export function evaluateRigiditySignBootstrapTs(opts?: {
  corruptVectorWeightToZero?: boolean
  corruptArcsinhMultiplier?: number
  overrideYamabeS4?: number
}): {
  yamabeS4Exact: number
  yamabeS4FromVol: number
  arcsinh1Log: number
  arcsinh1Quad: number
  lambdaVExact: number
  lambdaVQuad: number
  gapExcess: number
  wSm45Min: number
  wSm45Conf: number
  wSm48Min: number
  wSm48Conf: number
} {
  const yamabeS4Exact = opts?.overrideYamabeS4 ?? 8 * Math.sqrt(6) * Math.PI
  const yamabeS4FromVol = 12 * Math.sqrt((8 / 3) * Math.PI * Math.PI)
  const asinhLog = Math.log(1 + Math.SQRT2) * (opts?.corruptArcsinhMultiplier ?? 1)
  const { xs, ws } = gaussLegendreTs(32)
  let asinhQuad = 0
  for (let i = 0; i < 32; i += 1) {
    const t = 0.5 * (xs[i]! + 1)
    asinhQuad += (0.5 * ws[i]!) / Math.sqrt(1 + t * t)
  }
  const pi2 = Math.PI * Math.PI
  const lambdaVExact = (12 * pi2) / (pi2 + 4 * asinhLog * asinhLog)
  const lambdaVQuad = (12 * pi2) / (pi2 + 4 * asinhQuad * asinhQuad)
  const gapExcess = (12 - lambdaVExact) / lambdaVExact

  const wV = opts?.corruptVectorWeightToZero ? 0 : -4
  return {
    yamabeS4Exact,
    yamabeS4FromVol,
    arcsinh1Log: asinhLog,
    arcsinh1Quad: asinhQuad,
    lambdaVExact,
    lambdaVQuad,
    gapExcess,
    wSm45Min: overlapInducedGravityCountTs(4, 45, 12, 1, 1, wV),
    wSm45Conf: overlapInducedGravityCountTs(4, 45, 12, 0, 1, wV),
    wSm48Min: overlapInducedGravityCountTs(4, 48, 12, 1, 1, wV),
    wSm48Conf: overlapInducedGravityCountTs(4, 48, 12, 0, 1, wV),
  }
}

// =================================================================================================
// 3. PILLAR 3: PURE-TS SPIN-1 QUTRIT MODULAR HAMILTONIAN LOCALITY MIRROR (L = 4, 6)
// =================================================================================================

/** Classic cyclic Jacobi symmetric eigensolver for small dense matrices (n <= 81). */
function jacobiSymmetricEigenTs(
  n: number,
  matIn: Float64Array,
): { vals: Float64Array; vecs: Float64Array } {
  const a = new Float64Array(matIn)
  const v = new Float64Array(n * n)
  for (let i = 0; i < n; i += 1) v[i * n + i] = 1

  for (let sweep = 0; sweep < 80; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = a[p * n + q]!
        const absApq = Math.abs(apq)
        if (absApq > maxOff) maxOff = absApq
        if (absApq < 1e-15) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let r = 0; r < n; r += 1) {
          if (r !== p && r !== q) {
            const arp = a[r * n + p]!
            const arq = a[r * n + q]!
            const nrp = c * arp - s * arq
            const nrq = s * arp + c * arq
            a[r * n + p] = nrp
            a[p * n + r] = nrp
            a[r * n + q] = nrq
            a[q * n + r] = nrq
          }
          const vrp = v[r * n + p]!
          const vrq = v[r * n + q]!
          v[r * n + p] = c * vrp - s * vrq
          v[r * n + q] = s * vrp + c * vrq
        }
      }
    }
    if (maxOff < 1e-13) break
  }

  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i * n + i]! - a[j * n + j]!)
  const vals = new Float64Array(n)
  const vecs = new Float64Array(n * n)
  for (let colOut = 0; colOut < n; colOut += 1) {
    const colIn = order[colOut]!
    vals[colOut] = a[colIn * n + colIn]!
    for (let r = 0; r < n; r += 1) {
      vecs[r * n + colOut] = v[r * n + colIn]!
    }
  }
  return { vals, vecs }
}

function buildSpin1BondNzTs(jHeis: number, bBiquad: number): [number, number][][] {
  const sz = [1, 0, -1]
  const s2 = Math.SQRT2
  const sp = [
    [0, s2, 0],
    [0, 0, s2],
    [0, 0, 0],
  ]
  const sm = [
    [0, 0, 0],
    [s2, 0, 0],
    [0, s2, 0],
  ]
  const sdot: number[][] = Array.from({ length: 9 }, () => new Array<number>(9).fill(0))
  for (let a = 0; a < 3; a += 1) {
    for (let b = 0; b < 3; b += 1) {
      const row = a * 3 + b
      for (let c = 0; c < 3; c += 1) {
        for (let d = 0; d < 3; d += 1) {
          const col = c * 3 + d
          const zz = a === c && b === d ? sz[a]! * sz[b]! : 0
          const pm = 0.5 * (sp[a]![c]! * sm[b]![d]! + sm[a]![c]! * sp[b]![d]!)
          sdot[row]![col] = zz + pm
        }
      }
    }
  }
  const bondNz: [number, number][][] = Array.from({ length: 9 }, () => [])
  for (let col = 0; col < 9; col += 1) {
    for (let row = 0; row < 9; row += 1) {
      let s2Val = 0
      for (let k = 0; k < 9; k += 1) s2Val += sdot[row]![k]! * sdot[k]![col]!
      const val = jHeis * sdot[row]![col]! + bBiquad * s2Val
      if (Math.abs(val) > 1e-15) bondNz[col]!.push([row, val])
    }
  }
  return bondNz
}

function applySpin1HTs(
  l: number,
  bondNz: [number, number][][],
  deltaAniso: number,
  hX: number,
  x: Float64Array,
  y: Float64Array,
): void {
  const dim = x.length
  y.fill(0)
  const pow3 = new Int32Array(l)
  pow3[l - 1] = 1
  for (let s = l - 2; s >= 0; s -= 1) pow3[s] = pow3[s + 1]! * 3
  const invS2 = 1 / Math.SQRT2

  for (let idx = 0; idx < dim; idx += 1) {
    const xv = x[idx]!
    if (xv === 0) continue
    let diag = 0
    for (let s = 0; s < l; s += 1) {
      const p = pow3[s]!
      const trit = Math.floor(idx / p) % 3
      if (trit !== 1) diag += deltaAniso
      if (hX !== 0) {
        const c = hX * invS2 * xv
        if (trit === 0) y[idx + p]! += c
        else if (trit === 1) {
          y[idx - p]! += c
          y[idx + p]! += c
        } else y[idx - p]! += c
      }
    }
    y[idx]! += diag * xv
  }

  for (let i = 0; i < l; i += 1) {
    const j = (i + 1) % l
    const pi = pow3[i]!
    const pj = pow3[j]!
    for (let idx = 0; idx < dim; idx += 1) {
      const xv = x[idx]!
      if (xv === 0) continue
      const ti = Math.floor(idx / pi) % 3
      const tj = Math.floor(idx / pj) % 3
      const col = ti * 3 + tj
      const baseIdx = idx - ti * pi - tj * pj
      for (const [row, val] of bondNz[col]!) {
        const ri = Math.floor(row / 3)
        const rj = row % 3
        y[baseIdx + ri * pi + rj * pj]! += val * xv
      }
    }
  }
}

/** Deterministic SplitMix64-derived float generator (no Math.random). */
function makeDetVecTs(dim: number, seed: number): Float64Array {
  let s = BigInt(seed) & 0xffffffffffffffffn
  const out = new Float64Array(dim)
  let n2 = 0
  for (let i = 0; i < dim; i += 1) {
    s = (s + 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn
    let z = s
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn
    z = z ^ (z >> 31n)
    const u = Number(z & 0x1fffffffffffffn) / 9007199254740992
    const v = 2 * u - 1
    out[i] = v
    n2 += v * v
  }
  const inv = 1 / Math.sqrt(n2)
  for (let i = 0; i < dim; i += 1) out[i]! *= inv
  return out
}

export function mobiusBodyWeightsTs(
  la: number,
  kMat: Float64Array,
  opts?: { corruptMobiusSign?: boolean },
): number[] {
  const da = 3 ** la
  const nMasks = 1 << la
  const pow3 = new Int32Array(la)
  pow3[la - 1] = 1
  for (let s = la - 2; s >= 0; s -= 1) pow3[s] = pow3[s + 1]! * 3

  const pMask = new Float64Array(nMasks)
  for (let mask = 0; mask < nMasks; mask += 1) {
    const kept: number[] = []
    const traced: number[] = []
    for (let s = 0; s < la; s += 1) {
      if (((mask >> s) & 1) === 1) kept.push(s)
      else traced.push(s)
    }
    const dKept = 3 ** kept.length
    const dTr = 3 ** traced.length
    const keptOff = new Int32Array(dKept)
    for (let c = 0; c < dKept; c += 1) {
      let tmp = c
      let off = 0
      for (let idx = kept.length - 1; idx >= 0; idx -= 1) {
        off += (tmp % 3) * pow3[kept[idx]!]!
        tmp = Math.floor(tmp / 3)
      }
      keptOff[c] = off
    }
    const trOff = new Int32Array(dTr)
    for (let c = 0; c < dTr; c += 1) {
      let tmp = c
      let off = 0
      for (let idx = traced.length - 1; idx >= 0; idx -= 1) {
        off += (tmp % 3) * pow3[traced[idx]!]!
        tmp = Math.floor(tmp / 3)
      }
      trOff[c] = off
    }
    let frob2 = 0
    for (let rk = 0; rk < dKept; rk += 1) {
      const ro = keptOff[rk]!
      for (let ck = 0; ck < dKept; ck += 1) {
        const co = keptOff[ck]!
        let trVal = 0
        for (let t = 0; t < dTr; t += 1) {
          const to = trOff[t]!
          trVal += kMat[(ro + to) * da + (co + to)]!
        }
        frob2 += trVal * trVal
      }
    }
    pMask[mask] = frob2 / dTr
  }

  const byK = new Array<number>(la + 1).fill(0)
  for (let s = 0; s < nMasks; s += 1) {
    let ks = 0
    for (let b = 0; b < la; b += 1) if (((s >> b) & 1) === 1) ks += 1
    let ws = 0
    let t = s
    for (;;) {
      let kt = 0
      for (let b = 0; b < la; b += 1) if (((t >> b) & 1) === 1) kt += 1
      const diff = ks - kt
      const sign = opts?.corruptMobiusSign ? 1 : diff % 2 === 0 ? 1 : -1
      ws += sign * pMask[t]!
      if (t === 0) break
      t = (t - 1) & s
    }
    byK[ks]! += ws
  }
  return byK
}

export function evaluateSpin1ModularTs(opts: {
  l: number
  jHeis: number
  bBiquad: number
  deltaAniso: number
  hX: number
  useHaarRandomState?: boolean
  corruptMobiusSign?: boolean
  dropTracelessShift?: boolean
}): {
  e0: number | null
  gap: number | null
  entropy: number
  weight1Frac: number
  weight2Frac: number
  weight1Plus2Frac: number
  weightGe3Frac: number
  weight0Frac: number
} {
  const l = opts.l
  const la = l / 2
  const da = 3 ** la
  const db = 3 ** (l - la)
  const dim = da * db

  let psi: Float64Array
  let e0: number | null = null
  let gap: number | null = null

  if (opts.useHaarRandomState) {
    psi = makeDetVecTs(dim, 99123 + l)
  } else {
    const bondNz = buildSpin1BondNzTs(opts.jHeis, opts.bBiquad)
    const steps = Math.min(70, dim)
    const basis: Float64Array[] = [makeDetVecTs(dim, 77123 + l)]
    const alphas: number[] = []
    const betas: number[] = []
    const w = new Float64Array(dim)
    for (let k = 0; k < steps; k += 1) {
      applySpin1HTs(l, bondNz, opts.deltaAniso, opts.hX, basis[k]!, w)
      if (k > 0) {
        const bp = betas[k - 1]!
        const prev = basis[k - 1]!
        for (let i = 0; i < dim; i += 1) w[i]! -= bp * prev[i]!
      }
      let alpha = 0
      const bk = basis[k]!
      for (let i = 0; i < dim; i += 1) alpha += bk[i]! * w[i]!
      alphas.push(alpha)
      for (let i = 0; i < dim; i += 1) w[i]! -= alpha * bk[i]!
      for (let pass = 0; pass < 2; pass += 1) {
        for (const q of basis) {
          let dot = 0
          for (let i = 0; i < dim; i += 1) dot += q[i]! * w[i]!
          for (let i = 0; i < dim; i += 1) w[i]! -= dot * q[i]!
        }
      }
      let b2 = 0
      for (let i = 0; i < dim; i += 1) b2 += w[i]! * w[i]!
      const beta = Math.sqrt(b2)
      if (k + 1 === steps || beta < 1e-13) break
      betas.push(beta)
      const next = new Float64Array(dim)
      const invB = 1 / beta
      for (let i = 0; i < dim; i += 1) next[i] = w[i]! * invB
      basis.push(next)
    }
    const m = alphas.length
    const tMat = new Float64Array(m * m)
    for (let i = 0; i < m; i += 1) {
      tMat[i * m + i] = alphas[i]!
      if (i + 1 < m) {
        tMat[i * m + (i + 1)] = betas[i]!
        tMat[(i + 1) * m + i] = betas[i]!
      }
    }
    const eigT = jacobiSymmetricEigenTs(m, tMat)
    e0 = eigT.vals[0]!
    gap = eigT.vals[1]! - eigT.vals[0]!
    psi = new Float64Array(dim)
    for (let k = 0; k < m; k += 1) {
      const c = eigT.vecs[k * m]!
      const q = basis[k]!
      for (let i = 0; i < dim; i += 1) psi[i]! += c * q[i]!
    }
    let gn = 0
    for (let i = 0; i < dim; i += 1) gn += psi[i]! * psi[i]!
    const invGn = 1 / Math.sqrt(gn)
    for (let i = 0; i < dim; i += 1) psi[i]! *= invGn
  }

  // Half-chain RDM rho_A = M M^T
  const rho = new Float64Array(da * da)
  for (let i = 0; i < da; i += 1) {
    const oi = i * db
    for (let j = i; j < da; j += 1) {
      const oj = j * db
      let dot = 0
      for (let k = 0; k < db; k += 1) dot += psi[oi + k]! * psi[oj + k]!
      rho[i * da + j] = dot
      rho[j * da + i] = dot
    }
  }
  const { vals, vecs } = jacobiSymmetricEigenTs(da, rho)
  let entropy = 0
  const kEigs = new Float64Array(da)
  for (let i = 0; i < da; i += 1) {
    const p = vals[i]!
    if (p > 1e-15) entropy -= p * Math.log(p)
    kEigs[i] = -Math.log(Math.max(p, 1e-14))
  }
  if (!opts.dropTracelessShift) {
    let mean = 0
    for (let i = 0; i < da; i += 1) mean += kEigs[i]!
    mean /= da
    for (let i = 0; i < da; i += 1) kEigs[i]! -= mean
  }
  const kMat = new Float64Array(da * da)
  for (let r = 0; r < da; r += 1) {
    for (let c = r; c < da; c += 1) {
      let acc = 0
      for (let m = 0; m < da; m += 1) acc += vecs[r * da + m]! * kEigs[m]! * vecs[c * da + m]!
      kMat[r * da + c] = acc
      kMat[c * da + r] = acc
    }
  }

  const weights = mobiusBodyWeightsTs(la, kMat, { corruptMobiusSign: opts.corruptMobiusSign })
  const totalTraceless = weights.slice(1).reduce((a, b) => a + b, 0)
  const totalAll = weights[0]! + totalTraceless
  const w1 = la >= 1 ? weights[1]! / totalTraceless : 0
  const w2 = la >= 2 ? weights[2]! / totalTraceless : 0
  const wGe3 = la >= 3 ? weights.slice(3).reduce((a, b) => a + b, 0) / totalTraceless : 0
  return {
    e0,
    gap,
    entropy,
    weight1Frac: w1,
    weight2Frac: w2,
    weight1Plus2Frac: w1 + w2,
    weightGe3Frac: wGe3,
    weight0Frac: weights[0]! / Math.max(totalAll, 1e-30),
  }
}
