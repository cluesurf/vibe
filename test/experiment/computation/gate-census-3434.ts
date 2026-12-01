// The exact gate census on {3,4,3,4} under the full generator schedule. Algebra: balanced ternary, read through the
// spin-one tones of the 24 conservative reversible pair rules (code/rule/pair-rule.ts).
//
// THE QUESTION. Which Kleene connectives (neg, min, max, code/compute/lab/gates.ts) does any finite layout compute with
// garbage on the {3,4,3,4} honeycomb when every round applies all 24 generator matchings, and which of the 27 unary
// tables and how many of the 19,683 binary tables do outputs realize? The layout search of gates.ts placed inputs and
// constants on a small ball around one anchor and found nothing on any tiling, which is a bounded absence. This census
// replaces the ball by the orbit algebra of the round, so that every layout whose tones meet is enumerated.
//
// THE MODEL. Tiles are the elements of the right-angled Coxeter group W of the 24-cell, color g pairs x with x s_g
// (code/compute/lab/lazy-space.ts rightAngledSpace), a round applies the colors in index order (forward) or reversed,
// and each pair is oriented shorter tile first. Left multiplication by any element of W preserves every matching, so a
// layout and its left translate run alike EXCEPT where the orientation matters: a pair event whose image under the
// rule changes when the two cells are swapped. That happens exactly for the 16 creating rules (fiber s0 a 3-cycle or a
// transposition of A, B or B, C) on the +-1 backgrounds, the 32 ORIENTATION-SENSITIVE cells. The other 24 cells
// (the 8 vacuum-fixing rules on all three backgrounds) are ORIENTATION-BLIND: their census is a census up to left
// translation.
//
// ENCODING (as gates.ts, declared before the first run). A trit is the tone of one tile at a round end, the background
// value the empty tile. A tile is a WIRE when a lone tone of either off-background value placed there travels as one
// tile along the same track, never back to a tile it held, for HOLD rounds (gates.ts wireAt). An output counts only
// when it rides a wire: for every input, the tile's tone then follows that track for HOLD rounds in the joint run. A
// unary layout is one input tile and constants, a binary layout two input tiles and constants. Inputs take the three
// tones, the background value leaving the tile empty. Every table read on a riding tile at a round end 0..READ is
// recorded; the rest of the final state is the garbage.
//
// LONE TONES, from the table alone. A lone tone x on background b sits in pairs (x, b) (it is the shorter tile) and
// (b, x). Each side either keeps it, moves it to the partner, or splits it (the image has two tones off b). Kinds:
// frozen (keep, keep), translated (move, move: it moves x -> x w per round, the orbit algebra's mover), up (moves when
// first, splits when second: it rides only while every tile of its track is shorter than the next), down (the mirror),
// stay-first, stay-second. A cell can carry a ternary wire only if both off-background tones move at every matching:
// one translated and the other translated, up or down. That gives 14 wire-capable cells: the 6 occupancy-blind ones
// with two translated tones, and 8 side-locked ones (4 up, 4 down). The other 42 cells have no wire on any space with
// this schedule, so no table rides there, whatever the layout.
//
// MEETING CLASSES (the orbit algebra). A tone at x and a tone at y never change each other until some matching pairs a
// tile of one's lone run with a tile of the other's. A lone run is a finite set of tiles x e (e a word) at each
// matching: for translated tones the prefixes of the round word, x w^(t-1) P_k, and for side-locked tones the same
// track plus the two tiles of every split. So y meets x at matching m exactly when y = x e_x s_g e_y^-1 for tiles x e_x
// of x's run and y e_y of y's run before matching m (g its color). For two translated tones that is y = x w^(t-1) r_k
// w^-(t-1) with r_k = P_k s_k P_k^-1, the round mirrors of the Coxeter round experiment. The census takes every such
// y: for the side-locked cells, whose run depends on the absolute position through the orientation, from the ENVELOPE
// of the second tone's run (both outcomes of every orientation-sensitive lone event, a superset of its true run from
// any tile, certified by the check that no two tiles of the envelope are ever paired). Depth 2 is every layout of two
// tiles that meet; depth 3 is every layout of three tiles in which two meet as lone tones and the third meets the joint
// run of those two (this covers a tone meeting two others, the chain, and two constants meeting before an input does).
//
// BOUNDS, fixed before the first run.
//   M (rounds in which the first meeting happens): 1 for the 6 occupancy-blind wire cells, where every tone is
//     translated, so the state at the start of the first meeting's round is again a layout of the same kind and M = 1
//     covers every meeting time (left translation plus time shift); 2 for the side-locked cells, where a tone can split
//     before it meets and no shift argument applies.
//   READ = M + 2 rounds read, HOLD = 3 rounds held.
//   Anchors (where the first tile of a layout sits): the identity for the orientation-blind cells (exhaustive up to left
//     translation, checked by rerunning at s_0); every tile of the radius-1 ball (25) for the side-locked cells, where
//     the census is therefore BOUNDED in the anchor (the word-length orientation is not left invariant).
//   Depth 3 runs at scale >= 2 only.
//
// CONTROL D4. The flat partner {3,4,3,3} under its step-parity coloring (lazy-space.ts latticeSpace, 24 colors), the
// same census. Its orientation (along +r_k, chosen by a coordinate parity) is invariant under every translation that
// keeps the parity coordinates, so the anchors are one tile per parity class and the census is exhaustive up to
// translation there, with the true lone runs from each class as envelopes.
//
// GATES, each able to fail: the census finds 24 rules and 56 cells that fix their background; the wire-capable cells
// predicted from the table are the only cells with a wire on the radius-2 ball, on both spaces and both orders; the
// envelope of every tone is certified; for a translated-translated cell at the identity with M = 1 the meeting set
// equals the 24 round mirrors r_k exactly; every table an occupancy-blind cell realizes is occupancy-routed (the
// occupancy theorem of gates.ts, so a violation is a bug); the orientation-blind catalogs at anchor s_0 equal those at
// the identity; the switch control |x| and -|x| is realized by swap.ABC.swap on the vacuum (the exchange with a
// constant, as gates.ts found on every tiling); every recorded hit is replayed on a fresh space from its addresses by
// the independent sparse runner of gates.ts (runRounds) and gives the same table; a corrupted hit table is rejected.
// Verdict: fail if a gate fails, pass otherwise, with every connective reported as found or absent at the stated depth.
//
// KLEENE POSITIVE CONTROL (added after the first run, which had none: the switch tables are not Kleene targets, so a
// broken target match would also have read "none"). A planted pair rule on the vacuum, the full swap except that two
// off-vacuum tones that meet leave negated ((a, b) -> (-b, -a)), runs through the same census path (censusOf,
// runLayout, the same target match and the same replay) on {3,4,3,4}. Its lone tones are translated wires and an input
// meeting the constant 1 leaves -x on its onward track, so the census must report neg on it; the plain full swap, whose
// tones pass through each other, must report no connective. Either failing fails the gate. The control is unary: at
// depth 2 a binary layout is its two inputs with no constant, and with lone tones that travel as one tile (every
// wire-capable cell) the two inputs alone sit on two distinct tiles, so no tile can read min or max; a binary planted
// control would need depth 3.
//
// WHAT A "NONE" MEANS. Every absence below is bounded, never a no-go: it holds for the stated depth (two tiles whose
// tones meet at depth 2, so no constant in a binary layout), the first meeting within M rounds, tables read at every
// round end up to READ = M + 2 and held HOLD = 3 rounds, and, for the side-locked cells, anchors within distance 1.
//
// FIRST RUN, depth 2 (554 s, 3,680,156 layouts, every gate passed): no Kleene connective on either space within these
// bounds. The best
// cells reach 14 of the 27 unary tables (13 or 14 on the up-moving side-locked cells, 14 on D4) and 22 to 24 binary
// tables; the occupancy-blind cells reach 3 to 5 unary and 2 binary tables, all occupancy-routed, with the switch
// tables |x| and -|x|. The four down-moving side-locked cells read 0 tables on {3,4,3,4}: a down mover rides only
// toward the identity (every color must be a descent of its tile), so from anchors within distance 1 it has no track
// to hold, while on D4, whose orientation is periodic, the same cells read like the up movers. That difference is the
// word-length orientation, not curvature. The envelopes are certified on every cell: no two tiles of an envelope are
// ever paired. No parameter was changed after this run; the Kleene positive control above was added after it, and the
// wording of the claim now states the bounds.
//
// DETERMINISM: every anchor, candidate, tone and input is enumerated in canonical order. No random number anywhere.
// Depth L1: exact readings of the model's own round, with a matched flat control.

import {
  CONTROL_TARGETS,
  GateRule,
  KLEENE_TARGETS,
  SpaceRun,
  fixesUniform,
  gateRule,
  inputsOf,
  occupancyBlind,
  occupancyRouted,
  runRounds,
  tableKey,
  wireAt,
} from '@/code/compute/lab/gates'
import { lazySpaceFactory } from '@/code/compute/lab/harness'
import { LazySpace, roundColors, spaceBall } from '@/code/compute/lab/lazy-space'
import { packTable } from '@/code/compute/lab/ray-search'
import { pairIndex, pairRuleCensus, swapPair } from '@/code/rule/pair-rule'
import { experiment } from '@/test/scaffold/suite'
import { verdict } from '@/test/scaffold/verdict'

const HOLD = 3
const READ_AFTER = 2
const SPACE_CAP = 2_500_000
const BACKGROUNDS = [-1, 0, 1] as const

type Order = 'forward' | 'reverse'
type GeometryName = '{3,4,3,4}' | '{3,4,3,3}'
type Tones = Map<number, number>

const ORDERS: readonly Order[] = ['forward', 'reverse']

// ---- lone tones from the table ----

type Side = 'keep' | 'move' | 'split'
type ToneKind = 'frozen' | 'translated' | 'up' | 'down' | 'stay-first' | 'stay-second'

function toneKind(rule: GateRule, b: number, x: number): ToneKind {
  const side = (p: number, own: number, moved: number): Side =>
    rule.table[p] === own ? 'keep' : rule.table[p] === moved ? 'move' : 'split'
  const first = side(pairIndex(x, b), pairIndex(x, b), pairIndex(b, x))
  const second = side(pairIndex(b, x), pairIndex(b, x), pairIndex(x, b))
  const kinds: Record<string, ToneKind> = {
    'keep keep': 'frozen',
    'move move': 'translated',
    'move split': 'up',
    'split move': 'down',
    'keep split': 'stay-first',
    'split keep': 'stay-second',
  }
  const kind = kinds[`${first} ${second}`]

  if (!kind) {
    throw new Error(`gate-census-3434: ${rule.name} on ${b}, tone ${x}: sides ${first} ${second}`)
  }

  return kind
}

const MOVING: ReadonlySet<ToneKind> = new Set(['translated', 'up', 'down'])

// a pair event whose image changes when its two cells trade places
function orientationSensitive(rule: GateRule, b: number): boolean {
  const bb = pairIndex(b, b)

  for (let p = 0; p < 9; p++) {
    if (p !== bb && rule.table[swapPair(p)] !== swapPair(rule.table[p]!)) {
      return true
    }
  }

  return false
}

type Cell = {
  rule: GateRule
  background: number
  kinds: Record<string, ToneKind>
  blind: boolean
  sensitive: boolean
  wireCapable: boolean
  name: string
}

// ---- spaces ----

type Geometry = {
  name: GeometryName
  make(): LazySpace
  // one-tile envelope origins (addresses): the identity on {3,4,3,4}, one tile per parity class on D4
  origins(space: LazySpace): string[]
  // anchors (addresses) for a cell
  anchors(space: LazySpace, cell: Cell): string[]
  // the start y with y e = v for an envelope tile e grown from origin q, or null when there is none
  place(space: LazySpace, v: number, e: number, q: number): number | null
  // whether the envelope must take both outcomes of orientation-sensitive lone events
  superset(cell: Cell): boolean
}

const word = (space: LazySpace, c: number): number[] => {
  const a = space.address(c)

  return a === '' ? [] : a.split('.').map(Number)
}

const fromWord = (space: LazySpace, w: readonly number[]): number => space.fromAddress(w.join('.'))

const HONEYCOMB: Geometry = {
  name: '{3,4,3,4}',
  make: () => lazySpaceFactory('{3,4,3,4}')!(),
  origins: () => [''],
  anchors: (space, cell) =>
    cell.sensitive
      ? spaceBall(space, 1, 1000)!.cells.map(c => space.address(c))
      : [''],
  place: (space, v, e) => fromWord(space, [...word(space, v), ...word(space, e).reverse()]),
  superset: cell => cell.sensitive,
}

const paritySignature = (space: LazySpace, c: number): string =>
  Array.from({ length: space.colorCount / 2 }, (_, k) => (space.isFirst(2 * k, c) ? 1 : 0)).join('')

const coords = (space: LazySpace, c: number): number[] => space.address(c).split(',').map(Number)

function parityReps(space: LazySpace): string[] {
  const seen = new Map<string, string>()

  for (const c of spaceBall(space, 2, 100_000)!.cells) {
    const s = paritySignature(space, c)

    if (!seen.has(s)) {
      seen.set(s, space.address(c))
    }
  }

  return [...seen.values()]
}

const FLAT: Geometry = {
  name: '{3,4,3,3}',
  make: () => lazySpaceFactory('{3,4,3,3}')!(),
  origins: space => parityReps(space),
  anchors: space => parityReps(space),
  place: (space, v, e, q) => {
    const cv = coords(space, v)
    const ce = coords(space, e)
    const cq = coords(space, q)
    const p = space.fromAddress(cv.map((x, i) => x - ce[i]! + cq[i]!).join(','))

    return paritySignature(space, p) === paritySignature(space, q) ? p : null
  },
  superset: () => false,
}

// ---- runs ----

type Trace = {
  // the state at every round end, round 0 the start
  ends: Tones[]
  // the tiles off the background before each of the first `keep` matchings
  before: number[][]
}

function applyMatching(space: LazySpace, color: number, rule: GateRule, b: number, state: Tones): void {
  // the support is a handful of tiles, so a pair is skipped by looking back in the snapshot, not through a set
  const keys = [...state.keys()]

  for (let n = 0; n < keys.length; n++) {
    const u = keys[n]!
    const v = space.partner(color, u)
    const earlier = keys.indexOf(v)

    if (earlier >= 0 && earlier < n) {
      continue
    }

    const [i, j] = space.isFirst(color, u) ? [u, v] : [v, u]
    const p = ((state.get(i) ?? b) + 1) * 3 + (state.get(j) ?? b) + 1
    const x = rule.first[p]!
    const y = rule.second[p]!

    if (x === b) {
      state.delete(i)
    } else {
      state.set(i, x)
    }

    if (y === b) {
      state.delete(j)
    } else {
      state.set(j, y)
    }
  }
}

function trace(input: {
  space: LazySpace
  colors: readonly number[]
  rule: GateRule
  background: number
  start: Tones
  rounds: number
  keep: number
}): Trace {
  const { space, colors, rule, background, rounds, keep } = input
  const state = new Map(input.start)
  const ends: Tones[] = [new Map(state)]
  const before: number[][] = []

  for (let t = 0; t < rounds; t++) {
    for (let j = 0; j < colors.length; j++) {
      if (t * colors.length + j < keep) {
        before.push([...state.keys()])
      }

      applyMatching(space, colors[j]!, rule, background, state)
    }

    ends.push(new Map(state))
  }

  return { ends, before }
}

// The envelope of a lone tone grown from tile q: the tiles of its run before each matching, taking both outcomes of
// every lone event when `superset` is set. Certified when no two of its tiles are ever paired (then every true run
// from any tile, in any orientation, stays inside it, by induction on the matchings).
function envelope(input: {
  space: LazySpace
  colors: readonly number[]
  rule: GateRule
  background: number
  q: number
  tone: number
  keep: number
  superset: boolean
}): { before: number[][]; certified: boolean } {
  const { space, colors, rule, background: b, keep, superset } = input
  const before: number[][] = []

  let state = new Map<number, Set<number>>([[input.q, new Set([input.tone])]])
  let certified = true

  for (let m = 0; m < keep; m++) {
    const color = colors[m % colors.length]!
    const next = new Map<number, Set<number>>()

    const add = (c: number, t: number): void => {
      if (t === b) {
        return
      }

      const s = next.get(c) ?? new Set<number>()

      s.add(t)
      next.set(c, s)
    }

    before.push([...state.keys()])

    for (const [u, tones] of state) {
      const v = space.partner(color, u)

      if (state.has(v)) {
        certified = false
      }

      for (const t of tones) {
        const sides = superset ? [true, false] : [space.isFirst(color, u)]

        for (const uFirst of sides) {
          const p = uFirst ? (t + 1) * 3 + b + 1 : (b + 1) * 3 + t + 1
          const [i, j] = uFirst ? [u, v] : [v, u]

          add(i, rule.first[p]!)
          add(j, rule.second[p]!)
        }
      }
    }

    state = next
  }

  return { before, certified }
}

// ---- catalogs ----

export type Hit = {
  target: string
  geometry: GeometryName
  order: Order
  cell: string
  // the layout: address and role per tile ('x', 'y' or a constant tone)
  layout: [string, string][]
  arity: number
  readAddress: string
  readRound: number
  table: string
}

type Catalog = {
  unary: Set<string>
  binary: Set<number>
  hits: Hit[]
  layouts: number
  runs: number
  // tables a blind cell realized that are not occupancy-routed (the theorem says none)
  unrouted: number
}

const newCatalog = (): Catalog => ({ unary: new Set(), binary: new Set(), hits: [], layouts: 0, runs: 0, unrouted: 0 })

const NEG = tableKey(KLEENE_TARGETS[0]!.table)
const MIN = tableKey(KLEENE_TARGETS[1]!.table)
const MAX = tableKey(KLEENE_TARGETS[2]!.table)
const ABS = tableKey(CONTROL_TARGETS[0]!.table)
const NEG_ABS = tableKey(CONTROL_TARGETS[1]!.table)
const UNARY_TARGETS = new Map([
  [NEG, 'neg'],
  [ABS, 'abs'],
  [NEG_ABS, 'negAbs'],
])
const BINARY_TARGETS = new Map([
  [MIN, 'min'],
  [MAX, 'max'],
])
const INPUTS2 = inputsOf(2)

const transpose = (t: readonly number[]): number[] =>
  INPUTS2.map(([x, y]) => t[INPUTS2.findIndex(([a, b]) => a === y && b === x)]!)

// ---- one census unit: a cell, an order, an anchor, on one space ----

type Unit = {
  geometry: Geometry
  cell: Cell
  order: Order
  meetRounds: number
  depth: number
}

class Census {
  space: LazySpace
  colors: number[]
  wires = new Map<number, number[] | null>()
  envelopes = new Map<string, { before: number[][]; certified: boolean }>()
  certified = true
  rebuilds = 0

  constructor(
    readonly unit: Unit,
    readonly catalog: Catalog,
  ) {
    this.space = unit.geometry.make()
    this.colors = roundColors(this.space, unit.order)
  }

  get run(): SpaceRun {
    return { space: this.space, colors: this.colors, rule: this.unit.cell.rule, background: this.unit.cell.background }
  }

  get read(): number {
    return this.unit.meetRounds + READ_AFTER
  }

  get keep(): number {
    return this.unit.meetRounds * this.colors.length
  }

  // a fresh space once the tile table grows large; every layout is held by addresses, so nothing is lost
  maybeRebuild(): void {
    if (this.space.cells() > SPACE_CAP) {
      this.space = this.unit.geometry.make()
      this.colors = roundColors(this.space, this.unit.order)
      this.wires.clear()
      this.envelopes.clear()
      this.rebuilds++
    }
  }

  wire(c: number): number[] | null {
    let w = this.wires.get(c)

    if (w === undefined) {
      const reading = wireAt(this.run, c, HOLD)

      w = reading.ternary ? reading.track : null
      this.wires.set(c, w)
    }

    return w
  }

  envelopesOf(tone: number): { q: number; before: number[][] }[] {
    const { geometry, cell } = this.unit

    return geometry.origins(this.space).map(a => {
      const k = `${tone}|${a}`

      let env = this.envelopes.get(k)

      if (!env) {
        env = envelope({
          space: this.space,
          colors: this.colors,
          rule: cell.rule,
          background: cell.background,
          q: this.space.fromAddress(a),
          tone,
          keep: this.keep,
          superset: geometry.superset(cell),
        })
        this.envelopes.set(k, env)

        if (!env.certified) {
          this.certified = false
        }
      }

      return { q: this.space.fromAddress(a), before: env.before }
    })
  }

  // the starts (cell ids) whose lone run of some off-background tone meets one of the given runs before matching keep
  meetingStarts(runs: readonly number[][][], exclude: ReadonlySet<number>): number[] {
    const b = this.unit.cell.background
    const out = new Set<number>()
    const tones = [-1, 0, 1].filter(t => t !== b)
    const envs = tones.flatMap(t => this.envelopesOf(t))

    for (let m = 0; m < this.keep; m++) {
      const color = this.colors[m % this.colors.length]!

      for (const before of runs) {
        const here = before[m]

        if (!here) {
          continue
        }

        const own = new Set(here)

        for (const u of here) {
          const v = this.space.partner(color, u)

          if (own.has(v)) {
            continue
          }

          for (const env of envs) {
            for (const e of env.before[m]!) {
              const p = this.unit.geometry.place(this.space, v, e, env.q)

              if (p !== null && !exclude.has(p)) {
                out.add(p)
              }
            }
          }
        }
      }
    }

    return [...out].sort((x, y) => this.space.compare(x, y))
  }

  // run a layout on every input, read every riding table into the catalog; returns the traces (for depth 3)
  runLayout(layout: [number, string][], arity: number, keep: number): Trace[] {
    const { cell } = this.unit
    const b = cell.background
    const inputs = inputsOf(arity)
    const traces = inputs.map(x => {
      const start: Tones = new Map()

      for (const [c, role] of layout) {
        const tone = role === 'x' ? x[0]! : role === 'y' ? x[1]! : Number(role)

        if (tone !== b) {
          start.set(c, tone)
        }
      }

      return trace({
        space: this.space,
        colors: this.colors,
        rule: cell.rule,
        background: b,
        start,
        rounds: this.read + HOLD,
        keep,
      })
    })

    this.catalog.layouts++
    this.catalog.runs += traces.length

    for (let t = 0; t <= this.read; t++) {
      const tiles = new Set<number>()

      for (const tr of traces) {
        for (const c of tr.ends[t]!.keys()) {
          tiles.add(c)
        }
      }

      for (const c of tiles) {
        const table = traces.map(tr => tr.ends[t]!.get(c) ?? b)
        const key = tableKey(table)
        const target = arity === 1 ? UNARY_TARGETS.get(key) : BINARY_TARGETS.get(key)
        const known =
          arity === 1 ? this.catalog.unary.has(key) : this.catalog.binary.has(packTable(table))

        if (known && !target) {
          continue
        }

        const track = this.wire(c)

        if (!track) {
          continue
        }

        const rides = traces.every((tr, n) => {
          const v = table[n]!

          return v === b || track.every((at, k) => k === 0 || tr.ends[t + k]!.get(at) === v)
        })

        if (!rides) {
          continue
        }

        if (arity === 1) {
          this.catalog.unary.add(key)
        } else {
          this.catalog.binary.add(packTable(table))
          this.catalog.binary.add(packTable(transpose(table)))
        }

        if (cell.blind && !occupancyRouted(table, arity, b)) {
          this.catalog.unrouted++
        }

        if (target && !this.catalog.hits.some(h => h.target === target)) {
          this.catalog.hits.push({
            target,
            geometry: this.unit.geometry.name,
            order: this.unit.order,
            cell: cell.name,
            layout: layout.map(([tile, role]) => [this.space.address(tile), role]),
            arity,
            readAddress: this.space.address(c),
            readRound: t,
            table: key,
          })
        }
      }
    }

    return traces
  }

  // depth 1, 2 (and 3) from one anchor
  anchor(address: string): { candidates: number; triples: number } {
    const { cell, depth } = this.unit
    const b = cell.background
    const tones = [-1, 0, 1].filter(t => t !== b)

    const z = this.space.fromAddress(address)

    // depth 1: the input alone
    this.runLayout([[z, 'x']], 1, 0)

    const loneRuns = tones.map(
      a =>
        trace({
          space: this.space,
          colors: this.colors,
          rule: cell.rule,
          background: b,
          start: new Map([[z, a]]),
          rounds: this.unit.meetRounds,
          keep: this.keep,
        }).before,
    )
    const partners = this.meetingStarts(loneRuns, new Set([z])).map(p => this.space.address(p))

    let triples = 0

    for (const pa of partners) {
      // every layout is held by addresses and resolved after a possible rebuild of the space
      const pairs: [string, string][][] = [
        ...tones.map(c => [[address, 'x'], [pa, String(c)]] as [string, string][]),
        ...tones.map(c => [[address, String(c)], [pa, 'x']] as [string, string][]),
        [
          [address, 'x'],
          [pa, 'y'],
        ],
      ]

      for (const layout of pairs) {
        this.maybeRebuild()

        const traces = this.runLayout(this.resolve(layout), layout.filter(([, r]) => r === 'y').length + 1, depth >= 3 ? this.keep : 0)

        if (depth >= 3) {
          triples += this.third(layout, traces)
        }
      }

      // depth 3 with the input on the third tile: the two tiles are constants
      if (depth >= 3) {
        for (const c of tones) {
          for (const d of tones) {
            this.maybeRebuild()

            const constants: [string, string][] = [
              [address, String(c)],
              [pa, String(d)],
            ]
            const tr = trace({
              space: this.space,
              colors: this.colors,
              rule: cell.rule,
              background: b,
              start: new Map(this.resolve(constants).map(([tile, r]) => [tile, Number(r)])),
              rounds: this.unit.meetRounds,
              keep: this.keep,
            })

            triples += this.third(constants, [tr], 'x')
          }
        }
      }
    }

    return { candidates: partners.length, triples }
  }

  resolve(layout: readonly [string, string][]): [number, string][] {
    return layout.map(([a, r]) => [this.space.fromAddress(a), r])
  }

  // depth 3: every third tile meeting the joint run of a pair layout (traces in the current space), with its role
  third(layout: readonly [string, string][], traces: readonly Trace[], role?: string): number {
    const b = this.unit.cell.background
    const tones = [-1, 0, 1].filter(t => t !== b)
    const occupied = new Set(this.resolve(layout).map(([c]) => c))
    const starts = this.meetingStarts(
      traces.map(tr => tr.before),
      occupied,
    ).map(q => this.space.address(q))
    const arity = layout.filter(([, r]) => r === 'x' || r === 'y').length
    const roles =
      role !== undefined ? [role] : arity === 2 ? tones.map(String) : [...tones.map(String), 'y']

    let n = 0

    for (const q of starts) {
      for (const r of roles) {
        this.maybeRebuild()

        const full: [string, string][] = [...layout, [q, r]]
        const a = full.filter(([, s]) => s === 'x' || s === 'y').length

        this.runLayout(this.resolve(full), a, 0)
        n++
      }
    }

    return n
  }
}

// ---- replay of a hit by the independent sparse runner, on a fresh space ----

function replay(geometry: Geometry, cell: Cell, hit: Hit): string {
  const space = geometry.make()
  const colors = roundColors(space, hit.order)
  const run: SpaceRun = { space, colors, rule: cell.rule, background: cell.background }
  const read = space.fromAddress(hit.readAddress)
  const table = inputsOf(hit.arity).map(x => {
    const start: Tones = new Map()

    for (const [a, role] of hit.layout) {
      const tone = role === 'x' ? x[0]! : role === 'y' ? x[1]! : Number(role)

      if (tone !== cell.background) {
        start.set(space.fromAddress(a), tone)
      }
    }

    return runRounds(run, start, hit.readRound)[hit.readRound]!.get(read) ?? cell.background
  })

  return tableKey(table)
}

// a hit replayed from its own record: true when the fresh sparse run gives the recorded table
export function replayHit(hit: Hit): boolean {
  const cell = cellsOf().find(c => c.name === hit.cell)!

  return replay(hit.geometry === '{3,4,3,4}' ? HONEYCOMB : FLAT, cell, hit) === hit.table
}

// ---- the census of one geometry ----

type CellResult = {
  geometry: GeometryName
  order: Order
  cell: string
  blind: boolean
  sensitive: boolean
  wireCapable: boolean
  kinds: string
  meetRounds: number
  anchors: number
  candidates: number
  triples: number
  catalog: Catalog
  certified: boolean
  rebuilds: number
  // catalogs at s_0 equal the identity's (orientation-blind cells on the honeycomb only), null when not checked
  translationAgrees: boolean | null
}

function cellsOf(): Cell[] {
  const out: Cell[] = []

  for (const r of pairRuleCensus().rules) {
    const rule = gateRule(r.name, r.table)

    for (const background of BACKGROUNDS) {
      if (!fixesUniform(rule, background)) {
        continue
      }

      const tones = [-1, 0, 1].filter(t => t !== background)
      const kinds: Record<string, ToneKind> = {}

      for (const t of tones) {
        kinds[t] = toneKind(rule, background, t)
      }

      const moving = tones.map(t => kinds[t]!)

      out.push({
        rule,
        background,
        kinds,
        blind: occupancyBlind(rule, background),
        sensitive: orientationSensitive(rule, background),
        wireCapable:
          moving.every(k => MOVING.has(k)) && moving.some(k => k === 'translated'),
        name: `${r.name} b${background}`,
      })
    }
  }

  return out
}

// The bounds of one census pass: depth 2 meets side-locked tones within 2 rounds from every anchor of the radius-1
// ball; depth 3 meets within 1 round from the identity only (its layouts grow as the square of depth 2's).
type Bounds = { depth: number; sideMeet: number; sideAnchorsAll: boolean }

export const DEPTH_TWO: Bounds = { depth: 2, sideMeet: 2, sideAnchorsAll: true }
export const DEPTH_THREE: Bounds = { depth: 3, sideMeet: 1, sideAnchorsAll: false }

function censusOf(
  geometry: Geometry,
  cells: readonly Cell[],
  bounds: Bounds,
  log?: (r: CellResult) => void,
): CellResult[] {
  const out: CellResult[] = []
  const { depth } = bounds

  const emit = (r: CellResult): void => {
    out.push(r)
    log?.(r)
  }

  for (const cell of cells) {
    for (const order of ORDERS) {
      const meetRounds = cell.blind ? 1 : bounds.sideMeet
      const catalog = newCatalog()

      if (!cell.wireCapable) {
        emit({
          geometry: geometry.name,
          order,
          cell: cell.name,
          blind: cell.blind,
          sensitive: cell.sensitive,
          wireCapable: false,
          kinds: Object.values(cell.kinds).join('/'),
          meetRounds,
          anchors: 0,
          candidates: 0,
          triples: 0,
          catalog,
          certified: true,
          rebuilds: 0,
          translationAgrees: null,
        })
        continue
      }

      const unit: Unit = { geometry, cell, order, meetRounds, depth }
      const probe = geometry.make()
      const every = geometry.anchors(probe, cell)
      // the flat anchors are the parity classes, all of them always; the honeycomb's side-locked ball may be cut to
      // the identity
      const anchors = geometry.superset(cell) && !bounds.sideAnchorsAll ? [''] : every

      let candidates = 0
      let triples = 0
      let certified = true
      let rebuilds = 0

      for (const a of anchors) {
        const census = new Census(unit, catalog)
        const r = census.anchor(a)

        candidates += r.candidates
        triples += r.triples
        certified &&= census.certified
        rebuilds += census.rebuilds
      }

      let translationAgrees: boolean | null = null

      if (geometry.name === '{3,4,3,4}' && !cell.sensitive) {
        const shifted = newCatalog()
        const census = new Census({ ...unit, depth: 2 }, shifted)

        census.anchor(census.space.address(census.space.partner(0, 0)))

        const base = depth >= 3 ? newCatalog() : catalog

        if (depth >= 3) {
          new Census({ ...unit, depth: 2 }, base).anchor('')
        }

        translationAgrees =
          [...shifted.unary].sort().join(';') === [...base.unary].sort().join(';') &&
          [...shifted.binary].sort((x, y) => x - y).join(';') === [...base.binary].sort((x, y) => x - y).join(';')
      }

      emit({
        geometry: geometry.name,
        order,
        cell: cell.name,
        blind: cell.blind,
        sensitive: cell.sensitive,
        wireCapable: true,
        kinds: Object.values(cell.kinds).join('/'),
        meetRounds,
        anchors: anchors.length,
        candidates,
        triples,
        catalog,
        certified,
        rebuilds,
        translationAgrees,
      })
    }
  }

  return out
}

// the wire tiles of the radius-2 ball, for every cell and order: none where the table says no wire can exist
function wireGate(geometry: Geometry, cells: readonly Cell[]): { agrees: boolean; found: Map<string, number> } {
  const found = new Map<string, number>()

  let agrees = true

  for (const cell of cells) {
    for (const order of ORDERS) {
      const space = geometry.make()
      const run: SpaceRun = {
        space,
        colors: roundColors(space, order),
        rule: cell.rule,
        background: cell.background,
      }
      const ball = spaceBall(space, 2, 100_000)!.cells
      const n = ball.filter(c => wireAt(run, c, HOLD).ternary).length

      found.set(`${cell.name} ${order[0]}`, n)

      if (n > 0 && !cell.wireCapable) {
        agrees = false
      }
    }
  }

  return { agrees, found }
}

// for a translated-translated cell with M = 1 at the identity, the meeting set must be the 24 round mirrors
function mirrorGate(cell: Cell): boolean {
  return ORDERS.every(order => {
    const space = HONEYCOMB.make()
    const census = new Census({ geometry: HONEYCOMB, cell, order, meetRounds: 1, depth: 2 }, newCatalog())
    const tones = [-1, 0, 1].filter(t => t !== cell.background)
    const runs = tones.map(
      a =>
        trace({
          space: census.space,
          colors: census.colors,
          rule: cell.rule,
          background: cell.background,
          start: new Map([[0, a]]),
          rounds: 1,
          keep: census.keep,
        }).before,
    )
    const got = census
      .meetingStarts(runs, new Set([0]))
      .map(c => census.space.address(c))
      .sort()
    const letters = roundColors(space, order)
    const mirrors = letters
      .map((g, k) => {
        const prefix = letters.slice(0, k)

        return census.space.address(fromWord(census.space, [...prefix, g, ...[...prefix].reverse()]))
      })
      .sort()

    return got.join(';') === [...new Set(mirrors)].join(';')
  })
}

function summarize(results: readonly CellResult[]): Map<string, { unary: Set<string>; binary: Set<number>; hits: Hit[] }> {
  const out = new Map<string, { unary: Set<string>; binary: Set<number>; hits: Hit[] }>()

  for (const r of results) {
    const s = out.get(r.cell) ?? { unary: new Set<string>(), binary: new Set<number>(), hits: [] }

    r.catalog.unary.forEach(k => s.unary.add(k))
    r.catalog.binary.forEach(k => s.binary.add(k))
    s.hits.push(...r.catalog.hits)
    out.set(r.cell, s)
  }

  return out
}

// ---- the Kleene positive control: a planted rule on which the census must find neg ----

// A cell built from a declared pair table on the vacuum, through the same fields as cellsOf.
function plantedCell(name: string, table: Int8Array): Cell {
  const rule = gateRule(name, table)
  const kinds: Record<string, ToneKind> = { '-1': toneKind(rule, 0, -1), '1': toneKind(rule, 0, 1) }
  const moving = Object.values(kinds)

  return {
    rule,
    background: 0,
    kinds,
    blind: occupancyBlind(rule, 0),
    sensitive: orientationSensitive(rule, 0),
    wireCapable: moving.every(k => MOVING.has(k)) && moving.some(k => k === 'translated'),
    name,
  }
}

// The full swap on every pair, except that two off-vacuum tones that meet leave negated: (a, b) -> (-b, -a). It fixes
// the vacuum, both lone tones are translated (a ternary wire), it commutes with the swap (orientation-blind) and it is
// not occupancy-blind. An input x meeting the constant 1 leaves -x on x's onward track, so neg rides a wire at depth 2.
// The plain full swap on every pair is its negative: its tones pass through each other, so it computes no neg.
export const PLANTED_NEG: Int8Array = Int8Array.from({ length: 9 }, (_, p) => {
  const [a, b] = [Math.floor(p / 3) - 1, (p % 3) - 1]

  return a !== 0 && b !== 0 ? pairIndex(-b, -a) : swapPair(p)
})
export const PLAIN_SWAP: Int8Array = Int8Array.from({ length: 9 }, (_, p) => swapPair(p))

// The census of one planted cell on {3,4,3,4} at the given bounds, through censusOf, runLayout and the same target
// match as every real cell: the Kleene targets found, and whether every recorded hit replays on a fresh space.
export function kleeneControl(input: { name: string; table: Int8Array; bounds: Bounds }): {
  cell: Cell
  kleene: string[]
  hits: Hit[]
  replaysAgree: boolean
} {
  const cell = plantedCell(input.name, input.table)
  const results = censusOf(HONEYCOMB, [cell], input.bounds)
  const hits = results.flatMap(x => x.catalog.hits)
  const kleene = [...new Set(hits.map(h => h.target).filter(t => ['neg', 'min', 'max'].includes(t)))].sort()
  const replaysAgree = hits.every(h => replay(HONEYCOMB, cell, h) === h.table)

  return { cell, kleene, hits, replaysAgree }
}

// `only` restricts the census to the named cells (a probe; the experiment runs every cell), `log` reports each result
export function gateCensus(input: { bounds: Bounds; only?: readonly string[]; log?: (r: CellResult) => void }): {
  cells: Cell[]
  honeycomb: CellResult[]
  flat: CellResult[]
  wires: { honeycomb: ReturnType<typeof wireGate>; flat: ReturnType<typeof wireGate> }
  mirrorsAgree: boolean
} {
  const cells = cellsOf()
  const chosen = input.only ? cells.filter(c => input.only!.includes(c.name)) : cells
  const wires = { honeycomb: wireGate(HONEYCOMB, cells), flat: wireGate(FLAT, cells) }
  const mirrorCell = cells.find(c => c.name === 'swap.CBA.swap b0')!
  const mirrorsAgree = mirrorGate(mirrorCell)
  const honeycomb = censusOf(HONEYCOMB, chosen, input.bounds, input.log)
  const flat = censusOf(FLAT, chosen, input.bounds, input.log)

  return { cells, honeycomb, flat, wires, mirrorsAgree }
}

export default experiment({
  id: 'computation/gate-census-3434',
  code: 'E-CMP-0101',
  title:
    'the exact gate census on {3,4,3,4} under the full generator schedule: every layout of two (and, at scale 2, three) tiles whose tones meet, enumerated by the orbit algebra of the round, read for the 27 unary tables, the binary tables and the Kleene connectives (a bounded search: first meeting within M rounds, read up to round M + 2, held 3; no constant in a depth-2 binary layout), against the flat D4 lattice, with a planted Kleene positive control',
  category: 'computation',
  substrates: ['3434'],
  depth: 'L1',
  paper: false,
  run(context) {
    const passes = [assess(gateCensus({ bounds: DEPTH_TWO }), DEPTH_TWO)]

    if ((context.scale ?? 1) >= 2) {
      passes.push(assess(gateCensus({ bounds: DEPTH_THREE }), DEPTH_THREE))
    }

    const gates = passes.every(p => p.gates)

    return verdict({
      status: gates ? 'pass' : 'fail',
      claim: gates
        ? `under the full generator schedule (every round all 24 matchings), ${passes.map(p => p.claim).join('; ')}; the other ${passes[0]!.noWire} of the 56 cells have no ternary wire, so no output rides there under any layout; every census is exhaustive up to left translation for the orientation-blind cells and bounded in the anchor for the side-locked cells, whose word-length orientation is not left invariant (flat D4: exhaustive up to parity-keeping translation)`
        : `a gate failed: ${passes.map(p => p.failed).join('; ')}`,
      metrics: Object.fromEntries(passes.flatMap(p => Object.entries(p.metrics))),
      control: Object.fromEntries(passes.flatMap(p => Object.entries(p.control))),
      notes: `L1, exact. ${passes.map(p => p.notes).join(' ')}`,
    })
  },
})

function assess(
  r: ReturnType<typeof gateCensus>,
  bounds: Bounds,
): {
  gates: boolean
  claim: string
  failed: string
  noWire: number
  metrics: Record<string, number>
  control: Record<string, number>
  notes: string
} {
  const depth = bounds.depth
  const d = `d${depth}`
  const geometries = new Map<GeometryName, Geometry>([
    ['{3,4,3,4}', HONEYCOMB],
    ['{3,4,3,3}', FLAT],
  ])
  const cellByName = new Map(r.cells.map(c => [c.name, c]))
    const all = [...r.honeycomb, ...r.flat]
    const hits = all.flatMap(x => x.catalog.hits)
    const replays = hits.map(h => replay(geometries.get(h.geometry)!, cellByName.get(h.cell)!, h) === h.table)
    const replaysAgree = replays.every(Boolean)
    // a corrupted table must not match: flip the first entry of the first hit's table
    const corruptRejected = hits.length === 0 || (() => {
      const h = hits[0]!
      const t = h.table.split(',').map(Number)

      t[0] = t[0] === 1 ? 0 : 1

      return tableKey(t) !== replay(geometries.get(h.geometry)!, cellByName.get(h.cell)!, h)
    })()
    const switchControl = ['abs', 'negAbs'].every(name =>
      r.honeycomb.some(x => x.cell === 'swap.ABC.swap b0' && x.catalog.hits.some(h => h.target === name)),
    )
    const unrouted = all.reduce((s, x) => s + x.catalog.unrouted, 0)
    const certified = all.every(x => x.certified)
    const translation = r.honeycomb.filter(x => x.translationAgrees !== null).every(x => x.translationAgrees)
    // the Kleene positive control (added after the first run): the planted rule must read neg, and its negative, the
    // plain swap, must read no connective
    const planted = kleeneControl({ name: 'planted.neg b0', table: PLANTED_NEG, bounds })
    const plain = kleeneControl({ name: 'plain.swap b0', table: PLAIN_SWAP, bounds })
    const kleeneControlOk = planted.kleene.includes('neg') && planted.replaysAgree && plain.kleene.length === 0
  const checks: Record<string, boolean> = {
    cells: r.cells.length === 56 && r.cells.filter(c => c.wireCapable).length === 14,
    wiresHoneycomb: r.wires.honeycomb.agrees,
    wiresFlat: r.wires.flat.agrees,
    mirrorsAgree: r.mirrorsAgree,
    envelopesCertified: certified,
    occupancyTheorem: unrouted === 0,
    translationAgrees: translation,
    switchControl,
    kleeneControl: kleeneControlOk,
    replaysAgree,
    corruptRejected,
  }
  const gates = Object.values(checks).every(Boolean)
  const perCell = (results: readonly CellResult[]) => summarize(results.filter(x => x.wireCapable))
  const honeycombCells = perCell(r.honeycomb)
  const flatCells = perCell(r.flat)
  const kleene = (s: Map<string, { hits: Hit[] }>): string[] =>
    [...new Set([...s.values()].flatMap(v => v.hits.map(h => h.target)).filter(t => ['neg', 'min', 'max'].includes(t)))].sort()
  const hk = kleene(honeycombCells)
  const fk = kleene(flatCells)
  const unaryMax = (s: Map<string, { unary: Set<string> }>): number => Math.max(0, ...[...s.values()].map(v => v.unary.size))
  const binaryMax = (s: Map<string, { binary: Set<number> }>): number => Math.max(0, ...[...s.values()].map(v => v.binary.size))
  const row = (name: string, s: { unary: Set<string>; binary: Set<number>; hits: Hit[] }): string =>
    `${name}: ${s.unary.size} unary, ${s.binary.size} binary${
      s.hits.length ? ` [${[...new Set(s.hits.map(h => h.target))].sort().join(' ')}]` : ''
    }`
  const layouts = all.reduce((s, x) => s + x.catalog.layouts, 0)
  const runs = all.reduce((s, x) => s + x.catalog.runs, 0)
  const sizes = (results: readonly CellResult[]): string =>
    results
      .filter(x => x.wireCapable)
      .map(x => `${x.cell} ${x.order[0]} M${x.meetRounds} a${x.anchors} c${x.candidates}${depth >= 3 ? ` t${x.triples}` : ''}`)
      .join('; ')
  const shape =
    depth === 2
      ? `depth 2 (every layout of two tiles whose tones meet, first meeting within 1 round for the occupancy-blind cells, which is every meeting time, and within ${bounds.sideMeet} rounds from the 25 anchors of the radius-1 ball for the side-locked cells; read to ${READ_AFTER} rounds after, held ${HOLD})`
      : `depth 3 (every layout of three tiles in which two meet and the third meets their joint run, first meetings within 1 round, side-locked cells from the identity only; read to ${READ_AFTER} rounds after, held ${HOLD})`

  return {
    gates,
    claim: `bounded, not a no-go: at ${shape} the 14 wire-capable cells realize on {3,4,3,4} the Kleene connectives ${hk.length ? hk.join(', ') : 'none'} (at most ${unaryMax(honeycombCells)} of the 27 unary tables and ${binaryMax(honeycombCells)} binary tables in one cell, in ${layouts} layouts), and on flat D4 ${fk.length ? fk.join(', ') : 'none'} (at most ${unaryMax(flatCells)} unary, ${binaryMax(flatCells)} binary)${depth === 2 ? '; at depth 2 a binary layout is its two inputs with no constant, so min and max are tested without constants only' : ''}; the planted Kleene control reads ${planted.kleene.join(', ') || 'nothing'} through the same census and the plain swap reads ${plain.kleene.join(', ') || 'no connective'}`,
    failed: `depth ${depth}: ${Object.entries(checks).filter(([, v]) => !v).map(([k]) => k).join(', ')}`,
    noWire: r.cells.filter(c => !c.wireCapable).length,
    metrics: {
      [`${d}Layouts`]: layouts,
      [`${d}Runs`]: runs,
      [`${d}HoneycombKleene`]: hk.length,
      [`${d}FlatKleene`]: fk.length,
      [`${d}HoneycombUnaryMax`]: unaryMax(honeycombCells),
      [`${d}FlatUnaryMax`]: unaryMax(flatCells),
      [`${d}Hits`]: hits.length,
      [`${d}PlantedKleene`]: planted.kleene.length,
      [`${d}PlainSwapKleene`]: plain.kleene.length,
      cells: r.cells.length,
      wireCapable: r.cells.filter(c => c.wireCapable).length,
      sensitive: r.cells.filter(c => c.sensitive).length,
    },
    control: Object.fromEntries(Object.entries(checks).map(([k, v]) => [`${d}${k[0]!.toUpperCase()}${k.slice(1)}`, v ? 1 : 0])),
    notes: `Depth ${depth}. Planted Kleene control: ${planted.hits.map(h => `${h.target} ${h.order} read ${h.readAddress || 'origin'}@${h.readRound} from ${h.layout.map(([a, role]) => `${a || 'origin'}=${role}`).join(' ')}`).join('; ') || 'none'}. {3,4,3,4} per cell (both orders pooled): ${[...honeycombCells].map(([n, s]) => row(n, s)).join('; ')}. D4: ${[...flatCells].map(([n, s]) => row(n, s)).join('; ')}. Sizes (cell, order, M, anchors, candidates): {3,4,3,4} ${sizes(r.honeycomb)}; D4 ${sizes(r.flat)}. Wire tiles on the radius-2 ball (honeycomb): ${[...r.wires.honeycomb.found].filter(([, n]) => n > 0).map(([k, n]) => `${k} ${n}`).join(', ')}; D4: ${[...r.wires.flat.found].filter(([, n]) => n > 0).map(([k, n]) => `${k} ${n}`).join(', ')}. Hits: ${hits.map(h => `${h.target} ${h.geometry} ${h.cell} ${h.order} read ${h.readAddress || 'origin'}@${h.readRound} from ${h.layout.map(([a, role]) => `${a || 'origin'}=${role}`).join(' ')}`).join('; ') || 'none'}.`,
  }
}
