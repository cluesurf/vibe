// =================================================================================================
// LIVE SL(2, C) EPRL 4-SIMPLEX VERTEX BOOSTERS & BDFGH ASYMPTOTICS, WAVE-ZONE 3+1D QUADRUPOLE
// BSSN EXTRACTION & 1/r PEELING, AND CURVED-METRIC 4D D_4 LATTICE OVERLAP OPERATOR
// =================================================================================================
//
// Strictly deterministic (zero random calls, zero PRNGs), zero external dependencies,
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).
//
// Epistemic Scope:
//   - Tier A (exact algebraic and calculus identities proved in Lean 4):
//       * SL(2, C) principal-series boost r = 0 reduction, Mobius Haar-measure Jacobian
//         dx'/dx = (cosh r - x sinh r)^{-2}, and exact gamma -> -gamma conjugation symmetry.
//       * BDFGH lambda^{-12} scaling from the 24-real-dimensional SL(2, C)^4 Hessian and strict
//         exponential non-closure suppression exp(-c lambda) < 1.
//       * Wave-zone 1/r radiative peeling vs 1/r^3 tidal decay separation, outgoing radiation
//         matching (B_+ = E_+ => Psi_4 = 2 E_+, Psi_0 = 0), and l = 0 Birkhoff annihilation.
//       * Exact Spin(4) = SU(2)_L x SU(2)_R edge-connection unitarity and curved-lattice
//         Ginsparg-Wilson identity D_ov gamma_5 + gamma_5 D_ov = a D_ov gamma_5 D_ov.
//       * Exact 4D conformal Ricci scalar R = -6 e^{-2 sigma}(Delta sigma + |nabla sigma|^2),
//         torus integration-by-parts positivity, and a_1(R) flat-limit vanishing and linearity.
//   - Tier B (live finite-grid/finite-spin evaluations with < 1e-9 TS <-> Rust parity):
//       * Live SU(2) 3j/6j/{15j}, Speziale SL(2, C) boosts d^{(gamma j, j)}_{l j p}(r), 4-valent
//         boosters B_4, K_5 vertex amplitudes A_v(j; gamma), and live CP^1 + r-quadrature BDFGH
//         asymptotics across Lorentzian, vector-geometry, and non-closure boundaries.
//       * Live 3+1D harmonic-slicing quadrupole BSSN evolution on a periodic 3-torus with compact
//         C^4 massive scalar source strictly inside r < R_src = 1.6 and wave-zone extraction at
//         r_1 = 3.2 and r_2 = 4.4 on D_4-Symanzik vs Z^3 stencils plus l = 0 Birkhoff control.
//       * Live curved-metric 4D D_4 lattice Neuberger overlap operator D_ov(g) on the 128-site
//         (dim = 512) D_4 torus with Spin(4) edge connections, non-flat plaquette holonomy, exact
//         Ginsparg-Wilson verification, and curved Seeley-DeWitt a_1(R) heat-kernel regression.
//   - Tier C (explicitly open boundaries):
//       * Full continuum non-perturbative 4D quantum gravity from bare {3,4,3,4} dynamics, global
//         nonlinear 3+1D PDE well-posedness to scri^+, and arbitrary non-conformal curved 4D
//         lattices in the a -> 0 continuum limit remain explicitly open.
// =================================================================================================

export type RunMode = 'smoke' | 'full'
export type StencilMode = 'D4_Symanzik' | 'Z3_2ndOrder'
export type QuadrupoleMode = 'plus_Y22' | 'cross_Y22' | 'spherical_l0'

const PI = Math.PI

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

function remEuclid(a: number, m: number): number {
  const r = a % m
  return r < 0 ? r + m : r
}

export interface C64 {
  readonly re: number
  readonly im: number
}

const C_ZERO: C64 = { re: 0, im: 0 }
const C_ONE: C64 = { re: 1, im: 0 }

function cNew(re: number, im: number): C64 {
  return { re, im }
}
function cCis(th: number): C64 {
  return { re: Math.cos(th), im: Math.sin(th) }
}
function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cDiv(a: C64, b: C64): C64 {
  const d = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}
function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}
function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}
function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}
function cArg(a: C64): number {
  return Math.atan2(a.im, a.re)
}
function cLn(a: C64): C64 {
  return { re: Math.log(cAbs(a)), im: cArg(a) }
}
function cExp(a: C64): C64 {
  const r = Math.exp(a.re)
  return { re: r * Math.cos(a.im), im: r * Math.sin(a.im) }
}

export function gaussLegendre(n: number): { readonly x: Float64Array; readonly w: Float64Array } {
  const x = new Float64Array(n)
  const w = new Float64Array(n)
  const m = (n + 1) >> 1
  for (let i = 0; i < m; i++) {
    let z = Math.cos((PI * (i + 0.75)) / (n + 0.5))
    let pp = 0
    for (let it = 0; it < 50; it++) {
      let p1 = 1
      let p2 = 0
      for (let j = 1; j <= n; j++) {
        const p3 = p2
        p2 = p1
        p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
      }
      pp = (n * (z * p1 - p2)) / (z * z - 1)
      const dz = p1 / pp
      z -= dz
      if (Math.abs(dz) < 1e-15) break
    }
    x[i] = -z
    x[n - 1 - i] = z
    const wi = 2 / ((1 - z * z) * pp * pp)
    w[i] = wi
    w[n - 1 - i] = wi
  }
  return { x, w }
}

// =================================================================================================
// PART 1: LIVE SL(2, C) EPRL 4-SIMPLEX BOOSTER INTEGRATION (B_4) & BDFGH COHERENT ASYMPTOTICS
// =================================================================================================

export class RacahTables {
  readonly lnFact: Float64Array
  readonly glWX: Float64Array
  readonly glWW: Float64Array
  readonly glRX: Float64Array
  readonly glRW: Float64Array

  constructor(maxN = 160, nGlW = 28, nGlR = 12) {
    this.lnFact = new Float64Array(maxN + 1)
    for (let i = 2; i <= maxN; i++) {
      this.lnFact[i] = this.lnFact[i - 1]! + Math.log(i)
    }
    const glW = gaussLegendre(nGlW)
    const glR = gaussLegendre(nGlR)
    this.glWX = glW.x
    this.glWW = glW.w
    this.glRX = glR.x
    this.glRW = glR.w
  }

  lnTri(dj1: number, dj2: number, dj3: number): number | null {
    if (dj1 < 0 || dj2 < 0 || dj3 < 0) return null
    const s = dj1 + dj2 + dj3
    if ((s & 1) !== 0) return null
    const a = (dj1 + dj2 - dj3) >> 1
    const b = (dj1 - dj2 + dj3) >> 1
    const c = (-dj1 + dj2 + dj3) >> 1
    const d = (s >> 1) + 1
    if (a < 0 || b < 0 || c < 0) return null
    return 0.5 * (this.lnFact[a]! + this.lnFact[b]! + this.lnFact[c]! - this.lnFact[d]!)
  }

  wigner3j(dj1: number, dj2: number, dj3: number, dm1: number, dm2: number, dm3: number): number {
    if (dm1 + dm2 + dm3 !== 0) return 0
    if (Math.abs(dm1) > dj1 || Math.abs(dm2) > dj2 || Math.abs(dm3) > dj3) return 0
    if (((dj1 + dm1) & 1) !== 0 || ((dj2 + dm2) & 1) !== 0 || ((dj3 + dm3) & 1) !== 0) return 0
    const lnD = this.lnTri(dj1, dj2, dj3)
    if (lnD === null) return 0
    const lf = this.lnFact
    const lnPref =
      lnD +
      0.5 *
        (lf[(dj1 + dm1) >> 1]! +
          lf[(dj1 - dm1) >> 1]! +
          lf[(dj2 + dm2) >> 1]! +
          lf[(dj2 - dm2) >> 1]! +
          lf[(dj3 + dm3) >> 1]! +
          lf[(dj3 - dm3) >> 1]!)
    const k1 = (dj1 + dj2 - dj3) >> 1
    const k2 = (dj1 - dm1) >> 1
    const k3 = (dj2 + dm2) >> 1
    const l1 = (dj3 - dj2 + dm1) >> 1
    const l2 = (dj3 - dj1 - dm2) >> 1
    const tMin = Math.max(0, -l1, -l2)
    const tMax = Math.min(k1, k2, k3)
    let sum = 0
    for (let t = tMin; t <= tMax; t++) {
      const lnDen = lf[t]! + lf[l1 + t]! + lf[l2 + t]! + lf[k1 - t]! + lf[k2 - t]! + lf[k3 - t]!
      sum += ((t & 1) === 0 ? 1 : -1) * Math.exp(lnPref - lnDen)
    }
    const phaseExp = (dj1 - dj2 - dm3) >> 1
    const phase = remEuclid(phaseExp, 2) === 0 ? 1 : -1
    return phase * sum
  }

  wigner6j(dj1: number, dj2: number, dj3: number, dj4: number, dj5: number, dj6: number): number {
    const t1 = this.lnTri(dj1, dj2, dj3)
    if (t1 === null) return 0
    const t2 = this.lnTri(dj1, dj5, dj6)
    if (t2 === null) return 0
    const t3 = this.lnTri(dj4, dj2, dj6)
    if (t3 === null) return 0
    const t4 = this.lnTri(dj4, dj5, dj3)
    if (t4 === null) return 0
    const lnPref = t1 + t2 + t3 + t4
    const lf = this.lnFact
    const s1 = (dj1 + dj2 + dj3) >> 1
    const s2 = (dj1 + dj5 + dj6) >> 1
    const s3 = (dj4 + dj2 + dj6) >> 1
    const s4 = (dj4 + dj5 + dj3) >> 1
    const u1 = (dj1 + dj2 + dj4 + dj5) >> 1
    const u2 = (dj2 + dj3 + dj5 + dj6) >> 1
    const u3 = (dj3 + dj1 + dj6 + dj4) >> 1
    const zMin = Math.max(s1, s2, s3, s4)
    const zMax = Math.min(u1, u2, u3)
    let sum = 0
    for (let z = zMin; z <= zMax; z++) {
      const lnTerm =
        lnPref +
        lf[z + 1]! -
        lf[z - s1]! -
        lf[z - s2]! -
        lf[z - s3]! -
        lf[z - s4]! -
        lf[u1 - z]! -
        lf[u2 - z]! -
        lf[u3 - z]!
      sum += ((z & 1) === 0 ? 1 : -1) * Math.exp(lnTerm)
    }
    return sum
  }

  wigner15jFirstKind(e: readonly number[], r: readonly number[]): number {
    const p = [e[9]!, e[0]!, e[1]!, e[2]!, e[3]!, e[4]!]
    const q = [e[4]!, e[5]!, e[6]!, e[7]!, e[8]!, e[9]!]
    let dxMin = 0
    let dxMax = 1e9
    let parity = -1
    for (let k = 0; k < 5; k++) {
      const pk = p[k]!
      const qk = q[k]!
      const lo = Math.abs(pk - qk)
      const hi = pk + qk
      if (lo > dxMin) dxMin = lo
      if (hi < dxMax) dxMax = hi
      const par = remEuclid(pk + qk, 2)
      if (parity < 0) parity = par
      else if (parity !== par) return 0
    }
    if (dxMin > dxMax) return 0
    let dx = dxMin
    if (remEuclid(dx, 2) !== parity) dx += 1
    let sum = 0
    while (dx <= dxMax) {
      let prod = 1
      let nonzero = true
      for (let k = 0; k < 5; k++) {
        const s6 = this.wigner6j(p[k]!, q[k]!, dx, q[k + 1]!, p[k + 1]!, r[k]!)
        if (s6 === 0) {
          nonzero = false
          break
        }
        prod *= s6
      }
      if (nonzero) {
        const signX = (dx & 1) === 0 ? 1 : -1
        sum += signX * (dx + 1) * prod
      }
      dx += 2
    }
    let phase2 = 0
    for (let k = 0; k < 10; k++) phase2 += e[k]!
    for (let k = 0; k < 5; k++) phase2 += r[k]!
    const phase = remEuclid(phase2 >> 1, 2) === 0 ? 1 : -1
    return phase * sum
  }

  wignerSmallDCS(dj: number, dm1: number, dm2: number, c: number, s: number): number {
    if (
      Math.abs(dm1) > dj ||
      Math.abs(dm2) > dj ||
      ((dj + dm1) & 1) !== 0 ||
      ((dj + dm2) & 1) !== 0
    ) {
      return 0
    }
    const a = (dj + dm1) >> 1
    const b = (dj - dm1) >> 1
    const cp = (dj + dm2) >> 1
    const dp = (dj - dm2) >> 1
    const lf = this.lnFact
    const lnPref = 0.5 * (lf[a]! + lf[b]! + lf[cp]! + lf[dp]!)
    const kMin = Math.max(0, (dm2 - dm1) >> 1)
    const kMax = Math.min(b, cp)
    const diff = (dm1 - dm2) >> 1
    let sum = 0
    for (let k = kMin; k <= kMax; k++) {
      const lnDen = lf[cp - k]! + lf[b - k]! + lf[k]! + lf[k + diff]!
      const coeff = Math.exp(lnPref - lnDen)
      const cExp = cp + b - 2 * k
      const sExp = 2 * k + diff
      const sign = remEuclid(k + diff, 2) === 0 ? 1 : -1
      sum += sign * coeff * Math.pow(c, cExp) * Math.pow(s, sExp)
    }
    return sum
  }

  sl2cBoostD(rho: number, dk: number, dl: number, dj: number, dp: number, r: number): C64 {
    if (Math.abs(dp) > dl || Math.abs(dp) > dj || Math.abs(dk) > dl || Math.abs(dk) > dj) {
      return C_ZERO
    }
    if (((dl + dp) & 1) !== 0 || ((dj + dp) & 1) !== 0 || ((dl + dk) & 1) !== 0) {
      return C_ZERO
    }
    const norm = Math.sqrt((dl + 1) * (dj + 1))
    const nW = this.glWX.length
    if (Math.abs(r) < 1e-4) {
      const cr = Math.cosh(r)
      const sr = Math.sinh(r)
      let accRe = 0
      let accIm = 0
      for (let idx = 0; idx < nW; idx++) {
        const x = this.glWX[idx]!
        const wt = this.glWW[idx]!
        const lam2 = cr - x * sr
        const xp = (x * cr - sr) / lam2
        const c1 = Math.sqrt(Math.max(0, 0.5 * (1 + x)))
        const s1 = Math.sqrt(Math.max(0, 0.5 * (1 - x)))
        const c2 = Math.sqrt(Math.max(0, 0.5 * (1 + xp)))
        const s2 = Math.sqrt(Math.max(0, 0.5 * (1 - xp)))
        const d1 = this.wignerSmallDCS(dl, dk, dp, c1, s1)
        const d2 = this.wignerSmallDCS(dj, dk, dp, c2, s2)
        const ph = rho * Math.log(lam2)
        const fac = (wt * d1 * d2) / lam2
        accRe += fac * Math.cos(ph)
        accIm += fac * Math.sin(ph)
      }
      return { re: 0.5 * norm * accRe, im: 0.5 * norm * accIm }
    }

    const rAbs = Math.abs(r)
    const halfR = 0.5 * rAbs
    const invSinh = 1 / Math.sinh(rAbs)
    const signR = r >= 0 ? 1 : -1
    let accRe = 0
    let accIm = 0
    for (let idx = 0; idx < nW; idx++) {
      const w = halfR * this.glWX[idx]!
      const wt = this.glWW[idx]!
      const c1Sq = Math.min(1, Math.max(0, Math.exp(halfR - w) * Math.sinh(halfR + w) * invSinh))
      const s1Sq = Math.min(1, Math.max(0, Math.exp(-halfR - w) * Math.sinh(halfR - w) * invSinh))
      const c2Sq = Math.min(1, Math.max(0, Math.exp(-halfR + w) * Math.sinh(halfR + w) * invSinh))
      const s2Sq = Math.min(1, Math.max(0, Math.exp(halfR + w) * Math.sinh(halfR - w) * invSinh))
      let c1: number
      let s1: number
      let c2: number
      let s2: number
      if (signR > 0) {
        c1 = Math.sqrt(c1Sq)
        s1 = Math.sqrt(s1Sq)
        c2 = Math.sqrt(c2Sq)
        s2 = Math.sqrt(s2Sq)
      } else {
        c1 = Math.sqrt(c2Sq)
        s1 = Math.sqrt(s2Sq)
        c2 = Math.sqrt(c1Sq)
        s2 = Math.sqrt(s1Sq)
      }
      const d1 = this.wignerSmallDCS(dl, dk, dp, c1, s1)
      const d2 = this.wignerSmallDCS(dj, dk, dp, c2, s2)
      const ph = -2 * rho * signR * w
      const fac = wt * d1 * d2
      accRe += fac * Math.cos(ph)
      accIm += fac * Math.sin(ph)
    }
    const sc = norm * halfR * invSinh
    return { re: sc * accRe, im: sc * accIm }
  }

  intertwiner4(dj: readonly [number, number, number, number], di: number, dp: readonly [number, number, number, number]): number {
    if (dp[0] + dp[1] + dp[2] + dp[3] !== 0) return 0
    const dm = -(dp[0] + dp[1])
    if (Math.abs(dm) > di || ((di + dm) & 1) !== 0) return 0
    const w1 = this.wigner3j(dj[0], dj[1], di, dp[0], dp[1], dm)
    if (w1 === 0) return 0
    const w2 = this.wigner3j(di, dj[2], dj[3], -dm, dp[2], dp[3])
    if (w2 === 0) return 0
    const phase = remEuclid((di - dm) >> 1, 2) === 0 ? 1 : -1
    return Math.sqrt(di + 1) * phase * w1 * w2
  }

  boosterB4(
    dj: readonly [number, number, number, number],
    dl: readonly [number, number, number, number],
    di: number,
    dkInt: number,
    gamma: number,
    rMax: number,
    boostRScale = 1,
  ): C64 {
    const pTerms: Array<{ readonly p: readonly [number, number, number, number]; readonly coeff: number }> = []
    for (let p0 = -dj[0]; p0 <= dj[0]; p0 += 2) {
      for (let p1 = -dj[1]; p1 <= dj[1]; p1 += 2) {
        for (let p2 = -dj[2]; p2 <= dj[2]; p2 += 2) {
          const p3 = -(p0 + p1 + p2)
          if (Math.abs(p3) <= dj[3] && ((dj[3] + p3) & 1) === 0) {
            const p: readonly [number, number, number, number] = [p0, p1, p2, p3]
            const wi = this.intertwiner4(dj, di, p)
            if (Math.abs(wi) > 1e-16) {
              const wk = this.intertwiner4(dl, dkInt, p)
              if (Math.abs(wk) > 1e-16) {
                pTerms.push({ p, coeff: wi * wk })
              }
            }
          }
        }
      }
    }
    if (pTerms.length === 0) return C_ZERO
    const panels = [0, 0.8, 2.0, 4.0, rMax]
    let totRe = 0
    let totIm = 0
    const nR = this.glRX.length
    for (let seg = 0; seg < 4; seg++) {
      const a = panels[seg]!
      const b = panels[seg + 1]!
      if (b <= a) continue
      const mid = 0.5 * (a + b)
      const half = 0.5 * (b - a)
      for (let qi = 0; qi < nR; qi++) {
        const r = mid + half * this.glRX[qi]!
        const sh = Math.sinh(r)
        const wr = half * this.glRW[qi]! * sh * sh
        const dSlots: C64[][] = []
        for (let s = 0; s < 4; s++) {
          const djs = dj[s]!
          const dls = dl[s]!
          const rho = gamma * 0.5 * djs
          const arr: C64[] = []
          for (let pp = -djs; pp <= djs; pp += 2) {
            arr.push(this.sl2cBoostD(rho, djs, dls, djs, pp, r * boostRScale))
          }
          dSlots.push(arr)
        }
        let rRe = 0
        let rIm = 0
        for (const term of pTerms) {
          const d0 = dSlots[0]![(term.p[0] + dj[0]) >> 1]!
          const d1 = dSlots[1]![(term.p[1] + dj[1]) >> 1]!
          const d2 = dSlots[2]![(term.p[2] + dj[2]) >> 1]!
          const d3 = dSlots[3]![(term.p[3] + dj[3]) >> 1]!
          const pr = cMul(cMul(d0, d1), cMul(d2, d3))
          rRe += term.coeff * pr.re
          rIm += term.coeff * pr.im
        }
        totRe += wr * rRe
        totIm += wr * rIm
      }
    }
    const inv4pi = 1 / (4 * PI)
    return { re: totRe * inv4pi, im: totIm * inv4pi }
  }

  eprlK5VertexAmp(dj: number, di: number, gamma: number, deltaL: number, rMax: number): C64 {
    const cache = new Map<string, C64>()
    const dj4: readonly [number, number, number, number] = [dj, dj, dj, dj]
    const getB4 = (dl: readonly [number, number, number, number], dkInt: number): C64 => {
      const key = `${dl[0]},${dl[1]},${dl[2]},${dl[3]}:${dkInt}`
      const hit = cache.get(key)
      if (hit !== undefined) return hit
      const val = this.boosterB4(dj4, dl, di, dkInt, gamma, rMax)
      cache.set(key, val)
      return val
    }
    const vals: number[] = []
    for (let d = 0; d <= deltaL; d++) vals.push(dj + 2 * d)
    let ampRe = 0
    let ampIm = 0
    for (const l01 of vals) {
      for (const l12 of vals) {
        for (const l23 of vals) {
          for (const l02 of vals) {
            for (const l03 of vals) {
              for (const l13 of vals) {
                const dl0: readonly [number, number, number, number] = [dj, l02, l01, l03]
                const dl1: readonly [number, number, number, number] = [l01, l13, l12, dj]
                const dl2: readonly [number, number, number, number] = [l12, dj, l23, l02]
                const dl3: readonly [number, number, number, number] = [l23, l03, dj, l13]

                const k0Lo = Math.max(Math.abs(dl0[0] - dl0[1]), Math.abs(dl0[2] - dl0[3]))
                const k0Hi = Math.min(dl0[0] + dl0[1], dl0[2] + dl0[3])
                const k1Lo = Math.max(Math.abs(dl1[0] - dl1[1]), Math.abs(dl1[2] - dl1[3]))
                const k1Hi = Math.min(dl1[0] + dl1[1], dl1[2] + dl1[3])
                const k2Lo = Math.max(Math.abs(dl2[0] - dl2[1]), Math.abs(dl2[2] - dl2[3]))
                const k2Hi = Math.min(dl2[0] + dl2[1], dl2[2] + dl2[3])
                const k3Lo = Math.max(Math.abs(dl3[0] - dl3[1]), Math.abs(dl3[2] - dl3[3]))
                const k3Hi = Math.min(dl3[0] + dl3[1], dl3[2] + dl3[3])

                for (let k0 = k0Lo; k0 <= k0Hi; k0 += 2) {
                  const b0 = getB4(dl0, k0)
                  if (cAbs(b0) <= 1e-16) continue
                  for (let k1 = k1Lo; k1 <= k1Hi; k1 += 2) {
                    const b1 = getB4(dl1, k1)
                    if (cAbs(b1) <= 1e-16) continue
                    const b01 = cMul(b0, b1)
                    for (let k2 = k2Lo; k2 <= k2Hi; k2 += 2) {
                      const b2 = getB4(dl2, k2)
                      if (cAbs(b2) <= 1e-16) continue
                      const b012 = cMul(b01, b2)
                      for (let k3 = k3Lo; k3 <= k3Hi; k3 += 2) {
                        const b3 = getB4(dl3, k3)
                        if (cAbs(b3) <= 1e-16) continue
                        const s15 = this.wigner15jFirstKind(
                          [k0, l01, k1, l12, k2, l23, k3, dj, di, dj],
                          [l02, l03, l13, dj, dj],
                        )
                        if (s15 !== 0) {
                          const norm = Math.sqrt((k0 + 1) * (k1 + 1) * (k2 + 1) * (k3 + 1) * (di + 1))
                          const pr = cMul(b012, b3)
                          ampRe += norm * s15 * pr.re
                          ampIm += norm * s15 * pr.im
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    return { re: ampRe, im: ampIm }
  }
}

interface Mat2C {
  readonly m00: C64
  readonly m01: C64
  readonly m10: C64
  readonly m11: C64
}

const MAT2_ID: Mat2C = { m00: C_ONE, m01: C_ZERO, m10: C_ZERO, m11: C_ONE }

function mat2Mul(a: Mat2C, b: Mat2C): Mat2C {
  return {
    m00: cAdd(cMul(a.m00, b.m00), cMul(a.m01, b.m10)),
    m01: cAdd(cMul(a.m00, b.m01), cMul(a.m01, b.m11)),
    m10: cAdd(cMul(a.m10, b.m00), cMul(a.m11, b.m10)),
    m11: cAdd(cMul(a.m10, b.m01), cMul(a.m11, b.m11)),
  }
}

function mat2Dag(a: Mat2C): Mat2C {
  return { m00: cConj(a.m00), m01: cConj(a.m10), m10: cConj(a.m01), m11: cConj(a.m11) }
}

function mat2Act(a: Mat2C, v: readonly [C64, C64]): readonly [C64, C64] {
  return [
    cAdd(cMul(a.m00, v[0]), cMul(a.m01, v[1])),
    cAdd(cMul(a.m10, v[0]), cMul(a.m11, v[1])),
  ]
}

function mat2FromSl2cAlg(theta: readonly [number, number, number], eta: readonly [number, number, number]): Mat2C {
  const a0 = cNew(0.5 * eta[0], -0.5 * theta[0])
  const a1 = cNew(0.5 * eta[1], -0.5 * theta[1])
  const a2 = cNew(0.5 * eta[2], -0.5 * theta[2])
  const z2 = cAdd(cAdd(cMul(a0, a0), cMul(a1, a1)), cMul(a2, a2))
  const r = cAbs(z2)
  let ch: C64
  let shOverZ: C64
  if (r < 1e-14) {
    ch = cAdd(C_ONE, cScale(z2, 0.5))
    shOverZ = cAdd(C_ONE, cScale(z2, 1 / 6))
  } else {
    const zr = Math.sqrt(r)
    const za = 0.5 * cArg(z2)
    const z = cNew(zr * Math.cos(za), zr * Math.sin(za))
    const ez = cExp(z)
    const emz = cExp(cScale(z, -1))
    ch = cScale(cAdd(ez, emz), 0.5)
    shOverZ = cDiv(cScale(cSub(ez, emz), 0.5), z)
  }
  const b0 = cMul(a0, shOverZ)
  const b1 = cMul(a1, shOverZ)
  const b2 = cMul(a2, shOverZ)
  const negIB1 = cNew(b1.im, -b1.re)
  const posIB1 = cNew(-b1.im, b1.re)
  return {
    m00: cAdd(ch, b2),
    m01: cAdd(b0, negIB1),
    m10: cAdd(b0, posIB1),
    m11: cSub(ch, b2),
  }
}

function spinorFromDir(n: readonly [number, number, number]): readonly [C64, C64] {
  const norm = Math.hypot(n[0], n[1], n[2])
  const nx = n[0] / norm
  const ny = n[1] / norm
  const nz = n[2] / norm
  const c = Math.sqrt(Math.max(0, 0.5 * (1 + nz)))
  if (c < 1e-12) return [C_ZERO, C_ONE]
  const s = Math.sqrt(Math.max(0, 0.5 * (1 - nz)))
  const phi = Math.atan2(ny, nx)
  return [cNew(c, 0), cScale(cCis(phi), s)]
}

function spinorJConj(xi: readonly [C64, C64]): readonly [C64, C64] {
  return [cScale(cConj(xi[1]), -1), cConj(xi[0])]
}

function spinorDot(u: readonly [C64, C64], v: readonly [C64, C64]): C64 {
  return cAdd(cMul(cConj(u[0]), v[0]), cMul(cConj(u[1]), v[1]))
}

function spinorNormSq(v: readonly [C64, C64]): number {
  return cNormSq(v[0]) + cNormSq(v[1])
}

const PHI_TRIG_CACHE = new Map<number, { readonly cosPhi: Float64Array; readonly sinPhi: Float64Array }>()

function getPhiTrig(nPhi: number): { readonly cosPhi: Float64Array; readonly sinPhi: Float64Array } {
  const hit = PHI_TRIG_CACHE.get(nPhi)
  if (hit !== undefined) return hit
  const cosPhi = new Float64Array(nPhi)
  const sinPhi = new Float64Array(nPhi)
  const dphi = (2 * PI) / nPhi
  for (let ip = 0; ip < nPhi; ip++) {
    const phi = ip * dphi
    cosPhi[ip] = Math.cos(phi)
    sinPhi[ip] = Math.sin(phi)
  }
  const entry = { cosPhi, sinPhi }
  PHI_TRIG_CACHE.set(nPhi, entry)
  return entry
}

export function sl2cFaceKernelCp1(
  gA: Mat2C,
  gB: Mat2C,
  xiAb: readonly [C64, C64],
  jXiBa: readonly [C64, C64],
  jSpin: number,
  gamma: number,
  glX: Float64Array,
  glW: Float64Array,
  nPhi: number,
): C64 {
  const gaDag = mat2Dag(gA)
  const gbDag = mat2Dag(gB)
  const gaInvDag: Mat2C = {
    m00: gaDag.m11,
    m01: cScale(gaDag.m01, -1),
    m10: cScale(gaDag.m10, -1),
    m11: gaDag.m00,
  }
  const gbInvDag: Mat2C = {
    m00: gbDag.m11,
    m01: cScale(gbDag.m01, -1),
    m10: cScale(gbDag.m10, -1),
    m11: gbDag.m00,
  }
  const zaRaw = mat2Act(gaInvDag, xiAb)
  const invNa = 1 / Math.sqrt(spinorNormSq(zaRaw))
  const za: readonly [C64, C64] = [cScale(zaRaw[0], invNa), cScale(zaRaw[1], invNa)]
  const zbRaw = mat2Act(gbInvDag, jXiBa)
  const invNb = 1 / Math.sqrt(spinorNormSq(zbRaw))
  const zb: readonly [C64, C64] = [cScale(zbRaw[0], invNb), cScale(zbRaw[1], invNb)]
  const ov = spinorDot(za, zb)
  const ovAbs = cAbs(ov)
  const ph = ovAbs > 1e-15 ? cConj(cScale(ov, 1 / ovAbs)) : C_ONE
  const zm: readonly [C64, C64] = [cAdd(za[0], cMul(zb[0], ph)), cAdd(za[1], cMul(zb[1], ph))]
  const nm = Math.sqrt(spinorNormSq(zm))
  const zp: readonly [C64, C64] = nm > 1e-12 ? [cScale(zm[0], 1 / nm), cScale(zm[1], 1 / nm)] : za
  const ur00r = zp[0].re; const ur00i = zp[0].im
  const ur01r = -zp[1].re; const ur01i = zp[1].im
  const ur10r = zp[1].re; const ur10i = zp[1].im
  const ur11r = zp[0].re; const ur11i = -zp[0].im

  const ga00r = gaDag.m00.re; const ga00i = gaDag.m00.im
  const ga01r = gaDag.m01.re; const ga01i = gaDag.m01.im
  const ga10r = gaDag.m10.re; const ga10i = gaDag.m10.im
  const ga11r = gaDag.m11.re; const ga11i = gaDag.m11.im

  const gb00r = gbDag.m00.re; const gb00i = gbDag.m00.im
  const gb01r = gbDag.m01.re; const gb01i = gbDag.m01.im
  const gb10r = gbDag.m10.re; const gb10i = gbDag.m10.im
  const gb11r = gbDag.m11.re; const gb11i = gbDag.m11.im

  const x0r = xiAb[0].re; const x0i = xiAb[0].im
  const x1r = xiAb[1].re; const x1i = xiAb[1].im
  const y0r = jXiBa[0].re; const y0i = jXiBa[0].im
  const y1r = jXiBa[1].re; const y1i = jXiBa[1].im

  const twoJ = 2 * jSpin
  const width = Math.min(1, 28 / (twoJ + 2))
  const split = 1 - width
  const panels: readonly (readonly [number, number])[] = [
    [-1, split],
    [split, 1],
  ]
  const { cosPhi, sinPhi } = getPhiTrig(nPhi)
  let sumRe = 0
  let sumIm = 0
  for (const [lo, hi] of panels) {
    if (hi <= lo + 1e-15) continue
    const mid = 0.5 * (lo + hi)
    const half = 0.5 * (hi - lo)
    for (let it = 0; it < glX.length; it++) {
      const cosT = mid + half * glX[it]!
      const wt = half * glW[it]!
      const c = Math.sqrt(Math.max(0, 0.5 * (1 + cosT)))
      const s = Math.sqrt(Math.max(0, 0.5 * (1 - cosT)))
      for (let ip = 0; ip < nPhi; ip++) {
        const z1lr = s * cosPhi[ip]!
        const z1li = s * sinPhi[ip]!
        const z0r = ur00r * c + (ur01r * z1lr - ur01i * z1li)
        const z0i = ur00i * c + (ur01r * z1li + ur01i * z1lr)
        const z1r = ur10r * c + (ur11r * z1lr - ur11i * z1li)
        const z1i = ur10i * c + (ur11r * z1li + ur11i * z1lr)

        const u0r = (ga00r * z0r - ga00i * z0i) + (ga01r * z1r - ga01i * z1i)
        const u0i = (ga00r * z0i + ga00i * z0r) + (ga01r * z1i + ga01i * z1r)
        const u1r = (ga10r * z0r - ga10i * z0i) + (ga11r * z1r - ga11i * z1i)
        const u1i = (ga10r * z0i + ga10i * z0r) + (ga11r * z1i + ga11i * z1r)

        const v0r = (gb00r * z0r - gb00i * z0i) + (gb01r * z1r - gb01i * z1i)
        const v0i = (gb00r * z0i + gb00i * z0r) + (gb01r * z1i + gb01i * z1r)
        const v1r = (gb10r * z0r - gb10i * z0i) + (gb11r * z1r - gb11i * z1i)
        const v1i = (gb10r * z0i + gb10i * z0r) + (gb11r * z1i + gb11i * z1r)

        const nu2 = u0r * u0r + u0i * u0i + u1r * u1r + u1i * u1i
        const nv2 = v0r * v0r + v0i * v0i + v1r * v1r + v1i * v1i

        const d1r = (x0r * u0r + x0i * u0i) + (x1r * u1r + x1i * u1i)
        const d1i = (x0r * u0i - x0i * u0r) + (x1r * u1i - x1i * u1r)
        const d2r = (v0r * y0r + v0i * y0i) + (v1r * y1r + v1i * y1i)
        const d2i = (v0r * y0i - v0i * y0r) + (v1r * y1i - v1i * y1r)

        const abr = d1r * d2r - d1i * d2i
        const abi = d1r * d2i + d1i * d2r
        const abAbs = Math.hypot(abr, abi)
        if (abAbs < 1e-30) continue
        const lnAbRe = Math.log(abAbs)
        const lnAbIm = Math.atan2(abi, abr)
        const lnNu = 0.5 * Math.log(nu2)
        const lnNv = 0.5 * Math.log(nv2)
        const reExp = twoJ * lnAbRe - (twoJ + 2) * (lnNu + lnNv)
        const imExp = twoJ * lnAbIm + twoJ * gamma * (lnNu - lnNv)
        const mag = wt * Math.exp(reExp)
        sumRe += mag * Math.cos(imExp)
        sumIm += mag * Math.sin(imExp)
      }
    }
  }
  const pref = (twoJ + 1) / (2 * nPhi)
  return { re: sumRe * pref, im: sumIm * pref }
}

export interface Boundary4Simplex {
  readonly label: string
  readonly faces: readonly (readonly [number, number])[]
  readonly spins: readonly number[]
  readonly xiAb: readonly (readonly [C64, C64])[]
  readonly jXiBa: readonly (readonly [C64, C64])[]
  readonly exactReggeAction: number
  readonly boostDirs: readonly (readonly [number, number, number])[]
  readonly exactBoostRapidity: number
  readonly closureDefect: number
}

export function buildLorentzianSimplexBoundary(
  label: string,
  t0: number,
  nonClosureTilt: number,
): Boundary4Simplex {
  const verts: readonly (readonly [number, number, number, number])[] = [
    [0, 1, 1, 1],
    [0, 1, -1, -1],
    [0, -1, 1, -1],
    [0, -1, -1, 1],
    [t0, 0, 0, 0],
  ]
  const invS3 = 1 / Math.sqrt(3)
  const uDirs: readonly (readonly [number, number, number])[] = [
    [invS3, invS3, invS3],
    [invS3, -invS3, -invS3],
    [-invS3, invS3, -invS3],
    [-invS3, -invS3, invS3],
  ]
  const gammaB = 1 / Math.sqrt(1 - 3 * t0 * t0)
  const betaB = Math.sqrt(3) * t0
  const rapidityBase = Math.acosh(gammaB)
  const coshSide = (1 + t0 * t0) / (1 - 3 * t0 * t0)
  const rapiditySide = Math.acosh(coshSide)
  const areaBase = 2 * Math.sqrt(3)
  const areaSide = Math.sqrt(2 * (1 - t0 * t0))
  const spinScale = 1 / areaSide

  const faces: readonly (readonly [number, number])[] = [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [1, 2], [1, 3], [1, 4],
    [2, 3], [2, 4],
    [3, 4],
  ]

  const boostToRest = (
    tet: number,
    v: readonly [number, number, number, number],
  ): readonly [number, number, number, number] => {
    if (tet === 4 || t0 === 0) return v
    const u = at(uDirs, tet)
    const uDotX = u[0] * v[1] + u[1] * v[2] + u[2] * v[3]
    const tp = gammaB * (v[0] - betaB * uDotX)
    const coeff = (gammaB - 1) * uDotX - gammaB * betaB * v[0]
    return [tp, v[1] + coeff * u[0], v[2] + coeff * u[1], v[3] + coeff * u[2]]
  }

  const normals: Array<Array<[number, number, number]>> = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () => [0, 0, 0] as [number, number, number]),
  )
  const spins: number[] = []
  let exactReggeAction = 0

  for (let fi = 0; fi < faces.length; fi++) {
    const [a, b] = at(faces, fi)
    const isBaseFace = b === 4
    const area = isBaseFace ? areaBase : areaSide
    const jF = area * spinScale
    spins.push(jF)
    const thetaF = isBaseFace ? rapidityBase : rapiditySide
    exactReggeAction += (isBaseFace ? -1 : 1) * jF * thetaF

    const tri: number[] = []
    for (let v = 0; v < 5; v++) {
      if (v !== a && v !== b) tri.push(v)
    }
    for (const [tet, opp] of [
      [a, b],
      [b, a],
    ] as const) {
      const p0 = boostToRest(tet, at(verts, tri[0]!))
      const p1 = boostToRest(tet, at(verts, tri[1]!))
      const p2 = boostToRest(tet, at(verts, tri[2]!))
      const po = boostToRest(tet, at(verts, opp))
      const e1 = [p1[1] - p0[1], p1[2] - p0[2], p1[3] - p0[3]]
      const e2 = [p2[1] - p0[1], p2[2] - p0[2], p2[3] - p0[3]]
      let cx = e1[1]! * e2[2]! - e1[2]! * e2[1]!
      let cy = e1[2]! * e2[0]! - e1[0]! * e2[2]!
      let cz = e1[0]! * e2[1]! - e1[1]! * e2[0]!
      const cn = Math.hypot(cx, cy, cz)
      cx /= cn
      cy /= cn
      cz /= cn
      const dx = p0[1] - po[1]
      const dy = p0[2] - po[2]
      const dz = p0[3] - po[3]
      if (cx * dx + cy * dy + cz * dz < 0) {
        cx = -cx
        cy = -cy
        cz = -cz
      }
      normals[tet]![opp] = [cx, cy, cz]
    }
  }

  if (Math.abs(nonClosureTilt) > 0) {
    const ct = Math.cos(nonClosureTilt)
    const st = Math.sin(nonClosureTilt)
    for (const opp of [1, 4]) {
      const n = normals[0]![opp]!
      normals[0]![opp] = [n[0], ct * n[1] - st * n[2], st * n[1] + ct * n[2]]
    }
  }

  let closureDefect = 0
  for (let a = 0; a < 5; a++) {
    let sx = 0
    let sy = 0
    let sz = 0
    for (let fi = 0; fi < faces.length; fi++) {
      const [fa, fb] = at(faces, fi)
      const jf = spins[fi]!
      if (fa === a) {
        const n = normals[a]![fb]!
        sx += jf * n[0]
        sy += jf * n[1]
        sz += jf * n[2]
      } else if (fb === a) {
        const n = normals[a]![fa]!
        sx += jf * n[0]
        sy += jf * n[1]
        sz += jf * n[2]
      }
    }
    const d = Math.hypot(sx, sy, sz)
    if (d > closureDefect) closureDefect = d
  }

  const xiAb: Array<readonly [C64, C64]> = []
  const jXiBa: Array<readonly [C64, C64]> = []
  for (let fi = 0; fi < faces.length; fi++) {
    const [a, b] = at(faces, fi)
    const na = normals[a]![b]!
    const nbRaw = normals[b]![a]!
    const nb: readonly [number, number, number] =
      b === 4 ? [-nbRaw[0], -nbRaw[1], -nbRaw[2]] : [nbRaw[0], nbRaw[1], nbRaw[2]]
    const xA = spinorFromDir(na)
    let jxB = spinorJConj(spinorFromDir(nb))
    const ov = spinorDot(xA, jxB)
    const ovAbs = cAbs(ov)
    if (ovAbs > 1e-12) {
      const ph = cScale(cConj(ov), 1 / ovAbs)
      jxB = [cMul(jxB[0], ph), cMul(jxB[1], ph)]
    }
    xiAb.push(xA)
    jXiBa.push(jxB)
  }

  return {
    label,
    faces,
    spins,
    xiAb,
    jXiBa,
    exactReggeAction,
    boostDirs: uDirs,
    exactBoostRapidity: rapidityBase,
    closureDefect,
  }
}

function sl2cActionForG(b: Boundary4Simplex, gs: readonly Mat2C[], gamma: number): C64 {
  let totRe = 0
  let totIm = 0
  for (let fi = 0; fi < 10; fi++) {
    const [a, bb] = b.faces[fi]!
    const gaDag = mat2Dag(gs[a]!)
    const gbDag = mat2Dag(gs[bb]!)
    const gaInvDag: Mat2C = {
      m00: gaDag.m11,
      m01: cScale(gaDag.m01, -1),
      m10: cScale(gaDag.m10, -1),
      m11: gaDag.m00,
    }
    const gbInvDag: Mat2C = {
      m00: gbDag.m11,
      m01: cScale(gbDag.m01, -1),
      m10: cScale(gbDag.m10, -1),
      m11: gbDag.m00,
    }
    const zaRaw = mat2Act(gaInvDag, b.xiAb[fi]!)
    const invNa = 1 / Math.sqrt(spinorNormSq(zaRaw))
    const za: readonly [C64, C64] = [cScale(zaRaw[0], invNa), cScale(zaRaw[1], invNa)]
    const zbRaw = mat2Act(gbInvDag, b.jXiBa[fi]!)
    const invNb = 1 / Math.sqrt(spinorNormSq(zbRaw))
    const zb: readonly [C64, C64] = [cScale(zbRaw[0], invNb), cScale(zbRaw[1], invNb)]
    const ov = spinorDot(za, zb)
    const ovAbs = cAbs(ov)
    const ph = ovAbs > 1e-15 ? cConj(cScale(ov, 1 / ovAbs)) : C_ONE
    const zm: readonly [C64, C64] = [cAdd(za[0], cMul(zb[0], ph)), cAdd(za[1], cMul(zb[1], ph))]
    const nm = Math.sqrt(spinorNormSq(zm))
    const z: readonly [C64, C64] = nm > 1e-12 ? [cScale(zm[0], 1 / nm), cScale(zm[1], 1 / nm)] : za

    const u = mat2Act(gaDag, z)
    const v = mat2Act(gbDag, z)
    const lnNu = 0.5 * Math.log(spinorNormSq(u))
    const lnNv = 0.5 * Math.log(spinorNormSq(v))
    const prod = cMul(spinorDot(b.xiAb[fi]!, u), spinorDot(v, b.jXiBa[fi]!))
    const lnProd = cLn(prod)
    const twoJ = 2 * b.spins[fi]!
    totRe += twoJ * (lnProd.re - lnNu - lnNv)
    totIm += twoJ * (lnProd.im + gamma * (lnNu - lnNv))
  }
  return { re: totRe, im: totIm }
}

function complexDet(n: number, aIn: readonly C64[]): C64 {
  const a: C64[] = aIn.slice()
  let det: C64 = C_ONE
  for (let k = 0; k < n; k++) {
    let piv = k
    let maxV = cAbs(a[k * n + k]!)
    for (let i = k + 1; i < n; i++) {
      const v = cAbs(a[i * n + k]!)
      if (v > maxV) {
        maxV = v
        piv = i
      }
    }
    if (maxV < 1e-30) return C_ZERO
    if (piv !== k) {
      for (let j = k; j < n; j++) {
        const tmp = a[k * n + j]!
        a[k * n + j] = a[piv * n + j]!
        a[piv * n + j] = tmp
      }
      det = cScale(det, -1)
    }
    const diag = a[k * n + k]!
    det = cMul(det, diag)
    for (let i = k + 1; i < n; i++) {
      const f = cDiv(a[i * n + k]!, diag)
      for (let j = k + 1; j < n; j++) {
        a[i * n + j] = cSub(a[i * n + j]!, cMul(f, a[k * n + j]!))
      }
    }
  }
  return det
}

export interface BdfghLambdaRow {
  readonly lambda: number
  readonly amp1dPlusAbs: number
  readonly ampPlusAbs: number
  readonly ampPlusArg: number
  readonly ampFullAbs: number
  readonly lambda12ScaledAbs: number
}

export interface BdfghSectorReport {
  readonly label: string
  readonly closureDefect: number
  readonly saddleRapidity: number
  readonly saddleReAction: number
  readonly saddleImAction: number
  readonly exactGammaRegge: number
  readonly freqExtracted: number
  readonly freqRelErr: number
  readonly hessianDetAbs: number
  readonly hessianSingular: boolean
  readonly powerLawSlope1D: number
  readonly powerLawSlope: number
  readonly rows: readonly BdfghLambdaRow[]
}

export function evalBdfghSector(
  b: Boundary4Simplex,
  gamma: number,
  lambdas: readonly number[],
  glCp1X: Float64Array,
  glCp1W: Float64Array,
  nPhiCp1: number,
  glRX: Float64Array,
  glRW: Float64Array,
): BdfghSectorReport {
  const makeGs = (r: number): Mat2C[] => {
    const gs: Mat2C[] = [MAT2_ID, MAT2_ID, MAT2_ID, MAT2_ID, MAT2_ID]
    for (let a = 0; a < 4; a++) {
      const u = b.boostDirs[a]!
      gs[a] = mat2FromSl2cAlg([0, 0, 0], [r * u[0], r * u[1], r * u[2]])
    }
    return gs
  }

  let lo = 0
  let hi = 1.6
  const phiG = 0.5 * (Math.sqrt(5) - 1)
  for (let it = 0; it < 28; it++) {
    const m1 = hi - phiG * (hi - lo)
    const m2 = lo + phiG * (hi - lo)
    const f1 = sl2cActionForG(b, makeGs(m1), gamma).re
    const f2 = sl2cActionForG(b, makeGs(m2), gamma).re
    if (f1 < f2) lo = m1
    else hi = m2
  }
  const dhR = 1e-5
  const dfR = (r: number): number =>
    sl2cActionForG(b, makeGs(r + dhR), gamma).re - sl2cActionForG(b, makeGs(r - dhR), gamma).re
  let aB = Math.max(0, lo - 1e-4)
  let bB = Math.min(1.6, hi + 1e-4)
  let rCand: number
  if (dfR(aB) <= 0) {
    rCand = aB
  } else if (dfR(bB) >= 0) {
    rCand = bB
  } else {
    for (let it = 0; it < 42; it++) {
      const mid = 0.5 * (aB + bB)
      if (dfR(mid) > 0) aB = mid
      else bB = mid
    }
    rCand = 0.5 * (aB + bB)
  }
  const f0Re = sl2cActionForG(b, makeGs(0), gamma).re
  const fcRe = sl2cActionForG(b, makeGs(rCand), gamma).re
  const rStar = f0Re >= fcRe - 1e-13 ? 0 : rCand
  const gsStar = makeGs(rStar)
  const sStar = sl2cActionForG(b, gsStar, gamma)

  const eps = 3e-3
  const h24: C64[] = new Array<C64>(24 * 24).fill(C_ZERO)
  const perturbGs = (idx1: number, d1: number, idx2: number, d2: number): Mat2C[] => {
    const th: [number, number, number][] = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    const et: [number, number, number][] = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    for (const [idx, d] of [
      [idx1, d1],
      [idx2, d2],
    ] as const) {
      const a = Math.floor(idx / 6)
      const c = idx % 6
      if (c < 3) th[a]![c] = th[a]![c]! + d
      else et[a]![c - 3] = et[a]![c - 3]! + d
    }
    const gs = gsStar.slice()
    for (let a = 0; a < 4; a++) {
      const ta = th[a]!
      const ea = et[a]!
      if (ta[0] !== 0 || ta[1] !== 0 || ta[2] !== 0 || ea[0] !== 0 || ea[1] !== 0 || ea[2] !== 0) {
        gs[a] = mat2Mul(gsStar[a]!, mat2FromSl2cAlg(ta, ea))
      }
    }
    return gs
  }

  const invEps2 = 1 / (eps * eps)
  const inv4Eps2 = 0.25 * invEps2
  for (let i = 0; i < 24; i++) {
    const sp = sl2cActionForG(b, perturbGs(i, eps, i, 0), gamma)
    const sm = sl2cActionForG(b, perturbGs(i, -eps, i, 0), gamma)
    h24[i * 24 + i] = cScale(cSub(cAdd(sp, sm), cScale(sStar, 2)), invEps2)
    for (let j = i + 1; j < 24; j++) {
      const spp = sl2cActionForG(b, perturbGs(i, eps, j, eps), gamma)
      const spm = sl2cActionForG(b, perturbGs(i, eps, j, -eps), gamma)
      const smp = sl2cActionForG(b, perturbGs(i, -eps, j, eps), gamma)
      const smm = sl2cActionForG(b, perturbGs(i, -eps, j, -eps), gamma)
      const val = cScale(cAdd(cSub(cSub(spp, spm), smp), smm), inv4Eps2)
      h24[i * 24 + j] = val
      h24[j * 24 + i] = val
    }
  }
  const detH24 = complexDet(24, h24)
  const hessianDetAbs = cAbs(detH24)

  const vTan = new Float64Array(24)
  for (let a = 0; a < 4; a++) {
    const u = b.boostDirs[a]!
    vTan[a * 6 + 3] = u[0]
    vTan[a * 6 + 4] = u[1]
    vTan[a * 6 + 5] = u[2]
  }
  let hrrRe = 0
  let hrrIm = 0
  for (let i = 0; i < 24; i++) {
    const vi = vTan[i]!
    if (vi === 0) continue
    for (let j = 0; j < 24; j++) {
      const vj = vTan[j]!
      if (vj === 0) continue
      const hij = h24[i * 24 + j]!
      hrrRe += hij.re * vi * vj
      hrrIm += hij.im * vi * vj
    }
  }
  const hrrAbs = Math.hypot(hrrRe, hrrIm)
  const hessianSingular = hessianDetAbs <= 1e-8 || hrrAbs <= 1e-12
  const detPerpInvSqrt = !hessianSingular ? Math.sqrt(hrrAbs / hessianDetAbs) : 0
  const hrrScale = Math.max(-hrrRe, 0.5 * hrrAbs, 1)

  const rows: BdfghLambdaRow[] = []
  for (const lam of lambdas) {
    let ampPRe = 0
    let ampPIm = 0
    let ampMRe = 0
    let ampMIm = 0
    const rMax = 1.6
    const sigR = Math.min(0.45, Math.max(0.03, 6 / Math.sqrt(lam * hrrScale)))
    const aWin = Math.max(0, rStar - sigR)
    const bWin = Math.min(rMax, rStar + sigR)
    const panels: readonly (readonly [number, number])[] = [
      [0, aWin],
      [aWin, bWin],
      [bWin, rMax],
    ]
    for (const [rLo, rHi] of panels) {
      if (rHi <= rLo + 1e-12) continue
      const mid = 0.5 * (rLo + rHi)
      const half = 0.5 * (rHi - rLo)
      for (let qi = 0; qi < glRX.length; qi++) {
        const r = mid + half * glRX[qi]!
        const wt = half * glRW[qi]!
        const gsP = makeGs(r)
        let prodP: C64 = C_ONE
        for (let fi = 0; fi < 10; fi++) {
          const [fa, fb] = b.faces[fi]!
          const kf = sl2cFaceKernelCp1(
            gsP[fa]!,
            gsP[fb]!,
            b.xiAb[fi]!,
            b.jXiBa[fi]!,
            lam * b.spins[fi]!,
            gamma,
            glCp1X,
            glCp1W,
            nPhiCp1,
          )
          prodP = cMul(prodP, kf)
        }
        ampPRe += wt * prodP.re
        ampPIm += wt * prodP.im

        const gsM = makeGs(-r)
        let prodM: C64 = C_ONE
        for (let fi = 0; fi < 10; fi++) {
          const [fa, fb] = b.faces[fi]!
          const kf = sl2cFaceKernelCp1(
            gsM[fa]!,
            gsM[fb]!,
            b.xiAb[fi]!,
            b.jXiBa[fi]!,
            lam * b.spins[fi]!,
            gamma,
            glCp1X,
            glCp1W,
            nPhiCp1,
          )
          prodM = cMul(prodM, kf)
        }
        ampMRe += wt * prodM.re
        ampMIm += wt * prodM.im
      }
    }
    const amp1dPlusAbs = Math.hypot(ampPRe, ampPIm)
    let ap: C64
    let af: C64
    let lam12Scaled: number
    if (!hessianSingular) {
      const transPref = Math.pow((2 * PI) / lam, 11.5) * detPerpInvSqrt
      ap = { re: ampPRe * transPref, im: ampPIm * transPref }
      af = { re: (ampPRe + ampMRe) * transPref, im: (ampPIm + ampMIm) * transPref }
      lam12Scaled = cAbs(ap) * Math.pow(lam, 12)
    } else {
      ap = { re: ampPRe, im: ampPIm }
      af = { re: ampPRe + ampMRe, im: ampPIm + ampMIm }
      lam12Scaled = 0
    }
    rows.push({
      lambda: lam,
      amp1dPlusAbs,
      ampPlusAbs: cAbs(ap),
      ampPlusArg: cArg(ap),
      ampFullAbs: cAbs(af),
      lambda12ScaledAbs: lam12Scaled,
    })
  }

  const exactGammaRegge = gamma * b.exactReggeAction
  const nR = rows.length
  const rPrev = at(rows, nR - 2)
  const rLast = at(rows, nR - 1)
  const dLam = rLast.lambda - rPrev.lambda
  let dArg = rLast.ampPlusArg - rPrev.ampPlusArg
  while (dArg > PI) dArg -= 2 * PI
  while (dArg <= -PI) dArg += 2 * PI
  const freqExtracted = dArg / dLam
  const freqRelErr =
    Math.abs(exactGammaRegge) > 1e-12
      ? Math.abs(freqExtracted - exactGammaRegge) / Math.abs(exactGammaRegge)
      : Math.abs(freqExtracted)

  let sx = 0
  let sy1d = 0
  let sy = 0
  let sxx = 0
  let sxy1d = 0
  let sxy = 0
  let cnt = 0
  for (const row of rows) {
    if (row.lambda >= 2 && row.amp1dPlusAbs > 1e-300 && row.ampPlusAbs > 1e-300) {
      const lx = Math.log(row.lambda)
      const ly1d = Math.log(row.amp1dPlusAbs)
      const ly = Math.log(row.ampPlusAbs)
      sx += lx
      sy1d += ly1d
      sy += ly
      sxx += lx * lx
      sxy1d += lx * ly1d
      sxy += lx * ly
      cnt += 1
    }
  }
  const powerLawSlope1D = (cnt * sxy1d - sx * sy1d) / (cnt * sxx - sx * sx)
  const powerLawSlope = (cnt * sxy - sx * sy) / (cnt * sxx - sx * sx)

  return {
    label: b.label,
    closureDefect: b.closureDefect,
    saddleRapidity: rStar,
    saddleReAction: sStar.re,
    saddleImAction: sStar.im,
    exactGammaRegge,
    freqExtracted,
    freqRelErr,
    hessianDetAbs,
    hessianSingular,
    powerLawSlope1D,
    powerLawSlope,
    rows,
  }
}

// =================================================================================================
// PART 2: WAVE-ZONE 3+1D QUADRUPOLE BSSN EXTRACTION & 1/r PEELING OUTSIDE COMPACT SCALAR SUPPORT
// =================================================================================================

interface BssnGrid {
  readonly l: number
  readonly h: number
  readonly n3: number
  readonly coords: Float64Array
  readonly p1: Int32Array
  readonly m1: Int32Array
  readonly p2: Int32Array
  readonly m2: Int32Array
}

function makeBssnGrid(l: number, rBox: number): BssnGrid {
  const h = (2 * rBox) / l
  const half = l >> 1
  const coords = new Float64Array(l)
  const p1 = new Int32Array(l)
  const m1 = new Int32Array(l)
  const p2 = new Int32Array(l)
  const m2 = new Int32Array(l)
  for (let i = 0; i < l; i++) {
    coords[i] = (i - half) * h
    p1[i] = (i + 1) % l
    m1[i] = (i + l - 1) % l
    p2[i] = (i + 2) % l
    m2[i] = (i + l - 2) % l
  }
  return { l, h, n3: l * l * l, coords, p1, m1, p2, m2 }
}

interface BssnState {
  phi: Float64Array
  gxx: Float64Array
  gxy: Float64Array
  gxz: Float64Array
  gyy: Float64Array
  gyz: Float64Array
  gzz: Float64Array
  trK: Float64Array
  axx: Float64Array
  axy: Float64Array
  axz: Float64Array
  ayy: Float64Array
  ayz: Float64Array
  azz: Float64Array
  gx: Float64Array
  gy: Float64Array
  gz: Float64Array
  alpha: Float64Array
  sPhi: Float64Array
  sPi: Float64Array
}

function makeBssnZeros(n3: number): BssnState {
  return {
    phi: new Float64Array(n3),
    gxx: new Float64Array(n3),
    gxy: new Float64Array(n3),
    gxz: new Float64Array(n3),
    gyy: new Float64Array(n3),
    gyz: new Float64Array(n3),
    gzz: new Float64Array(n3),
    trK: new Float64Array(n3),
    axx: new Float64Array(n3),
    axy: new Float64Array(n3),
    axz: new Float64Array(n3),
    ayy: new Float64Array(n3),
    ayz: new Float64Array(n3),
    azz: new Float64Array(n3),
    gx: new Float64Array(n3),
    gy: new Float64Array(n3),
    gz: new Float64Array(n3),
    alpha: new Float64Array(n3),
    sPhi: new Float64Array(n3),
    sPi: new Float64Array(n3),
  }
}

function makeBssnFlat(n3: number): BssnState {
  const st = makeBssnZeros(n3)
  st.gxx.fill(1)
  st.gyy.fill(1)
  st.gzz.fill(1)
  st.alpha.fill(1)
  return st
}

interface BssnScratch {
  l1: Float64Array
  lapPhi: Float64Array
  lapAlpha: Float64Array
  lapSPhi: Float64Array
  lapGxx: Float64Array
  lapGxy: Float64Array
  lapGxz: Float64Array
  lapGyy: Float64Array
  lapGyz: Float64Array
  lapGzz: Float64Array
}

function makeBssnScratch(n3: number): BssnScratch {
  return {
    l1: new Float64Array(n3),
    lapPhi: new Float64Array(n3),
    lapAlpha: new Float64Array(n3),
    lapSPhi: new Float64Array(n3),
    lapGxx: new Float64Array(n3),
    lapGxy: new Float64Array(n3),
    lapGxz: new Float64Array(n3),
    lapGyy: new Float64Array(n3),
    lapGyz: new Float64Array(n3),
    lapGzz: new Float64Array(n3),
  }
}

function bssnAddScaledInto(a: BssnState, b: BssnState, scale: number, out: BssnState): void {
  const n = a.phi.length
  for (let p = 0; p < n; p++) {
    out.phi[p] = a.phi[p]! + scale * b.phi[p]!
    out.gxx[p] = a.gxx[p]! + scale * b.gxx[p]!
    out.gxy[p] = a.gxy[p]! + scale * b.gxy[p]!
    out.gxz[p] = a.gxz[p]! + scale * b.gxz[p]!
    out.gyy[p] = a.gyy[p]! + scale * b.gyy[p]!
    out.gyz[p] = a.gyz[p]! + scale * b.gyz[p]!
    out.gzz[p] = a.gzz[p]! + scale * b.gzz[p]!
    out.trK[p] = a.trK[p]! + scale * b.trK[p]!
    out.axx[p] = a.axx[p]! + scale * b.axx[p]!
    out.axy[p] = a.axy[p]! + scale * b.axy[p]!
    out.axz[p] = a.axz[p]! + scale * b.axz[p]!
    out.ayy[p] = a.ayy[p]! + scale * b.ayy[p]!
    out.ayz[p] = a.ayz[p]! + scale * b.ayz[p]!
    out.azz[p] = a.azz[p]! + scale * b.azz[p]!
    out.gx[p] = a.gx[p]! + scale * b.gx[p]!
    out.gy[p] = a.gy[p]! + scale * b.gy[p]!
    out.gz[p] = a.gz[p]! + scale * b.gz[p]!
    out.alpha[p] = a.alpha[p]! + scale * b.alpha[p]!
    out.sPhi[p] = a.sPhi[p]! + scale * b.sPhi[p]!
    out.sPi[p] = a.sPi[p]! + scale * b.sPi[p]!
  }
}

function enforceBssnAlgebraic(st: BssnState): void {
  const n = st.phi.length
  for (let p = 0; p < n; p++) {
    let gxx = st.gxx[p]!
    let gxy = st.gxy[p]!
    let gxz = st.gxz[p]!
    let gyy = st.gyy[p]!
    let gyz = st.gyz[p]!
    let gzz = st.gzz[p]!
    const det =
      gxx * (gyy * gzz - gyz * gyz) -
      gxy * (gxy * gzz - gyz * gxz) +
      gxz * (gxy * gyz - gyy * gxz)
    const s = Math.pow(Math.max(det, 1e-12), -1 / 3)
    gxx *= s
    gxy *= s
    gxz *= s
    gyy *= s
    gyz *= s
    gzz *= s
    st.gxx[p] = gxx
    st.gxy[p] = gxy
    st.gxz[p] = gxz
    st.gyy[p] = gyy
    st.gyz[p] = gyz
    st.gzz[p] = gzz

    const c00 = gyy * gzz - gyz * gyz
    const c01 = -(gxy * gzz - gyz * gxz)
    const c02 = gxy * gyz - gyy * gxz
    const c11 = gxx * gzz - gxz * gxz
    const c12 = -(gxx * gyz - gxy * gxz)
    const c22 = gxx * gyy - gxy * gxy
    const invDet = 1 / (gxx * c00 + gxy * c01 + gxz * c02)
    const trA =
      (c00 * st.axx[p]! +
        c11 * st.ayy[p]! +
        c22 * st.azz[p]! +
        2 * (c01 * st.axy[p]! + c02 * st.axz[p]! + c12 * st.ayz[p]!)) *
      invDet
    const third = trA / 3
    st.axx[p] = st.axx[p]! - third * gxx
    st.axy[p] = st.axy[p]! - third * gxy
    st.axz[p] = st.axz[p]! - third * gxz
    st.ayy[p] = st.ayy[p]! - third * gyy
    st.ayz[p] = st.ayz[p]! - third * gyz
    st.azz[p] = st.azz[p]! - third * gzz
  }
}

function d1Axis(f: Float64Array, g: BssnGrid, i: number, j: number, k: number, axis: number, isD4: boolean): number {
  const l = g.l
  const h = g.h
  if (axis === 0) {
    const fp1 = f[(g.p1[i]! * l + j) * l + k]!
    const fm1 = f[(g.m1[i]! * l + j) * l + k]!
    if (isD4) {
      return (-f[(g.p2[i]! * l + j) * l + k]! + 8 * fp1 - 8 * fm1 + f[(g.m2[i]! * l + j) * l + k]!) / (12 * h)
    }
    return (fp1 - fm1) / (2 * h)
  }
  if (axis === 1) {
    const fp1 = f[(i * l + g.p1[j]!) * l + k]!
    const fm1 = f[(i * l + g.m1[j]!) * l + k]!
    if (isD4) {
      return (-f[(i * l + g.p2[j]!) * l + k]! + 8 * fp1 - 8 * fm1 + f[(i * l + g.m2[j]!) * l + k]!) / (12 * h)
    }
    return (fp1 - fm1) / (2 * h)
  }
  const fp1 = f[(i * l + j) * l + g.p1[k]!]!
  const fm1 = f[(i * l + j) * l + g.m1[k]!]!
  if (isD4) {
    return (-f[(i * l + j) * l + g.p2[k]!]! + 8 * fp1 - 8 * fm1 + f[(i * l + j) * l + g.m2[k]!]!) / (12 * h)
  }
  return (fp1 - fm1) / (2 * h)
}

function laplacianFieldInto(
  f: Float64Array,
  g: BssnGrid,
  isD4: boolean,
  l1: Float64Array,
  out: Float64Array,
): void {
  const l = g.l
  const invH2 = 1 / (g.h * g.h)
  const p1 = g.p1
  const m1 = g.m1
  if (!isD4) {
    for (let i = 0; i < l; i++) {
      const ip = p1[i]! * l
      const im = m1[i]! * l
      const i0 = i * l
      for (let j = 0; j < l; j++) {
        const jp = p1[j]!
        const jm = m1[j]!
        const i0j0 = (i0 + j) * l
        const ipj0 = (ip + j) * l
        const imj0 = (im + j) * l
        const i0jp = (i0 + jp) * l
        const i0jm = (i0 + jm) * l
        for (let k = 0; k < l; k++) {
          const kp = p1[k]!
          const km = m1[k]!
          const p = i0j0 + k
          out[p] =
            (f[ipj0 + k]! + f[imj0 + k]! + f[i0jp + k]! + f[i0jm + k]! + f[i0j0 + kp]! + f[i0j0 + km]! - 6 * f[p]!) *
            invH2
        }
      }
    }
    return
  }
  const cL1 = invH2 / 3
  for (let i = 0; i < l; i++) {
    const ip = p1[i]! * l
    const im = m1[i]! * l
    const i0 = i * l
    for (let j = 0; j < l; j++) {
      const jp = p1[j]!
      const jm = m1[j]!
      const i0j0 = (i0 + j) * l
      const ipj0 = (ip + j) * l
      const imj0 = (im + j) * l
      const i0jp = (i0 + jp) * l
      const i0jm = (i0 + jm) * l
      const ipjp = (ip + jp) * l
      const ipjm = (ip + jm) * l
      const imjp = (im + jp) * l
      const imjm = (im + jm) * l
      for (let k = 0; k < l; k++) {
        const kp = p1[k]!
        const km = m1[k]!
        const p = i0j0 + k
        const sAx = f[ipj0 + k]! + f[imj0 + k]! + f[i0jp + k]! + f[i0jm + k]! + f[i0j0 + kp]! + f[i0j0 + km]!
        const sFd =
          f[ipjp + k]! +
          f[ipjm + k]! +
          f[imjp + k]! +
          f[imjm + k]! +
          f[ipj0 + kp]! +
          f[ipj0 + km]! +
          f[imj0 + kp]! +
          f[imj0 + km]! +
          f[i0jp + kp]! +
          f[i0jp + km]! +
          f[i0jm + kp]! +
          f[i0jm + km]!
        l1[p] = (sAx + 0.5 * sFd - 12 * f[p]!) * cL1
      }
    }
  }
  const h2_12 = (g.h * g.h) / 12
  for (let i = 0; i < l; i++) {
    const ip = p1[i]! * l
    const im = m1[i]! * l
    const i0 = i * l
    for (let j = 0; j < l; j++) {
      const jp = p1[j]!
      const jm = m1[j]!
      const i0j0 = (i0 + j) * l
      const ipj0 = (ip + j) * l
      const imj0 = (im + j) * l
      const i0jp = (i0 + jp) * l
      const i0jm = (i0 + jm) * l
      const ipjp = (ip + jp) * l
      const ipjm = (ip + jm) * l
      const imjp = (im + jp) * l
      const imjm = (im + jm) * l
      for (let k = 0; k < l; k++) {
        const kp = p1[k]!
        const km = m1[k]!
        const p = i0j0 + k
        const f0 = l1[p]!
        const sAx = l1[ipj0 + k]! + l1[imj0 + k]! + l1[i0jp + k]! + l1[i0jm + k]! + l1[i0j0 + kp]! + l1[i0j0 + km]!
        const sFd =
          l1[ipjp + k]! +
          l1[ipjm + k]! +
          l1[imjp + k]! +
          l1[imjm + k]! +
          l1[ipj0 + kp]! +
          l1[ipj0 + km]! +
          l1[imj0 + kp]! +
          l1[imj0 + km]! +
          l1[i0jp + kp]! +
          l1[i0jp + km]! +
          l1[i0jm + kp]! +
          l1[i0jm + km]!
        const l2 = (sAx + 0.5 * sFd - 12 * f0) * cL1
        out[p] = f0 - h2_12 * l2
      }
    }
  }
}

interface YorkWorkspace {
  readonly cGrad: Float64Array
  readonly cMass: Float64Array
  readonly psi: Float64Array
  readonly cPot: Float64Array
  readonly diagJ: Float64Array
  readonly delta: Float64Array
  readonly r: Float64Array
  readonly pDir: Float64Array
  readonly ap: Float64Array
  readonly lap: Float64Array
  readonly l1: Float64Array
}

let CACHED_YORK_WS: YorkWorkspace | null = null
let CACHED_YORK_N3 = 0

function getYorkWorkspace(n3: number): YorkWorkspace {
  if (CACHED_YORK_WS !== null && CACHED_YORK_N3 === n3) return CACHED_YORK_WS
  const ws: YorkWorkspace = {
    cGrad: new Float64Array(n3),
    cMass: new Float64Array(n3),
    psi: new Float64Array(n3),
    cPot: new Float64Array(n3),
    diagJ: new Float64Array(n3),
    delta: new Float64Array(n3),
    r: new Float64Array(n3),
    pDir: new Float64Array(n3),
    ap: new Float64Array(n3),
    lap: new Float64Array(n3),
    l1: new Float64Array(n3),
  }
  CACHED_YORK_WS = ws
  CACHED_YORK_N3 = n3
  return ws
}

function solveYorkLichnerowicz(
  sPhi: Float64Array,
  g: BssnGrid,
  kappa: number,
  mScalar: number,
  isD4: boolean,
): { readonly psi: Float64Array; readonly k0: number; readonly maxRes: number } {
  const l = g.l
  const n3 = g.n3
  const m2 = mScalar * mScalar
  const yws = getYorkWorkspace(n3)
  const { cGrad, cMass, psi, cPot, diagJ, delta, r, pDir, ap, lap, l1 } = yws
  for (let i = 0; i < l; i++) {
    for (let j = 0; j < l; j++) {
      for (let k = 0; k < l; k++) {
        const p = (i * l + j) * l + k
        const gx = d1Axis(sPhi, g, i, j, k, 0, isD4)
        const gy = d1Axis(sPhi, g, i, j, k, 1, isD4)
        const gz = d1Axis(sPhi, g, i, j, k, 2, isD4)
        const sv = sPhi[p]!
        cGrad[p] = -(kappa / 8) * (gx * gx + gy * gy + gz * gz)
        cMass[p] = (kappa / 8) * m2 * sv * sv
      }
    }
  }
  psi.fill(1)

  for (let newt = 0; newt < 14; newt++) {
    let num = 0
    let den = 0
    for (let p = 0; p < n3; p++) {
      const pv = psi[p]!
      const pv5 = pv * pv * pv * pv * pv
      num += -cGrad[p]! * pv + cMass[p]! * pv5
      den += pv5
    }
    const k0Sq = Math.max(0, (12 * num) / den)
    laplacianFieldInto(psi, g, isD4, l1, lap)

    let maxRes = 0
    let meanR = 0
    for (let p = 0; p < n3; p++) {
      const pv = psi[p]!
      const pv4 = pv * pv * pv * pv
      const pv5 = pv4 * pv
      const cp = k0Sq / 12 - cMass[p]!
      cPot[p] = cp
      diagJ[p] = 5 * cp * pv4 + cGrad[p]!
      const fv = lap[p]! - (cp * pv5 + cGrad[p]! * pv)
      r[p] = fv
      meanR += fv
      const af = Math.abs(fv)
      if (af > maxRes) maxRes = af
    }
    if (maxRes < 1e-13) break

    meanR /= n3
    delta.fill(0)
    let rr = 0
    for (let p = 0; p < n3; p++) {
      const rv = r[p]! - meanR
      r[p] = rv
      pDir[p] = rv
      rr += rv * rv
    }
    for (let cg = 0; cg < 140; cg++) {
      if (rr < 1e-28) break
      laplacianFieldInto(pDir, g, isD4, l1, ap)
      let meanAp = 0
      for (let p = 0; p < n3; p++) {
        const av = -ap[p]! + diagJ[p]! * pDir[p]!
        ap[p] = av
        meanAp += av
      }
      meanAp /= n3
      let pap = 0
      for (let p = 0; p < n3; p++) {
        const av = ap[p]! - meanAp
        ap[p] = av
        pap += pDir[p]! * av
      }
      if (pap <= 1e-30) break
      const alphaCg = rr / pap
      let rrNew = 0
      for (let p = 0; p < n3; p++) {
        delta[p] = delta[p]! + alphaCg * pDir[p]!
        const rv = r[p]! - alphaCg * ap[p]!
        r[p] = rv
        rrNew += rv * rv
      }
      const betaCg = rrNew / rr
      for (let p = 0; p < n3; p++) pDir[p] = r[p]! + betaCg * pDir[p]!
      rr = rrNew
    }
    let meanD = 0
    for (let p = 0; p < n3; p++) meanD += delta[p]!
    meanD /= n3
    for (let p = 0; p < n3; p++) psi[p] = psi[p]! + (delta[p]! - meanD)
  }

  let num = 0
  let den = 0
  for (let p = 0; p < n3; p++) {
    const pv = psi[p]!
    const pv5 = pv * pv * pv * pv * pv
    num += -cGrad[p]! * pv + cMass[p]! * pv5
    den += pv5
  }
  const k0Sq = Math.max(0, (12 * num) / den)
  laplacianFieldInto(psi, g, isD4, l1, lap)
  let maxRes = 0
  for (let p = 0; p < n3; p++) {
    const pv = psi[p]!
    const pv5 = pv * pv * pv * pv * pv
    const cp = k0Sq / 12 - cMass[p]!
    const res = Math.abs(lap[p]! - (cp * pv5 + cGrad[p]! * pv))
    if (res > maxRes) maxRes = res
  }
  return { psi, k0: Math.sqrt(k0Sq), maxRes }
}

function symInvSqrt3Into(g: Float64Array, out: Float64Array): void {
  out[0] = 1; out[1] = 0; out[2] = 0
  out[3] = 0; out[4] = 1; out[5] = 0
  out[6] = 0; out[7] = 0; out[8] = 1
  const x2 = new Float64Array(9)
  const gx2 = new Float64Array(9)
  const next = new Float64Array(9)
  for (let it = 0; it < 5; it++) {
    for (let a = 0; a < 3; a++) {
      const a3 = a * 3
      for (let b = 0; b < 3; b++) {
        x2[a3 + b] = out[a3]! * out[b]! + out[a3 + 1]! * out[3 + b]! + out[a3 + 2]! * out[6 + b]!
      }
    }
    for (let a = 0; a < 3; a++) {
      const a3 = a * 3
      for (let b = 0; b < 3; b++) {
        gx2[a3 + b] = g[a3]! * x2[b]! + g[a3 + 1]! * x2[3 + b]! + g[a3 + 2]! * x2[6 + b]!
      }
    }
    for (let a = 0; a < 3; a++) {
      const a3 = a * 3
      for (let b = 0; b < 3; b++) {
        const r0 = (b === 0 ? 3 : 0) - gx2[b]!
        const r1 = (b === 1 ? 3 : 0) - gx2[3 + b]!
        const r2 = (b === 2 ? 3 : 0) - gx2[6 + b]!
        next[a3 + b] = 0.5 * (out[a3]! * r0 + out[a3 + 1]! * r1 + out[a3 + 2]! * r2)
      }
    }
    out.set(next)
  }
}

interface AxisWeylSample {
  readonly ePlus: number
  readonly eCross: number
  readonly bPlus: number
  readonly bCross: number
  readonly psi4Re: number
  readonly psi4Im: number
  readonly psi0Re: number
  readonly psi0Im: number
  readonly scalarAbs: number
  readonly stressAbs: number
}

const ZERO_SAMPLE: AxisWeylSample = {
  ePlus: 0,
  eCross: 0,
  bPlus: 0,
  bCross: 0,
  psi4Re: 0,
  psi4Im: 0,
  psi0Re: 0,
  psi0Im: 0,
  scalarAbs: 0,
  stressAbs: 0,
}

function interpPeriodicZ(vals: Float64Array, g: BssnGrid, zTarget: number): number {
  const l = g.l
  const rBox = 0.5 * l * g.h
  const u = (zTarget + rBox) / g.h
  const fl = Math.floor(u)
  const i0 = remEuclid(fl, l)
  const t = u - fl
  const im1 = (i0 + l - 1) % l
  const ip1 = (i0 + 1) % l
  const ip2 = (i0 + 2) % l
  const wM1 = (-t * (t - 1) * (t - 2)) / 6
  const w0 = ((t + 1) * (t - 1) * (t - 2)) / 2
  const wP1 = (-(t + 1) * t * (t - 2)) / 2
  const wP2 = ((t + 1) * t * (t - 1)) / 6
  return wM1 * vals[im1]! + w0 * vals[i0]! + wP1 * vals[ip1]! + wP2 * vals[ip2]!
}

const LC_TABLE: readonly (readonly [number, number, number, number])[] = [
  [0, 1, 2, 1],
  [1, 2, 0, 1],
  [2, 0, 1, 1],
  [0, 2, 1, -1],
  [2, 1, 0, -1],
  [1, 0, 2, -1],
]

function d1Inline(
  f: Float64Array,
  p1: number,
  m1: number,
  p2: number,
  m2: number,
  isD4: boolean,
  inv12h: number,
  inv2h: number,
): number {
  return isD4 ? (-f[p2]! + 8 * f[p1]! - 8 * f[m1]! + f[m2]!) * inv12h : (f[p1]! - f[m1]!) * inv2h
}

function d2PureInline(
  f: Float64Array,
  p0: number,
  p1: number,
  m1: number,
  p2: number,
  m2: number,
  isD4: boolean,
  inv12H2: number,
  invH2: number,
): number {
  const f0 = f[p0]!
  const fp1 = f[p1]!
  const fm1 = f[m1]!
  return isD4 ? (-f[p2]! + 16 * fp1 - 30 * f0 + 16 * fm1 - f[m2]!) * inv12H2 : (fp1 - 2 * f0 + fm1) * invH2
}

function d2MixedInline(
  f: Float64Array,
  pp: number,
  pm: number,
  mp: number,
  mm: number,
  pp2: number,
  pm2: number,
  mp2: number,
  mm2: number,
  isD4: boolean,
  qInvH2: number,
  sInvH2: number,
): number {
  const d1 = (f[pp]! - f[pm]! - f[mp]! + f[mm]!) * qInvH2
  if (!isD4) return d1
  const d2 = (f[pp2]! - f[pm2]! - f[mp2]! + f[mm2]!) * sInvH2
  return (4 * d1 - d2) / 3
}

function copyRhsMirror(
  rhs: BssnState,
  pSrc: number,
  pDst: number,
  sGxz: number,
  sGx: number,
  sGz: number,
): void {
  rhs.phi[pDst] = rhs.phi[pSrc]!
  rhs.gxx[pDst] = rhs.gxx[pSrc]!
  rhs.gxy[pDst] = rhs.gxy[pSrc]!
  rhs.gxz[pDst] = sGxz * rhs.gxz[pSrc]!
  rhs.gyy[pDst] = rhs.gyy[pSrc]!
  rhs.gyz[pDst] = sGxz * rhs.gyz[pSrc]!
  rhs.gzz[pDst] = rhs.gzz[pSrc]!
  rhs.trK[pDst] = rhs.trK[pSrc]!
  rhs.axx[pDst] = rhs.axx[pSrc]!
  rhs.axy[pDst] = rhs.axy[pSrc]!
  rhs.axz[pDst] = sGxz * rhs.axz[pSrc]!
  rhs.ayy[pDst] = rhs.ayy[pSrc]!
  rhs.ayz[pDst] = sGxz * rhs.ayz[pSrc]!
  rhs.azz[pDst] = rhs.azz[pSrc]!
  rhs.gx[pDst] = sGx * rhs.gx[pSrc]!
  rhs.gy[pDst] = sGx * rhs.gy[pSrc]!
  rhs.gz[pDst] = sGz * rhs.gz[pSrc]!
  rhs.alpha[pDst] = rhs.alpha[pSrc]!
  rhs.sPhi[pDst] = rhs.sPhi[pSrc]!
  rhs.sPi[pDst] = rhs.sPi[pSrc]!
}

const RHS_GM = new Float64Array(9)
const RHS_GINV = new Float64Array(9)
const RHS_ADN = new Float64Array(9)
const RHS_AMIX = new Float64Array(9)
const RHS_AUP = new Float64Array(9)
const RHS_DGGAMMA = new Float64Array(9)
const RHS_DG = new Float64Array(27)
const RHS_CHRIS_DN = new Float64Array(27)
const RHS_CHRIS_UP = new Float64Array(27)
const RHS_DDPHI = new Float64Array(9)
const RHS_DDALPHA = new Float64Array(9)
const RHS_DDSPHI = new Float64Array(9)
const RHS_CDPHI = new Float64Array(9)
const RHS_CDALPHA = new Float64Array(9)
const RHS_PHYS_DDALPHA = new Float64Array(9)
const RHS_RPHI = new Float64Array(9)
const RHS_LAPG = new Float64Array(9)
const RHS_RTILDE = new Float64Array(9)
const RHS_RTOT = new Float64Array(9)
const RHS_SSTRESS = new Float64Array(9)
const RHS_MAB = new Float64Array(9)
const RHS_RHSA = new Float64Array(9)
const RHS_DA = new Float64Array(27)
const RHS_ERAW = new Float64Array(9)
const RHS_ETF = new Float64Array(9)
const RHS_PHYS_CHRIS = new Float64Array(27)
const RHS_KPHYS = new Float64Array(9)
const RHS_DKCOV = new Float64Array(27)
const RHS_MUP = new Float64Array(27)
const RHS_BUNSYM = new Float64Array(9)
const RHS_BSYM = new Float64Array(9)
const RHS_BTF = new Float64Array(9)
const RHS_INVSQRTG = new Float64Array(9)
const RHS_STRIAD = new Float64Array(9)
const RHS_EHAT = new Float64Array(9)
const RHS_BHAT = new Float64Array(9)
const RHS_DPHI_ARR = new Float64Array(3)
const RHS_DALPHA_ARR = new Float64Array(3)
const RHS_DK_ARR = new Float64Array(3)
const RHS_DSPHI_ARR = new Float64Array(3)
const RHS_GAMEV_ARR = new Float64Array(3)
const RHS_JS = new Float64Array(3)
const RHS_RHSG = new Float64Array(3)
const RHS_DPHI_UP = new Float64Array(3)
const RHS_GAM_MIX = new Float64Array(27)

function bssnRhsAndExtract(
  st: BssnState,
  g: BssnGrid,
  kappa: number,
  mScalar: number,
  isD4: boolean,
  extractZ: readonly [number, number] | null,
  computeConstraints: boolean,
  rhs: BssnState,
  sc: BssnScratch,
  bSign = 1,
): { readonly hamL2: number; readonly momL2: number; readonly s1: AxisWeylSample; readonly s2: AxisWeylSample } {
  const l = g.l
  const n3 = g.n3
  laplacianFieldInto(st.phi, g, isD4, sc.l1, sc.lapPhi)
  laplacianFieldInto(st.alpha, g, isD4, sc.l1, sc.lapAlpha)
  laplacianFieldInto(st.sPhi, g, isD4, sc.l1, sc.lapSPhi)
  laplacianFieldInto(st.gxx, g, isD4, sc.l1, sc.lapGxx)
  laplacianFieldInto(st.gxy, g, isD4, sc.l1, sc.lapGxy)
  laplacianFieldInto(st.gxz, g, isD4, sc.l1, sc.lapGxz)
  laplacianFieldInto(st.gyy, g, isD4, sc.l1, sc.lapGyy)
  laplacianFieldInto(st.gyz, g, isD4, sc.l1, sc.lapGyz)
  laplacianFieldInto(st.gzz, g, isD4, sc.l1, sc.lapGzz)

  const gFields: readonly (readonly Float64Array[])[] = [
    [st.gxx, st.gxy, st.gxz],
    [st.gxy, st.gyy, st.gyz],
    [st.gxz, st.gyz, st.gzz],
  ]
  const aFields: readonly (readonly Float64Array[])[] = [
    [st.axx, st.axy, st.axz],
    [st.axy, st.ayy, st.ayz],
    [st.axz, st.ayz, st.azz],
  ]

  const mid = l >> 1
  const wantExt = extractZ !== null
  const zEp = new Float64Array(l)
  const zEc = new Float64Array(l)
  const zBp = new Float64Array(l)
  const zBc = new Float64Array(l)
  const zSphi = new Float64Array(l)
  const zStress = new Float64Array(l)

  const gm = RHS_GM
  const ginv = RHS_GINV
  const aDn = RHS_ADN
  const aMix = RHS_AMIX
  const aUp = RHS_AUP
  const dgGamma = RHS_DGGAMMA
  const dg = RHS_DG
  const chrisDn = RHS_CHRIS_DN
  const chrisUp = RHS_CHRIS_UP
  const ddPhi = RHS_DDPHI
  const ddAlpha = RHS_DDALPHA
  const ddSphi = RHS_DDSPHI
  const cdPhi = RHS_CDPHI
  const cdAlpha = RHS_CDALPHA
  const physDdAlpha = RHS_PHYS_DDALPHA
  const rPhi = RHS_RPHI
  const lapG = RHS_LAPG
  const rTilde = RHS_RTILDE
  const rTot = RHS_RTOT
  const sStress = RHS_SSTRESS
  const mAb = RHS_MAB
  const rhsA = RHS_RHSA
  const da = RHS_DA
  const eRaw = RHS_ERAW
  const eTf = RHS_ETF
  const physChris = RHS_PHYS_CHRIS
  const kPhys = RHS_KPHYS
  const dkCov = RHS_DKCOV
  const mUp = RHS_MUP
  const bUnsym = RHS_BUNSYM
  const bSym = RHS_BSYM
  const bTf = RHS_BTF
  const invSqrtG = RHS_INVSQRTG
  const sTriad = RHS_STRIAD
  const eHat = RHS_EHAT
  const bHat = RHS_BHAT
  const dphiArr = RHS_DPHI_ARR
  const dalphaArr = RHS_DALPHA_ARR
  const dkArr = RHS_DK_ARR
  const dsphiArr = RHS_DSPHI_ARR
  const gamEvArr = RHS_GAMEV_ARR
  const jS = RHS_JS
  const rhsG = RHS_RHSG
  const dphiUp = RHS_DPHI_UP
  const gamMix = RHS_GAM_MIX

  const m2 = mScalar * mScalar
  const inv2h = 0.5 / g.h
  const inv12h = 1 / (12 * g.h)
  const invH2 = 1 / (g.h * g.h)
  const inv12H2 = invH2 / 12
  const qInvH2 = 0.25 * invH2
  const sInvH2 = 0.0625 * invH2
  const p1 = g.p1
  const m1 = g.m1
  const p2 = g.p2
  const m2Idx = g.m2

  let hamSq = 0
  let momSq = 0

  for (let i = 0; i <= mid; i++) {
    const hasMirrorI = i > 0 && i < mid
    const iMir = hasMirrorI ? l - i : i
    const i0 = i * l
    const ip1 = p1[i]! * l
    const im1 = m1[i]! * l
    const ip2 = p2[i]! * l
    const im2 = m2Idx[i]! * l
    for (let j = 0; j < l; j++) {
      const jMir = j === 0 ? 0 : l - j
      const rowMirI = (iMir * l + jMir) * l
      const jp1 = p1[j]!
      const jm1 = m1[j]!
      const jp2 = p2[j]!
      const jm2 = m2Idx[j]!
      const row0 = (i0 + j) * l
      const rowXp1 = (ip1 + j) * l
      const rowXm1 = (im1 + j) * l
      const rowXp2 = (ip2 + j) * l
      const rowXm2 = (im2 + j) * l
      const rowYp1 = (i0 + jp1) * l
      const rowYm1 = (i0 + jm1) * l
      const rowYp2 = (i0 + jp2) * l
      const rowYm2 = (i0 + jm2) * l
      const rowXp1Yp1 = (ip1 + jp1) * l
      const rowXp1Ym1 = (ip1 + jm1) * l
      const rowXm1Yp1 = (im1 + jp1) * l
      const rowXm1Ym1 = (im1 + jm1) * l
      const rowXp2Yp2 = (ip2 + jp2) * l
      const rowXp2Ym2 = (ip2 + jm2) * l
      const rowXm2Yp2 = (im2 + jp2) * l
      const rowXm2Ym2 = (im2 + jm2) * l

      const isAxisLine = wantExt && i === mid && j === mid
      const kLimit = isAxisLine ? l - 1 : mid
      for (let k = 0; k <= kLimit; k++) {
        const hasMirrorK = !isAxisLine && k > 0 && k < mid
        const kMir = hasMirrorK ? l - k : k
        const kp1 = p1[k]!
        const km1 = m1[k]!
        const kp2 = p2[k]!
        const km2 = m2Idx[k]!
        const p = row0 + k
        const xp1 = rowXp1 + k; const xm1 = rowXm1 + k
        const xp2 = rowXp2 + k; const xm2 = rowXm2 + k
        const yp1 = rowYp1 + k; const ym1 = rowYm1 + k
        const yp2 = rowYp2 + k; const ym2 = rowYm2 + k
        const zp1 = row0 + kp1; const zm1 = row0 + km1
        const zp2 = row0 + kp2; const zm2 = row0 + km2
        const xyPp = rowXp1Yp1 + k; const xyPm = rowXp1Ym1 + k; const xyMp = rowXm1Yp1 + k; const xyMm = rowXm1Ym1 + k
        const xyPp2 = rowXp2Yp2 + k; const xyPm2 = rowXp2Ym2 + k; const xyMp2 = rowXm2Yp2 + k; const xyMm2 = rowXm2Ym2 + k
        const xzPp = rowXp1 + kp1; const xzPm = rowXp1 + km1; const xzMp = rowXm1 + kp1; const xzMm = rowXm1 + km1
        const xzPp2 = rowXp2 + kp2; const xzPm2 = rowXp2 + km2; const xzMp2 = rowXm2 + kp2; const xzMm2 = rowXm2 + km2
        const yzPp = rowYp1 + kp1; const yzPm = rowYp1 + km1; const yzMp = rowYm1 + kp1; const yzMm = rowYm1 + km1
        const yzPp2 = rowYp2 + kp2; const yzPm2 = rowYp2 + km2; const yzMp2 = rowYm2 + kp2; const yzMm2 = rowYm2 + km2

        const phi = st.phi[p]!
        const e4phi = Math.exp(4 * phi)
        const em4phi = Math.exp(-4 * phi)
        const alpha = st.alpha[p]!
        const trK = st.trK[p]!

        const gxx = st.gxx[p]!; const gxy = st.gxy[p]!; const gxz = st.gxz[p]!
        const gyy = st.gyy[p]!; const gyz = st.gyz[p]!; const gzz = st.gzz[p]!
        gm[0] = gxx; gm[1] = gxy; gm[2] = gxz
        gm[3] = gxy; gm[4] = gyy; gm[5] = gyz
        gm[6] = gxz; gm[7] = gyz; gm[8] = gzz

        const c00 = gyy * gzz - gyz * gyz
        const c01 = -(gxy * gzz - gyz * gxz)
        const c02 = gxy * gyz - gyy * gxz
        const c11 = gxx * gzz - gxz * gxz
        const c12 = -(gxx * gyz - gxy * gxz)
        const c22 = gxx * gyy - gxy * gxy
        const invDet = 1 / (gxx * c00 + gxy * c01 + gxz * c02)
        ginv[0] = c00 * invDet; ginv[1] = c01 * invDet; ginv[2] = c02 * invDet
        ginv[3] = c01 * invDet; ginv[4] = c11 * invDet; ginv[5] = c12 * invDet
        ginv[6] = c02 * invDet; ginv[7] = c12 * invDet; ginv[8] = c22 * invDet

        aDn[0] = st.axx[p]!; aDn[1] = st.axy[p]!; aDn[2] = st.axz[p]!
        aDn[3] = st.axy[p]!; aDn[4] = st.ayy[p]!; aDn[5] = st.ayz[p]!
        aDn[6] = st.axz[p]!; aDn[7] = st.ayz[p]!; aDn[8] = st.azz[p]!

        for (let a = 0; a < 3; a++) {
          const a3 = a * 3
          for (let b = 0; b < 3; b++) {
            aMix[a3 + b] = ginv[a3]! * aDn[b]! + ginv[a3 + 1]! * aDn[3 + b]! + ginv[a3 + 2]! * aDn[6 + b]!
          }
        }
        let aSq = 0
        for (let a = 0; a < 3; a++) {
          const a3 = a * 3
          for (let b = 0; b < 3; b++) {
            const v = aMix[a3]! * ginv[b]! + aMix[a3 + 1]! * ginv[3 + b]! + aMix[a3 + 2]! * ginv[6 + b]!
            aUp[a3 + b] = v
            aSq += aDn[a3 + b]! * v
          }
        }

        const dphi0 = d1Inline(st.phi, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        const dphi1 = d1Inline(st.phi, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        const dphi2 = d1Inline(st.phi, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)
        const dalpha0 = d1Inline(st.alpha, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        const dalpha1 = d1Inline(st.alpha, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        const dalpha2 = d1Inline(st.alpha, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)
        const dk0 = d1Inline(st.trK, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        const dk1 = d1Inline(st.trK, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        const dk2 = d1Inline(st.trK, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)
        const dsphi0 = d1Inline(st.sPhi, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        const dsphi1 = d1Inline(st.sPhi, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        const dsphi2 = d1Inline(st.sPhi, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)
        dgGamma[0] = d1Inline(st.gx, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        dgGamma[1] = d1Inline(st.gx, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        dgGamma[2] = d1Inline(st.gx, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)
        dgGamma[3] = d1Inline(st.gy, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        dgGamma[4] = d1Inline(st.gy, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        dgGamma[5] = d1Inline(st.gy, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)
        dgGamma[6] = d1Inline(st.gz, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        dgGamma[7] = d1Inline(st.gz, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        dgGamma[8] = d1Inline(st.gz, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)

        let vxx = d1Inline(st.gxx, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        let vxy = d1Inline(st.gxy, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        let vxz = d1Inline(st.gxz, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        let vyy = d1Inline(st.gyy, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        let vyz = d1Inline(st.gyz, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        let vzz = d1Inline(st.gzz, xp1, xm1, xp2, xm2, isD4, inv12h, inv2h)
        dg[0] = vxx; dg[1] = vxy; dg[2] = vxz; dg[3] = vxy; dg[4] = vyy; dg[5] = vyz; dg[6] = vxz; dg[7] = vyz; dg[8] = vzz
        vxx = d1Inline(st.gxx, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        vxy = d1Inline(st.gxy, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        vxz = d1Inline(st.gxz, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        vyy = d1Inline(st.gyy, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        vyz = d1Inline(st.gyz, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        vzz = d1Inline(st.gzz, yp1, ym1, yp2, ym2, isD4, inv12h, inv2h)
        dg[9] = vxx; dg[10] = vxy; dg[11] = vxz; dg[12] = vxy; dg[13] = vyy; dg[14] = vyz; dg[15] = vxz; dg[16] = vyz; dg[17] = vzz
        vxx = d1Inline(st.gxx, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)
        vxy = d1Inline(st.gxy, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)
        vxz = d1Inline(st.gxz, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)
        vyy = d1Inline(st.gyy, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)
        vyz = d1Inline(st.gyz, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)
        vzz = d1Inline(st.gzz, zp1, zm1, zp2, zm2, isD4, inv12h, inv2h)
        dg[18] = vxx; dg[19] = vxy; dg[20] = vxz; dg[21] = vxy; dg[22] = vyy; dg[23] = vyz; dg[24] = vxz; dg[25] = vyz; dg[26] = vzz

        for (let c = 0; c < 3; c++) {
          for (let a = 0; a < 3; a++) {
            for (let b = 0; b < 3; b++) {
              chrisDn[(c * 3 + a) * 3 + b] =
                0.5 * (dg[a * 9 + c * 3 + b]! + dg[b * 9 + c * 3 + a]! - dg[c * 9 + a * 3 + b]!)
            }
          }
        }
        for (let m = 0; m < 3; m++) {
          const m3 = m * 3
          for (let ab = 0; ab < 9; ab++) {
            chrisUp[m * 9 + ab] =
              ginv[m3]! * chrisDn[ab]! + ginv[m3 + 1]! * chrisDn[9 + ab]! + ginv[m3 + 2]! * chrisDn[18 + ab]!
          }
        }
        const gamEv0 = st.gx[p]!; const gamEv1 = st.gy[p]!; const gamEv2 = st.gz[p]!

        ddPhi[0] = d2PureInline(st.phi, p, xp1, xm1, xp2, xm2, isD4, inv12H2, invH2)
        ddPhi[4] = d2PureInline(st.phi, p, yp1, ym1, yp2, ym2, isD4, inv12H2, invH2)
        ddPhi[8] = d2PureInline(st.phi, p, zp1, zm1, zp2, zm2, isD4, inv12H2, invH2)
        const mp01 = d2MixedInline(st.phi, xyPp, xyPm, xyMp, xyMm, xyPp2, xyPm2, xyMp2, xyMm2, isD4, qInvH2, sInvH2)
        const mp02 = d2MixedInline(st.phi, xzPp, xzPm, xzMp, xzMm, xzPp2, xzPm2, xzMp2, xzMm2, isD4, qInvH2, sInvH2)
        const mp12 = d2MixedInline(st.phi, yzPp, yzPm, yzMp, yzMm, yzPp2, yzPm2, yzMp2, yzMm2, isD4, qInvH2, sInvH2)
        ddPhi[1] = mp01; ddPhi[3] = mp01; ddPhi[2] = mp02; ddPhi[6] = mp02; ddPhi[5] = mp12; ddPhi[7] = mp12

        ddAlpha[0] = d2PureInline(st.alpha, p, xp1, xm1, xp2, xm2, isD4, inv12H2, invH2)
        ddAlpha[4] = d2PureInline(st.alpha, p, yp1, ym1, yp2, ym2, isD4, inv12H2, invH2)
        ddAlpha[8] = d2PureInline(st.alpha, p, zp1, zm1, zp2, zm2, isD4, inv12H2, invH2)
        const ma01 = d2MixedInline(st.alpha, xyPp, xyPm, xyMp, xyMm, xyPp2, xyPm2, xyMp2, xyMm2, isD4, qInvH2, sInvH2)
        const ma02 = d2MixedInline(st.alpha, xzPp, xzPm, xzMp, xzMm, xzPp2, xzPm2, xzMp2, xzMm2, isD4, qInvH2, sInvH2)
        const ma12 = d2MixedInline(st.alpha, yzPp, yzPm, yzMp, yzMm, yzPp2, yzPm2, yzMp2, yzMm2, isD4, qInvH2, sInvH2)
        ddAlpha[1] = ma01; ddAlpha[3] = ma01; ddAlpha[2] = ma02; ddAlpha[6] = ma02; ddAlpha[5] = ma12; ddAlpha[7] = ma12

        ddSphi[0] = d2PureInline(st.sPhi, p, xp1, xm1, xp2, xm2, isD4, inv12H2, invH2)
        ddSphi[4] = d2PureInline(st.sPhi, p, yp1, ym1, yp2, ym2, isD4, inv12H2, invH2)
        ddSphi[8] = d2PureInline(st.sPhi, p, zp1, zm1, zp2, zm2, isD4, inv12H2, invH2)
        const ms01 = d2MixedInline(st.sPhi, xyPp, xyPm, xyMp, xyMm, xyPp2, xyPm2, xyMp2, xyMm2, isD4, qInvH2, sInvH2)
        const ms02 = d2MixedInline(st.sPhi, xzPp, xzPm, xzMp, xzMm, xzPp2, xzPm2, xzMp2, xzMm2, isD4, qInvH2, sInvH2)
        const ms12 = d2MixedInline(st.sPhi, yzPp, yzPm, yzMp, yzMm, yzPp2, yzPm2, yzMp2, yzMm2, isD4, qInvH2, sInvH2)
        ddSphi[1] = ms01; ddSphi[3] = ms01; ddSphi[2] = ms02; ddSphi[6] = ms02; ddSphi[5] = ms12; ddSphi[7] = ms12
        const tcP = (sc.lapPhi[p]! - (ddPhi[0]! + ddPhi[4]! + ddPhi[8]!)) / 3
        const tcA = (sc.lapAlpha[p]! - (ddAlpha[0]! + ddAlpha[4]! + ddAlpha[8]!)) / 3
        const tcS = (sc.lapSPhi[p]! - (ddSphi[0]! + ddSphi[4]! + ddSphi[8]!)) / 3
        ddPhi[0] = ddPhi[0]! + tcP; ddPhi[4] = ddPhi[4]! + tcP; ddPhi[8] = ddPhi[8]! + tcP
        ddAlpha[0] = ddAlpha[0]! + tcA; ddAlpha[4] = ddAlpha[4]! + tcA; ddAlpha[8] = ddAlpha[8]! + tcA
        ddSphi[0] = ddSphi[0]! + tcS; ddSphi[4] = ddSphi[4]! + tcS; ddSphi[8] = ddSphi[8]! + tcS

        for (let ab = 0; ab < 9; ab++) {
          cdPhi[ab] = ddPhi[ab]! - (chrisUp[ab]! * dphi0 + chrisUp[9 + ab]! * dphi1 + chrisUp[18 + ab]! * dphi2)
          cdAlpha[ab] = ddAlpha[ab]! - (chrisUp[ab]! * dalpha0 + chrisUp[9 + ab]! * dalpha1 + chrisUp[18 + ab]! * dalpha2)
        }

        dphiArr[0] = dphi0; dphiArr[1] = dphi1; dphiArr[2] = dphi2
        dalphaArr[0] = dalpha0; dalphaArr[1] = dalpha1; dalphaArr[2] = dalpha2
        dkArr[0] = dk0; dkArr[1] = dk1; dkArr[2] = dk2
        dsphiArr[0] = dsphi0; dsphiArr[1] = dsphi1; dsphiArr[2] = dsphi2
        gamEvArr[0] = gamEv0; gamEvArr[1] = gamEv1; gamEvArr[2] = gamEv2

        let dphiDotDa = 0
        let cdLapPhi = 0
        let dphiSq = 0
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            const ab = a * 3 + b
            const gi = ginv[ab]!
            dphiDotDa += gi * dphiArr[a]! * dalphaArr[b]!
            cdLapPhi += gi * cdPhi[ab]!
            dphiSq += gi * dphiArr[a]! * dphiArr[b]!
          }
        }

        let lapPhysAlpha = 0
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            const ab = a * 3 + b
            const pda = cdAlpha[ab]! - 2 * (dphiArr[a]! * dalphaArr[b]! + dphiArr[b]! * dalphaArr[a]! - gm[ab]! * dphiDotDa)
            physDdAlpha[ab] = pda
            lapPhysAlpha += em4phi * ginv[ab]! * pda
            rPhi[ab] = -2 * cdPhi[ab]! - 2 * gm[ab]! * cdLapPhi + 4 * dphiArr[a]! * dphiArr[b]! - 4 * gm[ab]! * dphiSq
          }
        }

        lapG[0] = sc.lapGxx[p]!; lapG[1] = sc.lapGxy[p]!; lapG[2] = sc.lapGxz[p]!
        lapG[3] = sc.lapGxy[p]!; lapG[4] = sc.lapGyy[p]!; lapG[5] = sc.lapGyz[p]!
        lapG[6] = sc.lapGxz[p]!; lapG[7] = sc.lapGyz[p]!; lapG[8] = sc.lapGzz[p]!

        const dg00 = ginv[0]! - 1
        const dg11 = ginv[4]! - 1
        const dg22 = ginv[8]! - 1
        const g01v = ginv[1]!
        const g02v = ginv[2]!
        const g12v = ginv[5]!
        const useDg00 = Math.abs(dg00) > 1e-18
        const useDg11 = Math.abs(dg11) > 1e-18
        const useDg22 = Math.abs(dg22) > 1e-18
        const useG01 = Math.abs(g01v) > 1e-18
        const useG02 = Math.abs(g02v) > 1e-18
        const useG12 = Math.abs(g12v) > 1e-18

        for (let c = 0; c < 3; c++) {
          const c9 = c * 9
          for (let a = 0; a < 3; a++) {
            const ca = c9 + a * 3
            const u0 = chrisUp[c9 + a]!
            const u1 = chrisUp[c9 + 3 + a]!
            const u2 = chrisUp[c9 + 6 + a]!
            gamMix[ca] = ginv[0]! * u0 + ginv[3]! * u1 + ginv[6]! * u2
            gamMix[ca + 1] = ginv[1]! * u0 + ginv[4]! * u1 + ginv[7]! * u2
            gamMix[ca + 2] = ginv[2]! * u0 + ginv[5]! * u1 + ginv[8]! * u2
          }
        }

        for (let a = 0; a < 3; a++) {
          const a3 = a * 3
          for (let b = a; b < 3; b++) {
            const ab = a3 + b
            const gf = gFields[a]![b]!
            let term1 = -0.5 * lapG[ab]!
            if (useDg00) term1 -= 0.5 * dg00 * d2PureInline(gf, p, xp1, xm1, xp2, xm2, isD4, inv12H2, invH2)
            if (useDg11) term1 -= 0.5 * dg11 * d2PureInline(gf, p, yp1, ym1, yp2, ym2, isD4, inv12H2, invH2)
            if (useDg22) term1 -= 0.5 * dg22 * d2PureInline(gf, p, zp1, zm1, zp2, zm2, isD4, inv12H2, invH2)
            if (useG01) term1 -= g01v * d2MixedInline(gf, xyPp, xyPm, xyMp, xyMm, xyPp2, xyPm2, xyMp2, xyMm2, isD4, qInvH2, sInvH2)
            if (useG02) term1 -= g02v * d2MixedInline(gf, xzPp, xzPm, xzMp, xzMm, xzPp2, xzPm2, xzMp2, xzMm2, isD4, qInvH2, sInvH2)
            if (useG12) term1 -= g12v * d2MixedInline(gf, yzPp, yzPm, yzMp, yzMm, yzPp2, yzPm2, yzMp2, yzMm2, isD4, qInvH2, sInvH2)

            let term2 = 0
            let term3 = 0
            for (let m = 0; m < 3; m++) {
              term2 += 0.5 * (gm[m * 3 + a]! * dgGamma[m * 3 + b]! + gm[m * 3 + b]! * dgGamma[m * 3 + a]!)
              term3 += 0.5 * gamEvArr[m]! * (chrisDn[(a3 + b) * 3 + m]! + chrisDn[(b * 3 + a) * 3 + m]!)
            }
            let term4 = 0
            const b9 = b * 9
            const a9 = a * 9
            for (let c = 0; c < 3; c++) {
              const c9 = c * 9
              const c3 = c * 3
              const ca = c9 + a3
              const cb = c9 + b * 3
              const bc = b9 + c3
              const cbDn = c9 + b * 3
              const ac = a9 + c3
              term4 +=
                gamMix[ca]! * (chrisDn[bc]! + chrisDn[cbDn]!) +
                gamMix[cb]! * chrisDn[ac]! +
                gamMix[ca + 1]! * (chrisDn[bc + 1]! + chrisDn[cbDn + 1]!) +
                gamMix[cb + 1]! * chrisDn[ac + 1]! +
                gamMix[ca + 2]! * (chrisDn[bc + 2]! + chrisDn[cbDn + 2]!) +
                gamMix[cb + 2]! * chrisDn[ac + 2]!
            }
            const rv = term1 + term2 + term3 + term4
            rTilde[ab] = rv
            rTilde[b * 3 + a] = rv
          }
        }

        let rScalar = 0
        for (let ab = 0; ab < 9; ab++) {
          const rt = rTilde[ab]! + rPhi[ab]!
          rTot[ab] = rt
          rScalar += em4phi * ginv[ab]! * rt
        }

        const spi = st.sPi[p]!
        const spv = st.sPhi[p]!
        let gradSphiSq = 0
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            gradSphiSq += em4phi * ginv[a * 3 + b]! * dsphiArr[a]! * dsphiArr[b]!
          }
        }
        const rhoS = 0.5 * (spi * spi + gradSphiSq + m2 * spv * spv)
        jS[0] = -spi * dsphi0; jS[1] = -spi * dsphi1; jS[2] = -spi * dsphi2
        let sTrace = 0
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            const ab = a * 3 + b
            const sv = dsphiArr[a]! * dsphiArr[b]! + 0.5 * e4phi * gm[ab]! * (spi * spi - gradSphiSq - m2 * spv * spv)
            sStress[ab] = sv
            sTrace += em4phi * ginv[ab]! * sv
          }
        }

        rhs.phi[p] = -(1 / 6) * alpha * trK
        rhs.gxx[p] = -2 * alpha * aDn[0]!
        rhs.gxy[p] = -2 * alpha * aDn[1]!
        rhs.gxz[p] = -2 * alpha * aDn[2]!
        rhs.gyy[p] = -2 * alpha * aDn[4]!
        rhs.gyz[p] = -2 * alpha * aDn[5]!
        rhs.gzz[p] = -2 * alpha * aDn[8]!
        rhs.trK[p] = -lapPhysAlpha + alpha * (aSq + (1 / 3) * trK * trK) + 0.5 * kappa * alpha * (rhoS + sTrace)

        let trM = 0
        for (let ab = 0; ab < 9; ab++) {
          const mv = -physDdAlpha[ab]! + alpha * (rTot[ab]! - kappa * sStress[ab]!)
          mAb[ab] = mv
          trM += ginv[ab]! * mv
        }
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            const ab = a * 3 + b
            const aa = aDn[a * 3]! * aMix[b]! + aDn[a * 3 + 1]! * aMix[3 + b]! + aDn[a * 3 + 2]! * aMix[6 + b]!
            rhsA[ab] = em4phi * (mAb[ab]! - (trM / 3) * gm[ab]!) + alpha * (trK * aDn[ab]! - 2 * aa)
          }
        }
        rhs.axx[p] = rhsA[0]!; rhs.axy[p] = rhsA[1]!; rhs.axz[p] = rhsA[2]!
        rhs.ayy[p] = rhsA[4]!; rhs.ayz[p] = rhsA[5]!; rhs.azz[p] = rhsA[8]!

        rhsG[0] = 0; rhsG[1] = 0; rhsG[2] = 0
        for (let a = 0; a < 3; a++) {
          let s1v = 0
          let s2v = 0
          let s3v = 0
          let s4v = 0
          for (let b = 0; b < 3; b++) {
            const aAb = aUp[a * 3 + b]!
            s1v += aAb * dalphaArr[b]!
            s3v += aAb * dphiArr[b]!
            s4v += ginv[a * 3 + b]! * (dkArr[b]! + 1.5 * kappa * jS[b]!)
            for (let c = 0; c < 3; c++) {
              s2v += chrisUp[a * 9 + b * 3 + c]! * aUp[b * 3 + c]!
            }
          }
          rhsG[a] = -2 * s1v + 2 * alpha * (s2v + 6 * s3v - (2 / 3) * s4v)
        }
        rhs.gx[p] = rhsG[0]!; rhs.gy[p] = rhsG[1]!; rhs.gz[p] = rhsG[2]!
        rhs.alpha[p] = -alpha * alpha * trK

        const dphiDotDsphi =
          ginv[0]! * dphi0 * dsphi0 +
          ginv[4]! * dphi1 * dsphi1 +
          ginv[8]! * dphi2 * dsphi2 +
          ginv[1]! * (dphi0 * dsphi1 + dphi1 * dsphi0) +
          ginv[2]! * (dphi0 * dsphi2 + dphi2 * dsphi0) +
          ginv[5]! * (dphi1 * dsphi2 + dphi2 * dsphi1)
        let lapPhysSphi = 0
        let dalphaDotDsphi = 0
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            const ab = a * 3 + b
            const gi = em4phi * ginv[ab]!
            const cdS =
              ddSphi[ab]! -
              (chrisUp[ab]! * dsphi0 + chrisUp[9 + ab]! * dsphi1 + chrisUp[18 + ab]! * dsphi2) -
              2 * (dphiArr[a]! * dsphiArr[b]! + dphiArr[b]! * dsphiArr[a]! - gm[ab]! * dphiDotDsphi)
            lapPhysSphi += gi * cdS
            dalphaDotDsphi += gi * dalphaArr[a]! * dsphiArr[b]!
          }
        }
        rhs.sPhi[p] = alpha * spi
        rhs.sPi[p] = alpha * (lapPhysSphi - m2 * spv + trK * spi) + dalphaDotDsphi

        if (hasMirrorK) {
          copyRhsMirror(rhs, p, row0 + kMir, -1, 1, -1)
        }
        if (hasMirrorI) {
          copyRhsMirror(rhs, p, rowMirI + k, -1, -1, 1)
          if (hasMirrorK) {
            copyRhsMirror(rhs, p, rowMirI + kMir, 1, -1, -1)
          }
        }

        const onAxis = isAxisLine
        if (computeConstraints || onAxis) {
          for (let dir = 0; dir < 3; dir++) {
            for (let a = 0; a < 3; a++) {
              for (let b = 0; b < 3; b++) {
                da[(dir * 3 + a) * 3 + b] = d1Axis(aFields[a]![b]!, g, i, j, k, dir, isD4)
              }
            }
          }
          if (computeConstraints) {
            const mult = (hasMirrorI ? 2 : 1) * (hasMirrorK ? 2 : 1)
            const ham = rScalar + (2 / 3) * trK * trK - aSq - 2 * kappa * rhoS
            hamSq += mult * ham * ham
            let m0 = 0
            let m1v = 0
            let m2v = 0
            for (let a = 0; a < 3; a++) {
              let divA = 0
              for (let b = 0; b < 3; b++) {
                for (let c = 0; c < 3; c++) {
                  const gBc = ginv[b * 3 + c]!
                  let dBa = da[(b * 3 + c) * 3 + a]!
                  for (let m = 0; m < 3; m++) {
                    dBa -= chrisUp[m * 9 + b * 3 + c]! * aDn[m * 3 + a]! + chrisUp[m * 9 + b * 3 + a]! * aDn[c * 3 + m]!
                  }
                  divA += gBc * dBa
                }
                divA += 6 * aMix[b * 3 + a]! * dphiArr[b]!
              }
              const mv = divA - (2 / 3) * dkArr[a]! - kappa * jS[a]!
              if (a === 0) m0 = mv
              else if (a === 1) m1v = mv
              else m2v = mv
            }
            momSq += mult * (m0 * m0 + m1v * m1v + m2v * m2v)
          }

          if (onAxis) {
            let trE = 0
            for (let a = 0; a < 3; a++) {
              for (let b = 0; b < 3; b++) {
                const ab = a * 3 + b
                const aa = aDn[a * 3]! * aMix[b]! + aDn[a * 3 + 1]! * aMix[3 + b]! + aDn[a * 3 + 2]! * aMix[6 + b]!
                const ev = rTot[ab]! + (1 / 3) * trK * aDn[ab]! - aa + (2 / 9) * trK * trK * gm[ab]! - 0.5 * kappa * sStress[ab]!
                eRaw[ab] = ev
                trE += ginv[ab]! * ev
              }
            }
            for (let ab = 0; ab < 9; ab++) eTf[ab] = eRaw[ab]! - (trE / 3) * gm[ab]!

            dphiUp[0] = ginv[0]! * dphi0 + ginv[1]! * dphi1 + ginv[2]! * dphi2
            dphiUp[1] = ginv[3]! * dphi0 + ginv[4]! * dphi1 + ginv[5]! * dphi2
            dphiUp[2] = ginv[6]! * dphi0 + ginv[7]! * dphi1 + ginv[8]! * dphi2
            for (let m = 0; m < 3; m++) {
              for (let a = 0; a < 3; a++) {
                for (let b = 0; b < 3; b++) {
                  const daM = m === a ? 1 : 0
                  const dbM = m === b ? 1 : 0
                  physChris[m * 9 + a * 3 + b] =
                    chrisUp[m * 9 + a * 3 + b]! + 2 * (daM * dphiArr[b]! + dbM * dphiArr[a]! - gm[a * 3 + b]! * dphiUp[m]!)
                }
              }
            }
            for (let ab = 0; ab < 9; ab++) kPhys[ab] = e4phi * (aDn[ab]! + (trK / 3) * gm[ab]!)
            for (let c = 0; c < 3; c++) {
              for (let a = 0; a < 3; a++) {
                for (let b = 0; b < 3; b++) {
                  const ab = a * 3 + b
                  const partialK =
                    e4phi *
                    (4 * dphiArr[c]! * (aDn[ab]! + (trK / 3) * gm[ab]!) +
                      da[(c * 3 + a) * 3 + b]! +
                      (dkArr[c]! / 3) * gm[ab]! +
                      (trK / 3) * dg[c * 9 + ab]!)
                  let corr = 0
                  for (let m = 0; m < 3; m++) {
                    corr +=
                      physChris[m * 9 + c * 3 + a]! * kPhys[m * 3 + b]! +
                      physChris[m * 9 + c * 3 + b]! * kPhys[a * 3 + m]!
                  }
                  dkCov[(c * 3 + a) * 3 + b] = partialK - corr
                }
              }
            }
            for (let pp = 0; pp < 3; pp++) {
              for (let q = 0; q < 3; q++) {
                for (let b = 0; b < 3; b++) {
                  let s = 0
                  for (let c = 0; c < 3; c++) {
                    for (let a = 0; a < 3; a++) {
                      s += em4phi * ginv[pp * 3 + c]! * (em4phi * ginv[q * 3 + a]!) * dkCov[(c * 3 + a) * 3 + b]!
                    }
                  }
                  mUp[(pp * 3 + q) * 3 + b] = s
                }
              }
            }
            const detPhysSqrt = Math.exp(6 * phi)
            bUnsym.fill(0)
            for (const [pp, q, a, sgn] of LC_TABLE) {
              for (let b = 0; b < 3; b++) {
                bUnsym[a * 3 + b] = bUnsym[a * 3 + b]! + sgn * detPhysSqrt * mUp[(pp * 3 + q) * 3 + b]!
              }
            }
            let trB = 0
            for (let a = 0; a < 3; a++) {
              for (let b = 0; b < 3; b++) {
                const v = 0.5 * (bUnsym[a * 3 + b]! + bUnsym[b * 3 + a]!)
                bSym[a * 3 + b] = v
                trB += em4phi * ginv[a * 3 + b]! * v
              }
            }
            for (let ab = 0; ab < 9; ab++) bTf[ab] = bSym[ab]! - (trB / 3) * e4phi * gm[ab]!

            symInvSqrt3Into(gm, invSqrtG)
            const em2phi = Math.exp(-2 * phi)
            for (let ab = 0; ab < 9; ab++) sTriad[ab] = em2phi * invSqrtG[ab]!
            for (let a = 0; a < 3; a++) {
              for (let b = 0; b < 3; b++) {
                let se = 0
                let sb = 0
                for (let c = 0; c < 3; c++) {
                  for (let d = 0; d < 3; d++) {
                    const w = sTriad[a * 3 + c]! * sTriad[b * 3 + d]!
                    se += w * eTf[c * 3 + d]!
                    sb += w * bTf[c * 3 + d]!
                  }
                }
                eHat[a * 3 + b] = se
                bHat[a * 3 + b] = sb
              }
            }
            zEp[k] = -0.5 * (eHat[0]! - eHat[4]!)
            zEc[k] = -eHat[1]!
            zBp[k] = bSign * bHat[1]!
            zBc[k] = bSign * -0.5 * (bHat[0]! - bHat[4]!)
            zSphi[k] = Math.abs(st.sPhi[p]!)
            zStress[k] = Math.abs(rhoS) + Math.abs(sTrace)
          }
        }
      }
    }
  }

  const hamL2 = Math.sqrt(hamSq / n3)
  const momL2 = Math.sqrt(momSq / (3 * n3))
  if (extractZ === null) {
    return { hamL2, momL2, s1: ZERO_SAMPLE, s2: ZERO_SAMPLE }
  }
  const sampleAt = (zR: number): AxisWeylSample => {
    const ep = interpPeriodicZ(zEp, g, zR)
    const ec = interpPeriodicZ(zEc, g, zR)
    const bp = interpPeriodicZ(zBp, g, zR)
    const bc = interpPeriodicZ(zBc, g, zR)
    return {
      ePlus: ep,
      eCross: ec,
      bPlus: bp,
      bCross: bc,
      psi4Re: ep + bp,
      psi4Im: -(ec + bc),
      psi0Re: ep - bp,
      psi0Im: -(ec - bc),
      scalarAbs: Math.abs(interpPeriodicZ(zSphi, g, zR)),
      stressAbs: Math.abs(interpPeriodicZ(zStress, g, zR)),
    }
  }
  return { hamL2, momL2, s1: sampleAt(extractZ[0]), s2: sampleAt(extractZ[1]) }
}

export interface WaveZoneBssnReport {
  readonly l: number
  readonly h: number
  readonly stencil: StencilMode
  readonly quadrupole: QuadrupoleMode
  readonly rSrc: number
  readonly r1: number
  readonly r2: number
  readonly tEnd: number
  readonly nSteps: number
  readonly initialLichRes: number
  readonly initialHamL2: number
  readonly finalHamL2: number
  readonly finalMomL2: number
  readonly maxScalarAtR1: number
  readonly maxScalarAtR2: number
  readonly maxStressAtR1: number
  readonly maxStressAtR2: number
  readonly tPeakR1: number
  readonly tPeakR2: number
  readonly r1Psi4Peak: number
  readonly r2Psi4Peak: number
  readonly r1Psi0AtPeak: number
  readonly r2Psi0AtPeak: number
  readonly r1BOverEAtPeak: number
  readonly r2BOverEAtPeak: number
  readonly r1OutInRatio: number
  readonly r2OutInRatio: number
  readonly peelingRatioRPsi4: number
  readonly tidalR3Prediction: number
  readonly arrivalDelay: number
  readonly expectedDelay: number
}

interface BssnWorkspace {
  readonly st: BssnState
  readonly k1: BssnState
  readonly k2: BssnState
  readonly k3: BssnState
  readonly k4: BssnState
  readonly tmp: BssnState
  readonly scratch: BssnScratch
}

function resetBssnFlat(st: BssnState): void {
  st.phi.fill(0)
  st.gxx.fill(1)
  st.gxy.fill(0)
  st.gxz.fill(0)
  st.gyy.fill(1)
  st.gyz.fill(0)
  st.gzz.fill(1)
  st.trK.fill(0)
  st.axx.fill(0)
  st.axy.fill(0)
  st.axz.fill(0)
  st.ayy.fill(0)
  st.ayz.fill(0)
  st.azz.fill(0)
  st.gx.fill(0)
  st.gy.fill(0)
  st.gz.fill(0)
  st.alpha.fill(1)
  st.sPhi.fill(0)
  st.sPi.fill(0)
}

let cachedBssnWs: BssnWorkspace | null = null
let cachedBssnN3 = 0

function getBssnWorkspace(n3: number): BssnWorkspace {
  if (cachedBssnWs !== null && cachedBssnN3 === n3) {
    resetBssnFlat(cachedBssnWs.st)
    return cachedBssnWs
  }
  const ws: BssnWorkspace = {
    st: makeBssnFlat(n3),
    k1: makeBssnZeros(n3),
    k2: makeBssnZeros(n3),
    k3: makeBssnZeros(n3),
    k4: makeBssnZeros(n3),
    tmp: makeBssnZeros(n3),
    scratch: makeBssnScratch(n3),
  }
  cachedBssnWs = ws
  cachedBssnN3 = n3
  return ws
}

export function runWaveZoneBssn(
  l: number,
  stencil: StencilMode,
  quad: QuadrupoleMode,
  rBox: number,
  rSrc: number,
  r1: number,
  r2: number,
  tEnd: number,
  nSteps: number,
  mScalar: number,
  opts: { readonly bSign?: number; readonly kappaScale?: number } = {},
): WaveZoneBssnReport {
  const bSign = opts.bSign ?? 1
  const grid = makeBssnGrid(l, rBox)
  const n3 = grid.n3
  const isD4 = stencil === 'D4_Symanzik'
  const kappa = 8 * PI * (opts.kappaScale ?? 1)
  const amp = 0.025

  const ws = getBssnWorkspace(n3)
  const { st, k1, k2, k3, k4, tmp, scratch } = ws
  const rSrc2 = rSrc * rSrc
  for (let i = 0; i < l; i++) {
    const x = grid.coords[i]!
    for (let j = 0; j < l; j++) {
      const y = grid.coords[j]!
      for (let k = 0; k < l; k++) {
        const z = grid.coords[k]!
        const r2Pos = x * x + y * y + z * z
        if (r2Pos < rSrc2) {
          const u2 = r2Pos / rSrc2
          const om = 1 - u2
          const bump = om * om * om * om * (1 + 4 * u2)
          const ang =
            quad === 'plus_Y22'
              ? 1 + (0.6 * (x * x - y * y)) / rSrc2
              : quad === 'cross_Y22'
                ? 1 + (0.6 * (2 * x * y)) / rSrc2
                : 1
          st.sPhi[(i * l + j) * l + k] = amp * bump * ang
        }
      }
    }
  }

  const { psi, k0, maxRes: lichRes } = solveYorkLichnerowicz(st.sPhi, grid, kappa, mScalar, isD4)
  for (let p = 0; p < n3; p++) {
    st.phi[p] = Math.log(psi[p]!)
    st.trK[p] = k0
  }

  const dt = tEnd / nSteps

  let maxS1 = 0
  let maxS2 = 0
  let maxT1 = 0
  let maxT2 = 0
  let bestR1Amp = -1
  let bestR1T = 0
  let bestR1Sample = ZERO_SAMPLE
  let bestR2Amp = -1
  let bestR2T = 0
  let bestR2Sample = ZERO_SAMPLE
  let initialHam = 0
  let finalHam = 0
  let finalMom = 0

  for (let step = 0; step <= nSteps; step++) {
    const tNow = step * dt
    const isFirst = step === 0
    const isLast = step === nSteps
    const res = bssnRhsAndExtract(st, grid, kappa, mScalar, isD4, [r1, r2], isFirst || isLast, k1, scratch, bSign)
    if (isFirst) {
      initialHam = res.hamL2
    }
    if (isLast) {
      finalHam = res.hamL2
      finalMom = res.momL2
    }
    maxS1 = Math.max(maxS1, res.s1.scalarAbs)
    maxS2 = Math.max(maxS2, res.s2.scalarAbs)
    maxT1 = Math.max(maxT1, res.s1.stressAbs)
    maxT2 = Math.max(maxT2, res.s2.stressAbs)

    const a1 = Math.hypot(res.s1.psi4Re, res.s1.psi4Im)
    const a2 = Math.hypot(res.s2.psi4Re, res.s2.psi4Im)
    if (tNow >= r1 - 0.9 && tNow <= r1 + 0.15 && a1 > bestR1Amp) {
      bestR1Amp = a1
      bestR1T = tNow
      bestR1Sample = res.s1
    }
    if (tNow >= r2 - 0.9 && tNow <= r2 + 0.15 && a2 > bestR2Amp) {
      bestR2Amp = a2
      bestR2T = tNow
      bestR2Sample = res.s2
    }
    if (isLast) break

    bssnAddScaledInto(st, k1, dt, tmp)
    enforceBssnAlgebraic(tmp)
    bssnRhsAndExtract(tmp, grid, kappa, mScalar, isD4, null, false, k2, scratch, bSign)

    for (let p = 0; p < n3; p++) {
      k3.phi[p] = 0.75 * st.phi[p]! + 0.25 * (tmp.phi[p]! + dt * k2.phi[p]!)
      k3.gxx[p] = 0.75 * st.gxx[p]! + 0.25 * (tmp.gxx[p]! + dt * k2.gxx[p]!)
      k3.gxy[p] = 0.75 * st.gxy[p]! + 0.25 * (tmp.gxy[p]! + dt * k2.gxy[p]!)
      k3.gxz[p] = 0.75 * st.gxz[p]! + 0.25 * (tmp.gxz[p]! + dt * k2.gxz[p]!)
      k3.gyy[p] = 0.75 * st.gyy[p]! + 0.25 * (tmp.gyy[p]! + dt * k2.gyy[p]!)
      k3.gyz[p] = 0.75 * st.gyz[p]! + 0.25 * (tmp.gyz[p]! + dt * k2.gyz[p]!)
      k3.gzz[p] = 0.75 * st.gzz[p]! + 0.25 * (tmp.gzz[p]! + dt * k2.gzz[p]!)
      k3.trK[p] = 0.75 * st.trK[p]! + 0.25 * (tmp.trK[p]! + dt * k2.trK[p]!)
      k3.axx[p] = 0.75 * st.axx[p]! + 0.25 * (tmp.axx[p]! + dt * k2.axx[p]!)
      k3.axy[p] = 0.75 * st.axy[p]! + 0.25 * (tmp.axy[p]! + dt * k2.axy[p]!)
      k3.axz[p] = 0.75 * st.axz[p]! + 0.25 * (tmp.axz[p]! + dt * k2.axz[p]!)
      k3.ayy[p] = 0.75 * st.ayy[p]! + 0.25 * (tmp.ayy[p]! + dt * k2.ayy[p]!)
      k3.ayz[p] = 0.75 * st.ayz[p]! + 0.25 * (tmp.ayz[p]! + dt * k2.ayz[p]!)
      k3.azz[p] = 0.75 * st.azz[p]! + 0.25 * (tmp.azz[p]! + dt * k2.azz[p]!)
      k3.gx[p] = 0.75 * st.gx[p]! + 0.25 * (tmp.gx[p]! + dt * k2.gx[p]!)
      k3.gy[p] = 0.75 * st.gy[p]! + 0.25 * (tmp.gy[p]! + dt * k2.gy[p]!)
      k3.gz[p] = 0.75 * st.gz[p]! + 0.25 * (tmp.gz[p]! + dt * k2.gz[p]!)
      k3.alpha[p] = 0.75 * st.alpha[p]! + 0.25 * (tmp.alpha[p]! + dt * k2.alpha[p]!)
      k3.sPhi[p] = 0.75 * st.sPhi[p]! + 0.25 * (tmp.sPhi[p]! + dt * k2.sPhi[p]!)
      k3.sPi[p] = 0.75 * st.sPi[p]! + 0.25 * (tmp.sPi[p]! + dt * k2.sPi[p]!)
    }
    enforceBssnAlgebraic(k3)
    bssnRhsAndExtract(k3, grid, kappa, mScalar, isD4, null, false, k4, scratch, bSign)

    for (let p = 0; p < n3; p++) {
      st.phi[p] = (st.phi[p]! + 2 * (k3.phi[p]! + dt * k4.phi[p]!)) / 3
      st.gxx[p] = (st.gxx[p]! + 2 * (k3.gxx[p]! + dt * k4.gxx[p]!)) / 3
      st.gxy[p] = (st.gxy[p]! + 2 * (k3.gxy[p]! + dt * k4.gxy[p]!)) / 3
      st.gxz[p] = (st.gxz[p]! + 2 * (k3.gxz[p]! + dt * k4.gxz[p]!)) / 3
      st.gyy[p] = (st.gyy[p]! + 2 * (k3.gyy[p]! + dt * k4.gyy[p]!)) / 3
      st.gyz[p] = (st.gyz[p]! + 2 * (k3.gyz[p]! + dt * k4.gyz[p]!)) / 3
      st.gzz[p] = (st.gzz[p]! + 2 * (k3.gzz[p]! + dt * k4.gzz[p]!)) / 3
      st.trK[p] = (st.trK[p]! + 2 * (k3.trK[p]! + dt * k4.trK[p]!)) / 3
      st.axx[p] = (st.axx[p]! + 2 * (k3.axx[p]! + dt * k4.axx[p]!)) / 3
      st.axy[p] = (st.axy[p]! + 2 * (k3.axy[p]! + dt * k4.axy[p]!)) / 3
      st.axz[p] = (st.axz[p]! + 2 * (k3.axz[p]! + dt * k4.axz[p]!)) / 3
      st.ayy[p] = (st.ayy[p]! + 2 * (k3.ayy[p]! + dt * k4.ayy[p]!)) / 3
      st.ayz[p] = (st.ayz[p]! + 2 * (k3.ayz[p]! + dt * k4.ayz[p]!)) / 3
      st.azz[p] = (st.azz[p]! + 2 * (k3.azz[p]! + dt * k4.azz[p]!)) / 3
      st.gx[p] = (st.gx[p]! + 2 * (k3.gx[p]! + dt * k4.gx[p]!)) / 3
      st.gy[p] = (st.gy[p]! + 2 * (k3.gy[p]! + dt * k4.gy[p]!)) / 3
      st.gz[p] = (st.gz[p]! + 2 * (k3.gz[p]! + dt * k4.gz[p]!)) / 3
      st.alpha[p] = (st.alpha[p]! + 2 * (k3.alpha[p]! + dt * k4.alpha[p]!)) / 3
      st.sPhi[p] = (st.sPhi[p]! + 2 * (k3.sPhi[p]! + dt * k4.sPhi[p]!)) / 3
      st.sPi[p] = (st.sPi[p]! + 2 * (k3.sPi[p]! + dt * k4.sPi[p]!)) / 3
    }
    enforceBssnAlgebraic(st)
  }

  const r1Psi0 = Math.hypot(bestR1Sample.psi0Re, bestR1Sample.psi0Im)
  const r2Psi0 = Math.hypot(bestR2Sample.psi0Re, bestR2Sample.psi0Im)
  const e1Dom = quad === 'cross_Y22' ? Math.abs(bestR1Sample.eCross) : Math.abs(bestR1Sample.ePlus)
  const b1Dom = quad === 'cross_Y22' ? Math.abs(bestR1Sample.bCross) : Math.abs(bestR1Sample.bPlus)
  const e2Dom = quad === 'cross_Y22' ? Math.abs(bestR2Sample.eCross) : Math.abs(bestR2Sample.ePlus)
  const b2Dom = quad === 'cross_Y22' ? Math.abs(bestR2Sample.bCross) : Math.abs(bestR2Sample.bPlus)
  return {
    l,
    h: grid.h,
    stencil,
    quadrupole: quad,
    rSrc,
    r1,
    r2,
    tEnd,
    nSteps,
    initialLichRes: lichRes,
    initialHamL2: initialHam,
    finalHamL2: finalHam,
    finalMomL2: finalMom,
    maxScalarAtR1: maxS1,
    maxScalarAtR2: maxS2,
    maxStressAtR1: maxT1,
    maxStressAtR2: maxT2,
    tPeakR1: bestR1T,
    tPeakR2: bestR2T,
    r1Psi4Peak: bestR1Amp,
    r2Psi4Peak: bestR2Amp,
    r1Psi0AtPeak: r1Psi0,
    r2Psi0AtPeak: r2Psi0,
    r1BOverEAtPeak: e1Dom > 1e-20 ? b1Dom / e1Dom : 0,
    r2BOverEAtPeak: e2Dom > 1e-20 ? b2Dom / e2Dom : 0,
    r1OutInRatio: r1Psi0 > 1e-20 ? bestR1Amp / r1Psi0 : 0,
    r2OutInRatio: r2Psi0 > 1e-20 ? bestR2Amp / r2Psi0 : 0,
    peelingRatioRPsi4: bestR1Amp > 1e-20 ? (r2 * bestR2Amp) / (r1 * bestR1Amp) : 0,
    tidalR3Prediction: (r1 / r2) * (r1 / r2),
    arrivalDelay: bestR2T - bestR1T,
    expectedDelay: r2 - r1,
  }
}

// =================================================================================================
// PART 3: GENUINE CURVED-METRIC 4D D_4 LATTICE OVERLAP OPERATOR (Spin(4) EDGE SPIN CONNECTIONS!)
// =================================================================================================

type Mat4C = readonly (readonly C64[])[]

function mat4Zero(): C64[][] {
  return Array.from({ length: 4 }, () => [C_ZERO, C_ZERO, C_ZERO, C_ZERO])
}

function mat4Mul(a: Mat4C, b: Mat4C): C64[][] {
  const c = mat4Zero()
  for (let i = 0; i < 4; i++) {
    const ai = a[i]!
    const ci = c[i]!
    for (let j = 0; j < 4; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < 4; k++) {
        const aik = ai[k]!
        const bkj = b[k]![j]!
        sr += aik.re * bkj.re - aik.im * bkj.im
        si += aik.re * bkj.im + aik.im * bkj.re
      }
      ci[j] = { re: sr, im: si }
    }
  }
  return c
}

const MAT4_TMP_RE = new Float64Array(16)
const MAT4_TMP_IM = new Float64Array(16)

function buildEuclideanGammas(): { readonly gam: readonly Mat4C[]; readonly gam5Diag: readonly [number, number, number, number] } {
  const z = C_ZERO
  const one = C_ONE
  const negOne = cNew(-1, 0)
  const im = cNew(0, 1)
  const negIm = cNew(0, -1)
  const sig: readonly (readonly (readonly C64[])[])[] = [
    [[one, z], [z, one]],
    [[z, negIm], [negIm, z]],
    [[z, negOne], [one, z]],
    [[negIm, z], [z, im]],
  ]
  const bsig: readonly (readonly (readonly C64[])[])[] = [
    [[one, z], [z, one]],
    [[z, im], [im, z]],
    [[z, one], [negOne, z]],
    [[im, z], [z, negIm]],
  ]
  const gam: C64[][][] = []
  for (let a = 0; a < 4; a++) {
    const m = mat4Zero()
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        m[r]![2 + c] = sig[a]![r]![c]!
        m[2 + r]![c] = bsig[a]![r]![c]!
      }
    }
    gam.push(m)
  }
  return { gam, gam5Diag: [-1, -1, 1, 1] }
}

const SPIN4_X_RE = new Float64Array(16)
const SPIN4_X_IM = new Float64Array(16)
interface GamProdEntry {
  readonly a: number
  readonly b: number
  readonly re: Float64Array
  readonly im: Float64Array
}

let CACHED_GAM_PROD: readonly GamProdEntry[] | null = null

function getGamProd(gam: readonly Mat4C[]): readonly GamProdEntry[] {
  if (CACHED_GAM_PROD !== null) return CACHED_GAM_PROD
  const list: GamProdEntry[] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      const gab = mat4Mul(gam[a]!, gam[b]!)
      const re = new Float64Array(16)
      const im = new Float64Array(16)
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          re[r * 4 + c] = gab[r]![c]!.re
          im[r * 4 + c] = gab[r]![c]!.im
        }
      }
      list.push({ a, b, re, im })
    }
  }
  CACHED_GAM_PROD = list
  return list
}

function spin4ExpFromBivectorInto(
  gam: readonly Mat4C[],
  e: readonly [number, number, number, number],
  dsigma: readonly [number, number, number, number],
  scale: number,
  outRe: Float64Array,
  outIm: Float64Array,
  off: number,
): void {
  SPIN4_X_RE.fill(0)
  SPIN4_X_IM.fill(0)
  const prods = getGamProd(gam)
  for (let pi = 0; pi < prods.length; pi++) {
    const pr = prods[pi]!
    const w = scale * 0.5 * (e[pr.a]! * dsigma[pr.b]! - e[pr.b]! * dsigma[pr.a]!)
    if (Math.abs(w) < 1e-18) continue
    for (let idx = 0; idx < 16; idx++) {
      SPIN4_X_RE[idx] = SPIN4_X_RE[idx]! + pr.re[idx]! * w
      SPIN4_X_IM[idx] = SPIN4_X_IM[idx]! + pr.im[idx]! * w
    }
  }
  for (let idx = 0; idx < 16; idx++) {
    outRe[off + idx] = 0
    outIm[off + idx] = 0
  }
  for (let blk = 0; blk < 2; blk++) {
    const bOff = blk === 0 ? 0 : 10
    const vz = SPIN4_X_IM[bOff]!
    const vx = SPIN4_X_IM[bOff + 1]!
    const vy = SPIN4_X_RE[bOff + 1]!
    const th = Math.hypot(vx, vy, vz)
    const c = Math.cos(th)
    const sinc = th < 1e-12 ? 1 - (th * th) / 6 : Math.sin(th) / th
    const r0 = blk * 2
    outRe[off + r0 * 4 + r0] = c
    outIm[off + r0 * 4 + r0] = sinc * vz
    outRe[off + r0 * 4 + r0 + 1] = sinc * vy
    outIm[off + r0 * 4 + r0 + 1] = sinc * vx
    outRe[off + (r0 + 1) * 4 + r0] = -sinc * vy
    outIm[off + (r0 + 1) * 4 + r0] = sinc * vx
    outRe[off + (r0 + 1) * 4 + r0 + 1] = c
    outIm[off + (r0 + 1) * 4 + r0 + 1] = -sinc * vz
  }
}

function buildD4Roots(): readonly (readonly [number, number, number, number])[] {
  const roots: Array<readonly [number, number, number, number]> = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const e: [number, number, number, number] = [0, 0, 0, 0]
          e[a] = sa
          e[b] = sb
          roots.push(e)
        }
      }
    }
  }
  return roots
}

interface EigenWorkspace {
  readonly aRe: Float64Array
  readonly aIm: Float64Array
  readonly qRe: Float64Array
  readonly qIm: Float64Array
  readonly d: Float64Array
  readonly e: Float64Array
  readonly uRe: Float64Array
  readonly uIm: Float64Array
  readonly pRe: Float64Array
  readonly pIm: Float64Array
  readonly eWork: Float64Array
  readonly z: Float64Array
  readonly vecRe: Float64Array
  readonly vecIm: Float64Array
}

const EIGEN_WORKSPACE_CACHE = new Map<number, EigenWorkspace>()

function getEigenWorkspace(n: number): EigenWorkspace {
  const hit = EIGEN_WORKSPACE_CACHE.get(n)
  if (hit !== undefined) return hit
  const ws: EigenWorkspace = {
    aRe: new Float64Array(n * n),
    aIm: new Float64Array(n * n),
    qRe: new Float64Array(n * n),
    qIm: new Float64Array(n * n),
    d: new Float64Array(n),
    e: new Float64Array(n),
    uRe: new Float64Array(n),
    uIm: new Float64Array(n),
    pRe: new Float64Array(n),
    pIm: new Float64Array(n),
    eWork: new Float64Array(n),
    z: new Float64Array(n * n),
    vecRe: new Float64Array(n * n),
    vecIm: new Float64Array(n * n),
  }
  EIGEN_WORKSPACE_CACHE.set(n, ws)
  return ws
}

function hermitianEigen(
  n: number,
  hRe: Float64Array,
  hIm: Float64Array,
): { readonly eigenvalues: Float64Array; readonly vecRe: Float64Array; readonly vecIm: Float64Array } {
  const ws = getEigenWorkspace(n)
  const { aRe, aIm, qRe, qIm, d, e, uRe, uIm, pRe, pIm, eWork, z, vecRe, vecIm } = ws
  aRe.set(hRe)
  aIm.set(hIm)
  qRe.fill(0)
  qIm.fill(0)
  for (let i = 0; i < n; i++) qRe[i * n + i] = 1
  d.fill(0)
  e.fill(0)

  for (let k = 0; k < n - 1; k++) {
    let norm2 = 0
    for (let i = k + 1; i < n; i++) {
      const re = aRe[i * n + k]!
      const im = aIm[i * n + k]!
      norm2 += re * re + im * im
    }
    const norm = Math.sqrt(norm2)
    if (norm < 1e-30) {
      e[k] = 0
      continue
    }
    const x0Re = aRe[(k + 1) * n + k]!
    const x0Im = aIm[(k + 1) * n + k]!
    const x0Abs = Math.hypot(x0Re, x0Im)
    const phRe = x0Abs > 1e-30 ? x0Re / x0Abs : 1
    const phIm = x0Abs > 1e-30 ? x0Im / x0Abs : 0

    uRe.fill(0)
    uIm.fill(0)
    uRe[k + 1] = x0Re + phRe * norm
    uIm[k + 1] = x0Im + phIm * norm
    let uNorm2 = uRe[k + 1]! * uRe[k + 1]! + uIm[k + 1]! * uIm[k + 1]!
    for (let i = k + 2; i < n; i++) {
      const re = aRe[i * n + k]!
      const im = aIm[i * n + k]!
      uRe[i] = re
      uIm[i] = im
      uNorm2 += re * re + im * im
    }
    const beta = 2 / uNorm2

    for (let i = k + 1; i < n; i++) {
      let sr = 0
      let si = 0
      for (let j = k + 1; j < n; j++) {
        const ar = aRe[i * n + j]!
        const ai = aIm[i * n + j]!
        const ur = uRe[j]!
        const ui = uIm[j]!
        sr += ar * ur - ai * ui
        si += ar * ui + ai * ur
      }
      pRe[i] = beta * sr
      pIm[i] = beta * si
    }
    let udP = 0
    for (let i = k + 1; i < n; i++) udP += uRe[i]! * pRe[i]! + uIm[i]! * pIm[i]!
    const alpha = 0.5 * beta * udP
    for (let i = k + 1; i < n; i++) {
      pRe[i] = pRe[i]! - alpha * uRe[i]!
      pIm[i] = pIm[i]! - alpha * uIm[i]!
    }
    for (let i = k + 1; i < n; i++) {
      const ur = uRe[i]!
      const ui = uIm[i]!
      const pr = pRe[i]!
      const piV = pIm[i]!
      for (let j = k + 1; j < n; j++) {
        const urj = uRe[j]!
        const uij = uIm[j]!
        const prj = pRe[j]!
        const pij = pIm[j]!
        aRe[i * n + j] = aRe[i * n + j]! - (ur * prj + ui * pij + pr * urj + piV * uij)
        aIm[i * n + j] = aIm[i * n + j]! - (ui * prj - ur * pij + piV * urj - pr * uij)
      }
    }
    for (let i = 0; i < n; i++) {
      let sr = 0
      let si = 0
      for (let j = k + 1; j < n; j++) {
        const qr = qRe[i * n + j]!
        const qi = qIm[i * n + j]!
        sr += qr * uRe[j]! - qi * uIm[j]!
        si += qr * uIm[j]! + qi * uRe[j]!
      }
      const br = beta * sr
      const bi = beta * si
      for (let j = k + 1; j < n; j++) {
        qRe[i * n + j] = qRe[i * n + j]! - (br * uRe[j]! + bi * uIm[j]!)
        qIm[i * n + j] = qIm[i * n + j]! - (bi * uRe[j]! - br * uIm[j]!)
      }
    }
    const dpRe = -phRe
    const dpIm = -phIm
    for (let j = k + 2; j < n; j++) {
      const rr = aRe[(k + 1) * n + j]!
      const ri = aIm[(k + 1) * n + j]!
      const nr = rr * dpRe + ri * dpIm
      const ni = ri * dpRe - rr * dpIm
      aRe[(k + 1) * n + j] = nr
      aIm[(k + 1) * n + j] = ni
      aRe[j * n + (k + 1)] = nr
      aIm[j * n + (k + 1)] = -ni
    }
    for (let i = 0; i < n; i++) {
      const qr = qRe[i * n + (k + 1)]!
      const qi = qIm[i * n + (k + 1)]!
      qRe[i * n + (k + 1)] = qr * dpRe - qi * dpIm
      qIm[i * n + (k + 1)] = qr * dpIm + qi * dpRe
    }
    e[k] = norm
  }
  for (let i = 0; i < n; i++) d[i] = aRe[i * n + i]!

  eWork.fill(0)
  for (let i = 0; i < n - 1; i++) eWork[i] = e[i]!
  z.fill(0)
  for (let i = 0; i < n; i++) z[i * n + i] = 1

  for (let lIdx = 0; lIdx < n; lIdx++) {
    let iter = 0
    for (;;) {
      let m = lIdx
      while (m + 1 < n) {
        const dd = Math.abs(d[m]!) + Math.abs(d[m + 1]!)
        if (Math.abs(eWork[m]!) <= 1e-15 * dd) break
        m++
      }
      if (m === lIdx) break
      iter++
      if (iter >= 200) throw new Error('QL tridiagonal convergence exceeded 200 iterations')
      let gVal = (d[lIdx + 1]! - d[lIdx]!) / (2 * eWork[lIdx]!)
      const rVal = Math.hypot(gVal, 1)
      gVal = d[m]! - d[lIdx]! + eWork[lIdx]! / (gVal + (gVal >= 0 ? rVal : -rVal))
      let s = 1
      let c = 1
      let pVal = 0
      for (let i = m - 1; i >= lIdx; i--) {
        const f = s * eWork[i]!
        const b = c * eWork[i]!
        const r2 = Math.hypot(f, gVal)
        eWork[i + 1] = r2
        if (r2 === 0) {
          d[i + 1] = d[i + 1]! - pVal
          eWork[m] = 0
          break
        }
        s = f / r2
        c = gVal / r2
        gVal = d[i + 1]! - pVal
        const r3 = (d[i]! - gVal) * s + 2 * c * b
        pVal = s * r3
        d[i + 1] = gVal + pVal
        gVal = c * r3 - b
        for (let row = 0; row < n; row++) {
          const z1 = z[row * n + (i + 1)]!
          const z0 = z[row * n + i]!
          z[row * n + (i + 1)] = s * z0 + c * z1
          z[row * n + i] = c * z0 - s * z1
        }
      }
      d[lIdx] = d[lIdx]! - pVal
      eWork[lIdx] = gVal
      eWork[m] = 0
    }
  }

  for (let col = 0; col < n; col++) {
    for (let row = 0; row < n; row++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < n; k++) {
        const zk = z[k * n + col]!
        sr += qRe[row * n + k]! * zk
        si += qIm[row * n + k]! * zk
      }
      vecRe[col * n + row] = sr
      vecIm[col * n + row] = si
    }
  }
  return { eigenvalues: d, vecRe, vecIm }
}

export interface CurvedD4EpsRow {
  readonly eps: number
  readonly intSqrtGR: number
  readonly maxLinkUnitarityErr: number
  readonly maxPlaquetteHolonomyNorm: number
  readonly maxHwHermiticityErr: number
  readonly blockEquivErr: number
  readonly maxGwErr: number
  readonly minHwAbsEig: number
  readonly hkTrace: number
  readonly hkTraceNoSpin: number
  readonly deltaHkTrace: number
  readonly deltaSpinHkTrace: number
}

export interface CurvedD4OverlapReport {
  readonly l: number
  readonly nSites: number
  readonly hilbertDim: number
  readonly m0: number
  readonly tHk: number
  readonly rows: readonly CurvedD4EpsRow[]
  readonly slopeDeltaHkVsIntR: number
  readonly interceptAtZero: number
  readonly r2Linearity: number
  readonly spinSlope: number
  readonly spinIntercept: number
  readonly spinR2: number
}

interface OverlapWorkspace {
  readonly hwRe: Float64Array
  readonly hwIm: Float64Array
  readonly sgnRe: Float64Array
  readonly sgnIm: Float64Array
  readonly dovRe: Float64Array
  readonly dovIm: Float64Array
  readonly ddNegRe: Float64Array
  readonly ddNegIm: Float64Array
  readonly ddPosRe: Float64Array
  readonly ddPosIm: Float64Array
  readonly negIdx: Int32Array
  readonly posIdx: Int32Array
  readonly omRe: Float64Array
  readonly omIm: Float64Array
  readonly omHRe: Float64Array
  readonly omHIm: Float64Array
  readonly dirRe: Float64Array
  readonly dirIm: Float64Array
  readonly weights: Float64Array
}

const OVERLAP_WORKSPACE_CACHE = new Map<number, OverlapWorkspace>()

function getOverlapWorkspace(dimBlk: number, gam5Diag: readonly [number, number, number, number]): OverlapWorkspace {
  const hit = OVERLAP_WORKSPACE_CACHE.get(dimBlk)
  if (hit !== undefined) return hit
  const halfDim = dimBlk >> 1
  const nBase = dimBlk >> 2
  const negIdx = new Int32Array(halfDim)
  const posIdx = new Int32Array(halfDim)
  let ni = 0
  let pi = 0
  for (let r = 0; r < dimBlk; r++) {
    if (gam5Diag[r & 3]! < 0) negIdx[ni++] = r
    else posIdx[pi++] = r
  }
  const ws: OverlapWorkspace = {
    hwRe: new Float64Array(dimBlk * dimBlk),
    hwIm: new Float64Array(dimBlk * dimBlk),
    sgnRe: new Float64Array(dimBlk * dimBlk),
    sgnIm: new Float64Array(dimBlk * dimBlk),
    dovRe: new Float64Array(dimBlk * dimBlk),
    dovIm: new Float64Array(dimBlk * dimBlk),
    ddNegRe: new Float64Array(halfDim * halfDim),
    ddNegIm: new Float64Array(halfDim * halfDim),
    ddPosRe: new Float64Array(halfDim * halfDim),
    ddPosIm: new Float64Array(halfDim * halfDim),
    negIdx,
    posIdx,
    omRe: new Float64Array(nBase * 24 * 16),
    omIm: new Float64Array(nBase * 24 * 16),
    omHRe: new Float64Array(nBase * 24 * 16),
    omHIm: new Float64Array(nBase * 24 * 16),
    dirRe: new Float64Array(nBase * 24 * 16),
    dirIm: new Float64Array(nBase * 24 * 16),
    weights: new Float64Array(nBase * 24),
  }
  OVERLAP_WORKSPACE_CACHE.set(dimBlk, ws)
  return ws
}

let CACHED_D4_STATIC: {
  readonly gam: readonly Mat4C[]
  readonly gam5Diag: readonly [number, number, number, number]
  readonly roots: readonly (readonly [number, number, number, number])[]
  readonly gamDotERe: Float64Array
  readonly gamDotEIm: Float64Array
  readonly rootMap: ReadonlyMap<string, number>
} | null = null

function getD4Static() {
  if (CACHED_D4_STATIC !== null) return CACHED_D4_STATIC
  const { gam, gam5Diag } = buildEuclideanGammas()
  const roots = buildD4Roots()
  const rootMap = new Map<string, number>()
  const gamDotERe = new Float64Array(24 * 16)
  const gamDotEIm = new Float64Array(24 * 16)
  for (let ri = 0; ri < 24; ri++) {
    const e = roots[ri]!
    rootMap.set(`${e[0]},${e[1]},${e[2]},${e[3]}`, ri)
    const off = ri * 16
    for (let mu = 0; mu < 4; mu++) {
      if (e[mu] !== 0) {
        const sc = e[mu]!
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const gmc = gam[mu]![r]![c]!
            gamDotERe[off + r * 4 + c] = gamDotERe[off + r * 4 + c]! + gmc.re * sc
            gamDotEIm[off + r * 4 + c] = gamDotEIm[off + r * 4 + c]! + gmc.im * sc
          }
        }
      }
    }
  }
  CACHED_D4_STATIC = { gam, gam5Diag, roots, gamDotERe, gamDotEIm, rootMap }
  return CACHED_D4_STATIC
}

function setMat4IdFlat(re: Float64Array, im: Float64Array, off: number): void {
  for (let i = 0; i < 16; i++) {
    re[off + i] = 0
    im[off + i] = 0
  }
  re[off] = 1
  re[off + 5] = 1
  re[off + 10] = 1
  re[off + 15] = 1
}

function mat4UnitErrFlat(re: Float64Array, im: Float64Array, off: number): number {
  let s = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < 4; k++) {
        // (om^dag)_{ik} = conj(om_{ki})
        const ar = re[off + k * 4 + i]!
        const ai = -im[off + k * 4 + i]!
        const br = re[off + k * 4 + j]!
        const bi = im[off + k * 4 + j]!
        sr += ar * br - ai * bi
        si += ar * bi + ai * br
      }
      const dr = sr - (i === j ? 1 : 0)
      s += dr * dr + si * si
    }
  }
  return Math.sqrt(s)
}

function mat4TripleDiffIdFlat(
  re: Float64Array,
  im: Float64Array,
  off1: number,
  off2: number,
  off3: number,
): number {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < 4; k++) {
        const ar = re[off1 + i * 4 + k]!
        const ai = im[off1 + i * 4 + k]!
        const br = re[off2 + k * 4 + j]!
        const bi = im[off2 + k * 4 + j]!
        sr += ar * br - ai * bi
        si += ar * bi + ai * br
      }
      MAT4_TMP_RE[i * 4 + j] = sr
      MAT4_TMP_IM[i * 4 + j] = si
    }
  }
  let s = 0
  for (let i = 0; i < 4; i++) {
    const i4 = i * 4
    for (let j = 0; j < 4; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < 4; k++) {
        const tr = MAT4_TMP_RE[i4 + k]!
        const ti = MAT4_TMP_IM[i4 + k]!
        const cr = re[off3 + k * 4 + j]!
        const ci = im[off3 + k * 4 + j]!
        sr += tr * cr - ti * ci
        si += tr * ci + ti * cr
      }
      const dr = sr - (i === j ? 1 : 0)
      s += dr * dr + si * si
    }
  }
  return Math.sqrt(s)
}

function mat4SandwichFlat(
  hRe: Float64Array,
  hIm: Float64Array,
  hOff: number,
  gRe: Float64Array,
  gIm: Float64Array,
  gOff: number,
  outRe: Float64Array,
  outIm: Float64Array,
  outOff: number,
): void {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < 4; k++) {
        const ar = hRe[hOff + i * 4 + k]!
        const ai = hIm[hOff + i * 4 + k]!
        const br = gRe[gOff + k * 4 + j]!
        const bi = gIm[gOff + k * 4 + j]!
        sr += ar * br - ai * bi
        si += ar * bi + ai * br
      }
      MAT4_TMP_RE[i * 4 + j] = sr
      MAT4_TMP_IM[i * 4 + j] = si
    }
  }
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < 4; k++) {
        const tr = MAT4_TMP_RE[i * 4 + k]!
        const ti = MAT4_TMP_IM[i * 4 + k]!
        const cr = hRe[hOff + k * 4 + j]!
        const ci = hIm[hOff + k * 4 + j]!
        sr += tr * cr - ti * ci
        si += tr * ci + ti * cr
      }
      outRe[outOff + i * 4 + j] = sr
      outIm[outOff + i * 4 + j] = si
    }
  }
}

function evalCurvedD4OverlapSingle(
  l: number,
  eps: number,
  m0: number,
  tHk: number,
  checkFullEquiv: boolean,
  spinScale: number,
  gwSgnScale: number,
  computeDiagnostics: boolean,
): {
  readonly intSqrtGR: number
  readonly maxUnitErr: number
  readonly maxPlaqNorm: number
  readonly maxHermErr: number
  readonly blockEquivErr: number
  readonly maxGwErr: number
  readonly minHwEig: number
  readonly hkTrace: number
} {
  const { gam, gam5Diag, roots, gamDotERe, gamDotEIm, rootMap } = getD4Static()
  const kWave = (2 * PI) / l
  const sigmaAt = (x0: number, x1: number): number => eps * (Math.cos(kWave * x0) + Math.cos(kWave * x1))
  const dsigmaAt = (x0: number, x1: number): readonly [number, number, number, number] => [
    -eps * kWave * Math.sin(kWave * x0),
    -eps * kWave * Math.sin(kWave * x1),
    0,
    0,
  ]
  const lapSigmaAt = (x0: number, x1: number): number =>
    -eps * kWave * kWave * (Math.cos(kWave * x0) + Math.cos(kWave * x1))

  const sites: Array<readonly [number, number, number, number]> = []
  let intSqrtGR = 0
  if (computeDiagnostics) {
    for (let x0 = 0; x0 < l; x0++) {
      for (let x1 = 0; x1 < l; x1++) {
        for (let x2 = 0; x2 < l; x2++) {
          for (let x3 = 0; x3 < l; x3++) {
            if (((x0 + x1 + x2 + x3) & 1) === 0) {
              sites.push([x0, x1, x2, x3])
              const s = sigmaAt(x0, x1)
              const ds = dsigmaAt(x0, x1)
              const ls = lapSigmaAt(x0, x1)
              const rScalar = -6 * Math.exp(-2 * s) * (ls + ds[0] * ds[0] + ds[1] * ds[1])
              intSqrtGR += 2 * Math.exp(4 * s) * rScalar
            }
          }
        }
      }
    }
  }

  const dimBlk = l * l * 4
  const halfDim = dimBlk >> 1
  const ows = getOverlapWorkspace(dimBlk, gam5Diag)
  const { hwRe, hwIm, sgnRe, sgnIm, dovRe, dovIm, ddNegRe, ddNegIm, ddPosRe, ddPosIm, negIdx, posIdx, omRe, omIm, omHRe, omHIm, dirRe, dirIm, weights } = ows

  let maxUnitErr = 0
  const isZeroSpin = spinScale === 0 || Math.abs(eps) < 1e-15
  for (let x0 = 0; x0 < l; x0++) {
    for (let x1 = 0; x1 < l; x1++) {
      const sX = sigmaAt(x0, x1)
      const bIdx = x0 * l + x1
      for (let ri = 0; ri < 24; ri++) {
        const e = roots[ri]!
        const y0 = remEuclid(x0 + e[0], l)
        const y1 = remEuclid(x1 + e[1], l)
        const sY = sigmaAt(y0, y1)
        const flatIdx = bIdx * 24 + ri
        const off = flatIdx * 16
        weights[flatIdx] = Math.exp(-0.5 * (sX + sY))
        if (isZeroSpin) {
          setMat4IdFlat(omRe, omIm, off)
          setMat4IdFlat(omHRe, omHIm, off)
          const gOff = ri * 16
          for (let i = 0; i < 16; i++) {
            dirRe[off + i] = gamDotERe[gOff + i]!
            dirIm[off + i] = gamDotEIm[gOff + i]!
          }
        } else {
          const dsMid = dsigmaAt(x0 + 0.5 * e[0], x1 + 0.5 * e[1])
          spin4ExpFromBivectorInto(gam, e, dsMid, 1 * spinScale, omRe, omIm, off)
          spin4ExpFromBivectorInto(gam, e, dsMid, 0.5 * spinScale, omHRe, omHIm, off)
          if (computeDiagnostics) {
            const uErr = mat4UnitErrFlat(omRe, omIm, off)
            if (uErr > maxUnitErr) maxUnitErr = uErr
          }
          mat4SandwichFlat(omHRe, omHIm, off, gamDotERe, gamDotEIm, ri * 16, dirRe, dirIm, off)
        }
      }
    }
  }

  let maxPlaqNorm = 0
  if (computeDiagnostics && !isZeroSpin) {
    for (let x0 = 0; x0 < l; x0++) {
      for (let x1 = 0; x1 < l; x1++) {
        for (let r1i = 0; r1i < 24; r1i++) {
          const e1 = roots[r1i]!
          const y0 = remEuclid(x0 + e1[0], l)
          const y1 = remEuclid(x1 + e1[1], l)
          for (let r2i = 0; r2i < 24; r2i++) {
            const e2 = roots[r2i]!
            const r3i = rootMap.get(`${-(e1[0] + e2[0])},${-(e1[1] + e2[1])},${-(e1[2] + e2[2])},${-(e1[3] + e2[3])}`)
            if (r3i !== undefined) {
              const z0 = remEuclid(y0 + e2[0], l)
              const z1 = remEuclid(y1 + e2[1], l)
              const diff = mat4TripleDiffIdFlat(
                omRe,
                omIm,
                ((x0 * l + x1) * 24 + r1i) * 16,
                ((y0 * l + y1) * 24 + r2i) * 16,
                ((z0 * l + z1) * 24 + r3i) * 16,
              )
              if (diff > maxPlaqNorm) maxPlaqNorm = diff
            }
          }
        }
      }
    }
  }

  let maxHermErr = 0
  let maxGwErr = 0
  let minHwEig = Infinity
  let hkTrace = 0
  const blkReList: Float64Array[] = []
  const blkImList: Float64Array[] = []
  const diagShift = 1 + gwSgnScale * gwSgnScale

  for (let n2 = 0; n2 < l; n2++) {
    for (let n3 = 0; n3 < l >> 1; n3++) {
      const k2 = (2 * PI * n2) / l
      const k3 = (2 * PI * n3) / l
      hwRe.fill(0)
      hwIm.fill(0)

      for (let x0 = 0; x0 < l; x0++) {
        for (let x1 = 0; x1 < l; x1++) {
          const bx = x0 * l + x1
          let diagW = 0
          for (let ri = 0; ri < 24; ri++) {
            const w = weights[bx * 24 + ri]!
            diagW += w * w
          }
          const diagVal = diagW / 12 - m0
          for (let s = 0; s < 4; s++) {
            const idx = bx * 4 + s
            hwRe[idx * dimBlk + idx] = hwRe[idx * dimBlk + idx]! + gam5Diag[s]! * diagVal
          }
          for (let ri = 0; ri < 24; ri++) {
            const e = roots[ri]!
            const y0 = remEuclid(x0 + e[0], l)
            const y1 = remEuclid(x1 + e[1], l)
            const by = y0 * l + y1
            const flatIdx = bx * 24 + ri
            const off = flatIdx * 16
            const w = weights[flatIdx]!
            const w24 = w / 24
            const w2_12 = (w * w) / 12
            const ang = k2 * e[2] + k3 * e[3]
            const phRe = Math.cos(ang)
            const phIm = Math.sin(ang)
            for (let r = 0; r < 4; r++) {
              const row = bx * 4 + r
              const g5 = gam5Diag[r]!
              const rOff = off + r * 4
              for (let c = 0; c < 4; c++) {
                const col = by * 4 + c
                const br = dirRe[rOff + c]! * w24 - omRe[rOff + c]! * w2_12
                const bi = dirIm[rOff + c]! * w24 - omIm[rOff + c]! * w2_12
                hwRe[row * dimBlk + col] = hwRe[row * dimBlk + col]! + g5 * (br * phRe - bi * phIm)
                hwIm[row * dimBlk + col] = hwIm[row * dimBlk + col]! + g5 * (br * phIm + bi * phRe)
              }
            }
          }
        }
      }

      if (computeDiagnostics) {
        let hErr2 = 0
        for (let r = 0; r < dimBlk; r++) {
          for (let c = 0; c < dimBlk; c++) {
            const dr = hwRe[r * dimBlk + c]! - hwRe[c * dimBlk + r]!
            const di = hwIm[r * dimBlk + c]! + hwIm[c * dimBlk + r]!
            hErr2 += dr * dr + di * di
          }
        }
        maxHermErr = Math.max(maxHermErr, Math.sqrt(hErr2))
      }
      if (checkFullEquiv) {
        blkReList.push(new Float64Array(hwRe))
        blkImList.push(new Float64Array(hwIm))
      }

      const { eigenvalues: eigs, vecRe, vecIm } = hermitianEigen(dimBlk, hwRe, hwIm)
      for (let m = 0; m < dimBlk; m++) {
        const av = Math.abs(eigs[m]!)
        if (av < minHwEig) minHwEig = av
      }

      sgnRe.fill(0)
      sgnIm.fill(0)
      for (let m = 0; m < dimBlk; m++) {
        const sEv = (eigs[m]! >= 0 ? 1 : -1) * gwSgnScale
        const base = m * dimBlk
        for (let r = 0; r < dimBlk; r++) {
          const vr = vecRe[base + r]! * sEv
          const vi = vecIm[base + r]! * sEv
          for (let c = 0; c < dimBlk; c++) {
            const wr = vecRe[base + c]!
            const wi = vecIm[base + c]!
            sgnRe[r * dimBlk + c] = sgnRe[r * dimBlk + c]! + vr * wr + vi * wi
            sgnIm[r * dimBlk + c] = sgnIm[r * dimBlk + c]! + vi * wr - vr * wi
          }
        }
      }

      if (computeDiagnostics) {
        for (let r = 0; r < dimBlk; r++) {
          const g5 = gam5Diag[r & 3]!
          for (let c = 0; c < dimBlk; c++) {
            dovRe[r * dimBlk + c] = (r === c ? 1 : 0) + g5 * sgnRe[r * dimBlk + c]!
            dovIm[r * dimBlk + c] = g5 * sgnIm[r * dimBlk + c]!
          }
        }
        let gwErr2 = 0
        for (let r = 0; r < dimBlk; r++) {
          const g5R = gam5Diag[r & 3]!
          for (let c = 0; c < dimBlk; c++) {
            const g5C = gam5Diag[c & 3]!
            const lhsRe = dovRe[r * dimBlk + c]! * (g5C + g5R)
            const lhsIm = dovIm[r * dimBlk + c]! * (g5C + g5R)
            let rhsRe = 0
            let rhsIm = 0
            for (let k = 0; k < dimBlk; k++) {
              const g5K = gam5Diag[k & 3]!
              const aR = dovRe[r * dimBlk + k]!
              const aI = dovIm[r * dimBlk + k]!
              const bR = dovRe[k * dimBlk + c]!
              const bI = dovIm[k * dimBlk + c]!
              rhsRe += g5K * (aR * bR - aI * bI)
              rhsIm += g5K * (aR * bI + aI * bR)
            }
            const dr = lhsRe - rhsRe
            const di = lhsIm - rhsIm
            gwErr2 += dr * dr + di * di
          }
        }
        maxGwErr = Math.max(maxGwErr, Math.sqrt(gwErr2))
      }

      for (let a = 0; a < halfDim; a++) {
        const ra = negIdx[a]!
        const pa = posIdx[a]!
        for (let b = 0; b < halfDim; b++) {
          const rb = negIdx[b]!
          const pb = posIdx[b]!
          const dAb = a === b ? diagShift : 0
          ddNegRe[a * halfDim + b] = dAb - 2 * sgnRe[ra * dimBlk + rb]!
          ddNegIm[a * halfDim + b] = -2 * sgnIm[ra * dimBlk + rb]!
          ddPosRe[a * halfDim + b] = dAb + 2 * sgnRe[pa * dimBlk + pb]!
          ddPosIm[a * halfDim + b] = 2 * sgnIm[pa * dimBlk + pb]!
        }
      }
      const { eigenvalues: negEigs } = hermitianEigen(halfDim, ddNegRe, ddNegIm)
      for (let m = 0; m < halfDim; m++) {
        hkTrace += Math.exp(-tHk * Math.max(0, negEigs[m]!))
      }
      const { eigenvalues: posEigs } = hermitianEigen(halfDim, ddPosRe, ddPosIm)
      for (let m = 0; m < halfDim; m++) {
        hkTrace += Math.exp(-tHk * Math.max(0, posEigs[m]!))
      }
    }
  }

  let blockEquivErr = 0
  if (checkFullEquiv) {
    const n2T = 1
    const n3T = 1
    const k2 = (2 * PI * n2T) / l
    const k3 = (2 * PI * n3T) / l
    const blkIdx = n2T * (l >> 1) + n3T
    const siteIdx = new Map<string, number>()
    for (let si = 0; si < sites.length; si++) {
      const s = sites[si]!
      siteIdx.set(`${s[0]},${s[1]},${s[2]},${s[3]}`, si)
    }
    const phiRe = new Float64Array(dimBlk)
    const phiIm = new Float64Array(dimBlk)
    for (let i = 0; i < dimBlk; i++) {
      phiRe[i] = Math.cos(i * 0.73 + 0.19)
      phiIm[i] = Math.sin(i * 1.17 - 0.31)
    }
    const psiRe = new Float64Array(sites.length * 4)
    const psiIm = new Float64Array(sites.length * 4)
    for (let si = 0; si < sites.length; si++) {
      const [x0, x1, x2, x3] = sites[si]!
      const ph = cCis(k2 * x2 + k3 * x3)
      const bx = x0 * l + x1
      for (let s = 0; s < 4; s++) {
        const v = cMul(cNew(phiRe[bx * 4 + s]!, phiIm[bx * 4 + s]!), ph)
        psiRe[si * 4 + s] = v.re
        psiIm[si * 4 + s] = v.im
      }
    }
    const bMatRe = blkReList[blkIdx]!
    const bMatIm = blkImList[blkIdx]!
    let err2 = 0
    for (let si = 0; si < sites.length; si++) {
      const [x0, x1, x2, x3] = sites[si]!
      const bx = x0 * l + x1
      const ph = cCis(k2 * x2 + k3 * x3)
      let diagW = 0
      for (let ri = 0; ri < 24; ri++) {
        const w = weights[bx * 24 + ri]!
        diagW += w * w
      }
      const diagVal = diagW / 12 - m0
      for (let r = 0; r < 4; r++) {
        const g5 = gam5Diag[r]!
        let outFull = cScale(cNew(psiRe[si * 4 + r]!, psiIm[si * 4 + r]!), g5 * diagVal)
        for (let ri = 0; ri < 24; ri++) {
          const e = roots[ri]!
          const yi = siteIdx.get(
            `${remEuclid(x0 + e[0], l)},${remEuclid(x1 + e[1], l)},${remEuclid(x2 + e[2], l)},${remEuclid(x3 + e[3], l)}`,
          )!
          const flatIdx = bx * 24 + ri
          const off = flatIdx * 16 + r * 4
          const w = weights[flatIdx]!
          const w24 = w / 24
          const w2_12 = (w * w) / 12
          for (let c = 0; c < 4; c++) {
            const hop = cScale(
              cNew(dirRe[off + c]! * w24 - omRe[off + c]! * w2_12, dirIm[off + c]! * w24 - omIm[off + c]! * w2_12),
              g5,
            )
            const pv = cNew(psiRe[yi * 4 + c]!, psiIm[yi * 4 + c]!)
            outFull = cAdd(outFull, cMul(hop, pv))
          }
        }
        const row = bx * 4 + r
        let outBlk = C_ZERO
        for (let col = 0; col < dimBlk; col++) {
          const m = cNew(bMatRe[row * dimBlk + col]!, bMatIm[row * dimBlk + col]!)
          const v = cNew(phiRe[col]!, phiIm[col]!)
          outBlk = cAdd(outBlk, cMul(m, v))
        }
        outBlk = cMul(outBlk, ph)
        err2 += cNormSq(cSub(outFull, outBlk))
      }
    }
    blockEquivErr = Math.sqrt(err2)
  }

  return {
    intSqrtGR,
    maxUnitErr,
    maxPlaqNorm,
    maxHermErr,
    blockEquivErr,
    maxGwErr,
    minHwEig,
    hkTrace,
  }
}

export function evalCurvedD4OverlapForEps(
  l: number,
  eps: number,
  m0: number,
  tHk: number,
  checkFullEquiv: boolean,
  opts: { readonly spinScale?: number; readonly gwSgnScale?: number } = {},
): CurvedD4EpsRow {
  const spinScale = opts.spinScale ?? 1
  const gwSgnScale = opts.gwSgnScale ?? 1
  const main = evalCurvedD4OverlapSingle(l, eps, m0, tHk, checkFullEquiv, spinScale, gwSgnScale, true)
  const hkTraceNoSpin =
    Math.abs(eps) < 1e-15 || spinScale === 0
      ? main.hkTrace
      : evalCurvedD4OverlapSingle(l, eps, m0, tHk, false, 0, gwSgnScale, false).hkTrace

  return {
    eps,
    intSqrtGR: main.intSqrtGR,
    maxLinkUnitarityErr: main.maxUnitErr,
    maxPlaquetteHolonomyNorm: main.maxPlaqNorm,
    maxHwHermiticityErr: main.maxHermErr,
    blockEquivErr: main.blockEquivErr,
    maxGwErr: main.maxGwErr,
    minHwAbsEig: main.minHwEig,
    hkTrace: main.hkTrace,
    hkTraceNoSpin,
    deltaHkTrace: 0,
    deltaSpinHkTrace: main.hkTrace - hkTraceNoSpin,
  }
}

function olsFit(xs: readonly number[], ys: readonly number[]): { readonly slope: number; readonly intercept: number; readonly r2: number } {
  const n = xs.length
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (let i = 0; i < n; i++) {
    const x = xs[i]!
    const y = ys[i]!
    sx += x
    sy += y
    sxx += x * x
    sxy += x * y
    syy += y * y
  }
  const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx)
  const intercept = (sy - slope * sx) / n
  const num = n * sxy - sx * sy
  const den = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy))
  const r2 = den > 1e-30 ? (num / den) * (num / den) : 0
  return { slope, intercept, r2 }
}

export function runCurvedD4OverlapSuite(
  epsList: readonly number[],
  opts: { readonly spinScale?: number; readonly gwSgnScale?: number } = {},
): CurvedD4OverlapReport {
  const l = 4
  const m0 = 1.0
  const tHk = 0.65
  const rawRows: CurvedD4EpsRow[] = []
  for (let idx = 0; idx < epsList.length; idx++) {
    rawRows.push(evalCurvedD4OverlapForEps(l, epsList[idx]!, m0, tHk, idx === epsList.length - 1, opts))
  }
  const flatHk = rawRows[0]!.hkTrace
  const rows: CurvedD4EpsRow[] = rawRows.map((r) => ({
    ...r,
    deltaHkTrace: r.hkTrace - flatHk,
  }))

  const xs = rows.map((r) => r.intSqrtGR)
  const totFit = olsFit(xs, rows.map((r) => r.deltaHkTrace))
  const spinFit = olsFit(xs, rows.map((r) => r.deltaSpinHkTrace))

  return {
    l,
    nSites: (l * l * l * l) / 2,
    hilbertDim: 2 * l * l * l * l,
    m0,
    tHk,
    rows,
    slopeDeltaHkVsIntR: totFit.slope,
    interceptAtZero: totFit.intercept,
    r2Linearity: totFit.r2,
    spinSlope: spinFit.slope,
    spinIntercept: spinFit.intercept,
    spinR2: spinFit.r2,
  }
}

// =================================================================================================
// FULL SUITE ENTRYPOINT
// =================================================================================================

export interface K5VertexRow {
  readonly jSpin: number
  readonly deltaL: number
  readonly ampRe: number
  readonly ampAbs: number
}

export interface Part1LiveSl2cEprlReport {
  readonly gamma: number
  readonly max3jOrthErr: number
  readonly bePentagonErr: number
  readonly boostR0Err: number
  readonly boostGammaConjErr: number
  readonly boostGroupLawErr: number
  readonly faceKernelBoostErr: number
  readonly b4GammaConjErr: number
  readonly b4RmaxConvErr: number
  readonly exactRapidityErr: number
  readonly k5VertexRows: readonly K5VertexRow[]
  readonly bdfghLorentzian: BdfghSectorReport
  readonly bdfghVectorGeometry: BdfghSectorReport
  readonly bdfghNonClosure: BdfghSectorReport
}

export interface Part2WaveZoneBssnSuite {
  readonly d4Plus: WaveZoneBssnReport
  readonly d4Cross: WaveZoneBssnReport
  readonly z3Plus: WaveZoneBssnReport
  readonly z3Cross: WaveZoneBssnReport
  readonly d4SphericalControl: WaveZoneBssnReport
  readonly d4WaveAnisotropy: number
  readonly z3WaveAnisotropy: number
}

export interface LiveSl2cEprlWaveZoneBssnAndCurvedD4Suite {
  readonly mode: RunMode
  readonly elapsedMs: number
  readonly part1LiveSl2cEprl: Part1LiveSl2cEprlReport
  readonly part2WaveZoneBssn: Part2WaveZoneBssnSuite
  readonly part3CurvedD4Overlap: CurvedD4OverlapReport
}

export function runFullLiveSl2cEprlWaveBssnOverlapSuite(
  mode: RunMode = 'full',
): LiveSl2cEprlWaveZoneBssnAndCurvedD4Suite {
  const t0 = performance.now()
  const isSmoke = mode === 'smoke'

  // Part 1
  const racah = new RacahTables(160, 28, 12)
  let max3jOrthErr = 0
  for (const dj3 of [0, 2, 4]) {
    for (const dj3p of [0, 2, 4]) {
      let s = 0
      for (const dm1 of [-2, 0, 2]) {
        s += (dj3 + 1) * racah.wigner3j(2, 2, dj3, dm1, -dm1, 0) * racah.wigner3j(2, 2, dj3p, dm1, -dm1, 0)
      }
      max3jOrthErr = Math.max(max3jOrthErr, Math.abs(s - (dj3 === dj3p ? 1 : 0)))
    }
  }
  const sTot = 9
  let beLhs = 0
  for (const dx of [0, 2, 4]) {
    const sgn = ((sTot + (dx >> 1)) & 1) === 0 ? 1 : -1
    beLhs +=
      sgn *
      (dx + 1) *
      racah.wigner6j(2, 2, dx, 2, 2, 2) *
      racah.wigner6j(2, 2, dx, 2, 2, 2) *
      racah.wigner6j(2, 2, dx, 2, 2, 2)
  }
  const beRhs = racah.wigner6j(2, 2, 2, 2, 2, 2) * racah.wigner6j(2, 2, 2, 2, 2, 2)
  const bePentagonErr = Math.abs(beLhs - beRhs)

  const gammaEprl = 0.274
  let boostR0Err = 0
  for (const dl of [2, 4, 6]) {
    for (const dj of [2, 4]) {
      const val = racah.sl2cBoostD(gammaEprl, 2, dl, dj, 2, 0)
      const target = dl === dj ? C_ONE : C_ZERO
      boostR0Err = Math.max(boostR0Err, cAbs(cSub(val, target)))
    }
  }
  const dPosG = racah.sl2cBoostD(gammaEprl, 2, 4, 2, 0, 0.75)
  const dNegG = racah.sl2cBoostD(-gammaEprl, 2, 4, 2, 0, 0.75)
  const boostGammaConjErr = cAbs(cSub(dNegG, cConj(dPosG)))

  let compSum = C_ZERO
  for (let dq = 2; dq <= 34; dq += 2) {
    compSum = cAdd(compSum, cMul(racah.sl2cBoostD(gammaEprl, 2, 4, dq, 2, 0.25), racah.sl2cBoostD(gammaEprl, 2, dq, 2, 2, 0.35)))
  }
  const boostGroupLawErr = cAbs(cSub(compSum, racah.sl2cBoostD(gammaEprl, 2, 4, 2, 2, 0.60)))

  const glCp1 = gaussLegendre(24)
  const xiZ = spinorFromDir([0, 0, 1])
  const aRTest = mat2FromSl2cAlg([0, 0, 0], [0, 0, 0.65])
  const kCp1 = sl2cFaceKernelCp1(MAT2_ID, aRTest, xiZ, xiZ, 1.0, gammaEprl, glCp1.x, glCp1.w, 16)
  const dJjj = cConj(racah.sl2cBoostD(gammaEprl, 2, 2, 2, 2, -0.65))
  const faceKernelBoostErr = cAbs(cSub(kCp1, dJjj))

  const b4R7 = racah.boosterB4([2, 2, 2, 2], [2, 2, 2, 2], 0, 0, gammaEprl, 7.0)
  const b4R9 = racah.boosterB4([2, 2, 2, 2], [2, 2, 2, 2], 0, 0, gammaEprl, 9.0)
  const b4Neg = racah.boosterB4([2, 2, 2, 2], [2, 2, 2, 2], 0, 0, -gammaEprl, 7.0)
  const b4GammaConjErr = cAbs(cSub(b4Neg, cConj(b4R7)))
  const b4RmaxConvErr = cAbs(cSub(b4R7, b4R9))

  const k5Cases: readonly (readonly [number, number, number])[] = isSmoke
    ? [[1, 0, 0], [1, 0, 1], [2, 0, 0], [2, 0, 1]]
    : [[1, 0, 0], [1, 0, 1], [2, 0, 0], [2, 0, 1], [3, 0, 0], [3, 0, 1], [4, 0, 0]]
  const k5VertexRows: K5VertexRow[] = k5Cases.map(([dj, di, dl]) => {
    const av = racah.eprlK5VertexAmp(dj, di, gammaEprl, dl, 7.0)
    return { jSpin: 0.5 * dj, deltaL: dl, ampRe: av.re, ampAbs: cAbs(av) }
  })

  const lambdas = isSmoke ? [130, 145, 160, 175] : [130, 145, 160, 175, 190]
  const gammaBdfgh = 0.8
  const nGlCp1 = isSmoke ? 14 : 16
  const nPhiCp1 = isSmoke ? 10 : 12
  const nGlR = isSmoke ? 20 : 24
  const glBdfgh = gaussLegendre(nGlCp1)
  const glBdfghR = gaussLegendre(nGlR)
  const bLor = buildLorentzianSimplexBoundary('lorentzian_nondegenerate', 0.32, 0)
  const bVec = buildLorentzianSimplexBoundary('degenerate_vector_geometry', 0, 0)
  const bNc = buildLorentzianSimplexBoundary('non_closure_impossible', 0.32, 0.75)

  const repLor = evalBdfghSector(bLor, gammaBdfgh, lambdas, glBdfgh.x, glBdfgh.w, nPhiCp1, glBdfghR.x, glBdfghR.w)
  const repVec = evalBdfghSector(bVec, gammaBdfgh, lambdas, glBdfgh.x, glBdfgh.w, nPhiCp1, glBdfghR.x, glBdfghR.w)
  const repNc = evalBdfghSector(bNc, gammaBdfgh, lambdas, glBdfgh.x, glBdfgh.w, nPhiCp1, glBdfghR.x, glBdfghR.w)
  const exactRapidityErr = Math.abs(repLor.saddleRapidity - bLor.exactBoostRapidity)

  // Part 2
  const rBox = 5.2
  const rSrc = 1.6
  const r1Ext = 3.2
  const r2Ext = 4.4
  const tEnd = 4.5
  const mScalar = 2.6
  const lBssn = 20
  const nSteps = isSmoke ? 16 : 18

  const d4Plus = runWaveZoneBssn(lBssn, 'D4_Symanzik', 'plus_Y22', rBox, rSrc, r1Ext, r2Ext, tEnd, nSteps, mScalar)
  const d4Cross = runWaveZoneBssn(lBssn, 'D4_Symanzik', 'cross_Y22', rBox, rSrc, r1Ext, r2Ext, tEnd, nSteps, mScalar)
  const z3Plus = runWaveZoneBssn(lBssn, 'Z3_2ndOrder', 'plus_Y22', rBox, rSrc, r1Ext, r2Ext, tEnd, nSteps, mScalar)
  const z3Cross = runWaveZoneBssn(lBssn, 'Z3_2ndOrder', 'cross_Y22', rBox, rSrc, r1Ext, r2Ext, tEnd, nSteps, mScalar)
  const d4Sph = runWaveZoneBssn(16, 'D4_Symanzik', 'spherical_l0', rBox, rSrc, r1Ext, r2Ext, tEnd, 14, mScalar)
  const d4WaveAnisotropy = Math.abs(d4Plus.r2Psi4Peak - d4Cross.r2Psi4Peak) / Math.max(d4Plus.r2Psi4Peak, 1e-30)
  const z3WaveAnisotropy = Math.abs(z3Plus.r2Psi4Peak - z3Cross.r2Psi4Peak) / Math.max(z3Plus.r2Psi4Peak, 1e-30)

  // Part 3
  const epsList = isSmoke ? [0.0, 0.03, 0.06, 0.09] : [0.0, 0.02, 0.04, 0.06, 0.08, 0.10]
  const p3 = runCurvedD4OverlapSuite(epsList)

  return {
    mode,
    elapsedMs: performance.now() - t0,
    part1LiveSl2cEprl: {
      gamma: gammaEprl,
      max3jOrthErr,
      bePentagonErr,
      boostR0Err,
      boostGammaConjErr,
      boostGroupLawErr,
      faceKernelBoostErr,
      b4GammaConjErr,
      b4RmaxConvErr,
      exactRapidityErr,
      k5VertexRows,
      bdfghLorentzian: repLor,
      bdfghVectorGeometry: repVec,
      bdfghNonClosure: repNc,
    },
    part2WaveZoneBssn: {
      d4Plus,
      d4Cross,
      z3Plus,
      z3Cross,
      d4SphericalControl: d4Sph,
      d4WaveAnisotropy,
      z3WaveAnisotropy,
    },
    part3CurvedD4Overlap: p3,
  }
}
