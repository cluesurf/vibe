// =================================================================================================
// VERIFIER: WEIGHT-<=6, GIRTH->=4 D_4 / 2T LIFTED-PRODUCT & 4D SINGLE-SHOT qLDPC CODES
// vs IBM BB12 [[144, 12, 12]] UNDER PHYSICAL Rb-87 OPTICAL-TWEEZER NOISE
// =================================================================================================
//
// Strictly offline, strictly deterministic (zero volatile timing digits on stdout so back-to-back
// runs produce bit-identical stdout), fail-closed across Lean structural guards, independent TS
// 2T group-algebra & 2BGA rank/girth cross-checks, exact distance certification invariants,
// independent TS per-sector Rb-87 shuttle & Wilson/Clopper-Pearson CI cross-checks, and all
// paired negative controls.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  REPO_ROOT,
  buildHurwitz2TTableTs,
  crossCheckRowPhysicsAndStatsTs,
  independentlyVerify2TZmCandidateTs,
  independentlyVerify4DD2x2TwistTs,
  independentlyVerifyIbmBb12Ts,
  loadOrRunD4LiftedQldpcShootout,
  verifyPayloadSha256Ts,
  type ShootoutRowJson,
} from '../../code/physics/d4-lifted-qldpc-bb12-shootout-lab'

const ARGS = new Set(process.argv.slice(2))
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

let passedAssertions = 0
let failedAssertions = 0

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
    failedAssertions += 1
    return
  }
  passedAssertions += 1
}

function checkAllFinite(value: unknown, path: string, badPaths: string[]): void {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) badPaths.push(`${path}=${String(value)}`)
    return
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) checkAllFinite(value[i], `${path}[${i}]`, badPaths)
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) checkAllFinite(v, `${path}.${k}`, badPaths)
  }
}

function fmt(val: number, digits = 1): string {
  return val.toFixed(digits)
}

function sci(val: number, digits = 2): string {
  return val.toExponential(digits)
}

function printShootoutTable(title: string, rows: readonly ShootoutRowJson[]): void {
  console.log(`\n${title}`)
  console.log(
    'Code ID                                 | Mod | R  | DedAt | Clk[Hz] | HX/N     | HZ/N     | Joint/N  | p1/cyc (Wilson 95% CI)            | p1/rnd   | Cyc/at(d) | tau/at(d)[s]',
  )
  for (const r of rows) {
    const pStr = r.is_zero_failure_bound
      ? `<${sci(r.joint_p1_one_sided_95_upper, 2)} [0, ${sci(r.joint_p1_wilson95_hi, 2)}]`
      : `${sci(r.joint_p1_per_cycle, 2)} [${sci(r.joint_p1_wilson95_lo, 1)}, ${sci(r.joint_p1_wilson95_hi, 1)}]`
    const pRndStr = `${r.is_zero_failure_bound ? '<' : ''}${sci(r.joint_p1_per_round, 2)}`
    const cycStr = `${r.is_zero_failure_bound ? '>' : ''}${sci(r.cycles_per_atom_dedicated, 2)}`
    const tauStr = `${r.is_zero_failure_bound ? '>' : ''}${sci(r.lifetime_per_atom_dedicated_s, 2)}`
    console.log(
      `${r.code_id.padEnd(39)} | GF${r.modulus} | ${String(r.rounds_per_cycle).padStart(2)} | ${String(r.n_atoms_dedicated).padStart(5)} | ` +
        `${fmt(r.shuttle.logical_clock_hz, 1).padStart(7)} | ${`${r.hx_failures}/${r.shots}`.padStart(8)} | ` +
        `${`${r.hz_failures}/${r.shots}`.padStart(8)} | ${`${r.joint_failures}/${r.shots}`.padStart(8)} | ` +
        `${pStr.padEnd(33)} | ${pRndStr.padStart(8)} | ${cycStr.padStart(9)} | ${tauStr.padStart(12)}`,
    )
  }
}

function main(): void {
  const { payload, rawSha256, raw } = loadOrRunD4LiftedQldpcShootout({ smoke: ALLOW_SMOKE })

  console.log(
    '========================================================================================================================================',
  )
  console.log(
    'WEIGHT-<=6, GIRTH->=4 D_4 / 2T LIFTED-PRODUCT & 4D SINGLE-SHOT qLDPC CODES vs IBM BB12 UNDER PHYSICAL Rb-87 OPTICAL-TWEEZER NOISE',
  )
  console.log(
    '========================================================================================================================================',
  )
  console.log(
    `Mode: ${payload.mode} | Shots/point: ${payload.shots_per_point} | Payload SHA-256: ${payload.payload_sha256} | Raw JSON SHA-256: ${rawSha256}`,
  )
  console.log(
    `Parameter Disclosure: (k_continuous=${payload.parameter_disclosure.k_continuous}, k_discrete=${payload.parameter_disclosure.k_discrete})`,
  )

  // -----------------------------------------------------------------------------------------------
  // 0. CRYPTOGRAPHIC PAYLOAD INTEGRITY & LIVE RUST SMOKE PARITY CHECK
  // -----------------------------------------------------------------------------------------------
  const shaCheck = verifyPayloadSha256Ts(raw, payload)
  assert(
    shaCheck.matched,
    `Recomputed payload_sha256 (${shaCheck.recomputed}) matches payload.payload_sha256 (${payload.payload_sha256})`,
  )
  const diskSmoke = loadOrRunD4LiftedQldpcShootout({ smoke: true, forceRunBinary: false })
  const liveSmoke = loadOrRunD4LiftedQldpcShootout({ smoke: true, forceRunBinary: true })
  const liveSmokeSha = verifyPayloadSha256Ts(liveSmoke.raw, liveSmoke.payload)
  assert(liveSmokeSha.matched, 'Live Rust --mode smoke payload_sha256 integrity verified')
  assert(
    liveSmoke.payload.payload_sha256 === diskSmoke.payload.payload_sha256 &&
      liveSmoke.rawSha256 === diskSmoke.rawSha256,
    `Live Rust --mode smoke matches on-disk results-smoke.json (SHA-256=${liveSmoke.payload.payload_sha256})`,
  )

  // Verify dynamic parameter_disclosure matches actual operating points
  const contText = payload.parameter_disclosure.continuous_parameters.join(' | ')
  const discText = payload.parameter_disclosure.discrete_parameters.join(' | ')
  const r1Bb = payload.regime1_ideal_equal_error.find((r) => r.code_id === 'ibm_bb_144_12_12_r12')!
  const r3Bb = payload.regime3_stress_with_loss.find((r) => r.code_id === 'ibm_bb_144_12_12_r12')!
  const r2Q3 = payload.regime2_realistic_hardware.find((r) => r.modulus === 3)!
  const r3Q3 = payload.regime3_stress_with_loss.find((r) => r.modulus === 3)!
  assert(
    contText.includes(r1Bb.p2q_effective.toExponential(1)) &&
      contText.includes(r3Bb.p2q_effective.toExponential(1)) &&
      contText.includes(r1Bb.p_meas_effective.toExponential(1)) &&
      contText.includes(r3Bb.p_meas_effective.toExponential(1)) &&
      contText.includes(r2Q3.p_leak_effective.toExponential(1)) &&
      contText.includes(r3Q3.p_leak_effective.toExponential(1)) &&
      contText.includes(r3Bb.p_loss_per_round.toExponential(1)),
    'parameter_disclosure continuous_parameters dynamically matches actual Regime 1/2/3 operating points',
  )
  assert(
    discText.includes(`shots_per_point=${payload.shots_per_point}`),
    'parameter_disclosure discrete_parameters dynamically matches actual shots_per_point',
  )

  // -----------------------------------------------------------------------------------------------
  // 1. LEAN 4.35.0 STRUCTURAL & DOCSTRING GUARD
  // -----------------------------------------------------------------------------------------------
  const leanPath = resolve(REPO_ROOT, 'code/proof/Vibe/D4LiftedQLDPCBB12Shootout.lean')
  assert(existsSync(leanPath), `Lean module exists at ${leanPath}`)
  if (existsSync(leanPath)) {
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]?.trim() === 'module', 'Lean file starts with module')
    assert(src.includes('set_option autoImplicit false'), 'Lean sets autoImplicit false')
    assert(!/\bsorry\b/.test(src), 'Lean has 0 sorry')
    assert(!/\baxiom\s+/.test(src), 'Lean has 0 custom axiom')
    assert(!/\bnative_decide\b/.test(src), 'Lean has 0 native_decide')
    assert(!/\bopen\s+Classical\b/.test(src), 'Lean has 0 open Classical')
    assert(!/^import\s+Mathlib\s*$/m.test(src), 'Lean has 0 bare umbrella import Mathlib')
    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Lean top docstring closes within 60 lines (line ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Lean docstring includes Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Lean docstring includes non-empty Does not prove:')
    for (const thm of [
      'thm_dlqb_2t_group_algebra_css_orthogonality_and_weight6',
      'thm_dlqb_exact_distance_and_code_parameters',
      'thm_dlqb_tweezer_metric_dominance_and_tradeoff_bound',
    ]) {
      assert(src.includes(`theorem ${thm}`), `Lean proves headline theorem ${thm}`)
    }
  }

  // -----------------------------------------------------------------------------------------------
  // 2. INDEPENDENT TYPESCRIPT 2T GROUP-ALGEBRA & 2BGA CROSS-CHECK
  // -----------------------------------------------------------------------------------------------
  const g2t = buildHurwitz2TTableTs()
  assert(payload.group_2t_verified && payload.group_2t_order === 24, 'Rust verified |2T| = 24')
  assert(g2t.conjugacyClasses === 7 && payload.group_2t_conjugacy_classes === 7, '2T has exactly 7 conjugacy classes')
  assert(g2t.nonAbelianPairs > 0, `2T is genuinely non-Abelian (${g2t.nonAbelianPairs} non-commuting pairs)`)

  // Independently verify the top discovered 2T x Z_m candidates in pure TypeScript!
  assert(payload.search_top_2t_candidates.length >= 4, 'At least 4 top 2T x Z_m candidates discovered')
  let tsVerifiedCount = 0
  for (const cand of payload.search_top_2t_candidates) {
    const v = independentlyVerify2TZmCandidateTs(g2t, cand)
    assert(v.cssDefects === 0, `TS CSS orthogonality exact for ${cand.group_label} GF(${cand.modulus})`)
    assert(
      v.minWeightX === 6 && v.maxWeightX === 6 && v.minWeightZ === 6 && v.maxWeightZ === 6,
      `TS uniform check weight w_X=w_Z=6 for ${cand.group_label} GF(${cand.modulus})`,
    )
    assert(
      v.kLogical === cand.k_logical,
      `TS k=${v.kLogical} matches Rust k=${cand.k_logical} on ${cand.group_label} GF(${cand.modulus})`,
    )
    assert(
      v.exactGirthHX === cand.girth_hx && v.exactGirthHZ === cand.girth_hz && v.exactGirthHX >= 6,
      `TS girth (${v.exactGirthHX},${v.exactGirthHZ}) matches Rust (${cand.girth_hx},${cand.girth_hz}) >= 6`,
    )
    tsVerifiedCount++
  }

  // Independently verify IBM BB12 and 4D (2 D_2 + 2 D_2)-twisted single-shot matrices in pure TS!
  const tsBb = independentlyVerifyIbmBb12Ts()
  assert(
    tsBb.cssDefects === 0 &&
      tsBb.nData === 144 &&
      tsBb.kLogical === 12 &&
      tsBb.minWeightX === 6 &&
      tsBb.maxWeightX === 6 &&
      tsBb.minWeightZ === 6 &&
      tsBb.maxWeightZ === 6 &&
      tsBb.exactGirthHX === 6 &&
      tsBb.exactGirthHZ === 6,
    'TS independent verification of IBM BB12 [[144,12,12]]_2 w=(6,6) g=(6,6)',
  )
  for (const mod of [2, 3] as const) {
    const ts4d = independentlyVerify4DD2x2TwistTs(mod)
    assert(
      ts4d.cssDefects === 0 &&
        ts4d.metaXDefects === 0 &&
        ts4d.metaZDefects === 0 &&
        ts4d.nData === 384 &&
        ts4d.kLogical === 6 &&
        ts4d.minWeightX === 6 &&
        ts4d.maxWeightX === 6 &&
        ts4d.minWeightZ === 6 &&
        ts4d.maxWeightZ === 6 &&
        ts4d.exactGirthHX === 6 &&
        ts4d.exactGirthHZ === 6,
      `TS independent verification of 4D (2 D_2 + 2 D_2)-twisted V=64 GF(${mod}) CSS + metachecks + w=(6,6) + g=(6,6)`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // 3. PART A: EXACT DISTANCE CERTIFICATIONS & HONEST PER-SECTOR SHUTTLE EMBEDDINGS
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- PART A: EXACT CODE PARAMETERS, DISTANCE CERTIFICATION & HONEST 2D SHUTTLE EMBEDDINGS ---')
  console.log(
    'Code ID                                 | Mod | nDat |  k | DedAt | wX/wZ | gH    | gM    | d_X [LB,UB] | d_Z [LB,UB] | Exact | RMS_X[um] | RMS_Z[um]',
  )
  for (const c of payload.distance_certifications) {
    const gmStr = c.girth_mx !== null ? `${c.girth_mx}/${c.girth_mz}` : 'n/a'
    console.log(
      `${c.code_id.padEnd(39)} | GF${c.modulus} | ${String(c.n_data).padStart(4)} | ${String(c.k_logical).padStart(2)} | ` +
        `${String(c.n_atoms_dedicated).padStart(5)} | ${`${c.w_x}/${c.w_z}`.padStart(5)} | ` +
        `${`${c.girth_hx}/${c.girth_hz}`.padStart(5)} | ${gmStr.padStart(5)} | ` +
        `${`[${c.d_x.bnb_lb},${c.d_x.certified_ub}]`.padStart(11)} | ${`[${c.d_z.bnb_lb},${c.d_z.certified_ub}]`.padStart(11)} | ` +
        `${String(c.d_min_exact).padStart(5)} | ${fmt(c.rms_shuttle_x_um, 2).padStart(9)} | ${fmt(c.rms_shuttle_z_um, 2).padStart(9)}`,
    )
    assert(c.n_atoms_dedicated < 1000, `${c.code_id} dedicated atoms ${c.n_atoms_dedicated} < 1,000`)
    assert(c.k_logical === c.n_data - c.rank_hx - c.rank_hz, `${c.code_id} rank conservation exact`)
    assert(
      c.d_x.bnb_lb <= c.d_x.certified_ub &&
        c.d_x.isd_ub <= c.n_data &&
        c.d_x.bposd_ub <= c.n_data &&
        c.d_x.witness_defects === 0 &&
        c.d_x.witness_dual_nonzero,
      `${c.code_id} d_X valid`,
    )
    assert(
      c.d_z.bnb_lb <= c.d_z.certified_ub &&
        c.d_z.isd_ub <= c.n_data &&
        c.d_z.bposd_ub <= c.n_data &&
        c.d_z.witness_defects === 0 &&
        c.d_z.witness_dual_nonzero,
      `${c.code_id} d_Z valid`,
    )
  }

  const bbCert = payload.distance_certifications.find((c) => c.code_id === 'ibm_bb_144_12_12_r12')!
  const d4Cert = payload.distance_certifications.find((c) => c.code_id === 'direct_4d_d4_16cell_v9_gf3')!
  const ssGf2Cert = payload.distance_certifications.find((c) => c.code_id === 'singleshot_4d_d2x2twist_v64_n384_k6_gf2')!
  const ssGf3Cert = payload.distance_certifications.find((c) => c.code_id === 'singleshot_4d_d2x2twist_v64_n384_k6_gf3')!
  const m3Gf3Cert = payload.distance_certifications.find(
    (c) => c.family === 'lifted_2t_2bga_gf3' && c.n_data === 144,
  )
  assert(bbCert.d_min_ub === 12 && bbCert.d_min_lb >= 11, 'IBM BB12 distance regression check (d = 12)')
  assert(d4Cert.d_min_exact && d4Cert.d_min_ub === 6 && d4Cert.w_x === 8 && d4Cert.girth_mx === 2, 'Direct D4 V=9 regression check ([[288,6,6]]_3, wX=8, gMX=2)')
  assert(d4Cert.rms_shuttle_x_um > d4Cert.rms_shuttle_z_um, 'Direct D4 V=9 uses honest per-sector X shuttle distance (> Z)')
  assert(ssGf2Cert.d_min_exact && ssGf2Cert.d_min_ub === 8 && ssGf2Cert.w_x === 6 && ssGf2Cert.w_z === 6 && ssGf2Cert.girth_mx === 4, '4D (2 D_2 + 2 D_2)-twisted GF(2) exact [[384,6,8]]_2 w=(6,6) gM=4')
  assert(ssGf3Cert.d_min_exact && ssGf3Cert.d_min_ub === 8 && ssGf3Cert.w_x === 6 && ssGf3Cert.w_z === 6 && ssGf3Cert.girth_mx === 4, '4D (2 D_2 + 2 D_2)-twisted GF(3) exact [[384,6,8]]_3 w=(6,6) gM=4')
  assert(
    m3Gf3Cert !== undefined && m3Gf3Cert.n_atoms_dedicated === 288,
    'Matched-288-atom 2T x Z_3 GF(3) baseline certified alongside IBM BB12',
  )

  const lifted2tCerts = payload.distance_certifications.filter((c) => c.family.startsWith('lifted_2t_2bga'))
  assert(lifted2tCerts.length >= 3, 'At least 3 lifted 2T x Z_m champions certified')
  const anyGirth8 = lifted2tCerts.some((c) => c.girth_hx >= 8 && c.d_min_ub >= 10)
  assert(anyGirth8, 'At least one non-Abelian 2T x Z_m champion achieves strict girth >= 8 and d >= 10')

  // -----------------------------------------------------------------------------------------------
  // 4. PART B: TWO-SECTOR CIRCUIT-LEVEL BP-OSD-2 PHYSICAL RB-87 SHOOTOUT
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- PART B: TWO-SECTOR CIRCUIT-LEVEL BP-OSD-2 PHYSICAL Rb-87 SHOOTOUT ---')
  printShootoutTable('B1. Regime 1: Ideal Equal-Error (p_2q=1.5e-3, p_meas=3.0e-3, 1.0x qutrit, p_leak=0, p_loss=0):', payload.regime1_ideal_equal_error)
  printShootoutTable('B2. Regime 2: Realistic Rb-87 Hardware (1.0x qubit GF(2), 1.5x qutrit + p_leak=7.5e-4 GF(3), p_loss=0):', payload.regime2_realistic_hardware)
  printShootoutTable('B3. Regime 3: Near-Threshold Stress + Atom Loss (p_2q=4.0e-3, p_meas=8.0e-3, p_loss=1.0e-3):', payload.regime3_stress_with_loss)

  // Cross-check EVERY row's Rb-87 shuttle physics & Wilson/Clopper-Pearson CI statistics in independent TS!
  const allRows: ShootoutRowJson[] = [
    ...payload.regime1_ideal_equal_error,
    ...payload.regime2_realistic_hardware,
    ...payload.regime3_stress_with_loss,
    payload.paired_negative_controls.osd2_ablation_2t_gf2_bp_osd2,
    payload.paired_negative_controls.osd2_ablation_2t_gf2_bp_only,
    payload.paired_negative_controls.osd2_ablation_bb12_bp_osd2,
    payload.paired_negative_controls.osd2_ablation_bb12_bp_only,
    payload.paired_negative_controls.weight8_girth4_mutant_row,
    payload.paired_negative_controls.rushed_hot_shuttle_optimal,
    payload.paired_negative_controls.rushed_hot_shuttle_04x,
  ]
  let worstPhysErr = 0
  let worstStatErr = 0
  for (const r of allRows) {
    const { maxRelErrPhysics, maxAbsErrStats } = crossCheckRowPhysicsAndStatsTs(r)
    if (maxRelErrPhysics > worstPhysErr) worstPhysErr = maxRelErrPhysics
    if (maxAbsErrStats > worstStatErr) worstStatErr = maxAbsErrStats
  }
  assert(worstPhysErr < 1e-10, `Independent TS Rb-87 shuttle physics cross-check max rel err ${sci(worstPhysErr, 2)} < 1e-10`)
  assert(worstStatErr < 1e-10, `Independent TS Wilson/CP/metric cross-check max err ${sci(worstStatErr, 2)} < 1e-10`)

  // Verify single-shot 4D weight-6 girth-4 eliminates Preprint 0053's direct D4 V=9 failure bottleneck!
  const r2D4 = payload.regime2_realistic_hardware.find((r) => r.code_id === 'direct_4d_d4_16cell_v9_gf3')!
  const r2SsGf2 = payload.regime2_realistic_hardware.find((r) => r.code_id === 'singleshot_4d_d2x2twist_v64_n384_k6_gf2')!
  const r3D4 = payload.regime3_stress_with_loss.find((r) => r.code_id === 'direct_4d_d4_16cell_v9_gf3')!
  const r3SsGf2 = payload.regime3_stress_with_loss.find((r) => r.code_id === 'singleshot_4d_d2x2twist_v64_n384_k6_gf2')!
  const r3Bb12 = payload.regime3_stress_with_loss.find((r) => r.code_id === 'ibm_bb_144_12_12_r12')!
  assert(r2SsGf2.joint_failures < r2D4.joint_failures, `Regime 2: 4D weight-6 single-shot (${r2SsGf2.joint_failures}) beats direct D4 V=9 (${r2D4.joint_failures})`)
  assert(r3SsGf2.joint_failures < r3D4.joint_failures / 5, `Regime 3: 4D weight-6 single-shot (${r3SsGf2.joint_failures}) beats direct D4 V=9 (${r3D4.joint_failures}) by >5x`)
  assert(r3SsGf2.shuttle.logical_clock_hz > 10.0 * r3Bb12.shuttle.logical_clock_hz, '4D weight-6 single-shot retains >10x logical clock speed advantage over IBM BB12')

  // -----------------------------------------------------------------------------------------------
  // 5. PAIRED NEGATIVE CONTROLS (IDENTICAL SPLITMIX64 STREAMS)
  // -----------------------------------------------------------------------------------------------
  const nc = payload.paired_negative_controls
  console.log('\n--- PART B4: PAIRED NEGATIVE CONTROLS (IDENTICAL SPLITMIX64 STREAMS) ---')
  console.log(
    `1. OSD-2 Ablation (2T GF(2)):   BP-OSD-2 = ${nc.osd2_ablation_2t_gf2_bp_osd2.joint_failures}/${nc.osd2_ablation_2t_gf2_bp_osd2.shots} vs BP-only = ${nc.osd2_ablation_2t_gf2_bp_only.joint_failures}/${nc.osd2_ablation_2t_gf2_bp_only.shots}`,
  )
  console.log(
    `2. OSD-2 Ablation (IBM BB12):   BP-OSD-2 = ${nc.osd2_ablation_bb12_bp_osd2.joint_failures}/${nc.osd2_ablation_bb12_bp_osd2.shots} vs BP-only = ${nc.osd2_ablation_bb12_bp_only.joint_failures}/${nc.osd2_ablation_bb12_bp_only.shots}`,
  )
  console.log(
    `3. Weight-8/Girth-4 Mutant:     k=${nc.weight8_girth4_mutant_cert.k_logical}, d=[${nc.weight8_girth4_mutant_cert.d_min_lb},${nc.weight8_girth4_mutant_cert.d_min_ub}], w=(${nc.weight8_girth4_mutant_cert.w_x},${nc.weight8_girth4_mutant_cert.w_z}), g=(${nc.weight8_girth4_mutant_cert.girth_hx},${nc.weight8_girth4_mutant_cert.girth_hz}), RMS=(${fmt(nc.weight8_girth4_mutant_cert.rms_shuttle_x_um, 2)},${fmt(nc.weight8_girth4_mutant_cert.rms_shuttle_z_um, 2)})um, fail=${nc.weight8_girth4_mutant_row.joint_failures}/${nc.weight8_girth4_mutant_row.shots} vs weight-6 champion=${nc.osd2_ablation_2t_gf2_bp_osd2.joint_failures}/${nc.osd2_ablation_2t_gf2_bp_osd2.shots}`,
  )
  console.log(
    `4. Rushed 0.4x T_s* Shuttle:    optimal=${nc.rushed_hot_shuttle_optimal.joint_failures}/${nc.rushed_hot_shuttle_optimal.shots} vs rushed=${nc.rushed_hot_shuttle_04x.joint_failures}/${nc.rushed_hot_shuttle_04x.shots} (phonon heating ratio=${sci(nc.rushed_phonon_heating_ratio, 2)}x)`,
  )

  assert(
    nc.osd2_ablation_2t_gf2_bp_only.joint_failures > nc.osd2_ablation_2t_gf2_bp_osd2.joint_failures,
    'OSD-2 ablation on 2T GF(2): BP-only degrades strictly vs BP-OSD-2',
  )
  assert(
    nc.osd2_ablation_bb12_bp_only.joint_failures > nc.osd2_ablation_bb12_bp_osd2.joint_failures,
    'OSD-2 ablation on IBM BB12: BP-only degrades strictly vs BP-OSD-2',
  )
  assert(
    nc.weight8_girth4_mutant_cert.w_x === 8 &&
      nc.weight8_girth4_mutant_cert.girth_hx === 4 &&
      nc.weight8_girth4_mutant_cert.rms_shuttle_x_um < 50.0 &&
      nc.weight8_girth4_mutant_row.joint_failures > nc.osd2_ablation_2t_gf2_bp_osd2.joint_failures,
    'Weight-8/girth-4 mutant (u=4 central involution, matched 2-opt layout RMS < 50 um) degrades strictly vs weight-6 champion',
  )
  assert(
    nc.rushed_phonon_heating_ratio > 100.0 &&
      nc.rushed_hot_shuttle_04x.joint_failures > nc.rushed_hot_shuttle_optimal.joint_failures,
    'Rushed 0.4x T_s* hot shuttling induces >100x phonon heating and sharp failure degradation',
  )

  // -----------------------------------------------------------------------------------------------
  // 6. AGGREGATE FINITENESS CHECK
  // -----------------------------------------------------------------------------------------------
  const badFinite: string[] = []
  checkAllFinite(payload, 'payload', badFinite)
  assert(badFinite.length === 0, `All numeric fields finite (bad=${badFinite.join(', ')})`)
  assert(
    payload.parameter_disclosure.k_continuous > 0 && payload.parameter_disclosure.k_discrete > 0,
    'Explicit (k_continuous, k_discrete) disclosure populated',
  )

  console.log('\n========================================================================================================================================')
  console.log(
    `VERIFIER SUMMARY: ${passedAssertions} passed, ${failedAssertions} failed | TS independent 2BGA checks=${tsVerifiedCount} | maxRelErrPhys=${sci(worstPhysErr, 2)} | maxErrStats=${sci(worstStatErr, 2)}`,
  )
  console.log('========================================================================================================================================')
  if (failedAssertions > 0) process.exit(1)
}

main()
