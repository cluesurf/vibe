// =================================================================================================
// FAIL-CLOSED VERIFIER: LARGE-SCALE NATIVE 4D D_4 SIMPLE-QUOTIENT GAUGE (N = 128, 256, 648),
// SIMPLE-D_4 GAUGED Spin(7) SMG (N = 128, 256), AND NATIVE 4D D_4 MASSLESS OVERLAP FERMIONS
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript (--strict --noUncheckedIndexedAccess).
// Strictly deterministic: zero wall-clock timestamps on stdout (wall timing to stderr only)
// so back-to-back verification runs are 100% bit-identical.
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/d4-large-scale-gauge-chiral-lab.ts
// =================================================================================================

import { runD4LargeScaleGaugeChiralLab } from '../../code/physics/d4-large-scale-gauge-chiral-lab'

let passedAssertions = 0
let failedAssertions = 0

function assertCondition(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`FAIL: ${message}`)
    failedAssertions += 1
    return
  }
  passedAssertions += 1
}

function collectNonFinitePaths(
  value: unknown,
  location: string,
  outPaths: string[],
): void {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      outPaths.push(`${location}=${String(value)}`)
    }
    return
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      collectNonFinitePaths(value[i], `${location}[${i}]`, outPaths)
    }
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      collectNonFinitePaths(entry, `${location}.${key}`, outPaths)
    }
  }
}

function fmt(v: number, digits = 4): string {
  return Number.isFinite(v) ? v.toFixed(digits) : String(v)
}

function sci(v: number, digits = 2): string {
  return Number.isFinite(v) ? v.toExponential(digits) : String(v)
}

function main(): void {
  const binaryFlagIndex = process.argv.indexOf('--binary')
  const binaryOverride =
    binaryFlagIndex >= 0 && process.argv[binaryFlagIndex + 1]
      ? process.argv[binaryFlagIndex + 1]
      : undefined

  const startWall = performance.now()
  const { rust, tsCrossCheck } = runD4LargeScaleGaugeChiralLab(binaryOverride)
  const elapsedSec = (performance.now() - startWall) / 1000
  console.error(`[timing] wall runtime = ${elapsedSec.toFixed(3)} s`)

  const { disclosure, part_a: partA, part_b: partB, part_c: partC } = rust

  console.log(
    '============================================================================================================',
  )
  console.log(
    'LARGE-SCALE NATIVE 4D D_4 SIMPLE-QUOTIENT GAUGE (N=128..648), SIMPLE-D_4 SMG & NATIVE 4D D_4 OVERLAP LAB',
  )
  console.log(
    '============================================================================================================',
  )

  console.log('\n--- PARAMETER & REGULATOR DISCLOSURE ---')
  console.log(
    `Fitted empirical parameters: k_continuous = ${disclosure.k_continuous}, k_discrete = ${disclosure.k_discrete} (zero empirical curve fitting)`,
  )
  console.log(`Deterministic PRNG: ${disclosure.deterministic_prng_spec}`)
  for (const item of disclosure.continuous_controls) {
    console.log(`  [continuous control] ${item}`)
  }
  for (const item of disclosure.discrete_controls) {
    console.log(`  [discrete control]   ${item}`)
  }
  for (const item of disclosure.regulators_and_tolerances) {
    console.log(`  [regulator/tol]      ${item}`)
  }

  // -----------------------------------------------------------------------------------------------
  // PART A
  // -----------------------------------------------------------------------------------------------
  console.log(
    '\n--- PART A1: STRICTLY SIMPLE 2-CYCLE-FREE 4D D_4 (N = 128, 256, 648) VS SIMPLE BIPARTITE TOPOLOGY ---',
  )
  console.log(
    `beta_UV = ${fmt(partA.beta_uv, 2)} | w = phi^-2 = ${fmt(partA.warp_factor_w, 12)} | L_5 = ${partA.slab_depth_l5} | beta_BP(z_h=24) = ${fmt(partA.bethe_peierls_beta_c_z24, 6)} | exact (1-u_5)_Bess = ${fmt(partA.exact_free_leaf_radial_disorder_ir5, 6)} | overrelax dS = ${sci(partA.overrelaxation_action_conservation_error, 2)}`,
  )
  for (const topo of partA.topology_audits) {
    console.log(
      `  ${topo.label.padEnd(45)} | N=${String(topo.site_count).padStart(3)} | sEdges=${String(topo.simple_edge_count).padStart(4)} | 2cyc=${topo.parallel_two_cycle_count} | dNbr=${String(topo.distinct_neighbors_per_site).padStart(2)} | rootTri=${String(topo.root_triangle_count).padStart(5)} | simpTri=${String(topo.simple_triangle_count).padStart(5)} | gaugeInv=${sci(topo.local_gauge_invariance_error, 2)}`,
    )
  }

  console.log(
    '\n--- PART A2: SAME-TOPOLOGY SIMPLE 4D D_4 CRITICAL-WINDOW SCAN (N = 128, 256, 648; JACKKNIFE U_4 +/- SE) ---',
  )
  console.log(
    'beta_h   | u_h(648) | |m|(128) | |m|(256) | |m|(648) | U4(128)+/-SE  | U4(256)+/-SE  | U4(648)+/-SE  | Nm2(128/256/648)     | (1-u5)_D4(648)',
  )
  for (let i = 0; i < partA.beta_horiz_grid.length; i += 1) {
    const r128 = partA.d4_128_rows[i]!
    const r256 = partA.d4_256_rows[i]!
    const r648 = partA.d4_648_rows[i]!
    console.log(
      `${fmt(partA.beta_horiz_grid[i]!, 6).padStart(8)} | ${fmt(r648.horizontal_plaquette_u, 4).padStart(8)} | ${fmt(r128.abs_holonomy_m, 4).padStart(8)} | ${fmt(r256.abs_holonomy_m, 4).padStart(8)} | ${fmt(r648.abs_holonomy_m, 4).padStart(8)} | ${fmt(r128.binder_u4, 3).padStart(6)}+/${fmt(r128.binder_u4_se, 3)} | ${fmt(r256.binder_u4, 3).padStart(6)}+/${fmt(r256.binder_u4_se, 3)} | ${fmt(r648.binder_u4, 3).padStart(6)}+/${fmt(r648.binder_u4_se, 3)} | ${fmt(r128.raw_susceptibility_n_m2, 2).padStart(6)}/${fmt(r256.raw_susceptibility_n_m2, 2).padStart(6)}/${fmt(r648.raw_susceptibility_n_m2, 2).padStart(6)} | ${fmt(r648.ir_radial_disorder_1_minus_u5, 5)} +/- ${fmt(r648.ir_radial_disorder_se, 5)}`,
    )
  }

  console.log(
    '\n--- PART A3: MATCHED TRIANGLE-FREE SIMPLE z_h = 24 BIPARTITE CONTROL SCAN (N = 128, 256, 648) ---',
  )
  console.log(
    'beta_h   | u_h(648) | |m|(128) | |m|(256) | |m|(648) | U4(128)+/-SE  | U4(256)+/-SE  | U4(648)+/-SE  | hotCold(D4,648) | hotCold(Rnd,648)',
  )
  for (let i = 0; i < partA.beta_horiz_grid.length; i += 1) {
    const r128 = partA.bipartite_128_rows[i]!
    const r256 = partA.bipartite_256_rows[i]!
    const r648 = partA.bipartite_648_rows[i]!
    const d648 = partA.d4_648_rows[i]!
    console.log(
      `${fmt(partA.beta_horiz_grid[i]!, 6).padStart(8)} | ${fmt(r648.horizontal_plaquette_u, 4).padStart(8)} | ${fmt(r128.abs_holonomy_m, 4).padStart(8)} | ${fmt(r256.abs_holonomy_m, 4).padStart(8)} | ${fmt(r648.abs_holonomy_m, 4).padStart(8)} | ${fmt(r128.binder_u4, 3).padStart(6)}+/${fmt(r128.binder_u4_se, 3)} | ${fmt(r256.binder_u4, 3).padStart(6)}+/${fmt(r256.binder_u4_se, 3)} | ${fmt(r648.binder_u4, 3).padStart(6)}+/${fmt(r648.binder_u4_se, 3)} | ${fmt(d648.hot_vs_cold_abs_m_diff, 4).padStart(15)} | ${fmt(r648.hot_vs_cold_abs_m_diff, 4).padStart(16)}`,
    )
  }

  console.log('Same-topology simple 4D D_4 Binder crossings (0 parallel 2-cycles on ALL volumes):')
  for (const cross of partA.d4_binder_crossings) {
    if (cross.bracket_found && cross.crossing_beta !== null && cross.crossing_se !== null && cross.delta_beta_vs_bp !== null) {
      console.log(
        `  D_4 U4(${cross.pair_label.padEnd(7)}): beta_c = ${fmt(cross.crossing_beta, 5)} +/- ${fmt(cross.crossing_se, 5)} | Delta beta_c vs BP = ${cross.delta_beta_vs_bp >= 0 ? '+' : ''}${fmt(cross.delta_beta_vs_bp, 5)} | gamma/(d*nu) = ${fmt(cross.susceptibility_gamma_over_d_nu ?? 0, 3)} +/- ${fmt(cross.susceptibility_gamma_over_d_nu_se ?? 0, 3)} | flips=${cross.sign_change_count_in_critical_window}`,
      )
    } else {
      console.log(`  D_4 U4(${cross.pair_label.padEnd(7)}): no sign-change crossing inside critical grid`)
    }
  }
  console.log('Matched triangle-free simple z_h=24 bipartite control Binder crossings:')
  for (const cross of partA.bipartite_binder_crossings) {
    if (cross.bracket_found && cross.crossing_beta !== null && cross.crossing_se !== null && cross.delta_beta_vs_bp !== null) {
      console.log(
        `  Rnd U4(${cross.pair_label.padEnd(7)}): beta_c = ${fmt(cross.crossing_beta, 5)} +/- ${fmt(cross.crossing_se, 5)} | Delta beta_c vs BP = ${cross.delta_beta_vs_bp >= 0 ? '+' : ''}${fmt(cross.delta_beta_vs_bp, 5)} | gamma/(d*nu) = ${fmt(cross.susceptibility_gamma_over_d_nu ?? 0, 3)} +/- ${fmt(cross.susceptibility_gamma_over_d_nu_se ?? 0, 3)} | flips=${cross.sign_change_count_in_critical_window}`,
      )
    } else {
      console.log(`  Rnd U4(${cross.pair_label.padEnd(7)}): no sign-change crossing inside critical grid`)
    }
  }
  console.log('Head-to-head D_4 vs matched bipartite crossing shifts (exact z-sigma):')
  for (const cmp of partA.d4_vs_bipartite_comparisons) {
    console.log(
      `  D_4 - Rnd (${cmp.pair_label.padEnd(7)}, sameTorusShape=${String(cmp.same_torus_shape_family).padEnd(5)}): Delta = ${cmp.delta_d4_minus_bipartite >= 0 ? '+' : ''}${fmt(cmp.delta_d4_minus_bipartite, 5)} +/- ${fmt(cmp.combined_se, 5)} (${cmp.z_sigma >= 0 ? '+' : ''}${fmt(cmp.z_sigma, 2)} sigma)`,
    )
  }
  console.log(
    `Part A convergence & controls: max hot-cold near-crit diff = ${fmt(partA.max_hot_vs_cold_near_critical_diff, 4)} | max free-leaf Bessel res = ${fmt(partA.free_leaf_zero_horiz_bessel_residual_max, 5)} | congruent unwarped N=128: gaugeInv=${sci(partA.congruent_unwarped_d4_128_gauge_inv_error, 2)}, u_h=${fmt(partA.congruent_unwarped_d4_128_u_h, 4)}, |m|=${fmt(partA.congruent_unwarped_d4_128_abs_m, 4)}, 1-u_rad(5)=${fmt(partA.congruent_unwarped_d4_128_radial_disorder, 5)} +/- ${fmt(partA.congruent_unwarped_d4_128_radial_disorder_se, 5)}`,
  )

  // -----------------------------------------------------------------------------------------------
  // PART B
  // -----------------------------------------------------------------------------------------------
  console.log(
    '\n--- PART B1: STRICTLY SIMPLE 4D D_4 (N = 128, 256; 0 2-CYCLES) GAUGE INVARIANCE & GRIBOV AUDIT ---',
  )
  for (const a of partB.gauge_invariance_audits) {
    console.log(
      `  ${a.label.padEnd(36)} | N=${a.site_count} | edges=${a.simple_edge_count} | tri=${a.simple_triangle_count} | 2cyc=${a.parallel_two_cycle_count} | actErr=${sci(a.action_error, 2)} | LhErr=${sci(a.link_overlap_error, 2)} | PtriErr=${sci(a.plaquette_error, 2)} | chiErr=${sci(a.chi_gauge_error, 2)} | stagErr=${sci(a.chi_stag_gauge_error, 2)}`,
    )
  }
  console.log(
    `Exact beta_gauge = 0 analytical single-link dual-method check: max |MC - exact| = ${fmt(partB.max_zero_beta_abs_residual, 5)} | max Z = ${fmt(partB.max_zero_beta_z_score, 2)} | max Landau grad (all runs) = ${sci(partB.max_landau_grad_all_runs, 3)} | max SMG hot-cold (L_H=${fmt(partB.max_hot_vs_cold_smg_link_overlap_diff, 4)}, chiRel=${fmt(partB.max_hot_vs_cold_smg_chi_rel_diff, 3)})`,
  )
  for (const orb of partB.gribov_orbit_audits) {
    console.log(
      `  Gribov (${orb.orbit_copies} copies) ${orb.label.padEnd(32)} | b_g=${fmt(orb.beta_gauge, 1)} | maxGrad=${sci(orb.max_landau_grad, 3)} | maxSw=${String(orb.max_landau_sweeps).padStart(3)} | spread(chi_L)=${sci(orb.chi_landau_orbit_spread, 2)} | spread(stag_L)=${sci(orb.chi_stag_landau_orbit_spread, 2)} | strictDiff=${sci(orb.strict_gauge_inv_diff, 2)}`,
    )
  }

  console.log(
    '\n--- PART B2: SIMPLE-4D-D_4 DYNAMICAL SU(2)_L-GAUGED Spin(7) SMG FSS (N = 128 -> 256) ---',
  )
  console.log(
    'Regime                         | b_g | P_tri(256) | L_H(256) | chi_g(128->256)  | stag_g(128->256) | chi_L(128->256)+/-SE256 | a_L   | stag_L(128->256)+/-SE256 | a_sL  | hcLH(256) | Verdict',
  )
  for (const row of partB.fss_rows) {
    console.log(
      `${row.regime_label.padEnd(30)} | ${row.beta_gauge_label.padStart(3)} | ${fmt(row.volume_256.mean_plaquette, 4).padStart(10)} | ${fmt(row.volume_256.link_higgs_overlap, 4).padStart(8)} | ${fmt(row.volume_128.chi_gauge, 2).padStart(6)} -> ${fmt(row.volume_256.chi_gauge, 2).padStart(6)} | ${fmt(row.volume_128.chi_stag_gauge, 2).padStart(6)} -> ${fmt(row.volume_256.chi_stag_gauge, 2).padStart(6)} | ${fmt(row.volume_128.chi_landau, 2).padStart(6)}->${fmt(row.volume_256.chi_landau, 2).padStart(6)}+/${fmt(row.volume_256.chi_landau_se, 2).padStart(5)} | ${fmt(row.alpha_chi_landau_128_to_256, 2).padStart(5)} | ${fmt(row.volume_128.chi_stag_landau, 2).padStart(6)}->${fmt(row.volume_256.chi_stag_landau, 2).padStart(6)}+/${fmt(row.volume_256.chi_stag_landau_se, 2).padStart(5)} | ${fmt(row.alpha_chi_stag_landau_128_to_256, 2).padStart(5)} | ${fmt(row.volume_256.hot_vs_cold_link_overlap_diff, 4).padStart(9)} | ${row.verdict}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // PART C
  // -----------------------------------------------------------------------------------------------
  const ds = partC.doubler_spectrum
  console.log(
    '\n--- PART C1: PART C TORUS TOPOLOGY AUDIT, WILSON DOUBLER SPECTRUM & GW IDENTITIES ---',
  )
  for (const t of partC.topology_audits) {
    console.log(
      `  ${t.lattice_label.padEnd(45)} | N=${String(t.site_count).padStart(2)} | dirs=${String(t.dirs_per_site).padStart(2)} | dNbr=${String(t.distinct_neighbors_per_site).padStart(2)} | 2cyc=${String(t.parallel_two_cycle_count).padStart(3)} | selfLoops=${String(t.self_loop_count).padStart(2)} | selfLoopFree=${String(t.is_self_loop_free).padEnd(5)} | 2cycFree=${t.is_two_cycle_free}`,
    )
  }
  console.log(
    `Overlap m_0 = ${fmt(partC.overlap_mass_m0, 2)}, r_W = ${fmt(partC.wilson_r, 2)} | D_4 W(0)=${fmt(ds.d4_w_zero, 2)}, min doubler W=${fmt(ds.d4_w_min_doubler, 2)}, max BZ W=${fmt(ds.d4_w_max_bz, 4)} (cond ratio ${fmt(ds.d4_condition_ratio_at_m0_1, 3)}) vs Z^4 W in [${fmt(ds.z4_w_zero, 2)}, ${fmt(ds.z4_w_max_bz, 2)}] (cond ratio ${fmt(ds.z4_condition_ratio_at_m0_1, 3)}) => ${fmt(ds.d4_vs_z4_bandwidth_compression_factor, 2)}x bandwidth compression`,
  )
  const id = partC.native_d4_identity_audit_n16
  console.log(
    `${id.lattice_label} (${id.singlet_dim}x${id.singlet_dim} / ${id.doublet_dim}x${id.doublet_dim}): GW=${sci(id.gw_identity_frob_error, 2)} | gh5^2=${sci(id.gamma_hat_5_sq_frob_error, 2)} | chiral=${sci(id.modified_chiral_sym_frob_error, 2)} | V_ortho=${sci(id.v_frame_orthonormality_error, 2)} | V0=(${sci(id.v0_orthonormality_error, 2)},${sci(id.v0_projector_error, 2)},${sci(id.v0_kramers_error, 2)})`,
  )
  console.log(
    `Dual LU vs QR det=(${sci(id.lu_vs_qr_log_det_error, 2)}, ${sci(id.lu_vs_qr_phase_error, 2)}) | ccOdd=${sci(id.charge_conjugation_odd_error, 2)} | SU(2) Y=0 Kramers(${id.su2_doublet_y0_kramers_accepted}/4) max|sin|=${sci(id.su2_doublet_y0_kramers_max_sin_arg, 2)} | Luscher cocycle=(mod ${sci(id.luscher_modulus_gauge_inv_error, 2)}, phase ${sci(id.luscher_cocycle_phase_error, 2)})`,
  )

  const sm = partC.native_d4_smooth_anomaly_audit_n32
  console.log(
    '\n--- PART C2: NATIVE 4D D_4 [4,4,2,2] (N = 32, 128x128, ZERO SELF-LOOPS) SMALL-AMPLITUDE (|theta|<=g_1) ANOMALY SCALING ---',
  )
  console.log(
    `Lattice: ${sm.lattice_label} | GW(free) = ${sci(sm.free_gw_err, 2)} | GW(g1=0.08, 6Y=6) = ${sci(sm.interacting_g08_gw_err, 2)} | VecLike RMS max = ${sci(sm.vector_like_rms_max, 2)}`,
  )
  console.log(
    `Small-amp g_1 = 0.03 -> 0.08 RMS: SM16 ${sci(sm.smooth_g03_sm16_rms, 2)} -> ${sci(sm.smooth_g08_sm16_rms, 2)} (exp ${fmt(sm.sm16_scaling_exponent, 2)}) | CubicAnom ${sci(sm.smooth_g03_cubic_anom_rms, 2)} -> ${sci(sm.smooth_g08_cubic_anom_rms, 2)} (exp ${fmt(sm.cubic_anom_scaling_exponent, 2)}) | Lin+CubAnom ${sci(sm.smooth_g03_linear_anom_rms, 2)} -> ${sci(sm.smooth_g08_linear_anom_rms, 2)} (exp ${fmt(sm.linear_anom_scaling_exponent, 2)})`,
  )
  console.log(
    `Curved U -> U^g gauge variation (6-cfg RMS, s = 0.03 -> 0.08): SM16 ${sci(sm.curved_gauge_var_g03_sm16, 2)} (exp ${fmt(sm.curved_gauge_var_sm16_exponent, 2)}) | CubicAnom ${sci(sm.curved_gauge_var_g03_cubic_anom, 2)} (exp ${fmt(sm.curved_gauge_var_cubic_anom_exponent, 2)}) | Lin+CubAnom ${sci(sm.curved_gauge_var_g03_linear_anom, 2)} (exp ${fmt(sm.curved_gauge_var_linear_anom_exponent, 2)})`,
  )

  console.log(
    '\n--- PART C3: HEAD-TO-HEAD ROUGH-HAAR U(1)_Y PHASE DISPERSION (NATIVE 4D D_4 VS MATCHED-VOLUME 4D Z^4) ---',
  )
  console.log(
    'Vol | Dim | Mode              | D4 acc/rej | D4 min|HW| | D4 <cos> | D4 RMS+/-SE     | Z4 acc/rej | Z4 min|HW| | Z4 <cos> | Z4 RMS+/-SE     | D4/Z4 +/- SE  | VecLike(D4,Z4)',
  )
  for (const row of partC.rough_haar_head_to_head) {
    console.log(
      `${String(row.volume_n).padStart(3)} | ${String(row.singlet_dim).padStart(3)} | ${row.ensemble_mode.padEnd(17)} | ${String(row.d4_accepted).padStart(2)}/${String(row.d4_rejected).padStart(2)}      | ${fmt(row.d4_min_abs_hw, 4).padStart(10)} | ${fmt(row.d4_sm16_mean_cos, 4).padStart(8)} | ${fmt(row.d4_sm16_rms_phase, 4).padStart(6)}+/${fmt(row.d4_sm16_rms_phase_se, 4).padStart(6)} | ${String(row.z4_accepted).padStart(2)}/${String(row.z4_rejected).padStart(2)}      | ${fmt(row.z4_min_abs_hw, 4).padStart(10)} | ${fmt(row.z4_sm16_mean_cos, 4).padStart(8)} | ${fmt(row.z4_sm16_rms_phase, 4).padStart(6)}+/${fmt(row.z4_sm16_rms_phase_se, 4).padStart(6)} | ${fmt(row.rms_ratio_d4_over_z4, 2).padStart(5)}+/${fmt(row.rms_ratio_d4_over_z4_se, 2).padStart(4)} | (${sci(row.d4_vector_like_rms, 1)}, ${sci(row.z4_vector_like_rms, 1)})`,
    )
  }

  console.log('\n--- INDEPENDENT PURE-TYPESCRIPT <-> RUST DUAL-METHOD CROSS-PARITY ---')
  console.log(
    `Simple D_4 topology matches (N=128,256,648) = ${tsCrossCheck.topologyExactMatchCount}/3 | Bessel beta_BP diff = ${sci(tsCrossCheck.besselBetaBpDiff, 2)} | free-leaf IR5 diff = ${sci(tsCrossCheck.freeLeafRadialDisorderDiff, 2)} | TS D_4 doubler [min,max] = [${fmt(tsCrossCheck.d4MinDoublerW, 4)}, ${fmt(tsCrossCheck.d4MaxBzW, 4)}]`,
  )
  console.log(
    `Independent TS N=8 [2,2,2,2] (32x32) native D_4 overlap parity: free min|HW| diff = ${sci(tsCrossCheck.tsN8FreeMinAbsHwDiff, 2)} | TS GW err = ${sci(tsCrossCheck.tsN8OverlapGwError, 2)} | logDet diff = ${sci(tsCrossCheck.tsN8LogDetParityError, 2)} | phase diff = ${sci(tsCrossCheck.tsN8PhaseParityError, 2)}`,
  )

  // -----------------------------------------------------------------------------------------------
  // SUBSTANTIVE FAIL-CLOSED ASSERTIONS
  // -----------------------------------------------------------------------------------------------
  const nonFinitePaths: string[] = []
  collectNonFinitePaths({ rust, tsCrossCheck }, 'result', nonFinitePaths)
  assertCondition(
    nonFinitePaths.length === 0,
    `All reported outputs finite (found ${nonFinitePaths.length}: ${nonFinitePaths.slice(0, 5).join(', ')})`,
  )
  assertCondition(
    disclosure.k_continuous === 0 && disclosure.k_discrete === 0,
    'Zero empirically fitted parameters disclosed (k_continuous = 0, k_discrete = 0)',
  )

  // TS <-> Rust dual-method parity assertions
  assertCondition(
    tsCrossCheck.topologyExactMatchCount === 3 &&
      tsCrossCheck.besselBetaBpDiff < 1e-10 &&
      tsCrossCheck.freeLeafRadialDisorderDiff < 1e-10 &&
      Math.abs(tsCrossCheck.d4MinDoublerW - 2.0) < 1e-12 &&
      Math.abs(tsCrossCheck.d4MaxBzW - 8 / 3) < 1e-12 &&
      tsCrossCheck.tsN8FreeMinAbsHwDiff < 1e-12 &&
      tsCrossCheck.tsN8OverlapGwError < 1e-13 &&
      tsCrossCheck.tsN8LogDetParityError < 1e-11 &&
      tsCrossCheck.tsN8PhaseParityError < 1e-11,
    'Independent pure-TypeScript <-> Rust dual-method cross-parity verified across topology, Bessel thresholds, doubler spectrum, and N=8 native D_4 overlap',
  )

  // Part A assertions
  const d4Topos = partA.topology_audits.filter((t) => t.kind === 'LOOPY_D4_SIMPLE')
  const rndTopos = partA.topology_audits.filter((t) => t.kind === 'RANDOM_REGULAR_BIPARTITE_CONTROL')
  assertCondition(
    d4Topos.length === 3 &&
      rndTopos.length === 3 &&
      partA.topology_audits.every(
        (t) =>
          t.coordination === 24 &&
          t.distinct_neighbors_per_site === 24 &&
          t.parallel_two_cycle_count === 0 &&
          t.simple_edge_count === 12 * t.site_count &&
          t.local_gauge_invariance_error < 1e-13,
      ) &&
      d4Topos.every((t) => t.simple_triangle_count === 32 * t.site_count) &&
      rndTopos.every((t) => t.simple_triangle_count === 0) &&
      partA.overrelaxation_action_conservation_error < 1e-13,
    'Part A all 6 complexes (D_4 & bipartite N=128, 256, 648) are strictly simple (0 parallel 2-cycles, 24 distinct neighbors), D_4 has exact 32 N simple triangles, bipartite has 0, gauge inv & overrelaxation < 1e-13',
  )
  assertCondition(
    partA.free_leaf_zero_horiz_bessel_residual_max < 0.02 &&
      partA.max_hot_vs_cold_near_critical_diff < 0.045,
    `Part A free-leaf Bessel control (< 0.02, actual ${fmt(partA.free_leaf_zero_horiz_bessel_residual_max, 5)}) and near-critical hot-vs-cold convergence (< 0.045, actual ${fmt(partA.max_hot_vs_cold_near_critical_diff, 4)}) verified`,
  )
  const d4Cross128v256 = partA.d4_binder_crossings.find((c) => c.pair_label === '128v256')!
  const d4Cross256v648 = partA.d4_binder_crossings.find((c) => c.pair_label === '256v648')!
  const d4Cross128v648 = partA.d4_binder_crossings.find((c) => c.pair_label === '128v648')!
  const rndCross256v648 = partA.bipartite_binder_crossings.find((c) => c.pair_label === '256v648')!
  assertCondition(
    d4Cross128v256.bracket_found &&
      d4Cross256v648.bracket_found &&
      d4Cross128v648.bracket_found &&
      rndCross256v648.bracket_found &&
      d4Cross256v648.crossing_beta !== null &&
      d4Cross256v648.crossing_beta > 0.84 &&
      d4Cross256v648.crossing_beta < 0.905 &&
      rndCross256v648.crossing_beta !== null &&
      rndCross256v648.crossing_beta > 0.835 &&
      rndCross256v648.crossing_beta < 0.895,
    'Part A extracts clean same-topology simple-quotient Binder crossings U_4(128v256), U_4(256v648), U_4(128v648) on D_4 and matched simple bipartite controls',
  )
  assertCondition(
    partA.d4_648_rows[partA.d4_648_rows.length - 1]!.ir_radial_disorder_1_minus_u5 > 0.94 &&
      partA.congruent_unwarped_d4_128_radial_disorder < 0.2 &&
      partA.congruent_unwarped_d4_128_gauge_inv_error < 1e-13,
    'Part A warped radial plaquettes remain > 0.94 disordered at N=648 while congruent unwarped N=128 control achieves < 0.20 disorder',
  )

  // Part B assertions
  assertCondition(
    partB.gauge_invariance_audits.length === 2 &&
      partB.gauge_invariance_audits.every(
        (a) =>
          a.parallel_two_cycle_count === 0 &&
          a.simple_triangle_count === 32 * a.site_count &&
          a.action_error < 1e-13 &&
          a.link_overlap_error < 1e-13 &&
          a.plaquette_error < 1e-13 &&
          a.chi_gauge_error < 1e-13 &&
          a.chi_stag_gauge_error < 1e-13,
      ),
    'Part B strictly simple N=128 and N=256 D_4 lattices (0 2-cycles, 4096 & 8192 simple triangles) satisfy local SU(2)_L gauge invariance < 1e-13',
  )
  assertCondition(
    partB.max_landau_grad_all_runs < 5e-8 &&
      partB.gribov_orbit_audits.length === 6 &&
      partB.gribov_orbit_audits.every(
        (o) => o.max_landau_grad < 5e-8 && o.strict_gauge_inv_diff < 1e-13,
      ) &&
      partB.max_zero_beta_abs_residual < 0.015 &&
      partB.max_zero_beta_z_score < 4.5 &&
      partB.max_hot_vs_cold_smg_link_overlap_diff < 0.015 &&
      partB.max_hot_vs_cold_smg_chi_rel_diff < 0.25,
    'Part B converged Landau gauge fixing (< 5e-8), 6 five-copy Gribov audits (beta_g = 1, 2, 4), SMG hot-vs-cold thermalization convergence, and exact beta_gauge=0 analytical single-link dual-method cross-check passed',
  )
  const smgRows = partB.fss_rows.filter(
    (r) => r.four_fermion_g >= 1.0 && r.beta_rotor >= -1.0,
  )
  const higgsWeak = partB.fss_rows.find(
    (r) => r.beta_rotor === 0.8 && r.four_fermion_g === 0.0 && r.beta_gauge_label === '4.0',
  )!
  const higgsQuenched = partB.fss_rows.find(
    (r) => r.beta_rotor === 0.8 && r.four_fermion_g === 0.0 && r.beta_gauge_label === 'Inf',
  )!
  const afWeak = partB.fss_rows.find(
    (r) => r.beta_rotor === -4.0 && r.four_fermion_g === 2.0 && r.beta_gauge_label === '4.0',
  )!
  const afQuenched = partB.fss_rows.find(
    (r) => r.beta_rotor === -4.0 && r.four_fermion_g === 2.0 && r.beta_gauge_label === 'Inf',
  )!
  assertCondition(
    smgRows.length === 15 &&
      smgRows.every(
        (r) =>
          r.verdict === 'GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED' &&
          r.volume_256.chi_stag_gauge < 2.0,
      ),
    'Part B all 15/15 simple-D_4 (N=128 -> 256, 0 2-cycles) dynamical SU(2)_L-gauged Spin(7) SMG rows stay O(1) paramagnetic bounded in both Landau and gauge-invariant staggered susceptibilities',
  )
  assertCondition(
    higgsWeak.verdict === 'GAUGED_ORDERED_HIGGS_GROWING' &&
      higgsQuenched.verdict === 'GAUGED_ORDERED_HIGGS_GROWING' &&
      higgsWeak.alpha_chi_landau_128_to_256 > 0.4 &&
      afWeak.verdict === 'GAUGED_AF_NEEL_GROWING' &&
      afQuenched.verdict === 'GAUGED_AF_NEEL_GROWING' &&
      afWeak.alpha_chi_stag_landau_128_to_256 > 0.4 &&
      afWeak.volume_256.chi_stag_gauge > 4.0 &&
      afWeak.volume_256.chi_stag_gauge > 1.3 * afWeak.volume_128.chi_stag_gauge &&
      afQuenched.volume_256.chi_stag_gauge > 25.0,
    'Part B weak-coupling & quenched Higgs FM (alpha_L > 0.4) and AF Neel (alpha_sL > 0.4 and growing gauge-invariant chi_stag_gauge) ordered controls grow cleanly on simple N=128 -> 256 D_4',
  )

  // Part C assertions
  const cD4Topos = partC.topology_audits.filter((t) => t.family === 'D4')
  const cZ4Topos = partC.topology_audits.filter((t) => t.family === 'Z4')
  assertCondition(
    partC.topology_audits.length === 6 &&
      cD4Topos.length === 3 &&
      cZ4Topos.length === 3 &&
      cD4Topos.every((t) => t.is_self_loop_free && t.self_loop_count === 0 && !t.is_two_cycle_free) &&
      cZ4Topos[0]!.self_loop_count === 8 &&
      cZ4Topos[1]!.self_loop_count === 0 &&
      cZ4Topos[2]!.self_loop_count === 0,
    'Part C surfaces exact topology audits for all 6 tori (all 3 D_4 tori self-loop-free with period-2 2-cycles disclosed; Z^4 [2,2,2,1] L_3=1 self-loop axis explicitly flagged)',
  )
  assertCondition(
    id.gw_identity_frob_error < 1e-13 &&
      id.gamma_hat_5_sq_frob_error < 1e-13 &&
      id.modified_chiral_sym_frob_error < 1e-13 &&
      id.v_frame_orthonormality_error < 1e-13 &&
      id.v0_orthonormality_error < 1e-13 &&
      id.v0_projector_error < 1e-13 &&
      id.v0_kramers_error < 1e-13 &&
      id.lu_vs_qr_log_det_error < 1e-12 &&
      id.lu_vs_qr_phase_error < 1e-12 &&
      id.charge_conjugation_odd_error < 1e-13 &&
      id.su2_doublet_y0_kramers_accepted === 4 &&
      id.su2_doublet_y0_kramers_max_sin_arg < 1e-13 &&
      id.luscher_modulus_gauge_inv_error < 1e-13 &&
      id.luscher_cocycle_phase_error < 1e-13,
    'Part C native 4D D_4 / 2 D_4 (64x64 / 128x128) exact GW, gamma_hat_5^2, chiral symmetry, Kramers frame, LU vs QR, charge-conjugation oddness, 4/4 Y=0 SU(2) Kramers reality, and Luscher cocycle all verified to < 1e-12',
  )
  assertCondition(
    sm.free_gw_err < 1e-13 &&
      sm.interacting_g08_gw_err < 1e-13 &&
      sm.vector_like_rms_max < 1e-12 &&
      sm.sm16_scaling_exponent > 4.2 &&
      sm.cubic_anom_scaling_exponent < 3.6 &&
      sm.linear_anom_scaling_exponent < 3.6 &&
      sm.curved_gauge_var_sm16_exponent > 4.2 &&
      sm.curved_gauge_var_cubic_anom_exponent < 3.6 &&
      sm.curved_gauge_var_linear_anom_exponent < 3.6,
    'Part C native 4D D_4 [4,4,2,2] (N=32, 128x128, zero self-loops) passes free & interacting g_1=0.08 GW (< 1e-13) and separates anomaly-free SM 16_L (O(g_1^5)) from anomalous controls (O(g_1^3)) in both phase RMS and 6-config curved gauge variation',
  )
  const haarInd8 = partC.rough_haar_head_to_head.find(
    (r) => r.volume_n === 8 && r.ensemble_mode === 'INDEPENDENT_LINKS',
  )!
  const haarInd32 = partC.rough_haar_head_to_head.find(
    (r) => r.volume_n === 32 && r.ensemble_mode === 'INDEPENDENT_LINKS',
  )!
  const haarFld8 = partC.rough_haar_head_to_head.find(
    (r) => r.volume_n === 8 && r.ensemble_mode === 'MATCHED_4V_FIELD',
  )!
  const haarFld32 = partC.rough_haar_head_to_head.find(
    (r) => r.volume_n === 32 && r.ensemble_mode === 'MATCHED_4V_FIELD',
  )!
  assertCondition(
    partC.rough_haar_head_to_head.length === 6 &&
      partC.rough_haar_head_to_head.every(
        (r) =>
          r.d4_vector_like_rms < 1e-12 &&
          r.z4_vector_like_rms < 1e-12 &&
          r.d4_sm16_rms_phase > 0.04 &&
          r.d4_sm16_rms_phase_se > 0 &&
          r.z4_sm16_rms_phase > 0.005 &&
          r.z4_sm16_rms_phase_se > 0 &&
          r.rms_ratio_d4_over_z4 > 1.5 &&
          r.rms_ratio_d4_over_z4_se > 0,
      ) &&
      haarInd32.d4_sm16_rms_phase > haarInd8.d4_sm16_rms_phase &&
      haarFld32.d4_sm16_rms_phase > haarFld8.d4_sm16_rms_phase,
    'Part C head-to-head rough-Haar U(1)_Y comparison (native 4D D_4 vs matched-volume 4D Z^4 across N=8, 16, 32 under both independent-link and matched-4V-field ensembles) keeps vector-like controls identically real (< 1e-12) with positive jackknife SEs while proving D_4 rough-Haar SM 16_L phase dispersion grows with volume and exceeds matched Z^4',
  )

  console.log(
    '\n============================================================================================================',
  )
  console.log(
    `VERIFICATION SUMMARY: ${passedAssertions} PASSED, ${failedAssertions} FAILED`,
  )
  console.log(
    '============================================================================================================',
  )

  if (failedAssertions > 0) {
    process.exitCode = 1
  }
}

main()
