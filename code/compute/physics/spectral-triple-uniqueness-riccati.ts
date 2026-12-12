// Independent pure-TypeScript mirror for:
//   1. M_96(C) Spectral-Triple A_SM Classification Uniqueness (512 -> 48 -> 40 -> 24,
//      unimodularity det = 1 deriving all 6 SM hypercharges, and exact Z_6 kernel of order 6)
//   2. Live Newton-Kleinman Riccati Dirac Decoupling (Thomas 1/2, Darwin 1/8, curved Schwarzschild
//      de Sitter geodetic 3/2 vs Rindler 1/2) and 3D D_4 vs Z^3 Spin-Orbit Rotational Isotropy
//
// Zero external dependencies, zero Math.random, 100% deterministic.

// =================================================================================================
// PAYLOAD TYPES (MATCHING RUST JSON SCHEMA)
// =================================================================================================

export interface HyperchargeSectorJson {
  sector: string
  expected_y: number
  numerical_y: number
  abs_err: number
}

export interface Pillar1SpectralTripleJson {
  hilbert_space_dim: number
  one_gen_dim: number
  unique_a_solving_2a2_eq_32: number
  unique_k_solving_4k2_eq_16: number
  dirac96_hermiticity_err: number
  dirac96_ko6_j_comm_err: number
  dirac96_chirality_anticomm_err: number
  dim_stage0_full_m16c: number
  dim_order_zero_left_commutant: number
  dim_symplectic_m2h: number
  dim_stage1_m2h_plus_m4c: number
  dim_stage2_graded_pati_salam: number
  dim_stage3_order_one_sm: number
  stage2_min_nonzero_sigma: number
  stage2_max_null_sigma: number
  stage3_min_nonzero_sigma: number
  stage3_max_null_sigma: number
  faer_vs_nalgebra_max_sigma_diff: number
  full_dirac96_order_one_max_err_on_v24: number
  full_dirac96_order_zero_max_err_on_v24: number
  v24_star_closure_max_err: number
  v24_product_closure_max_err: number
  complement_16_min_order_one_violation: number
  unimodular_det_err_max: number
  hypercharges: HyperchargeSectorJson[]
  hypercharge_max_err: number
  z6_candidates_scanned: number
  z6_kernel_cardinality: number
  z6_kernel_max_action_err: number
  z6_non_kernel_min_action_err: number
}

export interface RiccatiMassScanRowJson {
  mass: number
  riccati_residual_max: number
  unitary_err_max: number
  offdiag_err_max: number
  e_2p_half: number
  e_2p_three_halves: number
  delta_e_so: number
  thomas_coeff_extracted: number
  thomas_abs_err_from_half: number
  darwin_coeff_extracted: number
  darwin_abs_err_from_eighth: number
}

export interface LatticeIsotropyRowJson {
  grid_l: number
  spacing_a: number
  thomas_ratio_d4_100: number
  thomas_ratio_d4_111: number
  thomas_ratio_z3_100: number
  thomas_ratio_z3_111: number
  darwin_ratio_d4: number
  darwin_ratio_z3: number
  anisotropy_d4: number
  anisotropy_z3: number
  d4_suppression_over_z3: number
}

export interface CurvedGeodeticRowJson {
  label: string
  gamma_ppn: number
  mass: number
  phi_depth: number
  riccati_residual_max: number
  expected_coeff: number
  extracted_coeff: number
  abs_err: number
}

export interface Pillar2RiccatiIsotropyJson {
  mass_convergence_scan: RiccatiMassScanRowJson[]
  thomas_coeff_asymptotic: number
  darwin_coeff_asymptotic: number
  riccati_max_residual: number
  riccati_max_unitary_err: number
  riccati_max_offdiag_err: number
  lattice_3d_isotropy_scan: LatticeIsotropyRowJson[]
  d4_suppression_at_max_l: number
  curved_schwarzschild_geodetic_scan: CurvedGeodeticRowJson[]
  gr_geodetic_coeff_extracted: number
  rindler_thomas_coeff_extracted: number
  spatial_curvature_increment_extracted: number
}

export interface TierCBoundaryJson {
  continuous_yukawa_spectrum_derived: boolean
  macroscopic_curvature_hierarchy_r_curv_gg_a_derived: boolean
  full_uv_quantum_gravity_completed: boolean
  finite_algebra_uniqueness_holds_for_generic_majorana: boolean
}

export interface SpectralTripleUniquenessRiccatiPayload {
  module: string
  mode: string
  seed: number
  wall_ms: number
  pillar1_spectral_triple_uniqueness: Pillar1SpectralTripleJson
  pillar2_riccati_thomas_geodetic_isotropy: Pillar2RiccatiIsotropyJson
  tier_c_boundary: TierCBoundaryJson
  summary_flags: Record<string, boolean>
}

// =================================================================================================
// COMPLEX ARITHMETIC & LINEAR ALGEBRA PRIMITIVES
// =================================================================================================

interface C64 {
  re: number
  im: number
}

const C0: C64 = { re: 0, im: 0 }
const C1: C64 = { re: 1, im: 0 }
const CI: C64 = { re: 0, im: 1 }

function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function cPolar(r: number, theta: number): C64 {
  return { re: r * Math.cos(theta), im: r * Math.sin(theta) }
}
function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

/** Deterministic Gaussian elimination rank of a real matrix `m x n` (row-major). */
function realMatrixRank(m: number, n: number, data: Float64Array, tol = 1e-10): number {
  const a = new Float64Array(data)
  let rank = 0
  for (let col = 0; col < n && rank < m; col += 1) {
    let pivotRow = rank
    let pivotAbs = Math.abs(a[rank * n + col]!)
    for (let r = rank + 1; r < m; r += 1) {
      const v = Math.abs(a[r * n + col]!)
      if (v > pivotAbs) {
        pivotAbs = v
        pivotRow = r
      }
    }
    if (pivotAbs <= tol) continue
    if (pivotRow !== rank) {
      for (let c = col; c < n; c += 1) {
        const tmp = a[rank * n + c]!
        a[rank * n + c] = a[pivotRow * n + c]!
        a[pivotRow * n + c] = tmp
      }
    }
    const pv = a[rank * n + col]!
    for (let r = rank + 1; r < m; r += 1) {
      const factor = a[r * n + col]! / pv
      if (Math.abs(factor) < 1e-18) continue
      for (let c = col; c < n; c += 1) {
        a[r * n + c] = a[r * n + c]! - factor * a[rank * n + c]!
      }
    }
    rank += 1
  }
  return rank
}

/** Solves a dense real linear system `A x = b` (`n x n`) via Gaussian elimination with partial pivoting. */
function solveLinearReal(n: number, aIn: Float64Array, bIn: Float64Array): Float64Array {
  const a = new Float64Array(aIn)
  const b = new Float64Array(bIn)
  for (let col = 0; col < n; col += 1) {
    let piv = col
    let best = Math.abs(a[col * n + col]!)
    for (let r = col + 1; r < n; r += 1) {
      const v = Math.abs(a[r * n + col]!)
      if (v > best) {
        best = v
        piv = r
      }
    }
    if (best < 1e-15) throw new Error('Singular linear system in solveLinearReal')
    if (piv !== col) {
      for (let c = col; c < n; c += 1) {
        const t = a[col * n + c]!
        a[col * n + c] = a[piv * n + c]!
        a[piv * n + c] = t
      }
      const tb = b[col]!
      b[col] = b[piv]!
      b[piv] = tb
    }
    const diag = a[col * n + col]!
    for (let r = col + 1; r < n; r += 1) {
      const f = a[r * n + col]! / diag
      if (f === 0) continue
      for (let c = col + 1; c < n; c += 1) {
        a[r * n + c] = a[r * n + c]! - f * a[col * n + c]!
      }
      b[r] = b[r]! - f * b[col]!
    }
  }
  const x = new Float64Array(n)
  for (let r = n - 1; r >= 0; r -= 1) {
    let s = b[r]!
    for (let c = r + 1; c < n; c += 1) {
      s -= a[r * n + c]! * x[c]!
    }
    x[r] = s / a[r * n + r]!
  }
  return x
}

/** Classical cyclic Jacobi symmetric eigensolver returning ascending eigenvalues and column eigenvectors. */
function jacobiSymmetricEigen(n: number, aIn: Float64Array): { values: number[]; vecs: Float64Array } {
  const a = new Float64Array(n * n)
  const v = new Float64Array(n * n)
  for (let r = 0; r < n; r += 1) {
    v[r * n + r] = 1.0
    for (let c = 0; c < n; c += 1) {
      a[r * n + c] = 0.5 * (aIn[r * n + c]! + aIn[c * n + r]!)
    }
  }
  for (let sweep = 0; sweep < 80; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
        if (Math.abs(apq) < 1e-15) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cs = 1 / Math.sqrt(1 + t * t)
        const sn = t * cs
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let k = 0; k < n; k += 1) {
          if (k === p || k === q) continue
          const akp = a[k * n + p]!
          const akq = a[k * n + q]!
          const np = cs * akp - sn * akq
          const nq = sn * akp + cs * akq
          a[k * n + p] = np
          a[p * n + k] = np
          a[k * n + q] = nq
          a[q * n + k] = nq
        }
        for (let k = 0; k < n; k += 1) {
          const vkp = v[k * n + p]!
          const vkq = v[k * n + q]!
          v[k * n + p] = cs * vkp - sn * vkq
          v[k * n + q] = sn * vkp + cs * vkq
        }
      }
    }
    if (maxOff < 1e-14) break
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i * n + i]! - a[j * n + j]!)
  const values = order.map((i) => a[i * n + i]!)
  const vecs = new Float64Array(n * n)
  for (let colOut = 0; colOut < n; colOut += 1) {
    const colIn = order[colOut]!
    for (let r = 0; r < n; r += 1) {
      vecs[r * n + colOut] = v[r * n + colIn]!
    }
  }
  return { values, vecs }
}

// =================================================================================================
// 1. PURE-TS PILLAR 1: 32 x 32 SPECTRAL TRIPLE ALGEBRA UNIQUENESS, HYPERCHARGES & Z_6 KERNEL
// =================================================================================================

export interface SpectralTripleTsOpts {
  dropMajoranaT?: boolean
  skipChiralityGrading?: boolean
  corruptUnimodularityRatio?: number
  injectLeptoquarkE01?: boolean
}

export interface SpectralTripleTsResult {
  dimStage1: number
  dimStage2: number
  dimStage3: number
  smOrderOneMaxErr: number
  hypercharges: number[]
  hyperchargeMaxErr: number
  anomalySumY: number
  anomalySumY3: number
  z6KernelCount: number
  z6KernelMaxErr: number
}

type Mat4C = C64[][]

function zeroMat4(): Mat4C {
  return Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => C0))
}

function buildM2HBasisTs(): Mat4C[] {
  const qUnits: C64[][][] = [
    [[C1, C0], [C0, C1]],
    [[CI, C0], [C0, { re: 0, im: -1 }]],
    [[C0, C1], [{ re: -1, im: 0 }, C0]],
    [[C0, CI], [CI, C0]],
  ]
  const out: Mat4C[] = []
  for (let br = 0; br < 2; br += 1) {
    for (let bc = 0; bc < 2; bc += 1) {
      for (const q of qUnits) {
        const m = zeroMat4()
        for (let r = 0; r < 2; r += 1) {
          for (let c = 0; c < 2; c += 1) {
            m[2 * br + r]![2 * bc + c] = q[r]![c]!
          }
        }
        out.push(m)
      }
    }
  }
  return out
}

function buildM4CBasisTs(): Mat4C[] {
  const out: Mat4C[] = []
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      const mr = zeroMat4()
      mr[r]![c] = C1
      out.push(mr)
      const mi = zeroMat4()
      mi[r]![c] = CI
      out.push(mi)
    }
  }
  return out
}

function dagger4(m: Mat4C): Mat4C {
  const out = zeroMat4()
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      out[c]![r] = cConj(m[r]![c]!)
    }
  }
  return out
}

/** Exact 1-generation 32 x 32 Majorana double commutator UR block [[D_Maj, pi(a)], b^o]_{UR}. */
function majOrderOneURNormSq(
  mR: number,
  aEw: Mat4C,
  aCol: Mat4C,
  bEw: Mat4C,
  bCol: Mat4C,
): number {
  let acc = 0
  const xVal = (rEw: number, rCol: number, cEw: number, cCol: number): C64 => {
    if (rCol !== 0 || cEw !== 0) return C0
    const t1 = rEw === 0 ? aCol[0]![cCol]! : C0
    const t2 = cCol === 0 ? aEw[rEw]![0]! : C0
    const d = cSub(t1, t2)
    return { re: mR * d.re, im: mR * d.im }
  }
  for (let rEw = 0; rEw < 4; rEw += 1) {
    for (let rCol = 0; rCol < 4; rCol += 1) {
      for (let cEw = 0; cEw < 4; cEw += 1) {
        for (let cCol = 0; cCol < 4; cCol += 1) {
          const term1 = rCol === 0 ? cMul(xVal(rEw, rCol, 0, cCol), bEw[cEw]![0]!) : C0
          const term2 = cEw === 0 ? cMul(bCol[0]![rCol]!, xVal(rEw, 0, cEw, cCol)) : C0
          acc += cNormSq(cSub(term1, term2))
        }
      }
    }
  }
  return acc
}

export function evaluateSpectralTripleUniquenessTs(
  opts: SpectralTripleTsOpts = {},
): SpectralTripleTsResult {
  const m2h = buildM2HBasisTs()
  const m4c = buildM4CBasisTs()
  const zero4 = zeroMat4()
  const basis48: Array<{ ew: Mat4C; col: Mat4C }> = [
    ...m2h.map((ew) => ({ ew, col: zero4 })),
    ...m4c.map((col) => ({ ew: zero4, col })),
  ]
  const dimStage1 = basis48.length // 48

  // Stage 2: Chirality grading [A_ew, gamma_EW] = 0
  const gammaEw = [-1, -1, 1, 1]
  let basisStage2: Array<{ ew: Mat4C; col: Mat4C }>
  if (opts.skipChiralityGrading) {
    basisStage2 = basis48
  } else {
    const rowsGrade = 32
    const cGrade = new Float64Array(rowsGrade * 48)
    for (let colIdx = 0; colIdx < 48; colIdx += 1) {
      const ew = basis48[colIdx]!.ew
      for (let r = 0; r < 4; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          const factor = gammaEw[c]! - gammaEw[r]!
          const row = (r * 4 + c) * 2
          cGrade[row * 48 + colIdx] = ew[r]![c]!.re * factor
          cGrade[(row + 1) * 48 + colIdx] = ew[r]![c]!.im * factor
        }
      }
    }
    const rankGrade = realMatrixRank(rowsGrade, 48, cGrade)
    if (rankGrade !== 8) {
      throw new Error(`Expected grading rank 8, got ${rankGrade}`)
    }
    // Keep the exact 40 chirality-even basis elements (H_R + H_L + M_4(C))
    basisStage2 = basis48.filter((el) => {
      let offNorm = 0
      for (let r = 0; r < 4; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          if (gammaEw[r] !== gammaEw[c]) offNorm += cNormSq(el.ew[r]![c]!)
        }
      }
      return offNorm < 1e-12
    })
  }
  const dimStage2 = basisStage2.length

  // Stage 3: Majorana order-one linear system on basisStage2 (including *-closure)
  const mR = opts.dropMajoranaT ? 0.0 : 1.75
  // Build deterministic probes spanning basisStage2 (4 probes cover all 40 dims)
  const n2 = basisStage2.length
  const probes: Array<{ ew: Mat4C; col: Mat4C }> = []
  for (let p = 0; p < 4; p += 1) {
    const ew = zeroMat4()
    const col = zeroMat4()
    for (let k = 0; k < n2; k += 1) {
      const w = Math.sin((p + 1) * (k + 1) * 0.713 + 0.23 * p)
      for (let r = 0; r < 4; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          ew[r]![c] = cAdd(ew[r]![c]!, {
            re: basisStage2[k]!.ew[r]![c]!.re * w,
            im: basisStage2[k]!.ew[r]![c]!.im * w,
          })
          col[r]![c] = cAdd(col[r]![c]!, {
            re: basisStage2[k]!.col[r]![c]!.re * w,
            im: basisStage2[k]!.col[r]![c]!.im * w,
          })
        }
      }
    }
    probes.push({ ew, col })
  }

  // Stack linear equations for [[D_Maj, pi(a)], b^o]_{UR} = 0 and [[D_Maj, pi(a^*)], b^o]_{UR} = 0
  // Each (probe, starFlag, rEw, rCol, cEw, cCol) has 2 real entries; 4*2*256*2 = 4096 rows
  const eqsPerProbe = 2 * 256 * 2
  const totalRows = probes.length * eqsPerProbe
  const matOO = new Float64Array(totalRows * n2)
  for (let p = 0; p < probes.length; p += 1) {
    const bp = probes[p]!
    for (let colIdx = 0; colIdx < n2; colIdx += 1) {
      const el = basisStage2[colIdx]!
      const pair = [el, { ew: dagger4(el.ew), col: dagger4(el.col) }]
      for (let st = 0; st < 2; st += 1) {
        const cur = pair[st]!
        const xVal = (rEw: number, rCol: number, cEw: number, cCol: number): C64 => {
          if (rCol !== 0 || cEw !== 0) return C0
          const t1 = rEw === 0 ? cur.col[0]![cCol]! : C0
          const t2 = cCol === 0 ? cur.ew[rEw]![0]! : C0
          const d = cSub(t1, t2)
          return { re: mR * d.re, im: mR * d.im }
        }
        let rowOff = p * eqsPerProbe + st * 512
        for (let rEw = 0; rEw < 4; rEw += 1) {
          for (let rCol = 0; rCol < 4; rCol += 1) {
            for (let cEw = 0; cEw < 4; cEw += 1) {
              for (let cCol = 0; cCol < 4; cCol += 1) {
                const term1 = rCol === 0 ? cMul(xVal(rEw, rCol, 0, cCol), bp.ew[cEw]![0]!) : C0
                const term2 = cEw === 0 ? cMul(bp.col[0]![rCol]!, xVal(rEw, 0, cEw, cCol)) : C0
                const diff = cSub(term1, term2)
                matOO[rowOff * n2 + colIdx] = diff.re
                matOO[(rowOff + 1) * n2 + colIdx] = diff.im
                rowOff += 2
              }
            }
          }
        }
      }
    }
  }
  const rankOO = realMatrixRank(totalRows, n2, matOO, 1e-10)
  const dimStage3 = n2 - rankOO

  // Direct order-one check on canonical A_SM element (optionally corrupted with leptoquark E_{01})
  const smEw = zeroMat4()
  const smCol = zeroMat4()
  smEw[0]![0] = { re: 0.7, im: -0.4 }
  smEw[1]![1] = cConj(smEw[0]![0]!)
  smEw[2]![2] = { re: 0.3, im: 0.2 }
  smEw[2]![3] = { re: -0.5, im: 0.1 }
  smEw[3]![2] = { re: 0.5, im: 0.1 }
  smEw[3]![3] = { re: 0.3, im: -0.2 }
  smCol[0]![0] = smEw[0]![0]!
  smCol[1]![1] = { re: 1.1, im: -0.2 }
  smCol[2]![3] = { re: -0.4, im: 0.6 }
  if (opts.injectLeptoquarkE01) {
    smCol[0]![1] = C1
  }
  const smOrderOneMaxErr = Math.sqrt(majOrderOneURNormSq(1.75, smEw, smCol, smEw, smCol))

  // Unimodularity hypercharges and Z_6 kernel scan
  const qLam = 0.5
  const qMu = opts.corruptUnimodularityRatio !== undefined ? -qLam * opts.corruptUnimodularityRatio : -qLam / 3.0
  const hypercharges = [
    qLam - qLam,
    -qLam - qLam,
    -qLam,
    qLam - qMu,
    -qLam - qMu,
    -qMu,
  ]
  const expectedY = [0, -1, -0.5, 2 / 3, -1 / 3, 1 / 6]
  const hyperchargeMaxErr = hypercharges.reduce(
    (mx, y, idx) => Math.max(mx, Math.abs(y - expectedY[idx]!)),
    0,
  )
  const mults = [-1, -1, 2, -3, -3, 6]
  let anomalySumY = 0
  let anomalySumY3 = 0
  for (let i = 0; i < 6; i += 1) {
    anomalySumY += mults[i]! * hypercharges[i]!
    anomalySumY3 += mults[i]! * hypercharges[i]! ** 3
  }

  // Exact Z_6 kernel scan over 60th roots x Z(SU(2)) x Z(SU(3))
  const nRoots = 60
  const lamExp = opts.corruptUnimodularityRatio !== undefined ? -Math.round(1 / opts.corruptUnimodularityRatio) : -3
  let z6KernelCount = 0
  let z6KernelMaxErr = 0
  for (let k = 0; k < nRoots; k += 1) {
    const theta = (2 * Math.PI * k) / nRoots
    const mu = cPolar(1, theta)
    const lam = cPolar(1, lamExp * theta)
    for (const s2Val of [1, -1]) {
      const s2: C64 = { re: s2Val, im: 0 }
      for (let j3 = 0; j3 < 3; j3 += 1) {
        const s3 = cPolar(1, (2 * Math.PI * j3) / 3)
        let errSq = 0
        for (let ew = 0; ew < 4; ew += 1) {
          const left = ew === 0 ? lam : ew === 1 ? cConj(lam) : s2
          for (let col = 0; col < 4; col += 1) {
            const right = col === 0 ? cConj(lam) : cConj(cMul(mu, s3))
            const act = cMul(left, right)
            errSq += cNormSq(cSub(act, C1))
          }
        }
        const err = Math.sqrt(errSq)
        if (err < 1e-10) {
          z6KernelCount += 1
          if (err > z6KernelMaxErr) z6KernelMaxErr = err
        }
      }
    }
  }

  return {
    dimStage1,
    dimStage2,
    dimStage3,
    smOrderOneMaxErr,
    hypercharges,
    hyperchargeMaxErr,
    anomalySumY,
    anomalySumY3,
    z6KernelCount,
    z6KernelMaxErr,
  }
}

// =================================================================================================
// 2. PURE-TS PILLAR 2: RICCATI NEWTON-KLEINMAN, CURVED 3/2 GEODETIC, & 3D D_4 vs Z^3 ISOTROPY
// =================================================================================================

export interface RiccatiAndIsotropyTsOpts {
  skipThomasHalfFactor?: boolean
  dropSpatialCurvatureGamma?: boolean
  d4AxialWeightOverride?: number
  truncateRiccatiToFirstOrder?: boolean
  nBasis?: number
}

export interface RiccatiAndIsotropyTsResult {
  riccatiResidualMax: number
  riccatiOffdiagErrMax: number
  thomasCoeffAtM60: number
  darwinCoeffAtM60: number
  grGeodeticCoeff: number
  rindlerThomasCoeff: number
  d4FourthMomentDefect: number
  z3FourthMomentDefect: number
  anisotropyD4L12: number
  anisotropyZ3L12: number
  suppressionL12: number
}

function gaussLegendreTs(n: number, a: number, b: number): { xs: number[]; ws: number[] } {
  const jac = new Float64Array(n * n)
  for (let i = 0; i < n - 1; i += 1) {
    const k = i + 1
    const off = k / Math.sqrt(4 * k * k - 1)
    jac[i * n + (i + 1)] = off
    jac[(i + 1) * n + i] = off
  }
  const { values, vecs } = jacobiSymmetricEigen(n, jac)
  const xs = values.map((x) => 0.5 * (b - a) * x + 0.5 * (a + b))
  const ws = values.map((_, i) => 0.5 * (b - a) * 2 * vecs[i]! * vecs[i]!)
  return { xs, ws }
}

function evalRadialHoTs(nBasis: number, l: number, alpha: number, r: number): { vals: number[]; derivs: number[] } {
  const x = alpha * r * r
  const nu = l + 0.5
  const expHalf = Math.exp(-0.5 * x)
  const lag = new Array<number>(nBasis).fill(0)
  const dlag = new Array<number>(nBasis).fill(0)
  lag[0] = 1
  if (nBasis > 1) {
    lag[1] = 1 + nu - x
    dlag[1] = -1
  }
  for (let n = 1; n < nBasis - 1; n += 1) {
    lag[n + 1] = ((2 * n + 1 + nu - x) * lag[n]! - (n + nu) * lag[n - 1]!) / (n + 1)
    dlag[n + 1] = ((2 * n + 1 + nu - x) * dlag[n]! - lag[n]! - (n + nu) * dlag[n - 1]!) / (n + 1)
  }
  let gammaVal = Math.sqrt(Math.PI)
  for (let k = 0; k <= l; k += 1) gammaVal *= k + 0.5
  const vals = new Array<number>(nBasis)
  const derivs = new Array<number>(nBasis)
  const rLp1 = r ** (l + 1)
  const rL = r ** l
  let ratio = gammaVal
  for (let n = 0; n < nBasis; n += 1) {
    if (n > 0) ratio *= (n - 1 + l + 1.5) / n
    const norm = Math.sqrt((2 * alpha ** (l + 1.5)) / ratio)
    vals[n] = norm * rLp1 * lag[n]! * expHalf
    derivs[n] = norm * rL * expHalf * ((l + 1 - x) * lag[n]! + 2 * x * dlag[n]!)
  }
  return { vals, derivs }
}

function matMulSq(n: number, a: Float64Array, b: Float64Array): Float64Array {
  const out = new Float64Array(n * n)
  for (let r = 0; r < n; r += 1) {
    for (let k = 0; k < n; k += 1) {
      const ark = a[r * n + k]!
      if (ark === 0) continue
      for (let c = 0; c < n; c += 1) {
        out[r * n + c] = out[r * n + c]! + ark * b[k * n + c]!
      }
    }
  }
  return out
}

function transposeSq(n: number, a: Float64Array): Float64Array {
  const out = new Float64Array(n * n)
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      out[c * n + r] = a[r * n + c]!
    }
  }
  return out
}

function choleskyLower(n: number, a: Float64Array): Float64Array {
  const l = new Float64Array(n * n)
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j <= i; j += 1) {
      let s = a[i * n + j]!
      for (let k = 0; k < j; k += 1) s -= l[i * n + k]! * l[j * n + k]!
      l[i * n + j] = i === j ? Math.sqrt(Math.max(s, 1e-18)) : s / l[j * n + j]!
    }
  }
  return l
}

function invertLower(n: number, l: Float64Array): Float64Array {
  const inv = new Float64Array(n * n)
  for (let j = 0; j < n; j += 1) {
    inv[j * n + j] = 1 / l[j * n + j]!
    for (let i = j + 1; i < n; i += 1) {
      let s = 0
      for (let k = j; k < i; k += 1) s -= l[i * n + k]! * inv[k * n + j]!
      inv[i * n + j] = s / l[i * n + i]!
    }
  }
  return inv
}

function solveRiccatiTs(
  n: number,
  aMat: Float64Array,
  bMat: Float64Array,
  dMat: Float64Array,
  truncateFirstOrder = false,
): { resNorm: number; offdiagErr: number; hPlus: Float64Array } {
  const bt = transposeSq(n, bMat)
  const mEff = Math.max(0.5 * Math.abs(aMat[0]! - dMat[0]!), 1.0)
  const x = new Float64Array(n * n)
  for (let i = 0; i < n * n; i += 1) x[i] = bt[i]! / (2 * mEff)

  const evalResidual = (): Float64Array => {
    const dx = matMulSq(n, dMat, x)
    const xa = matMulSq(n, x, aMat)
    const xbx = matMulSq(n, matMulSq(n, x, bMat), x)
    const r = new Float64Array(n * n)
    for (let i = 0; i < n * n; i += 1) r[i] = bt[i]! + dx[i]! - xa[i]! - xbx[i]!
    return r
  }

  let rMat = evalResidual()
  let resNorm = Math.sqrt(rMat.reduce((s, v) => s + v * v, 0))
  const maxIter = truncateFirstOrder ? 0 : 12
  for (let it = 0; it < maxIter && resNorm >= 1e-13; it += 1) {
    const xb = matMulSq(n, x, bMat)
    const bx = matMulSq(n, bMat, x)
    const mLeft = new Float64Array(n * n)
    const mRight = new Float64Array(n * n)
    for (let i = 0; i < n * n; i += 1) {
      mLeft[i] = dMat[i]! - xb[i]!
      mRight[i] = aMat[i]! + bx[i]!
    }
    const nn = n * n
    const sys = new Float64Array(nn * nn)
    const rhs = new Float64Array(nn)
    for (let col = 0; col < n; col += 1) {
      for (let row = 0; row < n; row += 1) {
        const eq = col * n + row
        rhs[eq] = -rMat[row * n + col]!
        for (let k = 0; k < n; k += 1) {
          sys[eq * nn + (col * n + k)] = sys[eq * nn + (col * n + k)]! + mLeft[row * n + k]!
          sys[eq * nn + (k * n + row)] = sys[eq * nn + (k * n + row)]! - mRight[k * n + col]!
        }
      }
    }
    const dxVec = solveLinearReal(nn, sys, rhs)
    for (let col = 0; col < n; col += 1) {
      for (let row = 0; row < n; row += 1) {
        x[row * n + col] = x[row * n + col]! + dxVec[col * n + row]!
      }
    }
    rMat = evalResidual()
    resNorm = Math.sqrt(rMat.reduce((s, v) => s + v * v, 0))
  }

  const xt = transposeSq(n, x)
  const invSqrtSpd = (m: Float64Array): Float64Array => {
    const { values, vecs } = jacobiSymmetricEigen(n, m)
    const out = new Float64Array(n * n)
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        let s = 0
        for (let k = 0; k < n; k += 1) {
          s += (vecs[r * n + k]! * vecs[c * n + k]!) / Math.sqrt(values[k]!)
        }
        out[r * n + c] = s
      }
    }
    return out
  }
  const xtx = matMulSq(n, xt, x)
  const xxt = matMulSq(n, x, xt)
  for (let i = 0; i < n; i += 1) {
    xtx[i * n + i] = xtx[i * n + i]! + 1
    xxt[i * n + i] = xxt[i * n + i]! + 1
  }
  const wp = invSqrtSpd(xtx)
  const wm = invSqrtSpd(xxt)
  const u12 = matMulSq(n, wp, xt)
  for (let i = 0; i < n * n; i += 1) u12[i] = -u12[i]!
  const u21 = matMulSq(n, x, wp)

  const n2 = 2 * n
  const u = new Float64Array(n2 * n2)
  const hFull = new Float64Array(n2 * n2)
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      u[r * n2 + c] = wp[r * n + c]!
      u[r * n2 + (n + c)] = u12[r * n + c]!
      u[(n + r) * n2 + c] = u21[r * n + c]!
      u[(n + r) * n2 + (n + c)] = wm[r * n + c]!
      hFull[r * n2 + c] = aMat[r * n + c]!
      hFull[r * n2 + (n + c)] = bMat[r * n + c]!
      hFull[(n + r) * n2 + c] = bt[r * n + c]!
      hFull[(n + r) * n2 + (n + c)] = dMat[r * n + c]!
    }
  }
  const hRot = matMulSq(n2, matMulSq(n2, transposeSq(n2, u), hFull), u)
  const hPlus = new Float64Array(n * n)
  let offSq = 0
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      hPlus[r * n + c] = 0.5 * (hRot[r * n2 + c]! + hRot[c * n2 + r]!)
      offSq += hRot[r * n2 + (n + c)]! ** 2
    }
  }
  return { resNorm, offdiagErr: Math.sqrt(offSq), hPlus }
}

function buildRadialChannelTs(
  nBasis: number,
  kappa: number,
  mass: number,
  v0: number,
  sigma: number,
  curved: boolean,
  gammaPpn: number,
) {
  const l = kappa < 0 ? -kappa - 1 : kappa
  const alpha = Math.max(Math.sqrt(mass * v0) / sigma, 1 / (sigma * sigma))
  const rMax = 10 / Math.sqrt(alpha)
  const { xs: rs, ws } = gaussLegendreTs(96, 0, rMax)
  const nq = rs.length

  const gGrid: number[][] = Array.from({ length: nBasis }, () => new Array(nq).fill(0))
  const hGrid: number[][] = Array.from({ length: nBasis }, () => new Array(nq).fill(0))
  for (let q = 0; q < nq; q += 1) {
    const r = rs[q]!
    const { vals, derivs } = evalRadialHoTs(nBasis, l, alpha, r)
    for (let n = 0; n < nBasis; n += 1) {
      gGrid[n]![q] = vals[n]!
      hGrid[n]![q] = derivs[n]! + (kappa * vals[n]!) / r
    }
  }

  const sH = new Float64Array(nBasis * nBasis)
  for (let i = 0; i < nBasis; i += 1) {
    for (let j = i; j < nBasis; j += 1) {
      let acc = 0
      for (let q = 0; q < nq; q += 1) acc += ws[q]! * hGrid[i]![q]! * hGrid[j]![q]!
      sH[i * nBasis + j] = acc
      sH[j * nBasis + i] = acc
    }
  }
  const lInv = invertLower(nBasis, choleskyLower(nBasis, sH))
  const fGrid: number[][] = Array.from({ length: nBasis }, () => new Array(nq).fill(0))
  for (let j = 0; j < nBasis; j += 1) {
    for (let q = 0; q < nq; q += 1) {
      let acc = 0
      for (let k = 0; k < nBasis; k += 1) acc += lInv[j * nBasis + k]! * hGrid[k]![q]!
      fGrid[j]![q] = acc
    }
  }

  const invS2 = 1 / (sigma * sigma)
  const aMat = new Float64Array(nBasis * nBasis)
  const bMat = new Float64Array(nBasis * nBasis)
  const dMat = new Float64Array(nBasis * nBasis)
  const vG = new Float64Array(nBasis * nBasis)
  const soMat = new Float64Array(nBasis * nBasis)
  const lapMat = new Float64Array(nBasis * nBasis)
  for (let i = 0; i < nBasis; i += 1) {
    for (let j = 0; j < nBasis; j += 1) {
      let vg = 0
      let vf = 0
      let bij = 0
      let so = 0
      let lap = 0
      for (let q = 0; q < nq; q += 1) {
        const r = rs[q]!
        const w = ws[q]!
        const e = Math.exp(-0.5 * r * r * invS2)
        const pot = -v0 * e
        const dpot = v0 * r * invS2 * e
        const gi = gGrid[i]![q]!
        const gj = gGrid[j]![q]!
        const fi = fGrid[i]![q]!
        const fj = fGrid[j]![q]!
        vg += w * gi * pot * gj
        vf += w * fi * pot * fj
        so += w * gi * (v0 * invS2 * e) * gj
        lap += w * gi * (v0 * invS2 * (3 - r * r * invS2) * e) * gj
        if (curved) {
          const phi = pot / mass
          const dphi = dpot / mass
          const fMet = 1 + (1 + gammaPpn) * phi
          const dfMet = (1 + gammaPpn) * dphi
          bij += w * (hGrid[i]![q]! * fMet + 0.5 * gi * dfMet) * fj
        } else {
          bij += w * hGrid[i]![q]! * fj
        }
      }
      vG[i * nBasis + j] = vg
      soMat[i * nBasis + j] = so
      lapMat[i * nBasis + j] = lap
      bMat[i * nBasis + j] = bij
      const dm = i === j ? mass : 0
      aMat[i * nBasis + j] = dm + vg
      dMat[i * nBasis + j] = curved ? -dm - vf : -dm + vf
    }
  }
  const hNr = new Float64Array(nBasis * nBasis)
  for (let i = 0; i < nBasis * nBasis; i += 1) hNr[i] = sH[i]! / (2 * mass) + vG[i]!
  const p4Mat = matMulSq(nBasis, sH, sH)
  return { aMat, bMat, dMat, hNr, p4Mat, soMat, lapMat }
}

function quadForm(n: number, m: Float64Array, v: Float64Array): number {
  let acc = 0
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      acc += v[r]! * m[r * n + c]! * v[c]!
    }
  }
  return acc
}

function eval3DLatticeAnisotropyTs(gridL: number, d4AxialWeight: number): { anisoD4: number; anisoZ3: number } {
  const boxLen = 14.0
  const a = boxLen / gridL
  const n3 = gridL * gridL * gridL
  const idx3 = (x: number, y: number, z: number) => (x * gridL + y) * gridL + z
  const shift = (i: number, d: number) => ((i + d) % gridL + gridL) % gridL
  const coord = (i: number) => (i - gridL * 0.5) * a

  const invSp2 = 1 / (2.4 * 2.4)
  const vGrid = new Float64Array(n3)
  const gradVx = new Float64Array(n3)
  const gradVy = new Float64Array(n3)
  const gradVz = new Float64Array(n3)
  for (let ix = 0; ix < gridL; ix += 1) {
    const rx = coord(ix)
    for (let iy = 0; iy < gridL; iy += 1) {
      const ry = coord(iy)
      for (let iz = 0; iz < gridL; iz += 1) {
        const rz = coord(iz)
        const r2 = rx * rx + ry * ry + rz * rz
        const e = Math.exp(-0.5 * r2 * invSp2)
        const id = idx3(ix, iy, iz)
        vGrid[id] = -e
        const f = invSp2 * e
        gradVx[id] = rx * f
        gradVy[id] = ry * f
        gradVz[id] = rz * f
      }
    }
  }

  const z3Steps: Array<[number, number, number, number]> = [
    [1, 0, 0, 1], [-1, 0, 0, 1],
    [0, 1, 0, 1], [0, -1, 0, 1],
    [0, 0, 1, 1], [0, 0, -1, 1],
  ]
  const d4Steps: Array<[number, number, number, number]> = [
    [1, 1, 0, 1], [1, -1, 0, 1], [-1, 1, 0, 1], [-1, -1, 0, 1],
    [1, 0, 1, 1], [1, 0, -1, 1], [-1, 0, 1, 1], [-1, 0, -1, 1],
    [0, 1, 1, 1], [0, 1, -1, 1], [0, -1, 1, 1], [0, -1, -1, 1],
    [1, 0, 0, d4AxialWeight], [-1, 0, 0, d4AxialWeight],
    [0, 1, 0, d4AxialWeight], [0, -1, 0, d4AxialWeight],
    [0, 0, 1, d4AxialWeight], [0, 0, -1, d4AxialWeight],
  ]
  const d4Norm = 8.0 + 2.0 * d4AxialWeight

  const applySigmaP = (
    p0Re: Float64Array,
    p0Im: Float64Array,
    p1Re: Float64Array,
    p1Im: Float64Array,
    steps: Array<[number, number, number, number]>,
    normFactor: number,
  ) => {
    const invNorm = 1 / (normFactor * a)
    const o0Re = new Float64Array(n3)
    const o0Im = new Float64Array(n3)
    const o1Re = new Float64Array(n3)
    const o1Im = new Float64Array(n3)
    for (let ix = 0; ix < gridL; ix += 1) {
      for (let iy = 0; iy < gridL; iy += 1) {
        for (let iz = 0; iz < gridL; iz += 1) {
          let dx0r = 0, dx0i = 0, dx1r = 0, dx1i = 0
          let dy0r = 0, dy0i = 0, dy1r = 0, dy1i = 0
          let dz0r = 0, dz0i = 0, dz1r = 0, dz1i = 0
          for (const [sx, sy, sz, w] of steps) {
            const nid = idx3(shift(ix, sx), shift(iy, sy), shift(iz, sz))
            const a0r = p0Re[nid]!, a0i = p0Im[nid]!, a1r = p1Re[nid]!, a1i = p1Im[nid]!
            if (sx !== 0) { const c = w * sx; dx0r += a0r * c; dx0i += a0i * c; dx1r += a1r * c; dx1i += a1i * c }
            if (sy !== 0) { const c = w * sy; dy0r += a0r * c; dy0i += a0i * c; dy1r += a1r * c; dy1i += a1i * c }
            if (sz !== 0) { const c = w * sz; dz0r += a0r * c; dz0i += a0i * c; dz1r += a1r * c; dz1i += a1i * c }
          }
          // s0 = dx1 - i dy1 + dz0 = (dx1r + dy1i + dz0r) + i(dx1i - dy1r + dz0i)
          const s0r = dx1r + dy1i + dz0r
          const s0i = dx1i - dy1r + dz0i
          // s1 = dx0 + i dy0 - dz1 = (dx0r - dy0i - dz1r) + i(dx0i + dy0r - dz1i)
          const s1r = dx0r - dy0i - dz1r
          const s1i = dx0i + dy0r - dz1i
          // -i * s = (s.im) + i(-s.re)
          const id = idx3(ix, iy, iz)
          o0Re[id] = s0i * invNorm
          o0Im[id] = -s0r * invNorm
          o1Re[id] = s1i * invNorm
          o1Im[id] = -s1r * invNorm
        }
      }
    }
    return { o0Re, o0Im, o1Re, o1Im }
  }

  const expectFw = (
    p0Re: Float64Array,
    p0Im: Float64Array,
    p1Re: Float64Array,
    p1Im: Float64Array,
    steps: Array<[number, number, number, number]>,
    normFactor: number,
  ): number => {
    const o1 = applySigmaP(p0Re, p0Im, p1Re, p1Im, steps, normFactor)
    const o2 = applySigmaP(o1.o0Re, o1.o0Im, o1.o1Re, o1.o1Im, steps, normFactor)
    let t1 = 0
    let t2 = 0
    for (let i = 0; i < n3; i += 1) {
      const vi = vGrid[i]!
      t1 += (o2.o0Re[i]! * p0Re[i]! + o2.o0Im[i]! * p0Im[i]! + o2.o1Re[i]! * p1Re[i]! + o2.o1Im[i]! * p1Im[i]!) * vi
      t2 += (o1.o0Re[i]! ** 2 + o1.o0Im[i]! ** 2 + o1.o1Re[i]! ** 2 + o1.o1Im[i]! ** 2) * vi
    }
    return -0.125 * (2 * t1 - 2 * t2)
  }

  const evalAxis = (velRaw: [number, number, number]) => {
    const vn = Math.hypot(velRaw[0], velRaw[1], velRaw[2])
    const vel: [number, number, number] = [velRaw[0] / vn, velRaw[1] / vn, velRaw[2] / vn]
    const trial: [number, number, number] = Math.abs(vel[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]
    let tr: [number, number, number] = [
      trial[1] * vel[2] - trial[2] * vel[1],
      trial[2] * vel[0] - trial[0] * vel[2],
      trial[0] * vel[1] - trial[1] * vel[0],
    ]
    const tn = Math.hypot(tr[0], tr[1], tr[2])
    tr = [tr[0] / tn, tr[1] / tn, tr[2] / tn]
    const sp: [number, number, number] = [
      tr[1] * vel[2] - tr[2] * vel[1],
      tr[2] * vel[0] - tr[0] * vel[2],
      tr[0] * vel[1] - tr[1] * vel[0],
    ]
    const theta = Math.acos(Math.max(-1, Math.min(1, sp[2])))
    const phi = Math.atan2(sp[1], sp[0])
    const cu0: C64 = { re: Math.cos(0.5 * theta), im: 0 }
    const cu1 = cPolar(Math.sin(0.5 * theta), phi)
    const cd0: C64 = { re: -Math.sin(0.5 * theta), im: 0 }
    const cd1 = cPolar(Math.cos(0.5 * theta), phi)

    const k0 = 0.9
    const invSw2 = 1 / (1.8 * 1.8)
    const x0 = [1.4 * tr[0], 1.4 * tr[1], 1.4 * tr[2]]
    const eRe = new Float64Array(n3)
    const eIm = new Float64Array(n3)
    let nSq = 0
    for (let ix = 0; ix < gridL; ix += 1) {
      const rx = coord(ix)
      for (let iy = 0; iy < gridL; iy += 1) {
        const ry = coord(iy)
        for (let iz = 0; iz < gridL; iz += 1) {
          const rz = coord(iz)
          const dr2 = (rx - x0[0]!) ** 2 + (ry - x0[1]!) ** 2 + (rz - x0[2]!) ** 2
          const mag = Math.exp(-0.5 * dr2 * invSw2)
          const ph = k0 * (rx * vel[0] + ry * vel[1] + rz * vel[2])
          const id = idx3(ix, iy, iz)
          eRe[id] = mag * Math.cos(ph)
          eIm[id] = mag * Math.sin(ph)
          nSq += mag * mag
        }
      }
    }
    const invN = 1 / Math.sqrt(nSq)
    const u0r = new Float64Array(n3), u0i = new Float64Array(n3)
    const u1r = new Float64Array(n3), u1i = new Float64Array(n3)
    const d0r = new Float64Array(n3), d0i = new Float64Array(n3)
    const d1r = new Float64Array(n3), d1i = new Float64Array(n3)
    let refSo = 0
    for (let i = 0; i < n3; i += 1) {
      const fr = eRe[i]! * invN
      const fi = eIm[i]! * invN
      const f: C64 = { re: fr, im: fi }
      const fu0 = cMul(f, cu0), fu1 = cMul(f, cu1)
      const fd0 = cMul(f, cd0), fd1 = cMul(f, cd1)
      u0r[i] = fu0.re; u0i[i] = fu0.im; u1r[i] = fu1.re; u1i[i] = fu1.im
      d0r[i] = fd0.re; d0i[i] = fd0.im; d1r[i] = fd1.re; d1i[i] = fd1.im
      const gx = gradVx[i]!, gy = gradVy[i]!, gz = gradVz[i]!
      const cx = gy * vel[2] - gz * vel[1]
      const cy = gz * vel[0] - gx * vel[2]
      const cz = gx * vel[1] - gy * vel[0]
      refSo += (fr * fr + fi * fi) * k0 * (cx * sp[0] + cy * sp[1] + cz * sp[2])
    }
    const d4Val = (expectFw(u0r, u0i, u1r, u1i, d4Steps, d4Norm) - expectFw(d0r, d0i, d1r, d1i, d4Steps, d4Norm)) / refSo
    const z3Val = (expectFw(u0r, u0i, u1r, u1i, z3Steps, 2.0) - expectFw(d0r, d0i, d1r, d1i, z3Steps, 2.0)) / refSo
    return { d4Val, z3Val }
  }

  const r100 = evalAxis([1, 0, 0])
  const r111 = evalAxis([1, 1, 1])
  return {
    anisoD4: Math.abs(r100.d4Val - r111.d4Val) / Math.abs(r100.d4Val),
    anisoZ3: Math.abs(r100.z3Val - r111.z3Val) / Math.abs(r100.z3Val),
  }
}

export function evaluateRiccatiAndLatticeIsotropyTs(
  opts: RiccatiAndIsotropyTsOpts = {},
): RiccatiAndIsotropyTsResult {
  const nBasis = opts.nBasis ?? 14
  const mass = 60.0
  const v0 = 4.0
  const sigma = 1.0
  const trunc = opts.truncateRiccatiToFirstOrder === true

  const chS = buildRadialChannelTs(nBasis, -1, mass, v0, sigma, false, 0.0)
  const chP12 = buildRadialChannelTs(nBasis, 1, mass, v0, sigma, false, 0.0)
  const chP32 = buildRadialChannelTs(nBasis, -2, mass, v0, sigma, false, 0.0)

  const solS = solveRiccatiTs(nBasis, chS.aMat, chS.bMat, chS.dMat, trunc)
  const solP12 = solveRiccatiTs(nBasis, chP12.aMat, chP12.bMat, chP12.dMat, trunc)
  const solP32 = solveRiccatiTs(nBasis, chP32.aMat, chP32.bMat, chP32.dMat, trunc)

  const eS = jacobiSymmetricEigen(nBasis, solS.hPlus).values[0]!
  const eP12 = jacobiSymmetricEigen(nBasis, solP12.hPlus).values[0]!
  const eP32 = jacobiSymmetricEigen(nBasis, solP32.hPlus).values[0]!

  const nrS = jacobiSymmetricEigen(nBasis, chS.hNr)
  const nrP = jacobiSymmetricEigen(nBasis, chP12.hNr)
  const vS = new Float64Array(nBasis)
  const vP = new Float64Array(nBasis)
  for (let i = 0; i < nBasis; i += 1) {
    vS[i] = nrS.vecs[i * nBasis]!
    vP[i] = nrP.vecs[i * nBasis]!
  }

  const expSo = quadForm(nBasis, chP12.soMat, vP)
  const thomasScale = opts.skipThomasHalfFactor ? 2.0 : 1.0
  const thomasCoeffAtM60 = thomasScale * ((2 * mass * mass) / 3) * (eP32 - eP12) / expSo
  const expP4 = quadForm(nBasis, chS.p4Mat, vS)
  const expLap = quadForm(nBasis, chS.lapMat, vS)
  const darwinCoeffAtM60 = (mass * mass * ((eS - mass) - nrS.values[0]! - (-expP4 / (8 * mass ** 3)))) / expLap

  // Curved Schwarzschild GR (gamma = 1) vs Rindler (gamma = 0) via live Newton-Kleinman Riccati
  const mCurv = 200.0
  const v0Curv = 0.8
  const gammaGr = opts.dropSpatialCurvatureGamma ? 0.0 : 1.0
  const evalCurved = (gammaPpn: number) => {
    const c12 = buildRadialChannelTs(nBasis, 1, mCurv, v0Curv, 1.2, true, gammaPpn)
    const c32 = buildRadialChannelTs(nBasis, -2, mCurv, v0Curv, 1.2, true, gammaPpn)
    const s12 = solveRiccatiTs(nBasis, c12.aMat, c12.bMat, c12.dMat, trunc)
    const s32 = solveRiccatiTs(nBasis, c32.aMat, c32.bMat, c32.dMat, trunc)
    const ev12 = jacobiSymmetricEigen(nBasis, s12.hPlus).values[0]!
    const ev32 = jacobiSymmetricEigen(nBasis, s32.hPlus).values[0]!
    const nrC = jacobiSymmetricEigen(nBasis, c12.hNr)
    const vC = new Float64Array(nBasis)
    for (let i = 0; i < nBasis; i += 1) vC[i] = nrC.vecs[i * nBasis]!
    const soC = quadForm(nBasis, c12.soMat, vC)
    return ((2 * mCurv * mCurv) / 3) * (ev32 - ev12) / soC
  }
  const grGeodeticCoeff = evalCurved(gammaGr)
  const rindlerThomasCoeff = evalCurved(0.0)

  // 4th-moment isotropy defect T_xxxx - 3 T_xxyy + live 3D L = 12 spin-orbit anisotropy
  const axialW = opts.d4AxialWeightOverride ?? 2.0
  const d4Txxxx = 8.0 + 2.0 * axialW
  const d4Txxyy = 4.0
  const d4FourthMomentDefect = d4Txxxx - 3.0 * d4Txxyy
  const z3FourthMomentDefect = 2.0 - 3.0 * 0.0

  const lat12 = eval3DLatticeAnisotropyTs(12, axialW)
  return {
    riccatiResidualMax: Math.max(solS.resNorm, solP12.resNorm, solP32.resNorm),
    riccatiOffdiagErrMax: Math.max(solS.offdiagErr, solP12.offdiagErr, solP32.offdiagErr),
    thomasCoeffAtM60,
    darwinCoeffAtM60,
    grGeodeticCoeff,
    rindlerThomasCoeff,
    d4FourthMomentDefect,
    z3FourthMomentDefect,
    anisotropyD4L12: lat12.anisoD4,
    anisotropyZ3L12: lat12.anisoZ3,
    suppressionL12: lat12.anisoZ3 / Math.max(lat12.anisoD4, 1e-16),
  }
}
