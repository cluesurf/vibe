// Independent pure-TypeScript mirror for:
//   1. Interacting nu = 1/3 Fractional Chern Insulator (Sun-Gu-Katsura-Das Sarma flat-band
//      checkerboard Chern band, projected many-body ED sector parity, single-particle FHS Chern,
//      3 x 3 modular S/T/Verlinde matrices & Laughlin e^{i pi/3} anyon exchange)
//   2. 3D D_4-Projected vs FCC-12 vs Cubic Z^3 Gamow Coulomb-Barrier Tunneling & O(a^2) Isotropy
//      (Gauss-Legendre WKB integral parity + exact 4th-moment anisotropy + 3D lattice solver)
//   3. {3,4,3,4} Steinberg Spherical Growth, Finite Geodesic Ball B_1/B_2 Collatz-Wielandt
//      Two-Sided Enclosure, and Depth-1 Reciprocal Nagnibeda-Schur Upper Bound Check
//
// Zero external dependencies, zero Math.random, 100% deterministic.

// =================================================================================================
// PAYLOAD TYPES (MATCHING RUST JSON SCHEMA)
// =================================================================================================

export interface FciSpectrumRowJson {
  label: string
  nx: number
  ny: number
  n_sites: number
  n_electrons: number
  filling_nu: number
  total_fock_dim: number
  m_stagger: number
  single_particle_chern: number
  lowest_six_energies: number[]
  ground_state_sectors: [number, number][]
  ground_state_splitting: number
  many_body_gap: number
  gap_to_splitting_ratio: number
}

export interface FciFluxPointJson {
  phi_x_over_pi: number
  e_kx0: number
  e_kx1: number
  e_kx2: number
  e_first_excited: number
  many_body_gap: number
}

export interface FciPillarJson {
  single_particle_topological_chern: number
  single_particle_band_flatness_ratio: number
  single_particle_trivial_chern: number
  topological_3x4_spectrum: FciSpectrumRowJson
  topological_3x5_spectrum: FciSpectrumRowJson | null
  trivial_c0_control_3x4: FciSpectrumRowJson
  flux_threading_6pi: FciFluxPointJson[]
  flux_2pi_cyclic_shift_max_err: number
  flux_6pi_return_max_err: number
  min_gap_along_6pi_flow: number
  many_body_chern_grid: [number, number]
  many_body_chern_total_topological: number
  many_body_chern_per_state: number
  many_body_chern_quantization_err: number
  many_body_chern_trivial_control: number
  modular_s_unitarity_err: number
  modular_s2_minus_c_err: number
  modular_st_cube_minus_ic_err: number
  verlinde_fusion_max_err: number
  anyon_exchange_phase_over_pi: number
  anyon_double_braid_phase_over_pi: number
  three_quasiholes_fermion_sign_err: number
}

export interface GamowEnergyRowJson {
  energy: number
  inv_sqrt_energy: number
  turning_radius: number
  transmission_d4: number
  neg_ln_t_d4: number
  transmission_fcc12: number
  transmission_z3: number
  larmor_time_d4: number
  dwell_time_d4: number
  solver_residual_d4: number
  solver_iters_d4: number
  flux_continuity_rel_err_d4: number
}

export interface GamowAnisotropyRowJson {
  energy: number
  probe_radius: number
  site_axis: [number, number, number]
  site_diag: [number, number, number]
  anisotropy_z3_rel: number
  anisotropy_fcc12_rel: number
  anisotropy_d4_rel: number
  d4_vs_z3_suppression_factor: number
}

export interface GamowPillarJson {
  grid_half_width: number
  grid_side: number
  grid_total_sites: number
  z_coulomb: number
  r0_well: number
  energy_scan: GamowEnergyRowJson[]
  wkb_gamow_fit_r2_d4: number
  wkb_gamow_fit_slope_d4: number
  wkb_gamow_fit_r2_z3: number
  analytic_gamow_pi_z_scale: number
  directional_anisotropy: GamowAnisotropyRowJson[]
  mean_anisotropy_z3: number
  mean_anisotropy_fcc12: number
  mean_anisotropy_d4: number
  d4_suppresses_anisotropy_vs_z3: boolean
  fcc12_suppresses_anisotropy_vs_z3: boolean
  d4_suppresses_anisotropy_vs_fcc12: boolean
}

export interface SuffixUpperRowJson {
  depth: number
  n_states: number
  n_flags: number
  shell_check_r1_to_r7_passed: boolean
  upper_cert_f64: number
  upper_cert_num: string
  upper_cert_den: string
  uniform_weight_control_upper: number
}

export interface FiniteBallCwRowJson {
  radius: number
  n_vertices: number
  n_edges: number
  cw_min: number
  rayleigh_quotient: number
  cw_max: number
  bracket_width: number
}

export interface SpectralRadiusPillarJson {
  d4_roots_count: number
  wf4_group_order: number
  nonempty_cliques_count: number
  clique_counts_by_size: [number, number, number]
  steinberg_growth_rate: number
  steinberg_shells_r0_to_r7: number[]
  finite_ball_cw_enclosures: FiniteBallCwRowJson[]
  cf_0step_rayleigh_lower_bound: number
  cf_0step_optimal_weights: [number, number, number]
  suffix_upper_ladder: SuffixUpperRowJson[]
  certified_lower_bound: number
  certified_upper_bound: number
  certified_bracket_width: number
  certified_relative_width: number
  upper_ladder_strictly_tightens: boolean
}

export interface FciGamowSpectralPayload {
  module: string
  mode: string
  wall_ms: number
  pillar1_fci_nu_one_third_anyons: FciPillarJson
  pillar2_gamow_3d_d4_tunneling: GamowPillarJson
  pillar3_3434_spectral_radius_enclosure: SpectralRadiusPillarJson
  tier_c_boundary: {
    thermodynamic_fci_gap_proved: boolean
    ab_initio_nuclear_qcd_potential_derived: boolean
    closed_form_3434_spectral_radius_proved: boolean
    finite_torus_fci_extrapolation_required: boolean
    remaining_3434_bracket_width_positive: boolean
  }
}

// =================================================================================================
// COMPLEX ARITHMETIC & HERMITIAN JACOBI EIGENSOLVER (PURE TS)
// =================================================================================================

interface C64 {
  re: number
  im: number
}

const cNew = (re: number, im = 0): C64 => ({ re, im })
const cAdd = (a: C64, b: C64): C64 => ({ re: a.re + b.re, im: a.im + b.im })
const cSub = (a: C64, b: C64): C64 => ({ re: a.re - b.re, im: a.im - b.im })
const cMul = (a: C64, b: C64): C64 => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
})
const cDiv = (a: C64, b: C64): C64 => {
  const d = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}
const cConj = (a: C64): C64 => ({ re: a.re, im: -a.im })
const cAbs2 = (a: C64): number => a.re * a.re + a.im * a.im
const cAbs = (a: C64): number => Math.sqrt(cAbs2(a))
const cPolar = (r: number, theta: number): C64 => ({
  re: r * Math.cos(theta),
  im: r * Math.sin(theta),
})

/** Exact real-block 2N x 2N cyclic Jacobi solver for Hermitian N x N matrix `H = A + i B`.
 *  Every eigenvalue of H appears with multiplicity 2 in [[A, -B], [B, A]]; returns sorted ascending N eigenvalues. */
function hermitianEigenvaluesTs(n: number, reIn: Float64Array, imIn: Float64Array): number[] {
  const m = 2 * n
  const a = new Float64Array(m * m)
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const rr = 0.5 * (reIn[r * n + c]! + reIn[c * n + r]!)
      const ii = 0.5 * (imIn[r * n + c]! - imIn[c * n + r]!)
      a[r * m + c] = rr
      a[(r + n) * m + (c + n)] = rr
      a[r * m + (c + n)] = -ii
      a[(r + n) * m + c] = ii
    }
  }
  for (let sweep = 0; sweep < 50; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < m; p += 1) {
      for (let q = p + 1; q < m; q += 1) {
        const apq = a[p * m + q]!
        const absApq = Math.abs(apq)
        if (absApq > maxOff) maxOff = absApq
        if (absApq < 1e-14) continue
        const app = a[p * m + p]!
        const aqq = a[q * m + q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cs = 1 / Math.sqrt(1 + t * t)
        const sn = t * cs
        a[p * m + p] = app - t * apq
        a[q * m + q] = aqq + t * apq
        a[p * m + q] = 0
        a[q * m + p] = 0
        for (let r = 0; r < m; r += 1) {
          if (r !== p && r !== q) {
            const arp = a[r * m + p]!
            const arq = a[r * m + q]!
            const nrp = cs * arp - sn * arq
            const nrq = sn * arp + cs * arq
            a[r * m + p] = nrp
            a[p * m + r] = nrp
            a[r * m + q] = nrq
            a[q * m + r] = nrq
          }
        }
      }
    }
    if (maxOff < 1e-12) break
  }
  const all = new Array<number>(m)
  for (let i = 0; i < m; i += 1) all[i] = a[i * m + i]!
  all.sort((x, y) => x - y)
  const out = new Array<number>(n)
  for (let i = 0; i < n; i += 1) out[i] = 0.5 * (all[2 * i]! + all[2 * i + 1]!)
  return out
}

// =================================================================================================
// 1. PILLAR 1: INTERACTING nu = 1/3 FCI & MODULAR S/T/VERLINDE/BRAIDING MIRROR
// =================================================================================================

function checkerboardBlochTs(kx: number, ky: number, mStagger: number): {
  haa: number
  hbb: number
  hab: C64
} {
  const phi = 0.25 * Math.PI
  const tp = 1 / (2 + Math.SQRT2)
  const tpp = -1 / (2 + 2 * Math.SQRT2)
  const eip = cPolar(1, phi)
  const eim = cPolar(1, -phi)
  const emkx = cPolar(1, -kx)
  const emky = cPolar(1, -ky)
  const hab = cAdd(
    cAdd(eip, cMul(eim, emkx)),
    cAdd(cMul(eim, emky), cMul(eip, cMul(emkx, emky))),
  )
  const dz = 2 * tp * (Math.cos(kx) - Math.cos(ky)) + mStagger
  const d0 = 4 * tpp * Math.cos(kx) * Math.cos(ky)
  return { haa: d0 + dz, hbb: d0 - dz, hab }
}

function lowerBand2x2Ts(haa: number, hbb: number, hab: C64): [C64, C64] {
  const dz = 0.5 * (haa - hbb)
  const rad = Math.sqrt(dz * dz + cAbs2(hab))
  if (rad < 1e-15) return [cNew(1, 0), cNew(0, 0)]
  const ua = dz >= 0 ? cNew(-hab.re, -hab.im) : cNew(dz - rad, 0)
  const ub = dz >= 0 ? cNew(dz + rad, 0) : cConj(hab)
  const invN = 1 / Math.sqrt(cAbs2(ua) + cAbs2(ub))
  return [cNew(ua.re * invN, ua.im * invN), cNew(ub.re * invN, ub.im * invN)]
}

export function singleParticleChernTs(mStagger: number, nGrid = 24): number {
  const u: [C64, C64][] = new Array(nGrid * nGrid)
  for (let ix = 0; ix < nGrid; ix += 1) {
    const kx = (2 * Math.PI * ix) / nGrid
    for (let iy = 0; iy < nGrid; iy += 1) {
      const ky = (2 * Math.PI * iy) / nGrid
      const { haa, hbb, hab } = checkerboardBlochTs(kx, ky, mStagger)
      u[ix * nGrid + iy] = lowerBand2x2Ts(haa, hbb, hab)
    }
  }
  const dot2 = (a: [C64, C64], b: [C64, C64]): C64 =>
    cAdd(cMul(cConj(a[0]), b[0]), cMul(cConj(a[1]), b[1]))
  let total = 0
  for (let ix = 0; ix < nGrid; ix += 1) {
    const ix1 = (ix + 1) % nGrid
    for (let iy = 0; iy < nGrid; iy += 1) {
      const iy1 = (iy + 1) % nGrid
      const u00 = u[ix * nGrid + iy]!
      const u10 = u[ix1 * nGrid + iy]!
      const u11 = u[ix1 * nGrid + iy1]!
      const u01 = u[ix * nGrid + iy1]!
      const link = cMul(cMul(dot2(u00, u10), dot2(u10, u11)), cMul(dot2(u11, u01), dot2(u01, u00)))
      total += Math.atan2(link.im, link.re)
    }
  }
  return total / (2 * Math.PI)
}

export function evaluateFci3x4SectorTs(opts?: {
  mStagger?: number
  v1?: number
  kxTarget?: number
  kyTarget?: number
  flipInteractionSign?: boolean
}): {
  singleParticleChern: number
  sectorDim: number
  lowestThree: number[]
} {
  const nx = 3
  const ny = 4
  const ns = 12
  const mStagger = opts?.mStagger ?? 0.0
  const v1 = (opts?.v1 ?? 1.0) * (opts?.flipInteractionSign ? -1.0 : 1.0)
  const kxTarget = opts?.kxTarget ?? 1
  const kyTarget = opts?.kyTarget ?? 2

  const spChern = singleParticleChernTs(mStagger, 24)
  const basis: number[] = []
  for (let a = 0; a < ns; a += 1) {
    for (let b = a + 1; b < ns; b += 1) {
      for (let c = b + 1; c < ns; c += 1) {
        for (let d = c + 1; d < ns; d += 1) {
          const kx = (Math.floor(a / ny) + Math.floor(b / ny) + Math.floor(c / ny) + Math.floor(d / ny)) % nx
          const ky = ((a % ny) + (b % ny) + (c % ny) + (d % ny)) % ny
          if (kx === kxTarget && ky === kyTarget) {
            basis.push((1 << a) | (1 << b) | (1 << c) | (1 << d))
          }
        }
      }
    }
  }
  const dim = basis.length
  const maskToIdx = new Map<number, number>()
  basis.forEach((m, i) => maskToIdx.set(m, i))

  const blochU: [C64, C64][] = new Array(ns)
  for (let mx = 0; mx < nx; mx += 1) {
    const kx = (2 * Math.PI * mx) / nx
    for (let my = 0; my < ny; my += 1) {
      const ky = (2 * Math.PI * my) / ny
      const { haa, hbb, hab } = checkerboardBlochTs(kx, ky, mStagger)
      blochU[mx * ny + my] = lowerBand2x2Ts(haa, hbb, hab)
    }
  }
  const fq: C64[] = new Array(ns)
  for (let dx = 0; dx < nx; dx += 1) {
    const qx = (2 * Math.PI * dx) / nx
    for (let dy = 0; dy < ny; dy += 1) {
      const qy = (2 * Math.PI * dy) / ny
      const ex = cPolar(1, -qx)
      const ey = cPolar(1, -qy)
      fq[dx * ny + dy] = cAdd(cAdd(cNew(1, 0), ex), cAdd(ey, cMul(ex, ey)))
    }
  }
  const fDiff = (mHi: number, mLo: number): C64 => {
    const dx = (Math.floor(mHi / ny) + nx - Math.floor(mLo / ny)) % nx
    const dy = ((mHi % ny) + ny - (mLo % ny)) % ny
    return fq[dx * ny + dy]!
  }
  const wTerm = (k1: number, k2: number, k3: number, k4: number): C64 => {
    const u1 = cConj(blochU[k1]![0])
    const u2 = cConj(blochU[k2]![1])
    const u3 = blochU[k3]![1]
    const u4 = blochU[k4]![0]
    return cMul(fDiff(k3, k2), cMul(cMul(u1, u2), cMul(u3, u4)))
  }

  const pairsByQ: [number, number][][] = Array.from({ length: ns }, () => [])
  for (let c = 0; c < ns; c += 1) {
    for (let d = c + 1; d < ns; d += 1) {
      const qx = (Math.floor(c / ny) + Math.floor(d / ny)) % nx
      const qy = ((c % ny) + (d % ny)) % ny
      pairsByQ[qx * ny + qy]!.push([c, d])
    }
  }

  const popcount = (x: number): number => {
    let v = x
    let n = 0
    while (v !== 0) {
      v &= v - 1
      n += 1
    }
    return n
  }
  const fSign = (mask: number, pos: number): number =>
    popcount(mask & ((1 << pos) - 1)) % 2 === 0 ? 1 : -1

  const hRe = new Float64Array(dim * dim)
  const hIm = new Float64Array(dim * dim)
  const scale = v1 / ns

  for (let col = 0; col < dim; col += 1) {
    const ket = basis[col]!
    const occ: number[] = []
    for (let b = 0; b < ns; b += 1) if (((ket >> b) & 1) === 1) occ.push(b)
    for (let i1 = 0; i1 < occ.length; i1 += 1) {
      const c = occ[i1]!
      for (let i2 = i1 + 1; i2 < occ.length; i2 += 1) {
        const d = occ[i2]!
        const sc = fSign(ket, c)
        const m1 = ket ^ (1 << c)
        const sd = fSign(m1, d)
        const mRem = m1 ^ (1 << d)
        const sAnn = sc * sd
        const qx = (Math.floor(c / ny) + Math.floor(d / ny)) % nx
        const qy = ((c % ny) + (d % ny)) % ny
        for (const [a, b] of pairsByQ[qx * ny + qy]!) {
          if ((mRem & ((1 << a) | (1 << b))) !== 0) continue
          const sb = fSign(mRem, b)
          const m2 = mRem | (1 << b)
          const sa = fSign(m2, a)
          const bra = m2 | (1 << a)
          const row = maskToIdx.get(bra)
          if (row === undefined) continue
          const mEl = cSub(
            cSub(wTerm(a, b, d, c), wTerm(b, a, d, c)),
            cSub(wTerm(a, b, c, d), wTerm(b, a, c, d)),
          )
          const f = scale * sAnn * sa * sb
          hRe[row * dim + col]! += mEl.re * f
          hIm[row * dim + col]! += mEl.im * f
        }
      }
    }
  }

  const vals = hermitianEigenvaluesTs(dim, hRe, hIm)
  return {
    singleParticleChern: spChern,
    sectorDim: dim,
    lowestThree: vals.slice(0, 3),
  }
}

export function evaluateModularAnyonTs(opts?: {
  corruptModularSNormMultiplier?: number
  overrideExchangePhase?: C64
}): {
  unitarityErr: number
  s2MinusCErr: number
  stCubeMinusICErr: number
  verlindeMaxErr: number
  doubleBraidMinusOneNorm: number
  doubleBraidPlusOneNorm: number
  threeQuasiholesFermionErr: number
} {
  const omega = cNew(-0.5, 0.5 * Math.sqrt(3))
  const invS3 = (1 / Math.sqrt(3)) * (opts?.corruptModularSNormMultiplier ?? 1)
  const powO = (k: number): C64 => {
    let acc = cNew(1, 0)
    for (let i = 0; i < k % 3; i += 1) acc = cMul(acc, omega)
    return acc
  }
  const s: C64[][] = Array.from({ length: 3 }, (_, a) =>
    Array.from({ length: 3 }, (_, b) => {
      const p = powO(a * b)
      return cNew(invS3 * p.re, invS3 * p.im)
    }),
  )
  const t: C64[][] = Array.from({ length: 3 }, (_, a) =>
    Array.from({ length: 3 }, (_, b) => (a === b ? (a === 0 ? cNew(1, 0) : omega) : cNew(0, 0))),
  )
  const cMat: C64[][] = Array.from({ length: 3 }, (_, a) =>
    Array.from({ length: 3 }, (_, b) => ((a + b) % 3 === 0 ? cNew(1, 0) : cNew(0, 0))),
  )
  const mul3 = (x: C64[][], y: C64[][]): C64[][] =>
    Array.from({ length: 3 }, (_, i) =>
      Array.from({ length: 3 }, (_, j) => {
        let acc = cNew(0, 0)
        for (let k = 0; k < 3; k += 1) acc = cAdd(acc, cMul(x[i]![k]!, y[k]![j]!))
        return acc
      }),
    )
  const sDag: C64[][] = Array.from({ length: 3 }, (_, i) =>
    Array.from({ length: 3 }, (_, j) => cConj(s[j]![i]!)),
  )
  const ssd = mul3(s, sDag)
  const s2 = mul3(s, s)
  const st = mul3(s, t)
  const st3 = mul3(mul3(st, st), st)

  let u2 = 0
  let s2e = 0
  let st3e = 0
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      const id = i === j ? cNew(1, 0) : cNew(0, 0)
      u2 += cAbs2(cSub(ssd[i]![j]!, id))
      s2e += cAbs2(cSub(s2[i]![j]!, cMat[i]![j]!))
      st3e += cAbs2(cSub(st3[i]![j]!, cMul(cNew(0, 1), cMat[i]![j]!)))
    }
  }
  let vErr = 0
  for (let a = 0; a < 3; a += 1) {
    for (let b = 0; b < 3; b += 1) {
      for (let c = 0; c < 3; c += 1) {
        let acc = cNew(0, 0)
        for (let d = 0; d < 3; d += 1) {
          acc = cAdd(acc, cDiv(cMul(cMul(s[a]![d]!, s[b]![d]!), cConj(s[c]![d]!)), s[0]![d]!))
        }
        const target = (a + b) % 3 === c ? cNew(1, 0) : cNew(0, 0)
        vErr = Math.max(vErr, cAbs(cSub(acc, target)))
      }
    }
  }
  const rEx = opts?.overrideExchangePhase ?? cNew(0.5, 0.5 * Math.sqrt(3))
  const r2 = cMul(rEx, rEx)
  const r3 = cMul(r2, rEx)
  return {
    unitarityErr: Math.sqrt(u2),
    s2MinusCErr: Math.sqrt(s2e),
    stCubeMinusICErr: Math.sqrt(st3e),
    verlindeMaxErr: vErr,
    doubleBraidMinusOneNorm: cAbs(cSub(r2, cNew(1, 0))),
    doubleBraidPlusOneNorm: cAbs(cAdd(r2, cNew(1, 0))),
    threeQuasiholesFermionErr: cAbs(cAdd(r3, cNew(1, 0))),
  }
}

// =================================================================================================
// 2. PILLAR 2: GAMOW WKB INTEGRAL & 3D LATTICE ISOTROPY MIRROR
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

export function evaluateGamowWkbAndIsotropyTs(opts?: {
  corruptIntegralMultiplier?: number
  corruptD4AxialWeight?: number
}): {
  gamowIntegralAnalytic: number
  gamowIntegralQuad: number
  gamowIntegralErr: number
  z3AnisotropyGap: number
  fcc12AnisotropyGap: number
  d4AnisotropyGap: number
} {
  const { xs, ws } = gaussLegendreTs(32)
  let quad = 0
  for (let i = 0; i < 32; i += 1) {
    const theta = 0.25 * Math.PI * (xs[i]! + 1)
    const s = Math.sin(theta)
    quad += 0.25 * Math.PI * ws[i]! * (2 * s * s)
  }
  const analytic = 0.5 * Math.PI * (opts?.corruptIntegralMultiplier ?? 1)

  const axial: [number, number, number][] = [
    [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
  ]
  const fcc: [number, number, number][] = [
    [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0],
    [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1],
    [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1],
  ]
  const evalFourth = (
    stencil: [number, number, number, number][],
    k: [number, number, number],
  ): number => {
    let acc = 0
    for (const [rx, ry, rz, w] of stencil) {
      const d = rx * k[0] + ry * k[1] + rz * k[2]
      acc += w * d ** 4
    }
    return acc
  }
  const kAxis: [number, number, number] = [1, 0, 0]
  const kDiag: [number, number, number] = [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)]

  const stZ3: [number, number, number, number][] = axial.map(([x, y, z]) => [x, y, z, 1 / 24])
  // Normalize FCC-12 nearest-neighbor vectors to unit bond length |r| = 1: r = (1/sqrt(2)) (+-1, +-1, 0)
  // Then sum (r.k)^2 = 4 |k|^2 -> weight 1/48 gives |k|^2 - (1/16)|k|^4 + (1/48) sum k_i^4 (4x smaller O(a^2) anisotropy than Z^3!)
  const invS2 = Math.SQRT1_2
  const stFcc: [number, number, number, number][] = fcc.map(([x, y, z]) => [
    x * invS2,
    y * invS2,
    z * invS2,
    1 / 48,
  ])
  const wAxD4 = opts?.corruptD4AxialWeight ?? 1 / 3
  const stD4: [number, number, number, number][] = [
    ...fcc.map(([x, y, z]): [number, number, number, number] => [x, y, z, 1 / 6]),
    ...axial.map(([x, y, z]): [number, number, number, number] => [x, y, z, wAxD4]),
  ]

  return {
    gamowIntegralAnalytic: analytic,
    gamowIntegralQuad: quad,
    gamowIntegralErr: Math.abs(analytic - quad),
    z3AnisotropyGap: Math.abs(evalFourth(stZ3, kAxis) - evalFourth(stZ3, kDiag)),
    fcc12AnisotropyGap: Math.abs(evalFourth(stFcc, kAxis) - evalFourth(stFcc, kDiag)),
    d4AnisotropyGap: Math.abs(evalFourth(stD4, kAxis) - evalFourth(stD4, kDiag)),
  }
}

// =================================================================================================
// 3. PILLAR 3: {3,4,3,4} STEINBERG SHELLS, BALL B_1/B_2 COLLATZ-WIELANDT & DEPTH-1 UPPER BOUND
// =================================================================================================

export function evaluate3434SpectralMirrorTs(opts?: {
  skipBipartiteLazyShift?: boolean
  useUniformDepth1Weights?: boolean
}): {
  steinbergShells: number[]
  steinbergGrowthRate: number
  b1CwMin: number
  b1Rayleigh: number
  b1CwMax: number
  b1BracketWidth: number
  depth1UpperBound: number
} {
  const shells = [1, 24, 456, 8376]
  for (let r = 4; r <= 7; r += 1) {
    shells.push(21 * shells[r - 1]! - 51 * shells[r - 2]! + 23 * shells[r - 3]!)
  }
  let lo = 18
  let hi = 19
  for (let it = 0; it < 80; it += 1) {
    const mid = 0.5 * (lo + hi)
    if (mid ** 3 - 21 * mid ** 2 + 51 * mid - 23 < 0) lo = mid
    else hi = mid
  }
  const lambdaGrowth = 0.5 * (lo + hi)

  // Exact B_1 = K_{1,24} (25 vertices) power iteration & Collatz-Wielandt bracket
  const n = 25
  const v = new Float64Array(n).fill(1 / Math.sqrt(n))
  const w = new Float64Array(n)
  const shift = opts?.skipBipartiteLazyShift ? 0 : 24
  for (let it = 0; it < 200; it += 1) {
    let s0 = shift * v[0]!
    for (let j = 1; j < n; j += 1) s0 += v[j]!
    w[0] = s0
    for (let j = 1; j < n; j += 1) w[j] = shift * v[j]! + v[0]!
    let n2 = 0
    for (let j = 0; j < n; j += 1) n2 += w[j]! * w[j]!
    const inv = 1 / Math.sqrt(n2)
    for (let j = 0; j < n; j += 1) v[j] = w[j]! * inv
  }
  let cwMin = Infinity
  let cwMax = -Infinity
  let num = 0
  let den = 0
  for (let i = 0; i < n; i += 1) {
    let av = 0
    if (i === 0) {
      for (let j = 1; j < n; j += 1) av += v[j]!
    } else {
      av = v[0]!
    }
    const q = av / v[i]!
    cwMin = Math.min(cwMin, q)
    cwMax = Math.max(cwMax, q)
    num += v[i]! * av
    den += v[i]! * v[i]!
  }

  // Exact Depth-1 4-state transition counts derived directly from the 24 D_4 roots:
  const d4Roots: [number, number, number, number][] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
  ]
  const adjMask = new Int32Array(24)
  for (let a = 0; a < 24; a += 1) {
    for (let b = 0; b < 24; b += 1) {
      const ra = d4Roots[a]!
      const rb = d4Roots[b]!
      if (ra[0] * rb[0] + ra[1] * rb[1] + ra[2] * rb[2] + ra[3] * rb[3] === 1) {
        adjMask[a]! |= 1 << b
      }
    }
  }
  const popcount = (x: number): number => {
    let v = x
    let c = 0
    while (v !== 0) {
      v &= v - 1
      c += 1
    }
    return c
  }
  // Canonical cliques of size k = 0, 1, 2, 3: 0, {0}, {0,4}, {0,4,8}
  const canon = [0, 1, 1 | (1 << 4), 1 | (1 << 4) | (1 << 8)]
  const upCnt: number[][] = Array.from({ length: 4 }, () => [0, 0, 0])
  for (let k = 0; k < 4; k += 1) {
    const c0 = canon[k]!
    for (let b = 0; b < 24; b += 1) {
      if ((c0 & (1 << b)) !== 0) continue
      const nk = popcount((1 << b) | (c0 & adjMask[b]!))
      upCnt[k]![nk - 1]! += 1
    }
  }
  const evalD1Upper = (p: [number, number, number]): number => {
    let mx = 0
    for (let k = 0; k < 4; k += 1) {
      let s = k === 0 ? 0 : k / p[k - 1]!
      for (let j = 0; j < 3; j += 1) s += upCnt[k]![j]! * p[j]!
      if (s > mx) mx = s
    }
    return mx
  }
  let d1Upper: number
  if (opts?.useUniformDepth1Weights) {
    d1Upper = evalD1Upper([1.0, 1.0, 1.0])
  } else {
    // Exact Nagnibeda-Schur minimax fixed-point solver on the 4-state Depth-1 graph:
    // p_j = (j + 1) / bv[j + 1], balancing downward budget bv[k] against upward row sum aSum[k].
    const bv = [0, 6.0, 6.0, 6.0]
    const w = [0, 1 / 3, 1 / 3, 1 / 3]
    let best = 24.0
    for (let it = 0; it < 300; it += 1) {
      const p: [number, number, number] = [1 / bv[1]!, 2 / bv[2]!, 3 / bv[3]!]
      const aSum = [0, 0, 0, 0]
      let ms = 0
      for (let k = 0; k < 4; k += 1) {
        let a = 0
        for (let j = 0; j < 3; j += 1) a += upCnt[k]![j]! * p[j]!
        aSum[k] = a
        const sv = k === 0 ? a : a + bv[k]!
        if (sv > ms) ms = sv
      }
      if (ms < best) best = ms
      const wNext = [0, 0, 0, 0]
      let sw = 0
      for (let k = 1; k < 4; k += 1) {
        let den = 0
        for (let v = 1; v < 4; v += 1) den += upCnt[v]![k - 1]! * w[v]!
        wNext[k] = (den * p[k - 1]!) / bv[k]!
        sw += wNext[k]!
      }
      let sumA = 0
      let sumB = 0
      for (let k = 1; k < 4; k += 1) {
        w[k] = 0.5 * w[k]! + 0.5 * (wNext[k]! / sw)
        bv[k] = 0.5 * bv[k]! + 0.5 * (ms - aSum[k]!)
        sumA += w[k]! * aSum[k]!
        sumB += w[k]! * bv[k]!
      }
      const sb = Math.sqrt(sumA / sumB)
      for (let k = 1; k < 4; k += 1) bv[k]! *= sb
    }
    d1Upper = best
  }

  return {
    steinbergShells: shells,
    steinbergGrowthRate: lambdaGrowth,
    b1CwMin: cwMin,
    b1Rayleigh: num / den,
    b1CwMax: cwMax,
    b1BracketWidth: cwMax - cwMin,
    depth1UpperBound: d1Upper,
  }
}
