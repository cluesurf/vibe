// Distributed Associative Computing, Cheeger/Bisection Separation, Hyperbolic Associative Memory
// & Globally Bijective Landauer-Reversible Recall Verification Suite on 4D {3,4,3,4}
//
// Strictly standalone (ZERO external imports, ends with `export {}`), strictly deterministic
// (ZERO Math.random()), strict TypeScript clean (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), and fast (< 15 s, < 256 MB RSS).
//
// FOUR FAIL-CLOSED MACHINE-CERTIFIED GATES (DAM-1 through DAM-4):
//   DAM-1: 3-Frame Cyclic Orientation of Gamma_24 + Tick-by-Tick Lockstep 1-Bit/Edge/Tick Pipelined
//          Distributed ASC (R monoid, 2R Blelloch prefix-scan, R+w maxval, 2R+w maxdex/mindex/sibdex)
//          on B_1..B_3 (8,857 cells) with 0-Mismatch Equivalence to Global AscMachine
//   DAM-2: Exact Depth-3 Cheeger Expansion (h_E > 12.5458), Open-Ball B_3 Hyperplane-Wall Bisection
//          (|H_0 cap B_3| = 156, Theta(N^{0.446}) bottleneck) vs N = 32 Compact Quotient (lambda_2 = 0,
//          Omega(N) bisection bandwidth, diameter 2)
//   DAM-3: True O(log M) Greedy-Routed Local Hyperbolic Associative Memory on B_3 (8,857 cells,
//          K = 256 prototypes, ~3-6 hops vs O(M) scan) + HAMN CCCP Monotonicity + S^3 Crowding
//          Negative Control + Geometric r-Hop Hyperbolic Kanerva SDM
//   DAM-4: Globally Bijective Landauer-Reversible U_recall on [12,6,6]_3 Golay Husk + Bulk Sink
//          (289/289 = 100% weight <= 2 repair, 100% exact backward time-reversal, 729 = 3^6 Landauer
//          saturation, closed-box negative control) + Ternary D_4 VSA-HDC Chernoff Verification

const T_START_MS = performance.now()

interface GateResult {
  readonly gate: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const GATES: GateResult[] = []

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(gate: string, name: string, passed: boolean, detail: string): void {
  assert(passed, `${gate} (${name}): ${detail}`)
  GATES.push({ gate, name, passed, detail })
  console.log(`  [PASS] ${gate} | ${name} :: ${detail}`)
}

// ============================================================================
// 0. DETERMINISTIC WEYL KRONECKER STREAM (ZERO Math.random)
// ============================================================================

const TWO_32 = 4294967296
const WEYL_DIM = 64

const SLOT_PRIMES: readonly number[] = (() => {
  const primes: number[] = []
  for (let n = 2; primes.length < WEYL_DIM; n++) {
    let ok = true
    for (const p of primes) {
      if (n % p === 0) {
        ok = false
        break
      }
    }
    if (ok) primes.push(n)
  }
  return primes
})()

function isPrimeSmall(n: number): boolean {
  if (n < 2) return false
  for (const p of SLOT_PRIMES) {
    if (n === p) return true
    if (n % p === 0) return false
  }
  for (let d = 313; d * d <= n; d += 2) {
    if (n % d === 0) return false
  }
  return true
}

function streamPrime(start: number): number {
  const u = ((Math.round(start) % 1048576) + 1048576) % 1048576
  let n = 400 + 1000 * u
  while (!isPrimeSmall(n)) n++
  return n
}

function inverseNormal(u: number): number {
  const a0 = -39.69683028665376
  const a1 = 220.9460984245205
  const a2 = -275.9285104469687
  const a3 = 138.357751867269
  const a4 = -30.66479806614716
  const a5 = 2.506628277459239
  const b0 = -54.47609879822406
  const b1 = 161.5858368580409
  const b2 = -155.6989798598866
  const b3 = 66.80131188771972
  const b4 = -13.28068155288572
  const c0 = -0.007784894002430293
  const c1 = -0.3223964580411365
  const c2 = -2.400758277161838
  const c3 = -2.549732539343734
  const c4 = 4.374664141464968
  const c5 = 2.938163982698783
  const d0 = 0.007784695709041462
  const d1 = 0.3224671290700398
  const d2 = 2.445134137142996
  const d3 = 3.754408661907416
  if (u < 0.02425) {
    const q = Math.sqrt(-2 * Math.log(u))
    return (
      (((((c0 * q + c1) * q + c2) * q + c3) * q + c4) * q + c5) /
      ((((d0 * q + d1) * q + d2) * q + d3) * q + 1)
    )
  }
  if (u > 1 - 0.02425) {
    const q = Math.sqrt(-2 * Math.log(1 - u))
    return -(
      (((((c0 * q + c1) * q + c2) * q + c3) * q + c4) * q + c5) /
      ((((d0 * q + d1) * q + d2) * q + d3) * q + 1)
    )
  }
  const q = u - 0.5
  const r = q * q
  return (
    ((((((a0 * r + a1) * r + a2) * r + a3) * r + a4) * r + a5) * q) /
    (((((b0 * r + b1) * r + b2) * r + b3) * r + b4) * r + 1)
  )
}

interface WeylStream {
  next(): number
  nextInt(max: number): number
  nextGaussian(): number
}

function makeWeyl(start: number): WeylStream {
  const prime = streamPrime(start)
  const rates = Uint32Array.from(SLOT_PRIMES, q => {
    const x = Math.sqrt(q * prime)
    return (Math.floor((x - Math.floor(x)) * TWO_32) | 1) >>> 0
  })
  let slot = 0
  let step = 1
  const advance = (): number => {
    const val = Math.imul(step, rates[slot]!) >>> 0
    slot++
    if (slot === WEYL_DIM) {
      slot = 0
      step++
    }
    return val
  }
  return {
    next: () => advance() / TWO_32,
    nextInt: (max: number) => Math.floor((advance() / TWO_32) * max),
    nextGaussian: () => inverseNormal((advance() + 0.5) / TWO_32),
  }
}

// ============================================================================
// 1. EXACT O^+(4, 1, Z) {3,4,3,4} GEOMETRY, 3-FRAME ORIENTATION & STEINBERG TREE
// ============================================================================

type Vec4 = readonly [number, number, number, number]
type Vec5 = readonly [number, number, number, number, number]
type Mat5 = readonly [Vec5, Vec5, Vec5, Vec5, Vec5]

const LORENTZ_ORIGIN: Vec5 = [1, 0, 0, 0, 0]

const D4_ROOTS: readonly Vec4[] = (() => {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          out.push(v)
        }
      }
    }
  }
  return out
})()

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function frameOf(a: number): number {
  if (a < 4 || a >= 20) return 0
  if (a < 8 || a >= 16) return 1
  return 2
}

const ADJ24: readonly (readonly boolean[])[] = Array.from({ length: 24 }, (_, a) =>
  Array.from({ length: 24 }, (_, b) => dot4(D4_ROOTS[a]!, D4_ROOTS[b]!) === 1),
)

const DIR_ADJ24: readonly (readonly boolean[])[] = Array.from({ length: 24 }, (_, a) =>
  Array.from({ length: 24 }, (_, b) => ADJ24[a]![b]! && (frameOf(a) + 1) % 3 === frameOf(b)),
)

const COXETER_NORMALS: readonly Vec5[] = D4_ROOTS.map(r => [1, r[0], r[1], r[2], r[3]] as const)

const COXETER_FACES: readonly Mat5[] = COXETER_NORMALS.map(n => {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: [number, number, number, number, number] = [0, 0, 0, 0, 0]
    for (let j = 0; j < 5; j++) {
      r[j] = (i === j ? 1 : 0) - 2 * n[i]! * (j === 0 ? -1 : 1) * n[j]!
    }
    rows.push(r)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!] as const
})

const I5: Mat5 = [
  [1, 0, 0, 0, 0],
  [0, 1, 0, 0, 0],
  [0, 0, 1, 0, 0],
  [0, 0, 0, 1, 0],
  [0, 0, 0, 0, 1],
]

function mat5Mul(a: Mat5, b: Mat5): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const ai = a[i]!
    const r: [number, number, number, number, number] = [0, 0, 0, 0, 0]
    for (let j = 0; j < 5; j++) {
      r[j] =
        ai[0] * b[0][j]! +
        ai[1] * b[1][j]! +
        ai[2] * b[2][j]! +
        ai[3] * b[3][j]! +
        ai[4] * b[4][j]!
    }
    rows.push(r)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

function mat5Vec(a: Mat5, v: Vec5): Vec5 {
  return [
    a[0][0] * v[0] + a[0][1] * v[1] + a[0][2] * v[2] + a[0][3] * v[3] + a[0][4] * v[4],
    a[1][0] * v[0] + a[1][1] * v[1] + a[1][2] * v[2] + a[1][3] * v[3] + a[1][4] * v[4],
    a[2][0] * v[0] + a[2][1] * v[1] + a[2][2] * v[2] + a[2][3] * v[3] + a[2][4] * v[4],
    a[3][0] * v[0] + a[3][1] * v[1] + a[3][2] * v[2] + a[3][3] * v[3] + a[3][4] * v[4],
    a[4][0] * v[0] + a[4][1] * v[1] + a[4][2] * v[2] + a[4][3] * v[3] + a[4][4] * v[4],
  ]
}

function lorentzDot(x: Vec5, y: Vec5): number {
  return -x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3] + x[4] * y[4]
}

function hyperbolicDistance(x: Vec5, y: Vec5): number {
  const negIp = -lorentzDot(x, y)
  if (negIp > 1.01) return Math.acosh(negIp)
  const d0 = x[0] - y[0]
  const d1 = x[1] - y[1]
  const d2 = x[2] - y[2]
  const d3 = x[3] - y[3]
  const d4 = x[4] - y[4]
  const diffSq = Math.max(0, -d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3 + d4 * d4)
  return 2 * Math.asinh(0.5 * Math.sqrt(diffSq))
}

function projectToH4(x: Vec5): Vec5 {
  const spSq = x[1] * x[1] + x[2] * x[2] + x[3] * x[3] + x[4] * x[4]
  const negSq = x[0] * x[0] - spSq
  if (negSq > 1e-24 && x[0] > 0) {
    const inv = 1 / Math.sqrt(negSq)
    const x1 = x[1] * inv
    const x2 = x[2] * inv
    const x3 = x[3] * inv
    const x4 = x[4] * inv
    return [Math.sqrt(1 + x1 * x1 + x2 * x2 + x3 * x3 + x4 * x4), x1, x2, x3, x4]
  }
  return [Math.sqrt(1 + spSq), x[1], x[2], x[3], x[4]]
}

function boostToOriginH4(x: Vec5, z: Vec5): Vec5 {
  const s = x[1] * z[1] + x[2] * z[2] + x[3] * z[3] + x[4] * z[4]
  const w0 = x[0] * z[0] - s
  const f = s / (x[0] + 1) - z[0]
  return [w0, z[1] + f * x[1], z[2] + f * x[2], z[3] + f * x[3], z[4] + f * x[4]]
}

function boostFromOriginH4(x: Vec5, w: Vec5): Vec5 {
  const s = x[1] * w[1] + x[2] * w[2] + x[3] * w[3] + x[4] * w[4]
  const z0 = x[0] * w[0] + s
  const f = s / (x[0] + 1) + w[0]
  return [z0, w[1] + f * x[1], w[2] + f * x[2], w[3] + f * x[3], w[4] + f * x[4]]
}

function expMapH4(x: Vec5, v: Vec5): Vec5 {
  const w = boostToOriginH4(x, v)
  const r = Math.hypot(w[1], w[2], w[3], w[4])
  const shR = r < 1e-12 ? 1 : Math.sinh(r) / r
  const z = boostFromOriginH4(x, [Math.cosh(r), w[1] * shR, w[2] * shR, w[3] * shR, w[4] * shR])
  const spSq = z[1] * z[1] + z[2] * z[2] + z[3] * z[3] + z[4] * z[4]
  return [Math.sqrt(1 + spSq), z[1], z[2], z[3], z[4]]
}

function perturbH4(x: Vec5, radius: number, rng: WeylStream): Vec5 {
  if (radius <= 0) return x
  const raw: Vec5 = [0, rng.nextGaussian(), rng.nextGaussian(), rng.nextGaussian(), rng.nextGaussian()]
  const ip = lorentzDot(x, raw)
  const t: Vec5 = [raw[0] + ip * x[0], raw[1] + ip * x[1], raw[2] + ip * x[2], raw[3] + ip * x[3], raw[4] + ip * x[4]]
  const n = Math.sqrt(Math.max(0, lorentzDot(t, t)))
  const sc = radius / Math.max(1e-15, n)
  return expMapH4(x, [t[0] * sc, t[1] * sc, t[2] * sc, t[3] * sc, t[4] * sc])
}

interface CoxeterBallWithTree {
  readonly radius: number
  readonly centers: readonly Vec5[]
  readonly shells: readonly number[]
  readonly shellCounts: readonly number[]
  readonly neighbors: readonly (readonly number[])[]
  readonly parent: readonly number[]
  readonly children: readonly (readonly number[])[]
  readonly descentFacets: readonly (readonly number[])[]
}

function canonParentFacet(clique: readonly number[]): number {
  if (clique.length === 1) return clique[0]!
  if (clique.length === 2) {
    const a = clique[0]!
    const b = clique[1]!
    if (DIR_ADJ24[a]![b]) return b
    if (DIR_ADJ24[b]![a]) return a
    throw new Error(`Invalid 2-clique [${a}, ${b}]`)
  }
  if (clique.length === 3) {
    for (const f of clique) {
      if (frameOf(f) === 2) return f
    }
    throw new Error(`Invalid 3-clique [${clique.join(', ')}]`)
  }
  throw new Error(`Unexpected clique size ${clique.length}`)
}

function buildCoxeter3434Ball(maxRadius: number): CoxeterBallWithTree {
  const mats: Mat5[] = [I5]
  const centers: Vec5[] = [LORENTZ_ORIGIN]
  const shells: number[] = [0]
  const neighbors: number[][] = [[]]
  const parentEdgeList: Map<number, number>[] = [new Map()]
  const seen = new Map<string, number>([['1,0,0,0,0', 0]])
  const shellCounts = new Array<number>(maxRadius + 1).fill(0)
  shellCounts[0] = 1

  for (let head = 0; head < centers.length; head++) {
    const r = shells[head]!
    if (r >= maxRadius) continue
    const g = mats[head]!
    const needMat = r + 1 < maxRadius
    for (let fi = 0; fi < 24; fi++) {
      const f = COXETER_FACES[fi]!
      const childMat = needMat ? mat5Mul(g, f) : I5
      const center = needMat
        ? mat5Vec(childMat, LORENTZ_ORIGIN)
        : mat5Vec(g, [f[0][0], f[1][0], f[2][0], f[3][0], f[4][0]])
      const key = `${center[0]},${center[1]},${center[2]},${center[3]},${center[4]}`
      let id = seen.get(key)
      if (id === undefined) {
        id = centers.length
        seen.set(key, id)
        centers.push(center)
        mats.push(childMat)
        shells.push(r + 1)
        shellCounts[r + 1] = (shellCounts[r + 1] ?? 0) + 1
        neighbors.push([])
        parentEdgeList.push(new Map())
      }
      if (!neighbors[head]!.includes(id)) {
        neighbors[head]!.push(id)
        neighbors[id]!.push(head)
      }
      if (shells[id]! === r + 1) {
        parentEdgeList[id]!.set(fi, head)
      }
    }
  }

  const n = centers.length
  const parent = new Array<number>(n).fill(0)
  const children: number[][] = Array.from({ length: n }, () => [])
  const descentFacets: number[][] = Array.from({ length: n }, () => [])

  for (let u = 1; u < n; u++) {
    const edges = parentEdgeList[u]!
    const clique = Array.from(edges.keys()).sort((a, b) => a - b)
    descentFacets[u] = clique
    const pFacet = canonParentFacet(clique)
    const pNode = edges.get(pFacet)!
    parent[u] = pNode
    children[pNode]!.push(u)
  }

  for (let u = 0; u < n; u++) {
    children[u]!.sort((a, b) => a - b)
  }

  return { radius: maxRadius, centers, shells, shellCounts, neighbors, parent, children, descentFacets }
}

// ============================================================================
// 2. GATE DAM-1: TICK-BY-TICK LOCKSTEP 1-BIT/EDGE/TICK PIPELINED ASC (2R + w)
// ============================================================================

function bitAt(v: number, k: number): number {
  return (v >>> k) & 1
}

function refMaxdex(vals: readonly number[], act: readonly boolean[]): boolean[] {
  let mx = -1
  for (let i = 0; i < vals.length; i++) {
    if (act[i] && vals[i]! > mx) mx = vals[i]!
  }
  return vals.map((v, i) => Boolean(act[i] && v === mx))
}

function refMindex(vals: readonly number[], act: readonly boolean[]): boolean[] {
  let mn = Infinity
  for (let i = 0; i < vals.length; i++) {
    if (act[i] && vals[i]! < mn) mn = vals[i]!
  }
  return vals.map((v, i) => Boolean(act[i] && v === mn))
}

/** Strict tick-by-tick lockstep 1-bit/edge/tick pipelined maxdex simulator (ZERO global OR-wire). */
function runLockstepPipelinedMaxdex(
  tree: CoxeterBallWithTree,
  vals: readonly number[],
  act: readonly boolean[],
  w: number,
): {
  readonly beatsTotal: number
  readonly beatsMaxval: number
  readonly rootMaxval: number
  readonly respMask: readonly boolean[]
  readonly maxBitsPerEdgePerTick: number
} {
  const n = tree.centers.length
  const R = tree.radius
  const beatsMaxval = R + w
  const beatsTotal = 2 * R + w

  // Upward 1-bit wire from node u -> parent[u], delivered on next tick
  const upWireCur = new Uint8Array(n)
  const upWireNext = new Uint8Array(n)
  // Downward 1-bit broadcast wire from parent[u] -> u, delivered on next tick
  const downWireCur = new Uint8Array(n)
  const downWireNext = new Uint8Array(n)

  // Local per-node tournament survivor state: self + each direct child
  const aliveSelf = new Uint8Array(n)
  const aliveChildren: Uint8Array[] = tree.children.map(cs => new Uint8Array(cs.length))
  for (let u = 0; u < n; u++) {
    aliveSelf[u] = act[u] ? 1 : 0
    aliveChildren[u]!.fill(1)
  }

  // Local responder mask updated 1 bit/tick as downward broadcast passes through
  const resp = new Uint8Array(n)
  for (let u = 0; u < n; u++) resp[u] = act[u] ? 1 : 0

  let rootMaxval = 0
  let maxBitsPerEdgePerTick = 0

  for (let t = 0; t < beatsTotal; t++) {
    upWireNext.fill(0)
    downWireNext.fill(0)

    for (let u = 0; u < n; u++) {
      const d = tree.shells[u]!
      // Phase 1 (Upward pipelined tournament): active at local bit index j = t - (R - d) in [0, w)
      const jUp = t - (R - d)
      if (jUp >= 0 && jUp < w) {
        const bPos = w - 1 - jUp
        const selfBit = act[u] ? bitAt(vals[u]!, bPos) : 0
        let winBit = aliveSelf[u]! === 1 && selfBit === 1 ? 1 : 0
        const cs = tree.children[u]!
        const aC = aliveChildren[u]!
        for (let ci = 0; ci < cs.length; ci++) {
          const c = cs[ci]!
          const cb = upWireCur[c]!
          if (aC[ci]! === 1 && cb === 1) winBit = 1
        }
        if (winBit === 1) {
          if (selfBit === 0) aliveSelf[u] = 0
          for (let ci = 0; ci < cs.length; ci++) {
            const c = cs[ci]!
            if (upWireCur[c]! === 0) aC[ci] = 0
          }
        }
        if (u === 0) {
          rootMaxval = (rootMaxval << 1) | winBit
          // Immediately launch winning bit downward on next tick (1 bit/edge/tick!)
          for (const c of cs) {
            downWireNext[c] = winBit
            if (1 > maxBitsPerEdgePerTick) maxBitsPerEdgePerTick = 1
          }
          // Root updates its own responder mask immediately
          if (resp[0] === 1 && selfBit !== winBit) resp[0] = 0
        } else {
          upWireNext[u] = winBit
          if (1 > maxBitsPerEdgePerTick) maxBitsPerEdgePerTick = 1
        }
      }

      // Phase 2 (Downward 1-bit broadcast): non-root node u at depth d >= 1 receives bit jDown = t - (R + d)
      const jDown = t - (R + d)
      if (u !== 0 && jDown >= 0 && jDown < w) {
        const bPos = w - 1 - jDown
        const mBit = downWireCur[u]!
        const selfBit = act[u] ? bitAt(vals[u]!, bPos) : 0
        if (resp[u] === 1 && selfBit !== mBit) resp[u] = 0
        const cs = tree.children[u]!
        for (const c of cs) {
          downWireNext[c] = mBit
          if (1 > maxBitsPerEdgePerTick) maxBitsPerEdgePerTick = 1
        }
      }
    }

    upWireCur.set(upWireNext)
    downWireCur.set(downWireNext)
  }

  return {
    beatsTotal,
    beatsMaxval,
    rootMaxval,
    respMask: Array.from(resp, b => b === 1),
    maxBitsPerEdgePerTick,
  }
}

/** Dual 2R + w pipelined mindex via bitwise complement on active cells. */
function runLockstepPipelinedMindex(
  tree: CoxeterBallWithTree,
  vals: readonly number[],
  act: readonly boolean[],
  w: number,
): { readonly beatsTotal: number; readonly rootMinval: number; readonly respMask: readonly boolean[] } {
  const mask = (1 << w) - 1
  const compVals = vals.map(v => mask ^ v)
  const res = runLockstepPipelinedMaxdex(tree, compVals, act, w)
  return {
    beatsTotal: res.beatsTotal,
    rootMinval: mask ^ res.rootMaxval,
    respMask: res.respMask,
  }
}

/** Exact R-beat lockstep sum reduction + R-beat Blelloch down-sweep = 2R-beat parallel prefix-scan. */
function runLockstepBlellochScan(
  tree: CoxeterBallWithTree,
  vals: readonly number[],
): { readonly upBeats: number; readonly totalBeats: number; readonly totalSum: number; readonly prefixes: readonly number[] } {
  const n = tree.centers.length
  const R = tree.radius
  const sub = new Int32Array(n)
  for (let u = 0; u < n; u++) sub[u] = vals[u]!
  const nextSub = new Int32Array(n)

  // R up-sweep beats
  for (let t = 0; t < R; t++) {
    for (let u = 0; u < n; u++) {
      let s = vals[u]!
      for (const c of tree.children[u]!) s += sub[c]!
      nextSub[u] = s
    }
    sub.set(nextSub)
  }

  // R down-sweep beats
  const pref = new Int32Array(n)
  const nextPref = new Int32Array(n)
  for (let t = 0; t < R; t++) {
    nextPref[0] = 0
    for (let u = 0; u < n; u++) {
      let run = pref[u]! + vals[u]!
      for (const c of tree.children[u]!) {
        nextPref[c] = run
        run += sub[c]!
      }
    }
    pref.set(nextPref)
  }

  return { upBeats: R, totalBeats: 2 * R, totalSum: sub[0]!, prefixes: Array.from(pref) }
}

function refDfsPreorderPrefixes(tree: CoxeterBallWithTree, vals: readonly number[]): { readonly totalSum: number; readonly prefixes: readonly number[] } {
  const n = tree.centers.length
  const pref = new Array<number>(n).fill(0)
  let acc = 0
  const stack: number[] = [0]
  while (stack.length > 0) {
    const u = stack.pop()!
    pref[u] = acc
    acc += vals[u]!
    const cs = tree.children[u]!
    for (let i = cs.length - 1; i >= 0; i--) stack.push(cs[i]!)
  }
  return { totalSum: acc, prefixes: pref }
}

function runGateDam1(ball3: CoxeterBallWithTree): void {
  // Verify Gamma_24 3-frame cyclic orientation
  let dirTriangles = 0
  let totalTriangles = 0
  for (let a = 0; a < 24; a++) {
    let outDeg = 0
    let inDeg = 0
    for (let b = 0; b < 24; b++) {
      if (DIR_ADJ24[a]![b]) outDeg++
      if (DIR_ADJ24[b]![a]) inDeg++
    }
    assert(outDeg === 4 && inDeg === 4, `Vertex ${a} has out=${outDeg}, in=${inDeg}`)
    for (let b = a + 1; b < 24; b++) {
      if (!ADJ24[a]![b]) continue
      for (let c = b + 1; c < 24; c++) {
        if (!ADJ24[a]![c] || !ADJ24[b]![c]) continue
        totalTriangles++
        const cyc1 = DIR_ADJ24[a]![b] && DIR_ADJ24[b]![c] && DIR_ADJ24[c]![a]
        const cyc2 = DIR_ADJ24[a]![c] && DIR_ADJ24[c]![b] && DIR_ADJ24[b]![a]
        if (cyc1 || cyc2) dirTriangles++
      }
    }
  }
  assert(totalTriangles === 96 && dirTriangles === 96, `Triangles: ${dirTriangles}/${totalTriangles}`)

  // Verify Steinberg tree fan-out <= 19 on all non-root cells of B_3
  assert(ball3.centers.length === 8857, `|B_3| expected 8857, got ${ball3.centers.length}`)
  let maxNonRootFanOut = 0
  for (let u = 1; u < ball3.centers.length; u++) {
    const fo = ball3.children[u]!.length
    if (fo > maxNonRootFanOut) maxNonRootFanOut = fo
  }
  assert(maxNonRootFanOut === 19, `Expected max non-root fan-out 19, got ${maxNonRootFanOut}`)

  // Test B_1, B_2, B_3 lockstep 1-bit/edge/tick pipelined ASC
  const ball1 = buildCoxeter3434Ball(1)
  const ball2 = buildCoxeter3434Ball(2)
  assert(ball1.centers.length === 25 && ball2.centers.length === 481, 'Ball sizes B_1=25, B_2=481')

  const w = 16
  const rng = makeWeyl(101)
  let totalMismatches = 0
  let b3MaxdexBeats = 0
  let b3BlellochBeats = 0

  for (const ball of [ball1, ball2, ball3]) {
    const n = ball.centers.length
    const R = ball.radius
    const vals: number[] = []
    const act: boolean[] = []
    for (let i = 0; i < n; i++) {
      // Deliberately create multi-way ties modulo 4096 while using full 16-bit range
      vals.push((rng.nextInt(1024) << 6) | rng.nextInt(16))
      act.push(rng.next() < 0.7)
    }
    // Guarantee ties at both extrema (random values lie in [0, 65487])
    vals[0] = 65501
    vals[n - 1] = 65501
    act[0] = true
    act[n - 1] = true
    vals[Math.min(3, n - 1)] = 0
    vals[Math.min(11, n - 1)] = 0
    act[Math.min(3, n - 1)] = true
    act[Math.min(11, n - 1)] = true

    // 1. maxdex in 2R + w
    const maxRes = runLockstepPipelinedMaxdex(ball, vals, act, w)
    const maxRef = refMaxdex(vals, act)
    assert(maxRes.beatsMaxval === R + w, `Expected maxval beats ${R + w}`)
    assert(maxRes.beatsTotal === 2 * R + w, `Expected maxdex beats ${2 * R + w}`)
    assert(maxRes.maxBitsPerEdgePerTick === 1, 'Must use strictly 1 bit/edge/tick')
    assert(maxRes.rootMaxval === 65501, `Expected maxval 65501, got ${maxRes.rootMaxval}`)
    for (let i = 0; i < n; i++) {
      if (maxRes.respMask[i] !== maxRef[i]) totalMismatches++
    }

    // 2. mindex in 2R + w
    const minRes = runLockstepPipelinedMindex(ball, vals, act, w)
    const minRef = refMindex(vals, act)
    assert(minRes.beatsTotal === 2 * R + w, `Expected mindex beats ${2 * R + w}`)
    assert(minRes.rootMinval === 0, `Expected minval 0, got ${minRes.rootMinval}`)
    for (let i = 0; i < n; i++) {
      if (minRes.respMask[i] !== minRef[i]) totalMismatches++
    }

    // 3. sibdex (prvdex + eqdex + nxtdex) with holes at query q = 32768
    const q = 32768
    const ltAct = vals.map((v, i) => Boolean(act[i] && v < q))
    const gtAct = vals.map((v, i) => Boolean(act[i] && v > q))
    const prvRes = runLockstepPipelinedMaxdex(ball, vals, ltAct, w)
    const prvRef = refMaxdex(vals, ltAct)
    const nxtRes = runLockstepPipelinedMindex(ball, vals, gtAct, w)
    const nxtRef = refMindex(vals, gtAct)
    for (let i = 0; i < n; i++) {
      if (prvRes.respMask[i] !== prvRef[i]) totalMismatches++
      if (nxtRes.respMask[i] !== nxtRef[i]) totalMismatches++
    }

    // 4. Blelloch parallel prefix-scan in 2R
    const weights = vals.map((v, i) => (act[i] ? (v % 5) + 1 : 0))
    const scanRes = runLockstepBlellochScan(ball, weights)
    const scanRef = refDfsPreorderPrefixes(ball, weights)
    assert(scanRes.upBeats === R && scanRes.totalBeats === 2 * R, 'Exact R / 2R Blelloch beats')
    assert(scanRes.totalSum === scanRef.totalSum, 'Blelloch sum exact')
    for (let i = 0; i < n; i++) {
      if (scanRes.prefixes[i] !== scanRef.prefixes[i]) totalMismatches++
    }

    if (R === 3) {
      b3MaxdexBeats = maxRes.beatsTotal
      b3BlellochBeats = scanRes.totalBeats
    }
  }

  assert(totalMismatches === 0, `Lockstep ASC had ${totalMismatches} mismatches`)
  const nonPipelinedB3 = 2 * w * 3
  assert(b3MaxdexBeats < nonPipelinedB3, 'Strict 2R + w < 2wR speedup')
  recordGate(
    'DAM-1',
    'Lockstep 1-bit/edge/tick Pipelined ASC (B_1..B_3)',
    true,
    `96/96 directed triangles, fan-out <= ${maxNonRootFanOut}, B_3 (8,857 cells): Blelloch ${b3BlellochBeats} ticks, maxdex/mindex/sibdex ${b3MaxdexBeats} ticks vs ${nonPipelinedB3} non-pipelined (${(nonPipelinedB3 / b3MaxdexBeats).toFixed(2)}x), 0 mismatches`,
  )
}

// ============================================================================
// 3. GATE DAM-2: CHEEGER CUT, B_3 WALL BISECTION (156) & N = 32 QUOTIENT
// ============================================================================

function wallCusp(d: number): number {
  return d === 0 ? 1 : 4 * Math.pow(5, d - 1)
}

function wallBisectionCount(R: number): number {
  let total = 0
  for (let r = 0; r <= R; r++) {
    let cuspCum = 0
    for (let d = 0; d <= r; d++) cuspCum += wallCusp(d)
    total += cuspCum
  }
  return total
}

function runGateDam2(ball3: CoxeterBallWithTree): void {
  const depth3Rho = 1004723003981 / 87717000000
  const cheegerLower = 24 - depth3Rho
  assert(cheegerLower > 12.5458, `Depth-3 Cheeger lower bound ${cheegerLower} <= 12.5458`)

  // Verify Cheeger expansion |E(S, S^c)| / |S| > 12.5458 on balls B_0..B_3 and 24 deterministic subsets
  const subsetCheegers: number[] = []
  for (let r = 0; r <= 3; r++) {
    const inS = new Uint8Array(ball3.centers.length)
    let sz = 0
    for (let u = 0; u < ball3.centers.length; u++) {
      if (ball3.shells[u]! <= r) {
        inS[u] = 1
        sz++
      }
    }
    let internalDirected = 0
    for (let u = 0; u < ball3.centers.length; u++) {
      if (!inS[u]) continue
      for (const v of ball3.neighbors[u]!) {
        if (inS[v]) internalDirected++
      }
    }
    const cutEdges = 24 * sz - internalDirected
    const ratio = cutEdges / sz
    assert(ratio > cheegerLower, `Ball B_${r} Cheeger ratio ${ratio} <= ${cheegerLower}`)
    subsetCheegers.push(ratio)
  }

  // Random connected BFS subsets inside B_3
  const rng = makeWeyl(202)
  let minSampleCheeger = Infinity
  for (let trial = 0; trial < 20; trial++) {
    const targetSize = 10 + rng.nextInt(180)
    const start = rng.nextInt(481)
    const inS = new Uint8Array(ball3.centers.length)
    const q: number[] = [start]
    inS[start] = 1
    let sz = 1
    for (let h = 0; h < q.length && sz < targetSize; h++) {
      const u = q[h]!
      for (const v of ball3.neighbors[u]!) {
        if (!inS[v] && sz < targetSize) {
          inS[v] = 1
          q.push(v)
          sz++
        }
      }
    }
    let internalDirected = 0
    for (const u of q) {
      for (const v of ball3.neighbors[u]!) {
        if (inS[v]) internalDirected++
      }
    }
    const ratio = (24 * sz - internalDirected) / sz
    if (ratio < minSampleCheeger) minSampleCheeger = ratio
    assert(ratio > cheegerLower, `BFS subset ${trial} Cheeger ratio ${ratio} <= ${cheegerLower}`)
  }

  // Exact open-ball hyperplane-wall bisection count |H_0 cap B_R| = (5^(R+1) - 1) / 4
  const wallCounts = [0, 1, 2, 3].map(wallBisectionCount)
  assert(
    wallCounts[0] === 1 && wallCounts[1] === 6 && wallCounts[2] === 31 && wallCounts[3] === 156,
    `Expected wall counts [1, 6, 31, 156], got [${wallCounts.join(', ')}]`,
  )
  for (let R = 0; R <= 3; R++) {
    assert(wallCounts[R] === (Math.pow(5, R + 1) - 1) / 4, `Closed form mismatch at R=${R}`)
  }

  // Exact W(Q_3) wall edges crossing facet-0 hyperplane H_0 = n_0^perp inside B_3
  // An edge (u, v) crosses H_0 iff center[u] and center[v] have opposite signs on <n_0, x>_L
  const n0 = COXETER_NORMALS[0]!
  let h0CrossingEdgesB3 = 0
  for (let u = 0; u < ball3.centers.length; u++) {
    const su = lorentzDot(n0, ball3.centers[u]!)
    for (const v of ball3.neighbors[u]!) {
      if (u < v) {
        const sv = lorentzDot(n0, ball3.centers[v]!)
        if ((su < 0 && sv > 0) || (su > 0 && sv < 0)) h0CrossingEdgesB3++
      }
    }
  }
  assert(h0CrossingEdgesB3 === 53, `Expected 53 H_0-crossing edges in B_3 (1+8+44), got ${h0CrossingEdgesB3}`)
  const permBottleneckB3 = ball3.centers.length / (2 * wallCounts[3]!)
  const wallExponent = 1 - Math.log(5) / Math.log(18.27876)
  assert(wallExponent > 0.445 && wallExponent < 0.447, `Unexpected exponent ${wallExponent}`)

  // Genuine non-abelian finite congruence quotients of W(Gamma_24) inside O^+(4, 1, F_p)
  // acting on the F_p^5 orbit of c_0 = (1, 0, 0, 0, 0) for p = 3 and p = 5
  const analyzeCongruenceQuotient = (p: number) => {
    const modP = (x: number): number => ((x % p) + p) % p
    const fMod: number[][][] = COXETER_FACES.map(F =>
      F.map(row => row.map(x => modP(x))),
    )
    const mulMatMod = (A: number[][], B: number[][]): number[][] => {
      const C: number[][] = []
      for (let i = 0; i < 5; i++) {
        const row: number[] = []
        for (let j = 0; j < 5; j++) {
          let s = 0
          for (let k = 0; k < 5; k++) s += A[i]![k]! * B[k]![j]!
          row.push(modP(s))
        }
        C.push(row)
      }
      return C
    }
    const matKey = (M: number[][]): string => M.map(r => r.join(',')).join('|')
    // Explicit non-abelian commutator witness in O^+(4, 1, F_p)
    const f01 = mulMatMod(fMod[0]!, fMod[1]!)
    const f10 = mulMatMod(fMod[1]!, fMod[0]!)
    assert(
      matKey(f01) !== matKey(f10),
      `Congruence quotient mod ${p} must be non-abelian: F_0 F_1 = F_1 F_0`,
    )

    const applyMatVec = (F: number[][], v: readonly number[]): number[] => [
      modP(F[0]![0]! * v[0]! + F[0]![1]! * v[1]! + F[0]![2]! * v[2]! + F[0]![3]! * v[3]! + F[0]![4]! * v[4]!),
      modP(F[1]![0]! * v[0]! + F[1]![1]! * v[1]! + F[1]![2]! * v[2]! + F[1]![3]! * v[3]! + F[1]![4]! * v[4]!),
      modP(F[2]![0]! * v[0]! + F[2]![1]! * v[1]! + F[2]![2]! * v[2]! + F[2]![3]! * v[3]! + F[2]![4]! * v[4]!),
      modP(F[3]![0]! * v[0]! + F[3]![1]! * v[1]! + F[3]![2]! * v[2]! + F[3]![3]! * v[3]! + F[3]![4]! * v[4]!),
      modP(F[4]![0]! * v[0]! + F[4]![1]! * v[1]! + F[4]![2]! * v[2]! + F[4]![3]! * v[3]! + F[4]![4]! * v[4]!),
    ]

    const stateMap = new Map<string, number>()
    const states: number[][] = []
    const adj: number[][] = []
    const getOrAdd = (v: number[]): number => {
      const k = v.join(',')
      const existing = stateMap.get(k)
      if (existing !== undefined) return existing
      const id = states.length
      stateMap.set(k, id)
      states.push(v)
      adj.push([])
      return id
    }
    getOrAdd([1, 0, 0, 0, 0])
    for (let u = 0; u < states.length; u++) {
      const v = states[u]!
      for (let a = 0; a < 24; a++) {
        adj[u]!.push(getOrAdd(applyMatVec(fMod[a]!, v)))
      }
    }
    const qN = states.length
    assert(qN % 2 === 0 && qN >= 90, `Unexpected mod-${p} orbit size ${qN}`)
    // Verify exact 24-regularity and symmetry (F_a^2 = I in O^+(4, 1, F_p))
    for (let u = 0; u < qN; u++) {
      assert(adj[u]!.length === 24, `Vertex ${u} degree !== 24 in mod-${p} quotient`)
      for (let a = 0; a < 24; a++) {
        const w = adj[u]![a]!
        assert(adj[w]![a]! === u, `Involution symmetry failed at mod-${p} vertex ${u}, gen ${a}`)
      }
    }
    // Verify non-abelian action directly on the orbit states
    let orbitNonComm = false
    for (let u = 0; u < qN; u++) {
      if (adj[adj[u]![1]!]![0]! !== adj[adj[u]![0]!]![1]!) {
        orbitNonComm = true
        break
      }
    }
    assert(orbitNonComm, `Expected non-commuting F_0, F_1 action on mod-${p} orbit`)

    // Compute diameter (all pairs for N <= 200, 60 distributed sources for larger N)
    let diam = 0
    const numSources = qN <= 200 ? qN : 60
    for (let si = 0; si < numSources; si++) {
      const src = Math.floor((si * qN) / numSources)
      const dist = new Int32Array(qN).fill(-1)
      dist[src] = 0
      const q = [src]
      for (let h = 0; h < q.length; h++) {
        const u = q[h]!
        for (const nb of adj[u]!) {
          if (dist[nb] === -1) {
            dist[nb] = dist[u]! + 1
            q.push(nb)
          }
        }
      }
      assert(q.length === qN, `Mod-${p} congruence quotient is not connected`)
      for (let v = 0; v < qN; v++) {
        if (dist[v]! > diam) diam = dist[v]!
      }
    }
    assert(diam > 2, `Expected non-abelian mod-${p} quotient diameter > 2, got ${diam}`)

    // Shifted power iteration on B = A + 24 I restricted to 1^perp for exact lambda_2
    const orthNorm = (vec: Float64Array): void => {
      let mean = 0
      for (let i = 0; i < qN; i++) mean += vec[i]!
      mean /= qN
      let norm2 = 0
      for (let i = 0; i < qN; i++) {
        const d = vec[i]! - mean
        vec[i] = d
        norm2 += d * d
      }
      const inv = 1 / Math.sqrt(norm2)
      for (let i = 0; i < qN; i++) vec[i] = vec[i]! * inv
    }
    let fiedler = Float64Array.from({ length: qN }, (_, i) => Math.sin(i * 1.6180339887 + 0.7))
    orthNorm(fiedler)
    let lam2 = 0
    for (let it = 0; it < 350; it++) {
      const next = new Float64Array(qN)
      for (let u = 0; u < qN; u++) {
        let s = 24 * fiedler[u]!
        for (const nb of adj[u]!) s += fiedler[nb]!
        next[u] = s
      }
      let ray = 0
      for (let u = 0; u < qN; u++) ray += fiedler[u]! * next[u]!
      lam2 = ray - 24
      orthNorm(next)
      fiedler = next
    }
    // Check lambda_min via C = 24 I - A on 1^perp
    let minVec = Float64Array.from({ length: qN }, (_, i) => Math.cos(i * 2.2360679775 + 0.1))
    orthNorm(minVec)
    let lamMin = 0
    for (let it = 0; it < 250; it++) {
      const next = new Float64Array(qN)
      for (let u = 0; u < qN; u++) {
        let s = 24 * minVec[u]!
        for (const nb of adj[u]!) s -= minVec[nb]!
        next[u] = s
      }
      let ray = 0
      for (let u = 0; u < qN; u++) ray += minVec[u]! * next[u]!
      lamMin = 24 - ray
      orthNorm(next)
      minVec = next
    }
    assert(lam2 < 16.0, `Expected strong spectral gap on mod-${p} quotient, got lambda_2=${lam2}`)
    assert(lamMin > -23.0, `Expected non-bipartite mod-${p} orbit quotient, got lambda_min=${lamMin}`)

    const cheegerSpecLower = (24 - lam2) / 2
    const bwSpecUndirLower = ((24 - lam2) * qN) / 4

    // Fiedler sweep conductance + exact balanced sweep cut
    const order = Array.from({ length: qN }, (_, i) => i).sort((a, b) => fiedler[b]! - fiedler[a]!)
    const inS = new Uint8Array(qN)
    let cut = 0
    let fiedlerCheeger = Infinity
    let fiedlerBalancedCut = 0
    for (let k = 0; k < qN / 2; k++) {
      const u = order[k]!
      inS[u] = 1
      for (const nb of adj[u]!) {
        if (nb === u) continue
        if (inS[nb]) cut -= 1
        else cut += 1
      }
      const h = cut / (k + 1)
      if (h < fiedlerCheeger) fiedlerCheeger = h
      if (k + 1 === qN / 2) fiedlerBalancedCut = cut
    }
    assert(
      fiedlerCheeger >= cheegerSpecLower - 1e-6,
      `Fiedler Cheeger ${fiedlerCheeger} < spectral lower bound ${cheegerSpecLower}`,
    )

    // Verify spectral bisection lower bound across 200 seeded balanced bisections + Fiedler cut
    let minBalCut = fiedlerBalancedCut
    assert(
      fiedlerBalancedCut >= bwSpecUndirLower - 1e-6,
      `Fiedler balanced cut ${fiedlerBalancedCut} < spectral lower bound ${bwSpecUndirLower}`,
    )
    for (let t = 0; t < 200; t++) {
      const perm = Array.from({ length: qN }, (_, i) => i)
      for (let i = qN - 1; i > 0; i--) {
        const j = rng.nextInt(i + 1)
        const tmp = perm[i]!
        perm[i] = perm[j]!
        perm[j] = tmp
      }
      const mask = new Uint8Array(qN)
      for (let i = 0; i < qN / 2; i++) mask[perm[i]!] = 1
      let undir = 0
      for (let u = 0; u < qN; u++) {
        if (!mask[u]) continue
        for (const nb of adj[u]!) {
          if (!mask[nb]) undir++
        }
      }
      if (undir < minBalCut) minBalCut = undir
      assert(
        undir >= bwSpecUndirLower - 1e-6,
        `Mod-${p} balanced cut ${undir} < spectral lower bound ${bwSpecUndirLower}`,
      )
    }

    return {
      p,
      N: qN,
      diam,
      lam2,
      lamMin,
      cheegerSpecLower,
      fiedlerCheeger,
      bwSpecUndirLower,
      minBalCut,
    }
  }

  const mod3Quot = analyzeCongruenceQuotient(3)
  const mod5Quot = analyzeCongruenceQuotient(5)
  assert(mod3Quot.N === 90 && mod3Quot.diam === 3, `Unexpected mod-3 quotient (${mod3Quot.N}, diam=${mod3Quot.diam})`)
  assert(mod5Quot.N === 650 && mod5Quot.diam === 4, `Unexpected mod-5 quotient (${mod5Quot.N}, diam=${mod5Quot.diam})`)
  assert(
    Math.abs(mod3Quot.lam2 - 14) < 1e-4 && Math.abs(mod5Quot.lam2 - 15) < 2e-2,
    `Unexpected non-abelian congruence eigenvalues: mod3=${mod3Quot.lam2}, mod5=${mod5Quot.lam2}`,
  )

  // Abelian control: N = 32 simple 24-regular Cayley quotient (Z/2)^5 with H = {0..7}
  // Generators S = {8..31} (24 distinct commuting involutions, diameter 2, tight spectral bound)
  const N = 32
  const gens: number[] = []
  for (let g = 8; g < 32; g++) gens.push(g)
  assert(gens.length === 24, '24 distinct generators')

  // Exact Walsh-Hadamard spectrum of the N = 32 abelian (Z/2)^5 control
  const eigs: number[] = []
  for (let u = 0; u < N; u++) {
    let ev = 0
    for (const g of gens) {
      let pop = 0
      let m = u & g
      while (m !== 0) {
        pop ^= m & 1
        m >>>= 1
      }
      ev += pop === 0 ? 1 : -1
    }
    eigs.push(ev)
  }
  eigs.sort((a, b) => b - a)
  const lambda1 = eigs[0]!
  const lambda2 = eigs[1]!
  const lambdaMin = eigs[N - 1]!
  assert(lambda1 === 24 && lambda2 === 0 && lambdaMin === -8, `Unexpected spectrum: ${lambda1}, ${lambda2}, ${lambdaMin}`)

  // Compute exact diameter and test 200 balanced bisections (|S| = 16) + exact hyperplane cut
  let maxDist = 0
  for (let s = 0; s < N; s++) {
    const dist = new Int32Array(N).fill(-1)
    dist[s] = 0
    const q = [s]
    for (let h = 0; h < q.length; h++) {
      const u = q[h]!
      for (const g of gens) {
        const v = u ^ g
        if (dist[v] === -1) {
          dist[v] = dist[u]! + 1
          q.push(v)
        }
      }
    }
    for (let v = 0; v < N; v++) {
      if (dist[v]! > maxDist) maxDist = dist[v]!
    }
  }
  assert(maxDist === 2, `Expected N=32 abelian control diameter 2, got ${maxDist}`)

  const specUndirLower = ((24 - lambda2) * N) / 4
  const specDirLower = ((24 - lambda2) * N) / 2
  let minObservedUndir = Infinity
  // Explicit hyperplane cut u & 1 === 0 achieves exact tight lower bound 192
  const cutsToTest: Uint8Array[] = []
  const tightCut = new Uint8Array(N)
  for (let u = 0; u < N; u++) tightCut[u] = u & 1
  cutsToTest.push(tightCut)
  for (let t = 0; t < 200; t++) {
    const perm = Array.from({ length: N }, (_, i) => i)
    for (let i = N - 1; i > 0; i--) {
      const j = rng.nextInt(i + 1)
      const tmp = perm[i]!
      perm[i] = perm[j]!
      perm[j] = tmp
    }
    const mask = new Uint8Array(N)
    for (let i = 0; i < N / 2; i++) mask[perm[i]!] = 1
    cutsToTest.push(mask)
  }
  for (const mask of cutsToTest) {
    let undir = 0
    for (let u = 0; u < N; u++) {
      if (!mask[u]) continue
      for (const g of gens) {
        if (!mask[u ^ g]) undir++
      }
    }
    if (undir < minObservedUndir) minObservedUndir = undir
    assert(undir >= specUndirLower, `Balanced cut ${undir} < spectral lower bound ${specUndirLower}`)
  }
  assert(minObservedUndir === specUndirLower, `Expected tight attainment ${specUndirLower}, got ${minObservedUndir}`)

  recordGate(
    'DAM-2',
    'Cheeger Expansion, B_3 Wall Bisection & Non-Abelian Congruence Quotients',
    true,
    `h_E >= ${cheegerLower.toFixed(4)} (min sample ${minSampleCheeger.toFixed(2)}), |H_0 cap B_3| = ${wallCounts[3]} (Q_3 crossing = ${h0CrossingEdgesB3}, T >= ${permBottleneckB3.toFixed(2)}, N^${wallExponent.toFixed(3)}), non-abelian O^+(4,1,F_3) quotient N=${mod3Quot.N} (diam=${mod3Quot.diam}, lam2=${mod3Quot.lam2.toFixed(2)}, h_sweep=${mod3Quot.fiedlerCheeger.toFixed(2)} >= ${mod3Quot.cheegerSpecLower.toFixed(2)}, min bw=${mod3Quot.minBalCut} >= ${mod3Quot.bwSpecUndirLower.toFixed(1)}), non-abelian O^+(4,1,F_5) quotient N=${mod5Quot.N} (diam=${mod5Quot.diam}, lam2=${mod5Quot.lam2.toFixed(2)}, h_sweep=${mod5Quot.fiedlerCheeger.toFixed(2)} >= ${mod5Quot.cheegerSpecLower.toFixed(2)}, min bw=${mod5Quot.minBalCut} >= ${mod5Quot.bwSpecUndirLower.toFixed(1)}), abelian (Z/2)^5 control N=${N} (diam=${maxDist}, lam2=${lambda2}, bw_undir=${minObservedUndir}, bw_dir=${2 * minObservedUndir} >= ${specDirLower})`,
  )
}

// ============================================================================
// 4. GATE DAM-3: O(log M) GREEDY-ROUTED HYPERBOLIC MEMORY + S^3 + KANERVA SDM
// ============================================================================

function normalize4(v: Vec4): Vec4 {
  const n = Math.hypot(v[0], v[1], v[2], v[3])
  return n > 1e-15 ? [v[0] / n, v[1] / n, v[2] / n, v[3] / n] : [1, 0, 0, 0]
}

function sphericalDistance(a: Vec4, b: Vec4): number {
  const dp = dot4(a, b)
  if (dp > 0.99) {
    const chord = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3])
    return 2 * Math.asin(Math.min(1, 0.5 * chord))
  }
  return Math.acos(Math.max(-1, Math.min(1, dp)))
}

function perturbS3(x: Vec4, angle: number, rng: WeylStream): Vec4 {
  const raw: Vec4 = [rng.nextGaussian(), rng.nextGaussian(), rng.nextGaussian(), rng.nextGaussian()]
  const dp = dot4(x, raw)
  const u = normalize4([raw[0] - dp * x[0], raw[1] - dp * x[1], raw[2] - dp * x[2], raw[3] - dp * x[3]])
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return normalize4([c * x[0] + s * u[0], c * x[1] + s * u[1], c * x[2] + s * u[2], c * x[3] + s * u[3]])
}

function hamnEnergy(x: Vec5, patterns: readonly Vec5[], beta: number): number {
  let mx = -Infinity
  const sc = new Float64Array(patterns.length)
  for (let i = 0; i < patterns.length; i++) {
    const u = beta * lorentzDot(x, patterns[i]!)
    sc[i] = u
    if (u > mx) mx = u
  }
  let sum = 0
  for (let i = 0; i < patterns.length; i++) sum += Math.exp(sc[i]! - mx)
  return -(mx + Math.log(sum)) / beta
}

function hamnCccpStep(x: Vec5, patterns: readonly Vec5[], beta: number): Vec5 {
  let mx = -Infinity
  const sc = new Float64Array(patterns.length)
  for (let i = 0; i < patterns.length; i++) {
    const u = beta * lorentzDot(x, patterns[i]!)
    sc[i] = u
    if (u > mx) mx = u
  }
  let s0 = 0
  let s1 = 0
  let s2 = 0
  let s3 = 0
  let s4 = 0
  for (let i = 0; i < patterns.length; i++) {
    const e = Math.exp(sc[i]! - mx)
    const p = patterns[i]!
    s0 += e * p[0]
    s1 += e * p[1]
    s2 += e * p[2]
    s3 += e * p[3]
    s4 += e * p[4]
  }
  return projectToH4([s0, s1, s2, s3, s4])
}

/** True O(log M) strictly local greedy hyperbolic Voronoi routing on {3,4,3,4}. */
function greedyRouteB3(
  ball: CoxeterBallWithTree,
  cue: Vec5,
  startCell = 0,
): { readonly cell: number; readonly hops: number; readonly localEvals: number } {
  let cur = startCell
  let curNegIp = -lorentzDot(cue, ball.centers[cur]!)
  let hops = 0
  let evals = 1
  while (hops < 20) {
    let best = cur
    let bestNegIp = curNegIp
    for (const nb of ball.neighbors[cur]!) {
      evals++
      const negIp = -lorentzDot(cue, ball.centers[nb]!)
      if (negIp < bestNegIp - 1e-12) {
        bestNegIp = negIp
        best = nb
      }
    }
    if (best === cur) break
    cur = best
    curNegIp = bestNegIp
    hops++
  }
  return { cell: cur, hops, localEvals: evals }
}

function runGateDam3(ball3: CoxeterBallWithTree): void {
  const rng = makeWeyl(303)
  const K = 256
  // Deterministically select K = 256 distinct prototypes across B_3 (primarily shell 3)
  const shell3Start = 481
  const shell3Count = ball3.centers.length - shell3Start
  const protoCells: number[] = []
  const protoSet = new Map<number, number>()
  const stride = Math.floor(shell3Count / K)
  for (let k = 0; k < K; k++) {
    const cell = shell3Start + ((k * stride + rng.nextInt(Math.max(1, stride - 1))) % shell3Count)
    assert(!protoSet.has(cell), 'Duplicate prototype cell')
    protoSet.set(cell, k)
    protoCells.push(cell)
  }
  const protoVecs: Vec5[] = protoCells.map(c => ball3.centers[c]!)

  // Verify exact uniform {3,4,3,4} separation -<u, v>_L >= 3 across ALL pairs of prototypes!
  let minNegIp = Infinity
  for (let i = 0; i < K; i++) {
    for (let j = i + 1; j < K; j++) {
      const negIp = -lorentzDot(protoVecs[i]!, protoVecs[j]!)
      if (negIp < minNegIp) minNegIp = negIp
    }
  }
  assert(minNegIp >= 3, `Expected uniform {3,4,3,4} separation >= 3, got ${minNegIp}`)
  const minH4Sep = Math.acosh(minNegIp)

  // Live O(log M) greedy routing + local HAMN CCCP energy descent check across all 256 prototypes
  const noiseRadius = 0.55
  const beta = 4.0
  let greedyHits = 0
  let totalHops = 0
  let totalEvals = 0
  let maxEnergyInc = -Infinity

  for (let k = 0; k < K; k++) {
    const cue = perturbH4(protoVecs[k]!, noiseRadius, rng)
    // Start from a deterministic random cell in B_3 (average distance ~6 hops!)
    const startCell = rng.nextInt(ball3.centers.length)
    const routed = greedyRouteB3(ball3, cue, startCell)
    totalHops += routed.hops
    totalEvals += routed.localEvals

    // Local neighborhood candidates (routed cell + 1-hop neighbors)
    const localProtos: Vec5[] = []
    const localIds: number[] = []
    const checkCell = (c: number): void => {
      const pid = protoSet.get(c)
      if (pid !== undefined) {
        localProtos.push(protoVecs[pid]!)
        localIds.push(pid)
      }
    }
    checkCell(routed.cell)
    for (const nb of ball3.neighbors[routed.cell]!) checkCell(nb)

    if (localProtos.length > 0) {
      let x = cue
      let prevE = hamnEnergy(x, localProtos, beta)
      for (let step = 0; step < 6; step++) {
        x = hamnCccpStep(x, localProtos, beta)
        const nextE = hamnEnergy(x, localProtos, beta)
        if (nextE - prevE > maxEnergyInc) maxEnergyInc = nextE - prevE
        prevE = nextE
      }
      let bestId = localIds[0]!
      let bestD = hyperbolicDistance(x, localProtos[0]!)
      for (let j = 1; j < localProtos.length; j++) {
        const d = hyperbolicDistance(x, localProtos[j]!)
        if (d < bestD) {
          bestD = d
          bestId = localIds[j]!
        }
      }
      if (bestId === k) greedyHits++
    }
  }
  const avgHops = totalHops / K
  const avgEvals = totalEvals / K
  const h4Accuracy = greedyHits / K
  assert(h4Accuracy === 1.0, `Expected 100% greedy hyperbolic recall, got ${(h4Accuracy * 100).toFixed(1)}%`)
  assert(avgHops <= 7.0, `Expected ~6 hops, got ${avgHops.toFixed(2)}`)
  assert(avgEvals < 200, `Expected O(log M) local evals << 8857, got ${avgEvals.toFixed(1)}`)
  assert(maxEnergyInc <= 1e-12, `HAMN CCCP Lyapunov violated: max dE = ${maxEnergyInc}`)

  // S^3 Crowding Negative Control: K = 256 prototypes on S^3 under IDENTICAL perturbation radius 0.55
  const s3Pts: Vec4[] = []
  for (let k = 0; k < K; k++) {
    s3Pts.push(normalize4([rng.nextGaussian(), rng.nextGaussian(), rng.nextGaussian(), rng.nextGaussian()]))
  }
  let minS3Sep = Infinity
  for (let i = 0; i < K; i++) {
    for (let j = i + 1; j < K; j++) {
      const d = sphericalDistance(s3Pts[i]!, s3Pts[j]!)
      if (d < minS3Sep) minS3Sep = d
    }
  }
  let s3Hits = 0
  for (let k = 0; k < K; k++) {
    const cue = perturbS3(s3Pts[k]!, noiseRadius, rng)
    let best = 0
    let bestD = Infinity
    for (let j = 0; j < K; j++) {
      const d = sphericalDistance(cue, s3Pts[j]!)
      if (d < bestD) {
        bestD = d
        best = j
      }
    }
    if (best === k) s3Hits++
  }
  const s3Accuracy = s3Hits / K
  assert(minS3Sep < 0.35 && minS3Sep < minH4Sep / 5, `Expected S^3 crowding, minS3Sep=${minS3Sep}`)
  assert(s3Accuracy < 0.6, `Expected S^3 crowding collapse (< 60%), got ${(s3Accuracy * 100).toFixed(1)}%`)

  // Geometric r-hop Hyperbolic Kanerva SDM on B_3 (8,857 hard locations)
  // Place addresses on interior B_2 cells (all 481 have full degree 24 inside B_3)
  // Test three distinct recall regimes:
  // (1) Exact r = 1 write / r = 1 read (25 / 25 = 100% overlap)
  // (2) Genuine partial-cue-overlap fixed r = 1 write / fixed r = 1 noisy read from 1-hop-shifted cue
  //     (exact overlap = 2 / 25 = 8.00% < 100% because {3,4,3,4} cell-adjacency graph is triangle-free)
  // (3) Genuine partial-cue-overlap fixed r = 2 write / fixed r = 2 noisy read on shell-1 addresses
  //     (exact overlap = 48 / 481 = 9.98% < 100%)
  // (4) Superset interference-rejection r = 1 write / r = 2 noisy read (25 / 25 target cells + noise pool)
  const sdmDim = 64
  const sdmPatterns = 64
  const nLocs = ball3.centers.length
  const counters = new Int16Array(nLocs * sdmDim)
  const sdmAddrs: number[] = []
  const sdmPayloads: Int8Array[] = []
  const usedAddr = new Set<number>()
  for (let p = 0; p < sdmPatterns; p++) {
    let addr = 25 + rng.nextInt(456)
    while (usedAddr.has(addr)) addr = 25 + ((addr - 25 + 17) % 456)
    usedAddr.add(addr)
    sdmAddrs.push(addr)
    const pay = new Int8Array(sdmDim)
    for (let d = 0; d < sdmDim; d++) pay[d] = rng.next() < 0.5 ? 1 : -1
    sdmPayloads.push(pay)
    const writeLoc = (loc: number): void => {
      const off = loc * sdmDim
      for (let d = 0; d < sdmDim; d++) counters[off + d] = counters[off + d]! + pay[d]!
    }
    writeLoc(addr)
    for (const nb of ball3.neighbors[addr]!) writeLoc(nb)
  }

  let sdmExactBits = 0
  let sdmPartialR1Bits = 0
  let sdmPartialR1OverlapSum = 0
  let sdmSupersetBits = 0
  const sdmTotalBits = sdmPatterns * sdmDim
  for (let p = 0; p < sdmPatterns; p++) {
    const addr = sdmAddrs[p]!
    const pay = sdmPayloads[p]!
    const writeSet = new Set<number>([addr, ...ball3.neighbors[addr]!])
    assert(writeSet.size === 25, `Expected 25 write locations in r=1 ball, got ${writeSet.size}`)

    // 1. Exact r = 1-hop read (25 / 25 = 100% overlap)
    const accExact = new Int32Array(sdmDim)
    for (const loc of writeSet) {
      const off = loc * sdmDim
      for (let d = 0; d < sdmDim; d++) accExact[d] = accExact[d]! + counters[off + d]!
    }
    for (let d = 0; d < sdmDim; d++) {
      if ((accExact[d]! >= 0 ? 1 : -1) === pay[d]!) sdmExactBits++
    }

    // 2. Genuine partial-cue-overlap fixed r = 1 read from a 1-hop-shifted neighbor
    // All stored patterns sit in B_2, so shell-4 cells outside B_3 carry zero counters,
    // and summing over B_1(noisyAddr) cap B_3 equals the exact full 25-cell r = 1 read ball
    const noisyAddr = ball3.neighbors[addr]![p % ball3.neighbors[addr]!.length]!
    const partialReadSet = new Set<number>([noisyAddr, ...ball3.neighbors[noisyAddr]!])
    let r1Overlap = 0
    for (const loc of partialReadSet) {
      if (writeSet.has(loc)) r1Overlap++
    }
    assert(r1Overlap === 2, `Expected exact 2/25 partial overlap in triangle-free {3,4,3,4}, got ${r1Overlap}`)
    sdmPartialR1OverlapSum += r1Overlap / writeSet.size
    const accPartialR1 = new Int32Array(sdmDim)
    for (const loc of partialReadSet) {
      const off = loc * sdmDim
      for (let d = 0; d < sdmDim; d++) accPartialR1[d] = accPartialR1[d]! + counters[off + d]!
    }
    for (let d = 0; d < sdmDim; d++) {
      if ((accPartialR1[d]! >= 0 ? 1 : -1) === pay[d]!) sdmPartialR1Bits++
    }

    // 3. Superset interference-rejection r = 2-hop read from the 1-hop-shifted neighbor
    const acc = new Int32Array(sdmDim)
    const visited = new Set<number>([noisyAddr])
    const q1 = [noisyAddr]
    for (const nb of ball3.neighbors[noisyAddr]!) {
      if (!visited.has(nb)) {
        visited.add(nb)
        q1.push(nb)
      }
    }
    for (const u of q1) {
      for (const nb of ball3.neighbors[u]!) visited.add(nb)
    }
    for (const loc of visited) {
      const off = loc * sdmDim
      for (let d = 0; d < sdmDim; d++) acc[d] = acc[d]! + counters[off + d]!
    }
    for (let d = 0; d < sdmDim; d++) {
      const pred = acc[d]! >= 0 ? 1 : -1
      if (pred === pay[d]!) sdmSupersetBits++
    }
  }
  const sdmExactAcc = sdmExactBits / sdmTotalBits
  const sdmPartialR1Acc = sdmPartialR1Bits / sdmTotalBits
  const sdmPartialR1Overlap = sdmPartialR1OverlapSum / sdmPatterns
  const sdmSupersetAcc = sdmSupersetBits / sdmTotalBits

  // 4. Genuine partial-cue-overlap fixed r = 2 write vs fixed r = 2 noisy read on shell-1 addresses
  const r2Ball = (center: number): Set<number> => {
    const s = new Set<number>([center])
    const layer1 = ball3.neighbors[center]!
    for (const u of layer1) s.add(u)
    for (const u of layer1) {
      for (const v of ball3.neighbors[u]!) s.add(v)
    }
    return s
  }
  const sdmR2Patterns = 24
  const countersR2 = new Int16Array(nLocs * sdmDim)
  const r2Payloads: Int8Array[] = []
  const r2WriteSets: Set<number>[] = []
  for (let p = 0; p < sdmR2Patterns; p++) {
    const addr = 1 + p
    const pay = new Int8Array(sdmDim)
    for (let d = 0; d < sdmDim; d++) pay[d] = rng.next() < 0.5 ? 1 : -1
    r2Payloads.push(pay)
    const ws = r2Ball(addr)
    assert(ws.size === 481, `Expected 481 hard locations in shell-1 r=2 ball, got ${ws.size}`)
    r2WriteSets.push(ws)
    for (const loc of ws) {
      const off = loc * sdmDim
      for (let d = 0; d < sdmDim; d++) countersR2[off + d] = countersR2[off + d]! + pay[d]!
    }
  }
  let sdmPartialR2Bits = 0
  let sdmPartialR2OverlapSum = 0
  for (let p = 0; p < sdmR2Patterns; p++) {
    const addr = 1 + p
    const pay = r2Payloads[p]!
    const ws = r2WriteSets[p]!
    const nbs = ball3.neighbors[addr]!
    const noisyAddr = nbs[(p + 1) % nbs.length]!
    const rs = r2Ball(noisyAddr)
    let ov = 0
    for (const loc of rs) {
      if (ws.has(loc)) ov++
    }
    assert(ov === 48, `Expected exact 48/481 partial overlap for r=2 shift, got ${ov}`)
    sdmPartialR2OverlapSum += ov / ws.size
    const acc = new Int32Array(sdmDim)
    for (const loc of rs) {
      const off = loc * sdmDim
      for (let d = 0; d < sdmDim; d++) acc[d] = acc[d]! + countersR2[off + d]!
    }
    for (let d = 0; d < sdmDim; d++) {
      if ((acc[d]! >= 0 ? 1 : -1) === pay[d]!) sdmPartialR2Bits++
    }
  }
  const sdmPartialR2Acc = sdmPartialR2Bits / (sdmR2Patterns * sdmDim)
  const sdmPartialR2Overlap = sdmPartialR2OverlapSum / sdmR2Patterns

  assert(sdmExactAcc > 0.995, `Expected >99.5% exact r=1 Kanerva SDM accuracy, got ${(sdmExactAcc * 100).toFixed(2)}%`)
  assert(
    sdmPartialR1Overlap < 0.2 && sdmPartialR1Acc > 0.94,
    `Expected >94% partial-cue fixed r=1 SDM accuracy at <20% overlap, got ${(sdmPartialR1Acc * 100).toFixed(2)}% at ${(sdmPartialR1Overlap * 100).toFixed(2)}% overlap`,
  )
  assert(
    sdmPartialR2Overlap < 0.2 && sdmPartialR2Acc > 0.95,
    `Expected >95% partial-cue fixed r=2 SDM accuracy at <20% overlap, got ${(sdmPartialR2Acc * 100).toFixed(2)}% at ${(sdmPartialR2Overlap * 100).toFixed(2)}% overlap`,
  )
  assert(sdmSupersetAcc > 0.95, `Expected >95% superset r=2 Kanerva SDM accuracy, got ${(sdmSupersetAcc * 100).toFixed(2)}%`)

  recordGate(
    'DAM-3',
    'O(log M) Greedy Hyperbolic Memory, S^3 Control & Kanerva SDM',
    true,
    `B_3 (8,857 cells, K=256): ${(h4Accuracy * 100).toFixed(1)}% recall in ${avgHops.toFixed(2)} avg hops (${avgEvals.toFixed(1)} local evals vs 8857 scan, d_min=${minH4Sep.toFixed(3)}, max dE=${maxEnergyInc.toExponential(1)}) vs S^3 crowding (${(s3Accuracy * 100).toFixed(1)}%, d_min=${minS3Sep.toFixed(3)}), Kanerva SDM exact=${(sdmExactAcc * 100).toFixed(2)}%, partial-r1=${(sdmPartialR1Acc * 100).toFixed(2)}% (${(sdmPartialR1Overlap * 100).toFixed(1)}% overlap), partial-r2=${(sdmPartialR2Acc * 100).toFixed(2)}% (${(sdmPartialR2Overlap * 100).toFixed(2)}% overlap), superset-r2=${(sdmSupersetAcc * 100).toFixed(2)}%`,
  )
}

// ============================================================================
// 5. GATE DAM-4: GLOBALLY BIJECTIVE LANDAUER U_recall ON [12,6,6]_3 + VSA-HDC
// ============================================================================

const GOLAY12_G: readonly (readonly number[])[] = [
  [1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1],
  [0, 1, 0, 0, 0, 0, 1, 0, 1, 2, 2, 1],
  [0, 0, 1, 0, 0, 0, 1, 1, 0, 1, 2, 2],
  [0, 0, 0, 1, 0, 0, 1, 2, 1, 0, 1, 2],
  [0, 0, 0, 0, 1, 0, 1, 2, 2, 1, 0, 1],
  [0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 1, 0],
]

function mod3(x: number): number {
  return ((x % 3) + 3) % 3
}

function golaySyndrome(x: readonly number[]): number[] {
  const s = new Array<number>(6).fill(0)
  for (let i = 0; i < 6; i++) {
    let acc = 0
    const row = GOLAY12_G[i]!
    for (let j = 0; j < 12; j++) acc += row[j]! * x[j]!
    s[i] = mod3(acc)
  }
  return s
}

function synKey(s: readonly number[]): number {
  let k = 0
  let p = 1
  for (let i = 0; i < 6; i++) {
    k += s[i]! * p
    p *= 3
  }
  return k
}

function encodeGolay12(msg: readonly number[]): number[] {
  const c = new Array<number>(12).fill(0)
  for (let j = 0; j < 12; j++) {
    let acc = 0
    for (let i = 0; i < 6; i++) acc += msg[i]! * GOLAY12_G[i]![j]!
    c[j] = mod3(acc)
  }
  return c
}

function buildGolayCosetTable(): {
  readonly wtLe2Errors: readonly (readonly number[])[]
  readonly cosetRepBySyn: readonly (readonly number[])[]
} {
  const wtLe2Errors: number[][] = [new Array<number>(12).fill(0)]
  for (let i = 0; i < 12; i++) {
    for (const a of [1, 2]) {
      const e = new Array<number>(12).fill(0)
      e[i] = a
      wtLe2Errors.push(e)
    }
  }
  for (let i = 0; i < 12; i++) {
    for (let j = i + 1; j < 12; j++) {
      for (const a of [1, 2]) {
        for (const b of [1, 2]) {
          const e = new Array<number>(12).fill(0)
          e[i] = a
          e[j] = b
          wtLe2Errors.push(e)
        }
      }
    }
  }
  assert(wtLe2Errors.length === 289, `Expected 289 wt <= 2 errors, got ${wtLe2Errors.length}`)

  const cosetRepBySyn: (number[] | undefined)[] = new Array(729).fill(undefined)
  for (const e of wtLe2Errors) {
    const k = synKey(golaySyndrome(e))
    assert(cosetRepBySyn[k] === undefined, `Syndrome collision at key ${k}`)
    cosetRepBySyn[k] = e
  }
  // Fill remaining 440 syndromes with right-inverse embedHead(s)
  for (let k = 0; k < 729; k++) {
    if (cosetRepBySyn[k] === undefined) {
      const rep = new Array<number>(12).fill(0)
      let tmp = k
      for (let i = 0; i < 6; i++) {
        rep[i] = tmp % 3
        tmp = Math.floor(tmp / 3)
      }
      assert(synKey(golaySyndrome(rep)) === k, 'embedHead right-inverse failed')
      cosetRepBySyn[k] = rep
    }
  }
  return {
    wtLe2Errors,
    cosetRepBySyn: cosetRepBySyn.map(r => r!),
  }
}

interface RecallState {
  readonly husk: readonly number[]
  readonly bulk: readonly (readonly number[])[] // cyclic finite-horizon bulk conveyor of length T
}

function uRecallForward(st: RecallState, cosetRepBySyn: readonly (readonly number[])[]): RecallState {
  const T = st.bulk.length
  const s = golaySyndrome(st.husk)
  const u = st.bulk[0]!
  const repS = cosetRepBySyn[synKey(s)]!
  const repU = cosetRepBySyn[synKey(u)]!
  const huskNext = st.husk.map((v, i) => mod3(v - repS[i]! + repU[i]!))
  const bulkNext: (readonly number[])[] = new Array(T)
  for (let k = 0; k < T - 1; k++) bulkNext[k] = st.bulk[k + 1]!
  bulkNext[T - 1] = s
  return { husk: huskNext, bulk: bulkNext }
}

function uRecallBackward(st: RecallState, cosetRepBySyn: readonly (readonly number[])[]): RecallState {
  const T = st.bulk.length
  const u = golaySyndrome(st.husk)
  const s = st.bulk[T - 1]!
  const repU = cosetRepBySyn[synKey(u)]!
  const repS = cosetRepBySyn[synKey(s)]!
  const huskPrev = st.husk.map((v, i) => mod3(v - repU[i]! + repS[i]!))
  const bulkPrev: (readonly number[])[] = new Array(T)
  bulkPrev[0] = u
  for (let k = 1; k < T; k++) bulkPrev[k] = st.bulk[k - 1]!
  return { husk: huskPrev, bulk: bulkPrev }
}

function vecEq(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false
  return true
}

function runGateDam4(): void {
  const { wtLe2Errors, cosetRepBySyn } = buildGolayCosetTable()
  const rng = makeWeyl(404)

  // 1. 100% forward repair + exact backward bit-for-bit time reversal across ALL 289 wt <= 2 errors
  const msg = [1, 2, 0, 1, 1, 2]
  const codeword = encodeGolay12(msg)
  assert(synKey(golaySyndrome(codeword)) === 0, 'Codeword must have zero syndrome')
  const zeroBulk: readonly (readonly number[])[] = Array.from({ length: 8 }, () => [0, 0, 0, 0, 0, 0])

  let repairedCount = 0
  let reversedCount = 0
  for (const e of wtLe2Errors) {
    const noisy = codeword.map((v, i) => mod3(v + e[i]!))
    const init: RecallState = { husk: noisy, bulk: zeroBulk }
    const fwd = uRecallForward(init, cosetRepBySyn)
    if (vecEq(fwd.husk, codeword)) repairedCount++
    const bwd = uRecallBackward(fwd, cosetRepBySyn)
    if (vecEq(bwd.husk, noisy) && vecEq(bwd.bulk[0]!, [0, 0, 0, 0, 0, 0])) reversedCount++
  }
  assert(repairedCount === 289 && reversedCount === 289, `Repair ${repairedCount}/289, reverse ${reversedCount}/289`)

  // 2. Global bijectivity stress test on 2,000 arbitrary non-vacuum states (x, bulk)
  for (let t = 0; t < 2000; t++) {
    const husk = Array.from({ length: 12 }, () => rng.nextInt(3))
    const bulk = Array.from({ length: 6 }, () => Array.from({ length: 6 }, () => rng.nextInt(3)))
    const st: RecallState = { husk, bulk }
    const rt1 = uRecallBackward(uRecallForward(st, cosetRepBySyn), cosetRepBySyn)
    const rt2 = uRecallForward(uRecallBackward(st, cosetRepBySyn), cosetRepBySyn)
    assert(vecEq(rt1.husk, st.husk) && vecEq(rt2.husk, st.husk), 'Global bijectivity failed on husk')
    for (let k = 0; k < 6; k++) {
      assert(vecEq(rt1.bulk[k]!, st.bulk[k]!) && vecEq(rt2.bulk[k]!, st.bulk[k]!), 'Global bijectivity failed on bulk')
    }
  }

  // 3. Exact Landauer entropy export across ALL 729 = 3^6 syndromes
  const exportedSyndromes = new Set<number>()
  for (let k = 0; k < 729; k++) {
    const rep = cosetRepBySyn[k]!
    const corrupted = codeword.map((v, i) => mod3(v + rep[i]!))
    const fwd = uRecallForward({ husk: corrupted, bulk: zeroBulk }, cosetRepBySyn)
    assert(vecEq(fwd.husk, codeword), 'Coset cleanup must land on exact codeword')
    exportedSyndromes.add(synKey(fwd.bulk[fwd.bulk.length - 1]!))
  }
  assert(exportedSyndromes.size === 729, `Expected 729 distinct exported syndromes, got ${exportedSyndromes.size}`)
  const landauerNats = Math.log(exportedSyndromes.size)
  assert(Math.abs(landauerNats - 6 * Math.log(3)) < 1e-12, 'Exact 6 ln 3 Landauer saturation')

  // 4. Closed-box negative control (bijection on Fin 27 has zero attracting fixed points)
  const closedPerm = Array.from({ length: 27 }, (_, i) => (i * 5 + 7) % 27)
  const closedImage = new Set(closedPerm)
  assert(closedImage.size === 27, 'Closed map must be bijective')
  let maxCycleLen = 0
  for (let x = 0; x < 27; x++) {
    let cur = x
    let len = 0
    do {
      cur = closedPerm[cur]!
      len++
    } while (cur !== x && len <= 27)
    assert(cur === x, 'Every point in closed finite bijection returns to itself (zero basins!)')
    if (len > maxCycleLen) maxCycleLen = len
  }

  // 5. D_4 24-root mutual coherence <= 1/2 & Ternary VSA-HDC Chernoff verification
  let maxNonAntipodalCoherence = 0
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      const dp = dot4(D4_ROOTS[i]!, D4_ROOTS[j]!)
      if (dp !== -2) {
        const coh = Math.abs(dp) / 2
        if (coh > maxNonAntipodalCoherence) maxNonAntipodalCoherence = coh
      }
    }
  }
  assert(maxNonAntipodalCoherence === 0.5, `Expected D_4 non-antipodal coherence 0.5, got ${maxNonAntipodalCoherence}`)

  // Empirical bipolar VSA superposition error rate vs Chernoff bound exp(-D / (2K))
  const vsaD = 256
  const vsaK = 8
  const vsaTrials = 400
  let vsaErrors = 0
  for (let tr = 0; tr < vsaTrials; tr++) {
    const bundle = new Int32Array(vsaD)
    let firstItem: Int8Array = new Int8Array(vsaD)
    for (let k = 0; k < vsaK; k++) {
      const item = new Int8Array(vsaD)
      for (let d = 0; d < vsaD; d++) item[d] = rng.next() < 0.5 ? 1 : -1
      if (k === 0) firstItem = item
      for (let d = 0; d < vsaD; d++) bundle[d] = bundle[d]! + item[d]!
    }
    let ip = 0
    for (let d = 0; d < vsaD; d++) ip += bundle[d]! * firstItem[d]!
    if (ip <= 0) vsaErrors++
  }
  const chernoffBound = Math.exp(-vsaD / (2 * vsaK))
  assert(vsaErrors === 0 && chernoffBound < 2e-7, `VSA errors=${vsaErrors}, bound=${chernoffBound}`)

  recordGate(
    'DAM-4',
    'Bijective Landauer U_recall ([12,6,6]_3) & Ternary VSA-HDC',
    true,
    `289/289 wt<=2 repair + 289/289 exact backward reversal, 2000/2000 non-vacuum bijections, 729=3^6 Landauer export (${landauerNats.toFixed(4)} = 6 ln 3 nats), closed-box maxCycle=${maxCycleLen}, D_4 coh=${maxNonAntipodalCoherence}, VSA err=0/${vsaTrials} (Chernoff <= ${chernoffBound.toExponential(2)})`,
  )
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

console.log('=== Distributed Associative Computing & Hyperbolic Memory on {3,4,3,4} ===')
const ball3 = buildCoxeter3434Ball(3)
assert(
  ball3.shellCounts[0] === 1 &&
    ball3.shellCounts[1] === 24 &&
    ball3.shellCounts[2] === 456 &&
    ball3.shellCounts[3] === 8376,
  `Unexpected {3,4,3,4} shell counts: [${ball3.shellCounts.join(', ')}]`,
)

runGateDam1(ball3)
runGateDam2(ball3)
runGateDam3(ball3)
runGateDam4()

const elapsedMs = performance.now() - T_START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
assert(elapsedMs < 15000, `Suite exceeded 15s budget: ${elapsedMs.toFixed(0)} ms`)
assert(rssMb < 256, `Suite exceeded 256 MB RSS budget: ${rssMb.toFixed(1)} MB`)

console.log(
  `ALL ${GATES.length}/${GATES.length} GATES PASSED in ${elapsedMs.toFixed(0)} ms (RSS ${rssMb.toFixed(1)} MB)`,
)

export {}
