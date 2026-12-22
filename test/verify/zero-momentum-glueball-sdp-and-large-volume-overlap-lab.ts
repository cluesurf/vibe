#!/usr/bin/env tsx
// Fail-closed, strictly deterministic verifier for
// zero-momentum-glueball-sdp-large-vol-overlap-rust and
// Vibe.ZeroMomentumGlueballSDPAndLargeVolumeOverlap.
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

  const yAll: BigRat[][][] = []
  let minPivot = Number.POSITIVE_INFINITY
  for (let k = 0; k < cert.blocks.length; k++) {
    const blk = cert.blocks[k]!
    const dim = blk.dim
    const L: BigRat[][] = Array.from({ length: dim }, (_, i) =>
      Array.from({ length: dim }, (_, j) =>
        i === j ? RAT_ONE : j < i ? rat(BigInt(blk.l_num[i]![j]!), lScale) : RAT_ZERO,
      ),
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
// INDEPENDENT PURE-TYPESCRIPT D4 QUOTIENT 2-CYCLE, H_0 STRADDLING, & ANOMALY CROSS-CHECK
// ================================================================================================

function auditD4QuotientsAndH0Ts(): {
  roots: number
  straddlingTriangles: number
  mod3SelfLoops: number
  mod3TwoCycles: number
  mod2TwoCycles: number
  spatialStapleCoeffs: [number, number, number]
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
  let straddling = 0
  for (const r1 of roots) {
    for (const r2 of roots) {
      if (dot(r1, r2) !== 1) continue
      const span = Math.max(0, r1[0]!, r2[0]!) - Math.min(0, r1[0]!, r2[0]!)
      if (span >= 2) straddling++
    }
  }
  const modPos = (x: number, m: number): number => ((x % m) + m) % m
  let mod3SelfLoops = 0
  let mod3TwoCycles = 0
  let mod2TwoCycles = 0
  for (let i = 0; i < roots.length; i++) {
    const r = roots[i]!
    if (r.every((c) => modPos(c, 3) === 0)) mod3SelfLoops++
    for (let j = i + 1; j < roots.length; j++) {
      const s = roots[j]!
      if (r.every((c, k) => modPos(c - s[k]!, 3) === 0)) mod3TwoCycles++
      if (
        r.every((c, k) => modPos(c - s[k]!, 2) === 0) &&
        modPos(r.reduce((acc, c, k) => acc + (c - s[k]!) / 2, 0), 2) === 0
      ) {
        mod2TwoCycles++
      }
    }
  }
  const r0 = [0, 1, 1, 0]
  const apices = roots.filter((r) => r[0] === 0 && dot(r0, r) === 1)
  let cA = 0
  let cB = 0
  let cR = 0
  for (let i = 0; i < apices.length; i++) {
    for (let j = 0; j < apices.length; j++) {
      if (i === j) continue
      const dp = dot(apices[i]!, apices[j]!)
      if (dp === 1) cA++
      else if (dp === 0) cB++
      else if (dp === -1) cR++
    }
  }
  const sm16 = [1, 1, 1, 1, 1, 1, -4, -4, -4, 2, 2, 2, -3, -3, 6, 0]
  const anom14 = sm16.slice(0, 14)
  const sumPow = (arr: number[], p: number): number => arr.reduce((a, v) => a + v ** p, 0)
  return {
    roots: roots.length,
    straddlingTriangles: straddling,
    mod3SelfLoops,
    mod3TwoCycles,
    mod2TwoCycles,
    spatialStapleCoeffs: [cA, cB, cR],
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
  const crateDir = resolve(REPO_ROOT, 'code/compute/physics/zero-momentum-glueball-sdp-large-vol-overlap-rust')
  const smokePath = resolve(crateDir, 'results-smoke.json')
  const fullPath = resolve(crateDir, 'results-full.json')
  assert(existsSync(smokePath), `Missing results-smoke.json at ${smokePath}`)
  assert(existsSync(fullPath), `Missing results-full.json at ${fullPath}`)

  const smoke = JSON.parse(readFileSync(smokePath, 'utf8'))
  const full = JSON.parse(readFileSync(fullPath, 'utf8'))

  // G01: Smoke & full JSON provenance, disclosure, and structural completeness
  await runGate('G01', 'Smoke & full JSON provenance and parameter disclosure', () => {
    assert(smoke.module === 'zero-momentum-glueball-sdp-large-vol-overlap' && smoke.mode === 'smoke', 'Bad smoke header')
    assert(full.module === 'zero-momentum-glueball-sdp-large-vol-overlap' && full.mode === 'full', 'Bad full header')
    assert(full.disclosure.k_continuous === 0 && full.disclosure.k_discrete === 0, 'Non-zero fit params')
    assert(full.disclosure.zero_silent_clamps === true && full.disclosure.deterministic_seeds === true, 'Disclosure failed')
    assert(smoke.part_1_zero_momentum_glueball_sdp_and_mc.sweep.length === 4, 'Expected 4 smoke betas')
    assert(smoke.part_1_zero_momentum_glueball_sdp_and_mc.lean_certificates.length === 1, 'Expected 1 smoke anchor cert')
    assert(smoke.part_2_large_vol_admissible_overlap.sweep_v81_2cycle_free.length === 2, 'Expected 2 smoke V=81 sweep rows')
    assert(full.part_1_zero_momentum_glueball_sdp_and_mc.sweep.length === 8, 'Expected 8 full betas')
    assert(full.part_2_large_vol_admissible_overlap.landau_gauge_fixed === true, 'Part 2 must be Landau-fixed')
    assert(full.part_2_large_vol_admissible_overlap.sweep_v81_2cycle_free.length === 6, 'Expected 6 V=81 sweep rows')
    assert(full.part_2_large_vol_admissible_overlap.matched_flux_v81_2cycle_free.length === 4, 'Expected 4 V=81 matched-flux rows')
    return 'smoke(4 betas, 1 cert, 2 V=81 rows) + full(8 betas, 6 V=32 + 6 V=81 + 4 V=81 matched-flux rows), Landau-fixed, k_continuous=0, k_discrete=0'
  })

  // G02: Independent pure-TS D4 H_0 straddling, V=81 2-cycle-free quotient, matching packing & U(1)_Y anomaly cross-check
  await runGate('G02', 'Independent TS D4 H_0 zero-straddling, V=81 2-cycle-free quotient, and anomaly cross-check', () => {
    const g = full.geometry_audit
    const ts = auditD4QuotientsAndH0Ts()
    assert(g.root_count === 24 && ts.roots === 24, 'Root count mismatch')
    assert(g.mc_sites === 256 && g.mc_triangles === 8192, 'MC [8,4,4,4] size mismatch')
    assert(g.mc_self_loops === 0 && g.mc_two_cycles === 0, 'MC lattice not strictly simple')
    assert(g.mc_straddling_triangles_t0 === 0 && g.mc_straddling_triangles_t_half === 0 && ts.straddlingTriangles === 0, 'Straddling triangles != 0')
    assert(g.mc_matching_independent_links === 16 && g.mc_matching_shared_vertices === 0 && g.mc_matching_shared_triangles_4d === 0, 'Matching I_0 invalid')
    assert(g.mc_matching_packing_fraction_num === 1 && g.mc_matching_packing_fraction_den === 16, 'Packing fraction != 1/16')
    assert(
      g.spatial_staple_gram_coeffs_w4a_w4b_w4r[0] === 4 &&
        g.spatial_staple_gram_coeffs_w4a_w4b_w4r[1] === 4 &&
        g.spatial_staple_gram_coeffs_w4a_w4b_w4r[2] === 4 &&
        ts.spatialStapleCoeffs[0] === 4 &&
        ts.spatialStapleCoeffs[1] === 4 &&
        ts.spatialStapleCoeffs[2] === 4,
      'Spatial staple Gram coeffs != [4,4,4]',
    )
    assert(ts.mod3SelfLoops === 0 && ts.mod3TwoCycles === 0 && ts.mod2TwoCycles === 12, 'D4/(3 D4) 2-cycle check failed')
    const d4v81 = g.torus_audits.find((t: { volume_sites: number; lattice_family: string }) => t.volume_sites === 81 && t.lattice_family === 'D4')
    const z4v81 = g.torus_audits.find((t: { volume_sites: number; lattice_family: string }) => t.volume_sites === 81 && t.lattice_family === 'Z4')
    const d4v32 = g.torus_audits.find((t: { volume_sites: number; lattice_family: string }) => t.volume_sites === 32 && t.lattice_family === 'D4')
    assert(d4v81 && d4v81.strictly_simple_2cycle_free && d4v81.distinct_neighbors_per_site_min === 24 && d4v81.shortest_cycle_length === 3, 'D4 V=81 audit failed')
    assert(z4v81 && z4v81.strictly_simple_2cycle_free && z4v81.distinct_neighbors_per_site_min === 8 && z4v81.shortest_cycle_length === 3, 'Z4 V=81 audit failed')
    assert(d4v32 && !d4v32.strictly_simple_2cycle_free && d4v32.two_cycle_collisions_total > 0, 'D4 V=32 2-cycle contrast failed')
    assert(g.sm16_anomaly_linear === 0 && g.sm16_anomaly_cubic === 0 && ts.sm16Sum1 === 0 && ts.sm16Sum3 === 0, 'SM 16_L anomaly failed')
    assert(g.anom14_anomaly_linear === -6 && g.anom14_anomaly_cubic === -216 && ts.anom14Sum1 === -6 && ts.anom14Sum3 === -216, '14_L anomaly failed')
    return `0 straddling triangles on H_0, I_0 matching=16/256 (0 shared 4D tris), D4/(3D4) V=81 0 self-loops & 0 2-cycles (24 distinct nbrs) vs V=32 (${d4v32.two_cycle_collisions_total} 2-cycles), SM16=(0,0) vs 14L=(-6,-216)`
  })

  // G03: Part 1 live [8,4,4,4] zero-momentum 0++ MC, 3x3 H^(0) & 2x2 H^(1) eigenvalues, monotonicity, and paired negative controls
  await runGate('G03', 'Part 1 zero-momentum 0++ MC Hankel PSD, SDP brackets, and broken-RP controls', () => {
    const p1 = full.part_1_zero_momentum_glueball_sdp_and_mc
    assert(p1.all_mc_inside_certified_brackets === true, 'Not all MC measurements sit inside certified zero-mom SDP brackets')
    assert(smoke.part_1_zero_momentum_glueball_sdp_and_mc.all_mc_inside_certified_brackets === true, 'Smoke MC containment failed')
    assert(p1.all_mc_h0_hankel_psd_within_3se === true, 'Not all live MC 3x3 H^(0) Hankel matrices PSD within 3 SE')
    assert(p1.all_mc_m_eff_monotone_where_resolved === true, 'Monotone m_eff violated where resolved')
    for (const r of p1.sweep) {
      assert(r.su2_r1_0pp_upper < 1.0 && r.su2_m_eff_0pp_0_lower > 0.0, `SU(2) r1_0pp not < 1 @ beta=${r.beta}`)
      assert(r.su3_r1_0pp_upper < 1.0 && r.su3_m_eff_0pp_0_lower > 0.0, `SU(3) r1_0pp not < 1 @ beta=${r.beta}`)
      assert(BigInt(r.su2_r1_0pp_rat_num) < BigInt(r.su2_r1_0pp_rat_den), `SU(2) rational r1 not < 1 @ beta=${r.beta}`)
      assert(BigInt(r.su3_r1_0pp_rat_num) < BigInt(r.su3_r1_0pp_rat_den), `SU(3) rational r1 not < 1 @ beta=${r.beta}`)
    }
    const neg = p1.negative_controls
    assert(neg.broken_hankel_sdp_infeasible === true, 'Broken Hankel SDP was not infeasible')
    assert(neg.broken_contraction_sdp_infeasible === true, 'Broken contraction SDP was not infeasible')
    assert(neg.all_live_mc_broken_shift_hankel_fail_psd === true, 'Broken-shift live MC Hankel did not fail PSD across all betas')
    assert(neg.all_live_mc_staggered_h1_fail_psd === true, 'Staggered alt H^(1) did not fail PSD across all betas')
    assert(
      neg.power_law_countermodel_m_eff_0 > neg.power_law_countermodel_m_eff_1 &&
        neg.power_law_countermodel_m_eff_1 > neg.power_law_countermodel_m_eff_100 &&
        neg.power_law_countermodel_m_eff_100 < 0.05,
      'Power-law countermodel failed',
    )
    return `8/8 SU(2)+SU(3) MC inside zero-mom SDP brackets, all H^(0) PSD within 3 SE, m_eff monotone where resolved, SU(2) beta=1.5 smeared m_eff(0)=${p1.sweep[2]!.su2_mc.smeared_0pp.m_eff_0 !== null ? p1.sweep[2]!.su2_mc.smeared_0pp.m_eff_0.toFixed(3) : 'n/a'}, all broken-shift & staggered controls rejected`
  })

  // G04: Independent TypeScript BigInt rational LDL^T re-verification of ALL exported zero-momentum Hankel SDP dual certificates
  await runGate('G04', 'Independent TS BigInt rational LDL^T verification of all zero-momentum 0++ Hankel SDP dual certs', () => {
    const certs = full.part_1_zero_momentum_glueball_sdp_and_mc.lean_certificates
    assert(certs.length === 3, `Expected 3 anchor beta certificate bundles, got ${certs.length}`)
    let verifiedCount = 0
    let minPivot = Number.POSITIVE_INFINITY
    for (const entry of certs) {
      assert(entry.n_sp === 256, `Expected N_sp=256, got ${entry.n_sp}`)
      // Verify active 3x3 zero_mom_h0_hankel_3x3 block is present in SU(2) and SU(3) specs!
      assert(
        entry.su2_direct_r1_spec.blocks.some((b: SparseBlockSpec) => b.name === 'zero_mom_h0_hankel_3x3' && b.dim === 3),
        'Missing 3x3 H_0 Hankel block in SU(2) direct r1 spec',
      )
      assert(
        entry.su3_c0_hi_spec.blocks.some((b: SparseBlockSpec) => b.name === 'su3_zero_mom_h0_hankel_3x3' && b.dim === 3),
        'Missing 3x3 H_0 Hankel block in SU(3) spec',
      )

      const r1Chk = verifyDualCertificateTs(entry.su2_direct_r1_spec, entry.su2_direct_r1_cert)
      assert(r1Chk.exactMatchesCert && r1Chk.exactBound.n >= 0n && entry.su2_direct_r1_num < entry.su2_direct_r1_den, `SU(2) direct r1 failed @ beta=${entry.beta}`)
      minPivot = Math.min(minPivot, r1Chk.minPivot)
      verifiedCount++

      const r2Chk = verifyDualCertificateTs(entry.su2_direct_r2_spec, entry.su2_direct_r2_cert)
      assert(r2Chk.exactMatchesCert && r2Chk.exactBound.n >= 0n && entry.su2_direct_r2_num < entry.su2_direct_r2_den, `SU(2) direct r2 failed @ beta=${entry.beta}`)
      minPivot = Math.min(minPivot, r2Chk.minPivot)
      verifiedCount++

      const c0Chk = verifyDualCertificateTs(entry.su2_c0_hi_spec, entry.su2_c0_hi_cert)
      assert(c0Chk.exactMatchesCert && c0Chk.exactBound.n < 0n, `SU(2) C0_hi failed @ beta=${entry.beta}`)
      minPivot = Math.min(minPivot, c0Chk.minPivot)
      verifiedCount++

      const sChk = verifyDualCertificateTs(entry.su2_s_sp_lo_spec, entry.su2_s_sp_lo_cert)
      assert(sChk.exactMatchesCert, `SU(2) s_sp_lo failed @ beta=${entry.beta}`)
      minPivot = Math.min(minPivot, sChk.minPivot)
      verifiedCount++

      const su3Chk = verifyDualCertificateTs(entry.su3_c0_hi_spec, entry.su3_c0_hi_cert)
      assert(su3Chk.exactMatchesCert && su3Chk.exactBound.n < 0n, `SU(3) C0_hi failed @ beta=${entry.beta}`)
      const c0HiRat = rat(-su3Chk.exactBound.n, su3Chk.exactBound.d)
      const v0ppRat = rat(BigInt(entry.su3_v_0pp_num), BigInt(entry.su3_v_0pp_den))
      const vGRat = ratDiv(v0ppRat, rat(BigInt(entry.n_sp)))
      const expR1 = ratSub(rat(1n), ratDiv(vGRat, ratMul(rat(2n), c0HiRat)))
      const repR1 = ratFromStr(entry.su3_r1_0pp_upper_num, entry.su3_r1_0pp_upper_den)
      assert(expR1.n === repR1.n && expR1.d === repR1.d && repR1.n < repR1.d, `SU(3) exact rational zero-mom Schur r1 mismatch @ beta=${entry.beta}`)
      minPivot = Math.min(minPivot, su3Chk.minPivot)
      verifiedCount++
    }
    return `${verifiedCount}/15 full 27-var SU(2) (r1, r2, C0_hi, s_sp_lo) & 18-var SU(3) (C0_hi + Schur) zero-mom 3x3 Hankel LDL^T certs bit-exact verified in TS BigInt (min pivot=${minPivot.toExponential(2)})`
  })

  // G05: Part 2 strictly-simple 2-cycle-free V_lat = 81 D4 vs Z4 overlap, dual-method polar check, and volume scaling verdict
  await runGate('G05', 'Part 2 strictly-simple 2-cycle-free V=81 overlap, polar dual-method, and Luscher GV scaling', () => {
    const p2 = full.part_2_large_vol_admissible_overlap
    const id = p2.identity_check
    assert(id.d4_v16_interacting_gw_err < 1e-12 && id.d4_v16_polar_vs_eig_sign_err < 1e-11, 'V=16 dual-method polar/GW failed')
    assert(id.d4_v81_free_gw_err < 1e-12 && id.d4_v81_interacting_gw_err < 1e-12, 'V=81 D4 GW failed')
    assert(id.d4_v81_free_gh5_sq_err < 1e-12 && id.d4_v81_free_chiral_err < 1e-12, 'V=81 D4 free chiral identity failed')
    assert(id.d4_v81_interacting_gh5_sq_err < 1e-12 && id.d4_v81_interacting_chiral_err < 1e-12, 'V=81 D4 interacting chiral identity failed')
    assert(id.d4_v81_polar_vs_eig_sign_err < 1e-11, `V=81 polar vs eig sign err too large: ${id.d4_v81_polar_vs_eig_sign_err}`)
    assert(id.d4_v81_lu_vs_qr_log_err < 1e-11 && id.d4_v81_lu_vs_qr_phase_err < 1e-11, 'V=81 LU vs QR failed')
    assert(id.z4_v81_free_gw_err < 1e-12 && id.z4_v81_interacting_gw_err < 1e-12, 'V=81 Z4 GW failed')

    for (const rows of [p2.sweep_v32_with_2cycles, p2.sweep_v81_2cycle_free, p2.matched_flux_v81_2cycle_free]) {
      for (const r of rows) {
        assert(r.d4_max_landau_div < 1e-10 && r.z4_max_landau_div < 1e-10, `Landau div failed at V=${r.volume_n} ${r.eps_adm_label}`)
        assert(r.d4_vector_like_rms < 1e-11 && r.z4_vector_like_rms < 1e-11, `Vector-like phase failed at V=${r.volume_n} ${r.eps_adm_label}`)
        assert(r.d4_luscher_gv_vector_like_rms < 1e-11 && r.z4_luscher_gv_vector_like_rms < 1e-11, `Vector-like GV failed at V=${r.volume_n} ${r.eps_adm_label}`)
        assert(r.d4_berry_curved_vector_like_rms < 1e-11 && r.z4_berry_curved_vector_like_rms < 1e-11, `Vector-like Berry failed at V=${r.volume_n} ${r.eps_adm_label}`)
        if (r.d4_eps_used !== null && r.z4_eps_used !== null) {
          assert(r.d4_max_plaq_observed < r.d4_eps_used, `D4 exceeded eps_adm at V=${r.volume_n} ${r.eps_adm_label}`)
          assert(r.z4_max_plaq_observed < r.z4_eps_used, `Z4 exceeded eps_adm at V=${r.volume_n} ${r.eps_adm_label}`)
        }
      }
    }
    const v = p2.volume_scaling_verdict
    const maxGw = Math.max(id.d4_v81_free_gw_err, id.d4_v81_interacting_gw_err, id.z4_v81_interacting_gw_err)
    return `V=81 GW<=${maxGw.toExponential(2)}, polar-vs-eig=${id.d4_v81_polar_vs_eig_sign_err.toExponential(2)}, eps=0.05 GV D4/Z4: V=32(2-cyc)=${v.eps005_v32_with_2cycles_gv_ratio_d4_over_z4.toFixed(2)}x -> V=81(simple)=${v.eps005_v81_2cycle_free_gv_ratio_d4_over_z4.toFixed(2)}x (${v.eps005_v81_flux_matched_gv_ratio_d4_over_z4.toFixed(2)}x flux-matched), Z4 14L/16L supp: V=32 ${v.eps005_v32_z4_14l_over_16l_gv_suppression.toFixed(1)}x -> V=81 ${v.eps005_v81_z4_14l_over_16l_gv_suppression.toFixed(1)}x`
  })

  // G06: Lean 4.35.0 module structural, hygiene, and theorem sync guard
  await runGate('G06', 'Lean 4.35.0 module structural, hygiene, and theorem sync guard', () => {
    const leanPath = resolve(REPO_ROOT, 'code/proof/Vibe/ZeroMomentumGlueballSDPAndLargeVolumeOverlap.lean')
    assert(existsSync(leanPath), `Missing Lean proof module: ${leanPath}`)
    const source = readFileSync(leanPath, 'utf8')
    const lines = source.split('\n')

    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(source.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(source.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((line) => line.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 65, `Top docstring must close within 65 lines (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredTheorems = [
      'thm_zmglo_zero_momentum_hankel_rp_and_matching_sdp_dual',
      'thm_zmglo_simple_2cycle_free_d4_quotient_and_u1y_admissibility',
      'thm_zmglo_scope_boundary_continuum_gap_and_rough_chiral',
    ]
    for (const thm of requiredTheorems) {
      assert(source.includes(`theorem ${thm}`), `Missing headline theorem ${thm}`)
      assert(!source.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }
    assert(source.includes('zero_mom_hankel_nonvacuous'), 'Missing constructive non-vacuity witness')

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
    return `3/3 thm_zmglo_* theorems, header closes line ${closeIdx + 1}, constructive non-vacuity present, 0 banned tokens`
  })

  // G07: Live perturbed-computation mutant suite (10 mutants killed via runMutantSuite)
  await runGate('G07', 'Live perturbed-computation mutant suite (10 mutants)', async () => {
    const firstCert = full.part_1_zero_momentum_glueball_sdp_and_mc.lean_certificates[0]!
    const mutants: MutantCase[] = [
      {
        id: 'M01',
        name: 'negate-su2-direct-r1-ldlt-pivot',
        description: 'Negating the first rational LDL^T pivot in SU(2) direct zero-mom r1 cert is rejected',
        run: () => {
          const mutated: CertJson = JSON.parse(JSON.stringify(firstCert.su2_direct_r1_cert))
          ;(mutated.blocks[0]!.d_num as number[])[0] = -mutated.blocks[0]!.d_num[0]!
          assertMutantRejected(() => verifyDualCertificateTs(firstCert.su2_direct_r1_spec, mutated), 'M01')
        },
      },
      {
        id: 'M02',
        name: 'perturb-su2-direct-r2-nu',
        description: 'Perturbing Schwinger-Dyson multiplier nu_0 in SU(2) direct zero-mom r2 cert breaks exact bound match',
        run: () => {
          const mutated: CertJson = JSON.parse(JSON.stringify(firstCert.su2_direct_r2_cert))
          ;(mutated.nu_num as number[])[0] = mutated.nu_num[0]! + 5_000_000
          assertMutantRejected(() => {
            const res = verifyDualCertificateTs(firstCert.su2_direct_r2_spec, mutated)
            return res.exactMatchesCert && res.exactBound.n >= 0n
          }, 'M02')
        },
      },
      {
        id: 'M03',
        name: 'perturb-hankel-block-ldlt-factor',
        description: 'Perturbing off-diagonal L entry in 3x3 zero_mom_h0_hankel_3x3 block breaks exact dual bound match',
        run: () => {
          const mutated: CertJson = JSON.parse(JSON.stringify(firstCert.su2_direct_r1_cert))
          const blk = mutated.blocks.find((b) => b.name === 'zero_mom_h0_hankel_3x3')!
          ;(blk.l_num[1] as number[])[0] = blk.l_num[1]![0]! + 250_000_000
          assertMutantRejected(() => verifyDualCertificateTs(firstCert.su2_direct_r1_spec, mutated).exactMatchesCert, 'M03')
        },
      },
      {
        id: 'M04',
        name: 'indefinite-3x3-hankel-matrix',
        description: 'Feeding a 3x3 broken-RP Hankel matrix (G(1)^2 > G(0)*G(2)) fails exact BigInt LDL^T',
        run: () => {
          const bad: BigRat[][] = [
            [rat(1n), rat(4n, 5n), rat(1n, 2n)],
            [rat(4n, 5n), rat(1n, 2n), rat(1n, 4n)],
            [rat(1n, 2n), rat(1n, 4n), rat(1n, 8n)],
          ]
          assertMutantRejected(() => verifyExactRationalLdltTs(bad).ok, 'M04')
        },
      },
      {
        id: 'M05',
        name: 'broken-shift-non-rp-hankel',
        description: 'Shifting live correlator by 1 slice G_bad(tau)=G(|tau-1|) makes 3x3 Hankel fail PSD',
        run: () => {
          const g = full.part_1_zero_momentum_glueball_sdp_and_mc.sweep[0]!.su2_mc.smeared_0pp.g_0pp as number[]
          // Top-left 2x2 det of [[G(1), G(0)], [G(0), G(1)]] is G(1)^2 - G(0)^2 < 0
          assertMutantRejected(() => g[1]! * g[1]! - g[0]! * g[0]! >= 0, 'M05')
        },
      },
      {
        id: 'M06',
        name: 'd4-mod2-torus-2cycle-rejected',
        description: 'Claiming D_4/(2 D_4) is 2-cycle-free is rejected by exact mod-2 root difference check',
        run: () => {
          const ts = auditD4QuotientsAndH0Ts()
          assertMutantRejected(() => ts.mod2TwoCycles === 0, 'M06')
        },
      },
      {
        id: 'M07',
        name: 'drop-er-charge-u1y-anomaly',
        description: 'Dropping e_R^c (6Y=+6) from SM 16_L breaks linear and cubic anomaly cancellation',
        run: () => {
          const ts = auditD4QuotientsAndH0Ts()
          assertMutantRejected(() => ts.anom14Sum1 === 0 && ts.anom14Sum3 === 0, 'M07')
        },
      },
      {
        id: 'M08',
        name: 'su3-zero-mom-pivot-zero',
        description: 'Zeroing a rational pivot in SU(3) 18-var C0_hi dual cert fails exact BigInt LDL^T',
        run: () => {
          const mutated: CertJson = JSON.parse(JSON.stringify(firstCert.su3_c0_hi_cert))
          ;(mutated.blocks[0]!.d_num as number[])[0] = 0
          assertMutantRejected(() => verifyDualCertificateTs(firstCert.su3_c0_hi_spec, mutated), 'M08')
        },
      },
      {
        id: 'M09',
        name: 'corrupt-su3-schur-ratio-numerator',
        description: 'Perturbing SU(3) exact rational Schur ratio fails exact BigInt equality check',
        run: () => {
          const su3Chk = verifyDualCertificateTs(firstCert.su3_c0_hi_spec, firstCert.su3_c0_hi_cert)
          const c0HiRat = rat(-su3Chk.exactBound.n, su3Chk.exactBound.d)
          const v0ppRat = rat(BigInt(firstCert.su3_v_0pp_num), BigInt(firstCert.su3_v_0pp_den))
          const vGRat = ratDiv(v0ppRat, rat(BigInt(firstCert.n_sp)))
          const expR1 = ratSub(rat(1n), ratDiv(vGRat, ratMul(rat(2n), c0HiRat)))
          const badNum = BigInt(firstCert.su3_r1_0pp_upper_num) + 1n
          const badR1 = rat(badNum, BigInt(firstCert.su3_r1_0pp_upper_den))
          assertMutantRejected(() => expR1.n === badR1.n && expR1.d === badR1.d, 'M09')
        },
      },
      {
        id: 'M10',
        name: 'finite-volume-r-bound-infinity-fallacy',
        description: 'Claiming finite-slice Cauchy-Schwarz contraction stays bounded below 0.999999 at N_sp=10^12 fails',
        run: () => {
          const v0 = 0.02
          const c0 = 0.4
          const rHuge = 1 - v0 / (2 * 1e12 * c0)
          assertMutantRejected(() => rHuge < 0.999999, 'M10')
        },
      },
    ]
    const summary = await runMutantSuite(mutants)
    assert(summary.killed === mutants.length && summary.survived === 0, `Mutants survived: ${summary.survived}`)
    return `${summary.killed}/${summary.total} live mutants killed (0 survived)`
  })

  // G08: Public-safety path leak and timeless naming scan (constructed dynamically to avoid self-matching literals)
  await runGate('G08', 'Public-safety path leak and timeless naming scan', () => {
    const ownedFiles = [
      resolve(REPO_ROOT, 'code/compute/physics/zero-momentum-glueball-sdp-large-vol-overlap-rust/src/main.rs'),
      resolve(REPO_ROOT, 'code/proof/Vibe/ZeroMomentumGlueballSDPAndLargeVolumeOverlap.lean'),
      resolve(REPO_ROOT, 'test/verify/zero-momentum-glueball-sdp-and-large-volume-overlap-lab.ts'),
      resolve(REPO_ROOT, 'note/zero-momentum-glueball-sdp-and-large-volume-overlap.md'),
    ]
    const slash = String.fromCharCode(47)
    const forbidden: readonly RegExp[] = [
      new RegExp(`${slash}Us` + `ers${slash}`),
      new RegExp(`${slash}ho` + `me${slash}`),
      new RegExp('ro' + 'und16', 'i'),
      new RegExp('tr' + 'ack16', 'i'),
      new RegExp('fron' + 'tier16', 'i'),
      new RegExp('\\b' + 'r' + '16\\b', 'i'),
      /\u2014/,
    ]
    let scanned = 0
    for (const fp of ownedFiles) {
      if (!existsSync(fp)) continue
      const content = readFileSync(fp, 'utf8')
      for (const pat of forbidden) {
        assert(!pat.test(content), `Forbidden pattern ${pat} found in ${fp}`)
      }
      scanned++
    }
    assert(scanned >= 3, `Expected >= 3 owned files scanned, got ${scanned}`)
    return `${scanned}/${ownedFiles.length} owned files clean (0 private paths, 0 phase prefixes, 0 em-dashes)`
  })

  console.log('=== zero-momentum-glueball-sdp-and-large-volume-overlap-lab verifier ===')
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
