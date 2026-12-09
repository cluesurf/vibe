// =================================================================================================
// 3-LEVEL CONSERVATIVE 3D D_4 WAVELET AMR & NUCLEAR-CUSP ATOMIC ENGINE (PURE TS, 0 DEPS)
// =================================================================================================
// Part 1: 3-level nested 3D D_4 conservative finite-volume AMR Gauss-Poisson solver (h = 4, 2, 1,
//         1,408 active leaf DOFs vs 32,768 uniform fine -> 23.27x spatial DOF compression) with
//         exact Berger-Colella symmetric flux refluxing (< 1e-13 Gauss conservation across L2, L1,
//         L0 shells and < 1e-14 max per-cell divergence residual), unconfounded non-refluxed
//         control (consistent 2/3 harmonic conductance, measuring composite L1/L0 divergence
//         violations), exact 32^3 DST-I reference comparison, and D_4 vs Z^3 rotational isotropy
//         audit across AMR shells and distinct 32^3, 24^3, and 16^3 uniform grids.
// Part 2: Exact reversible 3-octave 3D wavelet lifting compression (Orthogonal Haar with exact
//         Parseval L^2 truncation identity + Deslauriers-Dubuc CDF(2, 2) Sweldens lifting with
//         H^1-conforming smoothness) on 1s, 2s, 2p_z, and H_2 bonding orbitals (< 1e-15 inverse
//         reconstruction error, 5%/10%/20% adaptive energy-norm convergence).
// Part 3: Variational 3-level nested Q_1 hierarchical 3D D_4 AMR atomic eigenproblem on [-16, 16]^3
//         (975 DOFs vs 29,791 uniform 31^3 fine -> 30.55x compression) solving H (1s, 2s, 2p) with
//         exact Rayleigh-Ritz monotonicity E_fine <= E_AMR_3L <= E_AMR_2L <= E_coarse and dual-
//         center H_2^+ bond curves (1 sigma_g bonding vs 1 sigma_u antibonding).
//
// Strictly deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess).
// =================================================================================================

export const L_PHYS = 32.0
export const HALF_L = 16.0
export const G_COULOMB = 8.0
export const Z_EFF_ORBITAL = 0.6
export const N_FINE = 31
export const HALF_FINE = 15

export interface StencilOffset {
  readonly dx: number
  readonly dy: number
  readonly dz: number
  readonly w: number
}

export const D4_OFFSETS: readonly StencilOffset[] = [
  { dx: 1, dy: 0, dz: 0, w: 1.0 / 3.0 },
  { dx: -1, dy: 0, dz: 0, w: 1.0 / 3.0 },
  { dx: 0, dy: 1, dz: 0, w: 1.0 / 3.0 },
  { dx: 0, dy: -1, dz: 0, w: 1.0 / 3.0 },
  { dx: 0, dy: 0, dz: 1, w: 1.0 / 3.0 },
  { dx: 0, dy: 0, dz: -1, w: 1.0 / 3.0 },
  { dx: 1, dy: 1, dz: 0, w: 1.0 / 6.0 },
  { dx: 1, dy: -1, dz: 0, w: 1.0 / 6.0 },
  { dx: -1, dy: 1, dz: 0, w: 1.0 / 6.0 },
  { dx: -1, dy: -1, dz: 0, w: 1.0 / 6.0 },
  { dx: 1, dy: 0, dz: 1, w: 1.0 / 6.0 },
  { dx: 1, dy: 0, dz: -1, w: 1.0 / 6.0 },
  { dx: -1, dy: 0, dz: 1, w: 1.0 / 6.0 },
  { dx: -1, dy: 0, dz: -1, w: 1.0 / 6.0 },
  { dx: 0, dy: 1, dz: 1, w: 1.0 / 6.0 },
  { dx: 0, dy: 1, dz: -1, w: 1.0 / 6.0 },
  { dx: 0, dy: -1, dz: 1, w: 1.0 / 6.0 },
  { dx: 0, dy: -1, dz: -1, w: 1.0 / 6.0 },
]

export const Z3_OFFSETS: readonly StencilOffset[] = [
  { dx: 1, dy: 0, dz: 0, w: 1.0 },
  { dx: -1, dy: 0, dz: 0, w: 1.0 },
  { dx: 0, dy: 1, dz: 0, w: 1.0 },
  { dx: 0, dy: -1, dz: 0, w: 1.0 },
  { dx: 0, dy: 0, dz: 1, w: 1.0 },
  { dx: 0, dy: 0, dz: -1, w: 1.0 },
]

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) throw new Error(`Out of bounds ${label}: ${idx}`)
  return v
}

function atNum(arr: Float64Array | Int32Array | readonly number[], idx: number): number {
  const v = arr[idx]
  if (v === undefined) throw new Error(`Out of bounds numeric index: ${idx}`)
  return v
}

// =================================================================================================
// Dense Symmetric & Generalized Eigensolver (Householder + Implicit QL, Deterministic)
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
      while (m < n - 1) {
        const dd = Math.abs(atNum(d, m)) + Math.abs(atNum(d, m + 1))
        if (Math.abs(atNum(e, m)) <= 1e-15 * dd) break
        m++
      }
      if (m === l) break
      iter++
      if (iter > 200) throw new Error('QL iteration did not converge')
      let g = (atNum(d, l + 1) - atNum(d, l)) / (2.0 * atNum(e, l))
      const r = Math.hypot(g, 1.0)
      g = atNum(d, m) - atNum(d, l) + atNum(e, l) / (g + (g >= 0.0 ? r : -r))
      let s = 1.0
      let c = 1.0
      let p = 0.0
      for (let i = m - 1; i >= l; i--) {
        const f = s * atNum(e, i)
        const b = c * atNum(e, i)
        const rI = Math.hypot(f, g)
        e[i + 1] = rI
        if (rI === 0.0) {
          d[i + 1] = atNum(d, i + 1) - p
          e[m] = 0.0
          break
        }
        s = f / rI
        c = g / rI
        g = atNum(d, i + 1) - p
        const rNext = (atNum(d, i) - g) * s + 2.0 * c * b
        p = s * rNext
        d[i + 1] = g + p
        g = c * rNext - b
        for (let k = 0; k < n; k++) {
          const fK = atNum(z, k * n + (i + 1))
          const zKi = atNum(z, k * n + i)
          z[k * n + (i + 1)] = s * zKi + c * fK
          z[k * n + i] = c * zKi - s * fK
        }
      }
      if (atNum(e, l) !== 0.0 || m !== l) {
        d[l] = atNum(d, l) - p
        e[l] = g
        e[m] = 0.0
      }
    }
  }

  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((a, b) => atNum(d, a) - atNum(d, b))
  const values = new Float64Array(n)
  const vectors = new Float64Array(n * n)
  for (let colNew = 0; colNew < n; colNew++) {
    const colOld = at(order, colNew)
    values[colNew] = atNum(d, colOld)
    for (let row = 0; row < n; row++) {
      vectors[row * n + colNew] = atNum(z, row * n + colOld)
    }
  }
  return { values, vectors }
}

function choleskyLower(mIn: Float64Array, n: number): Float64Array {
  const l = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = atNum(mIn, i * n + j)
      for (let k = 0; k < j; k++) sum -= atNum(l, i * n + k) * atNum(l, j * n + k)
      if (i === j) {
        if (sum <= 1e-14) throw new Error(`Mass matrix not SPD at diag ${i}: ${sum}`)
        l[i * n + j] = Math.sqrt(sum)
      } else {
        l[i * n + j] = sum / atNum(l, j * n + j)
      }
    }
  }
  return l
}

export function generalizedSymmetricEigen(
  hIn: Float64Array,
  mIn: Float64Array,
  n: number,
): { readonly values: Float64Array; readonly vectors: Float64Array } {
  const l = choleskyLower(mIn, n)
  const y = new Float64Array(n * n)
  for (let col = 0; col < n; col++) {
    for (let i = 0; i < n; i++) {
      let s = atNum(hIn, i * n + col)
      for (let k = 0; k < i; k++) s -= atNum(l, i * n + k) * atNum(y, k * n + col)
      y[i * n + col] = s / atNum(l, i * n + i)
    }
  }
  const a = new Float64Array(n * n)
  for (let row = 0; row < n; row++) {
    for (let j = 0; j < n; j++) {
      let s = atNum(y, row * n + j)
      for (let k = 0; k < j; k++) s -= atNum(l, j * n + k) * atNum(a, row * n + k)
      a[row * n + j] = s / atNum(l, j * n + j)
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const avg = 0.5 * (atNum(a, i * n + j) + atNum(a, j * n + i))
      a[i * n + j] = avg
      a[j * n + i] = avg
    }
  }
  const { values, vectors: vecsStd } = symmetricEigen(a, n)
  const vectors = new Float64Array(n * n)
  for (let col = 0; col < n; col++) {
    for (let i = n - 1; i >= 0; i--) {
      let s = atNum(vecsStd, i * n + col)
      for (let k = i + 1; k < n; k++) s -= atNum(l, k * n + i) * atNum(vectors, k * n + col)
      vectors[i * n + col] = s / atNum(l, i * n + i)
    }
  }
  return { values, vectors }
}

// =================================================================================================
// Exact Separable 3D DST-I Poisson Solver (18-Neighbor D_4 and 6-Neighbor Z^3)
// =================================================================================================

function buildDst1Matrix(n: number): Float64Array {
  const scale = Math.sqrt(2.0 / (n + 1))
  const mat = new Float64Array(n * n)
  for (let m = 0; m < n; m++) {
    for (let i = 0; i < n; i++) {
      mat[m * n + i] = scale * Math.sin((Math.PI * (m + 1) * (i + 1)) / (n + 1))
    }
  }
  return mat
}

function applyDst13d(src: Float64Array, mat: Float64Array, n: number): Float64Array {
  const total = n * n * n
  const buf1 = new Float64Array(total)
  const buf2 = new Float64Array(total)
  const out = new Float64Array(total)

  for (let x = 0; x < n; x++) {
    for (let y = 0; y < n; y++) {
      const base = (x * n + y) * n
      for (let mz = 0; mz < n; mz++) {
        let acc = 0.0
        const row = mz * n
        for (let z = 0; z < n; z++) acc += atNum(mat, row + z) * atNum(src, base + z)
        buf1[base + mz] = acc
      }
    }
  }
  for (let x = 0; x < n; x++) {
    for (let mz = 0; mz < n; mz++) {
      for (let my = 0; my < n; my++) {
        let acc = 0.0
        const row = my * n
        for (let y = 0; y < n; y++) acc += atNum(mat, row + y) * atNum(buf1, (x * n + y) * n + mz)
        buf2[(x * n + my) * n + mz] = acc
      }
    }
  }
  for (let my = 0; my < n; my++) {
    for (let mz = 0; mz < n; mz++) {
      for (let mx = 0; mx < n; mx++) {
        let acc = 0.0
        const row = mx * n
        for (let x = 0; x < n; x++) acc += atNum(mat, row + x) * atNum(buf2, (x * n + my) * n + mz)
        out[(mx * n + my) * n + mz] = acc
      }
    }
  }
  return out
}

export function solveUniformPoissonDst1(
  q: Float64Array,
  n: number,
  h: number,
  isD4: boolean,
): Float64Array {
  const mat = buildDst1Matrix(n)
  const spec = applyDst13d(q, mat, n)
  const cosV = new Float64Array(n)
  for (let m = 0; m < n; m++) cosV[m] = Math.cos((Math.PI * (m + 1)) / (n + 1))
  for (let mx = 0; mx < n; mx++) {
    const cx = atNum(cosV, mx)
    for (let my = 0; my < n; my++) {
      const cy = atNum(cosV, my)
      for (let mz = 0; mz < n; mz++) {
        const cz = atNum(cosV, mz)
        const eigUnit = isD4
          ? 4.0 - (2.0 / 3.0) * (cx + cy + cz) - (2.0 / 3.0) * (cx * cy + cy * cz + cz * cx)
          : 6.0 - 2.0 * (cx + cy + cz)
        const idx = (mx * n + my) * n + mz
        spec[idx] = atNum(spec, idx) / (h * eigUnit)
      }
    }
  }
  return applyDst13d(spec, mat, n)
}

export function verifyUniformPoissonResidual(
  phi: Float64Array,
  q: Float64Array,
  n: number,
  h: number,
  isD4: boolean,
): number {
  const offsets = isD4 ? D4_OFFSETS : Z3_OFFSETS
  let maxRes = 0.0
  for (let x = 0; x < n; x++) {
    for (let y = 0; y < n; y++) {
      for (let z = 0; z < n; z++) {
        const idx = (x * n + y) * n + z
        const u = atNum(phi, idx)
        let flux = 0.0
        for (const off of offsets) {
          const nx = x + off.dx
          const ny = y + off.dy
          const nz = z + off.dz
          const v =
            nx >= 0 && nx < n && ny >= 0 && ny < n && nz >= 0 && nz < n
              ? atNum(phi, (nx * n + ny) * n + nz)
              : 0.0
          flux += h * off.w * (u - v)
        }
        const r = Math.abs(flux - atNum(q, idx))
        if (r > maxRes) maxRes = r
      }
    }
  }
  return maxRes
}

// =================================================================================================
// Part 1: 3-Level Conservative 3D D_4 Finite-Volume AMR with Berger-Colella Gauss-Flux Refluxing
// =================================================================================================

export interface AmrCell {
  readonly level: number
  readonly h: number
  readonly cx: number
  readonly cy: number
  readonly cz: number
  readonly ix: number
  readonly iy: number
  readonly iz: number
}

export interface AmrHierarchy {
  readonly cells: readonly AmrCell[]
  readonly l0Map: Int32Array
  readonly l1Map: Int32Array
  readonly l2Map: Int32Array
  readonly countL0: number
  readonly countL1: number
  readonly countL2: number
}

export function buildAmrHierarchy(): AmrHierarchy {
  const cells: AmrCell[] = []
  const l0Map = new Int32Array(512).fill(-1)
  const l1Map = new Int32Array(512).fill(-1)
  const l2Map = new Int32Array(512).fill(-1)

  let countL0 = 0
  for (let ix = 0; ix < 8; ix++) {
    for (let iy = 0; iy < 8; iy++) {
      for (let iz = 0; iz < 8; iz++) {
        const inL1 = ix >= 2 && ix < 6 && iy >= 2 && iy < 6 && iz >= 2 && iz < 6
        if (!inL1) {
          const id = cells.length
          l0Map[(ix * 8 + iy) * 8 + iz] = id
          cells.push({
            level: 0,
            h: 4.0,
            cx: -16.0 + (ix + 0.5) * 4.0,
            cy: -16.0 + (iy + 0.5) * 4.0,
            cz: -16.0 + (iz + 0.5) * 4.0,
            ix,
            iy,
            iz,
          })
          countL0++
        }
      }
    }
  }

  let countL1 = 0
  for (let ix = 0; ix < 8; ix++) {
    for (let iy = 0; iy < 8; iy++) {
      for (let iz = 0; iz < 8; iz++) {
        const inL2 = ix >= 2 && ix < 6 && iy >= 2 && iy < 6 && iz >= 2 && iz < 6
        if (!inL2) {
          const id = cells.length
          l1Map[(ix * 8 + iy) * 8 + iz] = id
          cells.push({
            level: 1,
            h: 2.0,
            cx: -8.0 + (ix + 0.5) * 2.0,
            cy: -8.0 + (iy + 0.5) * 2.0,
            cz: -8.0 + (iz + 0.5) * 2.0,
            ix,
            iy,
            iz,
          })
          countL1++
        }
      }
    }
  }

  let countL2 = 0
  for (let ix = 0; ix < 8; ix++) {
    for (let iy = 0; iy < 8; iy++) {
      for (let iz = 0; iz < 8; iz++) {
        const id = cells.length
        l2Map[(ix * 8 + iy) * 8 + iz] = id
        cells.push({
          level: 2,
          h: 1.0,
          cx: -4.0 + (ix + 0.5) * 1.0,
          cy: -4.0 + (iy + 0.5) * 1.0,
          cz: -4.0 + (iz + 0.5) * 1.0,
          ix,
          iy,
          iz,
        })
        countL2++
      }
    }
  }

  return { cells, l0Map, l1Map, l2Map, countL0, countL1, countL2 }
}

export function findAmrLeaf(amr: AmrHierarchy, x: number, y: number, z: number): number {
  if (x < -HALF_L || x >= HALF_L || y < -HALF_L || y >= HALF_L || z < -HALF_L || z >= HALF_L) {
    return -1
  }
  if (x >= -4.0 && x < 4.0 && y >= -4.0 && y < 4.0 && z >= -4.0 && z < 4.0) {
    const ix = Math.floor(x + 4.0)
    const iy = Math.floor(y + 4.0)
    const iz = Math.floor(z + 4.0)
    return atNum(amr.l2Map, (ix * 8 + iy) * 8 + iz)
  }
  if (x >= -8.0 && x < 8.0 && y >= -8.0 && y < 8.0 && z >= -8.0 && z < 8.0) {
    const ix = Math.floor((x + 8.0) / 2.0)
    const iy = Math.floor((y + 8.0) / 2.0)
    const iz = Math.floor((z + 8.0) / 2.0)
    return atNum(amr.l1Map, (ix * 8 + iy) * 8 + iz)
  }
  const ix = Math.floor((x + 16.0) / 4.0)
  const iy = Math.floor((y + 16.0) / 4.0)
  const iz = Math.floor((z + 16.0) / 4.0)
  return atNum(amr.l0Map, (ix * 8 + iy) * 8 + iz)
}

export interface AmrGraph {
  readonly adjIdx: readonly Int32Array[]
  readonly adjVal: readonly Float64Array[]
  readonly bdy: Float64Array
  readonly diag: Float64Array
}

export function buildAmrGraphWithBdy(
  amr: AmrHierarchy,
  isD4: boolean,
  freeSpaceCoulomb: boolean,
): { readonly graph: AmrGraph; readonly bdyRhs: Float64Array } {
  const n = amr.cells.length
  const offsets = isD4 ? D4_OFFSETS : Z3_OFFSETS
  const maps: Map<number, number>[] = Array.from({ length: n }, () => new Map<number, number>())
  const bdy = new Float64Array(n)
  const bdyRhs = new Float64Array(n)
  const cfScale = 2.0 / 3.0

  for (let u = 0; u < n; u++) {
    const cell = at(amr.cells, u)
    for (const off of offsets) {
      const px = cell.cx + cell.h * off.dx
      const py = cell.cy + cell.h * off.dy
      const pz = cell.cz + cell.h * off.dz
      const v = findAmrLeaf(amr, px, py, pz)
      if (v < 0) {
        if (freeSpaceCoulomb) {
          const gWall = cell.h * off.w
          const r = Math.sqrt(px * px + py * py + pz * pz)
          const phiExt = 1.0 / (4.0 * Math.PI * r)
          bdy[u] = atNum(bdy, u) + gWall
          bdyRhs[u] = atNum(bdyRhs, u) + gWall * phiExt
        } else {
          const gWall = (cell.h / 2.5) * cell.h * off.w
          bdy[u] = atNum(bdy, u) + gWall
        }
      } else {
        const lv = at(amr.cells, v).level
        if (lv === cell.level) {
          const g = 0.5 * cell.h * off.w
          const mu = at(maps, u)
          const mv = at(maps, v)
          mu.set(v, (mu.get(v) ?? 0.0) + g)
          mv.set(u, (mv.get(u) ?? 0.0) + g)
        } else if (lv < cell.level) {
          if (cell.level - lv !== 1) throw new Error('Proper nesting violated')
          const g = cfScale * cell.h * off.w
          const mu = at(maps, u)
          const mv = at(maps, v)
          mu.set(v, (mu.get(v) ?? 0.0) + g)
          mv.set(u, (mv.get(u) ?? 0.0) + g)
        }
      }
    }
  }

  const adjIdx: Int32Array[] = []
  const adjVal: Float64Array[] = []
  const diag = new Float64Array(n)
  for (let u = 0; u < n; u++) {
    const entries = Array.from(at(maps, u).entries()).sort((a, b) => a[0] - b[0])
    const idxs = new Int32Array(entries.length)
    const vals = new Float64Array(entries.length)
    let d = atNum(bdy, u)
    for (let k = 0; k < entries.length; k++) {
      const e = at(entries, k)
      idxs[k] = e[0]
      vals[k] = e[1]
      d += e[1]
    }
    diag[u] = d
    adjIdx.push(idxs)
    adjVal.push(vals)
  }

  return { graph: { adjIdx, adjVal, bdy, diag }, bdyRhs }
}

function applyAmrGraph(graph: AmrGraph, x: Float64Array, out: Float64Array): void {
  const n = graph.diag.length
  for (let u = 0; u < n; u++) {
    let s = atNum(graph.diag, u) * atNum(x, u)
    const idxs = at(graph.adjIdx, u)
    const vals = at(graph.adjVal, u)
    for (let k = 0; k < idxs.length; k++) {
      s -= atNum(vals, k) * atNum(x, atNum(idxs, k))
    }
    out[u] = s
  }
}

export function solveAmrPcg(
  graph: AmrGraph,
  rhs: Float64Array,
  tol: number,
  maxIter: number,
): { readonly phi: Float64Array; readonly iters: number; readonly relResidual: number } {
  const n = rhs.length
  const x = new Float64Array(n)
  const r = new Float64Array(rhs)
  const z = new Float64Array(n)
  const p = new Float64Array(n)
  const ap = new Float64Array(n)

  let rhsSq = 0.0
  for (let i = 0; i < n; i++) rhsSq += atNum(rhs, i) * atNum(rhs, i)
  const rhsNorm = Math.max(Math.sqrt(rhsSq), 1e-30)

  let rz = 0.0
  for (let i = 0; i < n; i++) {
    const zi = atNum(r, i) / atNum(graph.diag, i)
    z[i] = zi
    p[i] = zi
    rz += atNum(r, i) * zi
  }

  let iters = 0
  for (let it = 1; it <= maxIter; it++) {
    iters = it
    applyAmrGraph(graph, p, ap)
    let pap = 0.0
    for (let i = 0; i < n; i++) pap += atNum(p, i) * atNum(ap, i)
    if (pap <= 1e-30) break
    const alpha = rz / pap
    let rSq = 0.0
    for (let i = 0; i < n; i++) {
      x[i] = atNum(x, i) + alpha * atNum(p, i)
      const ri = atNum(r, i) - alpha * atNum(ap, i)
      r[i] = ri
      rSq += ri * ri
    }
    const rel = Math.sqrt(rSq) / rhsNorm
    if (rel < tol) return { phi: x, iters, relResidual: rel }
    let rzNew = 0.0
    for (let i = 0; i < n; i++) {
      const zi = atNum(r, i) / atNum(graph.diag, i)
      z[i] = zi
      rzNew += atNum(r, i) * zi
    }
    const beta = rzNew / rz
    for (let i = 0; i < n; i++) p[i] = atNum(z, i) + beta * atNum(p, i)
    rz = rzNew
  }

  const ax = new Float64Array(n)
  applyAmrGraph(graph, x, ax)
  let errSq = 0.0
  for (let i = 0; i < n; i++) {
    const d = atNum(ax, i) - atNum(rhs, i)
    errSq += d * d
  }
  return { phi: x, iters, relResidual: Math.sqrt(errSq) / rhsNorm }
}

export function computeShellFluxes(
  amr: AmrHierarchy,
  graph: AmrGraph,
  phi: Float64Array,
): { readonly fluxL2: number; readonly fluxL1: number; readonly fluxL0: number } {
  let fluxL2 = 0.0
  let fluxL1 = 0.0
  let fluxL0 = 0.0
  for (let u = 0; u < amr.cells.length; u++) {
    const lu = at(amr.cells, u).level
    const idxs = at(graph.adjIdx, u)
    const vals = at(graph.adjVal, u)
    const pu = atNum(phi, u)
    if (lu === 2) {
      for (let k = 0; k < idxs.length; k++) {
        const v = atNum(idxs, k)
        if (at(amr.cells, v).level < 2) fluxL2 += atNum(vals, k) * (pu - atNum(phi, v))
      }
    }
    if (lu >= 1) {
      for (let k = 0; k < idxs.length; k++) {
        const v = atNum(idxs, k)
        if (at(amr.cells, v).level === 0) fluxL1 += atNum(vals, k) * (pu - atNum(phi, v))
      }
    }
    const bu = atNum(graph.bdy, u)
    if (bu > 0.0) fluxL0 += bu * pu
  }
  return { fluxL2, fluxL1, fluxL0 }
}

function solvePatchWithGhost(
  h: number,
  q: Float64Array,
  offsets: readonly StencilOffset[],
  ghostFn: (gx: number, gy: number, gz: number) => readonly [number, number],
): Float64Array {
  const n = 512
  const adjIdx: Int32Array[] = []
  const adjVal: Float64Array[] = []
  const diag = new Float64Array(n)
  const rhs = new Float64Array(q)
  for (let ix = 0; ix < 8; ix++) {
    for (let iy = 0; iy < 8; iy++) {
      for (let iz = 0; iz < 8; iz++) {
        const u = (ix * 8 + iy) * 8 + iz
        const idxs: number[] = []
        const vals: number[] = []
        let d = 0.0
        for (const off of offsets) {
          const nx = ix + off.dx
          const ny = iy + off.dy
          const nz = iz + off.dz
          if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8 && nz >= 0 && nz < 8) {
            const v = (nx * 8 + ny) * 8 + nz
            const g = h * off.w
            idxs.push(v)
            vals.push(g)
            d += g
          } else {
            const [gval, scale] = ghostFn(nx, ny, nz)
            const g = scale * h * off.w
            d += g
            rhs[u] = atNum(rhs, u) + g * gval
          }
        }
        diag[u] = d
        adjIdx.push(Int32Array.from(idxs))
        adjVal.push(Float64Array.from(vals))
      }
    }
  }
  const graph: AmrGraph = { adjIdx, adjVal, bdy: new Float64Array(n), diag }
  return solveAmrPcg(graph, rhs, 1e-14, 2000).phi
}

function clampIdx(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v))
}

export function computeCompositeDivErrors(
  amr: AmrHierarchy,
  graph: AmrGraph,
  phi: Float64Array,
  q: Float64Array,
): {
  readonly maxCellDivErr: number
  readonly l1DivL1Err: number
  readonly l1DivMaxErr: number
  readonly l0DivL1Err: number
} {
  let maxCellDivErr = 0.0
  let l1DivL1Err = 0.0
  let l1DivMaxErr = 0.0
  let l0DivL1Err = 0.0
  for (let u = 0; u < amr.cells.length; u++) {
    let divU = atNum(graph.diag, u) * atNum(phi, u)
    const idxs = at(graph.adjIdx, u)
    const vals = at(graph.adjVal, u)
    for (let k = 0; k < idxs.length; k++) {
      divU -= atNum(vals, k) * atNum(phi, atNum(idxs, k))
    }
    const err = Math.abs(divU - atNum(q, u))
    if (err > maxCellDivErr) maxCellDivErr = err
    const lv = at(amr.cells, u).level
    if (lv === 1) {
      l1DivL1Err += err
      if (err > l1DivMaxErr) l1DivMaxErr = err
    } else if (lv === 0) {
      l0DivL1Err += err
    }
  }
  return { maxCellDivErr, l1DivL1Err, l1DivMaxErr, l0DivL1Err }
}

export function solveNonRefluxedControl(amr: AmrHierarchy, isD4: boolean): Float64Array {
  const offsets = isD4 ? D4_OFFSETS : Z3_OFFSETS
  const qPatch = new Float64Array(512)
  for (let ix = 3; ix <= 4; ix++) {
    for (let iy = 3; iy <= 4; iy++) {
      for (let iz = 3; iz <= 4; iz++) qPatch[(ix * 8 + iy) * 8 + iz] = 0.125
    }
  }
  const phiL0Full = solvePatchWithGhost(4.0, qPatch, offsets, () => [0.0, 4.0 / 2.5])
  const phiL1Full = solvePatchWithGhost(2.0, qPatch, offsets, (gx, gy, gz) => {
    const px = -8.0 + (gx + 0.5) * 2.0
    const py = -8.0 + (gy + 0.5) * 2.0
    const pz = -8.0 + (gz + 0.5) * 2.0
    const cix = clampIdx(Math.floor((px + 16.0) / 4.0), 0, 7)
    const ciy = clampIdx(Math.floor((py + 16.0) / 4.0), 0, 7)
    const ciz = clampIdx(Math.floor((pz + 16.0) / 4.0), 0, 7)
    return [atNum(phiL0Full, (cix * 8 + ciy) * 8 + ciz), 2.0 / 3.0]
  })
  const phiL2Full = solvePatchWithGhost(1.0, qPatch, offsets, (gx, gy, gz) => {
    const px = -4.0 + (gx + 0.5) * 1.0
    const py = -4.0 + (gy + 0.5) * 1.0
    const pz = -4.0 + (gz + 0.5) * 1.0
    const cix = clampIdx(Math.floor((px + 8.0) / 2.0), 0, 7)
    const ciy = clampIdx(Math.floor((py + 8.0) / 2.0), 0, 7)
    const ciz = clampIdx(Math.floor((pz + 8.0) / 2.0), 0, 7)
    return [atNum(phiL1Full, (cix * 8 + ciy) * 8 + ciz), 2.0 / 3.0]
  })

  const phiNaive = new Float64Array(amr.cells.length)
  for (let u = 0; u < amr.cells.length; u++) {
    const cell = at(amr.cells, u)
    const idx = (cell.ix * 8 + cell.iy) * 8 + cell.iz
    phiNaive[u] =
      cell.level === 0
        ? atNum(phiL0Full, idx)
        : cell.level === 1
          ? atNum(phiL1Full, idx)
          : atNum(phiL2Full, idx)
  }
  return phiNaive
}

function relSpread(a: number, b: number): number {
  const mean = 0.5 * (a + b)
  return Math.abs(a - b) / Math.max(Math.abs(mean), 1e-30)
}

export interface Part1Result {
  readonly amrActiveDofs: number
  readonly amrL0Dofs: number
  readonly amrL1Dofs: number
  readonly amrL2Dofs: number
  readonly uniformFineDofs: number
  readonly dofCompressionRatio: number
  readonly fourLevelAmrDofs: number
  readonly fourLevelUniformDofs: number
  readonly fourLevelCompressionRatio: number
  readonly qTotal: number
  readonly d4CgIters: number
  readonly d4CgRelResidual: number
  readonly d4FluxL2: number
  readonly d4FluxL1: number
  readonly d4FluxL0: number
  readonly d4FluxErrL2: number
  readonly d4FluxErrL1: number
  readonly d4FluxErrL0: number
  readonly z3FluxErrL2: number
  readonly z3FluxErrL1: number
  readonly z3FluxErrL0: number
  readonly refluxedMaxCellDivErr: number
  readonly nonRefluxedL1DivL1Err: number
  readonly nonRefluxedL1DivMaxErr: number
  readonly nonRefluxedL0DivL1Err: number
  readonly uniformFineD4GaussResidual: number
  readonly uniformFineZ3GaussResidual: number
  readonly corePhiUniformFine: number
  readonly corePhiAmr: number
  readonly corePhiCoarse8: number
  readonly coreRelErrAmr: number
  readonly coreRelErrCoarse8: number
  readonly coreErrorReductionFactor: number
  readonly l1ShellRelErrAmr: number
  readonly l0ShellRelErrAmr: number
  readonly isoL2D4Spread: number
  readonly isoL2Z3Spread: number
  readonly isoL2D4Advantage: number
  readonly isoL1D4Spread: number
  readonly isoL1Z3Spread: number
  readonly isoL1D4Advantage: number
  readonly isoL0D4Spread: number
  readonly isoL0Z3Spread: number
  readonly isoL0D4Advantage: number
  readonly isoUniform32D4Spread: number
  readonly isoUniform32Z3Spread: number
  readonly isoUniform32D4Advantage: number
  readonly isoUniform24D4Spread: number
  readonly isoUniform24Z3Spread: number
  readonly isoUniform24D4Advantage: number
  readonly isoUniform16D4Spread: number
  readonly isoUniform16Z3Spread: number
  readonly isoUniform16D4Advantage: number
}

export function runPart1AmrGaussPoisson(): Part1Result {
  const amr = buildAmrHierarchy()
  const { graph: gD4 } = buildAmrGraphWithBdy(amr, true, false)
  const { graph: gZ3 } = buildAmrGraphWithBdy(amr, false, false)

  const qAmr = new Float64Array(amr.cells.length)
  for (const sx of [-0.5, 0.5]) {
    for (const sy of [-0.5, 0.5]) {
      for (const sz of [-0.5, 0.5]) {
        const id = findAmrLeaf(amr, sx, sy, sz)
        if (id < 0) throw new Error('Missing core cell')
        qAmr[id] = 0.125
      }
    }
  }
  let qTotal = 0.0
  for (let i = 0; i < qAmr.length; i++) qTotal += atNum(qAmr, i)

  const solD4 = solveAmrPcg(gD4, qAmr, 1e-14, 2000)
  const solZ3 = solveAmrPcg(gZ3, qAmr, 1e-14, 2000)
  const fD4 = computeShellFluxes(amr, gD4, solD4.phi)
  const fZ3 = computeShellFluxes(amr, gZ3, solZ3.phi)

  const refluxedDiv = computeCompositeDivErrors(amr, gD4, solD4.phi, qAmr)
  const phiNaive = solveNonRefluxedControl(amr, true)
  const nonRefluxedDiv = computeCompositeDivErrors(amr, gD4, phiNaive, qAmr)

  const q32 = new Float64Array(32 * 32 * 32)
  for (let ix = 15; ix <= 16; ix++) {
    for (let iy = 15; iy <= 16; iy++) {
      for (let iz = 15; iz <= 16; iz++) q32[(ix * 32 + iy) * 32 + iz] = 0.125
    }
  }
  const phi32D4 = solveUniformPoissonDst1(q32, 32, 1.0, true)
  const phi32Z3 = solveUniformPoissonDst1(q32, 32, 1.0, false)
  const unifD4Res = verifyUniformPoissonResidual(phi32D4, q32, 32, 1.0, true)
  const unifZ3Res = verifyUniformPoissonResidual(phi32Z3, q32, 32, 1.0, false)

  const q8 = new Float64Array(512)
  for (let ix = 3; ix <= 4; ix++) {
    for (let iy = 3; iy <= 4; iy++) {
      for (let iz = 3; iz <= 4; iz++) q8[(ix * 8 + iy) * 8 + iz] = 0.125
    }
  }
  const phi8D4 = solvePatchWithGhost(4.0, q8, D4_OFFSETS, () => [0.0, 4.0 / 2.5])

  const coreId = findAmrLeaf(amr, 0.5, 0.5, 0.5)
  const corePhiAmr = atNum(solD4.phi, coreId)
  const corePhiUnif = atNum(phi32D4, (16 * 32 + 16) * 32 + 16)
  const corePhiC8 = atNum(phi8D4, (4 * 8 + 4) * 8 + 4)
  const coreRelErrAmr = Math.abs(corePhiAmr - corePhiUnif) / Math.abs(corePhiUnif)
  const coreRelErrC8 = Math.abs(corePhiC8 - corePhiUnif) / Math.abs(corePhiUnif)

  let l1ErrSq = 0.0
  let l1RefSq = 0.0
  let l0ErrSq = 0.0
  let l0RefSq = 0.0
  for (let u = 0; u < amr.cells.length; u++) {
    const cell = at(amr.cells, u)
    if (cell.level === 1) {
      const x0 = Math.round(cell.cx - 1.0 + 16.0)
      const y0 = Math.round(cell.cy - 1.0 + 16.0)
      const z0 = Math.round(cell.cz - 1.0 + 16.0)
      let avg = 0.0
      for (let dx = 0; dx < 2; dx++) {
        for (let dy = 0; dy < 2; dy++) {
          for (let dz = 0; dz < 2; dz++) {
            avg += atNum(phi32D4, ((x0 + dx) * 32 + (y0 + dy)) * 32 + (z0 + dz))
          }
        }
      }
      avg /= 8.0
      const d = atNum(solD4.phi, u) - avg
      l1ErrSq += d * d
      l1RefSq += avg * avg
    } else if (cell.level === 0) {
      const x0 = Math.round(cell.cx - 2.0 + 16.0)
      const y0 = Math.round(cell.cy - 2.0 + 16.0)
      const z0 = Math.round(cell.cz - 2.0 + 16.0)
      let avg = 0.0
      for (let dx = 0; dx < 4; dx++) {
        for (let dy = 0; dy < 4; dy++) {
          for (let dz = 0; dz < 4; dz++) {
            avg += atNum(phi32D4, ((x0 + dx) * 32 + (y0 + dy)) * 32 + (z0 + dz))
          }
        }
      }
      avg /= 64.0
      const d = atNum(solD4.phi, u) - avg
      l0ErrSq += d * d
      l0RefSq += avg * avg
    }
  }

  // Free-space Coulomb outer boundary solves for pure lattice isotropy across all 3 AMR levels
  const { graph: gD4Fs, bdyRhs: bdyD4Fs } = buildAmrGraphWithBdy(amr, true, true)
  const { graph: gZ3Fs, bdyRhs: bdyZ3Fs } = buildAmrGraphWithBdy(amr, false, true)
  const rhsD4Fs = new Float64Array(amr.cells.length)
  const rhsZ3Fs = new Float64Array(amr.cells.length)
  for (let i = 0; i < amr.cells.length; i++) {
    rhsD4Fs[i] = atNum(qAmr, i) + atNum(bdyD4Fs, i)
    rhsZ3Fs[i] = atNum(qAmr, i) + atNum(bdyZ3Fs, i)
  }
  const phiD4Fs = solveAmrPcg(gD4Fs, rhsD4Fs, 1e-14, 2000).phi
  const phiZ3Fs = solveAmrPcg(gZ3Fs, rhsZ3Fs, 1e-14, 2000).phi

  const idL2A = findAmrLeaf(amr, 2.5, 0.5, 0.5)
  const idL2B = findAmrLeaf(amr, 1.5, 1.5, 1.5)
  const isoL2D4 = relSpread(atNum(phiD4Fs, idL2A), atNum(phiD4Fs, idL2B))
  const isoL2Z3 = relSpread(atNum(phiZ3Fs, idL2A), atNum(phiZ3Fs, idL2B))

  const idL1A = findAmrLeaf(amr, 7.0, 1.0, 1.0)
  const idL1B = findAmrLeaf(amr, 5.0, 5.0, 1.0)
  const isoL1D4 = relSpread(atNum(phiD4Fs, idL1A), atNum(phiD4Fs, idL1B))
  const isoL1Z3 = relSpread(atNum(phiZ3Fs, idL1A), atNum(phiZ3Fs, idL1B))

  const idL0A = findAmrLeaf(amr, 14.0, 2.0, 2.0)
  const idL0B = findAmrLeaf(amr, 10.0, 10.0, 2.0)
  const isoL0D4 = relSpread(atNum(phiD4Fs, idL0A), atNum(phiD4Fs, idL0B))
  const isoL0Z3 = relSpread(atNum(phiZ3Fs, idL0A), atNum(phiZ3Fs, idL0B))

  const idxUA = (18 * 32 + 16) * 32 + 16
  const idxUB = (17 * 32 + 17) * 32 + 17
  const isoU32D4 = relSpread(atNum(phi32D4, idxUA), atNum(phi32D4, idxUB))
  const isoU32Z3 = relSpread(atNum(phi32Z3, idxUA), atNum(phi32Z3, idxUB))

  const q24 = new Float64Array(24 * 24 * 24)
  for (let ix = 11; ix <= 12; ix++) {
    for (let iy = 11; iy <= 12; iy++) {
      for (let iz = 11; iz <= 12; iz++) q24[(ix * 24 + iy) * 24 + iz] = 0.125
    }
  }
  const h24 = L_PHYS / 24.0
  const phi24D4 = solveUniformPoissonDst1(q24, 24, h24, true)
  const phi24Z3 = solveUniformPoissonDst1(q24, 24, h24, false)
  const idx24A = (14 * 24 + 12) * 24 + 12
  const idx24B = (13 * 24 + 13) * 24 + 13
  const isoU24D4 = relSpread(atNum(phi24D4, idx24A), atNum(phi24D4, idx24B))
  const isoU24Z3 = relSpread(atNum(phi24Z3, idx24A), atNum(phi24Z3, idx24B))

  const q16 = new Float64Array(16 * 16 * 16)
  for (let ix = 7; ix <= 8; ix++) {
    for (let iy = 7; iy <= 8; iy++) {
      for (let iz = 7; iz <= 8; iz++) q16[(ix * 16 + iy) * 16 + iz] = 0.125
    }
  }
  const phi16D4 = solveUniformPoissonDst1(q16, 16, 2.0, true)
  const phi16Z3 = solveUniformPoissonDst1(q16, 16, 2.0, false)
  const idx16A = (10 * 16 + 8) * 16 + 8
  const idx16B = (9 * 16 + 9) * 16 + 9
  const isoU16D4 = relSpread(atNum(phi16D4, idx16A), atNum(phi16D4, idx16B))
  const isoU16Z3 = relSpread(atNum(phi16Z3, idx16A), atNum(phi16Z3, idx16B))

  return {
    amrActiveDofs: amr.cells.length,
    amrL0Dofs: amr.countL0,
    amrL1Dofs: amr.countL1,
    amrL2Dofs: amr.countL2,
    uniformFineDofs: 32 * 32 * 32,
    dofCompressionRatio: (32 * 32 * 32) / amr.cells.length,
    fourLevelAmrDofs: 3 * 448 + 512,
    fourLevelUniformDofs: 64 * 64 * 64,
    fourLevelCompressionRatio: (64 * 64 * 64) / (3 * 448 + 512),
    qTotal,
    d4CgIters: solD4.iters,
    d4CgRelResidual: solD4.relResidual,
    d4FluxL2: fD4.fluxL2,
    d4FluxL1: fD4.fluxL1,
    d4FluxL0: fD4.fluxL0,
    d4FluxErrL2: Math.abs(fD4.fluxL2 - qTotal),
    d4FluxErrL1: Math.abs(fD4.fluxL1 - qTotal),
    d4FluxErrL0: Math.abs(fD4.fluxL0 - qTotal),
    z3FluxErrL2: Math.abs(fZ3.fluxL2 - qTotal),
    z3FluxErrL1: Math.abs(fZ3.fluxL1 - qTotal),
    z3FluxErrL0: Math.abs(fZ3.fluxL0 - qTotal),
    refluxedMaxCellDivErr: refluxedDiv.maxCellDivErr,
    nonRefluxedL1DivL1Err: nonRefluxedDiv.l1DivL1Err,
    nonRefluxedL1DivMaxErr: nonRefluxedDiv.l1DivMaxErr,
    nonRefluxedL0DivL1Err: nonRefluxedDiv.l0DivL1Err,
    uniformFineD4GaussResidual: unifD4Res,
    uniformFineZ3GaussResidual: unifZ3Res,
    corePhiUniformFine: corePhiUnif,
    corePhiAmr,
    corePhiCoarse8: corePhiC8,
    coreRelErrAmr,
    coreRelErrCoarse8: coreRelErrC8,
    coreErrorReductionFactor: coreRelErrC8 / Math.max(coreRelErrAmr, 1e-30),
    l1ShellRelErrAmr: Math.sqrt(l1ErrSq / l1RefSq),
    l0ShellRelErrAmr: Math.sqrt(l0ErrSq / l0RefSq),
    isoL2D4Spread: isoL2D4,
    isoL2Z3Spread: isoL2Z3,
    isoL2D4Advantage: isoL2Z3 / Math.max(isoL2D4, 1e-30),
    isoL1D4Spread: isoL1D4,
    isoL1Z3Spread: isoL1Z3,
    isoL1D4Advantage: isoL1Z3 / Math.max(isoL1D4, 1e-30),
    isoL0D4Spread: isoL0D4,
    isoL0Z3Spread: isoL0Z3,
    isoL0D4Advantage: isoL0Z3 / Math.max(isoL0D4, 1e-30),
    isoUniform32D4Spread: isoU32D4,
    isoUniform32Z3Spread: isoU32Z3,
    isoUniform32D4Advantage: isoU32Z3 / Math.max(isoU32D4, 1e-30),
    isoUniform24D4Spread: isoU24D4,
    isoUniform24Z3Spread: isoU24Z3,
    isoUniform24D4Advantage: isoU24Z3 / Math.max(isoU24D4, 1e-30),
    isoUniform16D4Spread: isoU16D4,
    isoUniform16Z3Spread: isoU16Z3,
    isoUniform16D4Advantage: isoU16Z3 / Math.max(isoU16D4, 1e-30),
  }
}

// =================================================================================================
// Part 2: Exact Reversible 3D Wavelet Lifting (Orthogonal Haar & Deslauriers-Dubuc CDF 2,2)
// =================================================================================================

interface WaveletScratch {
  readonly buf: Float64Array
  readonly t1: Float64Array
  readonly t2: Float64Array
  readonly t3: Float64Array
  readonly t4: Float64Array
}

function makeWaveletScratch(n: number): WaveletScratch {
  return {
    buf: new Float64Array(n),
    t1: new Float64Array(n),
    t2: new Float64Array(n),
    t3: new Float64Array(n),
    t4: new Float64Array(n),
  }
}

function haar1dFwd(line: Float64Array, len: number, sc: WaveletScratch): void {
  const half = len >> 1
  const s2 = Math.SQRT2
  const s = sc.t1
  const d = sc.t2
  for (let k = 0; k < half; k++) {
    const a = atNum(line, 2 * k)
    const b = atNum(line, 2 * k + 1)
    const diff = b - a
    const avg = a + 0.5 * diff
    s[k] = avg * s2
    d[k] = diff / s2
  }
  for (let k = 0; k < half; k++) {
    line[k] = atNum(s, k)
    line[half + k] = atNum(d, k)
  }
}

function haar1dInv(line: Float64Array, len: number, sc: WaveletScratch): void {
  const half = len >> 1
  const s2 = Math.SQRT2
  const out = sc.t1
  for (let k = 0; k < half; k++) {
    const avg = atNum(line, k) / s2
    const diff = atNum(line, half + k) * s2
    const a = avg - 0.5 * diff
    out[2 * k] = a
    out[2 * k + 1] = a + diff
  }
  for (let i = 0; i < len; i++) line[i] = atNum(out, i)
}

function dd221dFwd(line: Float64Array, len: number, sc: WaveletScratch): void {
  const half = len >> 1
  const s2 = Math.SQRT2
  const e = sc.t1
  const o = sc.t2
  const d = sc.t3
  const s = sc.t4
  for (let k = 0; k < half; k++) {
    e[k] = atNum(line, 2 * k)
    o[k] = atNum(line, 2 * k + 1)
  }
  for (let k = 0; k < half; k++) {
    const eNext = k + 1 < half ? atNum(e, k + 1) : atNum(e, k)
    d[k] = atNum(o, k) - 0.5 * (atNum(e, k) + eNext)
  }
  for (let k = 0; k < half; k++) {
    const dPrev = k > 0 ? atNum(d, k - 1) : atNum(d, 0)
    s[k] = atNum(e, k) + 0.25 * (dPrev + atNum(d, k))
  }
  for (let k = 0; k < half; k++) {
    line[k] = atNum(s, k) * s2
    line[half + k] = atNum(d, k) / s2
  }
}

function dd221dInv(line: Float64Array, len: number, sc: WaveletScratch): void {
  const half = len >> 1
  const s2 = Math.SQRT2
  const s = sc.t1
  const d = sc.t2
  const e = sc.t3
  const o = sc.t4
  for (let k = 0; k < half; k++) {
    s[k] = atNum(line, k) / s2
    d[k] = atNum(line, half + k) * s2
  }
  for (let k = 0; k < half; k++) {
    const dPrev = k > 0 ? atNum(d, k - 1) : atNum(d, 0)
    e[k] = atNum(s, k) - 0.25 * (dPrev + atNum(d, k))
  }
  for (let k = 0; k < half; k++) {
    const eNext = k + 1 < half ? atNum(e, k + 1) : atNum(e, k)
    o[k] = atNum(d, k) + 0.5 * (atNum(e, k) + eNext)
  }
  for (let k = 0; k < half; k++) {
    line[2 * k] = atNum(e, k)
    line[2 * k + 1] = atNum(o, k)
  }
}

export function wavelet3dFwd(
  data: Float64Array,
  n: number,
  levels: number,
  useDd22: boolean,
): Float64Array {
  const out = new Float64Array(data)
  const sc = makeWaveletScratch(n)
  const buf = sc.buf
  let cur = n
  for (let lv = 0; lv < levels; lv++) {
    for (let x = 0; x < cur; x++) {
      for (let y = 0; y < cur; y++) {
        const base = (x * n + y) * n
        for (let z = 0; z < cur; z++) buf[z] = atNum(out, base + z)
        if (useDd22) dd221dFwd(buf, cur, sc)
        else haar1dFwd(buf, cur, sc)
        for (let z = 0; z < cur; z++) out[base + z] = atNum(buf, z)
      }
    }
    for (let x = 0; x < cur; x++) {
      for (let z = 0; z < cur; z++) {
        for (let y = 0; y < cur; y++) buf[y] = atNum(out, (x * n + y) * n + z)
        if (useDd22) dd221dFwd(buf, cur, sc)
        else haar1dFwd(buf, cur, sc)
        for (let y = 0; y < cur; y++) out[(x * n + y) * n + z] = atNum(buf, y)
      }
    }
    for (let y = 0; y < cur; y++) {
      for (let z = 0; z < cur; z++) {
        for (let x = 0; x < cur; x++) buf[x] = atNum(out, (x * n + y) * n + z)
        if (useDd22) dd221dFwd(buf, cur, sc)
        else haar1dFwd(buf, cur, sc)
        for (let x = 0; x < cur; x++) out[(x * n + y) * n + z] = atNum(buf, x)
      }
    }
    cur >>= 1
  }
  return out
}

export function wavelet3dInv(
  coeffs: Float64Array,
  n: number,
  levels: number,
  useDd22: boolean,
): Float64Array {
  const out = new Float64Array(coeffs)
  const sc = makeWaveletScratch(n)
  const buf = sc.buf
  const sizes: number[] = []
  let c = n
  for (let lv = 0; lv < levels; lv++) {
    sizes.push(c)
    c >>= 1
  }
  for (let si = sizes.length - 1; si >= 0; si--) {
    const cur = at(sizes, si)
    for (let y = 0; y < cur; y++) {
      for (let z = 0; z < cur; z++) {
        for (let x = 0; x < cur; x++) buf[x] = atNum(out, (x * n + y) * n + z)
        if (useDd22) dd221dInv(buf, cur, sc)
        else haar1dInv(buf, cur, sc)
        for (let x = 0; x < cur; x++) out[(x * n + y) * n + z] = atNum(buf, x)
      }
    }
    for (let x = 0; x < cur; x++) {
      for (let z = 0; z < cur; z++) {
        for (let y = 0; y < cur; y++) buf[y] = atNum(out, (x * n + y) * n + z)
        if (useDd22) dd221dInv(buf, cur, sc)
        else haar1dInv(buf, cur, sc)
        for (let y = 0; y < cur; y++) out[(x * n + y) * n + z] = atNum(buf, y)
      }
    }
    for (let x = 0; x < cur; x++) {
      for (let y = 0; y < cur; y++) {
        const base = (x * n + y) * n
        for (let z = 0; z < cur; z++) buf[z] = atNum(out, base + z)
        if (useDd22) dd221dInv(buf, cur, sc)
        else haar1dInv(buf, cur, sc)
        for (let z = 0; z < cur; z++) out[base + z] = atNum(buf, z)
      }
    }
  }
  return out
}

function d4HamiltonianExpectation(
  psi: Float64Array,
  vPot: Float64Array,
  n: number,
  h: number,
): number {
  const invH2 = 1.0 / (h * h)
  let normSq = 0.0
  let kin = 0.0
  let pot = 0.0
  for (let x = 0; x < n; x++) {
    for (let y = 0; y < n; y++) {
      for (let z = 0; z < n; z++) {
        const idx = (x * n + y) * n + z
        const u = atNum(psi, idx)
        normSq += u * u
        pot += atNum(vPot, idx) * u * u
        let lap = 0.0
        for (const off of D4_OFFSETS) {
          const nx = x + off.dx
          const ny = y + off.dy
          const nz = z + off.dz
          const vn =
            nx >= 0 && nx < n && ny >= 0 && ny < n && nz >= 0 && nz < n
              ? atNum(psi, (nx * n + ny) * n + nz)
              : 0.0
          lap += off.w * (u - vn)
        }
        kin += 0.5 * invH2 * u * lap
      }
    }
  }
  return (kin + pot) / Math.max(normSq, 1e-30)
}

export interface WaveletRateMetric {
  readonly keepFraction: number
  readonly retainedCount: number
  readonly haarL2Err: number
  readonly haarParsevalIdentityErr: number
  readonly dd22L2Err: number
  readonly dd22EnergyErr: number
  readonly dd22EnergyRelErr: number
}

export interface OrbitalWaveletResult {
  readonly name: string
  readonly exactEnergy: number
  readonly haarInvLinfErr: number
  readonly haarParsevalNormErr: number
  readonly dd22InvLinfErr: number
  readonly cuspConcentration5pct: number
  readonly rates: readonly WaveletRateMetric[]
}

export interface Part2Result {
  readonly gridN: number
  readonly totalSites: number
  readonly octaves: number
  readonly maxHaarInvLinfErr: number
  readonly maxDd22InvLinfErr: number
  readonly maxHaarParsevalErr: number
  readonly maxHaarParsevalTruncErr: number
  readonly orbitals: readonly OrbitalWaveletResult[]
}

export function runPart2WaveletCompression(smoke: boolean): Part2Result {
  const n = smoke ? 16 : 32
  const octaves = 3
  const total = n * n * n
  const h = L_PHYS / n

  const qAtom = new Float64Array(total)
  const mid = n >> 1
  for (let ix = mid - 1; ix <= mid; ix++) {
    for (let iy = mid - 1; iy <= mid; iy++) {
      for (let iz = mid - 1; iz <= mid; iz++) qAtom[(ix * n + iy) * n + iz] = 0.125
    }
  }
  const phiAtom = solveUniformPoissonDst1(qAtom, n, h, true)
  const vAtom = new Float64Array(total)
  for (let i = 0; i < total; i++) vAtom[i] = -G_COULOMB * atNum(phiAtom, i)

  const qH2 = new Float64Array(total)
  const dzCells = Math.round(2.0 / h)
  for (const signPos of [mid - dzCells, mid + dzCells]) {
    for (let ix = mid - 1; ix <= mid; ix++) {
      for (let iy = mid - 1; iy <= mid; iy++) {
        for (let iz = signPos - 1; iz <= signPos; iz++) {
          const idx = (ix * n + iy) * n + iz
          qH2[idx] = atNum(qH2, idx) + 0.125
        }
      }
    }
  }
  const phiH2 = solveUniformPoissonDst1(qH2, n, h, true)
  const vH2 = new Float64Array(total)
  for (let i = 0; i < total; i++) vH2[i] = -G_COULOMB * atNum(phiH2, i)

  const names = ['1s', '2s', '2p_z', 'h2_bonding'] as const
  const orbitals: OrbitalWaveletResult[] = []
  let maxHaarInv = 0.0
  let maxDd22Inv = 0.0
  let maxParseval = 0.0
  let maxParsevalTrunc = 0.0
  const coarseN = n >> octaves
  const half = n >> 1

  for (const name of names) {
    const psi = new Float64Array(total)
    let normSq = 0.0
    for (let x = 0; x < n; x++) {
      const rx = -HALF_L + (x + 0.5) * h
      for (let y = 0; y < n; y++) {
        const ry = -HALF_L + (y + 0.5) * h
        for (let z = 0; z < n; z++) {
          const rz = -HALF_L + (z + 0.5) * h
          const r = Math.sqrt(rx * rx + ry * ry + rz * rz)
          let val: number
          if (name === '1s') {
            val = Math.exp(-Z_EFF_ORBITAL * r)
          } else if (name === '2s') {
            val = (1.0 - 0.5 * Z_EFF_ORBITAL * r) * Math.exp(-0.5 * Z_EFF_ORBITAL * r)
          } else if (name === '2p_z') {
            val = rz * Math.exp(-0.5 * Z_EFF_ORBITAL * r)
          } else {
            const r1 = Math.sqrt(rx * rx + ry * ry + (rz - 2.0) * (rz - 2.0))
            const r2 = Math.sqrt(rx * rx + ry * ry + (rz + 2.0) * (rz + 2.0))
            val = Math.exp(-Z_EFF_ORBITAL * r1) + Math.exp(-Z_EFF_ORBITAL * r2)
          }
          psi[(x * n + y) * n + z] = val
          normSq += val * val
        }
      }
    }
    const norm = Math.sqrt(normSq)
    for (let i = 0; i < total; i++) psi[i] = atNum(psi, i) / norm

    const vPot = name === 'h2_bonding' ? vH2 : vAtom
    const exactEnergy = d4HamiltonianExpectation(psi, vPot, n, h)

    const cHaar = wavelet3dFwd(psi, n, octaves, false)
    const recHaar = wavelet3dInv(cHaar, n, octaves, false)
    let haarInvErr = 0.0
    let haarNormSq = 0.0
    for (let i = 0; i < total; i++) {
      const e = Math.abs(atNum(psi, i) - atNum(recHaar, i))
      if (e > haarInvErr) haarInvErr = e
      const c = atNum(cHaar, i)
      haarNormSq += c * c
    }
    const haarParsevalNormErr = Math.abs(haarNormSq - 1.0)

    const cDd22 = wavelet3dFwd(psi, n, octaves, true)
    const recDd22 = wavelet3dInv(cDd22, n, octaves, true)
    let dd22InvErr = 0.0
    for (let i = 0; i < total; i++) {
      const e = Math.abs(atNum(psi, i) - atNum(recDd22, i))
      if (e > dd22InvErr) dd22InvErr = e
    }

    if (haarInvErr > maxHaarInv) maxHaarInv = haarInvErr
    if (dd22InvErr > maxDd22Inv) maxDd22Inv = dd22InvErr
    if (haarParsevalNormErr > maxParseval) maxParseval = haarParsevalNormErr

    const haarQ = new Float64Array(total)
    const haarOrder = new Int32Array(total)
    for (let i = 0; i < total; i++) {
      haarOrder[i] = i
      haarQ[i] = Math.round(Math.abs(atNum(cHaar, i)) * 1e11)
    }
    haarOrder.sort((a, b) => {
      const qa = atNum(haarQ, a)
      const qb = atNum(haarQ, b)
      return qb !== qa ? qb - qa : a - b
    })

    const isCoarseFlag = new Uint8Array(total)
    for (let x = 0; x < coarseN; x++) {
      for (let y = 0; y < coarseN; y++) {
        for (let z = 0; z < coarseN; z++) isCoarseFlag[(x * n + y) * n + z] = 1
      }
    }
    const dd22Q = new Float64Array(total)
    const dd22Order = new Int32Array(total)
    for (let i = 0; i < total; i++) {
      dd22Order[i] = i
      dd22Q[i] = Math.round(Math.abs(atNum(cDd22, i)) * 1e11)
    }
    dd22Order.sort((a, b) => {
      const cb = isCoarseFlag[b] ?? 0
      const ca = isCoarseFlag[a] ?? 0
      if (cb !== ca) return cb - ca
      const qa = atNum(dd22Q, a)
      const qb = atNum(dd22Q, b)
      return qb !== qa ? qb - qa : a - b
    })

    const k5 = Math.max(Math.round(0.05 * total), coarseN * coarseN * coarseN)
    let finestTotal = 0
    let finestInCusp = 0
    for (let j = 0; j < k5; j++) {
      const idx = atNum(dd22Order, j)
      const ix = Math.floor(idx / (n * n))
      const iy = Math.floor(idx / n) % n
      const iz = idx % n
      if (ix >= half || iy >= half || iz >= half) {
        finestTotal++
        const gx = ix >= half ? ix - half : ix
        const gy = iy >= half ? iy - half : iy
        const gz = iz >= half ? iz - half : iz
        const px = -HALF_L + (2.0 * gx + 1.0) * h
        const py = -HALF_L + (2.0 * gy + 1.0) * h
        const pz = -HALF_L + (2.0 * gz + 1.0) * h
        if (Math.abs(px) <= 6.0 && Math.abs(py) <= 6.0 && Math.abs(pz) <= 6.0) finestInCusp++
      }
    }
    const cuspConc = finestTotal > 0 ? finestInCusp / finestTotal : 1.0

    const rates: WaveletRateMetric[] = []
    for (const frac of [0.05, 0.1, 0.2]) {
      const kKeep = Math.max(Math.round(frac * total), coarseN * coarseN * coarseN)

      const chT = new Float64Array(total)
      const kept = new Uint8Array(total)
      for (let j = 0; j < kKeep; j++) {
        const idx = atNum(haarOrder, j)
        chT[idx] = atNum(cHaar, idx)
        kept[idx] = 1
      }
      let discardedSq = 0.0
      for (let i = 0; i < total; i++) {
        if ((kept[i] ?? 0) === 0) {
          const c = atNum(cHaar, i)
          discardedSq += c * c
        }
      }
      const psiH = wavelet3dInv(chT, n, octaves, false)
      let haarL2Sq = 0.0
      for (let i = 0; i < total; i++) {
        const d = atNum(psi, i) - atNum(psiH, i)
        haarL2Sq += d * d
      }
      const parsevalIdErr = Math.abs(haarL2Sq - discardedSq)
      if (parsevalIdErr > maxParsevalTrunc) maxParsevalTrunc = parsevalIdErr

      const cdT = new Float64Array(total)
      for (let j = 0; j < kKeep; j++) {
        const idx = atNum(dd22Order, j)
        cdT[idx] = atNum(cDd22, idx)
      }
      const psiD = wavelet3dInv(cdT, n, octaves, true)
      let dd22L2Sq = 0.0
      for (let i = 0; i < total; i++) {
        const d = atNum(psi, i) - atNum(psiD, i)
        dd22L2Sq += d * d
      }
      const eD = d4HamiltonianExpectation(psiD, vPot, n, h)
      const eErr = Math.abs(eD - exactEnergy)
      const eRel = eErr / Math.max(Math.abs(exactEnergy), 1e-30)

      rates.push({
        keepFraction: frac,
        retainedCount: kKeep,
        haarL2Err: Math.sqrt(haarL2Sq),
        haarParsevalIdentityErr: parsevalIdErr,
        dd22L2Err: Math.sqrt(dd22L2Sq),
        dd22EnergyErr: eErr,
        dd22EnergyRelErr: eRel,
      })
    }

    orbitals.push({
      name,
      exactEnergy,
      haarInvLinfErr: haarInvErr,
      haarParsevalNormErr,
      dd22InvLinfErr: dd22InvErr,
      cuspConcentration5pct: cuspConc,
      rates,
    })
  }

  return {
    gridN: n,
    totalSites: total,
    octaves,
    maxHaarInvLinfErr: maxHaarInv,
    maxDd22InvLinfErr: maxDd22Inv,
    maxHaarParsevalErr: maxParseval,
    maxHaarParsevalTruncErr: maxParsevalTrunc,
    orbitals,
  }
}

// =================================================================================================
// Part 3: Variational 3-Level 3D D_4 AMR Atomic Eigenproblem (H 1s/2s/2p & Dual-Center H_2^+)
// =================================================================================================

function fineIdx(x: number, y: number, z: number): number {
  return ((x + HALF_FINE) * N_FINE + (y + HALF_FINE)) * N_FINE + (z + HALF_FINE)
}

export function computeD4Greens31(): { readonly g31: Float64Array; readonly gaussResidual: number } {
  const q = new Float64Array(N_FINE * N_FINE * N_FINE)
  q[fineIdx(0, 0, 0)] = 1.0
  const g31 = solveUniformPoissonDst1(q, N_FINE, 1.0, true)
  const gaussResidual = verifyUniformPoissonResidual(g31, q, N_FINE, 1.0, true)
  return { g31, gaussResidual }
}

function applyHFineFull(psi: Float64Array, vPot: Float64Array): Float64Array {
  const total = N_FINE * N_FINE * N_FINE
  const out = new Float64Array(total)
  for (let x = 0; x < N_FINE; x++) {
    for (let y = 0; y < N_FINE; y++) {
      for (let z = 0; z < N_FINE; z++) {
        const idx = (x * N_FINE + y) * N_FINE + z
        const u = atNum(psi, idx)
        let lap = 0.0
        for (const off of D4_OFFSETS) {
          const nx = x + off.dx
          const ny = y + off.dy
          const nz = z + off.dz
          const vn =
            nx >= 0 && nx < N_FINE && ny >= 0 && ny < N_FINE && nz >= 0 && nz < N_FINE
              ? atNum(psi, (nx * N_FINE + ny) * N_FINE + nz)
              : 0.0
          lap += off.w * (u - vn)
        }
        out[idx] = 0.5 * lap + atNum(vPot, idx) * u
      }
    }
  }
  return out
}

export function rayleighFull(
  psi: Float64Array,
  vPot: Float64Array,
): { readonly e: number; readonly residual: number } {
  const hpsi = applyHFineFull(psi, vPot)
  let num = 0.0
  let den = 0.0
  for (let i = 0; i < psi.length; i++) {
    const p = atNum(psi, i)
    num += p * atNum(hpsi, i)
    den += p * p
  }
  const e = num / Math.max(den, 1e-30)
  let resSq = 0.0
  for (let i = 0; i < psi.length; i++) {
    const d = atNum(hpsi, i) - e * atNum(psi, i)
    resSq += d * d
  }
  return { e, residual: Math.sqrt(resSq / Math.max(den, 1e-30)) }
}

export type SymSector = 'OhA1g' | 'OhT1uZ' | 'D4hSigmaG' | 'D4hSigmaU'

interface OrbitNode {
  readonly x: number
  readonly y: number
  readonly z: number
  readonly sgn: number
}

function orbitNodesAndSigns(sector: SymSector, x: number, y: number, z: number): OrbitNode[] {
  const map = new Map<number, OrbitNode>()
  const pack = (ox: number, oy: number, oz: number): number =>
    (ox + 20) * 1600 + (oy + 20) * 40 + (oz + 20)
  if (sector === 'OhA1g') {
    const perms: readonly (readonly [number, number, number])[] = [
      [x, y, z],
      [x, z, y],
      [y, x, z],
      [y, z, x],
      [z, x, y],
      [z, y, x],
    ]
    for (const [px, py, pz] of perms) {
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const ox = sx * px
            const oy = sy * py
            const oz = sz * pz
            const key = pack(ox, oy, oz)
            if (!map.has(key)) map.set(key, { x: ox, y: oy, z: oz, sgn: 1.0 })
          }
        }
      }
    }
  } else if (sector === 'OhT1uZ' || sector === 'D4hSigmaU') {
    if (z === 0) return []
    const pairs: readonly (readonly [number, number])[] = [
      [x, y],
      [y, x],
    ]
    for (const [px, py] of pairs) {
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const ox = sx * px
            const oy = sy * py
            const oz = sz * z
            const key = pack(ox, oy, oz)
            if (!map.has(key)) map.set(key, { x: ox, y: oy, z: oz, sgn: sz > 0 ? 1.0 : -1.0 })
          }
        }
      }
    }
  } else {
    const pairs: readonly (readonly [number, number])[] = [
      [x, y],
      [y, x],
    ]
    for (const [px, py] of pairs) {
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const ox = sx * px
            const oy = sy * py
            const oz = sz * z
            const key = pack(ox, oy, oz)
            if (!map.has(key)) map.set(key, { x: ox, y: oy, z: oz, sgn: 1.0 })
          }
        }
      }
    }
  }
  const res = Array.from(map.values())
  res.sort((a, b) => (a.x !== b.x ? a.x - b.x : a.y !== b.y ? a.y - b.y : a.z - b.z))
  return res
}

export interface SparseVec {
  readonly idxs: Int32Array
  readonly vals: Float64Array
}

function buildSymQ1BasisVec(
  sector: SymSector,
  rx: number,
  ry: number,
  rz: number,
  h: number,
  acc: Float64Array,
  touched: number[],
): SparseVec | null {
  const orbit = orbitNodesAndSigns(sector, rx, ry, rz)
  if (orbit.length === 0) return null
  touched.length = 0
  for (const node of orbit) {
    const x0 = Math.max(node.x - h + 1, -HALF_FINE)
    const x1 = Math.min(node.x + h - 1, HALF_FINE)
    const y0 = Math.max(node.y - h + 1, -HALF_FINE)
    const y1 = Math.min(node.y + h - 1, HALF_FINE)
    const z0 = Math.max(node.z - h + 1, -HALF_FINE)
    const z1 = Math.min(node.z + h - 1, HALF_FINE)
    for (let x = x0; x <= x1; x++) {
      const wx = 1.0 - Math.abs(x - node.x) / h
      for (let y = y0; y <= y1; y++) {
        const wy = 1.0 - Math.abs(y - node.y) / h
        for (let z = z0; z <= z1; z++) {
          const wz = 1.0 - Math.abs(z - node.z) / h
          const w = node.sgn * wx * wy * wz
          if (Math.abs(w) > 1e-15) {
            const fi = fineIdx(x, y, z)
            if (atNum(acc, fi) === 0.0) touched.push(fi)
            acc[fi] = atNum(acc, fi) + w
          }
        }
      }
    }
  }
  let normSq = 0.0
  let count = 0
  for (let i = 0; i < touched.length; i++) {
    const fi = at(touched, i)
    const v = atNum(acc, fi)
    if (Math.abs(v) > 1e-15) {
      normSq += v * v
      count++
    }
  }
  const norm = Math.sqrt(normSq)
  if (norm < 1e-14 || count === 0) {
    for (let i = 0; i < touched.length; i++) acc[at(touched, i)] = 0.0
    return null
  }
  touched.sort((a, b) => a - b)
  const idxs = new Int32Array(count)
  const vals = new Float64Array(count)
  let pos = 0
  for (let i = 0; i < touched.length; i++) {
    const fi = at(touched, i)
    const v = atNum(acc, fi)
    acc[fi] = 0.0
    if (Math.abs(v) > 1e-15) {
      idxs[pos] = fi
      vals[pos] = v / norm
      pos++
    }
  }
  return { idxs, vals }
}

interface BasisRep {
  readonly x: number
  readonly y: number
  readonly z: number
  readonly h: number
}

function generateAmrBasisNodes(
  sector: SymSector,
  maxLevel: number,
  zNuc: number | null,
): { readonly reps: readonly BasisRep[]; readonly fullDofs: number } {
  const activeFull = new Set<number>()
  const reps: BasisRep[] = []

  const tryAddLevel = (h: number, pred: (x: number, y: number, z: number) => boolean): void => {
    for (let x = -12; x <= 12; x += h) {
      for (let y = -12; y <= 12; y += h) {
        for (let z = -12; z <= 12; z += h) {
          if (
            Math.abs(x) <= HALF_FINE &&
            Math.abs(y) <= HALF_FINE &&
            Math.abs(z) <= HALF_FINE &&
            pred(x, y, z)
          ) {
            const key = (x + 20) * 1600 + (y + 20) * 40 + (z + 20)
            if (!activeFull.has(key)) {
              activeFull.add(key)
              const isRep =
                sector === 'OhA1g'
                  ? x >= 0 && y >= x && z >= y
                  : sector === 'OhT1uZ' || sector === 'D4hSigmaU'
                    ? x >= 0 && y >= x && z > 0
                    : x >= 0 && y >= x && z >= 0
              if (isRep) reps.push({ x, y, z, h })
            }
          }
        }
      }
    }
  }

  tryAddLevel(4, () => true)
  if (maxLevel >= 2) {
    if (zNuc === null) {
      tryAddLevel(2, (x, y, z) => Math.abs(x) <= 6 && Math.abs(y) <= 6 && Math.abs(z) <= 6)
    } else {
      tryAddLevel(
        2,
        (x, y, z) =>
          Math.abs(x) <= 6 &&
          Math.abs(y) <= 6 &&
          (Math.abs(z - zNuc) <= 6 || Math.abs(z + zNuc) <= 6) &&
          Math.abs(z) <= 12,
      )
    }
  }
  if (maxLevel >= 3) {
    if (zNuc === null) {
      tryAddLevel(1, (x, y, z) => Math.abs(x) <= 3 && Math.abs(y) <= 3 && Math.abs(z) <= 3)
    } else {
      tryAddLevel(
        1,
        (x, y, z) =>
          Math.abs(x) <= 3 &&
          Math.abs(y) <= 3 &&
          (Math.abs(z - zNuc) <= 3 || Math.abs(z + zNuc) <= 3) &&
          Math.abs(z) <= 12,
      )
    }
  }
  return { reps, fullDofs: activeFull.size }
}

export function buildVariationalAmrBasis(
  sector: SymSector,
  maxLevel: number,
  zNuc: number | null,
): { readonly basis: readonly SparseVec[]; readonly fullDofs: number } {
  const { reps, fullDofs } = generateAmrBasisNodes(sector, maxLevel, zNuc)
  const total = N_FINE * N_FINE * N_FINE
  const workV = new Float64Array(total)
  const touched: number[] = []
  const basis: SparseVec[] = []
  for (const rep of reps) {
    const v = buildSymQ1BasisVec(sector, rep.x, rep.y, rep.z, rep.h, workV, touched)
    if (v !== null) basis.push(v)
  }
  return { basis, fullDofs }
}

export function solveVariationalAmrSector(
  sector: SymSector,
  maxLevel: number,
  zNuc: number | null,
  vPot: Float64Array,
  nEigs: number,
): {
  readonly vals: readonly number[]
  readonly fullDofs: number
  readonly reducedDim: number
  readonly rayleighLiftErr: number
} {
  const { basis, fullDofs } = buildVariationalAmrBasis(sector, maxLevel, zNuc)
  const total = N_FINE * N_FINE * N_FINE
  const workV = new Float64Array(total)
  const workHv = new Float64Array(total)
  const touchedHv: number[] = []
  const m = basis.length
  const hSub = new Float64Array(m * m)
  const mSub = new Float64Array(m * m)

  for (let a = 0; a < m; a++) {
    const ba = at(basis, a)
    for (let i = 0; i < ba.idxs.length; i++) {
      workV[atNum(ba.idxs, i)] = atNum(ba.vals, i)
    }
    touchedHv.length = 0
    for (let i = 0; i < ba.idxs.length; i++) {
      const idx = atNum(ba.idxs, i)
      const val = atNum(ba.vals, i)
      const x = Math.floor(idx / (N_FINE * N_FINE))
      const y = Math.floor(idx / N_FINE) % N_FINE
      const z = idx % N_FINE
      if (atNum(workHv, idx) === 0.0) touchedHv.push(idx)
      workHv[idx] = atNum(workHv, idx) + (2.0 + atNum(vPot, idx)) * val
      for (const off of D4_OFFSETS) {
        const nx = x + off.dx
        const ny = y + off.dy
        const nz = z + off.dz
        if (nx >= 0 && nx < N_FINE && ny >= 0 && ny < N_FINE && nz >= 0 && nz < N_FINE) {
          const nidx = (nx * N_FINE + ny) * N_FINE + nz
          if (atNum(workHv, nidx) === 0.0) touchedHv.push(nidx)
          workHv[nidx] = atNum(workHv, nidx) - 0.5 * off.w * val
        }
      }
    }

    for (let b = a; b < m; b++) {
      const bb = at(basis, b)
      let mAb = 0.0
      let hAb = 0.0
      for (let i = 0; i < bb.idxs.length; i++) {
        const idx = atNum(bb.idxs, i)
        const vb = atNum(bb.vals, i)
        mAb += atNum(workV, idx) * vb
        hAb += atNum(workHv, idx) * vb
      }
      mSub[a * m + b] = mAb
      mSub[b * m + a] = mAb
      hSub[a * m + b] = hAb
      hSub[b * m + a] = hAb
    }

    for (let i = 0; i < ba.idxs.length; i++) workV[atNum(ba.idxs, i)] = 0.0
    for (let i = 0; i < touchedHv.length; i++) workHv[at(touchedHv, i)] = 0.0
  }

  const { values, vectors } = generalizedSymmetricEigen(hSub, mSub, m)

  const psiFull = new Float64Array(total)
  for (let a = 0; a < m; a++) {
    const ca = atNum(vectors, a * m)
    if (Math.abs(ca) > 1e-16) {
      const ba = at(basis, a)
      for (let i = 0; i < ba.idxs.length; i++) {
        const idx = atNum(ba.idxs, i)
        psiFull[idx] = atNum(psiFull, idx) + ca * atNum(ba.vals, i)
      }
    }
  }
  const { e: eRayleigh } = rayleighFull(psiFull, vPot)
  const rayleighLiftErr = Math.abs(eRayleigh - atNum(values, 0))
  const outVals: number[] = []
  for (let k = 0; k < Math.min(nEigs, m); k++) outVals.push(atNum(values, k))

  return { vals: outVals, fullDofs, reducedDim: m, rayleighLiftErr }
}

export function solveUniformFineLanczos(
  sector: SymSector,
  vPot: Float64Array,
  nEigs: number,
  steps: number,
): { readonly vals: readonly number[]; readonly fullResidual: number } {
  const total = N_FINE * N_FINE * N_FINE
  const fineToOrbId = new Int32Array(total).fill(-1)
  const fineToOrbSgn = new Float64Array(total)
  const repsX: number[] = []
  const repsY: number[] = []
  const repsZ: number[] = []
  const orbSqrtSize: number[] = []

  for (let x = 0; x <= HALF_FINE; x++) {
    for (let y = x; y <= HALF_FINE; y++) {
      const zStart =
        sector === 'OhA1g' ? y : sector === 'OhT1uZ' || sector === 'D4hSigmaU' ? 1 : 0
      for (let z = zStart; z <= HALF_FINE; z++) {
        const orb = orbitNodesAndSigns(sector, x, y, z)
        if (orb.length === 0) continue
        const oid = repsX.length
        repsX.push(x)
        repsY.push(y)
        repsZ.push(z)
        orbSqrtSize.push(Math.sqrt(orb.length))
        for (const node of orb) {
          const fi = fineIdx(node.x, node.y, node.z)
          fineToOrbId[fi] = oid
          fineToOrbSgn[fi] = node.sgn
        }
      }
    }
  }

  const dim = repsX.length
  const kSteps = Math.min(steps, dim)
  const qVecs: Float64Array[] = []
  const q0 = new Float64Array(dim)
  let n0Sq = 0.0
  for (let oid = 0; oid < dim; oid++) {
    const rx = at(repsX, oid)
    const ry = at(repsY, oid)
    const rz = at(repsZ, oid)
    const r = Math.sqrt(rx * rx + ry * ry + rz * rz)
    const val = Math.exp(-0.35 * r) * (1.0 + 0.07 * Math.sin(oid)) * at(orbSqrtSize, oid)
    q0[oid] = val
    n0Sq += val * val
  }
  const n0 = Math.sqrt(n0Sq)
  for (let i = 0; i < dim; i++) q0[i] = atNum(q0, i) / n0
  qVecs.push(q0)

  const alpha = new Float64Array(kSteps)
  const beta = new Float64Array(kSteps)

  const applyReduced = (u: Float64Array): Float64Array => {
    const out = new Float64Array(dim)
    for (let oid = 0; oid < dim; oid++) {
      const rx = at(repsX, oid)
      const ry = at(repsY, oid)
      const rz = at(repsZ, oid)
      const idx = fineIdx(rx, ry, rz)
      const sO = at(orbSqrtSize, oid)
      const uVal = atNum(u, oid) / sO
      let acc = (2.0 + atNum(vPot, idx)) * uVal
      const gx = rx + HALF_FINE
      const gy = ry + HALF_FINE
      const gz = rz + HALF_FINE
      for (const off of D4_OFFSETS) {
        const nx = gx + off.dx
        const ny = gy + off.dy
        const nz = gz + off.dz
        if (nx >= 0 && nx < N_FINE && ny >= 0 && ny < N_FINE && nz >= 0 && nz < N_FINE) {
          const nidx = (nx * N_FINE + ny) * N_FINE + nz
          const nid = atNum(fineToOrbId, nidx)
          if (nid >= 0) {
            acc -= 0.5 * off.w * ((atNum(fineToOrbSgn, nidx) * atNum(u, nid)) / at(orbSqrtSize, nid))
          }
        }
      }
      out[oid] = sO * acc
    }
    return out
  }

  let actualK = 0
  for (let j = 0; j < kSteps; j++) {
    actualK = j + 1
    const qj = at(qVecs, j)
    const w = applyReduced(qj)
    let aJ = 0.0
    for (let i = 0; i < dim; i++) aJ += atNum(w, i) * atNum(qj, i)
    alpha[j] = aJ
    if (j > 0) {
      const qPrev = at(qVecs, j - 1)
      const bPrev = atNum(beta, j - 1)
      for (let i = 0; i < dim; i++) {
        w[i] = atNum(w, i) - aJ * atNum(qj, i) - bPrev * atNum(qPrev, i)
      }
    } else {
      for (let i = 0; i < dim; i++) w[i] = atNum(w, i) - aJ * atNum(qj, i)
    }
    for (let pass = 0; pass < 2; pass++) {
      for (const prev of qVecs) {
        let dot = 0.0
        for (let i = 0; i < dim; i++) dot += atNum(w, i) * atNum(prev, i)
        for (let i = 0; i < dim; i++) w[i] = atNum(w, i) - dot * atNum(prev, i)
      }
    }
    let bSq = 0.0
    for (let i = 0; i < dim; i++) bSq += atNum(w, i) * atNum(w, i)
    const bJ = Math.sqrt(bSq)
    beta[j] = bJ
    if (bJ < 1e-13 || j + 1 === kSteps) break
    for (let i = 0; i < dim; i++) w[i] = atNum(w, i) / bJ
    qVecs.push(w)
  }

  const tMat = new Float64Array(actualK * actualK)
  for (let i = 0; i < actualK; i++) {
    tMat[i * actualK + i] = atNum(alpha, i)
    if (i + 1 < actualK) {
      tMat[i * actualK + (i + 1)] = atNum(beta, i)
      tMat[(i + 1) * actualK + i] = atNum(beta, i)
    }
  }
  const { values: tVals, vectors: tVecs } = symmetricEigen(tMat, actualK)

  const uGround = new Float64Array(dim)
  for (let j = 0; j < actualK; j++) {
    const coeff = atNum(tVecs, j * actualK)
    const qj = at(qVecs, j)
    for (let i = 0; i < dim; i++) uGround[i] = atNum(uGround, i) + coeff * atNum(qj, i)
  }
  const psiFull = new Float64Array(total)
  for (let idx = 0; idx < total; idx++) {
    const oid = atNum(fineToOrbId, idx)
    if (oid >= 0) {
      psiFull[idx] = (atNum(fineToOrbSgn, idx) * atNum(uGround, oid)) / at(orbSqrtSize, oid)
    }
  }
  const { residual } = rayleighFull(psiFull, vPot)
  const outVals: number[] = []
  for (let k = 0; k < Math.min(nEigs, actualK); k++) outVals.push(atNum(tVals, k))
  return { vals: outVals, fullResidual: residual }
}

export interface H2PlusPoint {
  readonly r: number
  readonly amrDofs: number
  readonly vNn: number
  readonly eSigmaGAmr: number
  readonly eSigmaUAmr: number
  readonly eSigmaGCoarse: number
  readonly eSigmaUCoarse: number
  readonly splittingAmr: number
}

export interface Part3Result {
  readonly uniformFineDofs: number
  readonly coarseDofs: number
  readonly amr2lDofs: number
  readonly amr3lDofs: number
  readonly amr3lDofCompression: number
  readonly greens31GaussResidual: number
  readonly h1sFine: number
  readonly h1sAmr3l: number
  readonly h1sAmr2l: number
  readonly h1sCoarse: number
  readonly h2sFine: number
  readonly h2sAmr3l: number
  readonly h2sAmr2l: number
  readonly h2sCoarse: number
  readonly h2pFine: number
  readonly h2pAmr3l: number
  readonly h2pAmr2l: number
  readonly h2pCoarse: number
  readonly h1sErrCoarse: number
  readonly h1sErrAmr3l: number
  readonly h1sCuspErrorReduction: number
  readonly hFineA1gFullResidual: number
  readonly hFineT1uFullResidual: number
  readonly maxAmrRayleighLiftErr: number
  readonly variationalOrderingSatisfied: boolean
  readonly h2pREq: number
  readonly h2pDEAmr: number
  readonly h2pInnerBarrierAmr: number
  readonly h2pReqESigmaGFine: number
  readonly h2pReqESigmaUFine: number
  readonly h2pReqVariationalSatisfied: boolean
  readonly h2pCurve: readonly H2PlusPoint[]
}

export function runPart3VariationalAmrAtoms(smoke: boolean): Part3Result {
  const { g31, gaussResidual: g31Res } = computeD4Greens31()
  const vH = new Float64Array(g31.length)
  for (let i = 0; i < g31.length; i++) vH[i] = -G_COULOMB * atNum(g31, i)

  const fineA1g = solveUniformFineLanczos('OhA1g', vH, 2, 75)
  const fineT1u = solveUniformFineLanczos('OhT1uZ', vH, 1, 75)

  const a1gC = solveVariationalAmrSector('OhA1g', 1, null, vH, 2)
  const a1g2 = solveVariationalAmrSector('OhA1g', 2, null, vH, 2)
  const a1g3 = solveVariationalAmrSector('OhA1g', 3, null, vH, 2)

  const t1uC = solveVariationalAmrSector('OhT1uZ', 1, null, vH, 1)
  const t1u2 = solveVariationalAmrSector('OhT1uZ', 2, null, vH, 1)
  const t1u3 = solveVariationalAmrSector('OhT1uZ', 3, null, vH, 1)

  const maxLiftErr = Math.max(
    a1gC.rayleighLiftErr,
    a1g2.rayleighLiftErr,
    a1g3.rayleighLiftErr,
    t1uC.rayleighLiftErr,
    t1u2.rayleighLiftErr,
    t1u3.rayleighLiftErr,
  )

  const h1sFine = at(fineA1g.vals, 0)
  const h1sAmr3l = at(a1g3.vals, 0)
  const h1sAmr2l = at(a1g2.vals, 0)
  const h1sCoarse = at(a1gC.vals, 0)
  const h2sFine = at(fineA1g.vals, 1)
  const h2sAmr3l = at(a1g3.vals, 1)
  const h2sAmr2l = at(a1g2.vals, 1)
  const h2sCoarse = at(a1gC.vals, 1)
  const h2pFine = at(fineT1u.vals, 0)
  const h2pAmr3l = at(t1u3.vals, 0)
  const h2pAmr2l = at(t1u2.vals, 0)
  const h2pCoarse = at(t1uC.vals, 0)

  const tolVar = 1e-11
  const varOk =
    h1sFine <= h1sAmr3l + tolVar &&
    h1sAmr3l <= h1sAmr2l + tolVar &&
    h1sAmr2l <= h1sCoarse + tolVar &&
    h2sFine <= h2sAmr3l + tolVar &&
    h2sAmr3l <= h2sAmr2l + tolVar &&
    h2sAmr2l <= h2sCoarse + tolVar &&
    h2pFine <= h2pAmr3l + tolVar &&
    h2pAmr3l <= h2pAmr2l + tolVar &&
    h2pAmr2l <= h2pCoarse + tolVar

  const err1sCoarse = Math.abs(h1sCoarse - h1sFine)
  const err1sAmr3l = Math.abs(h1sAmr3l - h1sFine)
  const cuspReduction = err1sCoarse / Math.max(err1sAmr3l, 1e-30)

  const rList = smoke ? [0, 2, 4, 8] : [0, 2, 4, 6, 8, 10]
  const curve: H2PlusPoint[] = []
  const vPotByR = new Map<number, { readonly v2: Float64Array; readonly vNn: number }>()

  for (const r of rList) {
    const zn = r >> 1
    const q2 = new Float64Array(N_FINE * N_FINE * N_FINE)
    const i1 = fineIdx(0, 0, -zn)
    const i2 = fineIdx(0, 0, zn)
    q2[i1] = atNum(q2, i1) + 1.0
    q2[i2] = atNum(q2, i2) + 1.0
    const phi2 = solveUniformPoissonDst1(q2, N_FINE, 1.0, true)
    const v2 = new Float64Array(phi2.length)
    for (let i = 0; i < phi2.length; i++) v2[i] = -G_COULOMB * atNum(phi2, i)
    const vNn = G_COULOMB * atNum(g31, fineIdx(0, 0, r))

    const egA = solveVariationalAmrSector('D4hSigmaG', 3, zn, v2, 1)
    const euA = solveVariationalAmrSector('D4hSigmaU', 3, zn, v2, 1)
    const egC = solveVariationalAmrSector('D4hSigmaG', 1, zn, v2, 1)
    const euC = solveVariationalAmrSector('D4hSigmaU', 1, zn, v2, 1)

    const eSgAmr = at(egA.vals, 0) + vNn
    const eSuAmr = at(euA.vals, 0) + vNn
    const eSgCoarse = at(egC.vals, 0) + vNn
    const eSuCoarse = at(euC.vals, 0) + vNn

    vPotByR.set(r, { v2, vNn })
    curve.push({
      r,
      amrDofs: egA.fullDofs,
      vNn,
      eSigmaGAmr: eSgAmr,
      eSigmaUAmr: eSuAmr,
      eSigmaGCoarse: eSgCoarse,
      eSigmaUCoarse: eSuCoarse,
      splittingAmr: eSuAmr - eSgAmr,
    })
  }

  let eqPt = at(curve, 0)
  for (const pt of curve) {
    if (pt.eSigmaGAmr < eqPt.eSigmaGAmr) eqPt = pt
  }
  const rEq = eqPt.r
  const eInner = at(curve, 0).eSigmaGAmr
  const eOuter = at(curve, curve.length - 1).eSigmaGAmr

  const reqData = vPotByR.get(rEq)
  if (!reqData) throw new Error(`Missing potential for R_eq=${rEq}`)
  const egReqF = solveUniformFineLanczos('D4hSigmaG', reqData.v2, 1, 75)
  const euReqF = solveUniformFineLanczos('D4hSigmaU', reqData.v2, 1, 75)
  const eSgReqFine = at(egReqF.vals, 0) + reqData.vNn
  const eSuReqFine = at(euReqF.vals, 0) + reqData.vNn
  const reqVarOk =
    eSgReqFine <= eqPt.eSigmaGAmr + tolVar &&
    eqPt.eSigmaGAmr <= eqPt.eSigmaGCoarse + tolVar &&
    eSuReqFine <= eqPt.eSigmaUAmr + tolVar &&
    eqPt.eSigmaUAmr <= eqPt.eSigmaUCoarse + tolVar

  const unifDofs = N_FINE * N_FINE * N_FINE
  return {
    uniformFineDofs: unifDofs,
    coarseDofs: a1gC.fullDofs,
    amr2lDofs: a1g2.fullDofs,
    amr3lDofs: a1g3.fullDofs,
    amr3lDofCompression: unifDofs / a1g3.fullDofs,
    greens31GaussResidual: g31Res,
    h1sFine,
    h1sAmr3l,
    h1sAmr2l,
    h1sCoarse,
    h2sFine,
    h2sAmr3l,
    h2sAmr2l,
    h2sCoarse,
    h2pFine,
    h2pAmr3l,
    h2pAmr2l,
    h2pCoarse,
    h1sErrCoarse: err1sCoarse,
    h1sErrAmr3l: err1sAmr3l,
    h1sCuspErrorReduction: cuspReduction,
    hFineA1gFullResidual: fineA1g.fullResidual,
    hFineT1uFullResidual: fineT1u.fullResidual,
    maxAmrRayleighLiftErr: maxLiftErr,
    variationalOrderingSatisfied: varOk,
    h2pREq: rEq,
    h2pDEAmr: eOuter - eqPt.eSigmaGAmr,
    h2pInnerBarrierAmr: eInner - eqPt.eSigmaGAmr,
    h2pReqESigmaGFine: eSgReqFine,
    h2pReqESigmaUFine: eSuReqFine,
    h2pReqVariationalSatisfied: reqVarOk,
    h2pCurve: curve,
  }
}

export interface MultiscaleD4WaveletAmrPipelineResult {
  readonly mode: 'full' | 'smoke'
  readonly part1: Part1Result
  readonly part2: Part2Result
  readonly part3: Part3Result
}

export function runMultiscaleD4WaveletAmrPipeline(
  smoke = false,
): MultiscaleD4WaveletAmrPipelineResult {
  const part1 = runPart1AmrGaussPoisson()
  const part2 = runPart2WaveletCompression(smoke)
  const part3 = runPart3VariationalAmrAtoms(smoke)
  return { mode: smoke ? 'smoke' : 'full', part1, part2, part3 }
}
