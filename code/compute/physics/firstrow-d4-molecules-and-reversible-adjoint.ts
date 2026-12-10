// Independent deterministic TypeScript reference engine for Module 5:
// 1. 3D D_4-horosphere first-row atoms (H..Ne), 3d eg/t2g isotropy, and H2O/CH4 geometry
// 2. Discrete-horosphere EFT Casimir-Polder 1/R^6 dipole-dipole dispersion
// 3. O(1)-memory bit-exact reversible integer lifting-Verlet D_4 3D wave backpropagation
//
// Strictly deterministic (zero pseudorandomness), zero external dependencies.

export type StencilKind = 'd4' | 'z3'

export interface ElementRow {
  symbol: string
  z: number
  config: string
  e_tot_d4: number
  e_tot_z3: number
  eps_1s_d4: number
  eps_2s_d4: number
  eps_2p_d4: number
  parity_1s_d4: number
  parity_2s_d4: number
  parity_2p_d4: number
  occ_1s_d4: number
  occ_2s_d4: number
  occ_2p_total_d4: number
  origin_abs_2s_d4: number
  origin_abs_2p_max_d4: number
  scf_iters_d4: number
  scf_residual_d4: number
}

export interface ResolutionRow {
  ng: number
  h: number
  split_3d_d4: number
  split_3d_z3: number
  gain_3d_d4_over_z3: number
  split_2p_offgrid_d4: number
  split_2p_offgrid_z3: number
  gain_2p_d4_over_z3: number
}

export interface H2oBendRow {
  angle_deg: number
  e_d4: number
  e_z3: number
}

export interface RotRow {
  angle_deg: number
  e_d4: number
  e_z3: number
}

export interface DispersionRow {
  direction: string
  r_vec: [number, number, number]
  r_mag: number
  de_ed_d4: number
  de_pt2_d4: number
  de_ed_z3: number
  c6_eff_d4: number
  c6_eff_z3: number
  de_uncoupled_control: number
}

export interface HorizonRow {
  steps: number
  o1_state_bytes: number
  revolve_state_bytes: number
  full_history_bytes: number
  memory_savings_vs_full: number
  memory_savings_vs_revolve: number
  revolve_checkpoints: number
  revolve_fwd_steps_total: number
  o1_max_u_bit_drift: number
  o1_max_v_bit_drift: number
  damped_ctrl_max_u_bit_drift: number
  grad_rel_err_o1_vs_full: number
  grad_rel_err_revolve_vs_full: number
  o1_ms: number
  full_ms: number
}

export interface WaveDispersionRow {
  kh: number
  c_phase_100_d4: number
  c_phase_111_d4: number
  aniso_d4: number
  c_phase_100_z3: number
  c_phase_111_z3: number
  aniso_z3: number
  isotropy_gain_d4_over_z3: number
}

export interface FirstRowAdjointRustPayload {
  module: string
  mode: string
  wall_ms: number
  first_row_and_molecules: {
    atomic_potential_model: string
    atomic_r_c: number
    atomic_ng: number
    atomic_h: number
    molecular_potential_model: string
    molecular_ng: number
    molecular_h: number
    periodic_table: ElementRow[]
    h_omega_1s_2p_d4: number
    h_dipole_1s_2px_d4: number
    convergence_ladder: ResolutionRow[]
    slope_3d_d4: number
    slope_3d_z3: number
    slope_3d_d4_01: number
    slope_3d_d4_12: number
    slope_3d_z3_01: number
    slope_3d_z3_12: number
    slope_2p_d4: number
    slope_2p_z3: number
    slope_2p_d4_01: number
    slope_2p_d4_12: number
    slope_2p_z3_01: number
    slope_2p_z3_12: number
    h2o: {
      bend_curve: H2oBendRow[]
      theta_eq_0deg_d4: number
      theta_eq_0deg_z3: number
      theta_eq_45deg_d4: number
      theta_eq_45deg_z3: number
      bend_barrier_d4: number
      rot_curve: RotRow[]
      rot_energy_drift_d4: number
      rot_energy_drift_z3: number
      rot_angle_drift_d4: number
      rot_angle_drift_z3: number
      rot_gain_d4_over_z3: number
    }
    ch4: {
      e_tet_d4: number
      e_sq_planar_d4: number
      tet_advantage_d4: number
      rot_curve: RotRow[]
      rot_energy_drift_d4: number
      rot_energy_drift_z3: number
      rot_gain_d4_over_z3: number
    }
  }
  vacuum_dispersion: {
    provenance: string
    bare_zero_link_u0_derived: boolean
    m_bz: number
    omega_1s_2p: number
    dipole_1s_2px: number
    c6_analytic_continuum: number
    rows_100: DispersionRow[]
    rows_111: DispersionRow[]
    log_log_slope_100_d4: number
    log_log_slope_111_d4: number
    log_log_slope_100_z3: number
    max_uncoupled_control_abs: number
    directional_c6_anisotropy_d4: number
    directional_c6_anisotropy_z3: number
    directional_isotropy_gain_d4_over_z3: number
    max_ed_vs_pt2_rel_diff: number
  }
  reversible_adjoint_wave: {
    ng: number
    n_sites: number
    dt: number
    wave_shift: number
    horizons: HorizonRow[]
    fd_steps: number
    fd_num_probes: number
    fd_eps: number
    fd_rel_err_o1_vs_fd: number
    fd_max_abs_err_o1_vs_fd: number
    dispersion_rows: WaveDispersionRow[]
    pulse_wavefront_aniso_d4: number
    pulse_wavefront_aniso_z3: number
    pulse_isotropy_gain_d4_over_z3: number
  }
  epistemic_ledger: {
    d4_3d_harmonic_fourth_order_isotropy_proven: boolean
    o1_memory_bit_exact_reversible_wave_proven: boolean
    exact_discrete_adjoint_gradient_identity_proven: boolean
    casimir_polder_r6_eft_limit_verified: boolean
    all_electron_continuum_chemistry_closed: boolean
    bare_zero_link_u0_casimir_polder_derived: boolean
    continuum_dft_ab_initio_proof_closed: boolean
    full_4d_unreduced_3434_many_electron_dynamics: boolean
  }
}

// ---------------------------------------------------------------------------
// Pillar 1: Exact 3D D_4 3d-harmonic tensor contractions & CH_4 geometry
// ---------------------------------------------------------------------------

export const D4_SLICE_3D: readonly [number, number, number][] = [
  // 12 FCC face-diagonal links (weight 1 each)
  [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0],
  [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1],
  [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1],
  // 6 axial links (multiplicity 2 each from r_4 = +-1)
  [1, 0, 0], [1, 0, 0], [-1, 0, 0], [-1, 0, 0],
  [0, 1, 0], [0, 1, 0], [0, -1, 0], [0, -1, 0],
  [0, 0, 1], [0, 0, 1], [0, 0, -1], [0, 0, -1],
]

export const Z3_NEIGHBORS: readonly [number, number, number][] = [
  [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
]

export const FCC12_NEIGHBORS: readonly [number, number, number][] = D4_SLICE_3D.slice(0, 12)

export const MAT_DXY: readonly [readonly [number, number, number], readonly [number, number, number], readonly [number, number, number]] = [
  [0, 1, 0],
  [1, 0, 0],
  [0, 0, 0],
]

export const MAT_DX2Y2: readonly [readonly [number, number, number], readonly [number, number, number], readonly [number, number, number]] = [
  [1, 0, 0],
  [0, -1, 0],
  [0, 0, 0],
]

export const MAT_D3Z2: readonly [readonly [number, number, number], readonly [number, number, number], readonly [number, number, number]] = [
  [-1, 0, 0],
  [0, -1, 0],
  [0, 0, 2],
]

export function normalizedFourthOrder3dContraction(
  vecs: readonly [number, number, number][],
  mat: readonly [readonly [number, number, number], readonly [number, number, number], readonly [number, number, number]],
): number {
  let num = 0
  for (const v of vecs) {
    let q = 0
    for (let i = 0; i < 3; i += 1) {
      for (let j = 0; j < 3; j += 1) {
        q += v[i]! * mat[i]![j]! * v[j]!
      }
    }
    num += q * q
  }
  let frob2 = 0
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      frob2 += mat[i]![j]! * mat[i]![j]!
    }
  }
  return num / frob2
}

export function computeFourthOrderEgT2gSplitting(stencil: 'd4' | 'z3' | 'fcc12'): number {
  const vecs = stencil === 'd4' ? D4_SLICE_3D : stencil === 'z3' ? Z3_NEIGHBORS : FCC12_NEIGHBORS
  const cT2g = normalizedFourthOrder3dContraction(vecs, MAT_DXY)
  const cEg1 = normalizedFourthOrder3dContraction(vecs, MAT_DX2Y2)
  const cEg2 = normalizedFourthOrder3dContraction(vecs, MAT_D3Z2)
  return Math.max(Math.abs(cEg1 - cT2g), Math.abs(cEg2 - cT2g))
}

export interface Ch4GeometryCheck {
  dipoleNorm: number
  maxCosErrFromNegThird: number
  bondAngleSpreadDeg: number
  minBondAngleDeg: number
  maxBondAngleDeg: number
}

export function evaluateCh4TetrahedralGeometryTs(opts?: { flattenZFactor?: number }): Ch4GeometryCheck {
  const fz = opts?.flattenZFactor ?? 1.0
  const raw: [number, number, number][] = [
    [1, 1, fz],
    [1, -1, -fz],
    [-1, 1, -fz],
    [-1, -1, fz],
  ]
  const unit = raw.map(([x, y, z]) => {
    const n = Math.sqrt(x * x + y * y + z * z)
    return [x / n, y / n, z / n] as [number, number, number]
  })
  let sx = 0
  let sy = 0
  let sz = 0
  for (const [x, y, z] of unit) {
    sx += x
    sy += y
    sz += z
  }
  const dipoleNorm = Math.sqrt(sx * sx + sy * sy + sz * sz)
  let maxCosErr = 0
  let minAng = Infinity
  let maxAng = -Infinity
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      const c = unit[i]![0] * unit[j]![0] + unit[i]![1] * unit[j]![1] + unit[i]![2] * unit[j]![2]
      maxCosErr = Math.max(maxCosErr, Math.abs(c + 1 / 3))
      const ang = (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI
      minAng = Math.min(minAng, ang)
      maxAng = Math.max(maxAng, ang)
    }
  }
  return {
    dipoleNorm,
    maxCosErrFromNegThird: maxCosErr,
    bondAngleSpreadDeg: maxAng - minAng,
    minBondAngleDeg: minAng,
    maxBondAngleDeg: maxAng,
  }
}

export function erfExact(x: number): number {
  const sign = x < 0 ? -1 : 1
  const ax = Math.abs(x)
  if (ax === 0) return 0
  if (ax < 3.2) {
    const x2 = ax * ax
    let term = ax
    let sum = ax
    for (let n = 1; n < 60; n += 1) {
      term *= -x2 / n
      const add = term / (2 * n + 1)
      sum += add
      if (Math.abs(add) < 1e-16 * Math.abs(sum)) break
    }
    return sign * Math.min(1, (2 / Math.sqrt(Math.PI)) * sum)
  }
  let c = 1 / 1e-30
  let d = 1 / ax
  let h = d
  for (let i = 1; i < 60; i += 1) {
    const a = 0.5 * i
    d = ax + a * d
    if (Math.abs(d) < 1e-30) d = 1e-30
    c = ax + a / c
    if (Math.abs(c) < 1e-30) c = 1e-30
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < 1e-15) break
  }
  const erfc = (Math.exp(-ax * ax) * h) / Math.sqrt(Math.PI)
  return sign * Math.max(0, Math.min(1, 1 - erfc))
}

export function laplacianSymbolTs(kind: StencilKind, kx: number, ky: number, kz: number): number {
  const cx = Math.cos(kx)
  const cy = Math.cos(ky)
  const cz = Math.cos(kz)
  if (kind === 'z3') {
    return 2 * (1 - cx) + 2 * (1 - cy) + 2 * (1 - cz)
  }
  const axial = (2 / 3) * ((1 - cx) + (1 - cy) + (1 - cz))
  const diag = (2 / 3) * ((1 - cx * cy) + (1 - cy * cz) + (1 - cz * cx))
  return axial + diag
}

// ---------------------------------------------------------------------------
// Pillar 2: Independent TS Casimir-Polder Dipole Tensor & 16x16 Coupled ED
// ---------------------------------------------------------------------------

export function jacobiSymEigenTs(aIn: Float64Array, n: number): { evals: number[]; evecs: Float64Array } {
  const a = Float64Array.from(aIn)
  const v = new Float64Array(n * n)
  for (let i = 0; i < n; i += 1) v[i * n + i] = 1
  for (let sweep = 0; sweep < 80; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = Math.abs(a[p * n + q]!)
        if (apq > maxOff) maxOff = apq
      }
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) < 1e-15) continue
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
            a[r * n + p] = c * arp - s * arq
            a[p * n + r] = a[r * n + p]!
            a[r * n + q] = s * arp + c * arq
            a[q * n + r] = a[r * n + q]!
          }
        }
        for (let r = 0; r < n; r += 1) {
          const vrp = v[r * n + p]!
          const vrq = v[r * n + q]!
          v[r * n + p] = c * vrp - s * vrq
          v[r * n + q] = s * vrp + c * vrq
        }
      }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i * n + i]! - a[j * n + j]!)
  const evals: number[] = []
  const evecs = new Float64Array(n * n)
  for (let col = 0; col < n; col += 1) {
    const old = order[col]!
    evals.push(a[old * n + old]!)
    for (let r = 0; r < n; r += 1) evecs[r * n + col] = v[r * n + old]!
  }
  return { evals, evecs }
}

export function discreteDipoleTensorTs(
  kind: StencilKind,
  mBz: number,
  r: readonly [number, number, number],
  opts?: { corruptPropagatorPower?: number },
): [[number, number, number], [number, number, number], [number, number, number]] {
  const half = mBz >> 1
  const dk = (2 * Math.PI) / mBz
  const pow = opts?.corruptPropagatorPower ?? 1.0
  const cosRx = new Float64Array(half + 1)
  const sinRx = new Float64Array(half + 1)
  const cosRy = new Float64Array(half + 1)
  const sinRy = new Float64Array(half + 1)
  const cosRz = new Float64Array(half + 1)
  const sinRz = new Float64Array(half + 1)
  const d2k = new Float64Array(half + 1)
  const sink = new Float64Array(half + 1)
  const mult = new Float64Array(half + 1)
  for (let j = 0; j <= half; j += 1) {
    const k = j * dk
    cosRx[j] = Math.cos(k * r[0])
    sinRx[j] = Math.sin(k * r[0])
    cosRy[j] = Math.cos(k * r[1])
    sinRy[j] = Math.sin(k * r[1])
    cosRz[j] = Math.cos(k * r[2])
    sinRz[j] = Math.sin(k * r[2])
    d2k[j] = 2 * (Math.cos(k) - 1)
    sink[j] = Math.sin(k)
    mult[j] = j === 0 || j === half ? 1 : 2
  }
  let sxx = 0
  let syy = 0
  let szz = 0
  let sxy = 0
  let sxz = 0
  let syz = 0
  for (let ix = 0; ix <= half; ix += 1) {
    const kx = ix * dk
    const mx = mult[ix]!
    const cx = cosRx[ix]!
    const sx = sinRx[ix]!
    const d2x = d2k[ix]!
    const skx = sink[ix]!
    for (let iy = 0; iy <= half; iy += 1) {
      const ky = iy * dk
      const mxy = mx * mult[iy]!
      const cy = cosRy[iy]!
      const sy = sinRy[iy]!
      const d2y = d2k[iy]!
      const sky = sink[iy]!
      const cxy = cx * cy
      const sxyR = sx * sy
      for (let iz = 0; iz <= half; iz += 1) {
        if (ix === 0 && iy === 0 && iz === 0) continue
        const kz = iz * dk
        const lam = laplacianSymbolTs(kind, kx, ky, kz)
        const denom = pow === 1.0 ? lam : Math.pow(lam, pow)
        const invLam = (mxy * mult[iz]!) / denom
        const cz = cosRz[iz]!
        const sz = sinRz[iz]!
        const cxyz = cxy * cz * invLam
        sxx += d2x * cxyz
        syy += d2y * cxyz
        szz += d2k[iz]! * cxyz
        sxy += skx * sky * sxyR * cz * invLam
        sxz += skx * sink[iz]! * sx * cy * sz * invLam
        syz += sky * sink[iz]! * cx * sy * sz * invLam
      }
    }
  }
  const scale = (-4 * Math.PI) / (mBz * mBz * mBz)
  return [
    [scale * sxx, scale * sxy, scale * sxz],
    [scale * sxy, scale * syy, scale * syz],
    [scale * sxz, scale * syz, scale * szz],
  ]
}

export function exactCoupledDispersionEdTs(
  omega: number,
  dipole: number,
  tMat: readonly [readonly [number, number, number], readonly [number, number, number], readonly [number, number, number]],
): number {
  const dim = 16
  const h = new Float64Array(dim * dim)
  for (let a = 0; a < 4; a += 1) {
    const ea = a === 0 ? 0 : omega
    for (let b = 0; b < 4; b += 1) {
      const eb = b === 0 ? 0 : omega
      const idx = a * 4 + b
      h[idx * dim + idx] = ea + eb
    }
  }
  const d2 = dipole * dipole
  for (let i = 0; i < 3; i += 1) {
    const aEx = i + 1
    for (let j = 0; j < 3; j += 1) {
      const bEx = j + 1
      const v = d2 * tMat[i]![j]!
      const iab = aEx * 4 + bEx
      h[iab] = h[iab]! + v
      h[iab * dim] = h[iab * dim]! + v
      const ia0 = aEx * 4
      const i0b = bEx
      h[ia0 * dim + i0b] = h[ia0 * dim + i0b]! + v
      h[i0b * dim + ia0] = h[i0b * dim + ia0]! + v
    }
  }
  const { evals } = jacobiSymEigenTs(h, dim)
  return evals[0]!
}

export function pt2DispersionTs(
  omega: number,
  dipole: number,
  tMat: readonly [readonly [number, number, number], readonly [number, number, number], readonly [number, number, number]],
): number {
  let frob2 = 0
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      frob2 += tMat[i]![j]! * tMat[i]![j]!
    }
  }
  return -((dipole ** 4) / (2 * omega)) * frob2
}

export function fitLogLogSlopeTs(rs: readonly number[], ys: readonly number[]): number {
  const n = rs.length
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  for (let i = 0; i < n; i += 1) {
    const lx = Math.log(rs[i]!)
    const ly = Math.log(Math.abs(ys[i]!))
    sx += lx
    sy += ly
    sxx += lx * lx
    sxy += lx * ly
  }
  return (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

// ---------------------------------------------------------------------------
// Pillar 3: Independent TS BigInt O(1) Reversible D_4 Wave + Exact Adjoint
// ---------------------------------------------------------------------------

const TS_WAVE_SHIFT = 36n
const TS_WAVE_SCALE = 68719476736 // 2^36

function idx3Ts(x: number, y: number, z: number, ng: number): number {
  return (x * ng + y) * ng + z
}

function rickerTs(t: number, dt: number): number {
  const f0 = 0.22
  const t0 = 5.0
  const tau = t * dt - t0
  const a = Math.PI * f0 * tau
  const a2 = a * a
  return (1 - 2 * a2) * Math.exp(-a2)
}

function applyLap6D4BigInt(ng: number, u: readonly bigint[], out: bigint[]): void {
  for (let x = 0; x < ng; x += 1) {
    for (let y = 0; y < ng; y += 1) {
      for (let z = 0; z < ng; z += 1) {
        const c = idx3Ts(x, y, z, ng)
        let ax = 0n
        if (x > 0) ax += u[idx3Ts(x - 1, y, z, ng)]!
        if (x + 1 < ng) ax += u[idx3Ts(x + 1, y, z, ng)]!
        if (y > 0) ax += u[idx3Ts(x, y - 1, z, ng)]!
        if (y + 1 < ng) ax += u[idx3Ts(x, y + 1, z, ng)]!
        if (z > 0) ax += u[idx3Ts(x, y, z - 1, ng)]!
        if (z + 1 < ng) ax += u[idx3Ts(x, y, z + 1, ng)]!
        let dg = 0n
        for (const s1 of [-1, 1]) {
          for (const s2 of [-1, 1]) {
            const nx = x + s1
            const ny = y + s2
            if (nx >= 0 && nx < ng && ny >= 0 && ny < ng) dg += u[idx3Ts(nx, ny, z, ng)]!
            const nz = z + s2
            if (nx >= 0 && nx < ng && nz >= 0 && nz < ng) dg += u[idx3Ts(nx, y, nz, ng)]!
            const ny2 = y + s1
            if (ny2 >= 0 && ny2 < ng && nz >= 0 && nz < ng) dg += u[idx3Ts(x, ny2, nz, ng)]!
          }
        }
        out[c] = 2n * ax + dg - 24n * u[c]!
      }
    }
  }
}

function applyLapF64Ts(kind: StencilKind, ng: number, u: Float64Array, out: Float64Array): void {
  if (kind === 'z3') {
    for (let x = 0; x < ng; x += 1) {
      for (let y = 0; y < ng; y += 1) {
        for (let z = 0; z < ng; z += 1) {
          const c = idx3Ts(x, y, z, ng)
          let acc = -6 * u[c]!
          if (x > 0) acc += u[idx3Ts(x - 1, y, z, ng)]!
          if (x + 1 < ng) acc += u[idx3Ts(x + 1, y, z, ng)]!
          if (y > 0) acc += u[idx3Ts(x, y - 1, z, ng)]!
          if (y + 1 < ng) acc += u[idx3Ts(x, y + 1, z, ng)]!
          if (z > 0) acc += u[idx3Ts(x, y, z - 1, ng)]!
          if (z + 1 < ng) acc += u[idx3Ts(x, y, z + 1, ng)]!
          out[c] = acc
        }
      }
    }
    return
  }
  const wAx = 1 / 3
  const wDg = 1 / 6
  for (let x = 0; x < ng; x += 1) {
    for (let y = 0; y < ng; y += 1) {
      for (let z = 0; z < ng; z += 1) {
        const c = idx3Ts(x, y, z, ng)
        let ax = 0
        if (x > 0) ax += u[idx3Ts(x - 1, y, z, ng)]!
        if (x + 1 < ng) ax += u[idx3Ts(x + 1, y, z, ng)]!
        if (y > 0) ax += u[idx3Ts(x, y - 1, z, ng)]!
        if (y + 1 < ng) ax += u[idx3Ts(x, y + 1, z, ng)]!
        if (z > 0) ax += u[idx3Ts(x, y, z - 1, ng)]!
        if (z + 1 < ng) ax += u[idx3Ts(x, y, z + 1, ng)]!
        let dg = 0
        for (const s1 of [-1, 1]) {
          for (const s2 of [-1, 1]) {
            const nx = x + s1
            const ny = y + s2
            if (nx >= 0 && nx < ng && ny >= 0 && ny < ng) dg += u[idx3Ts(nx, ny, z, ng)]!
            const nz = z + s2
            if (nx >= 0 && nx < ng && nz >= 0 && nz < ng) dg += u[idx3Ts(nx, y, nz, ng)]!
            const ny2 = y + s1
            if (ny2 >= 0 && ny2 < ng && nz >= 0 && nz < ng) dg += u[idx3Ts(x, ny2, nz, ng)]!
          }
        }
        out[c] = wAx * ax + wDg * dg - 4 * u[c]!
      }
    }
  }
}

export interface ReversibleWaveParityResult {
  maxUBitDrift: bigint
  maxVBitDrift: bigint
  gradRelErrVsFd: number
  loss: number
}

export function runReversibleWaveAdjointParityTs(opts?: {
  ng?: number
  steps?: number
  damped?: boolean
  flipAdjointSign?: boolean
  corruptGradientFactor?: number
}): ReversibleWaveParityResult {
  const ng = opts?.ng ?? 8
  const steps = opts?.steps ?? 24
  const dt = 0.2
  const n = ng * ng * ng
  const damped = opts?.damped ?? false
  const flipAdjointSign = opts?.flipAdjointSign ?? false
  const gradFactor = opts?.corruptGradientFactor ?? 1.0

  const srcIdx = idx3Ts(3, 4, 2, ng)
  const receivers = [idx3Ts(2, 2, 1, ng), idx3Ts(5, 5, 1, ng), idx3Ts(2, 5, 1, ng), idx3Ts(5, 2, 1, ng)]
  const cTrue = new Float64Array(n)
  const cInit = new Float64Array(n)
  for (let x = 0; x < ng; x += 1) {
    for (let y = 0; y < ng; y += 1) {
      for (let z = 0; z < ng; z += 1) {
        const dx = x - 4.2
        const dy = y - 4.0
        const dz = z - 4.1
        const g = Math.exp(-(dx * dx + dy * dy + dz * dz) / 4.5)
        const c = idx3Ts(x, y, z, ng)
        cTrue[c] = 1.0 + 0.24 * g
        cInit[c] = 1.0 + 0.12 * g
      }
    }
  }

  const runFwdI = (cArr: Float64Array, withDamp: boolean) => {
    const u = new Array<bigint>(n).fill(0n)
    const v = new Array<bigint>(n).fill(0n)
    const lap = new Array<bigint>(n).fill(0n)
    const qInt = Array.from(cArr, (cv) => BigInt(Math.round(((cv * cv * dt * dt) / 6) * TS_WAVE_SCALE)))
    const traces: number[][] = []
    for (let t = 0; t < steps; t += 1) {
      applyLap6D4BigInt(ng, u, lap)
      const sVal = BigInt(Math.round(rickerTs(t, dt) * TS_WAVE_SCALE))
      for (let i = 0; i < n; i += 1) {
        const force = (qInt[i]! * lap[i]!) >> TS_WAVE_SHIFT
        const damp = withDamp ? v[i]! >> 6n : 0n
        v[i] = v[i]! - damp + force
      }
      v[srcIdx] = v[srcIdx]! + sVal
      for (let i = 0; i < n; i += 1) u[i] = u[i]! + v[i]!
      traces.push(receivers.map((ri) => Number(u[ri]!) / TS_WAVE_SCALE))
    }
    return { u, v, traces }
  }

  const obs = runFwdI(cTrue, false).traces
  const fwd = runFwdI(cInit, damped)

  // O(1) reverse state recovery + reverse adjoint gradient
  const u = fwd.u.slice()
  const v = fwd.v.slice()
  const lapI = new Array<bigint>(n).fill(0n)
  const qInt = Array.from(cInit, (cv) => BigInt(Math.round(((cv * cv * dt * dt) / 6) * TS_WAVE_SCALE)))
  const qF64 = Float64Array.from(cInit, (cv) => cv * cv * dt * dt)
  const bu = new Float64Array(n)
  const bv = new Float64Array(n)
  const bvt = new Float64Array(n)
  const qbvt = new Float64Array(n)
  const lapQbvt = new Float64Array(n)
  const uF64 = new Float64Array(n)
  const lapU = new Float64Array(n)
  const gradQ = new Float64Array(n)
  let loss = 0

  for (let t = steps - 1; t >= 0; t -= 1) {
    for (let ri = 0; ri < receivers.length; ri += 1) {
      const rIdx = receivers[ri]!
      const diff = Number(u[rIdx]!) / TS_WAVE_SCALE - obs[t]![ri]!
      loss += 0.5 * diff * diff
      bu[rIdx] = bu[rIdx]! + diff
    }
    const sVal = BigInt(Math.round(rickerTs(t, dt) * TS_WAVE_SCALE))
    for (let i = 0; i < n; i += 1) u[i] = u[i]! - v[i]!
    applyLap6D4BigInt(ng, u, lapI)
    v[srcIdx] = v[srcIdx]! - sVal
    for (let i = 0; i < n; i += 1) {
      const force = (qInt[i]! * lapI[i]!) >> TS_WAVE_SHIFT
      v[i] = v[i]! - force
    }
    for (let i = 0; i < n; i += 1) {
      uF64[i] = Number(u[i]!) / TS_WAVE_SCALE
      bvt[i] = bv[i]! + (flipAdjointSign ? -bu[i]! : bu[i]!)
      qbvt[i] = qF64[i]! * bvt[i]!
    }
    applyLapF64Ts('d4', ng, uF64, lapU)
    applyLapF64Ts('d4', ng, qbvt, lapQbvt)
    for (let i = 0; i < n; i += 1) {
      gradQ[i] = gradQ[i]! + bvt[i]! * lapU[i]!
      bv[i] = bvt[i]!
      bu[i] = bu[i]! + lapQbvt[i]!
    }
  }

  let maxUBitDrift = 0n
  let maxVBitDrift = 0n
  for (let i = 0; i < n; i += 1) {
    const au = u[i]! < 0n ? -u[i]! : u[i]!
    const av = v[i]! < 0n ? -v[i]! : v[i]!
    if (au > maxUBitDrift) maxUBitDrift = au
    if (av > maxVBitDrift) maxVBitDrift = av
  }

  const gradC = new Float64Array(n)
  for (let i = 0; i < n; i += 1) {
    gradC[i] = gradFactor * gradQ[i]! * 2 * cInit[i]! * dt * dt
  }

  const lossOnly = (cArr: Float64Array): number => {
    const uf = new Float64Array(n)
    const vf = new Float64Array(n)
    const lf = new Float64Array(n)
    const qf = Float64Array.from(cArr, (cv) => cv * cv * dt * dt)
    let tot = 0
    for (let t = 0; t < steps; t += 1) {
      applyLapF64Ts('d4', ng, uf, lf)
      for (let i = 0; i < n; i += 1) vf[i] = vf[i]! + qf[i]! * lf[i]!
      vf[srcIdx] = vf[srcIdx]! + rickerTs(t, dt)
      for (let i = 0; i < n; i += 1) uf[i] = uf[i]! + vf[i]!
      for (let ri = 0; ri < receivers.length; ri += 1) {
        const diff = uf[receivers[ri]!]! - obs[t]![ri]!
        tot += 0.5 * diff * diff
      }
    }
    return tot
  }

  const probes = [
    idx3Ts(4, 4, 4, ng),
    idx3Ts(3, 4, 3, ng),
    idx3Ts(4, 3, 2, ng),
    idx3Ts(5, 4, 3, ng),
    idx3Ts(3, 3, 2, ng),
    idx3Ts(4, 5, 3, ng),
  ]
  const eps = 1e-5
  let numSq = 0
  let denSq = 0
  for (const pIdx of probes) {
    const cp = Float64Array.from(cInit)
    const cm = Float64Array.from(cInit)
    cp[pIdx] = cp[pIdx]! + eps
    cm[pIdx] = cm[pIdx]! - eps
    const gFd = (lossOnly(cp) - lossOnly(cm)) / (2 * eps)
    const diff = gradC[pIdx]! - gFd
    numSq += diff * diff
    denSq += gFd * gFd
  }
  const gradRelErrVsFd = Math.sqrt(numSq) / Math.max(Math.sqrt(denSq), 1e-30)

  return { maxUBitDrift, maxVBitDrift, gradRelErrVsFd, loss }
}

export function phaseVelocityRatioTs(
  kind: StencilKind,
  kx: number,
  ky: number,
  kz: number,
  dt: number,
): number {
  const k = Math.sqrt(kx * kx + ky * ky + kz * kz)
  const lam = laplacianSymbolTs(kind, kx, ky, kz)
  const arg = Math.min(0.999999, 0.5 * dt * Math.sqrt(lam))
  const omega = (2 / dt) * Math.asin(arg)
  return omega / k
}
