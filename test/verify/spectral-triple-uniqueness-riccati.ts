#!/usr/bin/env tsx
// Fail-closed verifier for spectral-triple-uniqueness-riccati
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  evaluateRiccatiAndLatticeIsotropyTs,
  evaluateSpectralTripleUniquenessTs,
  type SpectralTripleUniquenessRiccatiPayload,
} from '../../code/compute/physics/spectral-triple-uniqueness-riccati'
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
    throw new Error(
      `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol ${tol.toExponential(3)}`,
    )
  }
}

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/spectral-triple-uniqueness-riccati-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as SpectralTripleUniquenessRiccatiPayload
  assert(
    payload.module === 'spectral-triple-uniqueness-riccati',
    `Unexpected module: ${payload.module}`,
  )

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/SpectralTripleUniquenessAndRiccatiDirac.lean')
    assert(existsSync(leanPath), `Missing Lean proof file: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 58, `Top /-! ... -/ must close before line 58 (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredThms = [
      'thm_stur_chamseddine_connes_even_algebra_dim_classification',
      'thm_stur_unimodularity_and_z6_quotient_uniqueness',
      'thm_stur_foldy_wouthuysen_riccati_thomas_half_and_darwin',
      'thm_stur_geodetic_de_sitter_three_halves_and_d4_isotropy',
      'thm_stur_verified_certificates_and_tier_c_boundary',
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
    return `5/5 thm_stur_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Pillar 1 Full 96x96 Spectral Triple Algebra Uniqueness, Hypercharges & Z_6 Parity
  await runGate('G02', 'Pillar 1 M_96(C) SVD algebra uniqueness (512->48->40->24), det=1 & Z_6 parity', () => {
    const p1 = payload.pillar1_spectral_triple_uniqueness
    const ts = evaluateSpectralTripleUniquenessTs()

    assert(p1.hilbert_space_dim === 96 && p1.one_gen_dim === 32, 'Unexpected Hilbert dimensions')
    assert(p1.unique_a_solving_2a2_eq_32 === 4 && p1.unique_k_solving_4k2_eq_16 === 2, 'Unique a,k mismatch')
    assert(p1.dirac96_hermiticity_err < 1e-13, 'D_F Hermiticity violated')
    assert(p1.dirac96_ko6_j_comm_err < 1e-13, 'D_F KO-6 J-commutation violated')
    assert(p1.dirac96_chirality_anticomm_err < 1e-13, 'D_F chirality anticommutation violated')

    assert(p1.dim_stage0_full_m16c === 512, 'Stage 0 dim must be 512')
    assert(p1.dim_order_zero_left_commutant === 32, 'Order-zero left commutant must be 32')
    assert(p1.dim_symplectic_m2h === 16, 'Symplectic M_2(H) dim must be 16')
    assert(p1.dim_stage1_m2h_plus_m4c === 48 && ts.dimStage1 === 48, 'Stage 1 dim must be 48')
    assert(p1.dim_stage2_graded_pati_salam === 40 && ts.dimStage2 === 40, 'Stage 2 dim must be 40')
    assert(p1.dim_stage3_order_one_sm === 24 && ts.dimStage3 === 24, 'Stage 3 dim must be 24')

    assert(p1.stage2_max_null_sigma < 1e-12 && p1.stage2_min_nonzero_sigma > 1.0, 'Stage 2 SVD gap weak')
    assert(p1.stage3_max_null_sigma < 1e-12 && p1.stage3_min_nonzero_sigma > 1.0, 'Stage 3 SVD gap weak')
    assert(p1.faer_vs_nalgebra_max_sigma_diff < 1e-12, `faer vs nalgebra SVD diff too large: ${p1.faer_vs_nalgebra_max_sigma_diff}`)

    assert(p1.full_dirac96_order_one_max_err_on_v24 < 1e-12, 'Full D_F order-one failed on V_24')
    assert(p1.full_dirac96_order_zero_max_err_on_v24 < 1e-12, 'Full D_F order-zero failed on V_24')
    assert(p1.v24_star_closure_max_err < 1e-12 && p1.v24_product_closure_max_err < 1e-12, 'V_24 *-algebra closure failed')
    assert(p1.complement_16_min_order_one_violation > 0.5, 'Complement maximality bound weak')

    assert(p1.unimodular_det_err_max < 1e-13, 'Unimodularity det = 1 error too large')
    assert(p1.hypercharges.length === 6 && p1.hypercharge_max_err < 1e-12, 'Hypercharge parity failed')
    for (let i = 0; i < 6; i += 1) {
      assertClose(p1.hypercharges[i]!.numerical_y, ts.hypercharges[i]!, 1e-12, `Y[${p1.hypercharges[i]!.sector}]`)
    }
    assert(Math.abs(ts.anomalySumY) < 1e-14 && Math.abs(ts.anomalySumY3) < 1e-14, 'Chiral anomaly sum nonzero')
    assert(p1.z6_kernel_cardinality === 6 && ts.z6KernelCount === 6, 'Z_6 kernel cardinality must be 6')
    assert(p1.z6_kernel_max_action_err < 1e-12 && p1.z6_non_kernel_min_action_err > 0.5, 'Z_6 gap weak')

    return `512->48->40->24 (SVD diff ${p1.faer_vs_nalgebra_max_sigma_diff.toExponential(2)}), comp min viol=${p1.complement_16_min_order_one_violation.toFixed(3)}, 6/6 Y exact (${p1.hypercharge_max_err.toExponential(1)}), |ker|=6/${p1.z6_candidates_scanned}`
  })

  // Gate 3: Pillar 2 Live Newton-Kleinman Riccati Dirac, 3D D_4 vs Z^3 Isotropy, & Curved 3/2 Geodetic
  await runGate('G03', 'Pillar 2 Riccati Thomas (1/2), Darwin (1/8), D_4 isotropy (>10x), & curved GR 3/2 parity', () => {
    const p2 = payload.pillar2_riccati_thomas_geodetic_isotropy
    const ts = evaluateRiccatiAndLatticeIsotropyTs()

    assert(p2.riccati_max_residual < 1e-12, `Riccati residual too large: ${p2.riccati_max_residual}`)
    assert(p2.riccati_max_unitary_err < 1e-12, `Riccati unitary err too large: ${p2.riccati_max_unitary_err}`)
    assert(p2.riccati_max_offdiag_err < 1e-12, `Riccati offdiag err too large: ${p2.riccati_max_offdiag_err}`)
    assert(ts.riccatiResidualMax < 1e-12 && ts.riccatiOffdiagErrMax < 1e-12, 'TS Riccati failed')

    assertClose(p2.thomas_coeff_asymptotic, 0.5, 5e-3, 'thomas_coeff_asymptotic')
    assertClose(p2.darwin_coeff_asymptotic, 0.125, 1e-3, 'darwin_coeff_asymptotic')
    assertClose(ts.thomasCoeffAtM60, 0.5, 5e-3, 'ts.thomasCoeffAtM60')
    assertClose(ts.darwinCoeffAtM60, 0.125, 1e-3, 'ts.darwinCoeffAtM60')

    // Compare Rust vs TS directly at m = 60 when present (full mode)
    const rustM60 = p2.mass_convergence_scan.find((r) => Math.abs(r.mass - 60.0) < 1e-9)
    if (rustM60) {
      assertClose(rustM60.thomas_coeff_extracted, ts.thomasCoeffAtM60, 1e-5, 'Rust vs TS Thomas@m=60')
      assertClose(rustM60.darwin_coeff_extracted, ts.darwinCoeffAtM60, 1e-5, 'Rust vs TS Darwin@m=60')
    }

    // 3D lattice D_4 vs Z^3 rotational anisotropy scan parity & > 10x suppression
    const expectedLs = ALLOW_SMOKE ? [12, 16] : [12, 16, 20]
    assert(
      JSON.stringify(p2.lattice_3d_isotropy_scan.map((r) => r.grid_l)) === JSON.stringify(expectedLs),
      `Unexpected lattice grid sizes: ${JSON.stringify(p2.lattice_3d_isotropy_scan.map((r) => r.grid_l))}`,
    )
    for (const row of p2.lattice_3d_isotropy_scan) {
      assert(row.anisotropy_z3 > 0.01, `Z^3 anisotropy at L=${row.grid_l} unexpectedly small`)
      assert(row.d4_suppression_over_z3 > 10.0, `D_4 suppression at L=${row.grid_l} <= 10x`)
    }
    const rustL12 = p2.lattice_3d_isotropy_scan[0]!
    assertClose(rustL12.anisotropy_d4, ts.anisotropyD4L12, 1e-12, 'L=12 D_4 anisotropy Rust vs TS')
    assertClose(rustL12.anisotropy_z3, ts.anisotropyZ3L12, 1e-12, 'L=12 Z^3 anisotropy Rust vs TS')
    assert(ts.d4FourthMomentDefect === 0 && ts.z3FourthMomentDefect === 2, '4th-moment defect mismatch')

    // Curved weak-field Schwarzschild Dirac geodetic precession parity (3/2 GR vs 1/2 Rindler)
    assert(p2.curved_schwarzschild_geodetic_scan.length === 3, 'Expected 3 curved PPN points')
    assertClose(p2.rindler_thomas_coeff_extracted, 0.5, 2e-3, 'Rindler gamma=0')
    assertClose(p2.gr_geodetic_coeff_extracted, 1.5, 5e-3, 'Einstein GR gamma=1')
    assertClose(p2.spatial_curvature_increment_extracted, 1.0, 5e-3, 'Spatial curvature increment')
    assertClose(p2.gr_geodetic_coeff_extracted, ts.grGeodeticCoeff, 1e-4, 'Rust vs TS GR geodetic')
    assertClose(p2.rindler_thomas_coeff_extracted, ts.rindlerThomasCoeff, 1e-4, 'Rust vs TS Rindler')

    return `Thomas=${p2.thomas_coeff_asymptotic.toFixed(5)}, Darwin=${p2.darwin_coeff_asymptotic.toFixed(5)}, D_4/Z^3=${p2.d4_suppression_at_max_l.toFixed(1)}x (L=${expectedLs[expectedLs.length - 1]}), GR_geo=${p2.gr_geodetic_coeff_extracted.toFixed(5)} vs Rindler=${p2.rindler_thomas_coeff_extracted.toFixed(5)}`
  })

  // Gate 4: Tier C Boundary Candid Honesty Flags
  await runGate('G04', 'Tier C boundary candid honesty flags', () => {
    const t = payload.tier_c_boundary
    assert(t.continuous_yukawa_spectrum_derived === false, 'continuous_yukawa_spectrum_derived must be false')
    assert(
      t.macroscopic_curvature_hierarchy_r_curv_gg_a_derived === false,
      'macroscopic_curvature_hierarchy_r_curv_gg_a_derived must be false',
    )
    assert(t.full_uv_quantum_gravity_completed === false, 'full_uv_quantum_gravity_completed must be false')
    assert(
      t.finite_algebra_uniqueness_holds_for_generic_majorana === true,
      'finite_algebra_uniqueness_holds_for_generic_majorana must be true',
    )
    for (const [k, v] of Object.entries(payload.summary_flags)) {
      assert(v === true, `Rust summary_flag ${k} was false`)
    }
    return 'All 4 Tier C boundary flags strictly candid and all 6 Rust summary_flags true'
  })

  // Gate 5: 8/8 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'drop_majorana_mass_fails_40_to_24_sm_collapse',
      description: 'Setting M_R = 0 disables Majorana order-one selection so dimension remains 40 (Pati-Salam) instead of 24 (A_SM)',
      run: () => {
        const mut = evaluateSpectralTripleUniquenessTs({ dropMajoranaT: true })
        assertMutantRejected(
          () => mut.dimStage3 === 24,
          'M01 nonzero Majorana mass required to reduce 40 -> 24 (A_SM)',
        )
      },
    },
    {
      id: 'M02',
      name: 'skip_chirality_grading_leaves_dim_48',
      description: 'Skipping [pi(a), gamma_F] = 0 leaves M_2(H) (+) M_4(C) at dim 48 instead of Pati-Salam dim 40',
      run: () => {
        const mut = evaluateSpectralTripleUniquenessTs({ skipChiralityGrading: true })
        assertMutantRejected(
          () => mut.dimStage2 === 40 && mut.dimStage3 === 24,
          'M02 chirality grading required to reduce 48 -> 40',
        )
      },
    },
    {
      id: 'M03',
      name: 'corrupt_unimodularity_breaks_hypercharges_and_z6',
      description: 'Replacing q_mu = -q_lam/3 with -q_lam/2 breaks SM quark hypercharges, anomaly cancellation, and Z_6 kernel order',
      run: () => {
        const mut = evaluateSpectralTripleUniquenessTs({ corruptUnimodularityRatio: 0.5 })
        assertMutantRejected(
          () => mut.hyperchargeMaxErr < 1e-6 && mut.z6KernelCount === 6 && Math.abs(mut.anomalySumY3) < 1e-6,
          'M03 unimodularity det = 1 fixes q_mu = -1/6, 6 SM hypercharges, and |ker| = 6',
        )
      },
    },
    {
      id: 'M04',
      name: 'inject_leptoquark_e01_violates_majorana_order_one',
      description: 'Injecting a leptoquark entry E_{01} into the color block produces an O(1) violation of [[D_Maj, pi(a)], b^o] = 0',
      run: () => {
        const mut = evaluateSpectralTripleUniquenessTs({ injectLeptoquarkE01: true })
        assertMutantRejected(
          () => mut.smOrderOneMaxErr < 1e-10,
          'M04 leptoquark off-diagonal strictly violates Majorana order-one',
        )
      },
    },
    {
      id: 'M05',
      name: 'skip_thomas_half_factor_breaks_spin_orbit_parity',
      description: 'Omitting the 1/2 Thomas precession factor yields naive Larmor 1.0 instead of exact 0.5',
      run: () => {
        const mut = evaluateRiccatiAndLatticeIsotropyTs({ skipThomasHalfFactor: true })
        assertMutantRejected(
          () => Math.abs(mut.thomasCoeffAtM60 - 0.5) < 0.05,
          'M05 exact Thomas precession coefficient 1/2',
        )
      },
    },
    {
      id: 'M06',
      name: 'drop_spatial_curvature_gamma_breaks_gr_three_halves',
      description: 'Dropping gamma_PPN = 1 spatial curvature in curved Schwarzschild Dirac collapses geodetic precession from 3/2 to 1/2',
      run: () => {
        const mut = evaluateRiccatiAndLatticeIsotropyTs({ dropSpatialCurvatureGamma: true })
        assertMutantRejected(
          () => Math.abs(mut.grGeodeticCoeff - 1.5) < 0.05,
          'M06 curved GR Schwarzschild geodetic precession coefficient 3/2',
        )
      },
    },
    {
      id: 'M07',
      name: 'corrupt_d4_axial_weight_destroys_fourth_order_isotropy',
      description: 'Dropping the weight-2 axial projection of D_4 (bare 12-vector FCC) breaks T_xxxx - 3 T_xxyy = 0 and ruins > 10x suppression',
      run: () => {
        const mut = evaluateRiccatiAndLatticeIsotropyTs({ d4AxialWeightOverride: 0.0 })
        assertMutantRejected(
          () => mut.d4FourthMomentDefect === 0 && mut.suppressionL12 > 10.0,
          'M07 24-root D_4 spatial projection eliminates O(a^2) spin-orbit anisotropy',
        )
      },
    },
    {
      id: 'M08',
      name: 'truncate_riccati_to_first_order_leaves_offdiag_residual',
      description: 'Truncating Riccati at X_0 = B^T / (2m) without Newton-Kleinman iteration leaves O(1/m) Riccati and off-diagonal block errors',
      run: () => {
        const mut = evaluateRiccatiAndLatticeIsotropyTs({ truncateRiccatiToFirstOrder: true })
        assertMutantRejected(
          () => mut.riccatiResidualMax < 1e-8 && mut.riccatiOffdiagErrMax < 1e-8,
          'M08 exact Newton-Kleinman Riccati block decoupling (< 1e-8)',
        )
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G05', '8/8 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 8, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // Gate 6: Repo hygiene leak scan & runtime/RSS budget
  await runGate('G06', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/SpectralTripleUniquenessAndRiccatiDirac.lean',
      'code/compute/physics/spectral-triple-uniqueness-riccati-rust/src/main.rs',
      'code/compute/physics/spectral-triple-uniqueness-riccati.ts',
      'test/verify/spectral-triple-uniqueness-riccati.ts',
    ]
    const leakRe = new RegExp(['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'))
    const bannedWordRe = new RegExp('\\b' + 'co' + 're' + '\\b', 'i')
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      assert(existsSync(abs), `Missing owned file: ${rel}`)
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      assert(!bannedWordRe.test(content), `Banned vocabulary token detected in ${rel}`)
      scanned += 1
    }
    assert(payload.wall_ms <= 15000, `Rust wall time ${payload.wall_ms.toFixed(1)} ms exceeded 15000 ms budget`)
    const wallMs = performance.now() - t0All
    const rssMb = process.memoryUsage().rss / (1024 * 1024)
    assert(wallMs < 10000, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 10000 ms budget`)
    assert(rssMb < 256, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB budget`)
    return `${scanned} owned files leak-free, Rust=${payload.wall_ms.toFixed(1)} ms (<=15000 ms), TS wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'spectral-triple-uniqueness-riccati',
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
    console.log(`\n=== spectral-triple-uniqueness-riccati (${payload.mode}) ===`)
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
