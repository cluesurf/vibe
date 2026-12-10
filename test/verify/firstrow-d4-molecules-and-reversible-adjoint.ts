#!/usr/bin/env tsx
// Fail-closed verifier for firstrow-d4-molecules-and-reversible-adjoint (Module 5)
// Supports --json and --allow-smoke. Runs 10/10 live perturbed-computation mutants.

import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  computeFourthOrderEgT2gSplitting,
  discreteDipoleTensorTs,
  evaluateCh4TetrahedralGeometryTs,
  exactCoupledDispersionEdTs,
  fitLogLogSlopeTs,
  phaseVelocityRatioTs,
  pt2DispersionTs,
  runReversibleWaveAdjointParityTs,
  type FirstRowAdjointRustPayload,
} from '../../code/compute/physics/firstrow-d4-molecules-and-reversible-adjoint'
import {
  assertMutantRejected,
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
  const rustDir = resolve(ROOT, 'code/compute/physics/firstrow-d4-molecules-and-reversible-adjoint-rust')
  const fullPath = resolve(rustDir, 'results-full.json')
  const smokePath = resolve(rustDir, 'results-smoke.json')
  const targetPath = ALLOW_SMOKE ? smokePath : fullPath

  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as FirstRowAdjointRustPayload

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/FirstRowD4MoleculesVacuumDispersionAndReversibleAdjoint.lean')
    assert(existsSync(leanPath), `Missing Lean proof file: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Top /-! ... -/ must close within first 60 lines (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove: on same line')

    const requiredThms = [
      'thm_frdm_d4_3d_harmonic_eg_t2g_fourth_order_isotropy_vs_z3',
      'thm_frdm_first_row_pauli_aufbau_and_molecular_geometry',
      'thm_frdm_casimir_polder_dipole_tensor_r6_scaling',
      'thm_frdm_reversible_lifting_wave_o1_memory_exact_recovery',
      'thm_frdm_exact_discrete_adjoint_gradient_identity',
    ]
    for (const thm of requiredThms) {
      assert(src.includes(`theorem ${thm}`), `Missing headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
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
    return `5/5 thm_frdm_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Pillar 1A First-Row Periodic Table (H..Ne) symmetry-classified Aufbau, SCF < 1e-4, & provenance
  await runGate('G02', 'Pillar 1A first-row periodic table (H..Ne) symmetry-classified KS-LDA and 3d isotropy parity', () => {
    const fm = payload.first_row_and_molecules
    assert(
      fm.atomic_potential_model === 'SOFT_CORE_ERF_COULOMB_COARSE_GRID_KS_LDA',
      `Unexpected atomic_potential_model: ${fm.atomic_potential_model}`,
    )
    assert(
      fm.molecular_potential_model === 'LOCAL_VALENCE_PSEUDOPOTENTIAL_COARSE_GRID_KS_LDA',
      `Unexpected molecular_potential_model: ${fm.molecular_potential_model}`,
    )
    assert(fm.atomic_r_c > 0 && fm.atomic_ng % 2 === 1 && fm.atomic_h > 0, 'Invalid atomic provenance metadata')
    assert(fm.molecular_ng % 2 === 1 && fm.molecular_h > 0, 'Invalid molecular provenance metadata')

    const pt = fm.periodic_table
    assert(pt.length === 10, `Expected 10 first-row elements (got ${pt.length})`)
    const expectedSyms = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne']
    for (let i = 0; i < 10; i += 1) {
      const r = pt[i]!
      assert(r.symbol === expectedSyms[i] && r.z === i + 1, `Element mismatch at ${i}`)
      assert(Number.isFinite(r.e_tot_d4) && r.e_tot_d4 < 0, `${r.symbol} must be bound`)
      assert(r.scf_residual_d4 < 1e-4, `${r.symbol} SCF residual >= 1e-4: ${r.scf_residual_d4}`)
      assert(r.parity_1s_d4 > 0.99, `${r.symbol} 1s parity not +1: ${r.parity_1s_d4}`)
      assert(r.parity_2s_d4 > 0.99, `${r.symbol} 2s parity not +1: ${r.parity_2s_d4}`)
      assert(r.parity_2p_d4 < -0.99, `${r.symbol} 2p parity not -1: ${r.parity_2p_d4}`)
      assert(r.origin_abs_2s_d4 > 1e-2, `${r.symbol} 2s must have nonzero s-wave origin amplitude: ${r.origin_abs_2s_d4}`)
      assert(r.origin_abs_2p_max_d4 < 1e-9, `${r.symbol} 2p must vanish at origin: ${r.origin_abs_2p_max_d4}`)
      if (i > 0) {
        assert(
          r.e_tot_d4 < pt[i - 1]!.e_tot_d4,
          `Monotonic binding violated at ${r.symbol}: ${r.e_tot_d4} >= ${pt[i - 1]!.e_tot_d4}`,
        )
      }
      if (r.z >= 3) {
        assert(
          r.eps_1s_d4 < r.eps_2s_d4 && r.eps_2s_d4 < r.eps_2p_d4,
          `Symmetry-classified Aufbau ordering (1s < 2s < 2p) violated for ${r.symbol}: ${r.eps_1s_d4}, ${r.eps_2s_d4}, ${r.eps_2p_d4}`,
        )
      }
    }
    // Verify genuine 2s occupancy on Li (2s^1) and Be (2s^2)
    assert(pt[2]!.occ_2s_d4 > 0.95 && pt[2]!.occ_2p_total_d4 < 0.05, `Li must occupy 2s^1 (got occ_2s=${pt[2]!.occ_2s_d4})`)
    assert(pt[3]!.occ_2s_d4 > 1.95 && pt[3]!.occ_2p_total_d4 < 0.05, `Be must occupy 2s^2 (got occ_2s=${pt[3]!.occ_2s_d4})`)

    const splitD4 = computeFourthOrderEgT2gSplitting('d4')
    const splitZ3 = computeFourthOrderEgT2gSplitting('z3')
    const splitFcc = computeFourthOrderEgT2gSplitting('fcc12')
    assert(splitD4 === 0, `D4 4th-order eg-t2g splitting must be exact 0 (got ${splitD4})`)
    assert(splitZ3 === 2, `Z3 4th-order eg-t2g splitting must be 2 (got ${splitZ3})`)
    assert(splitFcc === 4, `FCC12 4th-order eg-t2g splitting must be 4 (got ${splitFcc})`)
    const maxScfRes = Math.max(...pt.map((r) => r.scf_residual_d4))
    return `10/10 H..Ne parity-classified (1s/2s P=+1, 2p P=-1), Li..Ne 2s<2p (Li occ_2s=${pt[2]!.occ_2s_d4.toFixed(4)}, Be=${pt[3]!.occ_2s_d4.toFixed(4)}), max SCF res=${maxScfRes.toExponential(2)} (<1e-4)`
  })

  // Gate 3: Pillar 1A Same-Parity 3-Resolution Asymptotic Convergence Ladder (O(h^4) vs O(h^2))
  await runGate('G03', 'Pillar 1A same-parity 3-resolution asymptotic O(h^4) vs O(h^2) ladder', () => {
    const fm = payload.first_row_and_molecules
    const lad = fm.convergence_ladder
    assert(lad.length === 3, `Expected 3 ladder resolutions (got ${lad.length})`)
    for (const r of lad) {
      assert(r.ng % 2 === 1, `Ladder grid ng=${r.ng} must be odd for same-parity center alignment`)
    }
    assert(lad[0]!.h > lad[1]!.h && lad[1]!.h > lad[2]!.h, 'Ladder h must strictly decrease')
    assert(
      lad[0]!.gain_3d_d4_over_z3 < lad[1]!.gain_3d_d4_over_z3 &&
        lad[1]!.gain_3d_d4_over_z3 < lad[2]!.gain_3d_d4_over_z3,
      `3d D4/Z3 gain must grow monotonically: ${lad.map((r) => r.gain_3d_d4_over_z3).join(', ')}`,
    )
    assert(
      lad[0]!.gain_2p_d4_over_z3 < lad[1]!.gain_2p_d4_over_z3 &&
        lad[1]!.gain_2p_d4_over_z3 < lad[2]!.gain_2p_d4_over_z3,
      `2p D4/Z3 gain must grow monotonically: ${lad.map((r) => r.gain_2p_d4_over_z3).join(', ')}`,
    )
    const finest = lad[2]!
    assert(finest.gain_3d_d4_over_z3 > 40.0, `Finest 3d D4/Z3 gain <= 40x: ${finest.gain_3d_d4_over_z3}`)
    assert(finest.gain_2p_d4_over_z3 > 40.0, `Finest 2p D4/Z3 gain <= 40x: ${finest.gain_2p_d4_over_z3}`)
    if (!ALLOW_SMOKE) {
      assert(
        fm.slope_3d_d4 >= 3.5 && fm.slope_3d_d4 <= 4.8 && fm.slope_3d_d4_12 >= 3.5 && fm.slope_3d_d4_12 <= 4.8,
        `D4 3d asymptotic slope out of [3.5, 4.8]: OLS=${fm.slope_3d_d4}, loc12=${fm.slope_3d_d4_12}`,
      )
      assert(
        fm.slope_3d_z3 >= 1.7 && fm.slope_3d_z3 <= 2.5 && fm.slope_3d_z3_12 >= 1.7 && fm.slope_3d_z3_12 <= 2.5,
        `Z3 3d asymptotic slope out of [1.7, 2.5]: OLS=${fm.slope_3d_z3}, loc12=${fm.slope_3d_z3_12}`,
      )
      assert(
        fm.slope_2p_d4 >= 3.5 && fm.slope_2p_d4 <= 4.8 && fm.slope_2p_d4_12 >= 3.5 && fm.slope_2p_d4_12 <= 4.8,
        `D4 2p asymptotic slope out of [3.5, 4.8]: OLS=${fm.slope_2p_d4}, loc12=${fm.slope_2p_d4_12}`,
      )
      assert(
        fm.slope_2p_z3 >= 1.7 && fm.slope_2p_z3 <= 2.5 && fm.slope_2p_z3_12 >= 1.7 && fm.slope_2p_z3_12 <= 2.5,
        `Z3 2p asymptotic slope out of [1.7, 2.5]: OLS=${fm.slope_2p_z3}, loc12=${fm.slope_2p_z3_12}`,
      )
    } else {
      assert(fm.slope_3d_d4_12 >= 3.5 && fm.slope_3d_d4_12 <= 4.9, `Smoke D4 3d loc12 out of asymptotic band: ${fm.slope_3d_d4_12}`)
      assert(fm.slope_3d_z3_12 >= 1.7 && fm.slope_3d_z3_12 <= 2.5, `Smoke Z3 3d loc12 out of asymptotic band: ${fm.slope_3d_z3_12}`)
    }
    return `3d OLS D4=${fm.slope_3d_d4.toFixed(2)} (loc ${fm.slope_3d_d4_01.toFixed(2)},${fm.slope_3d_d4_12.toFixed(2)}) vs Z3=${fm.slope_3d_z3.toFixed(2)} (gains ${lad.map((r) => `${r.gain_3d_d4_over_z3.toFixed(1)}x`).join('->')}); 2p OLS D4=${fm.slope_2p_d4.toFixed(2)} vs Z3=${fm.slope_2p_z3.toFixed(2)} (finest ${finest.gain_2p_d4_over_z3.toFixed(1)}x)`
  })

  // Gate 4: Pillar 1B Polyatomic H2O (104.5 deg bend) & CH4 (109.47 deg tet) rotational invariance
  await runGate('G04', 'Pillar 1B polyatomic H2O bend, CH4 tetrahedral symmetry, and 30/45 deg rotational invariance', () => {
    const { h2o, ch4 } = payload.first_row_and_molecules
    assert(
      h2o.theta_eq_0deg_d4 >= 92.0 && h2o.theta_eq_0deg_d4 <= 122.0,
      `H2O equilibrium bend out of bent window [92, 122] deg: ${h2o.theta_eq_0deg_d4}`,
    )
    assert(h2o.bend_barrier_d4 > 0.01, `H2O must have positive bend-to-linear barrier: ${h2o.bend_barrier_d4}`)
    assert(h2o.rot_gain_d4_over_z3 > 1.5, `H2O D4 rotational energy gain <= 1.5x: ${h2o.rot_gain_d4_over_z3}`)
    assert(
      h2o.rot_angle_drift_d4 <= h2o.rot_angle_drift_z3,
      `H2O D4 angle drift (${h2o.rot_angle_drift_d4}) > Z3 (${h2o.rot_angle_drift_z3})`,
    )
    assert(ch4.tet_advantage_d4 > 0.02, `CH4 tetrahedral must beat square-planar: ${ch4.tet_advantage_d4}`)
    assert(ch4.rot_gain_d4_over_z3 > 2.0, `CH4 D4 rotational energy gain <= 2.0x: ${ch4.rot_gain_d4_over_z3}`)
    return `H2O theta_eq=${h2o.theta_eq_0deg_d4.toFixed(2)} deg (barrier=${h2o.bend_barrier_d4.toFixed(4)}, rot_gain=${h2o.rot_gain_d4_over_z3.toFixed(1)}x, ang_drift D4=${h2o.rot_angle_drift_d4.toFixed(2)} vs Z3=${h2o.rot_angle_drift_z3.toFixed(2)} deg); CH4 tet_adv=${ch4.tet_advantage_d4.toFixed(4)}, rot_gain=${ch4.rot_gain_d4_over_z3.toFixed(1)}x`
  })

  // Gate 5: Pillar 2 U_* Vacuum Dispersion / Casimir-Polder 1/R^6 EFT Scaling + TS-Rust Parity
  await runGate('G05', 'Pillar 2 Casimir-Polder 1/R^6 discrete-horosphere EFT scaling and TS-Rust parity', () => {
    const vd = payload.vacuum_dispersion
    assert(vd.provenance === 'DISCRETE_HOROSPHERE_DIPOLE_EFT', `Unexpected dispersion provenance: ${vd.provenance}`)
    assert(vd.bare_zero_link_u0_derived === false, 'bare_zero_link_u0_derived must be candidly false')
    assert(Math.abs(vd.log_log_slope_100_d4 + 6.0) < 0.12, `D4 [100] slope not ~ -6: ${vd.log_log_slope_100_d4}`)
    assert(Math.abs(vd.log_log_slope_111_d4 + 6.0) < 0.12, `D4 [111] slope not ~ -6: ${vd.log_log_slope_111_d4}`)
    assert(vd.max_uncoupled_control_abs === 0.0, `Uncoupled negative control nonzero: ${vd.max_uncoupled_control_abs}`)
    assert(vd.directional_isotropy_gain_d4_over_z3 > 2.5, `D4 C6 isotropy gain <= 2.5x: ${vd.directional_isotropy_gain_d4_over_z3}`)
    assert(vd.max_ed_vs_pt2_rel_diff < 0.01, `ED vs PT2 discrepancy too large: ${vd.max_ed_vs_pt2_rel_diff}`)

    // Independent TS-Rust exact parity on representative [100] and [111] vectors
    const r0 = vd.rows_100[0]!
    const tD4 = discreteDipoleTensorTs('d4', vd.m_bz, r0.r_vec)
    const deEdTs = exactCoupledDispersionEdTs(vd.omega_1s_2p, vd.dipole_1s_2px, tD4)
    const dePt2Ts = pt2DispersionTs(vd.omega_1s_2p, vd.dipole_1s_2px, tD4)
    const deCtrlTs = exactCoupledDispersionEdTs(vd.omega_1s_2p, 0.0, tD4)
    assertClose(deEdTs, r0.de_ed_d4, 1e-11, 'TS-Rust [100] de_ed_d4')
    assertClose(dePt2Ts, r0.de_pt2_d4, 1e-11, 'TS-Rust [100] de_pt2_d4')
    assert(deCtrlTs === 0, `TS uncoupled control must be 0 (got ${deCtrlTs})`)

    const r1 = vd.rows_111[0]!
    const tD4111 = discreteDipoleTensorTs('d4', vd.m_bz, r1.r_vec)
    const deEd111Ts = exactCoupledDispersionEdTs(vd.omega_1s_2p, vd.dipole_1s_2px, tD4111)
    assertClose(deEd111Ts, r1.de_ed_d4, 1e-11, 'TS-Rust [111] de_ed_d4')

    const slopeCheck = fitLogLogSlopeTs(
      vd.rows_100.map((r) => r.r_mag),
      vd.rows_100.map((r) => r.de_ed_d4),
    )
    assertClose(slopeCheck, vd.log_log_slope_100_d4, 1e-11, 'log-log slope parity')
    return `TS-Rust <1e-11 parity, slope[100]=${vd.log_log_slope_100_d4.toFixed(4)}, slope[111]=${vd.log_log_slope_111_d4.toFixed(4)}, ctrl=0, C6 iso gain=${vd.directional_isotropy_gain_d4_over_z3.toFixed(2)}x`
  })

  // Gate 6: Pillar 3 O(1)-Memory Exact-Reversible D4 Wave Backpropagation & Adjoint Gradient Parity
  await runGate('G06', 'Pillar 3 O(1)-memory bit-exact reversible D4 wave adjoint and FD verification', () => {
    const rw = payload.reversible_adjoint_wave
    const expectedHorizons = ALLOW_SMOKE ? [64, 128] : [64, 128, 256, 512]
    assert(rw.horizons.length === expectedHorizons.length, `Unexpected horizon count: ${rw.horizons.length}`)
    const baseBytes = rw.horizons[0]!.o1_state_bytes
    for (let i = 0; i < rw.horizons.length; i += 1) {
      const h = rw.horizons[i]!
      assert(h.steps === expectedHorizons[i], `Horizon mismatch at ${i}`)
      assert(h.o1_state_bytes === baseBytes, `O(1) state bytes must remain strictly constant across T`)
      assert(h.o1_max_u_bit_drift === 0 && h.o1_max_v_bit_drift === 0, `Non-zero bit drift at T=${h.steps}`)
      assert(h.damped_ctrl_max_u_bit_drift > 1e8, `Damped negative control must fail strongly at T=${h.steps}`)
      assert(h.grad_rel_err_o1_vs_full < 1e-6, `O(1) vs full gradient error >= 1e-6 at T=${h.steps}: ${h.grad_rel_err_o1_vs_full}`)
      assert(h.grad_rel_err_revolve_vs_full < 1e-12, `Revolve vs full gradient error >= 1e-12 at T=${h.steps}`)
    }
    const last = rw.horizons[rw.horizons.length - 1]!
    assert(rw.fd_rel_err_o1_vs_fd < 1e-6, `Rust O(1) vs central FD error >= 1e-6: ${rw.fd_rel_err_o1_vs_fd}`)
    if (!ALLOW_SMOKE) {
      assert(last.steps === 512 && last.memory_savings_vs_full >= 250, `Expected >=250x memory savings at T=512`)
      assert(last.memory_savings_vs_revolve >= 30, `Expected >=30x memory savings vs Revolve at T=512`)
    }

    // Independent TS BigInt O(1) reversible wave + exact adjoint + FD check
    const tsWave = runReversibleWaveAdjointParityTs({ ng: 8, steps: 24 })
    assert(tsWave.maxUBitDrift === 0n && tsWave.maxVBitDrift === 0n, `TS BigInt wave bit drift nonzero`)
    assert(tsWave.gradRelErrVsFd < 1e-6, `TS O(1) adjoint vs FD error >= 1e-6: ${tsWave.gradRelErrVsFd}`)
    return `0-bit drift across T=${expectedHorizons.join(',')}, mem_save=${last.memory_savings_vs_full.toFixed(1)}x full / ${last.memory_savings_vs_revolve.toFixed(1)}x revolve, Rust FD=${rw.fd_rel_err_o1_vs_fd.toExponential(2)}, TS BigInt 0n drift + FD=${tsWave.gradRelErrVsFd.toExponential(2)}`
  })

  // Gate 7: Pillar 3 D4 vs Z3 3D Wave Directional Dispersion Isotropy
  await runGate('G07', 'Pillar 3 D4 vs Z3 3D wave phase-velocity and pulse wavefront isotropy', () => {
    const rw = payload.reversible_adjoint_wave
    assert(rw.dispersion_rows.length === 4, `Expected 4 dispersion kh rows`)
    for (const row of rw.dispersion_rows) {
      const kd = row.kh / Math.sqrt(3)
      const c100D4 = phaseVelocityRatioTs('d4', row.kh, 0, 0, rw.dt)
      const c111D4 = phaseVelocityRatioTs('d4', kd, kd, kd, rw.dt)
      const c111Z3 = phaseVelocityRatioTs('z3', kd, kd, kd, rw.dt)
      assertClose(c100D4, row.c_phase_100_d4, 1e-12, `c_phase_100_d4 kh=${row.kh}`)
      assertClose(c111D4, row.c_phase_111_d4, 1e-12, `c_phase_111_d4 kh=${row.kh}`)
      assertClose(c111Z3, row.c_phase_111_z3, 1e-12, `c_phase_111_z3 kh=${row.kh}`)
      assert(row.isotropy_gain_d4_over_z3 > 50.0, `Expected >50x phase-velocity isotropy gain at kh=${row.kh}`)
    }
    assert(rw.pulse_isotropy_gain_d4_over_z3 > 10.0, `Expected >10x 3D pulse wavefront isotropy gain`)
    return `TS-Rust <1e-12 parity, phase gain=${rw.dispersion_rows[0]!.isotropy_gain_d4_over_z3.toFixed(1)}x (kh=0.4) to ${rw.dispersion_rows[3]!.isotropy_gain_d4_over_z3.toFixed(1)}x (kh=1.3), 3D pulse wavefront gain=${rw.pulse_isotropy_gain_d4_over_z3.toFixed(1)}x`
  })

  // Gate 8: Epistemic Ledger & Tier C Candor Audit
  await runGate('G08', 'Epistemic ledger and Tier C open-boundary candor audit', () => {
    const led = payload.epistemic_ledger
    assert(led.d4_3d_harmonic_fourth_order_isotropy_proven === true, '3d isotropy flag must be true')
    assert(led.o1_memory_bit_exact_reversible_wave_proven === true, 'reversible wave flag must be true')
    assert(led.exact_discrete_adjoint_gradient_identity_proven === true, 'adjoint identity flag must be true')
    assert(led.casimir_polder_r6_eft_limit_verified === true, 'casimir-polder EFT flag must be true')
    assert(led.all_electron_continuum_chemistry_closed === false, 'all_electron_continuum_chemistry_closed must be candidly false')
    assert(led.bare_zero_link_u0_casimir_polder_derived === false, 'bare U_0 flag must be candidly false')
    assert(led.continuum_dft_ab_initio_proof_closed === false, 'continuum DFT flag must be candidly false')
    assert(led.full_4d_unreduced_3434_many_electron_dynamics === false, 'unreduced 4D flag must be candidly false')
    return '4/4 proven/verified flags true, 4/4 Tier C open boundaries strictly false'
  })

  // Gate 9: 10/10 Live Perturbed-Computation Mutants (ZERO JSON string editing!)
  const vd = payload.vacuum_dispersion
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'downgrade_d4_3d_harmonic_to_z3',
      description: 'Replacing D4 horosphere stencil with Z3 breaks exact zero 4th-order eg-t2g crystal-field splitting',
      run: () => {
        const s = computeFourthOrderEgT2gSplitting('z3')
        assertMutantRejected(() => s === 0, 'M01 D4 exact 0 eg-t2g splitting')
      },
    },
    {
      id: 'M02',
      name: 'downgrade_d4_3d_harmonic_to_fcc12',
      description: 'Replacing D4 horosphere stencil with unprojected 12-neighbor FCC breaks exact zero 4th-order eg-t2g splitting',
      run: () => {
        const s = computeFourthOrderEgT2gSplitting('fcc12')
        assertMutantRejected(() => s === 0, 'M02 D4 vs FCC12 exact 0 eg-t2g splitting')
      },
    },
    {
      id: 'M03',
      name: 'corrupt_casimir_polder_propagator_power',
      description: 'Replacing 1/L(k) propagator with 1/L(k)^1.5 destroys -6.0 Casimir-Polder power-law slope',
      run: () => {
        const rs = [5, 7, 9]
        const ys = rs.map((r) => {
          const t = discreteDipoleTensorTs('d4', 32, [r, 0, 0], { corruptPropagatorPower: 1.5 })
          return exactCoupledDispersionEdTs(vd.omega_1s_2p, vd.dipole_1s_2px, t)
        })
        const slope = fitLogLogSlopeTs(rs, ys)
        assertMutantRejected(() => Math.abs(slope + 6.0) < 0.25, 'M03 Casimir-Polder -6 slope')
      },
    },
    {
      id: 'M04',
      name: 'zero_dipole_coupling_kills_dispersion',
      description: 'Setting dipole coupling to 0 eliminates Casimir-Polder attractive shift (matches negative control)',
      run: () => {
        const t = discreteDipoleTensorTs('d4', 32, [5, 0, 0])
        const de = exactCoupledDispersionEdTs(vd.omega_1s_2p, 0.0, t)
        assertMutantRejected(() => de < -1e-6, 'M04 attractive Casimir-Polder shift')
      },
    },
    {
      id: 'M05',
      name: 'downgrade_dispersion_stencil_to_z3',
      description: 'Replacing D4 horosphere propagator with Z3 destroys directional C6 isotropy between [100] and [111]',
      run: () => {
        const t100 = discreteDipoleTensorTs('z3', 32, [5, 0, 0])
        const t111 = discreteDipoleTensorTs('z3', 32, [3, 3, 3])
        const c6_100 = -exactCoupledDispersionEdTs(vd.omega_1s_2p, vd.dipole_1s_2px, t100) * 5 ** 6
        const c6_111 = -exactCoupledDispersionEdTs(vd.omega_1s_2p, vd.dipole_1s_2px, t111) * Math.sqrt(27) ** 6
        const aniso = Math.abs(c6_100 - c6_111) / vd.c6_analytic_continuum
        assertMutantRejected(() => aniso < 0.20, 'M05 D4 C6 directional isotropy')
      },
    },
    {
      id: 'M06',
      name: 'damped_lifting_verlet_breaks_bit_reversibility',
      description: 'Adding integer velocity damping destroys exact 0n bit-for-bit forward/reverse wave recovery',
      run: () => {
        const mut = runReversibleWaveAdjointParityTs({ ng: 8, steps: 20, damped: true })
        assertMutantRejected(() => mut.maxUBitDrift === 0n && mut.maxVBitDrift === 0n, 'M06 0-bit reversibility')
      },
    },
    {
      id: 'M07',
      name: 'flip_reverse_adjoint_injection_sign',
      description: 'Flipping receiver sensitivity injection sign destroys exact reverse-time adjoint vs FD parity',
      run: () => {
        const mut = runReversibleWaveAdjointParityTs({ ng: 8, steps: 20, flipAdjointSign: true })
        assertMutantRejected(() => mut.gradRelErrVsFd < 1e-4, 'M07 reverse-time adjoint FD match')
      },
    },
    {
      id: 'M08',
      name: 'corrupt_wave_speed_chain_rule_factor',
      description: 'Perturbing dq/dc = 2*c*dt^2 factor to 1.5*c*dt^2 fails finite-difference gradient check',
      run: () => {
        const mut = runReversibleWaveAdjointParityTs({ ng: 8, steps: 20, corruptGradientFactor: 0.75 })
        assertMutantRejected(() => mut.gradRelErrVsFd < 1e-4, 'M08 wave speed chain rule check')
      },
    },
    {
      id: 'M09',
      name: 'downgrade_wave_dispersion_to_z3',
      description: 'Replacing D4 wave stencil with Z3 at kh=0.7 explodes directional phase-velocity anisotropy by >100x',
      run: () => {
        const kh = 0.7
        const kd = kh / Math.sqrt(3)
        const anisoZ3 = Math.abs(
          phaseVelocityRatioTs('z3', kh, 0, 0, 0.2) - phaseVelocityRatioTs('z3', kd, kd, kd, 0.2),
        )
        assertMutantRejected(() => anisoZ3 < 1e-3, 'M09 D4 wave phase-velocity isotropy')
      },
    },
    {
      id: 'M10',
      name: 'distort_ch4_tetrahedral_bond_geometry',
      description: 'Flattening CH4 tetrahedral C-H bond vectors toward planar breaks pairwise cos=-1/3 (109.47 deg) invariance',
      run: () => {
        const ref = evaluateCh4TetrahedralGeometryTs({ flattenZFactor: 1.0 })
        assert(ref.maxCosErrFromNegThird < 1e-12 && ref.bondAngleSpreadDeg < 1e-12, 'Exact CH4 baseline failed')
        const mut = evaluateCh4TetrahedralGeometryTs({ flattenZFactor: 0.35 })
        assertMutantRejected(
          () => mut.maxCosErrFromNegThird < 1e-4 && mut.bondAngleSpreadDeg < 1.0,
          'M10 CH4 tetrahedral 109.47 deg cosine=-1/3 geometry',
        )
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G09', '10/10 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 10, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // Gate 10: Repo hygiene leak scan & runtime/RSS budget
  await runGate('G10', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/FirstRowD4MoleculesVacuumDispersionAndReversibleAdjoint.lean',
      'code/compute/physics/firstrow-d4-molecules-and-reversible-adjoint-rust/Cargo.toml',
      'code/compute/physics/firstrow-d4-molecules-and-reversible-adjoint-rust/src/main.rs',
      'code/compute/physics/firstrow-d4-molecules-and-reversible-adjoint.ts',
    ]
    const leakRe = new RegExp(['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'))
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      assert(existsSync(abs), `Missing owned file: ${rel}`)
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      scanned += 1
    }
    assert(payload.wall_ms <= 15000, `Rust wall time ${payload.wall_ms.toFixed(1)} ms exceeded 15000 ms budget`)
    const wallMs = performance.now() - t0All
    const rssMb = process.memoryUsage().rss / (1024 * 1024)
    assert(wallMs < 5000, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 5000 ms budget`)
    assert(rssMb < 256, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB budget`)
    return `${scanned} owned files leak-free, Rust=${payload.wall_ms.toFixed(0)} ms (<=15000 ms), TS wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'firstrow-d4-molecules-and-reversible-adjoint',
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
    console.log(`\n=== firstrow-d4-molecules-and-reversible-adjoint (${payload.mode}) ===`)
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
