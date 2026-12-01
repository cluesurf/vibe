// A compiled origin controller runs every 3-counter program of at most 4 instructions (plus Bennett's and five more
// structured programs) on the reversible counter rule of {3,4,3,4}, checked against a direct interpreter, with counters
// at most 6. The general statement, for every program and counter vector, is the Lean theorem
// thm_universality_honeycomb (code/proof/Vibe/Compute/CounterUniversality3434.lean), about Lean's compile.
//
// THE MODEL. code/compute/counter-compiler.ts compiles a 3-counter program (inc j next; dec j next zero; halt) into a
// transition table for cell 0: a start row, and for each instruction an even row (its dispatch beat and its INC or
// DEC macro) and an odd row (one plain beat). It reuses the INC and DEC macros, the two park lines and the local zero
// test of the Bennett controller in code/compute/counter-ray.ts, and nothing else. Every other cell runs the
// homogeneous rule U_rev = S o L. Cells are exact frames over Z[sqrt 2], keyed by their center. Counter j with value
// c is one M on the minus port of cell k_s^(2c) of its ray (slots 0, 1, 4), the two work tokens wait on cell 0.
//
// THE READINGS, fixed before the first run:
//   R1  rejection: the compiler refuses an empty program, an unknown op, a counter outside 0..2 and a jump target
//       outside the program (six malformed programs, NEGATIVE CONTROL 1).
//   R2  Bennett as an instance: the compiled Bennett program and counter-ray.ts's controllerForward run in lockstep
//       on the honeycomb from every start (c1, c2, c3) with counters at most START_MAX (6), 343 starts, to halt. At
//       every beat the two meshes are equal port for port and the Bennett state maps to the compiled state
//       (BENNETT_ROW_OF, same launch and ret). The three runs of the standalone verifier give T = 6, 354, 746.
//   R3  the structured family, one continuous honeycomb run per program and start (343 starts each, at most
//       DISPATCH_LIMIT (200) dispatches): Bennett, transfer, add, doubling, a pair of loops on two counters that
//       never halts, and inc-then-dec on one counter. At every dispatch beat the beat is even, the controller is on
//       the even row of the interpreter's pc, the mesh equals the encoding of the interpreter's counters port for
//       port, and the beats since the last dispatch equal the prediction (inc 4c + 12, dec 4c + 8, zero test 2,
//       start 2). At every beat the occupation is 5 and no two particles stream into one port. A halting run halts at
//       the interpreter's halt; the non-halting program reaches the limit with neither halted.
//   R4  every program of at most 4 instructions over 3 counters up to symmetry (relabelling instructions other than
//       0, permuting counters; canonical form: instruction labels in breadth-first order from 0 with next before
//       zero, every instruction reachable, counters numbered by first use), from every start with counters at most
//       6, run for at most STEP_LIMIT (24) instructions. A honeycomb run from a dispatch beat is a deterministic
//       function of the encoded mesh (verified equal to the encoding at each dispatch), the controller row and its
//       sub-state (0, 0), and the row's next and zero targets only rename the row it lands on. So each instruction
//       segment (op, counter, all three counter values) is run once on the honeycomb, checked as in R3 (mesh,
//       landing row, beats, occupation, even beat), and cached; the program runs then walk the interpreter and use
//       the checked segments. The key is the whole counter vector, so no locality of the macros is assumed.
//   NEGATIVE CONTROL 2  two corrupted controllers must fail the R3 check: the INC macro with G launched at beat 5
//       instead of 6 (on every Bennett start whose run executes an inc), and the compiled Bennett table with the
//       branches of its first dec swapped (on every start).
//
// GATES, each able to fail: R1 all six rejected and every structured and enumerated program compiled; R2 equality at
// every beat on all 343 starts, the three verifier times, and the output (c1 + c3, c2 + 2 c1, 0); R3 every check at
// every dispatch and beat, halts as the interpreter does; R4 every segment passes and every run completes; the two
// corruptions detected as stated. Verdict: pass if every gate holds, fail otherwise.
//
// KILL RULE, stated before the run: if the compiled controller needs any ray behavior outside the INC and DEC
// macros and the zero test (a failure the compiler can only fix by a new launch, wait or absorb), the generic
// compiler is rejected, and the result stays the Bennett instance alone.
//
// FIRST RUN, 2026-11-28 (tmp/counter-compiler.log, 23 s): pass on every gate, the kill rule did not fire. Bennett
// lockstep 343 of 343; the family 2,058 of 2,058 runs over 1,907,738 beats; 154,832 canonical programs (3, 52, 2,257
// and 152,520 for 1 to 4 instructions) times 343 starts, 26,709 distinct segments, 0 failures; the late G detected on
// 336 of the 336 starts that run an inc, the swapped branch on 343 of 343.
//
// DETERMINISM: every start and program is enumerated in a fixed order. No random number anywhere. Depth L1: the
// model's own rule run exactly, against an independent interpreter, with rejection and corruption controls.

import {
  BENNETT_PROGRAM,
  BENNETT_ROW_OF,
  COUNTER_COUNT,
  COUNTER_LINES,
  MACRO_SCHEDULES,
  compileProgram,
  compiledForward,
  compiledStart,
  encodeCounters,
  evenRow,
  interpretStep,
  isDispatch,
  makeCounterHoneycomb,
  meshDifference,
  meshOccupation,
  predictedBeats,
  stepMesh,
  type CompiledProgram,
  type CompiledState,
  type CounterHoneycomb,
  type Instruction,
  type MacroSchedules,
  type Mesh,
  type Program,
} from '@/code/compute/counter-compiler'
import { M, controllerForward, type ControllerState } from '@/code/compute/counter-ray'
import { experiment } from '@/test/scaffold/suite'
import { verdict } from '@/test/scaffold/verdict'

const START_MAX = 6
const DISPATCH_LIMIT = 200
const STEP_LIMIT = 24
const MAX_PROGRAM = 4
const BOX = START_MAX + STEP_LIMIT + 1

const STARTS: readonly (readonly number[])[] = (() => {
  const out: number[][] = []

  for (let a = 0; a <= START_MAX; a++) {
    for (let b = 0; b <= START_MAX; b++) {
      for (let c = 0; c <= START_MAX; c++) {
        out.push([a, b, c])
      }
    }
  }

  return out
})()

const FAMILY: readonly { readonly name: string; readonly program: Program; readonly halts: boolean }[] = [
  { name: 'bennett', program: BENNETT_PROGRAM, halts: true },
  {
    name: 'transfer',
    program: [{ op: 'dec', counter: 0, next: 1, zero: 2 }, { op: 'inc', counter: 1, next: 0 }, { op: 'halt' }],
    halts: true,
  },
  {
    name: 'add',
    program: [
      { op: 'dec', counter: 0, next: 1, zero: 2 },
      { op: 'inc', counter: 2, next: 0 },
      { op: 'dec', counter: 1, next: 3, zero: 4 },
      { op: 'inc', counter: 2, next: 2 },
      { op: 'halt' },
    ],
    halts: true,
  },
  {
    name: 'doubling',
    program: [
      { op: 'dec', counter: 0, next: 1, zero: 3 },
      { op: 'inc', counter: 1, next: 2 },
      { op: 'inc', counter: 1, next: 0 },
      { op: 'halt' },
    ],
    halts: true,
  },
  {
    // move counter 0 into counter 1, then back, forever
    name: 'loop2',
    program: [
      { op: 'dec', counter: 0, next: 1, zero: 2 },
      { op: 'inc', counter: 1, next: 0 },
      { op: 'dec', counter: 1, next: 3, zero: 0 },
      { op: 'inc', counter: 0, next: 2 },
    ],
    halts: false,
  },
  {
    name: 'incDec',
    program: [
      { op: 'inc', counter: 2, next: 1 },
      { op: 'dec', counter: 2, next: 2, zero: 2 },
      { op: 'dec', counter: 1, next: 3, zero: 3 },
      { op: 'halt' },
    ],
    halts: true,
  },
]

const MALFORMED: readonly Program[] = [
  [],
  [{ op: 'inc', counter: 3, next: 0 }],
  [{ op: 'inc', counter: -1, next: 0 }],
  [{ op: 'inc', counter: 0, next: 1 }],
  [{ op: 'dec', counter: 0, next: 0, zero: 2 }, { op: 'halt' }],
  [{ op: 'jump', counter: 0, next: 0 } as unknown as Instruction],
]

// ---------------------------------------------------------------------------------------------------------------
// R3: one continuous run against the interpreter

interface RunResult {
  readonly ok: boolean
  readonly failure: string
  readonly dispatches: number
  readonly beats: number
  readonly halted: boolean
  readonly counters: readonly number[]
  readonly executedInc: boolean
}

function runAgainstInterpreter(
  hc: CounterHoneycomb,
  program: Program,
  compiled: CompiledProgram,
  start: readonly number[],
  schedules: MacroSchedules,
): RunResult {
  let mesh: Mesh = encodeCounters(hc, start)
  let state: CompiledState = compiledStart
  let interp: { pc: number; counters: number[] } = { pc: 0, counters: start.slice() }
  let beat = 0
  let lastDispatch = 0
  let dispatches = 0
  let expectedBeats = 2
  let executedInc = false
  const fail = (failure: string, halted = false): RunResult => ({
    ok: false,
    failure,
    dispatches,
    beats: beat,
    halted,
    counters: interp.counters,
    executedInc,
  })

  try {
    for (;;) {
      const origin = (ports: Uint8Array): Uint8Array => {
        const r = compiledForward(ports, state, compiled, schedules)

        state = r.state

        return r.ports
      }

      mesh = stepMesh(hc, mesh, origin)
      beat++

      if (meshOccupation(mesh) !== 5) {
        return fail(`occupation ${meshOccupation(mesh)} at beat ${beat}`)
      }

      if (!isDispatch(state, compiled)) {
        if (beat - lastDispatch > 4 * BOX * 4 + 64) {
          return fail(`no dispatch by beat ${beat}`)
        }

        continue
      }

      dispatches++

      if (beat % 2 !== 0) {
        return fail(`odd dispatch beat ${beat}`)
      }

      if (state.row !== evenRow(interp.pc)) {
        return fail(`row ${state.row} at dispatch ${dispatches}, interpreter pc ${interp.pc}`)
      }

      if (beat - lastDispatch !== expectedBeats) {
        return fail(`interval ${beat - lastDispatch}, predicted ${expectedBeats}, dispatch ${dispatches}`)
      }

      const diff = meshDifference(mesh, encodeCounters(hc, interp.counters))

      if (diff !== 0) {
        return fail(`mesh differs from the encoding in ${diff} ports at dispatch ${dispatches}`)
      }

      lastDispatch = beat

      const ins = program[interp.pc]!

      if (ins.op === 'halt') {
        return { ok: true, failure: '', dispatches, beats: beat, halted: true, counters: interp.counters, executedInc }
      }

      if (dispatches >= DISPATCH_LIMIT) {
        return { ok: true, failure: '', dispatches, beats: beat, halted: false, counters: interp.counters, executedInc }
      }

      executedInc ||= ins.op === 'inc'
      expectedBeats = predictedBeats(ins, interp.counters)
      interp = interpretStep(program, interp.pc, interp.counters)!
    }
  } catch (e) {
    return fail(`threw: ${(e as Error).message}`)
  }
}

// The counters read off an even-beat mesh: the c with M on the minus port of ray cell 2c, or -1 when there is not
// exactly one; and the whole mesh must be that encoding.
function decodeCounters(hc: CounterHoneycomb, mesh: Mesh): number[] {
  const out = COUNTER_LINES.map(([, minus], j) => {
    const found: number[] = []

    for (let c = 0; c < 2 * BOX; c++) {
      if (mesh.get(hc.rayCell(j, 2 * c))?.[minus] === M) {
        found.push(c)
      }
    }

    return found.length === 1 ? found[0]! : -1
  })

  return out.every(c => c >= 0) && meshDifference(mesh, encodeCounters(hc, out)) === 0 ? out : [-1, -1, -1]
}

// ---------------------------------------------------------------------------------------------------------------
// R2: the compiled Bennett table against counter-ray.ts's controller, in lockstep

function bennettLockstep(
  hc: CounterHoneycomb,
  compiled: CompiledProgram,
  start: readonly number[],
): { readonly ok: boolean; readonly failure: string; readonly beats: number; readonly out: readonly number[] } {
  let meshA: Mesh = encodeCounters(hc, start)
  let meshB: Mesh = encodeCounters(hc, start)
  let a: CompiledState = compiledStart
  let b: ControllerState = { phase: 'start', launch: 0, ret: 0 }
  let beat = 0

  try {
    while (b.phase !== 'haltEven') {
      meshA = stepMesh(hc, meshA, ports => {
        const r = compiledForward(ports, a, compiled)

        a = r.state

        return r.ports
      })
      meshB = stepMesh(hc, meshB, ports => {
        const r = controllerForward(ports, b)

        b = r.controller

        return r.ports
      })
      beat++

      if (meshDifference(meshA, meshB) !== 0) {
        return { ok: false, failure: `meshes differ at beat ${beat}`, beats: beat, out: [] }
      }

      if (BENNETT_ROW_OF[b.phase] !== a.row || b.launch !== a.launch || b.ret !== a.ret) {
        return { ok: false, failure: `state ${b.phase} vs row ${a.row} at beat ${beat}`, beats: beat, out: [] }
      }

      if (beat > 20000) {
        return { ok: false, failure: 'no halt', beats: beat, out: [] }
      }
    }
  } catch (e) {
    return { ok: false, failure: `threw: ${(e as Error).message}`, beats: beat, out: [] }
  }

  return { ok: true, failure: '', beats: beat, out: decodeCounters(hc, meshA) }
}

// ---------------------------------------------------------------------------------------------------------------
// R4: the enumeration and the segment cache

function instructionCount(n: number): number {
  return 1 + COUNTER_COUNT * n + COUNTER_COUNT * n * n
}

function decodeInstruction(code: number, n: number): Instruction {
  if (code === 0) {
    return { op: 'halt' }
  }

  if (code <= COUNTER_COUNT * n) {
    const k = code - 1

    return { op: 'inc', counter: Math.floor(k / n), next: k % n }
  }

  const k = code - 1 - COUNTER_COUNT * n

  return { op: 'dec', counter: Math.floor(k / (n * n)), next: Math.floor(k / n) % n, zero: k % n }
}

function isCanonical(program: Program): boolean {
  const n = program.length
  const order = [0]
  const seen = new Uint8Array(n)

  seen[0] = 1

  // the array iterator also visits labels pushed during the walk (breadth first)
  for (const label of order) {
    const ins = program[label]!
    const targets = ins.op === 'halt' ? [] : ins.op === 'inc' ? [ins.next] : [ins.next, ins.zero]

    for (const t of targets) {
      if (!seen[t]) {
        seen[t] = 1
        order.push(t)
      }
    }
  }

  if (order.length !== n || order.some((v, i) => v !== i)) {
    return false
  }

  let used = 0

  for (const ins of program) {
    if (ins.op !== 'halt') {
      if (ins.counter > used) {
        return false
      }

      if (ins.counter === used) {
        used++
      }
    }
  }

  return true
}

const PROBES = {
  inc: (j: number): Program => [{ op: 'inc', counter: j, next: 1 }, { op: 'halt' }],
  dec: (j: number): Program => [{ op: 'dec', counter: j, next: 1, zero: 2 }, { op: 'halt' }, { op: 'halt' }],
}

function checkSegment(hc: CounterHoneycomb, isInc: boolean, j: number, counters: readonly number[]): number {
  const program = isInc ? PROBES.inc(j) : PROBES.dec(j)
  const compiled = compileProgram(program)
  const expected = interpretStep(program, 0, counters)!
  const predicted = predictedBeats(program[0]!, counters)
  let mesh = encodeCounters(hc, counters)
  let state: CompiledState = { row: evenRow(0), launch: 0, ret: 0 }
  let beat = 0

  try {
    do {
      mesh = stepMesh(hc, mesh, ports => {
        const r = compiledForward(ports, state, compiled)

        state = r.state

        return r.ports
      })
      beat++

      if (meshOccupation(mesh) !== 5 || beat > predicted + 64) {
        return -1
      }
    } while (!isDispatch(state, compiled))
  } catch {
    return -1
  }

  if (beat !== predicted || state.row !== evenRow(expected.pc)) {
    return -1
  }

  return meshDifference(mesh, encodeCounters(hc, expected.counters)) === 0 ? beat : -1
}

export default experiment({
  id: 'computation/counter-compiler-3434',
  code: 'E-CMP-0100',
  title:
    'a controller compiled from every 3-counter program of at most 4 instructions (and six structured programs, Bennett among them), reusing only the INC and DEC macros and the local zero test of the Bennett controller, runs the program on the reversible counter rule of {3,4,3,4} exactly as a direct interpreter does, counters at most 6',
  category: 'computation',
  substrates: ['3434'],
  depth: 'L1',
  paper: false,
  run() {
    const t0 = Date.now()
    const hc = makeCounterHoneycomb()

    // R1
    let rejected = 0

    for (const p of MALFORMED) {
      try {
        compileProgram(p)
      } catch {
        rejected++
      }
    }

    // R2
    const bennett = compileProgram(BENNETT_PROGRAM)
    let lockstepOk = 0
    let outputOk = 0
    const lockFailures: string[] = []
    const timeOf = new Map<string, number>()

    for (const s of STARTS) {
      const r = bennettLockstep(hc, bennett, s)

      if (r.ok) {
        lockstepOk++
      } else if (lockFailures.length < 5) {
        lockFailures.push(`(${s.join(',')}): ${r.failure}`)
      }

      timeOf.set(s.join(','), r.beats)

      if (r.ok && r.out[0] === s[0]! + s[2]! && r.out[1] === s[1]! + 2 * s[0]! && r.out[2] === 0) {
        outputOk++
      }
    }

    const verifierTimes = [timeOf.get('0,2,0'), timeOf.get('3,1,0'), timeOf.get('5,1,0')]
    const verifierTimesOk = verifierTimes[0] === 6 && verifierTimes[1] === 354 && verifierTimes[2] === 746

    // R3
    const familyRows: string[] = []
    let familyRuns = 0
    let familyOk = 0
    let familyDispatches = 0
    let familyBeats = 0
    const familyFailures: string[] = []

    for (const f of FAMILY) {
      const compiled = compileProgram(f.program)
      let ok = 0
      let halted = 0
      let maxBeats = 0

      for (const s of STARTS) {
        const r = runAgainstInterpreter(hc, f.program, compiled, s, MACRO_SCHEDULES)

        familyRuns++
        familyDispatches += r.dispatches
        familyBeats += r.beats
        maxBeats = Math.max(maxBeats, r.beats)

        if (r.halted) {
          halted++
        }

        if (r.ok && r.halted === f.halts) {
          ok++
        } else if (familyFailures.length < 8) {
          familyFailures.push(`${f.name} (${s.join(',')}): ${r.failure || `halted ${r.halted}`}`)
        }
      }

      familyOk += ok
      familyRows.push(`${f.name} ${ok}/${STARTS.length} ok, ${halted} halted, at most ${maxBeats} beats`)
    }

    // NEGATIVE CONTROL 2
    const lateG: MacroSchedules = { ...MACRO_SCHEDULES, inc: { ...MACRO_SCHEDULES.inc, launchG: 5 } }
    let lateGExercised = 0
    let lateGDetected = 0
    const swapped: CompiledProgram = {
      ...bennett,
      rows: bennett.rows.map((r, i) =>
        i === evenRow(0) && r.kind === 'dec' ? { ...r, exit: r.zero, zero: r.exit } : r,
      ),
    }
    let swappedDetected = 0

    for (const s of STARTS) {
      const honest = runAgainstInterpreter(hc, BENNETT_PROGRAM, bennett, s, MACRO_SCHEDULES)
      const late = runAgainstInterpreter(hc, BENNETT_PROGRAM, bennett, s, lateG)

      if (honest.executedInc) {
        lateGExercised++

        if (!late.ok) {
          lateGDetected++
        }
      }

      if (!runAgainstInterpreter(hc, BENNETT_PROGRAM, swapped, s, MACRO_SCHEDULES).ok) {
        swappedDetected++
      }
    }

    const lateGOk = lateGExercised > 0 && lateGDetected === lateGExercised
    const swappedOk = swappedDetected === STARTS.length

    // R4
    const cache = new Int16Array(2 * COUNTER_COUNT * BOX * BOX * BOX).fill(-2)
    let segmentsRun = 0
    let segmentsFailed = 0
    const segmentFailures: string[] = []
    const segment = (isInc: boolean, j: number, c: readonly number[]): number => {
      const key = ((((isInc ? 0 : 1) * COUNTER_COUNT + j) * BOX + c[0]!) * BOX + c[1]!) * BOX + c[2]!
      let v = cache[key]!

      if (v === -2) {
        v = checkSegment(hc, isInc, j, c)
        cache[key] = v
        segmentsRun++

        if (v < 0) {
          segmentsFailed++

          if (segmentFailures.length < 8) {
            segmentFailures.push(`${isInc ? 'inc' : 'dec'} ${j} at (${c.join(',')})`)
          }
        }
      }

      return v
    }

    // the start segment: start row, odd row 0, dispatch at beat 2, mesh unchanged
    let startSegmentsOk = 0
    const startProgram = compileProgram([{ op: 'halt' }])

    for (const s of STARTS) {
      let mesh = encodeCounters(hc, s)
      let state: CompiledState = compiledStart

      for (let t = 0; t < 2; t++) {
        mesh = stepMesh(hc, mesh, ports => {
          const r = compiledForward(ports, state, startProgram)

          state = r.state

          return r.ports
        })
      }

      if (isDispatch(state, startProgram) && meshDifference(mesh, encodeCounters(hc, s)) === 0) {
        startSegmentsOk++
      }
    }

    const sizeRows: string[] = []
    let programs = 0
    let compiledAll = true
    let runs = 0
    let runsOk = 0
    let instructionsRun = 0
    let haltedRuns = 0

    for (let n = 1; n <= MAX_PROGRAM; n++) {
      const per = instructionCount(n)
      const raw = per ** n
      let canonical = 0
      const codes = new Array<number>(n).fill(0)

      for (let index = 0; index < raw; index++) {
        let rest = index

        for (let i = 0; i < n; i++) {
          codes[i] = rest % per
          rest = Math.floor(rest / per)
        }

        const program = codes.map(c => decodeInstruction(c, n))

        if (!isCanonical(program)) {
          continue
        }

        canonical++

        try {
          compileProgram(program)
        } catch {
          compiledAll = false
        }

        for (const s of STARTS) {
          let pc = 0
          const c = s.slice()
          let ok = true
          let steps = 0

          runs++

          while (steps < STEP_LIMIT) {
            const ins = program[pc]!

            if (ins.op === 'halt') {
              haltedRuns++
              break
            }

            if (segment(ins.op === 'inc', ins.counter, c) < 0) {
              ok = false
              break
            }

            if (ins.op === 'inc') {
              c[ins.counter]!++
              pc = ins.next
            } else if (c[ins.counter] === 0) {
              pc = ins.zero
            } else {
              c[ins.counter]!--
              pc = ins.next
            }

            steps++
          }

          instructionsRun += steps

          if (ok) {
            runsOk++
          }
        }
      }

      programs += canonical
      sizeRows.push(`n ${n}: ${raw} programs, ${canonical} canonical`)
    }

    const r1 = rejected === MALFORMED.length && compiledAll
    const r2 = lockstepOk === STARTS.length && outputOk === STARTS.length && verifierTimesOk
    const r3 = familyOk === familyRuns
    const r4 = segmentsFailed === 0 && runsOk === runs && startSegmentsOk === STARTS.length
    const negatives = lateGOk && swappedOk
    const gates = r1 && r2 && r3 && r4 && negatives
    const seconds = Math.round((Date.now() - t0) / 100) / 10

    return verdict({
      status: gates ? 'pass' : 'fail',
      claim: gates
        ? `a controller compiled from every 3-counter program of at most ${MAX_PROGRAM} instructions (and the structured programs below), using only the INC and DEC macros, the park lines and the local zero test, runs the program on the reversible counter rule of {3,4,3,4} exactly as a direct interpreter (the general case is the Lean theorem thm_universality_honeycomb, about Lean's compile):Bennett's compiled table equals the 17-phase controller port for port at every beat from all ${STARTS.length} starts with counters at most ${START_MAX} (T = 6, 354, 746 as in the verifier); ${FAMILY.length} structured programs agree at every dispatch beat (mesh equal to the encoding, row, even beat, interval inc 4c + 12, dec 4c + 8, zero test 2) with occupation 5 at every beat over ${familyBeats} beats; all ${programs} programs of at most ${MAX_PROGRAM} instructions up to symmetry agree from every start for ${STEP_LIMIT} instructions over ${segmentsRun} distinct honeycomb segments; the compiler rejects ${rejected} malformed programs and both corrupted controllers fail`
        : 'a gate failed: rejection, the Bennett lockstep, a structured run, an enumerated segment or a negative control disagrees (see control and notes)',
      metrics: {
        starts: STARTS.length,
        bennettLockstep: lockstepOk,
        bennettOutputs: outputOk,
        familyRuns,
        familyOk,
        familyDispatches,
        familyBeats,
        programs,
        runs,
        runsOk,
        haltedRuns,
        instructionsRun,
        segmentsRun,
        segmentsFailed,
        cells: hc.cells(),
        seconds,
      },
      control: {
        malformedRejected: rejected,
        malformed: MALFORMED.length,
        lateGExercised,
        lateGDetected,
        swappedDetected,
        startSegmentsOk,
        verifierTimesOk: verifierTimesOk ? 1 : 0,
      },
      notes: `L1, exact. Forward only: no reversal is claimed for general programs. Verifier times ${verifierTimes.join(', ')}. Family: ${familyRows.join('; ')}. Enumeration: ${sizeRows.join('; ')}. Failures: lockstep ${lockFailures.join(' | ') || 'none'}; family ${familyFailures.join(' | ') || 'none'}; segments ${segmentFailures.join(' | ') || 'none'}.`,
    })
  },
})
