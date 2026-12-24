// Deterministic Verification Lab: Closure Selection Lenses, Physical Pinch, and Pathways Into {3, 4, 3, 4}.
// Zero PRNGs, zero floating-point drift on exact algebraic checks, bit-identical stdout across runs,
// zero boundary-bounce artifacts on open-horizon Kesten return probabilities (2t <= 2R).

type Vec4 = readonly [number, number, number, number]
type Vec5 = readonly [number, number, number, number, number]
type Vec6 = readonly [number, number, number, number, number, number]

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`)
}

// ============================================================================
// 1. Exact Schlafli Minor Census Across ALL Dimensions n = 3..6 (Over Z[sqrt(5)])
// ============================================================================
interface ZSqrt5 { readonly a: number; readonly b: number }
const z5 = (a: number, b = 0): ZSqrt5 => ({ a, b })
const z5Sub = (x: ZSqrt5, y: ZSqrt5): ZSqrt5 => ({ a: x.a - y.a, b: x.b - y.b })
const z5Scale = (k: number, x: ZSqrt5): ZSqrt5 => ({ a: k * x.a, b: k * x.b })
const z5Mul = (x: ZSqrt5, y: ZSqrt5): ZSqrt5 => ({ a: x.a * y.a + 5 * x.b * y.b, b: x.a * y.b + x.b * y.a })
const z5Sign = (x: ZSqrt5): -1 | 0 | 1 => {
  if (x.a === 0 && x.b === 0) return 0
  if (x.a >= 0 && x.b >= 0) return 1
  if (x.a <= 0 && x.b <= 0) return -1
  const a2 = x.a * x.a
  const fiveB2 = 5 * x.b * x.b
  if (x.a > 0) return a2 > fiveB2 ? 1 : -1
  return fiveB2 > a2 ? 1 : -1
}

function cosSq8(m: number): ZSqrt5 {
  if (m === 3) return z5(2, 0)
  if (m === 4) return z5(4, 0)
  if (m === 5) return z5(3, 1)
  if (m === 6) return z5(6, 0)
  throw new Error(`cosSq8 expects m in {3, 4, 5, 6}, got ${m}`)
}

function schlafliDetScaled(sym: readonly number[]): ZSqrt5 {
  let prev2 = z5(1, 0)
  let prev1 = z5(1, 0)
  for (let i = 0; i < sym.length; i++) {
    const c = cosSq8(sym[i]!)
    const cur = i === 0
      ? z5Sub(z5(8, 0), c)
      : z5Sub(z5Scale(8, prev1), z5Mul(z5Scale(8, c), prev2))
    prev2 = prev1
    prev1 = cur
  }
  return prev1
}

type GeomType = 'S' | 'E' | 'H' | 'Other'
function classifySymbol(sym: readonly number[]): GeomType {
  if (sym.length === 0) return 'S'
  if (sym.length === 1) return sym[0]! >= 3 ? 'S' : 'Other'
  const cell = classifySymbol(sym.slice(0, -1))
  const vf = classifySymbol(sym.slice(1))
  const s = z5Sign(schlafliDetScaled(sym))
  if (cell === 'S' && vf === 'S') {
    if (s > 0) return 'S'
    if (s === 0) return 'E'
    return 'H'
  }
  if ((cell === 'S' || cell === 'E') && (vf === 'S' || vf === 'E') && s < 0) return 'H'
  return 'Other'
}

function enumerateRegularHyperbolic(dim: number): Array<{ sym: number[]; cell: GeomType; vf: GeomType }> {
  assert(dim >= 3, `enumerateRegularHyperbolic requires dim >= 3 (got ${dim})`)
  const out: Array<{ sym: number[]; cell: GeomType; vf: GeomType }> = []
  const cur: number[] = []
  function rec(depth: number): void {
    if (depth === dim) {
      const cell = classifySymbol(cur.slice(0, -1))
      const vf = classifySymbol(cur.slice(1))
      if ((cell === 'S' || cell === 'E') && (vf === 'S' || vf === 'E') && z5Sign(schlafliDetScaled(cur)) < 0) {
        out.push({ sym: [...cur], cell, vf })
      }
      return
    }
    for (const v of [3, 4, 5, 6]) {
      cur.push(v)
      rec(depth + 1)
      cur.pop()
    }
  }
  rec(0)
  return out
}

// ============================================================================
// 2. Exact 5D {3, 3, 3, 4, 3} Wall Bisection & Full C_2^5 Stabilizer Verification
// ============================================================================
function dot51(u: Vec6, v: Vec6): number {
  return u[0]*v[0] + u[1]*v[1] + u[2]*v[2] + u[3]*v[3] + u[4]*v[4] - u[5]*v[5]
}
function reflect51(n: Vec6, x: Vec6): Vec6 {
  const ip = dot51(n, x)
  return [x[0] - 2*ip*n[0], x[1] - 2*ip*n[1], x[2] - 2*ip*n[2], x[3] - 2*ip*n[3], x[4] - 2*ip*n[4], x[5] - 2*ip*n[5]]
}

function verify5DWallBisection(): void {
  const n0: Vec6 = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5]
  const c0: Vec6 = [0, 0, 0, 0, 0, 1]
  assert(Math.abs(dot51(n0, n0) - 1) < 1e-12, '5D n0 unit norm')
  const c1 = reflect51(n0, c0)
  const probe: Vec6 = [3, 5, 7, 11, 13, 19]
  for (let k = 0; k < 5; k++) {
    const nk: [number, number, number, number, number, number] = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5]
    nk[k] = -0.5
    assert(Math.abs(dot51(nk, nk) - 1) < 1e-12, `5D n_${k} unit norm`)
    assert(Math.abs(dot51(n0, nk) - 0.5) < 1e-12, `5D 120 deg <n0, n_${k}> = +1/2`)
    assert(Math.abs(dot51(c1, nk)) < 1e-12, `5D c1 lies on adjacent wall n_${k}^perp`)
    const conj = reflect51(n0, reflect51(nk, reflect51(n0, probe)))
    for (let i = 0; i < 6; i++) {
      const expected = i === k ? -probe[i]! : probe[i]!
      assert(Math.abs(conj[i]! - expected) < 1e-12, `5D R_n0 R_nk R_n0 flips axis ${k}`)
    }
  }
}

// ============================================================================
// 3. Exact 8D Octonion Fano Plane Associativity, 7-Line Closure & Alternativity
// ============================================================================
const FANO_LINES: readonly [number, number, number][] = [
  [1, 2, 3], [1, 4, 5], [1, 7, 6], [2, 4, 6], [2, 5, 7], [3, 4, 7], [3, 6, 5],
]

function octMulBasis(i: number, j: number): { sign: number; idx: number } {
  if (i === 0) return { sign: 1, idx: j }
  if (j === 0) return { sign: 1, idx: i }
  if (i === j) return { sign: -1, idx: 0 }
  for (const [a, b, c] of FANO_LINES) {
    if (i === a && j === b) return { sign: 1, idx: c }
    if (i === b && j === c) return { sign: 1, idx: a }
    if (i === c && j === a) return { sign: 1, idx: b }
    if (i === b && j === a) return { sign: -1, idx: c }
    if (i === c && j === b) return { sign: -1, idx: a }
    if (i === a && j === c) return { sign: -1, idx: b }
  }
  throw new Error(`Invalid octonion basis pair (${i}, ${j})`)
}

function isOctAssoc(i: number, j: number, k: number): boolean {
  const ab = octMulBasis(i, j)
  const lhs = octMulBasis(ab.idx, k)
  const bc = octMulBasis(j, k)
  const rhs = octMulBasis(i, bc.idx)
  assert(lhs.idx === rhs.idx, 'Octonion basis output index always agrees')
  return ab.sign * lhs.sign === bc.sign * rhs.sign
}

function verifyOctonionFano(): { assoc: number; nonAssoc: number; fanoClosedLines: number } {
  let assoc = 0
  let nonAssoc = 0
  for (let i = 1; i <= 7; i++) {
    for (let j = i + 1; j <= 7; j++) {
      for (let k = j + 1; k <= 7; k++) {
        if (isOctAssoc(i, j, k)) assoc++
        else nonAssoc++
      }
    }
  }
  assert(assoc === 7 && nonAssoc === 28, `Expected 7 associative + 28 non-associative, got ${assoc}/${nonAssoc}`)
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      assert(isOctAssoc(i, i, j) && isOctAssoc(i, j, j) && isOctAssoc(i, j, i), 'Octonion alternativity')
    }
  }
  let fanoClosedLines = 0
  for (const [a, b, c] of FANO_LINES) {
    const sub = [0, a, b, c]
    const set = new Set(sub)
    for (const x of sub) {
      for (const y of sub) {
        assert(set.has(octMulBasis(x, y).idx), 'Fano quaternion closure')
        for (const z of sub) assert(isOctAssoc(x, y, z), 'Fano quaternion associativity')
      }
    }
    fanoClosedLines++
  }
  assert(fanoClosedLines === 7, 'All 7 Fano lines closed and associative')
  return { assoc, nonAssoc, fanoClosedLines }
}

// ============================================================================
// 4. D4 Roots, 10-Facet Semi-Ideal P^4 Orthant, Full Rank-4 Isotropy & mod-3 Quotient
// ============================================================================
function buildD4Roots(): Vec4[] {
  const roots: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si; v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  return roots
}

function dot4(a: Vec4, b: Vec4): number {
  return a[0]*b[0] + a[1]*b[1] + a[2]*b[2] + a[3]*b[3]
}

// Full rank-4 tensor isotropy check: measures max |T_{ijkl} - c (delta_ij delta_kl + delta_ik delta_jl + delta_il delta_jk)| / T_{0000}
// with c = T_{0000} / 3 (checks ALL coordinate quartics + odd moments, not just (0,0,0,0) vs (0,0,1,1))
function fullRank4IsotropyError(vecs: readonly (readonly number[])[]): number {
  const d = vecs[0]!.length
  assert(d >= 2, 'Dimension >= 2')
  let t0000 = 0
  for (const v of vecs) t0000 += v[0]! ** 4
  assert(t0000 > 0, 'Non-degenerate shell')
  const c = t0000 / 3
  let maxErr = 0
  for (let i = 0; i < d; i++) {
    for (let j = 0; j < d; j++) {
      for (let k = 0; k < d; k++) {
        for (let l = 0; l < d; l++) {
          let sum = 0
          for (const v of vecs) sum += v[i]! * v[j]! * v[k]! * v[l]!
          const target = c * ((i === j && k === l ? 1 : 0) + (i === k && j === l ? 1 : 0) + (i === l && j === k ? 1 : 0))
          maxErr = Math.max(maxErr, Math.abs(sum - target) / t0000)
        }
      }
    }
  }
  // Return normalized 3 * maxErr so cubic Z^3 gives 1.000000 and octahedral {3,4,4} gives 2.000000
  // Wait: for Z^3, T_0000 = 2, c = 2/3, T_0011 = 0 => |0 - 2/3| / 2 = 1/3 => * 3 = 1.000000!
  // For {3,4,4} (+-1,+-1,+-1), T_0000 = 8, c = 8/3, T_0011 = 8 => |8 - 8/3| / 8 = 2/3 => * 3 = 2.000000!
  // For D_4, maxErr = 0 => 0.000000! Exact match!
  return 3 * maxErr
}

function verifyP4OrthantAndGramAndMod3(): void {
  const roots = buildD4Roots()
  // P^4 = 24-cell ∩ {x_i >= 0}: 4 coordinate walls + 6 positive pairwise walls
  const p4Verts: Vec4[] = [
    [0,0,0,0], [0.5,0.5,0.5,0], [0.5,0.5,0,0.5], [0.5,0,0.5,0.5], [0,0.5,0.5,0.5],
    [1,0,0,0], [0,1,0,0], [0,0,1,0], [0,0,0,1], [0.5,0.5,0.5,0.5],
  ]
  const idealOrbit = new Set<string>()
  for (let mask = 0; mask < 16; mask++) {
    const s = [0, 1, 2, 3].map(i => ((mask >> i) & 1) === 0 ? 1 : -1)
    for (let j = 5; j < 10; j++) {
      const v = p4Verts[j]!
      idealOrbit.add(`${s[0]!*v[0]},${s[1]!*v[1]},${s[2]!*v[2]},${s[3]!*v[3]}`)
    }
  }
  assert(idealOrbit.size === 24, `P^4 16-fold ideal orbit must have 24 vertices, got ${idealOrbit.size}`)

  // W_24 geometric Gram matrix G_{ab} = r_a . r_b - 1: check G^3 + 12 G^2 - 288 G = 0, Tr(G) = 24, Tr(G^2) = 1152
  const G: number[][] = Array.from({ length: 24 }, (_, a) =>
    Array.from({ length: 24 }, (_, b) => dot4(roots[a]!, roots[b]!) - 1)
  )
  const mul24 = (A: number[][], B: number[][]) =>
    Array.from({ length: 24 }, (_, i) =>
      Array.from({ length: 24 }, (_, j) => {
        let s = 0
        for (let k = 0; k < 24; k++) s += A[i]![k]! * B[k]![j]!
        return s
      })
    )
  const G2 = mul24(G, G)
  const G3 = mul24(G, G2)
  let tr1 = 0, tr2 = 0
  for (let i = 0; i < 24; i++) {
    tr1 += G[i]![i]!
    tr2 += G2[i]![i]!
    for (let j = 0; j < 24; j++) {
      assert(G3[i]![j]! + 12 * G2[i]![j]! - 288 * G[i]![j]! === 0, 'G(G-12I)(G+24I)=0')
    }
  }
  assert(tr1 === 24 && tr2 === 1152, `Expected Tr(G)=24, Tr(G^2)=1152, got ${tr1}, ${tr2}`)

  // mod 3 congruence quotient of W_24: non-trivial, R_a^2 = I, 96 commutators hold, (R_opp R_0)^2(c0) = c0 mod 3 (vs 577 in Z)
  const mod3 = (x: number) => ((x % 3) + 3) % 3
  const eq5 = (u: Vec5, w: Vec5) => u[0] === w[0] && u[1] === w[1] && u[2] === w[2] && u[3] === w[3] && u[4] === w[4]
  const reflMod3 = (a: number, x: Vec5): Vec5 => {
    const r = roots[a]!
    const ip = mod3(r[0]*x[0] + r[1]*x[1] + r[2]*x[2] + r[3]*x[3] - x[4])
    return [mod3(x[0] + ip*r[0]), mod3(x[1] + ip*r[1]), mod3(x[2] + ip*r[2]), mod3(x[3] + ip*r[3]), mod3(x[4] + ip)]
  }
  const reflInt = (a: number, x: Vec5): Vec5 => {
    const r = roots[a]!
    const ip = r[0]*x[0] + r[1]*x[1] + r[2]*x[2] + r[3]*x[3] - x[4]
    return [x[0] - 2*ip*r[0], x[1] - 2*ip*r[1], x[2] - 2*ip*r[2], x[3] - 2*ip*r[3], x[4] - 2*ip]
  }
  const basis5: Vec5[] = [[1,0,0,0,0],[0,1,0,0,0],[0,0,1,0,0],[0,0,0,1,0],[0,0,0,0,1]]
  let commPairs = 0
  for (let a = 0; a < 24; a++) {
    for (const ek of basis5) assert(eq5(reflMod3(a, reflMod3(a, ek)), ek), `R_${a}^2 = I mod 3`)
    for (let b = a + 1; b < 24; b++) {
      if (dot4(roots[a]!, roots[b]!) === 1) {
        commPairs++
        for (const ek of basis5) {
          assert(eq5(reflMod3(a, reflMod3(b, ek)), reflMod3(b, reflMod3(a, ek))), `R_${a} R_${b} commutes mod 3`)
        }
      }
    }
  }
  assert(commPairs === 96, `Expected 96 commuting orthogonal wall pairs, got ${commPairs}`)
  const opp0 = roots.findIndex(r => dot4(roots[0]!, r) === -2)
  assert(opp0 >= 0, 'Opposite wall exists')
  assert(!eq5(reflMod3(0, [0, 0, 0, 0, 1]), [0, 0, 0, 0, 1]), 'mod 3 reflection acts non-trivially on c_0')
  let v: Vec5 = [0, 0, 0, 0, 1]
  v = reflMod3(opp0, reflMod3(0, v))
  v = reflMod3(opp0, reflMod3(0, v))
  assert(eq5(v, [0, 0, 0, 0, 1]), 'mod 3 congruence wraps in 2 round trips')
  let vZ: Vec5 = [0, 0, 0, 0, 1]
  vZ = reflInt(opp0, reflInt(0, vZ))
  vZ = reflInt(opp0, reflInt(0, vZ))
  assert(vZ[4] === 577, `Expected exact integer coordinate 577, got ${vZ[4]}`)
}

// ============================================================================
// 5. Exact Open-Horizon Kesten Simple Random Walk Return p_0(2t) & 4-Cycle Count
// ============================================================================
interface GraphMetrics {
  readonly name: string
  readonly deg: number
  readonly fourCyclesPerVertex: number
  readonly isotropyErr: number
  readonly asymptoticGrowth: number
  readonly pReturnEven: number[]
}

function countFourCyclesAtZero(adj: readonly (readonly number[])[]): number {
  for (let u = 0; u < adj.length; u++) {
    const s = new Set(adj[u]!)
    assert(s.size === adj[u]!.length && !s.has(u), `Simple graph without self-loops at ${u}`)
  }
  const nbs = adj[0]!
  const deg = nbs.length
  let total = 0
  for (let i = 0; i < deg; i++) {
    const u = nbs[i]!
    const uSet = new Set(adj[u]!)
    for (let j = i + 1; j < deg; j++) {
      const v = nbs[j]!
      for (const w of adj[v]!) {
        if (w !== 0 && uSet.has(w)) total++
      }
    }
  }
  return total
}

function exactSimpleRandomWalkReturn(adj: readonly (readonly number[])[], deg: number, maxEvenStep: number): number[] {
  const N = adj.length
  let cur = new Float64Array(N)
  let nxt = new Float64Array(N)
  cur[0] = 1.0
  const out: number[] = [1.0]
  const invDeg = 1 / deg
  for (let step = 1; step <= maxEvenStep; step++) {
    nxt.fill(0)
    for (let u = 0; u < N; u++) {
      const pu = cur[u]!
      if (pu === 0) continue
      const share = pu * invDeg
      for (const v of adj[u]!) nxt[v]! += share
    }
    const tmp = cur; cur = nxt; nxt = tmp
    if (step % 2 === 0) out.push(cur[0]!)
  }
  return out
}

function buildOpenZ3Ball(R: number): number[][] {
  const map = new Map<string, number>()
  const verts: [number, number, number][] = []
  const key = (x: number, y: number, z: number) => `${x},${y},${z}`
  for (let x = -R; x <= R; x++)
    for (let y = -R; y <= R; y++)
      for (let z = -R; z <= R; z++)
        if (Math.abs(x) + Math.abs(y) + Math.abs(z) <= R) {
          map.set(key(x, y, z), verts.length)
          verts.push([x, y, z])
        }
  const idx0 = map.get('0,0,0')!
  const v0 = verts[0]!
  verts[0] = verts[idx0]!; verts[idx0] = v0
  map.set(key(...verts[0]!), 0); map.set(key(...verts[idx0]!), idx0)
  const dirs: [number, number, number][] = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]
  return verts.map(([x, y, z]) => dirs.map(([dx, dy, dz]) => map.get(key(x+dx, y+dy, z+dz))).filter((id): id is number => id !== undefined))
}

function buildOpenFlatD4Ball(R: number): number[][] {
  const roots = buildD4Roots()
  const key = (v: Vec4) => v.join(',')
  const verts: Vec4[] = [[0,0,0,0]]
  const map = new Map<string, number>([['0,0,0,0', 0]])
  const shells: number[][] = [[0]]
  for (let d = 0; d < R; d++) {
    const next: number[] = []
    for (const u of shells[d]!) {
      const v = verts[u]!
      for (const r of roots) {
        const w: Vec4 = [v[0]+r[0], v[1]+r[1], v[2]+r[2], v[3]+r[3]]
        const k = key(w)
        if (!map.has(k)) { map.set(k, verts.length); verts.push(w); next.push(verts.length - 1) }
      }
    }
    shells.push(next)
  }
  return verts.map(v => roots.map(r => map.get(key([v[0]+r[0], v[1]+r[1], v[2]+r[2], v[3]+r[3]]))).filter((id): id is number => id !== undefined))
}

function buildOpen3434Ball(R: number): { adj: number[][]; shellCounts: number[] } {
  const roots = buildD4Roots()
  const key = (v: Vec5) => v.join(',')
  const reflect = (a: number, x: Vec5): Vec5 => {
    const r = roots[a]!
    const ip = r[0]*x[0] + r[1]*x[1] + r[2]*x[2] + r[3]*x[3] - x[4]
    return [x[0] - 2*ip*r[0], x[1] - 2*ip*r[1], x[2] - 2*ip*r[2], x[3] - 2*ip*r[3], x[4] - 2*ip]
  }
  const verts: Vec5[] = [[0,0,0,0,1]]
  const map = new Map<string, number>([['0,0,0,0,1', 0]])
  const shells: number[][] = [[0]]
  for (let d = 0; d < R; d++) {
    const next: number[] = []
    for (const u of shells[d]!) {
      const v = verts[u]!
      for (let a = 0; a < 24; a++) {
        const w = reflect(a, v)
        const k = key(w)
        if (!map.has(k)) { map.set(k, verts.length); verts.push(w); next.push(verts.length - 1) }
      }
    }
    shells.push(next)
  }
  const adj = verts.map(v => Array.from({ length: 24 }, (_, a) => map.get(key(reflect(a, v)))).filter((id): id is number => id !== undefined))
  return { adj, shellCounts: shells.map(s => s.length) }
}

function buildOpen344Ball(R: number): { adj: number[][]; shellCounts: number[] } {
  const signs: [number, number, number][] = []
  for (const s0 of [-1, 1]) for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) signs.push([s0, s1, s2])
  const key = (v: Vec4) => v.join(',')
  const reflect = (a: number, x: Vec4): Vec4 => {
    const [s0, s1, s2] = signs[a]!
    const ip = s0*x[0] + s1*x[1] + s2*x[2] - x[3]
    return [x[0] - ip*s0, x[1] - ip*s1, x[2] - ip*s2, x[3] - ip]
  }
  const verts: Vec4[] = [[0,0,0,1]]
  const map = new Map<string, number>([['0,0,0,1', 0]])
  const shells: number[][] = [[0]]
  for (let d = 0; d < R; d++) {
    const next: number[] = []
    for (const u of shells[d]!) {
      const v = verts[u]!
      for (let a = 0; a < 8; a++) {
        const w = reflect(a, v)
        const k = key(w)
        if (!map.has(k)) { map.set(k, verts.length); verts.push(w); next.push(verts.length - 1) }
      }
    }
    shells.push(next)
  }
  const adj = verts.map(v => Array.from({ length: 8 }, (_, a) => map.get(key(reflect(a, v)))).filter((id): id is number => id !== undefined))
  return { adj, shellCounts: shells.map(s => s.length) }
}

function buildOpenBetheTreeBall(deg: number, R: number): number[][] {
  const adj: number[][] = [[]]
  let frontier: number[] = [0]
  for (let d = 0; d < R; d++) {
    const next: number[] = []
    for (const u of frontier) {
      const need = d === 0 ? deg : deg - 1
      for (let i = 0; i < need; i++) {
        const v = adj.length
        adj.push([u]); adj[u]!.push(v); next.push(v)
      }
    }
    frontier = next
  }
  return adj
}

function buildFinite24CellSkeleton(): { adj: number[][]; tangentCubeStencil: number[][] } {
  const roots = buildD4Roots()
  const adj = roots.map((r, i) => {
    const nb: number[] = []
    for (let j = 0; j < roots.length; j++) if (i !== j && dot4(r, roots[j]!) === 1) nb.push(j)
    return nb
  })
  // At vertex 0 = (-1, -1, 0, 0), project its 8 neighbor edge displacements into the 3D tangent hyperplane
  // orthogonal to (-1, -1, 0, 0) using the orthonormal basis e1 = (1,-1,0,0)/sqrt(2), u2 = (0,0,1,1)/sqrt(2), u3 = (0,0,1,-1)/sqrt(2).
  // The 8 neighbor displacements land on all 8 corners of an exact 3D cube (+-1, +-1, +-1) / sqrt(2).
  const v0 = roots[0]!
  const tangentCubeStencil = adj[0]!.map(j => {
    const w = roots[j]!
    const d = [w[0]-v0[0], w[1]-v0[1], w[2]-v0[2], w[3]-v0[3]]
    const c1 = (d[0]! - d[1]!) / Math.SQRT2
    const c2 = (d[2]! + d[3]!) / Math.SQRT2
    const c3 = (d[2]! - d[3]!) / Math.SQRT2
    return [c1, c2, c3]
  })
  return { adj, tangentCubeStencil }
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================
const h3 = enumerateRegularHyperbolic(3)
const h4 = enumerateRegularHyperbolic(4)
const h5 = enumerateRegularHyperbolic(5)
const h6 = enumerateRegularHyperbolic(6)
assert(h3.length === 15 && h4.length === 7 && h5.length === 5 && h6.length === 0, '27 regular hyperbolic honeycombs')

verify5DWallBisection()
const octRes = verifyOctonionFano()
verifyP4OrthantAndGramAndMod3()

const z3Vecs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]
const octVecs: number[][] = []
for (const s0 of [-1, 1]) for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) octVecs.push([s0, s1, s2])
const d4Vecs = buildD4Roots()

const adjZ3 = buildOpenZ3Ball(4)
const adjD4 = buildOpenFlatD4Ball(3)
const ball344 = buildOpen344Ball(4)
const ball3434 = buildOpen3434Ball(3)
const adjBethe = buildOpenBetheTreeBall(24, 3)
const fin24 = buildFinite24CellSkeleton()

assert(
  ball3434.shellCounts[0] === 1 && ball3434.shellCounts[1] === 24 &&
  ball3434.shellCounts[2] === 456 && ball3434.shellCounts[3] === 8376,
  `Exact {3,4,3,4} ball shells 1,24,456,8376`
)
assert(
  ball344.shellCounts[0] === 1 && ball344.shellCounts[1] === 8 &&
  ball344.shellCounts[2] === 44 && ball344.shellCounts[3] === 224 && ball344.shellCounts[4] === 1124,
  `Exact {3,4,4} ball shells 1 (r=0) and 8,44,224,1124 = 9*5^(r-1)-1 (r >= 1)`
)

// Exact asymptotic growth rate of {3,4,3,4}: largest real root of lambda^3 - 21 lambda^2 + 51 lambda - 23 = 0
const LAMBDA_3434 = 18.27870777380876

const rows: GraphMetrics[] = [
  {
    name: 'Finite 24-cell (compact)',
    deg: 8,
    fourCyclesPerVertex: countFourCyclesAtZero(fin24.adj),
    isotropyErr: fullRank4IsotropyError(fin24.tangentCubeStencil),
    asymptoticGrowth: 1.0,
    pReturnEven: exactSimpleRandomWalkReturn(fin24.adj, 8, 6),
  },
  {
    name: 'Flat 3D Z^3 ({4,3,4})',
    deg: 6,
    fourCyclesPerVertex: countFourCyclesAtZero(adjZ3),
    isotropyErr: fullRank4IsotropyError(z3Vecs),
    asymptoticGrowth: 1.0,
    pReturnEven: exactSimpleRandomWalkReturn(adjZ3, 6, 6),
  },
  {
    name: 'Flat 4D D_4 (16-cell vert)',
    deg: 24,
    fourCyclesPerVertex: countFourCyclesAtZero(adjD4),
    isotropyErr: fullRank4IsotropyError(d4Vecs),
    asymptoticGrowth: 1.0,
    pReturnEven: exactSimpleRandomWalkReturn(adjD4, 24, 6),
  },
  {
    name: '24-Reg Bethe Tree C_2*^24',
    deg: 24,
    fourCyclesPerVertex: countFourCyclesAtZero(adjBethe),
    isotropyErr: NaN,
    asymptoticGrowth: 23.0,
    pReturnEven: exactSimpleRandomWalkReturn(adjBethe, 24, 6),
  },
  {
    name: '3D Hyp {3,4,4} (2D cusp)',
    deg: 8,
    fourCyclesPerVertex: countFourCyclesAtZero(ball344.adj),
    isotropyErr: fullRank4IsotropyError(octVecs),
    asymptoticGrowth: 5.0,
    pReturnEven: exactSimpleRandomWalkReturn(ball344.adj, 8, 6),
  },
  {
    name: '4D Hyp {3,4,3,4} (3D cusp)',
    deg: 24,
    fourCyclesPerVertex: countFourCyclesAtZero(ball3434.adj),
    isotropyErr: fullRank4IsotropyError(d4Vecs),
    asymptoticGrowth: LAMBDA_3434,
    pReturnEven: exactSimpleRandomWalkReturn(ball3434.adj, 24, 6),
  },
]

console.log('=== VERIFIED ALGEBRAIC CHECKS ===')
console.log(`Census (n=3..6): 15 + 7 + 5 + 0 = 27 | 5D C_2^5 bisection: PASS | Octonion Fano: ${octRes.assoc}/${octRes.nonAssoc} (${octRes.fanoClosedLines} closed lines) | P^4 16-fold + Gram cubic + mod-3 quotient: PASS`)
console.log('\n=== EXACT OPEN-HORIZON BINDING-VS-RELEASE COMPARISON (ZERO BOUNDARY BOUNCE FOR 2t <= 2R) ===')
console.log('Substrate                  | deg | 4-cyc | O(a^2) err | asymp  | p0(2)     | p0(4)     | p0(6)')
console.log('---------------------------+-----+-------+------------+--------+-----------+-----------+-----------')
for (const r of rows) {
  const iso = Number.isNaN(r.isotropyErr) ? 'N/A (tree)' : r.isotropyErr.toFixed(6)
  console.log(
    `${r.name.padEnd(26)} | ${String(r.deg).padStart(3)} | ${String(r.fourCyclesPerVertex).padStart(5)} | ` +
    `${iso.padStart(10)} | ${r.asymptoticGrowth.toFixed(2).padStart(6)} | ` +
    `${r.pReturnEven[1]!.toFixed(7)} | ${r.pReturnEven[2]!.toFixed(7)} | ${r.pReturnEven[3]!.toFixed(7)}`
  )
}
console.log('\nPASS closure-selection-and-physical-pinch: ALL CHECKS PASSED')

export {}
