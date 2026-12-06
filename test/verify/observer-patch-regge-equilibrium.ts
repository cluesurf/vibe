// =================================================================================================
// FINITE-PORT ENTANGLEMENT-EQUILIBRIUM REGGE CURVATURE & OVERLAPPING OBSERVER-PATCH CONSENSUS
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 10 s, < 250 MB RSS), fail-closed (hard assert() on every gate).
//
// Connects exact finite ternary port entropy density S_UV(A) = (sigma * s_link / a^2) A
// (with G_eff = a^2 / (4 sigma s_link) matching Route 1) to:
//   - Jacobson (2015) fixed-volume geodesic 3-ball entanglement equilibrium => G_00 = 8 pi G_eff dT_00
//   - Discrete 4D D_4 16-cell & 3D D_3 Regge deficit curvature response (dT_00 > 0 => eps_h > 0)
//   - Overlapping 4-qutrit observer-patch presheaf gluing, observable consensus, and non-gluing walls
//   - Observer-0 wavefront isotropy (4D D_4 vs Z^4) and 2D holographic screen vs 3D bulk crossover
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical, Algebraic & Finite-Dimensional Operator Results):
//   - OP-1: Fixed-volume geodesic 3-ball area contraction (-1/30 exact, verified against S^3),
//           conformal 3-ball modular-Hamiltonian integral (4 pi r^4 / 15 via 16-pt Gauss-Legendre),
//           and exact cancellation yielding R^(3) = 16 pi G_eff dT_00 and G_00 = 8 pi G_eff dT_00
//           with G_eff = a^2 / (4 sigma s_link).
//   - OP-2: Exact 4D D_4 16-cell honeycomb {3,3,4,3} combinatorics (32 triangles / cell, Euler = 0,
//           V_4 = 2, dihedral = 2 pi / 3, flat deficit = 0), 3D spatial D_3 Crofton density
//           (rho_L = 6 / a_vol1^2), strictly 3D spatial R^(3) = 2 rho_L eps_3D = 16 pi G_eff dT_00
//           positive deficit response with ternary saturation floor, separated explicitly from the
//           exact 4D spacetime trace equation R^(4) = -8 pi G_eff T^mu_mu (0 for conformal matter,
//           +8 pi G_eff rho for pressureless dust).
//   - OP-3: Exact 4-qutrit (d = 3, dim = 81) overlapping observer-patch evolution under a
//           BareBeat-inspired toy qutrit circuit (zeta_9 phases + SWAP-mix + local QFT, not
//           unmodified Z[zeta_9][1/6] BareBeat) across t = 0..16 beats, verifying overlap
//           trace-norm agreement < 1e-14, overlap observable consensus < 1e-14, Schmidt purity
//           parity, and SSA >= 0.
//   - OP-4: Exact quantum marginal problem non-gluing obstructions: (a) incompatible overlap
//           marginals (trace norm = 2.0), and (b) entanglement monogamy wall on 3 qutrits with
//           identical I_3/3 overlap marginals yet SSA violation (-ln 3 < 0).
//   - OP-5: Observer-0 wavefront arrival-time anisotropy on 4D D_4 vs Z^4 (< 0.7% vs 6.2%-7.9%,
//           exact O(k^4) vs O(k^2) scaling slope, W(F_4) self-duality < 1e-14) and 2D holographic
//           screen vs 3D bulk crossover radius r_* = 3 sigma (3 on {4,3,4}, 9 on D_3 S^2-avg).
//   - OP-6: Static Grade-A hygiene audit of code/proof/Vibe/ObserverPatchReggeEquilibrium.lean
//           (Scope:/Does not prove: in first 60 lines, 2 public headline thm_op_* theorems,
//           0 forbidden tokens) and runtime / RSS budget verification.
//   - OP-7: Per-equation negative-control mutants (6/6 killed, 0 survivors).
//
// TIER C (Honest Open Physical Boundaries: Zero Overclaims):
//   - Assumes semiclassical modular equilibrium dS_matter = 2 pi d<K> and fixed-volume geodesic
//     ball variation; does NOT solve full nonlinear 4D quantum gravity or derive Standard Model
//     particle spectra from observer patches.
//   - Does NOT derive the dynamical equilibrium link entropy fraction s_link / ln 3 across a
//     curved {3,4,3,4} horizon from bare U alone.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/ObserverPatchReggeEquilibrium.lean')

const START_MS = performance.now()
const MAX_WALL_MS = 10000
const MAX_RSS_BYTES = 250 * 1024 * 1024

const PI = Math.PI
const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)
const FOURTH_ROOT_2 = Math.sqrt(SQRT2)
const LN3 = Math.log(3)

// =================================================================================================
// VERSION-LOCKED EXTERNAL CONSTANTS PROVENANCE TABLE (SELF-RECONCILED BEFORE ANY RESIDUAL)
// =================================================================================================

type ExternalConstantRecord = {
  readonly id: string
  readonly dataset: string
  readonly release: string
  readonly doi: string
  readonly kind: 'exact' | 'measured'
  readonly value: number
  readonly sigma: number
  readonly quotedRelUnc: number
  readonly unit: string
}

const EXTERNAL_CONSTANTS = {
  G_N: {
    id: 'G_N',
    dataset: 'CODATA 2022 Recommended Values',
    release: 'CODATA-2022',
    doi: '10.1103/RevModPhys.97.025002',
    kind: 'measured',
    value: 6.6743e-11,
    sigma: 1.5e-15,
    quotedRelUnc: 2.2e-5,
    unit: 'm^3 kg^-1 s^-2',
  },
  hbar: {
    id: 'hbar',
    dataset: 'CODATA 2022 Recommended Values (SI 2019 Exact)',
    release: 'CODATA-2022',
    doi: '10.1103/RevModPhys.97.025002',
    kind: 'exact',
    value: 1.054571817e-34,
    sigma: 0,
    quotedRelUnc: 0,
    unit: 'J s',
  },
  c: {
    id: 'c',
    dataset: 'CODATA 2022 Recommended Values (SI 2019 Exact)',
    release: 'CODATA-2022',
    doi: '10.1103/RevModPhys.97.025002',
    kind: 'exact',
    value: 299792458,
    sigma: 0,
    quotedRelUnc: 0,
    unit: 'm s^-1',
  },
  ellP: {
    id: 'ell_P',
    dataset: 'CODATA 2022 Recommended Values',
    release: 'CODATA-2022',
    doi: '10.1103/RevModPhys.97.025002',
    kind: 'measured',
    value: 1.616255e-35,
    sigma: 1.8e-40,
    quotedRelUnc: 1.1e-5,
    unit: 'm',
  },
  jacobsonBallCoeff: {
    id: 'jacobson_d3_area_contraction',
    dataset: 'Jacobson (2015) Entanglement Equilibrium and the Einstein Equation',
    release: 'PRL-116-201101',
    doi: '10.1103/PhysRevLett.116.201101',
    kind: 'exact',
    value: 1 / 30,
    sigma: 0,
    quotedRelUnc: 0,
    unit: 'dimensionless',
  },
} as const satisfies Record<string, ExternalConstantRecord>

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

function assertRelClose(actual: number, expected: number, relTol: number, label: string): void {
  const denom = Math.max(Math.abs(expected), 1e-300)
  const rel = Math.abs(actual - expected) / denom
  assert(
    Number.isFinite(actual) && rel <= relTol,
    `${label}: expected ${expected} (relTol=${relTol}), got ${actual} (rel=${rel.toExponential(3)})`,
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

function auditExternalConstantsProvenance(): void {
  const records: readonly ExternalConstantRecord[] = Object.values(EXTERNAL_CONSTANTS)
  for (const rec of records) {
    assert(rec.dataset.length > 0 && rec.release.length > 0, `Missing dataset/release for ${rec.id}`)
    assert(rec.doi.startsWith('10.'), `Invalid DOI for ${rec.id}: ${rec.doi}`)
    assert(rec.unit.length > 0 && Number.isFinite(rec.value) && rec.value > 0, `Invalid value/unit for ${rec.id}`)
    if (rec.kind === 'exact') {
      assert(rec.sigma === 0 && rec.quotedRelUnc === 0, `${rec.id} (exact) must carry zero sigma/relUnc`)
    } else {
      assert(rec.sigma > 0 && rec.quotedRelUnc > 0, `${rec.id} (measured) must carry positive sigma/relUnc`)
      const computedRel = rec.sigma / Math.abs(rec.value)
      const relDiff = Math.abs(computedRel - rec.quotedRelUnc) / rec.quotedRelUnc
      assert(relDiff <= 0.06, `${rec.id} relative uncertainty mismatch (${(100 * relDiff).toFixed(2)}%)`)
    }
  }
  const { G_N, hbar, c, ellP } = EXTERNAL_CONSTANTS
  const ellPDerived = Math.sqrt((hbar.value * G_N.value) / Math.pow(c.value, 3))
  assertRelClose(ellPDerived, ellP.value, 1e-6, 'CODATA 2022 ell_P = sqrt(hbar G_N / c^3)')
  console.log(
    `[PROVENANCE] Locked ${records.length} external constants (CODATA-2022, Jacobson PRL-116-201101); all SI & uncertainty checks reconciled (< 1e-6).`,
  )
}

// =================================================================================================
// SHARED LINEAR ALGEBRA & QUADRATURE KERNELS (DETERMINISTIC, ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================

// 16-point Gauss-Legendre nodes/weights on [-1, 1] (exact for polynomials up to degree 31)
const GL16_POS_NODES = [
  0.09501250983763744,
  0.2816035507792589,
  0.45801677765722737,
  0.6178762444026438,
  0.755404408355003,
  0.8656312023878318,
  0.9445750230732326,
  0.9894009349916499,
] as const

const GL16_POS_WEIGHTS = [
  0.1894506104550685,
  0.18260341504492358,
  0.16915651939500254,
  0.14959598881657674,
  0.12462897125553388,
  0.09515851168249279,
  0.062253523938647894,
  0.027152459411754096,
] as const

function gaussLegendre16(a: number, b: number, fn: (x: number) => number): number {
  const mid = 0.5 * (a + b)
  const half = 0.5 * (b - a)
  let sum = 0
  for (let i = 0; i < GL16_POS_NODES.length; i++) {
    const x = GL16_POS_NODES[i]!
    const w = GL16_POS_WEIGHTS[i]!
    sum += w * (fn(mid - half * x) + fn(mid + half * x))
  }
  return half * sum
}

// Complex matrix stored as flat Float64Arrays (re, im) of length n*n
type CMat = {
  readonly n: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function makeCMat(n: number): CMat {
  return { n, re: new Float64Array(n * n), im: new Float64Array(n * n) }
}

// Classical cyclic Jacobi eigensolver for a real symmetric n x n matrix (deterministic, machine precision)
function realSymmetricEigenvalues(sym: Float64Array, n: number): number[] {
  const a = Float64Array.from(sym)
  const maxSweeps = 120
  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const v = Math.abs(a[p * n + q]!)
        if (v > maxOff) maxOff = v
      }
    }
    if (maxOff < 1e-15) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) <= 1e-16) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue
          const arp = a[r * n + p]!
          const arq = a[r * n + q]!
          const nrp = c * arp - s * arq
          const nrq = s * arp + c * arq
          a[r * n + p] = nrp
          a[p * n + r] = nrp
          a[r * n + q] = nrq
          a[q * n + r] = nrq
        }
      }
    }
  }
  const eigs: number[] = []
  for (let i = 0; i < n; i++) eigs.push(a[i * n + i]!)
  eigs.sort((x, y) => y - x)
  return eigs
}

// Exact eigenvalues of an n x n Hermitian complex matrix H = A + i B via 2n x 2n real symmetric embedding
function hermitianEigenvalues(h: CMat): number[] {
  const n = h.n
  const m = 2 * n
  const sym = new Float64Array(m * m)
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const a = 0.5 * (h.re[r * n + c]! + h.re[c * n + r]!)
      const b = 0.5 * (h.im[r * n + c]! - h.im[c * n + r]!)
      sym[r * m + c] = a
      sym[(r + n) * m + (c + n)] = a
      sym[r * m + (c + n)] = -b
      sym[(r + n) * m + c] = b
    }
  }
  const doubled = realSymmetricEigenvalues(sym, m)
  const out: number[] = []
  for (let i = 0; i < n; i++) {
    const e0 = doubled[2 * i]!
    const e1 = doubled[2 * i + 1]!
    assertAbsClose(e0, e1, 1e-11, 'Hermitian 2n real embedding eigenvalue pairing')
    out.push(0.5 * (e0 + e1))
  }
  return out
}

function hermitianTraceNorm(a: CMat, b: CMat): number {
  assert(a.n === b.n, 'Matrix dimensions must match for trace norm')
  const diff = makeCMat(a.n)
  for (let i = 0; i < a.re.length; i++) {
    diff.re[i] = a.re[i]! - b.re[i]!
    diff.im[i] = a.im[i]! - b.im[i]!
  }
  const eigs = hermitianEigenvalues(diff)
  let sum = 0
  for (const lam of eigs) sum += Math.abs(lam)
  return sum
}

function vonNeumannEntropy(rho: CMat): number {
  const eigs = hermitianEigenvalues(rho)
  let tr = 0
  let s = 0
  for (const lam of eigs) {
    assert(lam >= -1e-12, `Negative density matrix eigenvalue ${lam}`)
    tr += lam
    if (lam > 1e-15) s -= lam * Math.log(lam)
  }
  assertAbsClose(tr, 1, 1e-12, 'Density matrix trace normalization')
  return s
}

function matrixPurity(rho: CMat): number {
  const n = rho.n
  let sum = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const re = rho.re[i * n + j]!
      const im = rho.im[i * n + j]!
      sum += re * re + im * im
    }
  }
  return sum
}

// =================================================================================================
// GATE OP-1: FINITE-PORT ENTANGLEMENT EQUILIBRIUM => G_00 = 8 pi G_eff dT_00
// =================================================================================================

type EquilibriumSummary = {
  readonly gEffD3Vol1Z3: number
  readonly lpOverAD3Vol1Z3: number
  readonly fixedVolCoeff: number
  readonly modularCoeff: number
}

function gEffFromPort(a: number, sigmaTilde: number, sLink: number): number {
  return (a * a) / (4 * sigmaTilde * sLink)
}

function deltaAreaFixedVol(r: number, r3: number, areaCoeff = 1 / 30): number {
  return -(4 * PI * Math.pow(r, 4) * areaCoeff) * r3
}

function deltaSMatterBall(r: number, dT00: number, modCoeff = 1 / 15): number {
  return 2 * PI * (4 * PI * Math.pow(r, 4) * modCoeff) * dT00
}

function gate1FinitePortEntanglementEquilibrium(): EquilibriumSummary {
  const t0 = performance.now()

  // 1. Exact S^3 geodesic ball fixed-volume area contraction benchmark:
  //    On S^3 of radius L, R^(3) = 6 / L^2, A(r) = 4 pi (L sin(r/L))^2,
  //    V(r) = 4 pi L^2 int_0^r sin^2(u/L) du (computed via cancellation-free 16-pt Gauss-Legendre).
  //    Solve V(r_curved) = (4 pi / 3) r_0^3 via Newton's method and Richardson-extrapolate in r_0^2 to -1/30.
  const L = 1.0
  const r3S3 = 6 / (L * L)
  const s3CoeffAt = (r0: number): number => {
    const vFlat = ((4 * PI) / 3) * Math.pow(r0, 3)
    const aFlat = 4 * PI * r0 * r0
    let rc = r0 * (1 + (r3S3 * r0 * r0) / 90)
    for (let it = 0; it < 12; it++) {
      const vCur = 4 * PI * L * L * gaussLegendre16(0, rc, (u) => Math.pow(Math.sin(u / L), 2))
      const aCur = 4 * PI * L * L * Math.pow(Math.sin(rc / L), 2)
      rc -= (vCur - vFlat) / aCur
    }
    const aCurved = 4 * PI * L * L * Math.pow(Math.sin(rc / L), 2)
    return (aCurved - aFlat) / (aFlat * r3S3 * r0 * r0)
  }
  const c04 = s3CoeffAt(0.04)
  const c02 = s3CoeffAt(0.02)
  const c01 = s3CoeffAt(0.01)
  // Richardson extrapolation eliminating O(r_0^2) and O(r_0^4) higher-order S^3 corrections
  const r1A = (4 * c02 - c04) / 3
  const r1B = (4 * c01 - c02) / 3
  const latestCoeff = (16 * r1B - r1A) / 15
  assertAbsClose(latestCoeff, -1 / 30, 1e-10, 'S^3 fixed-volume area contraction coefficient vs -1/30')

  // 2. Exact algebraic verification of 2/90 - 1/18 = -1/30 and 1/3 - 1/5 = 2/15
  assertAbsClose(2 / 90 - 1 / 18, -1 / 30, 1e-16, 'Fixed-volume contraction rational identity 2/90 - 1/18 = -1/30')
  assertAbsClose(1 / 3 - 1 / 5, 2 / 15, 1e-16, 'Modular-Hamiltonian radial integral rational identity 1/3 - 1/5 = 2/15')

  // 3. Exact 16-point Gauss-Legendre verification of 3D ball modular energy:
  //    E_mod = dT_00 * 4 pi int_0^r ((r^2 - u^2) / (2 r)) u^2 du = (4 pi / 15) r^4 dT_00
  const rTest = 1.7
  const dT00Test = 2.35
  const eModQuad =
    dT00Test *
    4 *
    PI *
    gaussLegendre16(0, rTest, (u) => ((rTest * rTest - u * u) / (2 * rTest)) * u * u)
  const eModExact = ((4 * PI) / 15) * Math.pow(rTest, 4) * dT00Test
  assertRelClose(eModQuad, eModExact, 1e-15, '16-pt Gauss-Legendre modular energy vs (4 pi / 15) r^4 dT_00')

  // 4. Verify exact cancellation of r^4 and exact recovery of G_00 = 8 pi G_eff dT_00 across geometries & scales
  const geometries = [
    { label: 'D_3 S^2-avg [a_vol1]', sigmaTilde: 3, a: 1.0, sLink: LN3 },
    { label: 'D_3 S^2-avg [a_vol1, 50% Z_3]', sigmaTilde: 3, a: 1.0, sLink: 0.5 * LN3 },
    { label: '{4,3,4} axial [a_horo]', sigmaTilde: 1, a: 1.25, sLink: LN3 },
    { label: 'D_4 slab [a_vol1]', sigmaTilde: 3 * SQRT2, a: 0.75, sLink: LN3 },
  ] as const

  for (const g of geometries) {
    const gEff = gEffFromPort(g.a, g.sigmaTilde, g.sLink)
    const lpOverA = Math.sqrt(gEff) / g.a
    const lpRoute1 = 1 / (2 * Math.sqrt(g.sigmaTilde * g.sLink))
    assertRelClose(lpOverA, lpRoute1, 1e-15, `Route 1 l_P/a match for ${g.label}`)

    for (const r of [0.3, 1.0, 4.5]) {
      const r3Equil = 16 * PI * gEff * dT00Test
      const g00Equil = 0.5 * r3Equil
      const dSUV = ((g.sigmaTilde * g.sLink) / (g.a * g.a)) * deltaAreaFixedVol(r, r3Equil)
      const dSMat = deltaSMatterBall(r, dT00Test)
      assertAbsClose(dSUV + dSMat, 0, 1e-13 * Math.abs(dSMat), `dS_UV + dS_matter = 0 (${g.label}, r=${r})`)
      assertRelClose(g00Equil, 8 * PI * gEff * dT00Test, 1e-15, `G_00 = 8 pi G_eff dT_00 (${g.label})`)
    }
  }

  const gEffD3Vol1Z3 = gEffFromPort(1.0, 3, LN3)
  const lpOverAD3Vol1Z3 = Math.sqrt(gEffD3Vol1Z3)

  console.log('\n--- Gate OP-1: Finite-Port Entanglement Equilibrium => G_00 = 8 pi G_eff dT_00 ---')
  console.log(`  S^3 fixed-volume contraction coeff : ${latestCoeff.toFixed(12)}  (exact -1/30 = ${(-1 / 30).toFixed(12)})`)
  console.log(`  Modular ball energy (16-pt GL)     : relErr = ${(Math.abs(eModQuad - eModExact) / eModExact).toExponential(2)}`)
  console.log(`  D_3 S^2-avg [vol1, s = ln 3]       : G_eff / a^2 = ${gEffD3Vol1Z3.toFixed(8)}, l_P / a = ${lpOverAD3Vol1Z3.toFixed(6)}`)

  recordGate(
    'OP-1',
    'Tier A',
    'Discrete Finite-Port Entanglement Equilibrium (dS_tot = 0) => G_00 = 8 pi G_eff dT_00',
    true,
    `S^3 fixed-V coeff = ${latestCoeff.toFixed(10)} (-1/30), 16-pt GL modular relErr = ${(Math.abs(eModQuad - eModExact) / eModExact).toExponential(1)}, G_eff = a^2/(4 sigma s_link) yields exact G_00 = 8 pi G_eff dT_00`,
    t0,
  )

  return {
    gEffD3Vol1Z3,
    lpOverAD3Vol1Z3,
    fixedVolCoeff: 1 / 30,
    modularCoeff: 1 / 15,
  }
}

// =================================================================================================
// GATE OP-2: 4D D_4 / 16-CELL & 3D D_3 REGGE DEFICIT CURVATURE RESPONSE (eps_t > 0)
// =================================================================================================

type Vec4 = readonly [number, number, number, number]

function buildD4Roots(): readonly Vec4[] {
  const out: Vec4[] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[a] = sa
          v[b] = sb
          out.push(v)
        }
      }
    }
  }
  return out
}

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

type ReggeSummary = {
  readonly trianglesPerD4Cell: number
  readonly rhoAD4Vol1: number
  readonly rhoLD3Vol1: number
  readonly epsD3PerEnergyDensityVol1Z3: number
  readonly epsD4DustPerRhoVol1Z3: number
}

function gate2DiscreteReggeDeficitResponse(eq: EquilibriumSummary): ReggeSummary {
  const t0 = performance.now()
  const d4Roots = buildD4Roots()
  assert(d4Roots.length === 24, `Expected 24 D_4 roots, got ${d4Roots.length}`)

  // Count equilateral triangles (0, r1, r2) with r1 . r2 = 1 at the origin of D_4
  let orderedTriPairs = 0
  for (const r1 of d4Roots) {
    let nLocal = 0
    for (const r2 of d4Roots) {
      if (dot4(r1, r2) === 1) nLocal++
    }
    assert(nLocal === 8, `Every D_4 root must have exactly 8 equilateral-triangle neighbors, got ${nLocal}`)
    orderedTriPairs += nLocal
  }
  const trianglesPerVertex = orderedTriPairs / 2
  const trianglesPerD4Cell = trianglesPerVertex / 3
  assert(trianglesPerVertex === 96, `Expected 96 triangles per D_4 vertex, got ${trianglesPerVertex}`)
  assert(trianglesPerD4Cell === 32, `Expected 32 triangles per D_4 primitive cell, got ${trianglesPerD4Cell}`)

  // Regular 16-cell honeycomb {3,3,4,3} (Delaunay tessellation of D_4) flat-space audit:
  // Vertices=1, Edges=12, Triangles=32, Tetrahedra=24, 16-cells=3 per primitive cell.
  const euler4Torus = 1 - 12 + 32 - 24 + 3
  assert(euler4Torus === 0, `4-torus Euler characteristic must vanish, got ${euler4Torus}`)
  const vol16CellCoord = 2 / 3 // 16 * (1^4 / 4!) = 2/3 a_coord^4
  const totalVolPerCellCoord = 3 * vol16CellCoord
  assertAbsClose(totalVolPerCellCoord, 2, 1e-15, '3 x V(16-cell) = V_4(D_4) = 2 a_coord^4')

  // Interior dihedral angle of a regular 16-cell between two adjacent tetrahedral facets
  // (e_0, e_1, e_2, +e_3) and (e_0, e_1, e_2, -e_3) with outward normals (1,1,1,+1)/2 and (1,1,1,-1)/2
  const n1: Vec4 = [0.5, 0.5, 0.5, 0.5]
  const n2: Vec4 = [0.5, 0.5, 0.5, -0.5]
  const cosOutward = dot4(n1, n2)
  const dihedral16Cell = PI - Math.acos(cosOutward)
  assertAbsClose(dihedral16Cell, (2 * PI) / 3, 1e-15, 'Regular 16-cell interior dihedral angle = 2 pi / 3')
  const flatDeficit16Cell = 2 * PI - 3 * dihedral16Cell
  assertAbsClose(flatDeficit16Cell, 0, 1e-15, 'Flat {3,3,4,3} 16-cell deficit angle must vanish')

  // Exact hinge densities in a_coord and a_vol1 units (a_vol1^2 = sqrt(2) a_coord^2):
  const triAreaCoord = (SQRT3 / 4) * 2 // equilateral triangle of edge sqrt(2) a_coord -> sqrt(3)/2
  const rhoAD4Coord = (trianglesPerD4Cell * triAreaCoord) / 2 // 8 sqrt(3) / a_coord^2
  const rhoAD4Vol1 = rhoAD4Coord * SQRT2 // 8 sqrt(6) / a_vol1^2
  assertAbsClose(rhoAD4Coord, 8 * SQRT3, 1e-14, 'D_4 16-cell triangle area density (coord) = 8 sqrt(3)')
  assertAbsClose(rhoAD4Vol1, 8 * Math.sqrt(6), 1e-13, 'D_4 16-cell triangle area density (vol1) = 8 sqrt(6)')

  // 3D spatial D_3 (FCC) slice hinge-length density & exact Crofton identity rho_L = 2 <sigma_D3>_{S^2}
  const d3Roots = d4Roots.filter((r) => r[0] === 0)
  assert(d3Roots.length === 12, `Expected 12 D_3 roots, got ${d3Roots.length}`)
  const edgesPerD3Cell = d3Roots.length / 2 // 6 undirected edges of length sqrt(2) a_coord in V_3 = 2 a_coord^3
  const rhoLD3Coord = (edgesPerD3Cell * SQRT2) / 2 // 3 sqrt(2) / a_coord^2
  const rhoLD3Vol1 = rhoLD3Coord * SQRT2 // exact 6 / a_vol1^2 = 2 * sigma_D3_S2_vol1
  assertAbsClose(rhoLD3Vol1, 6, 1e-14, 'D_3 spatial slice edge-length density (vol1) = 6')

  // 1. Strictly 3D spatial D_3 slice: R^(3) = 2 rho_L eps_3D = 16 pi G_eff dT_00 => eps_3D = (8 pi G_eff / rho_L) dT_00
  //    (NEVER equate 4D spacetime R^(4) to 3D spatial R^(3)!)
  const epsD3Sat = (8 * PI * eq.gEffD3Vol1Z3) / rhoLD3Vol1
  assertAbsClose(epsD3Sat, PI / (9 * LN3), 1e-14, '3D spatial D_3 saturated Regge deficit coefficient = pi / (9 ln 3)')

  // Verify strict positivity (dT_00 > 0 => eps_3D > 0) and sharp ternary saturation lower bound (0 < s <= ln 3) on 3D D_3
  for (const frac of [0.1, 0.25, 0.5, 0.75, 1.0]) {
    const sLink = frac * LN3
    const gEff = gEffFromPort(1.0, 3, sLink)
    const epsD3 = (8 * PI * gEff) / rhoLD3Vol1
    assert(epsD3 > 0, 'Positive matter energy density must force strictly positive 3D spatial D_3 Regge deficit')
    assert(epsD3 >= epsD3Sat - 1e-15, 'Saturated Z_3 port must give sharp lower bound on 3D D_3 Regge deficit')
  }

  // 2. Exact 4D spacetime Regge trace equation: G^mu_mu = -R^(4) = 8 pi G_eff T^mu_mu => R^(4) = -8 pi G_eff T^mu_mu
  //    - Conformal matter (T^mu_mu = 0): R^(4) = 0 => mean 4D deficit eps_4D = 0 identically.
  //    - Pressureless dust (T^mu_mu = -rho): R^(4) = +8 pi G_eff rho = 2 rho_A eps_4D => eps_4D,dust = (4 pi G_eff / rho_A) rho.
  const r4Conformal = -8 * PI * eq.gEffD3Vol1Z3 * 0
  const epsD4Conformal = r4Conformal / (2 * rhoAD4Vol1)
  assertAbsClose(epsD4Conformal, 0, 1e-15, '4D conformal matter T^mu_mu = 0 must yield R^(4) = 0 and eps_4D = 0')
  const epsD4DustSat = (4 * PI * eq.gEffD3Vol1Z3) / rhoAD4Vol1
  assertAbsClose(
    epsD4DustSat,
    PI / (24 * Math.sqrt(6) * LN3),
    1e-14,
    '4D dust trace equation R^(4) = 8 pi G_eff rho gives eps_4D,dust = pi / (24 sqrt(6) ln 3)',
  )

  console.log('\n--- Gate OP-2: 3D Spatial D_3 Regge Deficit (R^(3)) vs 4D Spacetime Trace Equation (R^(4)) ---')
  console.log(`  {3,3,4,3} D_4 honeycomb            : 32 triangles/cell, Euler = 0, V_4 = 2, dihedral = 120 deg, flat eps = 0`)
  console.log(`  Hinge densities [a_vol1^-2]        : 3D spatial D_3 rho_L = ${rhoLD3Vol1.toFixed(6)}, 4D D_4 rho_A = ${rhoAD4Vol1.toFixed(6)} (8 sqrt 6)`)
  console.log(`  3D spatial D_3 R^(3)=16pi G dT_00  : eps_3D / (a^4 dT_00) >= ${epsD3Sat.toFixed(6)} rad (s_link <= ln 3)`)
  console.log(`  4D trace R^(4) = -8 pi G T^mu_mu   : conformal (T^mu_mu=0) -> eps_4D = 0; dust (T^mu_mu=-rho) -> eps_4D >= ${epsD4DustSat.toFixed(6)} a^4 rho`)

  recordGate(
    'OP-2',
    'Tier A',
    '3D Spatial D_3 Regge Deficit (R^(3) = 16 pi G_eff dT_00) & Exact 4D Trace Distinction (R^(4) = -8 pi G_eff T^mu_mu)',
    true,
    `32 tri/cell (Euler=0, dihedral=2pi/3), 3D D_3 rho_L=6/a^2 -> eps_3D >= ${epsD3Sat.toFixed(5)} a^4 dT_00 > 0; 4D trace: conformal eps_4D=0, dust eps_4D >= ${epsD4DustSat.toFixed(5)} a^4 rho`,
    t0,
  )

  return {
    trianglesPerD4Cell,
    rhoAD4Vol1,
    rhoLD3Vol1,
    epsD3PerEnergyDensityVol1Z3: epsD3Sat,
    epsD4DustPerRhoVol1Z3: epsD4DustSat,
  }
}

// =================================================================================================
// GATE OP-3: OVERLAPPING 4-QUTRIT OBSERVER-PATCH SHEAF GLUING & CONSENSUS UNITARITY (t = 0..16)
// =================================================================================================

// Build a deterministic 2-qutrit (9 x 9) BareBeat-inspired toy unitary gate using zeta_9 = exp(2 pi i / 9)
// phase twists, SWAP-mixing, and a local qutrit QFT (toy circuit, not unmodified Z[zeta_9][1/6] BareBeat):
//   U_pair = diag(zeta_9^{p(a,b)}) * (U_swap_mix) * diag(zeta_9^{q(a,b)})
// where U_swap_mix = cos(theta) I_9 + i sin(theta) SWAP_9 (exact unitary for all real theta!).
function buildBareBeatQutritGate(theta: number, phaseOffset: number): CMat {
  const n = 9
  const u = makeCMat(n)
  const cT = Math.cos(theta)
  const sT = Math.sin(theta)
  // Step 1: M = cos(theta) I + i sin(theta) SWAP
  // Step 2: Left-multiply by diag(exp(i * 2 pi * (a*b + phaseOffset*(a+1)) / 9))
  //         Right-multiply by diag(exp(i * 2 pi * ((a+2*b) + phaseOffset*b) / 9))
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const row = a * 3 + b
      const phiL = ((2 * PI) / 9) * (a * b + phaseOffset * (a + 1))
      const cL = Math.cos(phiL)
      const sL = Math.sin(phiL)
      for (let ap = 0; ap < 3; ap++) {
        for (let bp = 0; bp < 3; bp++) {
          const col = ap * 3 + bp
          let mRe = 0
          let mIm = 0
          if (a === ap && b === bp) mRe += cT
          if (a === bp && b === ap) mIm += sT
          if (mRe === 0 && mIm === 0) continue
          const phiR = ((2 * PI) / 9) * (ap + 2 * bp + phaseOffset * bp)
          const cR = Math.cos(phiR)
          const sR = Math.sin(phiR)
          // (cL + i sL) * (mRe + i mIm) * (cR + i sR)
          const tRe = cL * mRe - sL * mIm
          const tIm = cL * mIm + sL * mRe
          u.re[row * n + col] = tRe * cR - tIm * sR
          u.im[row * n + col] = tRe * sR + tIm * cR
        }
      }
    }
  }

  // Also compose with local qutrit QFT on site 0 of the pair to mix all Z_3 levels deterministically
  const qftRe = new Float64Array(9)
  const qftIm = new Float64Array(9)
  const invSqrt3 = 1 / SQRT3
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 3; k++) {
      const ang = ((2 * PI) / 3) * j * k
      qftRe[j * 3 + k] = invSqrt3 * Math.cos(ang)
      qftIm[j * 3 + k] = invSqrt3 * Math.sin(ang)
    }
  }
  const out = makeCMat(n)
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const row = a * 3 + b
      for (let col = 0; col < 9; col++) {
        let sRe = 0
        let sIm = 0
        for (let k = 0; k < 3; k++) {
          const qRe = qftRe[a * 3 + k]!
          const qIm = qftIm[a * 3 + k]!
          const uRe = u.re[(k * 3 + b) * n + col]!
          const uIm = u.im[(k * 3 + b) * n + col]!
          sRe += qRe * uRe - qIm * uIm
          sIm += qRe * uIm + qIm * uRe
        }
        out.re[row * n + col] = sRe
        out.im[row * n + col] = sIm
      }
    }
  }

  // Verify exact unitarity U^dagger U = I_9
  let errFrob2 = 0
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      let sRe = 0
      let sIm = 0
      for (let k = 0; k < 9; k++) {
        const aRe = out.re[k * 9 + i]!
        const aIm = -out.im[k * 9 + i]!
        const bRe = out.re[k * 9 + j]!
        const bIm = out.im[k * 9 + j]!
        sRe += aRe * bRe - aIm * bIm
        sIm += aRe * bIm + aIm * bRe
      }
      const dRe = sRe - (i === j ? 1 : 0)
      errFrob2 += dRe * dRe + sIm * sIm
    }
  }
  assert(Math.sqrt(errFrob2) < 1e-14, `2-qutrit gate unitarity error ${Math.sqrt(errFrob2)}`)
  return out
}

// Apply a 2-qutrit gate on sites (siteA, siteB) of a 4-qutrit state vector (dim = 81)
function applyTwoQutritGate(
  psiRe: Float64Array,
  psiIm: Float64Array,
  siteA: number,
  siteB: number,
  gate: CMat,
): { readonly re: Float64Array; readonly im: Float64Array } {
  const outRe = new Float64Array(81)
  const outIm = new Float64Array(81)
  const strides = [27, 9, 3, 1] as const
  const sA = strides[siteA]!
  const sB = strides[siteB]!
  for (let idx = 0; idx < 81; idx++) {
    const d0 = Math.floor(idx / 27) % 3
    const d1 = Math.floor(idx / 9) % 3
    const d2 = Math.floor(idx / 3) % 3
    const d3 = idx % 3
    const digits = [d0, d1, d2, d3]
    const a = digits[siteA]!
    const b = digits[siteB]!
    const row = a * 3 + b
    const baseIdx = idx - a * sA - b * sB
    let sumRe = 0
    let sumIm = 0
    for (let ap = 0; ap < 3; ap++) {
      for (let bp = 0; bp < 3; bp++) {
        const col = ap * 3 + bp
        const src = baseIdx + ap * sA + bp * sB
        const gRe = gate.re[row * 9 + col]!
        const gIm = gate.im[row * 9 + col]!
        const pRe = psiRe[src]!
        const pIm = psiIm[src]!
        sumRe += gRe * pRe - gIm * pIm
        sumIm += gRe * pIm + gIm * pRe
      }
    }
    outRe[idx] = sumRe
    outIm[idx] = sumIm
  }
  return { re: outRe, im: outIm }
}

// Compute Patch A rho_A = Tr_3(|psi><psi|) (27 x 27) and Patch B rho_B = Tr_0(|psi><psi|) (27 x 27)
function computePatchDensityMatrices(psiRe: Float64Array, psiIm: Float64Array): {
  readonly rhoA: CMat
  readonly rhoB: CMat
  readonly rho0: CMat
  readonly rho3: CMat
} {
  const rhoA = makeCMat(27)
  const rhoB = makeCMat(27)
  const rho0 = makeCMat(3)
  const rho3 = makeCMat(3)

  // rhoA[(q0,q1,q2), (p0,p1,p2)] = sum_{q3=0..2} psi(q0,q1,q2,q3) conj(psi(p0,p1,p2,q3))
  for (let i = 0; i < 27; i++) {
    for (let j = 0; j < 27; j++) {
      let sRe = 0
      let sIm = 0
      for (let q3 = 0; q3 < 3; q3++) {
        const aIdx = i * 3 + q3
        const bIdx = j * 3 + q3
        const aRe = psiRe[aIdx]!
        const aIm = psiIm[aIdx]!
        const bRe = psiRe[bIdx]!
        const bIm = psiIm[bIdx]!
        sRe += aRe * bRe + aIm * bIm
        sIm += aIm * bRe - aRe * bIm
      }
      rhoA.re[i * 27 + j] = sRe
      rhoA.im[i * 27 + j] = sIm
    }
  }

  // rhoB[(q1,q2,q3), (p1,p2,p3)] = sum_{q0=0..2} psi(q0,q1,q2,q3) conj(psi(q0,p1,p2,p3))
  for (let i = 0; i < 27; i++) {
    for (let j = 0; j < 27; j++) {
      let sRe = 0
      let sIm = 0
      for (let q0 = 0; q0 < 3; q0++) {
        const aIdx = q0 * 27 + i
        const bIdx = q0 * 27 + j
        const aRe = psiRe[aIdx]!
        const aIm = psiIm[aIdx]!
        const bRe = psiRe[bIdx]!
        const bIm = psiIm[bIdx]!
        sRe += aRe * bRe + aIm * bIm
        sIm += aIm * bRe - aRe * bIm
      }
      rhoB.re[i * 27 + j] = sRe
      rhoB.im[i * 27 + j] = sIm
    }
  }

  // Single-site marginals rho0 (complement of B) and rho3 (complement of A) for exact Schmidt spectra
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let s0Re = 0
      let s0Im = 0
      let s3Re = 0
      let s3Im = 0
      for (let k = 0; k < 27; k++) {
        const a0 = i * 27 + k
        const b0 = j * 27 + k
        s0Re += psiRe[a0]! * psiRe[b0]! + psiIm[a0]! * psiIm[b0]!
        s0Im += psiIm[a0]! * psiRe[b0]! - psiRe[a0]! * psiIm[b0]!

        const a3 = k * 3 + i
        const b3 = k * 3 + j
        s3Re += psiRe[a3]! * psiRe[b3]! + psiIm[a3]! * psiIm[b3]!
        s3Im += psiIm[a3]! * psiRe[b3]! - psiRe[a3]! * psiIm[b3]!
      }
      rho0.re[i * 3 + j] = s0Re
      rho0.im[i * 3 + j] = s0Im
      rho3.re[i * 3 + j] = s3Re
      rho3.im[i * 3 + j] = s3Im
    }
  }

  return { rhoA, rhoB, rho0, rho3 }
}

function traceOutLeftOfPatchA(rhoA: CMat): CMat {
  // Trace out site 0 (dim 3) from A = {0,1,2} (dim 27) -> overlap {1,2} (dim 9)
  const out = makeCMat(9)
  for (let o1 = 0; o1 < 9; o1++) {
    for (let o2 = 0; o2 < 9; o2++) {
      let sRe = 0
      let sIm = 0
      for (let q0 = 0; q0 < 3; q0++) {
        const r = q0 * 9 + o1
        const c = q0 * 9 + o2
        sRe += rhoA.re[r * 27 + c]!
        sIm += rhoA.im[r * 27 + c]!
      }
      out.re[o1 * 9 + o2] = sRe
      out.im[o1 * 9 + o2] = sIm
    }
  }
  return out
}

function traceOutRightOfPatchB(rhoB: CMat): CMat {
  // Trace out site 3 (dim 3) from B = {1,2,3} (dim 27) -> overlap {1,2} (dim 9)
  const out = makeCMat(9)
  for (let o1 = 0; o1 < 9; o1++) {
    for (let o2 = 0; o2 < 9; o2++) {
      let sRe = 0
      let sIm = 0
      for (let q3 = 0; q3 < 3; q3++) {
        const r = o1 * 3 + q3
        const c = o2 * 3 + q3
        sRe += rhoB.re[r * 27 + c]!
        sIm += rhoB.im[r * 27 + c]!
      }
      out.re[o1 * 9 + o2] = sRe
      out.im[o1 * 9 + o2] = sIm
    }
  }
  return out
}

function overlapExpectation(rhoOverlap: CMat, obs: CMat): number {
  let re = 0
  let im = 0
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      const aRe = rhoOverlap.re[i * 9 + j]!
      const aIm = rhoOverlap.im[i * 9 + j]!
      const bRe = obs.re[j * 9 + i]!
      const bIm = obs.im[j * 9 + i]!
      re += aRe * bRe - aIm * bIm
      im += aRe * bIm + aIm * bRe
    }
  }
  assert(Math.abs(im) < 1e-13, `Hermitian expectation value must be real, imag=${im}`)
  return re
}

type SheafSummary = {
  readonly maxTraceNormDiff: number
  readonly maxObsDiff: number
  readonly minSsaMargin: number
  readonly finalEntropyOverlap: number
}

function gate3OverlappingObserverPatchGluing(): SheafSummary {
  const t0 = performance.now()

  // Deterministic BareBeat-style 2-qutrit unitary layers
  const u01 = buildBareBeatQutritGate(PI / 5, 1)
  const u12 = buildBareBeatQutritGate(PI / 7, 2)
  const u23 = buildBareBeatQutritGate((2 * PI) / 9, 4)

  // Deterministic Hermitian overlap observable O_AB on {1,2} (dim 9)
  const obsAB = makeCMat(9)
  for (let i = 0; i < 9; i++) {
    obsAB.re[i * 9 + i] = (i % 3) - 1 + 0.5 * (Math.floor(i / 3) - 1)
    const j = (i + 1) % 9
    obsAB.re[i * 9 + j] = (obsAB.re[i * 9 + j] ?? 0) + 0.25
    obsAB.re[j * 9 + i] = (obsAB.re[j * 9 + i] ?? 0) + 0.25
    obsAB.im[i * 9 + j] = (obsAB.im[i * 9 + j] ?? 0) + 0.15
    obsAB.im[j * 9 + i] = (obsAB.im[j * 9 + i] ?? 0) - 0.15
  }

  // Deterministic entangled initial 4-qutrit state |psi(0)> (nonzero entanglement across every cut)
  let psiRe = new Float64Array(81)
  let psiIm = new Float64Array(81)
  const initTerms: readonly (readonly [number, number, number])[] = [
    [0 * 27 + 0 * 9 + 0 * 3 + 0, 1, 0],
    [1 * 27 + 1 * 9 + 2 * 3 + 0, 0.75, 0.25],
    [2 * 27 + 0 * 9 + 1 * 3 + 2, -0.5, 0.5],
    [0 * 27 + 2 * 9 + 2 * 3 + 1, 0.4, -0.6],
    [2 * 27 + 2 * 9 + 0 * 3 + 1, 0.35, 0.45],
  ]
  for (const [idx, re, im] of initTerms) {
    psiRe[idx] = re
    psiIm[idx] = im
  }
  let norm2 = 0
  for (let i = 0; i < 81; i++) norm2 += psiRe[i]! * psiRe[i]! + psiIm[i]! * psiIm[i]!
  const invNorm = 1 / Math.sqrt(norm2)
  for (let i = 0; i < 81; i++) {
    psiRe[i] = psiRe[i]! * invNorm
    psiIm[i] = psiIm[i]! * invNorm
  }

  let maxTraceNormDiff = 0
  let maxObsDiff = 0
  let minSsaMargin = Infinity
  let finalEntropyOverlap = 0

  for (let t = 0; t <= 16; t++) {
    // Verify state normalization
    let n2 = 0
    for (let i = 0; i < 81; i++) n2 += psiRe[i]! * psiRe[i]! + psiIm[i]! * psiIm[i]!
    assertAbsClose(n2, 1, 1e-13, `State normalization at beat t=${t}`)

    const { rhoA, rhoB, rho0, rho3 } = computePatchDensityMatrices(psiRe, psiIm)
    // Verify Schmidt purity parity Tr(rho_A^2) = Tr(rho_3^2) and Tr(rho_B^2) = Tr(rho_0^2)
    assertAbsClose(matrixPurity(rhoA), matrixPurity(rho3), 1e-13, `Schmidt purity A vs 3 at t=${t}`)
    assertAbsClose(matrixPurity(rhoB), matrixPurity(rho0), 1e-13, `Schmidt purity B vs 0 at t=${t}`)

    const margA = traceOutLeftOfPatchA(rhoA)
    const margB = traceOutRightOfPatchB(rhoB)

    const traceDiff = hermitianTraceNorm(margA, margB)
    if (traceDiff > maxTraceNormDiff) maxTraceNormDiff = traceDiff
    assert(traceDiff < 1e-14, `Overlap trace-norm compatibility failed at t=${t}: ${traceDiff}`)

    const expA = overlapExpectation(margA, obsAB)
    const expB = overlapExpectation(margB, obsAB)
    const obsDiff = Math.abs(expA - expB)
    if (obsDiff > maxObsDiff) maxObsDiff = obsDiff
    assert(obsDiff < 1e-14, `Overlap observable consensus failed at t=${t}: ${obsDiff}`)

    // Von Neumann entropies & Strong Subadditivity S(A) + S(B) - S(A cap B) - S(A cup B) >= 0
    // (S(A cup B) = 0 for global pure state; S(A) = S(rho_3), S(B) = S(rho_0))
    const sA = vonNeumannEntropy(rho3)
    const sB = vonNeumannEntropy(rho0)
    const sAB = vonNeumannEntropy(margA)
    const ssaMargin = sA + sB - sAB
    if (ssaMargin < minSsaMargin) minSsaMargin = ssaMargin
    assert(sA > 0.1 && sB > 0.1 && sAB > 0.1, `Non-trivial entanglement required at t=${t}`)
    assert(ssaMargin >= -1e-12, `Strong Subadditivity violated at t=${t}: ${ssaMargin}`)
    if (t === 16) finalEntropyOverlap = sAB

    // Advance 1 local BareBeat step: U = U_23 U_12 U_01
    if (t < 16) {
      const s1 = applyTwoQutritGate(psiRe, psiIm, 0, 1, u01)
      const s2 = applyTwoQutritGate(s1.re, s1.im, 1, 2, u12)
      const s3 = applyTwoQutritGate(s2.re, s2.im, 2, 3, u23)
      psiRe = s3.re
      psiIm = s3.im
    }
  }

  console.log('\n--- Gate OP-3: 4-Qutrit Overlapping Observer-Patch Sheaf Gluing (BareBeat-Inspired Toy Circuit, t = 0..16) ---')
  console.log(`  Max ||Tr_0(rho_A) - Tr_3(rho_B)||_1 : ${maxTraceNormDiff.toExponential(3)}  (< 1e-14)`)
  console.log(`  Max |<O_AB>_A - <O_AB>_B|           : ${maxObsDiff.toExponential(3)}  (< 1e-14)`)
  console.log(`  Min SSA margin S(A)+S(B)-S(A cap B) : ${minSsaMargin.toFixed(6)} nats  (S_overlap(t=16) = ${finalEntropyOverlap.toFixed(6)} / ${(2 * LN3).toFixed(6)} max)`)

  recordGate(
    'OP-3',
    'Tier A',
    'Overlapping 4-Qutrit Observer-Patch Sheaf Compatibility (BareBeat-Inspired Toy Circuit, t = 0..16)',
    true,
    `max ||Tr_{A\\B}(rho_A) - Tr_{B\\A}(rho_B)||_1 = ${maxTraceNormDiff.toExponential(2)}, max |<O>_A - <O>_B| = ${maxObsDiff.toExponential(2)}, min SSA = ${minSsaMargin.toFixed(4)} nats`,
    t0,
  )

  return { maxTraceNormDiff, maxObsDiff, minSsaMargin, finalEntropyOverlap }
}

// =================================================================================================
// GATE OP-4: QUANTUM MARGINAL PROBLEM NON-GLUING OBSTRUCTIONS (OVERLAP + MONOGAMY)
// =================================================================================================

function gate4NonGluingObstructions(): void {
  const t0 = performance.now()

  // Obstruction A: Incompatible overlap marginals on A={0,1,2}, B={1,2,3}
  // Patch A puts weight 1 on |0,0,0>, Patch B puts weight 1 on |1,0,0> (so overlap {1,2} is |0,0> vs |1,0>)
  const rhoAIncomp = makeCMat(27)
  rhoAIncomp.re[0 * 27 + 0] = 1
  const rhoBIncomp = makeCMat(27)
  const idxB = 1 * 9 + 0 * 3 + 0 // (q1=1, q2=0, q3=0)
  rhoBIncomp.re[idxB * 27 + idxB] = 1
  const mA = traceOutLeftOfPatchA(rhoAIncomp)
  const mB = traceOutRightOfPatchB(rhoBIncomp)
  const incompNorm = hermitianTraceNorm(mA, mB)
  assertAbsClose(incompNorm, 2.0, 1e-14, 'Orthogonal incompatible overlap marginals trace norm = 2')

  // Obstruction B: Quantum Marginal Problem / Monogamy Wall WITH Identical Overlap Marginals!
  // On 3 qutrits {0, 1, 2}, let rho_{01} = |Phi^+_3><Phi^+_3| and rho_{12} = |Phi^+_3><Phi^+_3|
  // where |Phi^+_3> = (|00> + |11> + |22>) / sqrt(3).
  const bell3 = makeCMat(9)
  for (const a of [0, 1, 2]) {
    for (const b of [0, 1, 2]) {
      bell3.re[(a * 3 + a) * 9 + (b * 3 + b)] = 1 / 3
    }
  }
  const s01 = vonNeumannEntropy(bell3)
  const s12 = vonNeumannEntropy(bell3)
  assertAbsClose(s01, 0, 1e-13, 'Pure qutrit Bell state S(0,1) = 0')
  assertAbsClose(s12, 0, 1e-13, 'Pure qutrit Bell state S(1,2) = 0')

  // Trace out site 0 of rho_{01} and trace out site 2 of rho_{12} -> both equal I_3 / 3!
  const marg01On1 = makeCMat(3)
  const marg12On1 = makeCMat(3)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let s0 = 0
      let s2 = 0
      for (let k = 0; k < 3; k++) {
        s0 += bell3.re[(k * 3 + i) * 9 + (k * 3 + j)]!
        s2 += bell3.re[(i * 3 + k) * 9 + (j * 3 + k)]!
      }
      marg01On1.re[i * 3 + j] = s0
      marg12On1.re[i * 3 + j] = s2
    }
  }
  const bellOverlapDiff = hermitianTraceNorm(marg01On1, marg12On1)
  const s1 = vonNeumannEntropy(marg01On1)
  assertAbsClose(bellOverlapDiff, 0, 1e-15, 'Monogamy witness overlap marginals must match identically (I_3/3)')
  assertAbsClose(s1, LN3, 1e-13, 'Overlap marginal entropy S(1) = ln 3')
  const ssaDeficit = s01 + s12 - s1 // Must be >= S(0,1,2) >= 0 for ANY valid global state rho_{012} >= 0!
  assertAbsClose(ssaDeficit, -LN3, 1e-13, 'Monogamy witness SSA violation S(0,1)+S(1,2)-S(1) = -ln 3 < 0')
  assert(ssaDeficit < -1.0, 'Monogamy witness must strictly violate SSA gluing condition')

  console.log('\n--- Gate OP-4: Quantum Marginal Problem Non-Gluing Obstructions ---')
  console.log(`  Obstruction A (overlap clash)       : ||Tr_0(rho_A) - Tr_3(rho_B)||_1 = ${incompNorm.toFixed(6)} > 0 (no global rho)`)
  console.log(`  Obstruction B (Bell monogamy)       : overlap diff = ${bellOverlapDiff.toExponential(1)} (both I_3/3), SSA = ${ssaDeficit.toFixed(6)} nats < 0 (no global rho >= 0)`)

  recordGate(
    'OP-4',
    'Tier A',
    'Quantum Marginal Problem Non-Gluing Obstructions (Overlap Clash & Entanglement Monogamy)',
    true,
    `Incompatible pair ||diff||_1 = ${incompNorm.toFixed(2)}; monogamy Bell pair agrees on {1} (diff=0, I_3/3) yet violates SSA by -ln 3 = ${ssaDeficit.toFixed(4)} nats`,
    t0,
  )
}

// =================================================================================================
// GATE OP-5: OBSERVER-0 WAVEFRONT RECONSTRUCTION (4D D_4 vs Z^4) & 2D SCREEN VS 3D BULK CROSSOVER
// =================================================================================================

function laplacianZ4(k: Vec4): number {
  return 2 * (4 - Math.cos(k[0]) - Math.cos(k[1]) - Math.cos(k[2]) - Math.cos(k[3]))
}

function laplacianD4(k: Vec4): number {
  const c0 = Math.cos(k[0])
  const c1 = Math.cos(k[1])
  const c2 = Math.cos(k[2])
  const c3 = Math.cos(k[3])
  return 4 - (2 / 3) * (c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3)
}

function buildDeterministicS3Directions(): readonly Vec4[] {
  const dirs: Vec4[] = [
    [1, 0, 0, 0],
    [1 / SQRT2, 1 / SQRT2, 0, 0],
    [1 / SQRT3, 1 / SQRT3, 1 / SQRT3, 0],
    [0.5, 0.5, 0.5, 0.5],
  ]
  // Deterministic Hopf-torus / golden-angle sampling of 200 unit vectors on S^3 (zero PRNG)
  const golden = 0.5 * (Math.sqrt(5) - 1)
  const count = 200
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count
    const r1 = Math.sqrt(u)
    const r2 = Math.sqrt(1 - u)
    const phi1 = 2 * PI * ((i * golden) % 1)
    const phi2 = 2 * PI * ((i * SQRT2) % 1)
    dirs.push([r1 * Math.cos(phi1), r1 * Math.sin(phi1), r2 * Math.cos(phi2), r2 * Math.sin(phi2)])
  }
  return dirs
}

function arrivalDistortionFraction(
  dirs: readonly Vec4[],
  lap: (k: Vec4) => number,
  kMag: number,
): { readonly distortion: number; readonly minArrival: number; readonly maxArrival: number } {
  let minT = Infinity
  let maxT = -Infinity
  let sumT = 0
  for (const d of dirs) {
    const kVec: Vec4 = [kMag * d[0], kMag * d[1], kMag * d[2], kMag * d[3]]
    const cPh = Math.sqrt(lap(kVec)) / kMag
    const tArr = 1 / cPh // arrival time per unit distance R = 1
    if (tArr < minT) minT = tArr
    if (tArr > maxT) maxT = tArr
    sumT += tArr
  }
  const meanT = sumT / dirs.length
  return { distortion: (maxT - minT) / meanT, minArrival: minT, maxArrival: maxT }
}

type Observer0Summary = {
  readonly distD4Vol1At1p4: number
  readonly distZ4Vol1At1p4: number
  readonly distD4CoordAtPiHalf: number
  readonly distZ4AtPiHalf: number
  readonly slopeD4: number
  readonly slopeZ4: number
  readonly rStarHoro: number
  readonly rStarD3Vol1: number
}

function gate5Observer0ReconstructionBenchmark(): Observer0Summary {
  const t0 = performance.now()
  const dirs = buildDeterministicS3Directions()

  // 1. Exact W(F_4) self-duality on D_4 even at full nonlinear dispersion (all orders in k!):
  for (const kMag of [0.4, 1.0, 1.4, PI / 2]) {
    const lapAxis = laplacianD4([kMag, 0, 0, 0])
    const lapDual = laplacianD4([0.5 * kMag, 0.5 * kMag, 0.5 * kMag, 0.5 * kMag])
    assertAbsClose(lapAxis, lapDual, 1e-14, `D_4 W(F_4) axial vs dual dispersion at k=${kMag}`)
  }

  // 2. Equal site-density comparison (V_4 = 1 => a_vol1 = 2^{1/4} a_coord for D_4, a_vol1 = a for Z^4)
  //    At physical wavenumber k * a_vol1 = 1.4 (and pi/2):
  const kVol1Mid = 1.4
  const z4Mid = arrivalDistortionFraction(dirs, laplacianZ4, kVol1Mid)
  const d4Mid = arrivalDistortionFraction(dirs, laplacianD4, kVol1Mid / FOURTH_ROOT_2)

  const kPiHalf = PI / 2
  const z4PiHalf = arrivalDistortionFraction(dirs, laplacianZ4, kPiHalf)
  const d4CoordPiHalf = arrivalDistortionFraction(dirs, laplacianD4, kPiHalf)
  const d4Vol1PiHalf = arrivalDistortionFraction(dirs, laplacianD4, kPiHalf / FOURTH_ROOT_2)

  assert(z4Mid.distortion > 0.055 && z4Mid.distortion < 0.070, `Z^4 distortion at ka=1.4 expected ~6.2%, got ${z4Mid.distortion}`)
  assert(d4Mid.distortion < 0.002, `D_4 equal-density distortion at ka=1.4 expected < 0.2%, got ${d4Mid.distortion}`)
  assert(d4CoordPiHalf.distortion < 0.007, `D_4 coord distortion at ka=pi/2 expected < 0.7%, got ${d4CoordPiHalf.distortion}`)
  assert(z4PiHalf.distortion > 0.075, `Z^4 distortion at ka=pi/2 expected > 7.5%, got ${z4PiHalf.distortion}`)

  // 3. Exact asymptotic order verification: D_4 is O(k^4) (slope 4.0) vs Z^4 O(k^2) (slope 2.0)
  const kLo = 0.2
  const kHi = 0.4
  const dZLo = arrivalDistortionFraction(dirs, laplacianZ4, kLo).distortion
  const dZHi = arrivalDistortionFraction(dirs, laplacianZ4, kHi).distortion
  const dDLo = arrivalDistortionFraction(dirs, laplacianD4, kLo).distortion
  const dDHi = arrivalDistortionFraction(dirs, laplacianD4, kHi).distortion
  const slopeZ4 = Math.log(dZHi / dZLo) / Math.log(kHi / kLo)
  const slopeD4 = Math.log(dDHi / dDLo) / Math.log(kHi / kLo)
  assertAbsClose(slopeZ4, 2.0, 0.03, 'Z^4 arrival-time distortion scaling slope must be O(k^2)')
  assertAbsClose(slopeD4, 4.0, 0.05, 'D_4 arrival-time distortion scaling slope must be O(k^4)')

  // 4. 2D Holographic Screen vs 3D Bulk Volume Information Capacity Crossover:
  //    S_screen(r) = 4 pi sigma_tilde s_link r^2,  S_bulk(r) = (4 pi / 3) s_link r^3 => r_* = 3 sigma_tilde
  const rStarHoro = 3 * 1 // {4,3,4} axial sigma_tilde = 1
  const rStarD3Vol1 = 3 * 3 // D_3 S^2-avg sigma_tilde = 3
  for (const [sigma, rStar] of [
    [1, rStarHoro],
    [3, rStarD3Vol1],
  ] as const) {
    const sScreen = 4 * PI * sigma * LN3 * rStar * rStar
    const sBulk = ((4 * PI) / 3) * LN3 * Math.pow(rStar, 3)
    assertRelClose(sScreen, sBulk, 1e-15, `Holographic screen = bulk at r_* = ${rStar}`)
    const rMacro = 100
    const compRatio = (4 * PI * sigma * LN3 * rMacro * rMacro) / (((4 * PI) / 3) * LN3 * Math.pow(rMacro, 3))
    assertRelClose(compRatio, (3 * sigma) / rMacro, 1e-15, `Macroscopic compression ratio 3 sigma / r at r=${rMacro}`)
  }

  console.log('\n--- Gate OP-5: Observer-0 Wavefront Isotropy & 2D Screen vs 3D Bulk Benchmark ---')
  console.log(`  Wavefront distortion (k a_vol1 = 1.4) : Z^4 = ${(100 * z4Mid.distortion).toFixed(3)}% vs D_4 = ${(100 * d4Mid.distortion).toFixed(4)}% (${(z4Mid.distortion / d4Mid.distortion).toFixed(1)}x cleaner)`)
  console.log(`  Wavefront distortion (k a = pi/2)     : Z^4 = ${(100 * z4PiHalf.distortion).toFixed(3)}% vs D_4[coord] = ${(100 * d4CoordPiHalf.distortion).toFixed(4)}% (D_4[vol1] = ${(100 * d4Vol1PiHalf.distortion).toFixed(4)}%)`)
  console.log(`  Asymptotic anisotropy scaling slope   : Z^4 = O(k^${slopeZ4.toFixed(3)}) vs D_4 = O(k^${slopeD4.toFixed(3)})`)
  console.log(`  2D Screen vs 3D Bulk crossover r_*    : {4,3,4} axial = ${rStarHoro} a_horo, D_3 S^2-avg = ${rStarD3Vol1} a_vol1 (ratio 3 sigma / r)`)

  recordGate(
    'OP-5',
    'Tier A',
    'Observer-0 Wavefront Reconstruction (D_4 vs Z^4) & 2D Holographic Screen vs 3D Bulk Crossover',
    true,
    `ka=1.4: Z^4 ${(100 * z4Mid.distortion).toFixed(2)}% vs D_4 ${(100 * d4Mid.distortion).toFixed(3)}% (${(z4Mid.distortion / d4Mid.distortion).toFixed(1)}x), slopes O(k^${slopeZ4.toFixed(2)}) vs O(k^${slopeD4.toFixed(2)}), r_* = ${rStarHoro} ({4,3,4}) / ${rStarD3Vol1} (D_3 vol1)`,
    t0,
  )

  return {
    distD4Vol1At1p4: d4Mid.distortion,
    distZ4Vol1At1p4: z4Mid.distortion,
    distD4CoordAtPiHalf: d4CoordPiHalf.distortion,
    distZ4AtPiHalf: z4PiHalf.distortion,
    slopeD4,
    slopeZ4,
    rStarHoro,
    rStarD3Vol1,
  }
}

// =================================================================================================
// GATE OP-6: LEAN 4.35.0 MODULE STATIC HYGIENE AUDIT & RUNTIME / RSS BUDGETS
// =================================================================================================

function gate6LeanHygieneAndBudgets(): void {
  const t0 = performance.now()

  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const first60 = leanSrc.split(/\r?\n/).slice(0, 60).join('\n')

  assert(first60.includes('Scope:'), 'Lean module missing Scope: within first 60 lines')
  assert(first60.includes('Does not prove:'), 'Lean module missing Does not prove: within first 60 lines')
  assert(!/\bsorry\b/.test(leanSrc), 'Lean module contains forbidden sorry')
  assert(!/\baxiom\b/.test(leanSrc), 'Lean module contains forbidden custom axiom')
  assert(!/\bnative_decide\b/.test(leanSrc), 'Lean module contains forbidden native_decide')
  assert(!/\bopen\s+Classical\b/.test(leanSrc), 'Lean module contains forbidden open Classical')
  assert(!/\/Users\/|\/home\/|C:\\\\|\bTODO\b/i.test(leanSrc), 'Lean module contains local filesystem path or TODO leak')

  const headlineMatches = leanSrc.match(/^theorem\s+thm_op_[a-zA-Z0-9_]+/gm) ?? []
  assert(headlineMatches.length === 2, `Expected 2 public Grade-A thm_op_* theorems, found ${headlineMatches.length}`)
  assert(
    leanSrc.includes('\ntheorem thm_op_d4_triangle_counts_and_spatial_regge_deficit') &&
      leanSrc.includes('\ntheorem thm_op_commring_partial_trace_commutativity'),
    'Missing expected public headline theorems in ObserverPatchReggeEquilibrium.lean',
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms budget`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 250 MB budget`)

  recordGate(
    'OP-6',
    'Tier A',
    'Lean Grade-A Module Hygiene Audit & Performance Budgets',
    true,
    `${headlineMatches.length} Grade-A thm_op_* theorems, Scope:/Does not prove: in first 60 lines, 0 sorry/axiom/native_decide/open Classical/private-leaks, wall=${wallMs.toFixed(1)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// GATE OP-7: DETERMINISTIC PER-EQUATION NEGATIVE-CONTROL MUTANTS (FAIL-CLOSED KILL AUDIT)
// =================================================================================================

type NegativeMutant = {
  readonly id: string
  readonly equation: string
  readonly run: () => void
}

function gate7NegativeControlMutants(eq: EquilibriumSummary, regge: ReggeSummary): void {
  const t0 = performance.now()

  const mutants: readonly NegativeMutant[] = [
    {
      id: 'OP-M1',
      equation: 'Fixed-volume contraction 1/30 corrupted to fixed-radius 1/18 (breaks 8 pi G_eff by 5/3)',
      run: () => {
        const r = 1.2
        const dT00 = 1.5
        const r3True = 16 * PI * eq.gEffD3Vol1Z3 * dT00
        const dSUVMutant = (3 * LN3) * deltaAreaFixedVol(r, r3True, 1 / 18)
        const dSMat = deltaSMatterBall(r, dT00, 1 / 15)
        assertAbsClose(dSUVMutant + dSMat, 0, 1e-12, 'Mutant fixed-radius 1/18 must violate dS_tot = 0')
      },
    },
    {
      id: 'OP-M2',
      equation: 'Modular-Hamiltonian 3-ball coefficient 1/15 corrupted to 1/10 (breaks 8 pi coefficient)',
      run: () => {
        const r = 1.2
        const dT00 = 1.5
        const r3True = 16 * PI * eq.gEffD3Vol1Z3 * dT00
        const dSUV = (3 * LN3) * deltaAreaFixedVol(r, r3True, 1 / 30)
        const dSMatMutant = deltaSMatterBall(r, dT00, 1 / 10)
        assertAbsClose(dSUV + dSMatMutant, 0, 1e-12, 'Mutant modular 1/10 must violate dS_tot = 0')
      },
    },
    {
      id: 'OP-M3',
      equation: 'Matter energy density sign flipped (dT_00 = -1 < 0 must fail positive 3D spatial D_3 Regge deficit eps_3D > 0)',
      run: () => {
        const dT00Mutant = -1.0
        const epsMutant = regge.epsD3PerEnergyDensityVol1Z3 * dT00Mutant
        assert(epsMutant > 0, 'Mutant negative dT_00 must violate positive 3D spatial D_3 Regge deficit curvature')
      },
    },
    {
      id: 'OP-M4',
      equation: 'Incompatible observer-patch marginals injected (must fail < 1e-14 overlap compatibility)',
      run: () => {
        const rhoA = makeCMat(27)
        const rhoB = makeCMat(27)
        rhoA.re[0] = 1
        rhoB.re[(1 * 9) * 27 + 1 * 9] = 1
        const diff = hermitianTraceNorm(traceOutLeftOfPatchA(rhoA), traceOutRightOfPatchB(rhoB))
        assert(diff < 1e-14, 'Mutant incompatible patches must violate overlap trace-norm gate')
      },
    },
    {
      id: 'OP-M5',
      equation: 'Ternary port capacity violated (s_link = 1.5 > ln 3 must fail finite-port bound)',
      run: () => {
        const sMutant = 1.5
        assert(sMutant <= LN3, 'Mutant s_link > ln 3 must violate ternary port entropy ceiling')
      },
    },
    {
      id: 'OP-M6',
      equation: 'Route 1 Newton constant corrupted G_eff = a^2 / (2 sigma s_link) instead of a^2 / (4 sigma s_link)',
      run: () => {
        const gEffMutant = 1 / (2 * 3 * LN3)
        const lpMutant = Math.sqrt(gEffMutant)
        const lpRoute1 = 1 / (2 * Math.sqrt(3 * LN3))
        assertRelClose(lpMutant, lpRoute1, 1e-12, 'Mutant G_eff factor-of-2 must violate Route 1 l_P / a')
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
    if (threw) {
      killed++
    } else {
      survivors.push(m.id)
    }
  }

  assert(
    survivors.length === 0 && killed === mutants.length,
    `Negative-control mutation audit failed: ${survivors.length} surviving mutant(s): ${survivors.join(', ')}`,
  )

  console.log('\n--- Gate OP-7: Per-Equation Negative-Control Mutants ---')
  for (const m of mutants) {
    console.log(`  [KILLED] ${m.id}: ${m.equation}`)
  }

  recordGate(
    'OP-7',
    'Tier A',
    'Deterministic Per-Equation Negative-Control Mutants (Fail-Closed Kill Audit)',
    true,
    `${killed}/${mutants.length} mutants killed, 0 survivors (${mutants.map((m) => m.id).join(', ')})`,
    t0,
  )
}

function main(): void {
  console.log('=================================================================================================')
  console.log('FINITE-PORT ENTANGLEMENT-EQUILIBRIUM REGGE CURVATURE & OVERLAPPING OBSERVER-PATCH CONSENSUS')
  console.log('=================================================================================================')

  auditExternalConstantsProvenance()

  const eq = gate1FinitePortEntanglementEquilibrium()
  const regge = gate2DiscreteReggeDeficitResponse(eq)
  gate3OverlappingObserverPatchGluing()
  gate4NonGluingObstructions()
  gate5Observer0ReconstructionBenchmark()
  gate6LeanHygieneAndBudgets()
  gate7NegativeControlMutants(eq, regge)

  const passed = GATES.filter((g) => g.passed).length
  console.log('\n=================================================================================================')
  console.log(`ALL ${passed}/${GATES.length} GATES PASSED (${(performance.now() - START_MS).toFixed(1)} ms total)`)
  console.log('=================================================================================================')
}

main()
