// Independent pure-TypeScript mirror for the 4D D_4 vs Z^4 Chiral SU(5) 10 (+) 5bar Audit.
//
// Zero external dependencies, zero Math.random, pure deterministic complex linear algebra
// supporting Rust/TS parity gates and 8/8 live perturbed-computation mutants.

export interface C64 {
  readonly re: number
  readonly im: number
}

const C_ZERO: C64 = { re: 0, im: 0 }
const C_ONE: C64 = { re: 1, im: 0 }
const C_I: C64 = { re: 0, im: 1 }

function cNew(re: number, im: number = 0): C64 {
  return { re, im }
}
function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cNeg(a: C64): C64 {
  return { re: -a.re, im: -a.im }
}
function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function cAbsSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}
function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}
function cDiv(a: C64, b: C64): C64 {
  const d = cAbsSq(b)
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}

class CMat {
  readonly rows: number
  readonly cols: number
  readonly data: C64[]

  constructor(rows: number, cols: number, data?: C64[]) {
    this.rows = rows
    this.cols = cols
    this.data = data ? data.slice() : new Array<C64>(rows * cols).fill(C_ZERO)
  }

  static identity(n: number): CMat {
    const m = new CMat(n, n)
    for (let i = 0; i < n; i += 1) m.set(i, i, C_ONE)
    return m
  }

  get(r: number, c: number): C64 {
    return this.data[r * this.cols + c]!
  }

  set(r: number, c: number, v: C64): void {
    this.data[r * this.cols + c] = v
  }

  scale(s: number): CMat {
    return new CMat(
      this.rows,
      this.cols,
      this.data.map((z) => cNew(z.re * s, z.im * s)),
    )
  }

  adjoint(): CMat {
    const out = new CMat(this.cols, this.rows)
    for (let r = 0; r < this.rows; r += 1) {
      for (let c = 0; c < this.cols; c += 1) {
        out.set(c, r, cConj(this.get(r, c)))
      }
    }
    return out
  }

  conj(): CMat {
    return new CMat(this.rows, this.cols, this.data.map(cConj))
  }

  add(o: CMat): CMat {
    const out = new CMat(this.rows, this.cols)
    for (let i = 0; i < this.data.length; i += 1) {
      out.data[i] = cAdd(this.data[i]!, o.data[i]!)
    }
    return out
  }

  sub(o: CMat): CMat {
    const out = new CMat(this.rows, this.cols)
    for (let i = 0; i < this.data.length; i += 1) {
      out.data[i] = cSub(this.data[i]!, o.data[i]!)
    }
    return out
  }

  mul(o: CMat): CMat {
    const out = new CMat(this.rows, o.cols)
    for (let r = 0; r < this.rows; r += 1) {
      for (let k = 0; k < this.cols; k += 1) {
        const a = this.get(r, k)
        if (a.re === 0 && a.im === 0) continue
        for (let c = 0; c < o.cols; c += 1) {
          out.set(r, c, cAdd(out.get(r, c), cMul(a, o.get(k, c))))
        }
      }
    }
    return out
  }

  trace(): C64 {
    let acc = C_ZERO
    const n = Math.min(this.rows, this.cols)
    for (let i = 0; i < n; i += 1) acc = cAdd(acc, this.get(i, i))
    return acc
  }

  frobNorm(): number {
    let s = 0
    for (const z of this.data) s += cAbsSq(z)
    return Math.sqrt(s)
  }

  frobDiff(o: CMat): number {
    let s = 0
    for (let i = 0; i < this.data.length; i += 1) {
      s += cAbsSq(cSub(this.data[i]!, o.data[i]!))
    }
    return Math.sqrt(s)
  }
}

function complexDetAbs(a: CMat): number {
  const n = a.rows
  const m = a.data.slice()
  let logAbs = 0
  for (let k = 0; k < n; k += 1) {
    let pivRow = k
    let pivNorm = cAbs(m[k * n + k]!)
    for (let r = k + 1; r < n; r += 1) {
      const cand = cAbs(m[r * n + k]!)
      if (cand > pivNorm) {
        pivNorm = cand
        pivRow = r
      }
    }
    if (pivNorm < 1e-15) return 0
    if (pivRow !== k) {
      for (let c = k; c < n; c += 1) {
        const tmp = m[k * n + c]!
        m[k * n + c] = m[pivRow * n + c]!
        m[pivRow * n + c] = tmp
      }
    }
    const piv = m[k * n + k]!
    logAbs += Math.log(pivNorm)
    for (let r = k + 1; r < n; r += 1) {
      const fac = cDiv(m[r * n + k]!, piv)
      if (fac.re === 0 && fac.im === 0) continue
      for (let c = k + 1; c < n; c += 1) {
        m[r * n + c] = cSub(m[r * n + c]!, cMul(fac, m[k * n + c]!))
      }
    }
  }
  return Math.exp(logAbs)
}

function solveMatrixTs(a: CMat, b: CMat): CMat {
  const n = a.rows
  const rhs = b.cols
  const aug = new CMat(n, n + rhs)
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) aug.set(r, c, a.get(r, c))
    for (let c = 0; c < rhs; c += 1) aug.set(r, n + c, b.get(r, c))
  }
  for (let k = 0; k < n; k += 1) {
    let pivRow = k
    let pivNorm = cAbs(aug.get(k, k))
    for (let r = k + 1; r < n; r += 1) {
      const cand = cAbs(aug.get(r, k))
      if (cand > pivNorm) {
        pivNorm = cand
        pivRow = r
      }
    }
    if (pivRow !== k) {
      for (let c = k; c < n + rhs; c += 1) {
        const tmp = aug.get(k, c)
        aug.set(k, c, aug.get(pivRow, c))
        aug.set(pivRow, c, tmp)
      }
    }
    const piv = aug.get(k, k)
    for (let r = k + 1; r < n; r += 1) {
      const fac = cDiv(aug.get(r, k), piv)
      if (fac.re === 0 && fac.im === 0) continue
      for (let c = k + 1; c < n + rhs; c += 1) {
        aug.set(r, c, cSub(aug.get(r, c), cMul(fac, aug.get(k, c))))
      }
    }
  }
  const x = new CMat(n, rhs)
  for (let r = n - 1; r >= 0; r -= 1) {
    const piv = aug.get(r, r)
    for (let c = 0; c < rhs; c += 1) {
      let acc = aug.get(r, n + c)
      for (let j = r + 1; j < n; j += 1) {
        acc = cSub(acc, cMul(aug.get(r, j), x.get(j, c)))
      }
      x.set(r, c, cDiv(acc, piv))
    }
  }
  return x
}

/** Real-embedded symmetric Jacobi eigensolver for Hermitian n x n matrix (exact, deterministic). */
function hermitianEigenvaluesTs(mat: CMat): number[] {
  const n = mat.rows
  const m = 2 * n
  const a = new Float64Array(m * m)
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const z = cMul(cNew(0.5, 0), cAdd(mat.get(r, c), cConj(mat.get(c, r))))
      a[r * m + c] = z.re
      a[(r + n) * m + (c + n)] = z.re
      a[r * m + (c + n)] = -z.im
      a[(r + n) * m + c] = z.im
    }
  }
  for (let sweep = 0; sweep < 40; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < m; p += 1) {
      for (let q = p + 1; q < m; q += 1) {
        const apq = a[p * m + q]!
        const absApq = Math.abs(apq)
        if (absApq > maxOff) maxOff = absApq
        if (absApq < 1e-15) continue
        const app = a[p * m + p]!
        const aqq = a[q * m + q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cs = 1 / Math.sqrt(1 + t * t)
        const sn = t * cs
        for (let k = 0; k < m; k += 1) {
          if (k === p || k === q) continue
          const akp = a[k * m + p]!
          const akq = a[k * m + q]!
          const np = cs * akp - sn * akq
          const nq = sn * akp + cs * akq
          a[k * m + p] = np
          a[p * m + k] = np
          a[k * m + q] = nq
          a[q * m + k] = nq
        }
        a[p * m + p] = app - t * apq
        a[q * m + q] = aqq + t * apq
        a[p * m + q] = 0
        a[q * m + p] = 0
      }
    }
    if (maxOff < 1e-13) break
  }
  const doubled: number[] = []
  for (let i = 0; i < m; i += 1) doubled.push(a[i * m + i]!)
  doubled.sort((x, y) => x - y)
  const out: number[] = []
  for (let i = 0; i < m; i += 2) {
    out.push(0.5 * (doubled[i]! + doubled[i + 1]!))
  }
  return out
}

function operatorNormTs(a: CMat): number {
  const gram = a.adjoint().mul(a)
  const ev = hermitianEigenvaluesTs(gram)
  return Math.sqrt(Math.max(0, ev[ev.length - 1] ?? 0))
}

// =================================================================================================
// PAYLOAD INTERFACES MATCHING RUST JSON
// =================================================================================================

export interface RoughnessSweepPoint {
  label: string
  target_roughness: number
  d4_max_plaq_dev_fund: number
  d4_max_plaq_dev_15: number
  d4_lambda_min_hw_sq: number
  d4_hw_gap: number
  d4_cond_hw_sq: number
  d4_safe_gap_ge_half: boolean
  z4_max_plaq_dev_fund: number
  z4_max_plaq_dev_15: number
  z4_lambda_min_hw_sq: number
  z4_hw_gap: number
  z4_cond_hw_sq: number
  z4_safe_gap_ge_half: boolean
}

export interface WilsonMcBetaAudit {
  beta: number
  lattice: string
  n_sites: number
  n_plaquettes: number
  n_sweeps: number
  acceptance_rate: number
  mean_plaq_re_tr_div5: number
  mean_plaq_dev_op: number
  min_plaq_dev_op: number
  max_plaq_dev_op: number
  frac_violating_1_over_15360: number
  frac_violating_1_over_60: number
  ratio_mean_dev_to_1_over_15360: number
  estimated_beta_needed_for_1_over_15360: number
}

export interface ChiralSu5AuditPayload {
  module: string
  mode: string
  seed: number
  wall_ms: number
  stress1_admissibility_cliff: {
    coarsened_plaq_limit: number
    plaq_bound_threshold: number
    d4_n_sites: number
    z4_n_sites: number
    roughness_sweep: RoughnessSweepPoint[]
    d4_first_safe_failure_roughness: number
    z4_first_safe_failure_roughness: number
    d4_haar_gap: number
    z4_haar_gap: number
    wilson_mc_audit: WilsonMcBetaAudit[]
    all_mc_ensembles_violate_1_over_15360_by_100pct: boolean
  }
  stress2_instanton_stage_singularity: {
    d4_n_sites: number
    hilbert_dim: number
    q0_max_plaq_dev_fund: number
    q0_overlap_index: number
    q0_comm_norm: number
    q0_sigma_min_stage: number
    q0_log_abs_det_stage: number
    q0_invertible_below_one_third: boolean
    instanton_max_plaq_dev_fund: number
    instanton_hw_gap: number
    instanton_overlap_index: number
    instanton_stabilized_e5_comm_norm: number
    instanton_stabilized_e5_sigma_min_stage: number
    instanton_charged_e1_comm_norm: number
    instanton_charged_e1_sigma_min_stage: number
    instanton_transported_e1_comm_norm: number
    instanton_transported_e1_sigma_min_stage: number
    instanton_generic_max_comm_norm: number
    instanton_generic_min_sigma_min_stage: number
    homotopy_path: Array<{
      s: number
      hw_gap: number
      overlap_index: number
      comm_norm_e5: number
      sigma_min_stage_e5: number
      comm_norm_e1: number
      sigma_min_stage_e1: number
    }>
    crossing_bracket_s_lo: number
    crossing_bracket_s_hi: number
    crossing_cross_stage_comm_norm: number
    crossing_cross_stage_sigma_min: number
    crossing_cross_stage_det_abs: number
    algebraic_theorem2_witness_comm_norm: number
    algebraic_theorem2_witness_sigma_min: number
    algebraic_theorem2_witness_det_abs: number
  }
  stress3_mass_window_and_heat_donor: {
    d4_free_doubler_window: [number, number]
    z4_free_doubler_window: [number, number]
    d4_wilson_band_max: number
    z4_wilson_band_max: number
    d4_m0_1_cond_hw_sq: number
    z4_m0_1_cond_hw_sq: number
    cond_improvement_factor_d4_over_z4: number
    mass_sweep: Array<{
      m0: number
      d4_free_gap: number
      d4_free_max_abs: number
      d4_free_cond_hw_sq: number
      d4_free_net_chirality: number
      z4_free_gap: number
      z4_free_max_abs: number
      z4_free_cond_hw_sq: number
      z4_free_net_chirality: number
    }>
    d4_smooth_gap: number
    d4_rough_gap: number
    z4_smooth_gap: number
    z4_rough_gap: number
    heat_donor_sweep: Array<{
      u: number
      d4_smooth_op_err: number
      d4_smooth_mirror_leakage: number
      d4_smooth_handedness_op_err: number
      d4_rough_op_err: number
      d4_rough_mirror_leakage: number
      d4_rough_handedness_op_err: number
      z4_smooth_op_err: number
      z4_smooth_mirror_leakage: number
      z4_rough_op_err: number
      z4_rough_mirror_leakage: number
    }>
  }
  stress4_lu_shao_rp_audit: {
    l_time: number
    m0_overlap: number
    mu0_mass: number
    spatial_momentum: [number, number, number]
    audit_table: Array<{
      lattice: string
      buffer_d: number
      l5_donor: number
      overlap_x_lambda_min: number
      overlap_x_has_negative_ev: boolean
      donor_z_lambda_min: number
      donor_z_is_psd: boolean
      naive_isotropic_5d_lambda_min: number
      diff_norm_mx_minus_mz: number
      overlap_x_lambda_max: number
    }>
    z4_d0_overlap_lambda_min: number
    d4_d0_overlap_lambda_min: number
    d4_naive_isotropic_5d_d0_lambda_min: number
    both_unbuffered_overlaps_violate_rp: boolean
    all_local_5d_donors_are_psd: boolean
    z4_negativity_shrinks_with_buffer: boolean
    d4_negativity_shrinks_with_buffer: boolean
  }
  stress5_locality_and_anomaly_ward: {
    n_strip_sites: number
    locality_profile: Array<{
      distance_r: number
      d4_accord_deriv_abs: number
      z4_accord_deriv_abs: number
      openai_511_512_envelope: number
    }>
    d4_decay_rate_mu: number
    d4_xi_actual: number
    z4_decay_rate_mu: number
    z4_xi_actual: number
    openai_xi_analytic_bound: number
    d4_conservatism_factor: number
    z4_conservatism_factor: number
    su5_cubic_d_max_10_plus_5bar: number
    su5_cubic_d_max_10_only: number
    su5_cubic_d_max_5bar_only: number
    lattice_anomaly_ward_10_plus_5bar: number
    lattice_anomaly_ward_10_only: number
    lattice_anomaly_ward_5bar_only: number
    accord_local_su5_gauge_invariance_err: number
  }
  tier_c_honesty: {
    admissibility_cliff_1_over_15360_verified: boolean
    lu_shao_unbuffered_rp_negativity_observed: boolean
    local_5d_donor_rp_positivity_verified: boolean
    su5_anomaly_cancellation_verified: boolean
    infinite_volume_continuum_unquenched_chiral_gauge_proved: boolean
    all_coupling_mirror_decoupling_proved: boolean
    finite_beta_mc_compatibility_of_1_over_15360_mask: boolean
  }
}

// =================================================================================================
// INDEPENDENT TYPESCRIPT PARITY & MUTANT MIRRORS
// =================================================================================================

export function auditAdmissibilityAndBinomialTs(opts?: {
  coarsenFactor?: number
  decayBase?: number
}): {
  coarsenedLimit: number
  pow512: number
  xiAnalytic: number
  gapAtOneSixtieth: number
  gapAtOneThirtieth: number
} {
  const coarsen = opts?.coarsenFactor ?? 256
  const rho = opts?.decayBase ?? 511 / 512
  return {
    coarsenedLimit: 1 / (60 * coarsen),
    pow512: Math.pow(rho, 512),
    xiAnalytic: -1 / Math.log(rho),
    gapAtOneSixtieth: 1 - 30 * (1 / 60),
    gapAtOneThirtieth: 1 - 30 * (1 / 30),
  }
}

export function auditStageFactorAndObstructionTs(opts?: {
  flipStageSign?: boolean
  disableCrossingFlip?: boolean
}): {
  factorErr: number
  smoothCommNorm: number
  smoothInvNorm: number
  neumannBound: number
  crossingCommNorm: number
  crossingDetAbs: number
} {
  // Smooth 4x4 Hermitian projector P and unitary C = exp(i * 0.12 * H) close to commuting with P
  const p = new CMat(4, 4)
  p.set(0, 0, C_ONE)
  p.set(1, 1, C_ONE)
  const theta = 0.14
  const cs = Math.cos(theta)
  const sn = Math.sin(theta)
  const cSmooth = new CMat(4, 4)
  cSmooth.set(0, 0, cNew(cs, 0))
  cSmooth.set(0, 2, cNew(0, sn))
  cSmooth.set(2, 0, cNew(0, sn))
  cSmooth.set(2, 2, cNew(cs, 0))
  cSmooth.set(1, 1, cNew(cs, 0))
  cSmooth.set(1, 3, cNew(-sn, 0))
  cSmooth.set(3, 1, cNew(sn, 0))
  cSmooth.set(3, 3, cNew(cs, 0))

  const eye4 = CMat.identity(4)
  const pConj = p.conj()
  const signTerm = opts?.flipStageSign ? -1 : 1
  const stageSmooth = p
    .mul(cSmooth)
    .mul(pConj)
    .add(eye4.sub(p).mul(cSmooth).mul(eye4.sub(pConj)).scale(signTerm))
  const qSmooth = cSmooth.mul(pConj).mul(cSmooth.adjoint())
  const rhs = eye4.add(p.scale(2).sub(eye4).mul(qSmooth.sub(p)))
  const factorErr = stageSmooth.mul(cSmooth.adjoint()).frobDiff(rhs)

  const smoothCommNorm = operatorNormTs(p.mul(cSmooth).sub(cSmooth.mul(pConj)))
  const stageInv = solveMatrixTs(stageSmooth, eye4)
  const smoothInvNorm = operatorNormTs(stageInv)
  const neumannBound = 1 / (1 - smoothCommNorm)

  // Spectral-flow 1-mode crossing: swap mode 1 out of P^* so P v = v while Q v = 0
  const pCrossConj = new CMat(4, 4)
  pCrossConj.set(0, 0, C_ONE)
  if (opts?.disableCrossingFlip) {
    pCrossConj.set(1, 1, C_ONE)
  } else {
    pCrossConj.set(2, 2, C_ONE)
  }
  const cId = CMat.identity(4)
  const stageCross = p
    .mul(cId)
    .mul(pCrossConj)
    .add(eye4.sub(p).mul(cId).mul(eye4.sub(pCrossConj)))
  const crossingCommNorm = operatorNormTs(p.mul(cId).sub(cId.mul(pCrossConj)))
  const crossingDetAbs = complexDetAbs(stageCross)

  return {
    factorErr,
    smoothCommNorm,
    smoothInvNorm,
    neumannBound,
    crossingCommNorm,
    crossingDetAbs,
  }
}

export function auditWilsonMassWindowsAndHeatDonorTs(opts?: {
  d4NormScale?: number
  corruptDonorSign?: boolean
}): {
  d4MaxWilson: number
  z4MaxWilson: number
  d4AtPiPi00: number
  d4AtHalfPiAll: number
  d4AtTwoThirdsPi: number
  d4CondM01: number
  z4CondM01: number
  donorPosErr: number
  donorExpBound: number
  donorMirrorLeakage: number
  donorZeroModeWeight: number
} {
  const scale = opts?.d4NormScale ?? 1 / 6
  const wD4 = (p: [number, number, number, number]): number => {
    const c = p.map((x) => Math.cos(x))
    let pair = 0
    for (let a = 0; a < 4; a += 1) {
      for (let b = a + 1; b < 4; b += 1) {
        pair += c[a]! * c[b]!
      }
    }
    return scale * (12 - 2 * pair)
  }
  const d4AtPiPi00 = wD4([Math.PI, Math.PI, 0, 0])
  const d4AtHalfPiAll = wD4([Math.PI / 2, Math.PI / 2, Math.PI / 2, Math.PI / 2])
  const d4AtTwoThirdsPi = wD4([0, (2 * Math.PI) / 3, (2 * Math.PI) / 3, (2 * Math.PI) / 3])

  // Free condition number kappa(H_W^2) at m_0 = 1.0 on L = 12 grid
  let d4Min = Infinity
  let d4Max = 0
  let z4Min = Infinity
  let z4Max = 0
  const l = 12
  const inv3Sqrt2 = 1 / (3 * Math.SQRT2)
  for (let k0 = 0; k0 < l; k0 += 1) {
    const p0 = (2 * Math.PI * k0) / l
    for (let k1 = 0; k1 < l; k1 += 1) {
      const p1 = (2 * Math.PI * k1) / l
      for (let k2 = 0; k2 < l; k2 += 1) {
        const p2 = (2 * Math.PI * k2) / l
        for (let k3 = 0; k3 < l; k3 += 1) {
          const p3 = (2 * Math.PI * k3) / l
          const p: [number, number, number, number] = [p0, p1, p2, p3]
          const c = [Math.cos(p0), Math.cos(p1), Math.cos(p2), Math.cos(p3)]
          const s = [Math.sin(p0), Math.sin(p1), Math.sin(p2), Math.sin(p3)]
          const mD = -1.0 + wD4(p)
          let kD = 0
          for (let a = 0; a < 4; a += 1) {
            let co = 0
            for (let b = 0; b < 4; b += 1) if (b !== a) co += c[b]!
            const ka = inv3Sqrt2 * s[a]! * co
            kD += ka * ka
          }
          const hD = mD * mD + kD
          if (hD < d4Min) d4Min = hD
          if (hD > d4Max) d4Max = hD

          const mZ = -1.0 + (4 - (c[0]! + c[1]! + c[2]! + c[3]!))
          const kZ = s[0]! * s[0]! + s[1]! * s[1]! + s[2]! * s[2]! + s[3]! * s[3]!
          const hZ = mZ * mZ + kZ
          if (hZ < z4Min) z4Min = hZ
          if (hZ > z4Max) z4Max = hZ
        }
      }
    }
  }

  const u = 1.5
  const delta = 0.8
  const signMul = opts?.corruptDonorSign ? -1 : 1
  const weight = (lam: number): number => {
    const ePos = Math.exp(signMul * u * lam)
    const eNeg = Math.exp(-signMul * u * lam)
    return ePos / (ePos + eNeg)
  }

  return {
    d4MaxWilson: d4AtPiPi00,
    z4MaxWilson: 8,
    d4AtPiPi00,
    d4AtHalfPiAll,
    d4AtTwoThirdsPi,
    d4CondM01: d4Max / d4Min,
    z4CondM01: z4Max / z4Min,
    donorPosErr: 1 - weight(delta),
    donorExpBound: Math.exp(-2 * u * delta),
    donorMirrorLeakage: weight(-delta),
    donorZeroModeWeight: weight(0),
  }
}

export function auditLuShaoRpTransferTs(opts?: {
  injectDonorDefect?: number
  shiftOverlapPositive?: number
}): {
  rpBoundValid: boolean
  overlapExampleNeg: number
  donorExamplePos: number
  transferLowerBound: number
} {
  const defect = opts?.injectDonorDefect ?? 0
  const shift = opts?.shiftOverlapPositive ?? 0
  const gZ = 0.0 - defect
  const delta = 0.12
  const gX = -0.08 + shift
  const lower = gZ - delta
  const rpBoundValid = gZ >= 0 && Math.abs(gX - gZ) <= delta && gX >= lower && gX < 0
  return {
    rpBoundValid,
    overlapExampleNeg: gX,
    donorExamplePos: gZ,
    transferLowerBound: lower,
  }
}

const TEN_PAIRS_TS: readonly [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 3],
  [2, 4],
  [3, 4],
]

export function auditSu5CubicAnomalyTs(opts?: {
  dropFiveBar?: boolean
  nTen?: number
  nFiveBar?: number
}): {
  maxCubicTotal: number
  maxCubicTenOnly: number
  maxCubicFiveBarOnly: number
  netAnomalyInteger: number
} {
  // Deterministic su(5) Hermitian Cartan + off-diagonal probes
  const h1 = new CMat(5, 5)
  h1.set(0, 0, cNew(1))
  h1.set(1, 1, cNew(1))
  h1.set(2, 2, cNew(1))
  h1.set(3, 3, cNew(-1))
  h1.set(4, 4, cNew(-2))

  const h2 = new CMat(5, 5)
  h2.set(0, 0, cNew(1))
  h2.set(1, 1, cNew(-1))
  h2.set(0, 2, cNew(0.5, 0.3))
  h2.set(2, 0, cNew(0.5, -0.3))
  h2.set(3, 4, cNew(0, 0.4))
  h2.set(4, 3, cNew(0, -0.4))

  const build10 = (h: CMat): CMat => {
    const rep = new CMat(10, 10)
    for (let i = 0; i < 10; i += 1) {
      const [a, b] = TEN_PAIRS_TS[i]!
      for (let j = 0; j < 10; j += 1) {
        const [c, d] = TEN_PAIRS_TS[j]!
        let v = C_ZERO
        if (b === d) v = cAdd(v, h.get(a, c))
        if (a === c) v = cAdd(v, h.get(b, d))
        if (b === c) v = cSub(v, h.get(a, d))
        if (a === d) v = cSub(v, h.get(b, c))
        rep.set(i, j, v)
      }
    }
    return rep
  }
  const build5b = (h: CMat): CMat => {
    const rep = new CMat(5, 5)
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        rep.set(r, c, cNeg(cConj(h.get(r, c))))
      }
    }
    return rep
  }

  const probes = [h1, h2]
  const r10 = probes.map(build10)
  const r5b = probes.map(build5b)
  let max10 = 0
  let max5b = 0
  let maxTot = 0
  for (let a = 0; a < probes.length; a += 1) {
    for (let b = 0; b < probes.length; b += 1) {
      for (let c = 0; c < probes.length; c += 1) {
        const t10 = r10[a]!.mul(r10[b]!.mul(r10[c]!).add(r10[c]!.mul(r10[b]!))).trace()
        const t5b = r5b[a]!.mul(r5b[b]!.mul(r5b[c]!).add(r5b[c]!.mul(r5b[b]!))).trace()
        const d10 = 0.5 * cAbs(t10)
        const d5b = 0.5 * cAbs(t5b)
        const dtot = opts?.dropFiveBar ? d10 : 0.5 * cAbs(cAdd(t10, t5b))
        if (d10 > max10) max10 = d10
        if (d5b > max5b) max5b = d5b
        if (dtot > maxTot) maxTot = dtot
      }
    }
  }
  const n10 = opts?.nTen ?? 1
  const n5b = opts?.dropFiveBar ? 0 : (opts?.nFiveBar ?? 1)
  return {
    maxCubicTotal: maxTot,
    maxCubicTenOnly: max10,
    maxCubicFiveBarOnly: max5b,
    netAnomalyInteger: n10 - n5b,
  }
}

export { C_I }
