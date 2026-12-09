// =================================================================================================
// MANY-BODY 3^N TENSOR-PRODUCT TTN & FULL 3D D_4 TWO-ELECTRON ATOMS ENGINE (PURE TS, 0 DEPS)
// =================================================================================================
// Part 1: Genuine many-body 3^N tensor-product Tree Tensor Network (d_pair = d_L * d_R, zero
//         direct-sum d_L + d_R) for the interacting chiral Z_3 clock / Potts-U_* Hamiltonian on
//         H_N = (C^3)^{\otimes N} for N = 4 (81), N = 6 (729), N = 8 (6,561), N = 10 (59,049).
//         Variational canonical TTN tree sweeps with exact Kronecker merges, exact full-3^N
//         matrix-free Lanczos ED ground energy and spectral gap, live energy variance sigma_H^2,
//         rigorous Kato-Temple and Weinstein lower bounds, exact central-cut Schmidt entanglement
//         entropy S_vN (vs chi = 1 product control S_vN = 0), and parameter compression ratios.
// Part 2: Full 3D D_4 two-electron Hartree-Fock (RHF) and Full Configuration Interaction (FCI) for
//         H, He^+, He, H_2^+, and H_2 on the full L^3 periodic 3D D_4 lattice (L = 12 full, L = 8
//         smoke) with ONE unified dimensionless coupling g_coul across all species, eliminating
//         the 1D axial-slice restriction.
//
// Strictly deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess).
// =================================================================================================

export const J_CLOCK = 0.65
export const H_TRANSVERSE = 1.0
export const G_CHIRAL = 0.15
export const G_COUL_3D = 14.0

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) throw new Error(`Out of bounds ${label}: ${idx}`)
  return v
}

function dot(a: Float64Array, b: Float64Array): number {
  let s = 0.0
  const n = a.length
  for (let i = 0; i < n; i++) {
    s += (a[i] as number) * (b[i] as number)
  }
  return s
}

function norm2(a: Float64Array): number {
  return Math.sqrt(dot(a, a))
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
    d[0] = z[0] as number
    z[0] = 1.0
    return { values: d, vectors: z }
  }

  for (let i = n - 1; i >= 1; i--) {
    const l = i - 1
    let h = 0.0
    let scale = 0.0
    if (l > 0) {
      for (let k = 0; k <= l; k++) scale += Math.abs(z[i * n + k] as number)
      if (scale === 0.0) {
        e[i] = z[i * n + l] as number
      } else {
        for (let k = 0; k <= l; k++) {
          const v = (z[i * n + k] as number) / scale
          z[i * n + k] = v
          h += v * v
        }
        const f = z[i * n + l] as number
        const g = f >= 0.0 ? -Math.sqrt(h) : Math.sqrt(h)
        e[i] = scale * g
        h -= f * g
        z[i * n + l] = f - g
        let fAcc = 0.0
        for (let j = 0; j <= l; j++) {
          z[j * n + i] = (z[i * n + j] as number) / h
          let gAcc = 0.0
          for (let k = 0; k <= j; k++) gAcc += (z[j * n + k] as number) * (z[i * n + k] as number)
          for (let k = j + 1; k <= l; k++) {
            gAcc += (z[k * n + j] as number) * (z[i * n + k] as number)
          }
          const ej = gAcc / h
          e[j] = ej
          fAcc += ej * (z[i * n + j] as number)
        }
        const hh = fAcc / (h + h)
        for (let j = 0; j <= l; j++) {
          const fJ = z[i * n + j] as number
          const gJ = (e[j] as number) - hh * fJ
          e[j] = gJ
          for (let k = 0; k <= j; k++) {
            z[j * n + k] = (z[j * n + k] as number) - (fJ * (e[k] as number) + gJ * (z[i * n + k] as number))
          }
        }
      }
    } else {
      e[i] = z[i * n + l] as number
    }
    d[i] = h
  }

  d[0] = 0.0
  e[0] = 0.0
  for (let i = 0; i < n; i++) {
    if ((d[i] as number) !== 0.0) {
      for (let j = 0; j < i; j++) {
        let g = 0.0
        for (let k = 0; k < i; k++) g += (z[i * n + k] as number) * (z[k * n + j] as number)
        for (let k = 0; k < i; k++) {
          z[k * n + j] = (z[k * n + j] as number) - g * (z[k * n + i] as number)
        }
      }
    }
    d[i] = z[i * n + i] as number
    z[i * n + i] = 1.0
    for (let j = 0; j < i; j++) {
      z[j * n + i] = 0.0
      z[i * n + j] = 0.0
    }
  }

  for (let i = 1; i < n; i++) e[i - 1] = e[i] as number
  e[n - 1] = 0.0

  let f = 0.0
  let tst1 = 0.0
  const eps = Math.pow(2.0, -52)

  for (let l = 0; l < n; l++) {
    tst1 = Math.max(tst1, Math.abs(d[l] as number) + Math.abs(e[l] as number))
    let m = l
    while (m < n) {
      if (Math.abs(e[m] as number) <= eps * tst1) break
      m++
    }
    if (m > l) {
      let iter = 0
      while (true) {
        iter++
        if (iter >= 300) throw new Error('QL eigensolver did not converge')
        const g = d[l] as number
        let p = ((d[l + 1] as number) - g) / (2.0 * (e[l] as number))
        let r = Math.hypot(p, 1.0)
        if (p < 0.0) r = -r
        d[l] = (e[l] as number) / (p + r)
        d[l + 1] = (e[l] as number) * (p + r)
        const dl1 = d[l + 1] as number
        const h = g - (d[l] as number)
        for (let i = l + 2; i < n; i++) d[i] = (d[i] as number) - h
        f += h

        p = d[m] as number
        let c = 1.0
        let c2 = c
        let c3 = c
        const el1 = e[l + 1] as number
        let s = 0.0
        let s2 = 0.0
        for (let i = m - 1; i >= l; i--) {
          c3 = c2
          c2 = c
          s2 = s
          const gI = c * (e[i] as number)
          const hI = c * p
          r = Math.hypot(p, e[i] as number)
          e[i + 1] = s * r
          s = (e[i] as number) / r
          c = p / r
          p = c * (d[i] as number) - s * gI
          d[i + 1] = hI + s * (c * gI + s * (d[i] as number))
          for (let k = 0; k < n; k++) {
            const zki1 = z[k * n + (i + 1)] as number
            const zki = z[k * n + i] as number
            z[k * n + (i + 1)] = s * zki + c * zki1
            z[k * n + i] = c * zki - s * zki1
          }
        }
        p = (-s * s2 * c3 * el1 * (e[l] as number)) / dl1
        e[l] = s * p
        d[l] = c * p
        if (Math.abs(e[l] as number) <= eps * tst1) break
      }
    }
    d[l] = (d[l] as number) + f
    e[l] = 0.0
  }

  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => (d[a] as number) - (d[b] as number))
  const dSorted = new Float64Array(n)
  const zSorted = new Float64Array(n * n)
  for (let colNew = 0; colNew < n; colNew++) {
    const colOld = at(order, colNew)
    dSorted[colNew] = d[colOld] as number
    for (let row = 0; row < n; row++) {
      zSorted[row * n + colNew] = z[row * n + colOld] as number
    }
  }
  return { values: dSorted, vectors: zSorted }
}

function thinQr(x: Float64Array, m: number, k: number): { readonly q: Float64Array; readonly r: Float64Array } {
  const q = new Float64Array(m * k)
  const r = new Float64Array(k * k)
  const v = new Float64Array(m)
  for (let j = 0; j < k; j++) {
    for (let i = 0; i < m; i++) v[i] = x[i * k + j] as number
    for (let pass = 0; pass < 2; pass++) {
      for (let p = 0; p < j; p++) {
        let proj = 0.0
        for (let i = 0; i < m; i++) proj += (q[i * k + p] as number) * (v[i] as number)
        r[p * k + j] = pass === 0 ? proj : (r[p * k + j] as number) + proj
        for (let i = 0; i < m; i++) v[i] = (v[i] as number) - proj * (q[i * k + p] as number)
      }
    }
    let nrm = norm2(v)
    if (nrm < 1e-13) {
      r[j * k + j] = 0.0
      let found = false
      for (let cand = 0; cand < m; cand++) {
        v.fill(0.0)
        v[cand] = 1.0
        for (let pass = 0; pass < 2; pass++) {
          for (let p = 0; p < j; p++) {
            let proj = 0.0
            for (let i = 0; i < m; i++) proj += (q[i * k + p] as number) * (v[i] as number)
            for (let i = 0; i < m; i++) v[i] = (v[i] as number) - proj * (q[i * k + p] as number)
          }
        }
        nrm = norm2(v)
        if (nrm > 1e-6) {
          found = true
          break
        }
      }
      if (!found) throw new Error('thinQr could not complete orthonormal basis')
    } else {
      r[j * k + j] = nrm
    }
    const inv = 1.0 / nrm
    for (let i = 0; i < m; i++) q[i * k + j] = (v[i] as number) * inv
  }
  return { q, r }
}

function isometryErrFrobenius(w: Float64Array, m: number, k: number): number {
  let errSq = 0.0
  for (let i = 0; i < k; i++) {
    for (let j = 0; j < k; j++) {
      let s = 0.0
      for (let r = 0; r < m; r++) s += (w[r * k + i] as number) * (w[r * k + j] as number)
      const diff = s - (i === j ? 1.0 : 0.0)
      errSq += diff * diff
    }
  }
  return Math.sqrt(errSq)
}

function lanczosLowest(
  dim: number,
  maxSteps: number,
  nEigs: number,
  v0Init: Float64Array,
  matvec: (inp: Float64Array, out: Float64Array) => void,
): { readonly values: Float64Array; readonly vectors: readonly Float64Array[] } {
  const steps = Math.min(maxSteps, dim)
  const basis: Float64Array[] = []
  const alphas: number[] = []
  const betas: number[] = []

  const q0 = new Float64Array(v0Init)
  const n0 = norm2(q0)
  if (n0 <= 1e-14) throw new Error('Zero Lanczos start vector')
  const inv0 = 1.0 / n0
  for (let i = 0; i < dim; i++) q0[i] = (q0[i] as number) * inv0
  basis.push(q0)

  const w = new Float64Array(dim)
  for (let step = 0; step < steps; step++) {
    const qCur = at(basis, step)
    matvec(qCur, w)
    const alpha = dot(qCur, w)
    alphas.push(alpha)
    if (step > 0) {
      const bPrev = at(betas, step - 1)
      const qPrev = at(basis, step - 1)
      for (let i = 0; i < dim; i++) {
        w[i] = (w[i] as number) - alpha * (qCur[i] as number) - bPrev * (qPrev[i] as number)
      }
    } else {
      for (let i = 0; i < dim; i++) {
        w[i] = (w[i] as number) - alpha * (qCur[i] as number)
      }
    }

    const wBefore = norm2(w)
    for (let b = 0; b < basis.length; b++) {
      const bvec = at(basis, b)
      const c = dot(bvec, w)
      for (let i = 0; i < dim; i++) w[i] = (w[i] as number) - c * (bvec[i] as number)
    }
    if (norm2(w) < 0.7 * wBefore) {
      for (let b = 0; b < basis.length; b++) {
        const bvec = at(basis, b)
        const c = dot(bvec, w)
        for (let i = 0; i < dim; i++) w[i] = (w[i] as number) - c * (bvec[i] as number)
      }
    }

    const beta = norm2(w)
    if (step + 1 < steps) {
      if (beta < 1e-13) {
        let restarted = false
        for (let seed = 0; seed < dim; seed++) {
          const cand = new Float64Array(dim)
          cand[(seed * 7 + step * 13) % dim] = 1.0
          for (let pass = 0; pass < 2; pass++) {
            for (let b = 0; b < basis.length; b++) {
              const bvec = at(basis, b)
              const c = dot(bvec, cand)
              for (let i = 0; i < dim; i++) cand[i] = (cand[i] as number) - c * (bvec[i] as number)
            }
          }
          const cn = norm2(cand)
          if (cn > 1e-8) {
            const inv = 1.0 / cn
            for (let i = 0; i < dim; i++) cand[i] = (cand[i] as number) * inv
            betas.push(0.0)
            basis.push(cand)
            restarted = true
            break
          }
        }
        if (!restarted) break
      } else {
        betas.push(beta)
        const inv = 1.0 / beta
        const qNext = new Float64Array(dim)
        for (let i = 0; i < dim; i++) qNext[i] = (w[i] as number) * inv
        basis.push(qNext)
      }
    }
  }

  const k = basis.length
  const tMat = new Float64Array(k * k)
  for (let i = 0; i < k; i++) {
    tMat[i * k + i] = at(alphas, i)
    if (i + 1 < k) {
      const bi = at(betas, i)
      tMat[i * k + (i + 1)] = bi
      tMat[(i + 1) * k + i] = bi
    }
  }
  const { values: evals, vectors: evecs } = symmetricEigen(tMat, k)
  const take = Math.min(nEigs, k)
  const outVals = new Float64Array(take)
  const outVecs: Float64Array[] = []
  for (let eIdx = 0; eIdx < take; eIdx++) {
    outVals[eIdx] = evals[eIdx] as number
    const vecFull = new Float64Array(dim)
    for (let j = 0; j < k; j++) {
      const coeff = evecs[j * k + eIdx] as number
      const bj = at(basis, j)
      for (let i = 0; i < dim; i++) vecFull[i] = (vecFull[i] as number) + coeff * (bj[i] as number)
    }
    const vn = norm2(vecFull)
    if (vn > 1e-15) {
      const inv = 1.0 / vn
      for (let i = 0; i < dim; i++) vecFull[i] = (vecFull[i] as number) * inv
    }
    outVecs.push(vecFull)
  }
  return { values: outVals, vectors: outVecs }
}

// =================================================================================================
// PART 1: GENUINE MANY-BODY 3^N TENSOR-PRODUCT TREE TENSOR NETWORK (d_pair = d_L * d_R)
// =================================================================================================

function pow3(n: number): number {
  let r = 1
  for (let i = 0; i < n; i++) r *= 3
  return r
}

function buildZ3ClockDiag(nSites: number, jCoup: number, gChiral: number): Float64Array {
  const dim = pow3(nSites)
  const sqrt3 = Math.sqrt(3.0)
  const diag = new Float64Array(dim)
  for (let idx = 0; idx < dim; idx++) {
    let cur = idx
    let prev = cur % 3
    cur = Math.floor(cur / 3)
    let e = 0.0
    for (let s = 1; s < nSites; s++) {
      const next = cur % 3
      cur = Math.floor(cur / 3)
      const diff = (prev + 3 - next) % 3
      if (diff === 0) e += -2.0 * jCoup
      else if (diff === 1) e += jCoup - gChiral * sqrt3
      else e += jCoup + gChiral * sqrt3
      prev = next
    }
    diag[idx] = e
  }
  return diag
}

function applyZ3ClockFull(
  nSites: number,
  hField: number,
  diag: Float64Array,
  v: Float64Array,
  out: Float64Array,
): void {
  const dim = diag.length
  for (let i = 0; i < dim; i++) out[i] = (diag[i] as number) * (v[i] as number)
  let stride = 1
  for (let site = 0; site < nSites; site++) {
    const block = 3 * stride
    for (let base = 0; base < dim; base += block) {
      for (let off = 0; off < stride; off++) {
        const i0 = base + off
        const i1 = i0 + stride
        const i2 = i1 + stride
        const v0 = v[i0] as number
        const v1 = v[i1] as number
        const v2 = v[i2] as number
        out[i0] = (out[i0] as number) - hField * (v1 + v2)
        out[i1] = (out[i1] as number) - hField * (v0 + v2)
        out[i2] = (out[i2] as number) - hField * (v0 + v1)
      }
    }
    stride *= 3
  }
}

interface ExactEdResult {
  readonly e0: number
  readonly e1: number
  readonly gap: number
  readonly res0: number
  readonly res1: number
}

function solveFull3PowNEd(nSites: number, hField: number, diag: Float64Array): ExactEdResult {
  const dim = diag.length
  const v0 = new Float64Array(dim)
  for (let idx = 0; idx < dim; idx++) {
    const x = idx + 1
    v0[idx] = 0.5 + 0.73 * Math.cos(0.73 * x) + 0.67 * Math.sin(1.19 * x)
  }
  const steps = dim <= 81 ? 65 : dim <= 729 ? 70 : dim <= 6561 ? 85 : 102
  const { values: evals, vectors: evecs } = lanczosLowest(dim, steps, 2, v0, (inp, out) => {
    applyZ3ClockFull(nSites, hField, diag, inp, out)
  })
  const hv = new Float64Array(dim)
  const ev0 = at(evecs, 0)
  const ev1 = at(evecs, 1)
  const e0 = evals[0] as number
  const e1 = evals[1] as number
  applyZ3ClockFull(nSites, hField, diag, ev0, hv)
  let r0Sq = 0.0
  for (let i = 0; i < dim; i++) {
    const d = (hv[i] as number) - e0 * (ev0[i] as number)
    r0Sq += d * d
  }
  applyZ3ClockFull(nSites, hField, diag, ev1, hv)
  let r1Sq = 0.0
  for (let i = 0; i < dim; i++) {
    const d = (hv[i] as number) - e1 * (ev1[i] as number)
    r1Sq += d * d
  }
  return { e0, e1, gap: e1 - e0, res0: Math.sqrt(r0Sq), res1: Math.sqrt(r1Sq) }
}

interface Ops {
  readonly dim: number
  readonly h: Float64Array
  readonly cl: Float64Array
  readonly sl: Float64Array
  readonly cr: Float64Array
  readonly sr: Float64Array
}

interface EnvOps {
  readonly dim: number
  readonly h: Float64Array
  readonly hasLeft: boolean
  readonly crLeft: Float64Array
  readonly srLeft: Float64Array
  readonly hasRight: boolean
  readonly clRight: Float64Array
  readonly slRight: Float64Array
}

interface TtnNode {
  readonly isLeaf: boolean
  readonly left: number
  readonly right: number
  readonly dim: number
  readonly dPair: number
  w: Float64Array
  ops: Ops
}

function leafOps(hField: number): Ops {
  const s3h = 0.5 * Math.sqrt(3.0)
  const h = new Float64Array([0, -hField, -hField, -hField, 0, -hField, -hField, -hField, 0])
  const c = new Float64Array([1, 0, 0, 0, -0.5, 0, 0, 0, -0.5])
  const s = new Float64Array([0, 0, 0, 0, s3h, 0, 0, 0, -s3h])
  return { dim: 3, h, cl: new Float64Array(c), sl: new Float64Array(s), cr: c, sr: s }
}

function addKronMat(
  coeff: number,
  a: Float64Array,
  da: number,
  b: Float64Array,
  db: number,
  x: Float64Array,
  out: Float64Array,
  tmp: Float64Array,
): void {
  for (let i = 0; i < da; i++) {
    for (let j = 0; j < db; j++) {
      let s = 0.0
      for (let k = 0; k < da; k++) s += (a[i * da + k] as number) * (x[k * db + j] as number)
      tmp[i * db + j] = s
    }
  }
  for (let i = 0; i < da; i++) {
    for (let j = 0; j < db; j++) {
      let s = 0.0
      for (let k = 0; k < db; k++) s += (tmp[i * db + k] as number) * (b[j * db + k] as number)
      out[i * db + j] = (out[i * db + j] as number) + coeff * s
    }
  }
}

function addLeftMat(
  coeff: number,
  a: Float64Array,
  da: number,
  db: number,
  x: Float64Array,
  out: Float64Array,
): void {
  for (let i = 0; i < da; i++) {
    for (let j = 0; j < db; j++) {
      let s = 0.0
      for (let k = 0; k < da; k++) s += (a[i * da + k] as number) * (x[k * db + j] as number)
      out[i * db + j] = (out[i * db + j] as number) + coeff * s
    }
  }
}

function addRightMat(
  coeff: number,
  b: Float64Array,
  da: number,
  db: number,
  x: Float64Array,
  out: Float64Array,
): void {
  for (let i = 0; i < da; i++) {
    for (let j = 0; j < db; j++) {
      let s = 0.0
      for (let k = 0; k < db; k++) s += (x[i * db + k] as number) * (b[j * db + k] as number)
      out[i * db + j] = (out[i * db + j] as number) + coeff * s
    }
  }
}

function applyPairH(
  l: Ops,
  r: Ops,
  jCoup: number,
  gChiral: number,
  x: Float64Array,
  out: Float64Array,
  tmp: Float64Array,
): void {
  const dl = l.dim
  const dr = r.dim
  out.fill(0.0)
  addLeftMat(1.0, l.h, dl, dr, x, out)
  addRightMat(1.0, r.h, dl, dr, x, out)
  addKronMat(-2.0 * jCoup, l.cr, dl, r.cl, dr, x, out, tmp)
  addKronMat(-2.0 * jCoup, l.sr, dl, r.sl, dr, x, out, tmp)
  if (Math.abs(gChiral) > 0.0) {
    addKronMat(2.0 * gChiral, l.cr, dl, r.sl, dr, x, out, tmp)
    addKronMat(-2.0 * gChiral, l.sr, dl, r.cl, dr, x, out, tmp)
  }
}

function applyNodeEnvH(
  l: Ops,
  r: Ops,
  env: EnvOps,
  jCoup: number,
  gChiral: number,
  x: Float64Array,
  out: Float64Array,
  tmpAbe: Float64Array,
): void {
  const da = l.dim
  const db = r.dim
  const de = env.dim
  const dbe = db * de
  out.fill(0.0)

  for (let a = 0; a < da; a++) {
    const dstOff = a * dbe
    for (let k = 0; k < da; k++) {
      const hAk = l.h[a * da + k] as number
      if (hAk === 0.0) continue
      const srcOff = k * dbe
      for (let be = 0; be < dbe; be++) {
        out[dstOff + be] = (out[dstOff + be] as number) + hAk * (x[srcOff + be] as number)
      }
    }
  }

  for (let a = 0; a < da; a++) {
    const aOff = a * dbe
    for (let b = 0; b < db; b++) {
      const dstOff = aOff + b * de
      for (let k = 0; k < db; k++) {
        const hBk = r.h[b * db + k] as number
        if (hBk === 0.0) continue
        const srcOff = aOff + k * de
        for (let e = 0; e < de; e++) {
          out[dstOff + e] = (out[dstOff + e] as number) + hBk * (x[srcOff + e] as number)
        }
      }
    }
  }

  for (let ab = 0; ab < da * db; ab++) {
    const off = ab * de
    for (let e = 0; e < de; e++) {
      let s = 0.0
      for (let k = 0; k < de; k++) s += (env.h[e * de + k] as number) * (x[off + k] as number)
      out[off + e] = (out[off + e] as number) + s
    }
  }

  const addAb = (coeff: number, oa: Float64Array, ob: Float64Array): void => {
    tmpAbe.fill(0.0)
    for (let a = 0; a < da; a++) {
      const dstA = a * dbe
      for (let ka = 0; ka < da; ka++) {
        const v = oa[a * da + ka] as number
        if (v === 0.0) continue
        const srcKa = ka * dbe
        for (let be = 0; be < dbe; be++) {
          tmpAbe[dstA + be] = (tmpAbe[dstA + be] as number) + v * (x[srcKa + be] as number)
        }
      }
    }
    for (let a = 0; a < da; a++) {
      const aOff = a * dbe
      for (let b = 0; b < db; b++) {
        const dst = aOff + b * de
        for (let kb = 0; kb < db; kb++) {
          const v = coeff * (ob[b * db + kb] as number)
          if (v === 0.0) continue
          const src = aOff + kb * de
          for (let e = 0; e < de; e++) {
            out[dst + e] = (out[dst + e] as number) + v * (tmpAbe[src + e] as number)
          }
        }
      }
    }
  }

  addAb(-2.0 * jCoup, l.cr, r.cl)
  addAb(-2.0 * jCoup, l.sr, r.sl)
  if (Math.abs(gChiral) > 0.0) {
    addAb(2.0 * gChiral, l.cr, r.sl)
    addAb(-2.0 * gChiral, l.sr, r.cl)
  }

  const addEa = (coeff: number, oe: Float64Array, oa: Float64Array): void => {
    tmpAbe.fill(0.0)
    for (let a = 0; a < da; a++) {
      const dstA = a * dbe
      for (let ka = 0; ka < da; ka++) {
        const v = oa[a * da + ka] as number
        if (v === 0.0) continue
        const srcKa = ka * dbe
        for (let be = 0; be < dbe; be++) {
          tmpAbe[dstA + be] = (tmpAbe[dstA + be] as number) + v * (x[srcKa + be] as number)
        }
      }
    }
    for (let ab = 0; ab < da * db; ab++) {
      const off = ab * de
      for (let e = 0; e < de; e++) {
        let s = 0.0
        for (let ke = 0; ke < de; ke++) s += (oe[e * de + ke] as number) * (tmpAbe[off + ke] as number)
        out[off + e] = (out[off + e] as number) + coeff * s
      }
    }
  }

  if (env.hasLeft) {
    addEa(-2.0 * jCoup, env.crLeft, l.cl)
    addEa(-2.0 * jCoup, env.srLeft, l.sl)
    if (Math.abs(gChiral) > 0.0) {
      addEa(2.0 * gChiral, env.crLeft, l.sl)
      addEa(-2.0 * gChiral, env.srLeft, l.cl)
    }
  }

  const addBe = (coeff: number, ob: Float64Array, oe: Float64Array): void => {
    tmpAbe.fill(0.0)
    for (let a = 0; a < da; a++) {
      const aOff = a * dbe
      for (let b = 0; b < db; b++) {
        const dst = aOff + b * de
        for (let kb = 0; kb < db; kb++) {
          const v = ob[b * db + kb] as number
          if (v === 0.0) continue
          const src = aOff + kb * de
          for (let e = 0; e < de; e++) {
            tmpAbe[dst + e] = (tmpAbe[dst + e] as number) + v * (x[src + e] as number)
          }
        }
      }
    }
    for (let ab = 0; ab < da * db; ab++) {
      const off = ab * de
      for (let e = 0; e < de; e++) {
        let s = 0.0
        for (let ke = 0; ke < de; ke++) s += (oe[e * de + ke] as number) * (tmpAbe[off + ke] as number)
        out[off + e] = (out[off + e] as number) + coeff * s
      }
    }
  }

  if (env.hasRight) {
    addBe(-2.0 * jCoup, r.cr, env.clRight)
    addBe(-2.0 * jCoup, r.sr, env.slRight)
    if (Math.abs(gChiral) > 0.0) {
      addBe(2.0 * gChiral, r.cr, env.slRight)
      addBe(-2.0 * gChiral, r.sr, env.clRight)
    }
  }
}

function projectPairOps(
  l: Ops,
  r: Ops,
  w: Float64Array,
  dOut: number,
  jCoup: number,
  gChiral: number,
): Ops {
  const dl = l.dim
  const dr = r.dim
  const dp = dl * dr
  const col = new Float64Array(dp)
  const act = new Float64Array(dp)
  const tmp = new Float64Array(dp)

  const hOut = new Float64Array(dOut * dOut)
  const clOut = new Float64Array(dOut * dOut)
  const slOut = new Float64Array(dOut * dOut)
  const crOut = new Float64Array(dOut * dOut)
  const srOut = new Float64Array(dOut * dOut)

  const writeSym = (dst: Float64Array, c: number): void => {
    for (let rowO = 0; rowO <= c; rowO++) {
      let s = 0.0
      for (let k = 0; k < dp; k++) s += (w[k * dOut + rowO] as number) * (act[k] as number)
      dst[rowO * dOut + c] = s
      dst[c * dOut + rowO] = s
    }
  }

  for (let c = 0; c < dOut; c++) {
    for (let rIdx = 0; rIdx < dp; rIdx++) col[rIdx] = w[rIdx * dOut + c] as number
    applyPairH(l, r, jCoup, gChiral, col, act, tmp)
    writeSym(hOut, c)

    act.fill(0.0)
    addLeftMat(1.0, l.cl, dl, dr, col, act)
    writeSym(clOut, c)

    act.fill(0.0)
    addLeftMat(1.0, l.sl, dl, dr, col, act)
    writeSym(slOut, c)

    act.fill(0.0)
    addRightMat(1.0, r.cr, dl, dr, col, act)
    writeSym(crOut, c)

    act.fill(0.0)
    addRightMat(1.0, r.sr, dl, dr, col, act)
    writeSym(srOut, c)
  }
  return { dim: dOut, h: hOut, cl: clOut, sl: slOut, cr: crOut, sr: srOut }
}

function projectEnvForLeftChild(
  uR: Ops,
  envU: EnvOps,
  q: Float64Array,
  dOut: number,
  jCoup: number,
  gChiral: number,
): EnvOps {
  const db = uR.dim
  const de = envU.dim
  const dp = db * de
  const col = new Float64Array(dp)
  const act = new Float64Array(dp)
  const tmp = new Float64Array(dp)

  const hOut = new Float64Array(dOut * dOut)
  const clROut = new Float64Array(dOut * dOut)
  const slROut = new Float64Array(dOut * dOut)
  const crLOut = envU.hasLeft ? new Float64Array(dOut * dOut) : new Float64Array(0)
  const srLOut = envU.hasLeft ? new Float64Array(dOut * dOut) : new Float64Array(0)

  const writeSym = (dst: Float64Array, c: number): void => {
    for (let rowO = 0; rowO <= c; rowO++) {
      let s = 0.0
      for (let k = 0; k < dp; k++) s += (q[k * dOut + rowO] as number) * (act[k] as number)
      dst[rowO * dOut + c] = s
      dst[c * dOut + rowO] = s
    }
  }

  for (let c = 0; c < dOut; c++) {
    for (let rIdx = 0; rIdx < dp; rIdx++) col[rIdx] = q[rIdx * dOut + c] as number
    act.fill(0.0)
    addLeftMat(1.0, uR.h, db, de, col, act)
    addRightMat(1.0, envU.h, db, de, col, act)
    if (envU.hasRight) {
      addKronMat(-2.0 * jCoup, uR.cr, db, envU.clRight, de, col, act, tmp)
      addKronMat(-2.0 * jCoup, uR.sr, db, envU.slRight, de, col, act, tmp)
      if (Math.abs(gChiral) > 0.0) {
        addKronMat(2.0 * gChiral, uR.cr, db, envU.slRight, de, col, act, tmp)
        addKronMat(-2.0 * gChiral, uR.sr, db, envU.clRight, de, col, act, tmp)
      }
    }
    writeSym(hOut, c)

    act.fill(0.0)
    addLeftMat(1.0, uR.cl, db, de, col, act)
    writeSym(clROut, c)

    act.fill(0.0)
    addLeftMat(1.0, uR.sl, db, de, col, act)
    writeSym(slROut, c)

    if (envU.hasLeft) {
      act.fill(0.0)
      addRightMat(1.0, envU.crLeft, db, de, col, act)
      writeSym(crLOut, c)

      act.fill(0.0)
      addRightMat(1.0, envU.srLeft, db, de, col, act)
      writeSym(srLOut, c)
    }
  }

  return {
    dim: dOut,
    h: hOut,
    hasLeft: envU.hasLeft,
    crLeft: crLOut,
    srLeft: srLOut,
    hasRight: true,
    clRight: clROut,
    slRight: slROut,
  }
}

function projectEnvForRightChild(
  uL: Ops,
  envU: EnvOps,
  q: Float64Array,
  dOut: number,
  jCoup: number,
  gChiral: number,
): EnvOps {
  const da = uL.dim
  const de = envU.dim
  const dp = da * de
  const col = new Float64Array(dp)
  const act = new Float64Array(dp)
  const tmp = new Float64Array(dp)

  const hOut = new Float64Array(dOut * dOut)
  const crLOut = new Float64Array(dOut * dOut)
  const srLOut = new Float64Array(dOut * dOut)
  const clROut = envU.hasRight ? new Float64Array(dOut * dOut) : new Float64Array(0)
  const slROut = envU.hasRight ? new Float64Array(dOut * dOut) : new Float64Array(0)

  const writeSym = (dst: Float64Array, c: number): void => {
    for (let rowO = 0; rowO <= c; rowO++) {
      let s = 0.0
      for (let k = 0; k < dp; k++) s += (q[k * dOut + rowO] as number) * (act[k] as number)
      dst[rowO * dOut + c] = s
      dst[c * dOut + rowO] = s
    }
  }

  for (let c = 0; c < dOut; c++) {
    for (let rIdx = 0; rIdx < dp; rIdx++) col[rIdx] = q[rIdx * dOut + c] as number
    act.fill(0.0)
    addLeftMat(1.0, uL.h, da, de, col, act)
    addRightMat(1.0, envU.h, da, de, col, act)
    if (envU.hasLeft) {
      addKronMat(-2.0 * jCoup, uL.cl, da, envU.crLeft, de, col, act, tmp)
      addKronMat(-2.0 * jCoup, uL.sl, da, envU.srLeft, de, col, act, tmp)
      if (Math.abs(gChiral) > 0.0) {
        addKronMat(2.0 * gChiral, uL.sl, da, envU.crLeft, de, col, act, tmp)
        addKronMat(-2.0 * gChiral, uL.cl, da, envU.srLeft, de, col, act, tmp)
      }
    }
    writeSym(hOut, c)

    act.fill(0.0)
    addLeftMat(1.0, uL.cr, da, de, col, act)
    writeSym(crLOut, c)

    act.fill(0.0)
    addLeftMat(1.0, uL.sr, da, de, col, act)
    writeSym(srLOut, c)

    if (envU.hasRight) {
      act.fill(0.0)
      addRightMat(1.0, envU.clRight, da, de, col, act)
      writeSym(clROut, c)

      act.fill(0.0)
      addRightMat(1.0, envU.slRight, da, de, col, act)
      writeSym(slROut, c)
    }
  }

  return {
    dim: dOut,
    h: hOut,
    hasLeft: true,
    crLeft: crLOut,
    srLeft: srLOut,
    hasRight: envU.hasRight,
    clRight: clROut,
    slRight: slROut,
  }
}

function buildTtnTreeRec(
  lSite: number,
  rSite: number,
  chi: number,
  isRoot: boolean,
  jCoup: number,
  hField: number,
  gChiral: number,
  nodes: TtnNode[],
): number {
  if (rSite - lSite === 1) {
    const id = nodes.length
    nodes.push({
      isLeaf: true,
      left: lSite,
      right: lSite,
      dim: 3,
      dPair: 3,
      w: new Float64Array(0),
      ops: leafOps(hField),
    })
    return id
  }
  const mid = lSite + Math.floor((rSite - lSite) / 2)
  const leftId = buildTtnTreeRec(lSite, mid, chi, false, jCoup, hField, gChiral, nodes)
  const rightId = buildTtnTreeRec(mid, rSite, chi, false, jCoup, hField, gChiral, nodes)
  const lOps = at(nodes, leftId).ops
  const rOps = at(nodes, rightId).ops
  const dl = lOps.dim
  const dr = rOps.dim
  const dPair = dl * dr

  if (isRoot) {
    const id = nodes.length
    nodes.push({
      isLeaf: false,
      left: leftId,
      right: rightId,
      dim: 1,
      dPair,
      w: new Float64Array(0),
      ops: {
        dim: 1,
        h: new Float64Array(1),
        cl: new Float64Array(1),
        sl: new Float64Array(1),
        cr: new Float64Array(1),
        sr: new Float64Array(1),
      },
    })
    return id
  }

  const dOut = Math.min(chi, dPair)
  const w = new Float64Array(dPair * dOut)
  if (dOut === dPair) {
    for (let i = 0; i < dPair; i++) w[i * dOut + i] = 1.0
  } else {
    const hMat = new Float64Array(dPair * dPair)
    const unit = new Float64Array(dPair)
    const act = new Float64Array(dPair)
    const tmp = new Float64Array(dPair)
    for (let col = 0; col < dPair; col++) {
      unit.fill(0.0)
      unit[col] = 1.0
      applyPairH(lOps, rOps, jCoup, gChiral, unit, act, tmp)
      addLeftMat(0.05, lOps.cl, dl, dr, unit, act)
      addRightMat(-0.05, rOps.cr, dl, dr, unit, act)
      for (let row = 0; row < dPair; row++) hMat[row * dPair + col] = act[row] as number
    }
    for (let rI = 0; rI < dPair; rI++) {
      for (let cI = rI + 1; cI < dPair; cI++) {
        const avg = 0.5 * ((hMat[rI * dPair + cI] as number) + (hMat[cI * dPair + rI] as number))
        hMat[rI * dPair + cI] = avg
        hMat[cI * dPair + rI] = avg
      }
    }
    const { vectors: vecs } = symmetricEigen(hMat, dPair)
    for (let rIdx = 0; rIdx < dPair; rIdx++) {
      for (let cIdx = 0; cIdx < dOut; cIdx++) {
        w[rIdx * dOut + cIdx] = vecs[rIdx * dPair + cIdx] as number
      }
    }
  }
  const proj = projectPairOps(lOps, rOps, w, dOut, jCoup, gChiral)
  const id = nodes.length
  nodes.push({ isLeaf: false, left: leftId, right: rightId, dim: dOut, dPair, w, ops: proj })
  return id
}

function sweepInternalNode(
  nodes: TtnNode[],
  u: number,
  envU: EnvOps,
  mUIn: Float64Array,
  jCoup: number,
  gChiral: number,
): { readonly mU: Float64Array; readonly eBest: number } {
  const nodeU = at(nodes, u)
  const leftId = nodeU.left
  const rightId = nodeU.right
  const da = at(nodes, leftId).dim
  const db = at(nodes, rightId).dim
  const de = envU.dim
  const totalDim = da * db * de
  const tmpAbe = new Float64Array(totalDim)

  const seed = new Float64Array(mUIn)
  for (let i = 0; i < totalDim; i++) {
    seed[i] = (seed[i] as number) + 1e-5 * Math.sin((i + 1) * 0.6180339887)
  }
  const steps = Math.min(24, totalDim)
  const initRes = lanczosLowest(totalDim, steps, 1, seed, (inp, out) => {
    applyNodeEnvH(at(nodes, leftId).ops, at(nodes, rightId).ops, envU, jCoup, gChiral, inp, out, tmpAbe)
  })
  let mU = new Float64Array(at(initRes.vectors, 0))
  let eBest = initRes.values[0] as number
  let sweptChild = false

  const leftNode = at(nodes, leftId)
  if (!leftNode.isLeaf && leftNode.dPair > leftNode.dim && db * de >= da) {
    sweptChild = true
    const xMat = new Float64Array(db * de * da)
    for (let a = 0; a < da; a++) {
      for (let b = 0; b < db; b++) {
        for (let e = 0; e < de; e++) {
          xMat[(b * de + e) * da + a] = mU[(a * db + b) * de + e] as number
        }
      }
    }
    const { q: qEnv, r: gMat } = thinQr(xMat, db * de, da)
    const envLeft = projectEnvForLeftChild(at(nodes, rightId).ops, envU, qEnv, da, jCoup, gChiral)
    const dpL = leftNode.dPair
    const wL = leftNode.w
    const mLeft = new Float64Array(dpL * da)
    for (let cd = 0; cd < dpL; cd++) {
      for (let k = 0; k < da; k++) {
        let s = 0.0
        for (let a = 0; a < da; a++) s += (wL[cd * da + a] as number) * (gMat[k * da + a] as number)
        mLeft[cd * da + k] = s
      }
    }
    const { mU: mLeftNew } = sweepInternalNode(nodes, leftId, envLeft, mLeft, jCoup, gChiral)
    const { q: wLNew, r: rGauge } = thinQr(mLeftNew, dpL, da)
    leftNode.ops = projectPairOps(
      at(nodes, leftNode.left).ops,
      at(nodes, leftNode.right).ops,
      wLNew,
      da,
      jCoup,
      gChiral,
    )
    leftNode.w = wLNew
    for (let a = 0; a < da; a++) {
      for (let b = 0; b < db; b++) {
        for (let e = 0; e < de; e++) {
          let s = 0.0
          const be = b * de + e
          for (let k = 0; k < da; k++) s += (qEnv[be * da + k] as number) * (rGauge[a * da + k] as number)
          mU[(a * db + b) * de + e] = s
        }
      }
    }
  }

  const rightNode = at(nodes, rightId)
  if (!rightNode.isLeaf && rightNode.dPair > rightNode.dim && da * de >= db) {
    sweptChild = true
    const xMat = new Float64Array(da * de * db)
    for (let a = 0; a < da; a++) {
      for (let b = 0; b < db; b++) {
        for (let e = 0; e < de; e++) {
          xMat[(a * de + e) * db + b] = mU[(a * db + b) * de + e] as number
        }
      }
    }
    const { q: qEnv, r: gMat } = thinQr(xMat, da * de, db)
    const envRight = projectEnvForRightChild(at(nodes, leftId).ops, envU, qEnv, db, jCoup, gChiral)
    const dpR = rightNode.dPair
    const wR = rightNode.w
    const mRight = new Float64Array(dpR * db)
    for (let cd = 0; cd < dpR; cd++) {
      for (let k = 0; k < db; k++) {
        let s = 0.0
        for (let b = 0; b < db; b++) s += (wR[cd * db + b] as number) * (gMat[k * db + b] as number)
        mRight[cd * db + k] = s
      }
    }
    const { mU: mRightNew } = sweepInternalNode(nodes, rightId, envRight, mRight, jCoup, gChiral)
    const { q: wRNew, r: rGauge } = thinQr(mRightNew, dpR, db)
    rightNode.ops = projectPairOps(
      at(nodes, rightNode.left).ops,
      at(nodes, rightNode.right).ops,
      wRNew,
      db,
      jCoup,
      gChiral,
    )
    rightNode.w = wRNew
    for (let a = 0; a < da; a++) {
      for (let b = 0; b < db; b++) {
        for (let e = 0; e < de; e++) {
          let s = 0.0
          const ae = a * de + e
          for (let k = 0; k < db; k++) s += (qEnv[ae * db + k] as number) * (rGauge[b * db + k] as number)
          mU[(a * db + b) * de + e] = s
        }
      }
    }
  }

  if (sweptChild) {
    const res2 = lanczosLowest(totalDim, steps, 1, mU, (inp, out) => {
      applyNodeEnvH(at(nodes, leftId).ops, at(nodes, rightId).ops, envU, jCoup, gChiral, inp, out, tmpAbe)
    })
    mU = new Float64Array(at(res2.vectors, 0))
    eBest = res2.values[0] as number
  }
  return { mU, eBest }
}

function expandSubtreeBasis(
  nodes: readonly TtnNode[],
  u: number,
): { readonly basis: Float64Array; readonly phys: number; readonly dim: number } {
  const nd = at(nodes, u)
  if (nd.isLeaf) {
    return { basis: new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), phys: 3, dim: 3 }
  }
  const { basis: bl, phys: physL, dim: dl } = expandSubtreeBasis(nodes, nd.left)
  const { basis: br, phys: physR, dim: dr } = expandSubtreeBasis(nodes, nd.right)
  const physTot = physL * physR
  const dOut = nd.dim
  const w = nd.w

  const tmp = new Float64Array(physL * dr * dOut)
  for (let pl = 0; pl < physL; pl++) {
    for (let a = 0; a < dl; a++) {
      const vLa = bl[pl * dl + a] as number
      if (vLa === 0.0) continue
      for (let b = 0; b < dr; b++) {
        const wOff = (a * dr + b) * dOut
        const tOff = (pl * dr + b) * dOut
        for (let k = 0; k < dOut; k++) {
          tmp[tOff + k] = (tmp[tOff + k] as number) + vLa * (w[wOff + k] as number)
        }
      }
    }
  }

  const out = new Float64Array(physTot * dOut)
  for (let pr = 0; pr < physR; pr++) {
    for (let b = 0; b < dr; b++) {
      const vRb = br[pr * dr + b] as number
      if (vRb === 0.0) continue
      for (let pl = 0; pl < physL; pl++) {
        const tOff = (pl * dr + b) * dOut
        const oOff = (pl + pr * physL) * dOut
        for (let k = 0; k < dOut; k++) {
          out[oOff + k] = (out[oOff + k] as number) + vRb * (tmp[tOff + k] as number)
        }
      }
    }
  }
  return { basis: out, phys: physTot, dim: dOut }
}

function contractTtnState(nodes: readonly TtnNode[], root: number, tRoot: Float64Array): Float64Array {
  const rootNode = at(nodes, root)
  const { basis: bl, phys: physL, dim: dl } = expandSubtreeBasis(nodes, rootNode.left)
  const { basis: br, phys: physR, dim: dr } = expandSubtreeBasis(nodes, rootNode.right)
  const m = new Float64Array(physL * dr)
  for (let pl = 0; pl < physL; pl++) {
    for (let a = 0; a < dl; a++) {
      const v = bl[pl * dl + a] as number
      if (v === 0.0) continue
      for (let b = 0; b < dr; b++) {
        m[pl * dr + b] = (m[pl * dr + b] as number) + v * (tRoot[a * dr + b] as number)
      }
    }
  }
  const psi = new Float64Array(physL * physR)
  for (let pr = 0; pr < physR; pr++) {
    for (let b = 0; b < dr; b++) {
      const v = br[pr * dr + b] as number
      if (v === 0.0) continue
      for (let pl = 0; pl < physL; pl++) {
        psi[pl + pr * physL] = (psi[pl + pr * physL] as number) + v * (m[pl * dr + b] as number)
      }
    }
  }
  return psi
}

function schmidtEntropyOfRoot(tRoot: Float64Array, dl: number, dr: number): number {
  const rho = new Float64Array(dl * dl)
  for (let i = 0; i < dl; i++) {
    for (let j = 0; j < dl; j++) {
      let s = 0.0
      for (let k = 0; k < dr; k++) s += (tRoot[i * dr + k] as number) * (tRoot[j * dr + k] as number)
      rho[i * dl + j] = s
    }
  }
  const { values: evals } = symmetricEigen(rho, dl)
  let sumW = 0.0
  for (let i = 0; i < dl; i++) sumW += Math.max(0.0, evals[i] as number)
  let sVn = 0.0
  if (sumW > 0.0) {
    for (let i = 0; i < dl; i++) {
      const p = Math.max(0.0, evals[i] as number) / sumW
      if (p > 1e-15) sVn -= p * Math.log(p)
    }
  }
  return sVn
}

export interface ManyBodyTtnRun {
  readonly nSites: number
  readonly hilbertDim: number
  readonly chi: number
  readonly ttnParams: number
  readonly compressionRatio: number
  readonly e0Exact: number
  readonly e1Exact: number
  readonly gapExact: number
  readonly e0TtnTree: number
  readonly e0TtnFullEval: number
  readonly treeVsFullConsistency: number
  readonly e0Err: number
  readonly variationalBoundHolds: boolean
  readonly energyVariance: number
  readonly energyStd: number
  readonly weinsteinLowerBound: number
  readonly templeLowerBound: number
  readonly templeGapMargin: number
  readonly templeBoundHolds: boolean
  readonly schmidtEntropyCentral: number
  readonly maxIsometryErr: number
  readonly stateNormErr: number
}

export interface ManyBodySizeSuite {
  readonly nSites: number
  readonly hilbertDim: number
  readonly e0Exact: number
  readonly e1Exact: number
  readonly gapExact: number
  readonly edRes0: number
  readonly edRes1: number
  readonly productChi1Control: ManyBodyTtnRun
  readonly runs: readonly ManyBodyTtnRun[]
  readonly monotonicConvergence: boolean
  readonly allVariationalBoundsHold: boolean
  readonly allTempleBoundsHold: boolean
}

export interface Part1ManyBodyTtnResult {
  readonly hilbertSpaceStructure: string
  readonly manyBody3PowNTensorProduct: boolean
  readonly jClock: number
  readonly hTransverse: number
  readonly gChiral: number
  readonly suites: readonly ManyBodySizeSuite[]
  readonly maxIsometryErrAll: number
  readonly maxTreeVsFullConsistency: number
  readonly n10Chi18Err: number
  readonly n10Chi18TempleWidth: number
  readonly n10Chi18SchmidtEntropy: number
  readonly n10Chi1SchmidtEntropy: number
  readonly n10Chi12CompressionRatio: number
  readonly allSuitesVerified: boolean
}

export interface Part1MutantOptions {
  readonly scaleIsometryNonUnit?: boolean
  readonly admixExcitedRootState?: boolean
  readonly clampChiTo1?: boolean
  readonly flipTransverseFieldSign?: boolean
  readonly zeroChiralCoupling?: boolean
  readonly sizesOverride?: readonly number[]
}

export function runManyBodyTtnSingle(
  nSites: number,
  chiIn: number,
  ed: ExactEdResult,
  diag: Float64Array,
  nSweeps: number,
  jCoup: number,
  hField: number,
  gChiral: number,
  opts: Part1MutantOptions = {},
): ManyBodyTtnRun {
  const chi = opts.clampChiTo1 === true ? 1 : chiIn
  const dim = diag.length
  const nodes: TtnNode[] = []
  const root = buildTtnTreeRec(0, nSites, chi, true, jCoup, hField, gChiral, nodes)
  const rootNode = at(nodes, root)
  const leftId = rootNode.left
  const rightId = rootNode.right
  const dl = at(nodes, leftId).dim
  const dr = at(nodes, rightId).dim
  const dRoot = dl * dr

  let tRoot = new Float64Array(dRoot)
  for (let i = 0; i < dRoot; i++) tRoot[i] = 1.0 + 0.13 * Math.cos((i + 1) * 0.71)

  const solveRoot = (init: Float64Array): { readonly e: number; readonly vec: Float64Array } => {
    const lOps = at(nodes, leftId).ops
    const rOps = at(nodes, rightId).ops
    const tmp = new Float64Array(dRoot)
    const steps = Math.min(32, dRoot)
    const res = lanczosLowest(dRoot, steps, 1, init, (inp, out) => {
      applyPairH(lOps, rOps, jCoup, gChiral, inp, out, tmp)
    })
    return { e: res.values[0] as number, vec: new Float64Array(at(res.vectors, 0)) }
  }

  let { e: eTree, vec: vec0 } = solveRoot(tRoot)
  tRoot = vec0

  for (let sw = 0; sw < nSweeps; sw++) {
    const lNode = at(nodes, leftId)
    if (!lNode.isLeaf && lNode.dPair > lNode.dim) {
      const rOps = at(nodes, rightId).ops
      const envLeft: EnvOps = {
        dim: dr,
        h: new Float64Array(rOps.h),
        hasLeft: false,
        crLeft: new Float64Array(0),
        srLeft: new Float64Array(0),
        hasRight: true,
        clRight: new Float64Array(rOps.cl),
        slRight: new Float64Array(rOps.sl),
      }
      const dpL = lNode.dPair
      const mLeft = new Float64Array(dpL * dr)
      for (let rIdx = 0; rIdx < dpL; rIdx++) {
        for (let b = 0; b < dr; b++) {
          let s = 0.0
          for (let a = 0; a < dl; a++) s += (lNode.w[rIdx * dl + a] as number) * (tRoot[a * dr + b] as number)
          mLeft[rIdx * dr + b] = s
        }
      }
      const { mU: mLeftNew } = sweepInternalNode(nodes, leftId, envLeft, mLeft, jCoup, gChiral)
      const { q: wLNew, r: rMat } = thinQr(mLeftNew, dpL, dl)
      lNode.ops = projectPairOps(
        at(nodes, lNode.left).ops,
        at(nodes, lNode.right).ops,
        wLNew,
        dl,
        jCoup,
        gChiral,
      )
      lNode.w = wLNew
      tRoot = rMat
    }

    const rNode = at(nodes, rightId)
    if (!rNode.isLeaf && rNode.dPair > rNode.dim) {
      const lOps = at(nodes, leftId).ops
      const envRight: EnvOps = {
        dim: dl,
        h: new Float64Array(lOps.h),
        hasLeft: true,
        crLeft: new Float64Array(lOps.cr),
        srLeft: new Float64Array(lOps.sr),
        hasRight: false,
        clRight: new Float64Array(0),
        slRight: new Float64Array(0),
      }
      const dpR = rNode.dPair
      const mRight = new Float64Array(dpR * dl)
      for (let rIdx = 0; rIdx < dpR; rIdx++) {
        for (let a = 0; a < dl; a++) {
          let s = 0.0
          for (let b = 0; b < dr; b++) s += (rNode.w[rIdx * dr + b] as number) * (tRoot[a * dr + b] as number)
          mRight[rIdx * dl + a] = s
        }
      }
      const { mU: mRightNew } = sweepInternalNode(nodes, rightId, envRight, mRight, jCoup, gChiral)
      const { q: wRNew, r: rMat } = thinQr(mRightNew, dpR, dr)
      rNode.ops = projectPairOps(
        at(nodes, rNode.left).ops,
        at(nodes, rNode.right).ops,
        wRNew,
        dr,
        jCoup,
        gChiral,
      )
      rNode.w = wRNew
      const nextRoot = new Float64Array(dl * dr)
      for (let a = 0; a < dl; a++) {
        for (let b = 0; b < dr; b++) nextRoot[a * dr + b] = rMat[b * dl + a] as number
      }
      tRoot = nextRoot
    }

    const rt = solveRoot(tRoot)
    eTree = rt.e
    tRoot = rt.vec
  }

  if (opts.admixExcitedRootState === true && dRoot >= 2) {
    // Physical unitary rotation of converged TTN root tensor into an orthogonal excited subspace
    const uOrth = new Float64Array(dRoot)
    for (let i = 0; i < dRoot; i++) uOrth[i] = Math.sin((i + 1) * 1.37) + 0.5 * Math.cos((i + 1) * 2.11)
    const proj = dot(tRoot, uOrth)
    for (let i = 0; i < dRoot; i++) uOrth[i] = (uOrth[i] as number) - proj * (tRoot[i] as number)
    const uNrm = norm2(uOrth)
    if (uNrm > 1e-12) {
      const invU = 1.0 / uNrm
      const theta = 0.45
      const ct = Math.cos(theta)
      const st = Math.sin(theta)
      for (let i = 0; i < dRoot; i++) {
        tRoot[i] = ct * (tRoot[i] as number) + st * ((uOrth[i] as number) * invU)
      }
      const lOps = at(nodes, leftId).ops
      const rOps = at(nodes, rightId).ops
      const hRootOut = new Float64Array(dRoot)
      const tmpRoot = new Float64Array(dRoot)
      applyPairH(lOps, rOps, jCoup, gChiral, tRoot, hRootOut, tmpRoot)
      eTree = dot(tRoot, hRootOut)
    }
  }

  if (opts.scaleIsometryNonUnit === true) {
    for (let idx = 0; idx < nodes.length; idx++) {
      const nd = at(nodes, idx)
      if (!nd.isLeaf && idx !== root) {
        for (let i = 0; i < nd.w.length; i++) nd.w[i] = (nd.w[i] as number) * 1.05
      }
    }
  }

  let maxIso = 0.0
  let ttnParams = dRoot
  for (let idx = 0; idx < nodes.length; idx++) {
    const nd = at(nodes, idx)
    if (!nd.isLeaf && idx !== root) {
      ttnParams += nd.dPair * nd.dim
      const err = isometryErrFrobenius(nd.w, nd.dPair, nd.dim)
      if (err > maxIso) maxIso = err
    }
  }

  const psi = contractTtnState(nodes, root, tRoot)
  const psiNorm = norm2(psi)
  const stateNormErr = Math.abs(psiNorm - 1.0)

  const hPsi = new Float64Array(dim)
  applyZ3ClockFull(nSites, hField, diag, psi, hPsi)
  const e0FullEval = dot(psi, hPsi) / (psiNorm * psiNorm)
  const treeVsFullConsistency = Math.abs(eTree - e0FullEval)

  let varSq = 0.0
  for (let i = 0; i < dim; i++) {
    const rI = (hPsi[i] as number) - e0FullEval * (psi[i] as number)
    varSq += rI * rI
  }
  const energyVariance = varSq / (psiNorm * psiNorm)
  const energyStd = Math.sqrt(energyVariance)

  const e1Lower = ed.e1 - (ed.res1 + 1e-11)
  const templeGapMargin = e1Lower - e0FullEval
  const weinsteinLowerBound = e0FullEval - energyStd
  const templeLowerBound =
    templeGapMargin > 1e-12 ? e0FullEval - energyVariance / templeGapMargin : weinsteinLowerBound

  const e0Diff = e0FullEval - ed.e0
  const variationalBoundHolds = e0Diff >= -1e-11
  const templeBoundHolds =
    templeGapMargin > 1e-12 && templeLowerBound <= ed.e0 + 1e-11 && ed.e0 <= e0FullEval + 1e-11
  const sVn = schmidtEntropyOfRoot(tRoot, dl, dr)

  return {
    nSites,
    hilbertDim: dim,
    chi,
    ttnParams,
    compressionRatio: dim / ttnParams,
    e0Exact: ed.e0,
    e1Exact: ed.e1,
    gapExact: ed.gap,
    e0TtnTree: eTree,
    e0TtnFullEval: e0FullEval,
    treeVsFullConsistency,
    e0Err: Math.abs(e0Diff),
    variationalBoundHolds,
    energyVariance,
    energyStd,
    weinsteinLowerBound,
    templeLowerBound,
    templeGapMargin,
    templeBoundHolds,
    schmidtEntropyCentral: sVn,
    maxIsometryErr: maxIso,
    stateNormErr,
  }
}

export function runPart1ManyBodyTtn(
  smoke: boolean,
  opts: Part1MutantOptions = {},
): Part1ManyBodyTtnResult {
  const hField = opts.flipTransverseFieldSign === true ? -H_TRANSVERSE : H_TRANSVERSE
  const gChiral = opts.zeroChiralCoupling === true ? 0.0 : G_CHIRAL

  const fullConfigs: readonly { readonly n: number; readonly chis: readonly number[]; readonly sweeps: number }[] =
    smoke
      ? [
          { n: 4, chis: [3, 6, 9], sweeps: 2 },
          { n: 6, chis: [3, 6, 9, 12], sweeps: 2 },
          { n: 8, chis: [3, 6, 9, 12], sweeps: 2 },
          { n: 10, chis: [3, 6, 9, 12], sweeps: 2 },
        ]
      : [
          { n: 4, chis: [3, 6, 9], sweeps: 3 },
          { n: 6, chis: [3, 6, 9, 12, 18], sweeps: 3 },
          { n: 8, chis: [3, 6, 9, 12, 18], sweeps: 3 },
          { n: 10, chis: [3, 6, 9, 12, 18], sweeps: 3 },
        ]

  const configs =
    opts.sizesOverride !== undefined
      ? fullConfigs.filter((c) => opts.sizesOverride?.includes(c.n) === true)
      : fullConfigs

  const suites: ManyBodySizeSuite[] = []
  let maxIsoAll = 0.0
  let maxConsAll = 0.0
  let allOk = true

  for (const cfg of configs) {
    const diag = buildZ3ClockDiag(cfg.n, J_CLOCK, gChiral)
    const ed = solveFull3PowNEd(cfg.n, hField, diag)
    const prod = runManyBodyTtnSingle(cfg.n, 1, ed, diag, 2, J_CLOCK, hField, gChiral, opts)
    maxIsoAll = Math.max(maxIsoAll, prod.maxIsometryErr)
    maxConsAll = Math.max(maxConsAll, prod.treeVsFullConsistency)

    const runs: ManyBodyTtnRun[] = []
    for (const chi of cfg.chis) {
      const r = runManyBodyTtnSingle(cfg.n, chi, ed, diag, cfg.sweeps, J_CLOCK, hField, gChiral, opts)
      maxIsoAll = Math.max(maxIsoAll, r.maxIsometryErr)
      maxConsAll = Math.max(maxConsAll, r.treeVsFullConsistency)
      runs.push(r)
    }

    let mono = true
    for (let i = 1; i < runs.length; i++) {
      if (at(runs, i).e0TtnFullEval > at(runs, i - 1).e0TtnFullEval + 1e-11) mono = false
    }
    const allVar = prod.variationalBoundHolds && runs.every((r) => r.variationalBoundHolds)
    const allTmp = runs.every((r) => r.templeBoundHolds)
    if (!mono || !allVar || !allTmp) allOk = false

    suites.push({
      nSites: cfg.n,
      hilbertDim: pow3(cfg.n),
      e0Exact: ed.e0,
      e1Exact: ed.e1,
      gapExact: ed.gap,
      edRes0: ed.res0,
      edRes1: ed.res1,
      productChi1Control: prod,
      runs,
      monotonicConvergence: mono,
      allVariationalBoundsHold: allVar,
      allTempleBoundsHold: allTmp,
    })
  }

  const lastSuite = at(suites, suites.length - 1)
  const bestRun = at(lastSuite.runs, lastSuite.runs.length - 1)
  const chi12Run = lastSuite.runs.find((r) => r.chi === 12) ?? bestRun

  return {
    hilbertSpaceStructure: 'many_body_tensor_product_3_pow_n_binary_tree_d_pair_eq_d_l_times_d_r',
    manyBody3PowNTensorProduct: true,
    jClock: J_CLOCK,
    hTransverse: hField,
    gChiral,
    suites,
    maxIsometryErrAll: maxIsoAll,
    maxTreeVsFullConsistency: maxConsAll,
    n10Chi18Err: bestRun.e0Err,
    n10Chi18TempleWidth: bestRun.e0TtnFullEval - bestRun.templeLowerBound,
    n10Chi18SchmidtEntropy: bestRun.schmidtEntropyCentral,
    n10Chi1SchmidtEntropy: lastSuite.productChi1Control.schmidtEntropyCentral,
    n10Chi12CompressionRatio: chi12Run.compressionRatio,
    allSuitesVerified: allOk,
  }
}

// =================================================================================================
// PART 2: FULL 3D D_4 TWO-ELECTRON HARTREE-FOCK & FULL CI (H, He^+, He, H_2^+, H_2)
// =================================================================================================

type StencilKind = 'd4' | 'z3'

interface Neighbor {
  readonly dx: number
  readonly dy: number
  readonly dz: number
  readonly w: number
}

function laplacianSymbol(kind: StencilKind, kx: number, ky: number, kz: number): number {
  const cx = Math.cos(kx)
  const cy = Math.cos(ky)
  const cz = Math.cos(kz)
  if (kind === 'z3') return 2.0 * (3.0 - cx - cy - cz)
  const axial = (2.0 / 3.0) * (3.0 - cx - cy - cz)
  const diag = (1.0 / 3.0) * (6.0 - 2.0 * (cx * cy + cy * cz + cz * cx))
  return axial + diag
}

function stencilNeighbors(kind: StencilKind): readonly Neighbor[] {
  const nbrs: Neighbor[] = []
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

interface LatticeCoulombKernel {
  readonly l: number
  readonly vReal: Float64Array
  readonly vHat: Float64Array
  readonly gaussResidual: number
  readonly potRelAnisotropyR3: number
}

function build3dGaussCoulombKernel(
  l: number,
  kind: StencilKind,
  corruptPoisson = false,
): LatticeCoulombKernel {
  const n3 = l * l * l
  const invN3 = 1.0 / n3
  const twoPiL = (2.0 * Math.PI) / l

  const cosTab = new Float64Array(l * l)
  for (let a = 0; a < l; a++) {
    for (let b = 0; b < l; b++) cosTab[a * l + b] = Math.cos(twoPiL * a * b)
  }

  const gHat = new Float64Array(n3)
  for (let kx = 0; kx < l; kx++) {
    const px = twoPiL * kx
    for (let ky = 0; ky < l; ky++) {
      const py = twoPiL * ky
      for (let kz = 0; kz < l; kz++) {
        if (kx === 0 && ky === 0 && kz === 0) continue
        const pz = twoPiL * kz
        gHat[(kx * l + ky) * l + kz] = invN3 / laplacianSymbol(kind, px, py, pz)
      }
    }
  }

  const t1 = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let ky = 0; ky < l; ky++) {
      for (let kz = 0; kz < l; kz++) {
        let s = 0.0
        for (let kx = 0; kx < l; kx++) {
          s += (gHat[(kx * l + ky) * l + kz] as number) * (cosTab[x * l + kx] as number)
        }
        t1[(x * l + ky) * l + kz] = s
      }
    }
  }
  const t2 = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let kz = 0; kz < l; kz++) {
        let s = 0.0
        for (let ky = 0; ky < l; ky++) {
          s += (t1[(x * l + ky) * l + kz] as number) * (cosTab[y * l + ky] as number)
        }
        t2[(x * l + y) * l + kz] = s
      }
    }
  }
  const gReal = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        let s = 0.0
        for (let kz = 0; kz < l; kz++) {
          s += (t2[(x * l + y) * l + kz] as number) * (cosTab[z * l + kz] as number)
        }
        gReal[(x * l + y) * l + z] = s
      }
    }
  }

  const half = Math.floor(l / 2)
  const gFar = gReal[(half * l + half) * l + half] as number
  const vReal = new Float64Array(n3)
  for (let i = 0; i < n3; i++) vReal[i] = (gReal[i] as number) - gFar
  if (corruptPoisson) vReal[0] = (vReal[0] as number) + 0.05

  const vHat = new Float64Array(n3)
  vHat[0] = -n3 * gFar
  for (let kx = 0; kx < l; kx++) {
    const px = twoPiL * kx
    for (let ky = 0; ky < l; ky++) {
      const py = twoPiL * ky
      for (let kz = 0; kz < l; kz++) {
        if (kx === 0 && ky === 0 && kz === 0) continue
        const pz = twoPiL * kz
        vHat[(kx * l + ky) * l + kz] = 1.0 / laplacianSymbol(kind, px, py, pz)
      }
    }
  }

  const nbrs = stencilNeighbors(kind)
  let wSum = 0.0
  for (const nb of nbrs) wSum += nb.w
  let maxRes = 0.0
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        const idx = (x * l + y) * l + z
        let lap = wSum * (vReal[idx] as number)
        for (const nb of nbrs) {
          const nx = modPos(x + nb.dx, l)
          const ny = modPos(y + nb.dy, l)
          const nz = modPos(z + nb.dz, l)
          lap -= nb.w * (vReal[(nx * l + ny) * l + nz] as number)
        }
        const rhs = x === 0 && y === 0 && z === 0 ? 1.0 - invN3 : -invN3
        const err = Math.abs(lap - rhs)
        if (err > maxRes) maxRes = err
      }
    }
  }

  let potAniso = 0.0
  if (l >= 8) {
    const va = vReal[3 * l * l] as number
    const vb = vReal[(2 * l + 2) * l + 1] as number
    potAniso = Math.abs(va - vb) / Math.max(0.5 * (va + vb), 1e-12)
  }

  return { l, vReal, vHat, gaussResidual: maxRes, potRelAnisotropyR3: potAniso }
}

function apply3dOneBody(
  l: number,
  kind: StencilKind,
  vExt: Float64Array,
  psi: Float64Array,
  out: Float64Array,
): void {
  const ll = l * l
  if (kind === 'z3') {
    for (let x = 0; x < l; x++) {
      const xm = (x === 0 ? l - 1 : x - 1) * ll
      const x0 = x * ll
      const xp = (x + 1 === l ? 0 : x + 1) * ll
      for (let y = 0; y < l; y++) {
        const ym = (y === 0 ? l - 1 : y - 1) * l
        const y0 = y * l
        const yp = (y + 1 === l ? 0 : y + 1) * l
        const base = x0 + y0
        for (let z = 0; z < l; z++) {
          const zm = z === 0 ? l - 1 : z - 1
          const zp = z + 1 === l ? 0 : z + 1
          const idx = base + z
          const sum6 =
            (psi[xm + y0 + z] as number) +
            (psi[xp + y0 + z] as number) +
            (psi[x0 + ym + z] as number) +
            (psi[x0 + yp + z] as number) +
            (psi[base + zm] as number) +
            (psi[base + zp] as number)
          out[idx] = (3.0 + (vExt[idx] as number)) * (psi[idx] as number) - 0.5 * sum6
        }
      }
    }
  } else {
    const inv6 = 1.0 / 6.0
    const inv12 = 1.0 / 12.0
    for (let x = 0; x < l; x++) {
      const xm = (x === 0 ? l - 1 : x - 1) * ll
      const x0 = x * ll
      const xp = (x + 1 === l ? 0 : x + 1) * ll
      for (let y = 0; y < l; y++) {
        const ym = (y === 0 ? l - 1 : y - 1) * l
        const y0 = y * l
        const yp = (y + 1 === l ? 0 : y + 1) * l
        const base = x0 + y0
        for (let z = 0; z < l; z++) {
          const zm = z === 0 ? l - 1 : z - 1
          const zp = z + 1 === l ? 0 : z + 1
          const idx = base + z
          const sumAxial =
            (psi[xm + y0 + z] as number) +
            (psi[xp + y0 + z] as number) +
            (psi[x0 + ym + z] as number) +
            (psi[x0 + yp + z] as number) +
            (psi[base + zm] as number) +
            (psi[base + zp] as number)
          const sumDiag =
            (psi[xm + ym + z] as number) +
            (psi[xm + yp + z] as number) +
            (psi[xp + ym + z] as number) +
            (psi[xp + yp + z] as number) +
            (psi[xm + y0 + zm] as number) +
            (psi[xm + y0 + zp] as number) +
            (psi[xp + y0 + zm] as number) +
            (psi[xp + y0 + zp] as number) +
            (psi[x0 + ym + zm] as number) +
            (psi[x0 + ym + zp] as number) +
            (psi[x0 + yp + zm] as number) +
            (psi[x0 + yp + zp] as number)
          out[idx] =
            (2.0 + (vExt[idx] as number)) * (psi[idx] as number) - inv6 * sumAxial - inv12 * sumDiag
        }
      }
    }
  }
}

interface Nucleus {
  readonly x: number
  readonly y: number
  readonly z: number
  readonly charge: number
}

interface BlockLanczosWorkspace {
  readonly n3: number
  readonly maxK: number
  readonly blockSize: number
  readonly basisPool: readonly Float64Array[]
  readonly hBasisPool: readonly Float64Array[]
  readonly rVecPool: readonly Float64Array[]
  readonly rHVecPool: readonly Float64Array[]
  readonly nextPool: readonly Float64Array[]
  readonly hProjPool: Float64Array
}

let cachedBlockLanczosWs: BlockLanczosWorkspace | null = null

function getBlockLanczosWorkspace(n3: number, maxK: number, blockSize: number): BlockLanczosWorkspace {
  if (
    cachedBlockLanczosWs !== null &&
    cachedBlockLanczosWs.n3 === n3 &&
    cachedBlockLanczosWs.maxK >= maxK &&
    cachedBlockLanczosWs.blockSize >= blockSize
  ) {
    return cachedBlockLanczosWs
  }
  const ws: BlockLanczosWorkspace = {
    n3,
    maxK,
    blockSize,
    basisPool: Array.from({ length: maxK }, () => new Float64Array(n3)),
    hBasisPool: Array.from({ length: maxK }, () => new Float64Array(n3)),
    rVecPool: Array.from({ length: blockSize }, () => new Float64Array(n3)),
    rHVecPool: Array.from({ length: blockSize }, () => new Float64Array(n3)),
    nextPool: Array.from({ length: blockSize }, () => new Float64Array(n3)),
    hProjPool: new Float64Array(maxK * maxK),
  }
  cachedBlockLanczosWs = ws
  return ws
}

function solve3dOneBodyBlockLanczos(
  l: number,
  kind: StencilKind,
  vExt: Float64Array,
  mOrb: number,
  nuclei: readonly Nucleus[],
): {
  readonly evals: Float64Array
  readonly orbs: readonly Float64Array[]
  readonly maxCoreRes: number
  readonly maxAllRes: number
} {
  const n3 = l * l * l
  const blockSize = Math.min(mOrb + 2, n3)
  const maxK = Math.min(n3, Math.max(56, blockSize * 6))

  const seeds: Float64Array[] = Array.from({ length: blockSize }, () => new Float64Array(n3))
  const lf = l
  const wrapD = (a: number, b: number): number => {
    let d = a - b
    if (d > 0.5 * lf) d -= lf
    else if (d < -0.5 * lf) d += lf
    return d
  }

  const n0 = at(nuclei, 0)
  const n1 = nuclei.length > 1 ? at(nuclei, 1) : null
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        const idx = (x * l + y) * l + z
        const dx0 = wrapD(x, n0.x)
        const dy0 = wrapD(y, n0.y)
        const dz0 = wrapD(z, n0.z)
        const r20 = dx0 * dx0 + dy0 * dy0 + dz0 * dz0
        const g10 = Math.exp(-0.85 * r20)
        const g20 = Math.exp(-0.28 * r20)

        let vals: readonly number[]
        if (n1 === null) {
          vals = [
            g10,
            (1.0 - 0.38 * r20) * g20,
            dx0 * g20,
            dy0 * g20,
            dz0 * g20,
            (1.0 - 0.18 * r20) * Math.exp(-0.12 * r20),
            dx0 * dy0 * g20,
            dx0 * dz0 * g20,
            dy0 * dz0 * g20,
            (dx0 * dx0 - dy0 * dy0) * g20,
          ]
        } else {
          const dx1 = wrapD(x, n1.x)
          const dy1 = wrapD(y, n1.y)
          const dz1 = wrapD(z, n1.z)
          const r21 = dx1 * dx1 + dy1 * dy1 + dz1 * dz1
          const g11 = Math.exp(-0.85 * r21)
          const g21 = Math.exp(-0.28 * r21)
          const s20 = (1.0 - 0.38 * r20) * g20
          const s21 = (1.0 - 0.38 * r21) * g21
          vals = [
            g10 + g11,
            g10 - g11,
            s20 + s21,
            s20 - s21,
            dy0 * g20 + dy1 * g21,
            dz0 * g20 + dz1 * g21,
            dx0 * g20 - dx1 * g21,
            dx0 * g20 + dx1 * g21,
            dy0 * g20 - dy1 * g21,
            dz0 * g20 - dz1 * g21,
          ]
        }
        for (let b = 0; b < blockSize; b++) {
          const base = at(vals, b % vals.length)
          const asym = 1e-4 * Math.sin((idx + 1) * (b + 3) * 0.37)
          at(seeds, b)[idx] = base + asym
        }
      }
    }
  }

  const orthonormalizeBlock = (vecs: Float64Array[], prev: readonly Float64Array[]): Float64Array[] => {
    const kept: Float64Array[] = []
    for (const v of vecs) {
      const nBefore = norm2(v)
      for (let p = 0; p < prev.length; p++) {
        const pv = at(prev, p)
        const c = dot(pv, v)
        for (let i = 0; i < n3; i++) v[i] = (v[i] as number) - c * (pv[i] as number)
      }
      for (let p = 0; p < kept.length; p++) {
        const pv = at(kept, p)
        const c = dot(pv, v)
        for (let i = 0; i < n3; i++) v[i] = (v[i] as number) - c * (pv[i] as number)
      }
      if (norm2(v) < 0.7 * nBefore) {
        for (let p = 0; p < prev.length; p++) {
          const pv = at(prev, p)
          const c = dot(pv, v)
          for (let i = 0; i < n3; i++) v[i] = (v[i] as number) - c * (pv[i] as number)
        }
        for (let p = 0; p < kept.length; p++) {
          const pv = at(kept, p)
          const c = dot(pv, v)
          for (let i = 0; i < n3; i++) v[i] = (v[i] as number) - c * (pv[i] as number)
        }
      }
      const nrm = norm2(v)
      if (nrm > 1e-12) {
        const inv = 1.0 / nrm
        for (let i = 0; i < n3; i++) v[i] = (v[i] as number) * inv
        kept.push(v)
      }
    }
    return kept
  }

  let curBlock = orthonormalizeBlock(seeds, [])
  const ws = getBlockLanczosWorkspace(n3, maxK, blockSize)
  const { basisPool, hBasisPool, rVecPool, rHVecPool, nextPool, hProjPool } = ws

  const evalsOut = new Float64Array(mOrb)
  const evecsOut: Float64Array[] = Array.from({ length: mOrb }, () => new Float64Array(n3))
  let maxCoreRes = 1.0
  let maxAllRes = 1.0

  // Initial orthonormal block lives in rVecPool[0..curCount]
  let curCount = 0
  for (let b = 0; b < curBlock.length; b++) {
    at(rVecPool, b).set(at(curBlock, b))
    curCount++
  }
  let nLocked = 0

  for (let cycle = 0; cycle < 18; cycle++) {
    const activeCount = Math.max(1, curCount - nLocked)
    const nBlocks = Math.max(6, Math.min(18, Math.floor(Math.max(0, maxK - nLocked) / activeCount)))
    let k = 0
    for (let i = 0; i < nLocked; i++) {
      at(basisPool, k).set(at(rVecPool, i))
      at(hBasisPool, k).set(at(rHVecPool, i))
      k++
    }
    let blockStart = k
    for (let i = nLocked; i < curCount; i++) {
      at(basisPool, k).set(at(rVecPool, i))
      k++
    }
    for (let step = 0; step < nBlocks; step++) {
      const blockEnd = k
      let nextCount = 0
      for (let idxB = blockStart; idxB < blockEnd; idxB++) {
        const hv = at(hBasisPool, idxB)
        apply3dOneBody(l, kind, vExt, at(basisPool, idxB), hv)
        if (step + 1 < nBlocks) {
          at(nextPool, nextCount).set(hv)
          nextCount++
        }
      }
      if (step + 1 < nBlocks) {
        let keptCount = 0
        for (let nb = 0; nb < nextCount; nb++) {
          const v = at(nextPool, nb)
          const nBefore = norm2(v)
          for (let p = 0; p < k; p++) {
            const pv = at(basisPool, p)
            const c = dot(pv, v)
            for (let i = 0; i < n3; i++) v[i] = (v[i] as number) - c * (pv[i] as number)
          }
          for (let p = 0; p < keptCount; p++) {
            const pv = at(basisPool, k + p)
            const c = dot(pv, v)
            for (let i = 0; i < n3; i++) v[i] = (v[i] as number) - c * (pv[i] as number)
          }
          if (norm2(v) < 0.7 * nBefore) {
            for (let p = 0; p < k; p++) {
              const pv = at(basisPool, p)
              const c = dot(pv, v)
              for (let i = 0; i < n3; i++) v[i] = (v[i] as number) - c * (pv[i] as number)
            }
            for (let p = 0; p < keptCount; p++) {
              const pv = at(basisPool, k + p)
              const c = dot(pv, v)
              for (let i = 0; i < n3; i++) v[i] = (v[i] as number) - c * (pv[i] as number)
            }
          }
          const nrm = norm2(v)
          if (nrm > 1e-12 && k + keptCount < maxK) {
            const inv = 1.0 / nrm
            const dst = at(basisPool, k + keptCount)
            for (let i = 0; i < n3; i++) dst[i] = (v[i] as number) * inv
            keptCount++
          }
        }
        if (keptCount === 0) break
        blockStart = k
        k += keptCount
      }
    }

    const hProj = hProjPool.subarray(0, k * k)
    for (let i = 0; i < k; i++) {
      const bi = at(basisPool, i)
      for (let j = i; j < k; j++) {
        const val = dot(bi, at(hBasisPool, j))
        hProj[i * k + j] = val
        hProj[j * k + i] = val
      }
    }
    const { values: vals, vectors: vecs } = symmetricEigen(hProj, k)

    const keepBlock = Math.min(blockSize, k)
    const restartRes = new Float64Array(keepBlock)
    let cycleAllRes = 0.0
    let cycleCoreRes = 0.0
    for (let m = 0; m < keepBlock; m++) {
      const phi = at(rVecPool, m)
      const hPhi = at(rHVecPool, m)
      phi.fill(0.0)
      hPhi.fill(0.0)
      for (let j = 0; j < k; j++) {
        const c = vecs[j * k + m] as number
        const bj = at(basisPool, j)
        const hbj = at(hBasisPool, j)
        for (let i = 0; i < n3; i++) {
          phi[i] = (phi[i] as number) + c * (bj[i] as number)
          hPhi[i] = (hPhi[i] as number) + c * (hbj[i] as number)
        }
      }
      const pn = norm2(phi)
      const inv = 1.0 / pn
      let resSq = 0.0
      const vm = vals[m] as number
      for (let i = 0; i < n3; i++) {
        const pVal = (phi[i] as number) * inv
        const hpVal = (hPhi[i] as number) * inv
        phi[i] = pVal
        hPhi[i] = hpVal
        if (m < mOrb) {
          const rI = hpVal - vm * pVal
          resSq += rI * rI
        }
      }
      const rM = Math.sqrt(resSq)
      restartRes[m] = rM
      if (m < mOrb) {
        evalsOut[m] = vm
        if (rM > cycleAllRes) cycleAllRes = rM
        if (vm < -0.3 && rM > cycleCoreRes) cycleCoreRes = rM
        at(evecsOut, m).set(phi)
      }
    }
    maxCoreRes = cycleCoreRes
    maxAllRes = cycleAllRes
    if (cycleAllRes < 1e-12) break
    let nLock = 0
    while (nLock < mOrb && nLock + 2 <= keepBlock && (restartRes[nLock] as number) < 1e-12) {
      nLock++
    }
    nLocked = nLock
    // Re-orthonormalize active restart vectors rVecPool[nLock..keepBlock] against rVecPool[0..nLock]
    let writeIdx = nLock
    for (let m = nLock; m < keepBlock; m++) {
      const v = at(rVecPool, m)
      const nBefore = norm2(v)
      for (let p = 0; p < writeIdx; p++) {
        const pv = at(rVecPool, p)
        const c = dot(pv, v)
        for (let i = 0; i < n3; i++) v[i] = (v[i] as number) - c * (pv[i] as number)
      }
      if (norm2(v) < 0.7 * nBefore) {
        for (let p = 0; p < writeIdx; p++) {
          const pv = at(rVecPool, p)
          const c = dot(pv, v)
          for (let i = 0; i < n3; i++) v[i] = (v[i] as number) - c * (pv[i] as number)
        }
      }
      const nrm = norm2(v)
      if (nrm > 1e-12) {
        const inv = 1.0 / nrm
        const dst = at(rVecPool, writeIdx)
        for (let i = 0; i < n3; i++) dst[i] = (v[i] as number) * inv
        writeIdx++
      }
    }
    curCount = writeIdx
    if (curCount <= nLocked) break
  }

  return { evals: evalsOut, orbs: evecsOut, maxCoreRes, maxAllRes }
}

function dft3dReal(
  l: number,
  f: Float64Array,
  cosTab: Float64Array,
  sinTab: Float64Array,
  r1: Float64Array,
  i1: Float64Array,
  r2: Float64Array,
  i2: Float64Array,
): { readonly re: Float64Array; readonly im: Float64Array } {
  const n3 = l * l * l
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      const xy = (x * l + y) * l
      for (let kz = 0; kz < l; kz++) {
        let sr = 0.0
        let si = 0.0
        const kOff = kz * l
        for (let z = 0; z < l; z++) {
          const v = f[xy + z] as number
          sr += v * (cosTab[kOff + z] as number)
          si -= v * (sinTab[kOff + z] as number)
        }
        r1[xy + kz] = sr
        i1[xy + kz] = si
      }
    }
  }
  for (let x = 0; x < l; x++) {
    for (let ky = 0; ky < l; ky++) {
      const kOff = ky * l
      for (let kz = 0; kz < l; kz++) {
        let sr = 0.0
        let si = 0.0
        for (let y = 0; y < l; y++) {
          const idx = (x * l + y) * l + kz
          const vr = r1[idx] as number
          const vi = i1[idx] as number
          const cs = cosTab[kOff + y] as number
          const sn = sinTab[kOff + y] as number
          sr += vr * cs + vi * sn
          si += vi * cs - vr * sn
        }
        const outIdx = (x * l + ky) * l + kz
        r2[outIdx] = sr
        i2[outIdx] = si
      }
    }
  }
  const r3 = new Float64Array(n3)
  const i3 = new Float64Array(n3)
  for (let kx = 0; kx < l; kx++) {
    const kOff = kx * l
    for (let ky = 0; ky < l; ky++) {
      for (let kz = 0; kz < l; kz++) {
        let sr = 0.0
        let si = 0.0
        for (let x = 0; x < l; x++) {
          const idx = (x * l + ky) * l + kz
          const vr = r2[idx] as number
          const vi = i2[idx] as number
          const cs = cosTab[kOff + x] as number
          const sn = sinTab[kOff + x] as number
          sr += vr * cs + vi * sn
          si += vi * cs - vr * sn
        }
        const outIdx = (kx * l + ky) * l + kz
        r3[outIdx] = sr
        i3[outIdx] = si
      }
    }
  }
  return { re: r3, im: i3 }
}

function compute3dEriTensor(
  l: number,
  kernel: LatticeCoulombKernel,
  gCoul: number,
  orbitals: readonly Float64Array[],
): Float64Array {
  const m = orbitals.length
  const n3 = l * l * l
  const twoPiL = (2.0 * Math.PI) / l
  const cosTab = new Float64Array(l * l)
  const sinTab = new Float64Array(l * l)
  for (let a = 0; a < l; a++) {
    for (let b = 0; b < l; b++) {
      const ang = twoPiL * a * b
      cosTab[a * l + b] = Math.cos(ang)
      sinTab[a * l + b] = Math.sin(ang)
    }
  }

  const pairs: readonly (readonly [number, number])[] = (() => {
    const out: [number, number][] = []
    for (let p = 0; p < m; p++) {
      for (let q = p; q < m; q++) out.push([p, q])
    }
    return out
  })()
  const nPairs = pairs.length
  const rhoR: Float64Array[] = []
  const rhoI: Float64Array[] = []
  const prod = new Float64Array(n3)
  const r1 = new Float64Array(n3)
  const i1 = new Float64Array(n3)
  const r2 = new Float64Array(n3)
  const i2 = new Float64Array(n3)
  for (const [p, q] of pairs) {
    const op = at(orbitals, p)
    const oq = at(orbitals, q)
    for (let idx = 0; idx < n3; idx++) prod[idx] = (op[idx] as number) * (oq[idx] as number)
    const { re, im } = dft3dReal(l, prod, cosTab, sinTab, r1, i1, r2, i2)
    rhoR.push(re)
    rhoI.push(im)
  }

  const scale = gCoul / n3
  const eri = new Float64Array(m * m * m * m)
  const setEri = (p: number, q: number, r: number, s: number, val: number): void => {
    eri[((p * m + q) * m + r) * m + s] = val
  }
  for (let a = 0; a < nPairs; a++) {
    const [p, q] = at(pairs, a)
    const ra = at(rhoR, a)
    const ia = at(rhoI, a)
    for (let b = a; b < nPairs; b++) {
      const [r, s] = at(pairs, b)
      const rb = at(rhoR, b)
      const ib = at(rhoI, b)
      let sum = 0.0
      for (let k = 0; k < n3; k++) {
        sum +=
          (kernel.vHat[k] as number) *
          ((ra[k] as number) * (rb[k] as number) + (ia[k] as number) * (ib[k] as number))
      }
      const val = scale * sum
      for (const [p1, q1] of [
        [p, q],
        [q, p],
      ] as const) {
        for (const [r1, s1] of [
          [r, s],
          [s, r],
        ] as const) {
          setEri(p1, q1, r1, s1, val)
          setEri(r1, s1, p1, q1, val)
        }
      }
    }
  }
  return eri
}

interface TwoElectron3DSolution {
  readonly eRhf: number
  readonly eRhfBare: number
  readonly rhfCommutatorErr: number
  readonly rhfVariationalHolds: boolean
  readonly eFciSinglet0: number
  readonly eFciSinglet1: number
  readonly eFciTriplet0: number
  readonly eCorr: number
  readonly j00: number
  readonly j01: number
  readonly k01: number
  readonly singletDoubleOcc: number
  readonly tripletDoubleOcc: number
  readonly dimSinglet: number
  readonly dimTriplet: number
}

function solve3dTwoElectronRhfAndFci(
  eps: Float64Array,
  orbitals: readonly Float64Array[],
  eri: Float64Array,
  vNn: number,
  includeEe: boolean,
  flipTripletExchange = false,
): TwoElectron3DSolution {
  const m = eps.length
  const getEri = (p: number, q: number, r: number, s: number): number =>
    includeEe ? (eri[((p * m + q) * m + r) * m + s] as number) : 0.0

  const evalRhfEnergy = (c: Float64Array): number => {
    let e1 = 0.0
    for (let p = 0; p < m; p++) e1 += (c[p] as number) * (c[p] as number) * (eps[p] as number)
    let e2 = 0.0
    for (let p = 0; p < m; p++) {
      for (let q = 0; q < m; q++) {
        for (let r = 0; r < m; r++) {
          for (let s = 0; s < m; s++) {
            e2 +=
              (c[p] as number) *
              (c[q] as number) *
              (c[r] as number) *
              (c[s] as number) *
              getEri(p, q, r, s)
          }
        }
      }
    }
    return 2.0 * e1 + e2 + vNn
  }

  const buildFock = (c: Float64Array): Float64Array => {
    const fock = new Float64Array(m * m)
    for (let p = 0; p < m; p++) {
      fock[p * m + p] = eps[p] as number
      for (let q = p; q < m; q++) {
        let jPq = 0.0
        for (let r = 0; r < m; r++) {
          for (let s = 0; s < m; s++) {
            jPq += (c[r] as number) * (c[s] as number) * getEri(p, q, r, s)
          }
        }
        fock[p * m + q] = (fock[p * m + q] as number) + jPq
        if (p !== q) fock[q * m + p] = (fock[q * m + p] as number) + jPq
      }
    }
    return fock
  }

  const commutatorNorm = (fock: Float64Array, c: Float64Array): number => {
    const fc = new Float64Array(m)
    for (let i = 0; i < m; i++) {
      let s = 0.0
      for (let k = 0; k < m; k++) s += (fock[i * m + k] as number) * (c[k] as number)
      fc[i] = s
    }
    let sq = 0.0
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) {
        const d = (fc[i] as number) * (c[j] as number) - (c[i] as number) * (fc[j] as number)
        sq += d * d
      }
    }
    return Math.sqrt(sq)
  }

  // 1. Saunders-Hillier adaptive level-shifted Roothaan SCF with monotone energy guard and
  //    exact Fock-density commutator ||[F, P]||_F < 1e-11 and orbital convergence ||dc||_2 < 1e-11.
  let cHf = new Float64Array(m)
  cHf[0] = 1.0
  const eRhfBare = evalRhfEnergy(cHf)
  let eRhf = eRhfBare
  let jMax = 0.0
  for (let p = 0; p < m; p++) jMax = Math.max(jMax, getEri(p, p, p, p))
  let shift = includeEe ? Math.max(2.5 * jMax, 1.0) : 0.0
  const shiftMin = includeEe ? 1.15 * jMax : 0.0

  for (let iter = 0; iter < 300; iter++) {
    const fock = buildFock(cHf)
    const commErr = commutatorNorm(fock, cHf)

    const fShift = new Float64Array(fock)
    if (shift > 0.0) {
      for (let p = 0; p < m; p++) {
        for (let q = 0; q < m; q++) {
          const qPq = (p === q ? 1.0 : 0.0) - (cHf[p] as number) * (cHf[q] as number)
          fShift[p * m + q] = (fShift[p * m + q] as number) + shift * qPq
        }
      }
    }
    const { vectors: vecs } = symmetricEigen(fShift, m)
    const cNew = new Float64Array(m)
    for (let p = 0; p < m; p++) cNew[p] = vecs[p * m] as number
    if (dot(cHf, cNew) < 0.0) {
      for (let p = 0; p < m; p++) cNew[p] = -(cNew[p] as number)
    }
    const cNrm = norm2(cNew)
    if (cNrm > 1e-15) {
      const invC = 1.0 / cNrm
      for (let p = 0; p < m; p++) cNew[p] = (cNew[p] as number) * invC
    }
    const eNext = evalRhfEnergy(cNew)
    if (eNext > eRhf + 1e-13) {
      shift = Math.max(shift * 2.0, 1.0)
      continue
    }
    let cDiffSq = 0.0
    for (let p = 0; p < m; p++) {
      const d = (cNew[p] as number) - (cHf[p] as number)
      cDiffSq += d * d
    }
    const cDiff = Math.sqrt(cDiffSq)
    cHf = cNew
    eRhf = eNext
    if (includeEe) shift = Math.max(shift * 0.92, shiftMin)
    if (commErr < 1e-11 && cDiff < 1e-11) break
  }

  const fockFinal = buildFock(cHf)
  const rhfCommutatorErr = commutatorNorm(fockFinal, cHf)
  const { values: fEvals, vectors: fVecs } = symmetricEigen(fockFinal, m)
  let fOcc = 0.0
  for (let p = 0; p < m; p++) {
    for (let q = 0; q < m; q++) {
      fOcc += (cHf[p] as number) * (fockFinal[p * m + q] as number) * (cHf[q] as number)
    }
  }
  let occIdx = 0
  let bestOv = -1.0
  for (let col = 0; col < m; col++) {
    let ov = 0.0
    for (let p = 0; p < m; p++) ov += (cHf[p] as number) * (fVecs[p * m + col] as number)
    if (Math.abs(ov) > bestOv) {
      bestOv = Math.abs(ov)
      occIdx = col
    }
  }
  const virtCols: number[] = []
  for (let col = 0; col < m; col++) {
    if (col !== occIdx) virtCols.push(col)
  }
  const mv = virtCols.length
  const hOrb = new Float64Array(mv * mv)
  for (let a = 0; a < mv; a++) {
    const ca = at(virtCols, a)
    hOrb[a * mv + a] = (fEvals[ca] as number) - fOcc
    for (let b = a; b < mv; b++) {
      const cb = at(virtCols, b)
      let exch = 0.0
      for (let p = 0; p < m; p++) {
        const vaP = fVecs[p * m + ca] as number
        for (let q = 0; q < m; q++) {
          const cQ = cHf[q] as number
          for (let r = 0; r < m; r++) {
            const vbR = fVecs[r * m + cb] as number
            for (let s = 0; s < m; s++) {
              exch += vaP * cQ * vbR * (cHf[s] as number) * getEri(p, q, r, s)
            }
          }
        }
      }
      hOrb[a * mv + b] = (hOrb[a * mv + b] as number) + 2.0 * exch
      if (a !== b) hOrb[b * mv + a] = (hOrb[b * mv + a] as number) + 2.0 * exch
    }
  }
  const { values: hOrbEvals } = symmetricEigen(hOrb, mv)
  const minHessEig = mv > 0 ? (hOrbEvals[0] as number) : 0.0
  const hessianStable = minHessEig >= -1e-9

  // 2. Singlet FCI
  const singPairs: [number, number][] = []
  for (let p = 0; p < m; p++) {
    for (let q = p; q < m; q++) singPairs.push([p, q])
  }
  const dimS = singPairs.length
  const sqrt2 = Math.sqrt(2.0)
  const hS = new Float64Array(dimS * dimS)
  for (let a = 0; a < dimS; a++) {
    const [p, q] = at(singPairs, a)
    hS[a * dimS + a] = (hS[a * dimS + a] as number) + (eps[p] as number) + (eps[q] as number) + vNn
    for (let b = a; b < dimS; b++) {
      const [r, s] = at(singPairs, b)
      let vEe: number
      if (p === q && r === s) vEe = getEri(p, r, p, r)
      else if (p === q && r < s) vEe = sqrt2 * getEri(p, r, p, s)
      else if (p < q && r === s) vEe = sqrt2 * getEri(p, r, q, r)
      else vEe = getEri(p, r, q, s) + getEri(p, s, q, r)
      hS[a * dimS + b] = (hS[a * dimS + b] as number) + vEe
      if (a !== b) hS[b * dimS + a] = (hS[b * dimS + a] as number) + vEe
    }
  }
  const { values: sVals, vectors: sVecs } = symmetricEigen(hS, dimS)

  const n3 = at(orbitals, 0).length
  let singDoubleOcc = 0.0
  for (let x = 0; x < n3; x++) {
    let amp = 0.0
    for (let a = 0; a < dimS; a++) {
      const [p, q] = at(singPairs, a)
      const c = sVecs[a * dimS] as number
      const factor = p === q ? 1.0 : sqrt2
      amp += c * factor * (at(orbitals, p)[x] as number) * (at(orbitals, q)[x] as number)
    }
    singDoubleOcc += amp * amp
  }

  // 3. Triplet FCI
  const tripPairs: [number, number][] = []
  for (let p = 0; p < m; p++) {
    for (let q = p + 1; q < m; q++) tripPairs.push([p, q])
  }
  const dimT = tripPairs.length
  const hT = new Float64Array(dimT * dimT)
  const exchSign = flipTripletExchange ? 1.0 : -1.0
  for (let a = 0; a < dimT; a++) {
    const [p, q] = at(tripPairs, a)
    hT[a * dimT + a] = (hT[a * dimT + a] as number) + (eps[p] as number) + (eps[q] as number) + vNn
    for (let b = a; b < dimT; b++) {
      const [r, s] = at(tripPairs, b)
      const vEe = getEri(p, r, q, s) + exchSign * getEri(p, s, q, r)
      hT[a * dimT + b] = (hT[a * dimT + b] as number) + vEe
      if (a !== b) hT[b * dimT + a] = (hT[b * dimT + a] as number) + vEe
    }
  }
  const { values: tVals } = symmetricEigen(hT, dimT)

  const rhfVariationalHolds =
    eRhf <= eRhfBare + 1e-12 &&
    (sVals[0] as number) <= eRhf + 1e-12 &&
    rhfCommutatorErr < 1e-11 &&
    hessianStable

  return {
    eRhf,
    eRhfBare,
    rhfCommutatorErr,
    rhfVariationalHolds,
    eFciSinglet0: sVals[0] as number,
    eFciSinglet1: sVals[1] as number,
    eFciTriplet0: tVals[0] as number,
    eCorr: (sVals[0] as number) - eRhf,
    j00: getEri(0, 0, 0, 0),
    j01: getEri(0, 0, 1, 1),
    k01: getEri(0, 1, 0, 1),
    singletDoubleOcc: singDoubleOcc,
    tripletDoubleOcc: 0.0,
    dimSinglet: dimS,
    dimTriplet: dimT,
  }
}

function buildNucPotential(
  kernel: LatticeCoulombKernel,
  gCoul: number,
  nuclei: readonly Nucleus[],
): Float64Array {
  const l = kernel.l
  const n3 = l * l * l
  const vExt = new Float64Array(n3)
  for (let x = 0; x < l; x++) {
    for (let y = 0; y < l; y++) {
      for (let z = 0; z < l; z++) {
        let val = 0.0
        for (const nuc of nuclei) {
          const dx = (x + l - nuc.x) % l
          const dy = (y + l - nuc.y) % l
          const dz = (z + l - nuc.z) % l
          val -= gCoul * nuc.charge * (kernel.vReal[(dx * l + dy) * l + dz] as number)
        }
        vExt[(x * l + y) * l + z] = val
      }
    }
  }
  return vExt
}

export interface H2CurvePoint3D {
  readonly r: number
  readonly eH2PlusBonding: number
  readonly eH2PlusAntibonding: number
  readonly eH2Rhf: number
  readonly eH2RhfBare: number
  readonly h2RhfCommutatorErr: number
  readonly eH2FciSinglet: number
  readonly eH2FciTriplet: number
  readonly h2CorrEnergy: number
  readonly h2SingletDoubleOcc: number
  readonly h2TripletDoubleOcc: number
}

export interface H2OrientationSample {
  readonly label: string
  readonly dx: number
  readonly dy: number
  readonly dz: number
  readonly euclidR: number
  readonly eD4Singlet: number
  readonly eZ3Singlet: number
  readonly bindD4: number
  readonly bindZ3: number
}

export interface Part2Full3DAtomsResult {
  readonly solverGeometry: string
  readonly unitsConvention: string
  readonly latticeSide: number
  readonly numSites: number
  readonly numOrbitalsM: number
  readonly singletFciDim: number
  readonly tripletFciDim: number
  readonly gCoulUnified: number
  readonly d4GaussResidual: number
  readonly z3GaussResidual: number
  readonly d4PotRelAnisotropyR3: number
  readonly z3PotRelAnisotropyR3: number
  readonly d4PotIsotropyGainOverZ3: number
  readonly maxCoreResidual: number
  readonly maxAllOrbitalResidual: number
  readonly maxRhfCommutatorErr: number
  readonly allRhfVariationalBoundsHold: boolean
  readonly hD4E1s: number
  readonly hD4E2s: number
  readonly hD4E2p: number
  readonly hZ3E1s: number
  readonly hD4IonizationEnergy: number
  readonly hePlusE1s: number
  readonly hePlusE2s: number
  readonly hePlusE2p: number
  readonly heNoEeEnergy: number
  readonly heRhf1s2Energy: number
  readonly heFci1s2SingletEnergy: number
  readonly heCorrEnergy: number
  readonly heCoulombRepulsionShift: number
  readonly heFirstIonizationEnergy: number
  readonly heFci1s2sTripletEnergy: number
  readonly heFci1s2sSingletEnergy: number
  readonly heHundOrthoParaSplit: number
  readonly heJ11: number
  readonly heJ12: number
  readonly heK12: number
  readonly heSingletDoubleOcc: number
  readonly heTripletDoubleOcc: number
  readonly h2PlusREq: number
  readonly h2PlusEEq: number
  readonly h2PlusDissociationEnergy: number
  readonly h2PlusInnerWallBarrier: number
  readonly h2PlusAntibondGapEq: number
  readonly h2REq: number
  readonly h2SingletEEq: number
  readonly h2RhfEEq: number
  readonly h2TwoHThreshold: number
  readonly h2SingletDissociationEnergy: number
  readonly h2SingletInnerWallBarrier: number
  readonly h2TripletIsUnbound: boolean
  readonly h2TripletMinAboveTwoH: number
  readonly h2SingletTripletSplitEq: number
  readonly h2RhfStaticCorrErrorFar: number
  readonly curve: readonly H2CurvePoint3D[]
  readonly orientations: readonly H2OrientationSample[]
  readonly h2D4R3RotationalAnisotropy: number
  readonly h2Z3R3RotationalAnisotropy: number
  readonly h2D4R3IsotropyGainOverZ3: number
  readonly h2D4AxialVsDiagBindDiff: number
  readonly h2Z3AxialVsDiagBindDiff: number
}

export interface Part2MutantOptions {
  readonly corruptGaussPoisson?: boolean
  readonly disableTwoElectronRepulsion?: boolean
  readonly zeroNuclearRepulsion?: boolean
  readonly downgradeD4ToZ3?: boolean
  readonly flipTripletExchangeSign?: boolean
}

export function runPart2Full3DAtoms(
  smoke: boolean,
  opts: Part2MutantOptions = {},
): Part2Full3DAtomsResult {
  const l = smoke ? 8 : 12
  const mOrb = 6
  const gCoul = G_COUL_3D
  const primaryKind: StencilKind = opts.downgradeD4ToZ3 === true ? 'z3' : 'd4'
  const includeEe = opts.disableTwoElectronRepulsion !== true
  const includeNn = opts.zeroNuclearRepulsion !== true
  const flipTriplet = opts.flipTripletExchangeSign === true

  const kD4 = build3dGaussCoulombKernel(l, primaryKind, opts.corruptGaussPoisson === true)
  const kZ3 = build3dGaussCoulombKernel(l, 'z3', false)
  let maxCoreRes = 0.0
  let maxAllRes = 0.0
  let maxRhfComm = 0.0
  let allRhfVar = true

  // 1. Hydrogen (Z = 1)
  const nucH: readonly Nucleus[] = [{ x: 0, y: 0, z: 0, charge: 1.0 }]
  const vHD4 = buildNucPotential(kD4, gCoul, nucH)
  const hD4 = solve3dOneBodyBlockLanczos(l, primaryKind, vHD4, 5, nucH)
  maxCoreRes = Math.max(maxCoreRes, hD4.maxCoreRes)
  maxAllRes = Math.max(maxAllRes, hD4.maxAllRes)

  const vHZ3 = buildNucPotential(kZ3, gCoul, nucH)
  const hZ3 = solve3dOneBodyBlockLanczos(l, 'z3', vHZ3, 5, nucH)
  maxCoreRes = Math.max(maxCoreRes, hZ3.maxCoreRes)
  maxAllRes = Math.max(maxAllRes, hZ3.maxAllRes)

  const hD4E1s = hD4.evals[0] as number
  const hD4E2s = hD4.evals[1] as number
  const hD4E2p = hD4.evals[2] as number
  const hZ3E1s = hZ3.evals[0] as number

  // 2. Helium (Z = 2)
  const nucHe: readonly Nucleus[] = [{ x: 0, y: 0, z: 0, charge: 2.0 }]
  const vHeD4 = buildNucPotential(kD4, gCoul, nucHe)
  const heRes = solve3dOneBodyBlockLanczos(l, primaryKind, vHeD4, mOrb, nucHe)
  maxCoreRes = Math.max(maxCoreRes, heRes.maxCoreRes)
  maxAllRes = Math.max(maxAllRes, heRes.maxAllRes)
  const heEri = compute3dEriTensor(l, kD4, gCoul, heRes.orbs)
  const heSol = solve3dTwoElectronRhfAndFci(heRes.evals, heRes.orbs, heEri, 0.0, includeEe, flipTriplet)
  maxRhfComm = Math.max(maxRhfComm, heSol.rhfCommutatorErr)
  allRhfVar = allRhfVar && heSol.rhfVariationalHolds
  const heNoEe = 2.0 * (heRes.evals[0] as number)

  // 3. H_2^+ & H_2 axial curve (R = 0..rMax)
  const rMax = smoke ? 4 : 5
  const curve: H2CurvePoint3D[] = []
  for (let r = 0; r <= rMax; r++) {
    if (r === 0) {
      const vNn = includeNn ? gCoul * (kD4.vReal[0] as number) : 0.0
      const mSol = solve3dTwoElectronRhfAndFci(
        heRes.evals,
        heRes.orbs,
        heEri,
        vNn,
        includeEe,
        flipTriplet,
      )
      maxRhfComm = Math.max(maxRhfComm, mSol.rhfCommutatorErr)
      allRhfVar = allRhfVar && mSol.rhfVariationalHolds
      curve.push({
        r,
        eH2PlusBonding: (heRes.evals[0] as number) + vNn,
        eH2PlusAntibonding: (heRes.evals[1] as number) + vNn,
        eH2Rhf: mSol.eRhf,
        eH2RhfBare: mSol.eRhfBare,
        h2RhfCommutatorErr: mSol.rhfCommutatorErr,
        eH2FciSinglet: mSol.eFciSinglet0,
        eH2FciTriplet: mSol.eFciTriplet0,
        h2CorrEnergy: mSol.eCorr,
        h2SingletDoubleOcc: mSol.singletDoubleOcc,
        h2TripletDoubleOcc: mSol.tripletDoubleOcc,
      })
      continue
    }
    const nuclei: readonly Nucleus[] = [
      { x: 0, y: 0, z: 0, charge: 1.0 },
      { x: r, y: 0, z: 0, charge: 1.0 },
    ]
    const vNn = includeNn ? gCoul * (kD4.vReal[r * l * l] as number) : 0.0
    const vMol = buildNucPotential(kD4, gCoul, nuclei)
    const mRes = solve3dOneBodyBlockLanczos(l, primaryKind, vMol, mOrb, nuclei)
    maxCoreRes = Math.max(maxCoreRes, mRes.maxCoreRes)
    maxAllRes = Math.max(maxAllRes, mRes.maxAllRes)
    const mEri = compute3dEriTensor(l, kD4, gCoul, mRes.orbs)
    const mSol = solve3dTwoElectronRhfAndFci(mRes.evals, mRes.orbs, mEri, vNn, includeEe, flipTriplet)
    maxRhfComm = Math.max(maxRhfComm, mSol.rhfCommutatorErr)
    allRhfVar = allRhfVar && mSol.rhfVariationalHolds
    curve.push({
      r,
      eH2PlusBonding: (mRes.evals[0] as number) + vNn,
      eH2PlusAntibonding: (mRes.evals[1] as number) + vNn,
      eH2Rhf: mSol.eRhf,
      eH2RhfBare: mSol.eRhfBare,
      h2RhfCommutatorErr: mSol.rhfCommutatorErr,
      eH2FciSinglet: mSol.eFciSinglet0,
      eH2FciTriplet: mSol.eFciTriplet0,
      h2CorrEnergy: mSol.eCorr,
      h2SingletDoubleOcc: mSol.singletDoubleOcc,
      h2TripletDoubleOcc: mSol.tripletDoubleOcc,
    })
  }

  let h2PlusREq = 0
  let h2PlusEEq = Number.POSITIVE_INFINITY
  let h2REq = 0
  let h2SingletEEq = Number.POSITIVE_INFINITY
  for (const pt of curve) {
    if (pt.eH2PlusBonding < h2PlusEEq) {
      h2PlusEEq = pt.eH2PlusBonding
      h2PlusREq = pt.r
    }
    if (pt.eH2FciSinglet < h2SingletEEq) {
      h2SingletEEq = pt.eH2FciSinglet
      h2REq = pt.r
    }
  }

  const twoH = 2.0 * hD4E1s
  const eqPt = at(curve, h2REq)
  const farPt = at(curve, curve.length - 1)
  let minTripAboveTwoH = Number.POSITIVE_INFINITY
  for (const pt of curve) {
    const diff = pt.eH2FciTriplet - twoH
    if (diff < minTripAboveTwoH) minTripAboveTwoH = diff
  }
  const h2TripletIsUnbound = minTripAboveTwoH > 0.0

  // 4. 3D D_4 vs Z^3 rotational invariance of H_2 across orientations
  const orientSpecs: readonly { readonly label: string; readonly dx: number; readonly dy: number; readonly dz: number }[] =
    [
      { label: 'axial_100', dx: 1, dy: 0, dz: 0 },
      { label: 'diag_110', dx: 1, dy: 1, dz: 0 },
      { label: 'axial_300', dx: 3, dy: 0, dz: 0 },
      { label: 'oblique_221', dx: 2, dy: 2, dz: 1 },
    ]

  const orientations: H2OrientationSample[] = []
  for (const sp of orientSpecs) {
    const euclidR = Math.sqrt(sp.dx * sp.dx + sp.dy * sp.dy + sp.dz * sp.dz)
    const nuclei: readonly Nucleus[] = [
      { x: 0, y: 0, z: 0, charge: 1.0 },
      { x: sp.dx, y: sp.dy, z: sp.dz, charge: 1.0 },
    ]
    let eD4Singlet: number
    if (sp.dy === 0 && sp.dz === 0 && sp.dx <= rMax) {
      eD4Singlet = at(curve, sp.dx).eH2FciSinglet
    } else {
      const vNnD4 = includeNn ? gCoul * (kD4.vReal[(sp.dx * l + sp.dy) * l + sp.dz] as number) : 0.0
      const vExtD4 = buildNucPotential(kD4, gCoul, nuclei)
      const resD4 = solve3dOneBodyBlockLanczos(l, primaryKind, vExtD4, mOrb, nuclei)
      maxCoreRes = Math.max(maxCoreRes, resD4.maxCoreRes)
      maxAllRes = Math.max(maxAllRes, resD4.maxAllRes)
      const eriD4 = compute3dEriTensor(l, kD4, gCoul, resD4.orbs)
      const solD4 = solve3dTwoElectronRhfAndFci(
        resD4.evals,
        resD4.orbs,
        eriD4,
        vNnD4,
        includeEe,
        flipTriplet,
      )
      maxRhfComm = Math.max(maxRhfComm, solD4.rhfCommutatorErr)
      allRhfVar = allRhfVar && solD4.rhfVariationalHolds
      eD4Singlet = solD4.eFciSinglet0
    }

    const vNnZ3 = includeNn ? gCoul * (kZ3.vReal[(sp.dx * l + sp.dy) * l + sp.dz] as number) : 0.0
    const vExtZ3 = buildNucPotential(kZ3, gCoul, nuclei)
    const resZ3 = solve3dOneBodyBlockLanczos(l, 'z3', vExtZ3, mOrb, nuclei)
    maxCoreRes = Math.max(maxCoreRes, resZ3.maxCoreRes)
    maxAllRes = Math.max(maxAllRes, resZ3.maxAllRes)
    const eriZ3 = compute3dEriTensor(l, kZ3, gCoul, resZ3.orbs)
    const solZ3 = solve3dTwoElectronRhfAndFci(
      resZ3.evals,
      resZ3.orbs,
      eriZ3,
      vNnZ3,
      includeEe,
      flipTriplet,
    )
    maxRhfComm = Math.max(maxRhfComm, solZ3.rhfCommutatorErr)
    allRhfVar = allRhfVar && solZ3.rhfVariationalHolds

    orientations.push({
      label: sp.label,
      dx: sp.dx,
      dy: sp.dy,
      dz: sp.dz,
      euclidR,
      eD4Singlet,
      eZ3Singlet: solZ3.eFciSinglet0,
      bindD4: twoH - eD4Singlet,
      bindZ3: 2.0 * hZ3E1s - solZ3.eFciSinglet0,
    })
  }

  const o100 = at(orientations, 0)
  const o110 = at(orientations, 1)
  const o300 = at(orientations, 2)
  const o221 = at(orientations, 3)
  const h2D4R3Aniso = Math.abs(o300.eD4Singlet - o221.eD4Singlet)
  const h2Z3R3Aniso = Math.abs(o300.eZ3Singlet - o221.eZ3Singlet)
  const h2D4R3Gain = h2Z3R3Aniso / Math.max(h2D4R3Aniso, 1e-15)

  return {
    solverGeometry: 'full_3d_d4_periodic_lattice_two_electron_rhf_and_fci',
    unitsConvention: 'unified_dimensionless_lattice_units',
    latticeSide: l,
    numSites: l * l * l,
    numOrbitalsM: mOrb,
    singletFciDim: heSol.dimSinglet,
    tripletFciDim: heSol.dimTriplet,
    gCoulUnified: gCoul,
    d4GaussResidual: kD4.gaussResidual,
    z3GaussResidual: kZ3.gaussResidual,
    d4PotRelAnisotropyR3: kD4.potRelAnisotropyR3,
    z3PotRelAnisotropyR3: kZ3.potRelAnisotropyR3,
    d4PotIsotropyGainOverZ3: kZ3.potRelAnisotropyR3 / Math.max(kD4.potRelAnisotropyR3, 1e-15),
    maxCoreResidual: maxCoreRes,
    maxAllOrbitalResidual: maxAllRes,
    maxRhfCommutatorErr: maxRhfComm,
    allRhfVariationalBoundsHold: allRhfVar,
    hD4E1s,
    hD4E2s,
    hD4E2p,
    hZ3E1s,
    hD4IonizationEnergy: -hD4E1s,
    hePlusE1s: heRes.evals[0] as number,
    hePlusE2s: heRes.evals[1] as number,
    hePlusE2p: heRes.evals[2] as number,
    heNoEeEnergy: heNoEe,
    heRhf1s2Energy: heSol.eRhf,
    heFci1s2SingletEnergy: heSol.eFciSinglet0,
    heCorrEnergy: heSol.eCorr,
    heCoulombRepulsionShift: heSol.eFciSinglet0 - heNoEe,
    heFirstIonizationEnergy: (heRes.evals[0] as number) - heSol.eFciSinglet0,
    heFci1s2sTripletEnergy: heSol.eFciTriplet0,
    heFci1s2sSingletEnergy: heSol.eFciSinglet1,
    heHundOrthoParaSplit: heSol.eFciSinglet1 - heSol.eFciTriplet0,
    heJ11: heSol.j00,
    heJ12: heSol.j01,
    heK12: heSol.k01,
    heSingletDoubleOcc: heSol.singletDoubleOcc,
    heTripletDoubleOcc: heSol.tripletDoubleOcc,
    h2PlusREq,
    h2PlusEEq,
    h2PlusDissociationEnergy: hD4E1s - h2PlusEEq,
    h2PlusInnerWallBarrier: at(curve, 0).eH2PlusBonding - h2PlusEEq,
    h2PlusAntibondGapEq: at(curve, h2PlusREq).eH2PlusAntibonding - h2PlusEEq,
    h2REq,
    h2SingletEEq,
    h2RhfEEq: eqPt.eH2Rhf,
    h2TwoHThreshold: twoH,
    h2SingletDissociationEnergy: twoH - h2SingletEEq,
    h2SingletInnerWallBarrier: at(curve, 0).eH2FciSinglet - h2SingletEEq,
    h2TripletIsUnbound,
    h2TripletMinAboveTwoH: minTripAboveTwoH,
    h2SingletTripletSplitEq: eqPt.eH2FciTriplet - eqPt.eH2FciSinglet,
    h2RhfStaticCorrErrorFar: farPt.eH2Rhf - farPt.eH2FciSinglet,
    curve,
    orientations,
    h2D4R3RotationalAnisotropy: h2D4R3Aniso,
    h2Z3R3RotationalAnisotropy: h2Z3R3Aniso,
    h2D4R3IsotropyGainOverZ3: h2D4R3Gain,
    h2D4AxialVsDiagBindDiff: Math.abs(o100.bindD4 - o110.bindD4),
    h2Z3AxialVsDiagBindDiff: Math.abs(o100.bindZ3 - o110.bindZ3),
  }
}

export interface ManyBodyTtnAnd3DAtomsPipeline {
  readonly part1: Part1ManyBodyTtnResult
  readonly part2: Part2Full3DAtomsResult
}

export function runManyBodyTtnAnd3DAtomsPipeline(smoke: boolean): ManyBodyTtnAnd3DAtomsPipeline {
  const part1 = runPart1ManyBodyTtn(smoke)
  const part2 = runPart2Full3DAtoms(smoke)
  return { part1, part2 }
}
