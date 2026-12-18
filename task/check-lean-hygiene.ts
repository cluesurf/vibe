// Proof-hygiene linter detecting external-kernel portability and name-stability traps
// across `code/proof/Vibe/**/*.lean` (modeled on multi-kernel audit failure modes):
//
//   1. `name-dependent-simp-ac`: `simp`/`simp only`/`simpa`/`dsimp` calls containing both
//      `mul_comm` and `mul_left_comm`, or both `add_comm` and `add_left_comm` (ordered
//      AC rewriting sorts by constant names and can break under renaming; use `ac_rfl`
//      or `ring` instead).
//   2. `large-concrete-fintype-sum`: un-abstracted concrete `Fin k → ZMod n` sums with
//      `n^k > 256` inside `∑` or `Finset.univ` (triggers step-budget exhaustion in external
//      checkers during β-comparison; abstract over a generic `[Fintype Z]` residue type).
//   3. `mutual-reflexive-inductive`: `mutual` `inductive` blocks where a constructor takes
//      a function-typed argument returning one of the mutually inductive types (declined
//      by external checkers without impredicative closure encoding).
//
// Usage:
//   pnpm run check:hygiene
//   pnpm run check:hygiene -- --module TernaryHypercube24CellIsotropyAndSpectrum
//   pnpm run check:hygiene -- --strict-portability
//   pnpm run check:hygiene -- --json

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { REPO_ROOT, repoPath } from '@/code/tool/private-path'

export type HygieneRule =
  | 'name-dependent-simp-ac'
  | 'large-concrete-fintype-sum'
  | 'mutual-reflexive-inductive'

export type HygieneFinding = {
  readonly file: string
  readonly line: number
  readonly rule: HygieneRule
  readonly detail: string
  readonly snippet: string
  readonly remedy: string
}

export type HygieneReport = {
  readonly scannedFiles: number
  readonly strictPortability: boolean
  readonly findings: readonly HygieneFinding[]
  readonly countsByRule: Readonly<Record<HygieneRule, number>>
}

const MAX_CONCRETE_FINTYPE_CARDINALITY = 256

/**
 * Strip Lean line comments (`--`), arbitrarily nested block comments (`/- ... -/`),
 * and string literals (`"..."`) while replacing stripped characters with spaces so
 * line numbers and column offsets remain exact.
 */
export function stripLeanCommentsPreserveLines(source: string): string {
  const length = source.length
  const output: string[] = new Array(length)
  let index = 0

  while (index < length) {
    const ch = source[index]!
    const next = index + 1 < length ? source[index + 1]! : ''

    // Nested block comment /- ... -/
    if (ch === '/' && next === '-') {
      output[index] = ' '
      output[index + 1] = ' '
      index += 2
      let depth = 1
      while (index < length && depth > 0) {
        const cur = source[index]!
        const peek = index + 1 < length ? source[index + 1]! : ''
        if (cur === '/' && peek === '-') {
          output[index] = ' '
          output[index + 1] = ' '
          index += 2
          depth += 1
        } else if (cur === '-' && peek === '/') {
          output[index] = ' '
          output[index + 1] = ' '
          index += 2
          depth -= 1
        } else {
          output[index] = cur === '\n' ? '\n' : ' '
          index += 1
        }
      }
      continue
    }

    // Line comment -- ...
    if (ch === '-' && next === '-') {
      while (index < length && source[index] !== '\n') {
        output[index] = ' '
        index += 1
      }
      continue
    }

    // String literal "..."
    if (ch === '"') {
      output[index] = ' '
      index += 1
      while (index < length) {
        const cur = source[index]!
        if (cur === '\\' && index + 1 < length) {
          output[index] = ' '
          output[index + 1] = source[index + 1] === '\n' ? '\n' : ' '
          index += 2
          continue
        }
        output[index] = cur === '\n' ? '\n' : ' '
        index += 1
        if (cur === '"') break
      }
      continue
    }

    output[index] = ch
    index += 1
  }

  return output.join('')
}

function lineNumberAt(text: string, offset: number): number {
  let line = 1
  const limit = Math.min(offset, text.length)
  for (let i = 0; i < limit; i++) {
    if (text[i] === '\n') line += 1
  }
  return line
}

function extractLineSnippet(lines: readonly string[], lineNumber: number): string {
  const raw = lines[lineNumber - 1] ?? ''
  return raw.trim().slice(0, 140)
}

function findMatchingBracket(text: string, openIndex: number, openChar: string, closeChar: string): number {
  let depth = 0
  for (let i = openIndex; i < text.length; i++) {
    const ch = text[i]!
    if (ch === openChar) depth += 1
    else if (ch === closeChar) {
      depth -= 1
      if (depth === 0) return i
    }
  }
  return -1
}

function scanNameDependentSimpAc(
  file: string,
  cleaned: string,
  rawLines: readonly string[],
): HygieneFinding[] {
  const findings: HygieneFinding[] = []
  const simpPattern = /\b(?:d?simp(?:\s+only)?|simpa(?:\s+only)?)\b/g
  const mulCommRe = /\b(?:[A-Za-z0-9_]+\.)?mul_comm\b/
  const mulLeftCommRe = /\b(?:[A-Za-z0-9_]+\.)?mul_left_comm\b/
  const addCommRe = /\b(?:[A-Za-z0-9_]+\.)?add_comm\b/
  const addLeftCommRe = /\b(?:[A-Za-z0-9_]+\.)?add_left_comm\b/

  let match: RegExpExecArray | null
  while ((match = simpPattern.exec(cleaned)) !== null) {
    let cursor = match.index + match[0].length

    // Skip optional modifiers between `simp`/`simp only` and `[...]` (whitespace, `!`, `?`,
    // `(config := ...)`, `+flag`, `-flag`).
    while (cursor < cleaned.length) {
      while (cursor < cleaned.length && /\s/.test(cleaned[cursor]!)) cursor += 1
      if (cursor >= cleaned.length) break
      const ch = cleaned[cursor]!
      if (ch === '!' || ch === '?') {
        cursor += 1
        continue
      }
      if (ch === '(') {
        const endParen = findMatchingBracket(cleaned, cursor, '(', ')')
        if (endParen < 0) break
        cursor = endParen + 1
        continue
      }
      if (ch === '+' || ch === '-') {
        cursor += 1
        while (cursor < cleaned.length && /[A-Za-z0-9_.]/.test(cleaned[cursor]!)) cursor += 1
        continue
      }
      break
    }

    if (cursor >= cleaned.length || cleaned[cursor] !== '[') continue
    const closeBracket = findMatchingBracket(cleaned, cursor, '[', ']')
    if (closeBracket < 0) continue

    const listBody = cleaned.slice(cursor + 1, closeBracket)
    const hasMulPair = mulCommRe.test(listBody) && mulLeftCommRe.test(listBody)
    const hasAddPair = addCommRe.test(listBody) && addLeftCommRe.test(listBody)

    if (hasMulPair || hasAddPair) {
      const pairs: string[] = []
      if (hasMulPair) pairs.push('mul_comm + mul_left_comm')
      if (hasAddPair) pairs.push('add_comm + add_left_comm')
      const line = lineNumberAt(cleaned, match.index)
      findings.push({
        file,
        line,
        rule: 'name-dependent-simp-ac',
        detail: `${match[0].replace(/\s+/g, ' ')} uses ordered AC rewriting (${pairs.join(', ')})`,
        snippet: extractLineSnippet(rawLines, line),
        remedy: 'Replace ordered AC simp rewriting with `ac_rfl` or `ring` so normal forms are independent of constant names.',
      })
    }
  }

  return findings
}

function powExceedsThreshold(base: number, exponent: number, threshold: number): {
  readonly exceeds: boolean
  readonly label: string
} {
  if (exponent === 0) return { exceeds: 1 > threshold, label: '1' }
  if (base <= 1) return { exceeds: false, label: String(base) }
  let value = 1n
  const bigBase = BigInt(base)
  const bigLimit = BigInt(threshold)
  for (let i = 0; i < exponent; i++) {
    value *= bigBase
    if (value > 1_000_000_000_000n) {
      return { exceeds: true, label: `${base}^${exponent}` }
    }
  }
  return { exceeds: value > bigLimit, label: value.toString() }
}

function scanLargeConcreteFintypeSums(
  file: string,
  cleaned: string,
  rawLines: readonly string[],
): HygieneFinding[] {
  const findings: HygieneFinding[] = []
  const seenLines = new Set<number>()

  // Collect local `abbrev`/`def` aliases to `Fin k → ZMod n` with `n^k > 256`.
  const largeAliases = new Map<string, { readonly k: number; readonly n: number; readonly cardLabel: string }>()
  const aliasRe =
    /\b(?:abbrev|def)\s+([A-Za-z_][A-Za-z0-9_']*)\b[^:=\n]*:=\s*\(?\s*Fin\s+(\d+)\s*(?:→|->)\s*ZMod\s+(\d+)\s*\)?/g
  let aliasMatch: RegExpExecArray | null
  while ((aliasMatch = aliasRe.exec(cleaned)) !== null) {
    const aliasName = aliasMatch[1]!
    const k = Number.parseInt(aliasMatch[2]!, 10)
    const n = Number.parseInt(aliasMatch[3]!, 10)
    const card = powExceedsThreshold(n, k, MAX_CONCRETE_FINTYPE_CARDINALITY)
    if (card.exceeds) {
      largeAliases.set(aliasName, { k, n, cardLabel: card.label })
    }
  }

  // Scan every `∑` binder and typed `Finset.univ` domain specifically (never matching unrelated
  // function parameters that merely sit on nearby lines).
  const sumBinderRe =
    /∑\s+[^,\n]{1,120}?(?::\s*\(?\s*Fin\s+(\d+)\s*(?:→|->)\s*ZMod\s+(\d+)\s*\)?|\bFinset\.univ\s*:\s*Finset\s*\(\s*Fin\s+(\d+)\s*(?:→|->)\s*ZMod\s+(\d+)\s*\))/g
  const finsetUnivTypedRe =
    /(?:@?Finset\.univ\s*:\s*Finset\s*\(\s*Fin\s+(\d+)\s*(?:→|->)\s*ZMod\s+(\d+)\s*\)|@Finset\.univ\s*\(\s*Fin\s+(\d+)\s*(?:→|->)\s*ZMod\s+(\d+)\s*\))/g

  const recordDirectMatch = (
    offset: number,
    kStr: string,
    nStr: string,
    triggerLabel: string,
  ): void => {
    const k = Number.parseInt(kStr, 10)
    const n = Number.parseInt(nStr, 10)
    const card = powExceedsThreshold(n, k, MAX_CONCRETE_FINTYPE_CARDINALITY)
    if (!card.exceeds) return
    const line = lineNumberAt(cleaned, offset)
    if (seenLines.has(line)) return
    seenLines.add(line)
    findings.push({
      file,
      line,
      rule: 'large-concrete-fintype-sum',
      detail: `Concrete sum over \`Fin ${k} → ZMod ${n}\` (${card.label} > ${MAX_CONCRETE_FINTYPE_CARDINALITY} elements) inside \`${triggerLabel}\``,
      snippet: extractLineSnippet(rawLines, line),
      remedy: 'Prove the sum identity over an abstract finite residue type `[Fintype Z]` and instantiate `ZMod n` at the top level.',
    })
  }

  let match: RegExpExecArray | null
  while ((match = sumBinderRe.exec(cleaned)) !== null) {
    const kStr = match[1] ?? match[3]
    const nStr = match[2] ?? match[4]
    if (kStr && nStr) recordDirectMatch(match.index, kStr, nStr, '∑')
  }

  while ((match = finsetUnivTypedRe.exec(cleaned)) !== null) {
    const kStr = match[1] ?? match[3]
    const nStr = match[2] ?? match[4]
    if (kStr && nStr) recordDirectMatch(match.index, kStr, nStr, 'Finset.univ')
  }

  for (const [aliasName, info] of largeAliases) {
    const escaped = aliasName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const aliasSumRe = new RegExp(
      `(?:∑\\s+[^,\\n]{1,120}?:\\s*\\(?\\s*${escaped}\\b|@?Finset\\.univ\\s*(?::\\s*Finset)?\\s*\\(\\s*${escaped}\\b)`,
      'g',
    )
    let aliasUse: RegExpExecArray | null
    while ((aliasUse = aliasSumRe.exec(cleaned)) !== null) {
      const line = lineNumberAt(cleaned, aliasUse.index)
      if (seenLines.has(line)) continue
      seenLines.add(line)
      const trigger = aliasUse[0].startsWith('∑') ? '∑' : 'Finset.univ'
      findings.push({
        file,
        line,
        rule: 'large-concrete-fintype-sum',
        detail: `Concrete sum over alias \`${aliasName}\` (= \`Fin ${info.k} → ZMod ${info.n}\`, ${info.cardLabel} > ${MAX_CONCRETE_FINTYPE_CARDINALITY} elements) inside \`${trigger}\``,
        snippet: extractLineSnippet(rawLines, line),
        remedy: 'Prove the sum identity over an abstract finite residue type `[Fintype Z]` and instantiate the concrete type once at the top level.',
      })
    }
  }

  return findings
}

function scanMutualReflexiveInductives(
  file: string,
  cleaned: string,
  rawLines: readonly string[],
): HygieneFinding[] {
  const findings: HygieneFinding[] = []
  const lines = cleaned.split('\n')

  let index = 0
  while (index < lines.length) {
    const line = lines[index] ?? ''
    if (!/^\s*mutual\b/.test(line)) {
      index += 1
      continue
    }

    const startLineIndex = index
    let endLineIndex = lines.length - 1
    let cursor = index + 1
    while (cursor < lines.length) {
      const candidate = lines[cursor] ?? ''
      if (/^\s*end\b/.test(candidate)) {
        endLineIndex = cursor
        break
      }
      cursor += 1
    }

    const blockText = lines.slice(startLineIndex, endLineIndex + 1).join('\n')
    const inductiveNames: string[] = []
    const inductiveRe = /^\s*(?:(?:private|protected|unsafe)\s+)*inductive\s+([A-Za-z_][A-Za-z0-9_'.]*)\b/gm
    let indMatch: RegExpExecArray | null
    while ((indMatch = inductiveRe.exec(blockText)) !== null) {
      const fullName = indMatch[1]!
      const shortName = fullName.split('.').pop() ?? fullName
      inductiveNames.push(shortName)
    }

    if (inductiveNames.length > 0) {
      const nameAlternation = inductiveNames
        .map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('|')
      // Look for constructor lines `| ctor ...` containing a parenthesized/braced higher-order
      // function argument `(... → ... <IndName> ...)` (reflexive inductive occurrence).
      const reflexiveArgRe = new RegExp(
        `[({][^()\\n{}]*(?:→|->|∀|forall)[^()\\n{}]*\\b(?:${nameAlternation})\\b[^()\\n{}]*[)}]`,
      )

      for (let lineIdx = startLineIndex; lineIdx <= endLineIndex; lineIdx++) {
        const blockLine = lines[lineIdx] ?? ''
        if (!/^\s*\|/.test(blockLine)) continue
        if (reflexiveArgRe.test(blockLine)) {
          const lineNumber = lineIdx + 1
          findings.push({
            file,
            line: lineNumber,
            rule: 'mutual-reflexive-inductive',
            detail: `Mutually reflexive inductive constructor in \`mutual\` block [${inductiveNames.join(', ')}]`,
            snippet: extractLineSnippet(rawLines, lineNumber),
            remedy: 'Encode mutually reflexive inductive predicates via an impredicative least-closure definition and derived recursor theorems.',
          })
        }
      }
    }

    index = endLineIndex + 1
  }

  return findings
}

export function scanLeanFileForHygiene(absolutePath: string): HygieneFinding[] {
  const raw = readFileSync(absolutePath, 'utf8')
  const rawLines = raw.split('\n')
  const cleaned = stripLeanCommentsPreserveLines(raw)
  const relPath = repoPath(absolutePath)

  return [
    ...scanNameDependentSimpAc(relPath, cleaned, rawLines),
    ...scanLargeConcreteFintypeSums(relPath, cleaned, rawLines),
    ...scanMutualReflexiveInductives(relPath, cleaned, rawLines),
  ].sort((a, b) => a.line - b.line || a.rule.localeCompare(b.rule))
}

function walkLeanFiles(directory: string): string[] {
  const results: string[] = []
  if (!existsSync(directory)) return results
  const entries = readdirSync(directory).sort((a, b) => a.localeCompare(b))
  for (const entry of entries) {
    const full = join(directory, entry)
    const stat = statSync(full)
    if (stat.isDirectory()) {
      results.push(...walkLeanFiles(full))
    } else if (stat.isFile() && entry.endsWith('.lean')) {
      results.push(full)
    }
  }
  return results
}

function resolveModuleTargets(vibeProofDir: string, moduleArgs: readonly string[]): string[] {
  const allFiles = walkLeanFiles(vibeProofDir)
  if (moduleArgs.length === 0) return allFiles

  const selected = new Set<string>()
  for (const rawModule of moduleArgs) {
    const normalized = rawModule.replace(/\.lean$/, '').trim()
    if (!normalized) continue

    // Accept `Vibe.Foo.Bar`, `Foo.Bar`, or bare `Foo`.
    const withoutPrefix = normalized.startsWith('Vibe.') ? normalized.slice('Vibe.'.length) : normalized
    const asPath = join(vibeProofDir, `${withoutPrefix.split('.').join(sep)}.lean`)
    if (existsSync(asPath)) {
      selected.add(resolve(asPath))
      continue
    }

    const byBasename = allFiles.filter(filePath => {
      const rel = relative(vibeProofDir, filePath).replace(/\.lean$/, '')
      const dotName = rel.split(sep).join('.')
      const shortName = rel.split(sep).pop() ?? rel
      return dotName === withoutPrefix || shortName === withoutPrefix
    })
    if (byBasename.length === 0) {
      throw new Error(`Module not found under code/proof/Vibe: ${rawModule}`)
    }
    for (const found of byBasename) selected.add(resolve(found))
  }

  return [...selected].sort((a, b) => a.localeCompare(b))
}

function parseCliArguments(argv: readonly string[]): {
  readonly modules: string[]
  readonly strictPortability: boolean
  readonly json: boolean
} {
  const modules: string[] = []
  let strictPortability = false
  let json = false

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]!
    if (token === '--') continue
    if (token === '--strict-portability') {
      strictPortability = true
    } else if (token === '--json') {
      json = true
    } else if (token === '--module') {
      const value = argv[i + 1]
      if (!value || value.startsWith('--')) {
        throw new Error('Missing value after --module')
      }
      for (const item of value.split(',')) {
        const trimmed = item.trim()
        if (trimmed) modules.push(trimmed)
      }
      i += 1
    } else if (token.startsWith('--module=')) {
      const value = token.slice('--module='.length)
      for (const item of value.split(',')) {
        const trimmed = item.trim()
        if (trimmed) modules.push(trimmed)
      }
    } else if (token === '--help') {
      console.log(
        [
          'Usage: pnpm run check:hygiene -- [options]',
          '',
          'Options:',
          '  --module <Name>        Scan one or more Vibe modules (repeatable or comma-separated)',
          '  --strict-portability   Exit with code 1 if any portability trap is found',
          '  --json                 Emit machine-readable JSON output',
        ].join('\n'),
      )
      process.exit(0)
    } else {
      throw new Error(`Unknown argument: ${token}`)
    }
  }

  return { modules, strictPortability, json }
}

export function runLeanHygieneAudit(options: {
  readonly modules?: readonly string[]
  readonly strictPortability?: boolean
}): HygieneReport {
  const vibeProofDir = join(REPO_ROOT, 'code', 'proof', 'Vibe')
  const files = resolveModuleTargets(vibeProofDir, options.modules ?? [])
  const findings: HygieneFinding[] = []

  for (const filePath of files) {
    findings.push(...scanLeanFileForHygiene(filePath))
  }

  const countsByRule: Record<HygieneRule, number> = {
    'name-dependent-simp-ac': 0,
    'large-concrete-fintype-sum': 0,
    'mutual-reflexive-inductive': 0,
  }
  for (const finding of findings) {
    countsByRule[finding.rule] += 1
  }

  return {
    scannedFiles: files.length,
    strictPortability: options.strictPortability ?? false,
    findings,
    countsByRule,
  }
}

function main(): void {
  const parsed = parseCliArguments(process.argv.slice(2))
  const report = runLeanHygieneAudit({
    modules: parsed.modules,
    strictPortability: parsed.strictPortability,
  })

  if (parsed.json) {
    console.log(JSON.stringify(report, null, 2))
  } else {
    console.log(
      `check:hygiene  scanned=${report.scannedFiles} files, findings=${report.findings.length} (` +
        `name-dependent-simp-ac=${report.countsByRule['name-dependent-simp-ac']}, ` +
        `large-concrete-fintype-sum=${report.countsByRule['large-concrete-fintype-sum']}, ` +
        `mutual-reflexive-inductive=${report.countsByRule['mutual-reflexive-inductive']})`,
    )
    for (const finding of report.findings) {
      console.log(`  WARN  ${finding.file}:${finding.line} [${finding.rule}] ${finding.detail}`)
      if (finding.snippet.length > 0) {
        console.log(`        source: ${finding.snippet}`)
      }
      console.log(`        remedy: ${finding.remedy}`)
    }
    if (report.findings.length === 0) {
      console.log('check:hygiene  CLEAN PASS (0 external-kernel portability traps)')
    } else if (report.strictPortability) {
      console.error(
        `check:hygiene  FAIL (--strict-portability): ${report.findings.length} portability finding(s)`,
      )
    } else {
      console.log(
        `check:hygiene  REPORT ONLY (pass --strict-portability to fail closed on ${report.findings.length} finding(s))`,
      )
    }
  }

  if (report.strictPortability && report.findings.length > 0) {
    process.exit(1)
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main()
}
