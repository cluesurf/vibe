// Unified Deterministic {3,4,3,4} Computational Models & Engine Optimizations Library
//
// Implements 10 runnable computational models across all remaining mechanism classes of the
// 227-model taxonomy PLUS 4 {3,4,3,4} substrate/engine optimizations:
//
// Models (honestly tagged with `added_structure` and `verdict`):
//   1. Interaction Nets / Lafont Interaction Combinators (rows 17, 26, 190)
//   2. Conservative Petri Nets / Multiset Rewriting / CRN (rows 28, 90, 135)
//   3. 24-Neighbor {3,4,3,4} Abelian Sandpile Automaton (row 52)
//   4. Kahn Process Networks & 24-Tap Edge-Local Systolic Array (rows 92, 98, 102)
//   5. Greenberg-Hastings 3-State Excitable Media & Soliton Box-Ball Computing (rows 125, 126)
//   6. Tropical (min-plus) & Kleene Semiring Computing (rows 182, 183)
//   7. Barrington S_5 Group-Theoretic Branching Programs (row 181)
//   8. Open-Ball Fading-Memory Reservoir Computing vs Closed-Reflecting & Reversible Controls (rows 72, 79, 80, 89)
//   9. Deterministic Reversible Q2R Spin-1 Blume-Capel + Open-Sink Annealing (rows 88, 112, 122)
//  10. Holographic Tensor-Network Contraction (0-1 PCA spacetime + [[24,1,8]]_3 HaPPY) (row 173)
//
// Optimizations:
//   Opt 1. 32-Lane Bit-Sliced SIMD Ternary Engine (Uint32Array two-bitplane arithmetic)
//   Opt 2. Cold Cartier-Foata Shortlex Reduction vs O^+(4,1; Z[sqrt(2)]) 5x5 BigInt (+ separate warm lookup)
//   Opt 3. Sparse Active-Frontier Lazy Stepper vs Dense B_3 Ball Evolution
//   Opt 4. W(F_4) Orbit Quotient Compression on B_0..B_3 (8,857 -> 31 orbits, 285.7x)
//
// Strictly deterministic (ZERO Math.random).

import { RightAngledTiling } from '../../substrate/coxeter/right-angled-tiling'

// =================================================================================================
// 0. METADATA REGISTRY, DETERMINISTIC PRNG & {3,4,3,4} / FLAT D_4 SUBSTRATE
// =================================================================================================

export type ModelVerdict =
  | 'exact_native_with_boundary_sink'
  | 'exact_with_added_structure'
  | 'exact_algebraic_optimization'

export interface ModelDescriptor {
  readonly id: string
  readonly name: string
  readonly taxonomyRows: readonly number[]
  readonly mechanismClass: string
  readonly added_structure: string
  readonly verdict: ModelVerdict
}

export const MODEL_CATALOG: readonly ModelDescriptor[] = [
  {
    id: 'interaction-nets',
    name: 'Lafont Interaction Combinators (gamma/delta/epsilon)',
    taxonomyRows: [17, 26, 190],
    mechanismClass: 'graph-rewriting / linear-logic combinators',
    added_structure: '3-symbol agent labels (gamma, delta, epsilon), 3-port logical pointers, and dynamic active-pair rewrite schedule logically hosted on {3,4,3,4} tile IDs (arbitrary logical rewiring, not static Coxeter facet edges)',
    verdict: 'exact_with_added_structure',
  },
  {
    id: 'conservative-petri-crn',
    name: 'Conservative Petri Nets / Multiset CRN',
    taxonomyRows: [28, 90, 135],
    mechanismClass: 'conservative multiset rewriting / chemical reaction networks',
    added_structure: 'unbounded non-negative integer species multiplicities (A, B, C) per {3,4,3,4} cell and edge-local reaction rules',
    verdict: 'exact_with_added_structure',
  },
  {
    id: 'abelian-sandpile-3434',
    name: '24-Neighbor {3,4,3,4} Abelian Sandpile Automaton',
    taxonomyRows: [52],
    mechanismClass: 'self-organized criticality / chip-firing',
    added_structure: 'integer grain heights h(v) >= 0 with threshold-24 toppling and open-ball boundary sink',
    verdict: 'exact_native_with_boundary_sink',
  },
  {
    id: 'kahn-systolic-3434',
    name: 'Kahn Process Networks & 24-Tap Edge-Local Systolic Array',
    taxonomyRows: [92, 98, 102],
    mechanismClass: 'deterministic dataflow / lockstep systolic pipelines',
    added_structure: 'directed FIFO channels along {3,4,3,4} Coxeter rails, monotonic actor nodes, and a 24-tap Kung-Leiserson systolic FIR routed edge-locally along a contiguous 24-cell {3,4,3,4} path',
    verdict: 'exact_with_added_structure',
  },
  {
    id: 'excitable-soliton-3434',
    name: 'Greenberg-Hastings 3-State Excitable Media & Soliton Box-Ball',
    taxonomyRows: [125, 126],
    mechanismClass: 'excitable wave media / integrable soliton scattering',
    added_structure: 'non-reversible 3-state refractory threshold rule on native {-1,0,+1} tones (GH) and 1D carrier sweep on {3,4,3,4} geodesic rays (BBS)',
    verdict: 'exact_with_added_structure',
  },
  {
    id: 'tropical-kleene-3434',
    name: 'Tropical (min-plus) & Kleene Semiring Computing',
    taxonomyRows: [182, 183],
    mechanismClass: 'semiring path algebra / dynamic programming',
    added_structure: 'integer cost weights in Z U {+inf} and tropical (min, +) relaxation over {3,4,3,4} edges',
    verdict: 'exact_with_added_structure',
  },
  {
    id: 'barrington-s5-3434',
    name: 'Barrington S_5 Group-Theoretic Branching Programs',
    taxonomyRows: [181],
    mechanismClass: 'reversible bounded-width algebraic branching programs',
    added_structure: 'external formula instruction stream driving zero-garbage A_5/S_5 permutations on a 5-slot {3,4,3,4} dock block',
    verdict: 'exact_with_added_structure',
  },
  {
    id: 'open-ball-reservoir-3434',
    name: 'Open-Ball Fading-Memory Reservoir vs Closed-Reflecting & Reversible Controls',
    taxonomyRows: [72, 79, 80, 89],
    mechanismClass: 'fading-memory reservoir computing / echo-state dynamics',
    added_structure: 'open {3,4,3,4} boundary sink (isolated as the single changed variable against closed-reflecting boundary on identical B_2, update law, 49 taps, and ridge lambda=1e-4), continuous nonlinear wave coupling, and external linear readout',
    verdict: 'exact_native_with_boundary_sink',
  },
  {
    id: 'q2r-blume-capel-anneal-3434',
    name: 'Reversible Q2R Spin-1 Blume-Capel + Open-Sink Annealing',
    taxonomyRows: [88, 112, 122],
    mechanismClass: 'microcanonical reversible Ising/Blume-Capel & dissipative annealing',
    added_structure: 'bipartite 2-color vertex schedule for exact energy-conserving Q2R sweeps, plus open-boundary energy-export sink for annealing',
    verdict: 'exact_native_with_boundary_sink',
  },
  {
    id: 'holographic-tn-3434',
    name: 'Holographic Tensor-Network Contraction (0-1 PCA + [[24,1,8]]_3 HaPPY)',
    taxonomyRows: [173],
    mechanismClass: 'spacetime & holographic stabilizer tensor networks',
    added_structure: 'GF(3) W(F_4)-covariant [[24,1,8]]_3 stabilizer tensors with bipartite K-gluing across {3,4,3,4} shells',
    verdict: 'exact_with_added_structure',
  },
] as const

export interface DeterministicRng {
  next(): number
  nextInt(bound: number): number
}

export function createDeterministicRng(seed: number): DeterministicRng {
  let state = seed >>> 0
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const nextInt = (bound: number): number => Math.floor(next() * bound)
  return { next, nextInt }
}

export type Root4 = readonly [number, number, number, number]

export const D4_ROOTS: readonly Root4[] = (() => {
  const out: Root4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const r: [number, number, number, number] = [0, 0, 0, 0]
          r[i] = si
          r[j] = sj
          out.push(r)
        }
      }
    }
  }
  return out
})()

export function dot4(a: Root4, b: Root4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

export const OPP24: readonly number[] = D4_ROOTS.map(r =>
  D4_ROOTS.findIndex(o => o[0] === -r[0] && o[1] === -r[1] && o[2] === -r[2] && o[3] === -r[3]),
)

export const ADJ24: readonly (readonly boolean[])[] = Array.from({ length: 24 }, (_, a) =>
  Array.from({ length: 24 }, (_, b) => dot4(D4_ROOTS[a]!, D4_ROOTS[b]!) === 1),
)

export const ADJ_MASK24: Int32Array = Int32Array.from({ length: 24 }, (_, a) => {
  let m = 0
  for (let b = 0; b < 24; b++) {
    if (ADJ24[a]![b]) m |= 1 << b
  }
  return m
})

export const COXETER_3434: readonly (readonly number[])[] = Array.from({ length: 24 }, (_, i) =>
  Array.from({ length: 24 }, (_, j) =>
    i === j ? 1 : ADJ24[i]![j] ? 2 : Number.POSITIVE_INFINITY,
  ),
)

export interface Ball3434 {
  readonly radius: number
  readonly cells: number
  readonly shells: readonly number[]
  readonly distance: Int32Array
  readonly table: Int32Array // cells * 24, -1 outside ball
  readonly tileOfCell: Int32Array
  readonly cellOfTile: Map<number, number>
  readonly foataSteps: readonly (readonly number[])[]
  readonly tiling: RightAngledTiling
}

export function buildBall3434(radius: number): Ball3434 {
  const tiling = new RightAngledTiling(COXETER_3434)
  const queue: number[] = [0]
  const seen = new Set<number>([0])

  for (let head = 0; head < queue.length; head++) {
    const t = queue[head]!
    if (tiling.length(t) >= radius) continue
    for (let g = 0; g < 24; g++) {
      const nb = tiling.neighbor(t, g)
      if (!seen.has(nb) && tiling.length(nb) <= radius) {
        seen.add(nb)
        queue.push(nb)
      }
    }
  }

  queue.sort((a, b) => tiling.compare(a, b))
  const cells = queue.length
  const tileOfCell = Int32Array.from(queue)
  const cellOfTile = new Map<number, number>()
  for (let i = 0; i < cells; i++) {
    cellOfTile.set(tileOfCell[i]!, i)
  }

  const distance = new Int32Array(cells)
  const shells = new Array<number>(radius + 1).fill(0)
  const table = new Int32Array(cells * 24).fill(-1)
  const foataSteps: number[][] = new Array(cells)

  for (let c = 0; c < cells; c++) {
    const t = tileOfCell[c]!
    const d = tiling.length(t)
    distance[c] = d
    shells[d] = (shells[d] ?? 0) + 1
    foataSteps[c] = tiling.steps(t)
    for (let g = 0; g < 24; g++) {
      const nb = tiling.neighbor(t, g)
      const nbCell = cellOfTile.get(nb)
      if (nbCell !== undefined) {
        table[c * 24 + g] = nbCell
      }
    }
  }

  return { radius, cells, shells, distance, table, tileOfCell, cellOfTile, foataSteps, tiling }
}

export interface FlatD4Ball {
  readonly radius: number
  readonly cells: number
  readonly shells: readonly number[]
  readonly distance: Int32Array
  readonly table: Int32Array // cells * 24, -1 outside ball
}

export function buildFlatD4Ball(radius: number): FlatD4Ball {
  const coords: [number, number, number, number][] = [[0, 0, 0, 0]]
  const distList: number[] = [0]
  const index = new Map<string, number>([['0,0,0,0', 0]])

  for (let head = 0; head < coords.length; head++) {
    const d = distList[head]!
    if (d >= radius) continue
    const c = coords[head]!
    for (let g = 0; g < 24; g++) {
      const r = D4_ROOTS[g]!
      const nx = c[0] + r[0]
      const ny = c[1] + r[1]
      const nz = c[2] + r[2]
      const nw = c[3] + r[3]
      const key = `${nx},${ny},${nz},${nw}`
      if (!index.has(key)) {
        index.set(key, coords.length)
        coords.push([nx, ny, nz, nw])
        distList.push(d + 1)
      }
    }
  }

  const cells = coords.length
  const distance = Int32Array.from(distList)
  const shells = new Array<number>(radius + 1).fill(0)
  const table = new Int32Array(cells * 24).fill(-1)

  for (let i = 0; i < cells; i++) {
    const d = distance[i]!
    shells[d] = (shells[d] ?? 0) + 1
    const c = coords[i]!
    for (let g = 0; g < 24; g++) {
      const r = D4_ROOTS[g]!
      const key = `${c[0] + r[0]},${c[1] + r[1]},${c[2] + r[2]},${c[3] + r[3]}`
      const nb = index.get(key)
      if (nb !== undefined) {
        table[i * 24 + g] = nb
      }
    }
  }

  return { radius, cells, shells, distance, table }
}

// Order-1,152 Weyl group W(F_4) acting on the 24 D_4 facet slots
export const WF4_PERMS: readonly Uint8Array[] = (() => {
  const simpleRoots: readonly Root4[] = [
    [0, 1, -1, 0],
    [0, 0, 1, -1],
    [0, 0, 0, 1],
    [1, -1, -1, -1],
  ]
  const gens = simpleRoots.map(alpha => {
    const aa = dot4(alpha, alpha)
    const perm = new Uint8Array(24)
    for (let i = 0; i < 24; i++) {
      const v = D4_ROOTS[i]!
      const twoVa = 2 * dot4(v, alpha)
      const img: Root4 = [
        v[0] - (twoVa * alpha[0]) / aa,
        v[1] - (twoVa * alpha[1]) / aa,
        v[2] - (twoVa * alpha[2]) / aa,
        v[3] - (twoVa * alpha[3]) / aa,
      ]
      perm[i] = D4_ROOTS.findIndex(
        o => o[0] === img[0] && o[1] === img[1] && o[2] === img[2] && o[3] === img[3],
      )
    }
    return perm
  })

  const id = Uint8Array.from({ length: 24 }, (_, i) => i)
  const list: Uint8Array[] = [id]
  const seen = new Set<string>([id.join(',')])
  for (let head = 0; head < list.length; head++) {
    const cur = list[head]!
    for (const g of gens) {
      const next = new Uint8Array(24)
      for (let i = 0; i < 24; i++) next[i] = g[cur[i]!]!
      const key = next.join(',')
      if (!seen.has(key)) {
        seen.add(key)
        list.push(next)
      }
    }
  }
  return list
})()

// =================================================================================================
// 1. MODEL 1: INTERACTION NETS / LAFONT INTERACTION COMBINATORS (rows 17, 26, 190)
//    Logical hosting note: agents are assigned {3,4,3,4} tile IDs as logical host slots, while
//    active-pair annihilation and commutation dynamically rewire arbitrary logical port pointers
//    (interaction-net topology changes at runtime rather than staying restricted to static Coxeter edges).
// =================================================================================================

export type AgentKind = 'gamma' | 'delta' | 'epsilon' | 'root'
export type ReductionOrder = 'fifo' | 'lifo' | 'max_id'

export interface PortRef {
  readonly node: number
  readonly port: number // 0 = principal, 1 = aux1, 2 = aux2
}

interface NetAgent {
  readonly id: number
  readonly kind: AgentKind
  readonly cellId: number // logical host slot on a {3,4,3,4} tile ID (ports are dynamic logical wires)
  readonly ports: (PortRef | null)[]
  alive: boolean
}

export class InteractionNet3434 {
  private readonly agents = new Map<number, NetAgent>()
  private nextId = 0
  private readonly ballCells: number
  private cellCursor = 0
  public steps = 0
  public annihilations = 0
  public commutations = 0
  public erasures = 0

  constructor(ballCells = 481) {
    this.ballCells = ballCells
  }

  addAgent(kind: AgentKind): number {
    const id = this.nextId++
    const arity = kind === 'gamma' || kind === 'delta' ? 3 : 1
    const cellId = this.cellCursor++ % this.ballCells
    this.agents.set(id, {
      id,
      kind,
      cellId,
      ports: new Array<PortRef | null>(arity).fill(null),
      alive: true,
    })
    return id
  }

  connect(a: PortRef, b: PortRef): void {
    const na = this.agents.get(a.node)
    const nb = this.agents.get(b.node)
    if (!na || !nb || !na.alive || !nb.alive) {
      throw new Error('interaction-net: connecting dead agent')
    }
    na.ports[a.port] = b
    nb.ports[b.port] = a
  }

  private getNeighbor(ref: PortRef): PortRef | null {
    const n = this.agents.get(ref.node)
    if (!n || !n.alive) return null
    return n.ports[ref.port] ?? null
  }

  private collectActivePairs(): [number, number][] {
    const pairs: [number, number][] = []
    for (const a of this.agents.values()) {
      if (!a.alive || a.kind === 'root') continue
      const p0 = a.ports[0]
      if (!p0 || p0.port !== 0) continue
      const b = this.agents.get(p0.node)
      if (!b || !b.alive || b.kind === 'root') continue
      if (a.id < b.id) {
        pairs.push([a.id, b.id])
      }
    }
    return pairs
  }

  private reducePair(idA: number, idB: number): void {
    const a = this.agents.get(idA)!
    const b = this.agents.get(idB)!
    this.steps++

    // Case 1: Annihilation (gamma-gamma or delta-delta)
    if ((a.kind === 'gamma' && b.kind === 'gamma') || (a.kind === 'delta' && b.kind === 'delta')) {
      this.annihilations++
      const key = (r: PortRef): string => `${r.node}:${r.port}`
      const deleted = new Set<string>([
        `${idA}:1`,
        `${idA}:2`,
        `${idB}:1`,
        `${idB}:2`,
      ])
      const mateOf = (r: PortRef): PortRef => {
        if (r.node === idA) return { node: idB, port: r.port }
        return { node: idA, port: r.port }
      }
      const oldNb = new Map<string, PortRef>()
      for (const r of [
        { node: idA, port: 1 },
        { node: idA, port: 2 },
        { node: idB, port: 1 },
        { node: idB, port: 2 },
      ]) {
        const nb = this.getNeighbor(r)
        if (nb) oldNb.set(key(r), nb)
      }

      a.alive = false
      b.alive = false
      this.agents.delete(idA)
      this.agents.delete(idB)

      const wiredExternal = new Set<string>()
      for (const [delKey, ext] of oldNb.entries()) {
        if (deleted.has(key(ext))) continue
        if (wiredExternal.has(key(ext))) continue
        const [nStr, pStr] = delKey.split(':')
        let cur: PortRef = { node: Number(nStr), port: Number(pStr) }
        for (let guard = 0; guard < 8; guard++) {
          const mated = mateOf(cur)
          const next = oldNb.get(key(mated))
          if (!next) break
          if (!deleted.has(key(next))) {
            this.connect(ext, next)
            wiredExternal.add(key(ext))
            wiredExternal.add(key(next))
            break
          }
          cur = next
        }
      }
      return
    }

    // Case 2: Erasure (epsilon-epsilon)
    if (a.kind === 'epsilon' && b.kind === 'epsilon') {
      this.erasures++
      a.alive = false
      b.alive = false
      this.agents.delete(idA)
      this.agents.delete(idB)
      return
    }

    // Case 3: Erasure (epsilon - binary)
    if (a.kind === 'epsilon' || b.kind === 'epsilon') {
      this.erasures++
      const eps = a.kind === 'epsilon' ? a : b
      const bin = a.kind === 'epsilon' ? b : a
      const nb1 = this.getNeighbor({ node: bin.id, port: 1 })
      const nb2 = this.getNeighbor({ node: bin.id, port: 2 })
      eps.alive = false
      bin.alive = false
      this.agents.delete(eps.id)
      this.agents.delete(bin.id)

      const e1 = this.addAgent('epsilon')
      const e2 = this.addAgent('epsilon')
      if (nb1 && nb1.node === bin.id && nb1.port === 2) {
        this.connect({ node: e1, port: 0 }, { node: e2, port: 0 })
      } else {
        if (nb1) this.connect({ node: e1, port: 0 }, nb1)
        if (nb2) this.connect({ node: e2, port: 0 }, nb2)
      }
      return
    }

    // Case 4: Commutation (gamma - delta)
    this.commutations++
    const g = a.kind === 'gamma' ? a : b
    const d = a.kind === 'delta' ? a : b
    const oldPorts: PortRef[] = [
      { node: g.id, port: 1 },
      { node: g.id, port: 2 },
      { node: d.id, port: 1 },
      { node: d.id, port: 2 },
    ]
    const key = (r: PortRef): string => `${r.node}:${r.port}`
    const oldNb = new Map<string, PortRef>()
    for (const r of oldPorts) {
      const nb = this.getNeighbor(r)
      if (nb) oldNb.set(key(r), nb)
    }

    g.alive = false
    d.alive = false
    this.agents.delete(g.id)
    this.agents.delete(d.id)

    const d1 = this.addAgent('delta')
    const d2 = this.addAgent('delta')
    const g1 = this.addAgent('gamma')
    const g2 = this.addAgent('gamma')

    // Internal cross-wiring
    this.connect({ node: d1, port: 1 }, { node: g1, port: 1 })
    this.connect({ node: d1, port: 2 }, { node: g2, port: 1 })
    this.connect({ node: d2, port: 1 }, { node: g1, port: 2 })
    this.connect({ node: d2, port: 2 }, { node: g2, port: 2 })

    const repl = new Map<string, PortRef>([
      [`${g.id}:1`, { node: d1, port: 0 }],
      [`${g.id}:2`, { node: d2, port: 0 }],
      [`${d.id}:1`, { node: g1, port: 0 }],
      [`${d.id}:2`, { node: g2, port: 0 }],
    ])

    const handled = new Set<string>()
    for (const [k, nb] of oldNb.entries()) {
      if (handled.has(k)) continue
      const newEnd = repl.get(k)!
      const nbKey = key(nb)
      const replNb = repl.get(nbKey)
      if (replNb) {
        this.connect(newEnd, replNb)
        handled.add(k)
        handled.add(nbKey)
      } else {
        this.connect(newEnd, nb)
        handled.add(k)
      }
    }
  }

  reduce(order: ReductionOrder, maxSteps = 2000): boolean {
    for (let s = 0; s < maxSteps; s++) {
      const pairs = this.collectActivePairs()
      if (pairs.length === 0) return true
      let chosen: [number, number]
      if (order === 'fifo') {
        chosen = pairs[0]!
      } else if (order === 'lifo') {
        chosen = pairs[pairs.length - 1]!
      } else {
        pairs.sort((p, q) => q[0] + q[1] - (p[0] + p[1]))
        chosen = pairs[0]!
      }
      this.reducePair(chosen[0], chosen[1])
    }
    return this.collectActivePairs().length === 0
  }

  // Canonical DFS signature starting from a root node (invariant under agent IDs and reduction order)
  canonicalSignature(rootId: number): string {
    const visitOrder = new Map<number, number>()
    let nextLabel = 0
    const tokens: string[] = []

    const walk = (ref: PortRef | null): void => {
      if (!ref) {
        tokens.push('NULL')
        return
      }
      const ag = this.agents.get(ref.node)
      if (!ag || !ag.alive) {
        tokens.push('DEAD')
        return
      }
      const seen = visitOrder.get(ag.id)
      if (seen !== undefined) {
        tokens.push(`REF(${seen}.${ref.port})`)
        return
      }
      const lbl = nextLabel++
      visitOrder.set(ag.id, lbl)
      tokens.push(`${ag.kind}#${lbl}@${ref.port}[`)
      for (let p = 0; p < ag.ports.length; p++) {
        if (p === ref.port) continue
        tokens.push(`p${p}:`)
        walk(ag.ports[p] ?? null)
      }
      tokens.push(']')
    }

    const r = this.agents.get(rootId)
    if (!r || !r.alive) return 'DEAD_ROOT'
    walk(r.ports[0] ?? null)
    return tokens.join('')
  }

  // Build Church Boolean TRUE = \t.\f.t or FALSE = \t.\f.f, returning its single free PortRef
  buildBool(val: boolean): PortRef {
    const g1 = this.addAgent('gamma')
    const g2 = this.addAgent('gamma')
    const eps = this.addAgent('epsilon')
    this.connect({ node: g1, port: 2 }, { node: g2, port: 0 })
    if (val) {
      this.connect({ node: g1, port: 1 }, { node: g2, port: 2 })
      this.connect({ node: g2, port: 1 }, { node: eps, port: 0 })
    } else {
      this.connect({ node: g1, port: 1 }, { node: eps, port: 0 })
      this.connect({ node: g2, port: 1 }, { node: g2, port: 2 })
    }
    return { node: g1, port: 0 }
  }

  // Apply(fun, arg) -> returns output PortRef
  apply(fun: PortRef, arg: PortRef): PortRef {
    const app = this.addAgent('gamma')
    this.connect({ node: app, port: 0 }, fun)
    this.connect({ node: app, port: 1 }, arg)
    return { node: app, port: 2 }
  }

  // Duplicate a net via delta combinator -> returns [copy1, copy2]
  duplicate(src: PortRef): [PortRef, PortRef] {
    const dup = this.addAgent('delta')
    this.connect({ node: dup, port: 0 }, src)
    return [
      { node: dup, port: 1 },
      { node: dup, port: 2 },
    ]
  }

  // Build Church NOT(x) = x FALSE TRUE
  buildNot(x: PortRef): PortRef {
    return this.apply(this.apply(x, this.buildBool(false)), this.buildBool(true))
  }

  // Build Church AND(x, y) = x y FALSE
  buildAnd(x: PortRef, y: PortRef): PortRef {
    return this.apply(this.apply(x, y), this.buildBool(false))
  }

  // Build Church XOR(x, y) using delta duplication of y: x (NOT y1) y2
  buildXor(x: PortRef, y: PortRef): PortRef {
    const [y1, y2] = this.duplicate(y)
    return this.apply(this.apply(x, this.buildNot(y1)), y2)
  }

  // Build Church numeral c_n (n = 0, 1, 2, 3): \f.\x. f^n x
  buildChurchNumeral(n: number): PortRef {
    if (n === 0) return this.buildBool(false)
    const g1 = this.addAgent('gamma')
    const g2 = this.addAgent('gamma')
    this.connect({ node: g1, port: 2 }, { node: g2, port: 0 })
    let fCopies: PortRef[] = [{ node: g1, port: 1 }]
    while (fCopies.length < n) {
      const cur = fCopies.pop()!
      const [c1, c2] = this.duplicate(cur)
      fCopies.push(c1, c2)
    }
    let acc: PortRef = { node: g2, port: 1 }
    for (let i = 0; i < n; i++) {
      acc = this.apply(fCopies[i]!, acc)
    }
    this.connect(acc, { node: g2, port: 2 })
    return { node: g1, port: 0 }
  }

  // Probe a reduced root carrying a Church Boolean by applying it to marker roots
  probeBoolRoot(rootId: number, order: ReductionOrder): boolean {
    const r = this.agents.get(rootId)!
    const valPort = r.ports[0]!
    r.alive = false
    this.agents.delete(rootId)

    const mTrue = this.addAgent('root')
    const mFalse = this.addAgent('root')
    const outRoot = this.addAgent('root')
    const res = this.apply(this.apply(valPort, { node: mTrue, port: 0 }), { node: mFalse, port: 0 })
    this.connect(res, { node: outRoot, port: 0 })
    const ok = this.reduce(order)
    if (!ok) throw new Error('interaction-net: probe did not normalize')
    const wired = this.agents.get(outRoot)!.ports[0]!
    if (wired.node === mTrue) return true
    if (wired.node === mFalse) return false
    throw new Error('interaction-net: probe did not yield Boolean marker')
  }
}

export interface InteractionNetTestResult {
  readonly allGatesExact: boolean
  readonly churchParityExact: boolean
  readonly confluentAcrossOrders: boolean
  readonly totalStepsFifo: number
  readonly totalStepsLifo: number
  readonly totalCommutations: number
}

export function runInteractionNetBenchmark(): InteractionNetTestResult {
  const orders: readonly ReductionOrder[] = ['fifo', 'lifo', 'max_id']
  let allGatesExact = true
  let confluentAcrossOrders = true
  let totalStepsFifo = 0
  let totalStepsLifo = 0
  let totalCommutations = 0

  // Test NOT, AND, XOR across all inputs and all 3 reduction orders
  for (const a of [false, true]) {
    for (const b of [false, true]) {
      const sigsXor: string[] = []
      const sigsAnd: string[] = []
      for (const ord of orders) {
        // XOR (exercises gamma-gamma, gamma-delta, delta-delta, epsilon-*)
        const netX = new InteractionNet3434(481)
        const rX = netX.addAgent('root')
        netX.connect(netX.buildXor(netX.buildBool(a), netX.buildBool(b)), { node: rX, port: 0 })
        if (!netX.reduce(ord)) allGatesExact = false
        sigsXor.push(netX.canonicalSignature(rX))
        if (ord === 'fifo') {
          totalStepsFifo += netX.steps
          totalCommutations += netX.commutations
        }
        if (ord === 'lifo') totalStepsLifo += netX.steps
        const outX = netX.probeBoolRoot(rX, ord)
        if (outX !== (a !== b)) allGatesExact = false

        // AND
        const netA = new InteractionNet3434(481)
        const rA = netA.addAgent('root')
        netA.connect(netA.buildAnd(netA.buildBool(a), netA.buildBool(b)), { node: rA, port: 0 })
        if (!netA.reduce(ord)) allGatesExact = false
        sigsAnd.push(netA.canonicalSignature(rA))
        const outA = netA.probeBoolRoot(rA, ord)
        if (outA !== (a && b)) allGatesExact = false
      }
      if (sigsXor[0] !== sigsXor[1] || sigsXor[1] !== sigsXor[2]) confluentAcrossOrders = false
      if (sigsAnd[0] !== sigsAnd[1] || sigsAnd[1] !== sigsAnd[2]) confluentAcrossOrders = false
    }
  }

  // Test Church numerals c_0..c_3 applied to NOT(FALSE) = parity(n)
  let churchParityExact = true
  for (let n = 0; n <= 3; n++) {
    const sigs: string[] = []
    for (const ord of orders) {
      const net = new InteractionNet3434(481)
      const r = net.addAgent('root')
      // Build NOT combinator \b. b FALSE TRUE
      const lam = net.addAgent('gamma')
      const body = net.buildNot({ node: lam, port: 1 })
      net.connect(body, { node: lam, port: 2 })
      const notFn: PortRef = { node: lam, port: 0 }
      const cn = net.buildChurchNumeral(n)
      const res = net.apply(net.apply(cn, notFn), net.buildBool(false))
      net.connect(res, { node: r, port: 0 })
      if (!net.reduce(ord)) churchParityExact = false
      sigs.push(net.canonicalSignature(r))
      const val = net.probeBoolRoot(r, ord)
      if (val !== (n % 2 === 1)) churchParityExact = false
    }
    if (sigs[0] !== sigs[1] || sigs[1] !== sigs[2]) confluentAcrossOrders = false
  }

  return {
    allGatesExact,
    churchParityExact,
    confluentAcrossOrders,
    totalStepsFifo,
    totalStepsLifo,
    totalCommutations,
  }
}

// =================================================================================================
// 2. MODEL 2: CONSERVATIVE PETRI NETS / MULTISET CRN (rows 28, 90, 135)
// =================================================================================================

export interface PetriCrnResult {
  readonly sumComputed: number
  readonly expectedSum: number
  readonly initialCharge: number
  readonly finalCharge: number
  readonly initialTokens: number
  readonly finalTokens: number
  readonly allStepsConserved: boolean
  readonly reachabilityWitnessValid: boolean
  readonly firings: number
}

export function runConservativePetriCrn(ball: Ball3434, addA: number, addB: number): PetriCrnResult {
  // 3 species per cell: 0 = A (+1), 1 = B (-1), 2 = C (0 catalyst)
  const state = new Int32Array(ball.cells * 3)
  const get = (c: number, sp: number): number => state[c * 3 + sp]!
  const add = (c: number, sp: number, delta: number): void => {
    state[c * 3 + sp] = state[c * 3 + sp]! + delta
  }

  const totalCharge = (): number => {
    let q = 0
    for (let c = 0; c < ball.cells; c++) q += get(c, 0) - get(c, 1)
    return q
  }
  const totalTokens = (): number => {
    let n = 0
    for (let i = 0; i < state.length; i++) n += state[i]!
    return n
  }

  const uA = ball.table[0 * 24 + 0]!
  const uB = ball.table[0 * 24 + 1]!
  const uOut = ball.table[0 * 24 + 2]!
  const uPair = ball.table[0 * 24 + 3]!

  // Initial marking: A inputs at uA and uB, catalyst C at origin 0 and uOut, neutral C pair at 0 and uPair
  add(uA, 0, addA)
  add(uB, 0, addB)
  add(0, 2, addA + addB + 4)
  add(uOut, 2, addA + addB + 2)
  add(uPair, 2, 4)

  const initialCharge = totalCharge()
  const initialTokens = totalTokens()
  let allStepsConserved = true
  let firings = 0

  const checkEdge = (u: number, v: number): boolean => {
    for (let s = 0; s < 24; s++) {
      if (ball.table[u * 24 + s] === v) return true
    }
    return false
  }

  const fireCatalyticTransfer = (u: number, v: number): boolean => {
    if (!checkEdge(u, v) || get(u, 0) < 1 || get(v, 2) < 1) return false
    // A@u + C@v -> A@v + C@u (exact charge & token conservation)
    add(u, 0, -1)
    add(v, 2, -1)
    add(v, 0, 1)
    add(u, 2, 1)
    firings++
    if (totalCharge() !== initialCharge || totalTokens() !== initialTokens) allStepsConserved = false
    return true
  }

  const firePairCreate = (u: number, v: number): boolean => {
    if (!checkEdge(u, v) || get(u, 2) < 1 || get(v, 2) < 1) return false
    // C@u + C@v -> A@u + B@v
    add(u, 2, -1)
    add(v, 2, -1)
    add(u, 0, 1)
    add(v, 1, 1)
    firings++
    if (totalCharge() !== initialCharge || totalTokens() !== initialTokens) allStepsConserved = false
    return true
  }

  const firePairAnnihilate = (u: number, v: number): boolean => {
    if (!checkEdge(u, v) || get(u, 0) < 1 || get(v, 1) < 1) return false
    // A@u + B@v -> C@u + C@v
    add(u, 0, -1)
    add(v, 1, -1)
    add(u, 2, 1)
    add(v, 2, 1)
    firings++
    if (totalCharge() !== initialCharge || totalTokens() !== initialTokens) allStepsConserved = false
    return true
  }

  // Transfer addA from uA -> 0 -> uOut, and addB from uB -> 0 -> uOut
  while (fireCatalyticTransfer(uA, 0)) {
    fireCatalyticTransfer(0, uOut)
  }
  while (fireCatalyticTransfer(uB, 0)) {
    fireCatalyticTransfer(0, uOut)
  }

  // Catalyzed pair-creation & annihilation bounded reachability witness on edge (0, uPair)
  const created1 = firePairCreate(0, uPair)
  const created2 = firePairCreate(0, uPair)
  const midChargeOk = totalCharge() === initialCharge && get(0, 0) === 2 && get(uPair, 1) === 2
  const ann1 = firePairAnnihilate(0, uPair)
  const ann2 = firePairAnnihilate(0, uPair)
  const reachabilityWitnessValid =
    created1 && created2 && midChargeOk && ann1 && ann2 && get(0, 0) === 0 && get(uPair, 1) === 0

  return {
    sumComputed: get(uOut, 0),
    expectedSum: addA + addB,
    initialCharge,
    finalCharge: totalCharge(),
    initialTokens,
    finalTokens: totalTokens(),
    allStepsConserved,
    reachabilityWitnessValid,
    firings,
  }
}

// =================================================================================================
// 3. MODEL 3: 24-NEIGHBOR {3,4,3,4} ABELIAN SANDPILE AUTOMATON (row 52)
// =================================================================================================

export type SandpileOrder = 'fifo' | 'lifo' | 'max_height'

export interface SandpileRunResult {
  readonly finalHeights: Int32Array
  readonly odometer: Int32Array
  readonly totalTopplings: number
  readonly sinkLost: number
  readonly avalancheCells: number
  readonly maxDistance: number
}

export function runSandpileOnGraph(
  cells: number,
  table: Int32Array,
  distance: Int32Array,
  initial: Int32Array,
  order: SandpileOrder,
  maxTopplings = 200_000,
): SandpileRunResult {
  const h = Int32Array.from(initial)
  const odometer = new Int32Array(cells)
  const inQueue = new Uint8Array(cells)
  const queue: number[] = []

  for (let i = 0; i < cells; i++) {
    if (h[i]! >= 24) {
      queue.push(i)
      inQueue[i] = 1
    }
  }

  let totalTopplings = 0
  let sinkLost = 0
  let head = 0

  while (head < queue.length && totalTopplings < maxTopplings) {
    let u: number
    if (order === 'fifo') {
      u = queue[head++]!
    } else if (order === 'lifo') {
      u = queue.pop()!
    } else {
      let bestIdx = head
      let bestH = h[queue[head]!]!
      for (let k = head + 1; k < queue.length; k++) {
        const cand = queue[k]!
        const ch = h[cand]!
        if (ch > bestH || (ch === bestH && cand > queue[bestIdx]!)) {
          bestH = ch
          bestIdx = k
        }
      }
      u = queue[bestIdx]!
      queue[bestIdx] = queue[queue.length - 1]!
      queue.pop()
    }
    inQueue[u] = 0

    if (h[u]! < 24) continue
    h[u] = h[u]! - 24
    odometer[u] = odometer[u]! + 1
    totalTopplings++

    const base = u * 24
    for (let s = 0; s < 24; s++) {
      const nb = table[base + s]!
      if (nb >= 0) {
        h[nb] = h[nb]! + 1
        if (h[nb]! >= 24 && inQueue[nb] === 0) {
          queue.push(nb)
          inQueue[nb] = 1
        }
      } else {
        sinkLost++
      }
    }
    if (h[u]! >= 24 && inQueue[u] === 0) {
      queue.push(u)
      inQueue[u] = 1
    }
  }

  let avalancheCells = 0
  let maxDistance = 0
  for (let i = 0; i < cells; i++) {
    if (odometer[i]! > 0) {
      avalancheCells++
      if (distance[i]! > maxDistance) maxDistance = distance[i]!
    }
  }

  return { finalHeights: h, odometer, totalTopplings, sinkLost, avalancheCells, maxDistance }
}

export interface SandpileSuiteResult {
  readonly abelianConfluent3Orders: boolean
  readonly confluenceTopplings: number
  readonly confluenceSinkLost: number
  readonly hypTopplings: number
  readonly hypSinkLost: number
  readonly hypSinkFraction: number
  readonly flatTopplings: number
  readonly flatSinkLost: number
  readonly flatSinkFraction: number
  readonly andGateTruthTableExact: boolean
}

export function runSandpileBenchmark(ball3434: Ball3434, flatD4: FlatD4Ball): SandpileSuiteResult {
  // 1. 3-order Abelian confluence test on {3,4,3,4} B_2 with pre-charged asymmetric pile so
  //    avalanches reach the outer boundary and genuinely exercise sink outflow (sinkLost = 115 > 0)
  const asym = new Int32Array(ball3434.cells)
  for (let i = 1; i <= 24; i++) asym[i] = 20
  for (let i = 25; i < 65; i++) asym[i] = 22
  asym[0] = 480
  asym[1] = 85
  asym[2] = 72
  asym[5] = 60
  const rFifo = runSandpileOnGraph(ball3434.cells, ball3434.table, ball3434.distance, asym, 'fifo')
  const rLifo = runSandpileOnGraph(ball3434.cells, ball3434.table, ball3434.distance, asym, 'lifo')
  const rMax = runSandpileOnGraph(ball3434.cells, ball3434.table, ball3434.distance, asym, 'max_height')

  let abelianConfluent3Orders =
    rFifo.sinkLost > 0 &&
    rFifo.totalTopplings === rLifo.totalTopplings &&
    rFifo.totalTopplings === rMax.totalTopplings &&
    rFifo.sinkLost === rLifo.sinkLost &&
    rFifo.sinkLost === rMax.sinkLost
  for (let i = 0; i < ball3434.cells && abelianConfluent3Orders; i++) {
    if (
      rFifo.finalHeights[i] !== rLifo.finalHeights[i] ||
      rFifo.finalHeights[i] !== rMax.finalHeights[i] ||
      rFifo.odometer[i] !== rLifo.odometer[i] ||
      rFifo.odometer[i] !== rMax.odometer[i]
    ) {
      abelianConfluent3Orders = false
    }
  }

  // 2. Hyperbolic {3,4,3,4} vs flat D_4 head-to-head avalanche comparison (both degree 24, r = 2)
  const dropGrains = 24 * 60 // 1,440 grains at origin on pre-charged h = 23 interior
  const initHyp = new Int32Array(ball3434.cells).fill(23)
  initHyp[0] = 23 + dropGrains
  const initFlat = new Int32Array(flatD4.cells).fill(23)
  initFlat[0] = 23 + dropGrains

  const hypRes = runSandpileOnGraph(ball3434.cells, ball3434.table, ball3434.distance, initHyp, 'fifo')
  const flatRes = runSandpileOnGraph(flatD4.cells, flatD4.table, flatD4.distance, initFlat, 'fifo')

  // 3. Sandpile Boolean wire + AND gate on {3,4,3,4} B_2 (zero crosstalk: S_1 is an independent set!)
  const inA = ball3434.table[0 * 24 + 0]!
  const inB = ball3434.table[0 * 24 + 1]!
  const outCell = ball3434.table[0 * 24 + 2]!
  let andGateTruthTableExact = true
  for (const a of [0, 1]) {
    for (const b of [0, 1]) {
      const cfg = new Int32Array(ball3434.cells)
      cfg[0] = 22
      cfg[inA] = 23 + a
      cfg[inB] = 23 + b
      cfg[outCell] = 23
      const run = runSandpileOnGraph(ball3434.cells, ball3434.table, ball3434.distance, cfg, 'fifo')
      const fired = run.odometer[outCell]! > 0
      if (fired !== (a === 1 && b === 1)) andGateTruthTableExact = false
    }
  }

  return {
    abelianConfluent3Orders,
    confluenceTopplings: rFifo.totalTopplings,
    confluenceSinkLost: rFifo.sinkLost,
    hypTopplings: hypRes.totalTopplings,
    hypSinkLost: hypRes.sinkLost,
    hypSinkFraction: hypRes.sinkLost / Math.max(1, hypRes.totalTopplings * 24),
    flatTopplings: flatRes.totalTopplings,
    flatSinkLost: flatRes.sinkLost,
    flatSinkFraction: flatRes.sinkLost / Math.max(1, flatRes.totalTopplings * 24),
    andGateTruthTableExact,
  }
}

// =================================================================================================
// 4. MODEL 4: KAHN PROCESS NETWORKS & 24-TAP EDGE-LOCAL SYSTOLIC ARRAY (rows 92, 98, 102)
// =================================================================================================

export interface KahnSystolicResult {
  readonly kahnSchedulesIdentical: boolean
  readonly kahnMatchesAnalytical: boolean
  readonly systolic24Exact: boolean
  readonly systolicPathEdgesVerified: boolean
  readonly streamLength: number
}

function findContiguousPath3434(
  ball: Ball3434,
  targetLen: number,
): { readonly cells: number[]; readonly facets: number[] } {
  const visited = new Uint8Array(ball.cells)
  const cells: number[] = [0]
  const facets: number[] = []
  visited[0] = 1
  const dfs = (u: number): boolean => {
    if (cells.length === targetLen) return true
    const base = u * 24
    for (let g = 0; g < 24; g++) {
      const v = ball.table[base + g]!
      if (v < 0 || visited[v] === 1) continue
      if (cells.length + 1 < targetLen && ball.distance[v] === ball.radius) {
        let hasExit = false
        const vBase = v * 24
        for (let h = 0; h < 24; h++) {
          const w = ball.table[vBase + h]!
          if (w >= 0 && visited[w] === 0) {
            hasExit = true
            break
          }
        }
        if (!hasExit) continue
      }
      visited[v] = 1
      cells.push(v)
      facets.push(g)
      if (dfs(v)) return true
      cells.pop()
      facets.pop()
      visited[v] = 0
    }
    return false
  }
  if (!dfs(0)) {
    throw new Error(`systolic: failed to find contiguous ${targetLen}-cell path in B_${ball.radius}`)
  }
  return { cells, facets }
}

export function runKahnAndSystolic3434(ball: Ball3434): KahnSystolicResult {
  // Deterministic input stream x[0..31]
  const inputs: number[] = Array.from({ length: 32 }, (_, t) => ((t * 7 + 3) % 11) - 5)

  // Analytical target: y[t] = sum_{k=0}^t (2 * x[k] + (k > 0 ? x[k-1] : 0))
  const expected: number[] = []
  let acc = 0
  for (let t = 0; t < inputs.length; t++) {
    const prev = t > 0 ? inputs[t - 1]! : 0
    acc += 2 * inputs[t]! + prev
    expected.push(acc)
  }

  // Kahn Process Network logically hosted on 5 {3,4,3,4} cells around origin 0:
  // cell 0 (Split) -> s_0 (Scale x2) & s_1 (Delay1 init=0) -> s_2 (MergeAdd) -> s_3 (PrefixAcc)
  const runKpn = (actorOrder: readonly number[]): number[] => {
    const qIn = [...inputs]
    const qToScale: number[] = []
    const qToDelay: number[] = []
    const qScaleOut: number[] = []
    const qDelayOut: number[] = [0] // 1-token initial delay
    const qMerged: number[] = []
    const qOut: number[] = []
    let runningSum = 0

    const actors: (() => boolean)[] = [
      // Actor 0 at cell 0: Split
      () => {
        if (qIn.length === 0) return false
        const v = qIn.shift()!
        qToScale.push(v)
        qToDelay.push(v)
        return true
      },
      // Actor 1 at cell table[0,0]: Scale x2
      () => {
        if (qToScale.length === 0) return false
        qScaleOut.push(2 * qToScale.shift()!)
        return true
      },
      // Actor 2 at cell table[0,1]: Delay1
      () => {
        if (qToDelay.length === 0) return false
        qDelayOut.push(qToDelay.shift()!)
        return true
      },
      // Actor 3 at cell table[0,2]: MergeAdd
      () => {
        if (qScaleOut.length === 0 || qDelayOut.length === 0) return false
        qMerged.push(qScaleOut.shift()! + qDelayOut.shift()!)
        return true
      },
      // Actor 4 at cell table[0,3]: PrefixAccumulator
      () => {
        if (qMerged.length === 0) return false
        runningSum += qMerged.shift()!
        qOut.push(runningSum)
        return true
      },
    ]

    let progress = true
    while (progress) {
      progress = false
      for (const aIdx of actorOrder) {
        if (actors[aIdx]!()) progress = true
      }
    }
    return qOut
  }

  const outFwd = runKpn([0, 1, 2, 3, 4])
  const outRev = runKpn([4, 3, 2, 1, 0])
  const outAlt = runKpn([3, 1, 4, 0, 2])

  const kahnSchedulesIdentical =
    outFwd.length === outRev.length &&
    outFwd.length === outAlt.length &&
    outFwd.every((v, i) => v === outRev[i] && v === outAlt[i])
  const kahnMatchesAnalytical =
    outFwd.length === expected.length && outFwd.every((v, i) => v === expected[i])

  // 24-Tap Edge-Local Kung-Leiserson Systolic FIR routed along a genuine contiguous 24-cell
  // simple path in {3,4,3,4} B_2 (every hop peCells[k-1] -> peCells[k] is a real Coxeter facet edge;
  // zero global broadcast or reduction bus — x travels at 1 hop/2 ticks, partial sums y at 1 hop/tick).
  const { cells: peCells, facets: peFacets } = findContiguousPath3434(ball, 24)
  let systolicPathEdgesVerified = peCells.length === 24 && new Set(peCells).size === 24
  for (let k = 0; k < 23; k++) {
    if (ball.table[peCells[k]! * 24 + peFacets[k]!] !== peCells[k + 1]) {
      systolicPathEdgesVerified = false
    }
  }

  const weights = peCells.map((_, k) => ((k * 5 + 1) % 7) - 3)
  let xReg = new Int32Array(ball.cells)
  let xMid = new Int32Array(ball.cells)
  let yReg = new Int32Array(ball.cells)
  let nextXReg = new Int32Array(ball.cells)
  let nextXMid = new Int32Array(ball.cells)
  let nextYReg = new Int32Array(ball.cells)

  const systolicOut: number[] = []
  const totalTicks = inputs.length + 23
  for (let t = 0; t < totalTicks; t++) {
    const c0 = peCells[0]!
    const x0 = t < inputs.length ? inputs[t]! : 0
    nextXReg[c0] = x0
    nextXMid[c0] = xReg[c0]!
    nextYReg[c0] = weights[0]! * x0

    for (let k = 1; k < 24; k++) {
      const prevCell = peCells[k - 1]!
      const curCell = ball.table[prevCell * 24 + peFacets[k - 1]!]!
      const xIn = xMid[prevCell]!
      nextXReg[curCell] = xIn
      nextXMid[curCell] = xReg[curCell]!
      nextYReg[curCell] = yReg[prevCell]! + weights[k]! * xIn
    }

    const tx = xReg; xReg = nextXReg; nextXReg = tx
    const tm = xMid; xMid = nextXMid; nextXMid = tm
    const ty = yReg; yReg = nextYReg; nextYReg = ty

    if (t >= 23) {
      systolicOut.push(yReg[peCells[23]!]!)
    }
  }

  let systolic24Exact = systolicPathEdgesVerified && systolicOut.length === inputs.length
  for (let tau = 0; tau < inputs.length; tau++) {
    let ref = 0
    for (let k = 0; k < 24; k++) {
      if (tau - k >= 0) ref += weights[k]! * inputs[tau - k]!
    }
    if (systolicOut[tau] !== ref) systolic24Exact = false
  }

  return {
    kahnSchedulesIdentical,
    kahnMatchesAnalytical,
    systolic24Exact,
    systolicPathEdgesVerified,
    streamLength: inputs.length,
  }
}

// =================================================================================================
// 5. MODEL 5: GREENBERG-HASTINGS EXCITABLE MEDIA & SOLITON BOX-BALL (rows 125, 126)
// =================================================================================================

export interface ExcitableSolitonResult {
  readonly ghPathLength: number
  readonly bfsPathLength: number
  readonly ghDetourVerified: boolean
  readonly ghRefractoryNotGateExact: boolean
  readonly bbsConservedAllSteps: boolean
  readonly bbsPhaseShiftExact: boolean
  readonly bbsTimeReversibleExact: boolean
}

export function runExcitableAndSoliton3434(ball: Ball3434): ExcitableSolitonResult {
  // Part A: Greenberg-Hastings 3-state {-1, 0, +1} excitable maze solver on {3,4,3,4} B_2
  // Pick src = s_0, dst = s_8; block origin 0 and direct commuting bridge s_0 s_8 -> forces length-4 detour
  const src = ball.table[0 * 24 + 0]!
  const dst = ball.table[0 * 24 + 8]!
  const bridge08 = ball.table[src * 24 + 8]!
  const blocked = new Uint8Array(ball.cells)
  blocked[0] = 1
  if (bridge08 >= 0) blocked[bridge08] = 1

  const state = new Int8Array(ball.cells) // 0=resting, +1=excited, -1=refractory
  const next = new Int8Array(ball.cells)
  const arrival = new Int32Array(ball.cells).fill(-1)
  state[src] = 1
  arrival[src] = 0

  for (let t = 1; t <= 12; t++) {
    for (let v = 0; v < ball.cells; v++) {
      if (blocked[v] === 1) {
        next[v] = 0
        continue
      }
      const cur = state[v]!
      if (cur === 1) {
        next[v] = -1
      } else if (cur === -1) {
        next[v] = 0
      } else {
        let excitedNb = false
        const base = v * 24
        for (let s = 0; s < 24; s++) {
          const w = ball.table[base + s]!
          if (w >= 0 && blocked[w] === 0 && state[w] === 1) {
            excitedNb = true
            break
          }
        }
        next[v] = excitedNb ? 1 : 0
        if (excitedNb && arrival[v] === -1) {
          arrival[v] = t
        }
      }
    }
    state.set(next)
  }

  // Backtrack shortest path from arrival times
  const ghPath: number[] = []
  if (arrival[dst]! >= 0) {
    let cur = dst
    ghPath.push(cur)
    while (cur !== src) {
      const targetT = arrival[cur]! - 1
      let found = -1
      const base = cur * 24
      for (let s = 0; s < 24; s++) {
        const w = ball.table[base + s]!
        if (w >= 0 && blocked[w] === 0 && arrival[w] === targetT) {
          found = w
          break
        }
      }
      if (found < 0) break
      cur = found
      ghPath.push(cur)
    }
  }
  const ghPathLength = ghPath[ghPath.length - 1] === src ? ghPath.length - 1 : -1

  // Independent BFS distance on B_2 \ blocked
  const bfsDist = new Int32Array(ball.cells).fill(-1)
  const q: number[] = [src]
  bfsDist[src] = 0
  for (let head = 0; head < q.length; head++) {
    const u = q[head]!
    const d = bfsDist[u]!
    const base = u * 24
    for (let s = 0; s < 24; s++) {
      const w = ball.table[base + s]!
      if (w >= 0 && blocked[w] === 0 && bfsDist[w] === -1) {
        bfsDist[w] = d + 1
        q.push(w)
      }
    }
  }
  const bfsPathLength = bfsDist[dst]!
  const ghDetourVerified = ghPathLength === bfsPathLength && ghPathLength === 4

  // Live Greenberg-Hastings clocked refractory-tail NOT gate ON the actual 481-cell {3,4,3,4} B_2 ball:
  // Carve a 6-cell T-junction corridor using real Coxeter facet edges (all other 475 cells blocked):
  //   probeIn (s_0 s_{opp(0)}) -- probeCell (s_0) -- junction (0) -- outCell (s_2) -- out2 (s_2 s_{opp(2)})
  //                                                      |
  //                                                  inhibCell (s_1)
  // In isotropic threshold-1 GH this acts as a clocked refractory-tail NOT gate:
  //   - inhibit = false (0): probe enters at t=0, passes junction at t=2 (+1), arrives at out2 at clock t=4 (+1 -> output 1).
  //   - inhibit = true  (1): inhibitor enters at t=0, excites junction at t=1, leaving junction refractory (-1) at t=2
  //     to annihilate the arriving probe wave head-on; at clock t=4 out2 is -1 !== +1 (output 0).
  const junction = 0
  const probeCell = ball.table[0 * 24 + 0]!
  const inhibCell = ball.table[0 * 24 + 1]!
  const outCell = ball.table[0 * 24 + 2]!
  const probeIn = ball.table[probeCell * 24 + OPP24[0]!]!
  const out2 = ball.table[outCell * 24 + OPP24[2]!]!
  const corridor = [probeIn, probeCell, junction, inhibCell, outCell, out2]
  const notBlocked = new Uint8Array(ball.cells).fill(1)
  for (const c of corridor) notBlocked[c] = 0

  let corridorEdges = 0
  for (const u of corridor) {
    const base = u * 24
    for (let s = 0; s < 24; s++) {
      const w = ball.table[base + s]!
      if (w >= 0 && notBlocked[w] === 0 && u < w) corridorEdges++
    }
  }
  const corridorValid =
    corridor.every(c => c >= 0) && new Set(corridor).size === 6 && corridorEdges === 5

  const runLiveGhNotGate = (inhibit: boolean): {
    readonly outAtClock4: boolean
    readonly junctionAt2: number
    readonly resetAt6: boolean
  } => {
    const st = new Int8Array(ball.cells)
    const nx = new Int8Array(ball.cells)
    st[probeIn] = 1
    if (inhibit) st[inhibCell] = 1
    let junctionAt2 = 0
    let outAtClock4 = false
    for (let t = 1; t <= 6; t++) {
      for (let v = 0; v < ball.cells; v++) {
        if (notBlocked[v] === 1) {
          nx[v] = 0
          continue
        }
        const cur = st[v]!
        if (cur === 1) nx[v] = -1
        else if (cur === -1) nx[v] = 0
        else {
          let excitedNb = false
          const base = v * 24
          for (let s = 0; s < 24; s++) {
            const w = ball.table[base + s]!
            if (w >= 0 && notBlocked[w] === 0 && st[w] === 1) {
              excitedNb = true
              break
            }
          }
          nx[v] = excitedNb ? 1 : 0
        }
      }
      st.set(nx)
      if (t === 2) junctionAt2 = st[junction]!
      if (t === 4) outAtClock4 = st[out2] === 1
    }
    let resetAt6 = true
    for (let v = 0; v < ball.cells; v++) {
      if (st[v] !== 0) {
        resetAt6 = false
        break
      }
    }
    return { outAtClock4, junctionAt2, resetAt6 }
  }

  const not0 = runLiveGhNotGate(false)
  const not1 = runLiveGhNotGate(true)
  const ghRefractoryNotGateExact =
    corridorValid &&
    not0.junctionAt2 === 1 &&
    not0.outAtClock4 === true &&
    not0.resetAt6 &&
    not1.junctionAt2 === -1 &&
    not1.outAtClock4 === false &&
    not1.resetAt6

  // Part B: Takahashi-Satsuma Reversible Soliton Box-Ball System along a 44-cell {3,4,3,4} geodesic ray
  // Ray: alternating antipodal facets (a = 0, b = OPP24[0] = 3) -> infinite order, distinct cells!
  const rayLen = 44
  const rayTiles: number[] = [0]
  let curTile = 0
  for (let k = 0; k < rayLen - 1; k++) {
    const facet = k % 2 === 0 ? 0 : OPP24[0]!
    curTile = ball.tiling.neighbor(curTile, facet)
    rayTiles.push(curTile)
  }
  const rayDistinct = new Set(rayTiles).size === rayLen

  const bbsStep = (boxes: Uint8Array): Uint8Array => {
    const out = new Uint8Array(boxes.length)
    let carrier = 0
    for (let i = 0; i < boxes.length; i++) {
      if (boxes[i] === 1) {
        carrier++
        out[i] = 0
      } else if (carrier > 0) {
        out[i] = 1
        carrier--
      }
    }
    return out
  }

  const initBoxes = new Uint8Array(rayLen)
  // Fast soliton L1 = 3 at [2, 3, 4], slow soliton L2 = 1 at [10]
  initBoxes[2] = 1
  initBoxes[3] = 1
  initBoxes[4] = 1
  initBoxes[10] = 1
  const countBalls = (a: Uint8Array): number => a.reduce((s, v) => s + v, 0)

  let bbs = Uint8Array.from(initBoxes)
  let bbsConservedAllSteps = rayDistinct && countBalls(bbs) === 4
  const stepsT = 8
  for (let t = 0; t < stepsT; t++) {
    bbs = bbsStep(bbs)
    if (countBalls(bbs) !== 4) bbsConservedAllSteps = false
  }

  // Exact phase shift check: fast soliton (2 + 3*8 + 2 = 28..30), slow soliton (10 + 1*8 - 2 = 16)
  const ones: number[] = []
  for (let i = 0; i < rayLen; i++) if (bbs[i] === 1) ones.push(i)
  const bbsPhaseShiftExact =
    ones.length === 4 && ones[0] === 16 && ones[1] === 28 && ones[2] === 29 && ones[3] === 30

  // Time reversibility: reverse ray, run stepsT carrier sweeps, reverse back -> exact initBoxes
  let rev = Uint8Array.from(bbs).reverse()
  for (let t = 0; t < stepsT; t++) rev = bbsStep(rev)
  rev.reverse()
  const bbsTimeReversibleExact = rev.every((v, i) => v === initBoxes[i])

  return {
    ghPathLength,
    bfsPathLength,
    ghDetourVerified,
    ghRefractoryNotGateExact,
    bbsConservedAllSteps,
    bbsPhaseShiftExact,
    bbsTimeReversibleExact,
  }
}

// =================================================================================================
// 6. MODEL 6: TROPICAL (MIN-PLUS) & KLEENE SEMIRING COMPUTING (rows 182, 183)
// =================================================================================================

const TROP_INF = 1_000_000_000

const tAdd = (a: number, b: number): number => (a < b ? a : b)
const tMul = (a: number, b: number): number =>
  a >= TROP_INF || b >= TROP_INF ? TROP_INF : a + b

export interface TropicalSemiringResult {
  readonly semiringAxiomsExact: boolean
  readonly unweightedBfsMismatches: number
  readonly weightedViterbiCost: number
  readonly dijkstraCost: number
  readonly viterbiIterations: number
  readonly viterbiAllCellsMismatches: number
  readonly weightedViterbiExact: boolean
}

export function runTropicalSemiring3434(ball: Ball3434): TropicalSemiringResult {
  // 1. Verify tropical semiring laws on representative elements including TROP_INF and 0
  const samples = [0, 1, 3, 7, -2, TROP_INF]
  let semiringAxiomsExact = true
  for (const a of samples) {
    if (tAdd(a, TROP_INF) !== a || tMul(a, 0) !== a || tAdd(a, a) !== a) {
      semiringAxiomsExact = false
    }
    for (const b of samples) {
      if (tAdd(a, b) !== tAdd(b, a) || tMul(a, b) !== tMul(b, a)) semiringAxiomsExact = false
      for (const c of samples) {
        if (tAdd(tAdd(a, b), c) !== tAdd(a, tAdd(b, c))) semiringAxiomsExact = false
        if (tMul(tMul(a, b), c) !== tMul(a, tMul(b, c))) semiringAxiomsExact = false
        if (tMul(a, tAdd(b, c)) !== tAdd(tMul(a, b), tMul(a, c))) semiringAxiomsExact = false
      }
    }
  }

  // 2. Unweighted tropical Kleene closure d = A^* e_0 on {3,4,3,4} B_2 (481 cells)
  const dTrop = new Int32Array(ball.cells).fill(TROP_INF)
  dTrop[0] = 0
  for (let iter = 0; iter < ball.radius + 1; iter++) {
    const next = Int32Array.from(dTrop)
    for (let u = 0; u < ball.cells; u++) {
      const du = dTrop[u]!
      if (du >= TROP_INF) continue
      const base = u * 24
      for (let s = 0; s < 24; s++) {
        const v = ball.table[base + s]!
        if (v >= 0) {
          next[v] = tAdd(next[v]!, tMul(du, 1))
        }
      }
    }
    dTrop.set(next)
  }

  let unweightedBfsMismatches = 0
  for (let i = 0; i < ball.cells; i++) {
    if (dTrop[i] !== ball.distance[i]) unweightedBfsMismatches++
  }

  // 3. Weighted Viterbi / tropical Bellman-Ford relaxation iterated until exact fixed-point
  //    convergence (changed === false, bounded by |V| - 1), verified against independent Dijkstra
  const edgeWeight = (u: number, v: number): number => {
    const lo = u < v ? u : v
    const hi = u < v ? v : u
    return 1 + ((lo * 17 + hi * 31 + 5) % 9)
  }
  const src = ball.table[0 * 24 + 0]!
  const dst = ball.table[ball.table[0 * 24 + 12]! * 24 + 7]! // shell-2 target
  const vCost = new Int32Array(ball.cells).fill(TROP_INF)
  vCost[src] = 0
  let viterbiIterations = 0
  let changed = true
  for (let iter = 0; iter < ball.cells - 1 && changed; iter++) {
    changed = false
    viterbiIterations++
    const next = Int32Array.from(vCost)
    for (let u = 0; u < ball.cells; u++) {
      const du = vCost[u]!
      if (du >= TROP_INF) continue
      const base = u * 24
      for (let s = 0; s < 24; s++) {
        const v = ball.table[base + s]!
        if (v >= 0) {
          const cand = tAdd(next[v]!, tMul(du, edgeWeight(u, v)))
          if (cand < next[v]!) {
            next[v] = cand
            changed = true
          }
        }
      }
    }
    vCost.set(next)
  }

  // Independent Dijkstra reference
  const dDist = new Int32Array(ball.cells).fill(TROP_INF)
  const visited = new Uint8Array(ball.cells)
  dDist[src] = 0
  for (let step = 0; step < ball.cells; step++) {
    let best = -1
    let bestD = TROP_INF
    for (let i = 0; i < ball.cells; i++) {
      if (visited[i] === 0 && dDist[i]! < bestD) {
        bestD = dDist[i]!
        best = i
      }
    }
    if (best < 0) break
    visited[best] = 1
    const base = best * 24
    for (let s = 0; s < 24; s++) {
      const v = ball.table[base + s]!
      if (v >= 0 && visited[v] === 0) {
        const cand = bestD + edgeWeight(best, v)
        if (cand < dDist[v]!) dDist[v] = cand
      }
    }
  }

  let viterbiAllCellsMismatches = 0
  for (let i = 0; i < ball.cells; i++) {
    if (vCost[i] !== dDist[i]) viterbiAllCellsMismatches++
  }

  return {
    semiringAxiomsExact,
    unweightedBfsMismatches,
    weightedViterbiCost: vCost[dst]!,
    dijkstraCost: dDist[dst]!,
    viterbiIterations,
    viterbiAllCellsMismatches,
    weightedViterbiExact:
      viterbiAllCellsMismatches === 0 && vCost[dst] === dDist[dst] && dDist[dst]! < TROP_INF,
  }
}

// =================================================================================================
// 7. MODEL 7: BARRINGTON S_5 GROUP-THEORETIC BRANCHING PROGRAMS (row 181)
// =================================================================================================

export type Perm5 = readonly [number, number, number, number, number]

export const ID5: Perm5 = [0, 1, 2, 3, 4]
const SIGMA5: Perm5 = [1, 2, 3, 4, 0] // 5-cycle (0 1 2 3 4)
const TAU5: Perm5 = [1, 3, 0, 4, 2] // 5-cycle (0 1 3 4 2)

export function comp5(a: Perm5, b: Perm5): Perm5 {
  // (a o b)(x) = a(b(x))
  return [a[b[0]]!, a[b[1]]!, a[b[2]]!, a[b[3]]!, a[b[4]]!]
}

export function inv5(a: Perm5): Perm5 {
  const out: [number, number, number, number, number] = [0, 0, 0, 0, 0]
  for (let i = 0; i < 5; i++) out[a[i]!] = i
  return out
}

export function eq5(a: Perm5, b: Perm5): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3] && a[4] === b[4]
}

const COMM_BASE5: Perm5 = comp5(comp5(SIGMA5, TAU5), comp5(inv5(SIGMA5), inv5(TAU5)))

function cycleOrder5(p: Perm5): number[] {
  const seq: number[] = [0]
  let cur = p[0]!
  while (cur !== 0 && seq.length < 5) {
    seq.push(cur)
    cur = p[cur]!
  }
  return seq
}

// Find rho in S_5 such that rho o src o rho^-1 = dst (for any two 5-cycles)
function conjugate5Cycle(src: Perm5, dst: Perm5): Perm5 {
  const sCyc = cycleOrder5(src)
  const dCyc = cycleOrder5(dst)
  if (sCyc.length !== 5 || dCyc.length !== 5) {
    throw new Error('barrington: expected 5-cycle')
  }
  const rho: [number, number, number, number, number] = [0, 0, 0, 0, 0]
  for (let i = 0; i < 5; i++) {
    rho[sCyc[i]!] = dCyc[i]!
  }
  return rho
}

export type BoolFormula =
  | { readonly op: 'var'; readonly idx: number }
  | { readonly op: 'not'; readonly child: BoolFormula }
  | { readonly op: 'and'; readonly left: BoolFormula; readonly right: BoolFormula }
  | { readonly op: 'or'; readonly left: BoolFormula; readonly right: BoolFormula }
  | { readonly op: 'xor'; readonly left: BoolFormula; readonly right: BoolFormula }

export interface BarringtonInst {
  readonly varIdx: number
  readonly if0: Perm5
  readonly if1: Perm5
}

export function compileBarrington(formula: BoolFormula, target: Perm5 = SIGMA5): BarringtonInst[] {
  switch (formula.op) {
    case 'var':
      return [{ varIdx: formula.idx, if0: ID5, if1: target }]
    case 'not': {
      const sub = compileBarrington(formula.child, inv5(target))
      const last = sub[sub.length - 1]!
      sub[sub.length - 1] = {
        varIdx: last.varIdx,
        if0: comp5(last.if0, target),
        if1: comp5(last.if1, target),
      }
      return sub
    }
    case 'and': {
      const rho = conjugate5Cycle(COMM_BASE5, target)
      const rhoInv = inv5(rho)
      const a = comp5(rho, comp5(SIGMA5, rhoInv))
      const b = comp5(rho, comp5(TAU5, rhoInv))
      return [
        ...compileBarrington(formula.left, a),
        ...compileBarrington(formula.right, b),
        ...compileBarrington(formula.left, inv5(a)),
        ...compileBarrington(formula.right, inv5(b)),
      ]
    }
    case 'or':
      return compileBarrington(
        {
          op: 'not',
          child: {
            op: 'and',
            left: { op: 'not', child: formula.left },
            right: { op: 'not', child: formula.right },
          },
        },
        target,
      )
    case 'xor':
      return compileBarrington(
        {
          op: 'or',
          left: { op: 'and', left: formula.left, right: { op: 'not', child: formula.right } },
          right: { op: 'and', left: { op: 'not', child: formula.left }, right: formula.right },
        },
        target,
      )
  }
}

// Execute Barrington program on a 5-slot {3,4,3,4} dock register (zero garbage bits!)
export function execBarrington(program: readonly BarringtonInst[], bits: readonly boolean[]): Perm5 {
  let state: Perm5 = ID5
  for (let i = program.length - 1; i >= 0; i--) {
    const inst = program[i]!
    const p = bits[inst.varIdx] ? inst.if1 : inst.if0
    state = comp5(p, state)
  }
  return state
}

export function execBarringtonInverse(
  program: readonly BarringtonInst[],
  bits: readonly boolean[],
  fromState: Perm5,
): Perm5 {
  let state = fromState
  for (let i = 0; i < program.length; i++) {
    const inst = program[i]!
    const p = bits[inst.varIdx] ? inst.if1 : inst.if0
    state = comp5(inv5(p), state)
  }
  return state
}

export interface BarringtonSuiteResult {
  readonly totalTruthTableCases: number
  readonly passedCases: number
  readonly allZeroGarbageReversible: boolean
  readonly maj3ProgramLength: number
}

export function runBarringtonBenchmark(): BarringtonSuiteResult {
  const v0: BoolFormula = { op: 'var', idx: 0 }
  const v1: BoolFormula = { op: 'var', idx: 1 }
  const v2: BoolFormula = { op: 'var', idx: 2 }

  const maj3: BoolFormula = {
    op: 'or',
    left: { op: 'and', left: v0, right: v1 },
    right: {
      op: 'or',
      left: { op: 'and', left: v0, right: v2 },
      right: { op: 'and', left: v1, right: v2 },
    },
  }

  const cases: {
    readonly arity: number
    readonly formula: BoolFormula
    readonly ref: (b: readonly boolean[]) => boolean
  }[] = [
    { arity: 1, formula: { op: 'not', child: v0 }, ref: b => !b[0] },
    { arity: 2, formula: { op: 'and', left: v0, right: v1 }, ref: b => Boolean(b[0] && b[1]) },
    { arity: 2, formula: { op: 'or', left: v0, right: v1 }, ref: b => Boolean(b[0] || b[1]) },
    { arity: 2, formula: { op: 'xor', left: v0, right: v1 }, ref: b => b[0] !== b[1] },
    {
      arity: 3,
      formula: maj3,
      ref: b => (b[0] ? 1 : 0) + (b[1] ? 1 : 0) + (b[2] ? 1 : 0) >= 2,
    },
  ]

  let totalTruthTableCases = 0
  let passedCases = 0
  let allZeroGarbageReversible = true
  let maj3ProgramLength = 0

  for (const c of cases) {
    const prog = compileBarrington(c.formula, SIGMA5)
    if (c.arity === 3) maj3ProgramLength = prog.length
    const nComb = 1 << c.arity
    for (let mask = 0; mask < nComb; mask++) {
      totalTruthTableCases++
      const bits = Array.from({ length: c.arity }, (_, k) => ((mask >> k) & 1) === 1)
      const out = execBarrington(prog, bits)
      const expected = c.ref(bits) ? SIGMA5 : ID5
      if (eq5(out, expected)) passedCases++
      const invBack = execBarringtonInverse(prog, bits, out)
      if (!eq5(invBack, ID5)) allZeroGarbageReversible = false
    }
  }

  return { totalTruthTableCases, passedCases, allZeroGarbageReversible, maj3ProgramLength }
}

// =================================================================================================
// 8. MODEL 8: OPEN-BALL FADING-MEMORY RESERVOIR VS CLOSED-BOX REVERSIBLE CONTROL (rows 72,79,80,89)
// =================================================================================================

function solveLinearSystem(A: readonly Float64Array[], b: Float64Array): Float64Array {
  const n = b.length
  const M = A.map((row, i) => {
    const ext = new Float64Array(n + 1)
    ext.set(row)
    ext[n] = b[i]!
    return ext
  })
  for (let col = 0; col < n; col++) {
    let piv = col
    let best = Math.abs(M[col]![col]!)
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r]![col]!)
      if (v > best) {
        best = v
        piv = r
      }
    }
    if (piv !== col) {
      const tmp = M[col]!
      M[col] = M[piv]!
      M[piv] = tmp
    }
    const pRow = M[col]!
    const diag = pRow[col]!
    for (let c = col; c <= n; c++) pRow[c] = pRow[c]! / diag
    for (let r = 0; r < n; r++) {
      if (r === col) continue
      const row = M[r]!
      const factor = row[col]!
      if (factor === 0) continue
      for (let c = col; c <= n; c++) row[c] = row[c]! - factor * pRow[c]!
    }
  }
  const x = new Float64Array(n)
  for (let i = 0; i < n; i++) x[i] = M[i]![n]!
  return x
}

function fitRidgeReadout(
  features: readonly Float64Array[],
  targets: readonly number[],
  lambda: number,
): Float64Array {
  const d = features[0]!.length
  const xtx = Array.from({ length: d }, () => new Float64Array(d))
  const xty = new Float64Array(d)
  for (let t = 0; t < features.length; t++) {
    const f = features[t]!
    const y = targets[t]!
    for (let i = 0; i < d; i++) {
      const fi = f[i]!
      xty[i] = xty[i]! + fi * y
      const row = xtx[i]!
      for (let j = i; j < d; j++) {
        row[j] = row[j]! + fi * f[j]!
      }
    }
  }
  for (let i = 0; i < d; i++) {
    xtx[i]![i] = xtx[i]![i]! + lambda
    for (let j = 0; j < i; j++) xtx[i]![j] = xtx[j]![i]!
  }
  return solveLinearSystem(xtx, xty)
}

export interface ReservoirBenchmarkResult {
  readonly ridgeLambda: number
  readonly openEchoStateDiff: number
  readonly closedReflectEchoStateDiff: number
  readonly closedLeapfrogEchoStateDiff: number
  readonly openDelayedXorAcc: number
  readonly openParity3Acc: number
  readonly closedReflectDelayedXorAcc: number
  readonly closedReflectParity3Acc: number
  readonly closedLeapfrogDelayedXorAcc: number
  readonly closedLeapfrogParity3Acc: number
  readonly fadingMemorySeparated: boolean
}

export function runReservoirBenchmark(ball: Ball3434): ReservoirBenchmarkResult {
  const rng = createDeterministicRng(20261128)
  const totalT = 460
  const washout = 60
  const trainEnd = 310
  const ridgeLambda = 1e-4
  const u = Array.from({ length: totalT }, () => (rng.nextInt(2) === 0 ? -1 : 1))

  // Shared input coupling weights & ternary symmetry-breaking biases on the EXACT SAME 481-cell B_2 graph
  const wIn = new Float64Array(ball.cells)
  const bias = new Float64Array(ball.cells)
  wIn[0] = 1.0
  for (let v = 1; v < ball.cells; v++) {
    if (ball.distance[v] === 1) {
      const r = D4_ROOTS[v - 1]!
      wIn[v] = 0.7 * r[0] + 0.45 * r[1] - 0.35 * r[2] + 0.25 * r[3]
    } else {
      wIn[v] = ((v * 13) % 7 === 0 ? 0.2 : 0) * ((v & 1) === 0 ? 1 : -1)
    }
    bias[v] = 0.42 * (((v * 5 + 1) % 3) - 1)
  }

  // Primary confound-free head-to-head comparison on identical 481-cell {3,4,3,4} B_2, identical
  // update equation next[v] = tanh(1.55 * meanNbr + 0.28 * cur[v] + 0.95 * wIn[v] * u + bias[v]),
  // identical 49 readout taps, and identical ridge lambda = 1e-4.
  // ONLY ONE VARIABLE CHANGES:
  //   - Arm 1 (Open-ball): missing boundary neighbors (w === -1) absorb to 0 (open hyperbolic sink).
  //   - Arm 2 (Closed-reflecting): missing boundary neighbors (w === -1) reflect to cur[v].
  const stepReservoir = (
    cur: Float64Array,
    inputVal: number,
    reflectBoundary: boolean,
  ): Float64Array => {
    const next = new Float64Array(ball.cells)
    for (let v = 0; v < ball.cells; v++) {
      let nbSum = 0
      const base = v * 24
      const cv = cur[v]!
      for (let s = 0; s < 24; s++) {
        const w = ball.table[base + s]!
        if (w >= 0) nbSum += cur[w]!
        else if (reflectBoundary) nbSum += cv
      }
      const z = 1.55 * (nbSum / 24) + 0.28 * cv + 0.95 * wIn[v]! * inputVal + bias[v]!
      next[v] = Math.tanh(z)
    }
    return next
  }

  // Arm 3 (clearly labeled 3rd arm): strictly reversible 2nd-order symplectic leapfrog on the SAME
  // 481-cell B_2 graph, SAME wIn/bias, SAME 49 readout taps, and SAME lambda = 1e-4.
  const wrapSym = (x: number): number => {
    let r = (((x + 1) % 2) + 2) % 2 - 1
    if (r >= 1) r -= 2
    return r
  }
  const stepClosedLeapfrog = (
    cur: Float64Array,
    prev: Float64Array,
    inputVal: number,
  ): { readonly next: Float64Array; readonly prevNext: Float64Array } => {
    const next = new Float64Array(ball.cells)
    for (let v = 0; v < ball.cells; v++) {
      let nbSum = 0
      const base = v * 24
      const cv = cur[v]!
      for (let s = 0; s < 24; s++) {
        const w = ball.table[base + s]!
        nbSum += w >= 0 ? cur[w]! : cv
      }
      const drive = 1.55 * (nbSum / 24) + 0.28 * cv + 0.95 * wIn[v]! * inputVal + bias[v]!
      next[v] = wrapSym(-prev[v]! + Math.tanh(drive))
    }
    return { next, prevNext: Float64Array.from(cur) }
  }

  // Identical 49 readout taps (origin + 24 shell-1 + 24 shell-2) + bias 1 for ALL three arms
  const taps = Array.from({ length: 49 }, (_, i) => i)
  const extractFeatures = (s: Float64Array): Float64Array => {
    const f = new Float64Array(taps.length + 1)
    for (let i = 0; i < taps.length; i++) f[i] = s[taps[i]!]!
    f[taps.length] = 1
    return f
  }

  // Echo-state fading-memory test: identical initial state A (zeros) vs state B (perturbed) across arms
  let openA = new Float64Array(ball.cells)
  let openB = new Float64Array(ball.cells)
  let reflA = new Float64Array(ball.cells)
  let reflB = new Float64Array(ball.cells)
  let leapCurA = new Float64Array(ball.cells)
  let leapPrevA = new Float64Array(ball.cells)
  let leapCurB = new Float64Array(ball.cells)
  let leapPrevB = new Float64Array(ball.cells)
  for (let i = 0; i < ball.cells; i++) {
    const pert = i % 2 === 0 ? 0.85 : -0.75
    openB[i] = pert
    reflB[i] = pert
    leapCurB[i] = pert
    leapPrevB[i] = i % 3 === 0 ? -0.45 : 0.35
  }

  const openFeatTrain: Float64Array[] = []
  const openFeatTestB: Float64Array[] = []
  const reflFeatTrain: Float64Array[] = []
  const reflFeatTestB: Float64Array[] = []
  const leapFeatTrain: Float64Array[] = []
  const leapFeatTestB: Float64Array[] = []
  const yXorTrain: number[] = []
  const yXorTest: number[] = []
  const yParTrain: number[] = []
  const yParTest: number[] = []

  for (let t = 0; t < totalT; t++) {
    const inp = u[t]!
    openA = stepReservoir(openA, inp, false)
    openB = stepReservoir(openB, inp, false)
    reflA = stepReservoir(reflA, inp, true)
    reflB = stepReservoir(reflB, inp, true)

    const lA = stepClosedLeapfrog(leapCurA, leapPrevA, inp)
    leapCurA = lA.next
    leapPrevA = lA.prevNext
    const lB = stepClosedLeapfrog(leapCurB, leapPrevB, inp)
    leapCurB = lB.next
    leapPrevB = lB.prevNext

    if (t >= washout && t < trainEnd) {
      openFeatTrain.push(extractFeatures(openA))
      reflFeatTrain.push(extractFeatures(reflA))
      leapFeatTrain.push(extractFeatures(leapCurA))
      yXorTrain.push(u[t - 1]! * u[t - 2]!)
      yParTrain.push(u[t]! * u[t - 1]! * u[t - 2]!)
    } else if (t >= trainEnd) {
      // Evaluate from the DIFFERENT initial state B on identical readout taps!
      openFeatTestB.push(extractFeatures(openB))
      reflFeatTestB.push(extractFeatures(reflB))
      leapFeatTestB.push(extractFeatures(leapCurB))
      yXorTest.push(u[t - 1]! * u[t - 2]!)
      yParTest.push(u[t]! * u[t - 1]! * u[t - 2]!)
    }
  }

  let openEchoStateDiff = 0
  let closedReflectEchoStateDiff = 0
  let closedLeapfrogEchoStateDiff = 0
  for (let i = 0; i < ball.cells; i++) {
    const dO = Math.abs(openA[i]! - openB[i]!)
    const dR = Math.abs(reflA[i]! - reflB[i]!)
    const dL = Math.abs(leapCurA[i]! - leapCurB[i]!)
    if (dO > openEchoStateDiff) openEchoStateDiff = dO
    if (dR > closedReflectEchoStateDiff) closedReflectEchoStateDiff = dR
    if (dL > closedLeapfrogEchoStateDiff) closedLeapfrogEchoStateDiff = dL
  }

  const evalAcc = (w: Float64Array, feats: readonly Float64Array[], targets: readonly number[]): number => {
    let ok = 0
    for (let i = 0; i < feats.length; i++) {
      const f = feats[i]!
      let pred = 0
      for (let j = 0; j < w.length; j++) pred += w[j]! * f[j]!
      if ((pred >= 0 ? 1 : -1) === targets[i]) ok++
    }
    return ok / targets.length
  }

  const wOpenXor = fitRidgeReadout(openFeatTrain, yXorTrain, ridgeLambda)
  const wOpenPar = fitRidgeReadout(openFeatTrain, yParTrain, ridgeLambda)
  const wReflXor = fitRidgeReadout(reflFeatTrain, yXorTrain, ridgeLambda)
  const wReflPar = fitRidgeReadout(reflFeatTrain, yParTrain, ridgeLambda)
  const wLeapXor = fitRidgeReadout(leapFeatTrain, yXorTrain, ridgeLambda)
  const wLeapPar = fitRidgeReadout(leapFeatTrain, yParTrain, ridgeLambda)

  const openDelayedXorAcc = evalAcc(wOpenXor, openFeatTestB, yXorTest)
  const openParity3Acc = evalAcc(wOpenPar, openFeatTestB, yParTest)
  const closedReflectDelayedXorAcc = evalAcc(wReflXor, reflFeatTestB, yXorTest)
  const closedReflectParity3Acc = evalAcc(wReflPar, reflFeatTestB, yParTest)
  const closedLeapfrogDelayedXorAcc = evalAcc(wLeapXor, leapFeatTestB, yXorTest)
  const closedLeapfrogParity3Acc = evalAcc(wLeapPar, leapFeatTestB, yParTest)

  return {
    ridgeLambda,
    openEchoStateDiff,
    closedReflectEchoStateDiff,
    closedLeapfrogEchoStateDiff,
    openDelayedXorAcc,
    openParity3Acc,
    closedReflectDelayedXorAcc,
    closedReflectParity3Acc,
    closedLeapfrogDelayedXorAcc,
    closedLeapfrogParity3Acc,
    fadingMemorySeparated:
      openEchoStateDiff < 1e-10 &&
      closedReflectEchoStateDiff > 1.0 &&
      closedLeapfrogEchoStateDiff > 1.0 &&
      openDelayedXorAcc >= 0.95 &&
      openParity3Acc >= 0.95 &&
      closedReflectDelayedXorAcc < 0.75 &&
      closedReflectParity3Acc < 0.75 &&
      closedLeapfrogDelayedXorAcc < 0.75 &&
      closedLeapfrogParity3Acc < 0.75,
  }
}

// =================================================================================================
// 9. MODEL 9: REVERSIBLE Q2R SPIN-1 BLUME-CAPEL + OPEN-SINK ANNEALING (rows 88, 112, 122)
// =================================================================================================

export function q2rBlumeCapelMove(spin: number, h: number, J: number, delta: number): number {
  const jh = J * h
  if (jh === 0) return -spin // swaps +1 <-> -1, fixes 0
  if (jh === delta) return spin === 1 ? 0 : spin === 0 ? 1 : -1
  if (jh === -delta) return spin === -1 ? 0 : spin === 0 ? -1 : 1
  return spin
}

export interface Q2RAnnealResult {
  readonly microcanonicalMaxDeltaE: number
  readonly microcanonicalReversibleExact: boolean
  readonly microcanonicalMovedSpins: number
  readonly annealInitialEnergy: number
  readonly annealFinalEnergy: number
  readonly annealExportedEnergy: number
  readonly annealBalanceExact: boolean
  readonly annealCutFraction: number
}

export function runQ2RAndAnnealing3434(ball: Ball3434): Q2RAnnealResult {
  const J = 1
  const delta = 1

  const energyOf = (spins: Int8Array, coupling: number, crystal: number): number => {
    let edgeSum = 0
    let sqSum = 0
    for (let u = 0; u < ball.cells; u++) {
      const su = spins[u]!
      sqSum += su * su
      const base = u * 24
      for (let s = 0; s < 24; s++) {
        const v = ball.table[base + s]!
        if (v > u) edgeSum += su * spins[v]!
      }
    }
    return -coupling * edgeSum + crystal * sqSum
  }

  // Deterministic initial spin-1 configuration on B_2
  const initSpins = new Int8Array(ball.cells)
  for (let i = 0; i < ball.cells; i++) {
    const r = (i * 11 + 3) % 3
    initSpins[i] = r === 0 ? 1 : r === 1 ? -1 : 0
  }

  // Bipartite 2-coloring of {3,4,3,4}: parity = distance[v] & 1
  const parityGroups: [number[], number[]] = [[], []]
  for (let i = 0; i < ball.cells; i++) {
    parityGroups[ball.distance[i]! & 1]!.push(i)
  }

  const spins = Int8Array.from(initSpins)
  const e0 = energyOf(spins, J, delta)
  let maxDeltaE = 0
  let movedSpins = 0

  const sweepHalf = (group: readonly number[]): void => {
    const nextVals = new Int8Array(group.length)
    for (let idx = 0; idx < group.length; idx++) {
      const u = group[idx]!
      let h = 0
      const base = u * 24
      for (let s = 0; s < 24; s++) {
        const v = ball.table[base + s]!
        if (v >= 0) h += spins[v]!
      }
      const nv = q2rBlumeCapelMove(spins[u]!, h, J, delta)
      if (nv !== spins[u]) movedSpins++
      nextVals[idx] = nv
    }
    for (let idx = 0; idx < group.length; idx++) {
      spins[group[idx]!] = nextVals[idx]!
    }
  }

  const rounds = 20
  for (let r = 0; r < rounds; r++) {
    sweepHalf(parityGroups[0])
    maxDeltaE = Math.max(maxDeltaE, Math.abs(energyOf(spins, J, delta) - e0))
    sweepHalf(parityGroups[1])
    maxDeltaE = Math.max(maxDeltaE, Math.abs(energyOf(spins, J, delta) - e0))
  }

  // Reverse schedule: odd then even for `rounds` rounds -> exact initial configuration!
  for (let r = 0; r < rounds; r++) {
    sweepHalf(parityGroups[1])
    sweepHalf(parityGroups[0])
  }
  const microcanonicalReversibleExact = spins.every((v, i) => v === initSpins[i])

  // Open-Sink Energy-Export Annealing for antiferromagnetic Max-Cut on {3,4,3,4} B_2 (J = -1, Delta = 0)
  const afSpins = new Int8Array(ball.cells)
  for (let i = 0; i < ball.cells; i++) {
    afSpins[i] = ((i * 13 + 7) % 5) < 3 ? 1 : -1
  }
  const annealInitialEnergy = energyOf(afSpins, -1, 0)
  let annealExportedEnergy = 0

  for (let sweep = 0; sweep < 12; sweep++) {
    for (let u = 0; u < ball.cells; u++) {
      let h = 0
      const base = u * 24
      for (let s = 0; s < 24; s++) {
        const v = ball.table[base + s]!
        if (v >= 0) h += afSpins[v]!
      }
      const cur = afSpins[u]!
      // Antiferromagnetic energy contribution of spin u is +cur * h
      const curE = cur * h
      const flipE = -cur * h
      if (flipE < curE) {
        afSpins[u] = -cur
        annealExportedEnergy += curE - flipE
      }
    }
  }
  const annealFinalEnergy = energyOf(afSpins, -1, 0)
  let totalEdges = 0
  let cutEdges = 0
  for (let u = 0; u < ball.cells; u++) {
    const base = u * 24
    for (let s = 0; s < 24; s++) {
      const v = ball.table[base + s]!
      if (v > u) {
        totalEdges++
        if (afSpins[u] !== afSpins[v]) cutEdges++
      }
    }
  }

  return {
    microcanonicalMaxDeltaE: maxDeltaE,
    microcanonicalReversibleExact,
    microcanonicalMovedSpins: movedSpins,
    annealInitialEnergy,
    annealFinalEnergy,
    annealExportedEnergy,
    annealBalanceExact: annealInitialEnergy === annealFinalEnergy + annealExportedEnergy,
    annealCutFraction: cutEdges / totalEdges,
  }
}

// =================================================================================================
// 10. MODEL 10: HOLOGRAPHIC TENSOR-NETWORK CONTRACTION (0-1 PCA + [[24,1,8]]_3 HaPPY) (row 173)
// =================================================================================================

const mod3 = (x: number): number => ((x % 3) + 3) % 3

const LINES24: readonly (readonly [number, number])[] = (() => {
  const out: [number, number][] = []
  for (let i = 0; i < 24; i++) if (i < OPP24[i]!) out.push([i, OPP24[i]!])
  return out
})()

const FRAME_OF24: readonly number[] = D4_ROOTS.map(r => {
  const n0 = r[0] !== 0
  const n1 = r[1] !== 0
  const n2 = r[2] !== 0
  const n3 = r[3] !== 0
  return (n0 && n1) || (n2 && n3) ? 0 : (n0 && n2) || (n1 && n3) ? 1 : 2
})

interface GF3Row {
  readonly a: Uint32Array
  readonly b: Uint32Array
}

const gf3RowZero = (words: number): GF3Row => ({
  a: new Uint32Array(words),
  b: new Uint32Array(words),
})
const gf3RowClone = (r: GF3Row): GF3Row => ({
  a: Uint32Array.from(r.a),
  b: Uint32Array.from(r.b),
})
function gf3Get(r: GF3Row, col: number): number {
  const w = col >>> 5
  const bit = 1 << (col & 31)
  return (r.a[w]! & bit) !== 0 ? 1 : (r.b[w]! & bit) !== 0 ? 2 : 0
}
function gf3Set(r: GF3Row, col: number, val: number): void {
  const w = col >>> 5
  const bit = 1 << (col & 31)
  r.a[w] = r.a[w]! & ~bit
  r.b[w] = r.b[w]! & ~bit
  if (val === 1) r.a[w] = r.a[w]! | bit
  else if (val === 2) r.b[w] = r.b[w]! | bit
}
function gf3AddInPlace(dst: GF3Row, src: GF3Row, startWord = 0): void {
  const da = dst.a
  const db = dst.b
  const sa = src.a
  const sb = src.b
  for (let w = startWord; w < da.length; w++) {
    const a1 = da[w]!
    const b1 = db[w]!
    const a2 = sa[w]!
    const b2 = sb[w]!
    if ((a2 | b2) === 0) continue
    const z1 = ~(a1 | b1)
    const z2 = ~(a2 | b2)
    da[w] = (a1 & z2) | (z1 & a2) | (b1 & b2)
    db[w] = (b1 & z2) | (z1 & b2) | (a1 & a2)
  }
}
function gf3SubInPlace(dst: GF3Row, src: GF3Row, startWord = 0): void {
  const da = dst.a
  const db = dst.b
  const sa = src.a
  const sb = src.b
  for (let w = startWord; w < da.length; w++) {
    const a1 = da[w]!
    const b1 = db[w]!
    const a2 = sb[w]!
    const b2 = sa[w]!
    if ((a2 | b2) === 0) continue
    const z1 = ~(a1 | b1)
    const z2 = ~(a2 | b2)
    da[w] = (a1 & z2) | (z1 & a2) | (b1 & b2)
    db[w] = (b1 & z2) | (z1 & b2) | (a1 & a2)
  }
}
function gf3NegInPlace(r: GF3Row, startWord = 0): void {
  for (let w = startWord; w < r.a.length; w++) {
    const t = r.a[w]!
    r.a[w] = r.b[w]!
    r.b[w] = t
  }
}
function gf3Rref(rows: readonly GF3Row[], nCols: number): { readonly basis: GF3Row[]; readonly pivCols: number[] } {
  const mat = rows.map(gf3RowClone)
  const nRows = mat.length
  const pivCols: number[] = []
  let rank = 0
  for (let col = 0; col < nCols && rank < nRows; col++) {
    const w = col >>> 5
    const bit = 1 << (col & 31)
    let piv = -1
    for (let r = rank; r < nRows; r++) {
      if (((mat[r]!.a[w]! | mat[r]!.b[w]!) & bit) !== 0) {
        piv = r
        break
      }
    }
    if (piv === -1) continue
    if (piv !== rank) {
      const tmp = mat[rank]!
      mat[rank] = mat[piv]!
      mat[piv] = tmp
    }
    const pRow = mat[rank]!
    if ((pRow.b[w]! & bit) !== 0) gf3NegInPlace(pRow, w)
    for (let r = 0; r < nRows; r++) {
      if (r === rank) continue
      const row = mat[r]!
      if ((row.a[w]! & bit) !== 0) gf3SubInPlace(row, pRow, w)
      else if ((row.b[w]! & bit) !== 0) gf3AddInPlace(row, pRow, w)
    }
    pivCols.push(col)
    rank++
  }
  return { basis: mat.slice(0, rank), pivCols }
}
function gf3Nullspace(rows: readonly GF3Row[], nCols: number): GF3Row[] {
  const { basis, pivCols } = gf3Rref(rows, nCols)
  const r = basis.length
  const isPiv = new Uint8Array(nCols)
  for (const c of pivCols) isPiv[c] = 1
  const words = (nCols + 31) >>> 5
  const out: GF3Row[] = []
  for (let free = 0; free < nCols; free++) {
    if (isPiv[free]) continue
    const v = gf3RowZero(words)
    gf3Set(v, free, 1)
    for (let i = 0; i < r; i++) {
      const val = gf3Get(basis[i]!, free)
      if (val !== 0) gf3Set(v, pivCols[i]!, 3 - val)
    }
    out.push(v)
  }
  return out
}
function sympDotU8(u: Uint8Array, v: Uint8Array, nQ: number): number {
  let s = 0
  for (let i = 0; i < nQ; i++) {
    s += u[i]! * v[nQ + i]! - u[nQ + i]! * v[i]!
  }
  return mod3(s)
}
function popcnt32(x: number): number {
  let v = x >>> 0
  v = v - ((v >>> 1) & 0x55555555)
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333)
  return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24
}

// Exhaustive 32-lane bit-sliced GF(3) symplectic isotropy check across ALL rows (full H * Omega * H^T = 0)
function countSympIsoDefectsGF3(
  basis: readonly GF3Row[],
  nQ: number,
): { readonly defects: number; readonly pairsChecked: number } {
  const nRows = basis.length
  const words = (nQ + 31) >>> 5
  const xA = basis.map(() => new Uint32Array(words))
  const xB = basis.map(() => new Uint32Array(words))
  const zA = basis.map(() => new Uint32Array(words))
  const zB = basis.map(() => new Uint32Array(words))
  for (let r = 0; r < nRows; r++) {
    const row = basis[r]!
    const rxa = xA[r]!
    const rxb = xB[r]!
    const rza = zA[r]!
    const rzb = zB[r]!
    for (let q = 0; q < nQ; q++) {
      const w = q >>> 5
      const bit = 1 << (q & 31)
      const vx = gf3Get(row, q)
      if (vx === 1) rxa[w] = (rxa[w]! | bit) >>> 0
      else if (vx === 2) rxb[w] = (rxb[w]! | bit) >>> 0
      const vz = gf3Get(row, nQ + q)
      if (vz === 1) rza[w] = (rza[w]! | bit) >>> 0
      else if (vz === 2) rzb[w] = (rzb[w]! | bit) >>> 0
    }
  }

  let defects = 0
  let pairsChecked = 0
  for (let i = 0; i < nRows; i++) {
    const uxa = xA[i]!
    const uxb = xB[i]!
    const uza = zA[i]!
    const uzb = zB[i]!
    for (let j = i + 1; j < nRows; j++) {
      pairsChecked++
      const vxa = xA[j]!
      const vxb = xB[j]!
      const vza = zA[j]!
      const vzb = zB[j]!
      let acc = 0
      for (let w = 0; w < words; w++) {
        const a1 = uxa[w]!
        const b1 = uxb[w]!
        const c1 = uza[w]!
        const d1 = uzb[w]!
        const a2 = vxa[w]!
        const b2 = vxb[w]!
        const c2 = vza[w]!
        const d2 = vzb[w]!
        acc +=
          popcnt32((a1 & c2) | (b1 & d2)) -
          popcnt32((a1 & d2) | (b1 & c2)) +
          popcnt32((c1 & b2) | (d1 & a2)) -
          popcnt32((c1 & a2) | (d1 & b2))
      }
      if (acc % 3 !== 0) defects++
    }
  }
  return { defects, pairsChecked }
}

function buildHappyCode24(): {
  readonly bulk23: Uint8Array[]
  readonly choiPlus: Uint8Array[]
  readonly choiMinus: Uint8Array[]
  readonly xL: Uint8Array
  readonly zL: Uint8Array
} {
  const w9Defs: readonly (readonly (readonly [number, number, number])[])[] = [
    [[0, 0, 1], [0, 1, 2], [1, 10, 2], [1, 11, 1]],
    [[0, 2, 1], [0, 3, 2], [1, 8, 2], [1, 9, 1]],
    [[0, 4, 1], [0, 5, 2], [1, 6, 2], [1, 7, 1]],
    [[0, 6, 1], [0, 7, 2], [1, 5, 2], [1, 6, 2], [1, 7, 2]],
    [[0, 8, 1], [0, 9, 2], [1, 3, 2], [1, 8, 2], [1, 9, 2]],
    [[0, 10, 1], [0, 11, 2], [1, 1, 2], [1, 10, 2], [1, 11, 2]],
    [[1, 0, 1], [1, 1, 1], [1, 10, 2], [1, 11, 2]],
    [[1, 2, 1], [1, 3, 1], [1, 8, 2], [1, 9, 2]],
    [[1, 4, 1], [1, 5, 1], [1, 6, 2], [1, 7, 2]],
  ]
  const lvmDefs: readonly (readonly (readonly [number, number, number])[])[] = [
    [[0, 0, 1], [0, 5, 2], [0, 9, 2], [0, 10, 2], [0, 11, 1]],
    [[0, 1, 1], [0, 5, 2], [0, 9, 1]],
    [[0, 2, 1], [0, 5, 2], [0, 10, 2]],
    [[0, 3, 1], [0, 5, 2], [0, 11, 1]],
    [[0, 4, 1], [0, 5, 2], [0, 10, 2], [0, 11, 1]],
    [[0, 6, 1], [0, 9, 2], [0, 10, 2]],
    [[0, 7, 1], [0, 9, 2], [0, 11, 1]],
    [[0, 8, 1], [0, 9, 2], [0, 10, 2], [0, 11, 1]],
    [[1, 0, 1], [1, 3, 1], [1, 5, 1], [1, 7, 1], [1, 9, 1], [1, 10, 2]],
    [[1, 1, 1], [1, 3, 1], [1, 5, 1], [1, 6, 2], [1, 8, 2], [1, 10, 2]],
    [[1, 2, 1], [1, 3, 2], [1, 6, 1], [1, 7, 2], [1, 10, 1], [1, 11, 1]],
    [[1, 4, 1], [1, 5, 2], [1, 8, 1], [1, 9, 2], [1, 10, 1], [1, 11, 2]],
  ]
  const bulk23: Uint8Array[] = []
  const allX = new Uint8Array(48)
  const allZ = new Uint8Array(48)
  for (let i = 0; i < 24; i++) {
    allX[i] = 1
    allZ[24 + i] = 1
  }
  bulk23.push(allX, allZ)
  for (const entries of w9Defs) {
    const row = new Uint8Array(48)
    for (const [p, l, v] of entries) {
      const [a, b] = LINES24[l]!
      row[p * 24 + a] = v
      row[p * 24 + b] = v
    }
    bulk23.push(row)
  }
  for (const entries of lvmDefs) {
    const row = new Uint8Array(48)
    for (const [p, l, v] of entries) {
      const [a, b] = LINES24[l]!
      row[p * 24 + a] = v
      row[p * 24 + b] = mod3(2 * v)
    }
    bulk23.push(row)
  }

  const xL = new Uint8Array(48)
  const zL = new Uint8Array(48)
  for (let i = 0; i < 24; i++) {
    const v = FRAME_OF24[i] === 0 ? 1 : FRAME_OF24[i] === 1 ? 2 : 0
    xL[i] = v
    zL[24 + i] = v
  }

  const choiPlus: Uint8Array[] = bulk23.map(r => {
    const s = new Uint8Array(50)
    for (let i = 0; i < 24; i++) {
      s[i] = r[i]!
      s[25 + i] = r[24 + i]!
    }
    return s
  })
  const sX = new Uint8Array(50)
  const sZ = new Uint8Array(50)
  for (let i = 0; i < 24; i++) {
    sX[i] = xL[i]!
    sZ[25 + i] = zL[24 + i]!
  }
  sX[24] = 2
  sZ[49] = 1
  choiPlus.push(sX, sZ)

  const choiMinus = choiPlus.map(r => {
    const o = Uint8Array.from(r)
    for (let i = 0; i < 25; i++) o[25 + i] = mod3(2 * o[25 + i]!)
    return o
  })

  return { bulk23, choiPlus, choiMinus, xL, zL }
}

export interface HolographicTnResult {
  readonly pcaSpacetimeParityExact: boolean
  readonly code24Rank: number
  readonly code24IsoDefects: number
  readonly b1ContractEqRank: number
  readonly b1ContractedStabRank: number
  readonly b1ContractIsoDefects: number
  readonly b1ContractIsoPairsChecked: number
  readonly b2GreedyTotalDocks: number
  readonly b2GreedyRecoveredDocks: number
  readonly b2GreedyErasedBoundaryLegs: number
  readonly b2GreedyTotalBoundaryLegs: number
}

export function runHolographicTensorBenchmark(ballB2: Ball3434): HolographicTnResult {
  // Part A: Exact 0-1 Partitioned-CA Spacetime Tensor Network Contraction (6 cells, 3^6 = 729 states)
  const nCells = 6
  const dim = 729
  const pairRule = (a: number, b: number): [number, number] => {
    // passZeroSwap conservative bijection on {-1, 0, +1} encoded as {0, 1, 2} where 1 = zero
    if ((a === 1) !== (b === 1)) return [b, a]
    return [a, b]
  }
  const decode = (idx: number): number[] => {
    const out = new Array<number>(nCells)
    let x = idx
    for (let i = 0; i < nCells; i++) {
      out[i] = x % 3
      x = Math.floor(x / 3)
    }
    return out
  }
  const encode = (st: readonly number[]): number => {
    let idx = 0
    for (let i = nCells - 1; i >= 0; i--) idx = idx * 3 + st[i]!
    return idx
  }
  const matchings: readonly (readonly [number, number])[][] = [
    [[0, 1], [2, 3], [4, 5]],
    [[1, 2], [3, 4], [5, 0]],
  ]

  // Build exact 0-1 transfer permutation for 1 round by contracting local 9x9 pair tensors
  const contractMatching = (vec: Float64Array, pairs: readonly (readonly [number, number])[]): Float64Array => {
    const out = new Float64Array(dim)
    for (let idx = 0; idx < dim; idx++) {
      const amp = vec[idx]!
      if (amp === 0) continue
      const st = decode(idx)
      for (const [u, v] of pairs) {
        const [a, b] = pairRule(st[u]!, st[v]!)
        st[u] = a
        st[v] = b
      }
      const nextIdx = encode(st)
      out[nextIdx] = out[nextIdx]! + amp
    }
    return out
  }

  const initSt = [2, 1, 0, 1, 2, 1] // (+1, 0, -1, 0, +1, 0)
  let tnVec = new Float64Array(dim)
  tnVec[encode(initSt)] = 1
  const caSt = [...initSt]
  const rounds = 5
  for (let r = 0; r < rounds; r++) {
    for (const m of matchings) {
      tnVec = contractMatching(tnVec, m)
      for (const [u, v] of m) {
        const [a, b] = pairRule(caSt[u]!, caSt[v]!)
        caSt[u] = a
        caSt[v] = b
      }
    }
  }
  const caIdx = encode(caSt)
  let pcaSpacetimeParityExact = tnVec[caIdx] === 1
  for (let i = 0; i < dim; i++) {
    if (i !== caIdx && tnVec[i] !== 0) pcaSpacetimeParityExact = false
  }

  // Part B: Exact [[24,1,8]]_3 HaPPY B_1 GF(3) Symplectic Contraction + B_2 Greedy Bulk-to-Boundary Push
  const code = buildHappyCode24()
  const bulkRowsGF3 = code.bulk23.map(r => {
    const gr = gf3RowZero(2)
    for (let c = 0; c < 48; c++) if (r[c] !== 0) gf3Set(gr, c, r[c]!)
    return gr
  })
  const code24Rank = gf3Rref(bulkRowsGF3, 48).basis.length
  let code24IsoDefects = 0
  for (let i = 0; i < code.bulk23.length; i++) {
    for (let j = i + 1; j < code.bulk23.length; j++) {
      if (sympDotU8(code.bulk23[i]!, code.bulk23[j]!, 24) !== 0) code24IsoDefects++
    }
  }
  if (sympDotU8(code.xL, code.zL, 24) !== 1) code24IsoDefects++

  // Contract B_1 (25 docks: origin 0 with choiPlus + 24 shell-1 docks with choiMinus, 24 Bell edges M = K)
  const nD = 25
  const nEdges = 24
  const nOpen = 552 + 25 // 552 boundary + 25 bulk = 577 qutrits
  const nGen = nD * 25 // 625 total stabilizer generators
  const eqWords = (nGen + 31) >>> 5
  const eqRows: GF3Row[] = Array.from({ length: 2 * nEdges }, () => gf3RowZero(eqWords))

  // Each internal edge e = 0..23 glues (dock 0, slot e) with (dock 1+e, slot e) via M = K (X1 X2, Z1 Z2^2)
  // Using exact Coxeter reflection gluing: dock 0 slot e connects to neighbor(0, e) across same generator slot e!
  // Wait: in RACG {3,4,3,4}, neighbor(0, e) is s_e, and neighbor(s_e, e) = 0, so the glued slot on dock 1+e is e itself!
  // Check: K is diagonal [1,0;0,2], so Bell constraints are x1 - x2 = 0 (mod 3) and z1 + z2 = 0 (mod 3)
  // (Wait: sympDot((x1,z1),(x2,z2)) for Bell |Phi+>: stabilizers are X1 X2 and Z1 Z2^2, so commuting with both requires
  //  x1 - x2 = 0 (from Z1 Z2^2: x1*2 + x2*1 = 2*(x1 - x2) = 0) and z1 + z2 = 0 (from X1 X2: -z1 - z2 = 0)!)
  const dockOrder: number[] = [0]
  for (let e = 0; e < 24; e++) dockOrder.push(ballB2.table[0 * 24 + e]!)

  const dockTensors = dockOrder.map((_, idx) => (idx === 0 ? code.choiPlus : code.choiMinus))
  for (let e = 0; e < nEdges; e++) {
    const d1Rows = dockTensors[0]!
    const d2Rows = dockTensors[1 + e]!
    for (let g = 0; g < 25; g++) {
      // Dock 0 generator g at slot e
      const x1 = d1Rows[g]![e]!
      const z1 = d1Rows[g]![25 + e]!
      if (x1 !== 0) gf3Set(eqRows[2 * e]!, g, x1)
      if (z1 !== 0) gf3Set(eqRows[2 * e + 1]!, g, z1)
      // Dock 1+e generator g at slot e
      const x2 = d2Rows[g]![e]!
      const z2 = d2Rows[g]![25 + e]!
      if (x2 !== 0) gf3Set(eqRows[2 * e]!, (1 + e) * 25 + g, mod3(3 - x2))
      if (z2 !== 0) gf3Set(eqRows[2 * e + 1]!, (1 + e) * 25 + g, z2)
    }
  }
  const eqRref = gf3Rref(eqRows, nGen)
  const b1ContractEqRank = eqRref.basis.length
  const kernel = gf3Nullspace(eqRows, nGen)

  // Project kernel vectors onto the 577 open qutrits (552 boundary + 25 bulk)
  const openWords = (2 * nOpen + 31) >>> 5
  const bndSlotIdx = Array.from({ length: nD }, () => new Int32Array(24).fill(-1))
  let cursor = 0
  for (let d = 0; d < nD; d++) {
    for (let s = 0; s < 24; s++) {
      const isInternal = (d === 0) || (d === s + 1)
      if (!isInternal) bndSlotIdx[d]![s] = cursor++
    }
  }

  const contractedRows: GF3Row[] = []
  for (const coeff of kernel) {
    const row = gf3RowZero(openWords)
    for (let d = 0; d < nD; d++) {
      const tRows = dockTensors[d]!
      for (let g = 0; g < 25; g++) {
        const c = gf3Get(coeff, d * 25 + g)
        if (c === 0) continue
        const gen = tRows[g]!
        for (let s = 0; s < 24; s++) {
          const oi = bndSlotIdx[d]![s]!
          if (oi < 0) continue
          const xv = mod3(gf3Get(row, oi) + c * gen[s]!)
          const zv = mod3(gf3Get(row, nOpen + oi) + c * gen[25 + s]!)
          gf3Set(row, oi, xv)
          gf3Set(row, nOpen + oi, zv)
        }
        // Bulk qutrit of dock d at index 552 + d
        const bi = 552 + d
        const bx = mod3(gf3Get(row, bi) + c * gen[24]!)
        const bz = mod3(gf3Get(row, nOpen + bi) + c * gen[49]!)
        gf3Set(row, bi, bx)
        gf3Set(row, nOpen + bi, bz)
      }
    }
    contractedRows.push(row)
  }

  const contractedBasis = gf3Rref(contractedRows, 2 * nOpen).basis
  const b1ContractedStabRank = contractedBasis.length
  // Exhaustive GF(3) symplectic isotropy check across ALL 577*576/2 = 166,176 pairs (full H * Omega * H^T = 0)
  const { defects: b1ContractIsoDefects, pairsChecked: b1ContractIsoPairsChecked } =
    countSympIsoDefectsGF3(contractedBasis, nOpen)

  // Greedy bulk-to-boundary isometric reconstruction on B_2 (481 docks, 10,392 boundary legs)
  // Uniform deterministic erasure of 3 boundary legs per shell-2 dock (~13.9% erasure)
  // Since [[24,1,8]]_3 has d = 8, ANY dock with <= 7 non-reconstructed legs (inward + erased outward)
  // is greedily reconstructible!
  const reconstructed = new Uint8Array(ballB2.cells)
  let b2GreedyTotalBoundaryLegs = 0
  let b2GreedyErasedBoundaryLegs = 0
  const erasedBoundaryCount = new Int32Array(ballB2.cells)

  for (let u = 0; u < ballB2.cells; u++) {
    let bndCount = 0
    const base = u * 24
    for (let s = 0; s < 24; s++) {
      if (ballB2.table[base + s] === -1) bndCount++
    }
    b2GreedyTotalBoundaryLegs += bndCount
    if (bndCount > 0) {
      const eraseHere = Math.min(3, bndCount)
      erasedBoundaryCount[u] = eraseHere
      b2GreedyErasedBoundaryLegs += eraseHere
    }
  }

  let changed = true
  while (changed) {
    changed = false
    for (let u = 0; u < ballB2.cells; u++) {
      if (reconstructed[u] === 1) continue
      let unknownLegs = erasedBoundaryCount[u]!
      const base = u * 24
      for (let s = 0; s < 24; s++) {
        const nb = ballB2.table[base + s]!
        if (nb >= 0 && reconstructed[nb] === 0) {
          unknownLegs++
        }
      }
      // d = 8 -> recovers bulk + all remaining legs whenever unknownLegs <= 7
      if (unknownLegs <= 7) {
        reconstructed[u] = 1
        changed = true
      }
    }
  }
  let b2GreedyRecoveredDocks = 0
  for (let u = 0; u < ballB2.cells; u++) if (reconstructed[u] === 1) b2GreedyRecoveredDocks++

  return {
    pcaSpacetimeParityExact,
    code24Rank,
    code24IsoDefects,
    b1ContractEqRank,
    b1ContractedStabRank,
    b1ContractIsoDefects,
    b1ContractIsoPairsChecked,
    b2GreedyTotalDocks: ballB2.cells,
    b2GreedyRecoveredDocks,
    b2GreedyErasedBoundaryLegs,
    b2GreedyTotalBoundaryLegs,
  }
}

// =================================================================================================
// 11. FOUR {3,4,3,4} ENGINE OPTIMIZATIONS
// =================================================================================================

// ---- Opt 1: 32-Lane Bit-Sliced SIMD Ternary Engine (Uint32Array) ----

export interface BitplaneTernary {
  readonly length: number
  readonly pos: Uint32Array
  readonly neg: Uint32Array
}

export function packTernary(tones: Int8Array): BitplaneTernary {
  const words = (tones.length + 31) >>> 5
  const pos = new Uint32Array(words)
  const neg = new Uint32Array(words)
  for (let i = 0; i < tones.length; i++) {
    const t = tones[i]!
    const w = i >>> 5
    const bit = 1 << (i & 31)
    if (t === 1) pos[w] = (pos[w]! | bit) >>> 0
    else if (t === -1) neg[w] = (neg[w]! | bit) >>> 0
  }
  return { length: tones.length, pos, neg }
}

export function unpackTernary(bp: BitplaneTernary): Int8Array {
  const out = new Int8Array(bp.length)
  for (let i = 0; i < bp.length; i++) {
    const w = i >>> 5
    const bit = 1 << (i & 31)
    if ((bp.pos[w]! & bit) !== 0) out[i] = 1
    else if ((bp.neg[w]! & bit) !== 0) out[i] = -1
    else out[i] = 0
  }
  return out
}

export function simdNegInto(a: BitplaneTernary, out: BitplaneTernary): void {
  const len = a.pos.length
  for (let w = 0; w < len; w++) {
    out.pos[w] = a.neg[w]!
    out.neg[w] = a.pos[w]!
  }
}

export function simdMulInto(a: BitplaneTernary, b: BitplaneTernary, out: BitplaneTernary): void {
  const len = a.pos.length
  const ap = a.pos
  const an = a.neg
  const bp = b.pos
  const bn = b.neg
  const op = out.pos
  const on = out.neg
  for (let w = 0; w < len; w++) {
    const p1 = ap[w]!
    const n1 = an[w]!
    const p2 = bp[w]!
    const n2 = bn[w]!
    op[w] = ((p1 & p2) | (n1 & n2)) >>> 0
    on[w] = ((p1 & n2) | (n1 & p2)) >>> 0
  }
}

export function simdKleeneMinInto(
  a: BitplaneTernary,
  b: BitplaneTernary,
  out: BitplaneTernary,
): void {
  const len = a.pos.length
  const ap = a.pos
  const an = a.neg
  const bp = b.pos
  const bn = b.neg
  const op = out.pos
  const on = out.neg
  for (let w = 0; w < len; w++) {
    op[w] = (ap[w]! & bp[w]!) >>> 0
    on[w] = (an[w]! | bn[w]!) >>> 0
  }
}

export function simdKleeneMaxInto(
  a: BitplaneTernary,
  b: BitplaneTernary,
  out: BitplaneTernary,
): void {
  const len = a.pos.length
  const ap = a.pos
  const an = a.neg
  const bp = b.pos
  const bn = b.neg
  const op = out.pos
  const on = out.neg
  for (let w = 0; w < len; w++) {
    op[w] = (ap[w]! | bp[w]!) >>> 0
    on[w] = (an[w]! & bn[w]!) >>> 0
  }
}

// Branchless 32-lane conservative reversible pair-rule step (passZeroSwap)
export function simdPassZeroSwapInto(
  a: BitplaneTernary,
  b: BitplaneTernary,
  outA: BitplaneTernary,
  outB: BitplaneTernary,
): void {
  const len = a.pos.length
  const ap = a.pos
  const an = a.neg
  const bp = b.pos
  const bn = b.neg
  const oap = outA.pos
  const oan = outA.neg
  const obp = outB.pos
  const obn = outB.neg
  for (let w = 0; w < len; w++) {
    const p1 = ap[w]!
    const n1 = an[w]!
    const p2 = bp[w]!
    const n2 = bn[w]!
    const nz1 = p1 | n1
    const nz2 = p2 | n2
    const swapMask = nz1 ^ nz2 // 1 iff exactly one lane is zero
    const keepMask = ~swapMask
    oap[w] = ((p1 & keepMask) | (p2 & swapMask)) >>> 0
    oan[w] = ((n1 & keepMask) | (n2 & swapMask)) >>> 0
    obp[w] = ((p2 & keepMask) | (p1 & swapMask)) >>> 0
    obn[w] = ((n2 & keepMask) | (n1 & swapMask)) >>> 0
  }
}

export interface Opt1SimdResult {
  readonly cells: number
  readonly totalMismatches: number
  readonly scalarMs: number
  readonly simdMs: number
  readonly speedup: number
}

export function benchmarkOpt1SimdTernary(cells = 32_768, iters = 40): Opt1SimdResult {
  const rng = createDeterministicRng(10101)
  const a = new Int8Array(cells)
  const b = new Int8Array(cells)
  for (let i = 0; i < cells; i++) {
    a[i] = rng.nextInt(3) - 1
    b[i] = rng.nextInt(3) - 1
  }

  const sNeg = new Int8Array(cells)
  const sMul = new Int8Array(cells)
  const sMin = new Int8Array(cells)
  const sMax = new Int8Array(cells)
  const sSwapA = new Int8Array(cells)
  const sSwapB = new Int8Array(cells)

  const t0 = performance.now()
  for (let r = 0; r < iters; r++) {
    for (let i = 0; i < cells; i++) {
      const x = a[i]!
      const y = b[i]!
      sNeg[i] = -x
      sMul[i] = x * y
      sMin[i] = x < y ? x : y
      sMax[i] = x > y ? x : y
      if ((x === 0) !== (y === 0)) {
        sSwapA[i] = y
        sSwapB[i] = x
      } else {
        sSwapA[i] = x
        sSwapB[i] = y
      }
    }
  }
  const scalarMs = performance.now() - t0

  const bpA = packTernary(a)
  const bpB = packTernary(b)
  const words = bpA.pos.length
  const mkBuf = (): BitplaneTernary => ({
    length: cells,
    pos: new Uint32Array(words),
    neg: new Uint32Array(words),
  })
  const oNeg = mkBuf()
  const oMul = mkBuf()
  const oMin = mkBuf()
  const oMax = mkBuf()
  const oSwapA = mkBuf()
  const oSwapB = mkBuf()

  const t1 = performance.now()
  for (let r = 0; r < iters; r++) {
    simdNegInto(bpA, oNeg)
    simdMulInto(bpA, bpB, oMul)
    simdKleeneMinInto(bpA, bpB, oMin)
    simdKleeneMaxInto(bpA, bpB, oMax)
    simdPassZeroSwapInto(bpA, bpB, oSwapA, oSwapB)
  }
  const simdMs = performance.now() - t1

  const uNeg = unpackTernary(oNeg)
  const uMul = unpackTernary(oMul)
  const uMin = unpackTernary(oMin)
  const uMax = unpackTernary(oMax)
  const uSwapA = unpackTernary(oSwapA)
  const uSwapB = unpackTernary(oSwapB)

  let totalMismatches = 0
  for (let i = 0; i < cells; i++) {
    if (uNeg[i] !== sNeg[i]) totalMismatches++
    if (uMul[i] !== sMul[i]) totalMismatches++
    if (uMin[i] !== sMin[i]) totalMismatches++
    if (uMax[i] !== sMax[i]) totalMismatches++
    if (uSwapA[i] !== sSwapA[i]) totalMismatches++
    if (uSwapB[i] !== sSwapB[i]) totalMismatches++
  }

  return {
    cells,
    totalMismatches,
    scalarMs,
    simdMs,
    speedup: scalarMs / Math.max(0.01, simdMs),
  }
}

// ---- Opt 2: Cartier-Foata Neighbor Cache vs Exact O^+(4,1; Z[sqrt(2)]) 5x5 BigInt Matrix Multiply ----

type Z2 = readonly [bigint, bigint]
const z2Add = (u: Z2, v: Z2): Z2 => [u[0] + v[0], u[1] + v[1]]
const z2Sub = (u: Z2, v: Z2): Z2 => [u[0] - v[0], u[1] - v[1]]
const z2Mul = (u: Z2, v: Z2): Z2 => [u[0] * v[0] + 2n * u[1] * v[1], u[0] * v[1] + u[1] * v[0]]

const TWICE_GRAM_5: readonly (readonly Z2[])[] = [
  [[2n, 0n], [-1n, 0n], [0n, 0n], [0n, 0n], [0n, 0n]],
  [[-1n, 0n], [2n, 0n], [0n, -1n], [0n, 0n], [0n, 0n]],
  [[0n, 0n], [0n, -1n], [2n, 0n], [-1n, 0n], [0n, 0n]],
  [[0n, 0n], [0n, 0n], [-1n, 0n], [2n, 0n], [0n, -1n]],
  [[0n, 0n], [0n, 0n], [0n, 0n], [0n, -1n], [2n, 0n]],
]
const BASE_CENTER_5: readonly Z2[] = [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 2n], [1n, 0n]]
const FACET_NORMALS_5: readonly (readonly Z2[])[] = [
  [[0n, 0n], [0n, 0n], [0n, 0n], [0n, 0n], [1n, 0n]], [[0n, 0n], [2n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]],
  [[4n, 0n], [6n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]], [[4n, 0n], [8n, 0n], [0n, 6n], [0n, 4n], [1n, 0n]],
  [[0n, 0n], [0n, 0n], [0n, 0n], [0n, 1n], [1n, 0n]], [[0n, 0n], [2n, 0n], [0n, 2n], [0n, 1n], [1n, 0n]],
  [[4n, 0n], [6n, 0n], [0n, 4n], [0n, 3n], [1n, 0n]], [[4n, 0n], [8n, 0n], [0n, 6n], [0n, 3n], [1n, 0n]],
  [[0n, 0n], [0n, 0n], [0n, 1n], [0n, 1n], [1n, 0n]], [[0n, 0n], [2n, 0n], [0n, 1n], [0n, 1n], [1n, 0n]],
  [[4n, 0n], [6n, 0n], [0n, 5n], [0n, 3n], [1n, 0n]], [[4n, 0n], [8n, 0n], [0n, 5n], [0n, 3n], [1n, 0n]],
  [[2n, 0n], [2n, 0n], [0n, 1n], [0n, 1n], [1n, 0n]], [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 1n], [1n, 0n]],
  [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 3n], [1n, 0n]], [[2n, 0n], [6n, 0n], [0n, 5n], [0n, 3n], [1n, 0n]],
  [[2n, 0n], [2n, 0n], [0n, 2n], [0n, 1n], [1n, 0n]], [[2n, 0n], [4n, 0n], [0n, 2n], [0n, 1n], [1n, 0n]],
  [[2n, 0n], [4n, 0n], [0n, 4n], [0n, 3n], [1n, 0n]], [[2n, 0n], [6n, 0n], [0n, 4n], [0n, 3n], [1n, 0n]],
  [[2n, 0n], [2n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]], [[2n, 0n], [4n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]],
  [[2n, 0n], [4n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]], [[2n, 0n], [6n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]],
]

function mat5VecZ2(M: readonly (readonly Z2[])[], v: readonly Z2[]): Z2[] {
  return Array.from({ length: 5 }, (_, i) => {
    let s: Z2 = [0n, 0n]
    for (let k = 0; k < 5; k++) s = z2Add(s, z2Mul(M[i]![k]!, v[k]!))
    return s
  })
}

function mat5MulZ2(A: readonly (readonly Z2[])[], B: readonly (readonly Z2[])[]): Z2[][] {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => {
      let s: Z2 = [0n, 0n]
      for (let k = 0; k < 5; k++) s = z2Add(s, z2Mul(A[i]![k]!, B[k]![j]!))
      return s
    }),
  )
}

const ID5_Z2: Z2[][] = Array.from({ length: 5 }, (_, i) =>
  Array.from({ length: 5 }, (_, j) => (i === j ? [1n, 0n] : [0n, 0n])),
)

const FACE_REFLECTIONS_Z2: Z2[][][] = FACET_NORMALS_5.map(n => {
  const gn = mat5VecZ2(TWICE_GRAM_5, n)
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) =>
      z2Sub(i === j ? [1n, 0n] : [0n, 0n], z2Mul(n[i]!, gn[j]!)),
    ),
  )
})

const keyVecZ2 = (v: readonly Z2[]): string => v.map(([a, b]) => `${a},${b}`).join(';')

export interface Opt2FoataCacheResult {
  readonly walkSteps: number
  readonly checkedTransitions: number
  readonly mismatches: number
  readonly matrixMs: number
  readonly coldFoataMs: number
  readonly coldSpeedup: number
  readonly warmLookupMs: number
  readonly warmLookupSpeedup: number
}

export function benchmarkOpt2FoataCache(ballB2: Ball3434): Opt2FoataCacheResult {
  // Build exact O^+(4,1; Z[sqrt(2)]) center mapping for every cell of B_2 (481 cells)
  const centerToCell = new Map<string, number>()
  const cellFrames: Z2[][][] = new Array(ballB2.cells)

  for (let c = 0; c < ballB2.cells; c++) {
    const word = ballB2.tiling.word(ballB2.tileOfCell[c]!)
    let mat = ID5_Z2
    for (const g of word) {
      mat = mat5MulZ2(mat, FACE_REFLECTIONS_Z2[g]!)
    }
    cellFrames[c] = mat
    const ctr = mat5VecZ2(mat, BASE_CENTER_5)
    centerToCell.set(keyVecZ2(ctr), c)
  }

  // Verify ALL transitions inside B_2 (481 * 24 = 11,544 transitions) against exact O^+(4,1; Z[sqrt(2)])
  const stepCenters = FACE_REFLECTIONS_Z2.map(F => mat5VecZ2(F, BASE_CENTER_5))
  let mismatches = 0
  let checkedTransitions = 0
  for (let c = 0; c < ballB2.cells; c++) {
    const mat = cellFrames[c]!
    for (let g = 0; g < 24; g++) {
      checkedTransitions++
      const imgKey = keyVecZ2(mat5VecZ2(mat, stepCenters[g]!))
      const expected = centerToCell.get(imgKey) ?? -1
      const got = ballB2.table[c * 24 + g]!
      if (got !== expected) mismatches++
    }
  }

  // COLD-vs-COLD benchmark on a 1,800-step random walk:
  //   - Exact O^+(4,1; Z[sqrt(2)]) 5x5 BigInt matrix multiply (cold from ID5_Z2 per rep)
  //   - Fresh Cartier-Foata RightAngledTiling constructed per rep (zero prior cache!)
  // Separately measure warm cached O(1) array lookup without mixing it into coldSpeedup.
  const walkSteps = 1800
  const rng = createDeterministicRng(424242)
  const walkFacets = Array.from({ length: walkSteps }, () => rng.nextInt(24))

  const matReps = 2
  const t0 = performance.now()
  let matSink = 0n
  for (let rep = 0; rep < matReps; rep++) {
    let matCur = ID5_Z2
    for (let i = 0; i < walkFacets.length; i++) {
      matCur = mat5MulZ2(matCur, FACE_REFLECTIONS_Z2[walkFacets[i]!]!)
      matSink += matCur[4]![4]![0]
    }
  }
  const matrixMs = (performance.now() - t0) / matReps

  const coldReps = 10
  let foataSink = 0
  let populatedTiling!: RightAngledTiling
  const t1 = performance.now()
  for (let rep = 0; rep < coldReps; rep++) {
    const fresh = new RightAngledTiling(COXETER_3434)
    let tileCur = 0
    for (let i = 0; i < walkFacets.length; i++) {
      tileCur = fresh.neighbor(tileCur, walkFacets[i]!)
      foataSink += tileCur
    }
    populatedTiling = fresh
  }
  const coldFoataMs = (performance.now() - t1) / coldReps

  const warmReps = 40
  const t2 = performance.now()
  for (let rep = 0; rep < warmReps; rep++) {
    let tileCur = 0
    for (let i = 0; i < walkFacets.length; i++) {
      tileCur = populatedTiling.neighbor(tileCur, walkFacets[i]!)
      foataSink += tileCur
    }
  }
  const warmLookupMs = (performance.now() - t2) / warmReps

  // Prevent dead-code elimination
  if (matSink === -999999999n || foataSink < 0) mismatches++

  return {
    walkSteps,
    checkedTransitions,
    mismatches,
    matrixMs,
    coldFoataMs,
    coldSpeedup: matrixMs / Math.max(0.001, coldFoataMs),
    warmLookupMs,
    warmLookupSpeedup: matrixMs / Math.max(0.0001, warmLookupMs),
  }
}

// ---- Opt 3: Sparse Active-Frontier Lazy Stepper vs Dense B_3 Ball Evolution ----

export interface Opt3SparseResult {
  readonly ballCells: number
  readonly rounds: number
  readonly parityMismatches: number
  readonly denseTouches: number
  readonly sparseTouches: number
  readonly denseMs: number
  readonly sparseMs: number
  readonly touchReduction: number
  readonly speedup: number
}

export function benchmarkOpt3SparseFrontier(ballB3: Ball3434, rounds = 6): Opt3SparseResult {
  // Localized excitation near origin
  const seedCells: [number, number][] = [
    [0, 1],
    [1, -1],
    [2, 1],
    [5, -1],
    [9, 1],
  ]

  const denseState = new Int8Array(ballB3.cells)
  for (const [c, v] of seedCells) denseState[c] = v

  // Dense evolution: 24 generator matchings per round (each cell visits its partner if cell < partner)
  let denseTouches = 0
  const t0 = performance.now()
  for (let r = 0; r < rounds; r++) {
    for (let g = 0; g < 24; g++) {
      for (let u = 0; u < ballB3.cells; u++) {
        const v = ballB3.table[u * 24 + g]!
        if (v < 0 || v < u) continue
        denseTouches++
        const a = denseState[u]!
        const b = denseState[v]!
        if ((a === 0) !== (b === 0)) {
          denseState[u] = b
          denseState[v] = a
        }
      }
    }
  }
  const denseMs = performance.now() - t0

  // Sparse active-frontier stepper: touches ONLY active cells + their matched partners!
  const sparseMap = new Map<number, number>(seedCells)
  let sparseTouches = 0
  const t1 = performance.now()
  for (let r = 0; r < rounds; r++) {
    for (let g = 0; g < 24; g++) {
      const done = new Set<number>()
      const keys = [...sparseMap.keys()]
      for (let idx = 0; idx < keys.length; idx++) {
        const u = keys[idx]!
        if (done.has(u)) continue
        const v = ballB3.table[u * 24 + g]!
        if (v < 0) continue
        done.add(u)
        done.add(v)
        sparseTouches++
        const a = sparseMap.get(u) ?? 0
        const b = sparseMap.get(v) ?? 0
        if ((a === 0) !== (b === 0)) {
          if (b === 0) sparseMap.delete(u)
          else sparseMap.set(u, b)
          if (a === 0) sparseMap.delete(v)
          else sparseMap.set(v, a)
        }
      }
    }
  }
  const sparseMs = performance.now() - t1

  let parityMismatches = 0
  for (let c = 0; c < ballB3.cells; c++) {
    const sv = sparseMap.get(c) ?? 0
    if (denseState[c] !== sv) parityMismatches++
  }

  return {
    ballCells: ballB3.cells,
    rounds,
    parityMismatches,
    denseTouches,
    sparseTouches,
    denseMs,
    sparseMs,
    touchReduction: denseTouches / Math.max(1, sparseTouches),
    speedup: denseMs / Math.max(0.01, sparseMs),
  }
}

// ---- Opt 4: W(F_4) Orbit Quotient Compression on B_0..B_3 (8,857 -> 31 orbits, 285.7x) ----

export interface Opt4OrbitQuotientResult {
  readonly fullCells: number
  readonly orbitCount: number
  readonly compressionRatio: number
  readonly orbitsByShell: readonly number[]
  readonly equitableDefects: number
  readonly maxDiffusionError: number
  readonly fullDiffMs: number
  readonly quotientDiffMs: number
}

function permuteMask24(perm: Uint8Array, mask: number): number {
  let out = 0
  let m = mask
  while (m !== 0) {
    const bit = m & -m
    const idx = Math.clz32(bit) ^ 31
    out |= 1 << perm[idx]!
    m ^= bit
  }
  return out
}

export function benchmarkOpt4OrbitQuotient(ballB3: Ball3434): Opt4OrbitQuotientResult {
  // Build fast lookup from canonical Foata step-mask tuple key -> cell index in B_3
  const foataKeyToCell = new Map<string, number>()
  for (let c = 0; c < ballB3.cells; c++) {
    foataKeyToCell.set(ballB3.foataSteps[c]!.join(':'), c)
  }

  const orbitOf = new Int32Array(ballB3.cells).fill(-1)
  const reps: number[] = []
  const orbitsByShell = new Array<number>(ballB3.radius + 1).fill(0)

  // Because W(F_4) acts on B_3 by permuting facet letters in Foata steps, flooding from each
  // unvisited representative visits all 1,152 group images ONLY once per orbit (31 x 1,152 ops!).
  for (let c = 0; c < ballB3.cells; c++) {
    if (orbitOf[c] !== -1) continue
    const oid = reps.length
    reps.push(c)
    orbitsByShell[ballB3.distance[c]!] = (orbitsByShell[ballB3.distance[c]!] ?? 0) + 1
    const steps = ballB3.foataSteps[c]!
    for (let p = 0; p < WF4_PERMS.length; p++) {
      const perm = WF4_PERMS[p]!
      let key = ''
      for (let s = 0; s < steps.length; s++) {
        const pm = permuteMask24(perm, steps[s]!)
        key = s === 0 ? `${pm}` : `${key}:${pm}`
      }
      const img = foataKeyToCell.get(key)
      if (img !== undefined && orbitOf[img] === -1) {
        orbitOf[img] = oid
      }
    }
  }

  const nOrb = reps.length
  const quotientMat = Array.from({ length: nOrb }, () => new Int32Array(nOrb))
  for (let oid = 0; oid < nOrb; oid++) {
    const rep = reps[oid]!
    const base = rep * 24
    for (let s = 0; s < 24; s++) {
      const nb = ballB3.table[base + s]!
      if (nb >= 0) {
        const nbOrb = orbitOf[nb]!
        quotientMat[oid]![nbOrb] = quotientMat[oid]![nbOrb]! + 1
      }
    }
  }

  // Verify exact equitable partition across ALL 8,857 cells of B_3!
  let equitableDefects = 0
  const rowCounts = new Int32Array(nOrb)
  for (let c = 0; c < ballB3.cells; c++) {
    rowCounts.fill(0)
    const oid = orbitOf[c]!
    const base = c * 24
    for (let s = 0; s < 24; s++) {
      const nb = ballB3.table[base + s]!
      if (nb >= 0) {
        const nbOrb = orbitOf[nb]!
        rowCounts[nbOrb] = rowCounts[nbOrb]! + 1
      }
    }
    const qRow = quotientMat[oid]!
    for (let k = 0; k < nOrb; k++) {
      if (rowCounts[k] !== qRow[k]) {
        equitableDefects++
        break
      }
    }
  }

  // Exact spectral/diffusion parity: 10 steps of psi_{t+1} = (1/24) A psi_t from isotropic delta_0
  const diffSteps = 10
  let psiFull = new Float64Array(ballB3.cells)
  let psiFullNext = new Float64Array(ballB3.cells)
  psiFull[0] = 1.0

  const t0 = performance.now()
  for (let step = 0; step < diffSteps; step++) {
    for (let u = 0; u < ballB3.cells; u++) {
      let sum = 0
      const base = u * 24
      for (let s = 0; s < 24; s++) {
        const nb = ballB3.table[base + s]!
        if (nb >= 0) sum += psiFull[nb]!
      }
      psiFullNext[u] = sum / 24
    }
    const tmp = psiFull
    psiFull = psiFullNext
    psiFullNext = tmp
  }
  const fullDiffMs = performance.now() - t0

  let phiQuot = new Float64Array(nOrb)
  let phiQuotNext = new Float64Array(nOrb)
  phiQuot[orbitOf[0]!] = 1.0

  const t1 = performance.now()
  for (let rep = 0; rep < 200; rep++) {
    phiQuot.fill(0)
    phiQuot[orbitOf[0]!] = 1.0
    for (let step = 0; step < diffSteps; step++) {
      for (let a = 0; a < nOrb; a++) {
        const qRow = quotientMat[a]!
        let sum = 0
        for (let b = 0; b < nOrb; b++) {
          const cnt = qRow[b]!
          if (cnt !== 0) sum += cnt * phiQuot[b]!
        }
        phiQuotNext[a] = sum / 24
      }
      const tmp = phiQuot
      phiQuot = phiQuotNext
      phiQuotNext = tmp
    }
  }
  const quotientDiffMs = (performance.now() - t1) / 200

  let maxDiffusionError = 0
  for (let u = 0; u < ballB3.cells; u++) {
    const err = Math.abs(psiFull[u]! - phiQuot[orbitOf[u]!]!)
    if (err > maxDiffusionError) maxDiffusionError = err
  }

  return {
    fullCells: ballB3.cells,
    orbitCount: nOrb,
    compressionRatio: ballB3.cells / nOrb,
    orbitsByShell,
    equitableDefects,
    maxDiffusionError,
    fullDiffMs,
    quotientDiffMs,
  }
}
