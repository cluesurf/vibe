// =================================================================================================
// TWO-STEP PATI-SALAM GLOBAL BASIN CLOSURE LAB
// =================================================================================================
//
// Strictly deterministic (zero PRNGs), zero external npm dependencies, strict TypeScript.
//
//   Part 1: Strict Certification of All 16 Zero-Parameter Locked Global Minkowski Vacua
//           W = S (a + b u + c u^2) / eta^6 across {1610, 133, 398, 122, 145, 265, 146, 157} (CP+/-).
//   Part 2: Exact Two-Step SM -> G_PS -> Spin(10) Matrix Yukawa RG Across Discrete Radial Shells
//           Delta_D in {15, 16, 17} -> M_PS in {5.105e11, 1.95e11, 7.448e10 GeV} (Mode A & Mode B),
//           cross-checked bit-for-bit against computeTwoStepPatiSalamTargets() at Delta_D = 16.
//   Part 3: True Global Multi-Start Scan (delta_PS = 0, strict O(1) [0.25, 4.0], Z[zeta_12] subset
//           Z[zeta_72] discrete phases only, linear U(1)_X (5,2,8) & (5,3,7), s_d multi-branch
//           {+-0.05, +-0.08, +-0.12, +-0.18, +-0.28}) on Mode A & Mode B, plus 120(15,2,2) and
//           full 120(1+15) comparisons.
//   Part 4: Simultaneous Naturalness (Delta_BG(m_u/m_c) < 50 and Delta_BG(excl. u/c) < 50) Polish
//           and Exact Pareto Frontier Mapping (chi^2 vs Delta_BG) on Top Mode A and Mode B Basins.
//   Part 5: Discrete M_PS Shell Sensitivity (Delta_D = 15, 16, 17) on Both Mode A and Mode B Winners.
// =================================================================================================

import {
  FLAVOR_ANCHORS,
  GOLDEN_WARP_Q,
  GOLDEN_WARP_STEP_W,
  IMAGINARY_I,
  OMEGA_C,
  ONE_C,
  ZERO_C,
  absC,
  addC,
  addComplexScaledMat3,
  addMat3,
  addScaledMat3,
  applyKahlerAndGoldenWarp,
  buildUnified16AntisymmetricMatrix,
  buildUnified16SymmetricMatrix,
  clampO1,
  complex,
  conjC,
  daggerMat3,
  divC,
  evaluateComplete2TForms,
  evaluateLeptonFromMajorana,
  evaluateModularBaseForms,
  evaluateQuarkObservables,
  invMat3,
  mulC,
  mulMat3,
  negC,
  nelderMead,
  normSqC,
  polarC,
  relativeDiffMat3,
  scaleC,
  scaleRealMat3,
  subC,
  svd3x3RightUnitary,
  traceMat3,
  transposeMat3,
  type Complete2TModularForms,
  type ComplexNumber,
  type LeptonObservables6,
  type Matrix3C,
  type QuarkObservables8,
  type RunningFlavorTargets,
} from './wall-breakers-17obs-spin10-and-warped-clockwork-lab.ts'
import { evaluateStabilizerPolyPotential } from './basin-lock-and-120h-spin10-closure-lab.ts'
import {
  GUT_SCALE_DELTA_D5_GEV,
  PATI_SALAM_SCALE_DELTA_D16_GEV,
  computeTwoStepPatiSalamTargets,
  type Higgs120ClosureMode,
  type TwoStepPsRgTargetsReport,
} from './two-step-ps-rg-u1x-orthoplex-and-q24-spinor-lab.ts'

export type { ComplexNumber, Higgs120ClosureMode, RunningFlavorTargets }

export const PATI_SALAM_SCALE_DELTA_D15_GEV = PATI_SALAM_SCALE_DELTA_D16_GEV * GOLDEN_WARP_Q
export const PATI_SALAM_SCALE_DELTA_D17_GEV = PATI_SALAM_SCALE_DELTA_D16_GEV * GOLDEN_WARP_STEP_W

const IDENTITY_MAT3: Matrix3C = [
  [ONE_C, ZERO_C, ZERO_C],
  [ZERO_C, ONE_C, ZERO_C],
  [ZERO_C, ZERO_C, ONE_C],
]

// =================================================================================================
// SECTION 0: DETERMINISTIC LINEAR SOLVER & BOX-CONSTRAINED LEVENBERG-MARQUARDT
// =================================================================================================

function solveLinearSystem(aIn: readonly (readonly number[])[], bIn: readonly number[]): number[] | null {
  const n = bIn.length
  const a: number[][] = aIn.map((row) => [...row])
  const b: number[] = [...bIn]
  for (let col = 0; col < n; col += 1) {
    let pivotRow = col
    let maxVal = Math.abs(a[col]![col]!)
    for (let r = col + 1; r < n; r += 1) {
      const v = Math.abs(a[r]![col]!)
      if (v > maxVal) {
        maxVal = v
        pivotRow = r
      }
    }
    if (maxVal < 1e-18 || !Number.isFinite(maxVal)) return null
    if (pivotRow !== col) {
      const tmpRow = a[col]!
      a[col] = a[pivotRow]!
      a[pivotRow] = tmpRow
      const tmpB = b[col]!
      b[col] = b[pivotRow]!
      b[pivotRow] = tmpB
    }
    const pivot = a[col]![col]!
    for (let r = col + 1; r < n; r += 1) {
      const factor = a[r]![col]! / pivot
      if (factor === 0) continue
      const rowR = a[r]!
      const rowC = a[col]!
      for (let c = col; c < n; c += 1) rowR[c] = rowR[c]! - factor * rowC[c]!
      b[r] = b[r]! - factor * b[col]!
    }
  }
  const x = new Array<number>(n).fill(0)
  for (let r = n - 1; r >= 0; r -= 1) {
    let sum = b[r]!
    const rowR = a[r]!
    for (let c = r + 1; c < n; c += 1) sum -= rowR[c]! * x[c]!
    x[r] = sum / rowR[r]!
    if (!Number.isFinite(x[r])) return null
  }
  return x
}

function levenbergMarquardt(
  x0: readonly number[],
  residualFn: (x: readonly number[]) => readonly number[] | null,
  projectFn: (x: readonly number[]) => number[],
  maxIterations: number,
  fdEps = 1e-5,
): { readonly x: number[]; readonly cost: number } {
  const n = x0.length
  let x = projectFn(x0)
  let r = residualFn(x)
  if (!r) return { x, cost: 1e12 }
  const sumSq = (vec: readonly number[]): number => {
    let s = 0
    for (let i = 0; i < vec.length; i += 1) s += vec[i]! * vec[i]!
    return s
  }
  let cost = sumSq(r)
  let lambda = 1e-2
  const m = r.length

  for (let iter = 0; iter < maxIterations; iter += 1) {
    const jac: number[][] = Array.from({ length: m }, () => new Array<number>(n).fill(0))
    let jacOk = true
    for (let j = 0; j < n; j += 1) {
      const h = fdEps * Math.max(Math.abs(x[j]!), 0.1)
      const xp = [...x]
      xp[j] = x[j]! + h
      const rp = residualFn(xp)
      if (!rp) {
        jacOk = false
        break
      }
      const invH = 1 / h
      for (let i = 0; i < m; i += 1) jac[i]![j] = (rp[i]! - r[i]!) * invH
    }
    if (!jacOk) break

    const jtj: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    const jtr = new Array<number>(n).fill(0)
    for (let i = 0; i < m; i += 1) {
      const rowI = jac[i]!
      const ri = r[i]!
      for (let j = 0; j < n; j += 1) {
        const jij = rowI[j]!
        jtr[j] = jtr[j]! + jij * ri
        const jtjRow = jtj[j]!
        for (let k = j; k < n; k += 1) jtjRow[k] = jtjRow[k]! + jij * rowI[k]!
      }
    }
    for (let j = 0; j < n; j += 1) {
      for (let k = 0; k < j; k += 1) jtj[j]![k] = jtj[k]![j]!
    }

    let accepted = false
    for (let trial = 0; trial < 6; trial += 1) {
      const aMat: number[][] = jtj.map((row, idx) => {
        const copy = [...row]
        copy[idx] = copy[idx]! + lambda * Math.max(copy[idx]!, 1e-4)
        return copy
      })
      const rhs = jtr.map((v) => -v)
      const delta = solveLinearSystem(aMat, rhs)
      if (!delta) {
        lambda *= 10
        continue
      }
      let maxRelStep = 0
      for (let j = 0; j < n; j += 1) {
        const rel = Math.abs(delta[j]!) / Math.max(Math.abs(x[j]!), 0.25)
        if (rel > maxRelStep) maxRelStep = rel
      }
      const stepScale = maxRelStep > 1.5 ? 1.5 / maxRelStep : 1.0
      const cand = projectFn(x.map((v, j) => v + stepScale * delta[j]!))
      const rCand = residualFn(cand)
      if (!rCand) {
        lambda *= 10
        continue
      }
      const cCand = sumSq(rCand)
      if (cCand < cost) {
        const improvement = cost - cCand
        x = cand
        r = rCand
        cost = cCand
        lambda = Math.max(1e-7, lambda * 0.35)
        accepted = true
        if (improvement < 1e-6 * Math.max(cost, 1)) return { x, cost }
        break
      }
      lambda = Math.min(1e7, lambda * 5)
    }
    if (!accepted) break
  }
  return { x, cost }
}

// =================================================================================================
// SECTION 1: CERTIFIED ZERO-PARAMETER LOCKED GLOBAL MINKOWSKI VACUA (16 VACUA ACROSS 8 FAMILIES)
// =================================================================================================

export interface CertifiedLockedVacuum {
  readonly id: string
  readonly familyKey: string
  readonly cpSign: '+' | '-'
  readonly coeffs: readonly [number, number, number]
  readonly formula: string
  readonly tau: ComplexNumber
  readonly uValue: ComplexNumber
  readonly potentialV: number
  readonly sl2zPotentialErr: number
  readonly hessianMinEig: number
  readonly domainMinOutsideBall: number
  readonly isStrictGlobalMin: boolean
}

function solveTauForRootU(
  coeffs: readonly [number, number, number],
  targetU: ComplexNumber,
  cpSign: '+' | '-',
): ComplexNumber {
  const seeds: readonly ComplexNumber[] =
    cpSign === '-'
      ? [
          complex(-0.47, 1.12),
          complex(-0.45, 1.18),
          complex(-0.34, 1.13),
          complex(-0.25, 1.25),
          complex(-0.40, 1.02),
          complex(-0.15, 1.40),
        ]
      : [
          complex(0.47, 1.12),
          complex(0.45, 1.18),
          complex(0.34, 1.13),
          complex(0.25, 1.25),
          complex(0.40, 1.02),
          complex(0.15, 1.40),
        ]
  for (const s of seeds) {
    let tau = s
    let ok = true
    for (let iter = 0; iter < 30; iter += 1) {
      if (!Number.isFinite(tau.real) || !Number.isFinite(tau.imaginary) || tau.imaginary < 0.72) {
        ok = false
        break
      }
      const mf = evaluateModularBaseForms(tau)
      const u = scaleC(mf.jFromEta, 1 / 1728)
      const diff = subC(u, targetU)
      if (absC(diff) < 1e-15) break
      const duDtau = mulC(complex(0, -2 * Math.PI), mulC(divC(mf.e6, mf.e4), u))
      if (absC(duDtau) < 1e-18) {
        ok = false
        break
      }
      const step = divC(diff, duDtau)
      const mag = absC(step)
      tau = subC(tau, mag > 0.12 ? scaleC(step, 0.12 / mag) : step)
    }
    if (!ok) continue
    for (let g = 0; g < 10; g += 1) {
      while (tau.real < -0.5) tau = complex(tau.real + 1, tau.imaginary)
      while (tau.real > 0.5) tau = complex(tau.real - 1, tau.imaginary)
      if (tau.real * tau.real + tau.imaginary * tau.imaginary < 1 - 1e-12) tau = divC(negC(ONE_C), tau)
      else break
    }
    const finalU = scaleC(evaluateModularBaseForms(tau).jFromEta, 1 / 1728)
    const signOk = cpSign === '-' ? tau.real <= 1e-8 : tau.real >= -1e-8
    if (signOk && absC(subC(finalU, targetU)) < 1e-11 && evaluateStabilizerPolyPotential(tau, coeffs) < 1e-22) {
      return tau
    }
  }
  throw new Error(`Failed to solve tau for coeffs=[${coeffs.join(',')}] (${cpSign})`)
}

export function certifyLockedVacuaCatalog(): readonly CertifiedLockedVacuum[] {
  const families: readonly { readonly key: string; readonly coeffs: readonly [number, number, number] }[] = [
    { key: '1610', coeffs: [1, 6, 10] },
    { key: '133', coeffs: [1, 3, 3] },
    { key: '398', coeffs: [3, 9, 8] },
    { key: '122', coeffs: [1, 2, 2] },
    { key: '145', coeffs: [1, 4, 5] },
    { key: '265', coeffs: [2, 6, 5] },
    { key: '146', coeffs: [1, 4, 6] },
    { key: '157', coeffs: [1, 5, 7] },
  ]

  const gridSamples: { readonly tau: ComplexNumber; readonly u: ComplexNumber; readonly eKOverEta12: number }[] = []
  const pushGrid = (tau: ComplexNumber): void => {
    const mf = evaluateModularBaseForms(tau)
    const u = scaleC(mf.jFromEta, 1 / 1728)
    const eKOverEta12 = Math.pow(2 * tau.imaginary, -3) / Math.pow(normSqC(mf.eta), 6)
    gridSamples.push({ tau, u, eKOverEta12 })
  }
  pushGrid(IMAGINARY_I)
  pushGrid(OMEGA_C)
  pushGrid(complex(0.5, 0.5 * Math.sqrt(3)))
  for (let i = 0; i <= 24; i += 1) {
    const im = 0.8660254 + (2.4 - 0.8660254) * (i / 24)
    for (let j = 0; j <= 20; j += 1) {
      const re = -0.5 + j / 20
      if (re * re + im * im < 1 - 1e-9) continue
      pushGrid(complex(re, im))
    }
  }

  const out: CertifiedLockedVacuum[] = []
  for (const fam of families) {
    const [a, b, c] = fam.coeffs
    const disc = b * b - 4 * a * c
    if (disc >= 0) throw new Error(`Expected irreducible quadratic for ${fam.key}`)
    const sqrtNegDisc = Math.sqrt(-disc)
    const uMinus = complex(-b / (2 * c), sqrtNegDisc / (2 * c))
    const uPlus = complex(-b / (2 * c), -sqrtNegDisc / (2 * c))
    const tauMinus = solveTauForRootU(fam.coeffs, uMinus, '-')
    const tauPlus = solveTauForRootU(fam.coeffs, uPlus, '+')

    for (const [cpSign, tau, uValue] of [
      ['-', tauMinus, uMinus],
      ['+', tauPlus, uPlus],
    ] as const) {
      const potentialV = evaluateStabilizerPolyPotential(tau, fam.coeffs)
      const probe = complex(0.27, 1.31)
      const v0 = evaluateStabilizerPolyPotential(probe, fam.coeffs)
      const vS = evaluateStabilizerPolyPotential(divC(negC(ONE_C), probe), fam.coeffs)
      const vT = evaluateStabilizerPolyPotential(addC(probe, ONE_C), fam.coeffs)
      const sl2zPotentialErr = Math.max(Math.abs(vS - v0) / v0, Math.abs(vT - v0) / v0)

      const hStep = 1e-5
      const hxx =
        (evaluateStabilizerPolyPotential(complex(tau.real + hStep, tau.imaginary), fam.coeffs) -
          2 * potentialV +
          evaluateStabilizerPolyPotential(complex(tau.real - hStep, tau.imaginary), fam.coeffs)) /
        (hStep * hStep)
      const hyy =
        (evaluateStabilizerPolyPotential(complex(tau.real, tau.imaginary + hStep), fam.coeffs) -
          2 * potentialV +
          evaluateStabilizerPolyPotential(complex(tau.real, tau.imaginary - hStep), fam.coeffs)) /
        (hStep * hStep)
      const hxy =
        (evaluateStabilizerPolyPotential(complex(tau.real + hStep, tau.imaginary + hStep), fam.coeffs) -
          evaluateStabilizerPolyPotential(complex(tau.real + hStep, tau.imaginary - hStep), fam.coeffs) -
          evaluateStabilizerPolyPotential(complex(tau.real - hStep, tau.imaginary + hStep), fam.coeffs) +
          evaluateStabilizerPolyPotential(complex(tau.real - hStep, tau.imaginary - hStep), fam.coeffs)) /
        (4 * hStep * hStep)
      const tr = hxx + hyy
      const det = hxx * hyy - hxy * hxy
      const hessianMinEig = 0.5 * (tr - Math.sqrt(Math.max(0, tr * tr - 4 * det)))

      let domainMinOutsideBall = Number.POSITIVE_INFINITY
      for (const s of gridSamples) {
        const d1 = absC(subC(s.tau, tauMinus))
        const d2 = absC(subC(s.tau, tauPlus))
        if (d1 < 0.06 || d2 < 0.06) continue
        const pVal = addC(addC(complex(a), scaleC(s.u, b)), scaleC(mulC(s.u, s.u), c))
        const val = s.eKOverEta12 * normSqC(pVal)
        if (val < domainMinOutsideBall) domainMinOutsideBall = val
      }

      out.push({
        id: `${cpSign}tau_${fam.key}`,
        familyKey: fam.key,
        cpSign,
        coeffs: fam.coeffs,
        formula: `W = S (${a} + ${b}u + ${c}u^2) / eta^6 [${cpSign === '+' ? 'CP+' : 'CP-'}]`,
        tau,
        uValue,
        potentialV,
        sl2zPotentialErr,
        hessianMinEig,
        domainMinOutsideBall,
        isStrictGlobalMin:
          potentialV < 1e-24 && sl2zPotentialErr < 1e-12 && hessianMinEig > 10 && domainMinOutsideBall > 1e-4,
      })
    }
  }
  return out
}

// =================================================================================================
// SECTION 2: EXACT TWO-STEP SM -> G_PS -> SPIN(10) RG ACROSS DISCRETE SHELLS Delta_D = 15, 16, 17
// =================================================================================================

interface SmState {
  readonly g1: number
  readonly g2: number
  readonly g3: number
  readonly yu: Matrix3C
  readonly yd: Matrix3C
  readonly ye: Matrix3C
}

interface PsModeAState {
  readonly g2R: number
  readonly g2L: number
  readonly g4C: number
  readonly yu: Matrix3C
  readonly yd: Matrix3C
  readonly ye: Matrix3C
  readonly yNu: Matrix3C
}

interface PsModeBState {
  readonly g2R: number
  readonly g2L: number
  readonly g4C: number
  readonly y1u: Matrix3C
  readonly y1d: Matrix3C
  readonly y15u: Matrix3C
  readonly y15d: Matrix3C
}

interface MatterMultipletG422 {
  readonly multiplicity: number
  readonly isScalar: boolean
  readonly dimensions: readonly [number, number, number]
  readonly dynkinIndices: readonly [number, number, number]
  readonly quadraticCasimirs: readonly [number, number, number]
}

function computeTwoLoopGaugeBetasG422(multiplets: readonly MatterMultipletG422[]): {
  readonly oneLoop: readonly [number, number, number]
  readonly twoLoop: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ]
} {
  const adjointCasimirs: readonly [number, number, number] = [2, 2, 4]
  const b1: [number, number, number] = [0, 0, 0]
  const b2: [[number, number, number], [number, number, number], [number, number, number]] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let i = 0; i < 3; i += 1) {
    const c2G = adjointCasimirs[i]!
    b1[i] = -(11 / 3) * c2G
    b2[i]![i] = -(34 / 3) * c2G * c2G
  }
  for (const m of multiplets) {
    const totalDim = m.dimensions[0] * m.dimensions[1] * m.dimensions[2]
    for (let i = 0; i < 3; i += 1) {
      const otherMult = m.multiplicity * (totalDim / m.dimensions[i]!)
      const effT = otherMult * m.dynkinIndices[i]!
      const c2G = adjointCasimirs[i]!
      const c2R = m.quadraticCasimirs[i]!
      if (m.isScalar) {
        b1[i] = b1[i]! + (1 / 3) * effT
        b2[i]![i] = b2[i]![i]! + effT * ((2 / 3) * c2G + 4 * c2R)
      } else {
        b1[i] = b1[i]! + (2 / 3) * effT
        b2[i]![i] = b2[i]![i]! + effT * ((10 / 3) * c2G + 2 * c2R)
      }
      for (let j = 0; j < 3; j += 1) {
        if (i === j) continue
        b2[i]![j] = b2[i]![j]! + (m.isScalar ? 4 : 2) * effT * m.quadraticCasimirs[j]!
      }
    }
  }
  return { oneLoop: b1, twoLoop: b2 }
}

const PS_MINIMAL_MATTER: readonly MatterMultipletG422[] = [
  { multiplicity: 3, isScalar: false, dimensions: [1, 2, 4], dynkinIndices: [0, 0.5, 0.5], quadraticCasimirs: [0, 0.75, 15 / 8] },
  { multiplicity: 3, isScalar: false, dimensions: [2, 1, 4], dynkinIndices: [0.5, 0, 0.5], quadraticCasimirs: [0.75, 0, 15 / 8] },
  { multiplicity: 1, isScalar: true, dimensions: [2, 2, 1], dynkinIndices: [0.5, 0.5, 0], quadraticCasimirs: [0.75, 0.75, 0] },
  { multiplicity: 1, isScalar: true, dimensions: [3, 1, 10], dynkinIndices: [2, 0, 3], quadraticCasimirs: [2, 0, 4.5] },
]
const PS_BETAS_A = computeTwoLoopGaugeBetasG422(PS_MINIMAL_MATTER)
const PS_BETAS_B = computeTwoLoopGaugeBetasG422([
  ...PS_MINIMAL_MATTER,
  { multiplicity: 1, isScalar: true, dimensions: [2, 2, 15], dynkinIndices: [0.5, 0.5, 4], quadraticCasimirs: [0.75, 0.75, 4] },
])

function buildStandardCkm(s12: number, s23: number, s13: number, deltaRad: number): Matrix3C {
  const c12 = Math.sqrt(Math.max(0, 1 - s12 * s12))
  const c23 = Math.sqrt(Math.max(0, 1 - s23 * s23))
  const c13 = Math.sqrt(Math.max(0, 1 - s13 * s13))
  const eMinus = complex(Math.cos(deltaRad), -Math.sin(deltaRad))
  const ePlus = complex(Math.cos(deltaRad), Math.sin(deltaRad))
  return [
    [complex(c12 * c13), complex(s12 * c13), scaleC(eMinus, s13)],
    [
      subC(complex(-s12 * c23), scaleC(ePlus, c12 * s23 * s13)),
      subC(complex(c12 * c23), scaleC(ePlus, s12 * s23 * s13)),
      complex(s23 * c13),
    ],
    [
      subC(complex(s12 * s23), scaleC(ePlus, c12 * c23 * s13)),
      subC(complex(-c12 * s23), scaleC(ePlus, s12 * c23 * s13)),
      complex(c23 * c13),
    ],
  ]
}

function smBeta(state: SmState): SmState {
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const k2 = k1 * k1
  const { g1, g2, g3, yu, yd, ye } = state
  const g1s = g1 * g1
  const g2s = g2 * g2
  const g3s = g3 * g3
  const yuDagYu = mulMat3(daggerMat3(yu), yu)
  const ydDagYd = mulMat3(daggerMat3(yd), yd)
  const yeDagYe = mulMat3(daggerMat3(ye), ye)
  const trYu = traceMat3(yuDagYu).real
  const trYd = traceMat3(ydDagYd).real
  const trYe = traceMat3(yeDagYe).real
  const dg1 =
    k1 * (41 / 10) * g1 * g1s +
    k2 * g1 * g1s * ((199 / 50) * g1s + (27 / 10) * g2s + (44 / 5) * g3s - (17 / 10) * trYu - 0.5 * trYd - 1.5 * trYe)
  const dg2 =
    k1 * (-19 / 6) * g2 * g2s +
    k2 * g2 * g2s * ((9 / 10) * g1s + (35 / 6) * g2s + 12 * g3s - 1.5 * trYu - 1.5 * trYd - 0.5 * trYe)
  const dg3 =
    k1 * -7 * g3 * g3s +
    k2 * g3 * g3s * ((11 / 10) * g1s + 4.5 * g2s - 26 * g3s - 2 * trYu - 2 * trYd)
  const traceT = 3 * trYu + 3 * trYd + trYe
  const gaugeU = (17 / 20) * g1s + (9 / 4) * g2s + 8 * g3s
  const gaugeD = (1 / 4) * g1s + (9 / 4) * g2s + 8 * g3s
  const gaugeE = (9 / 4) * g1s + (9 / 4) * g2s
  const coeffU = addScaledMat3(addScaledMat3(scaleRealMat3(IDENTITY_MAT3, traceT - gaugeU), yuDagYu, 1.5), ydDagYd, -1.5)
  const coeffD = addScaledMat3(addScaledMat3(scaleRealMat3(IDENTITY_MAT3, traceT - gaugeD), ydDagYd, 1.5), yuDagYu, -1.5)
  const coeffE = addScaledMat3(scaleRealMat3(IDENTITY_MAT3, traceT - gaugeE), yeDagYe, 1.5)
  return {
    g1: dg1,
    g2: dg2,
    g3: dg3,
    yu: scaleRealMat3(mulMat3(yu, coeffU), k1),
    yd: scaleRealMat3(mulMat3(yd, coeffD), k1),
    ye: scaleRealMat3(mulMat3(ye, coeffE), k1),
  }
}

function integrateSm(initial: SmState, muStart: number, muEnd: number, steps: number): SmState {
  const addSt = (a: SmState, b: SmState, f: number): SmState => ({
    g1: a.g1 + f * b.g1,
    g2: a.g2 + f * b.g2,
    g3: a.g3 + f * b.g3,
    yu: addScaledMat3(a.yu, b.yu, f),
    yd: addScaledMat3(a.yd, b.yd, f),
    ye: addScaledMat3(a.ye, b.ye, f),
  })
  let cur = initial
  const dt = (Math.log(muEnd) - Math.log(muStart)) / steps
  for (let i = 0; i < steps; i += 1) {
    const k1 = smBeta(cur)
    const k2 = smBeta(addSt(cur, k1, 0.5 * dt))
    const k3 = smBeta(addSt(cur, k2, 0.5 * dt))
    const k4 = smBeta(addSt(cur, k3, dt))
    cur = {
      g1: cur.g1 + (dt / 6) * (k1.g1 + 2 * k2.g1 + 2 * k3.g1 + k4.g1),
      g2: cur.g2 + (dt / 6) * (k1.g2 + 2 * k2.g2 + 2 * k3.g2 + k4.g2),
      g3: cur.g3 + (dt / 6) * (k1.g3 + 2 * k2.g3 + 2 * k3.g3 + k4.g3),
      yu: addScaledMat3(cur.yu, addMat3(addMat3(k1.yu, scaleRealMat3(k2.yu, 2)), addMat3(scaleRealMat3(k3.yu, 2), k4.yu)), dt / 6),
      yd: addScaledMat3(cur.yd, addMat3(addMat3(k1.yd, scaleRealMat3(k2.yd, 2)), addMat3(scaleRealMat3(k3.yd, 2), k4.yd)), dt / 6),
      ye: addScaledMat3(cur.ye, addMat3(addMat3(k1.ye, scaleRealMat3(k2.ye, 2)), addMat3(scaleRealMat3(k3.ye, 2), k4.ye)), dt / 6),
    }
  }
  return cur
}

function psModeABeta(state: PsModeAState): PsModeAState {
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const k2 = k1 * k1
  const { g2R, g2L, g4C, yu, yd, ye, yNu } = state
  const gs: readonly [number, number, number] = [g2R, g2L, g4C]
  const gSq: readonly [number, number, number] = [g2R * g2R, g2L * g2L, g4C * g4C]
  const yuDagYu = mulMat3(daggerMat3(yu), yu)
  const ydDagYd = mulMat3(daggerMat3(yd), yd)
  const yeDagYe = mulMat3(daggerMat3(ye), ye)
  const yNuDagYNu = mulMat3(daggerMat3(yNu), yNu)
  const trTotal = 3 * traceMat3(yuDagYu).real + 3 * traceMat3(ydDagYd).real + traceMat3(yeDagYe).real + traceMat3(yNuDagYNu).real
  const dgs: [number, number, number] = [0, 0, 0]
  for (let i = 0; i < 3; i += 1) {
    let twoLoop = -0.5 * trTotal
    for (let j = 0; j < 3; j += 1) twoLoop += PS_BETAS_A.twoLoop[i]![j]! * gSq[j]!
    dgs[i] = k1 * PS_BETAS_A.oneLoop[i]! * gs[i]! * gSq[i]! + k2 * gs[i]! * gSq[i]! * twoLoop
  }
  const gammaGaugePs = (45 / 4) * gSq[2] + (9 / 4) * gSq[1] + (9 / 4) * gSq[0]
  return {
    g2R: dgs[0],
    g2L: dgs[1],
    g4C: dgs[2],
    yu: scaleRealMat3(mulMat3(yu, addScaledMat3(addScaledMat3(scaleRealMat3(IDENTITY_MAT3, trTotal - gammaGaugePs), yuDagYu, 1.5), ydDagYd, -1.5)), k1),
    yd: scaleRealMat3(mulMat3(yd, addScaledMat3(addScaledMat3(scaleRealMat3(IDENTITY_MAT3, trTotal - gammaGaugePs), ydDagYd, 1.5), yuDagYu, -1.5)), k1),
    ye: scaleRealMat3(mulMat3(ye, addScaledMat3(addScaledMat3(scaleRealMat3(IDENTITY_MAT3, trTotal - gammaGaugePs), yeDagYe, 1.5), yNuDagYNu, -1.5)), k1),
    yNu: scaleRealMat3(mulMat3(yNu, addScaledMat3(addScaledMat3(scaleRealMat3(IDENTITY_MAT3, trTotal - gammaGaugePs), yNuDagYNu, 1.5), yeDagYe, -1.5)), k1),
  }
}

function integratePsModeA(initial: PsModeAState, muStart: number, muEnd: number, steps: number): PsModeAState {
  const addSt = (a: PsModeAState, b: PsModeAState, f: number): PsModeAState => ({
    g2R: a.g2R + f * b.g2R,
    g2L: a.g2L + f * b.g2L,
    g4C: a.g4C + f * b.g4C,
    yu: addScaledMat3(a.yu, b.yu, f),
    yd: addScaledMat3(a.yd, b.yd, f),
    ye: addScaledMat3(a.ye, b.ye, f),
    yNu: addScaledMat3(a.yNu, b.yNu, f),
  })
  let cur = initial
  const dt = (Math.log(muEnd) - Math.log(muStart)) / steps
  for (let i = 0; i < steps; i += 1) {
    const k1 = psModeABeta(cur)
    const k2 = psModeABeta(addSt(cur, k1, 0.5 * dt))
    const k3 = psModeABeta(addSt(cur, k2, 0.5 * dt))
    const k4 = psModeABeta(addSt(cur, k3, dt))
    cur = {
      g2R: cur.g2R + (dt / 6) * (k1.g2R + 2 * k2.g2R + 2 * k3.g2R + k4.g2R),
      g2L: cur.g2L + (dt / 6) * (k1.g2L + 2 * k2.g2L + 2 * k3.g2L + k4.g2L),
      g4C: cur.g4C + (dt / 6) * (k1.g4C + 2 * k2.g4C + 2 * k3.g4C + k4.g4C),
      yu: addScaledMat3(cur.yu, addMat3(addMat3(k1.yu, scaleRealMat3(k2.yu, 2)), addMat3(scaleRealMat3(k3.yu, 2), k4.yu)), dt / 6),
      yd: addScaledMat3(cur.yd, addMat3(addMat3(k1.yd, scaleRealMat3(k2.yd, 2)), addMat3(scaleRealMat3(k3.yd, 2), k4.yd)), dt / 6),
      ye: addScaledMat3(cur.ye, addMat3(addMat3(k1.ye, scaleRealMat3(k2.ye, 2)), addMat3(scaleRealMat3(k3.ye, 2), k4.ye)), dt / 6),
      yNu: addScaledMat3(cur.yNu, addMat3(addMat3(k1.yNu, scaleRealMat3(k2.yNu, 2)), addMat3(scaleRealMat3(k3.yNu, 2), k4.yNu)), dt / 6),
    }
  }
  return cur
}

function psModeBBeta(state: PsModeBState): PsModeBState {
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const k2 = k1 * k1
  const { g2R, g2L, g4C, y1u, y1d, y15u, y15d } = state
  const gs: readonly [number, number, number] = [g2R, g2L, g4C]
  const gSq: readonly [number, number, number] = [g2R * g2R, g2L * g2L, g4C * g4C]
  const y1uDagY1u = mulMat3(daggerMat3(y1u), y1u)
  const y1dDagY1d = mulMat3(daggerMat3(y1d), y1d)
  const y1uY1uDag = mulMat3(y1u, daggerMat3(y1u))
  const y1dY1dDag = mulMat3(y1d, daggerMat3(y1d))
  const y15uDagY15u = mulMat3(daggerMat3(y15u), y15u)
  const y15dDagY15d = mulMat3(daggerMat3(y15d), y15d)
  const y15uY15uDag = mulMat3(y15u, daggerMat3(y15u))
  const y15dY15dDag = mulMat3(y15d, daggerMat3(y15d))
  const trPhi = 4 * (traceMat3(y1uDagY1u).real + traceMat3(y1dDagY1d).real)
  const trSigma = 12 * (traceMat3(y15uDagY15u).real + traceMat3(y15dDagY15d).real)
  const tr1dDag1u = traceMat3(mulMat3(daggerMat3(y1d), y1u))
  const tr1uDag1d = conjC(tr1dDag1u)
  const tr15dDag15u = traceMat3(mulMat3(daggerMat3(y15d), y15u))
  const tr15uDag15d = conjC(tr15dDag15u)
  const dgs: [number, number, number] = [0, 0, 0]
  for (let i = 0; i < 3; i += 1) {
    let twoLoop = -0.5 * (trPhi + trSigma)
    for (let j = 0; j < 3; j += 1) twoLoop += PS_BETAS_B.twoLoop[i]![j]! * gSq[j]!
    dgs[i] = k1 * PS_BETAS_B.oneLoop[i]! * gs[i]! * gSq[i]! + k2 * gs[i]! * gSq[i]! * twoLoop
  }
  const gammaGaugePs = (45 / 4) * gSq[2] + (9 / 4) * gSq[1] + (9 / 4) * gSq[0]
  const sigL = addMat3(y15uDagY15u, y15dDagY15d)
  const sigR = addMat3(y15uY15uDag, y15dY15dDag)
  const dy1u = scaleRealMat3(
    addMat3(
      addMat3(
        addComplexScaledMat3(scaleRealMat3(y1u, trPhi - gammaGaugePs), y1d, scaleC(tr1dDag1u, 8)),
        addScaledMat3(addScaledMat3(scaleRealMat3(mulMat3(y1u, y1uDagY1u), 2), mulMat3(y1u, y1dDagY1d), -1), mulMat3(y1dY1dDag, y1u), -1),
      ),
      scaleRealMat3(addMat3(mulMat3(sigR, y1u), mulMat3(y1u, sigL)), 45),
    ),
    k1,
  )
  const dy1d = scaleRealMat3(
    addMat3(
      addMat3(
        addComplexScaledMat3(scaleRealMat3(y1d, trPhi - gammaGaugePs), y1u, scaleC(tr1uDag1d, 8)),
        addScaledMat3(addScaledMat3(scaleRealMat3(mulMat3(y1d, y1dDagY1d), 2), mulMat3(y1d, y1uDagY1u), -1), mulMat3(y1uY1uDag, y1d), -1),
      ),
      scaleRealMat3(addMat3(mulMat3(sigR, y1d), mulMat3(y1d, sigL)), 45),
    ),
    k1,
  )
  const dy15u = scaleRealMat3(
    addMat3(
      addMat3(
        addComplexScaledMat3(scaleRealMat3(y15u, trSigma - gammaGaugePs), y15d, scaleC(tr15dDag15u, 24)),
        addMat3(
          addMat3(mulMat3(y1uY1uDag, y15u), mulMat3(y15u, y1uDagY1u)),
          addScaledMat3(addScaledMat3(addMat3(mulMat3(y1dY1dDag, y15u), mulMat3(y15u, y1dDagY1d)), mulMat3(y15u, y1dDagY1d), -2), mulMat3(y1dY1dDag, y15u), -2),
        ),
      ),
      scaleRealMat3(addMat3(mulMat3(sigR, y15u), mulMat3(y15u, sigL)), 45),
    ),
    k1,
  )
  const dy15d = scaleRealMat3(
    addMat3(
      addMat3(
        addComplexScaledMat3(scaleRealMat3(y15d, trSigma - gammaGaugePs), y15u, scaleC(tr15uDag15d, 24)),
        addMat3(
          addMat3(mulMat3(y1dY1dDag, y15d), mulMat3(y15d, y1dDagY1d)),
          addScaledMat3(addScaledMat3(addMat3(mulMat3(y1uY1uDag, y15d), mulMat3(y15d, y1uDagY1u)), mulMat3(y15d, y1uDagY1u), -2), mulMat3(y1uY1uDag, y15d), -2),
        ),
      ),
      scaleRealMat3(addMat3(mulMat3(sigR, y15d), mulMat3(y15d, sigL)), 45),
    ),
    k1,
  )
  return { g2R: dgs[0], g2L: dgs[1], g4C: dgs[2], y1u: dy1u, y1d: dy1d, y15u: dy15u, y15d: dy15d }
}

function integratePsModeB(initial: PsModeBState, muStart: number, muEnd: number, steps: number): PsModeBState {
  const addSt = (a: PsModeBState, b: PsModeBState, f: number): PsModeBState => ({
    g2R: a.g2R + f * b.g2R,
    g2L: a.g2L + f * b.g2L,
    g4C: a.g4C + f * b.g4C,
    y1u: addScaledMat3(a.y1u, b.y1u, f),
    y1d: addScaledMat3(a.y1d, b.y1d, f),
    y15u: addScaledMat3(a.y15u, b.y15u, f),
    y15d: addScaledMat3(a.y15d, b.y15d, f),
  })
  let cur = initial
  const dt = (Math.log(muEnd) - Math.log(muStart)) / steps
  for (let i = 0; i < steps; i += 1) {
    const k1 = psModeBBeta(cur)
    const k2 = psModeBBeta(addSt(cur, k1, 0.5 * dt))
    const k3 = psModeBBeta(addSt(cur, k2, 0.5 * dt))
    const k4 = psModeBBeta(addSt(cur, k3, dt))
    cur = {
      g2R: cur.g2R + (dt / 6) * (k1.g2R + 2 * k2.g2R + 2 * k3.g2R + k4.g2R),
      g2L: cur.g2L + (dt / 6) * (k1.g2L + 2 * k2.g2L + 2 * k3.g2L + k4.g2L),
      g4C: cur.g4C + (dt / 6) * (k1.g4C + 2 * k2.g4C + 2 * k3.g4C + k4.g4C),
      y1u: addScaledMat3(cur.y1u, addMat3(addMat3(k1.y1u, scaleRealMat3(k2.y1u, 2)), addMat3(scaleRealMat3(k3.y1u, 2), k4.y1u)), dt / 6),
      y1d: addScaledMat3(cur.y1d, addMat3(addMat3(k1.y1d, scaleRealMat3(k2.y1d, 2)), addMat3(scaleRealMat3(k3.y1d, 2), k4.y1d)), dt / 6),
      y15u: addScaledMat3(cur.y15u, addMat3(addMat3(k1.y15u, scaleRealMat3(k2.y15u, 2)), addMat3(scaleRealMat3(k3.y15u, 2), k4.y15u)), dt / 6),
      y15d: addScaledMat3(cur.y15d, addMat3(addMat3(k1.y15d, scaleRealMat3(k2.y15d, 2)), addMat3(scaleRealMat3(k3.y15d, 2), k4.y15d)), dt / 6),
    }
  }
  return cur
}

function extractTargets(label: string, scaleGeV: number, yu: Matrix3C, yd: Matrix3C, ye: Matrix3C): RunningFlavorTargets {
  const { singularValues: su, rightUnitary: uu } = svd3x3RightUnitary(yu)
  const { singularValues: sd, rightUnitary: ud } = svd3x3RightUnitary(yd)
  const { singularValues: se } = svd3x3RightUnitary(ye)
  const vCkm = mulMat3(daggerMat3(uu), ud)
  const vUs = absC(vCkm[0][1])
  const vCb = absC(vCkm[1][2])
  const vUb = absC(vCkm[0][2])
  const vTd = absC(vCkm[2][0])
  const jAbs = Math.abs(mulC(mulC(vCkm[0][0], vCkm[1][1]), mulC(conjC(vCkm[0][1]), conjC(vCkm[1][0]))).imaginary)
  const c13Sq = Math.max(1e-15, 1 - vUb * vUb)
  const s12Sq = (vUs * vUs) / c13Sq
  const s23Sq = (vCb * vCb) / c13Sq
  const s12 = Math.sqrt(Math.min(1, s12Sq))
  const c12 = Math.sqrt(Math.max(0, 1 - s12Sq))
  const s23 = Math.sqrt(Math.min(1, s23Sq))
  const c23 = Math.sqrt(Math.max(0, 1 - s23Sq))
  const jMax = s12 * c12 * s23 * c23 * vUb * c13Sq
  const sinDelta = Math.max(-1, Math.min(1, jAbs / Math.max(jMax, 1e-30)))
  const vCdSq = normSqC(vCkm[1][0])
  const cosDelta = Math.max(
    -1,
    Math.min(1, (vCdSq - s12Sq * (1 - s23Sq) - (1 - s12Sq) * s23Sq * vUb * vUb) / Math.max(2 * s12 * c12 * s23 * c23 * vUb, 1e-30)),
  )
  return {
    scaleLabel: label,
    scaleGeV,
    mUpOverCharm: su[0] / su[1],
    mCharmOverTop: su[1] / su[2],
    mDownOverStrange: sd[0] / sd[1],
    mStrangeOverBottom: sd[1] / sd[2],
    vUs,
    vCb,
    vUb,
    vTd,
    jarlskogQuark: jAbs,
    deltaCkmDegrees: (Math.atan2(sinDelta, cosDelta) * 180) / Math.PI,
    mBottomOverTau: sd[2] / se[2],
    mMuonOverStrange: se[1] / sd[1],
    mDownOverElectron: sd[0] / se[0],
    mElectronOverMuon: se[0] / se[1],
    mMuonOverTau: se[1] / se[2],
  }
}

export interface DiscreteShellRgRow {
  readonly deltaD: 15 | 16 | 17
  readonly mPsGeV: number
  readonly modeATargets: RunningFlavorTargets
  readonly modeBTargets: RunningFlavorTargets
  readonly alpha2RInvModeA: number
  readonly alpha2LInvModeA: number
  readonly alpha4CInvModeA: number
  readonly alpha2RInvModeB: number
  readonly alpha2LInvModeB: number
  readonly alpha4CInvModeB: number
}

export function computeTwoStepRgForDiscreteShells(canonicalReport: TwoStepPsRgTargetsReport): {
  readonly shells: readonly DiscreteShellRgRow[]
  readonly crossCheckDeltaD16MaxErr: number
} {
  const alpha1InvMz = 0.6 * (1 - FLAVOR_ANCHORS.weakMixingSinSquaredAtZ) * FLAVOR_ANCHORS.fineStructureInverseAtZ
  const alpha2InvMz = FLAVOR_ANCHORS.weakMixingSinSquaredAtZ * FLAVOR_ANCHORS.fineStructureInverseAtZ
  const alpha3InvMz = 1 / FLAVOR_ANCHORS.strongCouplingAtZ
  const vOverSqrt2 = FLAVOR_ANCHORS.electroweakVevGeV / Math.SQRT2
  const qm = FLAVOR_ANCHORS.quarkMassesAtMzGeV
  const lm = FLAVOR_ANCHORS.leptonMassesAtMzGeV
  const ckm = FLAVOR_ANCHORS.ckmAtMz
  const s13 = ckm.vUb
  const c13 = Math.sqrt(1 - s13 * s13)
  const vCkmMz = buildStandardCkm(ckm.vUs / c13, ckm.vCb / c13, s13, (ckm.deltaDegrees * Math.PI) / 180)
  const diag3 = (a: number, b: number, c: number): Matrix3C => [
    [complex(a), ZERO_C, ZERO_C],
    [ZERO_C, complex(b), ZERO_C],
    [ZERO_C, ZERO_C, complex(c)],
  ]
  const initMz: SmState = {
    g1: Math.sqrt((4 * Math.PI) / alpha1InvMz),
    g2: Math.sqrt((4 * Math.PI) / alpha2InvMz),
    g3: Math.sqrt((4 * Math.PI) / alpha3InvMz),
    yu: diag3(qm.up / vOverSqrt2, qm.charm / vOverSqrt2, qm.top / vOverSqrt2),
    yd: mulMat3(diag3(qm.down / vOverSqrt2, qm.strange / vOverSqrt2, qm.bottom / vOverSqrt2), daggerMat3(vCkmMz)),
    ye: diag3(lm.electron / vOverSqrt2, lm.muon / vOverSqrt2, lm.tau / vOverSqrt2),
  }

  const shellSpecs: readonly { readonly deltaD: 15 | 16 | 17; readonly mPsGeV: number }[] = [
    { deltaD: 15, mPsGeV: PATI_SALAM_SCALE_DELTA_D15_GEV },
    { deltaD: 16, mPsGeV: PATI_SALAM_SCALE_DELTA_D16_GEV },
    { deltaD: 17, mPsGeV: PATI_SALAM_SCALE_DELTA_D17_GEV },
  ]
  const shells: DiscreteShellRgRow[] = []
  for (const sp of shellSpecs) {
    const smAtPs = integrateSm(initMz, FLAVOR_ANCHORS.zBosonMassGeV, sp.mPsGeV, 500)
    const a1Inv = (4 * Math.PI) / (smAtPs.g1 * smAtPs.g1)
    const a2Inv = (4 * Math.PI) / (smAtPs.g2 * smAtPs.g2)
    const a3Inv = (4 * Math.PI) / (smAtPs.g3 * smAtPs.g3)
    const a2RInv = (5 / 3) * a1Inv - (2 / 3) * a3Inv
    const g2R = Math.sqrt((4 * Math.PI) / a2RInv)
    const g2L = Math.sqrt((4 * Math.PI) / a2Inv)
    const g4C = Math.sqrt((4 * Math.PI) / a3Inv)

    const endA = integratePsModeA(
      { g2R, g2L, g4C, yu: smAtPs.yu, yd: smAtPs.yd, ye: smAtPs.ye, yNu: smAtPs.yu },
      sp.mPsGeV,
      GUT_SCALE_DELTA_D5_GEV,
      350,
    )
    const modeATargets = extractTargets(
      `2-step PS Mode A (DeltaD=${sp.deltaD}, M_PS=${sp.mPsGeV.toExponential(2)})`,
      GUT_SCALE_DELTA_D5_GEV,
      endA.yu,
      endA.yd,
      endA.ye,
    )

    const endB = integratePsModeB(
      {
        g2R,
        g2L,
        g4C,
        y1u: smAtPs.yu,
        y1d: scaleRealMat3(addMat3(scaleRealMat3(smAtPs.yd, 3), smAtPs.ye), 0.25),
        y15u: scaleRealMat3(IDENTITY_MAT3, 0),
        y15d: scaleRealMat3(addScaledMat3(smAtPs.yd, smAtPs.ye, -1), 0.25),
      },
      sp.mPsGeV,
      GUT_SCALE_DELTA_D5_GEV,
      350,
    )
    const modeBTargets = extractTargets(
      `2-step PS Mode B (DeltaD=${sp.deltaD}, M_PS=${sp.mPsGeV.toExponential(2)})`,
      GUT_SCALE_DELTA_D5_GEV,
      addMat3(endB.y1u, endB.y15u),
      addMat3(endB.y1d, endB.y15d),
      addScaledMat3(endB.y1d, endB.y15d, -3),
    )

    shells.push({
      deltaD: sp.deltaD,
      mPsGeV: sp.mPsGeV,
      modeATargets,
      modeBTargets,
      alpha2RInvModeA: (4 * Math.PI) / (endA.g2R * endA.g2R),
      alpha2LInvModeA: (4 * Math.PI) / (endA.g2L * endA.g2L),
      alpha4CInvModeA: (4 * Math.PI) / (endA.g4C * endA.g4C),
      alpha2RInvModeB: (4 * Math.PI) / (endB.g2R * endB.g2R),
      alpha2LInvModeB: (4 * Math.PI) / (endB.g2L * endB.g2L),
      alpha4CInvModeB: (4 * Math.PI) / (endB.g4C * endB.g4C),
    })
  }

  const s16 = shells.find((s) => s.deltaD === 16)!
  const refA = canonicalReport.psModeAAtMgut195.targets
  const refB = canonicalReport.psModeBWith15AtMgut195.targets
  const crossCheckDeltaD16MaxErr = Math.max(
    Math.abs(s16.modeATargets.mBottomOverTau - refA.mBottomOverTau),
    Math.abs(s16.modeATargets.mMuonOverStrange - refA.mMuonOverStrange),
    Math.abs(s16.modeATargets.mDownOverElectron - refA.mDownOverElectron),
    Math.abs(s16.modeBTargets.mBottomOverTau - refB.mBottomOverTau),
    Math.abs(s16.modeBTargets.mMuonOverStrange - refB.mMuonOverStrange),
    Math.abs(s16.modeBTargets.mDownOverElectron - refB.mDownOverElectron),
  )
  return { shells, crossCheckDeltaD16MaxErr }
}

// =================================================================================================
// SECTION 3: SPIN(10) EVALUATOR, FULL CERTIFICATION, AND FAST NATURALNESS POLISH
// =================================================================================================

interface SectorBulkLayers {
  readonly n10: number
  readonly n5bar: number
  readonly n1: number
  readonly label: string
}

interface LockedTauBasis {
  readonly symU: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C]
  readonly symD: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C]
  readonly symE: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C]
  readonly symNu: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C]
  readonly antiU: readonly [Matrix3C, Matrix3C]
  readonly antiD: readonly [Matrix3C, Matrix3C]
  readonly antiE: readonly [Matrix3C, Matrix3C]
  readonly antiNu: readonly [Matrix3C, Matrix3C]
  readonly mrBasis: readonly [Matrix3C, Matrix3C, Matrix3C]
}

function buildBasis(tau: ComplexNumber, layers: SectorBulkLayers): LockedTauBasis {
  const f: Complete2TModularForms = evaluateComplete2TForms(tau)
  const symHols: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C] = [
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, 0, [1, 0, 0], [0], 0),
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, 0, [0, 1, 0], [0], 0),
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, 0, [0, 0, 1], [0], 0),
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, 0, [0, 0, 0], [1], 0),
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, 0, [0, 0, 0], [0], 1),
  ]
  const antiHols: readonly [Matrix3C, Matrix3C] = [
    buildUnified16AntisymmetricMatrix(f, 0, 0, 5, 0, 0, 1, [0]),
    buildUnified16AntisymmetricMatrix(f, 0, 0, 5, 0, 0, 0, [1]),
  ]
  const mrHols: readonly [Matrix3C, Matrix3C, Matrix3C] = [
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, -2, [1, 0], [0], 0),
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, -2, [0, 1], [0], 0),
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, -2, [0, 0], [1], 0),
  ]
  const warpSym = (nR: number, nC: number) =>
    symHols.map((h) => applyKahlerAndGoldenWarp(h, tau, 5, 0, 5, 0, nR, 0, nC, 0, 0)) as unknown as readonly [
      Matrix3C,
      Matrix3C,
      Matrix3C,
      Matrix3C,
      Matrix3C,
    ]
  const warpAnti = (nR: number, nC: number) =>
    antiHols.map((h) => applyKahlerAndGoldenWarp(h, tau, 5, 0, 5, 0, nR, 0, nC, 0, 0)) as unknown as readonly [
      Matrix3C,
      Matrix3C,
    ]
  return {
    symU: warpSym(layers.n10, layers.n10),
    symD: warpSym(layers.n5bar, layers.n10),
    symE: warpSym(layers.n10, layers.n5bar),
    symNu: warpSym(layers.n1, layers.n5bar),
    antiU: warpAnti(layers.n10, layers.n10),
    antiD: warpAnti(layers.n5bar, layers.n10),
    antiE: warpAnti(layers.n10, layers.n5bar),
    antiNu: warpAnti(layers.n1, layers.n5bar),
    mrBasis: mrHols.map((h) =>
      applyKahlerAndGoldenWarp(h, tau, 5, 0, 5, 0, layers.n1, 0, layers.n1, 0, -2),
    ) as unknown as readonly [Matrix3C, Matrix3C, Matrix3C],
  }
}

function linSym(
  b: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C],
  c0: number,
  c1: number,
  c2: number,
  c3: number,
): Matrix3C {
  const [b0, b1, b2, b3, b4] = b
  const out: Matrix3C = [
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
  ]
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const m0 = b0[r]![c]!
      const m1 = b1[r]![c]!
      const m2 = b2[r]![c]!
      const m3 = b3[r]![c]!
      const m4 = b4[r]![c]!
      out[r]![c] = {
        real: c0 * m0.real + c1 * m1.real + c2 * m2.real + c3 * m3.real + m4.real,
        imaginary: c0 * m0.imaginary + c1 * m1.imaginary + c2 * m2.imaginary + c3 * m3.imaginary + m4.imaginary,
      }
    }
  }
  return out
}

function linMr(b: readonly [Matrix3C, Matrix3C, Matrix3C], m1: number, m2: number): Matrix3C {
  const [b0, b1, b2] = b
  const out: Matrix3C = [
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
  ]
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const x0 = b0[r]![c]!
      const x1 = b1[r]![c]!
      const x2 = b2[r]![c]!
      out[r]![c] = {
        real: m1 * x0.real + m2 * x1.real + x2.real,
        imaginary: m1 * x0.imaginary + m2 * x1.imaginary + x2.imaginary,
      }
    }
  }
  return out
}

export interface DiscretePhaseConfig {
  readonly label: string
  readonly alphaDRad: number
  readonly alphaURad: number
  readonly alpha120Ps1DRad: number
  readonly alpha120Ps15DRad: number
  readonly alpha120Ps1URad: number
  readonly alpha120Ps15URad: number
}

interface PhaseComplex {
  readonly phaseD: ComplexNumber
  readonly phaseU: ComplexNumber
  readonly phase1D: ComplexNumber
  readonly phase15D: ComplexNumber
  readonly phase1U: ComplexNumber
  readonly phase15U: ComplexNumber
}

function toPhaseComplex(cfg: DiscretePhaseConfig): PhaseComplex {
  return {
    phaseD: polarC(1, cfg.alphaDRad),
    phaseU: polarC(1, cfg.alphaURad),
    phase1D: polarC(1, cfg.alpha120Ps1DRad),
    phase15D: polarC(1, cfg.alpha120Ps15DRad),
    phase1U: polarC(1, cfg.alpha120Ps1URad),
    phase15U: polarC(1, cfg.alpha120Ps15URad),
  }
}

function assembleCharged(
  basis: LockedTauBasis,
  mode: Higgs120ClosureMode,
  ph: PhaseComplex,
  p: readonly number[],
): { readonly yu: Matrix3C; readonly yd: Matrix3C; readonly ye: Matrix3C } {
  const a1 = p[0]!
  const a2 = p[1]!
  const a3 = p[2]!
  const a4 = p[3]!
  const b1 = p[4]!
  const b2 = p[5]!
  const b3 = p[6]!
  const b4 = p[7]!
  const sdVal = p[8]!
  const rVal = p[9]!
  const sD = scaleC(ph.phaseD, sdVal)
  const sU = scaleC(ph.phaseU, rVal * sdVal)
  const y10U = linSym(basis.symU, a1, a2, a3, a4)
  const y10D = linSym(basis.symD, a1, a2, a3, a4)
  const y10E = linSym(basis.symE, a1, a2, a3, a4)
  const y126U = linSym(basis.symU, b1, b2, b3, b4)
  const y126D = linSym(basis.symD, b1, b2, b3, b4)
  const y126E = linSym(basis.symE, b1, b2, b3, b4)
  let t1d = 0
  let t15d = 0
  let t1u = 0
  let t15u = 0
  if (mode === 'PS15_ONLY') {
    t15d = p[10]!
    t15u = p[11]!
  } else if (mode === 'DOWN_1_15') {
    t1d = p[10]!
    t15d = p[11]!
  } else if (mode === 'FULL_1_15') {
    t1d = p[10]!
    t15d = p[11]!
    t1u = p[12]!
    t15u = p[13]!
  }
  const cD = addC(scaleC(ph.phase1D, t1d), scaleC(ph.phase15D, t15d))
  const cE = addC(scaleC(ph.phase1D, t1d), scaleC(ph.phase15D, -3 * t15d))
  const cU = addC(scaleC(ph.phase1U, t1u), scaleC(ph.phase15U, t15u))
  return {
    yu: addComplexScaledMat3(addComplexScaledMat3(y10U, y126U, sU), basis.antiU[1], cU),
    yd: addComplexScaledMat3(addComplexScaledMat3(y10D, y126D, sD), basis.antiD[1], cD),
    ye: addComplexScaledMat3(addComplexScaledMat3(y10E, y126E, scaleC(sD, -3)), basis.antiE[1], cE),
  }
}

function assembleFull(
  basis: LockedTauBasis,
  mode: Higgs120ClosureMode,
  ph: PhaseComplex,
  p: readonly number[],
): { readonly yu: Matrix3C; readonly yd: Matrix3C; readonly ye: Matrix3C; readonly yD: Matrix3C; readonly mR: Matrix3C } {
  const { yu, yd, ye } = assembleCharged(basis, mode, ph, p)
  const a1 = p[0]!
  const a2 = p[1]!
  const a3 = p[2]!
  const a4 = p[3]!
  const b1 = p[4]!
  const b2 = p[5]!
  const b3 = p[6]!
  const b4 = p[7]!
  const sdVal = p[8]!
  const rVal = p[9]!
  const sU = scaleC(ph.phaseU, rVal * sdVal)
  let t1u = 0
  let t15u = 0
  let mrOffset = 10
  if (mode === 'PS15_ONLY') {
    t15u = p[11]!
    mrOffset = 12
  } else if (mode === 'DOWN_1_15') {
    mrOffset = 12
  } else if (mode === 'FULL_1_15') {
    t1u = p[12]!
    t15u = p[13]!
    mrOffset = 14
  }
  const cNu = addC(scaleC(ph.phase1U, t1u), scaleC(ph.phase15U, -3 * t15u))
  const y10Nu = linSym(basis.symNu, a1, a2, a3, a4)
  const y126Nu = linSym(basis.symNu, b1, b2, b3, b4)
  const yD = addComplexScaledMat3(addComplexScaledMat3(y10Nu, y126Nu, scaleC(sU, -3)), basis.antiNu[1], cNu)
  const mR = linMr(basis.mrBasis, p[mrOffset]!, p[mrOffset + 1]!)
  return { yu, yd, ye, yD, mR }
}

// Fast fused 13-observable charged residual evaluator (exactly 3 SVDs, zero duplicate yd SVD!)
function chargedResidualsFast(
  basis: LockedTauBasis,
  mode: Higgs120ClosureMode,
  ph: PhaseComplex,
  p: readonly number[],
  targets: RunningFlavorTargets,
): number[] | null {
  const { yu, yd, ye } = assembleCharged(basis, mode, ph, p)
  const { singularValues: su, rightUnitary: uu } = svd3x3RightUnitary(yu)
  const { singularValues: sd, rightUnitary: ud } = svd3x3RightUnitary(yd)
  const { singularValues: se } = svd3x3RightUnitary(ye)
  if (su[1] <= 1e-30 || su[2] <= 1e-30 || sd[0] <= 1e-30 || sd[1] <= 1e-30 || sd[2] <= 1e-30 || se[1] <= 1e-30 || se[2] <= 1e-30) {
    return null
  }
  const vCkm = mulMat3(daggerMat3(uu), ud)
  const vUs = absC(vCkm[0][1])
  const vCb = absC(vCkm[1][2])
  const vUb = absC(vCkm[0][2])
  const jAbs = Math.abs(mulC(mulC(vCkm[0][0], vCkm[1][1]), mulC(conjC(vCkm[0][1]), conjC(vCkm[1][0]))).imaginary)
  const c13Sq = Math.max(1e-15, 1 - vUb * vUb)
  const s12Sq = (vUs * vUs) / c13Sq
  const s23Sq = (vCb * vCb) / c13Sq
  const s12 = Math.sqrt(Math.min(1, s12Sq))
  const c12 = Math.sqrt(Math.max(0, 1 - s12Sq))
  const s23 = Math.sqrt(Math.min(1, s23Sq))
  const c23 = Math.sqrt(Math.max(0, 1 - s23Sq))
  const jMax = s12 * c12 * s23 * c23 * vUb * c13Sq
  const sinDelta = jMax > 1e-15 ? Math.max(-1, Math.min(1, jAbs / jMax)) : 0
  const vCdSq = normSqC(vCkm[1][0])
  const cosDenom = 2 * s12 * c12 * s23 * c23 * vUb
  const cosDelta =
    cosDenom > 1e-15
      ? Math.max(-1, Math.min(1, (vCdSq - s12Sq * (1 - s23Sq) - (1 - s12Sq) * s23Sq * vUb * vUb) / cosDenom))
      : 1
  const deltaCkmDeg = (Math.atan2(sinDelta, cosDelta) * 180) / Math.PI

  const res = [
    (su[0] / su[1] - targets.mUpOverCharm) / (0.18 * targets.mUpOverCharm),
    (su[1] / su[2] - targets.mCharmOverTop) / (0.035 * targets.mCharmOverTop),
    (sd[0] / sd[1] - targets.mDownOverStrange) / (0.10 * targets.mDownOverStrange),
    (sd[1] / sd[2] - targets.mStrangeOverBottom) / (0.085 * targets.mStrangeOverBottom),
    (vUs - targets.vUs) / (0.01 * targets.vUs),
    (vCb - targets.vCb) / (0.02 * targets.vCb),
    (vUb - targets.vUb) / (0.03 * targets.vUb),
    (deltaCkmDeg - targets.deltaCkmDegrees) / 2.2,
    (se[0] / se[1] - targets.mElectronOverMuon) / (0.01 * targets.mElectronOverMuon),
    (se[1] / se[2] - targets.mMuonOverTau) / (0.01 * targets.mMuonOverTau),
    (sd[2] / se[2] - targets.mBottomOverTau) / (0.05 * targets.mBottomOverTau),
    (se[1] / sd[1] - targets.mMuonOverStrange) / (0.08 * targets.mMuonOverStrange),
    (sd[0] / se[0] - targets.mDownOverElectron) / (0.10 * targets.mDownOverElectron),
  ]
  for (let i = 0; i < 8; i += 1) res.push(Math.max(0, 0.25 - Math.abs(p[i]!)) * 40.0)
  return res
}

function fullResiduals17(
  basis: LockedTauBasis,
  mode: Higgs120ClosureMode,
  ph: PhaseComplex,
  p: readonly number[],
  targets: RunningFlavorTargets,
): number[] | null {
  const { yu, yd, ye, yD, mR } = assembleFull(basis, mode, ph, p)
  const invR = invMat3(mR)
  if (!invR) return null
  const mrRes = relativeDiffMat3(mulMat3(mR, invR), IDENTITY_MAT3)
  if (!Number.isFinite(mrRes) || mrRes > 1e-6) return null
  const mNu = scaleRealMat3(mulMat3(mulMat3(transposeMat3(yD), invR), yD), -1)
  const qO = evaluateQuarkObservables(yu, yd, targets)
  const lO = evaluateLeptonFromMajorana(ye, mNu, mrRes, targets)
  if (!qO || !lO) return null
  const sd = svd3x3RightUnitary(yd).singularValues
  const se = svd3x3RightUnitary(ye).singularValues
  const tgtL = FLAVOR_ANCHORS.leptonTargets
  return [
    (qO.mUpOverCharm - targets.mUpOverCharm) / (0.18 * targets.mUpOverCharm),
    (qO.mCharmOverTop - targets.mCharmOverTop) / (0.035 * targets.mCharmOverTop),
    (qO.mDownOverStrange - targets.mDownOverStrange) / (0.10 * targets.mDownOverStrange),
    (qO.mStrangeOverBottom - targets.mStrangeOverBottom) / (0.085 * targets.mStrangeOverBottom),
    (qO.vUs - targets.vUs) / (0.01 * targets.vUs),
    (qO.vCb - targets.vCb) / (0.02 * targets.vCb),
    (qO.vUb - targets.vUb) / (0.03 * targets.vUb),
    (qO.deltaCkmDegrees - targets.deltaCkmDegrees) / 2.2,
    (lO.electronOverMuon - targets.mElectronOverMuon) / (0.01 * targets.mElectronOverMuon),
    (lO.muonOverTau - targets.mMuonOverTau) / (0.01 * targets.mMuonOverTau),
    (lO.rNu - tgtL.rNuNormal) / 0.0008,
    (lO.sinSq12 - tgtL.sinSquaredTheta12) / 0.013,
    (lO.sinSq13 - tgtL.sinSquaredTheta13) / 0.0007,
    (lO.sinSq23 - tgtL.sinSquaredTheta23) / 0.021,
    (sd[2] / se[2] - targets.mBottomOverTau) / (0.05 * targets.mBottomOverTau),
    (se[1] / sd[1] - targets.mMuonOverStrange) / (0.08 * targets.mMuonOverStrange),
    (sd[0] / se[0] - targets.mDownOverElectron) / (0.10 * targets.mDownOverElectron),
    qO.jarlskogSigned <= 0 ? 15.0 : 0.0,
  ]
}

interface Eval17 {
  readonly qO: QuarkObservables8
  readonly lO: LeptonObservables6
  readonly bOverTau: number
  readonly muOverS: number
  readonly dOverE: number
  readonly chi2Seventeen: number
  readonly chi2FifteenIndep: number
  readonly rmsSeventeenPct: number
  readonly rmsFifteenIndepPct: number
}

function evalFull17(
  basis: LockedTauBasis,
  mode: Higgs120ClosureMode,
  ph: PhaseComplex,
  p: readonly number[],
  targets: RunningFlavorTargets,
): Eval17 | null {
  const { yu, yd, ye, yD, mR } = assembleFull(basis, mode, ph, p)
  const invR = invMat3(mR)
  if (!invR) return null
  const mrRes = relativeDiffMat3(mulMat3(mR, invR), IDENTITY_MAT3)
  if (!Number.isFinite(mrRes) || mrRes > 1e-6) return null
  const mNu = scaleRealMat3(mulMat3(mulMat3(transposeMat3(yD), invR), yD), -1)
  const qO = evaluateQuarkObservables(yu, yd, targets)
  const lO = evaluateLeptonFromMajorana(ye, mNu, mrRes, targets)
  if (!qO || !lO) return null
  const sd = svd3x3RightUnitary(yd).singularValues
  const se = svd3x3RightUnitary(ye).singularValues
  const bOverTau = sd[2] / se[2]
  const muOverS = se[1] / sd[1]
  const dOverE = sd[0] / se[0]
  const rBT = (bOverTau - targets.mBottomOverTau) / targets.mBottomOverTau
  const rMS = (muOverS - targets.mMuonOverStrange) / targets.mMuonOverStrange
  const rDE = (dOverE - targets.mDownOverElectron) / targets.mDownOverElectron
  const chi2Seventeen = qO.chi2EightObs + lO.chi2SixObs + (rBT / 0.05) ** 2 + (rMS / 0.08) ** 2 + (rDE / 0.10) ** 2
  const chi2FifteenIndep = qO.chi2EightObs + lO.chi2SixObs + (rBT / 0.05) ** 2
  const rmsSeventeenPct =
    Math.sqrt(
      (8 * (qO.rmsEightObsPct / 100) ** 2 + 6 * (lO.rmsSixObsPct / 100) ** 2 + rBT * rBT + rMS * rMS + rDE * rDE) / 17,
    ) * 100
  const rmsFifteenIndepPct =
    Math.sqrt((8 * (qO.rmsEightObsPct / 100) ** 2 + 6 * (lO.rmsSixObsPct / 100) ** 2 + rBT * rBT) / 15) * 100
  return { qO, lO, bOverTau, muOverS, dOverE, chi2Seventeen, chi2FifteenIndep, rmsSeventeenPct, rmsFifteenIndepPct }
}

function projectBoxLoose(raw: readonly number[], mode: Higgs120ClosureMode): number[] {
  const vevEnd = mode === 'PURE_10_126' ? 10 : mode === 'FULL_1_15' ? 14 : 12
  return raw.map((v, i) => (i >= 8 && i < vevEnd ? Math.max(-12.0, Math.min(12.0, v)) : Math.max(-4.0, Math.min(4.0, v))))
}

function projectBoxStrictO1(raw: readonly number[], mode: Higgs120ClosureMode): number[] {
  const vevEnd = mode === 'PURE_10_126' ? 10 : mode === 'FULL_1_15' ? 14 : 12
  return raw.map((v, i) => {
    if (i >= 8 && i < vevEnd) {
      const sgn = v < 0 ? -1 : 1
      return sgn * Math.min(12.0, Math.max(0.0005, Math.abs(v)))
    }
    return clampO1(v, 0.25, 4.0)
  })
}

function computeBgExactFull(
  basis: LockedTauBasis,
  mode: Higgs120ClosureMode,
  ph: PhaseComplex,
  p: readonly number[],
  targets: RunningFlavorTargets,
): { readonly bgUc: number; readonly bgEx: number; readonly bgAll: number; readonly worstExObs: string } {
  const ev0 = evalFull17(basis, mode, ph, p, targets)
  if (!ev0) return { bgUc: 1e9, bgEx: 1e9, bgAll: 1e9, worstExObs: 'none' }
  const eps = 1e-5
  let bgUc = 0
  let bgEx = 0
  let worstExObs = ''
  for (let i = 0; i < p.length; i += 1) {
    if (Math.abs(p[i]!) < 1e-12) continue
    const pp = [...p]
    const pm = [...p]
    pp[i] = p[i]! * (1 + eps)
    pm[i] = p[i]! * (1 - eps)
    const op = evalFull17(basis, mode, ph, pp, targets)
    const om = evalFull17(basis, mode, ph, pm, targets)
    if (!op || !om) continue
    const pairs: readonly [string, number, number, number][] = [
      ['u/c', op.qO.mUpOverCharm, om.qO.mUpOverCharm, ev0.qO.mUpOverCharm],
      ['c/t', op.qO.mCharmOverTop, om.qO.mCharmOverTop, ev0.qO.mCharmOverTop],
      ['d/s', op.qO.mDownOverStrange, om.qO.mDownOverStrange, ev0.qO.mDownOverStrange],
      ['s/b', op.qO.mStrangeOverBottom, om.qO.mStrangeOverBottom, ev0.qO.mStrangeOverBottom],
      ['Vus', op.qO.vUs, om.qO.vUs, ev0.qO.vUs],
      ['Vcb', op.qO.vCb, om.qO.vCb, ev0.qO.vCb],
      ['Vub', op.qO.vUb, om.qO.vUb, ev0.qO.vUb],
      ['dCKM', op.qO.deltaCkmDegrees, om.qO.deltaCkmDegrees, ev0.qO.deltaCkmDegrees],
      ['e/mu', op.lO.electronOverMuon, om.lO.electronOverMuon, ev0.lO.electronOverMuon],
      ['mu/tau', op.lO.muonOverTau, om.lO.muonOverTau, ev0.lO.muonOverTau],
      ['rNu', op.lO.rNu, om.lO.rNu, ev0.lO.rNu],
      ['s12', op.lO.sinSq12, om.lO.sinSq12, ev0.lO.sinSq12],
      ['s13', op.lO.sinSq13, om.lO.sinSq13, ev0.lO.sinSq13],
      ['s23', op.lO.sinSq23, om.lO.sinSq23, ev0.lO.sinSq23],
      ['b/t', op.bOverTau, om.bOverTau, ev0.bOverTau],
      ['mu/s', op.muOverS, om.muOverS, ev0.muOverS],
      ['d/e', op.dOverE, om.dOverE, ev0.dOverE],
    ]
    for (const [name, vp, vm, v0] of pairs) {
      const bg = Math.abs((vp - vm) / (2 * eps * Math.max(Math.abs(v0), 1e-12)))
      if (name === 'u/c') {
        if (bg > bgUc) bgUc = bg
      } else if (bg > bgEx) {
        bgEx = bg
        worstExObs = `${name}[p${i}]`
      }
    }
  }
  return { bgUc, bgEx, bgAll: Math.max(bgUc, bgEx), worstExObs }
}

// Fast naturalness surrogate for inner Nelder-Mead loops (exact BG_uc on Y_u, exact BG on d/e, e/mu, mu/s, b/t, and rNu on M_R!)
function computeBgSurrogateFast(
  basis: LockedTauBasis,
  mode: Higgs120ClosureMode,
  ph: PhaseComplex,
  p: readonly number[],
  ev0: Eval17,
  targets: RunningFlavorTargets,
): { readonly bgUc: number; readonly bgEx: number } {
  const eps = 2e-5
  let bgUc = 0
  let bgEx = 0
  const mrOffset = mode === 'FULL_1_15' ? 14 : 12
  const upIndices = mode === 'DOWN_1_15' ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  for (let i = 0; i < mrOffset; i += 1) {
    const val = p[i]!
    if (Math.abs(val) < 1e-12) continue
    const pp = [...p]
    const pm = [...p]
    pp[i] = val * (1 + eps)
    pm[i] = val * (1 - eps)
    const chP = assembleCharged(basis, mode, ph, pp)
    const chM = assembleCharged(basis, mode, ph, pm)
    if (upIndices.includes(i)) {
      const suP = svd3x3RightUnitary(chP.yu).singularValues
      const suM = svd3x3RightUnitary(chM.yu).singularValues
      const ucP = suP[0] / Math.max(suP[1], 1e-30)
      const ucM = suM[0] / Math.max(suM[1], 1e-30)
      const bg = Math.abs((ucP - ucM) / (2 * eps * Math.max(ev0.qO.mUpOverCharm, 1e-12)))
      if (bg > bgUc) bgUc = bg
    }
    const sdP = svd3x3RightUnitary(chP.yd).singularValues
    const sdM = svd3x3RightUnitary(chM.yd).singularValues
    const seP = svd3x3RightUnitary(chP.ye).singularValues
    const seM = svd3x3RightUnitary(chM.ye).singularValues
    const chObs: readonly [number, number, number][] = [
      [sdP[0] / seP[0], sdM[0] / seM[0], ev0.dOverE],
      [seP[0] / seP[1], seM[0] / seM[1], ev0.lO.electronOverMuon],
      [sdP[0] / sdP[1], sdM[0] / sdM[1], ev0.qO.mDownOverStrange],
      [sdP[2] / seP[2], sdM[2] / seM[2], ev0.bOverTau],
    ]
    for (const [vp, vm, v0] of chObs) {
      const bg = Math.abs((vp - vm) / (2 * eps * Math.max(v0, 1e-12)))
      if (bg > bgEx) bgEx = bg
    }
  }
  // Exact neutrino sensitivity wrt m1, m2 (only 4 Takagi calls instead of 28!)
  for (let i = mrOffset; i < p.length; i += 1) {
    const val = p[i]!
    if (Math.abs(val) < 1e-12) continue
    const pp = [...p]
    const pm = [...p]
    pp[i] = val * (1 + eps)
    pm[i] = val * (1 - eps)
    const op = evalFull17(basis, mode, ph, pp, targets)
    const om = evalFull17(basis, mode, ph, pm, targets)
    if (!op || !om) continue
    for (const [vp, vm, v0] of [
      [op.lO.rNu, om.lO.rNu, ev0.lO.rNu],
      [op.lO.sinSq13, om.lO.sinSq13, ev0.lO.sinSq13],
    ] as const) {
      const bg = Math.abs((vp - vm) / (2 * eps * Math.max(v0, 1e-12)))
      if (bg > bgEx) bgEx = bg
    }
  }
  return { bgUc, bgEx }
}

export interface CertifiedClosureRow {
  readonly benchmarkId: string
  readonly rgMode: 'ModeA' | 'ModeB'
  readonly deltaD: 15 | 16 | 17
  readonly vacuumId: string
  readonly vacuumFormula: string
  readonly bulkLabel: string
  readonly higgsMode: Higgs120ClosureMode
  readonly phaseLabel: string
  readonly naturalnessCap: number | null
  readonly parameterCount: number
  readonly dof17: number
  readonly dof15Indep: number
  readonly strictlyO1: boolean
  readonly minYukawa: number
  readonly maxYukawa: number
  readonly yukawaSpread: number
  readonly chi2Seventeen: number
  readonly chi2PerDof17: number
  readonly chi2FifteenIndep: number
  readonly chi2PerDof15: number
  readonly rmsSeventeenPct: number
  readonly rmsFifteenIndepPct: number
  readonly quarkRmsPct: number
  readonly leptonRmsPct: number
  readonly deltaCkmDegrees: number
  readonly physicalJckmPositive: boolean
  readonly deltaPmnsDegrees: number
  readonly sumMnuMeV: number
  readonly mBetaBetaMeV: number
  readonly mBetaBetaCrossCheckErr: number
  readonly bottomOverTau: number
  readonly muonOverStrange: number
  readonly downOverElectron: number
  readonly bgMuOverMc: number
  readonly bgExclMuMc: number
  readonly bgAll: number
  readonly worstExclBgLabel: string
  readonly takagiResidual: number
  readonly mrInvResidual: number
  readonly sl2zObsErr: number
  readonly vevSummary: string
  readonly observableSummary: string
  readonly params: readonly number[]
}

function certifyFullSolution(
  benchmarkId: string,
  rgMode: 'ModeA' | 'ModeB',
  deltaD: 15 | 16 | 17,
  vac: CertifiedLockedVacuum,
  layers: SectorBulkLayers,
  higgsMode: Higgs120ClosureMode,
  ph: DiscretePhaseConfig,
  naturalnessCap: number | null,
  paramsIn: readonly number[],
  targets: RunningFlavorTargets,
): CertifiedClosureRow {
  const params = projectBoxStrictO1(paramsIn, higgsMode)
  const phC = toPhaseComplex(ph)
  const basis0 = buildBasis(vac.tau, layers)
  const ev0 = evalFull17(basis0, higgsMode, phC, params, targets)!
  const bg = computeBgExactFull(basis0, higgsMode, phC, params, targets)

  // Uncached exact SL(2, Z) invariance across tau, -1/tau, and tau + 1
  const evS = evalFull17(buildBasis(divC(negC(ONE_C), vac.tau), layers), higgsMode, phC, params, targets)!
  const evT = evalFull17(buildBasis(addC(vac.tau, ONE_C), layers), higgsMode, phC, params, targets)!
  const sl2zObsErr = Math.max(
    Math.abs(evS.qO.vUs - ev0.qO.vUs) / Math.max(ev0.qO.vUs, 1e-6),
    Math.abs(evT.qO.vUs - ev0.qO.vUs) / Math.max(ev0.qO.vUs, 1e-6),
    Math.abs(evS.qO.mUpOverCharm - ev0.qO.mUpOverCharm) / Math.max(ev0.qO.mUpOverCharm, 1e-6),
    Math.abs(evT.qO.mUpOverCharm - ev0.qO.mUpOverCharm) / Math.max(ev0.qO.mUpOverCharm, 1e-6),
    Math.abs(evS.qO.jarlskogAbs - ev0.qO.jarlskogAbs) / Math.max(ev0.qO.jarlskogAbs, 1e-6),
    Math.abs(evT.qO.jarlskogAbs - ev0.qO.jarlskogAbs) / Math.max(ev0.qO.jarlskogAbs, 1e-6),
    Math.abs(evS.lO.sinSq12 - ev0.lO.sinSq12),
    Math.abs(evT.lO.sinSq12 - ev0.lO.sinSq12),
    Math.abs(evS.lO.rNu - ev0.lO.rNu) / Math.max(ev0.lO.rNu, 1e-6),
    Math.abs(evT.lO.rNu - ev0.lO.rNu) / Math.max(ev0.lO.rNu, 1e-6),
    Math.abs(evS.bOverTau - ev0.bOverTau) / Math.max(ev0.bOverTau, 1e-6),
    Math.abs(evT.bOverTau - ev0.bOverTau) / Math.max(ev0.bOverTau, 1e-6),
  )

  const vevEnd = higgsMode === 'FULL_1_15' ? 14 : 12
  const yukMags = [1]
  for (let i = 0; i < params.length; i += 1) {
    if (i < 8 || i >= vevEnd) yukMags.push(Math.abs(params[i]!))
  }
  const minYukawa = Math.min(...yukMags)
  const maxYukawa = Math.max(...yukMags)
  const strictlyO1 = minYukawa >= 0.249 && maxYukawa <= 4.001
  const yukawaSpread = maxYukawa / Math.max(minYukawa, 1e-12)

  const vevParts = [`s_d=${params[8]!.toFixed(3)}`, `r=${params[9]!.toFixed(3)}`]
  if (higgsMode === 'PS15_ONLY') {
    vevParts.push(`t15d=${params[10]!.toFixed(3)}`, `t15u=${params[11]!.toFixed(3)}`)
  } else if (higgsMode === 'DOWN_1_15') {
    vevParts.push(`t1d=${params[10]!.toFixed(3)}`, `t15d=${params[11]!.toFixed(3)}`)
  } else if (higgsMode === 'FULL_1_15') {
    vevParts.push(`t1d=${params[10]!.toFixed(3)}`, `t15d=${params[11]!.toFixed(3)}`, `t1u=${params[12]!.toFixed(3)}`, `t15u=${params[13]!.toFixed(3)}`)
  }

  const fmtRel = (name: string, val: number, tgt: number): string => {
    const pct = ((val - tgt) / Math.max(Math.abs(tgt), 1e-12)) * 100
    return `${name}=${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`
  }
  const observableSummary = [
    fmtRel('u/c', ev0.qO.mUpOverCharm, targets.mUpOverCharm),
    fmtRel('c/t', ev0.qO.mCharmOverTop, targets.mCharmOverTop),
    fmtRel('d/s', ev0.qO.mDownOverStrange, targets.mDownOverStrange),
    fmtRel('s/b', ev0.qO.mStrangeOverBottom, targets.mStrangeOverBottom),
    fmtRel('Vus', ev0.qO.vUs, targets.vUs),
    fmtRel('Vcb', ev0.qO.vCb, targets.vCb),
    fmtRel('Vub', ev0.qO.vUb, targets.vUb),
    fmtRel('dCKM', ev0.qO.deltaCkmDegrees, targets.deltaCkmDegrees),
    fmtRel('e/mu', ev0.lO.electronOverMuon, targets.mElectronOverMuon),
    fmtRel('mu/tau', ev0.lO.muonOverTau, targets.mMuonOverTau),
    fmtRel('rNu', ev0.lO.rNu, FLAVOR_ANCHORS.leptonTargets.rNuNormal),
    fmtRel('s12', ev0.lO.sinSq12, FLAVOR_ANCHORS.leptonTargets.sinSquaredTheta12),
    fmtRel('s13', ev0.lO.sinSq13, FLAVOR_ANCHORS.leptonTargets.sinSquaredTheta13),
    fmtRel('s23', ev0.lO.sinSq23, FLAVOR_ANCHORS.leptonTargets.sinSquaredTheta23),
    fmtRel('b/tau', ev0.bOverTau, targets.mBottomOverTau),
    fmtRel('mu/s', ev0.muOverS, targets.mMuonOverStrange),
    fmtRel('d/e', ev0.dOverE, targets.mDownOverElectron),
  ].join(' ')

  const pCount = params.length
  const dof17 = 17 - pCount
  const dof15Indep = 15 - pCount
  return {
    benchmarkId,
    rgMode,
    deltaD,
    vacuumId: vac.id,
    vacuumFormula: vac.formula,
    bulkLabel: layers.label,
    higgsMode,
    phaseLabel: ph.label,
    naturalnessCap,
    parameterCount: pCount,
    dof17,
    dof15Indep,
    strictlyO1,
    minYukawa,
    maxYukawa,
    yukawaSpread,
    chi2Seventeen: ev0.chi2Seventeen,
    chi2PerDof17: ev0.chi2Seventeen / Math.max(1, dof17),
    chi2FifteenIndep: ev0.chi2FifteenIndep,
    chi2PerDof15: ev0.chi2FifteenIndep / Math.max(1, dof15Indep),
    rmsSeventeenPct: ev0.rmsSeventeenPct,
    rmsFifteenIndepPct: ev0.rmsFifteenIndepPct,
    quarkRmsPct: ev0.qO.rmsEightObsPct,
    leptonRmsPct: ev0.lO.rmsSixObsPct,
    deltaCkmDegrees: ev0.qO.deltaCkmDegrees,
    physicalJckmPositive: ev0.qO.jarlskogSigned > 0,
    deltaPmnsDegrees: ev0.lO.deltaCpDegrees,
    sumMnuMeV: ev0.lO.sumMnuMeV,
    mBetaBetaMeV: ev0.lO.mBetaBetaMeV,
    mBetaBetaCrossCheckErr: ev0.lO.mBetaBetaCrossCheckErr,
    bottomOverTau: ev0.bOverTau,
    muonOverStrange: ev0.muOverS,
    downOverElectron: ev0.dOverE,
    bgMuOverMc: bg.bgUc,
    bgExclMuMc: bg.bgEx,
    bgAll: bg.bgAll,
    worstExclBgLabel: bg.worstExObs,
    takagiResidual: ev0.lO.takagiResidual,
    mrInvResidual: ev0.lO.mrInvResidual,
    sl2zObsErr,
    vevSummary: vevParts.join(', '),
    observableSummary,
    params,
  }
}

// =================================================================================================
// SECTION 4: GENUINE GLOBAL MULTI-START SCAN (ALL 16 VACUA, BOTH BULKS, ALL 36 Z[z12], MULTI-s_d)
// =================================================================================================

interface GlobalScanCandidate {
  readonly vac: CertifiedLockedVacuum
  readonly layers: SectorBulkLayers
  readonly mode: Higgs120ClosureMode
  readonly ph: DiscretePhaseConfig
  readonly chi2Seventeen: number
  readonly vec: number[]
}

export interface GlobalScanSummary {
  readonly rgMode: 'ModeA' | 'ModeB'
  readonly higgsMode: Higgs120ClosureMode
  readonly totalConfigsScanned: number
  readonly totalLmRuns: number
  readonly chargedBasinsUnder25: number
  readonly fullBasinsUnder25: number
  readonly topRows: readonly CertifiedClosureRow[]
  readonly topCandidates: readonly GlobalScanCandidate[]
}

function runGlobalMultiStartScan(
  rgMode: 'ModeA' | 'ModeB',
  higgsMode: Higgs120ClosureMode,
  targets: RunningFlavorTargets,
  vacua: readonly CertifiedLockedVacuum[],
  idPrefix: string,
  topKeep: number,
): GlobalScanSummary {
  const bulks: readonly SectorBulkLayers[] = [
    { n10: 5, n5bar: 2, n1: 8, label: '(5,2,8)' },
    { n10: 5, n5bar: 3, n1: 7, label: '(5,3,7)' },
  ]
  // Exact 6 distinct Z[zeta_12] phases mod pi (12x12 = 144 exact classes with signed s_d, r!)
  const z12Angles: readonly { readonly name: string; readonly rad: number }[] = [
    { name: '0', rad: 0 },
    { name: 'pi/6', rad: Math.PI / 6 },
    { name: 'pi/3', rad: Math.PI / 3 },
    { name: 'pi/2', rad: Math.PI / 2 },
    { name: '-pi/3', rad: -Math.PI / 3 },
    { name: '-pi/6', rad: -Math.PI / 6 },
  ]
  const antiStyles =
    higgsMode === 'DOWN_1_15'
      ? [
          { name: '(0,-pi/2)', a1d: 0, a15d: -Math.PI / 2, a1u: 0, a15u: 0 },
          { name: '(0,0)', a1d: 0, a15d: 0, a1u: 0, a15u: 0 },
        ]
      : [
          { name: '15=(pi/2,pi/2)', a1d: 0, a15d: Math.PI / 2, a1u: 0, a15u: Math.PI / 2 },
          { name: '15=(0,0)', a1d: 0, a15d: 0, a1u: 0, a15u: 0 },
        ]

  const minusVacua = vacua.filter((v) => v.cpSign === '-')
  const vacByKey = new Map<string, CertifiedLockedVacuum>()
  for (const v of vacua) vacByKey.set(`${v.familyKey}|${v.cpSign}`, v)

  // Stage 1: Broad screening across ALL 16 vacua (8 CP- + exact CP+ reflection) x 2 bulks x 36 Z[z12] x 2 anti
  interface ChargedHit {
    readonly vac: CertifiedLockedVacuum
    readonly layers: SectorBulkLayers
    readonly ph: DiscretePhaseConfig
    readonly chi2Ch: number
    readonly vec: number[]
    readonly rawVac: CertifiedLockedVacuum
    readonly rawPh: DiscretePhaseConfig
  }
  const chHits: ChargedHit[] = []
  let totalConfigsScanned = 0
  let totalLmRuns = 0

  const stage1Starts: readonly (readonly number[])[] =
    higgsMode === 'PS15_ONLY'
      ? [
          [0.85, -0.45, 0.95, -0.70, 2.00, -1.30, 1.80, -1.30, 0.28, -0.50, 0.15, 0.15],
          [1.10, -0.60, 1.15, 0.80, -1.70, 1.10, -1.60, 1.10, 0.18, -0.75, -0.15, 0.15],
        ]
      : [
          [0.85, -0.45, 0.95, -0.70, 2.00, -1.30, 1.80, -1.30, 0.28, -0.50, 0.15, 0.15],
          [1.10, -0.60, 1.15, 0.80, -1.70, 1.10, -1.60, 1.10, 0.18, -0.75, -0.15, 0.15],
          [0.90, -0.50, 1.00, -0.75, 1.80, -1.20, 1.50, -1.10, -0.10, 1.50, -0.08, 0.08],
        ]

  for (const vac of minusVacua) {
    for (const bulk of bulks) {
      const basis = buildBasis(vac.tau, bulk)
      for (const ad of z12Angles) {
        for (const au of z12Angles) {
          for (const anti of antiStyles) {
            totalConfigsScanned += 2 // CP- and CP+ twins covered simultaneously
            const phCfg: DiscretePhaseConfig = {
              label: `ad=${ad.name}, au=${au.name}, 120=${anti.name}`,
              alphaDRad: ad.rad,
              alphaURad: au.rad,
              alpha120Ps1DRad: anti.a1d,
              alpha120Ps15DRad: anti.a15d,
              alpha120Ps1URad: anti.a1u,
              alpha120Ps15URad: anti.a15u,
            }
            const phC = toPhaseComplex(phCfg)
            let bestCost = 1e12
            let bestRaw: number[] = []
            for (const s0 of stage1Starts) {
              totalLmRuns += 1
              const rLm = levenbergMarquardt(
                s0,
                (x) => chargedResidualsFast(basis, higgsMode, phC, x, targets),
                (x) => projectBoxLoose(x, higgsMode),
                higgsMode === 'PS15_ONLY' ? 12 : 15,
              )
              if (rLm.cost < bestCost) {
                bestCost = rLm.cost
                bestRaw = rLm.x
              }
            }
            if (bestCost < 48) {
              const xFin = projectBoxStrictO1(
                levenbergMarquardt(
                  projectBoxStrictO1(bestRaw, higgsMode),
                  (x) => chargedResidualsFast(basis, higgsMode, phC, x, targets),
                  (x) => projectBoxStrictO1(x, higgsMode),
                  14,
                ).x,
                higgsMode,
              )
              const resArr = chargedResidualsFast(basis, higgsMode, phC, xFin, targets)
              const { yu, yd } = assembleCharged(basis, higgsMode, phC, xFin)
              const qO = evaluateQuarkObservables(yu, yd, targets)
              if (resArr && qO) {
                const chi2Ch = resArr.slice(0, 13).reduce((acc, v) => acc + v * v, 0)
                if (chi2Ch < 25) {
                  const flip = qO.jarlskogSigned < 0
                  const physVac = flip ? vacByKey.get(`${vac.familyKey}|+`)! : vac
                  const fmtNeg = (n: string, r: number): string =>
                    r === 0 ? '0' : n.startsWith('-') ? n.slice(1) : `-${n}`
                  const flipAntiLabel = (n: string): string => {
                    if (n === '(0,-pi/2)') return '(0,+pi/2)'
                    if (n === '15=(pi/2,pi/2)') return '15=(-pi/2,-pi/2)'
                    return n
                  }
                  const physPh: DiscretePhaseConfig = flip
                    ? {
                        label: `ad=${fmtNeg(ad.name, ad.rad)}, au=${fmtNeg(au.name, au.rad)}, 120=${flipAntiLabel(anti.name)}`,
                        alphaDRad: -ad.rad,
                        alphaURad: -au.rad,
                        alpha120Ps1DRad: -anti.a1d,
                        alpha120Ps15DRad: -anti.a15d,
                        alpha120Ps1URad: -anti.a1u,
                        alpha120Ps15URad: -anti.a15u,
                      }
                    : phCfg
                  chHits.push({ vac: physVac, layers: bulk, ph: physPh, chi2Ch, vec: xFin, rawVac: vac, rawPh: phCfg })
                }
              }
            }
          }
        }
      }
    }
  }
  chHits.sort((a, b) => a.chi2Ch - b.chi2Ch)

  // Stage 1B: Multi-branch s_d escape sweep {+-0.05, +-0.08, +-0.12, +-0.18, +-0.28} on top 14 configs
  const extraHits: ChargedHit[] = [...chHits]
  const sdBranches = [-0.28, -0.18, -0.12, -0.08, -0.05, 0.05, 0.08, 0.12, 0.18, 0.28]
  for (const hit of chHits.slice(0, 12)) {
    const basis = buildBasis(hit.vac.tau, hit.layers)
    const phC = toPhaseComplex(hit.ph)
    for (const sd0 of sdBranches) {
      totalLmRuns += 1
      const s0 = [
        0.90, -0.50, 1.00, -0.75,
        1.80, -1.20, 1.50, -1.10,
        sd0, sd0 < 0 ? 1.2 : -0.65,
        0.10, -0.10,
      ]
      const rLm = levenbergMarquardt(
        s0,
        (x) => chargedResidualsFast(basis, higgsMode, phC, x, targets),
        (x) => projectBoxStrictO1(x, higgsMode),
        14,
      )
      if (rLm.cost < 20) {
        const xFin = projectBoxStrictO1(rLm.x, higgsMode)
        const resArr = chargedResidualsFast(basis, higgsMode, phC, xFin, targets)
        const { yu, yd } = assembleCharged(basis, higgsMode, phC, xFin)
        const qO = evaluateQuarkObservables(yu, yd, targets)
        if (resArr && qO && qO.jarlskogSigned > 0) {
          const chi2Ch = resArr.slice(0, 13).reduce((acc, v) => acc + v * v, 0)
          if (chi2Ch < 15) {
            extraHits.push({ ...hit, chi2Ch, vec: xFin })
          }
        }
      }
    }
  }
  extraHits.sort((a, b) => a.chi2Ch - b.chi2Ch)

  // Deduplicate by (vacId, bulk, phaseLabel, s_d rounded to 0.05) and run Stage 2 full 17-obs closure!
  const seen = new Set<string>()
  const uniqueHits: ChargedHit[] = []
  for (const h of extraHits) {
    const key = `${h.vac.id}|${h.layers.label}|${h.ph.label}|${Math.round(h.vec[8]! * 20)}`
    if (seen.has(key)) continue
    seen.add(key)
    uniqueHits.push(h)
    if (uniqueHits.length >= 65) break
  }

  const mrGrid = [-3.4, -2.0, -1.1, -0.55, -0.3, 0.3, 0.55, 1.1, 2.0, 3.4]
  const rawWinners: GlobalScanCandidate[] = []
  for (const hit of uniqueHits) {
    const basis = buildBasis(hit.vac.tau, hit.layers)
    const phC = toPhaseComplex(hit.ph)
    const mrTop: { readonly m1: number; readonly m2: number; readonly sc: number }[] = []
    for (const m1 of mrGrid) {
      for (const m2 of mrGrid) {
        const ev = evalFull17(basis, higgsMode, phC, [...hit.vec, m1, m2], targets)
        if (ev) mrTop.push({ m1, m2, sc: ev.lO.chi2SixObs })
      }
    }
    mrTop.sort((a, b) => a.sc - b.sc)
    let bestChi2 = 1e12
    let bestVec: number[] = []
    for (const mr0 of mrTop.slice(0, 2)) {
      const rLm = levenbergMarquardt(
        [...hit.vec, mr0.m1, mr0.m2],
        (x) => fullResiduals17(basis, higgsMode, phC, x, targets),
        (x) => projectBoxStrictO1(x, higgsMode),
        32,
      )
      const x14 = projectBoxStrictO1(rLm.x, higgsMode)
      const ev = evalFull17(basis, higgsMode, phC, x14, targets)
      if (ev && ev.qO.jarlskogSigned > 0 && ev.chi2Seventeen < bestChi2) {
        bestChi2 = ev.chi2Seventeen
        bestVec = x14
      }
    }
    if (bestVec.length === 14 && bestChi2 < 25) {
      rawWinners.push({ vac: hit.vac, layers: hit.layers, mode: higgsMode, ph: hit.ph, chi2Seventeen: bestChi2, vec: bestVec })
    }
  }
  rawWinners.sort((a, b) => a.chi2Seventeen - b.chi2Seventeen)

  // Deduplicate final winners by (vacId, bulk, phaseLabel) and deep-polish top candidates to exact local convergence
  const seenWin = new Set<string>()
  const uniqueWinners: GlobalScanCandidate[] = []
  for (const w of rawWinners) {
    const k = `${w.vac.id}|${w.layers.label}|${w.ph.label}`
    if (seenWin.has(k)) continue
    seenWin.add(k)
    uniqueWinners.push(w)
  }

  const deepPolished: GlobalScanCandidate[] = uniqueWinners.slice(0, topKeep).map((w) => {
    const basis = buildBasis(w.vac.tau, w.layers)
    const phC = toPhaseComplex(w.ph)
    const rDeep = levenbergMarquardt(
      w.vec,
      (x) => fullResiduals17(basis, higgsMode, phC, x, targets),
      (x) => projectBoxStrictO1(x, higgsMode),
      70,
    )
    const xDeep = projectBoxStrictO1(rDeep.x, higgsMode)
    const ev = evalFull17(basis, higgsMode, phC, xDeep, targets)
    if (ev && ev.qO.jarlskogSigned > 0 && ev.chi2Seventeen < w.chi2Seventeen) {
      return { ...w, chi2Seventeen: ev.chi2Seventeen, vec: xDeep }
    }
    return w
  })
  deepPolished.sort((a, b) => a.chi2Seventeen - b.chi2Seventeen)

  const topRows = deepPolished.map((w, idx) =>
    certifyFullSolution(
      `${idPrefix}${idx + 1}`,
      rgMode,
      16,
      w.vac,
      w.layers,
      higgsMode,
      w.ph,
      null,
      w.vec,
      targets,
    ),
  )

  return {
    rgMode,
    higgsMode,
    totalConfigsScanned,
    totalLmRuns,
    chargedBasinsUnder25: chHits.length,
    fullBasinsUnder25: uniqueWinners.length,
    topRows,
    topCandidates: deepPolished,
  }
}

// =================================================================================================
// SECTION 5: SIMULTANEOUS NATURALNESS PARETO FRONTIER (Delta_BG_uc AND Delta_BG_ex < 50)
// =================================================================================================

export interface NaturalnessParetoCurve {
  readonly curveLabel: string
  readonly rgMode: 'ModeA' | 'ModeB'
  readonly vacuumId: string
  readonly bulkLabel: string
  readonly phaseLabel: string
  readonly points: readonly CertifiedClosureRow[]
  readonly bestNaturalUnder50: CertifiedClosureRow | null
}

function buildNaturalnessParetoCurve(
  curveIdPrefix: string,
  curveLabel: string,
  rgMode: 'ModeA' | 'ModeB',
  vac: CertifiedLockedVacuum,
  layers: SectorBulkLayers,
  higgsMode: Higgs120ClosureMode,
  ph: DiscretePhaseConfig,
  initVec: readonly number[],
  targets: RunningFlavorTargets,
  caps: readonly number[],
): NaturalnessParetoCurve {
  const basis = buildBasis(vac.tau, layers)
  const phC = toPhaseComplex(ph)
  const vevEnd = higgsMode === 'FULL_1_15' ? 14 : 12
  let cur = projectBoxStrictO1(initVec, higgsMode)

  const points: CertifiedClosureRow[] = []
  points.push(certifyFullSolution(`${curveIdPrefix}-U`, rgMode, 16, vac, layers, higgsMode, ph, null, cur, targets))

  for (const cap of caps) {
    const obj = (raw: readonly number[]): number => {
      const cl = projectBoxStrictO1(raw, higgsMode)
      const ev = evalFull17(basis, higgsMode, phC, cl, targets)
      if (!ev) return 1e9
      let pen = 0
      for (let i = 0; i < raw.length; i += 1) {
        const m = Math.abs(raw[i]!)
        if (i >= 8 && i < vevEnd) {
          if (m > 12.0) pen += 1e5 * (m - 12.0) ** 2
          if (m < 0.0005) pen += 1e5 * (0.0005 - m) ** 2
        } else {
          if (m > 4.0) pen += 1e7 * (m - 4.0) ** 2
          if (m < 0.25) pen += 1e7 * (0.25 - m) ** 2
        }
      }
      if (ev.qO.jarlskogSigned <= 0) pen += 200
      const bg = computeBgSurrogateFast(basis, higgsMode, phC, cl, ev, targets)
      if (bg.bgUc > cap) pen += 80 * ((bg.bgUc - cap) / cap) ** 2
      if (bg.bgEx > cap) pen += 80 * ((bg.bgEx - cap) / cap) ** 2
      return ev.chi2Seventeen + pen
    }
    for (const sc of [0.06, 0.02, 0.006]) {
      const rNm = nelderMead(
        cur,
        cur.map((z) => Math.max(Math.abs(z) * sc, 0.0015)),
        520,
        obj,
      )
      cur = projectBoxStrictO1(rNm.x, higgsMode)
    }
    points.push(certifyFullSolution(`${curveIdPrefix}-${cap}`, rgMode, 16, vac, layers, higgsMode, ph, cap, cur, targets))
  }

  const under50 = points.filter((p) => p.bgMuOverMc < 50 && p.bgExclMuMc < 50)
  under50.sort((a, b) => a.chi2Seventeen - b.chi2Seventeen)
  return {
    curveLabel,
    rgMode,
    vacuumId: vac.id,
    bulkLabel: layers.label,
    phaseLabel: ph.label,
    points,
    bestNaturalUnder50: under50[0] ?? null,
  }
}

// =================================================================================================
// SECTION 6: FULL 120(1+15) COMPARISON & M_PS DISCRETE SHELL SENSITIVITY (Delta_D = 15, 16, 17)
// =================================================================================================

function polishFull120FromDown14(
  benchmarkId: string,
  rgMode: 'ModeA' | 'ModeB',
  vac: CertifiedLockedVacuum,
  layers: SectorBulkLayers,
  downPh: DiscretePhaseConfig,
  downVec14: readonly number[],
  targets: RunningFlavorTargets,
): CertifiedClosureRow {
  const fullPh: DiscretePhaseConfig = {
    label: `${downPh.label}, u120=(0,0)`,
    alphaDRad: downPh.alphaDRad,
    alphaURad: downPh.alphaURad,
    alpha120Ps1DRad: downPh.alpha120Ps1DRad,
    alpha120Ps15DRad: downPh.alpha120Ps15DRad,
    alpha120Ps1URad: 0,
    alpha120Ps15URad: 0,
  }
  const basis = buildBasis(vac.tau, layers)
  const phC = toPhaseComplex(fullPh)
  const init16 = [
    ...downVec14.slice(0, 12),
    0.005,
    -0.005,
    downVec14[12]!,
    downVec14[13]!,
  ]
  const rLm = levenbergMarquardt(
    init16,
    (x) => fullResiduals17(basis, 'FULL_1_15', phC, x, targets),
    (x) => projectBoxStrictO1(x, 'FULL_1_15'),
    35,
  )
  return certifyFullSolution(benchmarkId, rgMode, 16, vac, layers, 'FULL_1_15', fullPh, null, rLm.x, targets)
}

function runShellSensitivityForWinner(
  idPrefix: string,
  rgMode: 'ModeA' | 'ModeB',
  vac: CertifiedLockedVacuum,
  layers: SectorBulkLayers,
  ph: DiscretePhaseConfig,
  seedVec: readonly number[],
  shells: readonly DiscreteShellRgRow[],
  naturalnessCap: number | null,
): readonly CertifiedClosureRow[] {
  const basis = buildBasis(vac.tau, layers)
  const phC = toPhaseComplex(ph)
  const out: CertifiedClosureRow[] = []
  for (const sh of shells) {
    const targets = rgMode === 'ModeA' ? sh.modeATargets : sh.modeBTargets
    let cur = projectBoxStrictO1(
      levenbergMarquardt(
        seedVec,
        (x) => fullResiduals17(basis, 'DOWN_1_15', phC, x, targets),
        (x) => projectBoxStrictO1(x, 'DOWN_1_15'),
        35,
      ).x,
      'DOWN_1_15',
    )
    if (naturalnessCap !== null) {
      const cap = naturalnessCap
      const obj = (raw: readonly number[]): number => {
        const cl = projectBoxStrictO1(raw, 'DOWN_1_15')
        const ev = evalFull17(basis, 'DOWN_1_15', phC, cl, targets)
        if (!ev) return 1e9
        let pen = 0
        for (let i = 0; i < raw.length; i += 1) {
          const m = Math.abs(raw[i]!)
          if (i >= 8 && i < 12) {
            if (m > 12.0) pen += 1e5 * (m - 12.0) ** 2
            if (m < 0.0005) pen += 1e5 * (0.0005 - m) ** 2
          } else {
            if (m > 4.0) pen += 1e7 * (m - 4.0) ** 2
            if (m < 0.25) pen += 1e7 * (0.25 - m) ** 2
          }
        }
        if (ev.qO.jarlskogSigned <= 0) pen += 200
        const bg = computeBgSurrogateFast(basis, 'DOWN_1_15', phC, cl, ev, targets)
        if (bg.bgUc > cap) pen += 80 * ((bg.bgUc - cap) / cap) ** 2
        if (bg.bgEx > cap) pen += 80 * ((bg.bgEx - cap) / cap) ** 2
        return ev.chi2Seventeen + pen
      }
      for (const sc of [0.05, 0.015]) {
        const rNm = nelderMead(
          cur,
          cur.map((z) => Math.max(Math.abs(z) * sc, 0.0015)),
          420,
          obj,
        )
        cur = projectBoxStrictO1(rNm.x, 'DOWN_1_15')
      }
    }
    out.push(
      certifyFullSolution(
        `${idPrefix}-D${sh.deltaD}${naturalnessCap !== null ? 'N' : ''}`,
        rgMode,
        sh.deltaD,
        vac,
        layers,
        'DOWN_1_15',
        ph,
        naturalnessCap,
        cur,
        targets,
      ),
    )
  }
  return out
}

// =================================================================================================
// MASTER ORCHESTRATOR
// =================================================================================================

export interface TwoStepPsGlobalBasinClosureReport {
  readonly certifiedVacua: readonly CertifiedLockedVacuum[]
  readonly rgShells: readonly DiscreteShellRgRow[]
  readonly rgDeltaD16CrossCheckErr: number
  readonly modeADown14Scan: GlobalScanSummary
  readonly modeBDown14Scan: GlobalScanSummary
  readonly modeAPs15OnlyScan: GlobalScanSummary
  readonly full120Comparisons: readonly CertifiedClosureRow[]
  readonly paretoCurves: readonly NaturalnessParetoCurve[]
  readonly shellSensitivityRows: readonly CertifiedClosureRow[]
  readonly headlineModeAWinner: CertifiedClosureRow
  readonly headlineModeANaturalWinner: CertifiedClosureRow
  readonly headlineModeBWinner: CertifiedClosureRow
  readonly headlineModeBNaturalWinner: CertifiedClosureRow
  readonly elapsedSeconds: number
}

export function runTwoStepPsGlobalBasinClosureLab(): TwoStepPsGlobalBasinClosureReport {
  const t0 = performance.now()
  const certifiedVacua = certifyLockedVacuaCatalog()
  const canonicalRg: TwoStepPsRgTargetsReport = computeTwoStepPatiSalamTargets()
  const { shells: rgShells, crossCheckDeltaD16MaxErr: rgDeltaD16CrossCheckErr } =
    computeTwoStepRgForDiscreteShells(canonicalRg)

  const shell16 = rgShells.find((s) => s.deltaD === 16)!
  const modeADown14Scan = runGlobalMultiStartScan('ModeA', 'DOWN_1_15', shell16.modeATargets, certifiedVacua, 'GA', 6)
  const modeBDown14Scan = runGlobalMultiStartScan('ModeB', 'DOWN_1_15', shell16.modeBTargets, certifiedVacua, 'GB', 6)
  const modeAPs15OnlyScan = runGlobalMultiStartScan('ModeA', 'PS15_ONLY', shell16.modeATargets, certifiedVacua, 'GP', 4)

  const bestA = modeADown14Scan.topCandidates[0]!
  const bestB = modeBDown14Scan.topCandidates[0]!
  const bestA528 = modeADown14Scan.topCandidates.find((c) => c.layers.label === '(5,2,8)') ?? null
  const bestBAlt =
    modeBDown14Scan.topCandidates.find(
      (c, idx) => idx > 0 && (modeBDown14Scan.topRows[idx]?.bgAll ?? 1e9) < 120,
    ) ??
    modeBDown14Scan.topCandidates[1] ??
    null

  // Full 120(1+15) (p = 16) comparison directly on the Mode A and Mode B winners
  const full120Comparisons: readonly CertifiedClosureRow[] = [
    polishFull120FromDown14('FA-16', 'ModeA', bestA.vac, bestA.layers, bestA.ph, bestA.vec, shell16.modeATargets),
    polishFull120FromDown14('FB-16', 'ModeB', bestB.vac, bestB.layers, bestB.ph, bestB.vec, shell16.modeBTargets),
  ]

  // Simultaneous Naturalness Pareto frontiers (BG_uc < 50 AND BG_ex < 50)
  const paretoModeA = buildNaturalnessParetoCurve(
    'PA',
    `Mode A Winner (${bestA.vac.id}, ${bestA.layers.label})`,
    'ModeA',
    bestA.vac,
    bestA.layers,
    'DOWN_1_15',
    bestA.ph,
    bestA.vec,
    shell16.modeATargets,
    [90, 60, 45, 38, 30],
  )
  const paretoCurvesList: NaturalnessParetoCurve[] = [paretoModeA]
  if (bestA528 && bestA528 !== bestA) {
    paretoCurvesList.push(
      buildNaturalnessParetoCurve(
        'PA528',
        `Mode A (5,2,8) Basin (${bestA528.vac.id}, ${bestA528.layers.label})`,
        'ModeA',
        bestA528.vac,
        bestA528.layers,
        'DOWN_1_15',
        bestA528.ph,
        bestA528.vec,
        shell16.modeATargets,
        [90, 60, 45, 35],
      ),
    )
  }
  const paretoModeB = buildNaturalnessParetoCurve(
    'PB',
    `Mode B Winner (${bestB.vac.id}, ${bestB.layers.label})`,
    'ModeB',
    bestB.vac,
    bestB.layers,
    'DOWN_1_15',
    bestB.ph,
    bestB.vec,
    shell16.modeBTargets,
    [90, 60, 45, 38, 30],
  )
  paretoCurvesList.push(paretoModeB)
  if (bestBAlt && bestBAlt !== bestB) {
    paretoCurvesList.push(
      buildNaturalnessParetoCurve(
        'PB2',
        `Mode B Natural Basin (${bestBAlt.vac.id}, ${bestBAlt.layers.label})`,
        'ModeB',
        bestBAlt.vac,
        bestBAlt.layers,
        'DOWN_1_15',
        bestBAlt.ph,
        bestBAlt.vec,
        shell16.modeBTargets,
        [55, 45, 38, 30],
      ),
    )
  }
  const paretoCurves: readonly NaturalnessParetoCurve[] = paretoCurvesList

  // Discrete M_PS shell sensitivity (Delta_D = 15, 16, 17 -> 5.105e11, 1.95e11, 7.448e10 GeV)
  const shellSensitivityRows: readonly CertifiedClosureRow[] = [
    ...runShellSensitivityForWinner('SA', 'ModeA', bestA.vac, bestA.layers, bestA.ph, bestA.vec, rgShells, null),
    ...runShellSensitivityForWinner(
      'SA',
      'ModeA',
      bestA.vac,
      bestA.layers,
      bestA.ph,
      paretoModeA.bestNaturalUnder50?.params ?? bestA.vec,
      rgShells,
      45,
    ),
    ...runShellSensitivityForWinner('SB', 'ModeB', bestB.vac, bestB.layers, bestB.ph, bestB.vec, rgShells, null),
  ]

  const headlineModeAWinner = modeADown14Scan.topRows[0]!
  const headlineModeANaturalWinner = paretoModeA.bestNaturalUnder50 ?? paretoModeA.points[paretoModeA.points.length - 1]!
  const headlineModeBWinner = modeBDown14Scan.topRows[0]!
  const allModeBNat = paretoCurves
    .filter((c) => c.rgMode === 'ModeB' && c.bestNaturalUnder50 !== null)
    .map((c) => c.bestNaturalUnder50!)
    .sort((a, b) => a.chi2Seventeen - b.chi2Seventeen)
  const headlineModeBNaturalWinner =
    allModeBNat[0] ?? paretoModeB.bestNaturalUnder50 ?? paretoModeB.points[paretoModeB.points.length - 1]!

  const elapsedSeconds = (performance.now() - t0) / 1000
  return {
    certifiedVacua,
    rgShells,
    rgDeltaD16CrossCheckErr,
    modeADown14Scan,
    modeBDown14Scan,
    modeAPs15OnlyScan,
    full120Comparisons,
    paretoCurves,
    shellSensitivityRows,
    headlineModeAWinner,
    headlineModeANaturalWinner,
    headlineModeBWinner,
    headlineModeBNaturalWinner,
    elapsedSeconds,
  }
}
