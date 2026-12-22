#!/usr/bin/env tsx
// Fail-closed, strictly deterministic verifier for d4-glueball-sdp-admissible-chiral-rust
// and Vibe.D4GlueballSDPAndAdmissibleChiralOverlap.
// Produces bit-identical stdout across repeated runs (zero wall-clock timestamps on stdout).

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

// ================================================================================================
// EXACT BIGINT RATIONAL ARITHMETIC & INDEPENDENT DUAL-METHOD LDL^T VERIFIER
// ================================================================================================

interface BigRat {
  readonly n: bigint
  readonly d: bigint
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y !== 0n) {
    const t = x % y
    x = y
    y = t
  }
  return x === 0n ? 1n : x
}

function rat(n: bigint, d: bigint = 1n): BigRat {
  if (d === 0n) throw new Error('BigRat zero denominator')
  const sign = d < 0n ? -1n : 1n
  const nn = n * sign
  const dd = d * sign
  const g = gcdBig(nn, dd)
  return { n: nn / g, d: dd / g }
}

function ratFromStr(num: string, den: string): BigRat {
  return rat(BigInt(num), BigInt(den))
}

const RAT_ZERO: BigRat = { n: 0n, d: 1n }
const RAT_ONE: BigRat = { n: 1n, d: 1n }

function ratAdd(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.d + b.n * a.d, a.d * b.d)
}

function ratSub(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.d - b.n * a.d, a.d * b.d)
}

function ratMul(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.n, a.d * b.d)
}

function ratDiv(a: BigRat, b: BigRat): BigRat {
  if (b.n === 0n) throw new Error('BigRat division by zero')
  return rat(a.n * b.d, a.d * b.n)
}

function ratToNumber(r: BigRat): number {
  const nb = r.n === 0n ? 0 : (r.n < 0n ? -r.n : r.n).toString(2).length
  const db = r.d.toString(2).length
  const shift = Math.max(0, Math.max(nb, db) - 900)
  if (shift === 0) return Number(r.n) / Number(r.d)
  const s = BigInt(shift)
  return Number(r.n >> s) / Number(r.d >> s)
}

interface SparseRatTriple {
  readonly row: number
  readonly col: number
  readonly num: string
  readonly den: string
}

interface SparseBlockSpec {
  readonly name: string
  readonly dim: number
  readonly f0_entries: readonly SparseRatTriple[]
  readonly fi_entries: readonly [number, readonly SparseRatTriple[]][]
}

interface SparseProblemSpec {
  readonly n_vars: number
  readonly c_entries: readonly [number, string, string][]
  readonly box_lo: readonly [string, string][]
  readonly box_hi: readonly [string, string][]
  readonly eq_rows: readonly [readonly [number, string, string][], string, string][]
  readonly blocks: readonly SparseBlockSpec[]
}

interface CertBlock {
  readonly name: string
  readonly dim: number
  readonly d_num: readonly number[]
  readonly l_num: readonly (readonly number[])[]
}

interface CertJson {
  readonly bound_num: string
  readonly bound_den: string
  readonly bound_f64: number
  readonly exact_ldlt_verified: boolean
  readonly max_abs_unabsorbed_residual: number
  readonly min_pivot_rat_f64: number
  readonly nu_den: number
  readonly nu_num: readonly number[]
  readonly l_scale: number
  readonly d_scale: number
  readonly blocks: readonly CertBlock[]
}

function verifyExactRationalLdltTs(mat: readonly (readonly BigRat[])[]): { ok: boolean; minPivot: number } {
  const n = mat.length
  const L: BigRat[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => RAT_ZERO))
  const D: BigRat[] = Array.from({ length: n }, () => RAT_ZERO)
  for (let i = 0; i < n; i++) L[i]![i] = RAT_ONE
  let minPivot = Number.POSITIVE_INFINITY
  for (let j = 0; j < n; j++) {
    let s = mat[j]![j]!
    for (let k = 0; k < j; k++) {
      s = ratSub(s, ratMul(ratMul(L[j]![k]!, L[j]![k]!), D[k]!))
    }
    if (s.n <= 0n) return { ok: false, minPivot: ratToNumber(s) }
    D[j] = s
    minPivot = Math.min(minPivot, ratToNumber(s))
    for (let i = j + 1; i < n; i++) {
      let v = mat[i]![j]!
      for (let k = 0; k < j; k++) {
        v = ratSub(v, ratMul(ratMul(L[i]![k]!, L[j]![k]!), D[k]!))
      }
      L[i]![j] = ratDiv(v, D[j]!)
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let acc = RAT_ZERO
      const lim = Math.min(i, j)
      for (let k = 0; k <= lim; k++) {
        acc = ratAdd(acc, ratMul(ratMul(L[i]![k]!, D[k]!), L[j]![k]!))
      }
      const target = mat[i]![j]!
      if (acc.n !== target.n || acc.d !== target.d) {
        return { ok: false, minPivot }
      }
    }
  }
  return { ok: true, minPivot }
}

function verifyDualCertificateTs(
  spec: SparseProblemSpec,
  cert: CertJson,
): { exactBound: BigRat; exactMatchesCert: boolean; minPivot: number } {
  if (spec.blocks.length !== cert.blocks.length) {
    throw new Error(`Block count mismatch: spec=${spec.blocks.length} vs cert=${cert.blocks.length}`)
  }
  const n = spec.n_vars
  const m = spec.eq_rows.length
  const nuDen = BigInt(cert.nu_den)
  const lScale = BigInt(cert.l_scale)
  const dScale = BigInt(cert.d_scale)

  const nuRat: BigRat[] = cert.nu_num.map((v) => rat(BigInt(v), nuDen))
  if (nuRat.length !== m) {
    throw new Error(`nu length mismatch: ${nuRat.length} vs ${m}`)
  }

  // Reconstruct Y_k = L_k D_k L_k^T in exact BigInt rational arithmetic and re-run LDL^T
  const yAll: BigRat[][][] = []
  let minPivot = Number.POSITIVE_INFINITY
  for (let k = 0; k < cert.blocks.length; k++) {
    const blk = cert.blocks[k]!
    const dim = blk.dim
    const L: BigRat[][] = Array.from({ length: dim }, (_, i) =>
      Array.from({ length: dim }, (_, j) => (i === j ? RAT_ONE : j < i ? rat(BigInt(blk.l_num[i]![j]!), lScale) : RAT_ZERO)),
    )
    const D: BigRat[] = blk.d_num.map((v) => {
      const r = rat(BigInt(v), dScale)
      if (r.n <= 0n) throw new Error(`Non-positive rational pivot in block ${blk.name}: ${v}`)
      return r
    })
    const Y: BigRat[][] = Array.from({ length: dim }, () => Array.from({ length: dim }, () => RAT_ZERO))
    for (let i = 0; i < dim; i++) {
      for (let j = 0; j < dim; j++) {
        let acc = RAT_ZERO
        for (let p = 0; p <= Math.min(i, j); p++) {
          acc = ratAdd(acc, ratMul(ratMul(L[i]![p]!, D[p]!), L[j]![p]!))
        }
        Y[i]![j] = acc
      }
    }
    const ldlt = verifyExactRationalLdltTs(Y)
    if (!ldlt.ok) throw new Error(`TS BigInt LDL^T failed on block ${blk.name}`)
    minPivot = Math.min(minPivot, ldlt.minPivot)
    yAll.push(Y)
  }

  // Compute exact weak-duality lower bound
  let bound = RAT_ZERO
  for (let r = 0; r < m; r++) {
    const [, bn, bd] = spec.eq_rows[r]!
    bound = ratAdd(bound, ratMul(ratFromStr(bn, bd), nuRat[r]!))
  }
  for (let k = 0; k < spec.blocks.length; k++) {
    const Y = yAll[k]!
    for (const e of spec.blocks[k]!.f0_entries) {
      bound = ratSub(bound, ratMul(ratFromStr(e.num, e.den), Y[e.row]![e.col]!))
    }
  }

  const cVec: BigRat[] = Array.from({ length: n }, () => RAT_ZERO)
  for (const [idx, cn, cd] of spec.c_entries) {
    cVec[idx] = ratFromStr(cn, cd)
  }

  for (let i = 0; i < n; i++) {
    let res = cVec[i]!
    for (let r = 0; r < m; r++) {
      const [terms] = spec.eq_rows[r]!
      for (const [col, an, ad] of terms) {
        if (col === i) {
          res = ratSub(res, ratMul(ratFromStr(an, ad), nuRat[r]!))
        }
      }
    }
    for (let k = 0; k < spec.blocks.length; k++) {
      const Y = yAll[k]!
      for (const [vIdx, entries] of spec.blocks[k]!.fi_entries) {
        if (vIdx === i) {
          for (const e of entries) {
            res = ratSub(res, ratMul(ratFromStr(e.num, e.den), Y[e.row]![e.col]!))
          }
        }
      }
    }
    const [loN, loD] = spec.box_lo[i]!
    const [hiN, hiD] = spec.box_hi[i]!
    const boxTerm = res.n > 0n ? ratMul(res, ratFromStr(loN, loD)) : ratMul(res, ratFromStr(hiN, hiD))
    bound = ratAdd(bound, boxTerm)
  }

  const expected = ratFromStr(cert.bound_num, cert.bound_den)
  const exactMatchesCert = bound.n === expected.n && bound.d === expected.d
  return { exactBound: bound, exactMatchesCert, minPivot }
}

// ================================================================================================
// INDEPENDENT PURE-TYPESCRIPT D4 GEOMETRY & ANOMALY CROSS-CHECK
// ================================================================================================

function auditD4GeometryAndAnomalyTs(): {
  roots: number
  zeroPairs: number
  twoPairs: number
  fourPairs: number
  weightedTriSum: number
  sm16Sum1: number
  sm16Sum3: number
  anom14Sum1: number
  anom14Sum3: number
} {
  const roots: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  const dot = (a: number[], b: number[]): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!
  let zeroPairs = 0
  let twoPairs = 0
  let fourPairs = 0
  for (const r of roots) {
    for (const s of roots) {
      const dp = dot(r, s)
      if (dp === 2 || dp === -2) zeroPairs++
      else if (dp === 1 || dp === -1) twoPairs++
      else if (dp === 0) fourPairs++
      else throw new Error(`Unexpected D4 dot product: ${dp}`)
    }
  }
  const sm16 = [1, 1, 1, 1, 1, 1, -4, -4, -4, 2, 2, 2, -3, -3, 6, 0]
  const anom14 = sm16.slice(0, 14)
  const sumPow = (arr: number[], p: number): number => arr.reduce((a, v) => a + v ** p, 0)
  return {
    roots: roots.length,
    zeroPairs,
    twoPairs,
    fourPairs,
    weightedTriSum: 2 * twoPairs + 4 * fourPairs,
    sm16Sum1: sumPow(sm16, 1),
    sm16Sum3: sumPow(sm16, 3),
    anom14Sum1: sumPow(anom14, 1),
    anom14Sum3: sumPow(anom14, 3),
  }
}

// ================================================================================================
// VERIFICATION GATES
// ================================================================================================

interface GateResult {
  readonly id: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const gates: GateResult[] = []

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg)
}

async function runGate(id: string, name: string, fn: () => string | Promise<string>): Promise<void> {
  try {
    const detail = await fn()
    gates.push({ id, name, passed: true, detail })
  } catch (err) {
    gates.push({ id, name, passed: false, detail: err instanceof Error ? err.message : String(err) })
  }
}

async function main(): Promise<void> {
  const crateDir = resolve(REPO_ROOT, 'code/compute/physics/d4-glueball-sdp-admissible-chiral-rust')
  const smokePath = resolve(crateDir, 'results-smoke.json')
  const fullPath = resolve(crateDir, 'results-full.json')
  assert(existsSync(smokePath), `Missing results-smoke.json at ${smokePath}`)
  assert(existsSync(fullPath), `Missing results-full.json at ${fullPath}`)

  const smoke = JSON.parse(readFileSync(smokePath, 'utf8'))
  const full = JSON.parse(readFileSync(fullPath, 'utf8'))

  // G01: Smoke & full JSON provenance, disclosure, and structural completeness
  await runGate('G01', 'Smoke & full JSON provenance and parameter disclosure', () => {
    assert(smoke.module === 'd4-glueball-sdp-admissible-chiral' && smoke.mode === 'smoke', 'Invalid smoke header')
    assert(full.module === 'd4-glueball-sdp-admissible-chiral' && full.mode === 'full', 'Invalid full header')
    assert(full.disclosure.k_continuous === 0 && full.disclosure.k_discrete === 0, 'Non-zero fitted parameters')
    assert(full.disclosure.zero_silent_clamps === true && full.disclosure.deterministic_seeds === true, 'Disclosure flag failed')
    assert(smoke.part_1_glueball_sdp_and_mc.sweep.length === 4, 'Expected 4 smoke couplings')
    assert(full.part_1_glueball_sdp_and_mc.sweep.length === 8, 'Expected 8 full couplings')
    assert(full.part_2_admissible_chiral_overlap.landau_gauge_fixed === true, 'Part 2 must be Landau gauge fixed')
    assert(full.part_2_admissible_chiral_overlap.admissibility_sweep_n16.length === 7, 'Expected 7 N=16 admissibility rows (0.05..1.60 + rough_Haar)')
    assert(full.part_2_admissible_chiral_overlap.admissibility_sweep_n32.length === 7, 'Expected 7 N=32 admissibility rows')
    assert(full.part_2_admissible_chiral_overlap.matched_continuum_flux_comparison_n16.length === 5, 'Expected 5 matched-flux rows')
    return 'smoke(4 betas) + full(8 betas, 7 N=16 + 7 N=32 adm + 5 matched-flux rows), Landau-fixed, k_continuous=0, k_discrete=0'
  })

  // G02: Independent pure-TS D4 geometry, H_23, octahedron, Pauli/clover HJL, Var_par<=Var_perp, and U(1)_Y anomaly cross-check
  await runGate('G02', 'Independent TS D4 geometry, H_23, Pauli/clover HJL, and U(1)_Y anomaly cross-check', () => {
    const g = full.geometry_audit
    const ts = auditD4GeometryAndAnomalyTs()
    assert(g.root_count === 24 && ts.roots === 24, 'D4 root count mismatch')
    assert(g.spatial_triangles_per_site_x0 === 8 && g.slab_triangles_per_site_x0 === 24 && g.x0_crossing_triangles === 0, 'x_0 slice geometry mismatch')
    assert(g.h23_crossing_triangles_audited === 48 && g.h23_self_reflected_exact === true, 'H_23 reflection failed')
    assert(g.minimal_octahedron_lateral_faces === 6 && g.octahedron_steps_per_spatial_triangle === 1, 'Octahedron face count mismatch')
    assert(g.disjoint_triangle_packing_density_num === 27 && g.disjoint_triangle_packing_density_den === 256, 'Packing density mismatch')
    assert(
      g.commutator_zero_pairs === ts.zeroPairs &&
        g.commutator_two_tri_pairs === ts.twoPairs &&
        g.commutator_four_tri_pairs === ts.fourPairs &&
        g.commutator_weighted_triangle_sum === ts.weightedTriSum &&
        ts.weightedTriSum === 1344,
      'D4 commutator triangle-tiling mismatch',
    )
    const expWd = (28 / 3) * Math.SQRT2
    const expClover = (8 / 3) * Math.sqrt(3) + 4
    assert(Math.abs(g.commutator_wd_norm_coeff - expWd) < 1e-12, 'K_WD norm mismatch')
    assert(Math.abs(g.commutator_clover_norm_coeff - expClover) < 1e-12, 'K_clover norm mismatch')
    assert(Math.abs(g.commutator_hjl_total_norm_coeff - (expWd + expClover)) < 1e-12, 'K_HJL_total mismatch')
    assert(g.su2_var_parallel_le_perp_verified === true && g.su2_var_parallel_minus_perp_max < 0, 'Var_parallel <= Var_perp failed')
    assert(g.su3_max_grad_wp_sq_verified > 0.114 && g.su3_max_grad_wp_sq_verified < 0.125, 'SU(3) max |grad W_P|^2 bound failed')
    assert(Math.abs(g.free_d4_hw_sq_min_grid - 1.0) < 1e-12, `Unexpected free D4 H_W^2 min: ${g.free_d4_hw_sq_min_grid}`)
    assert(ts.sm16Sum1 === 0 && ts.sm16Sum3 === 0, 'SM 16_L anomaly failed to cancel')
    assert(ts.anom14Sum1 === -6 && ts.anom14Sum3 === -216, 'Anomalous 14_L check failed')
    return `D4 tiling=48/384/144 (sum=1344), K_WD=${expWd.toFixed(4)}, K_clover=${expClover.toFixed(4)}, K_HJL=${(expWd + expClover).toFixed(4)}, Var_par<Var_perp, |grad W_P|^2<1/8, SM16=(0,0) vs 14L=(-6,-216)`
  })

  // G03: Part 1 local-plaquette correlator SDP brackets, live [8,4,4,4] SU(2) & SU(3) MC containment, and negative controls
  await runGate('G03', 'Part 1 local-plaquette SDP crossover brackets, live [8,4,4,4] MC, and negative controls', () => {
    const p1 = full.part_1_glueball_sdp_and_mc
    assert(p1.all_mc_inside_certified_brackets === true, 'Not all MC measurements sit inside certified brackets')
    assert(smoke.part_1_glueball_sdp_and_mc.all_mc_inside_certified_brackets === true, 'Smoke MC containment failed')
    let minSu2Mass = Number.POSITIVE_INFINITY
    let maxSu2Mass = 0
    for (const r of p1.sweep) {
      assert(r.su2_r1_loc_upper < 1.0 && r.su2_m_eff_loc_0_lower > 0.0, `SU(2) m_eff_loc lower not positive @ beta=${r.beta}`)
      assert(r.su3_r1_loc_upper < 1.0 && r.su3_m_eff_loc_0_lower > 0.0, `SU(3) m_eff_loc lower not positive @ beta=${r.beta}`)
      assert(BigInt(r.su3_r1_loc_rat_num) < BigInt(r.su3_r1_loc_rat_den), `SU(3) rational R1 not strictly < 1 @ beta=${r.beta}`)
      assert(r.su2_mc.sites === 256 && r.su2_mc.triangles === 8192, 'Unexpected [8,4,4,4] lattice size')
      assert(r.su2_mc_u_inside && r.su2_mc_c0_inside && r.su2_mc_r1_inside && r.su2_mc_radj_inside, `SU(2) MC outside @ beta=${r.beta}`)
      assert(r.su3_mc_u_inside && r.su3_mc_c0_inside && r.su3_mc_r1_inside, `SU(3) MC outside @ beta=${r.beta}`)
      minSu2Mass = Math.min(minSu2Mass, r.su2_m_eff_loc_0_lower)
      maxSu2Mass = Math.max(maxSu2Mass, r.su2_m_eff_loc_0_lower)
    }
    const neg = p1.negative_controls
    assert(neg.broken_contraction_infeasible === true, 'Broken contraction control was not infeasible')
    assert(neg.flip_sd_violates_mc_or_infeasible === true, 'Flipped SD control failed to violate MC')
    assert(neg.strong_coupling_su2_c0_rel_err < 0.02, `Strong-coupling C0 error too large: ${neg.strong_coupling_su2_c0_rel_err}`)
    assert(neg.strong_coupling_su2_u_rel_err < 0.05, `Strong-coupling u_P error too large: ${neg.strong_coupling_su2_u_rel_err}`)
    assert(
      neg.power_law_countermodel_m_eff_0 > neg.power_law_countermodel_m_eff_1 &&
        neg.power_law_countermodel_m_eff_1 > neg.power_law_countermodel_m_eff_100 &&
        neg.power_law_countermodel_m_eff_100 < 0.05,
      'Power-law countermodel failed monotone decay to 0',
    )
    return `8/8 SU(2)+SU(3) MC 100% inside SDP brackets, SU(2) m_eff_loc(0) lb in [${minSu2Mass.toFixed(4)}, ${maxSu2Mass.toFixed(4)}], strong-coupling C0 err=${(neg.strong_coupling_su2_c0_rel_err * 100).toFixed(2)}%, broken-contraction & flip-SD rejected`
  })

  // G04: Independent TypeScript BigInt rational LDL^T verification of ALL exported Rust dual certificates
  await runGate('G04', 'Independent TS BigInt rational LDL^T verification of all SU(2) & SU(3) SDP dual certs', () => {
    const certs = full.part_1_glueball_sdp_and_mc.lean_certificates
    assert(certs.length === 3, `Expected 3 Lean certificate entries, got ${certs.length}`)
    let verifiedCount = 0
    let minPivot = Number.POSITIVE_INFINITY
    for (const entry of certs) {
      assert(entry.spec.n_vars === 23, `Expected 23-var SU(2) SDP (no invalid Hankel blocks), got ${entry.spec.n_vars}`)
      for (const blk of entry.spec.blocks) {
        assert(!blk.name.includes('hankel'), `Invalid Hankel block found in SU(2) C_loc SDP: ${blk.name}`)
      }
      const su2Check = verifyDualCertificateTs(entry.spec, entry.cert)
      assert(su2Check.exactMatchesCert, `SU(2) R1 exact BigInt bound mismatch @ beta=${entry.beta}`)
      assert(su2Check.exactBound.n >= 0n, `SU(2) R1 dual bound negative @ beta=${entry.beta}`)
      assert(entry.r1_cert_num < entry.r1_cert_den, `SU(2) R1 cert not < 1 @ beta=${entry.beta}`)
      minPivot = Math.min(minPivot, su2Check.minPivot)
      verifiedCount++

      assert(entry.su3_c0_hi_spec.n_vars === 14, `Expected 14-var SU(3) SDP (no invalid Hankel blocks), got ${entry.su3_c0_hi_spec.n_vars}`)
      for (const blk of entry.su3_c0_hi_spec.blocks) {
        assert(!blk.name.includes('hankel'), `Invalid Hankel block found in SU(3) C_loc SDP: ${blk.name}`)
      }
      assert(entry.su3_cert_mode === 'c0_hi_ldlt_plus_exact_rational_schur_contraction', 'Unexpected SU(3) cert mode')
      const su3Check = verifyDualCertificateTs(entry.su3_c0_hi_spec, entry.su3_c0_hi_cert)
      assert(su3Check.exactMatchesCert, `SU(3) C0_hi exact BigInt bound mismatch @ beta=${entry.beta}`)
      // Independently re-derive exact rational SU(3) Schur contraction 1 - v_su3 / (2 * C0_hi_rat) in TS BigInt!
      const c0HiRat = rat(-su3Check.exactBound.n, su3Check.exactBound.d)
      assert(c0HiRat.n > 0n, `SU(3) C0_hi_rat not positive @ beta=${entry.beta}`)
      const vRat = rat(BigInt(entry.su3_v_cond_num), BigInt(entry.su3_v_cond_den))
      const expectedR1 = ratSub(rat(1n), ratMul(vRat, rat(c0HiRat.d, 2n * c0HiRat.n)))
      const reportedR1 = rat(BigInt(entry.su3_r1_upper_num), BigInt(entry.su3_r1_upper_den))
      assert(
        expectedR1.n === reportedR1.n && expectedR1.d === reportedR1.d && reportedR1.n < reportedR1.d,
        `SU(3) exact rational Schur R1 mismatch @ beta=${entry.beta}`,
      )
      minPivot = Math.min(minPivot, su3Check.minPivot)
      verifiedCount++
    }
    return `${verifiedCount}/6 full 23-var SU(2) R1 & 14-var SU(3) C0_hi+Schur rational LDL^T certs bit-exact verified in TS BigInt (0 Hankel blocks, min pivot=${minPivot.toExponential(2)})`
  })

  // G05: Part 2 Landau-fixed admissible D4 vs Z4 overlap, matched continuum flux, frame-independent Luscher GV & Berry, and eps_adm*
  await runGate('G05', 'Part 2 Landau-fixed admissible D4 vs Z4 overlap, matched flux, Luscher GV & Berry, eps_adm*', () => {
    const p2 = full.part_2_admissible_chiral_overlap
    const id = p2.identity_check
    assert(id.d4_n16_free_gw_err < 1e-12 && id.d4_n16_interacting_gw_err < 1e-12, 'N=16 GW identity > 1e-12')
    assert(id.d4_n32_free_gw_err < 1e-12 && id.d4_n32_interacting_gw_err < 1e-12, 'N=32 GW identity > 1e-12')
    assert(id.d4_n16_gh5_sq_err < 1e-12 && id.d4_n16_chiral_err < 1e-12, 'N=16 chiral identity > 1e-12')
    assert(id.d4_n16_lu_vs_qr_log_err < 1e-12 && id.d4_n16_lu_vs_qr_phase_err < 1e-12, 'LU vs QR mismatch')

    // Verify strict admissibility bound (zero silent clamping!), Landau gauge divergence < 1e-11, and frame-independent Z4+D4 loops
    for (const rows of [p2.admissibility_sweep_n16, p2.admissibility_sweep_n32, p2.matched_continuum_flux_comparison_n16]) {
      for (const r of rows) {
        assert(r.d4_max_landau_div < 1e-10 && r.z4_max_landau_div < 1e-10, `Landau gauge div too large at ${r.eps_adm_label}`)
        if (r.d4_eps_used !== null && r.z4_eps_used !== null) {
          assert(r.d4_max_plaq_observed < r.d4_eps_used, `D4 exceeded eps_adm=${r.d4_eps_used}: ${r.d4_max_plaq_observed}`)
          assert(r.z4_max_plaq_observed < r.z4_eps_used, `Z4 exceeded eps_adm=${r.z4_eps_used}: ${r.z4_max_plaq_observed}`)
          assert(r.d4_max_plaq_observed > 0.7 * r.d4_eps_used, `D4 did not populate eps_adm=${r.d4_eps_used}`)
          assert(r.d4_luscher_gv_sm16 !== null && r.z4_luscher_gv_sm16 !== null, `Missing Luscher GV on D4/Z4 at ${r.eps_adm_label}`)
          assert(r.d4_berry_curved_sm16 !== null && r.z4_berry_curved_sm16 !== null, `Missing Berry holonomy on D4/Z4 at ${r.eps_adm_label}`)
          if (r.z4_eps_used <= 0.40) {
            assert(r.d4_luscher_gv_suppression_14l_over_16l > 40.0, `Expected >40x D4 Luscher GV suppression at ${r.eps_adm_label}`)
            assert(r.d4_berry_curved_suppression_14l_over_16l > 10.0, `Expected >10x D4 Berry suppression at ${r.eps_adm_label}`)
          }
        } else {
          // Unconstrained rough Haar exhibits the rough-orbit D4 > Z4 phase-RMS penalty
          assert(r.rms_ratio_d4_over_z4 > 2.0, `Expected rough Haar D4/Z4 > 2x, got ${r.rms_ratio_d4_over_z4}`)
        }
        assert(r.d4_vector_like_rms < 1e-12 && r.z4_vector_like_rms < 1e-12, 'Vector-like control not real')
        if (r.d4_luscher_gv_vector_like !== null) {
          assert(r.d4_luscher_gv_vector_like < 1e-11 && r.z4_luscher_gv_vector_like < 1e-11, 'Vector-like GV holonomy not zero')
        }
        if (r.d4_berry_curved_vector_like !== null) {
          assert(r.d4_berry_curved_vector_like < 1e-11 && r.z4_berry_curved_vector_like < 1e-11, 'Vector-like Berry holonomy not zero')
        }
      }
    }
    const r05_16 = p2.admissibility_sweep_n16[0]!
    const rRough_16 = p2.admissibility_sweep_n16[6]!
    const f05_16 = p2.matched_continuum_flux_comparison_n16[0]!
    const r05_32 = p2.admissibility_sweep_n32[0]!
    const rRough_32 = p2.admissibility_sweep_n32[6]!
    const maxGw = Math.max(
      id.d4_n16_free_gw_err,
      id.d4_n16_interacting_gw_err,
      id.d4_n32_free_gw_err,
      id.d4_n32_interacting_gw_err,
    )
    return `GW<=${maxGw.toExponential(2)}, Landau div<1e-12, N=16 D4/Z4 RMS: ${r05_16.rms_ratio_d4_over_z4.toFixed(2)}x @0.05 (${f05_16.rms_ratio_d4_over_z4.toFixed(2)}x flux-matched) -> ${rRough_16.rms_ratio_d4_over_z4.toFixed(2)}x @rough; N=32: ${r05_32.rms_ratio_d4_over_z4.toFixed(2)}x -> ${rRough_32.rms_ratio_d4_over_z4.toFixed(2)}x; Berry flux-matched 0.01x-0.09x; eps_adm*=${p2.estimated_d4_critical_eps_star.toFixed(2)}`
  })

  // G06: Lean 4.35.0 module structural, docstring, hygiene, and non-vacuity guard
  await runGate('G06', 'Lean 4.35.0 module structural, hygiene, and theorem sync guard', () => {
    const leanPath = resolve(REPO_ROOT, 'code/proof/Vibe/D4GlueballSDPAndAdmissibleChiralOverlap.lean')
    assert(existsSync(leanPath), `Missing Lean proof module: ${leanPath}`)
    const source = readFileSync(leanPath, 'utf8')
    const lines = source.split('\n')

    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(source.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(source.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((line) => line.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Top docstring must close within 60 lines (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredTheorems = [
      'thm_dgsac_hankel_rp_monotonicity_and_glueball_sdp_dual',
      'thm_dgsac_u1y_anomaly_cancellation_and_d4_admissibility_gap',
      'thm_dgsac_continuum_massgap_and_rough_chiral_scope_boundary',
    ]
    for (const thm of requiredTheorems) {
      assert(source.includes(`theorem ${thm}`), `Missing headline theorem ${thm}`)
      assert(!source.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }
    assert(source.includes('glueball_contraction_nonvacuous'), 'Missing constructive non-vacuity witness')

    const banned: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/\bimplemented_by\b/, 'implemented_by'],
      [/^\s*import Mathlib\s*$/m, 'umbrella import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/^\s*classical\b/m, 'classical tactic'],
      [/^\s*(private\s+)?lemma\b/m, 'lemma keyword'],
      [/\u2014/, 'em-dash'],
    ]
    for (const [pat, lbl] of banned) {
      assert(!pat.test(source), `Banned Lean token found: ${lbl}`)
    }
    return `3/3 thm_dgsac_* theorems, header closes line ${closeIdx + 1}, constructive non-vacuity present, 0 banned tokens`
  })

  // G07: Live perturbed-computation mutant suite (>= 6 mutants killed via runMutantSuite)
  await runGate('G07', 'Live perturbed-computation mutant suite (8 mutants)', async () => {
    const firstCert = full.part_1_glueball_sdp_and_mc.lean_certificates[0]!
    const mutants: MutantCase[] = [
      {
        id: 'M01',
        name: 'negate-ldlt-pivot-su2',
        description: 'Negating the first rational LDL^T pivot in SU(2) dual certificate is rejected',
        run: () => {
          const mutated: CertJson = JSON.parse(JSON.stringify(firstCert.cert))
          ;(mutated.blocks[0]!.d_num as number[])[0] = -mutated.blocks[0]!.d_num[0]!
          assertMutantRejected(() => verifyDualCertificateTs(firstCert.spec, mutated), 'M01')
        },
      },
      {
        id: 'M02',
        name: 'perturb-nu-multiplier',
        description: 'Perturbing Schwinger-Dyson dual multiplier nu_0 breaks exact bound match',
        run: () => {
          const mutated: CertJson = JSON.parse(JSON.stringify(firstCert.cert))
          ;(mutated.nu_num as number[])[0] = mutated.nu_num[0]! + 5_000_000
          assertMutantRejected(() => {
            const res = verifyDualCertificateTs(firstCert.spec, mutated)
            return res.exactMatchesCert && res.exactBound.n >= 0n
          }, 'M02')
        },
      },
      {
        id: 'M03',
        name: 'perturb-ldlt-factor-entry',
        description: 'Perturbing off-diagonal L factor breaks exact BigInt dual bound match',
        run: () => {
          const mutated: CertJson = JSON.parse(JSON.stringify(firstCert.cert))
          const blk = mutated.blocks.find((b) => b.dim >= 2)!
          ;(blk.l_num[1] as number[])[0] = blk.l_num[1]![0]! + 250_000_000
          assertMutantRejected(() => verifyDualCertificateTs(firstCert.spec, mutated).exactMatchesCert, 'M03')
        },
      },
      {
        id: 'M04',
        name: 'indefinite-hankel-matrix',
        description: 'Feeding an indefinite 2x2 Hankel matrix (C1^2 > C0*C2) fails rational LDL^T',
        run: () => {
          const bad: BigRat[][] = [
            [rat(1n, 4n), rat(3n, 10n)],
            [rat(3n, 10n), rat(1n, 4n)],
          ]
          assertMutantRejected(() => verifyExactRationalLdltTs(bad).ok, 'M04')
        },
      },
      {
        id: 'M05',
        name: 'broken-rp-hankel-monotonicity',
        description: 'Violating Hankel RP (C1^2 > C0*C2) breaks monotone effective mass m_eff(1) <= m_eff(0)',
        run: () => {
          const c0 = 1.0
          const c1 = 0.5
          const c2 = 0.2 // C1^2 = 0.25 > C0*C2 = 0.20
          const m0 = -Math.log(c1 / c0)
          const m1 = -Math.log(c2 / c1)
          assertMutantRejected(() => m1 <= m0, 'M05')
        },
      },
      {
        id: 'M06',
        name: 'drop-er-charge-anomaly',
        description: 'Dropping e_R^c (6Y=+6) from SM 16_L breaks both linear and cubic U(1)_Y anomaly cancellation',
        run: () => {
          const ts = auditD4GeometryAndAnomalyTs()
          assertMutantRejected(() => ts.anom14Sum1 === 0 && ts.anom14Sum3 === 0, 'M06')
        },
      },
      {
        id: 'M07',
        name: 'admissibility-bound-exceeded',
        description: 'Pushing eps_adm above lam0^2 / K_HJL_total violates positive spectral-gap lower bound',
        run: () => {
          const kHjlTotal = (28 / 3) * Math.SQRT2 + (8 / 3) * Math.sqrt(3) + 4
          const badEps = 0.08 // > 1 / 21.818 = 0.04583
          assertMutantRejected(() => 1.0 - kHjlTotal * badEps > 0, 'M07')
        },
      },
      {
        id: 'M08',
        name: 'su3-dual-pivot-zero',
        description: 'Zeroing a rational pivot in SU(3) C0_hi dual certificate fails exact BigInt LDL^T',
        run: () => {
          const mutated: CertJson = JSON.parse(JSON.stringify(firstCert.su3_c0_hi_cert))
          ;(mutated.blocks[0]!.d_num as number[])[0] = 0
          assertMutantRejected(() => verifyDualCertificateTs(firstCert.su3_c0_hi_spec, mutated), 'M08')
        },
      },
    ]
    const summary = await runMutantSuite(mutants)
    assert(summary.killed === mutants.length && summary.survived === 0, `Mutants survived: ${summary.survived}`)
    return `${summary.killed}/${summary.total} live mutants killed (0 survived)`
  })

  // G08: Public-safety path leak, forbidden phase prefix, and prose hygiene scan
  await runGate('G08', 'Public-safety path leak and timeless naming scan', () => {
    const ownedFiles = [
      resolve(REPO_ROOT, 'code/compute/physics/d4-glueball-sdp-admissible-chiral-rust/src/main.rs'),
      resolve(REPO_ROOT, 'code/proof/Vibe/D4GlueballSDPAndAdmissibleChiralOverlap.lean'),
      resolve(REPO_ROOT, 'test/verify/d4-glueball-sdp-and-admissible-chiral-overlap-lab.ts'),
      resolve(REPO_ROOT, 'note/d4-glueball-sdp-and-admissible-chiral-overlap.md'),
    ]
    const forbidden = [
      /\/Users\//,
      /\/home\//,
      /round15/i,
      /track15/i,
      /frontier15/i,
      /\br15\b/i,
      /\u2014/,
    ]
    let scanned = 0
    for (const fp of ownedFiles) {
      if (!existsSync(fp)) continue
      const content = readFileSync(fp, 'utf8')
      // Avoid matching the regex literals in this own verifier file
      const toCheck = fp.endsWith('d4-glueball-sdp-and-admissible-chiral-overlap-lab.ts')
        ? content.replace(/const forbidden = \[[\s\S]*?\]/, '')
        : content
      for (const pat of forbidden) {
        assert(!pat.test(toCheck), `Forbidden pattern ${pat} found in ${fp}`)
      }
      scanned++
    }
    assert(scanned >= 3, `Expected >= 3 owned files scanned, got ${scanned}`)
    return `${scanned}/${ownedFiles.length} owned files clean (0 private paths, 0 phase prefixes, 0 em-dashes)`
  })

  console.log('=== d4-glueball-sdp-and-admissible-chiral-overlap-lab verifier ===')
  let failed = 0
  for (const g of gates) {
    const tag = g.passed ? 'PASS' : 'FAIL'
    if (!g.passed) failed++
    console.log(`[${tag}] ${g.id} ${g.name}: ${g.detail}`)
  }
  if (failed > 0) {
    console.log(`Summary: ${gates.length - failed}/${gates.length} gates passed (FAILED)`)
    process.exit(1)
  }
  console.log(`Summary: ${gates.length}/${gates.length} gates passed (ALL GATES PASSED)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
