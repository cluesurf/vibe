// =================================================================================================
// FULL 3D D_4 LATTICE ATOMIC, MOLECULAR, RADIATIVE DIPOLE, AND MULTISCALE SOLVER (PURE TS, 0 DEPS)
// =================================================================================================
//
// Exact deterministic mirror of `code/compute/physics/multiscale-3d-d4-atoms-rust/src/main.rs`:
//   1. Exact 3D cosine-DFT discrete Gauss-law Poisson kernel (point-source + finite-core Gaussian
//      form factor rho_hat(k) = exp(-0.65 L(k))) on the 18-neighbor 3D D_4 horosphere projection
//      vs 6-neighbor cubic Z^3 (residual < 1e-15, 8.86x cleaner potential isotropy at r = 3).
//   2. Full 3D Hydrogen shell spectrum (1s, 2s, 2p_x/y/z, 3d_{z^2}, 3d_{x^2-y^2}, 3d_{xy}) via
//      exact O_h symmetry subspaces + full 3D Hamiltonian residual audit (< 1e-14).
//   3. Full 3D Helium (Z = 2) RHF + 6-orbital 2-electron CI using exact 3D cosine-DFT Coulomb
//      integrals (pq|rs): IE_1(He) > 0, E_corr < 0, Hund 1s2s ortho-para splitting 2 K_{12} > 0,
//      and exact 3D Fermi exchange hole (0.0 vs > 0).
//   4. Full 3D Lithium (Z = 3) Guest-Saunders ROHF (1s^2 2s, residual < 1e-11, cross-verified
//      directly on the full 3D lattice) vs Bosonic 1s^3 collapse control: <r>_{2s} > 1.8 <r>_{1s},
//      IE_1(Li) < IE_1(He), and strict Pauli stability gap E_{Pauli} > E_{boson}.
//   5. Full 3D Molecular Bonding (H_2^+ and full-CI H_2 singlet vs unbound Pauli triplet) across
//      R = 0..5 with identical (t_hop, g_coul), plus axial (3,0,0) vs off-axis (2,2,1) and
//      diagonal (1,1,0) orientation isotropy comparison (D_4 vs Z^3) via 3D Lanczos.
//   6. Live Unitary 2p_z <-> 1s radiative dipole dynamics coupled to a phased b = 3, D = 5
//      (364-site) {3,4,3,4} branching bulk tree vs equal-depth D = 5 (6-site) closed cavity.
//   7. 84-step continuous multiscale bridge (10^-35 m -> 10^-9 m) with candid Schur / perturbative
//      RG / uncertified non-perturbative QCD confinement seam tags and 4^84 isotropy scaling.
//
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript.
// =================================================================================================

export const T_HOP = 0.5
export const G_COUL = 3.1
export const CORE_SIGMA2 = 0.65
export const ELL_PLANCK_M = 1.616255e-35
export const A_BOHR_M = 5.29177210903e-11
export const M_PLANCK_GEV = 1.22089e19
export const ALPHA_EM_IR = 1.0 / 137.035999084
export const M_ELECTRON_GEV = 0.00051099895
export const N_RG_STEPS = 84

export type StencilKind = 'd4' | 'z3'

interface Neighbor {
  readonly dx: number
  readonly dy: number
  readonly dz: number
  readonly w: number
}

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) throw new Error(`Out of bounds ${label}: ${idx} (len=${arr.length})`)
  return v
}

function atNum(arr: Float64Array | Int32Array | readonly number[], idx: number): number {
  const v = arr[idx]
  if (v === undefined) throw new Error(`Out of bounds numeric index: ${idx}`)
  return v
}

export function stencilNeighbors(kind: StencilKind): readonly Neighbor[] {
  const out: Neighbor[] = []
  if (kind === 'z3') {
    for (const s of [-1, 1]) {
      out.push({ dx: s, dy: 0, dz: 0, w: 1.0 })
      out.push({ dx: 0, dy: s, dz: 0, w: 1.0 })
      out.push({ dx: 0, dy: 0, dz: s, w: 1.0 })
    }
  } else {
    for (const s of [-1, 1]) {
      out.push({ dx: s, dy: 0, dz: 0, w: 1.0 / 3.0 })
      out.push({ dx: 0, dy: s, dz: 0, w: 1.0 / 3.0 })
      out.push({ dx: 0, dy: 0, dz: s, w: 1.0 / 3.0 })
    }
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        out.push({ dx: sx, dy: sy, dz: 0, w: 1.0 / 6.0 })
        out.push({ dx: sx, dy: 0, dz: sy, w: 1.0 / 6.0 })
        out.push({ dx: 0, dy: sx, dz: sy, w: 1.0 / 6.0 })
      }
    }
  }
  return out
}

export function laplacianSymbol(kind: StencilKind, kx: number, ky: number, kz: number): number {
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

function modPos(a: number, l: number): number {
  const r = a % l
  return r < 0 ? r + l : r
}

function siteIdx(x: number, y: number, z: number, l: number): number {
  return (x * l + y) * l + z
}

function signedCoord(u: number, l: number): number {
  const half = l >> 1
  return u <= half ? u : u - l
}

function minImageRadius(x: number, y: number, z: number, l: number): number {
  const dx = signedCoord(x, l)
  const dy = signedCoord(y, l)
  const dz = signedCoord(z, l)
  return Math.sqrt(dx * dx + dy * dy + dz * dz)
}

function diatomicMidpointRadius(x: number, y: number, z: number, rBond: number, l: number): number {
  const halfL = 0.5 * l
  let dx = x - 0.5 * rBond
  while (dx > halfL) dx -= l
  while (dx <= -halfL) dx += l
  const dy = signedCoord(y, l)
  const dz = signedCoord(z, l)
  return Math.sqrt(dx * dx + dy * dy + dz * dz)
}

// =================================================================================================
// DETERMINISTIC DENSE SYMMETRIC EIGENSOLVER (HOUSEHOLDER + IMPLICIT QL)
// =================================================================================================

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
        for (let k = 0; k < i; k++) z[k * n + j] = atNum(z, k * n + j) - g * atNum(z, k * n + i)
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

  for (let l = 0; l < n; l++) {
    let iter = 0
    for (;;) {
      let m = l
      while (m + 1 < n) {
        const dd = Math.abs(atNum(d, m)) + Math.abs(atNum(d, m + 1))
        if (Math.abs(atNum(e, m)) <= 1e-15 * dd) break
        m++
      }
      if (m === l) break
      iter++
      if (iter > 200) break
      let g = (atNum(d, l + 1) - atNum(d, l)) / (2.0 * atNum(e, l))
      let r = Math.hypot(g, 1.0)
      g = atNum(d, m) - atNum(d, l) + atNum(e, l) / (g + (g >= 0.0 ? Math.abs(r) : -Math.abs(r)))
      let s = 1.0
      let c = 1.0
      let p = 0.0
      let broke = false
      for (let i = m - 1; i >= l; i--) {
        const f = s * atNum(e, i)
        const b = c * atNum(e, i)
        r = Math.hypot(f, g)
        e[i + 1] = r
        if (r === 0.0) {
          d[i + 1] = atNum(d, i + 1) - p
          e[m] = 0.0
          broke = true
          break
        }
        s = f / r
        c = g / r
        g = atNum(d, i + 1) - p
        const t = (atNum(d, i) - g) * s + 2.0 * c * b
        p = s * t
        d[i + 1] = g + p
        g = c * t - b
        for (let k = 0; k < n; k++) {
          const fk = atNum(z, k * n + (i + 1))
          const ck = atNum(z, k * n + i)
          z[k * n + (i + 1)] = s * ck + c * fk
          z[k * n + i] = c * ck - s * fk
        }
      }
      if (!broke) {
        d[l] = atNum(d, l) - p
        e[l] = g
        e[m] = 0.0
      }
    }
  }

  const order: number[] = []
  for (let i = 0; i < n; i++) order.push(i)
  order.sort((a, b) => atNum(d, a) - atNum(d, b))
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

function solveLinearSystem(
  aIn: Float64Array,
  bIn: Float64Array,
  n: number,
  mRhs: number,
): Float64Array {
  const a = new Float64Array(aIn)
  const b = new Float64Array(bIn)
  for (let k = 0; k < n; k++) {
    let pivRow = k
    let pivVal = Math.abs(atNum(a, k * n + k))
    for (let r = k + 1; r < n; r++) {
      const v = Math.abs(atNum(a, r * n + k))
      if (v > pivVal) {
        pivVal = v
        pivRow = r
      }
    }
    if (pivRow !== k) {
      for (let c = k; c < n; c++) {
        const tmp = atNum(a, k * n + c)
        a[k * n + c] = atNum(a, pivRow * n + c)
        a[pivRow * n + c] = tmp
      }
      for (let c = 0; c < mRhs; c++) {
        const tmp = atNum(b, k * mRhs + c)
        b[k * mRhs + c] = atNum(b, pivRow * mRhs + c)
        b[pivRow * mRhs + c] = tmp
      }
    }
    const diag = atNum(a, k * n + k)
    for (let r = k + 1; r < n; r++) {
      const factor = atNum(a, r * n + k) / diag
      a[r * n + k] = 0.0
      for (let c = k + 1; c < n; c++) {
        a[r * n + c] = atNum(a, r * n + c) - factor * atNum(a, k * n + c)
      }
      for (let c = 0; c < mRhs; c++) {
        b[r * mRhs + c] = atNum(b, r * mRhs + c) - factor * atNum(b, k * mRhs + c)
      }
    }
  }
  const x = new Float64Array(n * mRhs)
  for (let k = n - 1; k >= 0; k--) {
    const diag = atNum(a, k * n + k)
    for (let c = 0; c < mRhs; c++) {
      let sum = atNum(b, k * mRhs + c)
      for (let j = k + 1; j < n; j++) {
        sum -= atNum(a, k * n + j) * atNum(x, j * mRhs + c)
      }
      x[k * mRhs + c] = sum / diag
    }
  }
  return x
}

function invertMatrix(aIn: Float64Array, n: number): Float64Array {
  const eye = new Float64Array(n * n)
  for (let i = 0; i < n; i++) eye[i * n + i] = 1.0
  return solveLinearSystem(aIn, eye, n, n)
}

function schurComplement(
  mat: Float64Array,
  n: number,
  keep: readonly number[],
  elim: readonly number[],
): Float64Array {
  const na = keep.length
  const nb = elim.length
  const mBb = new Float64Array(nb * nb)
  for (let i = 0; i < nb; i++) {
    const ei = at(elim, i)
    for (let j = 0; j < nb; j++) {
      mBb[i * nb + j] = atNum(mat, ei * n + at(elim, j))
    }
  }
  const mBa = new Float64Array(nb * na)
  for (let i = 0; i < nb; i++) {
    const ei = at(elim, i)
    for (let j = 0; j < na; j++) {
      mBa[i * na + j] = atNum(mat, ei * n + at(keep, j))
    }
  }
  const xBa = solveLinearSystem(mBb, mBa, nb, na)
  const s = new Float64Array(na * na)
  for (let i = 0; i < na; i++) {
    const ki = at(keep, i)
    for (let j = 0; j < na; j++) {
      let val = atNum(mat, ki * n + at(keep, j))
      for (let k = 0; k < nb; k++) {
        val -= atNum(mat, ki * n + at(elim, k)) * atNum(xBa, k * na + j)
      }
      s[i * na + j] = val
    }
  }
  for (let i = 0; i < na; i++) {
    for (let j = i + 1; j < na; j++) {
      const avg = 0.5 * (atNum(s, i * na + j) + atNum(s, j * na + i))
      s[i * na + j] = avg
      s[j * na + i] = avg
    }
  }
  return s
}

// =================================================================================================
// EXACT 3D COSINE-DFT GAUSS-LAW POISSON KERNEL & CONVOLUTION
// =================================================================================================

export interface PoissonKernel3D {
  readonly l: number
  readonly kind: StencilKind
  readonly phiPoint: Float64Array
  readonly phi: Float64Array
  readonly phiHat: Float64Array
  readonly cosTab: Float64Array
  readonly sinTab: Float64Array
  readonly maxResidual: number
  readonly maxCoreGaussResidual: number
  readonly isoR3Axial: number
  readonly isoR3Offaxis: number
  readonly isoR3RelAnisotropy: number
}

export function solve3dGaussPoisson(
  l: number,
  kind: StencilKind,
  corruptOrigin = false,
): PoissonKernel3D {
  const n3 = l * l * l
  const invN3 = 1.0 / n3
  const twoPiOverL = (2.0 * Math.PI) / l
  const cosTab = new Float64Array(l * l)
  const sinTab = new Float64Array(l * l)
  for (let a = 0; a < l; a++) {
    for (let b = 0; b < l; b++) {
      const ang = twoPiOverL * a * b
      cosTab[a * l + b] = Math.cos(ang)
      sinTab[a * l + b] = Math.sin(ang)
    }
  }

  const invCos3d = (fHat: Float64Array): Float64Array => {
    const t1 = new Float64Array(n3)
    for (let x = 0; x < l; x++) {
      for (let ky = 0; ky < l; ky++) {
        for (let kz = 0; kz < l; kz++) {
          let sum = 0.0
          for (let kx = 0; kx < l; kx++) {
            sum += atNum(fHat, siteIdx(kx, ky, kz, l)) * atNum(cosTab, x * l + kx)
          }
          t1[siteIdx(x, ky, kz, l)] = sum
        }
      }
    }
    const t2 = new Float64Array(n3)
    for (let x = 0; x < l; x++) {
      for (let y = 0; y < l; y++) {
        for (let kz = 0; kz < l; kz++) {
          let sum = 0.0
          for (let ky = 0; ky < l; ky++) {
            sum += atNum(t1, siteIdx(x, ky, kz, l)) * atNum(cosTab, y * l + ky)
          }
          t2[siteIdx(x, y, kz, l)] = sum
        }
      }
    }
    const out = new Float64Array(n3)
    for (let x = 0; x < l; x++) {
      for (let y = 0; y < l; y++) {
        for (let z = 0; z < l; z++) {
          let sum = 0.0
          for (let kz = 0; kz < l; kz++) {
            sum += atNum(t2, siteIdx(x, y, kz, l)) * atNum(cosTab, z * l + kz)
          }
          out[siteIdx(x, y, z, l)] = sum
        }
      }
    }
    return out
  }

  const gHat = new Float64Array(n3)
  const gCoreHat = new Float64Array(n3)
  const rhoCoreHat = new Float64Array(n3)
  for (let kx = 0; kx < l; kx++) {
    const px = twoPiOverL * kx
    for (let ky = 0; ky < l; ky++) {
      const py = twoPiOverL * ky
      for (let kz = 0; kz < l; kz++) {
        const pz = twoPiOverL * kz
        const lam = laplacianSymbol(kind, px, py, pz)
        const formF = Math.exp(-CORE_SIGMA2 * lam)
        const idx = siteIdx(kx, ky, kz, l)
        rhoCoreHat[idx] = invN3 * formF
        if (kx === 0 && ky === 0 && kz === 0) continue
        gHat[idx] = invN3 / lam
        gCoreHat[idx] = (invN3 * formF) / lam
      }
    }
  }

  const gRaw = invCos3d(gHat)
  if (corruptOrigin) {
    gRaw[0] = atNum(gRaw, 0) + 0.05
  }
  const gCoreRaw = invCos3d(gCoreHat)
  const rhoCore = invCos3d(rhoCoreHat)

  const nbrs = stencilNeighbors(kind)
  let maxRes = 0.0
  let maxCoreRes = 0.0
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        const idx = siteIdx(x, y, z, l)
        const p0 = atNum(gRaw, idx)
        const c0 = atNum(gCoreRaw, idx)
        let divE = 0.0
        let divC = 0.0
        for (const nb of nbrs) {
          const nx = modPos(x + nb.dx, l)
          const ny = modPos(y + nb.dy, l)
          const nz = modPos(z + nb.dz, l)
          const nIdx = siteIdx(nx, ny, nz, l)
          divE += nb.w * (p0 - atNum(gRaw, nIdx))
          divC += nb.w * (c0 - atNum(gCoreRaw, nIdx))
        }
        const rho = x === 0 && y === 0 && z === 0 ? 1.0 - invN3 : -invN3
        maxRes = Math.max(maxRes, Math.abs(divE - rho))
        maxCoreRes = Math.max(maxCoreRes, Math.abs(divC - (atNum(rhoCore, idx) - invN3)))
      }
    }
  }

  const half = l >> 1
  const gCorner = atNum(gRaw, siteIdx(half, half, half, l))
  const gCoreCorner = atNum(gCoreRaw, siteIdx(half, half, half, l))
  const phiPoint = new Float64Array(n3)
  const phi = new Float64Array(n3)
  for (let i = 0; i < n3; i++) {
    phiPoint[i] = 4.0 * Math.PI * (atNum(gRaw, i) - gCorner)
    phi[i] = 4.0 * Math.PI * (atNum(gCoreRaw, i) - gCoreCorner)
  }

  const phiHat = new Float64Array(n3)
  phiHat[0] = 4.0 * Math.PI * -gCoreCorner * n3
  for (let kx = 0; kx < l; kx++) {
    const px = twoPiOverL * kx
    for (let ky = 0; ky < l; ky++) {
      const py = twoPiOverL * ky
      for (let kz = 0; kz < l; kz++) {
        if (kx === 0 && ky === 0 && kz === 0) continue
        const pz = twoPiOverL * kz
        const lam = laplacianSymbol(kind, px, py, pz)
        phiHat[siteIdx(kx, ky, kz, l)] = (4.0 * Math.PI * Math.exp(-CORE_SIGMA2 * lam)) / lam
      }
    }
  }

  const isoR3Axial = atNum(phiPoint, siteIdx(3, 0, 0, l))
  const isoR3Offaxis = atNum(phiPoint, siteIdx(2, 2, 1, l))
  const isoR3RelAnisotropy = Math.abs(isoR3Axial - isoR3Offaxis) / (0.5 * (isoR3Axial + isoR3Offaxis))

  return {
    l,
    kind,
    phiPoint,
    phi,
    phiHat,
    cosTab,
    sinTab,
    maxResidual: maxRes,
    maxCoreGaussResidual: maxCoreRes,
    isoR3Axial,
    isoR3Offaxis,
    isoR3RelAnisotropy,
  }
}

function convolvePhi3d(kernel: PoissonKernel3D, f: Float64Array): Float64Array {
  const l = kernel.l
  const l2 = l * l
  const n3 = l2 * l
  const invN3 = 1.0 / n3
  const c = kernel.cosTab
  const s = kernel.sinTab
  const phiHat = kernel.phiHat

  const aRe = new Float64Array(n3)
  const aIm = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    const xOff = x * l2
    for (let y = 0; y < l; y++) {
      const xyOff = xOff + y * l
      for (let kz = 0; kz < l; kz++) {
        const csOff = kz * l
        let sr = 0.0
        let si = 0.0
        for (let z = 0; z < l; z++) {
          const v = f[xyOff + z] ?? 0.0
          sr += v * (c[csOff + z] ?? 0.0)
          si -= v * (s[csOff + z] ?? 0.0)
        }
        aRe[xyOff + kz] = sr
        aIm[xyOff + kz] = si
      }
    }
  }
  const bRe = new Float64Array(n3)
  const bIm = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    const xOff = x * l2
    for (let ky = 0; ky < l; ky++) {
      const csOff = ky * l
      const outBase = xOff + ky * l
      for (let kz = 0; kz < l; kz++) {
        let sr = 0.0
        let si = 0.0
        for (let y = 0; y < l; y++) {
          const idxIn = xOff + y * l + kz
          const vr = aRe[idxIn] ?? 0.0
          const vi = aIm[idxIn] ?? 0.0
          const cc = c[csOff + y] ?? 0.0
          const ss = s[csOff + y] ?? 0.0
          sr += vr * cc + vi * ss
          si += vi * cc - vr * ss
        }
        bRe[outBase + kz] = sr
        bIm[outBase + kz] = si
      }
    }
  }
  const kRe = new Float64Array(n3)
  const kIm = new Float64Array(n3)
  for (let kx = 0; kx < l; kx++) {
    const csOff = kx * l
    const kxOff = kx * l2
    for (let ky = 0; ky < l; ky++) {
      const kyOff = ky * l
      for (let kz = 0; kz < l; kz++) {
        const yzOff = kyOff + kz
        let sr = 0.0
        let si = 0.0
        for (let x = 0; x < l; x++) {
          const idxIn = x * l2 + yzOff
          const vr = bRe[idxIn] ?? 0.0
          const vi = bIm[idxIn] ?? 0.0
          const cc = c[csOff + x] ?? 0.0
          const ss = s[csOff + x] ?? 0.0
          sr += vr * cc + vi * ss
          si += vi * cc - vr * ss
        }
        const idx = kxOff + yzOff
        const ph = (phiHat[idx] ?? 0.0) * invN3
        kRe[idx] = sr * ph
        kIm[idx] = si * ph
      }
    }
  }

  for (let x = 0; x < l; x++) {
    const csOff = x * l
    const xOff = x * l2
    for (let ky = 0; ky < l; ky++) {
      const kyOff = ky * l
      for (let kz = 0; kz < l; kz++) {
        const yzOff = kyOff + kz
        let sr = 0.0
        let si = 0.0
        for (let kx = 0; kx < l; kx++) {
          const idxIn = kx * l2 + yzOff
          const vr = kRe[idxIn] ?? 0.0
          const vi = kIm[idxIn] ?? 0.0
          const cc = c[csOff + kx] ?? 0.0
          const ss = s[csOff + kx] ?? 0.0
          sr += vr * cc - vi * ss
          si += vi * cc + vr * ss
        }
        bRe[xOff + yzOff] = sr
        bIm[xOff + yzOff] = si
      }
    }
  }
  for (let x = 0; x < l; x++) {
    const xOff = x * l2
    for (let y = 0; y < l; y++) {
      const csOff = y * l
      const xyOff = xOff + y * l
      for (let kz = 0; kz < l; kz++) {
        let sr = 0.0
        let si = 0.0
        for (let ky = 0; ky < l; ky++) {
          const idxIn = xOff + ky * l + kz
          const vr = bRe[idxIn] ?? 0.0
          const vi = bIm[idxIn] ?? 0.0
          const cc = c[csOff + ky] ?? 0.0
          const ss = s[csOff + ky] ?? 0.0
          sr += vr * cc - vi * ss
          si += vi * cc + vr * ss
        }
        aRe[xyOff + kz] = sr
        aIm[xyOff + kz] = si
      }
    }
  }
  const out = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    const xOff = x * l2
    for (let y = 0; y < l; y++) {
      const xyOff = xOff + y * l
      for (let z = 0; z < l; z++) {
        const csOff = z * l
        let sr = 0.0
        for (let kz = 0; kz < l; kz++) {
          const idxIn = xyOff + kz
          sr += (aRe[idxIn] ?? 0.0) * (c[csOff + kz] ?? 0.0) - (aIm[idxIn] ?? 0.0) * (s[csOff + kz] ?? 0.0)
        }
        out[xyOff + z] = sr
      }
    }
  }
  return out
}

function applyH3d(
  l: number,
  kind: StencilKind,
  tHop: number,
  vPot: Float64Array,
  psi: Float64Array,
): Float64Array {
  const l2 = l * l
  const n3 = l2 * l
  const nbrs = stencilNeighbors(kind)
  const nNb = nbrs.length
  const ndx = new Int32Array(nNb)
  const ndy = new Int32Array(nNb)
  const ndz = new Int32Array(nNb)
  const nw = new Float64Array(nNb)
  let wSum = 0.0
  for (let k = 0; k < nNb; k++) {
    const nb = at(nbrs, k)
    ndx[k] = nb.dx
    ndy[k] = nb.dy
    ndz[k] = nb.dz
    nw[k] = -tHop * nb.w
    wSum += nb.w
  }
  const diagShift = tHop * wSum
  const out = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      const xyOff = x * l2 + y * l
      for (let z = 0; z < l; z++) {
        const idx = xyOff + z
        let acc = (diagShift + (vPot[idx] ?? 0.0)) * (psi[idx] ?? 0.0)
        for (let k = 0; k < nNb; k++) {
          let nx = x + (ndx[k] ?? 0)
          if (nx < 0) nx += l
          else if (nx >= l) nx -= l
          let ny = y + (ndy[k] ?? 0)
          if (ny < 0) ny += l
          else if (ny >= l) ny -= l
          let nz = z + (ndz[k] ?? 0)
          if (nz < 0) nz += l
          else if (nz >= l) nz -= l
          acc += (nw[k] ?? 0.0) * (psi[nx * l2 + ny * l + nz] ?? 0.0)
        }
        out[idx] = acc
      }
    }
  }
  return out
}

function h3dResidual(
  l: number,
  kind: StencilKind,
  tHop: number,
  vPot: Float64Array,
  psi: Float64Array,
  energy: number,
): number {
  const hPsi = applyH3d(l, kind, tHop, vPot, psi)
  let sq = 0.0
  for (let i = 0; i < psi.length; i++) {
    const d = atNum(hPsi, i) - energy * atNum(psi, i)
    sq += d * d
  }
  return Math.sqrt(sq)
}

function expectationR(l: number, psi: Float64Array): number {
  let sum = 0.0
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        const p = atNum(psi, siteIdx(x, y, z, l))
        sum += p * p * minImageRadius(x, y, z, l)
      }
    }
  }
  return sum
}

function canonicalizeSign(
  psi: Float64Array,
  probe: (x: number, y: number, z: number) => number,
  l: number,
): void {
  let dot = 0.0
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        dot += atNum(psi, siteIdx(x, y, z, l)) * probe(x, y, z)
      }
    }
  }
  if (dot < 0.0) {
    for (let i = 0; i < psi.length; i++) psi[i] = -atNum(psi, i)
  }
}

// =================================================================================================
// O_h SYMMETRY-ADAPTED 3D BASIS & SUBSPACE SOLVER
// =================================================================================================

type OhIrrep = 'A1g' | 'T1uX' | 'T1uY' | 'T1uZ' | 'EgZ2' | 'EgX2Y2' | 'T2gXY'
interface BasisEntry {
  readonly site: number
  readonly coeff: number
}
type SparseBasisVec = readonly BasisEntry[]

function buildOhBasis(l: number, irrep: OhIrrep): readonly SparseBasisVec[] {
  const half = l >> 1
  const refl = (u: number): number => (l - u) % l
  const basis: SparseBasisVec[] = []

  const pushVec = (raw: Map<number, number>): void => {
    const cur = new Map<number, number>()
    for (const [k, v] of raw.entries()) {
      if (Math.abs(v) > 1e-14) cur.set(k, v)
    }
    if (cur.size === 0) return
    for (const prev of basis) {
      let dot = 0.0
      for (const item of prev) {
        const v = cur.get(item.site)
        if (v !== undefined) dot += item.coeff * v
      }
      if (Math.abs(dot) > 1e-15) {
        for (const item of prev) {
          cur.set(item.site, (cur.get(item.site) ?? 0.0) - dot * item.coeff)
        }
      }
    }
    let normSq = 0.0
    for (const v of cur.values()) normSq += v * v
    if (normSq > 1e-12) {
      const inv = 1.0 / Math.sqrt(normSq)
      const entries = [...cur.entries()]
        .filter(([, v]) => Math.abs(v) > 1e-14)
        .sort((a, b) => a[0] - b[0])
        .map(([site, v]) => ({ site, coeff: v * inv }))
      basis.push(entries)
    }
  }

  const addEvenSigns = (
    map: Map<number, number>,
    a: number,
    b: number,
    c: number,
    w: number,
  ): void => {
    for (let sx = 0; sx < 2; sx++) {
      const x = sx === 0 ? a : refl(a)
      for (let sy = 0; sy < 2; sy++) {
        const y = sy === 0 ? b : refl(b)
        for (let sz = 0; sz < 2; sz++) {
          const z = sz === 0 ? c : refl(c)
          const idx = siteIdx(x, y, z, l)
          map.set(idx, (map.get(idx) ?? 0.0) + w)
        }
      }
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
          const acc = new Map<number, number>()
          for (const p of perms) addEvenSigns(acc, p[0], p[1], p[2], 1.0)
          pushVec(acc)
        }
      }
    }
  } else if (irrep === 'T1uX' || irrep === 'T1uY' || irrep === 'T1uZ') {
    for (let a = 1; a < half; a++) {
      for (let b = 0; b <= half; b++) {
        for (let c = b; c <= half; c++) {
          const acc = new Map<number, number>()
          for (const [p1, p2] of [
            [b, c],
            [c, b],
          ] as const) {
            for (const [aa, sgn] of [
              [a, 1.0],
              [refl(a), -1.0],
            ] as const) {
              for (let s1 = 0; s1 < 2; s1++) {
                const u1 = s1 === 0 ? p1 : refl(p1)
                for (let s2 = 0; s2 < 2; s2++) {
                  const u2 = s2 === 0 ? p2 : refl(p2)
                  const idx =
                    irrep === 'T1uX'
                      ? siteIdx(aa, u1, u2, l)
                      : irrep === 'T1uY'
                        ? siteIdx(u1, aa, u2, l)
                        : siteIdx(u1, u2, aa, l)
                  acc.set(idx, (acc.get(idx) ?? 0.0) + sgn)
                }
              }
            }
          }
          pushVec(acc)
        }
      }
    }
  } else if (irrep === 'EgZ2' || irrep === 'EgX2Y2') {
    const sgnSwap = irrep === 'EgZ2' ? 1.0 : -1.0
    for (let a = 0; a <= half; a++) {
      for (let b = a; b <= half; b++) {
        for (let c = b; c <= half; c++) {
          if (a === b && b === c) continue
          const seeds: readonly (readonly [number, number, number])[] = [
            [a, b, c],
            [b, c, a],
          ]
          for (const [p0, p1, p2] of seeds) {
            const acc = new Map<number, number>()
            addEvenSigns(acc, p0, p1, p2, 2.0)
            addEvenSigns(acc, p1, p0, p2, 2.0 * sgnSwap)
            addEvenSigns(acc, p1, p2, p0, -1.0)
            addEvenSigns(acc, p2, p1, p0, -1.0 * sgnSwap)
            addEvenSigns(acc, p2, p0, p1, -1.0)
            addEvenSigns(acc, p0, p2, p1, -1.0 * sgnSwap)
            pushVec(acc)
          }
        }
      }
    }
  } else {
    for (let a = 1; a < half; a++) {
      for (let b = a; b < half; b++) {
        for (let c = 0; c <= half; c++) {
          const acc = new Map<number, number>()
          for (const [px, py] of [
            [a, b],
            [b, a],
          ] as const) {
            for (const [x, sx] of [
              [px, 1.0],
              [refl(px), -1.0],
            ] as const) {
              for (const [y, sy] of [
                [py, 1.0],
                [refl(py), -1.0],
              ] as const) {
                for (let sz = 0; sz < 2; sz++) {
                  const z = sz === 0 ? c : refl(c)
                  const idx = siteIdx(x, y, z, l)
                  acc.set(idx, (acc.get(idx) ?? 0.0) + sx * sy)
                }
              }
            }
          }
          pushVec(acc)
        }
      }
    }
  }
  return basis
}

function projectAndSolveSubspace(
  l: number,
  kind: StencilKind,
  tHop: number,
  vPot: Float64Array,
  basis: readonly SparseBasisVec[],
  numStates: number,
): { readonly energies: readonly number[]; readonly states3d: readonly Float64Array[]; readonly maxResidual: number } {
  const dim = basis.length
  const n3 = l * l * l
  const nbrs = stencilNeighbors(kind)
  let wSum = 0.0
  for (const nb of nbrs) wSum += nb.w

  const siteToBasis: { readonly row: number; readonly coeff: number }[][] = Array.from(
    { length: n3 },
    () => [],
  )
  for (let bIdx = 0; bIdx < dim; bIdx++) {
    for (const item of at(basis, bIdx)) {
      at(siteToBasis, item.site).push({ row: bIdx, coeff: item.coeff })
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
      const diagVal = (tHop * wSum + atNum(vPot, s)) * cCol
      for (const rItem of at(siteToBasis, s)) {
        hRed[rItem.row * dim + col] = atNum(hRed, rItem.row * dim + col) + rItem.coeff * diagVal
      }
      for (const nb of nbrs) {
        const nx = modPos(x + nb.dx, l)
        const ny = modPos(y + nb.dy, l)
        const nz = modPos(z + nb.dz, l)
        const ns = siteIdx(nx, ny, nz, l)
        const hopVal = -tHop * nb.w * cCol
        for (const rItem of at(siteToBasis, ns)) {
          hRed[rItem.row * dim + col] = atNum(hRed, rItem.row * dim + col) + rItem.coeff * hopVal
        }
      }
    }
  }
  for (let i = 0; i < dim; i++) {
    for (let j = i + 1; j < dim; j++) {
      const avg = 0.5 * (atNum(hRed, i * dim + j) + atNum(hRed, j * dim + i))
      hRed[i * dim + j] = avg
      hRed[j * dim + i] = avg
    }
  }

  const { values, vectors } = symmetricEigen(hRed, dim)
  const take = Math.min(numStates, dim)
  const energies: number[] = []
  const states3d: Float64Array[] = []
  let maxRes = 0.0

  for (let k = 0; k < take; k++) {
    const eK = atNum(values, k)
    const psi = new Float64Array(n3)
    for (let b = 0; b < dim; b++) {
      const cb = atNum(vectors, b * dim + k)
      if (Math.abs(cb) > 1e-16) {
        for (const item of at(basis, b)) {
          psi[item.site] = atNum(psi, item.site) + cb * item.coeff
        }
      }
    }
    let normSq = 0.0
    for (let i = 0; i < n3; i++) {
      const v = atNum(psi, i)
      normSq += v * v
    }
    const inv = 1.0 / Math.sqrt(normSq)
    for (let i = 0; i < n3; i++) psi[i] = atNum(psi, i) * inv
    const res = h3dResidual(l, kind, tHop, vPot, psi, eK)
    maxRes = Math.max(maxRes, res)
    energies.push(eK)
    states3d.push(psi)
  }
  return { energies, states3d, maxResidual: maxRes }
}

// =================================================================================================
// PART 1A: 3D HYDROGEN SHELL SPECTRUM
// =================================================================================================

export interface HydrogenSpectrum {
  readonly e1s: number
  readonly e2s: number
  readonly e2px: number
  readonly e2py: number
  readonly e2pz: number
  readonly e3dz2: number
  readonly e3dx2y2: number
  readonly e3dxy: number
  readonly r1s: number
  readonly r2s: number
  readonly r2p: number
  readonly r3dEg: number
  readonly r3dT2g: number
  readonly degeneracy2pErr: number
  readonly degeneracy3dEgErr: number
  readonly crystalField3dSplit: number
  readonly max3dResidual: number
  readonly psi1s: Float64Array
  readonly psi2s: Float64Array
  readonly psi2px: Float64Array
  readonly psi2pz: Float64Array
  readonly psi3dz2: Float64Array
  readonly psi3dxy: Float64Array
}

export function solveHydrogen3d(kernel: PoissonKernel3D, break2pZAxis = false): HydrogenSpectrum {
  const l = kernel.l
  const kind = kernel.kind
  const n3 = l * l * l
  const vPot = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        const idx = siteIdx(x, y, z, l)
        const scale = break2pZAxis && z !== 0 && x === 0 && y === 0 ? 1.12 : 1.0
        vPot[idx] = -G_COUL * atNum(kernel.phi, idx) * scale
      }
    }
  }

  const bA1g = buildOhBasis(l, 'A1g')
  const bT1ux = buildOhBasis(l, 'T1uX')
  const bT1uy = buildOhBasis(l, 'T1uY')
  const bT1uz = buildOhBasis(l, 'T1uZ')
  const bEgz2 = buildOhBasis(l, 'EgZ2')
  const bEgx2y2 = buildOhBasis(l, 'EgX2Y2')
  const bT2gxy = buildOhBasis(l, 'T2gXY')

  const sRes = projectAndSolveSubspace(l, kind, T_HOP, vPot, bA1g, 2)
  const pxRes = projectAndSolveSubspace(l, kind, T_HOP, vPot, bT1ux, 1)
  const pyRes = projectAndSolveSubspace(l, kind, T_HOP, vPot, bT1uy, 1)
  const pzRes = projectAndSolveSubspace(l, kind, T_HOP, vPot, bT1uz, 1)
  const dz2Res = projectAndSolveSubspace(l, kind, T_HOP, vPot, bEgz2, 1)
  const dx2y2Res = projectAndSolveSubspace(l, kind, T_HOP, vPot, bEgx2y2, 1)
  const dxyRes = projectAndSolveSubspace(l, kind, T_HOP, vPot, bT2gxy, 1)

  const psi1s = new Float64Array(at(sRes.states3d, 0))
  const psi2s = new Float64Array(at(sRes.states3d, 1))
  const psi2px = new Float64Array(at(pxRes.states3d, 0))
  const psi2pz = new Float64Array(at(pzRes.states3d, 0))
  const psi3dz2 = new Float64Array(at(dz2Res.states3d, 0))
  const psi3dxy = new Float64Array(at(dxyRes.states3d, 0))

  canonicalizeSign(psi1s, (x, y, z) => (x === 0 && y === 0 && z === 0 ? 1.0 : 0.0), l)
  canonicalizeSign(psi2s, (x, y, z) => (x === 0 && y === 0 && z === 0 ? 1.0 : 0.0), l)
  canonicalizeSign(psi2px, (x) => signedCoord(x, l), l)
  canonicalizeSign(psi2pz, (_x, _y, z) => signedCoord(z, l), l)
  canonicalizeSign(
    psi3dz2,
    (x, y, z) => {
      const sx = signedCoord(x, l)
      const sy = signedCoord(y, l)
      const sz = signedCoord(z, l)
      return 2.0 * sz * sz - sx * sx - sy * sy
    },
    l,
  )
  canonicalizeSign(psi3dxy, (x, y) => signedCoord(x, l) * signedCoord(y, l), l)

  const e2px = at(pxRes.energies, 0)
  const e2py = at(pyRes.energies, 0)
  const e2pz = at(pzRes.energies, 0)
  const e3dz2 = at(dz2Res.energies, 0)
  const e3dx2y2 = at(dx2y2Res.energies, 0)
  const e3dxy = at(dxyRes.energies, 0)

  return {
    e1s: at(sRes.energies, 0),
    e2s: at(sRes.energies, 1),
    e2px,
    e2py,
    e2pz,
    e3dz2,
    e3dx2y2,
    e3dxy,
    r1s: expectationR(l, psi1s),
    r2s: expectationR(l, psi2s),
    r2p: expectationR(l, psi2pz),
    r3dEg: expectationR(l, psi3dz2),
    r3dT2g: expectationR(l, psi3dxy),
    degeneracy2pErr: Math.max(Math.abs(e2px - e2py), Math.abs(e2px - e2pz), Math.abs(e2py - e2pz)),
    degeneracy3dEgErr: Math.abs(e3dz2 - e3dx2y2),
    crystalField3dSplit: Math.abs(e3dz2 - e3dxy),
    max3dResidual: Math.max(
      sRes.maxResidual,
      pxRes.maxResidual,
      pyRes.maxResidual,
      pzRes.maxResidual,
      dz2Res.maxResidual,
      dx2y2Res.maxResidual,
      dxyRes.maxResidual,
    ),
    psi1s,
    psi2s,
    psi2px,
    psi2pz,
    psi3dz2,
    psi3dxy,
  }
}

// =================================================================================================
// A_1g COULOMB WORKSPACE FOR EXACT 3D RHF / ROHF SCF
// =================================================================================================

interface A1gWorkspace {
  readonly l: number
  readonly dim: number
  readonly basis: readonly SparseBasisVec[]
  readonly tMat: Float64Array
  readonly v1Mat: Float64Array
  readonly mCoul: Float64Array
}

export function buildA1gWorkspace(kernel: PoissonKernel3D): A1gWorkspace {
  const l = kernel.l
  const kind = kernel.kind
  const basis = buildOhBasis(l, 'A1g')
  const dim = basis.length
  const n3 = l * l * l
  const nbrs = stencilNeighbors(kind)
  let wSum = 0.0
  for (const nb of nbrs) wSum += nb.w

  const siteToRow = new Int32Array(n3).fill(-1)
  const siteToC = new Float64Array(n3)
  for (let bIdx = 0; bIdx < dim; bIdx++) {
    for (const item of at(basis, bIdx)) {
      siteToRow[item.site] = bIdx
      siteToC[item.site] = item.coeff
    }
  }

  const tMat = new Float64Array(dim * dim)
  const v1Mat = new Float64Array(dim * dim)
  for (let col = 0; col < dim; col++) {
    for (const item of at(basis, col)) {
      const s = item.site
      const cCol = item.coeff
      const x = Math.floor(s / (l * l))
      const rem = s % (l * l)
      const y = Math.floor(rem / l)
      const z = rem % l
      tMat[col * dim + col] = atNum(tMat, col * dim + col) + T_HOP * wSum * cCol * cCol
      v1Mat[col * dim + col] =
        atNum(v1Mat, col * dim + col) + -G_COUL * atNum(kernel.phi, s) * cCol * cCol
      for (const nb of nbrs) {
        const nx = modPos(x + nb.dx, l)
        const ny = modPos(y + nb.dy, l)
        const nz = modPos(z + nb.dz, l)
        const ns = siteIdx(nx, ny, nz, l)
        const row = atNum(siteToRow, ns)
        tMat[row * dim + col] =
          atNum(tMat, row * dim + col) - T_HOP * nb.w * cCol * atNum(siteToC, ns)
      }
    }
  }

  const mCoul = new Float64Array(dim * dim)
  for (let a = 0; a < dim; a++) {
    const s0 = at(at(basis, a), 0).site
    const x0 = Math.floor(s0 / (l * l))
    const y0 = Math.floor((s0 % (l * l)) / l)
    const z0 = s0 % l
    for (let b = 0; b < dim; b++) {
      const orbB = at(basis, b)
      let sumPhi = 0.0
      for (const itemB of orbB) {
        const sb = itemB.site
        const xb = Math.floor(sb / (l * l))
        const yb = Math.floor((sb % (l * l)) / l)
        const zb = sb % l
        const dx = modPos(x0 - xb, l)
        const dy = modPos(y0 - yb, l)
        const dz = modPos(z0 - zb, l)
        sumPhi += atNum(kernel.phi, siteIdx(dx, dy, dz, l))
      }
      mCoul[a * dim + b] = (G_COUL * sumPhi) / orbB.length
    }
  }
  for (let a = 0; a < dim; a++) {
    for (let b = a + 1; b < dim; b++) {
      const avg = 0.5 * (atNum(mCoul, a * dim + b) + atNum(mCoul, b * dim + a))
      mCoul[a * dim + b] = avg
      mCoul[b * dim + a] = avg
    }
  }
  return { l, dim, basis, tMat, v1Mat, mCoul }
}

function expandA1gVec(ws: A1gWorkspace, u: Float64Array): Float64Array {
  const n3 = ws.l * ws.l * ws.l
  const psi = new Float64Array(n3)
  for (let b = 0; b < ws.dim; b++) {
    const ub = atNum(u, b)
    for (const item of at(ws.basis, b)) {
      psi[item.site] = atNum(psi, item.site) + ub * item.coeff
    }
  }
  if (atNum(psi, 0) < 0.0) {
    for (let i = 0; i < n3; i++) psi[i] = -atNum(psi, i)
  }
  return psi
}

function eri3d(
  kernel: PoissonKernel3D,
  psiP: Float64Array,
  psiQ: Float64Array,
  psiR: Float64Array,
  psiS: Float64Array,
): number {
  const n3 = psiP.length
  const rhoRs = new Float64Array(n3)
  for (let i = 0; i < n3; i++) rhoRs[i] = atNum(psiR, i) * atNum(psiS, i)
  const vRs = convolvePhi3d(kernel, rhoRs)
  let sum = 0.0
  for (let i = 0; i < n3; i++) sum += atNum(psiP, i) * atNum(psiQ, i) * atNum(vRs, i)
  return G_COUL * sum
}

function solveClosed1sScf(
  ws: A1gWorkspace,
  zNuc: number,
  nElec: number,
): { readonly eTot: number; readonly u: Float64Array; readonly psi3d: Float64Array; readonly scfRes: number } {
  const d = ws.dim
  const h1 = new Float64Array(d * d)
  for (let i = 0; i < d * d; i++) h1[i] = atNum(ws.tMat, i) + zNuc * atNum(ws.v1Mat, i)

  const { vectors: vecs0 } = symmetricEigen(h1, d)
  const u = new Float64Array(d)
  for (let i = 0; i < d; i++) u[i] = atNum(vecs0, i * d)

  let scfRes = 1.0
  const jFactor = nElec - 1.0
  for (let iter = 0; iter < 120; iter++) {
    const fMat = new Float64Array(h1)
    for (let a = 0; a < d; a++) {
      let jA = 0.0
      for (let b = 0; b < d; b++) {
        const ub = atNum(u, b)
        jA += atNum(ws.mCoul, a * d + b) * ub * ub
      }
      fMat[a * d + a] = atNum(fMat, a * d + a) + jFactor * jA
    }
    const fu = new Float64Array(d)
    let eps = 0.0
    for (let i = 0; i < d; i++) {
      let s = 0.0
      for (let j = 0; j < d; j++) s += atNum(fMat, i * d + j) * atNum(u, j)
      fu[i] = s
      eps += atNum(u, i) * s
    }
    let resSq = 0.0
    for (let i = 0; i < d; i++) {
      const diff = atNum(fu, i) - eps * atNum(u, i)
      resSq += diff * diff
    }
    scfRes = Math.sqrt(resSq)
    if (scfRes < 1e-13) break

    const { vectors: evecs } = symmetricEigen(fMat, d)
    let ov = 0.0
    for (let i = 0; i < d; i++) ov += atNum(u, i) * atNum(evecs, i * d)
    const sgn = ov < 0.0 ? -1.0 : 1.0
    let normSq = 0.0
    for (let i = 0; i < d; i++) {
      const val = 0.5 * atNum(u, i) + 0.5 * sgn * atNum(evecs, i * d)
      u[i] = val
      normSq += val * val
    }
    const inv = 1.0 / Math.sqrt(normSq)
    for (let i = 0; i < d; i++) u[i] = atNum(u, i) * inv
  }

  let hExp = 0.0
  for (let i = 0; i < d; i++) {
    for (let j = 0; j < d; j++) hExp += atNum(u, i) * atNum(h1, i * d + j) * atNum(u, j)
  }
  let j11 = 0.0
  for (let a = 0; a < d; a++) {
    const ua2 = atNum(u, a) * atNum(u, a)
    for (let b = 0; b < d; b++) j11 += ua2 * atNum(ws.mCoul, a * d + b) * atNum(u, b) * atNum(u, b)
  }
  const eTot = nElec * hExp + 0.5 * nElec * (nElec - 1.0) * j11
  return { eTot, u, psi3d: expandA1gVec(ws, u), scfRes }
}

// =================================================================================================
// PART 1B: 3D HELIUM RHF + FULL 2-ELECTRON CI + HUND SPLITTING + FERMI HOLE
// =================================================================================================

export interface HeliumResult {
  readonly eHePlus1s: number
  readonly eHeRhf: number
  readonly eHeCiSingletGround: number
  readonly eHeCorr: number
  readonly ie1He: number
  readonly j1s2s: number
  readonly k1s2s: number
  readonly eHe1s2sOrthoTriplet: number
  readonly eHe1s2sParaSinglet: number
  readonly hundOrthoParaSplit: number
  readonly eHeCiTripletLowest: number
  readonly eHeCiSingletExcited: number
  readonly heR1s2: number
  readonly heROrtho: number
  readonly heRPara: number
  readonly fermiHoleSameSpinCoinc: number
  readonly fermiHoleOppSpinCoinc: number
  readonly rhfScfResidual: number
  readonly psi1s: Float64Array
  readonly psi2s: Float64Array
}

export function solveHelium3d(
  kernel: PoissonKernel3D,
  ws: A1gWorkspace,
  disableCorrelation = false,
  flipExchangeSign = false,
): HeliumResult {
  const l = kernel.l
  const kind = kernel.kind
  const n3 = l * l * l
  const vHe = new Float64Array(n3)
  for (let i = 0; i < n3; i++) vHe[i] = -2.0 * G_COUL * atNum(kernel.phi, i)

  const bA1g = buildOhBasis(l, 'A1g')
  const bT1ux = buildOhBasis(l, 'T1uX')
  const bT1uy = buildOhBasis(l, 'T1uY')
  const bT1uz = buildOhBasis(l, 'T1uZ')

  const eHePlus1s = at(projectAndSolveSubspace(l, kind, T_HOP, vHe, bA1g, 1).energies, 0)
  const rhf = solveClosed1sScf(ws, 2.0, 2.0)

  const rho1s = new Float64Array(n3)
  for (let i = 0; i < n3; i++) {
    const p = atNum(rhf.psi3d, i)
    rho1s[i] = p * p
  }
  const j1s3d = convolvePhi3d(kernel, rho1s)
  const vFockHe = new Float64Array(n3)
  for (let i = 0; i < n3; i++) vFockHe[i] = atNum(vHe, i) + G_COUL * atNum(j1s3d, i)

  const sOrbs = projectAndSolveSubspace(l, kind, T_HOP, vFockHe, bA1g, 3).states3d
  const pxOrb = at(projectAndSolveSubspace(l, kind, T_HOP, vFockHe, bT1ux, 1).states3d, 0)
  const pyOrb = at(projectAndSolveSubspace(l, kind, T_HOP, vFockHe, bT1uy, 1).states3d, 0)
  const pzOrb = at(projectAndSolveSubspace(l, kind, T_HOP, vFockHe, bT1uz, 1).states3d, 0)

  const o0 = new Float64Array(at(sOrbs, 0))
  const o1 = new Float64Array(at(sOrbs, 1))
  canonicalizeSign(o0, (x, y, z) => (x === 0 && y === 0 && z === 0 ? 1.0 : 0.0), l)
  canonicalizeSign(o1, (x, y, z) => (x === 0 && y === 0 && z === 0 ? 1.0 : 0.0), l)

  const orbs: readonly Float64Array[] = disableCorrelation
    ? [o0, o1]
    : [o0, o1, new Float64Array(at(sOrbs, 2)), pxOrb, pyOrb, pzOrb]
  const m = orbs.length

  const h1Mo = new Float64Array(m * m)
  for (let q = 0; q < m; q++) {
    const hq = applyH3d(l, kind, T_HOP, vHe, at(orbs, q))
    for (let p = 0; p < m; p++) {
      let acc = 0.0
      const op = at(orbs, p)
      for (let i = 0; i < n3; i++) acc += atNum(op, i) * atNum(hq, i)
      h1Mo[p * m + q] = acc
    }
  }

  const vPair: Float64Array[] = new Array<Float64Array>(m * m)
  for (let p = 0; p < m; p++) {
    for (let q = p; q < m; q++) {
      const rho = new Float64Array(n3)
      const op = at(orbs, p)
      const oq = at(orbs, q)
      for (let i = 0; i < n3; i++) rho[i] = atNum(op, i) * atNum(oq, i)
      const vp = convolvePhi3d(kernel, rho)
      vPair[p * m + q] = vp
      vPair[q * m + p] = vp
    }
  }
  const getEri = (p: number, q: number, r: number, s: number): number => {
    const vrs = at(vPair, r * m + s)
    const op = at(orbs, p)
    const oq = at(orbs, q)
    let acc = 0.0
    for (let i = 0; i < n3; i++) acc += atNum(op, i) * atNum(oq, i) * atNum(vrs, i)
    return G_COUL * acc
  }

  const j1s2s = getEri(0, 0, 1, 1)
  const k1s2s = getEri(0, 1, 0, 1)
  const exchSign = flipExchangeSign ? 1.0 : -1.0
  const eHe1s2sOrthoTriplet = atNum(h1Mo, 0) + atNum(h1Mo, m + 1) + j1s2s + exchSign * k1s2s
  const eHe1s2sParaSinglet = atNum(h1Mo, 0) + atNum(h1Mo, m + 1) + j1s2s + k1s2s

  const h1Term = (p: number, q: number, r: number, s: number): number =>
    (q === s ? atNum(h1Mo, p * m + r) : 0.0) + (p === r ? atNum(h1Mo, q * m + s) : 0.0)

  const sPairs: (readonly [number, number])[] = []
  const ciM = disableCorrelation ? 1 : m
  for (let a = 0; a < ciM; a++) {
    for (let b = a; b < ciM; b++) sPairs.push([a, b])
  }
  const dimS = sPairs.length
  const hS = new Float64Array(dimS * dimS)
  for (let i = 0; i < dimS; i++) {
    const [a, b] = at(sPairs, i)
    for (let j = i; j < dimS; j++) {
      const [c, d] = at(sPairs, j)
      const oneBody =
        a === b && c === d
          ? h1Term(a, a, c, c)
          : a === b && c !== d
            ? (h1Term(a, a, c, d) + h1Term(a, a, d, c)) / Math.SQRT2
            : a !== b && c === d
              ? (h1Term(a, b, c, c) + h1Term(b, a, c, c)) / Math.SQRT2
              : 0.5 *
                (h1Term(a, b, c, d) +
                  h1Term(a, b, d, c) +
                  h1Term(b, a, c, d) +
                  h1Term(b, a, d, c))
      const twoBody =
        a === b && c === d
          ? getEri(a, c, a, c)
          : a === b && c !== d
            ? Math.SQRT2 * getEri(a, c, a, d)
            : a !== b && c === d
              ? Math.SQRT2 * getEri(a, c, b, c)
              : getEri(a, c, b, d) + getEri(a, d, b, c)
      const val = oneBody + twoBody
      hS[i * dimS + j] = val
      hS[j * dimS + i] = val
    }
  }
  const { values: sVals, vectors: sVecs } = symmetricEigen(hS, dimS)
  const eHeCiSingletGround = atNum(sVals, 0)
  const eHeCiSingletExcited = dimS > 1 ? atNum(sVals, 1) : eHe1s2sParaSinglet

  const tPairs: (readonly [number, number])[] = []
  for (let a = 0; a < m; a++) {
    for (let b = a + 1; b < m; b++) tPairs.push([a, b])
  }
  const dimT = tPairs.length
  const hT = new Float64Array(dimT * dimT)
  for (let i = 0; i < dimT; i++) {
    const [a, b] = at(tPairs, i)
    for (let j = i; j < dimT; j++) {
      const [c, d] = at(tPairs, j)
      const oneBody =
        0.5 *
        (h1Term(a, b, c, d) - h1Term(a, b, d, c) - h1Term(b, a, c, d) + h1Term(b, a, d, c))
      const twoBody = getEri(a, c, b, d) + exchSign * getEri(a, d, b, c)
      const val = oneBody + twoBody
      hT[i * dimT + j] = val
      hT[j * dimT + i] = val
    }
  }
  const { values: tVals, vectors: tVecs } = symmetricEigen(hT, dimT)
  const eHeCiTripletLowest = atNum(tVals, 0)

  // Exact 3D one-electron mean radii <r> = 0.5 * <Psi | r_1 + r_2 | Psi>
  const rMo = new Float64Array(m * m)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        const idx = siteIdx(x, y, z, l)
        const rr = minImageRadius(x, y, z, l)
        for (let p = 0; p < m; p++) {
          const vp = atNum(at(orbs, p), idx) * rr
          for (let q = p; q < m; q++) {
            rMo[p * m + q] = atNum(rMo, p * m + q) + vp * atNum(at(orbs, q), idx)
          }
        }
      }
    }
  }
  for (let p = 0; p < m; p++) {
    for (let q = p + 1; q < m; q++) {
      rMo[q * m + p] = atNum(rMo, p * m + q)
    }
  }
  const r1Term = (p: number, q: number, r: number, s: number): number =>
    (q === s ? atNum(rMo, p * m + r) : 0.0) + (p === r ? atNum(rMo, q * m + s) : 0.0)
  const evalSingletR = (col: number): number => {
    let acc = 0.0
    for (let i = 0; i < dimS; i++) {
      const ci = atNum(sVecs, i * dimS + col)
      const [a, b] = at(sPairs, i)
      for (let j = 0; j < dimS; j++) {
        const cj = atNum(sVecs, j * dimS + col)
        const [c, d] = at(sPairs, j)
        const ob =
          a === b && c === d
            ? r1Term(a, a, c, c)
            : a === b && c !== d
              ? (r1Term(a, a, c, d) + r1Term(a, a, d, c)) / Math.SQRT2
              : a !== b && c === d
                ? (r1Term(a, b, c, c) + r1Term(b, a, c, c)) / Math.SQRT2
                : 0.5 *
                  (r1Term(a, b, c, d) +
                    r1Term(a, b, d, c) +
                    r1Term(b, a, c, d) +
                    r1Term(b, a, d, c))
        acc += ci * cj * ob
      }
    }
    return 0.5 * acc
  }
  const evalTripletR = (col: number): number => {
    let acc = 0.0
    for (let i = 0; i < dimT; i++) {
      const ci = atNum(tVecs, i * dimT + col)
      const [a, b] = at(tPairs, i)
      for (let j = 0; j < dimT; j++) {
        const cj = atNum(tVecs, j * dimT + col)
        const [c, d] = at(tPairs, j)
        const ob =
          0.5 * (r1Term(a, b, c, d) - r1Term(a, b, d, c) - r1Term(b, a, c, d) + r1Term(b, a, d, c))
        acc += ci * cj * ob
      }
    }
    return 0.5 * acc
  }
  const heR1s2 = evalSingletR(0)
  const heRPara = dimS > 1 ? evalSingletR(1) : 0.5 * (atNum(rMo, 0) + atNum(rMo, m + 1))
  const heROrtho = evalTripletR(0)

  let sameSpinCoinc = 0.0
  let oppSpinCoinc = 0.0
  for (let r = 0; r < n3; r++) {
    const aTerm = (atNum(o0, r) * atNum(o1, r) + exchSign * atNum(o1, r) * atNum(o0, r)) / Math.SQRT2
    const sTerm = (atNum(o0, r) * atNum(o1, r) + atNum(o1, r) * atNum(o0, r)) / Math.SQRT2
    sameSpinCoinc += aTerm * aTerm
    oppSpinCoinc += sTerm * sTerm
  }

  return {
    eHePlus1s,
    eHeRhf: rhf.eTot,
    eHeCiSingletGround,
    eHeCorr: eHeCiSingletGround - rhf.eTot,
    ie1He: eHePlus1s - eHeCiSingletGround,
    j1s2s,
    k1s2s,
    eHe1s2sOrthoTriplet,
    eHe1s2sParaSinglet,
    hundOrthoParaSplit: eHe1s2sParaSinglet - eHe1s2sOrthoTriplet,
    eHeCiTripletLowest,
    eHeCiSingletExcited,
    heR1s2,
    heROrtho,
    heRPara,
    fermiHoleSameSpinCoinc: sameSpinCoinc,
    fermiHoleOppSpinCoinc: oppSpinCoinc,
    rhfScfResidual: rhf.scfRes,
    psi1s: rhf.psi3d,
    psi2s: o1,
  }
}

// =================================================================================================
// PART 1C: 3D LITHIUM ROHF (1s^2 2s) VS BOSONIC 1s^3 NEGATIVE CONTROL
// =================================================================================================

export interface LithiumResult {
  readonly eLiPlus1s2: number
  readonly eLiPauliRohf: number
  readonly eLiBoson1s3: number
  readonly pauliStabilityGap: number
  readonly ie1Li: number
  readonly r1sCore: number
  readonly r2sValence: number
  readonly r1sBoson: number
  readonly shellRadiusRatio2sOver1s: number
  readonly rohfScfResidual: number
  readonly rohfFull3dVerifyErr: number
  readonly bosonScfResidual: number
  readonly psi1sCore: Float64Array
  readonly psi2sValence: Float64Array
  readonly psiBoson1s: Float64Array
}

export function solveLithium3d(
  kernel: PoissonKernel3D,
  ws: A1gWorkspace,
  disablePauli = false,
): LithiumResult {
  const l = kernel.l
  const d = ws.dim
  const h1 = new Float64Array(d * d)
  for (let i = 0; i < d * d; i++) h1[i] = atNum(ws.tMat, i) + 3.0 * atNum(ws.v1Mat, i)

  const liPlus = solveClosed1sScf(ws, 3.0, 2.0)
  const liBoson = solveClosed1sScf(ws, 3.0, 3.0)

  const { vectors: vecs0 } = symmetricEigen(h1, d)
  const u1 = new Float64Array(d)
  const u2 = new Float64Array(d)
  for (let i = 0; i < d; i++) {
    u1[i] = atNum(vecs0, i * d)
    u2[i] = atNum(vecs0, i * d + 1)
  }

  let rohfRes = 1.0
  for (let iter = 0; iter < 250; iter++) {
    const fc = new Float64Array(h1)
    const fo = new Float64Array(h1)
    for (let a = 0; a < d; a++) {
      let j1A = 0.0
      let j2A = 0.0
      for (let b = 0; b < d; b++) {
        const mab = atNum(ws.mCoul, a * d + b)
        j1A += mab * atNum(u1, b) * atNum(u1, b)
        j2A += mab * atNum(u2, b) * atNum(u2, b)
      }
      fc[a * d + a] = atNum(fc, a * d + a) + j1A + j2A
      fo[a * d + a] = atNum(fo, a * d + a) + 2.0 * j1A
      if (!disablePauli) {
        for (let b = 0; b < d; b++) {
          const mab = atNum(ws.mCoul, a * d + b)
          fc[a * d + b] = atNum(fc, a * d + b) - 0.5 * atNum(u2, a) * atNum(u2, b) * mab
          fo[a * d + b] = atNum(fo, a * d + b) - atNum(u1, a) * atNum(u1, b) * mab
        }
      }
    }

    if (disablePauli) {
      // Live perturbed SCF with Pauli exclusion and u2 _|_ u1 orthogonalization disabled:
      // u1 and u2 relax independently into the lowest eigenmodes of their Hartree Fock operators.
      let res1Sq = 0.0
      let res2Sq = 0.0
      let eps1 = 0.0
      let eps2 = 0.0
      const fcU1 = new Float64Array(d)
      const foU2 = new Float64Array(d)
      for (let i = 0; i < d; i++) {
        let s1 = 0.0
        let s2 = 0.0
        for (let j = 0; j < d; j++) {
          s1 += atNum(fc, i * d + j) * atNum(u1, j)
          s2 += atNum(fo, i * d + j) * atNum(u2, j)
        }
        fcU1[i] = s1
        foU2[i] = s2
        eps1 += atNum(u1, i) * s1
        eps2 += atNum(u2, i) * s2
      }
      for (let i = 0; i < d; i++) {
        const d1 = atNum(fcU1, i) - eps1 * atNum(u1, i)
        const d2 = atNum(foU2, i) - eps2 * atNum(u2, i)
        res1Sq += d1 * d1
        res2Sq += d2 * d2
      }
      rohfRes = Math.max(Math.sqrt(res1Sq), Math.sqrt(res2Sq))
      if (rohfRes < 1e-12) break

      const evC = symmetricEigen(fc, d).vectors
      const evO = symmetricEigen(fo, d).vectors
      let ov1 = 0.0
      let ov2 = 0.0
      for (let i = 0; i < d; i++) {
        ov1 += atNum(u1, i) * atNum(evC, i * d)
        ov2 += atNum(u2, i) * atNum(evO, i * d)
      }
      const s1 = ov1 < 0.0 ? -1.0 : 1.0
      const s2 = ov2 < 0.0 ? -1.0 : 1.0
      const mix = 0.55
      let n1Sq = 0.0
      let n2Sq = 0.0
      for (let i = 0; i < d; i++) {
        const v1 = (1.0 - mix) * atNum(u1, i) + mix * s1 * atNum(evC, i * d)
        const v2 = (1.0 - mix) * atNum(u2, i) + mix * s2 * atNum(evO, i * d)
        u1[i] = v1
        u2[i] = v2
        n1Sq += v1 * v1
        n2Sq += v2 * v2
      }
      const inv1 = 1.0 / Math.sqrt(n1Sq)
      const inv2 = 1.0 / Math.sqrt(n2Sq)
      for (let i = 0; i < d; i++) {
        u1[i] = atNum(u1, i) * inv1
        u2[i] = atNum(u2, i) * inv2
      }
      continue
    }

    const fcU1 = new Float64Array(d)
    const fcU2 = new Float64Array(d)
    const foU2 = new Float64Array(d)
    const foU1 = new Float64Array(d)
    for (let i = 0; i < d; i++) {
      let s1 = 0.0
      let s12 = 0.0
      let s2 = 0.0
      let s3 = 0.0
      for (let j = 0; j < d; j++) {
        const fcij = atNum(fc, i * d + j)
        const foij = atNum(fo, i * d + j)
        s1 += fcij * atNum(u1, j)
        s12 += fcij * atNum(u2, j)
        s2 += foij * atNum(u2, j)
        s3 += foij * atNum(u1, j)
      }
      fcU1[i] = s1
      fcU2[i] = s12
      foU2[i] = s2
      foU1[i] = s3
    }

    let fc11 = 0.0
    let fc21 = 0.0
    let fc22 = 0.0
    let fo12 = 0.0
    let fo22 = 0.0
    let fo21 = 0.0
    for (let i = 0; i < d; i++) {
      fc11 += atNum(u1, i) * atNum(fcU1, i)
      fc21 += atNum(u2, i) * atNum(fcU1, i)
      fc22 += atNum(u2, i) * atNum(fcU2, i)
      fo12 += atNum(u1, i) * atNum(foU2, i)
      fo22 += atNum(u2, i) * atNum(foU2, i)
      fo21 += atNum(u2, i) * atNum(foU1, i)
    }

    let gCvSq = 0.0
    let gOvSq = 0.0
    for (let i = 0; i < d; i++) {
      const rc = atNum(fcU1, i) - fc11 * atNum(u1, i) - fc21 * atNum(u2, i)
      const ro = atNum(foU2, i) - fo12 * atNum(u1, i) - fo22 * atNum(u2, i)
      gCvSq += rc * rc
      gOvSq += ro * ro
    }
    const gCo = Math.abs(2.0 * fc21 - fo21)
    rohfRes = Math.max(Math.sqrt(gCvSq), Math.sqrt(gOvSq), gCo)
    if (rohfRes < 1e-12) break

    const fEff = new Float64Array(d * d)
    for (let i = 0; i < d; i++) {
      const u1i = atNum(u1, i)
      const u2i = atNum(u2, i)
      const rcI = atNum(fcU1, i) - fc11 * u1i - fc21 * u2i
      const roI = atNum(foU2, i) - fo12 * u1i - fo22 * u2i
      for (let j = 0; j < d; j++) {
        const u1j = atNum(u1, j)
        const u2j = atNum(u2, j)
        const pvFcPv =
          atNum(fc, i * d + j) -
          u1i * atNum(fcU1, j) -
          atNum(fcU1, i) * u1j -
          u2i * atNum(fcU2, j) -
          atNum(fcU2, i) * u2j +
          u1i * u1j * fc11 +
          u2i * u2j * fc22 +
          (u1i * u2j + u2i * u1j) * fc21
        const rcJ = atNum(fcU1, j) - fc11 * u1j - fc21 * u2j
        const roJ = atNum(foU2, j) - fo12 * u1j - fo22 * u2j
        const cv = u1i * rcJ + rcI * u1j
        const ov = u2i * roJ + roI * u2j
        const co = (2.0 * fc21 - fo21) * (u1i * u2j + u2i * u1j)
        const cc = fc11 * u1i * u1j
        const oo = fo22 * u2i * u2j
        const pvIj = (i === j ? 1.0 : 0.0) - u1i * u1j - u2i * u2j
        fEff[i * d + j] = pvFcPv + 0.5 * pvIj + cv + ov + co + cc + oo
      }
    }
    for (let i = 0; i < d; i++) {
      for (let j = i + 1; j < d; j++) {
        const avg = 0.5 * (atNum(fEff, i * d + j) + atNum(fEff, j * d + i))
        fEff[i * d + j] = avg
        fEff[j * d + i] = avg
      }
    }

    const { vectors: evecs } = symmetricEigen(fEff, d)
    let ov1 = 0.0
    let ov2 = 0.0
    for (let i = 0; i < d; i++) {
      ov1 += atNum(u1, i) * atNum(evecs, i * d)
      ov2 += atNum(u2, i) * atNum(evecs, i * d + 1)
    }
    const s1 = ov1 < 0.0 ? -1.0 : 1.0
    const s2 = ov2 < 0.0 ? -1.0 : 1.0
    const mix = 0.55
    for (let i = 0; i < d; i++) {
      u1[i] = (1.0 - mix) * atNum(u1, i) + mix * s1 * atNum(evecs, i * d)
      u2[i] = (1.0 - mix) * atNum(u2, i) + mix * s2 * atNum(evecs, i * d + 1)
    }
    let norm1Sq = 0.0
    for (let i = 0; i < d; i++) norm1Sq += atNum(u1, i) * atNum(u1, i)
    const inv1 = 1.0 / Math.sqrt(norm1Sq)
    for (let i = 0; i < d; i++) u1[i] = atNum(u1, i) * inv1

    let dot12 = 0.0
    for (let i = 0; i < d; i++) dot12 += atNum(u1, i) * atNum(u2, i)
    let norm2Sq = 0.0
    for (let i = 0; i < d; i++) {
      const v = atNum(u2, i) - dot12 * atNum(u1, i)
      u2[i] = v
      norm2Sq += v * v
    }
    const inv2 = 1.0 / Math.sqrt(norm2Sq)
    for (let i = 0; i < d; i++) u2[i] = atNum(u2, i) * inv2
  }

  let h11 = 0.0
  let h22 = 0.0
  for (let i = 0; i < d; i++) {
    for (let j = 0; j < d; j++) {
      const hij = atNum(h1, i * d + j)
      h11 += atNum(u1, i) * hij * atNum(u1, j)
      h22 += atNum(u2, i) * hij * atNum(u2, j)
    }
  }
  let j11 = 0.0
  let j12 = 0.0
  let k12 = 0.0
  for (let a = 0; a < d; a++) {
    const u1a = atNum(u1, a)
    const u2a = atNum(u2, a)
    for (let b = 0; b < d; b++) {
      const mab = atNum(ws.mCoul, a * d + b)
      const u1b = atNum(u1, b)
      const u2b = atNum(u2, b)
      j11 += u1a * u1a * mab * u1b * u1b
      j12 += u1a * u1a * mab * u2b * u2b
      k12 += u1a * u2a * mab * u1b * u2b
    }
  }
  const eLiPauliRohf = disablePauli
    ? 2.0 * h11 + h22 + j11 + 2.0 * j12
    : 2.0 * h11 + h22 + j11 + 2.0 * j12 - k12

  const psi1sCore = expandA1gVec(ws, u1)
  const psi2sValence = expandA1gVec(ws, u2)

  // Full 3D independent energy verification via 3D cosine-DFT ERIs
  const n3 = l * l * l
  const vLi = new Float64Array(n3)
  for (let i = 0; i < n3; i++) vLi[i] = -3.0 * G_COUL * atNum(kernel.phi, i)
  const hPsi1 = applyH3d(l, kernel.kind, T_HOP, vLi, psi1sCore)
  const hPsi2 = applyH3d(l, kernel.kind, T_HOP, vLi, psi2sValence)
  let h113d = 0.0
  let h223d = 0.0
  for (let i = 0; i < n3; i++) {
    h113d += atNum(psi1sCore, i) * atNum(hPsi1, i)
    h223d += atNum(psi2sValence, i) * atNum(hPsi2, i)
  }
  const j113d = eri3d(kernel, psi1sCore, psi1sCore, psi1sCore, psi1sCore)
  const j123d = eri3d(kernel, psi1sCore, psi1sCore, psi2sValence, psi2sValence)
  const k123d = eri3d(kernel, psi1sCore, psi2sValence, psi1sCore, psi2sValence)
  const e3dCheck = disablePauli
    ? 2.0 * h113d + h223d + j113d + 2.0 * j123d
    : 2.0 * h113d + h223d + j113d + 2.0 * j123d - k123d

  const r1sCore = expectationR(l, psi1sCore)
  const r2sValence = expectationR(l, psi2sValence)
  const r1sBoson = expectationR(l, liBoson.psi3d)

  return {
    eLiPlus1s2: liPlus.eTot,
    eLiPauliRohf,
    eLiBoson1s3: liBoson.eTot,
    pauliStabilityGap: eLiPauliRohf - liBoson.eTot,
    ie1Li: liPlus.eTot - eLiPauliRohf,
    r1sCore,
    r2sValence,
    r1sBoson,
    shellRadiusRatio2sOver1s: r2sValence / r1sCore,
    rohfScfResidual: rohfRes,
    rohfFull3dVerifyErr: Math.abs(eLiPauliRohf - e3dCheck),
    bosonScfResidual: liBoson.scfRes,
    psi1sCore,
    psi2sValence,
    psiBoson1s: liBoson.psi3d,
  }
}

// =================================================================================================
// PART 1D: 3D MOLECULAR BONDING (H_2^+ AND H_2) & ORIENTATION ISOTROPY
// =================================================================================================

function buildD4hAxialBasis(l: number, rBond: number, gerade: boolean): readonly SparseBasisVec[] {
  const half = l >> 1
  const refl = (u: number): number => (l - u) % l
  const invX = (x: number): number => (rBond + l - (x % l)) % l
  const sgnInv = gerade ? 1.0 : -1.0

  const visited = new Uint8Array(l)
  const xPairs: (readonly [number, number])[] = []
  for (let x = 0; x < l; x++) {
    if (visited[x]) continue
    const xp = invX(x)
    visited[x] = 1
    visited[xp] = 1
    xPairs.push([x, xp])
  }

  const basis: SparseBasisVec[] = []
  for (const [x1, x2] of xPairs) {
    for (let b = 0; b <= half; b++) {
      for (let c = b; c <= half; c++) {
        const acc = new Map<number, number>()
        for (const [yy, zz] of [
          [b, c],
          [c, b],
        ] as const) {
          for (let sy = 0; sy < 2; sy++) {
            const y = sy === 0 ? yy : refl(yy)
            for (let sz = 0; sz < 2; sz++) {
              const z = sz === 0 ? zz : refl(zz)
              const i1 = siteIdx(x1, y, z, l)
              const i2 = siteIdx(x2, y, z, l)
              acc.set(i1, (acc.get(i1) ?? 0.0) + 1.0)
              acc.set(i2, (acc.get(i2) ?? 0.0) + sgnInv)
            }
          }
        }
        let normSq = 0.0
        for (const v of acc.values()) normSq += v * v
        if (normSq > 1e-12) {
          const inv = 1.0 / Math.sqrt(normSq)
          const entries = [...acc.entries()]
            .filter(([, v]) => Math.abs(v) > 1e-14)
            .sort((a, b) => a[0] - b[0])
            .map(([site, v]) => ({ site, coeff: v * inv }))
          basis.push(entries)
        }
      }
    }
  }
  return basis
}

function solve3dLanczosLowest(
  l: number,
  kind: StencilKind,
  vPot: Float64Array,
  seedVec: Float64Array,
  numSteps: number,
  numStates: number,
): { readonly energies: readonly number[]; readonly maxResidual: number } {
  const n3 = l * l * l
  const m = Math.min(numSteps, n3)
  const q: Float64Array[] = []
  const q0 = new Float64Array(seedVec)
  let n0Sq = 0.0
  for (let i = 0; i < n3; i++) n0Sq += atNum(q0, i) * atNum(q0, i)
  const inv0 = 1.0 / Math.sqrt(n0Sq)
  for (let i = 0; i < n3; i++) q0[i] = atNum(q0, i) * inv0
  q.push(q0)

  const alpha: number[] = []
  const beta: number[] = []

  for (let k = 0; k < m; k++) {
    const qk = at(q, k)
    const w = applyH3d(l, kind, T_HOP, vPot, qk)
    if (k > 0) {
      const bPrev = at(beta, k - 1)
      const qPrev = at(q, k - 1)
      for (let i = 0; i < n3; i++) w[i] = atNum(w, i) - bPrev * atNum(qPrev, i)
    }
    let aK = 0.0
    for (let i = 0; i < n3; i++) aK += atNum(qk, i) * atNum(w, i)
    alpha.push(aK)
    for (let i = 0; i < n3; i++) w[i] = atNum(w, i) - aK * atNum(qk, i)
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j <= k; j++) {
        const qj = at(q, j)
        let dot = 0.0
        for (let i = 0; i < n3; i++) dot += atNum(qj, i) * atNum(w, i)
        for (let i = 0; i < n3; i++) w[i] = atNum(w, i) - dot * atNum(qj, i)
      }
    }
    let bSq = 0.0
    for (let i = 0; i < n3; i++) bSq += atNum(w, i) * atNum(w, i)
    const bK = Math.sqrt(bSq)
    if (k + 1 < m) {
      if (bK < 1e-14) break
      beta.push(bK)
      const inv = 1.0 / bK
      for (let i = 0; i < n3; i++) w[i] = atNum(w, i) * inv
      q.push(w)
    }
  }

  const dim = alpha.length
  const tMat = new Float64Array(dim * dim)
  for (let i = 0; i < dim; i++) {
    tMat[i * dim + i] = at(alpha, i)
    if (i + 1 < dim) {
      const bi = at(beta, i)
      tMat[i * dim + (i + 1)] = bi
      tMat[(i + 1) * dim + i] = bi
    }
  }
  const { values, vectors } = symmetricEigen(tMat, dim)
  const take = Math.min(numStates, dim)
  const energies: number[] = []
  let maxRes = 0.0
  for (let s = 0; s < take; s++) {
    const psi = new Float64Array(n3)
    for (let j = 0; j < dim; j++) {
      const cj = atNum(vectors, j * dim + s)
      const qj = at(q, j)
      for (let i = 0; i < n3; i++) psi[i] = atNum(psi, i) + cj * atNum(qj, i)
    }
    let nSq = 0.0
    for (let i = 0; i < n3; i++) nSq += atNum(psi, i) * atNum(psi, i)
    const inv = 1.0 / Math.sqrt(nSq)
    for (let i = 0; i < n3; i++) psi[i] = atNum(psi, i) * inv
    const eS = atNum(values, s)
    maxRes = Math.max(maxRes, h3dResidual(l, kind, T_HOP, vPot, psi, eS))
    energies.push(eS)
  }
  return { energies, maxResidual: maxRes }
}

function diatomicNuclearPot(
  kernel: PoissonKernel3D,
  rb: readonly [number, number, number],
): Float64Array {
  const l = kernel.l
  const n3 = l * l * l
  const [bx, by, bz] = rb
  const v = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        const idx = siteIdx(x, y, z, l)
        const dx = modPos(x - bx, l)
        const dy = modPos(y - by, l)
        const dz = modPos(z - bz, l)
        v[idx] = -G_COUL * (atNum(kernel.phi, idx) + atNum(kernel.phi, siteIdx(dx, dy, dz, l)))
      }
    }
  }
  return v
}

export interface DiatomicPoint {
  readonly r: number
  readonly vNn: number
  readonly eH2PlusSigmaG: number
  readonly eH2PlusSigmaU: number
  readonly eH2Singlet: number
  readonly eH2Triplet: number
  readonly rMeanSg: number
  readonly rMeanSu: number
  readonly rMeanSinglet: number
  readonly rMeanTriplet: number
  readonly singletDoubleOcc: number
  readonly tripletDoubleOcc: number
  readonly psiSigmaG: Float64Array
  readonly psiSigmaU: Float64Array
}

export function solveDiatomicAxialPoint(
  kernel: PoissonKernel3D,
  rBond: number,
  zeroVnn = false,
  removeTripletPauli = false,
): DiatomicPoint {
  const l = kernel.l
  const kind = kernel.kind
  const n3 = l * l * l
  const vPot = diatomicNuclearPot(kernel, [rBond, 0, 0])
  const vNn = zeroVnn ? 0.0 : G_COUL * atNum(kernel.phi, siteIdx(rBond, 0, 0, l))

  const bg = buildD4hAxialBasis(l, rBond, true)
  const bu = buildD4hAxialBasis(l, rBond, false)
  const ng = Math.min(4, bg.length)
  const nu = Math.min(3, bu.length)

  const gRes = projectAndSolveSubspace(l, kind, T_HOP, vPot, bg, ng)
  const uRes = projectAndSolveSubspace(l, kind, T_HOP, vPot, bu, nu)

  const mos: Float64Array[] = []
  const eps: number[] = []
  for (let i = 0; i < ng; i++) {
    eps.push(at(gRes.energies, i))
    mos.push(new Float64Array(at(gRes.states3d, i)))
  }
  for (let i = 0; i < nu; i++) {
    eps.push(at(uRes.energies, i))
    mos.push(new Float64Array(at(uRes.states3d, i)))
  }
  const sg0 = at(mos, 0)
  if (atNum(sg0, 0) < 0.0) {
    for (let i = 0; i < n3; i++) sg0[i] = -atNum(sg0, i)
  }
  const su0 = at(mos, ng)
  const probeX = rBond === 0 ? 1 : 0
  if (atNum(su0, siteIdx(probeX, 0, 0, l)) < 0.0) {
    for (let i = 0; i < n3; i++) su0[i] = -atNum(su0, i)
  }

  const m = ng + nu
  const vPair: Float64Array[] = new Array<Float64Array>(m * m)
  for (let p = 0; p < m; p++) {
    for (let q = p; q < m; q++) {
      const rho = new Float64Array(n3)
      const op = at(mos, p)
      const oq = at(mos, q)
      for (let i = 0; i < n3; i++) rho[i] = atNum(op, i) * atNum(oq, i)
      const vp = convolvePhi3d(kernel, rho)
      vPair[p * m + q] = vp
      vPair[q * m + p] = vp
    }
  }
  const getEri = (p: number, q: number, r: number, s: number): number => {
    const vrs = at(vPair, r * m + s)
    const op = at(mos, p)
    const oq = at(mos, q)
    let acc = 0.0
    for (let i = 0; i < n3; i++) acc += atNum(op, i) * atNum(oq, i) * atNum(vrs, i)
    return G_COUL * acc
  }

  const sPairs: (readonly [number, number])[] = []
  for (let a = 0; a < ng; a++) for (let b = a; b < ng; b++) sPairs.push([a, b])
  for (let a = ng; a < m; a++) for (let b = a; b < m; b++) sPairs.push([a, b])

  const dimS = sPairs.length
  const hS = new Float64Array(dimS * dimS)
  for (let i = 0; i < dimS; i++) {
    const [a, b] = at(sPairs, i)
    for (let j = i; j < dimS; j++) {
      const [c, d] = at(sPairs, j)
      let val = i === j ? at(eps, a) + at(eps, b) + vNn : 0.0
      const twoBody =
        a === b && c === d
          ? getEri(a, c, a, c)
          : a === b && c !== d
            ? Math.SQRT2 * getEri(a, c, a, d)
            : a !== b && c === d
              ? Math.SQRT2 * getEri(a, c, b, c)
              : getEri(a, c, b, d) + getEri(a, d, b, c)
      val += twoBody
      hS[i * dimS + j] = val
      hS[j * dimS + i] = val
    }
  }
  const { values: sVals, vectors: sVecs } = symmetricEigen(hS, dimS)
  const eH2Singlet = atNum(sVals, 0)

  let singletDoubleOcc = 0.0
  for (let r = 0; r < n3; r++) {
    let amp = 0.0
    for (let idx = 0; idx < dimS; idx++) {
      const c0 = atNum(sVecs, idx * dimS)
      const [a, b] = at(sPairs, idx)
      const ma = atNum(at(mos, a), r)
      const mb = atNum(at(mos, b), r)
      amp += a === b ? c0 * ma * ma : c0 * Math.SQRT2 * ma * mb
    }
    singletDoubleOcc += amp * amp
  }

  const exchSign = removeTripletPauli ? 1.0 : -1.0
  const tPairs: (readonly [number, number])[] = []
  for (let a = 0; a < ng; a++) for (let b = ng; b < m; b++) tPairs.push([a, b])
  const dimT = tPairs.length
  const hT = new Float64Array(dimT * dimT)
  for (let i = 0; i < dimT; i++) {
    const [a, b] = at(tPairs, i)
    for (let j = i; j < dimT; j++) {
      const [c, d] = at(tPairs, j)
      let val = i === j ? at(eps, a) + at(eps, b) + vNn : 0.0
      val += getEri(a, c, b, d) + exchSign * getEri(a, d, b, c)
      hT[i * dimT + j] = val
      hT[j * dimT + i] = val
    }
  }
  const { values: tVals, vectors: tVecs } = symmetricEigen(hT, dimT)
  const eH2Triplet = atNum(tVals, 0)

  let tripletDoubleOcc = 0.0
  for (let r = 0; r < n3; r++) {
    let amp = 0.0
    for (let idx = 0; idx < dimT; idx++) {
      const c0 = atNum(tVecs, idx * dimT)
      const [a, b] = at(tPairs, idx)
      const ma = atNum(at(mos, a), r)
      const mb = atNum(at(mos, b), r)
      amp += (c0 * (ma * mb + exchSign * mb * ma)) / Math.SQRT2
    }
    tripletDoubleOcc += amp * amp
  }

  // Exact 3D mean radii <r> measured from the bond midpoint (rBond/2, 0, 0)
  const rMo = new Float64Array(m * m)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        const idx = siteIdx(x, y, z, l)
        const rr = diatomicMidpointRadius(x, y, z, rBond, l)
        for (let p = 0; p < m; p++) {
          const vp = atNum(at(mos, p), idx) * rr
          for (let q = p; q < m; q++) {
            rMo[p * m + q] = atNum(rMo, p * m + q) + vp * atNum(at(mos, q), idx)
          }
        }
      }
    }
  }
  for (let p = 0; p < m; p++) {
    for (let q = p + 1; q < m; q++) {
      rMo[q * m + p] = atNum(rMo, p * m + q)
    }
  }
  const rMeanSg = atNum(rMo, 0)
  const rMeanSu = atNum(rMo, ng * m + ng)
  const r1Term = (p: number, q: number, r: number, s: number): number =>
    (q === s ? atNum(rMo, p * m + r) : 0.0) + (p === r ? atNum(rMo, q * m + s) : 0.0)

  let rSingAcc = 0.0
  for (let i = 0; i < dimS; i++) {
    const ci = atNum(sVecs, i * dimS)
    const [a, b] = at(sPairs, i)
    for (let j = 0; j < dimS; j++) {
      const cj = atNum(sVecs, j * dimS)
      const [c, d] = at(sPairs, j)
      const ob =
        a === b && c === d
          ? r1Term(a, a, c, c)
          : a === b && c !== d
            ? (r1Term(a, a, c, d) + r1Term(a, a, d, c)) / Math.SQRT2
            : a !== b && c === d
              ? (r1Term(a, b, c, c) + r1Term(b, a, c, c)) / Math.SQRT2
              : 0.5 *
                (r1Term(a, b, c, d) +
                  r1Term(a, b, d, c) +
                  r1Term(b, a, c, d) +
                  r1Term(b, a, d, c))
      rSingAcc += ci * cj * ob
    }
  }
  const rMeanSinglet = 0.5 * rSingAcc

  let rTripAcc = 0.0
  for (let i = 0; i < dimT; i++) {
    const ci = atNum(tVecs, i * dimT)
    const [a, b] = at(tPairs, i)
    for (let j = 0; j < dimT; j++) {
      const cj = atNum(tVecs, j * dimT)
      const [c, d] = at(tPairs, j)
      const ob =
        0.5 * (r1Term(a, b, c, d) - r1Term(a, b, d, c) - r1Term(b, a, c, d) + r1Term(b, a, d, c))
      rTripAcc += ci * cj * ob
    }
  }
  const rMeanTriplet = 0.5 * rTripAcc

  return {
    r: rBond,
    vNn,
    eH2PlusSigmaG: at(eps, 0) + vNn,
    eH2PlusSigmaU: at(eps, ng) + vNn,
    eH2Singlet,
    eH2Triplet,
    rMeanSg,
    rMeanSu,
    rMeanSinglet,
    rMeanTriplet,
    singletDoubleOcc,
    tripletDoubleOcc,
    psiSigmaG: sg0,
    psiSigmaU: su0,
  }
}

export interface MolecularResult {
  readonly points: readonly DiatomicPoint[]
  readonly h2PlusREq: number
  readonly h2PlusEMin: number
  readonly h2PlusDe: number
  readonly h2REq: number
  readonly h2EMin: number
  readonly h2De: number
  readonly h2InnerWallExcess: number
  readonly h2TripletMinAbove2HBondRegion: number
  readonly h2TripletMinAbove2HAllR: number
  readonly h2PlusR3AxialD4: number
  readonly h2PlusR3OffaxisD4: number
  readonly h2PlusR3IsoErrD4: number
  readonly h2PlusR3AxialZ3: number
  readonly h2PlusR3OffaxisZ3: number
  readonly h2PlusR3IsoErrZ3: number
  readonly h2PlusR3IsoGain: number
  readonly h2PlusDiag110D4: number
  readonly h2PlusDiag110Z3: number
  readonly h2PlusAxialInterp2Sqrt2D4: number
  readonly h2PlusAxialInterp2Sqrt2Z3: number
  readonly h2Plus110IsoErrD4: number
  readonly h2Plus110IsoErrZ3: number
  readonly h2Plus110IsoGain: number
  readonly lanczosMaxResidual: number
}

function solveMolecular3d(
  kD4: PoissonKernel3D,
  kZ3: PoissonKernel3D,
  hD4: HydrogenSpectrum,
  zeroVnn = false,
  removeTripletPauli = false,
): MolecularResult {
  const l = kD4.l
  const maxR = Math.min(l >> 1, 5)
  const points: DiatomicPoint[] = []
  for (let r = 0; r <= maxR; r++) {
    points.push(solveDiatomicAxialPoint(kD4, r, zeroVnn, removeTripletPauli))
  }

  let h2PlusREq = 1
  let h2PlusEMin = at(points, 1).eH2PlusSigmaG
  let h2REq = 1
  let h2EMin = at(points, 1).eH2Singlet
  for (let i = 1; i < points.length; i++) {
    const pt = at(points, i)
    if (pt.eH2PlusSigmaG < h2PlusEMin) {
      h2PlusEMin = pt.eH2PlusSigmaG
      h2PlusREq = pt.r
    }
    if (pt.eH2Singlet < h2EMin) {
      h2EMin = pt.eH2Singlet
      h2REq = pt.r
    }
  }

  const h2PlusDissoc = Math.min(hD4.e1s, at(points, maxR).eH2PlusSigmaG)
  const h2PlusDe = h2PlusDissoc - h2PlusEMin
  const twoEH = 2.0 * hD4.e1s
  const h2Dissoc = Math.min(twoEH, at(points, maxR).eH2Singlet)
  const h2De = h2Dissoc - h2EMin
  const h2InnerWallExcess = at(points, 0).eH2Singlet - h2EMin

  let h2TripletMinAbove2HBondRegion = Number.POSITIVE_INFINITY
  for (let i = 1; i <= Math.min(3, maxR); i++) {
    const diff = at(points, i).eH2Triplet - twoEH
    if (diff < h2TripletMinAbove2HBondRegion) h2TripletMinAbove2HBondRegion = diff
  }
  let h2TripletMinAbove2HAllR = Number.POSITIVE_INFINITY
  for (let i = 1; i < points.length; i++) {
    const diff = at(points, i).eH2Triplet - twoEH
    if (diff < h2TripletMinAbove2HAllR) h2TripletMinAbove2HAllR = diff
  }

  const solveH2PlusGeom = (
    kern: PoissonKernel3D,
    rb: readonly [number, number, number],
  ): { readonly e: number; readonly res: number } => {
    const vPot = diatomicNuclearPot(kern, rb)
    const vNn = zeroVnn ? 0.0 : G_COUL * atNum(kern.phi, siteIdx(rb[0], rb[1], rb[2], l))
    const seed = new Float64Array(l * l * l).fill(0.01)
    seed[0] = 1.0
    seed[siteIdx(rb[0], rb[1], rb[2], l)] = 1.0
    const r = solve3dLanczosLowest(l, kern.kind, vPot, seed, 42, 1)
    return { e: at(r.energies, 0) + vNn, res: r.maxResidual }
  }

  const r3AxD4 = solveH2PlusGeom(kD4, [3, 0, 0])
  const r3OffD4 = solveH2PlusGeom(kD4, [2, 2, 1])
  const r3AxZ3 = solveH2PlusGeom(kZ3, [3, 0, 0])
  const r3OffZ3 = solveH2PlusGeom(kZ3, [2, 2, 1])

  const errR3D4 = Math.abs(r3AxD4.e - r3OffD4.e)
  const errR3Z3 = Math.abs(r3AxZ3.e - r3OffZ3.e)
  const gainR3 = errR3Z3 / Math.max(errR3D4, 1e-15)

  const diag110D4 = solveH2PlusGeom(kD4, [2, 2, 0])
  const diag110Z3 = solveH2PlusGeom(kZ3, [2, 2, 0])

  const z3Ax: number[] = []
  let rZ3Max = 0.0
  for (let r = 1; r <= 4; r++) {
    const res = solveH2PlusGeom(kZ3, [r, 0, 0])
    z3Ax.push(res.e)
    rZ3Max = Math.max(rZ3Max, res.res)
  }
  const d4Ax = [
    at(points, 1).eH2PlusSigmaG,
    at(points, 2).eH2PlusSigmaG,
    at(points, 3).eH2PlusSigmaG,
    at(points, 4).eH2PlusSigmaG,
  ]
  const lagrange4 = (ys: readonly number[], x: number): number => {
    const xs = [1.0, 2.0, 3.0, 4.0]
    let s = 0.0
    for (let i = 0; i < 4; i++) {
      let prod = at(ys, i)
      for (let j = 0; j < 4; j++) {
        if (i !== j) prod *= (x - at(xs, j)) / (at(xs, i) - at(xs, j))
      }
      s += prod
    }
    return s
  }
  const rDiag = 2.0 * Math.SQRT2
  const interpD4 = lagrange4(d4Ax, rDiag)
  const interpZ3 = lagrange4(z3Ax, rDiag)
  const err110D4 = Math.abs(diag110D4.e - interpD4)
  const err110Z3 = Math.abs(diag110Z3.e - interpZ3)
  const gain110 = err110Z3 / Math.max(err110D4, 1e-15)

  return {
    points,
    h2PlusREq,
    h2PlusEMin,
    h2PlusDe,
    h2REq,
    h2EMin,
    h2De,
    h2InnerWallExcess,
    h2TripletMinAbove2HBondRegion,
    h2TripletMinAbove2HAllR,
    h2PlusR3AxialD4: r3AxD4.e,
    h2PlusR3OffaxisD4: r3OffD4.e,
    h2PlusR3IsoErrD4: errR3D4,
    h2PlusR3AxialZ3: r3AxZ3.e,
    h2PlusR3OffaxisZ3: r3OffZ3.e,
    h2PlusR3IsoErrZ3: errR3Z3,
    h2PlusR3IsoGain: gainR3,
    h2PlusDiag110D4: diag110D4.e,
    h2PlusDiag110Z3: diag110Z3.e,
    h2PlusAxialInterp2Sqrt2D4: interpD4,
    h2PlusAxialInterp2Sqrt2Z3: interpZ3,
    h2Plus110IsoErrD4: err110D4,
    h2Plus110IsoErrZ3: err110Z3,
    h2Plus110IsoGain: gain110,
    lanczosMaxResidual: Math.max(
      r3AxD4.res,
      r3OffD4.res,
      r3AxZ3.res,
      r3OffZ3.res,
      diag110D4.res,
      diag110Z3.res,
      rZ3Max,
    ),
  }
}

// =================================================================================================
// PART 1E: LIVE UNITARY 2p_z <-> 1s RADIATIVE DIPOLE DYNAMICS ON b=3, D=5 {3,4,3,4} BULK TREE
// =================================================================================================

function besselJ(n: number, x: number): number {
  let sum = 0.0
  const halfX = 0.5 * x
  let term = Math.pow(halfX, n)
  for (let k = 1; k <= n; k++) term /= k
  const negX24 = -halfX * halfX
  for (let k = 0; k < 45; k++) {
    sum += term
    if (Math.abs(term) < 1e-17 * Math.max(Math.abs(sum), 1e-30)) break
    term *= negX24 / ((k + 1) * (n + k + 1))
  }
  return sum
}

interface SparseGraph {
  readonly n: number
  readonly diag: Float64Array
  readonly edges: readonly (readonly (readonly [number, number])[])[]
}

function applyGraph(
  g: SparseGraph,
  re: Float64Array,
  im: Float64Array,
  outRe: Float64Array,
  outIm: Float64Array,
): void {
  for (let i = 0; i < g.n; i++) {
    let sr = atNum(g.diag, i) * atNum(re, i)
    let si = atNum(g.diag, i) * atNum(im, i)
    for (const [j, w] of at(g.edges, i)) {
      sr += w * atNum(re, j)
      si += w * atNum(im, j)
    }
    outRe[i] = sr
    outIm[i] = si
  }
}

function graphEnergy(g: SparseGraph, re: Float64Array, im: Float64Array): number {
  const hr = new Float64Array(g.n)
  const hi = new Float64Array(g.n)
  applyGraph(g, re, im, hr, hi)
  let e = 0.0
  for (let i = 0; i < g.n; i++) e += atNum(re, i) * atNum(hr, i) + atNum(im, i) * atNum(hi, i)
  return e
}

function chebyshevStep(
  g: SparseGraph,
  re: Float64Array,
  im: Float64Array,
  dt: number,
  eCenter: number,
  eHalf: number,
  order: number,
): void {
  const n = g.n
  const x = eHalf * dt
  const invHalf = 1.0 / eHalf

  let tPrevRe = new Float64Array(re)
  let tPrevIm = new Float64Array(im)
  let tCurrRe = new Float64Array(n)
  let tCurrIm = new Float64Array(n)
  applyGraph(g, tPrevRe, tPrevIm, tCurrRe, tCurrIm)
  for (let i = 0; i < n; i++) {
    tCurrRe[i] = (atNum(tCurrRe, i) - eCenter * atNum(tPrevRe, i)) * invHalf
    tCurrIm[i] = (atNum(tCurrIm, i) - eCenter * atNum(tPrevIm, i)) * invHalf
  }

  const j0 = besselJ(0, x)
  const j1 = besselJ(1, x)
  const accRe = new Float64Array(n)
  const accIm = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    accRe[i] = j0 * atNum(tPrevRe, i) + 2.0 * j1 * atNum(tCurrIm, i)
    accIm[i] = j0 * atNum(tPrevIm, i) - 2.0 * j1 * atNum(tCurrRe, i)
  }

  const hRe = new Float64Array(n)
  const hIm = new Float64Array(n)
  let tNextRe = new Float64Array(n)
  let tNextIm = new Float64Array(n)

  for (let k = 2; k <= order; k++) {
    applyGraph(g, tCurrRe, tCurrIm, hRe, hIm)
    for (let i = 0; i < n; i++) {
      const sr = (atNum(hRe, i) - eCenter * atNum(tCurrRe, i)) * invHalf
      const si = (atNum(hIm, i) - eCenter * atNum(tCurrIm, i)) * invHalf
      tNextRe[i] = 2.0 * sr - atNum(tPrevRe, i)
      tNextIm[i] = 2.0 * si - atNum(tPrevIm, i)
    }
    const c = 2.0 * besselJ(k, x)
    const mod = k & 3
    if (mod === 0) {
      for (let i = 0; i < n; i++) {
        accRe[i] = atNum(accRe, i) + c * atNum(tNextRe, i)
        accIm[i] = atNum(accIm, i) + c * atNum(tNextIm, i)
      }
    } else if (mod === 1) {
      for (let i = 0; i < n; i++) {
        accRe[i] = atNum(accRe, i) + c * atNum(tNextIm, i)
        accIm[i] = atNum(accIm, i) - c * atNum(tNextRe, i)
      }
    } else if (mod === 2) {
      for (let i = 0; i < n; i++) {
        accRe[i] = atNum(accRe, i) - c * atNum(tNextRe, i)
        accIm[i] = atNum(accIm, i) - c * atNum(tNextIm, i)
      }
    } else {
      for (let i = 0; i < n; i++) {
        accRe[i] = atNum(accRe, i) - c * atNum(tNextIm, i)
        accIm[i] = atNum(accIm, i) + c * atNum(tNextRe, i)
      }
    }
    const tmpR = tPrevRe
    const tmpI = tPrevIm
    tPrevRe = tCurrRe
    tPrevIm = tCurrIm
    tCurrRe = tNextRe
    tCurrIm = tNextIm
    tNextRe = tmpR
    tNextIm = tmpI
  }

  const ph = -eCenter * dt
  const cp = Math.cos(ph)
  const sp = Math.sin(ph)
  for (let i = 0; i < n; i++) {
    const ar = atNum(accRe, i)
    const ai = atNum(accIm, i)
    re[i] = ar * cp - ai * sp
    im[i] = ar * sp + ai * cp
  }
}

function buildBulkTreeGraph(
  omega: number,
  gRad: number,
  tBath: number,
  branching: number,
  depth: number,
  dephaseW: number,
): SparseGraph {
  const diagArr: number[] = [omega, omega]
  const edges: [number, number][][] = [[[1, gRad]], [[0, gRad]]]
  const hopEdge = tBath / Math.sqrt(branching)
  let levelStart = 1
  let levelCount = 1
  for (let d = 0; d < depth; d++) {
    const nextStart = diagArr.length
    for (let k = 0; k < levelCount; k++) {
      const parent = levelStart + k
      for (let cIdx = 0; cIdx < branching; cIdx++) {
        const child = diagArr.length
        const detune =
          dephaseW !== 0.0 && d >= 1
            ? dephaseW * Math.sin(1.618033988749895 * Math.PI * (child * 1.37 + cIdx * 0.73))
            : 0.0
        diagArr.push(omega + detune)
        edges.push([[parent, hopEdge]])
        at(edges, parent).push([child, hopEdge])
      }
    }
    levelStart = nextStart
    levelCount *= branching
  }
  return { n: diagArr.length, diag: Float64Array.from(diagArr), edges }
}

function buildClosedCavityGraph(
  omega: number,
  gRad: number,
  tBath: number,
  depth: number,
  dephaseW: number,
): SparseGraph {
  return buildBulkTreeGraph(omega, gRad, tBath, 1, depth, dephaseW)
}

export interface RadiativeSample {
  readonly t: number
  readonly p2Bulk: number
  readonly p2Cavity: number
  readonly dipoleZBulk: number
  readonly dipoleZCavity: number
  readonly c2ReBulk: number
  readonly c2ImBulk: number
  readonly c2ReCavity: number
  readonly c2ImCavity: number
}

export interface RadiativeResult {
  readonly omega21: number
  readonly dipoleZMatrixElem: number
  readonly dipoleXSelectionZero: number
  readonly dipoleYSelectionZero: number
  readonly gRad: number
  readonly treeSites: number
  readonly cavitySites: number
  readonly maxNormErrBulk: number
  readonly maxEnergyErrBulk: number
  readonly maxNormErrCavity: number
  readonly p2FinalBulk: number
  readonly p2LateMeanBulk: number
  readonly p2LateMeanCavity: number
  readonly p2LatePeakBulk: number
  readonly p2LatePeakCavity: number
  readonly revivalSuppressionRatio: number
  readonly unphasedTreeP2LateMean: number
  readonly unphasedTreeP2LatePeak: number
  readonly unphasedTreeVsCavityMaxDiff: number
  readonly detunedCavityP2LateMean: number
  readonly detunedCavityP2LatePeak: number
  readonly bulkVsDetunedCavityRatio: number
  readonly dipolePeakEarly: number
  readonly dipolePeakLateBulk: number
  readonly dipolePeakLateCavity: number
  readonly timeReversalErrBulk: number
  readonly samples: readonly RadiativeSample[]
}

export function solveRadiativeDipole3d(
  kernel: PoissonKernel3D,
  hD4: HydrogenSpectrum,
  collapseBulkToCavity = false,
): RadiativeResult {
  const l = kernel.l
  let dX = 0.0
  let dY = 0.0
  let dZ = 0.0
  for (let x = 0; x < l; x++) {
    const sx = signedCoord(x, l)
    for (let y = 0; y < l; y++) {
      const sy = signedCoord(y, l)
      for (let z = 0; z < l; z++) {
        const sz = signedCoord(z, l)
        const idx = siteIdx(x, y, z, l)
        const prod = atNum(hD4.psi1s, idx) * atNum(hD4.psi2pz, idx)
        dX += sx * prod
        dY += sy * prod
        dZ += sz * prod
      }
    }
  }

  const omega21 = hD4.e2pz - hD4.e1s
  const tBath = 1.0
  const dephaseW = 0.78
  // Genuine linear dipole coupling: scales linearly with |d_z| and vanishes when d_z = 0
  const gRad = 0.53 * Math.abs(dZ)

  const treePhased = buildBulkTreeGraph(
    omega21,
    gRad,
    tBath,
    collapseBulkToCavity ? 1 : 3,
    5,
    collapseBulkToCavity ? 0.0 : dephaseW,
  )
  const cavity = buildClosedCavityGraph(omega21, gRad, tBath, 5, 0.0)
  const treeUnphased = buildBulkTreeGraph(omega21, gRad, tBath, 3, 5, 0.0)
  const cavityDetuned = buildClosedCavityGraph(omega21, gRad, tBath, 5, dephaseW)
  const eHalf = 3.8
  const nSteps = 96
  const dt = 0.25

  const bRe = new Float64Array(treePhased.n)
  const bIm = new Float64Array(treePhased.n)
  bRe[0] = 1.0

  const cRe = new Float64Array(cavity.n)
  const cIm = new Float64Array(cavity.n)
  cRe[0] = 1.0

  const uRe = new Float64Array(treeUnphased.n)
  const uIm = new Float64Array(treeUnphased.n)
  uRe[0] = 1.0

  const dRe = new Float64Array(cavityDetuned.n)
  const dIm = new Float64Array(cavityDetuned.n)
  dRe[0] = 1.0

  const e0Bulk = graphEnergy(treePhased, bRe, bIm)
  let maxNormErrBulk = 0.0
  let maxEnergyErrBulk = 0.0
  let maxNormErrCavity = 0.0
  let p2LatePeakBulk = 0.0
  let p2LatePeakCavity = 0.0
  let p2LateSumBulk = 0.0
  let p2LateSumCavity = 0.0
  let unphasedLateSum = 0.0
  let unphasedLatePeak = 0.0
  let unphasedVsCavityMaxDiff = 0.0
  let detunedLateSum = 0.0
  let detunedLatePeak = 0.0
  let lateCount = 0
  let dipolePeakEarly = 0.0
  let dipolePeakLateBulk = 0.0
  let dipolePeakLateCavity = 0.0

  const samples: RadiativeSample[] = []
  for (let step = 0; step <= nSteps; step++) {
    const t = step * dt
    const p2B = atNum(bRe, 0) * atNum(bRe, 0) + atNum(bIm, 0) * atNum(bIm, 0)
    const p2C = atNum(cRe, 0) * atNum(cRe, 0) + atNum(cIm, 0) * atNum(cIm, 0)
    const p2U = atNum(uRe, 0) * atNum(uRe, 0) + atNum(uIm, 0) * atNum(uIm, 0)
    const p2D = atNum(dRe, 0) * atNum(dRe, 0) + atNum(dIm, 0) * atNum(dIm, 0)
    unphasedVsCavityMaxDiff = Math.max(unphasedVsCavityMaxDiff, Math.abs(p2U - p2C))

    const dipB = dZ * atNum(bRe, 0)
    const dipC = dZ * atNum(cRe, 0)

    let normB = 0.0
    for (let i = 0; i < treePhased.n; i++) normB += atNum(bRe, i) ** 2 + atNum(bIm, i) ** 2
    let normC = 0.0
    for (let i = 0; i < cavity.n; i++) normC += atNum(cRe, i) ** 2 + atNum(cIm, i) ** 2
    maxNormErrBulk = Math.max(maxNormErrBulk, Math.abs(normB - 1.0))
    maxNormErrCavity = Math.max(maxNormErrCavity, Math.abs(normC - 1.0))
    const eb = graphEnergy(treePhased, bRe, bIm)
    maxEnergyErrBulk = Math.max(maxEnergyErrBulk, Math.abs(eb - e0Bulk))

    if (t <= 4.0) dipolePeakEarly = Math.max(dipolePeakEarly, Math.abs(dipB))
    if (t >= 10.0) {
      p2LatePeakBulk = Math.max(p2LatePeakBulk, p2B)
      p2LatePeakCavity = Math.max(p2LatePeakCavity, p2C)
      p2LateSumBulk += p2B
      p2LateSumCavity += p2C
      unphasedLateSum += p2U
      unphasedLatePeak = Math.max(unphasedLatePeak, p2U)
      detunedLateSum += p2D
      detunedLatePeak = Math.max(detunedLatePeak, p2D)
      lateCount++
      dipolePeakLateBulk = Math.max(dipolePeakLateBulk, Math.abs(dipB))
      dipolePeakLateCavity = Math.max(dipolePeakLateCavity, Math.abs(dipC))
    }

    samples.push({
      t,
      p2Bulk: p2B,
      p2Cavity: p2C,
      dipoleZBulk: dipB,
      dipoleZCavity: dipC,
      c2ReBulk: atNum(bRe, 0),
      c2ImBulk: atNum(bIm, 0),
      c2ReCavity: atNum(cRe, 0),
      c2ImCavity: atNum(cIm, 0),
    })

    if (step < nSteps) {
      chebyshevStep(treePhased, bRe, bIm, dt, omega21, eHalf, 26)
      chebyshevStep(cavity, cRe, cIm, dt, omega21, eHalf, 26)
      chebyshevStep(treeUnphased, uRe, uIm, dt, omega21, eHalf, 26)
      chebyshevStep(cavityDetuned, dRe, dIm, dt, omega21, eHalf, 26)
    }
  }

  const p2FinalBulk = at(samples, samples.length - 1).p2Bulk
  const lateF = Math.max(1, lateCount)
  const p2LateMeanBulk = p2LateSumBulk / lateF
  const p2LateMeanCavity = p2LateSumCavity / lateF
  const unphasedTreeP2LateMean = unphasedLateSum / lateF
  const detunedCavityP2LateMean = detunedLateSum / lateF
  const bulkVsDetunedCavityRatio = detunedCavityP2LateMean / Math.max(p2LateMeanBulk, 1e-15)

  for (let step = 0; step < nSteps; step++) {
    chebyshevStep(treePhased, bRe, bIm, -dt, omega21, eHalf, 26)
  }
  let revSq = (atNum(bRe, 0) - 1.0) ** 2 + atNum(bIm, 0) ** 2
  for (let i = 1; i < treePhased.n; i++) revSq += atNum(bRe, i) ** 2 + atNum(bIm, i) ** 2

  return {
    omega21,
    dipoleZMatrixElem: dZ,
    dipoleXSelectionZero: dX,
    dipoleYSelectionZero: dY,
    gRad,
    treeSites: treePhased.n - 1,
    cavitySites: cavity.n - 1,
    maxNormErrBulk,
    maxEnergyErrBulk,
    maxNormErrCavity,
    p2FinalBulk,
    p2LateMeanBulk,
    p2LateMeanCavity,
    p2LatePeakBulk,
    p2LatePeakCavity,
    revivalSuppressionRatio: p2LatePeakCavity / Math.max(p2LatePeakBulk, 1e-15),
    unphasedTreeP2LateMean,
    unphasedTreeP2LatePeak: unphasedLatePeak,
    unphasedTreeVsCavityMaxDiff: unphasedVsCavityMaxDiff,
    detunedCavityP2LateMean,
    detunedCavityP2LatePeak: detunedLatePeak,
    bulkVsDetunedCavityRatio,
    dipolePeakEarly,
    dipolePeakLateBulk,
    dipolePeakLateCavity,
    timeReversalErrBulk: Math.sqrt(revSq),
    samples,
  }
}

// =================================================================================================
// PART 1F: 6-SCALE CONTINUOUS MULTISCALE BRIDGE (10^-35 m -> 10^-9 m, n = 0..84)
// =================================================================================================

function activeQuarkFlavors(muGev: number): number {
  if (muGev >= 172.5) return 6.0
  if (muGev >= 4.18) return 5.0
  if (muGev >= 1.27) return 4.0
  return 3.0
}

function qcdTwoLoopBeta(alphaS: number, nf: number): number {
  const b0 = 11.0 - (2.0 / 3.0) * nf
  const b1 = 102.0 - (38.0 / 3.0) * nf
  return -((b0 / (2.0 * Math.PI)) * alphaS * alphaS + (b1 / (4.0 * Math.PI * Math.PI)) * alphaS ** 3)
}

function qed1LoopStep(alphaStart: number, muStart: number, muEnd: number): number {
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
  let deltaInv = 0.0
  for (const [mTh, w] of thresholds) {
    if (hi > mTh) {
      const a = Math.max(lo, mTh)
      deltaInv -= sign * (2.0 / (3.0 * Math.PI)) * w * Math.log(hi / a)
    }
  }
  return 1.0 / (1.0 / alphaStart + deltaInv)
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

export interface SchurStepRecord {
  readonly n: number
  readonly activeSites: number
  readonly eliminatedSites: number
  readonly eigenvalueErr: number
  readonly greensErr: number
}

export interface ScaleBridgeStep {
  readonly n: number
  readonly lengthM: number
  readonly energyGev: number
  readonly regime: string
  readonly certified: boolean
  readonly alphaS: number
  readonly alphaEm: number
  readonly d4OverZ3Advantage: number
}

export interface MultiscaleBridgeResult {
  readonly nSteps: number
  readonly nNodes: number
  readonly certifiedSchurSteps: number
  readonly perturbativeRgSteps: number
  readonly uncertifiedQcdSeamSteps: number
  readonly qcdSeamStart: number
  readonly qcdSeamEnd: number
  readonly schurDecimationSteps: number
  readonly schurInitialSites: number
  readonly schurFinalSites: number
  readonly schurGroundEigenvalue: number
  readonly schurMaxEigenvalueErr: number
  readonly schurMaxGreensErr: number
  readonly schurTrace: readonly SchurStepRecord[]
  readonly d4OverZ3Advantage84: number
  readonly cAnisoD40: number
  readonly cAnisoZ30: number
  readonly lengthN84M: number
  readonly bohrRatioN84: number
  readonly steps: readonly ScaleBridgeStep[]
}

function run4StepD4SchurDecimation(): {
  readonly groundEigenvalue: number
  readonly maxEigenvalueErr: number
  readonly maxGreensErr: number
  readonly trace: readonly SchurStepRecord[]
} {
  const l = 4
  const n0 = l * l * l
  const nbrs = stencilNeighbors('d4')
  let wSum = 0.0
  for (const nb of nbrs) wSum += nb.w

  const h0 = new Float64Array(n0 * n0)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        const s = siteIdx(x, y, z, l)
        const vLoc = x === 0 && y === 0 && z === 0 ? -1.2 : 0.0
        h0[s * n0 + s] = atNum(h0, s * n0 + s) + T_HOP * wSum + vLoc
        for (const nb of nbrs) {
          const nx = modPos(x + nb.dx, l)
          const ny = modPos(y + nb.dy, l)
          const nz = modPos(z + nb.dz, l)
          const ns = siteIdx(nx, ny, nz, l)
          h0[s * n0 + ns] = atNum(h0, s * n0 + ns) - T_HOP * nb.w
        }
      }
    }
  }

  const e0 = atNum(symmetricEigen(h0, n0).values, 0)
  let kCur = new Float64Array(h0)
  let mCur = new Float64Array(h0)
  for (let i = 0; i < n0; i++) {
    kCur[i * n0 + i] = atNum(kCur, i * n0 + i) - e0
    mCur[i * n0 + i] = atNum(mCur, i * n0 + i) + 2.0
  }
  const g0 = invertMatrix(mCur, n0)

  let activeGlobal: number[] = []
  for (let i = 0; i < n0; i++) activeGlobal.push(i)
  let curN = n0
  const trace: SchurStepRecord[] = [
    { n: 0, activeSites: n0, eliminatedSites: 0, eigenvalueErr: 0.0, greensErr: 0.0 },
  ]
  let maxEigErr = 0.0
  let maxGErr = 0.0

  for (let step = 1; step <= 4; step++) {
    const keepLocal: number[] = []
    const elimLocal: number[] = []
    const nextGlobal: number[] = []
    for (let locIdx = 0; locIdx < activeGlobal.length; locIdx++) {
      const gIdx = at(activeGlobal, locIdx)
      const x = Math.floor(gIdx / (l * l))
      const rem = gIdx % (l * l)
      const y = Math.floor(rem / l)
      const z = rem % l
      const keepFlag =
        step === 1
          ? (x + y + z) % 2 === 0
          : step === 2
            ? x % 2 === 0
            : step === 3
              ? y % 2 === 0
              : (Math.floor(x / 2) + Math.floor(y / 2) + Math.floor(z / 2)) % 2 === 0
      if (keepFlag) {
        keepLocal.push(locIdx)
        nextGlobal.push(gIdx)
      } else {
        elimLocal.push(locIdx)
      }
    }
    const na = keepLocal.length
    const nb = elimLocal.length
    kCur = schurComplement(kCur, curN, keepLocal, elimLocal)
    mCur = schurComplement(mCur, curN, keepLocal, elimLocal)
    curN = na
    activeGlobal = nextGlobal

    const eigErr = Math.abs(atNum(symmetricEigen(kCur, curN).values, 0))
    const mInv = invertMatrix(mCur, curN)
    let gErr = 0.0
    for (let i = 0; i < curN; i++) {
      const gi = at(activeGlobal, i)
      for (let j = 0; j < curN; j++) {
        const gj = at(activeGlobal, j)
        gErr = Math.max(gErr, Math.abs(atNum(mInv, i * curN + j) - atNum(g0, gi * n0 + gj)))
      }
    }
    maxEigErr = Math.max(maxEigErr, eigErr)
    maxGErr = Math.max(maxGErr, gErr)
    trace.push({ n: step, activeSites: curN, eliminatedSites: nb, eigenvalueErr: eigErr, greensErr: gErr })
  }

  return { groundEigenvalue: e0, maxEigenvalueErr: maxEigErr, maxGreensErr: maxGErr, trace }
}

export function computeMultiscaleBridge(downgradeD4ToZ3 = false): MultiscaleBridgeResult {
  const tPl = Math.log(M_PLANCK_GEV)
  const mZ = 91.1876
  const alphaSUv = rk4Integrate(0.118, Math.log(mZ), tPl, 640, (t, a) =>
    qcdTwoLoopBeta(a, activeQuarkFlavors(Math.exp(t))),
  )
  const alphaEmUv = qed1LoopStep(ALPHA_EM_IR, M_ELECTRON_GEV, M_PLANCK_GEV)
  const targetKind: StencilKind = downgradeD4ToZ3 ? 'z3' : 'd4'
  const cD40 = bareStencilAnisotropy(targetKind, 0.5)
  const cZ30 = bareStencilAnisotropy('z3', 0.5)

  // Live stencil isotropy scaling exponent p measured directly from bareStencilAnisotropy(kind, k)
  const measureAnisoOrder = (kind: StencilKind): number => {
    const aHi = bareStencilAnisotropy(kind, 0.5)
    const aLo = bareStencilAnisotropy(kind, 0.25)
    return Math.round(Math.log2(aHi / Math.max(aLo, 1e-18)))
  }
  const pTarget = measureAnisoOrder(targetKind)
  const pZ3 = measureAnisoOrder('z3')
  const deltaP = pTarget - pZ3

  const schur = run4StepD4SchurDecimation()

  const steps: ScaleBridgeStep[] = []
  let alphaS = alphaSUv
  let alphaEm = alphaEmUv
  const ln2 = Math.log(2.0)
  let certSchur = 0
  let pertRg = 0
  let uncertQcd = 0

  for (let n = 0; n <= N_RG_STEPS; n++) {
    const scale = Math.pow(2.0, n)
    const lengthM = ELL_PLANCK_M * scale
    const energyGev = M_PLANCK_GEV / scale
    if (n > 0) {
      const muPrev = M_PLANCK_GEV / Math.pow(2.0, n - 1)
      alphaEm = qed1LoopStep(alphaEm, muPrev, energyGev)
      if (n <= 63) {
        const tPrev = Math.log(muPrev)
        const tCurr = tPrev - ln2
        const nextA = rk4Integrate(alphaS, tPrev, tCurr, 16, (t, a) =>
          qcdTwoLoopBeta(a, activeQuarkFlavors(Math.exp(t))),
        )
        alphaS = Number.isFinite(nextA) && nextA < 1.0 ? nextA : 1.0
      } else {
        alphaS = 1.0
      }
    }
    let regime: string
    let certified: boolean
    if (n <= 4) {
      certSchur++
      regime = 'exact_schur'
      certified = true
    } else if (n >= 64 && n <= 68) {
      uncertQcd++
      regime = 'uncertified_nonperturbative_qcd_seam'
      certified = false
    } else {
      pertRg++
      regime = 'perturbative_rg'
      certified = false
    }
    const d4OverZ3Advantage = Math.pow(2.0, deltaP * n)
    steps.push({
      n,
      lengthM,
      energyGev,
      regime,
      certified,
      alphaS,
      alphaEm,
      d4OverZ3Advantage,
    })
  }
  const last = at(steps, N_RG_STEPS)
  return {
    nSteps: N_RG_STEPS,
    nNodes: N_RG_STEPS + 1,
    certifiedSchurSteps: certSchur,
    perturbativeRgSteps: pertRg,
    uncertifiedQcdSeamSteps: uncertQcd,
    qcdSeamStart: 64,
    qcdSeamEnd: 68,
    schurDecimationSteps: 4,
    schurInitialSites: 64,
    schurFinalSites: 4,
    schurGroundEigenvalue: schur.groundEigenvalue,
    schurMaxEigenvalueErr: schur.maxEigenvalueErr,
    schurMaxGreensErr: schur.maxGreensErr,
    schurTrace: schur.trace,
    d4OverZ3Advantage84: last.d4OverZ3Advantage,
    cAnisoD40: cD40,
    cAnisoZ30: cZ30,
    lengthN84M: last.lengthM,
    bohrRatioN84: last.lengthM / A_BOHR_M,
    steps,
  }
}

// =================================================================================================
// QUANTIZED 3D ORBITAL HASHING FOR VISUALIZER PARITY
// =================================================================================================

export function fnv1a64Bytes(bytes: Uint8Array): string {
  let h = 0xcbf29ce484222325n
  const prime = 0x100000001b3n
  const mask64 = 0xffffffffffffffffn
  for (let i = 0; i < bytes.length; i++) {
    h ^= BigInt(bytes[i] ?? 0)
    h = (h * prime) & mask64
  }
  return h.toString(16).padStart(16, '0')
}

export function quantizeOrbitalCenteredHash(
  l: number,
  psi: Float64Array,
): { readonly maxAbs: number; readonly fnv1a: string } {
  const half = l >> 1
  let maxAbs = 0.0
  for (let i = 0; i < psi.length; i++) maxAbs = Math.max(maxAbs, Math.abs(atNum(psi, i)))
  const scale = maxAbs > 1e-15 ? maxAbs : 1.0
  const bytes = new Uint8Array(l * l * l)
  let ptr = 0
  for (let gx = 0; gx < l; gx++) {
    const x = modPos(gx - half, l)
    for (let gy = 0; gy < l; gy++) {
      const y = modPos(gy - half, l)
      for (let gz = 0; gz < l; gz++) {
        const z = modPos(gz - half, l)
        const v = atNum(psi, siteIdx(x, y, z, l)) / scale
        const scaled = v * 127.0
        const rounded = scaled >= 0.0 ? Math.floor(scaled + 0.5) : Math.ceil(scaled - 0.5)
        const q = Math.max(-127, Math.min(127, rounded))
        bytes[ptr++] = q & 0xff
      }
    }
  }
  return { maxAbs: scale, fnv1a: fnv1a64Bytes(bytes) }
}

// =================================================================================================
// FULL PIPELINE RUNNER + LIVE PERTURBED-COMPUTATION MUTANT HOOKS
// =================================================================================================

export interface Multiscale3DOptions {
  readonly smoke?: boolean
  readonly corruptPoissonOrigin?: boolean
  readonly useZ3ForD4Potential?: boolean
  readonly break2pSymmetryAxis?: boolean
  readonly disableHeCorrelation?: boolean
  readonly flipHeExchangeSign?: boolean
  readonly disableLiPauliExclusion?: boolean
  readonly disableMolecularVnn?: boolean
  readonly removeH2TripletAntisymmetry?: boolean
  readonly collapseBulkTreeToCavity?: boolean
  readonly downgradeD4RgToZ3?: boolean
}

export interface Multiscale3DReport {
  readonly mode: 'full' | 'smoke'
  readonly latticeSide: number
  readonly wallMs: number
  readonly poissonD4: PoissonKernel3D
  readonly poissonZ3: PoissonKernel3D
  readonly potentialIsotropyGain: number
  readonly hydrogenD4: HydrogenSpectrum
  readonly hydrogenZ3: HydrogenSpectrum
  readonly crystalFieldSuppressionGain: number
  readonly heliumD4: HeliumResult
  readonly lithiumD4: LithiumResult
  readonly molecular: MolecularResult
  readonly radiative: RadiativeResult
  readonly bridge: MultiscaleBridgeResult
  readonly epistemicLedger: {
    readonly qcdConfinementSeamCertified: false
    readonly zeroParamAlphaEmDerived: false
    readonly zeroParamElectronMassDerived: false
    readonly full4dManyBody3434DynamicsSolved: false
  }
}

export function runMultiscale3dD4Pipeline(opts: Multiscale3DOptions = {}): Multiscale3DReport {
  const t0 = performance.now()
  const smoke = opts.smoke === true
  const l = smoke ? 8 : 12

  const kD4 = solve3dGaussPoisson(
    l,
    opts.useZ3ForD4Potential === true ? 'z3' : 'd4',
    opts.corruptPoissonOrigin === true,
  )
  const kZ3 = solve3dGaussPoisson(l, 'z3', false)
  const hD4 = solveHydrogen3d(kD4, opts.break2pSymmetryAxis === true)
  const hZ3 = solveHydrogen3d(kZ3, false)
  const wsD4 = buildA1gWorkspace(kD4)
  const heD4 = solveHelium3d(
    kD4,
    wsD4,
    opts.disableHeCorrelation === true,
    opts.flipHeExchangeSign === true,
  )
  const liD4 = solveLithium3d(kD4, wsD4, opts.disableLiPauliExclusion === true)
  const mol = solveMolecular3d(
    kD4,
    kZ3,
    hD4,
    opts.disableMolecularVnn === true,
    opts.removeH2TripletAntisymmetry === true,
  )
  const rad = solveRadiativeDipole3d(kD4, hD4, opts.collapseBulkTreeToCavity === true)
  const bridge = computeMultiscaleBridge(opts.downgradeD4RgToZ3 === true)

  const potentialIsotropyGain =
    kZ3.isoR3RelAnisotropy / Math.max(kD4.isoR3RelAnisotropy, 1e-15)
  const crystalFieldSuppressionGain =
    hZ3.crystalField3dSplit / Math.max(hD4.crystalField3dSplit, 1e-15)

  return {
    mode: smoke ? 'smoke' : 'full',
    latticeSide: l,
    wallMs: performance.now() - t0,
    poissonD4: kD4,
    poissonZ3: kZ3,
    potentialIsotropyGain,
    hydrogenD4: hD4,
    hydrogenZ3: hZ3,
    crystalFieldSuppressionGain,
    heliumD4: heD4,
    lithiumD4: liD4,
    molecular: mol,
    radiative: rad,
    bridge,
    epistemicLedger: {
      qcdConfinementSeamCertified: false,
      zeroParamAlphaEmDerived: false,
      zeroParamElectronMassDerived: false,
      full4dManyBody3434DynamicsSolved: false,
    },
  }
}
