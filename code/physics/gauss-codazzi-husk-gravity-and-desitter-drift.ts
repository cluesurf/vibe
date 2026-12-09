// =================================================================================================
// GAUSS-CODAZZI HUSK GRAVITY, BUSEMANN-DRIFT DE SITTER EMBEDDING, AND SPECTRAL DIMENSION
// =================================================================================================
//
// Strictly deterministic (zero RNG calls, zero PRNGs), zero external dependencies,
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).
// Exact mathematical mirror of `code/compute/physics/gauss-codazzi-husk-gravity-rust/src/main.rs`.
//
// Epistemic Scope Boundaries:
//   - Tier A (unconditional formal proofs in Vibe.GaussCodazziHuskGravityAndDeSitterDrift):
//       * Exact Gauss-Codazzi horosphere flatness cancellation in rigid H^4 (K = -1/L^2) vs
//         full negative curvature on totally geodesic H^3 (K_ij = 0).
//       * Exact nonlinear bent-husk Gauss-Codazzi decomposition for arbitrary delta K_ij, strict
//         curvature excitation by traceless shear, and Israel junction trace Tr S = K / (4 pi G_5).
//       * Exact Garriga-Tanaka 5D bulk + brane-bending cancellation restoring gamma_PPN = 1 and
//         exact 2x light-deflection / Shapiro separation vs scalar-lapse gamma = 0 (4/3x vs rigid 5D).
//       * Exact Busemann-drift spatially flat de Sitter isometric embedding (H = gamma_d v_d / L,
//         q = -1, R^(4) = 12 H^2 > 0, Lambda_eff = 3 H^2 > 0 vs v_d = 0 Minkowski and v_d < 0).
//       * Exact heat-kernel spectral-dimension positivity, product-graph factorization and additivity
//         d_s(G x H) = d_s(G) + d_s(H) (giving d_s(T^3) = 3 d_s(S^1), d_s(T^4) = 4 d_s(S^1)),
//         and exact complete-graph K_N collapse envelope.
//   - Tier B (numerical simulations mirrored identically in pure Rust and TypeScript):
//       * Exact nonlinear 3D radial Plummer and anisotropic 3D Gaussian bent-husk Gauss-Codazzi
//         verification (< 1e-14 residual), 1PN null geodesic light deflection and Shapiro delay,
//         Lense-Thirring frame-dragging BVP (1/r^3 slope, -2 polar/equatorial ratio, J=0 control),
//         O(a^4) D_4 vs O(a^2) cubic isotropy, and reversible symplectic TT spin-2 husk ripples.
//       * Discrete {3,4,3,4} warp-shell de Sitter expansion and exact 5-geometry heat-kernel
//         spectral dimension curves (flat T^3, bent Gauss-Codazzi T^3 via exact 4-block parity
//         reduction, 4D D_4 honeycomb patch, Vicsek branched polymer + z=18 hyperbolic tree, K_N).
//   - Tier C (honest open dynamical frontiers):
//       * Deriving the localized brane tension sigma_0, full non-perturbative UV-complete 4D
//         quantum gravity, and the tiny observed dimensionless Hubble drift H_0 / M_Pl ~ 10^-61
//         (Lambda_0 / M_Pl^2 ~ 10^-122) from unmodified bare U_* dynamics remain open.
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
export const SIGMA_0_TENSION = 1.0 / (4.0 * Math.PI * G5 * L_BULK)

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

  // Householder reduction to symmetric tridiagonal form (EISPACK tred2).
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

  // Implicit-shifted QL algorithm (EISPACK tql2).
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

// =================================================================================================
// PART 1: GAUSS-CODAZZI DYNAMIC 3D HUSK EMBEDDING IN RIGID H^4, 1PN OBSERVABLES, AND SPIN-2 WAVES
// =================================================================================================

export type Mat3 = [[number, number, number], [number, number, number], [number, number, number]]
export type Vec3 = [number, number, number]

export interface GaussPointEval {
  readonly ricciIntrinsic: Mat3
  readonly ricciGauss: Mat3
  readonly einsteinGauss: Mat3
  readonly israelMatter: Mat3
  readonly kTr: number
  readonly ricciScalarIntrinsic: number
  readonly ricciScalarGauss: number
  readonly gaussResidual: number
  readonly israelTraceResidual: number
  readonly normalUnitErr: number
  readonly normalOrthoErr: number
  readonly metricInvErr: number
}

function zeroMat3(): Mat3 {
  return [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
}

export function evalCartesianHuskPoint(
  lBulk: number,
  g5: number,
  z: number,
  z1: Vec3,
  z2: Mat3,
  z3: readonly (readonly (readonly number[])[])[],
  ambientCurvSign = -1.0,
  extrinsicScale = 1.0,
): GaussPointEval {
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
  const israel = zeroMat3()
  const israelMatter = zeroMat3()
  const sigma0 = 1.0 / (4.0 * Math.PI * g5 * lBulk)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const hij = at(at(h, i), j)
      at(einsteinGauss, i)[j] = at(at(ricciGauss, i), j) - 0.5 * ricciScalarGauss * hij
      const sij = (-1.0 / (8.0 * Math.PI * g5)) * (at(at(kTen, i), j) - kTr * hij)
      at(israel, i)[j] = sij
      at(israelMatter, i)[j] = sij - sigma0 * hij
    }
  }

  let trIsrael = 0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      trIsrael += at(at(hInv, i), j) * at(at(israel, i), j)
    }
  }
  const israelTraceResidual = Math.abs(trIsrael - kTr / (4.0 * Math.PI * g5))

  // Analytic derivatives of h_{ij} and h^{ij}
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
    israelMatter,
    kTr,
    ricciScalarIntrinsic,
    ricciScalarGauss,
    gaussResidual,
    israelTraceResidual,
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
): { readonly z: number; readonly dzDr: number; readonly wFactor: number; readonly ev: GaussPointEval } {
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
  const ev = evalCartesianHuskPoint(lBulk, g5, z, z1, z2, z3, ambientCurvSign, extrinsicScale)
  return { z, dzDr, wFactor, ev }
}

export function evalGeodesicHemisphereControl(
  lBulk: number,
  g5: number,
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
  const ev = evalCartesianHuskPoint(lBulk, g5, z, z1, z2, z3)
  return {
    maxExtrinsicKErr: maxK,
    scalarCurvature: ev.ricciScalarIntrinsic,
    maxGaussResidual: ev.gaussResidual,
  }
}

export function evalAnisotropicGaussianPoint(
  lBulk: number,
  g5: number,
  amp: number,
  alpha: Vec3,
  x: Vec3,
): GaussPointEval {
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
  return evalCartesianHuskPoint(lBulk, g5, z, z1, z2, z3)
}

export type MetricModel = 'bent_husk' | 'rigid_5d_brane' | 'scalar_lapse'

export function isotropicMetricAB(
  model: MetricModel,
  gm: number,
  lKk: number,
  r: number,
): readonly [number, number] {
  const u = gm / r
  const kk = (lKk * lKk) / (r * r)
  if (model === 'bent_husk') {
    const num = 1.0 - 0.5 * u
    const den = 1.0 + 0.5 * u
    const a = (num / den) * (num / den) - (4.0 / 3.0) * u * kk
    const b = den * den * den * den + (2.0 / 3.0) * u * kk
    return [a, b]
  }
  if (model === 'rigid_5d_brane') {
    const a = 1.0 - 2.0 * u + 2.0 * u * u
    const b = 1.0 + 1.0 * u + 0.75 * u * u
    return [a, b]
  }
  const a = 1.0 - 2.0 * u + 2.0 * u * u
  return [a, 1.0]
}

export function integrateNullLightDeflection(
  model: MetricModel,
  gm: number,
  lKk: number,
  b: number,
): number {
  let lo = 0.5 / b
  let hi = 1.5 / b
  const evalF = (u: number): number => {
    const [a, bb] = isotropicMetricAB(model, gm, lKk, 1.0 / u)
    return bb / (a * b * b) - u * u
  }
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi)
    if (evalF(mid) > 0) {
      lo = mid
    } else {
      hi = mid
    }
  }
  const uMax = 0.5 * (lo + hi)
  const gOfU = (u: number): number => {
    if (u <= 0) {
      return 1.0 / (b * b)
    }
    const [a, bb] = isotropicMetricAB(model, gm, lKk, 1.0 / u)
    return bb / (a * b * b)
  }
  const duFd = 1e-7 * uMax
  const gPrimeMax = (gOfU(uMax + duFd) - gOfU(uMax - duFd)) / (2.0 * duFd)
  const gAtMax = gOfU(uMax)

  const nSteps = 400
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

export function integrateShapiroDelay(
  model: MetricModel,
  gm: number,
  lKk: number,
  b: number,
  xEnd: number,
): number {
  const nSteps = 400
  const ds = xEnd / nSteps
  let sum = 0
  for (let k = 0; k <= nSteps; k++) {
    const s = k * ds
    const r = Math.hypot(b, s)
    const [a, bb] = isotropicMetricAB(model, gm, lKk, r)
    const nIdx = Math.sqrt(bb / a) - 1.0
    const w = k === 0 || k === nSteps ? 1.0 : k % 2 === 1 ? 4.0 : 2.0
    sum += w * nIdx
  }
  return 2.0 * sum * (ds / 3.0)
}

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
  readonly measuredSpeedHPlus: number
  readonly measuredSpeedHCross: number
  readonly symplecticEnergyDrift: number
  readonly d4VsCubicDispersionAnisotropyRatio: number
}

export function runSpin2TtHuskRipples(
  nGrid: number,
  nSteps: number,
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
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        at(ePlus, i)[j] = at(u, i) * at(u, j) - at(v, i) * at(v, j) + (i === j ? traceCorrupt : 0)
        at(eCross, i)[j] = at(u, i) * at(v, j) + at(v, i) * at(u, j)
      }
    }

    for (let j = 0; j < 3; j++) {
      let kp = 0
      let kc = 0
      for (let i = 0; i < 3; i++) {
        kp += at(kHat, i) * at(at(ePlus, i), j)
        kc += at(kHat, i) * at(at(eCross, i), j)
      }
      maxTrans = Math.max(maxTrans, Math.abs(kp), Math.abs(kc))
    }
    const trP = ePlus[0][0] + ePlus[1][1] + ePlus[2][2]
    const trC = eCross[0][0] + eCross[1][1] + eCross[2][2]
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
    measuredSpeedHPlus: (xPFinal - xPEarly) / (tFinal - tEarly),
    measuredSpeedHCross: (xXFinal - xXEarly) / (tFinal - tEarly),
    symplecticEnergyDrift: maxEDrift,
    d4VsCubicDispersionAnisotropyRatio: d4VsCubicIsotropyRatio(0.25),
  }
}

// =================================================================================================
// PART 2: POSITIVE COSMOLOGICAL CONSTANT VIA BUSEMANN-DRIFT DE SITTER EMBEDDING
// =================================================================================================

export interface DriftRow {
  readonly vD: number
  readonly gammaD: number
  readonly hubbleH: number
  readonly ricciScalar4d: number
  readonly lambdaEff: number
  readonly horizonRadius: number
  readonly decelerationQ: number
  readonly maxEinsteinDesitterResidual: number
  readonly isExpanding: boolean
  readonly isStaticMinkowski: boolean
  readonly isContracting: boolean
}

export function evalDeSitterDriftRow(vD: number, lBulk: number): DriftRow {
  const gammaD = 1.0 / Math.sqrt(1.0 - vD * vD)
  const hubbleH = (gammaD * vD) / lBulk
  const lambdaEff = 3.0 * hubbleH * hubbleH

  const tau = 0.7
  const a = Math.exp(hubbleH * tau)
  const a1 = hubbleH * a
  const a2 = hubbleH * hubbleH * a
  const g00 = -1.0
  const g11 = a * a
  const r00 = (-3.0 * a2) / a
  const r11 = a * a2 + 2.0 * a1 * a1
  const ricciScalar4d = -r00 + 3.0 * (r11 / g11)
  const ein00 = r00 - 0.5 * ricciScalar4d * g00
  const ein11 = r11 - 0.5 * ricciScalar4d * g11
  const maxEinsteinDesitterResidual = Math.max(
    Math.abs(ein00 + lambdaEff * g00),
    Math.abs(ein11 + lambdaEff * g11),
  )

  const decelerationQ = Math.abs(hubbleH) > 0 ? -(a * a2) / (a1 * a1) : 0.0
  const horizonRadius = hubbleH > 0 ? 1.0 / hubbleH : 0.0

  return {
    vD,
    gammaD,
    hubbleH,
    ricciScalar4d,
    lambdaEff,
    horizonRadius,
    decelerationQ,
    maxEinsteinDesitterResidual,
    isExpanding: vD > 0,
    isStaticMinkowski: vD === 0,
    isContracting: vD < 0,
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
  readonly cx: readonly number[]
  readonly cy: readonly number[]
  readonly cz: readonly number[]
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
  const hx = new Array<number>(n).fill(0)
  const hy = new Array<number>(n).fill(0)
  const hz = new Array<number>(n).fill(0)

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
        const gx = 0.5 * (at(zField, idx(xp, y, z)) - at(zField, idx(xm, y, z)))
        const gy = 0.5 * (at(zField, idx(x, yp, z)) - at(zField, idx(x, ym, z)))
        const gz = 0.5 * (at(zField, idx(x, y, zp)) - at(zField, idx(x, y, zm)))
        const omega = Math.exp((-2.0 * at(zField, id)) / lBulk)
        const invO = 1.0 / omega
        const wSq = 1.0 + invO * (gx * gx + gy * gy + gz * gz)
        const w = Math.sqrt(wSq)
        mu[id] = omega ** 1.5 * w
        hx[id] = invO * (1.0 - (invO * gx * gx) / wSq)
        hy[id] = invO * (1.0 - (invO * gy * gy) / wSq)
        hz[id] = invO * (1.0 - (invO * gz * gz) / wSq)
      }
    }
  }

  const cx = new Array<number>(n).fill(0)
  const cy = new Array<number>(n).fill(0)
  const cz = new Array<number>(n).fill(0)
  for (let x = 0; x < l; x++) {
    const xp = (x + 1) % l
    for (let y = 0; y < l; y++) {
      const yp = (y + 1) % l
      for (let z = 0; z < l; z++) {
        const zp = (z + 1) % l
        const u = idx(x, y, z)
        const vx = idx(xp, y, z)
        const vy = idx(x, yp, z)
        const vz = idx(x, y, zp)
        cx[u] = 0.5 * (at(mu, u) * at(hx, u) + at(mu, vx) * at(hx, vx))
        cy[u] = 0.5 * (at(mu, u) * at(hy, u) + at(mu, vy) * at(hy, vy))
        cz[u] = 0.5 * (at(mu, u) * at(hz, u) + at(mu, vz) * at(hz, vz))
      }
    }
  }

  return { l, mu, cx, cy, cz }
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
  const siteWeight = new Float64Array(l * l * l)
  for (let ix = 0; ix < nx; ix++) {
    for (let iy = 0; iy < ny; iy++) {
      for (let iz = 0; iz < nz; iz++) {
        const mode = (ix * ny + iy) * nz + iz
        for (const [x, wx] of at(bx, ix)) {
          for (const [y, wy] of at(by, iy)) {
            for (const [z, wz] of at(bz, iz)) {
              const s = idx3(x, y, z)
              siteMode[s] = mode
              siteWeight[s] = wx * wy * wz
            }
          }
        }
      }
    }
  }

  const mat: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))
  for (let x = 0; x < l; x++) {
    const xp = (x + 1) % l
    for (let y = 0; y < l; y++) {
      const yp = (y + 1) % l
      for (let z = 0; z < l; z++) {
        const zp = (z + 1) % l
        const u = idx3(x, y, z)
        const muU = at(op.mu, u)
        const sMuU = Math.sqrt(muU)
        const mU = siteMode[u] ?? -1
        const wU = siteWeight[u] ?? 0
        const nbrs: readonly [number, number][] = [
          [idx3(xp, y, z), at(op.cx, u)],
          [idx3(x, yp, z), at(op.cy, u)],
          [idx3(x, y, zp), at(op.cz, u)],
        ]
        for (const [nb, c] of nbrs) {
          const muV = at(op.mu, nb)
          const sMuV = Math.sqrt(muV)
          const mV = siteMode[nb] ?? -1
          const wV = siteWeight[nb] ?? 0
          const off = c / (sMuU * sMuV)
          if (mU >= 0) {
            at(mat, mU)[mU] = at(at(mat, mU), mU) + (c / muU) * wU * wU
          }
          if (mV >= 0) {
            at(mat, mV)[mV] = at(at(mat, mV), mV) + (c / muV) * wV * wV
          }
          if (mU >= 0 && mV >= 0) {
            const contrib = -off * wU * wV
            at(mat, mU)[mV] = at(at(mat, mU), mV) + contrib
            at(mat, mV)[mU] = at(at(mat, mV), mU) + contrib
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
): { readonly eigs: readonly number[]; readonly mults: readonly number[]; readonly maxResidual: number } {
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
  return { eigs, mults, maxResidual }
}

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
