// =================================================================================================
// BEYOND-ED 3^N MANY-BODY MPO-DMRG/TTN & PURELY UNITARY A_4 LORENTZ LOCKING (PURE TS, 0 DEPS)
// =================================================================================================
// Part 1: Matrix-free 3^N many-body MPO-DMRG / linear TTN strictly beyond desktop ED memory
//         (N = 8, 10, 12, 16, 20, 24; dim = 3^24 = 282,429,536,481 -> 2.259436 TB SI decimal dense)
//         for the non-integrable qutrit (d = 3) chiral Z_3 clock + NNN U_* Hamiltonian in exact
//         D_W = 6 MPO form. Exact ED & dense variance parity at N = 8, 10, pure matrix-free scaling
//         to N = 24 with ZERO dense 3^N allocation for N >= 12, exact MPO-squared operator variance
//         (both raw <psi|W^2|psi> - E^2 and shift-stabilized <psi|(W - E/N)^2|psi>). Epistemic
//         bracket separation: (a) unconditional nearest-eigenvalue Weinstein bound
//         dist(E_0, spec(H_N)) <= sigma_H at ALL N = 8..24, (b) ED-certified Kato-Temple lower
//         bound at N = 8, 10 (exact Lanczos ED certifies lambda_1), (c) conditional Kato-Temple
//         bracket at N = 12..24 (conditional on lambda_1 >= E_1^DMRG - sigma_{H,1}; orthogonality
//         diagnostic |<psi_0|psi_1>| reported separately with no heuristic fudge factor), and
//         central entanglement S_vN > 0 vs chi = 1 product control S_vN = 0.
// Part 2: Purely unitary (ZERO Lindblad, ZERO dissipation, ZERO PRNG) spontaneous A_4 Lorentz
//         frame-locking via A_4-covariant unitary recoil from the 12-state A_4 frame register into
//         the 18-port {3,4,3,4} branching bulk tree (||U^dag U - I||_2 < 1e-15, exact forward-then-
//         backward unitary time-reversal < 1e-14). Explicitly discloses the pre-reflection causal
//         window of primary_bulk_18 (D = 64: T = 28.0 < T_RT approx 34.21, where a same-depth
//         band-matched 1D chain shares the identical radial matrix) and separates (i) passband
//         expansion [-4.24, +4.24] vs [-1, +1] at equal microscopic hopping t_hop = 0.50 from
//         (ii) post-reflection dephased mode capacity directly tested at T = 28.0 >> T_RT approx
//         1.60 by the live un-projected 40-node complex Hermitian tree-plaquette control vs D = 3
//         and D = 6 reflecting cavities.
//
// Strictly deterministic (zero Math.random, zero PRNGs), strict TypeScript clean.
// =================================================================================================

export const J1_CLOCK = 0.65
export const J2_NNN = 0.12
export const H_TRANSVERSE = 1.0
export const G_CHIRAL = 0.15
export const EXCITED_PENALTY = 10.0
export const D_MPO = 6

export const A4_J2 = 0.2
export const A4_J3 = 0.15
export const BULK_T_HOP = 0.5
export const BULK_G_RECOIL = 1.15
export const UNITARY_DT = 1.0

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) throw new Error(`Out of bounds ${label}: ${idx}`)
  return v
}

function dot(a: Float64Array, b: Float64Array): number {
  let s = 0.0
  const n = a.length
  for (let i = 0; i < n; i++) s += (a[i] as number) * (b[i] as number)
  return s
}

function norm2(a: Float64Array): number {
  return Math.sqrt(dot(a, a))
}

// -------------------------------------------------------------------------------------------------
// 0. Deterministic Linear Algebra (Householder-QL Symmetric Eigensolver, Lanczos)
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
          for (let k = j + 1; k <= l; k++) gAcc += (z[k * n + j] as number) * (z[i * n + k] as number)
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
        if (iter >= 400) throw new Error('QL eigensolver did not converge')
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
    let maxAbs = 0.0
    for (let row = 0; row < n; row++) {
      const av = Math.abs(z[row * n + colOld] as number)
      if (av > maxAbs) maxAbs = av
    }
    let sign = 1.0
    const thresh = 0.25 * maxAbs
    for (let row = 0; row < n; row++) {
      const v = z[row * n + colOld] as number
      if (Math.abs(v) >= thresh && v !== 0.0) {
        if (v < 0.0) sign = -1.0
        break
      }
    }
    for (let row = 0; row < n; row++) {
      zSorted[row * n + colNew] = sign * (z[row * n + colOld] as number)
    }
  }
  return { values: dSorted, vectors: zSorted }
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

// -------------------------------------------------------------------------------------------------
// 1. PART 1: Matrix-Free 3^N Many-Body MPO-DMRG/TTN Beyond Desktop ED Memory
// -------------------------------------------------------------------------------------------------

interface MpoBlock {
  readonly wl: number
  readonly wr: number
  readonly mat: Float64Array
}

function pow3BigInt(n: number): bigint {
  let r = 1n
  for (let i = 0; i < n; i++) r *= 3n
  return r
}

function pow3Small(n: number): number {
  if (n > 12) throw new Error(`Dense 3^N allocation strictly forbidden for N=${n} > 12`)
  let r = 1
  for (let i = 0; i < n; i++) r *= 3
  return r
}

function buildZ3NnnMpo(
  j1: number,
  j2: number,
  hField: number,
  gChiral: number,
  energyShiftPerSite: number,
): readonly MpoBlock[] {
  const s3h = 0.5 * Math.sqrt(3.0)
  const eye = new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1])
  const c = new Float64Array([1, 0, 0, 0, -0.5, 0, 0, 0, -0.5])
  const s = new Float64Array([0, 0, 0, 0, s3h, 0, 0, 0, -s3h])
  const hLoc = new Float64Array([
    -energyShiftPerSite,
    -hField,
    -hField,
    -hField,
    -energyShiftPerSite,
    -hField,
    -hField,
    -hField,
    -energyShiftPerSite,
  ])
  const b1 = new Float64Array(9)
  const b2 = new Float64Array(9)
  const d1 = new Float64Array(9)
  const d2 = new Float64Array(9)
  for (let i = 0; i < 9; i++) {
    const ci = c[i] as number
    const si = s[i] as number
    b1[i] = -2.0 * j1 * ci + 2.0 * gChiral * si
    b2[i] = -2.0 * j1 * si - 2.0 * gChiral * ci
    d1[i] = -2.0 * j2 * ci
    d2[i] = -2.0 * j2 * si
  }
  return [
    { wl: 0, wr: 0, mat: eye },
    { wl: 0, wr: 1, mat: c },
    { wl: 0, wr: 2, mat: s },
    { wl: 0, wr: 5, mat: hLoc },
    { wl: 1, wr: 3, mat: eye },
    { wl: 1, wr: 5, mat: b1 },
    { wl: 2, wr: 4, mat: eye },
    { wl: 2, wr: 5, mat: b2 },
    { wl: 3, wr: 5, mat: d1 },
    { wl: 4, wr: 5, mat: d2 },
    { wl: 5, wr: 5, mat: eye },
  ]
}

function buildZ3ClockNnnDiag(nSites: number, j1: number, j2: number, gChiral: number): Float64Array {
  const dim = pow3Small(nSites)
  const sqrt3 = Math.sqrt(3.0)
  const diag = new Float64Array(dim)
  const digits = new Int32Array(nSites)
  for (let idx = 0; idx < dim; idx++) {
    let cur = idx
    for (let i = 0; i < nSites; i++) {
      digits[i] = cur % 3
      cur = Math.floor(cur / 3)
    }
    let e = 0.0
    for (let i = 0; i < nSites - 1; i++) {
      const diff = ((digits[i] as number) + 3 - (digits[i + 1] as number)) % 3
      if (diff === 0) e += -2.0 * j1
      else if (diff === 1) e += j1 - gChiral * sqrt3
      else e += j1 + gChiral * sqrt3
    }
    if (j2 !== 0.0 && nSites >= 3) {
      for (let i = 0; i < nSites - 2; i++) {
        const diff = ((digits[i] as number) + 3 - (digits[i + 2] as number)) % 3
        if (diff === 0) e += -2.0 * j2
        else e += j2
      }
    }
    diag[idx] = e
  }
  return diag
}

function applyZ3ClockNnnFull(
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
  const steps = dim <= 81 ? 65 : dim <= 6561 ? 92 : 112
  const { values: evals, vectors: evecs } = lanczosLowest(dim, steps, 2, v0, (inp, out) => {
    applyZ3ClockNnnFull(nSites, hField, diag, inp, out)
  })
  const e0 = evals[0] as number
  const e1 = evals[1] as number
  const vec0 = at(evecs, 0)
  const vec1 = at(evecs, 1)
  const hv = new Float64Array(dim)
  applyZ3ClockNnnFull(nSites, hField, diag, vec0, hv)
  let r0Sq = 0.0
  for (let i = 0; i < dim; i++) {
    const d = (hv[i] as number) - e0 * (vec0[i] as number)
    r0Sq += d * d
  }
  applyZ3ClockNnnFull(nSites, hField, diag, vec1, hv)
  let r1Sq = 0.0
  for (let i = 0; i < dim; i++) {
    const d = (hv[i] as number) - e1 * (vec1[i] as number)
    r1Sq += d * d
  }
  return { e0, e1, res0: Math.sqrt(r0Sq), res1: Math.sqrt(r1Sq) }
}

interface MpsSite {
  chiL: number
  chiR: number
  data: Float64Array
}

interface Mps {
  readonly sites: MpsSite[]
}

function cloneMps(mps: Mps): Mps {
  return {
    sites: mps.sites.map((s) => ({ chiL: s.chiL, chiR: s.chiR, data: new Float64Array(s.data) })),
  }
}

function mpsTotalParams(mps: Mps): number {
  let tot = 0
  for (const s of mps.sites) tot += s.data.length
  return tot
}

function initProductMps(nSites: number, excitedSeed: boolean): Mps {
  const sites: MpsSite[] = []
  const mid = Math.floor(nSites / 2)
  for (let i = 0; i < nSites; i++) {
    let v0 = 0.0
    let v1 = 0.0
    let v2 = 0.0
    if (excitedSeed && i === mid) {
      v0 = 1.0
      v1 = -0.5 + 0.03 * Math.sin(i + 1)
      v2 = -0.5 - 0.03 * Math.sin(i + 1)
    } else {
      v0 = 1.0 + 0.04 * Math.cos(0.71 * (i + 1) + 1.37 * 1)
      v1 = 1.0 + 0.04 * Math.cos(0.71 * (i + 1) + 1.37 * 2)
      v2 = 1.0 + 0.04 * Math.cos(0.71 * (i + 1) + 1.37 * 3)
    }
    const nrm = Math.sqrt(v0 * v0 + v1 * v1 + v2 * v2)
    sites.push({ chiL: 1, chiR: 1, data: new Float64Array([v0 / nrm, v1 / nrm, v2 / nrm]) })
  }
  return { sites }
}

function mpsOverlap(aMps: Mps, bMps: Mps): number {
  const n = aMps.sites.length
  let env = new Float64Array([1.0])
  let clA = 1
  let clB = 1
  for (let i = 0; i < n; i++) {
    const a = at(aMps.sites, i)
    const b = at(bMps.sites, i)
    const crA = a.chiR
    const crB = b.chiR
    const tmp = new Float64Array(clA * 3 * crB)
    for (let al = 0; al < clA; al++) {
      for (let bl = 0; bl < clB; bl++) {
        const e = env[al * clB + bl] as number
        if (e === 0.0) continue
        for (let s = 0; s < 3; s++) {
          const dst = (al * 3 + s) * crB
          const src = (bl * 3 + s) * crB
          for (let br = 0; br < crB; br++) {
            tmp[dst + br] = (tmp[dst + br] as number) + e * (b.data[src + br] as number)
          }
        }
      }
    }
    const nextEnv = new Float64Array(crA * crB)
    for (let al = 0; al < clA; al++) {
      for (let s = 0; s < 3; s++) {
        const aOff = (al * 3 + s) * crA
        const tOff = (al * 3 + s) * crB
        for (let ar = 0; ar < crA; ar++) {
          const av = a.data[aOff + ar] as number
          if (av === 0.0) continue
          const dst = ar * crB
          for (let br = 0; br < crB; br++) {
            nextEnv[dst + br] = (nextEnv[dst + br] as number) + av * (tmp[tOff + br] as number)
          }
        }
      }
    }
    env = nextEnv
    clA = crA
    clB = crB
  }
  return env[0] as number
}

function contractMpsDenseSmall(mps: Mps): Float64Array {
  const n = mps.sites.length
  pow3Small(n)
  let curRows = 1
  let curCols = 1
  let cur = new Float64Array([1.0])
  for (let i = n - 1; i >= 0; i--) {
    const st = at(mps.sites, i)
    const nextRows = curRows * 3
    const nextCols = st.chiL
    const next = new Float64Array(nextRows * nextCols)
    for (let r = 0; r < curRows; r++) {
      const cOff = r * curCols
      for (let s = 0; s < 3; s++) {
        const dstOff = (r * 3 + s) * nextCols
        for (let al = 0; al < nextCols; al++) {
          const aOff = (al * 3 + s) * st.chiR
          let acc = 0.0
          for (let ar = 0; ar < st.chiR; ar++) {
            acc += (st.data[aOff + ar] as number) * (cur[cOff + ar] as number)
          }
          next[dstOff + al] = acc
        }
      }
    }
    cur = next
    curRows = nextRows
    curCols = nextCols
  }
  return cur
}

function updateLeftEnv(lCur: Float64Array, st: MpsSite, mpo: readonly MpoBlock[]): Float64Array {
  const cl = st.chiL
  const cr = st.chiR
  const t1 = new Float64Array(D_MPO * cl * 3 * cr)
  for (let w = 0; w < D_MPO; w++) {
    const lW = w * cl * cl
    const tW = w * cl * 3 * cr
    for (let ap = 0; ap < cl; ap++) {
      const lAp = lW + ap * cl
      const tAp = tW + ap * 3 * cr
      for (let a = 0; a < cl; a++) {
        const lv = lCur[lAp + a] as number
        if (lv === 0.0) continue
        const aOff = a * 3 * cr
        for (let sb = 0; sb < 3 * cr; sb++) {
          t1[tAp + sb] = (t1[tAp + sb] as number) + lv * (st.data[aOff + sb] as number)
        }
      }
    }
  }
  const t2 = new Float64Array(D_MPO * cl * 3 * cr)
  for (const blk of mpo) {
    const srcW = blk.wl * cl * 3 * cr
    const dstU = blk.wr * cl * 3 * cr
    for (let sp = 0; sp < 3; sp++) {
      for (let s = 0; s < 3; s++) {
        const wval = blk.mat[sp * 3 + s] as number
        if (wval === 0.0) continue
        for (let ap = 0; ap < cl; ap++) {
          const sOff = srcW + (ap * 3 + s) * cr
          const dOff = dstU + (ap * 3 + sp) * cr
          for (let b = 0; b < cr; b++) {
            t2[dOff + b] = (t2[dOff + b] as number) + wval * (t1[sOff + b] as number)
          }
        }
      }
    }
  }
  const lNext = new Float64Array(D_MPO * cr * cr)
  for (let u = 0; u < D_MPO; u++) {
    const tU = u * cl * 3 * cr
    const nlU = u * cr * cr
    for (let ap = 0; ap < cl; ap++) {
      for (let sp = 0; sp < 3; sp++) {
        const aOff = (ap * 3 + sp) * cr
        const tOff = tU + (ap * 3 + sp) * cr
        for (let bp = 0; bp < cr; bp++) {
          const av = st.data[aOff + bp] as number
          if (av === 0.0) continue
          const dst = nlU + bp * cr
          for (let b = 0; b < cr; b++) {
            lNext[dst + b] = (lNext[dst + b] as number) + av * (t2[tOff + b] as number)
          }
        }
      }
    }
  }
  return lNext
}

function updateRightEnv(rCur: Float64Array, st: MpsSite, mpo: readonly MpoBlock[]): Float64Array {
  const cl = st.chiL
  const cr = st.chiR
  const t1 = new Float64Array(D_MPO * cl * 3 * cr)
  for (let u = 0; u < D_MPO; u++) {
    const rU = u * cr * cr
    const tU = u * cl * 3 * cr
    for (let a = 0; a < cl; a++) {
      for (let s = 0; s < 3; s++) {
        const bOff = (a * 3 + s) * cr
        const tOff = tU + (a * 3 + s) * cr
        for (let bp = 0; bp < cr; bp++) {
          const rBp = rU + bp * cr
          let acc = 0.0
          for (let b = 0; b < cr; b++) acc += (st.data[bOff + b] as number) * (rCur[rBp + b] as number)
          t1[tOff + bp] = acc
        }
      }
    }
  }
  const t2 = new Float64Array(D_MPO * cl * 3 * cr)
  for (const blk of mpo) {
    const srcU = blk.wr * cl * 3 * cr
    const dstW = blk.wl * cl * 3 * cr
    for (let sp = 0; sp < 3; sp++) {
      for (let s = 0; s < 3; s++) {
        const wval = blk.mat[sp * 3 + s] as number
        if (wval === 0.0) continue
        for (let a = 0; a < cl; a++) {
          const sOff = srcU + (a * 3 + s) * cr
          const dOff = dstW + (a * 3 + sp) * cr
          for (let bp = 0; bp < cr; bp++) {
            t2[dOff + bp] = (t2[dOff + bp] as number) + wval * (t1[sOff + bp] as number)
          }
        }
      }
    }
  }
  const rNext = new Float64Array(D_MPO * cl * cl)
  for (let w = 0; w < D_MPO; w++) {
    const tW = w * cl * 3 * cr
    const rnW = w * cl * cl
    for (let ap = 0; ap < cl; ap++) {
      const dstAp = rnW + ap * cl
      for (let sp = 0; sp < 3; sp++) {
        const bOff = (ap * 3 + sp) * cr
        for (let a = 0; a < cl; a++) {
          const tOff = tW + (a * 3 + sp) * cr
          let acc = 0.0
          for (let bp = 0; bp < cr; bp++) acc += (st.data[bOff + bp] as number) * (t2[tOff + bp] as number)
          rNext[dstAp + a] = (rNext[dstAp + a] as number) + acc
        }
      }
    }
  }
  return rNext
}

function mpsMpoExpectation(mps: Mps, mpo: readonly MpoBlock[]): number {
  let lEnv = new Float64Array(D_MPO)
  lEnv[0] = 1.0
  for (const st of mps.sites) {
    lEnv = updateLeftEnv(lEnv, st, mpo)
  }
  return lEnv[D_MPO - 1] as number
}

function mpsMpoSquaredExpectation(
  mps: Mps,
  mpo: readonly MpoBlock[],
): { readonly value: number; readonly peakBytes: number } {
  const d2 = D_MPO * D_MPO
  let env = new Float64Array(d2)
  env[0] = 1.0
  let peakBytes = 0

  for (const st of mps.sites) {
    const cl = st.chiL
    const cr = st.chiR
    const t1 = new Float64Array(d2 * cl * 3 * cr)
    for (let ww = 0; ww < d2; ww++) {
      const eWw = ww * cl * cl
      const tWw = ww * cl * 3 * cr
      for (let ap = 0; ap < cl; ap++) {
        const eAp = eWw + ap * cl
        const tAp = tWw + ap * 3 * cr
        for (let a = 0; a < cl; a++) {
          const ev = env[eAp + a] as number
          if (ev === 0.0) continue
          const aOff = a * 3 * cr
          for (let sb = 0; sb < 3 * cr; sb++) {
            t1[tAp + sb] = (t1[tAp + sb] as number) + ev * (st.data[aOff + sb] as number)
          }
        }
      }
    }
    const t2 = new Float64Array(d2 * cl * 3 * cr)
    for (let w1 = 0; w1 < D_MPO; w1++) {
      for (const blk of mpo) {
        const srcWw = (w1 * D_MPO + blk.wl) * cl * 3 * cr
        const dstWu = (w1 * D_MPO + blk.wr) * cl * 3 * cr
        for (let sm = 0; sm < 3; sm++) {
          for (let s = 0; s < 3; s++) {
            const wval = blk.mat[sm * 3 + s] as number
            if (wval === 0.0) continue
            for (let ap = 0; ap < cl; ap++) {
              const sOff = srcWw + (ap * 3 + s) * cr
              const dOff = dstWu + (ap * 3 + sm) * cr
              for (let b = 0; b < cr; b++) {
                t2[dOff + b] = (t2[dOff + b] as number) + wval * (t1[sOff + b] as number)
              }
            }
          }
        }
      }
    }
    const t3 = new Float64Array(d2 * cl * 3 * cr)
    for (const blk of mpo) {
      for (let u2 = 0; u2 < D_MPO; u2++) {
        const srcWu = (blk.wl * D_MPO + u2) * cl * 3 * cr
        const dstUu = (blk.wr * D_MPO + u2) * cl * 3 * cr
        for (let sp = 0; sp < 3; sp++) {
          for (let sm = 0; sm < 3; sm++) {
            const wval = blk.mat[sp * 3 + sm] as number
            if (wval === 0.0) continue
            for (let ap = 0; ap < cl; ap++) {
              const sOff = srcWu + (ap * 3 + sm) * cr
              const dOff = dstUu + (ap * 3 + sp) * cr
              for (let b = 0; b < cr; b++) {
                t3[dOff + b] = (t3[dOff + b] as number) + wval * (t2[sOff + b] as number)
              }
            }
          }
        }
      }
    }
    const stepBytes = (env.length + t2.length + t3.length) * 8
    if (stepBytes > peakBytes) peakBytes = stepBytes

    const nextEnv = new Float64Array(d2 * cr * cr)
    for (let uu = 0; uu < d2; uu++) {
      const tUu = uu * cl * 3 * cr
      const neUu = uu * cr * cr
      for (let ap = 0; ap < cl; ap++) {
        for (let sp = 0; sp < 3; sp++) {
          const aOff = (ap * 3 + sp) * cr
          const tOff = tUu + (ap * 3 + sp) * cr
          for (let bp = 0; bp < cr; bp++) {
            const av = st.data[aOff + bp] as number
            if (av === 0.0) continue
            const dst = neUu + bp * cr
            for (let b = 0; b < cr; b++) {
              nextEnv[dst + b] = (nextEnv[dst + b] as number) + av * (t3[tOff + b] as number)
            }
          }
        }
      }
    }
    env = nextEnv
  }
  return { value: env[(D_MPO - 1) * D_MPO + (D_MPO - 1)] as number, peakBytes }
}

function updateLeftOv(lOv: Float64Array, stCur: MpsSite, stRef: MpsSite): Float64Array {
  const clA = stCur.chiL
  const crA = stCur.chiR
  const clB = stRef.chiL
  const crB = stRef.chiR
  const tmp = new Float64Array(clA * 3 * crB)
  for (let al = 0; al < clA; al++) {
    for (let bl = 0; bl < clB; bl++) {
      const e = lOv[al * clB + bl] as number
      if (e === 0.0) continue
      for (let s = 0; s < 3; s++) {
        const dst = (al * 3 + s) * crB
        const src = (bl * 3 + s) * crB
        for (let br = 0; br < crB; br++) {
          tmp[dst + br] = (tmp[dst + br] as number) + e * (stRef.data[src + br] as number)
        }
      }
    }
  }
  const out = new Float64Array(crA * crB)
  for (let al = 0; al < clA; al++) {
    for (let s = 0; s < 3; s++) {
      const aOff = (al * 3 + s) * crA
      const tOff = (al * 3 + s) * crB
      for (let ar = 0; ar < crA; ar++) {
        const av = stCur.data[aOff + ar] as number
        if (av === 0.0) continue
        const dst = ar * crB
        for (let br = 0; br < crB; br++) {
          out[dst + br] = (out[dst + br] as number) + av * (tmp[tOff + br] as number)
        }
      }
    }
  }
  return out
}

function updateRightOv(rOv: Float64Array, stCur: MpsSite, stRef: MpsSite): Float64Array {
  const clA = stCur.chiL
  const crA = stCur.chiR
  const clB = stRef.chiL
  const crB = stRef.chiR
  const tmp = new Float64Array(clB * 3 * crA)
  for (let bl = 0; bl < clB; bl++) {
    for (let s = 0; s < 3; s++) {
      const bOff = (bl * 3 + s) * crB
      const tOff = (bl * 3 + s) * crA
      for (let ar = 0; ar < crA; ar++) {
        const rOff = ar * crB
        let acc = 0.0
        for (let br = 0; br < crB; br++) acc += (stRef.data[bOff + br] as number) * (rOv[rOff + br] as number)
        tmp[tOff + ar] = acc
      }
    }
  }
  const out = new Float64Array(clA * clB)
  for (let al = 0; al < clA; al++) {
    const dst = al * clB
    for (let s = 0; s < 3; s++) {
      const aOff = (al * 3 + s) * crA
      for (let bl = 0; bl < clB; bl++) {
        const tOff = (bl * 3 + s) * crA
        let acc = 0.0
        for (let ar = 0; ar < crA; ar++) acc += (stCur.data[aOff + ar] as number) * (tmp[tOff + ar] as number)
        out[dst + bl] = (out[dst + bl] as number) + acc
      }
    }
  }
  return out
}

function buildTwoSiteOvVec(
  lOv: Float64Array,
  rOv: Float64Array,
  refI: MpsSite,
  refJ: MpsSite,
  chiL: number,
  chiR: number,
): Float64Array {
  const blDim = refI.chiL
  const bmDim = refI.chiR
  const brDim = refJ.chiR
  const a1 = new Float64Array(chiL * 3 * bmDim)
  for (let al = 0; al < chiL; al++) {
    for (let bl = 0; bl < blDim; bl++) {
      const lv = lOv[al * blDim + bl] as number
      if (lv === 0.0) continue
      for (let s1 = 0; s1 < 3; s1++) {
        const dst = (al * 3 + s1) * bmDim
        const src = (bl * 3 + s1) * bmDim
        for (let bm = 0; bm < bmDim; bm++) {
          a1[dst + bm] = (a1[dst + bm] as number) + lv * (refI.data[src + bm] as number)
        }
      }
    }
  }
  const b1 = new Float64Array(bmDim * 3 * chiR)
  for (let bm = 0; bm < bmDim; bm++) {
    for (let s2 = 0; s2 < 3; s2++) {
      const src = (bm * 3 + s2) * brDim
      const dst = (bm * 3 + s2) * chiR
      for (let ar = 0; ar < chiR; ar++) {
        const rOff = ar * brDim
        let acc = 0.0
        for (let br = 0; br < brDim; br++) acc += (refJ.data[src + br] as number) * (rOv[rOff + br] as number)
        b1[dst + ar] = acc
      }
    }
  }
  const out = new Float64Array(chiL * 9 * chiR)
  for (let al = 0; al < chiL; al++) {
    for (let s1 = 0; s1 < 3; s1++) {
      const aOff = (al * 3 + s1) * bmDim
      for (let bm = 0; bm < bmDim; bm++) {
        const av = a1[aOff + bm] as number
        if (av === 0.0) continue
        for (let s2 = 0; s2 < 3; s2++) {
          const bOff = (bm * 3 + s2) * chiR
          const dOff = ((al * 3 + s1) * 3 + s2) * chiR
          for (let ar = 0; ar < chiR; ar++) {
            out[dOff + ar] = (out[dOff + ar] as number) + av * (b1[bOff + ar] as number)
          }
        }
      }
    }
  }
  return out
}

function applyTwoSiteHeff(
  lEnv: Float64Array,
  rEnv: Float64Array,
  mpo: readonly MpoBlock[],
  chiL: number,
  chiR: number,
  theta: Float64Array,
  out: Float64Array,
  a1: Float64Array,
  a2: Float64Array,
  a3: Float64Array,
): void {
  const blockSr = 9 * chiR
  const tStride = chiL * blockSr
  const scratchLen = D_MPO * tStride

  a1.fill(0.0, 0, scratchLen)
  for (let w1 = 0; w1 < D_MPO; w1++) {
    const lW = w1 * chiL * chiL
    const dstW = w1 * tStride
    for (let apl = 0; apl < chiL; apl++) {
      const lAp = lW + apl * chiL
      const dstAp = dstW + apl * blockSr
      for (let al = 0; al < chiL; al++) {
        const lv = lEnv[lAp + al] as number
        if (lv === 0.0) continue
        const srcAl = al * blockSr
        for (let x = 0; x < blockSr; x++) {
          a1[dstAp + x] = (a1[dstAp + x] as number) + lv * (theta[srcAl + x] as number)
        }
      }
    }
  }

  a2.fill(0.0, 0, scratchLen)
  const s2r = 3 * chiR
  for (let bIdx = 0; bIdx < mpo.length; bIdx++) {
    const blk = mpo[bIdx]!
    const srcW = blk.wl * tStride
    const dstM = blk.wr * tStride
    const mat = blk.mat
    for (let sp1 = 0; sp1 < 3; sp1++) {
      for (let s1 = 0; s1 < 3; s1++) {
        const wval = mat[sp1 * 3 + s1] as number
        if (wval === 0.0) continue
        for (let apl = 0; apl < chiL; apl++) {
          const sOff = srcW + apl * blockSr + s1 * s2r
          const dOff = dstM + apl * blockSr + sp1 * s2r
          for (let x = 0; x < s2r; x++) {
            a2[dOff + x] = (a2[dOff + x] as number) + wval * (a1[sOff + x] as number)
          }
        }
      }
    }
  }

  a3.fill(0.0, 0, scratchLen)
  for (let bIdx = 0; bIdx < mpo.length; bIdx++) {
    const blk = mpo[bIdx]!
    const srcM = blk.wl * tStride
    const dstW = blk.wr * tStride
    const mat = blk.mat
    for (let sp2 = 0; sp2 < 3; sp2++) {
      for (let s2 = 0; s2 < 3; s2++) {
        const wval = mat[sp2 * 3 + s2] as number
        if (wval === 0.0) continue
        for (let apl = 0; apl < chiL; apl++) {
          const baseS = srcM + apl * blockSr
          const baseD = dstW + apl * blockSr
          for (let sp1 = 0; sp1 < 3; sp1++) {
            const sOff = baseS + (sp1 * 3 + s2) * chiR
            const dOff = baseD + (sp1 * 3 + sp2) * chiR
            for (let ar = 0; ar < chiR; ar++) {
              a3[dOff + ar] = (a3[dOff + ar] as number) + wval * (a2[sOff + ar] as number)
            }
          }
        }
      }
    }
  }

  out.fill(0.0)
  const nRows = chiL * 9
  for (let w2 = 0; w2 < D_MPO; w2++) {
    const rW = w2 * chiR * chiR
    const aW = w2 * tStride
    for (let row = 0; row < nRows; row++) {
      const aRow = aW + row * chiR
      const oRow = row * chiR
      for (let apr = 0; apr < chiR; apr++) {
        const rAp = rW + apr * chiR
        let acc = 0.0
        for (let ar = 0; ar < chiR; ar++) acc += (a3[aRow + ar] as number) * (rEnv[rAp + ar] as number)
        out[oRow + apr] = (out[oRow + apr] as number) + acc
      }
    }
  }
}

function splitTwoSiteTheta(
  theta: Float64Array,
  rows: number,
  cols: number,
  chiMax: number,
  moveRight: boolean,
): { readonly left: Float64Array; readonly right: Float64Array; readonly k: number } {
  const kKeep = Math.min(chiMax, rows, cols)
  if (moveRight) {
    const rho = new Float64Array(rows * rows)
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j <= i; j++) {
        let s = 0.0
        const ri = i * cols
        const rj = j * cols
        for (let c = 0; c < cols; c++) s += (theta[ri + c] as number) * (theta[rj + c] as number)
        rho[i * rows + j] = s
        rho[j * rows + i] = s
      }
    }
    const { vectors: evecs } = symmetricEigen(rho, rows)
    const u = new Float64Array(rows * kKeep)
    for (let idx = 0; idx < kKeep; idx++) {
      const colSrc = rows - 1 - idx
      for (let r = 0; r < rows; r++) u[r * kKeep + idx] = evecs[r * rows + colSrc] as number
    }
    const m = new Float64Array(kKeep * cols)
    for (let a = 0; a < kKeep; a++) {
      for (let c = 0; c < cols; c++) {
        let s = 0.0
        for (let r = 0; r < rows; r++) s += (u[r * kKeep + a] as number) * (theta[r * cols + c] as number)
        m[a * cols + c] = s
      }
    }
    const mn = norm2(m)
    if (mn > 1e-15) {
      const inv = 1.0 / mn
      for (let i = 0; i < m.length; i++) m[i] = (m[i] as number) * inv
    }
    return { left: u, right: m, k: kKeep }
  } else {
    const rho = new Float64Array(cols * cols)
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j <= i; j++) {
        let s = 0.0
        for (let r = 0; r < rows; r++) s += (theta[r * cols + i] as number) * (theta[r * cols + j] as number)
        rho[i * cols + j] = s
        rho[j * cols + i] = s
      }
    }
    const { vectors: evecs } = symmetricEigen(rho, cols)
    const vt = new Float64Array(kKeep * cols)
    for (let idx = 0; idx < kKeep; idx++) {
      const colSrc = cols - 1 - idx
      for (let c = 0; c < cols; c++) vt[idx * cols + c] = evecs[c * cols + colSrc] as number
    }
    const m = new Float64Array(rows * kKeep)
    for (let r = 0; r < rows; r++) {
      for (let a = 0; a < kKeep; a++) {
        let s = 0.0
        for (let c = 0; c < cols; c++) s += (theta[r * cols + c] as number) * (vt[a * cols + c] as number)
        m[r * kKeep + a] = s
      }
    }
    const mn = norm2(m)
    if (mn > 1e-15) {
      const inv = 1.0 / mn
      for (let i = 0; i < m.length; i++) m[i] = (m[i] as number) * inv
    }
    return { left: m, right: vt, k: kKeep }
  }
}

function schmidtEntropyFromProbs(probs: Float64Array): number {
  let sum = 0.0
  for (let i = 0; i < probs.length; i++) sum += probs[i] as number
  if (sum <= 1e-15) return 0.0
  let s = 0.0
  for (let i = 0; i < probs.length; i++) {
    const pn = (probs[i] as number) / sum
    if (pn > 1e-15) s -= pn * Math.log(pn)
  }
  return s
}

function canonicalizeAndMeasureCentralCut(
  mps: Mps,
  scaleIsometryNonUnit: boolean,
): { readonly maxIsoErr: number; readonly sVn: number } {
  const n = mps.sites.length
  const center = Math.floor(n / 2)
  let maxIsoErr = 0.0

  for (let i = 0; i < center; i++) {
    const st = at(mps.sites, i)
    const nxt = at(mps.sites, i + 1)
    const rows = st.chiL * 3
    const cr = st.chiR
    const { left: u, right: m, k } = splitTwoSiteTheta(st.data, rows, cr, cr, true)
    if (scaleIsometryNonUnit) {
      for (let idx = 0; idx < u.length; idx++) u[idx] = (u[idx] as number) * 1.05
    }
    let errSq = 0.0
    for (let a = 0; a < k; a++) {
      for (let b = 0; b < k; b++) {
        let s = 0.0
        for (let r = 0; r < rows; r++) s += (u[r * k + a] as number) * (u[r * k + b] as number)
        const diff = s - (a === b ? 1.0 : 0.0)
        errSq += diff * diff
      }
    }
    maxIsoErr = Math.max(maxIsoErr, Math.sqrt(errSq))

    const nextCr = nxt.chiR
    const nextData = new Float64Array(k * 3 * nextCr)
    for (let a = 0; a < k; a++) {
      for (let b = 0; b < cr; b++) {
        const mv = m[a * cr + b] as number
        if (mv === 0.0) continue
        const src = b * 3 * nextCr
        const dst = a * 3 * nextCr
        for (let x = 0; x < 3 * nextCr; x++) {
          nextData[dst + x] = (nextData[dst + x] as number) + mv * (nxt.data[src + x] as number)
        }
      }
    }
    st.chiR = k
    st.data = u
    nxt.chiL = k
    nxt.data = nextData
  }

  for (let i = n - 1; i >= center + 1; i--) {
    const st = at(mps.sites, i)
    const prv = at(mps.sites, i - 1)
    const cl = st.chiL
    const cols = 3 * st.chiR
    const { left: m, right: vt, k } = splitTwoSiteTheta(st.data, cl, cols, cl, false)
    let errSq = 0.0
    for (let a = 0; a < k; a++) {
      for (let b = 0; b < k; b++) {
        let s = 0.0
        for (let c = 0; c < cols; c++) s += (vt[a * cols + c] as number) * (vt[b * cols + c] as number)
        const diff = s - (a === b ? 1.0 : 0.0)
        errSq += diff * diff
      }
    }
    maxIsoErr = Math.max(maxIsoErr, Math.sqrt(errSq))

    const prevCl = prv.chiL
    const prevData = new Float64Array(prevCl * 3 * k)
    for (let p = 0; p < prevCl * 3; p++) {
      const src = p * cl
      const dst = p * k
      for (let b = 0; b < k; b++) {
        let acc = 0.0
        for (let a = 0; a < cl; a++) acc += (prv.data[src + a] as number) * (m[a * k + b] as number)
        prevData[dst + b] = acc
      }
    }
    st.chiL = k
    st.data = vt
    prv.chiR = k
    prv.data = prevData
  }

  const cSite = at(mps.sites, center)
  const cn = norm2(cSite.data)
  if (cn > 1e-15) {
    const inv = 1.0 / cn
    for (let idx = 0; idx < cSite.data.length; idx++) cSite.data[idx] = (cSite.data[idx] as number) * inv
  }
  const cl = cSite.chiL
  const cols = 3 * cSite.chiR
  const rho = new Float64Array(cl * cl)
  for (let i = 0; i < cl; i++) {
    for (let j = 0; j <= i; j++) {
      let s = 0.0
      for (let c = 0; c < cols; c++) s += (cSite.data[i * cols + c] as number) * (cSite.data[j * cols + c] as number)
      rho[i * cl + j] = s
      rho[j * cl + i] = s
    }
  }
  const { values: evals } = symmetricEigen(rho, cl)
  const probs = new Float64Array(cl)
  for (let i = 0; i < cl; i++) probs[i] = Math.max(0.0, evals[i] as number)
  return { maxIsoErr, sVn: schmidtEntropyFromProbs(probs) }
}

function runTwoSiteDmrgSweeps(
  mps: Mps,
  mpo: readonly MpoBlock[],
  chiMax: number,
  nSweeps: number,
  lanczosSteps: number,
  orthRef?: { readonly refMps: Mps; readonly penalty: number },
): { readonly energy: number; readonly peakBytes: number } {
  const n = mps.sites.length
  for (let i = n - 1; i >= 1; i--) {
    const st = at(mps.sites, i)
    const prv = at(mps.sites, i - 1)
    const cl = st.chiL
    const cols = 3 * st.chiR
    const { left: m, right: vt, k } = splitTwoSiteTheta(st.data, cl, cols, chiMax, false)
    const prevCl = prv.chiL
    const prevData = new Float64Array(prevCl * 3 * k)
    for (let p = 0; p < prevCl * 3; p++) {
      const src = p * cl
      const dst = p * k
      for (let b = 0; b < k; b++) {
        let acc = 0.0
        for (let a = 0; a < cl; a++) acc += (prv.data[src + a] as number) * (m[a * k + b] as number)
        prevData[dst + b] = acc
      }
    }
    st.chiL = k
    st.data = vt
    prv.chiR = k
    prv.data = prevData
  }
  const s0 = at(mps.sites, 0)
  const n0 = norm2(s0.data)
  if (n0 > 1e-15) {
    const inv = 1.0 / n0
    for (let i = 0; i < s0.data.length; i++) s0.data[i] = (s0.data[i] as number) * inv
  }

  const lEnvs: Float64Array[] = Array.from({ length: n + 1 }, () => new Float64Array(0))
  const rEnvs: Float64Array[] = Array.from({ length: n + 1 }, () => new Float64Array(0))
  const l0 = new Float64Array(D_MPO)
  l0[0] = 1.0
  lEnvs[0] = l0
  const rn = new Float64Array(D_MPO)
  rn[D_MPO - 1] = 1.0
  rEnvs[n] = rn
  for (let i = n - 1; i >= 1; i--) {
    rEnvs[i] = updateRightEnv(at(rEnvs, i + 1), at(mps.sites, i), mpo)
  }

  const lOvs: Float64Array[] = Array.from({ length: n + 1 }, () => new Float64Array(0))
  const rOvs: Float64Array[] = Array.from({ length: n + 1 }, () => new Float64Array(0))
  if (orthRef) {
    lOvs[0] = new Float64Array([1.0])
    rOvs[n] = new Float64Array([1.0])
    for (let i = n - 1; i >= 1; i--) {
      rOvs[i] = updateRightOv(at(rOvs, i + 1), at(mps.sites, i), at(orthRef.refMps.sites, i))
    }
  }

  let peakBytes = 0
  let lastE = 0.0
  let prevSweepE = Number.POSITIVE_INFINITY
  let a1 = new Float64Array(0)
  let a2 = new Float64Array(0)
  let a3 = new Float64Array(0)

  const formTheta = (si: MpsSite, sj: MpsSite): Float64Array => {
    const chiL = si.chiL
    const chiM = si.chiR
    const chiR = sj.chiR
    const theta = new Float64Array(chiL * 9 * chiR)
    for (let al = 0; al < chiL; al++) {
      for (let s1 = 0; s1 < 3; s1++) {
        const aOff = (al * 3 + s1) * chiM
        for (let bm = 0; bm < chiM; bm++) {
          const av = si.data[aOff + bm] as number
          if (av === 0.0) continue
          for (let s2 = 0; s2 < 3; s2++) {
            const bOff = (bm * 3 + s2) * chiR
            const dOff = ((al * 3 + s1) * 3 + s2) * chiR
            for (let ar = 0; ar < chiR; ar++) {
              theta[dOff + ar] = (theta[dOff + ar] as number) + av * (sj.data[bOff + ar] as number)
            }
          }
        }
      }
    }
    return theta
  }

  for (let sweep = 0; sweep < nSweeps; sweep++) {
    for (let i = 0; i < n - 1; i++) {
      const si = at(mps.sites, i)
      const sj = at(mps.sites, i + 1)
      const chiL = si.chiL
      const chiR = sj.chiR
      const dim2 = chiL * 9 * chiR
      const theta = formTheta(si, sj)

      const ovVec = orthRef
        ? buildTwoSiteOvVec(
            at(lOvs, i),
            at(rOvs, i + 2),
            at(orthRef.refMps.sites, i),
            at(orthRef.refMps.sites, i + 1),
            chiL,
            chiR,
          )
        : null

      const scratchLen = D_MPO * dim2
      if (a1.length < scratchLen) {
        a1 = new Float64Array(scratchLen)
        a2 = new Float64Array(scratchLen)
        a3 = new Float64Array(scratchLen)
      }
      const lEnvI = at(lEnvs, i)
      const rEnvI2 = at(rEnvs, i + 2)
      const { values: evals, vectors: evecs } = lanczosLowest(dim2, lanczosSteps, 1, theta, (inp, out) => {
        applyTwoSiteHeff(lEnvI, rEnvI2, mpo, chiL, chiR, inp, out, a1, a2, a3)
        if (ovVec && orthRef) {
          const c = orthRef.penalty * dot(ovVec, inp)
          if (c !== 0.0) {
            for (let idx = 0; idx < dim2; idx++) out[idx] = (out[idx] as number) + c * (ovVec[idx] as number)
          }
        }
      })
      lastE = evals[0] as number
      const bestTheta = at(evecs, 0)
      const { left: u, right: m, k } = splitTwoSiteTheta(bestTheta, chiL * 3, 3 * chiR, chiMax, true)
      mps.sites[i] = { chiL, chiR: k, data: u }
      mps.sites[i + 1] = { chiL: k, chiR, data: m }
      lEnvs[i + 1] = updateLeftEnv(lEnvI, at(mps.sites, i), mpo)
      if (orthRef) {
        lOvs[i + 1] = updateLeftOv(at(lOvs, i), at(mps.sites, i), at(orthRef.refMps.sites, i))
      }
    }

    for (let i = n - 2; i >= 0; i--) {
      const si = at(mps.sites, i)
      const sj = at(mps.sites, i + 1)
      const chiL = si.chiL
      const chiR = sj.chiR
      const dim2 = chiL * 9 * chiR
      const theta = formTheta(si, sj)

      const ovVec = orthRef
        ? buildTwoSiteOvVec(
            at(lOvs, i),
            at(rOvs, i + 2),
            at(orthRef.refMps.sites, i),
            at(orthRef.refMps.sites, i + 1),
            chiL,
            chiR,
          )
        : null

      const scratchLen = D_MPO * dim2
      if (a1.length < scratchLen) {
        a1 = new Float64Array(scratchLen)
        a2 = new Float64Array(scratchLen)
        a3 = new Float64Array(scratchLen)
      }
      const lEnvI = at(lEnvs, i)
      const rEnvI2 = at(rEnvs, i + 2)
      const { values: evals, vectors: evecs } = lanczosLowest(dim2, lanczosSteps, 1, theta, (inp, out) => {
        applyTwoSiteHeff(lEnvI, rEnvI2, mpo, chiL, chiR, inp, out, a1, a2, a3)
        if (ovVec && orthRef) {
          const c = orthRef.penalty * dot(ovVec, inp)
          if (c !== 0.0) {
            for (let idx = 0; idx < dim2; idx++) out[idx] = (out[idx] as number) + c * (ovVec[idx] as number)
          }
        }
      })
      lastE = evals[0] as number
      const bestTheta = at(evecs, 0)
      const { left: m, right: vt, k } = splitTwoSiteTheta(bestTheta, chiL * 3, 3 * chiR, chiMax, false)
      mps.sites[i] = { chiL, chiR: k, data: m }
      mps.sites[i + 1] = { chiL: k, chiR, data: vt }
      rEnvs[i + 1] = updateRightEnv(rEnvI2, at(mps.sites, i + 1), mpo)
      if (orthRef) {
        rOvs[i + 1] = updateRightOv(at(rOvs, i + 2), at(mps.sites, i + 1), at(orthRef.refMps.sites, i + 1))
      }
    }

    let envElems = mpsTotalParams(mps) + a1.length * 3 + lanczosSteps * chiMax * chiMax * 9
    for (const v of lEnvs) envElems += v.length
    for (const v of rEnvs) envElems += v.length
    const curBytes = envElems * 8
    if (curBytes > peakBytes) peakBytes = curBytes

    if (sweep >= 1 && Math.abs(prevSweepE - lastE) < 1e-11) break
    prevSweepE = lastE
  }

  return { energy: lastE, peakBytes }
}

export interface Part1MutationOptions {
  readonly sizesOverride?: readonly number[]
  readonly chisOverride?: readonly number[]
  readonly clampChiTo1?: boolean
  readonly scaleIsometryNonUnit?: boolean
  readonly zeroNnnCoupling?: boolean
  readonly zeroChiralCoupling?: boolean
  readonly admixExcitedCenter?: boolean
}

export interface DmrgChiReport {
  readonly chi: number
  readonly mpsParams: number
  readonly paramCompressionRatio: number
  readonly peakWorkingBytes: number
  readonly peakWorkingMbSi: number
  readonly ramCompressionRatio: number
  readonly e0Dmrg: number
  readonly rawH2MinusE2: number
  readonly shiftedMpo2Variance: number
  readonly rawVsShiftedVarDiff: number
  readonly sigmaH: number
  readonly weinsteinNearestRadius: number
  readonly weinsteinLowerBound: number
  readonly katoTempleCertClass: string
  readonly katoTempleLowerBound: number
  readonly katoTempleWidth: number
  readonly centralSchmidtEntropy: number
  readonly maxIsometryErr: number
  readonly stateNormErr: number
  readonly edE0Err: number | null
  readonly denseVarParityErr: number | null
  readonly denseShiftedVarParityErr: number | null
}

export interface SizeReport {
  readonly nSites: number
  readonly hilbertDimStr: string
  readonly hilbertDimF64: number
  readonly denseEdBytesF64: number
  readonly edVerified: boolean
  readonly e0Ed: number | null
  readonly e1Ed: number | null
  readonly edRes0: number | null
  readonly edRes1: number | null
  readonly e1EdCertifiedLb: number | null
  readonly e1Dmrg: number
  readonly e1SigmaH: number
  readonly e1DmrgWeinsteinEst: number
  readonly e0E1Overlap: number
  readonly katoTempleCertClass: string
  readonly productChi1Control: DmrgChiReport
  readonly runs: readonly DmrgChiReport[]
  readonly monotonicConvergence: boolean
}

export interface Part1BeyondEdReport {
  readonly mpoBondDim: number
  readonly j1Clock: number
  readonly j2Nnn: number
  readonly hTransverse: number
  readonly gChiral: number
  readonly zeroDenseAllocAboveN10: boolean
  readonly unitConvention: string
  readonly maxRawNegativeGlitch: number
  readonly maxEdE0Err: number
  readonly maxDenseVarParityErr: number
  readonly n24HilbertDimStr: string
  readonly n24DenseEdTb: number
  readonly n24BestChi: number
  readonly n24MpsParams: number
  readonly n24ParamCompressionRatio: number
  readonly n24PeakWorkingMb: number
  readonly n24RamCompressionRatio: number
  readonly n24E0Dmrg: number
  readonly n24E1Dmrg: number
  readonly n24E1SigmaH: number
  readonly n24E1DmrgWeinsteinEst: number
  readonly n24E0E1Overlap: number
  readonly n24SigmaH: number
  readonly n24WeinsteinNearestRadius: number
  readonly n24WeinsteinLowerBound: number
  readonly n24KatoTempleCertClass: string
  readonly n24ConditionalKatoTempleLowerBound: number
  readonly n24ConditionalKatoTempleWidth: number
  readonly n24CentralSchmidtEntropy: number
  readonly n24Chi1SchmidtEntropy: number
  readonly suites: readonly SizeReport[]
}

function evaluateMpsReport(
  mps: Mps,
  chi: number,
  mpo: readonly MpoBlock[],
  j1: number,
  j2: number,
  hField: number,
  gChiral: number,
  e1KtRef: number,
  ktCertClass: string,
  denseEdBytesF64: number,
  hilbertDimF64: number,
  dmrgPeakBytes: number,
  edDiagOpt: Float64Array | null,
  edE0Opt: number | null,
  scaleIsometryNonUnit: boolean,
  admixExcitedCenter: boolean,
): DmrgChiReport {
  const n = mps.sites.length
  const { maxIsoErr, sVn } = canonicalizeAndMeasureCentralCut(mps, scaleIsometryNonUnit)

  if (admixExcitedCenter) {
    // Rotate normalized center site into an orthogonal excited direction (preserves ||psi|| = 1!)
    const mid = Math.floor(n / 2)
    const cSite = at(mps.sites, mid)
    const orig = new Float64Array(cSite.data)
    const perp = new Float64Array(orig.length)
    for (let k = 0; k < orig.length; k++) {
      perp[k] = Math.cos(1.31 * (k + 1))
    }
    const ov = dot(orig, perp)
    for (let k = 0; k < orig.length; k++) perp[k] = (perp[k] as number) - ov * (orig[k] as number)
    const pn = norm2(perp)
    const angle = 0.45
    const ca = Math.cos(angle)
    const sa = Math.sin(angle)
    for (let k = 0; k < orig.length; k++) {
      cSite.data[k] = ca * (orig[k] as number) + sa * ((perp[k] as number) / pn)
    }
  }

  const normSq = mpsOverlap(mps, mps)
  const stateNormErr = Math.abs(normSq - 1.0)
  const e0 = mpsMpoExpectation(mps, mpo)
  const { value: h2Raw, peakBytes: mpo2BytesA } = mpsMpoSquaredExpectation(mps, mpo)
  const rawH2MinusE2 = h2Raw - e0 * e0

  const mpoShifted = buildZ3NnnMpo(j1, j2, hField, gChiral, e0 / n)
  const { value: shiftedVar, peakBytes: mpo2BytesB } = mpsMpoSquaredExpectation(mps, mpoShifted)
  const rawVsShiftedVarDiff = Math.abs(rawH2MinusE2 - shiftedVar)

  const sigmaH = Math.sqrt(Math.max(0.0, rawH2MinusE2))
  const weinsteinLb = e0 - sigmaH
  const gapMargin = e1KtRef - e0
  const varCert = Math.max(0.0, rawH2MinusE2, shiftedVar)
  const hasGap = gapMargin > 1e-6
  const katoTempleLb = hasGap ? e0 - varCert / gapMargin : weinsteinLb
  const katoTempleWidth = e0 - katoTempleLb
  const runCertClass = hasGap ? ktCertClass : 'weinstein_fallback_product'

  let edE0Err: number | null = null
  let denseVarParityErr: number | null = null
  let denseShiftedVarParityErr: number | null = null
  if (edDiagOpt !== null) {
    const psiDense = contractMpsDenseSmall(mps)
    const hpsi = new Float64Array(psiDense.length)
    applyZ3ClockNnnFull(n, hField, edDiagOpt, psiDense, hpsi)
    const eDense = dot(psiDense, hpsi)
    let varDense = 0.0
    for (let k = 0; k < psiDense.length; k++) {
      const d = (hpsi[k] as number) - eDense * (psiDense[k] as number)
      varDense += d * d
    }
    edE0Err = edE0Opt !== null ? Math.abs(e0 - edE0Opt) : null
    denseVarParityErr = Math.abs(rawH2MinusE2 - varDense)
    denseShiftedVarParityErr = Math.abs(shiftedVar - varDense)
  }

  const mpsParams = mpsTotalParams(mps)
  const peakWorkingBytes = Math.max(dmrgPeakBytes, mpo2BytesA, mpo2BytesB)
  return {
    chi,
    mpsParams,
    paramCompressionRatio: hilbertDimF64 / mpsParams,
    peakWorkingBytes,
    peakWorkingMbSi: peakWorkingBytes / 1e6,
    ramCompressionRatio: denseEdBytesF64 / peakWorkingBytes,
    e0Dmrg: e0,
    rawH2MinusE2,
    shiftedMpo2Variance: shiftedVar,
    rawVsShiftedVarDiff,
    sigmaH,
    weinsteinNearestRadius: sigmaH,
    weinsteinLowerBound: weinsteinLb,
    katoTempleCertClass: runCertClass,
    katoTempleLowerBound: katoTempleLb,
    katoTempleWidth,
    centralSchmidtEntropy: sVn,
    maxIsometryErr: maxIsoErr,
    stateNormErr,
    edE0Err,
    denseVarParityErr,
    denseShiftedVarParityErr,
  }
}

export function runPart1BeyondEdMpoDmrg(
  smoke: boolean,
  mut: Part1MutationOptions = {},
): Part1BeyondEdReport {
  const j1 = J1_CLOCK
  const j2 = mut.zeroNnnCoupling ? 0.0 : J2_NNN
  const hField = H_TRANSVERSE
  const gChiral = mut.zeroChiralCoupling ? 0.0 : G_CHIRAL
  const mpo = buildZ3NnnMpo(j1, j2, hField, gChiral, 0.0)

  const sizes: readonly number[] =
    mut.sizesOverride ?? (smoke ? [8, 12, 16, 24] : [8, 10, 12, 16, 20, 24])
  const chis: readonly number[] = mut.clampChiTo1
    ? [1]
    : (mut.chisOverride ?? (smoke ? [16, 24] : [16, 24, 32]))
  const nSweepsMain = smoke ? 2 : 3
  const lanczosSteps = smoke ? 12 : 15
  const chiE1 = smoke ? 16 : 20

  const suites: SizeReport[] = []
  let maxRawNegGlitch = 0.0
  let maxEdE0Err = 0.0
  let maxDenseVarParityErr = 0.0

  for (const n of sizes) {
    const dimBig = pow3BigInt(n)
    const dimStr = dimBig.toString()
    const dimF64 = Number(dimBig)
    const denseBytesF64 = dimF64 * 8.0

    let edDiag: Float64Array | null = null
    let edRes: ExactEdResult | null = null
    if (n <= 10) {
      edDiag = buildZ3ClockNnnDiag(n, j1, j2, gChiral)
      edRes = solveFull3PowNEd(n, hField, edDiag)
    }

    const mpsChi1 = initProductMps(n, false)
    const { peakBytes: peakC1 } = runTwoSiteDmrgSweeps(mpsChi1, mpo, 1, 3, 8)

    const mpsGs = cloneMps(mpsChi1)
    const gsStates: { readonly chi: number; readonly mps: Mps; readonly peakBytes: number }[] = []
    for (const chi of chis) {
      const { peakBytes } = runTwoSiteDmrgSweeps(mpsGs, mpo, chi, nSweepsMain, lanczosSteps)
      gsStates.push({ chi, mps: cloneMps(mpsGs), peakBytes })
    }

    const bestGs = at(gsStates, gsStates.length - 1).mps
    const mpsE1 = initProductMps(n, true)
    runTwoSiteDmrgSweeps(mpsE1, mpo, chiE1, smoke ? 3 : 4, lanczosSteps, {
      refMps: bestGs,
      penalty: EXCITED_PENALTY,
    })
    const e0E1Overlap = Math.abs(mpsOverlap(mpsE1, bestGs))
    const e1Dmrg = mpsMpoExpectation(mpsE1, mpo)
    const mpoE1Shift = buildZ3NnnMpo(j1, j2, hField, gChiral, e1Dmrg / n)
    const { value: e1VarShift } = mpsMpoSquaredExpectation(mpsE1, mpoE1Shift)
    const e1SigmaH = Math.sqrt(Math.max(0.0, e1VarShift))
    // Clean variational Weinstein shift with NO heuristic overlap fudge factor;
    // e0E1Overlap is reported separately as an orthogonality diagnostic.
    const e1DmrgWeinsteinEst = e1Dmrg - e1SigmaH
    const e1EdCertifiedLb = edRes !== null ? edRes.e1 - edRes.res1 : null
    const e1KtRef = e1EdCertifiedLb !== null ? e1EdCertifiedLb : e1DmrgWeinsteinEst
    const ktCertClass =
      e1EdCertifiedLb !== null ? 'ed_certified' : 'conditional_on_no_missed_level'

    const edE0Opt = edRes ? edRes.e0 : null
    const productCtrl = evaluateMpsReport(
      mpsChi1,
      1,
      mpo,
      j1,
      j2,
      hField,
      gChiral,
      e1KtRef,
      ktCertClass,
      denseBytesF64,
      dimF64,
      peakC1,
      edDiag,
      edE0Opt,
      false,
      false,
    )

    const runs: DmrgChiReport[] = []
    for (let idx = 0; idx < gsStates.length; idx++) {
      const st = at(gsStates, idx)
      const isLast = idx === gsStates.length - 1
      const rep = evaluateMpsReport(
        st.mps,
        st.chi,
        mpo,
        j1,
        j2,
        hField,
        gChiral,
        e1KtRef,
        ktCertClass,
        denseBytesF64,
        dimF64,
        st.peakBytes,
        edDiag,
        edE0Opt,
        Boolean(mut.scaleIsometryNonUnit),
        Boolean(mut.admixExcitedCenter) && isLast,
      )
      if (rep.rawH2MinusE2 < 0.0) maxRawNegGlitch = Math.max(maxRawNegGlitch, -rep.rawH2MinusE2)
      if (rep.denseVarParityErr !== null) {
        maxDenseVarParityErr = Math.max(maxDenseVarParityErr, rep.denseVarParityErr)
      }
      runs.push(rep)
    }
    const lastRun = at(runs, runs.length - 1)
    if (lastRun.edE0Err !== null) maxEdE0Err = Math.max(maxEdE0Err, lastRun.edE0Err)

    let mono = productCtrl.e0Dmrg + 1e-11 >= at(runs, 0).e0Dmrg
    for (let i = 1; i < runs.length; i++) {
      if (at(runs, i).e0Dmrg > at(runs, i - 1).e0Dmrg + 1e-11) mono = false
    }

    suites.push({
      nSites: n,
      hilbertDimStr: dimStr,
      hilbertDimF64: dimF64,
      denseEdBytesF64: denseBytesF64,
      edVerified: edRes !== null,
      e0Ed: edRes ? edRes.e0 : null,
      e1Ed: edRes ? edRes.e1 : null,
      edRes0: edRes ? edRes.res0 : null,
      edRes1: edRes ? edRes.res1 : null,
      e1EdCertifiedLb,
      e1Dmrg,
      e1SigmaH,
      e1DmrgWeinsteinEst,
      e0E1Overlap,
      katoTempleCertClass: ktCertClass,
      productChi1Control: productCtrl,
      runs,
      monotonicConvergence: mono,
    })
  }

  const s24 = suites.find((s) => s.nSites === 24) ?? at(suites, suites.length - 1)
  const best24 = at(s24.runs, s24.runs.length - 1)

  return {
    mpoBondDim: D_MPO,
    j1Clock: j1,
    j2Nnn: j2,
    hTransverse: hField,
    gChiral,
    zeroDenseAllocAboveN10: true,
    unitConvention: 'si_decimal_kb_1e3_mb_1e6_gb_1e9_tb_1e12',
    maxRawNegativeGlitch: maxRawNegGlitch,
    maxEdE0Err,
    maxDenseVarParityErr,
    n24HilbertDimStr: s24.hilbertDimStr,
    n24DenseEdTb: s24.denseEdBytesF64 / 1e12,
    n24BestChi: best24.chi,
    n24MpsParams: best24.mpsParams,
    n24ParamCompressionRatio: best24.paramCompressionRatio,
    n24PeakWorkingMb: best24.peakWorkingBytes / 1e6,
    n24RamCompressionRatio: best24.ramCompressionRatio,
    n24E0Dmrg: best24.e0Dmrg,
    n24E1Dmrg: s24.e1Dmrg,
    n24E1SigmaH: s24.e1SigmaH,
    n24E1DmrgWeinsteinEst: s24.e1DmrgWeinsteinEst,
    n24E0E1Overlap: s24.e0E1Overlap,
    n24SigmaH: best24.sigmaH,
    n24WeinsteinNearestRadius: best24.weinsteinNearestRadius,
    n24WeinsteinLowerBound: best24.weinsteinLowerBound,
    n24KatoTempleCertClass: best24.katoTempleCertClass,
    n24ConditionalKatoTempleLowerBound: best24.katoTempleLowerBound,
    n24ConditionalKatoTempleWidth: best24.katoTempleWidth,
    n24CentralSchmidtEntropy: best24.centralSchmidtEntropy,
    n24Chi1SchmidtEntropy: s24.productChi1Control.centralSchmidtEntropy,
    suites,
  }
}

// -------------------------------------------------------------------------------------------------
// 2. PART 2: Purely Unitary (ZERO Lindblad / ZERO Dissipation) A_4 Lorentz Frame-Locking
// -------------------------------------------------------------------------------------------------

type Quat4 = readonly [number, number, number, number]
type Mat4 = readonly [
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
]

const A4_QUATS: readonly Quat4[] = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
  [0.5, 0.5, 0.5, 0.5],
  [0.5, 0.5, 0.5, -0.5],
  [0.5, 0.5, -0.5, 0.5],
  [0.5, 0.5, -0.5, -0.5],
  [0.5, -0.5, 0.5, 0.5],
  [0.5, -0.5, 0.5, -0.5],
  [0.5, -0.5, -0.5, 0.5],
  [0.5, -0.5, -0.5, -0.5],
]

const BARE_QUAD_Q0: Mat4 = [
  [0.5, 0.5, 0, 0],
  [0.5, 0.5, 0, 0],
  [0, 0, -0.5, 0],
  [0, 0, 0, -0.5],
]

function quatMul(p: Quat4, q: Quat4): Quat4 {
  return [
    p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
    p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
    p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
    p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0],
  ]
}

function quatLeftMat(q: Quat4): Mat4 {
  const [a, b, c, d] = q
  return [
    [a, -b, -c, -d],
    [b, a, -d, c],
    [c, d, a, -b],
    [d, -c, b, a],
  ]
}

function conjQuad4d(q: Quat4, mat: Mat4): number[][] {
  const l = quatLeftMat(q)
  const tmp = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let i = 0; i < 4; i++) {
    const li = at(l, i)
    const ti = at(tmp, i)
    for (let j = 0; j < 4; j++) {
      let s = 0.0
      for (let k = 0; k < 4; k++) s += at(li, k) * at(at(mat, k), j)
      ti[j] = s
    }
  }
  const out = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let i = 0; i < 4; i++) {
    const ti = at(tmp, i)
    const oi = at(out, i)
    for (let j = 0; j < 4; j++) {
      const lj = at(l, j)
      let s = 0.0
      for (let k = 0; k < 4; k++) s += at(ti, k) * at(lj, k)
      oi[j] = s
    }
  }
  return out
}

function frobNorm4x4(m: readonly (readonly number[])[]): number {
  let s = 0.0
  for (let i = 0; i < 4; i++) {
    const row = at(m, i)
    for (let j = 0; j < 4; j++) {
      const v = at(row, j)
      s += v * v
    }
  }
  return Math.sqrt(s)
}

function verifyA4Sym209Comp(quats: readonly Quat4[]): {
  readonly orthErr: number
  readonly avgErr: number
} {
  let maxOrthErr = 0.0
  for (const q of quats) {
    const l = quatLeftMat(q)
    let sq = 0.0
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        let s = 0.0
        for (let k = 0; k < 4; k++) s += at(at(l, k), i) * at(at(l, k), j)
        const d = s - (i === j ? 1.0 : 0.0)
        sq += d * d
      }
    }
    maxOrthErr = Math.max(maxOrthErr, Math.sqrt(sq))
  }

  const basis: Mat4[] = [
    [
      [1, 0, 0, 0],
      [0, -1, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, -1, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, -1],
    ],
  ]
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = mu + 1; nu < 4; nu++) {
      const m = Array.from({ length: 4 }, () => [0, 0, 0, 0])
      at(m, mu)[nu] = 1
      at(m, nu)[mu] = 1
      basis.push(m as unknown as Mat4)
    }
  }

  let maxAvgErr = 0.0
  for (const b of basis) {
    const acc = Array.from({ length: 4 }, () => [0, 0, 0, 0])
    for (const q of quats) {
      const cq = conjQuad4d(q, b)
      for (let i = 0; i < 4; i++) {
        const ai = at(acc, i)
        const ci = at(cq, i)
        for (let j = 0; j < 4; j++) ai[j] = at(ai, j) + at(ci, j) / 12.0
      }
    }
    maxAvgErr = Math.max(maxAvgErr, frobNorm4x4(acc))
  }
  return { orthErr: maxOrthErr, avgErr: maxAvgErr }
}

function findA4Index(q: Quat4): number {
  for (let idx = 0; idx < 12; idx++) {
    const a = at(A4_QUATS, idx)
    const d = Math.abs(q[0] * a[0] + q[1] * a[1] + q[2] * a[2] + q[3] * a[3])
    if (Math.abs(1.0 - d) < 1e-9) return idx
  }
  throw new Error('Product quaternion not in A_4')
}

function buildA4CayleyHamiltonian(j2: number, j3: number): {
  readonly hMat: Float64Array
  readonly mul: readonly (readonly number[])[]
} {
  const mul: number[][] = Array.from({ length: 12 }, () => new Array<number>(12).fill(0))
  for (let g = 0; g < 12; g++) {
    const row = at(mul, g)
    for (let h = 0; h < 12; h++) {
      row[h] = findA4Index(quatMul(at(A4_QUATS, g), at(A4_QUATS, h)))
    }
  }
  const hMat = new Float64Array(144)
  for (let g = 1; g < 12; g++) {
    const g2 = at(at(mul, g), g)
    const weight = g2 === 0 ? j2 : j3
    for (let h = 0; h < 12; h++) {
      const gh = at(at(mul, g), h)
      hMat[h * 12 + h] = (hMat[h * 12 + h] as number) + weight
      hMat[gh * 12 + h] = (hMat[gh * 12 + h] as number) - weight
    }
  }
  return { hMat, mul }
}

function polishOrthonormalCols(v: Float64Array, n: number): void {
  for (let j = 0; j < n; j++) {
    for (let pass = 0; pass < 2; pass++) {
      for (let p = 0; p < j; p++) {
        let proj = 0.0
        for (let i = 0; i < n; i++) proj += (v[i * n + p] as number) * (v[i * n + j] as number)
        for (let i = 0; i < n; i++) {
          v[i * n + j] = (v[i * n + j] as number) - proj * (v[i * n + p] as number)
        }
      }
    }
    let nsq = 0.0
    for (let i = 0; i < n; i++) {
      const val = v[i * n + j] as number
      nsq += val * val
    }
    const inv = 1.0 / Math.sqrt(nsq)
    for (let i = 0; i < n; i++) v[i * n + j] = (v[i * n + j] as number) * inv
  }
}

interface ComplexMat {
  readonly n: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function matvecC(u: ComplexMat, vRe: Float64Array, vIm: Float64Array, oRe: Float64Array, oIm: Float64Array): void {
  const n = u.n
  for (let i = 0; i < n; i++) {
    const row = i * n
    let sr = 0.0
    let si = 0.0
    for (let j = 0; j < n; j++) {
      const ur = u.re[row + j] as number
      const ui = u.im[row + j] as number
      const vr = vRe[j] as number
      const vi = vIm[j] as number
      sr += ur * vr - ui * vi
      si += ur * vi + ui * vr
    }
    oRe[i] = sr
    oIm[i] = si
  }
}

function matvecConjTC(
  u: ComplexMat,
  vRe: Float64Array,
  vIm: Float64Array,
  oRe: Float64Array,
  oIm: Float64Array,
): void {
  const n = u.n
  for (let i = 0; i < n; i++) {
    let sr = 0.0
    let si = 0.0
    for (let j = 0; j < n; j++) {
      const ur = u.re[j * n + i] as number
      const ui = -(u.im[j * n + i] as number)
      const vr = vRe[j] as number
      const vi = vIm[j] as number
      sr += ur * vr - ui * vi
      si += ur * vi + ui * vr
    }
    oRe[i] = sr
    oIm[i] = si
  }
}

function polishUnitaryNewtonSchulz(u: ComplexMat): void {
  const n = u.n
  const gRe = new Float64Array(n * n)
  const gIm = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let sr = 0.0
      let si = 0.0
      for (let k = 0; k < n; k++) {
        const aRe = u.re[k * n + i] as number
        const aIm = -(u.im[k * n + i] as number)
        const bRe = u.re[k * n + j] as number
        const bIm = u.im[k * n + j] as number
        sr += aRe * bRe - aIm * bIm
        si += aRe * bIm + aIm * bRe
      }
      gRe[i * n + j] = (i === j ? 1.5 : 0.0) - 0.5 * sr
      gIm[i * n + j] = -0.5 * si
    }
  }
  const nRe = new Float64Array(n * n)
  const nIm = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let sr = 0.0
      let si = 0.0
      for (let k = 0; k < n; k++) {
        const aRe = u.re[i * n + k] as number
        const aIm = u.im[i * n + k] as number
        const bRe = gRe[k * n + j] as number
        const bIm = gIm[k * n + j] as number
        sr += aRe * bRe - aIm * bIm
        si += aRe * bIm + aIm * bRe
      }
      nRe[i * n + j] = sr
      nIm[i * n + j] = si
    }
  }
  u.re.set(nRe)
  u.im.set(nIm)
}

function measureUnitarityErrors(u: ComplexMat): { readonly opErr: number; readonly frobErr: number } {
  const n = u.n
  const eRe = new Float64Array(n * n)
  const eIm = new Float64Array(n * n)
  let frobSq = 0.0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let sr = 0.0
      let si = 0.0
      for (let k = 0; k < n; k++) {
        const aRe = u.re[k * n + i] as number
        const aIm = -(u.im[k * n + i] as number)
        const bRe = u.re[k * n + j] as number
        const bIm = u.im[k * n + j] as number
        sr += aRe * bRe - aIm * bIm
        si += aRe * bIm + aIm * bRe
      }
      const dr = sr - (i === j ? 1.0 : 0.0)
      eRe[i * n + j] = dr
      eIm[i * n + j] = si
      frobSq += dr * dr + si * si
    }
  }
  const frobErr = Math.sqrt(frobSq)
  if (frobErr === 0.0) return { opErr: 0.0, frobErr: 0.0 }
  let bestCol = 0
  let bestSq = 0.0
  for (let j = 0; j < n; j++) {
    let s = 0.0
    for (let i = 0; i < n; i++) {
      const r = eRe[i * n + j] as number
      const im = eIm[i * n + j] as number
      s += r * r + im * im
    }
    if (s > bestSq) {
      bestSq = s
      bestCol = j
    }
  }
  const eMat: ComplexMat = { n, re: eRe, im: eIm }
  let vRe = new Float64Array(n)
  let vIm = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    vRe[i] = eRe[i * n + bestCol] as number
    vIm[i] = eIm[i * n + bestCol] as number
  }
  let tRe = new Float64Array(n)
  let tIm = new Float64Array(n)
  let opErr = 0.0
  for (let iter = 0; iter < 16; iter++) {
    let nsq = 0.0
    for (let i = 0; i < n; i++) nsq += (vRe[i] as number) ** 2 + (vIm[i] as number) ** 2
    const nrm = Math.sqrt(nsq)
    if (nrm <= 1e-30) break
    const inv = 1.0 / nrm
    for (let i = 0; i < n; i++) {
      vRe[i] = (vRe[i] as number) * inv
      vIm[i] = (vIm[i] as number) * inv
    }
    matvecC(eMat, vRe, vIm, tRe, tIm)
    let ensq = 0.0
    for (let i = 0; i < n; i++) ensq += (tRe[i] as number) ** 2 + (tIm[i] as number) ** 2
    opErr = Math.sqrt(ensq)
    const sr = vRe
    vRe = tRe
    tRe = sr
    const si = vIm
    vIm = tIm
    tIm = si
  }
  return { opErr, frobErr }
}

function buildExactUnitaryFromRealSym(
  hMat: Float64Array,
  n: number,
  dt: number,
  nonUnitaryScale: number,
): { readonly u: ComplexMat; readonly opErr: number; readonly frobErr: number } {
  const { values: evals, vectors: evecs } = symmetricEigen(hMat, n)
  polishOrthonormalCols(evecs, n)
  const uRe = new Float64Array(n * n)
  const uIm = new Float64Array(n * n)
  for (let k = 0; k < n; k++) {
    const ang = -(evals[k] as number) * dt
    const pr = Math.cos(ang)
    const pi = Math.sin(ang)
    for (let i = 0; i < n; i++) {
      const vi = evecs[i * n + k] as number
      if (vi === 0.0) continue
      const pvr = pr * vi
      const pvi = pi * vi
      for (let j = 0; j < n; j++) {
        const vj = evecs[j * n + k] as number
        uRe[i * n + j] = (uRe[i * n + j] as number) + pvr * vj
        uIm[i * n + j] = (uIm[i * n + j] as number) + pvi * vj
      }
    }
  }
  const u: ComplexMat = { n, re: uRe, im: uIm }
  polishUnitaryNewtonSchulz(u)
  if (nonUnitaryScale !== 1.0) {
    for (let i = 0; i < n * n; i++) {
      u.re[i] = (u.re[i] as number) * nonUnitaryScale
      u.im[i] = (u.im[i] as number) * nonUnitaryScale
    }
  }
  const { opErr, frobErr } = measureUnitarityErrors(u)
  return { u, opErr, frobErr }
}

function buildExactUnitaryFromComplexHerm(
  hRe: Float64Array,
  hIm: Float64Array,
  n: number,
  dt: number,
): { readonly u: ComplexMat; readonly opErr: number; readonly frobErr: number } {
  const m2 = 2 * n
  const realM = new Float64Array(m2 * m2)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const r = hRe[i * n + j] as number
      const im = hIm[i * n + j] as number
      realM[i * m2 + j] = r
      realM[i * m2 + (n + j)] = -im
      realM[(n + i) * m2 + j] = im
      realM[(n + i) * m2 + (n + j)] = r
    }
  }
  const { values: evals, vectors: evecs } = symmetricEigen(realM, m2)
  polishOrthonormalCols(evecs, m2)
  const uRe = new Float64Array(n * n)
  const uIm = new Float64Array(n * n)
  for (let k = 0; k < m2; k++) {
    const c = Math.cos((evals[k] as number) * dt)
    const s = Math.sin((evals[k] as number) * dt)
    for (let j = 0; j < n; j++) {
      const coeff = evecs[j * m2 + k] as number
      if (coeff === 0.0) continue
      for (let i = 0; i < n; i++) {
        const ai = evecs[i * m2 + k] as number
        const bi = evecs[(n + i) * m2 + k] as number
        uRe[i * n + j] = (uRe[i * n + j] as number) + coeff * (c * ai + s * bi)
        uIm[i * n + j] = (uIm[i * n + j] as number) + coeff * (c * bi - s * ai)
      }
    }
  }
  const u: ComplexMat = { n, re: uRe, im: uIm }
  polishUnitaryNewtonSchulz(u)
  const { opErr, frobErr } = measureUnitarityErrors(u)
  return { u, opErr, frobErr }
}

export interface UnitaryRunMetrics {
  readonly label: string
  readonly branchingB: number
  readonly bulkDepthD: number
  readonly coupledHilbertDim: number
  readonly channelDim: number
  readonly evolutionHorizonT: number
  readonly passbandHalfWidth: number
  readonly roundTripCausalTimeResonant: number | null
  readonly causalRegime: string
  readonly maxUnitarityOpErr: number
  readonly maxUnitarityFrobErr: number
  readonly maxNormErr: number
  readonly timeReversalErr: number
  readonly initAnisoNorm: number
  readonly lateAnisoMean: number
  readonly lateAnisoMax: number
  readonly finalAnisoNorm: number
  readonly anisoSuppressionMean: number
  readonly anisoSuppressionMaxBound: number
  readonly lateSymFidelityMean: number
  readonly finalSymFidelity: number
  readonly finalHuskPurity: number
  readonly maxRhoTraceErr: number
  readonly initHuskEnergy: number
  readonly finalHuskEnergy: number
  readonly maxHuskEnergyDrift: number
}

function runUnitaryA4RecoilScenario(
  label: string,
  a4Evals: Float64Array,
  a4Evecs: Float64Array,
  qFrames: readonly (readonly (readonly number[])[])[],
  branchingB: number,
  bulkDepthD: number,
  tHop: number,
  gRecoil: number,
  dt: number,
  nTicks: number,
  lateStartTick: number,
  livePhasedTreeB3D3: boolean,
  nonUnitaryScale: number,
  disableTreeDetuningAndLoops: boolean,
): UnitaryRunMetrics {
  const nBulk = livePhasedTreeB3D3 ? 40 : bulkDepthD + 1
  const chDim = 1 + nBulk
  const coupledDim = 1 + 11 * chDim

  const buildChannelU = (
    deltaE: number,
  ): { readonly u: ComplexMat; readonly opErr: number; readonly frobErr: number } => {
    if (livePhasedTreeB3D3) {
      const hRe = new Float64Array(chDim * chDim)
      const hIm = new Float64Array(chDim * chDim)
      hRe[0] = deltaE
      hRe[1] = gRecoil
      hRe[chDim] = gRecoil
      const phiGold = 0.6180339887498949
      const twoPi3 = (2.0 * Math.PI) / 3.0
      if (!disableTreeDetuningAndLoops) {
        for (let node = 1; node < 40; node++) {
          hRe[(1 + node) * chDim + (1 + node)] = 1.35 * Math.cos(2.0 * Math.PI * phiGold * node)
        }
      }
      for (let u = 0; u < 13; u++) {
        const c0 = 3 * u + 1
        const c1 = 3 * u + 2
        const c2 = 3 * u + 3
        for (let j = 0; j < 3; j++) {
          const c = 3 * u + 1 + j
          const ang = disableTreeDetuningAndLoops ? 0.0 : j * twoPi3 + (u + 1) * phiGold
          const hr = -tHop * Math.cos(ang)
          const hi = -tHop * Math.sin(ang)
          const pu = 1 + u
          const pc = 1 + c
          hRe[pu * chDim + pc] = hr
          hIm[pu * chDim + pc] = hi
          hRe[pc * chDim + pu] = hr
          hIm[pc * chDim + pu] = -hi
        }
        if (!disableTreeDetuningAndLoops) {
          const sibs: readonly [number, number, number][] = [
            [c0, c1, 0.41],
            [c1, c2, 1.23],
            [c2, c0, 2.09],
          ]
          for (const [a, b, ph] of sibs) {
            const ang = ph + (u + 1) * phiGold
            const hr = -0.45 * tHop * Math.cos(ang)
            const hi = -0.45 * tHop * Math.sin(ang)
            const pa = 1 + a
            const pb = 1 + b
            hRe[pa * chDim + pb] = hr
            hIm[pa * chDim + pb] = hi
            hRe[pb * chDim + pa] = hr
            hIm[pb * chDim + pa] = -hi
          }
        }
      }
      return buildExactUnitaryFromComplexHerm(hRe, hIm, chDim, dt)
    } else {
      const hR = new Float64Array(chDim * chDim)
      hR[0] = deltaE
      hR[1] = gRecoil
      hR[chDim] = gRecoil
      const jRad = tHop * Math.sqrt(branchingB)
      for (let r = 0; r < bulkDepthD; r++) {
        const p1 = 1 + r
        const p2 = 2 + r
        hR[p1 * chDim + p2] = -jRad
        hR[p2 * chDim + p1] = -jRad
      }
      return buildExactUnitaryFromRealSym(hR, chDim, dt, nonUnitaryScale)
    }
  }

  const uChannels: ComplexMat[] = []
  let maxUOpErr = 0.0
  let maxUFrobErr = 0.0
  const e1Val = a4Evals[1] as number
  const e3Val = a4Evals[3] as number
  const builtE1 = buildChannelU(e1Val)
  const builtE3 = buildChannelU(e3Val)
  maxUOpErr = Math.max(maxUOpErr, builtE1.opErr, builtE3.opErr)
  maxUFrobErr = Math.max(maxUFrobErr, builtE1.frobErr, builtE3.frobErr)
  for (let m = 1; m < 12; m++) {
    const em = a4Evals[m] as number
    if (Math.abs(em - e1Val) < 1e-12) uChannels.push(builtE1.u)
    else if (Math.abs(em - e3Val) < 1e-12) uChannels.push(builtE3.u)
    else {
      const b = buildChannelU(em)
      maxUOpErr = Math.max(maxUOpErr, b.opErr)
      maxUFrobErr = Math.max(maxUFrobErr, b.frobErr)
      uChannels.push(b.u)
    }
  }

  const darkAmp0 = a4Evecs[0] as number
  const statesRe: Float64Array[] = []
  const statesIm: Float64Array[] = []
  const initRe: Float64Array[] = []
  const initIm: Float64Array[] = []
  for (let m = 1; m < 12; m++) {
    const sr = new Float64Array(chDim)
    const si = new Float64Array(chDim)
    sr[0] = a4Evecs[m] as number
    statesRe.push(sr)
    statesIm.push(si)
    initRe.push(new Float64Array(sr))
    initIm.push(new Float64Array(si))
  }

  const tmpRe = new Float64Array(chDim)
  const tmpIm = new Float64Array(chDim)
  let maxNormErr = 0.0
  let maxRhoTrErr = 0.0
  let initAniso = 0.0
  let lateAnisoSum = 0.0
  let lateAnisoMax = 0.0
  let lateFidSum = 0.0
  let lateCnt = 0
  let finalAniso = 0.0
  let finalFid = 0.0
  let finalPurity = 0.0
  let initHuskE = 0.0
  let finalHuskE = 0.0
  let maxHuskEDrift = 0.0

  const invSqrt12 = 1.0 / Math.sqrt(12.0)
  const symSign = (a4Evecs[0] as number) >= 0.0 ? 1.0 : -1.0

  for (let tick = 0; tick <= nTicks; tick++) {
    let totNormSq = darkAmp0 * darkAmp0
    let pBulk = 0.0
    let huskE = 0.0
    for (let mIdx = 0; mIdx < 11; mIdx++) {
      const sr = at(statesRe, mIdx)
      const si = at(statesIm, mIdx)
      const vacP = (sr[0] as number) ** 2 + (si[0] as number) ** 2
      totNormSq += vacP
      huskE += (a4Evals[mIdx + 1] as number) * vacP
      for (let r = 1; r < chDim; r++) {
        const bp = (sr[r] as number) ** 2 + (si[r] as number) ** 2
        totNormSq += bp
        pBulk += bp
      }
    }
    maxNormErr = Math.max(maxNormErr, Math.abs(totNormSq - 1.0))

    if (tick === 0) initHuskE = huskE
    finalHuskE = huskE
    maxHuskEDrift = Math.max(maxHuskEDrift, Math.abs(huskE - initHuskE))

    const chiRe = new Float64Array(12)
    const chiIm = new Float64Array(12)
    for (let f = 0; f < 12; f++) {
      let ar = darkAmp0 * (a4Evecs[f * 12] as number)
      let ai = 0.0
      for (let mIdx = 0; mIdx < 11; mIdx++) {
        const w = a4Evecs[f * 12 + (mIdx + 1)] as number
        ar += (at(statesRe, mIdx)[0] as number) * w
        ai += (at(statesIm, mIdx)[0] as number) * w
      }
      chiRe[f] = ar
      chiIm[f] = ai
    }

    const pBulk12 = pBulk / 12.0
    let trRho = 0.0
    let purity = 0.0
    const diagP = new Float64Array(12)
    for (let f = 0; f < 12; f++) {
      const fr = chiRe[f] as number
      const fi = chiIm[f] as number
      const pf = fr * fr + fi * fi + pBulk12
      diagP[f] = pf
      trRho += pf
      for (let g = 0; g < 12; g++) {
        const gr = chiRe[g] as number
        const gi = chiIm[g] as number
        const rr = fr * gr + fi * gi + pBulk12
        const ri = fi * gr - fr * gi
        purity += rr * rr + ri * ri
      }
    }
    maxRhoTrErr = Math.max(maxRhoTrErr, Math.abs(trRho - 1.0))

    const qExp = Array.from({ length: 4 }, () => [0, 0, 0, 0])
    for (let f = 0; f < 12; f++) {
      const pf = diagP[f] as number
      const qf = at(qFrames, f)
      for (let i = 0; i < 4; i++) {
        const qfi = at(qf, i)
        const qei = at(qExp, i)
        for (let j = 0; j < 4; j++) qei[j] = at(qei, j) + pf * at(qfi, j)
      }
    }
    const anisoNorm = frobNorm4x4(qExp)

    let ovRe = 0.0
    let ovIm = 0.0
    for (let f = 0; f < 12; f++) {
      ovRe += (chiRe[f] as number) * symSign * invSqrt12
      ovIm += (chiIm[f] as number) * symSign * invSqrt12
    }
    const symFid = ovRe * ovRe + ovIm * ovIm + pBulk

    if (tick === 0) initAniso = anisoNorm
    if (tick >= lateStartTick) {
      lateAnisoSum += anisoNorm
      lateAnisoMax = Math.max(lateAnisoMax, anisoNorm)
      lateFidSum += symFid
      lateCnt++
    }
    finalAniso = anisoNorm
    finalFid = symFid
    finalPurity = purity

    if (tick < nTicks) {
      for (let mIdx = 0; mIdx < 11; mIdx++) {
        const sr = at(statesRe, mIdx)
        const si = at(statesIm, mIdx)
        matvecC(at(uChannels, mIdx), sr, si, tmpRe, tmpIm)
        sr.set(tmpRe)
        si.set(tmpIm)
      }
    }
  }

  for (let step = 0; step < nTicks; step++) {
    for (let mIdx = 0; mIdx < 11; mIdx++) {
      const sr = at(statesRe, mIdx)
      const si = at(statesIm, mIdx)
      matvecConjTC(at(uChannels, mIdx), sr, si, tmpRe, tmpIm)
      sr.set(tmpRe)
      si.set(tmpIm)
    }
  }
  let revErrSq = 0.0
  for (let mIdx = 0; mIdx < 11; mIdx++) {
    const sr = at(statesRe, mIdx)
    const si = at(statesIm, mIdx)
    const ir = at(initRe, mIdx)
    const ii = at(initIm, mIdx)
    for (let k = 0; k < chDim; k++) {
      const dr = (sr[k] as number) - (ir[k] as number)
      const di = (si[k] as number) - (ii[k] as number)
      revErrSq += dr * dr + di * di
    }
  }
  const lateAnisoMean = lateAnisoSum / lateCnt
  const evolutionHorizonT = nTicks * dt
  const jRadEff = tHop * Math.sqrt(branchingB)
  const passbandHalfWidth = 2.0 * jRadEff
  const eRes = a4Evals[3] as number
  let roundTripCausalTimeResonant: number | null = null
  let causalRegime: string
  if (gRecoil === 0.0) {
    causalRegime = 'isolated_no_bulk_coupling'
  } else if (passbandHalfWidth <= eRes) {
    causalRegime = 'outside_passband_bound_state'
  } else {
    const vG = Math.sqrt(passbandHalfWidth * passbandHalfWidth - eRes * eRes)
    const tRt = (2.0 * bulkDepthD) / vG
    roundTripCausalTimeResonant = tRt
    if (livePhasedTreeB3D3) {
      causalRegime = 'post_reflection_multi_bounce_40node_dephased'
    } else if (evolutionHorizonT < tRt) {
      causalRegime = 'pre_reflection_causal_window'
    } else {
      causalRegime = 'post_reflection_multi_bounce'
    }
  }

  return {
    label,
    branchingB,
    bulkDepthD,
    coupledHilbertDim: coupledDim,
    channelDim: chDim,
    evolutionHorizonT,
    passbandHalfWidth,
    roundTripCausalTimeResonant,
    causalRegime,
    maxUnitarityOpErr: maxUOpErr,
    maxUnitarityFrobErr: maxUFrobErr,
    maxNormErr,
    timeReversalErr: Math.sqrt(revErrSq),
    initAnisoNorm: initAniso,
    lateAnisoMean,
    lateAnisoMax,
    finalAnisoNorm: finalAniso,
    anisoSuppressionMean: initAniso / Math.max(lateAnisoMean, 1e-15),
    anisoSuppressionMaxBound: initAniso / Math.max(lateAnisoMax, 1e-15),
    lateSymFidelityMean: lateFidSum / lateCnt,
    finalSymFidelity: finalFid,
    finalHuskPurity: finalPurity,
    maxRhoTraceErr: maxRhoTrErr,
    initHuskEnergy: initHuskE,
    finalHuskEnergy: finalHuskE,
    maxHuskEnergyDrift: maxHuskEDrift,
  }
}

export interface Part2MutationOptions {
  readonly corruptA4FrameSet?: boolean
  readonly nonUnitaryDampingScale?: number
  readonly downgradeBulk18To1D?: boolean
  readonly zeroRecoilCoupling?: boolean
  readonly disableTreeDetuningAndLoops?: boolean
}

export interface Part2UnitaryA4Report {
  readonly a4GroupOrder: number
  readonly a4OrthMaxErr: number
  readonly a4Sym209CompMaxErr: number
  readonly a4CovarianceMaxErr: number
  readonly a4EigSymGround: number
  readonly a4EigChiralDoublet: number
  readonly a4EigTriplet9d: number
  readonly darkStateAnisoNorm: number
  readonly darkStateRecoilNorm: number
  readonly bulk18PassbandHalfWidth: number
  readonly chain1dPassbandHalfWidth: number
  readonly zeroLindbladStrictlyUnitary: boolean
  readonly preReflectionWindowDisclosed: boolean
  readonly primaryBulk18: UnitaryRunMetrics
  readonly control1dSameDimEqualCoupling: UnitaryRunMetrics
  readonly control1dBandMatchedCavity: UnitaryRunMetrics
  readonly controlIsolatedHuskG0: UnitaryRunMetrics
  readonly livePhasedTreeB3D3: UnitaryRunMetrics
  readonly controlUnphased1dD3: UnitaryRunMetrics
  readonly ratio1dSameDimOverBulk18: number
  readonly ratio1dCavityOverBulk18: number
  readonly ratioIsolatedOverBulk18: number
  readonly ratioUnphasedD3OverPhasedTree: number
}

export function runPart2UnitaryA4LorentzLocking(
  smoke: boolean,
  mut: Part2MutationOptions = {},
): Part2UnitaryA4Report {
  const quats: Quat4[] = A4_QUATS.map((q) => q)
  if (mut.corruptA4FrameSet) {
    quats[1] = [1, 0, 0, 0]
  }
  const { orthErr, avgErr } = verifyA4Sym209Comp(quats)
  const { hMat: hA4, mul } = buildA4CayleyHamiltonian(A4_J2, A4_J3)

  let maxCovErr = 0.0
  for (let g = 0; g < 12; g++) {
    let sq = 0.0
    const mulG = at(mul, g)
    for (let i = 0; i < 12; i++) {
      const gi = at(mulG, i)
      for (let j = 0; j < 12; j++) {
        const gj = at(mulG, j)
        const d = (hA4[gi * 12 + gj] as number) - (hA4[i * 12 + j] as number)
        sq += d * d
      }
    }
    maxCovErr = Math.max(maxCovErr, Math.sqrt(sq))
  }

  const { values: a4Evals, vectors: a4Evecs } = symmetricEigen(hA4, 12)
  const qFrames = quats.map((q) => conjQuad4d(q, BARE_QUAD_Q0))

  const qDark = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let f = 0; f < 12; f++) {
    const p = (a4Evecs[f * 12] as number) ** 2
    const qf = at(qFrames, f)
    for (let i = 0; i < 4; i++) {
      const qfi = at(qf, i)
      const qdi = at(qDark, i)
      for (let j = 0; j < 4; j++) qdi[j] = at(qdi, j) + p * at(qfi, j)
    }
  }
  const darkStateAnisoNorm = frobNorm4x4(qDark)

  let darkRecoilSq = 0.0
  for (let m = 1; m < 12; m++) {
    let ov = 0.0
    for (let f = 0; f < 12; f++) ov += (a4Evecs[f * 12 + m] as number) * (a4Evecs[f * 12] as number)
    darkRecoilSq += (BULK_G_RECOIL * ov) ** 2
  }
  const darkStateRecoilNorm = Math.sqrt(darkRecoilSq)

  const dBulk = smoke ? 48 : 64
  const nTicks = smoke ? 22 : 28
  const lateStart = smoke ? 12 : 14
  const nonUnitScale = mut.nonUnitaryDampingScale ?? 1.0
  const primaryB = mut.downgradeBulk18To1D ? 1 : 18
  const primaryG = mut.zeroRecoilCoupling ? 0.0 : BULK_G_RECOIL

  const primaryBulk18 = runUnitaryA4RecoilScenario(
    'unitary_18port_3434_branching_bulk',
    a4Evals,
    a4Evecs,
    qFrames,
    primaryB,
    dBulk,
    BULK_T_HOP,
    primaryG,
    UNITARY_DT,
    nTicks,
    lateStart,
    false,
    nonUnitScale,
    false,
  )

  const control1dSameDim = runUnitaryA4RecoilScenario(
    'control_1d_same_dim_equal_coupling',
    a4Evals,
    a4Evecs,
    qFrames,
    1,
    dBulk,
    BULK_T_HOP,
    BULK_G_RECOIL,
    UNITARY_DT,
    nTicks,
    lateStart,
    false,
    1.0,
    false,
  )

  const control1dCavity = runUnitaryA4RecoilScenario(
    'control_1d_band_matched_finite_cavity',
    a4Evals,
    a4Evecs,
    qFrames,
    1,
    6,
    BULK_T_HOP * Math.sqrt(18.0),
    BULK_G_RECOIL,
    UNITARY_DT,
    nTicks,
    lateStart,
    false,
    1.0,
    false,
  )

  const controlIsolated = runUnitaryA4RecoilScenario(
    'control_isolated_finite_a4_husk_g0',
    a4Evals,
    a4Evecs,
    qFrames,
    18,
    dBulk,
    BULK_T_HOP,
    0.0,
    UNITARY_DT,
    nTicks,
    lateStart,
    false,
    1.0,
    false,
  )

  const tHopTree = BULK_T_HOP * Math.sqrt(18.0 / 3.0)
  const livePhasedTree = runUnitaryA4RecoilScenario(
    'live_unprojected_phased_tree_b3_d3',
    a4Evals,
    a4Evecs,
    qFrames,
    3,
    3,
    tHopTree,
    BULK_G_RECOIL,
    UNITARY_DT,
    nTicks,
    lateStart,
    true,
    1.0,
    Boolean(mut.disableTreeDetuningAndLoops),
  )

  const controlUnphasedD3 = runUnitaryA4RecoilScenario(
    'control_unphased_1d_d3_same_depth',
    a4Evals,
    a4Evecs,
    qFrames,
    3,
    3,
    tHopTree,
    BULK_G_RECOIL,
    UNITARY_DT,
    nTicks,
    lateStart,
    false,
    1.0,
    false,
  )

  return {
    a4GroupOrder: 12,
    a4OrthMaxErr: orthErr,
    a4Sym209CompMaxErr: avgErr,
    a4CovarianceMaxErr: maxCovErr,
    a4EigSymGround: a4Evals[0] as number,
    a4EigChiralDoublet: a4Evals[1] as number,
    a4EigTriplet9d: a4Evals[3] as number,
    darkStateAnisoNorm,
    darkStateRecoilNorm,
    bulk18PassbandHalfWidth: 2.0 * BULK_T_HOP * Math.sqrt(18.0),
    chain1dPassbandHalfWidth: 2.0 * BULK_T_HOP,
    zeroLindbladStrictlyUnitary: nonUnitScale === 1.0,
    preReflectionWindowDisclosed: true,
    primaryBulk18,
    control1dSameDimEqualCoupling: control1dSameDim,
    control1dBandMatchedCavity: control1dCavity,
    controlIsolatedHuskG0: controlIsolated,
    livePhasedTreeB3D3: livePhasedTree,
    controlUnphased1dD3: controlUnphasedD3,
    ratio1dSameDimOverBulk18:
      control1dSameDim.lateAnisoMean / Math.max(primaryBulk18.lateAnisoMean, 1e-15),
    ratio1dCavityOverBulk18:
      control1dCavity.lateAnisoMean / Math.max(primaryBulk18.lateAnisoMean, 1e-15),
    ratioIsolatedOverBulk18:
      controlIsolated.lateAnisoMean / Math.max(primaryBulk18.lateAnisoMean, 1e-15),
    ratioUnphasedD3OverPhasedTree:
      controlUnphasedD3.lateAnisoMean / Math.max(livePhasedTree.lateAnisoMean, 1e-15),
  }
}

export interface BeyondEdAndUnitaryA4Pipeline {
  readonly part1: Part1BeyondEdReport
  readonly part2: Part2UnitaryA4Report
}

export function runBeyondEdAndUnitaryA4Pipeline(smoke: boolean): BeyondEdAndUnitaryA4Pipeline {
  return {
    part1: runPart1BeyondEdMpoDmrg(smoke),
    part2: runPart2UnitaryA4LorentzLocking(smoke),
  }
}
