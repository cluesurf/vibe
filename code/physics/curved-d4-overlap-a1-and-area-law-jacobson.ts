// =================================================================================================
// DIRECT CURVED-BACKGROUND 4D D_4 NEUBERGER OVERLAP a_1(R) HEAT-KERNEL & EFFECTIVE-ACTION ENGINE
// + GAPPED AREA-LAW GROUND-STATE MODULAR LOCALITY FOR JACOBSON dQ = T dS
// =================================================================================================
//
// Strictly deterministic (zero PRNGs, zero randomness), zero external dependencies,
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).
//
// Epistemic Scope:
//   - Tier A (exact algebraic & finite-spectrum identities):
//       * Exact Clifford algebra {gamma_a, gamma_b} = 2 delta_{ab} I_4 and Spin(4) = SU(2)_L x SU(2)_R
//         unitary parallel transporters U_spin(x, y) on the 4D D_4 lattice.
//       * Exact curved-background Ginsparg-Wilson relation D_ov gamma_5 + gamma_5 D_ov = (1/m0) D_ov gamma_5 D_ov
//         and chiral block decoupling [D_ov^dag D_ov, gamma_5] = 0.
//       * Algebraic Sakharov bookkeeping and threshold normalization lemma (w_Weyl = w_geom + 3 r_lich and exact N_{0,min} threshold).
//       * Exact orthogonal Pauli (256) and Gell-Mann (729) Parseval decomposition conservation and
//         exact first-law modular Jacobson identity dS_A = Tr(K_A d rho_A) + O(eps^2).
//   - Tier B (explicit finite-lattice curved D_4 overlap & gapped many-body lattice evaluations):
//       * Direct curved 4D D_4 unimodular background ds^2 = dx_0^2 + e^{2 beta(x_0)} dx_1^2 + e^{-2 beta(x_0)} dx_2^2 + dx_3^2
//         (sqrt(g) = 1 identically, R(x_0) = -2 (beta')^2 <= 0) across m_0 in {0.25, 0.50, 0.75, 1.00, 1.25, 1.50}.
//       * Exact gapped ground states on the 2x4 qubit Heisenberg ladder (N=8, dim=256, |A|=4) and
//         6-qutrit U_*-link SU(3)-clock 2-tier lattice (N=6, dim=729, |A|=3) vs deterministic chaotic controls.
//   - Tier C (open boundaries):
//       * Deriving full 4D interacting quantum Einstein equations from nonperturbative {3,4,3,4} dynamics
//         and closing UV scalar-sector multiplicity for attractive Sakharov G_eff remain explicitly open.
// =================================================================================================

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

export interface Complex64 {
  readonly re: number
  readonly im: number
}

const C_ZERO: Complex64 = { re: 0, im: 0 }
const C_ONE: Complex64 = { re: 1, im: 0 }

function cAdd(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cSub(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re - b.re, im: a.im - b.im }
}

function cMul(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cConj(a: Complex64): Complex64 {
  return { re: a.re, im: -a.im }
}

function cScale(a: Complex64, s: number): Complex64 {
  return { re: a.re * s, im: a.im * s }
}

function cNormSq(a: Complex64): number {
  return a.re * a.re + a.im * a.im
}

function cCis(theta: number): Complex64 {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

// =================================================================================================
// 0. SELF-CERTIFYING REAL SYMMETRIC / COMPLEX HERMITIAN JACOBI & SPARSE LANCZOS SOLVERS
// =================================================================================================

export interface RealEigenResult {
  readonly eigenvalues: number[]
  readonly eigenvectors: Float64Array // col * n + row
}

export function symJacobi(mat: Float64Array, n: number): RealEigenResult {
  const a = new Float64Array(mat)
  const v = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    v[i * n + i] = 1
  }
  for (let sweep = 0; sweep < 120; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const av = Math.abs(a[p * n + q]!)
        if (av > maxOff) maxOff = av
      }
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) < 1e-16) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue
          const arp = a[r * n + p]!
          const arq = a[r * n + q]!
          const nrp = c * arp - s * arq
          const nrq = s * arp + c * arq
          a[r * n + p] = nrp
          a[p * n + r] = nrp
          a[r * n + q] = nrq
          a[q * n + r] = nrq
        }
        for (let r = 0; r < n; r++) {
          const vrp = v[r * n + p]!
          const vrq = v[r * n + q]!
          v[r * n + p] = c * vrp - s * vrq
          v[r * n + q] = s * vrp + c * vrq
        }
      }
    }
  }
  const order: number[] = Array.from({ length: n }, (_, i) => i)
  order.sort((i, j) => a[i * n + i]! - a[j * n + j]!)
  const eigenvalues: number[] = new Array<number>(n)
  const eigenvectors = new Float64Array(n * n)
  for (let k = 0; k < n; k++) {
    const idx = at(order, k)
    eigenvalues[k] = a[idx * n + idx]!
    for (let r = 0; r < n; r++) {
      eigenvectors[k * n + r] = v[r * n + idx]!
    }
  }
  return { eigenvalues, eigenvectors }
}

export interface ComplexEigenResult {
  readonly eigenvalues: number[]
  readonly vecRe: Float64Array // col * n + row
  readonly vecIm: Float64Array
}

export function hermitianJacobi(
  matRe: Float64Array,
  matIm: Float64Array,
  n: number,
): ComplexEigenResult {
  const aRe = new Float64Array(matRe)
  const aIm = new Float64Array(matIm)
  const vRe = new Float64Array(n * n)
  const vIm = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    vRe[i * n + i] = 1
  }
  for (let sweep = 0; sweep < 120; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      const pn = p * n
      for (let q = p + 1; q < n; q++) {
        const re = aRe[pn + q]!
        const im = aIm[pn + q]!
        const mag = Math.hypot(re, im)
        if (mag > maxOff) maxOff = mag
      }
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < n; p++) {
      const pn = p * n
      for (let q = p + 1; q < n; q++) {
        const pqRe = aRe[pn + q]!
        const pqIm = aIm[pn + q]!
        const rAbs = Math.hypot(pqRe, pqIm)
        if (rAbs < 1e-16) continue
        const uRe = pqRe / rAbs
        const uIm = pqIm / rAbs
        const app = aRe[pn + p]!
        const aqq = aRe[q * n + q]!
        const tau = (aqq - app) / (2 * rAbs)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        const suRe = s * uRe
        const suIm = s * uIm
        aRe[pn + p] = app - t * rAbs
        aIm[pn + p] = 0
        aRe[q * n + q] = aqq + t * rAbs
        aIm[q * n + q] = 0
        aRe[pn + q] = 0
        aIm[pn + q] = 0
        aRe[q * n + p] = 0
        aIm[q * n + p] = 0
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const kn = k * n
          const kpRe = aRe[kn + p]!
          const kpIm = aIm[kn + p]!
          const kqRe = aRe[kn + q]!
          const kqIm = aIm[kn + q]!
          // nkp = c * akp - s * conj(u) * akq
          // conj(u) * akq = (uRe*kqRe + uIm*kqIm) + i (uRe*kqIm - uIm*kqRe)
          const nkpRe = c * kpRe - (suRe * kqRe + suIm * kqIm)
          const nkpIm = c * kpIm - (suRe * kqIm - suIm * kqRe)
          // nkq = s * u * akp + c * akq
          const nkqRe = suRe * kpRe - suIm * kpIm + c * kqRe
          const nkqIm = suRe * kpIm + suIm * kpRe + c * kqIm
          aRe[kn + p] = nkpRe
          aIm[kn + p] = nkpIm
          aRe[pn + k] = nkpRe
          aIm[pn + k] = -nkpIm
          aRe[kn + q] = nkqRe
          aIm[kn + q] = nkqIm
          aRe[q * n + k] = nkqRe
          aIm[q * n + k] = -nkqIm
        }
        for (let k = 0; k < n; k++) {
          const kn = k * n
          const kpRe = vRe[kn + p]!
          const kpIm = vIm[kn + p]!
          const kqRe = vRe[kn + q]!
          const kqIm = vIm[kn + q]!
          vRe[kn + p] = c * kpRe - (suRe * kqRe + suIm * kqIm)
          vIm[kn + p] = c * kpIm - (suRe * kqIm - suIm * kqRe)
          vRe[kn + q] = suRe * kpRe - suIm * kpIm + c * kqRe
          vIm[kn + q] = suRe * kpIm + suIm * kpRe + c * kqIm
        }
      }
    }
  }
  const order: number[] = Array.from({ length: n }, (_, i) => i)
  order.sort((i, j) => aRe[i * n + i]! - aRe[j * n + j]!)
  const eigenvalues: number[] = new Array<number>(n)
  const vecRe = new Float64Array(n * n)
  const vecIm = new Float64Array(n * n)
  for (let k = 0; k < n; k++) {
    const idx = at(order, k)
    eigenvalues[k] = aRe[idx * n + idx]!
    for (let r = 0; r < n; r++) {
      vecRe[k * n + r] = vRe[r * n + idx]!
      vecIm[k * n + r] = vIm[r * n + idx]!
    }
  }
  return { eigenvalues, vecRe, vecIm }
}

interface LanczosResult {
  readonly e0: number
  readonly e1: number
  readonly psi0: Float64Array
  readonly residual: number
}

function lanczosGroundState(
  dim: number,
  maxIters: number,
  matvec: (v: Float64Array, out: Float64Array) => void,
): LanczosResult {
  const kMax = Math.min(maxIters, dim)
  const qBasis: Float64Array[] = []
  const v0 = new Float64Array(dim)
  let n2 = 0
  for (let i = 0; i < dim; i++) {
    const x = 1 + 0.37 * Math.cos(i * 1.13 + 0.29) + 0.19 * Math.sin(i * 0.41)
    v0[i] = x
    n2 += x * x
  }
  const invN = 1 / Math.sqrt(n2)
  for (let i = 0; i < dim; i++) v0[i] = v0[i]! * invN
  qBasis.push(v0)

  const alphas: number[] = []
  const betas: number[] = []
  const w = new Float64Array(dim)

  for (let j = 0; j < kMax; j++) {
    const qj = at(qBasis, j)
    matvec(qj, w)
    if (j > 0) {
      const bPrev = at(betas, j - 1)
      const qPrev = at(qBasis, j - 1)
      for (let i = 0; i < dim; i++) w[i] = w[i]! - bPrev * qPrev[i]!
    }
    let alpha = 0
    for (let i = 0; i < dim; i++) alpha += qj[i]! * w[i]!
    alphas.push(alpha)
    for (let i = 0; i < dim; i++) w[i] = w[i]! - alpha * qj[i]!

    for (let pass = 0; pass < 2; pass++) {
      for (let m = 0; m < qBasis.length; m++) {
        const qm = at(qBasis, m)
        let dot = 0
        for (let i = 0; i < dim; i++) dot += qm[i]! * w[i]!
        for (let i = 0; i < dim; i++) w[i] = w[i]! - dot * qm[i]!
      }
    }
    let b2 = 0
    for (let i = 0; i < dim; i++) b2 += w[i]! * w[i]!
    const beta = Math.sqrt(b2)
    if (beta < 1e-13 || j + 1 === kMax) break
    betas.push(beta)
    const qNext = new Float64Array(dim)
    const invB = 1 / beta
    for (let i = 0; i < dim; i++) qNext[i] = w[i]! * invB
    qBasis.push(qNext)
  }

  const m = alphas.length
  const tri = new Float64Array(m * m)
  for (let i = 0; i < m; i++) {
    tri[i * m + i] = at(alphas, i)
    if (i + 1 < m) {
      const bi = at(betas, i)
      tri[i * m + (i + 1)] = bi
      tri[(i + 1) * m + i] = bi
    }
  }
  const { eigenvalues, eigenvectors } = symJacobi(tri, m)
  const e0 = at(eigenvalues, 0)
  const e1 = m > 1 ? at(eigenvalues, 1) : e0

  const psi0 = new Float64Array(dim)
  for (let j = 0; j < m; j++) {
    const coeff = eigenvectors[j]!
    const qj = at(qBasis, j)
    for (let i = 0; i < dim; i++) psi0[i] = psi0[i]! + coeff * qj[i]!
  }
  let norm2 = 0
  let maxIdx = 0
  let maxAbs = 0
  for (let i = 0; i < dim; i++) {
    const x = psi0[i]!
    norm2 += x * x
    if (Math.abs(x) > maxAbs) {
      maxAbs = Math.abs(x)
      maxIdx = i
    }
  }
  const sign = psi0[maxIdx]! < 0 ? -1 : 1
  const scale = sign / Math.sqrt(norm2)
  for (let i = 0; i < dim; i++) psi0[i] = psi0[i]! * scale

  matvec(psi0, w)
  let res2 = 0
  for (let i = 0; i < dim; i++) {
    const d = w[i]! - e0 * psi0[i]!
    res2 += d * d
  }
  return { e0, e1, psi0, residual: Math.sqrt(res2) }
}

// =================================================================================================
// 1. PART 1: DIRECT CURVED-BACKGROUND 4D D_4 NEUBERGER OVERLAP a_1(R) ENGINE
// =================================================================================================

interface D4Root {
  readonly dx: readonly [number, number, number, number]
  readonly planeA: number
  readonly planeB: number
}

function buildD4Roots(): readonly D4Root[] {
  const roots: D4Root[] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const dx: [number, number, number, number] = [0, 0, 0, 0]
          dx[a] = sa
          dx[b] = sb
          roots.push({ dx, planeA: a, planeB: b })
        }
      }
    }
  }
  return roots
}

const D4_ROOTS = buildD4Roots()

type Mat4 = readonly (readonly Complex64[])[]

function buildGammaMatrices(): { readonly gam: readonly Mat4[]; readonly gam5Diag: readonly number[] } {
  const z = C_ZERO
  const one = C_ONE
  const negOne: Complex64 = { re: -1, im: 0 }
  const im: Complex64 = { re: 0, im: 1 }
  const negIm: Complex64 = { re: 0, im: -1 }
  const sig: readonly (readonly (readonly Complex64[])[])[] = [
    [[one, z], [z, one]],
    [[z, negIm], [negIm, z]],
    [[z, negOne], [one, z]],
    [[negIm, z], [z, im]],
  ]
  const bsig: readonly (readonly (readonly Complex64[])[])[] = [
    [[one, z], [z, one]],
    [[z, im], [im, z]],
    [[z, one], [negOne, z]],
    [[im, z], [z, negIm]],
  ]
  const gam: Mat4[] = []
  for (let a = 0; a < 4; a++) {
    const m: Complex64[][] = Array.from({ length: 4 }, () => [z, z, z, z])
    const sa = at(sig, a)
    const ba = at(bsig, a)
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        m[r]![2 + c] = at(at(sa, r), c)
        m[2 + r]![c] = at(at(ba, r), c)
      }
    }
    gam.push(m)
  }
  return { gam, gam5Diag: [-1, -1, 1, 1] }
}

const { gam: GAMMA_MATS, gam5Diag: GAMMA5_DIAG } = buildGammaMatrices()

function mat4Mul(a: Mat4, b: Mat4): Complex64[][] {
  const out: Complex64[][] = Array.from({ length: 4 }, () => [C_ZERO, C_ZERO, C_ZERO, C_ZERO])
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      let s = C_ZERO
      for (let k = 0; k < 4; k++) {
        s = cAdd(s, cMul(a[r]![k]!, b[k]![c]!))
      }
      out[r]![c] = s
    }
  }
  return out
}

export function spin4Transporter(a1: number, a2: number): Complex64[][] {
  const theta = Math.hypot(a1, a2)
  const c = Math.cos(theta)
  const sinc = theta < 1e-12 ? 1 - (theta * theta) / 6 : Math.sin(theta) / theta
  const s1 = sinc * a1
  const s2 = sinc * a2
  const dc: Complex64 = { re: c, im: 0 }
  return [
    [dc, { re: -s2, im: -s1 }, C_ZERO, C_ZERO],
    [{ re: s2, im: -s1 }, dc, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, dc, { re: s2, im: s1 }],
    [C_ZERO, C_ZERO, { re: -s2, im: s1 }, dc],
  ]
}

function planeWeight(beta: number, a: number, b: number): number {
  const g0 = 1
  const g1 = Math.exp(-2 * beta)
  const g2 = Math.exp(2 * beta)
  const g3 = 1
  const g = [g0, g1, g2, g3]
  const sumG = g0 + g1 + g2 + g3
  return 0.25 * (at(g, a) + at(g, b)) - sumG / 12
}

interface CurvedProfile {
  readonly l0: number
  readonly beta: readonly number[]
  readonly rLat: readonly number[]
  readonly rAvg: number
  readonly qHatSq: number
}

function buildCurvedProfile(l0: number, eps: number, nWave: number): CurvedProfile {
  const q = (2 * Math.PI * nWave) / l0
  const beta: number[] = new Array<number>(l0)
  for (let x0 = 0; x0 < l0; x0++) {
    beta[x0] = eps * Math.cos(q * x0)
  }
  const rLat: number[] = new Array<number>(l0)
  let rSum = 0
  for (let x0 = 0; x0 < l0; x0++) {
    const xp = (x0 + 1) % l0
    const xm = (x0 + l0 - 1) % l0
    const df = beta[xp]! - beta[x0]!
    const db = beta[x0]! - beta[xm]!
    const rv = -(df * df + db * db)
    rLat[x0] = rv
    rSum += rv
  }
  return { l0, beta, rLat, rAvg: rSum / l0, qHatSq: 2 * (1 - Math.cos(q)) }
}

function linkBetaAndDeriv(
  prof: CurvedProfile,
  x0: number,
  dx0: number,
): { readonly bMid: number; readonly bp: number; readonly y0: number } {
  const l0 = prof.l0
  const y0 = (((x0 + dx0) % l0) + l0) % l0
  if (dx0 === 0) {
    const xp = (x0 + 1) % l0
    const xm = (x0 + l0 - 1) % l0
    return { bMid: prof.beta[x0]!, bp: 0.5 * (prof.beta[xp]! - prof.beta[xm]!), y0 }
  }
  const bx = prof.beta[x0]!
  const by = prof.beta[y0]!
  return { bMid: 0.5 * (bx + by), bp: (by - bx) / dx0, y0 }
}

function buildCurvedScalar(
  prof: CurvedProfile,
  k: readonly [number, number, number],
  xi: number,
): Float64Array {
  const l0 = prof.l0
  const mat = new Float64Array(l0 * l0)
  for (let x0 = 0; x0 < l0; x0++) {
    mat[x0 * l0 + x0] = mat[x0 * l0 + x0]! + xi * prof.rLat[x0]!
    for (const r of D4_ROOTS) {
      const { bMid, y0 } = linkBetaAndDeriv(prof, x0, r.dx[0])
      const w = planeWeight(bMid, r.planeA, r.planeB)
      const kdot = k[0] * r.dx[1] + k[1] * r.dx[2] + k[2] * r.dx[3]
      mat[x0 * l0 + x0] = mat[x0 * l0 + x0]! + w
      mat[x0 * l0 + y0] = mat[x0 * l0 + y0]! - w * Math.cos(kdot)
    }
  }
  return mat
}

export interface SpinorOpsOptions {
  readonly spinConnectionScale?: number
}

function buildCurvedSpinorOps(
  prof: CurvedProfile,
  k: readonly [number, number, number],
  opts: SpinorOpsOptions = {},
): {
  readonly lapRe: Float64Array
  readonly lapIm: Float64Array
  readonly dslRe: Float64Array
  readonly dslIm: Float64Array
  readonly maxUnitErr: number
} {
  const spinScale = opts.spinConnectionScale ?? 1.0
  const l0 = prof.l0
  const n = 4 * l0
  const lapRe = new Float64Array(n * n)
  const lapIm = new Float64Array(n * n)
  const dslRe = new Float64Array(n * n)
  const dslIm = new Float64Array(n * n)
  let maxUnitErr = 0

  for (let x0 = 0; x0 < l0; x0++) {
    for (const r of D4_ROOTS) {
      const { bMid, bp, y0 } = linkBetaAndDeriv(prof, x0, r.dx[0])
      const w = planeWeight(bMid, r.planeA, r.planeB)
      const kdot = k[0] * r.dx[1] + k[1] * r.dx[2] + k[2] * r.dx[3]
      const phase = cCis(kdot)
      const ePos = Math.exp(bMid)
      const eNeg = Math.exp(-bMid)
      const a1 = 0.5 * spinScale * bp * r.dx[1] * ePos
      const a2 = -0.5 * spinScale * bp * r.dx[2] * eNeg
      const uSpin = spin4Transporter(a1, a2)

      if (x0 === 0) {
        let uErr = 0
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 4; j++) {
            let s = C_ZERO
            for (let m = 0; m < 4; m++) {
              s = cAdd(s, cMul(cConj(uSpin[m]![i]!), uSpin[m]![j]!))
            }
            const target = i === j ? 1 : 0
            uErr = Math.max(uErr, Math.abs(s.re - target), Math.abs(s.im))
          }
        }
        if (uErr > maxUnitErr) maxUnitErr = uErr
      }

      const coeff = [r.dx[0], r.dx[1] * eNeg, r.dx[2] * ePos, r.dx[3]]
      const gamR: Complex64[][] = Array.from({ length: 4 }, () => [C_ZERO, C_ZERO, C_ZERO, C_ZERO])
      for (let mu = 0; mu < 4; mu++) {
        const cMu = at(coeff, mu)
        if (cMu === 0) continue
        const gMu = at(GAMMA_MATS, mu)
        for (let a = 0; a < 4; a++) {
          for (let b = 0; b < 4; b++) {
            gamR[a]![b] = cAdd(gamR[a]![b]!, cScale(gMu[a]![b]!, cMu))
          }
        }
      }
      const gu = mat4Mul(gamR, uSpin)
      const ug = mat4Mul(uSpin, gamR)

      for (let a = 0; a < 4; a++) {
        const ra = 4 * x0 + a
        lapRe[ra * n + ra] = lapRe[ra * n + ra]! + w
        for (let b = 0; b < 4; b++) {
          const cb = 4 * y0 + b
          const idx = ra * n + cb
          const up = cScale(cMul(uSpin[a]![b]!, phase), w)
          lapRe[idx] = lapRe[idx]! - up.re
          lapIm[idx] = lapIm[idx]! - up.im
          const sd = cMul(cScale(cAdd(gu[a]![b]!, ug[a]![b]!), 1 / 24), phase)
          dslRe[idx] = dslRe[idx]! + sd.re
          dslIm[idx] = dslIm[idx]! + sd.im
        }
      }
    }
  }
  return { lapRe, lapIm, dslRe, dslIm, maxUnitErr }
}

export function so4Transporter(t1: number, t2: number): readonly (readonly number[])[] {
  const theta = Math.hypot(t1, t2)
  const s = theta < 1e-12 ? 1 - (theta * theta) / 6 : Math.sin(theta) / theta
  const c1 = theta < 1e-12 ? 0.5 - (theta * theta) / 24 : (1 - Math.cos(theta)) / (theta * theta)
  return [
    [1 - c1 * (t1 * t1 + t2 * t2), -s * t1, -s * t2, 0],
    [s * t1, 1 - c1 * t1 * t1, -c1 * t1 * t2, 0],
    [s * t2, -c1 * t1 * t2, 1 - c1 * t2 * t2, 0],
    [0, 0, 0, 1],
  ]
}

function buildCurvedVectorOps(
  prof: CurvedProfile,
  k: readonly [number, number, number],
  opts: SpinorOpsOptions = {},
): {
  readonly lapRe: Float64Array
  readonly lapIm: Float64Array
  readonly hodgeRe: Float64Array
  readonly hodgeIm: Float64Array
  readonly maxOrthErr: number
} {
  const spinScale = opts.spinConnectionScale ?? 1.0
  const l0 = prof.l0
  const n = 4 * l0
  const lapRe = new Float64Array(n * n)
  const lapIm = new Float64Array(n * n)
  let maxOrthErr = 0

  for (let x0 = 0; x0 < l0; x0++) {
    for (const r of D4_ROOTS) {
      const { bMid, bp, y0 } = linkBetaAndDeriv(prof, x0, r.dx[0])
      const w = planeWeight(bMid, r.planeA, r.planeB)
      const kdot = k[0] * r.dx[1] + k[1] * r.dx[2] + k[2] * r.dx[3]
      const cr = Math.cos(kdot)
      const ci = Math.sin(kdot)
      const t1 = spinScale * bp * r.dx[1] * Math.exp(bMid)
      const t2 = -spinScale * bp * r.dx[2] * Math.exp(-bMid)
      const uVec = so4Transporter(t1, t2)

      if (x0 === 0) {
        let oErr = 0
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 4; j++) {
            let s = 0
            for (let m = 0; m < 4; m++) {
              s += uVec[m]![i]! * uVec[m]![j]!
            }
            const target = i === j ? 1 : 0
            oErr = Math.max(oErr, Math.abs(s - target))
          }
        }
        if (oErr > maxOrthErr) maxOrthErr = oErr
      }

      for (let a = 0; a < 4; a++) {
        const ra = 4 * x0 + a
        lapRe[ra * n + ra] = lapRe[ra * n + ra]! + w
        for (let b = 0; b < 4; b++) {
          const cb = 4 * y0 + b
          const idx = ra * n + cb
          const wt = w * uVec[a]![b]!
          lapRe[idx] = lapRe[idx]! - wt * cr
          lapIm[idx] = lapIm[idx]! - wt * ci
        }
      }
    }
  }

  const hodgeRe = new Float64Array(lapRe)
  const hodgeIm = new Float64Array(lapIm)
  for (let x0 = 0; x0 < l0; x0++) {
    const r0 = 4 * x0
    hodgeRe[r0 * n + r0] = hodgeRe[r0 * n + r0]! + prof.rLat[x0]!
  }
  return { lapRe, lapIm, hodgeRe, hodgeIm, maxOrthErr }
}

interface SpectralAcc {
  trLn: number
  hkIr: number
  trInv: number
}

function makeAcc(): SpectralAcc {
  return { trLn: 0, hkIr: 0, trInv: 0 }
}

function accAddSlice(
  acc: SpectralAcc,
  evals: readonly number[],
  w: number,
  muSq: number,
  tIr: number,
  skipFirst: number,
): void {
  let sLn = 0
  let sHk = 0
  let sInv = 0
  for (let i = 0; i < evals.length; i++) {
    const lam = Math.max(0, evals[i]!)
    sHk += Math.exp(-tIr * lam)
    if (i >= skipFirst) {
      const shifted = lam + muSq
      sLn += Math.log(shifted)
      sInv += 1 / shifted
    }
  }
  acc.trLn += w * sLn
  acc.hkIr += w * sHk
  acc.trInv += w * sInv
}

function accAddSliceSigned(
  acc: SpectralAcc,
  evals: readonly number[],
  w: number,
  muSq: number,
  tIr: number,
  skipFirst: number,
): void {
  let sLn = 0
  let sHk = 0
  let sInv = 0
  for (let i = 0; i < evals.length; i++) {
    const ev = evals[i]!
    sHk += Math.exp(-tIr * ev)
    if (i >= skipFirst) {
      const shifted = Math.max(1e-30, ev + muSq)
      sLn += Math.log(shifted)
      sInv += 1 / shifted
    }
  }
  acc.trLn += w * sLn
  acc.hkIr += w * sHk
  acc.trInv += w * sInv
}

function accAddSingle(
  acc: SpectralAcc,
  lam: number,
  w: number,
  muSq: number,
  tIr: number,
  skipZero: boolean,
): void {
  const l = Math.max(0, lam)
  acc.hkIr += w * Math.exp(-tIr * l)
  if (!skipZero) {
    const shifted = l + muSq
    acc.trLn += w * Math.log(shifted)
    acc.trInv += w * (1 / shifted)
  }
}

function accScale(acc: SpectralAcc, s: number): void {
  acc.trLn *= s
  acc.hkIr *= s
  acc.trInv *= s
}

function evaluateConstAnalytic(
  l0: number,
  lPerp: number,
  beta0: number,
  m0Vals: readonly number[],
  muSq: number,
  tIr: number,
): {
  readonly s0: SpectralAcc
  readonly sl: SpectralAcc
  readonly wn: SpectralAcc
  readonly ov: readonly SpectralAcc[]
} {
  const w01 = planeWeight(beta0, 0, 1)
  const w02 = planeWeight(beta0, 0, 2)
  const w03 = planeWeight(beta0, 0, 3)
  const w12 = planeWeight(beta0, 1, 2)
  const w13 = planeWeight(beta0, 1, 3)
  const w23 = planeWeight(beta0, 2, 3)
  const eNeg = Math.exp(-beta0)
  const ePos = Math.exp(beta0)

  const s0 = makeAcc()
  const sl = makeAcc()
  const wn = makeAcc()
  const ov = m0Vals.map(() => makeAcc())

  const h0 = l0 / 2
  const hp = lPerp / 2
  const mult = (i: number, h: number): number => (i === 0 || i === h ? 1 : 2)

  for (let i0 = 0; i0 <= h0; i0++) {
    const k0 = (2 * Math.PI * i0) / l0
    const c0 = Math.cos(k0)
    const sn0 = Math.sin(k0)
    const m0w = mult(i0, h0)
    for (let i1 = 0; i1 <= hp; i1++) {
      const k1 = (2 * Math.PI * i1) / lPerp
      const c1 = Math.cos(k1)
      const sn1 = Math.sin(k1)
      const m01 = m0w * mult(i1, hp)
      for (let i2 = 0; i2 <= hp; i2++) {
        const k2 = (2 * Math.PI * i2) / lPerp
        const c2 = Math.cos(k2)
        const sn2 = Math.sin(k2)
        const m012 = m01 * mult(i2, hp)
        for (let i3 = 0; i3 <= hp; i3++) {
          const k3 = (2 * Math.PI * i3) / lPerp
          const c3 = Math.cos(k3)
          const sn3 = Math.sin(k3)
          const w = m012 * mult(i3, hp)
          const isZm =
            (i0 === 0 && i1 === 0 && i2 === 0 && i3 === 0) ||
            (i0 === h0 && i1 === hp && i2 === hp && i3 === hp)

          const lap =
            4 *
            (w01 * (1 - c0 * c1) +
              w02 * (1 - c0 * c2) +
              w03 * (1 - c0 * c3) +
              w12 * (1 - c1 * c2) +
              w13 * (1 - c1 * c3) +
              w23 * (1 - c2 * c3))
          const sd0 = (1 / 3) * sn0 * (c1 + c2 + c3)
          const sd1 = eNeg * (1 / 3) * sn1 * (c0 + c2 + c3)
          const sd2 = ePos * (1 / 3) * sn2 * (c0 + c1 + c3)
          const sd3 = (1 / 3) * sn3 * (c0 + c1 + c2)
          const s2 = sd0 * sd0 + sd1 * sd1 + sd2 * sd2 + sd3 * sd3

          accAddSingle(s0, lap, w, muSq, tIr, isZm)
          accAddSingle(sl, lap, 4 * w, muSq, tIr, isZm)
          accAddSingle(wn, s2 + 0.25 * lap * lap, 4 * w, muSq, tIr, isZm)

          const halfLap = 0.5 * lap
          for (let j = 0; j < m0Vals.length; j++) {
            const m0 = at(m0Vals, j)
            const b = halfLap - m0
            const r = Math.hypot(b, Math.sqrt(s2))
            const dov =
              b < 0 ? 2 * m0 * m0 * (s2 / (r * (r - b))) : 2 * m0 * m0 * ((r + b) / r)
            accAddSingle(at(ov, j), dov, 4 * w, muSq, tIr, isZm)
          }
        }
      }
    }
  }
  const sc = 1 / (l0 * lPerp * lPerp * lPerp)
  accScale(s0, sc)
  accScale(sl, sc)
  accScale(wn, sc)
  for (const o of ov) accScale(o, sc)
  return { s0, sl, wn, ov }
}

export interface CurvedEvalOptions {
  readonly xiConformal?: number
  readonly spinConnectionScale?: number
  readonly corruptOverlapSign?: boolean
  readonly injectUnitMixingBug?: boolean
}

function evaluateCurvedBackground(
  l0: number,
  lPerp: number,
  eps: number,
  nWave: number,
  m0Vals: readonly number[],
  muSq: number,
  tIr: number,
  opts: CurvedEvalOptions = {},
): {
  readonly scalarMin: SpectralAcc
  readonly scalarConf: SpectralAcc
  readonly spinLap: SpectralAcc
  readonly wilsonNaive: SpectralAcc
  readonly vecLap: SpectralAcc
  readonly vecHodge: SpectralAcc
  readonly overlap: readonly SpectralAcc[]
  readonly maxGwErr: number
  readonly maxSpinUnitErr: number
  readonly maxSo4OrthErr: number
  readonly maxLrParityErr: number
  readonly maxPlaqDev: number
} {
  const xiConf = opts.xiConformal ?? 1 / 6
  const spinScale = opts.spinConnectionScale ?? 1.0
  const corruptSign = opts.corruptOverlapSign ?? false
  const prof = buildCurvedProfile(l0, eps, nWave)
  const nSpin = 4 * l0
  const nChiral = 2 * l0
  const half = lPerp / 2
  const mult = (i: number): number => (i === 0 || i === half ? 1 : 2)

  let maxPlaqDev = 0
  if (Math.abs(eps) > 0) {
    for (let x0 = 0; x0 < l0; x0++) {
      const y0 = (x0 + 1) % l0
      const b1 = linkBetaAndDeriv(prof, x0, 0)
      const b2 = linkBetaAndDeriv(prof, y0, 0)
      const uBot = spin4Transporter(0.5 * spinScale * b1.bp * Math.exp(b1.bMid), 0)
      const uTop = spin4Transporter(0.5 * spinScale * b2.bp * Math.exp(b2.bMid), 0)
      const uBotDag: Complex64[][] = Array.from({ length: 4 }, (_, i) =>
        Array.from({ length: 4 }, (_, j) => cConj(uBot[j]![i]!)),
      )
      const plaq = mat4Mul(uTop, uBotDag)
      let dev2 = 0
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          const target = i === j ? 1 : 0
          const d = cSub(plaq[i]![j]!, { re: target, im: 0 })
          dev2 += cNormSq(d)
        }
      }
      maxPlaqDev = Math.max(maxPlaqDev, Math.sqrt(dev2))
    }
  }

  const s0 = makeAcc()
  const sc = makeAcc()
  const sl = makeAcc()
  const wn = makeAcc()
  const vl = makeAcc()
  const vh = makeAcc()
  const ov = m0Vals.map(() => makeAcc())
  let maxGwErr = 0
  let maxSpinUnitErr = 0
  let maxSo4OrthErr = 0
  let maxLrParityErr = 0

  for (let i1 = 0; i1 <= half; i1++) {
    for (let i2 = 0; i2 <= half; i2++) {
      for (let i3 = 0; i3 <= half; i3++) {
        const q1 = half - i1
        const q2 = half - i2
        const q3 = half - i3
        const cmp =
          i1 !== q1 ? i1 - q1 : i2 !== q2 ? i2 - q2 : i3 - q3
        if (cmp > 0) continue
        const pairMult = cmp === 0 ? 1 : 2
        const w = pairMult * mult(i1) * mult(i2) * mult(i3)
        const isK0 = i1 === 0 && i2 === 0 && i3 === 0
        const k: readonly [number, number, number] = [
          (2 * Math.PI * i1) / lPerp,
          (2 * Math.PI * i2) / lPerp,
          (2 * Math.PI * i3) / lPerp,
        ]

        const ev0 = symJacobi(buildCurvedScalar(prof, k, 0), l0).eigenvalues
        const evc = symJacobi(buildCurvedScalar(prof, k, xiConf), l0).eigenvalues
        accAddSlice(s0, ev0, w, muSq, tIr, isK0 ? 1 : 0)
        accAddSlice(sc, evc, w, muSq, tIr, isK0 ? 1 : 0)

        const {
          lapRe: vLapRe,
          lapIm: vLapIm,
          hodgeRe: vHodgeRe,
          hodgeIm: vHodgeIm,
          maxOrthErr,
        } = buildCurvedVectorOps(prof, k, { spinConnectionScale: spinScale })
        if (maxOrthErr > maxSo4OrthErr) maxSo4OrthErr = maxOrthErr
        const evVl = hermitianJacobi(vLapRe, vLapIm, nSpin).eigenvalues
        const evVh = hermitianJacobi(vHodgeRe, vHodgeIm, nSpin).eigenvalues
        accAddSliceSigned(vl, evVl, w, muSq, tIr, isK0 ? 4 : 0)
        accAddSliceSigned(vh, evVh, w, muSq, tIr, isK0 ? 4 : 0)

        const { lapRe, lapIm, dslRe, dslIm, maxUnitErr } = buildCurvedSpinorOps(prof, k, {
          spinConnectionScale: spinScale,
        })
        if (maxUnitErr > maxSpinUnitErr) maxSpinUnitErr = maxUnitErr

        const lapLRe = new Float64Array(nChiral * nChiral)
        const lapLIm = new Float64Array(nChiral * nChiral)
        const lapRRe = new Float64Array(nChiral * nChiral)
        const lapRIm = new Float64Array(nChiral * nChiral)
        for (let x0 = 0; x0 < l0; x0++) {
          for (let y0 = 0; y0 < l0; y0++) {
            for (let a = 0; a < 2; a++) {
              for (let b = 0; b < 2; b++) {
                const dIdx = (2 * x0 + a) * nChiral + (2 * y0 + b)
                const sIdxL = (4 * x0 + a) * nSpin + (4 * y0 + b)
                const sIdxR = (4 * x0 + 2 + a) * nSpin + (4 * y0 + 2 + b)
                lapLRe[dIdx] = lapRe[sIdxL]!
                lapLIm[dIdx] = lapIm[sIdxL]!
                lapRRe[dIdx] = lapRe[sIdxR]!
                lapRIm[dIdx] = lapIm[sIdxR]!
              }
            }
          }
        }
        const evSlL = hermitianJacobi(lapLRe, lapLIm, nChiral).eigenvalues
        const checkProbe = i1 === 1 && i2 === 0 && i3 === 0 && Math.abs(eps) > 0
        if (checkProbe) {
          const evSlR = hermitianJacobi(lapRRe, lapRIm, nChiral).eigenvalues
          for (let j = 0; j < nChiral; j++) {
            maxLrParityErr = Math.max(maxLrParityErr, Math.abs(evSlL[j]! - evSlR[j]!))
          }
        }
        accAddSlice(sl, evSlL, 2 * w, muSq, tIr, isK0 ? 2 : 0)

        const hw0Re = new Float64Array(nSpin * nSpin)
        const hw0Im = new Float64Array(nSpin * nSpin)
        for (let r = 0; r < nSpin; r++) {
          const g5r = at(GAMMA5_DIAG, r % 4)
          for (let c = 0; c < nSpin; c++) {
            const idx = r * nSpin + c
            hw0Re[idx] = g5r * (dslRe[idx]! + 0.5 * lapRe[idx]!)
            hw0Im[idx] = g5r * (dslIm[idx]! + 0.5 * lapIm[idx]!)
          }
        }
        const evHw0 = hermitianJacobi(hw0Re, hw0Im, nSpin).eigenvalues
        const evWn = evHw0.map((x) => x * x).sort((a, b) => a - b)
        accAddSlice(wn, evWn, w, muSq, tIr, isK0 ? 4 : 0)

        for (let mi = 0; mi < m0Vals.length; mi++) {
          const m0 = at(m0Vals, mi)
          const hwRe = new Float64Array(hw0Re)
          const hwIm = new Float64Array(hw0Im)
          for (let r = 0; r < nSpin; r++) {
            const g5r = at(GAMMA5_DIAG, r % 4)
            hwRe[r * nSpin + r] = hwRe[r * nSpin + r]! - g5r * m0
          }
          const { eigenvalues: evHw, vecRe, vecIm } = hermitianJacobi(hwRe, hwIm, nSpin)
          const signVal = (j: number): number => {
            const s = evHw[j]! >= 0 ? 1 : -1
            return corruptSign && j === 0 ? 0.5 * s : s
          }

          if (checkProbe) {
            const sRe = new Float64Array(nSpin * nSpin)
            const sIm = new Float64Array(nSpin * nSpin)
            for (let j = 0; j < nSpin; j++) {
              const sg = signVal(j)
              const base = j * nSpin
              for (let r = 0; r < nSpin; r++) {
                const vrRe = sg * vecRe[base + r]!
                const vrIm = sg * vecIm[base + r]!
                for (let c = 0; c < nSpin; c++) {
                  const vcRe = vecRe[base + c]!
                  const vcIm = vecIm[base + c]!
                  const idx = r * nSpin + c
                  sRe[idx] = sRe[idx]! + (vrRe * vcRe + vrIm * vcIm)
                  sIm[idx] = sIm[idx]! + (vrIm * vcRe - vrRe * vcIm)
                }
              }
            }
            const dRe = new Float64Array(nSpin * nSpin)
            const dIm = new Float64Array(nSpin * nSpin)
            for (let r = 0; r < nSpin; r++) {
              const g5r = at(GAMMA5_DIAG, r % 4)
              for (let c = 0; c < nSpin; c++) {
                const idx = r * nSpin + c
                dRe[idx] = g5r * m0 * sRe[idx]! + (r === c ? m0 : 0)
                dIm[idx] = g5r * m0 * sIm[idx]!
              }
            }
            let gw2 = 0
            for (let r = 0; r < nSpin; r++) {
              const g5r = at(GAMMA5_DIAG, r % 4)
              for (let c = 0; c < nSpin; c++) {
                const g5c = at(GAMMA5_DIAG, c % 4)
                const idx = r * nSpin + c
                const lhsRe = (g5r + g5c) * dRe[idx]!
                const lhsIm = (g5r + g5c) * dIm[idx]!
                let rhsRe = 0
                let rhsIm = 0
                for (let q = 0; q < nSpin; q++) {
                  const fac = at(GAMMA5_DIAG, q % 4) / m0
                  const aRe = dRe[r * nSpin + q]!
                  const aIm = dIm[r * nSpin + q]!
                  const bRe = dRe[q * nSpin + c]!
                  const bIm = dIm[q * nSpin + c]!
                  rhsRe += fac * (aRe * bRe - aIm * bIm)
                  rhsIm += fac * (aRe * bIm + aIm * bRe)
                }
                const dr = lhsRe - rhsRe
                const di = lhsIm - rhsIm
                gw2 += dr * dr + di * di
              }
            }
            maxGwErr = Math.max(maxGwErr, Math.sqrt(gw2))
          }

          const deltaLRe = new Float64Array(nChiral * nChiral)
          const deltaLIm = new Float64Array(nChiral * nChiral)
          const sc2 = 2 * m0 * m0
          for (let a = 0; a < nChiral; a++) deltaLRe[a * nChiral + a] = sc2
          for (let j = 0; j < nSpin; j++) {
            const sg = signVal(j) * sc2
            const base = j * nSpin
            for (let x0 = 0; x0 < l0; x0++) {
              for (let sa = 0; sa < 2; sa++) {
                const ra = 2 * x0 + sa
                const vrRe = sg * vecRe[base + 4 * x0 + sa]!
                const vrIm = sg * vecIm[base + 4 * x0 + sa]!
                for (let y0 = 0; y0 < l0; y0++) {
                  for (let sb = 0; sb < 2; sb++) {
                    const cb = 2 * y0 + sb
                    const vcRe = vecRe[base + 4 * y0 + sb]!
                    const vcIm = vecIm[base + 4 * y0 + sb]!
                    const idx = ra * nChiral + cb
                    deltaLRe[idx] = deltaLRe[idx]! - (vrRe * vcRe + vrIm * vcIm)
                    deltaLIm[idx] = deltaLIm[idx]! - (vrIm * vcRe - vrRe * vcIm)
                  }
                }
              }
            }
          }
          const evOvL = hermitianJacobi(deltaLRe, deltaLIm, nChiral).eigenvalues
          if (checkProbe) {
            const deltaRRe = new Float64Array(nChiral * nChiral)
            const deltaRIm = new Float64Array(nChiral * nChiral)
            for (let a = 0; a < nChiral; a++) deltaRRe[a * nChiral + a] = sc2
            for (let j = 0; j < nSpin; j++) {
              const sg = signVal(j) * sc2
              const base = j * nSpin
              for (let x0 = 0; x0 < l0; x0++) {
                for (let sa = 0; sa < 2; sa++) {
                  const ra = 2 * x0 + sa
                  const vrRe = sg * vecRe[base + 4 * x0 + 2 + sa]!
                  const vrIm = sg * vecIm[base + 4 * x0 + 2 + sa]!
                  for (let y0 = 0; y0 < l0; y0++) {
                    for (let sb = 0; sb < 2; sb++) {
                      const cb = 2 * y0 + sb
                      const vcRe = vecRe[base + 4 * y0 + 2 + sb]!
                      const vcIm = vecIm[base + 4 * y0 + 2 + sb]!
                      const idx = ra * nChiral + cb
                      deltaRRe[idx] = deltaRRe[idx]! + (vrRe * vcRe + vrIm * vcIm)
                      deltaRIm[idx] = deltaRIm[idx]! + (vrIm * vcRe - vrRe * vcIm)
                    }
                  }
                }
              }
            }
            const evOvR = hermitianJacobi(deltaRRe, deltaRIm, nChiral).eigenvalues
            for (let j = 0; j < nChiral; j++) {
              maxLrParityErr = Math.max(maxLrParityErr, Math.abs(evOvL[j]! - evOvR[j]!))
            }
          }
          accAddSlice(at(ov, mi), evOvL, 2 * w, muSq, tIr, isK0 ? 2 : 0)
        }
      }
    }
  }

  const normS = 1 / (l0 * lPerp * lPerp * lPerp)
  accScale(s0, normS)
  accScale(sc, normS)
  accScale(sl, normS)
  accScale(wn, normS)
  accScale(vl, normS)
  accScale(vh, normS)
  for (const o of ov) accScale(o, normS)

  return {
    scalarMin: s0,
    scalarConf: sc,
    spinLap: sl,
    wilsonNaive: wn,
    vecLap: vl,
    vecHodge: vh,
    overlap: ov,
    maxGwErr,
    maxSpinUnitErr,
    maxSo4OrthErr,
    maxLrParityErr,
    maxPlaqDev,
  }
}

function computeBzOverlapRLich(
  l0: number,
  lPerp: number,
  m0Vals: readonly number[],
  muSq: number,
): { readonly i0: number; readonly rLich: readonly number[] } {
  const h0 = l0 / 2
  const hp = lPerp / 2
  const mult = (i: number, h: number): number => (i === 0 || i === h ? 1 : 2)
  let i0 = 0
  const kLich = new Float64Array(m0Vals.length)

  for (let i0Idx = 0; i0Idx <= h0; i0Idx++) {
    const k0 = (2 * Math.PI * i0Idx) / l0
    const c0 = Math.cos(k0)
    const s0 = Math.sin(k0)
    const m0w = mult(i0Idx, h0)
    for (let i1 = 0; i1 <= hp; i1++) {
      const k1 = (2 * Math.PI * i1) / lPerp
      const c1 = Math.cos(k1)
      const s1 = Math.sin(k1)
      const m01 = m0w * mult(i1, hp)
      for (let i2 = 0; i2 <= hp; i2++) {
        const k2 = (2 * Math.PI * i2) / lPerp
        const c2 = Math.cos(k2)
        const s2 = Math.sin(k2)
        const m012 = m01 * mult(i2, hp)
        for (let i3 = 0; i3 <= hp; i3++) {
          if (
            (i0Idx === 0 && i1 === 0 && i2 === 0 && i3 === 0) ||
            (i0Idx === h0 && i1 === hp && i2 === hp && i3 === hp)
          ) {
            continue
          }
          const k3 = (2 * Math.PI * i3) / lPerp
          const c3 = Math.cos(k3)
          const s3 = Math.sin(k3)
          const w = m012 * mult(i3, hp)

          const lap =
            4 - (2 / 3) * (c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3)
          const sd0 = (1 / 3) * s0 * (c1 + c2 + c3)
          const sd1 = (1 / 3) * s1 * (c0 + c2 + c3)
          const sd2 = (1 / 3) * s2 * (c0 + c1 + c3)
          const sd3 = (1 / 3) * s3 * (c0 + c1 + c2)
          const s2d = sd0 * sd0 + sd1 * sd1 + sd2 * sd2 + sd3 * sd3
          i0 += w / (lap + muSq)

          const halfLap = 0.5 * lap
          for (let j = 0; j < m0Vals.length; j++) {
            const m0 = at(m0Vals, j)
            const b = halfLap - m0
            const r2 = b * b + s2d
            const r = Math.sqrt(r2)
            const deltaOv =
              b < 0 ? 2 * m0 * m0 * (s2d / (r * (r - b))) : 2 * m0 * m0 * ((r + b) / r)
            const dDeltaDs2 = r > 1e-15 ? (-m0 * m0 * b) / (r2 * r) : 0
            kLich[j] = kLich[j]! + (w * dDeltaDs2) / (deltaOv + muSq)
          }
        }
      }
    }
  }
  const scale = 1 / (l0 * lPerp * lPerp * lPerp)
  i0 *= scale
  const rLich: number[] = []
  for (let j = 0; j < m0Vals.length; j++) {
    rLich.push((kLich[j]! * scale) / i0)
  }
  return { i0, rLich }
}

export function measureLowModeLichnerowiczRatio(spinConnectionScale = 1.0): number {
  const l0 = 12
  const eps = 0.01
  const m0 = 1.0
  const pf = buildCurvedProfile(l0, eps, 1)
  const { lapRe, lapIm, dslRe, dslIm } = buildCurvedSpinorOps(pf, [0, 0, 0], {
    spinConnectionScale,
  })
  const nc = 2 * l0
  const ns = 4 * l0
  const lapLRe = new Float64Array(nc * nc)
  const lapLIm = new Float64Array(nc * nc)
  for (let x0 = 0; x0 < l0; x0++) {
    for (let y0 = 0; y0 < l0; y0++) {
      for (let a = 0; a < 2; a++) {
        for (let b = 0; b < 2; b++) {
          const dIdx = (2 * x0 + a) * nc + (2 * y0 + b)
          const sIdx = (4 * x0 + a) * ns + (4 * y0 + b)
          lapLRe[dIdx] = lapRe[sIdx]!
          lapLIm[dIdx] = lapIm[sIdx]!
        }
      }
    }
  }
  const evSl = hermitianJacobi(lapLRe, lapLIm, nc).eigenvalues
  const hwRe = new Float64Array(ns * ns)
  const hwIm = new Float64Array(ns * ns)
  for (let r = 0; r < ns; r++) {
    const g5r = at(GAMMA5_DIAG, r % 4)
    for (let c = 0; c < ns; c++) {
      const idx = r * ns + c
      hwRe[idx] = g5r * (dslRe[idx]! + 0.5 * lapRe[idx]!)
      hwIm[idx] = g5r * (dslIm[idx]! + 0.5 * lapIm[idx]!)
    }
    hwRe[r * ns + r] = hwRe[r * ns + r]! - g5r * m0
  }
  const { eigenvalues: evHw, vecRe, vecIm } = hermitianJacobi(hwRe, hwIm, ns)
  const deltaLRe = new Float64Array(nc * nc)
  const deltaLIm = new Float64Array(nc * nc)
  const sc2 = 2 * m0 * m0
  for (let a = 0; a < nc; a++) deltaLRe[a * nc + a] = sc2
  for (let j = 0; j < ns; j++) {
    const sg = (evHw[j]! >= 0 ? 1 : -1) * sc2
    const base = j * ns
    for (let x0 = 0; x0 < l0; x0++) {
      for (let sa = 0; sa < 2; sa++) {
        const ra = 2 * x0 + sa
        const vrRe = sg * vecRe[base + 4 * x0 + sa]!
        const vrIm = sg * vecIm[base + 4 * x0 + sa]!
        for (let y0 = 0; y0 < l0; y0++) {
          for (let sb = 0; sb < 2; sb++) {
            const cb = 2 * y0 + sb
            const vcRe = vecRe[base + 4 * y0 + sb]!
            const vcIm = vecIm[base + 4 * y0 + sb]!
            const idx = ra * nc + cb
            deltaLRe[idx] = deltaLRe[idx]! - (vrRe * vcRe + vrIm * vcIm)
            deltaLIm[idx] = deltaLIm[idx]! - (vrIm * vcRe - vrRe * vcIm)
          }
        }
      }
    }
  }
  const evOv = hermitianJacobi(deltaLRe, deltaLIm, nc).eigenvalues
  return (evOv[0]! - evSl[0]!) / (0.25 * pf.rAvg)
}

function extractA1Coeff(
  fCurv: number,
  fConst: number,
  fFlat: number,
  eps: number,
  qHatSq: number,
): number {
  return (fCurv - fFlat - 0.5 * (fConst - fFlat)) / (-eps * eps * qHatSq)
}

export interface OverlapM0Row {
  readonly m0: number
  readonly wWeylIrHk: number
  readonly wWeylUv: number
  readonly wGeomUv: number
  readonly wGeomUvInA0: number
  readonly rLichUv: number
  readonly rLichExtUv: number
  readonly smNeff: number
  readonly smN0Min: number
  readonly smAttractive: boolean
  readonly spin10Neff220H: number
  readonly spin10Neff307H: number
  readonly spin10N0Min: number
  readonly spin10_220hAttractive: boolean
  readonly spin10_307hAttractive: boolean
  readonly smNeffLatUv: number
  readonly smN0MinLatUv: number
  readonly spin10Neff220HLatUv: number
  readonly spin10Neff307HLatUv: number
  readonly spin10N0MinLatUv: number
  readonly smNeffIrHk: number
  readonly spin10Neff220HIrHk: number
  readonly spin10Neff307HIrHk: number
}

export interface Part1CurvedD4OverlapReport {
  readonly l0: number
  readonly lPerp: number
  readonly eps: number
  readonly muSq: number
  readonly tIr: number
  readonly qHatSq: number
  readonly rBar: number
  readonly maxSpin4UnitarityErr: number
  readonly maxSo4OrthogonalityErr: number
  readonly maxPlaquetteHolonomyDev: number
  readonly maxGinspargWilsonErr: number
  readonly maxChiralLrParityErr: number
  readonly flatSpaceNegativeControlDiff: number
  readonly analyticVsMatrixParityErr: number
  readonly lowModeLichnerowiczRatio: number
  readonly irHeatKernelBenchmark: {
    readonly tIr: number
    readonly scalarMinimalWeight: number
    readonly scalarConformalWeight: number
    readonly spinorLaplacianWeight: number
    readonly wilsonNaiveWeight: number
    readonly vectorLaplacianWeight: number
    readonly vectorHodgeWeight: number
    readonly vectorGhostSubtractedWeight: number
  }
  readonly uvEffectiveActionBenchmark: {
    readonly muSq: number
    readonly i0Scalar: number
    readonly denomCont: number
    readonly a0Uv: number
    readonly uvDiscretizationSuppression: number
    readonly uvDenominatorRatio: number
    readonly scalarMinimalWeight: number
    readonly scalarConformalWeight: number
    readonly spinorLaplacianWeight: number
    readonly spinorLaplacianRatioToA0: number
    readonly wilsonNaiveWeight: number
    readonly vectorLaplacianWeight: number
    readonly vectorHodgeWeight: number
    readonly vectorGhostSubtractedWeight: number
  }
  readonly m0Scan: readonly OverlapM0Row[]
  readonly allM0RepulsiveForSm: boolean
  readonly spin10_220hAttractiveM0Count: number
  readonly spin10_220hRepulsiveAtM0Eq1: boolean
  readonly spin10_307hAttractiveM0Count: number
  readonly allM0RepulsiveForBareLatUv: boolean
}

export function runCurvedD4OverlapAudit(
  mode: 'smoke' | 'full',
  opts: CurvedEvalOptions = {},
): Part1CurvedD4OverlapReport {
  const m0Vals = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5]
  const l0 = mode === 'smoke' ? 6 : 8
  const lPerp = mode === 'smoke' ? 6 : 8
  const eps = 0.02
  const muSq = 0.005
  const tIr = 1.2

  const prof = buildCurvedProfile(l0, eps, 1)
  const q2 = prof.qHatSq

  const f = evaluateConstAnalytic(l0, lPerp, 0, m0Vals, muSq, tIr)
  const c = evaluateConstAnalytic(l0, lPerp, eps, m0Vals, muSq, tIr)
  const v = evaluateCurvedBackground(l0, lPerp, eps, 1, m0Vals, muSq, tIr, opts)

  const m0Chk = [1.0]
  const anC = evaluateConstAnalytic(4, 4, eps, m0Chk, muSq, tIr)
  const matC = evaluateCurvedBackground(4, 4, eps, 0, m0Chk, muSq, tIr, opts)
  const analyticVsMatrixParityErr = Math.max(
    Math.abs(anC.s0.trLn - matC.scalarMin.trLn),
    Math.abs(anC.sl.trLn - matC.spinLap.trLn),
    Math.abs(anC.sl.trLn - matC.vecLap.trLn),
    Math.abs(at(anC.ov, 0).trLn - at(matC.overlap, 0).trLn),
  )

  const anF = evaluateConstAnalytic(4, 4, 0, m0Chk, muSq, tIr)
  const matF = evaluateCurvedBackground(4, 4, 0, 1, m0Chk, muSq, tIr, opts)
  const flatSpaceNegativeControlDiff = Math.max(
    Math.abs(anF.s0.trLn - matF.scalarMin.trLn),
    Math.abs(anF.sl.trLn - matF.vecHodge.trLn),
    Math.abs(at(anF.ov, 0).trLn - at(matF.overlap, 0).trLn),
  )

  const lowModeLichnerowiczRatio = measureLowModeLichnerowiczRatio(opts.spinConnectionScale ?? 1.0)

  const a0Hk = extractA1Coeff(v.scalarMin.hkIr, c.s0.hkIr, f.s0.hkIr, eps, q2)
  const acHk = extractA1Coeff(v.scalarConf.hkIr, c.s0.hkIr, f.s0.hkIr, eps, q2)
  const alHk = extractA1Coeff(v.spinLap.hkIr, c.sl.hkIr, f.sl.hkIr, eps, q2)
  const awHk = extractA1Coeff(v.wilsonNaive.hkIr, c.wn.hkIr, f.wn.hkIr, eps, q2)
  const avlHk = extractA1Coeff(v.vecLap.hkIr, c.sl.hkIr, f.sl.hkIr, eps, q2)
  const avhHk = extractA1Coeff(v.vecHodge.hkIr, c.sl.hkIr, f.sl.hkIr, eps, q2)

  const a0Uv = extractA1Coeff(v.scalarMin.trLn, c.s0.trLn, f.s0.trLn, eps, q2)
  const acUv = extractA1Coeff(v.scalarConf.trLn, c.s0.trLn, f.s0.trLn, eps, q2)
  const alUv = extractA1Coeff(v.spinLap.trLn, c.sl.trLn, f.sl.trLn, eps, q2)
  const awUv = extractA1Coeff(v.wilsonNaive.trLn, c.wn.trLn, f.wn.trLn, eps, q2)
  const avlUv = extractA1Coeff(v.vecLap.trLn, c.sl.trLn, f.sl.trLn, eps, q2)
  const avhUv = extractA1Coeff(v.vecHodge.trLn, c.sl.trLn, f.sl.trLn, eps, q2)

  const { i0: uvI0Scalar, rLich } = computeBzOverlapRLich(l0, lPerp, m0Vals, muSq)

  // Consistent universal UV denominator `denomCont = -I_0 / 6`, matching the conformal scalar
  // shift `+I_0 / 6` and the Lichnerowicz term `3 * rLich = (-0.5 * K_lich) / (-I_0 / 6)`.
  const denomCont = -uvI0Scalar / 6
  const uvDiscretizationSuppression = a0Uv / denomCont
  const uvDenominatorRatio = denomCont / a0Uv
  const uvScalarMinWeight = a0Uv / denomCont
  const uvScalarConfWeight = acUv / denomCont
  const uvSpinorLapWeight = (-0.5 * alUv) / denomCont
  const uvSpinorLapRatioToA0 = (-0.5 * alUv) / a0Uv
  const uvWilsonNaiveWeight = (-0.5 * awUv) / denomCont
  const uvVectorLapWeight = avlUv / denomCont
  const uvVectorHodgeWeight = avhUv / denomCont
  const uvVectorGhostSubWeight = (avhUv - 2 * a0Uv) / denomCont

  const irVectorLapWeight = avlHk / a0Hk
  const irVectorHodgeWeight = avhHk / a0Hk
  const irVectorGhostSubWeight = (avhHk - 2 * a0Hk) / a0Hk

  const injectUnitMix = opts.injectUnitMixingBug ?? false

  const m0Scan: OverlapM0Row[] = []
  for (let j = 0; j < m0Vals.length; j++) {
    const m0 = at(m0Vals, j)
    const aoHk = extractA1Coeff(
      at(v.overlap, j).hkIr,
      at(c.ov, j).hkIr,
      at(f.ov, j).hkIr,
      eps,
      q2,
    )
    const aoUv = extractA1Coeff(
      at(v.overlap, j).trLn,
      at(c.ov, j).trLn,
      at(f.ov, j).trLn,
      eps,
      q2,
    )
    const wWeylIrHk = (-0.5 * aoHk) / a0Hk
    const wWeylUv = injectUnitMix ? (-0.5 * aoUv) / a0Uv : (-0.5 * aoUv) / denomCont
    const rLichUv = at(rLich, j)
    const rLichExtUv = at(f.ov, j).trInv / 4 / f.s0.trInv
    const wGeomUv = wWeylUv - 3 * rLichUv
    const wGeomUvInA0 = (-0.5 * aoUv) / a0Uv - 3 * rLichUv * uvDenominatorRatio

    const smNeff = 4 + 45 * wWeylUv - 48
    const smN0Min = Math.ceil(48 - 45 * wWeylUv)
    const spin10Neff220H = 220 + 48 * wWeylUv - 180
    const spin10Neff307H = 307 + 48 * wWeylUv - 180
    const spin10N0Min = Math.ceil(180 - 48 * wWeylUv)

    const smNeffLatUv = 4 * uvScalarMinWeight + 45 * wWeylUv + 12 * uvVectorGhostSubWeight
    const smN0MinLatUv = Math.ceil(
      (-45 * wWeylUv - 12 * uvVectorGhostSubWeight) / uvScalarMinWeight,
    )
    const spin10Neff220HLatUv =
      220 * uvScalarMinWeight + 48 * wWeylUv + 45 * uvVectorGhostSubWeight
    const spin10Neff307HLatUv =
      307 * uvScalarMinWeight + 48 * wWeylUv + 45 * uvVectorGhostSubWeight
    const spin10N0MinLatUv = Math.ceil(
      (-48 * wWeylUv - 45 * uvVectorGhostSubWeight) / uvScalarMinWeight,
    )

    const smNeffIrHk = 4 + 45 * wWeylIrHk + 12 * irVectorGhostSubWeight
    const spin10Neff220HIrHk = 220 + 48 * wWeylIrHk + 45 * irVectorGhostSubWeight
    const spin10Neff307HIrHk = 307 + 48 * wWeylIrHk + 45 * irVectorGhostSubWeight

    m0Scan.push({
      m0,
      wWeylIrHk,
      wWeylUv,
      wGeomUv,
      wGeomUvInA0,
      rLichUv,
      rLichExtUv,
      smNeff,
      smN0Min,
      smAttractive: smNeff > 0,
      spin10Neff220H,
      spin10Neff307H,
      spin10N0Min,
      spin10_220hAttractive: spin10Neff220H > 0,
      spin10_307hAttractive: spin10Neff307H > 0,
      smNeffLatUv,
      smN0MinLatUv,
      spin10Neff220HLatUv,
      spin10Neff307HLatUv,
      spin10N0MinLatUv,
      smNeffIrHk,
      spin10Neff220HIrHk,
      spin10Neff307HIrHk,
    })
  }

  return {
    l0,
    lPerp,
    eps,
    muSq,
    tIr,
    qHatSq: q2,
    rBar: prof.rAvg,
    maxSpin4UnitarityErr: v.maxSpinUnitErr,
    maxSo4OrthogonalityErr: v.maxSo4OrthErr,
    maxPlaquetteHolonomyDev: v.maxPlaqDev,
    maxGinspargWilsonErr: v.maxGwErr,
    maxChiralLrParityErr: v.maxLrParityErr,
    flatSpaceNegativeControlDiff,
    analyticVsMatrixParityErr,
    lowModeLichnerowiczRatio,
    irHeatKernelBenchmark: {
      tIr,
      scalarMinimalWeight: 1.0,
      scalarConformalWeight: acHk / a0Hk,
      spinorLaplacianWeight: (-0.5 * alHk) / a0Hk,
      wilsonNaiveWeight: (-0.5 * awHk) / a0Hk,
      vectorLaplacianWeight: irVectorLapWeight,
      vectorHodgeWeight: irVectorHodgeWeight,
      vectorGhostSubtractedWeight: irVectorGhostSubWeight,
    },
    uvEffectiveActionBenchmark: {
      muSq,
      i0Scalar: uvI0Scalar,
      denomCont,
      a0Uv,
      uvDiscretizationSuppression,
      uvDenominatorRatio,
      scalarMinimalWeight: uvScalarMinWeight,
      scalarConformalWeight: uvScalarConfWeight,
      spinorLaplacianWeight: uvSpinorLapWeight,
      spinorLaplacianRatioToA0: uvSpinorLapRatioToA0,
      wilsonNaiveWeight: uvWilsonNaiveWeight,
      vectorLaplacianWeight: uvVectorLapWeight,
      vectorHodgeWeight: uvVectorHodgeWeight,
      vectorGhostSubtractedWeight: uvVectorGhostSubWeight,
    },
    m0Scan,
    allM0RepulsiveForSm: m0Scan.every((r) => !r.smAttractive),
    spin10_220hAttractiveM0Count: m0Scan.filter((r) => r.spin10_220hAttractive).length,
    spin10_220hRepulsiveAtM0Eq1: !(
      m0Scan.find((r) => Math.abs(r.m0 - 1.0) < 1e-12)?.spin10_220hAttractive ?? true
    ),
    spin10_307hAttractiveM0Count: m0Scan.filter((r) => r.spin10_307hAttractive).length,
    allM0RepulsiveForBareLatUv: m0Scan.every(
      (r) => r.smNeffLatUv < 0 && r.spin10Neff220HLatUv < 0 && r.spin10Neff307HLatUv < 0,
    ),
  }
}

// =================================================================================================
// 2. PART 2: GAPPED AREA-LAW GROUND-STATE MODULAR LOCALITY FOR JACOBSON dQ = T dS
// =================================================================================================

function reducedDensityMatrixReal(psi: Float64Array, dimA: number, dimB: number): Float64Array {
  const rho = new Float64Array(dimA * dimA)
  for (let a1 = 0; a1 < dimA; a1++) {
    const off1 = a1 * dimB
    for (let a2 = a1; a2 < dimA; a2++) {
      const off2 = a2 * dimB
      let s = 0
      for (let b = 0; b < dimB; b++) s += psi[off1 + b]! * psi[off2 + b]!
      rho[a1 * dimA + a2] = s
      rho[a2 * dimA + a1] = s
    }
  }
  return rho
}

function entropyFromEigs(evals: readonly number[]): number {
  let s = 0
  for (const ev of evals) {
    if (ev > 1e-15) s -= ev * Math.log(ev)
  }
  return s
}

function modularHamiltonianFromPsiReal(
  psi: Float64Array,
  dA: number,
  dB: number,
  eigFloor: number,
): {
  readonly kMat: Float64Array
  readonly activeRank: number
  readonly minActiveEig: number
  readonly entropy: number
  readonly traceErr: number
} {
  const w = new Float64Array(psi)
  const u = new Float64Array(dA * dA)
  for (let i = 0; i < dA; i++) u[i * dA + i] = 1
  for (let sweep = 0; sweep < 60; sweep++) {
    let converged = true
    for (let p = 0; p < dA; p++) {
      for (let q = p + 1; q < dA; q++) {
        let a = 0
        let b = 0
        let c = 0
        const rp = p * dB
        const rq = q * dB
        for (let k = 0; k < dB; k++) {
          const wp = w[rp + k]!
          const wq = w[rq + k]!
          a += wp * wp
          b += wq * wq
          c += wp * wq
        }
        if (Math.abs(c) <= 1e-15 * Math.sqrt(a * b)) continue
        converged = false
        const tau = (b - a) / (2 * c)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cs = 1 / Math.sqrt(1 + t * t)
        const sn = t * cs
        for (let k = 0; k < dB; k++) {
          const wp = w[rp + k]!
          const wq = w[rq + k]!
          w[rp + k] = cs * wp - sn * wq
          w[rq + k] = sn * wp + cs * wq
        }
        const cp = p * dA
        const cq = q * dA
        for (let i = 0; i < dA; i++) {
          const up = u[cp + i]!
          const uq = u[cq + i]!
          u[cp + i] = cs * up - sn * uq
          u[cq + i] = sn * up + cs * uq
        }
      }
    }
    if (converged) break
  }
  let tr = 0
  let entropy = 0
  let activeRank = 0
  let minActiveEig = Infinity
  const kMat = new Float64Array(dA * dA)
  for (let j = 0; j < dA; j++) {
    let norm2 = 0
    const rj = j * dB
    for (let k = 0; k < dB; k++) {
      const v = w[rj + k]!
      norm2 += v * v
    }
    tr += norm2
    const sigma = Math.sqrt(norm2)
    if (norm2 > 1e-15) entropy -= norm2 * (2 * Math.log(sigma))
    if (norm2 >= eigFloor) {
      activeRank++
      if (norm2 < minActiveEig) minActiveEig = norm2
      const weight = -2 * Math.log(sigma)
      const colOff = j * dA
      for (let r = 0; r < dA; r++) {
        const vr = weight * u[colOff + r]!
        for (let c = 0; c < dA; c++) {
          kMat[r * dA + c] = kMat[r * dA + c]! + vr * u[colOff + c]!
        }
      }
    }
  }
  const traceErr = Math.abs(tr - 1)
  return { kMat, activeRank, minActiveEig, entropy, traceErr }
}

function popcount(x: number): number {
  let v = x
  let c = 0
  while (v !== 0) {
    v &= v - 1
    c++
  }
  return c
}

export function pauliKBodyWeights4Q(kMat: Float64Array): {
  readonly weights: readonly number[]
  readonly parsevalErr: number
} {
  const weights = [0, 0, 0, 0, 0]
  let frob2 = 0
  for (let i = 0; i < kMat.length; i++) frob2 += kMat[i]! * kMat[i]!
  for (let code = 0; code < 256; code++) {
    const p = [code & 3, (code >> 2) & 3, (code >> 4) & 3, (code >> 6) & 3]
    let kBody = 0
    let yCount = 0
    for (let q = 0; q < 4; q++) {
      const pq = p[q]!
      if (pq !== 0) kBody++
      if (pq === 2) yCount++
    }
    if (yCount % 2 === 1) continue
    let xmask = 0
    let zmask = 0
    for (let q = 0; q < 4; q++) {
      const bit = 1 << (3 - q)
      const pq = p[q]!
      if (pq === 1 || pq === 2) xmask |= bit
      if (pq === 2 || pq === 3) zmask |= bit
    }
    const iFactor = ((yCount / 2) % 2 === 1) ? -1 : 1
    let tr = 0
    for (let col = 0; col < 16; col++) {
      const row = col ^ xmask
      const zPar = popcount(col & zmask) % 2
      const sign = zPar === 1 ? -iFactor : iFactor
      tr += sign * kMat[row * 16 + col]!
    }
    const coeff = tr / 4
    weights[kBody] = weights[kBody]! + coeff * coeff
  }
  const sumW = weights.reduce((a, b) => a + b, 0)
  return { weights, parsevalErr: Math.abs(sumW - frob2) }
}

function buildGellMannBasis(): readonly (readonly (readonly Complex64[])[])[] {
  const z = C_ZERO
  const s3 = 1 / Math.sqrt(3)
  const s2 = 1 / Math.sqrt(2)
  const s6 = 1 / Math.sqrt(6)
  const r = (x: number): Complex64 => ({ re: x, im: 0 })
  const im = (x: number): Complex64 => ({ re: 0, im: x })
  return [
    [[r(s3), z, z], [z, r(s3), z], [z, z, r(s3)]],
    [[z, r(s2), z], [r(s2), z, z], [z, z, z]],
    [[z, im(-s2), z], [im(s2), z, z], [z, z, z]],
    [[r(s2), z, z], [z, r(-s2), z], [z, z, z]],
    [[z, z, r(s2)], [z, z, z], [r(s2), z, z]],
    [[z, z, im(-s2)], [z, z, z], [im(s2), z, z]],
    [[z, z, z], [z, z, r(s2)], [z, r(s2), z]],
    [[z, z, z], [z, z, im(-s2)], [z, im(s2), z]],
    [[r(s6), z, z], [z, r(s6), z], [z, z, r(-2 * s6)]],
  ]
}

const GELL_MANN_BASIS = buildGellMannBasis()

export function gellMannKBodyWeights3T(kMat: Float64Array): {
  readonly weights: readonly number[]
  readonly parsevalErr: number
} {
  let frob2 = 0
  for (let i = 0; i < kMat.length; i++) frob2 += kMat[i]! * kMat[i]!

  const t1Re = new Float64Array(9 * 81)
  const t1Im = new Float64Array(9 * 81)
  for (let a0 = 0; a0 < 9; a0++) {
    const g = at(GELL_MANN_BASIS, a0)
    for (let r0 = 0; r0 < 3; r0++) {
      for (let c0 = 0; c0 < 3; c0++) {
        const gv = g[c0]![r0]!
        if (gv.re === 0 && gv.im === 0) continue
        for (let remR = 0; remR < 9; remR++) {
          const r = r0 * 9 + remR
          for (let remC = 0; remC < 9; remC++) {
            const c = c0 * 9 + remC
            const kv = kMat[r * 27 + c]!
            const idx = a0 * 81 + remR * 9 + remC
            t1Re[idx] = t1Re[idx]! + gv.re * kv
            t1Im[idx] = t1Im[idx]! + gv.im * kv
          }
        }
      }
    }
  }

  const t2Re = new Float64Array(81 * 9)
  const t2Im = new Float64Array(81 * 9)
  for (let a0 = 0; a0 < 9; a0++) {
    for (let a1 = 0; a1 < 9; a1++) {
      const g = at(GELL_MANN_BASIS, a1)
      for (let r1 = 0; r1 < 3; r1++) {
        for (let c1 = 0; c1 < 3; c1++) {
          const gv = g[c1]![r1]!
          if (gv.re === 0 && gv.im === 0) continue
          for (let r2 = 0; r2 < 3; r2++) {
            for (let c2 = 0; c2 < 3; c2++) {
              const sIdx = a0 * 81 + (r1 * 3 + r2) * 9 + (c1 * 3 + c2)
              const vRe = t1Re[sIdx]!
              const vIm = t1Im[sIdx]!
              const dIdx = (a0 * 9 + a1) * 9 + r2 * 3 + c2
              t2Re[dIdx] = t2Re[dIdx]! + (gv.re * vRe - gv.im * vIm)
              t2Im[dIdx] = t2Im[dIdx]! + (gv.re * vIm + gv.im * vRe)
            }
          }
        }
      }
    }
  }

  const weights = [0, 0, 0, 0]
  for (let a0 = 0; a0 < 9; a0++) {
    for (let a1 = 0; a1 < 9; a1++) {
      for (let a2 = 0; a2 < 9; a2++) {
        const g = at(GELL_MANN_BASIS, a2)
        let sRe = 0
        let sIm = 0
        for (let r2 = 0; r2 < 3; r2++) {
          for (let c2 = 0; c2 < 3; c2++) {
            const gv = g[c2]![r2]!
            if (gv.re === 0 && gv.im === 0) continue
            const sIdx = (a0 * 9 + a1) * 9 + r2 * 3 + c2
            const vRe = t2Re[sIdx]!
            const vIm = t2Im[sIdx]!
            sRe += gv.re * vRe - gv.im * vIm
            sIm += gv.re * vIm + gv.im * vRe
          }
        }
        const kb = (a0 > 0 ? 1 : 0) + (a1 > 0 ? 1 : 0) + (a2 > 0 ? 1 : 0)
        weights[kb] = weights[kb]! + sRe * sRe + sIm * sIm
      }
    }
  }
  const sumW = weights.reduce((a, b) => a + b, 0)
  return { weights, parsevalErr: Math.abs(sumW - frob2) }
}

function fitBwLinearRamp(
  kMat: Float64Array,
  hRamp: Float64Array,
  d: number,
): {
  readonly c0: number
  readonly alpha: number
  readonly r2: number
  readonly cosine: number
  readonly relRes: number
  readonly kBw: Float64Array
} {
  let trK = 0
  let trH = 0
  for (let i = 0; i < d; i++) {
    trK += kMat[i * d + i]!
    trH += hRamp[i * d + i]!
  }
  const mk = trK / d
  const mh = trH / d
  let dot = 0
  let nk2 = 0
  let nh2 = 0
  for (let r = 0; r < d; r++) {
    for (let c = 0; c < d; c++) {
      const idx = r * d + c
      const kt = kMat[idx]! - (r === c ? mk : 0)
      const ht = hRamp[idx]! - (r === c ? mh : 0)
      dot += kt * ht
      nk2 += kt * kt
      nh2 += ht * ht
    }
  }
  const alpha = nh2 > 1e-30 ? dot / nh2 : 0
  const c0 = mk - alpha * mh
  const cosine = nk2 * nh2 > 1e-30 ? dot / Math.sqrt(nk2 * nh2) : 0
  const r2 = cosine * cosine
  const kBw = new Float64Array(d * d)
  let res2 = 0
  for (let r = 0; r < d; r++) {
    for (let c = 0; c < d; c++) {
      const idx = r * d + c
      const v = alpha * hRamp[idx]! + (r === c ? c0 : 0)
      kBw[idx] = v
      const diff = kMat[idx]! - v
      res2 += diff * diff
    }
  }
  const relRes = nk2 > 1e-30 ? Math.sqrt(res2 / nk2) : 0
  return { c0, alpha, r2, cosine, relRes, kBw }
}

function qubitLadderMatvec(v: Float64Array, out: Float64Array, m: number, epsV: number): void {
  const dim = 256
  const jPerp = 0.6 + 0.5 * m
  const jPar = 1.0
  const hZ = 0.15
  const jAniso = 0.15
  const rungs: readonly (readonly [number, number])[] = [[0, 1], [2, 3], [4, 5], [6, 7]]
  const legs: readonly (readonly [number, number])[] = [[0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7]]
  out.fill(0)
  for (let s = 0; s < dim; s++) {
    const vs = v[s]!
    if (vs === 0) continue
    let diag = 0
    for (let i = 0; i < 8; i++) {
      const zi = ((s >> (7 - i)) & 1) === 0 ? 1 : -1
      diag -= hZ * zi
    }
    for (const [a, b] of rungs) {
      const za = ((s >> (7 - a)) & 1) === 0 ? 1 : -1
      const zb = ((s >> (7 - b)) & 1) === 0 ? 1 : -1
      const j = jPerp + (a === 2 ? 0.25 * epsV : 0)
      diag += j * za * zb
      const mask = (1 << (7 - a)) | (1 << (7 - b))
      if (za !== zb) out[s ^ mask] = out[s ^ mask]! + 2 * j * vs
      out[s ^ mask] = out[s ^ mask]! + jAniso * vs
    }
    for (const [a, b] of legs) {
      const za = ((s >> (7 - a)) & 1) === 0 ? 1 : -1
      const zb = ((s >> (7 - b)) & 1) === 0 ? 1 : -1
      diag += jPar * za * zb
      const mask = (1 << (7 - a)) | (1 << (7 - b))
      if (za !== zb) out[s ^ mask] = out[s ^ mask]! + 2 * jPar * vs
      out[s ^ mask] = out[s ^ mask]! + jAniso * vs
    }
    out[s] = out[s]! + diag * vs
  }
}

function buildQubitLadderBwRamp(m: number, invertedRamp = false): Float64Array {
  const dA = 16
  const jPerp = 0.6 + 0.5 * m
  const jPar = 1.0
  const hZ = 0.15
  const jAniso = 0.15
  const mat = new Float64Array(dA * dA)
  const dNear = invertedRamp ? 1.5 : 0.5
  const dFar = invertedRamp ? 0.5 : 1.5
  for (let s = 0; s < dA; s++) {
    let diag = 0
    for (let i = 0; i < 4; i++) {
      const dSite = i >= 2 ? dNear : dFar
      const zi = ((s >> (3 - i)) & 1) === 0 ? 1 : -1
      diag += dSite * (-hZ * zi)
    }
    const rungsA: readonly (readonly [number, number, number])[] = [[0, 1, dFar], [2, 3, dNear]]
    for (const [a, b, dR] of rungsA) {
      const za = ((s >> (3 - a)) & 1) === 0 ? 1 : -1
      const zb = ((s >> (3 - b)) & 1) === 0 ? 1 : -1
      diag += dR * jPerp * za * zb
      const mask = (1 << (3 - a)) | (1 << (3 - b))
      if (za !== zb) mat[(s ^ mask) * dA + s] = mat[(s ^ mask) * dA + s]! + dR * 2 * jPerp
      mat[(s ^ mask) * dA + s] = mat[(s ^ mask) * dA + s]! + dR * jAniso
    }
    for (const [a, b] of [[0, 2], [1, 3]] as const) {
      const dL = 1.0
      const za = ((s >> (3 - a)) & 1) === 0 ? 1 : -1
      const zb = ((s >> (3 - b)) & 1) === 0 ? 1 : -1
      diag += dL * jPar * za * zb
      const mask = (1 << (3 - a)) | (1 << (3 - b))
      if (za !== zb) mat[(s ^ mask) * dA + s] = mat[(s ^ mask) * dA + s]! + dL * 2 * jPar
      mat[(s ^ mask) * dA + s] = mat[(s ^ mask) * dA + s]! + dL * jAniso
    }
    mat[s * dA + s] = mat[s * dA + s]! + diag
  }
  return mat
}

function qutritLatticeMatvec(v: Float64Array, out: Float64Array, m: number, epsV: number): void {
  const pow3 = [243, 81, 27, 9, 3, 1]
  const dim = 729
  const diagField = [0.22, -0.08, -0.14]
  const hX = 0.2
  const jRung = 0.4 + 0.3 * m
  const jLeg = 0.65
  const jCut = 1.25
  const cPair = 0.22
  const bonds: readonly (readonly [number, number, number, boolean])[] = [
    [0, 1, jLeg, false],
    [0, 2, jLeg, false],
    [1, 2, jRung, true],
    [3, 4, jRung, false],
    [3, 5, jLeg, false],
    [4, 5, jLeg, false],
    [1, 3, jCut, false],
    [2, 4, jCut, false],
  ]
  out.fill(0)
  const d = [0, 0, 0, 0, 0, 0]
  for (let s = 0; s < dim; s++) {
    const vs = v[s]!
    if (vs === 0) continue
    let t = s
    for (let i = 0; i < 6; i++) {
      const p = pow3[i]!
      d[i] = Math.floor(t / p)
      t %= p
    }
    let diag = 0
    for (let i = 0; i < 6; i++) {
      const massMult = i === 0 || i === 5 ? 1 + 0.4 * m : 1
      const di = d[i]!
      diag -= massMult * diagField[di]!
      const p = pow3[i]!
      const s1 = s + ((di + 1) % 3 - di) * p
      const s2 = s + ((di + 2) % 3 - di) * p
      out[s1] = out[s1]! - hX * vs
      out[s2] = out[s2]! - hX * vs
    }
    for (const [a, b, j0, isPert] of bonds) {
      const j = j0 + (isPert ? epsV : 0)
      const da = d[a]!
      const db = d[b]!
      const pa = pow3[a]!
      const pb = pow3[b]!
      if (da === db) {
        diag += j
      } else {
        const sSw = s + (db - da) * pa + (da - db) * pb
        out[sSw] = out[sSw]! + j * vs
      }
      const s1 = s + ((da + 1) % 3 - da) * pa + ((db + 1) % 3 - db) * pb
      const s2 = s + ((da + 2) % 3 - da) * pa + ((db + 2) % 3 - db) * pb
      out[s1] = out[s1]! + cPair * vs
      out[s2] = out[s2]! + cPair * vs
    }
    out[s] = out[s]! + diag * vs
  }
}

function buildQutritLatticeBwRamp(m: number): Float64Array {
  const pow3 = [9, 3, 1]
  const dA = 27
  const diagField = [0.22, -0.08, -0.14]
  const hX = 0.2
  const jRung = 0.4 + 0.3 * m
  const jLeg = 0.65
  const cPair = 0.22
  const mat = new Float64Array(dA * dA)
  const bondsA: readonly (readonly [number, number, number, number])[] = [
    [0, 1, jLeg, 1.0],
    [0, 2, jLeg, 1.0],
    [1, 2, jRung, 0.5],
  ]
  for (let s = 0; s < dA; s++) {
    const d = [Math.floor(s / 9), Math.floor(s / 3) % 3, s % 3]
    let diag = 0
    for (let i = 0; i < 3; i++) {
      const ds = i === 0 ? 1.5 : 0.5
      const massMult = i === 0 ? 1 + 0.4 * m : 1
      const di = d[i]!
      diag += ds * (-massMult * diagField[di]!)
      const p = pow3[i]!
      const s1 = s + ((di + 1) % 3 - di) * p
      const s2 = s + ((di + 2) % 3 - di) * p
      mat[s1 * dA + s] = mat[s1 * dA + s]! - ds * hX
      mat[s2 * dA + s] = mat[s2 * dA + s]! - ds * hX
    }
    for (const [a, b, j, dbD] of bondsA) {
      const da = d[a]!
      const db = d[b]!
      const pa = pow3[a]!
      const pb = pow3[b]!
      if (da === db) {
        diag += dbD * j
      } else {
        const sSw = s + (db - da) * pa + (da - db) * pb
        mat[sSw * dA + s] = mat[sSw * dA + s]! + dbD * j
      }
      const s1 = s + ((da + 1) % 3 - da) * pa + ((db + 1) % 3 - db) * pb
      const s2 = s + ((da + 2) % 3 - da) * pa + ((db + 2) % 3 - db) * pb
      mat[s1 * dA + s] = mat[s1 * dA + s]! + dbD * cPair
      mat[s2 * dA + s] = mat[s2 * dA + s]! + dbD * cPair
    }
    mat[s * dA + s] = mat[s * dA + s]! + diag
  }
  return mat
}

function scrambledChaoticStateReal(dim: number, nLayers: number, seedOffset: number): Float64Array {
  const psi = new Float64Array(dim)
  psi[0] = 1
  for (let layer = 0; layer < nLayers; layer++) {
    const stride = 1 << (layer % 7)
    const shift = (layer * 13 + seedOffset) % dim
    for (let i = 0; i < dim; i++) {
      const partner = (i ^ stride) % dim
      if (i < partner) {
        const theta =
          0.713 +
          0.419 * Math.sin((layer + 1) * 17 + i * 31 + shift) +
          0.271 * Math.cos((layer + 3) * 23 + partner * 19)
        const c = Math.cos(theta)
        const s = Math.sin(theta)
        const a = psi[i]!
        const b = psi[partner]!
        psi[i] = c * a - s * b
        psi[partner] = s * a + c * b
      }
    }
    const step = ((layer * 29 + 11) % (dim - 1)) + 1
    for (let i = 0; i < dim - 1; i += 2) {
      const j = (i + step) % dim
      if (i !== j) {
        const theta = 0.531 + 0.389 * Math.cos(i * 7 + layer * 13 + seedOffset)
        const c = Math.cos(theta)
        const s = Math.sin(theta)
        const a = psi[i]!
        const b = psi[j]!
        psi[i] = c * a - s * b
        psi[j] = s * a + c * b
      }
    }
  }
  let n2 = 0
  for (let i = 0; i < dim; i++) n2 += psi[i]! * psi[i]!
  const inv = 1 / Math.sqrt(n2)
  for (let i = 0; i < dim; i++) psi[i] = psi[i]! * inv
  return psi
}

export interface ModularStateReport {
  readonly label: string
  readonly massM: number
  readonly groundEnergy: number
  readonly spectralGap: number
  readonly lanczosResidual: number
  readonly entropySA: number
  readonly areaLawEntropies: readonly number[]
  readonly traceErr: number
  readonly activeRank: number
  readonly dimA: number
  readonly eigFloor: number
  readonly minActiveEig: number
  readonly kbodyWeights: readonly number[]
  readonly parsevalErr: number
  readonly fLoc12: number
  readonly fNonloc3Plus: number
  readonly bwC0: number
  readonly bwSlopeAlpha: number
  readonly bwR2: number
  readonly bwCosine: number
  readonly bwRelResidual: number
  readonly firstLawDeltaS: number
  readonly firstLawTrKDrho: number
  readonly firstLawRelErr: number
  readonly firstLawTrKBwDrho: number
  readonly firstLawBwRelDev: number
}

export interface QubitAuditOptions {
  readonly eigFloor?: number
  readonly epsPert?: number
  readonly invertedBwRamp?: boolean
  readonly firstLawSignFlip?: boolean
}

export function analyzeQubitLadderMass(
  m: number,
  opts: QubitAuditOptions = {},
): ModularStateReport {
  const eigFloor = opts.eigFloor ?? 1e-12
  const epsPert = opts.epsPert ?? 1e-4
  const dim = 256
  const { e0, e1, psi0, residual } = lanczosGroundState(dim, 100, (v, o) =>
    qubitLadderMatvec(v, o, m, 0),
  )
  const areaLawEntropies: number[] = []
  for (let aSize = 1; aSize <= 4; aSize++) {
    const da = 1 << aSize
    const db = dim / da
    const rho = reducedDensityMatrixReal(psi0, da, db)
    const { eigenvalues } = symJacobi(rho, da)
    areaLawEntropies.push(entropyFromEigs(eigenvalues))
  }
  const rho0 = reducedDensityMatrixReal(psi0, 16, 16)
  const { kMat, activeRank, minActiveEig, entropy, traceErr } = modularHamiltonianFromPsiReal(
    psi0,
    16,
    16,
    eigFloor,
  )
  const { weights, parsevalErr } = pauliKBodyWeights4Q(kMat)
  const wNonId = weights[1]! + weights[2]! + weights[3]! + weights[4]!
  const fLoc12 = wNonId > 1e-30 ? (weights[1]! + weights[2]!) / wNonId : 0
  const fNonloc3Plus = wNonId > 1e-30 ? (weights[3]! + weights[4]!) / wNonId : 0

  const hRamp = buildQubitLadderBwRamp(m, opts.invertedBwRamp ?? false)
  const bw = fitBwLinearRamp(kMat, hRamp, 16)

  const { psi0: psiEps } = lanczosGroundState(dim, 100, (v, o) =>
    qubitLadderMatvec(v, o, m, epsPert),
  )
  const rhoEps = reducedDensityMatrixReal(psiEps, 16, 16)
  const evEps = symJacobi(rhoEps, 16).eigenvalues
  const firstLawDeltaS = entropyFromEigs(evEps) - entropy
  let trKDrho = 0
  let trKBwDrho = 0
  const signMult = opts.firstLawSignFlip ? -1 : 1
  for (let i = 0; i < 256; i++) {
    const dr = rhoEps[i]! - rho0[i]!
    trKDrho += signMult * kMat[i]! * dr
    trKBwDrho += bw.kBw[i]! * dr
  }
  const firstLawRelErr = Math.abs(firstLawDeltaS - trKDrho) / Math.max(Math.abs(firstLawDeltaS), 1e-18)
  const firstLawBwRelDev = Math.abs(trKDrho - trKBwDrho) / Math.max(Math.abs(trKDrho), 1e-18)

  return {
    label: `qubit_ladder_m=${m.toFixed(2)}`,
    massM: m,
    groundEnergy: e0,
    spectralGap: e1 - e0,
    lanczosResidual: residual,
    entropySA: entropy,
    areaLawEntropies,
    traceErr,
    activeRank,
    dimA: 16,
    eigFloor,
    minActiveEig,
    kbodyWeights: weights,
    parsevalErr,
    fLoc12,
    fNonloc3Plus,
    bwC0: bw.c0,
    bwSlopeAlpha: bw.alpha,
    bwR2: bw.r2,
    bwCosine: bw.cosine,
    bwRelResidual: bw.relRes,
    firstLawDeltaS,
    firstLawTrKDrho: trKDrho,
    firstLawRelErr,
    firstLawTrKBwDrho: trKBwDrho,
    firstLawBwRelDev,
  }
}

export function analyzeQubitChaoticControl(eigFloor = 1e-12): ModularStateReport {
  const dim = 256
  const psi = scrambledChaoticStateReal(dim, 12, 17)
  const areaLawEntropies: number[] = []
  for (let aSize = 1; aSize <= 4; aSize++) {
    const da = 1 << aSize
    const db = dim / da
    const rho = reducedDensityMatrixReal(psi, da, db)
    areaLawEntropies.push(entropyFromEigs(symJacobi(rho, da).eigenvalues))
  }
  const { kMat, activeRank, minActiveEig, entropy, traceErr } = modularHamiltonianFromPsiReal(
    psi,
    16,
    16,
    eigFloor,
  )
  const { weights, parsevalErr } = pauliKBodyWeights4Q(kMat)
  const wNonId = weights[1]! + weights[2]! + weights[3]! + weights[4]!
  const fLoc12 = wNonId > 1e-30 ? (weights[1]! + weights[2]!) / wNonId : 0
  const fNonloc3Plus = wNonId > 1e-30 ? (weights[3]! + weights[4]!) / wNonId : 0
  const bw = fitBwLinearRamp(kMat, buildQubitLadderBwRamp(1.0), 16)

  return {
    label: 'qubit_chaotic_control',
    massM: 0,
    groundEnergy: 0,
    spectralGap: 0,
    lanczosResidual: 0,
    entropySA: entropy,
    areaLawEntropies,
    traceErr,
    activeRank,
    dimA: 16,
    eigFloor,
    minActiveEig,
    kbodyWeights: weights,
    parsevalErr,
    fLoc12,
    fNonloc3Plus,
    bwC0: bw.c0,
    bwSlopeAlpha: bw.alpha,
    bwR2: bw.r2,
    bwCosine: bw.cosine,
    bwRelResidual: bw.relRes,
    firstLawDeltaS: 0,
    firstLawTrKDrho: 0,
    firstLawRelErr: 0,
    firstLawTrKBwDrho: 0,
    firstLawBwRelDev: 0,
  }
}

export function analyzeQutritLatticeMass(
  m: number,
  eigFloor = 1e-12,
  epsPert = 1e-4,
): ModularStateReport {
  const dim = 729
  const { e0, e1, psi0, residual } = lanczosGroundState(dim, 120, (v, o) =>
    qutritLatticeMatvec(v, o, m, 0),
  )
  const areaLawEntropies: number[] = []
  for (const da of [3, 9, 27]) {
    const db = dim / da
    const rho = reducedDensityMatrixReal(psi0, da, db)
    areaLawEntropies.push(entropyFromEigs(symJacobi(rho, da).eigenvalues))
  }
  const rho0 = reducedDensityMatrixReal(psi0, 27, 27)
  const { kMat, activeRank, minActiveEig, entropy, traceErr } = modularHamiltonianFromPsiReal(
    psi0,
    27,
    27,
    eigFloor,
  )
  const { weights, parsevalErr } = gellMannKBodyWeights3T(kMat)
  const wNonId = weights[1]! + weights[2]! + weights[3]!
  const fLoc12 = wNonId > 1e-30 ? (weights[1]! + weights[2]!) / wNonId : 0
  const fNonloc3Plus = wNonId > 1e-30 ? weights[3]! / wNonId : 0

  const bw = fitBwLinearRamp(kMat, buildQutritLatticeBwRamp(m), 27)

  const { psi0: psiEps } = lanczosGroundState(dim, 120, (v, o) =>
    qutritLatticeMatvec(v, o, m, epsPert),
  )
  const rhoEps = reducedDensityMatrixReal(psiEps, 27, 27)
  const firstLawDeltaS = entropyFromEigs(symJacobi(rhoEps, 27).eigenvalues) - entropy
  let trKDrho = 0
  let trKBwDrho = 0
  for (let i = 0; i < 729; i++) {
    const dr = rhoEps[i]! - rho0[i]!
    trKDrho += kMat[i]! * dr
    trKBwDrho += bw.kBw[i]! * dr
  }
  const firstLawRelErr = Math.abs(firstLawDeltaS - trKDrho) / Math.max(Math.abs(firstLawDeltaS), 1e-18)
  const firstLawBwRelDev = Math.abs(trKDrho - trKBwDrho) / Math.max(Math.abs(trKDrho), 1e-18)

  return {
    label: `qutrit_lattice_m=${m.toFixed(2)}`,
    massM: m,
    groundEnergy: e0,
    spectralGap: e1 - e0,
    lanczosResidual: residual,
    entropySA: entropy,
    areaLawEntropies,
    traceErr,
    activeRank,
    dimA: 27,
    eigFloor,
    minActiveEig,
    kbodyWeights: weights,
    parsevalErr,
    fLoc12,
    fNonloc3Plus,
    bwC0: bw.c0,
    bwSlopeAlpha: bw.alpha,
    bwR2: bw.r2,
    bwCosine: bw.cosine,
    bwRelResidual: bw.relRes,
    firstLawDeltaS,
    firstLawTrKDrho: trKDrho,
    firstLawRelErr,
    firstLawTrKBwDrho: trKBwDrho,
    firstLawBwRelDev,
  }
}

export function analyzeQutritChaoticControl(eigFloor = 1e-12): ModularStateReport {
  const dim = 729
  const psi = scrambledChaoticStateReal(dim, 12, 43)
  const areaLawEntropies: number[] = []
  for (const da of [3, 9, 27]) {
    const db = dim / da
    const rho = reducedDensityMatrixReal(psi, da, db)
    areaLawEntropies.push(entropyFromEigs(symJacobi(rho, da).eigenvalues))
  }
  const { kMat, activeRank, minActiveEig, entropy, traceErr } = modularHamiltonianFromPsiReal(
    psi,
    27,
    27,
    eigFloor,
  )
  const { weights, parsevalErr } = gellMannKBodyWeights3T(kMat)
  const wNonId = weights[1]! + weights[2]! + weights[3]!
  const fLoc12 = wNonId > 1e-30 ? (weights[1]! + weights[2]!) / wNonId : 0
  const fNonloc3Plus = wNonId > 1e-30 ? weights[3]! / wNonId : 0
  const bw = fitBwLinearRamp(kMat, buildQutritLatticeBwRamp(1.0), 27)

  return {
    label: 'qutrit_chaotic_control',
    massM: 0,
    groundEnergy: 0,
    spectralGap: 0,
    lanczosResidual: 0,
    entropySA: entropy,
    areaLawEntropies,
    traceErr,
    activeRank,
    dimA: 27,
    eigFloor,
    minActiveEig,
    kbodyWeights: weights,
    parsevalErr,
    fLoc12,
    fNonloc3Plus,
    bwC0: bw.c0,
    bwSlopeAlpha: bw.alpha,
    bwR2: bw.r2,
    bwCosine: bw.cosine,
    bwRelResidual: bw.relRes,
    firstLawDeltaS: 0,
    firstLawTrKDrho: 0,
    firstLawRelErr: 0,
    firstLawTrKBwDrho: 0,
    firstLawBwRelDev: 0,
  }
}

export interface Part2AreaLawModularReport {
  readonly eigFloor: number
  readonly epsPert: number
  readonly qubitLadder: {
    readonly nSites: number
    readonly dimTotal: number
    readonly sizeA: number
    readonly dimA: number
    readonly basisCount: number
    readonly gappedSweep: readonly ModularStateReport[]
    readonly chaoticControl: ModularStateReport
  }
  readonly qutritLattice: {
    readonly nSites: number
    readonly dimTotal: number
    readonly sizeA: number
    readonly dimA: number
    readonly basisCount: number
    readonly gappedSweep: readonly ModularStateReport[]
    readonly chaoticControl: ModularStateReport
  }
}

export interface CurvedD4OverlapAndJacobsonSuite {
  readonly mode: 'smoke' | 'full'
  readonly part1CurvedD4Overlap: Part1CurvedD4OverlapReport
  readonly part2AreaLawModular: Part2AreaLawModularReport
}

export function runFullCurvedD4OverlapAndJacobsonSuite(
  mode: 'smoke' | 'full',
): CurvedD4OverlapAndJacobsonSuite {
  const part1CurvedD4Overlap = runCurvedD4OverlapAudit(mode)
  const eigFloor = 1e-12
  const epsPert = 1e-4
  const masses = [2.0, 1.0, 0.5, 0.1]
  const qubitSweep = masses.map((m) => analyzeQubitLadderMass(m, { eigFloor, epsPert }))
  const qubitChaos = analyzeQubitChaoticControl(eigFloor)
  const qutritSweep = masses.map((m) => analyzeQutritLatticeMass(m, eigFloor, epsPert))
  const qutritChaos = analyzeQutritChaoticControl(eigFloor)

  return {
    mode,
    part1CurvedD4Overlap,
    part2AreaLawModular: {
      eigFloor,
      epsPert,
      qubitLadder: {
        nSites: 8,
        dimTotal: 256,
        sizeA: 4,
        dimA: 16,
        basisCount: 256,
        gappedSweep: qubitSweep,
        chaoticControl: qubitChaos,
      },
      qutritLattice: {
        nSites: 6,
        dimTotal: 729,
        sizeA: 3,
        dimA: 27,
        basisCount: 729,
        gappedSweep: qutritSweep,
        chaoticControl: qutritChaos,
      },
    },
  }
}
