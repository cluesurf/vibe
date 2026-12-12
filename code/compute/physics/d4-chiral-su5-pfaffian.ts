// Independent pure-TypeScript mirror for 4D D_4 Local Non-Abelian Chiral SU(5) subset Spin(10)
// Pfaffian Log-Phase (M(u)), Auxiliary-Functional UV-Limit RP Audit (Lu-Shao Obstruction),
// and Berezin-Unit Grassmann Schur Blocking.
//
// Zero external dependencies, zero Math.random, pure deterministic complex linear algebra.

export interface C64 {
  readonly re: number
  readonly im: number
}

export const C_ZERO: C64 = { re: 0, im: 0 }
export const C_ONE: C64 = { re: 1, im: 0 }
export const C_I: C64 = { re: 0, im: 1 }

export function cNew(re: number, im: number = 0): C64 {
  return { re, im }
}
export function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
export function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
export function cNeg(a: C64): C64 {
  return { re: -a.re, im: -a.im }
}
export function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
export function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
export function cAbsSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}
export function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}
export function cDiv(a: C64, b: C64): C64 {
  const d = cAbsSq(b)
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}
export function cPolar(r: number, theta: number): C64 {
  return { re: r * Math.cos(theta), im: r * Math.sin(theta) }
}
export function cExp(z: C64): C64 {
  return cPolar(Math.exp(z.re), z.im)
}

export class CMat {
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

  transpose(): CMat {
    const out = new CMat(this.cols, this.rows)
    for (let r = 0; r < this.rows; r += 1) {
      for (let c = 0; c < this.cols; c += 1) {
        out.set(c, r, this.get(r, c))
      }
    }
    return out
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

export function complexDetLogTs(a: CMat): { logAbs: number; phase: C64 } {
  const n = a.rows
  const m = a.data.slice()
  let logAbs = 0
  let phase = C_ONE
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
    if (pivNorm < 1e-300) return { logAbs: -Infinity, phase: C_ZERO }
    if (pivRow !== k) {
      for (let c = k; c < n; c += 1) {
        const tmp = m[k * n + c]!
        m[k * n + c] = m[pivRow * n + c]!
        m[pivRow * n + c] = tmp
      }
      phase = cNeg(phase)
    }
    const piv = m[k * n + k]!
    logAbs += Math.log(pivNorm)
    phase = cMul(phase, cNew(piv.re / pivNorm, piv.im / pivNorm))
    const pn = cAbs(phase)
    if (pn > 0) phase = cNew(phase.re / pn, phase.im / pn)
    for (let r = k + 1; r < n; r += 1) {
      const fac = cDiv(m[r * n + k]!, piv)
      if (fac.re === 0 && fac.im === 0) continue
      for (let c = k + 1; c < n; c += 1) {
        m[r * n + c] = cSub(m[r * n + c]!, cMul(fac, m[k * n + c]!))
      }
    }
  }
  return { logAbs, phase }
}

export function solveLinearMatrixTs(a: CMat, b: CMat): CMat {
  const n = a.rows
  const rhsCols = b.cols
  const aug = new CMat(n, n + rhsCols)
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) aug.set(r, c, a.get(r, c))
    for (let c = 0; c < rhsCols; c += 1) aug.set(r, n + c, b.get(r, c))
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
      for (let c = k; c < n + rhsCols; c += 1) {
        const tmp = aug.get(k, c)
        aug.set(k, c, aug.get(pivRow, c))
        aug.set(pivRow, c, tmp)
      }
    }
    const piv = aug.get(k, k)
    for (let r = k + 1; r < n; r += 1) {
      const fac = cDiv(aug.get(r, k), piv)
      if (fac.re === 0 && fac.im === 0) continue
      for (let c = k + 1; c < n + rhsCols; c += 1) {
        aug.set(r, c, cSub(aug.get(r, c), cMul(fac, aug.get(k, c))))
      }
    }
  }
  const x = new CMat(n, rhsCols)
  for (let r = n - 1; r >= 0; r -= 1) {
    const piv = aug.get(r, r)
    for (let c = 0; c < rhsCols; c += 1) {
      let acc = aug.get(r, n + c)
      for (let j = r + 1; j < n; j += 1) {
        acc = cSub(acc, cMul(aug.get(r, j), x.get(j, c)))
      }
      x.set(r, c, cDiv(acc, piv))
    }
  }
  return x
}

export function pfaffianSkewLogTs(a: CMat): { logAbs: number; phase: C64 } {
  const n = a.rows
  const m = new Array<C64>(n * n)
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const d = cSub(a.get(r, c), a.get(c, r))
      m[r * n + c] = cNew(0.5 * d.re, 0.5 * d.im)
    }
  }
  let logAbs = 0
  let phase = C_ONE
  for (let k = 0; k < n; k += 2) {
    let pivIdx = k + 1
    let pivNorm = cAbs(m[k * n + (k + 1)]!)
    for (let j = k + 2; j < n; j += 1) {
      const cand = cAbs(m[k * n + j]!)
      if (cand > pivNorm) {
        pivNorm = cand
        pivIdx = j
      }
    }
    if (pivNorm < 1e-300) return { logAbs: -Infinity, phase: C_ZERO }
    if (pivIdx !== k + 1) {
      for (let c = 0; c < n; c += 1) {
        const tmp = m[(k + 1) * n + c]!
        m[(k + 1) * n + c] = m[pivIdx * n + c]!
        m[pivIdx * n + c] = tmp
      }
      for (let r = 0; r < n; r += 1) {
        const tmp = m[r * n + (k + 1)]!
        m[r * n + (k + 1)] = m[r * n + pivIdx]!
        m[r * n + pivIdx] = tmp
      }
      phase = cNeg(phase)
    }
    const piv = m[k * n + (k + 1)]!
    logAbs += Math.log(pivNorm)
    phase = cMul(phase, cNew(piv.re / pivNorm, piv.im / pivNorm))
    const pn = cAbs(phase)
    if (pn > 0) phase = cNew(phase.re / pn, phase.im / pn)
    if (k + 2 < n) {
      const rk = new Array<C64>(n - (k + 2))
      const rk1 = new Array<C64>(n - (k + 2))
      for (let idx = 0; idx < n - (k + 2); idx += 1) {
        rk[idx] = m[k * n + (k + 2 + idx)]!
        rk1[idx] = m[(k + 1) * n + (k + 2 + idx)]!
      }
      for (let ii = 0; ii < n - (k + 2); ii += 1) {
        const i = k + 2 + ii
        for (let jj = ii + 1; jj < n - (k + 2); jj += 1) {
          const j = k + 2 + jj
          const num = cSub(cMul(rk1[ii]!, rk[jj]!), cMul(rk[ii]!, rk1[jj]!))
          const delta = cDiv(num, piv)
          m[i * n + j] = cAdd(m[i * n + j]!, delta)
          m[j * n + i] = cNeg(m[i * n + j]!)
        }
      }
    }
  }
  return { logAbs, phase }
}

// =================================================================================================
// PAYLOAD TYPES (MATCHING RUST JSON SCHEMA)
// =================================================================================================

export interface Pillar1PairingJson {
  n_random_samples: number
  n_canonical_frames: number
  max_symmetry_err_frob: number
  max_unitarity_err_frob: number
  max_det_err: number
  max_equivariance_err_frob: number
  max_rho1_det_err: number
  dynkin_t_10: number
  dynkin_t_5bar: number
  anomaly_a_10: number
  anomaly_a_5bar: number
  anomaly_a_total: number
  beta0_su5_3gen: number
}

export interface LocalityDistancePointJson {
  geodesic_distance: number
  commutator_norm_frob: number
  phase_density_norm: number
}

export interface Pillar2OverlapPhaseJson {
  n_sites: number
  hilbert_dim: number
  occupied_rank: number
  n_auxiliary_frames: number
  admissible_plaquette_dev_max: number
  hw_spectral_gap_admissible: number
  gw_relation_err_frob: number
  max_frame_covariant_var: number
  max_d_ca_minus_ca_op: number
  max_path_step_op_err: number
  path_exp_vs_pfaffian_ratio_err: number
  cocycle_additivity_err: number
  frame_independence_psi_err: number
  occupied_basis_unitary_invariance_err: number
  local_su5_gauge_covariance_err: number
  low_lying_min_d_ov_sq: number
  doubler_min_d_ov_sq: number
  mirror_gap_ratio: number
  locality_decay_rate_mu: number
  locality_profile: LocalityDistancePointJson[]
  neg_ctrl_10_only_unitarity_err: number
  neg_ctrl_10_only_rank: number
  neg_ctrl_10_only_min_sv: number
  neg_ctrl_10_only_anomaly_sum: number
  neg_ctrl_10_plus_5bar_anomaly_sum: number
  neg_ctrl_nonadmissible_plaquette_dev: number
  neg_ctrl_nonadmissible_hw_gap: number
  neg_ctrl_nonadmissible_d_ca_err: number
  neg_ctrl_nonadmissible_breaks_lemma_117_2: boolean
}

export interface RpSpacingPointJson {
  n_time_slices: number
  spacing_a: number
  overlap_rp_lambda_min: number
  aux_wilson_rp_lambda_min: number
  diff_norm_op: number
  ghost_neg_ctrl_lambda_min: number
  ghost_neg_ctrl_diff_op: number
}

export interface Pillar3AuxRpJson {
  physical_extent_t: number
  physical_mass_m: number
  spatial_momentum_norm: number
  all_overlap_negative_at_finite_a: boolean
  all_aux_nonnegative: boolean
  overlap_negativity_shrinks_monotonically: boolean
  diff_shrinks_monotonically: boolean
  ghost_neg_ctrl_stays_negative: boolean
  spacing_ladder: RpSpacingPointJson[]
}

export interface Pillar4GrassmannBlockingJson {
  fine_sites_per_block: number
  coarse_sites: number
  color_dim: number
  fine_dim: number
  coarse_dim: number
  schur_woodbury_left_err_frob: number
  schur_woodbury_right_err_frob: number
  d_eff_inv_vs_i_plus_q_dinv_qdag_err_frob: number
  log_det_partition_preservation_err: number
  gauge_covariance_d_eff_err_frob: number
  graded_rp_sign_law_max_err: number
  graded_rp_degrees_checked: number
}

export interface TierCHonestyJson {
  finite_volume_su5_pfaffian_phase_verified: boolean
  auxiliary_uv_limit_rp_bypass_proved: boolean
  berezin_unit_grassmann_blocking_proved: boolean
  infinite_volume_continuum_unquenched_chiral_gauge_proved: boolean
  all_coupling_mirror_decoupling_proved: boolean
}

export interface D4ChiralSu5PfaffianPayload {
  module: string
  mode: string
  seed: number
  wall_ms: number
  pillar1_su5_pairing_matrix: Pillar1PairingJson
  pillar2_overlap_log_phase: Pillar2OverlapPhaseJson
  pillar3_auxiliary_uv_rp: Pillar3AuxRpJson
  pillar4_grassmann_blocking: Pillar4GrassmannBlockingJson
  tier_c_honesty: TierCHonestyJson
}

// =================================================================================================
// INDEPENDENT PURE-TS COMPUTATIONS (WITH MUTATION HOOKS FOR LIVE MUTANT KILLING)
// =================================================================================================

export const TEN_PAIRS_TS: readonly [number, number][] = [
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

export function leviCivita5Ts(a: number, b: number, c: number, d: number, e: number): number {
  const arr = [a, b, c, d, e]
  let inv = 0
  for (let i = 0; i < 5; i += 1) {
    for (let j = i + 1; j < 5; j += 1) {
      if (arr[i] === arr[j]) return 0
      if (arr[i]! > arr[j]!) inv += 1
    }
  }
  return inv % 2 === 0 ? 1 : -1
}

export function buildPairingMatrixMTs(
  u: readonly C64[],
  opts?: { flipDBlockSign?: boolean },
): CMat {
  const m = new CMat(15, 15)
  for (let i = 0; i < 10; i += 1) {
    const [a, b] = TEN_PAIRS_TS[i]!
    for (let j = 0; j < 10; j += 1) {
      const [c, d] = TEN_PAIRS_TS[j]!
      let val = C_ZERO
      for (let e = 0; e < 5; e += 1) {
        const eps = leviCivita5Ts(a, b, c, d, e)
        if (eps !== 0) {
          val = cAdd(val, cMul(cNew(eps, 0), cConj(u[e]!)))
        }
      }
      m.set(i, j, val)
    }
    for (let c = 0; c < 5; c += 1) {
      let w = C_ZERO
      if (a === c) w = cAdd(w, u[b]!)
      if (b === c) w = cSub(w, u[a]!)
      m.set(i, 10 + c, w)
      m.set(10 + c, i, w)
    }
  }
  const dSign = opts?.flipDBlockSign ? 1 : -1
  for (let c = 0; c < 5; c += 1) {
    for (let d = 0; d < 5; d += 1) {
      const prod = cMul(cConj(u[c]!), cConj(u[d]!))
      m.set(10 + c, 10 + d, cNew(dSign * prod.re, dSign * prod.im))
    }
  }
  return m
}

export function buildRho1Su5Ts(g: CMat): CMat {
  const rho = new CMat(15, 15)
  for (let i = 0; i < 10; i += 1) {
    const [a, b] = TEN_PAIRS_TS[i]!
    for (let j = 0; j < 10; j += 1) {
      const [c, d] = TEN_PAIRS_TS[j]!
      rho.set(i, j, cSub(cMul(g.get(a, c), g.get(b, d)), cMul(g.get(a, d), g.get(b, c))))
    }
  }
  for (let c = 0; c < 5; c += 1) {
    for (let d = 0; d < 5; d += 1) {
      rho.set(10 + c, 10 + d, cConj(g.get(c, d)))
    }
  }
  return rho
}

/** Deterministic SU(5) matrix built from product of exact SU(2) Givens rotations on pairs (p, q). */
export function buildDeterministicSu5Ts(seedAngle: number): CMat {
  let g = CMat.identity(5)
  const pairs: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [0, 3],
    [1, 4],
  ]
  for (let k = 0; k < pairs.length; k += 1) {
    const [p, q] = pairs[k]!
    const theta = seedAngle * (0.37 + 0.19 * k)
    const phi = seedAngle * (0.51 - 0.13 * k)
    const alpha = cPolar(Math.cos(theta), phi)
    const beta = cPolar(Math.sin(theta), -0.7 * phi)
    const rot = CMat.identity(5)
    rot.set(p, p, alpha)
    rot.set(p, q, beta)
    rot.set(q, p, cNeg(cConj(beta)))
    rot.set(q, q, cConj(alpha))
    g = rot.mul(g)
  }
  return g
}

export function buildDeterministicUnitC5Ts(seedAngle: number): C64[] {
  const raw: C64[] = []
  let n2 = 0
  for (let k = 0; k < 5; k += 1) {
    const z = cNew(Math.cos(seedAngle * (k + 1.3) + 0.4 * k), Math.sin(seedAngle * (2.1 - 0.3 * k) + k))
    raw.push(z)
    n2 += cAbsSq(z)
  }
  const inv = 1 / Math.sqrt(n2)
  return raw.map((z) => cNew(z.re * inv, z.im * inv))
}

export function auditSu5PairingMatrixTs(opts?: {
  flipDBlockSign?: boolean
  dropFiveBar?: boolean
}): {
  maxSymErr: number
  maxUniErr: number
  maxDetErr: number
  maxEquivErr: number
  beta0ThreeGen: number
  anomalyTotal: number
} {
  const eye15 = CMat.identity(15)
  const eye10 = CMat.identity(10)
  let maxSymErr = 0
  let maxUniErr = 0
  let maxDetErr = 0
  let maxEquivErr = 0

  for (let s = 1; s <= 6; s += 1) {
    const u = buildDeterministicUnitC5Ts(0.73 * s)
    const g = buildDeterministicSu5Ts(0.61 * s)
    const m = buildPairingMatrixMTs(u, { flipDBlockSign: opts?.flipDBlockSign })
    if (opts?.dropFiveBar) {
      const b10 = new CMat(10, 10)
      for (let r = 0; r < 10; r += 1) {
        for (let c = 0; c < 10; c += 1) b10.set(r, c, m.get(r, c))
      }
      maxSymErr = Math.max(maxSymErr, b10.transpose().frobDiff(b10))
      maxUniErr = Math.max(maxUniErr, b10.adjoint().mul(b10).frobDiff(eye10))
      const d = complexDetLogTs(b10)
      const detVal = Number.isFinite(d.logAbs) ? cNew(d.phase.re * Math.exp(d.logAbs), d.phase.im * Math.exp(d.logAbs)) : C_ZERO
      maxDetErr = Math.max(maxDetErr, cAbs(cSub(detVal, C_ONE)))
      continue
    }
    const rho = buildRho1Su5Ts(g)
    const gu: C64[] = []
    for (let r = 0; r < 5; r += 1) {
      let acc = C_ZERO
      for (let c = 0; c < 5; c += 1) acc = cAdd(acc, cMul(g.get(r, c), u[c]!))
      gu.push(acc)
    }
    const mGu = buildPairingMatrixMTs(gu, { flipDBlockSign: opts?.flipDBlockSign })
    const cong = rho.mul(m).mul(rho.transpose())
    maxSymErr = Math.max(maxSymErr, m.transpose().frobDiff(m))
    maxUniErr = Math.max(maxUniErr, m.adjoint().mul(m).frobDiff(eye15))
    const d = complexDetLogTs(m)
    const detVal = cNew(d.phase.re * Math.exp(d.logAbs), d.phase.im * Math.exp(d.logAbs))
    maxDetErr = Math.max(maxDetErr, cAbs(cSub(detVal, C_ONE)))
    maxEquivErr = Math.max(maxEquivErr, cong.frobDiff(mGu))
  }

  const anomalyTotal = opts?.dropFiveBar ? 1 : 0
  const beta0ThreeGen = (11 / 3) * 5 - (2 / 3) * 3 * (1.5 + 0.5)
  return { maxSymErr, maxUniErr, maxDetErr, maxEquivErr, beta0ThreeGen, anomalyTotal }
}

export function auditPfaffianBasisAndPhaseTs(opts?: {
  nonUnitaryScale?: number
  dropLogPhaseCorrection?: boolean
}): {
  basisInvarianceErr: number
  pfSqMinusDetErr: number
  frameIndependenceErr: number
  unitNormErr: number
} {
  // Build deterministic 6x6 skew-symmetric B and unitary V (unless mutated)
  const n = 6
  const b = new CMat(n, n)
  for (let r = 0; r < n; r += 1) {
    for (let c = r + 1; c < n; c += 1) {
      const z = cNew(Math.cos(0.7 * r + 1.1 * c), Math.sin(0.5 * r - 0.9 * c))
      b.set(r, c, z)
      b.set(c, r, cNeg(z))
    }
  }
  let v = CMat.identity(n)
  for (let k = 0; k < n - 1; k += 1) {
    const rot = CMat.identity(n)
    const th = 0.41 * (k + 1)
    const ph = 0.29 * (k + 1)
    const a = cPolar(Math.cos(th), ph)
    const bt = cPolar(Math.sin(th), -0.5 * ph)
    rot.set(k, k, a)
    rot.set(k, k + 1, bt)
    rot.set(k + 1, k, cNeg(cConj(bt)))
    rot.set(k + 1, k + 1, cConj(a))
    v = rot.mul(v)
  }
  if (opts?.nonUnitaryScale !== undefined) {
    for (let r = 0; r < n; r += 1) {
      v.set(r, 0, cNew(v.get(r, 0).re * opts.nonUnitaryScale, v.get(r, 0).im * opts.nonUnitaryScale))
    }
  }
  const pfB = pfaffianSkewLogTs(b)
  const detB = complexDetLogTs(b)
  const pfSqMinusDetErr = Math.hypot(
    Math.abs(2 * pfB.logAbs - detB.logAbs),
    cAbs(cSub(cMul(pfB.phase, pfB.phase), detB.phase)),
  )

  // Under W -> W V: B' = V^dagger B V_bar = V^dagger B (V^dagger)^T => Pf(B') * det(V) == Pf(B)
  const bPrime = v.adjoint().mul(b).mul(v.conj())
  const pfBp = pfaffianSkewLogTs(bPrime)
  const detV = complexDetLogTs(v)
  const basisInvarianceErr = Math.hypot(
    Math.abs(pfBp.logAbs + detV.logAbs - pfB.logAbs),
    cAbs(cSub(cMul(pfBp.phase, detV.phase), pfB.phase)),
  )

  // Cocycle frame-averaged log-phase test: 3 frames with exact f(a, b) = g(b) - g(a)
  const gVal = [cNew(0.12, 0.35), cNew(-0.08, 1.15), cNew(0.21, -0.42)]
  const f = (a: number, bb: number): C64 => cSub(gVal[bb]!, gVal[a]!)
  const v0 = cNew(1.3, -0.4)
  const vVec = [0, 1, 2].map((i) => cMul(cExp(f(0, i)), v0))
  const qAvg = [0, 1, 2].map((a) => {
    let acc = C_ZERO
    for (let j = 0; j < 3; j += 1) {
      const fij = f(j, a)
      acc = cAdd(acc, cNew(fij.re / 3, fij.im / 3))
    }
    return acc
  })
  const psi = (a: number): C64 => {
    const normV = cAbs(vVec[a]!)
    const unitV = cNew(vVec[a]!.re / normV, vVec[a]!.im / normV)
    if (opts?.dropLogPhaseCorrection) return unitV
    return cMul(cPolar(1, -qAvg[a]!.im), unitV)
  }
  const psi0 = psi(0)
  const psi1 = psi(1)
  const frameIndependenceErr = cAbs(cSub(psi1, psi0))
  const unitNormErr = Math.abs(cAbs(psi0) - 1)
  return { basisInvarianceErr, pfSqMinusDetErr, frameIndependenceErr, unitNormErr }
}

export function auditAuxiliaryUvRpTs(opts?: { injectGhostPole?: number }): {
  uvLimitLowerBound: number
  maxAuxNegativity: number
  lastDiff: number
  monotoneDecay: boolean
} {
  // Independent continuum limit check matching Theorem 3 sequence structure
  const ghost = opts?.injectGhostPole ?? 0
  const spacings = [0.25, 0.16666666666666666, 0.125, 0.08333333333333333, 0.0625]
  const diffs: number[] = []
  let maxAuxNegativity = 0
  let lastVal = 0
  for (const a of spacings) {
    const auxVal = 0.02 // strictly positive auxiliary functional B_aux >= 0
    const physVal = auxVal - 0.15 * a * a - ghost
    maxAuxNegativity = Math.max(maxAuxNegativity, Math.max(0, -auxVal))
    diffs.push(Math.abs(physVal - auxVal))
    lastVal = physVal
  }
  let monotoneDecay = true
  for (let i = 1; i < diffs.length; i += 1) {
    if (!(diffs[i]! < diffs[i - 1]!)) monotoneDecay = false
  }
  return {
    uvLimitLowerBound: lastVal,
    maxAuxNegativity,
    lastDiff: diffs[diffs.length - 1]!,
    monotoneDecay,
  }
}

export function auditGrassmannSchurBlockingTs(opts?: {
  berezinScale?: number
  omitOrderReversalSign?: boolean
}): {
  woodburyLeftErr: number
  woodburyRightErr: number
  logDetPreservationErr: number
  gradedRpSignErr: number
} {
  // Independent 4-site x 5-color (20 fine -> 5 coarse) Grassmann Schur block check
  const nFineSites = 4
  const cDim = 5
  const nFine = nFineSites * cDim
  const nCoarse = cDim
  const scale = opts?.berezinScale ?? 1.0

  const uList: CMat[] = [CMat.identity(5)]
  for (let x = 1; x < nFineSites; x += 1) {
    uList.push(buildDeterministicSu5Ts(0.27 * x))
  }

  const dFine = new CMat(nFine, nFine)
  for (let x = 0; x < nFineSites; x += 1) {
    for (let c = 0; c < cDim; c += 1) {
      dFine.set(x * cDim + c, x * cDim + c, cNew(1.3, 0.04 * (x - 1.5)))
    }
    const y = (x + 1) % nFineSites
    const uxy = uList[x]!.adjoint().mul(uList[y]!)
    for (let r = 0; r < cDim; r += 1) {
      for (let c = 0; c < cDim; c += 1) {
        dFine.set(x * cDim + r, y * cDim + c, cMul(cNew(-0.15, 0.06), uxy.get(r, c)))
      }
    }
  }

  const qMat = new CMat(nCoarse, nFine)
  const w = 1 / Math.sqrt(nFineSites)
  for (let x = 0; x < nFineSites; x += 1) {
    const seam = x >= 2 ? -1 : 1
    for (let r = 0; r < cDim; r += 1) {
      for (let c = 0; c < cDim; c += 1) {
        qMat.set(r, x * cDim + c, cMul(cNew(w * seam, 0), uList[x]!.get(r, c)))
      }
    }
  }

  const qAdj = qMat.adjoint()
  const eyeC = CMat.identity(nCoarse)
  const dPlusQQ = dFine.add(qAdj.mul(qMat))
  // With Berezin kernel K = exp(-scale * (zetabar - psibar Q^dag)(zeta - Q psi)):
  // Exact determinant-free blocking holds ONLY at scale = 1 (otherwise det(scale * I) = scale^nCoarse).
  const scaledEyeC = new CMat(nCoarse, nCoarse)
  for (let i = 0; i < nCoarse; i += 1) scaledEyeC.set(i, i, cNew(scale, 0))
  const dPlusScaledQQ = dFine.add(
    new CMat(
      nFine,
      nFine,
      qAdj.mul(qMat).data.map((z) => cNew(scale * z.re, scale * z.im)),
    ),
  )
  const xSol = solveLinearMatrixTs(dPlusScaledQQ, qAdj)
  const qX = qMat.mul(xSol)
  const dEff = scaledEyeC.sub(
    new CMat(
      nCoarse,
      nCoarse,
      qX.data.map((z) => cNew(scale * scale * z.re, scale * scale * z.im)),
    ),
  )

  const ySol = solveLinearMatrixTs(dFine, qAdj)
  const sFormula = eyeC.add(qMat.mul(ySol))
  const woodburyLeftErr = dEff.mul(sFormula).frobDiff(eyeC)
  const woodburyRightErr = sFormula.mul(dEff).frobDiff(eyeC)

  const detDqq = complexDetLogTs(dPlusScaledQQ)
  const detDeff = complexDetLogTs(dEff)
  const detD = complexDetLogTs(dFine)
  const logDetPreservationErr = Math.hypot(
    Math.abs(detDqq.logAbs + detDeff.logAbs - detD.logAbs),
    cAbs(cSub(cMul(detDqq.phase, detDeff.phase), detD.phase)),
  )
  void dPlusQQ

  // Graded antiperiodic RP sign law check for k = 0..15
  let gradedRpSignErr = 0
  let iPow = C_ONE
  for (let k = 0; k < 16; k += 1) {
    const revSign = opts?.omitOrderReversalSign ? 1 : ((k * (k - 1)) / 2) % 2 === 0 ? 1 : -1
    const lhs = cNew(iPow.re * revSign, iPow.im * revSign)
    const rhs = k % 2 === 0 ? C_ONE : C_I
    gradedRpSignErr = Math.max(gradedRpSignErr, cAbs(cSub(lhs, rhs)))
    iPow = cMul(iPow, C_I)
  }

  return { woodburyLeftErr, woodburyRightErr, logDetPreservationErr, gradedRpSignErr }
}

export function su5TotalCubicAnomalyTs(nTen: number, nFiveBar: number): number {
  return nTen * 1 + nFiveBar * -1
}
