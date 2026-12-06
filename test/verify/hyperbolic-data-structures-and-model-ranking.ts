// =================================================================================================
// STANDARD DATA STRUCTURES ON {3,4,3,4} & QUANTITATIVE RANKING OF 10 MODELS OF COMPUTATION
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters --noImplicitAny), zero working-directory dependence
// (import.meta.url), fast (< 10 s, < 256 MB RSS), fail-closed (hard assert on every gate & mutant).
//
// Imports and verifies the reusable runtime library `code/compute/hyperbolic-runtime.ts`.
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Combinatorial, Algebraic & Algorithmic Verification):
//   - HDSM-1: Exact isometric {3,4,3,4} Cartier-Foata tree addressing (I_0 \ L alternating
//             non-commuting generators) verified directly against the full W(Gamma_24) Cartier-Foata
//             normal-form reducer (stretch = 1.0000 across binary & ternary trees N = 15..1023,
//             exact LCA shortest-path formula), contrasted with diverging flat Z^2 and Z^3 stretch.
//   - HDSM-2: Functional parity & 1-hop dilation audit of HyperbolicSequence (List/Stack/Deque),
//             HyperbolicBalancedTree (binary & ternary insert/find/rangeQuery/LCA), and
//             CartierFoataTrieMap (collision-free O(b) prefix trie) against JS reference structures.
//   - HDSM-3: Functional parity & O(b)-step audit of PotterAssociativeCamMap (lookup, maxdex,
//             mindex, sibdex, rangeQuery independent of N) and HyperbolicHeap (binary & ternary
//             push, extractMin, decreaseKey with 1.000 parent-child swap dilation).
//   - HDSM-4: Parallel sorting verification: bitonicSortHyperbolic (exact depth 1/2 log2 N (log2 N + 1))
//             and associativeRadixRankSort (exact O(b) passes) across N = 16, 64, 256, 1024 on 4
//             distributions (pseudo-random, reverse-sorted, all-duplicates, already-sorted) with
//             0 inversions and exact multiset/checksum conservation.
//   - HDSM-5: Expander wavefront BFS & zero-table routing on {3,4,3,4} B_2 (481 nodes, diameter 4)
//             and G_640_D5 (640 nodes, deg 24, diameter 3, 100% delivery, 0 loops) plus all 4
//             runnable VibeMachine programs (associativeJoin, parallelSort, priorityQueueDijkstra,
//             balancedTreeRangeQuery).
//   - HDSM-6: Quantitative 10-model ranking audit (#1 CF-SIMD down to #10 3-Counter Minsky) and
//             honest workload-by-workload winner table showing where #2, #3, #4, #5, and #6 beat #1.
//   - HDSM-7: Static Grade-A Lean 4.35.0 hygiene audit of HyperbolicDataStructuresAndModelRanking.lean
//             (4 substantive thm_hdsm_* public headlines, Scope/Does-not-prove, zero forbidden tokens)
//             plus wall-time and RSS budget gates.
//   - HDSM-8: 7/7 live perturbed-computation negative-control mutants killed via code/verify/mutant.ts.
//
// TIER C (Honest Engineering Boundaries):
//   - Model #1 (CF-SIMD) dominates general-purpose data structures, NOT every specialized workload:
//     Model #2 leads quantum simulation/QSVT, #3 leads lock-free lambda reduction (with the K_{2,2}
//     dynamic routing caveat), #4 leads Bethe/LDPC inference, #5 leads erasure-resilient multiscale
//     compression, and #6 leads local PDE/QCA physics.
//   - Physical 3D datacenter embedding of degree-24 hyperbolic expanders incurs unavoidable O(N^{1/3})
//     wire-length overhead compared to a 3D torus and requires optical or high-radix interconnects.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  ADJ24,
  CUSP_LAYER_FACETS,
  D4_ROOTS,
  INDEPENDENT_DOWNWARD_6,
  CartierFoataTrieMap,
  HyperbolicBalancedTree,
  HyperbolicHeap,
  HyperbolicSequence,
  PotterAssociativeCamMap,
  VibeMachine,
  associativeRadixRankSort,
  bitonicSortHyperbolic,
  buildG640D5Quotient,
  buildHyperbolicBallB2,
  buildWorkloadWinnerTable,
  cartierFoataRoute,
  coxeterDistance,
  deterministicSequence,
  measureCompleteTreeDilation,
  rankTenComputationModels,
  reduceCartierFoata,
  routeG640D5ZeroTable,
  treeAddressDistance,
  treeAddressToCoxeter,
  wavefrontBfs,
  type JoinRow,
  type WeightedEdge,
} from '../../code/compute/hyperbolic-runtime'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/HyperbolicDataStructuresAndModelRanking.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
const MAX_RSS_BYTES = 256 * 1024 * 1024

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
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

function recordGate(
  id: string,
  tier: string,
  title: string,
  detail: string,
  t0: number,
): void {
  const ms = Number((performance.now() - t0).toFixed(1))
  GATES.push({ id, tier, title, passed: true, detail, ms })
  console.log(`\n[PASS] ${id} (${tier}, ${ms} ms) | ${title}`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// GATE HDSM-1: CARTIER-FOATA ISOMETRIC TREE EMBEDDING & FLAT Z^2 / Z^3 DILATION COMPARISON
// =================================================================================================

function gate1IsometricTreeAndDilation(): void {
  const t0 = performance.now()

  // Verify 24 D_4 roots and that INDEPENDENT_DOWNWARD_6 = {2,3,20,21,22,23} is pairwise non-commuting
  // and completely disjoint from CUSP_LAYER_FACETS = {0,1,4,5,8,9}.
  assert(D4_ROOTS.length === 24, `Expected 24 D_4 roots, got ${D4_ROOTS.length}`)
  const layerSet = new Set<number>(CUSP_LAYER_FACETS)
  for (const g of INDEPENDENT_DOWNWARD_6) {
    assert(!layerSet.has(g), `Downward generator ${g} collided with cusp layer L`)
  }
  for (let i = 0; i < INDEPENDENT_DOWNWARD_6.length; i++) {
    for (let j = i + 1; j < INDEPENDENT_DOWNWARD_6.length; j++) {
      const a = at(INDEPENDENT_DOWNWARD_6, i)
      const b = at(INDEPENDENT_DOWNWARD_6, j)
      assert(!at(at(ADJ24, a), b), `Independent downward generators ${a},${b} unexpectedly commute`)
    }
  }

  // Verify binary trees N = 15..1023 (depths 3..9) and ternary trees N = 13..1093 (depths 2..6).
  console.log('\n--- Gate HDSM-1 Table: Complete Tree Edge Stretch ({3,4,3,4} vs Flat Z^2 and Z^3) ---')
  console.log('  Arity | Depth |  Nodes | {3,4,3,4} Mean/Max | Z^2 Mean / Max  | Z^3 Mean / Max')

  const binaryDepths = [3, 4, 5, 6, 7, 8, 9] as const
  let prevZ2Mean = 0
  let bin1023Z2Max = 0
  let bin1023Z3Max = 0
  for (const depth of binaryDepths) {
    const rep = measureCompleteTreeDilation(2, depth)
    assert(rep.hyperbolicMeanStretch === 1.0, `Binary depth ${depth}: hyp mean stretch !== 1`)
    assert(rep.hyperbolicMaxStretch === 1.0, `Binary depth ${depth}: hyp max stretch !== 1`)
    assert(rep.z2MaxStretch > 1.0, `Binary depth ${depth}: Z^2 max stretch must exceed 1`)
    assert(rep.z2MeanStretch > prevZ2Mean, `Z^2 mean stretch should grow monotonically with depth`)
    prevZ2Mean = rep.z2MeanStretch
    if (depth === 9) {
      assert(rep.nodeCount === 1023, `Expected 1023 binary nodes at depth 9, got ${rep.nodeCount}`)
      bin1023Z2Max = rep.z2MaxStretch
      bin1023Z3Max = rep.z3MaxStretch
    }
    console.log(
      `    ${rep.arity}   |   ${rep.depth}   | ${String(rep.nodeCount).padStart(6)} |     ${rep.hyperbolicMeanStretch.toFixed(3)} / ${rep.hyperbolicMaxStretch.toFixed(3)}    | ${rep.z2MeanStretch.toFixed(2).padStart(5)} / ${String(rep.z2MaxStretch).padStart(3)}     | ${rep.z3MeanStretch.toFixed(2).padStart(5)} / ${String(rep.z3MaxStretch).padStart(3)}`,
    )
  }

  const ternaryDepths = [2, 3, 4, 5, 6] as const
  let ter1093Z2Max = 0
  let ter1093Z3Max = 0
  for (const depth of ternaryDepths) {
    const rep = measureCompleteTreeDilation(3, depth)
    assert(rep.hyperbolicMeanStretch === 1.0, `Ternary depth ${depth}: hyp mean stretch !== 1`)
    assert(rep.hyperbolicMaxStretch === 1.0, `Ternary depth ${depth}: hyp max stretch !== 1`)
    if (depth === 6) {
      assert(rep.nodeCount === 1093, `Expected 1093 ternary nodes at depth 6, got ${rep.nodeCount}`)
      ter1093Z2Max = rep.z2MaxStretch
      ter1093Z3Max = rep.z3MaxStretch
    }
    console.log(
      `    ${rep.arity}   |   ${rep.depth}   | ${String(rep.nodeCount).padStart(6)} |     ${rep.hyperbolicMeanStretch.toFixed(3)} / ${rep.hyperbolicMaxStretch.toFixed(3)}    | ${rep.z2MeanStretch.toFixed(2).padStart(5)} / ${String(rep.z2MaxStretch).padStart(3)}     | ${rep.z3MeanStretch.toFixed(2).padStart(5)} / ${String(rep.z3MaxStretch).padStart(3)}`,
    )
  }

  // Verify exact LCA shortest-path formula & zero-table greedy routing on 200 deterministic address pairs.
  const sampleAddrs: number[][] = [[]]
  for (let i = 1; i <= 63; i++) {
    const bits: number[] = []
    let x = i
    while (x > 1) {
      bits.push(x & 1)
      x >>= 1
    }
    bits.reverse()
    sampleAddrs.push(bits)
  }
  for (let p = 0; p < 200; p++) {
    const ua = at(sampleAddrs, (p * 17 + 3) % sampleAddrs.length)
    const va = at(sampleAddrs, (p * 31 + 11) % sampleAddrs.length)
    const uw = reduceCartierFoata(treeAddressToCoxeter(ua, 2))
    const vw = reduceCartierFoata(treeAddressToCoxeter(va, 2))
    assert(uw.length === ua.length && vw.length === va.length, 'Isometric word length collapsed')
    const tDist = treeAddressDistance(ua, va)
    const cDist = coxeterDistance(uw, vw)
    assert(tDist === cDist, `Tree distance ${tDist} !== Coxeter distance ${cDist}`)
    const routed = cartierFoataRoute(uw, vw)
    assert(routed.hops === cDist && routed.stretch === 1.0, `Greedy route stretch ${routed.stretch} !== 1`)
  }

  recordGate(
    'HDSM-1',
    'Tier A',
    'Isometric {3,4,3,4} Cartier-Foata Tree Addressing & Flat Z^2/Z^3 Dilation Separation',
    `Binary N=15..1023 & ternary N=13..1093: {3,4,3,4} stretch=1.000/1.000 vs Z^2 max=${bin1023Z2Max}/${ter1093Z2Max} & Z^3 max=${bin1023Z3Max}/${ter1093Z3Max}; 200/200 LCA+route pairs exact`,
    t0,
  )
}

// =================================================================================================
// GATE HDSM-2: LISTS/STACKS/DEQUES, BALANCED TREES + LCA, AND COLLISION-FREE TRIE MAP
// =================================================================================================

function gate2SequencesTreesAndTrieMap(): void {
  const t0 = performance.now()

  // 1. HyperbolicSequence (List / Stack / Deque) parity against JS Array.
  const seq = new HyperbolicSequence<number>()
  const refArr: number[] = []
  const ops = deterministicSequence(240, 0x112233, 4)
  for (let i = 0; i < ops.length; i++) {
    const op = at(ops, i)
    if (op === 0) {
      seq.pushBack(i)
      refArr.push(i)
    } else if (op === 1) {
      seq.pushFront(i * 2 + 1)
      refArr.unshift(i * 2 + 1)
    } else if (op === 2 && refArr.length > 0) {
      assert(seq.popBack() === refArr.pop(), 'popBack parity mismatch')
    } else if (op === 3 && refArr.length > 0) {
      assert(seq.popFront() === refArr.shift(), 'popFront parity mismatch')
    }
  }
  assert(seq.length === refArr.length, 'Sequence length mismatch')
  for (let i = 0; i < refArr.length; i++) {
    assert(seq.get(i) === at(refArr, i), `Sequence element ${i} mismatch`)
  }
  const chainAudit = seq.verifyUnitAdjacentHops()
  assert(chainAudit.maxEdgeHops === 1, `Geodesic chain edge hops ${chainAudit.maxEdgeHops} !== 1`)

  // 2. HyperbolicBalancedTree (binary and ternary) parity + range query + exact LCA.
  const keys = deterministicSequence(127, 0x445566, 2000)
  const uniqKeys = [...new Set(keys)]
  const binTree = new HyperbolicBalancedTree<string>(2)
  const terTree = new HyperbolicBalancedTree<string>(3)
  const refMap = new Map<number, string>()

  for (const k of uniqKeys) {
    const val = `v_${k}`
    binTree.insert(k, val)
    terTree.insert(k, val)
    refMap.set(k, val)
  }

  assert(binTree.size === refMap.size && terTree.size === refMap.size, 'Tree size mismatch')
  const binMaxExpected = Math.ceil(Math.log2(binTree.size + 1))
  const terMaxExpected = Math.ceil(Math.log(terTree.size + 1) / Math.log(3)) + 1
  assert(binTree.maxDepth() <= binMaxExpected, `Binary tree not balanced: ${binTree.maxDepth()} > ${binMaxExpected}`)
  assert(
    terTree.maxDepth() <= terMaxExpected,
    `Ternary tree depth ${terTree.maxDepth()} exceeded log_3 bound ${terMaxExpected}`,
  )
  assert(
    terTree.maxDepth() < binTree.maxDepth(),
    `Ternary depth (${terTree.maxDepth()}) should beat binary depth (${binTree.maxDepth()})`,
  )

  for (const [k, v] of refMap.entries()) {
    assert(binTree.find(k) === v, `Binary find(${k}) mismatch`)
    assert(terTree.find(k) === v, `Ternary find(${k}) mismatch`)
  }
  assert(binTree.find(999_999) === undefined, 'Missing key should return undefined')

  const sortedRefKeys = [...refMap.keys()].sort((a, b) => a - b)
  const loK = at(sortedRefKeys, 20)
  const hiK = at(sortedRefKeys, 65)
  const binRange = binTree.rangeQuery(loK, hiK)
  const terRange = terTree.rangeQuery(loK, hiK)
  const expectedRange = sortedRefKeys.filter(k => k >= loK && k <= hiK)
  assert(binRange.length === expectedRange.length && terRange.length === expectedRange.length, 'Range count mismatch')
  for (let i = 0; i < expectedRange.length; i++) {
    assert(at(binRange, i).key === at(expectedRange, i), 'Binary range key mismatch')
    assert(at(terRange, i).key === at(expectedRange, i), 'Ternary range key mismatch')
  }

  for (let p = 0; p < 50; p++) {
    const ka = at(sortedRefKeys, (p * 7) % sortedRefKeys.length)
    const kb = at(sortedRefKeys, (p * 13 + 5) % sortedRefKeys.length)
    const lcaB = binTree.lca(ka, kb)
    const lcaT = terTree.lca(ka, kb)
    assert(lcaB.stretch === 1.0 && lcaB.treeDistance === lcaB.coxeterDistance, 'Binary LCA stretch !== 1')
    assert(lcaT.stretch === 1.0 && lcaT.treeDistance === lcaT.coxeterDistance, 'Ternary LCA stretch !== 1')
  }
  const binEdges = binTree.verifyAllEdgesUnitStretch()
  const terEdges = terTree.verifyAllEdgesUnitStretch()
  assert(binEdges.maxStretch === 1.0 && terEdges.maxStretch === 1.0, 'Tree edge stretch !== 1')

  // 3a. Collision-free CartierFoataTrieMap parity against JS Map.
  const trie = new CartierFoataTrieMap<number>(16)
  const trieRef = new Map<number, number>()
  const trieKeys = deterministicSequence(256, 0x778899, 65536)
  for (let i = 0; i < trieKeys.length; i++) {
    const k = at(trieKeys, i)
    trie.set(k, i * 11 + 3)
    trieRef.set(k, i * 11 + 3)
  }
  assert(trie.size === trieRef.size, 'Trie size mismatch')
  for (const [k, v] of trieRef.entries()) {
    assert(trie.has(k) && trie.get(k) === v, `Trie get(${k}) mismatch`)
  }
  const delKeys = [...trieRef.keys()].slice(0, 40)
  for (const dk of delKeys) {
    assert(trie.delete(dk) === trieRef.delete(dk), `Trie delete(${dk}) mismatch`)
    assert(!trie.has(dk) && trie.get(dk) === undefined, `Trie still has deleted key ${dk}`)
  }

  recordGate(
    'HDSM-2',
    'Tier A',
    'HyperbolicSequence (Deque), Balanced Binary/Ternary Trees + LCA, and Collision-Free Trie Map',
    `Deque ${seq.length} elems (edgeHops=1); Binary/Ternary trees N=${binTree.size} (depth=${binTree.maxDepth()}/${terTree.maxDepth()}, stretch=1.000); Trie N=${trie.size} (0 collisions)`,
    t0,
  )
}

// =================================================================================================
// GATE HDSM-3: POTTER ASSOCIATIVE SIMD CAM MAP & BINARY/TERNARY HEAPS
// =================================================================================================

function gate3AssociativeCamAndHeaps(): void {
  const t0 = performance.now()

  // 3b. PotterAssociativeCamMap O(b) exact equivalence against brute-force scans.
  const keyBits = 16
  const cam = new PotterAssociativeCamMap<number>(keyBits)
  const records: Array<{ readonly key: number; readonly val: number }> = []
  const rawKeys = deterministicSequence(512, 0xabc123, 1 << keyBits)
  for (let i = 0; i < rawKeys.length; i++) {
    const k = at(rawKeys, i)
    cam.insertRecord(k, i * 5 + 7)
    records.push({ key: k, val: i * 5 + 7 })
  }

  // Test exact lookup in exactly keyBits parallel bit-slice steps (independent of N = 512!).
  for (let q = 0; q < 40; q++) {
    const targetKey = q < 30 ? at(records, (q * 17) % records.length).key : 65500 + q
    const res = cam.lookup(targetKey)
    assert(res.bitSliceSteps === keyBits, `CAM lookup took ${res.bitSliceSteps} steps, expected ${keyBits}`)
    const refVals = records.filter(r => r.key === targetKey).map(r => r.val)
    assert(res.values.length === refVals.length, `CAM lookup count mismatch for key ${targetKey}`)
    for (let i = 0; i < refVals.length; i++) {
      assert(at(res.values, i) === at(refVals, i), `CAM lookup value mismatch for key ${targetKey}`)
    }
  }

  // Test maxdex, mindex, sibdex, and rangeQuery.
  const maxRes = cam.maxdex()
  const minRes = cam.mindex()
  const refMax = Math.max(...records.map(r => r.key))
  const refMin = Math.min(...records.map(r => r.key))
  assert(maxRes.maxKey === refMax && maxRes.bitSliceSteps === keyBits, 'CAM maxdex mismatch')
  assert(minRes.minKey === refMin && minRes.bitSliceSteps === keyBits, 'CAM mindex mismatch')

  const pivot = 32768
  const sib = cam.sibdex(pivot)
  assert(
    sib.lessIndices.length + sib.equalIndices.length + sib.greaterIndices.length === records.length,
    'CAM sibdex partition incomplete',
  )
  assert(sib.bitSliceSteps === keyBits, 'CAM sibdex step count mismatch')
  for (const idx of sib.lessIndices) assert(at(records, idx).key < pivot, 'sibdex < violation')
  for (const idx of sib.equalIndices) assert(at(records, idx).key === pivot, 'sibdex = violation')
  for (const idx of sib.greaterIndices) assert(at(records, idx).key > pivot, 'sibdex > violation')

  const rq = cam.rangeQuery(10000, 25000)
  const refRq = records.filter(r => r.key >= 10000 && r.key <= 25000)
  assert(rq.records.length === refRq.length && rq.bitSliceSteps === 2 * keyBits, 'CAM rangeQuery mismatch')

  // 4. HyperbolicHeap (Binary arity=2 and Ternary arity=3) with push, decreaseKey, extractMin.
  for (const arity of [2, 3] as const) {
    const heap = new HyperbolicHeap<number>(arity)
    const prios = deterministicSequence(200, 0xdef456 + arity, 10000)
    const expected = new Map<number, number>()
    for (let id = 0; id < prios.length; id++) {
      const p = at(prios, id)
      heap.push(id, p, id)
      expected.set(id, p)
    }
    assert(heap.verifyHeapInvariant(), `Heap(arity=${arity}) invariant failed after pushes`)

    // Perform 50 deterministic decreaseKey updates.
    for (let k = 0; k < 50; k++) {
      const id = (k * 3 + 1) % prios.length
      const curP = expected.get(id)!
      const newP = Math.max(0, curP - (100 + k * 7))
      heap.decreaseKey(id, newP)
      expected.set(id, newP)
      assert(heap.verifyHeapInvariant(), `Heap(arity=${arity}) invariant failed after decreaseKey`)
    }

    const extracted: number[] = []
    while (heap.size > 0) {
      const item = heap.extractMin()!
      extracted.push(item.priority)
      assert(heap.verifyHeapInvariant(), `Heap(arity=${arity}) invariant failed after extractMin`)
    }
    const refSorted = [...expected.values()].sort((a, b) => a - b)
    assert(extracted.length === refSorted.length, `Heap(arity=${arity}) extract length mismatch`)
    for (let i = 0; i < refSorted.length; i++) {
      assert(at(extracted, i) === at(refSorted, i), `Heap(arity=${arity}) sorted mismatch at ${i}`)
    }
    assert(
      heap.maxEdgeDilation === 1.0 && heap.meanEdgeDilation === 1.0,
      `Heap(arity=${arity}) parent-child swap dilation ${heap.maxEdgeDilation}/${heap.meanEdgeDilation} !== 1.0`,
    )
  }

  // Verify extractMin charges exact leaf-to-root Coxeter hops (depth(lastLeaf)) to totalHops.
  const leafHopHeap = new HyperbolicHeap<number>(2)
  leafHopHeap.push(0, 1, 0)
  leafHopHeap.push(1, 10, 1)
  leafHopHeap.push(2, 20, 2)
  leafHopHeap.push(3, 5, 3) // pushes to idx=3 (depth 2), sifts up 1 hop to idx=1 (totalHops=1)
  const hopsBefore = leafHopHeap.totalHops
  const expectedLeafDepth = leafHopHeap.indexToTreeAddress(leafHopHeap.size - 1).length
  assert(expectedLeafDepth === 2, `Expected last leaf depth 2, got ${expectedLeafDepth}`)
  leafHopHeap.extractMin(true) // skipSiftDown=true isolates leaf-to-root relocation charge
  assert(
    leafHopHeap.totalHops === hopsBefore + expectedLeafDepth,
    `extractMin leaf-to-root hops mismatch: got ${leafHopHeap.totalHops - hopsBefore}, expected ${expectedLeafDepth}`,
  )

  recordGate(
    'HDSM-3',
    'Tier A',
    'Potter Bit-Slice Associative SIMD CAM Map & Binary/Ternary Hyperbolic Heaps',
    `CAM N=512, b=16: lookup/maxdex/mindex/sibdex exact in ${keyBits} steps; Binary & Ternary Heaps (N=200 + 50 decreaseKey): 100% sorted, parent-child swap dilation=1.000, extractMin leaf-to-root depth charged`,
    t0,
  )
}

// =================================================================================================
// GATE HDSM-4: PARALLEL SORTING (BITONIC O(log^2 N) & ASSOCIATIVE RADIX O(b))
// =================================================================================================

function gate4ParallelSorting(): void {
  const t0 = performance.now()
  const sizes = [16, 64, 256, 1024] as const
  const keyBits = 16

  console.log('\n--- Gate HDSM-4 Table: Parallel Sorting on CF-SIMD (N = 16, 64, 256, 1024) ---')
  console.log('     N | Bitonic Depth | Max/Mean Comp Hops | SIMD Radix Passes (Bcast Dil) | Distributions')

  for (const n of sizes) {
    const log2N = Math.log2(n)
    const expectedDepth = (log2N * (log2N + 1)) / 2
    const expectedMaxCompHops = 2 * log2N
    const expectedMeanCompHops = (2 * (log2N + 2)) / 3

    const distributions: ReadonlyArray<readonly [string, number[]]> = [
      ['pseudo-random', deterministicSequence(n, 0x998877 + n, 1 << keyBits)],
      ['reverse-sorted', Array.from({ length: n }, (_, i) => (n - 1 - i) * 3)],
      ['all-duplicates', Array.from({ length: n }, () => 4242)],
      ['already-sorted', Array.from({ length: n }, (_, i) => i * 5)],
    ]

    let maxCompHops = 0
    let meanCompHops = 0
    for (const [label, data] of distributions) {
      const ref = data.slice().sort((a, b) => a - b)
      const bit = bitonicSortHyperbolic(data)
      const rad = associativeRadixRankSort(data, keyBits)

      assert(bit.parallelStageDepth === expectedDepth, `Bitonic depth ${bit.parallelStageDepth} !== ${expectedDepth}`)
      assert(
        bit.maxComparatorHops === expectedMaxCompHops,
        `Bitonic max comparator hops ${bit.maxComparatorHops} !== ${expectedMaxCompHops}`,
      )
      assert(
        Math.abs(bit.meanComparatorHops - expectedMeanCompHops) < 1e-9,
        `Bitonic mean comparator hops ${bit.meanComparatorHops} !== ${expectedMeanCompHops}`,
      )
      assert(bit.adjacentInversions === 0, `Bitonic adjacent inversions ${bit.adjacentInversions} on ${label} N=${n}`)
      assert(bit.checksumIn === bit.checksumOut, `Bitonic checksum drift on ${label} N=${n}`)
      assert(rad.parallelBitSlicePasses === keyBits, `Radix passes ${rad.parallelBitSlicePasses} !== ${keyBits}`)
      assert(
        rad.broadcastMaxEdgeDilation === 1.0 && rad.broadcastMeanEdgeDilation === 1.0,
        `Radix broadcast tree dilation ${rad.broadcastMaxEdgeDilation}/${rad.broadcastMeanEdgeDilation} !== 1.0`,
      )
      assert(rad.adjacentInversions === 0, `Radix adjacent inversions ${rad.adjacentInversions} on ${label} N=${n}`)
      assert(rad.checksumIn === rad.checksumOut, `Radix checksum drift on ${label} N=${n}`)
      for (let i = 0; i < n; i++) {
        assert(at(bit.sorted, i) === at(ref, i), `Bitonic sort mismatch (${label}, N=${n}, i=${i})`)
        assert(at(rad.sorted, i) === at(ref, i), `Radix sort mismatch (${label}, N=${n}, i=${i})`)
      }
      maxCompHops = bit.maxComparatorHops
      meanCompHops = bit.meanComparatorHops
    }

    console.log(
      `  ${String(n).padStart(4)} | ${String(expectedDepth).padStart(13)} | ${maxCompHops.toFixed(1).padStart(7)} / ${meanCompHops.toFixed(2).padStart(6)}   | ${String(keyBits).padStart(10)} (1.000 / 1.000)    | 4/4 (0 adj inv)`,
    )
  }

  recordGate(
    'HDSM-4',
    'Tier A',
    'Parallel Sorting: Bitonic Network O(log^2 N) & Associative SIMD Radix Sort O(b)',
    'Verified N=16, 64, 256, 1024 across 4 distributions (16/16): bitonic depths (10,21,36,55) with exact 2*log2(N) top-stage Coxeter hops (8,12,16,20) vs 16-pass SIMD radix (per-hop broadcast dilation=1.000)',
    t0,
  )
}

// =================================================================================================
// GATE HDSM-5: EXPANDER WAVEFRONT BFS, ZERO-TABLE ROUTING & PROGRAMMABLE VibeMachine RUNNER
// =================================================================================================

function gate5ExpanderAndVibeMachine(): void {
  const t0 = performance.now()

  // 6a. {3,4,3,4} Ball B_2 (481 nodes, diameter 4) wavefront BFS & zero-table Cartier-Foata routing.
  const b2 = buildHyperbolicBallB2()
  assert(
    b2.nodes.length === 481 &&
      at(b2.shellCounts, 0) === 1 &&
      at(b2.shellCounts, 1) === 24 &&
      at(b2.shellCounts, 2) === 456,
    `B_2 shell counts mismatch: ${b2.shellCounts.join(',')}`,
  )
  const b2BfsOrigin = wavefrontBfs(b2.adjacency, 0)
  assert(b2BfsOrigin.visitedCount === 481 && b2BfsOrigin.maxDepth === 2, 'B_2 origin BFS mismatch')
  const b2BfsRim = wavefrontBfs(b2.adjacency, 480)
  assert(b2BfsRim.visitedCount === 481 && b2BfsRim.maxDepth === 4, 'B_2 rim BFS diameter !== 4')

  for (let p = 0; p < 120; p++) {
    const u = at(b2.nodes, (p * 37 + 5) % b2.nodes.length)
    const v = at(b2.nodes, (p * 89 + 19) % b2.nodes.length)
    const r = cartierFoataRoute(u, v)
    assert(r.hops === r.exactDistance && r.stretch === 1.0, 'B_2 zero-table routing failed')
  }

  // 6b. Finite Cayley quotient G_640_D5 (640 nodes, deg 24, diameter 3) wavefront BFS & O(1) routing.
  const g640 = buildG640D5Quotient()
  assert(
    g640.order === 640 &&
      g640.degree === 24 &&
      g640.diameter === 3 &&
      at(g640.shellCounts, 0) === 1 &&
      at(g640.shellCounts, 1) === 24 &&
      at(g640.shellCounts, 2) === 213 &&
      at(g640.shellCounts, 3) === 402,
    `G_640_D5 shells mismatch: ${g640.shellCounts.join(',')}`,
  )
  const g640Bfs = wavefrontBfs(g640.adjacency, 137)
  assert(g640Bfs.visitedCount === 640 && g640Bfs.maxDepth === 3, 'G_640_D5 wavefront BFS mismatch')

  let g640Delivered = 0
  for (let p = 0; p < 300; p++) {
    const src = (p * 53 + 7) % 640
    const dst = (p * 197 + 41) % 640
    const r = routeG640D5ZeroTable(g640, src, dst)
    assert(r.delivered && r.hops === r.exactDistance, `G_640_D5 route ${src}->${dst} failed`)
    g640Delivered++
  }

  // Programmable VibeMachine running all 4 composable workloads.
  const vm = new VibeMachine()

  const leftKeys = deterministicSequence(48, 0x10101, 200)
  const rightKeys = deterministicSequence(160, 0x20202, 200)
  const leftTable: JoinRow[] = leftKeys.map((k, i) => ({ key: k, payload: i + 10 }))
  const rightTable: JoinRow[] = rightKeys.map((k, i) => ({ key: k, payload: i * 3 + 1 }))
  const joinRep = vm.runAssociativeJoin(leftTable, rightTable, 12)
  assert(
    joinRep.passedExactCheck && joinRep.maxWireDilation === 1.0 && joinRep.meanWireDilation === 1.0,
    'VibeMachine associativeJoin failed',
  )

  const sortInput = deterministicSequence(256, 0x30303, 65536)
  const sortRep = vm.runParallelSort(sortInput, 16)
  assert(
    sortRep.passedExactCheck &&
      sortRep.maxWireDilation === 16.0 &&
      Math.abs(sortRep.meanWireDilation - 20 / 3) < 1e-9 &&
      sortRep.simdBroadcastMaxDilation === 1.0 &&
      sortRep.simdBroadcastMeanDilation === 1.0,
    `VibeMachine parallelSort failed: maxDil=${sortRep.maxWireDilation}, meanDil=${sortRep.meanWireDilation}`,
  )

  // Build deterministic weighted directed graph (64 vertices) for priorityQueueDijkstra.
  const nVerts = 64
  const weights = deterministicSequence(nVerts * 4, 0x40404, 30)
  const weightedAdj: WeightedEdge[][] = Array.from({ length: nVerts }, (_, u) => [
    { to: (u + 1) % nVerts, weight: at(weights, u * 4) + 1 },
    { to: (u + 5) % nVerts, weight: at(weights, u * 4 + 1) + 1 },
    { to: (u + 13) % nVerts, weight: at(weights, u * 4 + 2) + 1 },
    { to: (u * 3 + 7) % nVerts, weight: at(weights, u * 4 + 3) + 1 },
  ])
  const dijkRep = vm.runPriorityQueueDijkstra(weightedAdj, 0)
  assert(
    dijkRep.passedExactCheck && dijkRep.maxWireDilation === 1.0 && dijkRep.meanWireDilation === 1.0,
    'VibeMachine Dijkstra failed',
  )

  const treeKeys = deterministicSequence(128, 0x50505, 5000)
  const sortedUnique = [...new Set(treeKeys)].sort((a, b) => a - b)
  const lcaPairs: Array<readonly [number, number]> = Array.from({ length: 16 }, (_, i) => [
    at(sortedUnique, (i * 5) % sortedUnique.length),
    at(sortedUnique, (i * 11 + 3) % sortedUnique.length),
  ])
  const rangeRep = vm.runBalancedTreeRangeQuery(
    treeKeys,
    at(sortedUnique, 15),
    at(sortedUnique, 55),
    lcaPairs,
  )
  assert(
    rangeRep.passedExactCheck && rangeRep.maxWireDilation === 1.0 && rangeRep.meanWireDilation === 1.0,
    'VibeMachine rangeQuery failed',
  )

  console.log('\n--- Gate HDSM-5 Table: Programmable VibeMachine Workload Telemetry ---')
  for (const r of vm.reports) {
    console.log(
      `  ${r.programName.padEnd(23)} | hops=${String(r.totalHops).padStart(6)} | maxDil=${r.maxWireDilation.toFixed(3).padStart(6)} | meanDil=${r.meanWireDilation.toFixed(3).padStart(5)} | depth=${String(r.parallelStepDepth).padStart(4)} | ${r.summary}`,
    )
  }

  recordGate(
    'HDSM-5',
    'Tier A',
    'Expander Wavefront BFS (B_2 & G_640_D5) + Programmable VibeMachine (4/4 Programs)',
    `B_2 (481, diam 4) & G_640_D5 (640, diam 3, ${g640Delivered}/300 zero-table routes); VibeMachine 4/4 exact (bitonic max/mean=${sortRep.maxWireDilation.toFixed(1)}/${sortRep.meanWireDilation.toFixed(2)} vs SIMD radix/CAM/heap/tree per-hop=1.000)`,
    t0,
  )
}

// =================================================================================================
// GATE HDSM-6: QUANTITATIVE 10-MODEL RANKING & WORKLOAD WINNER AUDIT
// =================================================================================================

function gate6TenModelRanking(): void {
  const t0 = performance.now()

  const ranking = rankTenComputationModels(1024, 16)
  assert(ranking.length === 10, `Expected 10 models, got ${ranking.length}`)

  const expectedOrder = [
    'cf_simd',
    'ternary_qsvt_qram',
    'interaction_combinators',
    'bethe_factor_graphs',
    'holographic_mera_ttn',
    'partitioned_qca_sym5',
    'billiard_fredkin_toffoli',
    'reversible_turing_1d',
    'post_tag_systems',
    'minsky_3counter',
  ] as const

  console.log('\n--- Gate HDSM-6 Table: Quantitative Ranking of 10 Computation Models (N = 1024, b = 16) ---')
  console.log('  #  | Model ID                  | RAM Lat | Sort Depth | Tree Dil | Assoc Steps | Rev OH | Score')
  for (let i = 0; i < 10; i++) {
    const m = at(ranking, i)
    assert(m.rank === i + 1, `Rank index mismatch at ${i}`)
    assert(m.id === at(expectedOrder, i), `Expected rank #${i + 1} to be ${at(expectedOrder, i)}, got ${m.id}`)
    if (i > 0) {
      assert(
        at(ranking, i - 1).practicalEngineeringScore > m.practicalEngineeringScore,
        `Non-strict score decrease between #${i} and #${i + 1}`,
      )
    }
    console.log(
      `  #${String(m.rank).padStart(2)} | ${m.id.padEnd(25)} | ${String(m.randomAccessLatencySteps).padStart(7)} | ${String(m.parallelSortDepth).padStart(10)} | ${m.treeEdgeDilation.toFixed(2).padStart(8)} | ${String(m.associativeSearchSteps).padStart(11)} | ${String(m.reversibilityOverheadFactor).padStart(6)} | ${m.practicalEngineeringScore.toFixed(2)}`,
    )
  }

  // Verify explicit exponential separation between #1 CF-SIMD and #10 Minsky.
  const top = at(ranking, 0)
  const bottom = at(ranking, 9)
  assert(
    bottom.randomAccessLatencySteps >= 65536 && top.randomAccessLatencySteps === 10,
    'Exponential RAM latency separation between #1 and #10 violated',
  )
  assert(
    top.practicalEngineeringScore > bottom.practicalEngineeringScore * 4,
    'Engineering score dominance ratio violated',
  )

  // Verify workload-by-workload winner table honestly shows specialized wins for #2, #3, #4, #5, #6.
  const winners = buildWorkloadWinnerTable()
  const winnerRanks = new Set<number>(winners.map(w => w.winnerRank))
  for (const r of [1, 2, 3, 4, 5, 6, 10]) {
    assert(winnerRanks.has(r), `Workload winner table missing honest specialized entry for model #${r}`)
  }

  recordGate(
    'HDSM-6',
    'Tier A/B',
    'Quantitative Ranking of 10 Computation Models on {3,4,3,4} & D_4 + Workload Winner Table',
    `Strict #1 CF-SIMD (${top.practicalEngineeringScore}) > #2 QSVT (${at(ranking, 1).practicalEngineeringScore}) > ... > #10 Minsky (${bottom.practicalEngineeringScore}); specialized winners verified for #1,#2,#3,#4,#5,#6,#10`,
    t0,
  )
}

// =================================================================================================
// GATE HDSM-7: STATIC LEAN 4.35.0 HYGIENE AUDIT & PERFORMANCE/RSS BUDGETS
// =================================================================================================

function gate7LeanHygieneAndBudgets(): void {
  const t0 = performance.now()

  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module at ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')

  // Scope & Does not prove within first 60 lines.
  const head60 = src.split('\n').slice(0, 60).join('\n')
  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]+)/.exec(head60)
  const dnpMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]+)/.exec(head60)
  assert(scopeMatch && scopeMatch[1] && scopeMatch[1].trim().length >= 20, 'Missing/short Scope: in Lean header')
  assert(dnpMatch && dnpMatch[1] && dnpMatch[1].trim().length >= 20, 'Missing/short Does not prove: in Lean header')

  assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
  assert(src.includes('public import Vibe.CuspGrowth'), 'Missing Vibe.CuspGrowth bridge import')

  // Forbidden tokens in code (strip comments first).
  const noBlock = src.replace(/\/-[\s\S]*?-\//g, '')
  const codeOnly = noBlock.replace(/--[^\n]*/g, '')
  const forbidden = [
    /\bsorry\b/,
    /\badmit\b/,
    /\bsorryAx\b/,
    /\baxiom\b/,
    /\bopaque\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /\bopen\s+(?:scoped\s+)?Classical\b/,
    /^\s*classical\b/m,
    /^\s*import\s+Mathlib\s*$/m,
  ]
  for (const re of forbidden) {
    assert(!re.test(codeOnly), `Forbidden Lean token matched: ${re}`)
  }

  const expectedHeadlines = [
    'thm_hdsm_cartier_foata_tree_stretch_and_lca',
    'thm_hdsm_heap_min_invariant_and_merge',
    'thm_hdsm_bitonic_comparator_and_half_cleaner',
    'thm_hdsm_asymptotic_model_hierarchy_separation',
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
    'HDSM-7',
    'Tier A',
    'Static Grade-A Lean 4.35.0 Hygiene Audit & Runtime Wall/RSS Budgets',
    `4/4 thm_hdsm_* public headlines verified, 0 forbidden tokens, Scope/Does-not-prove present, wall=${elapsedMs.toFixed(1)} ms, rss=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// GATE HDSM-8: 7 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS
// =================================================================================================

async function gate8PerturbedMutants(): Promise<void> {
  const t0 = performance.now()

  const mutants: MutantCase[] = [
    {
      id: 'M1',
      name: 'bitonic-flipped-comparator',
      description: 'Flipping bitonic comparator direction in the final stage leaves inversions',
      run: () => {
        const sample = deterministicSequence(64, 0x1111, 1000)
        const corrupted = bitonicSortHyperbolic(sample, { corruptFlipLastStage: true })
        assertMutantRejected(() => corrupted.inversions === 0, 'M1 bitonic flipped comparator')
      },
    },
    {
      id: 'M2',
      name: 'heap-dropped-sift-down',
      description: 'Dropping heap sift-down breaks min-heap invariant and monotonic extraction',
      run: () => {
        const heap = new HyperbolicHeap<number>(2)
        const vals = deterministicSequence(64, 0x2222, 1000)
        for (let i = 0; i < vals.length; i++) heap.push(i, at(vals, i), i)
        const extracted: number[] = []
        let invAlwaysHeld = true
        while (heap.size > 0) {
          extracted.push(heap.extractMin(true)!.priority)
          if (!heap.verifyHeapInvariant()) invAlwaysHeld = false
        }
        let sorted = true
        for (let i = 0; i + 1 < extracted.length; i++) {
          if (at(extracted, i) > at(extracted, i + 1)) sorted = false
        }
        assertMutantRejected(() => invAlwaysHeld && sorted, 'M2 heap dropped sift-down')
      },
    },
    {
      id: 'M3',
      name: 'cartier-foata-colliding-involution',
      description: 'Omitting even/odd generator alternation triggers s_a^2=1 cancellation and breaks stretch=1.000',
      run: () => {
        const corrupted = measureCompleteTreeDilation(2, 5, true)
        assertMutantRejected(
          () => corrupted.hyperbolicMaxStretch === 1.0 && corrupted.hyperbolicMeanStretch === 1.0,
          'M3 Cartier-Foata involution collision',
        )
      },
    },
    {
      id: 'M4',
      name: 'potter-cam-omitted-bitslice',
      description: 'Omitting bit-slice 3 in Potter CAM produces false-positive matches on keys differing at bit 3',
      run: () => {
        const cam = new PotterAssociativeCamMap<number>(12)
        cam.insertRecord(0b0000_0000_0000, 100)
        cam.insertRecord(0b0000_0000_1000, 200) // differs ONLY at bit 3
        const res = cam.lookup(0b0000_0000_0000, 3)
        assertMutantRejected(
          () => res.values.length === 1 && res.values[0] === 100,
          'M4 Potter CAM omitted bit-slice',
        )
      },
    },
    {
      id: 'M5',
      name: 'flat-z2-tree-embedding-stretch',
      description: 'Embedding a complete binary tree (N=63) on flat Z^2 breaks unit stretch=1.000',
      run: () => {
        const rep = measureCompleteTreeDilation(2, 5)
        assertMutantRejected(
          () => rep.z2MaxStretch === 1.0 && rep.z2MeanStretch === 1.0,
          'M5 flat Z^2 tree stretch > 1',
        )
      },
    },
    {
      id: 'M6',
      name: 'inverted-minsky-ranking',
      description: 'Scoring unary 3-counter Minsky above CF-SIMD fails the model dominance gate',
      run: () => {
        const badRanking = rankTenComputationModels(1024, 16, { corruptInvertMinskyScore: true })
        assertMutantRejected(
          () => at(badRanking, 0).id === 'cf_simd' && at(badRanking, 9).id === 'minsky_3counter',
          'M6 inverted Minsky ranking',
        )
      },
    },
    {
      id: 'M7',
      name: 'vibe-machine-dijkstra-dropped-decrease-key',
      description: 'Dropping decreaseKey sift-up in VibeMachine Dijkstra breaks Bellman-Ford shortest-path parity',
      run: () => {
        const vm = new VibeMachine()
        // Construct a graph where a shorter indirect path relaxes an already-queued node via decreaseKey.
        const adj: WeightedEdge[][] = [
          [
            { to: 1, weight: 1 },
            { to: 2, weight: 50 },
            { to: 3, weight: 10 },
          ],
          [{ to: 2, weight: 2 }],
          [{ to: 3, weight: 1 }],
          [],
        ]
        const badRep = vm.runPriorityQueueDijkstra(adj, 0, { skipDecreaseKeySiftUp: true })
        assertMutantRejected(() => badRep.passedExactCheck, 'M7 Dijkstra dropped decreaseKey sift-up')
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  for (const r of summary.results) {
    console.log(`  [${r.killed ? 'KILLED' : 'SURVIVED'}] ${r.id} (${r.name}, ${r.ms} ms): ${r.reason}`)
  }
  assert(
    summary.killed === mutants.length && summary.survived === 0,
    `Mutant suite failed: killed=${summary.killed}/${summary.total}, survived=${summary.survived}`,
  )

  recordGate(
    'HDSM-8',
    'Tier A',
    'Live Perturbed-Computation Negative-Control Mutant Suite',
    `${summary.killed}/${summary.total} live computation mutants killed, 0 survivors`,
    t0,
  )
}

// =================================================================================================
// MAIN ENTRYPOINT
// =================================================================================================

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('HYPERBOLIC {3,4,3,4} DATA STRUCTURES & 10-MODEL COMPUTATION RANKING VERIFIER')
  console.log('=================================================================================')

  gate1IsometricTreeAndDilation()
  gate2SequencesTreesAndTrieMap()
  gate3AssociativeCamAndHeaps()
  gate4ParallelSorting()
  gate5ExpanderAndVibeMachine()
  gate6TenModelRanking()
  gate7LeanHygieneAndBudgets()
  await gate8PerturbedMutants()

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
