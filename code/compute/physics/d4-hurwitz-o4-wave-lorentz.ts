// Independent pure-TypeScript mirror for:
//   1. Hurwitz Norm-5 (S_5) Inclined Blocking, Index-25 D_4 Sublattice, Mod-5 Irrational Rotation & S^3 Covering
//   2. Collinear Axis-Spectral Stress-Flux Vanishing & W(F_4) Coordinate-Reflection Tensor Averaging
//   3. Curved-Sheet Transverse Hessian (D_4 vs Z^4) & Symmetric-Hyperbolic Conserved Tensor A_0 = chi chi*
//   4. Coupled Asynchronous A_4 Unitary Frame Locking on 128-Site 4D D_4 Torus Past sigma_c = 0.1131
//
// Zero external dependencies, zero Math.random, 100% deterministic.

export interface CoveringDepthRowJson {
  depth: number
  orbit_size: number
  s5_covering_radius: number
  wf4_2t_floor: number
  wf4_full_1152_floor: number
  beats_wf4_2t_floor: boolean
  beats_wf4_full_floor: boolean
}

export interface HurwitzS5AuditJson {
  q5_generators: [number, number, number, number][]
  m_q5_det: number
  m_q5_orthogonality_err: number
  d4_parity_preserved_count: number
  d4_parity_total_checked: number
  d4_sublattice_index: number
  nonperiodic_steps_checked: number
  min_r5_power_dist_to_identity: number
  mod5_nonzero_imag_all_verified: boolean
  dyadic_coprime_5_2: boolean
  right_action_det: number
  noncommutativity_i_j_norm: number
  wf4_2t_covering_radius_exact: number
  wf4_full_1152_covering_radius: number
  covering_radius_ladder: CoveringDepthRowJson[]
}

export interface CollinearStressFluxRowJson {
  radius_r: number
  gapless_shell_flux_bound: number
  wf4_averaged_antisym_defect: number
}

export interface MomentumShellRowJson {
  ka: number
  d4_omega_aniso_rel: number
  z4_omega_aniso_rel: number
  d4_min_transverse_eig_g: number
  z4_min_transverse_eig_g: number
  d4_min_transverse_eig_omega: number
  z4_min_transverse_eig_omega: number
  d4_transverse_spread_ratio: number
  z4_transverse_spread_ratio: number
  d4_analytic_lower_bound_g: number
  d4_strictly_convex: boolean
  z4_strictly_convex: boolean
}

export interface WavePacketA0AuditJson {
  d4_sites: number
  spinor_dim: number
  time_steps: number
  dt: number
  hamiltonian_hermiticity_err: number
  a0_hermiticity_err_max: number
  a0_min_eigenvalue: number
  a0_max_eigenvalue: number
  initial_norm_sq: number
  max_norm_sq_drift: number
  initial_a0_energy: number
  max_a0_energy_drift: number
  min_mode_a0_expectation: number
  all_psd_verified: boolean
}

export interface CurvedSheetHessianAndWaveAuditJson {
  shells: MomentumShellRowJson[]
  d4_aniso_loglog_slope: number
  z4_aniso_loglog_slope: number
  d4_strict_convex_cap_ka: number
  z4_strict_convex_cap_ka: number
  z4_pinch_ka_exact: number
  d4_min_g_at_z4_pinch: number
  z4_min_g_at_z4_pinch: number
  wave_packet_a0: WavePacketA0AuditJson
}

export interface JitterSweepRowJson {
  sigma: number
  analytic_uncoupled_floor: number
  analytic_linear_coupled_floor: number
  uncoupled_mean_quad_var: number
  coupled_mean_quad_var: number
  suppression_gain: number
  max_local_conservation_err: number
  uncoupled_passes_target: boolean
  coupled_passes_target: boolean
}

export interface CoupledA4LorentzAuditJson {
  d4_sites: number
  degree: number
  t_horizon: number
  eps_target: number
  kappa_coupling: number
  laplacian_spectral_gap_mu2: number
  laplacian_max_eig: number
  linear_variance_contraction_factor: number
  sigma_c_uncoupled_exact: number
  sigma_c_coupled_measured: number
  sigma_c_extension_ratio: number
  fixed_frame_quad_norm_sq: number
  fixed_frame_crab_violation_ratio: number
  high_jitter_sigma_060_coupled_var: number
  high_jitter_sigma_060_honest_breakdown: boolean
  sweep: JitterSweepRowJson[]
}

export interface TierCHonestyFlagsJson {
  fixed_clock_u0_violates_lorentz_1loop: boolean
  spontaneous_a4_nucleation_without_recoil_proved: boolean
  euclidean_o4_closes_high_jitter_phase_slip: boolean
  collinear_ward_requires_mass_gap: boolean
}

export interface D4HurwitzO4WaveLorentzPayload {
  module: string
  mode: string
  wall_ms: number
  pillar1_hurwitz_s5_o4: HurwitzS5AuditJson
  pillar2_collinear_stress_flux: CollinearStressFluxRowJson[]
  pillar3_curved_sheet_hessian_and_wave: CurvedSheetHessianAndWaveAuditJson
  pillar4_coupled_a4_lorentz: CoupledA4LorentzAuditJson
  tier_c_honesty: TierCHonestyFlagsJson
}

export type Vec4 = [number, number, number, number]

export function d4PosRoots12Ts(): Vec4[] {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const sj of [-1, 1]) {
        const v: Vec4 = [0, 0, 0, 0]
        v[i] = 1
        v[j] = sj
        out.push(v)
      }
    }
  }
  return out
}

export function d4Roots24Ts(): Vec4[] {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: Vec4 = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          out.push(v)
        }
      }
    }
  }
  return out
}

// =================================================================================================
// 1. HURWITZ NORM-5 SUBLATTICE & IRRATIONAL ROTATION MIRROR
// =================================================================================================

export interface HurwitzCheckOptions {
  a?: number
  b?: number
  breakParityEntry?: number
  useFinite2TOnly?: boolean
}

export interface HurwitzCheckResult {
  det: number
  orthErr: number
  parityPreserved: boolean
  mod5AllNonzero: boolean
  minDistToIdentity: number
  wf42TExactFloor: number
  s5Depth3CoveringRadius: number
}

function quatMul(p: Vec4, q: Vec4): Vec4 {
  return [
    p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
    p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
    p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
    p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0],
  ]
}

function quatNorm(q: Vec4): Vec4 {
  const n = Math.hypot(q[0], q[1], q[2], q[3])
  return n === 0 ? [1, 0, 0, 0] : [q[0] / n, q[1] / n, q[2] / n, q[3] / n]
}

function hurwitz2T24Ts(): Vec4[] {
  const out: Vec4[] = []
  for (const s of [1, -1]) {
    out.push([s, 0, 0, 0], [0, s, 0, 0], [0, 0, s, 0], [0, 0, 0, s])
  }
  for (const sw of [-0.5, 0.5]) {
    for (const sx of [-0.5, 0.5]) {
      for (const sy of [-0.5, 0.5]) {
        for (const sz of [-0.5, 0.5]) {
          out.push([sw, sx, sy, sz])
        }
      }
    }
  }
  return out
}

export function evaluateHurwitzS5Ts(opts: HurwitzCheckOptions = {}): HurwitzCheckResult {
  const a = opts.a ?? 1
  const b = opts.b ?? 2
  const deltaEntry = opts.breakParityEntry ?? 0
  const m = [
    [a, -b + deltaEntry, 0, 0],
    [b, a, 0, 0],
    [0, 0, a, -b],
    [0, 0, b, a],
  ]
  const block1Det = m[0]![0]! * m[1]![1]! - m[0]![1]! * m[1]![0]!
  const block2Det = m[2]![2]! * m[3]![3]! - m[2]![3]! * m[3]![2]!
  const det = block1Det * block2Det
  const normSq = a * a + b * b

  let orthErr = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      let s = 0
      for (let k = 0; k < 4; k += 1) {
        s += m[k]![i]! * m[k]![j]!
      }
      const target = i === j ? 1 : 0
      orthErr = Math.max(orthErr, Math.abs(s / normSq - target))
    }
  }

  let parityPreserved = true
  for (const r of d4Roots24Ts()) {
    const y0 = m[0]![0]! * r[0] + m[0]![1]! * r[1] + m[0]![2]! * r[2] + m[0]![3]! * r[3]
    const y1 = m[1]![0]! * r[0] + m[1]![1]! * r[1] + m[1]![2]! * r[2] + m[1]![3]! * r[3]
    const y2 = m[2]![0]! * r[0] + m[2]![1]! * r[1] + m[2]![2]! * r[2] + m[2]![3]! * r[3]
    const y3 = m[3]![0]! * r[0] + m[3]![1]! * r[1] + m[3]![2]! * r[2] + m[3]![3]! * r[3]
    if (((y0 + y1 + y2 + y3) % 2 + 2) % 2 !== 0) {
      parityPreserved = false
    }
  }

  // Exact mod-5 check of (-3 + 4i)^n and power distance of R^n to I_4 through n = 500
  const qGen = quatNorm([a, b, 0, 0])
  let cur: Vec4 = [1, 0, 0, 0]
  let minDist = Infinity
  let ra = 1
  let rb = 0
  const sqRe = a * a - b * b
  const sqIm = 2 * a * b
  let mod5AllNonzero = true
  for (let n = 1; n <= 500; n += 1) {
    cur = quatNorm(quatMul(cur, qGen))
    const d = Math.hypot(cur[0] - 1, cur[1], cur[2], cur[3])
    if (d < minDist) minDist = d
    const na = ((sqRe * ra - sqIm * rb) % 5 + 5) % 5
    const nb = ((sqIm * ra + sqRe * rb) % 5 + 5) % 5
    ra = na
    rb = nb
    if (rb === 0) mod5AllNonzero = false
  }

  const testPts: Vec4[] = d4Roots24Ts().map((r) => [
    r[0] * Math.SQRT1_2,
    r[1] * Math.SQRT1_2,
    r[2] * Math.SQRT1_2,
    r[3] * Math.SQRT1_2,
  ])
  let orbit: Vec4[]
  if (opts.useFinite2TOnly) {
    orbit = hurwitz2T24Ts()
  } else {
    const gens: Vec4[] = [
      quatNorm([a, b, 0, 0]),
      quatNorm([a, 0, b, 0]),
      quatNorm([a, 0, 0, b]),
      quatNorm([a, -b, 0, 0]),
      quatNorm([a, 0, -b, 0]),
      quatNorm([a, 0, 0, -b]),
    ]
    const seen = new Map<string, Vec4>()
    const id: Vec4 = [1, 0, 0, 0]
    seen.set('1000000000,0,0,0', id)
    let frontier: Vec4[] = [id]
    for (let depth = 1; depth <= 3; depth += 1) {
      const next: Vec4[] = []
      for (const q of frontier) {
        for (const g of gens) {
          const p = quatNorm(quatMul(g, q))
          const key = p.map((x) => Math.round(x * 1e9)).join(',')
          if (!seen.has(key)) {
            seen.set(key, p)
            next.push(p)
          }
        }
      }
      frontier = next
    }
    orbit = Array.from(seen.values())
  }

  let worst = 0
  for (const p of testPts) {
    let best = Infinity
    for (const o of orbit) {
      const d = Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2], p[3] - o[3])
      if (d < best) best = d
    }
    if (best > worst) worst = best
  }

  return {
    det,
    orthErr,
    parityPreserved,
    mod5AllNonzero,
    minDistToIdentity: minDist,
    wf42TExactFloor: Math.sqrt(2 - Math.SQRT2),
    s5Depth3CoveringRadius: worst,
  }
}

// =================================================================================================
// 2. COLLINEAR STRESS-FLUX & W(F_4) REFLECTION AVERAGING MIRROR
// =================================================================================================

export function evaluateWf4ReflectionAvgTs(skipReflectionAvg = false): number {
  const raw = [
    [1.3, 0.72, -0.41, 0.29],
    [-0.55, 0.9, 0.63, -0.18],
    [0.44, -0.27, 1.15, 0.51],
    [-0.31, 0.19, -0.48, 0.85],
  ]
  let t: number[][]
  if (skipReflectionAvg) {
    t = raw
  } else {
    t = Array.from({ length: 4 }, () => [0, 0, 0, 0])
    for (let mask = 0; mask < 16; mask += 1) {
      const s = [
        (mask & 1) !== 0 ? -1 : 1,
        (mask & 2) !== 0 ? -1 : 1,
        (mask & 4) !== 0 ? -1 : 1,
        (mask & 8) !== 0 ? -1 : 1,
      ]
      for (let mu = 0; mu < 4; mu += 1) {
        for (let nu = 0; nu < 4; nu += 1) {
          t[mu]![nu]! += (s[mu]! * raw[mu]![nu]! * s[nu]!) / 16
        }
      }
    }
  }
  let maxAntisym = 0
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = 0; nu < 4; nu += 1) {
      maxAntisym = Math.max(maxAntisym, Math.abs(t[mu]![nu]! - t[nu]![mu]!))
    }
  }
  return maxAntisym
}

// =================================================================================================
// 3. CURVED-SHEET TRANSVERSE HESSIAN & CONSERVED A_0 = chi chi* MIRROR
// =================================================================================================

export function evaluateDispersionHessianAtPinchTs(useZ4 = false, ka = Math.PI * Math.SQRT1_2): number {
  const k: Vec4 = [ka * Math.SQRT1_2, ka * Math.SQRT1_2, 0, 0]
  const v: Vec4 = [Math.SQRT1_2, -Math.SQRT1_2, 0, 0]
  if (useZ4) {
    let val = 0
    for (let mu = 0; mu < 4; mu += 1) {
      val += 2 * v[mu]! * v[mu]! * Math.cos(k[mu]!)
    }
    return val
  }
  const posRoots = d4PosRoots12Ts()
  let val = 0
  for (const r of posRoots) {
    const dv = r[0] * v[0] + r[1] * v[1] + r[2] * v[2] + r[3] * v[3]
    const dk = r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3]
    val += (dv * dv * Math.cos(dk)) / 3
  }
  return val
}

export function evaluateConservedA0PsdTs(corruptIndefiniteShift = 0): {
  hermErr: number
  minQuadraticForm: number
  traceNorm: number
} {
  // Normalized complex 4-spinor chi = [0.6 + 0.2i, -0.3 + 0.4i, 0.5 - 0.1i, 0.2 + 0.2i] / norm
  const rawRe = [0.6, -0.3, 0.5, 0.2]
  const rawIm = [0.2, 0.4, -0.1, 0.2]
  const n = Math.sqrt(rawRe.reduce((s, r, i) => s + r * r + rawIm[i]! * rawIm[i]!, 0))
  const cRe = rawRe.map((x) => x / n)
  const cIm = rawIm.map((x) => x / n)

  // A_0[a][b] = chi_a * conj(chi_b) - corruptIndefiniteShift * delta_{a,3} * delta_{b,3}
  const aRe: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const aIm: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let a = 0; a < 4; a += 1) {
    for (let b = 0; b < 4; b += 1) {
      aRe[a]![b] = cRe[a]! * cRe[b]! + cIm[a]! * cIm[b]! - (a === 3 && b === 3 ? corruptIndefiniteShift : 0)
      aIm[a]![b] = cIm[a]! * cRe[b]! - cRe[a]! * cIm[b]!
    }
  }
  let hermErr = 0
  let traceNorm = 0
  for (let a = 0; a < 4; a += 1) {
    traceNorm += aRe[a]![a]!
    for (let b = 0; b < 4; b += 1) {
      hermErr = Math.max(hermErr, Math.hypot(aRe[a]![b]! - aRe[b]![a]!, aIm[a]![b]! + aIm[b]![a]!))
    }
  }

  // Evaluate v^* A_0 v across basis vectors and orthogonal probes (including e_3 where shift hits).
  const probes: [number[], number[]][] = [
    [[1, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 1, 0], [0, 0, 0, 0]],
    [[0, 0, 0, 1], [0, 0, 0, 0]],
    [[cRe[1]!, -cRe[0]!, 0, 0], [-cIm[1]!, cIm[0]!, 0, 0]],
    [[0, 0, cRe[3]!, -cRe[2]!], [0, 0, -cIm[3]!, cIm[2]!]],
  ]
  let minQuad = Infinity
  for (const [vRe, vIm] of probes) {
    let qRe = 0
    for (let a = 0; a < 4; a += 1) {
      for (let b = 0; b < 4; b += 1) {
        // conj(v_a) * A_ab * v_b
        const tRe = aRe[a]![b]! * vRe[b]! - aIm[a]![b]! * vIm[b]!
        const tIm = aRe[a]![b]! * vIm[b]! + aIm[a]![b]! * vRe[b]!
        qRe += vRe[a]! * tRe + vIm[a]! * tIm
      }
    }
    if (qRe < minQuad) minQuad = qRe
  }

  return { hermErr, minQuadraticForm: minQuad, traceNorm }
}

// =================================================================================================
// 4. COUPLED ASYNCHRONOUS A_4 LORENTZ LOCKING MIRROR
// =================================================================================================

export function d4CouplingFactorTs(kappa: number): number {
  return (1 - 24 * kappa) ** 2 + 24 * kappa * kappa
}

export function sigmaCUncoupledExactTs(tHorizon = 96, epsTarget = 1e-4): number {
  return Math.sqrt((4 * tHorizon * epsTarget) / 3)
}

export function buildD4Torus128AdjTs(): number[][] {
  const l = 4
  const coords: Vec4[] = []
  const idxMap = new Map<string, number>()
  for (let x0 = 0; x0 < l; x0 += 1) {
    for (let x1 = 0; x1 < l; x1 += 1) {
      for (let x2 = 0; x2 < l; x2 += 1) {
        for (let x3 = 0; x3 < l; x3 += 1) {
          if ((x0 + x1 + x2 + x3) % 2 === 0) {
            const id = coords.length
            coords.push([x0, x1, x2, x3])
            idxMap.set(`${x0},${x1},${x2},${x3}`, id)
          }
        }
      }
    }
  }
  const roots = d4Roots24Ts()
  const adj: number[][] = Array.from({ length: 128 }, () => [])
  for (let i = 0; i < 128; i += 1) {
    const c = coords[i]!
    for (const r of roots) {
      const n0 = ((c[0] + r[0]) % l + l) % l
      const n1 = ((c[1] + r[1]) % l + l) % l
      const n2 = ((c[2] + r[2]) % l + l) % l
      const n3 = ((c[3] + r[3]) % l + l) % l
      adj[i]!.push(idxMap.get(`${n0},${n1},${n2},${n3}`)!)
    }
  }
  return adj
}

function splitMix64Next(state: { v: bigint }): number {
  state.v = (state.v + 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn
  let z = state.v
  z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn
  z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn
  z = z ^ (z >> 31n)
  return Number(z >> 11n) / 9007199254740992
}

export function evaluateCoupledA4JitterTs(
  sigma: number,
  kappa = 1 / 25,
  tHorizon = 96,
  nTrials = 6,
): {
  uncoupledMeanQuadVar: number
  coupledMeanQuadVar: number
  maxConservationErr: number
  suppressionGain: number
} {
  const adj = buildD4Torus128AdjTs()
  const posRoots = d4PosRoots12Ts()
  const quads = posRoots.map((r) => {
    const u = r.map((x) => x * Math.SQRT1_2)
    return Array.from({ length: 4 }, (_, i) =>
      Array.from({ length: 4 }, (_, j) => u[i]! * u[j]! - (i === j ? 0.25 : 0)),
    )
  })
  const halfWidth = Math.sqrt(3) * sigma
  const rng = { v: 0xa4a4128000000077n }
  const xi = new Float64Array(128)
  const delta = new Float64Array(128)

  let uncSum = 0
  let cplSum = 0
  let maxConsErr = 0

  for (let trial = 0; trial < nTrials; trial += 1) {
    const uncAcc = Array.from({ length: 128 }, () => new Float64Array(16))
    const cplAcc = Array.from({ length: 128 }, () => new Float64Array(16))
    for (let t = 0; t < tHorizon; t += 1) {
      const qf = quads[(t + trial) % 12]!
      let sumXi = 0
      for (let x = 0; x < 128; x += 1) {
        const u = 2 * splitMix64Next(rng) - 1
        xi[x] = halfWidth * u
        sumXi += xi[x]!
      }
      let sumDelta = 0
      for (let x = 0; x < 128; x += 1) {
        let torque = 0
        for (const y of adj[x]!) {
          torque += Math.sin(Math.PI * (xi[y]! - xi[x]!))
        }
        delta[x] = xi[x]! + (kappa / Math.PI) * torque
        sumDelta += delta[x]!
      }
      maxConsErr = Math.max(maxConsErr, Math.abs(sumDelta - sumXi))
      for (let x = 0; x < 128; x += 1) {
        const wu = 1 + xi[x]!
        const wc = 1 + delta[x]!
        const ua = uncAcc[x]!
        const ca = cplAcc[x]!
        for (let i = 0; i < 4; i += 1) {
          for (let j = 0; j < 4; j += 1) {
            const qv = qf[i]![j]!
            ua[i * 4 + j]! += wu * qv
            ca[i * 4 + j]! += wc * qv
          }
        }
      }
    }
    const invT = 1 / tHorizon
    let uTrial = 0
    let cTrial = 0
    for (let x = 0; x < 128; x += 1) {
      const ua = uncAcc[x]!
      const ca = cplAcc[x]!
      for (let k = 0; k < 16; k += 1) {
        const vu = ua[k]! * invT
        const vc = ca[k]! * invT
        uTrial += vu * vu
        cTrial += vc * vc
      }
    }
    uncSum += uTrial / 128
    cplSum += cTrial / 128
  }

  const uncMean = uncSum / nTrials
  const cplMean = cplSum / nTrials
  return {
    uncoupledMeanQuadVar: uncMean,
    coupledMeanQuadVar: cplMean,
    maxConservationErr: maxConsErr,
    suppressionGain: uncMean / Math.max(cplMean, 1e-30),
  }
}
