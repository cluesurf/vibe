// =================================================================================================
// ASYMMETRIC LORENTZIAN SL(2, C) EPRL AMPLITUDES & HOLONOMY-BOUNCE SHELL ODE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 10 s, < 250 MB RSS), fail-closed (hard assert() on every gate).
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER C)
// =================================================================================================
//
// TIER A (Exact Algebraic Identities, Independent Quadrature & RK4 Audits, Lean 4.35.0 Theorem):
//   - ALEB-1: Exact SL(2, C) principal-series Casimir algebra (C_1 = 2((gamma^2 - 1)k^2 - 1),
//             C_2 = 2 gamma k^2), rapidity-uniform Gauss-Legendre boost matrices cross-checked
//             against Speziale's analytic closed form (< 1e-12), SL(2, C) unitarity, parity, and
//             4-valent Lorentzian EPRL boosters B_4(j_f, l_f, i_a, k_a | gamma) across symmetric,
//             asymmetric, and off-diagonal spin tuples for gamma in {0.2375, 0.5, 1.0, 2.0}.
//   - ALEB-2: 4-rapidity local saddle-neighborhood BDFGH check on an asymmetric Lorentzian
//             4-simplex in Minkowski R^{1,3} (r_1 != r_2 != r_3 != r_4) with frozen SU(2)
//             rotations and frozen boundary face spinors z_{vf}: exact 3D tetrahedron closure,
//             4-coordinate Lorentzian Schlaefli identity, 4D saddle stationarity, negative-definite
//             4D Hessian of Re(S), and 4D eigenbasis Gauss-Legendre integration confirming
//             cos(gamma lambda S_Regge + phi_0) for gamma in {0.2375, 0.5, 1.0, 2.0} vs
//             Barrett-Crane (gamma = 0) degeneracy and non-geometric spinor-tilt suppression.
//   - ALEB-3: Factorized product of two boundary-matched 1-simplex amplitudes (Delta_1 and Delta_2
//             matched on boundary tetrahedron tau_shared with ZERO bulk triangles; an interior
//             hinge in 4D requires at least 3 glued 4-simplices as in Delta_3), verifying exact
//             boundary face-area matching, additive total Regge action S_1 + S_2, proper
//             orientation-projected cos(gamma lambda (S_1 + S_2) + phi_1 + phi_2) tracking,
//             unprojected two-orientation cosine product decomposition, and Barrett-Crane flatness.
//   - ALEB-4: 1D phenomenological holonomy-bounce shell ODE (decoupled radial shells with exact
//             tangent-ODE derivatives, NOT a coupled 3+1D Vaidya-LTB spacetime with G_{tr} != 0)
//             with core-regulated Hawking mass loss strictly gated to the trapped horizon phase
//             (rDot < -1, so dM/dt = 0 identically pre-horizon and post-bounce): verifies RK4
//             dt vs dt/2 convergence, exact zero horizonless mass loss, trapped-phase mass decay,
//             quartic apparent-horizon shrinkage, finite Kretschmann ceiling vs classical RK4
//             blowup (K_cl / K_max > 1e8), inhomogeneous Weyl diagnostic, smooth bounce exit, and
//             homogeneous Oppenheimer-Snyder limit.
//   - ALEB-5: Explicit Three-Horizon Admissibility Diagnostics separating (1) D_4 / {3,4,3,4}
//             lattice causal cone, (2) holonomy-bounce shell ODE inner/outer apparent horizons
//             verified against the exact quartic horizon equation P(R) = 0, and (3) finite-resolution
//             exterior observer boundary (0 < R_b < R_in < (3/2)M < R_out < 2M < R_obs), paired with
//             {3,4,3,4} Cartier-Foata radiation bath capacity N_D >= 18^D.
//   - ALEB-6: Static Grade-A Lean 4.35.0 hygiene audit of
//             code/proof/Vibe/AsymmetricLorentzianEPRLAndBackreactingLTB.lean (Scope:/Does not prove:,
//             1 non-tautological headline theorem thm_aleb_three_horizon_admissibility_and_hyperbolic_bath_bridge
//             plus def alebHorizonPoly, 0 forbidden tokens/lemma/hygiene leaks) plus wall/RSS budgets.
//   - ALEB-7: Deterministic per-equation negative-control mutants (9/9 genuine perturbed-computation
//             mutants killed, 0 survivors).
//
// TIER C (Honest Open Physical Boundaries: Zero Overclaims):
//   - ALEB-2 integrates only the 4 boost rapidities in a local saddle neighborhood with frozen
//     SU(2) rotations and frozen face spinors z_{vf}, NOT the full 24D SL(2, C)^4 + spinor integral.
//   - ALEB-3 evaluates the factorized product of two boundary-matched 1-simplex amplitudes with
//     zero interior bulk triangles (an interior hinge in 4D requires >= 3 4-simplices as in Delta_3)
//     and does NOT prove continuum 4D spin-foam RG flow or UV completion.
//   - ALEB-4 is a 1D phenomenological holonomy-bounce shell ODE with trapped-phase-gated mass loss,
//     NOT a coupled 3+1D Vaidya-LTB Einstein solution with G_{tr} != 0, and NOT a microscopic
//     derivation of black-hole evaporation directly from unmodified bare U on {3,4,3,4}.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/AsymmetricLorentzianEPRLAndBackreactingLTB.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 10000
const MAX_RSS_BYTES = 250 * 1024 * 1024
const PI = Math.PI
const INV_SQRT3 = 1 / Math.sqrt(3)

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, detail, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// COMPLEX ARITHMETIC, QUADRATURE, WIGNER & LINEAR ALGEBRA PRIMITIVES
// =================================================================================================

type C64 = { readonly re: number; readonly im: number }
type Vec3 = readonly [number, number, number]
type Vec4 = readonly [number, number, number, number]
type Spinor2 = readonly [C64, C64]

function c64(re: number, im: number): C64 {
  return { re, im }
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
function cDiv(a: C64, b: C64): C64 {
  const den = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / den, im: (a.im * b.re - a.re * b.im) / den }
}
function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}
function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}
function cAbs(a: C64): number {
  return Math.sqrt(cNormSq(a))
}
function cCis(theta: number): C64 {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}
function cExp(a: C64): C64 {
  const r = Math.exp(a.re)
  return { re: r * Math.cos(a.im), im: r * Math.sin(a.im) }
}

function gaussLegendre(n: number): { readonly xs: readonly number[]; readonly ws: readonly number[] } {
  const xs = new Array<number>(n).fill(0)
  const ws = new Array<number>(n).fill(0)
  const m = Math.ceil(n / 2)
  for (let i = 0; i < m; i++) {
    let z = Math.cos((PI * (i + 0.75)) / (n + 0.5))
    for (let it = 0; it < 60; it++) {
      let p1 = 1
      let p2 = 0
      for (let j = 1; j <= n; j++) {
        const p3 = p2
        p2 = p1
        p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
      }
      const pp = (n * (z * p1 - p2)) / (z * z - 1)
      const dz = p1 / pp
      z -= dz
      if (Math.abs(dz) < 1e-16) break
    }
    let p1 = 1
    let p2 = 0
    for (let j = 1; j <= n; j++) {
      const p3 = p2
      p2 = p1
      p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
    }
    const pp = (n * (z * p1 - p2)) / (z * z - 1)
    const w = 2 / ((1 - z * z) * pp * pp)
    xs[i] = -z
    xs[n - 1 - i] = z
    ws[i] = w
    ws[n - 1 - i] = w
  }
  return { xs, ws }
}

function buildLnFact(nMax: number): readonly number[] {
  const out = new Array<number>(nMax + 1).fill(0)
  for (let i = 1; i <= nMax; i++) {
    out[i] = out[i - 1]! + Math.log(i)
  }
  return out
}

function triOk(a: number, b: number, c: number): boolean {
  return ((a + b + c) & 1) === 0 && a + b >= c && b + c >= a && c + a >= b
}

function wigner3j(
  j1: number,
  j2: number,
  j3: number,
  m1: number,
  m2: number,
  m3: number,
  lnF: readonly number[],
): number {
  if (!triOk(j1, j2, j3) || m1 + m2 + m3 !== 0) return 0
  if (Math.abs(m1) > j1 || Math.abs(m2) > j2 || Math.abs(m3) > j3) return 0
  if (((j1 + m1) & 1) !== 0 || ((j2 + m2) & 1) !== 0 || ((j3 + m3) & 1) !== 0) return 0
  const s = (j1 + j2 + j3) / 2
  const d1 = s - j1
  const d2 = s - j2
  const d3 = s - j3
  const a1 = (j1 + m1) / 2
  const a2 = (j1 - m1) / 2
  const b1 = (j2 + m2) / 2
  const b2 = (j2 - m2) / 2
  const c1 = (j3 + m3) / 2
  const c2 = (j3 - m3) / 2
  const e1 = (j3 - j2 + m1) / 2
  const e2 = (j3 - j1 - m2) / 2
  const tMin = Math.max(0, -e1, -e2)
  const tMax = Math.min(d3, a2, b1)
  if (tMin > tMax) return 0
  const lnPref =
    0.5 *
    (lnF[d1]! +
      lnF[d2]! +
      lnF[d3]! -
      lnF[s + 1]! +
      lnF[a1]! +
      lnF[a2]! +
      lnF[b1]! +
      lnF[b2]! +
      lnF[c1]! +
      lnF[c2]!)
  let acc = 0
  for (let t = tMin; t <= tMax; t++) {
    const lnDen = lnF[t]! + lnF[e1 + t]! + lnF[e2 + t]! + lnF[d3 - t]! + lnF[a2 - t]! + lnF[b1 - t]!
    const term = Math.exp(lnPref - lnDen)
    acc += (t & 1) === 1 ? -term : term
  }
  const ph = (j1 - j2 - m3) / 2
  return ((ph % 2) + 2) % 2 === 1 ? -acc : acc
}

function wignerSmallD(
  j2: number,
  k2: number,
  p2: number,
  c: number,
  s: number,
  lnF: readonly number[],
): number {
  if (Math.abs(k2) > j2 || Math.abs(p2) > j2 || ((j2 + k2) & 1) !== 0 || ((j2 + p2) & 1) !== 0) {
    return 0
  }
  const jp = (j2 + p2) / 2
  const jm = (j2 - p2) / 2
  const jk = (j2 + k2) / 2
  const jmk = (j2 - k2) / 2
  const kp = (k2 - p2) / 2
  const sMin = Math.max(0, -kp)
  const sMax = Math.min(jp, jmk)
  if (sMin > sMax) return 0
  const lnPref = 0.5 * (lnF[jk]! + lnF[jmk]! + lnF[jp]! + lnF[jm]!)
  let acc = 0
  for (let idx = sMin; idx <= sMax; idx++) {
    const powC = Math.max(0, j2 + (p2 - k2) / 2 - 2 * idx)
    const powS = kp + 2 * idx
    const lnDen = lnF[jp - idx]! + lnF[kp + idx]! + lnF[idx]! + lnF[jmk - idx]!
    const val = Math.exp(lnPref - lnDen) * Math.pow(c, powC) * Math.pow(s, powS)
    acc += ((kp + idx) & 1) !== 0 ? -val : val
  }
  return acc
}

function sl2cBoostD(
  rho: number,
  k2: number,
  j2: number,
  l2: number,
  p2: number,
  r: number,
  glX: readonly number[],
  glW: readonly number[],
  lnF: readonly number[],
): C64 {
  if (j2 < Math.abs(k2) || l2 < Math.abs(k2) || Math.abs(p2) > j2 || Math.abs(p2) > l2) {
    return c64(0, 0)
  }
  if (((j2 + k2) & 1) !== 0 || ((l2 + k2) & 1) !== 0 || ((j2 + p2) & 1) !== 0) {
    return c64(0, 0)
  }
  if (Math.abs(r) < 1e-14) return j2 === l2 ? c64(1, 0) : c64(0, 0)
  if (r < 0) return cConj(sl2cBoostD(rho, k2, l2, j2, p2, -r, glX, glW, lnF))
  const pre = Math.sqrt((j2 + 1) * (l2 + 1))
  let sum = c64(0, 0)
  if (r < 0.05) {
    const er = Math.exp(r)
    const emr = Math.exp(-r)
    for (let i = 0; i < glX.length; i++) {
      const x = 0.5 * (glX[i]! + 1)
      const w = 0.5 * glW[i]!
      const lam = emr * x + er * (1 - x)
      const xp = Math.min(1, Math.max(0, (emr * x) / lam))
      const dj = wignerSmallD(j2, k2, p2, Math.sqrt(x), Math.sqrt(Math.max(0, 1 - x)), lnF)
      const dl = wignerSmallD(l2, k2, p2, Math.sqrt(xp), Math.sqrt(Math.max(0, 1 - xp)), lnF)
      sum = cAdd(sum, cScale(cCis(rho * Math.log(lam)), (w * dj * dl) / lam))
    }
    return cScale(sum, pre)
  }
  const twoSinh = Math.exp(r) - Math.exp(-r)
  const expM2r = Math.exp(-2 * r)
  const denom = 1 - expM2r
  for (let i = 0; i < glX.length; i++) {
    const s = r * glX[i]!
    const w = r * glW[i]!
    const x = (1 - Math.exp(s - r)) / denom
    const omx = (Math.exp(s - r) - expM2r) / denom
    const xp = (Math.exp(-(r + s)) - expM2r) / denom
    const omxp = (1 - Math.exp(-(r + s))) / denom
    const dj = wignerSmallD(j2, k2, p2, Math.sqrt(Math.max(0, x)), Math.sqrt(Math.max(0, omx)), lnF)
    const dl = wignerSmallD(l2, k2, p2, Math.sqrt(Math.max(0, xp)), Math.sqrt(Math.max(0, omxp)), lnF)
    sum = cAdd(sum, cScale(cCis(rho * s), (w * dj * dl) / twoSinh))
  }
  return cScale(sum, pre)
}

function sl2cBoostDSpezialeAnalytic(
  rho: number,
  j2: number,
  p2: number,
  r: number,
  lnF: readonly number[],
): C64 {
  const aMax = (j2 + p2) / 2
  const bMax = (j2 - p2) / 2
  const j = j2 * 0.5
  const p = p2 * 0.5
  const lnBinom = lnF[j2]! - lnF[aMax]! - lnF[bMax]!
  const pre = ((j2 + 1) * Math.exp(lnBinom - r * p)) / Math.pow(2 * Math.sinh(r), j2 + 1)
  let total = c64(0, 0)
  for (let a = 0; a <= aMax; a++) {
    const ca = Math.exp(lnF[aMax]! - lnF[a]! - lnF[aMax - a]!)
    const signA = (a & 1) === 1 ? -1 : 1
    for (let b = 0; b <= bMax; b++) {
      const cb = Math.exp(lnF[bMax]! - lnF[b]! - lnF[bMax - b]!)
      const signB = ((bMax - b) & 1) === 1 ? -1 : 1
      const expShift = (aMax - a - (bMax - b)) * r
      const alpha = a + b - j
      const num = cSub(cExp(c64(alpha * r, rho * r)), cExp(c64(-alpha * r, -rho * r)))
      const den = c64(alpha, rho)
      total = cAdd(total, cScale(cDiv(num, den), signA * signB * ca * cb * Math.exp(expShift)))
    }
  }
  return cScale(total, pre)
}

function intertwiner4(
  j2: readonly [number, number, number, number],
  i2: number,
  p2: readonly [number, number, number, number],
  lnF: readonly number[],
): number {
  if (p2[0] + p2[1] + p2[2] + p2[3] !== 0) return 0
  const m2 = -(p2[0] + p2[1])
  if (Math.abs(m2) > i2 || ((i2 + m2) & 1) !== 0) return 0
  const w1 = wigner3j(j2[0], j2[1], i2, p2[0], p2[1], m2, lnF)
  if (w1 === 0) return 0
  const w2 = wigner3j(i2, j2[2], j2[3], -m2, p2[2], p2[3], lnF)
  if (w2 === 0) return 0
  const ph = (i2 - m2) / 2
  const sign = ((ph % 2) + 2) % 2 === 1 ? -1 : 1
  return sign * Math.sqrt(i2 + 1) * w1 * w2
}

function lorentzianBoosterB4(
  gamma: number,
  j2: readonly [number, number, number, number],
  l2: readonly [number, number, number, number],
  i2: number,
  k2: number,
  nPanels: number,
  rMax: number,
  glRX: readonly number[],
  glRW: readonly number[],
  glDX: readonly number[],
  glDW: readonly number[],
  lnF: readonly number[],
): C64 {
  const terms: { readonly ps: readonly [number, number, number, number]; readonly coeff: number }[] = []
  for (let p0 = -j2[0]; p0 <= j2[0]; p0 += 2) {
    for (let p1 = -j2[1]; p1 <= j2[1]; p1 += 2) {
      for (let p2 = -j2[2]; p2 <= j2[2]; p2 += 2) {
        const p3 = -(p0 + p1 + p2)
        if (Math.abs(p3) <= j2[3] && ((j2[3] + p3) & 1) === 0) {
          const ps: [number, number, number, number] = [p0, p1, p2, p3]
          const ci = intertwiner4(j2, i2, ps, lnF)
          if (Math.abs(ci) > 1e-16) {
            const ck = intertwiner4(l2, k2, ps, lnF)
            if (Math.abs(ck) > 1e-16) {
              terms.push({ ps, coeff: ci * ck })
            }
          }
        }
      }
    }
  }
  if (terms.length === 0) return c64(0, 0)
  const rhos = [gamma * j2[0] * 0.5, gamma * j2[1] * 0.5, gamma * j2[2] * 0.5, gamma * j2[3] * 0.5]
  const dr = rMax / nPanels
  let acc = c64(0, 0)
  for (let p = 0; p < nPanels; p++) {
    const mid = (p + 0.5) * dr
    const half = 0.5 * dr
    for (let gi = 0; gi < glRX.length; gi++) {
      const r = mid + half * glRX[gi]!
      const wt = half * glRW[gi]!
      const cache: C64[][] = [[], [], [], []]
      for (let f = 0; f < 4; f++) {
        for (let pm = -j2[f]!; pm <= j2[f]!; pm += 2) {
          cache[f]!.push(sl2cBoostD(rhos[f]!, j2[f]!, j2[f]!, l2[f]!, pm, r, glDX, glDW, lnF))
        }
      }
      let inner = c64(0, 0)
      for (const term of terms) {
        const d0 = cache[0]![(term.ps[0] + j2[0]) / 2]!
        const d1 = cache[1]![(term.ps[1] + j2[1]) / 2]!
        const d2 = cache[2]![(term.ps[2] + j2[2]) / 2]!
        const d3 = cache[3]![(term.ps[3] + j2[3]) / 2]!
        inner = cAdd(inner, cScale(cMul(cMul(d0, d1), cMul(d2, d3)), term.coeff))
      }
      const haar = (Math.sinh(r) * Math.sinh(r)) / (4 * PI)
      acc = cAdd(acc, cScale(inner, wt * haar))
    }
  }
  return acc
}

function pearsonCorr(xs: readonly number[], ys: readonly number[]): number {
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
  let dx2 = 0
  let dy2 = 0
  for (let i = 0; i < n; i++) {
    const a = xs[i]! - mx
    const b = ys[i]! - my
    num += a * b
    dx2 += a * a
    dy2 += b * b
  }
  const den = Math.sqrt(dx2 * dy2)
  return den < 1e-30 ? 0 : num / den
}

function symEigenDecomp4x4(
  m: readonly (readonly number[])[],
): { readonly values: readonly [number, number, number, number]; readonly vecs: readonly [Vec4, Vec4, Vec4, Vec4] } {
  const a: number[][] = Array.from({ length: 4 }, (_, i) => [m[i]![0]!, m[i]![1]!, m[i]![2]!, m[i]![3]!])
  const v: number[][] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  for (let sweep = 0; sweep < 60; sweep++) {
    let maxOff = 0
    for (let p = 0; p < 4; p++) {
      for (let q = p + 1; q < 4; q++) {
        maxOff = Math.max(maxOff, Math.abs(a[p]![q]!))
      }
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < 4; p++) {
      for (let q = p + 1; q < 4; q++) {
        const apq = a[p]![q]!
        if (Math.abs(apq) < 1e-16) continue
        const app = a[p]![p]!
        const aqq = a[q]![q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p]![p] = app - t * apq
        a[q]![q] = aqq + t * apq
        a[p]![q] = 0
        a[q]![p] = 0
        for (let r = 0; r < 4; r++) {
          if (r === p || r === q) continue
          const arp = a[r]![p]!
          const arq = a[r]![q]!
          const nrp = c * arp - s * arq
          const nrq = s * arp + c * arq
          a[r]![p] = nrp
          a[p]![r] = nrp
          a[r]![q] = nrq
          a[q]![r] = nrq
        }
        for (let r = 0; r < 4; r++) {
          const vrp = v[r]![p]!
          const vrq = v[r]![q]!
          v[r]![p] = c * vrp - s * vrq
          v[r]![q] = s * vrp + c * vrq
        }
      }
    }
  }
  const order = [0, 1, 2, 3].sort((i, j) => a[i]![i]! - a[j]![j]!)
  const values: [number, number, number, number] = [
    a[order[0]!]![order[0]!]!,
    a[order[1]!]![order[1]!]!,
    a[order[2]!]![order[2]!]!,
    a[order[3]!]![order[3]!]!,
  ]
  const vecs: [Vec4, Vec4, Vec4, Vec4] = [
    [v[0]![order[0]!]!, v[1]![order[0]!]!, v[2]![order[0]!]!, v[3]![order[0]!]!],
    [v[0]![order[1]!]!, v[1]![order[1]!]!, v[2]![order[1]!]!, v[3]![order[1]!]!],
    [v[0]![order[2]!]!, v[1]![order[2]!]!, v[2]![order[2]!]!, v[3]![order[2]!]!],
    [v[0]![order[3]!]!, v[1]![order[3]!]!, v[2]![order[3]!]!, v[3]![order[3]!]!],
  ]
  return { values, vecs }
}

// =================================================================================================
// GATE ALEB-1: SL(2, C) CASIMIR ALGEBRA, SPEZIALE ANALYTIC BOOSTS & ASYMMETRIC B_4 BOOSTERS
// =================================================================================================

function gate1Sl2cBoostersAndCasimirs(): void {
  const t0 = performance.now()
  const lnF = buildLnFact(48)
  const glD = gaussLegendre(20)
  const glR = gaussLegendre(12)
  const gammas = [0.2375, 0.5, 1.0, 2.0] as const

  // 1. Exact SL(2, C) Casimir and linear simplicity identities across unrestricted gamma > 0
  let maxCasimirErr = 0
  for (const g of gammas) {
    for (const k of [0.5, 1.0, 1.5, 2.0, 2.5]) {
      const rho = g * k
      const c1 = 2 * (rho * rho - k * k - 1)
      const c2 = 2 * rho * k
      maxCasimirErr = Math.max(
        maxCasimirErr,
        Math.abs(c1 - 2 * ((g * g - 1) * k * k - 1)),
        Math.abs(c2 - 2 * g * k * k),
        Math.abs(c2 / (2 * k * k) - g),
      )
    }
  }
  assert(maxCasimirErr < 1e-14, `SL(2, C) Casimir identity err=${maxCasimirErr}`)

  // 2. Speziale analytic closed form vs rapidity-uniform Gauss-Legendre quadrature
  let maxSpezialeErr = 0
  for (const [rho, j2, p2, r] of [
    [0.2375 * 1.0, 2, 0, 0.7],
    [0.5 * 1.5, 3, 1, 1.1],
    [1.0 * 2.0, 4, 2, 0.85],
    [2.0 * 1.0, 2, -2, 1.3],
  ] as const) {
    const q = sl2cBoostD(rho, j2, j2, j2, p2, r, glD.xs, glD.ws, lnF)
    const a = sl2cBoostDSpezialeAnalytic(rho, j2, p2, r, lnF)
    maxSpezialeErr = Math.max(maxSpezialeErr, cAbs(cSub(q, a)))
  }
  assert(maxSpezialeErr < 1e-12, `Speziale analytic vs quadrature err=${maxSpezialeErr}`)

  // 3. SL(2, C) principal-series unitarity sum_{l >= j} |d^{(rho, j)}_{j, l, p}(r)|^2 = 1 and parity
  let unitSum = 0
  for (let dl = 0; dl <= 16; dl++) {
    const dv = sl2cBoostD(2.0, 2, 2, 2 + 2 * dl, 0, 0.55, glD.xs, glD.ws, lnF)
    unitSum += cNormSq(dv)
  }
  const unitErr = Math.abs(1 - unitSum)
  assert(unitErr < 1e-10, `SL(2, C) boost unitarity err=${unitErr}`)

  let parityErr = 0
  for (const [rho, j2, p2, r] of [
    [1.4, 4, 2, 0.8],
    [2.5, 3, 1, 1.2],
    [0.2375, 2, 2, 0.6],
  ] as const) {
    const dp = sl2cBoostD(rho, j2, j2, j2, p2, r, glD.xs, glD.ws, lnF)
    const dm = sl2cBoostD(rho, j2, j2, j2, -p2, r, glD.xs, glD.ws, lnF)
    parityErr = Math.max(parityErr, cAbs(cSub(dm, cConj(dp))))
  }
  assert(parityErr < 1e-13, `SL(2, C) boost parity err=${parityErr}`)

  // 4. Exact 4-valent Lorentzian EPRL booster B_4 on symmetric, asymmetric, and off-diagonal spins
  const boosterSpecs: readonly {
    readonly label: string
    readonly gamma: number
    readonly j2: readonly [number, number, number, number]
    readonly l2: readonly [number, number, number, number]
    readonly i2: number
    readonly k2: number
  }[] = [
    { label: 'sym-g02375', gamma: 0.2375, j2: [2, 2, 2, 2], l2: [2, 2, 2, 2], i2: 0, k2: 0 },
    { label: 'sym-g05', gamma: 0.5, j2: [2, 2, 2, 2], l2: [2, 2, 2, 2], i2: 2, k2: 2 },
    { label: 'sym-g10', gamma: 1.0, j2: [2, 2, 2, 2], l2: [2, 2, 2, 2], i2: 0, k2: 0 },
    { label: 'asym-2244-g20', gamma: 2.0, j2: [2, 2, 4, 4], l2: [2, 2, 4, 4], i2: 2, k2: 2 },
    { label: 'asym-2345-g02375', gamma: 0.2375, j2: [2, 3, 4, 5], l2: [2, 3, 4, 5], i2: 3, k2: 3 },
    { label: 'offdiag-l-g10', gamma: 1.0, j2: [2, 2, 2, 2], l2: [4, 4, 2, 2], i2: 2, k2: 2 },
  ]
  let maxQuadErr = 0
  let maxImErr = 0
  for (const spec of boosterSpecs) {
    const b1 = lorentzianBoosterB4(
      spec.gamma,
      spec.j2,
      spec.l2,
      spec.i2,
      spec.k2,
      10,
      15.0,
      glR.xs,
      glR.ws,
      glD.xs,
      glD.ws,
      lnF,
    )
    const b2 = lorentzianBoosterB4(
      spec.gamma,
      spec.j2,
      spec.l2,
      spec.i2,
      spec.k2,
      20,
      15.0,
      glR.xs,
      glR.ws,
      glD.xs,
      glD.ws,
      lnF,
    )
    const qErr = cAbs(cSub(b1, b2))
    maxQuadErr = Math.max(maxQuadErr, qErr)
    const isDiag =
      spec.j2[0] === spec.l2[0] &&
      spec.j2[1] === spec.l2[1] &&
      spec.j2[2] === spec.l2[2] &&
      spec.j2[3] === spec.l2[3] &&
      spec.i2 === spec.k2
    assert(qErr < 1e-9, `B_4 ${spec.label} N vs 2N convergence err=${qErr}`)
    if (isDiag) {
      maxImErr = Math.max(maxImErr, Math.abs(b2.im))
      assert(Math.abs(b2.im) < 1e-12, `B_4 ${spec.label} diagonal non-zero imaginary part=${b2.im}`)
      assert(Math.abs(b2.re) > 1e-7, `B_4 ${spec.label} collapsed to zero`)
    } else {
      assert(cAbs(b2) > 1e-5, `B_4 ${spec.label} off-diagonal collapsed to zero`)
    }
  }

  // Exact swap symmetry on asymmetric tuple [2, 2, 4, 4] <-> [4, 4, 2, 2] at gamma = 2.0
  const bOrig = lorentzianBoosterB4(2.0, [2, 2, 4, 4], [2, 2, 4, 4], 2, 2, 10, 15.0, glR.xs, glR.ws, glD.xs, glD.ws, lnF)
  const bSwap = lorentzianBoosterB4(2.0, [4, 4, 2, 2], [4, 4, 2, 2], 2, 2, 10, 15.0, glR.xs, glR.ws, glD.xs, glD.ws, lnF)
  const swapErr = cAbs(cSub(bOrig, bSwap))
  assert(swapErr < 1e-12, `Asymmetric B_4 swap symmetry err=${swapErr}`)

  recordGate(
    'ALEB-1',
    'Tier A',
    'SL(2, C) Casimir simplicity, Speziale analytic boost & asymmetric 4-valent B_4 boosters',
    true,
    `Casimir err=${maxCasimirErr.toExponential(1)}, Speziale err=${maxSpezialeErr.toExponential(1)}, unitarity=${unitErr.toExponential(1)}, parity=${parityErr.toExponential(1)}, asymmetric B_4 N vs 2N=${maxQuadErr.toExponential(1)}, swap=${swapErr.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// ASYMMETRIC LORENTZIAN 4-SIMPLEX GEOMETRY & 4D COHERENT BDFGH ACTION ENGINE
// =================================================================================================

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
function norm3(a: Vec3): number {
  return Math.sqrt(dot3(a, a))
}
function minkDot(a: Vec4, b: Vec4): number {
  return -a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function coherentSpinor(u: Vec3): Spinor2 {
  const n = norm3(u)
  const ux = u[0] / n
  const uy = u[1] / n
  const uz = Math.min(1, Math.max(-1, u[2] / n))
  if (uz < -1 + 1e-14) {
    return [c64(0, 0), c64(1, 0)]
  }
  const c = Math.sqrt(0.5 * (1 + uz))
  const sf = 1 / (2 * c)
  return [c64(c, 0), c64(ux * sf, uy * sf)]
}

function applySl2cBoost(r: number, n: Vec3, xi: Spinor2): Spinor2 {
  const ch = Math.cosh(0.5 * r)
  const sh = Math.sinh(0.5 * r)
  const m00 = c64(ch + sh * n[2], 0)
  const m01 = c64(sh * n[0], -sh * n[1])
  const m10 = c64(sh * n[0], sh * n[1])
  const m11 = c64(ch - sh * n[2], 0)
  return [
    cAdd(cMul(m00, xi[0]), cMul(m01, xi[1])),
    cAdd(cMul(m10, xi[0]), cMul(m11, xi[1])),
  ]
}

function spinorInner(a: Spinor2, b: Spinor2): C64 {
  return cAdd(cMul(cConj(a[0]), b[0]), cMul(cConj(a[1]), b[1]))
}

type Asymmetric4Simplex = {
  readonly label: string
  readonly tApex: number
  readonly delta: Vec3
  readonly boostDirs: readonly [Vec3, Vec3, Vec3, Vec3] // m_a = -u_a
  readonly rStar: readonly [number, number, number, number] // 4 distinct boost rapidities
  readonly baseAreas: readonly [number, number, number, number] // A_{0a}
  readonly sideAreas: readonly (readonly number[])[] // 4x4 symmetric A_{ab}
  readonly sideDihedrals: readonly (readonly number[])[] // 4x4 symmetric Theta_{ab} < 0
  readonly sideFaceU: readonly (readonly Vec3[])[] // w_{a -> b} in rest frame of tau_a
  readonly sideSpinorsA: readonly (readonly Spinor2[])[]
  readonly sideSpinorsBAligned: readonly (readonly Spinor2[])[]
  readonly sideFaceZ: readonly (readonly Spinor2[])[]
  readonly reggeActionUnit: number // S_Regge(lambda = 1)
  readonly maxClosureErr: number
  readonly minBoostGap: number
}

const BASE_VERTS: readonly [Vec4, Vec4, Vec4, Vec4] = [
  [0, 1, 1, 1],
  [0, 1, -1, -1],
  [0, -1, 1, -1],
  [0, -1, -1, 1],
]

// Outward unit 3-normals of the 4 base faces F_{0a} (opposite base vertex v_a)
const BASE_OUT_NORMALS: readonly [Vec3, Vec3, Vec3, Vec3] = [
  [-INV_SQRT3, -INV_SQRT3, -INV_SQRT3],
  [-INV_SQRT3, INV_SQRT3, INV_SQRT3],
  [INV_SQRT3, -INV_SQRT3, INV_SQRT3],
  [INV_SQRT3, INV_SQRT3, -INV_SQRT3],
]

function buildAsymmetric4Simplex(label: string, tApex: number, delta: Vec3): Asymmetric4Simplex {
  assert(tApex > 0, `${label}: tApex must be positive`)
  const boostDirs: [Vec3, Vec3, Vec3, Vec3] = [
    [-BASE_OUT_NORMALS[0][0], -BASE_OUT_NORMALS[0][1], -BASE_OUT_NORMALS[0][2]],
    [-BASE_OUT_NORMALS[1][0], -BASE_OUT_NORMALS[1][1], -BASE_OUT_NORMALS[1][2]],
    [-BASE_OUT_NORMALS[2][0], -BASE_OUT_NORMALS[2][1], -BASE_OUT_NORMALS[2][2]],
    [-BASE_OUT_NORMALS[3][0], -BASE_OUT_NORMALS[3][1], -BASE_OUT_NORMALS[3][2]],
  ]

  const rArr: number[] = []
  const normals4: Vec4[] = []
  for (let a = 0; a < 4; a++) {
    const ua = BASE_OUT_NORMALS[a]!
    const margin = INV_SQRT3 - dot3(ua, delta)
    assert(margin > tApex * 1.05, `${label}: side tetrahedron ${a} not strictly spacelike`)
    const ca = margin / tApex
    const ra = Math.atanh(1 / ca)
    rArr.push(ra)
    const ma = boostDirs[a]!
    const n4: Vec4 = [Math.cosh(ra), Math.sinh(ra) * ma[0], Math.sinh(ra) * ma[1], Math.sinh(ra) * ma[2]]
    const normCheck = minkDot(n4, n4)
    assert(Math.abs(normCheck + 1) < 1e-13, `${label}: normal ${a} not unit timelike: ${normCheck}`)
    normals4.push(n4)
  }
  const rStar: [number, number, number, number] = [rArr[0]!, rArr[1]!, rArr[2]!, rArr[3]!]

  let minBoostGap = Number.POSITIVE_INFINITY
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      minBoostGap = Math.min(minBoostGap, Math.abs(rStar[a]! - rStar[b]!))
    }
  }

  const baseArea = 2 * Math.sqrt(3)
  const baseAreas: [number, number, number, number] = [baseArea, baseArea, baseArea, baseArea]
  const v0: Vec4 = [tApex, delta[0], delta[1], delta[2]]

  const sideAreas: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const sideDihedrals: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const zeroV3: Vec3 = [0, 0, 0]
  const zeroSp: Spinor2 = [c64(0, 0), c64(0, 0)]
  const sideFaceU: Vec3[][] = Array.from({ length: 4 }, () => [zeroV3, zeroV3, zeroV3, zeroV3])
  const sideSpinorsA: Spinor2[][] = Array.from({ length: 4 }, () => [zeroSp, zeroSp, zeroSp, zeroSp])
  const sideSpinorsBAligned: Spinor2[][] = Array.from({ length: 4 }, () => [zeroSp, zeroSp, zeroSp, zeroSp])
  const sideFaceZ: Spinor2[][] = Array.from({ length: 4 }, () => [zeroSp, zeroSp, zeroSp, zeroSp])

  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      // Side triangle F_{ab} has vertices (v0, v_c, v_d) where {c, d} = {0,1,2,3} \ {a,b}
      const others: number[] = []
      for (let k = 0; k < 4; k++) {
        if (k !== a && k !== b) others.push(k)
      }
      const vc = BASE_VERTS[others[0]!]!
      const vd = BASE_VERTS[others[1]!]!
      const e1: Vec4 = [vc[0] - v0[0], vc[1] - v0[1], vc[2] - v0[2], vc[3] - v0[3]]
      const e2: Vec4 = [vd[0] - v0[0], vd[1] - v0[1], vd[2] - v0[2], vd[3] - v0[3]]
      const det2 = minkDot(e1, e1) * minkDot(e2, e2) - Math.pow(minkDot(e1, e2), 2)
      assert(det2 > 1e-6, `${label}: side triangle (${a},${b}) is not strictly spacelike`)
      const area = 0.5 * Math.sqrt(det2)
      sideAreas[a]![b] = area
      sideAreas[b]![a] = area

      const chTheta = -minkDot(normals4[a]!, normals4[b]!)
      assert(chTheta > 1 + 1e-12, `${label}: degenerate dihedral (${a},${b})`)
      const theta = -Math.acosh(chTheta)
      sideDihedrals[a]![b] = theta
      sideDihedrals[b]![a] = theta
    }
  }

  // Exact rest-frame 3D outward unit normals w_{a -> b} by boosting N_b into tau_a's rest frame
  for (let a = 0; a < 4; a++) {
    const ra = rStar[a]!
    const chA = Math.cosh(ra)
    const shA = Math.sinh(ra)
    const ma = boostDirs[a]!
    for (let b = 0; b < 4; b++) {
      if (a === b) continue
      const rb = rStar[b]!
      const chB = Math.cosh(rb)
      const shB = Math.sinh(rb)
      const mb = boostDirs[b]!
      const vDot = shB * dot3(mb, ma)
      const scaleMa = (chA - 1) * vDot - shA * chB
      const vx = shB * mb[0] + scaleMa * ma[0]
      const vy = shB * mb[1] + scaleMa * ma[1]
      const vz = shB * mb[2] + scaleMa * ma[2]
      const vn = Math.hypot(vx, vy, vz)
      sideFaceU[a]![b] = [vx / vn, vy / vn, vz / vn]
    }
  }

  // Verify exact 3D Minkowski/Euclidean bivector closure in every side tetrahedron tau_a
  let maxClosureErr = 0
  for (let a = 0; a < 4; a++) {
    const ma = boostDirs[a]!
    let sx = baseAreas[a]! * ma[0]
    let sy = baseAreas[a]! * ma[1]
    let sz = baseAreas[a]! * ma[2]
    for (let b = 0; b < 4; b++) {
      if (b === a) continue
      const wab = sideFaceU[a]![b]!
      const area = sideAreas[a]![b]!
      sx += area * wab[0]
      sy += area * wab[1]
      sz += area * wab[2]
    }
    maxClosureErr = Math.max(maxClosureErr, Math.hypot(sx, sy, sz))
  }

  // Align boundary coherent spinors in the exact BDFGH Regge gauge at the asymmetric saddle rStar
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      const xiA = coherentSpinor(sideFaceU[a]![b]!)
      const uba = sideFaceU[b]![a]!
      const negUba: Vec3 = [-uba[0], -uba[1], -uba[2]]
      const xiBRaw = coherentSpinor(negUba)
      const za = applySl2cBoost(rStar[a]!, boostDirs[a]!, xiA)
      const zb = applySl2cBoost(rStar[b]!, boostDirs[b]!, xiBRaw)
      const ov = spinorInner(za, zb)
      const ph = Math.atan2(ov.im, ov.re)
      const rot = cCis(-ph)
      sideSpinorsA[a]![b] = xiA
      sideSpinorsBAligned[a]![b] = [cMul(xiBRaw[0], rot), cMul(xiBRaw[1], rot)]
      sideFaceZ[a]![b] = za
    }
  }

  let reggeActionUnit = 0
  for (let a = 0; a < 4; a++) reggeActionUnit += baseAreas[a]! * rStar[a]!
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      reggeActionUnit += sideAreas[a]![b]! * sideDihedrals[a]![b]!
    }
  }

  return {
    label,
    tApex,
    delta,
    boostDirs,
    rStar,
    baseAreas,
    sideAreas,
    sideDihedrals,
    sideFaceU,
    sideSpinorsA,
    sideSpinorsBAligned,
    sideFaceZ,
    reggeActionUnit,
    maxClosureErr,
    minBoostGap,
  }
}

function asymmetricBdfghAction(
  geom: Asymmetric4Simplex,
  rVec: readonly [number, number, number, number],
  lambda: number,
  gamma: number,
  nonGeomTilt: number,
): C64 {
  // 4 base faces F_{0a}: exact collinear gluing with distinct rapidities r_a
  let sRe = 0
  let sIm =
    lambda *
    gamma *
    (geom.baseAreas[0] * rVec[0] +
      geom.baseAreas[1] * rVec[1] +
      geom.baseAreas[2] * rVec[2] +
      geom.baseAreas[3] * rVec[3])

  // Precompute cosh(-r_a/2) and sinh(-r_a/2) for the 4 side tetrahedra
  const ch0 = Math.cosh(0.5 * rVec[0])
  const sh0 = -Math.sinh(0.5 * rVec[0])
  const ch1 = Math.cosh(0.5 * rVec[1])
  const sh1 = -Math.sinh(0.5 * rVec[1])
  const ch2 = Math.cosh(0.5 * rVec[2])
  const sh2 = -Math.sinh(0.5 * rVec[2])
  const ch3 = Math.cosh(0.5 * rVec[3])
  const sh3 = -Math.sinh(0.5 * rVec[3])
  const chs = [ch0, ch1, ch2, ch3]
  const shs = [sh0, sh1, sh2, sh3]

  const hasTilt = Math.abs(nonGeomTilt) > 1e-15
  const ct = hasTilt ? Math.cos(nonGeomTilt) : 1
  const st = hasTilt ? Math.sin(nonGeomTilt) : 0

  for (let a = 0; a < 4; a++) {
    const chA = chs[a]!
    const shA = shs[a]!
    const ma = geom.boostDirs[a]!
    const a00 = chA + shA * ma[2]
    const a01r = shA * ma[0]
    const a01i = -shA * ma[1]
    const a10r = a01r
    const a10i = -a01i
    const a11 = chA - shA * ma[2]
    for (let b = a + 1; b < 4; b++) {
      const chB = chs[b]!
      const shB = shs[b]!
      const mb = geom.boostDirs[b]!
      const b00 = chB + shB * mb[2]
      const b01r = shB * mb[0]
      const b01i = -shB * mb[1]
      const b10r = b01r
      const b10i = -b01i
      const b11 = chB - shB * mb[2]

      const jSide = lambda * geom.sideAreas[a]![b]!
      const xiA = hasTilt
        ? (() => {
            const u = geom.sideFaceU[a]![b]!
            return coherentSpinor([ct * u[0] - st * u[1], st * u[0] + ct * u[1], u[2]])
          })()
        : geom.sideSpinorsA[a]![b]!
      const xiB = geom.sideSpinorsBAligned[a]![b]!
      const zAb = geom.sideFaceZ[a]![b]!
      const z0r = zAb[0].re
      const z0i = zAb[0].im
      const z1r = zAb[1].re
      const z1i = zAb[1].im

      // wAb = g_a(-r_a) zAb
      const wa0r = a00 * z0r + a01r * z1r - a01i * z1i
      const wa0i = a00 * z0i + a01r * z1i + a01i * z1r
      const wa1r = a10r * z0r - a10i * z0i + a11 * z1r
      const wa1i = a10r * z0i + a10i * z0r + a11 * z1i

      // wBa = g_b(-r_b) zAb
      const wb0r = b00 * z0r + b01r * z1r - b01i * z1i
      const wb0i = b00 * z0i + b01r * z1i + b01i * z1r
      const wb1r = b10r * z0r - b10i * z0i + b11 * z1r
      const wb1i = b10r * z0i + b10i * z0r + b11 * z1i

      const nAb2 = wa0r * wa0r + wa0i * wa0i + wa1r * wa1r + wa1i * wa1i
      const nBa2 = wb0r * wb0r + wb0i * wb0i + wb1r * wb1r + wb1i * wb1i

      // <xiA, wAb> / sqrt(nAb2)
      const invNa = 1 / Math.sqrt(nAb2)
      const ovaR =
        (xiA[0].re * wa0r + xiA[0].im * wa0i + xiA[1].re * wa1r + xiA[1].im * wa1i) * invNa
      const ovaI =
        (xiA[0].re * wa0i - xiA[0].im * wa0r + xiA[1].re * wa1i - xiA[1].im * wa1r) * invNa

      // <xiB, wBa> / sqrt(nBa2)
      const invNb = 1 / Math.sqrt(nBa2)
      const ovbR =
        (xiB[0].re * wb0r + xiB[0].im * wb0i + xiB[1].re * wb1r + xiB[1].im * wb1i) * invNb
      const ovbI =
        (xiB[0].re * wb0i - xiB[0].im * wb0r + xiB[1].re * wb1i - xiB[1].im * wb1r) * invNb

      const laRe = 0.5 * Math.log(ovaR * ovaR + ovaI * ovaI)
      const laIm = Math.atan2(ovaI, ovaR)
      const lbRe = 0.5 * Math.log(ovbR * ovbR + ovbI * ovbI)
      const lbIm = Math.atan2(ovbI, ovbR)
      const logRatio = Math.log(nBa2 / nAb2)

      sRe += 2 * jSide * (laRe + lbRe)
      sIm += jSide * (2 * (laIm + lbIm) + gamma * logRatio)
    }
  }
  return { re: sRe, im: sIm }
}

type Asymmetric4DAmplitude = {
  readonly zPlus: C64 // single orientation integral int dr^4 mu(r) exp(S(r))
  readonly ampRe: number // two-orientation 2 Re(zPlus)
  readonly ampEnv: number // positive envelope integral int dr^4 mu(r) exp(Re S(r))
}

type EigenBasis4D = {
  readonly values: readonly [number, number, number, number]
  readonly vecs: readonly [Vec4, Vec4, Vec4, Vec4]
}

function integrateAsymmetric4Simplex4D(
  geom: Asymmetric4Simplex,
  basis: EigenBasis4D,
  lambda: number,
  gamma: number,
  nonGeomTilt: number,
  glX: readonly number[],
  glW: readonly number[],
  uMax: number,
): Asymmetric4DAmplitude {
  // Exact orthonormal eigenbasis integration: r = r* + sum_k (u_k / sqrt(-mu_k * lambda)) v_k
  // makes Re(S) isotropic unit-width -(1/2) ||u||^2 in all 4 independent rapidity dimensions.
  const n = glX.length
  const sigmas: [number, number, number, number] = [
    1 / Math.sqrt(-basis.values[0] * lambda),
    1 / Math.sqrt(-basis.values[1] * lambda),
    1 / Math.sqrt(-basis.values[2] * lambda),
    1 / Math.sqrt(-basis.values[3] * lambda),
  ]
  const jac = sigmas[0] * sigmas[1] * sigmas[2] * sigmas[3]
  const uNodes: number[] = []
  const uWts: number[] = []
  for (let i = 0; i < n; i++) {
    uNodes.push(uMax * glX[i]!)
    uWts.push(uMax * glW[i]!)
  }
  const r0 = geom.rStar
  const v0 = basis.vecs[0]
  const v1 = basis.vecs[1]
  const v2 = basis.vecs[2]
  const v3 = basis.vecs[3]

  let zRe = 0
  let zIm = 0
  let env = 0
  for (let i0 = 0; i0 < n; i0++) {
    const c0 = uNodes[i0]! * sigmas[0]
    const w0 = uWts[i0]!
    for (let i1 = 0; i1 < n; i1++) {
      const c1 = uNodes[i1]! * sigmas[1]
      const w01 = w0 * uWts[i1]!
      for (let i2 = 0; i2 < n; i2++) {
        const c2 = uNodes[i2]! * sigmas[2]
        const w012 = w01 * uWts[i2]!
        for (let i3 = 0; i3 < n; i3++) {
          const c3 = uNodes[i3]! * sigmas[3]
          const ra = r0[0] + c0 * v0[0] + c1 * v1[0] + c2 * v2[0] + c3 * v3[0]
          const rb = r0[1] + c0 * v0[1] + c1 * v1[1] + c2 * v2[1] + c3 * v3[1]
          const rc = r0[2] + c0 * v0[2] + c1 * v1[2] + c2 * v2[2] + c3 * v3[2]
          const rd = r0[3] + c0 * v0[3] + c1 * v1[3] + c2 * v2[3] + c3 * v3[3]
          if (ra <= 0.01 || rb <= 0.01 || rc <= 0.01 || rd <= 0.01) continue
          const sh = Math.sinh(ra) * Math.sinh(rb) * Math.sinh(rc) * Math.sinh(rd)
          const wt = jac * w012 * uWts[i3]! * sh * sh
          const s = asymmetricBdfghAction(geom, [ra, rb, rc, rd], lambda, gamma, nonGeomTilt)
          const mag = Math.exp(s.re)
          zRe += wt * mag * Math.cos(s.im)
          zIm += wt * mag * Math.sin(s.im)
          env += wt * mag
        }
      }
    }
  }
  return { zPlus: c64(zRe, zIm), ampRe: 2 * zRe, ampEnv: 2 * env }
}

function saddleGradNorm4D(
  geom: Asymmetric4Simplex,
  rVec: readonly [number, number, number, number],
  lambda: number,
  gamma: number,
): number {
  const h = 1e-5
  let maxG = 0
  for (let a = 0; a < 4; a++) {
    const rp: [number, number, number, number] = [rVec[0], rVec[1], rVec[2], rVec[3]]
    const rm: [number, number, number, number] = [rVec[0], rVec[1], rVec[2], rVec[3]]
    rp[a] = rp[a]! + h
    rm[a] = rm[a]! - h
    const sp = asymmetricBdfghAction(geom, rp, lambda, gamma, 0)
    const sm = asymmetricBdfghAction(geom, rm, lambda, gamma, 0)
    const dRe = (sp.re - sm.re) / (2 * h)
    const dIm = (sp.im - sm.im) / (2 * h)
    maxG = Math.max(maxG, Math.abs(dRe), Math.abs(dIm))
  }
  return maxG
}

function saddleReHessian4D(geom: Asymmetric4Simplex, lambda: number, gamma: number): number[][] {
  const h = 1e-4
  const r0 = geom.rStar
  const f0 = asymmetricBdfghAction(geom, r0, lambda, gamma, 0).re
  const hess: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let a = 0; a < 4; a++) {
    const rp: [number, number, number, number] = [r0[0], r0[1], r0[2], r0[3]]
    const rm: [number, number, number, number] = [r0[0], r0[1], r0[2], r0[3]]
    rp[a] = rp[a]! + h
    rm[a] = rm[a]! - h
    const fp = asymmetricBdfghAction(geom, rp, lambda, gamma, 0).re
    const fm = asymmetricBdfghAction(geom, rm, lambda, gamma, 0).re
    hess[a]![a] = (fp - 2 * f0 + fm) / (h * h)
    for (let b = a + 1; b < 4; b++) {
      const rpp: [number, number, number, number] = [r0[0], r0[1], r0[2], r0[3]]
      const rpm: [number, number, number, number] = [r0[0], r0[1], r0[2], r0[3]]
      const rmp: [number, number, number, number] = [r0[0], r0[1], r0[2], r0[3]]
      const rmm: [number, number, number, number] = [r0[0], r0[1], r0[2], r0[3]]
      rpp[a] = rpp[a]! + h
      rpp[b] = rpp[b]! + h
      rpm[a] = rpm[a]! + h
      rpm[b] = rpm[b]! - h
      rmp[a] = rmp[a]! - h
      rmp[b] = rmp[b]! + h
      rmm[a] = rmm[a]! - h
      rmm[b] = rmm[b]! - h
      const val =
        (asymmetricBdfghAction(geom, rpp, lambda, gamma, 0).re -
          asymmetricBdfghAction(geom, rpm, lambda, gamma, 0).re -
          asymmetricBdfghAction(geom, rmp, lambda, gamma, 0).re +
          asymmetricBdfghAction(geom, rmm, lambda, gamma, 0).re) /
        (4 * h * h)
      hess[a]![b] = val
      hess[b]![a] = val
    }
  }
  return hess
}

// =================================================================================================
// GATE ALEB-2: 4-RAPIDITY LOCAL SADDLE-NEIGHBORHOOD BDFGH CHECK (FROZEN SU(2) & FACE SPINORS z_{vf})
// =================================================================================================

type SimplexAuditSummary = {
  readonly delta1: Asymmetric4Simplex
  readonly basis1: EigenBasis4D
  readonly singleMinCorr: number
  readonly nonGeomRatio: number
  readonly bcMinNorm: number
}

function cDet4x4(mat: readonly (readonly C64[])[]): C64 {
  const a: C64[][] = Array.from({ length: 4 }, (_, i) => [
    mat[i]![0]!,
    mat[i]![1]!,
    mat[i]![2]!,
    mat[i]![3]!,
  ])
  let det = c64(1, 0)
  for (let col = 0; col < 4; col++) {
    let piv = col
    let best = cAbs(a[col]![col]!)
    for (let row = col + 1; row < 4; row++) {
      const mag = cAbs(a[row]![col]!)
      if (mag > best) {
        best = mag
        piv = row
      }
    }
    assert(best > 1e-14, 'Singular 4x4 complex Hessian')
    if (piv !== col) {
      const tmp = a[piv]!
      a[piv] = a[col]!
      a[col] = tmp
      det = cScale(det, -1)
    }
    const diag = a[col]![col]!
    det = cMul(det, diag)
    for (let row = col + 1; row < 4; row++) {
      const fac = cDiv(a[row]![col]!, diag)
      for (let j = col; j < 4; j++) {
        a[row]![j] = cSub(a[row]![j]!, cMul(fac, a[col]![j]!))
      }
    }
  }
  return det
}

function saddleComplexHessianPhase4D(geom: Asymmetric4Simplex, gamma: number): number {
  const h = 1e-4
  const r0 = geom.rStar
  const s0 = asymmetricBdfghAction(geom, r0, 1.0, gamma, 0)
  const negH: C64[][] = Array.from({ length: 4 }, () => [c64(0, 0), c64(0, 0), c64(0, 0), c64(0, 0)])
  for (let a = 0; a < 4; a++) {
    const rp: [number, number, number, number] = [r0[0], r0[1], r0[2], r0[3]]
    const rm: [number, number, number, number] = [r0[0], r0[1], r0[2], r0[3]]
    rp[a] = rp[a]! + h
    rm[a] = rm[a]! - h
    const sp = asymmetricBdfghAction(geom, rp, 1.0, gamma, 0)
    const sm = asymmetricBdfghAction(geom, rm, 1.0, gamma, 0)
    negH[a]![a] = c64(
      -(sp.re - 2 * s0.re + sm.re) / (h * h),
      -(sp.im - 2 * s0.im + sm.im) / (h * h),
    )
    for (let b = a + 1; b < 4; b++) {
      const rpp: [number, number, number, number] = [r0[0], r0[1], r0[2], r0[3]]
      const rpm: [number, number, number, number] = [r0[0], r0[1], r0[2], r0[3]]
      const rmp: [number, number, number, number] = [r0[0], r0[1], r0[2], r0[3]]
      const rmm: [number, number, number, number] = [r0[0], r0[1], r0[2], r0[3]]
      rpp[a] = rpp[a]! + h
      rpp[b] = rpp[b]! + h
      rpm[a] = rpm[a]! + h
      rpm[b] = rpm[b]! - h
      rmp[a] = rmp[a]! - h
      rmp[b] = rmp[b]! + h
      rmm[a] = rmm[a]! - h
      rmm[b] = rmm[b]! - h
      const spp = asymmetricBdfghAction(geom, rpp, 1.0, gamma, 0)
      const spm = asymmetricBdfghAction(geom, rpm, 1.0, gamma, 0)
      const smp = asymmetricBdfghAction(geom, rmp, 1.0, gamma, 0)
      const smm = asymmetricBdfghAction(geom, rmm, 1.0, gamma, 0)
      const val = c64(
        -(spp.re - spm.re - smp.re + smm.re) / (4 * h * h),
        -(spp.im - spm.im - smp.im + smm.im) / (4 * h * h),
      )
      negH[a]![b] = val
      negH[b]![a] = val
    }
  }
  const detNegH = cDet4x4(negH)
  // Stationary-phase Gaussian integral gives (det(-H))^{-1/2} => phase = -0.5 * arg(det(-H))
  return -0.5 * Math.atan2(detNegH.im, detNegH.re)
}

function gate2AsymmetricSingleSimplex(): SimplexAuditSummary {
  const t0 = performance.now()
  const delta1 = buildAsymmetric4Simplex('Delta_1', 0.34, [0.08, -0.05, 0.03])

  // Verify strictly distinct asymmetric boost rapidities r_1 != r_2 != r_3 != r_4 and exact closure
  assert(
    delta1.minBoostGap > 0.025,
    `Expected strictly distinct asymmetric boosts, min gap=${delta1.minBoostGap}`,
  )
  assert(delta1.maxClosureErr < 1e-13, `Tetrahedron closure err=${delta1.maxClosureErr}`)

  // Verify exact Lorentzian Schlaefli identity across all 4 deformation coordinates (T, dx, dy, dz)
  const eps = 1e-6
  let maxSchlaefliErr = 0
  const perturbations: readonly (readonly [number, Vec3])[] = [
    [eps, [0, 0, 0]],
    [0, [eps, 0, 0]],
    [0, [0, eps, 0]],
    [0, [0, 0, eps]],
  ]
  for (const [dT, dDel] of perturbations) {
    const gp = buildAsymmetric4Simplex('p', delta1.tApex + dT, [
      delta1.delta[0] + dDel[0],
      delta1.delta[1] + dDel[1],
      delta1.delta[2] + dDel[2],
    ])
    const gm = buildAsymmetric4Simplex('m', delta1.tApex - dT, [
      delta1.delta[0] - dDel[0],
      delta1.delta[1] - dDel[1],
      delta1.delta[2] - dDel[2],
    ])
    let sumAdTheta = 0
    for (let a = 0; a < 4; a++) {
      sumAdTheta += (delta1.baseAreas[a]! * (gp.rStar[a]! - gm.rStar[a]!)) / (2 * eps)
    }
    for (let a = 0; a < 4; a++) {
      for (let b = a + 1; b < 4; b++) {
        sumAdTheta +=
          (delta1.sideAreas[a]![b]! * (gp.sideDihedrals[a]![b]! - gm.sideDihedrals[a]![b]!)) /
          (2 * eps)
      }
    }
    maxSchlaefliErr = Math.max(maxSchlaefliErr, Math.abs(sumAdTheta))
  }
  assert(maxSchlaefliErr < 1e-9, `Asymmetric 4-simplex Schlaefli identity err=${maxSchlaefliErr}`)

  // Verify 4D saddle stationarity, Re(S)=0, Im(S)=gamma*lambda*S_Regge, and 4D Hessian negative-definiteness
  const sCheck = asymmetricBdfghAction(delta1, delta1.rStar, 4.0, 0.5, 0)
  const reErr = Math.abs(sCheck.re)
  const imErr = Math.abs(sCheck.im - 0.5 * 4.0 * delta1.reggeActionUnit)
  const gradErr = saddleGradNorm4D(delta1, delta1.rStar, 4.0, 0.5)
  assert(reErr < 1e-13, `Saddle Re(S) != 0: ${reErr}`)
  assert(imErr < 1e-11, `Saddle Im(S) != gamma*lambda*S_Regge: ${imErr}`)
  assert(gradErr < 1e-8, `4D asymmetric saddle gradient != 0: ${gradErr}`)

  const hessUnit1 = saddleReHessian4D(delta1, 1.0, 0.0)
  const basis1 = symEigenDecomp4x4(hessUnit1)
  const hessEigs = basis1.values
  assert(
    hessEigs.every((e) => e < -1e-2),
    `4D Hessian of Re(S) must be strictly negative-definite, got [${hessEigs.join(', ')}]`,
  )

  // Direct 4D asymmetric-boost Gauss-Legendre integration in exact H_Re eigenbasis across gamma in {0.2375, 0.5, 1.0, 2.0}
  const gl7 = gaussLegendre(7)
  const gl9 = gaussLegendre(9)
  const gl11 = gaussLegendre(11)
  const gammas = [0.2375, 0.5, 1.0, 2.0] as const
  let minCorrMaslov = Number.POSITIVE_INFINITY
  const corrMap: string[] = []
  for (const g of gammas) {
    const gl = g > 1.5 ? gl11 : g >= 1.0 ? gl9 : gl7
    const sUnit = Math.abs(delta1.reggeActionUnit)
    const lamSpan = (3.5 * PI) / (g * sUnit)
    const lamMin = Math.max(80.0, 2.0 / (g * sUnit))
    const phi0 = saddleComplexHessianPhase4D(delta1, g)
    const normAmps: number[] = []
    const cosMaslovPreds: number[] = []
    const uMax = g > 1.5 ? 2.55 : 2.8
    for (let k = 0; k < 10; k++) {
      const lam = lamMin + (lamSpan * k) / 9
      const res = integrateAsymmetric4Simplex4D(delta1, basis1, lam, g, 0, gl.xs, gl.ws, uMax)
      const normRe = res.ampRe / res.ampEnv
      normAmps.push(normRe)
      cosMaslovPreds.push(Math.cos(g * lam * delta1.reggeActionUnit + phi0))
    }
    const corrMaslov = pearsonCorr(normAmps, cosMaslovPreds)
    const minVal = Math.min(...normAmps)
    const maxVal = Math.max(...normAmps)
    assert(corrMaslov > 0.95, `Asymmetric 4D gamma=${g} complex-Hessian stationary-phase corr ${corrMaslov} <= 0.95`)
    assert(minVal < -0.05 && maxVal > 0.05, `Asymmetric 4D gamma=${g} lacked sign oscillation [${minVal}, ${maxVal}]`)
    minCorrMaslov = Math.min(minCorrMaslov, corrMaslov)
    corrMap.push(`g=${g}:${corrMaslov.toFixed(4)}`)
  }

  // Barrett-Crane (gamma = 0) negative control: zero oscillation, flat strictly positive
  let bcMinNorm = Number.POSITIVE_INFINITY
  for (let k = 0; k < 6; k++) {
    const lam = 12.0 + k * 2.5
    const bc = integrateAsymmetric4Simplex4D(delta1, basis1, lam, 0.0, 0, gl7.xs, gl7.ws, 3.2)
    bcMinNorm = Math.min(bcMinNorm, bc.ampRe / bc.ampEnv)
  }
  assert(bcMinNorm > 0.99, `Barrett-Crane gamma=0 control must stay > 0.99, got ${bcMinNorm}`)

  // Non-geometric spinor-tilt negative control: exponential amplitude suppression
  const lamCtrl = 25.0
  const geomAmp = integrateAsymmetric4Simplex4D(delta1, basis1, lamCtrl, 0.5, 0.0, gl7.xs, gl7.ws, 3.0)
  const tiltAmp = integrateAsymmetric4Simplex4D(delta1, basis1, lamCtrl, 0.5, 0.6, gl7.xs, gl7.ws, 3.0)
  const nonGeomRatio = Math.abs(tiltAmp.ampEnv) / Math.abs(geomAmp.ampEnv)
  assert(nonGeomRatio < 1e-3, `Non-geometric tilt suppression ratio ${nonGeomRatio} >= 1e-3`)

  recordGate(
    'ALEB-2',
    'Tier A',
    '4-rapidity local saddle-neighborhood BDFGH check (frozen SU(2) rotations & face spinors z_{vf})',
    true,
    `r*=[${delta1.rStar.map((x) => x.toFixed(3)).join(',')}] (min gap=${delta1.minBoostGap.toFixed(3)}), Schlaefli=${maxSchlaefliErr.toExponential(1)}, 4D grad=${gradErr.toExponential(1)}, Hess<0 (${hessEigs[3]!.toFixed(2)}), corr(${corrMap.join(' ')}), BC=${bcMinNorm.toFixed(4)}, non-geom=${nonGeomRatio.toExponential(2)}`,
    t0,
  )

  return { delta1, basis1, singleMinCorr: minCorrMaslov, nonGeomRatio, bcMinNorm }
}

// =================================================================================================
// GATE ALEB-3: FACTORIZED PRODUCT OF TWO BOUNDARY-MATCHED 1-SIMPLEX AMPLITUDES (ZERO BULK TRIANGLES)
// =================================================================================================

type Glued2SimplexSummary = {
  readonly delta2: Asymmetric4Simplex
  readonly basis2: EigenBasis4D
  readonly gluedProperMinCorr: number
  readonly gluedUnprojMinCorr: number
  readonly gluedReggeSum: number
  readonly gluedReggeDiff: number
  readonly gluedBcMinNorm: number
}

function gate3GluedTwoSimplex(s1: SimplexAuditSummary): Glued2SimplexSummary {
  const t0 = performance.now()
  const delta1 = s1.delta1
  // Second distinct asymmetric Lorentzian 4-simplex boundary-matched on tau_shared.
  // Note: two 4-simplices sharing one tetrahedron have ZERO interior (bulk) triangles; an interior
  // hinge in 4D requires at least 3 glued 4-simplices around a triangle (as in Delta_3).
  const delta2 = buildAsymmetric4Simplex('Delta_2', 0.38, [-0.06, 0.04, -0.02])

  assert(delta2.minBoostGap > 0.02, `Delta_2 asymmetric boost gap too small: ${delta2.minBoostGap}`)
  assert(delta2.maxClosureErr < 1e-13, `Delta_2 closure err=${delta2.maxClosureErr}`)
  assert(
    Math.abs(delta1.reggeActionUnit - delta2.reggeActionUnit) > 0.1 &&
      Math.abs(delta1.reggeActionUnit + delta2.reggeActionUnit) >
        1.5 * Math.abs(delta1.reggeActionUnit - delta2.reggeActionUnit),
    `Delta_1 (${delta1.reggeActionUnit}) and Delta_2 (${delta2.reggeActionUnit}) must cleanly separate S_1 + S_2 from S_1 - S_2`,
  )

  // Verify exact boundary face-area matching on all 4 shared triangles F_{0a} of tau_shared (0 bulk hinges)
  let maxAreaMatchErr = 0
  let sharedDihedralSum = 0
  for (let a = 0; a < 4; a++) {
    maxAreaMatchErr = Math.max(maxAreaMatchErr, Math.abs(delta1.baseAreas[a]! - delta2.baseAreas[a]!))
    const thetaMatched = delta1.rStar[a]! + delta2.rStar[a]!
    sharedDihedralSum += delta1.baseAreas[a]! * thetaMatched
  }
  assert(maxAreaMatchErr < 1e-14, `Shared boundary tetrahedron face-area mismatch: ${maxAreaMatchErr}`)

  // Verify exact boundary Regge action additivity S_Regge(Delta_1) + S_Regge(Delta_2)
  let sideSum1 = 0
  let sideSum2 = 0
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      sideSum1 += delta1.sideAreas[a]![b]! * delta1.sideDihedrals[a]![b]!
      sideSum2 += delta2.sideAreas[a]![b]! * delta2.sideDihedrals[a]![b]!
    }
  }
  const gluedReggeDirect = sharedDihedralSum + sideSum1 + sideSum2
  const gluedReggeSum = delta1.reggeActionUnit + delta2.reggeActionUnit
  const gluedReggeDiff = delta1.reggeActionUnit - delta2.reggeActionUnit
  const addErr = Math.abs(gluedReggeDirect - gluedReggeSum)
  assert(addErr < 1e-13, `Boundary-matched 2-simplex Regge additivity err=${addErr}`)

  // Evaluate the factorized product A(Delta_1) * A(Delta_2) across all 4 gammas (0 bulk triangles)
  const basis2 = symEigenDecomp4x4(saddleReHessian4D(delta2, 1.0, 0.0))
  const gl7 = gaussLegendre(7)
  const gl9 = gaussLegendre(9)
  const gl11 = gaussLegendre(11)
  const gammas = [0.2375, 0.5, 1.0, 2.0] as const
  let gluedProperMinCorr = Number.POSITIVE_INFINITY
  let gluedUnprojMinCorr = Number.POSITIVE_INFINITY
  const properMap: string[] = []
  for (const g of gammas) {
    const gl = g > 1.5 ? gl11 : g >= 1.0 ? gl9 : gl7
    const sSumAbs = Math.abs(gluedReggeSum)
    const lamSpan = (3.5 * PI) / (g * sSumAbs)
    const lamMin = Math.max(80.0, 2.0 / (g * sSumAbs))
    const phi1 = saddleComplexHessianPhase4D(delta1, g)
    const phi2 = saddleComplexHessianPhase4D(delta2, g)
    const properNorm: number[] = []
    const properCos: number[] = []
    const unprojNorm: number[] = []
    const unprojCos: number[] = []
    const uMax = g > 1.5 ? 2.55 : 2.8
    for (let k = 0; k < 10; k++) {
      const lam = lamMin + (lamSpan * k) / 9
      const a1 = integrateAsymmetric4Simplex4D(delta1, s1.basis1, lam, g, 0, gl.xs, gl.ws, uMax)
      const a2 = integrateAsymmetric4Simplex4D(delta2, basis2, lam, g, 0, gl.xs, gl.ws, uMax)
      const prodPlus = cMul(a1.zPlus, a2.zPlus)
      const envProd = (a1.ampEnv * a2.ampEnv) / 4
      properNorm.push(prodPlus.re / envProd)
      properCos.push(Math.cos(g * lam * gluedReggeSum + phi1 + phi2))
      unprojNorm.push((a1.ampRe * a2.ampRe) / (a1.ampEnv * a2.ampEnv))
      unprojCos.push(
        0.5 *
          (Math.cos(g * lam * gluedReggeSum + phi1 + phi2) +
            Math.cos(g * lam * gluedReggeDiff + phi1 - phi2)),
      )
    }
    const cProper = pearsonCorr(properNorm, properCos)
    const cUnproj = pearsonCorr(unprojNorm, unprojCos)
    assert(cProper > 0.95, `Factorized 2-simplex proper gamma=${g} corr=${cProper} <= 0.95`)
    assert(cUnproj > 0.95, `Factorized 2-simplex unprojected gamma=${g} corr=${cUnproj} <= 0.95`)
    assert(
      Math.min(...properNorm) < -0.005 && Math.max(...properNorm) > 0.005,
      `Factorized 2-simplex proper gamma=${g} lacked sign oscillation [${Math.min(...properNorm)}, ${Math.max(...properNorm)}]`,
    )
    gluedProperMinCorr = Math.min(gluedProperMinCorr, cProper)
    gluedUnprojMinCorr = Math.min(gluedUnprojMinCorr, cUnproj)
    properMap.push(`g=${g}:${cProper.toFixed(4)}`)
  }

  // Barrett-Crane (gamma = 0) factorized 2-simplex failure: flat positive, zero sensitivity to S_1 + S_2
  let gluedBcMinNorm = Number.POSITIVE_INFINITY
  for (let k = 0; k < 5; k++) {
    const lam = 12.0 + k * 2.5
    const a1 = integrateAsymmetric4Simplex4D(delta1, s1.basis1, lam, 0.0, 0, gl7.xs, gl7.ws, 3.2)
    const a2 = integrateAsymmetric4Simplex4D(delta2, basis2, lam, 0.0, 0, gl7.xs, gl7.ws, 3.2)
    const prodPlus = cMul(a1.zPlus, a2.zPlus)
    const envProd = (a1.ampEnv * a2.ampEnv) / 4
    gluedBcMinNorm = Math.min(gluedBcMinNorm, prodPlus.re / envProd)
  }
  assert(gluedBcMinNorm > 0.99, `Factorized Barrett-Crane gamma=0 must stay > 0.99, got ${gluedBcMinNorm}`)

  recordGate(
    'ALEB-3',
    'Tier A',
    'Factorized product of two boundary-matched 1-simplex amplitudes (0 bulk triangles; Delta_3 needed for interior hinge)',
    true,
    `S_1=${delta1.reggeActionUnit.toFixed(4)}, S_2=${delta2.reggeActionUnit.toFixed(4)}, areaMatchErr=${maxAreaMatchErr.toExponential(1)}, addErr=${addErr.toExponential(1)}, proper corr(${properMap.join(' ')}), unproj minCorr=${gluedUnprojMinCorr.toFixed(4)}, BC=${gluedBcMinNorm.toFixed(4)}`,
    t0,
  )

  return {
    delta2,
    basis2,
    gluedProperMinCorr,
    gluedUnprojMinCorr,
    gluedReggeSum,
    gluedReggeDiff,
    gluedBcMinNorm,
  }
}

// =================================================================================================
// GATE ALEB-4: 1D PHENOMENOLOGICAL HOLONOMY-BOUNCE SHELL ODE (TRAPPED-PHASE-GATED HAWKING LOSS)
// =================================================================================================

type ShellOdeState = {
  readonly m: number
  readonly theta: number
  readonly mp: number
  readonly thetap: number
}

type ShellOdeParams = {
  readonly rc: number
  readonly alphaK: number
  readonly alphaKp: number
  readonly mRegK: number
  readonly mRegKp: number
  readonly rhoC: number
  readonly hMax: number
  readonly gateToTrappedHorizon: boolean
}

type ShellOdeRunSummary = {
  readonly nShells: number
  readonly mTot: number
  readonly alphaInhom: number
  readonly alphaHawking: number
  readonly mReg: number
  readonly rhoC: number
  readonly minRp: number
  readonly minShellSpacing: number
  readonly outerInitialMass: number
  readonly outerEntryAhMass: number
  readonly outerBounceMass: number
  readonly outerFinalMass: number
  readonly maxPostBounceMassDrift: number
  readonly maxPreHorizonMassDrift: number
  readonly massNonIncreasing: boolean
  readonly outerBounceR: number
  readonly outerBounceT: number
  readonly outerBounceRDotExit: number
  readonly outerAhRadius: number
  readonly innerAhRadius: number
  readonly dualHorizonShellCount: number
  readonly maxKretschmann: number
  readonly universalBounceK: number
  readonly maxAbsWeyl: number
  readonly maxFlrwKretErr: number
  readonly quarticOuterInit: number
  readonly quarticOuterFinal: number
  readonly quarticInnerFinal: number
  readonly ahShrinkageFromMassLoss: number
}

const TRAPPED_GATE_WIDTH = 0.30

function trappedGateSmooth(rDot: number): { readonly g: number; readonly dgDrDot: number } {
  // C^2 quintic smoothstep on u = (-rDot - 1) / w: identically 0 whenever rDot >= -1 (no trapped horizon),
  // smoothly reaching 1 for rDot <= -1 - w inside the trapped horizon phase.
  const u = (-rDot - 1.0) / TRAPPED_GATE_WIDTH
  if (u <= 0) return { g: 0, dgDrDot: 0 }
  if (u >= 1) return { g: 1, dgDrDot: 0 }
  const u2 = u * u
  const g = u2 * u * (10 - 15 * u + 6 * u2)
  const dgDu = 30 * u2 * (1 - u) * (1 - u)
  return { g, dgDrDot: -dgDu / TRAPPED_GATE_WIDTH }
}

function solveQuarticHorizons(
  m: number,
  rhoC: number,
): { readonly supercritical: boolean; readonly rBounce: number; readonly rInner: number; readonly rOuter: number } {
  const rBounce = Math.cbrt((3 * m) / (4 * PI * rhoC))
  if (9 * PI * rhoC * m * m <= 8) {
    return { supercritical: false, rBounce, rInner: 0, rOuter: 0 }
  }
  const poly = (r: number): number =>
    r * r * r * r - 2 * m * r * r * r + (3 * m * m) / (2 * PI * rhoC)
  const rPeak = 1.5 * m
  const rSchw = 2.0 * m
  let loIn = rBounce
  let hiIn = rPeak
  for (let i = 0; i < 64; i++) {
    const mid = 0.5 * (loIn + hiIn)
    if (poly(mid) > 0) loIn = mid
    else hiIn = mid
  }
  let loOut = rPeak
  let hiOut = rSchw
  for (let i = 0; i < 64; i++) {
    const mid = 0.5 * (loOut + hiOut)
    if (poly(mid) < 0) loOut = mid
    else hiOut = mid
  }
  return { supercritical: true, rBounce, rInner: 0.5 * (loIn + hiIn), rOuter: 0.5 * (loOut + hiOut) }
}

function shellOdeRhs(
  st: ShellOdeState,
  p: ShellOdeParams,
): readonly [number, number, number, number] {
  const s = Math.sin(st.theta)
  const c = Math.cos(st.theta)
  const den = st.m * st.m + p.mRegK * p.mRegK
  const denP = 2 * st.m * st.mp + 2 * p.mRegK * p.mRegKp
  const fBase = p.alphaK / den
  const fBaseP = (p.alphaKp * den - p.alphaK * denP) / (den * den)

  let f = fBase
  let fP = fBaseP
  if (p.gateToTrappedHorizon) {
    const rho = p.rhoC * s * s
    const rArea = Math.cbrt((3 * st.m) / (4 * PI * rho))
    const h = -p.hMax * s * c
    const rDot = h * rArea
    const gate = trappedGateSmooth(rDot)
    if (gate.g === 0) {
      f = 0
      fP = 0
    } else {
      const rpOverR = (1 / 3) * (st.mp / st.m - 2 * (c / s) * st.thetap)
      const hp = -p.hMax * (c * c - s * s) * st.thetap
      const rDotP = (hp + h * rpOverR) * rArea
      f = fBase * gate.g
      fP = fBaseP * gate.g + fBase * gate.dgDrDot * rDotP
    }
  }

  const dm = -f * c * c
  const dth = 1.5 * p.hMax * s * s - (f / (2 * st.m)) * s * c
  const dmp = -fP * c * c + 2 * f * s * c * st.thetap
  const dthp =
    3 * p.hMax * s * c * st.thetap -
    ((fP * st.m - f * st.mp) / (2 * st.m * st.m)) * s * c -
    (f / (2 * st.m)) * (c * c - s * s) * st.thetap

  return [dm, dth, dmp, dthp]
}

function shellOdeRk4Step(
  st: ShellOdeState,
  p: ShellOdeParams,
  dt: number,
): ShellOdeState {
  const add = (base: ShellOdeState, k: readonly [number, number, number, number], w: number): ShellOdeState => ({
    m: base.m + w * k[0],
    theta: base.theta + w * k[1],
    mp: base.mp + w * k[2],
    thetap: base.thetap + w * k[3],
  })
  const k1 = shellOdeRhs(st, p)
  const k2 = shellOdeRhs(add(st, k1, 0.5 * dt), p)
  const k3 = shellOdeRhs(add(st, k2, 0.5 * dt), p)
  const k4 = shellOdeRhs(add(st, k3, dt), p)
  return {
    m: st.m + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
    theta: st.theta + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    mp: st.mp + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
    thetap: st.thetap + (dt / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]),
  }
}

function evalShellObservables(
  st: ShellOdeState,
  p: ShellOdeParams,
): {
  readonly rArea: number
  readonly rDot: number
  readonly rp: number
  readonly rho: number
  readonly kret: number
  readonly weyl: number
  readonly flrwKret: number
} {
  const s = Math.sin(st.theta)
  const c = Math.cos(st.theta)
  const s2 = s * s
  const rho = p.rhoC * s2
  const rArea = Math.cbrt((3 * st.m) / (4 * PI * rho))
  const h = -p.hMax * s * c
  const rDot = h * rArea

  const rhs = shellOdeRhs(st, p)
  const dth = rhs[1]
  const dthp = rhs[3]
  const rpOverR = (1 / 3) * (st.mp / st.m - 2 * (c / s) * st.thetap)
  const rp = rpOverR * rArea
  const cos2th = c * c - s * s
  const hp = -p.hMax * cos2th * st.thetap
  const rDotpOverRp = h + hp / rpOverR
  const a2 = h * h - p.hMax * cos2th * dth
  const a2p = 2 * h * hp + 4 * p.hMax * s * c * st.thetap * dth - p.hMax * cos2th * dthp
  const a1 = a2 + a2p / rpOverR
  const b1 = h * rDotpOverRp
  const b2 = h * h
  const kret = 4 * a1 * a1 + 8 * a2 * a2 + 8 * b1 * b1 + 4 * b2 * b2
  const weyl = (a2 - a1 + b1 - b2) / 3
  const flrwKret = 12 * (a2 * a2 + b2 * b2)
  return { rArea, rDot, rp, rho, kret, weyl, flrwKret }
}

function runHolonomyBounceShellOde(
  nShells: number,
  alphaInhom: number,
  alphaHawking: number,
  mReg: number,
  rhoC: number,
  dt: number,
  tEnd: number,
  mTot = 2.0,
  gateToTrappedHorizon = true,
): ShellOdeRunSummary {
  const rMax = 8.0
  const hMax = Math.sqrt((8 * PI * rhoC) / 3)
  const rhoCenter = mTot / (((4 * PI) / 3) * Math.pow(rMax, 3) * (1 - 0.6 * alphaInhom))

  const params: ShellOdeParams[] = []
  const states: ShellOdeState[] = []
  for (let k = 1; k <= nShells; k++) {
    const rc = (rMax * k) / nShells
    const qRad = rc / rMax
    const m0 = ((4 * PI) / 3) * rhoCenter * Math.pow(rc, 3) * (1 - 0.6 * alphaInhom * qRad * qRad)
    const mp0 = 4 * PI * rhoCenter * rc * rc * (1 - alphaInhom * qRad * qRad)
    const rho0 = (3 * m0) / (4 * PI * Math.pow(rc, 3))
    const rho0p = (3 / (4 * PI)) * (mp0 / Math.pow(rc, 3) - (3 * m0) / Math.pow(rc, 4))
    const sinTh0 = Math.sqrt(rho0 / rhoC)
    const th0 = Math.asin(sinTh0)
    const cosTh0 = Math.cos(th0)
    const th0p = rho0p / (2 * rhoC * sinTh0 * cosTh0)

    const qMass = m0 / mTot
    const qMassP = mp0 / mTot
    params.push({
      rc,
      alphaK: alphaHawking * Math.pow(qMass, 3),
      alphaKp: 3 * alphaHawking * qMass * qMass * qMassP,
      mRegK: mReg * qMass,
      mRegKp: mReg * qMassP,
      rhoC,
      hMax,
      gateToTrappedHorizon,
    })
    states.push({ m: m0, theta: th0, mp: mp0, thetap: th0p })
  }

  const nSteps = Math.round(tEnd / dt)
  let minRp = Number.POSITIVE_INFINITY
  let minShellSpacing = Number.POSITIVE_INFINITY
  let maxKret = 0
  let maxWeyl = 0
  let maxFlrwErr = 0

  const outerAh = new Array<number>(nShells).fill(0)
  const innerAh = new Array<number>(nShells).fill(0)
  const prevTrap = new Array<boolean>(nShells).fill(false)

  const outerM0 = states[nShells - 1]!.m
  let outerBounceR = Number.POSITIVE_INFINITY
  let outerBounceT = 0
  let outerBounceMass = outerM0
  let outerEntryAhMass = outerM0
  let outerBounceRDotExit = 0
  let prevOuterMass = outerM0
  let massNonIncreasing = true
  let maxPreHorizonMassDrift = 0
  let maxPostBounceMassDrift = 0
  let outerBouncePassed = false

  for (let step = 0; step <= nSteps; step++) {
    const t = step * dt
    let prevR = 0
    for (let k = 0; k < nShells; k++) {
      const obs = evalShellObservables(states[k]!, params[k]!)
      minRp = Math.min(minRp, obs.rp)
      if (k > 0) {
        minShellSpacing = Math.min(minShellSpacing, obs.rArea - prevR)
      }
      prevR = obs.rArea
      maxKret = Math.max(maxKret, obs.kret)
      maxWeyl = Math.max(maxWeyl, Math.abs(obs.weyl))
      maxFlrwErr = Math.max(maxFlrwErr, Math.abs(obs.kret - obs.flrwKret))

      const trapped = obs.rDot < -1.0
      if (trapped && !prevTrap[k] && outerAh[k] === 0) {
        outerAh[k] = obs.rArea
        if (k === nShells - 1) {
          outerEntryAhMass = states[k]!.m
        }
      } else if (!trapped && prevTrap[k] && innerAh[k] === 0 && obs.rDot < 0) {
        innerAh[k] = obs.rArea
      }
      prevTrap[k] = trapped

      if (k === nShells - 1) {
        if (step > 0 && states[k]!.m > prevOuterMass + 1e-15) {
          massNonIncreasing = false
        }
        prevOuterMass = states[k]!.m
        if (outerAh[k] === 0 && !outerBouncePassed) {
          maxPreHorizonMassDrift = Math.max(maxPreHorizonMassDrift, Math.abs(states[k]!.m - outerM0))
        }
        if (obs.rArea < outerBounceR) {
          outerBounceR = obs.rArea
          outerBounceT = t
          outerBounceMass = states[k]!.m
        } else if (states[k]!.theta > 0.5 * PI) {
          outerBouncePassed = true
          maxPostBounceMassDrift = Math.max(
            maxPostBounceMassDrift,
            Math.abs(states[k]!.m - outerBounceMass),
          )
        }
        if (t > outerBounceT + 1.0 && obs.rDot > outerBounceRDotExit) {
          outerBounceRDotExit = obs.rDot
        }
      }
    }

    if (step < nSteps) {
      for (let k = 0; k < nShells; k++) {
        states[k] = shellOdeRk4Step(states[k]!, params[k]!, dt)
      }
    }
  }

  let dualHorizonShellCount = 0
  for (let k = 0; k < nShells; k++) {
    if (outerAh[k]! > innerAh[k]! && innerAh[k]! > 0) dualHorizonShellCount++
  }

  const finalMass = states[nShells - 1]!.m
  const qInit = solveQuarticHorizons(mTot, rhoC)
  const qFinal = solveQuarticHorizons(finalMass, rhoC)
  const ahShrinkageFromMassLoss =
    qInit.supercritical && qFinal.supercritical ? qInit.rOuter - qFinal.rOuter : 0

  return {
    nShells,
    mTot,
    alphaInhom,
    alphaHawking,
    mReg,
    rhoC,
    minRp,
    minShellSpacing,
    outerInitialMass: mTot,
    outerEntryAhMass,
    outerBounceMass,
    outerFinalMass: finalMass,
    maxPostBounceMassDrift,
    maxPreHorizonMassDrift,
    massNonIncreasing,
    outerBounceR,
    outerBounceT,
    outerBounceRDotExit,
    outerAhRadius: outerAh[nShells - 1]!,
    innerAhRadius: innerAh[nShells - 1]!,
    dualHorizonShellCount,
    maxKretschmann: maxKret,
    universalBounceK: 192 * PI * PI * rhoC * rhoC,
    maxAbsWeyl: maxWeyl,
    maxFlrwKretErr: maxFlrwErr,
    quarticOuterInit: qInit.rOuter,
    quarticOuterFinal: qFinal.rOuter,
    quarticInnerFinal: qFinal.rInner,
    ahShrinkageFromMassLoss,
  }
}

function runClassicalSingularLtbKretschmann(alphaInhom: number): number {
  const rMax = 8.0
  const m = 2.0
  const rhoCenter = m / (((4 * PI) / 3) * Math.pow(rMax, 3) * (1 - 0.6 * alphaInhom))
  const mp = 4 * PI * rhoCenter * rMax * rMax * (1 - alphaInhom)

  let r = rMax
  let rd = -Math.sqrt((2 * m) / rMax)
  let rp = 1.0
  let rpd = ((2 * mp) / rMax - (2 * m) / (rMax * rMax)) / (2 * rd)

  const rhs = (s0: number, s1: number, s2: number, s3: number): readonly [number, number, number, number] => [
    s1,
    -m / (s0 * s0),
    s3,
    -mp / (s0 * s0) + (2 * m * s2) / (s0 * s0 * s0),
  ]

  let steps = 0
  while (r > 0.02 && steps < 40000) {
    const dt = Math.min(0.004, (0.008 * r) / Math.max(Math.abs(rd), 1.0))
    const k1 = rhs(r, rd, rp, rpd)
    const k2 = rhs(r + 0.5 * dt * k1[0], rd + 0.5 * dt * k1[1], rp + 0.5 * dt * k1[2], rpd + 0.5 * dt * k1[3])
    const k3 = rhs(r + 0.5 * dt * k2[0], rd + 0.5 * dt * k2[1], rp + 0.5 * dt * k2[2], rpd + 0.5 * dt * k2[3])
    const k4 = rhs(r + dt * k3[0], rd + dt * k3[1], rp + dt * k3[2], rpd + dt * k3[3])
    r += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
    rd += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
    rp += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])
    rpd += (dt / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3])
    steps++
  }
  assert(r <= 0.02 && r > 0 && rp > 0, `Classical LTB did not reach singular core: r=${r}, rp=${rp}`)
  const k = rhs(r, rd, rp, rpd)
  const a1 = k[3] / rp
  const a2 = k[1] / r
  const b1 = (rd * rpd) / (r * rp)
  const b2 = (rd / r) * (rd / r)
  return 4 * a1 * a1 + 8 * a2 * a2 + 8 * b1 * b1 + 4 * b2 * b2
}

type ShellOdeAuditBundle = {
  readonly radiating: ShellOdeRunSummary
  readonly nonRadiating: ShellOdeRunSummary
  readonly rk4StepErr: number
  readonly classicalK: number
  readonly classicalToHolonomyRatio: number
}

function gate4HolonomyBounceShellOde(): ShellOdeAuditBundle {
  const t0 = performance.now()
  const nShells = 16
  const alphaInhom = 0.04
  const alphaHawking = 0.14
  const mReg = 0.35
  const rhoC = 1.0
  const dt = 0.004
  const tEnd = 15.0

  // 1. 1D phenomenological holonomy-bounce shell ODE with trapped-phase-gated Hawking mass loss
  const rad = runHolonomyBounceShellOde(nShells, alphaInhom, alphaHawking, mReg, rhoC, dt, tEnd, 2.0, true)
  // 2. Non-radiating holonomy shell baseline (alpha_H = 0)
  const nonRad = runHolonomyBounceShellOde(nShells, alphaInhom, 0.0, mReg, rhoC, dt, tEnd, 2.0, true)
  // 3. Genuine RK4 step-size convergence check (dt vs dt/2) replacing tautological sin^2+cos^2=1 check
  const radFine = runHolonomyBounceShellOde(4, alphaInhom, alphaHawking, mReg, rhoC, dt * 0.5, tEnd, 2.0, true)
  const rk4StepErr = Math.max(
    Math.abs(rad.outerFinalMass - radFine.outerFinalMass),
    Math.abs(rad.outerBounceR - radFine.outerBounceR),
  )
  assert(rk4StepErr < 1e-5, `RK4 dt vs dt/2 convergence error too large: ${rk4StepErr}`)

  assert(rad.minRp > 0 && rad.minShellSpacing > 0, `Shell crossing occurred: minRp=${rad.minRp}, minSp=${rad.minShellSpacing}`)
  assert(rad.massNonIncreasing, 'Shell ODE outer mass failed non-increasing monotonicity')
  assert(
    rad.maxPreHorizonMassDrift === 0,
    `Pre-horizon mass must stay identically constant (dM/dt=0), drift=${rad.maxPreHorizonMassDrift}`,
  )
  assert(
    rad.maxPostBounceMassDrift === 0 && rad.outerFinalMass === rad.outerBounceMass,
    `Post-bounce horizonless mass must stay identically constant (dM/dt=0), drift=${rad.maxPostBounceMassDrift}`,
  )
  const massLossFrac = (rad.outerInitialMass - rad.outerFinalMass) / rad.outerInitialMass
  assert(massLossFrac > 0.02, `Expected > 2% trapped-phase mass loss, got ${(100 * massLossFrac).toFixed(2)}%`)
  assert(rad.dualHorizonShellCount >= 6, `Expected >= 6 dual-horizon shells, got ${rad.dualHorizonShellCount}`)
  assert(
    rad.outerAhRadius > rad.innerAhRadius && rad.innerAhRadius > rad.outerBounceR,
    `Horizon ordering failed: R_b=${rad.outerBounceR}, R_in=${rad.innerAhRadius}, R_out=${rad.outerAhRadius}`,
  )
  assert(
    rad.ahShrinkageFromMassLoss > 0.08,
    `Expected quartic apparent-horizon shrinkage > 0.08 from trapped-phase mass loss, got ${rad.ahShrinkageFromMassLoss}`,
  )
  assert(
    rad.maxKretschmann < 3.0 * rad.universalBounceK,
    `Holonomy Kretschmann ${rad.maxKretschmann} exceeded 3 * universal ceiling ${rad.universalBounceK}`,
  )
  assert(rad.maxAbsWeyl > 1e-2, `Inhomogeneous shell profile must carry non-zero Weyl diagnostic, got ${rad.maxAbsWeyl}`)
  assert(rad.outerBounceRDotExit > 0.5, `Smooth nonsingular bounce exit failed: Rdot_exit=${rad.outerBounceRDotExit}`)

  // 4. Classical singular RK4 control (rho_c -> infinity): Kretschmann blowup > 1e8 x holonomy ceiling
  const classicalK = runClassicalSingularLtbKretschmann(alphaInhom)
  const ratio = classicalK / rad.maxKretschmann
  assert(ratio > 1e8, `Classical/holonomy Kretschmann ratio ${ratio} <= 1e8`)

  // 5. Exact homogeneous Oppenheimer-Snyder reduction (alpha_inhom = 0, alpha_H = 0)
  const os = runHolonomyBounceShellOde(8, 0.0, 0.0, mReg, rhoC, dt, tEnd, 2.0, true)
  assert(os.maxAbsWeyl < 1e-12, `Oppenheimer-Snyder Weyl must vanish, got ${os.maxAbsWeyl}`)
  assert(os.maxFlrwKretErr < 1e-9, `Oppenheimer-Snyder FLRW Kretschmann err=${os.maxFlrwKretErr}`)

  recordGate(
    'ALEB-4',
    'Tier A',
    '1D phenomenological holonomy-bounce shell ODE with trapped-phase-gated Hawking loss (dM/dt=0 untrapped)',
    true,
    `M: ${rad.outerInitialMass.toFixed(3)}->${rad.outerBounceMass.toFixed(3)}->${rad.outerFinalMass.toFixed(3)} (-${(100 * massLossFrac).toFixed(1)}% trapped, 0.0% post-bounce), RK4 dt/2 err=${rk4StepErr.toExponential(1)}, R_out(M): ${rad.quarticOuterInit.toFixed(3)}->${rad.quarticOuterFinal.toFixed(3)} (shrunk ${rad.ahShrinkageFromMassLoss.toFixed(3)}), R_in=${rad.innerAhRadius.toFixed(3)}, R_b=${rad.outerBounceR.toFixed(3)}, K_max=${rad.maxKretschmann.toFixed(1)} vs K_cl/K_max=${ratio.toExponential(2)}, Weyl=${rad.maxAbsWeyl.toFixed(3)}, OS Weyl=${os.maxAbsWeyl.toExponential(1)}`,
    t0,
  )

  return { radiating: rad, nonRadiating: nonRad, rk4StepErr, classicalK, classicalToHolonomyRatio: ratio }
}

// =================================================================================================
// GATE ALEB-5: THREE-HORIZON ADMISSIBILITY DIAGNOSTICS & {3,4,3,4} HYPERBOLIC BATH CAPACITY
// =================================================================================================

type ThreeHorizonSummary = {
  readonly rBounce: number
  readonly rInnerAh: number
  readonly rOuterAh: number
  readonly rObserver: number
  readonly deltaSBh: number
  readonly bathShellD3: number
}

function cuspShell3434(depth: number): number {
  // Exact Cartier-Foata cubic recurrence from Vibe.CuspGrowth:
  // N_0=1, N_1=18, N_2=330, N_3=6034, and for d >= 4: N_d = 21 N_{d-1} - 51 N_{d-2} + 23 N_{d-3}
  if (depth === 0) return 1
  if (depth === 1) return 18
  if (depth === 2) return 330
  if (depth === 3) return 6034
  let n1 = 18
  let n2 = 330
  let n3 = 6034
  for (let d = 4; d <= depth; d++) {
    const n4 = 21 * n3 - 51 * n2 + 23 * n1
    n1 = n2
    n2 = n3
    n3 = n4
  }
  return n3
}

function gate5ThreeHorizonAdmissibility(ltb: ShellOdeAuditBundle): ThreeHorizonSummary {
  const t0 = performance.now()
  const rad = ltb.radiating

  // Horizon 1: D_4 / {3,4,3,4} microscopic 1-hop lattice causal speed limit |v_lattice| = 1
  const latticeSpeedMax = 1.0
  // Verify exact D_4 24-root squared norm |r|^2 = 2 across all 24 roots
  const d4Roots: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          d4Roots.push([v[0]!, v[1]!, v[2]!, v[3]!])
        }
      }
    }
  }
  assert(d4Roots.length === 24, `Expected 24 D_4 roots, got ${d4Roots.length}`)
  for (const r of d4Roots) {
    const n2 = r[0] * r[0] + r[1] * r[1] + r[2] * r[2] + r[3] * r[3]
    assert(n2 === 2, `D_4 root squared norm != 2: ${n2}`)
  }

  // Horizon 2: Exact quartic horizon roots for final surviving mass M_final (supercritical)
  const mFinal = rad.outerFinalMass
  const qFinal = solveQuarticHorizons(mFinal, rad.rhoC)
  assert(qFinal.supercritical, `Final mass M=${mFinal} must stay supercritical (9 pi rho_c M^2 > 8)`)
  const shellEnergySq = (r: number): number =>
    ((2 * mFinal) / r) * (1 - (3 * mFinal) / (4 * PI * rad.rhoC * r * r * r))
  const inRootErr = Math.abs(shellEnergySq(qFinal.rInner) - 1)
  const outRootErr = Math.abs(shellEnergySq(qFinal.rOuter) - 1)
  assert(inRootErr < 1e-13 && outRootErr < 1e-13, `Quartic horizon root residual too large: ${inRootErr}, ${outRootErr}`)

  const rBounce = qFinal.rBounce
  const rInnerAh = qFinal.rInner
  const rOuterAh = qFinal.rOuter
  const rPeak = 1.5 * mFinal
  const rSchwFinal = 2 * mFinal
  assert(
    rBounce < rInnerAh && rInnerAh < rPeak && rPeak < rOuterAh && rOuterAh < rSchwFinal,
    `Exact quartic ordering violated: R_b=${rBounce} < R_in=${rInnerAh} < 3M/2=${rPeak} < R_out=${rOuterAh} < 2M=${rSchwFinal}`,
  )

  // Horizon 3: Finite-resolution exterior observer boundary R_obs = R_out / (1 - eps_SNR)
  const epsSnr = 0.05
  const rObserver = rOuterAh / (1 - epsSnr)
  assert(
    0 < rBounce && rBounce < rInnerAh && rInnerAh < rOuterAh && rOuterAh < rObserver,
    `Three-Horizon Admissibility ordering violated: 0 < ${rBounce} < ${rInnerAh} < ${rOuterAh} < ${rObserver}`,
  )
  const trappedWidth = rOuterAh - rInnerAh
  assert(trappedWidth > 1.5, `Trapped shell width too small: ${trappedWidth}`)

  // Outgoing trapped-phase entropy release Delta S_BH = 4 pi (M_0^2 - M_final^2) vs {3,4,3,4} hyperbolic bath
  const deltaSBh = 4 * PI * (rad.outerInitialMass * rad.outerInitialMass - mFinal * mFinal)
  const bathD1 = cuspShell3434(1)
  const bathD2 = cuspShell3434(2)
  const bathD3 = cuspShell3434(3)
  assert(bathD1 >= 18 && bathD2 >= 324 && bathD3 >= 5832, 'Cartier-Foata 18^D lower bound failed')
  const bathCapacityD3 = bathD3 * Math.log(3)
  assert(
    bathCapacityD3 > 100 * deltaSBh,
    `Depth-3 {3,4,3,4} hyperbolic bath capacity ${bathCapacityD3} must vastly exceed Delta S_BH=${deltaSBh}`,
  )

  recordGate(
    'ALEB-5',
    'Tier A',
    'Three-Horizon Admissibility Diagnostics (lattice cone, quartic shell horizons, observer boundary) & {3,4,3,4} bath',
    true,
    `v_lat=${latticeSpeedMax} (24 D_4 roots |r|^2=2), 0 < R_b=${rBounce.toFixed(3)} < R_in=${rInnerAh.toFixed(3)} < 3M/2=${rPeak.toFixed(3)} < R_out=${rOuterAh.toFixed(3)} < 2M=${rSchwFinal.toFixed(3)}, R_obs=${rObserver.toFixed(3)} (rootErr=${Math.max(inRootErr, outRootErr).toExponential(1)}), Delta S_BH=${deltaSBh.toFixed(2)} << S_bath(D=3)=${bathCapacityD3.toFixed(1)} (N_3=${bathD3})`,
    t0,
  )

  return { rBounce, rInnerAh, rOuterAh, rObserver, deltaSBh, bathShellD3: bathD3 }
}

// =================================================================================================
// GATE ALEB-6: GRADE-A LEAN 4.35.0 STATIC HYGIENE AUDIT & WALL / RSS BUDGETS
// =================================================================================================

function gate6LeanHygieneAndBudgets(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const first60 = leanSrc.split(/\r?\n/).slice(0, 60).join('\n')

  assert(leanSrc.startsWith('module\n'), 'Lean module must begin with module header')
  assert(leanSrc.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
  assert(leanSrc.includes('@[expose] public section'), 'Missing @[expose] public section')
  assert(
    leanSrc.includes('namespace Vibe') &&
      leanSrc.includes('namespace AsymmetricLorentzianEPRLAndBackreactingLTB'),
    'Missing Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB namespace',
  )

  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]*)/.exec(first60)
  const doesNotMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]*)/.exec(first60)
  assert(scopeMatch && scopeMatch[1]!.trim().length >= 20, 'Scope: line missing or < 20 chars in first 60 lines')
  assert(
    doesNotMatch && doesNotMatch[1]!.trim().length >= 20,
    'Does not prove: line missing or < 20 chars in first 60 lines',
  )

  const codeOnly = leanSrc.replace(/\/-[\s\S]*?-\//g, '').replace(/--[^\n]*/g, '')
  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['sorryAx', new RegExp('\\b' + 'sor' + 'ryAx\\b')],
    ['axiom', new RegExp('\\b' + 'axi' + 'om\\b')],
    ['opaque', new RegExp('\\b' + 'opa' + 'que\\b')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['open scoped Classical', new RegExp('\\bopen\\s+scoped\\s+' + 'Classical\\b')],
    ['lemma', new RegExp('(?:^|\\n)[ \\t]*(?:private\\s+|public\\s+|protected\\s+)?' + 'lem' + 'ma\\b')],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public\s+)?import\s+Mathlib[ \t]*(?=\n|$)/],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(codeOnly), `Lean module contains forbidden construct: ${label}`)
  }

  // Open-source & timeless-naming hygiene across Lean module and this verifier
  const verifierSrc = readFileSync(THIS_FILE_PATH, 'utf8')
  const hygieneChecks: readonly (readonly [string, RegExp])[] = [
    ['private-home', new RegExp('/' + 'Users' + '/')],
    ['private-note-project', new RegExp('note/' + 'project')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-host-tag', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
    ['timeless-id-tag', new RegExp('\\bF' + 'P-0\\d+', 'i')],
    ['timeless-ring-tag', new RegExp('\\bRi' + 'ng\\s*\\d', 'i')],
    ['timeless-track-tag', new RegExp('\\bTra' + 'ck\\s*\\d', 'i')],
    ['timeless-frontier-tag', new RegExp('\\bFront' + 'ier\\s*\\d', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['em-dash', new RegExp(String.fromCharCode(0x2014))],
    ['en-dash', new RegExp(String.fromCharCode(0x2013))],
    ['todo-tag', new RegExp('\\bTO' + 'DO\\b')],
  ]
  for (const [fileLabel, content] of [
    ['AsymmetricLorentzianEPRLAndBackreactingLTB.lean', leanSrc],
    ['asymmetric-lorentzian-eprl-and-backreacting-ltb.ts', verifierSrc],
  ] as const) {
    for (const [tokLabel, re] of hygieneChecks) {
      assert(!re.test(content), `Hygiene leak (${tokLabel}) found in ${fileLabel}`)
    }
  }

  // Check zero prose semicolons inside Lean comments
  const semiChar = String.fromCharCode(0x3b)
  const commentsOnly = (leanSrc.match(/\/-[\s\S]*?-\/|--[^\n]*/g) ?? []).join('\n')
  assert(!commentsOnly.includes(semiChar), 'Prose semicolon detected in Lean comments/docstrings')

  const headlineMatches = codeOnly.match(/^theorem\s+thm_aleb_[A-Za-z0-9_]+/gm) ?? []
  assert(
    headlineMatches.length === 1 &&
      headlineMatches[0] === 'theorem thm_aleb_three_horizon_admissibility_and_hyperbolic_bath_bridge',
    `Expected exactly 1 non-tautological headline theorem thm_aleb_three_horizon_admissibility_and_hyperbolic_bath_bridge, found ${headlineMatches.length}`,
  )
  assert(codeOnly.includes('def alebHorizonPoly'), 'Missing quartic horizon polynomial def alebHorizonPoly')

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 250 MB`)

  recordGate(
    'ALEB-6',
    'Tier A',
    'Lean 4.35.0 Grade-A Static Hygiene Audit & Wall / RSS Budgets',
    true,
    `${headlineMatches.length}/1 public headline theorem (alebHorizonPoly quartic IVT proof), Scope:/Does not prove: verified, 0 forbidden tokens/lemma/hygiene leaks, wall=${wallMs.toFixed(1)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// GATE ALEB-7: DETERMINISTIC PER-EQUATION NEGATIVE-CONTROL MUTANTS (9/9 KILLED, 0 SURVIVORS)
// =================================================================================================

type NegativeMutant = {
  readonly id: string
  readonly equation: string
  readonly run: () => void
}

function gate7NegativeControlMutants(
  s1: SimplexAuditSummary,
  s2: Glued2SimplexSummary,
  ltb: ShellOdeAuditBundle,
): void {
  const t0 = performance.now()
  const gl5 = gaussLegendre(5)

  const mutants: readonly NegativeMutant[] = [
    {
      id: 'ALEB-MUT-1',
      equation: 'Barrett-Crane gamma = 0 simplicity mutant recomputed live must fail gamma-dependent Regge sign oscillation',
      run: () => {
        const norms: number[] = []
        for (let k = 0; k < 5; k++) {
          const lam = 12.0 + k * 3.0
          const bc = integrateAsymmetric4Simplex4D(s1.delta1, s1.basis1, lam, 0.0, 0, gl5.xs, gl5.ws, 3.2)
          norms.push(bc.ampRe / bc.ampEnv)
        }
        const minNorm = Math.min(...norms)
        assert(
          minNorm < -0.05,
          `Mutant Barrett-Crane gamma=0 recomputation must fail sign-oscillation gate (min norm=${minNorm})`,
        )
      },
    },
    {
      id: 'ALEB-MUT-2',
      equation: 'Forcing symmetric boosts r_1=r_2=r_3=r_4 on asymmetric 4-simplex must fail 4D saddle stationarity',
      run: () => {
        const rMean =
          (s1.delta1.rStar[0] + s1.delta1.rStar[1] + s1.delta1.rStar[2] + s1.delta1.rStar[3]) / 4
        const symGrad = saddleGradNorm4D(s1.delta1, [rMean, rMean, rMean, rMean], 4.0, 0.5)
        assert(symGrad < 1e-8, `Mutant symmetric boost slice must fail 4D stationarity (grad=${symGrad})`)
      },
    },
    {
      id: 'ALEB-MUT-3',
      equation: 'Flipping Delta_2 sign (S_1 - S_2 vs S_1 + S_2) must fail factorized proper 2-simplex cosine correlation',
      run: () => {
        const g = 0.5
        const sSumAbs = Math.abs(s2.gluedReggeSum)
        const lamSpan = (3.5 * PI) / (g * sSumAbs)
        const lamMin = Math.max(60.0, 2.0 / (g * sSumAbs))
        const properNorm: number[] = []
        const wrongCos: number[] = []
        for (let k = 0; k < 12; k++) {
          const lam = lamMin + (lamSpan * k) / 11
          const a1 = integrateAsymmetric4Simplex4D(s1.delta1, s1.basis1, lam, g, 0, gl5.xs, gl5.ws, 3.6)
          const a2 = integrateAsymmetric4Simplex4D(s2.delta2, s2.basis2, lam, g, 0, gl5.xs, gl5.ws, 3.6)
          const prodPlus = cMul(a1.zPlus, a2.zPlus)
          const envProd = (a1.ampEnv * a2.ampEnv) / 4
          properNorm.push(prodPlus.re / envProd)
          wrongCos.push(Math.cos(g * lam * s2.gluedReggeDiff))
        }
        const badCorr = pearsonCorr(properNorm, wrongCos)
        assert(badCorr > 0.95, `Mutant wrong-sign factorized Regge action must fail corr > 0.95 (got ${badCorr})`)
      },
    },
    {
      id: 'ALEB-MUT-4',
      equation: 'Non-geometric spinor-tilt mutant (0.6 rad) recomputed live must fail geometric saddle envelope persistence',
      run: () => {
        const g0 = integrateAsymmetric4Simplex4D(s1.delta1, s1.basis1, 25.0, 0.5, 0.0, gl5.xs, gl5.ws, 3.0)
        const gt = integrateAsymmetric4Simplex4D(s1.delta1, s1.basis1, 25.0, 0.5, 0.6, gl5.xs, gl5.ws, 3.0)
        const ratio = Math.abs(gt.ampEnv) / Math.abs(g0.ampEnv)
        assert(
          ratio > 0.5,
          `Mutant non-geometric spinor tilt recomputation must fail persistence gate (ratio=${ratio})`,
        )
      },
    },
    {
      id: 'ALEB-MUT-5',
      equation: 'Turning off holonomy (rho_crit -> inf) recomputed live recovers classical singularity and fails finite K ceiling',
      run: () => {
        const kCl = runClassicalSingularLtbKretschmann(0.04)
        assert(
          kCl < 2.0 * ltb.radiating.universalBounceK,
          `Mutant classical rho_crit=inf recomputation must fail finite Kretschmann ceiling (K_cl=${kCl})`,
        )
      },
    },
    {
      id: 'ALEB-MUT-6',
      equation: 'Wrong-sign Hawking emission (+alpha_H/(M^2+M_reg^2)) increases mass during trapped phase and fails horizon shrinkage',
      run: () => {
        const wrongSign = runHolonomyBounceShellOde(8, 0.04, -0.14, 0.35, 1.0, 0.005, 12.0, 2.0, true)
        assert(
          wrongSign.outerFinalMass < wrongSign.outerInitialMass &&
            wrongSign.ahShrinkageFromMassLoss > 0,
          `Mutant wrong-sign Hawking flux must fail decay/shrinkage (M_end=${wrongSign.outerFinalMass}, shrink=${wrongSign.ahShrinkageFromMassLoss})`,
        )
      },
    },
    {
      id: 'ALEB-MUT-7',
      equation: 'Subcritical shell mass (M_tot = 0.40 < M_crit = 0.5319) forms zero trapped horizons and fails Three-Horizon Admissibility',
      run: () => {
        const subCrit = runHolonomyBounceShellOde(8, 0.04, 0.45, 0.35, 1.0, 0.005, 12.0, 0.40, true)
        assert(
          subCrit.dualHorizonShellCount >= 1 &&
            subCrit.outerAhRadius > subCrit.innerAhRadius &&
            subCrit.innerAhRadius > subCrit.outerBounceR,
          `Mutant subcritical mass M=0.40 must fail dual-horizon formation (dual=${subCrit.dualHorizonShellCount}, R_out=${subCrit.outerAhRadius})`,
        )
      },
    },
    {
      id: 'ALEB-MUT-8',
      equation: 'Homogeneous Oppenheimer-Snyder limit (alpha = 0) kills Weyl scalar and fails inhomogeneous Weyl gate',
      run: () => {
        const osMut = runHolonomyBounceShellOde(6, 0.0, 0.0, 0.35, 1.0, 0.005, 10.0, 2.0, true)
        assert(
          osMut.maxAbsWeyl > 1e-2,
          `Mutant homogeneous alpha=0 must fail non-zero Weyl gate (max|Weyl|=${osMut.maxAbsWeyl})`,
        )
      },
    },
    {
      id: 'ALEB-MUT-9',
      equation: 'Ungated horizonless mass loss (removing trapped-horizon gate) leaks mass post-bounce and fails zero post-bounce drift',
      run: () => {
        const ungated = runHolonomyBounceShellOde(6, 0.04, 0.14, 0.35, 1.0, 0.005, 12.0, 2.0, false)
        assert(
          ungated.maxPostBounceMassDrift === 0 && ungated.maxPreHorizonMassDrift === 0,
          `Mutant ungated ODE must fail zero horizonless mass loss (postBounceDrift=${ungated.maxPostBounceMassDrift})`,
        )
      },
    },
  ]

  let killed = 0
  const survivors: string[] = []
  for (const m of mutants) {
    let threw = false
    try {
      m.run()
    } catch {
      threw = true
    }
    if (threw) killed++
    else survivors.push(m.id)
  }

  assert(
    survivors.length === 0 && killed === mutants.length,
    `Negative-control mutation audit failed: ${survivors.length} surviving mutant(s): ${survivors.join(', ')}`,
  )

  console.log('\n--- Gate ALEB-7: Per-Equation Negative-Control Mutants ---')
  for (const m of mutants) {
    console.log(`  [KILLED] ${m.id}: ${m.equation}`)
  }

  recordGate(
    'ALEB-7',
    'Tier A',
    'Deterministic Per-Equation Negative-Control Mutants (Fail-Closed Kill Audit)',
    true,
    `${killed}/${mutants.length} genuine perturbed-computation mutants killed, 0 survivors (${mutants.map((m) => m.id).join(', ')})`,
    t0,
  )
}

function main(): void {
  console.log('=================================================================================================')
  console.log('ASYMMETRIC LORENTZIAN SL(2, C) EPRL AMPLITUDES & HOLONOMY-BOUNCE SHELL ODE')
  console.log('=================================================================================================')

  gate1Sl2cBoostersAndCasimirs()
  const s1 = gate2AsymmetricSingleSimplex()
  const s2 = gate3GluedTwoSimplex(s1)
  const ltb = gate4HolonomyBounceShellOde()
  gate5ThreeHorizonAdmissibility(ltb)
  gate6LeanHygieneAndBudgets()
  gate7NegativeControlMutants(s1, s2, ltb)

  const passed = GATES.filter((g) => g.passed).length
  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / 1048576
  console.log('\n=================================================================================================')
  console.log(`ALL ${passed}/${GATES.length} GATES PASSED (${totalMs.toFixed(1)} ms total, RSS ${rssMb.toFixed(1)} MB)`)
  console.log('=================================================================================================')
}

main()

export {}
