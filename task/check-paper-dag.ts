// =================================================================================================
// AUTOMATED PAPER BACKWARD-DAG & EQUATION-TO-VERIFIER CHECKER
// =================================================================================================
//
// Standalone (Node built-ins only), strictly deterministic, zero working-directory dependence
// (resolves repository root via import.meta.url), fast (< 2 s), fail-closed on structural errors.
//
// Parses LaTeX manuscripts (`text/0018-*` through `text/0061-*`, excluding overview monograph `0043`) in exact `\input{...}`
// document order and audits:
//   (a) Strict acyclicity of the theorem, lemma, proposition, corollary, definition, and equation
//       reference graph (0 circular reference cycles via Tarjan SCC).
//   (b) Zero undefined `\ref`, `\eqref`, `\pageref`, `\autoref`, or `\cref` targets and zero
//       duplicate `\label` definitions within each manuscript.
//   (c) Fail-closed cross-reference check of every Lean theorem identifier (`thm_*`) and module
//       (`<Module>.lean`) cited in LaTeX against active headline theorems in
//       `code/proof/comparator.json` and live Lean sources under `code/proof/Vibe/`.
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning task/check-paper-dag.ts
//   npx tsx --no-warnings=ExperimentalWarning task/check-paper-dag.ts --json
// =================================================================================================

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '..')
const COMPARATOR_PATH = join(REPO_ROOT, 'code', 'proof', 'comparator.json')
const VIBE_PROOF_DIR = join(REPO_ROOT, 'code', 'proof', 'Vibe')

interface PaperSpec {
  readonly id: string
  readonly dir: string
  readonly mainTex: string
}

const TARGET_PAPERS: readonly PaperSpec[] = [
  {
    id: '0018',
    dir: 'text/0018-emergent-physics-on-the-fixed-honeycomb',
    mainTex: 'vibe.tex',
  },
  {
    id: '0019',
    dir: 'text/0019-exact-holography-and-dynamics-on-the-honeycomb',
    mainTex: 'vibe.tex',
  },
  {
    id: '0020',
    dir: 'text/0020-reversible-cellular-automata-on-the-4d-honeycomb',
    mainTex: 'paper.tex',
  },
  {
    id: '0021',
    dir: 'text/0021-unique-4d-hyperbolic-honeycomb-flat-horospheres',
    mainTex: 'paper.tex',
  },
  {
    id: '0022',
    dir: 'text/0022-spectral-radius-brackets-3434-coxeter-graph',
    mainTex: 'paper.tex',
  },
  {
    id: '0023',
    dir: 'text/0023-d4-yang-mills-reflection-positivity-and-mass-gap',
    mainTex: 'paper.tex',
  },
  {
    id: '0024',
    dir: 'text/0024-wf4-invariant-collapse-and-lattice-lorentz-protection',
    mainTex: 'paper.tex',
  },
  {
    id: '0025',
    dir: 'text/0025-ternary-holographic-codes-and-4d-toric-memory',
    mainTex: 'paper.tex',
  },
  {
    id: '0026',
    dir: 'text/0026-ballistic-compacton-obstructions-and-cyclotomic-bound-states',
    mainTex: 'paper.tex',
  },
  {
    id: '0027',
    dir: 'text/0027-reversible-agency-architectures-on-3434',
    mainTex: 'paper.tex',
  },
  {
    id: '0028',
    dir: 'text/0028-born-measure-uniqueness-and-zero-axiom-impossibility',
    mainTex: 'paper.tex',
  },
  {
    id: '0029',
    dir: 'text/0029-boundaryless-ideal-24-cell-4-manifolds-and-ternary-qldpc-codes',
    mainTex: 'paper.tex',
  },
  {
    id: '0030',
    dir: 'text/0030-compact-zero-cusp-4d-hyperbolic-qutrit-qldpc-codes',
    mainTex: 'paper.tex',
  },
  {
    id: '0031',
    dir: 'text/0031-coupled-b17-dobrushin-mass-gap-bounds-on-d4',
    mainTex: 'paper.tex',
  },
  {
    id: '0032',
    dir: 'text/0032-d4-e8-lattice-quantization-and-zero-table-hyperbolic-routing',
    mainTex: 'paper.tex',
  },
  {
    id: '0033',
    dir: 'text/0033-universal-cyclotomic-qutrit-gates-and-ternary-qsvt',
    mainTex: 'paper.tex',
  },
  {
    id: '0034',
    dir: 'text/0034-formalized-brst-cohomology-and-algebraic-qft-in-lean4',
    mainTex: 'paper.tex',
  },
  {
    id: '0035',
    dir: 'text/0035-curved-overlap-induced-gravity-and-delta3-eprl',
    mainTex: 'paper.tex',
  },
  {
    id: '0036',
    dir: 'text/0036-foliation-free-multi-frame-qca-and-empirical-bounds',
    mainTex: 'paper.tex',
  },
  {
    id: '0037',
    dir: 'text/0037-quenched-multiframe-lorentz-and-nonamenable-thermodynamics',
    mainTex: 'paper.tex',
  },
  {
    id: '0038',
    dir: 'text/0038-cyclotomic-pu3-synthesis-and-hyperbolic-qldpc-surgery',
    mainTex: 'paper.tex',
  },
  {
    id: '0039',
    dir: 'text/0039-d4-reflection-positivity-pure-interval-su3-and-chiral-mirrors',
    mainTex: 'paper.tex',
  },
  {
    id: '0040',
    dir: 'text/0040-spectral-radius-collapse-and-hyperbolic-bound-state-excision',
    mainTex: 'paper.tex',
  },
  {
    id: '0041',
    dir: 'text/0041-modular-locality-multi-hinge-eprl-and-observational-bounds',
    mainTex: 'paper.tex',
  },
  {
    id: '0042',
    dir: 'text/0042-multilayer-e8-transformer-quantization-and-phi729-security',
    mainTex: 'paper.tex',
  },
  {
    id: '0044',
    dir: 'text/0044-balaban-ghost-and-yang-mills',
    mainTex: 'paper.tex',
  },
  {
    id: '0045',
    dir: 'text/0045-modular-rigidity-and-flux-landscapes',
    mainTex: 'paper.tex',
  },
  {
    id: '0046',
    dir: 'text/0046-eprl-thimbles-scri-plus-and-overlap',
    mainTex: 'paper.tex',
  },
  {
    id: '0047',
    dir: 'text/0047-single-shot-qldpc-quotients-and-dmrg',
    mainTex: 'paper.tex',
  },
  {
    id: '0048',
    dir: 'text/0048-chiral-su5-overlap-fermions-on-d4',
    mainTex: 'paper.tex',
  },
  {
    id: '0049',
    dir: 'text/0049-hurwitz-prime-orbit-blocking',
    mainTex: 'paper.tex',
  },
  {
    id: '0050',
    dir: 'text/0050-five-dimensional-hyperbolic-orthoplex-geometry',
    mainTex: 'paper.tex',
  },
  {
    id: '0051',
    dir: 'text/0051-nonperturbative-dynamics-on-hyperbolic-orthoplex-honeycomb',
    mainTex: 'paper.tex',
  },
  {
    id: '0052',
    dir: 'text/0052-nonperturbative-closure-tests-on-hyperbolic-orthoplex-honeycomb',
    mainTex: 'paper.tex',
  },
  {
    id: '0053',
    dir: 'text/0053-finite-cutoff-boundaries-on-hyperbolic-orthoplex-honeycomb',
    mainTex: 'paper.tex',
  },
  {
    id: '0054',
    dir: 'text/0054-nonperturbative-bootstrap-and-code-boundaries-on-d4',
    mainTex: 'paper.tex',
  },
  {
    id: '0055',
    dir: 'text/0055-nonperturbative-interacting-dynamics-on-d4',
    mainTex: 'paper.tex',
  },
  {
    id: '0056',
    dir: 'text/0056-zero-momentum-correlators-renormalized-scattering-and-hardware-boundaries-on-d4',
    mainTex: 'paper.tex',
  },
  {
    id: '0057',
    dir: 'text/0057-two-slice-positivity-and-dynamical-boundaries-on-d4',
    mainTex: 'paper.tex',
  },
  {
    id: '0058',
    dir: 'text/0058-causal-set-covariant-1loop-renormalization',
    mainTex: 'paper.tex',
  },
  {
    id: '0059',
    dir: 'text/0059-yang-mills-3d-crossover-mass-gap',
    mainTex: 'paper.tex',
  },
  {
    id: '0060',
    dir: 'text/0060-chiral-d4-gauge-measure-cohomology',
    mainTex: 'paper.tex',
  },
  {
    id: '0061',
    dir: 'text/0061-four-d-causal-triangulation-phase-diagram',
    mainTex: 'paper.tex',
  },
]

type LabelKind =
  | 'theorem'
  | 'lemma'
  | 'proposition'
  | 'corollary'
  | 'definition'
  | 'remark'
  | 'equation'
  | 'section'
  | 'figure'
  | 'table'
  | 'other'

interface LabelDef {
  readonly label: string
  readonly kind: LabelKind
  readonly file: string
  readonly line: number
  readonly order: number
}

interface RefUse {
  readonly target: string
  readonly command: string
  readonly file: string
  readonly line: number
  readonly order: number
  readonly enclosingNode: string | null
  readonly enclosingKind: LabelKind | 'proof' | 'prose'
}

interface LeanCitationRecord {
  readonly citedName: string
  readonly status: 'active_headline' | 'active_non_headline' | 'historical_or_missing'
  readonly matchedFullName: string | null
  readonly locations: readonly string[]
}

interface LeanModuleCitation {
  readonly moduleName: string
  readonly status: 'active_in_comparator' | 'present_on_disk_not_in_comparator' | 'missing'
  readonly headlineCount: number
  readonly locations: readonly string[]
}

interface PaperAuditResult {
  readonly paperId: string
  readonly mainTex: string
  readonly filesScanned: number
  readonly labelCount: number
  readonly theoremAndEqNodeCount: number
  readonly refCount: number
  readonly duplicateLabels: readonly string[]
  readonly undefinedRefs: readonly { readonly target: string; readonly location: string }[]
  readonly directDagEdgeCount: number
  readonly paragraphDerivationEdgeCount: number
  readonly cycleCount: number
  readonly cycles: readonly (readonly string[])[]
  readonly forwardRefCount: number
  readonly forwardTheoremOrEqRefCount: number
  readonly leanCitationSummary: {
    readonly uniqueCited: number
    readonly activeHeadline: number
    readonly activeNonHeadline: number
    readonly historicalOrMissing: number
    readonly details: readonly LeanCitationRecord[]
  }
  readonly leanModuleSummary: {
    readonly uniqueCited: number
    readonly activeInComparator: number
    readonly presentOnDiskOnly: number
    readonly missing: number
    readonly details: readonly LeanModuleCitation[]
  }
}

interface ComparatorData {
  readonly theoremCount: number
  readonly theorems: readonly {
    readonly name: string
    readonly module: string
  }[]
}

function stripLatexComment(line: string): string {
  for (let i = 0; i < line.length; i += 1) {
    if (line[i] === '%') {
      let backslashes = 0
      let j = i - 1
      while (j >= 0 && line[j] === '\\') {
        backslashes += 1
        j -= 1
      }
      if (backslashes % 2 === 0) {
        return line.slice(0, i)
      }
    }
  }
  return line
}

function expandInputs(paperDirAbs: string, texPathAbs: string, visited: Set<string>): {
  readonly file: string
  readonly lines: readonly string[]
}[] {
  const norm = resolve(texPathAbs)
  if (visited.has(norm) || !existsSync(norm)) {
    return []
  }
  visited.add(norm)
  const raw = readFileSync(norm, 'utf8')
  const rawLines = raw.split(/\r?\n/)
  const out: { readonly file: string; readonly lines: readonly string[] }[] = []
  const localLines: string[] = []
  const flushLocal = (): void => {
    if (localLines.length > 0) {
      out.push({ file: relative(REPO_ROOT, norm), lines: [...localLines] })
      localLines.length = 0
    }
  }

  for (const rawLine of rawLines) {
    const clean = stripLatexComment(rawLine)
    const inputMatch = clean.match(/\\input\{([^}]+)\}/)
    if (inputMatch) {
      const targetArg = inputMatch[1]!.trim()
      if (targetArg === 'text/package' || targetArg.endsWith('/package')) {
        localLines.push(clean)
        continue
      }
      flushLocal()
      const candidate = targetArg.endsWith('.tex')
        ? resolve(paperDirAbs, targetArg)
        : resolve(paperDirAbs, `${targetArg}.tex`)
      const nested = expandInputs(paperDirAbs, candidate, visited)
      for (const chunk of nested) {
        out.push(chunk)
      }
    } else {
      localLines.push(clean)
    }
  }
  flushLocal()
  return out
}

function classifyLabel(label: string, activeEnv: string | null): LabelKind {
  if (activeEnv === 'theorem') return 'theorem'
  if (activeEnv === 'lemma') return 'lemma'
  if (activeEnv === 'proposition') return 'proposition'
  if (activeEnv === 'corollary') return 'corollary'
  if (activeEnv === 'definition') return 'definition'
  if (activeEnv === 'remark') return 'remark'
  if (
    activeEnv === 'equation' ||
    activeEnv === 'align' ||
    activeEnv === 'gather' ||
    activeEnv === 'multline' ||
    activeEnv === 'eqnarray'
  ) {
    return 'equation'
  }
  if (activeEnv === 'figure' || activeEnv === 'figure*') return 'figure'
  if (activeEnv === 'table' || activeEnv === 'table*') return 'table'

  if (label.startsWith('thm:') || label.startsWith('thm_')) return 'theorem'
  if (label.startsWith('lem:')) return 'lemma'
  if (label.startsWith('prop:')) return 'proposition'
  if (label.startsWith('cor:')) return 'corollary'
  if (label.startsWith('def:')) return 'definition'
  if (label.startsWith('rem:')) return 'remark'
  if (label.startsWith('eq:')) return 'equation'
  if (label.startsWith('sec:') || label.startsWith('subsec:') || label.startsWith('app:')) {
    return 'section'
  }
  if (label.startsWith('fig:')) return 'figure'
  if (label.startsWith('tab:')) return 'table'
  return 'other'
}

function isDagNodeKind(kind: LabelKind): boolean {
  return (
    kind === 'theorem' ||
    kind === 'lemma' ||
    kind === 'proposition' ||
    kind === 'corollary' ||
    kind === 'definition' ||
    kind === 'equation'
  )
}

function findStronglyConnectedComponents(
  nodes: readonly string[],
  adj: ReadonlyMap<string, ReadonlySet<string>>,
): string[][] {
  let index = 0
  const indices = new Map<string, number>()
  const lowlink = new Map<string, number>()
  const onStack = new Set<string>()
  const stack: string[] = []
  const cycles: string[][] = []

  function strongConnect(v: string): void {
    indices.set(v, index)
    lowlink.set(v, index)
    index += 1
    stack.push(v)
    onStack.add(v)

    const neighbors = adj.get(v)
    if (neighbors) {
      for (const w of neighbors) {
        if (!indices.has(w)) {
          strongConnect(w)
          lowlink.set(v, Math.min(lowlink.get(v)!, lowlink.get(w)!))
        } else if (onStack.has(w)) {
          lowlink.set(v, Math.min(lowlink.get(v)!, indices.get(w)!))
        }
      }
    }

    if (lowlink.get(v) === indices.get(v)) {
      const scc: string[] = []
      while (true) {
        const w = stack.pop()!
        onStack.delete(w)
        scc.push(w)
        if (w === v) break
      }
      if (scc.length > 1) {
        cycles.push(scc.reverse())
      } else if (scc.length === 1) {
        const single = scc[0]!
        if (adj.get(single)?.has(single)) {
          cycles.push(scc)
        }
      }
    }
  }

  for (const n of nodes) {
    if (!indices.has(n)) {
      strongConnect(n)
    }
  }

  return cycles
}

function collectLiveLeanFiles(
  dir: string,
  thmsOut: Set<string>,
  modulesOut: Set<string>,
): void {
  if (!existsSync(dir)) return
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    const st = statSync(full)
    if (st.isDirectory()) {
      collectLiveLeanFiles(full, thmsOut, modulesOut)
    } else if (name.endsWith('.lean')) {
      const modShort = name.slice(0, -5)
      modulesOut.add(modShort)
      const src = readFileSync(full, 'utf8')
      const re = /\b(?:theorem|lemma)\s+(thm_[a-zA-Z0-9_]+)/g
      let m: RegExpExecArray | null
      while ((m = re.exec(src)) !== null) {
        thmsOut.add(m[1]!)
      }
    }
  }
}

interface LeanInventory {
  readonly activeHeadlinesByShort: ReadonlyMap<string, string>
  readonly activeHeadlinesByFull: ReadonlySet<string>
  readonly allLiveLeanThms: ReadonlySet<string>
  readonly comparatorModuleCounts: ReadonlyMap<string, number>
  readonly liveLeanModulesOnDisk: ReadonlySet<string>
}

function loadLeanInventory(): LeanInventory {
  if (!existsSync(COMPARATOR_PATH)) {
    throw new Error(`Missing comparator.json at ${COMPARATOR_PATH}`)
  }
  const comp = JSON.parse(readFileSync(COMPARATOR_PATH, 'utf8')) as ComparatorData
  const activeHeadlinesByShort = new Map<string, string>()
  const activeHeadlinesByFull = new Set<string>()
  const comparatorModuleCounts = new Map<string, number>()
  for (const entry of comp.theorems) {
    activeHeadlinesByFull.add(entry.name)
    const parts = entry.name.split('.')
    const shortName = parts[parts.length - 1]!
    activeHeadlinesByShort.set(shortName, entry.name)
    const modParts = entry.module.split('.')
    const modShort = modParts[modParts.length - 1]!
    comparatorModuleCounts.set(modShort, (comparatorModuleCounts.get(modShort) ?? 0) + 1)
  }
  const allLiveLeanThms = new Set<string>()
  const liveLeanModulesOnDisk = new Set<string>()
  liveLeanModulesOnDisk.add('Vibe')
  collectLiveLeanFiles(VIBE_PROOF_DIR, allLiveLeanThms, liveLeanModulesOnDisk)
  return {
    activeHeadlinesByShort,
    activeHeadlinesByFull,
    allLiveLeanThms,
    comparatorModuleCounts,
    liveLeanModulesOnDisk,
  }
}

function auditPaper(spec: PaperSpec, leanInv: LeanInventory): PaperAuditResult {
  const paperDirAbs = resolve(REPO_ROOT, spec.dir)
  const mainTexAbs = resolve(paperDirAbs, spec.mainTex)
  if (!existsSync(mainTexAbs)) {
    throw new Error(`Missing paper main TeX file: ${mainTexAbs}`)
  }

  const visited = new Set<string>()
  const chunks = expandInputs(paperDirAbs, mainTexAbs, visited)

  const envStack: { readonly env: string; label: string | null }[] = []
  const labelsByName = new Map<string, LabelDef>()
  const duplicateLabels: string[] = []
  const refs: RefUse[] = []
  const leanCitations = new Map<string, string[]>()
  const leanModuleCitations = new Map<string, string[]>()
  const paragraphDerivationPairs: { readonly from: string; readonly to: string }[] = []

  let globalOrder = 0
  let lastTheoremLikeLabel: string | null = null
  let pendingParagraphRefs: string[] = []

  const theoremEnvs = new Set([
    'theorem',
    'lemma',
    'proposition',
    'corollary',
    'definition',
    'remark',
  ])
  const eqEnvs = new Set(['equation', 'align', 'gather', 'multline', 'eqnarray'])

  for (const chunk of chunks) {
    pendingParagraphRefs = []
    for (let lineIdx = 0; lineIdx < chunk.lines.length; lineIdx += 1) {
      const line = chunk.lines[lineIdx]!
      const lineNo = lineIdx + 1

      if (line.trim() === '' || /\\(?:sub)*section\{/.test(line)) {
        pendingParagraphRefs = []
      }

      // Scan Lean theorem citations (`thm_...`, allowing LaTeX escaped underscores `\_`)
      const leanRe = /\bthm(?:_|\\_)[a-zA-Z0-9]+(?:(?:_|\\_)[a-zA-Z0-9]+)*/g
      let lm: RegExpExecArray | null
      while ((lm = leanRe.exec(line)) !== null) {
        const normalized = lm[0]!.replace(/\\_/g, '_')
        if (!leanCitations.has(normalized)) {
          leanCitations.set(normalized, [])
        }
        leanCitations.get(normalized)!.push(`${chunk.file}:${lineNo}`)
      }

      // Scan Lean module file citations (`<Name>.lean`)
      const modRe = /\b([A-Z][a-zA-Z0-9]+)\.lean\b/g
      let mm: RegExpExecArray | null
      while ((mm = modRe.exec(line)) !== null) {
        const modName = mm[1]!
        if (!leanModuleCitations.has(modName)) {
          leanModuleCitations.set(modName, [])
        }
        leanModuleCitations.get(modName)!.push(`${chunk.file}:${lineNo}`)
      }

      // Process \begin{...}, \end{...}, \label{...}, \ref{...} in left-to-right token order
      const tokenRe =
        /\\(begin|end|label|eqref|ref|pageref|autoref|cref|Cref)\{([^}]+)\}/g
      let tm: RegExpExecArray | null
      while ((tm = tokenRe.exec(line)) !== null) {
        const cmd = tm[1]!
        const arg = tm[2]!.trim()
        globalOrder += 1

        if (cmd === 'begin') {
          const envName = arg.replace(/\*$/, '')
          envStack.push({ env: envName, label: null })
        } else if (cmd === 'end') {
          const envName = arg.replace(/\*$/, '')
          for (let k = envStack.length - 1; k >= 0; k -= 1) {
            if (envStack[k]!.env === envName) {
              const popped = envStack.splice(k, 1)[0]!
              if (theoremEnvs.has(popped.env) && popped.label !== null) {
                lastTheoremLikeLabel = popped.label
              } else if (popped.env === 'proof') {
                lastTheoremLikeLabel = null
              }
              break
            }
          }
        } else if (cmd === 'label') {
          const activeEnv = envStack.length > 0 ? envStack[envStack.length - 1]!.env : null
          const kind = classifyLabel(arg, activeEnv)
          if (labelsByName.has(arg)) {
            duplicateLabels.push(`${arg} (${chunk.file}:${lineNo})`)
          } else {
            labelsByName.set(arg, {
              label: arg,
              kind,
              file: chunk.file,
              line: lineNo,
              order: globalOrder,
            })
          }
          if (isDagNodeKind(kind) && pendingParagraphRefs.length > 0) {
            for (const prevTarget of pendingParagraphRefs) {
              if (prevTarget !== arg) {
                paragraphDerivationPairs.push({ from: arg, to: prevTarget })
              }
            }
            pendingParagraphRefs = []
          }
          if (envStack.length > 0) {
            const top = envStack[envStack.length - 1]!
            if (top.label === null && (theoremEnvs.has(top.env) || eqEnvs.has(top.env))) {
              top.label = arg
            }
          }
          if (theoremEnvs.has(kind)) {
            lastTheoremLikeLabel = arg
          }
        } else {
          // Reference command (\ref, \eqref, etc.) -- handle comma-separated \cref{a,b}
          const targets = arg.split(',').map((s) => s.trim()).filter((s) => s.length > 0)
          let enclosingNode: string | null = null
          let enclosingKind: LabelKind | 'proof' | 'prose' = 'prose'

          for (let k = envStack.length - 1; k >= 0; k -= 1) {
            const frame = envStack[k]!
            if (frame.env === 'proof') {
              enclosingNode = lastTheoremLikeLabel
              enclosingKind = 'proof'
              break
            }
            if (frame.label !== null && (theoremEnvs.has(frame.env) || eqEnvs.has(frame.env))) {
              enclosingNode = frame.label
              enclosingKind = classifyLabel(frame.label, frame.env)
              break
            }
          }

          for (const target of targets) {
            refs.push({
              target,
              command: cmd,
              file: chunk.file,
              line: lineNo,
              order: globalOrder,
              enclosingNode,
              enclosingKind,
            })
            if (enclosingNode === null) {
              pendingParagraphRefs.push(target)
            }
          }
        }
      }
    }
  }

  // Build undefined ref list, forward ref counts, and directed theorem/equation dependency graph
  const undefinedRefs: { readonly target: string; readonly location: string }[] = []
  const dagNodes: string[] = []
  const dagAdj = new Map<string, Set<string>>()

  for (const [label, def] of labelsByName) {
    if (isDagNodeKind(def.kind)) {
      dagNodes.push(label)
      dagAdj.set(label, new Set<string>())
    }
  }

  let forwardRefCount = 0
  let forwardTheoremOrEqRefCount = 0
  let directDagEdgeCount = 0
  let paragraphDerivationEdgeCount = 0

  for (const r of refs) {
    const targetDef = labelsByName.get(r.target)
    if (!targetDef) {
      undefinedRefs.push({ target: r.target, location: `${r.file}:${r.line} (\\${r.command})` })
      continue
    }

    if (targetDef.order > r.order) {
      forwardRefCount += 1
      if (isDagNodeKind(targetDef.kind) && r.enclosingNode !== null) {
        forwardTheoremOrEqRefCount += 1
      }
    }

    // Add direct dependency edge enclosingNode -> target when both are theorem/lemma/prop/cor/def/eq nodes
    if (
      r.enclosingNode !== null &&
      r.enclosingNode !== r.target &&
      dagAdj.has(r.enclosingNode) &&
      dagAdj.has(r.target)
    ) {
      const set = dagAdj.get(r.enclosingNode)!
      if (!set.has(r.target)) {
        set.add(r.target)
        directDagEdgeCount += 1
      }
    }
  }

  for (const pair of paragraphDerivationPairs) {
    const fromDef = labelsByName.get(pair.from)
    const toDef = labelsByName.get(pair.to)
    if (
      fromDef &&
      toDef &&
      isDagNodeKind(fromDef.kind) &&
      isDagNodeKind(toDef.kind) &&
      toDef.order < fromDef.order &&
      dagAdj.has(pair.from)
    ) {
      const set = dagAdj.get(pair.from)!
      if (!set.has(pair.to)) {
        set.add(pair.to)
        paragraphDerivationEdgeCount += 1
      }
    }
  }

  const cycles = findStronglyConnectedComponents(dagNodes, dagAdj)

  // Classify Lean theorem citations
  const leanDetails: LeanCitationRecord[] = []
  let activeHeadline = 0
  let activeNonHeadline = 0
  let historicalOrMissing = 0

  for (const [citedName, locs] of [...leanCitations.entries()].sort((a, b) =>
    a[0].localeCompare(b[0]),
  )) {
    const matchedFull = leanInv.activeHeadlinesByShort.get(citedName) ?? null
    if (matchedFull !== null) {
      activeHeadline += 1
      leanDetails.push({
        citedName,
        status: 'active_headline',
        matchedFullName: matchedFull,
        locations: locs,
      })
    } else if (leanInv.allLiveLeanThms.has(citedName)) {
      activeNonHeadline += 1
      leanDetails.push({
        citedName,
        status: 'active_non_headline',
        matchedFullName: null,
        locations: locs,
      })
    } else {
      historicalOrMissing += 1
      leanDetails.push({
        citedName,
        status: 'historical_or_missing',
        matchedFullName: null,
        locations: locs,
      })
    }
  }

  // Classify Lean module citations
  const modDetails: LeanModuleCitation[] = []
  let modActiveInComp = 0
  let modOnDiskOnly = 0
  let modMissing = 0

  for (const [modName, locs] of [...leanModuleCitations.entries()].sort((a, b) =>
    a[0].localeCompare(b[0]),
  )) {
    const compCount = leanInv.comparatorModuleCounts.get(modName) ?? 0
    if (compCount > 0) {
      modActiveInComp += 1
      modDetails.push({
        moduleName: modName,
        status: 'active_in_comparator',
        headlineCount: compCount,
        locations: locs,
      })
    } else if (leanInv.liveLeanModulesOnDisk.has(modName)) {
      modOnDiskOnly += 1
      modDetails.push({
        moduleName: modName,
        status: 'present_on_disk_not_in_comparator',
        headlineCount: 0,
        locations: locs,
      })
    } else {
      modMissing += 1
      modDetails.push({
        moduleName: modName,
        status: 'missing',
        headlineCount: 0,
        locations: locs,
      })
    }
  }

  return {
    paperId: spec.id,
    mainTex: `${spec.dir}/${spec.mainTex}`,
    filesScanned: visited.size,
    labelCount: labelsByName.size,
    theoremAndEqNodeCount: dagNodes.length,
    refCount: refs.length,
    duplicateLabels,
    undefinedRefs,
    directDagEdgeCount,
    paragraphDerivationEdgeCount,
    cycleCount: cycles.length,
    cycles,
    forwardRefCount,
    forwardTheoremOrEqRefCount,
    leanCitationSummary: {
      uniqueCited: leanDetails.length,
      activeHeadline,
      activeNonHeadline,
      historicalOrMissing,
      details: leanDetails,
    },
    leanModuleSummary: {
      uniqueCited: modDetails.length,
      activeInComparator: modActiveInComp,
      presentOnDiskOnly: modOnDiskOnly,
      missing: modMissing,
      details: modDetails,
    },
  }
}

function main(): void {
  const t0 = performance.now()
  const emitJson = process.argv.includes('--json')
  const leanInv = loadLeanInventory()
  const results: PaperAuditResult[] = []

  let totalUndefined = 0
  let totalDuplicate = 0
  let totalCycles = 0
  let totalMissingLeanThms = 0
  let totalMissingLeanMods = 0

  for (const spec of TARGET_PAPERS) {
    const res = auditPaper(spec, leanInv)
    results.push(res)
    totalUndefined += res.undefinedRefs.length
    totalDuplicate += res.duplicateLabels.length
    totalCycles += res.cycleCount
    totalMissingLeanThms += res.leanCitationSummary.historicalOrMissing
    totalMissingLeanMods += res.leanModuleSummary.missing
  }

  const elapsedMs = Number((performance.now() - t0).toFixed(1))
  const ok =
    totalUndefined === 0 &&
    totalDuplicate === 0 &&
    totalCycles === 0 &&
    totalMissingLeanThms === 0 &&
    totalMissingLeanMods === 0

  const payload = {
    schema: 'vibe-paper-dag-audit-v1',
    passed: ok,
    elapsedMs,
    comparatorHeadlineCount: leanInv.activeHeadlinesByFull.size,
    liveLeanTheoremCount: leanInv.allLiveLeanThms.size,
    totals: {
      papers: results.length,
      labels: results.reduce((s, r) => s + r.labelCount, 0),
      theoremAndEqNodes: results.reduce((s, r) => s + r.theoremAndEqNodeCount, 0),
      refs: results.reduce((s, r) => s + r.refCount, 0),
      directDagEdges: results.reduce((s, r) => s + r.directDagEdgeCount, 0),
      paragraphDerivationEdges: results.reduce((s, r) => s + r.paragraphDerivationEdgeCount, 0),
      undefinedRefs: totalUndefined,
      duplicateLabels: totalDuplicate,
      cycles: totalCycles,
      missingLeanTheorems: totalMissingLeanThms,
      missingLeanModules: totalMissingLeanMods,
    },
    papers: results,
  }

  if (emitJson) {
    console.log(JSON.stringify(payload, null, 2))
  } else {
    console.log('=================================================================================================')
    console.log('VIBE THEORY AUTOMATED PAPER BACKWARD-DAG & EQUATION-TO-VERIFIER CHECKER')
    console.log('=================================================================================================')
    console.log(
      `Active comparator.json headlines: ${payload.comparatorHeadlineCount} | Live Lean thm_* decls: ${payload.liveLeanTheoremCount}`,
    )
    for (const r of results) {
      const status =
        r.undefinedRefs.length === 0 &&
        r.duplicateLabels.length === 0 &&
        r.cycleCount === 0 &&
        r.leanCitationSummary.historicalOrMissing === 0 &&
        r.leanModuleSummary.missing === 0
          ? 'PASS'
          : 'FAIL'
      console.log(
        `[${status}] Paper ${r.paperId} (${r.filesScanned} tex files): ${r.labelCount} labels (${r.theoremAndEqNodeCount} thm/eq nodes), ${r.refCount} refs, ${r.directDagEdgeCount} direct + ${r.paragraphDerivationEdgeCount} para DAG edges, ${r.cycleCount} cycles, ${r.undefinedRefs.length} undefined refs, ${r.duplicateLabels.length} dup labels`,
      )
      console.log(
        `       Forward refs: ${r.forwardRefCount} total (${r.forwardTheoremOrEqRefCount} inside thm/proof/eq) | Lean thm_*: ${r.leanCitationSummary.uniqueCited} (active=${r.leanCitationSummary.activeHeadline}, non_headline=${r.leanCitationSummary.activeNonHeadline}, missing=${r.leanCitationSummary.historicalOrMissing}) | Lean modules: ${r.leanModuleSummary.uniqueCited} (comparator=${r.leanModuleSummary.activeInComparator}, disk_only=${r.leanModuleSummary.presentOnDiskOnly}, missing=${r.leanModuleSummary.missing})`,
      )
      if (r.undefinedRefs.length > 0) {
        for (const u of r.undefinedRefs) {
          console.log(`       [UNDEFINED] ${u.target} at ${u.location}`)
        }
      }
      if (r.cycles.length > 0) {
        for (const c of r.cycles) {
          console.log(`       [CYCLE] ${c.join(' -> ')}`)
        }
      }
      for (const lc of r.leanCitationSummary.details) {
        if (lc.status === 'historical_or_missing') {
          console.log(`       [MISSING LEAN THM] ${lc.citedName} at ${lc.locations.join(', ')}`)
        }
      }
      for (const lm of r.leanModuleSummary.details) {
        if (lm.status === 'missing') {
          console.log(`       [MISSING LEAN MOD] ${lm.moduleName}.lean at ${lm.locations.join(', ')}`)
        }
      }
    }
    console.log('-------------------------------------------------------------------------------------------------')
    console.log(
      `SUMMARY: ${ok ? 'PASS' : 'FAIL'} | ${payload.totals.papers} papers, ${payload.totals.labels} labels, ${payload.totals.theoremAndEqNodes} thm/eq nodes, ${payload.totals.refs} refs, ${payload.totals.directDagEdges + payload.totals.paragraphDerivationEdges} DAG edges (${payload.totals.directDagEdges} direct + ${payload.totals.paragraphDerivationEdges} para), ${totalCycles} cycles, ${totalUndefined} undefined refs, ${totalMissingLeanThms} missing Lean thms, ${totalMissingLeanMods} missing Lean mods (${elapsedMs} ms)`,
    )
    console.log('=================================================================================================')
  }

  if (!ok) {
    process.exit(1)
  }
}

main()

export {}
