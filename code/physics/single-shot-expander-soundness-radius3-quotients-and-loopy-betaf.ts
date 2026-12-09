/**
 * Single-Shot 4D Expander Soundness, Radius-3 `{3,4,3,4}` Quotients, and Loopy `beta_f` Pinch.
 *
 * Bit-for-bit parity TypeScript engine mirroring
 * `code/compute/physics/singleshot-radius3-loopy-rust/src/main.rs` with zero external dependencies
 * and deterministic SplitMix64 streams (zero `Math.random`).
 */

// =================================================================================================
// 1. DETERMINISTIC SPLITMIX64 PRNG
// =================================================================================================

const MASK64 = 0xffffffffffffffffn
const BASE_SEED = 0x5649424532323030n // "VIBE2200"
const GOLDEN64 = 0x9e3779b97f4a7c15n
const STREAM_OFFSET64 = 0x517cc1b727220a95n
const MIX_MUL1 = 0xbf58476d1ce4e5b9n
const MIX_MUL2 = 0x94d049bb133111ebn
const INV_2POW53 = 1 / 9007199254740992

function mix64(zIn: bigint): bigint {
  let z = zIn & MASK64
  z = ((z ^ (z >> 30n)) * MIX_MUL1) & MASK64
  z = ((z ^ (z >> 27n)) * MIX_MUL2) & MASK64
  return (z ^ (z >> 31n)) & MASK64
}

export class DetRng {
  private state: bigint

  constructor(seed: bigint, stream: bigint) {
    const inner = mix64(((((stream + 1n) * GOLDEN64) & MASK64) + STREAM_OFFSET64) & MASK64)
    this.state = mix64((seed ^ inner) & MASK64)
  }

  nextU64(): bigint {
    this.state = (this.state + GOLDEN64) & MASK64
    return mix64(this.state)
  }

  nextUnit(): number {
    return Number(this.nextU64() >> 11n) * INV_2POW53
  }

  nextTritNz(): number {
    return Number((this.nextU64() % 2n) + 1n)
  }

  nextUsize(bound: number): number {
    return Number(this.nextU64() % BigInt(bound))
  }
}

export function wilson95Ci(k: number, n: number): [number, number] {
  if (n === 0) return [0, 1]
  const z = 1.959963984540054
  const phat = k / n
  const z2 = z * z
  const denom = 1 + z2 / n
  const center = (phat + z2 / (2 * n)) / denom
  const half = (z / denom) * Math.sqrt((phat * (1 - phat)) / n + z2 / (4 * n * n))
  return [Math.max(0, center - half), Math.min(1, center + half)]
}

// =================================================================================================
// 2. PART 1: ASYMPTOTIC SINGLE-SHOT SOUNDNESS ON X^{17, q} & LIVE 3-RUNG 4D HOMOLOGICAL PRODUCT
// =================================================================================================

function gf27Add(a: number, b: number): number {
  const a0 = a % 3
  const a1 = Math.floor(a / 3) % 3
  const a2 = Math.floor(a / 9) % 3
  const b0 = b % 3
  const b1 = Math.floor(b / 3) % 3
  const b2 = Math.floor(b / 9) % 3
  return ((a0 + b0) % 3) + 3 * ((a1 + b1) % 3) + 9 * ((a2 + b2) % 3)
}

function gf27Mul(a: number, b: number): number {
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

function gf27TritWt(a: number): number {
  return (a % 3 !== 0 ? 1 : 0) + (Math.floor(a / 3) % 3 !== 0 ? 1 : 0) + (Math.floor(a / 9) % 3 !== 0 ? 1 : 0)
}

function buildRs18109Hloc(corruptDupCol = false): number[][] {
  const h: number[][] = Array.from({ length: 8 }, () => new Array<number>(18).fill(0))
  for (let j = 0; j < 18; j++) {
    const evalPt = corruptDupCol && j === 1 ? 0 : j
    let p = 1
    for (let r = 0; r < 8; r++) {
      h[r]![j] = p
      p = gf27Mul(p, evalPt)
    }
  }
  return h
}

function invMod(a: number, q: number): number {
  const aa = ((a % q) + q) % q
  for (let x = 1; x < q; x++) {
    if ((aa * x) % q === 1) return x
  }
  throw new Error(`No inverse for ${a} mod ${q}`)
}

function normPgl2(m: [number, number, number, number], q: number): [number, number, number, number] {
  const lead = m.find((v) => v !== 0)
  if (lead === undefined) throw new Error('Zero PGL2 matrix')
  const iv = invMod(lead, q)
  return [(m[0] * iv) % q, (m[1] * iv) % q, (m[2] * iv) % q, (m[3] * iv) % q]
}

function mulPgl2(
  a: [number, number, number, number],
  b: [number, number, number, number],
  q: number,
): [number, number, number, number] {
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

export function buildLps17Graph(q: number): number[][] {
  const s18: Array<[number, number, number, number]> = []
  for (const a0 of [1, 3, 5]) {
    for (const a1 of [-4, -2, 0, 2, 4]) {
      for (const a2 of [-4, -2, 0, 2, 4]) {
        for (const a3 of [-4, -2, 0, 2, 4]) {
          if (a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3 === 17) {
            s18.push([a0, a1, a2, a3])
          }
        }
      }
    }
  }
  let xSol = 0
  let ySol = 0
  outer: for (let a = 0; a < q; a++) {
    for (let b = 0; b < q; b++) {
      if ((a * a + b * b + 1) % q === 0) {
        xSol = a
        ySol = b
        break outer
      }
    }
  }
  const mod = (x: number) => ((x % q) + q) % q
  const gens = s18.map(([a0, a1, a2, a3]) =>
    normPgl2(
      [
        mod(a0 + xSol * a1 + ySol * a3),
        mod(a2 + ySol * a1 - xSol * a3),
        mod(-a2 + ySol * a1 - xSol * a3),
        mod(a0 - xSol * a1 - ySol * a3),
      ],
      q,
    ),
  )
  const keyOf = (m: [number, number, number, number]) => ((m[0] * q + m[1]) * q + m[2]) * q + m[3]
  const map = new Map<number, number>()
  const elems: Array<[number, number, number, number]> = [[1, 0, 0, 1]]
  map.set(keyOf([1, 0, 0, 1]), 0)
  const adj: number[][] = []
  for (let head = 0; head < elems.length; head++) {
    const cur = elems[head]!
    const row: number[] = []
    for (const g of gens) {
      const nxt = mulPgl2(cur, g, q)
      const k = keyOf(nxt)
      let id = map.get(k)
      if (id === undefined) {
        id = elems.length
        map.set(k, id)
        elems.push(nxt)
      }
      row.push(id)
    }
    adj.push(row)
  }
  return adj
}

export interface AnalyticalRung {
  primeQ: number
  isQr17ModQ: boolean
  nVertices: number
  mBaseTrits: number
  rBaseTrits: number
  kBaseTrits: number
  dClLower: number
  n4dTrits: string
  k4dTrits: string
  rate4d: number
  d4dLower: string
  cSsLinear: number
  cResLinear: number
}

export interface AnalyticalSoundnessTower {
  ramanujanCap: number
  alphaClPrimal: number
  radiusC0Primal: number
  alphaClDual: number
  rhoPerpDual: number
  cSsLinear: number
  cResLinear: number
  asymptoticRate4d: number
  rungs: AnalyticalRung[]
}

function isQrMod(a: number, q: number): boolean {
  let r = 1
  let base = a % q
  let exp = Math.floor((q - 1) / 2)
  while (exp > 0) {
    if ((exp & 1) === 1) r = (r * base) % q
    base = (base * base) % q
    exp >>= 1
  }
  return r === 1
}

export function buildAnalyticalSoundnessTower(corruptDelta0?: number): AnalyticalSoundnessTower {
  const delta0 = corruptDelta0 ?? 9.0
  const ramanujanCap = 2.0 * Math.sqrt(17.0)
  const alphaClPrimal = (delta0 - ramanujanCap) / (12.0 * (delta0 + ramanujanCap))
  const radiusC0Primal = (delta0 - ramanujanCap) / (6.0 * 18.0 * 18.0)
  const alphaClDual = (11.0 - ramanujanCap) / 48.0
  const rhoPerpDual = (11.0 - ramanujanCap) / 36.0
  const cSsLinear = 1.0 / (2.0 * alphaClPrimal)
  const cResLinear = 2.0 * cSsLinear
  const asymptoticRate4d = 81.0 / 2542833.0
  const deltaCl = (delta0 - ramanujanCap) / (6.0 * (18.0 - ramanujanCap))

  const primes = [5, 7, 13, 29, 37, 53, 101]
  const rungs: AnalyticalRung[] = []
  for (const q of primes) {
    const qr = isQrMod(17, q)
    const nV = qr ? (q * q * q - q) / 2 : q * q * q - q
    const mB = 27 * nV
    const rB = 24 * nV
    const kB = 3 * nV
    const dCl = Math.max(0, Math.ceil(mB * deltaCl))
    const mbBig = BigInt(mB)
    const rbBig = BigInt(rB)
    const kbBig = BigInt(kB)
    const n4d = mbBig ** 4n + 4n * mbBig ** 2n * rbBig ** 2n + rbBig ** 4n
    const k4d = kbBig ** 4n
    const rate4d = Number(k4d) / Number(n4d)
    const d4d = BigInt(dCl) * BigInt(dCl)
    rungs.push({
      primeQ: q,
      isQr17ModQ: qr,
      nVertices: nV,
      mBaseTrits: mB,
      rBaseTrits: rB,
      kBaseTrits: kB,
      dClLower: dCl,
      n4dTrits: n4d.toString(),
      k4dTrits: k4d.toString(),
      rate4d,
      d4dLower: d4d.toString(),
      cSsLinear,
      cResLinear,
    })
  }
  return {
    ramanujanCap,
    alphaClPrimal,
    radiusC0Primal,
    alphaClDual,
    rhoPerpDual,
    cSsLinear,
    cResLinear,
    asymptoticRate4d,
    rungs,
  }
}

export interface LiveCoboundaryRung {
  name: string
  primeQ: number
  nVertices: number
  mTrits: number
  samples: number
  minPrimalRatio: number
  meanPrimalRatio: number
  minDualRatio: number
  meanDualRatio: number
  beatsAnalyticFloors: boolean
}

export function runLiveLpsCoboundaryExpansion(
  smoke: boolean,
  alphaCl: number,
  alphaDual: number,
  corruptDupCol = false,
): LiveCoboundaryRung[] {
  const hloc = buildRs18109Hloc(corruptDupCol)
  const samples = smoke ? 24 : 48
  const specs: Array<[string, number, bigint]> = [
    ['lps_17_5', 5, 1101n],
    ['lps_17_7', 7, 1102n],
    ['lps_17_13', 13, 1103n],
  ]
  const out: LiveCoboundaryRung[] = []
  for (const [name, q, stream] of specs) {
    const adj = buildLps17Graph(q)
    const nV = adj.length
    const edgeMap = new Map<number, number>()
    const edges: Array<[number, number, number, number]> = []
    for (let u = 0; u < nV; u++) {
      for (let su = 0; su < 18; su++) {
        const v = adj[u]![su]!
        if (u < v) {
          const sv = adj[v]!.indexOf(u)
          const eid = edges.length
          edgeMap.set(u * nV + v, eid)
          edges.push([u, su, v, sv])
        }
      }
    }
    const nEdges = edges.length
    const mTrits = nEdges * 3
    const rng = new DetRng(BASE_SEED, stream)

    let minP = Infinity
    let sumP = 0
    const synBuf: Uint8Array[] = Array.from({ length: nV }, () => new Uint8Array(8))
    const touchedV: number[] = []
    for (let sIdx = 0; sIdx < samples; sIdx++) {
      const wtE = 1 + (sIdx % 12)
      const chosen: Array<[number, number]> = []
      const used = new Set<number>()
      let eTritWt = 0
      while (chosen.length < wtE) {
        const eid = rng.nextUsize(nEdges)
        if (!used.has(eid)) {
          used.add(eid)
          const val = rng.nextUsize(26) + 1
          eTritWt += gf27TritWt(val)
          chosen.push([eid, val])
        }
      }
      touchedV.length = 0
      for (const [eid, val] of chosen) {
        const [u, su, v, sv] = edges[eid]!
        const bu = synBuf[u]!
        const bv = synBuf[v]!
        let uZero = true
        for (let r = 0; r < 8; r++) if (bu[r] !== 0) { uZero = false; break }
        if (uZero) touchedV.push(u)
        let vZero = true
        for (let r = 0; r < 8; r++) if (bv[r] !== 0) { vZero = false; break }
        if (vZero) touchedV.push(v)
        for (let r = 0; r < 8; r++) {
          bu[r] = gf27Add(bu[r]!, gf27Mul(hloc[r]![su]!, val))
          bv[r] = gf27Add(bv[r]!, gf27Mul(hloc[r]![sv]!, val))
        }
      }
      let synTritWt = 0
      for (const u of touchedV) {
        const bu = synBuf[u]!
        for (let r = 0; r < 8; r++) {
          synTritWt += gf27TritWt(bu[r]!)
          bu[r] = 0
        }
      }
      const ratio = synTritWt / eTritWt
      if (ratio < minP) minP = ratio
      sumP += ratio
    }

    let minD = Infinity
    let sumD = 0
    const edgeAcc = new Uint8Array(nEdges)
    const touchedE: number[] = []
    for (let sIdx = 0; sIdx < samples; sIdx++) {
      const wtV = 1 + (sIdx % 6)
      const usedV = new Set<number>()
      let yTritWt = 0
      touchedE.length = 0
      while (usedV.size < wtV) {
        const u = rng.nextUsize(nV)
        if (usedV.has(u)) continue
        usedV.add(u)
        const yU = new Uint8Array(8)
        let nzCnt = 0
        for (let r = 0; r < 8; r++) {
          if (rng.nextUsize(3) === 0 || (r === 7 && nzCnt === 0)) {
            const val = rng.nextUsize(26) + 1
            yU[r] = val
            yTritWt += gf27TritWt(val)
            nzCnt++
          }
        }
        for (let slot = 0; slot < 18; slot++) {
          let contrib = 0
          for (let r = 0; r < 8; r++) {
            if (yU[r] !== 0) contrib = gf27Add(contrib, gf27Mul(hloc[r]![slot]!, yU[r]!))
          }
          if (contrib !== 0) {
            const v = adj[u]![slot]!
            const eid = edgeMap.get(u < v ? u * nV + v : v * nV + u)!
            if (edgeAcc[eid] === 0) touchedE.push(eid)
            edgeAcc[eid] = gf27Add(edgeAcc[eid]!, contrib)
          }
        }
      }
      let htyTritWt = 0
      for (const eid of touchedE) {
        htyTritWt += gf27TritWt(edgeAcc[eid]!)
        edgeAcc[eid] = 0
      }
      const ratio = htyTritWt / yTritWt
      if (ratio < minD) minD = ratio
      sumD += ratio
    }

    out.push({
      name,
      primeQ: q,
      nVertices: nV,
      mTrits,
      samples,
      minPrimalRatio: minP,
      meanPrimalRatio: sumP / samples,
      minDualRatio: minD,
      meanDualRatio: sumD / samples,
      beatsAnalyticFloors: minP > alphaCl && minD > alphaDual,
    })
  }
  return out
}

type SparseRow = Array<[number, number]>

export interface Code4DExact {
  name: string
  lengthL: number
  nData: number
  kLogical: number
  mZ: number
  rZ: number
  dSq: number
  hzRows: SparseRow[]
  hzCols: SparseRow[]
  mzRows: SparseRow[]
  mzCols: SparseRow[]
  lxRows: SparseRow[]
  metaZOrthViolations: number
}

export function buildExact4DRepProduct(name: string, l: number, corruptMetaSign = false): Code4DExact {
  const m = l
  const r = l - 1
  const hCols: SparseRow[] = Array.from({ length: m }, () => [])
  for (let i = 0; i < r; i++) {
    hCols[i]!.push([i, 1])
    hCols[i + 1]!.push([i, 2])
  }
  const b2 = m * m
  const b1 = 2 * m * r
  const b0 = r * r
  const d2bRows: SparseRow[] = Array.from({ length: b1 }, () => [])
  const d2bCols: SparseRow[] = Array.from({ length: b2 }, () => [])
  const push = (rs: SparseRow[], cs: SparseRow[], ri: number, ci: number, v: number) => {
    const vv = ((v % 3) + 3) % 3
    if (vv !== 0) {
      rs[ri]!.push([ci, vv])
      cs[ci]!.push([ri, vv])
    }
  }
  for (let a = 0; a < m; a++) {
    for (let b = 0; b < m; b++) {
      const col = a * m + b
      for (const [i, c] of hCols[b]!) push(d2bRows, d2bCols, a * r + i, col, c)
      for (const [j, c] of hCols[a]!) push(d2bRows, d2bCols, m * r + j * m + b, col, c)
    }
  }
  const d1bRows: SparseRow[] = Array.from({ length: b0 }, () => [])
  const d1bCols: SparseRow[] = Array.from({ length: b1 }, () => [])
  for (let a = 0; a < m; a++) {
    for (let i = 0; i < r; i++) {
      const col = a * r + i
      for (const [j, c] of hCols[a]!) push(d1bRows, d1bCols, j * r + i, col, c)
    }
  }
  for (let j = 0; j < r; j++) {
    for (let b = 0; b < m; b++) {
      const col = m * r + j * m + b
      for (const [i, c] of hCols[b]!) push(d1bRows, d1bCols, j * r + i, col, 3 - c)
    }
  }
  const off20 = 0
  const off11 = b2 * b2
  const off02 = off11 + b1 * b1
  const nData = off02 + b0 * b0
  const off10 = 0
  const off01 = b1 * b2
  const mZ = off01 + b0 * b1
  const rZ = b0 * b2
  const hzRows: SparseRow[] = Array.from({ length: mZ }, () => [])
  const hzCols: SparseRow[] = Array.from({ length: nData }, () => [])
  const mzRows: SparseRow[] = Array.from({ length: rZ }, () => [])
  const mzCols: SparseRow[] = Array.from({ length: mZ }, () => [])

  for (let x = 0; x < b2; x++) {
    for (const [x1, c] of d2bCols[x]!) {
      for (let y = 0; y < b2; y++) push(hzRows, hzCols, off10 + x1 * b2 + y, off20 + x * b2 + y, c)
    }
  }
  for (let x = 0; x < b1; x++) {
    for (const [x0, c] of d1bCols[x]!) {
      for (let y = 0; y < b1; y++) push(hzRows, hzCols, off01 + x0 * b1 + y, off11 + x * b1 + y, c)
    }
  }
  for (let y = 0; y < b1; y++) {
    for (const [y0, c] of d2bRows[y]!) {
      for (let x = 0; x < b1; x++) push(hzRows, hzCols, off10 + x * b2 + y0, off11 + x * b1 + y, 3 - c)
    }
  }
  for (let y = 0; y < b0; y++) {
    for (const [y1, c] of d1bRows[y]!) {
      for (let x = 0; x < b0; x++) push(hzRows, hzCols, off01 + x * b1 + y1, off02 + x * b0 + y, c)
    }
  }
  for (let x = 0; x < b1; x++) {
    for (const [x0, c] of d1bCols[x]!) {
      for (let y = 0; y < b2; y++) push(mzRows, mzCols, x0 * b2 + y, off10 + x * b2 + y, c)
    }
  }
  for (let y = 0; y < b1; y++) {
    for (const [y0, c] of d2bRows[y]!) {
      const signC = corruptMetaSign ? 3 - c : c
      for (let x = 0; x < b0; x++) push(mzRows, mzCols, x * b2 + y0, off01 + x * b1 + y, signC)
    }
  }

  let viol = 0
  for (let q = 0; q < nData; q++) {
    const acc = new Map<number, number>()
    for (const [z, c1] of hzCols[q]!) {
      for (const [a, c2] of mzCols[z]!) {
        acc.set(a, ((acc.get(a) ?? 0) + c1 * c2) % 3)
      }
    }
    for (const [, v] of acc) if (v !== 0) viol++
  }

  const lx: SparseRow = []
  for (let y = 0; y < b2; y++) lx.push([off20 + y, 1])

  return {
    name,
    lengthL: l,
    nData,
    kLogical: 1,
    mZ,
    rZ,
    dSq: l * l,
    hzRows,
    hzCols,
    mzRows,
    mzCols,
    lxRows: [lx],
    metaZOrthViolations: viol,
  }
}

function solveGf3MinWt(rows: number, cols: number, mat: Uint8Array[], rhs: Uint8Array): Uint8Array | null {
  const pivCols: number[] = []
  let row = 0
  for (let col = 0; col < cols && row < rows; col++) {
    let pr = -1
    for (let i = row; i < rows; i++) {
      if (mat[i]![col] !== 0) {
        pr = i
        break
      }
    }
    if (pr === -1) continue
    const tmp = mat[row]!
    mat[row] = mat[pr]!
    mat[pr] = tmp
    const rt = rhs[row]!
    rhs[row] = rhs[pr]!
    rhs[pr] = rt
    if (mat[row]![col] === 2) {
      for (let j = col; j < cols; j++) mat[row]![j] = (mat[row]![j]! * 2) % 3
      rhs[row] = (rhs[row]! * 2) % 3
    }
    for (let i = 0; i < rows; i++) {
      if (i === row) continue
      const f = mat[i]![col]!
      if (f === 0) continue
      for (let j = col; j < cols; j++) {
        const v = mat[row]![j]!
        if (v !== 0) mat[i]![j] = (mat[i]![j]! + 3 - ((f * v) % 3)) % 3
      }
      if (rhs[row] !== 0) rhs[i] = (rhs[i]! + 3 - ((f * rhs[row]!) % 3)) % 3
    }
    pivCols.push(col)
    row++
  }
  for (let i = row; i < rows; i++) if (rhs[i] !== 0) return null
  const isPiv = new Uint8Array(cols)
  for (const c of pivCols) isPiv[c] = 1
  const freeCols: number[] = []
  for (let c = 0; c < cols; c++) if (!isPiv[c]) freeCols.push(c)
  const best = new Uint8Array(cols)
  for (let pi = 0; pi < pivCols.length; pi++) best[pivCols[pi]!] = rhs[pi]!

  if (freeCols.length > 0 && freeCols.length <= 24) {
    let bestWt = 0
    for (let j = 0; j < cols; j++) if (best[j] !== 0) bestWt++
    const nullVecs: Uint8Array[] = freeCols.map((fc) => {
      const v = new Uint8Array(cols)
      v[fc] = 1
      for (let pi = 0; pi < pivCols.length; pi++) v[pivCols[pi]!] = (3 - mat[pi]![fc]!) % 3
      return v
    })
    for (let pass = 0; pass < 2; pass++) {
      let improved = false
      for (const nv of nullVecs) {
        for (let mult = 1; mult <= 2; mult++) {
          let wt = 0
          for (let j = 0; j < cols; j++) if ((best[j]! + mult * nv[j]!) % 3 !== 0) wt++
          if (wt < bestWt) {
            for (let j = 0; j < cols; j++) best[j] = (best[j]! + mult * nv[j]!) % 3
            bestWt = wt
            improved = true
            break
          }
        }
      }
      if (!improved) break
    }
  }
  return best
}

function decodeSmart(
  nRows: number,
  nCols: number,
  aRows: SparseRow[],
  aCols: SparseRow[],
  synIn: Uint8Array,
  xOut: Uint8Array,
  minGain: number,
  maxSteps: number,
): number {
  xOut.fill(0)
  const syn = synIn.slice()
  let synWt = 0
  const active: number[] = []
  for (let r = 0; r < nRows; r++) {
    if (syn[r] !== 0) {
      synWt++
      active.push(r)
    }
  }
  const seen = new Uint32Array(nCols)
  let stamp = 0
  const cand: number[] = []
  for (let st = 0; st < maxSteps && synWt > 0; st++) {
    stamp++
    cand.length = 0
    for (const r of active) {
      if (syn[r] === 0) continue
      for (const [c] of aRows[r]!) {
        if (seen[c] !== stamp) {
          seen[c] = stamp
          cand.push(c)
        }
      }
    }
    let bestC = -1
    let bestD = 0
    let bestG = 0
    let bestN = 0
    let bestDen = 1
    for (const c of cand) {
      const deg = aCols[c]!.length
      for (let delta = 1; delta <= 2; delta++) {
        let gain = 0
        for (const [r, coeff] of aCols[c]!) {
          const ov = syn[r]!
          const nv = (ov + 3 - ((coeff * delta) % 3)) % 3
          if (ov !== 0 && nv === 0) gain++
          else if (ov === 0 && nv !== 0) gain--
        }
        if (
          gain >= minGain &&
          (bestC === -1 || gain * bestDen > bestN * deg || (gain * bestDen === bestN * deg && gain > bestG))
        ) {
          bestC = c
          bestD = delta
          bestG = gain
          bestN = gain
          bestDen = deg
        }
      }
    }
    if (bestC === -1) break
    xOut[bestC] = (xOut[bestC]! + bestD) % 3
    for (const [r, coeff] of aCols[bestC]!) {
      const ov = syn[r]!
      const nv = (ov + 3 - ((coeff * bestD) % 3)) % 3
      syn[r] = nv
      if (ov !== 0 && nv === 0) synWt--
      else if (ov === 0 && nv !== 0) {
        synWt++
        active.push(r)
      }
    }
  }
  if (synWt === 0 || synWt > 320) return synWt

  for (let mode = 1; mode <= 2 && synWt > 0; mode++) {
    const colTouchesActive = new Uint8Array(nCols)
    if (mode === 2) {
      for (let r = 0; r < nRows; r++) {
        if (syn[r] !== 0) {
          for (const [c] of aRows[r]!) colTouchesActive[c] = 1
        }
      }
    }
    const vis = new Uint8Array(nRows)
    for (let seed = 0; seed < nRows && synWt > 0; seed++) {
      if (vis[seed] || syn[seed] === 0) continue
      const comp: number[] = [seed]
      vis[seed] = 1
      const cSet = new Map<number, number>()
      const cList: number[] = []
      const rSet = new Map<number, number>()
      const rList: number[] = []
      let h = 0
      while (h < comp.length && cList.length < 260) {
        const r = comp[h++]!
        if (!rSet.has(r)) {
          rSet.set(r, rList.length)
          rList.push(r)
        }
        for (const [c] of aRows[r]!) {
          if (!cSet.has(c)) {
            cSet.set(c, cList.length)
            cList.push(c)
          }
          for (const [r2] of aCols[c]!) {
            if (!rSet.has(r2)) {
              rSet.set(r2, rList.length)
              rList.push(r2)
            }
            if (syn[r2] !== 0 && !vis[r2]) {
              vis[r2] = 1
              comp.push(r2)
            } else if (mode === 2 && syn[r2] === 0) {
              for (const [c2] of aRows[r2]!) {
                if (!colTouchesActive[c2]) continue
                if (!cSet.has(c2)) {
                  cSet.set(c2, cList.length)
                  cList.push(c2)
                }
                for (const [r3] of aCols[c2]!) {
                  if (!rSet.has(r3)) {
                    rSet.set(r3, rList.length)
                    rList.push(r3)
                  }
                  if (syn[r3] !== 0 && !vis[r3]) {
                    vis[r3] = 1
                    comp.push(r3)
                  }
                }
              }
            }
          }
        }
      }
      for (const c of cList) {
        for (const [r] of aCols[c]!) {
          if (!rSet.has(r)) {
            rSet.set(r, rList.length)
            rList.push(r)
          }
        }
      }
      if (cList.length >= 260 || rList.length > 380) continue
      const mat = Array.from({ length: rList.length }, () => new Uint8Array(cList.length))
      const rhs = new Uint8Array(rList.length)
      for (let ri = 0; ri < rList.length; ri++) {
        const r = rList[ri]!
        rhs[ri] = syn[r]!
        for (const [c, coeff] of aRows[r]!) {
          const ci = cSet.get(c)
          if (ci !== undefined) mat[ri]![ci] = (mat[ri]![ci]! + coeff) % 3
        }
      }
      const sol = solveGf3MinWt(rList.length, cList.length, mat, rhs)
      if (sol) {
        for (let ci = 0; ci < cList.length; ci++) {
          const val = sol[ci]!
          if (val === 0) continue
          const c = cList[ci]!
          xOut[c] = (xOut[c]! + val) % 3
          for (const [r, coeff] of aCols[c]!) {
            const ov = syn[r]!
            const nv = (ov + 3 - ((coeff * val) % 3)) % 3
            syn[r] = nv
            if (ov !== 0 && nv === 0) synWt--
            else if (ov === 0 && nv !== 0) synWt++
          }
        }
      }
    }
  }
  if (synWt > 0) {
    const active2: number[] = []
    for (let r = 0; r < nRows; r++) if (syn[r] !== 0) active2.push(r)
    for (let st = 0; st < 64 && synWt > 0; st++) {
      stamp++
      cand.length = 0
      for (const r of active2) {
        if (syn[r] === 0) continue
        for (const [c] of aRows[r]!) {
          if (seen[c] !== stamp) {
            seen[c] = stamp
            cand.push(c)
          }
        }
      }
      let bestC = -1
      let bestD = 0
      let bestG = 0
      for (const c of cand) {
        for (let delta = 1; delta <= 2; delta++) {
          let gain = 0
          for (const [r, coeff] of aCols[c]!) {
            const ov = syn[r]!
            const nv = (ov + 3 - ((coeff * delta) % 3)) % 3
            if (ov !== 0 && nv === 0) gain++
            else if (ov === 0 && nv !== 0) gain--
          }
          if (gain > bestG) {
            bestC = c
            bestD = delta
            bestG = gain
          }
        }
      }
      if (bestC === -1) break
      xOut[bestC] = (xOut[bestC]! + bestD) % 3
      for (const [r, coeff] of aCols[bestC]!) {
        const ov = syn[r]!
        const nv = (ov + 3 - ((coeff * bestD) % 3)) % 3
        syn[r] = nv
        if (ov !== 0 && nv === 0) synWt--
        else if (ov === 0 && nv !== 0) {
          synWt++
          active2.push(r)
        }
      }
    }
  }
  return synWt
}

export interface SingleShotPoint {
  pNoise: number
  trials: number
  failures: number
  remFails: number
  logFails: number
  failRate: number
  wilsonLo: number
  wilsonHi: number
  meanResOverM: number
  maxResOverM: number
  meanRawMeasRate: number
  meanResMeasRate: number
  metaSynViolationRate: number
}

export interface SingleShotRung {
  name: string
  lengthL: number
  nData: number
  kLogical: number
  mZ: number
  rZ: number
  dSq: number
  metaZOrthViolations: number
  points: SingleShotPoint[]
}

export interface SingleShot4DReport {
  roundsT: number
  trialsPerPoint: number
  pGrid: number[]
  rungs: SingleShotRung[]
  noMetaControlL3P020: SingleShotPoint
  subThresholdCrossingP020: boolean
  superThresholdCrossingP075: boolean
  maxEmpiricalResOverMSubTh: number
}

export function evalSingleShotPoint(
  code: Code4DExact,
  pNoise: number,
  trials: number,
  roundsT: number,
  stream: bigint,
  disableMeta: boolean,
): SingleShotPoint {
  const rng = new DetRng(BASE_SEED, stream)
  let fails = 0
  let remF = 0
  let logF = 0
  let ratioSum = 0
  let ratioCnt = 0
  let maxRatio = 0
  let rawMeasSum = 0
  let resMeasSum = 0
  let metaViolRounds = 0

  const eData = new Uint8Array(code.nData)
  const sTrue = new Uint8Array(code.mZ)
  const mErr = new Uint8Array(code.mZ)
  const sNoisy = new Uint8Array(code.mZ)
  const mu = new Uint8Array(code.rZ)
  const mHat = new Uint8Array(code.mZ)
  const sRep = new Uint8Array(code.mZ)
  const eHat = new Uint8Array(code.nData)
  const sIdeal = new Uint8Array(code.mZ)
  const eIdeal = new Uint8Array(code.nData)

  for (let tr = 0; tr < trials; tr++) {
    eData.fill(0)
    for (let rd = 0; rd < roundsT; rd++) {
      for (let q = 0; q < code.nData; q++) {
        if (rng.nextUnit() < pNoise) eData[q] = (eData[q]! + rng.nextTritNz()) % 3
      }
      for (let z = 0; z < code.mZ; z++) {
        let acc = 0
        for (const [q, c] of code.hzRows[z]!) if (eData[q] !== 0) acc = (acc + c * eData[q]!) % 3
        sTrue[z] = acc
      }
      mErr.fill(0)
      let mWt = 0
      for (let z = 0; z < code.mZ; z++) {
        if (rng.nextUnit() < pNoise) {
          mErr[z] = rng.nextTritNz()
          mWt++
        }
        sNoisy[z] = (sTrue[z]! + mErr[z]!) % 3
      }
      rawMeasSum += mWt / code.mZ
      for (let a = 0; a < code.rZ; a++) {
        let acc = 0
        for (const [z, c] of code.mzRows[a]!) if (sNoisy[z] !== 0) acc = (acc + c * sNoisy[z]!) % 3
        mu[a] = acc
      }
      let muRem = 0
      if (disableMeta) {
        mHat.fill(0)
        for (let a = 0; a < code.rZ; a++) if (mu[a] !== 0) muRem++
      } else {
        muRem = decodeSmart(code.rZ, code.mZ, code.mzRows, code.mzCols, mu, mHat, 1, 120)
      }
      if (muRem !== 0) metaViolRounds++
      let resMeasCnt = 0
      for (let z = 0; z < code.mZ; z++) {
        sRep[z] = (sNoisy[z]! + 3 - mHat[z]!) % 3
        if (mErr[z] !== mHat[z]) resMeasCnt++
      }
      resMeasSum += resMeasCnt / code.mZ
      decodeSmart(code.mZ, code.nData, code.hzRows, code.hzCols, sRep, eHat, 1, 180)
      let eResWt = 0
      for (let q = 0; q < code.nData; q++) {
        eData[q] = (eData[q]! + 3 - eHat[q]!) % 3
        if (eData[q] !== 0) eResWt++
      }
      if (mWt > 0) {
        const rat = eResWt / mWt
        ratioSum += rat
        ratioCnt++
        if (rat > maxRatio) maxRatio = rat
      }
    }
    for (let z = 0; z < code.mZ; z++) {
      let acc = 0
      for (const [q, c] of code.hzRows[z]!) if (eData[q] !== 0) acc = (acc + c * eData[q]!) % 3
      sIdeal[z] = acc
    }
    const rem = decodeSmart(code.mZ, code.nData, code.hzRows, code.hzCols, sIdeal, eIdeal, 1, 200)
    if (rem !== 0) {
      fails++
      remF++
    } else {
      let anyL = false
      for (const lx of code.lxRows) {
        let acc = 0
        for (const [q, c] of lx) {
          const tot = (eData[q]! + 3 - eIdeal[q]!) % 3
          if (tot !== 0) acc = (acc + c * tot) % 3
        }
        if (acc !== 0) {
          anyL = true
          break
        }
      }
      if (anyL) {
        fails++
        logF++
      }
    }
  }
  const failRate = fails / trials
  const [wilsonLo, wilsonHi] = wilson95Ci(fails, trials)
  const totRounds = trials * roundsT
  return {
    pNoise,
    trials,
    failures: fails,
    remFails: remF,
    logFails: logF,
    failRate,
    wilsonLo,
    wilsonHi,
    meanResOverM: ratioCnt > 0 ? ratioSum / ratioCnt : 0,
    maxResOverM: maxRatio,
    meanRawMeasRate: rawMeasSum / totRounds,
    meanResMeasRate: resMeasSum / totRounds,
    metaSynViolationRate: metaViolRounds / totRounds,
  }
}

export function runSingleShot4DTower(smoke: boolean): SingleShot4DReport {
  const roundsT = 3
  const trials = smoke ? 64 : 160
  const pGrid = [0.002, 0.005, 0.01, 0.02, 0.05, 0.075]
  const codes = [
    buildExact4DRepProduct('4d_homprod_l2', 2),
    buildExact4DRepProduct('4d_homprod_l3', 3),
    buildExact4DRepProduct('4d_homprod_l4', 4),
  ]
  const rungs: SingleShotRung[] = []
  for (const code of codes) {
    const points: SingleShotPoint[] = []
    for (let pi = 0; pi < pGrid.length; pi++) {
      const stream = BigInt(pi + 1) * 100n + BigInt(code.nData)
      points.push(evalSingleShotPoint(code, pGrid[pi]!, trials, roundsT, stream, false))
    }
    rungs.push({
      name: code.name,
      lengthL: code.lengthL,
      nData: code.nData,
      kLogical: code.kLogical,
      mZ: code.mZ,
      rZ: code.rZ,
      dSq: code.dSq,
      metaZOrthViolations: code.metaZOrthViolations,
      points,
    })
  }
  const noMeta = evalSingleShotPoint(codes[1]!, 0.02, trials, roundsT, 9900n + BigInt(codes[1]!.nData), true)
  const f2010 = rungs[0]!.points[2]!.failRate
  const f3010 = rungs[1]!.points[2]!.failRate
  const f4010 = rungs[2]!.points[2]!.failRate
  const f2020 = rungs[0]!.points[3]!.failRate
  const f3020 = rungs[1]!.points[3]!.failRate
  const f4020 = rungs[2]!.points[3]!.failRate
  const r2020 = rungs[0]!.points[3]!.meanResOverM
  const r3020 = rungs[1]!.points[3]!.meanResOverM
  const r4020 = rungs[2]!.points[3]!.meanResOverM
  const f2075 = rungs[0]!.points[5]!.failRate
  const f3075 = rungs[1]!.points[5]!.failRate
  const f4075 = rungs[2]!.points[5]!.failRate
  let maxSubTh = 0
  for (const r of rungs) {
    for (let pi = 0; pi <= 3; pi++) {
      const v = r.points[pi]!.maxResOverM
      if (v > maxSubTh) maxSubTh = v
    }
  }
  return {
    roundsT,
    trialsPerPoint: trials,
    pGrid,
    rungs,
    noMetaControlL3P020: noMeta,
    subThresholdCrossingP020:
      f2010 > 0 && f3010 < f2010 && f4010 < f2010 && f3020 < f2020 && f4020 < f2020 && r2020 > r3020 && r3020 > r4020,
    superThresholdCrossingP075: f2075 < f3075 && f3075 < f4075,
    maxEmpiricalResOverMSubTh: maxSubTh,
  }
}

// =================================================================================================
// 3. PART 2: NON-ABELIAN RADIUS-3 {3,4,3,4} QUOTIENTS (O^+(5, F_p) LADDER, G_65536, AND B_3 MC)
// =================================================================================================

const ROOTS24: ReadonlyArray<readonly [number, number, number, number]> = [
  [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
  [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
  [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
  [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
  [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
  [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
]

const COLS7_16K = [1, 2, 4, 8, 7, 11, 13] as const
const COLS7_64K = [1, 2, 4, 8, 16, 32, 63] as const
const GEN_Z_16K = [0, 15, 2, 9, 6, 3, 6, 13, 8, 10, 4, 1, 12, 11, 13, 5, 0, 15, 2, 9, 4, 10, 9, 8] as const

function dot4(a: readonly [number, number, number, number], b: readonly [number, number, number, number]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function isRidgePair(a: number, b: number): boolean {
  return dot4(ROOTS24[a]!, ROOTS24[b]!) === 1
}

function reflModP(a: number, p: number): Int32Array {
  const r = ROOTS24[a]!
  const n = [r[0], r[1], r[2], r[3], 1]
  const eta = [1, 1, 1, 1, -1]
  const m = new Int32Array(25)
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const delta = i === j ? 1 : 0
      const val = delta - 2 * n[i]! * n[j]! * eta[j]!
      m[i * 5 + j] = ((val % p) + p) % p
    }
  }
  return m
}

function mat5MulMod(a: Int32Array, b: Int32Array, p: number): Int32Array {
  const c = new Int32Array(25)
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      let s = 0
      for (let k = 0; k < 5; k++) s += a[i * 5 + k]! * b[k * 5 + j]!
      c[i * 5 + j] = ((s % p) + p) % p
    }
  }
  return c
}

function mat5Eq(a: Int32Array, b: Int32Array): boolean {
  for (let i = 0; i < 25; i++) if (a[i] !== b[i]) return false
  return true
}

function mat5Id(): Int32Array {
  const m = new Int32Array(25)
  for (let i = 0; i < 5; i++) m[i * 5 + i] = 1
  return m
}

function applyReflMat5Left(a: number, m: Int32Array, p: number): Int32Array {
  const r = ROOTS24[a]!
  const out = new Int32Array(m)
  for (let j = 0; j < 5; j++) {
    let d = r[0] * m[j]! + r[1] * m[5 + j]! + r[2] * m[10 + j]! + r[3] * m[15 + j]! - m[20 + j]!
    d = ((d % p) + p) % p
    const t = (2 * d) % p
    if (t !== 0) {
      if (r[0] !== 0) out[j] = (((m[j]! - t * r[0]) % p) + p) % p
      if (r[1] !== 0) out[5 + j] = (((m[5 + j]! - t * r[1]) % p) + p) % p
      if (r[2] !== 0) out[10 + j] = (((m[10 + j]! - t * r[2]) % p) + p) % p
      if (r[3] !== 0) out[15 + j] = (((m[15 + j]! - t * r[3]) % p) + p) % p
      out[20 + j] = (((m[20 + j]! - t) % p) + p) % p
    }
  }
  return out
}

function mat5KeyStr(m: Int32Array, p: number): string {
  // Pack 25 digits base p into two 32/53-bit-safe integers or fast radix string
  let lo = 0
  let mid = 0
  let hi = 0
  for (let i = 0; i < 9; i++) lo = lo * p + m[i]!
  for (let i = 9; i < 17; i++) mid = mid * p + m[i]!
  for (let i = 17; i < 25; i++) hi = hi * p + m[i]!
  return `${lo}:${mid}:${hi}`
}

export interface CongruencePrimeEntry {
  primeP: number
  orthogonalInvolutions: number
  commutingPairs: number
  oppositePairOrder: number
  s0: number
  s1: number
  s2: number
  s3: number
  b3Size: number
  b3Collisions: number
  radius3Exact: boolean
  b4Checked: boolean
  s4: number
  b4Size: number
  b4Collisions: number
  radius4Exact: boolean
}

export function verifyCongruencePrime(p: number, checkB4: boolean): CongruencePrimeEntry {
  const gens: Int32Array[] = Array.from({ length: 24 }, (_, a) => reflModP(a, p))
  const id = mat5Id()
  const eta = new Int32Array(25)
  eta[0] = 1
  eta[6] = 1
  eta[12] = 1
  eta[18] = 1
  eta[24] = p - 1
  let orthInv = 0
  for (let a = 0; a < 24; a++) {
    const tr = new Int32Array(25)
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) tr[i * 5 + j] = gens[a]![j * 5 + i]!
    const o1 = mat5MulMod(tr, eta, p)
    const o2 = mat5MulMod(o1, gens[a]!, p)
    const sq = mat5MulMod(gens[a]!, gens[a]!, p)
    if (mat5Eq(o2, eta) && mat5Eq(sq, id)) orthInv++
  }
  let comm = 0
  let oppOrd = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      const ab = mat5MulMod(gens[a]!, gens[b]!, p)
      const ba = mat5MulMod(gens[b]!, gens[a]!, p)
      if (mat5Eq(ab, ba)) comm++
      if (a === 0 && dot4(ROOTS24[a]!, ROOTS24[b]!) === -2) {
        let cur = ab
        for (let k = 1; k <= 256; k++) {
          if (mat5Eq(cur, id)) {
            oppOrd = k
            break
          }
          cur = mat5MulMod(cur, ab, p)
        }
      }
    }
  }
  const maxD = checkB4 ? 4 : 3
  const seen = new Map<string, number>()
  const mats: Int32Array[] = [id]
  const dists: number[] = [0]
  seen.set(mat5KeyStr(id, p), 0)
  const shells = [1, 0, 0, 0, 0]
  for (let head = 0; head < mats.length; head++) {
    const d = dists[head]!
    if (d >= maxD) continue
    const cur = mats[head]!
    for (let a = 0; a < 24; a++) {
      const nxt = applyReflMat5Left(a, cur, p)
      const k = mat5KeyStr(nxt, p)
      if (!seen.has(k)) {
        seen.set(k, mats.length)
        mats.push(nxt)
        dists.push(d + 1)
        shells[d + 1]!++
      }
    }
  }
  const b3 = shells[0]! + shells[1]! + shells[2]! + shells[3]!
  const b4 = b3 + shells[4]!
  return {
    primeP: p,
    orthogonalInvolutions: orthInv,
    commutingPairs: comm,
    oppositePairOrder: oppOrd,
    s0: shells[0]!,
    s1: shells[1]!,
    s2: shells[2]!,
    s3: shells[3]!,
    b3Size: b3,
    b3Collisions: Math.max(0, 8857 - b3),
    radius3Exact: b3 === 8857 && shells[0] === 1 && shells[1] === 24 && shells[2] === 456 && shells[3] === 8376,
    b4Checked: checkB4,
    s4: shells[4]!,
    b4Size: checkB4 ? b4 : 0,
    b4Collisions: checkB4 ? Math.max(0, 162049 - b4) : 0,
    radius4Exact: checkB4 && b4 === 162049 && shells[4] === 153192,
  }
}

export interface ExactB3BallGraph {
  nSites: number
  dist: Int32Array
  neighbors: number[][]
  missingBoundaryDeg: Int32Array
  undirected4CyclesOrigin: number
  undirected6CyclesOrigin: number
  commutingTriplesOrigin: number
}

export function buildExactB3BallO5F11(): ExactB3BallGraph {
  const p = 11
  const id = mat5Id()
  const seen = new Map<string, number>()
  const mats: Int32Array[] = [id]
  const distArr: number[] = [0]
  seen.set(mat5KeyStr(id, p), 0)
  for (let head = 0; head < mats.length; head++) {
    const d = distArr[head]!
    if (d >= 3) continue
    const cur = mats[head]!
    for (let a = 0; a < 24; a++) {
      const nxt = applyReflMat5Left(a, cur, p)
      const k = mat5KeyStr(nxt, p)
      if (!seen.has(k)) {
        seen.set(k, mats.length)
        mats.push(nxt)
        distArr.push(d + 1)
      }
    }
  }
  const n = mats.length
  const dist = Int32Array.from(distArr)
  const neighbors: number[][] = Array.from({ length: n }, () => [])
  const missingBoundaryDeg = new Int32Array(n)
  for (let u = 0; u < n; u++) {
    const row = neighbors[u]!
    for (let a = 0; a < 24; a++) {
      const nxt = applyReflMat5Left(a, mats[u]!, p)
      const vid = seen.get(mat5KeyStr(nxt, p))
      if (vid !== undefined) row.push(vid)
      else missingBoundaryDeg[u] = missingBoundaryDeg[u]! + 1
    }
  }
  const common2 = new Int32Array(n)
  for (const u of neighbors[0]!) {
    for (const w of neighbors[u]!) if (w !== 0) common2[w] = common2[w]! + 1
  }
  let cyc4 = 0
  for (let w = 0; w < n; w++) {
    const c = common2[w]!
    if (c >= 2) cyc4 += (c * (c - 1)) / 2
  }
  let cyc6Dir = 0
  const vis = new Uint8Array(n)
  vis[0] = 1
  for (const u1 of neighbors[0]!) {
    vis[u1] = 1
    for (const v1 of neighbors[u1]!) {
      if (vis[v1]) continue
      vis[v1] = 1
      for (const w of neighbors[v1]!) {
        if (vis[w]) continue
        vis[w] = 1
        for (const v2 of neighbors[w]!) {
          if (vis[v2] || dist[v2] !== 2) continue
          vis[v2] = 1
          for (const u2 of neighbors[v2]!) {
            if (!vis[u2] && dist[u2] === 1) cyc6Dir++
          }
          vis[v2] = 0
        }
        vis[w] = 0
      }
      vis[v1] = 0
    }
    vis[u1] = 0
  }
  let triples = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      if (!isRidgePair(a, b)) continue
      for (let c = b + 1; c < 24; c++) {
        if (isRidgePair(a, c) && isRidgePair(b, c)) triples++
      }
    }
  }
  return {
    nSites: n,
    dist,
    neighbors,
    missingBoundaryDeg,
    undirected4CyclesOrigin: cyc4,
    undirected6CyclesOrigin: cyc6Dir / 2,
    commutingTriplesOrigin: triples,
  }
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

function cocycleB(w1: number, w2: number, cols: readonly number[]): number {
  let out = 0
  for (let t = 0; t < 7; t++) {
    if (((w1 >> t) & 1) !== 0 && ((w2 >> (7 + t)) & 1) !== 0) out ^= cols[t]!
  }
  return out
}

export interface SpinGraph {
  nSites: number
  neighbors: Int32Array // flat nSites * 24
  antipode: Int32Array
}

export interface CayleyQuotientReport {
  name: string
  order: number
  commutatorOrder: number
  isNonAbelian: boolean
  bipartite: boolean
  diameter: number
  trianglesPerVertex: number
  undirected4CyclesPerVertex: number
  spurious4CyclesPerVertex: number
  b2Size: number
  s3Size: number
  b3Size: number
  b3Collisions: number
  exactB2Isomorphism: boolean
  allVerticesVerified: boolean
}

export interface NilpotentOptions {
  zeroZShifts?: boolean
  zeroCocycle?: boolean
}

export function buildNilpotentQuotient(
  name: string,
  use64k: boolean,
  opts: NilpotentOptions = {},
): { graph: SpinGraph; report: CayleyQuotientReport } {
  const cols: readonly number[] = opts.zeroCocycle ? [0, 0, 0, 0, 0, 0, 0] : use64k ? COLS7_64K : COLS7_16K
  const gens: Array<[number, number]> = Array.from({ length: 24 }, (_, a) => {
    const z = opts.zeroZShifts
      ? 0
      : use64k
        ? GEN_Z_16K[a]! | (((a * 3 + 1) & 3) << 4)
        : GEN_Z_16K[a]!
    return [genW14(a), z]
  })
  const mul = (a: [number, number], b: [number, number]): [number, number] => [
    a[0] ^ b[0],
    a[1] ^ b[1] ^ cocycleB(a[0], b[0], cols),
  ]
  const commGens = new Set<number>()
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      const ab = mul(gens[a]!, gens[b]!)
      const cab = mul(ab, ab)
      commGens.add(cab[1])
    }
  }
  const commElems = new Set<number>([0])
  for (const cg of commGens) {
    for (const x of [...commElems]) commElems.add(x ^ cg)
  }
  const keyOf = (g: [number, number]) => (g[0] << 8) | g[1]
  const idMap = new Map<number, number>()
  const elems: Array<[number, number]> = [[0, 0]]
  idMap.set(0, 0)
  const distArr: number[] = [0]
  const nbList: number[] = []

  for (let head = 0; head < elems.length; head++) {
    const cur = elems[head]!
    const du = distArr[head]!
    for (let a = 0; a < 24; a++) {
      const nxt = mul(cur, gens[a]!)
      const k = keyOf(nxt)
      let v = idMap.get(k)
      if (v === undefined) {
        v = elems.length
        idMap.set(k, v)
        elems.push(nxt)
        distArr.push(du + 1)
      }
      nbList.push(v)
    }
  }
  const n = elems.length
  const neighbors = Int32Array.from(nbList)
  let diameter = 0
  for (let u = 0; u < n; u++) if (distArr[u]! > diameter) diameter = distArr[u]!
  let bipartite = true
  let allOk = true
  for (let u = 0; u < n; u++) {
    const pu = distArr[u]! & 1
    const baseU = u * 24
    for (let a = 0; a < 24; a++) {
      const v = neighbors[baseU + a]!
      if (v === u || neighbors[v * 24 + a] !== u) allOk = false
      if ((distArr[v]! & 1) === pu) bipartite = false
    }
  }
  const isNb0 = new Uint8Array(n)
  for (let a = 0; a < 24; a++) isNb0[neighbors[a]!] = 1
  let tri2 = 0
  const common = new Uint16Array(n)
  for (let a = 0; a < 24; a++) {
    const u = neighbors[a]!
    const baseU = u * 24
    for (let b = 0; b < 24; b++) {
      const w = neighbors[baseU + b]!
      if (isNb0[w]) tri2++
      if (w !== 0) common[w] = common[w]! + 1
    }
  }
  let cyc4 = 0
  let s2 = 0
  let s3 = 0
  for (let w = 0; w < n; w++) {
    const c = common[w]!
    if (c >= 2) cyc4 += (c * (c - 1)) / 2
    if (distArr[w] === 2) s2++
    else if (distArr[w] === 3) s3++
  }
  let antiIdx = 0
  for (let u = 0; u < n; u++) {
    if (distArr[u] === diameter) {
      antiIdx = u
      break
    }
  }
  const antiElem = elems[antiIdx]!
  const antipode = new Int32Array(n)
  for (let u = 0; u < n; u++) antipode[u] = idMap.get(keyOf(mul(elems[u]!, antiElem)))!
  const b2 = 1 + 24 + s2
  const b3 = b2 + s3

  return {
    graph: { nSites: n, neighbors, antipode },
    report: {
      name,
      order: n,
      commutatorOrder: commElems.size,
      isNonAbelian: commElems.size > 1,
      bipartite,
      diameter,
      trianglesPerVertex: tri2 / 2,
      undirected4CyclesPerVertex: cyc4,
      spurious4CyclesPerVertex: Math.max(0, cyc4 - 96),
      b2Size: b2,
      s3Size: s3,
      b3Size: b3,
      b3Collisions: Math.max(0, 8857 - b3),
      exactB2Isomorphism: tri2 === 0 && cyc4 === 96 && b2 === 481,
      allVerticesVerified: allOk,
    },
  }
}

export interface McPoint {
  beta: number
  meanAbsM: number
  errAbsM: number
  susceptibility: number
  errSusceptibility: number
  binderU4: number
  errBinderU4: number
  antipodeCorr: number
  tauInt: number
  nEff: number
  hotColdSigma: number
}

function meanAndSem(vals: number[]): [number, number] {
  if (vals.length === 0) return [0, 0]
  const k = vals.length
  let sum = 0
  for (const v of vals) sum += v
  const mu = sum / k
  if (k < 2) return [mu, 0]
  let ss = 0
  for (const v of vals) ss += (v - mu) * (v - mu)
  return [mu, Math.sqrt(ss / (k - 1) / k)]
}

function madrasSokalTauInt(seriesByChain: number[][]): number {
  const kChains = seriesByChain.length
  if (kChains === 0 || seriesByChain[0]!.length < 4) return 0.5
  const l = seriesByChain[0]!.length
  let c0 = 0
  const means: number[] = []
  for (const s of seriesByChain) {
    let sum = 0
    for (const x of s) sum += x
    const mu = sum / l
    means.push(mu)
    let v = 0
    for (const x of s) v += (x - mu) * (x - mu)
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
      for (let t = 0; t < l - lag; t++) sum += (s[t]! - mu) * (s[t + lag]! - mu)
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

export function runIsingMcCayley(
  graph: SpinGraph,
  betas: readonly number[],
  nChains: number,
  thermSweeps: number,
  measSweeps: number,
  wolffPerSweep: number,
  metroStride: number,
  streamBase: bigint,
): McPoint[] {
  const n = graph.nSites
  const nb = graph.neighbors
  const anti = graph.antipode
  const spins = new Uint8Array(n)
  const stack = new Int32Array(n)
  const inCl = new Uint32Array(n)
  let clStamp = 0
  const isingExp = new Float64Array(49)
  const points: McPoint[] = []

  for (let bi = 0; bi < betas.length; bi++) {
    const beta = betas[bi]!
    const pAdd = 1 - Math.exp(-2 * beta)
    for (let de = 1; de <= 48; de++) isingExp[de] = Math.exp(-beta * de)
    const chM: number[] = []
    const chChi: number[] = []
    const chU4: number[] = []
    const chCorr: number[] = []
    const seriesByChain: number[][] = []

    for (let ch = 0; ch < nChains; ch++) {
      const rng = new DetRng(BASE_SEED, streamBase + BigInt(bi) * 41n + BigInt(ch) * 7n)
      if (ch % 2 === 0) {
        for (let u = 0; u < n; u++) spins[u] = rng.nextUsize(2)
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
          for (let u = 0; u < n; u++) {
            const spU = spins[u]!
            const su = 1 - (spU << 1)
            const base = u * 24
            let sumNb = 0
            for (let k = 0; k < 24; k++) sumNb += 1 - (spins[nb[base + k]!]! << 1)
            const de = 2 * su * sumNb
            if (de <= 0 || rng.nextUnit() < isingExp[de]!) spins[u] = spU ^ 1
          }
        }
        for (let w = 0; w < wolffPerSweep; w++) {
          clStamp = (clStamp + 1) >>> 0
          if (clStamp === 0) {
            inCl.fill(0)
            clStamp = 1
          }
          const seed = rng.nextUsize(n)
          const oldS = spins[seed]!
          const newS = oldS ^ 1
          inCl[seed] = clStamp
          spins[seed] = newS
          stack[0] = seed
          let top = 1
          while (top > 0) {
            const u = stack[--top]!
            const base = u * 24
            for (let k = 0; k < 24; k++) {
              const v = nb[base + k]!
              if (inCl[v] !== clStamp && spins[v] === oldS && rng.nextUnit() < pAdd) {
                inCl[v] = clStamp
                spins[v] = newS
                stack[top++] = v
              }
            }
          }
        }
        if (sw >= thermSweeps) {
          let c0 = 0
          let corr = 0
          for (let u = 0; u < n; u++) {
            const su = spins[u]!
            if (su === 0) c0++
            corr += su === spins[anti[u]!] ? 1 : -1
          }
          const m = Math.abs(2 * c0 - n) / n
          const m2 = m * m
          m1Sum += m
          m2Sum += m2
          m4Sum += m2 * m2
          corrSum += corr / n
          mSeries.push(m)
        }
      }
      const meanM = m1Sum / measSweeps
      const meanM2 = m2Sum / measSweeps
      const meanM4 = m4Sum / measSweeps
      const chi = n * Math.max(0, meanM2 - meanM * meanM)
      const u4 = meanM2 > 1e-18 ? 1 - meanM4 / (3 * meanM2 * meanM2) : 0
      chM.push(meanM)
      chChi.push(chi)
      chU4.push(u4)
      chCorr.push(corrSum / measSweeps)
      seriesByChain.push(mSeries)
    }
    const [meanAbsM, errAbsM] = meanAndSem(chM)
    const [susceptibility, errSusceptibility] = meanAndSem(chChi)
    const [binderU4, errBinderU4] = meanAndSem(chU4)
    const [antipodeCorr] = meanAndSem(chCorr)
    const tauInt = madrasSokalTauInt(seriesByChain)
    const nEff = (nChains * measSweeps) / (2 * tauInt)
    const hotVals = chM.filter((_, i) => i % 2 === 0)
    const coldVals = chM.filter((_, i) => i % 2 === 1)
    const [hotM, hotErr] = meanAndSem(hotVals)
    const [coldM, coldErr] = meanAndSem(coldVals)
    const denom = Math.max(1e-4, Math.sqrt(hotErr * hotErr + coldErr * coldErr))
    const hotColdSigma = Math.abs(hotM - coldM) / denom
    points.push({
      beta,
      meanAbsM,
      errAbsM,
      susceptibility,
      errSusceptibility,
      binderU4,
      errBinderU4,
      antipodeCorr,
      tauInt,
      nEff,
      hotColdSigma,
    })
  }
  return points
}

export interface B3BoundaryPoint {
  beta: number
  freeCoreAbsM: number
  wiredOriginM: number
  wiredCoreM: number
  wiredMinusFreeCore: number
}

export function runB3BallFreeVsWiredMc(
  ball: ExactB3BallGraph,
  betas: readonly number[],
  smoke: boolean,
): B3BoundaryPoint[] {
  const n = ball.nSites
  const therm = smoke ? 10 : 24
  const meas = smoke ? 16 : 48
  const nChains = 4
  const coreSites: number[] = []
  for (let u = 0; u < n; u++) if (ball.dist[u]! <= 2) coreSites.push(u)
  const coreN = coreSites.length
  const spins = new Uint8Array(n)
  const stack = new Int32Array(n)
  const inCl = new Uint32Array(n)
  let clStamp = 0
  const out: B3BoundaryPoint[] = []

  for (let bi = 0; bi < betas.length; bi++) {
    const beta = betas[bi]!
    const pAdd = 1 - Math.exp(-2 * beta)
    let freeSum = 0
    for (let ch = 0; ch < nChains; ch++) {
      const rng = new DetRng(BASE_SEED, 7000n + BigInt(bi) * 31n + BigInt(ch) * 5n)
      if (ch % 2 === 0) {
        for (let u = 0; u < n; u++) spins[u] = rng.nextUsize(2)
      } else {
        spins.fill(0)
      }
      for (let sw = 0; sw < therm + meas; sw++) {
        for (let u = 0; u < n; u++) {
          const spU = spins[u]!
          const su = 1 - (spU << 1)
          let sn = 0
          for (const v of ball.neighbors[u]!) sn += 1 - (spins[v]! << 1)
          const de = 2 * su * sn
          if (de <= 0 || rng.nextUnit() < Math.exp(-beta * de)) spins[u] = spU ^ 1
        }
        for (let w = 0; w < 2; w++) {
          clStamp = (clStamp + 1) >>> 0
          if (clStamp === 0) {
            inCl.fill(0)
            clStamp = 1
          }
          const seed = rng.nextUsize(n)
          const oldS = spins[seed]!
          const newS = oldS ^ 1
          inCl[seed] = clStamp
          spins[seed] = newS
          stack[0] = seed
          let top = 1
          while (top > 0) {
            const u = stack[--top]!
            for (const v of ball.neighbors[u]!) {
              if (inCl[v] !== clStamp && spins[v] === oldS && rng.nextUnit() < pAdd) {
                inCl[v] = clStamp
                spins[v] = newS
                stack[top++] = v
              }
            }
          }
        }
        if (sw >= therm) {
          let c0 = 0
          for (const u of coreSites) if (spins[u] === 0) c0++
          freeSum += Math.abs((2 * c0 - coreN) / coreN)
        }
      }
    }
    const freeCoreAbsM = freeSum / (nChains * meas)

    let wiredOrigSum = 0
    let wiredCoreSum = 0
    for (let ch = 0; ch < nChains; ch++) {
      const rng = new DetRng(BASE_SEED, 7500n + BigInt(bi) * 31n + BigInt(ch) * 5n)
      if (ch % 2 === 0) {
        for (let u = 0; u < n; u++) spins[u] = rng.nextUsize(2)
      } else {
        spins.fill(0)
      }
      for (let sw = 0; sw < therm + meas; sw++) {
        for (let u = 0; u < n; u++) {
          const spU = spins[u]!
          const su = 1 - (spU << 1)
          let sn = ball.missingBoundaryDeg[u]!
          for (const v of ball.neighbors[u]!) sn += 1 - (spins[v]! << 1)
          const de = 2 * su * sn
          if (de <= 0 || rng.nextUnit() < Math.exp(-beta * de)) spins[u] = spU ^ 1
        }
        if (sw >= therm) {
          wiredOrigSum += spins[0] === 0 ? 1 : -1
          let c0 = 0
          for (const u of coreSites) if (spins[u] === 0) c0++
          wiredCoreSum += (2 * c0 - coreN) / coreN
        }
      }
    }
    const denom = nChains * meas
    const wiredOriginM = wiredOrigSum / denom
    const wiredCoreM = wiredCoreSum / denom
    out.push({
      beta,
      freeCoreAbsM,
      wiredOriginM,
      wiredCoreM,
      wiredMinusFreeCore: wiredCoreM - freeCoreAbsM,
    })
  }
  return out
}

// =================================================================================================
// 4. PART 3: ORDER-OF-MAGNITUDE ANALYTIC PINCH ON LOOPY {3,4,3,4} CRITICAL TEMPERATURES
// =================================================================================================

export interface Saw4CycReport {
  walkCountsC1ToC6: number[]
  lambda4Cyc: number
  collatzWielandtUpper: number
  betaUBethe: number
  betaUSaw4CycLower: number
  sawImprovementOverBethe: number
}

export function computeSaw4CycLowerBound(): Saw4CycReport {
  const m = [
    [7, 15, 1],
    [8, 15, 0],
    [7, 15, 0],
  ] as const
  let v: [number, number, number] = [192, 360, 0]
  const counts: number[] = [24, 552, 0, 0, 0, 0]
  for (let step = 2; step < 6; step++) {
    const nxt: [number, number, number] = [
      v[0] * m[0][0] + v[1] * m[1][0] + v[2] * m[2][0],
      v[0] * m[0][1] + v[1] * m[1][1] + v[2] * m[2][1],
      v[0] * m[0][2] + v[1] * m[1][2] + v[2] * m[2][2],
    ]
    v = nxt
    counts[step] = v[0] + v[1] + v[2]
  }
  let lam = 22.9855
  for (let i = 0; i < 20; i++) {
    const f = lam * lam * lam - 22 * lam * lam - 22 * lam - 15
    const df = 3 * lam * lam - 44 * lam - 22
    lam -= f / df
  }
  const betaUBethe = Math.atanh(1 / 23)
  const betaUSaw = Math.atanh(1 / lam)
  return {
    walkCountsC1ToC6: counts,
    lambda4Cyc: lam,
    collatzWielandtUpper: 11493 / 500,
    betaUBethe,
    betaUSaw4CycLower: betaUSaw,
    sawImprovementOverBethe: betaUSaw - betaUBethe,
  }
}

function cvmIsingSquareSchur(beta: number, z: number, nSq: number): number {
  const cSq = nSq
  const cE = 0.5 * z - 4 * nSq
  const cV = 1 + 4 * nSq - z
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
    const jm = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    for (let i = 0; i < 4; i++) {
      const [mult, e1, e2, e4] = orbits[i]!
      const v = [e1, e2, e4]
      const w = ((cSq / 256) * mult) / p[i]!
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) jm[a]![b] = jm[a]![b]! + w * v[a]! * v[b]!
    }
    jm[0]![0] = jm[0]![0]! + cE / (1 - c1 * c1)
    const det =
      jm[0]![0]! * (jm[1]![1]! * jm[2]![2]! - jm[1]![2]! * jm[2]![1]!) -
      jm[0]![1]! * (jm[1]![0]! * jm[2]![2]! - jm[1]![2]! * jm[2]![0]!) +
      jm[0]![2]! * (jm[1]![0]! * jm[2]![1]! - jm[1]![1]! * jm[2]![0]!)
    const inv00 = (jm[1]![1]! * jm[2]![2]! - jm[1]![2]! * jm[2]![1]!) / det
    const inv01 = (jm[0]![2]! * jm[2]![1]! - jm[0]![1]! * jm[2]![2]!) / det
    const inv02 = (jm[0]![1]! * jm[1]![2]! - jm[0]![2]! * jm[1]![1]!) / det
    const inv10 = (jm[1]![2]! * jm[2]![0]! - jm[1]![0]! * jm[2]![2]!) / det
    const inv11 = (jm[0]![0]! * jm[2]![2]! - jm[0]![2]! * jm[2]![0]!) / det
    const inv12 = (jm[0]![2]! * jm[1]![0]! - jm[0]![0]! * jm[1]![2]!) / det
    const inv20 = (jm[1]![0]! * jm[2]![1]! - jm[1]![1]! * jm[2]![0]!) / det
    const inv21 = (jm[0]![1]! * jm[2]![0]! - jm[0]![0]! * jm[2]![1]!) / det
    const inv22 = (jm[0]![0]! * jm[1]![1]! - jm[0]![1]! * jm[1]![0]!) / det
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
  for (const [mult, e1, e2, e4, m1, m3] of orbits) {
    const pi = (1 + c1 * e1 + c2 * e2 + c4 * e4) / 16
    const w = ((cSq / 256) * mult) / pi
    hMm += w * m1 * m1
    hMt += w * m1 * m3
    hTt += w * m3 * m3
  }
  return nSq > 0 ? hMm - (hMt * hMt) / hTt : hMm
}

function cvmIsingCubeSchur(beta: number, z: number, nCube: number, nSq: number): number {
  const cCube = nCube
  const cSq = nSq - 6 * nCube
  const cE = 0.5 * z - 4 * nSq + 12 * nCube
  const cV = 1 - z + 4 * nSq - 8 * nCube
  if (cCube === 0) return cvmIsingSquareSchur(beta, z, nSq)

  const edges: ReadonlyArray<readonly [number, number]> = [
    [0, 1], [2, 3], [4, 5], [6, 7],
    [0, 2], [1, 3], [4, 6], [5, 7],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ]
  const fdiags: ReadonlyArray<readonly [number, number]> = [
    [0, 3], [1, 2], [4, 7], [5, 6],
    [0, 5], [1, 4], [2, 7], [3, 6],
    [0, 6], [2, 4], [1, 7], [3, 5],
  ]
  const faces: ReadonlyArray<readonly [number, number, number, number]> = [
    [0, 1, 3, 2], [4, 5, 7, 6],
    [0, 1, 5, 4], [2, 3, 7, 6],
    [0, 2, 6, 4], [1, 3, 7, 5],
  ]
  const cfg: Array<[number, number, number, number, number]> = []
  for (let mask = 0; mask < 256; mask++) {
    const s = new Float64Array(8)
    let sumS = 0
    for (let v = 0; v < 8; v++) {
      const sv = ((mask >> v) & 1) === 0 ? 1 : -1
      s[v] = sv
      sumS += sv
    }
    let e1 = 0
    for (const [u, v] of edges) e1 += s[u]! * s[v]!
    let e2 = 0
    for (const [u, v] of fdiags) e2 += s[u]! * s[v]!
    let e4 = 0
    let m3 = 0
    for (const f of faces) {
      const p = s[f[0]]! * s[f[1]]! * s[f[2]]! * s[f[3]]!
      e4 += p
      m3 += p * (s[f[0]]! + s[f[1]]! + s[f[2]]! + s[f[3]]!)
    }
    cfg.push([e1, e2, e4, sumS / 8, m3 / 24])
  }
  const orbitsSq: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
    [2, 4, 2, 1, 1, 1],
    [8, 0, 0, -1, 0.5, -0.5],
    [4, 0, -2, 1, 0, 0],
    [2, -4, 2, 1, 0, 0],
  ]

  let l1 = beta
  let l2 = 0
  let l4 = 0
  let c1 = 0
  let c2 = 0
  let c4 = 0

  for (let it = 0; it < 40; it++) {
    let zc = 0
    const mE = [0, 0, 0]
    const sEe = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    for (const [e1, e2, e4] of cfg) {
      const w = Math.exp(l1 * e1 + l2 * e2 + l4 * e4)
      zc += w
      const v = [e1, e2, e4]
      for (let a = 0; a < 3; a++) {
        mE[a] = mE[a]! + w * v[a]!
        for (let b = 0; b < 3; b++) sEe[a]![b] = sEe[a]![b]! + w * v[a]! * v[b]!
      }
    }
    for (let a = 0; a < 3; a++) mE[a] = mE[a]! / zc
    c1 = mE[0]! / 12
    c2 = mE[1]! / 12
    c4 = mE[2]! / 6
    const scales = [12, 12, 6]
    const dcDl = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        dcDl[a]![b] = (sEe[a]![b]! / zc - mE[a]! * mE[b]!) / scales[a]!
      }
    }
    const pSq = [0, 0, 0, 0]
    for (let i = 0; i < 4; i++) {
      const [, e1, e2, e4] = orbitsSq[i]!
      pSq[i] = (1 + c1 * e1 + c2 * e2 + c4 * e4) / 16
    }
    const g = [
      cCube * 12 * l1 + 0.5 * cE * Math.log((1 + c1) / (1 - c1)) - 0.5 * z * beta,
      cCube * 12 * l2,
      cCube * 6 * l4,
    ]
    for (let i = 0; i < 4; i++) {
      const [mult, e1, e2, e4] = orbitsSq[i]!
      const lp = Math.log(pSq[i]!)
      g[0] = g[0]! + (cSq / 16) * mult * e1 * lp
      g[1] = g[1]! + (cSq / 16) * mult * e2 * lp
      g[2] = g[2]! + (cSq / 16) * mult * e4 * lp
    }
    if (Math.hypot(g[0]!, g[1]!, g[2]!) < 1e-13) break
    const dgDc = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    for (let i = 0; i < 4; i++) {
      const [mult, e1, e2, e4] = orbitsSq[i]!
      const v = [e1, e2, e4]
      const w = ((cSq / 256) * mult) / pSq[i]!
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) dgDc[a]![b] = dgDc[a]![b]! + w * v[a]! * v[b]!
    }
    dgDc[0]![0] = dgDc[0]![0]! + cE / (1 - c1 * c1)
    const jm = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    for (let a = 0; a < 3; a++) {
      jm[a]![a] = cCube * scales[a]!
      for (let b = 0; b < 3; b++) {
        for (let k = 0; k < 3; k++) jm[a]![b] = jm[a]![b]! + dgDc[a]![k]! * dcDl[k]![b]!
      }
    }
    const det =
      jm[0]![0]! * (jm[1]![1]! * jm[2]![2]! - jm[1]![2]! * jm[2]![1]!) -
      jm[0]![1]! * (jm[1]![0]! * jm[2]![2]! - jm[1]![2]! * jm[2]![0]!) +
      jm[0]![2]! * (jm[1]![0]! * jm[2]![1]! - jm[1]![1]! * jm[2]![0]!)
    const inv00 = (jm[1]![1]! * jm[2]![2]! - jm[1]![2]! * jm[2]![1]!) / det
    const inv01 = (jm[0]![2]! * jm[2]![1]! - jm[0]![1]! * jm[2]![2]!) / det
    const inv02 = (jm[0]![1]! * jm[1]![2]! - jm[0]![2]! * jm[1]![1]!) / det
    const inv10 = (jm[1]![2]! * jm[2]![0]! - jm[1]![0]! * jm[2]![2]!) / det
    const inv11 = (jm[0]![0]! * jm[2]![2]! - jm[0]![2]! * jm[2]![0]!) / det
    const inv12 = (jm[0]![2]! * jm[1]![0]! - jm[0]![0]! * jm[1]![2]!) / det
    const inv20 = (jm[1]![0]! * jm[2]![1]! - jm[1]![1]! * jm[2]![0]!) / det
    const inv21 = (jm[0]![1]! * jm[2]![0]! - jm[0]![0]! * jm[2]![1]!) / det
    const inv22 = (jm[0]![0]! * jm[1]![1]! - jm[0]![1]! * jm[1]![0]!) / det
    l1 -= inv00 * g[0]! + inv01 * g[1]! + inv02 * g[2]!
    l2 -= inv10 * g[0]! + inv11 * g[1]! + inv12 * g[2]!
    l4 -= inv20 * g[0]! + inv21 * g[1]! + inv22 * g[2]!
  }

  let zc = 0
  let cvC00 = 0
  let cvC01 = 0
  let cvC11 = 0
  for (const [e1, e2, e4, m1, m3] of cfg) {
    const w = Math.exp(l1 * e1 + l2 * e2 + l4 * e4)
    zc += w
    cvC00 += w * m1 * m1
    cvC01 += w * m1 * m3
    cvC11 += w * m3 * m3
  }
  cvC00 /= zc
  cvC01 /= zc
  cvC11 /= zc
  const detC = cvC00 * cvC11 - cvC01 * cvC01

  let cvS00 = 0
  let cvS01 = 0
  let cvS11 = 0
  for (const [mult, e1, e2, e4, m1, m3] of orbitsSq) {
    const p = (mult * (1 + c1 * e1 + c2 * e2 + c4 * e4)) / 16
    cvS00 += p * m1 * m1
    cvS01 += p * m1 * m3
    cvS11 += p * m3 * m3
  }
  const detS = cvS00 * cvS11 - cvS01 * cvS01

  const h00 = cCube * (cvC11 / detC) + cSq * (cvS11 / detS) + cE * (2 / (1 + c1)) + cV
  const h01 = cCube * (-cvC01 / detC) + cSq * (-cvS01 / detS)
  const h11 = cCube * (cvC00 / detC) + cSq * (cvS00 / detS)
  return h00 - (h01 * h01) / h11
}

export interface LoopyBetaFPinchReport {
  saw4Cyc: Saw4CycReport
  u7SpectralUpper: number
  hEdgeCertifiedLower: number
  pCBondUpperBs: number
  isingBetaFkFreeUpper: number
  potts3BetaFkFreeUpper: number
  isingLegacyPeierlsV219: number
  potts3LegacyPeierlsV219: number
  isingFkFreeImprovementFactor: number
  potts3FkFreeImprovementFactor: number
  klarnerMuK: number
  isingPeierlsLroTightened: number
  potts3PeierlsLroTightened: number
  isingBetaCvm4Cyc: number
  isingBetaCvm3CubeQ3: number
  isingCvm6CycShift: number
  betaSgBetheReference: number
}

export interface PinchOverrides {
  hEdgeOverride?: number
  nCubeOverride?: number
  nSqOverride?: number
}

export function computeLoopyBetaFPinch(overrides: PinchOverrides = {}): LoopyBetaFPinchReport {
  const saw4Cyc = computeSaw4CycLowerBound()
  const u7 = 789343379044279 / 68979860000000
  const hE = overrides.hEdgeOverride ?? 24 - u7
  const pCBondUpper = 1 / (1 + hE)
  const isingFkUpper = 0.5 * Math.log(1 + 2 / hE)
  const potts3FkUpper = Math.log(1 + 3 / hE)
  const isingLegacy = 2.566
  const potts3Legacy = 5.948
  const muK = 23 * (23 / 22) ** 22
  const klarnerCut = 46 * (46 / 45) ** 45
  const isingPeierlsLro = 0.5 * Math.log(klarnerCut * (1 + 1 / hE))
  const potts3PeierlsLro = Math.log(2 * klarnerCut * (1 + 1 / hE))

  const nSq = overrides.nSqOverride ?? 24
  const nCube = overrides.nCubeOverride ?? 12

  let lo4 = 0.04
  let hi4 = 0.05
  for (let i = 0; i < 70; i++) {
    const mid = 0.5 * (lo4 + hi4)
    if (cvmIsingSquareSchur(mid, 24, nSq) > 0) lo4 = mid
    else hi4 = mid
  }
  const isingCvm4 = 0.5 * (lo4 + hi4)

  let lo6 = 0.04
  let hi6 = 0.05
  for (let i = 0; i < 70; i++) {
    const mid = 0.5 * (lo6 + hi6)
    if (cvmIsingCubeSchur(mid, 24, nCube, nSq) > 0) lo6 = mid
    else hi6 = mid
  }
  const isingCvm6 = 0.5 * (lo6 + hi6)

  return {
    saw4Cyc,
    u7SpectralUpper: u7,
    hEdgeCertifiedLower: hE,
    pCBondUpperBs: pCBondUpper,
    isingBetaFkFreeUpper: isingFkUpper,
    potts3BetaFkFreeUpper: potts3FkUpper,
    isingLegacyPeierlsV219: isingLegacy,
    potts3LegacyPeierlsV219: potts3Legacy,
    isingFkFreeImprovementFactor: isingLegacy / isingFkUpper,
    potts3FkFreeImprovementFactor: potts3Legacy / potts3FkUpper,
    klarnerMuK: muK,
    isingPeierlsLroTightened: isingPeierlsLro,
    potts3PeierlsLroTightened: potts3PeierlsLro,
    isingBetaCvm4Cyc: isingCvm4,
    isingBetaCvm3CubeQ3: isingCvm6,
    isingCvm6CycShift: isingCvm6 - isingCvm4,
    betaSgBetheReference: Math.atanh(1 / Math.sqrt(23)),
  }
}

// =================================================================================================
// 5. FULL END-TO-END RUNNER
// =================================================================================================

export interface FullSsrlResult {
  mode: 'smoke' | 'full'
  wallMs: number
  part1SingleShotExpander: {
    analyticalTower: AnalyticalSoundnessTower
    liveCoboundaryExpansion: LiveCoboundaryRung[]
    singleShot4DTower: SingleShot4DReport
  }
  part2Radius3Quotients: {
    congruencePrimeLadder: CongruencePrimeEntry[]
    exactB3BallO5F11: {
      nSites: number
      undirected4CyclesOrigin: number
      undirected6CyclesOrigin: number
      commutingTriplesOrigin: number
      cubesPerVertex: number
    }
    cayleyG16384: CayleyQuotientReport
    cayleyG65536: CayleyQuotientReport
    mcIsingG16384: McPoint[]
    mcIsingG65536: McPoint[]
    mcIsingB3FreeVsWired: B3BoundaryPoint[]
  }
  part3LoopyBetaFPinch: LoopyBetaFPinchReport
}

export function runSingleShotRadius3LoopyAll(smoke: boolean): FullSsrlResult {
  const t0 = performance.now()
  const analyticalTower = buildAnalyticalSoundnessTower()
  const liveCoboundaryExpansion = runLiveLpsCoboundaryExpansion(
    smoke,
    analyticalTower.alphaClPrimal,
    analyticalTower.alphaClDual,
  )
  const singleShot4DTower = runSingleShot4DTower(smoke)

  const primeSpecs: Array<[number, boolean]> = [
    [3, false], [5, false], [7, false], [11, true],
    [13, false], [17, false], [19, false], [23, true],
  ]
  const congruencePrimeLadder = primeSpecs.map(([p, b4]) => verifyCongruencePrime(p, b4))
  const b3Ball = buildExactB3BallO5F11()
  const { graph: g16k, report: cayleyG16384 } = buildNilpotentQuotient('g_16384', false)
  const { graph: g64k, report: cayleyG65536 } = buildNilpotentQuotient('g_65536', true)

  const mcBetas = [0.036, 0.042, 0.0435, 0.0445, 0.046, 0.052]
  const mcIsingG16384 = runIsingMcCayley(g16k, mcBetas, 4, smoke ? 6 : 12, smoke ? 10 : 24, 1, 1, 4100n)
  const mcIsingG65536 = runIsingMcCayley(g64k, mcBetas, 4, smoke ? 6 : 14, smoke ? 10 : 24, 2, 2, 5100n)
  const b3Betas = [0.035, 0.0435, 0.055, 0.075, 0.11]
  const mcIsingB3FreeVsWired = runB3BallFreeVsWiredMc(b3Ball, b3Betas, smoke)

  const part3LoopyBetaFPinch = computeLoopyBetaFPinch()
  const wallMs = performance.now() - t0

  return {
    mode: smoke ? 'smoke' : 'full',
    wallMs,
    part1SingleShotExpander: {
      analyticalTower,
      liveCoboundaryExpansion,
      singleShot4DTower,
    },
    part2Radius3Quotients: {
      congruencePrimeLadder,
      exactB3BallO5F11: {
        nSites: b3Ball.nSites,
        undirected4CyclesOrigin: b3Ball.undirected4CyclesOrigin,
        undirected6CyclesOrigin: b3Ball.undirected6CyclesOrigin,
        commutingTriplesOrigin: b3Ball.commutingTriplesOrigin,
        cubesPerVertex: 12,
      },
      cayleyG16384,
      cayleyG65536,
      mcIsingG16384,
      mcIsingG65536,
      mcIsingB3FreeVsWired,
    },
    part3LoopyBetaFPinch,
  }
}
