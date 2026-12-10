// =================================================================================================
// HOLOGRAPHIC {3,4,3,4} MERA-RG COMPILER (U_* TO EMERGENT 3D HOROSPHERE PHYSICS & HYDROGEN)
// =================================================================================================
//
// Strictly deterministic, zero external dependencies, zero random numbers.
// Independent TypeScript mirror of code/compute/physics/holographic-mera-rg-compiler-rust/src/main.rs:
//   1. Exact 24-cell W(F_4)-covariant unitary disentangler u_24 = exp(i theta A_1) and 24x5 shell
//      isometry W_24, exact 3D horosphere 2x2x2 O_h-covariant MERA block operators (W_3d, V_3d, u_3d),
//      exact rank-4 moment isotropy on D_4 vs cubic Z^3, bounded causal cone width across 20 layers,
//      and a broken-symmetry non-isometric decimation control.
//   2. Live 20-scale real-space isometric Schur-MERA RG flow (2^20 = 1,048,576x linear compression)
//      on O_h-symmetric real-space stencils tracking c_IR, c_probe, alpha_O2, beta_aniso_O2,
//      static 1/r Coulomb r=3 isotropy, disentangler Schur invariance, and truncation errors eps_trunc(chi).
//   3. Seamless RG-compiled 3D horosphere Hydrogen 1s/2s/2p Lanczos spectrum (L = 16, 20, 24, 32,
//      un-smeared sigma_c^2 = 0, g_C = 0.50) with zero manual EFT hand-off, paired with exact 3^N
//      interacting Z_3 Potts 1D ring & 2D ladder entanglement and bond-dimension wall stress tests.

export const C_STAR_SQ = 0.5
export const C_STAR = 1.0 / Math.SQRT2
export const KAPPA_OPT = 16.0 * C_STAR_SQ
export const MADELUNG_SC = 2.83729747948549
export const N_RG_LAYERS = 20
export const G_COULOMB_LAT = 0.5
export const SIGMA_CORE_SQ = 0.0
export const Z3_VACUUM_PIN_H = 0.02

export interface C64 {
  readonly re: number
  readonly im: number
}

export const C0: C64 = { re: 0, im: 0 }
export const C1: C64 = { re: 1, im: 0 }

export function c64(re: number, im = 0): C64 {
  return { re, im }
}

export function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}

export function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

export function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}

export function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

export function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

// =================================================================================================
// DETERMINISTIC DENSE SYMMETRIC EIGENSOLVER (HOUSEHOLDER + IMPLICIT QL) & COMPLEX LINEAR SOLVER
// =================================================================================================

export function symmetricEigen(aIn: Float64Array, n: number): { evals: Float64Array; evecs: Float64Array } {
  const z = new Float64Array(aIn)
  const d = new Float64Array(n)
  const e = new Float64Array(n)
  if (n === 0) return { evals: d, evecs: z }
  if (n === 1) {
    d[0] = z[0] ?? 0
    z[0] = 1
    return { evals: d, evecs: z }
  }

  for (let i = n - 1; i >= 1; i--) {
    const l = i - 1
    let h = 0
    let scale = 0
    if (l > 0) {
      for (let k = 0; k <= l; k++) {
        scale += Math.abs(z[i * n + k] ?? 0)
      }
      if (scale === 0) {
        e[i] = z[i * n + l] ?? 0
      } else {
        for (let k = 0; k <= l; k++) {
          const val = (z[i * n + k] ?? 0) / scale
          z[i * n + k] = val
          h += val * val
        }
        const f = z[i * n + l] ?? 0
        const g = f >= 0 ? -Math.sqrt(h) : Math.sqrt(h)
        e[i] = scale * g
        h -= f * g
        z[i * n + l] = f - g
        let fAcc = 0
        for (let j = 0; j <= l; j++) {
          z[j * n + i] = (z[i * n + j] ?? 0) / h
          let gAcc = 0
          for (let k = 0; k <= j; k++) {
            gAcc += (z[j * n + k] ?? 0) * (z[i * n + k] ?? 0)
          }
          for (let k = j + 1; k <= l; k++) {
            gAcc += (z[k * n + j] ?? 0) * (z[i * n + k] ?? 0)
          }
          const ej = gAcc / h
          e[j] = ej
          fAcc += ej * (z[i * n + j] ?? 0)
        }
        const hh = fAcc / (h + h)
        for (let j = 0; j <= l; j++) {
          const fj = z[i * n + j] ?? 0
          const gj = (e[j] ?? 0) - hh * fj
          e[j] = gj
          for (let k = 0; k <= j; k++) {
            z[j * n + k] = (z[j * n + k] ?? 0) - (fj * (e[k] ?? 0) + gj * (z[i * n + k] ?? 0))
          }
        }
      }
    } else {
      e[i] = z[i * n + l] ?? 0
    }
    d[i] = h
  }
  d[0] = 0
  e[0] = 0

  for (let i = 0; i < n; i++) {
    if ((d[i] ?? 0) !== 0) {
      for (let j = 0; j < i; j++) {
        let g = 0
        for (let k = 0; k < i; k++) {
          g += (z[i * n + k] ?? 0) * (z[k * n + j] ?? 0)
        }
        for (let k = 0; k < i; k++) {
          z[k * n + j] = (z[k * n + j] ?? 0) - g * (z[k * n + i] ?? 0)
        }
      }
    }
    d[i] = z[i * n + i] ?? 0
    z[i * n + i] = 1
    for (let j = 0; j < i; j++) {
      z[j * n + i] = 0
      z[i * n + j] = 0
    }
  }

  for (let i = 1; i < n; i++) {
    e[i - 1] = e[i] ?? 0
  }
  e[n - 1] = 0

  for (let l = 0; l < n; l++) {
    let iter = 0
    for (;;) {
      let m = l
      while (m + 1 < n) {
        const dd = Math.abs(d[m] ?? 0) + Math.abs(d[m + 1] ?? 0)
        if (Math.abs(e[m] ?? 0) <= 1e-15 * dd) break
        m++
      }
      if (m === l) break
      iter++
      if (iter > 200) break
      let g = ((d[l + 1] ?? 0) - (d[l] ?? 0)) / (2 * (e[l] ?? 1))
      let r = Math.hypot(g, 1)
      g = (d[m] ?? 0) - (d[l] ?? 0) + (e[l] ?? 0) / (g + (g >= 0 ? Math.abs(r) : -Math.abs(r)))
      let s = 1
      let c = 1
      let p = 0
      let broke = false
      for (let i = m - 1; i >= l; i--) {
        const f = s * (e[i] ?? 0)
        const b = c * (e[i] ?? 0)
        r = Math.hypot(f, g)
        e[i + 1] = r
        if (r === 0) {
          d[i + 1] = (d[i + 1] ?? 0) - p
          e[m] = 0
          broke = true
          break
        }
        s = f / r
        c = g / r
        g = (d[i + 1] ?? 0) - p
        const t = ((d[i] ?? 0) - g) * s + 2 * c * b
        p = s * t
        d[i + 1] = g + p
        g = c * t - b
        for (let k = 0; k < n; k++) {
          const fk = z[k * n + (i + 1)] ?? 0
          const ck = z[k * n + i] ?? 0
          z[k * n + (i + 1)] = s * ck + c * fk
          z[k * n + i] = c * ck - s * fk
        }
      }
      if (!broke) {
        d[l] = (d[l] ?? 0) - p
        e[l] = g
        e[m] = 0
      }
    }
  }

  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((i, j) => (d[i] ?? 0) - (d[j] ?? 0))
  const dSorted = new Float64Array(n)
  const zSorted = new Float64Array(n * n)
  for (let colNew = 0; colNew < n; colNew++) {
    const colOld = order[colNew] ?? 0
    dSorted[colNew] = d[colOld] ?? 0
    for (let row = 0; row < n; row++) {
      zSorted[row * n + colNew] = z[row * n + colOld] ?? 0
    }
  }
  return { evals: dSorted, evecs: zSorted }
}

export function solveComplexLinear(aIn: readonly C64[], bIn: readonly C64[], n: number): C64[] {
  const a: C64[] = aIn.slice()
  const b: C64[] = bIn.slice()
  for (let k = 0; k < n; k++) {
    let pivRow = k
    let pivVal = cNormSq(a[k * n + k] ?? C0)
    for (let r = k + 1; r < n; r++) {
      const v = cNormSq(a[r * n + k] ?? C0)
      if (v > pivVal) {
        pivVal = v
        pivRow = r
      }
    }
    if (pivRow !== k) {
      for (let c = k; c < n; c++) {
        const tmp = a[k * n + c] ?? C0
        a[k * n + c] = a[pivRow * n + c] ?? C0
        a[pivRow * n + c] = tmp
      }
      const tb = b[k] ?? C0
      b[k] = b[pivRow] ?? C0
      b[pivRow] = tb
    }
    const diag = a[k * n + k] ?? C1
    const denom = cNormSq(diag)
    const invDiag = c64(diag.re / denom, -diag.im / denom)
    for (let r = k + 1; r < n; r++) {
      const factor = cMul(a[r * n + k] ?? C0, invDiag)
      a[r * n + k] = C0
      for (let c = k + 1; c < n; c++) {
        a[r * n + c] = cSub(a[r * n + c] ?? C0, cMul(factor, a[k * n + c] ?? C0))
      }
      b[r] = cSub(b[r] ?? C0, cMul(factor, b[k] ?? C0))
    }
  }
  const x: C64[] = new Array<C64>(n).fill(C0)
  for (let k = n - 1; k >= 0; k--) {
    let sum = b[k] ?? C0
    for (let j = k + 1; j < n; j++) {
      sum = cSub(sum, cMul(a[k * n + j] ?? C0, x[j] ?? C0))
    }
    const diag = a[k * n + k] ?? C1
    const denom = cNormSq(diag)
    const invDiag = c64(diag.re / denom, -diag.im / denom)
    x[k] = cMul(sum, invDiag)
  }
  return x
}

export function realMatOpNorm(a: Float64Array, rows: number, cols: number): number {
  const gram = new Float64Array(cols * cols)
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < cols; j++) {
      let s = 0
      for (let r = 0; r < rows; r++) {
        s += (a[r * cols + i] ?? 0) * (a[r * cols + j] ?? 0)
      }
      gram[i * cols + j] = s
    }
  }
  const { evals } = symmetricEigen(gram, cols)
  return Math.sqrt(Math.max(0, evals[cols - 1] ?? 0))
}

export function complexOpNorm(a: readonly C64[], n: number): number {
  const ata: C64[] = new Array<C64>(n * n).fill(C0)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let s = C0
      for (let k = 0; k < n; k++) {
        s = cAdd(s, cMul(cConj(a[k * n + i] ?? C0), a[k * n + j] ?? C0))
      }
      ata[i * n + j] = s
    }
  }
  const m = 2 * n
  const rmat = new Float64Array(m * m)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const v = ata[i * n + j] ?? C0
      rmat[i * m + j] = v.re
      rmat[i * m + (n + j)] = -v.im
      rmat[(n + i) * m + j] = v.im
      rmat[(n + i) * m + (n + j)] = v.re
    }
  }
  const { evals } = symmetricEigen(rmat, m)
  return Math.sqrt(Math.max(0, evals[m - 1] ?? 0))
}

// =================================================================================================
// PART 1: EXACT ISOMETRIC {3,4,3,4} 24-CELL & 3D HOROSPHERE MERA DISENTANGLER + ISOMETRY
// =================================================================================================

export interface Part1TS {
  readonly d4RootCount: number
  readonly cell24EdgeCount: number
  readonly w24IsometryErrOp: number
  readonly u24UnitarityErrOp: number
  readonly u24Wf4CommErrFrob: number
  readonly u24NontrivialDistFrob: number
  readonly uw24IsometryErrOp: number
  readonly w24RayleighContractionOk: boolean
  readonly w24OpNormFine: number
  readonly w24OpNormCoarse: number
  readonly w3dIsometryErrOp: number
  readonly v3dIsometryErrOp: number
  readonly wv3dOrthogonalityErrOp: number
  readonly u3dUnitarityErrOp: number
  readonly u3dOh48GroupOrder: number
  readonly u3dOh48MaxCommErrFrob: number
  readonly u3dNontrivialDistFrob: number
  readonly d4C0000: number
  readonly d4C0011: number
  readonly d4Rank4Defect: number
  readonly z3C0000: number
  readonly z3C0011: number
  readonly z3Rank4Defect: number
  readonly causalConeW01Max20: number
  readonly causalConeW02Max20: number
  readonly causalConeW03Max20: number
  readonly causalCone3dVolBound: number
  readonly causalCone4dVolBound: number
  readonly scaleCompression1d20: number
  readonly scaleCompression3d20Log10: number
  readonly scaleCompression4d20Log10: number
  readonly brokenWBadIsometryErrOp: number
  readonly brokenWBadZeroModeGap: number
  readonly brokenWBadAnisoBloch: number
  readonly brokenWBadNormDrift: number
}

export function buildD4Roots(): [number, number, number, number][] {
  const roots: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  return roots
}

export function build3dMeraBlockOperators(
  phiAngle = Math.PI / 7.0,
  perturbW0 = 0.0,
): { w3d: Float64Array; v3d: Float64Array; u3d: C64[] } {
  const invS8 = 1.0 / Math.sqrt(8.0)
  const h8 = new Float64Array(64)
  for (let r = 0; r < 8; r++) {
    const sx = (r & 4) !== 0 ? 1 : -1
    const sy = (r & 2) !== 0 ? 1 : -1
    const sz = (r & 1) !== 0 ? 1 : -1
    const cols = [1, sx, sy, sz, sy * sz, sz * sx, sx * sy, sx * sy * sz]
    for (let c = 0; c < 8; c++) {
      h8[r * 8 + c] = (cols[c] ?? 0) * invS8
    }
  }

  const w3d = new Float64Array(8)
  const v3d = new Float64Array(56)
  for (let r = 0; r < 8; r++) {
    w3d[r] = (h8[r * 8] ?? 0) + (r === 0 ? perturbW0 : 0)
    for (let c = 0; c < 7; c++) {
      v3d[r * 7 + c] = h8[r * 8 + (c + 1)] ?? 0
    }
  }

  // Exact 8x8 cube adjacency matrix A_cube (vertices adjacent iff differing in 1 bit)
  // and exact O_h-covariant unitary disentangler u_3d(phi) = exp(i * phi * A_cube).
  const aCube = new Float64Array(64)
  for (let r1 = 0; r1 < 8; r1++) {
    for (let r2 = 0; r2 < 8; r2++) {
      const diff = r1 ^ r2
      if (diff === 1 || diff === 2 || diff === 4) {
        aCube[r1 * 8 + r2] = 1
      }
    }
  }
  const { evals: evalsC, evecs: evecsC } = symmetricEigen(aCube, 8)
  const u3d: C64[] = new Array<C64>(64).fill(C0)
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      let re = 0
      let im = 0
      for (let k = 0; k < 8; k++) {
        const ang = phiAngle * (evalsC[k] ?? 0)
        const w = (evecsC[i * 8 + k] ?? 0) * (evecsC[j * 8 + k] ?? 0)
        re += Math.cos(ang) * w
        im += Math.sin(ang) * w
      }
      u3d[i * 8 + j] = c64(re, im)
    }
  }

  return { w3d, v3d, u3d }
}

export function buildBrokenOhT1uT2gRotation(phiAngle = Math.PI / 7.0): C64[] {
  const { w3d, v3d } = build3dMeraBlockOperators(phiAngle, 0)
  const cphi = Math.cos(phiAngle)
  const sphi = Math.sin(phiAngle)
  const r7 = new Float64Array(49)
  for (let a = 0; a < 3; a++) {
    r7[a * 7 + a] = cphi
    r7[(3 + a) * 7 + (3 + a)] = cphi
    r7[a * 7 + (3 + a)] = -sphi
    r7[(3 + a) * 7 + a] = sphi
  }
  r7[6 * 7 + 6] = 1.0
  const out: C64[] = new Array<C64>(64).fill(C0)
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      let val = (w3d[i] ?? 0) * (w3d[j] ?? 0)
      for (let a = 0; a < 7; a++) {
        for (let b = 0; b < 7; b++) {
          val += (v3d[i * 7 + a] ?? 0) * (r7[a * 7 + b] ?? 0) * (v3d[j * 7 + b] ?? 0)
        }
      }
      out[i * 8 + j] = c64(val, 0)
    }
  }
  return out
}

export function maxOh48CommErr(u: readonly C64[]): { groupOrder: number; maxErrFrob: number } {
  const perms: readonly [number, number, number][] = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ]
  let count = 0
  let maxErr = 0
  for (const perm of perms) {
    for (let flips = 0; flips < 8; flips++) {
      count++
      const map = new Int32Array(8)
      for (let r = 0; r < 8; r++) {
        const bits = [(r >> 2) & 1, (r >> 1) & 1, r & 1]
        const nb0 = (bits[perm[0]] ?? 0) ^ ((flips >> 2) & 1)
        const nb1 = (bits[perm[1]] ?? 0) ^ ((flips >> 1) & 1)
        const nb2 = (bits[perm[2]] ?? 0) ^ (flips & 1)
        map[r] = (nb0 << 2) | (nb1 << 1) | nb2
      }
      let errSq = 0
      for (let i = 0; i < 8; i++) {
        const mi = map[i] ?? 0
        for (let j = 0; j < 8; j++) {
          const mj = map[j] ?? 0
          errSq += cNormSq(cSub(u[mi * 8 + mj] ?? C0, u[i * 8 + j] ?? C0))
        }
      }
      const err = Math.sqrt(errSq)
      if (err > maxErr) maxErr = err
    }
  }
  return { groupOrder: count, maxErrFrob: maxErr }
}

export function buildBareD4Bloch8x8(kx: number, ky: number, kz: number): C64[] {
  const invS8 = 1.0 / Math.sqrt(8.0)
  const fMat: C64[] = new Array<C64>(64).fill(C0)
  const lamAlias = new Float64Array(8)
  for (let a = 0; a < 8; a++) {
    const ax = (a >> 2) & 1
    const ay = (a >> 1) & 1
    const az = a & 1
    const qx = 0.5 * kx + Math.PI * ax
    const qy = 0.5 * ky + Math.PI * ay
    const qz = 0.5 * kz + Math.PI * az
    const cx = Math.cos(qx)
    const cy = Math.cos(qy)
    const cz = Math.cos(qz)
    lamAlias[a] = (1.0 / 3.0) * (3.0 - cx - cy - cz + (3.0 - cx * cy - cy * cz - cz * cx))
    for (let r = 0; r < 8; r++) {
      const rx = (r >> 2) & 1
      const ry = (r >> 1) & 1
      const rz = r & 1
      const phase = qx * rx + qy * ry + qz * rz
      fMat[a * 8 + r] = c64(Math.cos(phase) * invS8, Math.sin(phase) * invS8)
    }
  }
  const mMat: C64[] = new Array<C64>(64).fill(C0)
  for (let r1 = 0; r1 < 8; r1++) {
    for (let r2 = 0; r2 < 8; r2++) {
      let re = 0
      let im = 0
      for (let a = 0; a < 8; a++) {
        const t = cMul(cConj(fMat[a * 8 + r1] ?? C0), fMat[a * 8 + r2] ?? C0)
        const la = lamAlias[a] ?? 0
        re += t.re * la
        im += t.im * la
      }
      mMat[r1 * 8 + r2] = c64(re, im)
    }
  }
  return mMat
}

export function causalConeStep(w: number): number {
  return Math.floor((w + 3) / 2)
}

export function runPart1TS(opts?: {
  readonly thetaU24?: number
  readonly u24ScalePerturb?: number
  readonly w24ScalePerturb?: number
  readonly w3dPerturb?: number
}): Part1TS {
  const roots = buildD4Roots()
  const a1 = new Float64Array(24 * 24)
  let edgeDouble = 0
  for (let i = 0; i < 24; i++) {
    const ri = roots[i]!
    for (let j = 0; j < 24; j++) {
      const rj = roots[j]!
      const dot = ri[0] * rj[0] + ri[1] * rj[1] + ri[2] * rj[2] + ri[3] * rj[3]
      if (dot === 1) {
        a1[i * 24 + j] = 1
        edgeDouble++
      }
    }
  }
  const cell24EdgeCount = edgeDouble / 2

  const theta = opts?.thetaU24 ?? Math.PI / 9.0
  const u24Scale = opts?.u24ScalePerturb ?? 1.0
  const { evals: evalsA1, evecs: evecsA1 } = symmetricEigen(a1, 24)
  const u24: C64[] = new Array<C64>(24 * 24).fill(C0)
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let re = 0
      let im = 0
      for (let k = 0; k < 24; k++) {
        const ang = theta * (evalsA1[k] ?? 0)
        const w = (evecsA1[i * 24 + k] ?? 0) * (evecsA1[j * 24 + k] ?? 0)
        re += Math.cos(ang) * w
        im += Math.sin(ang) * w
      }
      u24[i * 24 + j] = c64(re * u24Scale, im * u24Scale)
    }
  }

  const u24Err: C64[] = new Array<C64>(24 * 24).fill(C0)
  let u24NontrivialSq = 0
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let s = C0
      for (let k = 0; k < 24; k++) {
        s = cAdd(s, cMul(cConj(u24[k * 24 + i] ?? C0), u24[k * 24 + j] ?? C0))
      }
      const delta = i === j ? C1 : C0
      u24Err[i * 24 + j] = cSub(s, delta)
      u24NontrivialSq += cNormSq(cSub(u24[i * 24 + j] ?? C0, delta))
    }
  }
  const u24UnitarityErrOp = complexOpNorm(u24Err, 24)
  const u24NontrivialDistFrob = Math.sqrt(u24NontrivialSq)

  let commSq = 0
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let lhsRe = 0
      let lhsIm = 0
      let rhsRe = 0
      let rhsIm = 0
      for (let k = 0; k < 24; k++) {
        const uk = u24[i * 24 + k] ?? C0
        const akj = a1[k * 24 + j] ?? 0
        lhsRe += uk.re * akj
        lhsIm += uk.im * akj
        const aik = a1[i * 24 + k] ?? 0
        const ukj = u24[k * 24 + j] ?? C0
        rhsRe += aik * ukj.re
        rhsIm += aik * ukj.im
      }
      const dre = lhsRe - rhsRe
      const dim = lhsIm - rhsIm
      commSq += dre * dre + dim * dim
    }
  }
  const u24Wf4CommErrFrob = Math.sqrt(commSq)

  const w24 = new Float64Array(24 * 5)
  const w24Scale = opts?.w24ScalePerturb ?? 1.0
  const invS24 = w24Scale / Math.sqrt(24.0)
  const invS12 = 1.0 / Math.sqrt(12.0)
  for (let i = 0; i < 24; i++) {
    const ri = roots[i]!
    w24[i * 5] = invS24
    w24[i * 5 + 1] = ri[0] * invS12
    w24[i * 5 + 2] = ri[1] * invS12
    w24[i * 5 + 3] = ri[2] * invS12
    w24[i * 5 + 4] = ri[3] * invS12
  }

  const w24Err = new Float64Array(25)
  for (let a = 0; a < 5; a++) {
    for (let b = 0; b < 5; b++) {
      let s = 0
      for (let i = 0; i < 24; i++) {
        s += (w24[i * 5 + a] ?? 0) * (w24[i * 5 + b] ?? 0)
      }
      w24Err[a * 5 + b] = s - (a === b ? 1 : 0)
    }
  }
  const w24IsometryErrOp = realMatOpNorm(w24Err, 5, 5)

  const uw24: C64[] = new Array<C64>(24 * 5).fill(C0)
  for (let i = 0; i < 24; i++) {
    for (let a = 0; a < 5; a++) {
      let re = 0
      let im = 0
      for (let k = 0; k < 24; k++) {
        const uk = u24[i * 24 + k] ?? C0
        const wka = w24[k * 5 + a] ?? 0
        re += uk.re * wka
        im += uk.im * wka
      }
      uw24[i * 5 + a] = c64(re, im)
    }
  }
  const uw24Err: C64[] = new Array<C64>(25).fill(C0)
  for (let a = 0; a < 5; a++) {
    for (let b = 0; b < 5; b++) {
      let s = C0
      for (let i = 0; i < 24; i++) {
        s = cAdd(s, cMul(cConj(uw24[i * 5 + a] ?? C0), uw24[i * 5 + b] ?? C0))
      }
      uw24Err[a * 5 + b] = cSub(s, a === b ? C1 : C0)
    }
  }
  const uw24IsometryErrOp = complexOpNorm(uw24Err, 5)

  const a1Coarse = new Float64Array(25)
  for (let a = 0; a < 5; a++) {
    for (let b = 0; b < 5; b++) {
      let s = 0
      for (let i = 0; i < 24; i++) {
        const wia = w24[i * 5 + a] ?? 0
        for (let j = 0; j < 24; j++) {
          s += wia * (a1[i * 24 + j] ?? 0) * (w24[j * 5 + b] ?? 0)
        }
      }
      a1Coarse[a * 5 + b] = s
    }
  }
  const { evals: evalsCoarse } = symmetricEigen(a1Coarse, 5)
  const lamMinFine = evalsA1[0] ?? 0
  const lamMaxFine = evalsA1[23] ?? 0
  const w24OpNormFine = Math.max(Math.abs(lamMinFine), Math.abs(lamMaxFine))
  const w24OpNormCoarse = Math.max(Math.abs(evalsCoarse[0] ?? 0), Math.abs(evalsCoarse[4] ?? 0))
  const w24RayleighContractionOk =
    (evalsCoarse[0] ?? 0) >= lamMinFine - 1e-12 &&
    (evalsCoarse[4] ?? 0) <= lamMaxFine + 1e-12 &&
    w24OpNormCoarse <= w24OpNormFine + 1e-12

  const { w3d, v3d, u3d } = build3dMeraBlockOperators(Math.PI / 7.0, opts?.w3dPerturb ?? 0)
  let w3dNormSq = 0
  for (let i = 0; i < 8; i++) w3dNormSq += (w3d[i] ?? 0) * (w3d[i] ?? 0)
  const w3dIsometryErrOp = Math.abs(w3dNormSq - 1.0)

  const v3dErr = new Float64Array(49)
  for (let a = 0; a < 7; a++) {
    for (let b = 0; b < 7; b++) {
      let s = 0
      for (let i = 0; i < 8; i++) {
        s += (v3d[i * 7 + a] ?? 0) * (v3d[i * 7 + b] ?? 0)
      }
      v3dErr[a * 7 + b] = s - (a === b ? 1 : 0)
    }
  }
  const v3dIsometryErrOp = realMatOpNorm(v3dErr, 7, 7)

  let wvSq = 0
  for (let a = 0; a < 7; a++) {
    let s = 0
    for (let i = 0; i < 8; i++) {
      s += (w3d[i] ?? 0) * (v3d[i * 7 + a] ?? 0)
    }
    wvSq += s * s
  }
  const wv3dOrthogonalityErrOp = Math.sqrt(wvSq)

  const u3dErr: C64[] = new Array<C64>(64).fill(C0)
  let u3dNontrivialSq = 0
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      let s = C0
      for (let k = 0; k < 8; k++) {
        s = cAdd(s, cMul(cConj(u3d[k * 8 + i] ?? C0), u3d[k * 8 + j] ?? C0))
      }
      const dIj = i === j ? C1 : C0
      u3dErr[i * 8 + j] = cSub(s, dIj)
      u3dNontrivialSq += cNormSq(cSub(u3d[i * 8 + j] ?? C0, dIj))
    }
  }
  const u3dUnitarityErrOp = complexOpNorm(u3dErr, 8)
  const { groupOrder: u3dOh48GroupOrder, maxErrFrob: u3dOh48MaxCommErrFrob } = maxOh48CommErr(u3d)
  const u3dNontrivialDistFrob = Math.sqrt(u3dNontrivialSq)

  let d4C0000 = 0
  let d4C0011 = 0
  for (const s of [-1, 1]) {
    d4C0000 += (1 / 3) * s ** 4
  }
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      d4C0000 += (1 / 6) * sx ** 4
      d4C0000 += (1 / 6) * sx ** 4
      d4C0011 += (1 / 6) * sx * sx * sy * sy
    }
  }
  const d4Rank4Defect = Math.abs(d4C0000 - 3 * d4C0011)
  const z3C0000 = 2.0
  const z3C0011 = 0.0
  const z3Rank4Defect = Math.abs(z3C0000 - 3 * z3C0011)

  const trackCone = (w0: number): number => {
    let w = w0
    let mx = w
    for (let l = 0; l < N_RG_LAYERS; l++) {
      w = causalConeStep(w)
      if (w > mx) mx = w
    }
    return mx
  }
  const causalConeW01Max20 = trackCone(1)
  const causalConeW02Max20 = trackCone(2)
  const causalConeW03Max20 = trackCone(3)

  const wBad = [0.48, 0.48, 0.48, 0.48, 0.24, 0.24, 0.24, 0.24]
  let wBadNormSq = 0
  for (const x of wBad) wBadNormSq += x * x
  const brokenWBadIsometryErrOp = Math.abs(wBadNormSq - 1.0)
  const evalSBad = (kx: number, ky: number, kz: number): number => {
    const m0 = buildBareD4Bloch8x8(kx, ky, kz)
    let acc = 0
    for (let i = 0; i < 8; i++) {
      const wi = wBad[i] ?? 0
      for (let j = 0; j < 8; j++) {
        acc += wi * (m0[i * 8 + j]?.re ?? 0) * (wBad[j] ?? 0)
      }
    }
    return 4.0 * acc
  }
  const sBad0 = evalSBad(0, 0, 0)
  const kpBad = 0.4
  const dsBadX = evalSBad(kpBad, 0, 0) - sBad0
  const dsBadY = evalSBad(0, kpBad, 0) - sBad0
  const brokenWBadZeroModeGap = sBad0
  const brokenWBadAnisoBloch = Math.abs(dsBadY - dsBadX) / Math.max(1e-15, Math.abs(dsBadY))
  const brokenWBadNormDrift = Math.abs(Math.pow(wBadNormSq, N_RG_LAYERS) - 1.0)

  return {
    d4RootCount: roots.length,
    cell24EdgeCount,
    w24IsometryErrOp,
    u24UnitarityErrOp,
    u24Wf4CommErrFrob,
    u24NontrivialDistFrob,
    uw24IsometryErrOp,
    w24RayleighContractionOk,
    w24OpNormFine,
    w24OpNormCoarse,
    w3dIsometryErrOp,
    v3dIsometryErrOp,
    wv3dOrthogonalityErrOp,
    u3dUnitarityErrOp,
    u3dOh48GroupOrder,
    u3dOh48MaxCommErrFrob,
    u3dNontrivialDistFrob,
    d4C0000,
    d4C0011,
    d4Rank4Defect,
    z3C0000,
    z3C0011,
    z3Rank4Defect,
    causalConeW01Max20,
    causalConeW02Max20,
    causalConeW03Max20,
    causalCone3dVolBound: causalConeW03Max20 ** 3,
    causalCone4dVolBound: causalConeW03Max20 ** 4,
    scaleCompression1d20: 1 << N_RG_LAYERS,
    scaleCompression3d20Log10: 3 * N_RG_LAYERS * Math.LOG10E * Math.LN2,
    scaleCompression4d20Log10: 4 * N_RG_LAYERS * Math.LOG10E * Math.LN2,
    brokenWBadIsometryErrOp,
    brokenWBadZeroModeGap,
    brokenWBadAnisoBloch,
    brokenWBadNormDrift,
  }
}

// =================================================================================================
// PART 2: LIVE 20-SCALE ISOMETRIC SCHUR-MERA RG COMPILER ON 3D D_4 HOROSPHERE VS CUBIC Z^3
// =================================================================================================

export interface OhOrbit {
  readonly a: number
  readonly b: number
  readonly c: number
  readonly mult: number
}

export interface OhLatticeBasis {
  readonly n: number
  readonly half: number
  readonly orbits: readonly OhOrbit[]
}

export function buildOhBasis(n: number): OhLatticeBasis {
  const half = n >> 1
  const counts = new Map<string, { a: number; b: number; c: number; mult: number }>()
  for (let x = 0; x < n; x++) {
    const sx = x <= half ? x : n - x
    for (let y = 0; y < n; y++) {
      const sy = y <= half ? y : n - y
      for (let z = 0; z < n; z++) {
        const sz = z <= half ? z : n - z
        const t = [sx, sy, sz].sort((p, q) => p - q)
        const a = t[0]!
        const b = t[1]!
        const c = t[2]!
        const key = `${a},${b},${c}`
        const cur = counts.get(key)
        if (cur) cur.mult++
        else counts.set(key, { a, b, c, mult: 1 })
      }
    }
  }
  const orbits = Array.from(counts.values()).sort((p, q) =>
    p.a !== q.a ? p.a - q.a : p.b !== q.b ? p.b - q.b : p.c - q.c,
  )
  return { n, half, orbits }
}

export class OhStencilOperator {
  readonly weights: Float64Array

  constructor(weights: Float64Array) {
    this.weights = weights
  }

  eval(basis: OhLatticeBasis, kx: number, ky: number, kz: number): number {
    const h = basis.half + 1
    const cx = new Float64Array(h)
    const cy = new Float64Array(h)
    const cz = new Float64Array(h)
    for (let d = 0; d < h; d++) {
      cx[d] = Math.cos(d * kx)
      cy[d] = Math.cos(d * ky)
      cz[d] = Math.cos(d * kz)
    }
    let s = 0
    const orbits = basis.orbits
    for (let idx = 1; idx < orbits.length; idx++) {
      const w = this.weights[idx] ?? 0
      if (w === 0) continue
      const orb = orbits[idx]!
      const a = orb.a
      const b = orb.b
      const c = orb.c
      const cxa = cx[a] ?? 0
      const cxb = cx[b] ?? 0
      const cxc = cx[c] ?? 0
      const cya = cy[a] ?? 0
      const cyb = cy[b] ?? 0
      const cyc = cy[c] ?? 0
      const cza = cz[a] ?? 0
      const czb = cz[b] ?? 0
      const czc = cz[c] ?? 0
      const permSum =
        cxa * cyb * czc +
        cxa * cyc * czb +
        cxb * cya * czc +
        cxb * cyc * cza +
        cxc * cya * czb +
        cxc * cyb * cza
      const phi = (permSum * orb.mult) / 6.0
      s += -w * (orb.mult - phi)
    }
    return s
  }

  static fromKOrbitValues(basis: OhLatticeBasis, fK: Float64Array): OhStencilOperator {
    const n = basis.n
    const half = basis.half
    const invN3 = 1.0 / (n * n * n)
    const twoPiOverN = (2.0 * Math.PI) / n
    const orbits = basis.orbits
    const numOrb = orbits.length

    // Precompute cos(2*pi*d*m / N) for d, m in 0..half
    const cosGrid = new Float64Array((half + 1) * (half + 1))
    for (let m = 0; m <= half; m++) {
      for (let d = 0; d <= half; d++) {
        cosGrid[m * (half + 1) + d] = Math.cos(twoPiOverN * m * d)
      }
    }
    const stride = half + 1

    const weights = new Float64Array(numOrb)
    for (let sIdx = 0; sIdx < numOrb; sIdx++) {
      const sOrb = orbits[sIdx]!
      const sa = sOrb.a
      const sb = sOrb.b
      const sc = sOrb.c
      let acc = 0
      for (let qIdx = 0; qIdx < numOrb; qIdx++) {
        const fval = fK[qIdx] ?? 0
        if (fval === 0) continue
        const qOrb = orbits[qIdx]!
        const qax = qOrb.a * stride
        const qby = qOrb.b * stride
        const qcz = qOrb.c * stride
        const permSum =
          (cosGrid[qax + sa] ?? 0) * (cosGrid[qby + sb] ?? 0) * (cosGrid[qcz + sc] ?? 0) +
          (cosGrid[qax + sa] ?? 0) * (cosGrid[qby + sc] ?? 0) * (cosGrid[qcz + sb] ?? 0) +
          (cosGrid[qax + sb] ?? 0) * (cosGrid[qby + sa] ?? 0) * (cosGrid[qcz + sc] ?? 0) +
          (cosGrid[qax + sb] ?? 0) * (cosGrid[qby + sc] ?? 0) * (cosGrid[qcz + sa] ?? 0) +
          (cosGrid[qax + sc] ?? 0) * (cosGrid[qby + sa] ?? 0) * (cosGrid[qcz + sb] ?? 0) +
          (cosGrid[qax + sc] ?? 0) * (cosGrid[qby + sb] ?? 0) * (cosGrid[qcz + sa] ?? 0)
        // (q.mult / s.mult) * (s.mult / 6) * permSum = (q.mult / 6) * permSum
        acc += fval * ((qOrb.mult / 6.0) * permSum)
      }
      weights[sIdx] = acc * invN3
    }
    let offSum = 0
    for (let sIdx = 1; sIdx < numOrb; sIdx++) {
      offSum += (weights[sIdx] ?? 0) * (orbits[sIdx]!.mult)
    }
    weights[0] = -offSum
    return new OhStencilOperator(weights)
  }

  exactLowKMoments(basis: OhLatticeBasis): { cIr: number; alphaO2: number; betaAnisoO2: number } {
    let m2Sum = 0
    let m4Xxxx = 0
    let m4Xxyy = 0
    for (let idx = 1; idx < basis.orbits.length; idx++) {
      const negW = -(this.weights[idx] ?? 0)
      if (negW === 0) continue
      const orb = basis.orbits[idx]!
      const a2 = orb.a * orb.a
      const b2 = orb.b * orb.b
      const c2 = orb.c * orb.c
      const mult = orb.mult
      m2Sum += negW * mult * ((a2 + b2 + c2) / 3.0)
      m4Xxxx += negW * mult * ((a2 * a2 + b2 * b2 + c2 * c2) / 3.0)
      m4Xxyy += negW * mult * ((a2 * b2 + b2 * c2 + c2 * a2) / 3.0)
    }
    const cIrSq = 0.5 * m2Sum
    const cIr = Math.sqrt(Math.max(0, cIrSq))
    const denom = Math.max(1e-30, cIrSq)
    const alphaO2 = -m4Xxyy / (8.0 * denom)
    const betaAnisoO2 = -(m4Xxxx - 3.0 * m4Xxyy) / (24.0 * denom)
    return { cIr, alphaO2, betaAnisoO2 }
  }

  truncationError(basis: OhLatticeBasis, chi: number): number {
    const channelSq: number[] = []
    let totalSq = 0
    for (let idx = 1; idx < basis.orbits.length; idx++) {
      const w = this.weights[idx] ?? 0
      const e = w * w * basis.orbits[idx]!.mult
      channelSq.push(e)
      totalSq += e
    }
    if (totalSq <= 0) return 0
    channelSq.sort((a, b) => b - a)
    let discarded = 0
    for (let i = chi; i < channelSq.length; i++) discarded += channelSq[i] ?? 0
    return Math.sqrt(Math.max(0, discarded / totalSq))
  }
}

export function bareD4Operator(basis: OhLatticeBasis, axialDiagRatioPerturb = 1.0): OhStencilOperator {
  const weights = new Float64Array(basis.orbits.length)
  for (let idx = 0; idx < basis.orbits.length; idx++) {
    const o = basis.orbits[idx]!
    if (o.a === 0 && o.b === 0 && o.c === 1) {
      weights[idx] = (-0.5 / 3.0) * axialDiagRatioPerturb
    } else if (o.a === 0 && o.b === 1 && o.c === 1) {
      weights[idx] = -0.5 / 6.0
    }
  }
  let off = 0
  for (let i = 1; i < weights.length; i++) off += (weights[i] ?? 0) * basis.orbits[i]!.mult
  weights[0] = -off
  return new OhStencilOperator(weights)
}

export function bareZ3Operator(basis: OhLatticeBasis): OhStencilOperator {
  const weights = new Float64Array(basis.orbits.length)
  for (let idx = 0; idx < basis.orbits.length; idx++) {
    const o = basis.orbits[idx]!
    if (o.a === 0 && o.b === 0 && o.c === 1) {
      weights[idx] = -0.5
    }
  }
  let off = 0
  for (let i = 1; i < weights.length; i++) off += (weights[i] ?? 0) * basis.orbits[i]!.mult
  weights[0] = -off
  return new OhStencilOperator(weights)
}

export function exactBlockSchurMeraEval(
  op: OhStencilOperator,
  basis: OhLatticeBasis,
  w3d: Float64Array,
  v3d: Float64Array,
  u3d: readonly C64[],
  kx: number,
  ky: number,
  kz: number,
  kappa = KAPPA_OPT,
): { sNext: number; disInvErr: number } {
  const invS8 = 1.0 / Math.sqrt(8.0)
  const fMat: C64[] = new Array<C64>(64).fill(C0)
  const lamAlias = new Float64Array(8)
  for (let a = 0; a < 8; a++) {
    const ax = (a >> 2) & 1
    const ay = (a >> 1) & 1
    const az = a & 1
    const qx = 0.5 * kx + Math.PI * ax
    const qy = 0.5 * ky + Math.PI * ay
    const qz = 0.5 * kz + Math.PI * az
    lamAlias[a] = op.eval(basis, qx, qy, qz)
    for (let r = 0; r < 8; r++) {
      const rx = (r >> 2) & 1
      const ry = (r >> 1) & 1
      const rz = r & 1
      const phase = qx * rx + qy * ry + qz * rz
      fMat[a * 8 + r] = c64(Math.cos(phase) * invS8, Math.sin(phase) * invS8)
    }
  }

  const mMat: C64[] = new Array<C64>(64).fill(C0)
  for (let r1 = 0; r1 < 8; r1++) {
    for (let r2 = 0; r2 < 8; r2++) {
      let re = 0
      let im = 0
      for (let a = 0; a < 8; a++) {
        const t = cMul(cConj(fMat[a * 8 + r1] ?? C0), fMat[a * 8 + r2] ?? C0)
        const la = lamAlias[a] ?? 0
        re += t.re * la
        im += t.im * la
      }
      mMat[r1 * 8 + r2] = c64(re, im)
    }
  }

  const schurOf = (mat: readonly C64[]): number => {
    let aRe = 0
    for (let i = 0; i < 8; i++) {
      const wi = w3d[i] ?? 0
      for (let j = 0; j < 8; j++) {
        aRe += (mat[i * 8 + j]?.re ?? 0) * wi * (w3d[j] ?? 0)
      }
    }
    const bVec: C64[] = new Array<C64>(7).fill(C0)
    for (let p = 0; p < 7; p++) {
      let re = 0
      let im = 0
      for (let i = 0; i < 8; i++) {
        const wi = w3d[i] ?? 0
        for (let j = 0; j < 8; j++) {
          const w = wi * (v3d[j * 7 + p] ?? 0)
          const m = mat[i * 8 + j] ?? C0
          re += m.re * w
          im += m.im * w
        }
      }
      bVec[p] = c64(re, im)
    }
    const dMat: C64[] = new Array<C64>(49).fill(C0)
    for (let p = 0; p < 7; p++) {
      for (let q = 0; q < 7; q++) {
        let re = 0
        let im = 0
        for (let i = 0; i < 8; i++) {
          const vip = v3d[i * 7 + p] ?? 0
          for (let j = 0; j < 8; j++) {
            const w = vip * (v3d[j * 7 + q] ?? 0)
            const m = mat[i * 8 + j] ?? C0
            re += m.re * w
            im += m.im * w
          }
        }
        dMat[p * 7 + q] = c64(re, im)
      }
    }
    const rhs = bVec.map((z) => cConj(z))
    const x = solveComplexLinear(dMat, rhs, 7)
    let quadRe = 0
    for (let p = 0; p < 7; p++) {
      quadRe += cMul(bVec[p] ?? C0, x[p] ?? C0).re
    }
    return aRe - quadRe
  }

  const tmp: C64[] = new Array<C64>(64).fill(C0)
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      let s = C0
      for (let k = 0; k < 8; k++) {
        s = cAdd(s, cMul(cConj(u3d[k * 8 + i] ?? C0), mMat[k * 8 + j] ?? C0))
      }
      tmp[i * 8 + j] = s
    }
  }
  const mTilde: C64[] = new Array<C64>(64).fill(C0)
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      let s = C0
      for (let k = 0; k < 8; k++) {
        s = cAdd(s, cMul(tmp[i * 8 + k] ?? C0, u3d[k * 8 + j] ?? C0))
      }
      mTilde[i * 8 + j] = s
    }
  }

  const sRaw = schurOf(mMat)
  const sDis = schurOf(mTilde)
  const disInvErr = Math.abs(sDis - sRaw)
  const sNext = (4.0 * sDis) / (1.0 + (4.0 * sDis) / kappa)
  return { sNext, disInvErr }
}

export function rgStepOperator(
  op: OhStencilOperator,
  basis: OhLatticeBasis,
  w3d: Float64Array,
  v3d: Float64Array,
  u3d: readonly C64[],
  kappa = KAPPA_OPT,
): { nextOp: OhStencilOperator; maxDisInvErr: number } {
  const twoPiOverN = (2.0 * Math.PI) / basis.n
  const fK = new Float64Array(basis.orbits.length)
  let maxDisInvErr = 0
  for (let qIdx = 1; qIdx < basis.orbits.length; qIdx++) {
    const q = basis.orbits[qIdx]!
    const { sNext, disInvErr } = exactBlockSchurMeraEval(
      op,
      basis,
      w3d,
      v3d,
      u3d,
      twoPiOverN * q.a,
      twoPiOverN * q.b,
      twoPiOverN * q.c,
      kappa,
    )
    fK[qIdx] = sNext
    if (disInvErr > maxDisInvErr) maxDisInvErr = disInvErr
  }
  return { nextOp: OhStencilOperator.fromKOrbitValues(basis, fK), maxDisInvErr }
}

export interface ScaleRowTS {
  readonly layer: number
  readonly scaleFactor: number
  readonly cIr: number
  readonly cProbePi4: number
  readonly alphaO2: number
  readonly betaAnisoO2: number
  readonly finiteKAniso: number
  readonly coulombR3Aniso: number
  readonly coulombGaussRes: number
  readonly epsTruncChi4: number
  readonly epsTruncChi8: number
  readonly epsTruncChi16: number
  readonly stepDeltaLinf: number
  readonly disentanglerInvErr: number
}

export function measureCoulombR3Anisotropy(
  op: OhStencilOperator,
  basis: OhLatticeBasis,
  l: number,
): { relAniso: number; maxGaussRes: number } {
  const n3 = l * l * l
  const invN3 = 1.0 / n3
  const twoPi = (2.0 * Math.PI) / l
  const cosTab = new Float64Array(l * l)
  for (let a = 0; a < l; a++) {
    for (let b = 0; b < l; b++) {
      cosTab[a * l + b] = Math.cos(twoPi * a * b)
    }
  }

  // Evaluate S(K) on unique (kx, ky, kz) via O_h symmetry cache for speed
  const half = l >> 1
  const stride = half + 1
  const symCache = new Float64Array(stride * stride * stride)
  for (let a = 0; a <= half; a++) {
    for (let b = a; b <= half; b++) {
      for (let c = b; c <= half; c++) {
        if (a === 0 && b === 0 && c === 0) continue
        const lam = op.eval(basis, twoPi * a, twoPi * b, twoPi * c) / C_STAR_SQ
        symCache[(a * stride + b) * stride + c] = lam
      }
    }
  }

  const gHat = new Float64Array(n3)
  let maxGaussRes = 0
  for (let kx = 0; kx < l; kx++) {
    const sx = kx <= half ? kx : l - kx
    for (let ky = 0; ky < l; ky++) {
      const sy = ky <= half ? ky : l - ky
      for (let kz = 0; kz < l; kz++) {
        if (kx === 0 && ky === 0 && kz === 0) continue
        const sz = kz <= half ? kz : l - kz
        let a = sx
        let b = sy
        let c = sz
        if (a > b) {
          const t = a
          a = b
          b = t
        }
        if (b > c) {
          const t = b
          b = c
          c = t
        }
        if (a > b) {
          const t = a
          a = b
          b = t
        }
        const lam = symCache[(a * stride + b) * stride + c] ?? 1
        const idx = (kx * l + ky) * l + kz
        const gh = invN3 / lam
        gHat[idx] = gh
        const res = Math.abs(lam * gh - invN3)
        if (res > maxGaussRes) maxGaussRes = res
      }
    }
  }

  const evalG = (rx: number, ry: number, rz: number): number => {
    let s = 0
    for (let kx = 0; kx < l; kx++) {
      const cx = cosTab[rx * l + kx] ?? 0
      for (let ky = 0; ky < l; ky++) {
        const cxy = cx * (cosTab[ry * l + ky] ?? 0)
        const base = (kx * l + ky) * l
        for (let kz = 0; kz < l; kz++) {
          s += (gHat[base + kz] ?? 0) * cxy * (cosTab[rz * l + kz] ?? 0)
        }
      }
    }
    return 4.0 * Math.PI * s + MADELUNG_SC / l
  }

  const phiAxis = evalG(3, 0, 0)
  const phiOff = evalG(2, 2, 1)
  const relAniso = Math.abs(phiAxis - phiOff) / Math.max(1e-12, Math.abs(phiAxis))
  return { relAniso, maxGaussRes }
}

function measureScaleRowTS(
  layer: number,
  op: OhStencilOperator,
  prevOp: OhStencilOperator | null,
  basis: OhLatticeBasis,
  coulL: number,
  disInvErr: number,
): ScaleRowTS {
  const { cIr, alphaO2, betaAnisoO2 } = op.exactLowKMoments(basis)
  const kp = Math.PI / 4.0
  const cProbePi4 = Math.sqrt(Math.max(0, op.eval(basis, kp, 0, 0))) / kp
  const km = 0.6
  const kd = km / Math.sqrt(3.0)
  const finiteKAniso = Math.abs(op.eval(basis, km, 0, 0) - op.eval(basis, kd, kd, kd)) / (C_STAR_SQ * km * km)
  const { relAniso: coulombR3Aniso, maxGaussRes: coulombGaussRes } = measureCoulombR3Anisotropy(op, basis, coulL)

  let stepDeltaLinf = 0
  if (prevOp) {
    let maxDiff = 0
    let maxRef = 1e-15
    for (let i = 0; i < op.weights.length; i++) {
      const a = op.weights[i] ?? 0
      const b = prevOp.weights[i] ?? 0
      const d = Math.abs(a - b)
      if (d > maxDiff) maxDiff = d
      if (Math.abs(a) > maxRef) maxRef = Math.abs(a)
    }
    stepDeltaLinf = maxDiff / maxRef
  }

  return {
    layer,
    scaleFactor: 1 << layer,
    cIr,
    cProbePi4,
    alphaO2,
    betaAnisoO2,
    finiteKAniso,
    coulombR3Aniso,
    coulombGaussRes,
    epsTruncChi4: op.truncationError(basis, 4),
    epsTruncChi8: op.truncationError(basis, 8),
    epsTruncChi16: op.truncationError(basis, 16),
    stepDeltaLinf,
    disentanglerInvErr: disInvErr,
  }
}

export interface Part2TS {
  readonly nRgGrid: number
  readonly ohOrbitCount: number
  readonly basisRoundtripErr: number
  readonly cStarExact: number
  readonly kappaOpt: number
  readonly d4Flow: readonly ScaleRowTS[]
  readonly z3RgFlow: readonly ScaleRowTS[]
  readonly z3BarePersistentBeta: number
  readonly z3BareFiniteKAniso: number
  readonly z3BareCoulombR3Aniso: number
  readonly d4MaxO2AnisoAll20: number
  readonly d4MaxDisentanglerInvErr: number
  readonly d4CoulombR3GainOverZ3Bare: number
  readonly sameScaleN0CoulombGain: number
  readonly sameScaleN1CoulombGain: number
  readonly sameScaleN2CoulombGain: number
  readonly sameScaleN1BetaGain: number
  readonly d4Snapshots: ReadonlyMap<number, OhStencilOperator>
  readonly z3BareOperator: OhStencilOperator
  readonly basis: OhLatticeBasis
}

export function runPart2TS(nRgGrid: number, kappa = KAPPA_OPT): Part2TS {
  const basis = buildOhBasis(nRgGrid)
  const { w3d, v3d, u3d } = build3dMeraBlockOperators()

  const d4_0 = bareD4Operator(basis)
  const twoPi = (2.0 * Math.PI) / nRgGrid
  const fTest = new Float64Array(basis.orbits.length)
  for (let i = 0; i < basis.orbits.length; i++) {
    const o = basis.orbits[i]!
    fTest[i] = d4_0.eval(basis, twoPi * o.a, twoPi * o.b, twoPi * o.c)
  }
  const d4Rt = OhStencilOperator.fromKOrbitValues(basis, fTest)
  let basisRoundtripErr = 0
  for (let i = 0; i < d4_0.weights.length; i++) {
    const d = Math.abs((d4_0.weights[i] ?? 0) - (d4Rt.weights[i] ?? 0))
    if (d > basisRoundtripErr) basisRoundtripErr = d
  }

  const z3_0 = bareZ3Operator(basis)
  const d4Flow: ScaleRowTS[] = []
  const z3RgFlow: ScaleRowTS[] = []
  const d4Snapshots = new Map<number, OhStencilOperator>()

  let curD4 = d4_0
  let curZ3 = z3_0
  let maxO2D4 = 0
  let maxDisErr = 0

  for (let layer = 0; layer <= N_RG_LAYERS; layer++) {
    let nextD4 = curD4
    let disErrD4 = 0
    let nextZ3 = curZ3
    let disErrZ3 = 0
    if (layer > 0) {
      const rd = rgStepOperator(curD4, basis, w3d, v3d, u3d, kappa)
      nextD4 = rd.nextOp
      disErrD4 = rd.maxDisInvErr
      const rz = rgStepOperator(curZ3, basis, w3d, v3d, u3d, kappa)
      nextZ3 = rz.nextOp
      disErrZ3 = rz.maxDisInvErr
    }

    const rowD4 = measureScaleRowTS(layer, nextD4, layer === 0 ? null : curD4, basis, nRgGrid, disErrD4)
    const rowZ3 = measureScaleRowTS(layer, nextZ3, layer === 0 ? null : curZ3, basis, nRgGrid, disErrZ3)
    if (Math.abs(rowD4.betaAnisoO2) > maxO2D4) maxO2D4 = Math.abs(rowD4.betaAnisoO2)
    if (disErrD4 > maxDisErr) maxDisErr = disErrD4
    if (disErrZ3 > maxDisErr) maxDisErr = disErrZ3

    if (layer === 0 || layer === 1 || layer === 2 || layer === 5 || layer === 10 || layer === 20) {
      d4Snapshots.set(layer, nextD4)
    }

    d4Flow.push(rowD4)
    z3RgFlow.push(rowZ3)
    curD4 = nextD4
    curZ3 = nextZ3
  }

  const z3BareRow = z3RgFlow[0]!
  const d4FinalRow = d4Flow[N_RG_LAYERS]!

  return {
    nRgGrid,
    ohOrbitCount: basis.orbits.length,
    basisRoundtripErr,
    cStarExact: C_STAR,
    kappaOpt: kappa,
    d4Flow,
    z3RgFlow,
    z3BarePersistentBeta: z3BareRow.betaAnisoO2,
    z3BareFiniteKAniso: z3BareRow.finiteKAniso,
    z3BareCoulombR3Aniso: z3BareRow.coulombR3Aniso,
    d4MaxO2AnisoAll20: maxO2D4,
    d4MaxDisentanglerInvErr: maxDisErr,
    d4CoulombR3GainOverZ3Bare: z3BareRow.coulombR3Aniso / Math.max(1e-15, d4FinalRow.coulombR3Aniso),
    sameScaleN0CoulombGain: z3RgFlow[0]!.coulombR3Aniso / Math.max(1e-15, d4Flow[0]!.coulombR3Aniso),
    sameScaleN1CoulombGain: z3RgFlow[1]!.coulombR3Aniso / Math.max(1e-15, d4Flow[1]!.coulombR3Aniso),
    sameScaleN2CoulombGain: z3RgFlow[2]!.coulombR3Aniso / Math.max(1e-15, d4Flow[2]!.coulombR3Aniso),
    sameScaleN1BetaGain: Math.abs(z3RgFlow[1]!.betaAnisoO2) / Math.max(1e-15, Math.abs(d4Flow[1]!.betaAnisoO2)),
    d4Snapshots,
    z3BareOperator: z3_0,
    basis,
  }
}

// =================================================================================================
// PART 3A: SEAMLESS RG-COMPILED 3D HOROSPHERE HYDROGEN SPECTRUM (1s, 2s, 2p)
// =================================================================================================

export interface HydrogenRowTS {
  readonly label: string
  readonly rgLayer: number
  readonly l: number
  readonly e1s: number
  readonly e2s: number
  readonly e2p: number
  readonly ratio2pOver1s: number
  readonly ratio2sOver1s: number
  readonly bohrRatioErr2p: number
  readonly splitting2s2pRel: number
  readonly res1s: number
  readonly res2s: number
  readonly res2p: number
}

function buildDctEven(l: number): Float64Array {
  const m = (l >> 1) + 1
  const twoPi = (2.0 * Math.PI) / l
  const c = new Float64Array(m * m)
  for (let k = 0; k < m; k++) {
    const ak = k === 0 || k === m - 1 ? 1.0 : 2.0
    for (let x = 0; x < m; x++) {
      const ax = x === 0 || x === m - 1 ? 1.0 : 2.0
      c[k * m + x] = Math.sqrt((ak * ax) / l) * Math.cos(twoPi * k * x)
    }
  }
  return c
}

function buildDstOdd(l: number): Float64Array {
  const mo = (l >> 1) - 1
  const twoPi = (2.0 * Math.PI) / l
  const scale = Math.sqrt(4.0 / l)
  const s = new Float64Array(mo * mo)
  for (let k = 0; k < mo; k++) {
    for (let x = 0; x < mo; x++) {
      s[k * mo + x] = scale * Math.sin(twoPi * (k + 1) * (x + 1))
    }
  }
  return s
}

function apply3dSepInto(
  inp: Float64Array,
  mx: Float64Array,
  nx: number,
  my: Float64Array,
  ny: number,
  mz: Float64Array,
  nz: number,
  t1: Float64Array,
  t2: Float64Array,
  out: Float64Array,
): void {
  for (let ix = 0; ix < nx; ix++) {
    for (let iy = 0; iy < ny; iy++) {
      const base = (ix * ny + iy) * nz
      for (let oz = 0; oz < nz; oz++) {
        let s = 0
        const zOff = oz * nz
        for (let iz = 0; iz < nz; iz++) {
          s += (mz[zOff + iz] ?? 0) * (inp[base + iz] ?? 0)
        }
        t1[base + oz] = s
      }
    }
  }
  for (let ix = 0; ix < nx; ix++) {
    for (let oz = 0; oz < nz; oz++) {
      for (let oy = 0; oy < ny; oy++) {
        let s = 0
        const yOff = oy * ny
        for (let iy = 0; iy < ny; iy++) {
          s += (my[yOff + iy] ?? 0) * (t1[(ix * ny + iy) * nz + oz] ?? 0)
        }
        t2[(ix * ny + oy) * nz + oz] = s
      }
    }
  }
  for (let oy = 0; oy < ny; oy++) {
    for (let oz = 0; oz < nz; oz++) {
      for (let ox = 0; ox < nx; ox++) {
        let s = 0
        const xOff = ox * nx
        for (let ix = 0; ix < nx; ix++) {
          s += (mx[xOff + ix] ?? 0) * (t2[(ix * ny + oy) * nz + oz] ?? 0)
        }
        out[(ox * ny + oy) * nz + oz] = s
      }
    }
  }
}

function apply3dSep(
  inp: Float64Array,
  mx: Float64Array,
  nx: number,
  my: Float64Array,
  ny: number,
  mz: Float64Array,
  nz: number,
): Float64Array {
  const nTot = nx * ny * nz
  const t1 = new Float64Array(nTot)
  const t2 = new Float64Array(nTot)
  const out = new Float64Array(nTot)
  apply3dSepInto(inp, mx, nx, my, ny, mz, nz, t1, t2, out)
  return out
}

export function lanczosLowest(
  dim: number,
  kWant: number,
  maxIter: number,
  v0In: Float64Array,
  matvec: (v: Float64Array) => Float64Array,
): { ev: number; vec: Float64Array; res: number }[] {
  const steps = Math.min(maxIter, dim)
  const qBasis: Float64Array[] = []
  const alpha = new Float64Array(steps)
  const beta = new Float64Array(steps)

  const v0 = new Float64Array(v0In)
  let n0Sq = 0
  for (let i = 0; i < dim; i++) n0Sq += (v0[i] ?? 0) * (v0[i] ?? 0)
  const invN0 = 1.0 / Math.sqrt(n0Sq)
  for (let i = 0; i < dim; i++) v0[i] = (v0[i] ?? 0) * invN0
  qBasis.push(v0)

  let mActual = 0
  for (let j = 0; j < steps; j++) {
    mActual = j + 1
    const qj = qBasis[j]!
    const w = matvec(qj)
    if (j > 0) {
      const bPrev = beta[j - 1] ?? 0
      const qPrev = qBasis[j - 1]!
      for (let i = 0; i < dim; i++) w[i] = (w[i] ?? 0) - bPrev * (qPrev[i] ?? 0)
    }
    let aj = 0
    for (let i = 0; i < dim; i++) aj += (w[i] ?? 0) * (qj[i] ?? 0)
    alpha[j] = aj
    for (let i = 0; i < dim; i++) w[i] = (w[i] ?? 0) - aj * (qj[i] ?? 0)
    for (let pass = 0; pass < 2; pass++) {
      for (const qk of qBasis) {
        let dot = 0
        for (let i = 0; i < dim; i++) dot += (w[i] ?? 0) * (qk[i] ?? 0)
        for (let i = 0; i < dim; i++) w[i] = (w[i] ?? 0) - dot * (qk[i] ?? 0)
      }
    }
    let bjSq = 0
    for (let i = 0; i < dim; i++) bjSq += (w[i] ?? 0) * (w[i] ?? 0)
    const bj = Math.sqrt(bjSq)
    if (j + 1 < steps) {
      if (bj < 1e-13) break
      beta[j] = bj
      const invBj = 1.0 / bj
      for (let i = 0; i < dim; i++) w[i] = (w[i] ?? 0) * invBj
      qBasis.push(w)
    }
  }

  const tMat = new Float64Array(mActual * mActual)
  for (let j = 0; j < mActual; j++) {
    tMat[j * mActual + j] = alpha[j] ?? 0
    if (j + 1 < mActual) {
      const bj = beta[j] ?? 0
      tMat[j * mActual + (j + 1)] = bj
      tMat[(j + 1) * mActual + j] = bj
    }
  }
  const { evals, evecs } = symmetricEigen(tMat, mActual)

  const out: { ev: number; vec: Float64Array; res: number }[] = []
  for (let idx = 0; idx < Math.min(kWant, mActual); idx++) {
    const ev = evals[idx] ?? 0
    const psi = new Float64Array(dim)
    for (let j = 0; j < mActual; j++) {
      const cj = evecs[j * mActual + idx] ?? 0
      const qj = qBasis[j]!
      for (let i = 0; i < dim; i++) psi[i] = (psi[i] ?? 0) + cj * (qj[i] ?? 0)
    }
    const hpsi = matvec(psi)
    let resSq = 0
    for (let i = 0; i < dim; i++) {
      const r = (hpsi[i] ?? 0) - ev * (psi[i] ?? 0)
      resSq += r * r
    }
    out.push({ ev, vec: psi, res: Math.sqrt(resSq) })
  }
  return out
}

export function solveRgHydrogenSpectrumTS(
  label: string,
  rgLayer: number,
  op: OhStencilOperator,
  basis: OhLatticeBasis,
  l: number,
  gCoulomb = G_COULOMB_LAT,
): HydrogenRowTS {
  const m = (l >> 1) + 1
  const mo = (l >> 1) - 1
  const twoPi = (2.0 * Math.PI) / l
  const cMat = buildDctEven(l)
  const sMat = buildDstOdd(l)

  const dimEee = m * m * m
  const lamCache = new Float64Array(dimEee)
  for (let a = 0; a < m; a++) {
    const pa = twoPi * a
    for (let b = a; b < m; b++) {
      const pb = twoPi * b
      for (let c = b; c < m; c++) {
        if (a === 0 && b === 0 && c === 0) continue
        lamCache[(a * m + b) * m + c] = op.eval(basis, pa, pb, twoPi * c) / C_STAR_SQ
      }
    }
  }
  const lookupLam = (kx: number, ky: number, kz: number): number => {
    let a = kx
    let b = ky
    let c = kz
    if (a > b) {
      const t = a
      a = b
      b = t
    }
    if (b > c) {
      const t = b
      b = c
      c = t
    }
    if (a > b) {
      const t = a
      a = b
      b = t
    }
    return lamCache[(a * m + b) * m + c] ?? 1
  }

  const tEee = new Float64Array(dimEee)
  const gHatEee = new Float64Array(dimEee)
  const invN3 = 1.0 / (l * l * l)
  for (let kx = 0; kx < m; kx++) {
    for (let ky = 0; ky < m; ky++) {
      for (let kz = 0; kz < m; kz++) {
        if (kx === 0 && ky === 0 && kz === 0) continue
        const lam = lookupLam(kx, ky, kz)
        const idx = (kx * m + ky) * m + kz
        tEee[idx] = 0.5 * lam
        gHatEee[idx] = invN3 / lam
      }
    }
  }

  const dimOee = mo * m * m
  const tOee = new Float64Array(dimOee)
  for (let kx = 0; kx < mo; kx++) {
    for (let ky = 0; ky < m; ky++) {
      for (let kz = 0; kz < m; kz++) {
        const lam = lookupLam(kx + 1, ky, kz)
        tOee[(kx * m + ky) * m + kz] = 0.5 * lam
      }
    }
  }

  const multG = new Float64Array(dimEee)
  const lPow = Math.pow(l, 1.5)
  for (let kx = 0; kx < m; kx++) {
    const ax = kx === 0 || kx === m - 1 ? 1.0 : 2.0
    for (let ky = 0; ky < m; ky++) {
      const ay = ky === 0 || ky === m - 1 ? 1.0 : 2.0
      for (let kz = 0; kz < m; kz++) {
        const az = kz === 0 || kz === m - 1 ? 1.0 : 2.0
        const idx = (kx * m + ky) * m + kz
        multG[idx] = (gHatEee[idx] ?? 0) * Math.sqrt(ax * ay * az) * lPow
      }
    }
  }
  const gScaled = apply3dSep(multG, cMat, m, cMat, m, cMat, m)
  const vEee = new Float64Array(dimEee)
  for (let x = 0; x < m; x++) {
    const ax = x === 0 || x === m - 1 ? 1.0 : 2.0
    for (let y = 0; y < m; y++) {
      const ay = y === 0 || y === m - 1 ? 1.0 : 2.0
      for (let z = 0; z < m; z++) {
        const az = z === 0 || z === m - 1 ? 1.0 : 2.0
        const idx = (x * m + y) * m + z
        const gVal = (gScaled[idx] ?? 0) / Math.sqrt(ax * ay * az)
        const phi = 4.0 * Math.PI * gVal + MADELUNG_SC / l
        vEee[idx] = -gCoulomb * phi
      }
    }
  }

  const vOee = new Float64Array(dimOee)
  for (let x = 0; x < mo; x++) {
    for (let y = 0; y < m; y++) {
      for (let z = 0; z < m; z++) {
        vOee[(x * m + y) * m + z] = vEee[((x + 1) * m + y) * m + z] ?? 0
      }
    }
  }

  const v0A1g = new Float64Array(dimEee)
  const wSqrt = new Float64Array(dimEee)
  for (let x = 0; x < m; x++) {
    const ax = x === 0 || x === m - 1 ? 1.0 : 2.0
    for (let y = 0; y < m; y++) {
      const ay = y === 0 || y === m - 1 ? 1.0 : 2.0
      for (let z = 0; z < m; z++) {
        const az = z === 0 || z === m - 1 ? 1.0 : 2.0
        const idx = (x * m + y) * m + z
        const ws = Math.sqrt(ax * ay * az)
        wSqrt[idx] = ws
        const r = Math.sqrt(x * x + y * y + z * z)
        v0A1g[idx] = ws * (Math.exp(-0.5 * r) + 0.5 * Math.exp(-0.25 * r))
      }
    }
  }

  const symOrig = new Float64Array(dimEee)
  const symA1g = (v: Float64Array): void => {
    symOrig.set(v)
    for (let x = 0; x < m; x++) {
      for (let y = 0; y < m; y++) {
        for (let z = 0; z < m; z++) {
          const i0 = (x * m + y) * m + z
          const i1 = (x * m + z) * m + y
          const i2 = (y * m + x) * m + z
          const i3 = (y * m + z) * m + x
          const i4 = (z * m + x) * m + y
          const i5 = (z * m + y) * m + x
          const acc =
            (symOrig[i0] ?? 0) / (wSqrt[i0] ?? 1) +
            (symOrig[i1] ?? 0) / (wSqrt[i1] ?? 1) +
            (symOrig[i2] ?? 0) / (wSqrt[i2] ?? 1) +
            (symOrig[i3] ?? 0) / (wSqrt[i3] ?? 1) +
            (symOrig[i4] ?? 0) / (wSqrt[i4] ?? 1) +
            (symOrig[i5] ?? 0) / (wSqrt[i5] ?? 1)
          v[i0] = (acc / 6.0) * (wSqrt[i0] ?? 1)
        }
      }
    }
  }

  const lanczosIters = l >= 24 ? 145 : 100
  const scr1 = new Float64Array(dimEee)
  const scr2 = new Float64Array(dimEee)
  const scrK = new Float64Array(dimEee)

  const eigsS = lanczosLowest(dimEee, 2, lanczosIters, v0A1g, (vecIn) => {
    apply3dSepInto(vecIn, cMat, m, cMat, m, cMat, m, scr1, scr2, scrK)
    for (let i = 0; i < dimEee; i++) scrK[i] = (scrK[i] ?? 0) * (tEee[i] ?? 0)
    const out = new Float64Array(dimEee)
    apply3dSepInto(scrK, cMat, m, cMat, m, cMat, m, scr1, scr2, out)
    for (let i = 0; i < dimEee; i++) out[i] = (out[i] ?? 0) + (vEee[i] ?? 0) * (vecIn[i] ?? 0)
    symA1g(out)
    return out
  })

  const v0P = new Float64Array(dimOee)
  for (let x = 0; x < mo; x++) {
    const rx = x + 1
    for (let y = 0; y < m; y++) {
      const ay = y === 0 || y === m - 1 ? 1.0 : 2.0
      for (let z = 0; z < m; z++) {
        const az = z === 0 || z === m - 1 ? 1.0 : 2.0
        const r = Math.sqrt(rx * rx + y * y + z * z)
        v0P[(x * m + y) * m + z] = Math.sqrt(2.0 * ay * az) * rx * Math.exp(-0.25 * r)
      }
    }
  }

  const scrP1 = new Float64Array(dimOee)
  const scrP2 = new Float64Array(dimOee)
  const scrPK = new Float64Array(dimOee)

  const eigsP = lanczosLowest(dimOee, 1, lanczosIters, v0P, (vecIn) => {
    apply3dSepInto(vecIn, sMat, mo, cMat, m, cMat, m, scrP1, scrP2, scrPK)
    for (let i = 0; i < dimOee; i++) scrPK[i] = (scrPK[i] ?? 0) * (tOee[i] ?? 0)
    const out = new Float64Array(dimOee)
    apply3dSepInto(scrPK, sMat, mo, cMat, m, cMat, m, scrP1, scrP2, out)
    for (let i = 0; i < dimOee; i++) out[i] = (out[i] ?? 0) + (vOee[i] ?? 0) * (vecIn[i] ?? 0)
    return out
  })

  const e1s = eigsS[0]!.ev
  const res1s = eigsS[0]!.res
  const e2s = eigsS[1]!.ev
  const res2s = eigsS[1]!.res
  const e2p = eigsP[0]!.ev
  const res2p = eigsP[0]!.res

  const ratio2pOver1s = e2p / e1s
  const ratio2sOver1s = e2s / e1s

  return {
    label,
    rgLayer,
    l,
    e1s,
    e2s,
    e2p,
    ratio2pOver1s,
    ratio2sOver1s,
    bohrRatioErr2p: Math.abs(ratio2pOver1s - 0.25),
    splitting2s2pRel: Math.abs(e2s - e2p) / Math.abs(e1s),
    res1s,
    res2s,
    res2p,
  }
}

// =================================================================================================
// PART 3B: INTERACTING MANY-BODY Z_3 MERA-RG ENTANGLEMENT STRESS TEST (1D CHAIN & 2D LADDER)
// =================================================================================================

export interface Z3EntanglementRowTS {
  readonly geometry: string
  readonly nQutrits: number
  readonly gCoupling: number
  readonly groundEnergy: number
  readonly groundRes: number
  readonly entanglementEntropySEe: number
  readonly schmidtRankEff: number
  readonly epsTruncChi2: number
  readonly epsTruncChi4: number
  readonly epsTruncChi8: number
  readonly epsTruncChi16: number
  readonly top4Weights: readonly [number, number, number, number]
}

export function runZ3ManyBodyPointTS(
  geometry: string,
  nSites: number,
  edges: readonly [number, number][],
  g: number,
  pinH = Z3_VACUUM_PIN_H,
): Z3EntanglementRowTS {
  const pow3: number[] = [1]
  for (let i = 0; i < nSites; i++) pow3.push(pow3[i]! * 3)
  const dim = pow3[nSites]!

  const diag = new Float64Array(dim)
  for (let state = 0; state < dim; state++) {
    let e = 0
    for (const [i, j] of edges) {
      const qi = Math.floor(state / pow3[i]!) % 3
      const qj = Math.floor(state / pow3[j]!) % 3
      e -= qi === qj ? 2.0 : -1.0
    }
    if (state % 3 === 0) e -= pinH
    diag[state] = e
  }

  const v0 = new Float64Array(dim)
  for (let s = 0; s < dim; s++) {
    v0[s] = 1.0 + 0.15 * Math.exp(-0.05 * (diag[s] ?? 0))
  }

  const eigs = lanczosLowest(dim, 1, 70, v0, (v) => {
    const out = new Float64Array(dim)
    for (let s = 0; s < dim; s++) out[s] = (diag[s] ?? 0) * (v[s] ?? 0)
    if (g !== 0) {
      for (let site = 0; site < nSites; site++) {
        const p = pow3[site]!
        const stride = p * 3
        for (let base = 0; base < dim; base += stride) {
          for (let off = 0; off < p; off++) {
            const s0 = base + off
            const s1 = s0 + p
            const s2 = s1 + p
            const v0s = v[s0] ?? 0
            const v1s = v[s1] ?? 0
            const v2s = v[s2] ?? 0
            out[s0] = (out[s0] ?? 0) - g * (v1s + v2s)
            out[s1] = (out[s1] ?? 0) - g * (v0s + v2s)
            out[s2] = (out[s2] ?? 0) - g * (v0s + v1s)
          }
        }
      }
    }
    return out
  })

  const { ev: e0, vec: psi, res: res0 } = eigs[0]!
  const dSub = pow3[nSites >> 1]!
  const rho = new Float64Array(dSub * dSub)
  for (let l1 = 0; l1 < dSub; l1++) {
    for (let l2 = l1; l2 < dSub; l2++) {
      let s = 0
      for (let r = 0; r < dSub; r++) {
        s += (psi[l1 + r * dSub] ?? 0) * (psi[l2 + r * dSub] ?? 0)
      }
      rho[l1 * dSub + l2] = s
      rho[l2 * dSub + l1] = s
    }
  }
  const { evals } = symmetricEigen(rho, dSub)
  const weights: number[] = []
  let wSum = 0
  for (let i = dSub - 1; i >= 0; i--) {
    const w = Math.max(0, evals[i] ?? 0)
    weights.push(w)
    wSum += w
  }
  for (let i = 0; i < weights.length; i++) weights[i] = (weights[i] ?? 0) / wSum

  let sEe = 0
  let sumSq = 0
  for (const w of weights) {
    if (w > 1e-15) sEe -= w * Math.log(w)
    sumSq += w * w
  }
  const truncErr = (chi: number): number => {
    let disc = 0
    for (let i = chi; i < weights.length; i++) disc += weights[i] ?? 0
    return Math.sqrt(Math.max(0, disc))
  }

  return {
    geometry,
    nQutrits: nSites,
    gCoupling: g,
    groundEnergy: e0,
    groundRes: res0,
    entanglementEntropySEe: sEe,
    schmidtRankEff: 1.0 / Math.max(1e-15, sumSq),
    epsTruncChi2: truncErr(2),
    epsTruncChi4: truncErr(4),
    epsTruncChi8: truncErr(8),
    epsTruncChi16: truncErr(16),
    top4Weights: [weights[0] ?? 0, weights[1] ?? 0, weights[2] ?? 0, weights[3] ?? 0],
  }
}

export interface Part3TS {
  readonly hydrogenRows: readonly HydrogenRowTS[]
  readonly z31dRows: readonly Z3EntanglementRowTS[]
  readonly z32dRows: readonly Z3EntanglementRowTS[]
  readonly z31dPeakG: number
  readonly z31dPeakSEe: number
  readonly z31dChi4SpikeRatio: number
  readonly z32dPeakG: number
  readonly z32dPeakSEe: number
  readonly z32dOver1dEntropyRatio: number
  readonly z32dOver1dChi16TruncRatio: number
}

export function runPart3TS(modeFull: boolean, p2: Part2TS): Part3TS {
  const hydrogenRows: HydrogenRowTS[] = []
  const boxSizes = modeFull ? [16, 20, 24, 32] : [16, 20]

  for (const l of boxSizes) {
    hydrogenRows.push(solveRgHydrogenSpectrumTS('z3_bare_control', 0, p2.z3BareOperator, p2.basis, l))
    const layers = !modeFull ? [0, 20] : l === 16 ? [0, 1, 2, 5, 10, 20] : l === 32 ? [0, 2, 20] : [0, 20]
    for (const layer of layers) {
      const op = p2.d4Snapshots.get(layer)!
      hydrogenRows.push(solveRgHydrogenSpectrumTS(`d4_mera_rg_n${layer}`, layer, op, p2.basis, l))
    }
  }

  const nQ = modeFull ? 8 : 6
  const edges1d: [number, number][] = Array.from({ length: nQ }, (_, i) => [i, (i + 1) % nQ])
  const gGrid1d = modeFull ? [0.25, 0.45, 0.7, 0.9, 1.0, 1.15, 1.5, 2.5] : [0.25, 0.7, 1.0, 1.5, 2.5]
  const z31dRows = gGrid1d.map((g) => runZ3ManyBodyPointTS('1d_ring', nQ, edges1d, g))

  const cols = nQ >> 1
  const edges2d: [number, number][] = []
  for (let c = 0; c < cols; c++) {
    const s0 = c * 2
    const s1 = c * 2 + 1
    const nc = (c + 1) % cols
    edges2d.push([s0, s1])
    edges2d.push([s0, nc * 2])
    edges2d.push([s1, nc * 2 + 1])
  }
  const gGrid2d = modeFull ? [0.25, 0.8, 1.5, 1.75, 2.1, 2.8, 4.0] : [0.25, 1.5, 1.75, 2.1, 4.0]
  const z32dRows = gGrid2d.map((g) => runZ3ManyBodyPointTS('2d_ladder', nQ, edges2d, g))

  let peak1d = z31dRows[0]!
  let maxChi161d = 0
  for (const r of z31dRows) {
    if (r.entanglementEntropySEe > peak1d.entanglementEntropySEe) peak1d = r
    if (r.epsTruncChi16 > maxChi161d) maxChi161d = r.epsTruncChi16
  }
  let peak2d = z32dRows[0]!
  let maxChi162d = 0
  for (const r of z32dRows) {
    if (r.entanglementEntropySEe > peak2d.entanglementEntropySEe) peak2d = r
    if (r.epsTruncChi16 > maxChi162d) maxChi162d = r.epsTruncChi16
  }

  return {
    hydrogenRows,
    z31dRows,
    z32dRows,
    z31dPeakG: peak1d.gCoupling,
    z31dPeakSEe: peak1d.entanglementEntropySEe,
    z31dChi4SpikeRatio: peak1d.epsTruncChi4 / Math.max(1e-15, z31dRows[0]!.epsTruncChi4),
    z32dPeakG: peak2d.gCoupling,
    z32dPeakSEe: peak2d.entanglementEntropySEe,
    z32dOver1dEntropyRatio: peak2d.entanglementEntropySEe / Math.max(1e-15, peak1d.entanglementEntropySEe),
    z32dOver1dChi16TruncRatio: maxChi162d / Math.max(1e-15, maxChi161d),
  }
}

export interface FullMirrorTS {
  readonly part1: Part1TS
  readonly part2: Part2TS
  readonly part3: Part3TS
}

export function runFullMirrorTS(modeFull: boolean): FullMirrorTS {
  const part1 = runPart1TS()
  const part2 = runPart2TS(modeFull ? 20 : 14)
  const part3 = runPart3TS(modeFull, part2)
  return { part1, part2, part3 }
}
