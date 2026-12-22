#!/usr/bin/env tsx
// Standalone deterministic verifier for the Refuto-style Lean 4.35.0 definition-perturbation
// and vacuity auditor (`task/check-lean-refuto.ts`).
//
// Strictly deterministic (zero Math.random(), zero wall-clock timings on stdout so repeated
// runs are bit-identical), fail-closed across:
//   1. Source hygiene & private-path audit of `task/check-lean-refuto.ts` and
//      `note/lean-refuto-definition-perturbation-audit.md`;
//   2. Static declaration parser & vacuity pre-scanner verification across all four target
//      Lean 4.35.0 modules (confirming 0 static errors, 12 public headline theorems, and
//      candid reporting of the `isFutureTimelike` symmetric-only-predicate advisory);
//   3. Live Lean 4.35.0 kernel `--self-test` suite (5 negative controls caught — including
//      private-helper vacuity and ill-typed cascading-error malformed-probe guard — plus 1
//      sound positive control killing 3/3 perturbations);
//   4. Live Lean 4.35.0 kernel definition-perturbation check on a production module
//      (`CrossedAODQLDPCExactDistanceAndZ3BProtonSafe5DSU5`, 2/2 perturbations killed,
//      distinct `candidateDefCount`, zero volatile `ms` fields by default);
//   5. Paired static & parser negative-control mutants via `runMutantSuite` (6/6 killed,
//      including comment-hidden trivial constant and `Fin`/`ZMod` abstract-only check).

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import {
  DEFAULT_AUDIT_MODULES,
  auditLeanModuleByName,
  collectHeadlineReferencedDefs,
  parseLeanDeclarations,
  resolveLeanEnvContext,
  runSelfTestSuite,
  scanStaticVacuity,
} from '../../task/check-lean-refuto'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

let assertionCount = 0

function assert(condition: unknown, message: string): asserts condition {
  assertionCount += 1
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function verifyStaticHygieneOnFiles(): void {
  const auditorPath = resolve(REPO_ROOT, 'task/check-lean-refuto.ts')
  const notePath = resolve(REPO_ROOT, 'note/lean-refuto-definition-perturbation-audit.md')
  assert(existsSync(auditorPath), 'task/check-lean-refuto.ts must exist')
  assert(existsSync(notePath), 'note/lean-refuto-definition-perturbation-audit.md must exist')

  const auditorSrc = readFileSync(auditorPath, 'utf8')
  const noteSrc = readFileSync(notePath, 'utf8')

  const forbiddenPatterns: readonly [string, RegExp][] = [
    ['absolute home path', /\/Users\/[A-Za-z0-9._-]+/],
    ['Math.random', /\bMath\.random\b/],
    ['rm/unlink deletion', /\b(?:unlinkSync|rmSync)\b/],
    ['local hostname', /\.local\b/],
  ]

  for (const [label, re] of forbiddenPatterns) {
    assert(!re.test(auditorSrc), `task/check-lean-refuto.ts must not contain ${label}`)
    assert(!re.test(noteSrc), `note/lean-refuto-definition-perturbation-audit.md must not contain ${label}`)
  }
}

function verifyStaticScanOnTargetModules(): void {
  assert(DEFAULT_AUDIT_MODULES.length === 4, 'Expected 4 default Refuto audit modules')
  let totalHeadlines = 0
  let sawFutureTimelikeAdvisory = false

  for (const modName of DEFAULT_AUDIT_MODULES) {
    const modPath = resolve(REPO_ROOT, `code/proof/Vibe/${modName}.lean`)
    assert(existsSync(modPath), `Target Lean module missing: ${modName}`)
    const src = readFileSync(modPath, 'utf8')
    const { defs, theorems } = parseLeanDeclarations(src)
    const headlines = theorems.filter(t => !t.isPrivate && t.name.startsWith('thm_'))
    const referenced = collectHeadlineReferencedDefs(defs, theorems)
    const findings = scanStaticVacuity(modName, src, defs, theorems)
    const errors = findings.filter(f => f.severity === 'error')

    assert(headlines.length === 3, `${modName}: expected 3 public headline theorems, got ${headlines.length}`)
    assert(referenced.size >= 3, `${modName}: expected >= 3 headline-referenced defs, got ${referenced.size}`)
    assert(errors.length === 0, `${modName}: unexpected static vacuity error: ${errors[0]?.detail ?? ''}`)

    if (
      modName === 'MultiPlaquette2TQLinkFermionAndCausalSetScattering' &&
      findings.some(f => f.rule === 'symmetric-only-predicate' && f.symbol === 'isFutureTimelike')
    ) {
      sawFutureTimelikeAdvisory = true
    }

    totalHeadlines += headlines.length
  }

  assert(totalHeadlines === 12, `Expected 12 total headlines across 4 modules, got ${totalHeadlines}`)
  assert(
    sawFutureTimelikeAdvisory,
    'Static scanner must surface candid symmetric-only-predicate advisory for isFutureTimelike',
  )
}

function checkStaticAcceptance(moduleName: string, source: string): void {
  const { defs, theorems } = parseLeanDeclarations(source)
  const findings = scanStaticVacuity(moduleName, source, defs, theorems)
  const errors = findings.filter(f => f.severity === 'error')
  if (errors.length > 0) {
    throw new Error(`Rejected static vacuity errors: ${errors.map(e => `${e.rule}:${e.symbol}`).join(', ')}`)
  }
}

async function verifyStaticNegativeControls(): Promise<number> {
  const mutants: MutantCase[] = [
    {
      id: 'RM1',
      name: 'M1_missing_scope_header',
      description: 'Static scanner rejects module missing Scope: header',
      run: () =>
        assertMutantRejected(() => {
          const badSrc = [
            '/-! Does not prove: anything. -/',
            'def w (n : Nat) : Nat := n + 1',
            'theorem thm_ok : w 1 = 2 := rfl',
          ].join('\n')
          checkStaticAcceptance('MutantMissingScope', badSrc)
        }, 'missing Scope header'),
    },
    {
      id: 'RM2',
      name: 'M2_missing_does_not_prove_header',
      description: 'Static scanner rejects module missing Does not prove: header',
      run: () =>
        assertMutantRejected(() => {
          const badSrc = [
            '/-! Scope: tiny test. -/',
            'def w (n : Nat) : Nat := n + 1',
            'theorem thm_ok : w 1 = 2 := rfl',
          ].join('\n')
          checkStaticAcceptance('MutantMissingDoesNotProve', badSrc)
        }, 'missing Does not prove header'),
    },
    {
      id: 'RM3',
      name: 'M3_trivial_constant_def_referenced_by_headline',
      description: 'Static scanner rejects trivial-constant def referenced by headline theorem',
      run: () =>
        assertMutantRejected(() => {
          const badSrc = [
            '/-! Scope: test. Does not prove: more. -/',
            'def zeroCoupling : Nat := 0',
            'theorem thm_zero_check : zeroCoupling + 1 = 1 := rfl',
          ].join('\n')
          checkStaticAcceptance('MutantTrivialDef', badSrc)
        }, 'trivial constant def'),
    },
    {
      id: 'RM4',
      name: 'M4_tautological_bare_true_headline',
      description: 'Static scanner rejects bare True headline conclusion',
      run: () =>
        assertMutantRejected(() => {
          const badSrc = [
            '/-! Scope: test. Does not prove: more. -/',
            'theorem thm_bare_true : True := trivial',
          ].join('\n')
          checkStaticAcceptance('MutantBareTrue', badSrc)
        }, 'tautological bare True headline'),
    },
    {
      id: 'RM5',
      name: 'M5_tautological_reflexivity_headline',
      description: 'Static scanner rejects syntactic reflexivity headline conclusion',
      run: () =>
        assertMutantRejected(() => {
          const badSrc = [
            '/-! Scope: test. Does not prove: more. -/',
            'def f (n : Nat) : Nat := 3 * n + 1',
            'theorem thm_refl (n : Nat) : f n = f n := rfl',
          ].join('\n')
          checkStaticAcceptance('MutantRefl', badSrc)
        }, 'tautological reflexivity headline'),
    },
    {
      id: 'RM6',
      name: 'M6_comment_hidden_trivial_constant_def',
      description: 'Static scanner strips comments in def bodyText and catches comment-hidden zero constant',
      run: () =>
        assertMutantRejected(() => {
          const badSrc = [
            '/-! Scope: test. Does not prove: more. -/',
            'def hiddenZero : Nat := /- decoy expression -/ 0 -- trailing comment',
            'theorem thm_hidden_zero : hiddenZero + 1 = 1 := rfl',
          ].join('\n')
          checkStaticAcceptance('MutantCommentHiddenZero', badSrc)
        }, 'comment-hidden trivial constant def'),
    },
  ]

  // Verify `Fin n` / `ZMod n` type indices do not suppress `abstract-only-headline-theorem`
  const abstractFinSrc = [
    '/-! Scope: test. Does not prove: more. -/',
    'def MyProp (v : Fin 4 -> Nat) (z : ZMod 9) : Prop := v = v',
    'theorem thm_abstract_fin (v : Fin 4 -> Nat) (z : ZMod 9) : MyProp v z -> MyProp v z := id',
  ].join('\n')
  const parsedAbs = parseLeanDeclarations(abstractFinSrc)
  const absFindings = scanStaticVacuity('AbstractFinTest', abstractFinSrc, parsedAbs.defs, parsedAbs.theorems)
  assert(
    absFindings.some(f => f.rule === 'abstract-only-headline-theorem' && f.symbol === 'thm_abstract_fin'),
    'Type-level Fin 4 / ZMod 9 must not suppress abstract-only-headline-theorem advisory',
  )

  const summary = await runMutantSuite(mutants)
  assert(
    summary.survived === 0 && summary.killed === mutants.length,
    'All static negative controls must be killed',
  )
  return summary.killed
}

async function main(): Promise<void> {
  verifyStaticHygieneOnFiles()
  verifyStaticScanOnTargetModules()
  const staticMutantsKilled = await verifyStaticNegativeControls()

  const leanEnv = resolveLeanEnvContext()
  assert(leanEnv.spec === 'leanprover/lean4:v4.35.0', `Unexpected Lean toolchain: ${leanEnv.spec}`)

  const selfTest = await runSelfTestSuite(leanEnv, 30_000, 2, false)
  assert(selfTest.cases.length === 6, `Expected 6 live self-test controls, got ${selfTest.cases.length}`)
  for (const c of selfTest.cases) {
    assert(c.passed, `Live Refuto self-test ${c.id} failed: ${c.detail}`)
    assert(c.ms === undefined, `Self-test ${c.id} must omit volatile ms when includeTiming=false`)
  }
  assert(selfTest.allPassed, 'All live Refuto self-test controls must pass')

  const liveProd = await auditLeanModuleByName(
    leanEnv,
    'CrossedAODQLDPCExactDistanceAndZ3BProtonSafe5DSU5',
    2,
    30_000,
    2,
    false,
  )
  assert(liveProd.passed, 'Live Refuto audit on CrossedAODQLDPCExactDistanceAndZ3BProtonSafe5DSU5 must pass')
  assert(
    liveProd.killedCount === 2 && liveProd.survivedCount === 0 && liveProd.malformedCount === 0,
    `Expected 2/2 killed on CrossedAODQLDPCExactDistanceAndZ3BProtonSafe5DSU5, got ${liveProd.killedCount}/${liveProd.probes.length}`,
  )
  assert(
    liveProd.candidateDefCount > 0 && liveProd.candidateDefCount <= liveProd.candidatePerturbationCount,
    `candidateDefCount (${liveProd.candidateDefCount}) must count distinct defs <= candidatePerturbationCount (${liveProd.candidatePerturbationCount})`,
  )
  for (const p of liveProd.probes) {
    assert(p.ms === undefined, `Probe ${p.targetDef} must omit volatile ms when includeTiming=false`)
  }

  console.log('========================================================================')
  console.log('LEAN REFUTO AUDITOR VERIFICATION LAB: PASS')
  console.log('========================================================================')
  console.log(`toolchain: ${leanEnv.spec}`)
  console.log(`target_modules_static_audited: ${DEFAULT_AUDIT_MODULES.length} (12 headline theorems, 0 static errors)`)
  console.log(`static_negative_controls_killed: ${staticMutantsKilled}/${staticMutantsKilled}`)
  console.log(`live_self_test_controls_passed: ${selfTest.cases.length}/${selfTest.cases.length}`)
  console.log(`live_production_mutants_killed: ${liveProd.killedCount}/${liveProd.probes.length}`)
  console.log(`assertions_passed: ${assertionCount}`)
}

main().catch(err => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exit(1)
})
