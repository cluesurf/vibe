#!/usr/bin/env tsx
// Fail-closed verifier for hurwitz-prime-orbit-blocking
// Supports --json and --allow-smoke. Runs 10/10 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  auditCoarseDispersionIsotropyTs,
  auditDistance2ScheduleTs,
  auditKerColor25Ts,
  auditQuotientOrbitsTs,
  auditUnitDiffCensusTs,
  type HurwitzPrimeOrbitPayload,
} from '../../code/compute/physics/hurwitz-prime-orbit-blocking'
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
  const rustDir = resolve(ROOT, 'code/compute/physics/hurwitz-prime-orbit-blocking-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as HurwitzPrimeOrbitPayload
  assert(
    payload.module === 'hurwitz-prime-orbit-blocking',
    `Unexpected module: ${payload.module}`,
  )

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/HurwitzPrimeOrbitDecomposition.lean')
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
      'thm_hpod_ker_25_coloring_eq_norm5_hurwitz_blocking',
      'thm_hpod_hurwitz_unit_difference_norms_and_free_action',
      'thm_hpod_prime_square_orbit_decomposition_and_p5_uniqueness',
      'thm_hpod_prime_scale_hierarchy_irrational_rotations',
      'thm_hpod_anti_numerology_scope_and_hyperbolic_boundary',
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
    return `5/5 thm_hpod_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Study 1 ker(h) = M_{q_5} D_4 unification & Hurwitz unit difference-norm census
  await runGate('G02', 'Study 1 ker(h) = M_{q_5} D_4 unification and 2T unit difference census', () => {
    const s1 = payload.study1_orbit_decomposition
    const u = s1.unit_diff_census
    assert(u.total_units === 24 && u.non_identity_units === 23, 'Expected 24 total / 23 non-id units')
    assert(u.norm_counts['1'] === 8, `Expected 8 norm-1 diffs, got ${u.norm_counts['1']}`)
    assert(u.norm_counts['2'] === 6, `Expected 6 norm-2 diffs, got ${u.norm_counts['2']}`)
    assert(u.norm_counts['3'] === 8, `Expected 8 norm-3 diffs, got ${u.norm_counts['3']}`)
    assert(u.norm_counts['4'] === 1, `Expected 1 norm-4 diff, got ${u.norm_counts['4']}`)

    const k = s1.ker_color25_unification
    assert(k.quotient_size === 25 && k.ball1_size === 25, 'Expected quotient size 25')
    assert(k.ball1_bijects_to_f5_sq, '{0} U D_4_roots must biject onto F_5^2')
    assert(k.all_mq5_images_have_color_zero && k.all_color_zero_in_mq5_d4, 'ker(h) = M_{q_5} D_4 failed')

    const tsU = auditUnitDiffCensusTs()
    assert(tsU.totalUnits === 24 && tsU.nonIdentityCount === 23, 'TS unit census mismatch')
    assert(
      tsU.counts[1] === 8 && tsU.counts[2] === 6 && tsU.counts[3] === 8 && tsU.counts[4] === 1,
      'TS unit difference norm histogram mismatch',
    )
    const tsK = auditKerColor25Ts()
    assert(tsK.ball1UniqueColors === 25 && tsK.allMq5Zero && tsK.kerEqualsMq5, 'TS ker(h) = M D_4 mismatch')
    return `23 non-id units {1:8, 2:6, 3:8, 4:1}, ker(h)=M_{q_5}D_4 verified across ${k.checked_lattice_box_points} box points`
  })

  // Gate 3: Study 1 Full D_4 / q D_4 Orbit Decomposition (primes, coprime-6 composites, non-free p=2,3)
  await runGate('G03', 'Study 1 D_4 / q D_4 free 2T orbits across primes, composites, and p=2,3 controls', () => {
    const s1 = payload.study1_orbit_decomposition
    assert(s1.all_coprime6_strictly_free, 'All coprime-to-6 quotients must be strictly free')
    assert(s1.unique_single_orbit_prime === 5, `Expected unique single-orbit prime 5, got ${s1.unique_single_orbit_prime}`)
    assert(s1.non_free_controls_have_stabilizers, 'p = 2, 3 controls must show nontrivial stabilizers')

    const expectedCounts: readonly [number, number][] = [
      [5, 1],
      [7, 2],
      [11, 5],
      [13, 7],
      [17, 12],
      [19, 15],
      [23, 22],
      [25, 26],
      [35, 51],
    ]
    for (const [m, expOrbits] of expectedCounts) {
      const entry = s1.quotients.find((e) => e.norm === m)
      assert(entry !== undefined, `Missing quotient entry for norm ${m}`)
      assert(entry!.all_nonzero_orbits_size_24, `Norm ${m} must decompose strictly into size-24 orbits`)
      assert(entry!.orbit_count === expOrbits, `Norm ${m}: expected ${expOrbits} orbits, got ${entry!.orbit_count}`)
      assert(entry!.max_stabilizer_order === 1, `Norm ${m}: expected max stabilizer 1`)
    }

    const p2 = s1.quotients.find((e) => e.norm === 2)
    const p3 = s1.quotients.find((e) => e.norm === 3)
    assert(p2 !== undefined && !p2.all_nonzero_orbits_size_24 && p2.max_stabilizer_order === 8, 'p=2 control mismatch')
    assert(p3 !== undefined && !p3.all_nonzero_orbits_size_24 && p3.max_stabilizer_order === 3, 'p=3 control mismatch')

    // Independent TS verification across p in {2, 3, 5, 7, 11, 13, 17, 19, 23} and m in {25, 35}
    for (const entry of s1.quotients) {
      const tsO = auditQuotientOrbitsTs(entry.q)
      assert(tsO.norm === entry.norm && tsO.quotientSize === entry.quotient_size, `TS size mismatch at ${entry.label}`)
      assert(tsO.orbitCount === entry.orbit_count, `TS orbit count mismatch at ${entry.label}`)
      assert(tsO.allOrbits24 === entry.all_nonzero_orbits_size_24, `TS freeness mismatch at ${entry.label}`)
      assert(tsO.maxStabilizer === entry.max_stabilizer_order, `TS stabilizer mismatch at ${entry.label}`)
    }
    return `11/11 quotients verified (primes 5..23 + composites 25,35 free; p=2 stab=8, p=3 stab=3)`
  })

  // Gate 4: Study 2 Multiscale RG Voronoi Blocks, BZ Aliasing, and O(a^4) Isotropy vs Z^4
  await runGate('G04', 'Study 2 multiscale RG Voronoi blocks, BZ aliasing, and O(a^4) isotropy vs Z^4', () => {
    const s2 = payload.study2_multiscale_rg
    const expectedBlocks = ALLOW_SMOKE ? 2 : 4
    assert(
      s2.d4_prime_blocks.length === expectedBlocks,
      `Expected ${expectedBlocks} prime blocks, got ${s2.d4_prime_blocks.length}`,
    )
    assert(s2.z4_controls.length === 3, `Expected 3 Z^4 controls, got ${s2.z4_controls.length}`)
    assert(s2.p5_has_tightest_coarse_uv_resolution, 'p = 5 must have tightest UV resolution per blocking step')
    assert(s2.d4_beats_z4_isotropy_factor_at_k050 > 150.0, `Expected >150x isotropy gain, got ${s2.d4_beats_z4_isotropy_factor_at_k050}`)

    const a50Ref = s2.d4_prime_blocks[0]!.coarse_d4_anisotropy_k050
    for (const blk of s2.d4_prime_blocks) {
      assert(blk.rotation_orthogonality_err < 1e-14, `p=${blk.p} rotation orthogonality err too large`)
      assert(blk.all_strict_voronoi_shells_2t_invariant, `p=${blk.p} Voronoi shells not 2T-invariant`)
      assert(blk.coarse_d4_anisotropy_k050 < 1e-4, `p=${blk.p} coarse anisotropy unexpectedly large`)
      assertClose(
        blk.coarse_d4_anisotropy_k050,
        a50Ref,
        1e-10,
        `SO(4) isometry across primes at p=${blk.p}`,
      )
      const tsIso = auditCoarseDispersionIsotropyTs(blk.q)
      assertClose(tsIso.d4AnisotropyK050, blk.coarse_d4_anisotropy_k050, 1e-12, `TS vs Rust D_4 anisotropy p=${blk.p}`)
    }
    const tsIso5 = auditCoarseDispersionIsotropyTs([1, 2, 0, 0])
    assertClose(
      tsIso5.improvementFactor,
      s2.d4_beats_z4_isotropy_factor_at_k050,
      1e-6,
      'TS vs Rust isotropy improvement factor',
    )
    return `${s2.d4_prime_blocks.length} prime blocks 2T-invariant & SO(4)-isometric (${a50Ref.toExponential(3)}), D_4 beats Z^4 by ${s2.d4_beats_z4_isotropy_factor_at_k050.toFixed(1)}x at |k_c|=0.50`
  })

  // Gate 5: Study 3 Conflict-Free Parallel Schedules & 2T-Symmetric Quotient Codes
  await runGate('G05', 'Study 3 distance-2 conflict-free schedules and 2T-symmetric quotient codes', () => {
    const s3 = payload.study3_schedules_and_codes
    assert(s3.sharp_minimum_distance2_colors === 25, 'Expected sharp minimum 25 colors')
    assert(s3.p5_achieves_sharp_minimum, 'p = 5 must achieve sharp minimum distance-2 schedule')
    assert(s3.all_2t_commutation_residuals_below_1e_15, '2T commutation residuals must be < 1e-15')
    assert(
      s3.flat_quotient_codes_give_asymptotic_distance_scaling === false,
      'Flat quotient codes must candidly report false for asymptotic distance scaling',
    )

    for (const sch of s3.schedules) {
      const tsS = auditDistance2ScheduleTs(sch.q)
      assert(tsS.numColors === sch.num_colors, `Schedule color count mismatch at p=${sch.p}`)
      assert(tsS.d1Collisions === sch.distance1_collisions, `d1 collision mismatch at p=${sch.p}`)
      assert(tsS.d2Collisions === sch.distance2_collisions, `d2 collision mismatch at p=${sch.p}`)
      assert(tsS.conflictFreeD2 === sch.distance2_conflict_free, `d2 conflict-free mismatch at p=${sch.p}`)
      if (sch.p >= 5) {
        assert(sch.distance2_conflict_free, `p=${sch.p} must be distance-2 conflict-free`)
      } else {
        assert(!sch.distance2_conflict_free, `p=${sch.p} must fail distance-2 conflict-free check`)
      }
    }

    assert(s3.quotient_codes.length === 4, 'Expected 4 quotient code entries for p in {5, 7, 11, 13}')
    for (const c of s3.quotient_codes) {
      assert(c.cayley_2t_commutation_max_residual < 1e-15, `Cayley 2T residual too large at p=${c.p}`)
      assert(c.orbit_check_2t_invariance_max_residual < 1e-15, `Orbit check 2T residual too large at p=${c.p}`)
      assert(c.orbit_css_gf2_self_orthogonal && c.orbit_css_gf3_self_orthogonal, `Orbit CSS self-orthogonality failed at p=${c.p}`)
      assert(c.orbit_css_d_exact === 2, `Orbit CSS exact distance must be constant d=2 at p=${c.p}`)
      assertClose(c.orbit_css_rate, 11 / 12, 1e-14, `Orbit CSS rate at p=${c.p}`)
    }
    return `Sharp min 25 colors at p=5 (0 collisions vs p=2:168, p=3:48); 4/4 codes 2T-commuting (<1e-15), candid constant d=2`
  })

  // Gate 6: Candid Tier C Honesty Flags & Technical Dossier Hygiene
  await runGate('G06', 'Candid Tier C anti-numerology honesty flags and technical dossier', () => {
    const h = payload.tier_c_honesty
    assert(h.ker_25_coloring_eq_norm5_blocking_proved === true, 'ker_25 flag must be true')
    assert(h.bezout_free_action_coprime6_proved === true, 'bezout_free_action flag must be true')
    assert(h.p5_unique_single_orbit_prime_proved === true, 'p5_unique flag must be true')
    assert(h.divisibility_24_divides_m2_minus_1_holds_for_composites === true, 'composites divisibility flag must be true')
    assert(h.divisibility_alone_forces_24cell_universe === false, 'anti-numerology flag must be candidly false')
    assert(h.curved_3434_hyperbolic_blocking_lift_proved === false, 'curved {3,4,3,4} lift flag must be candidly false')
    assert(h.flat_quotient_codes_yield_asymptotic_qldpc_distance === false, 'flat qLDPC scaling flag must be candidly false')

    const notePath = resolve(ROOT, 'note/hurwitz-prime-orbit-blocking.md')
    assert(existsSync(notePath), `Missing technical dossier: ${notePath}`)
    const noteText = readFileSync(notePath, 'utf8')
    assert(noteText.length > 2000, 'Technical dossier is unexpectedly short')
    assert(!/\u2014/.test(noteText), 'Em-dash forbidden in technical dossier')
    assert(!/;/.test(noteText), 'Semicolon forbidden in technical dossier')
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    assert(!bannedWordRe.test(noteText), 'Forbidden terminology found in technical dossier')
    return '7/7 Tier C honesty flags strictly candid (3 open/negative boundaries false), dossier clean'
  })

  // Gate 7: 10/10 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'wrong_coloring_weight_x0_plus_3x1',
      description: 'Changing coloring weight from x_0 + 2 x_1 to x_0 + 3 x_1 breaks ker(h) = M_{q_5} D_4',
      run: () => {
        const mut = auditKerColor25Ts({ colorWeight: 3 })
        assertMutantRejected(
          () => mut.allMq5Zero && mut.kerEqualsMq5,
          'M01 exact ker(h) = M_{q_5} D_4 unification',
        )
      },
    },
    {
      id: 'M02',
      name: 'claim_p3_is_free_action',
      description: 'Testing p = 3 (q_3 = 1 + i + j) against free 2T-orbit predicate exposes stabilizer order 3',
      run: () => {
        const mut = auditQuotientOrbitsTs([1, 1, 1, 0])
        assertMutantRejected(
          () => mut.allOrbits24 && mut.maxStabilizer === 1,
          'M02 p = 3 non-free stabilizer obstruction',
        )
      },
    },
    {
      id: 'M03',
      name: 'claim_p2_is_free_action',
      description: 'Testing p = 2 (q_2 = 1 + i) against free 2T-orbit predicate exposes stabilizer order 8',
      run: () => {
        const mut = auditQuotientOrbitsTs([1, 1, 0, 0])
        assertMutantRejected(
          () => mut.allOrbits24 && mut.maxStabilizer === 1,
          'M03 p = 2 non-free stabilizer obstruction',
        )
      },
    },
    {
      id: 'M04',
      name: 'wrong_orbit_count_p11',
      description: 'Perturbing orbit-count divisor from 24 to 12 breaks exact orbit count 5 at p = 11',
      run: () => {
        const mut = auditQuotientOrbitsTs([1, 1, 3, 0], { orbitDivisor: 12 })
        assertMutantRejected(
          () => mut.orbitCount === mut.expectedOrbits,
          'M04 exact (p^2 - 1)/24 orbit count at p = 11',
        )
      },
    },
    {
      id: 'M05',
      name: 'break_d4_parity_on_q7',
      description: 'Perturbing q_7 from (1,1,1,2) to even-norm (1,1,1,1) breaks norm 7 and D_4 parity iff',
      run: () => {
        const mut = auditQuotientOrbitsTs([1, 1, 1, 1])
        assertMutantRejected(
          () => mut.norm === 7 && mut.preservesD4ParityIff,
          'M05 q_7 norm 7 and D_4 parity preservation',
        )
      },
    },
    {
      id: 'M06',
      name: 'claim_p7_is_single_orbit',
      description: 'Testing single-orbit transitivity at p = 7 fails because 48/24 = 2 orbits',
      run: () => {
        const mut = auditQuotientOrbitsTs([1, 1, 1, 2])
        assertMutantRejected(
          () => mut.allOrbits24 && mut.orbitCount === 1,
          'M06 p = 5 uniqueness as single-orbit prime quotient',
        )
      },
    },
    {
      id: 'M07',
      name: 'break_conflict_free_distance2_coloring',
      description: 'Using p = 3 (9 colors) instead of p = 5 (25 colors) creates 48 distance-2 collisions',
      run: () => {
        const mut = auditDistance2ScheduleTs([1, 1, 1, 0])
        assertMutantRejected(
          () => mut.conflictFreeD2 && mut.d2Collisions === 0,
          'M07 zero-collision distance-2 schedule',
        )
      },
    },
    {
      id: 'M08',
      name: 'drop_half_integer_units_breaks_2t_diff_census',
      description: 'Dropping the 16 half-integer Hurwitz units breaks 23 non-identity units and norm-1/3 census',
      run: () => {
        const mut = auditUnitDiffCensusTs({ dropHalfUnits: true })
        assertMutantRejected(
          () =>
            mut.nonIdentityCount === 23 &&
            mut.counts[1] === 8 &&
            mut.counts[3] === 8,
          'M08 exact 23-element 2T difference-norm census',
        )
      },
    },
    {
      id: 'M09',
      name: 'swap_d4_to_z4_stencil_destroys_o4_isotropy',
      description: 'Replacing D_4 coarse stencil with Z^4 axial stencil collapses isotropy gain to 1x',
      run: () => {
        const mut = auditCoarseDispersionIsotropyTs([1, 2, 0, 0], { useZ4Stencil: true })
        assertMutantRejected(
          () => mut.improvementFactor > 100,
          'M09 D_4 coarse Laplacian O(a^4) rotational isotropy advantage',
        )
      },
    },
    {
      id: 'M10',
      name: 'corrupt_composite_m25_orbit_expectation',
      description: 'Claiming composite m = 25 is non-free fails because q_25 = (-3,4,0,0) has 26 exact free 24-orbits',
      run: () => {
        const mut = auditQuotientOrbitsTs([-3, 4, 0, 0])
        assertMutantRejected(
          () => !mut.allOrbits24 || mut.orbitCount !== 26,
          'M10 anti-numerology composite m = 25 exact 26 free orbits',
        )
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G07', '10/10 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 10, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // Gate 8: Repo hygiene leak scan, forbidden-word check, and runtime/RSS budget
  await runGate('G08', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/HurwitzPrimeOrbitDecomposition.lean',
      'code/compute/physics/hurwitz-prime-orbit-blocking-rust/src/main.rs',
      'code/compute/physics/hurwitz-prime-orbit-blocking.ts',
      'note/hurwitz-prime-orbit-blocking.md',
    ]
    const leakRe = new RegExp(
      ['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'),
    )
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      assert(existsSync(abs), `Missing owned file: ${rel}`)
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      assert(!bannedWordRe.test(content), `Forbidden terminology detected in ${rel}`)
      scanned += 1
    }
    assert(payload.wall_ms <= 30000, `Rust wall time ${payload.wall_ms.toFixed(1)} ms exceeded 30000 ms budget`)
    const wallMs = performance.now() - t0All
    const rssMb = process.memoryUsage().rss / (1024 * 1024)
    assert(wallMs < 5000, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 5000 ms budget`)
    assert(rssMb < 256, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB budget`)
    return `${scanned} owned files clean, Rust=${payload.wall_ms.toFixed(1)} ms, TS wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'hurwitz-prime-orbit-blocking',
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
    console.log(`\n=== hurwitz-prime-orbit-blocking (${payload.mode}) ===`)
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
