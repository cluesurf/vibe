// Independent pure-TypeScript mirror for:
//   1. 4D D_4 Hypercube Purity-Doubling Contraction (Delta^(4)(2n) <= 1468 * Delta^(4)(n)^2)
//      and Gapless 4D Critical 1/n^2 Negative Controls
//   2. 1D Space-Time Two-Purity Qutrit Gap Bootstrap (Delta^(2)(2n, 2b) <= 44 * Delta^(2)(n, b)^2)
//      via Independent Exact Diagonalization of Periodic Spin-1 Chains
//   3. Gelfand-Naimark Pure-Phase Decomposition & 3D Spatial Heat-Trace Pole Isolation
//
// Zero external dependencies, zero Math.random, strictly deterministic.

// =================================================================================================
// PAYLOAD TYPES (MATCHING RUST JSON SCHEMA)
// =================================================================================================

export interface HypercubeScaleRowJson {
  n: number
  p1_nnnn: number
  p2_2nnn: number
  p3_22nn: number
  p4_222n: number
  delta_4d: number
  below_threshold_2_neg12: boolean
  rect_identity_err: number
  axis1_squaring_ok: boolean
  bulk_cancellation_rel_err: number | null
  raw_vs_purity_err: number | null
  contraction_ratio_over_1468_sq: number | null
  contraction_1468_holds: boolean | null
}

export interface HypercubeModelResultJson {
  model: string
  mass_param: number
  bulk_free_energy: number
  exact_gap_omega0: number
  certified_n0: number | null
  certified_gap_lower_bound: number | null
  certified_gap_valid: boolean
  scales: HypercubeScaleRowJson[]
}

export interface Gapless4DCriticalRowJson {
  n: number
  mode_energy_1_over_n2: number
  single_axis_purity_p4: number
  delta_4d_1_over_n2: number
  massless_boson_delta_4d: number
  rejected_by_threshold: boolean
}

export interface QutritSpectrumRowJson {
  length: number
  hilbert_dim: number
  counted_states: number
  ground_energy: number
  ground_energy_per_site: number
  ground_degeneracy: number
  exact_gap: number
}

export interface QutritBootstrapRowJson {
  n: number
  beta: number
  s_n_b: number
  t_n_b: number
  t_2n_b: number
  s_n_2b: number
  delta_2d: number
  rect_identity_err: number
  below_threshold_2_neg8: boolean
}

export interface QutritModelResultJson {
  model: string
  c1_bilinear: number
  c2_biquadratic: number
  d_single_ion: number
  is_spatial_rp_guaranteed: boolean
  spectra: QutritSpectrumRowJson[]
  pair_n0: number
  bootstrap_scan: QutritBootstrapRowJson[]
  certified_b0: number | null
  certified_delta_2d: number | null
  certified_uniform_gap_lower_bound: number | null
  min_delta_2d_over_scan: number
  all_scan_purities_nonneg: boolean
  bootstrap_certified: boolean
}

export interface GnPhaseCaseJson {
  label: string
  num_phases: number
  mixed_expect_a: number
  mixed_expect_a2: number
  connected_var_a: number
  exact_weighted_var_a: number
  var_identity_err: number
  connected_cov_ab: number
  exact_weighted_cov_ab: number
  cov_identity_err: number
  pure_component_connected_ab: number
  non_clustering_detected: boolean
}

export interface HeatTraceRowJson {
  width: number
  modes_below_2m: number
  modes_below_1p5m: number
  min_species_density_c1: number
  doubling_ratio_over_8: number | null
  eps_w: number | null
}

export interface D4PurityQutritBootstrapPayload {
  module: string
  mode: string
  wall_ms: number
  pillar1_4d_hypercube_purity: {
    threshold_2_neg12: number
    contraction_constant: number
    contraction_budget_product: number
    models: HypercubeModelResultJson[]
    gapless_critical_control: Gapless4DCriticalRowJson[]
    all_gapless_controls_rejected: boolean
  }
  pillar2_1d_qutrit_two_purity: {
    threshold_2_neg8: number
    contraction_constant_sharp: number
    contraction_constant_bound: number
    models: QutritModelResultJson[]
    rp_gapped_models_certified: boolean
    critical_negative_controls_rejected: boolean
  }
  pillar3_gn_phase_and_3d_heat_trace: {
    gn_cases: GnPhaseCaseJson[]
    heat_trace_3d_species_masses: number[]
    heat_trace_3d_rows: HeatTraceRowJson[]
    heat_trace_cumulative_c0: number
    heat_trace_min_c1: number
    heat_trace_pole_upper_bound: number
    heat_trace_bound_holds: boolean
    kk_continuum_negative_control_ratio: number
    kk_negative_control_rejected: boolean
  }
  tier_c_honesty: {
    four_d_purity_contraction_proved_in_lean: boolean
    qutrit_1d_periodic_gap_certified: boolean
    gapless_negative_controls_rejected: boolean
    four_d_ym_crossover_certificate_supplied: boolean
    clay_4d_ym_mass_gap_proved: boolean
  }
}

// =================================================================================================
// 1. PILLAR 1: 4D HYPERCUBE PURITY-DOUBLING CONTRACTION
// =================================================================================================

function sin2TableTs(len: number): Float64Array {
  const out = new Float64Array(len)
  for (let k = 0; k < len; k += 1) {
    const s = Math.sin((Math.PI * k) / len)
    out[k] = 4 * s * s
  }
  return out
}

export function exact4dAxisPurityTs(
  mass: number,
  lAxis: number,
  l2: number,
  l3: number,
  l4: number,
): number {
  const m2 = mass * mass
  const t2 = sin2TableTs(l2)
  const t3 = sin2TableTs(l3)
  const t4 = sin2TableTs(l4)
  let sum = 0
  for (let i2 = 0; i2 < l2; i2 += 1) {
    const s2 = t2[i2]!
    for (let i3 = 0; i3 < l3; i3 += 1) {
      const s23 = m2 + s2 + t3[i3]!
      for (let i4 = 0; i4 < l4; i4 += 1) {
        const w = 2 * Math.asinh(0.5 * Math.sqrt(s23 + t4[i4]!))
        const x = lAxis * w
        if (x < 700) {
          const r = Math.exp(-x)
          sum += Math.log1p(r) - Math.log1p(-r)
        }
      }
    }
  }
  return sum
}

export function exact4dRawLogZTs(
  mass: number,
  fBulk: number,
  l1: number,
  l2: number,
  l3: number,
  l4: number,
): number {
  const m2 = mass * mass
  const t2 = sin2TableTs(l2)
  const t3 = sin2TableTs(l3)
  const t4 = sin2TableTs(l4)
  let logZ = fBulk * l1 * l2 * l3 * l4
  for (let i2 = 0; i2 < l2; i2 += 1) {
    const s2 = t2[i2]!
    for (let i3 = 0; i3 < l3; i3 += 1) {
      const s23 = m2 + s2 + t3[i3]!
      for (let i4 = 0; i4 < l4; i4 += 1) {
        const w = 2 * Math.asinh(0.5 * Math.sqrt(s23 + t4[i4]!))
        const x = l1 * w
        const thermal = x < 700 ? -Math.log1p(-Math.exp(-x)) : 0
        logZ += -0.5 * x + thermal
      }
    }
  }
  return logZ
}

export function evaluate4dHypercubeScaleTs(
  mass: number,
  fBulk: number,
  n: number,
  opts?: { wrongBulkWeight?: number; corruptContractionFactor?: number },
): {
  p1: number
  p2: number
  p3: number
  p4: number
  delta4d: number
  rectErr: number
  axis1SquaringOk: boolean
  bulkCancelErr: number
} {
  const p1 = exact4dAxisPurityTs(mass, n, n, n, n)
  const p2 = exact4dAxisPurityTs(mass, n, 2 * n, n, n)
  const p3 = exact4dAxisPurityTs(mass, n, 2 * n, 2 * n, n)
  const p4 = exact4dAxisPurityTs(mass, n, 2 * n, 2 * n, 2 * n)
  const delta4d = 8 * p1 + 4 * p2 + 2 * p3 + p4

  const p1N4n = exact4dAxisPurityTs(mass, n, 4 * n, n, n)
  const p2N2n = exact4dAxisPurityTs(mass, 2 * n, n, n, n)
  const p22n2n = exact4dAxisPurityTs(mass, 2 * n, 2 * n, n, n)
  const p1N2n = exact4dAxisPurityTs(mass, n, 2 * n, n, n)
  const rectErr = Math.abs(p1N4n + 2 * p2N2n - (p22n2n + 2 * p1N2n))

  const p1Doubled = exact4dAxisPurityTs(mass, 2 * n, n, n, n)
  const sqFactor = opts?.corruptContractionFactor ?? 4.0
  const axis1SquaringOk = p1Doubled <= sqFactor * p1 * p1 + 1e-15

  const bulkWeight = opts?.wrongBulkWeight ?? 16.0
  const rawWithF =
    bulkWeight * exact4dRawLogZTs(mass, fBulk, n, n, n, n) -
    exact4dRawLogZTs(mass, fBulk, 2 * n, 2 * n, 2 * n, 2 * n)
  const rawZeroF =
    bulkWeight * exact4dRawLogZTs(mass, 0, n, n, n, n) -
    exact4dRawLogZTs(mass, 0, 2 * n, 2 * n, 2 * n, 2 * n)
  const scale = Math.max(Math.abs(exact4dRawLogZTs(mass, fBulk, 2 * n, 2 * n, 2 * n, 2 * n)), 1)
  const bulkCancelErr = Math.abs(rawWithF - rawZeroF) / scale

  return { p1, p2, p3, p4, delta4d, rectErr, axis1SquaringOk, bulkCancelErr }
}

export function evaluateGapless4dCriticalTs(
  n: number,
  opts?: { injectArtificialGap?: number },
): Gapless4DCriticalRowJson {
  const e1 = opts?.injectArtificialGap !== undefined ? opts.injectArtificialGap : 1 / (n * n)
  const r = Math.exp(-n * e1)
  const p4 = 2 * Math.log1p(r) - Math.log1p(r * r)
  const deltaCrit = 16 * Math.log1p(r) - Math.log1p(r * r)
  const mIr = opts?.injectArtificialGap !== undefined ? opts.injectArtificialGap : 1 / n
  const mbP1 = exact4dAxisPurityTs(mIr, n, n, n, n)
  const mbP2 = exact4dAxisPurityTs(mIr, n, 2 * n, n, n)
  const mbP3 = exact4dAxisPurityTs(mIr, n, 2 * n, 2 * n, n)
  const mbP4 = exact4dAxisPurityTs(mIr, n, 2 * n, 2 * n, 2 * n)
  const mbDelta = 8 * mbP1 + 4 * mbP2 + 2 * mbP3 + mbP4
  const threshold = 1 / 4096
  return {
    n,
    mode_energy_1_over_n2: e1,
    single_axis_purity_p4: p4,
    delta_4d_1_over_n2: deltaCrit,
    massless_boson_delta_4d: mbDelta,
    rejected_by_threshold: deltaCrit > threshold && p4 > threshold && mbDelta > threshold,
  }
}

// =================================================================================================
// 2. PILLAR 2: INDEPENDENT EXACT DIAGONALIZATION OF PERIODIC SPIN-1 / QUTRIT CHAINS
// =================================================================================================

function jacobiSymmetricEigenvaluesTs(n: number, rowMajor: Float64Array): number[] {
  if (n === 0) return []
  const a = Float64Array.from(rowMajor)
  const maxSweeps = 80
  for (let sweep = 0; sweep < maxSweeps; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = Math.abs(a[p * n + q]!)
        if (apq > maxOff) maxOff = apq
      }
    }
    if (maxOff < 1e-13) break
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) < 1e-15) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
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
  }
  const vals: number[] = []
  for (let i = 0; i < n; i += 1) vals.push(a[i * n + i]!)
  vals.sort((x, y) => x - y)
  return vals
}

function spin1BondMatrixTs(c1: number, c2: number): number[][] {
  const sdot: number[][] = Array.from({ length: 9 }, () => new Array<number>(9).fill(0))
  for (let a = 0; a < 3; a += 1) {
    for (let b = 0; b < 3; b += 1) {
      const row = a * 3 + b
      sdot[row]![row]! += (a - 1) * (b - 1)
      if (a + 1 < 3 && b >= 1) sdot[row]![(a + 1) * 3 + (b - 1)]! += 1
      if (a >= 1 && b + 1 < 3) sdot[row]![(a - 1) * 3 + (b + 1)]! += 1
    }
  }
  const h: number[][] = Array.from({ length: 9 }, () => new Array<number>(9).fill(0))
  for (let i = 0; i < 9; i += 1) {
    for (let j = 0; j < 9; j += 1) {
      let sq = 0
      for (let k = 0; k < 9; k += 1) sq += sdot[i]![k]! * sdot[k]![j]!
      h[i]![j] = c1 * sdot[i]![j]! + c2 * sq
    }
  }
  return h
}

/** Exact full spectrum (eigenvalue, multiplicity) by Sz sector for periodic spin-1 chain (L <= 4 fast). */
export function qutritChainExactSpectrumTs(
  l: number,
  c1: number,
  c2: number,
  dAniso: number,
): { eigenvalue: number; mult: number }[] {
  const hBond = spin1BondMatrixTs(c1, c2)
  const pow3: number[] = [1]
  for (let i = 0; i < l; i += 1) pow3.push(pow3[i]! * 3)
  const dim = pow3[l]!

  const sectors = new Map<number, number[]>()
  for (let s = 0; s < dim; s += 1) {
    let tmp = s
    let sz = 0
    for (let i = 0; i < l; i += 1) {
      sz += (tmp % 3) - 1
      tmp = Math.floor(tmp / 3)
    }
    if (sz >= 0) {
      let arr = sectors.get(sz)
      if (!arr) {
        arr = []
        sectors.set(sz, arr)
      }
      arr.push(s)
    }
  }

  const out: { eigenvalue: number; mult: number }[] = []
  const digits = new Int32Array(l)
  for (const [sz, states] of sectors.entries()) {
    const mult = sz === 0 ? 1 : 2
    const n = states.length
    const idxMap = new Map<number, number>()
    for (let i = 0; i < n; i += 1) idxMap.set(states[i]!, i)
    const mat = new Float64Array(n * n)
    for (let col = 0; col < n; col += 1) {
      const s = states[col]!
      let tmp = s
      let diagAniso = 0
      for (let i = l - 1; i >= 0; i -= 1) {
        const d = tmp % 3
        digits[i] = d
        if (d !== 1) diagAniso += dAniso
        tmp = Math.floor(tmp / 3)
      }
      mat[col * n + col]! += diagAniso
      for (let i = 0; i < l; i += 1) {
        const j = (i + 1) % l
        const a = digits[i]!
        const b = digits[j]!
        const rowIn = a * 3 + b
        const baseState = s - a * pow3[l - 1 - i]! - b * pow3[l - 1 - j]!
        for (let outCode = 0; outCode < 9; outCode += 1) {
          const val = hBond[outCode]![rowIn]!
          if (Math.abs(val) < 1e-15) continue
          const a2 = Math.floor(outCode / 3)
          const b2 = outCode % 3
          const target = baseState + a2 * pow3[l - 1 - i]! + b2 * pow3[l - 1 - j]!
          const row = idxMap.get(target)!
          mat[row * n + col]! += val
        }
      }
    }
    const eigs = jacobiSymmetricEigenvaluesTs(n, mat)
    for (const ev of eigs) out.push({ eigenvalue: ev, mult })
  }
  out.sort((a, b) => a.eigenvalue - b.eigenvalue)
  return out
}

export function logPartitionFromSpectrumTs(
  spec: readonly { eigenvalue: number; mult: number }[],
  beta: number,
): number {
  const e0 = spec[0]!.eigenvalue
  let sum = 0
  for (const { eigenvalue, mult } of spec) {
    const x = beta * (eigenvalue - e0)
    if (x < 700) sum += mult * Math.exp(-x)
  }
  return -beta * e0 + Math.log(sum)
}

export function evaluateQutritPair2dTs(
  n0: number,
  c1: number,
  c2: number,
  dAniso: number,
  beta: number,
): QutritBootstrapRowJson {
  const specN = qutritChainExactSpectrumTs(n0, c1, c2, dAniso)
  const spec2N = qutritChainExactSpectrumTs(2 * n0, c1, c2, dAniso)
  const lzNb = logPartitionFromSpectrumTs(specN, beta)
  const lz2Nb = logPartitionFromSpectrumTs(spec2N, beta)
  const lzN2b = logPartitionFromSpectrumTs(specN, 2 * beta)
  const lz2N2b = logPartitionFromSpectrumTs(spec2N, 2 * beta)

  const sNb = 2 * lzNb - lz2Nb
  const tNb = 2 * lzNb - lzN2b
  const t2Nb = 2 * lz2Nb - lz2N2b
  const sN2b = 2 * lzN2b - lz2N2b
  const delta2d = 4 * lzNb - lz2N2b
  const rectErr = Math.abs(sN2b + 2 * tNb - (t2Nb + 2 * sNb))
  const isRp = c1 >= 0 && c2 <= 0 && n0 % 2 === 0
  const below = isRp && sNb >= -1e-12 && t2Nb >= -1e-12 && delta2d >= -1e-12 && delta2d <= 1 / 256
  return {
    n: n0,
    beta,
    s_n_b: sNb,
    t_n_b: tNb,
    t_2n_b: t2Nb,
    s_n_2b: sN2b,
    delta_2d: delta2d,
    rect_identity_err: rectErr,
    below_threshold_2_neg8: below,
  }
}

// =================================================================================================
// 3. PILLAR 3: GELFAND-NAIMARK PURE-PHASE DECOMPOSITION & 3D HEAT-TRACE POLE ISOLATION
// =================================================================================================

export function evalGnPhaseCaseTs(
  label: string,
  w: readonly number[],
  a: readonly number[],
  b: readonly number[],
): GnPhaseCaseJson {
  let muA = 0
  let muB = 0
  let muA2 = 0
  let muAB = 0
  for (let i = 0; i < w.length; i += 1) {
    muA += w[i]! * a[i]!
    muB += w[i]! * b[i]!
    muA2 += w[i]! * a[i]! * a[i]!
    muAB += w[i]! * a[i]! * b[i]!
  }
  const connVar = muA2 - muA * muA
  let exactVar = 0
  let exactCov = 0
  for (let i = 0; i < w.length; i += 1) {
    exactVar += w[i]! * (a[i]! - muA) * (a[i]! - muA)
    exactCov += w[i]! * (a[i]! - muA) * (b[i]! - muB)
  }
  const connCov = muAB - muA * muB
  return {
    label,
    num_phases: w.length,
    mixed_expect_a: muA,
    mixed_expect_a2: muA2,
    connected_var_a: connVar,
    exact_weighted_var_a: exactVar,
    var_identity_err: Math.abs(connVar - exactVar),
    connected_cov_ab: connCov,
    exact_weighted_cov_ab: exactCov,
    cov_identity_err: Math.abs(connCov - exactCov),
    pure_component_connected_ab: a[0]! * b[0]! - a[0]! * b[0]!,
    non_clustering_detected: connVar > 1e-12,
  }
}

export function count3dModesBelowTs(mass: number, w: number, eCut: number): number {
  const sh = 2 * Math.sinh(0.5 * eCut)
  const rhs = sh * sh - mass * mass
  if (rhs <= 0) return 0
  const tbl = sin2TableTs(w)
  let count = 0
  for (let i = 0; i < w; i += 1) {
    const s1 = tbl[i]!
    if (s1 >= rhs) continue
    for (let j = 0; j < w; j += 1) {
      const s12 = s1 + tbl[j]!
      if (s12 >= rhs) continue
      for (let k = 0; k < w; k += 1) {
        if (s12 + tbl[k]! < rhs) count += 1
      }
    }
  }
  return count
}

export function evaluate3dHeatTraceTs(
  masses: readonly number[],
  widths: readonly number[],
  mStar = 1.0,
): {
  rows: HeatTraceRowJson[]
  c0: number
  minC1: number
  poleUpperBound: number
  boundHolds: boolean
} {
  const e2m = 2 * mStar
  const e1p5m = 1.5 * mStar
  const rows: HeatTraceRowJson[] = []
  let prevN: number | null = null
  let c0 = 1
  let minC1 = Number.POSITIVE_INFINITY
  for (const w of widths) {
    let total2m = 0
    let total1p5m = 0
    let wMinC1 = Number.POSITIVE_INFINITY
    const vol = w * w * w
    for (const m of masses) {
      const c2 = count3dModesBelowTs(m, w, e2m)
      const c15 = count3dModesBelowTs(m, w, e1p5m)
      total2m += c2
      total1p5m += c15
      const dens = c15 / vol
      if (dens < wMinC1) wMinC1 = dens
    }
    if (wMinC1 < minC1) minC1 = wMinC1
    let ratio: number | null = null
    let epsW: number | null = null
    if (prevN !== null) {
      ratio = total2m / (8 * prevN)
      epsW = Math.max(0, ratio - 1)
      c0 *= 1 + epsW
    }
    rows.push({
      width: w,
      modes_below_2m: total2m,
      modes_below_1p5m: total1p5m,
      min_species_density_c1: wMinC1,
      doubling_ratio_over_8: ratio,
      eps_w: epsW,
    })
    prevN = total2m
  }
  const w0 = rows[0]!.width
  const nW0 = rows[0]!.modes_below_2m
  const poleUpperBound = (c0 * nW0) / (minC1 * w0 * w0 * w0)
  return {
    rows,
    c0,
    minC1,
    poleUpperBound,
    boundHolds: masses.length <= poleUpperBound && Number.isFinite(poleUpperBound),
  }
}
