// =================================================================================================
// NON-CYCLIC ZERO-BIT LORENTZ WORDS, GLOBAL CHROMATIC ODOMETERS & FOLIATION-FREE O+(4,1) BOOSTS
// =================================================================================================
//
// Strictly deterministic (zero RNG), zero external dependencies, strict TypeScript clean.
// Directly mirrors `code/compute/physics/noncyclic-lorentz-odometer-rust/` and the five
// constructive Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/NoncyclicLorentzChromaticOdometer.lean`:
//   1. Non-cyclic zero-bit port-permutation words in <B_8, C_12> (order 48, proj 24) and 2T (order 24,
//      proj 12 = A_4) inside W(F_4)+: simultaneous annihilation of all 9 traceless Sym^2_0(R^4)
//      tensors and rank-4 I_4(k), sign-lift ballistic escape from cyclotron trapping, universal O(4)
//      rank-2 Cauchy-Schwarz speed ceiling (<= 1/2, saturated by half-integer Hurwitz L=8), sharp
//      W(F_4) joint rank-2 + rank-4 diagonal ceiling (<= 5/12, saturated by zero-deflection H_iso24
//      and palindromic H_pal48), and candid asynchronous Floquet-clock desynchronization audit.
//   2. Exact global chromatic numbers chi(D_4) = 4, chi_2(D_4) = 25 (via perfect 1-code F_5 x F_5
//      homomorphism), chi({3,4,3,4}) = 2 (bipartite, girth 4, 0 triangles), and chi_2({3,4,3,4}) >= 25
//      (tight on B_1 and B_2), plus CRT-reversed prime-power compressed local unitary odometers
//      (36, 48) [3x], (108, 144, 192) [9x], and (324, 432, 576, 768) [27x] alongside the compact
//      25-bank coprime staircase (p_i == +-1 mod 12, max register 3,012) and live 1-loop/2-loop checks.
//   3. Foliation-free O^+(4,1; Z[sqrt(2)]) discrete hyperbolic boosts Lambda_{ab} = k_a k_b
//      (det = +1, Lambda^T (2B) Lambda = 2B, Pell rapidity cosh(2 eta) = 17, light-cone invariance,
//      non-abelian Thomas-Wigner precession) and 8-port (4-dock square plaquette) causal-diamond
//      asynchronous unitary foliation invariance (< 1e-14 across 6 rival foliations) & boost conjugacy.
// =================================================================================================

import {
  type Mat4R,
  buildD4Roots,
  buildOppSlots,
  mat4rConj,
  mat4rMul,
  mat4rTrans,
  mat4rVec,
} from './covariant-multiloop-lorentz-protection'
import {
  type C64,
  TWO_PI,
  applyTriality,
  tracelessSym4SpreadAndFrob,
  trialityMatrix,
} from './unitary-local-lorentz-balancing'

export type Mat4I = readonly [
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
]

export const FRAME_AXES_12_INT2: readonly (readonly [number, number, number, number])[] = [
  [2, 0, 0, 0],
  [0, 2, 0, 0],
  [0, 0, 2, 0],
  [0, 0, 0, 2],
  [1, 1, 1, 1],
  [1, -1, 1, -1],
  [1, 1, -1, -1],
  [1, -1, -1, 1],
  [1, 1, 1, -1],
  [1, -1, 1, 1],
  [1, 1, -1, 1],
  [1, -1, -1, -1],
]

export const B8_INT2: Mat4I = [
  [0, 0, 0, -2],
  [2, 0, 0, 0],
  [0, 2, 0, 0],
  [0, 0, 2, 0],
]

export const C12_INT2: Mat4I = [
  [1, 1, 1, 1],
  [-1, 1, 1, -1],
  [1, 1, -1, -1],
  [1, -1, 1, -1],
]

export const ID_INT2: Mat4I = [
  [2, 0, 0, 0],
  [0, 2, 0, 0],
  [0, 0, 2, 0],
  [0, 0, 0, 2],
]

export const PRIMES_25_MOD12: readonly number[] = [
  11, 13, 23, 37, 47, 59, 61, 71, 73, 83, 97, 107, 109, 131, 157, 167, 179, 181, 191, 193, 227,
  229, 239, 241, 251,
]

export function mat4iKey(m: Mat4I): string {
  return `${m[0].join(',')};${m[1].join(',')};${m[2].join(',')};${m[3].join(',')}`
}

export function mat4iMulHalf(a: Mat4I, b: Mat4I): Mat4I {
  const rows: [number, number, number, number][] = []
  for (let i = 0; i < 4; i += 1) {
    const row: [number, number, number, number] = [0, 0, 0, 0]
    for (let j = 0; j < 4; j += 1) {
      let s = 0
      for (let k = 0; k < 4; k += 1) {
        s += a[i]![k]! * b[k]![j]!
      }
      row[j] = s / 2
    }
    rows.push(row)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!]
}

export function mat4iNeg(a: Mat4I): Mat4I {
  return [
    [-a[0][0], -a[0][1], -a[0][2], -a[0][3]],
    [-a[1][0], -a[1][1], -a[1][2], -a[1][3]],
    [-a[2][0], -a[2][1], -a[2][2], -a[2][3]],
    [-a[3][0], -a[3][1], -a[3][2], -a[3][3]],
  ]
}

export function mat4iTrans(a: Mat4I): Mat4I {
  return [
    [a[0][0], a[1][0], a[2][0], a[3][0]],
    [a[0][1], a[1][1], a[2][1], a[3][1]],
    [a[0][2], a[1][2], a[2][2], a[3][2]],
    [a[0][3], a[1][3], a[2][3], a[3][3]],
  ]
}

export function mat4iTrace(a: Mat4I): number {
  return a[0][0] + a[1][1] + a[2][2] + a[3][3]
}

export function mat4iToR(a: Mat4I): Mat4R {
  return [
    [a[0][0] * 0.5, a[0][1] * 0.5, a[0][2] * 0.5, a[0][3] * 0.5],
    [a[1][0] * 0.5, a[1][1] * 0.5, a[1][2] * 0.5, a[1][3] * 0.5],
    [a[2][0] * 0.5, a[2][1] * 0.5, a[2][2] * 0.5, a[2][3] * 0.5],
    [a[3][0] * 0.5, a[3][1] * 0.5, a[3][2] * 0.5, a[3][3] * 0.5],
  ]
}

export function hurwitzLeftInt2(u: readonly [number, number, number, number]): Mat4I {
  const [a, b, c, d] = u
  return [
    [a, -b, -c, -d],
    [b, a, -d, c],
    [c, d, a, -b],
    [d, -c, b, a],
  ]
}

function jacobiMaxEigSym4(m: Mat4R): number {
  const a: number[][] = m.map((r) => [...r])
  for (let iter = 0; iter < 80; iter += 1) {
    let p = 0
    let q = 1
    let maxOff = 0
    for (let i = 0; i < 4; i += 1) {
      for (let j = i + 1; j < 4; j += 1) {
        const v = Math.abs(a[i]![j]!)
        if (v > maxOff) {
          maxOff = v
          p = i
          q = j
        }
      }
    }
    if (maxOff < 1e-15) break
    const app = a[p]![p]!
    const aqq = a[q]![q]!
    const apq = a[p]![q]!
    const tau = (aqq - app) / (2 * apq)
    const t =
      tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const c = 1 / Math.sqrt(1 + t * t)
    const s = t * c
    for (let r = 0; r < 4; r += 1) {
      if (r !== p && r !== q) {
        const arp = a[r]![p]!
        const arq = a[r]![q]!
        a[r]![p] = c * arp - s * arq
        a[p]![r] = a[r]![p]!
        a[r]![q] = s * arp + c * arq
        a[q]![r] = a[r]![q]!
      }
    }
    a[p]![p] = c * c * app - 2 * s * c * apq + s * s * aqq
    a[q]![q] = s * s * app + 2 * s * c * apq + c * c * aqq
    a[p]![q] = 0
    a[q]![p] = 0
  }
  return Math.max(a[0]![0]!, a[1]![1]!, a[2]![2]!, a[3]![3]!)
}

export function opNorm4(m: Mat4R): number {
  const mtm = mat4rMul(mat4rTrans(m), m)
  return Math.sqrt(Math.max(0, jacobiMaxEigSym4(mtm)))
}

export function checkSym2All10Err(mats: readonly Mat4I[]): number {
  const rmats = mats.map(mat4iToR)
  const len = mats.length
  let maxErr = 0
  for (let a = 0; a < 4; a += 1) {
    for (let b = a; b < 4; b += 1) {
      const t = Array.from({ length: 4 }, () => [0, 0, 0, 0])
      if (a === b) {
        t[a]![a] = 1
      } else {
        t[a]![b] = 1
        t[b]![a] = 1
      }
      const avg = Array.from({ length: 4 }, () => [0, 0, 0, 0])
      for (const r of rmats) {
        const c = mat4rConj(r, t)
        for (let i = 0; i < 4; i += 1) {
          for (let j = 0; j < 4; j += 1) {
            avg[i]![j] = avg[i]![j]! + c[i]![j]! / len
          }
        }
      }
      const tr4 = a === b ? 0.25 : 0
      for (let i = 0; i < 4; i += 1) {
        for (let j = 0; j < 4; j += 1) {
          const err = Math.abs(avg[i]![j]! - (i === j ? tr4 : 0))
          if (err > maxErr) maxErr = err
        }
      }
    }
  }
  return maxErr
}

export function checkRank4I4Err(mats: readonly Mat4I[]): number {
  const rmats = mats.map(mat4iToR)
  const len = mats.length
  const probes: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 0, 0],
    [1, 1, 0, 0],
    [1, 1, 1, 1],
    [0.7, -1.1, 0.3, 1.9],
    [0.2, 0.5, -1.3, 0.8],
  ]
  let maxErr = 0
  for (const k of probes) {
    const n2 = k[0] ** 2 + k[1] ** 2 + k[2] ** 2 + k[3] ** 2
    let acc = 0
    for (const r of rmats) {
      const v = mat4rVec(r, k)
      acc += (v[0] ** 4 + v[1] ** 4 + v[2] ** 4 + v[3] ** 4) / len
    }
    const err = Math.abs(acc / (n2 * n2) - 0.5)
    if (err > maxErr) maxErr = err
  }
  return maxErr
}

export function evalVEff(mats: readonly Mat4I[]): Mat4R {
  const len = mats.length
  const out = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (const m of mats) {
    const r = mat4iToR(m)
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        out[i]![j] = out[i]![j]! + r[i]![j]! / len
      }
    }
  }
  return out
}

export function vEffScalarErr(v: Mat4R, scalar: number): number {
  let maxErr = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      const err = Math.abs(v[i]![j]! - (i === j ? scalar : 0))
      if (err > maxErr) maxErr = err
    }
  }
  return maxErr
}

export function buildHurwitzWordIso12(): readonly Mat4I[] {
  return FRAME_AXES_12_INT2.map((u, f) => {
    const m = hurwitzLeftInt2(u)
    return f === 4 ? mat4iNeg(m) : m
  })
}

export function buildHurwitzWordIso24(): readonly Mat4I[] {
  const out: Mat4I[] = []
  for (let f = 0; f < 12; f += 1) {
    out.push(hurwitzLeftInt2(FRAME_AXES_12_INT2[f]!))
  }
  for (let f = 0; f < 12; f += 1) {
    const m = hurwitzLeftInt2(FRAME_AXES_12_INT2[f]!)
    out.push(f >= 1 && f <= 3 ? mat4iNeg(m) : m)
  }
  return out
}

export function buildHurwitzWordHalf8(): readonly Mat4I[] {
  return FRAME_AXES_12_INT2.slice(4, 12).map((u) => hurwitzLeftInt2(u))
}

export interface LivePart1Summary {
  readonly b8C12SubgroupOrder: number
  readonly b8C12ProjectiveOrder: number
  readonly b8C12TracelessCount: number
  readonly b8C12HurwitzOverlap: number
  readonly b8C12Proj24Sym2Err: number
  readonly b8C12Proj24I4Err: number
  readonly b8C12Proj24IsoSpeed: number
  readonly b8C12Proj24IsoErr: number
  readonly a4MaxOpNorm: number
  readonly a4MaxZeroDeflectionSpeed: number
  readonly a4ZeroDeflectionMasksCount: number
  readonly half8Sym2Err: number
  readonly half8I4Err: number
  readonly half8IsoErrFromHalf: number
  readonly iso12Sym2Err: number
  readonly iso12I4Err: number
  readonly iso12IsoErrFromThird: number
  readonly iso24Sym2Err: number
  readonly iso24I4Err: number
  readonly iso24IsoErrFromFiveTwelfths: number
  readonly iso24Disp96Min: number
  readonly iso24Disp96Max: number
  readonly asyncClockDesyncDriftRatio: number
}

export function runLivePart1Audit(): LivePart1Summary {
  const roots = buildD4Roots()

  // BFS <B_8, C_12>
  const grp: Mat4I[] = [ID_INT2]
  const seen = new Set<string>([mat4iKey(ID_INT2)])
  for (let idx = 0; idx < grp.length; idx += 1) {
    const cur = grp[idx]!
    for (const g of [B8_INT2, C12_INT2]) {
      const nxt = mat4iMulHalf(g, cur)
      const k = mat4iKey(nxt)
      if (!seen.has(k)) {
        seen.add(k)
        grp.push(nxt)
      }
    }
  }

  const proj24: Mat4I[] = []
  const pseen = new Set<string>()
  for (const m of grp) {
    const k1 = mat4iKey(m)
    const k2 = mat4iKey(mat4iNeg(m))
    if (!pseen.has(k1) && !pseen.has(k2)) {
      pseen.add(k1)
      proj24.push(m)
    }
  }
  const traceless = proj24.filter((m) => mat4iTrace(m) === 0)
  const nonzeroTr = proj24
    .filter((m) => mat4iTrace(m) !== 0)
    .map((m) => (mat4iTrace(m) < 0 ? mat4iNeg(m) : m))

  let b8C12HurwitzOverlap = 0
  for (const u of FRAME_AXES_12_INT2) {
    const lu = hurwitzLeftInt2(u)
    if (seen.has(mat4iKey(lu))) b8C12HurwitzOverlap += 1
    if (seen.has(mat4iKey(mat4iNeg(lu)))) b8C12HurwitzOverlap += 1
  }

  // Exact mask 2175 zero-sum lift on the 21 traceless elements
  const signedB8C12: Mat4I[] = [
    ...nonzeroTr,
    ...traceless.map((m, t) => ((2175 & (1 << t)) !== 0 ? mat4iNeg(m) : m)),
  ]
  const vB8C12 = evalVEff(signedB8C12)
  const b8C12Proj24IsoErr = vEffScalarErr(vB8C12, 1 / 12)

  // Exhaustive 4,096 sign lifts on 2T / {+-1} = A_4
  let a4MaxOpNorm = 0
  let a4MaxZeroDeflectionSpeed = 0
  let a4ZeroDeflectionMasksCount = 0
  for (let mask = 0; mask < 4096; mask += 1) {
    let q0 = 0
    let q1 = 0
    let q2 = 0
    let q3 = 0
    for (let f = 0; f < 12; f += 1) {
      const sgn = (mask & (1 << f)) !== 0 ? -1 : 1
      const u = FRAME_AXES_12_INT2[f]!
      q0 += sgn * u[0]
      q1 += sgn * u[1]
      q2 += sgn * u[2]
      q3 += sgn * u[3]
    }
    const norm = Math.sqrt(q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3) / 24
    if (norm > a4MaxOpNorm) a4MaxOpNorm = norm
    if (q1 === 0 && q2 === 0 && q3 === 0) {
      a4ZeroDeflectionMasksCount += 1
      const spd = Math.abs(q0) / 24
      if (spd > a4MaxZeroDeflectionSpeed) a4MaxZeroDeflectionSpeed = spd
    }
  }

  const half8 = buildHurwitzWordHalf8()
  const iso12 = buildHurwitzWordIso12()
  const iso24 = buildHurwitzWordIso24()

  // Live 96-beat multi-dock walk on iso24 + asynchronous desync check
  const permOf = (m: Mat4I): number[] =>
    roots.map((r) => {
      const w: [number, number, number, number] = [
        (m[0][0] * r[0] + m[0][1] * r[1] + m[0][2] * r[2] + m[0][3] * r[3]) / 2,
        (m[1][0] * r[0] + m[1][1] * r[1] + m[1][2] * r[2] + m[1][3] * r[3]) / 2,
        (m[2][0] * r[0] + m[2][1] * r[1] + m[2][2] * r[2] + m[2][3] * r[3]) / 2,
        (m[3][0] * r[0] + m[3][1] * r[1] + m[3][2] * r[2] + m[3][3] * r[3]) / 2,
      ]
      const idx = roots.findIndex(
        (o) => o[0] === w[0] && o[1] === w[1] && o[2] === w[2] && o[3] === w[3],
      )
      if (idx < 0) throw new Error('Matrix does not preserve D_4 roots')
      return idx
    })

  const iso24Perms = iso24.map(permOf)
  let iso24Disp96Min = Number.POSITIVE_INFINITY
  let iso24Disp96Max = 0
  for (let s0 = 0; s0 < 24; s0 += 1) {
    let x0 = 0
    let x1 = 0
    let x2 = 0
    let x3 = 0
    for (let beat = 0; beat < 96; beat += 1) {
      const r = roots[iso24Perms[beat % 24]![s0]!]!
      x0 += r[0]
      x1 += r[1]
      x2 += r[2]
      x3 += r[3]
    }
    const dist = Math.hypot(x0, x1, x2, x3)
    if (dist < iso24Disp96Min) iso24Disp96Min = dist
    if (dist > iso24Disp96Max) iso24Disp96Max = dist
  }

  const stepTwists = iso24.map((h, t) => mat4iMulHalf(iso24[(t + 1) % 24]!, mat4iTrans(h)))
  const stepPerms = stepTwists.map(permOf)
  const syncDisp = 40 * Math.SQRT2
  let sumRatio = 0
  for (let s0 = 0; s0 < 24; s0 += 1) {
    let x0 = 0
    let x1 = 0
    let x2 = 0
    let x3 = 0
    let slot = s0
    for (let beat = 0; beat < 96; beat += 1) {
      const r = roots[slot]!
      x0 += r[0]
      x1 += r[1]
      x2 += r[2]
      x3 += r[3]
      const phi = (((x0 + 2 * x1) % 24) + 24) % 24
      slot = stepPerms[(beat + phi) % 24]![slot]!
    }
    sumRatio += Math.hypot(x0, x1, x2, x3) / syncDisp
  }

  return {
    b8C12SubgroupOrder: grp.length,
    b8C12ProjectiveOrder: proj24.length,
    b8C12TracelessCount: traceless.length,
    b8C12HurwitzOverlap,
    b8C12Proj24Sym2Err: checkSym2All10Err(signedB8C12),
    b8C12Proj24I4Err: checkRank4I4Err(signedB8C12),
    b8C12Proj24IsoSpeed: vB8C12[0]![0]!,
    b8C12Proj24IsoErr,
    a4MaxOpNorm,
    a4MaxZeroDeflectionSpeed,
    a4ZeroDeflectionMasksCount,
    half8Sym2Err: checkSym2All10Err(half8),
    half8I4Err: checkRank4I4Err(half8),
    half8IsoErrFromHalf: vEffScalarErr(evalVEff(half8), 0.5),
    iso12Sym2Err: checkSym2All10Err(iso12),
    iso12I4Err: checkRank4I4Err(iso12),
    iso12IsoErrFromThird: vEffScalarErr(evalVEff(iso12), 1 / 3),
    iso24Sym2Err: checkSym2All10Err(iso24),
    iso24I4Err: checkRank4I4Err(iso24),
    iso24IsoErrFromFiveTwelfths: vEffScalarErr(evalVEff(iso24), 5 / 12),
    iso24Disp96Min,
    iso24Disp96Max,
    asyncClockDesyncDriftRatio: sumRatio / 24,
  }
}

// =================================================================================================
// PART 2: EXACT CHROMATIC NUMBERS ON D_4 & {3,4,3,4} + CRT-COMPRESSED & COPRIME ODOMETERS
// =================================================================================================

export function d4Color4(v: readonly [number, number, number, number]): number {
  const b0 = (((v[0] + v[1]) % 2) + 2) % 2
  const b1 = (((v[0] + v[2]) % 2) + 2) % 2
  return 2 * b0 + b1
}

export function d4Color25(v: readonly [number, number, number, number]): number {
  const c0 = (((v[0] + 2 * v[1]) % 5) + 5) % 5
  const c1 = (((v[2] + 2 * v[3]) % 5) + 5) % 5
  return 5 * c0 + c1
}

export function phiBase(u: number, base: number, lvl: number): number {
  let acc = 0
  let p = 1
  for (let m = 0; m < lvl; m += 1) {
    acc += Math.floor(u / p)
    p *= base
  }
  return acc % base
}

export function crtBankFrame(s0: number, t: number, lvl4: number, lvl3: number): number {
  const p4 = 4 ** lvl4
  const p3 = 3 ** lvl3
  const m = p4 * p3
  const s = (s0 + t) % m
  const x4 = phiBase(s % p4, 4, lvl4)
  const x3 = phiBase(s % p3, 3, lvl3)
  return 3 * x4 + x3
}

export function verifyCrt2BankAll1728(): { readonly tested: number; readonly passed: number } {
  let passed = 0
  for (let s0 = 0; s0 < 36; s0 += 1) {
    for (let s1 = 0; s1 < 48; s1 += 1) {
      const seen = new Uint8Array(144)
      for (let t = 0; t < 144; t += 1) {
        const idx = crtBankFrame(s0, t, 1, 2) * 12 + crtBankFrame(s1, t, 2, 1)
        seen[idx] = seen[idx]! + 1
      }
      if (seen.every((v) => v === 1)) passed += 1
    }
  }
  return { tested: 1728, passed }
}

export function verifyCrt4BankOffsets(
  offsets: readonly (readonly [number, number, number, number])[],
  dropBank1Carry = false,
): {
  readonly tested: number
  readonly passed: number
  readonly all6PairsExact144: boolean
  readonly all4TriplesExact12: boolean
} {
  let passed = 0
  let all6PairsExact144 = true
  let all4TriplesExact12 = true
  for (const [s0, s1, s2, s3] of offsets) {
    const seen = new Uint8Array(20736)
    const pairs = Array.from({ length: 6 }, () => new Uint16Array(144))
    const triples = Array.from({ length: 4 }, () => new Uint16Array(1728))
    for (let t = 0; t < 20736; t += 1) {
      const b0 = crtBankFrame(s0, t, 1, 4)
      const b1 = dropBank1Carry
        ? 3 * (((s1 + t) % 432) % 4) + phiBase(((s1 + t) % 432) % 27, 3, 3)
        : crtBankFrame(s1, t, 2, 3)
      const b2 = crtBankFrame(s2, t, 3, 2)
      const b3 = crtBankFrame(s3, t, 4, 1)
      const idx = ((b0 * 12 + b1) * 12 + b2) * 12 + b3
      seen[idx] = seen[idx]! + 1
      pairs[0]![b0 * 12 + b1] = pairs[0]![b0 * 12 + b1]! + 1
      pairs[1]![b0 * 12 + b2] = pairs[1]![b0 * 12 + b2]! + 1
      pairs[2]![b0 * 12 + b3] = pairs[2]![b0 * 12 + b3]! + 1
      pairs[3]![b1 * 12 + b2] = pairs[3]![b1 * 12 + b2]! + 1
      pairs[4]![b1 * 12 + b3] = pairs[4]![b1 * 12 + b3]! + 1
      pairs[5]![b2 * 12 + b3] = pairs[5]![b2 * 12 + b3]! + 1
      triples[0]![(b0 * 12 + b1) * 12 + b2] = triples[0]![(b0 * 12 + b1) * 12 + b2]! + 1
      triples[1]![(b0 * 12 + b1) * 12 + b3] = triples[1]![(b0 * 12 + b1) * 12 + b3]! + 1
      triples[2]![(b0 * 12 + b2) * 12 + b3] = triples[2]![(b0 * 12 + b2) * 12 + b3]! + 1
      triples[3]![(b1 * 12 + b2) * 12 + b3] = triples[3]![(b1 * 12 + b2) * 12 + b3]! + 1
    }
    if (seen.every((v) => v === 1)) passed += 1
    if (!pairs.every((arr) => arr.every((v) => v === 144))) all6PairsExact144 = false
    if (!triples.every((arr) => arr.every((v) => v === 12))) all4TriplesExact12 = false
  }
  return { tested: offsets.length, passed, all6PairsExact144, all4TriplesExact12 }
}

function gcdInt(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) {
    const r = x % y
    x = y
    y = r
  }
  return x
}

function dsaturColorGraph(adj: readonly (readonly number[])[]): {
  readonly colorCount: number
  readonly colors: readonly number[]
} {
  const n = adj.length
  const colors = new Int32Array(n).fill(-1)
  const sat: Set<number>[] = Array.from({ length: n }, () => new Set<number>())
  let maxColor = 0
  for (let step = 0; step < n; step += 1) {
    let bestU = -1
    let bestSat = -1
    let bestDeg = -1
    for (let u = 0; u < n; u += 1) {
      if (colors[u]! >= 0) continue
      const s = sat[u]!.size
      const d = adj[u]!.length
      if (bestU < 0 || s > bestSat || (s === bestSat && d > bestDeg)) {
        bestU = u
        bestSat = s
        bestDeg = d
      }
    }
    let c = 0
    while (sat[bestU]!.has(c)) c += 1
    colors[bestU] = c
    if (c + 1 > maxColor) maxColor = c + 1
    for (const v of adj[bestU]!) {
      if (colors[v]! < 0) sat[v]!.add(c)
    }
  }
  return { colorCount: maxColor, colors: Array.from(colors) }
}

export interface D4TorusChromaticAudit {
  readonly torusL: number
  readonly vertices: number
  readonly edgesD1: number
  readonly k4CliqueEdges: number
  readonly hoffmanRatioBound: number
  readonly chiD1Lower: number
  readonly chiD1Upper: number
  readonly chiD1UpperConflicts: number
  readonly chiD1Exact: number | null
  readonly colorFnConflicts: number
}

export function auditD4TorusChromatic(
  l: number,
  colorFn: (v: readonly [number, number, number, number]) => number = d4Color4,
): D4TorusChromaticAudit {
  const roots = buildD4Roots()
  const verts: [number, number, number, number][] = []
  for (let x0 = 0; x0 < l; x0 += 1) {
    for (let x1 = 0; x1 < l; x1 += 1) {
      for (let x2 = 0; x2 < l; x2 += 1) {
        const par = (x0 + x1 + x2) & 1
        for (let m3 = 0; m3 < l; m3 += 1) {
          verts.push([x0, x1, x2, 2 * m3 + par])
        }
      }
    }
  }
  const n = verts.length
  const torusIdx = (v: readonly [number, number, number, number]): number => {
    const q0 = Math.floor(v[0] / l)
    const r0 = v[0] - l * q0
    const q1 = Math.floor(v[1] / l)
    const r1 = v[1] - l * q1
    const q2 = Math.floor(v[2] / l)
    const r2 = v[2] - l * q2
    const adj3 = v[3] - l * (q0 + q1 + q2)
    const mod2L = 2 * l
    const r3 = ((adj3 % mod2L) + mod2L) % mod2L
    return ((r0 * l + r1) * l + r2) * l + (r3 >> 1)
  }

  const adj1: number[][] = Array.from({ length: n }, () => [])
  let degSum = 0
  for (let u = 0; u < n; u += 1) {
    const v = verts[u]!
    const nbrSet = new Set<number>()
    for (const r of roots) {
      nbrSet.add(torusIdx([v[0] + r[0], v[1] + r[1], v[2] + r[2], v[3] + r[3]]))
    }
    const sorted = Array.from(nbrSet).sort((a, b) => a - b)
    adj1[u] = sorted
    degSum += sorted.length
  }
  const edgesD1 = degSum / 2

  const k4Ids = [
    torusIdx([0, 0, 0, 0]),
    torusIdx([1, 1, 0, 0]),
    torusIdx([1, 0, 1, 0]),
    torusIdx([1, 0, 0, 1]),
  ]
  let k4CliqueEdges = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      if (adj1[k4Ids[i]!]!.includes(k4Ids[j]!)) k4CliqueEdges += 1
    }
  }

  // Exact Hoffman spectral ratio bound over all L^4 - 1 nontrivial dual characters
  const basisRoots = roots.map(
    (r): readonly [number, number, number, number] => [
      r[0],
      r[1],
      r[2],
      (r[3] - r[0] - r[1] - r[2]) / 2,
    ],
  )
  const cosTab = Array.from({ length: l }, (_, k) => Math.cos((TWO_PI * k) / l))
  let lamMin = Number.POSITIVE_INFINITY
  for (let m0 = 0; m0 < l; m0 += 1) {
    for (let m1 = 0; m1 < l; m1 += 1) {
      for (let m2 = 0; m2 < l; m2 += 1) {
        for (let m3 = 0; m3 < l; m3 += 1) {
          if (m0 === 0 && m1 === 0 && m2 === 0 && m3 === 0) continue
          let lam = 0
          for (const br of basisRoots) {
            const dot = (((m0 * br[0] + m1 * br[1] + m2 * br[2] + m3 * br[3]) % l) + l) % l
            lam += cosTab[dot]!
          }
          if (lam < lamMin) lamMin = lam
        }
      }
    }
  }
  const hoffmanRatioBound = 1 - 24 / lamMin
  const hoffmanLower = Math.max(1, Math.ceil(hoffmanRatioBound - 1e-9))
  const chiD1Lower = Math.max(k4CliqueEdges === 6 ? 4 : 1, hoffmanLower)

  const countConflicts = (cols: readonly number[]): number => {
    let conf = 0
    for (let u = 0; u < n; u += 1) {
      const cu = cols[u]!
      for (const w of adj1[u]!) {
        if (w > u && cols[w]! === cu) conf += 1
      }
    }
    return conf
  }

  const customCols = verts.map((v) => colorFn(v))
  const colorFnConflicts = countConflicts(customCols)
  const cols4 = verts.map((v) => d4Color4(v))
  const conf4 = countConflicts(cols4)
  let chiD1Upper: number
  let chiD1UpperConflicts: number
  if (conf4 === 0) {
    chiD1Upper = 4
    chiD1UpperConflicts = 0
  } else {
    const ds = dsaturColorGraph(adj1)
    chiD1Upper = ds.colorCount
    chiD1UpperConflicts = countConflicts(ds.colors)
  }
  const chiD1Exact = chiD1UpperConflicts === 0 && chiD1Lower === chiD1Upper ? chiD1Lower : null

  return {
    torusL: l,
    vertices: n,
    edgesD1,
    k4CliqueEdges,
    hoffmanRatioBound,
    chiD1Lower,
    chiD1Upper,
    chiD1UpperConflicts,
    chiD1Exact,
    colorFnConflicts,
  }
}

export function evalCoprimeStaircaseMaxPairDev(
  periods: readonly number[] = PRIMES_25_MOD12,
): {
  readonly pairsTested: number
  readonly maxPairDev: number
  readonly theoryBound: number
} {
  const hists = periods.map((p) => {
    const h = Array.from({ length: 12 }, () => new Array<number>(12).fill(0))
    for (let a = 0; a < 12; a += 1) {
      for (let u = a * p; u < (a + 1) * p; u += 1) {
        h[a]![u % 12] = h[a]![u % 12]! + 1
      }
    }
    return h
  })
  let maxPairDev = 0
  let pairsTested = 0
  for (let i = 0; i < periods.length; i += 1) {
    for (let j = i + 1; j < periods.length; j += 1) {
      pairsTested += 1
      const pi = periods[i]!
      const pj = periods[j]!
      const g = gcdInt(pi, pj)
      if (g === 1) {
        const lIj = 12 * pi * pj
        for (let delta = 0; delta < 12; delta += 1) {
          for (let a = 0; a < 12; a += 1) {
            for (let b = 0; b < 12; b += 1) {
              let cnt = 0
              for (let r = 0; r < 12; r += 1) {
                cnt += hists[i]![a]![(r + delta) % 12]! * hists[j]![b]![r]!
              }
              const dev = Math.abs(cnt / lIj - 1 / 144)
              if (dev > maxPairDev) maxPairDev = dev
            }
          }
        }
      } else {
        const mI = 12 * pi
        const mJ = 12 * pj
        const lIj = (mI / gcdInt(mI, mJ)) * mJ
        const counts = new Uint32Array(144)
        for (let t = 0; t < lIj; t += 1) {
          const a = Math.floor((t % mI) / pi)
          const b = Math.floor((t % mJ) / pj)
          counts[a * 12 + b] = counts[a * 12 + b]! + 1
        }
        for (let k = 0; k < 144; k += 1) {
          const dev = Math.abs(counts[k]! / lIj - 1 / 144)
          if (dev > maxPairDev) maxPairDev = dev
        }
      }
    }
  }
  const theoryBound =
    periods.length >= 2 ? 11 / (144 * periods[0]! * periods[1]!) : 0
  return { pairsTested, maxPairDev, theoryBound }
}

export function verifyD4ChromaticLive(
  color25Fn: (v: readonly [number, number, number, number]) => number = d4Color25,
): {
  readonly k4CliqueEdges: number
  readonly color4RootConflicts: number
  readonly color25Ball1Distinct: number
  readonly color25Dist2Conflicts: number
  readonly coprime25MaxPairDev: number
  readonly coprime25TheoryBound: number
} {
  const roots = buildD4Roots()
  const k4: readonly (readonly [number, number, number, number])[] = [
    [0, 0, 0, 0],
    [1, 1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, 0, 1],
  ]
  let k4CliqueEdges = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      const a = k4[i]!
      const b = k4[j]!
      const sq =
        (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 + (a[3] - b[3]) ** 2
      if (sq === 2) k4CliqueEdges += 1
    }
  }

  let color4RootConflicts = 0
  const originC25 = color25Fn([0, 0, 0, 0])
  const seen25 = new Set<number>([originC25])
  for (const r of roots) {
    if (d4Color4(r) === d4Color4([0, 0, 0, 0])) color4RootConflicts += 1
    seen25.add(color25Fn(r))
  }

  let color25Dist2Conflicts = 0
  for (const r1 of roots) {
    for (const r2 of roots) {
      const s: [number, number, number, number] = [
        r1[0] + r2[0],
        r1[1] + r2[1],
        r1[2] + r2[2],
        r1[3] + r2[3],
      ]
      if (s[0] === 0 && s[1] === 0 && s[2] === 0 && s[3] === 0) continue
      if (color25Fn(s) === originC25) color25Dist2Conflicts += 1
    }
  }

  const stair = evalCoprimeStaircaseMaxPairDev(PRIMES_25_MOD12)
  return {
    k4CliqueEdges,
    color4RootConflicts,
    color25Ball1Distinct: seen25.size,
    color25Dist2Conflicts,
    coprime25MaxPairDev: stair.maxPairDev,
    coprime25TheoryBound: stair.theoryBound,
  }
}

export function evalLiveOneLoopL6Pairs(): readonly Mat4R[] {
  const lSize = 6
  const step = TWO_PI / lSize
  const momenta: [number, number, number, number][] = []
  for (let n0 = 0; n0 < lSize; n0 += 1) {
    for (let n1 = 0; n1 < lSize; n1 += 1) {
      for (let n2 = 0; n2 < lSize; n2 += 1) {
        const par = (n0 + n1 + n2) & 1
        for (let m3 = 0; m3 < lSize; m3 += 1) {
          const n3 = 2 * m3 + par
          momenta.push([step * n0, step * n1, step * n2, step * n3])
        }
      }
    }
  }
  const n = momenta.length
  const invN = 1 / n
  const m0 = 0.45
  const mPh = 0.35
  const sLab: [number, number, number, number][][] = []
  const dfInv: number[][] = []
  const dgGrad: [number, number, number, number][][] = []
  for (let f = 0; f < 12; f += 1) {
    const tri = Math.floor(f / 4)
    const axis = f % 4
    const rMat = trialityMatrix(tri)
    const slArr: [number, number, number, number][] = []
    const dfArr: number[] = []
    const dgArr: [number, number, number, number][] = []
    const sp: number[] = []
    for (let mu = 0; mu < 4; mu += 1) if (mu !== axis) sp.push(mu)
    for (const k of momenta) {
      const kf = applyTriality(tri, k)
      let lap = 2 * (1 - Math.cos(kf[axis]!))
      const gf: [number, number, number, number] = [0, 0, 0, 0]
      gf[axis] = 2 * Math.sin(kf[axis]!)
      for (let a = 0; a < 3; a += 1) {
        for (let b = a + 1; b < 3; b += 1) {
          const ia = sp[a]!
          const ib = sp[b]!
          const dp = kf[ia]! + kf[ib]!
          const dm = kf[ia]! - kf[ib]!
          lap += 0.5 * (2 - Math.cos(dp) - Math.cos(dm))
          gf[ia] = gf[ia]! + 0.5 * (Math.sin(dp) + Math.sin(dm))
          gf[ib] = gf[ib]! + 0.5 * (Math.sin(dp) - Math.sin(dm))
        }
      }
      const gl: [number, number, number, number] = [0, 0, 0, 0]
      for (let mu = 0; mu < 4; mu += 1) {
        let acc = 0
        for (let i = 0; i < 4; i += 1) acc += rMat[i]![mu]! * gf[i]!
        gl[mu] = acc
      }
      const sl: [number, number, number, number] = [0.5 * gl[0], 0.5 * gl[1], 0.5 * gl[2], 0.5 * gl[3]]
      const mv = m0 + 0.5 * lap
      const df = sl[0] ** 2 + sl[1] ** 2 + sl[2] ** 2 + sl[3] ** 2 + mv * mv
      const dg = 1 / (lap + mPh * mPh)
      const dg2 = dg * dg
      slArr.push(sl)
      dfArr.push(1 / df)
      dgArr.push([-dg2 * gl[0], -dg2 * gl[1], -dg2 * gl[2], -dg2 * gl[3]])
    }
    sLab.push(slArr)
    dfInv.push(dfArr)
    dgGrad.push(dgArr)
  }
  const out: Mat4R[] = []
  for (let a = 0; a < 12; a += 1) {
    for (let b = 0; b < 12; b += 1) {
      const m = Array.from({ length: 4 }, () => [0, 0, 0, 0])
      for (let ki = 0; ki < n; ki += 1) {
        const pref = 2 * dfInv[a]![ki]!
        const sa = sLab[a]![ki]!
        const dgb = dgGrad[b]![ki]!
        for (let nu = 0; nu < 4; nu += 1) {
          const fnv = pref * sa[nu]!
          for (let mu = 0; mu < 4; mu += 1) {
            m[nu]![mu] = m[nu]![mu]! + fnv * dgb[mu]!
          }
        }
      }
      out.push(
        Array.from({ length: 4 }, (_, mu) =>
          Array.from({ length: 4 }, (__, nu) => 0.5 * (m[mu]![nu]! + m[nu]![mu]!) * invN),
        ),
      )
    }
  }
  return out
}

export function evalLiveCrt4OneLoopL6(pairs144: readonly Mat4R[]): number {
  const lvls: readonly (readonly [number, number])[] = [
    [1, 4],
    [2, 3],
    [3, 2],
    [4, 1],
  ]
  const offs: readonly number[] = [71, 199, 311, 601]
  let worst = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      const avg = Array.from({ length: 4 }, () => [0, 0, 0, 0])
      for (let t = 0; t < 20736; t += 1) {
        const a = crtBankFrame(offs[i]!, t, lvls[i]![0], lvls[i]![1])
        const b = crtBankFrame(offs[j]!, t, lvls[j]![0], lvls[j]![1])
        const m = pairs144[a * 12 + b]!
        for (let r = 0; r < 4; r += 1) {
          for (let c = 0; c < 4; c += 1) avg[r]![c] = avg[r]![c]! + m[r]![c]! / 20736
        }
      }
      const sp = tracelessSym4SpreadAndFrob(avg).spread
      if (sp > worst) worst = sp
    }
  }
  return worst
}

// =================================================================================================
// PART 3: EXACT O^+(4,1; Z[sqrt(2)]) BOOSTS & 8-PORT FOLIATION-FREE CAUSAL DIAMOND
// =================================================================================================

export interface ZSqrt2 {
  readonly a: bigint
  readonly b: bigint
}

const Z2_ZERO: ZSqrt2 = { a: 0n, b: 0n }
const Z2_ONE: ZSqrt2 = { a: 1n, b: 0n }
const Z2_NEG1: ZSqrt2 = { a: -1n, b: 0n }

function z2Add(x: ZSqrt2, y: ZSqrt2): ZSqrt2 {
  return { a: x.a + y.a, b: x.b + y.b }
}
function z2Sub(x: ZSqrt2, y: ZSqrt2): ZSqrt2 {
  return { a: x.a - y.a, b: x.b - y.b }
}
function z2Mul(x: ZSqrt2, y: ZSqrt2): ZSqrt2 {
  return { a: x.a * y.a + 2n * x.b * y.b, b: x.a * y.b + x.b * y.a }
}
function z2Eq(x: ZSqrt2, y: ZSqrt2): boolean {
  return x.a === y.a && x.b === y.b
}

export type Vec5Z2 = readonly [ZSqrt2, ZSqrt2, ZSqrt2, ZSqrt2, ZSqrt2]
export type Mat5Z2 = readonly [Vec5Z2, Vec5Z2, Vec5Z2, Vec5Z2, Vec5Z2]

function mat5zId(): Mat5Z2 {
  const rows: Vec5Z2[] = []
  for (let i = 0; i < 5; i += 1) {
    const r = Array.from({ length: 5 }, (_, j) => (i === j ? Z2_ONE : Z2_ZERO))
    rows.push([r[0]!, r[1]!, r[2]!, r[3]!, r[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

export function mat5zMul(a: Mat5Z2, b: Mat5Z2): Mat5Z2 {
  const rows: Vec5Z2[] = []
  for (let i = 0; i < 5; i += 1) {
    const r: ZSqrt2[] = []
    for (let j = 0; j < 5; j += 1) {
      let s = Z2_ZERO
      for (let k = 0; k < 5; k += 1) s = z2Add(s, z2Mul(a[i]![k]!, b[k]![j]!))
      r.push(s)
    }
    rows.push([r[0]!, r[1]!, r[2]!, r[3]!, r[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

export function mat5zTrans(a: Mat5Z2): Mat5Z2 {
  const rows: Vec5Z2[] = []
  for (let i = 0; i < 5; i += 1) {
    rows.push([a[0][i]!, a[1][i]!, a[2][i]!, a[3][i]!, a[4][i]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

export function mat5zVec(a: Mat5Z2, v: Vec5Z2): Vec5Z2 {
  const out: ZSqrt2[] = []
  for (let i = 0; i < 5; i += 1) {
    let s = Z2_ZERO
    for (let k = 0; k < 5; k += 1) s = z2Add(s, z2Mul(a[i]![k]!, v[k]!))
    out.push(s)
  }
  return [out[0]!, out[1]!, out[2]!, out[3]!, out[4]!]
}

export function mat5zEq(a: Mat5Z2, b: Mat5Z2): boolean {
  for (let i = 0; i < 5; i += 1) {
    for (let j = 0; j < 5; j += 1) {
      if (!z2Eq(a[i]![j]!, b[i]![j]!)) return false
    }
  }
  return true
}

export const TWICE_GRAM_Z2: Mat5Z2 = [
  [{ a: 2n, b: 0n }, Z2_NEG1, Z2_ZERO, Z2_ZERO, Z2_ZERO],
  [Z2_NEG1, { a: 2n, b: 0n }, { a: 0n, b: -1n }, Z2_ZERO, Z2_ZERO],
  [Z2_ZERO, { a: 0n, b: -1n }, { a: 2n, b: 0n }, Z2_NEG1, Z2_ZERO],
  [Z2_ZERO, Z2_ZERO, Z2_NEG1, { a: 2n, b: 0n }, { a: 0n, b: -1n }],
  [Z2_ZERO, Z2_ZERO, Z2_ZERO, { a: 0n, b: -1n }, { a: 2n, b: 0n }],
]

export const BASE_CENTER_Z2: Vec5Z2 = [
  { a: 2n, b: 0n },
  { a: 4n, b: 0n },
  { a: 0n, b: 3n },
  { a: 0n, b: 2n },
  Z2_ONE,
]

export const CUSP_VERTEX_Z2: Vec5Z2 = [
  Z2_ZERO,
  Z2_ONE,
  { a: 0n, b: 1n },
  { a: 0n, b: 1n },
  Z2_ONE,
]

export function twiceFormZ2(u: Vec5Z2, v: Vec5Z2): ZSqrt2 {
  const gv = mat5zVec(TWICE_GRAM_Z2, v)
  let s = Z2_ZERO
  for (let i = 0; i < 5; i += 1) s = z2Add(s, z2Mul(u[i]!, gv[i]!))
  return s
}

export function buildTransports24Z2(): readonly Mat5Z2[] {
  const raw: readonly (readonly (readonly [bigint, bigint])[])[] = [
    [[0n, 0n], [0n, 0n], [0n, 0n], [0n, 0n], [1n, 0n]],
    [[0n, 0n], [2n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]],
    [[4n, 0n], [6n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]],
    [[4n, 0n], [8n, 0n], [0n, 6n], [0n, 4n], [1n, 0n]],
    [[0n, 0n], [0n, 0n], [0n, 0n], [0n, 1n], [1n, 0n]],
    [[0n, 0n], [2n, 0n], [0n, 2n], [0n, 1n], [1n, 0n]],
    [[4n, 0n], [6n, 0n], [0n, 4n], [0n, 3n], [1n, 0n]],
    [[4n, 0n], [8n, 0n], [0n, 6n], [0n, 3n], [1n, 0n]],
    [[0n, 0n], [0n, 0n], [0n, 1n], [0n, 1n], [1n, 0n]],
    [[0n, 0n], [2n, 0n], [0n, 1n], [0n, 1n], [1n, 0n]],
    [[4n, 0n], [6n, 0n], [0n, 5n], [0n, 3n], [1n, 0n]],
    [[4n, 0n], [8n, 0n], [0n, 5n], [0n, 3n], [1n, 0n]],
    [[2n, 0n], [2n, 0n], [0n, 1n], [0n, 1n], [1n, 0n]],
    [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 1n], [1n, 0n]],
    [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 3n], [1n, 0n]],
    [[2n, 0n], [6n, 0n], [0n, 5n], [0n, 3n], [1n, 0n]],
    [[2n, 0n], [2n, 0n], [0n, 2n], [0n, 1n], [1n, 0n]],
    [[2n, 0n], [4n, 0n], [0n, 2n], [0n, 1n], [1n, 0n]],
    [[2n, 0n], [4n, 0n], [0n, 4n], [0n, 3n], [1n, 0n]],
    [[2n, 0n], [6n, 0n], [0n, 4n], [0n, 3n], [1n, 0n]],
    [[2n, 0n], [2n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]],
    [[2n, 0n], [4n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]],
    [[2n, 0n], [4n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]],
    [[2n, 0n], [6n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]],
  ]
  const zRows: Vec5Z2[] = []
  for (let i = 0; i < 5; i += 1) {
    const r: ZSqrt2[] = []
    for (let j = 0; j < 5; j += 1) {
      let val = i === j ? Z2_NEG1 : Z2_ZERO
      if (j === 4) val = z2Add(val, { a: 2n * BASE_CENTER_Z2[i]!.a, b: 2n * BASE_CENTER_Z2[i]!.b })
      r.push(val)
    }
    zRows.push([r[0]!, r[1]!, r[2]!, r[3]!, r[4]!])
  }
  const zMat: Mat5Z2 = [zRows[0]!, zRows[1]!, zRows[2]!, zRows[3]!, zRows[4]!]
  const id5 = mat5zId()
  return raw.map((row) => {
    const n: Vec5Z2 = [
      { a: row[0]![0], b: row[0]![1] },
      { a: row[1]![0], b: row[1]![1] },
      { a: row[2]![0], b: row[2]![1] },
      { a: row[3]![0], b: row[3]![1] },
      { a: row[4]![0], b: row[4]![1] },
    ]
    const gn = mat5zVec(TWICE_GRAM_Z2, n)
    const fRows: Vec5Z2[] = []
    for (let i = 0; i < 5; i += 1) {
      const fr: ZSqrt2[] = []
      for (let j = 0; j < 5; j += 1) {
        fr.push(z2Sub(id5[i]![j]!, z2Mul(n[i]!, gn[j]!)))
      }
      fRows.push([fr[0]!, fr[1]!, fr[2]!, fr[3]!, fr[4]!])
    }
    const fMat: Mat5Z2 = [fRows[0]!, fRows[1]!, fRows[2]!, fRows[3]!, fRows[4]!]
    return mat5zMul(fMat, zMat)
  })
}

export interface LivePart3Summary {
  readonly boostsPreserving2B: number
  readonly pureBoostsAllMinus34: boolean
  readonly nonabelianBoostPairs: number
  readonly spacelikeCommMaxErr: number
  readonly causalDependentCommMin: number
  readonly rivalFoliationsMaxDiff: number
  readonly boostConjugacyErr: number
  readonly acausalSwapError: number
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
function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

function apply2PortU4(
  state: readonly C64[],
  q0: number,
  q1: number,
  u4: readonly (readonly C64[])[],
): C64[] {
  const out: C64[] = Array.from({ length: 256 }, () => ({ re: 0, im: 0 }))
  const m0 = 1 << q0
  const m1 = 1 << q1
  for (let idx = 0; idx < 256; idx += 1) {
    if ((idx & m0) !== 0 || (idx & m1) !== 0) continue
    const ids = [idx, idx | m1, idx | m0, idx | m0 | m1]
    const inp = [state[ids[0]!]!, state[ids[1]!]!, state[ids[2]!]!, state[ids[3]!]!]
    for (let r = 0; r < 4; r += 1) {
      let acc: C64 = { re: 0, im: 0 }
      for (let c = 0; c < 4; c += 1) acc = cAdd(acc, cMul(u4[r]![c]!, inp[c]!))
      out[ids[r]!] = acc
    }
  }
  return out
}

function vec256Diff(a: readonly C64[], b: readonly C64[]): number {
  let s = 0
  for (let i = 0; i < 256; i += 1) s += cNormSq(cSub(a[i]!, b[i]!))
  return Math.sqrt(s)
}

export function runLivePart3Audit(corruptAcausal = false): LivePart3Summary {
  const transports = buildTransports24Z2()
  const opp = buildOppSlots(buildD4Roots())
  const id5 = mat5zId()

  let boostsPreserving2B = 0
  let pureBoostsAllMinus34 = true
  for (let a = 0; a < 24; a += 1) {
    for (let b = 0; b < 24; b += 1) {
      const lam = mat5zMul(transports[a]!, transports[b]!)
      const chk = mat5zMul(mat5zTrans(lam), mat5zMul(TWICE_GRAM_Z2, lam))
      const inv = mat5zMul(transports[opp[b]!]!, transports[opp[a]!]!)
      if (mat5zEq(chk, TWICE_GRAM_Z2) && mat5zEq(mat5zMul(lam, inv), id5)) {
        boostsPreserving2B += 1
      }
      if (a === b) {
        const pair = twiceFormZ2(mat5zVec(lam, BASE_CENTER_Z2), BASE_CENTER_Z2)
        if (pair.a !== -34n || pair.b !== 0n) pureBoostsAllMinus34 = false
      }
    }
  }

  const pure = transports.map((k) => mat5zMul(k, k))
  let nonabelianBoostPairs = 0
  for (let a = 0; a < 24; a += 1) {
    for (let b = 0; b < 24; b += 1) {
      if (!mat5zEq(mat5zMul(pure[a]!, pure[b]!), mat5zMul(pure[b]!, pure[a]!))) {
        nonabelianBoostPairs += 1
      }
    }
  }

  // Exact 8-port (256-dim) 4-dock square causal diamond mirroring Rust bit-for-bit
  const ca = Math.cos(0.37)
  const sa = Math.sin(0.37)
  const ea: C64 = { re: Math.cos(0.31), im: Math.sin(0.31) }
  const ema: C64 = { re: ea.re, im: -ea.im }
  const cd = Math.cos(0.41)
  const sd = Math.sin(0.41)
  const epd: C64 = { re: Math.cos(0.27), im: Math.sin(0.27) }
  const z0: C64 = { re: 0, im: 0 }
  const uDock: readonly (readonly C64[])[] = [
    [cMul({ re: ca, im: 0 }, ea), z0, z0, { re: -sa, im: 0 }],
    [z0, cMul({ re: cd, im: 0 }, epd), cMul({ re: 0, im: -sd }, epd), z0],
    [z0, cMul({ re: 0, im: -sd }, epd), cMul({ re: cd, im: 0 }, epd), z0],
    [{ re: sa, im: 0 }, z0, z0, cMul({ re: ca, im: 0 }, ema)],
  ]
  const ce = Math.cos(0.53)
  const se = Math.sin(0.53)
  const epe: C64 = { re: Math.cos(0.19), im: Math.sin(0.19) }
  const uEdge: readonly (readonly C64[])[] = [
    [{ re: 1, im: 0 }, z0, z0, z0],
    [z0, cMul({ re: ce, im: 0 }, epe), cMul({ re: 0, im: -se }, epe), z0],
    [z0, cMul({ re: 0, im: -se }, epe), cMul({ re: ce, im: 0 }, epe), z0],
    [z0, z0, z0, { re: Math.cos(0.38), im: Math.sin(0.38) }],
  ]

  const psiRaw: C64[] = []
  let n2 = 0
  for (let k = 0; k < 256; k += 1) {
    const th = 0.17 * k + 0.03 * ((k * k) % 29)
    const amp = 1 / (1 + 0.05 * (k % 17))
    const z: C64 = { re: amp * Math.cos(th), im: amp * Math.sin(th) }
    psiRaw.push(z)
    n2 += cNormSq(z)
  }
  const invN = 1 / Math.sqrt(n2)
  const psi0 = psiRaw.map((z) => ({ re: z.re * invN, im: z.im * invN }))

  const edgeEnds = (e: number): readonly [number, number] => [e, (e + 1) % 4]
  const applyDock = (st: readonly C64[], x: number): C64[] => apply2PortU4(st, 2 * x, 2 * x + 1, uDock)
  const applyEdge = (st: readonly C64[], e: number): C64[] => {
    const [u, v] = edgeEnds(e)
    return apply2PortU4(st, 2 * u + 1, 2 * v, uEdge)
  }

  let spacelikeCommMaxErr = 0
  let causalDependentCommMin = Number.POSITIVE_INFINITY
  for (let x = 0; x < 4; x += 1) {
    for (let y = x + 1; y < 4; y += 1) {
      spacelikeCommMaxErr = Math.max(
        spacelikeCommMaxErr,
        vec256Diff(applyDock(applyDock(psi0, y), x), applyDock(applyDock(psi0, x), y)),
      )
      spacelikeCommMaxErr = Math.max(
        spacelikeCommMaxErr,
        vec256Diff(applyEdge(applyEdge(psi0, y), x), applyEdge(applyEdge(psi0, x), y)),
      )
    }
    for (let e = 0; e < 4; e += 1) {
      const [u, v] = edgeEnds(e)
      const c = vec256Diff(applyDock(applyEdge(psi0, e), x), applyEdge(applyDock(psi0, x), e))
      if (x === u || x === v) {
        if (c < causalDependentCommMin) causalDependentCommMin = c
      } else if (c > spacelikeCommMaxErr) {
        spacelikeCommMaxErr = c
      }
    }
  }

  type Ev = { readonly kind: 'dock' | 'edge'; readonly idx: number; readonly layer: number }
  const buildSched = (prio: (ev: Ev) => readonly [number, number, number]): Ev[] => {
    const all: Ev[] = []
    for (let l = 0; l < 3; l += 1) {
      for (let x = 0; x < 4; x += 1) all.push({ kind: 'dock', idx: x, layer: l })
      for (let e = 0; e < 4; e += 1) all.push({ kind: 'edge', idx: e, layer: l })
    }
    const done = new Array<boolean>(all.length).fill(false)
    const isDone = (k: 'dock' | 'edge', i: number, l: number): boolean =>
      done[all.findIndex((x) => x.kind === k && x.idx === i && x.layer === l)]!
    const out: Ev[] = []
    for (let step = 0; step < all.length; step += 1) {
      let best = -1
      let bestP: readonly [number, number, number] = [1e9, 1e9, 1e9]
      for (let i = 0; i < all.length; i += 1) {
        if (done[i]) continue
        const ev = all[i]!
        const ok =
          ev.kind === 'dock'
            ? ev.layer === 0 ||
              [0, 1, 2, 3].every((e) => {
                const [u, v] = edgeEnds(e)
                return ev.idx !== u && ev.idx !== v ? true : isDone('edge', e, ev.layer - 1)
              })
            : (() => {
                const [u, v] = edgeEnds(ev.idx)
                return isDone('dock', u, ev.layer) && isDone('dock', v, ev.layer)
              })()
        if (!ok) continue
        const p = prio(ev)
        if (
          best < 0 ||
          p[0] < bestP[0] ||
          (p[0] === bestP[0] && (p[1] < bestP[1] || (p[1] === bestP[1] && p[2] < bestP[2])))
        ) {
          best = i
          bestP = p
        }
      }
      done[best] = true
      out.push(all[best]!)
    }
    return out
  }

  const scheds = [
    buildSched((ev) => [ev.kind === 'dock' ? 2 * ev.layer : 2 * ev.layer + 1, ev.kind === 'dock' ? 0 : 1, ev.idx]),
    buildSched((ev) => [
      ev.kind === 'dock' ? 2 * ev.layer + (ev.idx <= 1 ? 0 : 1) : 2 * ev.layer + 1,
      ev.kind === 'dock' ? 0 : 1,
      ev.idx,
    ]),
    buildSched((ev) => [
      ev.kind === 'dock' ? 2 * ev.layer + (ev.idx >= 2 ? 0 : 1) : 2 * ev.layer + 1,
      ev.kind === 'dock' ? 0 : 1,
      3 - ev.idx,
    ]),
    buildSched((ev) => [ev.idx, ev.layer, ev.kind === 'dock' ? 0 : 1]),
    buildSched((ev) => [3 - ev.idx, ev.layer, ev.kind === 'dock' ? 0 : 1]),
    buildSched((ev) => [
      4 * ev.layer + (ev.kind === 'dock' ? ev.idx % 2 : 2 + (ev.idx % 2)),
      ev.idx,
      ev.kind === 'dock' ? 0 : 1,
    ]),
  ]

  const exec = (sc: readonly Ev[], init: readonly C64[]): C64[] => {
    let st: C64[] = [...init]
    for (const ev of sc) {
      st = ev.kind === 'dock' ? applyDock(st, ev.idx) : applyEdge(st, ev.idx)
    }
    return st
  }

  const psiRef = exec(scheds[0]!, psi0)
  let rivalFoliationsMaxDiff = 0
  for (let i = 1; i < scheds.length; i += 1) {
    const sc = [...scheds[i]!]
    if (corruptAcausal && i === 1) {
      const p0 = sc.findIndex((e) => e.kind === 'dock' && e.idx === 0 && e.layer === 0)
      const p1 = sc.findIndex((e) => e.kind === 'edge' && e.idx === 0 && e.layer === 0)
      const tmp = sc[p0]!
      sc[p0] = sc[p1]!
      sc[p1] = tmp
    }
    const d = vec256Diff(psiRef, exec(sc, psi0))
    if (d > rivalFoliationsMaxDiff) rivalFoliationsMaxDiff = d
  }

  // Boost conjugacy check under cyclic rotation dock_perm = [1, 2, 3, 0]
  const permState = (st: readonly C64[], perm: readonly [number, number, number, number]): C64[] => {
    const out: C64[] = Array.from({ length: 256 }, () => ({ re: 0, im: 0 }))
    for (let idx = 0; idx < 256; idx += 1) {
      let ni = 0
      for (let x = 0; x < 4; x += 1) {
        const nx = perm[x]!
        if ((idx & (1 << (2 * x))) !== 0) ni |= 1 << (2 * nx)
        if ((idx & (1 << (2 * x + 1))) !== 0) ni |= 1 << (2 * nx + 1)
      }
      out[ni] = st[idx]!
    }
    return out
  }
  const permRot: readonly [number, number, number, number] = [1, 2, 3, 0]
  const boostedSched: Ev[] = scheds[1]!.map((ev) =>
    ev.kind === 'dock'
      ? { kind: 'dock', idx: permRot[ev.idx]!, layer: ev.layer }
      : { kind: 'edge', idx: (ev.idx + 1) % 4, layer: ev.layer },
  )
  const psiConj = permState(exec(scheds[1]!, psi0), permRot)
  const psiBoosted = exec(boostedSched, permState(psi0, permRot))
  const boostConjugacyErr = vec256Diff(psiConj, psiBoosted)

  const badSched = [...scheds[0]!]
  const pD0 = badSched.findIndex((e) => e.kind === 'dock' && e.idx === 0 && e.layer === 0)
  const pE0 = badSched.findIndex((e) => e.kind === 'edge' && e.idx === 0 && e.layer === 0)
  const tEv = badSched[pD0]!
  badSched[pD0] = badSched[pE0]!
  badSched[pE0] = tEv
  const acausalSwapError = vec256Diff(psiRef, exec(badSched, psi0))

  return {
    boostsPreserving2B,
    pureBoostsAllMinus34,
    nonabelianBoostPairs,
    spacelikeCommMaxErr,
    causalDependentCommMin,
    rivalFoliationsMaxDiff,
    boostConjugacyErr,
    acausalSwapError,
  }
}
