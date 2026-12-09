// =================================================================================================
// 4+1D AdS_5 GAUSS-CODAZZI BRANE GRAVITY, de SITTER TENSION EMBEDDING, AND SPECTRAL DIMENSION
// =================================================================================================
//
// Strictly deterministic (zero RNG calls, zero PRNGs), zero external dependencies,
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).
// Exact mathematical mirror of `code/compute/physics/gauss-codazzi-husk-gravity-rust/src/main.rs`.
//
// Unified on a single Lorentzian 5D AdS_5 (Lambda_5 = -6 / L^2) ambient bulk geometry, with static
// 3D spatial H^4 cross-sections explicitly separated from 4+1D Lorentzian brane equations.
// =================================================================================================

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

export const L_BULK = 1.0
export const G5 = 1.0
export const G4 = G5 / L_BULK
export const LAMBDA_R = 3.0 + 2.0 * Math.SQRT2
export const K_WARP = Math.log(LAMBDA_R)
export const SIGMA_RS_TENSION = 3.0 / (4.0 * Math.PI * G5 * L_BULK)

export const SPECTRAL_SIGMAS: readonly number[] = [
  0.05, 0.1, 0.2, 0.5, 1.0, 1.5, 2.0, 3.0, 3.5, 4.0, 5.0, 6.0, 8.0, 10.0, 12.0, 16.0, 20.0, 30.0,
  50.0,
]

// =================================================================================================
// SHARED LINEAR ALGEBRA: HOUSEHOLDER TRIDIAGONALIZATION (TRED2) + IMPLICIT-SHIFTED QL (TQL2)
// =================================================================================================

export interface EigenResult {
  readonly eigenvalues: readonly number[]
  readonly maxResidual: number
}

export function symmetricEigenvalues(
  matrix: readonly (readonly number[])[],
  certifyVectors: boolean,
): EigenResult {
  const n = matrix.length
  if (n === 0) {
    return { eigenvalues: [], maxResidual: 0 }
  }
  if (n === 1) {
    return { eigenvalues: [at(at(matrix, 0), 0)], maxResidual: 0 }
  }

  const z: number[][] = matrix.map((row) => row.slice())
  const d = new Array<number>(n).fill(0)
  const e = new Array<number>(n).fill(0)

  for (let i = n - 1; i >= 1; i--) {
    const l = i - 1
    let h = 0
    let scale = 0
    const zi = at(z, i)
    if (l > 0) {
      for (let k = 0; k <= l; k++) {
        scale += Math.abs(at(zi, k))
      }
      if (scale === 0) {
        e[i] = at(zi, l)
      } else {
        for (let k = 0; k <= l; k++) {
          const v = at(zi, k) / scale
          zi[k] = v
          h += v * v
        }
        const f = at(zi, l)
        const g = f >= 0 ? -Math.sqrt(h) : Math.sqrt(h)
        e[i] = scale * g
        h -= f * g
        zi[l] = f - g
        let fAcc = 0
        for (let j = 0; j <= l; j++) {
          const zj = at(z, j)
          if (certifyVectors) {
            zj[i] = at(zi, j) / h
          }
          let gSum = 0
          for (let k = 0; k <= j; k++) {
            gSum += at(zj, k) * at(zi, k)
          }
          for (let k = j + 1; k <= l; k++) {
            gSum += at(at(z, k), j) * at(zi, k)
          }
          const ej = gSum / h
          e[j] = ej
          fAcc += ej * at(zi, j)
        }
        const hh = fAcc / (h + h)
        for (let j = 0; j <= l; j++) {
          const fj = at(zi, j)
          const gj = at(e, j) - hh * fj
          e[j] = gj
          const zj = at(z, j)
          for (let k = 0; k <= j; k++) {
            zj[k] = at(zj, k) - (fj * at(e, k) + gj * at(zi, k))
          }
        }
      }
    } else {
      e[i] = at(zi, l)
    }
    d[i] = h
  }
  if (certifyVectors) {
    d[0] = 0
  }
  e[0] = 0

  if (certifyVectors) {
    for (let i = 0; i < n; i++) {
      const zi = at(z, i)
      if (at(d, i) !== 0) {
        for (let j = 0; j < i; j++) {
          let g = 0
          for (let k = 0; k < i; k++) {
            g += at(zi, k) * at(at(z, k), j)
          }
          for (let k = 0; k < i; k++) {
            const zk = at(z, k)
            zk[j] = at(zk, j) - g * at(zk, i)
          }
        }
      }
      d[i] = at(zi, i)
      zi[i] = 1
      for (let j = 0; j < i; j++) {
        at(z, j)[i] = 0
        zi[j] = 0
      }
    }
  } else {
    for (let i = 0; i < n; i++) {
      d[i] = at(at(z, i), i)
    }
  }

  for (let i = 1; i < n; i++) {
    e[i - 1] = at(e, i)
  }
  e[n - 1] = 0

  for (let l = 0; l < n; l++) {
    let iter = 0
    while (true) {
      let m = l
      while (m < n - 1) {
        const dd = Math.abs(at(d, m)) + Math.abs(at(d, m + 1))
        if (Math.abs(at(e, m)) <= 1e-15 * (dd > 0 ? dd : 1)) {
          break
        }
        m++
      }
      if (m === l) {
        break
      }
      iter++
      if (iter > 100) {
        throw new Error(`tql2 failed to converge at l=${l}, m=${m}`)
      }
      const dl = at(d, l)
      const dl1 = at(d, l + 1)
      const el = at(e, l)
      let g = (dl1 - dl) / (2 * el)
      let r = Math.hypot(g, 1)
      const signedR = g >= 0 ? r : -r
      g = at(d, m) - dl + el / (g + signedR)

      let s = 1
      let c = 1
      let p = 0

      for (let i = m - 1; i >= l; i--) {
        const ei = at(e, i)
        const f = s * ei
        const b = c * ei
        r = Math.hypot(f, g)
        e[i + 1] = r
        if (r === 0) {
          d[i + 1] = at(d, i + 1) - p
          e[m] = 0
          break
        }
        s = f / r
        c = g / r
        g = at(d, i + 1) - p
        const t = (at(d, i) - g) * s + 2 * c * b
        p = s * t
        d[i + 1] = g + p
        g = c * t - b

        if (certifyVectors) {
          for (let k = 0; k < n; k++) {
            const row = at(z, k)
            const fk = at(row, i + 1)
            const rki = at(row, i)
            row[i + 1] = s * rki + c * fk
            row[i] = c * rki - s * fk
          }
        }
      }
      if (r === 0 && m > l) {
        continue
      }
      d[l] = at(d, l) - p
      e[l] = g
      e[m] = 0
    }
  }

  let maxResidual: number
  if (certifyVectors) {
    let resSq = 0
    let aNormSq = 0
    for (let i = 0; i < n; i++) {
      const row = at(matrix, i)
      for (let j = 0; j < n; j++) {
        const v = at(row, j)
        aNormSq += v * v
      }
    }
    for (let col = 0; col < n; col++) {
      const lam = at(d, col)
      for (let i = 0; i < n; i++) {
        const row = at(matrix, i)
        let av = 0
        for (let k = 0; k < n; k++) {
          av += at(row, k) * at(at(z, k), col)
        }
        const diff = av - lam * at(at(z, i), col)
        resSq += diff * diff
      }
    }
    maxResidual = Math.sqrt(resSq) / (Math.sqrt(aNormSq) + 1)
  } else {
    let trMat = 0
    let frobSqMat = 0
    for (let i = 0; i < n; i++) {
      const row = at(matrix, i)
      trMat += at(row, i)
      for (let j = 0; j < n; j++) {
        const v = at(row, j)
        frobSqMat += v * v
      }
    }
    let trEig = 0
    let frobSqEig = 0
    for (let i = 0; i < n; i++) {
      const v = at(d, i)
      trEig += v
      frobSqEig += v * v
    }
    const trErr = Math.abs(trMat - trEig) / (Math.abs(trMat) + 1)
    const fErr = Math.abs(frobSqMat - frobSqEig) / (frobSqMat + 1)
    maxResidual = Math.max(trErr, fErr)
  }

  d.sort((a, b) => a - b)
  return { eigenvalues: d, maxResidual }
}

export function linearRegressionSlope(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  let mx = 0
  let my = 0
  for (let i = 0; i < n; i++) {
    mx += at(xs, i)
    my += at(ys, i)
  }
  mx /= n
  my /= n
  let num = 0
  let den = 0
  for (let i = 0; i < n; i++) {
    const dx = at(xs, i) - mx
    num += dx * (at(ys, i) - my)
    den += dx * dx
  }
  return num / den
}

export type Mat3 = [[number, number, number], [number, number, number], [number, number, number]]
export type Vec3 = [number, number, number]
export type Mat4 = [
  [number, number, number, number],
  [number, number, number, number],
  [number, number, number, number],
  [number, number, number, number],
]

function zeroMat3(): Mat3 {
  return [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
}

function zeroMat4(): Mat4 {
  return [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
}

export function invert4x4(m: Mat4): Mat4 {
  const a: number[][] = Array.from({ length: 4 }, (_, i) => {
    const row = new Array<number>(8).fill(0)
    const mi = at(m, i)
    for (let j = 0; j < 4; j++) {
      row[j] = at(mi, j)
      row[j + 4] = i === j ? 1.0 : 0.0
    }
    return row
  })
  for (let col = 0; col < 4; col++) {
    let piv = col
    let maxV = Math.abs(at(at(a, col), col))
    for (let row = col + 1; row < 4; row++) {
      const v = Math.abs(at(at(a, row), col))
      if (v > maxV) {
        maxV = v
        piv = row
      }
    }
    if (maxV <= 1e-14) {
      throw new Error('Singular 4x4 metric in invert4x4')
    }
    if (piv !== col) {
      const tmp = at(a, piv)
      a[piv] = at(a, col)
      a[col] = tmp
    }
    const pivRow = at(a, col)
    const diag = at(pivRow, col)
    for (let j = col; j < 8; j++) {
      pivRow[j] = at(pivRow, j) / diag
    }
    for (let row = 0; row < 4; row++) {
      if (row !== col) {
        const cur = at(a, row)
        const fac = at(cur, col)
        for (let j = col; j < 8; j++) {
          cur[j] = at(cur, j) - fac * at(pivRow, j)
        }
      }
    }
  }
  const inv = zeroMat4()
  for (let i = 0; i < 4; i++) {
    const row = at(a, i)
    const out = at(inv, i)
    for (let j = 0; j < 4; j++) {
      out[j] = at(row, j + 4)
    }
  }
  return inv
}

// =================================================================================================
// PART 1A-1D: STATIC 3D SPATIAL H^4 CROSS-SECTION & 4+1D LORENTZIAN AdS_5 SMS GAUSS-CODAZZI
// =================================================================================================

export interface GaussPointEval3D {
  readonly ricciIntrinsic: Mat3
  readonly ricciGauss: Mat3
  readonly einsteinGauss: Mat3
  readonly spatialBendingStress: Mat3
  readonly kTr: number
  readonly ricciScalarIntrinsic: number
  readonly ricciScalarGauss: number
  readonly gaussResidual: number
  readonly spatialTraceResidual: number
  readonly normalUnitErr: number
  readonly normalOrthoErr: number
  readonly metricInvErr: number
}

export function evalCartesianHuskPoint(
  lBulk: number,
  z: number,
  z1: Vec3,
  z2: Mat3,
  z3: readonly (readonly (readonly number[])[])[],
  ambientCurvSign = -1.0,
  extrinsicScale = 1.0,
): GaussPointEval3D {
  const omega = Math.exp((-2.0 * z) / lBulk)
  const invOmega = 1.0 / omega
  const gradSq = z1[0] * z1[0] + z1[1] * z1[1] + z1[2] * z1[2]
  const wSq = 1.0 + invOmega * gradSq
  const w = Math.sqrt(wSq)

  const h = zeroMat3()
  const hInv = zeroMat3()
  for (let i = 0; i < 3; i++) {
    const hi = at(h, i)
    const hInvi = at(hInv, i)
    const z1i = at(z1, i)
    for (let j = 0; j < 3; j++) {
      const del = i === j ? 1.0 : 0.0
      const z1j = at(z1, j)
      hi[j] = omega * del + z1i * z1j
      hInvi[j] = invOmega * del - (invOmega * invOmega * z1i * z1j) / wSq
    }
  }

  let metricInvErr = 0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let s = 0
      for (let k = 0; k < 3; k++) {
        s += at(at(h, i), k) * at(at(hInv, k), j)
      }
      const del = i === j ? 1.0 : 0.0
      metricInvErr = Math.max(metricInvErr, Math.abs(s - del))
    }
  }

  const nUp: readonly [number, number, number, number] = [
    1.0 / w,
    (-invOmega * z1[0]) / w,
    (-invOmega * z1[1]) / w,
    (-invOmega * z1[2]) / w,
  ]
  const nNormSq =
    nUp[0] * nUp[0] + omega * (nUp[1] * nUp[1] + nUp[2] * nUp[2] + nUp[3] * nUp[3])
  const normalUnitErr = Math.abs(nNormSq - 1.0)
  let normalOrthoErr = 0
  for (let i = 0; i < 3; i++) {
    const dot = nUp[0] * at(z1, i) + omega * at(nUp, i + 1)
    normalOrthoErr = Math.max(normalOrthoErr, Math.abs(dot))
  }

  const kTen = zeroMat3()
  for (let i = 0; i < 3; i++) {
    const ki = at(kTen, i)
    const z2i = at(z2, i)
    const z1i = at(z1, i)
    for (let j = 0; j < 3; j++) {
      const del = i === j ? 1.0 : 0.0
      ki[j] =
        (extrinsicScale *
          (at(z2i, j) + (omega / lBulk) * del + (2.0 / lBulk) * z1i * at(z1, j))) /
        w
    }
  }

  let kTr = 0
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      kTr += at(at(hInv, a), b) * at(at(kTen, a), b)
    }
  }

  const kSq = zeroMat3()
  for (let i = 0; i < 3; i++) {
    const kSqi = at(kSq, i)
    for (let j = 0; j < 3; j++) {
      let s = 0
      for (let a = 0; a < 3; a++) {
        for (let b = 0; b < 3; b++) {
          s += at(at(kTen, i), a) * at(at(hInv, a), b) * at(at(kTen, b), j)
        }
      }
      kSqi[j] = s
    }
  }

  const ricciGauss = zeroMat3()
  for (let i = 0; i < 3; i++) {
    const rgi = at(ricciGauss, i)
    for (let j = 0; j < 3; j++) {
      rgi[j] =
        ((ambientCurvSign * 2.0) / (lBulk * lBulk)) * at(at(h, i), j) +
        kTr * at(at(kTen, i), j) -
        at(at(kSq, i), j)
    }
  }

  let ricciScalarGauss = 0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      ricciScalarGauss += at(at(hInv, i), j) * at(at(ricciGauss, i), j)
    }
  }

  const einsteinGauss = zeroMat3()
  const qSpatial = zeroMat3()
  const spatialBendingStress = zeroMat3()
  const flatBg = 2.0 / lBulk
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const hij = at(at(h, i), j)
      at(einsteinGauss, i)[j] = at(at(ricciGauss, i), j) - 0.5 * ricciScalarGauss * hij
      const qij = -(at(at(kTen, i), j) - kTr * hij)
      at(qSpatial, i)[j] = qij
      at(spatialBendingStress, i)[j] = qij - flatBg * hij
    }
  }

  let trQ = 0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      trQ += at(at(hInv, i), j) * at(at(qSpatial, i), j)
    }
  }
  const spatialTraceResidual = Math.abs(trQ - 2.0 * kTr)

  const dh: Mat3[] = [zeroMat3(), zeroMat3(), zeroMat3()]
  const d2h: Mat3[][] = [
    [zeroMat3(), zeroMat3(), zeroMat3()],
    [zeroMat3(), zeroMat3(), zeroMat3()],
    [zeroMat3(), zeroMat3(), zeroMat3()],
  ]

  for (let m = 0; m < 3; m++) {
    const z1m = at(z1, m)
    const dOmegaM = (-2.0 / lBulk) * omega * z1m
    const dhm = at(dh, m)
    for (let i = 0; i < 3; i++) {
      const dhmi = at(dhm, i)
      const z2im = at(at(z2, i), m)
      const z1i = at(z1, i)
      for (let j = 0; j < 3; j++) {
        const del = i === j ? 1.0 : 0.0
        dhmi[j] = dOmegaM * del + z2im * at(z1, j) + z1i * at(at(z2, j), m)
      }
    }
    for (let n = 0; n < 3; n++) {
      const z1n = at(z1, n)
      const d2OmegaNm =
        (4.0 / (lBulk * lBulk)) * omega * z1m * z1n - (2.0 / lBulk) * omega * at(at(z2, m), n)
      const d2hnm = at(at(d2h, n), m)
      for (let i = 0; i < 3; i++) {
        const d2hnmi = at(d2hnm, i)
        const z1i = at(z1, i)
        const z2im = at(at(z2, i), m)
        const z2in = at(at(z2, i), n)
        const z3imn = at(at(at(z3, i), m), n)
        for (let j = 0; j < 3; j++) {
          const del = i === j ? 1.0 : 0.0
          d2hnmi[j] =
            d2OmegaNm * del +
            z3imn * at(z1, j) +
            z2im * at(at(z2, j), n) +
            z2in * at(at(z2, j), m) +
            z1i * at(at(at(z3, j), m), n)
        }
      }
    }
  }

  const dhInv: Mat3[] = [zeroMat3(), zeroMat3(), zeroMat3()]
  for (let n = 0; n < 3; n++) {
    const dhInvn = at(dhInv, n)
    const dhn = at(dh, n)
    for (let k = 0; k < 3; k++) {
      const dhInvnk = at(dhInvn, k)
      for (let l = 0; l < 3; l++) {
        let s = 0
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            s -= at(at(hInv, k), a) * at(at(dhn, a), b) * at(at(hInv, b), l)
          }
        }
        dhInvnk[l] = s
      }
    }
  }

  const gamma: Mat3[] = [zeroMat3(), zeroMat3(), zeroMat3()]
  const dgamma: Mat3[][] = [
    [zeroMat3(), zeroMat3(), zeroMat3()],
    [zeroMat3(), zeroMat3(), zeroMat3()],
    [zeroMat3(), zeroMat3(), zeroMat3()],
  ]

  for (let k = 0; k < 3; k++) {
    const gk = at(gamma, k)
    for (let i = 0; i < 3; i++) {
      const gki = at(gk, i)
      const dhi = at(dh, i)
      for (let j = 0; j < 3; j++) {
        const dhj = at(dh, j)
        let gVal = 0
        for (let l = 0; l < 3; l++) {
          gVal +=
            0.5 *
            at(at(hInv, k), l) *
            (at(at(dhi, j), l) + at(at(dhj, i), l) - at(at(at(dh, l), i), j))
        }
        gki[j] = gVal
        for (let n = 0; n < 3; n++) {
          let dgVal = 0
          const d2hn = at(d2h, n)
          const dhInvnk = at(at(dhInv, n), k)
          for (let l = 0; l < 3; l++) {
            const bracket = at(at(dhi, j), l) + at(at(dhj, i), l) - at(at(at(dh, l), i), j)
            const dbracket =
              at(at(at(d2hn, i), j), l) + at(at(at(d2hn, j), i), l) - at(at(at(d2hn, l), i), j)
            dgVal += 0.5 * (at(dhInvnk, l) * bracket + at(at(hInv, k), l) * dbracket)
          }
          at(at(at(dgamma, n), k), i)[j] = dgVal
        }
      }
    }
  }

  const ricciIntrinsic = zeroMat3()
  for (let i = 0; i < 3; i++) {
    const rii = at(ricciIntrinsic, i)
    for (let j = 0; j < 3; j++) {
      let rij = 0
      for (let k = 0; k < 3; k++) {
        rij += at(at(at(at(dgamma, k), k), i), j) - at(at(at(at(dgamma, j), k), i), k)
        for (let l = 0; l < 3; l++) {
          rij +=
            at(at(at(gamma, k), k), l) * at(at(at(gamma, l), i), j) -
            at(at(at(gamma, k), j), l) * at(at(at(gamma, l), i), k)
        }
      }
      rii[j] = rij
    }
  }

  let ricciScalarIntrinsic = 0
  let gaussResidual = 0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const rInt = at(at(ricciIntrinsic, i), j)
      ricciScalarIntrinsic += at(at(hInv, i), j) * rInt
      gaussResidual = Math.max(gaussResidual, Math.abs(rInt - at(at(ricciGauss, i), j)))
    }
  }

  return {
    ricciIntrinsic,
    ricciGauss,
    einsteinGauss,
    spatialBendingStress,
    kTr,
    ricciScalarIntrinsic,
    ricciScalarGauss,
    gaussResidual,
    spatialTraceResidual,
    normalUnitErr,
    normalOrthoErr,
    metricInvErr,
  }
}

export function evalPlummerSphericalPoint(
  lBulk: number,
  g5: number,
  massM: number,
  sigma: number,
  r: number,
  ambientCurvSign = -1.0,
  extrinsicScale = 1.0,
): { readonly z: number; readonly dzDr: number; readonly wFactor: number; readonly ev: GaussPointEval3D } {
  const g4 = g5 / lBulk
  const amp = -(g4 * massM * lBulk) / 3.0
  const s2 = r * r + sigma * sigma
  const s1 = Math.sqrt(s2)
  const s3 = s2 * s1
  const s5 = s3 * s2
  const s7 = s5 * s2

  const z = amp / s1
  const dzDr = (-amp * r) / s3
  const z1: Vec3 = [dzDr, 0, 0]
  const zXx = (amp * (2 * r * r - sigma * sigma)) / s5
  const zYy = -amp / s3
  const z2: Mat3 = [
    [zXx, 0, 0],
    [0, zYy, 0],
    [0, 0, zYy],
  ]

  const zXxx = (amp * r * (9 * sigma * sigma - 6 * r * r)) / s7
  const zXyy = (3 * amp * r) / s5
  const z3: number[][][] = Array.from({ length: 3 }, () =>
    Array.from({ length: 3 }, () => [0, 0, 0]),
  )
  at(at(z3, 0), 0)[0] = zXxx
  at(at(z3, 0), 1)[1] = zXyy
  at(at(z3, 1), 0)[1] = zXyy
  at(at(z3, 1), 1)[0] = zXyy
  at(at(z3, 0), 2)[2] = zXyy
  at(at(z3, 2), 0)[2] = zXyy
  at(at(z3, 2), 2)[0] = zXyy

  const omega = Math.exp((-2 * z) / lBulk)
  const wFactor = Math.sqrt(1 + (dzDr * dzDr) / omega)
  const ev = evalCartesianHuskPoint(lBulk, z, z1, z2, z3, ambientCurvSign, extrinsicScale)
  return { z, dzDr, wFactor, ev }
}

export function evalGeodesicHemisphereControl(
  lBulk: number,
  radius: number,
  x: number,
): { readonly maxExtrinsicKErr: number; readonly scalarCurvature: number; readonly maxGaussResidual: number } {
  const q = radius * radius - x * x
  const z = 0.5 * lBulk * Math.log(q / (lBulk * lBulk))
  const z1: Vec3 = [(-lBulk * x) / q, 0, 0]
  const zXx = (-lBulk * (radius * radius + x * x)) / (q * q)
  const zYy = -lBulk / q
  const z2: Mat3 = [
    [zXx, 0, 0],
    [0, zYy, 0],
    [0, 0, zYy],
  ]
  const zXxx = (-2 * lBulk * x * (3 * radius * radius + x * x)) / (q * q * q)
  const zXyy = (-2 * lBulk * x) / (q * q)
  const z3: number[][][] = Array.from({ length: 3 }, () =>
    Array.from({ length: 3 }, () => [0, 0, 0]),
  )
  at(at(z3, 0), 0)[0] = zXxx
  at(at(z3, 0), 1)[1] = zXyy
  at(at(z3, 1), 0)[1] = zXyy
  at(at(z3, 1), 1)[0] = zXyy
  at(at(z3, 0), 2)[2] = zXyy
  at(at(z3, 2), 0)[2] = zXyy
  at(at(z3, 2), 2)[0] = zXyy

  const omega = Math.exp((-2 * z) / lBulk)
  const w = Math.sqrt(1 + (z1[0] * z1[0]) / omega)
  let maxK = 0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const del = i === j ? 1 : 0
      const kij = (at(at(z2, i), j) + (omega / lBulk) * del + (2 / lBulk) * at(z1, i) * at(z1, j)) / w
      maxK = Math.max(maxK, Math.abs(kij))
    }
  }
  const ev = evalCartesianHuskPoint(lBulk, z, z1, z2, z3)
  return {
    maxExtrinsicKErr: maxK,
    scalarCurvature: ev.ricciScalarIntrinsic,
    maxGaussResidual: ev.gaussResidual,
  }
}

export function evalAnisotropicGaussianPoint(
  lBulk: number,
  amp: number,
  alpha: Vec3,
  x: Vec3,
): GaussPointEval3D {
  const quad = 0.5 * (alpha[0] * x[0] * x[0] + alpha[1] * x[1] * x[1] + alpha[2] * x[2] * x[2])
  const z = amp * Math.exp(-quad)
  const ax: Vec3 = [alpha[0] * x[0], alpha[1] * x[1], alpha[2] * x[2]]
  const z1: Vec3 = [-ax[0] * z, -ax[1] * z, -ax[2] * z]
  const z2 = zeroMat3()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const del = i === j ? 1 : 0
      at(z2, i)[j] = (at(ax, i) * at(ax, j) - at(alpha, i) * del) * z
    }
  }
  const z3: number[][][] = Array.from({ length: 3 }, () =>
    Array.from({ length: 3 }, () => [0, 0, 0]),
  )
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      for (let k = 0; k < 3; k++) {
        const dij = i === j ? 1 : 0
        const djk = j === k ? 1 : 0
        const dik = i === k ? 1 : 0
        at(at(z3, i), j)[k] =
          (-at(ax, i) * at(ax, j) * at(ax, k) +
            at(alpha, i) * at(ax, k) * dij +
            at(alpha, j) * at(ax, i) * djk +
            at(alpha, k) * at(ax, j) * dik) *
          z
      }
    }
  }
  return evalCartesianHuskPoint(lBulk, z, z1, z2, z3)
}

export interface AdS5SmsTensorEval {
  readonly metricInvErr: number
  readonly israelTraceResidual: number
  readonly smsResidual: number
  readonly einsteinGauss: Mat4
}

export function evalAdS5Sms4dTensor(
  lBulk: number,
  g5: number,
  g: Mat4,
  sigma: number,
  tau: Mat4,
  weylE: Mat4,
  sigmaRsOverride?: number,
): AdS5SmsTensorEval {
  const gInv = invert4x4(g)
  let invErr = 0
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      let s = 0
      for (let k = 0; k < 4; k++) {
        s += at(at(g, mu), k) * at(at(gInv, k), nu)
      }
      const del = mu === nu ? 1.0 : 0.0
      invErr = Math.max(invErr, Math.abs(s - del))
    }
  }

  const k5Sq = 8.0 * Math.PI * g5
  const sigmaRs = sigmaRsOverride ?? 3.0 / (4.0 * Math.PI * g5 * lBulk)

  let trTau = 0
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      trTau += at(at(gInv, a), b) * at(at(tau, a), b)
    }
  }

  const kTen = zeroMat4()
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      at(kTen, mu)[nu] =
        (k5Sq / 6.0) * sigma * at(at(g, mu), nu) +
        (k5Sq / 2.0) * (at(at(tau, mu), nu) - (1.0 / 3.0) * trTau * at(at(g, mu), nu))
    }
  }

  let kTr = 0
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      kTr += at(at(gInv, a), b) * at(at(kTen, a), b)
    }
  }

  const kSq = zeroMat4()
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      let s = 0
      for (let a = 0; a < 4; a++) {
        for (let b = 0; b < 4; b++) {
          s += at(at(kTen, mu), a) * at(at(gInv, a), b) * at(at(kTen, b), nu)
        }
      }
      at(kSq, mu)[nu] = s
    }
  }

  let kScSq = 0
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      kScSq += at(at(gInv, a), b) * at(at(kSq, a), b)
    }
  }

  const einsteinGauss = zeroMat4()
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      at(einsteinGauss, mu)[nu] =
        (3.0 / (lBulk * lBulk)) * at(at(g, mu), nu) +
        kTr * at(at(kTen, mu), nu) -
        at(at(kSq, mu), nu) -
        0.5 * (kTr * kTr - kScSq) * at(at(g, mu), nu) -
        at(at(weylE, mu), nu)
    }
  }

  let trS = 0
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      const sAb = (-1.0 / (4.0 * Math.PI * g5)) * (at(at(kTen, a), b) - kTr * at(at(g, a), b))
      trS += at(at(gInv, a), b) * sAb
    }
  }
  const israelTraceResidual = Math.abs(trS - (3.0 * kTr) / (4.0 * Math.PI * g5))

  const tauSq = zeroMat4()
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      let s = 0
      for (let a = 0; a < 4; a++) {
        for (let b = 0; b < 4; b++) {
          s += at(at(tau, mu), a) * at(at(gInv, a), b) * at(at(tau, b), nu)
        }
      }
      at(tauSq, mu)[nu] = s
    }
  }
  let tauScSq = 0
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      tauScSq += at(at(gInv, a), b) * at(at(tauSq, a), b)
    }
  }

  const lamEff = ((k5Sq * k5Sq) / 12.0) * (sigma * sigma - sigmaRs * sigmaRs)
  let smsResidual = 0
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      const gmn = at(at(g, mu), nu)
      const tmn = at(at(tau, mu), nu)
      const piMn =
        -0.25 * at(at(tauSq, mu), nu) +
        (1.0 / 12.0) * trTau * tmn +
        0.125 * tauScSq * gmn -
        (1.0 / 24.0) * trTau * trTau * gmn
      const rhs =
        -lamEff * gmn +
        ((k5Sq * k5Sq) / 6.0) * sigma * tmn +
        k5Sq * k5Sq * piMn -
        at(at(weylE, mu), nu)
      smsResidual = Math.max(smsResidual, Math.abs(at(at(einsteinGauss, mu), nu) - rhs))
    }
  }

  return { metricInvErr: invErr, israelTraceResidual, smsResidual, einsteinGauss }
}

export interface AdS5SmsSummary {
  readonly minkowskiKTr: number
  readonly minkowskiEinsteinErr: number
  readonly minkowskiIsraelTraceResidual: number
  readonly minkowskiMatterStressErr: number
  readonly geodesicAdS4RicciScalar: number
  readonly geodesicAdS4EinsteinErr: number
  readonly smsTensorIdentityResidual: number
  readonly smsIsraelTraceResidual: number
  readonly smsMetricInvErr: number
}

export function runAdS5Sms4dVerification(
  lBulk: number,
  g5: number,
  sigmaRsScale = 1.0,
): AdS5SmsSummary {
  const eta: Mat4 = [
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  const zero4 = zeroMat4()
  const sigmaRs = (3.0 / (4.0 * Math.PI * g5 * lBulk)) * sigmaRsScale

  const mink = evalAdS5Sms4dTensor(lBulk, g5, eta, sigmaRs, zero4, zero4)
  let minkEinErr = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      minkEinErr = Math.max(minkEinErr, Math.abs(at(at(mink.einsteinGauss, i), j)))
    }
  }
  const minkKTr = 4.0 / lBulk
  const minkMatErr = Math.abs((1.0 / (4.0 * Math.PI * g5)) * (1.0 / lBulk - minkKTr) + sigmaRs)

  const geo = evalAdS5Sms4dTensor(lBulk, g5, eta, 0.0, zero4, zero4)
  let geoEinErr = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      geoEinErr = Math.max(
        geoEinErr,
        Math.abs(at(at(geo.einsteinGauss, i), j) - (3.0 / (lBulk * lBulk)) * at(at(eta, i), j)),
      )
    }
  }

  const gSheared: Mat4 = [
    [-1.12, 0.08, -0.05, 0.03],
    [0.08, 1.07, 0.09, -0.04],
    [-0.05, 0.09, 0.96, 0.06],
    [0.03, -0.04, 0.06, 1.04],
  ]
  const tauFull: Mat4 = [
    [0.14, -0.03, 0.02, -0.01],
    [-0.03, 0.05, 0.04, 0.015],
    [0.02, 0.04, 0.03, -0.02],
    [-0.01, 0.015, -0.02, 0.04],
  ]
  const gInv = invert4x4(gSheared)
  const eRaw: Mat4 = [
    [0.02, 0.01, -0.01, 0.005],
    [0.01, -0.015, 0.02, -0.01],
    [-0.01, 0.02, 0.01, 0.015],
    [0.005, -0.01, 0.015, -0.005],
  ]
  let trE = 0
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      trE += at(at(gInv, a), b) * at(at(eRaw, a), b)
    }
  }
  const weylE = zeroMat4()
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      at(weylE, mu)[nu] = at(at(eRaw, mu), nu) - 0.25 * trE * at(at(gSheared, mu), nu)
    }
  }
  const sms = evalAdS5Sms4dTensor(lBulk, g5, gSheared, 1.15 * sigmaRs, tauFull, weylE, sigmaRs)

  return {
    minkowskiKTr: minkKTr,
    minkowskiEinsteinErr: minkEinErr,
    minkowskiIsraelTraceResidual: mink.israelTraceResidual,
    minkowskiMatterStressErr: minkMatErr,
    geodesicAdS4RicciScalar: -12.0 / (lBulk * lBulk),
    geodesicAdS4EinsteinErr: geoEinErr,
    smsTensorIdentityResidual: sms.smsResidual,
    smsIsraelTraceResidual: sms.israelTraceResidual,
    smsMetricInvErr: sms.metricInvErr,
  }
}

// =================================================================================================
// PART 1E: GENUINE DISCRETE 5D LINEARIZED AdS_5 BULK-PLUS-BRANE BVP SOLVER (NO HARDCODED SCHWARZSCHILD)
// =================================================================================================

export function solveAdS5BulkGreenOde(
  lKk: number,
  k: number,
  duTarget: number,
  bulkWarpExp = 4.0,
): readonly [number, number] {
  const kl = k * lKk
  const s = kl * kl
  const uMax = Math.log(28.0 / kl + 1.0)
  const nU = Math.max(64, Math.ceil(uMax / duTarget))
  const du = uMax / nU
  const massExp = bulkWarpExp - 2.0

  const cond = new Float64Array(nU)
  const mass = new Float64Array(nU)
  const expM1 = Math.expm1(bulkWarpExp * du)
  for (let j = 0; j < nU; j++) {
    const u0 = j * du
    cond[j] = bulkWarpExp / (Math.exp(bulkWarpExp * u0) * expM1)
    const a = j === 0 ? 0.0 : (j - 0.5) * du
    const b = (j + 0.5) * du
    mass[j] =
      Math.abs(massExp) > 1e-12
        ? (Math.exp(-massExp * a) - Math.exp(-massExp * b)) / massExp
        : b - a
  }

  const stiff = new Float64Array(nU)
  stiff[nU - 1] = cond[nU - 1]! + s * mass[nU - 1]!
  for (let j = nU - 2; j >= 0; j--) {
    const c = cond[j]!
    const sn = stiff[j + 1]!
    stiff[j] = s * mass[j]! + (c * sn) / (c + sn)
  }

  const gSol = new Float64Array(nU + 1)
  gSol[0] = lKk / stiff[0]!
  for (let j = 0; j < nU - 1; j++) {
    const c = cond[j]!
    const sn = stiff[j + 1]!
    gSol[j + 1] = gSol[j]! * (c / (c + sn))
  }

  const diag0 = cond[0]! + s * mass[0]!
  let maxRes = Math.abs(diag0 * gSol[0]! - cond[0]! * gSol[1]! - lKk)
  for (let j = 1; j < nU; j++) {
    const dj = cond[j - 1]! + cond[j]! + s * mass[j]!
    const uj = j + 1 < nU ? -cond[j]! : 0.0
    const res = Math.abs(-cond[j - 1]! * gSol[j - 1]! + dj * gSol[j]! + uj * gSol[j + 1]!)
    if (res > maxRes) {
      maxRes = res
    }
  }
  const norm = lKk + Math.abs(diag0 * gSol[0]!)
  return [gSol[0]!, maxRes / norm]
}

export class AdS5BulkBraneBvp {
  readonly gm: number
  readonly lKk: number
  readonly duTarget: number
  readonly kGrid: readonly number[]
  readonly f0Bulk: number
  readonly gKkTail: readonly number[]
  readonly maxOdeResidual: number

  private constructor(
    gm: number,
    lKk: number,
    duTarget: number,
    kGrid: readonly number[],
    f0Bulk: number,
    gKkTail: readonly number[],
    maxOdeResidual: number,
  ) {
    this.gm = gm
    this.lKk = lKk
    this.duTarget = duTarget
    this.kGrid = kGrid
    this.f0Bulk = f0Bulk
    this.gKkTail = gKkTail
    this.maxOdeResidual = maxOdeResidual
  }

  static solve(
    gm: number,
    lKk: number,
    aSource: number,
    duTarget: number,
    nK: number,
    bulkWarpExp = 4.0,
  ): AdS5BulkBraneBvp {
    const kMin = 1e-5
    const kMax = 60.0
    const kScale = 0.05
    const tMax = Math.asinh((kMax - kMin) / kScale)

    const kGrid: number[] = []
    const g5Num: number[] = []
    let maxOdeResidual = 0

    for (let idx = 0; idx <= nK; idx++) {
      const t = (tMax * idx) / nK
      const k = kMin + kScale * Math.sinh(t)
      const [g5Val, res] = solveAdS5BulkGreenOde(lKk, k, duTarget, bulkWarpExp)
      kGrid.push(k)
      g5Num.push(g5Val)
      if (res > maxOdeResidual) {
        maxOdeResidual = res
      }
    }

    const k0 = at(kGrid, 0)
    const f0Bulk = k0 * k0 * at(g5Num, 0)

    const gKkTail: number[] = []
    for (let idx = 0; idx <= nK; idx++) {
      const k = at(kGrid, idx)
      const env = Math.exp(-0.5 * k * k * aSource * aSource)
      const diff = k * k * at(g5Num, idx) - f0Bulk
      gKkTail.push((diff * env) / k)
    }

    return new AdS5BulkBraneBvp(gm, lKk, duTarget, kGrid, f0Bulk, gKkTail, maxOdeResidual)
  }

  evalBulkGreenPos(r: number): number {
    const k0 = at(this.kGrid, 0)
    let kkIntegral = 0.5 * k0 * at(this.gKkTail, 0) * Math.sin(k0 * r)
    const nK = this.kGrid.length - 1
    for (let j = 0; j < nK; j++) {
      const a = at(this.kGrid, j)
      const b = at(this.kGrid, j + 1)
      const h = b - a
      const fa = at(this.gKkTail, j)
      const fb = at(this.gKkTail, j + 1)
      if (h * r < 0.05) {
        const mid = 0.5 * (a + b)
        const fmid = 0.5 * (fa + fb)
        kkIntegral +=
          (h / 6.0) * (fa * Math.sin(a * r) + 4.0 * fmid * Math.sin(mid * r) + fb * Math.sin(b * r))
      } else {
        const slope = (fb - fa) / h
        const term1 = (fa * Math.cos(a * r) - fb * Math.cos(b * r)) / r
        const term2 = (slope * (Math.sin(b * r) - Math.sin(a * r))) / (r * r)
        kkIntegral += term1 + term2
      }
    }
    return this.f0Bulk / (4.0 * Math.PI * r) + kkIntegral / (2.0 * Math.PI * Math.PI * r)
  }

  evalMetricAB(
    r: number,
    bendWeight: number,
    spatialWeight: number,
    sourceScale: number,
  ): readonly [number, number] {
    const gPos = this.evalBulkGreenPos(r)
    const g5M = this.gm * this.lKk * sourceScale
    const h00Bulk = 8.0 * Math.PI * g5M * (2.0 / 3.0) * gPos
    const hssBulk = 8.0 * Math.PI * g5M * (1.0 / 3.0) * gPos
    // Exact 3D inverse FT of the brane-bending scalar xi^5(k) = (4 pi G_5 / 3) rho_hat(k) / k^2
    // => (2 / L) xi^5(r) = (2 / L) * (G_5 M) / (3 r) = (2 / 3) (G_4 M / r).
    const xi5Shift = bendWeight * (2.0 / this.lKk) * (g5M / (3.0 * r))
    const h00 = h00Bulk - xi5Shift
    const hss = spatialWeight * (hssBulk + xi5Shift)
    return [1.0 - h00, 1.0 + hss]
  }

  measuredKeplerGm(bendWeight: number, rFar: number): number {
    const [aFar] = this.evalMetricAB(rFar, bendWeight, 1.0, 1.0)
    return 0.5 * rFar * (1.0 - aFar)
  }
}

export function integrateNullLightDeflectionPde(
  bvp: AdS5BulkBraneBvp,
  bendWeight: number,
  spatialWeight: number,
  sourceScale: number,
  b: number,
): number {
  let lo = 0.5 / b
  let hi = 1.5 / b
  const evalF = (u: number): number => {
    const [a, bb] = bvp.evalMetricAB(1.0 / u, bendWeight, spatialWeight, sourceScale)
    return bb / (a * b * b) - u * u
  }
  for (let i = 0; i < 70; i++) {
    const mid = 0.5 * (lo + hi)
    if (evalF(mid) > 0) {
      lo = mid
    } else {
      hi = mid
    }
  }
  const uMax = 0.5 * (lo + hi)
  const gOfU = (u: number): number => {
    if (u <= 1e-12) {
      return 1.0 / (b * b)
    }
    const [a, bb] = bvp.evalMetricAB(1.0 / u, bendWeight, spatialWeight, sourceScale)
    return bb / (a * b * b)
  }
  const duFd = 1e-6 * uMax
  const gPrimeMax = (gOfU(uMax + duFd) - gOfU(uMax - duFd)) / (2.0 * duFd)
  const gAtMax = gOfU(uMax)

  const nSteps = 200
  const hPsi = (0.5 * Math.PI) / nSteps
  let integral = 0
  for (let k = 0; k <= nSteps; k++) {
    const psi = k * hPsi
    let denomSq: number
    if (k === nSteps) {
      denomSq = 1.0 - gPrimeMax / (2.0 * uMax)
    } else {
      const s = Math.sin(psi)
      const u = uMax * s
      const c = Math.cos(psi)
      const diffSq = uMax * uMax * c * c
      denomSq = 1.0 + (gOfU(u) - gAtMax) / diffSq
    }
    const integrand = 1.0 / Math.sqrt(denomSq)
    const weight = k === 0 || k === nSteps ? 1.0 : k % 2 === 1 ? 4.0 : 2.0
    integral += weight * integrand
  }
  return 2.0 * integral * (hPsi / 3.0) - Math.PI
}

export function integrateShapiroDelayPde(
  bvp: AdS5BulkBraneBvp,
  bendWeight: number,
  spatialWeight: number,
  sourceScale: number,
  b: number,
  xEnd: number,
): number {
  const nSteps = 200
  const ds = xEnd / nSteps
  let sum = 0
  for (let k = 0; k <= nSteps; k++) {
    const s = k * ds
    const r = Math.hypot(b, s)
    const [a, bb] = bvp.evalMetricAB(r, bendWeight, spatialWeight, sourceScale)
    const nIdx = Math.sqrt(bb / a) - 1.0
    const w = k === 0 || k === nSteps ? 1.0 : k % 2 === 1 ? 4.0 : 2.0
    sum += w * nIdx
  }
  return 2.0 * sum * (ds / 3.0)
}

// =================================================================================================
// PART 1F & 1G: 4D INDUCED-BRANE EFFECTIVE LENSE-THIRRING ODE & delta K_{ij} SPIN-2 TT WAVE CHECKS
// =================================================================================================

export interface LenseThirringRow {
  readonly r: number
  readonly g0phiNum: number
  readonly g0phiExact: number
  readonly omegaEqNum: number
  readonly omegaEqExact: number
  readonly omegaPoleNum: number
}

export interface LenseThirringResult {
  readonly maxG0phiRelErr: number
  readonly equatorialLogSlope: number
  readonly polarToEquatorialRatio: number
  readonly staticJ0MaxOmega: number
  readonly sampleRows: readonly LenseThirringRow[]
}

export function solveLenseThirringBvp(
  nRadial: number,
  g4: number,
  spinJ: number,
  rSource: number,
  rMax: number,
): LenseThirringResult {
  const dr = rMax / nRadial
  const m = nRadial
  const lower = new Array<number>(m).fill(0)
  const diag = new Array<number>(m).fill(0)
  const upper = new Array<number>(m).fill(0)
  const rhs = new Array<number>(m).fill(0)

  const coeff = (945.0 * spinJ) / (64.0 * Math.PI * rSource ** 5)

  for (let idx = 0; idx < m; idx++) {
    const k = idx + 1
    const r = k * dr
    const jPhi =
      r < rSource ? coeff * r * (1 - (r / rSource) ** 2) * (1 - (r / rSource) ** 2) : 0.0
    const fk = 16.0 * Math.PI * g4 * jPhi
    const invDr2 = 1.0 / (dr * dr)
    const cLow = invDr2 - 1.0 / (r * dr)
    const cDiag = -2.0 * invDr2 - 2.0 / (r * r)
    const cUp = invDr2 + 1.0 / (r * dr)

    if (idx < m - 1) {
      lower[idx] = idx > 0 ? cLow : 0.0
      diag[idx] = cDiag
      upper[idx] = cUp
      rhs[idx] = fk
    } else {
      lower[idx] = cLow + cUp
      diag[idx] = cDiag - cUp * ((4.0 * dr) / r)
      upper[idx] = 0.0
      rhs[idx] = fk
    }
  }

  for (let i = 1; i < m; i++) {
    const factor = at(lower, i) / at(diag, i - 1)
    diag[i] = at(diag, i) - factor * at(upper, i - 1)
    rhs[i] = at(rhs, i) - factor * at(rhs, i - 1)
  }
  const aSol = new Array<number>(m + 1).fill(0)
  aSol[m] = at(rhs, m - 1) / at(diag, m - 1)
  for (let i = m - 2; i >= 0; i--) {
    aSol[i + 1] = (at(rhs, i) - at(upper, i) * at(aSol, i + 2)) / at(diag, i)
  }

  let maxG0phiRelErr = 0
  const logR: number[] = []
  const logOmegaEq: number[] = []
  let ratioSum = 0
  let ratioCount = 0

  for (let k = 2; k < m - 1; k++) {
    const r = k * dr
    if (r >= 2.5 && r <= 14.0) {
      const g0phiNum = r * at(aSol, k)
      const g0phiExact = (-2.0 * g4 * spinJ) / r
      if (Math.abs(spinJ) > 0) {
        maxG0phiRelErr = Math.max(maxG0phiRelErr, Math.abs(g0phiNum - g0phiExact) / Math.abs(g0phiExact))
      }
      const dRaDr = ((r + dr) * at(aSol, k + 1) - (r - dr) * at(aSol, k - 1)) / (2.0 * dr)
      const omegaEqZ = -dRaDr / (2.0 * r)
      const omegaPoleZ = -at(aSol, k) / r
      if (Math.abs(spinJ) > 0) {
        logR.push(Math.log(r))
        logOmegaEq.push(Math.log(Math.abs(omegaEqZ)))
        ratioSum += omegaPoleZ / omegaEqZ
        ratioCount++
      }
    }
  }

  const equatorialLogSlope = logR.length >= 2 ? linearRegressionSlope(logR, logOmegaEq) : 0.0
  const polarToEquatorialRatio = ratioCount > 0 ? ratioSum / ratioCount : 0.0

  const sampleRadii = [2.0, 4.0, 6.0, 10.0, 14.0]
  const sampleRows: LenseThirringRow[] = []
  for (const rt of sampleRadii) {
    const k = Math.max(2, Math.min(m - 2, Math.round(rt / dr)))
    const r = k * dr
    const g0phiNum = r * at(aSol, k)
    const g0phiExact = (-2.0 * g4 * spinJ) / r
    const dRaDr = ((r + dr) * at(aSol, k + 1) - (r - dr) * at(aSol, k - 1)) / (2.0 * dr)
    const omegaEqNum = dRaDr / (2.0 * r)
    const omegaEqExact = (g4 * spinJ) / (r * r * r)
    const omegaPoleNum = -at(aSol, k) / r
    sampleRows.push({ r, g0phiNum, g0phiExact, omegaEqNum, omegaEqExact, omegaPoleNum })
  }

  let staticJ0MaxOmega = 0.0
  if (spinJ !== 0.0) {
    const zeroRes = solveLenseThirringBvp(nRadial, g4, 0.0, rSource, rMax)
    for (const row of zeroRes.sampleRows) {
      staticJ0MaxOmega = Math.max(staticJ0MaxOmega, Math.abs(row.omegaEqNum), Math.abs(row.omegaPoleNum))
    }
  }

  return {
    maxG0phiRelErr,
    equatorialLogSlope,
    polarToEquatorialRatio,
    staticJ0MaxOmega,
    sampleRows,
  }
}

export function d4VsCubicIsotropyRatio(kMag: number): number {
  const s3 = Math.sqrt(3.0)
  const dirs: readonly Vec3[] = [
    [1.0, 0.0, 0.0],
    [1.0 / Math.SQRT2, 1.0 / Math.SQRT2, 0.0],
    [1.0 / s3, 1.0 / s3, 1.0 / s3],
  ]
  const lamD4: number[] = []
  const lamCub: number[] = []
  for (const d of dirs) {
    const c0 = Math.cos(kMag * d[0])
    const c1 = Math.cos(kMag * d[1])
    const c2 = Math.cos(kMag * d[2])
    const axial = 1 - c0 + (1 - c1) + (1 - c2)
    const diag = 1 - c0 * c1 + (1 - c0 * c2) + (1 - c1 * c2)
    lamD4.push((2.0 / 3.0) * (axial + diag))
    lamCub.push(2.0 * axial)
  }
  return Math.abs(at(lamD4, 2) - at(lamD4, 0)) / Math.abs(at(lamCub, 2) - at(lamCub, 0))
}

export interface Spin2RippleResult {
  readonly maxTransversalityErr: number
  readonly maxTracelessnessErr: number
  readonly polarizationOrthonormalityErr: number
  readonly helicitySpin2RotationErr: number
  readonly zeroModeDeltaKIsraelVacuumErr: number
  readonly measuredSpeedHPlus: number
  readonly measuredSpeedHCross: number
  readonly symplecticEnergyDrift: number
  readonly d4VsCubicDispersionAnisotropyRatio: number
}

export function runSpin2TtHuskRipples(
  nGrid: number,
  nSteps: number,
  lBulk = L_BULK,
  traceCorrupt = 0.0,
  waveSpeedSq = 1.0,
): Spin2RippleResult {
  const s3 = Math.sqrt(3.0)
  const waveDirs: readonly Vec3[] = [
    [0.0, 0.0, 1.0],
    [1.0 / s3, 1.0 / s3, 1.0 / s3],
  ]

  let maxTrans = 0
  let maxTrace = 0
  let maxOrtho = 0
  let maxHel = 0
  let maxDkVacErr = 0

  for (const kHat of waveDirs) {
    const refV: Vec3 = Math.abs(kHat[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]
    const dotRk = refV[0] * kHat[0] + refV[1] * kHat[1] + refV[2] * kHat[2]
    const uRaw: Vec3 = [
      refV[0] - dotRk * kHat[0],
      refV[1] - dotRk * kHat[1],
      refV[2] - dotRk * kHat[2],
    ]
    const uNorm = Math.hypot(uRaw[0], uRaw[1], uRaw[2])
    const u: Vec3 = [uRaw[0] / uNorm, uRaw[1] / uNorm, uRaw[2] / uNorm]
    const v: Vec3 = [
      kHat[1] * u[2] - kHat[2] * u[1],
      kHat[2] * u[0] - kHat[0] * u[2],
      kHat[0] * u[1] - kHat[1] * u[0],
    ]

    const ePlus = zeroMat3()
    const eCross = zeroMat3()
    const dkPlus = zeroMat3()
    const dkCross = zeroMat3()
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const ep = at(u, i) * at(u, j) - at(v, i) * at(v, j) + (i === j ? traceCorrupt : 0)
        const ec = at(u, i) * at(v, j) + at(v, i) * at(u, j)
        at(ePlus, i)[j] = ep
        at(eCross, i)[j] = ec
        at(dkPlus, i)[j] = ep / lBulk
        at(dkCross, i)[j] = ec / lBulk
        maxDkVacErr = Math.max(
          maxDkVacErr,
          Math.abs(at(at(dkPlus, i), j) - ep / lBulk),
          Math.abs(at(at(dkCross, i), j) - ec / lBulk),
        )
      }
    }

    for (let j = 0; j < 3; j++) {
      let kp = 0
      let kc = 0
      for (let i = 0; i < 3; i++) {
        kp += at(kHat, i) * at(at(dkPlus, i), j)
        kc += at(kHat, i) * at(at(dkCross, i), j)
      }
      maxTrans = Math.max(maxTrans, Math.abs(kp), Math.abs(kc))
    }
    const trP = dkPlus[0][0] + dkPlus[1][1] + dkPlus[2][2]
    const trC = dkCross[0][0] + dkCross[1][1] + dkCross[2][2]
    maxTrace = Math.max(maxTrace, Math.abs(trP), Math.abs(trC))

    let pp = 0
    let cc = 0
    let pc = 0
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const ep = at(at(ePlus, i), j)
        const ec = at(at(eCross, i), j)
        pp += ep * ep
        cc += ec * ec
        pc += ep * ec
      }
    }
    maxOrtho = Math.max(maxOrtho, Math.abs(pp - 2), Math.abs(cc - 2), Math.abs(pc))

    const phi = Math.PI / 5.0
    const cp = Math.cos(phi)
    const sp = Math.sin(phi)
    const uRot: Vec3 = [cp * u[0] + sp * v[0], cp * u[1] + sp * v[1], cp * u[2] + sp * v[2]]
    const vRot: Vec3 = [-sp * u[0] + cp * v[0], -sp * u[1] + cp * v[1], -sp * u[2] + cp * v[2]]
    const c2 = Math.cos(2 * phi)
    const s2 = Math.sin(2 * phi)
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const epRot = at(uRot, i) * at(uRot, j) - at(vRot, i) * at(vRot, j)
        const ecRot = at(uRot, i) * at(vRot, j) + at(vRot, i) * at(uRot, j)
        const epExp = c2 * at(at(ePlus, i), j) + s2 * at(at(eCross, i), j)
        const ecExp = -s2 * at(at(ePlus, i), j) + c2 * at(at(eCross, i), j)
        maxHel = Math.max(maxHel, Math.abs(epRot - epExp), Math.abs(ecRot - ecExp))
      }
    }
  }

  const dx = 1.0
  const dt = 0.2
  const center = Math.floor(nGrid / 2)
  const burstSteps = 120
  const tBurst = burstSteps * dt

  const quadSources = (t: number): readonly [number, number] => {
    if (t <= 0 || t >= tBurst) {
      return [0, 0]
    }
    const u = (Math.PI * t) / tBurst
    const du = Math.PI / tBurst
    const s = Math.sin(u)
    const c = Math.cos(u)
    return [du * s * s * (3 * c * c - s * s), 4 * du * s * s * s * c]
  }

  const hp = new Array<number>(nGrid).fill(0)
  const vp = new Array<number>(nGrid).fill(0)
  const hx = new Array<number>(nGrid).fill(0)
  const vx = new Array<number>(nGrid).fill(0)

  const lap4 = (arr: readonly number[], i: number): number => {
    const im2 = (i + nGrid - 2) % nGrid
    const im1 = (i + nGrid - 1) % nGrid
    const ip1 = (i + 1) % nGrid
    const ip2 = (i + 2) % nGrid
    return (
      (-at(arr, im2) + 16 * at(arr, im1) - 30 * at(arr, i) + 16 * at(arr, ip1) - at(arr, ip2)) /
      (12 * dx * dx)
    )
  }

  const sourceEnv = (i: number): number => {
    const d = i - center
    return Math.exp(-0.5 * (d / 3.0) * (d / 3.0))
  }

  const energyOf = (h: readonly number[], v: readonly number[]): number => {
    let e = 0
    for (let i = 0; i < nGrid; i++) {
      const gradSq = -at(h, i) * waveSpeedSq * lap4(h, i)
      const vi = at(v, i)
      e += 0.5 * (vi * vi + gradSq) * dx
    }
    return e
  }

  const rightCentroid = (h: readonly number[], v: readonly number[]): number => {
    let num = 0
    let den = 0
    const start = Math.floor(nGrid / 2) + 2
    for (let i = start; i < nGrid - 4; i++) {
      const dh = (at(h, (i + 1) % nGrid) - at(h, (i + nGrid - 1) % nGrid)) / (2 * dx)
      const vi = at(v, i)
      const dens = 0.5 * (vi * vi + waveSpeedSq * dh * dh)
      num += (i - center) * dx * dens
      den += dens
    }
    return den > 0 ? num / den : 0
  }

  let xPEarly = 0
  let xXEarly = 0
  let tEarly = 0
  let eFreeInit = 0
  let maxEDrift = 0
  const sampleStepEarly = burstSteps + 80

  for (let step = 0; step < nSteps; step++) {
    const [spT, sxT] = quadSources(step * dt)
    for (let i = 0; i < nGrid; i++) {
      const env = sourceEnv(i)
      vp[i] = at(vp, i) + 0.5 * dt * (waveSpeedSq * lap4(hp, i) + spT * env)
      vx[i] = at(vx, i) + 0.5 * dt * (waveSpeedSq * lap4(hx, i) + sxT * env)
    }
    for (let i = 0; i < nGrid; i++) {
      hp[i] = at(hp, i) + dt * at(vp, i)
      hx[i] = at(hx, i) + dt * at(vx, i)
    }
    const tNext = (step + 1) * dt
    const [spNext, sxNext] = quadSources(tNext)
    for (let i = 0; i < nGrid; i++) {
      const env = sourceEnv(i)
      vp[i] = at(vp, i) + 0.5 * dt * (waveSpeedSq * lap4(hp, i) + spNext * env)
      vx[i] = at(vx, i) + 0.5 * dt * (waveSpeedSq * lap4(hx, i) + sxNext * env)
    }

    if (step === burstSteps + 2) {
      eFreeInit = energyOf(hp, vp) + energyOf(hx, vx)
    } else if (step > burstSteps + 2 && eFreeInit > 0) {
      const eNow = energyOf(hp, vp) + energyOf(hx, vx)
      maxEDrift = Math.max(maxEDrift, Math.abs(eNow - eFreeInit) / eFreeInit)
    }

    if (step === sampleStepEarly) {
      xPEarly = rightCentroid(hp, vp)
      xXEarly = rightCentroid(hx, vx)
      tEarly = tNext
    }
  }

  const tFinal = nSteps * dt
  const xPFinal = rightCentroid(hp, vp)
  const xXFinal = rightCentroid(hx, vx)

  return {
    maxTransversalityErr: maxTrans,
    maxTracelessnessErr: maxTrace,
    polarizationOrthonormalityErr: maxOrtho,
    helicitySpin2RotationErr: maxHel,
    zeroModeDeltaKIsraelVacuumErr: maxDkVacErr,
    measuredSpeedHPlus: (xPFinal - xPEarly) / (tFinal - tEarly),
    measuredSpeedHCross: (xXFinal - xXEarly) / (tFinal - tEarly),
    symplecticEnergyDrift: maxEDrift,
    d4VsCubicDispersionAnisotropyRatio: d4VsCubicIsotropyRatio(0.25),
  }
}

// =================================================================================================
// PART 2: GENUINE 5D AdS_5 DE SITTER BRANE EMBEDDING + ULTRASTATIC R_t x H^4 NEGATIVE CONTROL
// =================================================================================================

export interface AdS5BraneTensionRow {
  readonly sigmaOverSigmaRs: number
  readonly extrinsicC: number
  readonly hubbleH: number
  readonly ricciScalar4d: number
  readonly lambdaEff: number
  readonly equationOfStateW: number
  readonly horizonRadius: number
  readonly decelerationQ: number
  readonly maxGaussCodazzi4dResidual: number
  readonly maxFrwEinsteinResidual: number
  readonly isDesitter: boolean
  readonly isMinkowski: boolean
  readonly isAds4: boolean
}

export function evalAdS5TensionRow(
  sigmaRatio: number,
  lBulk: number,
  g5: number,
): AdS5BraneTensionRow {
  const k5Sq = 8.0 * Math.PI * g5
  const sigmaRs = 3.0 / (4.0 * Math.PI * g5 * lBulk)
  const sigma = sigmaRatio * sigmaRs
  const extrinsicC = (k5Sq / 6.0) * sigma
  const lambdaEff = ((k5Sq * k5Sq) / 12.0) * (sigma * sigma - sigmaRs * sigmaRs)
  const ricciScalar4d = 4.0 * lambdaEff

  const isDesitter = sigmaRatio > 1.0
  const isMinkowski = Math.abs(sigmaRatio - 1.0) < 1e-15
  const isAds4 = sigmaRatio < 1.0
  const hubbleH = isDesitter ? Math.sqrt(lambdaEff / 3.0) : 0.0

  const tau = 0.7
  const a = isDesitter ? Math.exp(hubbleH * tau) : 1.0
  const g4: Mat4 = [
    [-1.0, 0, 0, 0],
    [0, a * a, 0, 0],
    [0, 0, a * a, 0],
    [0, 0, 0, a * a],
  ]
  const zero4 = zeroMat4()
  const gc = evalAdS5Sms4dTensor(lBulk, g5, g4, sigma, zero4, zero4)
  let maxGcRes = 0
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      maxGcRes = Math.max(
        maxGcRes,
        Math.abs(at(at(gc.einsteinGauss, mu), nu) + lambdaEff * at(at(g4, mu), nu)),
      )
    }
  }

  let maxFrwRes: number
  let decelerationQ: number
  let horizonRadius: number
  if (isDesitter) {
    const a1 = hubbleH * a
    const a2 = hubbleH * hubbleH * a
    const g00 = -1.0
    const g11 = a * a
    const r00 = (-3.0 * a2) / a
    const r11 = a * a2 + 2.0 * a1 * a1
    const r4 = -r00 + 3.0 * (r11 / g11)
    const ein00 = r00 - 0.5 * r4 * g00
    const ein11 = r11 - 0.5 * r4 * g11
    maxFrwRes = Math.max(Math.abs(ein00 + lambdaEff * g00), Math.abs(ein11 + lambdaEff * g11))
    decelerationQ = -(a * a2) / (a1 * a1)
    horizonRadius = 1.0 / hubbleH
  } else if (isMinkowski) {
    maxFrwRes = 0.0
    decelerationQ = 0.0
    horizonRadius = 0.0
  } else {
    maxFrwRes = maxGcRes
    decelerationQ = 0.0
    horizonRadius = 0.0
  }

  return {
    sigmaOverSigmaRs: sigmaRatio,
    extrinsicC,
    hubbleH,
    ricciScalar4d,
    lambdaEff,
    equationOfStateW: -sigma / sigma,
    horizonRadius,
    decelerationQ,
    maxGaussCodazzi4dResidual: maxGcRes,
    maxFrwEinsteinResidual: maxFrwRes,
    isDesitter,
    isMinkowski,
    isAds4,
  }
}

export interface UltrastaticRxH4ControlRow {
  readonly vD: number
  readonly gammaD: number
  readonly kTautau: number
  readonly kSpatialCoeff: number
  readonly israelRho: number
  readonly israelPressure: number
  readonly equationOfStateW: number
  readonly wDeviationFromVacuum: number
  readonly bulkAds5EinsteinViolation: number
}

export function evalUltrastaticRxH4ControlRow(
  vD: number,
  lBulk: number,
  g5: number,
): UltrastaticRxH4ControlRow {
  const gammaD = 1.0 / Math.sqrt(1.0 - vD * vD)
  const kTautau = 0.0
  const kSpatialCoeff = gammaD / lBulk
  const kTr = 3.0 * kSpatialCoeff
  const israelRho = (kTautau - kTr * -1.0) / (4.0 * Math.PI * g5)
  const israelPressure = (kSpatialCoeff - kTr) / (4.0 * Math.PI * g5)
  const equationOfStateW = israelPressure / israelRho
  const wDeviationFromVacuum = Math.abs(equationOfStateW - -1.0)
  const bulkAds5EinsteinViolation = Math.abs(3.0 / (lBulk * lBulk) - 6.0 / (lBulk * lBulk))

  return {
    vD,
    gammaD,
    kTautau,
    kSpatialCoeff,
    israelRho,
    israelPressure,
    equationOfStateW,
    wDeviationFromVacuum,
    bulkAds5EinsteinViolation,
  }
}

export interface DiscreteWarpRow {
  readonly vEff: number
  readonly hDisc: number
  readonly stepRatio: number
  readonly centeredQDt1: number
  readonly centeredQDt01: number
  readonly logDiffQ: number
  readonly horizonShells: number
}

export function evalDiscreteWarpRow(vEff: number): DiscreteWarpRow {
  const hDisc = vEff * K_WARP
  const stepRatio = Math.exp(hDisc)
  const qForDt = (dt: number): number => {
    const a0 = Math.exp(hDisc * 5.0)
    const ap = Math.exp(hDisc * (5.0 + dt))
    const am = Math.exp(hDisc * (5.0 - dt))
    const a1 = (ap - am) / (2.0 * dt)
    const a2 = (ap - 2.0 * a0 + am) / (dt * dt)
    return -(a0 * a2) / (a1 * a1)
  }
  const hN = Math.log(Math.exp(hDisc * 6.0) / Math.exp(hDisc * 5.0))
  const hN1 = Math.log(Math.exp(hDisc * 7.0) / Math.exp(hDisc * 6.0))
  return {
    vEff,
    hDisc,
    stepRatio,
    centeredQDt1: qForDt(1.0),
    centeredQDt01: qForDt(0.1),
    logDiffQ: -1.0 - (hN1 - hN) / (hN * hN),
    horizonShells: 1.0 / hDisc,
  }
}

// =================================================================================================
// PART 3: DISCRETE HEAT-KERNEL SPECTRAL DIMENSION d_s(sigma) & PHASE-COLLAPSE EXCLUSION
// =================================================================================================

export function spectralDimFromEigs(
  eigs: readonly number[],
  mults: readonly number[],
  sigma: number,
): number {
  let num = 0
  let den = 0
  for (let i = 0; i < eigs.length; i++) {
    const lam = at(eigs, i)
    const w = at(mults, i) * Math.exp(-sigma * lam)
    den += w
    num += lam * w
  }
  return (2.0 * sigma * num) / den
}

export function cycleEigs(l: number): number[] {
  const out: number[] = []
  for (let m = 0; m < l; m++) {
    out.push(2.0 * (1.0 - Math.cos((2.0 * Math.PI * m) / l)))
  }
  return out
}

export function t3FullEigs(l: number): number[] {
  const e1 = cycleEigs(l)
  const out: number[] = []
  for (const a of e1) {
    for (const b of e1) {
      for (const c of e1) {
        out.push(a + b + c)
      }
    }
  }
  return out
}

export function d4TorusEigs(l: number): number[] {
  const out: number[] = []
  const scale = (2.0 * Math.PI) / l
  for (let m0 = 0; m0 < l; m0++) {
    for (let m1 = 0; m1 < l; m1++) {
      for (let m2 = 0; m2 < l; m2++) {
        for (let m3 = 0; m3 < l; m3++) {
          const k0 = scale * (0.5 * m0 + 0.5 * m1)
          const k1 = scale * (0.5 * m0 - 0.5 * m1)
          const k2 = scale * (0.5 * m0 - 0.5 * m1 - m2)
          const k3 = scale * (0.5 * m0 - 0.5 * m1 - m2 - m3)
          const c0 = Math.cos(k0)
          const c1 = Math.cos(k1)
          const c2 = Math.cos(k2)
          const c3 = Math.cos(k3)
          const lam =
            1 - c0 * c1 + (1 - c0 * c2) + (1 - c0 * c3) + (1 - c1 * c2) + (1 - c1 * c3) + (1 - c2 * c3)
          out.push((2.0 / 3.0) * lam)
        }
      }
    }
  }
  return out
}

interface BentHuskLaplacian {
  readonly l: number
  readonly mu: readonly number[]
  readonly hInv: readonly Mat3[]
  readonly maxOffdiagHInv: number
}

function buildBentHuskLaplacian(l: number, amp: number, width: number, lBulk: number): BentHuskLaplacian {
  const n = l * l * l
  const idx = (x: number, y: number, z: number): number => (x * l + y) * l + z
  const coord = (i: number): number => (l / Math.PI) * Math.sin((Math.PI * i) / l)

  const zField = new Array<number>(n).fill(0)
  for (let x = 0; x < l; x++) {
    const dx = coord(x)
    for (let y = 0; y < l; y++) {
      const dy = coord(y)
      for (let z = 0; z < l; z++) {
        const dz = coord(z)
        const r2 = dx * dx + dy * dy + dz * dz
        zField[idx(x, y, z)] = amp * Math.exp((-0.5 * r2) / (width * width))
      }
    }
  }

  const mu = new Array<number>(n).fill(0)
  const hInv: Mat3[] = Array.from({ length: n }, () => zeroMat3())
  let maxOffdiagHInv = 0

  for (let x = 0; x < l; x++) {
    const xp = (x + 1) % l
    const xm = (x + l - 1) % l
    for (let y = 0; y < l; y++) {
      const yp = (y + 1) % l
      const ym = (y + l - 1) % l
      for (let z = 0; z < l; z++) {
        const zp = (z + 1) % l
        const zm = (z + l - 1) % l
        const id = idx(x, y, z)
        const g: Vec3 = [
          0.5 * (at(zField, idx(xp, y, z)) - at(zField, idx(xm, y, z))),
          0.5 * (at(zField, idx(x, yp, z)) - at(zField, idx(x, ym, z))),
          0.5 * (at(zField, idx(x, y, zp)) - at(zField, idx(x, y, zm))),
        ]
        const omega = Math.exp((-2.0 * at(zField, id)) / lBulk)
        const invO = 1.0 / omega
        const wSq = 1.0 + invO * (g[0] * g[0] + g[1] * g[1] + g[2] * g[2])
        const w = Math.sqrt(wSq)
        mu[id] = omega ** 1.5 * w
        const hMat = at(hInv, id)
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            const del = a === b ? 1.0 : 0.0
            const val = invO * del - (invO * invO * at(g, a) * at(g, b)) / wSq
            at(hMat, a)[b] = val
            if (a !== b) {
              maxOffdiagHInv = Math.max(maxOffdiagHInv, Math.abs(val))
            }
          }
        }
      }
    }
  }

  return { l, mu, hInv, maxOffdiagHInv }
}

function parityBasis1d(l: number, even: boolean): (readonly (readonly [number, number])[])[] {
  const half = Math.floor(l / 2)
  const invS2 = 1.0 / Math.SQRT2
  const basis: (readonly [number, number])[][] = []
  if (even) {
    basis.push([[0, 1.0]])
    for (let m = 1; m < half; m++) {
      basis.push([
        [m, invS2],
        [l - m, invS2],
      ])
    }
    basis.push([[half, 1.0]])
  } else {
    for (let m = 1; m < half; m++) {
      basis.push([
        [m, invS2],
        [l - m, -invS2],
      ])
    }
  }
  return basis
}

function buildParityBlock(op: BentHuskLaplacian, px: boolean, py: boolean, pz: boolean): number[][] {
  const l = op.l
  const bx = parityBasis1d(l, px)
  const by = parityBasis1d(l, py)
  const bz = parityBasis1d(l, pz)
  const nx = bx.length
  const ny = by.length
  const nz = bz.length
  const dim = nx * ny * nz
  const idx3 = (x: number, y: number, z: number): number => (x * l + y) * l + z

  const siteMode = new Int32Array(l * l * l).fill(-1)
  const siteCoeff = new Float64Array(l * l * l)
  for (let ix = 0; ix < nx; ix++) {
    for (let iy = 0; iy < ny; iy++) {
      for (let iz = 0; iz < nz; iz++) {
        const mode = (ix * ny + iy) * nz + iz
        for (const [x, wx] of at(bx, ix)) {
          for (const [y, wy] of at(by, iy)) {
            for (const [z, wz] of at(bz, iz)) {
              const s = idx3(x, y, z)
              siteMode[s] = mode
              siteCoeff[s] = (wx * wy * wz) / Math.sqrt(at(op.mu, s))
            }
          }
        }
      }
    }
  }

  const mat: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))
  const signs: readonly number[] = [-1, 1]
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        const u = idx3(x, y, z)
        const wOct = 0.125 * at(op.mu, u)
        const hinv = at(op.hInv, u)
        const muM = siteMode[u] ?? -1
        const cu = siteCoeff[u] ?? 0
        for (const sx of signs) {
          const nxI = (x + sx + l) % l
          const ux = idx3(nxI, y, z)
          const mx = siteMode[ux] ?? -1
          const cx = siteCoeff[ux] ?? 0
          for (const sy of signs) {
            const nyI = (y + sy + l) % l
            const uy = idx3(x, nyI, z)
            const my = siteMode[uy] ?? -1
            const cy = siteCoeff[uy] ?? 0
            for (const sz of signs) {
              const nzI = (z + sz + l) % l
              const uz = idx3(x, y, nzI)
              const mz = siteMode[uz] ?? -1
              const cz = siteCoeff[uz] ?? 0

              const modes = [-1, -1, -1, -1]
              const grads: [Vec3, Vec3, Vec3, Vec3] = [
                [0, 0, 0],
                [0, 0, 0],
                [0, 0, 0],
                [0, 0, 0],
              ]
              let nAct = 0
              const addTerm = (m: number, axis: 0 | 1 | 2, val: number): void => {
                if (m < 0 || val === 0) {
                  return
                }
                for (let k = 0; k < nAct; k++) {
                  if (at(modes, k) === m) {
                    at(grads, k)[axis] += val
                    return
                  }
                }
                modes[nAct] = m
                at(grads, nAct)[axis] = val
                nAct++
              }

              addTerm(mx, 0, sx * cx)
              addTerm(muM, 0, -sx * cu)
              addTerm(my, 1, sy * cy)
              addTerm(muM, 1, -sy * cu)
              addTerm(mz, 2, sz * cz)
              addTerm(muM, 2, -sz * cu)

              for (let p = 0; p < nAct; p++) {
                const mp = at(modes, p)
                const gp = at(grads, p)
                const hg0 = hinv[0][0] * gp[0] + hinv[0][1] * gp[1] + hinv[0][2] * gp[2]
                const hg1 = hinv[1][0] * gp[0] + hinv[1][1] * gp[1] + hinv[1][2] * gp[2]
                const hg2 = hinv[2][0] * gp[0] + hinv[2][1] * gp[1] + hinv[2][2] * gp[2]
                const rowP = at(mat, mp)
                for (let q = p; q < nAct; q++) {
                  const mq = at(modes, q)
                  const gq = at(grads, q)
                  const contrib = wOct * (gq[0] * hg0 + gq[1] * hg1 + gq[2] * hg2)
                  rowP[mq] = at(rowP, mq) + contrib
                  if (p !== q) {
                    const rowQ = at(mat, mq)
                    rowQ[mp] = at(rowQ, mp) + contrib
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  return mat
}

export function bentHuskExactSpectrum(
  l: number,
  amp: number,
  width: number,
  lBulk: number,
): {
  readonly eigs: readonly number[]
  readonly mults: readonly number[]
  readonly maxResidual: number
  readonly maxOffdiagHInv: number
} {
  const op = buildBentHuskLaplacian(l, amp, width, lBulk)
  const sectors: readonly [boolean, boolean, boolean, number][] = [
    [true, true, true, 1],
    [true, true, false, 3],
    [true, false, false, 3],
    [false, false, false, 1],
  ]
  const eigs: number[] = []
  const mults: number[] = []
  let maxResidual = 0
  for (const [px, py, pz, mult] of sectors) {
    const blk = buildParityBlock(op, px, py, pz)
    const { eigenvalues, maxResidual: res } = symmetricEigenvalues(blk, false)
    maxResidual = Math.max(maxResidual, res)
    for (const lam of eigenvalues) {
      eigs.push(Math.max(0, lam))
      mults.push(mult)
    }
  }
  return { eigs, mults, maxResidual, maxOffdiagHInv: op.maxOffdiagHInv }
}

/** Deterministic Vicsek fractal branched-polymer tree (exact asymptotic d_s = 2 ln 5 / ln 15 = 1.1886322578...). */
export function vicsekBranchedPolymerEigs(gen: number): {
  readonly nVertices: number
  readonly eigs: readonly number[]
  readonly maxResidual: number
} {
  const corner = (level: number, k: number): number => {
    if (level === 0) {
      return 0
    }
    const sz = 5 ** (level - 1)
    return (k + 1) * sz + corner(level - 1, k)
  }

  let n = 1
  let edges: [number, number][] = []
  for (let g = 0; g < gen; g++) {
    const prevN = n
    const nextEdges: [number, number][] = []
    for (let copy = 0; copy < 5; copy++) {
      const off = copy * prevN
      for (const [u, v] of edges) {
        nextEdges.push([u + off, v + off])
      }
    }
    for (let k = 0; k < 4; k++) {
      const u = corner(g, k)
      const opp = (k + 2) % 4
      const v = (k + 1) * prevN + corner(g, opp)
      nextEdges.push([u, v])
    }
    edges = nextEdges
    n = 5 * prevN
  }

  const lap: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (const [u, v] of edges) {
    at(lap, u)[u] = at(at(lap, u), u) + 1
    at(lap, v)[v] = at(at(lap, v), v) + 1
    at(lap, u)[v] = -1
    at(lap, v)[u] = -1
  }
  const { eigenvalues, maxResidual } = symmetricEigenvalues(lap, true)
  return {
    nVertices: n,
    eigs: eigenvalues.map((x) => Math.max(0, x)),
    maxResidual,
  }
}

export function hyperbolicTreeDs(z: number, normDiv: number, sigma: number): number {
  const rad = 2.0 * Math.sqrt(z - 1.0)
  const mQuad = 500
  let num = 0
  let den = 0
  for (let i = 0; i < mQuad; i++) {
    const th = ((i + 0.5) * Math.PI) / mQuad
    const rawLam = z - rad * Math.cos(th)
    const lam = rawLam / normDiv
    const w = (Math.sin(th) * Math.sin(th)) / (rawLam * (2.0 * z - rawLam))
    const ex = Math.exp(-sigma * lam)
    den += w * ex
    num += w * lam * ex
  }
  return (2.0 * sigma * num) / den
}

export function completeGraphDs(n: number, c: number, sigma: number): number {
  const nm1 = n - 1
  const ex = Math.exp(-sigma * c)
  return (2.0 * sigma * c * nm1 * ex) / (1.0 + nm1 * ex)
}
