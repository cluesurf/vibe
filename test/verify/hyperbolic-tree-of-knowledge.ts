// =================================================================================================
// NOVEL {3,4,3,4} HYPERBOLIC DATA STRUCTURES FOR TREE-OF-KNOWLEDGE MODELING: VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess),
// zero working-directory dependence (import.meta.url), fast (< 12 s, < 256 MB RSS), fail-closed.
//
// Verifies:
//   - Live TS library `code/compute/hyperbolic-knowledge-tree.ts` (all 4 structures + parity)
//   - Rust zero-dep benchmark `code/compute/physics/hyperbolic-knowledge-tree-rust/`
//     (`results-full.json` up to N = 50,000 & `results-smoke.json`)
//   - Static Grade-A Lean 4.35.0 hygiene of `code/proof/Vibe/HyperbolicTreeOfKnowledge.lean` (5 thms)
//   - 10/10 live perturbed-computation in-memory negative-control mutants KILLED (`runMutantSuite`)
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  HyperbolicSemanticDag,
  MascConeScheduler,
  POTTER_CMP,
  PotterCoxeterKnowledgeTree,
  THREE_BANKS_16CELL,
  THREE_BANKS_DOWNWARD_6,
  ThreeBankPrefixSketch,
  areIncomparablePaths,
  auditThreeBankPartition,
  decodeStructureCode,
  encodeStructureCode,
  fstcd,
  isPrefixPath,
  nxtcd,
  potterCmpEval,
  prefix,
  prvcd,
  slotBankIndex,
  subtreeUpperBound,
  trnacd,
  trncd,
  verifyUniqueCoxeterWords,
  type MascQuery,
} from '../../code/compute/hyperbolic-knowledge-tree'
import {
  DOWNWARD_CUSP_18,
  coxeterWordKey,
  deterministicSequence,
  measureCompleteTreeDilation,
  reduceCartierFoata,
} from '../../code/compute/hyperbolic-runtime'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/HyperbolicTreeOfKnowledge.lean')
const RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/hyperbolic-knowledge-tree-rust/results-full.json',
)
const RUST_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/hyperbolic-knowledge-tree-rust/results-smoke.json',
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

interface RustHoleAudit {
  readonly hole_pct: number
  readonly holes_released: number
  readonly queries_tested: number
  readonly nxtdex_success: number
  readonly prvdex_success: number
  readonly sibdex_success: number
  readonly max_hole_span_skipped: number
  readonly naive_nxtcd_queries_tested: number
  readonly naive_nxtcd_success: number
  readonly naive_nxtcd_failures: number
  readonly naive_nxtcd_failure_rate: number
}

interface RustTreeScale {
  readonly n: number
  readonly max_depth_reached: number
  readonly edges_checked: number
  readonly hyp_mean_stretch: number
  readonly hyp_max_stretch: number
  readonly z2_mean_stretch: number
  readonly z2_max_stretch: number
  readonly z3_mean_stretch: number
  readonly z3_max_stretch: number
  readonly subtree_queries: number
  readonly pointer_total_hops: number
  readonly pointer_mean_hops: number
  readonly potter_waves_per_query: number
  readonly subtree_parity_exact: boolean
  readonly graft_count: number
  readonly grafted_nodes_total: number
  readonly potter_graft_physical_moves: number
  readonly sorted_array_baseline_moves: number
  readonly graft_commutativity_exact: boolean
  readonly isa_queries_tested: number
  readonly isa_parity_exact: boolean
  readonly hole_audits: readonly RustHoleAudit[]
}

interface RustDagScale {
  readonly n: number
  readonly cross_link_pct: number
  readonly edge_count: number
  readonly cross_link_count: number
  readonly minimal_entries: number
  readonly replicated_entries: number
  readonly replication_factor: number
  readonly diamond_nodes: number
  readonly max_paths_per_node: number
  readonly mode_a_waves: number
  readonly mode_b_mean_waves: number
  readonly mode_a_b_dfs_parity_exact: boolean
  readonly plisted_topo_waves: number
  readonly sequential_kahn_steps: number
  readonly plisted_topo_valid: boolean
  readonly plisted_edge_violations: number
  readonly neg_ctrl_phantom_duplicates: number
}

interface RustDiamondStress {
  readonly stages: number
  readonly minimal_vertices: number
  readonly sink_paths: number
  readonly total_replicated_entries: number
  readonly replication_factor: number
}

interface RustSketchScale {
  readonly n: number
  readonly tier0_queries: number
  readonly tier0_false_negatives: number
  readonly tier0_mean_pruning_ratio: number
  readonly tier1_queries: number
  readonly tier1_false_negatives: number
  readonly tier1_mean_pruning_ratio: number
  readonly tier1_false_positive_rate: number
  readonly lca_pairs_tested: number
  readonly lca_brackets_sound: number
  readonly sketch_single_word_bytes: number
  readonly inverted_index_separate_tables_needed: number
  readonly neg_ctrl_overlap_tier0_false_negatives: number
}

interface RustMascRow {
  readonly stream_count: number
  readonly workload: string
  readonly total_queries: number
  readonly sequential_waves: number
  readonly parallel_waves: number
  readonly speedup: number
  readonly total_collisions: number
  readonly neg_ctrl_overlap_collisions: number
  readonly total_records_matched: number
  readonly min_matched_per_query: number
  readonly result_parity_exact: boolean
}

interface RustResultsPayload {
  readonly mode: string
  readonly wall_ms: number
  readonly geometry_partition: {
    readonly d4_root_count: number
    readonly bank_sizes: readonly [number, number, number]
    readonly bank_antipodal_pairs: readonly [number, number, number]
    readonly intra_bank_adj_edges: number
    readonly cusp_layer_facets: number
    readonly downward_cusp_cones: number
    readonly downward_cones_per_bank: readonly [number, number, number]
    readonly downward_cross_bank_commuting_pairs: number
    readonly downward_intra_bank_commuting_pairs: number
    readonly masc_18_cone_total_cells: number
    readonly masc_18_cone_unique_coxeter_words: number
  }
  readonly potter_table_5_1_witness: {
    readonly input_code: number
    readonly fstcd: number
    readonly prvcd: number
    readonly nxtcd: number
    readonly trncd: number
    readonly trnacd: number
  }
  readonly potter_coxeter_tree_scaling: readonly RustTreeScale[]
  readonly hyperbolic_semantic_dag_scaling: readonly RustDagScale[]
  readonly diamond_chain_exponential_stress: readonly RustDiamondStress[]
  readonly three_bank_prefix_sketch_scaling: readonly RustSketchScale[]
  readonly masc_cone_scheduler_scaling: readonly RustMascRow[]
}

// =================================================================================================
// GATE HTOK-1: POTTER-COXETER STRUCTURE-CODE KNOWLEDGE TREE (ALL 5 CAPABILITIES)
// =================================================================================================

function buildSampleKnowledgePaths(): number[][] {
  const paths: number[][] = [[]]
  // Build deterministic 5-ary / 3-ary ontology up to depth 5 (exact 142 concepts)
  for (let a = 1; a <= 5; a++) {
    paths.push([a])
    for (let b = 1; b <= 3; b++) {
      paths.push([a, b])
      for (let c = 1; c <= 3; c++) {
        paths.push([a, b, c])
        if (b <= 2 && c <= 2) {
          for (let d = 1; d <= 3; d++) {
            paths.push([a, b, c, d])
            if (a <= 2 && d === 1) {
              paths.push([a, b, c, d, 1])
              paths.push([a, b, c, d, 2])
            }
          }
        }
      }
    }
  }
  return paths
}

function gate1PotterCoxeterKnowledgeTree(): void {
  const t0 = performance.now()

  // 1a. Bit-for-bit verification of Potter Table 5-1 (width 6, hex base 16, code 0x122000).
  const c122 = encodeStructureCode([1, 2, 2], 6, 16)
  assert(c122 === 0x122000, `Expected 0x122000, got 0x${c122.toString(16)}`)
  assert(fstcd(c122, 6, 16) === 0x122100, 'fstcd(0x122000) !== 0x122100')
  assert(prvcd(c122, 6, 16) === 0x121000, 'prvcd(0x122000) !== 0x121000')
  assert(nxtcd(c122, 6, 16) === 0x123000, 'nxtcd(0x122000) !== 0x123000')
  assert(trncd(c122, 6, 16) === 0x120000, 'trncd(0x122000) !== 0x120000')
  assert(trnacd(c122, 6, 16) === 0x100000, 'trnacd(0x122000) !== 0x100000')
  const pref = prefix(c122, 6, 16)
  assert(pref.length === 3 && pref[0] === 1 && pref[1] === 2 && pref[2] === 2, 'prefix(0x122000) mismatch')
  assert(prvcd(0x121000, 6, 16) === null, 'prvcd on leftmost sibling must be null')
  assert(nxtcd(0x12f000, 6, 16) === null, 'nxtcd on max digit F must be null')
  assert(subtreeUpperBound(0x12f000, 6, 16) === 0x130000, 'subtreeUpperBound on F digit must still work')
  assert(
    decodeStructureCode(encodeStructureCode([1, 15, 2, 14], 8, 16), 8, 16).join(',') === '1,15,2,14',
    'encode/decode roundtrip failed',
  )

  // 1b. Build live PotterCoxeterKnowledgeTree (pentary-free on I_0 \ L) and verify exact stretch 1.000
  //     plus exhaustive pairwise prefix <-> subtree range containment equivalence.
  const paths = buildSampleKnowledgePaths()
  assert(paths.length === 142, `Expected 142 sample ontology concepts, got ${paths.length}`)
  const tree = new PotterCoxeterKnowledgeTree(10, 16, 'pentary-free')
  for (let i = 0; i < paths.length; i++) {
    tree.insertConcept(i, `concept_${i}`, at(paths, i))
  }
  const stretchAudit = tree.verifyCoxeterTreeStretch()
  assert(
    stretchAudit.edgesChecked === paths.length - 1 &&
      stretchAudit.meanStretch === 1.0 &&
      stretchAudit.maxStretch === 1.0 &&
      stretchAudit.allWordsReduced,
    `Expected exact 1.000 stretch on all ${paths.length - 1} edges, got ${JSON.stringify(stretchAudit)}`,
  )
  const uniqAudit = verifyUniqueCoxeterWords(paths, 'pentary-free')
  assert(uniqAudit.uniqueCount === paths.length && uniqAudit.allReduced, 'Coxeter word collision detected')

  // Exhaustive pairwise range-containment check across all paths:
  let pairChecks = 0
  for (let i = 0; i < paths.length; i++) {
    const u = at(paths, i)
    const cu = encodeStructureCode(u, 10, 16)
    const up = subtreeUpperBound(cu, 10, 16)
    for (let j = 0; j < paths.length; j++) {
      const v = at(paths, j)
      const cv = encodeStructureCode(v, 10, 16)
      const lhs = isPrefixPath(u, v)
      const rhs = cv >= cu && cv < up
      assert(lhs === rhs, `Range-containment equivalence failed for u=[${u}] v=[${v}]`)
      pairChecks++
    }
  }

  // 1c. 1-wave parallel subtree range queries vs ground-truth prefix scan.
  let rangeQueriesVerified = 0
  for (let i = 1; i < 45; i++) {
    const targetPath = at(paths, i)
    const targetCode = encodeStructureCode(targetPath, 10, 16)
    const res = tree.subtreeRangeQuery(targetCode)
    assert(res.parallelWaves === 1, 'Subtree query must run in 1 parallel wave')
    const truthIds = paths
      .map((p, id) => ({ p, id }))
      .filter(x => isPrefixPath(targetPath, x.p))
      .map(x => x.id)
      .sort((a, b) => a - b)
    const gotIds = res.records.map(r => r.conceptId).sort((a, b) => a - b)
    assert(gotIds.length === truthIds.length, `Subtree query size mismatch at [${targetPath}]`)
    for (let k = 0; k < truthIds.length; k++) {
      assert(at(gotIds, k) === at(truthIds, k), `Subtree query id mismatch at [${targetPath}]`)
    }
    rangeQueriesVerified++
  }

  // 1d. Zero-move runtime subtree grafting (`graftExistingCellsInPlace`) + commutativity audit.
  const graftTree = new PotterCoxeterKnowledgeTree(10, 16, 'pentary-free')
  const baseCellA = graftTree.insertConcept(10, 'root_A', [1])
  const baseCellB = graftTree.insertConcept(20, 'root_B', [2])
  const floating1 = graftTree.insertConcept(101, 'sub_1', [5, 1])
  const floating2 = graftTree.insertConcept(102, 'sub_2', [5, 2])
  const slotBefore1 = floating1.physicalSlot
  const slotBefore2 = floating2.physicalSlot
  const graftRes = graftTree.graftExistingCellsInPlace(
    [1, 3],
    [
      { physicalSlot: slotBefore1, relativePath: [1] },
      { physicalSlot: slotBefore2, relativePath: [2] },
    ],
  )
  assert(
    graftRes.physicalMoves === 0 && graftRes.codeUpdates === 2 && graftRes.parallelWaves === 1,
    'Zero-move grafting reported physical moves',
  )
  assert(
    floating1.physicalSlot === slotBefore1 && floating2.physicalSlot === slotBefore2,
    'Physical slot index changed during zero-move graft',
  )
  assert(
    floating1.structureCode === encodeStructureCode([1, 3, 1], 10, 16) &&
      floating2.structureCode === encodeStructureCode([1, 3, 2], 10, 16),
    'Grafted structure codes incorrect',
  )
  assert(baseCellA.physicalSlot === 0 && baseCellB.physicalSlot === 1, 'Existing cells disturbed')

  // Commutativity on incomparable prefixes p1 = [1, 2], p2 = [3, 4]:
  const p1 = [1, 2]
  const p2 = [3, 4]
  assert(areIncomparablePaths(p1, p2), 'Expected incomparable prefixes')
  const runComm = (firstP: number[], secondP: number[]): number[] => {
    const t = new PotterCoxeterKnowledgeTree(10, 16, 'pentary-free')
    t.insertConcept(0, 'root', [])
    t.insertConcept(1, 'old1', [1, 2])
    t.insertConcept(2, 'old1c', [1, 2, 1])
    t.insertConcept(3, 'old2', [3, 4])
    t.insertConcept(4, 'keep', [2, 1])
    const specA = [
      { conceptId: 50, label: 'gA0', relativePath: [] as number[] },
      { conceptId: 51, label: 'gA1', relativePath: [1] },
      { conceptId: 52, label: 'gA2', relativePath: [2] },
    ]
    const specB = [
      { conceptId: 60, label: 'gB0', relativePath: [] as number[] },
      { conceptId: 61, label: 'gB1', relativePath: [1] },
      { conceptId: 62, label: 'gB2', relativePath: [1, 2] },
    ]
    if (firstP === p1) {
      t.graftSubtree(p1, specA, { releaseTargetFirst: true })
      t.graftSubtree(p2, specB, { releaseTargetFirst: true })
    } else {
      t.graftSubtree(p2, specB, { releaseTargetFirst: true })
      t.graftSubtree(p1, specA, { releaseTargetFirst: true })
    }
    return t.getActiveCellsSorted().map(c => c.structureCode)
  }
  const commAB = runComm(p1, p2)
  const commBA = runComm(p2, p1)
  assert(commAB.length === commBA.length, 'Grafting commutativity length mismatch')
  for (let i = 0; i < commAB.length; i++) {
    assert(at(commAB, i) === at(commBA, i), `Grafting commutativity code mismatch at ${i}`)
  }

  // 1e. Reversible hole release (30% holes) + nxtdex / prvdex / sibdex + strict adjunction.
  const dropSeq = deterministicSequence(paths.length, 0x99aabb, 100)
  let releasedHoles = 0
  for (let i = 1; i < paths.length; i++) {
    if (at(dropSeq, i) < 30) {
      const code = encodeStructureCode(at(paths, i), 10, 16)
      const rel = tree.releaseCell(code)
      assert(rel.released && rel.physicalMoves === 0, 'releaseCell failed or moved data')
      releasedHoles++
    }
  }
  assert(
    releasedHoles >= Math.floor(paths.length * 0.2) && tree.holeCount === releasedHoles,
    `Insufficient holes created: ${releasedHoles} of ${paths.length}`,
  )
  const surviving = tree.getActiveCellsSorted()
  for (let i = 1; i + 1 < surviving.length; i++) {
    const prevCell = at(surviving, i - 1)
    const curCell = at(surviving, i)
    const nextCell = at(surviving, i + 1)
    const nx = tree.nxtdex(curCell.structureCode)
    const pr = tree.prvdex(curCell.structureCode)
    const sb = tree.sibdex(curCell.structureCode)
    assert(nx?.structureCode === nextCell.structureCode, 'nxtdex missed surviving successor across hole')
    assert(pr?.structureCode === prevCell.structureCode, 'prvdex missed surviving predecessor across hole')
    assert(
      sb.prev?.structureCode === prevCell.structureCode &&
        sb.next?.structureCode === nextCell.structureCode &&
        sb.parallelWaves === 1,
      'sibdex mismatch across holes',
    )
    // Verify strict adjunction: nxtdex(prev) == cur <==> prvdex(cur) == prev
    assert(
      tree.nxtdex(prevCell.structureCode)?.structureCode === curCell.structureCode &&
        tree.prvdex(curCell.structureCode)?.structureCode === prevCell.structureCode,
      'nxtdex/prvdex adjunction violated',
    )
  }

  // 1f. Potter Fig. 5-35 / 5-36 Semantic Network (IS_A + inherited properties + .cmp. filters).
  const zoo = new PotterCoxeterKnowledgeTree(8, 16, 'pentary-free')
  zoo.insertConcept(1, 'animal', [1], [{ attribute: 'breathes', value: 'oxygen' }])
  zoo.insertConcept(2, 'mammal', [1, 1], [{ attribute: 'blood', value: 'warm' }])
  zoo.insertConcept(3, 'carnivore', [1, 1, 1], [{ attribute: 'eats', value: 'meat' }])
  zoo.insertConcept(4, 'cat', [1, 1, 1, 1], [{ attribute: 'eats', value: 'fish' }])
  zoo.insertConcept(5, 'cheetah', [1, 1, 1, 1, 1], [{ attribute: 'speed', value: 'fast' }])
  const sylvia = zoo.insertConcept(6, 'sylvia', [1, 1, 1, 1, 1, 1], [{ attribute: 'spots', value: 'solid' }])
  zoo.insertConcept(7, 'herbivore', [1, 1, 2], [{ attribute: 'eats', value: 'plants' }])
  zoo.insertConcept(8, 'deer', [1, 1, 2, 1])

  const sylviaFoods = zoo.queryInheritedProperties(sylvia.structureCode, 'eats')
  const foodVals = sylviaFoods.facts.map(f => f.value).sort()
  assert(
    foodVals.length === 2 && foodVals[0] === 'fish' && foodVals[1] === 'meat',
    `Expected sylvia inherited eats=[fish, meat], got [${foodVals.join(',')}]`,
  )
  const sylviaAll = zoo.queryInheritedProperties(sylvia.structureCode)
  assert(sylviaAll.facts.length === 6 && sylviaAll.ancestorChain.length === 6, 'IS_A chain incomplete')

  // Verify Potter .cmp. 3-bit operator across all 8 codes and subtree+fact query:
  assert(potterCmpEval(5, 9, POTTER_CMP.LT) && !potterCmpEval(9, 5, POTTER_CMP.LT), '.cmp. LT failed')
  assert(potterCmpEval(5, 5, POTTER_CMP.EQ) && potterCmpEval(5, 5, POTTER_CMP.LE), '.cmp. EQ/LE failed')
  assert(potterCmpEval(9, 5, POTTER_CMP.GT) && potterCmpEval(5, 5, POTTER_CMP.GE), '.cmp. GT/GE failed')
  assert(potterCmpEval(5, 9, POTTER_CMP.NE) && potterCmpEval(5, 9, POTTER_CMP.DC), '.cmp. NE/DC failed')
  assert(!potterCmpEval(5, 5, POTTER_CMP.FALSE), '.cmp. FALSE failed')
  const wavesBeforeDirect = zoo.parallelWavesExecuted
  const directMeat = zoo.querySubtreeByFact(
    encodeStructureCode([1, 1], 8, 16),
    'eats',
    'meat',
    POTTER_CMP.EQ,
    false,
  )
  assert(
    zoo.parallelWavesExecuted - wavesBeforeDirect === directMeat.parallelWaves &&
      directMeat.matched.map(c => c.label).join(',') === 'carnivore',
    'Direct querySubtreeByFact wave accounting or result mismatch',
  )
  const wavesBeforeInh = zoo.parallelWavesExecuted
  const meatEaters = zoo.querySubtreeByFact(
    encodeStructureCode([1, 1], 8, 16),
    'eats',
    'meat',
    POTTER_CMP.EQ,
    true,
  )
  const meatNames = meatEaters.matched.map(c => c.label).sort()
  assert(
    zoo.parallelWavesExecuted - wavesBeforeInh === meatEaters.parallelWaves,
    `querySubtreeByFact inherited wave accounting drift: delta=${zoo.parallelWavesExecuted - wavesBeforeInh} vs returned=${meatEaters.parallelWaves}`,
  )
  assert(
    meatNames.join(',') === 'carnivore,cat,cheetah,sylvia',
    `Unexpected inherited meat-eaters: ${meatNames.join(',')}`,
  )

  recordGate(
    'HTOK-1',
    'Potter-Coxeter Structure-Code Knowledge Tree (Range, Grafting, Holes, IS_A)',
    `Table 5-1 0x122000 exact; ${paths.length} concepts stretch=1.000/1.000; ${pairChecks} range pairs exact; ${rangeQueriesVerified} 1-wave queries; 0-move graft commutative; ${releasedHoles} holes 100% nxtdex/prvdex/sibdex; zoo IS_A + .cmp. exact`,
    t0,
  )
}

// =================================================================================================
// GATE HTOK-2: DUAL-MODE HYPERBOLIC SEMANTIC DAG (POTTER §5.14)
// =================================================================================================

function gate2DualModeSemanticDag(): void {
  const t0 = performance.now()

  // 2a. Potter Fig. 5-37 expression DAG: 5*(a+i) + (a+i) where (a+i) is reached by 2 paths.
  const exprDag = new HyperbolicSemanticDag(8, 16, 'hex-2step')
  exprDag.addConcept(0, 'root_plus')
  exprDag.addConcept(1, 'mul')
  exprDag.addConcept(2, 'const_5')
  exprDag.addConcept(3, 'sub_plus')
  exprDag.addConcept(4, 'atom_a')
  exprDag.addConcept(5, 'atom_i')
  exprDag.addEdge(0, 1)
  exprDag.addEdge(0, 3)
  exprDag.addEdge(1, 2)
  exprDag.addEdge(1, 3)
  exprDag.addEdge(3, 4)
  exprDag.addEdge(3, 5)

  const exprTel = exprDag.telemetry()
  assert(
    exprTel.minimalEntryCount === 6 &&
      exprTel.replicatedEntryCount === 9 && // nodes 3,4,5 each appear twice: 6 + 3 = 9
      exprTel.diamondNodeCount === 3 &&
      exprTel.maxPathsPerNode === 2,
    `Expression DAG telemetry mismatch: ${JSON.stringify(exprTel)}`,
  )
  const exprTopo = exprDag.topologicalSortPlisted()
  assert(exprTopo.valid && exprTopo.edgeViolations === 0, 'Expression DAG plisted topo sort invalid')

  // 2b. Larger 60-concept multi-inheritance ontology DAG (diamond cross-links).
  const dag = new HyperbolicSemanticDag(10, 16, 'hex-2step')
  for (let i = 0; i < 60; i++) {
    dag.addConcept(i, `onto_${i}`)
  }
  // Base tree edges (arity 3)
  for (let i = 1; i < 60; i++) {
    dag.addEdge(Math.floor((i - 1) / 3), i)
  }
  // Add 15 cross-links creating realistic multiple-inheritance diamonds (e.g. bat -> mammal & flyer)
  const crossPairs: ReadonlyArray<readonly [number, number]> = [
    [1, 14],
    [2, 15],
    [3, 16],
    [4, 25],
    [5, 26],
    [6, 27],
    [7, 35],
    [8, 36],
    [9, 37],
    [10, 45],
    [11, 46],
    [12, 47],
    [13, 52],
    [14, 55],
    [15, 58],
  ]
  for (const [u, v] of crossPairs) {
    dag.addEdge(u, v)
  }

  const tel = dag.telemetry()
  assert(
    tel.minimalEntryCount === 60 &&
      tel.replicatedEntryCount > tel.minimalEntryCount &&
      tel.crossLinkCount === 15 &&
      tel.diamondNodeCount >= 15,
    `Ontology DAG telemetry unexpected: ${JSON.stringify(tel)}`,
  )

  // Verify Mode A (1-wave + conceptId dedup) === Mode B (minimal + cross-link waves) for ALL 60 nodes!
  let modeBWavesSum = 0
  for (let id = 0; id < 60; id++) {
    const resA = dag.queryReachableModeA(id)
    const resB = dag.queryReachableModeB(id)
    assert(resA.associativeWaves === 1, 'Mode A must run in 1 wave')
    assert(
      resA.conceptIds.length === resB.conceptIds.length,
      `Mode A vs Mode B reachability size mismatch at node ${id}`,
    )
    for (let k = 0; k < resA.conceptIds.length; k++) {
      assert(at(resA.conceptIds, k) === at(resB.conceptIds, k), `Mode A/B id mismatch at node ${id}`)
    }
    modeBWavesSum += resB.associativeWaves
  }

  const topo = dag.topologicalSortPlisted()
  assert(
    topo.valid && topo.edgeViolations === 0 && topo.order.length === 60 && topo.parallelWaves <= 6,
    `Ontology DAG plisted topo sort failed: ${JSON.stringify(topo)}`,
  )

  recordGate(
    'HTOK-2',
    'Dual-Mode Hyperbolic Semantic DAG (Mode A vs Mode B + plisted Topological Sort)',
    `Expr DAG 6 minimal vs 9 replicated; 60-node ontology (15 cross-links, ${tel.diamondNodeCount} diamonds): Mode A=${tel.replicatedEntryCount} (1 wave) vs Mode B=60 (mean ${(modeBWavesSum / 60).toFixed(2)} waves), 60/60 exact parity; plisted topo valid in ${topo.parallelWaves} waves (0 violations)`,
    t0,
  )
}

// =================================================================================================
// GATE HTOK-3: 24-CELL 3-BANK HYPERBOLIC PREFIX SKETCH
// =================================================================================================

function gate3ThreeBankPrefixSketch(): void {
  const t0 = performance.now()

  // 3a. Exact 24 = 8 + 8 + 8 D_4 16-cell partition audit.
  const part = auditThreeBankPartition(THREE_BANKS_16CELL)
  assert(
    part.bankSizes[0] === 8 &&
      part.bankSizes[1] === 8 &&
      part.bankSizes[2] === 8 &&
      part.totalUniqueSlots === 24 &&
      part.pairwiseDisjoint &&
      part.allIntraBankOrthogonalOrAntipodal &&
      part.intraBankAdjEdges === 0 &&
      part.antipodalPairsPerBank[0] === 4 &&
      part.antipodalPairsPerBank[1] === 4 &&
      part.antipodalPairsPerBank[2] === 4 &&
      part.downwardCountsPerBank[0] === 6 &&
      part.downwardCountsPerBank[1] === 6 &&
      part.downwardCountsPerBank[2] === 6 &&
      part.layerCountsPerBank[0] === 2 &&
      part.layerCountsPerBank[1] === 2 &&
      part.layerCountsPerBank[2] === 2 &&
      part.totalDownwardCones === 18 &&
      part.downwardCrossBankCommutingPairs === 60 &&
      part.downwardIntraBankCommutingPairs === 0,
    `Three-bank 16-cell partition audit failed: ${JSON.stringify(part)}`,
  )

  // 3b. Populate 512 hierarchical concepts into ThreeBankPrefixSketch (tier0=2, tier1=5).
  const sketch = new ThreeBankPrefixSketch(2, 5)
  const paths: number[][] = []
  const seq = deterministicSequence(512 * 8, 0x314159, 5)
  for (let id = 0; id < 512; id++) {
    const depth = 6 + (id % 3) // depths 6..8
    const path: number[] = []
    for (let d = 0; d < depth; d++) {
      path.push(at(seq, id * 8 + d) + 1)
    }
    paths.push(path)
    sketch.insert(id, path, [`domain_${path[0]}`, `leaf_${id % 17}`])
  }

  // Verify 0% false negatives on Tier-0 and Tier-1 cohort filters + strong pruning.
  let t0Fn = 0
  let t1Fn = 0
  let t0PruneSum = 0
  let t1PruneSum = 0
  for (let qi = 0; qi < 40; qi++) {
    const id = (qi * 11 + 3) % 512
    const p = at(paths, id)
    const r0 = sketch.queryTier0Cohort(p.slice(0, 2))
    const cand0 = new Set<number>(r0.candidates.map(c => c.conceptId))
    for (let j = 0; j < 512; j++) {
      if (isPrefixPath(p.slice(0, 2), at(paths, j)) && !cand0.has(j)) t0Fn++
    }
    t0PruneSum += r0.pruningRatio

    const r1 = sketch.queryTier1Cohort(p.slice(0, 5))
    const cand1 = new Set<number>(r1.candidates.map(c => c.conceptId))
    for (let j = 0; j < 512; j++) {
      if (isPrefixPath(p.slice(0, 5), at(paths, j)) && !cand1.has(j)) t1Fn++
    }
    t1PruneSum += r1.pruningRatio
  }
  assert(t0Fn === 0 && t1Fn === 0, `Sketch had false negatives: t0Fn=${t0Fn}, t1Fn=${t1Fn}`)
  assert(t0PruneSum / 40 > 10 && t1PruneSum / 40 > 100, 'Expected strong 3-bank cohort pruning')

  // Verify explicit prefix-length validation on queryTier0Cohort / queryTier1Cohort:
  let tier0WrongLenThrew = false
  try {
    sketch.queryTier0Cohort([1])
  } catch {
    tier0WrongLenThrew = true
  }
  let tier1WrongLenThrew = false
  try {
    sketch.queryTier1Cohort([1, 2, 3])
  } catch {
    tier1WrongLenThrew = true
  }
  assert(
    tier0WrongLenThrew && tier1WrongLenThrew,
    'Expected queryTier0Cohort / queryTier1Cohort to reject mismatched prefix lengths',
  )

  // Verify semantic-overlap top-1 self-recall (exact 24/24 slot match, 3/3 banks).
  const selfRecall = sketch.querySemanticOverlap(at(paths, 77), [`domain_${at(paths, 77)[0]}`, `leaf_${77 % 17}`], 3)
  assert(
    at(selfRecall, 0).record.conceptId === 77 &&
      at(selfRecall, 0).matchingSlots === 24 &&
      at(selfRecall, 0).banksMatched === 3,
    'Exact 24-slot self-recall failed',
  )

  // Verify 500/500 sound O(1) pairwise LCA brackets.
  let soundLca = 0
  for (let p = 0; p < 500; p++) {
    const a = (p * 19 + 1) % 512
    const b = (p * 37 + 13) % 512
    const br = sketch.classifyLcaBracket(a, b)
    if (br.bracketSound) soundLca++
  }
  assert(soundLca === 500, `Unsound LCA brackets: ${soundLca}/500`)

  recordGate(
    'HTOK-3',
    '24-Cell 3-Bank Hyperbolic Prefix Sketch (16-Cell Partition, Pruning, O(1) LCA)',
    `24 = 8+8+8 (0 intra-bank adj edges, 18 = 6+6+6 downward cones); N=512: 0 Tier-0/Tier-1 false negatives, mean pruning=${(t0PruneSum / 40).toFixed(1)}x / ${(t1PruneSum / 40).toFixed(1)}x, 500/500 sound O(1) LCA brackets`,
    t0,
  )
}

// =================================================================================================
// GATE HTOK-4: MULTI-ASSOCIATOR MASC 18-CONE SCHEDULER
// =================================================================================================

function gate4MascConeScheduler(): void {
  const t0 = performance.now()

  // Populate 18 disjoint cone trees (one per downward cusp facet in DOWNWARD_CUSP_18),
  // each parameterized by its rootFacet so every cell stays strictly inside its own bank's
  // 6 non-commuting downward generators and carries a globally unique reduced Coxeter word.
  const coneTrees = new Map<number, PotterCoxeterKnowledgeTree>()
  const allConeWordKeys = new Set<string>()
  const nonRootWordKeys = new Set<string>()
  let totalConeCells = 0
  let totalNonRootCells = 0

  for (let ci = 0; ci < DOWNWARD_CUSP_18.length; ci++) {
    const facet = at(DOWNWARD_CUSP_18, ci)
    const bankGens = new Set<number>(at(THREE_BANKS_DOWNWARD_6, slotBankIndex(facet)))
    const t = new PotterCoxeterKnowledgeTree(6, 16, 'pentary-free', facet)
    t.insertConcept(ci * 100, `cone_${facet}_root`, [])
    for (let b = 1; b <= 3; b++) {
      t.insertConcept(ci * 100 + b, `cone_${facet}_b${b}`, [b])
      for (let c = 1; c <= 2; c++) {
        t.insertConcept(ci * 100 + b * 10 + c, `cone_${facet}_b${b}_c${c}`, [b, c])
      }
    }
    const stretch = t.verifyCoxeterTreeStretch()
    assert(
      stretch.edgesChecked === 9 &&
        stretch.meanStretch === 1.0 &&
        stretch.maxStretch === 1.0 &&
        stretch.allWordsReduced,
      `Cone ${facet} stretch audit failed: ${JSON.stringify(stretch)}`,
    )
    for (const cell of t.getAllCells()) {
      assert(
        cell.coxeterWord.length >= 1 &&
          at(cell.coxeterWord, 0) === facet &&
          cell.coxeterWord.every(g => bankGens.has(g)),
        `Cone ${facet} word [${cell.coxeterWord.join(',')}] left its bank or lost rootFacet prefix`,
      )
      const reduced = reduceCartierFoata(cell.coxeterWord)
      assert(
        reduced.length === cell.coxeterWord.length &&
          reduced.every((g, idx) => g === cell.coxeterWord[idx]),
        `Cone ${facet} word [${cell.coxeterWord.join(',')}] was not Cartier-Foata reduced`,
      )
      const key = coxeterWordKey(reduced)
      allConeWordKeys.add(key)
      totalConeCells++
      if (cell.path.length > 0) {
        nonRootWordKeys.add(key)
        totalNonRootCells++
      }
    }
    coneTrees.set(facet, t)
  }

  assert(
    nonRootWordKeys.size === totalNonRootCells && totalNonRootCells === 18 * 9,
    `Non-root Coxeter word collision across 18 cones: unique=${nonRootWordKeys.size} vs total=${totalNonRootCells}`,
  )
  assert(
    allConeWordKeys.size === totalConeCells && totalConeCells === 18 * 10,
    `Global Coxeter word collision across 18 cones: unique=${allConeWordKeys.size} vs total=${totalConeCells}`,
  )

  // Create 180 balanced queries across all 18 cones (10 per cone).
  const queries: MascQuery[] = []
  for (let i = 0; i < 180; i++) {
    const facet = at(DOWNWARD_CUSP_18, i % 18)
    const branch = (i % 3) + 1
    queries.push({
      queryId: i,
      targetConeFacet: facet,
      targetSubtreeCode: encodeStructureCode([branch], 6, 16),
    })
  }

  const baseSeq = new MascConeScheduler(1).executeBatch(queries, coneTrees)
  assert(
    baseSeq.parallelWaves === 180 && baseSeq.totalCollisions === 0 && baseSeq.speedup === 1.0,
    'Baseline K=1 MASC schedule failed',
  )

  for (const k of [2, 3, 6, 9, 18] as const) {
    const sched = new MascConeScheduler(k)
    const rep = sched.executeBatch(queries, coneTrees)
    assert(rep.totalCollisions === 0, `MASC K=${k} had ${rep.totalCollisions} inter-cone collisions`)
    assert(rep.parallelWaves === 180 / k, `MASC K=${k} expected ${180 / k} waves, got ${rep.parallelWaves}`)
    assert(Math.abs(rep.speedup - k) < 1e-9, `MASC K=${k} expected ${k}x speedup, got ${rep.speedup}`)
    // Exact result parity with K=1 on every single query:
    for (const q of queries) {
      assert(
        rep.matchedCountsByQuery.get(q.queryId) === baseSeq.matchedCountsByQuery.get(q.queryId),
        `MASC K=${k} query ${q.queryId} result diverged from sequential K=1`,
      )
    }
  }

  recordGate(
    'HTOK-4',
    'Multi-Associator MASC 18-Cone Scheduler (Global Coxeter Disjointness & Zero Collisions)',
    `18 bank-restricted cones (${totalConeCells}/${totalConeCells} globally unique reduced {3,4,3,4} words, ${totalNonRootCells}/${totalNonRootCells} non-root unique) across K=1,2,3,6,9,18 streams: 0 collisions, 18.0x speedup, 100% parity`,
    t0,
  )
}

// =================================================================================================
// GATE HTOK-5: RUST BENCHMARK AUDIT (FULL UP TO N=50,000 + SMOKE) & TS-RUST PARITY
// =================================================================================================

function gate5RustBenchmarkAndParity(): {
  readonly full: RustResultsPayload
  readonly smoke: RustResultsPayload
} {
  const t0 = performance.now()
  assert(existsSync(RUST_FULL_PATH), `Missing Rust results-full.json at ${RUST_FULL_PATH}`)
  assert(existsSync(RUST_SMOKE_PATH), `Missing Rust results-smoke.json at ${RUST_SMOKE_PATH}`)

  const full = JSON.parse(readFileSync(RUST_FULL_PATH, 'utf8')) as RustResultsPayload
  const smoke = JSON.parse(readFileSync(RUST_SMOKE_PATH, 'utf8')) as RustResultsPayload

  assert(full.mode === 'full' && full.wall_ms < 8000, `Full Rust runtime exceeded 8s: ${full.wall_ms} ms`)
  assert(smoke.mode === 'smoke' && smoke.wall_ms < 2000, `Smoke Rust runtime exceeded 2s: ${smoke.wall_ms} ms`)

  // Cross-language TS-vs-Rust bit-for-bit parity on geometry partition & Potter Table 5-1 witness:
  const tsPart = auditThreeBankPartition(THREE_BANKS_16CELL)
  assert(
    full.geometry_partition.d4_root_count === 24 &&
      full.geometry_partition.bank_sizes.join(',') === tsPart.bankSizes.join(',') &&
      full.geometry_partition.bank_antipodal_pairs.join(',') === tsPart.antipodalPairsPerBank.join(',') &&
      full.geometry_partition.intra_bank_adj_edges === tsPart.intraBankAdjEdges &&
      full.geometry_partition.downward_cusp_cones === tsPart.totalDownwardCones &&
      full.geometry_partition.downward_cones_per_bank.join(',') === tsPart.downwardCountsPerBank.join(',') &&
      full.geometry_partition.downward_cross_bank_commuting_pairs === 60 &&
      full.geometry_partition.downward_cross_bank_commuting_pairs === tsPart.downwardCrossBankCommutingPairs &&
      full.geometry_partition.downward_intra_bank_commuting_pairs === 0 &&
      full.geometry_partition.downward_intra_bank_commuting_pairs === tsPart.downwardIntraBankCommutingPairs &&
      full.geometry_partition.masc_18_cone_total_cells === 954 &&
      full.geometry_partition.masc_18_cone_unique_coxeter_words === 954,
    'Rust vs TS geometry_partition parity mismatch',
  )
  const w = full.potter_table_5_1_witness
  assert(
    w.input_code === encodeStructureCode([1, 2, 2], 6, 16) &&
      w.fstcd === fstcd(w.input_code, 6, 16) &&
      w.prvcd === prvcd(w.input_code, 6, 16) &&
      w.nxtcd === nxtcd(w.input_code, 6, 16) &&
      w.trncd === trncd(w.input_code, 6, 16) &&
      w.trnacd === trnacd(w.input_code, 6, 16),
    'Rust vs TS Potter Table 5-1 witness parity mismatch',
  )

  // Verify all 4 tree scales (N = 100, 1000, 10000, 50000):
  const expectedNs = [100, 1000, 10000, 50000]
  assert(
    full.potter_coxeter_tree_scaling.map(r => r.n).join(',') === expectedNs.join(','),
    'Missing expected tree scale N values in results-full.json',
  )
  for (const r of full.potter_coxeter_tree_scaling) {
    assert(r.hyp_mean_stretch === 1.0 && r.hyp_max_stretch === 1.0, `N=${r.n} hyp stretch !== 1.0`)
    assert(r.z2_mean_stretch > 4.0 && r.z3_mean_stretch > 3.0, `N=${r.n} flat grid stretch too small`)
    assert(r.subtree_parity_exact, `N=${r.n} subtree parity failed`)
    assert(r.potter_waves_per_query === 1, `N=${r.n} Potter waves !== 1`)
    assert(
      r.potter_graft_physical_moves === 0 && r.sorted_array_baseline_moves > 1000 && r.graft_commutativity_exact,
      `N=${r.n} grafting audit failed`,
    )
    assert(r.isa_parity_exact, `N=${r.n} IS_A closure parity failed`)
    assert(
      r.hole_audits.map(h => h.hole_pct).join(',') === '0,10,20,30',
      `N=${r.n} expected hole_pct levels 0,10,20,30, got ${r.hole_audits.map(h => h.hole_pct).join(',')}`,
    )
    for (const h of r.hole_audits) {
      assert(
        h.nxtdex_success === h.queries_tested &&
          h.prvdex_success === h.queries_tested &&
          h.sibdex_success === h.queries_tested &&
          h.naive_nxtcd_queries_tested > 0 &&
          h.naive_nxtcd_success + h.naive_nxtcd_failures === h.naive_nxtcd_queries_tested,
        `N=${r.n} hole ${h.hole_pct}% nxtdex/prvdex/sibdex or naive_nxtcd accounting failed`,
      )
      if (h.hole_pct === 0) {
        assert(
          h.holes_released === 0 && h.naive_nxtcd_failures === 0 && h.naive_nxtcd_failure_rate === 0.0,
          `N=${r.n} 0%-hole baseline must have 0.0% naive_nxtcd failure, got ${h.naive_nxtcd_failure_rate}`,
        )
      }
    }
  }
  const tree50k = at(full.potter_coxeter_tree_scaling, 3)
  assert(tree50k.max_depth_reached === 12 && tree50k.z2_mean_stretch > 100, 'N=50k depth/stretch check failed')

  // Verify all 12 DAG rows (4 sizes x 3 cross-link rates) + diamond stress curve:
  assert(full.hyperbolic_semantic_dag_scaling.length === 12, 'Expected 12 DAG scaling rows')
  for (const d of full.hyperbolic_semantic_dag_scaling) {
    assert(
      d.minimal_entries === d.n &&
        d.replicated_entries > d.minimal_entries &&
        d.mode_a_waves === 1 &&
        d.mode_a_b_dfs_parity_exact &&
        d.plisted_topo_valid &&
        d.plisted_edge_violations === 0,
      `DAG row N=${d.n} cross=${d.cross_link_pct}% failed audit`,
    )
  }
  for (const ds of full.diamond_chain_exponential_stress) {
    assert(
      ds.minimal_vertices === 3 * ds.stages + 1 &&
        ds.sink_paths === 1 << ds.stages &&
        ds.total_replicated_entries === 4 * (1 << ds.stages) - 3,
      `Diamond stress formula mismatch at stages=${ds.stages}`,
    )
  }

  // Verify all 4 Three-Bank Prefix Sketch rows:
  assert(full.three_bank_prefix_sketch_scaling.length === 4, 'Expected 4 sketch rows')
  for (const s of full.three_bank_prefix_sketch_scaling) {
    assert(
      s.tier0_false_negatives === 0 &&
        s.tier1_false_negatives === 0 &&
        s.lca_brackets_sound === s.lca_pairs_tested &&
        s.tier0_mean_pruning_ratio > 15 &&
        s.tier1_mean_pruning_ratio > 10,
      `Sketch row N=${s.n} failed audit`,
    )
  }

  // Verify all 12 MASC scheduler rows (2 workloads x 6 stream counts) execute REAL subtree queries:
  assert(full.masc_cone_scheduler_scaling.length === 12, 'Expected 12 MASC rows')
  for (const m of full.masc_cone_scheduler_scaling) {
    assert(
      m.total_collisions === 0 &&
        m.result_parity_exact &&
        m.min_matched_per_query >= 2 &&
        m.total_records_matched >= m.total_queries * 2,
      `MASC row K=${m.stream_count} ${m.workload} failed collision or real range-query audit`,
    )
    if (m.workload === 'balanced_18cone') {
      assert(Math.abs(m.speedup - m.stream_count) < 1e-6, `Balanced MASC K=${m.stream_count} speedup mismatch`)
    }
  }

  recordGate(
    'HTOK-5',
    'Rust Full (N=100..50,000) & Smoke Benchmark Audit + TS-Rust Parity',
    `Rust full=${full.wall_ms.toFixed(1)} ms, smoke=${smoke.wall_ms.toFixed(1)} ms; N=50k {3,4,3,4}=1.000 vs Z^2=${tree50k.z2_mean_stretch.toFixed(2)}/${tree50k.z2_max_stretch} & Z^3=${tree50k.z3_mean_stretch.toFixed(2)}/${tree50k.z3_max_stretch}; graft 0 vs ${tree50k.sorted_array_baseline_moves} moves; 12/12 DAG & 12/12 MASC clean`,
    t0,
  )
  return { full, smoke }
}

// =================================================================================================
// GATE HTOK-6: ALL FIVE SHARP NEGATIVE CONTROLS (LIVE TS + RUST JSON)
// =================================================================================================

function gate6SharpNegativeControls(full: RustResultsPayload): void {
  const t0 = performance.now()

  // NC-1: Unconfounded naive nxtcd control evaluated on sibling-eligible nodes:
  //       0%-hole baseline = 0.0% failure, rising monotonically across 10%, 20%, 30% holes
  //       while nxtdex/prvdex/sibdex stay 100.0% at every level (Rust JSON + live TS).
  const tree50kHoles = at(full.potter_coxeter_tree_scaling, 3).hole_audits
  const tree50kHoles0 = at(tree50kHoles, 0)
  const tree50kHoles10 = at(tree50kHoles, 1)
  const tree50kHoles20 = at(tree50kHoles, 2)
  const tree50kHoles30 = at(tree50kHoles, 3)
  assert(
    tree50kHoles0.hole_pct === 0 &&
      tree50kHoles0.naive_nxtcd_failure_rate === 0.0 &&
      tree50kHoles10.hole_pct === 10 &&
      tree50kHoles20.hole_pct === 20 &&
      tree50kHoles30.hole_pct === 30 &&
      tree50kHoles30.nxtdex_success === tree50kHoles30.queries_tested &&
      tree50kHoles0.naive_nxtcd_failure_rate < tree50kHoles10.naive_nxtcd_failure_rate &&
      tree50kHoles10.naive_nxtcd_failure_rate < tree50kHoles20.naive_nxtcd_failure_rate &&
      tree50kHoles20.naive_nxtcd_failure_rate < tree50kHoles30.naive_nxtcd_failure_rate &&
      tree50kHoles30.naive_nxtcd_failure_rate > 0.2,
    `Rust unconfounded naive nxtcd negative control failed: 0%=${tree50kHoles0.naive_nxtcd_failure_rate}, 10%=${tree50kHoles10.naive_nxtcd_failure_rate}, 20%=${tree50kHoles20.naive_nxtcd_failure_rate}, 30%=${tree50kHoles30.naive_nxtcd_failure_rate}`,
  )
  const ncTree = new PotterCoxeterKnowledgeTree(6, 16, 'pentary-free')
  ncTree.insertConcept(1, 'a', [1, 1])
  ncTree.insertConcept(2, 'b', [1, 2])
  ncTree.insertConcept(3, 'c', [1, 3])
  ncTree.releaseCell(encodeStructureCode([1, 2], 6, 16))
  const c11 = encodeStructureCode([1, 1], 6, 16)
  assert(
    ncTree.naiveNextByNxtcd(c11) === undefined &&
      ncTree.nxtdex(c11)?.conceptId === 3,
    'Live TS naive nxtcd negative control failed',
  )

  // NC-2: Flat Z^2 & Z^3 dilation blowup (live TS + Rust).
  const dil = measureCompleteTreeDilation(2, 7)
  assert(
    dil.hyperbolicMaxStretch === 1.0 && dil.z2MaxStretch >= 15 && dil.z3MaxStretch >= 8,
    'Flat grid dilation negative control failed',
  )

  // NC-3: Mode A DAG without conceptId deduplication yields phantom duplicate counts.
  const dag50k25 = at(full.hyperbolic_semantic_dag_scaling, 11)
  assert(
    dag50k25.neg_ctrl_phantom_duplicates > 10_000,
    `Expected > 10,000 phantom duplicates at N=50k, got ${dag50k25.neg_ctrl_phantom_duplicates}`,
  )

  // NC-4: Overlapping 3-bank sketch destroys Tier-0 recall.
  const sk50k = at(full.three_bank_prefix_sketch_scaling, 3)
  assert(
    sk50k.tier0_false_negatives === 0 && sk50k.neg_ctrl_overlap_tier0_false_negatives > 100_000,
    `Overlapping 3-bank negative control too weak: ${sk50k.neg_ctrl_overlap_tier0_false_negatives}`,
  )

  // NC-5: Overlapping MASC cone assignment triggers inter-cone collisions at every K >= 2.
  for (const m of full.masc_cone_scheduler_scaling) {
    if (m.stream_count >= 2) {
      assert(
        m.total_collisions === 0 && m.neg_ctrl_overlap_collisions > 0,
        `MASC overlap negative control missing collisions at K=${m.stream_count} ${m.workload}`,
      )
    }
  }

  recordGate(
    'HTOK-6',
    'Five Sharp Negative Controls (Naive nxtcd, Flat Grid, Un-Deduped DAG, Overlap Banks/Cones)',
    `N=50k: unconfounded naive nxtcd failure 0%=${(tree50kHoles0.naive_nxtcd_failure_rate * 100).toFixed(1)}% -> 10%=${(tree50kHoles10.naive_nxtcd_failure_rate * 100).toFixed(1)}% -> 20%=${(tree50kHoles20.naive_nxtcd_failure_rate * 100).toFixed(1)}% -> 30%=${(tree50kHoles30.naive_nxtcd_failure_rate * 100).toFixed(1)}% (vs 0% nxtdex); DAG phantom dupes=${dag50k25.neg_ctrl_phantom_duplicates}; overlap-bank FN=${sk50k.neg_ctrl_overlap_tier0_false_negatives}; overlap-cone collisions>0 for all K>=2`,
    t0,
  )
}

// =================================================================================================
// GATE HTOK-7: STATIC GRADE-A LEAN 4.35.0 HYGIENE AUDIT & RUNTIME WALL/RSS BUDGETS
// =================================================================================================

/** Strips nested Lean 4 block comments (`/- ... -/`) and line comments (`-- ...`) cleanly. */
function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLineComment = false
  let inString = false

  while (i < src.length) {
    const ch = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false
        out += '\n'
      }
      i++
      continue
    }

    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
        continue
      }
      if (ch === '\n') out += '\n'
      i++
      continue
    }

    if (inString) {
      out += ch
      if (ch === '\\' && next !== '') {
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
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      inLineComment = true
      i += 2
      continue
    }

    out += ch
    i++
  }
  assert(blockDepth === 0, `Unclosed Lean block comment (depth=${blockDepth})`)
  return out
}

function gate7LeanHygieneAndBudgets(): void {
  const t0 = performance.now()

  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module at ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const lines = src.split('\n')

  assert(lines[0]?.trim() === 'module', 'Lean file must start with `module` on line 1')
  assert(src.includes('@[expose] public section'), 'Missing `@[expose] public section`')
  assert(src.trimEnd().endsWith('\nend') || src.trimEnd() === 'end', 'Missing closing `end` for `@[expose] public section`')
  assert(src.includes('set_option autoImplicit false'), 'Missing `set_option autoImplicit false`')
  assert(src.includes('public import Vibe.CuspGrowth'), 'Missing `public import Vibe.CuspGrowth` bridge')

  const head60 = lines.slice(0, 60).join('\n')
  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]+)/.exec(head60)
  const dnpMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]+)/.exec(head60)
  assert(scopeMatch && scopeMatch[1] && scopeMatch[1].trim().length >= 20, 'Missing/short Scope: in top 60 lines')
  assert(dnpMatch && dnpMatch[1] && dnpMatch[1].trim().length >= 20, 'Missing/short Does not prove: in top 60 lines')

  // Check entire Lean source (including comments) for private leaks and typographic em/en-dashes:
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

  const expectedHeadlines = [
    'thm_htok_potter_structure_code_range_containment',
    'thm_htok_hole_skipping_nxtdex_prvdex_correctness',
    'thm_htok_zero_move_grafting_commutativity',
    'thm_htok_three_bank_24cell_partition_and_18_cones',
    'thm_htok_dag_universal_cover_vs_minimal_cardinality',
  ] as const

  const publicTheorems = [...codeOnly.matchAll(/^(?!private\s+)theorem\s+([A-Za-z0-9_']+)/gm)].map(
    m => m[1]!,
  )
  assert(
    publicTheorems.length === expectedHeadlines.length,
    `Expected ${expectedHeadlines.length} public theorems, got ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
  )
  for (const name of expectedHeadlines) {
    assert(publicTheorems.includes(name), `Missing public headline theorem ${name}`)
  }

  const elapsedMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(elapsedMs < MAX_WALL_MS, `Wall budget exceeded: ${elapsedMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)

  recordGate(
    'HTOK-7',
    'Static Grade-A Lean 4.35.0 Hygiene Audit & Runtime Wall/RSS Budgets',
    `5/5 thm_htok_* public headlines verified, 0 forbidden tokens, module + @[expose] + Scope/Does-not-prove in top 60 lines, wall=${elapsedMs.toFixed(1)} ms, rss=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// GATE HTOK-8: 10/10 LIVE PERTURBED-COMPUTATION IN-MEMORY MUTANTS KILLED
// =================================================================================================

async function gate8TenInMemoryMutants(): Promise<void> {
  const t0 = performance.now()

  const mutants: MutantCase[] = [
    {
      id: 'M1',
      name: 'structure-code-off-by-one-upper-bound',
      description: 'Decreasing subtreeUpperBound by 1 drops the deepest rightmost descendant from range query',
      run: () => {
        const tree = new PotterCoxeterKnowledgeTree(4, 16, 'hex-2step')
        tree.insertConcept(1, 'root', [1])
        tree.insertConcept(2, 'max_leaf', [1, 15, 15, 15])
        const cRoot = encodeStructureCode([1], 4, 16)
        const corrupted = tree.subtreeRangeQuery(cRoot, { corruptUpperDelta: -1 })
        assertMutantRejected(
          () => corrupted.records.some(r => r.conceptId === 2),
          'M1 off-by-one subtreeUpperBound',
        )
      },
    },
    {
      id: 'M2',
      name: 'naive-nxtcd-hole-failure',
      description: 'Using direct nxtcd instead of hole-skipping nxtdex fails across a released hole',
      run: () => {
        const tree = new PotterCoxeterKnowledgeTree(6, 16, 'pentary-free')
        tree.insertConcept(1, 'left', [1, 1])
        tree.insertConcept(2, 'hole', [1, 2])
        tree.insertConcept(3, 'right', [1, 3])
        tree.releaseCell(encodeStructureCode([1, 2], 6, 16))
        const hit = tree.naiveNextByNxtcd(encodeStructureCode([1, 1], 6, 16))
        assertMutantRejected(() => hit?.conceptId === 3, 'M2 naive nxtcd across hole')
      },
    },
    {
      id: 'M3',
      name: 'grafting-comparable-prefix-non-commutative',
      description: 'Grafting at comparable prefix/ancestor pairs [1] and [1, 2] breaks grafting commutativity',
      run: () => {
        const runPair = (firstAnc: boolean): number[] => {
          const t = new PotterCoxeterKnowledgeTree(8, 16, 'pentary-free')
          t.insertConcept(0, 'root', [])
          const ancSpec = [{ conceptId: 10, label: 'anc', relativePath: [1] }]
          const descSpec = [{ conceptId: 20, label: 'desc', relativePath: [1] }]
          if (firstAnc) {
            t.graftSubtree([1], ancSpec, { releaseTargetFirst: true })
            t.graftSubtree([1, 2], descSpec, { releaseTargetFirst: true })
          } else {
            t.graftSubtree([1, 2], descSpec, { releaseTargetFirst: true })
            t.graftSubtree([1], ancSpec, { releaseTargetFirst: true })
          }
          return t.getActiveCellsSorted().map(c => c.structureCode)
        }
        const ab = runPair(true)
        const ba = runPair(false)
        assertMutantRejected(
          () => ab.length === ba.length && ab.every((v, i) => v === ba[i]),
          'M3 comparable-prefix grafting commutativity violation',
        )
      },
    },
    {
      id: 'M4',
      name: 'coxeter-involution-collapse-no-alternation',
      description: 'Ignoring non-backtracking generator selection triggers s_a^2 = 1 collapse and breaks stretch 1.000',
      run: () => {
        const t = new PotterCoxeterKnowledgeTree(6, 16, 'pentary-free')
        t.insertConcept(0, 'r', [], undefined, true)
        t.insertConcept(1, 'c1', [1], undefined, true)
        t.insertConcept(2, 'c11', [1, 1], undefined, true) // [2, 2] cancels to []!
        const audit = t.verifyCoxeterTreeStretch()
        assertMutantRejected(
          () => audit.allWordsReduced && audit.maxStretch === 1.0,
          'M4 Coxeter involution collapse',
        )
      },
    },
    {
      id: 'M5',
      name: 'dag-mode-a-omit-concept-id-dedup',
      description: 'Omitting conceptId deduplication in Mode A universal cover double-counts diamond nodes',
      run: () => {
        const dag = new HyperbolicSemanticDag(6, 16, 'hex-2step')
        dag.addConcept(0, 'top')
        dag.addConcept(1, 'left')
        dag.addConcept(2, 'right')
        dag.addConcept(3, 'diamond')
        dag.addEdge(0, 1)
        dag.addEdge(0, 2)
        dag.addEdge(1, 3)
        dag.addEdge(2, 3)
        const badA = dag.queryReachableModeA(0, { corruptOmitIdDedup: true })
        const goodB = dag.queryReachableModeB(0)
        assertMutantRejected(
          () => badA.conceptIds.length === goodB.conceptIds.length,
          'M5 Mode A missing conceptId dedup',
        )
      },
    },
    {
      id: 'M6',
      name: 'dag-plisted-reversed-topological-order',
      description: 'Reversing plisted topological order violates directed DAG parent-before-child dependencies',
      run: () => {
        const dag = new HyperbolicSemanticDag(6, 16, 'hex-2step')
        dag.addConcept(0, 'a')
        dag.addConcept(1, 'b')
        dag.addConcept(2, 'c')
        dag.addEdge(0, 1)
        dag.addEdge(1, 2)
        const badTopo = dag.topologicalSortPlisted({ corruptReverse: true })
        assertMutantRejected(
          () => badTopo.valid && badTopo.edgeViolations === 0,
          'M6 reversed plisted topological sort',
        )
      },
    },
    {
      id: 'M7',
      name: 'three-bank-overlapping-tier-slots',
      description: 'Writing Tier-1 taxon bits onto Bank-0 slots corrupts Tier-0 root-domain recall',
      run: () => {
        const sk = new ThreeBankPrefixSketch(2, 5, { corruptOverlapBanks: true })
        sk.insert(1, [1, 2, 1, 1, 1, 1])
        sk.insert(2, [1, 2, 3, 4, 2, 1])
        const res = sk.queryTier0Cohort([1, 2])
        assertMutantRejected(() => res.candidates.length === 2, 'M7 overlapping 3-bank slots')
      },
    },
    {
      id: 'M8',
      name: 'three-bank-non-orthogonal-swap',
      description: 'Swapping commuting roots (slot 0 and slot 4) between Bank 0 and Bank 1 breaks 16-cell independence',
      run: () => {
        // Swap slot 20 (Bank 0) with slot 4 (Bank 1): slot 0=(1,1,0,0) and slot 4=(1,0,1,0) have dot4 = 1!
        const badBanks: readonly [readonly number[], readonly number[], readonly number[]] = [
          [0, 1, 2, 3, 4, 21, 22, 23],
          [20, 5, 6, 7, 16, 17, 18, 19],
          [8, 9, 10, 11, 12, 13, 14, 15],
        ]
        const audit = auditThreeBankPartition(badBanks)
        assertMutantRejected(
          () => audit.allIntraBankOrthogonalOrAntipodal && audit.intraBankAdjEdges === 0,
          'M8 non-orthogonal 3-bank swap',
        )
      },
    },
    {
      id: 'M9',
      name: 'masc-overlapping-cone-collision',
      description: 'Assigning downward cone facet 2 to both stream 0 and stream 1 triggers inter-cone collisions',
      run: () => {
        const coneTrees = new Map<number, PotterCoxeterKnowledgeTree>()
        const facet0 = at(THREE_BANKS_DOWNWARD_6[0], 0)
        const queries: MascQuery[] = Array.from({ length: 12 }, (_, i) => ({
          queryId: i,
          targetConeFacet: facet0,
          targetSubtreeCode: 0,
        }))
        const badSched = new MascConeScheduler(6, { corruptOverlapCones: true })
        const rep = badSched.executeBatch(queries, coneTrees)
        assertMutantRejected(() => rep.totalCollisions === 0, 'M9 overlapping MASC cone scheduler')
      },
    },
    {
      id: 'M10',
      name: 'flat-euclidean-z2-z3-stretch-violation',
      description: 'Asserting unit stretch 1.000 on flat Z^2 or Z^3 tree embeddings fails sharply',
      run: () => {
        const rep = measureCompleteTreeDilation(2, 6)
        assertMutantRejected(
          () => rep.z2MaxStretch === 1.0 || rep.z3MaxStretch === 1.0,
          'M10 flat Z^2/Z^3 unit-stretch violation',
        )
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
    'HTOK-8',
    '10/10 Live Perturbed-Computation In-Memory Negative-Control Mutants',
    `${summary.killed}/${summary.total} live mutants killed, 0 survivors`,
    t0,
  )
}

// =================================================================================================
// MAIN ENTRYPOINT
// =================================================================================================

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('HYPERBOLIC {3,4,3,4} TREE-OF-KNOWLEDGE DATA STRUCTURES: FAIL-CLOSED VERIFIER')
  console.log('=================================================================================')

  gate1PotterCoxeterKnowledgeTree()
  gate2DualModeSemanticDag()
  gate3ThreeBankPrefixSketch()
  gate4MascConeScheduler()
  const { full } = gate5RustBenchmarkAndParity()
  gate6SharpNegativeControls(full)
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
