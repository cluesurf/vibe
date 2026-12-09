// =================================================================================================
// UNIFIED U_* MICROSCOPIC COMPOSITES ENGINE (PURE TYPESCRIPT, ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================
// One unified microscopic U_* link-matter Hamiltonian family:
//   H = H_hop(U_links) + g_E^2 sum_e C_2(E_e) - (1 / g_E^2) sum_p Re Tr(U_p) + H_mat
// with exact local Gauss-law constraints [H, G_x] = 0 across five coupled microscopic parts:
//   Part 1: Color-singlet composite binding (q-qbar meson + qqq baryon) & linear link-string tension
//   Part 2: 3D discrete lattice Gauss-law 1/r micro-atom (1s, 2s, 2p, 3d) on D_4 vs Z^3
//   Part 3: Two-composite Pauli-excluded molecular splitting (S=0 vs S=1 vs bosonic collapse)
//   Part 4: Autonomous microscopic 2p -> 1s radiative capture into phased b=3, D=5 tree vs 1D chain
//   Part 5: Unconstrained 2x2 4-plaquette Z_3 Kogut-Susskind cold-vacuum nucleation, C-odd arrow,
//           continuum a -> a/2 -> a/4 convergence, and explicit 10^25 Tier C scale ceiling.
//
// Strictly deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess).
// =================================================================================================

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) throw new Error(`Out of bounds ${label}: ${idx}`)
  return v
}

function atNum(arr: Float64Array | readonly number[], idx: number): number {
  const v = arr[idx]
  if (v === undefined) throw new Error(`Out of bounds float index: ${idx}`)
  return v
}

// -------------------------------------------------------------------------------------------------
// Dense Symmetric Eigensolver (Householder Tridiagonalization + Implicit QL, Deterministic)
// -------------------------------------------------------------------------------------------------

function symmetricEigen(
  aIn: Float64Array,
  n: number,
): { readonly values: Float64Array; readonly vectors: Float64Array } {
  const z = new Float64Array(aIn)
  const d = new Float64Array(n)
  const e = new Float64Array(n)

  if (n === 0) return { values: d, vectors: z }
  if (n === 1) {
    d[0] = atNum(z, 0)
    z[0] = 1.0
    return { values: d, vectors: z }
  }

  for (let i = n - 1; i >= 1; i--) {
    const l = i - 1
    let h = 0.0
    let scale = 0.0
    if (l > 0) {
      for (let k = 0; k <= l; k++) scale += Math.abs(atNum(z, i * n + k))
      if (scale === 0.0) {
        e[i] = atNum(z, i * n + l)
      } else {
        for (let k = 0; k <= l; k++) {
          const v = atNum(z, i * n + k) / scale
          z[i * n + k] = v
          h += v * v
        }
        const f = atNum(z, i * n + l)
        const g = f >= 0.0 ? -Math.sqrt(h) : Math.sqrt(h)
        e[i] = scale * g
        h -= f * g
        z[i * n + l] = f - g
        let fAcc = 0.0
        for (let j = 0; j <= l; j++) {
          z[j * n + i] = atNum(z, i * n + j) / h
          let gAcc = 0.0
          for (let k = 0; k <= j; k++) gAcc += atNum(z, j * n + k) * atNum(z, i * n + k)
          for (let k = j + 1; k <= l; k++) gAcc += atNum(z, k * n + j) * atNum(z, i * n + k)
          const ej = gAcc / h
          e[j] = ej
          fAcc += ej * atNum(z, i * n + j)
        }
        const hh = fAcc / (h + h)
        for (let j = 0; j <= l; j++) {
          const fJ = atNum(z, i * n + j)
          const gJ = atNum(e, j) - hh * fJ
          e[j] = gJ
          for (let k = 0; k <= j; k++) {
            z[j * n + k] = atNum(z, j * n + k) - (fJ * atNum(e, k) + gJ * atNum(z, i * n + k))
          }
        }
      }
    } else {
      e[i] = atNum(z, i * n + l)
    }
    d[i] = h
  }

  d[0] = 0.0
  e[0] = 0.0
  for (let i = 0; i < n; i++) {
    if (atNum(d, i) !== 0.0) {
      for (let j = 0; j < i; j++) {
        let g = 0.0
        for (let k = 0; k < i; k++) g += atNum(z, i * n + k) * atNum(z, k * n + j)
        for (let k = 0; k < i; k++) {
          z[k * n + j] = atNum(z, k * n + j) - g * atNum(z, k * n + i)
        }
      }
    }
    d[i] = atNum(z, i * n + i)
    z[i * n + i] = 1.0
    for (let j = 0; j < i; j++) {
      z[j * n + i] = 0.0
      z[i * n + j] = 0.0
    }
  }

  for (let i = 1; i < n; i++) e[i - 1] = atNum(e, i)
  e[n - 1] = 0.0

  let f = 0.0
  let tst1 = 0.0
  const eps = Math.pow(2.0, -52)

  for (let l = 0; l < n; l++) {
    tst1 = Math.max(tst1, Math.abs(atNum(d, l)) + Math.abs(atNum(e, l)))
    let m = l
    while (m < n) {
      if (Math.abs(atNum(e, m)) <= eps * tst1) break
      m++
    }
    if (m > l) {
      let iter = 0
      while (true) {
        iter++
        if (iter >= 200) throw new Error('QL eigensolver did not converge')
        let g = atNum(d, l)
        let p = (atNum(d, l + 1) - g) / (2.0 * atNum(e, l))
        let r = Math.hypot(p, 1.0)
        if (p < 0.0) r = -r
        d[l] = atNum(e, l) / (p + r)
        d[l + 1] = atNum(e, l) * (p + r)
        const dl1 = atNum(d, l + 1)
        let h = g - atNum(d, l)
        for (let i = l + 2; i < n; i++) d[i] = atNum(d, i) - h
        f += h

        p = atNum(d, m)
        let c = 1.0
        let c2 = c
        let c3 = c
        const el1 = atNum(e, l + 1)
        let s = 0.0
        let s2 = 0.0
        for (let i = m - 1; i >= l; i--) {
          c3 = c2
          c2 = c
          s2 = s
          g = c * atNum(e, i)
          h = c * p
          r = Math.hypot(p, atNum(e, i))
          e[i + 1] = s * r
          s = atNum(e, i) / r
          c = p / r
          p = c * atNum(d, i) - s * g
          d[i + 1] = h + s * (c * g + s * atNum(d, i))
          for (let k = 0; k < n; k++) {
            const zki1 = atNum(z, k * n + (i + 1))
            const zki = atNum(z, k * n + i)
            z[k * n + (i + 1)] = s * zki + c * zki1
            z[k * n + i] = c * zki - s * zki1
          }
        }
        p = (-s * s2 * c3 * el1 * atNum(e, l)) / dl1
        e[l] = s * p
        d[l] = c * p
        if (Math.abs(atNum(e, l)) <= eps * tst1) break
      }
    }
    d[l] = atNum(d, l) + f
    e[l] = 0.0
  }

  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => atNum(d, a) - atNum(d, b))
  const dSorted = new Float64Array(n)
  const zSorted = new Float64Array(n * n)
  for (let colNew = 0; colNew < n; colNew++) {
    const colOld = at(order, colNew)
    dSorted[colNew] = atNum(d, colOld)
    for (let row = 0; row < n; row++) {
      zSorted[row * n + colNew] = atNum(z, row * n + colOld)
    }
  }
  return { values: dSorted, vectors: zSorted }
}

// -------------------------------------------------------------------------------------------------
// Sparse Complex Hermitian Chebyshev Unitary Propagator (Exact to < 1e-15)
// -------------------------------------------------------------------------------------------------

interface SparseHermitianH {
  readonly dim: number
  readonly diag: Float64Array
  readonly edgeU: Int32Array
  readonly edgeV: Int32Array
  readonly edgeRe: Float64Array
  readonly edgeIm: Float64Array
  readonly eMid: number
  readonly rSpan: number
}

function applySparseRaw(
  h: SparseHermitianH,
  psiRe: Float64Array,
  psiIm: Float64Array,
  outRe: Float64Array,
  outIm: Float64Array,
): void {
  const { dim, diag, edgeU, edgeV, edgeRe, edgeIm } = h
  for (let i = 0; i < dim; i++) {
    const d = atNum(diag, i)
    outRe[i] = d * atNum(psiRe, i)
    outIm[i] = d * atNum(psiIm, i)
  }
  const nEdges = edgeU.length
  for (let k = 0; k < nEdges; k++) {
    const u = edgeU[k] ?? 0
    const v = edgeV[k] ?? 0
    const wre = atNum(edgeRe, k)
    const wim = atNum(edgeIm, k)
    const pvr = atNum(psiRe, v)
    const pvi = atNum(psiIm, v)
    outRe[u] = atNum(outRe, u) + (wre * pvr - wim * pvi)
    outIm[u] = atNum(outIm, u) + (wre * pvi + wim * pvr)
    const pur = atNum(psiRe, u)
    const pui = atNum(psiIm, u)
    outRe[v] = atNum(outRe, v) + (wre * pur + wim * pui)
    outIm[v] = atNum(outIm, v) + (wre * pui - wim * pur)
  }
}

function applySparseScaled(
  h: SparseHermitianH,
  psiRe: Float64Array,
  psiIm: Float64Array,
  outRe: Float64Array,
  outIm: Float64Array,
): void {
  applySparseRaw(h, psiRe, psiIm, outRe, outIm)
  const invR = 1.0 / h.rSpan
  const em = h.eMid
  for (let i = 0; i < h.dim; i++) {
    outRe[i] = (atNum(outRe, i) - em * atNum(psiRe, i)) * invR
    outIm[i] = (atNum(outIm, i) - em * atNum(psiIm, i)) * invR
  }
}

function evalSparseEnergy(h: SparseHermitianH, psiRe: Float64Array, psiIm: Float64Array): number {
  const hRe = new Float64Array(h.dim)
  const hIm = new Float64Array(h.dim)
  applySparseRaw(h, psiRe, psiIm, hRe, hIm)
  let e = 0.0
  for (let i = 0; i < h.dim; i++) {
    e += atNum(psiRe, i) * atNum(hRe, i) + atNum(psiIm, i) * atNum(hIm, i)
  }
  return e
}

function besselJArray(x: number, kMax: number): Float64Array {
  const ax = Math.abs(x)
  const out = new Float64Array(kMax + 1)
  if (ax < 1e-15) {
    out[0] = 1.0
    return out
  }
  const mTop = kMax + Math.ceil(ax) + 52
  const j = new Float64Array(mTop + 2)
  j[mTop] = 1e-30
  for (let k = mTop; k >= 1; k--) {
    const val = ((2.0 * k) / ax) * atNum(j, k) - atNum(j, k + 1)
    j[k - 1] = val
    if (Math.abs(val) > 1e100) {
      for (let idx = k - 1; idx <= mTop; idx++) j[idx] = atNum(j, idx) * 1e-100
    }
  }
  let norm = atNum(j, 0)
  for (let k = 2; k <= mTop; k += 2) norm += 2.0 * atNum(j, k)
  for (let idx = 0; idx <= kMax; idx++) {
    const val = atNum(j, idx) / norm
    out[idx] = x < 0.0 && idx % 2 === 1 ? -val : val
  }
  return out
}

function stepSparseChebyshev(
  h: SparseHermitianH,
  psiRe: Float64Array,
  psiIm: Float64Array,
  dt: number,
): { readonly re: Float64Array; readonly im: Float64Array } {
  const dim = h.dim
  const z = h.rSpan * dt
  const kMax = Math.ceil(Math.abs(z)) + 34
  const jArr = besselJArray(z, kMax)

  const tPrevRe = new Float64Array(psiRe)
  const tPrevIm = new Float64Array(psiIm)
  const tCurrRe = new Float64Array(dim)
  const tCurrIm = new Float64Array(dim)
  applySparseScaled(h, psiRe, psiIm, tCurrRe, tCurrIm)

  const accRe = new Float64Array(dim)
  const accIm = new Float64Array(dim)
  const j0 = atNum(jArr, 0)
  const j1 = 2.0 * atNum(jArr, 1)
  for (let i = 0; i < dim; i++) {
    accRe[i] = j0 * atNum(tPrevRe, i) + j1 * atNum(tCurrIm, i)
    accIm[i] = j0 * atNum(tPrevIm, i) - j1 * atNum(tCurrRe, i)
  }

  const tmpRe = new Float64Array(dim)
  const tmpIm = new Float64Array(dim)
  for (let k = 2; k <= kMax; k++) {
    applySparseScaled(h, tCurrRe, tCurrIm, tmpRe, tmpIm)
    for (let i = 0; i < dim; i++) {
      const nr = 2.0 * atNum(tmpRe, i) - atNum(tPrevRe, i)
      const ni = 2.0 * atNum(tmpIm, i) - atNum(tPrevIm, i)
      tPrevRe[i] = atNum(tCurrRe, i)
      tPrevIm[i] = atNum(tCurrIm, i)
      tCurrRe[i] = nr
      tCurrIm[i] = ni
    }
    const c = 2.0 * atNum(jArr, k)
    if (Math.abs(c) < 1e-18) continue
    const mod = k % 4
    if (mod === 0) {
      for (let i = 0; i < dim; i++) {
        accRe[i] = atNum(accRe, i) + c * atNum(tCurrRe, i)
        accIm[i] = atNum(accIm, i) + c * atNum(tCurrIm, i)
      }
    } else if (mod === 1) {
      for (let i = 0; i < dim; i++) {
        accRe[i] = atNum(accRe, i) + c * atNum(tCurrIm, i)
        accIm[i] = atNum(accIm, i) - c * atNum(tCurrRe, i)
      }
    } else if (mod === 2) {
      for (let i = 0; i < dim; i++) {
        accRe[i] = atNum(accRe, i) - c * atNum(tCurrRe, i)
        accIm[i] = atNum(accIm, i) - c * atNum(tCurrIm, i)
      }
    } else {
      for (let i = 0; i < dim; i++) {
        accRe[i] = atNum(accRe, i) - c * atNum(tCurrIm, i)
        accIm[i] = atNum(accIm, i) + c * atNum(tCurrRe, i)
      }
    }
  }

  const phase = -h.eMid * dt
  const cp = Math.cos(phase)
  const sp = Math.sin(phase)
  for (let i = 0; i < dim; i++) {
    const r = atNum(accRe, i)
    const im = atNum(accIm, i)
    accRe[i] = r * cp - im * sp
    accIm[i] = r * sp + im * cp
  }
  return { re: accRe, im: accIm }
}

// =================================================================================================
// PART 1: COLOR-SINGLET COMPOSITE BINDING FROM U_* ELECTRIC LINK-STRING CASIMIR ENERGY
// =================================================================================================

function z3Mod(v: number): number {
  return ((v % 3) + 3) % 3
}

function z3Signed(v: number): number {
  const m = z3Mod(v)
  return m === 0 ? 0 : m === 1 ? 1 : -1
}

function z3Casimir(eMod3: number): number {
  return z3Mod(eMod3) === 0 ? 0.0 : 4.0 / 3.0
}

export interface Part1Options {
  readonly corruptQuarkHopLinkShift?: boolean
  readonly zeroElectricCoupling?: boolean
}

export interface Part1Result {
  readonly tHop: number
  readonly gESq: number
  readonly c2Fund: number
  readonly sigmaLinkExpected: number
  readonly sigmaLinkMeasured: number
  readonly stringLinearityR2: number
  readonly unrestrictedMesonDim: number
  readonly physicalMesonDim: number
  readonly physicalBaryonDim: number
  readonly isolatedQuarkPhysicalDim: number
  readonly maxGaussCommutatorNorm: number
  readonly mesonGroundEnergy: number
  readonly mesonBoundProbD0: number
  readonly mesonMeanSeparation: number
  readonly mesonPinnedD0Energy: number
  readonly mesonPinnedD1Energy: number
  readonly mesonPinnedD2Energy: number
  readonly mesonBindingGapVsD1: number
  readonly mesonUnitarityErr: number
  readonly mesonRewindErr: number
  readonly baryonGroundEnergy: number
  readonly baryonCompactProbD0: number
  readonly baryonPinnedCompactEnergy: number
  readonly baryonPinnedSeparatedEnergy: number
  readonly baryonBindingGap: number
  readonly chainVLink: readonly number[]
}

export function runPart1ColorSingletComposites(opts: Part1Options = {}): Part1Result {
  const tHop = 0.5
  const gESq = opts.zeroElectricCoupling ? 0.0 : 1.2
  const c2Fund = 4.0 / 3.0
  const sigmaExpected = gESq * c2Fund
  const invGe2 = gESq > 0.0 ? 1.0 / gESq : 0.0
  const quarkShift = opts.corruptQuarkHopLinkShift ? 0 : -1

  const nFull = 4 * 4 * 81
  const encodeFull = (xq: number, xqb: number, e0: number, e1: number, e2: number, e3: number): number =>
    (xq * 4 + xqb) * 81 + (((e0 * 3 + e1) * 3 + e2) * 3 + e3)

  const decodeFull = (idx: number): [number, number, number, number, number, number] => {
    const eIdx = idx % 81
    const mIdx = Math.floor(idx / 81)
    const xq = Math.floor(mIdx / 4)
    const xqb = mIdx % 4
    const e3 = eIdx % 3
    const e2 = Math.floor(eIdx / 3) % 3
    const e1 = Math.floor(eIdx / 9) % 3
    const e0 = Math.floor(eIdx / 27) % 3
    return [xq, xqb, e0, e1, e2, e3]
  }

  const gaussAt = (xq: number, xqb: number, e: readonly [number, number, number, number], x: number): number => {
    const eOut = at(e, x)
    const eIn = at(e, (x + 3) % 4)
    const rho = (x === xq ? 1 : 0) - (x === xqb ? 1 : 0)
    return z3Signed(eOut - eIn - rho)
  }

  let maxComm = 0.0
  for (let j = 0; j < nFull; j++) {
    const [xq, xqb, e0, e1, e2, e3] = decodeFull(j)
    const e: [number, number, number, number] = [e0, e1, e2, e3]
    const hops: [number, number][] = []
    const diagE = gESq * (z3Casimir(e0) + z3Casimir(e1) + z3Casimir(e2) + z3Casimir(e3))
    hops.push([j, diagE])

    const en1: [number, number, number, number] = [e0, e1, e2, e3]
    en1[xq] = z3Mod(at(en1, xq) + quarkShift)
    hops.push([encodeFull((xq + 1) % 4, xqb, en1[0], en1[1], en1[2], en1[3]), -tHop])

    const prevQ = (xq + 3) % 4
    const en2: [number, number, number, number] = [e0, e1, e2, e3]
    en2[prevQ] = z3Mod(at(en2, prevQ) - quarkShift)
    hops.push([encodeFull(prevQ, xqb, en2[0], en2[1], en2[2], en2[3]), -tHop])

    const en3: [number, number, number, number] = [e0, e1, e2, e3]
    en3[xqb] = z3Mod(at(en3, xqb) + 1)
    hops.push([encodeFull(xq, (xqb + 1) % 4, en3[0], en3[1], en3[2], en3[3]), -tHop])

    const prevQb = (xqb + 3) % 4
    const en4: [number, number, number, number] = [e0, e1, e2, e3]
    en4[prevQb] = z3Mod(at(en4, prevQb) - 1)
    hops.push([encodeFull(xq, prevQb, en4[0], en4[1], en4[2], en4[3]), -tHop])

    hops.push([encodeFull(xq, xqb, z3Mod(e0 + 1), z3Mod(e1 + 1), z3Mod(e2 + 1), z3Mod(e3 + 1)), -invGe2])
    hops.push([encodeFull(xq, xqb, z3Mod(e0 - 1), z3Mod(e1 - 1), z3Mod(e2 - 1), z3Mod(e3 - 1)), -invGe2])

    for (let x = 0; x < 4; x++) {
      const gxJ = gaussAt(xq, xqb, e, x)
      let colSq = 0.0
      for (const [iState, amp] of hops) {
        const [ixq, ixqb, ie0, ie1, ie2, ie3] = decodeFull(iState)
        const gxI = gaussAt(ixq, ixqb, [ie0, ie1, ie2, ie3], x)
        const c = amp * (gxJ - gxI)
        colSq += c * c
      }
      const norm = Math.sqrt(colSq)
      if (norm > maxComm) maxComm = norm
    }
  }

  // Exact Gauss-invariant physical meson subspace (48 states)
  const physStates: number[] = []
  const fullToPhys = new Map<number, number>()
  for (let j = 0; j < nFull; j++) {
    const [xq, xqb, e0, e1, e2, e3] = decodeFull(j)
    const e: [number, number, number, number] = [e0, e1, e2, e3]
    if (
      gaussAt(xq, xqb, e, 0) === 0 &&
      gaussAt(xq, xqb, e, 1) === 0 &&
      gaussAt(xq, xqb, e, 2) === 0 &&
      gaussAt(xq, xqb, e, 3) === 0
    ) {
      fullToPhys.set(j, physStates.length)
      physStates.push(j)
    }
  }
  const dimM = physStates.length
  const hMeson = new Float64Array(dimM * dimM)
  for (let col = 0; col < dimM; col++) {
    const j = at(physStates, col)
    const [xq, xqb, e0, e1, e2, e3] = decodeFull(j)
    hMeson[col * dimM + col] =
      atNum(hMeson, col * dimM + col) +
      gESq * (z3Casimir(e0) + z3Casimir(e1) + z3Casimir(e2) + z3Casimir(e3))

    const addHop = (target: number, amp: number): void => {
      const row = fullToPhys.get(target)
      if (row !== undefined) {
        hMeson[row * dimM + col] = atNum(hMeson, row * dimM + col) + amp
      }
    }

    const en1: [number, number, number, number] = [e0, e1, e2, e3]
    en1[xq] = z3Mod(at(en1, xq) - 1)
    addHop(encodeFull((xq + 1) % 4, xqb, en1[0], en1[1], en1[2], en1[3]), -tHop)

    const prevQ = (xq + 3) % 4
    const en2: [number, number, number, number] = [e0, e1, e2, e3]
    en2[prevQ] = z3Mod(at(en2, prevQ) + 1)
    addHop(encodeFull(prevQ, xqb, en2[0], en2[1], en2[2], en2[3]), -tHop)

    const en3: [number, number, number, number] = [e0, e1, e2, e3]
    en3[xqb] = z3Mod(at(en3, xqb) + 1)
    addHop(encodeFull(xq, (xqb + 1) % 4, en3[0], en3[1], en3[2], en3[3]), -tHop)

    const prevQb = (xqb + 3) % 4
    const en4: [number, number, number, number] = [e0, e1, e2, e3]
    en4[prevQb] = z3Mod(at(en4, prevQb) - 1)
    addHop(encodeFull(xq, prevQb, en4[0], en4[1], en4[2], en4[3]), -tHop)

    addHop(encodeFull(xq, xqb, z3Mod(e0 + 1), z3Mod(e1 + 1), z3Mod(e2 + 1), z3Mod(e3 + 1)), -invGe2)
    addHop(encodeFull(xq, xqb, z3Mod(e0 - 1), z3Mod(e1 - 1), z3Mod(e2 - 1), z3Mod(e3 - 1)), -invGe2)
  }

  const { values: mVals, vectors: mVecs } = symmetricEigen(hMeson, dimM)
  const mesonGroundEnergy = atNum(mVals, 0)
  const ringDist = (a: number, b: number): number => {
    const d = (a + 4 - b) % 4
    return Math.min(d, 4 - d)
  }
  let mesonBoundProbD0 = 0.0
  let mesonMeanSep = 0.0
  for (let idx = 0; idx < dimM; idx++) {
    const [xq, xqb] = decodeFull(at(physStates, idx))
    const amp = atNum(mVecs, idx * dimM)
    const p = amp * amp
    const d = ringDist(xq, xqb)
    if (d === 0) mesonBoundProbD0 += p
    mesonMeanSep += d * p
  }

  const pinnedMesonEnergy = (sep: number): number => {
    const sub: number[] = []
    for (let pIdx = 0; pIdx < dimM; pIdx++) {
      const [xq, xqb] = decodeFull(at(physStates, pIdx))
      if (xq === 0 && xqb === sep) sub.push(pIdx)
    }
    const sd = sub.length
    const hSub = new Float64Array(sd * sd)
    for (let r = 0; r < sd; r++) {
      const pr = at(sub, r)
      for (let c = 0; c < sd; c++) {
        hSub[r * sd + c] = atNum(hMeson, pr * dimM + at(sub, c))
      }
    }
    return atNum(symmetricEigen(hSub, sd).values, 0)
  }
  const mesonPinnedD0 = pinnedMesonEnergy(0)
  const mesonPinnedD1 = pinnedMesonEnergy(1)
  const mesonPinnedD2 = pinnedMesonEnergy(2)

  // Exact unitary evolution U(t) = V diag(e^{-i E t}) V^T on 48-dim meson space
  const tEv = 10.0
  const uRe = new Float64Array(dimM * dimM)
  const uIm = new Float64Array(dimM * dimM)
  for (let i = 0; i < dimM; i++) {
    for (let j = 0; j < dimM; j++) {
      let sr = 0.0
      let si = 0.0
      for (let k = 0; k < dimM; k++) {
        const vik = atNum(mVecs, i * dimM + k)
        const vjk = atNum(mVecs, j * dimM + k)
        const ang = -atNum(mVals, k) * tEv
        sr += vik * vjk * Math.cos(ang)
        si += vik * vjk * Math.sin(ang)
      }
      uRe[i * dimM + j] = sr
      uIm[i * dimM + j] = si
    }
  }
  let unitErrSq = 0.0
  for (let i = 0; i < dimM; i++) {
    for (let j = 0; j < dimM; j++) {
      let sr = 0.0
      let si = 0.0
      for (let k = 0; k < dimM; k++) {
        const ar = atNum(uRe, k * dimM + i)
        const ai = -atNum(uIm, k * dimM + i)
        const br = atNum(uRe, k * dimM + j)
        const bi = atNum(uIm, k * dimM + j)
        sr += ar * br - ai * bi
        si += ar * bi + ai * br
      }
      const dr = sr - (i === j ? 1.0 : 0.0)
      unitErrSq += dr * dr + si * si
    }
  }
  const mesonUnitarityErr = Math.sqrt(unitErrSq)

  const fwdRe = new Float64Array(dimM)
  const fwdIm = new Float64Array(dimM)
  for (let i = 0; i < dimM; i++) {
    fwdRe[i] = atNum(uRe, i * dimM)
    fwdIm[i] = atNum(uIm, i * dimM)
  }
  let rewSq = 0.0
  for (let i = 0; i < dimM; i++) {
    let sr = 0.0
    let si = 0.0
    for (let j = 0; j < dimM; j++) {
      const ar = atNum(uRe, j * dimM + i)
      const ai = -atNum(uIm, j * dimM + i)
      sr += ar * atNum(fwdRe, j) - ai * atNum(fwdIm, j)
      si += ar * atNum(fwdIm, j) + ai * atNum(fwdRe, j)
    }
    const dr = sr - (i === 0 ? 1.0 : 0.0)
    rewSq += dr * dr + si * si
  }
  const mesonRewindErr = Math.sqrt(rewSq)

  // Isolated single quark physical dim on closed 4-site ring (must be exact 0)
  let isolatedQuarkDim = 0
  for (let e0 = 0; e0 < 3; e0++) {
    for (let e1 = 0; e1 < 3; e1++) {
      for (let e2 = 0; e2 < 3; e2++) {
        for (let e3 = 0; e3 < 3; e3++) {
          const e = [e0, e1, e2, e3]
          let ok = true
          for (let x = 0; x < 4; x++) {
            const rho = x === 0 ? 1 : 0
            if (z3Mod(at(e, x) - at(e, (x + 3) % 4) - rho) !== 0) {
              ok = false
              break
            }
          }
          if (ok) isolatedQuarkDim++
        }
      }
    }
  }

  // Exact 3-quark color-singlet baryon (qqq) on 3-site closed triangle plaquette (81 states)
  const barStates: [number, number, number, number, number, number][] = []
  const barKey = (q1: number, q2: number, q3: number, e0: number, e1: number, e2: number): number =>
    ((((q1 * 3 + q2) * 3 + q3) * 3 + e0) * 3 + e1) * 3 + e2
  const barMap = new Map<number, number>()
  for (let q1 = 0; q1 < 3; q1++) {
    for (let q2 = 0; q2 < 3; q2++) {
      for (let q3 = 0; q3 < 3; q3++) {
        for (let e0 = 0; e0 < 3; e0++) {
          for (let e1 = 0; e1 < 3; e1++) {
            for (let e2 = 0; e2 < 3; e2++) {
              const e = [e0, e1, e2]
              let ok = true
              for (let x = 0; x < 3; x++) {
                const rho = (q1 === x ? 1 : 0) + (q2 === x ? 1 : 0) + (q3 === x ? 1 : 0)
                if (z3Mod(at(e, x) - at(e, (x + 2) % 3) - rho) !== 0) {
                  ok = false
                  break
                }
              }
              if (ok) {
                barMap.set(barKey(q1, q2, q3, e0, e1, e2), barStates.length)
                barStates.push([q1, q2, q3, e0, e1, e2])
              }
            }
          }
        }
      }
    }
  }
  const dimB = barStates.length
  const hBar = new Float64Array(dimB * dimB)
  for (let col = 0; col < dimB; col++) {
    const [q1, q2, q3, e0, e1, e2] = at(barStates, col)
    hBar[col * dimB + col] =
      atNum(hBar, col * dimB + col) + gESq * (z3Casimir(e0) + z3Casimir(e1) + z3Casimir(e2))

    const addB = (k: number, amp: number): void => {
      const row = barMap.get(k)
      if (row !== undefined) hBar[row * dimB + col] = atNum(hBar, row * dimB + col) + amp
    }

    const qs: [number, number, number] = [q1, q2, q3]
    for (let w = 0; w < 3; w++) {
      const q = at(qs, w)
      const eP: [number, number, number] = [e0, e1, e2]
      eP[q] = z3Mod(at(eP, q) - 1)
      const qP: [number, number, number] = [q1, q2, q3]
      qP[w] = (q + 1) % 3
      addB(barKey(qP[0], qP[1], qP[2], eP[0], eP[1], eP[2]), -tHop)

      const prev = (q + 2) % 3
      const eM: [number, number, number] = [e0, e1, e2]
      eM[prev] = z3Mod(at(eM, prev) + 1)
      const qM: [number, number, number] = [q1, q2, q3]
      qM[w] = prev
      addB(barKey(qM[0], qM[1], qM[2], eM[0], eM[1], eM[2]), -tHop)
    }
    addB(barKey(q1, q2, q3, z3Mod(e0 + 1), z3Mod(e1 + 1), z3Mod(e2 + 1)), -invGe2)
    addB(barKey(q1, q2, q3, z3Mod(e0 - 1), z3Mod(e1 - 1), z3Mod(e2 - 1)), -invGe2)
  }

  const { values: bVals, vectors: bVecs } = symmetricEigen(hBar, dimB)
  const baryonGroundEnergy = atNum(bVals, 0)
  let baryonCompactProb = 0.0
  for (let idx = 0; idx < dimB; idx++) {
    const [q1, q2, q3] = at(barStates, idx)
    if (q1 === q2 && q2 === q3) {
      const a = atNum(bVecs, idx * dimB)
      baryonCompactProb += a * a
    }
  }
  const pinnedBaryon = (q1T: number, q2T: number, q3T: number): number => {
    const sub: number[] = []
    for (let idx = 0; idx < dimB; idx++) {
      const [q1, q2, q3] = at(barStates, idx)
      if (q1 === q1T && q2 === q2T && q3 === q3T) sub.push(idx)
    }
    const sd = sub.length
    const hSub = new Float64Array(sd * sd)
    for (let r = 0; r < sd; r++) {
      const pr = at(sub, r)
      for (let c = 0; c < sd; c++) hSub[r * sd + c] = atNum(hBar, pr * dimB + at(sub, c))
    }
    return atNum(symmetricEigen(hSub, sd).values, 0)
  }
  const baryonPinnedCompact = pinnedBaryon(0, 0, 0)
  const baryonPinnedSeparated = pinnedBaryon(0, 1, 2)

  // Open 6-site (5-link) microscopic link-string energy V_link(r)
  const chainVLink: number[] = []
  for (let r = 0; r <= 5; r++) {
    let vE = 0.0
    let runningFlux = 0
    for (let link = 0; link < 5; link++) {
      const rho = (link === 0 ? 1 : 0) - (link === r ? 1 : 0)
      runningFlux = z3Mod(runningFlux + rho)
      vE += gESq * z3Casimir(runningFlux)
    }
    chainVLink.push(vE)
  }
  const meanR = 2.5
  const meanV = chainVLink.reduce((acc, v) => acc + v, 0.0) / 6.0
  let num = 0.0
  let den = 0.0
  for (let r = 0; r <= 5; r++) {
    const dr = r - meanR
    num += dr * (at(chainVLink, r) - meanV)
    den += dr * dr
  }
  const sigmaMeasured = num / den
  let ssRes = 0.0
  let ssTot = 0.0
  for (let r = 0; r <= 5; r++) {
    const v = at(chainVLink, r)
    const pred = sigmaMeasured * r
    ssRes += (v - pred) * (v - pred)
    ssTot += (v - meanV) * (v - meanV)
  }
  const stringR2 = ssTot > 0.0 ? 1.0 - ssRes / ssTot : 0.0

  return {
    tHop,
    gESq,
    c2Fund,
    sigmaLinkExpected: sigmaExpected,
    sigmaLinkMeasured: sigmaMeasured,
    stringLinearityR2: stringR2,
    unrestrictedMesonDim: nFull,
    physicalMesonDim: dimM,
    physicalBaryonDim: dimB,
    isolatedQuarkPhysicalDim: isolatedQuarkDim,
    maxGaussCommutatorNorm: maxComm,
    mesonGroundEnergy,
    mesonBoundProbD0,
    mesonMeanSeparation: mesonMeanSep,
    mesonPinnedD0Energy: mesonPinnedD0,
    mesonPinnedD1Energy: mesonPinnedD1,
    mesonPinnedD2Energy: mesonPinnedD2,
    mesonBindingGapVsD1: mesonPinnedD1 - mesonPinnedD0,
    mesonUnitarityErr,
    mesonRewindErr,
    baryonGroundEnergy,
    baryonCompactProbD0: baryonCompactProb,
    baryonPinnedCompactEnergy: baryonPinnedCompact,
    baryonPinnedSeparatedEnergy: baryonPinnedSeparated,
    baryonBindingGap: baryonPinnedSeparated - baryonPinnedCompact,
    chainVLink,
  }
}

// =================================================================================================
// PART 2: DISCRETE 3D LATTICE GAUSS-LAW 1/r MICRO-ATOM (1s, 2s, 2p, 3d) ON D_4 VS Z^3
// =================================================================================================

type StencilKind = 'd4' | 'z3'
type OhIrrep = 'a1g' | 't1u' | 't2g' | 'eg'

function stencilNeighbors(kind: StencilKind): readonly { readonly d: readonly [number, number, number]; readonly w: number }[] {
  const out: { readonly d: readonly [number, number, number]; readonly w: number }[] = []
  if (kind === 'z3') {
    for (const s of [-1, 1]) {
      out.push({ d: [s, 0, 0], w: 1.0 })
      out.push({ d: [0, s, 0], w: 1.0 })
      out.push({ d: [0, 0, s], w: 1.0 })
    }
  } else {
    for (const s of [-1, 1]) {
      out.push({ d: [s, 0, 0], w: 1.0 / 3.0 })
      out.push({ d: [0, s, 0], w: 1.0 / 3.0 })
      out.push({ d: [0, 0, s], w: 1.0 / 3.0 })
    }
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        out.push({ d: [sx, sy, 0], w: 1.0 / 6.0 })
        out.push({ d: [sx, 0, sy], w: 1.0 / 6.0 })
        out.push({ d: [0, sx, sy], w: 1.0 / 6.0 })
      }
    }
  }
  return out
}

function laplacianSymbol(kind: StencilKind, kx: number, ky: number, kz: number): number {
  const cx = Math.cos(kx)
  const cy = Math.cos(ky)
  const cz = Math.cos(kz)
  if (kind === 'z3') {
    return 2.0 * (1.0 - cx) + 2.0 * (1.0 - cy) + 2.0 * (1.0 - cz)
  }
  const axial = (2.0 / 3.0) * (1.0 - cx + (1.0 - cy) + (1.0 - cz))
  const diag = (2.0 / 3.0) * (1.0 - cx * cy + (1.0 - cy * cz) + (1.0 - cz * cx))
  return axial + diag
}

function solve3dLatticeGaussPoisson(
  l: number,
  kind: StencilKind,
  qCore: number,
  corruptSource = false,
): { readonly phi: Float64Array; readonly maxResidual: number } {
  const n3 = l * l * l
  const invN3 = 1.0 / n3
  const cosTab = new Float64Array(l * l)
  const twoPiL = (2.0 * Math.PI) / l
  for (let a = 0; a < l; a++) {
    for (let b = 0; b < l; b++) {
      cosTab[a * l + b] = Math.cos(twoPiL * a * b)
    }
  }

  const gHat = new Float64Array(n3)
  const qScale = corruptSource ? 0.5 * qCore : qCore
  for (let kx = 0; kx < l; kx++) {
    const px = twoPiL * kx
    for (let ky = 0; ky < l; ky++) {
      const py = twoPiL * ky
      for (let kz = 0; kz < l; kz++) {
        if (kx === 0 && ky === 0 && kz === 0) continue
        const pz = twoPiL * kz
        const lam = laplacianSymbol(kind, px, py, pz)
        gHat[(kx * l + ky) * l + kz] = (qScale * invN3) / lam
      }
    }
  }

  const t1 = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let ky = 0; ky < l; ky++) {
      for (let kz = 0; kz < l; kz++) {
        let sum = 0.0
        for (let kx = 0; kx < l; kx++) sum += atNum(gHat, (kx * l + ky) * l + kz) * atNum(cosTab, x * l + kx)
        t1[(x * l + ky) * l + kz] = sum
      }
    }
  }
  const t2 = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let kz = 0; kz < l; kz++) {
        let sum = 0.0
        for (let ky = 0; ky < l; ky++) sum += atNum(t1, (x * l + ky) * l + kz) * atNum(cosTab, y * l + ky)
        t2[(x * l + y) * l + kz] = sum
      }
    }
  }
  const phi = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        let sum = 0.0
        for (let kz = 0; kz < l; kz++) sum += atNum(t2, (x * l + y) * l + kz) * atNum(cosTab, z * l + kz)
        phi[(x * l + y) * l + z] = sum
      }
    }
  }

  const nbrs = stencilNeighbors(kind)
  let maxRes = 0.0
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        const idx = (x * l + y) * l + z
        const p0 = atNum(phi, idx)
        let divE = 0.0
        for (const nb of nbrs) {
          const nx = (((x + nb.d[0]) % l) + l) % l
          const ny = (((y + nb.d[1]) % l) + l) % l
          const nz = (((z + nb.d[2]) % l) + l) % l
          divE += nb.w * (p0 - atNum(phi, (nx * l + ny) * l + nz))
        }
        const rho = qCore * ((x === 0 && y === 0 && z === 0 ? 1.0 : 0.0) - invN3)
        const err = Math.abs(divE - rho)
        if (err > maxRes) maxRes = err
      }
    }
  }
  return { phi, maxResidual: maxRes }
}

function solveAtomIrrep(
  l: number,
  kind: StencilKind,
  tLat: number,
  vPot: Float64Array,
  irrep: OhIrrep,
  numStates: number,
): { readonly evals: readonly number[]; readonly fullVecs: readonly Float64Array[]; readonly maxRes: number } {
  const half = Math.floor(l / 2)
  const n3 = l * l * l
  const siteIdx = (x: number, y: number, z: number): number => (x * l + y) * l + z
  const refl = (u: number): number => (l - u) % l

  const basis: [number, number][][] = []
  const addOrbit = (terms: readonly [number, number, number, number][]): void => {
    const acc = new Map<number, number>()
    for (const [x, y, z, w] of terms) {
      const id = siteIdx(x, y, z)
      acc.set(id, (acc.get(id) ?? 0.0) + w)
    }
    let normSq = 0.0
    for (const val of acc.values()) normSq += val * val
    if (normSq > 1e-12) {
      const invN = 1.0 / Math.sqrt(normSq)
      const vecT: [number, number][] = []
      const keys = [...acc.keys()].sort((a, b) => a - b)
      for (const k of keys) {
        const v = acc.get(k) ?? 0.0
        if (Math.abs(v) > 1e-14) vecT.push([k, v * invN])
      }
      basis.push(vecT)
    }
  }

  if (irrep === 'a1g') {
    for (let a = 0; a <= half; a++) {
      for (let b = a; b <= half; b++) {
        for (let c = b; c <= half; c++) {
          const perms: readonly [number, number, number][] = [
            [a, b, c],
            [a, c, b],
            [b, a, c],
            [b, c, a],
            [c, a, b],
            [c, b, a],
          ]
          const terms: [number, number, number, number][] = []
          for (const p of perms) {
            for (let sx = 0; sx < 2; sx++) {
              const x = sx === 0 ? p[0] : refl(p[0])
              for (let sy = 0; sy < 2; sy++) {
                const y = sy === 0 ? p[1] : refl(p[1])
                for (let sz = 0; sz < 2; sz++) {
                  const z = sz === 0 ? p[2] : refl(p[2])
                  terms.push([x, y, z, 1.0])
                }
              }
            }
          }
          addOrbit(terms)
        }
      }
    }
  } else if (irrep === 't1u') {
    for (let a = 1; a < half; a++) {
      for (let b = 0; b <= half; b++) {
        for (let c = b; c <= half; c++) {
          const terms: [number, number, number, number][] = []
          for (const [yy, zz] of [
            [b, c],
            [c, b],
          ] as const) {
            for (const [xx, sgnX] of [
              [a, 1.0],
              [refl(a), -1.0],
            ] as const) {
              for (let sy = 0; sy < 2; sy++) {
                const y = sy === 0 ? yy : refl(yy)
                for (let sz = 0; sz < 2; sz++) {
                  const z = sz === 0 ? zz : refl(zz)
                  terms.push([xx, y, z, sgnX])
                }
              }
            }
          }
          addOrbit(terms)
        }
      }
    }
  } else if (irrep === 't2g') {
    for (let a = 1; a < half; a++) {
      for (let b = a; b < half; b++) {
        for (let c = 0; c <= half; c++) {
          const terms: [number, number, number, number][] = []
          for (const [xx0, yy0] of [
            [a, b],
            [b, a],
          ] as const) {
            for (const [xx, sx] of [
              [xx0, 1.0],
              [refl(xx0), -1.0],
            ] as const) {
              for (const [yy, sy] of [
                [yy0, 1.0],
                [refl(yy0), -1.0],
              ] as const) {
                for (let sz = 0; sz < 2; sz++) {
                  const z = sz === 0 ? c : refl(c)
                  terms.push([xx, yy, z, sx * sy])
                }
              }
            }
          }
          addOrbit(terms)
        }
      }
    }
  } else {
    for (let a = 0; a <= half; a++) {
      for (let b = a + 1; b <= half; b++) {
        for (let c = 0; c <= half; c++) {
          const terms: [number, number, number, number][] = []
          for (const [xx0, yy0, sgn] of [
            [a, b, 1.0],
            [b, a, -1.0],
          ] as const) {
            for (let sx = 0; sx < 2; sx++) {
              const xx = sx === 0 ? xx0 : refl(xx0)
              for (let sy = 0; sy < 2; sy++) {
                const yy = sy === 0 ? yy0 : refl(yy0)
                for (let sz = 0; sz < 2; sz++) {
                  const zz = sz === 0 ? c : refl(c)
                  terms.push([xx, yy, zz, sgn])
                }
              }
            }
          }
          addOrbit(terms)
        }
      }
    }
  }

  const dim = basis.length
  const nbrs = stencilNeighbors(kind)
  const wSum = nbrs.reduce((acc, nb) => acc + nb.w, 0.0)
  const siteBasisIdx = new Int32Array(n3).fill(-1)
  const siteBasisCoeff = new Float64Array(n3)
  for (let bi = 0; bi < dim; bi++) {
    for (const [s, coeff] of at(basis, bi)) {
      siteBasisIdx[s] = bi
      siteBasisCoeff[s] = coeff
    }
  }

  const hSub = new Float64Array(dim * dim)
  for (let bj = 0; bj < dim; bj++) {
    for (const [s, cj] of at(basis, bj)) {
      const z = s % l
      const y = Math.floor(s / l) % l
      const x = Math.floor(s / (l * l))
      hSub[bj * dim + bj] = atNum(hSub, bj * dim + bj) + cj * cj * (tLat * wSum + atNum(vPot, s))
      for (const nb of nbrs) {
        const nx = (((x + nb.d[0]) % l) + l) % l
        const ny = (((y + nb.d[1]) % l) + l) % l
        const nz = (((z + nb.d[2]) % l) + l) % l
        const ns = siteIdx(nx, ny, nz)
        const bi = siteBasisIdx[ns] ?? -1
        if (bi >= 0) {
          const ci = atNum(siteBasisCoeff, ns)
          hSub[bi * dim + bj] = atNum(hSub, bi * dim + bj) - tLat * nb.w * ci * cj
        }
      }
    }
  }

  const { values, vectors } = symmetricEigen(hSub, dim)
  const kTake = Math.min(numStates, dim)
  const outEvals: number[] = []
  const outFullVecs: Float64Array[] = []
  let maxRes = 0.0

  for (let m = 0; m < kTake; m++) {
    const ev = atNum(values, m)
    const psi = new Float64Array(n3)
    for (let bi = 0; bi < dim; bi++) {
      const amp = atNum(vectors, bi * dim + m)
      for (const [s, c] of at(basis, bi)) {
        psi[s] = atNum(psi, s) + amp * c
      }
    }
    let resSq = 0.0
    for (let x = 0; x < l; x++) {
      for (let y = 0; y < l; y++) {
        for (let z = 0; z < l; z++) {
          const s = siteIdx(x, y, z)
          let hpsi = (tLat * wSum + atNum(vPot, s)) * atNum(psi, s)
          for (const nb of nbrs) {
            const nx = (((x + nb.d[0]) % l) + l) % l
            const ny = (((y + nb.d[1]) % l) + l) % l
            const nz = (((z + nb.d[2]) % l) + l) % l
            hpsi -= tLat * nb.w * atNum(psi, siteIdx(nx, ny, nz))
          }
          const diff = hpsi - ev * atNum(psi, s)
          resSq += diff * diff
        }
      }
    }
    const rn = Math.sqrt(resSq)
    if (rn > maxRes) maxRes = rn
    outEvals.push(ev)
    outFullVecs.push(psi)
  }
  return { evals: outEvals, fullVecs: outFullVecs, maxRes }
}

export interface Part2Options {
  readonly smoke?: boolean
  readonly useZ3ForD4Atom?: boolean
  readonly corruptGaussPoisson?: boolean
}

export interface Part2Result {
  readonly latticeSide: number
  readonly tLat: number
  readonly qCore: number
  readonly eCharge: number
  readonly d4GaussResidual: number
  readonly z3GaussResidual: number
  readonly d4PotOnAxisR3: number
  readonly d4PotOffAxisR3: number
  readonly d4PotRelAnisotropy: number
  readonly z3PotOnAxisR3: number
  readonly z3PotOffAxisR3: number
  readonly z3PotRelAnisotropy: number
  readonly gaussPotIsotropyGain: number
  readonly d4E1s: number
  readonly d4E2s: number
  readonly d4E2p: number
  readonly d4E3dT2g: number
  readonly d4E3dEg: number
  readonly d43dCrystalSplit: number
  readonly z3E1s: number
  readonly z3E2s: number
  readonly z3E2p: number
  readonly z3E3dT2g: number
  readonly z3E3dEg: number
  readonly z33dCrystalSplit: number
  readonly crystalSplitSuppression: number
  readonly microscopicOmega21: number
  readonly microscopicDipole1s2p: number
  readonly maxFullLatticeEigResidual: number
}

export function runPart2LatticeGaussMicroAtom(opts: Part2Options = {}): Part2Result {
  const l = opts.smoke ? 8 : 12
  const tLat = 1.0
  const qCore = 1.0
  const eCharge = 56.0
  const half = Math.floor(l / 2)
  const d4Kind: StencilKind = opts.useZ3ForD4Atom ? 'z3' : 'd4'

  const { phi: phiD4, maxResidual: resD4 } = solve3dLatticeGaussPoisson(
    l,
    d4Kind,
    qCore,
    Boolean(opts.corruptGaussPoisson),
  )
  const { phi: phiZ3, maxResidual: resZ3 } = solve3dLatticeGaussPoisson(l, 'z3', qCore, false)

  const idx = (x: number, y: number, z: number): number => (x * l + y) * l + z
  const farD4 = atNum(phiD4, idx(half, half, half))
  const farZ3 = atNum(phiZ3, idx(half, half, half))

  const vD4 = new Float64Array(phiD4.length)
  const vZ3 = new Float64Array(phiZ3.length)
  for (let i = 0; i < phiD4.length; i++) {
    vD4[i] = -eCharge * (atNum(phiD4, i) - farD4)
    vZ3[i] = -eCharge * (atNum(phiZ3, i) - farZ3)
  }

  const d4On = atNum(phiD4, idx(3, 0, 0)) - farD4
  const d4Off = atNum(phiD4, idx(2, 2, 1)) - farD4
  const d4PotAniso = Math.abs(d4On - d4Off) / (0.5 * (Math.abs(d4On) + Math.abs(d4Off)))

  const z3On = atNum(phiZ3, idx(3, 0, 0)) - farZ3
  const z3Off = atNum(phiZ3, idx(2, 2, 1)) - farZ3
  const z3PotAniso = Math.abs(z3On - z3Off) / (0.5 * (Math.abs(z3On) + Math.abs(z3Off)))

  const d4A1g = solveAtomIrrep(l, d4Kind, tLat, vD4, 'a1g', 2)
  const d4T1u = solveAtomIrrep(l, d4Kind, tLat, vD4, 't1u', 1)
  const d4T2g = solveAtomIrrep(l, d4Kind, tLat, vD4, 't2g', 1)
  const d4Eg = solveAtomIrrep(l, d4Kind, tLat, vD4, 'eg', 1)

  const z3A1g = solveAtomIrrep(l, 'z3', tLat, vZ3, 'a1g', 2)
  const z3T1u = solveAtomIrrep(l, 'z3', tLat, vZ3, 't1u', 1)
  const z3T2g = solveAtomIrrep(l, 'z3', tLat, vZ3, 't2g', 1)
  const z3Eg = solveAtomIrrep(l, 'z3', tLat, vZ3, 'eg', 1)

  const maxEigRes = Math.max(
    d4A1g.maxRes,
    d4T1u.maxRes,
    d4T2g.maxRes,
    d4Eg.maxRes,
    z3A1g.maxRes,
    z3T1u.maxRes,
    z3T2g.maxRes,
    z3Eg.maxRes,
  )

  const psi1s = at(d4A1g.fullVecs, 0)
  const psi2p = at(d4T1u.fullVecs, 0)
  let dipole = 0.0
  for (let x = 0; x < l; x++) {
    const xSigned = x <= half ? x : x - l
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        const s = idx(x, y, z)
        dipole += atNum(psi1s, s) * xSigned * atNum(psi2p, s)
      }
    }
  }

  const d4Split = Math.abs(at(d4T2g.evals, 0) - at(d4Eg.evals, 0))
  const z3Split = Math.abs(at(z3T2g.evals, 0) - at(z3Eg.evals, 0))

  return {
    latticeSide: l,
    tLat,
    qCore,
    eCharge,
    d4GaussResidual: resD4,
    z3GaussResidual: resZ3,
    d4PotOnAxisR3: d4On,
    d4PotOffAxisR3: d4Off,
    d4PotRelAnisotropy: d4PotAniso,
    z3PotOnAxisR3: z3On,
    z3PotOffAxisR3: z3Off,
    z3PotRelAnisotropy: z3PotAniso,
    gaussPotIsotropyGain: z3PotAniso / d4PotAniso,
    d4E1s: at(d4A1g.evals, 0),
    d4E2s: at(d4A1g.evals, 1),
    d4E2p: at(d4T1u.evals, 0),
    d4E3dT2g: at(d4T2g.evals, 0),
    d4E3dEg: at(d4Eg.evals, 0),
    d43dCrystalSplit: d4Split,
    z3E1s: at(z3A1g.evals, 0),
    z3E2s: at(z3A1g.evals, 1),
    z3E2p: at(z3T1u.evals, 0),
    z3E3dT2g: at(z3T2g.evals, 0),
    z3E3dEg: at(z3Eg.evals, 0),
    z33dCrystalSplit: z3Split,
    crystalSplitSuppression: z3Split / d4Split,
    microscopicOmega21: at(d4T1u.evals, 0) - at(d4A1g.evals, 0),
    microscopicDipole1s2p: Math.abs(dipole),
    maxFullLatticeEigResidual: maxEigRes,
  }
}

// =================================================================================================
// PART 3: TWO-COMPOSITE PAULI-EXCLUDED MOLECULAR SPLITTING VS BOSONIC COLLAPSE
// =================================================================================================

export interface MolCurvePoint {
  readonly r: number
  readonly eSinglet: number
  readonly eTriplet: number
  readonly splitTripletMinusSinglet: number
  readonly singletDoubleOcc: number
  readonly tripletDoubleOcc: number
}

export interface Part3Options {
  readonly smoke?: boolean
  readonly bosonicSpinAlignedControl?: boolean
  readonly zeroMolecularAttraction?: boolean
}

export interface Part3Result {
  readonly chainSites: number
  readonly greenLatticeSide: number
  readonly tMol: number
  readonly gMol: number
  readonly singletFockDim: number
  readonly tripletFockDim: number
  readonly rEq: number
  readonly eSingletEq: number
  readonly eTripletEq: number
  readonly eSingletDissoc: number
  readonly eTripletDissoc: number
  readonly dissociationEnergy: number
  readonly singletTripletSplitEq: number
  readonly singletDoubleOccEq: number
  readonly tripletDoubleOccEq: number
  readonly bosonicCollapseEnergyEq: number
  readonly bosonicCollapseSplitEq: number
  readonly threeFermionCoreEnergy: number
  readonly threeBosonCoreEnergy: number
  readonly threeParticlePauliGap: number
  readonly curve: readonly MolCurvePoint[]
}

export function runPart3TwoCompositePauliMolecule(opts: Part3Options = {}): Part3Result {
  const mSites = opts.smoke ? 10 : 12
  const lGreen = opts.smoke ? 20 : 24
  const tMol = 1.0
  const gMol = opts.zeroMolecularAttraction ? 0.0 : 14.0

  const { phi: phiD4 } = solve3dLatticeGaussPoisson(lGreen, 'd4', 1.0, false)
  const halfG = Math.floor(lGreen / 2)
  const far = atNum(phiD4, (halfG * lGreen + halfG) * lGreen + halfG)
  const gLat = new Float64Array(mSites)
  for (let d = 0; d < mSites; d++) gLat[d] = atNum(phiD4, d * lGreen * lGreen) - far

  const symPairs: [number, number][] = []
  const symIdx: number[][] = Array.from({ length: mSites }, () => new Array<number>(mSites).fill(-1))
  for (let a = 0; a < mSites; a++) {
    for (let b = a; b < mSites; b++) {
      const id = symPairs.length
      symPairs.push([a, b])
      at(symIdx, a)[b] = id
      at(symIdx, b)[a] = id
    }
  }
  const antiPairs: [number, number][] = []
  const antiIdx: number[][] = Array.from({ length: mSites }, () => new Array<number>(mSites).fill(-1))
  for (let a = 0; a < mSites; a++) {
    for (let b = a + 1; b < mSites; b++) {
      const id = antiPairs.length
      antiPairs.push([a, b])
      at(antiIdx, a)[b] = id
      at(antiIdx, b)[a] = id
    }
  }

  const dimS = symPairs.length
  const dimA = antiPairs.length
  const rMax = opts.smoke ? 5 : 6
  const invS2 = 1.0 / Math.sqrt(2.0)
  const curve: MolCurvePoint[] = []

  for (let r = 0; r <= rMax; r++) {
    const c1 = Math.floor((mSites - 1 - r) / 2)
    const c2 = c1 + r
    const vCc = gMol * atNum(gLat, r)
    const vCore = (x: number): number => -gMol * (atNum(gLat, Math.abs(x - c1)) + atNum(gLat, Math.abs(x - c2)))

    const hs = new Float64Array(dimS * dimS)
    for (let col = 0; col < dimS; col++) {
      const [a, b] = at(symPairs, col)
      hs[col * dimS + col] = 4.0 * tMol + vCore(a) + vCore(b) + gMol * atNum(gLat, Math.abs(a - b)) + vCc
      const ket: [number, number, number][] = a === b ? [[a, b, 1.0]] : [[a, b, invS2], [b, a, invS2]]
      for (const [x1, x2, amp] of ket) {
        for (const dx of [-1, 1]) {
          const u = x1 + dx
          if (u >= 0 && u < mSites) {
            const p = u <= x2 ? u : x2
            const q = u <= x2 ? x2 : u
            const row = at(at(symIdx, p), q)
            const braAmp = p === q ? 1.0 : invS2
            hs[row * dimS + col] = atNum(hs, row * dimS + col) - tMol * amp * braAmp
          }
        }
        for (const dx of [-1, 1]) {
          const v = x2 + dx
          if (v >= 0 && v < mSites) {
            const p = x1 <= v ? x1 : v
            const q = x1 <= v ? v : x1
            const row = at(at(symIdx, p), q)
            const braAmp = p === q ? 1.0 : invS2
            hs[row * dimS + col] = atNum(hs, row * dimS + col) - tMol * amp * braAmp
          }
        }
      }
    }

    const ha = new Float64Array(dimA * dimA)
    for (let col = 0; col < dimA; col++) {
      const [a, b] = at(antiPairs, col)
      ha[col * dimA + col] = 4.0 * tMol + vCore(a) + vCore(b) + gMol * atNum(gLat, Math.abs(a - b)) + vCc
      const ket: readonly [number, number, number][] = [
        [a, b, invS2],
        [b, a, -invS2],
      ]
      for (const [x1, x2, amp] of ket) {
        for (const dx of [-1, 1]) {
          const u = x1 + dx
          if (u >= 0 && u < mSites && u !== x2) {
            const p = u < x2 ? u : x2
            const q = u < x2 ? x2 : u
            const sgn = u < x2 ? 1.0 : -1.0
            const row = at(at(antiIdx, p), q)
            ha[row * dimA + col] = atNum(ha, row * dimA + col) - tMol * amp * sgn * invS2
          }
        }
        for (const dx of [-1, 1]) {
          const v = x2 + dx
          if (v >= 0 && v < mSites && x1 !== v) {
            const p = x1 < v ? x1 : v
            const q = x1 < v ? v : x1
            const sgn = x1 < v ? 1.0 : -1.0
            const row = at(at(antiIdx, p), q)
            ha[row * dimA + col] = atNum(ha, row * dimA + col) - tMol * amp * sgn * invS2
          }
        }
      }
    }

    const { values: es, vectors: vs } = symmetricEigen(hs, dimS)
    const { values: ea } = symmetricEigen(ha, dimA)
    let doubleOccS = 0.0
    for (let idx = 0; idx < dimS; idx++) {
      const [a, b] = at(symPairs, idx)
      if (a === b) {
        const amp = atNum(vs, idx * dimS)
        doubleOccS += amp * amp
      }
    }

    const eSing = atNum(es, 0)
    const eTrip = opts.bosonicSpinAlignedControl ? eSing : atNum(ea, 0)
    const tripDocc = opts.bosonicSpinAlignedControl ? doubleOccS : 0.0

    curve.push({
      r,
      eSinglet: eSing,
      eTriplet: eTrip,
      splitTripletMinusSinglet: eTrip - eSing,
      singletDoubleOcc: doubleOccS,
      tripletDoubleOcc: tripDocc,
    })
  }

  let bestI = 0
  for (let i = 1; i < curve.length; i++) {
    if (at(curve, i).eSinglet < at(curve, bestI).eSinglet) bestI = i
  }
  const eq = at(curve, bestI)
  const last = at(curve, curve.length - 1)

  // Exact 3-particle spin-aligned core test (M_3 = 8 sites, Z = 3 core at site 4)
  const m3 = 8
  const c3 = 4
  const g3 = opts.zeroMolecularAttraction ? 0.0 : 18.0
  const vCore3 = (x: number): number => -3.0 * g3 * atNum(gLat, Math.abs(x - c3))

  const f3Basis: [number, number, number][] = []
  const f3Key = (a: number, b: number, c: number): number => (a * m3 + b) * m3 + c
  const f3Map = new Map<number, number>()
  for (let a = 0; a < m3; a++) {
    for (let b = a + 1; b < m3; b++) {
      for (let c = b + 1; c < m3; c++) {
        f3Map.set(f3Key(a, b, c), f3Basis.length)
        f3Basis.push([a, b, c])
      }
    }
  }
  const df3 = f3Basis.length
  const hf3 = new Float64Array(df3 * df3)
  for (let col = 0; col < df3; col++) {
    const [a, b, c] = at(f3Basis, col)
    hf3[col * df3 + col] =
      6.0 * tMol +
      vCore3(a) +
      vCore3(b) +
      vCore3(c) +
      g3 * (atNum(gLat, Math.abs(a - b)) + atNum(gLat, Math.abs(a - c)) + atNum(gLat, Math.abs(b - c)))
    const arr: [number, number, number] = [a, b, c]
    for (let p = 0; p < 3; p++) {
      for (const dx of [-1, 1]) {
        const u = at(arr, p) + dx
        if (u >= 0 && u < m3 && u !== at(arr, (p + 1) % 3) && u !== at(arr, (p + 2) % 3)) {
          const nxt: [number, number, number] = [a, b, c]
          nxt[p] = u
          let swaps = 0
          for (let i = 0; i < 3; i++) {
            for (let j = i + 1; j < 3; j++) {
              if (at(nxt, i) > at(nxt, j)) {
                const tmp = at(nxt, i)
                nxt[i] = at(nxt, j)
                nxt[j] = tmp
                swaps++
              }
            }
          }
          const sgn = swaps % 2 === 0 ? 1.0 : -1.0
          const row = f3Map.get(f3Key(nxt[0], nxt[1], nxt[2]))
          if (row !== undefined) hf3[row * df3 + col] = atNum(hf3, row * df3 + col) - tMol * sgn
        }
      }
    }
  }
  const ef3 = atNum(symmetricEigen(hf3, df3).values, 0)

  const b3Basis: [number, number, number][] = []
  const b3Map = new Map<number, number>()
  for (let a = 0; a < m3; a++) {
    for (let b = a; b < m3; b++) {
      for (let c = b; c < m3; c++) {
        b3Map.set(f3Key(a, b, c), b3Basis.length)
        b3Basis.push([a, b, c])
      }
    }
  }
  const permNorm = (a: number, b: number, c: number): number =>
    Math.sqrt(a === b && b === c ? 1.0 : a === b || b === c ? 3.0 : 6.0)
  const db3 = b3Basis.length
  const hb3 = new Float64Array(db3 * db3)
  for (let col = 0; col < db3; col++) {
    const [a, b, c] = at(b3Basis, col)
    hb3[col * db3 + col] =
      6.0 * tMol +
      vCore3(a) +
      vCore3(b) +
      vCore3(c) +
      g3 * (atNum(gLat, Math.abs(a - b)) + atNum(gLat, Math.abs(a - c)) + atNum(gLat, Math.abs(b - c)))
    const wCol = 1.0 / permNorm(a, b, c)
    const rawPerms: [number, number, number][] = [
      [a, b, c],
      [a, c, b],
      [b, a, c],
      [b, c, a],
      [c, a, b],
      [c, b, a],
    ]
    const seen = new Set<number>()
    for (const triple of rawPerms) {
      const tk = f3Key(triple[0], triple[1], triple[2])
      if (seen.has(tk)) continue
      seen.add(tk)
      for (let p = 0; p < 3; p++) {
        for (const dx of [-1, 1]) {
          const u = at(triple, p) + dx
          if (u >= 0 && u < m3) {
            const nxt = [triple[0], triple[1], triple[2]]
            nxt[p] = u
            nxt.sort((x, y) => x - y)
            const n0 = at(nxt, 0)
            const n1 = at(nxt, 1)
            const n2 = at(nxt, 2)
            const row = b3Map.get(f3Key(n0, n1, n2))
            if (row !== undefined) {
              const wRow = 1.0 / permNorm(n0, n1, n2)
              hb3[row * db3 + col] = atNum(hb3, row * db3 + col) - tMol * wCol * wRow
            }
          }
        }
      }
    }
  }
  const eb3 = atNum(symmetricEigen(hb3, db3).values, 0)
  const f3Final = opts.bosonicSpinAlignedControl ? eb3 : ef3

  return {
    chainSites: mSites,
    greenLatticeSide: lGreen,
    tMol,
    gMol,
    singletFockDim: dimS,
    tripletFockDim: dimA,
    rEq: eq.r,
    eSingletEq: eq.eSinglet,
    eTripletEq: eq.eTriplet,
    eSingletDissoc: last.eSinglet,
    eTripletDissoc: last.eTriplet,
    dissociationEnergy: last.eSinglet - eq.eSinglet,
    singletTripletSplitEq: eq.splitTripletMinusSinglet,
    singletDoubleOccEq: eq.singletDoubleOcc,
    tripletDoubleOccEq: eq.tripletDoubleOcc,
    bosonicCollapseEnergyEq: eq.eSinglet,
    bosonicCollapseSplitEq: 0.0,
    threeFermionCoreEnergy: f3Final,
    threeBosonCoreEnergy: eb3,
    threeParticlePauliGap: f3Final - eb3,
    curve,
  }
}

// =================================================================================================
// PART 4: AUTONOMOUS MICROSCOPIC 2p -> 1s RADIATIVE CAPTURE INTO {3,4,3,4} BRANCHING-TREE BATH
// =================================================================================================

export interface Part4Options {
  readonly collapseTreeTo1D?: boolean
  readonly zeroDipoleCoupling?: boolean
  readonly detuneCapture?: boolean
}

export interface Part4Result {
  readonly branchingB: number
  readonly depthD: number
  readonly treeBathSites: number
  readonly boxBathSites: number
  readonly omega21FromPart2: number
  readonly dipole1s2pFromPart2: number
  readonly gDipBare: number
  readonly gEffMicroscopic: number
  readonly tWall: number
  readonly tTotal: number
  readonly treeFinalP2p: number
  readonly treeFinalP1s: number
  readonly treeLateMeanP1s: number
  readonly treeLatePeakP2p: number
  readonly boxRevivalPeakP2p: number
  readonly revivalSuppressionRatio: number
  readonly unphasedTreeLatePeakP2p: number
  readonly phasedBoxRevivalPeakP2p: number
  readonly fairPhasedRevivalSuppressionRatio: number
  readonly unitarityErr: number
  readonly maxNormDrift: number
  readonly maxEnergyDrift: number
  readonly rewindErr: number
  readonly zeroDipoleFinalP1s: number
  readonly detunedFinalP1s: number
}

function buildTreeCaptureH(
  b: number,
  dMax: number,
  omega21: number,
  gEff: number,
  tEff: number,
  dephaseW: number,
  detuning: number,
): SparseHermitianH {
  const diagArr: number[] = [omega21, omega21 + detuning]
  const uArr: number[] = [0]
  const vArr: number[] = [1]
  const reArr: number[] = [gEff]
  const imArr: number[] = [0.0]

  const jLink = tEff / Math.sqrt(b)
  let levelStart = 1
  let levelCount = 1
  for (let d = 0; d < dMax; d++) {
    const nextStart = diagArr.length
    for (let k = 0; k < levelCount; k++) {
      const parent = levelStart + k
      for (let c = 0; c < b; c++) {
        const child = diagArr.length
        const det =
          dephaseW !== 0.0 && d >= 1
            ? dephaseW * Math.sin(1.618033988749895 * Math.PI * (child * 1.37 + c * 0.73))
            : 0.0
        diagArr.push(omega21 + detuning + det)
        uArr.push(parent)
        vArr.push(child)
        reArr.push(jLink)
        imArr.push(0.0)
      }
    }
    levelStart = nextStart
    levelCount *= b
  }

  return {
    dim: diagArr.length,
    diag: Float64Array.from(diagArr),
    edgeU: Int32Array.from(uArr),
    edgeV: Int32Array.from(vArr),
    edgeRe: Float64Array.from(reArr),
    edgeIm: Float64Array.from(imArr),
    eMid: omega21 + 0.5 * detuning,
    rSpan: 2.0 * tEff + dephaseW + Math.abs(gEff) + 0.5 * Math.abs(detuning) + 0.8,
  }
}

export function runPart4MicroscopicRadiativeCapture(
  part2: Part2Result,
  opts: Part4Options = {},
): Part4Result {
  const b = opts.collapseTreeTo1D ? 1 : 3
  const depth = 5
  const tEff = 1.0
  const omega21 = part2.microscopicOmega21
  const d1s2p = part2.microscopicDipole1s2p
  const gDipBare = opts.zeroDipoleCoupling ? 0.0 : 9.4
  const gEff = gDipBare * d1s2p
  const dephaseW = 0.78
  const detuneMain = opts.detuneCapture ? 3.5 : 0.0

  const hTree = buildTreeCaptureH(b, depth, omega21, gEff, tEff, dephaseW, detuneMain)
  const hBox = buildTreeCaptureH(1, depth, omega21, gEff, tEff, 0.0, 0.0)
  const hUnphasedTree = buildTreeCaptureH(3, depth, omega21, gEff, tEff, 0.0, 0.0)
  const hPhasedBox = buildTreeCaptureH(1, depth, omega21, gEff, tEff, dephaseW, 0.0)
  const hZero = buildTreeCaptureH(3, depth, omega21, 0.0, tEff, 0.78, 0.0)
  const hDetuned = buildTreeCaptureH(3, depth, omega21, 9.4 * d1s2p, tEff, 0.78, 3.5)

  const dt = 0.4
  const nSteps = 60
  const tTotal = nSteps * dt
  const tWall = (2.0 * depth) / (2.0 * tEff)

  let unitarityErr = 0.0
  for (const pIdx of [0, 1, Math.min(2, hTree.dim - 1), Math.min(13, hTree.dim - 1)]) {
    const eRe = new Float64Array(hTree.dim)
    const eIm = new Float64Array(hTree.dim)
    eRe[pIdx] = 1.0
    const fwd = stepSparseChebyshev(hTree, eRe, eIm, dt)
    const bwd = stepSparseChebyshev(hTree, fwd.re, fwd.im, -dt)
    let sq = 0.0
    for (let i = 0; i < hTree.dim; i++) {
      const dr = atNum(bwd.re, i) - atNum(eRe, i)
      const di = atNum(bwd.im, i)
      sq += dr * dr + di * di
    }
    unitarityErr = Math.max(unitarityErr, Math.sqrt(sq))
  }

  let treeRe = new Float64Array(hTree.dim)
  let treeIm = new Float64Array(hTree.dim)
  treeRe[0] = 1.0

  let boxRe = new Float64Array(hBox.dim)
  let boxIm = new Float64Array(hBox.dim)
  boxRe[0] = 1.0

  let unphasedTreeRe = new Float64Array(hUnphasedTree.dim)
  let unphasedTreeIm = new Float64Array(hUnphasedTree.dim)
  unphasedTreeRe[0] = 1.0

  let phasedBoxRe = new Float64Array(hPhasedBox.dim)
  let phasedBoxIm = new Float64Array(hPhasedBox.dim)
  phasedBoxRe[0] = 1.0

  let maxNormDrift = 0.0
  let maxEnergyDrift = 0.0
  let latePeakP2p = 0.0
  let lateSumP1s = 0.0
  let lateCnt = 0
  let boxRevivalPeak = 0.0
  let unphasedTreeLatePeak = 0.0
  let phasedBoxRevivalPeak = 0.0

  for (let s = 1; s <= nSteps; s++) {
    const t = s * dt
    const nxtTree = stepSparseChebyshev(hTree, treeRe, treeIm, dt)
    treeRe = nxtTree.re
    treeIm = nxtTree.im

    const p2pTree = atNum(treeRe, 0) * atNum(treeRe, 0) + atNum(treeIm, 0) * atNum(treeIm, 0)
    let normSq = 0.0
    for (let i = 0; i < hTree.dim; i++) {
      normSq += atNum(treeRe, i) * atNum(treeRe, i) + atNum(treeIm, i) * atNum(treeIm, i)
    }
    maxNormDrift = Math.max(maxNormDrift, Math.abs(normSq - 1.0))
    maxEnergyDrift = Math.max(maxEnergyDrift, Math.abs(evalSparseEnergy(hTree, treeRe, treeIm) - omega21))

    const nxtBox = stepSparseChebyshev(hBox, boxRe, boxIm, dt)
    boxRe = nxtBox.re
    boxIm = nxtBox.im
    const p2pBox = atNum(boxRe, 0) * atNum(boxRe, 0) + atNum(boxIm, 0) * atNum(boxIm, 0)

    const nxtUnphasedTree = stepSparseChebyshev(hUnphasedTree, unphasedTreeRe, unphasedTreeIm, dt)
    unphasedTreeRe = nxtUnphasedTree.re
    unphasedTreeIm = nxtUnphasedTree.im
    const p2pUnphasedTree =
      atNum(unphasedTreeRe, 0) * atNum(unphasedTreeRe, 0) +
      atNum(unphasedTreeIm, 0) * atNum(unphasedTreeIm, 0)

    const nxtPhasedBox = stepSparseChebyshev(hPhasedBox, phasedBoxRe, phasedBoxIm, dt)
    phasedBoxRe = nxtPhasedBox.re
    phasedBoxIm = nxtPhasedBox.im
    const p2pPhasedBox =
      atNum(phasedBoxRe, 0) * atNum(phasedBoxRe, 0) +
      atNum(phasedBoxIm, 0) * atNum(phasedBoxIm, 0)

    if (t >= 2.0 * tWall) {
      if (p2pTree > latePeakP2p) latePeakP2p = p2pTree
      lateSumP1s += 1.0 - p2pTree
      lateCnt++
      if (p2pBox > boxRevivalPeak) boxRevivalPeak = p2pBox
      if (p2pUnphasedTree > unphasedTreeLatePeak) unphasedTreeLatePeak = p2pUnphasedTree
      if (p2pPhasedBox > phasedBoxRevivalPeak) phasedBoxRevivalPeak = p2pPhasedBox
    }
  }

  const treeFinalP2p = atNum(treeRe, 0) * atNum(treeRe, 0) + atNum(treeIm, 0) * atNum(treeIm, 0)
  const treeFinalP1s = 1.0 - treeFinalP2p

  let rewRe = new Float64Array(treeRe)
  let rewIm = new Float64Array(treeIm)
  for (let s = 0; s < nSteps; s++) {
    const prev = stepSparseChebyshev(hTree, rewRe, rewIm, -dt)
    rewRe = prev.re
    rewIm = prev.im
  }
  let rewSq = 0.0
  for (let i = 0; i < hTree.dim; i++) {
    const dr = atNum(rewRe, i) - (i === 0 ? 1.0 : 0.0)
    const di = atNum(rewIm, i)
    rewSq += dr * dr + di * di
  }
  const rewindErr = Math.sqrt(rewSq)

  const runFinalP1s = (h: SparseHermitianH): number => {
    let r = new Float64Array(h.dim)
    let im = new Float64Array(h.dim)
    r[0] = 1.0
    for (let s = 0; s < nSteps; s++) {
      const nxt = stepSparseChebyshev(h, r, im, dt)
      r = nxt.re
      im = nxt.im
    }
    return 1.0 - (atNum(r, 0) * atNum(r, 0) + atNum(im, 0) * atNum(im, 0))
  }

  return {
    branchingB: b,
    depthD: depth,
    treeBathSites: hTree.dim - 1,
    boxBathSites: hBox.dim - 1,
    omega21FromPart2: omega21,
    dipole1s2pFromPart2: d1s2p,
    gDipBare,
    gEffMicroscopic: gEff,
    tWall,
    tTotal,
    treeFinalP2p,
    treeFinalP1s,
    treeLateMeanP1s: lateSumP1s / lateCnt,
    treeLatePeakP2p: latePeakP2p,
    boxRevivalPeakP2p: boxRevivalPeak,
    revivalSuppressionRatio: boxRevivalPeak / latePeakP2p,
    unphasedTreeLatePeakP2p: unphasedTreeLatePeak,
    phasedBoxRevivalPeakP2p: phasedBoxRevivalPeak,
    fairPhasedRevivalSuppressionRatio: phasedBoxRevivalPeak / latePeakP2p,
    unitarityErr,
    maxNormDrift,
    maxEnergyDrift,
    rewindErr,
    zeroDipoleFinalP1s: runFinalP1s(hZero),
    detunedFinalP1s: runFinalP1s(hDetuned),
  }
}

// =================================================================================================
// PART 5: UNCONSTRAINED 2x2 PLAQUETTE Z_3 KOGUT-SUSSKIND COLD-VACUUM NUCLEATION, C-ODD VALUE ARROW,
//         CONTINUUM a -> a/2 -> a/4 CONVERGENCE, AND 10^25 PLANCK-TO-BOHR CEILING
// =================================================================================================

// 729 = 81 x 9 Hilbert-space decomposition: exact unconstrained 3^4 = 81-state 4-plaquette
// pure-gauge loop space tensored with the 9-sector vacuum plus single outer-boundary dipole
// matter space (excluding multi-pair and interior-edge dipoles).
function ks2x2EdgesAndCharges(
  sec: number,
  m: readonly [number, number, number, number],
  corruptGaussShift = false,
): { readonly edges: Int32Array; readonly rho: Int32Array } {
  const e = new Int32Array(12)
  e[0] = z3Mod(m[0])
  e[1] = z3Mod(m[1])
  e[2] = z3Mod(m[2] - m[0])
  e[3] = z3Mod(m[3] - m[1])
  e[4] = z3Mod(-m[2])
  e[5] = z3Mod(-m[3])
  e[6] = z3Mod(-m[0])
  e[7] = z3Mod(m[0] - m[1])
  e[8] = z3Mod(m[1])
  e[9] = z3Mod(-m[2])
  e[10] = z3Mod(m[2] - m[3])
  e[11] = z3Mod(m[3])

  const rho = new Int32Array(9)
  const boundarySpec: readonly [number, number, number, number][] = [
    [0, 0, 1, -1],
    [8, 2, 5, -1],
    [9, 3, 6, 1],
    [5, 7, 8, 1],
  ]
  if (sec >= 1 && sec <= 4) {
    const [eid, u, v, shift] = at(boundarySpec, sec - 1)
    e[eid] = z3Mod((e[eid] ?? 0) + shift)
    if (!corruptGaussShift) {
      rho[u] = z3Mod((rho[u] ?? 0) + shift)
      rho[v] = z3Mod((rho[v] ?? 0) - shift)
    }
  } else if (sec >= 5 && sec <= 8) {
    const [eid, u, v, shift] = at(boundarySpec, sec - 5)
    e[eid] = z3Mod((e[eid] ?? 0) - shift)
    if (!corruptGaussShift) {
      rho[u] = z3Mod((rho[u] ?? 0) - shift)
      rho[v] = z3Mod((rho[v] ?? 0) + shift)
    }
  }
  return { edges: e, rho }
}

function ks2x2CheckGaussAll(
  sec: number,
  m: readonly [number, number, number, number],
  corruptGaussShift = false,
): boolean {
  const { edges: e, rho } = ks2x2EdgesAndCharges(sec, m, corruptGaussShift)
  const div = new Int32Array(9)
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 2; x++) {
      const eid = 2 * y + x
      const u = 3 * y + x
      const v = 3 * y + (x + 1)
      div[u] = (div[u] ?? 0) + (e[eid] ?? 0)
      div[v] = (div[v] ?? 0) - (e[eid] ?? 0)
    }
  }
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 3; x++) {
      const eid = 6 + 3 * y + x
      const u = 3 * y + x
      const v = 3 * (y + 1) + x
      div[u] = (div[u] ?? 0) + (e[eid] ?? 0)
      div[v] = (div[v] ?? 0) - (e[eid] ?? 0)
    }
  }
  for (let v = 0; v < 9; v++) {
    if (z3Mod((div[v] ?? 0) - (rho[v] ?? 0)) !== 0) return false
  }
  return true
}

function buildKs2x2Hamiltonian(
  gESq: number,
  tMat: number,
  mQuark: number,
  lambdaC: number,
  phiC: number,
  corruptGaussShift = false,
): {
  readonly h: SparseHermitianH
  readonly vCDiag: Float64Array
  readonly isMatter: Uint8Array
  readonly gaussViolations: number
} {
  const dim = 9 * 81
  const encode = (sec: number, m0: number, m1: number, m2: number, m3: number): number =>
    sec * 81 + (((m0 * 3 + m1) * 3 + m2) * 3 + m3)
  const decode = (idx: number): [number, [number, number, number, number]] => {
    const sec = Math.floor(idx / 81)
    const mIdx = idx % 81
    const m3 = mIdx % 3
    const m2 = Math.floor(mIdx / 3) % 3
    const m1 = Math.floor(mIdx / 9) % 3
    const m0 = Math.floor(mIdx / 27) % 3
    return [sec, [m0, m1, m2, m3]]
  }

  const diag = new Float64Array(dim)
  const vCDiag = new Float64Array(dim)
  const isMatter = new Uint8Array(dim)
  const uArr: number[] = []
  const vArr: number[] = []
  const reArr: number[] = []
  const imArr: number[] = []

  const invGe2 = 1.0 / gESq
  const bRe = -invGe2 * Math.cos(phiC)
  const bIm = -invGe2 * Math.sin(phiC)
  const chiralBias = lambdaC * Math.sin(phiC)
  let gaussViolations = 0
  let minD = Number.POSITIVE_INFINITY
  let maxD = Number.NEGATIVE_INFINITY

  for (let idx = 0; idx < dim; idx++) {
    const [sec, m] = decode(idx)
    if (!ks2x2CheckGaussAll(sec, m, corruptGaussShift)) gaussViolations++
    const { edges } = ks2x2EdgesAndCharges(sec, m, corruptGaussShift)
    let hE = 0.0
    for (let k = 0; k < 12; k++) hE += gESq * z3Casimir(edges[k] ?? 0)
    const massTerm = sec === 0 ? 0.0 : 2.0 * mQuark
    const chiralTerm = sec >= 1 && sec <= 4 ? -chiralBias : sec >= 5 && sec <= 8 ? chiralBias : 0.0
    const dVal = hE + massTerm + chiralTerm
    diag[idx] = dVal
    if (dVal < minD) minD = dVal
    if (dVal > maxD) maxD = dVal
    isMatter[idx] = sec === 0 ? 0 : 1
    vCDiag[idx] = 0.25 * (z3Signed(m[0]) + z3Signed(m[1]) + z3Signed(m[2]) + z3Signed(m[3]))

    for (let p = 0; p < 4; p++) {
      const mp: [number, number, number, number] = [m[0], m[1], m[2], m[3]]
      mp[p] = z3Mod(at(mp, p) + 1)
      const target = encode(sec, mp[0], mp[1], mp[2], mp[3])
      if (idx < target) {
        uArr.push(idx)
        vArr.push(target)
        reArr.push(bRe)
        imArr.push(-bIm)
      } else {
        uArr.push(target)
        vArr.push(idx)
        reArr.push(bRe)
        imArr.push(bIm)
      }
    }
    if (sec === 0) {
      for (let dSec = 1; dSec <= 8; dSec++) {
        uArr.push(idx)
        vArr.push(encode(dSec, m[0], m[1], m[2], m[3]))
        reArr.push(-tMat)
        imArr.push(0.0)
      }
    }
  }

  const eMid = 0.5 * (minD + maxD)
  const rSpan = 0.5 * (maxD - minD) + 8.0 * invGe2 + 8.0 * Math.abs(tMat) + 2.0
  return {
    h: {
      dim,
      diag,
      edgeU: Int32Array.from(uArr),
      edgeV: Int32Array.from(vArr),
      edgeRe: Float64Array.from(reArr),
      edgeIm: Float64Array.from(imArr),
      eMid,
      rSpan,
    },
    vCDiag,
    isMatter,
    gaussViolations,
  }
}

function evalScreened3dGreenAtPoint(
  l: number,
  kind: StencilKind,
  muLat: number,
  rx: number,
  ry: number,
  rz: number,
): number {
  const half = Math.floor(l / 2)
  const twoPiL = (2.0 * Math.PI) / l
  const mu2 = muLat * muLat
  const cosX = new Float64Array(half + 1)
  const cosY = new Float64Array(half + 1)
  const cosZ = new Float64Array(half + 1)
  const weight = new Float64Array(half + 1)
  for (let k = 0; k <= half; k++) {
    const p = twoPiL * k
    cosX[k] = Math.cos(p * rx)
    cosY[k] = Math.cos(p * ry)
    cosZ[k] = Math.cos(p * rz)
    weight[k] = k === 0 || k === half ? 1.0 : 2.0
  }
  let sum = 0.0
  for (let kx = 0; kx <= half; kx++) {
    const px = twoPiL * kx
    const wx = atNum(weight, kx) * atNum(cosX, kx)
    for (let ky = 0; ky <= half; ky++) {
      const py = twoPiL * ky
      const wxy = wx * atNum(weight, ky) * atNum(cosY, ky)
      for (let kz = 0; kz <= half; kz++) {
        const pz = twoPiL * kz
        const lam = laplacianSymbol(kind, px, py, pz) + mu2
        sum += (wxy * atNum(weight, kz) * atNum(cosZ, kz)) / lam
      }
    }
  }
  return sum / (l * l * l)
}

export interface ContinuumLevel {
  readonly spacingA: number
  readonly gridL: number
  readonly d4PotAniso: number
  readonly z3PotAniso: number
  readonly boundChainSites: number
  readonly boundGroundEnergy: number
}

export interface Part5Options {
  readonly smoke?: boolean
  readonly zeroChiralPhase?: boolean
  readonly corruptKs2x2GaussShift?: boolean
  readonly useZ3ContinuumScaling?: boolean
}

export interface Part5Result {
  readonly ksPhysicalDim: number
  readonly ksGaussViolations: number
  readonly ksGESq: number
  readonly ksTMat: number
  readonly ksMQuark: number
  readonly ksLambdaC: number
  readonly ksPhiC: number
  readonly pLoopInitial: number
  readonly pLoopMean: number
  readonly pLoopMax: number
  readonly pMatterMean: number
  readonly cOddCycleMean: number
  readonly cOddPeakAbs: number
  readonly cOddNullCycleMean: number
  readonly cOddNullMaxAbs: number
  readonly cOddFlippedCycleMean: number
  readonly cOddSignFlipErr: number
  readonly ksUnitarityErr: number
  readonly ksMaxNormDrift: number
  readonly ksMaxEnergyDrift: number
  readonly ksRewindErr: number
  readonly continuumLevels: readonly ContinuumLevel[]
  readonly d4AnisoHalvingRatio1: number
  readonly d4AnisoHalvingRatio2: number
  readonly z3AnisoHalvingRatio1: number
  readonly z3AnisoHalvingRatio2: number
  readonly boundEnergyRichardsonRatio: number
  readonly boundEnergyExtrapolated: number
  readonly planckLengthM: number
  readonly bohrRadiusM: number
  readonly bohrOverPlanckRatio: number
  readonly direct3dSites10BohrBox: number
  readonly directPlanckToBohrSingleTickPossible: boolean
  readonly tierCScaleCeilingOpen: boolean
}

function runKsEvolution(
  h: SparseHermitianH,
  vCDiag: Float64Array,
  isMatter: Uint8Array,
  dt: number,
  nSteps: number,
  doRewind: boolean,
): {
  readonly pLoopMean: number
  readonly pLoopMax: number
  readonly pMatterMean: number
  readonly vcMean: number
  readonly vcPeak: number
  readonly unitErr: number
  readonly maxNormDrift: number
  readonly maxEDrift: number
  readonly rewErr: number
} {
  let re = new Float64Array(h.dim)
  let im = new Float64Array(h.dim)
  re[0] = 1.0
  const e0 = evalSparseEnergy(h, re, im)

  let unitErr = 0.0
  if (doRewind) {
    for (const pIdx of [0, 1, 13, 81]) {
      const er = new Float64Array(h.dim)
      const ei = new Float64Array(h.dim)
      er[pIdx] = 1.0
      const fwd = stepSparseChebyshev(h, er, ei, dt)
      const bwd = stepSparseChebyshev(h, fwd.re, fwd.im, -dt)
      let sq = 0.0
      for (let i = 0; i < h.dim; i++) {
        const dr = atNum(bwd.re, i) - atNum(er, i)
        const di = atNum(bwd.im, i)
        sq += dr * dr + di * di
      }
      unitErr = Math.max(unitErr, Math.sqrt(sq))
    }
  }

  let pLoopSum = 0.0
  let pLoopMax = 0.0
  let pMatSum = 0.0
  let vcSum = 0.0
  let vcPeak = 0.0
  let maxNormDrift = 0.0
  let maxEDrift = 0.0

  for (let s = 1; s <= nSteps; s++) {
    const nxt = stepSparseChebyshev(h, re, im, dt)
    re = nxt.re
    im = nxt.im
    const pVac = atNum(re, 0) * atNum(re, 0) + atNum(im, 0) * atNum(im, 0)
    const pLoop = 1.0 - pVac
    pLoopSum += pLoop
    if (pLoop > pLoopMax) pLoopMax = pLoop

    let normSq = 0.0
    let pMat = 0.0
    let vc = 0.0
    for (let i = 0; i < h.dim; i++) {
      const p = atNum(re, i) * atNum(re, i) + atNum(im, i) * atNum(im, i)
      normSq += p
      if ((isMatter[i] ?? 0) !== 0) pMat += p
      vc += p * atNum(vCDiag, i)
    }
    pMatSum += pMat
    vcSum += vc
    if (Math.abs(vc) > vcPeak) vcPeak = Math.abs(vc)
    maxNormDrift = Math.max(maxNormDrift, Math.abs(normSq - 1.0))
    maxEDrift = Math.max(maxEDrift, Math.abs(evalSparseEnergy(h, re, im) - e0))
  }

  let rewErr = 0.0
  if (doRewind) {
    let rr = new Float64Array(re)
    let ri = new Float64Array(im)
    for (let s = 0; s < nSteps; s++) {
      const prev = stepSparseChebyshev(h, rr, ri, -dt)
      rr = prev.re
      ri = prev.im
    }
    let sq = 0.0
    for (let i = 0; i < h.dim; i++) {
      const dr = atNum(rr, i) - (i === 0 ? 1.0 : 0.0)
      const di = atNum(ri, i)
      sq += dr * dr + di * di
    }
    rewErr = Math.sqrt(sq)
  }

  return {
    pLoopMean: pLoopSum / nSteps,
    pLoopMax,
    pMatterMean: pMatSum / nSteps,
    vcMean: vcSum / nSteps,
    vcPeak,
    unitErr,
    maxNormDrift,
    maxEDrift,
    rewErr,
  }
}

export function runPart52dKsAndContinuum(opts: Part5Options = {}): Part5Result {
  const gESq = 0.85
  const tMat = 0.55
  const mQuark = 0.65
  const lambdaC = 0.80
  const phiC = opts.zeroChiralPhase ? 0.0 : 0.65
  const dt = 0.25
  const nSteps = opts.smoke ? 40 : 80
  const corruptGauss = Boolean(opts.corruptKs2x2GaussShift)

  const pos = buildKs2x2Hamiltonian(gESq, tMat, mQuark, lambdaC, phiC, corruptGauss)
  const nul = buildKs2x2Hamiltonian(gESq, tMat, mQuark, lambdaC, 0.0, false)
  const neg = buildKs2x2Hamiltonian(gESq, tMat, mQuark, lambdaC, -phiC, false)

  const rPos = runKsEvolution(pos.h, pos.vCDiag, pos.isMatter, dt, nSteps, true)
  const rNul = runKsEvolution(nul.h, nul.vCDiag, nul.isMatter, dt, nSteps, false)
  const rNeg = runKsEvolution(neg.h, neg.vCDiag, neg.isMatter, dt, nSteps, false)

  const gridLs = [16, 32, 64] as const
  const chainMs = [16, 32, 64] as const
  const muPhys = 1.2
  const d4ContKind: StencilKind = opts.useZ3ContinuumScaling ? 'z3' : 'd4'
  const levels: ContinuumLevel[] = []

  for (let idxLv = 0; idxLv < 3; idxLv++) {
    const lG = at(gridLs, idxLv)
    const mC = at(chainMs, idxLv)
    const scale = 1 << idxLv
    const aSp = 1.0 / scale
    const muLat = muPhys * aSp

    const d4On = evalScreened3dGreenAtPoint(lG, d4ContKind, muLat, 3 * scale, 0, 0)
    const d4Off = evalScreened3dGreenAtPoint(lG, d4ContKind, muLat, 2 * scale, 2 * scale, scale)
    const d4Aniso = Math.abs(d4On - d4Off) / (0.5 * (Math.abs(d4On) + Math.abs(d4Off)))

    const z3On = evalScreened3dGreenAtPoint(lG, 'z3', muLat, 3 * scale, 0, 0)
    const z3Off = evalScreened3dGreenAtPoint(lG, 'z3', muLat, 2 * scale, 2 * scale, scale)
    const z3Aniso = Math.abs(z3On - z3Off) / (0.5 * (Math.abs(z3On) + Math.abs(z3Off)))

    const aC = 8.0 / mC
    const mu = 0.5
    const g1d = 4.0
    const twoPiM = (2.0 * Math.PI) / mC
    const gHat1d = new Float64Array(mC)
    for (let k = 0; k < mC; k++) {
      const pk = twoPiM * k
      const lam = (2.0 * (1.0 - Math.cos(pk))) / (aC * aC) + mu * mu
      gHat1d[k] = 1.0 / (mC * aC * lam)
    }
    const phi1d = new Float64Array(mC)
    for (let x = 0; x < mC; x++) {
      let sum = 0.0
      for (let k = 0; k < mC; k++) sum += atNum(gHat1d, k) * Math.cos(twoPiM * x * k)
      phi1d[x] = sum
    }
    const h1d = new Float64Array(mC * mC)
    const tKin = 0.5 / (aC * aC)
    for (let x = 0; x < mC; x++) {
      h1d[x * mC + x] = 2.0 * tKin - g1d * atNum(phi1d, x)
      const xp = (x + 1) % mC
      const xm = (x + mC - 1) % mC
      h1d[x * mC + xp] = atNum(h1d, x * mC + xp) - tKin
      h1d[x * mC + xm] = atNum(h1d, x * mC + xm) - tKin
    }
    const ev1d = atNum(symmetricEigen(h1d, mC).values, 0)

    levels.push({
      spacingA: aSp,
      gridL: lG,
      d4PotAniso: d4Aniso,
      z3PotAniso: z3Aniso,
      boundChainSites: mC,
      boundGroundEnergy: ev1d,
    })
  }

  const lv0 = at(levels, 0)
  const lv1 = at(levels, 1)
  const lv2 = at(levels, 2)
  const richardsonRatio = Math.abs(lv0.boundGroundEnergy - lv1.boundGroundEnergy) / Math.abs(lv1.boundGroundEnergy - lv2.boundGroundEnergy)
  const extrapolated = lv2.boundGroundEnergy + (lv2.boundGroundEnergy - lv1.boundGroundEnergy) / 3.0

  const planckL = 1.616255e-35
  const bohrR = 5.29177210903e-11
  const ratio = bohrR / planckL
  const box10a0Sites = Math.pow(10.0 * ratio, 3)

  return {
    ksPhysicalDim: pos.h.dim,
    ksGaussViolations: pos.gaussViolations,
    ksGESq: gESq,
    ksTMat: tMat,
    ksMQuark: mQuark,
    ksLambdaC: lambdaC,
    ksPhiC: phiC,
    pLoopInitial: 0.0,
    pLoopMean: rPos.pLoopMean,
    pLoopMax: rPos.pLoopMax,
    pMatterMean: rPos.pMatterMean,
    cOddCycleMean: rPos.vcMean,
    cOddPeakAbs: rPos.vcPeak,
    cOddNullCycleMean: rNul.vcMean,
    cOddNullMaxAbs: rNul.vcPeak,
    cOddFlippedCycleMean: rNeg.vcMean,
    cOddSignFlipErr: Math.abs(rPos.vcMean + rNeg.vcMean),
    ksUnitarityErr: rPos.unitErr,
    ksMaxNormDrift: rPos.maxNormDrift,
    ksMaxEnergyDrift: rPos.maxEDrift,
    ksRewindErr: rPos.rewErr,
    continuumLevels: levels,
    d4AnisoHalvingRatio1: lv0.d4PotAniso / lv1.d4PotAniso,
    d4AnisoHalvingRatio2: lv1.d4PotAniso / lv2.d4PotAniso,
    z3AnisoHalvingRatio1: lv0.z3PotAniso / lv1.z3PotAniso,
    z3AnisoHalvingRatio2: lv1.z3PotAniso / lv2.z3PotAniso,
    boundEnergyRichardsonRatio: richardsonRatio,
    boundEnergyExtrapolated: extrapolated,
    planckLengthM: planckL,
    bohrRadiusM: bohrR,
    bohrOverPlanckRatio: ratio,
    direct3dSites10BohrBox: box10a0Sites,
    directPlanckToBohrSingleTickPossible: false,
    tierCScaleCeilingOpen: true,
  }
}

export interface UnifiedUStarMicroscopicReport {
  readonly mode: 'full' | 'smoke'
  readonly part1: Part1Result
  readonly part2: Part2Result
  readonly part3: Part3Result
  readonly part4: Part4Result
  readonly part5: Part5Result
}

export function runUnifiedUStarMicroscopicPipeline(smoke = false): UnifiedUStarMicroscopicReport {
  const part1 = runPart1ColorSingletComposites()
  const part2 = runPart2LatticeGaussMicroAtom({ smoke })
  const part3 = runPart3TwoCompositePauliMolecule({ smoke })
  const part4 = runPart4MicroscopicRadiativeCapture(part2)
  const part5 = runPart52dKsAndContinuum({ smoke })
  return {
    mode: smoke ? 'smoke' : 'full',
    part1,
    part2,
    part3,
    part4,
    part5,
  }
}
