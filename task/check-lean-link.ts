// The drift gate of the TypeScript-to-Lean link. Fail-closed:
//
// 1. reruns every exporter of task/lean-export.ts into tmp/lean-export/ and compares each file byte for byte
//    with the committed code/proof/Vibe/Generated/ copy, so a source change without regeneration fails
// 2. fails on a file in Generated/ that no exporter writes
// 3. requires every generated file to have its bridge theorems in REQUIRED_THEOREMS of task/check-lean.ts,
//    declared as `theorem` in the bridge module, which imports the generated module and is imported by Vibe.lean
//
// check-lean.ts calls `checkLeanLink` with its own REQUIRED_THEOREMS. Run alone, the gate reads that list from
// the check-lean.ts source.
//
//   tsx --tsconfig tsconfig.json task/check-lean-link.ts
//   tsx --tsconfig tsconfig.json task/check-lean-link.ts --generated DIR   compare DIR instead of Generated/

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stripLeanCommentsAndStrings } from './check-assumption-dag'
import {
  GENERATED_DIR,
  generatedModule,
  LEAN_EXPORTS,
  QUARANTINED_LEAN_EXPORTS,
  WORKTREE_ROOT,
  writeLeanExports,
} from './lean-export'

export const LEAN_EXPORT_SCRATCH = join(WORKTREE_ROOT, 'tmp', 'lean-export')

const proofDir = join(WORKTREE_ROOT, 'code', 'proof')

// Explicitly documented Generated/*.lean top-level defs that are not yet consumed by a bridge
// theorem. Any new dead export in Generated/*.lean fails closed until bridged or explicitly audited.
const ALLOWED_UNBRIDGED_GENERATED_DEFS: Readonly<Record<string, ReadonlySet<string>>> = {
  BareBeat: new Set([
    // B12 lone-walk exports (checked by task/lean-export.ts against Q5 table; Mat5 closure deferred)
    'bareBeatLineCenters',
    'bareBeatWalk',
    'bareBeatWalkMoments',
    'bareBeatWalkReturns',
  ]),
  CertificatesGateSet: new Set([
    // Auxiliary dimension scalar; rank-80 generators are bridged by gen_gsr_generators_eq
    'gateSetDimension',
  ]),
}

// Universal theorems whose proof (rather than type signature) consumes a Generated witness table.
const WITNESS_ONLY_BRIDGE_THEOREMS = new Set<string>([
  'thm_lump_line_conflict_witnesses',
])

export type LeanLinkResult = {
  failures: string[]
  lines: string[]
}

const TOP_LEVEL_DECL_RE =
  /^(?:(?:private|public|protected|noncomputable|unsafe|partial|meta)\s+)*(?:theorem|lemma|def|abbrev|structure|inductive|class|instance|axiom|example|namespace|section|end|set_option|open|variable|universe|#|attribute|@\[)/

function moduleFile(module: string): string {
  return join(proofDir, `${module.split('.').join('/')}.lean`)
}

function importsModule(source: string, module: string): boolean {
  const escaped = module.replace(/\./g, '\\.')

  return new RegExp(`^import\\s+${escaped}\\s*$`, 'm').test(source)
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function extractGeneratedExports(generatedSource: string): {
  readonly allDefs: readonly string[]
  readonly topLevelExports: readonly string[]
} {
  const code = stripLeanCommentsAndStrings(generatedSource)
  const allDefs: string[] = []
  const defRe = /^def\s+([A-Za-z0-9_']+)/gm
  let match: RegExpExecArray | null

  while ((match = defRe.exec(code)) !== null) {
    allDefs.push(match[1]!)
  }

  // Filter out internal chunk helpers (e.g. bareBeatFamily_00, ringImage00) that are aggregated
  // into a parent def within the same generated file.
  const topLevelExports = allDefs.filter(name => {
    const occ = code.match(new RegExp(`\\b${escapeRegExp(name)}\\b`, 'g')) ?? []

    return occ.length <= 1
  })

  return { allDefs, topLevelExports }
}

function extractDeclarationBlock(codeLines: readonly string[], startIdx: number): string {
  const block: string[] = [codeLines[startIdx]!]

  for (let j = startIdx + 1; j < codeLines.length; j++) {
    const line = codeLines[j]!

    if (line.length > 0 && !/^\s/.test(line) && TOP_LEVEL_DECL_RE.test(line)) {
      break
    }

    block.push(line)
  }

  return block.join('\n')
}

function collectBridgeDeclsReachingGenerated(
  bridgeCode: string,
  generatedDefs: readonly string[],
  includeTheorems: boolean,
): ReadonlySet<string> {
  const lines = bridgeCode.split('\n')
  const declBodies = new Map<string, string>()
  const declRe = includeTheorems
    ? /^(?:(?:private|public|protected|noncomputable)\s+)*(?:def|abbrev|theorem|lemma)\s+([A-Za-z0-9_']+)/
    : /^(?:(?:private|public|protected|noncomputable)\s+)*(?:def|abbrev)\s+([A-Za-z0-9_']+)/

  for (let i = 0; i < lines.length; i++) {
    const m = declRe.exec(lines[i]!)

    if (m) {
      declBodies.set(m[1]!, extractDeclarationBlock(lines, i))
    }
  }

  const genPattern =
    generatedDefs.length > 0
      ? new RegExp(`\\b(?:(?:Vibe\\.)?Generated\\.)?(?:${generatedDefs.map(escapeRegExp).join('|')})\\b`)
      : null

  const reaches = new Set<string>()

  if (!genPattern) {
    return reaches
  }

  for (const [name, body] of declBodies) {
    if (genPattern.test(body)) {
      reaches.add(name)
    }
  }

  let changed = true

  while (changed) {
    changed = false
    const current = [...reaches]

    if (current.length === 0) {
      break
    }

    const localRe = new RegExp(`\\b(?:${current.map(escapeRegExp).join('|')})\\b`)

    for (const [name, body] of declBodies) {
      if (!reaches.has(name) && localRe.test(body)) {
        reaches.add(name)
        changed = true
      }
    }
  }

  return reaches
}

export function verifyBridgeSource(input: {
  readonly exportName: string
  readonly bridgeModule: string
  readonly bridgeSource: string
  readonly generatedSource: string
  readonly bridges: readonly string[]
}): { readonly failures: string[]; readonly unreferencedExports: string[] } {
  const failures: string[] = []
  const bridgeCode = stripLeanCommentsAndStrings(input.bridgeSource)
  const bridgeLines = bridgeCode.split('\n')
  const { allDefs, topLevelExports } = extractGeneratedExports(input.generatedSource)
  const allowedUnbridged = ALLOWED_UNBRIDGED_GENERATED_DEFS[input.exportName] ?? new Set<string>()
  const unreferencedExports: string[] = []

  for (const defName of topLevelExports) {
    const usedInBridge = new RegExp(`\\b${escapeRegExp(defName)}\\b`).test(bridgeCode)

    if (!usedInBridge) {
      unreferencedExports.push(defName)

      if (!allowedUnbridged.has(defName)) {
        failures.push(
          `link: ${input.exportName}.lean exports dead top-level def "${defName}" unreferenced by ${input.bridgeModule}`,
        )
      }
    }
  }

  const bridgeDefsReachingGen = collectBridgeDeclsReachingGenerated(bridgeCode, allDefs, false)
  const bridgeDeclsReachingGen = collectBridgeDeclsReachingGenerated(bridgeCode, allDefs, true)
  const directGenRe =
    allDefs.length > 0
      ? new RegExp(`\\b(?:(?:Vibe\\.)?Generated\\.)?(?:${allDefs.map(escapeRegExp).join('|')})\\b`)
      : null
  const localDefReachRe =
    bridgeDefsReachingGen.size > 0
      ? new RegExp(`\\b(?:${[...bridgeDefsReachingGen].map(escapeRegExp).join('|')})\\b`)
      : null
  const localDeclReachRe =
    bridgeDeclsReachingGen.size > 0
      ? new RegExp(`\\b(?:${[...bridgeDeclsReachingGen].map(escapeRegExp).join('|')})\\b`)
      : null

  for (const name of input.bridges) {
    const declIdx = bridgeLines.findIndex(line =>
      new RegExp(`^(?:(?:public|protected)\\s+)?theorem\\s+${escapeRegExp(name)}\\b`).test(line),
    )

    if (declIdx < 0) {
      failures.push(`link: ${input.bridgeModule} does not declare theorem ${name}`)
      continue
    }

    const block = extractDeclarationBlock(bridgeLines, declIdx)
    const assignIdx = block.indexOf(':=')

    if (assignIdx < 0) {
      failures.push(`link: ${input.bridgeModule}.${name} has no ':=' proof body`)
      continue
    }

    const signature = block.slice(0, assignIdx)
    const proofBody = block.slice(assignIdx + 2).trim()
    const compactSig = signature.replace(/\s+/g, ' ').trim()
    const compactBody = proofBody.replace(/\s+/g, ' ').trim()

    if (/:\s*True\s*$/.test(compactSig) || /^(?:by\s+)?trivial$/.test(compactBody)) {
      failures.push(
        `link: ${input.bridgeModule}.${name} is a trivialized True bridge (forbidden)`,
      )
      continue
    }

    if (WITNESS_ONLY_BRIDGE_THEOREMS.has(name)) {
      const consumesGen =
        (directGenRe !== null && directGenRe.test(proofBody)) ||
        (localDeclReachRe !== null && localDeclReachRe.test(proofBody))
      if (!consumesGen) {
        failures.push(
          `link: witness bridge ${input.bridgeModule}.${name} does not consume any Vibe.Generated.${input.exportName} symbol in its proof`,
        )
      }
    } else {
      const referencesGen =
        (directGenRe !== null && directGenRe.test(signature)) ||
        (localDefReachRe !== null && localDefReachRe.test(signature))
      if (!referencesGen) {
        failures.push(
          `link: bridge theorem ${input.bridgeModule}.${name} does not reference any Vibe.Generated.${input.exportName} identifier in its type signature`,
        )
      }
    }
  }

  return { failures, unreferencedExports }
}

function firstDifference(x: string, y: string): number {
  const a = x.split('\n')
  const b = y.split('\n')
  const n = Math.max(a.length, b.length)

  for (let i = 0; i < n; i++) {
    if (a[i] !== b[i]) {
      return i + 1
    }
  }

  return 0
}

export function checkLeanLink(input: {
  requiredTheorems: readonly string[]
  generatedDir?: string
  scratchDir?: string
}): LeanLinkResult {
  const generatedDir = input.generatedDir ?? GENERATED_DIR
  const scratchDir = input.scratchDir ?? LEAN_EXPORT_SCRATCH
  const required = new Set(input.requiredTheorems)
  const failures: string[] = []
  const lines: string[] = []

  const rendered = writeLeanExports(scratchDir)
  const expected = new Set(rendered.map(r => r.file))
  const renderedByName = new Map(rendered.map(r => [r.name, r.text] as const))
  const quarantinedFiles = new Set(QUARANTINED_LEAN_EXPORTS.map(q => `${q.name}.lean`))

  for (const r of rendered) {
    const committedPath = join(generatedDir, r.file)

    if (!existsSync(committedPath)) {
      failures.push(`link: ${r.file} is not committed in ${generatedDir}`)
      continue
    }

    const committed = readFileSync(committedPath)
    const fresh = readFileSync(join(scratchDir, r.file))

    if (!committed.equals(fresh)) {
      failures.push(
        `link: ${r.file} drifted from its source (first difference at line ${firstDifference(committed.toString('utf8'), fresh.toString('utf8'))}): run task/lean-export.ts --commit`,
      )
    } else {
      lines.push(`link: ${r.file} identical to a fresh export (${fresh.length} bytes)`)
    }
  }

  if (existsSync(generatedDir)) {
    for (const file of readdirSync(generatedDir).sort()) {
      if (file.endsWith('.lean') && !expected.has(file)) {
        if (quarantinedFiles.has(file)) {
          lines.push(`link: ${file} in Generated/ accounted for as quarantined_legacy`)
        } else {
          failures.push(`link: ${file} in Generated/ has no exporter in LEAN_EXPORTS`)
        }
      }
    }
  }

  const vibeLean = stripLeanCommentsAndStrings(readFileSync(join(proofDir, 'Vibe.lean'), 'utf8'))

  for (const e of LEAN_EXPORTS) {
    if (e.bridges.length === 0) {
      failures.push(`link: ${e.name} declares no bridge theorem`)
    }

    for (const name of e.bridges) {
      if (!required.has(name)) {
        failures.push(`link: bridge theorem ${name} of ${e.name} is not in REQUIRED_THEOREMS`)
      }
    }

    const bridgePath = moduleFile(e.bridgeModule)

    if (!existsSync(bridgePath)) {
      failures.push(`link: bridge module ${e.bridgeModule} of ${e.name} does not exist`)
      continue
    }

    const bridgeSource = readFileSync(bridgePath, 'utf8')
    const bridgeCode = stripLeanCommentsAndStrings(bridgeSource)

    if (!importsModule(bridgeCode, generatedModule(e.name))) {
      failures.push(`link: ${e.bridgeModule} does not import ${generatedModule(e.name)}`)
    }

    if (!importsModule(vibeLean, e.bridgeModule)) {
      failures.push(`link: Vibe.lean does not import ${e.bridgeModule}`)
    }

    const verified = verifyBridgeSource({
      exportName: e.name,
      bridgeModule: e.bridgeModule,
      bridgeSource,
      generatedSource: renderedByName.get(e.name) ?? '',
      bridges: e.bridges,
    })

    failures.push(...verified.failures)

    const unrefSuffix =
      verified.unreferencedExports.length > 0
        ? ` [allowlisted unbridged: ${verified.unreferencedExports.join(', ')}]`
        : ''

    lines.push(
      `link: ${e.name} bridged by ${e.bridgeModule} (${e.bridges.join(', ')})${unrefSuffix}`,
    )
  }

  return { failures, lines }
}

// REQUIRED_THEOREMS read from the check-lean.ts source, for running this gate alone.
export function requiredTheoremsFromSource(source: string): string[] {
  const block = /const REQUIRED_THEOREMS = \[([\s\S]*?)\] as const/.exec(source)

  if (!block) {
    throw new Error('REQUIRED_THEOREMS not found in check-lean.ts')
  }

  const names: string[] = []

  for (const line of block[1]!.split('\n')) {
    const m = /^\s*'([^']+)',?\s*$/.exec(line)

    if (m) {
      names.push(m[1]!)
    }
  }

  return names
}

function main(): void {
  const args = process.argv.slice(2)
  const generatedIndex = args.indexOf('--generated')
  const generatedDir =
    generatedIndex >= 0 ? resolve(args[generatedIndex + 1] ?? '') : undefined
  const requiredTheorems = requiredTheoremsFromSource(
    readFileSync(join(WORKTREE_ROOT, 'task', 'check-lean.ts'), 'utf8'),
  )
  const result = checkLeanLink({ requiredTheorems, generatedDir })

  for (const line of result.lines) {
    console.log(`check:lean-link  ${line}`)
  }

  if (result.failures.length > 0) {
    for (const f of result.failures) {
      console.error(`  FAIL  ${f}`)
    }

    process.exit(1)
  }

  console.log(
    `check:lean-link  PASS (${LEAN_EXPORTS.length} generated file(s), all identical to a fresh export and bridged)`,
  )
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main()
}
