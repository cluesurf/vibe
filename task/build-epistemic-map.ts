// =================================================================================================
// LIVE EPISTEMIC DEPENDENCY EXPLORER GENERATOR (`task/build-epistemic-map.ts` -> `view/epistemic-map.html`)
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero timestamps), zero external CDNs, zero hardcoded paths
// (resolved from `import.meta.url`). Reads live proof & ledger artifacts on disk:
//   - `code/proof/assumption-dag.json`
//   - `code/proof/comparator.json`
//   - `code/proof/Vibe/**/*.lean` (for `Scope:` and `Does not prove:` module boundaries & `sorry` audit)
//   - `note/master-closure-ledger.md`
//   - `note/open/qft-sm-master-coverage-inventory.md`
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning task/build-epistemic-map.ts
//   npx tsx --no-warnings=ExperimentalWarning task/build-epistemic-map.ts --check
// =================================================================================================

import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_FILE = fileURLToPath(import.meta.url)
export const REPO_ROOT = resolve(dirname(THIS_FILE), '..')

export const DAG_JSON_PATH = join(REPO_ROOT, 'code', 'proof', 'assumption-dag.json')
export const COMPARATOR_JSON_PATH = join(REPO_ROOT, 'code', 'proof', 'comparator.json')
export const MASTER_LEDGER_PATH = join(REPO_ROOT, 'note', 'master-closure-ledger.md')
export const QFT_INVENTORY_PATH = join(
  REPO_ROOT,
  'note',
  'open',
  'qft-sm-master-coverage-inventory.md',
)
export const PROOF_DIR_PATH = join(REPO_ROOT, 'code', 'proof')
export const OUTPUT_HTML_PATH = join(REPO_ROOT, 'view', 'epistemic-map.html')

export type EpistemicLayer =
  | 'base'
  | 'generated'
  | 'core_substrate'
  | 'compute_lab'
  | 'effective_bridge'
  | 'frontier_boundary'
  | 'quarantined_legacy'

export type EpistemicTier = 'tier_a' | 'tier_b' | 'tier_c' | 'axioms'

export type QftState =
  | 'Derived'
  | 'Constructed'
  | 'Emergent'
  | 'Compatible'
  | 'Unresolved'
  | 'Incompatible'

export type LedgerClosureClass =
  | 'bare_rule'
  | 'minimal_extensions'
  | 'physics_frontiers'
  | 'postulates_lab'
  | 'companion_frontiers'

interface RawDagModule {
  readonly module: string
  readonly file: string
  readonly isLeanModule: boolean
  readonly layer: EpistemicLayer
  readonly epistemicScope: string
  readonly headlineTheoremCount: number
  readonly axiomUnion: readonly string[]
  readonly depth: number
  readonly directVibeImports: readonly string[]
  readonly transitiveVibeImports: readonly string[]
}

interface RawDagFile {
  readonly schemaVersion: number
  readonly toolchain: string
  readonly moduleCount: number
  readonly leanModuleCount: number
  readonly theoremCount: number
  readonly maxDepth: number
  readonly allowedAxioms: readonly string[]
  readonly layerOrder: readonly EpistemicLayer[]
  readonly layerCounts: Readonly<Record<EpistemicLayer, number>>
  readonly layerTheoremCounts: Readonly<Record<EpistemicLayer, number>>
  readonly rootModule: string
  readonly rootDirectImports: readonly string[]
  readonly modules: readonly RawDagModule[]
}

interface RawComparatorTheorem {
  readonly name: string
  readonly module: string
  readonly signature: string
  readonly axioms: readonly string[]
  readonly defBodyHash?: string
}

interface RawComparatorFile {
  readonly toolchain: string
  readonly theoremCount: number
  readonly allowedAxioms: readonly string[]
  readonly definitionCount: number
  readonly theorems: readonly RawComparatorTheorem[]
}

export interface CompactTheoremRecord {
  readonly shortName: string
  readonly signature: string
  readonly axioms: readonly string[]
}

export interface EpistemicModuleRecord {
  readonly module: string
  readonly file: string
  readonly isLeanModule: boolean
  readonly layer: EpistemicLayer
  readonly tier: EpistemicTier
  readonly epistemicScope: string
  readonly depth: number
  readonly headlineTheoremCount: number
  readonly axiomUnion: readonly string[]
  readonly directImports: readonly string[]
  readonly directDependents: readonly string[]
  readonly transitiveImportCount: number
  readonly title: string
  readonly scopeSummary: string
  readonly doesNotProve: string
  readonly theorems: readonly CompactTheoremRecord[]
}

export interface MasterLedgerItem {
  readonly id: string
  readonly slug: string
  readonly domain: string
  readonly title: string
  readonly closureClass: LedgerClosureClass
  readonly tier: EpistemicTier
  readonly linkedModules: readonly string[]
  readonly anchorsSummary: string
  readonly scopeAndBoundary: string
}

export interface QftCoverageItem {
  readonly id: string
  readonly sectionNumber: number
  readonly item: string
  readonly state: QftState
  readonly tier: EpistemicTier
  readonly evidenceText: string
  readonly linkedModules: readonly string[]
  readonly scopeBoundary: string
}

export interface QftSectionSummary {
  readonly sectionNumber: number
  readonly title: string
  readonly total: number
  readonly counts: Readonly<Record<QftState, number>>
}

export interface EpistemicMapTelemetry {
  readonly toolchain: string
  readonly moduleCount: number
  readonly leanModuleCount: number
  readonly theoremCount: number
  readonly definitionCount: number
  readonly maxDepth: number
  readonly cycleCount: number
  readonly sorryCount: number
  readonly customAxiomCount: number
  readonly allowedAxioms: readonly string[]
  readonly comparatorSha256: string
  readonly comparatorSha256Prefix: string
  readonly dagSha256Prefix: string
  readonly modulesWithExplicitBoundary: number
  readonly tierModuleCounts: Readonly<Record<EpistemicTier, number>>
  readonly tierTheoremCounts: Readonly<Record<EpistemicTier, number>>
  readonly layerOrder: readonly EpistemicLayer[]
  readonly layerCounts: Readonly<Record<EpistemicLayer, number>>
  readonly layerTheoremCounts: Readonly<Record<EpistemicLayer, number>>
  readonly ledgerCounts: Readonly<Record<LedgerClosureClass, number>>
  readonly ledgerTotal: number
  readonly qftStateCounts: Readonly<Record<QftState, number>>
  readonly qftTotal: number
}

export interface EpistemicMapPayload {
  readonly telemetry: EpistemicMapTelemetry
  readonly modules: readonly EpistemicModuleRecord[]
  readonly ledgerItems: readonly MasterLedgerItem[]
  readonly qftSections: readonly QftSectionSummary[]
  readonly qftItems: readonly QftCoverageItem[]
}

function cmpAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}

function sha256Hex(buf: Buffer | string): string {
  return createHash('sha256').update(buf).digest('hex')
}

export function layerToTier(layer: EpistemicLayer): EpistemicTier {
  switch (layer) {
    case 'core_substrate':
    case 'compute_lab':
      return 'tier_a'
    case 'effective_bridge':
      return 'tier_b'
    case 'frontier_boundary':
    case 'quarantined_legacy':
      return 'tier_c'
    case 'base':
    case 'generated':
      return 'axioms'
  }
}

export function qftStateToTier(state: QftState): EpistemicTier {
  switch (state) {
    case 'Derived':
      return 'tier_a'
    case 'Constructed':
    case 'Emergent':
      return 'tier_b'
    case 'Compatible':
    case 'Unresolved':
    case 'Incompatible':
      return 'tier_c'
  }
}

function normalizeSpace(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function truncateText(text: string, maxLen: number): string {
  const clean = normalizeSpace(text)
  if (clean.length <= maxLen) return clean
  return `${clean.slice(0, maxLen - 3).trimEnd()}...`
}

function stripLeanComments(source: string): string {
  // Strip nested /- ... -/ block comments and -- line comments deterministically.
  let out = ''
  let i = 0
  let depth = 0
  let inString = false
  while (i < source.length) {
    const ch = source[i] ?? ''
    const next = source[i + 1] ?? ''
    if (depth === 0) {
      if (inString) {
        out += ch
        if (ch === '\\' && i + 1 < source.length) {
          out += next
          i += 2
          continue
        }
        if (ch === '"') inString = false
        i++
        continue
      }
      if (ch === '"') {
        inString = true
        out += ch
        i++
        continue
      }
      if (ch === '/' && next === '-') {
        depth = 1
        i += 2
        continue
      }
      if (ch === '-' && next === '-') {
        while (i < source.length && source[i] !== '\n') i++
        continue
      }
      out += ch
      i++
    } else {
      if (ch === '/' && next === '-') {
        depth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        depth--
        i += 2
        continue
      }
      i++
    }
  }
  return out
}

function extractLeanDocMetadata(source: string, moduleName: string): {
  title: string
  scopeSummary: string
  doesNotProve: string
  sorryHits: number
} {
  const stripped = stripLeanComments(source)
  const sorryMatches = stripped.match(/\bsorry\b/g)
  const sorryHits = sorryMatches ? sorryMatches.length : 0

  const docMatch = source.match(/\/-!([\s\S]*?)-\//)
  if (!docMatch) {
    return {
      title: moduleName.replace(/^Vibe\./, ''),
      scopeSummary: '',
      doesNotProve: '',
      sorryHits,
    }
  }

  const rawDoc = docMatch[1] ?? ''
  const lines = rawDoc.split('\n').map(l => l.trim())

  let title = moduleName.replace(/^Vibe\./, '')
  for (const line of lines) {
    if (line.startsWith('# ')) {
      title = normalizeSpace(line.slice(2).replace(/^Vibe Theory:\s*/i, ''))
      break
    }
  }

  // Extract explicit `Does not prove:` block (may wrap across multiple lines until blank line or next section).
  let doesNotProve = ''
  const dnpIdx = lines.findIndex(l => /^Does not prove:/i.test(l))
  if (dnpIdx !== -1) {
    const collected: string[] = []
    const first = (lines[dnpIdx] ?? '').replace(/^Does not prove:\s*/i, '')
    if (first) collected.push(first)
    for (let i = dnpIdx + 1; i < lines.length; i++) {
      const l = lines[i] ?? ''
      if (
        l === '' ||
        /^#/.test(l) ||
        /^Lean\s+`?4\./i.test(l) ||
        /^Headline\b/i.test(l) ||
        /^\d+\.\s+`/.test(l) ||
        /^Scope:/i.test(l)
      ) {
        break
      }
      collected.push(l)
    }
    doesNotProve = truncateText(collected.join(' '), 540)
  }

  // Extract explicit `Scope:` block, or fall back to first descriptive paragraph.
  let scopeSummary = ''
  const scopeIdx = lines.findIndex(l => /^Scope:/i.test(l))
  if (scopeIdx !== -1) {
    const collected: string[] = []
    const first = (lines[scopeIdx] ?? '').replace(/^Scope:\s*/i, '')
    if (first) collected.push(first)
    for (let i = scopeIdx + 1; i < lines.length; i++) {
      const l = lines[i] ?? ''
      if (
        l === '' ||
        /^Does not prove:/i.test(l) ||
        /^#/.test(l) ||
        /^Lean\s+`?4\./i.test(l) ||
        /^Headline\b/i.test(l)
      ) {
        break
      }
      collected.push(l)
    }
    scopeSummary = truncateText(collected.join(' '), 460)
  } else {
    const collected: string[] = []
    let started = false
    for (const l of lines) {
      if (l.startsWith('#')) continue
      if (/^Does not prove:/i.test(l)) break
      if (l === '') {
        if (started) break
        continue
      }
      if (/^Lean\s+`?4\./i.test(l) || /^Headline\b/i.test(l)) {
        if (started) break
        continue
      }
      started = true
      collected.push(l)
    }
    scopeSummary = truncateText(collected.join(' '), 460)
  }

  return { title, scopeSummary, doesNotProve, sorryHits }
}

function countDagCycles(modules: readonly RawDagModule[]): number {
  const inDegree = new Map<string, number>()
  const dependents = new Map<string, string[]>()
  const moduleSet = new Set(modules.map(m => m.module))

  for (const m of modules) {
    inDegree.set(m.module, 0)
    dependents.set(m.module, [])
  }

  for (const m of modules) {
    let deg = 0
    for (const dep of m.directVibeImports) {
      if (!moduleSet.has(dep)) continue
      deg++
      dependents.get(dep)?.push(m.module)
    }
    inDegree.set(m.module, deg)
  }

  const queue: string[] = []
  for (const [mod, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(mod)
  }
  queue.sort(cmpAscii)

  let visited = 0
  let head = 0
  while (head < queue.length) {
    const cur = queue[head++]
    if (cur === undefined) break
    visited++
    const nexts = dependents.get(cur) ?? []
    for (const nxt of nexts) {
      const rem = (inDegree.get(nxt) ?? 0) - 1
      inDegree.set(nxt, rem)
      if (rem === 0) queue.push(nxt)
    }
  }

  return modules.length - visited
}

function splitMarkdownRow(line: string): string[] {
  const trimmed = line.trim()
  if (!trimmed.startsWith('|') || !trimmed.endsWith('|')) return []
  const inner = trimmed.slice(1, -1)
  const cells: string[] = []
  let cur = ''
  let inCode = false
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i] ?? ''
    if (ch === '`') {
      inCode = !inCode
      cur += ch
    } else if (ch === '|' && !inCode) {
      cells.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  cells.push(cur.trim())
  return cells
}

function stripMarkdownLinks(text: string): string {
  return normalizeSpace(text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))
}

function extractModulesFromLedgerAnchors(
  cell: string,
  validModules: ReadonlySet<string>,
): string[] {
  const found = new Set<string>()
  const linkRe = /\.\.\/code\/proof\/(Vibe\/[A-Za-z0-9_/]+)\.lean/g
  let m: RegExpExecArray | null
  while ((m = linkRe.exec(cell)) !== null) {
    const modName = (m[1] ?? '').replace(/\//g, '.')
    if (validModules.has(modName)) found.add(modName)
  }
  const directRe = /\bVibe(?:\.[A-Za-z0-9_]+)+\b/g
  while ((m = directRe.exec(cell)) !== null) {
    const modName = m[0]
    if (validModules.has(modName)) found.add(modName)
  }
  return [...found].sort(cmpAscii)
}

function parseMasterClosureLedger(
  markdown: string,
  validModules: ReadonlySet<string>,
): MasterLedgerItem[] {
  const items: MasterLedgerItem[] = []
  let currentClass: LedgerClosureClass | null = null

  const classToTier: Readonly<Record<LedgerClosureClass, EpistemicTier>> = {
    bare_rule: 'tier_a',
    minimal_extensions: 'tier_b',
    physics_frontiers: 'tier_c',
    postulates_lab: 'axioms',
    companion_frontiers: 'tier_c',
  }

  for (const rawLine of markdown.split('\n')) {
    const line = rawLine.trim()
    if (line.startsWith('## ')) {
      const heading = line.slice(3).trim()
      if (/^Closed on the Bare Rule$/i.test(heading)) currentClass = 'bare_rule'
      else if (/^Closed with Minimal Extensions$/i.test(heading)) currentClass = 'minimal_extensions'
      else if (/^Irreducible Physics Frontiers$/i.test(heading)) currentClass = 'physics_frontiers'
      else if (/^Postulates and Lab Boundaries$/i.test(heading)) currentClass = 'postulates_lab'
      else if (/^Companion Open Frontiers/i.test(heading)) currentClass = 'companion_frontiers'
      else currentClass = null
      continue
    }

    if (!currentClass || !line.startsWith('|')) continue
    const cells = splitMarkdownRow(line)
    if (cells.length < 6) continue

    const rawId = (cells[0] ?? '').replace(/`/g, '').trim()
    if (!/^(?:\d+|FP-\d+)$/.test(rawId)) continue

    const slug = (cells[1] ?? '').replace(/`/g, '').trim()
    const domain = (cells[2] ?? '').replace(/`/g, '').trim()
    const title = stripMarkdownLinks(cells[3] ?? '')
    const anchorsCell = cells[4] ?? ''
    const scopeCell = cells[5] ?? ''
    const linkedModules = extractModulesFromLedgerAnchors(
      `${anchorsCell} ${scopeCell}`,
      validModules,
    )

    items.push({
      id: rawId,
      slug,
      domain,
      title,
      closureClass: currentClass,
      tier: classToTier[currentClass],
      linkedModules,
      anchorsSummary: truncateText(stripMarkdownLinks(anchorsCell), 340),
      scopeAndBoundary: truncateText(stripMarkdownLinks(scopeCell), 640),
    })
  }

  return items
}

function isQftState(s: string): s is QftState {
  return (
    s === 'Derived' ||
    s === 'Constructed' ||
    s === 'Emergent' ||
    s === 'Compatible' ||
    s === 'Unresolved' ||
    s === 'Incompatible'
  )
}

function parseQftCoverageInventory(
  markdown: string,
  validModules: ReadonlySet<string>,
): { sections: QftSectionSummary[]; items: QftCoverageItem[] } {
  const items: QftCoverageItem[] = []
  const sectionTitles = new Map<number, string>()
  let currentSectionNum: number | null = null
  let currentSectionTitle = ''

  for (const rawLine of markdown.split('\n')) {
    const line = rawLine.trim()
    const secMatch = line.match(/^## Section (\d+):\s*(.+)$/)
    if (secMatch) {
      const secNum = Number(secMatch[1])
      if (secNum >= 1) {
        currentSectionNum = secNum
        currentSectionTitle = normalizeSpace(secMatch[2] ?? '')
        sectionTitles.set(secNum, currentSectionTitle)
      } else {
        currentSectionNum = null
      }
      continue
    }

    if (currentSectionNum === null || !line.startsWith('|')) continue
    const cells = splitMarkdownRow(line)
    if (cells.length < 5) continue

    const rawId = (cells[0] ?? '').replace(/`/g, '').trim()
    if (!/^\d+\.\d+$/.test(rawId)) continue

    let itemName = ''
    let rawState = ''
    let evidenceCell = ''
    let scopeCell = ''

    const col2State = (cells[2] ?? '').replace(/\*/g, '').trim()
    const col3State = (cells[3] ?? '').replace(/\*/g, '').trim()
    if (isQftState(col2State)) {
      itemName = stripMarkdownLinks(cells[1] ?? '')
      rawState = col2State
      evidenceCell = cells[3] ?? ''
      scopeCell = cells[4] ?? ''
    } else if (cells.length >= 6 && isQftState(col3State)) {
      const sym = stripMarkdownLinks(cells[1] ?? '')
      const qty = stripMarkdownLinks(cells[2] ?? '')
      itemName = qty ? `${sym} (${qty})` : sym
      rawState = col3State
      evidenceCell = cells[4] ?? ''
      scopeCell = cells[5] ?? ''
    } else {
      continue
    }

    if (!isQftState(rawState)) continue
    const linkedModules = extractModulesFromLedgerAnchors(
      `${evidenceCell} ${scopeCell}`,
      validModules,
    )

    items.push({
      id: rawId,
      sectionNumber: currentSectionNum,
      item: itemName,
      state: rawState,
      tier: qftStateToTier(rawState),
      evidenceText: truncateText(stripMarkdownLinks(evidenceCell), 200),
      linkedModules,
      scopeBoundary: truncateText(stripMarkdownLinks(scopeCell), 340),
    })
  }

  const sections: QftSectionSummary[] = []
  const sectionNums = [...sectionTitles.keys()].sort((a, b) => a - b)
  for (const num of sectionNums) {
    const counts: Record<QftState, number> = {
      Derived: 0,
      Constructed: 0,
      Emergent: 0,
      Compatible: 0,
      Unresolved: 0,
      Incompatible: 0,
    }
    let total = 0
    for (const it of items) {
      if (it.sectionNumber === num) {
        counts[it.state]++
        total++
      }
    }
    if (total > 0) {
      sections.push({
        sectionNumber: num,
        title: sectionTitles.get(num) ?? `Section ${num}`,
        total,
        counts,
      })
    }
  }

  return { sections, items }
}

export function collectEpistemicMapData(repoRoot = REPO_ROOT): EpistemicMapPayload {
  const dagPath = join(repoRoot, 'code', 'proof', 'assumption-dag.json')
  const compPath = join(repoRoot, 'code', 'proof', 'comparator.json')
  const ledgerPath = join(repoRoot, 'note', 'master-closure-ledger.md')
  const qftPath = join(repoRoot, 'note', 'open', 'qft-sm-master-coverage-inventory.md')
  const proofDir = join(repoRoot, 'code', 'proof')

  const dagBuf = readFileSync(dagPath)
  const compBuf = readFileSync(compPath)
  const dag = JSON.parse(dagBuf.toString('utf8')) as RawDagFile
  const comp = JSON.parse(compBuf.toString('utf8')) as RawComparatorFile
  const ledgerMd = readFileSync(ledgerPath, 'utf8')
  const qftMd = readFileSync(qftPath, 'utf8')

  const comparatorSha256 = sha256Hex(compBuf)
  const dagSha256 = sha256Hex(dagBuf)
  const allowedAxiomSet = new Set(comp.allowedAxioms)

  // Group comparator theorems by module deterministically
  const theoremsByModule = new Map<string, CompactTheoremRecord[]>()
  let customAxiomCount = 0
  const sortedCompTheorems = [...comp.theorems].sort((a, b) => cmpAscii(a.name, b.name))
  for (const thm of sortedCompTheorems) {
    for (const ax of thm.axioms) {
      if (!allowedAxiomSet.has(ax)) customAxiomCount++
    }
    const prefix = `${thm.module}.`
    const shortName = thm.name.startsWith(prefix) ? thm.name.slice(prefix.length) : thm.name
    const list = theoremsByModule.get(thm.module) ?? []
    list.push({
      shortName,
      signature: truncateText(thm.signature, 160),
      axioms: [...thm.axioms].sort(cmpAscii),
    })
    theoremsByModule.set(thm.module, list)
  }

  // Build reverse dependency map
  const validModules = new Set(dag.modules.map(m => m.module))
  const dependentsMap = new Map<string, string[]>()
  for (const m of dag.modules) dependentsMap.set(m.module, [])
  for (const m of dag.modules) {
    for (const dep of m.directVibeImports) {
      if (validModules.has(dep)) {
        dependentsMap.get(dep)?.push(m.module)
      }
    }
  }
  for (const [, list] of dependentsMap) list.sort(cmpAscii)

  const sortedDagModules = [...dag.modules].sort((a, b) => cmpAscii(a.module, b.module))
  let sorryCount = 0
  let modulesWithExplicitBoundary = 0

  const tierModuleCounts: Record<EpistemicTier, number> = {
    tier_a: 0,
    tier_b: 0,
    tier_c: 0,
    axioms: 0,
  }
  const tierTheoremCounts: Record<EpistemicTier, number> = {
    tier_a: 0,
    tier_b: 0,
    tier_c: 0,
    axioms: 0,
  }

  const modules: EpistemicModuleRecord[] = []
  for (const m of sortedDagModules) {
    const tier = layerToTier(m.layer)
    tierModuleCounts[tier]++
    tierTheoremCounts[tier] += m.headlineTheoremCount

    const leanPath = join(proofDir, m.file)
    let title = m.module.replace(/^Vibe\./, '')
    let scopeSummary = ''
    let doesNotProve = ''
    if (existsSync(leanPath)) {
      const leanSrc = readFileSync(leanPath, 'utf8')
      const meta = extractLeanDocMetadata(leanSrc, m.module)
      title = meta.title
      scopeSummary = meta.scopeSummary
      doesNotProve = meta.doesNotProve
      sorryCount += meta.sorryHits
    }
    if (doesNotProve.length > 0) modulesWithExplicitBoundary++

    const modTheorems = theoremsByModule.get(m.module) ?? []

    modules.push({
      module: m.module,
      file: m.file,
      isLeanModule: m.isLeanModule,
      layer: m.layer,
      tier,
      epistemicScope: m.epistemicScope,
      depth: m.depth,
      headlineTheoremCount: m.headlineTheoremCount,
      axiomUnion: [...m.axiomUnion].sort(cmpAscii),
      directImports: [...m.directVibeImports].sort(cmpAscii),
      directDependents: dependentsMap.get(m.module) ?? [],
      transitiveImportCount: m.transitiveVibeImports.length,
      title,
      scopeSummary,
      doesNotProve,
      theorems: modTheorems,
    })
  }

  const cycleCount = countDagCycles(sortedDagModules)
  const ledgerItems = parseMasterClosureLedger(ledgerMd, validModules)
  const ledgerCounts: Record<LedgerClosureClass, number> = {
    bare_rule: 0,
    minimal_extensions: 0,
    physics_frontiers: 0,
    postulates_lab: 0,
    companion_frontiers: 0,
  }
  for (const item of ledgerItems) ledgerCounts[item.closureClass]++

  const { sections: qftSections, items: qftItems } = parseQftCoverageInventory(qftMd, validModules)
  const qftStateCounts: Record<QftState, number> = {
    Derived: 0,
    Constructed: 0,
    Emergent: 0,
    Compatible: 0,
    Unresolved: 0,
    Incompatible: 0,
  }
  for (const item of qftItems) qftStateCounts[item.state]++

  const telemetry: EpistemicMapTelemetry = {
    toolchain: dag.toolchain,
    moduleCount: dag.moduleCount,
    leanModuleCount: dag.leanModuleCount,
    theoremCount: comp.theoremCount,
    definitionCount: comp.definitionCount,
    maxDepth: dag.maxDepth,
    cycleCount,
    sorryCount,
    customAxiomCount,
    allowedAxioms: [...comp.allowedAxioms].sort(cmpAscii),
    comparatorSha256,
    comparatorSha256Prefix: comparatorSha256.slice(0, 12),
    dagSha256Prefix: dagSha256.slice(0, 12),
    modulesWithExplicitBoundary,
    tierModuleCounts,
    tierTheoremCounts,
    layerOrder: dag.layerOrder,
    layerCounts: dag.layerCounts,
    layerTheoremCounts: dag.layerTheoremCounts,
    ledgerCounts,
    ledgerTotal: ledgerItems.length,
    qftStateCounts,
    qftTotal: qftItems.length,
  }

  return {
    telemetry,
    modules,
    ledgerItems,
    qftSections,
    qftItems,
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function serializeSafeInlineJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

export function renderEpistemicMapHtml(payload: EpistemicMapPayload): string {
  const t = payload.telemetry
  const jsonLiteral = serializeSafeInlineJson(payload)
  const fmtInt = (n: number): string => n.toLocaleString('en-US')

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Vibe Live Epistemic Dependency Explorer</title>
  <style>
    :root {
      --bg: #18181b;
      --panel: #27272a;
      --panel-alt: #1f1f23;
      --panel-hover: #2e2e34;
      --border: #3f3f46;
      --border-soft: #323238;
      --text: #d4d4d8;
      --heading: #f4f4f5;
      --muted: #a1a1aa;
      --violet: #8b5cf6;
      --blue: #3b82f6;
      --emerald: #10b981;
      --rose: #f43f5e;
      --zinc-badge: #52525b;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100vh;
      background: var(--bg);
      color: var(--text);
      font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .shell {
      max-width: 1380px;
      margin: 0 auto;
      padding: 20px 16px 40px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 14px;
      padding: 16px 20px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 4px;
    }
    h1 {
      margin: 0;
      font-size: 20px;
      font-weight: 650;
      color: var(--heading);
      letter-spacing: -0.015em;
    }
    .sub {
      margin: 6px 0 0;
      max-width: 760px;
      font-size: 13px;
      line-height: 1.5;
      color: var(--muted);
    }
    .header-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }
    .badges {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: flex-end;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 4px;
      font-size: 11.5px;
      font-weight: 600;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      border: 1px solid var(--border);
      background: var(--panel-alt);
      color: var(--text);
      white-space: nowrap;
    }
    .badge-emerald { border-color: rgba(16, 185, 129, 0.5); color: #34d399; background: rgba(16, 185, 129, 0.12); }
    .badge-blue { border-color: rgba(59, 130, 246, 0.5); color: #93c5fd; background: rgba(59, 130, 246, 0.14); }
    .badge-violet { border-color: rgba(139, 92, 246, 0.5); color: #c4b5fd; background: rgba(139, 92, 246, 0.14); }
    .badge-rose { border-color: rgba(244, 63, 94, 0.5); color: #fda4af; background: rgba(244, 63, 94, 0.14); }
    .badge-zinc { border-color: #52525b; color: #e4e4e7; background: #27272a; }
    .nav-back {
      color: #93c5fd;
      text-decoration: none;
      font-size: 12px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .nav-back:hover { text-decoration: underline; }

    .telemetry-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(156px, 1fr));
      gap: 10px;
    }
    .stat-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 10px 12px;
    }
    .stat-label {
      font-size: 10.5px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
    }
    .stat-value {
      margin-top: 4px;
      font-size: 17px;
      font-weight: 650;
      color: var(--heading);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .stat-sub {
      margin-top: 3px;
      font-size: 11px;
      color: var(--muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .val-emerald { color: #34d399; }
    .val-blue { color: #93c5fd; }
    .val-violet { color: #c4b5fd; }

    .toolbar {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 12px 14px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 4px;
    }
    .toolbar-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .filter-group {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }
    button {
      background: var(--panel-alt);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 6px 11px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
      transition: border-color 0.12s, background 0.12s, color 0.12s;
    }
    button:hover { border-color: var(--violet); background: var(--panel-hover); color: var(--heading); }
    button.active { background: rgba(139, 92, 246, 0.22); border-color: var(--violet); color: #ede9fe; }
    button.active-emerald { background: rgba(16, 185, 129, 0.20); border-color: var(--emerald); color: #d1fae5; }
    button.active-blue { background: rgba(59, 130, 246, 0.22); border-color: var(--blue); color: #dbeafe; }
    button.active-zinc { background: #3f3f46; border-color: #71717a; color: #f4f4f5; }
    button.tab-btn {
      padding: 7px 13px;
      font-size: 12.5px;
    }

    .search-wrap {
      display: flex;
      flex: 1 1 320px;
      gap: 6px;
      align-items: center;
      max-width: 540px;
    }
    input[type="search"], select {
      background: var(--panel-alt);
      color: var(--heading);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 7px 10px;
      font-size: 12.5px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      outline: none;
    }
    input[type="search"] { width: 100%; }
    input[type="search"]:focus, select:focus { border-color: var(--blue); }
    .match-meta {
      font-size: 11.5px;
      color: var(--muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      white-space: nowrap;
    }

    .panel-section { display: none; flex-direction: column; gap: 14px; }
    .panel-section.visible { display: flex; }

    .dag-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .dag-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .section-title {
      margin: 0;
      font-size: 14px;
      font-weight: 650;
      color: var(--heading);
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      font-size: 11px;
      color: var(--muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .legend-dot {
      display: inline-block;
      width: 9px;
      height: 9px;
      border-radius: 2px;
      margin-right: 4px;
      vertical-align: middle;
    }
    .svg-wrap {
      width: 100%;
      overflow-x: auto;
      background: var(--panel-alt);
      border: 1px solid var(--border-soft);
      border-radius: 4px;
    }
    svg#dagSvg {
      display: block;
      width: 100%;
      min-width: 920px;
      height: 310px;
    }

    .split-grid {
      display: grid;
      grid-template-columns: minmax(320px, 430px) minmax(0, 1fr);
      gap: 14px;
      align-items: start;
    }
    @media (max-width: 940px) {
      .split-grid { grid-template-columns: 1fr; }
    }

    .list-panel, .inspector-panel {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 4px;
      display: flex;
      flex-direction: column;
    }
    .panel-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 11px 14px;
      border-bottom: 1px solid var(--border-soft);
    }
    .module-list {
      max-height: 680px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
    }
    .mod-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 9px 14px;
      border: none;
      border-bottom: 1px solid var(--border-soft);
      border-radius: 0;
      background: transparent;
      text-align: left;
      cursor: pointer;
    }
    .mod-row:hover { background: var(--panel-hover); }
    .mod-row.selected {
      background: rgba(139, 92, 246, 0.16);
      box-shadow: inset 3px 0 0 var(--violet);
    }
    .mod-row-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .mod-name {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--heading);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      word-break: break-word;
    }
    .mod-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      font-size: 11px;
      color: var(--muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }

    .inspector-body {
      padding: 14px 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .insp-title {
      margin: 0;
      font-size: 17px;
      font-weight: 650;
      color: var(--heading);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      word-break: break-word;
    }
    .insp-subtitle {
      margin: 4px 0 0;
      font-size: 13px;
      color: var(--muted);
    }
    .insp-metrics {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .box-card {
      background: var(--panel-alt);
      border: 1px solid var(--border-soft);
      border-radius: 4px;
      padding: 11px 13px;
    }
    .box-card-boundary {
      background: #202026;
      border-color: #52525b;
    }
    .box-label {
      font-size: 11px;
      font-weight: 650;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .box-text {
      margin: 0;
      font-size: 13px;
      line-height: 1.55;
      color: var(--text);
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .chip-btn {
      padding: 3px 8px;
      font-size: 11.5px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      background: var(--panel);
      border: 1px solid var(--border);
      color: #93c5fd;
    }
    .chip-btn:hover { border-color: var(--blue); color: #dbeafe; }
    .chip-btn-dep { color: #c4b5fd; }
    .chip-btn-dep:hover { border-color: var(--violet); color: #ede9fe; }
    .empty-note {
      font-size: 12px;
      color: var(--muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }

    .thm-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .thm-card {
      background: var(--panel-alt);
      border: 1px solid var(--border-soft);
      border-radius: 4px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .thm-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .thm-name {
      font-size: 12.5px;
      font-weight: 600;
      color: #6ee7b7;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      word-break: break-word;
    }
    .thm-sig {
      font-size: 11.5px;
      line-height: 1.45;
      color: var(--muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      word-break: break-word;
    }

    .table-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 4px;
      overflow: hidden;
    }
    .table-scroll {
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12.5px;
    }
    th {
      text-align: left;
      padding: 10px 12px;
      background: var(--panel-alt);
      color: var(--muted);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid var(--border);
    }
    td {
      padding: 9px 12px;
      border-bottom: 1px solid var(--border-soft);
      vertical-align: top;
      line-height: 1.45;
    }
    tr:nth-child(even) td { background: rgba(31, 31, 35, 0.55); }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }

    .ledger-cards {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ledger-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 13px 15px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .ledger-card-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ledger-card-title {
      font-size: 14.5px;
      font-weight: 650;
      color: var(--heading);
    }

    .hygiene-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 14px;
    }

    footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 16px;
      background: var(--panel-alt);
      border: 1px solid var(--border);
      border-radius: 4px;
      font-size: 12px;
      color: var(--muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
  </style>
</head>
<body>
  <div class="shell">
    <header>
      <div>
        <h1>Vibe Live Epistemic Dependency Explorer</h1>
        <p class="sub">Interactive Lean 4 assumption DAG, theorem certificate inspector, master closure partition, and QFT and Standard Model coverage ledger compiled directly from repository proof manifests.</p>
      </div>
      <div class="header-right">
        <div class="badges">
          <span class="badge badge-violet" id="badgeToolchain">${escapeHtml(t.toolchain)}</span>
          <span class="badge badge-emerald" id="badgeHygiene">${t.cycleCount} Cycles · ${t.sorryCount} Sorry · ${t.customAxiomCount} Custom Axioms</span>
          <span class="badge badge-blue" id="badgeComparatorHash">Comparator SHA-256 ${escapeHtml(t.comparatorSha256Prefix)}</span>
        </div>
        <a class="nav-back" href="index.html">&larr; Back to Playgrounds Index</a>
      </div>
    </header>

    <section class="telemetry-grid" id="telemetryStrip">
      <div class="stat-card">
        <div class="stat-label">Lean Modules</div>
        <div class="stat-value" id="statModules">${fmtInt(t.moduleCount)}</div>
        <div class="stat-sub">${fmtInt(t.leanModuleCount)} module-system · ${fmtInt(t.modulesWithExplicitBoundary)} explicit boundaries</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Headline Theorems</div>
        <div class="stat-value val-emerald" id="statTheorems">${fmtInt(t.theoremCount)}</div>
        <div class="stat-sub">${fmtInt(t.definitionCount)} transitive hashed defs</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">DAG Max Depth</div>
        <div class="stat-value val-blue" id="statDepth">${fmtInt(t.maxDepth)}</div>
        <div class="stat-sub">${t.cycleCount} cycles · DAG ${escapeHtml(t.dagSha256Prefix)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Tier A · Bare Proven</div>
        <div class="stat-value val-emerald" id="statTierA">${fmtInt(t.tierModuleCounts.tier_a)} mods</div>
        <div class="stat-sub">${fmtInt(t.tierTheoremCounts.tier_a)} thms · ${t.ledgerCounts.bare_rule} bare · ${t.qftStateCounts.Derived} QFT derived</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Tier B · EFT / Numerical</div>
        <div class="stat-value val-blue" id="statTierB">${fmtInt(t.tierModuleCounts.tier_b)} mods</div>
        <div class="stat-sub">${fmtInt(t.tierTheoremCounts.tier_b)} thms · ${t.ledgerCounts.minimal_extensions} ext · ${t.qftStateCounts.Constructed + t.qftStateCounts.Emergent} QFT C+E</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Tier C · Open Boundary</div>
        <div class="stat-value val-violet" id="statTierC">${fmtInt(t.tierModuleCounts.tier_c)} mods</div>
        <div class="stat-sub">${fmtInt(t.tierTheoremCounts.tier_c)} thms · ${t.ledgerCounts.physics_frontiers + t.ledgerCounts.companion_frontiers} walls · ${t.qftStateCounts.Unresolved} QFT open</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Axioms / Premises</div>
        <div class="stat-value" id="statAxioms">${fmtInt(t.tierModuleCounts.axioms)} mods</div>
        <div class="stat-sub">${t.allowedAxioms.length} Lean axioms · ${t.ledgerCounts.postulates_lab} lab postulates</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">QFT + SM Coverage</div>
        <div class="stat-value" id="statQftTotal">${fmtInt(t.qftTotal)}</div>
        <div class="stat-sub">${t.qftStateCounts.Incompatible} incompatible · ${t.ledgerTotal} ledger items</div>
      </div>
    </section>

    <section class="toolbar">
      <div class="toolbar-row">
        <div class="filter-group" role="group" aria-label="Epistemic Status Filter">
          <button id="btnTierAll" class="active" type="button">All (${fmtInt(t.moduleCount)})</button>
          <button id="btnTierA" type="button">Tier A · Bare Proven (${fmtInt(t.tierModuleCounts.tier_a)})</button>
          <button id="btnTierB" type="button">Tier B · Controlled EFT / Numerical (${fmtInt(t.tierModuleCounts.tier_b)})</button>
          <button id="btnTierC" type="button">Tier C · Open Boundary / Conjecture (${fmtInt(t.tierModuleCounts.tier_c)})</button>
          <button id="btnTierAxioms" type="button">Axioms / Premises (${fmtInt(t.tierModuleCounts.axioms)})</button>
        </div>
        <div class="search-wrap">
          <input id="searchInput" type="search" placeholder="Search modules, thm_* theorems, Does not prove boundaries, QFT items..." aria-label="Search epistemic map" />
          <button id="btnClearSearch" type="button">Clear</button>
        </div>
      </div>
      <div class="toolbar-row">
        <div class="filter-group" role="tablist">
          <button id="tabDag" class="tab-btn active" type="button">DAG Explorer &amp; Inspector</button>
          <button id="tabQft" class="tab-btn" type="button">QFT &amp; Standard Model Ledger (${fmtInt(t.qftTotal)})</button>
          <button id="tabLedger" class="tab-btn" type="button">Master Closure Partition (${t.ledgerTotal})</button>
          <button id="tabAxioms" class="tab-btn" type="button">Axioms &amp; Kernel Hygiene</button>
        </div>
        <div class="match-meta" id="globalMatchSummary">Showing ${fmtInt(t.moduleCount)} / ${fmtInt(t.moduleCount)} modules</div>
      </div>
    </section>

    <section id="viewDag" class="panel-section visible">
      <div class="dag-card">
        <div class="dag-head">
          <h2 class="section-title">Epistemic Layer DAG (Depth 0 &rarr; ${t.maxDepth})</h2>
          <div class="legend">
            <span><i class="legend-dot" style="background:#71717a"></i>Axioms / Base</span>
            <span><i class="legend-dot" style="background:#10b981"></i>Tier A · Bare Proven</span>
            <span><i class="legend-dot" style="background:#3b82f6"></i>Tier B · EFT / Numerical</span>
            <span><i class="legend-dot" style="background:#8b5cf6"></i>Tier C · Open Boundary</span>
            <span><i class="legend-dot" style="background:#f4f4f5"></i>Selected Node</span>
          </div>
        </div>
        <div class="svg-wrap">
          <svg id="dagSvg" viewBox="0 0 1120 310" role="img" aria-label="Layered Lean 4 dependency graph"></svg>
        </div>
      </div>

      <div class="split-grid">
        <div class="list-panel">
          <div class="panel-header">
            <h2 class="section-title" id="moduleListTitle">Modules (${fmtInt(t.moduleCount)})</h2>
            <select id="layerSelect" aria-label="Filter by epistemic layer">
              <option value="all">All layers</option>
              <option value="base">base (${t.layerCounts.base})</option>
              <option value="generated">generated (${t.layerCounts.generated})</option>
              <option value="core_substrate">core_substrate (${t.layerCounts.core_substrate})</option>
              <option value="compute_lab">compute_lab (${t.layerCounts.compute_lab})</option>
              <option value="effective_bridge">effective_bridge (${t.layerCounts.effective_bridge})</option>
              <option value="frontier_boundary">frontier_boundary (${t.layerCounts.frontier_boundary})</option>
            </select>
          </div>
          <div class="module-list" id="moduleList"></div>
        </div>

        <div class="inspector-panel">
          <div class="panel-header">
            <h2 class="section-title">Module Dependency &amp; Boundary Inspector</h2>
            <span class="match-meta" id="inspectorFileMeta">Select any module</span>
          </div>
          <div class="inspector-body" id="inspectorBody"></div>
        </div>
      </div>
    </section>

    <section id="viewQft" class="panel-section">
      <div class="dag-card">
        <div class="toolbar-row">
          <div class="filter-group" id="qftStateButtons">
            <button id="btnQftAll" class="active" type="button">All (${fmtInt(t.qftTotal)})</button>
            <button id="btnQftDerived" type="button">Derived (${t.qftStateCounts.Derived})</button>
            <button id="btnQftConstructed" type="button">Constructed (${t.qftStateCounts.Constructed})</button>
            <button id="btnQftEmergent" type="button">Emergent (${t.qftStateCounts.Emergent})</button>
            <button id="btnQftCompatible" type="button">Compatible (${t.qftStateCounts.Compatible})</button>
            <button id="btnQftUnresolved" type="button">Unresolved (${t.qftStateCounts.Unresolved})</button>
            <button id="btnQftIncompatible" type="button">Incompatible (${t.qftStateCounts.Incompatible})</button>
          </div>
          <div class="filter-group">
            <select id="qftSectionSelect" aria-label="Filter QFT section"></select>
            <span class="match-meta" id="qftMatchMeta">${fmtInt(t.qftTotal)} items</span>
          </div>
        </div>
      </div>
      <div class="table-card">
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th style="width:68px">#</th>
                <th style="width:220px">Item</th>
                <th style="width:120px">State</th>
                <th style="width:260px">Verified Proof / Suite Evidence</th>
                <th>Scope Boundary</th>
              </tr>
            </thead>
            <tbody id="qftTableBody"></tbody>
          </table>
        </div>
      </div>
    </section>

    <section id="viewLedger" class="panel-section">
      <div class="dag-card">
        <div class="toolbar-row">
          <div class="filter-group">
            <button id="btnLedgerAll" class="active" type="button">All (${t.ledgerTotal})</button>
            <button id="btnLedgerBare" type="button">Bare Rule (${t.ledgerCounts.bare_rule})</button>
            <button id="btnLedgerExt" type="button">Minimal Extensions (${t.ledgerCounts.minimal_extensions})</button>
            <button id="btnLedgerFrontier" type="button">Physics Frontiers (${t.ledgerCounts.physics_frontiers + t.ledgerCounts.companion_frontiers})</button>
            <button id="btnLedgerPostulate" type="button">Postulates &amp; Lab (${t.ledgerCounts.postulates_lab})</button>
          </div>
          <div class="filter-group">
            <select id="ledgerDomainSelect" aria-label="Filter ledger domain">
              <option value="all">All domains</option>
              <option value="spacetime">spacetime</option>
              <option value="quantum-mechanics">quantum-mechanics</option>
              <option value="standard-model">standard-model</option>
              <option value="electromagnetism">electromagnetism</option>
              <option value="gravity-cosmology">gravity-cosmology</option>
              <option value="computation-mind">computation-mind</option>
              <option value="posited">posited</option>
              <option value="open-problems">open-problems</option>
            </select>
            <span class="match-meta" id="ledgerMatchMeta">${t.ledgerTotal} items</span>
          </div>
        </div>
      </div>
      <div class="ledger-cards" id="ledgerCards"></div>
    </section>

    <section id="viewAxioms" class="panel-section">
      <div class="hygiene-grid">
        <div class="dag-card">
          <h2 class="section-title">Kernel Axiom Whitelist &amp; Fingerprints</h2>
          <div class="box-card">
            <div class="box-label">Allowed Lean 4 Kernel Axioms</div>
            <div class="chips" id="axiomWhitelistChips"></div>
          </div>
          <div class="box-card">
            <div class="box-label">Artifact SHA-256 Fingerprints</div>
            <p class="box-text mono">comparator.json: ${escapeHtml(t.comparatorSha256)}</p>
            <p class="box-text mono">assumption-dag.json prefix: ${escapeHtml(t.dagSha256Prefix)}</p>
            <p class="box-text mono">Cycles: ${t.cycleCount} · Sorry: ${t.sorryCount} · Custom Axioms: ${t.customAxiomCount}</p>
          </div>
        </div>

        <div class="dag-card">
          <h2 class="section-title">Strict Upward Layer Monotonicity</h2>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Layer</th>
                  <th>Tier</th>
                  <th>Modules</th>
                  <th>Headlines</th>
                </tr>
              </thead>
              <tbody id="layerSummaryBody"></tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="dag-card">
        <h2 class="section-title">Explicit Postulates, Lab Boundaries &amp; Incompatible Exclusions</h2>
        <div class="ledger-cards" id="axiomsPostulateList"></div>
      </div>
    </section>

    <footer>
      <span>Generated deterministically by task/build-epistemic-map.ts · Zero CDN · Zero Math.random</span>
      <span>${fmtInt(t.moduleCount)} Lean modules · ${fmtInt(t.theoremCount)} headline theorems · ${fmtInt(t.qftTotal)} QFT/SM entries</span>
    </footer>
  </div>

  <script>
  const EPISTEMIC_DATA = ${jsonLiteral};
  globalThis.__EPISTEMIC_MAP_DATA__ = EPISTEMIC_DATA;

  (function () {
    const DATA = EPISTEMIC_DATA;
    const MODULES = DATA.modules;
    const MODULE_MAP = new Map();
    for (let i = 0; i < MODULES.length; i++) {
      MODULE_MAP.set(MODULES[i].module, MODULES[i]);
    }
    const QFT_SECTION_TITLE = new Map();
    for (let i = 0; i < DATA.qftSections.length; i++) {
      QFT_SECTION_TITLE.set(DATA.qftSections[i].sectionNumber, DATA.qftSections[i].title);
    }

    const TIER_LABEL = {
      tier_a: 'Tier A · Bare Proven',
      tier_b: 'Tier B · EFT / Numerical',
      tier_c: 'Tier C · Open Boundary',
      axioms: 'Axioms / Premises'
    };

    const TIER_COLOR = {
      tier_a: '#10b981',
      tier_b: '#3b82f6',
      tier_c: '#8b5cf6',
      axioms: '#71717a'
    };

    const TIER_BADGE_CLASS = {
      tier_a: 'badge badge-emerald',
      tier_b: 'badge badge-blue',
      tier_c: 'badge badge-violet',
      axioms: 'badge badge-zinc'
    };

    const QFT_STATE_BADGE = {
      Derived: 'badge badge-emerald',
      Constructed: 'badge badge-blue',
      Emergent: 'badge badge-blue',
      Compatible: 'badge badge-zinc',
      Unresolved: 'badge badge-violet',
      Incompatible: 'badge badge-rose'
    };

    const LEDGER_CLASS_LABEL = {
      bare_rule: 'Closed on Bare Rule',
      minimal_extensions: 'Minimal Extensions',
      physics_frontiers: 'Irreducible Frontier',
      postulates_lab: 'Postulate / Lab Boundary',
      companion_frontiers: 'Companion Frontier'
    };

    const state = {
      tier: 'all',
      layer: 'all',
      search: '',
      tab: 'dag',
      selectedModule: (MODULE_MAP.has('Vibe.YMWindowCompressionAndCurvedABgBalaban')
        ? 'Vibe.YMWindowCompressionAndCurvedABgBalaban'
        : (MODULES[0] ? MODULES[0].module : '')),
      qftState: 'all',
      qftSection: 'all',
      ledgerClass: 'all',
      ledgerDomain: 'all'
    };

    function esc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function el(id) {
      return document.getElementById(id);
    }

    function matchesSearchModule(m, q) {
      if (!q) return true;
      if (m.module.toLowerCase().indexOf(q) !== -1) return true;
      if (m.title.toLowerCase().indexOf(q) !== -1) return true;
      if (m.layer.toLowerCase().indexOf(q) !== -1) return true;
      if (m.scopeSummary.toLowerCase().indexOf(q) !== -1) return true;
      if (m.doesNotProve.toLowerCase().indexOf(q) !== -1) return true;
      for (let i = 0; i < m.theorems.length; i++) {
        const thm = m.theorems[i];
        if (thm.shortName.toLowerCase().indexOf(q) !== -1) return true;
        if (thm.signature.toLowerCase().indexOf(q) !== -1) return true;
      }
      return false;
    }

    function getFilteredModules() {
      const q = state.search.trim().toLowerCase();
      const out = [];
      for (let i = 0; i < MODULES.length; i++) {
        const m = MODULES[i];
        if (state.tier !== 'all' && m.tier !== state.tier) continue;
        if (state.layer !== 'all' && m.layer !== state.layer) continue;
        if (!matchesSearchModule(m, q)) continue;
        out.push(m);
      }
      return out;
    }

    function getFilteredQftItems() {
      const q = state.search.trim().toLowerCase();
      const out = [];
      for (let i = 0; i < DATA.qftItems.length; i++) {
        const it = DATA.qftItems[i];
        if (state.tier !== 'all' && it.tier !== state.tier) continue;
        if (state.qftState !== 'all' && it.state !== state.qftState) continue;
        if (state.qftSection !== 'all' && String(it.sectionNumber) !== state.qftSection) continue;
        if (q) {
          const secTitle = QFT_SECTION_TITLE.get(it.sectionNumber) || '';
          const hay = (it.id + ' ' + it.item + ' ' + it.state + ' ' + secTitle + ' ' + it.evidenceText + ' ' + it.scopeBoundary).toLowerCase();
          if (hay.indexOf(q) === -1) continue;
        }
        out.push(it);
      }
      return out;
    }

    function getFilteredLedgerItems() {
      const q = state.search.trim().toLowerCase();
      const out = [];
      for (let i = 0; i < DATA.ledgerItems.length; i++) {
        const it = DATA.ledgerItems[i];
        if (state.tier !== 'all' && it.tier !== state.tier) continue;
        if (state.ledgerClass !== 'all') {
          if (state.ledgerClass === 'physics_frontiers') {
            if (it.closureClass !== 'physics_frontiers' && it.closureClass !== 'companion_frontiers') continue;
          } else if (it.closureClass !== state.ledgerClass) {
            continue;
          }
        }
        if (state.ledgerDomain !== 'all' && it.domain !== state.ledgerDomain) continue;
        if (q) {
          const hay = (it.id + ' ' + it.slug + ' ' + it.domain + ' ' + it.title + ' ' + it.anchorsSummary + ' ' + it.scopeAndBoundary).toLowerCase();
          if (hay.indexOf(q) === -1) continue;
        }
        out.push(it);
      }
      return out;
    }

    function computeDagPositions() {
      const layers = ['base', 'generated', 'core_substrate', 'compute_lab', 'effective_bridge', 'frontier_boundary'];
      const colWidths = [110, 120, 210, 150, 210, 280];
      const colStarts = [];
      let accX = 20;
      for (let i = 0; i < layers.length; i++) {
        colStarts.push(accX);
        accX += colWidths[i];
      }
      const buckets = new Map();
      for (let i = 0; i < MODULES.length; i++) {
        const m = MODULES[i];
        const key = m.layer + ':' + m.depth;
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(m);
      }
      const pos = new Map();
      const maxD = Math.max(1, DATA.telemetry.maxDepth);
      for (let li = 0; li < layers.length; li++) {
        const layerName = layers[li];
        const x0 = colStarts[li];
        const cw = colWidths[li];
        for (let d = 0; d <= maxD; d++) {
          const list = buckets.get(layerName + ':' + d);
          if (!list || list.length === 0) continue;
          const y = 34 + (d / maxD) * 252;
          const step = cw / (list.length + 1);
          for (let j = 0; j < list.length; j++) {
            const x = x0 + step * (j + 1);
            pos.set(list[j].module, { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) });
          }
        }
      }
      return { layers, colStarts, colWidths, pos };
    }

    const DAG_LAYOUT = computeDagPositions();

    function renderDagSvg(filteredModules) {
      const svg = el('dagSvg');
      if (!svg) return;
      const visibleSet = new Set();
      for (let i = 0; i < filteredModules.length; i++) visibleSet.add(filteredModules[i].module);

      const sel = MODULE_MAP.get(state.selectedModule) || null;
      const upstreamSet = new Set(sel ? sel.directImports : []);
      const downstreamSet = new Set(sel ? sel.directDependents : []);

      const parts = [];
      // Layer column backdrops & titles
      for (let li = 0; li < DAG_LAYOUT.layers.length; li++) {
        const x0 = DAG_LAYOUT.colStarts[li];
        const cw = DAG_LAYOUT.colWidths[li];
        const fill = li % 2 === 0 ? '#1b1b20' : '#202026';
        parts.push('<rect x="' + x0 + '" y="4" width="' + (cw - 6) + '" height="302" rx="4" fill="' + fill + '" />');
        parts.push('<text x="' + (x0 + 6) + '" y="19" fill="#a1a1aa" font-size="10" font-family="ui-monospace, Menlo, monospace">' + esc(DAG_LAYOUT.layers[li]) + '</text>');
      }

      // Draw edges for selected node (upstream in emerald/blue, downstream in violet)
      if (sel) {
        const pSel = DAG_LAYOUT.pos.get(sel.module);
        if (pSel) {
          for (let i = 0; i < sel.directImports.length; i++) {
            const pImp = DAG_LAYOUT.pos.get(sel.directImports[i]);
            if (pImp) {
              parts.push('<line x1="' + pImp.x + '" y1="' + pImp.y + '" x2="' + pSel.x + '" y2="' + pSel.y + '" stroke="#34d399" stroke-width="1.4" stroke-opacity="0.78" />');
            }
          }
          for (let i = 0; i < sel.directDependents.length; i++) {
            const pDep = DAG_LAYOUT.pos.get(sel.directDependents[i]);
            if (pDep) {
              parts.push('<line x1="' + pSel.x + '" y1="' + pSel.y + '" x2="' + pDep.x + '" y2="' + pDep.y + '" stroke="#a78bfa" stroke-width="1.2" stroke-opacity="0.62" />');
            }
          }
        }
      }

      // Draw nodes
      for (let i = 0; i < MODULES.length; i++) {
        const m = MODULES[i];
        const p = DAG_LAYOUT.pos.get(m.module);
        if (!p) continue;
        const isSel = sel && sel.module === m.module;
        const isRel = upstreamSet.has(m.module) || downstreamSet.has(m.module);
        const isVis = visibleSet.has(m.module);
        const r = isSel ? 5.6 : (isRel ? 4.2 : (m.headlineTheoremCount > 0 ? 3.1 : 2.3));
        const fill = isSel ? '#f4f4f5' : TIER_COLOR[m.tier];
        const opacity = isSel ? '1' : (isRel ? '0.95' : (isVis ? '0.82' : '0.18'));
        const stroke = isSel ? '#8b5cf6' : (isRel ? '#f4f4f5' : 'none');
        const sw = isSel ? '2' : (isRel ? '1' : '0');
        parts.push(
          '<circle class="dag-node" data-mod="' + esc(m.module) + '" cx="' + p.x + '" cy="' + p.y + '" r="' + r + '" fill="' + fill + '" fill-opacity="' + opacity + '" stroke="' + stroke + '" stroke-width="' + sw + '" style="cursor:pointer"><title>' +
          esc(m.module + ' (depth ' + m.depth + ', ' + m.headlineTheoremCount + ' thms)') +
          '</title></circle>'
        );
      }

      svg.innerHTML = parts.join('');
    }

    function renderModuleList(filteredModules) {
      const container = el('moduleList');
      const titleEl = el('moduleListTitle');
      if (titleEl) {
        titleEl.textContent = 'Modules (' + filteredModules.length + ' / ' + MODULES.length + ')';
      }
      if (!container) return;

      if (filteredModules.length === 0) {
        container.innerHTML = '<div style="padding:16px" class="empty-note">No Lean modules match the active tier, layer, and search query.</div>';
        return;
      }

      const parts = [];
      for (let i = 0; i < filteredModules.length; i++) {
        const m = filteredModules[i];
        const selClass = m.module === state.selectedModule ? ' selected' : '';
        const bndTag = m.doesNotProve ? '<span class="badge badge-zinc">boundary</span>' : '';
        parts.push(
          '<button type="button" class="mod-row' + selClass + '" data-select-mod="' + esc(m.module) + '">' +
            '<div class="mod-row-top">' +
              '<span class="mod-name">' + esc(m.module) + '</span>' +
              '<span class="' + TIER_BADGE_CLASS[m.tier] + '">' + m.headlineTheoremCount + ' thm</span>' +
            '</div>' +
            '<div class="mod-meta">' +
              '<span>' + esc(m.layer) + '</span>' +
              '<span>depth ' + m.depth + '</span>' +
              '<span>in ' + m.directImports.length + ' · out ' + m.directDependents.length + '</span>' +
              bndTag +
            '</div>' +
          '</button>'
        );
      }
      container.innerHTML = parts.join('');
    }

    function renderInspector() {
      const body = el('inspectorBody');
      const meta = el('inspectorFileMeta');
      const m = MODULE_MAP.get(state.selectedModule);
      if (!body) return;
      if (!m) {
        if (meta) meta.textContent = 'No module selected';
        body.innerHTML = '<p class="empty-note">Select a module from the DAG or module list.</p>';
        return;
      }

      if (meta) {
        meta.textContent = 'code/proof/' + m.file;
      }

      const impChips = m.directImports.length === 0
        ? '<span class="empty-note">None (DAG leaf at depth 0)</span>'
        : m.directImports.map(function (dep) {
            return '<button type="button" class="chip-btn" data-jump-mod="' + esc(dep) + '">' + esc(dep) + '</button>';
          }).join('');

      const depChips = m.directDependents.length === 0
        ? '<span class="empty-note">None (top-level module imported directly by Vibe.lean)</span>'
        : m.directDependents.map(function (dep) {
            return '<button type="button" class="chip-btn chip-btn-dep" data-jump-mod="' + esc(dep) + '">' + esc(dep) + '</button>';
          }).join('');

      const axiomChips = m.axiomUnion.length === 0
        ? '<span class="badge badge-emerald">0 kernel axioms (pure constructive)</span>'
        : m.axiomUnion.map(function (ax) {
            return '<span class="badge badge-zinc">' + esc(ax) + '</span>';
          }).join('');

      const q = state.search.trim().toLowerCase();
      let thmHtml = '';
      if (m.theorems.length === 0) {
        thmHtml = '<p class="empty-note">Foundation / generated certificate module (0 headline thm_* declarations, provides definitions and lemmas imported upstream).</p>';
      } else {
        const thmCards = [];
        for (let i = 0; i < m.theorems.length; i++) {
          const thm = m.theorems[i];
          const hl = q && (thm.shortName.toLowerCase().indexOf(q) !== -1 || thm.signature.toLowerCase().indexOf(q) !== -1)
            ? ' style="border-color:#10b981"'
            : '';
          thmCards.push(
            '<div class="thm-card"' + hl + '>' +
              '<div class="thm-head">' +
                '<span class="thm-name">' + esc(thm.shortName) + '</span>' +
                '<span class="badge badge-zinc">' + esc(thm.axioms.length ? thm.axioms.join(', ') : 'pure') + '</span>' +
              '</div>' +
              '<div class="thm-sig">' + esc(thm.signature) + '</div>' +
            '</div>'
          );
        }
        thmHtml = '<div class="thm-list">' + thmCards.join('') + '</div>';
      }

      const boundaryText = m.doesNotProve
        ? esc(m.doesNotProve)
        : ('Layer boundary (' + esc(m.layer) + ' / ' + esc(m.epistemicScope) + '): provides finite, machine-checked theorems strictly within its declared imports and carries no implicit continuum or physical parameter extrapolation.');

      body.innerHTML =
        '<div>' +
          '<h3 class="insp-title" id="inspModuleName">' + esc(m.module) + '</h3>' +
          '<p class="insp-subtitle">' + esc(m.title) + '</p>' +
        '</div>' +
        '<div class="insp-metrics">' +
          '<span class="' + TIER_BADGE_CLASS[m.tier] + '">' + esc(TIER_LABEL[m.tier]) + '</span>' +
          '<span class="badge badge-zinc">layer: ' + esc(m.layer) + '</span>' +
          '<span class="badge badge-zinc">scope: ' + esc(m.epistemicScope) + '</span>' +
          '<span class="badge badge-blue">depth ' + m.depth + '</span>' +
          '<span class="badge badge-emerald">' + m.headlineTheoremCount + ' headline theorems</span>' +
          '<span class="badge badge-zinc">' + m.transitiveImportCount + ' transitive imports</span>' +
        '</div>' +
        '<div class="box-card">' +
          '<div class="box-label"><span>Certified Scope</span><span>code/proof/' + esc(m.file) + '</span></div>' +
          '<p class="box-text">' + esc(m.scopeSummary || 'Machine-checked Lean 4 module in the verified Vibe proof graph.') + '</p>' +
        '</div>' +
        '<div class="box-card box-card-boundary">' +
          '<div class="box-label"><span>Does Not Prove (Explicit Epistemic Boundary)</span><span class="badge badge-zinc">' + (m.doesNotProve ? 'Explicit Lean Header' : 'Layer Scoped') + '</span></div>' +
          '<p class="box-text" id="inspDoesNotProve">' + boundaryText + '</p>' +
        '</div>' +
        '<div class="box-card">' +
          '<div class="box-label"><span>Direct Upstream Imports (' + m.directImports.length + ')</span><span>Transitive cone: ' + m.transitiveImportCount + '</span></div>' +
          '<div class="chips">' + impChips + '</div>' +
        '</div>' +
        '<div class="box-card">' +
          '<div class="box-label"><span>Direct Downstream Dependents (' + m.directDependents.length + ')</span></div>' +
          '<div class="chips">' + depChips + '</div>' +
        '</div>' +
        '<div class="box-card">' +
          '<div class="box-label"><span>Axiom Union</span></div>' +
          '<div class="chips">' + axiomChips + '</div>' +
        '</div>' +
        '<div>' +
          '<div class="box-label"><span>Audited Headline Theorems (' + m.theorems.length + ')</span></div>' +
          thmHtml +
        '</div>';
    }

    function renderQftTable() {
      const tbody = el('qftTableBody');
      const meta = el('qftMatchMeta');
      const items = getFilteredQftItems();
      if (meta) meta.textContent = items.length + ' / ' + DATA.qftItems.length + ' items';
      if (!tbody) return;

      if (items.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-note">No QFT or Standard Model entries match the active filters.</td></tr>';
        return;
      }

      const rows = [];
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const modLinks = it.linkedModules.length > 0
          ? '<div class="chips" style="margin-top:5px">' + it.linkedModules.map(function (mn) {
              return '<button type="button" class="chip-btn" data-jump-mod="' + esc(mn) + '">' + esc(mn) + '</button>';
            }).join('') + '</div>'
          : '';
        const secTitle = QFT_SECTION_TITLE.get(it.sectionNumber) || '';
        rows.push(
          '<tr>' +
            '<td class="mono">' + esc(it.id) + '</td>' +
            '<td><strong>' + esc(it.item) + '</strong><div class="stat-sub">Sec ' + it.sectionNumber + ' · ' + esc(secTitle) + '</div></td>' +
            '<td><span class="' + QFT_STATE_BADGE[it.state] + '">' + esc(it.state) + '</span></td>' +
            '<td><div class="mono" style="font-size:11.5px;color:#a1a1aa">' + esc(it.evidenceText) + '</div>' + modLinks + '</td>' +
            '<td>' + esc(it.scopeBoundary) + '</td>' +
          '</tr>'
        );
      }
      tbody.innerHTML = rows.join('');
    }

    function renderLedgerCards() {
      const container = el('ledgerCards');
      const meta = el('ledgerMatchMeta');
      const items = getFilteredLedgerItems();
      if (meta) meta.textContent = items.length + ' / ' + DATA.ledgerItems.length + ' items';
      if (!container) return;

      if (items.length === 0) {
        container.innerHTML = '<div class="dag-card empty-note">No Master Closure Ledger items match the active filters.</div>';
        return;
      }

      const cards = [];
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const modChips = it.linkedModules.map(function (mn) {
          return '<button type="button" class="chip-btn" data-jump-mod="' + esc(mn) + '">' + esc(mn) + '</button>';
        }).join('');
        cards.push(
          '<article class="ledger-card">' +
            '<div class="ledger-card-head">' +
              '<div>' +
                '<span class="badge badge-zinc mono">#' + esc(it.id) + '</span> ' +
                '<span class="ledger-card-title">' + esc(it.title) + '</span> ' +
                '<span class="badge badge-zinc mono">' + esc(it.domain) + '</span>' +
              '</div>' +
              '<span class="' + TIER_BADGE_CLASS[it.tier] + '">' + esc(LEDGER_CLASS_LABEL[it.closureClass]) + '</span>' +
            '</div>' +
            '<p class="box-text">' + esc(it.scopeAndBoundary) + '</p>' +
            (modChips ? '<div class="chips">' + modChips + '</div>' : '') +
          '</article>'
        );
      }
      container.innerHTML = cards.join('');
    }

    function renderAxiomsTab() {
      const axChips = el('axiomWhitelistChips');
      if (axChips) {
        axChips.innerHTML = DATA.telemetry.allowedAxioms.map(function (ax) {
          return '<span class="badge badge-emerald">' + esc(ax) + '</span>';
        }).join('');
      }
      const layerBody = el('layerSummaryBody');
      if (layerBody) {
        const rows = [];
        for (let i = 0; i < DATA.telemetry.layerOrder.length; i++) {
          const lay = DATA.telemetry.layerOrder[i];
          const mc = DATA.telemetry.layerCounts[lay] || 0;
          const tc = DATA.telemetry.layerTheoremCounts[lay] || 0;
          const tier = (lay === 'core_substrate' || lay === 'compute_lab')
            ? 'tier_a'
            : (lay === 'effective_bridge' ? 'tier_b' : ((lay === 'base' || lay === 'generated') ? 'axioms' : 'tier_c'));
          rows.push(
            '<tr>' +
              '<td class="mono">' + esc(lay) + '</td>' +
              '<td><span class="' + TIER_BADGE_CLASS[tier] + '">' + esc(TIER_LABEL[tier]) + '</span></td>' +
              '<td class="mono">' + mc + '</td>' +
              '<td class="mono">' + tc + '</td>' +
            '</tr>'
          );
        }
        layerBody.innerHTML = rows.join('');
      }
      const postList = el('axiomsPostulateList');
      if (postList) {
        const cards = [];
        for (let i = 0; i < DATA.ledgerItems.length; i++) {
          const it = DATA.ledgerItems[i];
          if (it.closureClass !== 'postulates_lab') continue;
          cards.push(
            '<div class="box-card">' +
              '<div class="box-label"><span>#' + esc(it.id) + ' · ' + esc(it.title) + '</span><span class="badge badge-zinc">' + esc(it.domain) + '</span></div>' +
              '<p class="box-text">' + esc(it.scopeAndBoundary) + '</p>' +
            '</div>'
          );
        }
        const incompat = DATA.qftItems.filter(function (x) { return x.state === 'Incompatible'; });
        for (let i = 0; i < incompat.length; i++) {
          const it = incompat[i];
          cards.push(
            '<div class="box-card">' +
              '<div class="box-label"><span>QFT ' + esc(it.id) + ' · ' + esc(it.item) + '</span><span class="badge badge-rose">Incompatible</span></div>' +
              '<p class="box-text">' + esc(it.scopeBoundary) + '</p>' +
            '</div>'
          );
        }
        postList.innerHTML = cards.join('');
      }
    }

    function updateFilterButtons() {
      const tierMap = {
        all: ['btnTierAll', 'active'],
        tier_a: ['btnTierA', 'active-emerald'],
        tier_b: ['btnTierB', 'active-blue'],
        tier_c: ['btnTierC', 'active'],
        axioms: ['btnTierAxioms', 'active-zinc']
      };
      const keys = Object.keys(tierMap);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const btn = el(tierMap[k][0]);
        if (!btn) continue;
        btn.className = state.tier === k ? tierMap[k][1] : '';
      }

      const tabs = [
        ['dag', 'tabDag', 'viewDag'],
        ['qft', 'tabQft', 'viewQft'],
        ['ledger', 'tabLedger', 'viewLedger'],
        ['axioms', 'tabAxioms', 'viewAxioms']
      ];
      for (let i = 0; i < tabs.length; i++) {
        const t = tabs[i];
        const btn = el(t[1]);
        const view = el(t[2]);
        if (btn) btn.className = 'tab-btn' + (state.tab === t[0] ? ' active' : '');
        if (view) view.className = 'panel-section' + (state.tab === t[0] ? ' visible' : '');
      }

      const qftBtns = [
        ['all', 'btnQftAll'],
        ['Derived', 'btnQftDerived'],
        ['Constructed', 'btnQftConstructed'],
        ['Emergent', 'btnQftEmergent'],
        ['Compatible', 'btnQftCompatible'],
        ['Unresolved', 'btnQftUnresolved'],
        ['Incompatible', 'btnQftIncompatible']
      ];
      for (let i = 0; i < qftBtns.length; i++) {
        const btn = el(qftBtns[i][1]);
        if (btn) btn.className = state.qftState === qftBtns[i][0] ? 'active' : '';
      }

      const ledBtns = [
        ['all', 'btnLedgerAll'],
        ['bare_rule', 'btnLedgerBare'],
        ['minimal_extensions', 'btnLedgerExt'],
        ['physics_frontiers', 'btnLedgerFrontier'],
        ['postulates_lab', 'btnLedgerPostulate']
      ];
      for (let i = 0; i < ledBtns.length; i++) {
        const btn = el(ledBtns[i][1]);
        if (btn) btn.className = state.ledgerClass === ledBtns[i][0] ? 'active' : '';
      }
    }

    function renderAll() {
      updateFilterButtons();
      const filteredMods = getFilteredModules();
      const summary = el('globalMatchSummary');
      if (summary) {
        if (state.tab === 'dag') {
          summary.textContent = 'Showing ' + filteredMods.length + ' / ' + MODULES.length + ' modules';
        } else if (state.tab === 'qft') {
          summary.textContent = 'Showing ' + getFilteredQftItems().length + ' / ' + DATA.qftItems.length + ' QFT & SM items';
        } else if (state.tab === 'ledger') {
          summary.textContent = 'Showing ' + getFilteredLedgerItems().length + ' / ' + DATA.ledgerItems.length + ' ledger items';
        } else {
          summary.textContent = DATA.telemetry.allowedAxioms.length + ' kernel axioms · ' + DATA.telemetry.sorryCount + ' sorry · ' + DATA.telemetry.cycleCount + ' cycles';
        }
      }

      if (filteredMods.length > 0 && !MODULE_MAP.has(state.selectedModule)) {
        state.selectedModule = filteredMods[0].module;
      }

      renderDagSvg(filteredMods);
      renderModuleList(filteredMods);
      renderInspector();
      renderQftTable();
      renderLedgerCards();
    }

    function jumpToModule(modName) {
      if (!MODULE_MAP.has(modName)) return;
      state.selectedModule = modName;
      state.tab = 'dag';
      renderAll();
    }

    // Populate QFT section dropdown
    const qftSel = el('qftSectionSelect');
    if (qftSel) {
      const opts = ['<option value="all">All ' + DATA.qftSections.length + ' sections</option>'];
      for (let i = 0; i < DATA.qftSections.length; i++) {
        const s = DATA.qftSections[i];
        opts.push('<option value="' + s.sectionNumber + '">Sec ' + s.sectionNumber + ': ' + esc(s.title) + ' (' + s.total + ')</option>');
      }
      qftSel.innerHTML = opts.join('');
    }

    // Wire tier filter buttons
    const tierBindings = [
      ['btnTierAll', 'all'],
      ['btnTierA', 'tier_a'],
      ['btnTierB', 'tier_b'],
      ['btnTierC', 'tier_c'],
      ['btnTierAxioms', 'axioms']
    ];
    for (let i = 0; i < tierBindings.length; i++) {
      const pair = tierBindings[i];
      const btn = el(pair[0]);
      if (btn) {
        btn.addEventListener('click', function () {
          state.tier = pair[1];
          renderAll();
        });
      }
    }

    // Wire tabs
    const tabBindings = [
      ['tabDag', 'dag'],
      ['tabQft', 'qft'],
      ['tabLedger', 'ledger'],
      ['tabAxioms', 'axioms']
    ];
    for (let i = 0; i < tabBindings.length; i++) {
      const pair = tabBindings[i];
      const btn = el(pair[0]);
      if (btn) {
        btn.addEventListener('click', function () {
          state.tab = pair[1];
          renderAll();
        });
      }
    }

    // Wire QFT state filters
    const qftBindings = [
      ['btnQftAll', 'all'],
      ['btnQftDerived', 'Derived'],
      ['btnQftConstructed', 'Constructed'],
      ['btnQftEmergent', 'Emergent'],
      ['btnQftCompatible', 'Compatible'],
      ['btnQftUnresolved', 'Unresolved'],
      ['btnQftIncompatible', 'Incompatible']
    ];
    for (let i = 0; i < qftBindings.length; i++) {
      const pair = qftBindings[i];
      const btn = el(pair[0]);
      if (btn) {
        btn.addEventListener('click', function () {
          state.qftState = pair[1];
          renderAll();
        });
      }
    }

    // Wire ledger class filters
    const ledgerBindings = [
      ['btnLedgerAll', 'all'],
      ['btnLedgerBare', 'bare_rule'],
      ['btnLedgerExt', 'minimal_extensions'],
      ['btnLedgerFrontier', 'physics_frontiers'],
      ['btnLedgerPostulate', 'postulates_lab']
    ];
    for (let i = 0; i < ledgerBindings.length; i++) {
      const pair = ledgerBindings[i];
      const btn = el(pair[0]);
      if (btn) {
        btn.addEventListener('click', function () {
          state.ledgerClass = pair[1];
          renderAll();
        });
      }
    }

    const searchInput = el('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.search = searchInput.value || '';
        renderAll();
      });
    }

    const btnClear = el('btnClearSearch');
    if (btnClear) {
      btnClear.addEventListener('click', function () {
        state.search = '';
        state.tier = 'all';
        state.layer = 'all';
        state.qftState = 'all';
        state.qftSection = 'all';
        state.ledgerClass = 'all';
        state.ledgerDomain = 'all';
        if (searchInput) searchInput.value = '';
        const ls = el('layerSelect');
        if (ls) ls.value = 'all';
        if (qftSel) qftSel.value = 'all';
        const ld = el('ledgerDomainSelect');
        if (ld) ld.value = 'all';
        renderAll();
      });
    }

    const layerSelect = el('layerSelect');
    if (layerSelect) {
      layerSelect.addEventListener('change', function () {
        state.layer = layerSelect.value || 'all';
        renderAll();
      });
    }

    if (qftSel) {
      qftSel.addEventListener('change', function () {
        state.qftSection = qftSel.value || 'all';
        renderAll();
      });
    }

    const ledgerDomainSelect = el('ledgerDomainSelect');
    if (ledgerDomainSelect) {
      ledgerDomainSelect.addEventListener('change', function () {
        state.ledgerDomain = ledgerDomainSelect.value || 'all';
        renderAll();
      });
    }

    // Delegated click handler for module rows, DAG SVG nodes, and jump chips
    if (document.addEventListener) {
      document.addEventListener('click', function (evt) {
        let node = evt && evt.target;
        while (node && node !== document) {
          if (node.getAttribute) {
            const selMod = node.getAttribute('data-select-mod') || node.getAttribute('data-mod');
            if (selMod) {
              state.selectedModule = selMod;
              renderAll();
              return;
            }
            const jumpMod = node.getAttribute('data-jump-mod');
            if (jumpMod) {
              jumpToModule(jumpMod);
              return;
            }
          }
          node = node.parentNode;
        }
      });
    }

    // Expose deterministic inspector hook for offline verification
    globalThis.__EPISTEMIC_MAP_API__ = {
      selectModule: jumpToModule,
      setSearch: function (q) {
        state.search = String(q || '');
        if (searchInput) searchInput.value = state.search;
        renderAll();
      },
      getState: function () {
        return {
          tier: state.tier,
          layer: state.layer,
          tab: state.tab,
          search: state.search,
          selectedModule: state.selectedModule,
          filteredModuleCount: getFilteredModules().length,
          filteredQftCount: getFilteredQftItems().length,
          filteredLedgerCount: getFilteredLedgerItems().length
        };
      }
    };

    function resolveRequestedModule() {
      try {
        const loc = typeof window !== 'undefined' && window.location ? window.location : null;
        if (!loc) return '';
        let req = '';
        if (loc.search && typeof URLSearchParams !== 'undefined') {
          const params = new URLSearchParams(loc.search);
          req = params.get('module') || '';
        }
        if (!req && loc.hash) {
          req = decodeURIComponent(String(loc.hash).replace(/^#/, ''));
        }
        if (req && MODULE_MAP.has(req)) return req;
      } catch (_err) {
        // Ignore unavailable location in non-browser VM harness.
      }
      return '';
    }

    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('hashchange', function () {
        const target = resolveRequestedModule();
        if (target) jumpToModule(target);
      });
    }

    renderAxiomsTab();
    const initialTarget = resolveRequestedModule();
    if (initialTarget) {
      jumpToModule(initialTarget);
    } else {
      renderAll();
    }
  })();
  </script>
</body>
</html>
`
}

export function buildEpistemicMapHtml(repoRoot = REPO_ROOT): {
  html: string
  sha256: string
  payload: EpistemicMapPayload
} {
  const payload = collectEpistemicMapData(repoRoot)
  const html = renderEpistemicMapHtml(payload)
  const sha256 = sha256Hex(html)
  return { html, sha256, payload }
}

function main(): void {
  const checkMode = process.argv.includes('--check')
  const { html, sha256, payload } = buildEpistemicMapHtml(REPO_ROOT)
  const t = payload.telemetry

  if (checkMode) {
    if (!existsSync(OUTPUT_HTML_PATH)) {
      console.error(`FAIL: missing generated file ${OUTPUT_HTML_PATH}`)
      process.exit(1)
    }
    const onDisk = readFileSync(OUTPUT_HTML_PATH, 'utf8')
    const diskSha = sha256Hex(onDisk)
    if (onDisk !== html) {
      console.error(
        `FAIL: view/epistemic-map.html drifted (disk=${diskSha.slice(0, 12)} vs built=${sha256.slice(0, 12)})`,
      )
      process.exit(1)
    }
    console.log(
      `PASS: view/epistemic-map.html is byte-identical (${Buffer.byteLength(html, 'utf8')} bytes, sha256=${sha256.slice(0, 12)}, modules=${t.moduleCount}, theorems=${t.theoremCount}, qft=${t.qftTotal}, ledger=${t.ledgerTotal})`,
    )
    return
  }

  writeFileSync(OUTPUT_HTML_PATH, html, 'utf8')
  console.log(
    `BUILT view/epistemic-map.html (${Buffer.byteLength(html, 'utf8')} bytes, sha256=${sha256.slice(0, 12)}, modules=${t.moduleCount}, theorems=${t.theoremCount}, defs=${t.definitionCount}, depth=${t.maxDepth}, cycles=${t.cycleCount}, sorry=${t.sorryCount}, customAxioms=${t.customAxiomCount}, qft=${t.qftTotal}, ledger=${t.ledgerTotal})`,
  )
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(THIS_FILE)) {
  main()
}
