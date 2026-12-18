// Declaration-level Lean 4 proof graph analyzer: extracts exact kernel-elaborated
// type vs body dependencies via `task/explorer/VibeExtract.lean`, inlines compiler
// auxiliaries, computes iterative Tarjan SCCs, reverse-topological transitive cones
// (`cone`, `coneLines`, `typeUsers`, `bodyUsers`, `transitiveUsers`, `height`, `depth`),
// and the virtual-root immediate-dominator tree (`idom`, `exclusiveCount`, `exclusiveLines`)
// rooted at headline theorems to surface structural proof bottlenecks.
//
// Usage:
//   pnpm run build:decl-metrics -- --module Vibe.TernaryHypercube24CellIsotropyAndSpectrum
//   pnpm run build:decl-metrics -- --module Vibe.Foo --output tmp/foo-metrics.json --top 15

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { REPO_ROOT, repoPath } from '@/code/tool/private-path'

export type RawExtractConstant = {
  readonly id: number
  readonly module: string
  readonly kind: string
  readonly typeDeps: readonly number[]
  readonly bodyDeps: readonly number[]
  readonly range?: readonly [number, number, number, number]
  readonly selectionRange?: readonly [number, number, number, number]
  readonly flags?: readonly string[]
  readonly fields?: readonly string[]
  readonly constructors?: readonly string[]
  readonly projection?: string
}

export type ResolvedLeanToolchain = {
  readonly toolchainSpec: string
  readonly expectedDirectoryName: string
  readonly binDirectory: string
  readonly lakeBinary: string
  readonly leanBinary: string
}

export type DeclarationMetricsNode = {
  readonly index: number
  readonly name: string
  readonly fullName: string
  readonly module: string
  readonly kind: string
  readonly startLine: number
  readonly endLine: number
  readonly lines: number
  readonly flags: readonly string[]
  readonly isRoot: boolean
  readonly usedByRoots: boolean
  readonly componentId: number
  readonly typeDepCount: number
  readonly bodyOnlyDepCount: number
  readonly directDepCount: number
  readonly typeUsers: number
  readonly bodyUsers: number
  readonly directUsers: number
  readonly transitiveUsers: number
  readonly cone: number
  readonly coneLines: number
  readonly height: number
  readonly depth: number
  readonly immediateDominatorIndex: number | null
  readonly immediateDominatorName: string | null
  readonly exclusiveCount: number
  readonly exclusiveLines: number
  readonly externalDepCount: number
  readonly externalTheoremDepCount: number
}

export type DeclarationMetricsReport = {
  readonly schema: 'vibe-decl-metrics-v1'
  readonly toolchain: string
  readonly targetModules: readonly string[]
  readonly projectRoots: readonly string[]
  readonly summary: {
    readonly rawConstants: number
    readonly auxiliaryConstants: number
    readonly declarationCount: number
    readonly orphanConstants: number
    readonly edgeCount: number
    readonly typeEdgeCount: number
    readonly bodyOnlyEdgeCount: number
    readonly sccCount: number
    readonly nontrivialCycleCount: number
    readonly nontrivialCycleSizes: readonly number[]
    readonly rootCount: number
    readonly usedByRootsCount: number
    readonly totalLines: number
  }
  readonly nontrivialCycles: readonly (readonly string[])[]
  readonly roots: readonly string[]
  readonly topBottlenecks: readonly DeclarationMetricsNode[]
  readonly declarations: readonly DeclarationMetricsNode[]
}

const PRIVATE_PREFIX_RE = /^_private\.(.*?)\.0\.(.*)$/
const AUXILIARY_COMPONENT_RE = /^(_.*|match_\d+(_\d+)*|proof_\d+(_\d+)*)$/
const HEADLINE_THEOREM_RE = /^thm\d*_/

export function normalizeElanToolchainDirectory(toolchainSpec: string): string {
  return toolchainSpec.trim().replace(/\//g, '--').replace(/:/g, '---')
}

export function resolvePinnedLeanToolchain(proofDirectory: string): ResolvedLeanToolchain {
  const toolchainFile = join(proofDirectory, 'lean-toolchain')
  if (!existsSync(toolchainFile)) {
    throw new Error(`Missing lean-toolchain at ${repoPath(toolchainFile)}`)
  }
  const toolchainSpec = readFileSync(toolchainFile, 'utf8').trim()
  const expectedDirectoryName = normalizeElanToolchainDirectory(toolchainSpec)
  const exeSuffix = process.platform === 'win32' ? '.exe' : ''

  const candidateElanHomes: string[] = []
  const addCandidate = (value: string | undefined): void => {
    if (!value) return
    const trimmed = value.trim()
    if (trimmed.length > 0 && !candidateElanHomes.includes(trimmed)) {
      candidateElanHomes.push(trimmed)
    }
  }

  addCandidate(process.env.ELAN_HOME)
  addCandidate(join(homedir(), '.elan'))
  if (process.env.TEAM_REAL_HOME) {
    addCandidate(join(process.env.TEAM_REAL_HOME, '.elan'))
  }

  for (const elanHome of candidateElanHomes) {
    const binDirectory = join(elanHome, 'toolchains', expectedDirectoryName, 'bin')
    const lakeBinary = join(binDirectory, `lake${exeSuffix}`)
    const leanBinary = join(binDirectory, `lean${exeSuffix}`)
    if (existsSync(lakeBinary) && existsSync(leanBinary)) {
      const verifiedBinDir = verifyBinDirectoryViaLakeEnv(proofDirectory, lakeBinary, binDirectory)
      return {
        toolchainSpec,
        expectedDirectoryName,
        binDirectory: verifiedBinDir,
        lakeBinary: join(verifiedBinDir, `lake${exeSuffix}`),
        leanBinary: join(verifiedBinDir, `lean${exeSuffix}`),
      }
    }
  }

  // Fallback: probe `lake env which lean` directly from PATH.
  const pathProbe = spawnSync(`lake${exeSuffix}`, ['env', 'which', 'lean'], {
    cwd: proofDirectory,
    encoding: 'utf8',
    env: { ...process.env, MIMALLOC_GENERIC_COLLECT: '1000000' },
  })
  if (pathProbe.status === 0 && pathProbe.stdout.trim().length > 0) {
    const leanPath = pathProbe.stdout.trim().split('\n')[0]!.trim()
    const binDirectory = dirname(leanPath)
    const lakeBinary = join(binDirectory, `lake${exeSuffix}`)
    if (existsSync(lakeBinary) && existsSync(leanPath)) {
      return {
        toolchainSpec,
        expectedDirectoryName,
        binDirectory,
        lakeBinary,
        leanBinary: leanPath,
      }
    }
  }

  throw new Error(
    `Pinned Lean toolchain ${toolchainSpec} (${expectedDirectoryName}) not found under ELAN_HOME or ~/.elan/toolchains`,
  )
}

function verifyBinDirectoryViaLakeEnv(
  proofDirectory: string,
  lakeBinary: string,
  fallbackBinDirectory: string,
): string {
  const pathSep = process.platform === 'win32' ? ';' : ':'
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    MIMALLOC_GENERIC_COLLECT: '1000000',
    PATH: `${fallbackBinDirectory}${pathSep}${process.env.PATH ?? ''}`,
  }
  const probe = spawnSync(lakeBinary, ['env', 'which', 'lean'], {
    cwd: proofDirectory,
    encoding: 'utf8',
    env,
  })
  if (probe.status === 0) {
    const resolvedLean = probe.stdout.trim().split('\n')[0]?.trim() ?? ''
    if (resolvedLean.length > 0 && existsSync(resolvedLean)) {
      const resolvedBin = dirname(resolvedLean)
      if (existsSync(join(resolvedBin, 'lake')) || existsSync(join(resolvedBin, 'lake.exe'))) {
        return resolvedBin
      }
    }
  }
  return fallbackBinDirectory
}

function stripPrivatePrefix(fullName: string): string {
  const match = PRIVATE_PREFIX_RE.exec(fullName)
  return match ? match[2]! : fullName
}

function splitLeanName(name: string): string[] {
  const parts: string[] = []
  let current = ''
  let insideGuillemets = false
  for (let i = 0; i < name.length; i++) {
    const ch = name[i]!
    if (ch === '«') {
      insideGuillemets = true
      current += ch
    } else if (ch === '»') {
      insideGuillemets = false
      current += ch
    } else if (ch === '.' && !insideGuillemets) {
      parts.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  parts.push(current)
  return parts
}

function isTransparentAuxiliary(fullName: string): boolean {
  // Strip `_private.<mod>.0.` BEFORE testing auxiliary component names: in Lean 4,
  // `Name.isInternalDetail` returns true for every `_private` theorem, whereas only
  // compiler-generated components (`_proof_1`, `match_1`, `_cstage*`, `_closed_0`, etc.)
  // after the private prefix should be treated as transparent auxiliaries.
  const components = splitLeanName(stripPrivatePrefix(fullName))
  return components.some(component => AUXILIARY_COMPONENT_RE.test(component))
}

function popcount32(value: number): number {
  let x = value >>> 0
  x = x - ((x >>> 1) & 0x55555555)
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333)
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24
}

function popcountBigInt(mask: bigint): number {
  let remaining = mask
  let total = 0
  const lowMask = 0xffffffffn
  while (remaining > 0n) {
    total += popcount32(Number(remaining & lowMask))
    remaining >>= 32n
  }
  return total
}

function sumWeightedBits(mask: bigint, weights: readonly number[]): number {
  let remaining = mask
  let baseIndex = 0
  let total = 0
  const lowMask = 0xffffffffn
  while (remaining > 0n) {
    let chunk = Number(remaining & lowMask) >>> 0
    while (chunk !== 0) {
      const lowestBit = chunk & -chunk
      const bitPosition = 31 - Math.clz32(lowestBit)
      total += weights[baseIndex + bitPosition] ?? 0
      chunk ^= lowestBit
    }
    remaining >>= 32n
    baseIndex += 32
  }
  return total
}

export function computeGraphMetrics(
  nodeCount: number,
  deps: readonly (readonly number[])[],
  linesPerNode: readonly number[],
  roots: readonly number[],
): {
  readonly componentOf: number[]
  readonly componentMembers: number[][]
  readonly nontrivialCycles: number[][]
  readonly cone: number[]
  readonly coneLines: number[]
  readonly transitiveUsers: number[]
  readonly usedByRoots: boolean[]
  readonly height: number[]
  readonly depth: number[]
  readonly immediateDominator: number[]
  readonly exclusiveCount: number[]
  readonly exclusiveLines: number[]
} {
  const sortedDeps = deps.map(list => [...list].sort((a, b) => a - b))
  const rootSet = new Set(roots)
  const users: number[][] = Array.from({ length: nodeCount }, () => [])
  for (let i = 0; i < nodeCount; i++) {
    for (const target of sortedDeps[i]!) {
      users[target]!.push(i)
    }
  }

  // Iterative Tarjan SCC; component IDs are produced in reverse topological order
  // (dependencies always receive smaller component IDs than their users).
  const visitIndex = new Int32Array(nodeCount)
  const lowLink = new Int32Array(nodeCount)
  const onStack = new Uint8Array(nodeCount)
  const componentOf = new Array<number>(nodeCount).fill(-1)
  const tarjanStack: number[] = []
  let nextVisitIndex = 1
  let componentCount = 0

  for (let start = 0; start < nodeCount; start++) {
    if (visitIndex[start] !== 0) continue
    const workStack: Array<{ node: number; edgeCursor: number }> = [{ node: start, edgeCursor: 0 }]

    while (workStack.length > 0) {
      const frame = workStack.pop()!
      const v = frame.node
      let cursor = frame.edgeCursor

      if (cursor === 0) {
        visitIndex[v] = nextVisitIndex
        lowLink[v] = nextVisitIndex
        nextVisitIndex += 1
        tarjanStack.push(v)
        onStack[v] = 1
      }

      const outgoing = sortedDeps[v]!
      let descended = false
      while (cursor < outgoing.length) {
        const w = outgoing[cursor]!
        cursor += 1
        if (visitIndex[w] === 0) {
          workStack.push({ node: v, edgeCursor: cursor })
          workStack.push({ node: w, edgeCursor: 0 })
          descended = true
          break
        } else if (onStack[w] === 1) {
          if (visitIndex[w]! < lowLink[v]!) lowLink[v] = visitIndex[w]!
        }
      }

      if (descended) continue

      if (lowLink[v] === visitIndex[v]) {
        while (true) {
          const w = tarjanStack.pop()!
          onStack[w] = 0
          componentOf[w] = componentCount
          if (w === v) break
        }
        componentCount += 1
      }

      if (workStack.length > 0) {
        const parent = workStack[workStack.length - 1]!.node
        if (lowLink[v]! < lowLink[parent]!) {
          lowLink[parent] = lowLink[v]!
        }
      }
    }
  }

  const componentMembers: number[][] = Array.from({ length: componentCount }, () => [])
  for (let v = 0; v < nodeCount; v++) {
    componentMembers[componentOf[v]!]!.push(v)
  }
  const nontrivialCycles = componentMembers
    .filter(members => members.length > 1)
    .sort((a, b) => b.length - a.length)

  // Dependency cones as BigInt bitsets over condensation DAG (bottom-up).
  const coneMask: bigint[] = new Array<bigint>(componentCount).fill(0n)
  for (let cid = 0; cid < componentCount; cid++) {
    let mask = 0n
    for (const v of componentMembers[cid]!) {
      mask |= 1n << BigInt(v)
      for (const w of sortedDeps[v]!) {
        const depCid = componentOf[w]!
        if (depCid !== cid) mask |= coneMask[depCid]!
      }
    }
    coneMask[cid] = mask
  }

  const cone = new Array<number>(nodeCount).fill(0)
  const coneLines = new Array<number>(nodeCount).fill(0)
  for (let cid = 0; cid < componentCount; cid++) {
    const mask = coneMask[cid]!
    const count = popcountBigInt(mask)
    const weighted = sumWeightedBits(mask, linesPerNode)
    for (const v of componentMembers[cid]!) {
      cone[v] = count - 1
      coneLines[v] = weighted
    }
  }

  // Transitive users as BigInt bitsets (top-down).
  const userMask: bigint[] = new Array<bigint>(componentCount).fill(0n)
  for (let cid = componentCount - 1; cid >= 0; cid--) {
    let mask = 0n
    for (const v of componentMembers[cid]!) {
      mask |= 1n << BigInt(v)
      for (const w of users[v]!) {
        const userCid = componentOf[w]!
        if (userCid !== cid) mask |= userMask[userCid]!
      }
    }
    userMask[cid] = mask
  }
  const transitiveUsers = new Array<number>(nodeCount).fill(0)
  for (let v = 0; v < nodeCount; v++) {
    transitiveUsers[v] = popcountBigInt(userMask[componentOf[v]!]!) - 1
  }

  // Reachability from headline roots.
  let rootConeMask = 0n
  for (const root of roots) {
    rootConeMask |= coneMask[componentOf[root]!]!
  }
  const usedByRoots = new Array<boolean>(nodeCount).fill(false)
  for (let v = 0; v < nodeCount; v++) {
    usedByRoots[v] = ((rootConeMask >> BigInt(v)) & 1n) === 1n
  }

  // Height above leaves (longest downward chain) and depth below roots (longest chain from roots).
  const height = new Array<number>(nodeCount).fill(0)
  for (let cid = 0; cid < componentCount; cid++) {
    let best = 0
    for (const v of componentMembers[cid]!) {
      for (const w of sortedDeps[v]!) {
        if (componentOf[w] !== cid) {
          best = Math.max(best, height[w]! + 1)
        }
      }
    }
    for (const v of componentMembers[cid]!) height[v] = best
  }

  const depth = new Array<number>(nodeCount).fill(-1)
  for (let cid = componentCount - 1; cid >= 0; cid--) {
    let best = -1
    for (const v of componentMembers[cid]!) {
      if (rootSet.has(v)) best = Math.max(best, 0)
      for (const w of users[v]!) {
        if (componentOf[w] !== cid && depth[w]! >= 0) {
          best = Math.max(best, depth[w]! + 1)
        }
      }
    }
    for (const v of componentMembers[cid]!) depth[v] = best
  }

  // Virtual-root immediate dominator tree on the condensation DAG (Cooper-Harvey-Kennedy / LCA
  // in topological order from the virtual root above all headline roots).
  const virtualRoot = componentCount
  const compIdom = new Array<number>(componentCount + 1).fill(-1)
  const compDepth = new Array<number>(componentCount + 1).fill(0)
  compIdom[virtualRoot] = virtualRoot

  const lca = (left: number, right: number): number => {
    let a = left
    let b = right
    while (a !== b) {
      if (compDepth[a]! < compDepth[b]!) b = compIdom[b]!
      else a = compIdom[a]!
    }
    return a
  }

  const rootComponents = new Set(roots.map(r => componentOf[r]!))
  for (let cid = componentCount - 1; cid >= 0; cid--) {
    const predecessors = new Set<number>()
    if (rootComponents.has(cid)) predecessors.add(virtualRoot)
    for (const v of componentMembers[cid]!) {
      for (const w of users[v]!) {
        const userCid = componentOf[w]!
        if (userCid !== cid && compIdom[userCid] !== -1) {
          predecessors.add(userCid)
        }
      }
    }
    if (predecessors.size === 0) continue
    const iter = predecessors.values()
    let dom = iter.next().value as number
    for (const pred of iter) {
      dom = lca(dom, pred)
    }
    compIdom[cid] = dom
    compDepth[cid] = compDepth[dom]! + 1
  }

  const immediateDominator = new Array<number>(nodeCount).fill(-1)
  for (let v = 0; v < nodeCount; v++) {
    const domCid = compIdom[componentOf[v]!]!
    if (domCid === -1 || domCid === virtualRoot) {
      immediateDominator[v] = -1
    } else {
      immediateDominator[v] = Math.min(...componentMembers[domCid]!)
    }
  }

  // Exclusive dominated subtree counts and source lines (bottom-up by decreasing dominator depth).
  const domCount = new Array<number>(componentCount).fill(1)
  const domLines = new Array<number>(componentCount).fill(0)
  for (let cid = 0; cid < componentCount; cid++) {
    let sum = 0
    for (const v of componentMembers[cid]!) sum += linesPerNode[v]!
    domLines[cid] = sum
  }

  const componentsByDepthDesc = Array.from({ length: componentCount }, (_, idx) => idx).sort(
    (a, b) => compDepth[b]! - compDepth[a]!,
  )
  for (const cid of componentsByDepthDesc) {
    const domCid = compIdom[cid]!
    if (domCid !== -1 && domCid !== virtualRoot) {
      domCount[domCid] = domCount[domCid]! + domCount[cid]! + componentMembers[cid]!.length - 1
      domLines[domCid] = domLines[domCid]! + domLines[cid]!
    }
  }

  const exclusiveCount = new Array<number>(nodeCount).fill(0)
  const exclusiveLines = new Array<number>(nodeCount).fill(0)
  for (let v = 0; v < nodeCount; v++) {
    const cid = componentOf[v]!
    exclusiveCount[v] = domCount[cid]! - 1
    exclusiveLines[v] = domLines[cid]!
  }

  return {
    componentOf,
    componentMembers,
    nontrivialCycles,
    cone,
    coneLines,
    transitiveUsers,
    usedByRoots,
    height,
    depth,
    immediateDominator,
    exclusiveCount,
    exclusiveLines,
  }
}

function runVibeExtract(
  proofDirectory: string,
  toolchain: ResolvedLeanToolchain,
  targetModules: readonly string[],
  projectRoots: readonly string[],
): string {
  const extractTemplatePath = join(REPO_ROOT, 'task', 'explorer', 'VibeExtract.lean')
  if (!existsSync(extractTemplatePath)) {
    throw new Error(`Missing extractor source: ${repoPath(extractTemplatePath)}`)
  }
  const extractBody = readFileSync(extractTemplatePath, 'utf8')
  const scratchDir = join(REPO_ROOT, 'tmp')
  mkdirSync(scratchDir, { recursive: true })

  const slug = targetModules
    .join('-')
    .replace(/[^A-Za-z0-9._-]+/g, '_')
    .slice(0, 80)
  const wrapperPath = join(scratchDir, `vibe-extract-${slug}.lean`)
  const jsonlPath = join(scratchDir, `vibe-extract-${slug}.jsonl`)

  // Use `import all` inside a `module` header only if every requested module is a Lean 4.35
  // `module` file? Note: plain non-`module` Lean files can import both `module` and plain files,
  // and `import Lean` + `#eval CommandElabM` works directly without `meta` annotations.
  // Check whether `import` in a plain file loads all exported + module constants cleanly.
  const importHeader = [
    'import Lean',
    ...targetModules.map(mod => `import ${mod}`),
    '',
  ].join('\n')

  writeFileSync(wrapperPath, `${importHeader}${extractBody}`, 'utf8')

  const pathSep = process.platform === 'win32' ? ';' : ':'
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    MIMALLOC_GENERIC_COLLECT: '1000000',
    VIBE_EXTRACT_OUT: jsonlPath,
    VIBE_EXTRACT_ROOTS: projectRoots.join(','),
    PATH: `${toolchain.binDirectory}${pathSep}${process.env.PATH ?? ''}`,
  }

  const run = spawnSync(toolchain.lakeBinary, ['env', toolchain.leanBinary, wrapperPath], {
    cwd: proofDirectory,
    encoding: 'utf8',
    env,
    maxBuffer: 128 * 1024 * 1024,
  })

  if (run.error) {
    throw new Error(`Failed to spawn lake env lean: ${run.error.message}`)
  }
  if (run.status !== 0) {
    const stderr = (run.stderr ?? '').trim()
    const stdout = (run.stdout ?? '').trim()
    throw new Error(
      `VibeExtract.lean failed (exit ${run.status ?? 1}):\n${stderr || stdout}`.trim(),
    )
  }
  if (!existsSync(jsonlPath)) {
    throw new Error(`VibeExtract.lean did not produce output file: ${repoPath(jsonlPath)}`)
  }
  return jsonlPath
}

function buildMetricsFromExtract(
  jsonlPath: string,
  toolchainSpec: string,
  targetModules: readonly string[],
  projectRoots: readonly string[],
  topCount: number,
): DeclarationMetricsReport {
  const lines = readFileSync(jsonlPath, 'utf8')
    .split('\n')
    .filter(line => line.trim().length > 0)

  const rawConstants: RawExtractConstant[] = []
  let names: string[] = []
  let externalRaw: Array<[number, string, number]> = []

  for (const line of lines) {
    const parsed = JSON.parse(line) as Record<string, unknown>
    if (Array.isArray(parsed.names)) {
      names = parsed.names as string[]
    } else if (Array.isArray(parsed.modules)) {
      // Module list available if needed for cross-module lookup.
    } else if (Array.isArray(parsed.external)) {
      externalRaw = parsed.external as Array<[number, string, number]>
    } else if (typeof parsed.id === 'number') {
      rawConstants.push(parsed as unknown as RawExtractConstant)
    }
  }

  const constById = new Map<number, RawExtractConstant>()
  for (const constant of rawConstants) {
    constById.set(constant.id, constant)
  }

  const transparent = new Set<number>()
  for (const constant of rawConstants) {
    const fullName = names[constant.id] ?? ''
    if (isTransparentAuxiliary(fullName)) {
      transparent.add(constant.id)
    }
  }

  const externalKindById = new Map<number, string>()
  for (const [extId, extKind] of externalRaw) {
    externalKindById.set(extId, extKind)
  }

  // Group constants with source ranges per module into declaration nodes (collapsing nested
  // generated constants into their outer enclosing declaration).
  const byModule = new Map<string, RawExtractConstant[]>()
  for (const constant of rawConstants) {
    const list = byModule.get(constant.module)
    if (list) list.push(constant)
    else byModule.set(constant.module, [constant])
  }

  type WorkingNode = {
    name: string
    fullName: string
    module: string
    kind: string
    startLine: number
    endLine: number
    flags: string[]
    primaryId: number
    members: number[]
  }

  const nodes: WorkingNode[] = []
  const owner = new Map<number, number>()

  const compareTuple = (a: readonly number[], b: readonly number[]): number => {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      if (a[i]! !== b[i]!) return a[i]! - b[i]!
    }
    return a.length - b.length
  }

  const sortedModules = [...byModule.keys()].sort((a, b) => a.localeCompare(b))
  for (const modName of sortedModules) {
    const modConstants = byModule.get(modName)!
    const ranged = modConstants.filter(c => c.range !== undefined)
    ranged.sort((a, b) => {
      const ra = a.range!
      const rb = b.range!
      return (
        ra[0] - rb[0] ||
        ra[1] - rb[1] ||
        rb[2] - ra[2] ||
        rb[3] - ra[3] ||
        (names[a.id] ?? '').localeCompare(names[b.id] ?? '')
      )
    })

    const groups: Array<{
      range: readonly [number, number, number, number]
      members: RawExtractConstant[]
    }> = []

    for (const constant of ranged) {
      const r = constant.range!
      if (groups.length > 0) {
        const last = groups[groups.length - 1]!
        const t = last.range
        const startsAfter = r[0] > t[0] || (r[0] === t[0] && r[1] >= t[1])
        const endsBefore = r[2] < t[2] || (r[2] === t[2] && r[3] <= t[3])
        if (startsAfter && endsBefore) {
          last.members.push(constant)
          continue
        }
      }
      groups.push({ range: r, members: [constant] })
    }

    for (const group of groups) {
      const r = group.range
      const score = (c: RawExtractConstant): number[] => {
        const nm = stripPrivatePrefix(names[c.id] ?? '')
        const exactRange =
          c.range &&
          c.range[0] === r[0] &&
          c.range[1] === r[1] &&
          c.range[2] === r[2] &&
          c.range[3] === r[3]
            ? 0
            : 1
        const auxPenalty = transparent.has(c.id) ? 1 : 0
        const subKindPenalty = c.kind === 'ctor' || c.kind === 'rec' ? 1 : 0
        return [exactRange, auxPenalty, subKindPenalty, nm.length]
      }

      let primary = group.members[0]!
      let bestScore = score(primary)
      for (let i = 1; i < group.members.length; i++) {
        const candidate = group.members[i]!
        const candidateScore = score(candidate)
        if (compareTuple(candidateScore, bestScore) < 0) {
          primary = candidate
          bestScore = candidateScore
        }
      }

      const nodeIndex = nodes.length
      const fullName = names[primary.id] ?? ''
      nodes.push({
        name: stripPrivatePrefix(fullName),
        fullName,
        module: modName,
        kind: primary.kind,
        startLine: r[0],
        endLine: r[2],
        flags: [...(primary.flags ?? [])],
        primaryId: primary.id,
        members: [],
      })
      for (const member of group.members) {
        owner.set(member.id, nodeIndex)
      }
    }
  }

  // Attach constants without source ranges (such as equation lemmas `foo.eq_1`, compiler
  // proofs `foo._proof_1`, or recursors) by walking up the Lean name hierarchy.
  const idByFullName = new Map<string, number>()
  for (const constant of rawConstants) {
    idByFullName.set(names[constant.id] ?? '', constant.id)
  }
  const anyIdByName = new Map<string, number>()
  for (let i = 0; i < names.length; i++) {
    anyIdByName.set(names[i]!, i)
  }

  const aliasToExternal = new Map<number, number>()
  let orphanConstants = 0
  for (const constant of rawConstants) {
    if (owner.has(constant.id)) continue
    const components = splitLeanName(names[constant.id] ?? '')
    let matched = false
    while (components.length > 1) {
      components.pop()
      const parentName = components.join('.')
      const parentProjectId = idByFullName.get(parentName)
      if (parentProjectId !== undefined && owner.has(parentProjectId)) {
        owner.set(constant.id, owner.get(parentProjectId)!)
        matched = true
        break
      }
      const anyParentId = anyIdByName.get(parentName)
      if (parentProjectId === undefined && anyParentId !== undefined && externalKindById.has(anyParentId)) {
        aliasToExternal.set(constant.id, anyParentId)
        matched = true
        break
      }
    }
    if (!matched) {
      if (!transparent.has(constant.id)) {
        // Standalone range-less project declaration: promote into its own 1-line node so
        // non-auxiliary constants from module builds without declRangeExt metadata stay visible.
        const nodeIndex = nodes.length
        const fullName = names[constant.id] ?? ''
        nodes.push({
          name: stripPrivatePrefix(fullName),
          fullName,
          module: constant.module,
          kind: constant.kind,
          startLine: 0,
          endLine: 0,
          flags: [...(constant.flags ?? [])],
          primaryId: constant.id,
          members: [],
        })
        owner.set(constant.id, nodeIndex)
        orphanConstants += 1
      } else {
        transparent.add(constant.id)
      }
    }
  }

  for (const constant of rawConstants) {
    if (!owner.has(constant.id) && !aliasToExternal.has(constant.id)) {
      transparent.add(constant.id)
    }
  }

  for (const [constId, nodeIndex] of owner.entries()) {
    if (!transparent.has(constId)) {
      nodes[nodeIndex]!.members.push(constId)
    }
  }

  // Canonical deterministic node ordering by (module, startLine, endLine, name).
  const order = Array.from({ length: nodes.length }, (_, idx) => idx).sort((a, b) => {
    const na = nodes[a]!
    const nb = nodes[b]!
    return (
      na.module.localeCompare(nb.module) ||
      na.startLine - nb.startLine ||
      na.endLine - nb.endLine ||
      na.name.localeCompare(nb.name)
    )
  })
  const remap = new Map<number, number>()
  for (let newIndex = 0; newIndex < order.length; newIndex++) {
    remap.set(order[newIndex]!, newIndex)
  }
  const orderedNodes = order.map(oldIndex => nodes[oldIndex]!)
  for (const [constId, oldNodeIndex] of owner.entries()) {
    owner.set(constId, remap.get(oldNodeIndex)!)
  }

  const nodeCount = orderedNodes.length

  // Expand transparent compiler auxiliaries transitively onto owning declarations.
  const expandCache = new Map<number, Set<number>>()
  const expandAuxiliary = (constId: number): Set<number> => {
    const cached = expandCache.get(constId)
    if (cached) return cached
    const placeholder = new Set<number>()
    expandCache.set(constId, placeholder)
    const info = constById.get(constId)
    if (info) {
      for (const dep of [...info.typeDeps, ...info.bodyDeps]) {
        if (transparent.has(dep)) {
          for (const nested of expandAuxiliary(dep)) placeholder.add(nested)
        } else {
          placeholder.add(dep)
        }
      }
    }
    return placeholder
  }

  const resolveDeps = (ids: readonly number[]): Set<number> => {
    const out = new Set<number>()
    for (const id of ids) {
      if (transparent.has(id)) {
        for (const nested of expandAuxiliary(id)) {
          out.add(aliasToExternal.get(nested) ?? nested)
        }
      } else {
        out.add(aliasToExternal.get(id) ?? id)
      }
    }
    return out
  }

  const typeDepsByNode: Set<number>[] = Array.from({ length: nodeCount }, () => new Set())
  const bodyOnlyDepsByNode: Set<number>[] = Array.from({ length: nodeCount }, () => new Set())
  const externalRefsByNode: Set<number>[] = Array.from({ length: nodeCount }, () => new Set())

  for (let nodeIndex = 0; nodeIndex < nodeCount; nodeIndex++) {
    const node = orderedNodes[nodeIndex]!
    const sigResolved = new Set<number>()
    const bodyResolved = new Set<number>()

    const memberIds = node.members.length > 0 ? node.members : [node.primaryId]
    for (const constId of memberIds) {
      const info = constById.get(constId)
      if (!info) continue
      for (const target of resolveDeps(info.typeDeps)) sigResolved.add(target)
      for (const target of resolveDeps(info.bodyDeps)) bodyResolved.add(target)
    }

    for (const targetConst of sigResolved) {
      const targetNode = owner.get(targetConst)
      if (targetNode === undefined) {
        if (!constById.has(targetConst)) externalRefsByNode[nodeIndex]!.add(targetConst)
      } else if (targetNode !== nodeIndex) {
        typeDepsByNode[nodeIndex]!.add(targetNode)
      }
    }

    for (const targetConst of bodyResolved) {
      const targetNode = owner.get(targetConst)
      if (targetNode === undefined) {
        if (!constById.has(targetConst)) externalRefsByNode[nodeIndex]!.add(targetConst)
      } else if (targetNode !== nodeIndex && !typeDepsByNode[nodeIndex]!.has(targetNode)) {
        bodyOnlyDepsByNode[nodeIndex]!.add(targetNode)
      }
    }
  }

  const combinedDeps: number[][] = Array.from({ length: nodeCount }, (_, i) => {
    const union = new Set<number>([...typeDepsByNode[i]!, ...bodyOnlyDepsByNode[i]!])
    return [...union].sort((a, b) => a - b)
  })

  const typeUsers = new Array<number>(nodeCount).fill(0)
  const bodyUsers = new Array<number>(nodeCount).fill(0)
  let typeEdgeCount = 0
  let bodyOnlyEdgeCount = 0

  for (let i = 0; i < nodeCount; i++) {
    for (const target of typeDepsByNode[i]!) {
      typeUsers[target] = typeUsers[target]! + 1
      typeEdgeCount += 1
    }
    for (const target of bodyOnlyDepsByNode[i]!) {
      bodyUsers[target] = bodyUsers[target]! + 1
      bodyOnlyEdgeCount += 1
    }
  }

  const linesPerNode = orderedNodes.map(node =>
    node.startLine > 0 && node.endLine >= node.startLine ? node.endLine - node.startLine + 1 : 1,
  )

  // Determine headline roots for immediate-dominator analysis:
  // all public `thm_*` / `thm<k>_*` theorems inside the target module(s) (with clean fallback
  // to all public `thm` declarations in the target module(s) if none match `thm_*`).
  const targetModuleSet = new Set(targetModules)
  const inTargetScope = (node: WorkingNode): boolean =>
    targetModuleSet.has(node.module) ||
    targetModules.some(target => node.module.startsWith(`${target}.`))

  let rootIndices = orderedNodes
    .map((node, index) => ({ node, index }))
    .filter(({ node }) => {
      if (!inTargetScope(node)) return false
      if (node.kind !== 'thm') return false
      if (node.flags.includes('private')) return false
      const shortName = splitLeanName(node.name).pop() ?? node.name
      return HEADLINE_THEOREM_RE.test(shortName)
    })
    .map(({ index }) => index)

  if (rootIndices.length === 0) {
    rootIndices = orderedNodes
      .map((node, index) => ({ node, index }))
      .filter(({ node }) => inTargetScope(node) && node.kind === 'thm' && !node.flags.includes('private'))
      .map(({ index }) => index)
  }

  if (rootIndices.length === 0) {
    rootIndices = orderedNodes
      .map((node, index) => ({ node, index }))
      .filter(({ node }) => inTargetScope(node))
      .map(({ index }) => index)
  }

  const rootSet = new Set(rootIndices)
  const metrics = computeGraphMetrics(nodeCount, combinedDeps, linesPerNode, rootIndices)

  const declarations: DeclarationMetricsNode[] = orderedNodes.map((node, i) => {
    const idomIdx = metrics.immediateDominator[i]!
    const extSet = externalRefsByNode[i]!
    let extTheorems = 0
    for (const extId of extSet) {
      if (externalKindById.get(extId) === 'thm') extTheorems += 1
    }
    return {
      index: i,
      name: node.name,
      fullName: node.fullName,
      module: node.module,
      kind: node.kind,
      startLine: node.startLine,
      endLine: node.endLine,
      lines: linesPerNode[i]!,
      flags: node.flags,
      isRoot: rootSet.has(i),
      usedByRoots: metrics.usedByRoots[i]!,
      componentId: metrics.componentOf[i]!,
      typeDepCount: typeDepsByNode[i]!.size,
      bodyOnlyDepCount: bodyOnlyDepsByNode[i]!.size,
      directDepCount: combinedDeps[i]!.length,
      typeUsers: typeUsers[i]!,
      bodyUsers: bodyUsers[i]!,
      directUsers: typeUsers[i]! + bodyUsers[i]!,
      transitiveUsers: metrics.transitiveUsers[i]!,
      cone: metrics.cone[i]!,
      coneLines: metrics.coneLines[i]!,
      height: metrics.height[i]!,
      depth: metrics.depth[i]!,
      immediateDominatorIndex: idomIdx >= 0 ? idomIdx : null,
      immediateDominatorName: idomIdx >= 0 ? orderedNodes[idomIdx]!.name : null,
      exclusiveCount: metrics.exclusiveCount[i]!,
      exclusiveLines: metrics.exclusiveLines[i]!,
      externalDepCount: extSet.size,
      externalTheoremDepCount: extTheorems,
    }
  })

  const topBottlenecks = [...declarations]
    .filter(d => d.usedByRoots)
    .sort(
      (a, b) =>
        b.exclusiveCount - a.exclusiveCount ||
        b.exclusiveLines - a.exclusiveLines ||
        b.cone - a.cone ||
        b.transitiveUsers - a.transitiveUsers ||
        a.name.localeCompare(b.name),
    )
    .slice(0, topCount)

  const nontrivialCycles = metrics.nontrivialCycles.map(members =>
    members.map(idx => orderedNodes[idx]!.name),
  )

  return {
    schema: 'vibe-decl-metrics-v1',
    toolchain: toolchainSpec,
    targetModules,
    projectRoots,
    summary: {
      rawConstants: rawConstants.length,
      auxiliaryConstants: transparent.size,
      declarationCount: nodeCount,
      orphanConstants,
      edgeCount: typeEdgeCount + bodyOnlyEdgeCount,
      typeEdgeCount,
      bodyOnlyEdgeCount,
      sccCount: metrics.componentMembers.length,
      nontrivialCycleCount: nontrivialCycles.length,
      nontrivialCycleSizes: nontrivialCycles.map(c => c.length),
      rootCount: rootIndices.length,
      usedByRootsCount: declarations.filter(d => d.usedByRoots).length,
      totalLines: linesPerNode.reduce((acc, value) => acc + value, 0),
    },
    nontrivialCycles,
    roots: rootIndices.map(idx => orderedNodes[idx]!.name),
    topBottlenecks,
    declarations,
  }
}

function parseCliArguments(argv: readonly string[]): {
  readonly modules: string[]
  readonly roots: string[]
  readonly outputPath: string
  readonly topCount: number
  readonly json: boolean
} {
  const modules: string[] = []
  let roots: string[] = ['Vibe', 'Work']
  let outputPath = join(REPO_ROOT, 'tmp', 'decl-metrics.json')
  let topCount = 10
  let json = false

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]!
    if (token === '--') continue
    if (token === '--module') {
      const value = argv[i + 1]
      if (!value || value.startsWith('--')) throw new Error('Missing value after --module')
      for (const item of value.split(',')) {
        const trimmed = item.trim()
        if (trimmed) modules.push(trimmed)
      }
      i += 1
    } else if (token.startsWith('--module=')) {
      for (const item of token.slice('--module='.length).split(',')) {
        const trimmed = item.trim()
        if (trimmed) modules.push(trimmed)
      }
    } else if (token === '--roots') {
      const value = argv[i + 1]
      if (!value || value.startsWith('--')) throw new Error('Missing value after --roots')
      roots = value
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
      i += 1
    } else if (token.startsWith('--roots=')) {
      roots = token
        .slice('--roots='.length)
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
    } else if (token === '--output') {
      const value = argv[i + 1]
      if (!value || value.startsWith('--')) throw new Error('Missing value after --output')
      outputPath = resolve(REPO_ROOT, value)
      i += 1
    } else if (token.startsWith('--output=')) {
      outputPath = resolve(REPO_ROOT, token.slice('--output='.length))
    } else if (token === '--top') {
      const value = argv[i + 1]
      if (!value || value.startsWith('--')) throw new Error('Missing value after --top')
      topCount = Number.parseInt(value, 10)
      if (!Number.isFinite(topCount) || topCount <= 0) {
        throw new Error(`Invalid --top count: ${value}`)
      }
      i += 1
    } else if (token.startsWith('--top=')) {
      topCount = Number.parseInt(token.slice('--top='.length), 10)
      if (!Number.isFinite(topCount) || topCount <= 0) {
        throw new Error(`Invalid --top count: ${token}`)
      }
    } else if (token === '--json') {
      json = true
    } else if (token === '--help') {
      console.log(
        [
          'Usage: pnpm run build:decl-metrics -- [options]',
          '',
          'Options:',
          '  --module <Vibe.Foo>    Lean module(s) to extract and analyze (default: Vibe)',
          '  --roots <Vibe,Work>    Comma-separated namespace prefixes (default: Vibe,Work)',
          '  --output <path>        Output JSON path (default: tmp/decl-metrics.json)',
          '  --top <count>          Number of top dominator bottlenecks to print (default: 10)',
          '  --json                 Print full JSON report to stdout',
        ].join('\n'),
      )
      process.exit(0)
    } else {
      throw new Error(`Unknown argument: ${token}`)
    }
  }

  return {
    modules: modules.length > 0 ? modules : ['Vibe'],
    roots,
    outputPath,
    topCount,
    json,
  }
}

function main(): void {
  const parsed = parseCliArguments(process.argv.slice(2))
  const proofDirectory = join(REPO_ROOT, 'code', 'proof')
  const toolchain = resolvePinnedLeanToolchain(proofDirectory)

  const startedAt = Date.now()
  const jsonlPath = runVibeExtract(proofDirectory, toolchain, parsed.modules, parsed.roots)
  const report = buildMetricsFromExtract(
    jsonlPath,
    toolchain.toolchainSpec,
    parsed.modules,
    parsed.roots,
    parsed.topCount,
  )
  const elapsedSeconds = ((Date.now() - startedAt) / 1000).toFixed(2)

  mkdirSync(dirname(parsed.outputPath), { recursive: true })
  writeFileSync(parsed.outputPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8')

  if (parsed.json) {
    console.log(JSON.stringify(report, null, 2))
    return
  }

  const s = report.summary
  console.log(
    `build:decl-metrics  modules=[${parsed.modules.join(', ')}] toolchain=${report.toolchain} elapsed=${elapsedSeconds}s`,
  )
  console.log(
    `build:decl-metrics  declarations=${s.declarationCount} (rawConstants=${s.rawConstants}, auxiliariesInlined=${s.auxiliaryConstants}, orphans=${s.orphanConstants}), edges=${s.edgeCount} (type=${s.typeEdgeCount}, bodyOnly=${s.bodyOnlyEdgeCount})`,
  )
  console.log(
    `build:decl-metrics  sccs=${s.sccCount}, nontrivialCycles=${s.nontrivialCycleCount}${s.nontrivialCycleSizes.length > 0 ? ` (sizes=${s.nontrivialCycleSizes.join(',')})` : ''}, roots=${s.rootCount}, usedByRoots=${s.usedByRootsCount}/${s.declarationCount}, totalLines=${s.totalLines}`,
  )
  console.log(`build:decl-metrics  output -> ${repoPath(parsed.outputPath)}`)

  if (report.topBottlenecks.length > 0) {
    console.log(`\nTop ${report.topBottlenecks.length} Dominator / Bottleneck Declarations:`)
    console.log(
      '  #  excl  exclLoc  cone  coneLoc  tUsers  tyUsr  bdUsr  h   d   kind  declaration',
    )
    for (let i = 0; i < report.topBottlenecks.length; i++) {
      const node = report.topBottlenecks[i]!
      console.log(
        `  ${String(i + 1).padStart(2)}  ${String(node.exclusiveCount).padStart(4)}  ${String(node.exclusiveLines).padStart(7)}  ${String(node.cone).padStart(4)}  ${String(node.coneLines).padStart(7)}  ${String(node.transitiveUsers).padStart(6)}  ${String(node.typeUsers).padStart(5)}  ${String(node.bodyUsers).padStart(5)}  ${String(node.height).padStart(2)}  ${String(node.depth).padStart(2)}  ${node.kind.padEnd(4)}  ${node.name}${node.isRoot ? ' [ROOT]' : ''}`,
      )
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main()
}
