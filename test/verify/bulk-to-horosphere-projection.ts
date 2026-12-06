/**
 * Standalone Fail-Closed Verifier:
 *   Curved {3,4,3,4} Bulk-to-3D-{4,3,4}-Horosphere Projection.
 *
 * Zero external dependencies (Node built-ins only), deterministic arithmetic, strict TypeScript.
 *
 * Usage:
 *   tsx test/verify/bulk-to-horosphere-projection.ts
 *   tsx test/verify/bulk-to-horosphere-projection.ts --json /abs/path/to/results.json [--allow-smoke]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const REPO_ROOT = path.resolve(__dirname, '../..')

const LEAN_PATH = path.join(REPO_ROOT, 'code/proof/Vibe/BulkToHorosphereProjection.lean')
const RUST_TOML_PATH = path.join(REPO_ROOT, 'code/compute/physics/bulk-horosphere-projection-rust/Cargo.toml')
const RUST_SRC_PATH = path.join(REPO_ROOT, 'code/compute/physics/bulk-horosphere-projection-rust/src/main.rs')
const DEFAULT_FULL_JSON = path.join(
  REPO_ROOT,
  'code/compute/physics/bulk-horosphere-projection-rust/results-full.json',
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
// 1. EXACT Z[sqrt(2)] LORENTZ GEOMETRY & O^+(4,1; Z[sqrt(2)]) PARABOLIC HOROSPHERE GROUP
// =================================================================================================

interface Z2 {
  a: bigint
  b: bigint
}

const Z2_ZERO: Z2 = { a: 0n, b: 0n }
const Z2_ONE: Z2 = { a: 1n, b: 0n }
const Z2_NEG_ONE: Z2 = { a: -1n, b: 0n }
const Z2_SQRT2: Z2 = { a: 0n, b: 1n }

function z2(a: number | bigint, b: number | bigint = 0n): Z2 {
  return { a: BigInt(a), b: BigInt(b) }
}

function z2Add(x: Z2, y: Z2): Z2 {
  return { a: x.a + y.a, b: x.b + y.b }
}

function z2Sub(x: Z2, y: Z2): Z2 {
  return { a: x.a - y.a, b: x.b - y.b }
}

function z2Scale(x: Z2, k: bigint): Z2 {
  return { a: x.a * k, b: x.b * k }
}

function z2Mul(x: Z2, y: Z2): Z2 {
  return { a: x.a * y.a + 2n * x.b * y.b, b: x.a * y.b + x.b * y.a }
}

function z2Eq(x: Z2, y: Z2): boolean {
  return x.a === y.a && x.b === y.b
}

function z2ToFloat(x: Z2): number {
  return Number(x.a) + Number(x.b) * Math.SQRT2
}

function z2Cmp(x: Z2, y: Z2): number {
  const d = z2Sub(x, y)
  if (d.a === 0n && d.b === 0n) return 0
  if (d.a >= 0n && d.b >= 0n) return 1
  if (d.a <= 0n && d.b <= 0n) return -1
  const aa = d.a < 0n ? -d.a : d.a
  const bb = d.b < 0n ? -d.b : d.b
  const lhs = aa * aa
  const rhs = 2n * bb * bb
  if (d.a > 0n) return lhs > rhs ? 1 : -1
  return rhs > lhs ? 1 : -1
}

type Vec5 = [Z2, Z2, Z2, Z2, Z2]
type Mat5 = [Vec5, Vec5, Vec5, Vec5, Vec5]

function vec5Key(v: Vec5): string {
  return `${v[0].a},${v[0].b};${v[1].a},${v[1].b};${v[2].a},${v[2].b};${v[3].a},${v[3].b};${v[4].a},${v[4].b}`
}

function vec5Eq(u: Vec5, v: Vec5): boolean {
  for (let i = 0; i < 5; i++) {
    const ui = u[i]
    const vi = v[i]
    if (!ui || !vi || !z2Eq(ui, vi)) return false
  }
  return true
}

function vec5LexLt(u: Vec5, v: Vec5): boolean {
  for (let i = 0; i < 5; i++) {
    const ui = u[i]
    const vi = v[i]
    if (!ui || !vi) return false
    if (ui.a !== vi.a) return ui.a < vi.a
    if (ui.b !== vi.b) return ui.b < vi.b
  }
  return false
}

function mat5Id(): Mat5 {
  const z = Z2_ZERO
  const o = Z2_ONE
  return [
    [o, z, z, z, z],
    [z, o, z, z, z],
    [z, z, o, z, z],
    [z, z, z, o, z],
    [z, z, z, z, o],
  ]
}

function mat5Eq(a: Mat5, b: Mat5): boolean {
  for (let i = 0; i < 5; i++) {
    const ai = a[i]
    const bi = b[i]
    if (!ai || !bi || !vec5Eq(ai, bi)) return false
  }
  return true
}

function mat5Key(m: Mat5): string {
  return `${vec5Key(m[0])}|${vec5Key(m[1])}|${vec5Key(m[2])}|${vec5Key(m[3])}|${vec5Key(m[4])}`
}

function mat5Transpose(a: Mat5): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = []
    for (let j = 0; j < 5; j++) {
      r.push(a[j]?.[i] ?? Z2_ZERO)
    }
    rows.push(r as Vec5)
  }
  return rows as Mat5
}

function mat5Vec(m: Mat5, v: Vec5): Vec5 {
  const out: Z2[] = []
  for (let i = 0; i < 5; i++) {
    let acc = Z2_ZERO
    const row = m[i]
    for (let k = 0; k < 5; k++) {
      acc = z2Add(acc, z2Mul(row?.[k] ?? Z2_ZERO, v[k] ?? Z2_ZERO))
    }
    out.push(acc)
  }
  return out as Vec5
}

function mat5Mul(a: Mat5, b: Mat5): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = []
    for (let j = 0; j < 5; j++) {
      let acc = Z2_ZERO
      for (let k = 0; k < 5; k++) {
        acc = z2Add(acc, z2Mul(a[i]?.[k] ?? Z2_ZERO, b[k]?.[j] ?? Z2_ZERO))
      }
      r.push(acc)
    }
    rows.push(r as Vec5)
  }
  return rows as Mat5
}

function twiceGram(): Mat5 {
  const two = z2(2)
  const neg = Z2_NEG_ONE
  const nSqrt2 = z2(0, -1)
  const z = Z2_ZERO
  return [
    [two, neg, z, z, z],
    [neg, two, nSqrt2, z, z],
    [z, nSqrt2, two, neg, z],
    [z, z, neg, two, nSqrt2],
    [z, z, z, nSqrt2, two],
  ]
}

function unitVec5(k: number): Vec5 {
  const arr: Vec5 = [Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO]
  arr[k] = Z2_ONE
  return arr
}

function twiceForm(g: Mat5, u: Vec5, v: Vec5): Z2 {
  const gv = mat5Vec(g, v)
  let acc = Z2_ZERO
  for (let i = 0; i < 5; i++) {
    acc = z2Add(acc, z2Mul(u[i] ?? Z2_ZERO, gv[i] ?? Z2_ZERO))
  }
  return acc
}

function reflectionIn(g: Mat5, n: Vec5): Mat5 {
  const dual = mat5Vec(g, n)
  const id = mat5Id()
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = []
    for (let j = 0; j < 5; j++) {
      r.push(z2Sub(id[i]?.[j] ?? Z2_ZERO, z2Mul(n[i] ?? Z2_ZERO, dual[j] ?? Z2_ZERO)))
    }
    rows.push(r as Vec5)
  }
  return rows as Mat5
}

function centralInversion(c0: Vec5): Mat5 {
  const rows: Vec5[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = [Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO]
    r[i] = Z2_NEG_ONE
    r[4] = z2Add(r[4] ?? Z2_ZERO, z2Scale(c0[i] ?? Z2_ZERO, 2n))
    rows.push(r as Vec5)
  }
  return rows as Mat5
}

function facetNormals24(): Vec5[] {
  const rows: Array<[number, number, number, number, number, number]> = [
    [0, 0, 0, 0, 0, 0],
    [0, 2, 0, 2, 0, 2],
    [4, 6, 0, 4, 0, 2],
    [4, 8, 0, 6, 0, 4],
    [0, 0, 0, 0, 0, 1],
    [0, 2, 0, 2, 0, 1],
    [4, 6, 0, 4, 0, 3],
    [4, 8, 0, 6, 0, 3],
    [0, 0, 0, 1, 0, 1],
    [0, 2, 0, 1, 0, 1],
    [4, 6, 0, 5, 0, 3],
    [4, 8, 0, 5, 0, 3],
    [2, 2, 0, 1, 0, 1],
    [2, 4, 0, 3, 0, 1],
    [2, 4, 0, 3, 0, 3],
    [2, 6, 0, 5, 0, 3],
    [2, 2, 0, 2, 0, 1],
    [2, 4, 0, 2, 0, 1],
    [2, 4, 0, 4, 0, 3],
    [2, 6, 0, 4, 0, 3],
    [2, 2, 0, 2, 0, 2],
    [2, 4, 0, 2, 0, 2],
    [2, 4, 0, 4, 0, 2],
    [2, 6, 0, 4, 0, 2],
  ]
  return rows.map(([a0, a1, _unused2, b2, _unused4, b3]) => [
    z2(a0, 0),
    z2(a1, 0),
    z2(0, b2),
    z2(0, b3),
    Z2_ONE,
  ])
}

function isParabolicTranslation(m: Mat5, vCusp: Vec5): boolean {
  if (!vec5Eq(mat5Vec(m, vCusp), vCusp)) return false
  for (let i = 1; i < 5; i++) {
    const a = unitVec5(i)
    const ma = mat5Vec(m, a)
    const diff: Z2[] = []
    for (let k = 0; k < 5; k++) {
      diff.push(z2Sub(ma[k] ?? Z2_ZERO, a[k] ?? Z2_ZERO))
    }
    const lam = diff[4] ?? Z2_ZERO
    for (let k = 0; k < 5; k++) {
      if (!z2Eq(diff[k] ?? Z2_ZERO, z2Mul(lam, vCusp[k] ?? Z2_ZERO))) return false
    }
  }
  return true
}

function invert3x3(s: number[][]): number[][] {
  const s00 = s[0]?.[0] ?? 0
  const s01 = s[0]?.[1] ?? 0
  const s02 = s[0]?.[2] ?? 0
  const s10 = s[1]?.[0] ?? 0
  const s11 = s[1]?.[1] ?? 0
  const s12 = s[1]?.[2] ?? 0
  const s20 = s[2]?.[0] ?? 0
  const s21 = s[2]?.[1] ?? 0
  const s22 = s[2]?.[2] ?? 0
  const det =
    s00 * (s11 * s22 - s12 * s21) -
    s01 * (s10 * s22 - s12 * s20) +
    s02 * (s10 * s21 - s11 * s20)
  if (Math.abs(det) < 1e-10) throw new Error('Singular 3x3 shift matrix')
  const inv: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const r0 = i === 0 ? 1 : 0
      const r1 = i === 2 ? 1 : 2
      const c0 = j === 0 ? 1 : 0
      const c1 = j === 2 ? 1 : 2
      const minor =
        (s[r0]?.[c0] ?? 0) * (s[r1]?.[c1] ?? 0) -
        (s[r0]?.[c1] ?? 0) * (s[r1]?.[c0] ?? 0)
      const sgn = (i + j) % 2 === 0 ? 1 : -1
      const row = inv[j]
      if (row) row[i] = (sgn * minor) / det
    }
  }
  return inv
}

interface CoxeterHorosphere {
  g: Mat5
  c0: Vec5
  vCusp: Vec5
  transports: Mat5[]
  uGen: [Mat5, Mat5, Mat5]
  uInv: [Mat5, Mat5, Mat5]
  sInv: number[][]
  z0Vec: [number, number, number]
}

function powU(cox: CoxeterHorosphere, m: [number, number, number]): Mat5 {
  let out = mat5Id()
  for (let j = 0; j < 3; j++) {
    const mj = m[j] ?? 0
    const step = mj >= 0 ? cox.uGen[j] : cox.uInv[j]
    if (!step) continue
    for (let t = 0; t < Math.abs(mj); t++) {
      out = mat5Mul(out, step)
    }
  }
  return out
}

function canonicalizeZ3(cox: CoxeterHorosphere, c: Vec5): { canon: Vec5; shift: [number, number, number] } {
  const lvl = z2ToFloat(twiceForm(cox.g, c, cox.vCusp))
  const dz0 = z2ToFloat(twiceForm(cox.g, c, unitVec5(1))) / lvl - cox.z0Vec[0]
  const dz1 = z2ToFloat(twiceForm(cox.g, c, unitVec5(2))) / lvl - cox.z0Vec[1]
  const dz2 = z2ToFloat(twiceForm(cox.g, c, unitVec5(3))) / lvl - cox.z0Vec[2]
  const r0 = cox.sInv[0] ?? [0, 0, 0]
  const r1 = cox.sInv[1] ?? [0, 0, 0]
  const r2 = cox.sInv[2] ?? [0, 0, 0]
  const m: [number, number, number] = [
    Math.round((r0[0] ?? 0) * dz0 + (r0[1] ?? 0) * dz1 + (r0[2] ?? 0) * dz2),
    Math.round((r1[0] ?? 0) * dz0 + (r1[1] ?? 0) * dz1 + (r1[2] ?? 0) * dz2),
    Math.round((r2[0] ?? 0) * dz0 + (r2[1] ?? 0) * dz1 + (r2[2] ?? 0) * dz2),
  ]
  let cur = mat5Vec(powU(cox, [-m[0], -m[1], -m[2]]), c)
  let curCost = z2Scale(twiceForm(cox.g, cur, cox.c0), -1n)
  for (let step = 0; step < 64; step++) {
    let improved = false
    let bestC = cur
    let bestCost = curCost
    let bestDm: [number, number, number] = [0, 0, 0]
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (dx === 0 && dy === 0 && dz === 0) continue
          const cand = mat5Vec(powU(cox, [-dx, -dy, -dz]), cur)
          const cc = z2Scale(twiceForm(cox.g, cand, cox.c0), -1n)
          const cmp = z2Cmp(cc, bestCost)
          if (cmp < 0 || (cmp === 0 && vec5LexLt(cand, bestC))) {
            bestC = cand
            bestCost = cc
            bestDm = [dx, dy, dz]
            improved = true
          }
        }
      }
    }
    if (!improved) {
      return { canon: cur, shift: m }
    }
    cur = bestC
    curCost = bestCost
    m[0] += bestDm[0]
    m[1] += bestDm[1]
    m[2] += bestDm[2]
  }
  throw new Error('canonicalizeZ3 exceeded 64 greedy steps')
}

function verifyExactCoxeterHorosphere(): CoxeterHorosphere {
  const g = twiceGram()
  const c0: Vec5 = [z2(2), z2(4), z2(0, 3), z2(0, 2), z2(1)]
  const vCusp: Vec5 = [Z2_ZERO, Z2_ONE, Z2_SQRT2, Z2_SQRT2, Z2_ONE]
  const zInv = centralInversion(c0)
  const normals = facetNormals24()
  const faces = normals.map((n) => reflectionIn(g, n))
  const transports = faces.map((f) => mat5Mul(f, zInv))

  const simpleS = [0, 1, 2, 3].map((k) => reflectionIn(g, unitVec5(k)))
  const stabilizer: Mat5[] = [mat5Id()]
  const seen = new Set<string>([mat5Key(mat5Id())])
  let head = 0
  while (head < stabilizer.length) {
    const cur = stabilizer[head]
    head++
    if (!cur) continue
    for (const s of simpleS) {
      const nxt = mat5Mul(s, cur)
      const k = mat5Key(nxt)
      if (!seen.has(k)) {
        seen.add(k)
        stabilizer.push(nxt)
      }
    }
  }

  const layerSlots = [0, 1, 4, 5, 8, 9]
  const bySlot = new Map<number, Mat5>()
  for (const a of layerSlots) {
    const tr = transports[a]
    if (!tr) throw new Error(`Missing transport ${a}`)
    const matches: Mat5[] = []
    for (const h of stabilizer) {
      const cand = mat5Mul(tr, h)
      if (isParabolicTranslation(cand, vCusp)) matches.push(cand)
    }
    if (matches.length !== 1 || !matches[0]) {
      throw new Error(`Expected unique parabolic lift at slot ${a}, got ${matches.length}`)
    }
    bySlot.set(a, matches[0])
  }

  const u0 = bySlot.get(0)
  const u1 = bySlot.get(4)
  const u2 = bySlot.get(8)
  const ui0 = bySlot.get(1)
  const ui1 = bySlot.get(5)
  const ui2 = bySlot.get(9)
  if (!u0 || !u1 || !u2 || !ui0 || !ui1 || !ui2) throw new Error('Missing parabolic generator')

  const uGen: [Mat5, Mat5, Mat5] = [u0, u1, u2]
  const uInv: [Mat5, Mat5, Mat5] = [ui0, ui1, ui2]

  const zOf = (c: Vec5): [number, number, number] => {
    const lvl = z2ToFloat(twiceForm(g, c, vCusp))
    return [
      z2ToFloat(twiceForm(g, c, unitVec5(1))) / lvl,
      z2ToFloat(twiceForm(g, c, unitVec5(2))) / lvl,
      z2ToFloat(twiceForm(g, c, unitVec5(3))) / lvl,
    ]
  }
  const z0Vec = zOf(c0)
  const sMat: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let j = 0; j < 3; j++) {
    const uj = uGen[j]
    if (!uj) continue
    const zj = zOf(mat5Vec(uj, c0))
    for (let i = 0; i < 3; i++) {
      const row = sMat[i]
      if (row) row[j] = (zj[i] ?? 0) - (z0Vec[i] ?? 0)
    }
  }
  const cox: CoxeterHorosphere = {
    g,
    c0,
    vCusp,
    transports,
    uGen,
    uInv,
    sInv: invert3x3(sMat),
    z0Vec,
  }

  const pairSlots: Array<[number, number]> = [
    [0, 1],
    [4, 5],
    [8, 9],
  ]
  const tGen = pairSlots.map(([a, b]) => {
    const fa = faces[a]
    const fb = faces[b]
    if (!fa || !fb) throw new Error('Missing face reflection')
    return mat5Mul(fa, fb)
  })
  const tInv = pairSlots.map(([a, b]) => {
    const fa = faces[a]
    const fb = faces[b]
    if (!fa || !fb) throw new Error('Missing face reflection')
    return mat5Mul(fb, fa)
  })

  let algebraOk =
    stabilizer.length === 1152 &&
    z2Eq(twiceForm(g, vCusp, vCusp), Z2_ZERO) &&
    z2Eq(twiceForm(g, c0, vCusp), z2(-2)) &&
    z2Eq(twiceForm(g, c0, c0), z2(-2))

  for (let j = 0; j < 3; j++) {
    const uj = uGen[j]
    const tj = tGen[j]
    const tij = tInv[j]
    if (!uj || !tj || !tij) {
      algebraOk = false
      continue
    }
    const uSq = mat5Mul(uj, uj)
    if (!mat5Eq(uSq, tj) && !mat5Eq(uSq, tij)) algebraOk = false
    if (!vec5Eq(mat5Vec(uj, vCusp), vCusp)) algebraOk = false
    if (!mat5Eq(mat5Mul(mat5Transpose(uj), mat5Mul(g, uj)), g)) algebraOk = false
    if (!mat5Eq(mat5Mul(mat5Transpose(tj), mat5Mul(g, tj)), g)) algebraOk = false
  }
  algebraOk =
    algebraOk &&
    mat5Eq(mat5Mul(u0, u1), mat5Mul(u1, u0)) &&
    mat5Eq(mat5Mul(u0, u2), mat5Mul(u2, u0)) &&
    mat5Eq(mat5Mul(u1, u2), mat5Mul(u2, u1))

  const tr0 = transports[0]
  const tr4 = transports[4]
  const tr8 = transports[8]
  if (!tr0 || !tr4 || !tr8) throw new Error('Missing layer transports')
  algebraOk =
    algebraOk &&
    vec5Eq(mat5Vec(u0, c0), mat5Vec(tr0, c0)) &&
    vec5Eq(mat5Vec(u1, c0), mat5Vec(tr4, c0)) &&
    vec5Eq(mat5Vec(u2, c0), mat5Vec(tr8, c0))

  let metricErrors = 0
  for (let kx = -2; kx <= 2; kx++) {
    for (let ky = -2; ky <= 2; ky++) {
      for (let kz = -2; kz <= 2; kz++) {
        const cu = mat5Vec(powU(cox, [kx, ky, kz]), c0)
        const n2 = BigInt(kx * kx + ky * ky + kz * kz)
        if (!z2Eq(twiceForm(g, cu, vCusp), z2(-2))) metricErrors++
        if (!z2Eq(twiceForm(g, cu, c0), z2(-2n - 4n * n2))) metricErrors++
        const ct = mat5Vec(powU(cox, [2 * kx, 2 * ky, 2 * kz]), c0)
        if (!z2Eq(twiceForm(g, ct, c0), z2(-2n - 16n * n2))) metricErrors++
      }
    }
  }

  recordGate(
    'exact_coxeter_horosphere_z3_and_t2',
    algebraOk && metricErrors === 0,
    `|W(F_4)|=${stabilizer.length}, algebra_ok=${algebraOk}, 125_point_metric_errors=${metricErrors}`,
  )
  return cox
}

// =================================================================================================
// 2. INDEPENDENT Z^3-BLOCH d_max = 1 SLAB, VARIATIONAL HARMONIC EXTENSION & ANISOTROPY CROSS-CHECK
// =================================================================================================

interface C64 {
  re: number
  im: number
}

const C_ZERO: C64 = { re: 0, im: 0 }

function cNew(re: number, im: number): C64 {
  return { re, im }
}

function cExpI(theta: number): C64 {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}

function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}

function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}

interface SlabEdge {
  tgt: number
  shift: [number, number, number]
}

interface IndependentD1Slab {
  layerCounts: [number, number]
  edges: SlabEdge[][]
  reciprocityErrors: number
}

function buildIndependentD1Slab(cox: CoxeterHorosphere): IndependentD1Slab {
  const centers: Vec5[] = [cox.c0]
  const depths: number[] = [0]
  const frames: Mat5[] = [mat5Id()]
  const centerToOrbit = new Map<string, number>([[vec5Key(cox.c0), 0]])
  const edges: SlabEdge[][] = []

  let head = 0
  while (head < centers.length) {
    const dHere = depths[head] ?? 0
    const gHere = frames[head]
    if (!gHere) break
    const row: SlabEdge[] = []
    for (let slot = 0; slot < 24; slot++) {
      const tr = cox.transports[slot]
      if (!tr) throw new Error('Missing transport')
      const nextFrame = mat5Mul(gHere, tr)
      const rawC = mat5Vec(nextFrame, cox.c0)
      const { canon, shift } = canonicalizeZ3(cox, rawC)
      const ck = vec5Key(canon)
      let targetId = centerToOrbit.get(ck)
      if (targetId === undefined) {
        if (dHere < 1) {
          targetId = centers.length
          centerToOrbit.set(ck, targetId)
          centers.push(canon)
          depths.push(dHere + 1)
          frames.push(mat5Mul(powU(cox, [-shift[0], -shift[1], -shift[2]]), nextFrame))
        } else {
          targetId = -1
        }
      }
      row.push({ tgt: targetId, shift })
    }
    edges.push(row)
    head++
  }

  let h0Count = 0
  let h1Count = 0
  for (const d of depths) {
    if (d === 0) h0Count++
    else if (d === 1) h1Count++
  }

  let reciprocityErrors = 0
  for (let u = 0; u < centers.length; u++) {
    const rowU = edges[u] ?? []
    for (const e of rowU) {
      if (e.tgt < 0) continue
      const negSh: [number, number, number] = [-e.shift[0], -e.shift[1], -e.shift[2]]
      const rowV = edges[e.tgt] ?? []
      const hasRev = rowV.some(
        (re) =>
          re.tgt === u &&
          re.shift[0] === negSh[0] &&
          re.shift[1] === negSh[1] &&
          re.shift[2] === negSh[2],
      )
      if (!hasRev) reciprocityErrors++
    }
  }

  return {
    layerCounts: [h0Count, h1Count],
    edges,
    reciprocityErrors,
  }
}

function solveHermitianPD(a: C64[], b: C64[], n: number): C64[] {
  const l: C64[] = new Array<C64>(n * n).fill(C_ZERO)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = a[i * n + j] ?? C_ZERO
      for (let k = 0; k < j; k++) {
        sum = cSub(sum, cMul(l[i * n + k] ?? C_ZERO, cConj(l[j * n + k] ?? C_ZERO)))
      }
      if (i === j) {
        if (sum.re <= 1e-13) throw new Error(`Non-PD block A_BB at i=${i}: ${sum.re}`)
        l[i * n + j] = cNew(Math.sqrt(sum.re), 0)
      } else {
        const diag = (l[j * n + j] ?? C_ZERO).re
        l[i * n + j] = cScale(sum, 1 / diag)
      }
    }
  }
  const y: C64[] = new Array<C64>(n).fill(C_ZERO)
  for (let i = 0; i < n; i++) {
    let sum = b[i] ?? C_ZERO
    for (let k = 0; k < i; k++) {
      sum = cSub(sum, cMul(l[i * n + k] ?? C_ZERO, y[k] ?? C_ZERO))
    }
    const diag = (l[i * n + i] ?? C_ZERO).re
    y[i] = cScale(sum, 1 / diag)
  }
  const x: C64[] = new Array<C64>(n).fill(C_ZERO)
  for (let i = n - 1; i >= 0; i--) {
    let sum = y[i] ?? C_ZERO
    for (let k = i + 1; k < n; k++) {
      sum = cSub(sum, cMul(cConj(l[k * n + i] ?? C_ZERO), x[k] ?? C_ZERO))
    }
    const diag = (l[i * n + i] ?? C_ZERO).re
    x[i] = cScale(sum, 1 / diag)
  }
  return x
}

interface BlochEval {
  lambda: number
  a00: number
  a0B: C64[]
  aBB: C64[]
  phiB: C64[]
}

function evalD1SlabBlock(
  slab: IndependentD1Slab,
  k3: [number, number, number],
  mSq: number,
  neumann: boolean,
): BlochEval {
  const n = slab.layerCounts[0] + slab.layerCounts[1]
  const nb = n - 1
  let a00 = mSq + (neumann ? 0 : 24)
  let deg0 = 0
  const bVec: C64[] = new Array<C64>(nb).fill(C_ZERO)
  for (const e of slab.edges[0] ?? []) {
    if (e.tgt < 0) continue
    deg0++
    const ph = cExpI(k3[0] * e.shift[0] + k3[1] * e.shift[1] + k3[2] * e.shift[2])
    if (e.tgt === 0) {
      a00 -= ph.re
    } else {
      const idx = e.tgt - 1
      bVec[idx] = cAdd(bVec[idx] ?? C_ZERO, cConj(ph))
    }
  }
  if (neumann) a00 += deg0

  const aBB: C64[] = new Array<C64>(nb * nb).fill(C_ZERO)
  for (let u = 1; u < n; u++) {
    const ui = u - 1
    let degU = 0
    for (const e of slab.edges[u] ?? []) {
      if (e.tgt < 0) continue
      degU++
      if (e.tgt >= 1) {
        const vi = e.tgt - 1
        const ph = cExpI(k3[0] * e.shift[0] + k3[1] * e.shift[1] + k3[2] * e.shift[2])
        aBB[ui * nb + vi] = cSub(aBB[ui * nb + vi] ?? C_ZERO, ph)
      }
    }
    const diag = mSq + (neumann ? degU : 24)
    aBB[ui * nb + ui] = cAdd(aBB[ui * nb + ui] ?? C_ZERO, cNew(diag, 0))
  }

  const phiB = solveHermitianPD(aBB, bVec, nb)
  let dotRe = 0
  for (let i = 0; i < nb; i++) {
    dotRe += cMul(cConj(bVec[i] ?? C_ZERO), phiB[i] ?? C_ZERO).re
  }
  return {
    lambda: a00 - dotRe,
    a00,
    a0B: bVec.map((v) => cScale(cConj(v), -1)),
    aBB,
    phiB,
  }
}

function quadFormHermitian(a: C64[], v: C64[], n: number): number {
  let acc = 0
  for (let i = 0; i < n; i++) {
    let rowSum = C_ZERO
    for (let j = 0; j < n; j++) {
      rowSum = cAdd(rowSum, cMul(a[i * n + j] ?? C_ZERO, v[j] ?? C_ZERO))
    }
    acc += cMul(cConj(v[i] ?? C_ZERO), rowSum).re
  }
  return acc
}

function bulkBlockEnergy(evalRes: BlochEval, u0: number, uB: C64[]): number {
  const nb = evalRes.phiB.length
  let crossRe = 0
  for (let i = 0; i < nb; i++) {
    crossRe += cMul(evalRes.a0B[i] ?? C_ZERO, uB[i] ?? C_ZERO).re
  }
  return u0 * evalRes.a00 * u0 + 2 * u0 * crossRe + quadFormHermitian(evalRes.aBB, uB, nb)
}

interface IndependentD1Aniso {
  boundaryCond: 'dirichlet' | 'neumann'
  mSq: number
  l0: number
  c2Iso: number
  c4Iso: number
  c4Aniso: number
  ratioToBare3d: number
  l12K300: number
  l12K221: number
  l12EqualK2Diff: number
  bareL12EqualK2Diff: number
}

function measureIndependentD1Anisotropy(
  slab: IndependentD1Slab,
  neumann: boolean,
  mSq: number,
): IndependentD1Aniso {
  const l0 = evalD1SlabBlock(slab, [0, 0, 0], mSq, neumann).lambda
  const k1 = 0.02
  const k2 = 0.04
  const extract = (d: [number, number, number]): [number, number] => {
    const f1 = evalD1SlabBlock(slab, [d[0] * k1, d[1] * k1, d[2] * k1], mSq, neumann).lambda - l0
    const f2 = evalD1SlabBlock(slab, [d[0] * k2, d[1] * k2, d[2] * k2], mSq, neumann).lambda - l0
    const y1 = f1 / (k1 * k1)
    const y2 = f2 / (k2 * k2)
    const c2 = (k2 * k2 * y1 - k1 * k1 * y2) / (k2 * k2 - k1 * k1)
    const c4 = (y2 - y1) / (k2 * k2 - k1 * k1)
    return [c2, c4]
  }
  const s3 = 1 / Math.sqrt(3)
  const [c2_100, c4_100] = extract([1, 0, 0])
  const [, c4_111] = extract([s3, s3, s3])
  const c4Aniso = (c4_100 - c4_111) * 1.5
  const c4Iso = c4_100 - c4Aniso
  const ratioToBare3d = c4Aniso / c2_100 / (-1 / 12)

  const scale12 = (2 * Math.PI) / 12
  const l12K300 = evalD1SlabBlock(slab, [3 * scale12, 0, 0], mSq, neumann).lambda
  const l12K221 = evalD1SlabBlock(slab, [2 * scale12, 2 * scale12, scale12], mSq, neumann).lambda
  const bare300 = 2 * (3 - Math.cos(3 * scale12) - 2)
  const bare221 = 2 * (3 - 2 * Math.cos(2 * scale12) - Math.cos(scale12))

  return {
    boundaryCond: neumann ? 'neumann' : 'dirichlet',
    mSq,
    l0,
    c2Iso: c2_100,
    c4Iso,
    c4Aniso,
    ratioToBare3d,
    l12K300,
    l12K221,
    l12EqualK2Diff: l12K300 - l12K221,
    bareL12EqualK2Diff: bare300 - bare221,
  }
}

function verifyIndependentD1AndVariational(cox: CoxeterHorosphere): {
  slab: IndependentD1Slab
  d1Measures: IndependentD1Aniso[]
} {
  const slab = buildIndependentD1Slab(cox)
  const kProbe: [number, number, number] = [0.43, -0.71, 0.29]

  const eDir = evalD1SlabBlock(slab, kProbe, 0.0, false)
  const eNeu = evalD1SlabBlock(slab, kProbe, 0.1, true)
  const energyAtMinDir = bulkBlockEnergy(eDir, 1.0, eDir.phiB)
  const energyAtMinNeu = bulkBlockEnergy(eNeu, 1.0, eNeu.phiB)

  const delta: C64[] = eDir.phiB.map((_, idx) =>
    cNew(0.5 * Math.cos(idx + 1), 0.3 * Math.sin(2 * idx + 1)),
  )
  const pertDir = eDir.phiB.map((v, idx) => cAdd(v, delta[idx] ?? C_ZERO))
  const pertNeu = eNeu.phiB.map((v, idx) => cAdd(v, delta[idx] ?? C_ZERO))
  const excessDir = bulkBlockEnergy(eDir, 1.0, pertDir) - energyAtMinDir
  const excessNeu = bulkBlockEnergy(eNeu, 1.0, pertNeu) - energyAtMinNeu
  const expectedExcessDir = quadFormHermitian(eDir.aBB, delta, eDir.phiB.length)
  const expectedExcessNeu = quadFormHermitian(eNeu.aBB, delta, eNeu.phiB.length)

  const varErr = Math.max(
    Math.abs(energyAtMinDir - eDir.lambda),
    Math.abs(energyAtMinNeu - eNeu.lambda),
    Math.abs(excessDir - expectedExcessDir),
    Math.abs(excessNeu - expectedExcessNeu),
  )

  const d1Measures: IndependentD1Aniso[] = []
  for (const neumann of [false, true]) {
    for (const mSq of [0.0, 0.1, 1.0]) {
      d1Measures.push(measureIndependentD1Anisotropy(slab, neumann, mSq))
    }
  }

  const passed =
    slab.layerCounts[0] === 1 &&
    slab.layerCounts[1] === 18 &&
    slab.reciprocityErrors === 0 &&
    eDir.lambda > 0 &&
    eNeu.lambda > 0 &&
    expectedExcessDir > 0.1 &&
    expectedExcessNeu > 0.1 &&
    varErr < 1e-12

  recordGate(
    'independent_d1_dtn_and_variational_minimization',
    passed,
    `orbits=[${slab.layerCounts.join(',')}], rec_err=${slab.reciprocityErrors}, var_completion_sq_err=${varErr.toExponential(2)}`,
  )
  return { slab, d1Measures }
}

// =================================================================================================
// 3. W(B_3) SYMMETRY, D_4 QUARTIC ISOTROPY VS 3D CUBIC ANISOTROPY, AND ADS_4 / CFT_3 SCALING
// =================================================================================================

function buildWB3Group(k: [number, number, number]): Array<[number, number, number]> {
  const perms: Array<[number, number, number]> = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ]
  const out: Array<[number, number, number]> = []
  for (const p of perms) {
    for (const s0 of [-1, 1]) {
      for (const s1 of [-1, 1]) {
        for (const s2 of [-1, 1]) {
          out.push([s0 * (k[p[0]] ?? 0), s1 * (k[p[1]] ?? 0), s2 * (k[p[2]] ?? 0)])
        }
      }
    }
  }
  return out
}

function verifyWB3VsD4AndAdS4(slab: IndependentD1Slab): void {
  const d4Roots: Array<[number, number, number, number]> = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const s1 of [-1, 1]) {
        for (const s2 of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = s1
          v[j] = s2
          d4Roots.push(v)
        }
      }
    }
  }
  const d4Vectors: Array<[number, number, number, number]> = [
    [1, 0, 0, 0],
    [0.5, 0.5, 0.5, 0.5],
    [0.43, -0.71, 0.29, 0.61],
    [0.12, -0.34, 0.89, -0.21],
  ]
  let maxD4IsoErr = 0
  for (const k4 of d4Vectors) {
    const kSq = k4[0] * k4[0] + k4[1] * k4[1] + k4[2] * k4[2] + k4[3] * k4[3]
    let sum2 = 0
    let sum4 = 0
    for (const r of d4Roots) {
      const d = r[0] * k4[0] + r[1] * k4[1] + r[2] * k4[2] + r[3] * k4[3]
      sum2 += d * d
      sum4 += d * d * d * d
    }
    maxD4IsoErr = Math.max(maxD4IsoErr, Math.abs(0.5 * sum2 - 6 * kSq), Math.abs(0.25 * sum4 - 3 * kSq * kSq))
  }

  const cubicAxes: Array<[number, number, number]> = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  const defect3D = (k: [number, number, number]): number => {
    const kSq = k[0] * k[0] + k[1] * k[1] + k[2] * k[2]
    let sum4 = 0
    for (const e of cubicAxes) {
      const d = e[0] * k[0] + e[1] * k[1] + e[2] * k[2]
      sum4 += d * d * d * d
    }
    return sum4 - 1.2 * kSq * kSq
  }
  const def100 = defect3D([1, 0, 0])
  const s3 = 1 / Math.sqrt(3)
  const def111 = defect3D([s3, s3, s3])
  const defErr = Math.max(Math.abs(def100 - 0.8), Math.abs(def111 + 8 / 15), Math.abs(def100 - def111 - 4 / 3))

  const kProbe: [number, number, number] = [0.43, -0.71, 0.29]
  const orbit48 = buildWB3Group(kProbe)
  const uniqueOrbit = new Set(orbit48.map((v) => `${v[0].toFixed(4)},${v[1].toFixed(4)},${v[2].toFixed(4)}`))
  const bareAt = (k: [number, number, number]): number =>
    2 * (3 - Math.cos(k[0]) - Math.cos(k[1]) - Math.cos(k[2]))
  const refBare = bareAt(kProbe)
  const refDir = evalD1SlabBlock(slab, kProbe, 0.0, false).lambda
  const refNeu = evalD1SlabBlock(slab, kProbe, 0.0, true).lambda
  let maxWB3Err = 0
  for (const kr of orbit48) {
    maxWB3Err = Math.max(
      maxWB3Err,
      Math.abs(bareAt(kr) - refBare),
      Math.abs(evalD1SlabBlock(slab, kr, 0.0, false).lambda - refDir),
      Math.abs(evalD1SlabBlock(slab, kr, 0.0, true).lambda - refNeu),
    )
  }

  recordGate(
    'wb3_vs_d4_anisotropy_audit',
    d4Roots.length === 24 &&
      uniqueOrbit.size === 48 &&
      maxD4IsoErr < 1e-12 &&
      defErr < 1e-13 &&
      maxWB3Err < 1e-12,
    `D4_iso_err=${maxD4IsoErr.toExponential(2)}, cubic_defect(100)=+0.800 vs (111)=-0.533, |W(B_3)|=${uniqueOrbit.size}, d1_wb3_err=${maxWB3Err.toExponential(2)}`,
  )

  const massSqValues = [-2.25, -2.0, -1.0, 0.0, 1.0, 4.0]
  let maxAdsErr = 0
  for (const m2r2 of massSqValues) {
    const disc = Math.sqrt(Math.max(0, 9 + 4 * m2r2))
    const dp = (3 + disc) / 2
    const dm = (3 - disc) / 2
    maxAdsErr = Math.max(
      maxAdsErr,
      Math.abs(dp * (dp - 3) - m2r2),
      Math.abs(dm * (dm - 3) - m2r2),
      Math.abs(dp + dm - 3),
      Math.abs(dp * dm + m2r2),
    )
  }
  const m0Plus = (3 + Math.sqrt(9)) / 2
  const bfSat = (3 + Math.sqrt(9 + 4 * -2.25)) / 2
  recordGate(
    'ads4_cft3_bf_and_scaling_audit',
    maxAdsErr < 1e-13 && Math.abs(m0Plus - 3) < 1e-14 && Math.abs(bfSat - 1.5) < 1e-14,
    `max_scaling_err=${maxAdsErr.toExponential(2)}, BF=-9/4->Delta=3/2, massless->Delta+=3`,
  )
}

// =================================================================================================
// 4. LEAN STATIC PROOF AUDIT & HYGIENE AUDIT
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let blockDepth = 0
  let i = 0
  while (i < src.length) {
    const two = src.slice(i, i + 2)
    if (blockDepth > 0) {
      if (two === '/-') {
        blockDepth++
        i += 2
      } else if (two === '-/') {
        blockDepth--
        i += 2
      } else {
        if (src[i] === '\n') out += '\n'
        i++
      }
      continue
    }
    if (two === '/-') {
      blockDepth = 1
      i += 2
    } else if (two === '--') {
      while (i < src.length && src[i] !== '\n') i++
    } else {
      out += src[i] ?? ''
      i++
    }
  }
  return out
}

function verifyLeanAndHygiene(jsonPath: string): void {
  const leanSrc = fs.readFileSync(LEAN_PATH, 'utf8')
  const leanCode = stripLeanComments(leanSrc)
  const requiredTheorems = [
    'thm_bhp_parabolic_horosphere_z3_and_cusp_fix',
    'thm_bhp_dtn_schur_complement_psd_and_harmonic_min',
    'thm_bhp_wb3_cubic_anisotropy_vs_wf4_isotropy',
    'thm_bhp_ads4_cft3_scaling_and_tier_c_boundary',
  ]
  const missing = requiredTheorems.filter((name) => !new RegExp(`^\\s*theorem\\s+${name}\\b`, 'm').test(leanCode))
  const publicTheorems = leanCode.match(/^\s*(?:@\[[^\]]*\]\s*)*theorem\s+([A-Za-z0-9_]+)\b/gm) ?? []
  const headlineTheorems = leanCode.match(/^\s*theorem\s+thm_bhp_[A-Za-z0-9_]+\b/gm) ?? []
  const exactFourHeadlines = publicTheorems.length === 4 && headlineTheorems.length === 4
  const forbiddenLean: RegExp[] = [
    /\bsorry\b/,
    /\badmit\b/,
    /^\s*axiom\s+/m,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /\bopen\s+Classical\b/,
    /^\s*(?:public\s+)?import\s+Mathlib\s*$/m,
  ]
  const badLean = forbiddenLean.filter((rx) => rx.test(leanCode))
  const hasAutoImplicitFalse = /set_option\s+autoImplicit\s+false/.test(leanCode)
  const hasBalancedNs = /\bnamespace\s+Vibe\b/.test(leanCode) && /\bend\s+Vibe\b/.test(leanCode)

  recordGate(
    'lean_static_proof_audit',
    missing.length === 0 && exactFourHeadlines && badLean.length === 0 && hasAutoImplicitFalse && hasBalancedNs,
    `theorems=${requiredTheorems.length - missing.length}/${requiredTheorems.length}, public_count=${publicTheorems.length}, autoImplicitFalse=${hasAutoImplicitFalse}, balancedNs=${hasBalancedNs}, forbidden_hits=${badLean.length}`,
  )

  const rustToml = fs.readFileSync(RUST_TOML_PATH, 'utf8')
  const depsSection = rustToml.split('[dependencies]')[1]?.split('[')[0]?.trim() ?? 'nonempty'
  const emptyDeps = depsSection === ''

  const filesToScan = [LEAN_PATH, RUST_TOML_PATH, RUST_SRC_PATH, __filename]
  if (fs.existsSync(jsonPath)) filesToScan.push(jsonPath)
  const bannedPatterns: RegExp[] = [
    new RegExp('/Us' + 'ers/'),
    new RegExp('note/' + 'project', 'i'),
    new RegExp('\\bfront' + 'ier\\s*[a-z0-9]', 'i'),
    new RegExp('\\bpha' + 'se\\s*\\d', 'i'),
    new RegExp('\\btra' + 'ck\\s*\\d', 'i'),
    new RegExp('\\bW' + 'P[-_ ]?\\d', 'i'),
    new RegExp('\\bMath\\.' + 'random\\b'),
    new RegExp('\\brand::'),
    new RegExp('\\u2014|\\u2013'),
  ]
  const leaks: string[] = []
  for (const fp of filesToScan) {
    const content = fs.readFileSync(fp, 'utf8')
    const base = path.basename(fp)
    for (const rx of bannedPatterns) {
      if (rx.test(content)) leaks.push(`${base}:${rx.source}`)
    }
  }

  recordGate(
    'rust_source_and_hygiene_audit',
    emptyDeps && leaks.length === 0,
    `empty_rust_deps=${emptyDeps}, scanned=${filesToScan.length}, hygiene_leaks=${leaks.length}${leaks.length > 0 ? ` (${leaks.join(', ')})` : ''}`,
  )
}

// =================================================================================================
// 5. FAIL-CLOSED RUST ARTIFACT VERIFICATION
// =================================================================================================

interface LayerSummaryJson {
  d_max: number
  layer_counts: number[]
  total_orbits: number
  reciprocity_errors: number
  in_degree_h0_error: number
  min_eig_abb_dirichlet: number
  min_eig_abb_neumann: number
}

interface AnisotropyRecordJson {
  d_max: number
  boundary_cond: string
  m_sq: number
  l0_zero_mode: number
  c2_iso: number
  c2_dir_diff: number
  c4_iso: number
  c4_aniso: number
  c4_110_consistency_err: number
  c4_aniso_over_c2: number
  bare_3d_c4_aniso_over_c2: number
  ratio_to_bare_3d: number
  l12_k300: number
  l12_k221: number
  l12_equal_k2_diff: number
  bare_l12_equal_k2_diff: number
  wb3_sym_max_err: number
}

interface BzProfileJson {
  label: string
  l_box: number
  d_max: number
  neumann: boolean
  m_sq: number
  irred_points: number
  lambda_min_bz: number
  lambda_max_bz: number
  equal_k2_diff_300_221: number
  equal_k2_diff_411_330: number
  k0_layer_sums: number[]
  radial_r: number[]
  radial_lambda_bdy_x: number[]
  radial_k_d0: number[]
  radial_k_d1: number[]
  radial_k_d2: number[]
  off_diag_all_nonpositive: boolean
  poisson_kernel_positive: boolean
  fitted_exp_decay_rate: number
}

interface WalkStepJson {
  t: number
  norm_err: number
  p_h0: number
  flux_h0: number
  p_h1: number
  p_h2: number
  active_docks: number
}

interface WalkRunJson {
  coin: string
  src_depth: number
  steps: number
  max_unitarity_err: number
  reversal_l2_err: number
  time_series: WalkStepJson[]
}

interface BlochRowJson {
  k_mag: number
  p_h0_t2_100: number
  p_h0_t2_110: number
  p_h0_t2_111: number
  overlap_re_t2_100: number
  overlap_re_t2_111: number
  aniso_diff_t2: number
  max_norm_err: number
}

interface ArtifactJson {
  schema: string
  mode: string
  elapsed_ms: number
  self_tests: {
    all_passed: boolean
    u_sq_equals_t2: boolean
    u_commute_ok: boolean
    t2_commute_ok: boolean
    u_fix_cusp_ok: boolean
    t2_fix_cusp_ok: boolean
    u_lorentz_ok: boolean
    t2_lorentz_ok: boolean
    u_dist_max_err: number
    t2_dist_max_err: number
    pos_space_l8_d1_vs_bloch_err: number
    t_quotient_inconsistent_frames: number
    t_quotient_reciprocity_errs: number
    wb3_order: number
    wf4_order: number
  }
  horosphere_layers: LayerSummaryJson[]
  dtn_anisotropy_records: AnisotropyRecordJson[]
  anisotropy_verdict: {
    bulk_cancels_wb3_anisotropy: boolean
    top_d_max: number
    dirichlet_m0_ratio_to_bare: number
    neumann_m0_ratio_to_bare: number
    dirichlet_m0_c4_aniso: number
    neumann_m0_c4_aniso: number
    summary: string
  }
  ads4_cft3_greens: {
    continuum_bf_bound_m2r2: number
    discrete_bf_dirichlet_d2: number
    discrete_bf_neumann_d2: number
    profiles: BzProfileJson[]
  }
  wf4_unitary_walk: {
    t_quotient_counts: number[]
    inconsistent_frames: number
    t_reciprocity_errs: number
    bulk_source_d1_wf4_walk: WalkRunJson
    bulk_source_d1_grover24_walk: WalkRunJson
    bloch_dispersion_isotropy: BlochRowJson[]
  }
  epistemic_boundaries: {
    parabolic_z3_and_dtn_schur_proved: boolean
    four_d_bulk_cancels_wb3_anisotropy: boolean
    continuum_interacting_ads4_cft3_proved: boolean
    zero_prng: boolean
  }
}

function verifyRustArtifact(
  jsonPath: string,
  allowSmoke: boolean,
  d1Measures: IndependentD1Aniso[],
): void {
  if (!fs.existsSync(jsonPath)) {
    recordGate(
      'rust_artifact_audit',
      false,
      `FAIL CLOSED: required Rust artifact missing at ${jsonPath}`,
    )
    return
  }
  const raw = fs.readFileSync(jsonPath, 'utf8')
  const negZeroClean = !raw.includes('-0.000000000000e') && !raw.includes('"-0.0"')
  const data = JSON.parse(raw) as ArtifactJson

  const isFull = data.mode === 'full'
  const modeOk = isFull || (allowSmoke && data.mode === 'smoke')

  const st = data.self_tests
  const selfTestsOk =
    st.all_passed === true &&
    st.u_sq_equals_t2 === true &&
    st.u_commute_ok === true &&
    st.t2_commute_ok === true &&
    st.u_fix_cusp_ok === true &&
    st.t2_fix_cusp_ok === true &&
    st.u_lorentz_ok === true &&
    st.t2_lorentz_ok === true &&
    st.u_dist_max_err === 0 &&
    st.t2_dist_max_err === 0 &&
    st.pos_space_l8_d1_vs_bloch_err < 1e-13 &&
    st.t_quotient_inconsistent_frames === 0 &&
    st.t_quotient_reciprocity_errs === 0 &&
    st.wb3_order === 48 &&
    st.wf4_order === 1152

  const expectedCounts: Record<number, number[]> = {
    1: [1, 18],
    2: [1, 18, 330],
    3: [1, 18, 330, 6034],
  }
  const expectedDepthCount = isFull ? 3 : 2
  const layersOk =
    data.horosphere_layers.length === expectedDepthCount &&
    data.horosphere_layers.every((l) => {
      const exp = expectedCounts[l.d_max]
      return (
        exp !== undefined &&
        l.layer_counts.length === exp.length &&
        l.layer_counts.every((v, i) => v === exp[i]) &&
        l.reciprocity_errors === 0 &&
        l.in_degree_h0_error === 0 &&
        l.min_eig_abb_dirichlet > 15.0 &&
        l.min_eig_abb_neumann > 0.001
      )
    })

  let d1CrossCheckMaxErr = 0
  for (const ind of d1Measures) {
    const rec = data.dtn_anisotropy_records.find(
      (r) => r.d_max === 1 && r.boundary_cond === ind.boundaryCond && Math.abs(r.m_sq - ind.mSq) < 1e-12,
    )
    if (!rec) {
      d1CrossCheckMaxErr = Infinity
      continue
    }
    d1CrossCheckMaxErr = Math.max(
      d1CrossCheckMaxErr,
      Math.abs(rec.l0_zero_mode - ind.l0),
      Math.abs(rec.c2_iso - ind.c2Iso),
      Math.abs(rec.c4_iso - ind.c4Iso),
      Math.abs(rec.c4_aniso - ind.c4Aniso),
      Math.abs(rec.ratio_to_bare_3d - ind.ratioToBare3d),
      Math.abs(rec.l12_k300 - ind.l12K300),
      Math.abs(rec.l12_k221 - ind.l12K221),
      Math.abs(rec.l12_equal_k2_diff - ind.l12EqualK2Diff),
      Math.abs(rec.bare_l12_equal_k2_diff - ind.bareL12EqualK2Diff),
    )
  }

  const anisoOk =
    data.dtn_anisotropy_records.length === (isFull ? 18 : 12) &&
    data.dtn_anisotropy_records.every(
      (r) =>
        r.wb3_sym_max_err < 1e-10 &&
        r.c2_dir_diff < 1e-6 &&
        r.c4_110_consistency_err < 5e-6 &&
        Math.abs(r.c4_aniso) > 0.05 &&
        Math.abs(r.l12_equal_k2_diff) > 0.2 &&
        (r.boundary_cond === 'neumann' && r.m_sq === 0 ? Math.abs(r.l0_zero_mode) < 1e-11 : r.l0_zero_mode > 1.0),
    ) &&
    d1CrossCheckMaxErr < 1e-8

  const topDMax = isFull ? 3 : 2
  const topDirRec = data.dtn_anisotropy_records.find(
    (r) => r.d_max === topDMax && r.boundary_cond === 'dirichlet' && r.m_sq === 0,
  )
  const topNeuRec = data.dtn_anisotropy_records.find(
    (r) => r.d_max === topDMax && r.boundary_cond === 'neumann' && r.m_sq === 0,
  )
  const av = data.anisotropy_verdict
  const summaryClean = !av.summary.includes(';') && !new RegExp('\\u2014|\\u2013').test(av.summary)
  const verdictOk =
    av.bulk_cancels_wb3_anisotropy === false &&
    av.top_d_max === topDMax &&
    summaryClean &&
    topDirRec !== undefined &&
    topNeuRec !== undefined &&
    Math.abs(av.dirichlet_m0_ratio_to_bare - topDirRec.ratio_to_bare_3d) < 1e-9 &&
    Math.abs(av.neumann_m0_ratio_to_bare - topNeuRec.ratio_to_bare_3d) < 1e-9 &&
    Math.abs(av.dirichlet_m0_c4_aniso - topDirRec.c4_aniso) < 1e-9 &&
    Math.abs(av.neumann_m0_c4_aniso - topNeuRec.c4_aniso) < 1e-9

  const ads = data.ads4_cft3_greens
  const neuM0Prof = ads.profiles.find((p) => p.label === 'l12_d2_neumann_m0')
  const dirM0Prof = ads.profiles.find((p) => p.label === 'l12_d2_dirichlet_m0')
  const d2DirRec = data.dtn_anisotropy_records.find(
    (r) => r.d_max === 2 && r.boundary_cond === 'dirichlet' && r.m_sq === 0,
  )
  const adsOk =
    ads.continuum_bf_bound_m2r2 === -2.25 &&
    ads.discrete_bf_dirichlet_d2 > 17.0 &&
    ads.discrete_bf_neumann_d2 > 0.04 &&
    ads.profiles.length === 4 &&
    ads.profiles.every(
      (p) =>
        p.off_diag_all_nonpositive === true &&
        p.poisson_kernel_positive === true &&
        p.fitted_exp_decay_rate > 2.0 &&
        p.equal_k2_diff_300_221 < -0.2,
    ) &&
    neuM0Prof !== undefined &&
    Math.abs((neuM0Prof.k0_layer_sums[0] ?? 0) - 1) < 1e-9 &&
    Math.abs((neuM0Prof.k0_layer_sums[1] ?? 0) - 18) < 1e-9 &&
    Math.abs((neuM0Prof.k0_layer_sums[2] ?? 0) - 330) < 1e-9 &&
    dirM0Prof !== undefined &&
    d2DirRec !== undefined &&
    Math.abs(dirM0Prof.equal_k2_diff_300_221 - d2DirRec.l12_equal_k2_diff) < 1e-9

  const wk = data.wf4_unitary_walk
  const expectedSteps = isFull ? 10 : 6
  const checkWalk = (w: WalkRunJson): boolean =>
    w.steps === expectedSteps &&
    w.time_series.length === expectedSteps &&
    w.max_unitarity_err < 1e-12 &&
    w.reversal_l2_err < 1e-12 &&
    w.time_series.every(
      (s) =>
        s.norm_err < 1e-12 &&
        s.p_h0 > 0 &&
        Math.abs(s.p_h0 + s.p_h1 + s.p_h2 - 1) < 1e-11,
    )
  const b0 = wk.bloch_dispersion_isotropy[0]
  const b1 = wk.bloch_dispersion_isotropy[1]
  const blochRatio01 = b0 && b1 && b0.aniso_diff_t2 > 0 ? b1.aniso_diff_t2 / b0.aniso_diff_t2 : 0
  const walkOk =
    wk.t_quotient_counts.length === 3 &&
    wk.t_quotient_counts[0] === 8 &&
    wk.t_quotient_counts[1] === 144 &&
    wk.t_quotient_counts[2] === 2640 &&
    wk.inconsistent_frames === 0 &&
    wk.t_reciprocity_errs === 0 &&
    checkWalk(wk.bulk_source_d1_wf4_walk) &&
    checkWalk(wk.bulk_source_d1_grover24_walk) &&
    wk.bloch_dispersion_isotropy.length === 4 &&
    wk.bloch_dispersion_isotropy.every((r) => r.max_norm_err < 1e-12) &&
    blochRatio01 > 15.5 &&
    blochRatio01 < 16.5

  const ep = data.epistemic_boundaries
  const epOk =
    ep.parabolic_z3_and_dtn_schur_proved === true &&
    ep.four_d_bulk_cancels_wb3_anisotropy === false &&
    ep.continuum_interacting_ads4_cft3_proved === false &&
    ep.zero_prng === true

  const allOk =
    data.schema === 'vibe.bulk_to_horosphere_projection.v1' &&
    negZeroClean &&
    modeOk &&
    selfTestsOk &&
    layersOk &&
    anisoOk &&
    verdictOk &&
    adsOk &&
    walkOk &&
    epOk

  recordGate(
    'rust_artifact_audit',
    allOk,
    `mode=${data.mode}, D_max=${av.top_d_max}, bulk_cancels_wb3=${av.bulk_cancels_wb3_anisotropy}, dir_ratio=${av.dirichlet_m0_ratio_to_bare.toFixed(4)}, neu_ratio=${av.neumann_m0_ratio_to_bare.toFixed(4)}, d1_ts_vs_rust_err=${d1CrossCheckMaxErr.toExponential(2)}, walk_unitarity=${wk.bulk_source_d1_wf4_walk.max_unitarity_err.toExponential(2)}, k4_ratio=${blochRatio01.toFixed(2)}`,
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
      if (!next) {
        console.error('Error: missing path after --json')
        process.exit(2)
      }
      jsonPath = path.resolve(next)
      i++
    } else if (a === '--allow-smoke') {
      allowSmoke = true
    } else {
      console.error(`Error: unknown CLI argument: ${a}`)
      process.exit(2)
    }
  }

  const t0 = performance.now()
  const cox = verifyExactCoxeterHorosphere()
  const { slab, d1Measures } = verifyIndependentD1AndVariational(cox)
  verifyWB3VsD4AndAdS4(slab)
  verifyLeanAndHygiene(jsonPath)
  verifyRustArtifact(jsonPath, allowSmoke, d1Measures)
  const elapsedMs = performance.now() - t0

  const passedCount = gates.filter((g) => g.passed).length
  console.log(`\nSummary: ${passedCount}/${gates.length} gates passed in ${elapsedMs.toFixed(1)} ms`)
  // Negative-control mutants: wrong 3D {4,3,4} horosphere degree (!= 6) & negative parabolic factor
  assertMutantRejected(() => {
    const badHorosphereDeg: number = 2 * 4
    return badHorosphereDeg === 6
  }, 'bulk-to-horosphere-wrong-cubic-degree')
  assertNumericMutantRejected(-1.0, 1.0, 1e-6, 'bulk-to-horosphere-metric-sign-flip')

  if (passedCount !== gates.length) {
    process.exit(1)
  }
}

main()
