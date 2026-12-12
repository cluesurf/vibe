// Independent pure-TypeScript mirror for:
//   1. D_4 Triangular-Plaquette LGT Gauge Connection Holonomy/Cost Bridge (SU(2) & SU(3))
//      and Osterwalder-Schrader / Borchers Gram Matrix Positive-Semidefiniteness Adapter
//   2. Knabe (1988) Frustration-Free Spectral-Gap Bootstrap for Non-RP Spin-1 AKLT Chain
//      and Periodic D = 0 Spin-1 Haldane vs Spin-1/2 Gapless Heisenberg Chain Exact Diagonalization
//   3. Continuum S^3 Vector Partition Function z_V(x) = (6x^2 - 2x^3)/(1-x)^3, Discrete 24-Cell
//      D_4 Transverse 1-Form Hodge Laplacian Spectrum, and 1-Loop / 2-Loop Polyakov Sign Audit
//
// Zero external dependencies, zero Math.random, 100% deterministic.

// =================================================================================================
// PAYLOAD TYPES (MATCHING RUST JSON SCHEMA)
// =================================================================================================

export interface GaugeGroupAuditJson {
  group: string
  matrix_dim: number
  lattice_sites: number
  undirected_links: number
  triangles_checked: number
  max_unitarity_err: number
  max_det_err: number
  max_holonomy_covariance_err: number
  wilson_action_lgt_before: number
  wilson_action_lgt_after: number
  wilson_action_lgt_invariance_err: number
  wilson_action_ym_norm_before: number
  wilson_action_ym_norm_after: number
  max_lgt_vs_ym_bridge_err: number
  beta_lgt_test: number
  beta_bridge_err: number
}

export interface OsBorchersAuditJson {
  n_spacetime_points: number
  borchers_max_arity: number
  borchers_gram_dim: number
  time_reflection_involution_err: number
  os_gram_hermitian_err: number
  os_gram_min_eigenvalue: number
  os_gram_max_eigenvalue: number
  os_gram_positive_semidefinite: boolean
  borchers_gram_hermitian_err: number
  borchers_gram_min_eigenvalue: number
  borchers_gram_positive_semidefinite: boolean
  negative_control_min_eigenvalue: number
  negative_control_violates_os: boolean
}

export interface Pillar1LgtOsJson {
  su2_periodic_d4_l2: GaugeGroupAuditJson
  su3_periodic_d4_l2: GaugeGroupAuditJson
  su3_24cell_shell: GaugeGroupAuditJson
  os_borchers_adapter: OsBorchersAuditJson
}

export interface AkltKnabeRowJson {
  n_bonds: number
  n_sites: number
  sz0_dim: number
  sz1_dim: number
  zero_mode_count_sz0: number
  open_chain_gap_delta_n: number
  sz1_first_excited_gap: number
  full_hilbert_crosscheck_err: number | null
  knabe_threshold_inv_n: number
  knabe_lower_bound: number
  exceeds_threshold: boolean
  lanczos_residual_norm: number
}

export interface HaldaneChainRowJson {
  l_sites: number
  sz0_dim: number
  sz1_dim: number
  e0_singlet: number
  e0_per_site: number
  e1_triplet_sz1: number
  e1_sz0_second_lowest: number
  triplet_degeneracy_err: number
  haldane_gap: number
  weinstein_residual_e0: number
  weinstein_residual_e1: number
}

export interface SpinHalfControlRowJson {
  l_sites: number
  sz0_dim: number
  e0_singlet: number
  e1_triplet: number
  gap: number
  l_times_gap: number
}

export interface Pillar2KnabeHaldaneJson {
  aklt_projector_idempotency_err: number
  aklt_projector_hermiticity_err: number
  aklt_projector_rank: number
  knabe_open_chain_scan: AkltKnabeRowJson[]
  knabe_first_positive_n_bonds: number
  knabe_best_certified_thermo_lower_bound: number
  haldane_spin1_periodic_scan: HaldaneChainRowJson[]
  haldane_max_l: number
  haldane_gap_at_max_l: number
  haldane_gap_exceeds_0_40: boolean
  spin_half_gapless_control: SpinHalfControlRowJson[]
  spin_half_gap_monotone_decreasing: boolean
}

export interface SpectrumClusterJson {
  eigenvalue: number
  omega_sqrt_lambda: number
  multiplicity: number
}

export interface PolyakovTwoLoopBranchJson {
  label: string
  b_2loop_eff: number
  c_6: number
  transition_order: string
  a_critical_below_hagedorn: number
  r_jump_at_critical: number
  barrier_height: number
}

export interface Pillar3PolyakovAuditJson {
  s3_x_hagedorn_analytic: number
  s3_x_hagedorn_bisection: number
  s3_x_hagedorn_err: number
  s3_zv_at_xh_err: number
  s3_series_vs_closed_form_max_err: number
  d4_24cell_vertices: number
  d4_24cell_edges: number
  d4_24cell_triangles: number
  d4_d1_d0_exactness_err: number
  d4_longitudinal_mode_count: number
  d4_transverse_mode_count: number
  d4_betti1_zero_verified: boolean
  d4_transverse_spectrum: SpectrumClusterJson[]
  d4_x_hagedorn_bare: number
  d4_zv_at_xh_err: number
  d4_x_hagedorn_rescaled_to_s3_gap: number
  free_1loop_quartic_b: number
  free_1loop_u1_u2_potential_at_xh: number
  two_loop_sign_contrast: PolyakovTwoLoopBranchJson[]
}

export interface TierCBoundaryJson {
  lgt_full_haar_measure_pi_proved: boolean
  osreconstruction_schwartz_e0_prime_proved: boolean
  non_frustration_free_d0_haldane_gap_proved_analytically: boolean
  bare_4d_d4_ym_2loop_quartic_sign_proved_from_diagrams: boolean
  knabe_aklt_thermodynamic_gap_certified_unconditionally: boolean
  free_1loop_polyakov_quartic_marginally_zero: boolean
}

export interface UpstreamLgtOsHaldanePolyakovPayload {
  module: string
  mode: string
  wall_ms: number
  pillar1_lgt_os_adapters: Pillar1LgtOsJson
  pillar2_knabe_aklt_haldane: Pillar2KnabeHaldaneJson
  pillar3_bare_d4_polyakov_1loop: Pillar3PolyakovAuditJson
  tier_c_boundary: TierCBoundaryJson
}

// =================================================================================================
// COMPLEX MATRIX & SYMMETRIC EIGENSOLVER PRIMITIVES (ZERO EXTERNAL DEPS)
// =================================================================================================

interface Cpx {
  re: number
  im: number
}

function cAdd(a: Cpx, b: Cpx): Cpx {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cSub(a: Cpx, b: Cpx): Cpx {
  return { re: a.re - b.re, im: a.im - b.im }
}

function cMul(a: Cpx, b: Cpx): Cpx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cConj(a: Cpx): Cpx {
  return { re: a.re, im: -a.im }
}

function cAbs(a: Cpx): number {
  return Math.hypot(a.re, a.im)
}

function matMulCpx(n: number, a: Cpx[], b: Cpx[]): Cpx[] {
  const out: Cpx[] = new Array(n * n)
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      let re = 0
      let im = 0
      for (let k = 0; k < n; k += 1) {
        const x = a[i * n + k]!
        const y = b[k * n + j]!
        re += x.re * y.re - x.im * y.im
        im += x.re * y.im + x.im * y.re
      }
      out[i * n + j] = { re, im }
    }
  }
  return out
}

function matAdjCpx(n: number, a: Cpx[]): Cpx[] {
  const out: Cpx[] = new Array(n * n)
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      out[j * n + i] = cConj(a[i * n + j]!)
    }
  }
  return out
}

function matTraceReCpx(n: number, a: Cpx[]): number {
  let tr = 0
  for (let i = 0; i < n; i += 1) tr += a[i * n + i]!.re
  return tr
}

function matDiffNormCpx(a: Cpx[], b: Cpx[]): number {
  let s = 0
  for (let i = 0; i < a.length; i += 1) {
    const d = cSub(a[i]!, b[i]!)
    s += d.re * d.re + d.im * d.im
  }
  return Math.sqrt(s)
}

/** Deterministic Jacobi eigensolver for real symmetric matrices (returns ascending eigenvalues). */
export function symmetricEigenvaluesTs(n: number, matrixRowMajor: Float64Array | number[]): number[] {
  const a = new Float64Array(n * n)
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      a[i * n + j] = 0.5 * (matrixRowMajor[i * n + j]! + matrixRowMajor[j * n + i]!)
    }
  }
  const maxSweeps = 120
  for (let sweep = 0; sweep < maxSweeps; sweep += 1) {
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
          if (r === p || r === q) continue
          const arp = a[r * n + p]!
          const arq = a[r * n + q]!
          const nrp = c * arp - s * arq
          const nrq = s * arp + c * arq
          a[r * n + p] = nrp
          a[p * n + r] = nrp
          a[r * n + q] = nrq
          a[q * n + r] = nrq
        }
      }
    }
    if (maxOff < 1e-13) break
  }
  const eigs: number[] = []
  for (let i = 0; i < n; i += 1) eigs.push(a[i * n + i]!)
  eigs.sort((x, y) => x - y)
  return eigs
}

/** Hermitian complex eigenvalues via exact 2n x 2n real symmetric block embedding [[Re, -Im], [Im, Re]]. */
export function hermitianEigenvaluesTs(n: number, mat: Cpx[]): number[] {
  const m = 2 * n
  const realBlock = new Float64Array(m * m)
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const aij = mat[i * n + j]!
      const aji = cConj(mat[j * n + i]!)
      const re = 0.5 * (aij.re + aji.re)
      const im = 0.5 * (aij.im + aji.im)
      realBlock[i * m + j] = re
      realBlock[(i + n) * m + (j + n)] = re
      realBlock[i * m + (j + n)] = -im
      realBlock[(i + n) * m + j] = im
    }
  }
  const doubled = symmetricEigenvaluesTs(m, realBlock)
  const out: number[] = []
  for (let k = 0; k < n; k += 1) {
    out.push(0.5 * (doubled[2 * k]! + doubled[2 * k + 1]!))
  }
  return out
}

// =================================================================================================
// PILLAR 1: D_4 LGT GAUGE CONNECTION & OS BORCHERS ADAPTER MIRROR
// =================================================================================================

function deterministicSu2Ts(k: number, salt: number): Cpx[] {
  const t = (k + 1) * 0.7139173 + salt * 1.61803398875
  const phi = (k + 0.5) * 1.1923847 + salt * 0.41421356237
  const psi = (k + 0.25) * 0.5317291 + salt * 2.2360679775
  const r0 = Math.cos(t)
  const r1 = Math.sin(t) * Math.cos(phi)
  const r2 = Math.sin(t) * Math.sin(phi) * Math.cos(psi)
  const r3 = Math.sin(t) * Math.sin(phi) * Math.sin(psi)
  const norm = Math.sqrt(r0 * r0 + r1 * r1 + r2 * r2 + r3 * r3)
  const [q0, q1, q2, q3] = [r0 / norm, r1 / norm, r2 / norm, r3 / norm]
  return [
    { re: q0, im: q3 },
    { re: q2, im: q1 },
    { re: -q2, im: q1 },
    { re: q0, im: -q3 },
  ]
}

function deterministicSu3Ts(k: number, salt: number): Cpx[] {
  const u01 = deterministicSu2Ts(3 * k + 1, salt + 11)
  const u12 = deterministicSu2Ts(3 * k + 2, salt + 29)
  const u02 = deterministicSu2Ts(3 * k + 3, salt + 47)
  const eye = (): Cpx[] => [
    { re: 1, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 },
    { re: 0, im: 0 }, { re: 1, im: 0 }, { re: 0, im: 0 },
    { re: 0, im: 0 }, { re: 0, im: 0 }, { re: 1, im: 0 },
  ]
  const m01 = eye()
  m01[0] = u01[0]!; m01[1] = u01[1]!; m01[3] = u01[2]!; m01[4] = u01[3]!
  const m12 = eye()
  m12[4] = u12[0]!; m12[5] = u12[1]!; m12[7] = u12[2]!; m12[8] = u12[3]!
  const m02 = eye()
  m02[0] = u02[0]!; m02[2] = u02[1]!; m02[6] = u02[2]!; m02[8] = u02[3]!
  return matMulCpx(3, matMulCpx(3, m01, m12), m02)
}

export interface LgtBridgeAuditOptions {
  dropDstInverse?: boolean
  corruptNormFactorToOne?: boolean
}

export interface LgtBridgeAuditResult {
  maxHolonomyCovarianceErr: number
  wilsonLgtBefore: number
  wilsonLgtAfter: number
  wilsonLgtInvarianceErr: number
  wilsonYmBefore: number
  maxLgtVsYmBridgeErr: number
  betaBridgeErr: number
}

export function evaluateSu324CellBridgeTs(opts: LgtBridgeAuditOptions = {}): LgtBridgeAuditResult {
  const { verts, edges, tris } = build24CellComplexTs()
  const edgeMap = new Map<string, number>()
  edges.forEach(([u, v], idx) => edgeMap.set(`${u},${v}`, idx))

  const uLinks = edges.map((_, idx) => deterministicSu3Ts(idx, 19))
  const gSites = verts.map((_, idx) => deterministicSu3Ts(idx, 211))

  const uPrime = edges.map(([src, dst], idx) => {
    const rightFactor = opts.dropDstInverse ? gSites[dst]! : matAdjCpx(3, gSites[dst]!)
    return matMulCpx(3, matMulCpx(3, gSites[src]!, uLinks[idx]!), rightFactor)
  })

  const n = 3
  const bridgeN = opts.corruptNormFactorToOne ? 1 : n
  const betaLgt = 2.0
  let maxCovErr = 0
  let sLgtB = 0
  let sLgtA = 0
  let sYmB = 0
  let maxBridgeErr = 0

  for (const [i, j, k] of tris) {
    const e01 = edgeMap.get(`${i},${j}`)!
    const e12 = edgeMap.get(`${j},${k}`)!
    const e02 = edgeMap.get(`${i},${k}`)!
    const hol = matMulCpx(3, matMulCpx(3, uLinks[e01]!, uLinks[e12]!), matAdjCpx(3, uLinks[e02]!))
    const holP = matMulCpx(3, matMulCpx(3, uPrime[e01]!, uPrime[e12]!), matAdjCpx(3, uPrime[e02]!))
    const expectedHolP = matMulCpx(3, matMulCpx(3, gSites[i]!, hol), matAdjCpx(3, gSites[i]!))
    maxCovErr = Math.max(maxCovErr, matDiffNormCpx(holP, expectedHolP))

    const trB = matTraceReCpx(3, hol)
    const trA = matTraceReCpx(3, holP)
    const lgtB = n - trB
    const lgtA = n - trA
    const ymB = 1 - trB / n
    maxBridgeErr = Math.max(maxBridgeErr, Math.abs(lgtB - bridgeN * ymB))
    sLgtB += lgtB
    sLgtA += lgtA
    sYmB += ymB
  }

  return {
    maxHolonomyCovarianceErr: maxCovErr,
    wilsonLgtBefore: sLgtB,
    wilsonLgtAfter: sLgtA,
    wilsonLgtInvarianceErr: Math.abs(sLgtA - sLgtB),
    wilsonYmBefore: sYmB,
    maxLgtVsYmBridgeErr: maxBridgeErr,
    betaBridgeErr: Math.abs(betaLgt * sLgtB - betaLgt * bridgeN * sYmB),
  }
}

export interface OsAdapterOptions {
  flipGhostModeSign?: boolean
}

export interface OsAdapterResult {
  hermitianErr: number
  minEigenvalue: number
  maxEigenvalue: number
  positiveSemidefinite: boolean
}

export function evaluateOsGramAdapterTs(opts: OsAdapterOptions = {}): OsAdapterResult {
  const pts: [number, number, number, number][] = [
    [0.25, 0.0, 0.0, 0.0],
    [0.50, 0.4, -0.2, 0.1],
    [0.75, -0.3, 0.5, -0.2],
    [1.10, 0.2, 0.2, 0.6],
    [1.40, -0.5, -0.4, 0.3],
    [1.80, 0.6, 0.1, -0.5],
    [2.20, -0.1, 0.7, 0.4],
    [2.75, 0.3, -0.6, -0.3],
  ]
  const modes: [number, number, [number, number, number]][] = [
    [0.45, 0.55, [0.3, -0.2, 0.1]],
    [0.30, 0.90, [-0.5, 0.4, 0.2]],
    [0.20, 1.35, [0.2, 0.6, -0.4]],
    [0.15, 1.85, [-0.3, -0.5, 0.7]],
    [0.10, 2.40, [0.8, -0.1, -0.3]],
  ]
  const signs = opts.flipGhostModeSign ? [1, -1, 1, -1, 1] : [1, 1, 1, 1, 1]
  const n = pts.length
  const gram: Cpx[] = new Array(n * n)
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      let acc: Cpx = { re: 0, im: 0 }
      const x = pts[i]!
      const y = pts[j]!
      for (let m = 0; m < modes.length; m += 1) {
        const [w, e, p] = modes[m]!
        const decay = Math.exp(-e * (x[0] + y[0]))
        const phase = p[0] * (x[1] - y[1]) + p[1] * (x[2] - y[2]) + p[2] * (x[3] - y[3])
        acc = cAdd(acc, {
          re: signs[m]! * w * decay * Math.cos(phase),
          im: signs[m]! * w * decay * Math.sin(phase),
        })
      }
      gram[i * n + j] = acc
    }
  }
  let hermErr = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      hermErr = Math.max(hermErr, cAbs(cSub(gram[j * n + i]!, cConj(gram[i * n + j]!))))
    }
  }
  const eigs = hermitianEigenvaluesTs(n, gram)
  return {
    hermitianErr: hermErr,
    minEigenvalue: eigs[0]!,
    maxEigenvalue: eigs[eigs.length - 1]!,
    positiveSemidefinite: eigs[0]! >= -1e-13,
  }
}

// =================================================================================================
// PILLAR 2: KNABE AKLT & HALDANE / SPIN-1/2 EXACT DIAGONALIZATION MIRROR
// =================================================================================================

export interface AkltProjectorOptions {
  dropBiquadraticTerm?: boolean
}

export function buildAkltProjectorTs(opts: AkltProjectorOptions = {}): {
  matrix: number[]
  idempotencyErr: number
  rank: number
} {
  const sdot = new Array<number>(81).fill(0)
  const mVal = [-1, 0, 1]
  for (let a = 0; a < 3; a += 1) {
    for (let b = 0; b < 3; b += 1) {
      const col = a * 3 + b
      sdot[col * 9 + col]! += mVal[a]! * mVal[b]!
      if (a + 1 < 3 && b > 0) {
        sdot[((a + 1) * 3 + (b - 1)) * 9 + col]! += 1
      }
      if (a > 0 && b + 1 < 3) {
        sdot[((a - 1) * 3 + (b + 1)) * 9 + col]! += 1
      }
    }
  }
  const sdot2 = new Array<number>(81).fill(0)
  for (let i = 0; i < 9; i += 1) {
    for (let k = 0; k < 9; k += 1) {
      const v = sdot[i * 9 + k]!
      if (v === 0) continue
      for (let j = 0; j < 9; j += 1) {
        sdot2[i * 9 + j]! += v * sdot[k * 9 + j]!
      }
    }
  }
  const biquadWeight = opts.dropBiquadraticTerm ? 0 : 1 / 6
  const p = new Array<number>(81).fill(0)
  let trace = 0
  for (let i = 0; i < 9; i += 1) {
    for (let j = 0; j < 9; j += 1) {
      const id = i === j ? 1 : 0
      p[i * 9 + j] = id / 3 + 0.5 * sdot[i * 9 + j]! + biquadWeight * sdot2[i * 9 + j]!
    }
    trace += p[i * 9 + i]!
  }
  let idemErr = 0
  for (let i = 0; i < 9; i += 1) {
    for (let j = 0; j < 9; j += 1) {
      let s = 0
      for (let k = 0; k < 9; k += 1) s += p[i * 9 + k]! * p[k * 9 + j]!
      idemErr = Math.max(idemErr, Math.abs(s - p[i * 9 + j]!))
    }
  }
  return { matrix: p, idempotencyErr: idemErr, rank: Math.round(trace) }
}

function buildSpin1SectorTs(l: number, targetSz: number): {
  pow3: number[]
  states: number[]
  map: Int32Array
} {
  const pow3 = [1]
  for (let i = 0; i < l; i += 1) pow3.push(pow3[i]! * 3)
  const total = pow3[l]!
  const map = new Int32Array(total).fill(-1)
  const states: number[] = []
  const targetSum = targetSz + l
  for (let st = 0; st < total; st += 1) {
    let tmp = st
    let sum = 0
    for (let s = 0; s < l; s += 1) {
      sum += tmp % 3
      tmp = Math.floor(tmp / 3)
    }
    if (sum === targetSum) {
      map[st] = states.length
      states.push(st)
    }
  }
  return { pow3, states, map }
}

export function evaluateAkltOpenChainTs(
  nBonds: number,
  opts: AkltProjectorOptions = {},
): {
  nBonds: number
  nSites: number
  zeroCountSz0: number
  deltaN: number
  knabeLowerBound: number
  idempotencyErr: number
} {
  const nSites = nBonds + 1
  const { matrix: p, idempotencyErr } = buildAkltProjectorTs(opts)
  const { pow3, states, map } = buildSpin1SectorTs(nSites, 0)
  const dim = states.length
  const h = new Float64Array(dim * dim)
  for (let col = 0; col < dim; col += 1) {
    const st = states[col]!
    const digits: number[] = []
    let tmp = st
    for (let s = 0; s < nSites; s += 1) {
      digits.push(tmp % 3)
      tmp = Math.floor(tmp / 3)
    }
    for (let bond = 0; bond < nBonds; bond += 1) {
      const da = digits[bond]!
      const db = digits[bond + 1]!
      const ab = da * 3 + db
      const baseCode = st - da * pow3[bond]! - db * pow3[bond + 1]!
      for (let cd = 0; cd < 9; cd += 1) {
        const coeff = p[cd * 9 + ab]!
        if (Math.abs(coeff) < 1e-14) continue
        const c = Math.floor(cd / 3)
        const d = cd % 3
        const nb = baseCode + c * pow3[bond]! + d * pow3[bond + 1]!
        const row = map[nb]!
        if (row >= 0) h[row * dim + col] = h[row * dim + col]! + coeff
      }
    }
  }
  const eigs = symmetricEigenvaluesTs(dim, h)
  const zeroCount = eigs.filter((e) => Math.abs(e) < 1e-9).length
  const deltaN = eigs[2]!
  const knabeLowerBound = (nBonds / (nBonds - 1)) * (deltaN - 1 / nBonds)
  return { nBonds, nSites, zeroCountSz0: zeroCount, deltaN, knabeLowerBound, idempotencyErr }
}

export function evaluatePeriodicSpin1HaldaneTs(l: number): {
  e0: number
  e1Sz1: number
  gap: number
} {
  const solve = (sz: number): number => {
    const { pow3, states, map } = buildSpin1SectorTs(l, sz)
    const dim = states.length
    const h = new Float64Array(dim * dim)
    const mVal = [-1, 0, 1]
    for (let r = 0; r < dim; r += 1) {
      const st = states[r]!
      const digits: number[] = []
      let tmp = st
      for (let s = 0; s < l; s += 1) {
        digits.push(tmp % 3)
        tmp = Math.floor(tmp / 3)
      }
      let diag = 0
      for (let i = 0; i < l; i += 1) {
        const j = (i + 1) % l
        const di = digits[i]!
        const dj = digits[j]!
        diag += mVal[di]! * mVal[dj]!
        if (di < 2 && dj > 0) {
          const nb = st + pow3[i]! - pow3[j]!
          h[map[nb]! * dim + r] = h[map[nb]! * dim + r]! + 1
        }
        if (di > 0 && dj < 2) {
          const nb = st - pow3[i]! + pow3[j]!
          h[map[nb]! * dim + r] = h[map[nb]! * dim + r]! + 1
        }
      }
      h[r * dim + r] = h[r * dim + r]! + diag
    }
    return symmetricEigenvaluesTs(dim, h)[0]!
  }
  const e0 = solve(0)
  const e1Sz1 = solve(1)
  return { e0, e1Sz1, gap: e1Sz1 - e0 }
}

export function evaluatePeriodicSpinHalfTs(l: number): { e0: number; e1: number; gap: number } {
  const solve = (nUp: number): number => {
    const total = 1 << l
    const states: number[] = []
    const map = new Int32Array(total).fill(-1)
    for (let st = 0; st < total; st += 1) {
      let c = 0
      for (let b = 0; b < l; b += 1) c += (st >> b) & 1
      if (c === nUp) {
        map[st] = states.length
        states.push(st)
      }
    }
    const dim = states.length
    const h = new Float64Array(dim * dim)
    for (let r = 0; r < dim; r += 1) {
      const st = states[r]!
      let diag = 0
      for (let i = 0; i < l; i += 1) {
        const j = (i + 1) % l
        const bi = (st >> i) & 1
        const bj = (st >> j) & 1
        if (bi === bj) {
          diag += 0.25
        } else {
          diag -= 0.25
          const nb = st ^ (1 << i) ^ (1 << j)
          h[map[nb]! * dim + r] = h[map[nb]! * dim + r]! + 0.5
        }
      }
      h[r * dim + r] = h[r * dim + r]! + diag
    }
    return symmetricEigenvaluesTs(dim, h)[0]!
  }
  const e0 = solve(l / 2)
  const e1 = solve(l / 2 + 1)
  return { e0, e1, gap: e1 - e0 }
}

// =================================================================================================
// PILLAR 3: S^3 POLYAKOV z_V(x) & 24-CELL D_4 TRANSVERSE 1-FORM HODGE SPECTRUM MIRROR
// =================================================================================================

function build24CellComplexTs(): {
  verts: [number, number, number, number][]
  edges: [number, number][]
  tris: [number, number, number][]
} {
  const verts: [number, number, number, number][] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          verts.push(v)
        }
      }
    }
  }
  const dot = (a: [number, number, number, number], b: [number, number, number, number]) =>
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]

  const edges: [number, number][] = []
  for (let i = 0; i < verts.length; i += 1) {
    for (let j = i + 1; j < verts.length; j += 1) {
      if (dot(verts[i]!, verts[j]!) === 1) edges.push([i, j])
    }
  }
  const tris: [number, number, number][] = []
  for (let i = 0; i < verts.length; i += 1) {
    for (let j = i + 1; j < verts.length; j += 1) {
      if (dot(verts[i]!, verts[j]!) !== 1) continue
      for (let k = j + 1; k < verts.length; k += 1) {
        if (dot(verts[i]!, verts[k]!) === 1 && dot(verts[j]!, verts[k]!) === 1) {
          tris.push([i, j, k])
        }
      }
    }
  }
  return { verts, edges, tris }
}

export interface PolyakovHodgeOptions {
  corruptS3CubicCoeff?: boolean
  corruptD1OrientationSign?: boolean
}

export interface PolyakovHodgeResult {
  s3XHagedornAnalytic: number
  s3ZvAtXhErr: number
  s3SeriesDiffAtXh: number
  d1d0ExactnessErr: number
  d4TransverseCount: number
  d4LowestTransverseEig: number
  d4LowestTransverseMult: number
  d4XHagedornBare: number
  d4XHagedornRescaled: number
}

export function evaluatePolyakovAnd24CellHodgeTs(
  opts: PolyakovHodgeOptions = {},
): PolyakovHodgeResult {
  const cubicCoeff = opts.corruptS3CubicCoeff ? 3.0 : 2.0
  const zvS3 = (x: number) => (6 * x * x - cubicCoeff * x * x * x) / Math.pow(1 - x, 3)
  const zvSeries = (x: number) => {
    let acc = 0
    let xp = x * x
    for (let l = 1; l <= 80; l += 1) {
      acc += 2 * l * (l + 2) * xp
      xp *= x
    }
    return acc
  }
  const xhAnalytic = 2 - Math.sqrt(3)
  const s3ZvAtXhErr = Math.abs(zvS3(xhAnalytic) - 1)
  const s3SeriesDiffAtXh = Math.abs(zvS3(xhAnalytic) - zvSeries(xhAnalytic))

  const { verts, edges, tris } = build24CellComplexTs()
  const nv = verts.length
  const ne = edges.length
  const nf = tris.length
  const edgeMap = new Map<string, number>()
  edges.forEach(([u, v], idx) => edgeMap.set(`${u},${v}`, idx))

  const d0 = new Float64Array(ne * nv)
  for (let e = 0; e < ne; e += 1) {
    const [u, v] = edges[e]!
    d0[e * nv + u] = -1
    d0[e * nv + v] = 1
  }
  const d1 = new Float64Array(nf * ne)
  const ikSign = opts.corruptD1OrientationSign ? 1 : -1
  for (let f = 0; f < nf; f += 1) {
    const [i, j, k] = tris[f]!
    d1[f * ne + edgeMap.get(`${i},${j}`)!] = 1
    d1[f * ne + edgeMap.get(`${j},${k}`)!] = 1
    d1[f * ne + edgeMap.get(`${i},${k}`)!] = ikSign
  }

  let d1d0Err = 0
  for (let f = 0; f < nf; f += 1) {
    for (let v = 0; v < nv; v += 1) {
      let s = 0
      for (let e = 0; e < ne; e += 1) s += d1[f * ne + e]! * d0[e * nv + v]!
      d1d0Err = Math.max(d1d0Err, Math.abs(s))
    }
  }

  const aTrans = new Float64Array(ne * ne)
  for (let e1 = 0; e1 < ne; e1 += 1) {
    for (let e2 = 0; e2 < ne; e2 += 1) {
      let s = 0
      for (let f = 0; f < nf; f += 1) s += d1[f * ne + e1]! * d1[f * ne + e2]!
      aTrans[e1 * ne + e2] = s
    }
  }
  const transPos = symmetricEigenvaluesTs(ne, aTrans).filter((v) => v > 1e-8)
  const lowestEig = transPos[0]!
  const lowestMult = transPos.filter((v) => Math.abs(v - lowestEig) < 1e-6).length

  const zvD4 = (x: number) => {
    let s = 0
    for (const lam of transPos) s += Math.pow(x, Math.sqrt(lam))
    return s
  }
  let lo = 0
  let hi = 0.999999
  for (let it = 0; it < 90; it += 1) {
    const mid = 0.5 * (lo + hi)
    if (zvD4(mid) < 1) lo = mid
    else hi = mid
  }
  const xhBare = 0.5 * (lo + hi)
  const xhRescaled = Math.pow(xhBare, Math.sqrt(lowestEig) / 2)

  return {
    s3XHagedornAnalytic: xhAnalytic,
    s3ZvAtXhErr,
    s3SeriesDiffAtXh,
    d1d0ExactnessErr: d1d0Err,
    d4TransverseCount: transPos.length,
    d4LowestTransverseEig: lowestEig,
    d4LowestTransverseMult: lowestMult,
    d4XHagedornBare: xhBare,
    d4XHagedornRescaled: xhRescaled,
  }
}
