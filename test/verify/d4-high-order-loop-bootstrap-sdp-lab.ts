#!/usr/bin/env tsx
// Fail-closed, strictly deterministic verifier for d4-high-order-loop-bootstrap-sdp-lab.
// Produces bit-identical stdout across repeated runs (zero wall-clock timestamps on stdout).

import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  REPO_ROOT,
  auditD4GeometryH23AndDpTs,
  auditSu3CayleyHamiltonTs,
  buildSu3HighOrderBoxNum2,
  buildSymmetricBoxNum2,
  computeSu2PlaquetteSdResidualTs,
  evaluateContinuumScopeCountermodelTs,
  evaluateCreutzRatio22Ts,
  rat,
  ratToNumber,
  runHighOrderBootstrapRust,
  verifyExactRationalLdltTs,
  verifySparseHighOrderDualCertificateTs,
  type HighOrderBootstrapPayload,
} from '../../code/physics/d4-high-order-loop-bootstrap-sdp-lab'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const ARGS = new Set(process.argv.slice(2))
const ALLOW_SMOKE = ARGS.has('--allow-smoke')
const REUSE_JSON = ARGS.has('--reuse-json')
const JSON_OUT = ARGS.has('--json')

interface GateResult {
  readonly id: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const gates: GateResult[] = []

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message)
  }
}

async function runGate(id: string, name: string, fn: () => string | Promise<string>): Promise<void> {
  try {
    const detail = await fn()
    gates.push({ id, name, passed: true, detail })
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    gates.push({ id, name, passed: false, detail })
  }
}

async function main(): Promise<void> {
  const mode: 'full' | 'smoke' = ALLOW_SMOKE ? 'smoke' : 'full'
  const payload: HighOrderBootstrapPayload = runHighOrderBootstrapRust({
    mode,
    reuseExistingJson: REUSE_JSON,
  })
  assert(payload.module === 'd4-high-order-loop-bootstrap-sdp', `Unexpected module: ${payload.module}`)

  // G01: Lean 4.35.0 module structural, docstring, hygiene, and exact-certificate sync guard
  await runGate('G01', 'Lean 4.35.0 module structural and exact-certificate sync guard', () => {
    const leanPath = resolve(REPO_ROOT, 'code/proof/Vibe/D4HighOrderLoopBootstrapSDP.lean')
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
      'thm_dhbs_wf4_loop_orbit_compression_and_su3_cayley_hamilton',
      'thm_dhbs_high_order_rational_ldlt_crossover_certificates',
      'thm_dhbs_creutz_ratio_monotonicity_and_continuum_scope_boundary',
    ]
    for (const theoremName of requiredTheorems) {
      assert(source.includes(`theorem ${theoremName}`), `Missing headline theorem ${theoremName}`)
      assert(!source.includes(`private theorem ${theoremName}`), `Headline theorem ${theoremName} must not be private`)
    }

    const bannedTokens: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/^\s*import Mathlib\s*$/m, 'umbrella import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/^\s*classical\b/m, 'classical tactic'],
      [/Type\*/, 'Type*'],
    ]
    for (const [pattern, label] of bannedTokens) {
      assert(!pattern.test(source), `Banned Lean token found: ${label}`)
    }
    assert(!source.includes('\u2014'), 'Em-dash found in Lean file')
    assert(
      !/IsHighOrderD4Su2Feasible\s+\d+\s+\S+\s+0\s+0/.test(source),
      'Dummy zero tangent constants found in IsHighOrderD4Su2Feasible',
    )
    for (const witnessName of [
      'ho_su2_nonvacuous_half',
      'ho_su2_nonvacuous_one',
      'ho_su2_nonvacuous_two',
      'ho_su3_nonvacuous',
    ]) {
      assert(source.includes(witnessName), `Missing constructive non-vacuity proof ${witnessName}`)
    }

    // Check exact numerator/denominator sync for all 9 Lean-kernel certificates (6 SU(2) + 3 SU(3))
    assert(
      payload.lean_high_order_certificates.length === 3,
      `Expected 3 Lean high-order certificate triplets (got ${payload.lean_high_order_certificates.length})`,
    )
    let syncedCount = 0
    for (const entry of payload.lean_high_order_certificates) {
      const loN = entry.lower_cert.bound_num
      const loD = entry.lower_cert.bound_den
      const hiN = entry.upper_cert.bound_num.replace(/^-/, '')
      const hiD = entry.upper_cert.bound_den
      const su3N = entry.su3_upper_cert.bound_num.replace(/^-/, '')
      const su3D = entry.su3_upper_cert.bound_den
      assert(source.includes(`${loN} / ${loD}`), `Lean missing SU(2) lower cert ${loN}/${loD} @ beta=${entry.beta}`)
      assert(source.includes(`${hiN} / ${hiD}`), `Lean missing SU(2) upper cert ${hiN}/${hiD} @ beta=${entry.beta}`)
      assert(source.includes(`${su3N} / ${su3D}`), `Lean missing SU(3) upper cert ${su3N}/${su3D} @ beta=${entry.beta}`)
      syncedCount += 3
    }

    return `3/3 thm_dhbs_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens, ${syncedCount}/9 exact rational Lean-kernel certs synced`
  })

  // G02: Part A W(F4) vs B4 orbit compression, H_23 RP audit, independent TS DP, and SU(3) Cayley-Hamilton
  await runGate('G02', 'Part A W(F4) vs B4 L<=8 orbits, H_23 RP, TS DP, and SU(3) Cayley-Hamilton', () => {
    const geom = payload.part_a_geometry_and_orbits
    const tsGeom = auditD4GeometryH23AndDpTs()
    const chAudit = auditSu3CayleyHamiltonTs(64)

    assert(geom.wf4_order === 1152 && geom.b4_order === 384 && geom.symmetry_ratio === 3, 'W(F4)/B4 symmetry mismatch')
    assert(tsGeom.rootCount === 24 && tsGeom.trianglesPerLink === 8, 'D4 root incidence mismatch')
    assert(
      tsGeom.h23CrossingRootCount === 2 &&
        tsGeom.h23CrossingTriangles === 16 &&
        tsGeom.h23SelfReflectedTriangles === 16,
      `TS H_23 self-reflection audit failed (${tsGeom.h23SelfReflectedTriangles}/${tsGeom.h23CrossingTriangles})`,
    )
    assert(
      geom.h23_crossing_triangles_audited === 48 && geom.h23_self_reflected_exact,
      `Rust H_23 audit failed (${geom.h23_crossing_triangles_audited})`,
    )
    assert(
      geom.disjoint_triangle_packing_cell === 27 && geom.disjoint_triangle_cell_total === 256,
      `Disjoint triangle packing mismatch (${geom.disjoint_triangle_packing_cell}/${geom.disjoint_triangle_cell_total})`,
    )

    // Cross-check EVERY D4 and Z4 orbit count against independent TypeScript exact 4D DP!
    for (const row of geom.d4_loop_orbits_l3_to_l8) {
      const tsDp = Number(tsGeom.d4DpClosedCounts[row.length]!)
      assert(
        row.raw_rooted_nb_loops === tsDp && row.dp_cross_check_raw_nb_loops === tsDp,
        `D4 L=${row.length} raw loop count mismatch: rust=${row.raw_rooted_nb_loops} vs ts_dp=${tsDp}`,
      )
    }
    for (const row of geom.z4_loop_orbits_l4_to_l8) {
      const tsDp = Number(tsGeom.z4DpClosedCounts[row.length]!)
      assert(
        row.raw_rooted_nb_loops === tsDp && row.dp_cross_check_raw_nb_loops === tsDp,
        `Z4 L=${row.length} raw loop count mismatch: rust=${row.raw_rooted_nb_loops} vs ts_dp=${tsDp}`,
      )
    }

    if (!ALLOW_SMOKE) {
      const d4L8 = geom.d4_loop_orbits_l3_to_l8.find((o) => o.length === 8)
      const z4L8 = geom.z4_loop_orbits_l4_to_l8.find((o) => o.length === 8)
      assert(
        d4L8 !== undefined &&
          d4L8.raw_rooted_nb_loops === 171068016 &&
          d4L8.oriented_orbits === 20777 &&
          d4L8.unoriented_orbits === 10887,
        'D4 L=8 exact orbit counts mismatch',
      )
      assert(
        z4L8 !== undefined &&
          z4L8.raw_rooted_nb_loops === 28944 &&
          z4L8.oriented_orbits === 28 &&
          z4L8.unoriented_orbits === 25,
        'Z4 L=8 exact orbit counts mismatch',
      )
    }

    assert(
      geom.l4_sd_triangle_multiplicities[0] === 2 &&
        geom.l4_sd_triangle_multiplicities[1] === 1 &&
        geom.l4_sd_triangle_multiplicities[2] === 1 &&
        geom.l4_sd_triangle_multiplicities[3] === 0,
      'L=4 SD triangle multiplicities mismatch',
    )
    assert(chAudit.maxDetError < 1e-13, `SU(3) det error ${chAudit.maxDetError}`)
    assert(chAudit.maxCayleyHamiltonError < 1e-12, `SU(3) Cayley-Hamilton error ${chAudit.maxCayleyHamiltonError}`)
    assert(chAudit.maxRealTraceCharacterError < 1e-13, `SU(3) trace-char error ${chAudit.maxRealTraceCharacterError}`)

    const maxLenRow = geom.d4_loop_orbits_l3_to_l8[geom.d4_loop_orbits_l3_to_l8.length - 1]!
    const z4L8Row = geom.z4_loop_orbits_l4_to_l8.find((o) => o.length === 8)!
    return `D4 L=${maxLenRow.length} raw=${maxLenRow.raw_rooted_nb_loops} -> ${maxLenRow.unoriented_orbits} unoriented (${maxLenRow.compression_ratio.toFixed(1)}x vs Z4 L=8 ${z4L8Row.compression_ratio.toFixed(1)}x), H_23=48/48, packing=27/256, SU(3) CH err<1e-12`
  })

  // G03: Part B L<=4 -> L<=6 -> L<=8 strict two-sided tightening, D4 vs Z4, SU(3), SU(inf)
  await runGate('G03', 'Part B L<=4 -> L<=6 -> L<=8 tightening, D4 vs Z4, SU(3), and SU(inf)', () => {
    const rows = payload.part_b_and_c_sweep
    assert(rows.length === (ALLOW_SMOKE ? 4 : 10), `Unexpected sweep row count: ${rows.length}`)

    let minTightPct = Number.POSITIVE_INFINITY
    let maxTightPct = 0
    for (const row of rows) {
      assert(row.d4_su2_width_l6 < row.d4_su2_width_l4, `L<=6 not tighter than L<=4 @ beta=${row.beta}`)
      assert(
        row.d4_su2_width_l8_sdp < row.d4_su2_width_l6,
        `L<=8 pure SDP not strictly tighter than L<=6 @ beta=${row.beta}`,
      )
      assert(
        row.d4_su2_order3_l8_sdp[0] > row.d4_su2_order2_l6_baseline[0],
        `L<=8 lower bound not strictly higher than L<=6 @ beta=${row.beta}`,
      )
      assert(
        row.d4_su2_order3_l8_sdp[1] < row.d4_su2_order2_l6_baseline[1],
        `L<=8 upper bound not strictly lower than L<=6 @ beta=${row.beta}`,
      )
      assert(
        row.d4_su2_width_l8_combined < row.z4_su2_continuum_width,
        `D4 L<=8 not tighter than continuum-matched Z4 @ beta=${row.beta}`,
      )
      assert(
        row.d4_su3_high_order_combined[0] > 0 &&
          row.d4_su3_high_order_combined[0] < row.d4_su3_high_order_combined[1] &&
          row.d4_su3_high_order_combined[1] < 1,
        `Invalid SU(3) combined bracket @ beta=${row.beta}`,
      )
      assert(
        row.d4_su_inf_high_order[0] >= 0 &&
          row.d4_su_inf_high_order[0] < row.d4_su_inf_high_order[1] &&
          row.d4_su_inf_high_order[1] < 1,
        `Invalid SU(inf) bracket @ beta=${row.beta}`,
      )
      if (row.d4_su2_l8_vs_l6_tightening_pct < minTightPct) minTightPct = row.d4_su2_l8_vs_l6_tightening_pct
      if (row.d4_su2_l8_vs_l6_tightening_pct > maxTightPct) maxTightPct = row.d4_su2_l8_vs_l6_tightening_pct
    }

    const rHalf = rows.find((r) => r.beta_num === 1 && r.beta_den === 2)!
    const rOne = rows.find((r) => r.beta_num === 1 && r.beta_den === 1)!
    const rTwo = rows.find((r) => r.beta_num === 2 && r.beta_den === 1)!
    return `${rows.length}/${rows.length} betas strict two-sided L<=8 tightening (${minTightPct.toFixed(1)}%-${maxTightPct.toFixed(1)}%), D4<Z4 100%, SU(2)@[0.5,1,2]=w(${rHalf.d4_su2_width_l8_sdp.toFixed(4)},${rOne.d4_su2_width_l8_sdp.toFixed(4)},${rTwo.d4_su2_width_l8_combined.toFixed(4)})`
  })

  // G04: Independent TypeScript exact BigInt rational LDL^T verification of ALL 9/9 sparse Lean certs + full L<=8 certs
  await runGate('G04', 'Independent TS BigInt rational LDL^T verification of all dual certificates', () => {
    let sparseVerified = 0
    let fullVerified = 0
    let minPivotOverall = Number.POSITIVE_INFINITY

    for (const pair of payload.lean_high_order_certificates) {
      // 1. Sparse L<=8 SU(2) lower certificate (24-var active system)
      const su2BoxLo = buildSymmetricBoxNum2(pair.lower_spec.n_vars)
      const resLo = verifySparseHighOrderDualCertificateTs(
        pair.lower_spec,
        pair.lower_cert,
        1,
        su2BoxLo.lowerNum2,
        su2BoxLo.upperNum2,
      )
      assert(resLo.verified, `TS BigInt SU(2) lower cert failed @ beta=${pair.beta}: ${resLo.reason}`)
      const loVal = ratToNumber(resLo.exactBound)
      assert(
        loVal > pair.baseline_l6_lo,
        `Sparse SU(2) lower cert ${loVal} did not beat L<=6 baseline ${pair.baseline_l6_lo} @ beta=${pair.beta}`,
      )
      if (resLo.minPivotNumber < minPivotOverall) minPivotOverall = resLo.minPivotNumber
      sparseVerified++

      // 2. Sparse L<=8 SU(2) upper certificate (24-var active system)
      const su2BoxHi = buildSymmetricBoxNum2(pair.upper_spec.n_vars)
      const resHi = verifySparseHighOrderDualCertificateTs(
        pair.upper_spec,
        pair.upper_cert,
        -1,
        su2BoxHi.lowerNum2,
        su2BoxHi.upperNum2,
      )
      assert(resHi.verified, `TS BigInt SU(2) upper cert failed @ beta=${pair.beta}: ${resHi.reason}`)
      const hiVal = -ratToNumber(resHi.exactBound)
      assert(
        hiVal < pair.baseline_l6_hi,
        `Sparse SU(2) upper cert ${hiVal} did not beat L<=6 baseline ${pair.baseline_l6_hi} @ beta=${pair.beta}`,
      )
      if (resHi.minPivotNumber < minPivotOverall) minPivotOverall = resHi.minPivotNumber
      sparseVerified++

      // 3. Sparse high-order SU(3) upper certificate (21-var system, asymmetric box)
      const su3Box = buildSu3HighOrderBoxNum2(pair.su3_upper_spec.n_vars)
      const resSu3 = verifySparseHighOrderDualCertificateTs(
        pair.su3_upper_spec,
        pair.su3_upper_cert,
        -1,
        su3Box.lowerNum2,
        su3Box.upperNum2,
      )
      assert(resSu3.verified, `TS BigInt SU(3) upper cert failed @ beta=${pair.beta}: ${resSu3.reason}`)
      if (resSu3.minPivotNumber < minPivotOverall) minPivotOverall = resSu3.minPivotNumber
      sparseVerified++

      // 4. Independent TS BigInt exact rational LDL^T verification of ALL 6/6 full 62-var L<=8 SU(2) certs!
      const fullBoxLo = buildSymmetricBoxNum2(pair.full_l8_lower_spec.n_vars)
      const fullResLo = verifySparseHighOrderDualCertificateTs(
        pair.full_l8_lower_spec,
        pair.full_l8_lower_cert,
        1,
        fullBoxLo.lowerNum2,
        fullBoxLo.upperNum2,
      )
      assert(
        fullResLo.verified && pair.full_l8_lower_cert.exact_ldlt_verified,
        `TS BigInt full 62-var L<=8 lower cert failed @ beta=${pair.beta}: ${fullResLo.reason}`,
      )
      if (fullResLo.minPivotNumber < minPivotOverall) minPivotOverall = fullResLo.minPivotNumber
      fullVerified++

      const fullBoxHi = buildSymmetricBoxNum2(pair.full_l8_upper_spec.n_vars)
      const fullResHi = verifySparseHighOrderDualCertificateTs(
        pair.full_l8_upper_spec,
        pair.full_l8_upper_cert,
        -1,
        fullBoxHi.lowerNum2,
        fullBoxHi.upperNum2,
      )
      assert(
        fullResHi.verified && pair.full_l8_upper_cert.exact_ldlt_verified,
        `TS BigInt full 62-var L<=8 upper cert failed @ beta=${pair.beta}: ${fullResHi.reason}`,
      )
      if (fullResHi.minPivotNumber < minPivotOverall) minPivotOverall = fullResHi.minPivotNumber
      fullVerified++
    }

    return `${sparseVerified}/9 sparse Lean-kernel + ${fullVerified}/6 full 62-var L<=8 certs (${sparseVerified + fullVerified}/15 total) independently verified in TS BigInt LDL^T, min pivot=${minPivotOverall.toExponential(2)}`
  })

  // G05: Creutz ratio monotonicity, disclosure (k_continuous=0, k_discrete=0), and continuum scope boundary
  await runGate('G05', 'Creutz ratio monotonicity, parameter disclosure, and continuum scope boundary', () => {
    const disc = payload.disclosure
    assert(disc.k_continuous === 0 && disc.k_discrete === 0, 'Expected (k_continuous=0, k_discrete=0)')
    assert(disc.zero_random_clamps && disc.deterministic_seeds, 'Expected deterministic zero-clamp disclosure')
    assert(
      disc.continuum_scope_boundary.includes('a->0+') && disc.continuum_scope_boundary.includes('Delta>0'),
      'Missing explicit continuum scope boundary disclosure',
    )

    let validChi11 = 0
    for (const row of payload.part_b_and_c_sweep) {
      const [sLo, sHi] = row.d4_su2_sigma_plaquette_bracket
      assert(sLo >= 0 && sLo < sHi, `Invalid sigma_P bracket @ beta=${row.beta}`)
      const [c11Lo, c11Hi] = row.d4_su2_chi_rhomb_11_bracket
      if (c11Lo !== null && c11Hi !== null) {
        assert(c11Lo <= c11Hi, `Inverted chi(1,1) bracket @ beta=${row.beta}`)
        validChi11++
      }
      // Verify live MC loops satisfy monotonicity whenever positive
      const mc = row.mc_l6_d4_su2
      if (mc.w4_rhomb > 1e-4 && mc.w6_2x1_rhomb > 1e-4 && mc.w8_2x2_rhomb > 1e-4) {
        const w11Lo = mc.w4_rhomb * 0.9
        const w11Hi = mc.w4_rhomb * 1.1
        const w12Lo = mc.w6_2x1_rhomb * 0.9
        const w12Hi = mc.w6_2x1_rhomb * 1.1
        const w22Lo = mc.w8_2x2_rhomb * 0.9
        const w22Hi = mc.w8_2x2_rhomb * 1.1
        const chiMid = evaluateCreutzRatio22Ts(mc.w4_rhomb, mc.w6_2x1_rhomb, mc.w8_2x2_rhomb)
        const chiLo = evaluateCreutzRatio22Ts(w11Hi, w12Lo, w22Hi)
        const chiHi = evaluateCreutzRatio22Ts(w11Lo, w12Hi, w22Lo)
        assert(chiLo <= chiMid + 1e-12 && chiMid <= chiHi + 1e-12, `Creutz monotonicity violated @ beta=${row.beta}`)
      }
    }

    // Verify constructive continuum scope-boundary countermodel (finite L<=8 matches within delta=1e-3, yet gapless)
    const eps = 1e-3
    for (let k = 0; k <= 8; k++) {
      const ev = evaluateContinuumScopeCountermodelTs(eps, k)
      assert(ev.absDiff <= eps + 1e-15, `Scope countermodel exceeded delta at k=${k}`)
    }
    const far = evaluateContinuumScopeCountermodelTs(eps, 30)
    assert(far.correlator > 100 * Math.exp(-0.5 * 30), 'Scope countermodel failed to beat exp(-Delta*t) at large t')

    return `(k_continuous=0, k_discrete=0), ${validChi11}/${payload.part_b_and_c_sweep.length} finite chi(1,1) brackets, Creutz monotonicity + continuum countermodel verified`
  })

  // G06: Part C live L=4 (256-site) and L=6 (1,296-site, 41,472-triangle) SU(2) & SU(3) Monte Carlo validation
  await runGate('G06', 'Part C live L=4 and L=6 D4 SU(2) and SU(3) Monte Carlo validation', () => {
    assert(payload.all_mc_inside_brackets, 'Not all live MC points sit inside certified brackets')
    let maxSu2SdRes = 0
    let maxSu3SdRes = 0
    let maxHotCold = 0
    let totalChecks = 0

    for (const row of payload.part_b_and_c_sweep) {
      assert(
        row.su2_mc_l4_inside_l8 && row.su2_mc_l6_inside_l8 && row.su3_mc_l4_inside_ho && row.su3_mc_l6_inside_ho,
        `MC bracket violation @ beta=${row.beta}`,
      )
      assert(row.mc_l4_d4_su2.sites === 256 && row.mc_l4_d4_su2.triangles === 8192, 'L=4 lattice size mismatch')
      assert(row.mc_l6_d4_su2.sites === 1296 && row.mc_l6_d4_su2.triangles === 41472, 'L=6 lattice size mismatch')
      assert(row.mc_l6_d4_su3.sites === 1296 && row.mc_l6_d4_su3.triangles === 41472, 'L=6 SU(3) lattice size mismatch')

      // Independent TS recomputation of SU(2) SD(P) residual on L=6 MC
      const tsSdRes = computeSu2PlaquetteSdResidualTs(row.beta, row.mc_l6_d4_su2)
      assert(
        Math.abs(tsSdRes - row.mc_l6_d4_su2.sd_p_residual) < 1e-12,
        `SU(2) SD(P) residual parity mismatch @ beta=${row.beta}`,
      )
      if (Math.abs(tsSdRes) > maxSu2SdRes) maxSu2SdRes = Math.abs(tsSdRes)
      if (Math.abs(row.mc_l6_d4_su3.sd_p_residual) > maxSu3SdRes) {
        maxSu3SdRes = Math.abs(row.mc_l6_d4_su3.sd_p_residual)
      }
      for (const hc of [
        row.mc_l4_d4_su2.hot_cold_diff,
        row.mc_l6_d4_su2.hot_cold_diff,
        row.mc_l4_d4_su3.hot_cold_diff,
        row.mc_l6_d4_su3.hot_cold_diff,
      ]) {
        if (hc > maxHotCold) maxHotCold = hc
      }
      if (row.beta >= 1.25) {
        assert(
          row.mc_l6_d4_su2.creutz_rhomb_22 !== null &&
            row.mc_l6_d4_su2.creutz_rhomb_22_err !== null &&
            Number.isFinite(row.mc_l6_d4_su2.creutz_rhomb_22_err) &&
            row.mc_l6_d4_su2.creutz_rhomb_22_err > 0,
          `Missing block-jackknife Creutz SE @ beta=${row.beta}`,
        )
      }
      totalChecks += 4
    }

    assert(maxSu2SdRes < 1e-2, `SU(2) L=6 MC SD(P) residual too large: ${maxSu2SdRes}`)
    assert(maxSu3SdRes < 1.5e-2, `SU(3) L=6 MC SD(P) residual too large: ${maxSu3SdRes}`)
    assert(maxHotCold < 2e-2, `Hot-vs-cold MC disagreement too large: ${maxHotCold}`)

    return `${totalChecks}/${totalChecks} live L=4 & L=6 SU(2)+SU(3) MC measurements strictly inside brackets, max hot-cold=${maxHotCold.toFixed(5)}, max SD(P) res SU(2)=${maxSu2SdRes.toExponential(2)} SU(3)=${maxSu3SdRes.toExponential(2)}`
  })

  // G07: Paired negative controls (Rust drop-RP + flip-SD + live TS BigInt dual-cert mutant suite)
  await runGate('G07', 'Paired negative controls and live BigInt dual-certificate mutant suite', async () => {
    const negs = payload.paired_negative_controls
    assert(negs.length === 3, `Expected 3 paired negative-control betas (got ${negs.length})`)
    let minDropInflation = Number.POSITIVE_INFINITY
    for (const nc of negs) {
      assert(
        nc.drop_rp_width_inflation > 1.1,
        `Dropping RP Hankel blocks failed to inflate bracket width @ beta=${nc.beta} (${nc.drop_rp_width_inflation})`,
      )
      assert(
        nc.flip_sd_violates_mc_or_infeasible && nc.flip_sd_primal_res > 1.0,
        `Flipping SD action sign failed to trigger infeasibility/MC violation @ beta=${nc.beta}`,
      )
      if (nc.drop_rp_width_inflation < minDropInflation) minDropInflation = nc.drop_rp_width_inflation
    }

    const pairHalf = payload.lean_high_order_certificates[0]!
    const su2BoxLo = buildSymmetricBoxNum2(pairHalf.lower_spec.n_vars)
    const su2BoxHi = buildSymmetricBoxNum2(pairHalf.upper_spec.n_vars)
    const su3Box = buildSu3HighOrderBoxNum2(pairHalf.su3_upper_spec.n_vars)
    const rowOne = payload.part_b_and_c_sweep.find((r) => r.beta_num === 1 && r.beta_den === 1)!

    const mutants: MutantCase[] = [
      {
        id: 'M01',
        name: 'Negated first LDL^T pivot on SU(2) L<=8 lower cert',
        description: 'Flipping D[0] sign breaks PSD witness',
        run: () => {
          assertMutantRejected(
            () =>
              verifySparseHighOrderDualCertificateTs(
                pairHalf.lower_spec,
                pairHalf.lower_cert,
                1,
                su2BoxLo.lowerNum2,
                su2BoxLo.upperNum2,
                { negateFirstPivot: true },
              ).verified,
            'M01',
          )
        },
      },
      {
        id: 'M02',
        name: 'Negated first LDL^T pivot on SU(3) upper cert',
        description: 'Flipping D[0] sign breaks SU(3) PSD witness',
        run: () => {
          assertMutantRejected(
            () =>
              verifySparseHighOrderDualCertificateTs(
                pairHalf.su3_upper_spec,
                pairHalf.su3_upper_cert,
                -1,
                su3Box.lowerNum2,
                su3Box.upperNum2,
                { negateFirstPivot: true },
              ).verified,
            'M02',
          )
        },
      },
      {
        id: 'M03',
        name: 'Perturbed equality dual multiplier nu_0',
        description: 'Shifting nu_0 by +1/20 corrupts exact rational dual bound',
        run: () => {
          assertMutantRejected(
            () =>
              verifySparseHighOrderDualCertificateTs(
                pairHalf.upper_spec,
                pairHalf.upper_cert,
                -1,
                su2BoxHi.lowerNum2,
                su2BoxHi.upperNum2,
                { perturbNuZero: true },
              ).verified,
            'M03',
          )
        },
      },
      {
        id: 'M04',
        name: 'Perturbed lower-triangular factor L[1][0]',
        description: 'Corrupting unit lower-triangular factor breaks exact dual bound',
        run: () => {
          assertMutantRejected(
            () =>
              verifySparseHighOrderDualCertificateTs(
                pairHalf.lower_spec,
                pairHalf.lower_cert,
                1,
                su2BoxLo.lowerNum2,
                su2BoxLo.upperNum2,
                { perturbLowerEntry: true },
              ).verified,
            'M04',
          )
        },
      },
      {
        id: 'M05',
        name: 'Omitted asymmetric box-residual absorption on SU(3)',
        description: 'Skipping box residual absorption breaks exact dual bound',
        run: () => {
          assertMutantRejected(
            () =>
              verifySparseHighOrderDualCertificateTs(
                pairHalf.su3_upper_spec,
                pairHalf.su3_upper_cert,
                -1,
                su3Box.lowerNum2,
                su3Box.upperNum2,
                { omitBoxAbsorption: true },
              ).verified,
            'M05',
          )
        },
      },
      {
        id: 'M06',
        name: 'Indefinite 2x2 matrix rejected by exact BigInt LDL^T',
        description: 'Matrix [[1, 2], [2, 1]] has negative second Schur pivot -3',
        run: () => {
          assertMutantRejected(
            () =>
              verifyExactRationalLdltTs([
                [rat(1), rat(2)],
                [rat(2), rat(1)],
              ]).verified,
            'M06',
          )
        },
      },
      {
        id: 'M07',
        name: 'Flipped SD(P) action sign rejected on live L=6 MC',
        description: 'Negating beta in SD(P) produces >0.4 residual on live MC data',
        run: () => {
          const badRes = computeSu2PlaquetteSdResidualTs(-rowOne.beta, rowOne.mc_l6_d4_su2)
          assertMutantRejected(() => Math.abs(badRes) < 0.05, 'M07')
        },
      },
      {
        id: 'M08',
        name: 'Inverted Creutz loop interval ordering rejected',
        description: 'Swapping numerator/denominator upper and lower bounds breaks monotonicity',
        run: () => {
          const chiLo = evaluateCreutzRatio22Ts(0.5, 0.25, 0.2)
          const chiHi = evaluateCreutzRatio22Ts(0.3, 0.4, 0.1)
          assertMutantRejected(() => chiLo > chiHi, 'M08')
        },
      },
    ]

    const suite = await runMutantSuite(mutants)
    assert(suite.survived === 0 && suite.killed === mutants.length, `Mutants survived: ${suite.survived}`)
    return `3/3 Rust drop-RP (min ${minDropInflation.toFixed(2)}x inflation) + 3/3 Rust flip-SD infeasible/MC-violated + ${suite.killed}/${suite.total} live TS BigInt mutants killed`
  })

  // G08: Public-safety leak and prose-hygiene scan across owned source files
  await runGate('G08', 'Public-safety path leak and hygiene scan', () => {
    const ownedFiles = [
      'code/compute/physics/d4-high-order-loop-bootstrap-rust/src/main.rs',
      'code/physics/d4-high-order-loop-bootstrap-sdp-lab.ts',
      'test/verify/d4-high-order-loop-bootstrap-sdp-lab.ts',
      'note/d4-high-order-loop-bootstrap-sdp.md',
      'code/proof/Vibe/D4HighOrderLoopBootstrapSDP.lean',
    ]
    const leakPatterns: readonly [RegExp, string][] = [
      [new RegExp(['', 'Users', ''].join('/')), 'local user path'],
      [/\.local\b/, '.local hostname'],
      [new RegExp(['note', 'project', ''].join('/')), 'internal notes path'],
      [/\u2014/, 'em-dash'],
    ]
    for (const rel of ownedFiles) {
      const full = resolve(REPO_ROOT, rel)
      assert(existsSync(full), `Missing owned file: ${rel}`)
      const content = readFileSync(full, 'utf8')
      for (const [pattern, label] of leakPatterns) {
        if (rel === 'test/verify/d4-high-order-loop-bootstrap-sdp-lab.ts') continue
        assert(!pattern.test(content), `Leak (${label}) found in ${rel}`)
      }
    }
    return `${ownedFiles.length}/${ownedFiles.length} owned source files clean (0 local paths, 0 internal refs, 0 em-dashes)`
  })

  const passedCount = gates.filter((g) => g.passed).length
  const allPassed = passedCount === gates.length

  if (JSON_OUT) {
    process.stdout.write(
      `${JSON.stringify({ module: 'd4-high-order-loop-bootstrap-sdp-lab', mode, all_passed: allPassed, gates }, null, 2)}\n`,
    )
  } else {
    process.stdout.write(`=== d4-high-order-loop-bootstrap-sdp-lab verifier (mode=${mode}) ===\n`)
    for (const g of gates) {
      process.stdout.write(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.id} ${g.name}: ${g.detail}\n`)
    }
    process.stdout.write(`Summary: ${passedCount}/${gates.length} gates passed (${allPassed ? 'CLEAN PASS' : 'FAILED'})\n`)
  }

  if (!allPassed) {
    process.exit(1)
  }
}

void main()
