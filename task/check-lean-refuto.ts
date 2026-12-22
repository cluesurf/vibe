// Refuto-Style Lean 4.35.0 Definition-Perturbation and Vacuity Auditor.
//
// Inspired by He et al., "Refuto: Testing Formalized Mathematics by Interpretation"
// (arXiv:2612.29792), this fail-closed deterministic auditor checks whether public
// headline theorems (`thm_*`) remain provable when local definitions or predicates
// are collapsed to degenerate interpretations.
//
// Two verification layers:
//   1. Static vacuity and unconstrained-definition pre-scanner:
//      - Missing `Scope:` / `Does not prove:` documentation headers (error)
//      - Trivial-constant `def` / `abbrev` referenced by public `thm_*` (error)
//      - Tautological headline conclusions (`True`, `P -> P`, `a = a`) (error)
//      - Purely abstract headline theorems or symmetric-only `Prop` predicates
//        without concrete witness instantiation (advisory)
//   2. Live Lean 4.35.0 kernel-checked definition-perturbation engine:
//      - Mutates concrete numeric/algebraic/matrix/tuple/function `def`/`abbrev`
//        bodies and `Prop` predicates referenced (directly or transitively) by
//        public `thm_*` headline theorems inside fixed gitignored scratch slots
//        under `tmp/refuto-probes/` (never modifying repo files, never deleting files).
//      - Verifies every perturbation is well-typed on its own `def` span (so syntax
//        errors never count as killed mutants) and that downstream theorems FAIL to
//        typecheck (mutant KILLED).
//      - For `Prop` collapses (`True` / `False`), also checks statement-level
//        triviality survival (whether replacing theorem proofs by trivial tactics
//        succeeds under the collapsed predicate, catching vacuous false hypotheses
//        whose original tactic script merely broke on syntax).
//
// Usage:
//   npx tsx --tsconfig tsconfig.json task/check-lean-refuto.ts [--modules=Mod1,Mod2] [--flagships] [--recent]
//     [--max-mutants-per-module=3] [--concurrency=2] [--self-test] [--json] [--timing] [--timeout-ms=90000]

import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findLocalLeanToolchain } from './check-lean'
import { stripLeanCommentsPreserveLines } from './check-lean-hygiene'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = resolve(SCRIPT_DIR, '..')
const PROOF_DIR = join(REPO_ROOT, 'code', 'proof')
const VIBE_PROOF_DIR = join(PROOF_DIR, 'Vibe')
const SCRATCH_DIR = join(REPO_ROOT, 'tmp', 'refuto-probes')
const TOOLCHAIN_PATH = join(PROOF_DIR, 'lean-toolchain')

export const DEFAULT_AUDIT_MODULES: readonly string[] = [
  'D4GlueballSDPAndAdmissibleChiralOverlap',
  'MultiPlaquette2TQLinkFermionAndCausalSetScattering',
  'MultiModulusReggeMultiSheetThimbleAndNonlinearScriPlus',
  'CrossedAODQLDPCExactDistanceAndZ3BProtonSafe5DSU5',
]

export const FLAGSHIP_AUDIT_MODULES: readonly string[] = [
  'Uniqueness4D',
  'Geometry',
  'CuspGrowth',
  'D4HypercubePurityAndQutritGapBootstrap',
  'D4ChiralSU5PfaffianAndGrassmannBlocking',
  'D4HurwitzInclinedO4AndCurvedWaveStability',
  'D4HawkingPagePLRigidityAndModularScaling',
]

export const RECENT_AUDIT_MODULES: readonly string[] = [
  'ZeroMomentumGlueballSDPAndLargeVolumeOverlap',
  'HyperboloidalExcisionRingdownAndCasimirDeSitterUplift',
  'Renormalized4DCausalScatteringAndUnitary2TLinks',
  'DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology',
]

export type StaticSeverity = 'error' | 'advisory'

export type StaticVacuityRule =
  | 'missing-scope-header'
  | 'missing-does-not-prove-header'
  | 'trivial-constant-def'
  | 'tautological-headline-conclusion'
  | 'unused-hypothesis-binder'
  | 'symmetric-only-predicate'
  | 'abstract-only-headline-theorem'

export interface StaticVacuityFinding {
  readonly module: string
  readonly rule: StaticVacuityRule
  readonly severity: StaticSeverity
  readonly line: number
  readonly symbol: string
  readonly detail: string
}

export interface ParsedDefDecl {
  readonly kind: 'def' | 'abbrev'
  readonly name: string
  readonly isPrivate: boolean
  readonly startOffset: number
  readonly endOffset: number
  readonly startLine: number
  readonly endLine: number
  readonly headerText: string
  readonly returnType: string
  readonly bodyStartOffset: number
  readonly bodyText: string
  readonly usesEquationMatches: boolean
}

export interface ParsedTheoremDecl {
  readonly name: string
  readonly isPrivate: boolean
  readonly startOffset: number
  readonly endOffset: number
  readonly startLine: number
  readonly endLine: number
  readonly statementText: string
  readonly proofStartOffset: number
  readonly proofText: string
}

export type PerturbationKind =
  | 'zero-collapse'
  | 'const-shift-one'
  | 'negate-expr'
  | 'fin-const-zero'
  | 'prop-true-collapse'
  | 'prop-false-collapse'

export type MutantOutcome = 'killed' | 'survived-proof' | 'survived-statement' | 'malformed-probe' | 'timeout'

export interface PerturbationProbeResult {
  readonly module: string
  readonly targetDef: string
  readonly targetLine: number
  readonly returnType: string
  readonly perturbationKind: PerturbationKind
  readonly outcome: MutantOutcome
  readonly exitCode: number | null
  readonly ms?: number
  readonly detail: string
}

export interface ModuleRefutoReport {
  readonly module: string
  readonly filePath: string
  readonly headlineTheoremCount: number
  readonly candidateDefCount: number
  readonly candidatePerturbationCount: number
  readonly staticFindings: readonly StaticVacuityFinding[]
  readonly staticErrorCount: number
  readonly staticAdvisoryCount: number
  readonly probes: readonly PerturbationProbeResult[]
  readonly killedCount: number
  readonly survivedCount: number
  readonly malformedCount: number
  readonly passed: boolean
}

export interface SelfTestCaseResult {
  readonly id: string
  readonly expectedPass: boolean
  readonly actualPass: boolean
  readonly passed: boolean
  readonly detail: string
  readonly ms?: number
}

export interface SelfTestReport {
  readonly cases: readonly SelfTestCaseResult[]
  readonly allPassed: boolean
}

export interface RefutoRunReport {
  readonly toolchain: string
  readonly modules: readonly ModuleRefutoReport[]
  readonly selfTest: SelfTestReport | null
  readonly totalProbes: number
  readonly totalKilled: number
  readonly totalSurvived: number
  readonly totalMalformed: number
  readonly totalStaticErrors: number
  readonly totalStaticAdvisories: number
  readonly allPassed: boolean
}

export interface LeanEnvContext {
  readonly spec: string
  readonly lakeBin: string
  readonly leanBin: string
  readonly env: NodeJS.ProcessEnv
}

interface CliOptions {
  readonly modules: readonly string[]
  readonly maxMutantsPerModule: number
  readonly concurrency: number
  readonly runSelfTest: boolean
  readonly jsonOutput: boolean
  readonly includeTiming: boolean
  readonly timeoutMs: number
}

function parseCliArgs(argv: readonly string[]): CliOptions {
  let modules: string[] = [...DEFAULT_AUDIT_MODULES]
  let maxMutantsPerModule = 3
  let concurrency = 2
  let runSelfTest = false
  let jsonOutput = false
  let includeTiming = false
  let timeoutMs = 90_000

  for (let i = 0; i < argv.length; i++) {
    const argument = argv[i]!
    if (argument === '--self-test') {
      runSelfTest = true
    } else if (argument === '--flagships') {
      modules = [...FLAGSHIP_AUDIT_MODULES]
    } else if (argument === '--recent') {
      modules = [...RECENT_AUDIT_MODULES]
    } else if (argument === '--json') {
      jsonOutput = true
    } else if (argument === '--timing') {
      includeTiming = true
    } else if (argument.startsWith('--modules=')) {
      const raw = argument.slice('--modules='.length).trim()
      modules = raw.length > 0 ? raw.split(',').map(s => s.trim()).filter(Boolean) : []
    } else if (argument === '--modules' && i + 1 < argv.length) {
      const raw = argv[++i]!.trim()
      modules = raw.length > 0 ? raw.split(',').map(s => s.trim()).filter(Boolean) : []
    } else if (argument.startsWith('--max-mutants-per-module=')) {
      const parsed = Number.parseInt(argument.slice('--max-mutants-per-module='.length), 10)
      if (!Number.isFinite(parsed) || parsed < 0) {
        throw new Error(`Invalid --max-mutants-per-module value: ${argument}`)
      }
      maxMutantsPerModule = parsed
    } else if (argument === '--max-mutants-per-module' && i + 1 < argv.length) {
      const parsed = Number.parseInt(argv[++i]!, 10)
      if (!Number.isFinite(parsed) || parsed < 0) {
        throw new Error(`Invalid --max-mutants-per-module value: ${parsed}`)
      }
      maxMutantsPerModule = parsed
    } else if (argument.startsWith('--concurrency=')) {
      const parsed = Number.parseInt(argument.slice('--concurrency='.length), 10)
      if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 8) {
        throw new Error(`Invalid --concurrency value: ${argument}`)
      }
      concurrency = parsed
    } else if (argument === '--concurrency' && i + 1 < argv.length) {
      const parsed = Number.parseInt(argv[++i]!, 10)
      if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 8) {
        throw new Error(`Invalid --concurrency value: ${parsed}`)
      }
      concurrency = parsed
    } else if (argument.startsWith('--timeout-ms=')) {
      const parsed = Number.parseInt(argument.slice('--timeout-ms='.length), 10)
      if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new Error(`Invalid --timeout-ms value: ${argument}`)
      }
      timeoutMs = parsed
    } else if (argument === '--timeout-ms' && i + 1 < argv.length) {
      const parsed = Number.parseInt(argv[++i]!, 10)
      if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new Error(`Invalid --timeout-ms value: ${parsed}`)
      }
      timeoutMs = parsed
    } else {
      throw new Error(`Unknown CLI argument: ${argument}`)
    }
  }

  return {
    modules,
    maxMutantsPerModule,
    concurrency,
    runSelfTest,
    jsonOutput,
    includeTiming,
    timeoutMs,
  }
}

export function resolveLeanEnvContext(): LeanEnvContext {
  const spec = readFileSync(TOOLCHAIN_PATH, 'utf8').trim()
  const tc = findLocalLeanToolchain(spec)
  if (!tc.lakeBin || !tc.leanBin || !tc.matchedDir) {
    throw new Error(
      `Required Lean toolchain ${spec} unavailable: ${tc.accessError ?? 'not found in elan toolchains'}`,
    )
  }
  const binDir = dirname(tc.lakeBin)
  const pathSep = process.platform === 'win32' ? ';' : ':'
  const baseEnv: NodeJS.ProcessEnv = {
    ...process.env,
    PATH: `${binDir}${pathSep}${process.env.PATH ?? ''}`,
  }

  // Resolve LEAN_PATH once via `lake env printenv LEAN_PATH` so every subsequent probe
  // invokes `lean` directly against the exact Lake/Mathlib/Vibe olean environment.
  const leanPathRes = spawnSync(tc.lakeBin, ['env', 'printenv', 'LEAN_PATH'], {
    cwd: PROOF_DIR,
    encoding: 'utf8',
    env: baseEnv,
    timeout: 20_000,
  })
  const env: NodeJS.ProcessEnv = { ...baseEnv }
  if (leanPathRes.status === 0 && (leanPathRes.stdout ?? '').trim().length > 0) {
    env.LEAN_PATH = (leanPathRes.stdout ?? '').trim()
  }

  return {
    spec,
    lakeBin: tc.lakeBin,
    leanBin: tc.leanBin,
    env,
  }
}

function lineNumberAt(text: string, offset: number): number {
  let line = 1
  const limit = Math.min(offset, text.length)
  for (let i = 0; i < limit; i++) {
    if (text[i] === '\n') line += 1
  }
  return line
}

function findTopLevelDeclBoundaries(cleaned: string): number[] {
  const boundaries: number[] = []
  const topDeclRe =
    /^(?:(?:@\[[^\]]+\]\s*)*(?:(?:private|protected|public|noncomputable|partial|unsafe)\s+)*(?:def|abbrev|theorem|lemma|structure|inductive|class|instance|axiom|opaque|example|namespace|section|end|open|variable|set_option)\b)/gm
  let match: RegExpExecArray | null
  while ((match = topDeclRe.exec(cleaned)) !== null) {
    boundaries.push(match.index)
  }
  boundaries.push(cleaned.length)
  return boundaries
}

function findTopLevelColonAssign(text: string): number {
  let parenDepth = 0
  let braceDepth = 0
  let bracketDepth = 0
  for (let i = 0; i < text.length - 1; i++) {
    const ch = text[i]!
    const next = text[i + 1]!
    if (ch === '(') parenDepth += 1
    else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1)
    else if (ch === '{') braceDepth += 1
    else if (ch === '}') braceDepth = Math.max(0, braceDepth - 1)
    else if (ch === '[') bracketDepth += 1
    else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1)
    else if (parenDepth === 0 && braceDepth === 0 && bracketDepth === 0 && ch === ':' && next === '=') {
      return i
    }
  }
  return -1
}

function findReturnTypeColon(header: string, afterNameOffset: number): number {
  let parenDepth = 0
  let braceDepth = 0
  let bracketDepth = 0
  for (let i = afterNameOffset; i < header.length; i++) {
    const ch = header[i]!
    const next = i + 1 < header.length ? header[i + 1]! : ''
    if (ch === '(') parenDepth += 1
    else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1)
    else if (ch === '{') braceDepth += 1
    else if (ch === '}') braceDepth = Math.max(0, braceDepth - 1)
    else if (ch === '[') bracketDepth += 1
    else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1)
    else if (parenDepth === 0 && braceDepth === 0 && bracketDepth === 0 && ch === ':' && next !== '=') {
      return i
    }
  }
  return -1
}

export function parseLeanDeclarations(source: string): {
  readonly defs: readonly ParsedDefDecl[]
  readonly theorems: readonly ParsedTheoremDecl[]
} {
  const cleaned = stripLeanCommentsPreserveLines(source)
  const boundaries = findTopLevelDeclBoundaries(cleaned)
  const defs: ParsedDefDecl[] = []
  const theorems: ParsedTheoremDecl[] = []

  for (let idx = 0; idx < boundaries.length - 1; idx++) {
    const start = boundaries[idx]!
    const end = boundaries[idx + 1]!
    const rawSlice = source.slice(start, end)
    const cleanSlice = cleaned.slice(start, end)
    const trimmedClean = cleanSlice.trimEnd()
    const effectiveEnd = start + trimmedClean.length

    const defMatch = /^((?:@\[[^\]]+\]\s*)*(?:(?:private|protected|public|noncomputable|partial)\s+)*)(def|abbrev)\s+([A-Za-z_][A-Za-z0-9_']*)\b/.exec(
      cleanSlice,
    )
    if (defMatch) {
      const modifiers = defMatch[1]!
      const kind = defMatch[2] as 'def' | 'abbrev'
      const name = defMatch[3]!
      const isPrivate = /\bprivate\b/.test(modifiers)
      const afterName = defMatch[0].length

      const colonAssignRel = findTopLevelColonAssign(cleanSlice)
      let usesEquationMatches = false
      let headerEndRel = colonAssignRel
      let bodyStartRel = colonAssignRel + 2

      if (colonAssignRel < 0) {
        const pipeMatch = /\n\s*\|/.exec(cleanSlice.slice(afterName))
        if (!pipeMatch) continue
        usesEquationMatches = true
        headerEndRel = afterName + pipeMatch.index
        bodyStartRel = headerEndRel
      }

      const headerClean = cleanSlice.slice(0, headerEndRel)
      const retColonRel = findReturnTypeColon(headerClean, afterName)
      const returnType =
        retColonRel >= 0 ? headerClean.slice(retColonRel + 1).trim().replace(/\s+/g, ' ') : ''
      const bodyText = cleanSlice.slice(bodyStartRel, effectiveEnd - start).trim()

      defs.push({
        kind,
        name,
        isPrivate,
        startOffset: start,
        endOffset: effectiveEnd,
        startLine: lineNumberAt(source, start),
        endLine: lineNumberAt(source, effectiveEnd),
        headerText: rawSlice.slice(0, headerEndRel),
        returnType,
        bodyStartOffset: start + bodyStartRel,
        bodyText,
        usesEquationMatches,
      })
      continue
    }

    const thmMatch = /^((?:@\[[^\]]+\]\s*)*(?:(?:private|protected|public|noncomputable)\s+)*)(theorem|lemma)\s+([A-Za-z_][A-Za-z0-9_']*)\b/.exec(
      cleanSlice,
    )
    if (thmMatch) {
      const modifiers = thmMatch[1]!
      const name = thmMatch[3]!
      const isPrivate = /\bprivate\b/.test(modifiers)
      const colonAssignRel = findTopLevelColonAssign(cleanSlice)
      if (colonAssignRel < 0) continue
      const statementText = cleanSlice.slice(0, colonAssignRel).trim()
      const proofStartOffset = start + colonAssignRel + 2
      const proofText = cleanSlice.slice(colonAssignRel + 2, effectiveEnd - start).trim()

      theorems.push({
        name,
        isPrivate,
        startOffset: start,
        endOffset: effectiveEnd,
        startLine: lineNumberAt(source, start),
        endLine: lineNumberAt(source, effectiveEnd),
        statementText,
        proofStartOffset,
        proofText,
      })
    }
  }

  return { defs, theorems }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function referencesIdentifier(text: string, identifier: string): boolean {
  const re = new RegExp(`\\b${escapeRegExp(identifier)}\\b`)
  return re.test(text)
}

export function collectHeadlineReferencedDefs(
  defs: readonly ParsedDefDecl[],
  theorems: readonly ParsedTheoremDecl[],
): Set<string> {
  const publicHeadlines = theorems.filter(t => !t.isPrivate && t.name.startsWith('thm_'))
  const publicDefs = defs.filter(d => !d.isPrivate)
  const referenced = new Set<string>()

  for (const defDecl of publicDefs) {
    if (publicHeadlines.some(t => referencesIdentifier(t.statementText, defDecl.name))) {
      referenced.add(defDecl.name)
    }
  }

  // Transitive closure through def bodies
  let changed = true
  while (changed) {
    changed = false
    for (const defDecl of publicDefs) {
      if (!referenced.has(defDecl.name)) continue
      for (const other of publicDefs) {
        if (referenced.has(other.name)) continue
        if (referencesIdentifier(defDecl.bodyText, other.name)) {
          referenced.add(other.name)
          changed = true
        }
      }
    }
  }

  return referenced
}

function isTrivialConstantBody(body: string): boolean {
  const normalized = body.replace(/\s+/g, ' ').trim()
  return (
    normalized === '0' ||
    normalized === 'True' ||
    normalized === 'False' ||
    /^fun\s+[^=]+=>\s*(?:0|True|False)$/.test(normalized) ||
    /^\(0\s*:\s*[^)]+\)$/.test(normalized)
  )
}

function isTautologicalTheoremStatement(statement: string): string | null {
  const colonIdx = findReturnTypeColon(statement, 0)
  if (colonIdx < 0) return null
  const propPart = statement.slice(colonIdx + 1).trim().replace(/\s+/g, ' ')
  if (propPart === 'True') {
    return 'Headline theorem concludes bare `True`.'
  }
  const simpleEqMatch = /^(?:∀[^,]+,\s*)?([A-Za-z_][A-Za-z0-9_'\s()]*)\s*=\s*([A-Za-z_][A-Za-z0-9_'\s()]*)$/.exec(
    propPart,
  )
  if (simpleEqMatch && simpleEqMatch[1]!.trim() === simpleEqMatch[2]!.trim()) {
    return `Headline theorem concludes syntactic reflexivity \`${simpleEqMatch[1]!.trim()} = ${simpleEqMatch[2]!.trim()}\`.`
  }
  const impSelfMatch = /^([A-Za-z_][A-Za-z0-9_']*)\s*(?:→|->)\s*([A-Za-z_][A-Za-z0-9_']*)$/.exec(propPart)
  if (impSelfMatch && impSelfMatch[1] === impSelfMatch[2]) {
    return `Headline theorem concludes trivial implication \`${impSelfMatch[1]} -> ${impSelfMatch[2]}\`.`
  }
  return null
}

function hasConcreteInstantiation(text: string): boolean {
  // Strip type-level finite indices (`Fin n`, `ZMod n`) so purely universally quantified
  // theorems over `Fin 4 → ℝ` or `ZMod 9` are not mistaken for concrete witnesses.
  const withoutIndexedTypes = text
    .replace(/\b(?:Fin|ZMod)\s+\d+\b/g, ' ')
    .replace(/\bMatrix\s+\(\s*Fin\s+\d+\s*\)\s+\(\s*Fin\s+\d+\s*\)/g, ' ')
  return /\b\d+\b/.test(withoutIndexedTypes) || /!\[/.test(withoutIndexedTypes) || /∃/.test(withoutIndexedTypes)
}

export function scanStaticVacuity(
  moduleName: string,
  source: string,
  defs: readonly ParsedDefDecl[],
  theorems: readonly ParsedTheoremDecl[],
): readonly StaticVacuityFinding[] {
  const findings: StaticVacuityFinding[] = []
  const cleaned = stripLeanCommentsPreserveLines(source)

  // (d) Required Scope: / Does not prove: headers
  if (!/\bScope\s*:/i.test(source)) {
    findings.push({
      module: moduleName,
      rule: 'missing-scope-header',
      severity: 'error',
      line: 1,
      symbol: moduleName,
      detail: 'Module is missing a `Scope:` header describing what its theorems prove.',
    })
  }
  if (!/\bDoes\s+not\s+prove\s*:/i.test(source)) {
    findings.push({
      module: moduleName,
      rule: 'missing-does-not-prove-header',
      severity: 'error',
      line: 1,
      symbol: moduleName,
      detail: 'Module is missing a `Does not prove:` scope-boundary header.',
    })
  }

  const referencedDefs = collectHeadlineReferencedDefs(defs, theorems)
  const publicHeadlines = theorems.filter(t => !t.isPrivate && t.name.startsWith('thm_'))

  // (b) Trivial-constant def/abbrev referenced by headline theorems
  for (const defDecl of defs) {
    if (defDecl.isPrivate || !referencedDefs.has(defDecl.name)) continue
    if (isTrivialConstantBody(defDecl.bodyText)) {
      findings.push({
        module: moduleName,
        rule: 'trivial-constant-def',
        severity: 'error',
        line: defDecl.startLine,
        symbol: defDecl.name,
        detail: `Referenced \`${defDecl.kind} ${defDecl.name}\` is defined to trivial constant \`${defDecl.bodyText}\`.`,
      })
    }
  }

  // (c) Tautological conclusions + unused named hypothesis binders
  for (const thm of publicHeadlines) {
    const tautReason = isTautologicalTheoremStatement(thm.statementText)
    if (tautReason) {
      findings.push({
        module: moduleName,
        rule: 'tautological-headline-conclusion',
        severity: 'error',
        line: thm.startLine,
        symbol: thm.name,
        detail: tautReason,
      })
    }

    // Check named hypothesis binders `(hName : ...)` in theorem header that never appear in proof
    const colonIdx = findReturnTypeColon(thm.statementText, 0)
    const headerBeforeColon = colonIdx >= 0 ? thm.statementText.slice(0, colonIdx) : ''
    const hypBinderRe = /\((h[A-Za-z0-9_']*)\s*:/g
    let hypMatch: RegExpExecArray | null
    while ((hypMatch = hypBinderRe.exec(headerBeforeColon)) !== null) {
      const hypName = hypMatch[1]!
      if (!referencesIdentifier(thm.proofText, hypName)) {
        findings.push({
          module: moduleName,
          rule: 'unused-hypothesis-binder',
          severity: 'advisory',
          line: thm.startLine,
          symbol: `${thm.name}.${hypName}`,
          detail: `Named hypothesis binder \`${hypName}\` does not appear in proof text of \`${thm.name}\`.`,
        })
      }
    }

    // (a) Purely abstract headline theorem with zero concrete witness/example in module
    const hasExampleInModule = /^\s*example\b/m.test(cleaned)
    if (!hasConcreteInstantiation(thm.statementText) && !hasExampleInModule) {
      findings.push({
        module: moduleName,
        rule: 'abstract-only-headline-theorem',
        severity: 'advisory',
        line: thm.startLine,
        symbol: thm.name,
        detail: `Headline theorem \`${thm.name}\` has purely abstract parameters with no concrete witness or \`example\` instantiation in module.`,
      })
    }
  }

  // Symmetric-only `Prop` predicate check: flags `def P ... : Prop` that only ever appears
  // in biconditionals `P (...) ↔ P (...)` inside `thm_*` statements without an explicit
  // witness or non-biconditional usage.
  for (const defDecl of defs) {
    if (defDecl.isPrivate || !referencedDefs.has(defDecl.name)) continue
    if (defDecl.returnType !== 'Prop') continue
    const usesInHeadlines: string[] = []
    for (const thm of publicHeadlines) {
      if (referencesIdentifier(thm.statementText, defDecl.name)) {
        const lines = thm.statementText.split('\n')
        for (const line of lines) {
          if (referencesIdentifier(line, defDecl.name)) {
            usesInHeadlines.push(line.trim())
          }
        }
      }
    }
    if (
      usesInHeadlines.length > 0 &&
      usesInHeadlines.every(line => {
        const count = (line.match(new RegExp(`\\b${escapeRegExp(defDecl.name)}\\b`, 'g')) ?? []).length
        return count >= 2 && line.includes('↔')
      })
    ) {
      findings.push({
        module: moduleName,
        rule: 'symmetric-only-predicate',
        severity: 'advisory',
        line: defDecl.startLine,
        symbol: defDecl.name,
        detail: `Predicate \`${defDecl.name}\` appears only symmetrically on both sides of \`↔\` in headline theorems; consider adding a concrete positive/negative separation witness (\`${defDecl.name} v_pos ∧ ¬${defDecl.name} v_neg\`).`,
      })
    }
  }

  return findings
}

interface CandidatePerturbation {
  readonly defDecl: ParsedDefDecl
  readonly kind: PerturbationKind
  readonly replacementBody: string
  readonly priority: number
  readonly runStatementCheck: boolean
}

function synthesizePerturbations(defDecl: ParsedDefDecl): readonly CandidatePerturbation[] {
  const ret = defDecl.returnType.trim()
  if (ret.length === 0) return []

  const results: CandidatePerturbation[] = []

  // Prop predicates: test BOTH `True` and `False` collapses
  if (ret === 'Prop') {
    const rhsPrefix = defDecl.usesEquationMatches ? ' := ' : ''
    results.push({
      defDecl,
      kind: 'prop-true-collapse',
      replacementBody: `${rhsPrefix}True`,
      priority: 85,
      runStatementCheck: true,
    })
    results.push({
      defDecl,
      kind: 'prop-false-collapse',
      replacementBody: `${rhsPrefix}False`,
      priority: 84,
      runStatementCheck: true,
    })
    return results
  }

  // Scalar numeric types: ℝ, ℚ, ℤ, ℕ, ℂ, Nat, Int, Rat, Real, Complex, ZMod k
  if (/^(?:ℝ|ℚ|ℤ|ℕ|ℂ|Nat|Int|Rat|Real|Complex|ZMod\s+\d+)$/.test(ret)) {
    const trimmedBody = defDecl.bodyText.trim()
    if (trimmedBody !== '0') {
      results.push({
        defDecl,
        kind: 'zero-collapse',
        replacementBody: '0',
        priority: 100,
        runStatementCheck: false,
      })
    }
    results.push({
      defDecl,
      kind: 'const-shift-one',
      replacementBody: '1',
      priority: 70,
      runStatementCheck: false,
    })
    return results
  }

  // Matrix types: `Matrix (Fin n) (Fin m) K`
  if (/^Matrix\b/.test(ret)) {
    results.push({
      defDecl,
      kind: 'zero-collapse',
      replacementBody: '0',
      priority: 95,
      runStatementCheck: false,
    })
    return results
  }

  // Function to numeric / ZMod / Matrix: `A → ℝ`, `SplitSU5Field → ZMod 9`, `Fin 10 → ℝ`
  const arrowMatch = /^[^→]+(?:→|->)\s*(ℝ|ℚ|ℤ|ℕ|ℂ|Nat|Int|Rat|Real|Complex|ZMod\s+\d+)$/.exec(ret)
  if (arrowMatch) {
    const rhsPrefix = defDecl.usesEquationMatches ? ' := ' : ''
    results.push({
      defDecl,
      kind: 'zero-collapse',
      replacementBody: `${rhsPrefix}fun _ => 0`,
      priority: 94,
      runStatementCheck: false,
    })
    return results
  }

  // Concrete `Fin N` return type where N is a positive integer literal
  const finLitMatch = /^Fin\s+(\d+)$/.exec(ret)
  if (finLitMatch && Number.parseInt(finLitMatch[1]!, 10) > 0) {
    results.push({
      defDecl,
      kind: 'fin-const-zero',
      replacementBody: '⟨0, by omega⟩',
      priority: 92,
      runStatementCheck: false,
    })
    return results
  }

  // Tuples of numeric types: `ℚ × ℚ × ℚ`, `ℂ × ℂ`, `ℤ × ℤ × ℤ × ℤ`
  if (/^(?:ℝ|ℚ|ℤ|ℕ|ℂ|Nat|Int|Rat|Real|Complex)(?:\s*×\s*(?:ℝ|ℚ|ℤ|ℕ|ℂ|Nat|Int|Rat|Real|Complex))+$/.test(ret)) {
    const arity = ret.split('×').length
    const zeros = Array.from({ length: arity }, () => '0').join(', ')
    results.push({
      defDecl,
      kind: 'zero-collapse',
      replacementBody: `(${zeros})`,
      priority: 90,
      runStatementCheck: false,
    })
    return results
  }

  return results
}

function buildPerturbedSource(source: string, cand: CandidatePerturbation): {
  readonly probeSource: string
  readonly mutatedStartLine: number
  readonly mutatedEndLine: number
} {
  const insertedBody = cand.defDecl.usesEquationMatches
    ? cand.replacementBody
    : ' ' + cand.replacementBody
  const mutatedRaw =
    source.slice(0, cand.defDecl.bodyStartOffset) +
    insertedBody +
    source.slice(cand.defDecl.endOffset)

  const mutatedStartLine = cand.defDecl.startLine
  const bodyInsertEnd = cand.defDecl.bodyStartOffset + insertedBody.length
  const lastInsertedOffset = Math.max(cand.defDecl.startOffset, bodyInsertEnd - 1)
  const mutatedEndLine = lineNumberAt(mutatedRaw, lastInsertedOffset)

  // Disable unused-variable / unused-tactic linter noise inside probes so collapsed
  // definitions do not emit spurious linter warnings (replacement preserves line numbers).
  const mutated = mutatedRaw
    .replace(/set_option\s+linter\.unusedVariables\s+true/g, 'set_option linter.unusedVariables false')
    .replace(/set_option\s+linter\.unusedTactic\s+true/g, 'set_option linter.unusedTactic false')

  return { probeSource: mutated, mutatedStartLine, mutatedEndLine }
}

interface TargetHeadlineSpan {
  readonly name: string
  readonly startLine: number
  readonly endLine: number
}

function buildStatementTrivialityProbe(
  perturbedSource: string,
  targetDefName: string,
): {
  readonly probeSource: string
  readonly targetSpans: readonly TargetHeadlineSpan[]
} | null {
  const { theorems } = parseLeanDeclarations(perturbedSource)
  const targetHeadlines = theorems.filter(
    t => !t.isPrivate && t.name.startsWith('thm_') && referencesIdentifier(t.statementText, targetDefName),
  )
  if (targetHeadlines.length === 0) return null

  const targetNames = new Set(targetHeadlines.map(t => t.name))

  // Replace ONLY the proof bodies of the referencing headline theorems with a fast
  // automated triviality attempt that explicitly unfolds `targetDefName`; drop nothing
  // else so imports/defs stay exact.
  const trivialProof =
    ` by first | exact trivial | (intros; dsimp only [${targetDefName}] at *; contradiction) | (intros; simp_all [${targetDefName}]) | (intros; rfl) | (intros; exfalso; dsimp only [${targetDefName}] at *; assumption)`

  let output = perturbedSource
  // Apply edits from end to start to preserve offsets
  const sorted = [...targetHeadlines].sort((a, b) => b.startOffset - a.startOffset)
  for (const thm of sorted) {
    output =
      output.slice(0, thm.proofStartOffset) +
      trivialProof +
      output.slice(thm.endOffset)
  }

  // Re-parse the rewritten probe source to obtain exact `[startLine, endLine]` spans
  // of every rewritten headline theorem so broken `private theorem` helpers cannot
  // mask a vacuous headline that elaborated cleanly.
  const reparsed = parseLeanDeclarations(output)
  const targetSpans: TargetHeadlineSpan[] = reparsed.theorems
    .filter(t => !t.isPrivate && targetNames.has(t.name))
    .map(t => ({ name: t.name, startLine: t.startLine, endLine: t.endLine }))
  if (targetSpans.length !== targetNames.size) return null

  return { probeSource: output, targetSpans }
}

function parseLeanErrorLines(output: string): number[] {
  const lines: number[] = []
  const errRe = /:(\d+):\d+:\s*error:/g
  let match: RegExpExecArray | null
  while ((match = errRe.exec(output)) !== null) {
    lines.push(Number.parseInt(match[1]!, 10))
  }
  return lines
}

function invokeLeanProbeAsync(
  leanEnv: LeanEnvContext,
  probePath: string,
  timeoutMs: number,
): Promise<{
  readonly exitCode: number | null
  readonly timedOut: boolean
  readonly output: string
  readonly ms: number
}> {
  return new Promise(resolvePromise => {
    const t0 = performance.now()
    const cmd = leanEnv.env.LEAN_PATH ? leanEnv.leanBin : leanEnv.lakeBin
    const args = leanEnv.env.LEAN_PATH ? [probePath] : ['env', leanEnv.leanBin, probePath]
    const child = spawn(cmd, args, {
      cwd: PROOF_DIR,
      env: leanEnv.env,
      stdio: ['ignore', 'pipe', 'pipe'],
    })

    const chunks: string[] = []
    let timedOut = false
    let settled = false

    const timer = setTimeout(() => {
      timedOut = true
      child.kill('SIGTERM')
    }, timeoutMs)

    child.stdout?.setEncoding('utf8')
    child.stderr?.setEncoding('utf8')
    child.stdout?.on('data', (chunk: string) => chunks.push(chunk))
    child.stderr?.on('data', (chunk: string) => chunks.push(chunk))

    const finish = (exitCode: number | null) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      const ms = Number((performance.now() - t0).toFixed(1))
      resolvePromise({ exitCode, timedOut, output: chunks.join(''), ms })
    }

    child.on('error', err => {
      chunks.push(`\nspawn error: ${err.message}\n`)
      finish(-1)
    })
    child.on('close', code => {
      finish(code)
    })
  })
}

async function runPerturbationProbeAsync(
  leanEnv: LeanEnvContext,
  moduleName: string,
  source: string,
  cand: CandidatePerturbation,
  slotIndex: number,
  timeoutMs: number,
  includeTiming: boolean = false,
): Promise<PerturbationProbeResult> {
  mkdirSync(SCRATCH_DIR, { recursive: true })
  const slotPath = join(SCRATCH_DIR, `ProbeSlot${slotIndex}.lean`)
  const { probeSource, mutatedStartLine, mutatedEndLine } = buildPerturbedSource(source, cand)
  writeFileSync(slotPath, probeSource, 'utf8')

  const run = await invokeLeanProbeAsync(leanEnv, slotPath, timeoutMs)
  const timingField = (msVal: number): { readonly ms?: number } =>
    includeTiming ? { ms: msVal } : {}

  if (run.timedOut) {
    return {
      module: moduleName,
      targetDef: cand.defDecl.name,
      targetLine: cand.defDecl.startLine,
      returnType: cand.defDecl.returnType,
      perturbationKind: cand.kind,
      outcome: 'timeout',
      exitCode: run.exitCode,
      ...timingField(run.ms),
      detail: `Lean probe timed out after ${timeoutMs}ms`,
    }
  }

  if (run.exitCode === 0) {
    return {
      module: moduleName,
      targetDef: cand.defDecl.name,
      targetLine: cand.defDecl.startLine,
      returnType: cand.defDecl.returnType,
      perturbationKind: cand.kind,
      outcome: 'survived-proof',
      exitCode: 0,
      ...timingField(run.ms),
      detail: `SURVIVED (proof-level): entire module still compiled after collapsing \`${cand.defDecl.name}\` via ${cand.kind}!`,
    }
  }

  // Strict fail-closed well-typedness guard:
  //   1. If Lean failed with zero parseable error lines (e.g. missing .olean or invocation error),
  //      NEVER credit that as a killed mutant -> `malformed-probe`.
  //   2. If ANY error occurred inside `[mutatedStartLine, mutatedEndLine]`, the perturbed `def`
  //      itself is ill-typed (even if it caused cascading downstream errors) -> `malformed-probe`.
  //   3. Require at least one error strictly downstream (`ln > mutatedEndLine`) for `killed`.
  const errLines = parseLeanErrorLines(run.output)
  const hasDefSpanError = errLines.some(ln => ln >= mutatedStartLine && ln <= mutatedEndLine)
  const firstDownstreamLine = errLines.find(ln => ln > mutatedEndLine)
  if (errLines.length === 0 || hasDefSpanError || firstDownstreamLine === undefined) {
    const firstErr = run.output
      .split('\n')
      .find(l => l.includes('error:'))
      ?.trim()
      ?.slice(0, 140)
    const reason =
      errLines.length === 0
        ? `Lean exited ${String(run.exitCode)} with zero parseable error lines`
        : hasDefSpanError
          ? `Error inside mutated def span (lines ${mutatedStartLine}..${mutatedEndLine})`
          : `No error occurred downstream of mutated def end line ${mutatedEndLine}`
    return {
      module: moduleName,
      targetDef: cand.defDecl.name,
      targetLine: cand.defDecl.startLine,
      returnType: cand.defDecl.returnType,
      perturbationKind: cand.kind,
      outcome: 'malformed-probe',
      exitCode: run.exitCode,
      ...timingField(run.ms),
      detail: `Malformed probe: ${reason}: ${firstErr ?? 'no diagnostic line'}`,
    }
  }

  // For `Prop` predicate collapses, ALSO check statement-level triviality survival:
  // catches vacuous false hypotheses (`False -> Q`) whose original tactic proof (or a
  // `private theorem` helper it delegated to) broke syntactically even though the headline
  // theorem statement itself elaborated cleanly under trivial tactics.
  if (cand.runStatementCheck) {
    const stmtProbe = buildStatementTrivialityProbe(probeSource, cand.defDecl.name)
    if (stmtProbe !== null) {
      const stmtSlotPath = join(SCRATCH_DIR, `ProbeStmtSlot${slotIndex}.lean`)
      writeFileSync(stmtSlotPath, stmtProbe.probeSource, 'utf8')
      const stmtRun = await invokeLeanProbeAsync(leanEnv, stmtSlotPath, timeoutMs)
      if (!stmtRun.timedOut) {
        const stmtErrLines = parseLeanErrorLines(stmtRun.output)
        const noDefSpanErrors = !stmtErrLines.some(
          ln => ln >= mutatedStartLine && ln <= mutatedEndLine,
        )
        const allTargetHeadlinesClean = stmtProbe.targetSpans.every(
          span => !stmtErrLines.some(ln => ln >= span.startLine && ln <= span.endLine),
        )
        const elaboratedFile = stmtRun.exitCode === 0 || stmtErrLines.length > 0
        if (elaboratedFile && noDefSpanErrors && allTargetHeadlinesClean) {
          const cleanNames = stmtProbe.targetSpans.map(s => s.name).join(', ')
          return {
            module: moduleName,
            targetDef: cand.defDecl.name,
            targetLine: cand.defDecl.startLine,
            returnType: cand.defDecl.returnType,
            perturbationKind: cand.kind,
            outcome: 'survived-statement',
            exitCode: stmtRun.exitCode,
            ...timingField(Number((run.ms + stmtRun.ms).toFixed(1))),
            detail: `SURVIVED (statement-level): headline theorem(s) [${cleanNames}] elaborated cleanly with trivial tactics after collapsing \`${cand.defDecl.name}\` via ${cand.kind}!`,
          }
        }
      }
    }
  }

  return {
    module: moduleName,
    targetDef: cand.defDecl.name,
    targetLine: cand.defDecl.startLine,
    returnType: cand.defDecl.returnType,
    perturbationKind: cand.kind,
    outcome: 'killed',
    exitCode: run.exitCode,
    ...timingField(run.ms),
    detail: `KILLED: downstream Lean kernel check rejected perturbed \`${cand.defDecl.name}\` (first error line ${firstDownstreamLine}, exit=${String(run.exitCode)})`,
  }
}

export async function runCustomPerturbationProbe(
  leanEnv: LeanEnvContext,
  moduleName: string,
  source: string,
  targetDefName: string,
  replacementBody: string,
  timeoutMs: number,
  slotIndex: number = 7,
  includeTiming: boolean = false,
): Promise<PerturbationProbeResult> {
  const { defs } = parseLeanDeclarations(source)
  const defDecl = defs.find(d => !d.isPrivate && d.name === targetDefName)
  if (!defDecl) {
    throw new Error(`Definition \`${targetDefName}\` not found in ${moduleName}`)
  }
  const cand: CandidatePerturbation = {
    defDecl,
    kind: 'zero-collapse',
    replacementBody,
    priority: 100,
    runStatementCheck: false,
  }
  return runPerturbationProbeAsync(leanEnv, moduleName, source, cand, slotIndex, timeoutMs, includeTiming)
}

async function runWithConcurrency<T, R>(
  items: readonly T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let nextIndex = 0
  const limit = Math.max(1, Math.min(concurrency, items.length))
  const runners = Array.from({ length: limit }, async () => {
    while (nextIndex < items.length) {
      const current = nextIndex
      nextIndex += 1
      results[current] = await worker(items[current]!, current)
    }
  })
  await Promise.all(runners)
  return results
}

export async function auditLeanModuleSource(
  leanEnv: LeanEnvContext,
  moduleName: string,
  filePath: string,
  source: string,
  maxMutantsPerModule: number,
  timeoutMs: number,
  concurrency: number = 2,
  includeTiming: boolean = false,
): Promise<ModuleRefutoReport> {
  const { defs, theorems } = parseLeanDeclarations(source)
  const headlineTheorems = theorems.filter(t => !t.isPrivate && t.name.startsWith('thm_'))
  const referencedDefs = collectHeadlineReferencedDefs(defs, theorems)
  const staticFindings = scanStaticVacuity(moduleName, source, defs, theorems)
  const staticErrorCount = staticFindings.filter(f => f.severity === 'error').length
  const staticAdvisoryCount = staticFindings.filter(f => f.severity === 'advisory').length

  // Build deterministic ranked candidate list of perturbations on defs referenced by `thm_*`
  const allCandidates: CandidatePerturbation[] = []
  for (const defDecl of defs) {
    if (defDecl.isPrivate || !referencedDefs.has(defDecl.name)) continue
    allCandidates.push(...synthesizePerturbations(defDecl))
  }

  // Deterministic ordering: prefer distinct defs first (1 primary perturbation per def),
  // prioritizing highest priority score then earliest source line; allow second perturbation
  // on a `Prop` def (`True` + `False`) when within budget.
  allCandidates.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority
    if (a.defDecl.startLine !== b.defDecl.startLine) return a.defDecl.startLine - b.defDecl.startLine
    return a.kind.localeCompare(b.kind)
  })

  // Select up to `maxMutantsPerModule` probes, ensuring broad definition coverage first
  const selected: CandidatePerturbation[] = []
  const seenDefs = new Set<string>()
  for (const cand of allCandidates) {
    if (selected.length >= maxMutantsPerModule) break
    if (!seenDefs.has(cand.defDecl.name)) {
      selected.push(cand)
      seenDefs.add(cand.defDecl.name)
    }
  }
  for (const cand of allCandidates) {
    if (selected.length >= maxMutantsPerModule) break
    if (!selected.includes(cand)) {
      selected.push(cand)
    }
  }

  const probes = await runWithConcurrency(selected, concurrency, (cand, idx) =>
    runPerturbationProbeAsync(leanEnv, moduleName, source, cand, idx, timeoutMs, includeTiming),
  )

  const killedCount = probes.filter(p => p.outcome === 'killed').length
  const survivedCount = probes.filter(
    p => p.outcome === 'survived-proof' || p.outcome === 'survived-statement',
  ).length
  const malformedCount = probes.filter(p => p.outcome === 'malformed-probe' || p.outcome === 'timeout').length

  const passed = staticErrorCount === 0 && survivedCount === 0 && malformedCount === 0
  const distinctCandidateDefCount = new Set(allCandidates.map(c => c.defDecl.name)).size

  return {
    module: moduleName,
    filePath,
    headlineTheoremCount: headlineTheorems.length,
    candidateDefCount: distinctCandidateDefCount,
    candidatePerturbationCount: allCandidates.length,
    staticFindings,
    staticErrorCount,
    staticAdvisoryCount,
    probes,
    killedCount,
    survivedCount,
    malformedCount,
    passed,
  }
}

export async function auditLeanModuleByName(
  leanEnv: LeanEnvContext,
  moduleName: string,
  maxMutantsPerModule: number,
  timeoutMs: number,
  concurrency: number = 2,
  includeTiming: boolean = false,
): Promise<ModuleRefutoReport> {
  const relFile = moduleName.replace(/\./g, '/') + '.lean'
  const filePath = join(VIBE_PROOF_DIR, relFile)
  if (!existsSync(filePath)) {
    throw new Error(`Lean module not found: code/proof/Vibe/${relFile}`)
  }
  const source = readFileSync(filePath, 'utf8')
  return auditLeanModuleSource(
    leanEnv,
    moduleName,
    `code/proof/Vibe/${relFile}`,
    source,
    maxMutantsPerModule,
    timeoutMs,
    concurrency,
    includeTiming,
  )
}

export async function runSelfTestSuite(
  leanEnv: LeanEnvContext,
  timeoutMs: number,
  concurrency: number = 2,
  includeTiming: boolean = false,
): Promise<SelfTestReport> {
  const cases: SelfTestCaseResult[] = []
  const timingField = (t0: number): { readonly ms?: number } =>
    includeTiming ? { ms: Number((performance.now() - t0).toFixed(1)) } : {}

  // Negative Control 1: Tautological headline theorem with unconstrained numeric `def`
  const negTautSrc = [
    '/-!',
    'Scope: Synthetic negative control for Refuto tautological reflexivity detection.',
    'Does not prove: Anything nontrivial.',
    '-/',
    'set_option autoImplicit false',
    '',
    'namespace RefutoSelfTestNeg1',
    '',
    'def badWeight (n : Nat) : Nat := 2 * n + 5',
    '',
    'theorem thm_bad_taut (n : Nat) : badWeight n = badWeight n := rfl',
    '',
    'end RefutoSelfTestNeg1',
    '',
  ].join('\n')

  {
    const t0 = performance.now()
    const rep = await auditLeanModuleSource(
      leanEnv,
      'SelfTestNegTautology',
      'tmp/refuto-probes/SelfTestNeg1.lean',
      negTautSrc,
      2,
      timeoutMs,
      concurrency,
      includeTiming,
    )
    const caughtSurviving = rep.survivedCount > 0
    const caughtStatic = rep.staticFindings.some(f => f.rule === 'tautological-headline-conclusion')
    const actualPass = rep.passed
    const passed = !actualPass && caughtSurviving && caughtStatic
    cases.push({
      id: 'ST-NEG-1',
      expectedPass: false,
      actualPass,
      passed,
      ...timingField(t0),
      detail: passed
        ? `CAUGHT tautological reflexivity: survived=${rep.survivedCount}, staticTaut=${String(caughtStatic)}`
        : `MISSED tautological control: actualPass=${String(actualPass)}, survived=${rep.survivedCount}, staticTaut=${String(caughtStatic)}`,
    })
  }

  // Negative Control 2: Unused `Prop` predicate hypothesis surviving `True` collapse
  const negUnusedHypSrc = [
    '/-!',
    'Scope: Synthetic negative control for Refuto unused hypothesis collapse.',
    'Does not prove: Anything nontrivial.',
    '-/',
    'set_option autoImplicit false',
    '',
    'namespace RefutoSelfTestNeg2',
    '',
    'def BadConstraint (x : Nat) : Prop := x > 7',
    '',
    'theorem thm_bad_unused (x : Nat) (h : BadConstraint x) : x + 0 = x := Nat.add_zero x',
    '',
    'end RefutoSelfTestNeg2',
    '',
  ].join('\n')

  {
    const t0 = performance.now()
    const rep = await auditLeanModuleSource(
      leanEnv,
      'SelfTestNegUnusedHyp',
      'tmp/refuto-probes/SelfTestNeg2.lean',
      negUnusedHypSrc,
      2,
      timeoutMs,
      concurrency,
      includeTiming,
    )
    const caughtSurviving = rep.probes.some(
      p => p.perturbationKind === 'prop-true-collapse' && p.outcome === 'survived-proof',
    )
    const actualPass = rep.passed
    const passed = !actualPass && caughtSurviving
    cases.push({
      id: 'ST-NEG-2',
      expectedPass: false,
      actualPass,
      passed,
      ...timingField(t0),
      detail: passed
        ? `CAUGHT unused Prop hypothesis surviving True-collapse (survived=${rep.survivedCount})`
        : `MISSED unused Prop hypothesis control: actualPass=${String(actualPass)}, probes=${JSON.stringify(rep.probes.map(p => `${p.perturbationKind}:${p.outcome}`))}`,
    })
  }

  // Negative Control 3a: Direct vacuously false hypothesis (`x < 0` on `Nat`) whose original proof
  // breaks syntactically under `False` collapse, caught by statement-level Refuto check!
  const negVacuousFalseSrc = [
    '/-!',
    'Scope: Synthetic negative control for Refuto vacuous false hypothesis.',
    'Does not prove: Anything nontrivial.',
    '-/',
    'set_option autoImplicit false',
    '',
    'namespace RefutoSelfTestNeg3',
    '',
    'def ImpossibleHyp (x : Nat) : Prop := x < 0',
    '',
    'theorem thm_bad_vacuous (x : Nat) (h : ImpossibleHyp x) : x = 42 :=',
    '  False.elim (Nat.not_lt_zero x h)',
    '',
    'end RefutoSelfTestNeg3',
    '',
  ].join('\n')

  {
    const t0 = performance.now()
    const rep = await auditLeanModuleSource(
      leanEnv,
      'SelfTestNegVacuousFalse',
      'tmp/refuto-probes/SelfTestNeg3.lean',
      negVacuousFalseSrc,
      2,
      timeoutMs,
      concurrency,
      includeTiming,
    )
    const caughtVacuous = rep.probes.some(
      p =>
        p.perturbationKind === 'prop-false-collapse' &&
        (p.outcome === 'survived-statement' || p.outcome === 'survived-proof'),
    )
    const actualPass = rep.passed
    const passed = !actualPass && caughtVacuous
    cases.push({
      id: 'ST-NEG-3',
      expectedPass: false,
      actualPass,
      passed,
      ...timingField(t0),
      detail: passed
        ? `CAUGHT vacuous false hypothesis via statement-level False-collapse (survived=${rep.survivedCount})`
        : `MISSED vacuous false hypothesis control: actualPass=${String(actualPass)}, probes=${JSON.stringify(rep.probes.map(p => `${p.perturbationKind}:${p.outcome}`))}`,
    })
  }

  // Negative Control 3b: Vacuously false hypothesis delegated through a `private theorem` helper
  // that breaks syntactically under `False` collapse (so whole-file exitCode != 0 on ProbeStmtSlot),
  // proving per-headline span checking STILL catches `survived-statement`!
  const negVacuousPrivateHelperSrc = [
    '/-!',
    'Scope: Synthetic negative control for Refuto vacuous false hypothesis behind broken private helper.',
    'Does not prove: Anything nontrivial.',
    '-/',
    'set_option autoImplicit false',
    '',
    'namespace RefutoSelfTestNeg3b',
    '',
    'def ImpossibleHyp (x : Nat) : Prop := x < 0',
    '',
    'private theorem helper_bad_vacuous (x : Nat) (h : ImpossibleHyp x) : x = 42 :=',
    '  False.elim (Nat.not_lt_zero x h)',
    '',
    'theorem thm_bad_vacuous (x : Nat) (h : ImpossibleHyp x) : x = 42 :=',
    '  helper_bad_vacuous x h',
    '',
    'end RefutoSelfTestNeg3b',
    '',
  ].join('\n')

  {
    const t0 = performance.now()
    const rep = await auditLeanModuleSource(
      leanEnv,
      'SelfTestNegVacuousPrivateHelper',
      'tmp/refuto-probes/SelfTestNeg3b.lean',
      negVacuousPrivateHelperSrc,
      2,
      timeoutMs,
      concurrency,
      includeTiming,
    )
    const caughtVacuous = rep.probes.some(
      p => p.perturbationKind === 'prop-false-collapse' && p.outcome === 'survived-statement',
    )
    const actualPass = rep.passed
    const passed = !actualPass && caughtVacuous
    cases.push({
      id: 'ST-NEG-3b',
      expectedPass: false,
      actualPass,
      passed,
      ...timingField(t0),
      detail: passed
        ? `CAUGHT vacuous false hypothesis despite broken private helper (survived=${rep.survivedCount})`
        : `MISSED private-helper vacuous control: actualPass=${String(actualPass)}, probes=${JSON.stringify(rep.probes.map(p => `${p.perturbationKind}:${p.outcome}`))}`,
    })
  }

  // Negative Control 4: Ill-typed `def` perturbation causing BOTH a `def`-line error AND a
  // cascading downstream theorem error — MUST be classified as `malformed-probe`, NEVER `killed`!
  const negIllTypedCascadeSrc = [
    '/-!',
    'Scope: Synthetic negative control verifying ill-typed def perturbations with cascading downstream errors fail closed as malformed-probe.',
    'Does not prove: Anything nontrivial.',
    '-/',
    'set_option autoImplicit false',
    '',
    'namespace RefutoSelfTestNeg4',
    '',
    'def badWeight (n : Nat) : Nat := n + 1',
    '',
    'theorem thm_uses_bad_weight : badWeight 2 = 3 := rfl',
    '',
    'end RefutoSelfTestNeg4',
    '',
  ].join('\n')

  {
    const t0 = performance.now()
    const probe = await runCustomPerturbationProbe(
      leanEnv,
      'SelfTestNegIllTypedCascade',
      negIllTypedCascadeSrc,
      'badWeight',
      '"not_a_nat"',
      timeoutMs,
      7,
      includeTiming,
    )
    const actualPass = probe.outcome === 'killed'
    const passed = probe.outcome === 'malformed-probe'
    cases.push({
      id: 'ST-NEG-4',
      expectedPass: false,
      actualPass,
      passed,
      ...timingField(t0),
      detail: passed
        ? `CAUGHT ill-typed def with cascading downstream error as malformed-probe (never falsely killed)`
        : `MISSED malformed-probe guard: got outcome=${probe.outcome} (${probe.detail})`,
    })
  }

  // Positive Control: Well-constrained module with concrete algebraic def + non-vacuous Prop
  // (has BOTH `∃ x, GoodRange x` AND `∀ x, GoodRange x → goodWeight x ≤ 13` + `goodWeight 2 = 7`).
  const posSoundSrc = [
    '/-!',
    'Scope: Synthetic positive control proving Refuto kills all perturbations on a well-constrained module.',
    'Does not prove: Any claims outside the finite arithmetic bound.',
    '-/',
    'set_option autoImplicit false',
    '',
    'namespace RefutoSelfTestPos',
    '',
    'def goodWeight (n : Nat) : Nat := 2 * n + 3',
    '',
    'def GoodRange (x : Nat) : Prop := x ≤ 5',
    '',
    'theorem thm_good_constrained :',
    '    goodWeight 2 = 7 ∧',
    '    (∃ x : Nat, GoodRange x) ∧',
    '    (∀ x : Nat, GoodRange x → goodWeight x ≤ 13) := by',
    '  refine ⟨rfl, ⟨0, Nat.zero_le 5⟩, ?_⟩',
    '  intro x hx',
    '  unfold GoodRange at hx',
    '  unfold goodWeight',
    '  omega',
    '',
    'end RefutoSelfTestPos',
    '',
  ].join('\n')

  {
    const t0 = performance.now()
    const rep = await auditLeanModuleSource(
      leanEnv,
      'SelfTestPosSound',
      'tmp/refuto-probes/SelfTestPos.lean',
      posSoundSrc,
      3,
      timeoutMs,
      concurrency,
      includeTiming,
    )
    const actualPass = rep.passed
    const passed = actualPass && rep.killedCount === 3 && rep.survivedCount === 0 && rep.staticErrorCount === 0
    cases.push({
      id: 'ST-POS-1',
      expectedPass: true,
      actualPass,
      passed,
      ...timingField(t0),
      detail: passed
        ? `PASSED sound positive control: ${rep.killedCount}/3 perturbations killed (goodWeight=0, GoodRange=True, GoodRange=False)`
        : `FAILED sound positive control: passed=${String(actualPass)}, killed=${rep.killedCount}, survived=${rep.survivedCount}, malformed=${rep.malformedCount}, staticErrs=${rep.staticErrorCount}`,
    })
  }

  return {
    cases,
    allPassed: cases.every(c => c.passed),
  }
}

async function main(): Promise<void> {
  const options = parseCliArgs(process.argv.slice(2))
  const leanEnv = resolveLeanEnvContext()

  const selfTest = options.runSelfTest
    ? await runSelfTestSuite(leanEnv, options.timeoutMs, options.concurrency, options.includeTiming)
    : null
  const moduleReports: ModuleRefutoReport[] = []

  for (const modName of options.modules) {
    moduleReports.push(
      await auditLeanModuleByName(
        leanEnv,
        modName,
        options.maxMutantsPerModule,
        options.timeoutMs,
        options.concurrency,
        options.includeTiming,
      ),
    )
  }

  const totalProbes = moduleReports.reduce((acc, m) => acc + m.probes.length, 0)
  const totalKilled = moduleReports.reduce((acc, m) => acc + m.killedCount, 0)
  const totalSurvived = moduleReports.reduce((acc, m) => acc + m.survivedCount, 0)
  const totalMalformed = moduleReports.reduce((acc, m) => acc + m.malformedCount, 0)
  const totalStaticErrors = moduleReports.reduce((acc, m) => acc + m.staticErrorCount, 0)
  const totalStaticAdvisories = moduleReports.reduce((acc, m) => acc + m.staticAdvisoryCount, 0)
  const allPassed =
    (selfTest === null || selfTest.allPassed) &&
    moduleReports.every(m => m.passed)

  const report: RefutoRunReport = {
    toolchain: leanEnv.spec,
    modules: moduleReports,
    selfTest,
    totalProbes,
    totalKilled,
    totalSurvived,
    totalMalformed,
    totalStaticErrors,
    totalStaticAdvisories,
    allPassed,
  }

  if (options.jsonOutput) {
    console.log(JSON.stringify(report, null, 2))
  } else {
    console.log('========================================================================')
    console.log(`REFUTO LEAN DEFINITION-PERTURBATION & VACUITY AUDIT (${leanEnv.spec})`)
    console.log('========================================================================')
    if (selfTest) {
      console.log('[SELF-TEST PAIRED POSITIVE & NEGATIVE CONTROLS]')
      for (const c of selfTest.cases) {
        const tag = c.passed ? 'PASS' : 'FAIL'
        const timingSuffix = options.includeTiming && c.ms !== undefined ? ` (${c.ms}ms)` : ''
        console.log(`  [${tag}] ${c.id}: ${c.detail}${timingSuffix}`)
      }
      console.log('')
    }
    for (const m of moduleReports) {
      const tag = m.passed ? 'PASS' : 'FAIL'
      console.log(
        `[${tag}] ${m.module} | headlines=${m.headlineTheoremCount} | defs=${m.candidateDefCount} | killed=${m.killedCount}/${m.probes.length} | survived=${m.survivedCount} | malformed=${m.malformedCount} | staticErr=${m.staticErrorCount} | advisories=${m.staticAdvisoryCount}`,
      )
      for (const p of m.probes) {
        const timingSuffix = options.includeTiming && p.ms !== undefined ? ` (${p.ms}ms)` : ''
        console.log(
          `    - ${p.targetDef} (L${p.targetLine}, ${p.returnType}) [${p.perturbationKind}] => ${p.outcome.toUpperCase()}${timingSuffix}`,
        )
        if (p.outcome !== 'killed') {
          console.log(`      ${p.detail}`)
        }
      }
      for (const f of m.staticFindings) {
        console.log(`    - [${f.severity.toUpperCase()}] ${f.rule} (${f.symbol} @ L${f.line}): ${f.detail}`)
      }
    }
    console.log('------------------------------------------------------------------------')
    console.log(
      `SUMMARY: modules=${moduleReports.length}, probes=${totalProbes}, killed=${totalKilled}, survived=${totalSurvived}, malformed=${totalMalformed}, staticErrors=${totalStaticErrors}, advisories=${totalStaticAdvisories}, verdict=${allPassed ? 'PASS' : 'FAIL'}`,
    )
  }

  if (!allPassed) {
    process.exit(1)
  }
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))

if (isEntrypoint) {
  main().catch(err => {
    console.error(err instanceof Error ? err.message : String(err))
    process.exit(1)
  })
}
