#!/usr/bin/env tsx
// Fail-closed verifier for multiscale-many-atom-d4-crystal-and-fmm
// Supports --json and --allow-smoke. Runs 10/10 live perturbed-computation mutants.

import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import {
  base64ToBytes,
  buildFmmCluster,
  computeElasticityD4VsZ3,
  evalMorseTapered,
  fitMorseFromMs1,
  fnv1a64Hex,
  netForceNorm,
  relL2ForceErr,
  runIntegerLiftingVerletParity,
  runMiniBulkSinkParity,
  runMiniSolidLiquidParity,
  solveDirectCoulomb,
  solveFmm,
  type ManyAtomRustPayload,
} from '../../code/physics/multiscale-many-atom-d4-crystal-and-fmm'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = resolve(__dirname, '../..')

const ARGS = new Set(process.argv.slice(2))
const JSON_OUT = ARGS.has('--json')
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

interface GateReport {
  id: string
  name: string
  passed: boolean
  detail: string
  ms: number
}

const gates: GateReport[] = []
const t0All = performance.now()

async function runGate(id: string, name: string, fn: () => string | Promise<string>): Promise<void> {
  const t0 = performance.now()
  try {
    const detail = await fn()
    gates.push({ id, name, passed: true, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err)
    gates.push({ id, name, passed: false, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  }
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg)
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  if (!Number.isFinite(actual) || !Number.isFinite(expected)) {
    throw new Error(`${label}: non-finite (${actual} vs ${expected})`)
  }
  const diff = Math.abs(actual - expected)
  if (diff > tol) {
    throw new Error(`${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol ${tol.toExponential(3)}`)
  }
}

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/multiscale-many-atom-d4-rust')
  const fullPath = resolve(rustDir, 'results-full.json')
  const smokePath = resolve(rustDir, 'results-smoke.json')
  const targetPath = ALLOW_SMOKE ? smokePath : fullPath

  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as ManyAtomRustPayload
  const fullPayload = existsSync(fullPath)
    ? (JSON.parse(readFileSync(fullPath, 'utf8')) as ManyAtomRustPayload)
    : payload

  // Gate 1: Lean module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/MultiscaleManyAtomD4CrystalAndFMM.lean')
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Top /-! ... -/ must close within first 60 lines (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove: on same line')

    const requiredThms = [
      'thm_mmac_integer_lifting_verlet_exact_all_time_reversibility',
      'thm_mmac_antisymmetric_pair_force_exact_momentum_conservation',
      'thm_mmac_multipole_octree_tail_bound_and_order_monotonicity',
      'thm_mmac_fcc_d4_crystal_scaling_and_4th_order_isotropy_vs_z3',
      'thm_mmac_symplectic_verlet_area_preservation_and_on_scaling',
    ]
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')
    for (const thm of requiredThms) {
      assert(
        src.includes(`theorem ${thm}`),
        `Missing theorem ${thm}`,
      )
      assert(
        !src.includes(`private theorem ${thm}`),
        `Headline theorem ${thm} must not be private`,
      )
    }
    const bannedPatterns: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/^\s*import Mathlib\s*$/m, 'import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/Type\*/, 'Type*'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(src), `Banned Lean token found: ${label}`)
    }
    return `5/5 thm_mmac_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  const morseTs = fitMorseFromMs1()

  // Gate 2: MS1 live consistency + Rung 1 TS-Rust parity
  await runGate('G02', 'MS1 live consistency and Rung 1 potential bridge parity', () => {
    const ms1Path = resolve(ROOT, 'code/compute/physics/multiscale-3d-d4-atoms-rust/results-full.json')
    assert(existsSync(ms1Path), 'Missing MS1 results-full.json for live consistency check')
    const ms1 = JSON.parse(readFileSync(ms1Path, 'utf8')) as {
      hydrogen: { d4_e_1s: number }
      molecular: {
        h2_de: number
        curve: { e_h2_singlet: number; e_h2_triplet: number }[]
      }
      poisson: { potential_isotropy_gain: number }
    }
    const pb = payload.potential_bridge
    assertClose(pb.ms1_h_1s_d4, ms1.hydrogen.d4_e_1s, 1e-12, 'ms1_h_1s_d4')
    assertClose(pb.ms1_h2_de, ms1.molecular.h2_de, 1e-12, 'ms1_h2_de')
    assertClose(pb.ms1_poisson_iso_gain, ms1.poisson.potential_isotropy_gain, 1e-12, 'ms1_poisson_iso_gain')
    for (let i = 0; i < 6; i += 1) {
      assertClose(pb.ms1_h2_singlet_curve[i]!, ms1.molecular.curve[i]!.e_h2_singlet, 1e-12, `singlet[${i}]`)
      assertClose(pb.ms1_h2_triplet_curve[i]!, ms1.molecular.curve[i]!.e_h2_triplet, 1e-12, `triplet[${i}]`)
    }

    assertClose(morseTs.dE, pb.morse_d_e, 1e-10, 'morse_d_e')
    assertClose(morseTs.alpha, pb.morse_alpha, 1e-10, 'morse_alpha')
    assertClose(morseTs.rEq, pb.morse_r_eq, 1e-10, 'morse_r_eq')
    assertClose(morseTs.rNnFcc, pb.r_nn_fcc, 1e-10, 'r_nn_fcc')
    assertClose(morseTs.aFcc, pb.a_fcc, 1e-10, 'a_fcc')
    assertClose(morseTs.eCohFcc, pb.e_coh_fcc_per_atom, 1e-10, 'e_coh_fcc')
    assertClose(morseTs.anisoGainD4OverZ3, pb.aniso_r3_gain_d4_over_z3, 1e-10, 'aniso_r3_gain')
    assertClose(morseTs.aniso110GainD4OverZ3, pb.aniso_110_gain_d4_over_z3, 1e-10, 'aniso_110_gain')
    assert(pb.aniso_r3_gain_d4_over_z3 > 10.0, 'D4 R=3 isotropy gain must exceed 10x')
    assert(pb.e_coh_fcc_per_atom < -0.25, 'FCC cohesive energy must be bound (< -0.25)')

    const [vCut, dvCut, d2vCut] = evalMorseTapered(morseTs, morseTs.rCut)
    assert(vCut === 0 && dvCut === 0 && d2vCut === 0, 'C^2 taper must vanish identically at r_cut')
    return `MS1 0-drift + TS-Rust <1e-10 parity (r_nn=${pb.r_nn_fcc.toFixed(4)}, E_coh=${pb.e_coh_fcc_per_atom.toFixed(4)}, iso_gain=${pb.aniso_r3_gain_d4_over_z3.toFixed(2)}x)`
  })

  // Gate 3: Rung 2 Quadrupole Octree FMM TS-Rust parity & scaling
  await runGate('G03', 'Rung 2 O(N) 3D quadrupole octree FMM parity and scaling', () => {
    const { pos: pos256, charges: q256 } = buildFmmCluster(256, morseTs.aFcc)
    const direct256 = solveDirectCoulomb(pos256, q256)
    const zero256 = solveFmm(pos256, q256, 0.0, 2, 16)
    const errZeroTs = relL2ForceErr(zero256.forces, direct256)
    assert(errZeroTs < 1e-13, `TS theta=0 error too large: ${errZeroTs}`)

    const rows256 = payload.fmm_octree.accuracy.filter((r) => r.n === 256)
    assert(rows256.length === 3, `Expected 3 theta rows for N=256 (got ${rows256.length})`)
    for (const row of rows256) {
      const fMono = solveFmm(pos256, q256, row.theta, 0, 16)
      const fQuad = solveFmm(pos256, q256, row.theta, 2, 16)
      assertClose(relL2ForceErr(fMono.forces, direct256), row.mono_rel_err, 1e-10, `mono err theta=${row.theta}`)
      assertClose(relL2ForceErr(fQuad.forces, direct256), row.quad_rel_err, 1e-10, `quad err theta=${row.theta}`)
      assert(netForceNorm(fQuad.forces) < 1e-12, `TS net force conservation failed at theta=${row.theta}`)
      assert(row.quad_net_force < 1e-12, `Rust net force conservation failed at theta=${row.theta}`)
      assert(fQuad.maxM2lPairAsymmetry < 1e-14, `TS M2L pair asymmetry >= 1e-14 at theta=${row.theta}`)
      assert(row.max_m2l_pair_asymmetry < 1e-14, `Rust M2L pair asymmetry >= 1e-14 at theta=${row.theta}`)
      assert(row.theta0_rel_err < 1e-13, `Rust theta=0 exact check failed`)
    }
    assert(
      rows256[0]!.quad_rel_err > rows256[1]!.quad_rel_err &&
        rows256[1]!.quad_rel_err > rows256[2]!.quad_rel_err,
      'Quadrupole error must strictly decrease as theta shrinks (0.75 -> 0.55 -> 0.40)',
    )
    assert(rows256[1]!.quad_over_mono_gain > 4.5, `Expected >4.5x quad/mono gain at theta=0.55`)
    assert(rows256[2]!.quad_over_mono_gain > 9.0, `Expected >9x quad/mono gain at theta=0.40`)

    const scaling = payload.fmm_octree.scaling
    const lastSc = scaling[scaling.length - 1]!
    assert(lastSc.net_force < 1e-12, `Largest scaling net force >= 1e-12: ${lastSc.net_force}`)
    assert(
      lastSc.max_m2l_pair_asymmetry < 1e-14,
      `Largest scaling M2L pair asymmetry >= 1e-14: ${lastSc.max_m2l_pair_asymmetry}`,
    )
    if (!ALLOW_SMOKE) {
      assert(lastSc.n === 4096, `Expected N=4096 in full mode (got ${lastSc.n})`)
      assert(lastSc.speedup > 5.0, `Expected speedup_4096 > 5.0x (got ${lastSc.speedup.toFixed(2)}x)`)
      const rows1024 = payload.fmm_octree.accuracy.filter((r) => r.n === 1024)
      assert(rows1024.length === 3, 'Expected 3 theta rows for N=1024 in full mode')
      assert(rows1024[2]!.quad_over_mono_gain > 10.0, 'Expected >10x quad/mono gain at N=1024 theta=0.40')
      assert(rows1024[2]!.quad_rel_err < 0.01, 'Expected <1% quad error at N=1024 theta=0.40')
    }
    return `N=256 TS-Rust <1e-10 parity, max N=${lastSc.n} speedup=${lastSc.speedup.toFixed(2)}x, |sum F|=${lastSc.net_force.toExponential(2)}, M2L asym=${lastSc.max_m2l_pair_asymmetry.toExponential(2)}`
  })

  // Gate 4: Rung 3A Bit-exact reversible integer lifting-Verlet
  await runGate('G04', 'Rung 3A bit-exact 2,048-atom integer lifting-Verlet reversibility', () => {
    const rev = payload.reversible_crystal
    assert(rev.n_atoms === 2048, `Expected 2048 atoms (got ${rev.n_atoms})`)
    assert(rev.max_pos_return_err === 0, `Rust pos return err != 0: ${rev.max_pos_return_err}`)
    assert(rev.max_vel_return_err === 0, `Rust vel return err != 0: ${rev.max_vel_return_err}`)
    assert(rev.max_momentum_drift === 0, `Rust momentum drift != 0: ${rev.max_momentum_drift}`)
    assert(rev.damped_max_pos_return_err > 100_000, 'Damped negative control must fail reversibility strongly')
    assert(rev.damped_max_vel_return_err > 100_000, 'Damped negative control vel must fail strongly')
    assert(rev.rel_energy_ripple < 0.01, `Synchronized symplectic energy ripple >= 1%: ${rev.rel_energy_ripple}`)
    assert(
      rev.wavefront_speed_100 > 1.5 && rev.wavefront_speed_110 > 1.2 && rev.wavefront_speed_111 > 1.2,
      `Pre-wrap wavefront speeds out of acoustic band: ${rev.wavefront_speed_100}/${rev.wavefront_speed_110}/${rev.wavefront_speed_111}`,
    )
    assert(rev.wavefront_anisotropy < 0.6, `Wavefront anisotropy too large: ${rev.wavefront_anisotropy}`)

    const tsRev = runIntegerLiftingVerletParity(morseTs, { lCells: 4, steps: 20 })
    assert(tsRev.maxPosReturnErr === 0n, `TS pos return err != 0n: ${tsRev.maxPosReturnErr}`)
    assert(tsRev.maxVelReturnErr === 0n, `TS vel return err != 0n: ${tsRev.maxVelReturnErr}`)
    assert(tsRev.maxMomentumDrift === 0n, `TS momentum drift != 0n: ${tsRev.maxMomentumDrift}`)
    return `Rust 2,048x6=12,288 coords 0-bit drift (T=${rev.steps}), ripple=${(rev.rel_energy_ripple * 100).toFixed(2)}%, c_L=[${rev.wavefront_speed_100.toFixed(2)},${rev.wavefront_speed_110.toFixed(2)},${rev.wavefront_speed_111.toFixed(2)}], TS 256-atom 0-bit parity`
  })

  // Gate 5: Rung 3B Born-Huang elasticity TS-Rust parity
  await runGate('G05', 'Rung 3B Born-Huang elasticity D4-FCC vs Z3-SC parity', () => {
    const elTs = computeElasticityD4VsZ3(morseTs)
    const el = payload.elasticity
    assertClose(elTs.d4C11, el.d4_c11, 1e-10, 'd4_c11')
    assertClose(elTs.d4C11Shell1, el.d4_c11_shell1, 1e-10, 'd4_c11_shell1')
    assertClose(elTs.d4C11Shell2, el.d4_c11_shell2, 1e-10, 'd4_c11_shell2')
    assertClose(elTs.d4C12, el.d4_c12, 1e-10, 'd4_c12')
    assertClose(elTs.d4C44, el.d4_c44, 1e-10, 'd4_c44')
    assertClose(elTs.d4ZenerAnisotropy, el.d4_zener_anisotropy, 1e-10, 'd4_zener_anisotropy')
    assertClose(elTs.d4Cl100, el.d4_cl_100, 1e-10, 'd4_cl_100')
    assertClose(elTs.d4Cl110, el.d4_cl_110, 1e-10, 'd4_cl_110')
    assertClose(elTs.d4Cl111, el.d4_cl_111, 1e-10, 'd4_cl_111')
    assertClose(elTs.d4ClAnisotropy, el.d4_cl_anisotropy, 1e-10, 'd4_cl_anisotropy')
    assertClose(elTs.z3ASc, el.z3_a_sc, 1e-10, 'z3_a_sc')
    assertClose(elTs.z3FullRcutC11, el.z3_full_rcut_c11, 1e-10, 'z3_full_rcut_c11')
    assertClose(elTs.z3FullRcutC12, el.z3_full_rcut_c12, 1e-10, 'z3_full_rcut_c12')
    assertClose(elTs.z3FullRcutC44, el.z3_full_rcut_c44, 1e-10, 'z3_full_rcut_c44')
    assertClose(elTs.z3C11, el.z3_c11, 1e-10, 'z3_c11')
    assertClose(elTs.z3ClAnisotropy, el.z3_cl_anisotropy, 1e-10, 'z3_cl_anisotropy')
    assertClose(elTs.elasticIsotropyGain, el.elastic_isotropy_gain, 1e-10, 'elastic_isotropy_gain')
    assert(el.d4_born_stable === true, 'D4-FCC must be Born-stable')
    assert(el.z3_born_stable === false, 'Z3-SC 6-NN control must be Born shear-unstable (C44=0)')
    assert(el.z3_full_rcut_born_stable === false && el.z3_full_rcut_c44 < 0, 'Z3-SC full-r_cut must be Born shear-unstable (C44<0)')
    assert(el.elastic_isotropy_gain > 2.0, `Expected elastic_isotropy_gain > 2.0 (got ${el.elastic_isotropy_gain})`)
    return `TS-Rust <1e-10 parity, D4 Born-stable (C44=${el.d4_c44.toFixed(4)}, A=${el.d4_zener_anisotropy.toFixed(3)}) vs Z3 unstable (full-rcut C44=${el.z3_full_rcut_c44.toFixed(3)}, 6-NN C44=0), iso_gain=${el.elastic_isotropy_gain.toFixed(2)}x`
  })

  // Gate 6: Rung 3C Solid-to-liquid melting transition
  await runGate('G06', 'Rung 3C solid-to-liquid g(r) and Lindemann melting transition', () => {
    const pt = payload.phase_transition
    assert(pt.n_atoms === 2048, `Expected 2048 atoms in melting run (got ${pt.n_atoms})`)
    assert(pt.lindemann_solid < 0.08, `Solid Lindemann too high: ${pt.lindemann_solid}`)
    assert(pt.lindemann_liquid > 0.22, `Liquid Lindemann too low: ${pt.lindemann_liquid}`)
    assert(pt.lindemann_ratio > 12.0, `Lindemann jump ratio too small: ${pt.lindemann_ratio}`)
    assert(pt.g_peak_solid > 4.0, `Solid g(r) peak too low: ${pt.g_peak_solid}`)
    assert(pt.g_peak_liquid < 0.5 * pt.g_peak_solid, 'Liquid g(r) peak must drop by >2x')
    for (let i = 0; i < pt.g_r_centers.length; i += 1) {
      if (pt.g_r_centers[i]! < 0.65) {
        assert(pt.g_r_liquid[i]! === 0.0, `Pauli core violation in liquid at r=${pt.g_r_centers[i]}`)
      }
    }
    const tsMelt = runMiniSolidLiquidParity(morseTs)
    assert(tsMelt.lindemannSolid < 0.08 && tsMelt.lindemannLiquid > 0.18, 'TS mini melting parity failed')
    assert(tsMelt.gPeakSolid > 4.0 && tsMelt.gPeakLiquid < 0.5 * tsMelt.gPeakSolid, 'TS mini g(r) drop failed')
    return `Rust 2,048-atom Lindemann ${pt.lindemann_solid.toFixed(4)} -> ${pt.lindemann_liquid.toFixed(3)} (${pt.lindemann_ratio.toFixed(1)}x), g_peak ${pt.g_peak_solid.toFixed(2)} -> ${pt.g_peak_liquid.toFixed(2)}`
  })

  // Gate 7: Rung 3D Vacancy + 18-port hyperbolic bulk heat sink vs equal-coupling short cavity vs disconnected box
  await runGate('G07', 'Rung 3D vacancy and 18-port hyperbolic bulk heat sink conservation', () => {
    const sk = payload.bulk_heat_sink
    assert(sk.n_atoms_with_vacancy === 2047, `Expected 2047 atoms with vacancy (got ${sk.n_atoms_with_vacancy})`)
    assert(sk.bulk_branching === 18, `Expected bulk_branching=18 (got ${sk.bulk_branching})`)
    assert(sk.vacancy_neighbor_relax > 0.005, `Expected measurable vacancy relaxation`)
    assert(
      sk.boundary_atoms_fraction > 0.25 && sk.boundary_atoms_fraction < 0.36,
      `Boundary surface shell fraction out of [25%, 36%]: ${(sk.boundary_atoms_fraction * 100).toFixed(2)}%`,
    )
    assert(sk.t_revival_cavity < 15.0 && sk.t_revival_cavity < sk.steps, `Short cavity must revive well before steps`)
    assert(sk.t_revival_bulk > sk.steps, `Deep bulk must not revive before steps`)
    assert(sk.max_energy_err_bulk < 1e-12, `Bulk total energy err >= 1e-12: ${sk.max_energy_err_bulk}`)
    assert(sk.max_energy_err_cavity < 1e-12, `Cavity total energy err >= 1e-12: ${sk.max_energy_err_cavity}`)
    assert(sk.max_energy_err_box < 1e-12, `Box total energy err >= 1e-12: ${sk.max_energy_err_box}`)
    const minCoolingVsCav = ALLOW_SMOKE ? 1.3 : 2.0
    assert(
      sk.cooling_vs_short_cavity_ratio > minCoolingVsCav,
      `Cooling vs equal-coupling short cavity ${sk.cooling_vs_short_cavity_ratio} <= ${minCoolingVsCav}`,
    )
    assert(
      sk.cooling_vs_box_ratio > 3.0,
      `Cooling vs disconnected box ${sk.cooling_vs_box_ratio} <= 3.0`,
    )
    assert(sk.bulk_absorbed_fraction > 0.65, `Bulk absorbed fraction too low: ${sk.bulk_absorbed_fraction}`)

    const tsSink = runMiniBulkSinkParity()
    assert(tsSink.maxEnergyErr < 1e-12, `TS Crank-Nicolson energy err >= 1e-12: ${tsSink.maxEnergyErr}`)
    assert(tsSink.maxEnergyErrCavity < 1e-12, `TS short-cavity energy err >= 1e-12: ${tsSink.maxEnergyErrCavity}`)
    assert(tsSink.coolingVsCavityRatio > 2.0, `TS mini bulk vs cavity ratio <= 2.0: ${tsSink.coolingVsCavityRatio}`)
    assert(tsSink.coolingRatio > 5.0, `TS mini bulk vs box ratio <= 5.0: ${tsSink.coolingRatio}`)
    return `surface=${sk.boundary_atoms_count}/${sk.n_atoms_with_vacancy} (${(sk.boundary_atoms_fraction * 100).toFixed(1)}%), max|dE|=${sk.max_energy_err_bulk.toExponential(2)}, cooling=${sk.cooling_vs_short_cavity_ratio.toFixed(2)}x cav / ${sk.cooling_vs_box_ratio.toFixed(2)}x box, absorbed=${(sk.bulk_absorbed_fraction * 100).toFixed(1)}%`
  })

  // Gate 8: Honest Tier B epistemic ledger audit
  await runGate('G08', 'Epistemic ledger and EFFECTIVE_INTERATOMIC_BRIDGE provenance', () => {
    assert(payload.provenance === 'EFFECTIVE_INTERATOMIC_BRIDGE', `Unexpected provenance: ${payload.provenance}`)
    assert(payload.direct_planck_tick_simulation === false, 'direct_planck_tick_simulation must be false')
    assert(payload.planck_to_bohr_site_ceiling === '3.51e76', 'Planck-to-Bohr ceiling mismatch')
    const led = payload.epistemic_ledger
    assert(led.ab_initio_planck_tick_many_atom_simulation === false, 'ab_initio flag must be false')
    assert(led.continuum_thermodynamic_melting_derived_from_u_star === false, 'u_star melting flag must be false')
    assert(led.direct_planck_tick_simulation === false, 'ledger direct_planck_tick_simulation must be false')
    assert(led.qcd_confinement_seam_certified === false, 'qcd seam flag must be false')
    assert(led.bit_exact_integer_lifting_reversibility_proven === true, 'reversibility flag must be true')
    assert(led.effective_interatomic_bridge_from_d4_h2 === true, 'bridge flag must be true')
    assert(led.exact_newton_third_law_fmm_conservation === true, 'newton 3rd law flag must be true')
    assert(led.hyperbolic_18_port_bulk_sink_energy_conserved === true, 'bulk sink flag must be true')
    return 'Tier B bridge flagged honestly, all 4 Tier C open flags strictly false'
  })

  // Gate 9: Zero-CDN 3D visualizer HTML & FNV-1a snapshot integrity
  await runGate('G09', 'Zero-CDN 3D visualizer HTML, JS syntax, and FNV-1a snapshot match', () => {
    const htmlPath = resolve(ROOT, 'view/multiscale-many-atom-d4-playground.html')
    assert(existsSync(htmlPath), 'Missing view/multiscale-many-atom-d4-playground.html')
    const html = readFileSync(htmlPath, 'utf8')
    const bytes = Buffer.byteLength(html, 'utf8')
    assert(bytes < 250_000, `Visualizer HTML exceeds 250 KB budget (${bytes} bytes)`)
    assert(!/https?:\/\//i.test(html), 'Visualizer HTML must have ZERO external HTTP/HTTPS CDN URLs')
    assert(!html.includes('`'), 'Visualizer HTML must have ZERO raw markdown backticks')
    assert(!html.includes('\u2014'), 'Visualizer HTML must have ZERO em-dashes')
    assert(!html.includes('2,199,361'), 'Visualizer HTML must not hardcode damped fail readout')
    assert(html.includes('syncCanvasDpr'), 'Visualizer HTML must implement HiDPI devicePixelRatio scaling')

    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/)
    assert(scriptMatch !== null, 'Missing inline <script> block in visualizer HTML')
    const scriptBody = scriptMatch![1]!
    new vm.Script(scriptBody)

    const dataMatch = scriptBody.match(/const MMAC_DATA = (\{[\s\S]*?\});\n/)
    assert(dataMatch !== null, 'Missing embedded MMAC_DATA JSON payload in visualizer HTML')
    const embedded = JSON.parse(dataMatch![1]!) as ManyAtomRustPayload

    const sFull = fullPayload.visualizer_snapshots
    const sEmb = embedded.visualizer_snapshots
    const hCrystal = fnv1a64Hex(base64ToBytes(sEmb.crystal_frames_b64))
    const hSink = fnv1a64Hex(base64ToBytes(sEmb.sink_frames_b64))
    const hLiquid = fnv1a64Hex(base64ToBytes(sEmb.liquid_frame_b64))
    const hCluster = fnv1a64Hex(base64ToBytes(sEmb.cluster_b64))

    assert(hCrystal === sEmb.crystal_frames_fnv1a && hCrystal === sFull.crystal_frames_fnv1a, 'crystal_frames FNV-1a mismatch')
    assert(hSink === sEmb.sink_frames_fnv1a && hSink === sFull.sink_frames_fnv1a, 'sink_frames FNV-1a mismatch')
    assert(hLiquid === sEmb.liquid_frame_fnv1a && hLiquid === sFull.liquid_frame_fnv1a, 'liquid_frame FNV-1a mismatch')
    assert(hCluster === sEmb.cluster_fnv1a && hCluster === sFull.cluster_fnv1a, 'cluster FNV-1a mismatch')

    const maskBytes = base64ToBytes(sEmb.sink_boundary_mask_b64)
    let maskPop = 0
    for (let i = 0; i < sEmb.sink_n; i += 1) {
      if ((maskBytes[i >> 3]! & (1 << (i & 7))) !== 0) maskPop += 1
    }
    assert(
      maskPop === fullPayload.bulk_heat_sink.boundary_atoms_count,
      `sink_boundary_mask popcount (${maskPop}) != boundary_atoms_count (${fullPayload.bulk_heat_sink.boundary_atoms_count})`,
    )
    assert(sEmb.octree_boxes.length >= 25, `Expected >=25 octree wireframe boxes (got ${sEmb.octree_boxes.length})`)
    return `${(bytes / 1024).toFixed(1)} KB (<250 KB), 0 CDN URLs, vm.Script valid, 4/4 FNV-1a verified (${hCrystal.slice(0, 8)}/${hSink.slice(0, 8)}/${hLiquid.slice(0, 8)}/${hCluster.slice(0, 8)}), mask=${maskPop}`
  })

  // Gate 10: 10/10 Live Perturbed-Computation Mutants (ZERO JSON string editing!)
  const { pos: posMut, charges: qMut } = buildFmmCluster(256, morseTs.aFcc)
  const directMut = solveDirectCoulomb(posMut, qMut)
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'drop_pauli_triplet_core',
      description: 'Zeroing MS1 Pauli triplet core collapses short-range hard wall V(0.5) and FCC spacing',
      run: () => {
        const mut = fitMorseFromMs1({ pauliCoreWeight: 0.0 })
        const [vRef] = evalMorseTapered(morseTs, 0.5)
        const [vMut] = evalMorseTapered(mut, 0.5)
        assertNumericMutantRejected(vMut, vRef, 1.0, 'M01 Pauli core V(0.5)')
      },
    },
    {
      id: 'M02',
      name: 'downgrade_d4_to_z3_anisotropy',
      description: 'Replacing D4 directional bond error with Z3 destroys 11.1x isotropy gain',
      run: () => {
        const mut = fitMorseFromMs1({ useZ3Anisotropy: true })
        assertMutantRejected(() => mut.anisoGainD4OverZ3 > 5.0, 'M02 D4 anisotropy gain')
      },
    },
    {
      id: 'M03',
      name: 'downgrade_fmm_quadrupole_to_monopole',
      description: 'Truncating FMM from order=2 to order=0 at theta=0.40 blows up force error by 10x',
      run: () => {
        const mut = solveFmm(posMut, qMut, 0.40, 0, 16)
        const err = relL2ForceErr(mut.forces, directMut)
        assertMutantRejected(() => err < 0.03, 'M03 quadrupole accuracy threshold')
      },
    },
    {
      id: 'M04',
      name: 'asymmetric_barnes_hut_breaks_third_law',
      description: 'Replacing symmetric dual-tree M2L with one-way particle-cell Barnes-Hut breaks Newton third law (|sum F| >> 1e-12)',
      run: () => {
        const mut = solveFmm(posMut, qMut, 0.55, 2, 16, { useAsymmetricBarnesHut: true })
        const net = netForceNorm(mut.forces)
        assertMutantRejected(() => net < 1e-12, 'M04 FMM net force conservation')
      },
    },
    {
      id: 'M05',
      name: 'flip_fmm_dipole_sign',
      description: 'Flipping Cartesian M2L dipole sign explodes force error vs exact O(N^2)',
      run: () => {
        const mut = solveFmm(posMut, qMut, 0.55, 2, 16, { flipDipoleSign: true })
        const err = relL2ForceErr(mut.forces, directMut)
        assertMutantRejected(() => err < 0.10, 'M05 FMM dipole sign check')
      },
    },
    {
      id: 'M06',
      name: 'damped_integer_lifting_verlet',
      description: 'Adding integer velocity damping destroys bit-exact 0-error time reversal',
      run: () => {
        const mut = runIntegerLiftingVerletParity(morseTs, { lCells: 4, steps: 20, damped: true })
        assertMutantRejected(() => mut.maxPosReturnErr === 0n && mut.maxVelReturnErr === 0n, 'M06 exact reversal')
      },
    },
    {
      id: 'M07',
      name: 'non_antisymmetric_pair_forces',
      description: 'Breaking pair force antisymmetry destroys exact 0 integer momentum drift',
      run: () => {
        const mut = runIntegerLiftingVerletParity(morseTs, { lCells: 4, steps: 12, breakAntisymmetry: true })
        assertMutantRejected(() => mut.maxMomentumDrift === 0n, 'M07 exact momentum conservation')
      },
    },
    {
      id: 'M08',
      name: 'z3_axial_neighbors_shear_collapse',
      description: 'Replacing D4-FCC coordination with Z3 6-axial bonds collapses Born shear stability (C44=0)',
      run: () => {
        const mut = computeElasticityD4VsZ3(morseTs, { useZ3NeighborsOnly: true })
        assertMutantRejected(() => mut.d4BornStable, 'M08 Born shear stability')
      },
    },
    {
      id: 'M09',
      name: 'zero_liquid_thermal_excitation',
      description: 'Zeroing thermal melt energy kills Lindemann jump and g(r) liquid peak collapse',
      run: () => {
        const mut = runMiniSolidLiquidParity(morseTs, { zeroLiquidExcitation: true })
        assertMutantRejected(
          () => mut.lindemannLiquid > 0.18 && mut.gPeakLiquid < 0.5 * mut.gPeakSolid,
          'M09 solid-to-liquid melting transition',
        )
      },
    },
    {
      id: 'M10',
      name: 'break_bulk_sink_unitarity_and_coupling',
      description: 'Breaking Crank-Nicolson unitarity or closing Givens coupling fails <1e-12 conservation and >5x cooling',
      run: () => {
        const mutUnitary = runMiniBulkSinkParity({ breakUnitary: true })
        assertMutantRejected(() => mutUnitary.maxEnergyErr < 1e-12, 'M10a Crank-Nicolson unitarity')
        const mutClosed = runMiniBulkSinkParity({ thetaRot: 0.0 })
        assertMutantRejected(() => mutClosed.coolingRatio > 5.0, 'M10b bulk cooling coupling')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G10', '10/10 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 10, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // Gate 11: Privacy/leak scan & resource budget (<4.5s wall, <256 MB RSS)
  await runGate('G11', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/MultiscaleManyAtomD4CrystalAndFMM.lean',
      'code/compute/physics/multiscale-many-atom-d4-rust/src/main.rs',
      'code/physics/multiscale-many-atom-d4-crystal-and-fmm.ts',
      'view/multiscale-many-atom-d4-playground.html',
      'note/multiscale-many-atom-d4-crystal-and-fmm.md',
    ]
    const leakRe = /\/Users\/|worktree|\.local\b|note\/project\//
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      if (!existsSync(abs)) continue
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      scanned += 1
    }
    const wallMs = performance.now() - t0All
    const rssMb = process.memoryUsage().rss / (1024 * 1024)
    assert(wallMs < 4500, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 4500 ms budget`)
    assert(rssMb < 256, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB budget`)
    return `${scanned} owned files leak-free, wall=${wallMs.toFixed(1)} ms (<4500 ms), RSS=${rssMb.toFixed(1)} MB (<256 MB)`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'multiscale-many-atom-d4-crystal-and-fmm',
          mode: payload.mode,
          passed: failed.length === 0,
          gates_passed: gates.length - failed.length,
          gates_total: gates.length,
          mutants: mutantSummary,
          wall_ms: wallMs,
          rss_mb: rssMb,
          gates,
        },
        null,
        2,
      ),
    )
  } else {
    console.log(`\n=== multiscale-many-atom-d4-crystal-and-fmm (${payload.mode}) ===`)
    for (const g of gates) {
      console.log(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.id} ${g.name} (${g.ms} ms) | ${g.detail}`)
    }
    console.log(
      `\nSummary: ${gates.length - failed.length}/${gates.length} gates passed | ${mutantSummary.killed}/${mutantSummary.total} mutants killed | ${wallMs} ms | ${rssMb} MB RSS`,
    )
  }

  if (failed.length > 0) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
