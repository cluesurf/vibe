#!/usr/bin/env tsx
// Fail-closed verifier for d4-loop-bootstrap-sdp
// Supports --json and --allow-smoke. Runs 12/12 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  auditD4GeometryAndWf4Ts,
  auditPerDirectionStaplePairClassTs,
  checkSu2MandelstamOnDeterministicQuaternionsTs,
  computeSu2PlaquetteSdResidualTs,
  d4Su2GibbsBogoliubovFLowerTs,
  evaluateTierCFiniteLoopCountermodelTs,
  rat,
  verifyExactRationalLdltTs,
  verifyRationalDualCertTs,
  verifySparseRationalDualCertTs,
  z4Su2GibbsBogoliubovFLowerTs,
  type D4LoopBootstrapSdpPayload,
} from '../../code/compute/physics/d4-loop-bootstrap-sdp'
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
  const rustDir = resolve(ROOT, 'code/compute/physics/d4-loop-bootstrap-sdp-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as D4LoopBootstrapSdpPayload
  assert(payload.module === 'd4-loop-bootstrap-sdp', `Unexpected module: ${payload.module}`)

  // Gate 1: Lean 4.35.0 module structural, docstring, and exact-certificate sync guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/D4LoopBootstrapSDP.lean')
    assert(existsSync(leanPath), `Missing Lean proof file: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Top /-! ... -/ must close within 60 lines (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredThms = [
      'thm_dlbs_d4_incidence_and_wf4_symmetry_compression',
      'thm_dlbs_su2_mandelstam_and_schwinger_dyson_identity',
      'thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality',
      'thm_dlbs_verified_crossover_rational_dual_certificates',
      'thm_dlbs_tier_c_finite_loop_bootstrap_countermodel',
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
      [/^\s*classical\b/m, 'classical tactic'],
      [/Type\*/, 'Type*'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(src), `Banned Lean token found: ${label}`)
    }
    assert(!src.includes('\u2014'), 'Em-dash found in Lean file')

    // Verify Lean kernel sparse active-block rational certificates match live Rust JSON exact numerators/denominators
    assert(
      payload.lean_kernel_sparse_certificates.length === 3,
      `Expected 3 Lean-kernel sparse cert pairs (got ${payload.lean_kernel_sparse_certificates.length})`,
    )
    for (const entry of payload.lean_kernel_sparse_certificates) {
      const loNum = entry.lower_cert.bound_num
      const loDen = entry.lower_cert.bound_den
      const hiNum = entry.upper_cert.bound_num.replace(/^-/, '')
      const hiDen = entry.upper_cert.bound_den
      assert(
        src.includes(`${loNum} / ${loDen}`),
        `Lean missing exact kernel lower cert ${loNum}/${loDen} @ beta=${entry.beta}`,
      )
      assert(
        src.includes(`${hiNum} / ${hiDen}`),
        `Lean missing exact kernel upper cert ${hiNum}/${hiDen} @ beta=${entry.beta}`,
      )
    }
    assert(
      src.includes('evalDualBoundScaledZ_sound') &&
        src.includes('thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality.2'),
      'Lean Theorem 4 must directly instantiate Theorem 3 via evalDualBoundScaledZ_sound',
    )

    return `5/5 thm_dlbs_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens, 0 em-dashes, 6/6 Lean kernel Theorem 3 certs synced`
  })

  // Gate 2: Part 1 D4 geometry, W(F4) vs B4 symmetry, dynamic L=4 SD tri_mult, per-dir staple table, and loop orbit parity
  await runGate('G02', 'Part 1 D4 geometry, W(F4) symmetry, tri_mult, and per-dir staple parity', () => {
    const ts = auditD4GeometryAndWf4Ts()
    const p1 = payload.part1_geometry_and_orbits
    const p2 = payload.part2_sd_and_rp_structure
    assert(ts.numRoots === 24 && p1.num_d4_roots === 24, 'Expected 24 D4 roots')
    assert(ts.trianglesPerLink === 8 && p1.triangles_per_link === 8, 'Expected 8 triangles/link')
    assert(
      ts.unorientedTrianglesIncidentPerSite === 96 && p1.unoriented_triangles_incident_per_site === 96,
      'Expected 96 unoriented triangles incident/site',
    )
    assert(
      ts.uniqueTrianglesPerSite === 32 && p1.unique_triangles_per_site === 32,
      'Expected 32 unique triangles/site',
    )
    assert(ts.wf4Order === 1152 && p1.wf4_order === 1152, 'Expected |W(F4)| = 1152')
    assert(ts.b4Order === 384 && p1.b4_order === 384, 'Expected |B4| = 384')
    assert(ts.symmetryRatio === 3 && p1.symmetry_ratio === 3, 'Expected 3x symmetry ratio')

    const d4L3 = p1.d4_loop_orbits.find((o) => o.length === 3)
    const d4L4 = p1.d4_loop_orbits.find((o) => o.length === 4)
    assert(d4L3 !== undefined && d4L3.unoriented_orbits === ts.d4L3UnorientedOrbits, 'D4 L=3 orbit mismatch')
    assert(
      d4L4 !== undefined &&
        d4L4.unoriented_orbits === ts.d4L4UnorientedOrbits &&
        d4L4.raw_rooted_nb_loops === ts.d4L4RawLoops,
      'D4 L=4 orbit/raw count mismatch',
    )
    const sdMult = p2.d4_su2_plaquette_sd_multiplicities
    assert(
      sdMult.w4_a === ts.sdPlaquetteMultiplicities.w4A &&
        sdMult.w4_b === ts.sdPlaquetteMultiplicities.w4B &&
        sdMult.w4_rhomb === ts.sdPlaquetteMultiplicities.w4Rhomb,
      '3-cube staple multiplicity mismatch',
    )
    // Dynamic TS L=4 SD triangle multiplicities (2, 1, 1, 0) parity with Rust
    const triTs = ts.d4L4SdTriangleMultiplicities
    const triRs = p2.d4_l4_sd_triangle_multiplicities
    assert(
      triTs.w4A === 2 &&
        triTs.w4B === 1 &&
        triTs.w4Rhomb === 1 &&
        triTs.w4Sq === 0 &&
        triRs.w4_a === triTs.w4A &&
        triRs.w4_b === triTs.w4B &&
        triRs.w4_rhomb === triTs.w4Rhomb &&
        triRs.w4_sq === triTs.w4Sq,
      `D4 L=4 SD tri_mult mismatch: TS=${JSON.stringify(triTs)} vs Rust=${JSON.stringify(triRs)}`,
    )
    assert(
      p2.z4_expanded_sdp_vars === 14 &&
        p2.z4_l6_sd_plaquette_multiplicities.w6_bent === 1 &&
        p2.z4_l6_sd_plaquette_multiplicities.w6_rect === 1,
      'Z4 expanded L=6 SD structure mismatch',
    )
    const perDir = auditPerDirectionStaplePairClassTs()
    assert(perDir.all12Exact1331 && perDir.misclassifiedPairCount === 0, 'Per-dir 8x8 staple table failed')
    return `24 roots, 8 tri/link, 96/site, |W(F4)|=1152=3*|B4|, tri_mult=(2,1,1,0), 12/12 per-dir staple tables exact`
  })

  // Gate 3: Part 2 SU(2) Mandelstam, live Schwinger-Dyson residual parity, and strong-coupling w4_a/w4_b separation
  await runGate('G03', 'Part 2 SU(2) Mandelstam, live SD residual, and w4_a/w4_b orbit separation', () => {
    const mandErr = checkSu2MandelstamOnDeterministicQuaternionsTs()
    assert(mandErr < 1e-13, `SU(2) Mandelstam error too large: ${mandErr}`)
    let maxSdRes = 0
    let maxParityDiff = 0
    for (const row of payload.part3_and_4_bootstrap_vs_mc_sweep) {
      const tsRes = computeSu2PlaquetteSdResidualTs(row.beta, row.mc_l4_d4_su2)
      const diff = Math.abs(tsRes - row.mc_l4_d4_su2.sd_p_residual)
      maxParityDiff = Math.max(maxParityDiff, diff)
      assertClose(tsRes, row.mc_l4_d4_su2.sd_p_residual, 1e-11, `SD residual parity @ beta=${row.beta}`)
      maxSdRes = Math.max(maxSdRes, Math.abs(tsRes))
      assert(Math.abs(tsRes) < 3e-3, `Live MC SD residual too large @ beta=${row.beta}: ${tsRes}`)
    }
    // Verify strong-coupling K_4 double-tiling orbit separation: w4_a / w4_b ~ 2 (catches dir-0 staple-class bug!)
    const strongRow = payload.part3_and_4_bootstrap_vs_mc_sweep[0]!
    const ratio = strongRow.mc_l4_d4_su2.w4_a / strongRow.mc_l4_d4_su2.w4_b
    assert(
      strongRow.beta <= 0.501 && ratio > 1.65 && ratio < 2.35,
      `Strong-coupling w4_a/w4_b=${ratio.toFixed(3)} @ beta=${strongRow.beta} outside [1.65, 2.35]`,
    )
    return `Mandelstam err=${mandErr.toExponential(2)}, max |SD_res|=${maxSdRes.toExponential(2)}, w4_a/w4_b=${ratio.toFixed(3)} @ beta=${strongRow.beta}, parity=${maxParityDiff.toExponential(2)}`
  })

  // Gate 4: Part 3 Independent exact BigInt rational LDL^T verification (6/6 full 21-block AND 6/6 Lean-kernel sparse)
  await runGate('G04', 'Part 3 exact BigInt rational LDL^T dual SDP certificates (full + Lean-kernel sparse)', () => {
    const fullCerts = payload.lean_rational_dual_certificates
    const sparseCerts = payload.lean_kernel_sparse_certificates
    assert(fullCerts.length === 3, `Expected 3 full crossover certificate pairs (got ${fullCerts.length})`)
    assert(sparseCerts.length === 3, `Expected 3 sparse Lean-kernel certificate pairs (got ${sparseCerts.length})`)
    let verifiedFull = 0
    for (const entry of fullCerts) {
      const loRes = verifyRationalDualCertTs(entry.beta_num, entry.beta_den, false, entry.lower_cert)
      assert(
        loRes.passed && loRes.exactBoundMatch && loRes.allLdltPassed,
        `Full lower cert failed @ beta=${entry.beta}: ${loRes.reason}`,
      )
      assert(loRes.computedF64 > 0.04, `Full lower bound must be >0.04 @ beta=${entry.beta}`)

      const hiRes = verifyRationalDualCertTs(entry.beta_num, entry.beta_den, true, entry.upper_cert)
      assert(
        hiRes.passed && hiRes.exactBoundMatch && hiRes.allLdltPassed,
        `Full upper cert failed @ beta=${entry.beta}: ${hiRes.reason}`,
      )
      const hiBound = -hiRes.computedF64
      assert(loRes.computedF64 < hiBound && hiBound < 0.90, `Invalid full bracket [${loRes.computedF64}, ${hiBound}] @ beta=${entry.beta}`)
      verifiedFull += 2
    }

    let verifiedSparse = 0
    for (const entry of sparseCerts) {
      const loRes = verifySparseRationalDualCertTs(
        entry.beta_num,
        entry.beta_den,
        false,
        entry.lower_cert,
        entry.lower_active_block_indices,
      )
      assert(
        loRes.passed && loRes.exactBoundMatch && loRes.allLdltPassed,
        `Sparse Lean-kernel lower cert failed @ beta=${entry.beta}: ${loRes.reason}`,
      )
      assert(loRes.computedF64 > 0.04, `Sparse lower bound must be >0.04 @ beta=${entry.beta}`)

      const hiRes = verifySparseRationalDualCertTs(
        entry.beta_num,
        entry.beta_den,
        true,
        entry.upper_cert,
        entry.upper_active_block_indices,
      )
      assert(
        hiRes.passed && hiRes.exactBoundMatch && hiRes.allLdltPassed,
        `Sparse Lean-kernel upper cert failed @ beta=${entry.beta}: ${hiRes.reason}`,
      )
      const hiBound = -hiRes.computedF64
      assert(loRes.computedF64 < hiBound && hiBound < 0.90, `Invalid sparse bracket [${loRes.computedF64}, ${hiBound}] @ beta=${entry.beta}`)
      verifiedSparse += 2
    }
    return `${verifiedFull}/6 full 21-block + ${verifiedSparse}/6 sparse Lean-kernel exact BigInt rational LDL^T certs verified bit-for-bit`
  })

  // Gate 5: Part 3 & 4 Crossover sweep, D4 & Z4 Gibbs-Bogoliubov parity, continuum-matched D4 vs Z4 win, and live MC
  await runGate('G05', 'Part 3-4 crossover brackets, D4/Z4 Gibbs-Bogoliubov, continuum D4 vs Z4, and live MC', () => {
    const rows = payload.part3_and_4_bootstrap_vs_mc_sweep
    assert(rows.length >= (ALLOW_SMOKE ? 4 : 10), `Expected sweep rows (got ${rows.length})`)
    assert(payload.summary.all_mc_inside_compact_rat_brackets, 'Some MC fell outside compact rat bracket')
    assert(payload.summary.all_mc_inside_expanded_rat_brackets, 'Some MC fell outside expanded rat bracket')
    assert(payload.summary.all_mc_inside_combined_brackets, 'Some MC fell outside combined bracket')

    const d4FHiCurve: [number, number][] = [[0, 0]]
    const z4ContFHiCurve: [number, number][] = [[0, 0]]
    let d4BeatsZ4ContAll = true
    let maxHotCold = 0
    for (const row of rows) {
      const [eLo, eHi] = row.d4_su2_expanded_rat
      const [cLo, cHi] = row.d4_su2_combined_certified
      const [rLo, rHi] = row.d4_su2_rhombus_bracket
      const [infLo, infHi] = row.d4_su_inf_bracket
      const [su3Lo, su3Hi] = row.d4_su3_bracket
      const mc = row.mc_l4_d4_su2

      assert(eLo > 0.03 && eLo < eHi && eHi < 0.99, `Expanded bracket invalid @ beta=${row.beta}`)
      assert(cLo >= eLo - 1e-12 && Math.abs(cHi - eHi) < 1e-12, `Combined bracket mismatch @ beta=${row.beta}`)
      // Verify certified auxiliary brackets obey exact group trace ranges with zero uncertified float drift
      assert(rLo >= -1.001 && rHi <= 1.001 && rLo < rHi, `Rhombus bracket out of range @ beta=${row.beta}: [${rLo}, ${rHi}]`)
      assert(infLo >= -1.001 && infHi <= 1.001 && infLo < infHi, `SU(inf) bracket out of range @ beta=${row.beta}`)
      assert(su3Lo >= -0.501 && su3Hi <= 1.001 && su3Lo < su3Hi, `SU(3) bracket out of range @ beta=${row.beta}`)

      assert(
        mc.u_p_mean >= cLo - 3 * mc.u_p_err && mc.u_p_mean <= cHi + 3 * mc.u_p_err,
        `MC ${mc.u_p_mean} outside combined [${cLo}, ${cHi}] @ beta=${row.beta}`,
      )
      maxHotCold = Math.max(maxHotCold, mc.hot_cold_diff)
      assert(mc.hot_cold_diff < 0.015, `Hot/cold thermalization gap too large @ beta=${row.beta}: ${mc.hot_cold_diff}`)
      assertClose(row.z4_su2_continuum_beta, 2 * row.beta, 1e-12, `Continuum Z4 beta = 2*beta_D4 @ beta=${row.beta}`)
      if (!(row.d4_su2_combined_width < row.z4_su2_continuum_width)) {
        d4BeatsZ4ContAll = false
      }

      // Independent TS D4 Gibbs-Bogoliubov parity check
      const [prevB, prevF] = d4FHiCurve[d4FHiCurve.length - 1]!
      const curF = prevF + (row.beta - prevB) * eHi
      const fVarTs = d4Su2GibbsBogoliubovFLowerTs(row.beta)
      let gbTs = 0
      for (const [b0, f0] of d4FHiCurve) {
        if (row.beta > b0 + 1e-9) {
          gbTs = Math.max(gbTs, (fVarTs - f0) / (row.beta - b0))
        }
      }
      assertClose(gbTs, row.d4_su2_gibbs_bogoliubov_lo, 1e-9, `D4 Gibbs-Bogoliubov parity @ beta=${row.beta}`)
      d4FHiCurve.push([row.beta, curF])

      // Independent TS Z4 continuum Gibbs-Bogoliubov parity check
      const [z4PrevB, z4PrevF] = z4ContFHiCurve[z4ContFHiCurve.length - 1]!
      const z4CurF = z4PrevF + (row.z4_su2_continuum_beta - z4PrevB) * row.z4_su2_continuum_expanded_rat[1]
      const z4FVarTs = z4Su2GibbsBogoliubovFLowerTs(row.z4_su2_continuum_beta)
      let z4GbTs = 0
      for (const [b0, f0] of z4ContFHiCurve) {
        if (row.z4_su2_continuum_beta > b0 + 1e-9) {
          z4GbTs = Math.max(z4GbTs, (z4FVarTs - f0) / (row.z4_su2_continuum_beta - b0))
        }
      }
      const expectedZ4CombLo = Math.max(row.z4_su2_continuum_expanded_rat[0], z4GbTs)
      assertClose(
        expectedZ4CombLo,
        row.z4_su2_continuum_combined[0],
        1e-9,
        `Z4 continuum Gibbs-Bogoliubov parity @ beta_Z4=${row.z4_su2_continuum_beta}`,
      )
      z4ContFHiCurve.push([row.z4_su2_continuum_beta, z4CurF])
    }
    assert(d4BeatsZ4ContAll, 'D4 combined width must strictly beat continuum-matched Z4 (beta_Z4=2*beta_D4) at every beta')
    return `${rows.length}/${rows.length} beta points: 100% MC in bracket, max hot-cold=${maxHotCold.toFixed(5)}, D4 strictly beats continuum Z4 everywhere, D4+Z4 GB parity <1e-9`
  })

  // Gate 6: 12/12 live perturbed-computation mutant suite
  const beta1Pair = payload.lean_rational_dual_certificates.find((c) => c.beta_num === 1 && c.beta_den === 1)!
  assert(beta1Pair !== undefined, 'Missing beta=1.0 certificate pair for mutant suite')
  const beta1Row = payload.part3_and_4_bootstrap_vs_mc_sweep.find((r) => r.beta_num === 1 && r.beta_den === 1)!
  assert(beta1Row !== undefined, 'Missing beta=1.0 sweep row for mutant suite')

  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'drop_hadamard_generator_from_wf4',
      description: 'Dropping Hadamard reflection collapses |W(F4)| from 1152 to |B4| = 384',
      run: () => {
        const m = auditD4GeometryAndWf4Ts({ dropHadamardGenerator: true })
        assertMutantRejected(() => m.wf4Order === 1152 && m.symmetryRatio === 3, 'M01 |W(F4)|=1152')
      },
    },
    {
      id: 'M02',
      name: 'perturb_d4_triangle_dot_threshold',
      description: 'Changing D4 triangle dot product from 1 to 0 breaks exact 8 triangles/link incidence',
      run: () => {
        const m = auditD4GeometryAndWf4Ts({ perturbRootDotThreshold: 0 })
        assertMutantRejected(
          () => m.trianglesPerLink === 8 && m.unorientedTrianglesIncidentPerSite === 96,
          'M02 8 tri/link and 96 incident/site',
        )
      },
    },
    {
      id: 'M03',
      name: 'corrupt_su2_mandelstam_sign',
      description: 'Flipping sign in 2 W(A)W(B) = W(AB) + W(AB^{-1}) violates SU(2) Mandelstam identity',
      run: () => {
        const err = checkSu2MandelstamOnDeterministicQuaternionsTs({ corruptSign: true })
        assertMutantRejected(() => err < 1e-10, 'M03 SU(2) Mandelstam identity')
      },
    },
    {
      id: 'M04',
      name: 'flip_schwinger_dyson_action_sign',
      description: 'Flipping action sign in D4 SU(2) SD equation breaks live MC satisfaction',
      run: () => {
        const res = computeSu2PlaquetteSdResidualTs(beta1Row.beta, beta1Row.mc_l4_d4_su2, {
          flipSign: true,
        })
        assertMutantRejected(() => Math.abs(res) < 3e-3, 'M04 live MC SD residual')
      },
    },
    {
      id: 'M05',
      name: 'corrupt_d4_3cube_staple_count',
      description: 'Changing 3-cube staple multiplicity from 3 to 2 breaks live MC SD equation',
      run: () => {
        const res = computeSu2PlaquetteSdResidualTs(beta1Row.beta, beta1Row.mc_l4_d4_su2, {
          wrongStapleCount: true,
        })
        assertMutantRejected(() => Math.abs(res) < 3e-3, 'M05 3-cube staple multiplicity in SD')
      },
    },
    {
      id: 'M06',
      name: 'negate_dual_ldlt_pivot',
      description: 'Negating one LDL^T pivot in live beta=1.0 dual cert must be rejected by exact LDL^T verifier',
      run: () => {
        const res = verifyRationalDualCertTs(1, 1, false, beta1Pair.lower_cert, {
          negateOnePivot: true,
        })
        assertMutantRejected(() => res.passed && res.allLdltPassed, 'M06 exact rational LDL^T positivity')
      },
    },
    {
      id: 'M07',
      name: 'perturb_dual_equality_multiplier_nu0',
      description: 'Perturbing dual multiplier nu_0 by +1000 breaks exact rational dual bound match',
      run: () => {
        const res = verifyRationalDualCertTs(1, 1, false, beta1Pair.lower_cert, {
          perturbNu0By: 1000,
        })
        assertMutantRejected(() => res.passed && res.exactBoundMatch, 'M07 exact rational dual bound')
      },
    },
    {
      id: 'M08',
      name: 'perturb_dual_cholesky_l_entry',
      description: 'Perturbing an off-diagonal entry of L_k inside Y_k = L_k D_k L_k^T alters the live dual bound',
      run: () => {
        const res = verifyRationalDualCertTs(1, 1, false, beta1Pair.lower_cert, {
          perturbLEntry: { blockIdx: 1, row: 1, col: 0, delta: 250 },
        })
        assertMutantRejected(() => res.passed && res.exactBoundMatch, 'M08 live L_k matrix perturbation')
      },
    },
    {
      id: 'M09',
      name: 'indefinite_rational_matrix_ldlt',
      description: 'Indefinite 2x2 matrix [[1,2],[2,1]] must be rejected by exact BigInt LDL^T verifier',
      run: () => {
        const chk = verifyExactRationalLdltTs([
          [rat(1), rat(2)],
          [rat(2), rat(1)],
        ])
        assertMutantRejected(() => chk.passed, 'M09 indefinite matrix rejected by LDL^T')
      },
    },
    {
      id: 'M10',
      name: 'inject_gap_into_tier_c_countermodel',
      description: 'Injecting artificial mass gap 0.25 destroys the gapless Tier C violation of exp(-0.1 t)',
      run: () => {
        const cm = evaluateTierCFiniteLoopCountermodelTs(0.1, 20.0, { injectArtificialMassGap: 0.25 })
        assertMutantRejected(() => cm.exceedsExpBound, 'M10 Tier C gapless countermodel violation')
      },
    },
    {
      id: 'M11',
      name: 'omit_box_residual_absorption_in_dual_bound',
      description: 'Omitting exact |x_i| <= 1 box-residual absorption invalidates the certified dual bound',
      run: () => {
        const res = verifyRationalDualCertTs(1, 1, false, beta1Pair.lower_cert, {
          omitBoxResidualAbsorption: true,
        })
        assertMutantRejected(() => res.passed && res.exactBoundMatch, 'M11 box residual absorption')
      },
    },
    {
      id: 'M12',
      name: 'reuse_dir0_staple_pair_class_across_directions',
      description: 'Reusing dir-0 staple pair classes for all 12 D4 directions scrambles 44%-52% of loop pairs',
      run: () => {
        const aud = auditPerDirectionStaplePairClassTs({ reuseDir0ForAllDirs: true })
        assertMutantRejected(() => aud.all12Exact1331 && aud.misclassifiedPairCount === 0, 'M12 per-dir staple classes')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', '12/12 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 12, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // Gate 7: Repo hygiene leak scan & runtime/RSS budget
  await runGate('G07', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/D4LoopBootstrapSDP.lean',
      'code/compute/physics/d4-loop-bootstrap-sdp-rust/Cargo.toml',
      'code/compute/physics/d4-loop-bootstrap-sdp-rust/src/main.rs',
      'code/compute/physics/d4-loop-bootstrap-sdp.ts',
      'note/d4-loop-bootstrap-sdp.md',
    ]
    const leakRe = new RegExp(
      ['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'),
    )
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
    assert(wallMs < 10000, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 10000 ms budget`)
    assert(rssMb < 350, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 350 MB budget`)
    return `${scanned} owned files leak-free, Rust=${payload.wall_ms.toFixed(1)} ms, TS wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'd4-loop-bootstrap-sdp',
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
    console.log(`\n=== d4-loop-bootstrap-sdp (${payload.mode}) ===`)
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
