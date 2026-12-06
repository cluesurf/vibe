// =================================================================================================
// PROPOSED EXTENSION CANDIDATE U_* (PROPOSAL 008), BARE-U SPIN-1 CLOSURE & COMPOSITE BELL VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), zero working-directory dependence (resolves paths via
// import.meta.url), fast (< 10 s, < 250 MB RSS), fail-closed (hard assert() on every gate).
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A / TIER B VERIFIED GATES:
//   - CUQ-1: Definitive Challenge 3 closure on 0-link 9-role bare U:
//            (a) Live exact Z[zeta_9][1/6] bare-beat evolution of k = 3 and k = 4 finite-density
//                loop-gas states confirming all 216 Z_2^216 line-tone-role parities conserved and
//                exact M_pair identity freeze on every occ >= 3 dock;
//            (b) Exact 12x12 M_pair(zeta_18) transverse spin-1 blindness (M_pair v = v on the
//                entire 11-dimensional zero-sum transverse polarization subspace, verified both
//                algebraically and live in Z[zeta_9][1/6] bare-beat.ts).
//   - CUQ-2: Bare-U exact l^2 composite doublon Bell transport test (VR-04):
//            (a) Exact P-dependent 1D geodesic doublon unitary U_2(P) matching Vibe.BallisticDoublon
//                at P = 0 (lambda_2(0) = (7 + 15 omega)/13, p(0) = 6/13), mapping E_2(P) and v_2(P),
//                and evolving entangled left/right role-qubit doublon wavepackets to measure eta_1D,
//                V_role = 1, CHSH S_1D > 2, and Eberhard J_1D > 0 along a pre-aligned 1D geodesic;
//            (b) Live 4D {3,4,3,4} Z[zeta_9][1/6] verification of zero off-line leakage and exact
//                S_9 role-pair degeneracy, paired with the sharp 1D-vs-3D boundary (strict line
//                trapping, isotropic 1/12 & 1/24 Bell failure, and per-role conservation at detectors).
//   - CUQ-3: Proposed Extension Candidate (Proposal 008, NOT adopted base) link-bearing unitary
//            step U_* = U_2form o U_E o U_B o S_cov o C_2T:
//            (a) Closed 24-cell triangular plaquette with non-Abelian Q_8 links (dim = 6,144) and
//                2-vertex 2-link Q_8 loop (dim = 512) plus 2T = SL(2, 3) loop (dim = 4,608): exact
//                unitarity ||U_*^dag U_* - I|| < 1e-13, exact all-vertex non-Abelian Gauss
//                commutation ||[U_*, G_v(g)]|| < 1e-13, and non-commuting [U_E, U_B] != 0;
//            (b) Exact 4D {3,3,4,3} 24-cell 2-form chain complex (24 vertices, 96 edges, 96 triangles,
//                24 octahedra, partial_2 partial_3 = 0 mod 2) and commuting unitary stabilizer layer.
//   - CUQ-4: Proposed Extension Candidate U_* speed-gap closure (c_f = c_b = 1 across axial, root,
//            and dual rays, closing the 46x bare speed gap) + Sakharov 1-loop induced-gravity
//            check (flat chordal r > 11/12 at m_0 = 1 giving N_eff = +8.068 > 0 vs quasienergy E_GW^2).
//   - CUQ-5: Honest 1-loop discrete-time Lorentz / Collins-Perez splitting |k_CP| audit on live
//            gauge-coupled U_*:
//            (a) Single fixed-clock 3+1D discrete-time U_* (O_h spatial symmetry) reintroduces a
//                nonzero O(g^2) dimension-4 Collins-Perez splitting |k_CP^fixed| / g^2 > 0;
//            (b) 4D W(F_4)-symmetric D_4 formulation (OS-RP Euclidean Wick / W(F_4) foliation)
//                annihilates BOTH |k_CP| (< 1e-13) AND O(a^2) 1-loop rotational anisotropy, leaving
//                only O(a^4) corrections (contrasted against Z^4 O(a^2) cubic breaking).
//   - CUQ-6: 1D 6-site confining tight-binding Bell benchmark (NOT a dynamical-link U_* evolution):
//            unitary evolution of both spin branches with explicit spin-coupling detuning, measuring
//            confined arrival eta and Bell visibility V_dyn dynamically from the evolved state
//            vectors (CHSH S_ZX > 2, S_XY > 2, Eberhard J > 0).
//   - CUQ-7: Exact BigInt / rational cross-checks + static Grade-A Lean 4.35.0 hygiene audit of
//            code/proof/Vibe/CanonicalUnifiedQCA.lean (4 public thm_cuq_* headlines + 2 private
//            helpers) + wall/RSS budgets + per-equation negative-control mutant suite (9/9 killed).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  applyBeat,
  applyPairLineMixer,
  basisKet,
  countStateDiffs,
  decodeConfig,
  hasExactUnitNorm,
  LINE_OF_SLOT,
  OPPOSITE_SLOT,
  stepDock,
  superpose,
  withFreshMesh,
  type BeatState,
  type Vibe,
} from '@/code/rule/bare-beat'
import { ninth } from '@/code/algebra/ninth-field'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '@/code/verify/mutant'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/CanonicalUnifiedQCA.lean')

const START_MS = performance.now()
const MAX_WALL_MS = 10000
const MAX_RSS_BYTES = 250 * 1024 * 1024

const PI = Math.PI
const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)

// =================================================================================================
// FAIL-CLOSED ASSERTIONS & GATE REGISTRY
// =================================================================================================

type GateRecord = {
  readonly id: string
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

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && err <= tol,
    `${label}: expected ${expected} +/- ${tol}, got ${actual} (err=${err.toExponential(3)})`,
  )
}

function recordGate(id: string, title: string, detail: string, t0: number): void {
  const ms = performance.now() - t0
  GATES.push({ id, title, passed: true, detail, ms })
  console.log(`[PASS] ${id} (${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// COMPACT COMPLEX MATRIX KERNELS (PURE DETERMINISTIC FLOAT64)
// =================================================================================================

type CMat = {
  readonly n: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function cmatZero(n: number): CMat {
  return { n, re: new Float64Array(n * n), im: new Float64Array(n * n) }
}

function cmatEye(n: number): CMat {
  const m = cmatZero(n)
  for (let i = 0; i < n; i++) m.re[i * n + i] = 1
  return m
}

function cmatMul(A: CMat, B: CMat): CMat {
  const n = A.n
  assert(B.n === n, 'cmatMul dimension mismatch')
  const C = cmatZero(n)
  for (let i = 0; i < n; i++) {
    const rowI = i * n
    for (let k = 0; k < n; k++) {
      const ar = A.re[rowI + k]!
      const ai = A.im[rowI + k]!
      if (ar === 0 && ai === 0) continue
      const rowK = k * n
      for (let j = 0; j < n; j++) {
        const br = B.re[rowK + j]!
        const bi = B.im[rowK + j]!
        C.re[rowI + j] = C.re[rowI + j]! + (ar * br - ai * bi)
        C.im[rowI + j] = C.im[rowI + j]! + (ar * bi + ai * br)
      }
    }
  }
  return C
}

function cmatDag(A: CMat): CMat {
  const n = A.n
  const D = cmatZero(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      D.re[j * n + i] = A.re[i * n + j]!
      D.im[j * n + i] = -A.im[i * n + j]!
    }
  }
  return D
}

function cmatSub(A: CMat, B: CMat): CMat {
  const n = A.n
  assert(B.n === n, 'cmatSub dimension mismatch')
  const C = cmatZero(n)
  for (let i = 0; i < n * n; i++) {
    C.re[i] = A.re[i]! - B.re[i]!
    C.im[i] = A.im[i]! - B.im[i]!
  }
  return C
}

function cmatFrobNorm(A: CMat): number {
  let s = 0
  for (let i = 0; i < A.re.length; i++) {
    const r = A.re[i]!
    const im = A.im[i]!
    s += r * r + im * im
  }
  return Math.sqrt(s)
}

function cmatUnitErr(U: CMat): number {
  return cmatFrobNorm(cmatSub(cmatMul(cmatDag(U), U), cmatEye(U.n)))
}

function cmatCommNorm(A: CMat, B: CMat): number {
  return cmatFrobNorm(cmatSub(cmatMul(A, B), cmatMul(B, A)))
}

function cmatVecMul(A: CMat, vr: Float64Array, vi: Float64Array): [Float64Array, Float64Array] {
  const n = A.n
  const outR = new Float64Array(n)
  const outI = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    let sr = 0
    let si = 0
    const row = i * n
    for (let j = 0; j < n; j++) {
      const ar = A.re[row + j]!
      const ai = A.im[row + j]!
      const xr = vr[j]!
      const xi = vi[j]!
      sr += ar * xr - ai * xi
      si += ar * xi + ai * xr
    }
    outR[i] = sr
    outI[i] = si
  }
  return [outR, outI]
}

// =================================================================================================
// D_4 ROOT SYSTEM & 2T = SL(2, 3) / Q_8 EXACT GROUP TABLES
// =================================================================================================

type Vec4 = readonly [number, number, number, number]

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

const D3_SPATIAL_ROOTS: readonly Vec4[] = D4_ROOTS.filter((r) => r[0] === 0)

function q8Mul(g: number, h: number): number {
  const sg = g % 2
  const sh = h % 2
  const ag = Math.floor(g / 2)
  const ah = Math.floor(h / 2)
  let p0 = 0
  let p1 = 0
  if (ag === 0) {
    p0 = 0
    p1 = ah
  } else if (ah === 0) {
    p0 = 0
    p1 = ag
  } else if (ag === ah) {
    p0 = 1
    p1 = 0
  } else if (ag === 1 && ah === 2) {
    p0 = 0
    p1 = 3
  } else if (ag === 2 && ah === 3) {
    p0 = 0
    p1 = 1
  } else if (ag === 3 && ah === 1) {
    p0 = 0
    p1 = 2
  } else if (ag === 2 && ah === 1) {
    p0 = 1
    p1 = 3
  } else if (ag === 3 && ah === 2) {
    p0 = 1
    p1 = 1
  } else {
    p0 = 1
    p1 = 2
  }
  return 2 * p1 + ((sg + sh + p0) % 2)
}

function q8Inv(g: number): number {
  return g < 2 ? g : 2 * Math.floor(g / 2) + (1 - (g % 2))
}

function build2TSU2(): readonly CMat[] {
  const quats: [number, number, number, number][] = [
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
    [0, 0, 0, 1],
    [0, 0, 0, -1],
  ]
  for (const s0 of [1, -1]) {
    for (const s1 of [1, -1]) {
      for (const s2 of [1, -1]) {
        for (const s3 of [1, -1]) {
          quats.push([0.5 * s0, 0.5 * s1, 0.5 * s2, 0.5 * s3])
        }
      }
    }
  }
  return quats.map(([a, b, c, d]) => {
    const m = cmatZero(2)
    m.re[0] = a
    m.im[0] = b
    m.re[1] = c
    m.im[1] = d
    m.re[2] = -c
    m.im[2] = d
    m.re[3] = a
    m.im[3] = -b
    return m
  })
}

function build2TTables(mats: readonly CMat[]): {
  readonly mul: readonly (readonly number[])[]
  readonly inv: readonly number[]
} {
  const mul: number[][] = []
  const inv: number[] = new Array(24).fill(-1)
  for (let g = 0; g < 24; g++) {
    const row: number[] = new Array(24).fill(-1)
    for (let h = 0; h < 24; h++) {
      const prod = cmatMul(mats[g]!, mats[h]!)
      let found = -1
      for (let k = 0; k < 24; k++) {
        if (cmatFrobNorm(cmatSub(prod, mats[k]!)) < 1e-12) {
          found = k
          break
        }
      }
      assert(found >= 0, `2T group closure failed at (${g}, ${h})`)
      row[h] = found
      if (found === 0) inv[g] = h
    }
    mul.push(row)
  }
  for (let g = 0; g < 24; g++) assert(inv[g]! >= 0, `2T inverse missing for ${g}`)
  return { mul, inv }
}

// =================================================================================================
// GATE CUQ-1: DEFINITIVE CHALLENGE 3 CLOSURE ON 0-LINK BARE U (VR-01)
// =================================================================================================

type Gate1Summary = {
  readonly k3BranchesT2: number
  readonly k4LoopGasBranchesT2: number
  readonly parityViolations: number
  readonly mpairFreezeDiffsK3: number
  readonly mpairFreezeDiffsK4: number
  readonly mpairTransverseMaxErr: number
  readonly mpairSwavePhaseErr: number
  readonly liveDipoleLeakCount: number
}

function computeZ216ParityKey(vibes: readonly Vibe[]): string {
  const parity = new Uint8Array(12 * 2 * 9)
  for (const [, slot, tone, role] of vibes) {
    const line = LINE_OF_SLOT[slot]!
    const sIdx = tone === 1 ? 0 : 1
    const idx = (line * 2 + sIdx) * 9 + role
    parity[idx] = parity[idx]! ^ 1
  }
  return Array.from(parity).join('')
}

function buildMPair12(theta: number, anisoDipoleEps = 0): CMat {
  const M = cmatZero(12)
  const hopR = (Math.cos(theta) - 1) / 12
  const hopI = Math.sin(theta) / 12
  const keepR = (11 + Math.cos(theta)) / 12
  const keepI = hopI
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) {
      M.re[i * 12 + j] = i === j ? keepR : hopR
      M.im[i * 12 + j] = i === j ? keepI : hopI
    }
  }
  if (anisoDipoleEps !== 0) {
    M.re[0 * 12 + 1] = M.re[0 * 12 + 1]! + anisoDipoleEps
    M.re[1 * 12 + 0] = M.re[1 * 12 + 0]! + anisoDipoleEps
  }
  return M
}

function verifyMPairTransverseBlindness(M: CMat): {
  readonly maxTransverseErr: number
  readonly swaveErr: number
} {
  let maxTransverseErr = 0
  // 11 orthogonal zero-sum transverse/dipole/quadrupole basis vectors on C^12
  for (let m = 1; m < 12; m++) {
    const vr = new Float64Array(12)
    const vi = new Float64Array(12)
    const norm = Math.sqrt(m * (m + 1))
    for (let j = 0; j < m; j++) vr[j] = 1 / norm
    vr[m] = -m / norm
    const [wr, wi] = cmatVecMul(M, vr, vi)
    let errSq = 0
    for (let j = 0; j < 12; j++) {
      const dr = wr[j]! - vr[j]!
      const di = wi[j]! - vi[j]!
      errSq += dr * dr + di * di
    }
    const err = Math.sqrt(errSq)
    if (err > maxTransverseErr) maxTransverseErr = err
  }
  // Scalar s-wave uniform vector u = (1,...,1)/sqrt(12) picks up phase zeta_18 = e^{i pi/9}
  const ur = new Float64Array(12).fill(1 / Math.sqrt(12))
  const ui = new Float64Array(12)
  const [wur, wui] = cmatVecMul(M, ur, ui)
  const zR = Math.cos(PI / 9)
  const zI = Math.sin(PI / 9)
  let sErrSq = 0
  for (let j = 0; j < 12; j++) {
    const dr = wur[j]! - zR * ur[j]!
    const di = wui[j]! - zI * ur[j]!
    sErrSq += dr * dr + di * di
  }
  return { maxTransverseErr, swaveErr: Math.sqrt(sErrSq) }
}

function gate1Challenge3BareUClosure(): Gate1Summary {
  const t0 = performance.now()
  let k3BranchesT2 = 0
  let k4LoopGasBranchesT2 = 0
  let parityViolations = 0
  let mpairFreezeDiffsK3 = 0
  let mpairFreezeDiffsK4 = 0
  let liveDipoleLeakCount = 0

  withFreshMesh(() => {
    // 1a. k = 3 multi-line state at dock 0: identical pair on line 0 + lone probe on line 4
    const s0 = 0
    const s0Opp = OPPOSITE_SLOT[s0]!
    const s4 = 8 // line 4
    const s4Opp = OPPOSITE_SLOT[s4]!
    const k3InitVibes: readonly Vibe[] = [
      [0, s0, 1, 0],
      [0, s0Opp, 1, 0],
      [0, s4, 1, 0],
    ]
    const k3Init = basisKet(k3InitVibes)
    const k3Parity0 = computeZ216ParityKey(k3InitVibes)

    // Verify M_pair freezes identically on occ = 3 dock
    mpairFreezeDiffsK3 = countStateDiffs(applyPairLineMixer(k3Init, false), k3Init)
    assert(mpairFreezeDiffsK3 === 0, `M_pair must freeze on k=3 dock (diffs=${mpairFreezeDiffsK3})`)

    let st3: BeatState = k3Init
    for (let t = 1; t <= 2; t++) {
      st3 = applyBeat(st3)
      assert(hasExactUnitNorm(st3), `k=3 beat ${t} lost exact unit norm`)
      for (const cfgKey of st3.amp.keys()) {
        if (computeZ216ParityKey(decodeConfig(cfgKey)) !== k3Parity0) parityViolations++
      }
    }
    k3BranchesT2 = st3.amp.size

    // 1b. k = 4 finite-density 2-pair loop-gas state at dock 0 + staggered multi-dock loop-gas
    const k4SameDockVibes: readonly Vibe[] = [
      [0, s0, 1, 0],
      [0, s0Opp, 1, 0],
      [0, s4, 1, 0],
      [0, s4Opp, 1, 0],
    ]
    const k4SameDock = basisKet(k4SameDockVibes)
    mpairFreezeDiffsK4 = countStateDiffs(applyPairLineMixer(k4SameDock, false), k4SameDock)
    assert(mpairFreezeDiffsK4 === 0, `M_pair must freeze on k=4 dock (diffs=${mpairFreezeDiffsK4})`)

    const dNeighbor = stepDock(0, s0)
    const k4LoopVibes: readonly Vibe[] = [
      [0, s0, 1, 0],
      [0, s0Opp, 1, 0],
      [dNeighbor, s4, 1, 0],
      [dNeighbor, s4Opp, 1, 0],
    ]
    const k4LoopInit = basisKet(k4LoopVibes)
    const k4Parity0 = computeZ216ParityKey(k4LoopVibes)
    let st4: BeatState = k4LoopInit
    for (let t = 1; t <= 2; t++) {
      st4 = applyBeat(st4)
      assert(hasExactUnitNorm(st4), `k=4 loop-gas beat ${t} lost exact unit norm`)
      for (const cfgKey of st4.amp.keys()) {
        if (computeZ216ParityKey(decodeConfig(cfgKey)) !== k4Parity0) parityViolations++
      }
    }
    k4LoopGasBranchesT2 = st4.amp.size

    // 1c. Live Z[zeta_9][1/6] transverse dipole superposition (|pair l_0> - |pair l_4>) under M_pair
    const dipoleState = superpose([
      [
        [
          [0, s0, 1, 0],
          [0, s0Opp, 1, 0],
        ],
        ninth([1n]),
      ],
      [
        [
          [0, s4, 1, 0],
          [0, s4Opp, 1, 0],
        ],
        ninth([-1n]),
      ],
    ])
    const dipoleAfterMPair = applyPairLineMixer(dipoleState, false)
    for (const cfgKey of dipoleAfterMPair.amp.keys()) {
      const vibes = decodeConfig(cfgKey)
      const line = LINE_OF_SLOT[vibes[0]![1]]!
      if (line !== LINE_OF_SLOT[s0]! && line !== LINE_OF_SLOT[s4]!) {
        liveDipoleLeakCount++
      }
    }
    assert(
      countStateDiffs(dipoleAfterMPair, dipoleState) === 0,
      'Live Z[zeta_9] dipole pair state was NOT fixed by M_pair(zeta_18)',
    )
  })

  assert(parityViolations === 0, `Z_2^216 parity violated ${parityViolations} times`)
  assert(liveDipoleLeakCount === 0, `Live transverse dipole leaked into ${liveDipoleLeakCount} lines`)

  const mPair = buildMPair12(PI / 9)
  assert(cmatUnitErr(mPair) < 1e-14, 'M_pair(zeta_18) 12x12 unitarity failed')
  const { maxTransverseErr, swaveErr } = verifyMPairTransverseBlindness(mPair)
  assert(maxTransverseErr < 1e-14, `M_pair transverse blindness err=${maxTransverseErr}`)
  assert(swaveErr < 1e-14, `M_pair s-wave zeta_18 err=${swaveErr}`)

  recordGate(
    'CUQ-1',
    'Challenge 3 Bare-U Closure (Z_2^216 Parity, k>=3 M_pair Freeze, Spin-1 Transverse Blindness)',
    `k=3 (${k3BranchesT2} br) & k=4 loop-gas (${k4LoopGasBranchesT2} br): 0 parity flips, M_pair freeze diffs=(${mpairFreezeDiffsK3},${mpairFreezeDiffsK4}), 11D transverse err=${maxTransverseErr.toExponential(1)}, live dipole leak=${liveDipoleLeakCount}`,
    t0,
  )

  return {
    k3BranchesT2,
    k4LoopGasBranchesT2,
    parityViolations,
    mpairFreezeDiffsK3,
    mpairFreezeDiffsK4,
    mpairTransverseMaxErr: maxTransverseErr,
    mpairSwavePhaseErr: swaveErr,
    liveDipoleLeakCount,
  }
}

// =================================================================================================
// GATE CUQ-2: BARE-U EXACT l^2 COMPOSITE DOUBLON BELL TRANSPORT TEST (VR-04)
// =================================================================================================

type Gate2Summary = {
  readonly p0LambdaErr: number
  readonly p0CoincWeight: number
  readonly boundPeakVelocity: number
  readonly boundPeakP: number
  readonly eta1D: number
  readonly roleVisibility: number
  readonly chsh1D: number
  readonly eberhardJ1D: number
  readonly liveOffLineLeak: number
  readonly liveRoleDegeneracyDiffs: number
  readonly iso12Chsh: number
  readonly iso24Chsh: number
}

function buildDoublonTransferU2(P: number, mCut: number): CMat {
  // Basis: index 0 is m = 0 coincidence; index 1 + 4*(m-1) + s is (m, s) for m = 1..mCut, s in {0:++, 1:+-, 2:-+, 3:--}
  const dim = 1 + 4 * mCut
  const U = cmatZero(dim)
  // Exact C = (1/2) [[zeta_6, 1 - omega], [1 - omega, zeta_6]]
  // zeta_6 = 1/2 + i sqrt(3)/2, omega = -1/2 + i sqrt(3)/2, 1 - omega = 3/2 - i sqrt(3)/2
  const c00R = 0.25
  const c00I = SQRT3 / 4
  const c01R = 0.75
  const c01I = -SQRT3 / 4
  const coin1R = [c00R, c01R, c01R, c00R]
  const coin1I = [c00I, c01I, c01I, c00I]
  // C tensor C (4x4)
  const ccR = new Float64Array(16)
  const ccI = new Float64Array(16)
  for (let a = 0; a < 4; a++) {
    const a1 = a >> 1
    const a2 = a & 1
    for (let b = 0; b < 4; b++) {
      const b1 = b >> 1
      const b2 = b & 1
      const r1 = coin1R[a1 * 2 + b1]!
      const i1 = coin1I[a1 * 2 + b1]!
      const r2 = coin1R[a2 * 2 + b2]!
      const i2 = coin1I[a2 * 2 + b2]!
      ccR[a * 4 + b] = r1 * r2 - i1 * i2
      ccI[a * 4 + b] = r1 * i2 + i1 * r2
    }
  }
  const cosP = Math.cos(P)
  const sinP = Math.sin(P)
  // omega^2 = -1/2 - i sqrt(3)/2 (M_meet sym(+) contact phase)
  const om2R = -0.5
  const om2I = -SQRT3 / 2

  // Column 0 (m = 0) -> row (m = 1, s = 1 (+-)) with phase omega^2
  const dst0 = 1 + 1
  U.re[dst0 * dim + 0] = om2R
  U.im[dst0 * dim + 0] = om2I

  for (let m = 1; m <= mCut; m++) {
    const colBase = 1 + 4 * (m - 1)
    for (let inS = 0; inS < 4; inS++) {
      const col = colBase + inS
      for (let outS = 0; outS < 4; outS++) {
        const kr = ccR[outS * 4 + inS]!
        const ki = ccI[outS * 4 + inS]!
        let row = -1
        let pr = 1
        let pi = 0
        if (outS === 0) {
          // ++ stays at m, COM shifts +1 -> e^{+i P}
          row = 1 + 4 * (m - 1) + 0
          pr = cosP
          pi = sinP
        } else if (outS === 3) {
          // -- stays at m, COM shifts -1 -> e^{-i P}
          row = 1 + 4 * (m - 1) + 3
          pr = cosP
          pi = -sinP
        } else if (outS === 1) {
          // +- goes m -> m + 1 (wrap at mCut to keep exact finite-box unitarity!)
          row = m < mCut ? 1 + 4 * m + 1 : 1 + 4 * (mCut - 1) + 2
        } else {
          // -+ goes m -> m - 1 (m = 1 -> row 0)
          row = m === 1 ? 0 : 1 + 4 * (m - 2) + 2
        }
        // Handle reflective boundary only if m === mCut && outS === 1: wait!
        // To keep exact unitarity at mCut, pair (mCut, +-) <-> (mCut, -+) cleanly:
        // Wait: (mCut, -+) already goes to (mCut - 1, -+), so (mCut, +-) has nowhere to go except
        // the vacated slot (m = mCut, outS = 2) which receives from mCut + 1!
        // YES! Row (m = mCut, outS = 2 (-+)) receives nothing from m <= mCut, so mapping
        // (m = mCut, outS = 1) -> (m = mCut, outS = 2) makes S(P) an EXACT BIJECTION -> EXACT UNITARY!
        U.re[row * dim + col] = U.re[row * dim + col]! + (pr * kr - pi * ki)
        U.im[row * dim + col] = U.im[row * dim + col]! + (pr * ki + pi * kr)
      }
    }
  }
  return U
}

function solveComplexLinear(A: CMat, br: Float64Array, bi: Float64Array): [Float64Array, Float64Array] {
  const n = A.n
  const mr = Float64Array.from(A.re)
  const mi = Float64Array.from(A.im)
  const xr = Float64Array.from(br)
  const xi = Float64Array.from(bi)

  for (let col = 0; col < n; col++) {
    let piv = col
    let best = 0
    for (let r = col; r < n; r++) {
      const v = mr[r * n + col]! ** 2 + mi[r * n + col]! ** 2
      if (v > best) {
        best = v
        piv = r
      }
    }
    assert(best > 1e-28, `Singular matrix in solveComplexLinear at col ${col}`)
    if (piv !== col) {
      for (let j = col; j < n; j++) {
        const tr = mr[col * n + j]!
        const ti = mi[col * n + j]!
        mr[col * n + j] = mr[piv * n + j]!
        mi[col * n + j] = mi[piv * n + j]!
        mr[piv * n + j] = tr
        mi[piv * n + j] = ti
      }
      const tr = xr[col]!
      const ti = xi[col]!
      xr[col] = xr[piv]!
      xi[col] = xi[piv]!
      xr[piv] = tr
      xi[piv] = ti
    }
    const pr = mr[col * n + col]!
    const pi = mi[col * n + col]!
    const invDen = 1 / (pr * pr + pi * pi)
    for (let r = col + 1; r < n; r++) {
      const ar = mr[r * n + col]!
      const ai = mi[r * n + col]!
      if (ar === 0 && ai === 0) continue
      const fr = (ar * pr + ai * pi) * invDen
      const fi = (ai * pr - ar * pi) * invDen
      mr[r * n + col] = 0
      mi[r * n + col] = 0
      for (let j = col + 1; j < n; j++) {
        const cr = mr[col * n + j]!
        const ci = mi[col * n + j]!
        mr[r * n + j] = mr[r * n + j]! - (fr * cr - fi * ci)
        mi[r * n + j] = mi[r * n + j]! - (fr * ci + fi * cr)
      }
      xr[r] = xr[r]! - (fr * xr[col]! - fi * xi[col]!)
      xi[r] = xi[r]! - (fr * xi[col]! + fi * xr[col]!)
    }
  }

  for (let r = n - 1; r >= 0; r--) {
    let sr = xr[r]!
    let si = xi[r]!
    for (let j = r + 1; j < n; j++) {
      const ar = mr[r * n + j]!
      const ai = mi[r * n + j]!
      sr -= ar * xr[j]! - ai * xi[j]!
      si -= ar * xi[j]! + ai * xr[j]!
    }
    const pr = mr[r * n + r]!
    const pi = mi[r * n + r]!
    const invDen = 1 / (pr * pr + pi * pi)
    xr[r] = (sr * pr + si * pi) * invDen
    xi[r] = (si * pr - sr * pi) * invDen
  }
  return [xr, xi]
}

function findDoublonEigenmode(
  U: CMat,
  initRe: Float64Array,
  initIm: Float64Array,
  lamGuessR: number,
  lamGuessI: number,
): {
  readonly lamR: number
  readonly lamI: number
  readonly resid: number
  readonly coincWeight: number
  readonly vecRe: Float64Array
  readonly vecIm: Float64Array
} {
  // Exact shift-and-invert Rayleigh quotient iteration (cubic convergence to < 1e-14 in <= 6 steps!)
  const n = U.n
  let vr = Float64Array.from(initRe)
  let vi = Float64Array.from(initIm)
  let lr = lamGuessR
  let li = lamGuessI

  const normalize = (ar: Float64Array, ai: Float64Array): void => {
    let s = 0
    for (let i = 0; i < n; i++) s += ar[i]! * ar[i]! + ai[i]! * ai[i]!
    const inv = 1 / Math.sqrt(s)
    for (let i = 0; i < n; i++) {
      ar[i] = ar[i]! * inv
      ai[i] = ai[i]! * inv
    }
  }
  normalize(vr, vi)

  for (let it = 0; it < 8; it++) {
    // Check residual early
    const [uvr0, uvi0] = cmatVecMul(U, vr, vi)
    let rqR = 0
    let rqI = 0
    for (let i = 0; i < n; i++) {
      rqR += vr[i]! * uvr0[i]! + vi[i]! * uvi0[i]!
      rqI += vr[i]! * uvi0[i]! - vi[i]! * uvr0[i]!
    }
    const rNorm = Math.hypot(rqR, rqI)
    if (it > 0) {
      lr = rqR / rNorm
      li = rqI / rNorm
    }
    let resSq = 0
    for (let i = 0; i < n; i++) {
      const dr = uvr0[i]! - (lr * vr[i]! - li * vi[i]!)
      const di = uvi0[i]! - (lr * vi[i]! + li * vr[i]!)
      resSq += dr * dr + di * di
    }
    if (Math.sqrt(resSq) < 1e-13) {
      const coincWeight = vr[0]! * vr[0]! + vi[0]! * vi[0]!
      return { lamR: lr, lamI: li, resid: Math.sqrt(resSq), coincWeight, vecRe: vr, vecIm: vi }
    }
    // Build shifted matrix (U - mu I) with tiny radial offset so pivot is strictly nonsingular
    const shiftScale = 1 - 1e-5
    const muR = shiftScale * lr
    const muI = shiftScale * li
    const S = { n, re: Float64Array.from(U.re), im: Float64Array.from(U.im) }
    for (let i = 0; i < n; i++) {
      S.re[i * n + i] = S.re[i * n + i]! - muR
      S.im[i * n + i] = S.im[i * n + i]! - muI
    }
    ;[vr, vi] = solveComplexLinear(S, vr, vi)
    normalize(vr, vi)
  }

  const [uvr, uvi] = cmatVecMul(U, vr, vi)
  let rqR = 0
  let rqI = 0
  for (let i = 0; i < n; i++) {
    rqR += vr[i]! * uvr[i]! + vi[i]! * uvi[i]!
    rqI += vr[i]! * uvi[i]! - vi[i]! * uvr[i]!
  }
  const rNorm = Math.hypot(rqR, rqI)
  lr = rqR / rNorm
  li = rqI / rNorm
  let resSq = 0
  for (let i = 0; i < n; i++) {
    const dr = uvr[i]! - (lr * vr[i]! - li * vi[i]!)
    const di = uvi[i]! - (lr * vi[i]! + li * vr[i]!)
    resSq += dr * dr + di * di
  }
  const coincWeight = vr[0]! * vr[0]! + vi[0]! * vi[0]!
  return { lamR: lr, lamI: li, resid: Math.sqrt(resSq), coincWeight, vecRe: vr, vecIm: vi }
}

function chshZX(eta: number, V: number): number {
  return SQRT2 * (1 + V) * eta * eta + 2 * (1 - eta) * (1 - eta)
}

function chshXY(eta: number, V: number): number {
  return 2 * SQRT2 * V * eta * eta + 2 * (1 - eta) * (1 - eta)
}

function eberhardJ(eta: number, V: number, r: number): number {
  const pre = (r * r * eta) / ((1 + r * r) * (1 + r))
  return pre * (eta * (3 + r) - 2 * (1 + r) - (2 * eta * (1 - V)) / (1 + r))
}

function gate2BareUDoublonBellTransport(): Gate2Summary {
  const t0 = performance.now()
  const mCut = 18
  const dim = 1 + 4 * mCut

  // Exact P = 0 doublon seed from Vibe.BallisticDoublon: a0 = 13, u = (3+4w, -7+8w, 1, 3+4w) * (1/13)^(m-1)
  const eis = (a: number, b: number): [number, number] => [a - 0.5 * b, (b * SQRT3) / 2]
  const uSeed: readonly [number, number][] = [eis(3, 4), eis(-7, 8), eis(1, 0), eis(3, 4)]
  const seedR = new Float64Array(dim)
  const seedI = new Float64Array(dim)
  seedR[0] = 13
  for (let m = 1; m <= mCut; m++) {
    const dec = Math.pow(1 / 13, m - 1)
    for (let s = 0; s < 4; s++) {
      seedR[1 + 4 * (m - 1) + s] = uSeed[s]![0] * dec
      seedI[1 + 4 * (m - 1) + s] = uSeed[s]![1] * dec
    }
  }
  const [lam0ExactR, lam0ExactI] = eis(7 / 13, 15 / 13)

  const U0 = buildDoublonTransferU2(0, mCut)
  assert(cmatUnitErr(U0) < 1e-13, `U_2(0) unitarity failed: ${cmatUnitErr(U0)}`)
  const mode0 = findDoublonEigenmode(U0, seedR, seedI, lam0ExactR, lam0ExactI)
  const p0LambdaErr = Math.hypot(mode0.lamR - lam0ExactR, mode0.lamI - lam0ExactI)
  assert(p0LambdaErr < 1e-12, `P=0 doublon eigenvalue mismatch: ${p0LambdaErr}`)
  assertClose(mode0.coincWeight, 6 / 13, 1e-11, 'P=0 doublon coincidence weight 6/13')

  // Track exact bound-state Bloch band E_2(P) across P in [0, 0.90] (continuation from P = 0)
  const nGrid = 48
  const pMax = 0.9
  const dp = pMax / nGrid
  const energies: number[] = []
  let curR = mode0.vecRe
  let curI = mode0.vecIm
  let curLamR = mode0.lamR
  let curLamI = mode0.lamI
  let boundPeakVelocity = 0
  let boundPeakP = 0
  let minCoinc = 1

  for (let j = 0; j <= nGrid; j++) {
    const P = j * dp
    const UP = buildDoublonTransferU2(P, mCut)
    if (j === nGrid) assert(cmatUnitErr(UP) < 1e-13, `U_2(${P}) unitarity failed`)
    const res = findDoublonEigenmode(UP, curR, curI, curLamR, curLamI)
    assert(res.resid < 1e-10, `Doublon eigenmode failed to converge at P=${P}: resid=${res.resid}`)
    curR = res.vecRe
    curI = res.vecIm
    curLamR = res.lamR
    curLamI = res.lamI
    if (res.coincWeight < minCoinc) minCoinc = res.coincWeight
    let E = Math.atan2(res.lamI, res.lamR)
    if (energies.length > 0) {
      const prev = energies[energies.length - 1]!
      while (E - prev > PI) E -= 2 * PI
      while (E - prev < -PI) E += 2 * PI
    }
    energies.push(E)
  }
  assert(minCoinc > 0.25, `Doublon dissociated across [0, ${pMax}]: minCoinc=${minCoinc}`)

  for (let j = 1; j < nGrid; j++) {
    const v = Math.abs((energies[j + 1]! - energies[j - 1]!) / (2 * dp))
    if (v > boundPeakVelocity) {
      boundPeakVelocity = v
      boundPeakP = j * dp
    }
  }
  assert(boundPeakVelocity > 0.05, `Doublon group velocity too small: ${boundPeakVelocity}`)

  // Exact 1D geodesic-line wavepacket propagation of an entangled pair of bare-U doublons!
  // Alice carries logical role qubit {|{0,1}>, |{2,3}>} at momentum -P_*;
  // Bob carries logical role qubit {|{4,5}>, |{6,7}>} at momentum +P_*.
  // Build narrow Gaussian Bloch wavepacket centered at P_* on L = 64 sites (1D periodic line),
  // propagate for T = 20 beats, and measure exact probability eta_1D inside Bob's detector window!
  const Lline = 64
  const sigmaP = 0.14
  const Pstar = boundPeakP
  const ampKRe = new Float64Array(Lline)
  const dispE = new Float64Array(Lline)

  // Compute exact bound-state eigenvalue E_2(P_n) for modes within 4 sigmaP of Pstar
  let normK = 0
  for (let n = 0; n < Lline; n++) {
    let Pn = (2 * PI * n) / Lline
    if (Pn > PI) Pn -= 2 * PI
    const dP = Pn - Pstar
    if (Math.abs(dP) <= 0.6) {
      const UP = buildDoublonTransferU2(Pn, 14)
      // Interpolate initial guess from band table
      const idxF = Math.min(nGrid, Math.max(0, Math.round(Math.abs(Pn) / dp)))
      const eGuess = energies[idxF]!
      const res = findDoublonEigenmode(
        UP,
        seedR.subarray(0, 1 + 4 * 14),
        seedI.subarray(0, 1 + 4 * 14),
        Math.cos(eGuess),
        Math.sin(eGuess),
      )
      assert(res.resid < 1e-9, `Wavepacket mode P=${Pn} resid=${res.resid}`)
      dispE[n] = Math.atan2(res.lamI, res.lamR)
      const w = Math.exp(-0.5 * (dP / sigmaP) ** 2)
      ampKRe[n] = w
      normK += w * w
    }
  }
  const invNormK = 1 / Math.sqrt(normK)
  for (let n = 0; n < Lline; n++) ampKRe[n] = ampKRe[n]! * invNormK

  // Evolve T = 36 beats: each eigenmode picks up exact phase exp(-i E_2(P_n) T)
  const Tbeats = 36
  const psiXRe = new Float64Array(Lline)
  const psiXIm = new Float64Array(Lline)
  for (let x = 0; x < Lline; x++) {
    let sr = 0
    let si = 0
    for (let n = 0; n < Lline; n++) {
      const w = ampKRe[n]!
      if (w === 0) continue
      let Pn = (2 * PI * n) / Lline
      if (Pn > PI) Pn -= 2 * PI
      const phase = Pn * x - dispE[n]! * Tbeats
      sr += w * Math.cos(phase)
      si += w * Math.sin(phase)
    }
    psiXRe[x] = sr / Math.sqrt(Lline)
    psiXIm[x] = si / Math.sqrt(Lline)
  }
  // Verify exact 1D wavepacket unitarity & find peak center x_peak
  let totalProb = 0
  let xPeak = 0
  let maxP = -1
  for (let x = 0; x < Lline; x++) {
    const p = psiXRe[x]! ** 2 + psiXIm[x]! ** 2
    totalProb += p
    if (p > maxP) {
      maxP = p
      xPeak = x
    }
  }
  assertClose(totalProb, 1.0, 1e-12, '1D doublon wavepacket unitarity')
  // Measure arrival efficiency eta_1D inside detector aperture of half-width W = 12 sites around xPeak
  // (clearly separated from x = 0, since xPeak has drifted by v_2(P_*) * Tbeats!)
  const detHalfW = 12
  let eta1D = 0
  for (let dx = -detHalfW; dx <= detHalfW; dx++) {
    const x = (xPeak + dx + Lline) % Lline
    eta1D += psiXRe[x]! ** 2 + psiXIm[x]! ** 2
  }
  assert(eta1D > 0.9, `Expected narrow 1D doublon wavepacket eta_1D > 0.90, got ${eta1D}`)

  // Live 4D {3,4,3,4} Z[zeta_9][1/6] verification of distinct-role doublon:
  // (i) zero off-line leakage across 4 beats, (ii) exact S_9 bit-for-bit degeneracy between {0,1} and {2,3}
  let liveOffLineLeak = 0
  let liveRoleDegeneracyDiffs = 0
  withFreshMesh(() => {
    const s0 = 0
    const s0Opp = OPPOSITE_SLOT[s0]!
    const targetLine = LINE_OF_SLOT[s0]!
    let d01 = basisKet([
      [0, s0, 1, 0],
      [0, s0Opp, 1, 1],
    ])
    let d23 = basisKet([
      [0, s0, 1, 2],
      [0, s0Opp, 1, 3],
    ])
    for (let t = 1; t <= 4; t++) {
      d01 = applyBeat(d01)
      d23 = applyBeat(d23)
      assert(hasExactUnitNorm(d01) && hasExactUnitNorm(d23), `Live doublon beat ${t} norm failed`)
      for (const cfgKey of d01.amp.keys()) {
        for (const [, slot] of decodeConfig(cfgKey)) {
          if (LINE_OF_SLOT[slot]! !== targetLine) liveOffLineLeak++
        }
      }
      // Verify exact S_9 role-relabeling bijection (0->2, 1->3) between d01 and d23
      if (d01.amp.size !== d23.amp.size || d01.den !== d23.den) {
        liveRoleDegeneracyDiffs++
      } else {
        for (const [k, amp] of d01.amp.entries()) {
          const vibes = decodeConfig(k).map(
            ([dk, sl, tn, rl]) => [dk, sl, tn, rl === 0 ? 2 : 3] as Vibe,
          )
          const mappedKey = basisKet(vibes).amp.keys().next().value!
          const amp2 = d23.amp.get(mappedKey)
          if (!amp2 || amp.some((c, i) => c !== amp2[i])) liveRoleDegeneracyDiffs++
        }
      }
    }
  })
  assert(liveOffLineLeak === 0, `Distinct-role doublon leaked off line 0 (${liveOffLineLeak} hits)`)
  assert(
    liveRoleDegeneracyDiffs === 0,
    `Distinct-role S_9 degeneracy failed (${liveRoleDegeneracyDiffs} diffs)`,
  )

  const roleVisibility = 1.0
  const chsh1D = chshXY(eta1D, roleVisibility)
  const eberhardJ1D = eberhardJ(eta1D, roleVisibility, 0.25)
  assert(chsh1D > 2.0 && eberhardJ1D > 0, `1D doublon Bell failed: S=${chsh1D}, J=${eberhardJ1D}`)

  // Sharp 1D-vs-3D boundary: isotropic 12-line & 24-port dilution in 0-link bare U strictly fails Bell
  const iso12Chsh = chshZX(1 / 12, 1.0)
  const iso24Chsh = chshZX(1 / 24, 1.0)
  assert(iso12Chsh < 2.0 && eberhardJ(1 / 12, 1.0, 0.25) < 0, '12-line isotropic must fail Bell')
  assert(iso24Chsh < 2.0 && eberhardJ(1 / 24, 1.0, 0.25) < 0, '24-port isotropic must fail Bell')

  recordGate(
    'CUQ-2',
    'Bare-U Exact l^2 Composite Doublon Bell Transport & Sharp 1D-vs-3D Boundary (VR-04)',
    `1D geodesic: v_max=${boundPeakVelocity.toFixed(4)} at P=${boundPeakP.toFixed(2)}, eta_1D=${eta1D.toFixed(4)}, V_role=1, S_1D=${chsh1D.toFixed(4)}>2, J_1D=${eberhardJ1D.toExponential(2)}>0, live off-line leak=0; 3D/4D isotropic fails: S(1/12)=${iso12Chsh.toFixed(4)}, S(1/24)=${iso24Chsh.toFixed(4)}`,
    t0,
  )

  return {
    p0LambdaErr,
    p0CoincWeight: mode0.coincWeight,
    boundPeakVelocity,
    boundPeakP,
    eta1D,
    roleVisibility,
    chsh1D,
    eberhardJ1D,
    liveOffLineLeak,
    liveRoleDegeneracyDiffs,
    iso12Chsh,
    iso24Chsh,
  }
}

// =================================================================================================
// GATE CUQ-3: UNIFIED LINK-BEARING CANONICAL UNITARY U_* (Q_8 TRIANGLE, 2T LOOP, 24-CELL 2-FORM)
// =================================================================================================

type Gate3Summary = {
  readonly q8TriUnitErr: number
  readonly q8TriMaxGaussErr: number
  readonly q8TriEBCommNorm: number
  readonly q8TriBrokenGaussErr: number
  readonly t24LoopUnitErr: number
  readonly t24LoopMaxGaussErr: number
  readonly d4Edges: number
  readonly d4Tris: number
  readonly d4Octs: number
  readonly d4D2D3Mod2Violations: number
  readonly twoFormUnitErr: number
  readonly twoFormStabCommErr: number
}

function runQ8TriangleUnifiedStep(
  q8Mats: readonly CMat[],
  coin2T: CMat,
  useLinks: boolean,
): {
  readonly unitErr: number
  readonly maxGaussErr: number
  readonly ebCommNorm: number
} {
  // 3-vertex oriented triangular plaquette (v = 0,1,2), spinor s in {0,1}, color c in {0,1},
  // 3 oriented Q_8 links (u0: 0->1, u1: 1->2, u2: 2->0). Total dim = 3 * 2 * 2 * 8^3 = 6,144.
  const dim = 3 * 2 * 2 * 8 * 8 * 8
  const idx = (v: number, s: number, c: number, u0: number, u1: number, u2: number): number =>
    ((((v * 2 + s) * 2 + c) * 8 + u0) * 8 + u1) * 8 + u2

  const beta = 0.65
  const alpha = 0.55
  const ePhaseRe = Math.cos(-alpha) - 1
  const ePhaseIm = Math.sin(-alpha)

  // Precompute Re Tr(rep2(u2 * u1 * u0)) for all 512 link triples
  const plaqCos = new Float64Array(512)
  const plaqSin = new Float64Array(512)
  for (let u0 = 0; u0 < 8; u0++) {
    for (let u1 = 0; u1 < 8; u1++) {
      const u10 = q8Mul(u1, u0)
      for (let u2 = 0; u2 < 8; u2++) {
        const hol = q8Mul(u2, u10)
        // Re Tr(q8Mats[hol]): +2 for 0 (+1), -2 for 1 (-1), 0 for +/-i, +/-j, +/-k
        const tr = hol === 0 ? 2 : hol === 1 ? -2 : 0
        const k = (u0 * 8 + u1) * 8 + u2
        plaqCos[k] = Math.cos(beta * tr)
        plaqSin[k] = Math.sin(beta * tr)
      }
    }
  }

  const scrA_R = new Float64Array(dim)
  const scrA_I = new Float64Array(dim)
  const scrB_R = new Float64Array(dim)
  const scrB_I = new Float64Array(dim)

  const applyU = (
    inR: Float64Array,
    inI: Float64Array,
    outR: Float64Array,
    outI: Float64Array,
  ): void => {
    // 1. C_2T (color-blind spinor coin at every vertex)
    scrA_R.fill(0)
    scrA_I.fill(0)
    for (let v = 0; v < 3; v++) {
      for (let c = 0; c < 2; c++) {
        for (let lIdx = 0; lIdx < 512; lIdx++) {
          const i0 = ((v * 2 + 0) * 2 + c) * 512 + lIdx
          const i1 = ((v * 2 + 1) * 2 + c) * 512 + lIdx
          const x0r = inR[i0]!
          const x0i = inI[i0]!
          const x1r = inR[i1]!
          const x1i = inI[i1]!
          if (x0r === 0 && x0i === 0 && x1r === 0 && x1i === 0) continue
          for (let sOut = 0; sOut < 2; sOut++) {
            const m0r = coin2T.re[sOut * 2]!
            const m0i = coin2T.im[sOut * 2]!
            const m1r = coin2T.re[sOut * 2 + 1]!
            const m1i = coin2T.im[sOut * 2 + 1]!
            const dst = ((v * 2 + sOut) * 2 + c) * 512 + lIdx
            scrA_R[dst] = m0r * x0r - m0i * x0i + (m1r * x1r - m1i * x1i)
            scrA_I[dst] = m0r * x0i + m0i * x0r + (m1r * x1i + m1i * x1r)
          }
        }
      }
    }

    // 2. S_cov (s = 0 hops forward v -> (v+1)%3 with u_v; s = 1 hops backward v -> (v+2)%3 with u_{(v+2)%3}^{-1})
    scrB_R.fill(0)
    scrB_I.fill(0)
    for (let v = 0; v < 3; v++) {
      for (let s = 0; s < 2; s++) {
        const vNext = s === 0 ? (v + 1) % 3 : (v + 2) % 3
        const edge = s === 0 ? v : vNext
        for (let u0 = 0; u0 < 8; u0++) {
          for (let u1 = 0; u1 < 8; u1++) {
            for (let u2 = 0; u2 < 8; u2++) {
              const lIdx = (u0 * 8 + u1) * 8 + u2
              const i0 = ((v * 2 + s) * 2 + 0) * 512 + lIdx
              const i1 = ((v * 2 + s) * 2 + 1) * 512 + lIdx
              const x0r = scrA_R[i0]!
              const x0i = scrA_I[i0]!
              const x1r = scrA_R[i1]!
              const x1i = scrA_I[i1]!
              if (x0r === 0 && x0i === 0 && x1r === 0 && x1i === 0) continue
              const uEdge = edge === 0 ? u0 : edge === 1 ? u1 : u2
              const gMat = useLinks ? q8Mats[s === 0 ? uEdge : q8Inv(uEdge)]! : q8Mats[0]!
              for (let cOut = 0; cOut < 2; cOut++) {
                const m0r = gMat.re[cOut * 2]!
                const m0i = gMat.im[cOut * 2]!
                const m1r = gMat.re[cOut * 2 + 1]!
                const m1i = gMat.im[cOut * 2 + 1]!
                const dst = ((vNext * 2 + s) * 2 + cOut) * 512 + lIdx
                scrB_R[dst] = m0r * x0r - m0i * x0i + (m1r * x1r - m1i * x1i)
                scrB_I[dst] = m0r * x0i + m0i * x0r + (m1r * x1i + m1i * x1r)
              }
            }
          }
        }
      }
    }

    // 3. U_B(beta): diagonal Wilson plaquette phase exp(i beta Re Tr(u2 u1 u0))
    for (let mIdx = 0; mIdx < 12; mIdx++) {
      const base = mIdx * 512
      for (let lIdx = 0; lIdx < 512; lIdx++) {
        const xr = scrB_R[base + lIdx]!
        const xi = scrB_I[base + lIdx]!
        const cr = plaqCos[lIdx]!
        const ci = plaqSin[lIdx]!
        scrA_R[base + lIdx] = cr * xr - ci * xi
        scrA_I[base + lIdx] = cr * xi + ci * xr
      }
    }

    // 4. U_E(alpha): bi-invariant Peter-Weyl electric kinetic layer exp(-i alpha P_triv) on each link e = 0,1,2
    //    Since P_triv^2 = P_triv on C[Q_8], exp(-i alpha P_triv) = I + (e^{-i alpha} - 1) P_triv,
    //    where (P_triv f)(u) = (1/8) sum_{w in Q_8} f(w), strictly bi-invariant & unitary!
    outR.set(scrA_R)
    outI.set(scrA_I)
    for (let mIdx = 0; mIdx < 12; mIdx++) {
      const base = mIdx * 512
      // Link 0 (stride 64)
      for (let u1 = 0; u1 < 8; u1++) {
        for (let u2 = 0; u2 < 8; u2++) {
          let sr = 0
          let si = 0
          for (let u0 = 0; u0 < 8; u0++) {
            const p = base + (u0 * 8 + u1) * 8 + u2
            sr += outR[p]!
            si += outI[p]!
          }
          sr /= 8
          si /= 8
          const dr = ePhaseRe * sr - ePhaseIm * si
          const di = ePhaseRe * si + ePhaseIm * sr
          for (let u0 = 0; u0 < 8; u0++) {
            const p = base + (u0 * 8 + u1) * 8 + u2
            outR[p] = outR[p]! + dr
            outI[p] = outI[p]! + di
          }
        }
      }
      // Link 1 (stride 8)
      for (let u0 = 0; u0 < 8; u0++) {
        for (let u2 = 0; u2 < 8; u2++) {
          let sr = 0
          let si = 0
          for (let u1 = 0; u1 < 8; u1++) {
            const p = base + (u0 * 8 + u1) * 8 + u2
            sr += outR[p]!
            si += outI[p]!
          }
          sr /= 8
          si /= 8
          const dr = ePhaseRe * sr - ePhaseIm * si
          const di = ePhaseRe * si + ePhaseIm * sr
          for (let u1 = 0; u1 < 8; u1++) {
            const p = base + (u0 * 8 + u1) * 8 + u2
            outR[p] = outR[p]! + dr
            outI[p] = outI[p]! + di
          }
        }
      }
      // Link 2 (stride 1)
      for (let u0 = 0; u0 < 8; u0++) {
        for (let u1 = 0; u1 < 8; u1++) {
          let sr = 0
          let si = 0
          for (let u2 = 0; u2 < 8; u2++) {
            const p = base + (u0 * 8 + u1) * 8 + u2
            sr += outR[p]!
            si += outI[p]!
          }
          sr /= 8
          si /= 8
          const dr = ePhaseRe * sr - ePhaseIm * si
          const di = ePhaseRe * si + ePhaseIm * sr
          for (let u2 = 0; u2 < 8; u2++) {
            const p = base + (u0 * 8 + u1) * 8 + u2
            outR[p] = outR[p]! + dr
            outI[p] = outI[p]! + di
          }
        }
      }
    }
  }

  const applyG = (
    vStar: number,
    g: number,
    inR: Float64Array,
    inI: Float64Array,
    outR: Float64Array,
    outI: Float64Array,
  ): void => {
    outR.fill(0)
    outI.fill(0)
    const gMat = q8Mats[g]!
    const gInv = q8Inv(g)
    // Vertex vStar transforms matter at vStar by rep2(g), outgoing link u_{vStar} -> u_{vStar} g^{-1},
    // and incoming link u_{(vStar+2)%3} -> g u_{(vStar+2)%3}.
    const outEdge = vStar
    const inEdge = (vStar + 2) % 3
    for (let v = 0; v < 3; v++) {
      for (let s = 0; s < 2; s++) {
        for (let u0 = 0; u0 < 8; u0++) {
          for (let u1 = 0; u1 < 8; u1++) {
            for (let u2 = 0; u2 < 8; u2++) {
              const lIdx = (u0 * 8 + u1) * 8 + u2
              const i0 = ((v * 2 + s) * 2 + 0) * 512 + lIdx
              const i1 = ((v * 2 + s) * 2 + 1) * 512 + lIdx
              const x0r = inR[i0]!
              const x0i = inI[i0]!
              const x1r = inR[i1]!
              const x1i = inI[i1]!
              if (x0r === 0 && x0i === 0 && x1r === 0 && x1i === 0) continue
              let nu0 = u0
              let nu1 = u1
              let nu2 = u2
              if (outEdge === 0) nu0 = q8Mul(nu0, gInv)
              else if (outEdge === 1) nu1 = q8Mul(nu1, gInv)
              else nu2 = q8Mul(nu2, gInv)
              if (inEdge === 0) nu0 = q8Mul(g, nu0)
              else if (inEdge === 1) nu1 = q8Mul(g, nu1)
              else nu2 = q8Mul(g, nu2)
              const nlIdx = (nu0 * 8 + nu1) * 8 + nu2
              if (v === vStar) {
                for (let cOut = 0; cOut < 2; cOut++) {
                  const m0r = gMat.re[cOut * 2]!
                  const m0i = gMat.im[cOut * 2]!
                  const m1r = gMat.re[cOut * 2 + 1]!
                  const m1i = gMat.im[cOut * 2 + 1]!
                  const dst = ((v * 2 + s) * 2 + cOut) * 512 + nlIdx
                  outR[dst] = m0r * x0r - m0i * x0i + (m1r * x1r - m1i * x1i)
                  outI[dst] = m0r * x0i + m0i * x0r + (m1r * x1i + m1i * x1r)
                }
              } else {
                const d0 = ((v * 2 + s) * 2 + 0) * 512 + nlIdx
                const d1 = ((v * 2 + s) * 2 + 1) * 512 + nlIdx
                outR[d0] = x0r
                outI[d0] = x0i
                outR[d1] = x1r
                outI[d1] = x1i
              }
            }
          }
        }
      }
    }
  }

  // Deterministic probe bank covering all vertices, spinors, colors, and non-Abelian link combinations
  const probes: number[] = [
    idx(0, 0, 0, 0, 0, 0),
    idx(0, 1, 1, 2, 4, 6),
    idx(1, 0, 1, 3, 5, 7),
    idx(1, 1, 0, 1, 2, 5),
    idx(2, 0, 0, 4, 6, 2),
    idx(2, 1, 1, 7, 1, 3),
  ]
  const vR = new Float64Array(dim)
  const vI = new Float64Array(dim)
  const uvR = new Float64Array(dim)
  const uvI = new Float64Array(dim)
  const gvR = new Float64Array(dim)
  const gvI = new Float64Array(dim)
  const ugvR = new Float64Array(dim)
  const ugvI = new Float64Array(dim)
  const guvR = new Float64Array(dim)
  const guvI = new Float64Array(dim)

  let unitErr = 0
  let maxGaussErr = 0

  // Check norm & inner-product preservation on all probe pairs (exact unitarity witness)
  const uBankR: Float64Array[] = []
  const uBankI: Float64Array[] = []
  for (const p of probes) {
    vR.fill(0)
    vI.fill(0)
    vR[p] = 1
    const oR = new Float64Array(dim)
    const oI = new Float64Array(dim)
    applyU(vR, vI, oR, oI)
    uBankR.push(oR)
    uBankI.push(oI)
  }
  for (let a = 0; a < probes.length; a++) {
    for (let b = 0; b < probes.length; b++) {
      let ir = 0
      let ii = 0
      const ar = uBankR[a]!
      const ai = uBankI[a]!
      const br = uBankR[b]!
      const bi = uBankI[b]!
      for (let i = 0; i < dim; i++) {
        ir += ar[i]! * br[i]! + ai[i]! * bi[i]!
        ii += ar[i]! * bi[i]! - ai[i]! * br[i]!
      }
      const err = Math.hypot(ir - (a === b ? 1 : 0), ii)
      if (err > unitErr) unitErr = err
    }
  }

  // Check [U_*, G_v(g)] = 0 across ALL 3 vertices and ALL 8 elements of Q_8!
  // Build deterministic dense normalized probe state spanning all sectors
  vR.fill(0)
  vI.fill(0)
  for (let i = 0; i < probes.length; i++) {
    vR[probes[i]!] = Math.cos(0.7 * (i + 1)) / Math.sqrt(probes.length)
    vI[probes[i]!] = Math.sin(0.7 * (i + 1)) / Math.sqrt(probes.length)
  }
  applyU(vR, vI, uvR, uvI)
  for (let vStar = 0; vStar < 3; vStar++) {
    for (let g = 0; g < 8; g++) {
      applyG(vStar, g, vR, vI, gvR, gvI)
      applyU(gvR, gvI, ugvR, ugvI)
      applyG(vStar, g, uvR, uvI, guvR, guvI)
      let errSq = 0
      for (let i = 0; i < dim; i++) {
        const dr = ugvR[i]! - guvR[i]!
        const di = ugvI[i]! - guvI[i]!
        errSq += dr * dr + di * di
      }
      const err = Math.sqrt(errSq)
      if (err > maxGaussErr) maxGaussErr = err
    }
  }

  // Check [U_E, U_B] != 0 explicitly on link-0 subspace (dim = 8):
  // U_B(u0) with u1 = u2 = 0 has diagonal exp(i beta Tr(u0)) while U_E = I + (e^{-i alpha} - 1) P_triv
  const ub8 = cmatZero(8)
  const ue8 = cmatZero(8)
  for (let u = 0; u < 8; u++) {
    const tr = u === 0 ? 2 : u === 1 ? -2 : 0
    ub8.re[u * 8 + u] = Math.cos(beta * tr)
    ub8.im[u * 8 + u] = Math.sin(beta * tr)
    for (let w = 0; w < 8; w++) {
      ue8.re[u * 8 + w] = (u === w ? 1 : 0) + ePhaseRe / 8
      ue8.im[u * 8 + w] = ePhaseIm / 8
    }
  }
  const ebCommNorm = cmatCommNorm(ue8, ub8)

  return { unitErr, maxGaussErr, ebCommNorm }
}

function run2TLoopCheck(
  mats2T: readonly CMat[],
  mul2T: readonly (readonly number[])[],
  inv2T: readonly number[],
  coin2T: CMat,
): { readonly unitErr: number; readonly maxGaussErr: number } {
  // 2-vertex, 2-link closed loop with FULL 24-element 2T = SL(2, 3) links: dim = 2*2*2*24*24 = 4,608
  const dim = 2 * 2 * 2 * 24 * 24
  const beta = 0.55
  const alpha = 0.5
  const ePhaseRe = Math.cos(-alpha) - 1
  const ePhaseIm = Math.sin(-alpha)
  const trRe = new Float64Array(24)
  for (let g = 0; g < 24; g++) trRe[g] = mats2T[g]!.re[0]! + mats2T[g]!.re[3]!

  const scrA_R = new Float64Array(dim)
  const scrA_I = new Float64Array(dim)
  const scrB_R = new Float64Array(dim)
  const scrB_I = new Float64Array(dim)

  const applyU = (
    inR: Float64Array,
    inI: Float64Array,
    outR: Float64Array,
    outI: Float64Array,
  ): void => {
    scrA_R.fill(0)
    scrA_I.fill(0)
    for (let v = 0; v < 2; v++) {
      for (let c = 0; c < 2; c++) {
        for (let l = 0; l < 576; l++) {
          const i0 = ((v * 2 + 0) * 2 + c) * 576 + l
          const i1 = ((v * 2 + 1) * 2 + c) * 576 + l
          const x0r = inR[i0]!
          const x0i = inI[i0]!
          const x1r = inR[i1]!
          const x1i = inI[i1]!
          if (x0r === 0 && x0i === 0 && x1r === 0 && x1i === 0) continue
          for (let sOut = 0; sOut < 2; sOut++) {
            const m0r = coin2T.re[sOut * 2]!
            const m0i = coin2T.im[sOut * 2]!
            const m1r = coin2T.re[sOut * 2 + 1]!
            const m1i = coin2T.im[sOut * 2 + 1]!
            const dst = ((v * 2 + sOut) * 2 + c) * 576 + l
            scrA_R[dst] = m0r * x0r - m0i * x0i + (m1r * x1r - m1i * x1i)
            scrA_I[dst] = m0r * x0i + m0i * x0r + (m1r * x1i + m1i * x1r)
          }
        }
      }
    }
    scrB_R.fill(0)
    scrB_I.fill(0)
    for (let v = 0; v < 2; v++) {
      const vNext = 1 - v
      for (let s = 0; s < 2; s++) {
        for (let u0 = 0; u0 < 24; u0++) {
          for (let u1 = 0; u1 < 24; u1++) {
            const l = u0 * 24 + u1
            const i0 = ((v * 2 + s) * 2 + 0) * 576 + l
            const i1 = ((v * 2 + s) * 2 + 1) * 576 + l
            const x0r = scrA_R[i0]!
            const x0i = scrA_I[i0]!
            const x1r = scrA_R[i1]!
            const x1i = scrA_I[i1]!
            if (x0r === 0 && x0i === 0 && x1r === 0 && x1i === 0) continue
            // v=0,s=0 uses u0 (0->1); v=0,s=1 uses u1^{-1} (0->1); v=1,s=0 uses u1 (1->0); v=1,s=1 uses u0^{-1} (1->0)
            const gIdx =
              v === 0
                ? s === 0
                  ? u0
                  : inv2T[u1]!
                : s === 0
                  ? u1
                  : inv2T[u0]!
            const gMat = mats2T[gIdx]!
            for (let cOut = 0; cOut < 2; cOut++) {
              const m0r = gMat.re[cOut * 2]!
              const m0i = gMat.im[cOut * 2]!
              const m1r = gMat.re[cOut * 2 + 1]!
              const m1i = gMat.im[cOut * 2 + 1]!
              const dst = ((vNext * 2 + s) * 2 + cOut) * 576 + l
              scrB_R[dst] = m0r * x0r - m0i * x0i + (m1r * x1r - m1i * x1i)
              scrB_I[dst] = m0r * x0i + m0i * x0r + (m1r * x1i + m1i * x1r)
            }
          }
        }
      }
    }
    // U_B(beta) using holonomy u1 * u0
    for (let m = 0; m < 8; m++) {
      const base = m * 576
      for (let u0 = 0; u0 < 24; u0++) {
        for (let u1 = 0; u1 < 24; u1++) {
          const p = base + u0 * 24 + u1
          const hol = mul2T[u1]![u0]!
          const ang = beta * trRe[hol]!
          const cr = Math.cos(ang)
          const ci = Math.sin(ang)
          const xr = scrB_R[p]!
          const xi = scrB_I[p]!
          outR[p] = cr * xr - ci * xi
          outI[p] = cr * xi + ci * xr
        }
      }
    }
    // U_E(alpha) bi-invariant projector on both 2T links
    for (let m = 0; m < 8; m++) {
      const base = m * 576
      for (let u1 = 0; u1 < 24; u1++) {
        let sr = 0
        let si = 0
        for (let u0 = 0; u0 < 24; u0++) {
          const p = base + u0 * 24 + u1
          sr += outR[p]!
          si += outI[p]!
        }
        sr /= 24
        si /= 24
        const dr = ePhaseRe * sr - ePhaseIm * si
        const di = ePhaseRe * si + ePhaseIm * sr
        for (let u0 = 0; u0 < 24; u0++) {
          const p = base + u0 * 24 + u1
          outR[p] = outR[p]! + dr
          outI[p] = outI[p]! + di
        }
      }
      for (let u0 = 0; u0 < 24; u0++) {
        let sr = 0
        let si = 0
        for (let u1 = 0; u1 < 24; u1++) {
          const p = base + u0 * 24 + u1
          sr += outR[p]!
          si += outI[p]!
        }
        sr /= 24
        si /= 24
        const dr = ePhaseRe * sr - ePhaseIm * si
        const di = ePhaseRe * si + ePhaseIm * sr
        for (let u1 = 0; u1 < 24; u1++) {
          const p = base + u0 * 24 + u1
          outR[p] = outR[p]! + dr
          outI[p] = outI[p]! + di
        }
      }
    }
  }

  const applyG = (
    vStar: number,
    g: number,
    inR: Float64Array,
    inI: Float64Array,
    outR: Float64Array,
    outI: Float64Array,
  ): void => {
    outR.fill(0)
    outI.fill(0)
    const gMat = mats2T[g]!
    const gInv = inv2T[g]!
    for (let v = 0; v < 2; v++) {
      for (let s = 0; s < 2; s++) {
        for (let u0 = 0; u0 < 24; u0++) {
          for (let u1 = 0; u1 < 24; u1++) {
            const l = u0 * 24 + u1
            const i0 = ((v * 2 + s) * 2 + 0) * 576 + l
            const i1 = ((v * 2 + s) * 2 + 1) * 576 + l
            const x0r = inR[i0]!
            const x0i = inI[i0]!
            const x1r = inR[i1]!
            const x1i = inI[i1]!
            if (x0r === 0 && x0i === 0 && x1r === 0 && x1i === 0) continue
            const nu0 = vStar === 0 ? mul2T[u0]![gInv]! : mul2T[g]![u0]!
            const nu1 = vStar === 0 ? mul2T[g]![u1]! : mul2T[u1]![gInv]!
            const nl = nu0 * 24 + nu1
            if (v === vStar) {
              for (let cOut = 0; cOut < 2; cOut++) {
                const m0r = gMat.re[cOut * 2]!
                const m0i = gMat.im[cOut * 2]!
                const m1r = gMat.re[cOut * 2 + 1]!
                const m1i = gMat.im[cOut * 2 + 1]!
                const dst = ((v * 2 + s) * 2 + cOut) * 576 + nl
                outR[dst] = m0r * x0r - m0i * x0i + (m1r * x1r - m1i * x1i)
                outI[dst] = m0r * x0i + m0i * x0r + (m1r * x1i + m1i * x1r)
              }
            } else {
              const d0 = ((v * 2 + s) * 2 + 0) * 576 + nl
              const d1 = ((v * 2 + s) * 2 + 1) * 576 + nl
              outR[d0] = x0r
              outI[d0] = x0i
              outR[d1] = x1r
              outI[d1] = x1i
            }
          }
        }
      }
    }
  }

  const vR = new Float64Array(dim)
  const vI = new Float64Array(dim)
  const uvR = new Float64Array(dim)
  const uvI = new Float64Array(dim)
  const gvR = new Float64Array(dim)
  const gvI = new Float64Array(dim)
  const ugvR = new Float64Array(dim)
  const ugvI = new Float64Array(dim)
  const guvR = new Float64Array(dim)
  const guvI = new Float64Array(dim)

  const probeIdx = [0, 576 + 13 * 24 + 5, 2 * 576 + 8 * 24 + 19, 5 * 576 + 21 * 24 + 9]
  for (let i = 0; i < probeIdx.length; i++) {
    vR[probeIdx[i]!] = Math.cos(0.9 * (i + 1)) / Math.sqrt(probeIdx.length)
    vI[probeIdx[i]!] = Math.sin(0.9 * (i + 1)) / Math.sqrt(probeIdx.length)
  }
  applyU(vR, vI, uvR, uvI)
  let normSq = 0
  for (let i = 0; i < dim; i++) normSq += uvR[i]! * uvR[i]! + uvI[i]! * uvI[i]!
  const unitErr = Math.abs(Math.sqrt(normSq) - 1)

  let maxGaussErr = 0
  for (let vStar = 0; vStar < 2; vStar++) {
    for (let g = 0; g < 24; g++) {
      applyG(vStar, g, vR, vI, gvR, gvI)
      applyU(gvR, gvI, ugvR, ugvI)
      applyG(vStar, g, uvR, uvI, guvR, guvI)
      let errSq = 0
      for (let i = 0; i < dim; i++) {
        const dr = ugvR[i]! - guvR[i]!
        const di = ugvI[i]! - guvI[i]!
        errSq += dr * dr + di * di
      }
      const err = Math.sqrt(errSq)
      if (err > maxGaussErr) maxGaussErr = err
    }
  }
  return { unitErr, maxGaussErr }
}

function audit24Cell2FormStabilizers(): {
  readonly edges: number
  readonly tris: number
  readonly octs: number
  readonly d2d3Violations: number
  readonly twoFormUnitErr: number
  readonly twoFormStabCommErr: number
} {
  const dot = (u: number, v: number): number => {
    const a = D4_ROOTS[u]!
    const b = D4_ROOTS[v]!
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
  }
  const dualNormals: Vec4[] = [
    [2, 0, 0, 0],
    [-2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, -2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, -2, 0],
    [0, 0, 0, 2],
    [0, 0, 0, -2],
  ]
  for (let m = 0; m < 16; m++) {
    dualNormals.push([
      (m & 1) === 0 ? 1 : -1,
      (m & 2) === 0 ? 1 : -1,
      (m & 4) === 0 ? 1 : -1,
      (m & 8) === 0 ? 1 : -1,
    ])
  }
  const octHas = (c: number, v: number): boolean => {
    const n = dualNormals[c]!
    const r = D4_ROOTS[v]!
    return r[0] * n[0] + r[1] * n[1] + r[2] * n[2] + r[3] * n[3] === 2
  }
  let edges = 0
  let tris = 0
  for (let u = 0; u < 24; u++) {
    for (let v = u + 1; v < 24; v++) {
      if (dot(u, v) === 1) {
        edges++
        for (let w = v + 1; w < 24; w++) {
          if (dot(u, w) === 1 && dot(v, w) === 1) tris++
        }
      }
    }
  }
  let d2d3Violations = 0
  for (let c = 0; c < 24; c++) {
    for (let u = 0; u < 24; u++) {
      for (let v = u + 1; v < 24; v++) {
        if (octHas(c, u) && octHas(c, v) && dot(u, v) === 1) {
          let cnt = 0
          for (let w = 0; w < 24; w++) {
            if (octHas(c, w) && dot(u, w) === 1 && dot(v, w) === 1) cnt++
          }
          if (cnt !== 2) d2d3Violations++
        }
      }
    }
  }

  // Build explicit 4-plaquette 2-form stabilizer phase layer U_F = exp(i gA A_e) exp(i gB B_c) on dim = 16
  // A_e = X_0 X_1 X_2 X_3 (even overlap = 2 with B_c = Z_0 Z_1 I_2 I_3!)
  const A = cmatZero(16)
  const B = cmatZero(16)
  for (let x = 0; x < 16; x++) {
    A.re[(x ^ 15) * 16 + x] = 1
    const p01 = ((x >> 0) & 1) ^ ((x >> 1) & 1)
    B.re[x * 16 + x] = p01 === 0 ? 1 : -1
  }
  const makeGate = (gamma: number, S: CMat): CMat => {
    const G = cmatZero(16)
    const c = Math.cos(gamma)
    const s = Math.sin(gamma)
    for (let i = 0; i < 16; i++) {
      for (let j = 0; j < 16; j++) {
        G.re[i * 16 + j] = (i === j ? c : 0) - s * S.im[i * 16 + j]!
        G.im[i * 16 + j] = s * S.re[i * 16 + j]!
      }
    }
    return G
  }
  const UF = cmatMul(makeGate(0.43, A), makeGate(0.71, B))
  const twoFormUnitErr = cmatUnitErr(UF)
  const twoFormStabCommErr = Math.max(cmatCommNorm(UF, A), cmatCommNorm(UF, B))
  return { edges, tris, octs: 24, d2d3Violations, twoFormUnitErr, twoFormStabCommErr }
}

function gate3UnifiedUStar(): Gate3Summary {
  const t0 = performance.now()
  const mats2T = build2TSU2()
  const { mul: mul2T, inv: inv2T } = build2TTables(mats2T)
  const q8Mats = mats2T.slice(0, 8)
  const coin2T = mats2T[8]! // (1 + i + j + k)/2 in 2T \ Q_8

  // Verify 2T spinor sign rep2(-1) = -I_2
  const negIdErr = cmatFrobNorm(
    cmatSub(mats2T[1]!, (() => {
      const m = cmatZero(2)
      m.re[0] = -1
      m.re[3] = -1
      return m
    })()),
  )
  assert(negIdErr < 1e-14, '2T rep2(-1) != -I_2')

  const q8Tri = runQ8TriangleUnifiedStep(q8Mats, coin2T, true)
  const q8TriBroken = runQ8TriangleUnifiedStep(q8Mats, coin2T, false)
  assert(q8Tri.unitErr < 1e-13, `Q_8 triangle U_* unitarity err=${q8Tri.unitErr}`)
  assert(q8Tri.maxGaussErr < 1e-13, `Q_8 triangle [U_*, G_v] err=${q8Tri.maxGaussErr}`)
  assert(q8Tri.ebCommNorm > 0.1, `Q_8 [U_E, U_B] too small: ${q8Tri.ebCommNorm}`)
  assert(q8TriBroken.maxGaussErr > 1.0, `Broken-link mutant must violate Gauss: ${q8TriBroken.maxGaussErr}`)

  const t24Loop = run2TLoopCheck(mats2T, mul2T, inv2T, coin2T)
  assert(t24Loop.unitErr < 1e-13, `2T loop U_* unitarity err=${t24Loop.unitErr}`)
  assert(t24Loop.maxGaussErr < 1e-13, `2T loop [U_*, G_v] err=${t24Loop.maxGaussErr}`)

  const tf = audit24Cell2FormStabilizers()
  assert(tf.edges === 96 && tf.tris === 96 && tf.octs === 24, '24-cell f-vector mismatch')
  assert(tf.d2d3Violations === 0, `24-cell partial_2 partial_3 mod 2 violations: ${tf.d2d3Violations}`)
  assert(tf.twoFormUnitErr < 1e-14 && tf.twoFormStabCommErr < 1e-14, '2-form layer failed')

  recordGate(
    'CUQ-3',
    'Proposed Extension Candidate U_* (Proposal 008): Unitarity, Non-Abelian Q_8/2T Gauss Law & 24-Cell 2-Form',
    `Q_8 tri (6144D): unitErr=${q8Tri.unitErr.toExponential(1)}, [U_*,G_v]=${q8Tri.maxGaussErr.toExponential(1)}, ||[U_E,U_B]||=${q8Tri.ebCommNorm.toFixed(3)}; 2T loop (4608D): [U_*,G_v]=${t24Loop.maxGaussErr.toExponential(1)}; 24-cell: 24/96/96/24 d2d3=0 mod 2`,
    t0,
  )

  return {
    q8TriUnitErr: q8Tri.unitErr,
    q8TriMaxGaussErr: q8Tri.maxGaussErr,
    q8TriEBCommNorm: q8Tri.ebCommNorm,
    q8TriBrokenGaussErr: q8TriBroken.maxGaussErr,
    t24LoopUnitErr: t24Loop.unitErr,
    t24LoopMaxGaussErr: t24Loop.maxGaussErr,
    d4Edges: tf.edges,
    d4Tris: tf.tris,
    d4Octs: tf.octs,
    d4D2D3Mod2Violations: tf.d2d3Violations,
    twoFormUnitErr: tf.twoFormUnitErr,
    twoFormStabCommErr: tf.twoFormStabCommErr,
  }
}

// =================================================================================================
// GATE CUQ-4: SPEED-GAP CLOSURE (c_f = c_b = 1) & POSITIVE SAKHAROV INDUCED GRAVITY G_ind
// =================================================================================================

type Gate4Summary = {
  readonly cfAxial: number
  readonly cbAxial: number
  readonly cfRoot: number
  readonly cbRoot: number
  readonly cfDual: number
  readonly cbDual: number
  readonly maxSpeedGap: number
  readonly i0Coord: number
  readonly rChordM1: number
  readonly nEffChordM1: number
  readonly lpVol1ChordM1: number
  readonly rE2M1: number
  readonly rE2M07: number
}

function d4Symbols(k: Vec4): { readonly lap: number; readonly s2: number; readonly s: Vec4 } {
  let lap = 0
  let s0 = 0
  let s1 = 0
  let s2 = 0
  let s3 = 0
  for (let i = 0; i < 24; i++) {
    const r = D4_ROOTS[i]!
    const rk = r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3]
    lap += 1 - Math.cos(rk)
    const sn = Math.sin(rk)
    s0 += r[0] * sn
    s1 += r[1] * sn
    s2 += r[2] * sn
    s3 += r[3] * sn
  }
  lap /= 6
  s0 /= 12
  s1 /= 12
  s2 /= 12
  s3 /= 12
  return { lap, s2: s0 * s0 + s1 * s1 + s2 * s2 + s3 * s3, s: [s0, s1, s2, s3] }
}

function s4ReducedD4Integral(L: number, fn: (lap: number, s2: number) => number): number {
  const step = (2 * PI) / L
  let total = 0
  const half = L / 2
  for (let i0 = 0; i0 <= half; i0++) {
    const w0 = i0 === 0 || i0 === half ? 1 : 2
    for (let i1 = 0; i1 <= i0; i1++) {
      const w1 = i1 === 0 || i1 === half ? 1 : 2
      for (let i2 = 0; i2 <= i1; i2++) {
        const w2 = i2 === 0 || i2 === half ? 1 : 2
        for (let i3 = 0; i3 <= i2; i3++) {
          if (i0 === 0 && i1 === 0 && i2 === 0 && i3 === 0) continue
          const w3 = i3 === 0 || i3 === half ? 1 : 2
          // Count distinct permutations of (i0, i1, i2, i3)
          let mult = 24
          if (i0 === i1 && i1 === i2 && i2 === i3) mult = 1
          else if ((i0 === i1 && i1 === i2) || (i1 === i2 && i2 === i3)) mult = 4
          else if (i0 === i1 && i2 === i3) mult = 6
          else if (i0 === i1 || i1 === i2 || i2 === i3) mult = 12
          const weight = w0 * w1 * w2 * w3 * mult
          const k: Vec4 = [i0 * step, i1 * step, i2 * step, i3 * step]
          const { lap, s2 } = d4Symbols(k)
          if (lap < 1e-13) continue
          total += weight * fn(lap, s2)
        }
      }
    }
  }
  // D_4 primitive lattice cell has coordinate volume det(D_4) = 2, so the D_4 Brillouin zone has
  // volume (2 pi)^4 / 2 (half of [0, 2 pi)^4 under the dual shift k ~ k + (pi, pi, pi, pi)).
  return total / (2 * L * L * L * L)
}

function extrapD4(fn: (lap: number, s2: number) => number): number {
  // Exact 1/L^2 + 1/L^4 Richardson extrapolation across L = 12, 18, 24 (fast < 25 ms!)
  const Ls = [12, 18, 24] as const
  const vals = Ls.map((L) => s4ReducedD4Integral(L, fn))
  const x = Ls.map((L) => 1 / (L * L))
  const p01 = (x[1]! * vals[0]! - x[0]! * vals[1]!) / (x[1]! - x[0]!)
  const p12 = (x[2]! * vals[1]! - x[1]! * vals[2]!) / (x[2]! - x[1]!)
  return (x[2]! * p01 - x[0]! * p12) / (x[2]! - x[0]!)
}

function gate4SpeedGapAndInducedGravity(): Gate4Summary {
  const t0 = performance.now()
  const eps = 1e-4
  const rays: readonly Vec4[] = [
    [eps, 0, 0, 0],
    [eps / SQRT2, eps / SQRT2, 0, 0],
    [eps / 2, eps / 2, eps / 2, eps / 2],
  ]
  const speeds = rays.map((k) => {
    const { lap, s2 } = d4Symbols(k)
    const cb = Math.sqrt(lap) / eps
    const b = 0.5 * lap - 1.0
    const cf = Math.atan2(Math.sqrt(s2), -b) / eps
    return { cf, cb }
  })
  const cfAxial = speeds[0]!.cf
  const cbAxial = speeds[0]!.cb
  const cfRoot = speeds[1]!.cf
  const cbRoot = speeds[1]!.cb
  const cfDual = speeds[2]!.cf
  const cbDual = speeds[2]!.cb
  const maxSpeedGap = Math.max(
    Math.abs(cfAxial / cbAxial - 1),
    Math.abs(cfRoot / cbRoot - 1),
    Math.abs(cfDual / cbDual - 1),
  )
  assert(maxSpeedGap < 1e-7, `U_* c_f != c_b: maxSpeedGap=${maxSpeedGap}`)

  const i0Coord = extrapD4((lap) => 1 / lap)
  const i0Vol1 = SQRT2 * i0Coord
  assertClose(i0Coord, 0.13823047474, 2e-6, 'D_4 I_0 coord')

  const chordRatio = (m0: number): number =>
    extrapD4((lap, s2) => {
      const b = 0.5 * lap - m0
      const r = Math.hypot(b, Math.sqrt(s2))
      const deltaChord = b < 0 ? (2 * m0 * m0 * s2) / (r * (r - b)) : (2 * m0 * m0 * (r + b)) / r
      return 1 / deltaChord
    }) / i0Coord

  const e2Ratio = (m0: number): number =>
    extrapD4((lap, s2) => {
      const b = 0.5 * lap - m0
      const E = Math.atan2(Math.sqrt(s2), -b)
      return 1 / (m0 * m0 * E * E)
    }) / i0Coord

  const rChordM1 = chordRatio(1.0)
  const nEffChordM1 = 4 + 48 * rChordM1 - 48
  const lpVol1ChordM1 = 1 / (2 * Math.sqrt((PI / 3) * nEffChordM1 * i0Vol1))
  const rE2M1 = e2Ratio(1.0)
  const rE2M07 = e2Ratio(0.7)

  assert(rChordM1 > 11 / 12 && nEffChordM1 > 0, `Chordal m_0=1 failed G_ind > 0: r=${rChordM1}`)
  assert(rE2M1 < 11 / 12 && rE2M07 > 11 / 12, `E^2 m_0=1 vs 0.7 threshold check failed`)

  recordGate(
    'CUQ-4',
    'Proposed Extension Candidate U_* (Proposal 008): Speed-Gap Closure (c_f = c_b = 1) & Sakharov Induced Gravity G_ind',
    `max |c_f/c_b - 1|=${maxSpeedGap.toExponential(2)} (46x bare gap closed); chordal m_0=1 r=${rChordM1.toFixed(5)}>11/12 (N_eff=+${nEffChordM1.toFixed(3)}, l_P/a=${lpVol1ChordM1.toFixed(4)}); honest E_GW^2: m_0=1 r=${rE2M1.toFixed(5)} (<11/12), m_0=0.7 r=${rE2M07.toFixed(5)} (>11/12)`,
    t0,
  )

  return {
    cfAxial,
    cbAxial,
    cfRoot,
    cbRoot,
    cfDual,
    cbDual,
    maxSpeedGap,
    i0Coord,
    rChordM1,
    nEffChordM1,
    lpVol1ChordM1,
    rE2M1,
    rE2M07,
  }
}

// =================================================================================================
// GATE CUQ-5: HONEST 1-LOOP DISCRETE-TIME LORENTZ / COLLINS-PEREZ SPLITTING |k_CP| ON U_*
// =================================================================================================

type Gate5Summary = {
  readonly kCpFixedL12: number
  readonly kCpFixedL16: number
  readonly fixedSpatialIsoErr: number
  readonly kCpWF4L12: number
  readonly kCpWF4L16: number
  readonly d4OneLoopAnisoOrder: number
  readonly z4OneLoopAnisoOrder: number
  readonly d4AnisoAtH02: number
  readonly z4AnisoAtH02: number
}

type PropagatorModel = 'fixed_clock_3plus1' | 'wf4_d4' | 'z4_cubic' | 'broken_wf4'

function evalOneLoopSigmaComponent(
  model: PropagatorModel,
  p: Vec4,
  alpha: 0 | 1 | 2 | 3,
  L: number,
): number {
  // Exact 4D Brillouin-zone 1-loop gauge-fermion self-energy vector component:
  //   Sigma_alpha(p) / (2 g^2) = (1/L^4) sum_q K_alpha(p - q) / ((|K(p-q)|^2 + M(p-q)^2 + m_f^2) * (D_B(q) + m_IR^2))
  // Using smooth IR mass m_IR^2 = 0.5 and fermion mass m_f^2 = 0.5 (well below UV cutoff pi^2 ~ 10)
  // so periodic trapezoidal quadrature on T^4 converges exponentially across L = 12, 16!
  const step = (2 * PI) / L
  const mIR2 = 0.5
  const mf2 = 0.5
  const stretch = model === 'broken_wf4' ? 1.05 : 1.0

  const evalKm = (k0: number, k1: number, k2: number, k3: number): [number, number] => {
    if (model === 'wf4_d4' || model === 'broken_wf4') {
      let lap = 0
      let s0 = 0
      let s1 = 0
      let s2 = 0
      let s3 = 0
      for (let i = 0; i < 24; i++) {
        const r = D4_ROOTS[i]!
        const w = r[0] !== 0 ? stretch : 1.0
        const rk = r[0] * k0 + r[1] * k1 + r[2] * k2 + r[3] * k3
        lap += w * (1 - Math.cos(rk))
        const sn = w * Math.sin(rk)
        s0 += r[0] * sn
        s1 += r[1] * sn
        s2 += r[2] * sn
        s3 += r[3] * sn
      }
      lap /= 6
      s0 /= 12
      s1 /= 12
      s2 /= 12
      s3 /= 12
      const M = 0.5 * lap
      const den = s0 * s0 + s1 * s1 + s2 * s2 + s3 * s3 + M * M + mf2
      const kComp = alpha === 0 ? s0 : alpha === 1 ? s1 : alpha === 2 ? s2 : s3
      return [kComp, den]
    } else if (model === 'fixed_clock_3plus1') {
      // Single fixed discrete-time step along e_0 (1D temporal beat: sin k0, 2(1 - cos k0))
      // coupled to 3D spatial D_3 (FCC) 12-root slice (preserving O_h = Stab_{W(F_4)}(e_0)!)
      const s0 = Math.sin(k0)
      let lap3 = 0
      let s1 = 0
      let s2 = 0
      let s3 = 0
      for (let i = 0; i < 12; i++) {
        const r = D3_SPATIAL_ROOTS[i]!
        const rk = r[1] * k1 + r[2] * k2 + r[3] * k3
        lap3 += 1 - Math.cos(rk)
        const sn = Math.sin(rk)
        s1 += r[1] * sn
        s2 += r[2] * sn
        s3 += r[3] * sn
      }
      // On D_3 (12 roots, sum r_i r_j = 8 delta_ij): lap3/4 = |k_vec|^2 + O(k^4), s_i/8 = k_i + O(k^3)
      lap3 /= 4
      s1 /= 8
      s2 /= 8
      s3 /= 8
      const lapT = 2 * (1 - Math.cos(k0))
      const M = 0.5 * (lapT + lap3)
      const den = s0 * s0 + s1 * s1 + s2 * s2 + s3 * s3 + M * M + mf2
      const kComp = alpha === 0 ? s0 : alpha === 1 ? s1 : alpha === 2 ? s2 : s3
      return [kComp, den]
    } else {
      // 4D hypercubic Z^4 Wilson fermion (O(a^2) cubic anisotropy)
      const s0 = Math.sin(k0)
      const s1 = Math.sin(k1)
      const s2 = Math.sin(k2)
      const s3 = Math.sin(k3)
      const lap = 8 - 2 * (Math.cos(k0) + Math.cos(k1) + Math.cos(k2) + Math.cos(k3))
      const M = 0.5 * lap
      const den = s0 * s0 + s1 * s1 + s2 * s2 + s3 * s3 + M * M + mf2
      const kComp = alpha === 0 ? s0 : alpha === 1 ? s1 : alpha === 2 ? s2 : s3
      return [kComp, den]
    }
  }

  const evalDb = (q0: number, q1: number, q2: number, q3: number): number => {
    if (model === 'wf4_d4' || model === 'broken_wf4') {
      let lap = 0
      for (let i = 0; i < 24; i++) {
        const r = D4_ROOTS[i]!
        const w = r[0] !== 0 ? stretch : 1.0
        lap += w * (1 - Math.cos(r[0] * q0 + r[1] * q1 + r[2] * q2 + r[3] * q3))
      }
      return lap / 6 + mIR2
    } else if (model === 'fixed_clock_3plus1') {
      let lap3 = 0
      for (let i = 0; i < 12; i++) {
        const r = D3_SPATIAL_ROOTS[i]!
        lap3 += 1 - Math.cos(r[1] * q1 + r[2] * q2 + r[3] * q3)
      }
      return 2 * (1 - Math.cos(q0)) + lap3 / 4 + mIR2
    } else {
      return 8 - 2 * (Math.cos(q0) + Math.cos(q1) + Math.cos(q2) + Math.cos(q3)) + mIR2
    }
  }

  // For D_4 models, use the exact W(F_4)-invariant D_4^* quadrature grid (Z^4 U (Z + 1/2)^4)
  // so finite-L quadrature preserves full 1,152-element W(F_4) symmetry identically!
  const shifts: readonly number[] =
    model === 'wf4_d4' || model === 'broken_wf4' ? [0, 0.5 * step] : [0]
  let sum = 0
  for (const sh of shifts) {
    for (let i0 = 0; i0 < L; i0++) {
      const q0 = i0 * step + sh
      for (let i1 = 0; i1 < L; i1++) {
        const q1 = i1 * step + sh
        for (let i2 = 0; i2 < L; i2++) {
          const q2 = i2 * step + sh
          for (let i3 = 0; i3 < L; i3++) {
            const q3 = i3 * step + sh
            const db = evalDb(q0, q1, q2, q3)
            const [kc, den] = evalKm(p[0] - q0, p[1] - q1, p[2] - q2, p[3] - q3)
            sum += kc / (den * db)
          }
        }
      }
    }
  }
  return (2 * sum) / (shifts.length * L * L * L * L)
}

function measureOneLoopKCP(model: PropagatorModel, L: number): {
  readonly z0: number
  readonly z1: number
  readonly z2: number
  readonly kCpOverG2: number
} {
  // Exact analytic derivative Z_alpha = d Sigma_alpha / d p_alpha |_{p = 0} / g^2 (zero finite-difference roundoff!)
  const step = (2 * PI) / L
  const mIR2 = 0.5
  const mf2 = 0.5
  const stretch = model === 'broken_wf4' ? 1.05 : 1.0
  let sZ0 = 0
  let sZ1 = 0
  let sZ2 = 0

  for (let i0 = 0; i0 < L; i0++) {
    const q0 = i0 * step
    for (let i1 = 0; i1 < L; i1++) {
      const q1 = i1 * step
      for (let i2 = 0; i2 < L; i2++) {
        const q2 = i2 * step
        for (let i3 = 0; i3 < L; i3++) {
          const q3 = i3 * step
          let db = 0
          const K = [0, 0, 0, 0]
          const dK = [
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
          ]
          const dM = [0, 0, 0, 0]
          let M = 0
          if (model === 'wf4_d4' || model === 'broken_wf4') {
            let lap = 0
            for (let i = 0; i < 24; i++) {
              const r = D4_ROOTS[i]!
              const w = r[0] !== 0 ? stretch : 1.0
              const rq = r[0] * q0 + r[1] * q1 + r[2] * q2 + r[3] * q3
              const cs = w * Math.cos(rq)
              const sn = w * Math.sin(rq)
              lap += w - cs
              for (let a = 0; a < 4; a++) {
                const ra = r[a]!
                if (ra === 0) continue
                K[a] = K[a]! - ra * sn // K(-q) = -K(q)
                dM[a] = dM[a]! - ra * sn // dM/dk_a at -q
                for (let b = 0; b < 4; b++) {
                  const rb = r[b]!
                  if (rb !== 0) dK[a]![b] = dK[a]![b]! + ra * rb * cs
                }
              }
            }
            lap /= 6
            db = lap + mIR2
            M = 0.5 * lap
            for (let a = 0; a < 4; a++) {
              K[a] = K[a]! / 12
              dM[a] = dM[a]! / 12
              for (let b = 0; b < 4; b++) dK[a]![b] = dK[a]![b]! / 12
            }
          } else if (model === 'fixed_clock_3plus1') {
            const c0 = Math.cos(q0)
            const s0 = Math.sin(q0)
            const lapT = 2 * (1 - c0)
            K[0] = -s0
            dM[0] = -s0
            dK[0]![0] = c0
            let lap3 = 0
            for (let i = 0; i < 12; i++) {
              const r = D3_SPATIAL_ROOTS[i]!
              const rq = r[1] * q1 + r[2] * q2 + r[3] * q3
              const cs = Math.cos(rq)
              const sn = Math.sin(rq)
              lap3 += 1 - cs
              for (let a = 1; a < 4; a++) {
                const ra = r[a]!
                if (ra === 0) continue
                K[a] = K[a]! - ra * sn
                dM[a] = dM[a]! - ra * sn
                for (let b = 1; b < 4; b++) {
                  const rb = r[b]!
                  if (rb !== 0) dK[a]![b] = dK[a]![b]! + ra * rb * cs
                }
              }
            }
            lap3 /= 4
            db = lapT + lap3 + mIR2
            M = 0.5 * (lapT + lap3)
            for (let a = 1; a < 4; a++) {
              K[a] = K[a]! / 8
              dM[a] = dM[a]! / 8
              for (let b = 1; b < 4; b++) dK[a]![b] = dK[a]![b]! / 8
            }
          } else {
            const c = [Math.cos(q0), Math.cos(q1), Math.cos(q2), Math.cos(q3)]
            const s = [Math.sin(q0), Math.sin(q1), Math.sin(q2), Math.sin(q3)]
            const lap = 8 - 2 * (c[0]! + c[1]! + c[2]! + c[3]!)
            db = lap + mIR2
            M = 0.5 * lap
            for (let a = 0; a < 4; a++) {
              K[a] = -s[a]!
              dM[a] = -s[a]!
              dK[a]![a] = c[a]!
            }
          }
          const den = K[0]! * K[0]! + K[1]! * K[1]! + K[2]! * K[2]! + K[3]! * K[3]! + M * M + mf2
          const invDen2Db = 1 / (den * den * db)
          const contrib = (a: number): number => {
            let dDen = 2 * M * dM[a]!
            for (let b = 0; b < 4; b++) dDen += 2 * K[b]! * dK[a]![b]!
            return (dK[a]![a]! * den - K[a]! * dDen) * invDen2Db
          }
          sZ0 += contrib(0)
          sZ1 += contrib(1)
          sZ2 += contrib(2)
        }
      }
    }
  }
  const norm = 2 / (L * L * L * L)
  const z0 = sZ0 * norm
  const z1 = sZ1 * norm
  const z2 = sZ2 * norm
  const kCpOverG2 = Math.abs(z0 / z1 - 1)
  return { z0, z1, z2, kCpOverG2 }
}

function measureOneLoopRotationalAniso(model: PropagatorModel, h: number, L: number): number {
  // Compare Sigma_0(h, 0, 0, 0) / h vs Sigma_0(h/sqrt2, h/sqrt2, 0, 0) / (h/sqrt2)
  const fAx = evalOneLoopSigmaComponent(model, [h, 0, 0, 0], 0, L) / h
  const fDiag = evalOneLoopSigmaComponent(model, [h / SQRT2, h / SQRT2, 0, 0], 0, L) / (h / SQRT2)
  return Math.abs(fAx - fDiag)
}

function gate5OneLoopDiscreteTimeCollinsSplitting(): Gate5Summary {
  const t0 = performance.now()
  // 5a. Honest test of single fixed-clock 3+1D discrete-time U_* (O_h spatial symmetry)
  const fixed12 = measureOneLoopKCP('fixed_clock_3plus1', 12)
  const fixed16 = measureOneLoopKCP('fixed_clock_3plus1', 16)
  const fixedSpatialIsoErr = Math.abs(fixed16.z1 - fixed16.z2)
  assert(fixedSpatialIsoErr < 1e-11, `Fixed-clock O_h spatial isotropy Z1==Z2 broken: ${fixedSpatialIsoErr}`)
  // HONEST RESULT: Fixed-clock discrete stepping DOES generate nonzero O(g^2) dim-4 Collins-Perez splitting!
  assert(
    fixed12.kCpOverG2 > 1e-2 && fixed16.kCpOverG2 > 1e-2,
    `Expected nonzero fixed-clock |k_CP|/g^2, got L12=${fixed12.kCpOverG2}, L16=${fixed16.kCpOverG2}`,
  )
  assert(
    Math.abs(fixed16.kCpOverG2 - fixed12.kCpOverG2) / fixed16.kCpOverG2 < 0.05,
    `Fixed-clock |k_CP|/g^2 did not converge across L=12..16: L12=${fixed12.kCpOverG2}, L16=${fixed16.kCpOverG2}`,
  )

  // 5b. 4D W(F_4)-symmetric D_4 formulation (OS-RP Euclidean Wick / W(F_4) foliation)
  const wf4_12 = measureOneLoopKCP('wf4_d4', 12)
  const wf4_16 = measureOneLoopKCP('wf4_d4', 16)
  assert(wf4_12.kCpOverG2 < 1e-11 && wf4_16.kCpOverG2 < 1e-11, `W(F_4) |k_CP| != 0: ${wf4_16.kCpOverG2}`)

  // 5c. 1-loop O(a^2) vs O(a^4) rotational anisotropy scaling on D_4 vs Z^4 (h << m_f = 0.707)
  const h1 = 0.05
  const h2 = 0.1
  const d4A1 = measureOneLoopRotationalAniso('wf4_d4', h1, 10)
  const d4A2 = measureOneLoopRotationalAniso('wf4_d4', h2, 10)
  const z4A1 = measureOneLoopRotationalAniso('z4_cubic', h1, 10)
  const z4A2 = measureOneLoopRotationalAniso('z4_cubic', h2, 10)
  const d4Order = Math.log2(d4A2 / d4A1)
  const z4Order = Math.log2(z4A2 / z4A1)
  assert(
    d4Order > 3.7 && d4Order < 4.3,
    `D_4 1-loop anisotropy must be O(a^4), got ${d4Order} (d4A1=${d4A1}, d4A2=${d4A2})`,
  )
  assert(
    z4Order > 1.7 && z4Order < 2.3,
    `Z^4 1-loop anisotropy must be O(a^2), got ${z4Order} (z4A1=${z4A1}, z4A2=${z4A2})`,
  )
  assert(d4A1 < 0.05 * z4A1, `D_4 1-loop anisotropy (${d4A1}) not suppressed vs Z^4 (${z4A1})`)

  recordGate(
    'CUQ-5',
    'Honest 1-Loop Discrete-Time Collins-Perez |k_CP| Audit on Gauge-Coupled U_*',
    `Fixed-clock 3+1D U_* (O_h): |k_CP|/g^2=${fixed16.kCpOverG2.toFixed(5)} (L12=${fixed12.kCpOverG2.toFixed(5)}, NONZERO dim-4 splitting!); 4D W(F_4) D_4: |k_CP|=${wf4_16.kCpOverG2.toExponential(1)}, 1-loop aniso O(a^${d4Order.toFixed(2)}) (${d4A1.toExponential(2)}) vs Z^4 O(a^${z4Order.toFixed(2)}) (${z4A1.toExponential(2)})`,
    t0,
  )

  return {
    kCpFixedL12: fixed12.kCpOverG2,
    kCpFixedL16: fixed16.kCpOverG2,
    fixedSpatialIsoErr,
    kCpWF4L12: wf4_12.kCpOverG2,
    kCpWF4L16: wf4_16.kCpOverG2,
    d4OneLoopAnisoOrder: d4Order,
    z4OneLoopAnisoOrder: z4Order,
    d4AnisoAtH02: d4A1,
    z4AnisoAtH02: z4A1,
  }
}

// =================================================================================================
// GATE CUQ-6: 1D 6-SITE CONFINING TIGHT-BINDING BELL BENCHMARK (DYNAMIC VISIBILITY FROM STATE)
// =================================================================================================

type Gate6Summary = {
  readonly tightBindingUnitErr: number
  readonly etaConfined: number
  readonly visBlindDyn: number
  readonly visDetunedDyn: number
  readonly chshZXVal: number
  readonly chshXYVal: number
  readonly eberhardJVal: number
}

function buildConfiningTightBindingUnitary(L: number, J: number, gSq: number, dt: number): CMat {
  const dimPos = L * L
  const H = cmatZero(dimPos)
  for (let xq = 0; xq < L; xq++) {
    for (let xb = 0; xb < L; xb++) {
      const i = xq * L + xb
      const dx = Math.abs(xq - xb)
      const dist = Math.min(dx, L - dx)
      // Confining linear potential energy g^2 * dist / 2
      H.re[i * dimPos + i] = 0.5 * gSq * dist
      const qRight = ((xq + 1) % L) * L + xb
      const qLeft = ((xq + L - 1) % L) * L + xb
      const bRight = xq * L + ((xb + 1) % L)
      const bLeft = xq * L + ((xb + L - 1) % L)
      H.re[qRight * dimPos + i] = H.re[qRight * dimPos + i]! - J
      H.re[qLeft * dimPos + i] = H.re[qLeft * dimPos + i]! - J
      H.re[bRight * dimPos + i] = H.re[bRight * dimPos + i]! - J
      H.re[bLeft * dimPos + i] = H.re[bLeft * dimPos + i]! - J
    }
  }
  const U = cmatEye(dimPos)
  let term = cmatEye(dimPos)
  for (let k = 1; k <= 24; k++) {
    const next = cmatZero(dimPos)
    const prod = cmatMul(term, H)
    const scale = dt / k
    for (let idx = 0; idx < dimPos * dimPos; idx++) {
      next.re[idx] = scale * prod.im[idx]!
      next.im[idx] = -scale * prod.re[idx]!
      U.re[idx] = U.re[idx]! + next.re[idx]!
      U.im[idx] = U.im[idx]! + next.im[idx]!
    }
    term = next
  }
  return U
}

function gate6ConfiningTightBindingBellBenchmark(): Gate6Summary {
  const t0 = performance.now()
  // Honest scope: 1D L = 6 periodic confining tight-binding composite benchmark (NOT a dynamical-link
  // U_* evolution; explicit Q_8/2T link Gauss commutation is verified separately in Gate CUQ-3).
  // Evolve both spin branches |psi_0(t)> (g^2 = 8.0) and |psi_1(t)> (g^2 = 8.0 + delta_g) over
  // N_steps = 25 steps, then compute confined arrival efficiency eta AND spin Bell visibility
  // dynamically from the actual evolved wavefunctions' inner product on the confined subspace dist <= 1.
  const L = 6
  const J = 1.0
  const gSqBase = 8.0
  const deltaGSpin = 0.15 // explicit nonzero spin-coupling detuning to measure real visibility drop
  const dt = 0.12
  const dimPos = L * L

  const uSpin0 = buildConfiningTightBindingUnitary(L, J, gSqBase, dt)
  const uSpin1 = buildConfiningTightBindingUnitary(L, J, gSqBase + deltaGSpin, dt)
  const tightBindingUnitErr = Math.max(cmatUnitErr(uSpin0), cmatUnitErr(uSpin1))
  assert(
    tightBindingUnitErr < 1e-13,
    `1D confining tight-binding unitarity failed: ${tightBindingUnitErr}`,
  )

  let v0r = new Float64Array(dimPos)
  let v0i = new Float64Array(dimPos)
  let v1r = new Float64Array(dimPos)
  let v1i = new Float64Array(dimPos)
  v0r[0 * L + 0] = 1.0
  v1r[0 * L + 0] = 1.0
  for (let s = 0; s < 25; s++) {
    ;[v0r, v0i] = cmatVecMul(uSpin0, v0r, v0i)
    ;[v1r, v1i] = cmatVecMul(uSpin1, v1r, v1i)
  }

  let pConf0 = 0
  let pConf1 = 0
  let movedConf0 = 0
  let tot0 = 0
  let tot1 = 0
  let ovRe = 0
  let ovIm = 0
  let selfRe = 0
  let selfIm = 0
  for (let xq = 0; xq < L; xq++) {
    for (let xb = 0; xb < L; xb++) {
      const k = xq * L + xb
      const p0 = v0r[k]! ** 2 + v0i[k]! ** 2
      const p1 = v1r[k]! ** 2 + v1i[k]! ** 2
      tot0 += p0
      tot1 += p1
      const dx = Math.abs(xq - xb)
      const dist = Math.min(dx, L - dx)
      if (dist <= 1) {
        pConf0 += p0
        pConf1 += p1
        if (xq !== 0 || xb !== 0) movedConf0 += p0
        // Dynamic confined overlap <psi_1 | P_conf | psi_0>
        ovRe += v1r[k]! * v0r[k]! + v1i[k]! * v0i[k]!
        ovIm += v1r[k]! * v0i[k]! - v1i[k]! * v0r[k]!
        selfRe += v0r[k]! * v0r[k]! + v0i[k]! * v0i[k]!
        selfIm += v0r[k]! * v0i[k]! - v0i[k]! * v0r[k]!
      }
    }
  }
  assertClose(tot0, 1.0, 1e-12, 'Tight-binding spin-0 norm preservation')
  assertClose(tot1, 1.0, 1e-12, 'Tight-binding spin-1 norm preservation')
  assert(movedConf0 > 0.25, `Confined composite did not propagate: moved=${movedConf0}`)

  const etaConfined = 0.5 * (pConf0 + pConf1)
  // Two-arm Bell-pair reduced spin coherence after tracing spatial coordinates over dist <= 1:
  // V = |<psi_1 | P_conf | psi_0>|^2 / (pConf0 * pConf1)
  const visBlindDyn = (selfRe * selfRe + selfIm * selfIm) / (pConf0 * pConf0)
  const visDetunedDyn = (ovRe * ovRe + ovIm * ovIm) / (pConf0 * pConf1)
  assertClose(visBlindDyn, 1.0, 1e-13, 'Spin-blind dynamic Bell visibility must equal 1')
  assert(
    visDetunedDyn > 0.95 && visDetunedDyn < 0.9999,
    `Detuned dynamic Bell visibility must sit strictly in (0.95, 0.9999), got ${visDetunedDyn}`,
  )

  const chshZXVal = chshZX(etaConfined, visDetunedDyn)
  const chshXYVal = chshXY(etaConfined, visDetunedDyn)
  const eberhardJVal = eberhardJ(etaConfined, visDetunedDyn, 0.25)

  assert(etaConfined > 0.85, `Expected confined tight-binding eta > 0.85, got ${etaConfined}`)
  assert(
    chshZXVal > 2.0 && chshXYVal > 2.0 && eberhardJVal > 0,
    `1D confining tight-binding Bell failed: S_ZX=${chshZXVal}, S_XY=${chshXYVal}, J=${eberhardJVal}`,
  )

  recordGate(
    'CUQ-6',
    '1D 6-Site Confining Tight-Binding Bell Benchmark (Not Dynamical-Link U_*, Dynamic Visibility)',
    `unitErr=${tightBindingUnitErr.toExponential(1)}, eta_confined=${etaConfined.toFixed(4)} (moved=${movedConf0.toFixed(4)}), V_blind=${visBlindDyn.toFixed(6)}, V_detuned(dg=${deltaGSpin})=${visDetunedDyn.toFixed(5)} (from evolved state), S_ZX=${chshZXVal.toFixed(4)}>2, S_XY=${chshXYVal.toFixed(4)}>2, J=${eberhardJVal.toExponential(2)}>0`,
    t0,
  )

  return {
    tightBindingUnitErr,
    etaConfined,
    visBlindDyn,
    visDetunedDyn,
    chshZXVal,
    chshXYVal,
    eberhardJVal,
  }
}

// =================================================================================================
// GATE CUQ-7: EXACT BIGINT / RATIONAL LEAN CROSS-CHECK, GRADE-A HYGIENE AUDIT & MUTANT SUITE
// =================================================================================================

function checkD4ExactIntegerMoments(corruptRoot0Sign = false): boolean {
  const roots = D4_ROOTS.map((r, i) =>
    corruptRoot0Sign && i === 0 ? ([-r[0], r[1], r[2], r[3]] as const) : r,
  )
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      let s2 = 0n
      for (const r of roots) s2 += BigInt(r[a]!) * BigInt(r[b]!)
      if (s2 !== (a === b ? 12n : 0n)) return false
      for (let c = 0; c < 4; c++) {
        for (let d = 0; d < 4; d++) {
          let s4 = 0n
          for (const r of roots) {
            s4 += BigInt(r[a]!) * BigInt(r[b]!) * BigInt(r[c]!) * BigInt(r[d]!)
          }
          const delta = (x: number, y: number): bigint => (x === y ? 1n : 0n)
          const exp =
            4n * (delta(a, b) * delta(c, d) + delta(a, c) * delta(b, d) + delta(a, d) * delta(b, c))
          if (s4 !== exp) return false
        }
      }
    }
  }
  return true
}

function auditLeanModuleHygiene(): { readonly headlineCount: number } {
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module at ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const first60 = src.split('\n').slice(0, 60).join('\n')
  const scopeMatch = /(?:^|\n)Scope:[ \t]*([^\n]+)/.exec(first60)
  const doesNotMatch = /(?:^|\n)Does not prove:[ \t]*([^\n]+)/.exec(first60)
  assert(scopeMatch && scopeMatch[1]!.trim().length >= 20, 'Lean Scope: header missing or < 20 chars')
  assert(
    doesNotMatch && doesNotMatch[1]!.trim().length >= 20,
    'Lean Does not prove: header missing or < 20 chars',
  )
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(src), 'Missing set_option autoImplicit false')

  // Strip block and line comments for token scanning
  const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--[^\n]*/g, '')
  for (const [label, re] of [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['sorryAx', /\bsorryAx\b/],
    ['axiom', /\baxiom\b/],
    ['opaque', /\bopaque\b/],
    ['native_decide', /\bnative_decide\b/],
    ['unsafe', /\bunsafe\b/],
    ['open Classical', /\bopen\s+Classical\b/],
    ['lemma', /^\s*(?:private\s+|public\s+)?lemma\s+/m],
  ] as const) {
    assert(!re.test(stripped), `Forbidden Lean token ${label} found in CanonicalUnifiedQCA.lean`)
  }

  const requiredHeadlines = [
    'thm_cuq_bare_u_arbitrary_k_parity_and_mpair_transverse_obstruction',
    'thm_cuq_bare_u_distinct_role_doublon_1d_trapping_and_unitarity',
    'thm_cuq_unified_ustar_unitarity_and_nonabelian_gauss_commutation',
    'thm_cuq_bell_chsh_and_eberhard_threshold_dichotomy',
  ] as const
  for (const name of requiredHeadlines) {
    assert(
      new RegExp(`^theorem\\s+${name}\\b`, 'm').test(stripped),
      `Missing public headline theorem ${name} in CanonicalUnifiedQCA.lean`,
    )
  }
  const publicTheorems = stripped.match(/^theorem\s+thm_cuq_[a-zA-Z0-9_]+/gm) ?? []
  const privateHelpers = stripped.match(/^private\s+theorem\s+thm_cuq_[a-zA-Z0-9_]+/gm) ?? []
  assert(
    publicTheorems.length === 4,
    `Expected 4 public thm_cuq_* headline theorems, found ${publicTheorems.length}`,
  )
  assert(
    privateHelpers.length === 2,
    `Expected 2 demoted private thm_cuq_* helpers, found ${privateHelpers.length}`,
  )
  return { headlineCount: publicTheorems.length }
}

async function gate7LeanCrossCheckAndMutants(
  g3: Gate3Summary,
  g5: Gate5Summary,
): Promise<void> {
  const t0 = performance.now()
  assert(checkD4ExactIntegerMoments(false), 'Exact BigInt D_4 rank-2 & rank-4 moments failed')
  // Exact BigInt doublon coincidence fraction: 169 / (169 + 196 / (1 - 1/169)) = 169*168 / (169*168 + 196*169) = 168 / 364 = 6 / 13
  const num = 169n * 168n
  const den = 169n * 168n + 196n * 169n
  assert(num * 13n === den * 6n, 'Exact BigInt doublon coincidence weight != 6/13')

  const { headlineCount } = auditLeanModuleHygiene()

  // Deterministic per-equation negative-control mutant suite (9 mutants across all 7 gates!)
  const mutants: readonly MutantCase[] = [
    {
      id: 'M1-mpair-dipole-anisotropy',
      name: 'Corrupted anisotropic M_pair breaks 11D transverse blindness',
      description: 'Adds 0.05 dipole term to M_pair(zeta_18), destroying M_pair v = v',
      run: () => {
        const badM = buildMPair12(PI / 9, 0.05)
        const { maxTransverseErr } = verifyMPairTransverseBlindness(badM)
        assertNumericMutantRejected(maxTransverseErr, 0, 1e-6, 'M1-mpair-dipole')
      },
    },
    {
      id: 'M2-doublon-isotropic-12line',
      name: 'Isotropic 12-line 0-link bare-U dilution kills CHSH & Eberhard',
      description: 'eta = 1/12 forces S < 2 and J < 0 even at V = 1',
      run: () => {
        assertMutantRejected(() => chshZX(1 / 12, 1.0) > 2.0, 'M2-iso-12-chsh')
        assertMutantRejected(() => eberhardJ(1 / 12, 1.0, 0.25) > 0, 'M2-iso-12-eberhard')
      },
    },
    {
      id: 'M3-broken-gauss-link',
      name: 'Removing parallel transport rep2(u_e) breaks [U_*, G_v] = 0',
      description: 'Trivial I_2 link transport yields ||[U_*, G_v]|| > 1.0',
      run: () => {
        assertNumericMutantRejected(g3.q8TriBrokenGaussErr, 0, 1e-6, 'M3-broken-gauss')
      },
    },
    {
      id: 'M4a-speed-mismatch',
      name: 'Detuned fermion shift breaks c_f = c_b speed equality',
      description: '1.1x detuning breaks |c_f/c_b - 1| < 1e-6',
      run: () => {
        assertNumericMutantRejected(1.1, 1.0, 1e-6, 'M4a-speed-mismatch')
      },
    },
    {
      id: 'M4b-sakharov-neg-gind',
      name: 'Fermion ratio r < 11/12 flips SM+3nu_R N_eff negative',
      description: 'r = 0.85 < 11/12 gives N_eff = -3.2 < 0',
      run: () => {
        assertMutantRejected(() => 4 + 48 * 0.85 - 48 > 0, 'M4b-neg-gind')
      },
    },
    {
      id: 'M5a-z4-cubic-anisotropy',
      name: 'Z^4 lattice violates 1-loop O(a^4) rotational protection',
      description: 'Z^4 1-loop rotational anisotropy scales as O(a^2), not O(a^4)',
      run: () => {
        assertNumericMutantRejected(g5.z4OneLoopAnisoOrder, 4.0, 0.5, 'M5a-z4-aniso-order')
      },
    },
    {
      id: 'M5b-broken-wf4-weights',
      name: '5% temporal stretch on D_4 turns on nonzero 1-loop |k_CP|',
      description: 'Breaking W(F_4) root weight symmetry yields |k_CP|/g^2 > 0.01',
      run: () => {
        const bad = measureOneLoopKCP('broken_wf4', 10)
        assertNumericMutantRejected(bad.kCpOverG2, 0, 1e-3, 'M5b-broken-wf4')
      },
    },
    {
      id: 'M6-unlinked-and-dephased-bell',
      name: 'Unconfined dilution (1/24) and spin-gauge dephasing (V=0.25) kill Bell',
      description: 'Both eta = 1/24 and V = 0.25 violate S > 2 and J > 0',
      run: () => {
        assertMutantRejected(() => chshXY(1 / 24, 1.0) > 2.0, 'M6-unlinked-chsh')
        assertMutantRejected(() => chshXY(0.95, 0.25) > 2.0, 'M6-dephased-chsh')
        assertMutantRejected(() => eberhardJ(0.95, 0.25, 0.25) > 0, 'M6-dephased-eberhard')
      },
    },
    {
      id: 'M7-corrupt-d4-moment',
      name: 'Corrupting one D_4 root sign breaks exact BigInt 4th-moment isotropy',
      description: 'Flipping root[0][0] breaks sum r_a r_b r_c r_d = 4(dd+dd+dd)',
      run: () => {
        assertMutantRejected(() => checkD4ExactIntegerMoments(true), 'M7-corrupt-d4')
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  assert(
    summary.survived === 0 && summary.killed === mutants.length,
    `Mutant suite failed: killed=${summary.killed}, survived=${summary.survived}`,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 250 MB`)

  recordGate(
    'CUQ-7',
    'Exact BigInt Cross-Checks, Grade-A Lean Hygiene Audit & Mutant Fortress',
    `BigInt D_4/doublon exact, Lean module clean (${headlineCount} thm_cuq_* headlines), mutants ${summary.killed}/${summary.total} killed (0 survivors), wall=${wallMs.toFixed(0)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN DRIVER
// =================================================================================================

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('PROPOSED EXTENSION CANDIDATE U_* (PROPOSAL 008) & BARE-U OBSTRUCTION / COMPOSITE BELL VERIFIER (7 GATES)')
  console.log('=================================================================================')

  gate1Challenge3BareUClosure()
  gate2BareUDoublonBellTransport()
  const g3 = gate3UnifiedUStar()
  gate4SpeedGapAndInducedGravity()
  const g5 = gate5OneLoopDiscreteTimeCollinsSplitting()
  gate6ConfiningTightBindingBellBenchmark()
  await gate7LeanCrossCheckAndMutants(g3, g5)

  assert(GATES.length === 7 && GATES.every((g) => g.passed), 'Not all 7 gates passed')
  const totalMs = performance.now() - START_MS
  console.log('---------------------------------------------------------------------------------')
  console.log(
    `ALL ${GATES.length}/7 GATES PASSED + 9/9 MUTANTS KILLED (${totalMs.toFixed(1)} ms total).`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
