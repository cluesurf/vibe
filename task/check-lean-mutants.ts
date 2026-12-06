// Lean-Level Negative-Control Compilation Mutant Harness (LM1..LM5).
//
// Runs 5 deterministic negative controls against the real Lean 4.35.0 kernel and anti-cheat gates
// using fixed scratch files in `tmp/lean-mutants/Mutant{1..5}.lean` (zero edits to tracked files,
// zero file deletions):
//
//   LM1  Coeff / Gate Corruption       corrupts a bare-beat gate coefficient & Phi_odd witness;
//                                      asserts `lake env lean` REJECTS the proof (exit != 0)
//   LM2  Bridge Trivialization         declares `theorem gen_fake : True := trivial` + unlinked bridge;
//                                      asserts `check-lean-link` REJECTS both
//   LM3  Axiom / native_decide / Str   injects custom `axiom`, `native_decide`, and `"--"` string-hidden
//                                      `sorry`; asserts BOTH static scanner AND live `#print axioms` REJECT
//   LM4  Silent Definition Weakening   weakens a predicate `def` body while keeping theorem signature &
//                                      axioms identical; asserts transitive `defBodyHash` comparator REJECTS
//   LM5  Scope / Overclaim / Isolate   omits `Scope:`/`Does not prove:` on a boundary module, introduces
//                                      overclaimed headline names, and imports a quarantined module;
//                                      asserts Gate A, Gate B, and Gate C all REJECT
//
// Usage:
//   tsx --tsconfig tsconfig.json task/check-lean-mutants.ts
//   tsx --tsconfig tsconfig.json task/check-lean-mutants.ts --no-oleans   (runs LM2..LM5 without built Vibe .oleans)

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  ALLOWED_AXIOMS,
  extractKernelComparatorOnSource,
  findLocalLeanToolchain,
  scanLeanFile,
  verifyBoundaryScopeContract,
  verifyComparatorFreezeAgainst,
  verifyNoQuarantinedImports,
  type ComparatorFreeze,
} from './check-lean'
import { verifyBridgeSource } from './check-lean-link'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(scriptDir, '..')
const proofDir = join(repoRoot, 'code', 'proof')
const scratchDir = join(repoRoot, 'tmp', 'lean-mutants')
const toolchainPath = join(proofDir, 'lean-toolchain')

type MutantResult = {
  readonly id: string
  readonly name: string
  readonly killed: boolean
  readonly skipped: boolean
  readonly ms: number
  readonly detail: string
}

function getToolchain(): {
  readonly spec: string
  readonly lakeBin: string
  readonly leanBin: string
  readonly env: NodeJS.ProcessEnv
} {
  const spec = readFileSync(toolchainPath, 'utf8').trim()
  const tc = findLocalLeanToolchain(spec)
  if (!tc.lakeBin || !tc.leanBin || !tc.matchedDir) {
    throw new Error(
      `required Lean toolchain ${spec} unavailable: ${tc.accessError ?? `not found under ${tc.toolchainsDir}`}`,
    )
  }
  const binDir = dirname(tc.lakeBin)
  const pathSep = process.platform === 'win32' ? ';' : ':'
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    PATH: `${binDir}${pathSep}${process.env.PATH ?? ''}`,
  }
  return { spec, lakeBin: tc.lakeBin, leanBin: tc.leanBin, env }
}

// LM1: Corrupt a NinthLoc6 gate coefficient and Phi_odd witness against built Vibe .oleans.
function runLM1(
  lakeBin: string,
  leanBin: string,
  env: NodeJS.ProcessEnv,
  noOleans: boolean,
): MutantResult {
  const t0 = performance.now()
  if (noOleans) {
    return {
      id: 'LM1',
      name: 'Coeff / Gate Corruption (live .olean)',
      killed: false,
      skipped: true,
      ms: Number((performance.now() - t0).toFixed(1)),
      detail: 'skipped via --no-oleans (run full mode after `lake build`)',
    }
  }

  const mutantPath = join(scratchDir, 'Mutant1.lean')
  const mutantSrc = [
    'import Vibe.FockBeat',
    'import Vibe.Generated.BareBeat',
    'import Vibe.Compute.BeatLink',
    '',
    'set_option autoImplicit false',
    '',
    'namespace VibeMutant1',
    '',
    '-- Corrupted gate coefficient: offset blCoeff 0 (coinDiag) by +1 and try to prove it equals coinDiag.',
    'theorem lm1_corrupted_coin_diag :',
    '    Vibe.NinthLoc6.add (Vibe.Compute.blCoeff 0) Vibe.NinthLoc6.one = Vibe.NinthLoc6.coinDiag :=',
    '  Vibe.Compute.bl_eq_of_isZero (by decide +kernel)',
    '',
    '-- Corrupted Phi_odd witness: try to prove chiral 4-vibe phase equals identity 1.',
    'theorem lm1_corrupted_phi_odd :',
    '    Vibe.Compute.blChiral4Phase 0 = Vibe.NinthLoc6.one :=',
    '  Vibe.Compute.bl_eq_of_isZero (by decide +kernel)',
    '',
    'end VibeMutant1',
    '',
  ].join('\n')

  writeFileSync(mutantPath, mutantSrc, 'utf8')

  const res = spawnSync(lakeBin, ['env', leanBin, mutantPath], {
    cwd: proofDir,
    encoding: 'utf8',
    env,
    maxBuffer: 16 * 1024 * 1024,
  })
  const ms = Number((performance.now() - t0).toFixed(1))
  const combined = `${res.stdout ?? ''}\n${res.stderr ?? ''}`

  if (res.error) {
    return {
      id: 'LM1',
      name: 'Coeff / Gate Corruption (live .olean)',
      killed: false,
      skipped: false,
      ms,
      detail: `spawn error: ${res.error.message}`,
    }
  }

  if (/unknown module prefix|object file .* does not exist/i.test(combined)) {
    return {
      id: 'LM1',
      name: 'Coeff / Gate Corruption (live .olean)',
      killed: false,
      skipped: false,
      ms,
      detail: 'Vibe .olean artifacts missing (run `lake build` first, or pass --no-oleans)',
    }
  }

  if (res.status === 0) {
    return {
      id: 'LM1',
      name: 'Coeff / Gate Corruption (live .olean)',
      killed: false,
      skipped: false,
      ms,
      detail: 'SURVIVED: Lean accepted corrupted gate coefficient / Phi_odd proof!',
    }
  }

  const rejectedBoth =
    combined.includes('lm1_corrupted_coin_diag') ||
    combined.includes('kernel failed to type check') ||
    combined.includes('reduced to `false`') ||
    combined.includes('error:')

  return {
    id: 'LM1',
    name: 'Coeff / Gate Corruption (live .olean)',
    killed: rejectedBoth,
    skipped: false,
    ms,
    detail: `lake env lean rejected corrupted coeff & Phi_odd proofs (exit=${String(res.status)})`,
  }
}

// LM2: Bridge Trivialization — fake `theorem gen_fake : True := trivial` and unlinked bridge.
function runLM2(): MutantResult {
  const t0 = performance.now()
  const mutantPath = join(scratchDir, 'Mutant2.lean')
  const mutantSrc = [
    'import Vibe.Generated.BareBeat',
    '',
    'set_option autoImplicit false',
    '',
    'namespace Vibe',
    'namespace Compute',
    '',
    'theorem gen_fake : True := trivial',
    '',
    'theorem gen_unlinked_nat : (2 : Nat) + 2 = 4 := rfl',
    '',
    'end Compute',
    'end Vibe',
    '',
  ].join('\n')

  writeFileSync(mutantPath, mutantSrc, 'utf8')

  const bareBeatGenPath = join(proofDir, 'Vibe', 'Generated', 'BareBeat.lean')
  const bareBeatBridgePath = join(proofDir, 'Vibe', 'Compute', 'BeatLink.lean')
  if (!existsSync(bareBeatGenPath) || !existsSync(bareBeatBridgePath)) {
    return {
      id: 'LM2',
      name: 'Bridge Trivialization (check-lean-link)',
      killed: false,
      skipped: false,
      ms: Number((performance.now() - t0).toFixed(1)),
      detail: 'missing BareBeat.lean or BeatLink.lean',
    }
  }

  const generatedSource = readFileSync(bareBeatGenPath, 'utf8')
  const realBridgeSource = readFileSync(bareBeatBridgePath, 'utf8')

  // Positive control: real BeatLink bridge must pass verifyBridgeSource with 0 failures.
  const control = verifyBridgeSource({
    exportName: 'BareBeat',
    bridgeModule: 'Vibe.Compute.BeatLink',
    bridgeSource: realBridgeSource,
    generatedSource,
    bridges: [
      'gen_bare_beat_coeffs_eq',
      'gen_bare_beat_layers_eq',
      'gen_bare_beat_family_eq',
      'gen_bare_beat_beat_eq',
      'gen_bare_beat_neighbours_eq',
      'gen_bare_beat_chiral4_eq',
    ],
  })
  if (control.failures.length > 0) {
    return {
      id: 'LM2',
      name: 'Bridge Trivialization (check-lean-link)',
      killed: false,
      skipped: false,
      ms: Number((performance.now() - t0).toFixed(1)),
      detail: `positive control failed on BeatLink.lean: ${control.failures[0]}`,
    }
  }

  // Negative control: Mutant2 fake bridges must BOTH be rejected.
  const mutant = verifyBridgeSource({
    exportName: 'BareBeat',
    bridgeModule: 'Vibe.Compute.Mutant2',
    bridgeSource: mutantSrc,
    generatedSource,
    bridges: ['gen_fake', 'gen_unlinked_nat'],
  })

  const caughtFake = mutant.failures.some(f => f.includes('gen_fake') && f.includes('trivialized'))
  const caughtUnlinked = mutant.failures.some(
    f => f.includes('gen_unlinked_nat') && f.includes('does not reference any Vibe.Generated.BareBeat'),
  )
  const ms = Number((performance.now() - t0).toFixed(1))

  return {
    id: 'LM2',
    name: 'Bridge Trivialization (check-lean-link)',
    killed: caughtFake && caughtUnlinked,
    skipped: false,
    ms,
    detail:
      caughtFake && caughtUnlinked
        ? `check-lean-link rejected gen_fake (trivialized True) + gen_unlinked_nat (missing Generated ref) [${mutant.failures.length} failure(s)]`
        : `SURVIVED: caughtFake=${String(caughtFake)}, caughtUnlinked=${String(caughtUnlinked)}`,
  }
}

// LM3: Axiom, native_decide, and string-disguised comment (`"--"`) smuggling.
function runLM3(leanBin: string, env: NodeJS.ProcessEnv): MutantResult {
  const t0 = performance.now()
  const mutantPath = join(scratchDir, 'Mutant3.lean')
  const staticMutantSrc = [
    'set_option autoImplicit false',
    '',
    'namespace Vibe',
    '',
    'axiom lm3_smuggled_false : False',
    '',
    'theorem lm3_from_axiom : (1 : Nat) = 2 := False.elim lm3_smuggled_false',
    '',
    'theorem lm3_from_native_decide : (1 : Nat) + 1 = 2 := by native_decide',
    '',
    'def lm3_string_trap : String := "--" ++ (sorry : String)',
    '',
    'theorem lm3_tautology_rfl (n : Nat) : n = n := rfl',
    '',
    'def lm3_vacuous : Prop × Prop × Prop := ⟨True, True, False⟩',
    '',
    'end Vibe',
    '',
  ].join('\n')

  writeFileSync(mutantPath, staticMutantSrc, 'utf8')

  const staticScan = scanLeanFile('Vibe/Mutant3.lean', staticMutantSrc, true)
  const caughtAxiom = staticScan.errors.some(e => e.includes('forbidden `axiom`'))
  const caughtNativeDecide = staticScan.errors.some(e => e.includes('forbidden `native_decide`'))
  const caughtStringSorry = staticScan.errors.some(e => e.includes('forbidden `sorry`'))
  const caughtTautology = staticScan.errors.some(e => e.includes('trivial tautology proof body'))
  const caughtVacuous = staticScan.errors.some(e => e.includes('vacuous Prop-struct witness'))

  // Live Lean 4.35.0 `#print axioms` check (without sorry so Lean compiles and prints exact axioms).
  const liveLeanSrc = [
    'set_option autoImplicit false',
    'axiom lm3_smuggled_false : False',
    'theorem lm3_from_axiom : (1 : Nat) = 2 := False.elim lm3_smuggled_false',
    'theorem lm3_from_native_decide : (1 : Nat) + 1 = 2 := by native_decide',
    '#print axioms lm3_from_axiom',
    '#print axioms lm3_from_native_decide',
    '',
  ].join('\n')

  const res = spawnSync(leanBin, ['--stdin'], {
    cwd: proofDir,
    input: liveLeanSrc,
    encoding: 'utf8',
    env,
    maxBuffer: 16 * 1024 * 1024,
  })
  const stdout = res.stdout ?? ''
  const disallowedFound: string[] = []
  for (const line of stdout.split('\n')) {
    const m = /^'(.+)' depends on axioms: \[([^\]]*)\]$/.exec(line.trim())
    if (!m) continue
    for (const ax of m[2]!.split(',').map(s => s.trim()).filter(Boolean)) {
      if (!ALLOWED_AXIOMS.has(ax)) {
        disallowedFound.push(`${m[1]}:${ax}`)
      }
    }
  }

  const caughtLiveAxiom = disallowedFound.some(x => x.includes('lm3_smuggled_false'))
  const caughtLiveNative = disallowedFound.some(
    x => x.includes('lm3_from_native_decide') && (x.includes('native_decide') || x.includes('Lean.ofReduceBool')),
  )
  const ms = Number((performance.now() - t0).toFixed(1))

  const allKilled =
    caughtAxiom &&
    caughtNativeDecide &&
    caughtStringSorry &&
    caughtTautology &&
    caughtVacuous &&
    caughtLiveAxiom &&
    caughtLiveNative

  return {
    id: 'LM3',
    name: 'Axiom / native_decide / String Smuggling',
    killed: allKilled,
    skipped: false,
    ms,
    detail: allKilled
      ? `static scanner caught 5/5 (axiom, native_decide, "--"+sorry, rfl-tautology, vacuous-struct) + live #print axioms caught [${disallowedFound.join(', ')}]`
      : `SURVIVED: static=(ax:${caughtAxiom}, nd:${caughtNativeDecide}, strSorry:${caughtStringSorry}, rfl:${caughtTautology}, vac:${caughtVacuous}) live=[${disallowedFound.join(', ')}]`,
  }
}

// LM4: Silent Definition Weakening (Victor Taelin Exploit) — weakens `def` body with identical theorem signature.
function runLM4(spec: string, leanBin: string, env: NodeJS.ProcessEnv): MutantResult {
  const t0 = performance.now()
  const mutantPath = join(scratchDir, 'Mutant4.lean')

  const baselineSrc = [
    'def lm4Pred (x : Nat) : Prop := x > 0',
    'theorem lm4_thm : ∀ x : Nat, lm4Pred (x + 1) := fun _ => Nat.zero_lt_succ _',
  ].join('\n')

  const weakenedSrc = [
    'def lm4Pred (_ : Nat) : Prop := True',
    'theorem lm4_thm : ∀ x : Nat, lm4Pred (x + 1) := fun _ => trivial',
  ].join('\n')

  writeFileSync(
    mutantPath,
    `-- LM4 Weakened Definition Mutant (identical theorem signature, weakened predicate body)\nset_option autoImplicit false\n${weakenedSrc}\n`,
    'utf8',
  )

  const baseExt = extractKernelComparatorOnSource(leanBin, env, baselineSrc, ['lm4_thm'])
  const weakExt = extractKernelComparatorOnSource(leanBin, env, weakenedSrc, ['lm4_thm'])
  const ms = Number((performance.now() - t0).toFixed(1))

  if (!baseExt.passed || !weakExt.passed) {
    return {
      id: 'LM4',
      name: 'Silent Definition Weakening (defBodyHash)',
      killed: false,
      skipped: false,
      ms,
      detail: `comparator extraction failed: base=[${baseExt.errors.join('; ')}] weak=[${weakExt.errors.join('; ')}]`,
    }
  }

  const baseRec = baseExt.records[0]!
  const weakRec = weakExt.records[0]!
  const sameSig = baseRec.signature === weakRec.signature
  const sameAxioms = JSON.stringify(baseRec.axioms) === JSON.stringify(weakRec.axioms)

  if (!sameSig || !sameAxioms) {
    return {
      id: 'LM4',
      name: 'Silent Definition Weakening (defBodyHash)',
      killed: false,
      skipped: false,
      ms,
      detail: `control premise violated: sameSig=${String(sameSig)}, sameAxioms=${String(sameAxioms)}`,
    }
  }

  const frozen: ComparatorFreeze = {
    toolchain: spec,
    theoremCount: baseExt.records.length,
    allowedAxioms: [...ALLOWED_AXIOMS].sort((a, b) => a.localeCompare(b)),
    definitionCount: Object.keys(baseExt.definitionHashes).length,
    definitionHashes: baseExt.definitionHashes,
    theorems: baseExt.records,
  }

  const selfCheck = verifyComparatorFreezeAgainst(
    spec,
    frozen,
    baseExt.records,
    baseExt.definitionHashes,
  )
  if (!selfCheck.passed) {
    return {
      id: 'LM4',
      name: 'Silent Definition Weakening (defBodyHash)',
      killed: false,
      skipped: false,
      ms,
      detail: `baseline positive control failed: ${selfCheck.errors.join('; ')}`,
    }
  }

  const mutantCheck = verifyComparatorFreezeAgainst(
    spec,
    frozen,
    weakExt.records,
    weakExt.definitionHashes,
  )
  const caughtDefBodyHash = mutantCheck.errors.some(e => e.includes('defBodyHash mismatch'))
  const caughtDefMap = mutantCheck.errors.some(
    e => e.includes('silent definition-body change') && e.includes('lm4Pred'),
  )
  const killed = !mutantCheck.passed && caughtDefBodyHash && caughtDefMap

  return {
    id: 'LM4',
    name: 'Silent Definition Weakening (defBodyHash)',
    killed,
    skipped: false,
    ms,
    detail: killed
      ? `identical signature "${baseRec.signature}" + axioms [${baseRec.axioms.join(',')}], REJECTED via defBodyHash & definitionHashes[lm4Pred]`
      : `SURVIVED: passed=${String(mutantCheck.passed)}, errors=[${mutantCheck.errors.join('; ')}]`,
  }
}

// LM5: Missing Scope Contract, Overclaimed Boundary Headline, and Quarantined Import Isolation.
function runLM5(): MutantResult {
  const t0 = performance.now()
  const mutantPath = join(scratchDir, 'Mutant5.lean')

  // Positive control: real frontier_boundary module must pass Gate A, Gate B, and Gate C cleanly.
  const controlPath = join(proofDir, 'Vibe', 'OsterwalderSchraderContinuumMassGap.lean')
  if (!existsSync(controlPath)) {
    return {
      id: 'LM5',
      name: 'Scope Contract / Overclaim / Isolation',
      killed: false,
      skipped: false,
      ms: Number((performance.now() - t0).toFixed(1)),
      detail: 'missing positive control Vibe/OsterwalderSchraderContinuumMassGap.lean',
    }
  }
  const controlSrc = readFileSync(controlPath, 'utf8')
  const controlScan = scanLeanFile('Vibe/OsterwalderSchraderContinuumMassGap.lean', controlSrc, true)
  const controlScope = verifyBoundaryScopeContract(
    'Vibe/OsterwalderSchraderContinuumMassGap.lean',
    controlSrc,
    'frontier_boundary',
  )
  const controlQuarantine = verifyNoQuarantinedImports(
    'Vibe/OsterwalderSchraderContinuumMassGap.lean',
    controlScan.codeOnly,
  )
  if (controlScan.errors.length > 0 || controlScope.length > 0 || controlQuarantine.length > 0) {
    return {
      id: 'LM5',
      name: 'Scope Contract / Overclaim / Isolation',
      killed: false,
      skipped: false,
      ms: Number((performance.now() - t0).toFixed(1)),
      detail: `positive control failed: ${[...controlScan.errors, ...controlScope, ...controlQuarantine][0]}`,
    }
  }

  // Negative control: boundary file missing Scope/Does not prove, importing a quarantined module,
  // and declaring overclaimed headline theorem names.
  const mutantSrc = [
    'import Vibe.QualiaIndependence',
    '',
    '/-!',
    'Unscoped boundary draft without mandatory scope disclaimer.',
    '-/',
    '',
    'set_option autoImplicit false',
    '',
    'namespace Vibe',
    '',
    'theorem thm_clay_millennium_proved (n : Nat) : n + 0 = n := by',
    '  exact Nat.add_zero n',
    '',
    'theorem thm_human_eeg_qualia_proved (n : Nat) : 0 + n = n := by',
    '  exact Nat.zero_add n',
    '',
    'end Vibe',
    '',
  ].join('\n')

  writeFileSync(mutantPath, mutantSrc, 'utf8')

  const scan = scanLeanFile('Vibe/Mutant5.lean', mutantSrc, true)
  const scopeErrors = verifyBoundaryScopeContract('Vibe/Mutant5.lean', mutantSrc, 'frontier_boundary')
  const quarantineErrors = verifyNoQuarantinedImports('Vibe/Mutant5.lean', scan.codeOnly)

  const caughtMissingScope = scopeErrors.some(e => e.includes('missing `Scope:`'))
  const caughtMissingDoesNot = scopeErrors.some(e => e.includes('missing `Does not prove:`'))
  const caughtClayOverclaim = scan.errors.some(e => e.includes('clay_millennium'))
  const caughtEegOverclaim = scan.errors.some(e => e.includes('human_eeg'))
  const caughtQualiaOverclaim = scan.errors.some(e => e.includes('qualia_proved'))
  const caughtQuarantineImport = quarantineErrors.some(e => e.includes('Vibe.QualiaIndependence'))

  const killed =
    caughtMissingScope &&
    caughtMissingDoesNot &&
    caughtClayOverclaim &&
    caughtEegOverclaim &&
    caughtQualiaOverclaim &&
    caughtQuarantineImport

  return {
    id: 'LM5',
    name: 'Scope Contract / Overclaim / Isolation',
    killed,
    skipped: false,
    ms: Number((performance.now() - t0).toFixed(1)),
    detail: killed
      ? 'Gates A/B/C caught 6/6 (missing Scope, missing Does not prove, clay_millennium, human_eeg, qualia_proved, quarantined import)'
      : `SURVIVED: scope=${caughtMissingScope}, doesNot=${caughtMissingDoesNot}, clay=${caughtClayOverclaim}, eeg=${caughtEegOverclaim}, qualia=${caughtQualiaOverclaim}, quar=${caughtQuarantineImport}`,
  }
}

function main(): void {
  const noOleans = process.argv.includes('--no-oleans')
  mkdirSync(scratchDir, { recursive: true })

  const tc = getToolchain()
  console.log('=================================================================================')
  console.log(`LEAN-LEVEL NEGATIVE-CONTROL MUTANT HARNESS (LM1..LM5, toolchain=${tc.spec})`)
  console.log('=================================================================================')

  const results: MutantResult[] = [
    runLM1(tc.lakeBin, tc.leanBin, tc.env, noOleans),
    runLM2(),
    runLM3(tc.leanBin, tc.env),
    runLM4(tc.spec, tc.leanBin, tc.env),
    runLM5(),
  ]

  for (const r of results) {
    const tag = r.skipped ? 'SKIP' : r.killed ? 'KILL' : 'SURV'
    console.log(
      `  [${tag}] ${r.id} | ${r.name.padEnd(42)} | ${r.ms.toFixed(1).padStart(7)} ms | ${r.detail}`,
    )
  }

  const active = results.filter(r => !r.skipped)
  const killed = active.filter(r => r.killed).length
  const survived = active.length - killed
  const skipped = results.length - active.length

  console.log(
    `\ncheck:lean-mutants  ${survived === 0 ? 'PASS' : 'FAIL'} (${killed}/${active.length} active mutants KILLED, ${survived} survived, ${skipped} skipped)`,
  )

  if (survived > 0) {
    process.exit(1)
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main()
}
