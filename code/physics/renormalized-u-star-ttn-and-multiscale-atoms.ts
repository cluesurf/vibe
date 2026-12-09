// =================================================================================================
// RENORMALIZED U_* HIERARCHICAL SUBSPACE DECIMATION & MULTISCALE ATOMS ENGINE (PURE TS, 0 DEPS)
// =================================================================================================
// Part 1: Exact-error certified single-particle (one-excitation) hierarchical subspace decimation
//         (a binary-tree direct-sum block-renormalization structure on the 3N-dimensional
//         single-excitation sector R^N (+) R^3 of microscopic U_* Z_3 link-matter H_0, explicitly
//         distinct from an exponentially large 3^N many-body tensor-product TTN which remains Tier
//         C) on 2^3, 2^4, 2^5 1D blocks and a coupled 2x2x2 3D D_4 cube (t_cov != 0), verifying
//         < 1e-12 full-chi parity, exact Schur-complement / Kato-Temple error certificates
//           0 <= E_decim(chi) - E_exact <= sum_n ||(I - P_n) H_n P_n||_op^2 / Delta_gap(n),
//         honest uncertified e1 handling when dim_kept < 2 (chi = 1), and bad-projector rejection.
// Part 2: Continuous 84-step scale-doubling renormalized operator flow across 25 decades
//         (ell_P = 1.616255e-35 m to a_0 = 5.29177210903e-11 m, 2^84 = 1.934e25) with three
//         explicit certification regimes:
//           1. schur_operator_certified (strictly n = 0..4 from Part 1 block decimation),
//           2. perturbative_rg_window (alpha_s < 0.5 UV-to-QCD n = 5..63 and atomic QED n = 69..84,
//              reporting honest next-loop truncation + RK4 step-halving estimates),
//           3. non_perturbative_qcd_hadronization_seam (alpha_s >= 0.5, n = 64..68, explicitly
//              stepCertified = false and epsStep = null).
//         Integrates alpha_s (2-loop QCD RK4), alpha_em (exact piecewise 1-loop QED), and m_eff
//         (1-loop QED mass anomalous dimension d ln m / d ln mu = -3 alpha_em / (2 pi) RK4),
//         distinct from phenomenological t_eff smoothstep and canonical D_4/Z^3 anisotropy scaling.
// Part 3: Live atomic and molecular spectra (H on 3D D_4 periodic lattice with e_atom = 56.0;
//         He, H_2^+, H_2 on a 1D axial-slice tight-binding chain in the 3D D_4 Gauss-law potential
//         with g_mol = 16.0) in disclosed dimensionless lattice units, with zero external Slater,
//         Cornell, or analytical Coulomb formulas, including unbound Pauli ^3 Sigma_u^+ control.
//
// Strictly deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess).
// =================================================================================================

export const ELL_PLANCK_M = 1.616255e-35
export const A_BOHR_M = 5.29177210903e-11
export const M_PLANCK_GEV = 1.22089e19
export const ALPHA_EM_IR = 1.0 / 137.035999084
export const M_ELECTRON_GEV = 0.00051099895
export const N_RG_STEPS = 84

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

export function symmetricEigen(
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
        if (iter >= 250) throw new Error('QL eigensolver did not converge')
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

function matTMul(a: Float64Array, m: number, p: number, b: Float64Array, q: number): Float64Array {
  const c = new Float64Array(p * q)
  for (let i = 0; i < p; i++) {
    for (let j = 0; j < q; j++) {
      let s = 0.0
      for (let k = 0; k < m; k++) {
        s += atNum(a, k * p + i) * atNum(b, k * q + j)
      }
      c[i * q + j] = s
    }
  }
  return c
}

function matMul(a: Float64Array, m: number, kDim: number, b: Float64Array, n: number): Float64Array {
  const c = new Float64Array(m * n)
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      let s = 0.0
      for (let k = 0; k < kDim; k++) {
        s += atNum(a, i * kDim + k) * atNum(b, k * n + j)
      }
      c[i * n + j] = s
    }
  }
  return c
}

function spectralNorm(b: Float64Array, rows: number, cols: number): number {
  if (rows === 0 || cols === 0) return 0.0
  if (cols <= rows) {
    const gram = matTMul(b, rows, cols, b, cols)
    const { values } = symmetricEigen(gram, cols)
    return Math.sqrt(Math.max(0.0, atNum(values, cols - 1)))
  }
  const gram = new Float64Array(rows * rows)
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < rows; j++) {
      let s = 0.0
      for (let k = 0; k < cols; k++) {
        s += atNum(b, i * cols + k) * atNum(b, j * cols + k)
      }
      gram[i * rows + j] = s
    }
  }
  const { values } = symmetricEigen(gram, rows)
  return Math.sqrt(Math.max(0.0, atNum(values, rows - 1)))
}

function isometryErrFrobenius(w: Float64Array, m: number, k: number): number {
  const wtW = matTMul(w, m, k, w, k)
  let errSq = 0.0
  for (let i = 0; i < k; i++) {
    for (let j = 0; j < k; j++) {
      const diff = atNum(wtW, i * k + j) - (i === j ? 1.0 : 0.0)
      errSq += diff * diff
    }
  }
  return Math.sqrt(errSq)
}

// =================================================================================================
// PART 1: EXACT-ERROR CERTIFIED BLOCK-SPIN / TTN RENORMALIZATION OF MICROSCOPIC U_*
// =================================================================================================

function z3Casimir(e: number): number {
  return e === 0 ? 0.0 : 4.0 / 3.0
}

function buildMicroscopicUStar1dBlock(nSites: number): Float64Array {
  const dLoc = 3
  const dim = nSites * dLoc
  const h = new Float64Array(dim * dim)

  const gESq = 1.2
  const tMag = 0.25
  const tHop = 0.45
  const tCov = 0.06
  const tNnn = 0.08
  const sigmaStr = 0.35
  const xCenter = (nSites - 1) * 0.5

  for (let x = 0; x < nSites; x++) {
    const dist = Math.abs(x - xCenter)
    for (let e = 0; e < dLoc; e++) {
      const idx = x * dLoc + e
      h[idx * dim + idx] = atNum(h, idx * dim + idx) + gESq * z3Casimir(e) + sigmaStr * dist
      const ep = (e + 1) % 3
      const em = (e + 2) % 3
      h[idx * dim + (x * dLoc + ep)] = atNum(h, idx * dim + (x * dLoc + ep)) - tMag
      h[idx * dim + (x * dLoc + em)] = atNum(h, idx * dim + (x * dLoc + em)) - tMag
    }
    if (x + 1 < nSites) {
      for (let e = 0; e < dLoc; e++) {
        const u = x * dLoc + e
        const v = (x + 1) * dLoc + e
        h[u * dim + v] = atNum(h, u * dim + v) - tHop
        h[v * dim + u] = atNum(h, v * dim + u) - tHop
      }
      for (let eFlux = 1; eFlux < dLoc; eFlux++) {
        const u0 = x * dLoc
        const vf = (x + 1) * dLoc + eFlux
        h[u0 * dim + vf] = atNum(h, u0 * dim + vf) - tCov
        h[vf * dim + u0] = atNum(h, vf * dim + u0) - tCov
        const uf = x * dLoc + eFlux
        const v0 = (x + 1) * dLoc
        h[uf * dim + v0] = atNum(h, uf * dim + v0) - tCov
        h[v0 * dim + uf] = atNum(h, v0 * dim + uf) - tCov
      }
    }
    if (x + 2 < nSites) {
      for (let e = 0; e < dLoc; e++) {
        const u = x * dLoc + e
        const v = (x + 2) * dLoc + e
        h[u * dim + v] = atNum(h, u * dim + v) - tNnn
        h[v * dim + u] = atNum(h, v * dim + u) - tNnn
      }
    }
  }
  return h
}

function buildMicroscopicUStar3dD4Cube(): Float64Array {
  const nSites = 8
  const dLoc = 3
  const dim = nSites * dLoc
  const h = new Float64Array(dim * dim)

  const gESq = 1.2
  const tMag = 0.25
  const tHop = 0.45
  const tCov = 0.18
  const sigmaStr = 0.35

  for (let s = 0; s < nSites; s++) {
    const sx = s & 1
    const sy = (s >> 1) & 1
    const sz = (s >> 2) & 1
    const dist = (sx + sy + sz) * 0.5
    for (let e = 0; e < dLoc; e++) {
      const idx = s * dLoc + e
      h[idx * dim + idx] = atNum(h, idx * dim + idx) + gESq * z3Casimir(e) + sigmaStr * dist
      const ep = (e + 1) % 3
      const em = (e + 2) % 3
      h[idx * dim + (s * dLoc + ep)] = atNum(h, idx * dim + (s * dLoc + ep)) - tMag
      h[idx * dim + (s * dLoc + em)] = atNum(h, idx * dim + (s * dLoc + em)) - tMag
    }
  }

  for (let a = 0; a < nSites; a++) {
    const ax = a & 1
    const ay = (a >> 1) & 1
    const az = (a >> 2) & 1
    for (let b = a + 1; b < nSites; b++) {
      const bx = b & 1
      const by = (b >> 1) & 1
      const bz = (b >> 2) & 1
      const manhattan = Math.abs(ax - bx) + Math.abs(ay - by) + Math.abs(az - bz)
      const weight = manhattan === 1 ? 1.0 / 3.0 : manhattan === 2 ? 1.0 / 6.0 : 0.0
      if (weight > 0.0) {
        for (let e = 0; e < dLoc; e++) {
          const u = a * dLoc + e
          const v = b * dLoc + e
          h[u * dim + v] = atNum(h, u * dim + v) - tHop * weight
          h[v * dim + u] = atNum(h, v * dim + u) - tHop * weight

          // Chiral Z_3 covariant flux-shift hop coupling all 3 flux sectors to space
          const eNext = (e + 1) % dLoc
          const vShift = b * dLoc + eNext
          h[u * dim + vShift] = atNum(h, u * dim + vShift) - tCov * weight
          h[vShift * dim + u] = atNum(h, vShift * dim + u) - tCov * weight
        }
      }
    }
  }
  return h
}

export interface TtnLevelCert {
  readonly level: number
  readonly dimIn: number
  readonly dimKept: number
  readonly dimDiscarded: number
  readonly isometryErr: number
  readonly bOpNorm: number
  readonly deltaGap0: number
  readonly deltaGap1: number | null
  readonly eps0: number | null
  readonly eps1: number | null
  readonly e1Certified: boolean
  readonly certified: boolean
}

export interface TtnRunResult {
  readonly label: string
  readonly nSites: number
  readonly chi: number
  readonly fullDim: number
  readonly e0Exact: number
  readonly e1Exact: number
  readonly gapExact: number
  readonly e0Ttn: number
  readonly e1Ttn: number | null
  readonly gapTtn: number | null
  readonly e0Err: number
  readonly gapErr: number | null
  readonly eps0Sum: number | null
  readonly eps1Sum: number | null
  readonly maxIsometryErr: number
  readonly minDeltaGap0: number
  readonly e1Certified: boolean
  readonly boundE0Satisfied: boolean
  readonly boundGapSatisfied: boolean
  readonly certified: boolean
  readonly levels: readonly TtnLevelCert[]
}

export interface Part1MutantOptions {
  readonly scaleIsometryNonUnit?: boolean
  readonly keepHighestBadProjector?: boolean
  readonly shrinkErrorBoundMutant?: boolean
}

function runTtnDecimation(
  label: string,
  h0: Float64Array,
  nSites: number,
  dLoc: number,
  chi: number,
  keepHighestBadControl: boolean,
  scaleIsometryNonUnit = false,
  shrinkErrorBoundMutant = false,
): TtnRunResult {
  const fullDim = nSites * dLoc
  const { values: exactVals } = symmetricEigen(h0, fullDim)
  const e0Exact = atNum(exactVals, 0)
  const e1Exact = atNum(exactVals, 1)
  const gapExact = e1Exact - e0Exact

  let hCurr = new Float64Array(h0)
  let blockDims: number[] = Array.from({ length: nSites }, () => dLoc)
  const levels: TtnLevelCert[] = []
  let maxIsoErr = 0.0
  let minDeltaGap0 = Number.POSITIVE_INFINITY
  let eps0Sum: number | null = 0.0
  let eps1Sum: number | null = 0.0
  let allCertified = true
  let allE1Certified = true
  let levelIdx = 0

  while (blockDims.length > 1) {
    const nBlocks = blockDims.length
    if (nBlocks % 2 !== 0) throw new Error('Hierarchical decimation block count must be power of 2')
    const nPairs = nBlocks / 2
    const dimIn = blockDims.reduce((acc, v) => acc + v, 0)

    const pairOffsets: number[] = []
    const pairDims: number[] = []
    let curOff = 0
    for (let p = 0; p < nPairs; p++) {
      const dPair = at(blockDims, 2 * p) + at(blockDims, 2 * p + 1)
      pairOffsets.push(curOff)
      pairDims.push(dPair)
      curOff += dPair
    }

    const nextBlockDims: number[] = []
    const keptLocalVecs: { off: number; dp: number; kKeep: number; wLoc: Float64Array }[] = []
    const discLocalVecs: { off: number; dp: number; kDisc: number; wLoc: Float64Array }[] = []
    let dimKept = 0
    let dimDisc = 0

    for (let p = 0; p < nPairs; p++) {
      const off = at(pairOffsets, p)
      const dp = at(pairDims, p)
      const hPair = new Float64Array(dp * dp)
      for (let r = 0; r < dp; r++) {
        for (let c = 0; c < dp; c++) {
          hPair[r * dp + c] = atNum(hCurr, (off + r) * dimIn + (off + c))
        }
      }
      const { vectors: vecs } = symmetricEigen(hPair, dp)
      const kKeep = Math.min(chi, dp)
      const kDisc = dp - kKeep

      const wKeep = new Float64Array(dp * kKeep)
      const wDisc = new Float64Array(dp * kDisc)

      if (!keepHighestBadControl) {
        for (let r = 0; r < dp; r++) {
          for (let c = 0; c < kKeep; c++) wKeep[r * kKeep + c] = atNum(vecs, r * dp + c)
          for (let c = 0; c < kDisc; c++) wDisc[r * kDisc + c] = atNum(vecs, r * dp + (kKeep + c))
        }
      } else {
        for (let r = 0; r < dp; r++) {
          for (let c = 0; c < kKeep; c++) wKeep[r * kKeep + c] = atNum(vecs, r * dp + (dp - 1 - c))
          for (let c = 0; c < kDisc; c++) wDisc[r * kDisc + c] = atNum(vecs, r * dp + c)
        }
      }

      nextBlockDims.push(kKeep)
      keptLocalVecs.push({ off, dp, kKeep, wLoc: wKeep })
      discLocalVecs.push({ off, dp, kDisc, wLoc: wDisc })
      dimKept += kKeep
      dimDisc += kDisc
    }

    const isoScale = scaleIsometryNonUnit ? 1.05 : 1.0
    const wGlobal = new Float64Array(dimIn * dimKept)
    let colK = 0
    for (const item of keptLocalVecs) {
      for (let r = 0; r < item.dp; r++) {
        for (let c = 0; c < item.kKeep; c++) {
          wGlobal[(item.off + r) * dimKept + (colK + c)] =
            isoScale * atNum(item.wLoc, r * item.kKeep + c)
        }
      }
      colK += item.kKeep
    }
    const isoErr = isometryErrFrobenius(wGlobal, dimIn, dimKept)
    maxIsoErr = Math.max(maxIsoErr, isoErr)

    const hw = matMul(hCurr, dimIn, dimIn, wGlobal, dimKept)
    const hNext = matTMul(wGlobal, dimIn, dimKept, hw, dimKept)
    for (let i = 0; i < dimKept; i++) {
      for (let j = i + 1; j < dimKept; j++) {
        const avg = 0.5 * (atNum(hNext, i * dimKept + j) + atNum(hNext, j * dimKept + i))
        hNext[i * dimKept + j] = avg
        hNext[j * dimKept + i] = avg
      }
    }

    const { values: evalsNext } = symmetricEigen(hNext, dimKept)
    const e0Next = atNum(evalsNext, 0)
    const e1Next: number | null = dimKept >= 2 ? atNum(evalsNext, 1) : null

    let bOpNorm = 0.0
    let deltaGap0 = Number.POSITIVE_INFINITY
    let deltaGap1: number | null = dimKept >= 2 ? 0.0 : null
    let eps0: number | null = 0.0
    let eps1: number | null = dimKept >= 2 ? 0.0 : null
    let e1Cert = dimKept >= 2
    let stepCert = true

    if (dimDisc > 0) {
      const wPerp = new Float64Array(dimIn * dimDisc)
      let colD = 0
      for (const item of discLocalVecs) {
        for (let r = 0; r < item.dp; r++) {
          for (let c = 0; c < item.kDisc; c++) {
            wPerp[(item.off + r) * dimDisc + (colD + c)] = atNum(item.wLoc, r * item.kDisc + c)
          }
        }
        colD += item.kDisc
      }
      const bMat = matTMul(wPerp, dimIn, dimDisc, hw, dimKept)
      bOpNorm = spectralNorm(bMat, dimDisc, dimKept)

      const hwP = matMul(hCurr, dimIn, dimIn, wPerp, dimDisc)
      const dMat = matTMul(wPerp, dimIn, dimDisc, hwP, dimDisc)
      for (let i = 0; i < dimDisc; i++) {
        for (let j = i + 1; j < dimDisc; j++) {
          const avg = 0.5 * (atNum(dMat, i * dimDisc + j) + atNum(dMat, j * dimDisc + i))
          dMat[i * dimDisc + j] = avg
          dMat[j * dimDisc + i] = avg
        }
      }
      const { values: evalsD } = symmetricEigen(dMat, dimDisc)
      const lamMinD = atNum(evalsD, 0)
      deltaGap0 = lamMinD - e0Next
      deltaGap1 = e1Next !== null ? lamMinD - e1Next : null
      minDeltaGap0 = Math.min(minDeltaGap0, deltaGap0)

      if (deltaGap0 > 1e-12) {
        const shrink = shrinkErrorBoundMutant ? 1e-4 : 1.0
        eps0 = (shrink * (bOpNorm * bOpNorm)) / deltaGap0
        if (deltaGap1 !== null && deltaGap1 > 1e-12) {
          eps1 = (shrink * (bOpNorm * bOpNorm)) / deltaGap1
          e1Cert = true
        } else {
          eps1 = null
          e1Cert = false
        }
        stepCert = true
      } else {
        eps0 = null
        eps1 = null
        e1Cert = false
        stepCert = false
      }
    }

    if (!stepCert) allCertified = false
    if (!e1Cert) allE1Certified = false
    eps0Sum = eps0Sum !== null && eps0 !== null ? eps0Sum + eps0 : null
    eps1Sum = eps1Sum !== null && eps1 !== null ? eps1Sum + eps1 : null

    levels.push({
      level: levelIdx,
      dimIn,
      dimKept,
      dimDiscarded: dimDisc,
      isometryErr: isoErr,
      bOpNorm,
      deltaGap0: Number.isFinite(deltaGap0) ? deltaGap0 : 0.0,
      deltaGap1,
      eps0,
      eps1,
      e1Certified: e1Cert,
      certified: stepCert,
    })

    hCurr = hNext
    blockDims = nextBlockDims
    levelIdx++
  }

  const finalDim = at(blockDims, 0)
  const { values: finalVals } = symmetricEigen(hCurr, finalDim)
  const e0Ttn = atNum(finalVals, 0)
  const e1Ttn: number | null = finalDim >= 2 ? atNum(finalVals, 1) : null
  const gapTtn: number | null = e1Ttn !== null ? e1Ttn - e0Ttn : null
  const e0Err = Math.abs(e0Ttn - e0Exact)
  const gapErr: number | null = gapTtn !== null ? Math.abs(gapTtn - gapExact) : null
  const e1Certified = allE1Certified && finalDim >= 2

  const boundE0Satisfied =
    allCertified && eps0Sum !== null && e0Ttn - e0Exact >= -1e-11 && e0Err <= eps0Sum + 1e-11
  const boundGapSatisfied =
    allCertified &&
    e1Certified &&
    eps0Sum !== null &&
    eps1Sum !== null &&
    gapErr !== null &&
    gapErr <= Math.max(eps0Sum, eps1Sum) + 1e-11

  return {
    label,
    nSites,
    chi,
    fullDim,
    e0Exact,
    e1Exact,
    gapExact,
    e0Ttn,
    e1Ttn,
    gapTtn,
    e0Err,
    gapErr,
    eps0Sum,
    eps1Sum,
    maxIsometryErr: maxIsoErr,
    minDeltaGap0: Number.isFinite(minDeltaGap0) ? minDeltaGap0 : 0.0,
    e1Certified,
    boundE0Satisfied,
    boundGapSatisfied,
    certified: allCertified,
    levels,
  }
}

export interface Part1Result {
  readonly hilbertSpaceStructure: string
  readonly manyBody3PowNTensorProduct: boolean
  readonly block8Full: TtnRunResult
  readonly block8Compressed: readonly TtnRunResult[]
  readonly block16Full: TtnRunResult
  readonly block16Compressed: readonly TtnRunResult[]
  readonly block32Full: TtnRunResult
  readonly block32Compressed: readonly TtnRunResult[]
  readonly block32AggressiveChi1Control: TtnRunResult
  readonly block32BadProjectorControl: TtnRunResult
  readonly cube3dD4Full: TtnRunResult
  readonly cube3dD4Compressed: readonly TtnRunResult[]
  readonly maxFullChiEnergyErr: number
  readonly maxFullChiGapErr: number
  readonly maxIsometryErrAll: number
  readonly aggressiveErrorJumpRatio: number
  readonly allCertifiedBoundsHold: boolean
}

export function runPart1ExactTtnDecimation(opts: Part1MutantOptions = {}): Part1Result {
  const h8 = buildMicroscopicUStar1dBlock(8)
  const h16 = buildMicroscopicUStar1dBlock(16)
  const h32 = buildMicroscopicUStar1dBlock(32)
  const hCube = buildMicroscopicUStar3dD4Cube()

  const scaleIso = opts.scaleIsometryNonUnit === true
  const badProj = opts.keepHighestBadProjector === true
  const shrinkBound = opts.shrinkErrorBoundMutant === true

  const block8Full = runTtnDecimation('1d_n8_full', h8, 8, 3, 24, badProj, scaleIso, shrinkBound)
  const block8Compressed = [
    runTtnDecimation('1d_n8_chi4', h8, 8, 3, 4, badProj, scaleIso, shrinkBound),
    runTtnDecimation('1d_n8_chi6', h8, 8, 3, 6, badProj, scaleIso, shrinkBound),
    runTtnDecimation('1d_n8_chi8', h8, 8, 3, 8, badProj, scaleIso, shrinkBound),
  ]

  const block16Full = runTtnDecimation('1d_n16_full', h16, 16, 3, 48, badProj, scaleIso, shrinkBound)
  const block16Compressed = [
    runTtnDecimation('1d_n16_chi4', h16, 16, 3, 4, badProj, scaleIso, shrinkBound),
    runTtnDecimation('1d_n16_chi6', h16, 16, 3, 6, badProj, scaleIso, shrinkBound),
    runTtnDecimation('1d_n16_chi8', h16, 16, 3, 8, badProj, scaleIso, shrinkBound),
  ]

  const block32Full = runTtnDecimation('1d_n32_full', h32, 32, 3, 96, badProj, scaleIso, shrinkBound)
  const block32Compressed = [
    runTtnDecimation('1d_n32_chi4', h32, 32, 3, 4, badProj, scaleIso, shrinkBound),
    runTtnDecimation('1d_n32_chi6', h32, 32, 3, 6, badProj, scaleIso, shrinkBound),
    runTtnDecimation('1d_n32_chi8', h32, 32, 3, 8, badProj, scaleIso, shrinkBound),
    runTtnDecimation('1d_n32_chi12', h32, 32, 3, 12, badProj, scaleIso, shrinkBound),
  ]

  const block32AggressiveChi1Control = runTtnDecimation('1d_n32_aggressive_chi1', h32, 32, 3, 1, false)
  const block32BadProjectorControl = runTtnDecimation('1d_n32_bad_projector_chi8', h32, 32, 3, 8, true)

  const cube3dD4Full = runTtnDecimation('3d_d4_2x2x2_full', hCube, 8, 3, 24, badProj, scaleIso, shrinkBound)
  const cube3dD4Compressed = [
    runTtnDecimation('3d_d4_2x2x2_chi4', hCube, 8, 3, 4, badProj, scaleIso, shrinkBound),
    runTtnDecimation('3d_d4_2x2x2_chi6', hCube, 8, 3, 6, badProj, scaleIso, shrinkBound),
    runTtnDecimation('3d_d4_2x2x2_chi8', hCube, 8, 3, 8, badProj, scaleIso, shrinkBound),
  ]

  const maxFullChiEnergyErr = Math.max(
    block8Full.e0Err,
    block16Full.e0Err,
    block32Full.e0Err,
    cube3dD4Full.e0Err,
  )
  const maxFullChiGapErr = Math.max(
    block8Full.gapErr ?? Number.POSITIVE_INFINITY,
    block16Full.gapErr ?? Number.POSITIVE_INFINITY,
    block32Full.gapErr ?? Number.POSITIVE_INFINITY,
    cube3dD4Full.gapErr ?? Number.POSITIVE_INFINITY,
  )

  let maxIsometryErrAll = 0.0
  let allCertifiedBoundsHold = true
  const allRuns: readonly TtnRunResult[] = [
    block8Full,
    block16Full,
    block32Full,
    cube3dD4Full,
    ...block8Compressed,
    ...block16Compressed,
    ...block32Compressed,
    ...cube3dD4Compressed,
  ]
  for (const r of allRuns) {
    maxIsometryErrAll = Math.max(maxIsometryErrAll, r.maxIsometryErr)
    if (!r.certified || !r.e1Certified || !r.boundE0Satisfied) allCertifiedBoundsHold = false
  }

  const chi12Err = Math.max(at(block32Compressed, 3).e0Err, 1e-15)
  const aggressiveErrorJumpRatio = block32AggressiveChi1Control.e0Err / chi12Err

  return {
    hilbertSpaceStructure: 'single_particle_direct_sum_3N_binary_tree_subspace_decimation',
    manyBody3PowNTensorProduct: false,
    block8Full,
    block8Compressed,
    block16Full,
    block16Compressed,
    block32Full,
    block32Compressed,
    block32AggressiveChi1Control,
    block32BadProjectorControl,
    cube3dD4Full,
    cube3dD4Compressed,
    maxFullChiEnergyErr,
    maxFullChiGapErr,
    maxIsometryErrAll,
    aggressiveErrorJumpRatio,
    allCertifiedBoundsHold,
  }
}

// =================================================================================================
// PART 2: CONTINUOUS 84-STEP SCALE-DOUBLING RENORMALIZED OPERATOR FLOW (ELL_P TO A_0)
// =================================================================================================

type StencilKind = 'd4' | 'z3'

function laplacianSymbol(kind: StencilKind, kx: number, ky: number, kz: number): number {
  const cx = Math.cos(kx)
  const cy = Math.cos(ky)
  const cz = Math.cos(kz)
  if (kind === 'z3') {
    return 2.0 * (1.0 - cx) + 2.0 * (1.0 - cy) + 2.0 * (1.0 - cz)
  }
  const axial = (2.0 / 3.0) * ((1.0 - cx) + (1.0 - cy) + (1.0 - cz))
  const diag = (2.0 / 3.0) * ((1.0 - cx * cy) + (1.0 - cy * cz) + (1.0 - cz * cx))
  return axial + diag
}

function bareStencilAnisotropy(kind: StencilKind, kMag: number): number {
  const lamAxis = laplacianSymbol(kind, kMag, 0.0, 0.0)
  const kd = kMag / Math.sqrt(3.0)
  const lamDiag = laplacianSymbol(kind, kd, kd, kd)
  return Math.abs(lamAxis - lamDiag) / (kMag * kMag)
}

function activeQuarkFlavors(muGev: number): number {
  if (muGev >= 172.5) return 6.0
  if (muGev >= 4.18) return 5.0
  if (muGev >= 1.27) return 4.0
  return 3.0
}

function qcdTwoLoopBeta(alphaS: number, nf: number, flipBetaSign = false): number {
  const b0 = 11.0 - (2.0 / 3.0) * nf
  const b1 = 102.0 - (38.0 / 3.0) * nf
  const sgn = flipBetaSign ? 1.0 : -1.0
  return sgn * ((b0 / (2.0 * Math.PI)) * alphaS * alphaS + (b1 / (4.0 * Math.PI * Math.PI)) * alphaS * alphaS * alphaS)
}

function qedExact1LoopStep(alphaStart: number, muStart: number, muEnd: number): number {
  const thresholds: readonly (readonly [number, number])[] = [
    [M_ELECTRON_GEV, 1.0],
    [0.10566, 1.0],
    [0.3, 3.0 * (4.0 / 9.0 + 1.0 / 9.0 + 1.0 / 9.0)],
    [1.27, 3.0 * (4.0 / 9.0)],
    [1.77686, 1.0],
    [4.18, 3.0 * (1.0 / 9.0)],
    [172.5, 3.0 * (4.0 / 9.0)],
  ]
  const lo = Math.min(muStart, muEnd)
  const hi = Math.max(muStart, muEnd)
  const sign = muEnd >= muStart ? 1.0 : -1.0
  let deltaInvAlpha = 0.0
  for (const [mTh, weight] of thresholds) {
    if (hi > mTh) {
      const a = Math.max(lo, mTh)
      deltaInvAlpha -= sign * (2.0 / (3.0 * Math.PI)) * weight * Math.log(hi / a)
    }
  }
  return 1.0 / (1.0 / alphaStart + deltaInvAlpha)
}

function qedMassAnomalousRhs(t: number, m: number, alphaEmUv: number): number {
  const mu = Math.max(Math.exp(t), M_ELECTRON_GEV)
  const aEm = qedExact1LoopStep(alphaEmUv, M_PLANCK_GEV, mu)
  return -(3.0 / (2.0 * Math.PI)) * aEm * m
}

function rk4Integrate(
  y0: number,
  t0: number,
  t1: number,
  substeps: number,
  f: (t: number, y: number) => number,
): number {
  const h = (t1 - t0) / substeps
  let y = y0
  let t = t0
  for (let i = 0; i < substeps; i++) {
    const k1 = f(t, y)
    const k2 = f(t + 0.5 * h, y + 0.5 * h * k1)
    const k3 = f(t + 0.5 * h, y + 0.5 * h * k2)
    const k4 = f(t + h, y + h * k3)
    y += (h / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4)
    t += h
  }
  return y
}

function rk4IntegratePiecewise(
  y0: number,
  t0: number,
  t1: number,
  substeps: number,
  knots: readonly number[],
  f: (t: number, y: number) => number,
): number {
  const lo = Math.min(t0, t1)
  const hi = Math.max(t0, t1)
  const inner = knots.filter((k) => k > lo + 1e-15 && k < hi - 1e-15)
  inner.sort((a, b) => (t1 >= t0 ? a - b : b - a))
  const pts: number[] = [t0, ...inner, t1]
  let y = y0
  for (let i = 0; i + 1 < pts.length; i++) {
    y = rk4Integrate(y, at(pts, i), at(pts, i + 1), substeps, f)
  }
  return y
}

export interface RgStepRecord {
  readonly n: number
  readonly regimeTag: string
  readonly certificationRegime: string
  readonly errorStatus: string
  readonly lengthM: number
  readonly energyGev: number
  readonly tEff: number
  readonly gEff: number
  readonly alphaS: number
  readonly alphaEm: number
  readonly mEff: number
  readonly cAnisoD4: number
  readonly cAnisoZ3: number
  readonly epsStep: number | null
  readonly epsCumSchur: number | null
  readonly odeStepHalvingErr: number | null
  readonly perturbativeTruncationEst: number | null
  readonly schurOperatorCertified: boolean
  readonly stepCertified: boolean
}

export interface CurveProvenance {
  readonly alphaS: string
  readonly alphaEm: string
  readonly mEff: string
  readonly tEff: string
  readonly cAnisoD4: string
  readonly cAnisoZ3: string
}

export interface Part2Result {
  readonly nRgSteps: number
  readonly scaleFactor2Pow84: number
  readonly bohrOverPlanckRatio: number
  readonly direct3dSites10BohrBox: number
  readonly algorithmicCompressionVsSteps: number
  readonly algorithmicCompressionVsTtnDof: number
  readonly alphaSAtMz: number
  readonly alphaEmUvPlanck: number
  readonly alphaEmIrBohr: number
  readonly mEffUvPlanck: number
  readonly tEff84: number
  readonly gEff84: number
  readonly mEff84: number
  readonly cAnisoD40: number
  readonly cAnisoZ30: number
  readonly cAnisoD484: number
  readonly cAnisoZ384: number
  readonly d4StepContractionRatio: number
  readonly z3StepContractionRatio: number
  readonly d4OverZ3AnisotropyAdvantage84: number
  readonly certifiedSchurSteps: number
  readonly perturbativeRgSteps: number
  readonly uncertifiedNonperturbativeSteps: number
  readonly all85PointsCertified: boolean
  readonly epsCumSchur04: number
  readonly epsSumPerturbativeUv563: number
  readonly epsSumPerturbativeQed6984: number
  readonly qcdSeamStartStep: number
  readonly qcdSeamEndStep: number
  readonly qcdSeamStartLengthFm: number
  readonly qcdStepN66LengthFm: number
  readonly bohrStepN84InA0: number
  readonly curveProvenance: CurveProvenance
  readonly steps: readonly RgStepRecord[]
}

export interface Part2MutantOptions {
  readonly downgradeD4ToZ3Decay?: boolean
  readonly flipQcdBetaSign?: boolean
  readonly zeroIrGaugeCoupling?: boolean
}

export function runPart284StepRgFlow(
  p1: Part1Result,
  opts: Part2MutantOptions = {},
): Part2Result {
  const tPl = Math.log(M_PLANCK_GEV)
  const tMe = Math.log(M_ELECTRON_GEV)
  const alphaEmUv = qedExact1LoopStep(ALPHA_EM_IR, M_ELECTRON_GEV, M_PLANCK_GEV)

  const qedKnots: readonly number[] = [
    Math.log(0.10566),
    Math.log(0.3),
    Math.log(1.27),
    Math.log(1.77686),
    Math.log(4.18),
    Math.log(172.5),
  ]
  const mEffUv = rk4IntegratePiecewise(M_ELECTRON_GEV, tMe, tPl, 64, qedKnots, (t, m) =>
    qedMassAnomalousRhs(t, m, alphaEmUv),
  )

  const mZGev = 91.1876
  const alphaSMzTarget = 0.118
  const alphaSUv = rk4Integrate(alphaSMzTarget, Math.log(mZGev), tPl, 640, (t, a) =>
    qcdTwoLoopBeta(a, activeQuarkFlavors(Math.exp(t)), false),
  )

  const cD40 = bareStencilAnisotropy('d4', 0.5)
  const cZ30 = bareStencilAnisotropy('z3', 0.5)

  const steps: RgStepRecord[] = []
  let alphaS = alphaSUv
  let alphaEm = alphaEmUv
  let mEff = mEffUv
  let epsCumSchurRunning = 0.0
  let epsSumPertUv = 0.0
  let epsSumPertQed = 0.0
  let certifiedSchurSteps = 0
  let perturbativeRgSteps = 0
  let uncertifiedNonperturbativeSteps = 0
  let qcdSeamEntered = false
  let qcdSeamStartStep = 66
  const qcdSeamEndStep = 68

  const ln2 = Math.log(2.0)
  const p1Chi12Levels = at(p1.block32Compressed, 3).levels
  const flipBeta = opts.flipQcdBetaSign === true
  const downgradeD4 = opts.downgradeD4ToZ3Decay === true

  for (let n = 0; n <= N_RG_STEPS; n++) {
    const scale2n = Math.pow(2.0, n)
    const lengthM = ELL_PLANCK_M * scale2n
    const energyGev = M_PLANCK_GEV / scale2n

    let qcdOdeErr: number | null = 0.0
    let mOdeErr = 0.0

    if (n > 0) {
      const muPrev = M_PLANCK_GEV / Math.pow(2.0, n - 1)
      const tPrev = Math.log(muPrev)
      const tCurr = tPrev - ln2
      alphaEm = qedExact1LoopStep(alphaEm, muPrev, energyGev)

      if (muPrev > M_ELECTRON_GEV) {
        const tEnd = Math.log(Math.max(energyGev, M_ELECTRON_GEV))
        const m8 = rk4IntegratePiecewise(mEff, tPrev, tEnd, 8, qedKnots, (t, m) =>
          qedMassAnomalousRhs(t, m, alphaEmUv),
        )
        const m16 = rk4IntegratePiecewise(mEff, tPrev, tEnd, 16, qedKnots, (t, m) =>
          qedMassAnomalousRhs(t, m, alphaEmUv),
        )
        mOdeErr = Math.abs(m16 - m8) / (15.0 * Math.max(Math.abs(m16), 1e-30))
        mEff = m16
      }

      if (!qcdSeamEntered && n <= qcdSeamEndStep) {
        const as8 = rk4Integrate(alphaS, tPrev, tCurr, 8, (t, a) =>
          qcdTwoLoopBeta(a, activeQuarkFlavors(Math.exp(t)), flipBeta),
        )
        const as16 = rk4Integrate(alphaS, tPrev, tCurr, 16, (t, a) =>
          qcdTwoLoopBeta(a, activeQuarkFlavors(Math.exp(t)), flipBeta),
        )
        if (!Number.isFinite(as16) || as16 >= 0.5) {
          qcdSeamEntered = true
          qcdSeamStartStep = n
          alphaS = 1.0
          qcdOdeErr = null
        } else {
          alphaS = Math.max(1e-6, as16)
          qcdOdeErr = Math.abs(as16 - as8) / 15.0
        }
      } else {
        alphaS = 1.0
        qcdOdeErr = null
      }
    }

    const inNonpertSeam = n <= qcdSeamEndStep && (qcdSeamEntered || n >= 66)

    const regimeTag =
      n <= 4
        ? 'exact_microscopic_ttn_block_decimation'
        : inNonpertSeam
          ? 'nonperturbative_qcd_hadronization_bridge'
          : n <= qcdSeamEndStep
            ? 'perturbative_two_loop_rg_uv_to_qcd'
            : 'atomic_u1_gauss_effective_rg_flow'

    const frac = n / N_RG_STEPS
    const tEff = 0.45 + 0.55 * frac * frac * (3.0 - 2.0 * frac)

    const gEffRaw =
      n <= 65
        ? alphaS
        : n === 66
          ? 0.5 * alphaS + 0.5 * alphaEm
          : n === 67
            ? 0.1 * alphaS + 0.9 * alphaEm
            : alphaEm
    const gEff = opts.zeroIrGaugeCoupling === true && n >= 68 ? 0.0 : gEffRaw

    const d4Exp = downgradeD4 ? -2 * n : -4 * n
    const cAnisoD4 = cD40 * Math.pow(2.0, d4Exp)
    const cAnisoZ3 = cZ30 * Math.pow(2.0, -2 * n)

    let certificationRegime: string
    let errorStatus: string
    let epsStep: number | null
    let epsCumSchur: number | null
    let odeStepHalvingErr: number | null
    let perturbativeTruncationEst: number | null
    let schurOperatorCertified: boolean
    let stepCertified: boolean

    if (n < p1Chi12Levels.length) {
      const lvl = at(p1Chi12Levels, n)
      if (lvl.eps0 === null) throw new Error('Part 1 chi=12 level eps0 must be certified')
      epsCumSchurRunning += lvl.eps0
      if (lvl.certified) certifiedSchurSteps++
      certificationRegime = 'schur_operator_certified'
      errorStatus = 'schur_operator_certified'
      epsStep = lvl.eps0
      epsCumSchur = epsCumSchurRunning
      odeStepHalvingErr = 0.0
      perturbativeTruncationEst = 0.0
      schurOperatorCertified = lvl.certified
      stepCertified = lvl.certified
    } else if (inNonpertSeam) {
      uncertifiedNonperturbativeSteps++
      certificationRegime = 'non_perturbative_qcd_hadronization_seam'
      errorStatus = 'uncertified_nonperturbative_seam'
      epsStep = null
      epsCumSchur = null
      odeStepHalvingErr = null
      perturbativeTruncationEst = null
      schurOperatorCertified = false
      stepCertified = false
    } else if (n <= qcdSeamEndStep) {
      perturbativeRgSteps++
      const odeErr = (qcdOdeErr ?? 0.0) + mOdeErr
      const pertEst =
        Math.pow(alphaS / Math.PI, 3) * ln2 + Math.pow(alphaEm / Math.PI, 2) * ln2
      const totalEst = odeErr + pertEst
      epsSumPertUv += totalEst
      certificationRegime = 'perturbative_rg_window'
      errorStatus = 'perturbative_rg_estimate'
      epsStep = totalEst
      epsCumSchur = null
      odeStepHalvingErr = odeErr
      perturbativeTruncationEst = pertEst
      schurOperatorCertified = false
      stepCertified = false
    } else {
      perturbativeRgSteps++
      const pertEst =
        energyGev > M_ELECTRON_GEV
          ? Math.pow(alphaEm / Math.PI, 2) * ln2
          : Math.pow(alphaEm / Math.PI, 2) * Math.pow(energyGev / M_ELECTRON_GEV, 2)
      const totalEst = mOdeErr + pertEst
      epsSumPertQed += totalEst
      certificationRegime = 'perturbative_rg_window'
      errorStatus = 'perturbative_rg_estimate'
      epsStep = totalEst
      epsCumSchur = null
      odeStepHalvingErr = mOdeErr
      perturbativeTruncationEst = pertEst
      schurOperatorCertified = false
      stepCertified = false
    }

    steps.push({
      n,
      regimeTag,
      certificationRegime,
      errorStatus,
      lengthM,
      energyGev,
      tEff,
      gEff,
      alphaS,
      alphaEm,
      mEff,
      cAnisoD4,
      cAnisoZ3,
      epsStep,
      epsCumSchur,
      odeStepHalvingErr,
      perturbativeTruncationEst,
      schurOperatorCertified,
      stepCertified,
    })
  }

  const alphaSAtMz = rk4Integrate(alphaSUv, tPl, Math.log(mZGev), 640, (t, a) =>
    qcdTwoLoopBeta(a, activeQuarkFlavors(Math.exp(t)), flipBeta),
  )

  const scaleFactor2Pow84 = Math.pow(2.0, N_RG_STEPS)
  const bohrOverPlanckRatio = A_BOHR_M / ELL_PLANCK_M
  const direct3dSites10BohrBox = Math.pow(10.0 * bohrOverPlanckRatio, 3)
  const algorithmicCompressionVsSteps = direct3dSites10BohrBox / N_RG_STEPS
  const algorithmicCompressionVsTtnDof = direct3dSites10BohrBox / (N_RG_STEPS * 12 * 12)

  const last = at(steps, N_RG_STEPS)
  const d4StepContractionRatio = at(steps, 1).cAnisoD4 / at(steps, 0).cAnisoD4
  const z3StepContractionRatio = at(steps, 1).cAnisoZ3 / at(steps, 0).cAnisoZ3
  const d4OverZ3AnisotropyAdvantage84 =
    (last.cAnisoZ3 / last.cAnisoD4) / (cZ30 / cD40)

  return {
    nRgSteps: N_RG_STEPS,
    scaleFactor2Pow84,
    bohrOverPlanckRatio,
    direct3dSites10BohrBox,
    algorithmicCompressionVsSteps,
    algorithmicCompressionVsTtnDof,
    alphaSAtMz,
    alphaEmUvPlanck: alphaEmUv,
    alphaEmIrBohr: last.alphaEm,
    mEffUvPlanck: mEffUv,
    tEff84: last.tEff,
    gEff84: last.gEff,
    mEff84: last.mEff,
    cAnisoD40: cD40,
    cAnisoZ30: cZ30,
    cAnisoD484: last.cAnisoD4,
    cAnisoZ384: last.cAnisoZ3,
    d4StepContractionRatio,
    z3StepContractionRatio,
    d4OverZ3AnisotropyAdvantage84,
    certifiedSchurSteps,
    perturbativeRgSteps,
    uncertifiedNonperturbativeSteps,
    all85PointsCertified: false,
    epsCumSchur04: epsCumSchurRunning,
    epsSumPerturbativeUv563: epsSumPertUv,
    epsSumPerturbativeQed6984: epsSumPertQed,
    qcdSeamStartStep,
    qcdSeamEndStep,
    qcdSeamStartLengthFm: at(steps, qcdSeamStartStep).lengthM * 1e15,
    qcdStepN66LengthFm: at(steps, 66).lengthM * 1e15,
    bohrStepN84InA0: last.lengthM / A_BOHR_M,
    curveProvenance: {
      alphaS: 'integrated_ode_2loop_su3_qcd_rk4_until_alpha_s_ge_0p5',
      alphaEm: 'integrated_ode_exact_piecewise_1loop_qed_thresholds',
      mEff: 'integrated_ode_1loop_qed_mass_anomalous_dimension_rk4',
      tEff: 'phenomenological_cubic_smoothstep_0p45_to_1p0',
      cAnisoD4: 'irrelevant_operator_rg_scaling_2_pow_minus_4n',
      cAnisoZ3: 'irrelevant_operator_rg_scaling_2_pow_minus_2n',
    },
    steps,
  }
}

// =================================================================================================
// PART 3: LIVE RENORMALIZED U_* ATOMIC & MOLECULAR SPECTRA (H, He, H_2^+, H_2) FROM n = 84
// =================================================================================================

interface StencilNeighbor {
  readonly dx: number
  readonly dy: number
  readonly dz: number
  readonly w: number
}

function stencilNeighbors(kind: StencilKind): readonly StencilNeighbor[] {
  const nbrs: StencilNeighbor[] = []
  if (kind === 'z3') {
    for (const s of [-1, 1]) {
      nbrs.push({ dx: s, dy: 0, dz: 0, w: 1.0 })
      nbrs.push({ dx: 0, dy: s, dz: 0, w: 1.0 })
      nbrs.push({ dx: 0, dy: 0, dz: s, w: 1.0 })
    }
  } else {
    for (const s of [-1, 1]) {
      nbrs.push({ dx: s, dy: 0, dz: 0, w: 1.0 / 3.0 })
      nbrs.push({ dx: 0, dy: s, dz: 0, w: 1.0 / 3.0 })
      nbrs.push({ dx: 0, dy: 0, dz: s, w: 1.0 / 3.0 })
    }
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        nbrs.push({ dx: sx, dy: sy, dz: 0, w: 1.0 / 6.0 })
        nbrs.push({ dx: sx, dy: 0, dz: sy, w: 1.0 / 6.0 })
        nbrs.push({ dx: 0, dy: sx, dz: sy, w: 1.0 / 6.0 })
      }
    }
  }
  return nbrs
}

function modPos(a: number, m: number): number {
  const r = a % m
  return r < 0 ? r + m : r
}

function solve3dLatticeGaussPoisson(
  l: number,
  kind: StencilKind,
  qCore: number,
  corruptPoisson = false,
): { readonly phi: Float64Array; readonly maxResidual: number } {
  const n3 = l * l * l
  const invN3 = 1.0 / n3
  const cosTab = new Float64Array(l * l)
  const twoPiOverL = (2.0 * Math.PI) / l
  for (let a = 0; a < l; a++) {
    for (let b = 0; b < l; b++) {
      cosTab[a * l + b] = Math.cos(twoPiOverL * a * b)
    }
  }

  const gHat = new Float64Array(n3)
  for (let kx = 0; kx < l; kx++) {
    const px = twoPiOverL * kx
    for (let ky = 0; ky < l; ky++) {
      const py = twoPiOverL * ky
      for (let kz = 0; kz < l; kz++) {
        if (kx === 0 && ky === 0 && kz === 0) continue
        const pz = twoPiOverL * kz
        const lam = laplacianSymbol(kind, px, py, pz)
        gHat[(kx * l + ky) * l + kz] = (qCore * invN3) / lam
      }
    }
  }

  const t1 = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let ky = 0; ky < l; ky++) {
      for (let kz = 0; kz < l; kz++) {
        let sum = 0.0
        for (let kx = 0; kx < l; kx++) {
          sum += atNum(gHat, (kx * l + ky) * l + kz) * atNum(cosTab, x * l + kx)
        }
        t1[(x * l + ky) * l + kz] = sum
      }
    }
  }
  const t2 = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let kz = 0; kz < l; kz++) {
        let sum = 0.0
        for (let ky = 0; ky < l; ky++) {
          sum += atNum(t1, (x * l + ky) * l + kz) * atNum(cosTab, y * l + ky)
        }
        t2[(x * l + y) * l + kz] = sum
      }
    }
  }
  const phi = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        let sum = 0.0
        for (let kz = 0; kz < l; kz++) {
          sum += atNum(t2, (x * l + y) * l + kz) * atNum(cosTab, z * l + kz)
        }
        phi[(x * l + y) * l + z] = sum
      }
    }
  }

  if (corruptPoisson) {
    phi[0] = atNum(phi, 0) + 0.05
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
          const nx = modPos(x + nb.dx, l)
          const ny = modPos(y + nb.dy, l)
          const nz = modPos(z + nb.dz, l)
          divE += nb.w * (p0 - atNum(phi, (nx * l + ny) * l + nz))
        }
        const rho = qCore * ((x === 0 && y === 0 && z === 0 ? 1.0 : 0.0) - invN3)
        maxRes = Math.max(maxRes, Math.abs(divE - rho))
      }
    }
  }
  return { phi, maxResidual: maxRes }
}

type OhIrrep = 'A1g' | 'T1u'

function solveAtomIrrep(
  l: number,
  kind: StencilKind,
  tLat: number,
  vPot: Float64Array,
  irrep: OhIrrep,
  numStates: number,
): { readonly energies: readonly number[]; readonly maxResidual: number } {
  const half = l >> 1
  const n3 = l * l * l
  const siteIdx = (x: number, y: number, z: number): number => (x * l + y) * l + z
  const refl = (u: number): number => (l - u) % l

  const basis: { site: number; coeff: number }[][] = []
  const addOrbit = (terms: readonly (readonly [number, number, number, number])[]): void => {
    const acc = new Map<number, number>()
    for (const [x, y, z, w] of terms) {
      const id = siteIdx(x, y, z)
      acc.set(id, (acc.get(id) ?? 0.0) + w)
    }
    let normSq = 0.0
    for (const val of acc.values()) normSq += val * val
    if (normSq > 1e-12) {
      const invN = 1.0 / Math.sqrt(normSq)
      const entries = [...acc.entries()]
        .filter(([, v]) => Math.abs(v) > 1e-14)
        .sort((a, b) => a[0] - b[0])
        .map(([site, v]) => ({ site, coeff: v * invN }))
      basis.push(entries)
    }
  }

  if (irrep === 'A1g') {
    for (let a = 0; a <= half; a++) {
      for (let b = a; b <= half; b++) {
        for (let c = b; c <= half; c++) {
          const perms: readonly (readonly [number, number, number])[] = [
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
  } else {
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
  }

  const dim = basis.length
  const nbrs = stencilNeighbors(kind)
  let wSum = 0.0
  for (const nb of nbrs) wSum += nb.w

  const siteToRow = new Int32Array(n3).fill(-1)
  const siteToCoeff = new Float64Array(n3)
  for (let bIdx = 0; bIdx < dim; bIdx++) {
    for (const item of at(basis, bIdx)) {
      siteToRow[item.site] = bIdx
      siteToCoeff[item.site] = item.coeff
    }
  }

  const hRed = new Float64Array(dim * dim)
  for (let col = 0; col < dim; col++) {
    for (const item of at(basis, col)) {
      const s = item.site
      const cCol = item.coeff
      const x = Math.floor(s / (l * l))
      const rem = s % (l * l)
      const y = Math.floor(rem / l)
      const z = rem % l
      hRed[col * dim + col] =
        atNum(hRed, col * dim + col) + (tLat * wSum + atNum(vPot, s)) * cCol * cCol
      for (const nb of nbrs) {
        const nx = modPos(x + nb.dx, l)
        const ny = modPos(y + nb.dy, l)
        const nz = modPos(z + nb.dz, l)
        const ns = siteIdx(nx, ny, nz)
        const row = siteToRow[ns] ?? -1
        if (row >= 0) {
          const cRow = atNum(siteToCoeff, ns)
          hRed[row * dim + col] = atNum(hRed, row * dim + col) + -tLat * nb.w * cCol * cRow
        }
      }
    }
  }

  const { values: vals, vectors: vecs } = symmetricEigen(hRed, dim)
  let maxRes = 0.0
  const outVals: number[] = []
  for (let st = 0; st < numStates; st++) {
    const ev = atNum(vals, st)
    outVals.push(ev)
    const psi = new Float64Array(n3)
    for (let bIdx = 0; bIdx < dim; bIdx++) {
      const coeff = atNum(vecs, bIdx * dim + st)
      if (Math.abs(coeff) > 1e-16) {
        for (const item of at(basis, bIdx)) {
          psi[item.site] = atNum(psi, item.site) + coeff * item.coeff
        }
      }
    }
    let r2 = 0.0
    for (let s = 0; s < n3; s++) {
      const x = Math.floor(s / (l * l))
      const rem = s % (l * l)
      const y = Math.floor(rem / l)
      const z = rem % l
      let hpsi = (tLat * wSum + atNum(vPot, s)) * atNum(psi, s)
      for (const nb of nbrs) {
        const nx = modPos(x + nb.dx, l)
        const ny = modPos(y + nb.dy, l)
        const nz = modPos(z + nb.dz, l)
        hpsi += -tLat * nb.w * atNum(psi, siteIdx(nx, ny, nz))
      }
      const diff = hpsi - ev * atNum(psi, s)
      r2 += diff * diff
    }
    maxRes = Math.max(maxRes, Math.sqrt(r2))
  }
  return { energies: outVals, maxResidual: maxRes }
}

function build1BodyMatrix(
  m: number,
  tMol: number,
  vD4: Float64Array,
  nuclei: readonly (readonly [number, number])[],
): Float64Array {
  const h1 = new Float64Array(m * m)
  for (let x = 0; x < m; x++) {
    let vNuc = 0.0
    for (const [xn, zCharge] of nuclei) {
      vNuc += -zCharge * atNum(vD4, Math.abs(x - xn))
    }
    h1[x * m + x] = 2.0 * tMol + vNuc
    if (x + 1 < m) {
      h1[x * m + (x + 1)] = -tMol
      h1[(x + 1) * m + x] = -tMol
    }
  }
  return h1
}

function solveTwoElectronFock(
  m: number,
  h1: Float64Array,
  vD4: Float64Array,
  vNn: number,
  includeEeRepulsion: boolean,
  removePauliAntisymmetry = false,
): {
  readonly eSing: number
  readonly eTrip: number
  readonly singDoubleOcc: number
  readonly tripDoubleOcc: number
} {
  const singPairs: (readonly [number, number])[] = []
  const singIdx = new Int32Array(m * m).fill(-1)
  for (let i = 0; i < m; i++) {
    for (let j = i; j < m; j++) {
      const idx = singPairs.length
      singPairs.push([i, j])
      singIdx[i * m + j] = idx
    }
  }
  const dimS = singPairs.length
  const hS = new Float64Array(dimS * dimS)
  for (let col = 0; col < dimS; col++) {
    const [i, j] = at(singPairs, col)
    const vEe = includeEeRepulsion ? atNum(vD4, Math.abs(i - j)) : 0.0
    hS[col * dimS + col] =
      atNum(hS, col * dimS + col) + atNum(h1, i * m + i) + atNum(h1, j * m + j) + vEe + vNn

    const normCol = i === j ? 1.0 : Math.SQRT2
    for (let k = 0; k < m; k++) {
      if (k === i) continue
      const amp = atNum(h1, k * m + i)
      if (Math.abs(amp) > 1e-16) {
        const a = k <= j ? k : j
        const b = k <= j ? j : k
        const row = singIdx[a * m + b] ?? -1
        const normRow = a === b ? 1.0 : Math.SQRT2
        const factor = i === j ? normRow / normCol : a === b ? normCol / normRow : 1.0
        hS[row * dimS + col] = atNum(hS, row * dimS + col) + amp * factor
      }
    }
    if (i !== j) {
      for (let k = 0; k < m; k++) {
        if (k === j) continue
        const amp = atNum(h1, k * m + j)
        if (Math.abs(amp) > 1e-16) {
          const a = i <= k ? i : k
          const b = i <= k ? k : i
          const row = singIdx[a * m + b] ?? -1
          const normRow = a === b ? 1.0 : Math.SQRT2
          const factor = a === b ? normCol / normRow : 1.0
          hS[row * dimS + col] = atNum(hS, row * dimS + col) + amp * factor
        }
      }
    }
  }
  const { values: sVals, vectors: sVecs } = symmetricEigen(hS, dimS)
  const eSing = atNum(sVals, 0)
  let singDoubleOcc = 0.0
  for (let idx = 0; idx < dimS; idx++) {
    const [i, j] = at(singPairs, idx)
    if (i === j) {
      const c = atNum(sVecs, idx * dimS)
      singDoubleOcc += c * c
    }
  }

  if (removePauliAntisymmetry) {
    return { eSing, eTrip: eSing, singDoubleOcc, tripDoubleOcc: singDoubleOcc }
  }

  const tripPairs: (readonly [number, number])[] = []
  const tripIdx = new Int32Array(m * m).fill(-1)
  for (let i = 0; i < m; i++) {
    for (let j = i + 1; j < m; j++) {
      const idx = tripPairs.length
      tripPairs.push([i, j])
      tripIdx[i * m + j] = idx
    }
  }
  const dimT = tripPairs.length
  const hT = new Float64Array(dimT * dimT)
  for (let col = 0; col < dimT; col++) {
    const [i, j] = at(tripPairs, col)
    const vEe = includeEeRepulsion ? atNum(vD4, Math.abs(i - j)) : 0.0
    hT[col * dimT + col] =
      atNum(hT, col * dimT + col) + atNum(h1, i * m + i) + atNum(h1, j * m + j) + vEe + vNn

    for (let k = 0; k < m; k++) {
      if (k === i || k === j) continue
      const amp = atNum(h1, k * m + i)
      if (Math.abs(amp) > 1e-16) {
        const a = k < j ? k : j
        const b = k < j ? j : k
        const sgn = k < j ? 1.0 : -1.0
        const row = tripIdx[a * m + b] ?? -1
        hT[row * dimT + col] = atNum(hT, row * dimT + col) + sgn * amp
      }
    }
    for (let k = 0; k < m; k++) {
      if (k === j || k === i) continue
      const amp = atNum(h1, k * m + j)
      if (Math.abs(amp) > 1e-16) {
        const a = i < k ? i : k
        const b = i < k ? k : i
        const sgn = i < k ? 1.0 : -1.0
        const row = tripIdx[a * m + b] ?? -1
        hT[row * dimT + col] = atNum(hT, row * dimT + col) + sgn * amp
      }
    }
  }
  const { values: tVals } = symmetricEigen(hT, dimT)
  return { eSing, eTrip: atNum(tVals, 0), singDoubleOcc, tripDoubleOcc: 0.0 }
}

export interface MolecularCurvePoint {
  readonly r: number
  readonly eH2PlusBonding: number
  readonly eH2PlusAntibonding: number
  readonly eH2Singlet: number
  readonly eH2Triplet: number
  readonly h2SingletDoubleOcc: number
  readonly h2TripletDoubleOcc: number
}

export interface Part3Result {
  readonly unitsConvention: string
  readonly hydrogenSolverGeometry: string
  readonly heliumAndMoleculeSolverGeometry: string
  readonly handoffAlphaEm84: number
  readonly handoffCAnisoD484: number
  readonly eAtomLatticeUnits: number
  readonly gMolLatticeUnits: number
  readonly latticeSide: number
  readonly d4GaussResidual: number
  readonly z3GaussResidual: number
  readonly d4PotRelAnisotropyR3: number
  readonly z3PotRelAnisotropyR3: number
  readonly d4IsotropyGainOverZ3: number
  readonly hD4E1s: number
  readonly hD4E2s: number
  readonly hD4E2p: number
  readonly hZ3E1s: number
  readonly hZ3E2s: number
  readonly hZ3E2p: number
  readonly hMaxFullLatticeResidual: number
  readonly greenLatticeSide: number
  readonly heChainSites: number
  readonly h1dSliceE1s: number
  readonly hePlusE1s: number
  readonly heSinglet1s2Energy: number
  readonly heTriplet1s2sEnergy: number
  readonly heNoEeEnergy: number
  readonly heCoulombRepulsionShift: number
  readonly hePauliSingletTripletSplit: number
  readonly heFirstIonizationEnergy: number
  readonly hSliceIonizationEnergy: number
  readonly heSingletDoubleOcc: number
  readonly heTripletDoubleOcc: number
  readonly molChainSites: number
  readonly h2PlusREq: number
  readonly h2PlusEEq: number
  readonly h2PlusEDissoc: number
  readonly h2PlusDissociationEnergy: number
  readonly h2PlusInnerWallBarrier: number
  readonly h2PlusAntibondGapEq: number
  readonly h2REq: number
  readonly h2SingletEEq: number
  readonly h2SingletEDissoc: number
  readonly h2SingletDissociationEnergy: number
  readonly h2SingletInnerWallBarrier: number
  readonly h2TripletEEq: number
  readonly h2TripletEDissoc: number
  readonly h2TripletIsUnbound: boolean
  readonly h2TripletMinAboveDissoc: number
  readonly h2SingletTripletSplitEq: number
  readonly curve: readonly MolecularCurvePoint[]
}

export interface Part3MutantOptions {
  readonly smoke?: boolean
  readonly replaceD4WithZ3Atom?: boolean
  readonly corruptGaussPoisson?: boolean
  readonly disableEeRepulsion?: boolean
  readonly removePauliAntisymmetry?: boolean
  readonly zeroNuclearRepulsion?: boolean
}

export function runPart3MultiscaleAtomsAndMolecules(
  p2: Part2Result,
  opts: Part3MutantOptions = {},
): Part3Result {
  const smoke = opts.smoke === true
  const tLat = p2.tEff84
  const u1CouplingActive = p2.gEff84 > 0.0

  // Dimensionless lattice units: Part 2 hands off physical alpha_em(a_0) = 1/137.036 and
  // c_aniso_d4(84); Part 3 rescales to e_atom = 56.0 on the 3D D_4 lattice (H) and g_mol = 16.0
  // on a 1D axial-slice tight-binding chain in the 3D D_4 Gauss-law potential (He, H_2^+, H_2).
  const l = smoke ? 8 : 12
  const eAtom = u1CouplingActive ? 56.0 : 0.0
  const d4Kind: StencilKind = opts.replaceD4WithZ3Atom === true ? 'z3' : 'd4'
  const { phi: phiD4, maxResidual: d4GaussResidual } = solve3dLatticeGaussPoisson(
    l,
    d4Kind,
    1.0,
    opts.corruptGaussPoisson === true,
  )
  const { phi: phiZ3, maxResidual: z3GaussResidual } = solve3dLatticeGaussPoisson(l, 'z3', 1.0, false)

  const half = l >> 1
  const idx3 = (x: number, y: number, z: number): number => (x * l + y) * l + z
  const phiD4Far = atNum(phiD4, idx3(half, half, half))
  const phiZ3Far = atNum(phiZ3, idx3(half, half, half))

  const d4On = atNum(phiD4, idx3(3, 0, 0)) - phiD4Far
  const d4Off = atNum(phiD4, idx3(2, 2, 1)) - phiD4Far
  const d4PotRelAnisotropyR3 = Math.abs(d4On - d4Off) / (0.5 * (Math.abs(d4On) + Math.abs(d4Off)))

  const z3On = atNum(phiZ3, idx3(3, 0, 0)) - phiZ3Far
  const z3Off = atNum(phiZ3, idx3(2, 2, 1)) - phiZ3Far
  const z3PotRelAnisotropyR3 = Math.abs(z3On - z3Off) / (0.5 * (Math.abs(z3On) + Math.abs(z3Off)))
  const d4IsotropyGainOverZ3 = z3PotRelAnisotropyR3 / d4PotRelAnisotropyR3

  const n3 = l * l * l
  const vD43d = new Float64Array(n3)
  const vZ33d = new Float64Array(n3)
  for (let i = 0; i < n3; i++) {
    vD43d[i] = -eAtom * (atNum(phiD4, i) - phiD4Far)
    vZ33d[i] = -eAtom * (atNum(phiZ3, i) - phiZ3Far)
  }

  const d4A1g = solveAtomIrrep(l, d4Kind, tLat, vD43d, 'A1g', 2)
  const d4T1u = solveAtomIrrep(l, d4Kind, tLat, vD43d, 'T1u', 1)
  const z3A1g = solveAtomIrrep(l, 'z3', tLat, vZ33d, 'A1g', 2)
  const z3T1u = solveAtomIrrep(l, 'z3', tLat, vZ33d, 'T1u', 1)
  const hMaxFullLatticeResidual = Math.max(
    d4A1g.maxResidual,
    d4T1u.maxResidual,
    z3A1g.maxResidual,
    z3T1u.maxResidual,
  )

  const lGreen = smoke ? 20 : 24
  const { phi: phiG } = solve3dLatticeGaussPoisson(lGreen, 'd4', 1.0, false)
  const gHalf = lGreen >> 1
  const phiGFar = atNum(phiG, (gHalf * lGreen + gHalf) * lGreen + gHalf)
  const gMol = u1CouplingActive ? 16.0 : 0.0
  const vD4Slice = new Float64Array(lGreen)
  for (let r = 0; r < lGreen; r++) {
    const rr = Math.min(r, lGreen - r)
    vD4Slice[r] = gMol * (atNum(phiG, rr * lGreen * lGreen) - phiGFar)
  }

  const includeEe = opts.disableEeRepulsion !== true
  const removePauli = opts.removePauliAntisymmetry === true

  const mHe = smoke ? 10 : 12
  const xNuc = mHe >> 1
  const h1H = build1BodyMatrix(mHe, tLat, vD4Slice, [[xNuc, 1.0]])
  const h1dSliceE1s = atNum(symmetricEigen(h1H, mHe).values, 0)

  const h1He = build1BodyMatrix(mHe, tLat, vD4Slice, [[xNuc, 2.0]])
  const hePlusE1s = atNum(symmetricEigen(h1He, mHe).values, 0)

  const heFock = solveTwoElectronFock(mHe, h1He, vD4Slice, 0.0, includeEe, removePauli)
  const heNoEeEnergy = 2.0 * hePlusE1s
  const heCoulombRepulsionShift = heFock.eSing - heNoEeEnergy
  const hePauliSingletTripletSplit = heFock.eTrip - heFock.eSing
  const heFirstIonizationEnergy = hePlusE1s - heFock.eSing
  const hSliceIonizationEnergy = -h1dSliceE1s

  const mMol = 14
  const rMax = 6
  const curve: MolecularCurvePoint[] = []
  for (let r = 0; r <= rMax; r++) {
    const xa = Math.floor((mMol - 1 - r) / 2)
    const xb = xa + r
    const vNn = opts.zeroNuclearRepulsion === true ? 0.0 : atNum(vD4Slice, r)
    const h1Mol = build1BodyMatrix(mMol, tLat, vD4Slice, [
      [xa, 1.0],
      [xb, 1.0],
    ])
    const evH2p = symmetricEigen(h1Mol, mMol).values
    const eH2PlusBonding = atNum(evH2p, 0) + vNn
    const eH2PlusAntibonding = atNum(evH2p, 1) + vNn
    const h2Fock = solveTwoElectronFock(mMol, h1Mol, vD4Slice, vNn, includeEe, removePauli)

    curve.push({
      r,
      eH2PlusBonding,
      eH2PlusAntibonding,
      eH2Singlet: h2Fock.eSing,
      eH2Triplet: h2Fock.eTrip,
      h2SingletDoubleOcc: h2Fock.singDoubleOcc,
      h2TripletDoubleOcc: h2Fock.tripDoubleOcc,
    })
  }

  let h2pEqIdx = 0
  let h2EqIdx = 0
  for (let i = 1; i < curve.length; i++) {
    if (at(curve, i).eH2PlusBonding < at(curve, h2pEqIdx).eH2PlusBonding) h2pEqIdx = i
    if (at(curve, i).eH2Singlet < at(curve, h2EqIdx).eH2Singlet) h2EqIdx = i
  }

  const dissoc = at(curve, rMax)
  const h2pEq = at(curve, h2pEqIdx)
  const h2Eq = at(curve, h2EqIdx)

  let minTripExcess = Number.POSITIVE_INFINITY
  for (let i = 0; i < rMax; i++) {
    minTripExcess = Math.min(minTripExcess, at(curve, i).eH2Triplet - dissoc.eH2Triplet)
  }

  return {
    unitsConvention: 'dimensionless_lattice_units',
    hydrogenSolverGeometry: '3d_d4_periodic_lattice',
    heliumAndMoleculeSolverGeometry: '1d_axial_slice_tight_binding_in_3d_d4_gauss_potential',
    handoffAlphaEm84: p2.alphaEmIrBohr,
    handoffCAnisoD484: p2.cAnisoD484,
    eAtomLatticeUnits: eAtom,
    gMolLatticeUnits: gMol,
    latticeSide: l,
    d4GaussResidual,
    z3GaussResidual,
    d4PotRelAnisotropyR3,
    z3PotRelAnisotropyR3,
    d4IsotropyGainOverZ3,
    hD4E1s: at(d4A1g.energies, 0),
    hD4E2s: at(d4A1g.energies, 1),
    hD4E2p: at(d4T1u.energies, 0),
    hZ3E1s: at(z3A1g.energies, 0),
    hZ3E2s: at(z3A1g.energies, 1),
    hZ3E2p: at(z3T1u.energies, 0),
    hMaxFullLatticeResidual,
    greenLatticeSide: lGreen,
    heChainSites: mHe,
    h1dSliceE1s,
    hePlusE1s,
    heSinglet1s2Energy: heFock.eSing,
    heTriplet1s2sEnergy: heFock.eTrip,
    heNoEeEnergy,
    heCoulombRepulsionShift,
    hePauliSingletTripletSplit,
    heFirstIonizationEnergy,
    hSliceIonizationEnergy,
    heSingletDoubleOcc: heFock.singDoubleOcc,
    heTripletDoubleOcc: heFock.tripDoubleOcc,
    molChainSites: mMol,
    h2PlusREq: h2pEq.r,
    h2PlusEEq: h2pEq.eH2PlusBonding,
    h2PlusEDissoc: dissoc.eH2PlusBonding,
    h2PlusDissociationEnergy: dissoc.eH2PlusBonding - h2pEq.eH2PlusBonding,
    h2PlusInnerWallBarrier: at(curve, 0).eH2PlusBonding - h2pEq.eH2PlusBonding,
    h2PlusAntibondGapEq: h2pEq.eH2PlusAntibonding - h2pEq.eH2PlusBonding,
    h2REq: h2Eq.r,
    h2SingletEEq: h2Eq.eH2Singlet,
    h2SingletEDissoc: dissoc.eH2Singlet,
    h2SingletDissociationEnergy: dissoc.eH2Singlet - h2Eq.eH2Singlet,
    h2SingletInnerWallBarrier: at(curve, 0).eH2Singlet - h2Eq.eH2Singlet,
    h2TripletEEq: h2Eq.eH2Triplet,
    h2TripletEDissoc: dissoc.eH2Triplet,
    h2TripletIsUnbound: minTripExcess > 0.0,
    h2TripletMinAboveDissoc: minTripExcess,
    h2SingletTripletSplitEq: h2Eq.eH2Triplet - h2Eq.eH2Singlet,
    curve,
  }
}

export interface RenormalizedUStarPipelineResult {
  readonly part1: Part1Result
  readonly part2: Part2Result
  readonly part3: Part3Result
}

export function runRenormalizedUStarTtnPipeline(smoke = false): RenormalizedUStarPipelineResult {
  const part1 = runPart1ExactTtnDecimation()
  const part2 = runPart284StepRgFlow(part1)
  const part3 = runPart3MultiscaleAtomsAndMolecules(part2, { smoke })
  return { part1, part2, part3 }
}
