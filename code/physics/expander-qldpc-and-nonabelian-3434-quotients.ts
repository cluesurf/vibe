// True Asymptotic Linear-Distance GF(3) Sipser-Spielman Ramanujan 4D Homological-Product qLDPC
// (Infinite LPS Family X^{17, q} with [18, 10, 9]_{27} Local MDS Code Surpassing d_cl <= 17)
// and Genuine Non-Abelian Injectivity-Radius-2 Finite {3,4,3,4} Quotients (G_{16384} and O(5, F_5))
// with Exact 96 Four-Cycles per Vertex, 456 Unique Distance-2 Neighbors, Kikuchi CVM, and Hybrid MC.
//
// Strictly deterministic (exact 64-bit SplitMix64 streams ONLY for 80-Pauli single-shot qLDPC noise
// trials and Wolff+Metropolis Monte Carlo sweeps; zero non-deterministic RNG; zero PRNGs in LPS graph builds,
// GF(27) MDS checks, deflated Lanczos eigenvalue certification, G_{16384}/O(5, F_5) B_2 census, or CVM).
// Bit-for-bit algorithm parity with
// code/compute/physics/expander-qldpc-nonabelian-quotients-rust/src/main.rs.

// =================================================================================================
// 0. DETERMINISTIC SPLITMIX64 RNG, WILSON CI, AND OLS HELPER
// =================================================================================================

const MASK64 = 0xffffffffffffffffn
const GOLDEN64 = 0x9e3779b97f4a7c15n
const STREAM_OFFSET64 = 0x517cc1b727220a95n
const MIX_MUL1 = 0xbf58476d1ce4e5b9n
const MIX_MUL2 = 0x94d049bb133111ebn
const INV_2POW53 = 1 / 9007199254740992
export const WILSON_Z95 = 1.959963984540054
const BASE_SEED = 0x5649424532313830n // "VIBE2180"

const GOLDEN_HI = 0x9e3779b9
const GOLDEN_LO = 0x7f4a7c15
const MUL1_HI = 0xbf58476d
const MUL1_LO = 0x1ce4e5b9
const MUL1_LO_0 = MUL1_LO & 0xffff
const MUL1_LO_1 = MUL1_LO >>> 16
const MUL1_LO_0_S16 = MUL1_LO_0 * 65536
const MUL2_HI = 0x94d049bb
const MUL2_LO = 0x133111eb
const MUL2_LO_0 = MUL2_LO & 0xffff
const MUL2_LO_1 = MUL2_LO >>> 16
const MUL2_LO_0_S16 = MUL2_LO_0 * 65536
const INV_2POW32 = 1 / 4294967296

function splitmix64Mix(zIn: bigint): bigint {
  let z = zIn & MASK64
  z = ((z ^ (z >> 30n)) * MIX_MUL1) & MASK64
  z = ((z ^ (z >> 27n)) * MIX_MUL2) & MASK64
  return (z ^ (z >> 31n)) & MASK64
}

export class DetRng {
  private sHi: number
  private sLo: number
  private outHi = 0
  private outLo = 0

  private constructor(state: bigint) {
    const s = state & MASK64
    this.sHi = Number((s >> 32n) & 0xffffffffn) >>> 0
    this.sLo = Number(s & 0xffffffffn) >>> 0
  }

  static fromStream(baseSeed: bigint, streamId: bigint): DetRng {
    const inner = splitmix64Mix(
      ((((streamId + 1n) * GOLDEN64) & MASK64) + STREAM_OFFSET64) & MASK64,
    )
    return new DetRng(splitmix64Mix(baseSeed ^ inner))
  }

  private step64(): void {
    const lo = (this.sLo + GOLDEN_LO) >>> 0
    const hi = (this.sHi + GOLDEN_HI + (lo < this.sLo ? 1 : 0)) >>> 0
    this.sHi = hi
    this.sLo = lo

    let zLo = (lo ^ ((lo >>> 30) | (hi << 2))) >>> 0
    let zHi = (hi ^ (hi >>> 30)) >>> 0
    {
      const a0 = zLo & 0xffff
      const a1 = zLo >>> 16
      const carry = Math.floor((a0 * MUL1_LO + a1 * MUL1_LO_0_S16) * INV_2POW32) + a1 * MUL1_LO_1
      zHi = (carry + Math.imul(zHi, MUL1_LO) + Math.imul(zLo, MUL1_HI)) >>> 0
      zLo = Math.imul(zLo, MUL1_LO) >>> 0
    }
    zLo = (zLo ^ ((zLo >>> 27) | (zHi << 5))) >>> 0
    zHi = (zHi ^ (zHi >>> 27)) >>> 0
    {
      const a0 = zLo & 0xffff
      const a1 = zLo >>> 16
      const carry = Math.floor((a0 * MUL2_LO + a1 * MUL2_LO_0_S16) * INV_2POW32) + a1 * MUL2_LO_1
      zHi = (carry + Math.imul(zHi, MUL2_LO) + Math.imul(zLo, MUL2_HI)) >>> 0
      zLo = Math.imul(zLo, MUL2_LO) >>> 0
    }
    this.outLo = (zLo ^ ((zLo >>> 31) | (zHi << 1))) >>> 0
    this.outHi = (zHi ^ (zHi >>> 31)) >>> 0
  }

  nextUnit(): number {
    this.step64()
    return (this.outHi * 2097152 + (this.outLo >>> 11)) * INV_2POW53
  }

  nextUsize(bound: number): number {
    this.step64()
    if ((bound & (bound - 1)) === 0) return this.outLo & (bound - 1)
    const pow32Mod = 4294967296 % bound
    return ((this.outHi % bound) * pow32Mod + (this.outLo % bound)) % bound
  }

  samplePauli80XTrit(): number {
    this.step64()
    const mod80 = ((this.outHi % 80) * 16 + (this.outLo % 80)) % 80
    return (mod80 + 1) % 3
  }
}

export function wilsonInterval(k: number, n: number, z = WILSON_Z95): readonly [number, number] {
  const p = k / n
  const z2 = z * z
  const denom = n + z2
  const center = (n * p + 0.5 * z2) / denom
  const half = (z * Math.sqrt(n * p * (1 - p) + 0.25 * z2)) / denom
  const lo = k === 0 ? 0 : Math.max(0, center - half)
  const hi = k === n ? 1 : Math.min(1, center + half)
  return [lo, hi]
}

function olsSlope(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  let mx = 0
  let my = 0
  for (let i = 0; i < n; i++) {
    mx += xs[i]!
    my += ys[i]!
  }
  mx /= n
  my /= n
  let num = 0
  let den = 0
  for (let i = 0; i < n; i++) {
    const dx = xs[i]! - mx
    num += dx * (ys[i]! - my)
    den += dx * dx
  }
  return num / den
}

function remEuclid(a: number, b: number): number {
  return ((a % b) + b) % b
}

// =================================================================================================
// 1. PART 1A: INFINITE LPS RAMANUJAN GF(3) SIPSER-SPIELMAN EXPANDER TOWER (Delta=18, [18,10,9]_27)
// =================================================================================================

export function gf27Sub(a: number, b: number): number {
  const a0 = a % 3
  const a1 = Math.floor(a / 3) % 3
  const a2 = Math.floor(a / 9) % 3
  const b0 = b % 3
  const b1 = Math.floor(b / 3) % 3
  const b2 = Math.floor(b / 9) % 3
  return ((a0 + 3 - b0) % 3) + 3 * ((a1 + 3 - b1) % 3) + 9 * ((a2 + 3 - b2) % 3)
}

export function gf27Mul(a: number, b: number): number {
  const a0 = a % 3
  const a1 = Math.floor(a / 3) % 3
  const a2 = Math.floor(a / 9) % 3
  const b0 = b % 3
  const b1 = Math.floor(b / 3) % 3
  const b2 = Math.floor(b / 9) % 3
  const c0 = a0 * b0
  const c1 = a0 * b1 + a1 * b0
  const c2 = a0 * b2 + a1 * b1 + a2 * b0
  const c3 = a1 * b2 + a2 * b1
  const c4 = a2 * b2
  const r0 = (c0 + 2 * c3) % 3
  const r1 = (c1 + 2 * c4 + c3) % 3
  const r2 = (c2 + c4) % 3
  return r0 + 3 * r1 + 9 * r2
}

function buildGf27InvTable(): Uint8Array {
  const inv = new Uint8Array(27)
  for (let a = 1; a < 27; a++) {
    for (let b = 1; b < 27; b++) {
      if (gf27Mul(a, b) === 1) {
        inv[a] = b
        break
      }
    }
  }
  return inv
}

function gf27CompanionMat3(a: number): number[][] {
  const basis = [1, 3, 9]
  const m = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let col = 0; col < 3; col++) {
    const prod = gf27Mul(a, basis[col]!)
    m[0]![col] = prod % 3
    m[1]![col] = Math.floor(prod / 3) % 3
    m[2]![col] = Math.floor(prod / 9) % 3
  }
  return m
}

function buildRs18109Hloc(duplicateColZero = false): number[][] {
  const h: number[][] = Array.from({ length: 8 }, () => new Array<number>(18).fill(0))
  for (let j = 0; j < 18; j++) {
    const evalPt = duplicateColZero && j === 1 ? 0 : j
    let p = 1
    for (let r = 0; r < 8; r++) {
      h[r]![j] = p
      p = gf27Mul(p, evalPt)
    }
  }
  return h
}

function gf3RankDense(matIn: readonly (readonly number[])[], cols: number): number {
  const mat = matIn.map((rw) => rw.slice())
  const rows = mat.length
  let r = 0
  for (let c = 0; c < cols && r < rows; c++) {
    let piv = -1
    for (let i = r; i < rows; i++) {
      if (mat[i]![c]! !== 0) {
        piv = i
        break
      }
    }
    if (piv === -1) continue
    if (piv !== r) {
      const tmp = mat[r]!
      mat[r] = mat[piv]!
      mat[piv] = tmp
    }
    const rowR = mat[r]!
    if (rowR[c]! === 2) {
      for (let j = c; j < cols; j++) rowR[j] = (rowR[j]! * 2) % 3
    }
    for (let i = r + 1; i < rows; i++) {
      const target = mat[i]!
      const f = target[c]!
      if (f === 0) continue
      for (let j = c; j < cols; j++) {
        const v = rowR[j]!
        if (v !== 0) target[j] = (target[j]! + 3 - ((f * v) % 3)) % 3
      }
    }
    r++
  }
  return r
}

const GF27_MUL_TAB = new Uint8Array(27 * 27)
const GF27_SUB_TAB = new Uint8Array(27 * 27)
for (let a = 0; a < 27; a++) {
  for (let b = 0; b < 27; b++) {
    GF27_MUL_TAB[a * 27 + b] = gf27Mul(a, b)
    GF27_SUB_TAB[a * 27 + b] = gf27Sub(a, b)
  }
}

function gf27RankTanner(
  nVerts: number,
  adj: readonly (readonly number[])[],
  hloc: readonly (readonly number[])[],
  inv: Uint8Array,
): number {
  const edgeId = new Map<number, number>()
  let eCnt = 0
  for (let u = 0; u < nVerts; u++) {
    for (const v of adj[u]!) {
      if (u < v) {
        const key = u * nVerts + v
        if (!edgeId.has(key)) {
          edgeId.set(key, eCnt++)
        }
      }
    }
  }
  const rows = nVerts * 8
  const mat: Uint8Array[] = Array.from({ length: rows }, () => new Uint8Array(eCnt))
  for (let u = 0; u < nVerts; u++) {
    const nbrs = adj[u]!
    for (let slot = 0; slot < 18; slot++) {
      const v = nbrs[slot]!
      const key = u < v ? u * nVerts + v : v * nVerts + u
      const e = edgeId.get(key)!
      for (let r = 0; r < 8; r++) {
        mat[u * 8 + r]![e] = hloc[r]![slot]!
      }
    }
  }
  let row = 0
  for (let col = 0; col < eCnt && row < rows; col++) {
    let piv = -1
    for (let i = row; i < rows; i++) {
      if (mat[i]![col]! !== 0) {
        piv = i
        break
      }
    }
    if (piv === -1) continue
    if (piv !== row) {
      const tmp = mat[row]!
      mat[row] = mat[piv]!
      mat[piv] = tmp
    }
    const rowR = mat[row]!
    const iv = inv[rowR[col]!]!
    if (iv !== 1) {
      const ivBase = iv * 27
      for (let j = col; j < eCnt; j++) {
        const v = rowR[j]!
        if (v !== 0) rowR[j] = GF27_MUL_TAB[ivBase + v]!
      }
    }
    for (let i = row + 1; i < rows; i++) {
      const target = mat[i]!
      const f = target[col]!
      if (f === 0) continue
      const fBase = f * 27
      for (let j = col; j < eCnt; j++) {
        const v = rowR[j]!
        if (v !== 0) {
          target[j] = GF27_SUB_TAB[target[j]! * 27 + GF27_MUL_TAB[fBase + v]!]!
        }
      }
    }
    row++
  }
  return row
}

function invMod(aIn: number, q: number): number {
  const a = remEuclid(aIn, q)
  for (let x = 1; x < q; x++) {
    if ((a * x) % q === 1) return x
  }
  throw new Error(`No modular inverse for ${a} mod ${q}`)
}

function normPgl2(m: readonly [number, number, number, number], q: number): readonly [number, number, number, number] {
  let lead = 0
  for (let k = 0; k < 4; k++) {
    if (m[k]! !== 0) {
      lead = m[k]!
      break
    }
  }
  const iv = invMod(lead, q)
  return [(m[0] * iv) % q, (m[1] * iv) % q, (m[2] * iv) % q, (m[3] * iv) % q]
}

function mulPgl2(
  a: readonly [number, number, number, number],
  b: readonly [number, number, number, number],
  q: number,
): readonly [number, number, number, number] {
  return normPgl2(
    [
      (a[0] * b[0] + a[1] * b[2]) % q,
      (a[0] * b[1] + a[1] * b[3]) % q,
      (a[2] * b[0] + a[3] * b[2]) % q,
      (a[2] * b[1] + a[3] * b[3]) % q,
    ],
    q,
  )
}

function lps17Quaternions(): Array<readonly [number, number, number, number]> {
  const out: Array<readonly [number, number, number, number]> = []
  for (const a0 of [1, 3, 5]) {
    for (const a1 of [-4, -2, 0, 2, 4]) {
      for (const a2 of [-4, -2, 0, 2, 4]) {
        for (const a3 of [-4, -2, 0, 2, 4]) {
          if (a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3 === 17) {
            out.push([a0, a1, a2, a3])
          }
        }
      }
    }
  }
  return out
}

export function buildLps17Graph(q: number): number[][] {
  const s18 = lps17Quaternions()
  let xSol = 0
  let ySol = 0
  let found = false
  for (let a = 0; a < q && !found; a++) {
    for (let b = 0; b < q; b++) {
      if ((a * a + b * b + 1) % q === 0) {
        xSol = a
        ySol = b
        found = true
        break
      }
    }
  }
  const gens = s18.map(([a0, a1, a2, a3]) =>
    normPgl2(
      [
        remEuclid(a0 + xSol * a1 + ySol * a3, q),
        remEuclid(a2 + ySol * a1 - xSol * a3, q),
        remEuclid(-a2 + ySol * a1 - xSol * a3, q),
        remEuclid(a0 - xSol * a1 - ySol * a3, q),
      ],
      q,
    ),
  )
  const keyOf = (m: readonly [number, number, number, number]): number =>
    ((m[0] * q + m[1]) * q + m[2]) * q + m[3]
  const map = new Map<number, number>()
  const elems: Array<readonly [number, number, number, number]> = []
  const idMat: readonly [number, number, number, number] = [1, 0, 0, 1]
  map.set(keyOf(idMat), 0)
  elems.push(idMat)
  const queue: number[] = [0]
  let head = 0
  const adj: number[][] = []
  while (head < queue.length) {
    const u = queue[head++]!
    const cur = elems[u]!
    const row = new Array<number>(18)
    for (let gi = 0; gi < 18; gi++) {
      const nxt = mulPgl2(cur, gens[gi]!, q)
      const k = keyOf(nxt)
      let v = map.get(k)
      if (v === undefined) {
        v = elems.length
        map.set(k, v)
        elems.push(nxt)
        queue.push(v)
      }
      row[gi] = v
    }
    adj.push(row)
  }
  return adj
}

function buildK19Graph(): number[][] {
  return Array.from({ length: 19 }, (_, u) => Array.from({ length: 18 }, (__, s) => (u + s + 1) % 19))
}

function buildPaley37Graph(): number[][] {
  const isQr = new Uint8Array(37)
  for (let x = 1; x < 37; x++) isQr[(x * x) % 37] = 1
  const qrVec: number[] = []
  for (let x = 1; x < 37; x++) {
    if (isQr[x] === 1) qrVec.push(x)
  }
  return Array.from({ length: 37 }, (_, u) => qrVec.map((d) => (u + d) % 37))
}

function tridiagQl(d: Float64Array, e: Float64Array, z: Float64Array[], mLen: number): void {
  if (mLen <= 1) return
  e[mLen - 1] = 0
  for (let l = 0; l < mLen; l++) {
    let iter = 0
    while (true) {
      let m = l
      while (m + 1 < mLen) {
        const dd = Math.abs(d[m]!) + Math.abs(d[m + 1]!)
        if (Math.abs(e[m]!) <= 1e-15 * dd) break
        m++
      }
      if (m === l) break
      iter++
      if (iter > 60) break
      let g = (d[l + 1]! - d[l]!) / (2 * e[l]!)
      let r = Math.hypot(g, 1)
      g = d[m]! - d[l]! + e[l]! / (g + (g >= 0 ? r : -r))
      let s = 1
      let c = 1
      let p = 0
      let brokeZero = false
      for (let i = m - 1; i >= l; i--) {
        const f = s * e[i]!
        const b = c * e[i]!
        r = Math.hypot(f, g)
        e[i + 1] = r
        if (r === 0) {
          d[i + 1] = d[i + 1]! - p
          e[m] = 0
          brokeZero = true
          break
        }
        s = f / r
        c = g / r
        g = d[i + 1]! - p
        const t = (d[i]! - g) * s + 2 * c * b
        p = s * t
        d[i + 1] = g + p
        g = c * t - b
        for (let k = 0; k < mLen; k++) {
          const zk = z[k]!
          const fk = zk[i + 1]!
          zk[i + 1] = s * zk[i]! + c * fk
          zk[i] = c * zk[i]! - s * fk
        }
      }
      if (brokeZero) continue
      d[l] = d[l]! - p
      e[l] = g
      e[m] = 0
    }
  }
}

export function analyze18RegGraph(
  adj: readonly (readonly number[])[],
  maxLanczos = 96,
): {
  readonly simpleAndSymmetric: boolean
  readonly bipartite: boolean
  readonly lambda2: number
  readonly lambda2Residual: number
  readonly lambda2Upper: number
} {
  const n = adj.length
  let simpleAndSymmetric = true
  for (let u = 0; u < n; u++) {
    const row = adj[u]!
    if (row.length !== 18) simpleAndSymmetric = false
    const set = new Set<number>(row)
    if (set.size !== 18 || set.has(u)) simpleAndSymmetric = false
    for (const v of row) {
      if (!adj[v]!.includes(u)) simpleAndSymmetric = false
    }
  }
  const color = new Int8Array(n).fill(-1)
  const queue = new Int32Array(n)
  let bipartite = true
  let components = 0
  for (let start = 0; start < n; start++) {
    if (color[start]! !== -1) continue
    components++
    color[start] = 0
    let qHead = 0
    let qTail = 0
    queue[qTail++] = start
    while (qHead < qTail) {
      const u = queue[qHead++]!
      const cu = color[u]!
      for (const v of adj[u]!) {
        if (color[v]! === -1) {
          color[v] = 1 - cu
          queue[qTail++] = v
        } else if (color[v]! === cu) {
          bipartite = false
        }
      }
    }
  }
  const connected = components === 1
  const deflateBipartite = connected && bipartite

  const projectTriv = (v: Float64Array): void => {
    let s1 = 0
    let s2 = 0
    for (let i = 0; i < n; i++) {
      s1 += v[i]!
      if (deflateBipartite) s2 += color[i] === 1 ? -v[i]! : v[i]!
    }
    s1 /= n
    s2 /= n
    for (let i = 0; i < n; i++) {
      let val = v[i]! - s1
      if (deflateBipartite) val -= color[i] === 1 ? -s2 : s2
      v[i] = val
    }
  }

  const adjFlat = new Int32Array(n * 18)
  for (let u = 0; u < n; u++) {
    const row = adj[u]!
    const off = u * 18
    for (let j = 0; j < 18; j++) adjFlat[off + j] = row[j]!
  }

  const trivDim = deflateBipartite ? 2 : 1
  const mCap = Math.max(1, Math.min(Math.max(0, n - trivDim), maxLanczos))

  const q0 = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    q0[i] = ((Math.imul(i, 2654435761) >>> 0) / 4294967296) - 0.5
  }
  projectTriv(q0)
  let n0 = 0
  for (let i = 0; i < n; i++) n0 += q0[i]! * q0[i]!
  n0 = Math.sqrt(n0)
  for (let i = 0; i < n; i++) q0[i] = q0[i]! / n0

  const bestV = q0.slice()
  let lam2Computed = 0
  let rNorm = Number.POSITIVE_INFINITY
  const w = new Float64Array(n)
  const u1 = new Float64Array(n)
  const u2 = new Float64Array(n)

  for (let restart = 0; restart < 3; restart++) {
    const qs: Float64Array[] = [bestV.slice()]
    const alpha: number[] = []
    const beta: number[] = []

    for (let j = 0; j < mCap; j++) {
      const qj = qs[j]!
      for (let u = 0; u < n; u++) {
        const off = u * 18
        let s = 0
        for (let t = 0; t < 18; t++) s += qj[adjFlat[off + t]!]!
        w[u] = s
      }
      projectTriv(w)
      let aj = 0
      for (let i = 0; i < n; i++) aj += qj[i]! * w[i]!
      alpha.push(aj)
      for (let i = 0; i < n; i++) w[i] = w[i]! - aj * qj[i]!
      if (j > 0) {
        const bjPrev = beta[j - 1]!
        const qPrev = qs[j - 1]!
        for (let i = 0; i < n; i++) w[i] = w[i]! - bjPrev * qPrev[i]!
      }
      for (let pass = 0; pass < 2; pass++) {
        for (let k = 0; k < qs.length; k++) {
          const qk = qs[k]!
          let h = 0
          for (let i = 0; i < n; i++) h += qk[i]! * w[i]!
          for (let i = 0; i < n; i++) w[i] = w[i]! - h * qk[i]!
        }
        projectTriv(w)
      }
      let b2 = 0
      for (let i = 0; i < n; i++) b2 += w[i]! * w[i]!
      const bj = Math.sqrt(b2)
      beta.push(bj)
      if (bj < 1e-13) break
      if (j + 1 < mCap) {
        const invB = 1 / bj
        const qNext = new Float64Array(n)
        for (let i = 0; i < n; i++) qNext[i] = w[i]! * invB
        qs.push(qNext)
      }
    }

    const m = alpha.length
    const d = Float64Array.from(alpha)
    const e = Float64Array.from(beta)
    const z: Float64Array[] = Array.from({ length: m }, (_, i) => {
      const row = new Float64Array(m)
      row[i] = 1
      return row
    })
    tridiagQl(d, e, z, m)

    let kBest = 0
    for (let k = 1; k < m; k++) {
      if (Math.abs(d[k]!) > Math.abs(d[kBest]!)) kBest = k
    }

    bestV.fill(0)
    for (let j = 0; j < m; j++) {
      const coeff = z[j]![kBest]!
      const qj = qs[j]!
      for (let i = 0; i < n; i++) bestV[i] = bestV[i]! + coeff * qj[i]!
    }
    projectTriv(bestV)
    let vn2 = 0
    for (let i = 0; i < n; i++) vn2 += bestV[i]! * bestV[i]!
    const vn = Math.sqrt(vn2)
    for (let i = 0; i < n; i++) bestV[i] = bestV[i]! / vn

    for (let u = 0; u < n; u++) {
      const off = u * 18
      let s = 0
      for (let t = 0; t < 18; t++) s += bestV[adjFlat[off + t]!]!
      u1[u] = s
    }
    for (let u = 0; u < n; u++) {
      const off = u * 18
      let s = 0
      for (let t = 0; t < 18; t++) s += u1[adjFlat[off + t]!]!
      u2[u] = s
    }
    let mu = 0
    for (let i = 0; i < n; i++) mu += bestV[i]! * u2[i]!
    let r2 = 0
    for (let i = 0; i < n; i++) {
      const diff = u2[i]! - mu * bestV[i]!
      r2 += diff * diff
    }
    rNorm = Math.sqrt(r2)
    lam2Computed = Math.sqrt(Math.max(0, mu))
    if (rNorm < 1e-10) break
  }

  const lambda2Upper = Math.sqrt(Math.max(0, lam2Computed * lam2Computed + rNorm))
  return {
    simpleAndSymmetric,
    bipartite,
    lambda2: lam2Computed,
    lambda2Residual: rNorm,
    lambda2Upper,
  }
}

function hasWeight2KernelVectorGf27(hloc: readonly (readonly number[])[], inv: Uint8Array): boolean {
  const rows = hloc.length
  const cols = hloc[0]!.length
  for (let c1 = 0; c1 < cols; c1++) {
    for (let c2 = c1 + 1; c2 < cols; c2++) {
      // Find first nonzero row in c1 or c2 to fix ratio alpha = -h[r][c2] / h[r][c1]
      let pivotRow = -1
      for (let r = 0; r < rows; r++) {
        if (hloc[r]![c1]! !== 0 || hloc[r]![c2]! !== 0) {
          pivotRow = r
          break
        }
      }
      if (pivotRow === -1) return true
      const a = hloc[pivotRow]![c1]!
      const b = hloc[pivotRow]![c2]!
      if (a === 0 || b === 0) continue
      const ratio = GF27_MUL_TAB[b * 27 + inv[a]!]!
      let dep = true
      for (let r = 0; r < rows; r++) {
        if (GF27_MUL_TAB[ratio * 27 + hloc[r]![c1]!]! !== hloc[r]![c2]!) {
          dep = false
          break
        }
      }
      if (dep) return true
    }
  }
  return false
}

export interface ExpanderRungReport {
  readonly name: string
  readonly family: string
  readonly primeQ: number
  readonly numVertices: number
  readonly numEdges: number
  readonly degree: number
  readonly bipartite: boolean
  readonly simpleAndSymmetric: boolean
  readonly lambda2Computed: number
  readonly lambda2Residual: number
  readonly lambda2Upper: number
  readonly satisfiesRamanujan: boolean
  readonly marginDelta0MinusLam2: number
  readonly mTrits: number
  readonly r0RawTrits: number
  readonly exactRankChecked: boolean
  readonly r0EffectiveTrits: number
  readonly kClLower: number
  readonly classicalRate: number
  readonly sipserSpielmanDeltaCl: number
  readonly dClLowerBound: number
  readonly dClRamanujanUnconditional: number
  readonly surpassesCeiling17: boolean
  readonly nData4DUpper: number
  readonly kLogical4DLower: number
  readonly rate4DLower: number
  readonly distOverSqrtN4D: number
}

export interface ExpanderTowerReport {
  readonly fieldOrder: number
  readonly gf27UnitsVerified: number
  readonly localCodeDelta: number
  readonly localCodeK0: number
  readonly localCodeDelta0: number
  readonly gf3LocalCheckRows: number
  readonly gf3LocalCols: number
  readonly gf3LocalRank: number
  readonly gf3LocalMaxRowWeight: number
  readonly gf3LocalMaxColWeight: number
  readonly ramanujanLambda2Cap: number
  readonly asymptoticDeltaCl: number
  readonly asymptoticRate4DFloor: number
  readonly asymptoticDist4DCoeff: number
  readonly mackayDaveyCeilingV217: number
  readonly allRungsSurpassCeiling: boolean
  readonly maxCertifiedDCl: number
  readonly maxCertifiedDClRamanujanUnconditional: number
  readonly logDistVsLogNSlope: number
  readonly rungs: readonly ExpanderRungReport[]
}

export function runPart1aExpanderTower(
  smoke: boolean,
  corruptLocalCodeDuplicateCol = false,
): ExpanderTowerReport {
  const inv = buildGf27InvTable()
  let gf27UnitsVerified = 0
  for (let a = 1; a < 27; a++) {
    if (inv[a]! !== 0) gf27UnitsVerified++
  }
  const hloc = buildRs18109Hloc(corruptLocalCodeDuplicateCol)

  const hlocGf3: number[][] = Array.from({ length: 24 }, () => new Array<number>(54).fill(0))
  for (let r = 0; r < 8; r++) {
    for (let j = 0; j < 18; j++) {
      const block = gf27CompanionMat3(hloc[r]![j]!)
      for (let bi = 0; bi < 3; bi++) {
        for (let bj = 0; bj < 3; bj++) {
          hlocGf3[3 * r + bi]![3 * j + bj] = block[bi]![bj]!
        }
      }
    }
  }
  const gf3LocalRank = gf3RankDense(hlocGf3, 54)
  let gf3LocalMaxRowWeight = 0
  for (const rw of hlocGf3) {
    let w = 0
    for (const v of rw) if (v !== 0) w++
    if (w > gf3LocalMaxRowWeight) gf3LocalMaxRowWeight = w
  }
  let gf3LocalMaxColWeight = 0
  for (let c = 0; c < 54; c++) {
    let w = 0
    for (let r = 0; r < 24; r++) if (hlocGf3[r]![c]! !== 0) w++
    if (w > gf3LocalMaxColWeight) gf3LocalMaxColWeight = w
  }

  const ramanujanCap = 2 * Math.sqrt(17)
  const localDelta0 = hasWeight2KernelVectorGf27(hloc, inv) ? 2 : 9
  const asymptoticDeltaCl = (localDelta0 - ramanujanCap) / (6 * (18 - ramanujanCap))
  const asymptoticRate4DFloor = 1 / 401
  const asymptoticDist4DCoeff = (9 * asymptoticDeltaCl) / Math.sqrt(401)

  const maxLanczos = smoke ? 56 : 64
  const specs: ReadonlyArray<readonly [string, string, number, number[][], boolean]> = [
    ['k19', 'complete', 0, buildK19Graph(), true],
    ['paley37', 'paley', 37, buildPaley37Graph(), true],
    ['lps_17_5', 'lps_pgl2', 5, buildLps17Graph(5), true],
    ['lps_17_7', 'lps_pgl2', 7, buildLps17Graph(7), false],
    ['lps_17_13', 'lps_psl2', 13, buildLps17Graph(13), false],
    ['lps_17_11', 'lps_pgl2', 11, buildLps17Graph(11), false],
    ['lps_17_19', 'lps_psl2', 19, buildLps17Graph(19), false],
  ]

  const rungs: ExpanderRungReport[] = []
  const xs: number[] = []
  const ys: number[] = []
  for (const [name, family, primeQ, adj, doExactRank] of specs) {
    const numVertices = adj.length
    const numEdges = numVertices * 9
    const { simpleAndSymmetric, bipartite, lambda2, lambda2Residual, lambda2Upper } =
      analyze18RegGraph(adj, maxLanczos)
    const satisfiesRamanujan = lambda2Upper <= ramanujanCap + 1e-6
    const marginDelta0MinusLam2 = localDelta0 - lambda2Upper
    const mTrits = numEdges * 3
    const r0RawTrits = numVertices * 24
    const r0EffectiveTrits = doExactRank
      ? 3 * gf27RankTanner(numVertices, adj, hloc, inv)
      : r0RawTrits
    const kClLower = mTrits - r0EffectiveTrits
    const classicalRate = kClLower / mTrits
    const sipserSpielmanDeltaCl = (localDelta0 - lambda2Upper) / (6 * (18 - lambda2Upper))
    const dClLowerBound = Math.max(0, Math.ceil(mTrits * sipserSpielmanDeltaCl - 1e-12))
    const dClRamanujanUnconditional = Math.max(0, Math.ceil(mTrits * asymptoticDeltaCl - 1e-12))
    const nData4DUpper = mTrits * mTrits + 5 * r0EffectiveTrits * r0EffectiveTrits
    const kLogical4DLower = kClLower * kClLower
    const rate4DLower = kLogical4DLower / nData4DUpper
    const distOverSqrtN4D = dClLowerBound / Math.sqrt(nData4DUpper)
    xs.push(Math.log(nData4DUpper))
    ys.push(Math.log(Math.max(1, dClLowerBound)))
    rungs.push({
      name,
      family,
      primeQ,
      numVertices,
      numEdges,
      degree: 18,
      bipartite,
      simpleAndSymmetric,
      lambda2Computed: lambda2,
      lambda2Residual,
      lambda2Upper,
      satisfiesRamanujan,
      marginDelta0MinusLam2,
      mTrits,
      r0RawTrits,
      exactRankChecked: doExactRank,
      r0EffectiveTrits,
      kClLower,
      classicalRate,
      sipserSpielmanDeltaCl,
      dClLowerBound,
      dClRamanujanUnconditional,
      surpassesCeiling17: dClLowerBound > 17,
      nData4DUpper,
      kLogical4DLower,
      rate4DLower,
      distOverSqrtN4D,
    })
  }
  const allRungsSurpassCeiling = rungs.every((r) => r.surpassesCeiling17)
  let maxCertifiedDCl = 0
  let maxCertifiedDClRamanujanUnconditional = 0
  for (const r of rungs) {
    if (r.dClLowerBound > maxCertifiedDCl) maxCertifiedDCl = r.dClLowerBound
    if (r.dClRamanujanUnconditional > maxCertifiedDClRamanujanUnconditional) {
      maxCertifiedDClRamanujanUnconditional = r.dClRamanujanUnconditional
    }
  }
  const logDistVsLogNSlope = olsSlope(xs, ys)

  return {
    fieldOrder: 27,
    gf27UnitsVerified,
    localCodeDelta: 18,
    localCodeK0: 10,
    localCodeDelta0: localDelta0,
    gf3LocalCheckRows: 24,
    gf3LocalCols: 54,
    gf3LocalRank,
    gf3LocalMaxRowWeight,
    gf3LocalMaxColWeight,
    ramanujanLambda2Cap: ramanujanCap,
    asymptoticDeltaCl,
    asymptoticRate4DFloor,
    asymptoticDist4DCoeff,
    mackayDaveyCeilingV217: 17,
    allRungsSurpassCeiling,
    maxCertifiedDCl,
    maxCertifiedDClRamanujanUnconditional,
    logDistVsLogNSlope,
    rungs,
  }
}

// =================================================================================================
// 2. PART 1B: FULL IN-MEMORY 4D HOMOLOGICAL-PRODUCT TANNER SINGLE-SHOT DECODING TOWER
// =================================================================================================

type SparseRow = Array<readonly [number, number]>

interface BaseTannerGf3 {
  readonly m: number
  readonly r0: number
  readonly kCl: number
  readonly h0: number[][]
  readonly gCols: number[][]
  readonly pRows: number[][]
  readonly exactDCl: number
  readonly minCodeword: number[]
}

function buildCompleteTannerGf3(nVerts: number, hloc: readonly (readonly number[])[]): BaseTannerGf3 {
  const delta = nVerts - 1
  const rloc = hloc.length
  const edgeId = new Map<number, number>()
  let eCnt = 0
  for (let u = 0; u < nVerts; u++) {
    for (let s = 0; s < delta; s++) {
      const v = (u + s + 1) % nVerts
      if (u < v) {
        const key = u * nVerts + v
        if (!edgeId.has(key)) edgeId.set(key, eCnt++)
      }
    }
  }
  const m = eCnt
  const rRaw = nVerts * rloc
  const hRaw: number[][] = Array.from({ length: rRaw }, () => new Array<number>(m).fill(0))
  for (let u = 0; u < nVerts; u++) {
    for (let s = 0; s < delta; s++) {
      const v = (u + s + 1) % nVerts
      const key = u < v ? u * nVerts + v : v * nVerts + u
      const e = edgeId.get(key)!
      for (let r = 0; r < rloc; r++) {
        hRaw[u * rloc + r]![e] = hloc[r]![s]!
      }
    }
  }
  const h0: number[][] = []
  const echelon: number[][] = []
  const ecPivs: number[] = []
  for (const origRow of hRaw) {
    const work = origRow.slice()
    for (let ri = 0; ri < ecPivs.length; ri++) {
      const pc = ecPivs[ri]!
      const f = work[pc]!
      if (f !== 0) {
        const ecRow = echelon[ri]!
        for (let j = pc; j < m; j++) {
          const v = ecRow[j]!
          if (v !== 0) work[j] = (work[j]! + 3 - ((f * v) % 3)) % 3
        }
      }
    }
    let pc = -1
    for (let j = 0; j < m; j++) {
      if (work[j]! !== 0) {
        pc = j
        break
      }
    }
    if (pc !== -1) {
      if (work[pc]! === 2) {
        for (let j = pc; j < m; j++) work[j] = (work[j]! * 2) % 3
      }
      echelon.push(work)
      ecPivs.push(pc)
      h0.push(origRow.slice())
    }
  }
  const r0 = h0.length
  const a = h0.map((rw) => rw.slice())
  const pivCols: number[] = []
  let row = 0
  for (let col = 0; col < m && row < r0; col++) {
    let pRow = -1
    for (let i = row; i < r0; i++) {
      if (a[i]![col]! !== 0) {
        pRow = i
        break
      }
    }
    if (pRow === -1) continue
    if (pRow !== row) {
      const tmp = a[row]!
      a[row] = a[pRow]!
      a[pRow] = tmp
    }
    const curRow = a[row]!
    if (curRow[col]! === 2) {
      for (let j = col; j < m; j++) curRow[j] = (curRow[j]! * 2) % 3
    }
    for (let i = 0; i < r0; i++) {
      if (i === row) continue
      const targetRow = a[i]!
      const f = targetRow[col]!
      if (f === 0) continue
      for (let j = col; j < m; j++) {
        const v = curRow[j]!
        if (v !== 0) targetRow[j] = (targetRow[j]! + 3 - ((f * v) % 3)) % 3
      }
    }
    pivCols.push(col)
    row++
  }
  const isPiv = new Uint8Array(m)
  for (const c of pivCols) isPiv[c] = 1
  const freeCols: number[] = []
  for (let c = 0; c < m; c++) {
    if (isPiv[c] === 0) freeCols.push(c)
  }
  const kCl = freeCols.length
  const gCols: number[][] = []
  const pRows: number[][] = []
  for (const fc of freeCols) {
    const g = new Array<number>(m).fill(0)
    g[fc] = 1
    for (let pi = 0; pi < pivCols.length; pi++) {
      g[pivCols[pi]!] = (3 - a[pi]![fc]!) % 3
    }
    gCols.push(g)
    const p = new Array<number>(m).fill(0)
    p[fc] = 1
    pRows.push(p)
  }
  const total = 3 ** kCl
  let exactDCl = m + 1
  const minCodeword = new Array<number>(m).fill(0)
  const cw = new Array<number>(m).fill(0)
  for (let mask = 1; mask < total; mask++) {
    cw.fill(0)
    let tmp = mask
    for (let b = 0; b < kCl; b++) {
      const coeff = tmp % 3
      tmp = Math.floor(tmp / 3)
      if (coeff !== 0) {
        const gb = gCols[b]!
        for (let j = 0; j < m; j++) cw[j] = (cw[j]! + coeff * gb[j]!) % 3
      }
    }
    let wt = 0
    for (let j = 0; j < m; j++) if (cw[j]! !== 0) wt++
    if (wt < exactDCl) {
      exactDCl = wt
      for (let j = 0; j < m; j++) minCodeword[j] = cw[j]!
    }
  }
  return { m, r0, kCl, h0, gCols, pRows, exactDCl, minCodeword }
}

export interface HomProd4DCode {
  readonly m: number
  readonly r0: number
  readonly kCl: number
  readonly nData: number
  readonly kLogical: number
  readonly mZ: number
  readonly rZ: number
  readonly dClExact: number
  readonly maxRwHz: number
  readonly maxRwHx: number
  readonly maxRwMz: number
  readonly maxRwMx: number
  readonly hzRows: readonly SparseRow[]
  readonly hzCols: readonly SparseRow[]
  readonly mzRows: readonly SparseRow[]
  readonly mzCols: readonly SparseRow[]
  readonly lxRows: readonly SparseRow[]
  readonly cssOrthViolations: number
  readonly metaZOrthViolations: number
  readonly metaXOrthViolations: number
  readonly logicalZOrthViolations: number
  readonly logicalXOrthViolations: number
  readonly symplecticViolations: number
  readonly witnessZWeight: number
  readonly witnessXWeight: number
}

function verifySparseMulZeroMod3(aRows: readonly SparseRow[], bRows: readonly SparseRow[]): number {
  let violations = 0
  const acc = new Map<number, number>()
  for (const row of aRows) {
    acc.clear()
    for (const [k, aVal] of row) {
      for (const [j, bVal] of bRows[k]!) {
        const prev = acc.get(j) ?? 0
        acc.set(j, (prev + aVal * bVal) % 3)
      }
    }
    for (const v of acc.values()) {
      if (v !== 0) violations++
    }
  }
  return violations
}

function verifySparseMulIdMod3(
  aRows: readonly SparseRow[],
  bCols: readonly SparseRow[],
  kDim: number,
): number {
  let violations = 0
  const acc = new Uint8Array(kDim)
  for (let i = 0; i < aRows.length; i++) {
    acc.fill(0)
    for (const [col, aVal] of aRows[i]!) {
      for (const [j, bVal] of bCols[col]!) {
        acc[j] = (acc[j]! + aVal * bVal) % 3
      }
    }
    for (let j = 0; j < kDim; j++) {
      if (acc[j]! !== (i === j ? 1 : 0)) violations++
    }
  }
  return violations
}

export function build4dHomprodFromCompleteTanner(
  nVerts: number,
  hloc: readonly (readonly number[])[],
  corruptMetaSign = false,
): HomProd4DCode {
  const base = buildCompleteTannerGf3(nVerts, hloc)
  const m = base.m
  const r0 = base.r0
  const r = 2 * r0
  const s = r0

  const hRows: SparseRow[] = Array.from({ length: r }, () => [])
  const hCols: SparseRow[] = Array.from({ length: m }, () => [])
  for (let i = 0; i < r0; i++) {
    const nextI = (i + 1) % r0
    for (let j = 0; j < m; j++) {
      const v0 = base.h0[i]![j]!
      if (v0 !== 0) {
        hRows[i]!.push([j, v0])
        hCols[j]!.push([i, v0])
      }
      const v1 = (base.h0[i]![j]! + base.h0[nextI]![j]!) % 3
      if (v1 !== 0) {
        hRows[r0 + i]!.push([j, v1])
        hCols[j]!.push([r0 + i, v1])
      }
    }
  }

  const mRows: SparseRow[] = Array.from({ length: s }, () => [])
  const mCols: SparseRow[] = Array.from({ length: r }, () => [])
  const cEnd = corruptMetaSign ? 1 : 2
  for (let t = 0; t < r0; t++) {
    const tn = (t + 1) % r0
    mRows[t]!.push([t, 1], [tn, 1], [r0 + t, cEnd])
    mCols[t]!.push([t, 1])
    mCols[tn]!.push([t, 1])
    mCols[r0 + t]!.push([t, cEnd])
  }

  const offC312 = m * r
  const offC211 = m * m
  const offC202 = m * m + r * r
  const offC101 = r * m

  const rZ = m * s
  const mZ = m * r + r * s
  const nData = m * m + r * r + s * s
  const mX = r * m + s * r
  const rX = s * m

  const hzRows: SparseRow[] = Array.from({ length: mZ }, () => [])
  const hzCols: SparseRow[] = Array.from({ length: nData }, () => [])
  const hxRows: SparseRow[] = Array.from({ length: mX }, () => [])
  const hxCols: SparseRow[] = Array.from({ length: nData }, () => [])
  const mzRows: SparseRow[] = Array.from({ length: rZ }, () => [])
  const mzCols: SparseRow[] = Array.from({ length: mZ }, () => [])
  const mxRows: SparseRow[] = Array.from({ length: rX }, () => [])

  const pushPair = (rows: SparseRow[], cols: SparseRow[], rId: number, cId: number, val: number): void => {
    if (val !== 0) {
      rows[rId]!.push([cId, val])
      cols[cId]!.push([rId, val])
    }
  }

  for (let a = 0; a < m; a++) {
    for (let b = 0; b < r; b++) {
      const zId = a * r + b
      for (const [j, c] of hRows[b]!) pushPair(hzRows, hzCols, zId, a * m + j, c)
      for (const [i, c] of hCols[a]!) pushPair(hzRows, hzCols, zId, offC211 + i * r + b, c)
    }
  }
  for (let a = 0; a < r; a++) {
    for (let b = 0; b < s; b++) {
      const zId = offC312 + a * s + b
      for (const [j, c] of mRows[b]!) pushPair(hzRows, hzCols, zId, offC211 + a * r + j, (3 - c) % 3)
      for (const [i, c] of mCols[a]!) pushPair(hzRows, hzCols, zId, offC202 + i * s + b, c)
    }
  }
  for (let a = 0; a < r; a++) {
    for (let b = 0; b < m; b++) {
      const xId = a * m + b
      for (const [j, c] of hRows[a]!) pushPair(hxRows, hxCols, xId, j * m + b, c)
      for (const [j, c] of hCols[b]!) pushPair(hxRows, hxCols, xId, offC211 + a * r + j, (3 - c) % 3)
    }
  }
  for (let a = 0; a < s; a++) {
    for (let b = 0; b < r; b++) {
      const xId = offC101 + a * r + b
      for (const [j, c] of mRows[a]!) pushPair(hxRows, hxCols, xId, offC211 + j * r + b, c)
      for (const [j, c] of mCols[b]!) pushPair(hxRows, hxCols, xId, offC202 + a * s + j, c)
    }
  }
  for (let a = 0; a < m; a++) {
    for (let b = 0; b < s; b++) {
      const mzId = a * s + b
      for (const [j, c] of mRows[b]!) pushPair(mzRows, mzCols, mzId, a * r + j, c)
      for (const [i, c] of hCols[a]!) pushPair(mzRows, mzCols, mzId, offC312 + i * s + b, c)
    }
  }
  for (let a = 0; a < s; a++) {
    for (let b = 0; b < m; b++) {
      const mxId = a * m + b
      for (const [j, c] of mRows[a]!) mxRows[mxId]!.push([j * m + b, c])
      for (const [j, c] of hCols[b]!) mxRows[mxId]!.push([offC101 + a * r + j, c])
    }
  }

  const kLogical = base.kCl * base.kCl
  const lzRows: SparseRow[] = Array.from({ length: kLogical }, () => [])
  const lxRows: SparseRow[] = Array.from({ length: kLogical }, () => [])
  const lzCols: SparseRow[] = Array.from({ length: nData }, () => [])
  const lxCols: SparseRow[] = Array.from({ length: nData }, () => [])
  for (let a = 0; a < base.kCl; a++) {
    for (let b = 0; b < base.kCl; b++) {
      const lid = a * base.kCl + b
      for (let i = 0; i < m; i++) {
        const ga = base.gCols[a]![i]!
        const pa = base.pRows[a]![i]!
        for (let j = 0; j < m; j++) {
          const pb = base.pRows[b]![j]!
          const gb = base.gCols[b]![j]!
          const vz = (ga * pb) % 3
          if (vz !== 0) {
            const q = i * m + j
            lzRows[lid]!.push([q, vz])
            lzCols[q]!.push([lid, vz])
          }
          const vx = (pa * gb) % 3
          if (vx !== 0) {
            const q = i * m + j
            lxRows[lid]!.push([q, vx])
            lxCols[q]!.push([lid, vx])
          }
        }
      }
    }
  }

  const cssOrthViolations = verifySparseMulZeroMod3(hxRows, hzCols)
  const metaZOrthViolations = verifySparseMulZeroMod3(mzRows, hzRows)
  const metaXOrthViolations = verifySparseMulZeroMod3(mxRows, hxRows)
  const logicalZOrthViolations = verifySparseMulZeroMod3(hxRows, lzCols)
  const logicalXOrthViolations = verifySparseMulZeroMod3(hzRows, lxCols)
  const symplecticViolations = verifySparseMulIdMod3(lzRows, lxCols, kLogical)

  let witnessZWeight = 0
  for (const v of base.minCodeword) if (v !== 0) witnessZWeight++

  const maxLen = (arr: readonly SparseRow[]): number => {
    let best = 0
    for (const rw of arr) if (rw.length > best) best = rw.length
    return best
  }

  return {
    m,
    r0,
    kCl: base.kCl,
    nData,
    kLogical,
    mZ,
    rZ,
    dClExact: base.exactDCl,
    maxRwHz: maxLen(hzRows),
    maxRwHx: maxLen(hxRows),
    maxRwMz: maxLen(mzRows),
    maxRwMx: maxLen(mxRows),
    hzRows,
    hzCols,
    mzRows,
    mzCols,
    lxRows,
    cssOrthViolations,
    metaZOrthViolations,
    metaXOrthViolations,
    logicalZOrthViolations,
    logicalXOrthViolations,
    symplecticViolations,
    witnessZWeight,
    witnessXWeight: witnessZWeight,
  }
}

function solveGf3Linear(
  rows: number,
  cols: number,
  mat: Uint8Array[],
  rhs: Uint8Array,
): Uint8Array | null {
  const pivCols: number[] = []
  let row = 0
  for (let col = 0; col < cols && row < rows; col++) {
    let pRow = -1
    for (let i = row; i < rows; i++) {
      if (mat[i]![col]! !== 0) {
        pRow = i
        break
      }
    }
    if (pRow === -1) continue
    if (pRow !== row) {
      const tmp = mat[row]!
      mat[row] = mat[pRow]!
      mat[pRow] = tmp
      const rt = rhs[row]!
      rhs[row] = rhs[pRow]!
      rhs[pRow] = rt
    }
    const curRow = mat[row]!
    if (curRow[col]! === 2) {
      for (let j = col; j < cols; j++) curRow[j] = (curRow[j]! * 2) % 3
      rhs[row] = (rhs[row]! * 2) % 3
    }
    for (let i = 0; i < rows; i++) {
      if (i === row) continue
      const targetRow = mat[i]!
      const f = targetRow[col]!
      if (f === 0) continue
      for (let j = col; j < cols; j++) {
        const v = curRow[j]!
        if (v !== 0) targetRow[j] = (targetRow[j]! + 3 - ((f * v) % 3)) % 3
      }
      rhs[i] = (rhs[i]! + 3 - ((f * rhs[row]!) % 3)) % 3
    }
    pivCols.push(col)
    row++
  }
  for (let i = row; i < rows; i++) {
    if (rhs[i]! !== 0) return null
  }
  const sol = new Uint8Array(cols)
  for (let pi = 0; pi < pivCols.length; pi++) {
    sol[pivCols[pi]!] = rhs[pi]!
  }
  return sol
}

function repairMetaSyndrome(code: HomProd4DCode, sNoisy: Uint8Array, mHat: Uint8Array): void {
  mHat.fill(0)
  const mzRows = code.mzRows
  const mzCols = code.mzCols
  const mu = new Uint8Array(code.rZ)
  let muWt = 0
  const activeMu: number[] = []
  for (let a = 0; a < code.rZ; a++) {
    let acc = 0
    const row = mzRows[a]!
    for (let k = 0; k < row.length; k++) {
      const e = row[k]!
      const sv = sNoisy[e[0]]!
      if (sv !== 0) acc = (acc + e[1] * sv) % 3
    }
    mu[a] = acc
    if (acc !== 0) {
      muWt++
      activeMu.push(a)
    }
  }
  const seen = new Uint32Array(code.mZ)
  let stamp = 0
  const cand: number[] = []
  const maxSteps = 48
  for (let step = 0; step < maxSteps; step++) {
    if (muWt === 0) break
    stamp = (stamp + 1) >>> 0
    cand.length = 0
    for (let ai = 0; ai < activeMu.length; ai++) {
      const a = activeMu[ai]!
      if (mu[a]! === 0) continue
      const row = mzRows[a]!
      for (let k = 0; k < row.length; k++) {
        const z = row[k]![0]
        if (seen[z]! !== stamp && mzCols[z]!.length >= 2) {
          seen[z] = stamp
          cand.push(z)
        }
      }
    }
    let bestZ = -1
    let bestDelta = 0
    let bestGain = 0
    let bestNum = 0
    let bestDen = 1
    for (let ci = 0; ci < cand.length; ci++) {
      const z = cand[ci]!
      const col = mzCols[z]!
      const deg = col.length
      for (let delta = 1; delta <= 2; delta++) {
        let gain = 0
        for (let k = 0; k < deg; k++) {
          const e = col[k]!
          const oldV = mu[e[0]]!
          const newV = (oldV + 3 - ((e[1] * delta) % 3)) % 3
          if (oldV !== 0 && newV === 0) gain++
          else if (oldV === 0 && newV !== 0) gain--
        }
        if (gain >= 2) {
          const better =
            bestZ === -1 ||
            gain * bestDen > bestNum * deg ||
            (gain * bestDen === bestNum * deg && gain > bestGain)
          if (better) {
            bestZ = z
            bestDelta = delta
            bestGain = gain
            bestNum = gain
            bestDen = deg
          }
        }
      }
    }
    if (bestZ === -1) break
    mHat[bestZ] = (mHat[bestZ]! + bestDelta) % 3
    const bCol = mzCols[bestZ]!
    for (let k = 0; k < bCol.length; k++) {
      const e = bCol[k]!
      const a = e[0]
      const oldV = mu[a]!
      const newV = (oldV + 3 - ((e[1] * bestDelta) % 3)) % 3
      mu[a] = newV
      if (oldV !== 0 && newV === 0) muWt--
      else if (oldV === 0 && newV !== 0) {
        muWt++
        activeMu.push(a)
      }
    }
  }

  const r = 2 * code.r0
  const s = code.r0
  const offC312 = code.m * r
  for (let i = 0; i < code.m; i++) {
    const rBase = i * s
    const zBase = i * r
    for (let t = 0; t < code.r0; t++) {
      const rId = rBase + t
      const st = mu[rId]!
      if (st === 0) continue
      const rPrev = rBase + ((t + code.r0 - 1) % code.r0)
      const rNext = rBase + ((t + 1) % code.r0)
      if (mu[rPrev]! !== 0 || mu[rNext]! !== 0) continue
      let isolated = true
      const rRow = mzRows[rId]!
      for (let k = 0; k < rRow.length; k++) {
        const z = rRow[k]![0]
        if (z >= offC312) {
          const zCol = mzCols[z]!
          for (let j = 0; j < zCol.length; j++) {
            const r2 = zCol[j]![0]
            if (r2 !== rId && mu[r2]! !== 0) {
              isolated = false
              break
            }
          }
          if (!isolated) break
        }
      }
      if (isolated) {
        const z1 = zBase + code.r0 + t
        const delta = (3 - st) % 3
        mHat[z1] = (mHat[z1]! + delta) % 3
      }
    }
  }
}

export function decodeHz(
  code: HomProd4DCode,
  synIn: Uint8Array,
  useCluster: boolean,
  eOut: Uint8Array,
): number {
  eOut.fill(0)
  const hzRows = code.hzRows
  const hzCols = code.hzCols
  const syn = synIn.slice()
  let synWt = 0
  const activeZ: number[] = []
  for (let z = 0; z < code.mZ; z++) {
    if (syn[z]! !== 0) {
      synWt++
      activeZ.push(z)
    }
  }
  const seen = new Uint32Array(code.nData)
  let stamp = 0
  const cand: number[] = []
  const maxSteps = 48
  for (let step = 0; step < maxSteps; step++) {
    if (synWt === 0) break
    stamp = (stamp + 1) >>> 0
    cand.length = 0
    for (let ai = 0; ai < activeZ.length; ai++) {
      const z = activeZ[ai]!
      if (syn[z]! === 0) continue
      const row = hzRows[z]!
      for (let k = 0; k < row.length; k++) {
        const q = row[k]![0]
        if (seen[q]! !== stamp) {
          seen[q] = stamp
          cand.push(q)
        }
      }
    }
    let bestQ = -1
    let bestDelta = 0
    let bestGain = 0
    let bestNum = 0
    let bestDen = 1
    for (let ci = 0; ci < cand.length; ci++) {
      const q = cand[ci]!
      const col = hzCols[q]!
      const deg = col.length
      for (let delta = 1; delta <= 2; delta++) {
        let gain = 0
        for (let k = 0; k < deg; k++) {
          const e = col[k]!
          const oldV = syn[e[0]]!
          const newV = (oldV + 3 - ((e[1] * delta) % 3)) % 3
          if (oldV !== 0 && newV === 0) gain++
          else if (oldV === 0 && newV !== 0) gain--
        }
        if (gain > 0) {
          const better =
            bestQ === -1 ||
            gain * bestDen > bestNum * deg ||
            (gain * bestDen === bestNum * deg && gain > bestGain)
          if (better) {
            bestQ = q
            bestDelta = delta
            bestGain = gain
            bestNum = gain
            bestDen = deg
          }
        }
      }
    }
    if (bestQ === -1) break
    eOut[bestQ] = (eOut[bestQ]! + bestDelta) % 3
    const bCol = hzCols[bestQ]!
    for (let k = 0; k < bCol.length; k++) {
      const e = bCol[k]!
      const z = e[0]
      const oldV = syn[z]!
      const newV = (oldV + 3 - ((e[1] * bestDelta) % 3)) % 3
      syn[z] = newV
      if (oldV !== 0 && newV === 0) synWt--
      else if (oldV === 0 && newV !== 0) {
        synWt++
        activeZ.push(z)
      }
    }
  }

  if (synWt === 0 || !useCluster || synWt > 96) return synWt

  const visited = new Uint8Array(code.mZ)
  const rem: number[] = []
  for (let z = 0; z < code.mZ; z++) if (syn[z]! !== 0) rem.push(z)

  for (const seedZ of rem) {
    if (visited[seedZ] === 1 || syn[seedZ]! === 0) continue
    const comp: number[] = [seedZ]
    visited[seedZ] = 1
    let head = 0
    while (head < comp.length && comp.length <= 36) {
      const z = comp[head++]!
      for (const [q] of code.hzRows[z]!) {
        for (const [z2] of code.hzCols[q]!) {
          if (syn[z2]! !== 0 && visited[z2] === 0) {
            visited[z2] = 1
            comp.push(z2)
          }
        }
      }
    }
    if (comp.length > 36) continue
    const qSet = new Map<number, number>()
    const qList: number[] = []
    for (const z of comp) {
      for (const [q] of code.hzRows[z]!) {
        if (!qSet.has(q) && qList.length < 128) {
          qSet.set(q, qList.length)
          qList.push(q)
        }
      }
    }
    if (qList.length >= 128) continue
    const zSet = new Map<number, number>()
    const zList: number[] = []
    for (const z of comp) {
      if (!zSet.has(z)) {
        zSet.set(z, zList.length)
        zList.push(z)
      }
    }
    for (const q of qList) {
      for (const [z] of code.hzCols[q]!) {
        if (!zSet.has(z)) {
          zSet.set(z, zList.length)
          zList.push(z)
        }
      }
    }
    if (zList.length > 180) continue
    const rows = zList.length
    const cols = qList.length
    const mat: Uint8Array[] = Array.from({ length: rows }, () => new Uint8Array(cols))
    const rhs = new Uint8Array(rows)
    for (let ri = 0; ri < rows; ri++) {
      const z = zList[ri]!
      rhs[ri] = syn[z]!
      const rowM = mat[ri]!
      for (const [q, c] of code.hzRows[z]!) {
        const ci = qSet.get(q)
        if (ci !== undefined) rowM[ci] = (rowM[ci]! + c) % 3
      }
    }
    const sol = solveGf3Linear(rows, cols, mat, rhs)
    if (sol !== null) {
      for (let ci = 0; ci < cols; ci++) {
        const val = sol[ci]!
        if (val !== 0) {
          const q = qList[ci]!
          eOut[q] = (eOut[q]! + val) % 3
          for (const [z, c] of code.hzCols[q]!) {
            const oldV = syn[z]!
            const newV = (oldV + 3 - ((c * val) % 3)) % 3
            syn[z] = newV
            if (oldV !== 0 && newV === 0) synWt--
            else if (oldV === 0 && newV !== 0) synWt++
          }
        }
      }
    }
  }
  return synWt
}

export interface SingleShotPoint {
  readonly pNoise: number
  readonly trials: number
  readonly logicalFailures: number
  readonly failRate: number
  readonly wilsonLow: number
  readonly wilsonHigh: number
  readonly meanRawMeasRate: number
  readonly meanResidualMeasRate: number
}

export interface SingleShotRungReport {
  readonly name: string
  readonly graphName: string
  readonly localCode: string
  readonly delta: number
  readonly delta0: number
  readonly lambda2: number
  readonly m: number
  readonly r0: number
  readonly kCl: number
  readonly dClExact: number
  readonly dClSipserSpielmanFloor: number
  readonly nData: number
  readonly kLogical: number
  readonly rate: number
  readonly maxRwHz: number
  readonly maxRwHx: number
  readonly maxRwMz: number
  readonly maxRwMx: number
  readonly cssOrthViolations: number
  readonly metaZOrthViolations: number
  readonly metaXOrthViolations: number
  readonly logicalZOrthViolations: number
  readonly logicalXOrthViolations: number
  readonly symplecticViolations: number
  readonly witnessZWeight: number
  readonly witnessXWeight: number
  readonly metaDisabled: boolean
  readonly points: readonly SingleShotPoint[]
}

export interface SingleShot4DReport {
  readonly trialsPerPoint: number
  readonly rungs: readonly SingleShotRungReport[]
  readonly noMetaControl: SingleShotRungReport
  readonly metaSuppressionRatioP010: number
}

export function runSingleShotSweep(
  name: string,
  graphName: string,
  localCode: string,
  delta: number,
  delta0: number,
  code: HomProd4DCode,
  pGrid: readonly number[],
  trials: number,
  streamBase: bigint,
  disableMeta: boolean,
): SingleShotRungReport {
  const points: SingleShotPoint[] = []
  const eData = new Uint8Array(code.nData)
  const sTrue = new Uint8Array(code.mZ)
  const mErr = new Uint8Array(code.mZ)
  const sNoisy = new Uint8Array(code.mZ)
  const mHat = new Uint8Array(code.mZ)
  const sRep = new Uint8Array(code.mZ)
  const eHat = new Uint8Array(code.nData)
  const eRes = new Uint8Array(code.nData)
  const sIdeal = new Uint8Array(code.mZ)
  const eIdeal = new Uint8Array(code.nData)
  const eTot = new Uint8Array(code.nData)

  for (let pi = 0; pi < pGrid.length; pi++) {
    const pNoise = pGrid[pi]!
    const rng = DetRng.fromStream(BASE_SEED, streamBase + BigInt(pi) * 17n)
    let failures = 0
    let rawMeasSum = 0
    let resMeasSum = 0

    for (let tr = 0; tr < trials; tr++) {
      eData.fill(0)
      for (let q = 0; q < code.nData; q++) {
        if (rng.nextUnit() < pNoise) eData[q] = rng.samplePauli80XTrit()
      }
      for (let z = 0; z < code.mZ; z++) {
        let acc = 0
        for (const [q, c] of code.hzRows[z]!) {
          const eq = eData[q]!
          if (eq !== 0) acc = (acc + c * eq) % 3
        }
        sTrue[z] = acc
      }
      mErr.fill(0)
      let rawCnt = 0
      for (let z = 0; z < code.mZ; z++) {
        if (rng.nextUnit() < pNoise) {
          const v = rng.samplePauli80XTrit()
          mErr[z] = v
          if (v !== 0) rawCnt++
        }
        sNoisy[z] = (sTrue[z]! + mErr[z]!) % 3
      }
      rawMeasSum += rawCnt / code.mZ

      if (disableMeta) mHat.fill(0)
      else repairMetaSyndrome(code, sNoisy, mHat)

      let resCnt = 0
      for (let z = 0; z < code.mZ; z++) {
        sRep[z] = (sNoisy[z]! + 3 - mHat[z]!) % 3
        if (mErr[z]! !== mHat[z]!) resCnt++
      }
      resMeasSum += resCnt / code.mZ

      decodeHz(code, sRep, true, eHat)
      for (let q = 0; q < code.nData; q++) eRes[q] = (eData[q]! + 3 - eHat[q]!) % 3
      for (let z = 0; z < code.mZ; z++) {
        let acc = 0
        for (const [q, c] of code.hzRows[z]!) {
          const eq = eRes[q]!
          if (eq !== 0) acc = (acc + c * eq) % 3
        }
        sIdeal[z] = acc
      }
      const remWt = decodeHz(code, sIdeal, true, eIdeal)
      let failed = remWt !== 0
      if (!failed) {
        for (let q = 0; q < code.nData; q++) eTot[q] = (eRes[q]! + 3 - eIdeal[q]!) % 3
        for (const lx of code.lxRows) {
          let acc = 0
          for (const [q, c] of lx) {
            const eq = eTot[q]!
            if (eq !== 0) acc = (acc + c * eq) % 3
          }
          if (acc !== 0) {
            failed = true
            break
          }
        }
      }
      if (failed) failures++
    }
    const [wilsonLow, wilsonHigh] = wilsonInterval(failures, trials)
    points.push({
      pNoise,
      trials,
      logicalFailures: failures,
      failRate: failures / trials,
      wilsonLow,
      wilsonHigh,
      meanRawMeasRate: rawMeasSum / trials,
      meanResidualMeasRate: resMeasSum / trials,
    })
  }

  const ssFloor = Math.ceil((code.m * (delta0 * (delta0 - 1))) / (delta * (delta - 1)))
  return {
    name,
    graphName,
    localCode,
    delta,
    delta0,
    lambda2: 1,
    m: code.m,
    r0: code.r0,
    kCl: code.kCl,
    dClExact: code.dClExact,
    dClSipserSpielmanFloor: ssFloor,
    nData: code.nData,
    kLogical: code.kLogical,
    rate: code.kLogical / code.nData,
    maxRwHz: code.maxRwHz,
    maxRwHx: code.maxRwHx,
    maxRwMz: code.maxRwMz,
    maxRwMx: code.maxRwMx,
    cssOrthViolations: code.cssOrthViolations,
    metaZOrthViolations: code.metaZOrthViolations,
    metaXOrthViolations: code.metaXOrthViolations,
    logicalZOrthViolations: code.logicalZOrthViolations,
    logicalXOrthViolations: code.logicalXOrthViolations,
    symplecticViolations: code.symplecticViolations,
    witnessZWeight: code.witnessZWeight,
    witnessXWeight: code.witnessXWeight,
    metaDisabled: disableMeta,
    points,
  }
}

export function runPart1bSingleShot(smoke: boolean): SingleShot4DReport {
  const trials = smoke ? 12 : 24
  const pGrid = [0.002, 0.005, 0.01, 0.02, 0.035]

  const c5 = build4dHomprodFromCompleteTanner(5, [[1, 1, 1, 1]])
  const c7 = build4dHomprodFromCompleteTanner(7, [
    [1, 0, 1, 1, 2, 1],
    [0, 1, 1, 2, 1, 2],
  ])
  const c8 = build4dHomprodFromCompleteTanner(8, [
    [1, 0, 0, 1, 1, 1, 0],
    [0, 1, 0, 1, 2, 0, 1],
    [0, 0, 1, 0, 0, 1, 2],
  ])

  const r5 = runSingleShotSweep('tanner4d_k5', 'K_5', '[4,3,2]_3', 4, 2, c5, pGrid, trials, 1000n, false)
  const r7 = runSingleShotSweep('tanner4d_k7', 'K_7', '[6,4,2]_3', 6, 2, c7, pGrid, trials, 2000n, false)
  const r8 = runSingleShotSweep('tanner4d_k8', 'K_8', '[7,4,3]_3', 7, 3, c8, pGrid, trials, 3000n, false)
  const noMeta = runSingleShotSweep(
    'tanner4d_k7_no_meta',
    'K_7',
    '[6,4,2]_3',
    6,
    2,
    c7,
    pGrid,
    trials,
    2000n,
    true,
  )

  const resOn = r7.points[2]!.meanResidualMeasRate
  const resOff = noMeta.points[2]!.meanResidualMeasRate
  const ratio = resOn > 1e-12 ? resOff / resOn : 1e6

  return {
    trialsPerPoint: trials,
    rungs: [r5, r7, r8],
    noMetaControl: noMeta,
    metaSuppressionRatioP010: ratio,
  }
}

// =================================================================================================
// 3. PART 2: NON-ABELIAN RADIUS-2 {3,4,3,4} QUOTIENTS (G_16384 AND O(5, F_5)), KIKUCHI CVM, AND MC
// =================================================================================================

const ROOTS24: ReadonlyArray<readonly [number, number, number, number]> = [
  [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
  [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
  [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
  [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
  [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
  [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
]

const COLS7: readonly number[] = [1, 2, 4, 8, 7, 11, 13]
const GEN_Z: readonly number[] = [
  0, 15, 2, 9, 6, 3, 6, 13, 8, 10, 4, 1, 12, 11, 13, 5, 0, 15, 2, 9, 4, 10, 9, 8,
]
const M512_EXT: readonly number[] = [
  5, 1, 0, 1, 4, 6, 5, 6, 0, 3, 7, 4, 7, 7, 4, 2, 1, 7, 7, 4, 1, 6, 7, 6,
]

function dot4(
  a: readonly [number, number, number, number],
  b: readonly [number, number, number, number],
): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function genW14(a: number): number {
  const r = ROOTS24[a]!
  let w = 0
  if (r[0] === 1) w |= 1 << 0
  if (r[1] === 1) w |= 1 << 1
  if (r[2] === 1) w |= 1 << 2
  if (r[3] === 1) w |= 1 << 3
  if (r[0] !== 0 && r[1] !== 0) w |= 1 << 4
  if (r[0] !== 0 && r[2] !== 0) w |= 1 << 5
  if (r[0] !== 0 && r[3] !== 0) w |= 1 << 6
  if (r[0] === -1) w |= 1 << 7
  if (r[1] === -1) w |= 1 << 8
  if (r[2] === -1) w |= 1 << 9
  if (r[3] === -1) w |= 1 << 10
  if (r[2] !== 0 && r[3] !== 0) w |= 1 << 11
  if (r[1] !== 0 && r[3] !== 0) w |= 1 << 12
  if (r[1] !== 0 && r[2] !== 0) w |= 1 << 13
  return w
}

function cocycleB(w1: number, w2: number, cols: readonly number[] = COLS7): number {
  let out = 0
  for (let t = 0; t < 7; t++) {
    if (((w1 >> t) & 1) !== 0 && ((w2 >> (7 + t)) & 1) !== 0) {
      out ^= cols[t]!
    }
  }
  return out
}

export interface SpinGraph {
  readonly nSites: number
  readonly nbFlat: Int32Array
  readonly antipode: Int32Array
}

export interface G16384Report {
  readonly name: string
  readonly order: number
  readonly abelianQuotientOrder: number
  readonly commutatorOrder: number
  readonly isNonAbelian: boolean
  readonly degree: number
  readonly bipartite: boolean
  readonly diameter: number
  readonly involutionCount: number
  readonly distinctGeneratorCount: number
  readonly commutingPairsTotal: number
  readonly commutingRidgePairs: number
  readonly nonCommutingNonRidgePairs: number
  readonly trianglesPerVertex: number
  readonly undirected4CyclesPerVertex: number
  readonly ridgeLabeled4CyclesPerVertex: number
  readonly spurious4CyclesPerVertex: number
  readonly squaresPerVertexNSq: number
  readonly totalSquares: number
  readonly uniqueDist2Neighbors: number
  readonly b2BallSize: number
  readonly injectivityRadius: number
  readonly exactB2Isomorphism: boolean
  readonly bfsShells: readonly number[]
  readonly maxNontrivEigAbs: number
  readonly spectralGap: number
  readonly allVerticesVerified: boolean
}

export function buildAndVerifyG16384(
  options?: { readonly zeroCocycle?: boolean; readonly zeroZShifts?: boolean },
): { readonly graph: SpinGraph; readonly report: G16384Report } {
  const cols = options?.zeroCocycle ? [0, 0, 0, 0, 0, 0, 0] : COLS7
  const zArr = options?.zeroZShifts ? new Array<number>(24).fill(0) : GEN_Z
  const gensW = Array.from({ length: 24 }, (_, a) => genW14(a))
  const gensZ = Array.from({ length: 24 }, (_, a) => zArr[a]!)
  const mulG = (w1: number, z1: number, w2: number, z2: number): readonly [number, number] => [
    w1 ^ w2,
    z1 ^ z2 ^ cocycleB(w1, w2, cols),
  ]

  let invCount = 0
  const genSet = new Set<number>()
  for (let a = 0; a < 24; a++) {
    const wa = gensW[a]!
    const za = gensZ[a]!
    const [sqW, sqZ] = mulG(wa, za, wa, za)
    if ((wa !== 0 || za !== 0) && sqW === 0 && sqZ === 0) invCount++
    genSet.add((wa << 4) | za)
  }

  let commTotal = 0
  let commRidge = 0
  let nonCommNonRidge = 0
  const commGens = new Set<number>()
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      const [abW, abZ] = mulG(gensW[a]!, gensZ[a]!, gensW[b]!, gensZ[b]!)
      const [baW, baZ] = mulG(gensW[b]!, gensZ[b]!, gensW[a]!, gensZ[a]!)
      const [, commZ] = mulG(abW, abZ, abW, abZ)
      commGens.add(commZ)
      const isR = dot4(ROOTS24[a]!, ROOTS24[b]!) === 1
      if (abW === baW && abZ === baZ) {
        commTotal++
        if (isR) commRidge++
      } else if (!isR) {
        nonCommNonRidge++
      }
    }
  }
  const commElems = new Set<number>([0])
  for (const cg of commGens) {
    for (const x of Array.from(commElems)) commElems.add(x ^ cg)
  }

  const idMap = new Map<number, number>()
  const elemW: number[] = [0]
  const elemZ: number[] = [0]
  idMap.set(0, 0)
  const distArr: number[] = [0]
  const queue: number[] = [0]
  let head = 0
  const nbList: number[] = []
  const abelianSet = new Set<number>()

  while (head < queue.length) {
    const u = queue[head++]!
    const wu = elemW[u]!
    const zu = elemZ[u]!
    abelianSet.add(wu)
    const du = distArr[u]!
    for (let a = 0; a < 24; a++) {
      const [wn, zn] = mulG(wu, zu, gensW[a]!, gensZ[a]!)
      const key = (wn << 4) | zn
      let v = idMap.get(key)
      if (v === undefined) {
        v = elemW.length
        idMap.set(key, v)
        elemW.push(wn)
        elemZ.push(zn)
        distArr.push(du + 1)
        queue.push(v)
      }
      nbList.push(v)
    }
  }

  const n = elemW.length
  const nbFlat = Int32Array.from(nbList)
  let diameter = 0
  for (let i = 0; i < n; i++) {
    if (distArr[i]! > diameter) diameter = distArr[i]!
  }
  const bfsShells = new Array<number>(diameter + 1).fill(0)
  for (let i = 0; i < n; i++) bfsShells[distArr[i]!] = bfsShells[distArr[i]!]! + 1

  let bipartite = true
  for (let u = 0; u < n && bipartite; u++) {
    const pu = distArr[u]! & 1
    const off = u * 24
    for (let a = 0; a < 24; a++) {
      if ((distArr[nbFlat[off + a]!]! & 1) === pu) {
        bipartite = false
        break
      }
    }
  }

  const isNb0 = new Uint8Array(n)
  for (let a = 0; a < 24; a++) isNb0[nbFlat[a]!] = 1
  let triTwice = 0
  const common = new Uint16Array(n)
  for (let a = 0; a < 24; a++) {
    const u = nbFlat[a]!
    const off = u * 24
    for (let b = 0; b < 24; b++) {
      const w = nbFlat[off + b]!
      if (isNb0[w] === 1) triTwice++
      if (w !== 0) common[w] = common[w]! + 1
    }
  }
  const trianglesPerVertex = triTwice / 2
  let undirected4CyclesPerVertex = 0
  let uniqueDist2Neighbors = 0
  for (let w = 0; w < n; w++) {
    const c = common[w]!
    if (c >= 2) undirected4CyclesPerVertex += (c * (c - 1)) / 2
    if (distArr[w]! === 2) uniqueDist2Neighbors++
  }

  let allVerticesVerified = true
  for (let u = 0; u < n; u++) {
    const off = u * 24
    for (let a = 0; a < 24; a++) {
      const v = nbFlat[off + a]!
      if (v === u || nbFlat[v * 24 + a]! !== u) {
        allVerticesVerified = false
      }
    }
  }

  // Deflated A^2 power iteration for max nontrivial |lambda|
  const vec = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    vec[i] = ((Math.imul(i, 2654435761) >>> 0) / 4294967296) - 0.5
  }
  const orth = (v: Float64Array): void => {
    let s1 = 0
    let s2 = 0
    for (let i = 0; i < n; i++) {
      s1 += v[i]!
      s2 += (distArr[i]! & 1) === 1 ? -v[i]! : v[i]!
    }
    s1 /= n
    s2 /= n
    let norm = 0
    for (let i = 0; i < n; i++) {
      const val = v[i]! - (s1 + ((distArr[i]! & 1) === 1 ? -s2 : s2))
      v[i] = val
      norm += val * val
    }
    const invN = 1 / Math.sqrt(norm)
    for (let i = 0; i < n; i++) v[i] = v[i]! * invN
  }
  orth(vec)
  const tmp = new Float64Array(n)
  const out = new Float64Array(n)
  let maxEig = 0
  for (let it = 0; it < 40; it++) {
    for (let u = 0; u < n; u++) {
      const off = u * 24
      let s = 0
      for (let a = 0; a < 24; a++) s += vec[nbFlat[off + a]!]!
      tmp[u] = s
    }
    for (let u = 0; u < n; u++) {
      const off = u * 24
      let s = 0
      for (let a = 0; a < 24; a++) s += tmp[nbFlat[off + a]!]!
      out[u] = s
    }
    orth(out)
    let num = 0
    for (let u = 0; u < n; u++) {
      const off = u * 24
      let s = 0
      for (let a = 0; a < 24; a++) s += out[nbFlat[off + a]!]!
      num += s * s
    }
    maxEig = Math.sqrt(num)
    vec.set(out)
  }

  let antiIdx = 0
  for (let u = 0; u < n; u++) {
    if (distArr[u]! === diameter) {
      antiIdx = u
      break
    }
  }
  const antiW = elemW[antiIdx]!
  const antiZ = elemZ[antiIdx]!
  const antipode = new Int32Array(n)
  for (let u = 0; u < n; u++) {
    const [tw, tz] = mulG(elemW[u]!, elemZ[u]!, antiW, antiZ)
    antipode[u] = idMap.get((tw << 4) | tz)!
  }

  const exactB2 =
    trianglesPerVertex === 0 && undirected4CyclesPerVertex === 96 && uniqueDist2Neighbors === 456
  const report: G16384Report = {
    name: 'm16384_nonabelian_3434',
    order: n,
    abelianQuotientOrder: abelianSet.size,
    commutatorOrder: commElems.size,
    isNonAbelian: commElems.size > 1,
    degree: 24,
    bipartite,
    diameter,
    involutionCount: invCount,
    distinctGeneratorCount: genSet.size,
    commutingPairsTotal: commTotal,
    commutingRidgePairs: commRidge,
    nonCommutingNonRidgePairs: nonCommNonRidge,
    trianglesPerVertex,
    undirected4CyclesPerVertex,
    ridgeLabeled4CyclesPerVertex: 96,
    spurious4CyclesPerVertex: Math.max(0, undirected4CyclesPerVertex - 96),
    squaresPerVertexNSq: Math.floor(undirected4CyclesPerVertex / 4),
    totalSquares: Math.floor((n * undirected4CyclesPerVertex) / 4),
    uniqueDist2Neighbors,
    b2BallSize: 1 + 24 + uniqueDist2Neighbors,
    injectivityRadius: exactB2 ? 2 : 1,
    exactB2Isomorphism: exactB2,
    bfsShells,
    maxNontrivEigAbs: maxEig,
    spectralGap: (24 - maxEig) / 24,
    allVerticesVerified,
  }
  return { graph: { nSites: n, nbFlat, antipode }, report }
}

export interface O5Mod5Report {
  readonly name: string
  readonly fieldModulus: number
  readonly orthogonalityVerified: number
  readonly involutionCount: number
  readonly distinctGeneratorCount: number
  readonly commutingPairsTotal: number
  readonly commutingRidgePairs: number
  readonly nonCommutingNonRidgePairs: number
  readonly triangles: number
  readonly uniqueDist2Neighbors: number
  readonly spurious4Cycles: number
  readonly exactB2Isomorphism: boolean
}

export function verifyO5ModP(fieldModulus = 5): O5Mod5Report {
  const p = fieldModulus
  const eta = [1, 1, 1, 1, -1]
  const rs: Uint8Array[] = []
  for (let a = 0; a < 24; a++) {
    const r = ROOTS24[a]!
    const n = [r[0], r[1], r[2], r[3], 1]
    const m = new Uint8Array(25)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        const v = (i === j ? 1 : 0) - 2 * n[i]! * n[j]! * eta[j]!
        m[i * 5 + j] = remEuclid(v, p)
      }
    }
    rs.push(m)
  }
  const mulP = (a: Uint8Array, b: Uint8Array): Uint8Array => {
    const c = new Uint8Array(25)
    for (let i = 0; i < 5; i++) {
      for (let k = 0; k < 5; k++) {
        const aik = a[i * 5 + k]!
        if (aik === 0) continue
        for (let j = 0; j < 5; j++) {
          c[i * 5 + j] = (c[i * 5 + j]! + aik * b[k * 5 + j]!) % p
        }
      }
    }
    return c
  }
  const keyOf = (m: Uint8Array): string => Array.from(m).join(',')
  const idM = new Uint8Array(25)
  const etaM = new Uint8Array(25)
  for (let i = 0; i < 5; i++) {
    idM[i * 5 + i] = 1
    etaM[i * 5 + i] = i === 4 ? p - 1 : 1
  }
  const idKey = keyOf(idM)
  const etaKey = keyOf(etaM)
  let orthOk = 0
  let invOk = 0
  const rSet = new Set<string>()
  for (let a = 0; a < 24; a++) {
    const ra = rs[a]!
    if (keyOf(mulP(ra, ra)) === idKey) invOk++
    const rt = new Uint8Array(25)
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) rt[i * 5 + j] = ra[j * 5 + i]!
    if (keyOf(mulP(mulP(rt, etaM), ra)) === etaKey) orthOk++
    rSet.add(keyOf(ra))
  }
  let commTotal = 0
  let commRidge = 0
  let nonCommNonRidge = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      const isR = dot4(ROOTS24[a]!, ROOTS24[b]!) === 1
      if (keyOf(mulP(rs[a]!, rs[b]!)) === keyOf(mulP(rs[b]!, rs[a]!))) {
        commTotal++
        if (isR) commRidge++
      } else if (!isR) {
        nonCommNonRidge++
      }
    }
  }
  const dist2Counts = new Map<string, number>()
  let triangles = 0
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      if (a === b) continue
      const k = keyOf(mulP(rs[a]!, rs[b]!))
      if (rSet.has(k)) triangles++
      dist2Counts.set(k, (dist2Counts.get(k) ?? 0) + 1)
    }
  }
  let total4Cyc = 0
  for (const c of dist2Counts.values()) {
    if (c >= 2) total4Cyc += (c * (c - 1)) / 2
  }
  const uniqueDist2 = dist2Counts.size
  const spurious = Math.max(0, total4Cyc - 96)
  return {
    name: 'o5_f5_lorentz_3434',
    fieldModulus: p,
    orthogonalityVerified: orthOk,
    involutionCount: invOk,
    distinctGeneratorCount: rSet.size,
    commutingPairsTotal: commTotal,
    commutingRidgePairs: commRidge,
    nonCommutingNonRidgePairs: nonCommNonRidge,
    triangles,
    uniqueDist2Neighbors: uniqueDist2,
    spurious4Cycles: spurious,
    exactB2Isomorphism: triangles === 0 && spurious === 0 && uniqueDist2 === 456,
  }
}

export interface M512ControlReport {
  readonly name: string
  readonly order: number
  readonly isNonAbelian: boolean
  readonly degree: number
  readonly diameter: number
  readonly trianglesPerVertex: number
  readonly undirected4CyclesPerVertex: number
  readonly ridgeLabeled4CyclesPerVertex: number
  readonly spurious4CyclesPerVertex: number
  readonly uniqueDist2Neighbors: number
  readonly injectivityRadius: number
  readonly maxNontrivEigAbs: number
  readonly spectralGap: number
}

function popcount32(xIn: number): number {
  let x = xIn >>> 0
  let c = 0
  while (x !== 0) {
    c++
    x &= x - 1
  }
  return c
}

function buildM512Control(): { readonly graph: SpinGraph; readonly report: M512ControlReport } {
  const n = 512
  const colors = Array.from({ length: 24 }, (_, a) => (2 * a + 1) | (M512_EXT[a]! << 6))
  const nbFlat = new Int32Array(n * 24)
  for (let g = 0; g < n; g++) {
    const off = g * 24
    for (let a = 0; a < 24; a++) nbFlat[off + a] = g ^ colors[a]!
  }
  const dist = new Int32Array(n).fill(-1)
  dist[0] = 0
  const queue = new Int32Array(n)
  let qHead = 0
  let qTail = 0
  queue[qTail++] = 0
  while (qHead < qTail) {
    const u = queue[qHead++]!
    const du = dist[u]!
    const off = u * 24
    for (let a = 0; a < 24; a++) {
      const v = nbFlat[off + a]!
      if (dist[v]! === -1) {
        dist[v] = du + 1
        queue[qTail++] = v
      }
    }
  }
  let diameter = 0
  let antiShift = 0
  for (let u = 0; u < n; u++) {
    if (dist[u]! > diameter) {
      diameter = dist[u]!
      antiShift = u
    }
  }
  const antipode = new Int32Array(n)
  for (let g = 0; g < n; g++) antipode[g] = g ^ antiShift

  const common = new Uint16Array(n)
  for (let a = 0; a < 24; a++) {
    const u = nbFlat[a]!
    const off = u * 24
    for (let b = 0; b < 24; b++) {
      const w = nbFlat[off + b]!
      if (w !== 0) common[w] = common[w]! + 1
    }
  }
  let total4Cyc = 0
  let uniqueDist2 = 0
  for (let w = 0; w < n; w++) {
    const c = common[w]!
    if (c >= 2) total4Cyc += (c * (c - 1)) / 2
    if (dist[w]! === 2) uniqueDist2++
  }
  let maxEig = 0
  for (let chi = 2; chi < n; chi++) {
    let s = 0
    for (let a = 0; a < 24; a++) {
      const par = popcount32(chi & colors[a]!) & 1
      s += par === 1 ? -1 : 1
    }
    if (Math.abs(s) > maxEig) maxEig = Math.abs(s)
  }

  return {
    graph: { nSites: n, nbFlat, antipode },
    report: {
      name: 'm512_abelian_control',
      order: n,
      isNonAbelian: false,
      degree: 24,
      diameter,
      trianglesPerVertex: 0,
      undirected4CyclesPerVertex: total4Cyc,
      ridgeLabeled4CyclesPerVertex: 96,
      spurious4CyclesPerVertex: Math.max(0, total4Cyc - 96),
      uniqueDist2Neighbors: uniqueDist2,
      injectivityRadius: 1,
      maxNontrivEigAbs: maxEig,
      spectralGap: (24 - maxEig) / 24,
    },
  }
}

export interface KikuchiCvmReport {
  readonly nSq: number
  readonly mobiusSq: number
  readonly mobiusEdge: number
  readonly mobiusVertex: number
  readonly isingBetaU: number
  readonly isingBetaCvm: number
  readonly potts3BetaU: number
  readonly potts3BetaBetheSpinodal: number
  readonly potts3BetaCvm: number
  readonly potts3SpinodalShift: number
}

function cvmIsingSchur(beta: number, z: number, nSq: number): number {
  const cSq = nSq
  const cE = 0.5 * z - 4 * nSq
  const cV = 1 + 4 * nSq - z
  if (nSq === 0) {
    const c1 = Math.tanh(beta)
    return cV + (2 * cE) / (1 + c1)
  }
  const orbits: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
    [2, 4, 2, 1, 4, 4],
    [8, 0, 0, -1, 2, -2],
    [4, 0, -2, 1, 0, 0],
    [2, -4, 2, 1, 0, 0],
  ]
  let z0 = 0
  let s1 = 0
  let s2 = 0
  let s4 = 0
  for (const [mult, e1, e2, e4] of orbits) {
    const w = mult * Math.exp(beta * e1)
    z0 += w
    s1 += w * e1 * 0.25
    s2 += w * e2 * 0.5
    s4 += w * e4
  }
  let c1 = s1 / z0
  let c2 = s2 / z0
  let c4 = s4 / z0

  for (let it = 0; it < 60; it++) {
    const p = [0, 0, 0, 0]
    for (let i = 0; i < 4; i++) {
      const [, e1, e2, e4] = orbits[i]!
      p[i] = (1 + c1 * e1 + c2 * e2 + c4 * e4) / 16
    }
    const g = [-0.5 * z * beta + 0.5 * cE * Math.log((1 + c1) / (1 - c1)), 0, 0]
    for (let i = 0; i < 4; i++) {
      const [mult, e1, e2, e4] = orbits[i]!
      const lp = Math.log(p[i]!)
      g[0] = g[0]! + (cSq / 16) * mult * e1 * lp
      g[1] = g[1]! + (cSq / 16) * mult * e2 * lp
      g[2] = g[2]! + (cSq / 16) * mult * e4 * lp
    }
    if (Math.hypot(g[0]!, g[1]!, g[2]!) < 1e-14) break
    const jm: number[][] = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    for (let i = 0; i < 4; i++) {
      const [mult, e1, e2, e4] = orbits[i]!
      const v = [e1, e2, e4]
      const w = ((cSq / 256) * mult) / p[i]!
      for (let a = 0; a < 3; a++) {
        for (let b = 0; b < 3; b++) {
          jm[a]![b] = jm[a]![b]! + w * v[a]! * v[b]!
        }
      }
    }
    jm[0]![0] = jm[0]![0]! + cE / (1 - c1 * c1)
    const j00 = jm[0]![0]!
    const j01 = jm[0]![1]!
    const j02 = jm[0]![2]!
    const j10 = jm[1]![0]!
    const j11 = jm[1]![1]!
    const j12 = jm[1]![2]!
    const j20 = jm[2]![0]!
    const j21 = jm[2]![1]!
    const j22 = jm[2]![2]!
    const det =
      j00 * (j11 * j22 - j12 * j21) -
      j01 * (j10 * j22 - j12 * j20) +
      j02 * (j10 * j21 - j11 * j20)
    const inv00 = (j11 * j22 - j12 * j21) / det
    const inv01 = (j02 * j21 - j01 * j22) / det
    const inv02 = (j01 * j12 - j02 * j11) / det
    const inv10 = (j12 * j20 - j10 * j22) / det
    const inv11 = (j00 * j22 - j02 * j20) / det
    const inv12 = (j02 * j10 - j00 * j12) / det
    const inv20 = (j10 * j21 - j11 * j20) / det
    const inv21 = (j01 * j20 - j00 * j21) / det
    const inv22 = (j00 * j11 - j01 * j10) / det
    const d0 = inv00 * g[0]! + inv01 * g[1]! + inv02 * g[2]!
    const d1 = inv10 * g[0]! + inv11 * g[1]! + inv12 * g[2]!
    const d2 = inv20 * g[0]! + inv21 * g[1]! + inv22 * g[2]!
    let step = 1
    while (step > 1e-6) {
      const nc1 = c1 - step * d0
      const nc2 = c2 - step * d1
      const nc4 = c4 - step * d2
      let ok = Math.abs(nc1) < 1
      if (ok) {
        for (const [, e1, e2, e4] of orbits) {
          if (1 + nc1 * e1 + nc2 * e2 + nc4 * e4 <= 1e-12) {
            ok = false
            break
          }
        }
      }
      if (ok) {
        c1 = nc1
        c2 = nc2
        c4 = nc4
        break
      }
      step *= 0.5
    }
  }

  let hMm = cV + (2 * cE) / (1 + c1)
  let hMt = 0
  let hTt = 0
  for (let i = 0; i < 4; i++) {
    const [mult, e1, e2, e4, m1, m3] = orbits[i]!
    const pi = (1 + c1 * e1 + c2 * e2 + c4 * e4) / 16
    const w = ((cSq / 256) * mult) / pi
    hMm += w * m1 * m1
    hMt += w * m1 * m3
    hTt += w * m3 * m3
  }
  return nSq > 0 ? hMm - (hMt * hMt) / hTt : hMm
}

function cvmPotts3Schur(beta: number, z: number, nSq: number): number {
  const cSq = nSq
  const cE = 0.5 * z - 4 * nSq
  const cV = 1 + 4 * nSq - z
  const configs: Array<readonly [number, number, number]> = []
  for (let s0 = 0; s0 < 3; s0++) {
    for (let s1 = 0; s1 < 3; s1++) {
      for (let s2 = 0; s2 < 3; s2++) {
        for (let s3 = 0; s3 < 3; s3++) {
          const s = [s0, s1, s2, s3]
          let ne = 0
          let e0 = 0
          let e12 = 0
          let v0 = 0
          for (let i = 0; i < 4; i++) {
            if (s[i] === 0) v0++
            const a = s[i]!
            const b = s[(i + 1) % 4]!
            if (a === b) {
              ne++
              if (a === 0) e0++
              else e12++
            }
          }
          configs.push([ne, v0 * 0.25 - 1 / 3, e0 * 0.25 - 0.5 * (e12 * 0.25)])
        }
      }
    }
  }
  const sqU = (k: number): number => {
    let zS = 0
    let num = 0
    for (const [ne] of configs) {
      const w = Math.exp(k * ne)
      zS += w
      num += w * (ne * 0.25)
    }
    return num / zS
  }
  let kEff = beta
  let u = 0
  if (nSq === 0) {
    const eb = Math.exp(beta)
    u = eb / (eb + 2)
  } else {
    let lo = 0
    let hi = Math.min(beta * 3, 0.45)
    for (let it = 0; it < 80; it++) {
      const mid = 0.5 * (lo + hi)
      const uMid = sqU(mid)
      const fVal = 4 * cSq * mid + cE * Math.log((2 * uMid) / (1 - uMid)) - 0.5 * z * beta
      if (fVal < 0) lo = mid
      else hi = mid
    }
    kEff = 0.5 * (lo + hi)
    u = sqU(kEff)
  }
  let e11 = 0
  let e12 = 0
  let e22 = 0
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const p = a === b ? u / 3 : (1 - u) / 6
      const f1 = ((a === 0 ? 1 : 0) + (b === 0 ? 1 : 0)) * 0.5 - 1 / 3
      const f2 =
        (a === 0 && b === 0 ? 1 : 0) -
        0.5 * ((a === 1 && b === 1 ? 1 : 0) + (a === 2 && b === 2 ? 1 : 0))
      e11 += p * f1 * f1
      e12 += p * f1 * f2
      e22 += p * f2 * f2
    }
  }
  const detE = e11 * e22 - e12 * e12
  const ie00 = e22 / detE
  const ie01 = -e12 / detE
  const ie11 = e11 / detE
  if (nSq === 0) {
    const h00 = cE * ie00 + cV * 4.5
    const h01 = cE * ie01
    const h11 = cE * ie11
    return h00 - (h01 * h01) / h11
  }
  let zSum = 0
  let s11 = 0
  let s12 = 0
  let s22 = 0
  for (const [ne, f1, f2] of configs) {
    const w = Math.exp(kEff * ne)
    zSum += w
    s11 += w * f1 * f1
    s12 += w * f1 * f2
    s22 += w * f2 * f2
  }
  const c11 = s11 / zSum
  const c12 = s12 / zSum
  const c22 = s22 / zSum
  const detSq = c11 * c22 - c12 * c12
  const h00 = cSq * (c22 / detSq) + cE * ie00 + cV * 4.5
  const h01 = cSq * (-c12 / detSq) + cE * ie01
  const h11 = cSq * (c11 / detSq) + cE * ie11
  return h00 - (h01 * h01) / h11
}

export function solveKikuchiCvm3434(nSq = 24): KikuchiCvmReport {
  let lo = 0.04
  let hi = 0.05
  for (let it = 0; it < 70; it++) {
    const mid = 0.5 * (lo + hi)
    if (cvmIsingSchur(mid, 24, nSq) > 0) lo = mid
    else hi = mid
  }
  const isingBetaCvm = 0.5 * (lo + hi)

  let plo = 0.11
  let phi = 0.14
  for (let it = 0; it < 70; it++) {
    const mid = 0.5 * (plo + phi)
    if (cvmPotts3Schur(mid, 24, nSq) > 0) plo = mid
    else phi = mid
  }
  const potts3BetaCvm = 0.5 * (plo + phi)

  const potts3BetaBetheSpinodal = Math.log(25 / 22)
  let ulo = 0.05
  let uhi = potts3BetaBetheSpinodal
  for (let it = 0; it < 80; it++) {
    const mid = 0.5 * (ulo + uhi)
    const w = Math.exp(mid)
    let r = 100
    for (let k = 0; k < 300; k++) {
      const nr = ((w * r + 2) / (r + w + 1)) ** 23
      if (Math.abs(nr - r) < 1e-13) {
        r = nr
        break
      }
      r = nr
    }
    if (r > 1 + 1e-6) uhi = mid
    else ulo = mid
  }
  return {
    nSq,
    mobiusSq: nSq,
    mobiusEdge: 12 - 4 * nSq,
    mobiusVertex: 1 - 24 + 4 * nSq,
    isingBetaU: Math.atanh(1 / 23),
    isingBetaCvm,
    potts3BetaU: 0.5 * (ulo + uhi),
    potts3BetaBetheSpinodal,
    potts3BetaCvm,
    potts3SpinodalShift: potts3BetaCvm - potts3BetaBetheSpinodal,
  }
}

export interface McPoint {
  readonly beta: number
  readonly meanAbsM: number
  readonly errAbsM: number
  readonly susceptibility: number
  readonly errSusceptibility: number
  readonly binderU4: number
  readonly errBinderU4: number
  readonly antipodeCorr: number
  readonly errAntipodeCorr: number
  readonly tauInt: number
  readonly nEff: number
  readonly hotMeanAbsM: number
  readonly coldMeanAbsM: number
  readonly hotColdSigma: number
}

function meanAndSem(vals: readonly number[]): readonly [number, number] {
  const k = vals.length
  if (k === 0) return [0, 0]
  let mu = 0
  for (const v of vals) mu += v
  mu /= k
  if (k < 2) return [mu, 0]
  let varSum = 0
  for (const v of vals) varSum += (v - mu) * (v - mu)
  return [mu, Math.sqrt(varSum / (k - 1) / k)]
}

function madrasSokalTauInt(seriesByChain: readonly (readonly number[])[]): number {
  const kChains = seriesByChain.length
  if (kChains === 0) return 0.5
  const l = seriesByChain[0]!.length
  if (l < 4) return 0.5
  let c0 = 0
  const means: number[] = []
  for (let ci = 0; ci < kChains; ci++) {
    const s = seriesByChain[ci]!
    let mu = 0
    for (let t = 0; t < l; t++) mu += s[t]!
    mu /= l
    means.push(mu)
    let v = 0
    for (let t = 0; t < l; t++) {
      const d = s[t]! - mu
      v += d * d
    }
    c0 += v / l
  }
  c0 /= kChains
  if (c0 <= 1e-18) return 0.5
  const maxLag = Math.floor(l / 2)
  let tau = 0.5
  for (let lag = 1; lag <= maxLag; lag++) {
    let ck = 0
    for (let ci = 0; ci < kChains; ci++) {
      const s = seriesByChain[ci]!
      const mu = means[ci]!
      let sum = 0
      for (let t = 0; t < l - lag; t++) {
        sum += (s[t]! - mu) * (s[t + lag]! - mu)
      }
      ck += sum / l
    }
    ck /= kChains
    const rho = ck / c0
    if (rho <= 0) break
    tau += rho
    if (lag >= 5 * tau) break
  }
  return Math.max(0.5, tau)
}

export function runMcSweep(
  graph: SpinGraph,
  qStates: number,
  betas: readonly number[],
  nChains: number,
  thermSweeps: number,
  measSweeps: number,
  wolffPerSweep: number,
  metroStride: number,
  streamBase: bigint,
): McPoint[] {
  const n = graph.nSites
  const nbFlat = graph.nbFlat
  const antipode = graph.antipode
  const spins = new Uint8Array(n)
  const stack = new Int32Array(n)
  const inCl = new Uint32Array(n)
  let clStamp = 0
  const isingExp = new Float64Array(49)
  const pottsExp = new Float64Array(25)
  const pottsW: ReadonlyArray<Int8Array> = Array.from({ length: 9 }, (_, idx) => {
    const o = Math.floor(idx / 3)
    const p = idx % 3
    const arr = new Int8Array(3)
    arr[o] = 1
    arr[p] = -1
    return arr
  })
  const pottsProp = new Uint8Array([1, 2, 2, 0, 0, 1])
  const SQRT3_HALF = 0.8660254037844386
  const points: McPoint[] = []

  for (let bi = 0; bi < betas.length; bi++) {
    const beta = betas[bi]!
    const pAdd = qStates === 2 ? 1 - Math.exp(-2 * beta) : 1 - Math.exp(-beta)
    for (let de = 1; de <= 48; de++) isingExp[de] = Math.exp(-beta * de)
    for (let de = 1; de <= 24; de++) pottsExp[de] = Math.exp(-beta * de)

    const chM: number[] = []
    const chChi: number[] = []
    const chU4: number[] = []
    const chCorr: number[] = []
    const seriesByChain: number[][] = []

    for (let ch = 0; ch < nChains; ch++) {
      const rng = DetRng.fromStream(BASE_SEED, streamBase + BigInt(bi) * 41n + BigInt(ch) * 7n)
      if (ch % 2 === 0) {
        for (let u = 0; u < n; u++) spins[u] = rng.nextUsize(qStates)
      } else {
        spins.fill(0)
      }
      const total = thermSweeps + measSweeps
      let m1Sum = 0
      let m2Sum = 0
      let m4Sum = 0
      let corrSum = 0
      const mSeries: number[] = []

      for (let sw = 0; sw < total; sw++) {
        if (sw % metroStride === 0) {
          if (qStates === 2) {
            for (let u = 0; u < n; u++) {
              const spU = spins[u]!
              const su = 1 - (spU << 1)
              const o = u * 24
              const ones =
                spins[nbFlat[o]!]! + spins[nbFlat[o + 1]!]! + spins[nbFlat[o + 2]!]! + spins[nbFlat[o + 3]!]! +
                spins[nbFlat[o + 4]!]! + spins[nbFlat[o + 5]!]! + spins[nbFlat[o + 6]!]! + spins[nbFlat[o + 7]!]! +
                spins[nbFlat[o + 8]!]! + spins[nbFlat[o + 9]!]! + spins[nbFlat[o + 10]!]! + spins[nbFlat[o + 11]!]! +
                spins[nbFlat[o + 12]!]! + spins[nbFlat[o + 13]!]! + spins[nbFlat[o + 14]!]! + spins[nbFlat[o + 15]!]! +
                spins[nbFlat[o + 16]!]! + spins[nbFlat[o + 17]!]! + spins[nbFlat[o + 18]!]! + spins[nbFlat[o + 19]!]! +
                spins[nbFlat[o + 20]!]! + spins[nbFlat[o + 21]!]! + spins[nbFlat[o + 22]!]! + spins[nbFlat[o + 23]!]!
              const nbSum = 24 - (ones << 1)
              const de = 2 * su * nbSum
              if (de <= 0 || rng.nextUnit() < isingExp[de]!) spins[u] = spU ^ 1
            }
          } else {
            for (let u = 0; u < n; u++) {
              const oldS = spins[u]!
              const propS = pottsProp[(oldS << 1) | rng.nextUsize(2)]!
              const w = pottsW[oldS * 3 + propS]!
              const o = u * 24
              const de =
                w[spins[nbFlat[o]!]!]! + w[spins[nbFlat[o + 1]!]!]! + w[spins[nbFlat[o + 2]!]!]! + w[spins[nbFlat[o + 3]!]!]! +
                w[spins[nbFlat[o + 4]!]!]! + w[spins[nbFlat[o + 5]!]!]! + w[spins[nbFlat[o + 6]!]!]! + w[spins[nbFlat[o + 7]!]!]! +
                w[spins[nbFlat[o + 8]!]!]! + w[spins[nbFlat[o + 9]!]!]! + w[spins[nbFlat[o + 10]!]!]! + w[spins[nbFlat[o + 11]!]!]! +
                w[spins[nbFlat[o + 12]!]!]! + w[spins[nbFlat[o + 13]!]!]! + w[spins[nbFlat[o + 14]!]!]! + w[spins[nbFlat[o + 15]!]!]! +
                w[spins[nbFlat[o + 16]!]!]! + w[spins[nbFlat[o + 17]!]!]! + w[spins[nbFlat[o + 18]!]!]! + w[spins[nbFlat[o + 19]!]!]! +
                w[spins[nbFlat[o + 20]!]!]! + w[spins[nbFlat[o + 21]!]!]! + w[spins[nbFlat[o + 22]!]!]! + w[spins[nbFlat[o + 23]!]!]!
              if (de <= 0 || rng.nextUnit() < pottsExp[de]!) spins[u] = propS
            }
          }
        }
        for (let wStep = 0; wStep < wolffPerSweep; wStep++) {
          const seed = rng.nextUsize(n)
          const oldS = spins[seed]!
          const newS = qStates === 2 ? oldS ^ 1 : pottsProp[(oldS << 1) | rng.nextUsize(2)]!
          clStamp = (clStamp + 1) >>> 0
          const stamp = clStamp
          let sp = 0
          inCl[seed] = stamp
          spins[seed] = newS
          stack[sp++] = seed
          while (sp > 0) {
            const u = stack[--sp]!
            const off = u * 24
            const end = off + 24
            for (let a = off; a < end; a++) {
              const v = nbFlat[a]!
              if (inCl[v]! !== stamp && spins[v]! === oldS && rng.nextUnit() < pAdd) {
                inCl[v] = stamp
                spins[v] = newS
                stack[sp++] = v
              }
            }
          }
        }
        if (sw >= thermSweeps) {
          let absM = 0
          let ac = 0
          if (qStates === 2) {
            let mag = 0
            let corr = 0
            for (let u = 0; u < n; u++) {
              const su = spins[u]! === 0 ? 1 : -1
              const sa = spins[antipode[u]!]! === 0 ? 1 : -1
              mag += su
              corr += su * sa
            }
            absM = Math.abs(mag) / n
            ac = corr / n
          } else {
            let c0 = 0
            let c1 = 0
            let c2 = 0
            let same = 0
            for (let u = 0; u < n; u++) {
              const su = spins[u]!
              if (su === 0) c0++
              else if (su === 1) c1++
              else c2++
              if (su === spins[antipode[u]!]!) same++
            }
            const re = c0 - 0.5 * (c1 + c2)
            const im = SQRT3_HALF * (c1 - c2)
            absM = Math.hypot(re, im) / n
            ac = 1.5 * (same / n) - 0.5
          }
          mSeries.push(absM)
          m1Sum += absM
          m2Sum += absM * absM
          m4Sum += absM * absM * absM * absM
          corrSum += ac
        }
      }
      const m1 = m1Sum / measSweeps
      const m2 = m2Sum / measSweeps
      const m4 = m4Sum / measSweeps
      const chi = n * Math.max(0, m2 - m1 * m1)
      const u4 =
        qStates === 2
          ? m2 > 1e-18
            ? 1 - m4 / (3 * m2 * m2)
            : 0
          : m2 > 1e-18
            ? 1 - m4 / (2 * m2 * m2)
            : 0
      chM.push(m1)
      chChi.push(chi)
      chU4.push(u4)
      chCorr.push(corrSum / measSweeps)
      seriesByChain.push(mSeries)
    }

    const [meanAbsM, errAbsM] = meanAndSem(chM)
    const [susceptibility, errSusceptibility] = meanAndSem(chChi)
    const [binderU4, errBinderU4] = meanAndSem(chU4)
    const [antipodeCorr, errAntipodeCorr] = meanAndSem(chCorr)
    const tauInt = madrasSokalTauInt(seriesByChain)
    const nEff = (nChains * measSweeps) / (2 * tauInt)
    const hotVals: number[] = []
    const coldVals: number[] = []
    for (let i = 0; i < chM.length; i++) {
      if (i % 2 === 0) hotVals.push(chM[i]!)
      else coldVals.push(chM[i]!)
    }
    const [hotMeanAbsM, hotSem] = meanAndSem(hotVals)
    const [coldMeanAbsM, coldSem] = meanAndSem(coldVals)
    const hcErr = Math.hypot(hotSem, coldSem)
    const hotColdSigma = hcErr > 1e-12 ? Math.abs(coldMeanAbsM - hotMeanAbsM) / hcErr : 0
    points.push({
      beta,
      meanAbsM,
      errAbsM,
      susceptibility,
      errSusceptibility,
      binderU4,
      errBinderU4,
      antipodeCorr,
      errAntipodeCorr,
      tauInt,
      nEff,
      hotMeanAbsM,
      coldMeanAbsM,
      hotColdSigma,
    })
  }
  return points
}

function peakChi(pts: readonly McPoint[]): readonly [number, number] {
  let bestB = pts[0]!.beta
  let bestC = -1
  for (const pt of pts) {
    if (pt.susceptibility > bestC) {
      bestC = pt.susceptibility
      bestB = pt.beta
    }
  }
  return [bestB, bestC]
}

export interface ExpanderQldpcNonAbelianSuite {
  readonly mode: 'smoke' | 'full'
  readonly expanderTower: ExpanderTowerReport
  readonly singleShot4D: SingleShot4DReport
  readonly nonAbelianQuotients: {
    readonly g16384: G16384Report
    readonly o5Mod5Witness: O5Mod5Report
    readonly m512AbelianControl: M512ControlReport
  }
  readonly kikuchiCvm3434: KikuchiCvmReport
  readonly monteCarlo: {
    readonly chains: number
    readonly isingThermSweeps: number
    readonly isingMeasSweeps: number
    readonly pottsThermSweeps: number
    readonly pottsMeasSweeps: number
    readonly wolffPerSweep: number
    readonly metroStride: number
    readonly m16384Ising: readonly McPoint[]
    readonly m512Ising: readonly McPoint[]
    readonly m16384Potts3: readonly McPoint[]
    readonly m512Potts3: readonly McPoint[]
    readonly m16384IsingPeakBeta: number
    readonly m16384IsingPeakChi: number
    readonly m512IsingPeakBeta: number
    readonly m512IsingPeakChi: number
    readonly m16384Potts3PeakBeta: number
    readonly m16384Potts3PeakChi: number
    readonly m512Potts3PeakBeta: number
    readonly m512Potts3PeakChi: number
    readonly isingBinderShiftAt0445: number
    readonly potts3BinderShiftAt122: number
  }
}

export function runExpanderQldpcAndNonAbelianSuite(smoke = false): ExpanderQldpcNonAbelianSuite {
  const expanderTower = runPart1aExpanderTower(smoke)
  const singleShot4D = runPart1bSingleShot(smoke)
  const { graph: g16384Graph, report: g16384 } = buildAndVerifyG16384()
  const o5Mod5Witness = verifyO5ModP(5)
  const { graph: m512Graph, report: m512AbelianControl } = buildM512Control()
  const kikuchiCvm3434 = solveKikuchiCvm3434(24)

  const chains = 4
  const isingThermSweeps = smoke ? 12 : 16
  const isingMeasSweeps = smoke ? 12 : 20
  const pottsThermSweeps = smoke ? 16 : 24
  const pottsMeasSweeps = smoke ? 12 : 20
  const wolffPerSweep = 1
  const metroStride = 1

  const isingBetas = [0.036, 0.042, 0.0435, 0.0445, 0.052]
  const pottsBetas = [0.105, 0.118, 0.122, 0.128, 0.145]

  const m16384Ising = runMcSweep(
    g16384Graph, 2, isingBetas, chains, isingThermSweeps, isingMeasSweeps, wolffPerSweep, metroStride, 10000n,
  )
  const m512Ising = runMcSweep(
    m512Graph, 2, isingBetas, chains, isingThermSweeps, isingMeasSweeps, wolffPerSweep, metroStride, 20000n,
  )
  const m16384Potts3 = runMcSweep(
    g16384Graph, 3, pottsBetas, chains, pottsThermSweeps, pottsMeasSweeps, wolffPerSweep, metroStride, 30000n,
  )
  const m512Potts3 = runMcSweep(
    m512Graph, 3, pottsBetas, chains, pottsThermSweeps, pottsMeasSweeps, wolffPerSweep, metroStride, 40000n,
  )

  const [m16384IsingPeakBeta, m16384IsingPeakChi] = peakChi(m16384Ising)
  const [m512IsingPeakBeta, m512IsingPeakChi] = peakChi(m512Ising)
  const [m16384Potts3PeakBeta, m16384Potts3PeakChi] = peakChi(m16384Potts3)
  const [m512Potts3PeakBeta, m512Potts3PeakChi] = peakChi(m512Potts3)

  return {
    mode: smoke ? 'smoke' : 'full',
    expanderTower,
    singleShot4D,
    nonAbelianQuotients: {
      g16384,
      o5Mod5Witness,
      m512AbelianControl,
    },
    kikuchiCvm3434,
    monteCarlo: {
      chains,
      isingThermSweeps,
      isingMeasSweeps,
      pottsThermSweeps,
      pottsMeasSweeps,
      wolffPerSweep,
      metroStride,
      m16384Ising,
      m512Ising,
      m16384Potts3,
      m512Potts3,
      m16384IsingPeakBeta,
      m16384IsingPeakChi,
      m512IsingPeakBeta,
      m512IsingPeakChi,
      m16384Potts3PeakBeta,
      m16384Potts3PeakChi,
      m512Potts3PeakBeta,
      m512Potts3PeakChi,
      isingBinderShiftAt0445: m16384Ising[3]!.binderU4 - m512Ising[3]!.binderU4,
      potts3BinderShiftAt122: m16384Potts3[2]!.binderU4 - m512Potts3[2]!.binderU4,
    },
  }
}
