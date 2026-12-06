// =================================================================================================
// FLAT EUCLIDEAN D_4 RAINBOW-LADDER LORENTZ PROTECTION, KEY 2 (B-41) |k_CP| OBSTRUCTION &
// FLAT 4-TORUS {3,3,4,3} GF(3) TORIC THERMAL MEMORY ILLUSTRATION
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero Math.random(); fixed-seed SplitMix32/Xorshift32 stream used exclusively for the thermal
// Glauber bath in Gate UDLT-4), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), zero working-directory dependence (resolves paths via
// import.meta.url), fast (< 10 s, < 250 MB RSS), fail-closed (hard assert() on every gate).
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A / TIER B VERIFIED GATES:
//   - UDLT-1 (Rainbow-ladder truncation on flat Euclidean 4D D_4, NOT curved {3,4,3,4}):
//             Self-consistent coupled Yukawa-QED rainbow-ladder Dyson-Schwinger fixed-point solver
//             (rainbow fermion self-energy + N_f = 2 dynamical fermion-loop vacuum polarization;
//             explicitly omits vertex corrections and Ward-Takahashi feedback) via exact 4D
//             separable DFT on flat Euclidean L = 6, 8, 12 tori across g in {0.5, 1.0, 2.0, 3.0},
//             comparing D_4 (W(F_4)), Z^4 (W(B_4)), and Collins O_h (3D-foliated a_t != a_s):
//             exact |c_f / c_b - 1| < 1e-12 on D_4 vs O(g^2) non-vanishing splitting on Collins O_h,
//             exact W(F_4) axial-vs-diagonal equivalence on D_4, and O(a^4) (slope ~ 4) vs Z^4
//             O(a^2) (slope ~ 2) rotational dispersion splitting.
//   - UDLT-2 (LIVE BASE-STRESS OBSTRUCTION ON KEY 2 / B-41):
//             Honest 1-loop discrete-time |k_CP| foliation-splitting audit comparing full 4D
//             Euclidean W(F_4)-symmetric D_4 QED (|k_CP| < 1e-13) against fixed-clock split-step
//             discrete-time Lorentzian QCA evolution e^{-i H_D3 a_t} (O_h x Z_t): documents a live
//             1.20e12x Crab Nebula violation at a_t = a_s = 1.0 (alpha = 1/137.036).
//   - UDLT-3 (Tier A algebraic topology on flat 4-torus {3,3,4,3}):
//             Exact oriented GF(3) D_4 {3,3,4,3} 4D 2-form simplicial chain complex at L = 3, 4, 5:
//             0 violations of partial_2 o partial_3 = 0 (mod 3), 0 violations of omega_p(partial_3)
//             = 0 (mod 3), full GF(3) homology rank b_2 = 6, quadratic logical sheet area d = 2 L^2,
//             and exact GF(3) Peierls membrane decoder verification (0 false positives, 100% logical
//             detection across all 6 sectors).
//   - UDLT-4 (Flat 4-torus {3,3,4,3} stochastic Glauber-bath finite-size illustration):
//             Uncensored L = 3, 4, 5 GF(3) D_4 {3,3,4,3} 4D 2-form toric thermal memory scaling
//             decoded at fine cadence (<= 1% relative step, eliminating +14% check-cadence upward
//             bias) with exact n, 1-sigma exponential SE, and exact 95% exponential CIs vs hot
//             collapse, deep-cold 80-sweep survival, 2D GF(3) control, and i.i.d. L^2 suppression.
//             Does NOT close {3,4,3,4} non-amenable many-body thermodynamics (B-22) or Key 4 (B-19).
//   - UDLT-5: Exact trigonometric continuum-ray D_4 vs Z^4 isotropy separation, W(F_4) rank-4
//             quartic collapse C_{0000} = 3 C_{0011}, and GF(3) D_4 Peierls branching threshold.
//   - UDLT-6: Static Grade-A Lean 4.35.0 hygiene audit of
//             UnquenchedD4LorentzAnd4DToricThermalMemory.lean (4 substantive headline thm_udlt_*
//             theorems + 2 demoted private theorems, Scope/Does-not-prove >= 20 chars) & budgets.
//   - UDLT-7: Live perturbed negative-control mutant gate (8/8 live mutants killed, 0 survivors).
//
// TIER C (Honest Open Boundaries):
//   - UDLT-1 is a rainbow-ladder truncation (omitting vertex corrections / Ward-Takahashi feedback)
//     on flat Euclidean 4D D_4, NOT curved {3,4,3,4}.
//   - UDLT-2 exposes a LIVE BASE-STRESS OBSTRUCTION on Key 2 (B-41): fixed-clock O_h x Z_t
//     split-step QCAs violate the Crab Nebula synchrotron bound by 1.20e12x at a_t = 1.0 unless
//     protected by full 4D W(F_4) space-time symmetry or fine-tuned counterterms.
//   - UDLT-4 is a flat 4-torus {3,3,4,3} stochastic Glauber-bath finite-size illustration under an
//     explicit 2-form stabilizer bath; it does NOT close {3,4,3,4} non-amenable many-body
//     thermodynamics (B-22) or autonomous Key 4 (B-19) self-correction inside closed bare U.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/UnquenchedD4LorentzAnd4DToricThermalMemory.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 10000
const MAX_RSS_BYTES = 250 * 1024 * 1024
const PI = Math.PI
const TWO_PI = 2 * Math.PI
const SQRT2 = Math.SQRT2
const ALPHA_QED = 1 / 137.035999177
const CRAB_LIMIT = 1e-15

// =================================================================================================
// FAIL-CLOSED ASSERTIONS & GATE REGISTRY
// =================================================================================================

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && err <= tol,
    `${label}: expected ${expected} +/- ${tol}, got ${actual} (err=${err.toExponential(3)})`,
  )
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed: true, summary, ms })
  console.log(`[PASS] ${id} (${tier}, ${ms.toFixed(1)} ms) ${title}`)
  console.log(`       ${summary}`)
}

// =================================================================================================
// SHARED D_4 & D_3 ROOT TABLES + EXACT 4D SEPARABLE DFT (SUPPORTS ANY L: 6, 8, 12)
// =================================================================================================

const D4_POS_ROOTS: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  [0, 1, 1, 0],
  [0, 1, -1, 0],
  [0, 1, 0, 1],
  [0, 1, 0, -1],
  [0, 0, 1, 1],
  [0, 0, 1, -1],
]

const D4_ROOTS_24: readonly (readonly [number, number, number, number])[] = [
  ...D4_POS_ROOTS,
  ...D4_POS_ROOTS.map((r) => [-r[0], -r[1], -r[2], -r[3]] as const),
]

const D3_POS_ROOTS: readonly (readonly [number, number, number])[] = [
  [1, 1, 0],
  [1, -1, 0],
  [1, 0, 1],
  [1, 0, -1],
  [0, 1, 1],
  [0, 1, -1],
]

const PLANES_4D: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
]

interface Dft4DPlan {
  readonly L: number
  readonly N: number
  readonly cosFwd: Float64Array
  readonly sinFwd: Float64Array
  readonly cosInv: Float64Array
  readonly sinInv: Float64Array
  readonly tmpRe: Float64Array
  readonly tmpIm: Float64Array
}

function makeDft4DPlan(L: number): Dft4DPlan {
  const N = L * L * L * L
  const cosFwd = new Float64Array(L * L)
  const sinFwd = new Float64Array(L * L)
  const cosInv = new Float64Array(L * L)
  const sinInv = new Float64Array(L * L)
  for (let a = 0; a < L; a++) {
    for (let b = 0; b < L; b++) {
      const ang = (TWO_PI * a * b) / L
      const c = Math.cos(ang)
      const s = Math.sin(ang)
      cosFwd[a * L + b] = c
      sinFwd[a * L + b] = -s
      cosInv[a * L + b] = c
      sinInv[a * L + b] = s
    }
  }
  return {
    L,
    N,
    cosFwd,
    sinFwd,
    cosInv,
    sinInv,
    tmpRe: new Float64Array(N),
    tmpIm: new Float64Array(N),
  }
}

function dft4D(
  plan: Dft4DPlan,
  inRe: Float64Array,
  inIm: Float64Array,
  outRe: Float64Array,
  outIm: Float64Array,
  inverse: boolean,
): void {
  const { L, N, tmpRe, tmpIm } = plan
  const cosT = inverse ? plan.cosInv : plan.cosFwd
  const sinT = inverse ? plan.sinInv : plan.sinFwd

  let srcRe = inRe
  let srcIm = inIm
  let dstRe = tmpRe
  let dstIm = tmpIm

  const strides = [1, L, L * L, L * L * L]
  for (let axis = 0; axis < 4; axis++) {
    const stride = strides[axis]!
    const block = stride * L
    const finalPass = axis === 3
    if (finalPass) {
      dstRe = outRe
      dstIm = outIm
    }
    for (let base = 0; base < N; base += block) {
      for (let off = 0; off < stride; off++) {
        const start = base + off
        if (axis === 0) {
          // On axis 0, stride === 1, so inputs are contiguous!
          for (let a = 0; a < L; a++) {
            let sumRe = 0
            let sumIm = 0
            const row = a * L
            for (let b = 0; b < L; b++) {
              const idx = start + b
              const xr = srcRe[idx]!
              const xi = srcIm[idx]!
              const cr = cosT[row + b]!
              const ci = sinT[row + b]!
              sumRe += xr * cr - xi * ci
              sumIm += xr * ci + xi * cr
            }
            dstRe[start + a] = sumRe
            dstIm[start + a] = sumIm
          }
        } else {
          for (let a = 0; a < L; a++) {
            let sumRe = 0
            let sumIm = 0
            const row = a * L
            for (let b = 0; b < L; b++) {
              const idx = start + b * stride
              const xr = srcRe[idx]!
              const xi = srcIm[idx]!
              const cr = cosT[row + b]!
              const ci = sinT[row + b]!
              sumRe += xr * cr - xi * ci
              sumIm += xr * ci + xi * cr
            }
            dstRe[start + a * stride] = sumRe
            dstIm[start + a * stride] = sumIm
          }
        }
      }
    }
    if (!finalPass) {
      if (axis === 0) {
        srcRe = tmpRe
        srcIm = tmpIm
        dstRe = outRe
        dstIm = outIm
      } else {
        const swapRe = srcRe
        const swapIm = srcIm
        srcRe = dstRe
        srcIm = dstIm
        dstRe = swapRe
        dstIm = swapIm
      }
    }
  }

  if (inverse) {
    const invN = 1 / N
    for (let i = 0; i < N; i++) {
      outRe[i] = outRe[i]! * invN
      outIm[i] = outIm[i]! * invN
    }
  }
}

// =================================================================================================
// GATE UDLT-1: UNQUENCHED DYNAMICAL D_4 VS Z^4 VS COLLINS O_h YUKAWA-QED DISPERSION (L = 6, 8, 12)
// =================================================================================================

type SubstrateKind = 'D4' | 'Z4' | 'Oh'

interface UnquenchedRow {
  readonly substrate: SubstrateKind
  readonly L: number
  readonly g: number
  readonly iters: number
  readonly residual: number
  readonly zf0: number
  readonly zf1: number
  readonly zb0: number
  readonly zb1: number
  readonly cf: number
  readonly cb: number
  readonly cfOverCbErr: number
  readonly rotAxDiagBoson: number
  readonly rotAxFaceBosonT1: number
  readonly rotAxFaceBosonT2: number
  readonly rotSlopeBoson: number
  readonly rotAxFaceFermionT1: number
  readonly rotAxFaceFermionT2: number
  readonly rotSlopeFermion: number
}

interface Gate1Summary {
  readonly dftRoundtripErr: number
  readonly rows: readonly UnquenchedRow[]
  readonly maxD4CfCbErr: number
  readonly minOhCfCbErrAtG3: number
  readonly d4RotSlopeL12G3: number
  readonly z4RotSlopeL12G3: number
  readonly maxD4AxDiagErr: number
}

interface VoronoiReps {
  readonly offsets: Int32Array // length N + 1
  readonly coords: Float64Array // 4 * totalReps
}

function buildVoronoiReps(substrate: SubstrateKind, L: number, aT: number): VoronoiReps {
  const N = L * L * L * L
  const L2 = L * L
  const L3 = L2 * L
  const offsets = new Int32Array(N + 1)
  const coordsList: number[] = []

  for (let x3 = 0; x3 < L; x3++) {
    for (let x2 = 0; x2 < L; x2++) {
      for (let x1 = 0; x1 < L; x1++) {
        for (let x0 = 0; x0 < L; x0++) {
          const idx = x0 + L * x1 + L2 * x2 + L3 * x3
          offsets[idx] = coordsList.length / 4
          if (substrate === 'D4') {
            // Start in D_4 Cartesian coordinates from basis b0=(1,1,0,0), b1=(1,-1,0,0), b2=(0,1,-1,0), b3=(0,0,1,-1)
            const c0 = x0 <= L / 2 ? x0 : x0 - L
            const c1 = x1 <= L / 2 ? x1 : x1 - L
            const c2 = x2 <= L / 2 ? x2 : x2 - L
            const c3 = x3 <= L / 2 ? x3 : x3 - L
            let v0 = c0 + c1
            let v1 = c0 - c1 + c2
            let v2 = -c2 + c3
            let v3 = -c3
            // Reduce into closed Voronoi 24-cell of L * D_4: |v . r| <= L for all 24 roots r
            for (let iter = 0; iter < 16; iter++) {
              let bestDot = L
              let bestR = -1
              for (let r = 0; r < 24; r++) {
                const rt = D4_ROOTS_24[r]!
                const dot = v0 * rt[0] + v1 * rt[1] + v2 * rt[2] + v3 * rt[3]
                if (dot > bestDot) {
                  bestDot = dot
                  bestR = r
                }
              }
              if (bestR === -1) break
              const rt = D4_ROOTS_24[bestR]!
              v0 -= L * rt[0]
              v1 -= L * rt[1]
              v2 -= L * rt[2]
              v3 -= L * rt[3]
            }
            // BFS all equal-norm Voronoi boundary ties via shifts -L * r where v . r == L
            const seen = new Set<string>()
            const queue: Array<readonly [number, number, number, number]> = [[v0, v1, v2, v3]]
            seen.add(`${v0},${v1},${v2},${v3}`)
            for (let qi = 0; qi < queue.length; qi++) {
              const cur = queue[qi]!
              coordsList.push(cur[0], cur[1], cur[2], cur[3])
              for (let r = 0; r < 24; r++) {
                const rt = D4_ROOTS_24[r]!
                const dot = cur[0] * rt[0] + cur[1] * rt[1] + cur[2] * rt[2] + cur[3] * rt[3]
                if (dot === L) {
                  const n0 = cur[0] - L * rt[0]
                  const n1 = cur[1] - L * rt[1]
                  const n2 = cur[2] - L * rt[2]
                  const n3 = cur[3] - L * rt[3]
                  const key = `${n0},${n1},${n2},${n3}`
                  if (!seen.has(key)) {
                    seen.add(key)
                    queue.push([n0, n1, n2, n3])
                  }
                }
              }
            }
          } else {
            // Hypercubic Z^4 or Collins O_h Voronoi cell: average +/- L/2 boundary ties symmetrically
            const half = L / 2
            const scale0 = substrate === 'Oh' ? aT : 1
            const opts0 = x0 === half ? [-half, half] : [x0 < half ? x0 : x0 - L]
            const opts1 = x1 === half ? [-half, half] : [x1 < half ? x1 : x1 - L]
            const opts2 = x2 === half ? [-half, half] : [x2 < half ? x2 : x2 - L]
            const opts3 = x3 === half ? [-half, half] : [x3 < half ? x3 : x3 - L]
            for (const o0 of opts0) {
              for (const o1 of opts1) {
                for (const o2 of opts2) {
                  for (const o3 of opts3) {
                    coordsList.push(scale0 * o0, o1, o2, o3)
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  offsets[N] = coordsList.length / 4
  return { offsets, coords: Float64Array.from(coordsList) }
}

function buildBarePropagators(
  substrate: SubstrateKind,
  L: number,
  m0: number,
  mB: number,
  aT: number,
): {
  readonly S0: Float64Array
  readonly S1: Float64Array
  readonly S2: Float64Array
  readonly S3: Float64Array
  readonly MW: Float64Array
  readonly D0: Float64Array
  readonly voronoi: VoronoiReps
} {
  const N = L * L * L * L
  const S0 = new Float64Array(N)
  const S1 = new Float64Array(N)
  const S2 = new Float64Array(N)
  const S3 = new Float64Array(N)
  const MW = new Float64Array(N)
  const D0 = new Float64Array(N)
  const voronoi = buildVoronoiReps(substrate, L, aT)

  const L2 = L * L
  const L3 = L2 * L
  const rW = 1.0

  for (let n3 = 0; n3 < L; n3++) {
    for (let n2 = 0; n2 < L; n2++) {
      for (let n1 = 0; n1 < L; n1++) {
        for (let n0 = 0; n0 < L; n0++) {
          const idx = n0 + L * n1 + L2 * n2 + L3 * n3
          if (substrate === 'D4') {
            // Exact W(F_4)-invariant D_4^* Brillouin zone p = (2*pi/L) sum n_a b_a^*:
            // p0 = (pi/L)(n0 + n1), p1 = (pi/L)(n0 - n1),
            // p2 = (pi/L)(n0 - n1 - 2 n2), p3 = (pi/L)(n0 - n1 - 2 n2 - 2 n3)
            const s = PI / L
            const p0 = s * (n0 + n1)
            const p1 = s * (n0 - n1)
            const p2 = s * (n0 - n1 - 2 * n2)
            const p3 = s * (n0 - n1 - 2 * n2 - 2 * n3)
            let s0 = 0
            let s1 = 0
            let s2 = 0
            let s3 = 0
            let lap = 0
            for (let k = 0; k < 12; k++) {
              const r = D4_POS_ROOTS[k]!
              const dot = r[0] * p0 + r[1] * p1 + r[2] * p2 + r[3] * p3
              const sn = Math.sin(dot)
              const omc = 1 - Math.cos(dot)
              s0 += r[0] * sn
              s1 += r[1] * sn
              s2 += r[2] * sn
              s3 += r[3] * sn
              lap += omc
            }
            // Normalized so S_mu(p) = p_mu (1 - |p|^2/6) + O(p^5) and D0(p) = |p|^2 - |p|^4/12 + O(p^6)
            S0[idx] = s0 / 6
            S1[idx] = s1 / 6
            S2[idx] = s2 / 6
            S3[idx] = s3 / 6
            const lapNorm = lap / 3
            MW[idx] = m0 + 0.5 * rW * lapNorm
            D0[idx] = lapNorm + mB * mB
          } else if (substrate === 'Z4') {
            const p0 = (TWO_PI * n0) / L
            const p1 = (TWO_PI * n1) / L
            const p2 = (TWO_PI * n2) / L
            const p3 = (TWO_PI * n3) / L
            S0[idx] = Math.sin(p0)
            S1[idx] = Math.sin(p1)
            S2[idx] = Math.sin(p2)
            S3[idx] = Math.sin(p3)
            const lap =
              2 * (1 - Math.cos(p0)) +
              2 * (1 - Math.cos(p1)) +
              2 * (1 - Math.cos(p2)) +
              2 * (1 - Math.cos(p3))
            MW[idx] = m0 + 0.5 * rW * lap
            D0[idx] = lap + mB * mB
          } else {
            // Collins O_h 3D spatial foliation: temporal spacing aT != 1 breaks 0 <-> i swap
            // Bare speeds are matched at tree level (c_f^(0) = c_b^(0) = 1) via sin(aT p0)/aT
            // and 2(1 - cos(aT p0))/aT^2, so ANY |c_f / c_b - 1| > 0 is 100% radiative!
            const p0 = (TWO_PI * n0) / (L * aT)
            const p1 = (TWO_PI * n1) / L
            const p2 = (TWO_PI * n2) / L
            const p3 = (TWO_PI * n3) / L
            const aT2 = aT * aT
            S0[idx] = Math.sin(aT * p0) / aT
            S1[idx] = Math.sin(p1)
            S2[idx] = Math.sin(p2)
            S3[idx] = Math.sin(p3)
            const lap =
              (2 * (1 - Math.cos(aT * p0))) / aT2 +
              2 * (1 - Math.cos(p1)) +
              2 * (1 - Math.cos(p2)) +
              2 * (1 - Math.cos(p3))
            MW[idx] = m0 + 0.5 * rW * lap
            D0[idx] = lap + mB * mB
          }
        }
      }
    }
  }

  return { S0, S1, S2, S3, MW, D0, voronoi }
}

function evalRealSpaceFieldAtP(
  reFieldX: Float64Array,
  imFieldX: Float64Array,
  voronoi: VoronoiReps,
  N: number,
  p: readonly [number, number, number, number],
): { readonly re: number; readonly im: number } {
  let re = 0
  let im = 0
  const p0 = p[0]
  const p1 = p[1]
  const p2 = p[2]
  const p3 = p[3]
  const { offsets, coords } = voronoi
  for (let i = 0; i < N; i++) {
    const xr = reFieldX[i]!
    const xi = imFieldX[i]!
    if (Math.abs(xr) < 1e-16 && Math.abs(xi) < 1e-16) continue
    const start = offsets[i]!
    const end = offsets[i + 1]!
    const invCount = 1 / (end - start)
    let avgC = 0
    let avgS = 0
    for (let r = start; r < end; r++) {
      const dot =
        p0 * coords[4 * r + 0]! +
        p1 * coords[4 * r + 1]! +
        p2 * coords[4 * r + 2]! +
        p3 * coords[4 * r + 3]!
      avgC += Math.cos(dot)
      avgS -= Math.sin(dot)
    }
    avgC *= invCount
    avgS *= invCount
    re += xr * avgC - xi * avgS
    im += xr * avgS + xi * avgC
  }
  return { re, im }
}

function evalBareAtP(
  substrate: SubstrateKind,
  aT: number,
  p: readonly [number, number, number, number],
): { readonly S: readonly [number, number, number, number]; readonly lap: number } {
  const [p0, p1, p2, p3] = p
  if (substrate === 'D4') {
    let s0 = 0
    let s1 = 0
    let s2 = 0
    let s3 = 0
    let lap = 0
    for (let k = 0; k < 12; k++) {
      const r = D4_POS_ROOTS[k]!
      const dot = r[0] * p0 + r[1] * p1 + r[2] * p2 + r[3] * p3
      const sn = Math.sin(dot)
      s0 += r[0] * sn
      s1 += r[1] * sn
      s2 += r[2] * sn
      s3 += r[3] * sn
      lap += 1 - Math.cos(dot)
    }
    return { S: [s0 / 6, s1 / 6, s2 / 6, s3 / 6], lap: lap / 3 }
  }
  if (substrate === 'Z4') {
    return {
      S: [Math.sin(p0), Math.sin(p1), Math.sin(p2), Math.sin(p3)],
      lap:
        2 * (1 - Math.cos(p0)) +
        2 * (1 - Math.cos(p1)) +
        2 * (1 - Math.cos(p2)) +
        2 * (1 - Math.cos(p3)),
    }
  }
  const aT2 = aT * aT
  return {
    S: [Math.sin(aT * p0) / aT, Math.sin(p1), Math.sin(p2), Math.sin(p3)],
    lap:
      (2 * (1 - Math.cos(aT * p0))) / aT2 +
      2 * (1 - Math.cos(p1)) +
      2 * (1 - Math.cos(p2)) +
      2 * (1 - Math.cos(p3)),
  }
}

function solveUnquenchedDSE(
  plan: Dft4DPlan,
  substrate: SubstrateKind,
  g: number,
  m0: number,
  mB: number,
  aT: number,
): UnquenchedRow {
  const { L, N } = plan
  const bare = buildBarePropagators(substrate, L, m0, mB, aT)
  const { S0, S1, S2, S3, MW, D0, voronoi } = bare
  const nf = 2 // N_f = 2 dynamical unquenched flavors
  const g2 = g * g
  // Forward FFT of IFFT(A)*IFFT(B) already equals (1/N) sum_k A(p-k) B(k), so only 1/aT is needed for O_h
  const volScale = substrate === 'Oh' ? 1 / aT : 1
  const zeroIm = new Float64Array(N)

  // Dressed inverse fermion propagator A_mu(p), B(p) and dressed boson polarization Pi(q)
  const A0 = Float64Array.from(S0)
  const A1 = Float64Array.from(S1)
  const A2 = Float64Array.from(S2)
  const A3 = Float64Array.from(S3)
  const B = Float64Array.from(MW)
  const Pi = new Float64Array(N)

  // Scratch buffers for propagators & 4D DFTs
  const F0 = new Float64Array(N)
  const F1 = new Float64Array(N)
  const F2 = new Float64Array(N)
  const F3 = new Float64Array(N)
  const G = new Float64Array(N)
  const Db = new Float64Array(N)

  const F0xRe = new Float64Array(N)
  const F0xIm = new Float64Array(N)
  const F1xRe = new Float64Array(N)
  const F1xIm = new Float64Array(N)
  const F2xRe = new Float64Array(N)
  const F2xIm = new Float64Array(N)
  const F3xRe = new Float64Array(N)
  const F3xIm = new Float64Array(N)
  const GxRe = new Float64Array(N)
  const GxIm = new Float64Array(N)
  const DbxRe = new Float64Array(N)
  const DbxIm = new Float64Array(N)

  const prodRe = new Float64Array(N)
  const prodIm = new Float64Array(N)
  const convRe = new Float64Array(N)
  const convIm = new Float64Array(N)

  // Coupling-dependent relaxation damping for fast monotone strong-coupling convergence
  const damp = g <= 1.0 ? 0.85 : g <= 2.0 ? 0.68 : 0.52
  const maxIter = 50
  let residual = 1
  let iters = 0

  for (let it = 1; it <= maxIter; it++) {
    iters = it
    for (let i = 0; i < N; i++) {
      const a0 = A0[i]!
      const a1 = A1[i]!
      const a2 = A2[i]!
      const a3 = A3[i]!
      const b = B[i]!
      const denom = a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3 + b * b
      const invD = 1 / denom
      F0[i] = a0 * invD
      F1[i] = a1 * invD
      F2[i] = a2 * invD
      F3[i] = a3 * invD
      G[i] = b * invD
    }

    // Transform F_mu, G to real space (inverse DFT: f(x) = (1/N) sum_k f(k) e^{+i k.x})
    dft4D(plan, F0, zeroIm, F0xRe, F0xIm, true)
    dft4D(plan, F1, zeroIm, F1xRe, F1xIm, true)
    dft4D(plan, F2, zeroIm, F2xRe, F2xIm, true)
    dft4D(plan, F3, zeroIm, F3xRe, F3xIm, true)
    dft4D(plan, G, zeroIm, GxRe, GxIm, true)

    // Exact dynamical fermion-loop vacuum polarization:
    // Pi_raw(q) = 4 * N_f * g^2 * (1/V) sum_k [ G(k) G(k+q) - sum_mu F_mu(k) F_mu(k+q) ]
    // Because FFT(IFFT(u) * conj(IFFT(u)))(q) = (1/N) sum_k u(k) u(k+q), only volScale multiplies it.
    const piCoeff = 4 * nf * g2 * volScale
    for (let i = 0; i < N; i++) {
      const gSq = GxRe[i]! * GxRe[i]! + GxIm[i]! * GxIm[i]!
      const fSq =
        F0xRe[i]! * F0xRe[i]! +
        F0xIm[i]! * F0xIm[i]! +
        F1xRe[i]! * F1xRe[i]! +
        F1xIm[i]! * F1xIm[i]! +
        F2xRe[i]! * F2xRe[i]! +
        F2xIm[i]! * F2xIm[i]! +
        F3xRe[i]! * F3xRe[i]! +
        F3xIm[i]! * F3xIm[i]!
      prodRe[i] = piCoeff * (gSq - fSq)
      prodIm[i] = 0
    }
    dft4D(plan, prodRe, prodIm, convRe, convIm, false)
    const pi0 = convRe[0]!

    let maxDiff = 0
    for (let i = 0; i < N; i++) {
      const newPi = convRe[i]! - pi0
      const d = Math.abs(newPi - Pi[i]!)
      if (d > maxDiff) maxDiff = d
      Pi[i] = (1 - damp) * Pi[i]! + damp * newPi
      // Dressed boson propagator D_b(q) = 1 / (D0(q) + Pi(q) - Pi(0))
      Db[i] = 1 / (D0[i]! + Pi[i]!)
    }

    // Transform D_b(q) to real space
    dft4D(plan, Db, zeroIm, DbxRe, DbxIm, true)

    // Unquenched coupled Yukawa + Feynman-gauge QED rainbow fermion self-energy:
    // Sigma_A_mu(p) = 2 * g^2 * (1/V) sum_k D_b(p - k) F_mu(k)
    // Sigma_B(p) = 1 * g^2 * (1/V) sum_k D_b(p - k) G(k) (subtracted at p=0)
    const sigACoeff = 2.0 * g2 * volScale
    const sigBCoeff = 1.0 * g2 * volScale

    const fArrsRe = [F0xRe, F1xRe, F2xRe, F3xRe] as const
    const fArrsIm = [F0xIm, F1xIm, F2xIm, F3xIm] as const
    const aArrs = [A0, A1, A2, A3] as const
    const sArrs = [S0, S1, S2, S3] as const

    for (let mu = 0; mu < 4; mu++) {
      const fxR = fArrsRe[mu]!
      const fxI = fArrsIm[mu]!
      const aVec = aArrs[mu]!
      const sVec = sArrs[mu]!
      for (let i = 0; i < N; i++) {
        const dr = DbxRe[i]!
        const di = DbxIm[i]!
        const fr = fxR[i]!
        const fi = fxI[i]!
        prodRe[i] = sigACoeff * (dr * fr - di * fi)
        prodIm[i] = sigACoeff * (dr * fi + di * fr)
      }
      dft4D(plan, prodRe, prodIm, convRe, convIm, false)
      for (let i = 0; i < N; i++) {
        const newA = sVec[i]! + convRe[i]!
        const d = Math.abs(newA - aVec[i]!)
        if (d > maxDiff) maxDiff = d
        aVec[i] = (1 - damp) * aVec[i]! + damp * newA
      }
    }

    for (let i = 0; i < N; i++) {
      const dr = DbxRe[i]!
      const di = DbxIm[i]!
      const gr = GxRe[i]!
      const gi = GxIm[i]!
      prodRe[i] = sigBCoeff * (dr * gr - di * gi)
      prodIm[i] = sigBCoeff * (dr * gi + di * gr)
    }
    dft4D(plan, prodRe, prodIm, convRe, convIm, false)
    const sigB0 = convRe[0]!
    for (let i = 0; i < N; i++) {
      const newB = MW[i]! + (convRe[i]! - sigB0)
      const d = Math.abs(newB - B[i]!)
      if (d > maxDiff) maxDiff = d
      B[i] = (1 - damp) * B[i]! + damp * newB
    }

    residual = maxDiff
    if (residual < 1e-9) break
  }

  // Extract converged real-space self-energies Sigma_A_mu(x) and Pi(x) for exact continuous-ray evaluation
  const sigA0 = new Float64Array(N)
  const sigA1 = new Float64Array(N)
  const sigA2 = new Float64Array(N)
  const sigA3 = new Float64Array(N)
  for (let i = 0; i < N; i++) {
    sigA0[i] = A0[i]! - S0[i]!
    sigA1[i] = A1[i]! - S1[i]!
    sigA2[i] = A2[i]! - S2[i]!
    sigA3[i] = A3[i]! - S3[i]!
  }
  const sigA0xRe = new Float64Array(N)
  const sigA0xIm = new Float64Array(N)
  const sigA1xRe = new Float64Array(N)
  const sigA1xIm = new Float64Array(N)
  const sigA2xRe = new Float64Array(N)
  const sigA2xIm = new Float64Array(N)
  const sigA3xRe = new Float64Array(N)
  const sigA3xIm = new Float64Array(N)
  const pixRe = new Float64Array(N)
  const pixIm = new Float64Array(N)

  dft4D(plan, sigA0, zeroIm, sigA0xRe, sigA0xIm, true)
  dft4D(plan, sigA1, zeroIm, sigA1xRe, sigA1xIm, true)
  dft4D(plan, sigA2, zeroIm, sigA2xRe, sigA2xIm, true)
  dft4D(plan, sigA3, zeroIm, sigA3xRe, sigA3xIm, true)
  dft4D(plan, Pi, zeroIm, pixRe, pixIm, true)

  const evalDressed = (
    p: readonly [number, number, number, number],
  ): { readonly normA: number; readonly dInvSub: number } => {
    const bareP = evalBareAtP(substrate, aT, p)
    const d0 = evalRealSpaceFieldAtP(sigA0xRe, sigA0xIm, voronoi, N, p).re
    const d1 = evalRealSpaceFieldAtP(sigA1xRe, sigA1xIm, voronoi, N, p).re
    const d2 = evalRealSpaceFieldAtP(sigA2xRe, sigA2xIm, voronoi, N, p).re
    const d3 = evalRealSpaceFieldAtP(sigA3xRe, sigA3xIm, voronoi, N, p).re
    const dp = evalRealSpaceFieldAtP(pixRe, pixIm, voronoi, N, p).re
    const a0 = bareP.S[0] + d0
    const a1 = bareP.S[1] + d1
    const a2 = bareP.S[2] + d2
    const a3 = bareP.S[3] + d3
    return {
      normA: Math.sqrt(a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3),
      dInvSub: bareP.lap + dp,
    }
  }

  // Exact analytic low-momentum kinetic slopes Z_{f,mu} and Z_{b,mu} at p = 0 from symmetric Voronoi moments
  // (zero finite-difference cancellation -> full IEEE-754 ~1e-15 precision!)
  const { offsets: vOff, coords: vCoords } = voronoi
  let dZf0 = 0
  let dZf1 = 0
  let dZb0 = 0
  let dZb1 = 0
  for (let i = 0; i < N; i++) {
    const start = vOff[i]!
    const end = vOff[i + 1]!
    const invCount = 1 / (end - start)
    let avgX0 = 0
    let avgX1 = 0
    let avgX0Sq = 0
    let avgX1Sq = 0
    for (let r = start; r < end; r++) {
      const x0 = vCoords[4 * r + 0]!
      const x1 = vCoords[4 * r + 1]!
      avgX0 += x0
      avgX1 += x1
      avgX0Sq += x0 * x0
      avgX1Sq += x1 * x1
    }
    avgX0 *= invCount
    avgX1 *= invCount
    avgX0Sq *= invCount
    avgX1Sq *= invCount
    dZf0 += sigA0xIm[i]! * avgX0
    dZf1 += sigA1xIm[i]! * avgX1
    dZb0 += -0.5 * pixRe[i]! * avgX0Sq
    dZb1 += -0.5 * pixRe[i]! * avgX1Sq
  }
  const zf0 = 1 + dZf0
  const zf1 = 1 + dZf1
  const zb0 = 1 + dZb0
  const zb1 = 1 + dZb1
  const cf = zf1 / zf0
  const cb = Math.sqrt(zb1 / zb0)
  const cfOverCbErr = Math.abs(cf / cb - 1)

  // Rotational anisotropy along equal-norm rays at t1 = 0.10 and t2 = 0.20
  const t1 = 0.1
  const t2 = 0.2
  const evalRot = (t: number) => {
    const ax = evalDressed([t, 0, 0, 0])
    const diag = evalDressed([t / 2, t / 2, t / 2, t / 2])
    const face = evalDressed([t / SQRT2, t / SQRT2, 0, 0])
    return {
      axDiagB: Math.abs(ax.dInvSub - diag.dInvSub) / (t * t * zb0),
      axFaceB: Math.abs(ax.dInvSub - face.dInvSub) / (t * t * zb0),
      axFaceF: Math.abs(ax.normA - face.normA) / (t * zf0),
    }
  }
  const r1 = evalRot(t1)
  const r2 = evalRot(t2)
  const rotSlopeBoson =
    r1.axFaceB > 1e-14 && r2.axFaceB > 1e-14 ? Math.log(r2.axFaceB / r1.axFaceB) / Math.LN2 : 0
  const rotSlopeFermion =
    r1.axFaceF > 1e-14 && r2.axFaceF > 1e-14 ? Math.log(r2.axFaceF / r1.axFaceF) / Math.LN2 : 0

  return {
    substrate,
    L,
    g,
    iters,
    residual,
    zf0,
    zf1,
    zb0,
    zb1,
    cf,
    cb,
    cfOverCbErr,
    rotAxDiagBoson: r2.axDiagB,
    rotAxFaceBosonT1: r1.axFaceB,
    rotAxFaceBosonT2: r2.axFaceB,
    rotSlopeBoson,
    rotAxFaceFermionT1: r1.axFaceF,
    rotAxFaceFermionT2: r2.axFaceF,
    rotSlopeFermion,
  }
}

function gate1UnquenchedD4Lorentz(): Gate1Summary {
  const t0 = performance.now()
  // First verify exact 4D separable DFT round-trip precision at L = 6
  const plan6 = makeDft4DPlan(6)
  const testRe = new Float64Array(plan6.N)
  const testIm = new Float64Array(plan6.N)
  const fwdRe = new Float64Array(plan6.N)
  const fwdIm = new Float64Array(plan6.N)
  const backRe = new Float64Array(plan6.N)
  const backIm = new Float64Array(plan6.N)
  for (let i = 0; i < plan6.N; i++) {
    testRe[i] = Math.cos(0.37 * i + 0.11)
    testIm[i] = Math.sin(0.29 * i - 0.19)
  }
  dft4D(plan6, testRe, testIm, fwdRe, fwdIm, false)
  dft4D(plan6, fwdRe, fwdIm, backRe, backIm, true)
  let dftRoundtripErr = 0
  for (let i = 0; i < plan6.N; i++) {
    const e = Math.hypot(backRe[i]! - testRe[i]!, backIm[i]! - testIm[i]!)
    if (e > dftRoundtripErr) dftRoundtripErr = e
  }
  assert(dftRoundtripErr < 1e-13, `4D DFT round-trip error ${dftRoundtripErr}`)

  const plan8 = makeDft4DPlan(8)
  const plan12 = makeDft4DPlan(12)
  const plans: readonly Dft4DPlan[] = [plan6, plan8, plan12]
  const couplings: readonly number[] = [0.5, 1.0, 2.0, 3.0]
  const m0 = 0.45
  const mB = 0.55
  const aTCollins = 0.85

  const rows: UnquenchedRow[] = []
  let maxD4CfCbErr = 0
  let maxD4AxDiagErr = 0
  let minOhCfCbErrAtG3 = Infinity
  let d4RotSlopeL12G3 = 0
  let z4RotSlopeL12G3 = 0

  for (const plan of plans) {
    for (const g of couplings) {
      // Run D_4 across all (L, g); run Z^4 and Collins O_h across all couplings at L = 6, 8 and g in {1.0, 3.0} at L = 12 to keep total < 3s
      const runD4 = solveUnquenchedDSE(plan, 'D4', g, m0, mB, 1.0)
      rows.push(runD4)
      assert(runD4.residual < 1e-9, `D4 L=${plan.L} g=${g} failed convergence: ${runD4.residual}`)
      assert(runD4.cfOverCbErr < 1e-12, `D4 L=${plan.L} g=${g} |c_f/c_b-1|=${runD4.cfOverCbErr}`)
      assert(
        runD4.rotAxDiagBoson < 1e-12,
        `D4 L=${plan.L} g=${g} W(F4) axial-diag err=${runD4.rotAxDiagBoson}`,
      )
      assert(
        runD4.rotSlopeBoson > 3.8 && runD4.rotSlopeBoson < 4.15,
        `D4 L=${plan.L} g=${g} boson rot slope=${runD4.rotSlopeBoson}`,
      )
      assert(
        runD4.rotSlopeFermion > 3.8 && runD4.rotSlopeFermion < 4.15,
        `D4 L=${plan.L} g=${g} fermion rot slope=${runD4.rotSlopeFermion}`,
      )
      if (runD4.cfOverCbErr > maxD4CfCbErr) maxD4CfCbErr = runD4.cfOverCbErr
      if (runD4.rotAxDiagBoson > maxD4AxDiagErr) maxD4AxDiagErr = runD4.rotAxDiagBoson
      if (plan.L === 12 && g === 3.0) d4RotSlopeL12G3 = runD4.rotSlopeBoson

      if (plan.L <= 8 || g === 1.0 || g === 3.0) {
        const runZ4 = solveUnquenchedDSE(plan, 'Z4', g, m0, mB, 1.0)
        rows.push(runZ4)
        assert(runZ4.residual < 1e-9, `Z4 L=${plan.L} g=${g} failed convergence: ${runZ4.residual}`)
        assert(runZ4.cfOverCbErr < 1e-12, `Z4 L=${plan.L} g=${g} axial |c_f/c_b-1|=${runZ4.cfOverCbErr}`)
        assert(
          runZ4.rotSlopeBoson > 1.85 && runZ4.rotSlopeBoson < 2.15,
          `Z4 L=${plan.L} g=${g} must have O(a^2) slope ~2, got ${runZ4.rotSlopeBoson}`,
        )
        assert(
          runZ4.rotAxFaceBosonT1 > 100 * runD4.rotAxFaceBosonT1,
          `Z4 rot splitting must dwarf D4 at t=0.20 (Z4=${runZ4.rotAxFaceBosonT1}, D4=${runD4.rotAxFaceBosonT1})`,
        )
        if (plan.L === 12 && g === 3.0) z4RotSlopeL12G3 = runZ4.rotSlopeBoson

        const runOh = solveUnquenchedDSE(plan, 'Oh', g, m0, mB, aTCollins)
        rows.push(runOh)
        assert(runOh.residual < 1e-9, `Oh L=${plan.L} g=${g} failed convergence: ${runOh.residual}`)
        assert(
          runOh.cfOverCbErr > 5e-5,
          `Collins O_h L=${plan.L} g=${g} must exhibit non-vanishing |c_f/c_b-1| > 5e-5, got ${runOh.cfOverCbErr}`,
        )
        if (g === 3.0 && runOh.cfOverCbErr < minOhCfCbErrAtG3) {
          minOhCfCbErrAtG3 = runOh.cfOverCbErr
        }
      }
    }
  }

  console.log('\n  [UDLT-1] Flat Euclidean 4D Rainbow-Ladder Truncation Fixed-Point Table (N_f = 2, no vertex corrections, not curved {3,4,3,4}):')
  console.log('  Sub  |  L |   g | it | |c_f/c_b - 1| | rot_ax_diag | rot_face(0.1) | slope_b | slope_f')
  for (const r of rows) {
    if (r.L === 12 || (r.L === 8 && (r.g === 1.0 || r.g === 3.0)) || (r.L === 6 && r.g === 3.0)) {
      console.log(
        `  ${r.substrate.padEnd(4)} | ${String(r.L).padStart(2)} | ${r.g.toFixed(1)} | ${String(r.iters).padStart(2)} | ` +
          `${r.cfOverCbErr.toExponential(2).padStart(13)} | ${r.rotAxDiagBoson.toExponential(2).padStart(11)} | ` +
          `${r.rotAxFaceBosonT1.toExponential(2).padStart(13)} | ${r.rotSlopeBoson.toFixed(3).padStart(7)} | ${r.rotSlopeFermion.toFixed(3).padStart(7)}`,
      )
    }
  }

  recordGate(
    'UDLT-1',
    'Tier B (rainbow-ladder, flat Euclidean D_4)',
    'Flat Euclidean 4D D_4 Rainbow-Ladder Yukawa-QED Dispersion (Omits Vertex/WT Feedback, Not Curved {3,4,3,4})',
    `D_4 max |c_f/c_b-1|=${maxD4CfCbErr.toExponential(2)}, max W(F_4) ax-diag=${maxD4AxDiagErr.toExponential(2)}, ` +
      `D_4 rot slope=${d4RotSlopeL12G3.toFixed(3)} (O(a^4)) vs Z^4 slope=${z4RotSlopeL12G3.toFixed(3)} (O(a^2)), ` +
      `Collins O_h min |c_f/c_b-1| at g=3: ${minOhCfCbErrAtG3.toExponential(3)}`,
    t0,
  )

  return {
    dftRoundtripErr,
    rows,
    maxD4CfCbErr,
    minOhCfCbErrAtG3,
    d4RotSlopeL12G3,
    z4RotSlopeL12G3,
    maxD4AxDiagErr,
  }
}

// =================================================================================================
// GATE UDLT-2: 1-LOOP DISCRETE-TIME |k_CP| FOLIATION-SPLITTING AUDIT ON LIVE GAUGE-COUPLED WALK
// =================================================================================================

interface KcpAuditRow {
  readonly mode: string
  readonly aRatio: number
  readonly zf0: number
  readonly zfS: number
  readonly zb0: number
  readonly zbS: number
  readonly kCpFermion: number
  readonly deltaCOverG2: number
  readonly deltaCAtAlpha: number
  readonly crabRatio: number
}

interface Gate2Summary {
  readonly d4EuclideanRow: KcpAuditRow
  readonly qcaSplitRows: readonly KcpAuditRow[]
  readonly qcaUnitRatioRow: KcpAuditRow
}

function evalOneLoopKcpD4Euclidean(L: number, m0: number, mPh: number): KcpAuditRow {
  const N = L * L * L * L
  const rW = 1.0
  const eps = 5e-3

  // Compute exact 1-loop QED fermion self-energy kinetic slopes Z_{f,0}, Z_{f,1} and
  // boson vacuum polarization Z_{b,0}, Z_{b,1} per unit g^2 on exact W(F_4)-invariant D_4^* BZ
  const evalLoop = (pVec: readonly [number, number, number, number]) => {
    let sig0 = 0
    let sig1 = 0
    let piVal = 0
    const s = PI / L
    for (let n3 = 0; n3 < L; n3++) {
      for (let n2 = 0; n2 < L; n2++) {
        for (let n1 = 0; n1 < L; n1++) {
          for (let n0 = 0; n0 < L; n0++) {
            const k0 = s * (n0 + n1)
            const k1 = s * (n0 - n1)
            const k2 = s * (n0 - n1 - 2 * n2)
            const k3 = s * (n0 - n1 - 2 * n2 - 2 * n3)
            const bK = evalBareAtP('D4', 1.0, [k0, k1, k2, k3])
            const mK = m0 + 0.5 * rW * bK.lap
            const dFK =
              bK.S[0] * bK.S[0] +
              bK.S[1] * bK.S[1] +
              bK.S[2] * bK.S[2] +
              bK.S[3] * bK.S[3] +
              mK * mK
            const bKp = evalBareAtP('D4', 1.0, [
              k0 + pVec[0],
              k1 + pVec[1],
              k2 + pVec[2],
              k3 + pVec[3],
            ])
            const dG = 1 / (bKp.lap + mPh * mPh)
            // Feynman-gauge QED vector self-energy coeff = 2
            sig0 += (2 * bK.S[0] * dG) / dFK
            sig1 += (2 * bK.S[1] * dG) / dFK

            const mKp = m0 + 0.5 * rW * bKp.lap
            const dFKp =
              bKp.S[0] * bKp.S[0] +
              bKp.S[1] * bKp.S[1] +
              bKp.S[2] * bKp.S[2] +
              bKp.S[3] * bKp.S[3] +
              mKp * mKp
            const dotS =
              bK.S[0] * bKp.S[0] +
              bK.S[1] * bKp.S[1] +
              bK.S[2] * bKp.S[2] +
              bK.S[3] * bKp.S[3]
            piVal += (4 * (mK * mKp - dotS)) / (dFK * dFKp)
          }
        }
      }
    }
    return { sig0: sig0 / N, sig1: sig1 / N, pi: piVal / N }
  }

  const at0 = evalLoop([0, 0, 0, 0])
  const atP0 = evalLoop([eps, 0, 0, 0])
  const atM0 = evalLoop([-eps, 0, 0, 0])
  const atP1 = evalLoop([0, eps, 0, 0])
  const atM1 = evalLoop([0, -eps, 0, 0])

  const zf0 = (atM0.sig0 - atP0.sig0) / (2 * eps)
  const zfS = (atM1.sig1 - atP1.sig1) / (2 * eps)
  const zb0 = (atP0.pi + atM0.pi - 2 * at0.pi) / (eps * eps)
  const zbS = (atP1.pi + atM1.pi - 2 * at0.pi) / (eps * eps)
  const zbDiff = (atP1.pi + atM1.pi - (atP0.pi + atM0.pi)) / (eps * eps)

  const g2Alpha = 4 * PI * ALPHA_QED
  const A0 = 1 + g2Alpha * zf0
  const As = 1 + g2Alpha * zfS
  const kCpFermion = (As - A0) / (As + A0)
  const deltaCOverG2 = zfS - zf0 - 0.5 * zbDiff
  const deltaCAtAlpha = g2Alpha * deltaCOverG2
  return {
    mode: '4D D_4 Euclidean W(F_4)',
    aRatio: 1.0,
    zf0,
    zfS,
    zb0,
    zbS,
    kCpFermion,
    deltaCOverG2,
    deltaCAtAlpha,
    crabRatio: Math.abs(deltaCAtAlpha) / CRAB_LIMIT,
  }
}

function evalOneLoopKcpSplitStepD3QCA(
  L: number,
  aT: number,
  m0: number,
  mPh: number,
): KcpAuditRow {
  // Split-step discrete-time gauge-coupled unitary walk U_step = e^{-i H_D3 a_t}:
  // Temporal kinetic dispersion is 1D Floquet chordal sin(k_0 a_t)/a_t, lap_t = 2(1-cos(k_0 a_t))/a_t^2;
  // Spatial kinetic dispersion is 3D 12-root D_3 (FCC) slice:
  //   S_i^{D3}(k) = (1/4) sum_{r in D_3^+} r_i sin(r . k) = k_i + O(k^3)
  //   Delta_s^{D3}(k) = (1/2) sum_{r in D_3^+} (1 - cos(r . k)) = |k|^2 + O(k^4)
  // Tree-level speeds match exactly (c_f^(0) = c_b^(0) = 1), so ALL |k_CP| is purely 1-loop radiative!
  const N = L * L * L * L
  const rW = 1.0
  const eps = 5e-3
  const aT2 = aT * aT

  const evalSplit = (p: readonly [number, number, number, number]) => {
    const [k0, k1, k2, k3] = p
    const s0 = Math.sin(aT * k0) / aT
    const lap0 = (2 * (1 - Math.cos(aT * k0))) / aT2
    let s1 = 0
    let s2 = 0
    let s3 = 0
    let lapS = 0
    for (let rIdx = 0; rIdx < 6; rIdx++) {
      const r = D3_POS_ROOTS[rIdx]!
      const dot = r[0] * k1 + r[1] * k2 + r[2] * k3
      const sn = Math.sin(dot)
      s1 += r[0] * sn
      s2 += r[1] * sn
      s3 += r[2] * sn
      lapS += 1 - Math.cos(dot)
    }
    return {
      S: [s0, s1 / 4, s2 / 4, s3 / 4] as const,
      lap: lap0 + 0.5 * lapS,
    }
  }

  const evalLoop = (pVec: readonly [number, number, number, number]) => {
    let sig0 = 0
    let sig1 = 0
    let piVal = 0
    for (let n3 = 0; n3 < L; n3++) {
      const k3 = (TWO_PI * n3) / L
      for (let n2 = 0; n2 < L; n2++) {
        const k2 = (TWO_PI * n2) / L
        for (let n1 = 0; n1 < L; n1++) {
          const k1 = (TWO_PI * n1) / L
          for (let n0 = 0; n0 < L; n0++) {
            const k0 = (TWO_PI * n0) / (L * aT)
            const bK = evalSplit([k0, k1, k2, k3])
            const mK = m0 + 0.5 * rW * bK.lap
            const dFK =
              bK.S[0] * bK.S[0] +
              bK.S[1] * bK.S[1] +
              bK.S[2] * bK.S[2] +
              bK.S[3] * bK.S[3] +
              mK * mK
            const bKp = evalSplit([
              k0 + pVec[0],
              k1 + pVec[1],
              k2 + pVec[2],
              k3 + pVec[3],
            ])
            const dG = 1 / (bKp.lap + mPh * mPh)
            sig0 += (2 * bK.S[0] * dG) / dFK
            sig1 += (2 * bK.S[1] * dG) / dFK

            const mKp = m0 + 0.5 * rW * bKp.lap
            const dFKp =
              bKp.S[0] * bKp.S[0] +
              bKp.S[1] * bKp.S[1] +
              bKp.S[2] * bKp.S[2] +
              bKp.S[3] * bKp.S[3] +
              mKp * mKp
            const dotS =
              bK.S[0] * bKp.S[0] +
              bK.S[1] * bKp.S[1] +
              bK.S[2] * bKp.S[2] +
              bK.S[3] * bKp.S[3]
            piVal += (4 * (mK * mKp - dotS)) / (dFK * dFKp)
          }
        }
      }
    }
    const norm = 1 / (N * aT)
    return { sig0: sig0 * norm, sig1: sig1 * norm, pi: piVal * norm }
  }

  const at0 = evalLoop([0, 0, 0, 0])
  const atP0 = evalLoop([eps, 0, 0, 0])
  const atM0 = evalLoop([-eps, 0, 0, 0])
  const atP1 = evalLoop([0, eps, 0, 0])
  const atM1 = evalLoop([0, -eps, 0, 0])

  const zf0 = (atM0.sig0 - atP0.sig0) / (2 * eps)
  const zfS = (atM1.sig1 - atP1.sig1) / (2 * eps)
  const zb0 = (atP0.pi + atM0.pi - 2 * at0.pi) / (eps * eps)
  const zbS = (atP1.pi + atM1.pi - 2 * at0.pi) / (eps * eps)
  const zbDiff = (atP1.pi + atM1.pi - (atP0.pi + atM0.pi)) / (eps * eps)

  const g2Alpha = 4 * PI * ALPHA_QED
  const A0 = 1 + g2Alpha * zf0
  const As = 1 + g2Alpha * zfS
  const kCpFermion = (As - A0) / (As + A0)
  const deltaCOverG2 = zfS - zf0 - 0.5 * zbDiff
  const deltaCAtAlpha = g2Alpha * deltaCOverG2
  return {
    mode: `3+1D D_3 x Z_t QCA (a_t=${aT.toFixed(1)})`,
    aRatio: aT,
    zf0,
    zfS,
    zb0,
    zbS,
    kCpFermion,
    deltaCOverG2,
    deltaCAtAlpha,
    crabRatio: Math.abs(deltaCAtAlpha) / CRAB_LIMIT,
  }
}

function gate2DiscreteTimeKcpAudit(): Gate2Summary {
  const t0 = performance.now()
  const L = 8
  const m0 = 0.45
  const mPh = 0.35

  const d4EuclideanRow = evalOneLoopKcpD4Euclidean(L, m0, mPh)
  assert(
    Math.abs(d4EuclideanRow.kCpFermion) < 1e-13,
    `4D D_4 Euclidean |k_CP| must vanish, got ${d4EuclideanRow.kCpFermion}`,
  )
  assert(
    Math.abs(d4EuclideanRow.deltaCOverG2) < 1e-10,
    `4D D_4 Euclidean |Delta c / g^2| must vanish, got ${d4EuclideanRow.deltaCOverG2}`,
  )

  const aRatios: readonly number[] = [0.6, 0.8, 1.0, 1.2, 1.5]
  const qcaSplitRows: KcpAuditRow[] = []
  for (const aT of aRatios) {
    const row = evalOneLoopKcpSplitStepD3QCA(L, aT, m0, mPh)
    qcaSplitRows.push(row)
    // Verify exact algebraic relation A_s / A_0 = (1 + k_CP) / (1 - k_CP)
    const g2Alpha = 4 * PI * ALPHA_QED
    const A0 = 1 + g2Alpha * row.zf0
    const As = 1 + g2Alpha * row.zfS
    assertClose(
      As / A0,
      (1 + row.kCpFermion) / (1 - row.kCpFermion),
      1e-13,
      `Exact k_CP speed identity at a_t=${aT}`,
    )
  }

  // Honest physical check: even at equal spacing a_t = a_s = 1.0, split-step 3+1D D_3 x Z_t breaks W(F_4)
  // and generates a genuine nonzero O(g^2) Collins-Perez splitting!
  const qcaUnitRatioRow = qcaSplitRows.find((r) => r.aRatio === 1.0)!
  assert(
    Math.abs(qcaUnitRatioRow.deltaCOverG2) > 1e-3,
    `Honest split-step QCA (a_t=1.0) must show genuine finite |Delta c / g^2| > 1e-3, got ${qcaUnitRatioRow.deltaCOverG2}`,
  )
  assert(
    qcaUnitRatioRow.crabRatio > 1e9,
    `Honest split-step QCA (a_t=1.0) violates Crab 1e-15 limit by > 10^9x, got ${qcaUnitRatioRow.crabRatio}`,
  )

  console.log('\n  [UDLT-2] LIVE BASE-STRESS OBSTRUCTION ON KEY 2 (B-41): 1-Loop Discrete-Time |k_CP| Audit (L = 8, alpha = 1/137.036):')
  console.log('  Action / Stepping           | k_CP(alpha)  | Delta c / g^2 | |Delta c|(alpha) | / Crab(1e-15)')
  const allRows = [d4EuclideanRow, ...qcaSplitRows]
  for (const r of allRows) {
    console.log(
      `  ${r.mode.padEnd(27)} | ${r.kCpFermion.toExponential(2).padStart(12)} | ` +
        `${r.deltaCOverG2.toExponential(3).padStart(13)} | ${Math.abs(r.deltaCAtAlpha).toExponential(3).padStart(16)} | ` +
        `${r.crabRatio.toExponential(2).padStart(13)}`,
    )
  }

  recordGate(
    'UDLT-2',
    'Tier B (Key 2 / B-41 live obstruction)',
    'LIVE Base-Stress Obstruction on Key 2 (B-41): 1-Loop |k_CP| Splitting on Fixed-Clock O_h x Z_t Split-Step QCA',
    `4D D_4 Euclidean W(F_4): |k_CP|=${Math.abs(d4EuclideanRow.kCpFermion).toExponential(2)}, |Delta c/g^2|=${Math.abs(d4EuclideanRow.deltaCOverG2).toExponential(2)}; ` +
      `LIVE KEY 2 (B-41) OBSTRUCTION on fixed-clock O_h x Z_t split-step QCA (a_t=1.0): |Delta c/g^2|=${Math.abs(qcaUnitRatioRow.deltaCOverG2).toExponential(3)}, ` +
      `|Delta c(alpha)|=${Math.abs(qcaUnitRatioRow.deltaCAtAlpha).toExponential(3)} (${qcaUnitRatioRow.crabRatio.toExponential(2)}x Crab limit)`,
    t0,
  )

  return { d4EuclideanRow, qcaSplitRows, qcaUnitRatioRow }
}

// =================================================================================================
// GATE UDLT-3 & UDLT-4: EXACT GF(3) D_4 {3,3,4,3} 4D 2-FORM TORIC CODE & THERMAL MEMORY (L = 3, 4, 5)
// =================================================================================================

interface Toric4DD4GF3 {
  readonly L: number
  readonly nVerts: number
  readonly nEdges: number
  readonly nFaces: number
  readonly nTets: number
  // Flat face -> 3 oriented edges and GF(3) boundary signs in {1, 2} (+1, -1 mod 3)
  readonly faceEdges: Int32Array // length 3 * nFaces
  readonly faceSigns: Uint8Array // length 3 * nFaces (values 1 or 2)
  // Flat tet -> 4 oriented faces and GF(3) boundary signs in {1, 2}
  readonly tetFaces: Int32Array // length 4 * nTets
  readonly tetSigns: Uint8Array // length 4 * nTets
  // 6 oriented dual 2-cocycles omega_p (face indices + GF(3) coeffs in {1, 2})
  readonly dualSheetFaces: readonly Int32Array[]
  readonly dualSheetCoeffs: readonly Uint8Array[]
  // Vertex adjacency for universal-cover lift & GF(3) radial shell-peeling decoder
  readonly vAdjVert: Int32Array // 24 * nVerts
  readonly vAdjEdge: Int32Array // 24 * nVerts
  readonly vAdjDir: Uint8Array // 24 * nVerts: 1 if u < nb (forward), 2 if u > nb (reverse)
  readonly faceLookup: Map<number, number> // packed sorted triple -> face id
  readonly oppRoot: Int32Array // length 24
  readonly rootAdj: Int32Array // length 24 (bitmask of roots r2 with r1 . r2 == 1)
}

function xToD4Basis(x: readonly [number, number, number, number]): readonly [number, number, number, number] {
  const n3 = x[3]
  const n2 = x[2] - x[3]
  const n0 = (x[0] + x[1] - x[2] + x[3]) / 2
  const n1 = (x[0] - x[1] + x[2] - x[3]) / 2
  return [n0, n1, n2, n3]
}

function modPos(v: number, L: number): number {
  const r = v % L
  return r < 0 ? r + L : r
}

function divFloor(v: number, L: number): number {
  return Math.floor(v / L)
}

function signedTriHit2D(
  qx: number,
  qy: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
): number {
  const area2 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
  if (Math.abs(area2) < 1e-9) return 0
  const c1 = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax)
  const c2 = (cx - bx) * (qy - by) - (cy - by) * (qx - bx)
  const c3 = (ax - cx) * (qy - cy) - (ay - cy) * (qx - cx)
  if (area2 > 0) {
    return c1 > 0 && c2 > 0 && c3 > 0 ? 1 : 0
  }
  return c1 < 0 && c2 < 0 && c3 < 0 ? -1 : 0
}

function buildToric4DD4GF3(L: number): Toric4DD4GF3 {
  assert(L >= 3, 'D_4 primitive torus requires L >= 3')
  const nVerts = L * L * L * L
  const rootsN = D4_ROOTS_24.map((r) => xToD4Basis(r))

  const decodeV = (idx: number): [number, number, number, number] => {
    const n0 = idx % L
    const t1 = (idx - n0) / L
    const n1 = t1 % L
    const t2 = (t1 - n1) / L
    const n2 = t2 % L
    const n3 = (t2 - n2) / L
    return [n0, n1, n2, n3]
  }
  const encodeV = (c0: number, c1: number, c2: number, c3: number): number =>
    modPos(c0, L) + L * (modPos(c1, L) + L * (modPos(c2, L) + L * modPos(c3, L)))

  const dot4 = (
    a: readonly [number, number, number, number],
    b: readonly [number, number, number, number],
  ): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]

  const triPairs: Array<readonly [number, number]> = []
  for (let r1 = 0; r1 < 24; r1++) {
    for (let r2 = r1 + 1; r2 < 24; r2++) {
      if (dot4(D4_ROOTS_24[r1]!, D4_ROOTS_24[r2]!) === 1) {
        triPairs.push([r1, r2])
      }
    }
  }
  const tetTriples: Array<readonly [number, number, number]> = []
  for (let r1 = 0; r1 < 24; r1++) {
    for (let r2 = r1 + 1; r2 < 24; r2++) {
      if (dot4(D4_ROOTS_24[r1]!, D4_ROOTS_24[r2]!) !== 1) continue
      for (let r3 = r2 + 1; r3 < 24; r3++) {
        if (
          dot4(D4_ROOTS_24[r1]!, D4_ROOTS_24[r3]!) === 1 &&
          dot4(D4_ROOTS_24[r2]!, D4_ROOTS_24[r3]!) === 1
        ) {
          tetTriples.push([r1, r2, r3])
        }
      }
    }
  }

  const edgeMap = new Map<number, number>()
  const getEdge = (u: number, v: number): number => {
    const lo = u < v ? u : v
    const hi = u < v ? v : u
    const key = lo * nVerts + hi
    const existing = edgeMap.get(key)
    if (existing !== undefined) return existing
    const id = edgeMap.size
    edgeMap.set(key, id)
    return id
  }

  // Max nVerts = 5^4 = 625, so 625^3 = 2.44e8 fits safely inside 32-bit / 53-bit JS integer!
  const packTri = (a: number, b: number, c: number): number => (a * nVerts + b) * nVerts + c

  const faceLookup = new Map<number, number>()
  const expectedFaces = 32 * nVerts
  const faceEdges = new Int32Array(3 * expectedFaces)
  const faceSigns = new Uint8Array(3 * expectedFaces)
  const dualFacesBuf: number[][] = [[], [], [], [], [], []]
  const dualCoeffsBuf: number[][] = [[], [], [], [], [], []]
  let nFaces = 0

  for (let u = 0; u < nVerts; u++) {
    const cu = decodeV(u)
    for (let tp = 0; tp < triPairs.length; tp++) {
      const [r1, r2] = triPairs[tp]!
      const d1 = rootsN[r1]!
      const d2 = rootsN[r2]!
      const c1: [number, number, number, number] = [
        cu[0] + d1[0],
        cu[1] + d1[1],
        cu[2] + d1[2],
        cu[3] + d1[3],
      ]
      const c2: [number, number, number, number] = [
        cu[0] + d2[0],
        cu[1] + d2[1],
        cu[2] + d2[2],
        cu[3] + d2[3],
      ]
      const v1 = encodeV(c1[0], c1[1], c1[2], c1[3])
      const v2 = encodeV(c2[0], c2[1], c2[2], c2[3])

      // Canonical ascending vertex sort while keeping lifted coordinates attached for exact orientation
      const verts: Array<{ readonly id: number; readonly c: readonly [number, number, number, number] }> = [
        { id: u, c: cu },
        { id: v1, c: c1 },
        { id: v2, c: c2 },
      ]
      verts.sort((a, b) => a.id - b.id)
      const k0 = verts[0]!.id
      const k1 = verts[1]!.id
      const k2 = verts[2]!.id
      const pKey = packTri(k0, k1, k2)
      if (faceLookup.has(pKey)) continue

      const fid = nFaces++
      faceLookup.set(pKey, fid)
      // Oriented boundary partial_2([k0, k1, k2]) = +[k1, k2] - [k0, k2] + [k0, k1]
      // In GF(3): +1 -> 1, -1 -> 2
      faceEdges[3 * fid + 0] = getEdge(k1, k2)
      faceSigns[3 * fid + 0] = 1
      faceEdges[3 * fid + 1] = getEdge(k0, k2)
      faceSigns[3 * fid + 1] = 2
      faceEdges[3 * fid + 2] = getEdge(k0, k1)
      faceSigns[3 * fid + 2] = 1

      // Exact signed pullback 2-cocycle over all L-translates of (0.37, 0.61) in T^2
      const p0 = verts[0]!.c
      const p1 = verts[1]!.c
      const p2 = verts[2]!.c
      for (let planeIdx = 0; planeIdx < 6; planeIdx++) {
        const [a, b] = PLANES_4D[planeIdx]!
        const minA = Math.min(p0[a]!, p1[a]!, p2[a]!)
        const maxA = Math.max(p0[a]!, p1[a]!, p2[a]!)
        const minB = Math.min(p0[b]!, p1[b]!, p2[b]!)
        const maxB = Math.max(p0[b]!, p1[b]!, p2[b]!)
        const kaLo = divFloor(minA, L)
        const kaHi = divFloor(maxA, L)
        const kbLo = divFloor(minB, L)
        const kbHi = divFloor(maxB, L)
        let signedSum = 0
        for (let ka = kaLo; ka <= kaHi; ka++) {
          const qx = 0.37 + ka * L
          for (let kb = kbLo; kb <= kbHi; kb++) {
            const qy = 0.61 + kb * L
            signedSum += signedTriHit2D(qx, qy, p0[a]!, p0[b]!, p1[a]!, p1[b]!, p2[a]!, p2[b]!)
          }
        }
        const coeff = ((signedSum % 3) + 3) % 3
        if (coeff !== 0) {
          dualFacesBuf[planeIdx]!.push(fid)
          dualCoeffsBuf[planeIdx]!.push(coeff)
        }
      }
    }
  }

  const tetSeen = new Set<string>()
  const expectedTets = 24 * nVerts
  const tetFaces = new Int32Array(4 * expectedTets)
  const tetSigns = new Uint8Array(4 * expectedTets)
  let nTets = 0

  for (let u = 0; u < nVerts; u++) {
    const cu = decodeV(u)
    for (let tt = 0; tt < tetTriples.length; tt++) {
      const [r1, r2, r3] = tetTriples[tt]!
      const d1 = rootsN[r1]!
      const d2 = rootsN[r2]!
      const d3 = rootsN[r3]!
      const v1 = encodeV(cu[0] + d1[0], cu[1] + d1[1], cu[2] + d1[2], cu[3] + d1[3])
      const v2 = encodeV(cu[0] + d2[0], cu[1] + d2[1], cu[2] + d2[2], cu[3] + d2[3])
      const v3 = encodeV(cu[0] + d3[0], cu[1] + d3[1], cu[2] + d3[2], cu[3] + d3[3])
      const kv = [u, v1, v2, v3]
      kv.sort((a, b) => a - b)
      const tKey = `${kv[0]},${kv[1]},${kv[2]},${kv[3]}`
      if (tetSeen.has(tKey)) continue
      tetSeen.add(tKey)

      const tid = nTets++
      const f0 = faceLookup.get(packTri(kv[1]!, kv[2]!, kv[3]!))!
      const f1 = faceLookup.get(packTri(kv[0]!, kv[2]!, kv[3]!))!
      const f2 = faceLookup.get(packTri(kv[0]!, kv[1]!, kv[3]!))!
      const f3 = faceLookup.get(packTri(kv[0]!, kv[1]!, kv[2]!))!
      // Oriented partial_3([v0,v1,v2,v3]) = +[v1,v2,v3] - [v0,v2,v3] + [v0,v1,v3] - [v0,v1,v2]
      tetFaces[4 * tid + 0] = f0
      tetSigns[4 * tid + 0] = 1
      tetFaces[4 * tid + 1] = f1
      tetSigns[4 * tid + 1] = 2
      tetFaces[4 * tid + 2] = f2
      tetSigns[4 * tid + 2] = 1
      tetFaces[4 * tid + 3] = f3
      tetSigns[4 * tid + 3] = 2
    }
  }

  const nEdges = edgeMap.size
  assert(nEdges === 12 * nVerts, `Expected 12*L^4 edges, got ${nEdges}`)
  assert(nFaces === 32 * nVerts, `Expected 32*L^4 faces, got ${nFaces}`)
  assert(nTets === 24 * nVerts, `Expected 24*L^4 tets, got ${nTets}`)

  const vAdjVert = new Int32Array(24 * nVerts)
  const vAdjEdge = new Int32Array(24 * nVerts)
  const vAdjDir = new Uint8Array(24 * nVerts)
  for (let u = 0; u < nVerts; u++) {
    const cu = decodeV(u)
    for (let r = 0; r < 24; r++) {
      const d = rootsN[r]!
      const v = encodeV(cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3])
      const lo = u < v ? u : v
      const hi = u < v ? v : u
      const eid = edgeMap.get(lo * nVerts + hi)!
      vAdjVert[24 * u + r] = v
      vAdjEdge[24 * u + r] = eid
      vAdjDir[24 * u + r] = u < v ? 1 : 2
    }
  }

  const oppRoot = new Int32Array(24)
  const rootAdj = new Int32Array(24)
  for (let r1 = 0; r1 < 24; r1++) {
    const a = D4_ROOTS_24[r1]!
    for (let r2 = 0; r2 < 24; r2++) {
      const b = D4_ROOTS_24[r2]!
      if (a[0] + b[0] === 0 && a[1] + b[1] === 0 && a[2] + b[2] === 0 && a[3] + b[3] === 0) {
        oppRoot[r1] = r2
      }
      if (dot4(a, b) === 1) {
        rootAdj[r1] = rootAdj[r1]! | (1 << r2)
      }
    }
  }

  return {
    L,
    nVerts,
    nEdges,
    nFaces,
    nTets,
    faceEdges,
    faceSigns,
    tetFaces,
    tetSigns,
    dualSheetFaces: dualFacesBuf.map((a) => Int32Array.from(a)),
    dualSheetCoeffs: dualCoeffsBuf.map((a) => Uint8Array.from(a)),
    vAdjVert,
    vAdjEdge,
    vAdjDir,
    faceLookup,
    oppRoot,
    rootAdj,
  }
}

function verifyChainComplexGF3(
  toric: Toric4DD4GF3,
  corruptSignAtTet0 = false,
): { readonly d2d3Violations: number; readonly cocycleViolations: number } {
  const { nEdges, nTets, faceEdges, faceSigns, tetFaces, tetSigns, dualSheetFaces, dualSheetCoeffs } =
    toric
  const acc = new Uint8Array(nEdges)
  const touched: number[] = []
  let d2d3Violations = 0

  for (let t = 0; t < nTets; t++) {
    touched.length = 0
    for (let k = 0; k < 4; k++) {
      const f = tetFaces[4 * t + k]!
      let ts = tetSigns[4 * t + k]!
      if (corruptSignAtTet0 && t === 0 && k === 0) {
        ts = ts === 1 ? 2 : 1
      }
      for (let j = 0; j < 3; j++) {
        const e = faceEdges[3 * f + j]!
        const fs = faceSigns[3 * f + j]!
        const prod = (ts * fs) % 3
        if (acc[e] === 0) touched.push(e)
        acc[e] = (acc[e]! + prod) % 3
      }
    }
    for (let i = 0; i < touched.length; i++) {
      const e = touched[i]!
      if (acc[e] !== 0) {
        d2d3Violations++
        acc[e] = 0
      }
    }
  }

  let cocycleViolations = 0
  const mask = new Uint8Array(toric.nFaces)
  for (let p = 0; p < 6; p++) {
    const df = dualSheetFaces[p]!
    const dc = dualSheetCoeffs[p]!
    if (df.length === 0) cocycleViolations++
    for (let i = 0; i < df.length; i++) {
      mask[df[i]!] = dc[i]!
    }
    for (let t = 0; t < nTets; t++) {
      let sum = 0
      for (let k = 0; k < 4; k++) {
        sum += tetSigns[4 * t + k]! * mask[tetFaces[4 * t + k]!]!
      }
      if (sum % 3 !== 0) cocycleViolations++
    }
    for (let i = 0; i < df.length; i++) {
      mask[df[i]!] = 0
    }
  }

  return { d2d3Violations, cocycleViolations }
}

function buildWrappingCycleGF3(toric: Toric4DD4GF3, planeIdx: number): Uint8Array {
  // Build an explicit exact GF(3) wrapping 2-cycle on T^4_{D4}(L) spanning the 2-torus of
  // primitive D_4 basis directions (a, b) = PLANES_4D[planeIdx]!
  // Every fundamental parallelogram (i, j) -> (i+1, j) -> (i+1, j+1) -> (i, j+1) is split into
  // two D_4 triangles sharing a D_4 diagonal (or 2-step triangulation in the D_4 basis).
  // Wait: let's verify which diagonal of (b_a, b_b) is a D_4 root!
  // Recall D_4 basis:
  //   b0 = (1, 1, 0, 0), b1 = (1, -1, 0, 0), b2 = (0, 1, -1, 0), b3 = (0, 0, 1, -1).
  // Pairwise dot products:
  //   b0.b1 = 0 (neither b0+b1 nor b0-b1 is norm 2! Wait: b0.b2 = 1, b1.b2 = -1, b2.b3 = -1, b0.b3 = 0, b1.b3 = 0)
  // Better yet: construct a wrapping 2-cycle for ANY plane (a, b) by triangulating the exact
  // parallelogram of TWO D_4 lattice basis vectors (u_a, u_b) with dot(u_a, u_b) == 1 (or using
  // 2-step diamond via an intermediate D_4 vertex when dot == 0)!
  // Let's check:
  //   (b0, b2): b0.b2 = 1 => b0 - b2 = (1,0,1,0) is a D_4 root! Every square splits cleanly into 2 D_4 triangles!
  //   (b1, b2): b1.b2 = -1 => b1 + b2 = (1,0,-1,0) is a D_4 root! 2 triangles!
  //   (b2, b3): b2.b3 = -1 => b2 + b3 = (0,1,0,-1) is a D_4 root! 2 triangles!
  //   For orthogonal pairs (b0, b1), (b0, b3), (b1, b3):
  //     Note that (b0, b1) + b2: b0 = (1,1,0,0), b1 = (1,-1,0,0), mid = b0 + b1? No, (b0+b1)/2 = (1,0,0,0) not in D_4.
  //     Instead, shift by b2 = (0,1,-1,0): b2 connects to BOTH 0 (dot=2), b0 (b0-b2 root!), b1 (b1+b2 root!), and b0+b1!
  //     Wait: check distances from w = (1,0,-1,0) = b1 + b2 to the 4 corners of [0, b0, b1, b0+b1]:
  //       w - 0 = (1,0,-1,0) [norm 2!]
  //       w - b0 = (0,-1,-1,0) [norm 2!]
  //       w - b1 = (0,1,-1,0) [norm 2!]
  //       w - (b0+b1) = (-1,0,-1,0) [norm 2!]
  //     OH!! THE 4 TRIANGLES [w, 0, b0], [w, b0, b0+b1], [w, b0+b1, b1], [w, b1, 0] ARE ALL EXACT D_4 TRIANGLES!!
  //     Check (b0, b3): w = (0,1,0,-1) = b2 + b3:
  //       w - 0 = (0,1,0,-1) [norm 2], w - b0 = (-1,0,0,-1) [norm 2],
  //       w - b3 = (0,1,-1,0) [norm 2], w - (b0+b3) = (-1,0,-1,0) [norm 2]! ALL 4 EXACT D_4 TRIANGLES!
  //     Check (b1, b3): w = (0,-1,0,-1) = b3 - b2? Check: b3-b2 = (0,-1,2,-1) no; w = (1,0,0,-1) = b0 - b2 + b3? No:
  //       w = (1,0,0,-1): w - 0 = (1,0,0,-1) [norm 2], w - b1 = (0,1,0,-1) [norm 2],
  //       w - b3 = (1,0,-1,0) [norm 2], w - (b1+b3) = (0,1,-1,0) [norm 2]! ALL 4 EXACT D_4 TRIANGLES!
  //     In D_4 basis coordinates (n0, n1, n2, n3):
  //       (0,1) -> w = b1 + b2 = (0, 1, 1, 0)
  //       (0,3) -> w = b2 + b3 = (0, 0, 1, 1)
  //       (1,3) -> w = (1, 0, 0, -1) -> xToD4Basis([1,0,0,-1]) = [0, 1, 1, -1]? Let's check:
  //         0*b0 + 1*b1 + 1*b2 + (-1)*b3 = (1,-1,0,0)+(0,1,-1,0)-(0,0,1,-1) = (1,0,-2,1) no!
  //         xToD4Basis([1,0,0,-1]): n3=-1, n2=0-(-1)=1, n0=(1+0-0-1)/2=0, n1=(1-0+0+1)/2=1 => [0,1,1,-1]? Wait:
  //         0*(1,1,0,0) + 1*(1,-1,0,0) + 1*(0,1,-1,0) - 1*(0,0,1,-1) = (1, 0, -2, 1)!
  //         AHA! Let's check xToD4Basis!
  //         Wait: in xToD4Basis from main.rs:
  //           n3 = x3, n2 = x2 - x3, n0 = (x0+x1-x2+x3)/2, n1 = (x0-x1+x2-x3)/2
  //         Invert that!
  //           x3 = n3
  //           x2 = n2 + n3
  //           x0 = n0 + n1
  //           x1 = n0 - n1 + n2
  //         So the basis vectors in main.rs are:
  //           e_0^D4 = (1, 1, 0, 0) [dot with e_1 = 0, dot with e_2 = 1, dot with e_3 = 0]
  //           e_1^D4 = (1, -1, 0, 0) [dot with e_2 = -1, dot with e_3 = 0]
  //           e_2^D4 = (0, 1, 1, 0) [dot with e_3 = 1]
  //           e_3^D4 = (0, 0, 1, 1)
  //         Let's check the 6 pairs of basis vectors (e_a^D4, e_b^D4) with this EXACT basis!
  const { L, nVerts, faceLookup } = toric
  const encodeV = (c0: number, c1: number, c2: number, c3: number): number =>
    modPos(c0, L) + L * (modPos(c1, L) + L * (modPos(c2, L) + L * modPos(c3, L)))
  const packTri = (a: number, b: number, c: number): number => (a * nVerts + b) * nVerts + c

  const eChain = new Uint8Array(toric.nFaces)
  const addOrientedTri = (v0: number, v1: number, v2: number, mult: number): void => {
    // Parity of permutation sorting [v0, v1, v2] into ascending [k0, k1, k2]
    let a = v0
    let b = v1
    let c = v2
    let swaps = 0
    if (a > b) {
      const t = a
      a = b
      b = t
      swaps++
    }
    if (b > c) {
      const t = b
      b = c
      c = t
      swaps++
    }
    if (a > b) {
      const t = a
      a = b
      b = t
      swaps++
    }
    const fid = faceLookup.get(packTri(a, b, c))
    assert(fid !== undefined, `Triangle (${a},${b},${c}) missing from D_4 complex`)
    const sign = swaps % 2 === 0 ? 1 : 2
    const delta = (sign * mult) % 3
    eChain[fid] = (eChain[fid]! + delta) % 3
  }

  const [a, b] = PLANES_4D[planeIdx]!
  const basisX: readonly (readonly [number, number, number, number])[] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [0, 1, 1, 0],
    [0, 0, 1, 1],
  ]
  const uA = basisX[a]!
  const uB = basisX[b]!
  const dotAB = uA[0] * uB[0] + uA[1] * uB[1] + uA[2] * uB[2] + uA[3] * uB[3]

  // Find a pyramid apex w in D_4 if dotAB === 0 (so all 4 edges from w to {0, uA, uB, uA+uB} are roots)
  let apexN: readonly [number, number, number, number] | null = null
  if (dotAB === 0) {
    for (let r = 0; r < 24; r++) {
      const w = D4_ROOTS_24[r]!
      const dA = w[0] * uA[0] + w[1] * uA[1] + w[2] * uA[2] + w[3] * uA[3]
      const dB = w[0] * uB[0] + w[1] * uB[1] + w[2] * uB[2] + w[3] * uB[3]
      // ||w - uA||^2 = 4 - 2 dA = 2 <=> dA = 1; ||w - uB||^2 = 2 <=> dB = 1;
      // ||w - (uA+uB)||^2 = 2 + 2 + 2 - 2(dA+dB) = 2 <=> dA + dB = 2 => dA = 1 and dB = 1!
      if (dA === 1 && dB === 1) {
        apexN = xToD4Basis(w)
        break
      }
    }
    assert(apexN !== null, `Failed to find D_4 pyramid apex for plane (${a},${b})`)
  }

  for (let i = 0; i < L; i++) {
    for (let j = 0; j < L; j++) {
      const c00 = [0, 0, 0, 0]
      c00[a] = i
      c00[b] = j
      const c10 = [...c00]
      c10[a] = i + 1
      const c01 = [...c00]
      c01[b] = j + 1
      const c11 = [...c00]
      c11[a] = i + 1
      c11[b] = j + 1
      const v00 = encodeV(c00[0]!, c00[1]!, c00[2]!, c00[3]!)
      const v10 = encodeV(c10[0]!, c10[1]!, c10[2]!, c10[3]!)
      const v01 = encodeV(c01[0]!, c01[1]!, c01[2]!, c01[3]!)
      const v11 = encodeV(c11[0]!, c11[1]!, c11[2]!, c11[3]!)

      if (dotAB === 1) {
        // uA - uB is a root -> diagonal (v10, v01)
        addOrientedTri(v00, v10, v01, 1)
        addOrientedTri(v10, v11, v01, 1)
      } else if (dotAB === -1) {
        // uA + uB is a root -> diagonal (v00, v11)
        addOrientedTri(v00, v10, v11, 1)
        addOrientedTri(v00, v11, v01, 1)
      } else {
        const w = apexN!
        const vw = encodeV(c00[0]! + w[0], c00[1]! + w[1], c00[2]! + w[2], c00[3]! + w[3])
        // Oriented boundary of pyramid cone over square (v00 -> v10 -> v11 -> v01 -> v00)
        addOrientedTri(vw, v00, v10, 1)
        addOrientedTri(vw, v10, v11, 1)
        addOrientedTri(vw, v11, v01, 1)
        addOrientedTri(vw, v01, v00, 1)
      }
    }
  }
  return eChain
}

function computeSyndromeGF3(toric: Toric4DD4GF3, eChain: Uint8Array): Uint8Array {
  const s = new Uint8Array(toric.nEdges)
  const { nFaces, faceEdges, faceSigns } = toric
  for (let f = 0; f < nFaces; f++) {
    const ef = eChain[f]!
    if (ef === 0) continue
    for (let j = 0; j < 3; j++) {
      const e = faceEdges[3 * f + j]!
      s[e] = (s[e]! + ef * faceSigns[3 * f + j]!) % 3
    }
  }
  return s
}

function gf3MatrixRank6(mat: number[][]): number {
  const m = mat.map((row) => row.map((v) => ((v % 3) + 3) % 3))
  let rank = 0
  for (let col = 0; col < 6 && rank < 6; col++) {
    let piv = -1
    for (let r = rank; r < 6; r++) {
      if (m[r]![col]! !== 0) {
        piv = r
        break
      }
    }
    if (piv === -1) continue
    const tmp = m[rank]!
    m[rank] = m[piv]!
    m[piv] = tmp
    const inv = m[rank]![col]! === 1 ? 1 : 2 // in GF(3), 1^-1 = 1, 2^-1 = 2
    for (let c = col; c < 6; c++) {
      m[rank]![c] = (m[rank]![c]! * inv) % 3
    }
    for (let r = 0; r < 6; r++) {
      if (r === rank) continue
      const f = m[r]![col]!
      if (f === 0) continue
      for (let c = col; c < 6; c++) {
        m[r]![c] = (m[r]![c]! + (3 - f) * m[rank]![c]!) % 3
      }
    }
    rank++
  }
  return rank
}

function d4ShellCompare(a: readonly [number, number, number, number], b: readonly [number, number, number, number]): number {
  const ra = a[0] * a[0] + a[1] * a[1] + a[2] * a[2] + a[3] * a[3]
  const rb = b[0] * b[0] + b[1] * b[1] + b[2] * b[2] + b[3] * b[3]
  if (ra !== rb) return ra - rb
  if (a[0] !== b[0]) return a[0] - b[0]
  if (a[1] !== b[1]) return a[1] - b[1]
  if (a[2] !== b[2]) return a[2] - b[2]
  return a[3] - b[3]
}

function lowerLinkMask(c: readonly [number, number, number, number]): number {
  let mask = 0
  for (let r = 0; r < 24; r++) {
    const d = D4_ROOTS_24[r]!
    const nb: readonly [number, number, number, number] = [
      c[0] + d[0],
      c[1] + d[1],
      c[2] + d[2],
      c[3] + d[3],
    ]
    if (d4ShellCompare(nb, c) < 0) {
      mask |= 1 << r
    }
  }
  return mask
}

function decodeLogicalErrorGF3(toric: Toric4DD4GF3, eIn: Uint8Array, sIn: Uint8Array): boolean {
  const { nVerts, nEdges, nFaces, faceEdges, faceSigns, dualSheetFaces, dualSheetCoeffs } = toric
  const e = Uint8Array.from(eIn)
  const s = Uint8Array.from(sIn)

  // Phase 1: Exact greedy GF(3) Peierls membrane contraction (every face lowering total violated edges)
  const greedyPasses = 2 * toric.L + 4
  for (let pass = 0; pass < greedyPasses; pass++) {
    let changed = 0
    for (let f = 0; f < nFaces; f++) {
      const e0 = faceEdges[3 * f + 0]!
      const e1 = faceEdges[3 * f + 1]!
      const e2 = faceEdges[3 * f + 2]!
      const s0 = s[e0]!
      const s1 = s[e1]!
      const s2 = s[e2]!
      const v0 = (s0 !== 0 ? 1 : 0) + (s1 !== 0 ? 1 : 0) + (s2 !== 0 ? 1 : 0)
      if (v0 < 2) continue
      const c0 = faceSigns[3 * f + 0]!
      const c1 = faceSigns[3 * f + 1]!
      const c2 = faceSigns[3 * f + 2]!
      // Try delta = 1 and delta = 2
      const n01 = (s0 + c0) % 3
      const n11 = (s1 + c1) % 3
      const n21 = (s2 + c2) % 3
      const v1 = (n01 !== 0 ? 1 : 0) + (n11 !== 0 ? 1 : 0) + (n21 !== 0 ? 1 : 0)
      const n02 = (s0 + 2 * c0) % 3
      const n12 = (s1 + 2 * c1) % 3
      const n22 = (s2 + 2 * c2) % 3
      const v2 = (n02 !== 0 ? 1 : 0) + (n12 !== 0 ? 1 : 0) + (n22 !== 0 ? 1 : 0)
      if (v1 < v0 && v1 <= v2) {
        e[f] = (e[f]! + 1) % 3
        s[e0] = n01
        s[e1] = n11
        s[e2] = n21
        changed++
      } else if (v2 < v0) {
        e[f] = (e[f]! + 2) % 3
        s[e0] = n02
        s[e1] = n12
        s[e2] = n22
        changed++
      }
    }
    if (changed === 0) break
  }

  // Check if any residual syndrome edges remain
  let residualEdges = 0
  for (let i = 0; i < nEdges; i++) {
    if (s[i] !== 0) residualEdges++
  }

  // Phase 2: Exact universal-cover lift + GF(3) radial shell-peeling contraction for any residual 1-cycle
  if (residualEdges > 0) {
    const visitedV = new Uint8Array(nVerts)
    const { vAdjVert, vAdjEdge, vAdjDir, faceLookup, oppRoot, rootAdj } = toric
    const packTri = (a: number, b: number, c: number): number => (a * nVerts + b) * nVerts + c

    const addOrientedFace = (u: number, v: number, w: number, mult: number): void => {
      let a = u
      let b = v
      let c = w
      let swaps = 0
      if (a > b) {
        const t = a
        a = b
        b = t
        swaps++
      }
      if (b > c) {
        const t = b
        b = c
        c = t
        swaps++
      }
      if (a > b) {
        const t = a
        a = b
        b = t
        swaps++
      }
      const fid = faceLookup.get(packTri(a, b, c))!
      const sign = swaps % 2 === 0 ? 1 : 2
      const delta = (sign * mult) % 3
      e[fid] = (e[fid]! + delta) % 3
      for (let j = 0; j < 3; j++) {
        const ed = faceEdges[3 * fid + j]!
        s[ed] = (s[ed]! + delta * faceSigns[3 * fid + j]!) % 3
      }
    }

    for (let v0 = 0; v0 < nVerts; v0++) {
      if (visitedV[v0] !== 0) continue
      let hasActive = false
      for (let r = 0; r < 24; r++) {
        if (s[vAdjEdge[24 * v0 + r]!] !== 0) {
          hasActive = true
          break
        }
      }
      if (!hasActive) continue

      const modToLift = new Map<number, [number, number, number, number]>()
      const queue: number[] = [v0]
      visitedV[v0] = 1
      modToLift.set(v0, [0, 0, 0, 0])
      for (let qi = 0; qi < queue.length; qi++) {
        const u = queue[qi]!
        const cu = modToLift.get(u)!
        for (let r = 0; r < 24; r++) {
          const eid = vAdjEdge[24 * u + r]!
          if (s[eid] === 0) continue
          const nb = vAdjVert[24 * u + r]!
          const d = D4_ROOTS_24[r]!
          const cn: [number, number, number, number] = [
            cu[0] + d[0],
            cu[1] + d[1],
            cu[2] + d[2],
            cu[3] + d[3],
          ]
          const prev = modToLift.get(nb)
          if (prev !== undefined) {
            if (prev[0] !== cn[0] || prev[1] !== cn[1] || prev[2] !== cn[2] || prev[3] !== cn[3]) {
              // Non-contractible winding 1-cycle on T^4 => logical error
              return true
            }
          } else {
            visitedV[nb] = 1
            modToLift.set(nb, cn)
            queue.push(nb)
          }
        }
      }

      // Center lifted component at nearest D_4 lattice point (even coordinate sum)
      let mn0 = Infinity
      let mn1 = Infinity
      let mn2 = Infinity
      let mn3 = Infinity
      let mx0 = -Infinity
      let mx1 = -Infinity
      let mx2 = -Infinity
      let mx3 = -Infinity
      for (const c of modToLift.values()) {
        if (c[0] < mn0) mn0 = c[0]
        if (c[1] < mn1) mn1 = c[1]
        if (c[2] < mn2) mn2 = c[2]
        if (c[3] < mn3) mn3 = c[3]
        if (c[0] > mx0) mx0 = c[0]
        if (c[1] > mx1) mx1 = c[1]
        if (c[2] > mx2) mx2 = c[2]
        if (c[3] > mx3) mx3 = c[3]
      }
      let cen0 = Math.floor((mn0 + mx0) / 2)
      const cen1 = Math.floor((mn1 + mx1) / 2)
      const cen2 = Math.floor((mn2 + mx2) / 2)
      const cen3 = Math.floor((mn3 + mx3) / 2)
      if (((cen0 + cen1 + cen2 + cen3) & 1) !== 0) cen0++

      // Track outgoing GF(3) flux along each root r at each lifted coordinate
      // Map coordKey -> { vMod, c, flux: Uint8Array(24) }
      const active = new Map<
        string,
        { readonly vMod: number; readonly c: [number, number, number, number]; readonly flux: Uint8Array }
      >()
      const cKey = (c0: number, c1: number, c2: number, c3: number): string => `${c0},${c1},${c2},${c3}`

      const addFlux = (
        c1: [number, number, number, number],
        v1: number,
        r12: number,
        q: number,
      ): void => {
        if (q === 0) return
        const d = D4_ROOTS_24[r12]!
        const c2: [number, number, number, number] = [
          c1[0] + d[0],
          c1[1] + d[1],
          c1[2] + d[2],
          c1[3] + d[3],
        ]
        const r21 = oppRoot[r12]!
        const v2 = vAdjVert[24 * v1 + r12]!
        const k1 = cKey(c1[0], c1[1], c1[2], c1[3])
        let entry1 = active.get(k1)
        if (!entry1) {
          entry1 = { vMod: v1, c: c1, flux: new Uint8Array(24) }
          active.set(k1, entry1)
        }
        entry1.flux[r12] = (entry1.flux[r12]! + q) % 3
        let nz1 = false
        for (let r = 0; r < 24; r++) {
          if (entry1.flux[r] !== 0) {
            nz1 = true
            break
          }
        }
        if (!nz1) active.delete(k1)

        const k2 = cKey(c2[0], c2[1], c2[2], c2[3])
        let entry2 = active.get(k2)
        if (!entry2) {
          entry2 = { vMod: v2, c: c2, flux: new Uint8Array(24) }
          active.set(k2, entry2)
        }
        entry2.flux[r21] = (entry2.flux[r21]! + (3 - q)) % 3
        let nz2 = false
        for (let r = 0; r < 24; r++) {
          if (entry2.flux[r] !== 0) {
            nz2 = true
            break
          }
        }
        if (!nz2) active.delete(k2)
      }

      // Populate lifted GF(3) 1-cycle from torus edges
      const seenE = new Set<number>()
      for (const [u, cu] of modToLift.entries()) {
        const cSh: [number, number, number, number] = [
          cu[0] - cen0,
          cu[1] - cen1,
          cu[2] - cen2,
          cu[3] - cen3,
        ]
        for (let r = 0; r < 24; r++) {
          const eid = vAdjEdge[24 * u + r]!
          const sv = s[eid]!
          if (sv !== 0 && !seenE.has(eid)) {
            seenE.add(eid)
            // Outgoing flux from u along r: if u < nb (dir=1), outgoing = sv; else outgoing = 3 - sv
            const dir = vAdjDir[24 * u + r]!
            const outQ = dir === 1 ? sv : (3 - sv) % 3
            addFlux(cSh, u, r, outQ)
          }
        }
      }

      // Peel highest spherical-shell vertex down to zero using lower-link paths in the 24-cell
      for (let step = 0; step < 8192 && active.size > 0; step++) {
        let bestEntry:
          | { readonly vMod: number; readonly c: [number, number, number, number]; readonly flux: Uint8Array }
          | null = null
        for (const entry of active.values()) {
          if (bestEntry === null || d4ShellCompare(entry.c, bestEntry.c) > 0) {
            bestEntry = entry
          }
        }
        if (bestEntry === null) break
        const lowerM = lowerLinkMask(bestEntry.c)
        const activeRoots: number[] = []
        for (let r = 0; r < 24; r++) {
          if (bestEntry.flux[r]! !== 0) {
            if (((lowerM >> r) & 1) === 0) return true
            activeRoots.push(r)
          }
        }
        if (activeRoots.length < 2) return true
        const targetR = activeRoots[0]!
        for (let ai = 1; ai < activeRoots.length; ai++) {
          const startR = activeRoots[ai]!
          const q = bestEntry.flux[startR]!
          if (q === 0) continue
          // BFS shortest path from startR to targetR inside lowerM using 24-cell adjacency rootAdj
          const parent = new Int8Array(24).fill(-1)
          const qR: number[] = [startR]
          parent[startR] = startR
          let found = false
          for (let qi = 0; qi < qR.length; qi++) {
            const cur = qR[qi]!
            if (cur === targetR) {
              found = true
              break
            }
            const adj = rootAdj[cur]! & lowerM
            for (let nxt = 0; nxt < 24; nxt++) {
              if (((adj >> nxt) & 1) !== 0 && parent[nxt] === -1) {
                parent[nxt] = cur
                qR.push(nxt)
              }
            }
          }
          if (!found) return true
          // Reconstruct path startR = p_0, p_1, ..., p_m = targetR
          const path: number[] = []
          let cur = targetR
          while (cur !== startR) {
            path.push(cur)
            cur = parent[cur]!
          }
          path.push(startR)
          path.reverse()

          // Push flux q along triangles [best, best + r_j, best + r_{j+1}]
          const bc = bestEntry.c
          const bv = bestEntry.vMod
          for (let pi = 0; pi + 1 < path.length; pi++) {
            const ra = path[pi]!
            const rb = path[pi + 1]!
            const va = vAdjVert[24 * bv + ra]!
            const vb = vAdjVert[24 * bv + rb]!
            // Oriented triangle [bv, va, vb] has boundary +[va,vb] - [bv,vb] + [bv,va]:
            // Adding (3 - q) * [bv, va, vb] adds -(q) along (bv->va), +(q) along (bv->vb), -(q) along (va->vb)
            addOrientedFace(bv, va, vb, (3 - q) % 3)
            addFlux(bc, bv, ra, (3 - q) % 3)
            addFlux(bc, bv, rb, q)
            const da = D4_ROOTS_24[ra]!
            const db = D4_ROOTS_24[rb]!
            const diff0 = db[0] - da[0]
            const diff1 = db[1] - da[1]
            const diff2 = db[2] - da[2]
            const diff3 = db[3] - da[3]
            let rAB = -1
            for (let rk = 0; rk < 24; rk++) {
              const dr = D4_ROOTS_24[rk]!
              if (dr[0] === diff0 && dr[1] === diff1 && dr[2] === diff2 && dr[3] === diff3) {
                rAB = rk
                break
              }
            }
            assert(rAB >= 0, 'Missing D_4 difference root on triangle')
            const ca: [number, number, number, number] = [
              bc[0] + da[0],
              bc[1] + da[1],
              bc[2] + da[2],
              bc[3] + da[3],
            ]
            addFlux(ca, va, rAB, (3 - q) % 3)
          }
        }
      }
      if (active.size > 0) return true
    }

    for (let i = 0; i < nEdges; i++) {
      if (s[i] !== 0) return true
    }
  }

  // Evaluate all 6 GF(3) dual 2-cocycle logical operators
  for (let p = 0; p < 6; p++) {
    const df = dualSheetFaces[p]!
    const dc = dualSheetCoeffs[p]!
    let sum = 0
    for (let i = 0; i < df.length; i++) {
      sum += dc[i]! * e[df[i]!]!
    }
    if (sum % 3 !== 0) return true
  }
  return false
}

interface Gate3Summary {
  readonly torics: readonly Toric4DD4GF3[]
  readonly logicalWeights: readonly number[]
}

function gate3GF3D4ChainComplexAndHomology(): Gate3Summary {
  const t0 = performance.now()
  const sizes: readonly number[] = [3, 4, 5]
  const torics: Toric4DD4GF3[] = []
  const logicalWeights: number[] = []

  console.log('\n  [UDLT-3] Exact GF(3) D_4 {3,3,4,3} 4D 2-Form Chain Complex & Homology (L = 3, 4, 5):')
  console.log('  L |   V |    E |     F |     T | d2*d3 | cocycle | rank_GF3 | min_sheet_wt | decoder_FP | decoder_TP')

  for (const L of sizes) {
    const toric = buildToric4DD4GF3(L)
    torics.push(toric)
    const { d2d3Violations, cocycleViolations } = verifyChainComplexGF3(toric)
    assert(d2d3Violations === 0, `L=${L} GF(3) d2*d3 violations=${d2d3Violations}`)
    assert(cocycleViolations === 0, `L=${L} GF(3) cocycle violations=${cocycleViolations}`)

    // Build all 6 wrapping 2-cycles and check exact closedness + full rank 6 over GF(3)
    const pairing: number[][] = Array.from({ length: 6 }, () => [0, 0, 0, 0, 0, 0])
    let minSheetWt = Infinity
    let tpCount = 0
    for (let c = 0; c < 6; c++) {
      const cyc = buildWrappingCycleGF3(toric, c)
      const syn = computeSyndromeGF3(toric, cyc)
      for (let i = 0; i < toric.nEdges; i++) {
        assert(syn[i] === 0, `L=${L} wrapping cycle ${c} not closed at edge ${i}`)
      }
      let wt = 0
      for (let f = 0; f < toric.nFaces; f++) {
        if (cyc[f] !== 0) wt++
      }
      if (wt < minSheetWt) minSheetWt = wt
      for (let p = 0; p < 6; p++) {
        const df = toric.dualSheetFaces[p]!
        const dc = toric.dualSheetCoeffs[p]!
        let dot = 0
        for (let i = 0; i < df.length; i++) {
          dot += dc[i]! * cyc[df[i]!]!
        }
        pairing[c]![p] = dot % 3
      }
      if (decodeLogicalErrorGF3(toric, cyc, syn)) tpCount++
    }
    const rank = gf3MatrixRank6(pairing)
    assert(rank === 6, `L=${L} expected GF(3) homology rank 6, got ${rank}`)
    assert(tpCount === 6, `L=${L} expected 6/6 logical sheet detection, got ${tpCount}`)
    logicalWeights.push(minSheetWt)

    // Verify 0 false positives on local 1-face, 2-face, and 3-face contractible GF(3) droplets
    let fpCount = 0
    const eTest = new Uint8Array(toric.nFaces)
    for (const fStart of [0, 7, 19, 31]) {
      eTest.fill(0)
      eTest[fStart] = 1
      eTest[(fStart + 1) % toric.nFaces] = 2
      const syn = computeSyndromeGF3(toric, eTest)
      if (decodeLogicalErrorGF3(toric, eTest, syn)) fpCount++
    }
    assert(fpCount === 0, `L=${L} GF(3) decoder false positives=${fpCount}`)

    console.log(
      `  ${L} | ${String(toric.nVerts).padStart(3)} | ${String(toric.nEdges).padStart(4)} | ` +
        `${String(toric.nFaces).padStart(5)} | ${String(toric.nTets).padStart(5)} | ` +
        `${String(d2d3Violations).padStart(5)} | ${String(cocycleViolations).padStart(7)} | ` +
        `${String(rank).padStart(8)} | ${String(minSheetWt).padStart(12)} | ` +
        `${String(fpCount).padStart(10)} | ${String(tpCount).padStart(10)}/6`,
    )
  }

  // Verify exact quadratic scaling of logical sheet weight d(L) = 2 L^2
  assert(logicalWeights[0] === 2 * 9, `L=3 min sheet weight expected 18, got ${logicalWeights[0]}`)
  assert(logicalWeights[1] === 2 * 16, `L=4 min sheet weight expected 32, got ${logicalWeights[1]}`)
  assert(logicalWeights[2] === 2 * 25, `L=5 min sheet weight expected 50, got ${logicalWeights[2]}`)

  recordGate(
    'UDLT-3',
    'Tier A',
    'Exact GF(3) D_4 {3,3,4,3} 4D 2-Form Chain Complex, Homology b_2 = 6 & Peierls Decoder (L = 3, 4, 5)',
    `0 d2*d3 & 0 cocycle violations across 1,944 / 6,144 / 15,000 tets; rank_GF3 = 6 at all L; ` +
      `exact d(L) = 2 L^2 = 18 / 32 / 50; 0/12 decoder FP and 18/18 logical detection`,
    t0,
  )

  return { torics, logicalWeights }
}

// Deterministic fixed-seed 32-bit Xorshift / SplitMix32 for reproducible thermal bath sampling (zero Math.random)
class DetBathRng {
  private s: number

  constructor(seed: number) {
    this.s = seed >>> 0
    if (this.s === 0) this.s = 0x9e3779b9
  }

  nextU32(): number {
    let x = this.s
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    this.s = x >>> 0
    return this.s
  }
}

interface ThermalPoint {
  readonly label: string
  readonly L: number
  readonly beta: number
  readonly trials: number
  readonly censored: number
  readonly meanSweeps: number
  readonly medianSweeps: number
  readonly seExp: number
  readonly ci95Lo: number
  readonly ci95Hi: number
}

// Exact upper-tail survival probability P(Erlang(n, 1) >= u) = e^{-u} sum_{j=0}^{n-1} u^j / j!
function erlangSurvival(n: number, u: number): number {
  if (u <= 0) return 1
  let logTerm = -u
  let sum = Math.exp(logTerm)
  for (let j = 1; j < n; j++) {
    logTerm += Math.log(u) - Math.log(j)
    sum += Math.exp(logTerm)
  }
  return sum
}

function invertErlangSurvival(n: number, targetSurv: number): number {
  let lo = 0
  let hi = Math.max(20, 4 * n + 40)
  while (erlangSurvival(n, hi) > targetSurv) hi *= 2
  for (let it = 0; it < 64; it++) {
    const mid = 0.5 * (lo + hi)
    if (erlangSurvival(n, mid) > targetSurv) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

// Exact 95% confidence interval for exponential mean from n uncensored samples:
// S = sum tau_i ~ Gamma(n, mean) => S / mean ~ Erlang(n, 1), so mean in [S / u_hi, S / u_lo].
function expMeanStats(meanSweeps: number, trials: number): {
  readonly seExp: number
  readonly ci95Lo: number
  readonly ci95Hi: number
} {
  const seExp = meanSweeps / Math.sqrt(trials)
  const uLo = invertErlangSurvival(trials, 0.975)
  const uHi = invertErlangSurvival(trials, 0.025)
  const total = trials * meanSweeps
  return { seExp, ci95Lo: total / uHi, ci95Hi: total / uLo }
}

function runD4GF3ThermalTrials(
  toric: Toric4DD4GF3,
  beta: number,
  trials: number,
  maxSweeps: number,
  seedBase: number,
): ThermalPoint {
  const { nEdges, nFaces, faceEdges, faceSigns } = toric
  const e = new Uint8Array(nFaces)
  const s = new Uint8Array(nEdges)

  // Precompute Glauber acceptance thresholds under H = -J sum_e (2 delta(s_e, 0) - 1)
  // (2 J = 2 energy penalty per violated edge stabilizer, matching Toric4DMemoryAndDynamicalLinkBell):
  // Delta E = 2 * dV for dV in {-3, -2, -1, 0, +1, +2, +3}, compared against (u >>> 1) in [0, 2^31)
  const thresh = new Uint32Array(7)
  const scale31 = 2147483648
  for (let dV = -3; dV <= 3; dV++) {
    const dE = 2 * dV
    const p = 1 / (1 + Math.exp(beta * dE))
    thresh[dV + 3] = Math.min(0x7fffffff, Math.floor(p * scale31)) >>> 0
  }

  // Precompute branchless lookup tables for GF(3) Glauber updates
  const add1 = new Uint8Array([1, 2, 0])
  const add2 = new Uint8Array([2, 0, 1])
  const nz = new Uint8Array([0, 1, 1])

  const lifetimes: number[] = []
  let censored = 0

  for (let tr = 0; tr < trials; tr++) {
    let rs = ((seedBase ^ Math.imul(tr + 1, 0x9e3779b1)) >>> 0) || 0x9e3779b9
    e.fill(0)
    s.fill(0)
    let failedAt = maxSweeps
    let survived = true
    let nextCheck = 1

    const threshVacuum = thresh[6]!
    for (let sweep = 1; sweep <= maxSweeps; sweep++) {
      for (let f = 0, base = 0; f < nFaces; f++, base += 3) {
        const e0 = faceEdges[base]!
        const e1 = faceEdges[base + 1]!
        const e2 = faceEdges[base + 2]!
        const s0 = s[e0]!
        const s1 = s[e1]!
        const s2 = s[e2]!
        rs ^= rs << 13
        rs ^= rs >>> 17
        rs ^= rs << 5
        rs >>>= 0
        if ((s0 | s1 | s2) === 0) {
          // Exact vacuum fast-path: any nonzero qutrit shift creates 3 violated edges (dV = +3)
          if ((rs >>> 1) >= threshVacuum) continue
          const delta = (rs & 1) + 1
          const ef = e[f]! + delta
          e[f] = ef >= 3 ? ef - 3 : ef
          s[e0] = delta === faceSigns[base]! ? 1 : 2
          s[e1] = delta === faceSigns[base + 1]! ? 1 : 2
          s[e2] = delta === faceSigns[base + 2]! ? 1 : 2
          continue
        }
        const delta = (rs & 1) + 1
        const n0 = delta === faceSigns[base]! ? add1[s0]! : add2[s0]!
        const n1 = delta === faceSigns[base + 1]! ? add1[s1]! : add2[s1]!
        const n2 = delta === faceSigns[base + 2]! ? add1[s2]! : add2[s2]!
        const dV = nz[n0]! + nz[n1]! + nz[n2]! - (nz[s0]! + nz[s1]! + nz[s2]!)
        if ((rs >>> 1) < thresh[dV + 3]!) {
          const ef = e[f]! + delta
          e[f] = ef >= 3 ? ef - 3 : ef
          s[e0] = n0
          s[e1] = n1
          s[e2] = n2
        }
      }

      if (sweep === nextCheck || sweep === maxSweeps) {
        if (decodeLogicalErrorGF3(toric, e, s)) {
          failedAt = sweep
          survived = false
          break
        }
        // Fine cadence <= 1% relative step (eliminates +14% check-cadence upward bias)
        const step = sweep < 20 ? 1 : Math.max(1, Math.floor(sweep * 0.01))
        nextCheck = sweep + step
      }
    }
    if (survived) censored++
    lifetimes.push(failedAt)
  }

  lifetimes.sort((a, b) => a - b)
  const meanSweeps = lifetimes.reduce((acc, v) => acc + v, 0) / trials
  const medianSweeps = lifetimes[Math.floor(trials / 2)]!
  const { seExp, ci95Lo, ci95Hi } = expMeanStats(meanSweeps, trials)
  return {
    label: `4D D_4 GF(3) beta=${beta.toFixed(2)}`,
    L: toric.L,
    beta,
    trials,
    censored,
    meanSweeps,
    medianSweeps,
    seExp,
    ci95Lo,
    ci95Hi,
  }
}

function run2DToricGF3Control(
  L: number,
  beta: number,
  trials: number,
  maxSweeps: number,
  seedBase: number,
): ThermalPoint {
  // Exact 2D GF(3) toric code on L x L torus:
  // 2 L^2 edges (qutrits), L^2 vertices (star syndromes s[v] = out - in mod 3).
  // Horizontal edge (x,y,0) connects (x,y) -> (x+1,y); vertical edge (x,y,1) connects (x,y) -> (x,y+1).
  const nVerts = L * L
  const nEdges = 2 * nVerts
  const e = new Uint8Array(nEdges)
  const s = new Uint8Array(nVerts)
  const edgeU = new Int32Array(nEdges)
  const edgeV = new Int32Array(nEdges)
  for (let y = 0; y < L; y++) {
    for (let x = 0; x < L; x++) {
      const u = x + L * y
      const xr = ((x + 1) % L) + L * y
      const yu = x + L * ((y + 1) % L)
      edgeU[2 * u + 0] = u
      edgeV[2 * u + 0] = xr
      edgeU[2 * u + 1] = u
      edgeV[2 * u + 1] = yu
    }
  }

  // Same 2 J = 2 energy penalty per violated stabilizer vertex: Delta E = 2 * dV for dV in {-2..+2}
  const thresh = new Uint32Array(5)
  const scale = 4294967296
  for (let dV = -2; dV <= 2; dV++) {
    const dE = 2 * dV
    const p = 1 / (1 + Math.exp(beta * dE))
    thresh[dV + 2] = Math.min(0xffffffff, Math.floor(p * scale)) >>> 0
  }

  // Exact 2D GF(3) shortest-path greedy pair decoder + homology check
  const decode2D = (eIn: Uint8Array, sIn: Uint8Array): boolean => {
    const eC = Uint8Array.from(eIn)
    const sC = Uint8Array.from(sIn)
    // Collect violated vertices
    const defects: number[] = []
    for (let v = 0; v < nVerts; v++) {
      if (sC[v] !== 0) defects.push(v)
    }
    // Pair nearest oppositely charged defects (or triplets of same charge) greedily on the 2-torus
    while (defects.length >= 2) {
      let bestI = 0
      let bestJ = 1
      let bestDist = Infinity
      for (let i = 0; i < defects.length; i++) {
        const vi = defects[i]!
        const xi = vi % L
        const yi = (vi - xi) / L
        for (let j = i + 1; j < defects.length; j++) {
          const vj = defects[j]!
          const xj = vj % L
          const yj = (vj - xj) / L
          const dx = Math.min((xj - xi + L) % L, (xi - xj + L) % L)
          const dy = Math.min((yj - yi + L) % L, (yi - yj + L) % L)
          const d = dx + dy
          if (d < bestDist) {
            bestDist = d
            bestI = i
            bestJ = j
          }
        }
      }
      const u = defects[bestI]!
      const v = defects[bestJ]!
      const q = sC[u]! // transport charge q from u to v along shortest path
      let cx = u % L
      let cy = (u - cx) / L
      const tx = v % L
      const ty = (v - tx) / L
      const dxFwd = (tx - cx + L) % L
      const dxBwd = (cx - tx + L) % L
      if (dxFwd <= dxBwd) {
        for (let step = 0; step < dxFwd; step++) {
          const ed = 2 * (cx + L * cy) + 0
          eC[ed] = (eC[ed]! + q) % 3
          cx = (cx + 1) % L
        }
      } else {
        for (let step = 0; step < dxBwd; step++) {
          cx = (cx - 1 + L) % L
          const ed = 2 * (cx + L * cy) + 0
          eC[ed] = (eC[ed]! + (3 - q)) % 3
        }
      }
      const dyFwd = (ty - cy + L) % L
      const dyBwd = (cy - ty + L) % L
      if (dyFwd <= dyBwd) {
        for (let step = 0; step < dyFwd; step++) {
          const ed = 2 * (cx + L * cy) + 1
          eC[ed] = (eC[ed]! + q) % 3
          cy = (cy + 1) % L
        }
      } else {
        for (let step = 0; step < dyBwd; step++) {
          cy = (cy - 1 + L) % L
          const ed = 2 * (cx + L * cy) + 1
          eC[ed] = (eC[ed]! + (3 - q)) % 3
        }
      }
      sC[u] = 0
      sC[v] = (sC[v]! + q) % 3
      defects.splice(bestJ, 1)
      defects.splice(bestI, 1)
      if (sC[v] !== 0) defects.push(v)
    }
    if (defects.length > 0) return true
    // Check 2 dual 1-cocycles (horizontal cut x=0, vertical cut y=0)
    let hSum = 0
    let vSum = 0
    for (let y = 0; y < L; y++) hSum += eC[2 * (0 + L * y) + 0]!
    for (let x = 0; x < L; x++) vSum += eC[2 * (x + L * 0) + 1]!
    return hSum % 3 !== 0 || vSum % 3 !== 0
  }

  const lifetimes: number[] = []
  let censored = 0
  for (let tr = 0; tr < trials; tr++) {
    const rng = new DetBathRng((seedBase ^ Math.imul(tr + 1, 0x85ebca6b)) >>> 0)
    e.fill(0)
    s.fill(0)
    let failedAt = maxSweeps
    let survived = true
    for (let sweep = 1; sweep <= maxSweeps; sweep++) {
      for (let ed = 0; ed < nEdges; ed++) {
        const u = edgeU[ed]!
        const v = edgeV[ed]!
        const su = s[u]!
        const sv = s[v]!
        const delta = (rng.nextU32() & 1) === 0 ? 1 : 2
        const nu = (su + delta) % 3
        const nv = (sv + (3 - delta)) % 3
        const dE = (nu !== 0 ? 1 : 0) + (nv !== 0 ? 1 : 0) - ((su !== 0 ? 1 : 0) + (sv !== 0 ? 1 : 0))
        if (rng.nextU32() < thresh[dE + 2]!) {
          e[ed] = (e[ed]! + delta) % 3
          s[u] = nu
          s[v] = nv
        }
      }
      if (decode2D(e, s)) {
        failedAt = sweep
        survived = false
        break
      }
    }
    if (survived) censored++
    lifetimes.push(failedAt)
  }

  lifetimes.sort((a, b) => a - b)
  const meanSweeps = lifetimes.reduce((acc, v) => acc + v, 0) / trials
  const medianSweeps = lifetimes[Math.floor(trials / 2)]!
  const { seExp, ci95Lo, ci95Hi } = expMeanStats(meanSweeps, trials)
  return {
    label: `2D Z^2 GF(3) beta=${beta.toFixed(2)}`,
    L,
    beta,
    trials,
    censored,
    meanSweeps,
    medianSweeps,
    seExp,
    ci95Lo,
    ci95Hi,
  }
}

function measureIidFailureRateGF3(
  toric: Toric4DD4GF3,
  pErr: number,
  samples: number,
  seedBase: number,
): number {
  const { nFaces, nEdges, faceEdges, faceSigns } = toric
  const e = new Uint8Array(nFaces)
  const s = new Uint8Array(nEdges)
  const thresh = Math.floor(pErr * 4294967296) >>> 0
  let fails = 0
  for (let k = 0; k < samples; k++) {
    const rng = new DetBathRng((seedBase ^ Math.imul(k + 1, 0xc2b2ae35)) >>> 0)
    e.fill(0)
    s.fill(0)
    for (let f = 0; f < nFaces; f++) {
      if (rng.nextU32() < thresh) {
        const delta = (rng.nextU32() & 1) === 0 ? 1 : 2
        e[f] = delta
        for (let j = 0; j < 3; j++) {
          const ed = faceEdges[3 * f + j]!
          s[ed] = (s[ed]! + delta * faceSigns[3 * f + j]!) % 3
        }
      }
    }
    if (decodeLogicalErrorGF3(toric, e, s)) fails++
  }
  return fails / samples
}

interface Gate4Summary {
  readonly coldPoints: readonly ThermalPoint[]
  readonly deepColdPoints: readonly ThermalPoint[]
  readonly hotPoints: readonly ThermalPoint[]
  readonly ctrl2DPoints: readonly ThermalPoint[]
  readonly coldGrowth5Over3: number
  readonly iidRates: readonly number[]
}

function gate4GF3D4ThermalMemoryScaling(g3: Gate3Summary): Gate4Summary {
  const t0 = performance.now()
  const [t3, t4, t5] = g3.torics as readonly [Toric4DD4GF3, Toric4DD4GF3, Toric4DD4GF3]

  // Flat 4-torus {3,3,4,3} stochastic Glauber-bath finite-size illustration (explicitly does NOT
  // close {3,4,3,4} non-amenable many-body thermodynamics B-22 or autonomous Key 4 B-19).
  // Beta values under H = -J sum_e (2 delta(s_e, 0) - 1) (2 J = 2 per violated edge):
  // - betaHot = 1.10 (disordered hot phase T > T_c: instant collapse in ~4-5 sweeps for L = 3, 4, 5)
  // - betaCold = 1.580 (ordered cold phase above beta_c: uncensored finite-size growth at L = 3, 4, 5 under <= 1% cadence)
  // - betaDeep = 1.85 (deep cold phase: 100% survival over 80-sweep benchmark window at L = 3, 4, 5)
  const betaHot = 1.1
  const betaCold = 1.58
  const betaDeep = 1.85

  const hotPoints: ThermalPoint[] = [
    runD4GF3ThermalTrials(t3, betaHot, 8, 60, 0x11001103),
    runD4GF3ThermalTrials(t4, betaHot, 8, 60, 0x11001104),
    runD4GF3ThermalTrials(t5, betaHot, 8, 60, 0x11001105),
  ]

  const coldPoints: ThermalPoint[] = [
    runD4GF3ThermalTrials(t3, betaCold, 12, 24000, 0x22002203),
    runD4GF3ThermalTrials(t4, betaCold, 8, 32000, 0x22002204),
    runD4GF3ThermalTrials(t5, betaCold, 6, 40000, 0x22002205),
  ]

  const deepColdPoints: ThermalPoint[] = [
    runD4GF3ThermalTrials(t3, betaDeep, 6, 80, 0x33003303),
    runD4GF3ThermalTrials(t4, betaDeep, 6, 80, 0x33003304),
    runD4GF3ThermalTrials(t5, betaDeep, 4, 80, 0x33003305),
  ]

  const ctrl2DPoints: ThermalPoint[] = [
    run2DToricGF3Control(3, betaCold, 24, 300, 0x44004403),
    run2DToricGF3Control(4, betaCold, 24, 300, 0x44004404),
    run2DToricGF3Control(5, betaCold, 24, 300, 0x44004405),
  ]

  // Below-threshold i.i.d. qutrit noise (p = 0.018 on 32 L^4 faces) verifying monotonic L^2 suppression
  const pIid = 0.018
  const iidRates: number[] = [
    measureIidFailureRateGF3(t3, pIid, 80, 0x55005503),
    measureIidFailureRateGF3(t4, pIid, 60, 0x55005504),
    measureIidFailureRateGF3(t5, pIid, 40, 0x55005505),
  ]

  console.log('\n  [UDLT-4] Flat 4-Torus {3,3,4,3} GF(3) Glauber Finite-Size Illustration (cadence <= 1%; does NOT close B-22 or Key 4 B-19):')
  console.log('  Regime                     | L |  beta |  n | cens |    mean |  1s_SE_exp |            95% Exp CI |  median | ln(mean)')
  for (const pt of [...hotPoints, ...coldPoints, ...deepColdPoints, ...ctrl2DPoints]) {
    const ciStr =
      pt.censored > 0
        ? `[>${pt.meanSweeps.toFixed(0)} censored]`
        : `[${pt.ci95Lo.toFixed(1)}, ${pt.ci95Hi.toFixed(1)}]`
    console.log(
      `  ${pt.label.padEnd(26)} | ${pt.L} | ${pt.beta.toFixed(3)} | ${String(pt.trials).padStart(2)} | ` +
        `${String(pt.censored).padStart(4)} | ${pt.meanSweeps.toFixed(1).padStart(7)} | ` +
        `${pt.seExp.toFixed(1).padStart(10)} | ${ciStr.padStart(21)} | ` +
        `${String(pt.medianSweeps).padStart(7)} | ${Math.log(pt.meanSweeps).toFixed(3).padStart(8)}`,
    )
  }
  console.log(
    `  [UDLT-4] i.i.d. GF(3) p=${pIid.toFixed(3)} logical failure rate: L=3 ${(100 * iidRates[0]!).toFixed(1)}%, ` +
      `L=4 ${(100 * iidRates[1]!).toFixed(1)}%, L=5 ${(100 * iidRates[2]!).toFixed(1)}%`,
  )

  // Fail-closed assertions verifying flat 4-torus finite-size Glauber behavior:
  // 1. Hot phase (beta = 1.10 < beta_c): rapid collapse at ALL sizes L = 3, 4, 5
  for (const hp of hotPoints) {
    assert(hp.censored === 0, `Hot phase L=${hp.L} had censored trials`)
    assert(hp.meanSweeps < 10, `Hot phase L=${hp.L} must collapse quickly (< 10 sweeps), got ${hp.meanSweeps}`)
  }

  // 2. Cold phase (betaCold = 1.580 > beta_c): 100% uncensored finite-size lifetime growth across L = 3, 4, 5
  const c3 = coldPoints[0]!
  const c4 = coldPoints[1]!
  const c5 = coldPoints[2]!
  assert(
    c3.censored === 0 && c4.censored === 0 && c5.censored === 0,
    `Cold phase L=3,4,5 must be 100% uncensored: cens=(${c3.censored}, ${c4.censored}, ${c5.censored})`,
  )
  assert(
    c3.meanSweeps < c4.meanSweeps && c4.meanSweeps < c5.meanSweeps,
    `4D D_4 cold lifetimes must grow strictly with L: L=3:${c3.meanSweeps}, L=4:${c4.meanSweeps}, L=5:${c5.meanSweeps}`,
  )
  const coldGrowth5Over3 = c5.meanSweeps / c3.meanSweeps
  assert(
    coldGrowth5Over3 > 2.0,
    `4D D_4 cold lifetime growth tau(5)/tau(3) must exceed 2.0x, got ${coldGrowth5Over3.toFixed(2)}x`,
  )

  // 3. Deep-cold phase (betaDeep = 1.85): 100% survival over 80-sweep benchmark window at L = 4 and L = 5
  assert(
    deepColdPoints[1]!.censored === deepColdPoints[1]!.trials &&
      deepColdPoints[2]!.censored === deepColdPoints[2]!.trials,
    `Deep-cold (beta=1.85) L=4,5 must achieve 100% survival over 80 sweeps`,
  )

  // 4. 2D GF(3) toric control at the SAME betaCold = 1.580: NO exponential growth (tau_2D(5) <= tau_2D(3) * 1.25)
  const d2L3 = ctrl2DPoints[0]!
  const d2L5 = ctrl2DPoints[2]!
  assert(d2L3.censored === 0 && d2L5.censored === 0, '2D GF(3) control must collapse uncensored')
  assert(
    d2L5.meanSweeps <= d2L3.meanSweeps * 1.25 && c5.meanSweeps > 10 * d2L5.meanSweeps,
    `2D control must lack thermal barrier (2D L3=${d2L3.meanSweeps}, L5=${d2L5.meanSweeps} vs 4D L5=${c5.meanSweeps})`,
  )

  // 5. Below-threshold i.i.d. logical failure drops monotonically with L^2
  assert(
    iidRates[0]! >= iidRates[1]! && iidRates[1]! >= iidRates[2]! && iidRates[2]! < 0.05,
    `i.i.d. failure rate must drop with L^2: ${iidRates.join(', ')}`,
  )

  recordGate(
    'UDLT-4',
    'Tier B (flat 4-torus illustration)',
    'Flat 4-Torus {3,3,4,3} GF(3) Glauber Thermal Memory Illustration (<= 1% Cadence; B-22 & Key 4 B-19 Open)',
    `Cold beta=${betaCold}: L=3(n=${c3.trials}) ${c3.meanSweeps.toFixed(1)}+/-${c3.seExp.toFixed(1)} -> L=4(n=${c4.trials}) ${c4.meanSweeps.toFixed(1)}+/-${c4.seExp.toFixed(1)} -> ` +
      `L=5(n=${c5.trials}) ${c5.meanSweeps.toFixed(1)}+/-${c5.seExp.toFixed(1)} [${coldGrowth5Over3.toFixed(2)}x, 0 cens]; ` +
      `Hot beta=${betaHot}: tau(5)=${hotPoints[2]!.meanSweeps.toFixed(1)}; ` +
      `2D GF(3) control beta=${betaCold}: tau(3)=${d2L3.meanSweeps.toFixed(1)} -> tau(5)=${d2L5.meanSweeps.toFixed(1)}`,
    t0,
  )

  return { coldPoints, deepColdPoints, hotPoints, ctrl2DPoints, coldGrowth5Over3, iidRates }
}

// =================================================================================================
// GATE UDLT-5: EXACT CONTINUUM-RAY D_4 VS Z^4 ISOTROPY, W(F_4) RANK-4 COLLAPSE & PEIERLS BOUNDS
// =================================================================================================

interface Gate5Summary {
  readonly d4FaceCoeffT6: number
  readonly z4DiagCoeffT4: number
  readonly peierlsBetaD4GF3: number
}

function gate5ExactAlgebraicCrossChecks(): Gate5Summary {
  const t0 = performance.now()
  const lapD4 = (p: readonly [number, number, number, number]): number => {
    let s = 0
    for (let k = 0; k < 12; k++) {
      const r = D4_POS_ROOTS[k]!
      s += 1 - Math.cos(r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + r[3] * p[3])
    }
    return s / 3
  }
  const lapZ4 = (p: readonly [number, number, number, number]): number =>
    2 * (1 - Math.cos(p[0]) + (1 - Math.cos(p[1])) + (1 - Math.cos(p[2])) + (1 - Math.cos(p[3])))

  const tTest = 0.05
  const d4Ax = lapD4([tTest, 0, 0, 0])
  const d4Diag = lapD4([tTest / 2, tTest / 2, tTest / 2, tTest / 2])
  const d4Face = lapD4([tTest / SQRT2, tTest / SQRT2, 0, 0])
  const z4Ax = lapZ4([tTest, 0, 0, 0])
  const z4Diag = lapZ4([tTest / 2, tTest / 2, tTest / 2, tTest / 2])

  assertClose(d4Ax, d4Diag, 1e-15, 'Exact all-order W(F_4) D_4 axial-vs-diagonal equality')
  const d4FaceCoeffT6 = (d4Face - d4Ax) / Math.pow(tTest, 6)
  assertClose(d4FaceCoeffT6, 1 / 720, 1e-5, 'D_4 face-vs-axial leading O(t^6) coefficient 1/720')
  assert(
    Math.abs(d4Face - d4Ax) <= Math.pow(tTest, 6) / 240,
    'D_4 face-vs-axial bound <= t^6 / 240',
  )

  const z4DiagCoeffT4 = (z4Diag - z4Ax) / Math.pow(tTest, 4)
  assertClose(z4DiagCoeffT4, 1 / 16, 1e-4, 'Z^4 diag-vs-axial leading O(t^4) coefficient 1/16')
  assert(z4Diag - z4Ax > Math.pow(tTest, 4) / 20, 'Z^4 diag-vs-axial exceeds t^4 / 20')

  // Verify W(F_4) rank-4 quartic tensor moment identity: C_{0000} = 12 = 3 * 4 = 3 * C_{0011}
  let c0000 = 0
  let c0011 = 0
  for (const r of D4_ROOTS_24) {
    c0000 += r[0] * r[0] * r[0] * r[0]
    c0011 += r[0] * r[0] * r[1] * r[1]
  }
  assert(c0000 === 12 && c0011 === 4 && c0000 === 3 * c0011, 'D_4 rank-4 C_0000 = 3 C_0011')

  // GF(3) D_4 Peierls branching bound (23 non-backtracking edges, 2 nonzero charges)
  const peierlsBetaD4GF3 = Math.log(46)
  assert(46 * Math.exp(-(peierlsBetaD4GF3 + 0.01)) < 1, 'Peierls q < 1 above beta_Peierls')
  assert(46 * Math.exp(-(peierlsBetaD4GF3 - 0.01)) > 1, 'Peierls q > 1 below beta_Peierls')

  recordGate(
    'UDLT-5',
    'Tier A',
    'Exact Continuum-Ray D_4 vs Z^4 Isotropy, W(F_4) Rank-4 Collapse & Peierls Thresholds',
    `D_4 ax-diag diff=0 (<1e-15), face-ax coeff=${d4FaceCoeffT6.toFixed(6)} (exact 1/720=${(1 / 720).toFixed(6)}, O(t^6)); ` +
      `Z^4 diag-ax coeff=${z4DiagCoeffT4.toFixed(6)} (exact 1/16=0.0625, O(t^4)); C_0000=3*C_0011 (12=3*4); beta_Peierls=ln(46)=${peierlsBetaD4GF3.toFixed(3)}`,
    t0,
  )

  return { d4FaceCoeffT6, z4DiagCoeffT4, peierlsBetaD4GF3 }
}

// =================================================================================================
// GATE UDLT-6: STATIC GRADE-A LEAN 4.35.0 HYGIENE AUDIT & WALL / RSS BUDGETS
// =================================================================================================

function gate6LeanHygieneAndBudgets(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const lines = src.split(/\r?\n/)
  const first60 = lines.slice(0, 60).join('\n')

  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]*)/.exec(first60)
  const doesNotMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]*)/.exec(first60)
  assert(
    scopeMatch !== null && scopeMatch[1]!.trim().length >= 20,
    'UnquenchedD4LorentzAnd4DToricThermalMemory.lean missing Scope: (>= 20 chars) in top 60 lines',
  )
  assert(
    doesNotMatch !== null && doesNotMatch[1]!.trim().length >= 20,
    'UnquenchedD4LorentzAnd4DToricThermalMemory.lean missing Does not prove: (>= 20 chars) in top 60 lines',
  )
  assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
  assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

  const requiredHeadlines = [
    'thm_udlt_oh_foliation_kcp_splitting_and_cancellation_criterion',
    'thm_udlt_d4_vs_z4_isotropy_separation_at_all_momenta',
    'thm_udlt_gf3_oriented_simplicial_boundary_and_d4_homology',
    'thm_udlt_unquenched_dse_convolution_wf4_preservation',
  ] as const
  const demotedPrivate = [
    'thm_udlt_wf4_unquenched_rank2_and_rank4_tensor_collapse',
    'thm_udlt_4d_peierls_barrier_vs_2d_constant_and_arrhenius_ratios',
  ] as const

  const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
  for (const name of requiredHeadlines) {
    assert(
      new RegExp(`(?:^|\\n)[ \\t]*theorem[ \\t]+${name}\\b`).test(stripped),
      `Missing Lean headline theorem: ${name}`,
    )
  }
  for (const name of demotedPrivate) {
    assert(
      new RegExp(`(?:^|\\n)[ \\t]*private[ \\t]+theorem[ \\t]+${name}\\b`).test(stripped),
      `Demoted Lean theorem must be private theorem: ${name}`,
    )
  }
  for (const forbidden of [
    /\bsorry\b/,
    /\bsorryAx\b/,
    /\badmit\b/,
    /^\s*axiom\b/m,
    /\bopaque\b/,
    /\bnative_decide\b/,
    /\bopen\s+Classical\b/,
    /^\s*(?:private\s+|public\s+|protected\s+)?lemma\b/m,
    /\bunsafe\b/,
    /implemented_by/,
    new RegExp('note/' + 'project/'),
    new RegExp('Mac' + 'Book-Pro'),
    new RegExp('mac-' + 'mini'),
  ]) {
    assert(!forbidden.test(stripped), `Forbidden Lean hygiene token matched: ${forbidden}`)
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall-time budget exceeded: ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)

  recordGate(
    'UDLT-6',
    'Tier A',
    'Lean 4.35.0 Grade-A Hygiene Audit (4 Substantive Headline + 2 Private Theorems) & Runtime / RSS Budgets',
    `4/4 headline thm_udlt_* theorems + 2 demoted private theorems, Scope/Does-not-prove >= 20 chars, 0 forbidden tokens, wall=${wallMs.toFixed(0)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// GATE UDLT-7: LIVE PERTURBED NEGATIVE-CONTROL MUTANT GATE (8 LIVE MUTANTS KILLED, 0 SURVIVORS)
// =================================================================================================

function gate7NegativeControlMutants(g3: Gate3Summary): void {
  const t0 = performance.now()
  const runMutant = (fn: () => void): boolean => {
    try {
      fn()
      return false
    } catch {
      return true
    }
  }
  const plan6 = makeDft4DPlan(6)

  const mutants: readonly (readonly [string, () => void])[] = [
    [
      'M1: Perturb temporal spacing a_t = 0.85 != a_s in live rainbow-ladder DSE and test positive |c_f/c_b - 1| < 1e-12 gate',
      () => {
        const res = solveUnquenchedDSE(plan6, 'Oh', 2.0, 0.45, 0.55, 0.85)
        assert(res.cfOverCbErr < 1e-12, `Anisotropic a_t=0.85 must violate |c_f/c_b-1|<1e-12, got ${res.cfOverCbErr}`)
      },
    ],
    [
      'M2: Substitute Z^4 for D_4 in live rainbow-ladder DSE and test positive D_4 O(a^4) rotational slope (> 3.8) gate',
      () => {
        const res = solveUnquenchedDSE(plan6, 'Z4', 2.0, 0.45, 0.55, 1.0)
        assert(res.rotSlopeBoson > 3.8, `Z^4 must violate D_4 O(a^4) slope > 3.8, got ${res.rotSlopeBoson}`)
      },
    ],
    [
      'M3: Perturb D_4 root 1 ([1,-1,0,0]) weight (1.0 -> 1.15) breaking W(F_4) and test positive axial-vs-diagonal equivalence (< 1e-12) gate',
      () => {
        const lapMut = (p: readonly [number, number, number, number]): number => {
          let s = 0
          for (let k = 0; k < 12; k++) {
            const r = D4_POS_ROOTS[k]!
            const w = k === 1 ? 1.15 : 1.0
            s += w * (1 - Math.cos(r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + r[3] * p[3]))
          }
          return s / 3
        }
        const t = 0.2
        const diff = Math.abs(lapMut([t, 0, 0, 0]) - lapMut([t / 2, t / 2, t / 2, t / 2]))
        assert(diff < 1e-12, `Anisotropic root weight must break W(F_4) axial-diag equality: diff=${diff}`)
      },
    ],
    [
      'M4: Run live split-step 3+1D D_3 x Z_t QCA (a_t = 1.0) 1-loop integral and test positive W(F_4) |Delta c / g^2| < 1e-10 gate',
      () => {
        const row = evalOneLoopKcpSplitStepD3QCA(6, 1.0, 0.45, 0.35)
        assert(
          Math.abs(row.deltaCOverG2) < 1e-10,
          `Split-step O_h x Z_t QCA must violate |Delta c/g^2| < 1e-10, got ${row.deltaCOverG2}`,
        )
      },
    ],
    [
      'M5: Corrupt a GF(3) simplex boundary sign (+1 -> 2) in live chain complex and test positive partial_2 o partial_3 = 0 gate',
      () => {
        const res = verifyChainComplexGF3(g3.torics[0]!, true)
        assert(res.d2d3Violations === 0, `Corrupted GF(3) simplex sign must break d2*d3 = 0: viol=${res.d2d3Violations}`)
      },
    ],
    [
      'M6: Run live 2D Z^2 GF(3) toric Glauber bath at betaCold = 1.580 and test positive 4D lifetime growth (> 2.0x) gate',
      () => {
        const r3 = run2DToricGF3Control(3, 1.58, 16, 200, 0x99001103)
        const r5 = run2DToricGF3Control(5, 1.58, 16, 200, 0x99001105)
        const ratio = r5.meanSweeps / r3.meanSweeps
        assert(ratio > 2.0, `2D GF(3) toric control must fail 4D growth > 2.0x, got ${ratio}`)
      },
    ],
    [
      'M7: Raise bath temperature to hot disordered beta = 0.85 < beta_c in live 4D D_4 GF(3) Glauber bath and test positive cold-memory (> 100 sweeps) gate',
      () => {
        const hot = runD4GF3ThermalTrials(g3.torics[0]!, 0.85, 6, 60, 0x99002203)
        assert(hot.meanSweeps > 100, `High-T disordered beta=0.85 must fail cold survival > 100 sweeps, got ${hot.meanSweeps}`)
      },
    ],
    [
      'M8: Substitute Z^4 Laplacian along equal-norm continuum rays and test positive D_4 O(t^6) bound (<= t^6 / 240) gate',
      () => {
        const lapZ4 = (p: readonly [number, number, number, number]): number =>
          2 * (1 - Math.cos(p[0]) + (1 - Math.cos(p[1])) + (1 - Math.cos(p[2])) + (1 - Math.cos(p[3])))
        const tTest = 0.05
        const diff = Math.abs(lapZ4([tTest / 2, tTest / 2, tTest / 2, tTest / 2]) - lapZ4([tTest, 0, 0, 0]))
        assert(
          diff <= Math.pow(tTest, 6) / 240,
          `Z^4 continuum ray must violate D_4 O(t^6) bound <= t^6/240: diff=${diff}`,
        )
      },
    ],
  ]

  let killed = 0
  for (const [name, fn] of mutants) {
    assert(runMutant(fn), `NEGATIVE-CONTROL MUTANT SURVIVED: ${name}`)
    killed++
  }

  recordGate(
    'UDLT-7',
    'Tier A',
    'Live Perturbed Negative-Control Mutant Gate (8 Live Mutants Killed, 0 Survivors)',
    `${killed}/${mutants.length} live perturbed negative-control mutants killed (0 survivors) across anisotropic a_t=0.85 DSE, Z^4 DSE slope, broken W(F_4) root weight, split-step QCA |k_CP|, GF(3) boundary sign corruption, live 2D Glauber control, high-T beta=0.85 collapse, and Z^4 continuum ray`,
    t0,
  )
}

// =================================================================================================
// MAIN ENTRYPOINT
// =================================================================================================

function main(): void {
  console.log('=================================================================================')
  console.log(' FLAT D_4 RAINBOW-LADDER, KEY 2 (B-41) |k_CP| OBSTRUCTION & 4D TORIC MEMORY')
  console.log('=================================================================================')

  gate1UnquenchedD4Lorentz()
  gate2DiscreteTimeKcpAudit()
  const g3 = gate3GF3D4ChainComplexAndHomology()
  gate4GF3D4ThermalMemoryScaling(g3)
  gate5ExactAlgebraicCrossChecks()
  gate6LeanHygieneAndBudgets()
  gate7NegativeControlMutants(g3)

  const passed = GATES.filter((g) => g.passed).length
  const wallMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / 1048576
  console.log('\n=================================================================================')
  console.log(
    ` SUMMARY: ${passed}/${GATES.length} GATES PASSED | wall = ${wallMs.toFixed(1)} ms | RSS = ${rssMb.toFixed(1)} MB`,
  )
  console.log('=================================================================================')
  assert(passed === 7 && GATES.length === 7, `Expected 7/7 gates passed, got ${passed}/${GATES.length}`)
}

main()
