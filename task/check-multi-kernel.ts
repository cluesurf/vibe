// Multi-kernel independent proof verifier for Lean 4.35.0.
//
// Exports target module theorem cones (or `task/comparator/TierAFlagships.json`) via the
// pinned toolchain's `leanexport`, records the SHA-256 digest and size of the NDJSON export,
// and independently verifies it across all 6 bundled Lean 4.35.0 kernels:
//   1. `leanchecker`          (Lean default C++ kernel, `--from-export` or `--fresh`)
//   2. `leanchecker-paranoid` (Lean paranoid C++ kernel, `--from-export` or `--fresh`)
//   3. `lean4lean`            (Verified Lean-in-Lean kernel, `--import` or `--fresh`)
//   4. `nanoda`               (`nanoda_bin`, independent Rust kernel with strict axiom check)
//   5. `con-leche`            (Formally verified Lean checker, `--verified --jobs=<n>`)
//   6. `con-ron`              (Formally verified Rust arena checker, `--verified --jobs=<n>`)
//
// Usage:
//   pnpm run check:kernels -- --module Vibe.TernaryHypercube24CellIsotropyAndSpectrum
//   pnpm run check:kernels -- --flagships
//   pnpm run check:kernels -- --module Vibe.Foo --kernels leanchecker,nanoda,con-ron --jobs 4

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  closeSync,
  createReadStream,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { REPO_ROOT, repoPath, scrubPrivate } from '@/code/tool/private-path'
import { resolvePinnedLeanToolchain, type ResolvedLeanToolchain } from './build-decl-metrics'
import { stripLeanCommentsPreserveLines } from './check-lean-hygiene'

export type KernelName =
  | 'leanchecker'
  | 'leanchecker-paranoid'
  | 'lean4lean'
  | 'nanoda'
  | 'con-leche'
  | 'con-ron'

export type KernelVerdictStatus = 'PASS' | 'FAIL' | 'DECLINED' | 'SKIPPED'

export type KernelRunResult = {
  readonly kernel: KernelName
  readonly binaryName: string
  readonly status: KernelVerdictStatus
  readonly exitCode: number | null
  readonly durationMilliseconds: number
  readonly detail: string
}

export type MultiKernelReport = {
  readonly schema: 'vibe-multi-kernel-v1'
  readonly toolchain: string
  readonly mode: 'export' | 'fresh'
  readonly targetKind: 'module' | 'flagships'
  readonly moduleName: string
  readonly declarationCount: number
  readonly declarations: readonly string[]
  readonly permittedAxioms: readonly string[]
  readonly exportArtifact: {
    readonly path: string
    readonly bytes: number
    readonly sha256: string
    readonly durationMilliseconds: number
  }
  readonly jobs: number
  readonly results: readonly KernelRunResult[]
  readonly passed: boolean
}

const DEFAULT_KERNELS: readonly KernelName[] = [
  'leanchecker',
  'leanchecker-paranoid',
  'lean4lean',
  'nanoda',
  'con-leche',
  'con-ron',
]

const DEFAULT_PERMITTED_AXIOMS: readonly string[] = [
  'propext',
  'Quot.sound',
  'Classical.choice',
]

type FlagshipsConfig = {
  readonly toolchain?: string
  readonly solution_module: string
  readonly permitted_axioms?: readonly string[]
  readonly theorem_names: readonly string[]
}

function normalizeKernelName(raw: string): KernelName {
  const cleaned = raw.trim().toLowerCase()
  if (cleaned === 'leanchecker') return 'leanchecker'
  if (cleaned === 'leanchecker-paranoid' || cleaned === 'paranoid') return 'leanchecker-paranoid'
  if (cleaned === 'lean4lean') return 'lean4lean'
  if (cleaned === 'nanoda' || cleaned === 'nanoda_bin') return 'nanoda'
  if (cleaned === 'con-leche') return 'con-leche'
  if (cleaned === 'con-ron') return 'con-ron'
  throw new Error(
    `Unknown kernel "${raw}". Valid kernels: ${DEFAULT_KERNELS.join(', ')}`,
  )
}

function binaryNameForKernel(kernel: KernelName): string {
  const suffix = process.platform === 'win32' ? '.exe' : ''
  if (kernel === 'nanoda') return `nanoda_bin${suffix}`
  return `${kernel}${suffix}`
}

/**
 * Extract all public `theorem` / `lemma` fully-qualified names declared inside a Lean module file.
 * Respects nested `namespace` / `section` / `end` blocks and skips `private` declarations.
 */
export function extractPublicTheoremsFromModuleSource(
  proofDirectory: string,
  moduleName: string,
): string[] {
  const sourcePath = join(proofDirectory, ...moduleName.split('.')) + '.lean'
  if (!existsSync(sourcePath)) {
    throw new Error(`Lean source file not found for module ${moduleName}: ${repoPath(sourcePath)}`)
  }
  const raw = readFileSync(sourcePath, 'utf8')
  const cleaned = stripLeanCommentsPreserveLines(raw)
  const lines = cleaned.split('\n')

  type ScopeEntry = { readonly kind: 'namespace' | 'section'; readonly parts: readonly string[] }
  const scopes: ScopeEntry[] = []
  const theorems: string[] = []

  const currentPrefix = (): string => {
    const allParts: string[] = []
    for (const scope of scopes) {
      if (scope.kind === 'namespace') allParts.push(...scope.parts)
    }
    return allParts.join('.')
  }

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.length === 0) continue

    const nsMatch = /^namespace\s+([A-Za-z_][A-Za-z0-9_'.]*)\b/.exec(trimmed)
    if (nsMatch) {
      scopes.push({ kind: 'namespace', parts: nsMatch[1]!.split('.') })
      continue
    }

    const secMatch = /^(?:(?:noncomputable|public|private|scoped)\s+)*section(?:\s+([A-Za-z_][A-Za-z0-9_'.]*))?\b/.exec(
      trimmed,
    )
    if (secMatch && !trimmed.startsWith('section_')) {
      scopes.push({ kind: 'section', parts: secMatch[1] ? secMatch[1].split('.') : [] })
      continue
    }

    const endMatch = /^end(?:\s+([A-Za-z_][A-Za-z0-9_'.]*))?\b/.exec(trimmed)
    if (endMatch) {
      if (scopes.length > 0) {
        const closingName = endMatch[1]
        if (!closingName) {
          scopes.pop()
        } else {
          const closingParts = closingName.split('.')
          let remaining = closingParts.length
          while (scopes.length > 0 && remaining > 0) {
            const top = scopes[scopes.length - 1]!
            scopes.pop()
            if (top.parts.length > 0) {
              remaining -= top.parts.length
            }
          }
        }
      }
      continue
    }

    // Match top-level public theorems/lemmas (skipping `private`).
    if (/^(?:@\[[^\]]*\]\s*)*private\b/.test(trimmed)) continue
    const thmMatch =
      /^(?:@\[[^\]]*\]\s*)*(?:(?:public|protected|noncomputable|nonrec)\s+)*(?:theorem|lemma)\s+([A-Za-z_][A-Za-z0-9_'.]*)\b/.exec(
        trimmed,
      )
    if (thmMatch) {
      const declName = thmMatch[1]!
      const prefix = currentPrefix()
      const fullName = prefix.length > 0 ? `${prefix}.${declName}` : declName
      if (!theorems.includes(fullName)) {
        theorems.push(fullName)
      }
    }
  }

  return theorems
}

async function computeSha256(filePath: string): Promise<string> {
  return await new Promise((resolvePromise, rejectPromise) => {
    const hash = createHash('sha256')
    const stream = createReadStream(filePath)
    stream.on('data', chunk => hash.update(chunk))
    stream.on('error', rejectPromise)
    stream.on('end', () => resolvePromise(hash.digest('hex')))
  })
}

function buildChildEnvironment(toolchain: ResolvedLeanToolchain): NodeJS.ProcessEnv {
  const pathSep = process.platform === 'win32' ? ';' : ':'
  return {
    ...process.env,
    MIMALLOC_GENERIC_COLLECT: '1000000',
    LEAN_ABORT_ON_PANIC: '1',
    PATH: `${toolchain.binDirectory}${pathSep}${process.env.PATH ?? ''}`,
  }
}

function runLeanExport(
  proofDirectory: string,
  toolchain: ResolvedLeanToolchain,
  moduleName: string,
  declarations: readonly string[],
  exportPath: string,
): { readonly durationMilliseconds: number; readonly bytes: number } {
  const suffix = process.platform === 'win32' ? '.exe' : ''
  const leanexportBinary = join(toolchain.binDirectory, `leanexport${suffix}`)
  if (!existsSync(leanexportBinary)) {
    throw new Error(`Missing leanexport binary at ${repoPath(leanexportBinary)}`)
  }

  mkdirSync(dirname(exportPath), { recursive: true })
  const exportArgs =
    declarations.length > 0 ? [moduleName, '--', ...declarations] : [moduleName]

  const startedAt = Date.now()
  const fd = openSync(exportPath, 'w')
  let stderr = ''
  let exitStatus: number | null = null
  let spawnError: Error | undefined

  try {
    const res = spawnSync(toolchain.lakeBinary, ['env', leanexportBinary, ...exportArgs], {
      cwd: proofDirectory,
      env: buildChildEnvironment(toolchain),
      stdio: ['ignore', fd, 'pipe'],
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    })
    stderr = (res.stderr ?? '').trim()
    exitStatus = res.status
    spawnError = res.error
  } finally {
    closeSync(fd)
  }

  const durationMilliseconds = Date.now() - startedAt
  if (spawnError) {
    throw new Error(`Failed to spawn leanexport: ${spawnError.message}`)
  }
  if (exitStatus !== 0) {
    throw new Error(
      `leanexport exited with code ${exitStatus ?? 1} for ${moduleName}: ${scrubPrivate(stderr)}`,
    )
  }

  const stats = statSync(exportPath)
  if (stats.size === 0) {
    throw new Error(`leanexport produced an empty file for ${moduleName}`)
  }
  return { durationMilliseconds, bytes: stats.size }
}

function summarizeKernelOutput(exitCode: number | null, stdout: string, stderr: string): string {
  const cleanLines = (text: string): string[] =>
    text
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)

  const outLines = cleanLines(stdout)
  const errLines = cleanLines(stderr)

  if (exitCode === 0) {
    if (outLines.length > 0) {
      return scrubPrivate(outLines.join(' ').replace(/\s+/g, ' ')).slice(0, 180)
    }
    if (errLines.length > 0) {
      return scrubPrivate(errLines[errLines.length - 1]!).slice(0, 180)
    }
    return ''
  }

  const primary = errLines.length > 0 ? errLines : outLines
  if (primary.length === 0) return ''
  return scrubPrivate(primary.slice(-3).join(' | ').replace(/\s+/g, ' ')).slice(0, 180)
}

function runSingleKernel(options: {
  readonly kernel: KernelName
  readonly toolchain: ResolvedLeanToolchain
  readonly proofDirectory: string
  readonly mode: 'export' | 'fresh'
  readonly moduleName: string
  readonly exportPath: string
  readonly slug: string
  readonly permittedAxioms: readonly string[]
  readonly jobs: number
  readonly allowMissingKernels: boolean
}): KernelRunResult {
  const binaryName = binaryNameForKernel(options.kernel)
  const binaryPath = join(options.toolchain.binDirectory, binaryName)

  if (!existsSync(binaryPath)) {
    return {
      kernel: options.kernel,
      binaryName,
      status: options.allowMissingKernels ? 'SKIPPED' : 'FAIL',
      exitCode: null,
      durationMilliseconds: 0,
      detail: `binary not found in pinned toolchain bin (${binaryName})`,
    }
  }

  const env = buildChildEnvironment(options.toolchain)
  const startedAt = Date.now()
  let cmd = binaryPath
  let args: string[] = []
  let cwd = options.proofDirectory

  if (options.kernel === 'leanchecker') {
    if (options.mode === 'fresh') {
      cmd = options.toolchain.lakeBinary
      args = ['env', binaryPath, '--fresh', options.moduleName]
    } else {
      args = ['--from-export', options.exportPath]
    }
  } else if (options.kernel === 'leanchecker-paranoid') {
    if (options.mode === 'fresh') {
      cmd = options.toolchain.lakeBinary
      args = ['env', binaryPath, '--fresh', options.moduleName]
    } else {
      args = ['--from-export', options.exportPath]
    }
  } else if (options.kernel === 'lean4lean') {
    if (options.mode === 'fresh') {
      cmd = options.toolchain.lakeBinary
      args = ['env', binaryPath, '--fresh', options.moduleName]
    } else {
      args = ['--import', options.exportPath]
    }
  } else if (options.kernel === 'nanoda') {
    const configPath = join(REPO_ROOT, 'tmp', `nanoda-config-${options.slug}.json`)
    mkdirSync(dirname(configPath), { recursive: true })
    const nanodaConfig = {
      use_stdin: false,
      export_file_path: options.exportPath,
      permitted_axioms: [...options.permittedAxioms],
      unpermitted_axiom_hard_error: true,
      num_threads: options.jobs,
      nat_extension: true,
      string_extension: true,
      print_success_message: true,
    }
    writeFileSync(configPath, `${JSON.stringify(nanodaConfig, null, 2)}\n`, 'utf8')
    args = [configPath]
    cwd = dirname(configPath)
  } else if (options.kernel === 'con-leche') {
    args = ['--verified', `--jobs=${options.jobs}`, options.exportPath]
    cwd = dirname(options.exportPath)
  } else if (options.kernel === 'con-ron') {
    args = ['--verified', `--jobs=${options.jobs}`, options.exportPath]
    cwd = dirname(options.exportPath)
  }

  const res = spawnSync(cmd, args, {
    cwd,
    env,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })
  const durationMilliseconds = Date.now() - startedAt

  if (res.error) {
    return {
      kernel: options.kernel,
      binaryName,
      status: 'FAIL',
      exitCode: null,
      durationMilliseconds,
      detail: scrubPrivate(res.error.message),
    }
  }

  const stdout = res.stdout ?? ''
  const stderr = res.stderr ?? ''
  const summary = summarizeKernelOutput(res.status, stdout, stderr)

  if (res.status === 0) {
    return {
      kernel: options.kernel,
      binaryName,
      status: 'PASS',
      exitCode: 0,
      durationMilliseconds,
      detail: summary || 'accepted',
    }
  }

  if (
    res.status === 2 &&
    (options.kernel === 'con-leche' || options.kernel === 'con-ron')
  ) {
    return {
      kernel: options.kernel,
      binaryName,
      status: 'DECLINED',
      exitCode: 2,
      durationMilliseconds,
      detail: summary || 'declined (unsupported construct or unpinned axiom)',
    }
  }

  const signalNote = res.signal ? `signal ${res.signal}` : `exit ${res.status ?? 1}`
  return {
    kernel: options.kernel,
    binaryName,
    status: 'FAIL',
    exitCode: res.status,
    durationMilliseconds,
    detail: summary ? `${signalNote}: ${summary}` : signalNote,
  }
}

function formatDuration(milliseconds: number): string {
  if (milliseconds < 1000) return `${milliseconds}ms`
  return `${(milliseconds / 1000).toFixed(2)}s`
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`
}

function parseCliArguments(argv: readonly string[]): {
  readonly moduleName: string | null
  readonly useFlagships: boolean
  readonly kernels: KernelName[]
  readonly jobs: number
  readonly mode: 'export' | 'fresh'
  readonly fullModule: boolean
  readonly allowMissingKernels: boolean
  readonly json: boolean
  readonly outputPath: string | null
} {
  let moduleName: string | null = null
  let useFlagships = false
  let kernels: KernelName[] = [...DEFAULT_KERNELS]
  let jobs = 4
  let mode: 'export' | 'fresh' = 'export'
  let fullModule = false
  let allowMissingKernels = false
  let json = false
  let outputPath: string | null = null

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]!
    if (token === '--') continue
    if (token === '--module') {
      const value = argv[i + 1]
      if (!value || value.startsWith('--')) throw new Error('Missing value after --module')
      moduleName = value.trim()
      i += 1
    } else if (token.startsWith('--module=')) {
      moduleName = token.slice('--module='.length).trim()
    } else if (token === '--flagships') {
      useFlagships = true
    } else if (token === '--kernels') {
      const value = argv[i + 1]
      if (!value || value.startsWith('--')) throw new Error('Missing value after --kernels')
      kernels = value.split(',').filter(Boolean).map(normalizeKernelName)
      i += 1
    } else if (token.startsWith('--kernels=')) {
      kernels = token
        .slice('--kernels='.length)
        .split(',')
        .filter(Boolean)
        .map(normalizeKernelName)
    } else if (token === '--jobs') {
      const value = argv[i + 1]
      if (!value || value.startsWith('--')) throw new Error('Missing value after --jobs')
      jobs = Number.parseInt(value, 10)
      if (!Number.isFinite(jobs) || jobs <= 0) throw new Error(`Invalid --jobs value: ${value}`)
      i += 1
    } else if (token.startsWith('--jobs=')) {
      jobs = Number.parseInt(token.slice('--jobs='.length), 10)
      if (!Number.isFinite(jobs) || jobs <= 0) throw new Error(`Invalid --jobs value: ${token}`)
    } else if (token === '--mode') {
      const value = argv[i + 1]
      if (value !== 'export' && value !== 'fresh') {
        throw new Error(`Invalid --mode "${value ?? ''}" (expected "export" or "fresh")`)
      }
      mode = value
      i += 1
    } else if (token.startsWith('--mode=')) {
      const value = token.slice('--mode='.length)
      if (value !== 'export' && value !== 'fresh') {
        throw new Error(`Invalid --mode "${value}" (expected "export" or "fresh")`)
      }
      mode = value
    } else if (token === '--full-module') {
      fullModule = true
    } else if (token === '--allow-missing-kernels') {
      allowMissingKernels = true
    } else if (token === '--json') {
      json = true
    } else if (token === '--output') {
      const value = argv[i + 1]
      if (!value || value.startsWith('--')) throw new Error('Missing value after --output')
      outputPath = resolve(REPO_ROOT, value)
      i += 1
    } else if (token.startsWith('--output=')) {
      outputPath = resolve(REPO_ROOT, token.slice('--output='.length))
    } else if (token === '--help') {
      console.log(
        [
          'Usage: pnpm run check:kernels -- [options]',
          '',
          'Options:',
          '  --module <Vibe.Foo>       Verify one Lean module across all selected kernels',
          '  --flagships               Verify task/comparator/TierAFlagships.json (default if no --module)',
          '  --kernels <list>          Comma-separated kernels (default: leanchecker,leanchecker-paranoid,lean4lean,nanoda,con-leche,con-ron)',
          '  --jobs <count>            Worker threads for parallel checkers (default: 4)',
          '  --mode <export|fresh>     Check mode for leanchecker/paranoid/lean4lean (default: export)',
          '  --full-module             Export entire module closure without declaration filtering',
          '  --allow-missing-kernels   Mark missing kernel binaries as SKIPPED instead of FAIL',
          '  --json                    Print machine-readable JSON report to stdout',
          '  --output <path>           Write JSON report to path',
        ].join('\n'),
      )
      process.exit(0)
    } else {
      throw new Error(`Unknown argument: ${token}`)
    }
  }

  if (moduleName && useFlagships) {
    throw new Error('Specify either --module or --flagships, not both')
  }

  return {
    moduleName,
    useFlagships: useFlagships || moduleName === null,
    kernels,
    jobs,
    mode,
    fullModule,
    allowMissingKernels,
    json,
    outputPath,
  }
}

async function main(): Promise<void> {
  const parsed = parseCliArguments(process.argv.slice(2))
  const proofDirectory = join(REPO_ROOT, 'code', 'proof')
  const toolchain = resolvePinnedLeanToolchain(proofDirectory)

  let targetKind: 'module' | 'flagships' = 'flagships'
  let moduleName = 'Vibe'
  let declarations: string[] = []
  let permittedAxioms: readonly string[] = DEFAULT_PERMITTED_AXIOMS

  if (parsed.moduleName) {
    targetKind = 'module'
    moduleName = parsed.moduleName
    if (!parsed.fullModule) {
      declarations = extractPublicTheoremsFromModuleSource(proofDirectory, moduleName)
    }
  } else {
    const flagshipsPath = join(REPO_ROOT, 'task', 'comparator', 'TierAFlagships.json')
    if (!existsSync(flagshipsPath)) {
      throw new Error(`Missing flagship configuration: ${repoPath(flagshipsPath)}`)
    }
    const config = JSON.parse(readFileSync(flagshipsPath, 'utf8')) as FlagshipsConfig
    moduleName = config.solution_module
    declarations = [...config.theorem_names]
    if (Array.isArray(config.permitted_axioms) && config.permitted_axioms.length > 0) {
      permittedAxioms = config.permitted_axioms
    }
  }

  const slug = (targetKind === 'flagships' ? 'tier-a-flagships' : moduleName)
    .replace(/[^A-Za-z0-9._-]+/g, '_')
    .slice(0, 96)
  const exportPath = join(REPO_ROOT, 'tmp', `kernel-export-${slug}.ndjson`)

  const exportMeta = runLeanExport(
    proofDirectory,
    toolchain,
    moduleName,
    declarations,
    exportPath,
  )
  const exportSha256 = await computeSha256(exportPath)

  const results: KernelRunResult[] = []
  for (const kernel of parsed.kernels) {
    results.push(
      runSingleKernel({
        kernel,
        toolchain,
        proofDirectory,
        mode: parsed.mode,
        moduleName,
        exportPath,
        slug,
        permittedAxioms,
        jobs: parsed.jobs,
        allowMissingKernels: parsed.allowMissingKernels,
      }),
    )
  }

  const passed = results.every(r => r.status === 'PASS' || r.status === 'SKIPPED')
  const report: MultiKernelReport = {
    schema: 'vibe-multi-kernel-v1',
    toolchain: toolchain.toolchainSpec,
    mode: parsed.mode,
    targetKind,
    moduleName,
    declarationCount: declarations.length,
    declarations,
    permittedAxioms,
    exportArtifact: {
      path: repoPath(exportPath),
      bytes: exportMeta.bytes,
      sha256: exportSha256,
      durationMilliseconds: exportMeta.durationMilliseconds,
    },
    jobs: parsed.jobs,
    results,
    passed,
  }

  if (parsed.outputPath) {
    mkdirSync(dirname(parsed.outputPath), { recursive: true })
    writeFileSync(parsed.outputPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
  }

  if (parsed.json) {
    console.log(JSON.stringify(report, null, 2))
  } else {
    console.log(
      `check:kernels  target=${targetKind === 'flagships' ? 'TierAFlagships' : moduleName} ` +
        `declarations=${declarations.length > 0 ? declarations.length : 'all'} ` +
        `toolchain=${report.toolchain} mode=${report.mode} jobs=${report.jobs}`,
    )
    console.log(
      `check:kernels  export=${report.exportArtifact.path} ` +
        `size=${formatBytes(report.exportArtifact.bytes)} ` +
        `time=${formatDuration(report.exportArtifact.durationMilliseconds)} ` +
        `sha256=${report.exportArtifact.sha256}`,
    )
    console.log('')
    console.log('  Kernel                Status    Exit  Time       Detail')
    console.log('  --------------------  --------  ----  ---------  ----------------------------------------')
    for (const r of results) {
      const exitLabel = r.exitCode === null ? '-' : String(r.exitCode)
      console.log(
        `  ${r.kernel.padEnd(20)}  ${r.status.padEnd(8)}  ${exitLabel.padStart(4)}  ${formatDuration(r.durationMilliseconds).padEnd(9)}  ${r.detail}`,
      )
    }
    console.log('')
    const passCount = results.filter(r => r.status === 'PASS').length
    const skipCount = results.filter(r => r.status === 'SKIPPED').length
    const declinedCount = results.filter(r => r.status === 'DECLINED').length
    const failCount = results.filter(r => r.status === 'FAIL').length
    const verdict = passed ? 'PASS' : 'FAIL'
    console.log(
      `check:kernels  ${verdict} (${passCount}/${results.length} PASS, ${declinedCount} DECLINED, ${failCount} FAIL, ${skipCount} SKIPPED)`,
    )
  }

  if (!passed) {
    process.exit(1)
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  void main().catch(error => {
    console.error(`check:kernels  ERROR  ${scrubPrivate(error instanceof Error ? error.message : String(error))}`)
    process.exit(1)
  })
}
