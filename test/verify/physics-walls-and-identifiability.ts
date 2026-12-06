// =================================================================================================
// VIBE THEORY FUNDAMENTAL PHYSICS WALLS & NUISANCE-PROJECTED IDENTIFIABILITY VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external dependencies), strictly deterministic (zero PRNG),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (resolves paths via import.meta.url), fast (< 5 s, < 250 MB
// RSS), fail-closed (hard assert() on every gate), ending with `export {}`.
//
// Mirrors the six Lean 4.35.0 headline theorems in
// `code/proof/Vibe/PhysicsWallsAndIdentifiability.lean`:
//   1. `thm_pw_nuisance_projector_idempotent_and_orthogonal`
//   2. `thm_pw_balanced_2x2_valence_arousal_orthogonality`
//   3. `thm_pw_d4_ym_crossover_window_and_lambda_matching`
//   4. `thm_pw_double_horizon_warp_and_unimodular_decoupling`
//   5. `thm_pw_spin10_rge_unification_miss_and_threshold_shift`
//   6. `thm_pw_nonamenable_twosided_dispersion_and_no_recurrence`
//
// Seven Fail-Closed Gates:
//   - PW-1: Nuisance-projected Jacobian conditioning sigma_min(P_perp J_theta) for the prospective
//           N = 84 2x2 arousal-canceling human TMS-EEG PCI/valence protocol vs confounded controls.
//   - PW-2: Nuisance-projected Jacobian conditioning sigma_min(P_perp J_theta) for the 4-probe
//           cosmology likelihood (Planck PR3 + DESI DR2 + Pantheon+ + SH0ES) projecting out
//           (H_0, Omega_m, r_d, M_B) against (A_log, w_0, w_a), plus live Planck PR3 null check.
//   - PW-3: Wall 2.1 -- 4D D_4 vs Z^4 1-loop SU(2)/SU(3) Lambda-ratio matching (Celmaster 1982 /
//           Dashen-Gross), certified Dobrushin ceilings beta_D, Balaban UV threshold beta_UV, and
//           finite open crossover window [beta_D, beta_UV].
//   - PW-4: Wall 2.2 -- {3,4,3,4} double-horizon exponential warp lambda^{-2k} (k = 80 -> 10^-122.49)
//           vs observed rho_Lambda / M_Pl^4 (~10^-122.91) and exact 4D unimodular shift decoupling.
//   - PW-5: Wall 2.4 -- 1-loop & 2-loop SM and Spin(10) -> Pati-Salam -> SM RGE running from the
//           b ~= 9 Dvali coarse-graining scale M_heavy ~= 1.24-1.31 x 10^16 GeV, reporting both
//           exact single-scale non-SUSY mismatch and split-threshold alignment.
//   - PW-6: Wall 2.5 -- Non-amenable exponential shell growth (>= 18^D), exact bijective time-reversal
//           two-sided dispersion symmetry (T U T = U^-1), Lean 4.35.0 Grade-A hygiene audit, and
//           runtime / RSS budgets.
//   - PW-7: Deterministic per-equation negative-control mutant audit (6/6 mutants killed, 0 survivors).
// =================================================================================================

import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const COSMO_BUNDLE1_PATH = resolve(REPO_ROOT, 'note/data/cosmo/planck-desi-shoes-lz-public.json')
const COSMO_BUNDLE2_PATH = resolve(REPO_ROOT, 'note/data/cosmo/planck-ttteee-pantheon-public.json')
const D4_PERT_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-perturbation-rust/results-full.json',
)
const D4_BALABAN_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-balaban-su3-scaling-rust/results-full.json',
)
const INDUCED_UV_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/induced-uv-tomboulis-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/PhysicsWallsAndIdentifiability.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 10000
const MAX_RSS_BYTES = 250 * 1024 * 1024

const PI = Math.PI
const SQRT2 = Math.SQRT2
const LN3 = Math.log(3)
const C_KM_S = 299_792.458
const MPC_TO_M = 3.0856775814913673e22

// =================================================================================================
// 0. VERSION-LOCKED EXTERNAL CONSTANTS & LOCAL ARTIFACT PROVENANCE (FAIL-CLOSED BEFORE ANY GATE)
// =================================================================================================

const PROVENANCE = {
  codata2022: {
    release: 'CODATA-2022',
    doi: '10.1103/RevModPhys.97.025002',
    G_N: { value: 6.6743e-11, sigma: 1.5e-15, quotedRelUnc: 2.2e-5 },
    hbar: { value: 1.054571817e-34, sigma: 0, quotedRelUnc: 0 },
    c: { value: 299792458, sigma: 0, quotedRelUnc: 0 },
    eCharge: { value: 1.602176634e-19, sigma: 0, quotedRelUnc: 0 },
    mPlGev: { value: 1.22089e19, sigma: 1.4e14, quotedRelUnc: 1.1e-5 },
    ellPM: { value: 1.616255e-35, sigma: 1.8e-40, quotedRelUnc: 1.1e-5 },
  },
  pdg2024: {
    release: 'PDG-2024',
    doi: '10.1103/PhysRevD.110.030001',
    mZGev: { value: 91.1879, sigma: 0.0021, quotedRelUnc: 2.3e-5 },
    mWPoleGev: 80.3625,
    mTPoleGev: 172.6036,
    alphaEmInvMz: { value: 127.951, sigma: 0.009, quotedRelUnc: 7.03e-5 },
    sin2ThetaWMz: { value: 0.23122, sigma: 0.00004, quotedRelUnc: 1.73e-4 },
    alphaSMz: { value: 0.118, sigma: 0.0009, quotedRelUnc: 7.63e-3 },
    alphaEmInv0: { value: 137.035999177, sigma: 2.1e-8, quotedRelUnc: 1.53e-10 },
  },
  localArtifacts: [
    {
      relPath: 'note/data/cosmo/planck-desi-shoes-lz-public.json',
      absPath: COSMO_BUNDLE1_PATH,
      sha256: 'e8680c23937d09cf1585789c5101968fa4728c5970f3aabcd9dd344da1586634',
    },
    {
      relPath: 'note/data/cosmo/planck-ttteee-pantheon-public.json',
      absPath: COSMO_BUNDLE2_PATH,
      sha256: '4e83d488af5f545430439ab49b6a3d6aab5918b76aa8c0106aebf229b265d10e',
    },
    {
      relPath: 'code/compute/physics/d4-perturbation-rust/results-full.json',
      absPath: D4_PERT_JSON_PATH,
      sha256: '71ce494726900700b11c9be703a50920e59ddf4fccd6e9245681126cee99489a',
    },
    {
      relPath: 'code/compute/physics/d4-balaban-su3-scaling-rust/results-full.json',
      absPath: D4_BALABAN_JSON_PATH,
      sha256: '2da4ad0e7d1d855054b83c496a3cf9c0eb62e41793a741be243ca18646b3b187',
    },
    {
      relPath: 'code/compute/physics/induced-uv-tomboulis-rust/results-full.json',
      absPath: INDUCED_UV_JSON_PATH,
      sha256: 'e94bccbb1d4d39667059d0a5d4ae1fd1d3cac2fca3b7fe3950e403a2d6c3b04c',
    },
  ],
} as const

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

function assertAbsClose(actual: number, expected: number, tol: number, label: string): void {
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
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, detail, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

function auditProvenance(): void {
  const { G_N, hbar, c, eCharge, mPlGev, ellPM } = PROVENANCE.codata2022
  for (const [name, entry] of [
    ['CODATA G_N', G_N],
    ['CODATA M_Pl', mPlGev],
    ['CODATA ell_P', ellPM],
    ['PDG M_Z', PROVENANCE.pdg2024.mZGev],
    ['PDG alpha_EM^-1(M_Z)', PROVENANCE.pdg2024.alphaEmInvMz],
    ['PDG sin^2 theta_W', PROVENANCE.pdg2024.sin2ThetaWMz],
    ['PDG alpha_s(M_Z)', PROVENANCE.pdg2024.alphaSMz],
    ['PDG alpha_EM^-1(0)', PROVENANCE.pdg2024.alphaEmInv0],
  ] as const) {
    const rel = entry.sigma / Math.abs(entry.value)
    const diff = Math.abs(rel - entry.quotedRelUnc) / entry.quotedRelUnc
    assert(diff <= 0.06, `${name} uncertainty reconciliation failed (diff=${(100 * diff).toFixed(2)}%)`)
  }

  const mPlKg = Math.sqrt((hbar.value * c.value) / G_N.value)
  const mPlDerivedGev = (mPlKg * c.value * c.value) / (eCharge.value * 1e9)
  const ellPDerivedM = Math.sqrt((hbar.value * G_N.value) / Math.pow(c.value, 3))
  assert(
    Math.abs(mPlDerivedGev - mPlGev.value) / mPlGev.value < 1e-5,
    'CODATA-2022 M_Pl internal consistency failed',
  )
  assert(
    Math.abs(ellPDerivedM - ellPM.value) / ellPM.value < 1e-5,
    'CODATA-2022 ell_P internal consistency failed',
  )

  for (const art of PROVENANCE.localArtifacts) {
    assert(existsSync(art.absPath), `Missing local artifact: ${art.relPath}`)
    const actualSha = createHash('sha256').update(readFileSync(art.absPath)).digest('hex')
    assert(
      actualSha === art.sha256,
      `SHA-256 mismatch for ${art.relPath}: expected ${art.sha256}, got ${actualSha}`,
    )
  }

  console.log(
    `[PROVENANCE] Locked CODATA-2022 + PDG-2024 constants & ${PROVENANCE.localArtifacts.length}/5 local JSON SHA-256 digests.`,
  )
}

// =================================================================================================
// 1. EXACT LINEAR ALGEBRA, SYMMETRIC JACOBI EIGENSOLVER, CHOLESKY & NUISANCE PROJECTOR P_perp
// =================================================================================================

type Mat = number[][]

function zeros(m: number, n: number): Mat {
  return Array.from({ length: m }, () => new Array<number>(n).fill(0))
}

function eye(n: number): Mat {
  const M = zeros(n, n)
  for (let i = 0; i < n; i += 1) M[i]![i] = 1
  return M
}

function transpose(A: readonly (readonly number[])[]): Mat {
  const m = A.length
  const n = A[0]!.length
  const T = zeros(n, m)
  for (let i = 0; i < m; i += 1) {
    for (let j = 0; j < n; j += 1) {
      T[j]![i] = A[i]![j]!
    }
  }
  return T
}

function matMul(A: readonly (readonly number[])[], B: readonly (readonly number[])[]): Mat {
  const m = A.length
  const k = A[0]!.length
  const n = B[0]!.length
  assert(B.length === k, `matMul dimension mismatch: ${m}x${k} * ${B.length}x${n}`)
  const C = zeros(m, n)
  for (let i = 0; i < m; i += 1) {
    const ci = C[i]!
    const ai = A[i]!
    for (let t = 0; t < k; t += 1) {
      const ait = ai[t]!
      if (ait === 0) continue
      const bt = B[t]!
      for (let j = 0; j < n; j += 1) {
        ci[j] = ci[j]! + ait * bt[j]!
      }
    }
  }
  return C
}

function matSub(A: readonly (readonly number[])[], B: readonly (readonly number[])[]): Mat {
  const m = A.length
  const n = A[0]!.length
  const C = zeros(m, n)
  for (let i = 0; i < m; i += 1) {
    for (let j = 0; j < n; j += 1) {
      C[i]![j] = A[i]![j]! - B[i]![j]!
    }
  }
  return C
}

function frobNorm(A: readonly (readonly number[])[]): number {
  let s = 0
  for (let i = 0; i < A.length; i += 1) {
    for (let j = 0; j < A[i]!.length; j += 1) {
      const v = A[i]![j]!
      s += v * v
    }
  }
  return Math.sqrt(s)
}

function jacobiSymmetric(AIn: readonly (readonly number[])[]): {
  readonly values: number[]
  readonly vectors: Mat
} {
  const n = AIn.length
  const A: Mat = AIn.map((r) => [...r])
  const V = eye(n)
  for (let sweep = 0; sweep < 100; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = A[p]![q]!
        const aAbs = Math.abs(apq)
        if (aAbs > maxOff) maxOff = aAbs
        if (aAbs < 1e-15) continue
        const app = A[p]![p]!
        const aqq = A[q]![q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
        const s = t * c
        A[p]![p] = app - t * apq
        A[q]![q] = aqq + t * apq
        A[p]![q] = 0
        A[q]![p] = 0
        for (let r = 0; r < n; r += 1) {
          if (r !== p && r !== q) {
            const arp = A[r]![p]!
            const arq = A[r]![q]!
            const nrp = c * arp - s * arq
            const nrq = s * arp + c * arq
            A[r]![p] = nrp
            A[p]![r] = nrp
            A[r]![q] = nrq
            A[q]![r] = nrq
          }
          const vrp = V[r]![p]!
          const vrq = V[r]![q]!
          V[r]![p] = c * vrp - s * vrq
          V[r]![q] = s * vrp + c * vrq
        }
      }
    }
    if (maxOff < 1e-14) break
  }

  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => A[b]![b]! - A[a]![a]!)
  const values = order.map((idx) => A[idx]![idx]!)
  const vectors = zeros(n, n)
  for (let col = 0; col < n; col += 1) {
    const src = order[col]!
    for (let row = 0; row < n; row += 1) {
      vectors[row]![col] = V[row]![src]!
    }
  }
  return { values, vectors }
}

function buildNuisanceProjector(Jnu: readonly (readonly number[])[]): {
  readonly Pperp: Mat
  readonly symErr: number
  readonly idemErr: number
  readonly annErr: number
} {
  const m = Jnu.length
  const q = Jnu[0]!.length
  const JnuT = transpose(Jnu)
  const gram = matMul(JnuT, Jnu)
  const { values, vectors } = jacobiSymmetric(gram)
  const lamMax = Math.max(1e-30, Math.abs(values[0] ?? 0))
  const tol = 1e-12 * lamMax

  // Moore-Penrose pseudoinverse G^+ = V diag(lam_i^+) V^T
  const gPinv = zeros(q, q)
  for (let k = 0; k < q; k += 1) {
    const lam = values[k]!
    if (lam > tol) {
      const invLam = 1 / lam
      for (let i = 0; i < q; i += 1) {
        const vik = vectors[i]![k]!
        for (let j = 0; j < q; j += 1) {
          gPinv[i]![j] = gPinv[i]![j]! + invLam * vik * vectors[j]![k]!
        }
      }
    }
  }

  const projNu = matMul(matMul(Jnu, gPinv), JnuT)
  const Pperp = matSub(eye(m), projNu)
  const symErr = frobNorm(matSub(transpose(Pperp), Pperp))
  const idemErr = frobNorm(matSub(matMul(Pperp, Pperp), Pperp))
  const annErr = frobNorm(matMul(Pperp, Jnu))
  return { Pperp, symErr, idemErr, annErr }
}

type IdentifiabilityMetrics = {
  readonly rank: number
  readonly singularValues: readonly number[]
  readonly sigmaMin: number
  readonly sigmaMax: number
  readonly kappaFisher: number
  readonly retentionFractions: readonly number[]
  readonly projSymErr: number
  readonly projIdemErr: number
  readonly projAnnErr: number
}

function analyzeProjectedJacobian(
  Jtheta: readonly (readonly number[])[],
  Jnu: readonly (readonly number[])[],
): IdentifiabilityMetrics {
  const { Pperp, symErr, idemErr, annErr } = buildNuisanceProjector(Jnu)
  assert(symErr < 1e-11, `P_perp symmetry defect ${symErr}`)
  assert(idemErr < 1e-11, `P_perp idempotence defect ${idemErr}`)
  assert(annErr < 1e-10 * Math.max(1, frobNorm(Jnu)), `P_perp J_nu annihilation defect ${annErr}`)

  const projJ = matMul(Pperp, Jtheta)
  const p = Jtheta[0]!.length
  const m = Jtheta.length
  const retentionFractions: number[] = []
  for (let col = 0; col < p; col += 1) {
    let rawSq = 0
    let projSq = 0
    for (let row = 0; row < m; row += 1) {
      const a = Jtheta[row]![col]!
      const b = projJ[row]![col]!
      rawSq += a * a
      projSq += b * b
    }
    retentionFractions.push(rawSq > 0 ? Math.sqrt(projSq / rawSq) : 0)
  }

  const fisher = matMul(transpose(projJ), projJ)
  const { values } = jacobiSymmetric(fisher)
  const singularValues = values.map((v) => Math.sqrt(Math.max(0, v)))
  const sigmaMax = singularValues[0] ?? 0
  const sigmaMin = singularValues[singularValues.length - 1] ?? 0
  const rankTol = 1e-10 * Math.max(1, sigmaMax)
  const rank = singularValues.filter((s) => s > rankTol).length
  const kappaFisher = sigmaMin > rankTol ? (sigmaMax / sigmaMin) ** 2 : Number.POSITIVE_INFINITY

  return {
    rank,
    singularValues,
    sigmaMin,
    sigmaMax,
    kappaFisher,
    retentionFractions,
    projSymErr: symErr,
    projIdemErr: idemErr,
    projAnnErr: annErr,
  }
}

function choleskyLower(C: readonly (readonly number[])[]): Mat {
  const n = C.length
  const L = zeros(n, n)
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j <= i; j += 1) {
      let s = C[i]![j]!
      for (let k = 0; k < j; k += 1) s -= L[i]![k]! * L[j]![k]!
      if (i === j) {
        assert(s > 0, `Covariance matrix not SPD at index ${i} (pivot=${s})`)
        L[i]![j] = Math.sqrt(s)
      } else {
        L[i]![j] = s / L[j]![j]!
      }
    }
  }
  return L
}

function forwardSolveLower(L: readonly (readonly number[])[], b: readonly number[]): number[] {
  const n = L.length
  const y = new Array<number>(n).fill(0)
  for (let i = 0; i < n; i += 1) {
    let s = b[i]!
    for (let j = 0; j < i; j += 1) s -= L[i]![j]! * y[j]!
    y[i] = s / L[i]![i]!
  }
  return y
}

// =================================================================================================
// GATE PW-1: PROSPECTIVE N = 84 2x2 AROUSAL-CANCELING HUMAN TMS-EEG IDENTIFIABILITY
// =================================================================================================

type TmsGateSummary = {
  readonly balanced: IdentifiabilityMetrics
  readonly confounded: IdentifiabilityMetrics
  readonly rank1Collapse: IdentifiabilityMetrics
}

function gate1TmsEegIdentifiability(): TmsGateSummary {
  const t0 = performance.now()
  const nSubjects = 84
  const sqrtN = Math.sqrt(nSubjects)

  // Four balanced 2x2 factorial cells: (I, V) in {(+1,+1), (+1,-1), (-1,+1), (-1,-1)}
  // Three whitened neurophysiological channels per cell: [PCI, FAA, LPP] (unit noise SD per subject)
  // Channel noise SDs (physiological benchmarks): sigma_PCI = 0.06, sigma_FAA = 0.18, sigma_LPP = 1.50 uV
  // Standardized effect-size loadings (in within-subject SD units per unit axis shift):
  //   theta_I (integration) -> strong PCI (+0.75 SD), weak LPP (+0.15 SD)
  //   theta_V (C-odd valence) -> strong FAA (+0.70 SD), signed LPP contrast (+0.55 SD)
  //   nu_arousal (C-even salience) -> positive on PCI (+0.45) and LPP (+0.85) across all 4 cells
  //   nu_alpha (baseline alpha offset) -> uniform shift on FAA (+0.90) across all 4 cells
  //   nu_emg (scalp muscle artifact) -> uniform shift on PCI (+0.30) and LPP (+0.65) across cells
  const cells: readonly (readonly [number, number])[] = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]

  const buildDesign = (
    valencePattern: readonly number[],
    arousalPattern: readonly number[],
  ): { readonly Jtheta: Mat; readonly Jnu: Mat } => {
    const Jtheta: Mat = []
    const Jnu: Mat = []
    for (let c = 0; c < 4; c += 1) {
      const iVal = cells[c]![0]
      const vVal = valencePattern[c]!
      const aVal = arousalPattern[c]!
      // Channel 0: PCI (whitened by sqrt(N))
      Jtheta.push([sqrtN * 0.75 * iVal, sqrtN * 0.05 * vVal])
      Jnu.push([sqrtN * 0.45 * aVal, 0, sqrtN * 0.30 * aVal, sqrtN * 0.25])
      // Channel 1: FAA (frontal alpha asymmetry)
      Jtheta.push([sqrtN * 0.05 * iVal, sqrtN * 0.70 * vVal])
      Jnu.push([0, sqrtN * 0.90 * aVal, 0, sqrtN * 0.20])
      // Channel 2: LPP (late positive potential)
      Jtheta.push([sqrtN * 0.15 * iVal, sqrtN * 0.55 * vVal])
      Jnu.push([sqrtN * 0.85 * aVal, 0, sqrtN * 0.65 * aVal, sqrtN * 0.30])
    }
    return { Jtheta, Jnu }
  }

  // (a) Balanced 2x2 arousal-canceling design: V = (+1, -1, +1, -1), arousal matched a = (1, 1, 1, 1)
  const balDesign = buildDesign([1, -1, 1, -1], [1, 1, 1, 1])
  const balanced = analyzeProjectedJacobian(balDesign.Jtheta, balDesign.Jnu)
  assert(balanced.rank === 2, `Balanced 2x2 TMS-EEG must have rank 2, got ${balanced.rank}`)
  assert(balanced.sigmaMin > 10.0, `N = 84 balanced sigma_min too small: ${balanced.sigmaMin}`)
  assert(balanced.kappaFisher < 3.0, `N = 84 balanced kappa_F too large: ${balanced.kappaFisher}`)
  assertAbsClose(balanced.retentionFractions[0]!, 1.0, 1e-12, 'Balanced theta_I nuisance retention')
  assertAbsClose(balanced.retentionFractions[1]!, 1.0, 1e-12, 'Balanced theta_V nuisance retention')

  // (b) Non-orthogonal arousal-confounded design: valence covaries with arousal (V = a = (+1, 0, +1, 0))
  // Because arousal/alpha/EMG nuisances track the same cell pattern a_c on every channel, P_perp wipes V!
  const confDesign = buildDesign([1, 0, 1, 0], [1, 0, 1, 0])
  const confounded = analyzeProjectedJacobian(confDesign.Jtheta, confDesign.Jnu)
  assert(confounded.rank === 1, `Confounded TMS-EEG design must drop to rank 1, got ${confounded.rank}`)
  assert(confounded.sigmaMin < 1e-11, `Confounded TMS-EEG sigma_min did not collapse: ${confounded.sigmaMin}`)

  // (c) Rank-1 collapse control V = f(I) where both target parameters move identically along I
  const r1Jtheta: Mat = []
  for (let c = 0; c < 4; c += 1) {
    const iVal = cells[c]![0]
    r1Jtheta.push([sqrtN * 0.75 * iVal, sqrtN * 0.75 * iVal])
    r1Jtheta.push([sqrtN * 0.05 * iVal, sqrtN * 0.05 * iVal])
    r1Jtheta.push([sqrtN * 0.15 * iVal, sqrtN * 0.15 * iVal])
  }
  const rank1Collapse = analyzeProjectedJacobian(r1Jtheta, balDesign.Jnu)
  assert(rank1Collapse.rank === 1 && rank1Collapse.sigmaMin < 1e-11, 'Rank-1 V=f(I) control must collapse')

  console.log('\n--- Gate PW-1: Prospective N = 84 2x2 Human TMS-EEG Nuisance-Projected Conditioning ---')
  console.log(
    `  Balanced 2x2 (I, V) vs (arousal, alpha, EMG): rank=${balanced.rank}/2, sigma_min=${balanced.sigmaMin.toFixed(4)}, sigma_max=${balanced.sigmaMax.toFixed(4)}, kappa_F=${balanced.kappaFisher.toFixed(4)}, retention=[${balanced.retentionFractions.map((x) => (100 * x).toFixed(1) + '%').join(', ')}]`,
  )
  console.log(
    `  Confounded non-orthogonal design            : rank=${confounded.rank}/2, sigma_min=${confounded.sigmaMin.toExponential(2)}, kappa_F=Inf (UNIDENTIFIABLE)`,
  )
  console.log(
    `  Rank-1 collapse control V = f(I)            : rank=${rank1Collapse.rank}/2, sigma_min=${rank1Collapse.sigmaMin.toExponential(2)}, kappa_F=Inf (REJECTED)`,
  )

  recordGate(
    'PW-1',
    'Tier A/C',
    'Prospective N = 84 2x2 Arousal-Canceling Human TMS-EEG P_perp J_theta Conditioning',
    true,
    `Balanced: rank=2/2, sigma_min=${balanced.sigmaMin.toFixed(3)}, kappa_F=${balanced.kappaFisher.toFixed(3)}, 100% nuisance-orthogonal; Confounded & V=f(I): rank=1, sigma_min < 1e-11`,
    t0,
  )

  return { balanced, confounded, rank1Collapse }
}

// =================================================================================================
// GATE PW-2: 4-PROBE COSMOLOGY LIKELIHOOD P_perp J_theta & LIVE PLANCK PR3 LOG-OSC NULL
// =================================================================================================

interface CosmoBundle1 {
  readonly planck_2018_pr3_tt: {
    readonly bins: readonly {
      readonly ell_eff: number
      readonly d_ell_obs: number
      readonly sigma_sym: number
      readonly d_ell_lcdm: number
    }[]
  }
  readonly desi_dr2_2025_bao: {
    readonly rows: readonly { readonly z: number; readonly value: number; readonly quantity: string }[]
    readonly covariance: readonly (readonly number[])[]
  }
  readonly planck_2018_compressed_cmb: {
    readonly mean: readonly number[]
    readonly sigma: readonly number[]
    readonly correlation: readonly (readonly number[])[]
  }
  readonly shoes_2022_h0: { readonly h0_km_s_mpc: number; readonly sigma_km_s_mpc: number }
}

interface CosmoBundle2 {
  readonly planck_2018_pr3_te: {
    readonly bins: readonly {
      readonly ell_eff: number
      readonly d_ell_obs: number
      readonly sigma_sym: number
      readonly d_ell_lcdm: number
    }[]
  }
  readonly planck_2018_pr3_ee: {
    readonly bins: readonly {
      readonly ell_eff: number
      readonly d_ell_obs: number
      readonly sigma_sym: number
      readonly d_ell_lcdm: number
    }[]
  }
  readonly pantheon_plus_binned: {
    readonly bins: readonly { readonly z_bin: number; readonly m_b_bin: number }[]
    readonly covariance: readonly (readonly number[])[]
  }
}

function solveSteinbergLambda(): number {
  let x = 18.28
  for (let i = 0; i < 40; i += 1) {
    const f = ((x - 21) * x + 51) * x - 23
    const df = (3 * x - 42) * x + 51
    x -= f / df
  }
  return x
}

function gaussLegendre(n: number): { readonly x: Float64Array; readonly w: Float64Array } {
  const x = new Float64Array(n)
  const w = new Float64Array(n)
  const m = (n + 1) >> 1
  for (let i = 0; i < m; i += 1) {
    let z = Math.cos((PI * (i + 0.75)) / (n + 0.5))
    let pp = 0
    for (let it = 0; it < 30; it += 1) {
      let p1 = 1
      let p2 = 0
      for (let j = 1; j <= n; j += 1) {
        const p3 = p2
        p2 = p1
        p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
      }
      pp = (n * (z * p1 - p2)) / (z * z - 1)
      const z1 = z
      z = z1 - p1 / pp
      if (Math.abs(z - z1) <= 1e-15) break
    }
    x[i] = -z
    x[n - 1 - i] = z
    w[i] = w[n - 1 - i] = 2 / ((1 - z * z) * pp * pp)
  }
  return { x, w }
}

const GL64 = gaussLegendre(64)

function integrateGL64(a: number, b: number, fn: (u: number) => number): number {
  const half = 0.5 * (b - a)
  const mid = 0.5 * (b + a)
  let sum = 0
  for (let i = 0; i < 64; i += 1) {
    sum += GL64.w[i]! * fn(mid + half * GL64.x[i]!)
  }
  return half * sum
}

type CosmoGateSummary = {
  readonly omegaLog: number
  readonly planckAHat: number
  readonly planckDeltaChi2: number
  readonly planckPLocal: number
  readonly metrics3: IdentifiabilityMetrics
  readonly metrics4: IdentifiabilityMetrics
}

function fitPlanckLogOsc(
  bins: readonly {
    readonly ell_eff: number
    readonly d_ell_obs: number
    readonly sigma_sym: number
    readonly d_ell_lcdm: number
  }[],
  omegaLog: number,
  injectedAmp: number,
): { readonly aCos: number; readonly aSin: number; readonly aHat: number; readonly deltaChi2: number; readonly pLocal: number } {
  const ellPivot = 1000
  let g00 = 0
  let g01 = 0
  let g11 = 0
  let b0 = 0
  let b1 = 0
  for (const bin of bins) {
    const phi = omegaLog * Math.log(bin.ell_eff / ellPivot)
    const c = Math.cos(phi)
    const s = Math.sin(phi)
    const dObs = bin.d_ell_obs + injectedAmp * bin.d_ell_lcdm * c
    const res = dObs - bin.d_ell_lcdm
    const invSig2 = 1 / (bin.sigma_sym * bin.sigma_sym)
    const w0 = bin.d_ell_lcdm * c
    const w1 = bin.d_ell_lcdm * s
    g00 += w0 * w0 * invSig2
    g01 += w0 * w1 * invSig2
    g11 += w1 * w1 * invSig2
    b0 += w0 * res * invSig2
    b1 += w1 * res * invSig2
  }
  const det = g00 * g11 - g01 * g01
  const aCos = (g11 * b0 - g01 * b1) / det
  const aSin = (-g01 * b0 + g00 * b1) / det
  const aHat = Math.hypot(aCos, aSin)
  const deltaChi2 = aCos * b0 + aSin * b1
  const pLocal = Math.exp(-0.5 * deltaChi2) // Exact 2-dof chi^2 survival function exp(-chi^2 / 2)
  return { aCos, aSin, aHat, deltaChi2, pLocal }
}

function gate2CosmologyIdentifiability(): CosmoGateSummary {
  const t0 = performance.now()
  const b1 = JSON.parse(readFileSync(COSMO_BUNDLE1_PATH, 'utf8')) as CosmoBundle1
  const b2 = JSON.parse(readFileSync(COSMO_BUNDLE2_PATH, 'utf8')) as CosmoBundle2

  const lambdaBall = solveSteinbergLambda()
  const omegaLog = (2 * PI) / Math.log(lambdaBall)
  assertAbsClose(omegaLog, 2.162338, 1e-5, 'Steinberg exact omega_log')

  // Live Planck PR3 TT (83 bins) and joint TT+TE+EE (215 bins) WLS fit at omega_log = 2.162338
  const ttBins = b1.planck_2018_pr3_tt.bins
  const teBins = b2.planck_2018_pr3_te.bins
  const eeBins = b2.planck_2018_pr3_ee.bins
  assert(ttBins.length === 83, `Expected 83 Planck TT bins, got ${ttBins.length}`)
  const allCmbBins = [...ttBins, ...teBins, ...eeBins]
  const planckFitTt = fitPlanckLogOsc(ttBins, omegaLog, 0)
  const planckFit = fitPlanckLogOsc(allCmbBins, omegaLog, 0)
  assert(
    planckFitTt.deltaChi2 < 1.0 && planckFitTt.pLocal > 0.85,
    'Planck PR3 TT omega_log must be null',
  )
  assert(
    planckFit.deltaChi2 < 1.0 && planckFit.pLocal > 0.80,
    'Planck PR3 TT+TE+EE omega_log must be null (p ~ 0.850)',
  )

  // Pre-factor Cholesky matrices for Planck compressed CMB (3x3), DESI DR2 (13x13), Pantheon+ (20x20)
  const cmbSig = b1.planck_2018_compressed_cmb.sigma
  const cmbCorr = b1.planck_2018_compressed_cmb.correlation
  const cmbCov: Mat = zeros(3, 3)
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      cmbCov[i]![j] = cmbCorr[i]![j]! * cmbSig[i]! * cmbSig[j]!
    }
  }
  const Lcmb = choleskyLower(cmbCov)
  const Ldesi = choleskyLower(b1.desi_dr2_2025_bao.covariance)
  const Lpan = choleskyLower(b2.pantheon_plus_binned.covariance)
  const shoesSig = b1.shoes_2022_h0.sigma_km_s_mpc

  const desiRows = b1.desi_dr2_2025_bao.rows
  const panBins = b2.pantheon_plus_binned.bins
  const zStar = 1089.92
  const omegaBH2Fid = 0.02237
  const omegaRadH2 = 2.47282e-5 * (1 + 0.22710731766 * 3.044)
  const ellPivot = 1000

  // Whitened 120-observable forward map y_white(A_cos, A_sin, w0, wa, H0, Om, r_d, M_B)
  const evalWhitened = (
    aCos: number,
    aSin: number,
    w0: number,
    wa: number,
    h0: number,
    omM: number,
    rD: number,
    mB: number,
  ): number[] => {
    const h = h0 / 100
    const omRad = omegaRadH2 / (h * h)
    const omDe = 1 - omM - omRad
    const eOfZ = (z: number): number => {
      const zp1 = 1 + z
      const deFac = Math.pow(zp1, 3 * (1 + w0 + wa)) * Math.exp((-3 * wa * z) / zp1)
      return Math.sqrt(Math.max(1e-12, omM * zp1 * zp1 * zp1 + omRad * zp1 * zp1 * zp1 * zp1 + omDe * deFac))
    }
    const dM = (z: number): number =>
      (C_KM_S / h0) * integrateGL64(0, z, (zp) => 1 / eOfZ(zp))
    const dH = (z: number): number => C_KM_S / (h0 * eOfZ(z))

    // 1. Planck PR3 TT+TE+EE 215 bins (whitened by 1 / sigma_sym)
    const out: number[] = []
    for (const bin of allCmbBins) {
      const phi = omegaLog * Math.log(bin.ell_eff / ellPivot)
      const pred = bin.d_ell_lcdm * (1 + aCos * Math.cos(phi) + aSin * Math.sin(phi))
      out.push(pred / bin.sigma_sym)
    }

    // 2. Planck compressed CMB (R, l_A, omega_b) -- r_star tracks r_d / 1.0185
    const dMStar = dM(zStar)
    const rShift = (Math.sqrt(omM) * h0 * dMStar) / C_KM_S
    const rStar = rD / 1.0185
    const lA = (PI * dMStar) / rStar
    const cmbWhite = forwardSolveLower(Lcmb, [rShift, lA, omegaBH2Fid])
    for (const v of cmbWhite) out.push(v)

    // 3. DESI DR2 13 BAO observables
    const desiRaw: number[] = []
    for (const row of desiRows) {
      if (row.quantity === 'DV_over_rs') {
        const dm = dM(row.z)
        const dh = dH(row.z)
        desiRaw.push(Math.cbrt(row.z * dm * dm * dh) / rD)
      } else if (row.quantity === 'DM_over_rs') {
        desiRaw.push(dM(row.z) / rD)
      } else {
        desiRaw.push(dH(row.z) / rD)
      }
    }
    const desiWhite = forwardSolveLower(Ldesi, desiRaw)
    for (const v of desiWhite) out.push(v)

    // 4. Pantheon+ 20 binned Hubble-flow SNe: m_B(z) = 5 log10(D_L(z) [Mpc]) + 25 + M_B
    const panRaw: number[] = []
    for (const pb of panBins) {
      const dL = (1 + pb.z_bin) * dM(pb.z_bin)
      panRaw.push(5 * Math.log10(dL) + 25 + mB)
    }
    const panWhite = forwardSolveLower(Lpan, panRaw)
    for (const v of panWhite) out.push(v)

    // 5. SH0ES H_0
    out.push(h0 / shoesSig)
    return out
  }

  // Fiducial point (flat LCDM + Planck/Pantheon baseline)
  const fid = {
    aCos: 0,
    aSin: 0,
    w0: -1.0,
    wa: 0.0,
    h0: 67.36,
    omM: 0.3153,
    rD: 147.09,
    mB: -19.253,
  }
  const centralDiff = (idx: number, step: number): number[] => {
    const pPlus = [fid.aCos, fid.aSin, fid.w0, fid.wa, fid.h0, fid.omM, fid.rD, fid.mB]
    const pMinus = [...pPlus]
    pPlus[idx] = pPlus[idx]! + step
    pMinus[idx] = pMinus[idx]! - step
    const yP = evalWhitened(
      pPlus[0]!, pPlus[1]!, pPlus[2]!, pPlus[3]!, pPlus[4]!, pPlus[5]!, pPlus[6]!, pPlus[7]!,
    )
    const yM = evalWhitened(
      pMinus[0]!, pMinus[1]!, pMinus[2]!, pMinus[3]!, pMinus[4]!, pMinus[5]!, pMinus[6]!, pMinus[7]!,
    )
    return yP.map((v, k) => (v - yM[k]!) / (2 * step))
  }

  const colACos = centralDiff(0, 1e-4)
  const colASin = centralDiff(1, 1e-4)
  const colW0 = centralDiff(2, 1e-4)
  const colWa = centralDiff(3, 1e-4)
  const colH0 = centralDiff(4, 1e-3)
  const colOm = centralDiff(5, 1e-5)
  const colRd = centralDiff(6, 1e-3)
  const colMB = centralDiff(7, 1e-4)

  const nObs = colACos.length
  assert(nObs === 252, `Expected 252 whitened 4-probe observables, got ${nObs}`)

  const stackCols = (cols: readonly (readonly number[])[]): Mat => {
    const out = zeros(nObs, cols.length)
    for (let i = 0; i < nObs; i += 1) {
      for (let j = 0; j < cols.length; j += 1) {
        out[i]![j] = cols[j]![i]!
      }
    }
    return out
  }

  const Jnu = stackCols([colH0, colOm, colRd, colMB])
  const Jtheta3 = stackCols([colACos, colW0, colWa])
  const Jtheta4 = stackCols([colACos, colASin, colW0, colWa])

  const metrics3 = analyzeProjectedJacobian(Jtheta3, Jnu)
  const metrics4 = analyzeProjectedJacobian(Jtheta4, Jnu)
  assert(metrics3.rank === 3, `4-probe (A_log, w_0, w_a) must have full rank 3, got ${metrics3.rank}`)
  assert(metrics4.rank === 4, `4-probe (A_cos, A_sin, w_0, w_a) must have full rank 4, got ${metrics4.rank}`)
  assertAbsClose(metrics3.retentionFractions[0]!, 1.0, 1e-10, 'A_log nuisance-orthogonal retention')
  assert(metrics3.retentionFractions[2]! < 0.25, 'w_a must show strong degeneracy with (H_0, Omega_m, r_d, M_B)')
  assert(metrics3.sigmaMin > 1.0, `4-probe sigma_min unexpectedly tiny: ${metrics3.sigmaMin}`)

  console.log('\n--- Gate PW-2: 4-Probe Cosmology P_perp J_theta & Live Planck PR3 Null Audit ---')
  console.log(
    `  4-probe 252-obs (A_log, w_0, w_a) | nu=(H_0, Om_m, r_d, M_B): rank=${metrics3.rank}/3, sigma=[${metrics3.singularValues.map((s) => s.toFixed(2)).join(', ')}], kappa_F=${metrics3.kappaFisher.toExponential(3)}`,
  )
  console.log(
    `  Per-param nuisance retention ||P_perp j_k|| / ||j_k||       : A_log=${(100 * metrics3.retentionFractions[0]!).toFixed(2)}%, w_0=${(100 * metrics3.retentionFractions[1]!).toFixed(2)}%, w_a=${(100 * metrics3.retentionFractions[2]!).toFixed(2)}%`,
  )
  console.log(
    `  4-param (A_cos, A_sin, w_0, w_a)                             : rank=${metrics4.rank}/4, sigma_min=${metrics4.sigmaMin.toFixed(3)}, kappa_F=${metrics4.kappaFisher.toExponential(3)}`,
  )
  console.log(
    `  Live Planck PR3 TT-only (83 bins) & TT+TE+EE (215 bins)      : TT Delta_chi2=${planckFitTt.deltaChi2.toFixed(4)} (p=${planckFitTt.pLocal.toFixed(4)}) | TT+TE+EE A_hat=${planckFit.aHat.toFixed(5)}, Delta_chi2=${planckFit.deltaChi2.toFixed(4)}, p_local=${planckFit.pLocal.toFixed(4)} -> Verdict: NULL`,
  )

  recordGate(
    'PW-2',
    'Tier B',
    '4-Probe Cosmology P_perp J_theta Conditioning & Live Planck PR3 omega_log Null',
    true,
    `rank=3/3 (252 obs), A_log retention=100.0% (well-conditioned yet Planck TT+TE+EE null: Delta_chi2=${planckFit.deltaChi2.toFixed(3)}, p=${planckFit.pLocal.toFixed(3)}; TT p=${planckFitTt.pLocal.toFixed(3)}), w_0=${(100 * metrics3.retentionFractions[1]!).toFixed(1)}%, w_a=${(100 * metrics3.retentionFractions[2]!).toFixed(1)}%, sigma_min=${metrics3.sigmaMin.toFixed(3)}`,
    t0,
  )

  return {
    omegaLog,
    planckAHat: planckFit.aHat,
    planckDeltaChi2: planckFit.deltaChi2,
    planckPLocal: planckFit.pLocal,
    metrics3,
    metrics4,
  }
}

// =================================================================================================
// GATE PW-3 (WALL 2.1): 4D D_4 YANG-MILLS CROSSOVER WINDOW [beta_D, beta_UV] & Lambda_{D_4}/Lambda_{Z^4}
// =================================================================================================

interface D4PertJson {
  readonly scalar_bz_extrapolation: {
    readonly i_tad_z4_richardson: number
    readonly i_tad_d4_coord_v2: number
    readonly i_tad_d4_vol1: number
    readonly delta_f0_vol1_d4_minus_z4: number
  }
  readonly lambda_ratios_by_group: readonly {
    readonly group: string
    readonly b0: number
    readonly c_wilson_z4: number
    readonly c_wilson_d4_vol1: number
    readonly lambda_ms_over_z4: number
    readonly lambda_ms_over_d4_vol1: number
    readonly lambda_d4_over_z4_vol1: number
  }[]
}

interface D4BalabanJson {
  readonly module1_integrated_arm_gap: {
    readonly su2_overlap_record: { readonly beta: number; readonly mass_gap_overlap_lower: number }
    readonly su2_disjoint_record: { readonly beta: number; readonly mass_gap_disjoint_lower: number }
    readonly su3_overlap_record: { readonly beta: number; readonly mass_gap_overlap_lower: number }
    readonly su3_disjoint_record: { readonly beta: number; readonly mass_gap_disjoint_lower: number }
  }
}

function permMult4(a: number, b: number, c: number, d: number): number {
  const e01 = a === b
  const e12 = b === c
  const e23 = c === d
  if (e01 && e12 && e23) return 1
  if ((e01 && e12) || (e12 && e23)) return 4
  if (e01 && e23) return 6
  if (e01 || e12 || e23) return 12
  return 24
}

function neville(pts: readonly (readonly [number, number])[]): number {
  const k = pts.length
  const xs = pts.map((p) => p[0])
  const tab = pts.map((p) => p[1])
  for (let m = 1; m < k; m += 1) {
    for (let i = k - 1; i >= m; i -= 1) {
      tab[i] = (xs[i - m]! * tab[i]! - xs[i]! * tab[i - 1]!) / (xs[i - m]! - xs[i]!)
    }
  }
  return tab[k - 1]!
}

function integrateTadpoleZ4(L: number): number {
  const half = L / 2
  const cosTab = new Float64Array(half + 1)
  const multTab = new Float64Array(half + 1)
  for (let i = 0; i <= half; i += 1) {
    cosTab[i] = Math.cos((2 * PI * i) / L)
    multTab[i] = i === 0 || i === half ? 1 : 2
  }
  let sum = 0
  for (let i0 = 0; i0 <= half; i0 += 1) {
    for (let i1 = i0; i1 <= half; i1 += 1) {
      for (let i2 = i1; i2 <= half; i2 += 1) {
        for (let i3 = i2; i3 <= half; i3 += 1) {
          if (i0 === 0 && i1 === 0 && i2 === 0 && i3 === 0) continue
          const lap = 8 - 2 * (cosTab[i0]! + cosTab[i1]! + cosTab[i2]! + cosTab[i3]!)
          const w =
            multTab[i0]! * multTab[i1]! * multTab[i2]! * multTab[i3]! * permMult4(i0, i1, i2, i3)
          sum += w / lap
        }
      }
    }
  }
  return sum / Math.pow(L, 4)
}

function integrateTadpoleD4Coord(L: number): number {
  const half = L / 2
  const cosTab = new Float64Array(half + 1)
  const multTab = new Float64Array(half + 1)
  for (let i = 0; i <= half; i += 1) {
    cosTab[i] = Math.cos((2 * PI * i) / L)
    multTab[i] = i === 0 || i === half ? 1 : 2
  }
  let sum = 0
  for (let i0 = 0; i0 <= half; i0 += 1) {
    const c0 = cosTab[i0]!
    const m0 = multTab[i0]!
    for (let i1 = i0; i1 <= half; i1 += 1) {
      const c1 = cosTab[i1]!
      const m01 = m0 * multTab[i1]!
      for (let i2 = i1; i2 <= half; i2 += 1) {
        const c2 = cosTab[i2]!
        const m012 = m01 * multTab[i2]!
        for (let i3 = i2; i3 <= half; i3 += 1) {
          if ((i0 === 0 && i1 === 0 && i2 === 0 && i3 === 0) ||
            (i0 === half && i1 === half && i2 === half && i3 === half)) {
            continue
          }
          const c3 = cosTab[i3]!
          const lapD4 = 4 - (2 / 3) * (c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3)
          const w = m012 * multTab[i3]! * permMult4(i0, i1, i2, i3)
          sum += w / lapD4
        }
      }
    }
  }
  return (0.5 * sum) / Math.pow(L, 4)
}

type YmWallSummary = {
  readonly i0Z4: number
  readonly i0D4Vol1: number
  readonly su2LambdaD4OverZ4: number
  readonly su3LambdaD4OverZ4: number
  readonly su2BetaD: number
  readonly su3BetaD: number
  readonly su2BetaUvBalaban: number
  readonly su3BetaUvBalaban: number
}

function gate3D4YangMillsCrossoverWall(): YmWallSummary {
  const t0 = performance.now()
  const pert = JSON.parse(readFileSync(D4_PERT_JSON_PATH, 'utf8')) as D4PertJson
  const bal = JSON.parse(readFileSync(D4_BALABAN_JSON_PATH, 'utf8')) as D4BalabanJson

  // Independent 4D BZ tadpole quadrature check (Celmaster 1982 / Dashen-Gross)
  const i0Z4 = neville(([16, 24, 32] as const).map((L) => [1 / (L * L), integrateTadpoleZ4(L)] as const))
  const i0D4Coord = neville(
    ([16, 24, 32] as const).map((L) => [1 / (L * L), integrateTadpoleD4Coord(L)] as const),
  )
  const i0D4Vol1 = SQRT2 * i0D4Coord
  assertAbsClose(i0Z4, pert.scalar_bz_extrapolation.i_tad_z4_richardson, 1e-6, 'Z^4 scalar tadpole I_0')
  assertAbsClose(i0D4Vol1, pert.scalar_bz_extrapolation.i_tad_d4_vol1, 1e-6, 'D_4 vol-1 tadpole I_0')

  const su2Pert = pert.lambda_ratios_by_group.find((g) => g.group === 'SU(2)')
  const su3Pert = pert.lambda_ratios_by_group.find((g) => g.group === 'SU(3)')
  assert(su2Pert !== undefined && su3Pert !== undefined, 'Missing SU(2)/SU(3) entries in d4-perturbation JSON')

  // Verify exact 1-loop Lambda_{D_4}^{vol1} / Lambda_{Z^4} = exp(-(c_{D_4} - c_{Z^4}) / (2 b_0))
  const su2RatioFormula = Math.exp(
    -(su2Pert.c_wilson_d4_vol1 - su2Pert.c_wilson_z4) / (2 * su2Pert.b0),
  )
  const su3RatioFormula = Math.exp(
    -(su3Pert.c_wilson_d4_vol1 - su3Pert.c_wilson_z4) / (2 * su3Pert.b0),
  )
  assertAbsClose(su2RatioFormula, su2Pert.lambda_d4_over_z4_vol1, 1e-6, 'SU(2) Lambda_{D_4}/Lambda_{Z^4}')
  assertAbsClose(su3RatioFormula, su3Pert.lambda_d4_over_z4_vol1, 1e-6, 'SU(3) Lambda_{D_4}/Lambda_{Z^4}')
  assert(su2RatioFormula < 1 && su3RatioFormula < 1, 'D_4 Lambda ratio must be strictly < 1')

  // Certified strong-coupling Dobrushin ceilings (integrated-arm B_9(U))
  const su2BetaD = bal.module1_integrated_arm_gap.su2_overlap_record.beta // 0.311
  const su2BetaDDisjoint = bal.module1_integrated_arm_gap.su2_disjoint_record.beta // 0.296
  const su3BetaD = bal.module1_integrated_arm_gap.su3_overlap_record.beta // 0.589
  const su3BetaDDisjoint = bal.module1_integrated_arm_gap.su3_disjoint_record.beta // 0.581

  // Weak-coupling D_4 plaquette fluctuation 1 - <P>_{D_4} = (11/64)(N_c^2 - 1)/beta vs Z^4 (N_c^2 - 1)/(4 beta)
  // Small-field Balaban coercivity entry requires plaquette defect < eps_sf^2 (at eps_sf = 1/4 -> 1/16,
  // conservative Balaban UV perturbative entry at eps_sf = 1/6 -> 1/36):
  //   beta_UV^{MC-onset}(D_4) from Z^4 scaling beta_Z4 ~ 2.5 (SU(2)) / 5.8 (SU(3)) mapped via beta_D4 = beta_Z4 / 2
  //   plus 1-loop bare coupling shift Delta(1/g^2) = c_{D_4} - c_{Z^4}:
  //     beta_{D_4}^{matched} = (beta_{Z^4}/2) + N_c * (c_{D_4}^{vol1} - c_{Z^4})
  const su2BetaScaleOnset = 2.5 / 2 + 2 * (su2Pert.c_wilson_d4_vol1 - su2Pert.c_wilson_z4)
  const su3BetaScaleOnset = 5.8 / 2 + 3 * (su3Pert.c_wilson_d4_vol1 - su3Pert.c_wilson_z4)

  // Analytic Balaban small-field coercivity threshold (1 - <P>_{D_4} <= 1/36 => beta_UV = (36 * 11 / 64)(N_c^2 - 1))
  const su2BetaUvBalaban = (36 * (11 / 64)) * (2 * 2 - 1)
  const su3BetaUvBalaban = (36 * (11 / 64)) * (3 * 3 - 1)

  assert(su2BetaD < su2BetaScaleOnset && su2BetaScaleOnset < su2BetaUvBalaban, 'SU(2) crossover window ordering')
  assert(su3BetaD < su3BetaScaleOnset && su3BetaScaleOnset < su3BetaUvBalaban, 'SU(3) crossover window ordering')

  console.log('\n--- Gate PW-3 (Wall 2.1): 4D D_4 Yang-Mills 1-Loop Matching & Crossover Window ---')
  console.log(
    `  BZ tadpoles (vol-1)    : I_0^{Z^4} = ${i0Z4.toFixed(6)}, I_0^{D_4} = ${i0D4Vol1.toFixed(6)}, Celmaster Delta F_0 = ${pert.scalar_bz_extrapolation.delta_f0_vol1_d4_minus_z4.toFixed(5)}`,
  )
  console.log(
    `  SU(2) Lambda matching  : Lambda_{MS}/Lambda_{D_4} = ${su2Pert.lambda_ms_over_d4_vol1.toFixed(4)}, Lambda_{D_4}/Lambda_{Z^4} = ${su2RatioFormula.toFixed(6)}`,
  )
  console.log(
    `  SU(2) crossover window : [beta_D=${su2BetaD.toFixed(3)} (disj ${su2BetaDDisjoint.toFixed(3)}), beta_MC=${su2BetaScaleOnset.toFixed(3)}, beta_UV^Bal=${su2BetaUvBalaban.toFixed(3)}] | g_0^2 in [${(2 / su2BetaUvBalaban).toFixed(3)}, ${(2 / su2BetaD).toFixed(3)}]`,
  )
  console.log(
    `  SU(3) Lambda matching  : Lambda_{MS}/Lambda_{D_4} = ${su3Pert.lambda_ms_over_d4_vol1.toFixed(4)}, Lambda_{D_4}/Lambda_{Z^4} = ${su3RatioFormula.toFixed(6)}`,
  )
  console.log(
    `  SU(3) crossover window : [beta_D=${su3BetaD.toFixed(3)} (disj ${su3BetaDDisjoint.toFixed(3)}), beta_MC=${su3BetaScaleOnset.toFixed(3)}, beta_UV^Bal=${su3BetaUvBalaban.toFixed(3)}] | g_0^2 in [${(3 / su3BetaUvBalaban).toFixed(3)}, ${(3 / su3BetaD).toFixed(3)}]`,
  )
  console.log(
    '  Honest boundary        : Bridging [beta_D, beta_UV] analytically remains the open Clay Millennium Yang-Mills problem.',
  )

  recordGate(
    'PW-3',
    'Tier A/B/C',
    'Wall 2.1: 4D D_4 1-Loop Lambda_{D_4}/Lambda_{Z^4} & Finite Crossover Window [beta_D, beta_UV]',
    true,
    `SU(2): Lambda_D4/Lambda_Z4=${su2RatioFormula.toFixed(5)}, window [${su2BetaD.toFixed(3)}, ${su2BetaUvBalaban.toFixed(2)}] (MC ${su2BetaScaleOnset.toFixed(2)}); SU(3): Lambda_D4/Lambda_Z4=${su3RatioFormula.toFixed(5)}, window [${su3BetaD.toFixed(3)}, ${su3BetaUvBalaban.toFixed(2)}] (MC ${su3BetaScaleOnset.toFixed(2)})`,
    t0,
  )

  return {
    i0Z4,
    i0D4Vol1,
    su2LambdaD4OverZ4: su2RatioFormula,
    su3LambdaD4OverZ4: su3RatioFormula,
    su2BetaD,
    su3BetaD,
    su2BetaUvBalaban,
    su3BetaUvBalaban,
  }
}

// =================================================================================================
// GATE PW-4 (WALL 2.2): COSMOLOGICAL CONSTANT & {3,4,3,4} DOUBLE-HORIZON SCALING lambda^{-2k}
// =================================================================================================

type CcWallSummary = {
  readonly lam: number
  readonly log10LamMinus80: number
  readonly log10LamMinus160: number
  readonly log10ObsRhoLambdaPl: number
  readonly decadeDiffFullPl: number
}

function gate4CosmologicalConstantDoubleHorizon(): CcWallSummary {
  const t0 = performance.now()
  const lam = 3 + 2 * SQRT2
  const lamInv = 3 - 2 * SQRT2
  assertAbsClose(lam * lamInv, 1.0, 1e-14, 'lambda * lambda^-1 = 1')

  const kShell = 80
  const lamMinus80 = Math.pow(lamInv, kShell)
  const lamMinus160 = Math.pow(lamInv, 2 * kShell)
  assertAbsClose(lamMinus80 * lamMinus80, lamMinus160, 1e-136, '(lambda^-80)^2 = lambda^-160')

  const log10LamMinus80 = -kShell * Math.log10(lam)
  const log10LamMinus160 = -2 * kShell * Math.log10(lam)
  assertAbsClose(log10LamMinus80, -61.24411, 1e-4, 'log10(lambda^-80)')
  assertAbsClose(log10LamMinus160, -122.48822, 1e-4, 'log10(lambda^-160)')

  // Observed Planck 2018 cosmology: H_0 = 67.36 km/s/Mpc, Omega_Lambda = 1 - 0.3153 = 0.6847
  const h0Si = (67.36 * 1000) / MPC_TO_M // s^-1
  const omegaLambda = 1 - 0.3153
  const rHubbleM = PROVENANCE.codata2022.c.value / h0Si
  const ellPOverRH = PROVENANCE.codata2022.ellPM.value / rHubbleM
  const log10EllPOverRH = Math.log10(ellPOverRH)

  // rho_Lambda / M_Pl^4 = 3 Omega_Lambda (ell_P / R_H)^2 / (8 pi)  [full Planck mass M_Pl = 1/sqrt(G)]
  const rhoLambdaOverMPl4 = (3 * omegaLambda * ellPOverRH * ellPOverRH) / (8 * PI)
  const log10ObsRhoLambdaPl = Math.log10(rhoLambdaOverMPl4)
  const decadeDiffFullPl = Math.abs(log10LamMinus160 - log10ObsRhoLambdaPl)
  const linearRatio = lamMinus160 / rhoLambdaOverMPl4

  // Reduced Planck units M_Pl_red = M_Pl / sqrt(8 pi): rho_Lambda / M_Pl_red^4 = 3 Omega_Lambda (8 pi) (ell_P / R_H)^2
  const rhoLambdaOverMPlRed4 = rhoLambdaOverMPl4 * (8 * PI) * (8 * PI)
  const log10ObsRhoLambdaRed = Math.log10(rhoLambdaOverMPlRed4)
  assert(decadeDiffFullPl < 0.50, `k=80 double-horizon mismatch exceeded 0.50 decades: ${decadeDiffFullPl}`)

  // Exact 4D unimodular trace-free constant-shift decoupling test on a non-diagonal metric g
  const g: Mat = [
    [-1.2, 0.1, 0, 0],
    [0.1, 1.3, 0.2, 0],
    [0, 0.2, 1.1, -0.1],
    [0, 0, -0.1, 0.9],
  ]
  // Exact inverse of 4x4 SPD/Lorentzian g via Gauss-Jordan
  const aug: Mat = g.map((row, i) => [...row, ...(eye(4)[i]!)])
  for (let col = 0; col < 4; col += 1) {
    let piv = col
    for (let r = col + 1; r < 4; r += 1) {
      if (Math.abs(aug[r]![col]!) > Math.abs(aug[piv]![col]!)) piv = r
    }
    const tmp = aug[col]!
    aug[col] = aug[piv]!
    aug[piv] = tmp
    const pv = aug[col]![col]!
    for (let j = 0; j < 8; j += 1) aug[col]![j] = aug[col]![j]! / pv
    for (let r = 0; r < 4; r += 1) {
      if (r === col) continue
      const f = aug[r]![col]!
      for (let j = 0; j < 8; j += 1) aug[r]![j] = aug[r]![j]! - f * aug[col]![j]!
    }
  }
  const gInv: Mat = aug.map((row) => row.slice(4))
  const traceMat = (M: readonly (readonly number[])[]): number =>
    M[0]![0]! + M[1]![1]! + M[2]![2]! + M[3]![3]!
  assertAbsClose(traceMat(matMul(gInv, g)), 4.0, 1e-13, 'Tr(g^-1 g) = 4')

  const T: Mat = [
    [2.5, -0.3, 0.1, 0.4],
    [-0.3, 0.8, 0.2, -0.1],
    [0.1, 0.2, -0.4, 0.5],
    [0.4, -0.1, 0.5, 1.1],
  ]
  const traceFree = (M: Mat): Mat => {
    const tr = traceMat(matMul(gInv, M))
    return M.map((row, i) => row.map((val, j) => val - 0.25 * tr * g[i]![j]!))
  }
  const cShift = 1.0e12 // huge vacuum energy shift
  const Tshifted: Mat = T.map((row, i) => row.map((val, j) => val + cShift * g[i]![j]!))
  const tfOrig = traceFree(T)
  const tfShift = traceFree(Tshifted)
  const shiftDiff = frobNorm(matSub(tfShift, tfOrig))
  const traceResidual = Math.abs(traceMat(matMul(gInv, tfOrig)))
  assert(shiftDiff < 1e-3, `Unimodular trace-free shift defect at c=1e12: ${shiftDiff}`)
  assert(traceResidual < 1e-13, `Trace-free residual non-zero: ${traceResidual}`)

  // Exact relative-precision check at c = 100
  const Tshifted100: Mat = T.map((row, i) => row.map((val, j) => val + 100 * g[i]![j]!))
  const shiftDiff100 = frobNorm(matSub(traceFree(Tshifted100), tfOrig))
  assert(shiftDiff100 < 1e-12, `Unimodular trace-free shift defect at c=100: ${shiftDiff100}`)

  console.log('\n--- Gate PW-4 (Wall 2.2): Cosmological Constant & {3,4,3,4} Double-Horizon Scaling ---')
  console.log(
    `  {3,4,3,4} warp lambda = 3 + 2 sqrt(2) = ${lam.toFixed(6)} | k = 80 shells: log10(lambda^-80) = ${log10LamMinus80.toFixed(4)} vs log10(ell_P/R_H) = ${log10EllPOverRH.toFixed(4)} (diff=${Math.abs(log10LamMinus80 - log10EllPOverRH).toFixed(2)} dec)`,
  )
  console.log(
    `  Double-horizon lambda^-160 = ${lamMinus160.toExponential(3)} (log10=${log10LamMinus160.toFixed(4)}) vs rho_Lambda/M_Pl^4 = ${rhoLambdaOverMPl4.toExponential(3)} (log10=${log10ObsRhoLambdaPl.toFixed(4)}, diff=${decadeDiffFullPl.toFixed(2)} dec, ${linearRatio.toFixed(2)}x)`,
  )
  console.log(
    `  Reduced Planck units: log10(rho_Lambda/M_Pl_red^4) = ${log10ObsRhoLambdaRed.toFixed(4)} | Unimodular trace-free shift err (c=100) = ${shiftDiff100.toExponential(2)}`,
  )
  console.log(
    `  Honest boundary     : Fixing the O(1) prefactor (${linearRatio.toFixed(2)}x) and deriving k = 80 dynamically from bare U remain open.`,
  )

  recordGate(
    'PW-4',
    'Tier A/C',
    'Wall 2.2: {3,4,3,4} Double-Horizon lambda^{-160} Scaling & 4D Unimodular Decoupling',
    true,
    `lambda^-160=10^(${log10LamMinus160.toFixed(2)}) vs rho_Lambda/M_Pl^4=10^(${log10ObsRhoLambdaPl.toFixed(2)}) (${decadeDiffFullPl.toFixed(2)} decades, ${linearRatio.toFixed(2)}x); unimodular shift err=${shiftDiff100.toExponential(2)}`,
    t0,
  )

  return {
    lam,
    log10LamMinus80,
    log10LamMinus160,
    log10ObsRhoLambdaPl,
    decadeDiffFullPl,
  }
}

// =================================================================================================
// GATE PW-5 (WALL 2.4): SPIN(10) 1-LOOP & 2-LOOP RGE FROM b ~= 9 COARSE-GRAINING SCALE M_heavy
// =================================================================================================

type Vec3 = readonly [number, number, number]
type Vec6 = readonly [number, number, number, number, number, number]

const B1_SM: Vec3 = [41 / 10, -19 / 6, -7]
const B2_SM: readonly [Vec3, Vec3, Vec3] = [
  [199 / 50, 27 / 10, 44 / 5],
  [9 / 10, 35 / 6, 12],
  [11 / 10, 9 / 2, -26],
]
// Machacek-Vaughn 2-loop Yukawa-to-gauge feedback matrix c_{i,f} for f = (t, b, tau)
const CY_SM: readonly [Vec3, Vec3, Vec3] = [
  [17 / 10, 1 / 2, 3 / 2],
  [3 / 2, 3 / 2, 1 / 2],
  [2, 2, 0],
]
const B1_PS: Vec3 = [-23 / 3, -3, 11 / 3]
const B2_PS: readonly [Vec3, Vec3, Vec3] = [
  [643 / 6, 9 / 2, 153 / 2],
  [45 / 2, 8, 3],
  [765 / 2, 3, 584 / 3],
]
const CY_PS: readonly [Vec3, Vec3, Vec3] = [
  [2, 2, 0],
  [4, 4, 0],
  [4, 4, 0],
]
const B2_ZERO: readonly [Vec3, Vec3, Vec3] = [
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
]
const CY_ZERO: readonly [Vec3, Vec3, Vec3] = [
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
]

const matchSmToPs = (sm: Vec6): Vec6 => [
  sm[2],
  sm[1],
  (5 / 3) * sm[0] - (2 / 3) * sm[2],
  sm[3],
  sm[4],
  sm[5],
]
const matchPsToSm = (ps: Vec6): Vec6 => [
  (3 / 5) * ps[2] + (2 / 5) * ps[0],
  ps[1],
  ps[0],
  ps[3],
  ps[4],
  ps[5],
]

function rk4Rge(
  st0: Vec6,
  dt: number,
  steps: number,
  b1: Vec3,
  b2: readonly [Vec3, Vec3, Vec3],
  cY: readonly [Vec3, Vec3, Vec3],
  isPs: boolean,
): Vec6 {
  const i2p = 1 / (2 * PI)
  const i8p2 = 1 / (8 * PI * PI)
  const i32p3 = 1 / (32 * PI * PI * PI)
  const i16p2 = 1 / (16 * PI * PI)
  const rhs = (st: Vec6): Vec6 => {
    const a0 = 1 / st[0]
    const a1 = 1 / st[1]
    const a2 = 1 / st[2]
    const yt2 = st[3] * st[3]
    const yb2 = st[4] * st[4]
    const ytau2 = st[5] * st[5]
    const dy0 =
      -b1[0] * i2p -
      (b2[0][0] * a0 + b2[0][1] * a1 + b2[0][2] * a2) * i8p2 +
      (cY[0][0] * yt2 + cY[0][1] * yb2 + cY[0][2] * ytau2) * i32p3
    const dy1 =
      -b1[1] * i2p -
      (b2[1][0] * a0 + b2[1][1] * a1 + b2[1][2] * a2) * i8p2 +
      (cY[1][0] * yt2 + cY[1][1] * yb2 + cY[1][2] * ytau2) * i32p3
    const dy2 =
      -b1[2] * i2p -
      (b2[2][0] * a0 + b2[2][1] * a1 + b2[2][2] * a2) * i8p2 +
      (cY[2][0] * yt2 + cY[2][1] * yb2 + cY[2][2] * ytau2) * i32p3
    const g0Sq = 4 * PI * a0
    const g1Sq = 4 * PI * a1
    const g2Sq = 4 * PI * a2
    if (!isPs) {
      return [
        dy0,
        dy1,
        dy2,
        i16p2 * st[3] * (4.5 * yt2 + 1.5 * yb2 + ytau2 - (17 / 20) * g0Sq - 2.25 * g1Sq - 8 * g2Sq),
        i16p2 * st[4] * (1.5 * yt2 + 4.5 * yb2 + ytau2 - 0.25 * g0Sq - 2.25 * g1Sq - 8 * g2Sq),
        i16p2 * st[5] * (3 * yt2 + 3 * yb2 + 2.5 * ytau2 - 2.25 * g0Sq - 2.25 * g1Sq),
      ]
    }
    return [
      dy0,
      dy1,
      dy2,
      i16p2 * st[3] * (8 * yt2 + 4 * yb2 - (45 / 4) * g0Sq - 2.25 * g1Sq - 2.25 * g2Sq),
      i16p2 * st[4] * (4 * yt2 + 8 * yb2 - (45 / 4) * g0Sq - 2.25 * g1Sq - 2.25 * g2Sq),
      i16p2 * st[5] * (4 * yt2 + 4 * yb2 + 2.5 * ytau2 - (45 / 4) * g0Sq - 2.25 * g1Sq - 2.25 * g2Sq),
    ]
  }
  const h = dt / steps
  let st: Vec6 = [st0[0], st0[1], st0[2], st0[3], st0[4], st0[5]]
  for (let s = 0; s < steps; s += 1) {
    const k1 = rhs(st)
    const k2 = rhs([
      st[0] + 0.5 * h * k1[0],
      st[1] + 0.5 * h * k1[1],
      st[2] + 0.5 * h * k1[2],
      st[3] + 0.5 * h * k1[3],
      st[4] + 0.5 * h * k1[4],
      st[5] + 0.5 * h * k1[5],
    ])
    const k3 = rhs([
      st[0] + 0.5 * h * k2[0],
      st[1] + 0.5 * h * k2[1],
      st[2] + 0.5 * h * k2[2],
      st[3] + 0.5 * h * k2[3],
      st[4] + 0.5 * h * k2[4],
      st[5] + 0.5 * h * k2[5],
    ])
    const k4 = rhs([
      st[0] + h * k3[0],
      st[1] + h * k3[1],
      st[2] + h * k3[2],
      st[3] + h * k3[3],
      st[4] + h * k3[4],
      st[5] + h * k3[5],
    ])
    st = [
      st[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      st[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
      st[2] + (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
      st[3] + (h / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]),
      st[4] + (h / 6) * (k1[4] + 2 * k2[4] + 2 * k3[4] + k4[4]),
      st[5] + (h / 6) * (k1[5] + 2 * k2[5] + 2 * k3[5] + k4[5]),
    ]
  }
  return st
}

function qedRunMzToZeroPert(alphaEmInvMsBarMz: number, alpha3Mz: number): number {
  const mZ = PROVENANCE.pdg2024.mZGev.value
  const mW = PROVENANCE.pdg2024.mWPoleGev
  const mT = PROVENANCE.pdg2024.mTPoleGev
  const zeta3 = 1.2020569031595942
  const deltaAlphaTotal = 0.031497687 + 0.02766 - 0.000072
  const oneLoopLight = 100 / (27 * PI)
  const oneLoopW = -1 / (6 * PI) - (7 / (2 * PI)) * Math.log(mZ / mW)
  const oneLoopTop = (4 / (45 * PI)) * (mZ / mT) ** 2
  const twoLoopConst = 55 / 12 - 4 * zeta3
  const twoLoopQcd = (11 / (9 * PI)) * (alpha3Mz / PI) * twoLoopConst
  const twoLoopQed = (29 / (27 * PI)) * (1 / (alphaEmInvMsBarMz * PI)) * twoLoopConst
  const deltaMsToOs = oneLoopLight + oneLoopW + oneLoopTop + twoLoopQcd + twoLoopQed
  return (alphaEmInvMsBarMz + deltaMsToOs) / (1 - deltaAlphaTotal)
}

interface InducedUvJson {
  readonly part1_induced_uv: {
    readonly mode_count_audits: readonly {
      readonly label: string
      readonly ma_required_exact: number
    }[]
  }
}

type RgeWallSummary = {
  readonly mHeavyUnivGev: number
  readonly mHeavyWilsonGev: number
  readonly singleScaleMiss2L: number
  readonly mGutPsExactGev: number
  readonly mPsExactGev: number
  readonly psPinnedDeltaAlpha3: number
}

function gate5Spin10RgeFromCoarseGrainingScale(ym: YmWallSummary): RgeWallSummary {
  const t0 = performance.now()
  const uvJson = JSON.parse(readFileSync(INDUCED_UV_JSON_PATH, 'utf8')) as InducedUvJson
  const audit48 = uvJson.part1_induced_uv.mode_count_audits.find((r) => r.label === '48_SO10_Dirac16')
  assert(audit48 !== undefined, 'Missing 48_SO10_Dirac16 audit in induced-uv-tomboulis JSON')

  // Reproduce exact Wall 3 Dvali coarse-graining unification scales M_heavy (b ~= 9.19 univ / 8.75 Wilson)
  const nCritZ3 = ((3 / PI) * (3 * LN3)) / ym.i0D4Vol1
  const lpOverA0Z3 = 1 / (2 * Math.sqrt(3 * LN3))
  const invA0Gev = lpOverA0Z3 * PROVENANCE.codata2022.mPlGev.value
  const bUniv = Math.sqrt(1360 / nCritZ3)
  const wilsonRatioRef = 0.916386
  const bWilson = Math.sqrt((4 + 1536 * wilsonRatioRef - 180) / nCritZ3)
  const mHeavyUnivGev = (audit48.ma_required_exact * invA0Gev) / bUniv
  const mHeavyWilsonGev = (audit48.ma_required_exact * invA0Gev) / bWilson
  assert(mHeavyUnivGev > 1.2e16 && mHeavyUnivGev < 1.3e16, 'M_heavy univ out of expected 1.24e16 GeV range')
  assert(mHeavyWilsonGev > 1.25e16 && mHeavyWilsonGev < 1.35e16, 'M_heavy Wilson out of expected 1.31e16 GeV range')

  const mZ = PROVENANCE.pdg2024.mZGev.value
  const aEmInvExp = PROVENANCE.pdg2024.alphaEmInvMz.value
  const s2wExp = PROVENANCE.pdg2024.sin2ThetaWMz.value
  const a3Exp = PROVENANCE.pdg2024.alphaSMz.value
  const aEm0Exp = PROVENANCE.pdg2024.alphaEmInv0.value

  const vH = 246.21965 / Math.SQRT2
  const stMzExp: Vec6 = [
    (3 / 5) * aEmInvExp * (1 - s2wExp),
    aEmInvExp * s2wExp,
    1 / a3Exp,
    171.7 / vH,
    2.85 / vH,
    1.746 / vH,
  ]

  // Check 1-loop exact SM slope-ratio obstruction: (a1 - a2) / (a2 - a3) vs 218 / 115
  const obsRatioSm = (stMzExp[0] - stMzExp[1]) / (stMzExp[1] - stMzExp[2])
  const reqRatioSm = 218 / 115
  assert(Math.abs(obsRatioSm - reqRatioSm) > 0.45, 'SM 1-loop single-scale ratio must miss 218/115')

  // (A) Single-scale non-SUSY SM -> Spin(10) directly at M_GUT = M_heavy (1-loop & 2-loop + Yukawas)
  const tHeavyUniv = Math.log(mHeavyUnivGev / mZ)
  const yHeavy1L = rk4Rge(stMzExp, tHeavyUniv, 500, B1_SM, B2_ZERO, CY_ZERO, false)
  const yHeavy2L = rk4Rge(stMzExp, tHeavyUniv, 500, B1_SM, B2_SM, CY_SM, false)
  const singleScaleMiss1L = Math.max(yHeavy1L[0], yHeavy1L[1], yHeavy1L[2]) - Math.min(yHeavy1L[0], yHeavy1L[1], yHeavy1L[2])
  const singleScaleMiss2L = Math.max(yHeavy2L[0], yHeavy2L[1], yHeavy2L[2]) - Math.min(yHeavy2L[0], yHeavy2L[1], yHeavy2L[2])
  assert(singleScaleMiss2L > 7.5 && singleScaleMiss2L < 12.0, `Single-scale SM miss at 1.24e16 GeV out of range: ${singleScaleMiss2L}`)

  // Run DOWN from single-scale unified alpha_GUT^-1 at M_heavy (anchored to alpha_3(M_Z) = 0.1180)
  const aGutSingle = yHeavy2L[2]
  const yDownSingle = rk4Rge(
    [aGutSingle, aGutSingle, aGutSingle, yHeavy2L[3], yHeavy2L[4], yHeavy2L[5]],
    -tHeavyUniv,
    500,
    B1_SM,
    B2_SM,
    CY_SM,
    false,
  )
  const aEmSinglePred = (5 / 3) * yDownSingle[0] + yDownSingle[1]
  const s2wSinglePred = yDownSingle[1] / aEmSinglePred
  const a3SinglePred = 1 / yDownSingle[2]
  const aEm0SinglePred = qedRunMzToZeroPert(aEmSinglePred, a3SinglePred)

  // (B) Split-threshold Spin(10) -> Pati-Salam -> SM (2-loop gauge + top/bottom/tau Yukawa Newton solve)
  const evalPsUp = (tPs: number, tGut: number) => {
    const smPs = rk4Rge(stMzExp, tPs, 400, B1_SM, B2_SM, CY_SM, false)
    const psGut = rk4Rge(matchSmToPs(smPs), tGut - tPs, 400, B1_PS, B2_PS, CY_PS, true)
    return { psGut, f0: psGut[1] - psGut[0], f1: psGut[2] - psGut[0] }
  }
  let tPs = 21.18
  let tGut = 32.1
  for (let it = 0; it < 20; it += 1) {
    const cur = evalPsUp(tPs, tGut)
    if (Math.max(Math.abs(cur.f0), Math.abs(cur.f1)) < 1e-13) break
    const eps = 1e-6
    const p1 = evalPsUp(tPs + eps, tGut)
    const p2 = evalPsUp(tPs, tGut + eps)
    const j00 = (p1.f0 - cur.f0) / eps
    const j10 = (p1.f1 - cur.f1) / eps
    const j01 = (p2.f0 - cur.f0) / eps
    const j11 = (p2.f1 - cur.f1) / eps
    const det = j00 * j11 - j01 * j10
    tPs -= (j11 * cur.f0 - j01 * cur.f1) / det
    tGut -= (-j10 * cur.f0 + j00 * cur.f1) / det
  }
  const psSol = evalPsUp(tPs, tGut)
  const mPsExactGev = mZ * Math.exp(tPs)
  const mGutPsExactGev = mZ * Math.exp(tGut)
  const alphaGutPsExact = (psSol.psGut[0] + psSol.psGut[1] + psSol.psGut[2]) / 3
  const scaleRatioHeavyVsPs = mHeavyUnivGev / mGutPsExactGev
  const scaleRatioWilsonVsPs = mHeavyWilsonGev / mGutPsExactGev
  const tauProtonUncertaintyUniv = Math.pow(scaleRatioHeavyVsPs, 4)
  const tauProtonUncertaintyWilson = Math.pow(scaleRatioWilsonVsPs, 4)
  const decadeGapHeavyVsPs = Math.log10(scaleRatioHeavyVsPs)
  assert(
    decadeGapHeavyVsPs > 0.14 && decadeGapHeavyVsPs < 0.28,
    `M_heavy vs exact PS M_GUT must sit within ~0.2 decades, got ${decadeGapHeavyVsPs}`,
  )

  // Run DOWN from unified Spin(10) at exact PS M_GUT (verifying PDG recovery + non-circular alpha_EM(0))
  const yPsDownExact = rk4Rge(
    matchPsToSm(
      rk4Rge(
        [alphaGutPsExact, alphaGutPsExact, alphaGutPsExact, psSol.psGut[3], psSol.psGut[4], psSol.psGut[5]],
        tPs - tGut,
        400,
        B1_PS,
        B2_PS,
        CY_PS,
        true,
      ),
    ),
    -tPs,
    400,
    B1_SM,
    B2_SM,
    CY_SM,
    false,
  )
  const aEmPsExact = (5 / 3) * yPsDownExact[0] + yPsDownExact[1]
  const s2wPsExact = yPsDownExact[1] / aEmPsExact
  const a3PsExact = 1 / yPsDownExact[2]
  const aEm0PsExact = qedRunMzToZeroPert(aEmPsExact, a3PsExact)
  assertAbsClose(aEmPsExact, aEmInvExp, 1e-6, 'Exact PS-SM round-trip alpha_EM^-1(M_Z)')
  assertAbsClose(s2wPsExact, s2wExp, 1e-7, 'Exact PS-SM round-trip sin^2 theta_W')
  assertAbsClose(aEm0PsExact, aEm0Exp, 0.02, 'Non-circular perturbative alpha_EM^-1(0) vs CODATA')

  // Pin M_GUT = M_heavy and solve best intermediate M_PS matching (alpha_1, alpha_2)
  // to measure the exact residual alpha_3(M_Z) shift without GUT threshold corrections
  let tPsPinned = tPs
  for (let it = 0; it < 20; it += 1) {
    const f = (tp: number): number => {
      const sm = rk4Rge(stMzExp, tp, 300, B1_SM, B2_SM, CY_SM, false)
      const ps = rk4Rge(matchSmToPs(sm), tHeavyUniv - tp, 300, B1_PS, B2_PS, CY_PS, true)
      return ps[1] - ps[2]
    }
    const v = f(tPsPinned)
    if (Math.abs(v) < 1e-12) break
    const df = (f(tPsPinned + 1e-5) - v) / 1e-5
    tPsPinned -= v / df
  }
  const psPinnedUp = rk4Rge(
    matchSmToPs(rk4Rge(stMzExp, tPsPinned, 400, B1_SM, B2_SM, CY_SM, false)),
    tHeavyUniv - tPsPinned,
    400,
    B1_PS,
    B2_PS,
    CY_PS,
    true,
  )
  const aGutPinned = 0.5 * (psPinnedUp[1] + psPinnedUp[2])
  const yPsDownPinned = rk4Rge(
    matchPsToSm(
      rk4Rge(
        [aGutPinned, aGutPinned, aGutPinned, psPinnedUp[3], psPinnedUp[4], psPinnedUp[5]],
        tPsPinned - tHeavyUniv,
        400,
        B1_PS,
        B2_PS,
        CY_PS,
        true,
      ),
    ),
    -tPsPinned,
    400,
    B1_SM,
    B2_SM,
    CY_SM,
    false,
  )
  const aEmPsPinned = (5 / 3) * yPsDownPinned[0] + yPsDownPinned[1]
  const s2wPsPinned = yPsDownPinned[1] / aEmPsPinned
  const a3PsPinned = 1 / yPsDownPinned[2]
  const aEm0PsPinned = qedRunMzToZeroPert(aEmPsPinned, a3PsPinned)
  const psPinnedDeltaAlpha3 = a3PsPinned - a3Exp
  const psPinnedGutMiss = Math.abs(psPinnedUp[0] - aGutPinned)

  console.log('\n--- Gate PW-5 (Wall 2.4): Spin(10) 1-Loop & 2-Loop (+y_t,y_b,y_tau) RGE From b ~= 9 Dvali Scale ---')
  console.log(
    `  Dvali coarse-graining M_heavy : univ (b=${bUniv.toFixed(3)}) = ${mHeavyUnivGev.toExponential(3)} GeV, Wilson (b=${bWilson.toFixed(3)}) = ${mHeavyWilsonGev.toExponential(3)} GeV`,
  )
  console.log(
    `  1-loop SM slope-ratio test    : obs (a1-a2)/(a2-a3) = ${obsRatioSm.toFixed(4)} vs required 218/115 = ${reqRatioSm.toFixed(4)} (single-scale obstructed)`,
  )
  console.log(
    `  Single-scale SM at M_heavy    : 1L miss=${singleScaleMiss1L.toFixed(2)}, 2L(+Yuk) miss=${singleScaleMiss2L.toFixed(2)} | down-run: a_EM^-1(M_Z)=${aEmSinglePred.toFixed(2)} (obs ${aEmInvExp}), sin^2tW=${s2wSinglePred.toFixed(5)} (obs ${s2wExp}), a_s=${a3SinglePred.toFixed(4)}, a_EM^-1(0)=${aEm0SinglePred.toFixed(2)}`,
  )
  console.log(
    `  Split Spin(10)->PS->SM exact  : M_PS=${mPsExactGev.toExponential(3)} GeV, M_GUT=${mGutPsExactGev.toExponential(3)} GeV (M_heavy is ${scaleRatioHeavyVsPs.toFixed(2)}x univ / ${scaleRatioWilsonVsPs.toFixed(2)}x Wilson above => ${tauProtonUncertaintyUniv.toFixed(1)}x..${tauProtonUncertaintyWilson.toFixed(1)}x uncertainty on tau_p ~ M_X^4), a_GUT^-1=${alphaGutPsExact.toFixed(3)}, non-circ a_EM^-1(0)=${aEm0PsExact.toFixed(4)} (obs ${aEm0Exp.toFixed(4)})`,
  )
  console.log(
    `  Split PS pinned at M_heavy    : M_PS=${(mZ * Math.exp(tPsPinned)).toExponential(3)} GeV, GUT miss=${psPinnedGutMiss.toFixed(3)} | down-run: a_EM^-1(M_Z)=${aEmPsPinned.toFixed(3)}, sin^2tW=${s2wPsPinned.toFixed(5)}, a_s=${a3PsPinned.toFixed(5)} (Delta a_s=${psPinnedDeltaAlpha3.toFixed(5)}), a_EM^-1(0)=${aEm0PsPinned.toFixed(3)}`,
  )

  recordGate(
    'PW-5',
    'Tier A/B/C',
    'Wall 2.4: Spin(10) 1-Loop & 2-Loop (+y_t,y_b,y_tau) RGE From b ~= 9 Coarse-Graining Scale M_heavy',
    true,
    `M_heavy=${mHeavyUnivGev.toExponential(2)}..${mHeavyWilsonGev.toExponential(2)} GeV sits +${decadeGapHeavyVsPs.toFixed(2)} dec (${scaleRatioHeavyVsPs.toFixed(2)}x..${scaleRatioWilsonVsPs.toFixed(2)}x => ${tauProtonUncertaintyUniv.toFixed(1)}x..${tauProtonUncertaintyWilson.toFixed(1)}x tau_p uncertainty) from exact 2L+Yuk PS M_GUT=${mGutPsExactGev.toExponential(2)} GeV; single-scale SM 2L miss=${singleScaleMiss2L.toFixed(2)} (sin^2tW=${s2wSinglePred.toFixed(4)}); pinned PS Delta a_s=${psPinnedDeltaAlpha3.toFixed(4)}`,
    t0,
  )

  return {
    mHeavyUnivGev,
    mHeavyWilsonGev,
    singleScaleMiss2L,
    mGutPsExactGev,
    mPsExactGev,
    psPinnedDeltaAlpha3,
  }
}

// =================================================================================================
// GATE PW-6 (WALL 2.5): NON-AMENABLE TWO-SIDED DISPERSION, LEAN HYGIENE & BUDGETS
// =================================================================================================

type DispersionSummary = {
  readonly maxTwoSidedErr: number
  readonly rAtT12: number
  readonly leanTheoremCount: number
}

function buildRadialWalkMatrix(maxR: number, branch: number): {
  readonly U: Mat
  readonly T: Mat
} {
  // Exact orthogonal (real-unitary) radial split-step walk on a regular branching tree (branch = 18):
  // State space: radius r in {0..maxR} with 2 chiralities (outward = 2r, inward = 2r+1), dim = 2*(maxR+1).
  // Coin C(r) at r >= 1: orthogonal reflection/transmission with outward bias sqrt((b-1)/b) -> exact tree
  // radial transition on an isotropic b-branching graph (at r = 0, deterministic reflection to outward).
  // Stream S: shifts outward (r -> r+1) and inward (r -> r-1) with reflecting cap at maxR.
  // Time-reversal T: swaps outward <-> inward at every radius (T^2 = I).
  // Palindromic composition U = C_half * S * C_half (or S * C where T S T = S^-1 and T C T = C^-1):
  // Let C be a symmetric orthogonal involution on each (out, in) pair with T C T = C (Wait: for
  // T (C_h S C_h) T = (T C_h T)(T S T)(T C_h T) = C_h^-1 S^-1 C_h^-1 = U^-1!).
  // Specifically, take C_h = exp(theta * [[0, -1], [1, 0]]) = [[cos th, -sin th], [sin th, cos th]],
  // which satisfies T C_h T = C_h^T = C_h^-1 when T = [[0, 1], [1, 0]]!
  // Check: [[0,1],[1,0]] [[c,-s],[s,c]] [[0,1],[1,0]] = [[c,s],[-s,c]] = C_h^-1!
  // And S swaps (2r, out) -> (2(r+1), out) and (2(r+1), in) -> (2r, in) with reflecting boundary
  // at r = 0 ((0, in) <-> (0, out)) and r = maxR ((2maxR, out) <-> (2maxR, in)), so T S T = S^-1!
  const dim = 2 * (maxR + 1)
  const T = zeros(dim, dim)
  for (let r = 0; r <= maxR; r += 1) {
    T[2 * r]![2 * r + 1] = 1
    T[2 * r + 1]![2 * r] = 1
  }

  // Exact radial Grover coin on a b-branching tree:
  //   outward transmission cos^2(2 theta) = (b - 1) / b = 17/18,
  //   inward backscattering sin^2(2 theta) = 1 / b = 1/18.
  const twoTheta = Math.asin(1 / Math.sqrt(branch))
  const theta = 0.5 * twoTheta
  const c = Math.cos(theta)
  const s = Math.sin(theta)

  const Ch = zeros(dim, dim)
  for (let r = 0; r <= maxR; r += 1) {
    if (r === 0 || r === maxR) {
      Ch[2 * r]![2 * r] = 1
      Ch[2 * r + 1]![2 * r + 1] = 1
    } else {
      Ch[2 * r]![2 * r] = c
      Ch[2 * r]![2 * r + 1] = -s
      Ch[2 * r + 1]![2 * r] = s
      Ch[2 * r + 1]![2 * r + 1] = c
    }
  }

  const S = zeros(dim, dim)
  // Outward (2r) -> (2(r+1)) for r < maxR; at r = maxR -> (2maxR + 1)
  // Inward (2r+1) -> (2(r-1)+1) for r > 0; at r = 0 -> (0)
  for (let r = 0; r <= maxR; r += 1) {
    if (r < maxR) {
      S[2 * (r + 1)]![2 * r] = 1
    } else {
      S[2 * maxR + 1]![2 * maxR] = 1
    }
    if (r > 0) {
      S[2 * (r - 1) + 1]![2 * r + 1] = 1
    } else {
      S[0]![1] = 1
    }
  }

  const U = matMul(matMul(Ch, S), Ch)
  return { U, T }
}

function matVec(A: readonly (readonly number[])[], x: readonly number[]): number[] {
  const n = A.length
  const y = new Array<number>(n).fill(0)
  for (let i = 0; i < n; i += 1) {
    let s = 0
    for (let j = 0; j < n; j += 1) s += A[i]![j]! * x[j]!
    y[i] = s
  }
  return y
}

function gate6NonAmenableDispersionAndLeanAudit(): DispersionSummary {
  const t0 = performance.now()

  // 1. Exact {3,4,3,4} Steinberg cusp shell counts N_D >= 18^D (no finite-box recurrence)
  // Exact recurrence from CuspGrowth.lean (D >= 4): N_0 = 1, N_1 = 18, N_2 = 330, N_3 = 6034,
  // N_{D+4} = 21 N_{D+3} - 51 N_{D+2} + 23 N_{D+1}
  const cuspShells: bigint[] = [1n, 18n, 330n, 6034n]
  for (let d = 4; d <= 12; d += 1) {
    const next = 21n * cuspShells[d - 1]! - 51n * cuspShells[d - 2]! + 23n * cuspShells[d - 3]!
    cuspShells.push(next)
  }
  assert(cuspShells[4] === 110298n, `Expected N_4 = 110298, got ${cuspShells[4]}`)
  let pow18 = 1n
  for (let d = 0; d <= 12; d += 1) {
    assert(cuspShells[d]! >= pow18, `Shell growth failed N_${d} >= 18^${d}`)
    pow18 *= 18n
  }

  // 2. Exact bijective time-reversal two-sided dispersion test (T U T = U^-1 = U^T)
  const maxR = 20
  const { U, T } = buildRadialWalkMatrix(maxR, 18)
  const UT = transpose(U)
  const unitarityErr = frobNorm(matSub(matMul(UT, U), eye(U.length)))
  const timeRevErr = frobNorm(matSub(matMul(matMul(T, U), T), UT))
  assert(unitarityErr < 1e-13, `Walk unitarity failed: ${unitarityErr}`)
  assert(timeRevErr < 1e-13, `Time-reversal T U T = U^-1 failed: ${timeRevErr}`)

  // Start from T-symmetric minimum-support waist state at r = 0: (|0, out> + |0, in>) / sqrt(2)
  const dim = U.length
  const x0 = new Array<number>(dim).fill(0)
  x0[0] = 1 / SQRT2
  x0[1] = 1 / SQRT2
  const Tx0 = matVec(T, x0)
  let waistSymErr = 0
  for (let i = 0; i < dim; i += 1) waistSymErr += (Tx0[i]! - x0[i]!) ** 2
  assert(Math.sqrt(waistSymErr) < 1e-15, 'Initial waist state must be T-symmetric')

  const meanRadius = (psi: readonly number[]): number => {
    let rSum = 0
    for (let r = 0; r <= maxR; r += 1) {
      rSum += r * (psi[2 * r]! ** 2 + psi[2 * r + 1]! ** 2)
    }
    return rSum
  }

  let psiFwd = [...x0]
  let psiBwd = [...x0]
  let maxTwoSidedErr = 0
  let prevR = meanRadius(x0)
  let rAtT12 = 0
  for (let step = 1; step <= 12; step += 1) {
    psiFwd = matVec(U, psiFwd)
    psiBwd = matVec(UT, psiBwd)
    const rF = meanRadius(psiFwd)
    const rB = meanRadius(psiBwd)
    const diff = Math.abs(rF - rB)
    if (diff > maxTwoSidedErr) maxTwoSidedErr = diff
    assert(diff < 1e-13, `Two-sided symmetry broken at t=${step}: |rF - rB| = ${diff}`)
    assert(rF > prevR, `Radial dispersion not strictly outward at t=${step}: ${rF} <= ${prevR}`)
    prevR = rF
    if (step === 12) rAtT12 = rF
  }

  // 3. Lean 4.35.0 Grade-A hygiene audit of code/proof/Vibe/PhysicsWallsAndIdentifiability.lean
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const first60 = leanSrc.split(/\r?\n/).slice(0, 60).join('\n')
  assert(first60.includes('Scope:'), 'Lean module missing Scope: within first 60 lines')
  assert(first60.includes('Does not prove:'), 'Lean module missing Does not prove: within first 60 lines')
  assert(!/\bsorry\b/.test(leanSrc), 'Lean module contains forbidden sorry')
  assert(!/\baxiom\b/.test(leanSrc), 'Lean module contains forbidden custom axiom')
  assert(!/\bnative_decide\b/.test(leanSrc), 'Lean module contains forbidden native_decide')
  assert(!/\bopen\s+Classical\b/.test(leanSrc), 'Lean module contains forbidden open Classical')
  assert(
    !/\/Users\/|\/home\/|C:\\\\|note\/project|\bTODO\b/i.test(leanSrc),
    'Lean module contains private path or TODO leak',
  )
  const thmMatches = leanSrc.match(/^theorem\s+thm_pw_[a-zA-Z0-9_]+/gm) ?? []
  const privMatches = leanSrc.match(/^private\s+theorem\s+thm_pw_[a-zA-Z0-9_]+/gm) ?? []
  assert(thmMatches.length === 3, `Expected 3 public thm_pw_* headline theorems, found ${thmMatches.length}`)
  assert(privMatches.length === 3, `Expected 3 demoted private thm_pw_* helpers, found ${privMatches.length}`)

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 250 MB`)

  console.log('\n--- Gate PW-6 (Wall 2.5): Non-Amenable Two-Sided Dispersion & Lean Hygiene ---')
  console.log(
    `  {3,4,3,4} cusp shells (D=0..4)  : [${cuspShells.slice(0, 5).map(String).join(', ')}] (N_D >= 18^D verified through D=12: N_12=${cuspShells[12]})`,
  )
  console.log(
    `  Two-sided radial dispersion     : ||T U T - U^-1||_F=${timeRevErr.toExponential(2)}, max |<r(+t)> - <r(-t)>|=${maxTwoSidedErr.toExponential(2)}, <r(+-12)>=${rAtT12.toFixed(4)} (monotone outward)`,
  )
  console.log(
    `  Lean Grade-A hygiene            : ${thmMatches.length} public thm_pw_* headlines + ${privMatches.length} private helpers, 0 sorry/axiom/native_decide/open-Classical/private-leaks, wall=${wallMs.toFixed(1)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB`,
  )

  recordGate(
    'PW-6',
    'Tier A',
    'Wall 2.5: Non-Amenable Two-Sided Dispersion, Lean 4.35.0 Grade-A Audit & Budgets',
    true,
    `N_D >= 18^D (D<=12), max |<r(+t)>-<r(-t)>|=${maxTwoSidedErr.toExponential(2)}, <r(+-12)>=${rAtT12.toFixed(3)}, ${thmMatches.length} public thm_pw_* Grade-A headlines + ${privMatches.length} private helpers, wall=${wallMs.toFixed(1)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )

  return { maxTwoSidedErr, rAtT12, leanTheoremCount: thmMatches.length }
}

// =================================================================================================
// GATE PW-7: DETERMINISTIC PER-EQUATION NEGATIVE-CONTROL MUTANTS (FAIL-CLOSED KILL AUDIT)
// =================================================================================================

interface NegativeMutant {
  readonly id: string
  readonly equation: string
  readonly run: () => void
}

function gate7NegativeControlMutants(
  cosmo: CosmoGateSummary,
  ym: YmWallSummary,
  cc: CcWallSummary,
): void {
  const t0 = performance.now()
  const b1 = JSON.parse(readFileSync(COSMO_BUNDLE1_PATH, 'utf8')) as CosmoBundle1

  const mutants: readonly NegativeMutant[] = [
    {
      id: 'PW-M1',
      equation: 'Nuisance projector P_perp = I - J_nu (J_nu^T J_nu)^+ J_nu^T (corrupted scaling 0.8 * proj)',
      run: () => {
        const Jnu: Mat = [
          [1, 0],
          [1, 1],
          [1, 0],
          [1, 1],
        ]
        const { Pperp } = buildNuisanceProjector(Jnu)
        const corrupted: Mat = Pperp.map((row, i) =>
          row.map((val, j) => (i === j ? val : 0.8 * val)),
        )
        const annErr = frobNorm(matMul(corrupted, Jnu))
        assert(annErr < 1e-10, 'Corrupted P_perp must fail P_perp J_nu = 0 annihilation check')
      },
    },
    {
      id: 'PW-M2',
      equation: 'Prospective N = 84 TMS-EEG 2x2 balanced identifiability (valence confounded with arousal)',
      run: () => {
        const JthetaBad: Mat = [
          [1, 1],
          [1, 1],
          [-1, 0],
          [-1, 0],
        ]
        const Jnu: Mat = [[1], [1], [1], [1]]
        const m = analyzeProjectedJacobian(JthetaBad, Jnu)
        assert(m.rank === 2 && m.sigmaMin > 0.5, 'Confounded TMS-EEG mutant must fail rank-2 check')
      },
    },
    {
      id: 'PW-M3',
      equation: 'Planck PR3 omega_log = 2.162338 null gate (injected A_log = 0.05 signal into live TT bins)',
      run: () => {
        const fitMutant = fitPlanckLogOsc(b1.planck_2018_pr3_tt.bins, cosmo.omegaLog, 0.05)
        assert(fitMutant.pLocal > 0.05, 'Injected 5% log-oscillation must violate Planck null gate')
      },
    },
    {
      id: 'PW-M4',
      equation: 'Wall 2.1 4D D_4 vs Z^4 1-loop Lambda ratio (inverted ratio Lambda_{Z^4}/Lambda_{D_4} > 1)',
      run: () => {
        const inverted = 1 / ym.su3LambdaD4OverZ4
        assert(inverted < 1.0, 'Inverted Lambda_{Z^4}/Lambda_{D_4} must fail < 1 matching bound')
      },
    },
    {
      id: 'PW-M5',
      equation: 'Wall 2.2 {3,4,3,4} double-horizon shell depth (perturbed k = 80 -> k = 70)',
      run: () => {
        const log10Mutant = -2 * 70 * Math.log10(cc.lam)
        const diff = Math.abs(log10Mutant - cc.log10ObsRhoLambdaPl)
        assert(diff < 1.0, 'Perturbed k = 70 shell depth must fail 1-decade dark-energy match')
      },
    },
    {
      id: 'PW-M6',
      equation: 'Wall 2.5 time-reversal two-sided symmetry T U T = U^-1 (asymmetric non-palindromic shift)',
      run: () => {
        const { U, T } = buildRadialWalkMatrix(8, 18)
        // Multiply by a local non-T-symmetric orthogonal phase swap on radius r = 2 (stays unitary, breaks T U T = U^-1)
        const R = eye(U.length)
        R[4]![4] = Math.cos(0.4)
        R[4]![5] = -Math.sin(0.4)
        R[5]![4] = Math.sin(0.4)
        R[5]![5] = Math.cos(0.4)
        const Ubad = matMul(R, U)
        const UT = transpose(Ubad)
        const err = frobNorm(matSub(matMul(matMul(T, Ubad), T), UT))
        assert(err < 1e-12, 'Broken time-reversal mutant must fail T U T = U^-1 check')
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
    if (threw) killed += 1
    else survivors.push(m.id)
  }

  assert(
    survivors.length === 0 && killed === mutants.length,
    `Negative-control mutation audit failed: ${survivors.length} survivor(s): ${survivors.join(', ')}`,
  )

  console.log('\n--- Gate PW-7: Deterministic Per-Equation Negative-Control Mutants ---')
  for (const m of mutants) {
    console.log(`  [KILLED] ${m.id}: ${m.equation}`)
  }

  recordGate(
    'PW-7',
    'Tier A',
    'Deterministic Per-Equation Negative-Control Mutants (Fail-Closed Kill Audit)',
    true,
    `${killed}/${mutants.length} mutants killed, 0 survivors (${mutants.map((m) => m.id).join(', ')})`,
    t0,
  )
}

function main(): void {
  console.log('=================================================================================================')
  console.log('VIBE THEORY FUNDAMENTAL PHYSICS WALLS & NUISANCE-PROJECTED IDENTIFIABILITY VERIFIER')
  console.log('=================================================================================================')

  auditProvenance()

  gate1TmsEegIdentifiability()
  const cosmo = gate2CosmologyIdentifiability()
  const ym = gate3D4YangMillsCrossoverWall()
  const cc = gate4CosmologicalConstantDoubleHorizon()
  gate5Spin10RgeFromCoarseGrainingScale(ym)
  gate6NonAmenableDispersionAndLeanAudit()
  gate7NegativeControlMutants(cosmo, ym, cc)

  const passed = GATES.filter((g) => g.passed).length
  console.log('\n=================================================================================================')
  console.log(`ALL ${passed}/${GATES.length} GATES PASSED (${(performance.now() - START_MS).toFixed(1)} ms total)`)
  console.log('=================================================================================================')
}

main()

export {}
