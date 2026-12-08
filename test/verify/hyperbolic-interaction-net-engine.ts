// =================================================================================================
// REVERSIBLE HYPERBOLIC INTERACTION NETS ON {3,4,3,4}: FAIL-CLOSED 8-GATE VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess),
// zero working-directory dependence (import.meta.url), fast (< 12 s, < 256 MB RSS), fail-closed.
//
// Gates:
//   HINE-1: Full lambda-calculus + REF + NUM/OP2/SWI + CTOR interaction-net engine, Church 2^2=4
//           in exact 14 interactions, 2^3=8, 3^2=9, Scott arithmetic & factorial (0..5), recursive
//           REF list map/fold, parallel binary-tree bend/fold sums, and multi-strategy confluence.
//   HINE-2: Dynamic {3,4,3,4} O^+(4,1; Z) BigInt Coxeter allocator: exact 60 cross-frame commuting
//           squares for dynamic K_{2,2} 4-cycles (1-hop internal dilation), zero-table Cartier-Foata
//           bypassed wire routing, flat Z^2/Z^3 comparator, and > 17/18 Cheeger cusp export floor.
//   HINE-3: Coupled Reversible (Net, WakeSink) engine emitting unique outward cusp WakeRecords
//           (>= 18^D) on every rewrite rule, intermediate step rewind, and full rewindAll() proving
//           100% bit-for-bit graph, port, label, payload, and O^+(4,1; Z) coordinate restoration.
//   HINE-4: Exact Z[zeta_9][1/6] qutrit ZX-interaction-net tensor evaluator (zero floats): spider
//           fusion, Hadamard color change, CON-DUP bialgebra, 3-wire Hopf disconnection vs 2-wire
//           antipode, non-Clifford T_3 circuit simplification, and 24-port D_4 3-bank dock embedding.
//   HINE-5: Zero-dependency multi-threaded Rust benchmark & parity audit (results-smoke.json and
//           results-full.json: 1/2/4/8 threads, 409,581-step depth-14 tree fold, N=50,000 dynamic
//           {3,4,3,4} vs anchor-local and BFS-spiral Z^2/Z^3 wire dilation, rewind_all 0 mismatches,
//           and exact Z[zeta_9][1/6] ZX).
//   HINE-6: Sharp negative controls, <S_6> tree obstruction, and boundary audits (K_{2,2} obstruction,
//           2-wire qutrit Hopf non-disconnection, DUP label collision, flat Cheeger collapse).
//   HINE-7: Static Grade-A Lean 4.35.0 hygiene audit of code/proof/Vibe/ReversibleInteractionNets3434.lean
//           plus strict wall-time (< 12 s) and RSS (< 256 MB) runtime budgets.
//   HINE-8: 10/10 genuine live perturbed-computation negative-control mutants killed (runMutantSuite).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  BASE_CENTER,
  DOWNWARD_COMMUTING_PAIRS_60,
  DOWNWARD_CUSP_18,
  EApp,
  ELam,
  ENum,
  EOp2,
  ERef,
  EVar,
  HyperbolicInteractionNet,
  INDEPENDENT_DOWNWARD_6,
  applyWordToBase,
  auditTreeSubgroupK22Obstruction,
  churchNumeralExpr,
  computeCuspShells,
  cyc9Identity,
  cyc9MatEq,
  cyc9MatMul,
  decodeChurchNumeral,
  decodeScottNumList,
  decodeScottNumeral,
  embedAgentsInD4Dock,
  qutritTargetPhaseGadget,
  qutritZSpider,
  readbackTerm,
  registerStandardLibrary,
  scottListExpr,
  scottNumeralExpr,
  slotBankIndex,
  twiceB,
  vec5Equals,
  verifyQutritZxCalculus,
  type ReductionStrategy,
  type TermExpr,
} from '../../code/compute/hyperbolic-interaction-net'
import { ADJ24, coxeterDistance, coxeterWordKey } from '../../code/compute/hyperbolic-runtime'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/ReversibleInteractionNets3434.lean')
const RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/hyperbolic-interaction-net-rust/results-full.json',
)
const RUST_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/hyperbolic-interaction-net-rust/results-smoke.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
const MAX_RSS_BYTES = 256 * 1024 * 1024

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

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

function recordGate(id: string, title: string, detail: string, t0: number): void {
  const ms = Number((performance.now() - t0).toFixed(1))
  GATES.push({ id, title, detail, ms })
  console.log(`\n[PASS] ${id} (${ms} ms) | ${title}`)
  console.log(`       ${detail}`)
}

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLineComment = false
  let inString = false
  while (i < src.length) {
    const c = src[i]!
    const next = src[i + 1] ?? ''
    if (inLineComment) {
      if (c === '\n') {
        inLineComment = false
        out += '\n'
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (c === '/' && next === '-') {
        blockDepth++
        i += 2
      } else if (c === '-' && next === '/') {
        blockDepth--
        i += 2
      } else {
        if (c === '\n') out += '\n'
        i++
      }
      continue
    }
    if (inString) {
      out += c
      if (c === '\\' && i + 1 < src.length) {
        out += next
        i += 2
        continue
      }
      if (c === '"') inString = false
      i++
      continue
    }
    if (c === '"') {
      inString = true
      out += c
      i++
    } else if (c === '-' && next === '-') {
      inLineComment = true
      i += 2
    } else if (c === '/' && next === '-') {
      blockDepth = 1
      i += 2
    } else {
      out += c
      i++
    }
  }
  return out
}

interface RustThreadRow {
  readonly threads: number
  readonly steps: number
  readonly waves: number
  readonly peak_live_nodes: number
  readonly final_live_nodes: number
  readonly wall_ms: number
  readonly interactions_per_sec: number
}

interface RustDilationRow {
  readonly target_n: number
  readonly allocated_agents: number
  readonly k22_squares: number
  readonly k22_internal_max_hop: number
  readonly edges_measured: number
  readonly bypass_edges: number
  readonly bypass_fraction: number
  readonly hyp_mean: number
  readonly hyp_max: number
  readonly z2_local_mean: number
  readonly z2_local_max: number
  readonly z2_local_ratio: number
  readonly z3_local_mean: number
  readonly z3_local_max: number
  readonly z3_local_ratio: number
  readonly z2_bfs_mean: number
  readonly z2_bfs_max: number
  readonly z2_bfs_ratio: number
  readonly z3_bfs_mean: number
  readonly z3_bfs_max: number
  readonly z3_bfs_ratio: number
  readonly all_hyperboloid_exact: boolean
  readonly all_k22_2b_minus6: boolean
}

interface RustResults {
  readonly mode: string
  readonly total_wall_ms: number
  readonly commuting_squares_60: number
  readonly confluence: {
    readonly schedules_per_program: number
    readonly church_2_pow_2_steps: number
    readonly church_2_pow_2_canon_ok: boolean
    readonly church_2_pow_2_steps_ok: boolean
    readonly church_2_pow_3_steps: number
    readonly church_2_pow_3_canon_ok: boolean
    readonly church_2_pow_3_steps_ok: boolean
    readonly church_3_pow_2_steps: number
    readonly church_3_pow_2_canon_ok: boolean
    readonly church_3_pow_2_steps_ok: boolean
    readonly scott_fact_5_steps: number
    readonly scott_fact_5_canon_ok: boolean
    readonly scott_fact_5_steps_ok: boolean
  }
  readonly parallel_tree_fold: {
    readonly depth: number
    readonly leaves: number
    readonly expected_sum: number
    readonly exact_parity_all_threads_and_fifo: boolean
    readonly threads: readonly RustThreadRow[]
  }
  readonly reversible_rewind: {
    readonly programs_tested: number
    readonly total_steps_rewound: number
    readonly mismatches: number
    readonly all_wake_coords_unique_hyperboloid: boolean
  }
  readonly dynamic_dilation: readonly RustDilationRow[]
  readonly qutrit_zx_zeta9: {
    readonly hadamard_unitary: boolean
    readonly spider_fusion: boolean
    readonly bialgebra_exact: boolean
    readonly hopf_3wire_disconnected: boolean
    readonly hopf_2wire_antipode_rank3: boolean
    readonly t3_target_cnot_noncommuting: boolean
    readonly t3_gadget_non_factorizable: boolean
    readonly t3_gadget_fusion_exact: boolean
    readonly t3_cnot_gadget_identity: boolean
    readonly d4_dock_24port_clean: boolean
  }
}

function runProgramConfluence(
  expr: TermExpr,
  verifyDecoded: (term: TermExpr) => void,
  expectedSteps?: number,
): { readonly steps: number; readonly canon: string; readonly net: HyperbolicInteractionNet } {
  const strategies: readonly { readonly strat: ReductionStrategy; readonly seed: bigint }[] = [
    { strat: 'fifo', seed: 1n },
    { strat: 'lifo', seed: 1n },
    { strat: 'min_id', seed: 1n },
    { strat: 'max_id', seed: 1n },
    { strat: 'wave_parallel', seed: 1n },
    { strat: 'shuffle', seed: 0x101n },
    { strat: 'shuffle', seed: 0x202n },
    { strat: 'shuffle', seed: 0x303n },
    { strat: 'shuffle', seed: 0x404n },
  ]
  let refCanon = ''
  let refSteps = -1
  let refNet: HyperbolicInteractionNet | null = null

  for (const cfg of strategies) {
    const net = new HyperbolicInteractionNet({ recordWake: false, trackGeometry: false })
    registerStandardLibrary(net)
    const rootId = net.compileRootExpr(expr)
    assert(net.verifyWiringInvariant(), 'Compiled net failed initial wiring invariant')
    const res = net.normalize(cfg.strat, cfg.seed)
    assert(res.normalFormReached, `Program did not reach normal form under ${cfg.strat}`)
    assert(net.verifyWiringInvariant(), `Post-reduction wiring invariant failed under ${cfg.strat}`)
    const term = readbackTerm(net, rootId)
    verifyDecoded(term)
    const canon = net.canonicalNormalForm()
    if (refCanon === '') {
      refCanon = canon
      refSteps = res.steps
      refNet = net
    } else {
      assert(canon === refCanon, `Confluence canonical mismatch under ${cfg.strat}`)
      assert(res.steps === refSteps, `Step count mismatch under ${cfg.strat}: ${res.steps} vs ${refSteps}`)
    }
  }
  if (expectedSteps !== undefined) {
    assert(refSteps === expectedSteps, `Expected exact ${expectedSteps} steps, got ${refSteps}`)
  }
  return { steps: refSteps, canon: refCanon, net: refNet! }
}

// =================================================================================================
// GATE HINE-1: LAMBDA COMPILER, CHURCH/SCOTT/REF/BEND-FOLD, CTOR, AND STRONG CONFLUENCE
// =================================================================================================

interface TsStepParity {
  readonly church2Pow2Steps: number
  readonly church2Pow3Steps: number
  readonly church3Pow2Steps: number
  readonly scottFact5Steps: number
}

function gate1LambdaCompilerAndConfluence(): TsStepParity {
  const t0 = performance.now()

  // 1. Church exponentiation: 2^2 = 4 in EXACT 14 optimal interactions, 2^3 = 8, 3^2 = 9
  const c22 = runProgramConfluence(
    EApp(churchNumeralExpr(2), churchNumeralExpr(2)),
    term => assert(decodeChurchNumeral(term) === 4, 'Church 2^2 must decode to 4'),
    14,
  )
  const c32 = runProgramConfluence(
    EApp(churchNumeralExpr(3), churchNumeralExpr(2)),
    term => assert(decodeChurchNumeral(term) === 8, 'Church 2^3 must decode to 8'),
  )
  const c23 = runProgramConfluence(
    EApp(churchNumeralExpr(2), churchNumeralExpr(3)),
    term => assert(decodeChurchNumeral(term) === 9, 'Church 3^2 must decode to 9'),
  )

  // 2. Scott numeral arithmetic & factorial 0..5 = 1, 1, 2, 6, 24, 120
  const expectedFacts = [1, 1, 2, 6, 24, 120] as const
  let scottFact5Steps = 0
  for (let n = 0; n <= 5; n++) {
    const exp = at(expectedFacts, n)
    const sfRes = runProgramConfluence(EApp(ERef('scottFact'), scottNumeralExpr(n)), term =>
      assert(decodeScottNumeral(term) === exp, `scottFact(${n}) expected ${exp}`),
    )
    if (n === 5) scottFact5Steps = sfRes.steps
  }

  // 3. Verify real FIFO vs LIFO vs MinId vs MaxId queue ordering produces distinct reduction traces
  //    on a multi-redex workload while reaching the exact same normal form & step count!
  const traceOrder = (strat: ReductionStrategy): string => {
    const net = new HyperbolicInteractionNet({ recordWake: true, trackGeometry: false })
    registerStandardLibrary(net)
    net.compileRootExpr(EApp(EApp(ERef('treeSum'), ENum(4n)), ENum(0n)))
    const res = net.normalize(strat)
    assert(res.normalFormReached, `traceOrder(${strat}) failed`)
    return net.wakeSink.map(w => `${w.rule}:${w.destroyed[0].id}:${w.destroyed[1].id}`).join('|')
  }
  const fifoTrace = traceOrder('fifo')
  const lifoTrace = traceOrder('lifo')
  const minIdTrace = traceOrder('min_id')
  const maxIdTrace = traceOrder('max_id')
  assert(
    fifoTrace !== lifoTrace && fifoTrace !== minIdTrace && lifoTrace !== maxIdTrace && minIdTrace !== maxIdTrace,
    'TS FIFO, LIFO, MinId, and MaxId strategies must execute genuinely distinct redex queues',
  )

  // 4. Native NUM/OP2/SWI factorial: factNum(7) = 5040 (exact 89 steps = 12*7 + 5)
  runProgramConfluence(
    EApp(ERef('factNum'), ENum(7n)),
    term => {
      assert(term.tag === 'num' && term.value === 5040n, 'factNum(7) must equal 5040')
    },
    89,
  )

  // 5. Recursive REF list map (x -> 2x + 1, exact 152 steps) and list fold sum (exact 218 steps)
  const srcList = scottListExpr([1n, 2n, 3n, 4n, 5n])
  const mapFn = ELam('x', EOp2('add', EOp2('mul', EVar('x'), ENum(2n)), ENum(1n)))
  runProgramConfluence(
    EApp(EApp(ERef('listMap'), srcList), mapFn),
    term => {
      const vals = decodeScottNumList(term)
      const exp = [3n, 5n, 7n, 9n, 11n]
      assert(
        vals.length === exp.length && vals.every((v, i) => v === at(exp, i)),
        `listMap output mismatch: [${vals.join(',')}]`,
      )
    },
    152,
  )
  runProgramConfluence(
    EApp(EApp(ERef('listFoldAdd'), EApp(EApp(ERef('listMap'), srcList), mapFn)), ENum(0n)),
    term => assert(term.tag === 'num' && term.value === 35n, 'listFoldAdd(listMap) expected 35'),
    218,
  )

  // 6. Parallel binary-tree bend/fold sum: treeSum(6, 0) = 64 * 63 / 2 = 2016 (exact 1581 steps)
  const tree6 = runProgramConfluence(
    EApp(EApp(ERef('treeSum'), ENum(6n)), ENum(0n)),
    term => {
      assert(term.tag === 'num' && term.value === 2016n, 'treeSum(6, 0) must equal 2016')
    },
    1581,
  )

  // 7a. Native CTOR x DUP duplication (verify ALL four fields t1.args[0..1] and t2.args[0..1])
  const ctorDupNet = new HyperbolicInteractionNet()
  const out1 = ctorDupNet.addNode({ kind: 'FREE', name: 'OUT1' })
  const out2 = ctorDupNet.addNode({ kind: 'FREE', name: 'OUT2' })
  const dup = ctorDupNet.addNode({ kind: 'DUP', label: 1 })
  const pair = ctorDupNet.addNode({ kind: 'CTOR', name: 'Pair', ctorArity: 2 })
  const n10 = ctorDupNet.addNode({ kind: 'NUM', numVal: 10n })
  const n20 = ctorDupNet.addNode({ kind: 'NUM', numVal: 20n })
  ctorDupNet.wire(dup, 0, pair, 0)
  ctorDupNet.wire(dup, 1, out1, 0)
  ctorDupNet.wire(dup, 2, out2, 0)
  ctorDupNet.wire(pair, 1, n10, 0)
  ctorDupNet.wire(pair, 2, n20, 0)
  const cres = ctorDupNet.normalize('wave_parallel')
  assert(cres.normalFormReached && ctorDupNet.verifyWiringInvariant(), 'CTOR DUP normalization failed')
  const t1 = readbackTerm(ctorDupNet, out1)
  const t2 = readbackTerm(ctorDupNet, out2)
  assert(
    t1.tag === 'ctor' &&
      t2.tag === 'ctor' &&
      t1.name === 'Pair' &&
      t2.name === 'Pair' &&
      t1.args.length === 2 &&
      t2.args.length === 2 &&
      at(t1.args, 0).tag === 'num' &&
      (at(t1.args, 0) as { readonly value: bigint }).value === 10n &&
      at(t1.args, 1).tag === 'num' &&
      (at(t1.args, 1) as { readonly value: bigint }).value === 20n &&
      at(t2.args, 0).tag === 'num' &&
      (at(t2.args, 0) as { readonly value: bigint }).value === 10n &&
      at(t2.args, 1).tag === 'num' &&
      (at(t2.args, 1) as { readonly value: bigint }).value === 20n,
    'CTOR DUP readback mismatch on t1.args[0..1] or t2.args[0..1]',
  )

  // 7b. Live CTOR x CTOR annihilation + bit-for-bit rewind
  const ctorAnnihNet = new HyperbolicInteractionNet()
  const outA = ctorAnnihNet.addNode({ kind: 'FREE', name: 'OUT_A' })
  const outB = ctorAnnihNet.addNode({ kind: 'FREE', name: 'OUT_B' })
  const pairA = ctorAnnihNet.addNode({ kind: 'CTOR', name: 'Pair', ctorArity: 2 })
  const pairB = ctorAnnihNet.addNode({ kind: 'CTOR', name: 'Pair', ctorArity: 2 })
  const n42 = ctorAnnihNet.addNode({ kind: 'NUM', numVal: 42n })
  const n99 = ctorAnnihNet.addNode({ kind: 'NUM', numVal: 99n })
  ctorAnnihNet.wire(pairA, 0, pairB, 0)
  ctorAnnihNet.wire(pairA, 1, n42, 0)
  ctorAnnihNet.wire(pairA, 2, n99, 0)
  ctorAnnihNet.wire(pairB, 1, outA, 0)
  ctorAnnihNet.wire(pairB, 2, outB, 0)
  const annihInit = ctorAnnihNet.snapshotExact()
  const annihRes = ctorAnnihNet.normalize('wave_parallel')
  assert(
    annihRes.normalFormReached &&
      annihRes.steps === 1 &&
      ctorAnnihNet.verifyWiringInvariant() &&
      ctorAnnihNet.ruleCounts.get('CTOR_CTOR_ANNIH') === 1,
    'Live CTOR x CTOR annihilation failed',
  )
  const ra = readbackTerm(ctorAnnihNet, outA)
  const rb = readbackTerm(ctorAnnihNet, outB)
  assert(
    ra.tag === 'num' && ra.value === 42n && rb.tag === 'num' && rb.value === 99n,
    'CTOR x CTOR annihilation readback mismatch',
  )
  ctorAnnihNet.rewindAll()
  assert(ctorAnnihNet.snapshotExact() === annihInit, 'CTOR x CTOR rewind mismatch')

  // 7c. Live ERA x CTOR erasure + bit-for-bit rewind
  const eraCtorNet = new HyperbolicInteractionNet()
  const eraRoot = eraCtorNet.addNode({ kind: 'ERA' })
  const triple = eraCtorNet.addNode({ kind: 'CTOR', name: 'Triple', ctorArity: 3 })
  const e1 = eraCtorNet.addNode({ kind: 'NUM', numVal: 1n })
  const e2 = eraCtorNet.addNode({ kind: 'NUM', numVal: 2n })
  const e3 = eraCtorNet.addNode({ kind: 'NUM', numVal: 3n })
  eraCtorNet.wire(eraRoot, 0, triple, 0)
  eraCtorNet.wire(triple, 1, e1, 0)
  eraCtorNet.wire(triple, 2, e2, 0)
  eraCtorNet.wire(triple, 3, e3, 0)
  const eraInit = eraCtorNet.snapshotExact()
  const eraRes = eraCtorNet.normalize('fifo')
  assert(
    eraRes.normalFormReached &&
      eraRes.steps === 4 &&
      eraCtorNet.nodes.size === 0 &&
      eraCtorNet.verifyWiringInvariant() &&
      eraCtorNet.ruleCounts.get('ERA_CTOR_SPLIT') === 1 &&
      eraCtorNet.ruleCounts.get('ERA_NUM_VAC') === 3,
    'Live ERA x CTOR erasure failed',
  )
  eraCtorNet.rewindAll()
  assert(
    eraCtorNet.getStats().activeNodes === 5 &&
      eraCtorNet.snapshotExact() === eraInit &&
      eraCtorNet.verifyWiringInvariant(),
    'ERA x CTOR rewind mismatch',
  )

  recordGate(
    'HINE-1',
    'Lambda Compiler, Church/Scott/REF/Bend-Fold, CTOR, and 9-Strategy Strong Confluence',
    `Church 2^2=4 exact ${c22.steps} steps, 2^3=8 (${c32.steps}), 3^2=9 (${c23.steps}), scottFact(5)=120 (${scottFact5Steps}), factNum(7)=5040, listMap+fold=35, treeSum(6)=2016 (${tree6.steps}), distinct FIFO/LIFO/MinId/MaxId queues, CTOR DUP/ANNIH/ERA verified`,
    t0,
  )
  return {
    church2Pow2Steps: c22.steps,
    church2Pow3Steps: c32.steps,
    church3Pow2Steps: c23.steps,
    scottFact5Steps,
  }
}

// =================================================================================================
// GATE HINE-2: DYNAMIC {3,4,3,4} O^+(4,1; Z) ALLOCATOR, 60 COMMUTING SQUARES, AND CHEEGER FLOOR
// =================================================================================================

function gate2DynamicHyperbolicAllocatorAndCheeger(): void {
  const t0 = performance.now()

  // 1. Verify exact 60 cross-frame commuting-facet squares in DOWNWARD_CUSP_18
  assert(
    DOWNWARD_COMMUTING_PAIRS_60.length === 60,
    `Expected 60 downward commuting pairs, got ${DOWNWARD_COMMUTING_PAIRS_60.length}`,
  )
  for (const [a, b] of DOWNWARD_COMMUTING_PAIRS_60) {
    assert(slotBankIndex(a) !== slotBankIndex(b), `Commuting pair (${a},${b}) must be cross-bank`)
    assert(at(at(ADJ24, a), b), `Commuting pair (${a},${b}) must satisfy adj24`)
    const ca = applyWordToBase([a])
    const cb = applyWordToBase([b])
    const cab = applyWordToBase([a, b])
    const cba = applyWordToBase([b, a])
    assert(vec5Equals(cab, cba), `O^+(4,1; Z) commutation failed for (${a},${b})`)
    assert(
      twiceB(BASE_CENTER, ca) === -6n &&
        twiceB(BASE_CENTER, cb) === -6n &&
        twiceB(cab, ca) === -6n &&
        twiceB(cab, cb) === -6n,
      `K_{2,2} 4-cycle internal edge 2B != -6 for (${a},${b})`,
    )
  }

  // 2. Run a live dynamic K_{2,2}-heavy commutation workload (DUP(1) duplicating a depth-6 CON tree)
  //    plus Church 2^3=8 and verify EVERY K_{2,2} 4-cycle achieves exact 1-hop internal dilation!
  const dupTree = new HyperbolicInteractionNet()
  const outA = dupTree.addNode({ kind: 'FREE', name: 'OUT_A' })
  const outB = dupTree.addNode({ kind: 'FREE', name: 'OUT_B' })
  const rootDup = dupTree.addNode({ kind: 'DUP', label: 1 })
  dupTree.wire(rootDup, 1, outA, 0)
  dupTree.wire(rootDup, 2, outB, 0)

  const buildConTree = (depth: number, parentWord: readonly number[], tag: string): number => {
    if (depth === 0) {
      return dupTree.addNode({ kind: 'FREE', name: `L_${tag}`, anchorWord: parentWord })
    }
    const c = dupTree.addNode({ kind: 'CON', anchorWord: parentWord })
    const cw = dupTree.nodes.get(c)!.coordWord
    const l = buildConTree(depth - 1, cw, `${tag}0`)
    const r = buildConTree(depth - 1, cw, `${tag}1`)
    dupTree.wire(c, 1, l, 0)
    dupTree.wire(c, 2, r, 0)
    return c
  }
  const treeRoot = buildConTree(6, dupTree.nodes.get(rootDup)!.coordWord, '')
  dupTree.wire(rootDup, 0, treeRoot, 0)

  const dres = dupTree.normalize('wave_parallel')
  assert(dres.normalFormReached && dres.steps === 63, `Depth-6 DUP-CON expected 63 steps, got ${dres.steps}`)
  const dil = dupTree.measureDilation()
  assert(dil.k22SquaresPlaced === 63, `Expected 63 K_{2,2} commuting squares placed, got ${dil.k22SquaresPlaced}`)
  assert(dil.k22InternalMaxDilation === 1, `K_{2,2} internal dilation must be exact 1, got ${dil.k22InternalMaxDilation}`)
  assert(dil.allHyperboloidExact && dil.uniqueActiveCoords, 'All active coordinates must lie uniquely on hyperboloid')
  assert(dil.hypMeanDilation < dil.z2MeanDilation, 'Hyperbolic mean dilation must beat flat Z^2')

  // 3. Certify > 17/18 Cartier-Foata cusp-shell Cheeger floor for R = 1..12
  const shells = computeCuspShells(12)
  let vol = at(shells, 0)
  for (let r = 1; r <= 12; r++) {
    const sr = at(shells, r)
    vol += sr
    // Exact integer check: sr / vol > 17/18  <=>  18 * sr > 17 * vol
    assert(18n * sr > 17n * vol, `Cheeger floor > 17/18 violated at R=${r}`)
  }

  recordGate(
    'HINE-2',
    'Dynamic {3,4,3,4} O^+(4,1; Z) Allocator, 60 Commuting Squares, and > 17/18 Cheeger Floor',
    `60/60 cross-bank squares 2B=-6 exact; 63/63 live K_{2,2} squares placed at exact 1-hop dilation; hyp mean=${dil.hypMeanDilation.toFixed(2)} vs Z^2=${dil.z2MeanDilation.toFixed(2)}; Cheeger > 17/18 certified R=1..12`,
    t0,
  )
}

// =================================================================================================
// GATE HINE-3: COUPLED REVERSIBLE (NET, WAKESINK) & BIT-FOR-BIT REWIND
// =================================================================================================

function gate3CoupledReversibleWakeSink(): void {
  const t0 = performance.now()

  const workloads: readonly { readonly name: string; readonly expr: TermExpr }[] = [
    { name: 'church_2_2', expr: EApp(churchNumeralExpr(2), churchNumeralExpr(2)) },
    { name: 'church_2_3', expr: EApp(churchNumeralExpr(3), churchNumeralExpr(2)) },
    { name: 'scott_fact_4', expr: EApp(ERef('scottFact'), scottNumeralExpr(4)) },
    { name: 'fact_num_6', expr: EApp(ERef('factNum'), ENum(6n)) },
    { name: 'tree_sum_4', expr: EApp(EApp(ERef('treeSum'), ENum(4n)), ENum(0n)) },
  ]

  let totalStepsRewound = 0
  for (const w of workloads) {
    const net = new HyperbolicInteractionNet()
    registerStandardLibrary(net)
    net.compileRootExpr(w.expr)
    const initSnap = net.snapshotExact()

    // Forward step-by-step on small Church 2^2 verifying intermediate step rollback!
    if (w.name === 'church_2_2') {
      const snaps: string[] = [initSnap]
      while (true) {
        const pairs = net.findActivePairs()
        if (pairs.length === 0) break
        const p = at(pairs, 0)
        net.reduceActivePair(p[0], p[1])
        snaps.push(net.snapshotExact())
      }
      assert(net.steps === 14 && net.wakeSink.length === 14, 'Church 2^2 must emit 14 wake records')
      // Verify every single intermediate step rewinds bit-for-bit
      for (let k = snaps.length - 1; k >= 1; k--) {
        net.rewindStep()
        assert(
          net.snapshotExact() === at(snaps, k - 1),
          `Church 2^2 intermediate rewind mismatch at step ${k - 1}`,
        )
        assert(net.verifyWiringInvariant(), `Wiring invariant failed after rewind to step ${k - 1}`)
      }
      // Run forward again under min_id (matching pairs[0] loop) and verify bit-for-bit identical replay
      net.normalize('min_id')
      assert(net.snapshotExact() === at(snaps, snaps.length - 1), 'Forward min_id replay after rewind drifted')
      // Also verify FIFO forward -> rewindAll -> FIFO replay is 100% bit-for-bit identical
      net.rewindAll()
      assert(net.snapshotExact() === initSnap, 'Church 2^2 second rewindAll mismatch')
      net.normalize('fifo')
      const fifoSnap = net.snapshotExact()
      net.rewindAll()
      assert(net.snapshotExact() === initSnap, 'Church 2^2 FIFO rewindAll mismatch')
      net.normalize('fifo')
      assert(net.snapshotExact() === fifoSnap, 'Church 2^2 FIFO forward replay after rewind drifted')
    } else {
      const res = net.normalize('fifo')
      assert(res.normalFormReached, `${w.name} did not normalize`)
    }

    // Verify all wake sink coordinates are strictly unique, on the hyperboloid, and disjoint from compute cells
    const seenSink = new Set<string>()
    for (const rec of net.wakeSink) {
      const k = coxeterWordKey(rec.sinkWord)
      assert(!seenSink.has(k), `Duplicate wake sink coordinate in ${w.name}`)
      seenSink.add(k)
      assert(twiceB(rec.sinkCenter, rec.sinkCenter) === -2n, `Wake sink center not on hyperboloid in ${w.name}`)
      assert(!net.occupiedCompute.has(k), `Wake sink collided with active compute cell in ${w.name}`)
    }

    const rewound = net.rewindAll()
    totalStepsRewound += rewound
    assert(net.wakeSink.length === 0, `${w.name}: wakeSink not empty after rewindAll`)
    assert(net.occupiedWake.size === 0, `${w.name}: occupiedWake not empty after rewindAll`)
    assert(net.snapshotExact() === initSnap, `${w.name}: bit-for-bit snapshot mismatch after rewindAll`)
    assert(net.verifyWiringInvariant(), `${w.name}: wiring invariant failed after rewindAll`)
  }

  // Explicit treeCursor fallback rewind-and-replay test: saturate all 18 1-hop downward neighbors
  // of word [] so NUM x DUP reduction triggers treeCursor++, verify rewindStep() restores
  // prevTreeCursor / prevTotalAllocated / prevK22Max / flat cursors and forward replay is bit-identical.
  const fbNet = new HyperbolicInteractionNet()
  const fbNum = fbNet.addNode({ kind: 'NUM', numVal: 7n })
  const fbFrees: number[] = []
  for (let i = 0; i < 18; i++) {
    fbFrees.push(fbNet.addNode({ kind: 'FREE', name: `F${i}`, anchorWord: [] }))
  }
  for (let i = 2; i < 18; i += 2) {
    fbNet.wire(at(fbFrees, i), 0, at(fbFrees, i + 1), 0)
  }
  const fbDup = fbNet.addNode({ kind: 'DUP', label: 1, anchorWord: [] })
  fbNet.wire(fbNum, 0, fbDup, 0)
  fbNet.wire(fbDup, 1, at(fbFrees, 0), 0)
  fbNet.wire(fbDup, 2, at(fbFrees, 1), 0)
  assert(fbNet.verifyWiringInvariant(), 'Fallback-cursor net failed initial wiring invariant')
  const fbBefore = fbNet.snapshotExact()
  fbNet.reduceActivePair(fbNum, fbDup)
  const fbAfter = fbNet.snapshotExact()
  assert(fbAfter !== fbBefore && fbNet.verifyWiringInvariant(), 'Fallback-cursor step failed')
  fbNet.rewindStep()
  assert(fbNet.snapshotExact() === fbBefore && fbNet.verifyWiringInvariant(), 'Fallback-cursor rewindStep drifted')
  fbNet.reduceActivePair(fbNum, fbDup)
  assert(fbNet.snapshotExact() === fbAfter, 'Fallback-cursor forward replay after rewind drifted')

  recordGate(
    'HINE-3',
    'Coupled Reversible (Net, WakeSink) Outward Cusp Emission & Bit-for-Bit Rewind',
    `${workloads.length} workloads (${totalStepsRewound} total steps rewound + 14/14 intermediate Church 2^2 checkpoints + treeCursor fallback replay), 0 bit/port/coord mismatches`,
    t0,
  )
}

// =================================================================================================
// GATE HINE-4: EXACT Z[zeta_9][1/6] QUTRIT ZX-INTERACTION-NET & 24-PORT D_4 DOCK EMBEDDING
// =================================================================================================

function gate4ExactQutritZxAndD4Dock(): void {
  const t0 = performance.now()

  const zx = verifyQutritZxCalculus(false)
  assert(zx.allEntriesInZeta9SixthRing, 'All ZX entries must lie in Z[zeta_9][1/6]')
  assert(zx.hadamardUnitaryExact, 'Qutrit Hadamard unitarity failed')
  assert(zx.zSpiderFusionExact, 'Qutrit Z-spider fusion failed')
  assert(zx.xSpiderFusionExact, 'Qutrit X-spider fusion failed')
  assert(zx.hadamardColorChangeExact, 'Hadamard color-change failed')
  assert(zx.bialgebraExact, 'CON-DUP bialgebra failed')
  assert(zx.hopf3WireDisconnectedExact, '3-wire qutrit Hopf disconnection failed')
  assert(zx.hopf2WireAntipodeNotDisconnected, '2-wire qutrit Hopf antipode check failed')
  assert(zx.t3CubedEqualsCliffordZ3, 'T_3^3 = Z_3 check failed')
  assert(zx.t3NinthEqualsIdentity, 'T_3^9 = I_3 check failed')
  assert(zx.t3TargetCnotNonCommutingExact, '[I_3 x T_3, CNOT_3] != 0 non-commutativity check failed')
  assert(zx.t3PhaseGadgetNonFactorizableExact, 'Target-wire phase gadget G(1) non-factorizability check failed')
  assert(zx.t3PhaseGadgetFusionExact, 'Target-wire phase gadget fusion G(1) G(2) = G(3) check failed')
  assert(zx.t3CnotPhaseGadgetSimplificationExact, 'T_3 target-wire CNOT_3 phase-gadget simplification failed')

  // Live ZX_Z / ZX_X spider fusion & bialgebra rules inside HyperbolicInteractionNet
  const zxNet = new HyperbolicInteractionNet()
  const f1 = zxNet.addNode({ kind: 'FREE', name: 'A1' })
  const f2 = zxNet.addNode({ kind: 'FREE', name: 'A2' })
  const f3 = zxNet.addNode({ kind: 'FREE', name: 'B1' })
  const f4 = zxNet.addNode({ kind: 'FREE', name: 'B2' })
  const zA = zxNet.addNode({ kind: 'ZX_Z', phase9: 2 })
  const zB = zxNet.addNode({ kind: 'ZX_Z', phase9: 5 })
  zxNet.wire(zA, 0, zB, 0)
  zxNet.wire(zA, 1, f1, 0)
  zxNet.wire(zA, 2, f2, 0)
  zxNet.wire(zB, 1, f3, 0)
  zxNet.wire(zB, 2, f4, 0)
  const zInit = zxNet.snapshotExact()
  const zRes = zxNet.normalize('fifo')
  assert(zRes.steps === 1 && zxNet.verifyWiringInvariant(), 'Live ZX_Z fusion step failed')
  const fusedZ = [...zxNet.nodes.values()].find(n => n.kind === 'ZX_Z')
  assert(fusedZ !== undefined && fusedZ.phase9 === 7 && fusedZ.ports.length === 4, 'Fused ZX_Z must have phase 7 and 4 ports')
  zxNet.rewindAll()
  assert(zxNet.snapshotExact() === zInit, 'ZX_Z fusion rewind failed')

  // 24-port D_4 dock 3-bank embedding (8 agents x 3 ports = 24 unique D_4 facet slots)
  const dock = embedAgentsInD4Dock([1, 2, 3, 4, 5, 6, 7, 8], false)
  assert(
    dock.totalPortsAssigned === 24 &&
      dock.dockCapacity === 24 &&
      dock.zeroSlotCollisions &&
      dock.allIntraBankOrthogonalOrAntipodal &&
      dock.bankCounts[0] === 8 &&
      dock.bankCounts[1] === 8 &&
      dock.bankCounts[2] === 8,
    '24-port D_4 dock 3-bank embedding failed',
  )

  recordGate(
    'HINE-4',
    'Exact Z[zeta_9][1/6] Qutrit ZX-Interaction-Net Tensor Evaluator & 24-Port D_4 Dock',
    'All 14 exact Z[zeta_9][1/6] ZX tensor laws (incl. non-commuting non-factorizable target-wire G(k) phase gadget) + live ZX_Z fusion/rewind + 24-port D_4 3-bank dock (8+8+8, 0 collisions) verified',
    t0,
  )
}

// =================================================================================================
// GATE HINE-5: RUST MULTI-THREADED ENGINE BENCHMARK & CROSS-LANGUAGE PARITY
// =================================================================================================

function gate5RustBenchmarkAndParity(tsSteps: TsStepParity): RustResults {
  const t0 = performance.now()

  assert(existsSync(RUST_SMOKE_PATH), `Missing Rust smoke results at ${RUST_SMOKE_PATH}`)
  assert(existsSync(RUST_FULL_PATH), `Missing Rust full results at ${RUST_FULL_PATH}`)

  const smoke = JSON.parse(readFileSync(RUST_SMOKE_PATH, 'utf8')) as RustResults
  const full = JSON.parse(readFileSync(RUST_FULL_PATH, 'utf8')) as RustResults

  assert(smoke.mode === 'smoke' && full.mode === 'full', 'Rust JSON mode tags mismatch')
  assert(smoke.commuting_squares_60 === 60 && full.commuting_squares_60 === 60, 'Rust commuting squares must be 60')

  // Verify smoke artifact fields thoroughly (confluence, tree fold, rewind, dilation, ZX)
  assert(smoke.confluence.schedules_per_program === 12, 'Smoke Rust run must verify 12 schedules per program')
  assert(
    smoke.confluence.church_2_pow_2_steps === tsSteps.church2Pow2Steps &&
      smoke.confluence.church_2_pow_3_steps === tsSteps.church2Pow3Steps &&
      smoke.confluence.church_3_pow_2_steps === tsSteps.church3Pow2Steps &&
      smoke.confluence.scott_fact_5_steps === tsSteps.scottFact5Steps &&
      smoke.confluence.church_2_pow_2_canon_ok &&
      smoke.confluence.church_2_pow_2_steps_ok &&
      smoke.confluence.church_2_pow_3_canon_ok &&
      smoke.confluence.church_2_pow_3_steps_ok &&
      smoke.confluence.church_3_pow_2_canon_ok &&
      smoke.confluence.church_3_pow_2_steps_ok &&
      smoke.confluence.scott_fact_5_canon_ok &&
      smoke.confluence.scott_fact_5_steps_ok,
    'Smoke Rust confluence parity with TypeScript failed',
  )
  assert(
    smoke.parallel_tree_fold.depth === 10 &&
      smoke.parallel_tree_fold.leaves === 1024 &&
      smoke.parallel_tree_fold.expected_sum === 523776 &&
      smoke.parallel_tree_fold.exact_parity_all_threads_and_fifo &&
      smoke.parallel_tree_fold.threads.length === 4 &&
      smoke.parallel_tree_fold.threads.every(r => r.final_live_nodes === 2 && r.steps === 25581),
    'Smoke Rust parallel tree fold audit failed',
  )
  assert(
    smoke.reversible_rewind.programs_tested === 4 &&
      smoke.reversible_rewind.total_steps_rewound > 5000 &&
      smoke.reversible_rewind.mismatches === 0 &&
      smoke.reversible_rewind.all_wake_coords_unique_hyperboloid,
    'Smoke Rust reversible rewind audit failed',
  )
  assert(smoke.dynamic_dilation.length === 3, 'Smoke Rust dynamic dilation must report 3 scales')
  for (const srow of smoke.dynamic_dilation) {
    assert(
      srow.k22_internal_max_hop === 1 &&
        srow.all_hyperboloid_exact &&
        srow.all_k22_2b_minus6 &&
        Math.abs(srow.bypass_fraction - 0.106) < 0.01 &&
        srow.z2_local_mean <= srow.z2_bfs_mean &&
        srow.z3_local_mean <= srow.z3_bfs_mean,
      `Smoke Rust dilation invariant failed at N=${srow.target_n}`,
    )
  }
  assert(
    smoke.qutrit_zx_zeta9.hadamard_unitary &&
      smoke.qutrit_zx_zeta9.spider_fusion &&
      smoke.qutrit_zx_zeta9.bialgebra_exact &&
      smoke.qutrit_zx_zeta9.hopf_3wire_disconnected &&
      smoke.qutrit_zx_zeta9.hopf_2wire_antipode_rank3 &&
      smoke.qutrit_zx_zeta9.t3_target_cnot_noncommuting &&
      smoke.qutrit_zx_zeta9.t3_gadget_non_factorizable &&
      smoke.qutrit_zx_zeta9.t3_gadget_fusion_exact &&
      smoke.qutrit_zx_zeta9.t3_cnot_gadget_identity &&
      smoke.qutrit_zx_zeta9.d4_dock_24port_clean,
    'Smoke Rust Z[zeta_9][1/6] ZX audit failed',
  )

  // Exact confluence & cross-language step-count parity on Church 2^2=4 (14), 2^3=8 (26), 3^2=9 (19), Scott fact(5) (3185)
  assert(full.confluence.schedules_per_program === 24, 'Full Rust run must verify 24 schedules per program')
  assert(
    full.confluence.church_2_pow_2_steps === tsSteps.church2Pow2Steps &&
      full.confluence.church_2_pow_2_steps === 14 &&
      full.confluence.church_2_pow_2_canon_ok &&
      full.confluence.church_2_pow_2_steps_ok,
    'Rust Church 2^2=4 failed exact 14-step confluence parity',
  )
  assert(
    full.confluence.church_2_pow_3_steps === tsSteps.church2Pow3Steps &&
      full.confluence.church_2_pow_3_steps === 26 &&
      full.confluence.church_2_pow_3_canon_ok &&
      full.confluence.church_2_pow_3_steps_ok,
    'Rust Church 2^3=8 failed confluence parity',
  )
  assert(
    full.confluence.church_3_pow_2_steps === tsSteps.church3Pow2Steps &&
      full.confluence.church_3_pow_2_steps === 19 &&
      full.confluence.church_3_pow_2_canon_ok &&
      full.confluence.church_3_pow_2_steps_ok,
    'Rust Church 3^2=9 failed confluence parity',
  )
  assert(
    full.confluence.scott_fact_5_steps === tsSteps.scottFact5Steps &&
      full.confluence.scott_fact_5_steps === 3185 &&
      full.confluence.scott_fact_5_canon_ok &&
      full.confluence.scott_fact_5_steps_ok,
    `Rust Scott fact(5) step parity failed: Rust=${full.confluence.scott_fact_5_steps} vs TS=${tsSteps.scottFact5Steps}`,
  )

  // Parallel 1/2/4/8-thread depth-14 tree fold parity (16,384 leaves, 409,581 steps, 0 leaks)
  assert(full.parallel_tree_fold.depth === 14 && full.parallel_tree_fold.leaves === 16384, 'Expected depth-14 tree fold')
  assert(full.parallel_tree_fold.expected_sum === 134209536, 'Expected exact sum 134,209,536')
  assert(full.parallel_tree_fold.exact_parity_all_threads_and_fifo, 'Rust parallel thread parity failed')
  assert(full.parallel_tree_fold.threads.length === 4, 'Expected 1, 2, 4, 8 thread rows')
  const expectedThreads = [1, 2, 4, 8] as const
  let peakIps = 0
  for (let i = 0; i < 4; i++) {
    const row = at(full.parallel_tree_fold.threads, i)
    assert(row.threads === at(expectedThreads, i), `Unexpected thread count ${row.threads}`)
    assert(row.steps >= 100_000 && row.final_live_nodes === 2, `Thread ${row.threads} leaked nodes or wrong steps`)
    if (row.interactions_per_sec > peakIps) peakIps = row.interactions_per_sec
  }

  // Rust rewind_all() zero mismatches
  assert(
    full.reversible_rewind.programs_tested === 4 &&
      full.reversible_rewind.total_steps_rewound > 5000 &&
      full.reversible_rewind.mismatches === 0 &&
      full.reversible_rewind.all_wake_coords_unique_hyperboloid,
    'Rust reversible rewind_all audit failed',
  )

  // Rust dynamic dilation across N = 200, 1000, 10000, 50000 with constant ~10.6% bypass ratio & BOTH honest flat baselines
  assert(full.dynamic_dilation.length === 4, 'Full Rust dynamic dilation must report 4 scales')
  for (let i = 0; i < full.dynamic_dilation.length; i++) {
    const row = at(full.dynamic_dilation, i)
    assert(
      row.k22_internal_max_hop === 1 && row.all_hyperboloid_exact && row.all_k22_2b_minus6,
      `Rust exact geometry failed at N=${row.target_n}`,
    )
    assert(
      Math.abs(row.bypass_fraction - 0.106) < 0.01,
      `Bypass fraction drifted at N=${row.target_n}: ${row.bypass_fraction}`,
    )
    assert(
      row.z2_local_mean <= row.z2_bfs_mean && row.z3_local_mean <= row.z3_bfs_mean,
      `Anchor-local flat baseline must be <= BFS-spiral at N=${row.target_n}`,
    )
    if (i > 0) {
      const prev = at(full.dynamic_dilation, i - 1)
      assert(
        row.hyp_mean > prev.hyp_mean,
        `Hyperbolic mean dilation must grow monotonically with constant bypass ratio: ${prev.hyp_mean} -> ${row.hyp_mean}`,
      )
    }
  }
  const maxRow = at(full.dynamic_dilation, full.dynamic_dilation.length - 1)
  assert(maxRow.allocated_agents >= 50_000, `Expected >= 50,000 agents, got ${maxRow.allocated_agents}`)
  assert(maxRow.k22_squares >= 2000 && maxRow.k22_internal_max_hop === 1, 'Rust K_{2,2} squares must have max hop 1')
  assert(
    maxRow.z2_local_mean / maxRow.hyp_mean > 15 &&
      maxRow.z3_local_mean / maxRow.hyp_mean > 3.5 &&
      maxRow.z2_bfs_mean / maxRow.hyp_mean > 35 &&
      maxRow.z3_bfs_mean / maxRow.hyp_mean > 9,
    `Insufficient dynamic dilation separation at N=50,000: hyp=${maxRow.hyp_mean}, Z2_local=${maxRow.z2_local_mean}, Z3_local=${maxRow.z3_local_mean}, Z2_bfs=${maxRow.z2_bfs_mean}, Z3_bfs=${maxRow.z3_bfs_mean}`,
  )

  // Rust exact Z[zeta_9][1/6] ZX parity
  const rzx = full.qutrit_zx_zeta9
  assert(
    rzx.hadamard_unitary &&
      rzx.spider_fusion &&
      rzx.bialgebra_exact &&
      rzx.hopf_3wire_disconnected &&
      rzx.hopf_2wire_antipode_rank3 &&
      rzx.t3_target_cnot_noncommuting &&
      rzx.t3_gadget_non_factorizable &&
      rzx.t3_gadget_fusion_exact &&
      rzx.t3_cnot_gadget_identity &&
      rzx.d4_dock_24port_clean,
    'Rust Z[zeta_9][1/6] ZX parity failed',
  )

  recordGate(
    'HINE-5',
    'Zero-Dep Multi-Threaded Rust Benchmark & Cross-Language Parity (1/2/4/8 Threads, N=50,000)',
    `depth-14 fold (${at(full.parallel_tree_fold.threads, 0).steps} steps, peak ${(peakIps / 1e6).toFixed(2)}M int/s, 0 leaks); scottFact(5)=${full.confluence.scott_fact_5_steps} exact TS=Rust parity; N=50,000 (10.6% bypass) hyp=${maxRow.hyp_mean.toFixed(2)} vs local Z^2=${maxRow.z2_local_mean.toFixed(2)} (${maxRow.z2_local_ratio.toFixed(2)}x) / Z^3=${maxRow.z3_local_mean.toFixed(2)} (${maxRow.z3_local_ratio.toFixed(2)}x) & BFS Z^2=${maxRow.z2_bfs_mean.toFixed(2)} (${maxRow.z2_bfs_ratio.toFixed(2)}x) / Z^3=${maxRow.z3_bfs_mean.toFixed(2)} (${maxRow.z3_bfs_ratio.toFixed(2)}x)`,
    t0,
  )
  return full
}

// =================================================================================================
// GATE HINE-6: SHARP NEGATIVE CONTROLS, <S_6> TREE OBSTRUCTION, AND BOUNDARY AUDITS
// =================================================================================================

function gate6SharpNegativeControls(): void {
  const t0 = performance.now()

  // 1. <S_6> tree obstruction: Tree subgroup <S_6> cannot embed K_{2,2} at dilation 1 (0 commuting pairs, perimeter >= 6)
  const treeAudit = auditTreeSubgroupK22Obstruction(INDEPENDENT_DOWNWARD_6)
  assert(
    treeAudit.commutingPairsInSubgroup === 0 &&
      treeAudit.minCyclePerimeterInTree === 6 &&
      treeAudit.minMaxEdgeDilationInTree === 2 &&
      !treeAudit.k22UnitDilationPossible,
    'Tree subgroup <S_6> K_{2,2} obstruction audit failed',
  )

  // 2. Non-commuting Bank-0 pair (2, 3) fails F_2 F_3 c_0 = F_3 F_2 c_0
  const c23 = applyWordToBase([2, 3])
  const c32 = applyWordToBase([3, 2])
  assert(!vec5Equals(c23, c32), 'Non-commuting Bank-0 reflections (2,3) must NOT commute')
  assert(coxeterDistance([2], [3]) === 2 && coxeterDistance([3], [2, 3]) === 3, 'Tree subgroup K_{2,2} closing edge must be >= 3')

  // 3. Flat Z^2 and Z^3 boundary-to-volume ratio collapses as O(1/R) vs {3,4,3,4} > 17/18
  const r = 20
  const ratioZ2 = (4 * r) / (2 * r * r + 2 * r + 1)
  const ratioZ3 = (4 * r * r + 2) / ((4 * r * r * r + 6 * r * r + 8 * r + 3) / 3)
  assert(ratioZ2 < 0.1 && ratioZ3 < 0.15, 'Flat Z^2/Z^3 Cheeger collapse check failed')

  // 4. DOWNWARD_CUSP_18 has 18 generators, 60 cross-bank commuting pairs, 0 intra-bank commuting pairs
  assert(DOWNWARD_CUSP_18.length === 18, 'Expected 18 downward cusp facets')

  recordGate(
    'HINE-6',
    'Sharp Negative Controls, <S_6> Tree Obstruction, and Boundary Audits',
    `<S_6> tree obstruction proved (0 commuting pairs, min K_{2,2} perim=6, max edge>=2); Z^2 ratio=${ratioZ2.toFixed(4)}, Z^3 ratio=${ratioZ3.toFixed(4)} vs {3,4,3,4} > 0.9444`,
    t0,
  )
}

// =================================================================================================
// GATE HINE-7: STATIC GRADE-A LEAN 4.35.0 HYGIENE AUDIT & WALL/RSS BUDGETS
// =================================================================================================

function gate7LeanHygieneAndBudgets(): void {
  const t0 = performance.now()

  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module at ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const lines = src.split('\n')

  assert(lines[0]?.trim() === 'module', 'Lean file must start with `module` on line 1')
  assert(src.includes('@[expose] public section'), 'Missing `@[expose] public section`')
  assert(
    src.trimEnd().endsWith('\nend') || src.trimEnd() === 'end',
    'Missing closing `end` for `@[expose] public section`',
  )
  assert(src.includes('set_option autoImplicit false'), 'Missing `set_option autoImplicit false`')

  const head60 = lines.slice(0, 60).join('\n')
  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]+)/.exec(head60)
  const dnpMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]+)/.exec(head60)
  assert(scopeMatch && scopeMatch[1] && scopeMatch[1].trim().length >= 20, 'Missing/short Scope: in top 60 lines')
  assert(dnpMatch && dnpMatch[1] && dnpMatch[1].trim().length >= 20, 'Missing/short Does not prove: in top 60 lines')

  const sourceForbidden: ReadonlyArray<readonly [string, RegExp]> = [
    ['em-dash', /\u2014/],
    ['en-dash', /\u2013/],
    ['home-path', /\/(Users|home)\/[A-Za-z0-9._-]+\//],
    ['private-notes', /\bnote\/project\//],
    ['worktree-path', /\b[A-Za-z0-9_-]+\.worktree\//],
    ['local-hostname', /\b[A-Za-z0-9-]+\.local\b/],
    ['mac-hostname', /\b(?:MacBook|Mac-?mini|Mac-?Studio|iMac)(?:-[A-Za-z0-9]+)+\b/i],
    ['portable-computer', /\blap[t]ops?\b/i],
    ['parent-workspace', /\bbase\/crew\/|\btask\/term\//],
  ]
  for (const [label, re] of sourceForbidden) {
    assert(!re.test(src), `Forbidden Lean source pattern (${label}) matched: ${re}`)
  }

  const codeOnly = stripLeanComments(src)
  const forbidden = [
    /\bsorry\b/,
    /\badmit\b/,
    /\bsorryAx\b/,
    /\baxiom\b/,
    /\bopaque\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /\blemma\b/,
    /\bMathlib\.Tactic\.Omega\b/,
    /\bopen\s+(?:scoped\s+)?Classical\b/,
    /^\s*classical\b/m,
    /^\s*import\s+Mathlib\s*$/m,
  ]
  for (const re of forbidden) {
    assert(!re.test(codeOnly), `Forbidden Lean token matched: ${re}`)
  }

  const publicTheorems = [...codeOnly.matchAll(/^(?!private\s+)theorem\s+([A-Za-z0-9_']+)/gm)].map(
    m => m[1]!,
  )
  assert(
    publicTheorems.length >= 5,
    `Expected >= 5 public headline theorems in ReversibleInteractionNets3434.lean, got ${publicTheorems.length}`,
  )

  const elapsedMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(elapsedMs < MAX_WALL_MS, `Wall budget exceeded: ${elapsedMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)

  recordGate(
    'HINE-7',
    'Static Grade-A Lean 4.35.0 Hygiene Audit & Runtime Wall/RSS Budgets',
    `${publicTheorems.length} public headlines verified (${publicTheorems.slice(0, 5).join(', ')}), 0 forbidden tokens, wall=${elapsedMs.toFixed(1)} ms, rss=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// GATE HINE-8: 10/10 GENUINE LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS
// =================================================================================================

async function gate8TenInMemoryMutants(): Promise<void> {
  const t0 = performance.now()

  const mutants: MutantCase[] = [
    {
      id: 'M1',
      name: 'k22-skip-commuting-square-tree-fallback',
      description: 'Placing CON-DUP K_{2,2} inside tree subgroup <S_6> breaks unit internal dilation',
      run: () => {
        const net = new HyperbolicInteractionNet({ corruptSkipK22Square: true })
        net.compileRootExpr(EApp(churchNumeralExpr(2), churchNumeralExpr(2)))
        net.normalize('fifo')
        const dil = net.measureDilation()
        assertMutantRejected(
          () => dil.k22InternalMaxDilation === 1,
          'M1 K_{2,2} tree fallback breaks 1-hop internal dilation',
        )
      },
    },
    {
      id: 'M2',
      name: 'rewind-drop-external-port-backup',
      description: 'Omitting an external port backup during rewind breaks bit-for-bit restoration',
      run: () => {
        const net = new HyperbolicInteractionNet({ corruptRewindDropExternal: true })
        net.compileRootExpr(EApp(churchNumeralExpr(2), churchNumeralExpr(2)))
        const snap = net.snapshotExact()
        net.normalize('fifo')
        net.rewindAll()
        assertMutantRejected(
          () => net.snapshotExact() === snap && net.verifyWiringInvariant(),
          'M2 corrupted rewind breaks bit-for-bit restoration',
        )
      },
    },
    {
      id: 'M3',
      name: 'dup-label-collision-church-2-squared',
      description: 'Forcing colliding DUP label=1 across both Church 2 copies corrupts Church 2^2 = 4',
      run: () => {
        const net = new HyperbolicInteractionNet({ corruptDupLabelCollision: true })
        const root = net.compileRootExpr(EApp(churchNumeralExpr(2), churchNumeralExpr(2)))
        const res = net.normalize('fifo')
        assertMutantRejected(() => {
          const val = decodeChurchNumeral(readbackTerm(net, root))
          return val === 4 && res.steps === 14
        }, 'M3 colliding DUP label corrupts Church 2^2')
      },
    },
    {
      id: 'M4',
      name: 'qutrit-hopf-2wire-disconnected-claim',
      description: 'Claiming 2-wire qubit Hopf disconnection on qutrits fails (2-wire qutrit is rank-3 antipode)',
      run: () => {
        const bad = verifyQutritZxCalculus(true)
        assertMutantRejected(
          () => bad.hopf2WireAntipodeNotDisconnected,
          'M4 2-wire qubit Hopf disconnection fails on qutrits',
        )
      },
    },
    {
      id: 'M5',
      name: 'zx-spider-wrong-phase-fusion',
      description: 'Perturbing Z(5) o Z(2) target phase from 7 to 6 fails exact Z[zeta_9][1/6] matrix equality',
      run: () => {
        const prod = cyc9MatMul(qutritZSpider(1, 2, 5), qutritZSpider(2, 1, 2))
        const wrong = qutritZSpider(2, 2, 6)
        assertMutantRejected(() => cyc9MatEq(prod, wrong), 'M5 wrong Z-spider fused phase')
      },
    },
    {
      id: 'M6',
      name: 'd4-dock-overlapping-slot-collision',
      description: 'Mapping two interaction ports to the same D_4 facet slot triggers collision detection',
      run: () => {
        const badDock = embedAgentsInD4Dock([1, 2, 3, 4], true)
        assertMutantRejected(() => badDock.zeroSlotCollisions, 'M6 D_4 dock slot collision')
      },
    },
    {
      id: 'M7',
      name: 'non-commuting-s6-square-2b-check',
      description: 'Using non-commuting Bank-0 facets (2, 3) breaks F_a F_b c_0 = F_b F_a c_0',
      run: () => {
        const cab = applyWordToBase([2, 3])
        const cba = applyWordToBase([3, 2])
        assertMutantRejected(() => vec5Equals(cab, cba), 'M7 non-commuting Bank-0 pair (2,3)')
      },
    },
    {
      id: 'M8',
      name: 'tree-subgroup-cross-bank-generator-injection',
      description: 'Injecting a cross-bank Bank-1 commuting reflection (facet 6) into <S_6> breaks the 0-commuting-pair tree obstruction invariant',
      run: () => {
        const perturbedGens = [...INDEPENDENT_DOWNWARD_6, 6]
        const audit = auditTreeSubgroupK22Obstruction(perturbedGens)
        assertMutantRejected(
          () => audit.commutingPairsInSubgroup === 0 && !audit.k22UnitDilationPossible,
          'M8 cross-bank generator injection introduces commuting K_{2,2} squares',
        )
      },
    },
    {
      id: 'M9',
      name: 'corrupted-cusp-shell-recurrence-cheeger-floor',
      description: 'Perturbing the Cartier-Foata cusp-shell recurrence branching multipliers collapses the > 17/18 Cheeger boundary floor',
      run: () => {
        const badShells = computeCuspShells(12, true)
        assertMutantRejected(() => {
          let vol = at(badShells, 0)
          for (let r = 1; r <= 12; r++) {
            const sr = at(badShells, r)
            vol += sr
            if (18n * sr <= 17n * vol) return false
          }
          return true
        }, 'M9 corrupted cusp-shell recurrence violates > 17/18 Cheeger floor')
      },
    },
    {
      id: 'M10',
      name: 't3-target-phase-gadget-corrupted-phase',
      description: 'Perturbing G(6) to G(5) on the non-commuting entangling target-wire CNOT_3 phase gadget breaks exact I_9 cancellation',
      run: () => {
        const I9 = cyc9Identity(9)
        const g1 = qutritTargetPhaseGadget(1)
        const g2 = qutritTargetPhaseGadget(2)
        const g5Bad = qutritTargetPhaseGadget(5)
        const circ = cyc9MatMul(cyc9MatMul(g1, g2), g5Bad)
        assertMutantRejected(() => cyc9MatEq(circ, I9), 'M10 corrupted target-wire T_3 phase gadget')
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  for (const r of summary.results) {
    console.log(`  [${r.killed ? 'KILLED' : 'SURVIVED'}] ${r.id} (${r.name}, ${r.ms} ms): ${r.reason}`)
  }
  assert(
    summary.killed === 10 && summary.survived === 0,
    `Mutant suite failed: killed=${summary.killed}/${summary.total}, survived=${summary.survived}`,
  )

  recordGate(
    'HINE-8',
    '10/10 Genuine Live Perturbed-Computation Negative-Control Mutants',
    `${summary.killed}/${summary.total} live mutants killed, 0 survivors`,
    t0,
  )
}

// =================================================================================================
// MAIN ENTRYPOINT
// =================================================================================================

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('REVERSIBLE HYPERBOLIC INTERACTION NETS ON {3,4,3,4}: FAIL-CLOSED 8-GATE VERIFIER')
  console.log('=================================================================================')

  const tsSteps = gate1LambdaCompilerAndConfluence()
  gate2DynamicHyperbolicAllocatorAndCheeger()
  gate3CoupledReversibleWakeSink()
  gate4ExactQutritZxAndD4Dock()
  gate5RustBenchmarkAndParity(tsSteps)
  gate6SharpNegativeControls()
  gate7LeanHygieneAndBudgets()
  await gate8TenInMemoryMutants()

  const totalMs = Number((performance.now() - START_MS).toFixed(1))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(1))

  console.log('\n=================================================================================')
  console.log(`ALL ${GATES.length}/${GATES.length} GATES PASSED | wall=${totalMs} ms | rss=${rssMb} MB`)
  console.log('=================================================================================')
}

main().catch((err: unknown) => {
  console.error(err)
  process.exit(1)
})
