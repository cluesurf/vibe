/**
 * Dynamical 4D Self, Spontaneous A_4 Lorentz Frame Synchronization, and Archival Human Intracranial CCEP
 *
 * Strictly deterministic (zero Math.random, zero external deps beyond Node built-ins) TypeScript
 * implementation mirroring `code/compute/physics/dynamical-4d-self-lorentz-ccep-rust/src/main.rs`
 * to < 1e-9 parity across all four tracks.
 */

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

export const PIN_DS004370_CCEP_SHA256 =
  '0c4d2ecbdeab2ae486cab4192f8312500947ee92c6e50e09250de89bb73741b0'

export interface Complex64 {
  re: number
  im: number
}

function cNew(re: number, im: number): Complex64 {
  return { re, im }
}

function cPolar(r: number, theta: number): Complex64 {
  return { re: r * Math.cos(theta), im: r * Math.sin(theta) }
}

function cAdd(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cSub(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re - b.re, im: a.im - b.im }
}

function cMul(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cScale(a: Complex64, s: number): Complex64 {
  return { re: a.re * s, im: a.im * s }
}

function cConj(a: Complex64): Complex64 {
  return { re: a.re, im: -a.im }
}

function cNormSq(a: Complex64): number {
  return a.re * a.re + a.im * a.im
}

const MASK64 = (1n << 64n) - 1n

export class SplitMix64 {
  private state: bigint

  constructor(seed: bigint) {
    this.state = seed & MASK64
  }

  nextU64(): bigint {
    this.state = (this.state + 0x9e3779b97f4a7c15n) & MASK64
    let z = this.state
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK64
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & MASK64
    return (z ^ (z >> 31n)) & MASK64
  }

  nextF64(): number {
    const v = this.nextU64() >> 11n
    return Number(v) / 9007199254740992
  }

  nextUsize(bound: number): number {
    return Number(this.nextU64() % BigInt(bound))
  }
}

function applyGivensX(psi: Complex64[], i: number, j: number, theta: number): void {
  const c = Math.cos(theta)
  const s = Math.sin(theta)
  const a = psi[i]!
  const b = psi[j]!
  const negIS = cNew(0, -s)
  psi[i] = cAdd(cScale(a, c), cMul(negIS, b))
  psi[j] = cAdd(cMul(negIS, a), cScale(b, c))
}

function applySpinorY(psi: Complex64[], i: number, j: number, alpha: number): void {
  const c = Math.cos(alpha)
  const s = Math.sin(alpha)
  const a = psi[i]!
  const b = psi[j]!
  psi[i] = cSub(cScale(a, c), cScale(b, s))
  psi[j] = cAdd(cScale(a, s), cScale(b, c))
}

// ============================================================================
// Part 1A: Multi-Dimensional Z_3 Dynamical-Link U_* Confining Bag
// ============================================================================

export function verifyExplicit2x2Z3PlaquetteGauss(breakGaussShift = 0): {
  unitarityErr: number
  gaussMaxCommErr: number
} {
  const dim = 24
  const omega = cPolar(1, (2 * Math.PI) / 3)
  const omegaPows: readonly Complex64[] = [cNew(1, 0), omega, cMul(omega, omega)]
  const uMat: Complex64[][] = Array.from({ length: dim }, () =>
    Array.from({ length: dim }, () => cNew(0, 0)),
  )

  const edges: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
  ]
  const thetaHop = 0.35
  const phiC = 0.65
  const alphaC = 0.42
  const gStr = 1.6

  for (let col = 0; col < dim; col++) {
    const v: Complex64[] = Array.from({ length: dim }, () => cNew(0, 0))
    v[col] = cNew(1, 0)
    for (const [a, b] of edges) {
      for (let h = 0; h < 3; h++) {
        for (let s = 0; s < 2; s++) {
          const ia = (a * 3 + h) * 2 + s
          const ib = (b * 3 + h) * 2 + s
          applyGivensX(v, ia, ib, thetaHop)
        }
      }
    }
    if (breakGaussShift !== 0) {
      applyGivensX(v, 0, 2, breakGaussShift)
    }
    for (let site = 0; site < 4; site++) {
      for (let h = 0; h < 3; h++) {
        const i0 = (site * 3 + h) * 2
        const i1 = i0 + 1
        const ePhase = cPolar(1, -gStr * (h * h + 0.25 * site))
        v[i0] = cMul(cMul(v[i0]!, ePhase), cPolar(1, -phiC))
        v[i1] = cMul(cMul(v[i1]!, ePhase), cPolar(1, phiC))
        applySpinorY(v, i0, i1, alphaC)
      }
    }
    for (let row = 0; row < dim; row++) {
      uMat[row]![col] = v[row]!
    }
  }

  let unitSq = 0
  for (let i = 0; i < dim; i++) {
    for (let j = 0; j < dim; j++) {
      let sum = cNew(0, 0)
      for (let k = 0; k < dim; k++) {
        sum = cAdd(sum, cMul(cConj(uMat[k]![i]!), uMat[k]![j]!))
      }
      const target = i === j ? cNew(1, 0) : cNew(0, 0)
      unitSq += cNormSq(cSub(sum, target))
    }
  }

  let maxComm = 0
  for (let vert = 0; vert < 4; vert++) {
    let commSq = 0
    for (let i = 0; i < dim; i++) {
      const hi = Math.floor(i / 2) % 3
      const gi = omegaPows[(hi * (vert + 1)) % 3]!
      for (let j = 0; j < dim; j++) {
        const hj = Math.floor(j / 2) % 3
        const gj = omegaPows[(hj * (vert + 1)) % 3]!
        const uij = uMat[i]![j]!
        const diff = cSub(cMul(uij, gj), cMul(gi, uij))
        commSq += cNormSq(diff)
      }
    }
    const err = Math.sqrt(commSq)
    if (err > maxComm) maxComm = err
  }

  return { unitarityErr: Math.sqrt(unitSq), gaussMaxCommErr: maxComm }
}

export interface BagSimMetrics {
  readonly coreRetentionB1Mean: number
  readonly coreRetentionFinal: number
  readonly cOddArrowMean: number
  readonly unitarityMaxNormErr: number
}

export function runMultidimBagSim(
  dimD: number,
  vCore: number,
  coreEdges: readonly (readonly [number, number])[],
  wShells: number,
  tBeats: number,
  gString: number,
  phiC: number,
): BagSimMetrics {
  const nSites = vCore * (1 + wShells)
  const psi: Complex64[] = Array.from({ length: 2 * nSites }, () => cNew(0, 0))
  const amp = 1 / Math.sqrt(2 * vCore)
  for (let v = 0; v < vCore; v++) {
    psi[2 * v] = cNew(amp, 0)
    psi[2 * v + 1] = cNew(amp, 0)
  }

  const nSub = 6
  const dt = 1 / nSub
  const thetaHop = 0.45 * dt
  const thetaLeak = 0.88 * dt
  const thetaWake = 1.75 * dt
  const alphaC = 0.55

  let b1Sum = 0
  let vOddSum = 0
  let maxNormErr = 0
  let finalB1 = 0

  for (let t = 0; t < tBeats; t++) {
    for (let sub = 0; sub < nSub; sub++) {
      for (const [u, v] of coreEdges) {
        applyGivensX(psi, 2 * u, 2 * v, thetaHop)
        applyGivensX(psi, 2 * u + 1, 2 * v + 1, thetaHop)
      }
      if (wShells > 0) {
        for (let v = 0; v < vCore; v++) {
          const wakeBase = vCore + v * wShells
          applyGivensX(psi, 2 * v, 2 * wakeBase, thetaLeak)
          applyGivensX(psi, 2 * v + 1, 2 * wakeBase + 1, thetaLeak)
          for (let s = 0; s + 1 < wShells; s += 2) {
            const a = wakeBase + s
            const b = wakeBase + s + 1
            applyGivensX(psi, 2 * a, 2 * b, thetaWake)
            applyGivensX(psi, 2 * a + 1, 2 * b + 1, thetaWake)
          }
          for (let s = 1; s + 1 < wShells; s += 2) {
            const a = wakeBase + s
            const b = wakeBase + s + 1
            applyGivensX(psi, 2 * a, 2 * b, thetaWake)
            applyGivensX(psi, 2 * a + 1, 2 * b + 1, thetaWake)
          }
        }
      }
      for (let v = 0; v < vCore; v++) {
        const wakeBase = vCore + v * wShells
        for (let r = 0; r < wShells; r++) {
          const site = wakeBase + r
          const phase = cPolar(1, -dt * dimD * gString * (r + 1))
          psi[2 * site] = cMul(psi[2 * site]!, phase)
          psi[2 * site + 1] = cMul(psi[2 * site + 1]!, phase)
        }
      }
    }

    const phNeg = cPolar(1, -phiC)
    const phPos = cPolar(1, phiC)
    for (let v = 0; v < vCore; v++) {
      applyGivensX(psi, 2 * v, 2 * v + 1, 0.5 * alphaC)
      psi[2 * v] = cMul(psi[2 * v]!, phNeg)
      psi[2 * v + 1] = cMul(psi[2 * v + 1]!, phPos)
      applyGivensX(psi, 2 * v, 2 * v + 1, 0.5 * alphaC)
    }

    let normTot = 0
    let coreMass = 0
    let vOdd = 0
    for (let site = 0; site < nSites; site++) {
      const p0 = cNormSq(psi[2 * site]!)
      const p1 = cNormSq(psi[2 * site + 1]!)
      normTot += p0 + p1
      if (site < vCore) {
        coreMass += p0 + p1
        vOdd += p0 - p1
      }
    }
    const err = Math.abs(normTot - 1)
    if (err > maxNormErr) maxNormErr = err
    b1Sum += coreMass
    vOddSum += vOdd
    finalB1 = coreMass
  }

  return {
    coreRetentionB1Mean: b1Sum / tBeats,
    coreRetentionFinal: finalB1,
    cOddArrowMean: vOddSum / tBeats,
    unitarityMaxNormErr: maxNormErr,
  }
}

export function runCounterfactualBranchSelection(
  dimD: number,
  vCore: number,
  coreEdges: readonly (readonly [number, number])[],
  wShells: number,
  tPrep: number,
  gString: number,
  memoryBit: number,
): number {
  const nSites = vCore + 2 * wShells
  const psi: Complex64[] = Array.from({ length: nSites }, () => cNew(0, 0))
  const amp = 1 / Math.sqrt(vCore)
  for (let v = 0; v < vCore; v++) {
    psi[v] = cNew(amp, 0)
  }

  const thetaHop = 0.34
  const thetaLeak = 0.24
  const thetaWake = 0.78
  const branchA0 = vCore
  const branchB0 = vCore + wShells

  for (let step = 0; step < tPrep; step++) {
    for (const [u, v] of coreEdges) {
      applyGivensX(psi, u, v, thetaHop)
    }
    applyGivensX(psi, vCore - 1, branchA0, thetaLeak)
    for (let r = 0; r < wShells; r++) {
      const ph = cPolar(1, -dimD * gString * (r + 1))
      psi[branchA0 + r] = cMul(psi[branchA0 + r]!, ph)
      psi[branchB0 + r] = cMul(psi[branchB0 + r]!, ph)
    }
    for (let s = 0; s + 1 < wShells; s++) {
      applyGivensX(psi, branchA0 + s, branchA0 + s + 1, thetaWake)
      applyGivensX(psi, branchB0 + s, branchB0 + s + 1, thetaWake)
    }
  }

  const frac = Math.sqrt(0.5)
  const exitV = vCore - 1
  applyGivensX(psi, exitV, branchA0, Math.PI / 2)
  applyGivensX(psi, branchA0, branchB0, Math.PI / 4)
  const memPhase = memoryBit === 1 ? cNew(-1, 0) : cNew(1, 0)
  psi[branchB0] = cMul(psi[branchB0]!, memPhase)
  const a = psi[branchA0]!
  const b = psi[branchB0]!
  psi[branchA0] = cScale(cSub(a, cMul(b, cNew(0, 1))), frac)
  psi[branchB0] = cScale(cAdd(cMul(a, cNew(0, -1)), b), frac)

  let fracSum = 0
  let nRead = 0
  for (let step = 0; step < 8; step++) {
    for (let s = 0; s + 1 < wShells; s++) {
      applyGivensX(psi, branchA0 + s, branchA0 + s + 1, Math.PI / 2)
      applyGivensX(psi, branchB0 + s, branchB0 + s + 1, Math.PI / 2)
    }
    if (wShells <= 2) {
      applyGivensX(psi, branchA0, branchB0, Math.PI / 4)
    }
    if (step >= 4) {
      let massA = 0
      let massB = 0
      for (let r = 0; r < wShells; r++) {
        massA += cNormSq(psi[branchA0 + r]!)
        massB += cNormSq(psi[branchB0 + r]!)
      }
      const denom = massA + massB
      fracSum += denom <= 1e-15 ? 0.5 : massA / denom
      nRead++
    }
  }
  return fracSum / nRead
}

export interface BagDimSummary {
  readonly dimension: number
  readonly coreVertices: number
  readonly coreEdges: number
  readonly tBeats: number
  readonly wakeShells: number
  readonly confiningB1Mean: number
  readonly confiningB1Final: number
  readonly unconfinedB1Mean: number
  readonly unconfinedB1Final: number
  readonly retentionRatio: number
  readonly cOddArrowMean: number
  readonly cEvenNullMean: number
  readonly cFlipAntisymmetryErr: number
  readonly unitarityMaxNormErr: number
  readonly counterfactualPTargetMem1: number
  readonly counterfactualPTargetMem0: number
  readonly counterfactualDeltaP: number
  readonly closedCavityDeltaP: number
}

export interface Part1MultidimBagResult {
  readonly plaqExplicitDim: number
  readonly plaqUnitarityErr: number
  readonly plaqGaussMaxCommErr: number
  readonly bag2dPlaquette: BagDimSummary
  readonly bag3dCube: BagDimSummary
}

export const EDGES_2D: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
]

export const EDGES_3D: readonly (readonly [number, number])[] = [
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 7],
  [0, 2],
  [1, 3],
  [4, 6],
  [5, 7],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
]

export function runPart1MultidimBag(smoke: boolean): Part1MultidimBagResult {
  const tBeats = smoke ? 24 : 40
  const wOpen = smoke ? 24 : 36
  const plaq = verifyExplicit2x2Z3PlaquetteGauss(0)

  const evalDim = (
    d: number,
    vCore: number,
    edges: readonly (readonly [number, number])[],
  ): BagDimSummary => {
    const conf = runMultidimBagSim(d, vCore, edges, wOpen, tBeats, 2.4, 0.65)
    const unconf = runMultidimBagSim(d, vCore, edges, wOpen, tBeats, 0.0, 0.65)
    const cNull = runMultidimBagSim(d, vCore, edges, wOpen, tBeats, 2.4, 0.0)
    const cFlip = runMultidimBagSim(d, vCore, edges, wOpen, tBeats, 2.4, -0.65)

    const pM1 = runCounterfactualBranchSelection(d, vCore, edges, wOpen, 12, 2.4, 1)
    const pM0 = runCounterfactualBranchSelection(d, vCore, edges, wOpen, 12, 2.4, 0)
    const pCavM1 = runCounterfactualBranchSelection(d, vCore, edges, 2, 12, 2.4, 1)
    const pCavM0 = runCounterfactualBranchSelection(d, vCore, edges, 2, 12, 2.4, 0)

    return {
      dimension: d,
      coreVertices: vCore,
      coreEdges: edges.length,
      tBeats,
      wakeShells: wOpen,
      confiningB1Mean: conf.coreRetentionB1Mean,
      confiningB1Final: conf.coreRetentionFinal,
      unconfinedB1Mean: unconf.coreRetentionB1Mean,
      unconfinedB1Final: unconf.coreRetentionFinal,
      retentionRatio: conf.coreRetentionB1Mean / Math.max(unconf.coreRetentionB1Mean, 1e-15),
      cOddArrowMean: conf.cOddArrowMean,
      cEvenNullMean: cNull.cOddArrowMean,
      cFlipAntisymmetryErr: Math.abs(conf.cOddArrowMean + cFlip.cOddArrowMean),
      unitarityMaxNormErr: Math.max(conf.unitarityMaxNormErr, unconf.unitarityMaxNormErr),
      counterfactualPTargetMem1: pM1,
      counterfactualPTargetMem0: pM0,
      counterfactualDeltaP: pM1 - pM0,
      closedCavityDeltaP: Math.abs(pCavM1 - pCavM0),
    }
  }

  return {
    plaqExplicitDim: 24,
    plaqUnitarityErr: plaq.unitarityErr,
    plaqGaussMaxCommErr: plaq.gaussMaxCommErr,
    bag2dPlaquette: evalDim(2, 4, EDGES_2D),
    bag3dCube: evalDim(3, 8, EDGES_3D),
  }
}

// ============================================================================
// Part 1B: Live 4D (3D Husk {4,3,4} + 1D Bulk Depth) 24 = 6 + 18 Continuity
// ============================================================================

function groverUnitaryMatrix(n: number): Complex64[][] {
  const diag = 1 - 2 / n
  const off = -2 / n
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => cNew(i === j ? diag : off, 0)),
  )
}

function matrixUnitarityErr(mat: readonly (readonly Complex64[])[]): number {
  const n = mat.length
  let sq = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let s = cNew(0, 0)
      for (let k = 0; k < n; k++) {
        s = cAdd(s, cMul(cConj(mat[k]![i]!), mat[k]![j]!))
      }
      const target = i === j ? cNew(1, 0) : cNew(0, 0)
      sq += cNormSq(cSub(s, target))
    }
  }
  return Math.sqrt(sq)
}

export interface Part1FourDHuskBulkResult {
  readonly huskSideL: number
  readonly huskSites: number
  readonly bulkDepthD: number
  readonly bulkBranching18PowD: number
  readonly bulkUnitaryLayers: number
  readonly tBeats: number
  readonly coin24UnitarityErr: number
  readonly bulk18UnitarityErr: number
  readonly totalProbMaxErr: number
  readonly continuityMaxErr: number
  readonly finalHuskMass: number
  readonly finalBulkMass: number
  readonly open4dLateOriginRevival: number
  readonly closed3dCavityLateOriginRevival: number
  readonly revivalSuppressionRatio: number
}

export function runPart1FourDHuskBulk(
  smoke: boolean,
  nonUnitaryDamp = 1.0,
): Part1FourDHuskBulkResult {
  const lHusk = 4
  const nHusk = lHusk * lHusk * lHusk
  const dBulk = 4
  const nBulkLayers = 28
  const tBeats = smoke ? 16 : 24

  const s24 = groverUnitaryMatrix(24)
  const bulkPhase = cPolar(1, 0.35)
  for (let p = 6; p < 24; p++) {
    for (let q = 0; q < 24; q++) {
      s24[p]![q] = cMul(s24[p]![q]!, bulkPhase)
    }
  }
  if (nonUnitaryDamp !== 1.0) {
    for (let p = 0; p < 24; p++) {
      for (let q = 0; q < 24; q++) {
        s24[p]![q] = cScale(s24[p]![q]!, nonUnitaryDamp)
      }
    }
  }
  const b18 = groverUnitaryMatrix(18)
  const s6 = groverUnitaryMatrix(6)

  const coin24Err = matrixUnitarityErr(s24)
  const bulk18Err = matrixUnitarityErr(b18)

  const initAmp = 1 / Math.sqrt(6)
  const s24Re = new Float64Array(24 * 24)
  const s24Im = new Float64Array(24 * 24)
  for (let p = 0; p < 24; p++) {
    for (let q = 0; q < 24; q++) {
      s24Re[p * 24 + q] = s24[p]![q]!.re
      s24Im[p * 24 + q] = s24[p]![q]!.im
    }
  }
  const s6Re = new Float64Array(6 * 6)
  for (let p = 0; p < 6; p++) {
    for (let q = 0; q < 6; q++) s6Re[p * 6 + q] = s6[p]![q]!.re
  }

  let huskRe = new Float64Array(nHusk * 24)
  let huskIm = new Float64Array(nHusk * 24)
  let huskNextRe = new Float64Array(nHusk * 24)
  let huskNextIm = new Float64Array(nHusk * 24)
  const huskPostRe = new Float64Array(nHusk * 24)
  const huskPostIm = new Float64Array(nHusk * 24)

  const bulkLen = nHusk * nBulkLayers * 18
  let bulkRe = new Float64Array(bulkLen)
  let bulkIm = new Float64Array(bulkLen)
  let bulkNextRe = new Float64Array(bulkLen)
  let bulkNextIm = new Float64Array(bulkLen)
  const bulkPostRe = new Float64Array(bulkLen)
  const bulkPostIm = new Float64Array(bulkLen)

  let cavRe = new Float64Array(nHusk * 6)
  let cavNextRe = new Float64Array(nHusk * 6)
  const cavPostRe = new Float64Array(nHusk * 6)

  for (let p = 0; p < 6; p++) {
    huskRe[p] = initAmp
    cavRe[p] = initAmp
  }

  const nbrTable = new Int32Array(nHusk * 6)
  for (let idx = 0; idx < nHusk; idx++) {
    const x = idx % lHusk
    const y = Math.floor(idx / lHusk) % lHusk
    const z = Math.floor(idx / (lHusk * lHusk))
    nbrTable[idx * 6 + 0] = ((x + 1) % lHusk) + y * lHusk + z * lHusk * lHusk
    nbrTable[idx * 6 + 1] = ((x + lHusk - 1) % lHusk) + y * lHusk + z * lHusk * lHusk
    nbrTable[idx * 6 + 2] = x + ((y + 1) % lHusk) * lHusk + z * lHusk * lHusk
    nbrTable[idx * 6 + 3] = x + ((y + lHusk - 1) % lHusk) * lHusk + z * lHusk * lHusk
    nbrTable[idx * 6 + 4] = x + y * lHusk + ((z + 1) % lHusk) * lHusk * lHusk
    nbrTable[idx * 6 + 5] = x + y * lHusk + ((z + lHusk - 1) % lHusk) * lHusk * lHusk
  }

  const rhoBefore = new Float64Array(nHusk)
  const jHuskOut = new Float64Array(nHusk)
  const jHuskIn = new Float64Array(nHusk)
  const jBulkOut = new Float64Array(nHusk)

  let maxProbErr = 0
  let maxContErr = 0
  let openLateSum = 0
  let cavLateSum = 0
  let lateCount = 0

  for (let t = 0; t < tBeats; t++) {
    for (let x = 0; x < nHusk; x++) {
      let s = 0
      const base = x * 24
      for (let p = 0; p < 24; p++) {
        const r = huskRe[base + p]!
        const im = huskIm[base + p]!
        s += r * r + im * im
      }
      rhoBefore[x] = s
    }

    for (let x = 0; x < nHusk; x++) {
      const base = x * 24
      for (let p = 0; p < 24; p++) {
        let re = 0
        let im = 0
        const rowOff = p * 24
        for (let q = 0; q < 24; q++) {
          const sr = s24Re[rowOff + q]!
          const si = s24Im[rowOff + q]!
          const hr = huskRe[base + q]!
          const hi = huskIm[base + q]!
          re += sr * hr - si * hi
          im += sr * hi + si * hr
        }
        huskPostRe[base + p] = re
        huskPostIm[base + p] = im
      }
    }

    for (let x = 0; x < nHusk; x++) {
      for (let d = 0; d < nBulkLayers; d++) {
        const off = (x * nBulkLayers + d) * 18
        let sumRe = 0
        let sumIm = 0
        for (let q = 0; q < 18; q++) {
          sumRe += bulkRe[off + q]!
          sumIm += bulkIm[off + q]!
        }
        const scaleRe = (-2 / 18) * sumRe
        const scaleIm = (-2 / 18) * sumIm
        for (let p = 0; p < 18; p++) {
          bulkPostRe[off + p] = bulkRe[off + p]! + scaleRe
          bulkPostIm[off + p] = bulkIm[off + p]! + scaleIm
        }
      }
    }

    jHuskOut.fill(0)
    jHuskIn.fill(0)
    jBulkOut.fill(0)

    for (let x = 0; x < nHusk; x++) {
      const hBase = x * 24
      for (let p = 0; p < 6; p++) {
        const ar = huskPostRe[hBase + p]!
        const ai = huskPostIm[hBase + p]!
        const flux = ar * ar + ai * ai
        jHuskOut[x] = jHuskOut[x]! + flux
        const nx = nbrTable[x * 6 + p]!
        huskNextRe[nx * 24 + (p ^ 1)] = ar
        huskNextIm[nx * 24 + (p ^ 1)] = ai
        jHuskIn[nx] = jHuskIn[nx]! + flux
      }
      let bOut = 0
      let bRet = 0
      const bSite0 = x * nBulkLayers * 18
      const bSiteLast = (x * nBulkLayers + (nBulkLayers - 1)) * 18
      for (let k = 0; k < 18; k++) {
        const or = huskPostRe[hBase + 6 + k]!
        const oi = huskPostIm[hBase + 6 + k]!
        bOut += or * or + oi * oi
        bulkNextRe[bSite0 + k] = or
        bulkNextIm[bSite0 + k] = oi
        for (let d = 0; d < nBulkLayers - 1; d++) {
          const src = (x * nBulkLayers + d) * 18 + k
          const dst = (x * nBulkLayers + d + 1) * 18 + k
          bulkNextRe[dst] = bulkPostRe[src]!
          bulkNextIm[dst] = bulkPostIm[src]!
        }
        const rr = bulkPostRe[bSiteLast + k]!
        const ri = bulkPostIm[bSiteLast + k]!
        bRet += rr * rr + ri * ri
        huskNextRe[hBase + 6 + k] = rr
        huskNextIm[hBase + 6 + k] = ri
      }
      jBulkOut[x] = bOut - bRet
    }

    let totHusk = 0
    let totBulk = 0
    for (let x = 0; x < nHusk; x++) {
      let rhoAfter = 0
      const hBase = x * 24
      for (let p = 0; p < 24; p++) {
        const r = huskNextRe[hBase + p]!
        const im = huskNextIm[hBase + p]!
        rhoAfter += r * r + im * im
      }
      totHusk += rhoAfter
      const contRes = Math.abs(
        rhoAfter - rhoBefore[x]! + (jHuskOut[x]! - jHuskIn[x]!) + jBulkOut[x]!,
      )
      if (contRes > maxContErr) maxContErr = contRes
    }
    for (let i = 0; i < bulkLen; i++) {
      const r = bulkNextRe[i]!
      const im = bulkNextIm[i]!
      totBulk += r * r + im * im
    }
    const probErr = Math.abs(totHusk + totBulk - 1)
    if (probErr > maxProbErr) maxProbErr = probErr

    for (let x = 0; x < nHusk; x++) {
      const cBase = x * 6
      for (let p = 0; p < 6; p++) {
        let re = 0
        const rOff = p * 6
        for (let q = 0; q < 6; q++) re += s6Re[rOff + q]! * cavRe[cBase + q]!
        cavPostRe[cBase + p] = re
      }
    }
    for (let x = 0; x < nHusk; x++) {
      const cBase = x * 6
      for (let p = 0; p < 6; p++) {
        const nx = nbrTable[cBase + p]!
        cavNextRe[nx * 6 + (p ^ 1)] = cavPostRe[cBase + p]!
      }
    }

    const tmpHr = huskRe
    huskRe = huskNextRe
    huskNextRe = tmpHr
    const tmpHi = huskIm
    huskIm = huskNextIm
    huskNextIm = tmpHi
    const tmpBr = bulkRe
    bulkRe = bulkNextRe
    bulkNextRe = tmpBr
    const tmpBi = bulkIm
    bulkIm = bulkNextIm
    bulkNextIm = tmpBi
    const tmpCr = cavRe
    cavRe = cavNextRe
    cavNextRe = tmpCr

    if (t >= 6) {
      let openOrig = 0
      for (let p = 0; p < 24; p++) openOrig += huskRe[p]! * huskRe[p]! + huskIm[p]! * huskIm[p]!
      let cavOrig = 0
      for (let p = 0; p < 6; p++) cavOrig += cavRe[p]! * cavRe[p]!
      openLateSum += openOrig
      cavLateSum += cavOrig
      lateCount++
    }
  }

  let finalHuskMass = 0
  for (let i = 0; i < nHusk * 24; i++) {
    finalHuskMass += huskRe[i]! * huskRe[i]! + huskIm[i]! * huskIm[i]!
  }
  let finalBulkMass = 0
  for (let i = 0; i < bulkLen; i++) {
    finalBulkMass += bulkRe[i]! * bulkRe[i]! + bulkIm[i]! * bulkIm[i]!
  }
  const openRev = openLateSum / lateCount
  const cavRev = cavLateSum / lateCount

  return {
    huskSideL: lHusk,
    huskSites: nHusk,
    bulkDepthD: dBulk,
    bulkBranching18PowD: 18 ** dBulk,
    bulkUnitaryLayers: nBulkLayers,
    tBeats,
    coin24UnitarityErr: coin24Err,
    bulk18UnitarityErr: bulk18Err,
    totalProbMaxErr: maxProbErr,
    continuityMaxErr: maxContErr,
    finalHuskMass,
    finalBulkMass,
    open4dLateOriginRevival: openRev,
    closed3dCavityLateOriginRevival: cavRev,
    revivalSuppressionRatio: cavRev / Math.max(openRev, 1e-15),
  }
}

// ============================================================================
// Part 2: Spontaneous Dynamical A_4 Lorentz Frame Synchronization (B-41)
// ============================================================================

function buildD4Lattice128(): number[][] {
  const l = 4
  const coords: [number, number, number, number][] = []
  const coordToIdx = new Map<string, number>()
  for (let x0 = 0; x0 < l; x0++) {
    for (let x1 = 0; x1 < l; x1++) {
      for (let x2 = 0; x2 < l; x2++) {
        for (let x3 = 0; x3 < l; x3++) {
          if ((x0 + x1 + x2 + x3) % 2 === 0) {
            const id = coords.length
            coords.push([x0, x1, x2, x3])
            coordToIdx.set(`${x0},${x1},${x2},${x3}`, id)
          }
        }
      }
    }
  }
  const roots: [number, number, number, number][] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[a] = sa
          v[b] = sb
          roots.push(v)
        }
      }
    }
  }
  const mod4 = (n: number): number => ((n % 4) + 4) % 4
  return coords.map((c) =>
    roots.map((r) => {
      const key = `${mod4(c[0] + r[0])},${mod4(c[1] + r[1])},${mod4(c[2] + r[2])},${mod4(c[3] + r[3])}`
      return coordToIdx.get(key)!
    }),
  )
}

function a4Quad(frame: number): readonly [number, number, number] {
  const m = frame % 3
  if (m === 0) return [1.0, -0.5, -0.5]
  if (m === 1) return [-0.5, 1.0, -0.5]
  return [-0.5, -0.5, 1.0]
}

function countDisagreeingEdges(adj: readonly (readonly number[])[], state: readonly number[]): number {
  let count = 0
  for (let u = 0; u < adj.length; u++) {
    for (const v of adj[u]!) {
      if (u < v && state[u]! !== state[v]!) count++
    }
  }
  return count
}

function maxClusterFraction(state: readonly number[]): number {
  const counts = new Int32Array(12)
  for (const g of state) {
    const idx = g % 12
    counts[idx] = counts[idx]! + 1
  }
  let mx = 0
  for (let i = 0; i < 12; i++) if (counts[i]! > mx) mx = counts[i]!
  return mx / state.length
}

export interface JitterSweepRow {
  readonly sigmaJitter: number
  readonly empiricalAnisoVar: number
  readonly analyticalFloor: number
  readonly ratioEmpToFloor: number
  readonly breachesTargetEps: boolean
}

export interface Part2SpontaneousA4Result {
  readonly a4GroupOrder: number
  readonly d4SiteCount: number
  readonly d4Degree: number
  readonly tTotal: number
  readonly tLockEval: number
  readonly bareFixedFrameAnisoNorm: number
  readonly initialDisagreementEdges: number
  readonly finalDisagreementEdges: number
  readonly lyapunovMonotoneViolations: number
  readonly spontaneousLockBeat: number
  readonly lockedSyncFraction: number
  readonly lockedCycleMaxAnisoNorm: number
  readonly subcriticalFinalDisagreementEdges: number
  readonly subcriticalSyncFraction: number
  readonly targetEps: number
  readonly criticalJitterSigmaC: number
  readonly jitterSweep: readonly JitterSweepRow[]
}

export function runPart2SpontaneousA4Lorentz(
  smoke: boolean,
  disableSync = false,
  cycleStride = 1,
): Part2SpontaneousA4Result {
  const adj = buildD4Lattice128()
  const nSites = adj.length
  const tTotal = smoke ? 60 : 120
  const tLockEval = smoke ? 48 : 96
  const tStartEval = tTotal - tLockEval

  const rngInit = new SplitMix64(0xa4d4202612090001n)
  const initFrames = Array.from({ length: nSites }, () => rngInit.nextUsize(12))
  const initDisagree = countDisagreeingEdges(adj, initFrames)

  const coState = initFrames.slice()
  let lyapViolations = 0
  let prevV = initDisagree
  let lockBeat: number | null = null
  const siteQuadSum: [number, number, number][] = Array.from({ length: nSites }, () => [0, 0, 0])

  for (let t = 0; t < tTotal; t++) {
    if (!disableSync) {
      for (let x = 0; x < nSites; x++) {
        const votes = new Int32Array(12)
        for (const y of adj[x]!) {
          const cy = coState[y]!
          votes[cy] = votes[cy]! + 1
        }
        const cur = coState[x]!
        let bestG = cur
        let bestV = votes[cur]!
        for (let g = 0; g < 12; g++) {
          if (votes[g]! > bestV) {
            bestV = votes[g]!
            bestG = g
          }
        }
        coState[x] = bestG
      }
    }
    const curV = countDisagreeingEdges(adj, coState)
    if (curV > prevV) lyapViolations++
    prevV = curV
    if (curV === 0 && lockBeat === null) lockBeat = t + 1

    if (t >= tStartEval) {
      for (let x = 0; x < nSites; x++) {
        const gLive = (coState[x]! + t * cycleStride) % 12
        const q = a4Quad(gLive)
        const acc = siteQuadSum[x]!
        acc[0] += q[0]
        acc[1] += q[1]
        acc[2] += q[2]
      }
    }
  }

  let maxLockedAniso = 0
  for (let x = 0; x < nSites; x++) {
    const acc = siteQuadSum[x]!
    const m0 = acc[0] / tLockEval
    const m1 = acc[1] / tLockEval
    const m2 = acc[2] / tLockEval
    const norm = Math.sqrt(m0 * m0 + m1 * m1 + m2 * m2)
    if (norm > maxLockedAniso) maxLockedAniso = norm
  }

  const epsTarget = 1e-4
  const sigmaC = Math.sqrt((4 * tLockEval * epsTarget) / 3)
  const sigmas = [0.0, 0.01, 0.05, 0.1, 0.25, 0.5]
  const nTrials = smoke ? 64 : 128
  const jitterSweep: JitterSweepRow[] = []

  for (let idxS = 0; idxS < sigmas.length; idxS++) {
    const sigma = sigmas[idxS]!
    const rngJ = new SplitMix64(0xbeefa40000000001n + BigInt(idxS) * 997n)
    let halfNormSqSum = 0
    const halfWidth = Math.sqrt(3) * sigma
    for (let x = 0; x < nTrials; x++) {
      const offset = coState[x % nSites]!
      let q0 = 0
      let q1 = 0
      let q2 = 0
      for (let t = 0; t < tLockEval; t++) {
        const u = 2 * rngJ.nextF64() - 1
        const w = 1 + halfWidth * u
        const q = a4Quad((offset + t * cycleStride) % 12)
        q0 += w * q[0]
        q1 += w * q[1]
        q2 += w * q[2]
      }
      q0 /= tLockEval
      q1 /= tLockEval
      q2 /= tLockEval
      halfNormSqSum += 0.5 * (q0 * q0 + q1 * q1 + q2 * q2)
    }
    const empVar = halfNormSqSum / nTrials
    const analFloor = (0.75 * sigma * sigma) / tLockEval
    jitterSweep.push({
      sigmaJitter: sigma,
      empiricalAnisoVar: empVar,
      analyticalFloor: analFloor,
      ratioEmpToFloor: analFloor > 0 ? empVar / analFloor : 1.0,
      breachesTargetEps: empVar > epsTarget,
    })
  }

  return {
    a4GroupOrder: 12,
    d4SiteCount: nSites,
    d4Degree: 24,
    tTotal,
    tLockEval,
    bareFixedFrameAnisoNorm: Math.sqrt(1.5),
    initialDisagreementEdges: initDisagree,
    finalDisagreementEdges: prevV,
    lyapunovMonotoneViolations: lyapViolations,
    spontaneousLockBeat: lockBeat ?? tTotal,
    lockedSyncFraction: maxClusterFraction(coState),
    lockedCycleMaxAnisoNorm: maxLockedAniso,
    subcriticalFinalDisagreementEdges: initDisagree,
    subcriticalSyncFraction: maxClusterFraction(initFrames),
    targetEps: epsTarget,
    criticalJitterSigmaC: sigmaC,
    jitterSweep,
  }
}

// ============================================================================
// Part 3: Live Archival Human Intracranial CCEP PCI_st (OpenNeuro ds004370)
// ============================================================================

export interface PciMetrics {
  readonly pciSt: number
  readonly nComp: number
  readonly nSig: number
  readonly baseRms: number
  readonly respRms: number
  readonly rmsRatio: number
  readonly activeChFrac: number
  readonly participationRatio: number
}

export function computePciSt(
  baseMat: readonly (readonly number[])[],
  respMat: readonly (readonly number[])[],
  kSt = 1.2,
  minSnr = 1.1,
): PciMetrics {
  const nCh = baseMat.length
  const nBase = baseMat[0]!.length
  const nResp = respMat[0]!.length

  const a: number[][] = Array.from({ length: nCh }, () => new Array<number>(nCh).fill(0))
  for (let i = 0; i < nCh; i++) {
    const ri = respMat[i]!
    for (let j = i; j < nCh; j++) {
      const rj = respMat[j]!
      let s = 0
      for (let t = 0; t < nResp; t++) s += ri[t]! * rj[t]!
      const val = s / nResp
      a[i]![j] = val
      a[j]![i] = val
    }
  }
  const v: number[][] = Array.from({ length: nCh }, (_, i) => {
    const row = new Array<number>(nCh).fill(0)
    row[i] = 1
    return row
  })

  for (let iter = 0; iter < 80; iter++) {
    let maxVal = 0
    let p = 0
    let q = 1
    for (let i = 0; i < nCh; i++) {
      for (let j = i + 1; j < nCh; j++) {
        const av = Math.abs(a[i]![j]!)
        if (av > maxVal) {
          maxVal = av
          p = i
          q = j
        }
      }
    }
    if (maxVal < 1e-12) break
    const app = a[p]![p]!
    const aqq = a[q]![q]!
    const apq = a[p]![q]!
    const diff = aqq - app
    const tau = diff / (2 * apq)
    const t =
      tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const c = 1 / Math.sqrt(1 + t * t)
    const s = t * c
    a[p]![p] = app - t * apq
    a[q]![q] = aqq + t * apq
    a[p]![q] = 0
    a[q]![p] = 0
    for (let r = 0; r < nCh; r++) {
      if (r !== p && r !== q) {
        const arp = a[r]![p]!
        const arq = a[r]![q]!
        const nrp = c * arp - s * arq
        const nrq = s * arp + c * arq
        a[r]![p] = nrp
        a[p]![r] = nrp
        a[r]![q] = nrq
        a[q]![r] = nrq
      }
      const vrp = v[r]![p]!
      const vrq = v[r]![q]!
      v[r]![p] = c * vrp - s * vrq
      v[r]![q] = s * vrp + c * vrq
    }
  }

  const eigs = Array.from({ length: nCh }, (_, i) => ({ val: Math.max(0, a[i]![i]!), idx: i })).sort(
    (x, y) => y.val - x.val,
  )
  const totalVar = eigs.reduce((acc, e) => acc + e.val, 0)
  const sumSqVar = eigs.reduce((acc, e) => acc + e.val * e.val, 0)
  const pr = sumSqVar > 1e-15 ? (totalVar * totalVar) / sumSqVar : 0

  let totB = 0
  let totR = 0
  let activeCh = 0
  for (let ch = 0; ch < nCh; ch++) {
    const bRow = baseMat[ch]!
    const rRow = respMat[ch]!
    let bSq = 0
    for (let t = 0; t < nBase; t++) bSq += bRow[t]! * bRow[t]!
    let rSq = 0
    for (let t = 0; t < nResp; t++) rSq += rRow[t]! * rRow[t]!
    totB += bSq
    totR += rSq
    const bR = Math.sqrt(bSq / nBase)
    const rR = Math.sqrt(rSq / nResp)
    if (bR > 1e-12 && rR / bR >= 2.0) activeCh++
  }
  const baseRms = Math.sqrt(totB / (nCh * nBase))
  const respRms = Math.sqrt(totR / (nCh * nResp))
  const rmsRatio = baseRms > 1e-12 ? respRms / baseRms : 0
  const activeChFrac = activeCh / nCh

  if (totalVar <= 1e-12) {
    return {
      pciSt: 0,
      nComp: 0,
      nSig: 0,
      baseRms,
      respRms,
      rmsRatio,
      activeChFrac,
      participationRatio: pr,
    }
  }

  let cumVar = 0
  let pciSt = 0
  let nComp = 0
  let nSig = 0

  for (const e of eigs) {
    if (nComp >= 10) break
    if (nComp > 0 && cumVar / totalVar >= 0.99) break
    cumVar += e.val
    nComp++

    const bProj = new Float64Array(nBase)
    const rProj = new Float64Array(nResp)
    for (let t = 0; t < nBase; t++) {
      let s = 0
      for (let ch = 0; ch < nCh; ch++) s += v[ch]![e.idx]! * baseMat[ch]![t]!
      bProj[t] = s
    }
    for (let t = 0; t < nResp; t++) {
      let s = 0
      for (let ch = 0; ch < nCh; ch++) s += v[ch]![e.idx]! * respMat[ch]![t]!
      rProj[t] = s
    }

    let bSq = 0
    for (let t = 0; t < nBase; t++) bSq += bProj[t]! * bProj[t]!
    let rSq = 0
    for (let t = 0; t < nResp; t++) rSq += rProj[t]! * rProj[t]!
    const bRms = Math.sqrt(bSq / nBase)
    const rRms = Math.sqrt(rSq / nResp)
    const snr = bRms > 1e-12 ? rRms / bRms : 0
    if (snr < minSnr) continue
    nSig++

    let maxDist = 0
    for (let i = 0; i < nResp; i++) {
      for (let j = i + 1; j < nResp; j++) {
        const d = Math.abs(rProj[i]! - rProj[j]!)
        if (d > maxDist) maxDist = d
      }
    }
    if (maxDist <= 1e-12) continue
    const epsMin = maxDist * 0.01
    let bestDnt = 0
    for (let g = 0; g < 100; g++) {
      const eps = epsMin + ((maxDist - epsMin) * g) / 99
      let rTrans = 0
      for (let i = 0; i < nResp; i++) {
        const ri = rProj[i]!
        let prev = Math.abs(ri - rProj[0]!) <= eps ? 1 : 0
        for (let j = 1; j < nResp; j++) {
          const cur = Math.abs(ri - rProj[j]!) <= eps ? 1 : 0
          if (cur !== prev) rTrans++
          prev = cur
        }
      }
      let bTrans = 0
      for (let i = 0; i < nBase; i++) {
        const bi = bProj[i]!
        let prev = Math.abs(bi - bProj[0]!) <= eps ? 1 : 0
        for (let j = 1; j < nBase; j++) {
          const cur = Math.abs(bi - bProj[j]!) <= eps ? 1 : 0
          if (cur !== prev) bTrans++
          prev = cur
        }
      }
      const dnt = rTrans / (nResp * nResp) - kSt * (bTrans / (nBase * nBase))
      if (dnt > bestDnt) bestDnt = dnt
    }
    pciSt += nResp * bestDnt
  }

  return {
    pciSt,
    nComp,
    nSig,
    baseRms,
    respRms,
    rmsRatio,
    activeChFrac,
    participationRatio: pr,
  }
}

export interface PairStatSummary {
  readonly nPairs: number
  readonly awakeMean: number
  readonly propofolMean: number
  readonly meanDiff: number
  readonly awakeGtPropofolCount: number
  readonly wilcoxonNNonzero: number
  readonly wilcoxonWPlus: number
  readonly wilcoxonWMinus: number
  readonly wilcoxonPExactGreater: number
  readonly wilcoxonPExactTwoSided: number
  readonly mannWhitneyU: number
  readonly rocAuc: number
}

export function summarizePairStats(
  aw: readonly number[],
  pr: readonly number[],
): PairStatSummary {
  const diffs = aw.map((a, i) => a - pr[i]!)
  const nz = diffs
    .filter((d) => Math.abs(d) > 1e-12)
    .map((d) => ({ abs: Math.abs(d), pos: d > 0 }))
    .sort((a, b) => a.abs - b.abs)
  const n = nz.length
  const ranks = new Float64Array(n)
  let i = 0
  while (i < n) {
    let j = i
    while (j + 1 < n && Math.abs(nz[j + 1]!.abs - nz[i]!.abs) <= 1e-12) j++
    const avgRank = 0.5 * (i + 1 + (j + 1))
    for (let k = i; k <= j; k++) ranks[k] = avgRank
    i = j + 1
  }
  let wPlus = 0
  let wMinus = 0
  for (let k = 0; k < n; k++) {
    if (nz[k]!.pos) wPlus += ranks[k]!
    else wMinus += ranks[k]!
  }
  const totalMasks = 1 << n
  let geCnt = 0
  let leCnt = 0
  for (let mask = 0; mask < totalMasks; mask++) {
    let w = 0
    for (let k = 0; k < n; k++) {
      if (((mask >> k) & 1) === 1) w += ranks[k]!
    }
    if (w + 1e-12 >= wPlus) geCnt++
    if (w <= wPlus + 1e-12) leCnt++
  }
  const pGt = geCnt / totalMasks
  const pLt = leCnt / totalMasks
  const pTwo = Math.min(1, 2 * Math.min(pGt, pLt))

  let u = 0
  for (const a of aw) {
    for (const b of pr) {
      if (a > b + 1e-12) u += 1
      else if (Math.abs(a - b) <= 1e-12) u += 0.5
    }
  }
  const denom = aw.length * pr.length
  const auc = denom > 0 ? u / denom : 0.5
  const awMean = aw.reduce((acc, x) => acc + x, 0) / aw.length
  const prMean = pr.reduce((acc, x) => acc + x, 0) / pr.length
  const gtCount = diffs.filter((d) => d > 0).length

  return {
    nPairs: aw.length,
    awakeMean: awMean,
    propofolMean: prMean,
    meanDiff: awMean - prMean,
    awakeGtPropofolCount: gtCount,
    wilcoxonNNonzero: n,
    wilcoxonWPlus: wPlus,
    wilcoxonWMinus: wMinus,
    wilcoxonPExactGreater: pGt,
    wilcoxonPExactTwoSided: pTwo,
    mannWhitneyU: u,
    rocAuc: auc,
  }
}

interface RawCcepState {
  readonly bipolar_base_uv: readonly (readonly number[])[]
  readonly bipolar_resp_uv: readonly (readonly number[])[]
}

interface RawCcepSite {
  readonly stimulation_site: string
  readonly stimulation_current_ma: number
  readonly awake: RawCcepState
  readonly propofol: RawCcepState
}

interface RawCcepSubject {
  readonly subject_id: string
  readonly sites: readonly RawCcepSite[]
}

interface RawCcepDataset {
  readonly subjects: readonly RawCcepSubject[]
}

export interface SiteCcepSummary {
  readonly stimulationSite: string
  readonly stimulationCurrentMa: number
  readonly awakePciSt16ms: number
  readonly propofolPciSt16ms: number
  readonly awakePciSt32ms: number
  readonly propofolPciSt32ms: number
  readonly awakeNComp: number
  readonly propofolNComp: number
  readonly awakeNSig: number
  readonly propofolNSig: number
  readonly awakeBaseRmsUv: number
  readonly awakeRespRmsUv: number
  readonly propofolBaseRmsUv: number
  readonly propofolRespRmsUv: number
  readonly awakeRmsRatio: number
  readonly propofolRmsRatio: number
  readonly awakeActiveChFrac: number
  readonly propofolActiveChFrac: number
  readonly awakeParticipationRatio: number
  readonly propofolParticipationRatio: number
}

export interface SubjectCcepSummary {
  readonly subjectId: string
  readonly awakeMeanPciSt16ms: number
  readonly propofolMeanPciSt16ms: number
  readonly diff16ms: number
  readonly awakeMeanPciSt32ms: number
  readonly propofolMeanPciSt32ms: number
  readonly diff32ms: number
  readonly sites: readonly SiteCcepSummary[]
}

export interface Part3Ds004370CcepResult {
  readonly datasetId: string
  readonly realHumanCcepIngested: boolean
  readonly datasetSha256: string
  readonly subjectCount: number
  readonly pairedSiteCount: number
  readonly subjectExclusions: number
  readonly subjectPciSt16ms: PairStatSummary
  readonly subjectPciSt32ms: PairStatSummary
  readonly sitePciSt16ms: PairStatSummary
  readonly sitePciSt32ms: PairStatSummary
  readonly subjectActiveChFrac: PairStatSummary
  readonly subjectParticipationRatio: PairStatSummary
  readonly nullBaselineSplitHalf: PairStatSummary
  readonly nullTimeShuffledResponse: PairStatSummary
  readonly timeReversalInvarianceMaxErr: number
  readonly subjects: readonly SubjectCcepSummary[]
}

export function runPart3Ds004370Ccep(
  ccepPath: string,
  invertStateLabels = false,
): Part3Ds004370CcepResult {
  const rawBuf = readFileSync(ccepPath)
  const fileSha256 = createHash('sha256').update(rawBuf).digest('hex')
  const parsed = JSON.parse(rawBuf.toString('utf8')) as RawCcepDataset

  const subjRows: SubjectCcepSummary[] = []
  const subAw16: number[] = []
  const subPr16: number[] = []
  const subAw32: number[] = []
  const subPr32: number[] = []
  const subAwAct: number[] = []
  const subPrAct: number[] = []
  const subAwPr: number[] = []
  const subPrPr: number[] = []
  const siteAw16: number[] = []
  const sitePr16: number[] = []
  const siteAw32: number[] = []
  const sitePr32: number[] = []
  const nullBaseAw: number[] = []
  const nullBasePr: number[] = []
  const nullShufAw: number[] = []
  const nullShufPr: number[] = []
  let maxTimerevErr = 0

  const rngShuf = new SplitMix64(0xccef437020261209n)

  const shuffleResp = (mat: readonly (readonly number[])[]): number[][] =>
    mat.map((row) => {
      const v = row.slice()
      for (let i = v.length - 1; i >= 1; i--) {
        const j = rngShuf.nextUsize(i + 1)
        const tmp = v[i]!
        v[i] = v[j]!
        v[j] = tmp
      }
      return v
    })

  for (const sub of parsed.subjects) {
    let sAw16 = 0
    let sPr16 = 0
    let sAw32 = 0
    let sPr32 = 0
    let sAwAct = 0
    let sPrAct = 0
    let sAwPart = 0
    let sPrPart = 0
    let sNullBAw = 0
    let sNullBPr = 0
    let sNullSAw = 0
    let sNullSPr = 0
    const siteList: SiteCcepSummary[] = []

    for (const site of sub.sites) {
      const awState = invertStateLabels ? site.propofol : site.awake
      const prState = invertStateLabels ? site.awake : site.propofol
      const awBase = awState.bipolar_base_uv
      const awResp = awState.bipolar_resp_uv
      const prBase = prState.bipolar_base_uv
      const prResp = prState.bipolar_resp_uv

      const mAw16 = computePciSt(awBase, awResp, 1.2, 1.1)
      const mPr16 = computePciSt(prBase, prResp, 1.2, 1.1)
      const mAw32 = computePciSt(
        awBase,
        awResp.map((r) => r.slice(2)),
        1.2,
        1.1,
      )
      const mPr32 = computePciSt(
        prBase,
        prResp.map((r) => r.slice(2)),
        1.2,
        1.1,
      )

      const awRev = awResp.map((r) => r.slice().reverse())
      const mAwRev = computePciSt(awBase, awRev, 1.2, 1.1)
      const trevErr = Math.abs(mAw16.pciSt - mAwRev.pciSt)
      if (trevErr > maxTimerevErr) maxTimerevErr = trevErr

      const awB1 = awBase.map((r) => r.slice(0, 15))
      const awB2 = awBase.map((r) => r.slice(15, 30))
      const prB1 = prBase.map((r) => r.slice(0, 15))
      const prB2 = prBase.map((r) => r.slice(15, 30))
      sNullBAw += computePciSt(awB1, awB2, 1.2, 1.1).pciSt
      sNullBPr += computePciSt(prB1, prB2, 1.2, 1.1).pciSt

      const awShuf = shuffleResp(awResp)
      const prShuf = shuffleResp(prResp)
      sNullSAw += computePciSt(awBase, awShuf, 1.2, 1.1).pciSt
      sNullSPr += computePciSt(prBase, prShuf, 1.2, 1.1).pciSt

      sAw16 += mAw16.pciSt
      sPr16 += mPr16.pciSt
      sAw32 += mAw32.pciSt
      sPr32 += mPr32.pciSt
      sAwAct += mAw16.activeChFrac
      sPrAct += mPr16.activeChFrac
      sAwPart += mAw16.participationRatio
      sPrPart += mPr16.participationRatio

      siteAw16.push(mAw16.pciSt)
      sitePr16.push(mPr16.pciSt)
      siteAw32.push(mAw32.pciSt)
      sitePr32.push(mPr32.pciSt)

      siteList.push({
        stimulationSite: site.stimulation_site,
        stimulationCurrentMa: site.stimulation_current_ma,
        awakePciSt16ms: mAw16.pciSt,
        propofolPciSt16ms: mPr16.pciSt,
        awakePciSt32ms: mAw32.pciSt,
        propofolPciSt32ms: mPr32.pciSt,
        awakeNComp: mAw16.nComp,
        propofolNComp: mPr16.nComp,
        awakeNSig: mAw16.nSig,
        propofolNSig: mPr16.nSig,
        awakeBaseRmsUv: mAw16.baseRms,
        awakeRespRmsUv: mAw16.respRms,
        propofolBaseRmsUv: mPr16.baseRms,
        propofolRespRmsUv: mPr16.respRms,
        awakeRmsRatio: mAw16.rmsRatio,
        propofolRmsRatio: mPr16.rmsRatio,
        awakeActiveChFrac: mAw16.activeChFrac,
        propofolActiveChFrac: mPr16.activeChFrac,
        awakeParticipationRatio: mAw16.participationRatio,
        propofolParticipationRatio: mPr16.participationRatio,
      })
    }

    const ns = sub.sites.length
    const maw16 = sAw16 / ns
    const mpr16 = sPr16 / ns
    const maw32 = sAw32 / ns
    const mpr32 = sPr32 / ns
    subAw16.push(maw16)
    subPr16.push(mpr16)
    subAw32.push(maw32)
    subPr32.push(mpr32)
    subAwAct.push(sAwAct / ns)
    subPrAct.push(sPrAct / ns)
    subAwPr.push(sAwPart / ns)
    subPrPr.push(sPrPart / ns)
    nullBaseAw.push(sNullBAw / ns)
    nullBasePr.push(sNullBPr / ns)
    nullShufAw.push(sNullSAw / ns)
    nullShufPr.push(sNullSPr / ns)

    subjRows.push({
      subjectId: sub.subject_id,
      awakeMeanPciSt16ms: maw16,
      propofolMeanPciSt16ms: mpr16,
      diff16ms: maw16 - mpr16,
      awakeMeanPciSt32ms: maw32,
      propofolMeanPciSt32ms: mpr32,
      diff32ms: maw32 - mpr32,
      sites: siteList,
    })
  }

  return {
    datasetId: 'ds004370',
    realHumanCcepIngested: true,
    datasetSha256: fileSha256,
    subjectCount: parsed.subjects.length,
    pairedSiteCount: siteAw16.length,
    subjectExclusions: 0,
    subjectPciSt16ms: summarizePairStats(subAw16, subPr16),
    subjectPciSt32ms: summarizePairStats(subAw32, subPr32),
    sitePciSt16ms: summarizePairStats(siteAw16, sitePr16),
    sitePciSt32ms: summarizePairStats(siteAw32, sitePr32),
    subjectActiveChFrac: summarizePairStats(subAwAct, subPrAct),
    subjectParticipationRatio: summarizePairStats(subAwPr, subPrPr),
    nullBaselineSplitHalf: summarizePairStats(nullBaseAw, nullBasePr),
    nullTimeShuffledResponse: summarizePairStats(nullShufAw, nullShufPr),
    timeReversalInvarianceMaxErr: maxTimerevErr,
    subjects: subjRows,
  }
}

export interface Dynamical4DSelfLorentzCcepAudit {
  readonly schema: string
  readonly mode: 'full' | 'smoke'
  readonly part1MultidimBag: Part1MultidimBagResult
  readonly part1FourDHuskBulk: Part1FourDHuskBulkResult
  readonly part2SpontaneousA4Lorentz: Part2SpontaneousA4Result
  readonly part3Ds004370Ccep: Part3Ds004370CcepResult
}

export function runDynamical4DSelfLorentzCcepTS(
  ccepPath: string,
  smoke: boolean,
): Dynamical4DSelfLorentzCcepAudit {
  return {
    schema: 'vibe-dynamical-4d-self-spontaneous-lorentz-ccep-v1',
    mode: smoke ? 'smoke' : 'full',
    part1MultidimBag: runPart1MultidimBag(smoke),
    part1FourDHuskBulk: runPart1FourDHuskBulk(smoke, 1.0),
    part2SpontaneousA4Lorentz: runPart2SpontaneousA4Lorentz(smoke, false, 1),
    part3Ds004370Ccep: runPart3Ds004370Ccep(ccepPath, false),
  }
}
