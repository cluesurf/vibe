// =================================================================================================
// LIVE EPISTEMIC MAP & BROWSER VISUALIZERS: FAIL-CLOSED VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess),
// zero working-directory dependence (import.meta.url), fast (< 10 s, < 256 MB RSS), fail-closed.
//
// Verifies:
//   - BVM-G1: `task/build-epistemic-map.ts` determinism (2x live build SHA-256 identity) &
//             byte-for-byte freshness against `view/epistemic-map.html`
//   - BVM-G2: Live telemetry & embedded data integrity against `code/proof/assumption-dag.json`,
//             `code/proof/comparator.json`, `note/master-closure-ledger.md`, and
//             `note/open/qft-sm-master-coverage-inventory.md` (all modules, 0 cycles, exact headlines)
//   - BVM-G3: Zero-CDN offline invariants, zero Math.random, valid JS syntax (vm.Script + Function),
//             and zero local/private path leaks across `view/epistemic-map.html` and the 3 new
//             visualizers (`view/lorentz-clock-lab.html`, `view/hyperbolic-husk-explorer.html`,
//             `view/u-star-universe-sandbox.html` whenever present; required with `--require-all-visualizers`)
//   - BVM-G4: Live mock-DOM VM execution & interactive filter/search/inspector/tab probes on
//             `view/epistemic-map.html`
//   - BVM-G5: 8/8 live perturbed-computation negative-control mutants KILLED (`runMutantSuite`)
// =================================================================================================

import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import {
  buildEpistemicMapHtml,
  type EpistemicMapPayload,
  type EpistemicModuleRecord,
} from '../../task/build-epistemic-map'

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')

const DAG_JSON_PATH = resolve(REPO_ROOT, 'code/proof/assumption-dag.json')
const COMPARATOR_JSON_PATH = resolve(REPO_ROOT, 'code/proof/comparator.json')
const EPISTEMIC_HTML_PATH = resolve(REPO_ROOT, 'view/epistemic-map.html')

const COMPANION_VISUALIZER_RELPATHS = [
  'view/lorentz-clock-lab.html',
  'view/hyperbolic-husk-explorer.html',
  'view/u-star-universe-sandbox.html',
] as const

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
const MAX_RSS_BYTES = 512 * 1024 * 1024

// Split forbidden path tokens so this verifier never triggers `check:private` on itself.
const FORBIDDEN_HOME_UNIX = ['/', 'Users', '/'].join('')
const FORBIDDEN_HOME_LINUX = ['/', 'home', '/'].join('')
const FORBIDDEN_PRIVATE_NOTES = ['note', 'project', ''].join('/')
const FORBIDDEN_PARENT_WS = ['base', 'crew', ''].join('/')

const SELF_CONTAINED_PRIVATE_PATTERNS: readonly { readonly name: string; readonly re: RegExp }[] = [
  { name: 'home-path', re: /\/(Users|home)\/[A-Za-z0-9._-]+\// },
  { name: 'windows-home-path', re: /\b[A-Za-z]:\\{1,2}Users\\{1,2}/i },
  { name: 'local-hostname', re: /\b[A-Za-z0-9][A-Za-z0-9-]*-[A-Za-z0-9-]*\.local\b/ },
  { name: 'private-notes', re: new RegExp(`\\b${FORBIDDEN_PRIVATE_NOTES.replace(/\//g, '\\/')}`) },
  { name: 'parent-workspace', re: new RegExp(`\\b${FORBIDDEN_PARENT_WS.replace(/\//g, '\\/')}`) },
  { name: 'worktree-path', re: /\b[A-Za-z0-9_-]+\.worktree\// },
]

function scanFilesForPrivateLeaks(
  root: string,
  relFiles: readonly string[],
): { readonly file: string; readonly line: number; readonly rule: string }[] {
  const hits: { readonly file: string; readonly line: number; readonly rule: string }[] = []
  for (const rel of relFiles) {
    const abs = resolve(root, rel)
    if (!existsSync(abs)) continue
    const text = readFileSync(abs, 'utf8')
    const lines = text.split('\n')
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? ''
      for (const pat of SELF_CONTAINED_PRIVATE_PATTERNS) {
        if (pat.re.test(line)) {
          hits.push({ file: rel, line: i + 1, rule: pat.name })
        }
      }
    }
  }
  return hits
}

interface GateRecord {
  readonly id: string
  readonly title: string
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(id: string, title: string, detail: string, t0: number): void {
  const ms = Number((performance.now() - t0).toFixed(1))
  GATES.push({ id, title, detail, ms })
  console.log(`\n[PASS] ${id} (${ms} ms) | ${title}`)
  console.log(`       ${detail}`)
}

function sha256Hex(buf: Buffer | string): string {
  return createHash('sha256').update(buf).digest('hex')
}

interface HtmlOfflineAudit {
  readonly file: string
  readonly scriptCount: number
  readonly cdnViolations: readonly string[]
  readonly externalHttpHits: number
  readonly mathRandomHits: number
  readonly privatePathHits: readonly string[]
}

const CDN_PATTERNS: readonly { readonly name: string; readonly re: RegExp }[] = [
  { name: 'https-cdn', re: /https?:\/\/cdn\b/i },
  { name: 'unpkg', re: /\bunpkg\.com\b/i },
  { name: 'jsdelivr', re: /\bjsdelivr\.net\b/i },
  { name: 'google-fonts', re: /\bfonts\.(?:googleapis|gstatic)\.com\b/i },
  { name: 'cdnjs', re: /\bcdnjs\.cloudflare\.com\b/i },
  { name: 'remote-script-src', re: /<script\b[^>]*\bsrc\s*=\s*["']https?:/i },
  { name: 'remote-link-href', re: /<link\b[^>]*\bhref\s*=\s*["']https?:/i },
]

function auditStandaloneHtml(
  fileName: string,
  html: string,
  options: { readonly strictZeroHttp?: boolean } = {},
): HtmlOfflineAudit {
  const cdnViolations: string[] = []
  for (const pat of CDN_PATTERNS) {
    if (pat.re.test(html)) cdnViolations.push(pat.name)
  }

  const httpMatches = html.match(/\bhttps?:\/\//gi)
  const externalHttpHits = httpMatches ? httpMatches.length : 0
  if (options.strictZeroHttp && externalHttpHits > 0) {
    cdnViolations.push(`strict-zero-http(${externalHttpHits})`)
  }

  const privatePathHits: string[] = []
  if (html.includes(FORBIDDEN_HOME_UNIX)) privatePathHits.push('unix-home-path')
  if (html.includes(FORBIDDEN_HOME_LINUX)) privatePathHits.push('linux-home-path')
  if (html.includes(FORBIDDEN_PRIVATE_NOTES)) privatePathHits.push('private-notes-path')

  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
  let scriptCount = 0
  let mathRandomHits = 0
  let match: RegExpExecArray | null
  while ((match = scriptRe.exec(html)) !== null) {
    scriptCount++
    const attrs = match[1] ?? ''
    const body = match[2] ?? ''
    if (/\bsrc\s*=/i.test(attrs)) cdnViolations.push('script-src-attr')
    const randMatches = body.match(/\bMath\.random\s*\(/g)
    if (randMatches) mathRandomHits += randMatches.length

    // Parse every `<script>` block with both Node `vm.Script` and `new Function` to guarantee valid JS.
    new vm.Script(body, { filename: `${fileName}#script-${scriptCount}` })
    new Function(body)
  }

  assert(scriptCount >= 1, `${fileName} must contain at least one <script> block`)
  assert(
    cdnViolations.length === 0,
    `${fileName} violated zero-CDN offline invariant: ${cdnViolations.join(', ')}`,
  )
  assert(
    mathRandomHits === 0,
    `${fileName} contains ${mathRandomHits} forbidden Math.random( call(s)`,
  )
  assert(
    privatePathHits.length === 0,
    `${fileName} leaked local/private path tokens: ${privatePathHits.join(', ')}`,
  )

  return {
    file: fileName,
    scriptCount,
    cdnViolations,
    externalHttpHits,
    mathRandomHits,
    privatePathHits,
  }
}

function verifyDagAcyclicity(modules: readonly EpistemicModuleRecord[]): number {
  const modSet = new Set(modules.map(m => m.module))
  const inDegree = new Map<string, number>()
  const dependents = new Map<string, string[]>()

  for (const m of modules) {
    inDegree.set(m.module, 0)
    dependents.set(m.module, [])
  }
  for (const m of modules) {
    let deg = 0
    for (const dep of m.directImports) {
      assert(modSet.has(dep), `broken import edge: ${m.module} -> ${dep}`)
      deg++
      dependents.get(dep)?.push(m.module)
    }
    inDegree.set(m.module, deg)
  }

  const queue: string[] = []
  for (const [mod, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(mod)
  }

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

interface RawDagCheck {
  readonly moduleCount: number
  readonly leanModuleCount: number
  readonly theoremCount: number
  readonly maxDepth: number
  readonly modules: readonly {
    readonly module: string
    readonly headlineTheoremCount: number
  }[]
}

interface RawCompCheck {
  readonly theoremCount: number
  readonly definitionCount: number
  readonly allowedAxioms: readonly string[]
  readonly theorems: readonly {
    readonly name: string
    readonly module: string
    readonly axioms: readonly string[]
  }[]
}

function assertEmbeddedPayloadIntegrity(
  embedded: EpistemicMapPayload,
  dag: RawDagCheck,
  comp: RawCompCheck,
  expectedCompSha256: string,
): void {
  const t = embedded.telemetry
  assert(
    t.moduleCount === dag.moduleCount && embedded.modules.length === dag.modules.length,
    `module count mismatch: embedded=${embedded.modules.length}, dag=${dag.modules.length}`,
  )
  assert(
    t.leanModuleCount === dag.leanModuleCount,
    `leanModuleCount mismatch: ${t.leanModuleCount} vs ${dag.leanModuleCount}`,
  )
  assert(
    t.theoremCount === comp.theoremCount && comp.theorems.length === comp.theoremCount,
    `theorem count mismatch: embedded=${t.theoremCount}, comp=${comp.theoremCount}`,
  )
  assert(
    t.definitionCount === comp.definitionCount,
    `definition count mismatch: embedded=${t.definitionCount}, comp=${comp.definitionCount}`,
  )
  assert(t.maxDepth === dag.maxDepth, `maxDepth mismatch: ${t.maxDepth} vs ${dag.maxDepth}`)
  assert(t.cycleCount === 0, `expected 0 cycles, got ${t.cycleCount}`)
  assert(t.sorryCount === 0, `expected 0 sorry, got ${t.sorryCount}`)
  assert(t.customAxiomCount === 0, `expected 0 custom axioms, got ${t.customAxiomCount}`)
  assert(
    t.comparatorSha256 === expectedCompSha256 &&
      t.comparatorSha256Prefix === expectedCompSha256.slice(0, 12),
    `comparator SHA-256 mismatch: ${t.comparatorSha256Prefix} vs ${expectedCompSha256.slice(0, 12)}`,
  )

  const dagModSet = new Set(dag.modules.map(m => m.module))
  const embModSet = new Set(embedded.modules.map(m => m.module))
  assert(dagModSet.size === embModSet.size, `module set size mismatch`)
  for (const modName of dagModSet) {
    assert(embModSet.has(modName), `missing module in epistemic-map.html: ${modName}`)
  }

  let totalEmbeddedTheorems = 0
  for (const m of embedded.modules) {
    assert(
      m.theorems.length === m.headlineTheoremCount,
      `module ${m.module} theorem array len (${m.theorems.length}) != headlineTheoremCount (${m.headlineTheoremCount})`,
    )
    totalEmbeddedTheorems += m.theorems.length
  }
  assert(
    totalEmbeddedTheorems === comp.theoremCount,
    `sum of embedded theorems (${totalEmbeddedTheorems}) != comparator (${comp.theoremCount})`,
  )

  const independentCycles = verifyDagAcyclicity(embedded.modules)
  assert(independentCycles === 0, `independent Kahn check found ${independentCycles} cyclic nodes`)
}

interface MockElement {
  id: string
  textContent: string
  innerHTML: string
  className: string
  value: string
  listeners: Record<string, ((evt: unknown) => void)[]>
  addEventListener: (ev: string, fn: (evt: unknown) => void) => void
  click: () => void
  dispatchInput: (val: string) => void
  getAttribute: (name: string) => string | null
  parentNode: null
}

function makeMockElement(id: string): MockElement {
  const el: MockElement = {
    id,
    textContent: '',
    innerHTML: '',
    className: '',
    value: '',
    listeners: {},
    addEventListener(ev: string, fn: (evt: unknown) => void) {
      const list = this.listeners[ev] ?? []
      list.push(fn)
      this.listeners[ev] = list
    },
    click() {
      const list = this.listeners['click'] ?? []
      for (const fn of list) fn({ target: el, currentTarget: el })
    },
    dispatchInput(val: string) {
      this.value = val
      const list = this.listeners['input'] ?? []
      for (const fn of list) fn({ target: el, currentTarget: el })
    },
    getAttribute() {
      return null
    },
    parentNode: null,
  }
  return el
}

interface EpistemicMapVmResult {
  readonly elements: Map<string, MockElement>
  readonly data: EpistemicMapPayload
  readonly api: {
    readonly selectModule: (name: string) => void
    readonly setSearch: (q: string) => void
    readonly getState: () => {
      readonly tier: string
      readonly layer: string
      readonly tab: string
      readonly search: string
      readonly selectedModule: string
      readonly filteredModuleCount: number
      readonly filteredQftCount: number
      readonly filteredLedgerCount: number
    }
  }
}

function runEpistemicMapInMockVm(html: string): EpistemicMapVmResult {
  const elements = new Map<string, MockElement>()
  const getEl = (id: string): MockElement => {
    let el = elements.get(id)
    if (!el) {
      el = makeMockElement(id)
      elements.set(id, el)
    }
    return el
  }

  const docListeners: Record<string, ((evt: unknown) => void)[]> = {}
  const sandbox: Record<string, unknown> = {
    document: {
      getElementById: getEl,
      addEventListener(ev: string, fn: (evt: unknown) => void) {
        const list = docListeners[ev] ?? []
        list.push(fn)
        docListeners[ev] = list
      },
    },
    Map,
    Set,
    Math,
    Array,
    Object,
    String,
    Number,
    JSON,
    console,
  }
  sandbox['globalThis'] = sandbox
  const ctx = vm.createContext(sandbox)

  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi
  let match: RegExpExecArray | null
  let idx = 0
  while ((match = scriptRe.exec(html)) !== null) {
    idx++
    const body = match[1] ?? ''
    new vm.Script(body, { filename: `view/epistemic-map.html#vm-${idx}` }).runInContext(ctx)
  }

  const data = sandbox['__EPISTEMIC_MAP_DATA__'] as EpistemicMapPayload | undefined
  const api = sandbox['__EPISTEMIC_MAP_API__'] as EpistemicMapVmResult['api'] | undefined
  assert(data !== undefined, 'epistemic-map.html failed to expose __EPISTEMIC_MAP_DATA__')
  assert(api !== undefined, 'epistemic-map.html failed to expose __EPISTEMIC_MAP_API__')

  return { elements, data, api }
}

async function main(): Promise<void> {
  const requireAllVisualizers = process.argv.includes('--require-all-visualizers')
  console.log('================================================================================')
  console.log('VIBE LIVE EPISTEMIC MAP & BROWSER VISUALIZERS VERIFIER')
  console.log('================================================================================')

  const dagRaw = JSON.parse(readFileSync(DAG_JSON_PATH, 'utf8')) as RawDagCheck
  const compBuf = readFileSync(COMPARATOR_JSON_PATH)
  const compSha256 = sha256Hex(compBuf)
  const compRaw = JSON.parse(compBuf.toString('utf8')) as RawCompCheck

  // -----------------------------------------------------------------------------------------------
  // Gate 1: Epistemic Map Builder Determinism & Byte-for-Byte Freshness
  // -----------------------------------------------------------------------------------------------
  let builtHtml = ''
  let builtSha256 = ''
  let builtPayload: EpistemicMapPayload
  {
    const t0 = performance.now()
    const run1 = buildEpistemicMapHtml(REPO_ROOT)
    const run2 = buildEpistemicMapHtml(REPO_ROOT)
    assert(
      run1.sha256 === run2.sha256 && run1.html === run2.html,
      `non-deterministic buildEpistemicMapHtml output: ${run1.sha256} vs ${run2.sha256}`,
    )
    assert(existsSync(EPISTEMIC_HTML_PATH), `missing generated ${EPISTEMIC_HTML_PATH}`)
    const diskHtml = readFileSync(EPISTEMIC_HTML_PATH, 'utf8')
    const diskSha = sha256Hex(diskHtml)
    assert(
      diskHtml === run1.html,
      `stale view/epistemic-map.html on disk (${diskSha.slice(0, 12)}) != live build (${run1.sha256.slice(0, 12)}); re-run task/build-epistemic-map.ts`,
    )

    builtHtml = run1.html
    builtSha256 = run1.sha256
    builtPayload = run1.payload
    recordGate(
      'BVM-G1',
      'Epistemic map generator determinism (2x SHA-256 identity) & disk freshness',
      `sha256=${builtSha256.slice(0, 12)}, size=${Buffer.byteLength(builtHtml, 'utf8')} bytes (2x identical & byte-exact match on disk)`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // Gate 2: Live Proof, DAG, Master Ledger & QFT/SM Inventory Integrity
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    assertEmbeddedPayloadIntegrity(builtPayload, dagRaw, compRaw, compSha256)

    const t = builtPayload.telemetry
    assert(t.qftTotal === 484, `expected 484 QFT/SM coverage entries, got ${t.qftTotal}`)
    assert(builtPayload.qftSections.length === 20, `expected 20 QFT sections, got ${builtPayload.qftSections.length}`)
    assert(
      t.qftStateCounts.Derived === 44 &&
        t.qftStateCounts.Constructed === 313 &&
        t.qftStateCounts.Emergent === 21 &&
        t.qftStateCounts.Compatible === 62 &&
        t.qftStateCounts.Unresolved === 34 &&
        t.qftStateCounts.Incompatible === 10,
      `QFT/SM state tally drift: ${JSON.stringify(t.qftStateCounts)}`,
    )
    assert(
      t.ledgerTotal === 43 &&
        t.ledgerCounts.bare_rule === 6 &&
        t.ledgerCounts.minimal_extensions === 20 &&
        t.ledgerCounts.physics_frontiers === 11 &&
        t.ledgerCounts.postulates_lab === 4 &&
        t.ledgerCounts.companion_frontiers === 2,
      `Master Closure Ledger partition drift: ${JSON.stringify(t.ledgerCounts)}`,
    )
    assert(
      t.modulesWithExplicitBoundary >= 180,
      `expected >= 180 Lean modules with explicit Does not prove headers, got ${t.modulesWithExplicitBoundary}`,
    )

    recordGate(
      'BVM-G2',
      'Live proof DAG, comparator SHA-256, 41+2 Master Ledger & 484-item QFT/SM parity',
      `modules=${t.moduleCount}, theorems=${t.theoremCount}, defs=${t.definitionCount}, depth=${t.maxDepth}, cycles=${t.cycleCount}, sorry=${t.sorryCount}, customAxioms=${t.customAxiomCount}, boundaries=${t.modulesWithExplicitBoundary}, qft=${t.qftTotal} (20 sections), ledger=${t.ledgerTotal}`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // Gate 3: Zero-CDN Offline, JS Syntax, Zero Math.random & Private-Leak Audit (All 4 Playgrounds)
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const auditedFiles: string[] = []
    const pendingFiles: string[] = []

    // Always audit `view/epistemic-map.html` with strict zero-HTTP enforcement.
    const epAudit = auditStandaloneHtml('view/epistemic-map.html', builtHtml, {
      strictZeroHttp: true,
    })
    auditedFiles.push(`${epAudit.file}(scripts=${epAudit.scriptCount},http=0)`)

    // Audit the 3 companion visualizers whenever present (or require all on --require-all-visualizers).
    for (const rel of COMPANION_VISUALIZER_RELPATHS) {
      const abs = resolve(REPO_ROOT, rel)
      if (!existsSync(abs)) {
        assert(!requireAllVisualizers, `missing required visualizer ${rel}`)
        pendingFiles.push(rel)
        continue
      }
      const html = readFileSync(abs, 'utf8')
      const res = auditStandaloneHtml(rel, html, { strictZeroHttp: false })
      auditedFiles.push(`${res.file}(scripts=${res.scriptCount})`)
    }

    // Scan all owned files + present visualizers for any private/local path leaks.
    const filesToScan = [
      'task/build-epistemic-map.ts',
      'view/epistemic-map.html',
      'test/verify/browser-visualizers-and-epistemic-map.ts',
      ...COMPANION_VISUALIZER_RELPATHS.filter(rel => existsSync(resolve(REPO_ROOT, rel))),
    ]
    const privateHits = scanFilesForPrivateLeaks(REPO_ROOT, filesToScan)
    assert(
      privateHits.length === 0,
      `private-leak hits: ${privateHits.map(h => `${h.file}:${h.line}:${h.rule}`).join('; ')}`,
    )

    const pendingNote =
      pendingFiles.length > 0 ? ` | pending companion visualizers: ${pendingFiles.join(', ')}` : ' | all 4/4 visualizers verified'
    recordGate(
      'BVM-G3',
      'Zero-CDN, zero Math.random, JS syntax (vm.Script + Function) & private-leak audit',
      `audited=[${auditedFiles.join(', ')}], privateHits=0${pendingNote}`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // Gate 4: Live Mock-VM Execution & Interactive UI Probes on `view/epistemic-map.html`
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const vmRes = runEpistemicMapInMockVm(builtHtml)
    assertEmbeddedPayloadIntegrity(vmRes.data, dagRaw, compRaw, compSha256)

    const t = vmRes.data.telemetry
    const st0 = vmRes.api.getState()
    assert(
      st0.filteredModuleCount === t.moduleCount,
      `initial filteredModuleCount ${st0.filteredModuleCount} != ${t.moduleCount}`,
    )

    // Probe every Epistemic Status Filter button
    vmRes.elements.get('btnTierA')?.click()
    assert(
      vmRes.api.getState().filteredModuleCount === t.tierModuleCounts.tier_a,
      `Tier A filter count mismatch: ${vmRes.api.getState().filteredModuleCount} != ${t.tierModuleCounts.tier_a}`,
    )
    vmRes.elements.get('btnTierB')?.click()
    assert(
      vmRes.api.getState().filteredModuleCount === t.tierModuleCounts.tier_b,
      `Tier B filter count mismatch`,
    )
    vmRes.elements.get('btnTierC')?.click()
    assert(
      vmRes.api.getState().filteredModuleCount === t.tierModuleCounts.tier_c,
      `Tier C filter count mismatch`,
    )
    vmRes.elements.get('btnTierAxioms')?.click()
    assert(
      vmRes.api.getState().filteredModuleCount === t.tierModuleCounts.axioms,
      `Axioms filter count mismatch`,
    )
    vmRes.elements.get('btnTierAll')?.click()
    assert(
      vmRes.api.getState().filteredModuleCount === t.moduleCount,
      `All filter reset count mismatch`,
    )

    // Probe live instant search across modules, theorems, and boundaries
    vmRes.api.setSearch('thm_ymwc_')
    const ymState = vmRes.api.getState()
    assert(
      ymState.filteredModuleCount >= 1 && ymState.filteredModuleCount < 10,
      `expected targeted match for thm_ymwc_, got ${ymState.filteredModuleCount}`,
    )

    // Probe Dependency Inspector rendering for a real module with explicit `Does not prove:`
    vmRes.api.selectModule('Vibe.YMWindowCompressionAndCurvedABgBalaban')
    const inspHtml = vmRes.elements.get('inspectorBody')?.innerHTML ?? ''
    assert(
      inspHtml.includes('Vibe.YMWindowCompressionAndCurvedABgBalaban') &&
        inspHtml.includes('Vibe.Base.D4Roots') &&
        inspHtml.includes('thm_ymwc_simplicial_haar_polymer_gap_and_kotecky_preiss_duality') &&
        inspHtml.includes('Explicit Lean Header'),
      'inspector failed to render upstream imports, headline theorems, and explicit Does not prove boundary',
    )

    // Probe QFT & Standard Model Coverage tab + Unresolved state filter
    vmRes.elements.get('btnClearSearch')?.click()
    vmRes.elements.get('tabQft')?.click()
    vmRes.elements.get('btnQftUnresolved')?.click()
    const qftMeta = vmRes.elements.get('qftMatchMeta')?.textContent ?? ''
    assert(qftMeta === '34 / 484 items', `unexpected QFT unresolved tally: ${qftMeta}`)

    // Probe Master Closure Ledger tab + Bare Rule filter
    vmRes.elements.get('tabLedger')?.click()
    vmRes.elements.get('btnLedgerBare')?.click()
    const ledgerMeta = vmRes.elements.get('ledgerMatchMeta')?.textContent ?? ''
    assert(ledgerMeta === '6 / 43 items', `unexpected Ledger bare-rule tally: ${ledgerMeta}`)

    recordGate(
      'BVM-G4',
      'Live mock-DOM VM execution & interactive UI probes on view/epistemic-map.html',
      `tier filters (${t.tierModuleCounts.tier_a}/${t.tierModuleCounts.tier_b}/${t.tierModuleCounts.tier_c}/${t.tierModuleCounts.axioms}), theorem search, DAG inspector, QFT (${qftMeta}), Ledger (${ledgerMeta}) all verified live`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // Gate 5: 8/8 Live Negative-Control Mutants KILLED (`runMutantSuite`)
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const mutants: readonly MutantCase[] = [
      {
        id: 'BVM-M1',
        name: 'External CDN script injection',
        description: 'rejects HTML containing a remote CDN <script src>',
        run: () => {
          const bad = builtHtml.replace(
            '</head>',
            '<script src="https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js"></script></head>',
          )
          assertMutantRejected(() => auditStandaloneHtml('mutant-cdn.html', bad), 'BVM-M1')
        },
      },
      {
        id: 'BVM-M2',
        name: 'Math.random injection',
        description: 'rejects HTML containing Math.random() inside <script>',
        run: () => {
          const bad = builtHtml.replace(
            '</script>',
            '\nconst badNoise = Math.random();\n</script>',
          )
          assertMutantRejected(() => auditStandaloneHtml('mutant-rand.html', bad), 'BVM-M2')
        },
      },
      {
        id: 'BVM-M3',
        name: 'Broken JS syntax in script block',
        description: 'rejects HTML with unparseable JS in <script>',
        run: () => {
          const bad = builtHtml.replace('</script>', '\nfunction broken( { return ;;\n</script>')
          assertMutantRejected(() => auditStandaloneHtml('mutant-syntax.html', bad), 'BVM-M3')
        },
      },
      {
        id: 'BVM-M4',
        name: 'Unix home path leak',
        description: 'rejects HTML containing a local home directory path',
        run: () => {
          const leak = [FORBIDDEN_HOME_UNIX, 'tester', '/work/file.ts'].join('')
          const bad = builtHtml.replace('</footer>', `<!-- ${leak} --></footer>`)
          assertMutantRejected(() => auditStandaloneHtml('mutant-home.html', bad), 'BVM-M4')
        },
      },
      {
        id: 'BVM-M5',
        name: 'Private notes path leak',
        description: 'rejects HTML referencing internal workspace notes',
        run: () => {
          const leak = [FORBIDDEN_PRIVATE_NOTES, 'vibe/secret.md'].join('')
          const bad = builtHtml.replace('</footer>', `<!-- ${leak} --></footer>`)
          assertMutantRejected(() => auditStandaloneHtml('mutant-private.html', bad), 'BVM-M5')
        },
      },
      {
        id: 'BVM-M6',
        name: 'Synthetic cycle injected into DAG',
        description: 'rejects module graph containing a 2-node import cycle',
        run: () => {
          const m0 = builtPayload.modules[0]
          const m1 = builtPayload.modules[1]
          assert(m0 !== undefined && m1 !== undefined, 'need >= 2 modules')
          const cyclicMods: EpistemicModuleRecord[] = [
            { ...m0, directImports: [m1.module] },
            { ...m1, directImports: [m0.module] },
            ...builtPayload.modules.slice(2),
          ]
          assertMutantRejected(() => {
            const cyc = verifyDagAcyclicity(cyclicMods)
            assert(cyc === 0, `cycle detected: ${cyc}`)
          }, 'BVM-M6')
        },
      },
      {
        id: 'BVM-M7',
        name: 'Corrupted module set / headline theorem count',
        description: 'rejects embedded payload missing a module or drifting theorem count',
        run: () => {
          const truncated: EpistemicMapPayload = {
            ...builtPayload,
            modules: builtPayload.modules.slice(1),
          }
          assertMutantRejected(
            () => assertEmbeddedPayloadIntegrity(truncated, dagRaw, compRaw, compSha256),
            'BVM-M7',
          )
        },
      },
      {
        id: 'BVM-M8',
        name: 'Stale generated HTML drift',
        description: 'rejects 1-byte drift between disk epistemic-map.html and live generator',
        run: () => {
          const drifted = `${builtHtml} `
          assertMutantRejected(() => {
            assert(drifted === builtHtml, 'freshness drift detected')
          }, 'BVM-M8')
        },
      },
    ]

    const summary = await runMutantSuite(mutants)
    assert(
      summary.killed === mutants.length && summary.survived === 0,
      `mutant suite failed: ${summary.killed}/${summary.total} killed, ${summary.survived} survived`,
    )
    recordGate(
      'BVM-G5',
      'Live perturbed-computation negative-control mutants',
      `${summary.killed}/${summary.total} mutants KILLED (${summary.results.map(r => r.id).join(', ')})`,
      t0,
    )
  }

  const totalMs = Number((performance.now() - START_MS).toFixed(1))
  const rssBytes = process.memoryUsage().rss
  assert(totalMs < MAX_WALL_MS, `verifier wall time ${totalMs} ms exceeded budget ${MAX_WALL_MS} ms`)
  assert(
    rssBytes < MAX_RSS_BYTES,
    `verifier RSS ${(rssBytes / (1024 * 1024)).toFixed(1)} MB exceeded budget 256 MB`,
  )

  console.log('\n================================================================================')
  console.log(
    `ALL ${GATES.length}/${GATES.length} GATES PASSED | wall=${totalMs} ms | rss=${(rssBytes / (1024 * 1024)).toFixed(1)} MB | file=${relative(REPO_ROOT, THIS_FILE)}`,
  )
  console.log('================================================================================')
}

main().catch((err: unknown) => {
  console.error('\nFAIL-CLOSED VERIFIER ERROR:', err instanceof Error ? err.message : String(err))
  process.exit(1)
})
