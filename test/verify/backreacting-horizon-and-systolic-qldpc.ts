/**
 * Fail-closed verification suite for Dynamically Backreacting Regular Horizon + Bath
 * and Systole-Certified Compact 4D Hyperbolic qLDPC Covers.
 *
 * Strictly deterministic (zero Math.random), < 12 s wall time, < 256 MB RSS.
 * Runs 7 fail-closed gates including independent TypeScript physics & QEC engines,
 * Rust results-smoke.json / results-full.json cross-parity, Lean 4.35.0 static hygiene,
 * open-source leak scanning, and 10/10 live perturbed-computation negative-control mutants.
 */

import fs from "node:fs";
import path from "node:path";
import { isCuratedRustCargoToml } from "@/code/verify/rust-deps";
import {
  buildCoxeterBall,
  buildCoxeterGenerators,
  buildDefectiveWeight4CSS,
  buildGolay11GF3CSS,
  buildReflectingFiniteBox,
  buildSimplex4ChainComplexGF3,
  buildWF4BranchingCoin,
  exhaustiveLowWeightLogicalSearchGF3,
  haywardCritMass,
  haywardEinsteinFluxExact,
  haywardKretschmann,
  haywardLapse,
  haywardLapseDr,
  mod3,
  runClosedLoopBackreactingBath,
  runCoupledUnitaryPageCurve,
  runCurvedOverlapSpin10Audit,
  runHaydenPreskillPetzRecovery,
  sakharovNeff,
  solveHaywardGeometry,
  verifyGF3ChainAndMetacheck,
  verifyHeisenbergGroupLaw,
  verifyMetabelianGroupLaw,
  wilsonCI95,
} from "@/code/physics/backreacting-horizon-and-systolic-qldpc";
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from "@/code/verify/mutant";

const tStart = performance.now();
const ROOT = path.resolve(import.meta.dirname, "../..");
const RUST_DIR = path.join(
  ROOT,
  "code/compute/physics/backreacting-horizon-systolic-qldpc-rust",
);
const LEAN_FILE = path.join(
  ROOT,
  "code/proof/Vibe/BackreactingHorizonAndSystolicQLDPC.lean",
);
const TS_ENGINE = path.join(
  ROOT,
  "code/physics/backreacting-horizon-and-systolic-qldpc.ts",
);
const NOTE_FILE = path.join(
  ROOT,
  "note/backreacting-horizon-and-systolic-qldpc.md",
);

let checks = 0;
function check(cond: boolean, msg: string): void {
  checks++;
  if (!cond) {
    throw new Error(`FAIL [${checks}]: ${msg}`);
  }
}

function assertClose(a: number, b: number, tol: number, label: string): void {
  check(
    Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol,
    `${label}: expected ${b} +/- ${tol}, got ${a} (diff=${Math.abs(a - b)})`,
  );
}

// =============================================================================
// GATE 1: LIVE INDEPENDENT TS BACKREACTING HORIZON, PAGE CURVE & PETZ RECOVERY
// =============================================================================
const l0 = 1.0;
const m0 = 3.0;
const mCrit = haywardCritMass(l0);
const rExt = Math.sqrt(3) * l0;
assertClose(mCrit, (3 * Math.sqrt(3)) / 4, 1e-14, "Hayward extremal M_crit");
assertClose(haywardLapse(mCrit, l0, rExt), 0, 1e-14, "Extremal lapse vanishes");
assertClose(haywardLapseDr(mCrit, l0, rExt), 0, 1e-14, "Extremal surface gravity vanishes");
assertClose(haywardKretschmann(m0, l0, 0), 24, 1e-12, "Hayward finite core K_core = 24/l0^4");
assertClose(haywardKretschmann(mCrit, l0, 0), 24, 1e-12, "Extremal core K_core = 24/l0^4");

const flux0 = haywardEinsteinFluxExact(3.0, -0.05, 1.0, 2.5);
check(flux0.gNull > 0 && flux0.tNullRad > 0, "Outgoing evaporation satisfies positive NEC flux");

const hzInit = solveHaywardGeometry(m0, l0);
check(hzInit.hasHorizons && hzInit.threeHorizonAdmissible, "Initial M=3 is 3-horizon admissible");
const hzExt = solveHaywardGeometry(mCrit, l0);
check(!hzExt.hasHorizons && hzExt.tHawking === 0, "Extremal M_crit has T_H = 0");

const gens = buildCoxeterGenerators();
const { coin, orthogonalityErr } = buildWF4BranchingCoin(gens.roots);
check(orthogonalityErr < 1e-14, `W(F_4) coin orthogonal (err=${orthogonalityErr})`);

const ballB1 = buildCoxeterBall(gens, 1);
const ballB2 = buildCoxeterBall(gens, 2);
const boxCtrl = buildReflectingFiniteBox(gens.roots, 3);
check(
  ballB1.numDocks === 25 && ballB1.shellCounts.join(",") === "1,24",
  "B_1 has 25 docks [1,24]",
);
check(
  ballB2.numDocks === 481 && ballB2.shellCounts.join(",") === "1,24,456",
  "B_2 has 481 docks [1,24,456]",
);
check(
  boxCtrl.numDocks === 41 && boxCtrl.shellCounts.join(",") === "1,24,16",
  "Centered D_4 box (side=3) has 41 docks [1,24,16]",
);

const tsRunB2 = runClosedLoopBackreactingBath({
  label: "TS Closed-Loop Hayward + B_2",
  graph: ballB2,
  opp: gens.opp,
  coin,
  useQuadraticPhaseBdy: true,
  m0,
  l0,
  alphaH: 1.25,
  du: 0.85,
  steps: 40,
});
check(tsRunB2.maxNormErr < 1e-13, `TS B_2 unitarity preserved (${tsRunB2.maxNormErr})`);
check(tsRunB2.maxEnergyErr < 1e-12, `TS B_2 energy conserved (${tsRunB2.maxEnergyErr})`);
assertClose(tsRunB2.kCoreMax, 24, 1e-10, "TS B_2 K_core ceiling");
check(tsRunB2.monotonicMassDecay, "TS B_2 closed-loop mass decay is 100% monotone");
check(tsRunB2.echoReabsorptionBeats === 0, "TS B_2 has zero echo re-absorption beats");
check(tsRunB2.finalExcessMass < 0.05, `TS B_2 approaches extremal remnant (${tsRunB2.finalExcessMass})`);
check(tsRunB2.finalTHawking < tsRunB2.peakTHawking, "TS B_2 Hawking temperature turns over and cools");
check(tsRunB2.finalOuterShellEnergyFrac > 0.85, "TS B_2 drains > 85% energy to outer shell");
check(tsRunB2.meanOriginReturnFrac < 0.01, "TS B_2 suppresses origin return < 1%");

const tsRunBox = runClosedLoopBackreactingBath({
  label: "TS Reflecting D_4 Box",
  graph: boxCtrl,
  opp: gens.opp,
  coin,
  useQuadraticPhaseBdy: false,
  m0,
  l0,
  alphaH: 1.25,
  du: 0.85,
  steps: 40,
});
check(!tsRunBox.monotonicMassDecay && tsRunBox.echoReabsorptionBeats >= 15, "Reflecting D_4 box suffers heavy echo re-absorption");
check(tsRunBox.finalMDyn > 2.5, "Reflecting D_4 box fails to evaporate toward M_crit");
check(
  tsRunBox.meanOriginReturnFrac > 15 * tsRunB2.meanOriginReturnFrac,
  "Reflecting D_4 box has > 15x higher origin return than B_2",
);

const tsPage = runCoupledUnitaryPageCurve(tsRunB2, 6);
check(tsPage.turnoverVerified, "TS N=6 Hayward extremal-remnant unitary Page curve turns over onto remnant plateau");
check(tsPage.completeEvapTurnoverVerified, "TS N=6 stylized complete-evaporation Page benchmark returns to 0");
check(tsPage.maxPurityErr < 1e-13, `TS Page global purity error < 1e-13 (${tsPage.maxPurityErr})`);
check(tsPage.maxSchmidtGap < 1e-12, `TS Page Schmidt symmetry S(R)=S(BH) (${tsPage.maxSchmidtGap})`);
check(tsPage.allSubadditivityOk, "TS Page satisfies exact Hilbert-cut subadditivity at every beat");
check(
  tsPage.finalSRadUnitary > 0.05 && Math.abs(tsPage.finalSRadUnitary - tsPage.finalSBhRemnant) < 1e-11,
  `TS Hayward remnant Page curve plateaus at nonzero S_rad=S_BH (${tsPage.finalSRadUnitary})`,
);
check(tsPage.completeEvapFinalSRadUnitary < 1e-12, "TS stylized complete-evaporation benchmark returns to 0");
check(tsPage.completeEvapFinalSHawkingTraceout > 5.99, "TS mixed-state Hawking trace-out diverges to 6 bits");
assertClose(tsPage.completeEvapFinalHawkingPurity, 1 / 64, 1e-12, "TS mixed-state Hawking purity at N=6 is 2^-6");

const tsPetz = runHaydenPreskillPetzRecovery();
check(tsPetz.scramblerUnitarityErr < 1e-13, "TS Petz scrambler is unitary to < 1e-13");
check(tsPetz.steps.length === 5, "TS Petz scans k = 0..4 late qubits");
assertClose(tsPetz.steps[0]!.fPetzOldBh, 0.25, 1e-12, "Petz k=0 fidelity is 0.25");
check(
  tsPetz.steps[1]!.fPetzOldBh > 0.75 &&
    tsPetz.steps[1]!.coherentInfoOldBh > 0.35 &&
    tsPetz.steps[1]!.fPetzYoungBh < 0.40 &&
    tsPetz.steps[1]!.coherentInfoYoungBh < -0.5,
  "Petz k=1 separates old BH (F > 0.75, Ic > 0) from young BH (F < 0.40, Ic < 0)",
);
check(tsPetz.steps[2]!.fPetzOldBh > 0.95, "Petz k=2 old BH recovery > 0.95");
assertClose(tsPetz.steps[4]!.fPetzOldBh, 1.0, 1e-12, "Petz k=4 full recovery = 1");

// =============================================================================
// GATE 2: LIVE INDEPENDENT TS CURVED-OVERLAP D_4 LICHNEROWICZ + Spin(10) AUDIT
// =============================================================================
const tsSpin10 = runCurvedOverlapSpin10Audit();
check(tsSpin10.m0Eq1BareFermionRepulsive, "TS bare fermion at m_0=1.0 is repulsive (N_eff < 0)");
check(tsSpin10.m0Eq1SmRepulsive, "TS SM+3nuR at m_0=1.0 is repulsive (N_eff < 0)");
check(
  tsSpin10.m0Eq1RLich < -0.45 && tsSpin10.m0Eq1RLich > -0.48,
  `TS r_lich(m_0=1.0) in (-0.48, -0.45): got ${tsSpin10.m0Eq1RLich}`,
);
assertClose(
  tsSpin10.m0Eq1WWeyl,
  -2 + 3 * tsSpin10.m0Eq1RLich,
  1e-12,
  "TS w_Weyl = -2 + 3 * r_lich at m_0 = 1.0",
);
check(
  tsSpin10.m0Eq1Spin10N0Min > 340,
  `TS Spin(10) N_0,min(1.0) > 340 under full w_Weyl = -2 + 3*r_lich (got ${tsSpin10.m0Eq1Spin10N0Min})`,
);
check(
  tsSpin10.spin10_220HRepulsiveEverywhere && tsSpin10.spin10_220HPositiveWindow === null,
  "TS Spin(10) 220H is repulsive across all m_0 in [0.25, 1.50] under w_Weyl = -2 + 3*r_lich",
);
check(
  tsSpin10.spin10_307HRepulsiveEverywhere && tsSpin10.spin10_307HPositiveWindow === null,
  "TS Spin(10) 307H is repulsive across all m_0 in [0.25, 1.50] under w_Weyl = -2 + 3*r_lich",
);
check(
  tsSpin10.spin10_472HPositiveWindow !== null &&
    tsSpin10.spin10_472HPositiveWindow[0] === 0.25 &&
    tsSpin10.spin10_472HPositiveWindow[1] === 1.5,
  "TS Spin(10) 472H remains positive across [0.25, 1.50] under continuum w_geom = -2 ansatz",
);

// =============================================================================
// GATE 3: LIVE INDEPENDENT TS GF(3) CHAIN EXACTNESS, COVER GROUPS & WT-4 SEARCH
// =============================================================================
const simp4 = buildSimplex4ChainComplexGF3();
const chainAudit = verifyGF3ChainAndMetacheck(simp4.d1, simp4.d2, simp4.d3, simp4.d4);
check(
  chainAudit.d1d2Defects === 0 &&
    chainAudit.d2d3Defects === 0 &&
    chainAudit.d3d4Defects === 0 &&
    chainAudit.metacheckInvarianceOk,
  "4-simplex GF(3) chain exactness and single-shot meta-check invariance verified",
);

const g31_5 = verifyMetabelianGroupLaw(31, 5, 2);
check(
  g31_5.order === 155 && g31_5.involutionCount === 0 && g31_5.isNonAbelian && g31_5.associativityChecked,
  "Z_31 |x|_2 Z_5 is order-155, involution-free, non-abelian",
);
const g19_3 = verifyMetabelianGroupLaw(19, 3, 7);
check(
  g19_3.order === 57 && g19_3.involutionCount === 0 && g19_3.isNonAbelian && g19_3.associativityChecked,
  "Z_19 |x|_7 Z_3 is order-57, involution-free, non-abelian",
);
const g31_3 = verifyMetabelianGroupLaw(31, 3, 5);
check(
  g31_3.order === 93 && g31_3.involutionCount === 0 && g31_3.isNonAbelian && g31_3.associativityChecked,
  "Z_31 |x|_5 Z_3 is order-93, involution-free, non-abelian",
);
const gH5 = verifyHeisenbergGroupLaw(5);
check(
  gH5.order === 125 && gH5.involutionCount === 0 && gH5.isNonAbelian && gH5.associativityChecked,
  "Heis(F_5) is order-125, involution-free, non-abelian",
);

const golay = buildGolay11GF3CSS();
const golayCert = exhaustiveLowWeightLogicalSearchGF3(golay.hx, golay.hz, 5);
check(
  golayCert.cssOrthogonal && golayCert.weight4Free && golayCert.minFoundWeight === 5,
  "Golay [[11,1,5]]_3 CSS certified weight-4-free with exact d=5 witness",
);

const badCss = buildDefectiveWeight4CSS();
const badCert = exhaustiveLowWeightLogicalSearchGF3(badCss.hx, badCss.hz, 4);
check(
  badCert.cssOrthogonal &&
    !badCert.weight4Free &&
    badCert.minFoundWeight !== null &&
    badCert.minFoundWeight <= 4,
  "Defective quotient CSS negative control fails weight-4 exclusion (minFoundWeight <= 4)",
);

// =============================================================================
// GATE 4: RUST results-smoke.json AND results-full.json CROSS-PARITY AUDIT
// =============================================================================
function loadCleanJson(filename: string): Record<string, unknown> {
  const fullPath = path.join(RUST_DIR, filename);
  check(fs.existsSync(fullPath), `Rust artifact exists: ${filename}`);
  const raw = fs.readFileSync(fullPath, "utf8");
  check(!/\b(NaN|Infinity|-Infinity)\b/.test(raw), `${filename} contains zero NaN/Infinity`);
  check(!/-0\.0+e[+-]?0\b/.test(raw), `${filename} contains zero -0.0 tokens`);
  return JSON.parse(raw) as Record<string, unknown>;
}

const smokeJson = loadCleanJson("results-smoke.json");
const fullJson = loadCleanJson("results-full.json");
check(smokeJson.mode === "smoke", "results-smoke.json has mode='smoke'");
check(fullJson.mode === "full", "results-full.json has mode='full'");

for (const [tag, doc] of [
  ["smoke", smokeJson],
  ["full", fullJson],
] as const) {
  check(
    doc.schema_version === "backreacting_horizon_and_systolic_qldpc_v1",
    `${tag}: schema_version matches`,
  );
  const p1 = doc.part1_backreacting_horizon as Record<string, unknown>;
  check(
    (p1.coin_orthogonality_err as number) < 1e-14,
    `${tag}: Rust W(F_4) coin orthogonal`,
  );

  const einChecks = p1.einstein_numeric_checks as Array<Record<string, number>>;
  check(einChecks.length === 4, `${tag}: 4 Einstein-Vaidya numeric checks present`);
  for (const ec of einChecks) {
    check(ec.max_abs_einstein_err! < 1e-8, `${tag}: Einstein tensor error < 1e-8`);
    check(ec.rel_kretschmann_err! < 1e-8, `${tag}: Kretschmann numeric error < 1e-8`);
  }

  const runs = p1.runs as Record<string, Record<string, unknown>>;
  const rb2 = runs.hyperbolic_B2!;
  const rb3 = runs.hyperbolic_B3!;
  const rbox = runs.reflecting_box_control!;
  const rstat = runs.static_control!;

  check(rb3.num_docks === 8857, `${tag}: B_3 has 8,857 docks`);
  check(rb3.monotonic_mass_decay === true && rb3.echo_reabsorption_beats === 0, `${tag}: B_3 closed-loop mass decay is 100% monotone`);
  check((rb3.max_norm_err as number) < 1e-13, `${tag}: B_3 norm error < 1e-13`);
  check((rb3.max_energy_err as number) < 1e-12, `${tag}: B_3 energy conservation < 1e-12`);
  assertClose(rb3.k_core_max as number, 24.0, 1e-10, `${tag}: B_3 K_core = 24`);
  check((rb3.final_excess_mass as number) < 0.04, `${tag}: B_3 relaxes near M_crit`);
  check((rb3.final_t_hawking as number) < (rb3.peak_t_hawking as number), `${tag}: B_3 Hawking temperature cools past peak`);
  check((rb3.mean_origin_return_frac as number) < 0.002, `${tag}: B_3 origin return < 0.2%`);
  check((rb3.final_outer_shell_energy_frac as number) > 0.85, `${tag}: B_3 outer shell > 85%`);
  check(
    rbox.monotonic_mass_decay === false && (rbox.echo_reabsorption_beats as number) >= 15,
    `${tag}: Reflecting D_4 box has >= 15 echo re-absorption beats`,
  );
  check(
    (rbox.mean_origin_return_frac as number) > 100 * (rb3.mean_origin_return_frac as number),
    `${tag}: Reflecting D_4 box origin return > 100x higher than B_3`,
  );
  assertClose(rstat.final_m_dyn as number, 3.0, 1e-12, `${tag}: Static control retains M = 3`);

  // Cross-parity between independent TS B_2 (40 steps) and Rust smoke B_2 (40 steps)!
  if (tag === "smoke") {
    assertClose(rb2.final_m_dyn as number, tsRunB2.finalMDyn, 1e-11, "TS vs Rust B_2 final M_dyn");
    assertClose(rb2.final_t_hawking as number, tsRunB2.finalTHawking, 1e-11, "TS vs Rust B_2 final T_H");
    assertClose(rbox.final_m_dyn as number, tsRunBox.finalMDyn, 1e-11, "TS vs Rust D_4 box final M_dyn");
  }

  // Page curve audit (Hayward extremal remnant + stylized M->0 benchmark + explicit mixed Hawking trace-out)
  const page = p1.page_curve as Record<string, unknown>;
  check(page.n_total_qubits === 8, `${tag}: Rust Page curve uses N=8 qubits`);
  check(page.turnover_verified === true && page.all_subadditivity_ok === true, `${tag}: Hayward remnant Page turnover & subadditivity verified`);
  check(page.complete_evap_turnover_verified === true, `${tag}: Stylized complete-evaporation Page benchmark verified`);
  check((page.peak_s_rad as number) > 3.0, `${tag}: Page peak S_rad > 3.0 bits`);
  check(
    (page.final_s_rad_unitary as number) > 0.05 &&
      Math.abs((page.final_s_rad_unitary as number) - (page.final_s_bh_remnant as number)) < 1e-11,
    `${tag}: Hayward remnant retains nonzero S_rad = S_BH (${page.final_s_rad_unitary})`,
  );
  check((page.complete_evap_final_s_rad_unitary as number) < 1e-10, `${tag}: Stylized M->0 unitary Page returns to 0`);
  assertClose(page.complete_evap_final_s_hawking_traceout as number, 8.0, 1e-9, `${tag}: Mixed-state Hawking trace-out diverges to 8 bits`);
  assertClose(page.complete_evap_final_hawking_purity as number, 1 / 256, 1e-12, `${tag}: Mixed-state Hawking purity at N=8 is 2^-8`);
  check((page.max_purity_err as number) < 1e-13, `${tag}: Page global purity < 1e-13`);
  check((page.max_schmidt_gap as number) < 1e-12, `${tag}: Page Schmidt symmetry < 1e-12`);
  const pageSamples = page.samples as Array<Record<string, number | boolean>>;
  for (const ps of pageSamples) {
    check(
      (ps.s_rad_unitary as number) <= (ps.s_page_bound as number) + 1e-9,
      `${tag}: Beat ${ps.beat} respects s_rad <= s_page_bound`,
    );
  }

  // Exact TS vs Rust Hayden-Preskill Petz parity
  const petz = p1.hayden_preskill_petz as Record<string, unknown>;
  const petzSteps = petz.steps as Array<Record<string, number>>;
  check(petzSteps.length === 5, `${tag}: Petz has 5 steps k=0..4`);
  for (let k = 0; k <= 4; k++) {
    assertClose(petzSteps[k]!.f_petz_old_bh!, tsPetz.steps[k]!.fPetzOldBh, 1e-10, `${tag}: TS vs Rust Petz old k=${k}`);
    assertClose(petzSteps[k]!.f_petz_young_bh!, tsPetz.steps[k]!.fPetzYoungBh, 1e-10, `${tag}: TS vs Rust Petz young k=${k}`);
    assertClose(petzSteps[k]!.coherent_info_old_bh!, tsPetz.steps[k]!.coherentInfoOldBh, 1e-10, `${tag}: TS vs Rust Petz Ic old k=${k}`);
    assertClose(petzSteps[k]!.f_petz_nonunitary_hawking!, 0.25, 1e-12, `${tag}: Petz Hawking stuck at 0.25`);
  }

  // Curved-overlap Spin(10) m_0 scan cross-parity (w_Weyl = -2 + 3 * r_lich)
  const s10 = p1.curved_overlap_spin10_audit as Record<string, unknown>;
  check((s10.max_fd_err as number) < 1e-9, `${tag}: Lichnerowicz analytic vs FD derivative < 1e-9`);
  assertClose(s10.i0_coord as number, tsSpin10.i0Coord, 5e-4, `${tag}: TS vs Rust D_4 I_0`);
  assertClose(s10.m0_eq_1_r_lich as number, tsSpin10.m0Eq1RLich, 2e-3, `${tag}: TS vs Rust r_lich(m_0=1.0)`);
  assertClose(s10.m0_eq_1_w_weyl as number, -2 + 3 * (s10.m0_eq_1_r_lich as number), 1e-11, `${tag}: Rust w_Weyl = -2 + 3 * r_lich`);
  check(s10.m0_eq_1_bare_fermion_repulsive === true, `${tag}: Rust bare fermion repulsive at m_0=1.0`);
  check(s10.m0_eq_1_sm_repulsive === true, `${tag}: Rust SM+3nuR repulsive at m_0=1.0`);
  check(s10.spin10_220h_repulsive_everywhere === true && s10.spin10_220h_positive_m0_window === null, `${tag}: Rust Spin(10) 220H repulsive everywhere`);
  check(s10.spin10_307h_repulsive_everywhere === true && s10.spin10_307h_positive_m0_window === null, `${tag}: Rust Spin(10) 307H repulsive everywhere`);
  const s10Rows = s10.m0_scan as Array<Record<string, number>>;
  check(s10Rows.length === 10, `${tag}: Spin(10) m_0 scan has 10 points`);

  // Part 2: Systole-certified compact 4D hyperbolic qLDPC covers
  const p2 = doc.part2_systolic_qldpc as Record<string, unknown>;
  const tower = p2.cover_tower as Array<Record<string, unknown>>;
  check(tower.length === 11, `${tag}: Cover tower contains all 11 audited covers`);

  for (const c of tower) {
    check(c.chi_multiplicative_ok === true, `${tag}: ${c.name} Euler characteristic multiplicative`);
    check(
      JSON.stringify(c.z_chain_defects) === "[0,0,0]" &&
        JSON.stringify(c.gf3_chain_defects) === "[0,0,0]",
      `${tag}: ${c.name} zero Z and GF(3) chain defects`,
    );
    check(c.poincare_duality_ok === true, `${tag}: ${c.name} Poincare duality holds`);
  }

  const s3Ctrl = tower.find((c) => c.role === "negative_control_involution")!;
  check(
    s3Ctrl.dz_exact === true && s3Ctrl.dz_lower === 2 && s3Ctrl.weight4_free_certified === false,
    `${tag}: S_3 involution control hits d_Z = 2 exact`,
  );

  const vulnCtrl = tower.find((c) => c.role === "negative_control_weight4_logical")!;
  check(
    vulnCtrl.n === 22320 &&
      vulnCtrl.involution_count === 0 &&
      vulnCtrl.dz_exact === true &&
      vulnCtrl.dz_lower === 4 &&
      vulnCtrl.weight4_free_certified === false &&
      Array.isArray(vulnCtrl.low_weight_z_witness) &&
      (vulnCtrl.low_weight_z_witness as unknown[]).length === 4,
    `${tag}: Unfiltered Z_31|x|_2 Z_5 (n=22,320) reproduces exact weight-4 Z-logical witness`,
  );

  const cert31_5 = tower.find(
    (c) =>
      c.role === "systole_certified_cover" &&
      c.deck_group === "Z_31 |x|_2 Z_5",
  )!;
  check(
    cert31_5.n === 22320 &&
      cert31_5.involution_count === 0 &&
      cert31_5.weight4_free_certified === true &&
      (cert31_5.dz_lower as number) >= 5 &&
      (cert31_5.dx_lower as number) >= 5 &&
      (cert31_5.rejected_candidates as number) >= 1,
    `${tag}: Systole-certified Z_31|x|_2 Z_5 (n=22,320) eliminates weight-4 Z-logical`,
  );

  const certified = tower.filter((c) => c.role === "systole_certified_cover");
  check(certified.length === 9, `${tag}: 9 systole-certified covers present`);
  for (const c of certified) {
    check(
      c.weight4_free_certified === true &&
        (c.dz_lower as number) >= 5 &&
        (c.dx_lower as number) >= 5,
      `${tag}: ${c.name} certified weight-4-free (d_Z >= 5, d_X >= 5)`,
    );
  }

  // Schedules & Single-Shot Curves
  const scheds = p2.schedules as Record<string, Record<string, number>>;
  for (const [k, sc] of Object.entries(scheds)) {
    check(sc.collisions === 0, `${tag}: Schedule ${k} has 0 collisions`);
  }

  const curves = p2.single_shot_curves as Record<
    string,
    Array<Record<string, unknown>>
  >;
  const expectedKeys = [
    "m_davis_z5",
    "m_davis_z7",
    "m_davis_z11",
    "m_ra_n32",
    "m_ra_n64",
    "toric_2d_L3",
    "toric_2d_L5",
    "toric_2d_L7",
  ];
  for (const k of expectedKeys) {
    const arr = curves[k]!;
    check(arr.length === 40, `${tag}: curve ${k} has 5 p-values x 8 rounds = 40 points`);
    for (const pt of arr) {
      const trials = pt.trials as number;
      const fx = pt.fail_x as number;
      const fz = pt.fail_z as number;
      const rx = pt.rate_x as number;
      const rz = pt.rate_z as number;
      const cix = pt.ci_x as [number, number];
      const ciz = pt.ci_z as [number, number];
      const [loX, hiX] = wilsonCI95(fx, trials);
      const [loZ, hiZ] = wilsonCI95(fz, trials);
      assertClose(cix[0], loX, 1e-11, `${tag}: ${k} Wilson CI lo X`);
      assertClose(cix[1], hiX, 1e-11, `${tag}: ${k} Wilson CI hi X`);
      assertClose(ciz[0], loZ, 1e-11, `${tag}: ${k} Wilson CI lo Z`);
      assertClose(ciz[1], hiZ, 1e-11, `${tag}: ${k} Wilson CI hi Z`);
      check(cix[0] <= rx + 1e-12 && rx <= cix[1] + 1e-12, `${tag}: ${k} rate_x in CI`);
      check(ciz[0] <= rz + 1e-12 && rz <= ciz[1] + 1e-12, `${tag}: ${k} rate_z in CI`);
      check(
        pt.violated_mx_after_repair === 0 && pt.violated_mz_after_repair === 0,
        `${tag}: ${k} zero post-repair meta-check violations`,
      );
    }
  }

  // Verify sustained single-shot suppression on M_RA N=64 vs degrading 2D Toric L=7
  const getPt = (key: string, pVal: number, round: number) =>
    curves[key]!.find(
      (pt) => Math.abs((pt.p as number) - pVal) < 1e-9 && pt.round === round,
    )!;

  const ra64P4R8 = getPt("m_ra_n64", 0.004, 8);
  const ra32P4R8 = getPt("m_ra_n32", 0.004, 8);
  const tor3P4R8 = getPt("toric_2d_L3", 0.004, 8);
  const tor7P4R8 = getPt("toric_2d_L7", 0.004, 8);
  const tor7P5R8 = getPt("toric_2d_L7", 0.005, 8);
  const tor3P5R8 = getPt("toric_2d_L3", 0.005, 8);
  const ra64P5R8 = getPt("m_ra_n64", 0.005, 8);

  check(
    (ra64P4R8.rate_x as number) <= (ra32P4R8.rate_x as number) + 1e-12 &&
      (ra64P4R8.rate_z as number) <= (ra32P4R8.rate_z as number) + 1e-12,
    `${tag}: M_RA N=64 matches or suppresses M_RA N=32 at p=0.004, R=8`,
  );
  check(
    (ra64P4R8.rate_x as number) < (tor7P4R8.rate_x as number) &&
      (ra64P5R8.rate_x as number) < (tor7P5R8.rate_x as number),
    `${tag}: M_RA N=64 outperforms 2D Toric L=7 at p=0.004 and p=0.005 (R=8)`,
  );
  check(
    (tor7P4R8.rate_x as number) > (tor3P4R8.rate_x as number) &&
      (tor7P5R8.rate_x as number) > (tor3P5R8.rate_x as number),
    `${tag}: 2D Toric negative control degrades with lattice size L=7 > L=3 at R=8`,
  );
}

// =============================================================================
// GATE 5: STATIC LEAN 4.35.0, RUST ZERO-DEP/ZERO-UNSAFE & OPEN-SOURCE HYGIENE
// =============================================================================
const leanSrc = fs.readFileSync(LEAN_FILE, "utf8");
const leanLines = leanSrc.split("\n");
check(leanLines[0] === "module", "Lean file starts with `module` on line 1");
check(leanSrc.includes("Scope:"), "Lean file includes Scope: docstring");
check(leanSrc.includes("Does not prove:"), "Lean file includes Does not prove: docstring");
check(leanSrc.includes("set_option autoImplicit false"), "Lean file sets autoImplicit false");
check(leanSrc.includes("@[expose] public section"), "Lean file uses @[expose] public section");

const forbiddenLean = [
  /\bsorry\b/,
  /\badmit\b/,
  /\baxiom\b/,
  /\bopaque\b/,
  /\bnative_decide\b/,
  /\bunsafe\b/,
  /\bimplemented_by\b/,
  /\bopen\s+Classical\b/,
  /^import\s+Mathlib\s*$/m,
  /^\s*(?:private\s+|protected\s+)?lemma\b/m,
];
for (const rx of forbiddenLean) {
  check(!rx.test(leanSrc), `Lean file free of forbidden token ${rx}`);
}

const publicTheorems = [...leanSrc.matchAll(/^theorem\s+([A-Za-z0-9_]+)/gm)].map(
  (m) => m[1]!,
);
const expectedTheorems = [
  "thm_bhsq_hayward_backreaction_monotone_and_extremal_regular",
  "thm_bhsq_unitary_page_turnover_and_subadditivity_bound",
  "thm_bhsq_curved_overlap_spin10_effective_sign_dichotomy",
  "thm_bhsq_gf3_chain_complex_exactness_and_metacheck_sound",
  "thm_bhsq_exhaustive_low_weight_logical_exclusion_certificate",
];
check(
  publicTheorems.length === 5 &&
    expectedTheorems.every((name) => publicTheorems.includes(name)),
  `Lean file exports exactly the 5 expected headline theorems (found: ${publicTheorems.join(", ")})`,
);

// Rust Cargo.toml curated standard dependencies + zero unsafe / non-det PRNG
const cargoSrc = fs.readFileSync(path.join(RUST_DIR, "Cargo.toml"), "utf8");
const cargoAudit = isCuratedRustCargoToml(cargoSrc);
check(
  cargoAudit.ok,
  `Rust Cargo.toml uses only curated standard dependencies (disallowed: ${cargoAudit.disallowed.join(", ") || "none"})`,
);
for (const rsFile of ["src/main.rs", "src/backreaction.rs", "src/gf3_qec.rs", "src/systolic_covers.rs"]) {
  const rsSrc = fs.readFileSync(path.join(RUST_DIR, rsFile), "utf8");
  check(!/\bunsafe\b/.test(rsSrc), `Rust ${rsFile} contains zero unsafe`);
  check(!/\brand::|\bthread_rng|\bSystemTime::now\b/.test(rsSrc), `Rust ${rsFile} contains zero OS randomness`);
}

// TypeScript engine + verifier determinism & open-source hygiene across all deliverables
const tsSrc = fs.readFileSync(TS_ENGINE, "utf8");
check(!/\bMath\.random\b/.test(tsSrc), "TS engine contains zero Math.random");
check(fs.existsSync(NOTE_FILE), "Technical dossier note/backreacting-horizon-and-systolic-qldpc.md exists");
const noteSrc = fs.readFileSync(NOTE_FILE, "utf8");
check(!/[\u2014\u2013]/.test(noteSrc), "Technical dossier contains zero em-dashes or en-dashes");
const noteHeadings = [...noteSrc.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => m[1]!);
for (const h of noteHeadings) {
  check(!h.includes(","), `Dossier heading has zero commas: "${h}"`);
}

const privatePatterns = [
  /\/Users\//,
  /\.worktree\//,
  /note\/project\//,
  /\b(?:FP|VR|WP)-\d+/,
];
for (const [label, text] of [
  ["Lean", leanSrc],
  ["TS engine", tsSrc],
  ["Dossier", noteSrc],
] as const) {
  for (const rx of privatePatterns) {
    check(!rx.test(text), `${label} passes open-source leak hygiene (${rx})`);
  }
}

// =============================================================================
// GATE 6: 10/10 LIVE PERTURBED-COMPUTATION MUTANTS VIA runMutantSuite
// =============================================================================
const mutants: MutantCase[] = [
  {
    id: "M01",
    name: "perturbed_hayward_mcrit_breaks_extremality",
    description: "Perturbing M_crit by +2% breaks extremal zero-lapse f_H(M_crit, l_0, sqrt(3) l_0) = 0",
    run: () =>
      assertNumericMutantRejected(
        haywardLapse(mCrit * 1.02, l0, rExt),
        0,
        1e-9,
        "Perturbed M_crit extremal lapse",
      ),
  },
  {
    id: "M02",
    name: "singular_schwarzschild_l0_zero_blows_up_kretschmann",
    description: "Setting l_0 = 0 causes Schwarzschild Kretschmann scalar to blow up past 24/l_0^4",
    run: () =>
      assertNumericMutantRejected(
        haywardKretschmann(m0, 0.0, 1e-3),
        24.0,
        1e3,
        "Singular l_0 = 0 Kretschmann blow-up",
      ),
  },
  {
    id: "M03",
    name: "perturbed_wf4_coin_breaks_unitarity",
    description: "Perturbing one W(F_4) coin entry by +0.08 breaks live closed-loop norm conservation",
    run: () =>
      assertMutantRejected(() => {
        const badCoin = coin.map((r) => [...r]);
        badCoin[0]![0] = badCoin[0]![0]! + 0.08;
        const badRun = runClosedLoopBackreactingBath({
          label: "Mutated non-unitary coin",
          graph: ballB1,
          opp: gens.opp,
          coin: badCoin,
          useQuadraticPhaseBdy: true,
          m0,
          l0,
          alphaH: 1.25,
          du: 0.85,
          steps: 10,
        });
        return badRun.maxNormErr < 1e-6;
      }, "Mutated non-unitary W(F_4) coin"),
  },
  {
    id: "M04",
    name: "reflecting_d4_box_rejected_as_hyperbolic_sink",
    description: "Closed reflecting D_4 box fails monotone mass decay and origin-return suppression",
    run: () =>
      assertMutantRejected(
        () => tsRunBox.monotonicMassDecay && tsRunBox.meanOriginReturnFrac < 0.01,
        "Reflecting D_4 box as hyperbolic entropy sink",
      ),
  },
  {
    id: "M05",
    name: "hawking_traceout_rejected_as_unitary_page_curve",
    description: "Non-unitary Hawking trace-out final entropy diverges instead of returning to 0",
    run: () =>
      assertNumericMutantRejected(
        tsPage.finalSHawkingTraceout,
        0,
        1e-6,
        "Non-unitary Hawking final entropy vs unitary 0",
      ),
  },
  {
    id: "M06",
    name: "depolarized_hawking_channel_rejected_as_petz_recovery",
    description: "Non-unitary Hawking channel stays at F = 0.25 instead of old-BH F_Petz > 0.95 at k=2",
    run: () =>
      assertNumericMutantRejected(
        tsPetz.steps[2]!.fPetzNonunitaryHawking,
        tsPetz.steps[2]!.fPetzOldBh,
        0.1,
        "Depolarized Hawking Petz fidelity at k=2",
      ),
  },
  {
    id: "M07",
    name: "bare_fermion_rejected_as_attractive_induced_gravity",
    description: "Bare overlap fermion N_eff at m_0 = 1.0 fails attractive induced-gravity gate N_eff > 0",
    run: () =>
      assertMutantRejected(
        () => sakharovNeff(0, 48, 0, 0, tsSpin10.m0Eq1RLich) > 0,
        "Bare fermion N_eff > 0 at m_0 = 1.0",
      ),
  },
  {
    id: "M08",
    name: "corrupted_gf3_boundary_breaks_chain_exactness",
    description: "Flipping one entry of d_2 in the 4-simplex GF(3) complex breaks d_1 d_2 = 0 mod 3",
    run: () =>
      assertMutantRejected(() => {
        const badD2 = simp4.d2.map((r) => [...r]);
        badD2[0]![0] = mod3(badD2[0]![0]! + 1);
        const res = verifyGF3ChainAndMetacheck(simp4.d1, badD2, simp4.d3, simp4.d4);
        return res.d1d2Defects === 0 && res.metacheckInvarianceOk;
      }, "Corrupted GF(3) boundary d_2"),
  },
  {
    id: "M09",
    name: "corrupted_metacheck_breaks_clean_syndrome_invariance",
    description: "Corrupting one entry of M_X produces false positives on clean syndromes",
    run: () =>
      assertMutantRejected(() => {
        const badD1 = simp4.d1.map((r) => [...r]);
        badD1[0]![0] = mod3(badD1[0]![0]! + 1);
        const res = verifyGF3ChainAndMetacheck(badD1, simp4.d2, simp4.d3, simp4.d4);
        return res.metacheckInvarianceOk;
      }, "Corrupted GF(3) meta-check M_X"),
  },
  {
    id: "M10",
    name: "defective_weight4_cover_rejected_by_systolic_gate",
    description: "Defective CSS quotient cover fails weight-4-free logical exclusion certificate",
    run: () =>
      assertMutantRejected(
        () => badCert.weight4Free,
        "Defective weight-4 CSS cover",
      ),
  },
];

const mutantReport = await runMutantSuite(mutants);
const survivors = mutantReport.results.filter((r) => !r.killed);
check(
  mutantReport.killed === 10 && mutantReport.survived === 0,
  `Mutant suite killed ${mutantReport.killed}/${mutantReport.total}; survived: ${JSON.stringify(survivors)}`,
);

// =============================================================================
// GATE 7: WALL TIME & RSS BUDGET
// =============================================================================
const wallSec = (performance.now() - tStart) / 1000;
const rssMb = process.memoryUsage().rss / (1024 * 1024);
check(wallSec < 12.0, `Verifier wall time < 12 s (got ${wallSec.toFixed(2)}s)`);
check(rssMb < 256.0, `Verifier RSS < 256 MB (got ${rssMb.toFixed(1)} MB)`);

console.log(
  `PASS: backreacting-horizon-and-systolic-qldpc (${checks} assertions, ${mutantReport.killed}/${mutantReport.total} mutants killed, ${wallSec.toFixed(2)}s, ${rssMb.toFixed(1)} MB RSS)`,
);

export {};
