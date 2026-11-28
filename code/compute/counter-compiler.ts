// A compiler from any 3-counter program to an origin controller of the reversible counter rule on {3,4,3,4}.
//
// A 3-counter program is a list of instructions over counters 0, 1, 2 (Minsky's machine):
//
//   inc j, next          c_j += 1, go to next
//   dec j, next, zero    if c_j = 0 go to zero, else c_j -= 1 and go to next
//   halt
//
// The compiled controller sits on cell 0 and drives the homogeneous rule U_rev = S o L of code/compute/counter-ray.ts
// on every other cell. It uses exactly three pieces of the Bennett controller in that file and nothing else:
//
//   - the INC macro on the ray of counter j (launch F, then G 6 beats later, absorb Fr then Gr 10 beats apart),
//   - the DEC macro on the ray of counter j (launch H, then G 10 beats later, absorb Hr then Fr 6 beats apart),
//   - the local zero test: at an even beat, c_j = 0 iff the minus port of ray j on cell 0 holds M,
//
// with the same two park lines (work tokens wait on PARK_WAIT and absorbed returns land on PARK_LAND) and the same
// schedule. Between macros there is one plain beat (the line map on cell 0, no launch or absorb), so every instruction
// is dispatched at an even beat, as in the Bennett controller.
//
// The compiled controller is plain data: one row per controller state, 1 + 2n rows for n instructions.
//
//   row 0           start: one plain beat, then row 2 (the odd row of instruction 0)
//   row 1 + 2i      the even row of instruction i: its dispatch beat, then its macro (sub-state launch, ret)
//   row 2 + 2i      the odd row of instruction i: one plain beat, then row 1 + 2i
//
// An inc row exits to the odd row of next; a dec row exits to the odd row of next, or on a zero test that reads M takes
// one plain beat to the odd row of zero; a halt row has no forward step. Bennett's program compiles to the 17-phase
// controller of counter-ray.ts state for state (BENNETT_PROGRAM, bennettRowOf).
//
// Encoding (the Bennett one): counter j with value c is one M on the minus port of cell k_s^(2c) of the ray of slot s
// (slots 0, 1, 4 for counters 0, 1, 2), and the two work tokens are M on cell 0's ports PARK_WAIT, at even beats. Five
// particles in all. Timing per instruction from dispatch to the next dispatch: inc 4c + 12 beats, dec 4c + 8, a zero
// test 2, start 2, with c the counter's value at dispatch (measured, see test/experiment/computation/counter-compiler-
// 3434.ts).
//
// No reversal is claimed: a general program merges states (two instructions jumping to one), so the compiled system
// is only forward deterministic.

import {
  BASE_CENTER,
  EMPTY,
  F,
  FR,
  G,
  GR,
  H,
  HR,
  LINES,
  M,
  PARK_LAND,
  PARK_WAIT,
  SLOT_COUNT,
  TRANSPORTS,
  cellLineMap,
  frameMul,
  type Frame,
  type Z2,
} from '@/code/compute/counter-ray'

// ---------------------------------------------------------------------------------------------------------------
// Programs

export type Instruction =
  | { readonly op: 'inc'; readonly counter: number; readonly next: number }
  | { readonly op: 'dec'; readonly counter: number; readonly next: number; readonly zero: number }
  | { readonly op: 'halt' }

export type Program = readonly Instruction[]

export const COUNTER_COUNT = 3

// Bennett's program on (c1, c2, c3) = counters (0, 1, 2): loop 1 while c1 > 0 (DEC c1, INC c2 twice, INC c3), then
// loop 2 while c3 > 0 (DEC c3, INC c1), so (c1, c2, c3) goes to (c1 + c3, c2 + 2 c1, 0).
export const BENNETT_PROGRAM: Program = [
  { op: 'dec', counter: 0, next: 1, zero: 4 },
  { op: 'inc', counter: 1, next: 2 },
  { op: 'inc', counter: 1, next: 3 },
  { op: 'inc', counter: 2, next: 0 },
  { op: 'dec', counter: 2, next: 5, zero: 6 },
  { op: 'inc', counter: 0, next: 4 },
  { op: 'halt' },
]

// The direct interpreter: one instruction. Returns null at halt.
export function interpretStep(
  program: Program,
  pc: number,
  counters: readonly number[],
): { readonly pc: number; readonly counters: number[] } | null {
  const ins = program[pc]!

  if (ins.op === 'halt') {
    return null
  }

  const out = counters.slice()

  if (ins.op === 'inc') {
    out[ins.counter] = out[ins.counter]! + 1

    return { pc: ins.next, counters: out }
  }

  if (out[ins.counter] === 0) {
    return { pc: ins.zero, counters: out }
  }

  out[ins.counter] = out[ins.counter]! - 1

  return { pc: ins.next, counters: out }
}

// ---------------------------------------------------------------------------------------------------------------
// The compiled controller: a transition table

export type ControlRow =
  | { readonly kind: 'start'; readonly next: number }
  | { readonly kind: 'odd'; readonly pc: number; readonly next: number }
  | { readonly kind: 'inc'; readonly pc: number; readonly counter: number; readonly exit: number }
  | { readonly kind: 'dec'; readonly pc: number; readonly counter: number; readonly exit: number; readonly zero: number }
  | { readonly kind: 'halt'; readonly pc: number }

export interface CompiledProgram {
  readonly instructions: number
  readonly rows: readonly ControlRow[]
}

export const START_ROW = 0
export const evenRow = (pc: number): number => 1 + 2 * pc
export const oddRow = (pc: number): number => 2 + 2 * pc

function isIndex(v: unknown, size: number): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < size
}

// Throws on a program that is not a 3-counter program: empty, an unknown op, a counter outside 0..2, a jump target
// outside the program.
export function compileProgram(program: Program): CompiledProgram {
  const n = program.length

  if (n === 0) {
    throw new Error('counter compiler: empty program')
  }

  const rows: ControlRow[] = [{ kind: 'start', next: oddRow(0) }]

  program.forEach((ins, pc) => {
    const where = `instruction ${pc}`

    if (ins.op === 'halt') {
      rows.push({ kind: 'halt', pc })
    } else if (ins.op === 'inc') {
      if (!isIndex(ins.counter, COUNTER_COUNT) || !isIndex(ins.next, n)) {
        throw new Error(`counter compiler: ${where} inc has a counter or target out of range`)
      }

      rows.push({ kind: 'inc', pc, counter: ins.counter, exit: oddRow(ins.next) })
    } else if (ins.op === 'dec') {
      if (!isIndex(ins.counter, COUNTER_COUNT) || !isIndex(ins.next, n) || !isIndex(ins.zero, n)) {
        throw new Error(`counter compiler: ${where} dec has a counter or target out of range`)
      }

      rows.push({ kind: 'dec', pc, counter: ins.counter, exit: oddRow(ins.next), zero: oddRow(ins.zero) })
    } else {
      throw new Error(`counter compiler: ${where} has an unknown op`)
    }

    rows.push({ kind: 'odd', pc, next: evenRow(pc) })
  })

  return { instructions: n, rows }
}

// ---------------------------------------------------------------------------------------------------------------
// The macro schedule and the counter rays, as in code/compute/counter-ray.ts

export interface MacroSchedule {
  // the pulse launched from park 0 at macro beat 0
  readonly first: number
  // the macro beat at which G is launched from park 1
  readonly launchG: number
  // the first return, absorbed into park 0
  readonly ret1: number
  // beats from the first absorb to the second
  readonly retDone: number
  // the second return, absorbed into park 1; the macro then exits
  readonly ret2: number
}

export interface MacroSchedules { readonly inc: MacroSchedule; readonly dec: MacroSchedule }

export const MACRO_SCHEDULES: MacroSchedules = {
  inc: { first: F, launchG: 6, ret1: FR, retDone: 10, ret2: GR },
  dec: { first: H, launchG: 10, ret1: HR, retDone: 6, ret2: FR },
}

// counter j lives on line COUNTER_LINES[j] of every cell: (plus, minus) = (0, 3), (1, 2), (4, 7)
export const COUNTER_LINES: readonly (readonly [number, number])[] = [LINES[0]!, LINES[1]!, LINES[2]!]

export interface CompiledState {
  readonly row: number
  readonly launch: number
  readonly ret: number
}

export const compiledStart: CompiledState = { row: START_ROW, launch: 0, ret: 0 }

export interface CompiledStep {
  readonly ports: Uint8Array
  readonly state: CompiledState
}

function guard(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`counter compiler controller: ${msg}`)
  }
}

const at = (row: number, launch = 0, ret = 0): CompiledState => ({ row, launch, ret })

function macroBeat(
  portsIn: ArrayLike<number>,
  row: number,
  launch: number,
  ret: number,
  counter: number,
  schedule: MacroSchedule,
  exit: number,
): CompiledStep {
  const pre = Uint8Array.from(portsIn)
  const [plus, minus] = COUNTER_LINES[counter]!
  const { first, launchG, ret1, retDone, ret2 } = schedule

  // 1. launch before L
  let nextLaunch = launch

  if (launch === 0) {
    guard(pre[PARK_WAIT[0]] === M && pre[plus] === EMPTY, `row ${row} launch 0`)
    pre[PARK_WAIT[0]] = EMPTY
    pre[plus] = first
    nextLaunch = 1
  } else if (launch < launchG) {
    nextLaunch = launch + 1
  } else if (launch === launchG) {
    guard(pre[PARK_WAIT[1]] === M && pre[plus] === EMPTY, `row ${row} launch G`)
    pre[PARK_WAIT[1]] = EMPTY
    pre[plus] = G
    nextLaunch = launchG + 1
  }

  // 2. the homogeneous line map on all 12 lines
  const out = cellLineMap(pre)

  // 3. absorb returns after L
  if (ret === 0) {
    if (out[minus] === ret1) {
      guard(out[PARK_LAND[0]] === EMPTY, `row ${row} park 0 free`)
      out[minus] = EMPTY
      out[PARK_LAND[0]] = M

      return { ports: out, state: at(row, nextLaunch, 1) }
    }

    return { ports: out, state: at(row, nextLaunch, 0) }
  }

  if (ret < retDone) {
    return { ports: out, state: at(row, nextLaunch, ret + 1) }
  }

  guard(out[minus] === ret2 && out[PARK_LAND[1]] === EMPTY, `row ${row} second return`)
  out[minus] = EMPTY
  out[PARK_LAND[1]] = M

  return { ports: out, state: at(exit) }
}

// One forward beat of cell 0 under the compiled controller, before S. Throws at a halt row.
export function compiledForward(
  portsIn: ArrayLike<number>,
  state: CompiledState,
  compiled: CompiledProgram,
  schedules: MacroSchedules = MACRO_SCHEDULES,
): CompiledStep {
  const { row, launch, ret } = state
  const r = compiled.rows[row]

  guard(r !== undefined, `no row ${row}`)

  const plain = (next: number): CompiledStep => ({ ports: cellLineMap(portsIn), state: at(next) })

  switch (r!.kind) {
    case 'start':
    case 'odd':
      return plain(r!.next)
    case 'inc':
      return macroBeat(portsIn, row, launch, ret, r!.counter, schedules.inc, r!.exit)
    case 'dec':
      // the local zero test, at the dispatch beat only
      if (launch === 0 && ret === 0 && portsIn[COUNTER_LINES[r!.counter]![1]] === M) {
        return plain(r!.zero)
      }

      return macroBeat(portsIn, row, launch, ret, r!.counter, schedules.dec, r!.exit)
    case 'halt':
      throw new Error('counter compiler controller: no forward step at a halt row')
  }
}

// A dispatch beat: an even row (an instruction row) at macro sub-state (0, 0).
export function isDispatch(state: CompiledState, compiled: CompiledProgram): boolean {
  const r = compiled.rows[state.row]!

  return r.kind !== 'start' && r.kind !== 'odd' && state.launch === 0 && state.ret === 0
}

// The Bennett controller's state in the compiled table of BENNETT_PROGRAM: phase to row.
export const BENNETT_ROW_OF: Readonly<Record<string, number>> = {
  start: START_ROW,
  loop1HeadOdd: oddRow(0),
  loop1DispatchEven: evenRow(0),
  loop1Dec1: evenRow(0),
  loop1Dec1Odd: oddRow(1),
  loop1Inc2a: evenRow(1),
  loop1Inc2aOdd: oddRow(2),
  loop1Inc2b: evenRow(2),
  loop1Inc2bOdd: oddRow(3),
  loop1Inc3: evenRow(3),
  loop2HeadOdd: oddRow(4),
  loop2DispatchEven: evenRow(4),
  loop2Dec3: evenRow(4),
  loop2Dec3Odd: oddRow(5),
  loop2Inc1: evenRow(5),
  haltOdd: oddRow(6),
  haltEven: evenRow(6),
}

// ---------------------------------------------------------------------------------------------------------------
// The honeycomb, lazily: cells keyed by their exact center, and the coupled system

export type Mesh = Map<number, Uint8Array>

export interface CounterHoneycomb {
  // the cell across slot s of cell `dock` (cell `dock` times k_s)
  step(dock: number, slot: number): number
  // cell k_s^n on the plus ray of counter j's line, n >= 0
  rayCell(counter: number, n: number): number
  cells(): number
}

const z2Add = (u: Z2, v: Z2): Z2 => [u[0] + v[0], u[1] + v[1]]
const z2Mul = (u: Z2, v: Z2): Z2 => [u[0] * v[0] + 2n * u[1] * v[1], u[0] * v[1] + u[1] * v[0]]

function centerKey(frame: Frame): string {
  return frame
    .map(row => {
      let s: Z2 = [0n, 0n]

      for (let k = 0; k < 5; k++) {
        s = z2Add(s, z2Mul(row[k]!, BASE_CENTER[k]!))
      }

      return `${s[0]},${s[1]}`
    })
    .join(';')
}

export function makeCounterHoneycomb(): CounterHoneycomb {
  const identity: Frame = TRANSPORTS[0]!.map((_, i) =>
    TRANSPORTS[0]!.map((__, j): Z2 => (i === j ? [1n, 0n] : [0n, 0n])),
  )
  const frames: Frame[] = [identity]
  const ids = new Map<string, number>([[centerKey(identity), 0]])
  const neighbors: Int32Array[] = [new Int32Array(SLOT_COUNT).fill(-1)]
  const rays: number[][] = COUNTER_LINES.map(() => [0])

  const step = (dock: number, slot: number): number => {
    const cached = neighbors[dock]![slot]!

    if (cached >= 0) {
      return cached
    }

    const next = frameMul(frames[dock]!, TRANSPORTS[slot]!)
    const key = centerKey(next)
    let id = ids.get(key)

    if (id === undefined) {
      id = frames.length
      ids.set(key, id)
      frames.push(next)
      neighbors.push(new Int32Array(SLOT_COUNT).fill(-1))
    }

    neighbors[dock]![slot] = id

    return id
  }

  const rayCell = (counter: number, n: number): number => {
    const ray = rays[counter]!
    const plus = COUNTER_LINES[counter]![0]

    while (ray.length <= n) {
      ray.push(step(ray[ray.length - 1]!, plus))
    }

    return ray[n]!
  }

  return { step, rayCell, cells: () => frames.length }
}

// The encoded configuration of counters (c0, c1, c2) at an even beat: five M.
export function encodeCounters(hc: CounterHoneycomb, counters: readonly number[]): Mesh {
  const mesh: Mesh = new Map()
  const put = (dock: number, slot: number): void => {
    let ports = mesh.get(dock)

    if (!ports) {
      ports = new Uint8Array(SLOT_COUNT)
      mesh.set(dock, ports)
    }

    guard(ports[slot] === EMPTY, `encode collision at cell ${dock} slot ${slot}`)
    ports[slot] = M
  }

  counters.forEach((c, j) => put(hc.rayCell(j, 2 * c), COUNTER_LINES[j]![1]))
  put(0, PARK_WAIT[0])
  put(0, PARK_WAIT[1])

  return mesh
}

// One beat of the coupled system: cell 0 by `origin` (a controller beat before S), every other cell by L, then S.
export function stepMesh(
  hc: CounterHoneycomb,
  mesh: Mesh,
  origin: (ports: Uint8Array) => Uint8Array,
): Mesh {
  const out: Mesh = new Map()
  const put = (dock: number, slot: number, v: number): void => {
    let ports = out.get(dock)

    if (!ports) {
      ports = new Uint8Array(SLOT_COUNT)
      out.set(dock, ports)
    }

    guard(ports[slot] === EMPTY, `stream collision at cell ${dock} slot ${slot}`)
    ports[slot] = v
  }

  const dock0 = origin(mesh.get(0) ?? new Uint8Array(SLOT_COUNT))

  for (let s = 0; s < SLOT_COUNT; s++) {
    if (dock0[s] !== EMPTY) {
      put(hc.step(0, s), s, dock0[s]!)
    }
  }

  for (const [dock, ports] of mesh) {
    if (dock === 0) {
      continue
    }

    const lm = cellLineMap(ports)

    for (let s = 0; s < SLOT_COUNT; s++) {
      if (lm[s] !== EMPTY) {
        put(hc.step(dock, s), s, lm[s]!)
      }
    }
  }

  return out
}

export function meshOccupation(mesh: Mesh): number {
  let n = 0

  for (const ports of mesh.values()) {
    for (let s = 0; s < SLOT_COUNT; s++) {
      if (ports[s] !== EMPTY) {
        n++
      }
    }
  }

  return n
}

// the number of (cell, slot) ports whose symbols differ
export function meshDifference(a: Mesh, b: Mesh): number {
  let diffs = 0
  const docks = new Set<number>([...a.keys(), ...b.keys()])

  for (const d of docks) {
    const pa = a.get(d)
    const pb = b.get(d)

    for (let s = 0; s < SLOT_COUNT; s++) {
      if ((pa ? pa[s]! : EMPTY) !== (pb ? pb[s]! : EMPTY)) {
        diffs++
      }
    }
  }

  return diffs
}

// The predicted beats from one dispatch to the next: inc 4c + 12, dec 4c + 8 (c > 0), zero test 2.
export function predictedBeats(ins: Instruction, counters: readonly number[]): number {
  if (ins.op === 'halt') {
    return 0
  }

  const c = counters[ins.counter]!

  if (ins.op === 'inc') {
    return 4 * c + 12
  }

  return c === 0 ? 2 : 4 * c + 8
}
