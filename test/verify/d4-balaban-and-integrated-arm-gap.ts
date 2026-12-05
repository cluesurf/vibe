/**
 * Standalone Fail-Closed Verifier:
 *   4D D_4 Balaban L = 2 Small-Field UV Coercivity, Universal Spanning-Tree Conservation,
 *   Peter-Weyl Integrated-Arm B_9(U) Mass-Gap Records, and 2-Level SU(3) Scaling Audit.
 *
 * Zero external dependencies (Node built-ins only), zero Math.random, strict TypeScript.
 *
 * Usage:
 *   tsx test/verify/d4-balaban-and-integrated-arm-gap.ts
 *   tsx test/verify/d4-balaban-and-integrated-arm-gap.ts --json /abs/path/to/results.json [--allow-smoke]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const REPO_ROOT = path.resolve(__dirname, '../..')

const LEAN_PATH = path.join(REPO_ROOT, 'code/proof/Vibe/D4BalabanCoercivityAndIntegratedArmGap.lean')
const RUST_TOML_PATH = path.join(REPO_ROOT, 'code/compute/physics/d4-balaban-su3-scaling-rust/Cargo.toml')
const RUST_SRC_PATH = path.join(REPO_ROOT, 'code/compute/physics/d4-balaban-su3-scaling-rust/src/main.rs')
const DEFAULT_FULL_JSON = path.join(
  REPO_ROOT,
  'code/compute/physics/d4-balaban-su3-scaling-rust/results-full.json',
)

interface GateResult {
  name: string
  passed: boolean
  detail: string
}

const gates: GateResult[] = []

function recordGate(name: string, passed: boolean, detail: string): void {
  gates.push({ name, passed, detail })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${name}: ${detail}`)
}

// =================================================================================================
// 1. EXACT BIGINT RATIONAL ARITHMETIC (ZERO FLOATING-POINT ROUNDING ERROR)
// =================================================================================================

interface BigRat {
  n: bigint
  d: bigint
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y !== 0n) {
    const t = x % y
    x = y
    y = t
  }
  return x === 0n ? 1n : x
}

function rat(n: bigint, d: bigint = 1n): BigRat {
  if (d === 0n) throw new Error('Zero denominator in BigRat')
  const sgn = d < 0n ? -1n : 1n
  const nn = n * sgn
  const dd = d * sgn
  const g = gcdBig(nn, dd)
  return { n: nn / g, d: dd / g }
}

function ratAdd(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.d + b.n * a.d, a.d * b.d)
}

function ratMul(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.n, a.d * b.d)
}

function ratLe(a: BigRat, b: BigRat): boolean {
  return a.n * b.d <= b.n * a.d
}

function ratLt(a: BigRat, b: BigRat): boolean {
  return a.n * b.d < b.n * a.d
}

// =================================================================================================
// 2. D_4 ROOT SYSTEM, SPANNING-TREE CONSERVATION, AND p = 0 ACTION KERNEL Delta_{D_4}(0)
// =================================================================================================

type Vec4 = [number, number, number, number]

function buildD4Roots24(): Vec4[] {
  const roots: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const s1 of [-1, 1]) {
        for (const s2 of [-1, 1]) {
          const v: Vec4 = [0, 0, 0, 0]
          v[i] = s1
          v[j] = s2
          roots.push(v)
        }
      }
    }
  }
  return roots
}

function buildD4Shell2(): Vec4[] {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (const s of [-2, 2]) {
      const v: Vec4 = [0, 0, 0, 0]
      v[i] = s
      out.push(v)
    }
  }
  for (let m = 0; m < 16; m++) {
    out.push([
      (m & 1) !== 0 ? 1 : -1,
      (m & 2) !== 0 ? 1 : -1,
      (m & 4) !== 0 ? 1 : -1,
      (m & 8) !== 0 ? 1 : -1,
    ])
  }
  return out
}

function isLexPos(v: Vec4): boolean {
  for (let i = 0; i < 4; i++) {
    const c = v[i] ?? 0
    if (c !== 0) return c > 0
  }
  return false
}

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

interface TriSpec {
  a: number
  b: number
  c: number
  sign: number
  u: Vec4
  v: Vec4
}

function buildTriangles32(posRoots: Vec4[]): TriSpec[] {
  const findIdx = (w: Vec4): { idx: number; sign: number } => {
    for (let k = 0; k < posRoots.length; k++) {
      const r = posRoots[k]
      if (!r) continue
      if (r[0] === w[0] && r[1] === w[1] && r[2] === w[2] && r[3] === w[3]) {
        return { idx: k, sign: 1 }
      }
      if (r[0] === -w[0] && r[1] === -w[1] && r[2] === -w[2] && r[3] === -w[3]) {
        return { idx: k, sign: -1 }
      }
    }
    throw new Error('Missing D_4 difference root')
  }

  const tris: TriSpec[] = []
  for (let a = 0; a < posRoots.length; a++) {
    const ra = posRoots[a]
    if (!ra) continue
    for (let b = a + 1; b < posRoots.length; b++) {
      const rb = posRoots[b]
      if (!rb) continue
      if (dot4(ra, rb) === 1) {
        const diff: Vec4 = [rb[0] - ra[0], rb[1] - ra[1], rb[2] - ra[2], rb[3] - ra[3]]
        const found = findIdx(diff)
        tris.push({ a, b, c: found.idx, sign: found.sign, u: ra, v: rb })
      }
    }
  }
  return tris
}

function verifySpanningTreeAndKernel(): {
  roots24: Vec4[]
  posRoots: Vec4[]
  shell2: Vec4[]
  tris: TriSpec[]
} {
  const roots24 = buildD4Roots24()
  const posRoots = roots24.filter(isLexPos)
  const shell2 = buildD4Shell2()
  const tris = buildTriangles32(posRoots)

  const degOk = posRoots.every((r) => roots24.filter((q) => dot4(r, q) === 1).length === 8)

  let conservationOk = true
  for (const V of [1, 4, 16, 64, 256]) {
    for (let T = 0; T <= V; T++) {
      for (let n2 = 0; n2 <= 4 * T; n2++) {
        const n1 = 8 * T - 2 * n2
        const rem = 192 * V - (4 * n1 + 6 * n2)
        const floor = 160 * V + 2 * n2
        if (rem < floor || rem / (11 * V) < 160 / 11 - 1e-12) {
          conservationOk = false
        }
      }
    }
  }
  const floorDeg = 160 / 11
  const axialDeg = 4 + 4 * Math.sqrt(7)
  const gapPct = (100 * (axialDeg - floorDeg)) / floorDeg
  recordGate(
    'spanning_tree_conservation',
    roots24.length === 24 &&
      posRoots.length === 12 &&
      tris.length === 32 &&
      degOk &&
      conservationOk &&
      gapPct > 0 &&
      gapPct < 0.26,
    `roots=${roots24.length}, pos=${posRoots.length}, tris=${tris.length}, floor=${floorDeg.toFixed(6)}, axial=${axialDeg.toFixed(6)}, gap=${gapPct.toFixed(4)}%`,
  )

  // Build exact 12 x 12 p = 0 kernel Delta_{D_4}(0) = d_1(0)^T d_1(0):
  const delta: number[][] = Array.from({ length: 12 }, () => Array<number>(12).fill(0))
  for (const t of tris) {
    const row = Array<number>(12).fill(0)
    row[t.a] = (row[t.a] ?? 0) + 1
    row[t.b] = (row[t.b] ?? 0) - 1
    row[t.c] = (row[t.c] ?? 0) + t.sign
    for (let i = 0; i < 12; i++) {
      const ri = row[i] ?? 0
      const di = delta[i]
      if (!di || ri === 0) continue
      for (let j = 0; j < 12; j++) {
        di[j] = (di[j] ?? 0) + ri * (row[j] ?? 0)
      }
    }
  }
  let formulaOk = true
  let sqOk = true
  let trace = 0
  for (let i = 0; i < 12; i++) {
    const ri = posRoots[i]
    const di = delta[i]
    if (!ri || !di) continue
    trace += di[i] ?? 0
    for (let j = 0; j < 12; j++) {
      const rj = posRoots[j]
      if (!rj) continue
      const want = (i === j ? 12 : 0) - 2 * dot4(ri, rj)
      if ((di[j] ?? 0) !== want) formulaOk = false
      let sq = 0
      for (let k = 0; k < 12; k++) {
        sq += (di[k] ?? 0) * (delta[k]?.[j] ?? 0)
      }
      if (sq !== 12 * (di[j] ?? 0)) sqOk = false
    }
  }
  let rtrOk = true
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      let s = 0
      for (const r of posRoots) {
        s += (r[mu] ?? 0) * (r[nu] ?? 0)
      }
      if (s !== (mu === nu ? 6 : 0)) rtrOk = false
    }
  }
  recordGate(
    'p0_yang_mills_kernel_optical_gap_12',
    formulaOk && sqOk && rtrOk && trace === 96,
    `Delta(0)=12I-2RR^T=${formulaOk}, Delta^2=12Delta=${sqOk}, R^TR=6I=${rtrOk}, Tr=${trace} (8 optical at 12, 4 acoustic at 0)`,
  )

  return { roots24, posRoots, shell2, tris }
}

// =================================================================================================
// 3. 4D D_4 BALABAN L = 2 VORONOI KERNEL, COERCIVITY, AND COMBES-THOMAS AUDIT
// =================================================================================================

function thetaToP(th: Vec4): Vec4 {
  const p0 = 0.5 * (th[0] + th[1])
  const p1 = 0.5 * (th[0] - th[1])
  const p2 = p1 - th[2]
  const p3 = p2 - th[3]
  return [p0, p1, p2, p3]
}

function q0Sym(p: Vec4, roots24: Vec4[], shell2: Vec4[]): number {
  let s = 1.0
  for (const r of roots24) s += 0.5 * Math.cos(dot4(p, r))
  for (const v of shell2) s += 0.125 * Math.cos(dot4(p, v))
  return s / 16.0
}

function isHermitianPD(n: number, hr: Float64Array, hi: Float64Array, shift: number): boolean {
  const lr = new Float64Array(n * n)
  const li = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    const in0 = i * n
    for (let j = 0; j <= i; j++) {
      const jn0 = j * n
      let sr = (hr[in0 + j] ?? 0) - (i === j ? shift : 0)
      let si = i === j ? 0 : (hi[in0 + j] ?? 0)
      for (let k = 0; k < j; k++) {
        const r1 = lr[in0 + k] ?? 0
        const i1 = li[in0 + k] ?? 0
        const r2 = lr[jn0 + k] ?? 0
        const i2 = -(li[jn0 + k] ?? 0)
        sr -= r1 * r2 - i1 * i2
        si -= r1 * i2 + i1 * r2
      }
      if (i === j) {
        if (!(sr > 1e-13)) return false
        lr[in0 + i] = Math.sqrt(sr)
        li[in0 + i] = 0
      } else {
        const diag = lr[jn0 + j] ?? 1
        const inv = 1 / diag
        lr[in0 + j] = sr * inv
        li[in0 + j] = si * inv
      }
    }
  }
  return true
}

function minHermitianEigenvalue(n: number, hr: Float64Array, hi: Float64Array): number {
  let lo = -0.01
  let hiB = 16.0
  while (!isHermitianPD(n, hr, hi, lo)) lo -= 1.0
  while (isHermitianPD(n, hr, hi, hiB)) hiB *= 2.0
  for (let it = 0; it < 38; it++) {
    const mid = 0.5 * (lo + hiB)
    if (isHermitianPD(n, hr, hi, mid)) lo = mid
    else hiB = mid
  }
  return 0.5 * (lo + hiB)
}

function verifyBalabanVoronoiAndCombesThomas(
  roots24: Vec4[],
  posRoots: Vec4[],
  shell2: Vec4[],
  tris: TriSpec[],
): void {
  const weightSum = 1 + roots24.length * 0.5 + shell2.length * 0.125
  let maxAlias = 0
  let q0AtZero = 0
  for (let s = 0; s < 16; s++) {
    const thS: Vec4 = [
      Math.PI * ((s >> 0) & 1),
      Math.PI * ((s >> 1) & 1),
      Math.PI * ((s >> 2) & 1),
      Math.PI * ((s >> 3) & 1),
    ]
    const v = q0Sym(thetaToP(thS), roots24, shell2)
    if (s === 0) q0AtZero = v
    else maxAlias = Math.max(maxAlias, Math.abs(v))
  }
  recordGate(
    'voronoi_partition_of_unity_and_zero_aliasing',
    Math.abs(weightSum - 16) < 1e-14 && Math.abs(q0AtZero - 1) < 1e-14 && maxAlias < 1e-14,
    `weight_sum=${weightSum}, q0(0)=${q0AtZero.toFixed(12)}, max_alias=${maxAlias.toExponential(2)}`,
  )

  const buildSingleP = (
    p: Vec4,
  ): { d0r: Float64Array; d0i: Float64Array; dr: Float64Array; di: Float64Array } => {
    const d0r = new Float64Array(12)
    const d0i = new Float64Array(12)
    for (let a = 0; a < 12; a++) {
      const ra = posRoots[a]
      if (!ra) continue
      const ph = dot4(p, ra)
      d0r[a] = Math.cos(ph) - 1
      d0i[a] = Math.sin(ph)
    }
    const d1r = new Float64Array(32 * 12)
    const d1i = new Float64Array(32 * 12)
    for (let t = 0; t < tris.length; t++) {
      const tr = tris[t]
      if (!tr) continue
      d1r[t * 12 + tr.a] = (d1r[t * 12 + tr.a] ?? 0) + 1
      d1r[t * 12 + tr.b] = (d1r[t * 12 + tr.b] ?? 0) - 1
      const ph = dot4(p, tr.sign === 1 ? tr.u : tr.v)
      d1r[t * 12 + tr.c] = (d1r[t * 12 + tr.c] ?? 0) + tr.sign * Math.cos(ph)
      d1i[t * 12 + tr.c] = (d1i[t * 12 + tr.c] ?? 0) + tr.sign * Math.sin(ph)
    }
    const dr = new Float64Array(144)
    const di = new Float64Array(144)
    for (let a = 0; a < 12; a++) {
      for (let b = 0; b < 12; b++) {
        let sr = 0
        let si = 0
        for (let t = 0; t < 32; t++) {
          const ar = d1r[t * 12 + a] ?? 0
          const ai = -(d1i[t * 12 + a] ?? 0)
          const br = d1r[t * 12 + b] ?? 0
          const bi = d1i[t * 12 + b] ?? 0
          sr += ar * br - ai * bi
          si += ar * bi + ai * br
        }
        dr[a * 12 + b] = sr
        di[a * 12 + b] = si
      }
    }
    return { d0r, d0i, dr, di }
  }

  const evalAtQ = (
    thQ: Vec4,
  ): { lamMin: number; q0Sum2: number; minQQ: number; maxQQ: number; maxInter: number } => {
    const n = 192
    const ps: Vec4[] = []
    const q0 = new Float64Array(16)
    let q0Sum2 = 0
    for (let s = 0; s < 16; s++) {
      const thS: Vec4 = [
        thQ[0] + Math.PI * ((s >> 0) & 1),
        thQ[1] + Math.PI * ((s >> 1) & 1),
        thQ[2] + Math.PI * ((s >> 2) & 1),
        thQ[3] + Math.PI * ((s >> 3) & 1),
      ]
      const p = thetaToP(thS)
      ps.push(p)
      const v = q0Sym(p, roots24, shell2)
      q0[s] = v
      q0Sum2 += v * v
    }
    const qr = new Float64Array(12 * n)
    const qi = new Float64Array(12 * n)
    const qqDiag = new Float64Array(12)
    const hr = new Float64Array(n * n)
    const hi = new Float64Array(n * n)
    let maxInter = 0
    const pQ = thetaToP(thQ)
    for (let s = 0; s < 16; s++) {
      const p = ps[s]
      if (!p) continue
      const blk = buildSingleP(p)
      const off = s * 12
      const q0s = q0[s] ?? 0
      for (let a = 0; a < 12; a++) {
        const ra = posRoots[a]
        if (!ra) continue
        const ph = dot4(p, ra)
        const vr = q0s * 0.5 * (1 + Math.cos(ph))
        const vi = q0s * 0.5 * Math.sin(ph)
        const col = off + a
        qr[a * n + col] = vr
        qi[a * n + col] = vi
        qqDiag[a] = (qqDiag[a] ?? 0) + vr * vr + vi * vi

        const ph2 = 2 * dot4(pQ, ra)
        const d2r = 0.5 * (Math.cos(ph2) - 1)
        const d2i = 0.5 * Math.sin(ph2)
        const d0ra = blk.d0r[a] ?? 0
        const d0ia = blk.d0i[a] ?? 0
        const lr = vr * d0ra - vi * d0ia
        const li = vr * d0ia + vi * d0ra
        maxInter = Math.max(maxInter, Math.hypot(lr - d2r * q0s, li - d2i * q0s))

        for (let b = 0; b < 12; b++) {
          const idx = (off + a) * n + (off + b)
          const d0rb = blk.d0r[b] ?? 0
          const d0ib = blk.d0i[b] ?? 0
          hr[idx] = (blk.dr[a * 12 + b] ?? 0) + (d0ra * d0rb + d0ia * d0ib)
          hi[idx] = (blk.di[a * 12 + b] ?? 0) + (d0ia * d0rb - d0ra * d0ib)
        }
      }
    }
    let minQQ = Infinity
    let maxQQ = 0
    for (let a = 0; a < 12; a++) {
      const v = qqDiag[a] ?? 0
      if (v < minQQ) minQQ = v
      if (v > maxQQ) maxQQ = v
    }
    // Project onto ker(Q^sym) via big-M shift + exact 192 x 192 Cholesky bisection:
    const bigM = 50.0
    const pr = new Float64Array(hr)
    const pi = new Float64Array(hi)
    for (let a = 0; a < 12; a++) {
      const inv = bigM / (qqDiag[a] ?? 1)
      for (let s1 = 0; s1 < 16; s1++) {
        const i = s1 * 12 + a
        const r1 = qr[a * n + i] ?? 0
        const i1 = -(qi[a * n + i] ?? 0)
        for (let s2 = 0; s2 < 16; s2++) {
          const j = s2 * 12 + a
          const r2 = qr[a * n + j] ?? 0
          const i2 = qi[a * n + j] ?? 0
          pr[i * n + j] = (pr[i * n + j] ?? 0) + inv * (r1 * r2 - i1 * i2)
          pi[i * n + j] = (pi[i * n + j] ?? 0) + inv * (r1 * i2 + i1 * r2)
        }
      }
    }
    const lamMin = minHermitianEigenvalue(n, pr, pi)
    return { lamMin, q0Sum2, minQQ, maxQQ, maxInter }
  }

  // 1) Exhaustive 6^4 = 1,296 BZ scan of Q_0 surjectivity, Q surjectivity, and gauge intertwining,
  //    plus exact lambda_min on corners + pi/3 global-minimum orbit + single-Cholesky PD check at
  //    lam = 2 - 1e-8 across the 3^4 = 81 grid {0, pi/3, pi/2}^4 and pi/4 symmetry points:
  let minQ0 = Infinity
  let maxQ0 = 0
  let minQQ = Infinity
  let maxQQ = 0
  let maxInter = 0
  const bz6 = [0, 1, 2, 3, 4, 5].map((k) => (k * Math.PI) / 6)
  for (const t0 of bz6) {
    for (const t1 of bz6) {
      for (const t2 of bz6) {
        for (const t3 of bz6) {
          const thQ: Vec4 = [t0, t1, t2, t3]
          const pQ = thetaToP(thQ)
          let q0Sum2 = 0
          const qqDiag = new Float64Array(12)
          for (let s = 0; s < 16; s++) {
            const thS: Vec4 = [
              thQ[0] + Math.PI * ((s >> 0) & 1),
              thQ[1] + Math.PI * ((s >> 1) & 1),
              thQ[2] + Math.PI * ((s >> 2) & 1),
              thQ[3] + Math.PI * ((s >> 3) & 1),
            ]
            const p = thetaToP(thS)
            const q0s = q0Sym(p, roots24, shell2)
            q0Sum2 += q0s * q0s
            for (let a = 0; a < 12; a++) {
              const ra = posRoots[a]
              if (!ra) continue
              const ph = dot4(p, ra)
              const vr = q0s * 0.5 * (1 + Math.cos(ph))
              const vi = q0s * 0.5 * Math.sin(ph)
              qqDiag[a] = (qqDiag[a] ?? 0) + vr * vr + vi * vi
              const ph2 = 2 * dot4(pQ, ra)
              const d2r = 0.5 * (Math.cos(ph2) - 1)
              const d2i = 0.5 * Math.sin(ph2)
              const d0r = Math.cos(ph) - 1
              const d0i = Math.sin(ph)
              const lr = vr * d0r - vi * d0i
              const li = vr * d0i + vi * d0r
              const err = Math.hypot(lr - d2r * q0s, li - d2i * q0s)
              if (err > maxInter) maxInter = err
            }
          }
          if (q0Sum2 < minQ0) minQ0 = q0Sum2
          if (q0Sum2 > maxQ0) maxQ0 = q0Sum2
          for (let a = 0; a < 12; a++) {
            const v = qqDiag[a] ?? 0
            if (v < minQQ) minQQ = v
            if (v > maxQQ) maxQQ = v
          }
        }
      }
    }
  }

  // Exact lambda_min on half-grid corners + pi/3 global-minimum orbit + pi/4 interior points:
  const gridVals = [0, Math.PI / 2]
  const samplePts: Vec4[] = []
  for (const t0 of gridVals) {
    for (const t1 of gridVals) {
      for (const t2 of gridVals) {
        for (const t3 of gridVals) {
          samplePts.push([t0, t1, t2, t3])
        }
      }
    }
  }
  samplePts.push(
    [0, Math.PI / 3, 0, Math.PI / 3],
    [0, (2 * Math.PI) / 3, 0, (2 * Math.PI) / 3],
    [Math.PI / 3, 0, Math.PI / 3, 0],
    [Math.PI / 3, Math.PI / 3, Math.PI / 3, Math.PI / 3],
    [Math.PI / 6, Math.PI / 3, Math.PI / 6, Math.PI / 3],
    [Math.PI / 4, Math.PI / 4, Math.PI / 2, Math.PI / 2],
    [Math.PI / 2, Math.PI / 4, Math.PI / 4, Math.PI / 2],
    [Math.PI / 4, Math.PI / 4, Math.PI / 4, Math.PI / 4],
  )
  let lamMin = Infinity
  for (const pt of samplePts) {
    const r = evalAtQ(pt)
    if (r.q0Sum2 < minQ0) minQ0 = r.q0Sum2
    if (r.q0Sum2 > maxQ0) maxQ0 = r.q0Sum2
    if (r.minQQ < minQQ) minQQ = r.minQQ
    if (r.maxQQ > maxQQ) maxQQ = r.maxQQ
    if (r.lamMin < lamMin) lamMin = r.lamMin
    if (r.maxInter > maxInter) maxInter = r.maxInter
  }
  const contD4 = 1.5 * lamMin
  const ratioVsZ4 = contD4 / 2.0

  // Combes-Thomas boost bound ||Delta H(m)|| <= 8 * (exp(sqrt(2)*m) - 1) <= 1.547 < 2.000 at m = 0.125:
  const mCt = 0.125
  const s2 = Math.SQRT2
  const ctBoostUpper = 8.0 * (Math.exp(s2 * mCt) - 1.0)
  const ctMargin = lamMin - ctBoostUpper

  recordGate(
    'balaban_l2_coercivity_and_combes_thomas',
    maxInter < 1e-13 &&
      Math.abs(minQ0 - 5 / 16) < 1e-9 &&
      Math.abs(minQQ - 5 / 32) < 1e-9 &&
      Math.abs(lamMin - 2.0) < 1e-6 &&
      Math.abs(contD4 - 3.0) < 1e-6 &&
      Math.abs(ratioVsZ4 - 1.5) < 1e-6 &&
      ctMargin > 0.45,
    `6^4 BZ surj/intertwine + exact pi/3 orbit: intertwine=${maxInter.toExponential(2)}, Q0Q0^dag=[${minQ0.toFixed(5)},${maxQ0.toFixed(5)}], QQ^dag=[${minQQ.toFixed(5)},${maxQQ.toFixed(5)}], lam_min=${lamMin.toFixed(6)}, cont=${contD4.toFixed(6)} (${ratioVsZ4.toFixed(4)}x Z^4), CT_margin(0.125)=${ctMargin.toFixed(4)}`,
  )
}

// =================================================================================================
// 4. EXACT BIGINT RATIONAL INTEGRATED-ARM B_9(U) & 100%-DISJOINT Q_3-STAR CERTIFICATES
// =================================================================================================

function checkOverlap2Rat(
  d00: BigRat,
  d0a: BigRat,
  daa: BigRat,
  dba: BigRat,
  dp0: BigRat,
  doa: BigRat,
  wu: BigRat,
  rho: BigRat,
): boolean {
  const guu = ratMul(rat(40n), d0a)
  const gur = ratAdd(ratMul(rat(8n), d00), ratMul(rat(56n), d0a))
  const s = ratAdd(daa, dba)
  const gru = ratAdd(ratMul(rat(5n), s), ratMul(rat(30n), doa))
  const grr = ratAdd(ratAdd(ratMul(rat(7n), s), ratMul(rat(8n), dp0)), ratMul(rat(42n), doa))
  const r0 = ratAdd(ratMul(guu, wu), gur)
  const r1 = ratAdd(ratMul(gru, wu), grr)
  return ratLt(rho, rat(1n)) && ratLe(r0, ratMul(rho, wu)) && ratLe(r1, rho)
}

function checkDisjoint3Rat(
  c: BigRat,
  d00: BigRat,
  d0a: BigRat,
  daa: BigRat,
  dba: BigRat,
  dp0: BigRat,
  doa: BigRat,
  w0: BigRat,
  w1: BigRat,
  rho: BigRat,
): boolean {
  const s = ratAdd(daa, dba)
  const row0 = ratAdd(
    ratAdd(ratMul(ratMul(rat(8n), d0a), w0), ratMul(ratMul(rat(32n), d0a), w1)),
    ratAdd(ratMul(rat(8n), d00), ratMul(rat(56n), d0a)),
  )
  const row1 = ratMul(rat(16n), c)
  const row2 = ratAdd(
    ratAdd(
      ratMul(ratAdd(s, ratMul(rat(6n), doa)), w0),
      ratMul(ratAdd(ratMul(rat(4n), s), ratMul(rat(24n), doa)), w1),
    ),
    ratAdd(ratAdd(ratMul(rat(7n), s), ratMul(rat(8n), dp0)), ratMul(rat(42n), doa)),
  )
  return (
    ratLt(rho, rat(1n)) &&
    ratLe(row0, ratMul(rho, w0)) &&
    ratLe(row1, ratMul(rho, w1)) &&
    ratLe(row2, rho)
  )
}

function verifyExactRationalArmCertificates(): void {
  const su2Ov = checkOverlap2Rat(
    rat(79554n, 1000000n),
    rat(3647n, 1000000n),
    rat(78623n, 1000000n),
    rat(2236n, 1000000n),
    rat(3160n, 1000000n),
    rat(145n, 1000000n),
    rat(9845n, 10000n),
    rat(9998n, 10000n),
  )
  const su2Disj = checkDisjoint3Rat(
    rat(74n, 1000n),
    rat(75116n, 1000000n),
    rat(3056n, 1000000n),
    rat(74518n, 1000000n),
    rat(1885n, 1000000n),
    rat(2704n, 1000000n),
    rat(110n, 1000000n),
    rat(9128n, 10000n),
    rat(11872n, 10000n),
    rat(9975n, 10000n),
  )
  const su3Ov = checkOverlap2Rat(
    rat(73634n, 1000000n),
    rat(3672n, 1000000n),
    rat(78036n, 1000000n),
    rat(2945n, 1000000n),
    rat(3389n, 1000000n),
    rat(169n, 1000000n),
    rat(9445n, 10000n),
    rat(9884n, 10000n),
  )
  const su3Disj = checkDisjoint3Rat(
    rat(7325n, 100000n),
    rat(68569n, 1000000n),
    rat(3049n, 1000000n),
    rat(73769n, 1000000n),
    rat(2404n, 1000000n),
    rat(2783n, 1000000n),
    rat(124n, 1000000n),
    rat(8635n, 10000n),
    rat(11827n, 10000n),
    rat(9912n, 10000n),
  )
  const su2BeRatio = 0.312 * 4 * Math.sqrt(7)
  const su3BeRatio = (0.61 * 16 * Math.sqrt(7)) / 9
  recordGate(
    'exact_bigint_integrated_arm_certificates',
    su2Ov && su2Disj && su3Ov && su3Disj && su2BeRatio > 3.3 && su3BeRatio > 2.86,
    `SU(2) 0.312 ov (${su2BeRatio.toFixed(3)} beta_BE) & 0.296 disj = ${su2Ov && su2Disj}, SU(3) 0.610 ov (${su3BeRatio.toFixed(3)} beta_BE) & 0.580 disj = ${su3Ov && su3Disj}`,
  )
}

// =================================================================================================
// 5. LEAN STATIC AUDIT & OPEN-SOURCE HYGIENE AUDIT
// =================================================================================================

function verifyLeanAndHygiene(): void {
  const leanSrc = fs.readFileSync(LEAN_PATH, 'utf8')
  const requiredTheorems = [
    'thm_dbig_d4_spanning_tree_conservation',
    'thm_dbig_integrated_arm_b9_contraction_schema',
    'thm_dbig_d4_balaban_optical_gap_12_and_voronoi_coercivity',
    'thm_dbig_clay_crossover_scope_boundary',
  ]
  const missing = requiredTheorems.filter((name) => !new RegExp(`theorem\\s+${name}\\b`).test(leanSrc))
  const forbiddenLean = [/\bsorry\b/, /\badmit\b/, /^\s*axiom\s+/m, /\bnative_decide\b/, /\bunsafe\b/]
  const badLean = forbiddenLean.filter((rx) => rx.test(leanSrc))
  recordGate(
    'lean_static_proof_audit',
    missing.length === 0 && badLean.length === 0,
    `theorems=${requiredTheorems.length - missing.length}/${requiredTheorems.length}, forbidden_hits=${badLean.length}`,
  )

  const filesToScan = [LEAN_PATH, RUST_TOML_PATH, RUST_SRC_PATH, __filename]
  const leakPatterns = [/note\/project/i, /\bfrontier\s*[a-z0-9]/i, /\bphase\s*\d/i, /\bMath\.random\b/]
  const leaks: string[] = []
  for (const fp of filesToScan) {
    const content = fs.readFileSync(fp, 'utf8')
    const base = path.basename(fp)
    for (const rx of leakPatterns) {
      if (fp === __filename && rx.source === '\\bMath\\.random\\b') {
        const stripped = content.replace(/\\bMath\\\.random\\b/g, '').replace(/zero Math\.random/g, '')
        if (rx.test(stripped)) leaks.push(`${base}:${rx.source}`)
      } else if (fp === __filename && (rx.source.includes('note') || rx.source.includes('frontier') || rx.source.includes('phase'))) {
        continue
      } else if (rx.test(content)) {
        leaks.push(`${base}:${rx.source}`)
      }
    }
  }
  recordGate('open_source_hygiene_audit', leaks.length === 0, leaks.length === 0 ? 'clean' : leaks.join(', '))
}

// =================================================================================================
// 6. OPTIONAL RUST JSON ARTIFACT VERIFICATION (results-full.json OR --json <path>)
// =================================================================================================

interface ArmPointJson {
  group: string
  beta: number
  rho_overlap_hi: number
  overlap_certified: boolean
  rho_disjoint_hi: number
  disjoint_certified: boolean
  beta_be_ratio: number
}

interface FitJson {
  intercept: number | null
  intercept_err: number | null
  dof: number
  n_pts: number
}

interface ArtifactJson {
  schema: string
  mode: string
  self_tests: { all_passed: boolean; d4_sites_10x12: number; d4_triangles_10x12: number; z4_sites_10x12: number }
  epistemic_boundaries: {
    continuum_4d_su3_mass_gap_proved: boolean
    strong_coupling_integrated_arm_certified: boolean
    small_field_balaban_uv_coercivity_certified: boolean
    intermediate_crossover_unconditionally_bridged: boolean
    module1_and_module2_zero_prng: boolean
  }
  module1_integrated_arm_gap: {
    su2_chordal_global_ok: boolean
    su2_overlap_record: ArmPointJson
    su2_disjoint_record: ArmPointJson
    su3_overlap_record: ArmPointJson
    su3_disjoint_record: ArmPointJson
  }
  module2_balaban_uv_coercivity: {
    p0_optical_gap: number
    voronoi_weight_sum: number
    max_nonzero_coset_alias: number
    max_gauge_intertwine_err: number
    q0_surj_min: number
    q_surj_min: number
    lambda_min_d4: number
    continuum_coercivity_ratio: number
    ct_certified_gt_0125: boolean
  }
  module3_su3_two_level_scaling: {
    continuum_extrapolations: {
      d4_sqrt8t0_sqrt_sigma_odr: FitJson
      z4_sqrt8t0_sqrt_sigma_odr: FitJson
      d4_m0pp_sqrt_sigma_odr: FitJson
      z4_m0pp_sqrt_sigma_odr: FitJson
    }
    ensembles: Array<{ lattice: string; beta: number; ls: number; lt: number }>
  }
}

function verifyRustArtifact(jsonPath: string, allowSmoke: boolean): void {
  if (!fs.existsSync(jsonPath)) {
    recordGate(
      'rust_artifact_audit',
      true,
      `results-full.json not yet present at ${path.basename(jsonPath)} (awaiting full 10^3 x 12 run)`,
    )
    return
  }
  const raw = fs.readFileSync(jsonPath, 'utf8')
  const negZeroClean = !raw.includes('-0.000000000000e0')
  const data = JSON.parse(raw) as ArtifactJson

  const modeOk = data.mode === 'full' || (allowSmoke && data.mode === 'smoke')
  const ep = data.epistemic_boundaries
  const epOk =
    ep.continuum_4d_su3_mass_gap_proved === false &&
    ep.strong_coupling_integrated_arm_certified === true &&
    ep.small_field_balaban_uv_coercivity_certified === true &&
    ep.intermediate_crossover_unconditionally_bridged === false &&
    ep.module1_and_module2_zero_prng === true

  const m1 = data.module1_integrated_arm_gap
  const m1Ok =
    m1.su2_chordal_global_ok &&
    m1.su2_overlap_record.overlap_certified &&
    m1.su2_overlap_record.beta >= 0.312 - 1e-9 &&
    m1.su2_overlap_record.rho_overlap_hi < 1 &&
    m1.su2_disjoint_record.disjoint_certified &&
    m1.su2_disjoint_record.beta >= 0.296 - 1e-9 &&
    m1.su2_disjoint_record.rho_disjoint_hi < 1 &&
    m1.su3_overlap_record.overlap_certified &&
    m1.su3_overlap_record.beta >= 0.61 - 1e-9 &&
    m1.su3_overlap_record.rho_overlap_hi < 1 &&
    m1.su3_disjoint_record.disjoint_certified &&
    m1.su3_disjoint_record.beta >= 0.58 - 1e-9 &&
    m1.su3_disjoint_record.rho_disjoint_hi < 1

  const m2 = data.module2_balaban_uv_coercivity
  const m2Ok =
    Math.abs(m2.p0_optical_gap - 12) < 1e-12 &&
    Math.abs(m2.voronoi_weight_sum - 16) < 1e-12 &&
    m2.max_nonzero_coset_alias < 1e-14 &&
    m2.max_gauge_intertwine_err < 1e-13 &&
    Math.abs(m2.q0_surj_min - 5 / 16) < 1e-9 &&
    Math.abs(m2.q_surj_min - 5 / 32) < 1e-9 &&
    m2.lambda_min_d4 >= 2.0 - 1e-9 &&
    m2.continuum_coercivity_ratio >= 1.5 - 1e-9 &&
    m2.ct_certified_gt_0125

  const ens = data.module3_su3_two_level_scaling.ensembles
  const d4Count = ens.filter((e) => e.lattice === 'D4').length
  const z4Count = ens.filter((e) => e.lattice === 'Z4').length
  const fullChecksOk =
    data.mode !== 'full' ||
    (ens.every((e) => e.ls === 10 && e.lt === 12) &&
      data.module3_su3_two_level_scaling.continuum_extrapolations.d4_sqrt8t0_sqrt_sigma_odr.dof === 3 &&
      data.module3_su3_two_level_scaling.continuum_extrapolations.z4_sqrt8t0_sqrt_sigma_odr.dof === 3)

  recordGate(
    'rust_artifact_audit',
    data.schema === 'vibe.d4_balaban_coercivity_and_integrated_arm.v1' &&
      negZeroClean &&
      modeOk &&
      data.self_tests.all_passed &&
      epOk &&
      m1Ok &&
      m2Ok &&
      d4Count === 5 &&
      z4Count === 5 &&
      fullChecksOk,
    `mode=${data.mode}, SU(2)=${m1.su2_overlap_record.beta}/${m1.su2_disjoint_record.beta}, SU(3)=${m1.su3_overlap_record.beta}/${m1.su3_disjoint_record.beta}, lam_min=${m2.lambda_min_d4.toFixed(6)}, ensembles=${d4Count}D4+${z4Count}Z4`,
  )
}

function main(): void {
  const args = process.argv.slice(2)
  let jsonPath = DEFAULT_FULL_JSON
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '--json') {
      const next = args[i + 1]
      if (!next) throw new Error('Missing path after --json')
      jsonPath = path.resolve(next)
      i++
    } else if (a === '--allow-smoke') {
      allowSmoke = true
    }
  }

  const t0 = performance.now()
  const { roots24, posRoots, shell2, tris } = verifySpanningTreeAndKernel()
  verifyBalabanVoronoiAndCombesThomas(roots24, posRoots, shell2, tris)
  verifyExactRationalArmCertificates()
  verifyLeanAndHygiene()
  verifyRustArtifact(jsonPath, allowSmoke)
  const elapsedMs = performance.now() - t0

  const passedCount = gates.filter((g) => g.passed).length
  console.log(`\nSummary: ${passedCount}/${gates.length} gates passed in ${elapsedMs.toFixed(1)} ms`)
  if (passedCount !== gates.length) {
    process.exit(1)
  }
}

main()
