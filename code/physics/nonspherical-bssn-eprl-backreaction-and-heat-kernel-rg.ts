// =================================================================================================
// LIVE NONSPHERICAL 3+1D QUADRUPOLE BSSN BACKREACTION, MATTER-COUPLED 4-SIMPLEX ASYMPTOTIC
// EPRL-REGGE STATIONARY-PHASE EINSTEIN EQUATIONS, AND CURVED SPECTRAL OVERLAP a_1 + a_2 RG FLOW
// =================================================================================================
//
// Strictly deterministic (zero PRNGs, zero randomness), zero external dependencies,
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).
//
// Epistemic Scope:
//   - Tier A (exact algebraic & calculus identities proved in Lean 4):
//       * 3D symmetric traceless projection, scalar-stress traceless identity, spherical l = 0
//         Birkhoff full electric+magnetic Psi_4 annihilation, 45-degree quadrupole duality, and
//         D_4 vs Z^3 O(h^2) rotational isotropy separation.
//       * Schlafli stationary-phase reduction, coupled discrete Einstein-Regge equivalence with
//         physical 4D GR sign S_Regge - 8 pi G S_{matter,E} (sum_h A_h' eps_h = +8 pi G S_{matter,E}'),
//         G = 0 flatness, positive-Lambda de Sitter sign (eps > 0 when A_h' > 0 and S_{matter,E}' > 0),
//         and 4 pi G / anti-gravity +8 pi G coupling-violation rejection.
//       * Coherent-state Gaussian stationary-phase saddle dominance and s = +/-1 asymptotic
//         EPRL-Regge orientation-sector separation.
//       * Exact 3x3 curvature-invariant inversion on (S^4, S^2 x S^2, S^2 x T^2) for (c_R, c_W, c_E),
//         exact continuum Dirac/scalar a_2 anchors, and curved-mode 2x2 isotropic spectral overlap bounds.
//       * Exact 1-loop Weyl asymptotic freedom, exact Sakharov-Einstein Newton running
//         d(1/G)/dt = ((B_grav - N_eff)/(6 pi)) mu^2 (integrated 1/(12 pi)), and Starobinsky R^2
//         IR-growth monotonicity.
//   - Tier B (explicit finite-grid 3+1D BSSN with full electric E_{ij} + magnetic B_{ij} near-zone
//     Psi_4 extraction, 8-simplex star O_8 asymptotic EPRL-Regge quadrature with exact P1 FEM
//     kinetic weights -V_4 Q_{ij}, and isotropic continuum-Laplacian spectral overlap heat-kernel
//     & 1-loop RG evaluations):
//       * Verified deterministically with < 1e-9 TypeScript-to-Rust cross-language parity.
//   - Tier C (explicit open boundaries):
//       * Asymptotic null infinity scri^+ gravitational radiation (Part 1 extracts near-zone Psi_4
//         inside scalar support), live SL(2, C) EPRL vertex group integration, SU(2) coherent
//         intertwiners, Barbero-Immirzi gamma dependence, vector-geometry sectors, curved D_4
//         lattice discretizations beyond the isotropic continuum-Laplacian spectral kernel, and
//         full non-perturbative background-independent 4D quantum gravity remain explicitly open.
// =================================================================================================

export type RunMode = 'smoke' | 'full'
export type StencilMode = 'D4_Symanzik' | 'Z3_2ndOrder'
export type QuadrupoleMode = 'plus_Y22' | 'cross_Y22' | 'spherical_l0'

const PI = Math.PI

// =================================================================================================
// PART 1: LIVE NONSPHERICAL 3+1D (l = 2, m = 2 QUADRUPOLE) BSSN + COUPLED SCALAR BACKREACTION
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
  const coords = new Float64Array(l)
  const p1 = new Int32Array(l)
  const m1 = new Int32Array(l)
  const p2 = new Int32Array(l)
  const m2 = new Int32Array(l)
  for (let i = 0; i < l; i++) {
    coords[i] = (i + 0.5 - 0.5 * l) * h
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

function makeBssnFlat(n3: number): BssnState {
  const st = makeBssnZeros(n3)
  st.gxx.fill(1)
  st.gyy.fill(1)
  st.gzz.fill(1)
  st.alpha.fill(1)
  return st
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

function bssnRk4CombineInPlace(
  s0: BssnState,
  k1: BssnState,
  k2: BssnState,
  k3: BssnState,
  k4: BssnState,
  dt: number,
): void {
  const n = s0.phi.length
  const c = dt / 6
  for (let p = 0; p < n; p++) {
    s0.phi[p] = s0.phi[p]! + c * (k1.phi[p]! + 2 * k2.phi[p]! + 2 * k3.phi[p]! + k4.phi[p]!)
    s0.gxx[p] = s0.gxx[p]! + c * (k1.gxx[p]! + 2 * k2.gxx[p]! + 2 * k3.gxx[p]! + k4.gxx[p]!)
    s0.gxy[p] = s0.gxy[p]! + c * (k1.gxy[p]! + 2 * k2.gxy[p]! + 2 * k3.gxy[p]! + k4.gxy[p]!)
    s0.gxz[p] = s0.gxz[p]! + c * (k1.gxz[p]! + 2 * k2.gxz[p]! + 2 * k3.gxz[p]! + k4.gxz[p]!)
    s0.gyy[p] = s0.gyy[p]! + c * (k1.gyy[p]! + 2 * k2.gyy[p]! + 2 * k3.gyy[p]! + k4.gyy[p]!)
    s0.gyz[p] = s0.gyz[p]! + c * (k1.gyz[p]! + 2 * k2.gyz[p]! + 2 * k3.gyz[p]! + k4.gyz[p]!)
    s0.gzz[p] = s0.gzz[p]! + c * (k1.gzz[p]! + 2 * k2.gzz[p]! + 2 * k3.gzz[p]! + k4.gzz[p]!)
    s0.trK[p] = s0.trK[p]! + c * (k1.trK[p]! + 2 * k2.trK[p]! + 2 * k3.trK[p]! + k4.trK[p]!)
    s0.axx[p] = s0.axx[p]! + c * (k1.axx[p]! + 2 * k2.axx[p]! + 2 * k3.axx[p]! + k4.axx[p]!)
    s0.axy[p] = s0.axy[p]! + c * (k1.axy[p]! + 2 * k2.axy[p]! + 2 * k3.axy[p]! + k4.axy[p]!)
    s0.axz[p] = s0.axz[p]! + c * (k1.axz[p]! + 2 * k2.axz[p]! + 2 * k3.axz[p]! + k4.axz[p]!)
    s0.ayy[p] = s0.ayy[p]! + c * (k1.ayy[p]! + 2 * k2.ayy[p]! + 2 * k3.ayy[p]! + k4.ayy[p]!)
    s0.ayz[p] = s0.ayz[p]! + c * (k1.ayz[p]! + 2 * k2.ayz[p]! + 2 * k3.ayz[p]! + k4.ayz[p]!)
    s0.azz[p] = s0.azz[p]! + c * (k1.azz[p]! + 2 * k2.azz[p]! + 2 * k3.azz[p]! + k4.azz[p]!)
    s0.gx[p] = s0.gx[p]! + c * (k1.gx[p]! + 2 * k2.gx[p]! + 2 * k3.gx[p]! + k4.gx[p]!)
    s0.gy[p] = s0.gy[p]! + c * (k1.gy[p]! + 2 * k2.gy[p]! + 2 * k3.gy[p]! + k4.gy[p]!)
    s0.gz[p] = s0.gz[p]! + c * (k1.gz[p]! + 2 * k2.gz[p]! + 2 * k3.gz[p]! + k4.gz[p]!)
    s0.alpha[p] = s0.alpha[p]! + c * (k1.alpha[p]! + 2 * k2.alpha[p]! + 2 * k3.alpha[p]! + k4.alpha[p]!)
    s0.sPhi[p] = s0.sPhi[p]! + c * (k1.sPhi[p]! + 2 * k2.sPhi[p]! + 2 * k3.sPhi[p]! + k4.sPhi[p]!)
    s0.sPi[p] = s0.sPi[p]! + c * (k1.sPi[p]! + 2 * k2.sPi[p]! + 2 * k3.sPi[p]! + k4.sPi[p]!)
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
    const ixx = c00 * invDet
    const ixy = c01 * invDet
    const ixz = c02 * invDet
    const iyy = c11 * invDet
    const iyz = c12 * invDet
    const izz = c22 * invDet

    const trA =
      ixx * st.axx[p]! +
      iyy * st.ayy[p]! +
      izz * st.azz[p]! +
      2 * (ixy * st.axy[p]! + ixz * st.axz[p]! + iyz * st.ayz[p]!)
    const third = trA / 3
    st.axx[p] = st.axx[p]! - third * gxx
    st.axy[p] = st.axy[p]! - third * gxy
    st.axz[p] = st.axz[p]! - third * gxz
    st.ayy[p] = st.ayy[p]! - third * gyy
    st.ayz[p] = st.ayz[p]! - third * gyz
    st.azz[p] = st.azz[p]! - third * gzz
  }
}

function d1Axis(
  f: Float64Array,
  grid: BssnGrid,
  i: number,
  j: number,
  k: number,
  axis: number,
  isD4: boolean,
): number {
  const l = grid.l
  const h = grid.h
  const p1 = grid.p1
  const m1 = grid.m1
  if (!isD4) {
    if (axis === 0) {
      return (f[(p1[i]! * l + j) * l + k]! - f[(m1[i]! * l + j) * l + k]!) / (2 * h)
    }
    if (axis === 1) {
      return (f[(i * l + p1[j]!) * l + k]! - f[(i * l + m1[j]!) * l + k]!) / (2 * h)
    }
    return (f[(i * l + j) * l + p1[k]!]! - f[(i * l + j) * l + m1[k]!]!) / (2 * h)
  }
  const p2 = grid.p2
  const m2 = grid.m2
  if (axis === 0) {
    return (
      (-f[(p2[i]! * l + j) * l + k]! +
        8 * f[(p1[i]! * l + j) * l + k]! -
        8 * f[(m1[i]! * l + j) * l + k]! +
        f[(m2[i]! * l + j) * l + k]!) /
      (12 * h)
    )
  }
  if (axis === 1) {
    return (
      (-f[(i * l + p2[j]!) * l + k]! +
        8 * f[(i * l + p1[j]!) * l + k]! -
        8 * f[(i * l + m1[j]!) * l + k]! +
        f[(i * l + m2[j]!) * l + k]!) /
      (12 * h)
    )
  }
  return (
    (-f[(i * l + j) * l + p2[k]!]! +
      8 * f[(i * l + j) * l + p1[k]!]! -
      8 * f[(i * l + j) * l + m1[k]!]! +
      f[(i * l + j) * l + m2[k]!]!) /
    (12 * h)
  )
}

function d2Pure(
  f: Float64Array,
  grid: BssnGrid,
  i: number,
  j: number,
  k: number,
  axis: number,
  isD4: boolean,
): number {
  const l = grid.l
  const h2 = grid.h * grid.h
  const f0 = f[(i * l + j) * l + k]!
  const p1 = grid.p1
  const m1 = grid.m1
  if (!isD4) {
    if (axis === 0) {
      return (f[(p1[i]! * l + j) * l + k]! - 2 * f0 + f[(m1[i]! * l + j) * l + k]!) / h2
    }
    if (axis === 1) {
      return (f[(i * l + p1[j]!) * l + k]! - 2 * f0 + f[(i * l + m1[j]!) * l + k]!) / h2
    }
    return (f[(i * l + j) * l + p1[k]!]! - 2 * f0 + f[(i * l + j) * l + m1[k]!]!) / h2
  }
  const p2 = grid.p2
  const m2 = grid.m2
  if (axis === 0) {
    return (
      (-f[(p2[i]! * l + j) * l + k]! +
        16 * f[(p1[i]! * l + j) * l + k]! -
        30 * f0 +
        16 * f[(m1[i]! * l + j) * l + k]! -
        f[(m2[i]! * l + j) * l + k]!) /
      (12 * h2)
    )
  }
  if (axis === 1) {
    return (
      (-f[(i * l + p2[j]!) * l + k]! +
        16 * f[(i * l + p1[j]!) * l + k]! -
        30 * f0 +
        16 * f[(i * l + m1[j]!) * l + k]! -
        f[(i * l + m2[j]!) * l + k]!) /
      (12 * h2)
    )
  }
  return (
    (-f[(i * l + j) * l + p2[k]!]! +
      16 * f[(i * l + j) * l + p1[k]!]! -
      30 * f0 +
      16 * f[(i * l + j) * l + m1[k]!]! -
      f[(i * l + j) * l + m2[k]!]!) /
    (12 * h2)
  )
}

function d2Mixed(
  f: Float64Array,
  grid: BssnGrid,
  i: number,
  j: number,
  k: number,
  a: number,
  b: number,
  isD4: boolean,
): number {
  const l = grid.l
  const h2 = grid.h * grid.h
  const p1 = grid.p1
  const m1 = grid.m1
  const p2 = grid.p2
  const m2 = grid.m2
  if (!isD4) {
    if ((a === 0 && b === 1) || (a === 1 && b === 0)) {
      const ip = p1[i]!
      const im = m1[i]!
      const jp = p1[j]!
      const jm = m1[j]!
      return (
        (f[(ip * l + jp) * l + k]! -
          f[(ip * l + jm) * l + k]! -
          f[(im * l + jp) * l + k]! +
          f[(im * l + jm) * l + k]!) /
        (4 * h2)
      )
    }
    if ((a === 0 && b === 2) || (a === 2 && b === 0)) {
      const ip = p1[i]!
      const im = m1[i]!
      const kp = p1[k]!
      const km = m1[k]!
      return (
        (f[(ip * l + j) * l + kp]! -
          f[(ip * l + j) * l + km]! -
          f[(im * l + j) * l + kp]! +
          f[(im * l + j) * l + km]!) /
        (4 * h2)
      )
    }
    const jp = p1[j]!
    const jm = m1[j]!
    const kp = p1[k]!
    const km = m1[k]!
    return (
      (f[(i * l + jp) * l + kp]! -
        f[(i * l + jp) * l + km]! -
        f[(i * l + jm) * l + kp]! +
        f[(i * l + jm) * l + km]!) /
      (4 * h2)
    )
  }

  const w0 = 1
  const w1 = -8
  const w2 = 8
  const w3 = -1
  let a0 = 0
  let a1 = 0
  let a2 = 0
  let a3 = 0
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  if ((a === 0 && b === 1) || (a === 1 && b === 0)) {
    a0 = m2[i]!
    a1 = m1[i]!
    a2 = p1[i]!
    a3 = p2[i]!
    b0 = m2[j]!
    b1 = m1[j]!
    b2 = p1[j]!
    b3 = p2[j]!
    const s =
      w0 *
        (w0 * f[(a0 * l + b0) * l + k]! +
          w1 * f[(a0 * l + b1) * l + k]! +
          w2 * f[(a0 * l + b2) * l + k]! +
          w3 * f[(a0 * l + b3) * l + k]!) +
      w1 *
        (w0 * f[(a1 * l + b0) * l + k]! +
          w1 * f[(a1 * l + b1) * l + k]! +
          w2 * f[(a1 * l + b2) * l + k]! +
          w3 * f[(a1 * l + b3) * l + k]!) +
      w2 *
        (w0 * f[(a2 * l + b0) * l + k]! +
          w1 * f[(a2 * l + b1) * l + k]! +
          w2 * f[(a2 * l + b2) * l + k]! +
          w3 * f[(a2 * l + b3) * l + k]!) +
      w3 *
        (w0 * f[(a3 * l + b0) * l + k]! +
          w1 * f[(a3 * l + b1) * l + k]! +
          w2 * f[(a3 * l + b2) * l + k]! +
          w3 * f[(a3 * l + b3) * l + k]!)
    return s / (144 * h2)
  }
  if ((a === 0 && b === 2) || (a === 2 && b === 0)) {
    a0 = m2[i]!
    a1 = m1[i]!
    a2 = p1[i]!
    a3 = p2[i]!
    b0 = m2[k]!
    b1 = m1[k]!
    b2 = p1[k]!
    b3 = p2[k]!
    const s =
      w0 *
        (w0 * f[(a0 * l + j) * l + b0]! +
          w1 * f[(a0 * l + j) * l + b1]! +
          w2 * f[(a0 * l + j) * l + b2]! +
          w3 * f[(a0 * l + j) * l + b3]!) +
      w1 *
        (w0 * f[(a1 * l + j) * l + b0]! +
          w1 * f[(a1 * l + j) * l + b1]! +
          w2 * f[(a1 * l + j) * l + b2]! +
          w3 * f[(a1 * l + j) * l + b3]!) +
      w2 *
        (w0 * f[(a2 * l + j) * l + b0]! +
          w1 * f[(a2 * l + j) * l + b1]! +
          w2 * f[(a2 * l + j) * l + b2]! +
          w3 * f[(a2 * l + j) * l + b3]!) +
      w3 *
        (w0 * f[(a3 * l + j) * l + b0]! +
          w1 * f[(a3 * l + j) * l + b1]! +
          w2 * f[(a3 * l + j) * l + b2]! +
          w3 * f[(a3 * l + j) * l + b3]!)
    return s / (144 * h2)
  }
  a0 = m2[j]!
  a1 = m1[j]!
  a2 = p1[j]!
  a3 = p2[j]!
  b0 = m2[k]!
  b1 = m1[k]!
  b2 = p1[k]!
  b3 = p2[k]!
  const s =
    w0 *
      (w0 * f[(i * l + a0) * l + b0]! +
        w1 * f[(i * l + a0) * l + b1]! +
        w2 * f[(i * l + a0) * l + b2]! +
        w3 * f[(i * l + a0) * l + b3]!) +
    w1 *
      (w0 * f[(i * l + a1) * l + b0]! +
        w1 * f[(i * l + a1) * l + b1]! +
        w2 * f[(i * l + a1) * l + b2]! +
        w3 * f[(i * l + a1) * l + b3]!) +
    w2 *
      (w0 * f[(i * l + a2) * l + b0]! +
        w1 * f[(i * l + a2) * l + b1]! +
        w2 * f[(i * l + a2) * l + b2]! +
        w3 * f[(i * l + a2) * l + b3]!) +
    w3 *
      (w0 * f[(i * l + a3) * l + b0]! +
        w1 * f[(i * l + a3) * l + b1]! +
        w2 * f[(i * l + a3) * l + b2]! +
        w3 * f[(i * l + a3) * l + b3]!)
  return s / (144 * h2)
}

function lapD4Pass(f: Float64Array, grid: BssnGrid, out: Float64Array): void {
  const l = grid.l
  const invH2 = 1 / (grid.h * grid.h)
  const p1 = grid.p1
  const m1 = grid.m1
  const c1 = 1 / 3
  const c2 = 1 / 6
  for (let i = 0; i < l; i++) {
    const ip = p1[i]! * l
    const im = m1[i]! * l
    const i0 = i * l
    for (let j = 0; j < l; j++) {
      const jp = p1[j]!
      const jm = m1[j]!
      const row0 = (i0 + j) * l
      const rowIp = (ip + j) * l
      const rowIm = (im + j) * l
      const rowJp = (i0 + jp) * l
      const rowJm = (i0 + jm) * l
      const rowIpJp = (ip + jp) * l
      const rowIpJm = (ip + jm) * l
      const rowImJp = (im + jp) * l
      const rowImJm = (im + jm) * l
      for (let k = 0; k < l; k++) {
        const kp = p1[k]!
        const km = m1[k]!
        const axial =
          f[rowIp + k]! +
          f[rowIm + k]! +
          f[rowJp + k]! +
          f[rowJm + k]! +
          f[row0 + kp]! +
          f[row0 + km]!
        const diag =
          f[rowIpJp + k]! +
          f[rowIpJm + k]! +
          f[rowImJp + k]! +
          f[rowImJm + k]! +
          f[rowIp + kp]! +
          f[rowIp + km]! +
          f[rowIm + kp]! +
          f[rowIm + km]! +
          f[rowJp + kp]! +
          f[rowJp + km]! +
          f[rowJm + kp]! +
          f[rowJm + km]!
        out[row0 + k] = (c1 * axial + c2 * diag - 4 * f[row0 + k]!) * invH2
      }
    }
  }
}

interface BssnScratch {
  readonly l1: Float64Array
  readonly l2: Float64Array
  readonly lapTmp: Float64Array
  readonly lapPhi: Float64Array
  readonly lapAlpha: Float64Array
  readonly lapSPhi: Float64Array
  readonly lapGxx: Float64Array
  readonly lapGxy: Float64Array
  readonly lapGxz: Float64Array
  readonly lapGyy: Float64Array
  readonly lapGyz: Float64Array
  readonly lapGzz: Float64Array
  readonly k1: BssnState
  readonly k2: BssnState
  readonly k3: BssnState
  readonly k4: BssnState
  readonly tmpSt: BssnState
}

const bssnScratchCache = new Map<number, BssnScratch>()

function makeBssnScratch(n3: number): BssnScratch {
  return {
    l1: new Float64Array(n3),
    l2: new Float64Array(n3),
    lapTmp: new Float64Array(n3),
    lapPhi: new Float64Array(n3),
    lapAlpha: new Float64Array(n3),
    lapSPhi: new Float64Array(n3),
    lapGxx: new Float64Array(n3),
    lapGxy: new Float64Array(n3),
    lapGxz: new Float64Array(n3),
    lapGyy: new Float64Array(n3),
    lapGyz: new Float64Array(n3),
    lapGzz: new Float64Array(n3),
    k1: makeBssnZeros(n3),
    k2: makeBssnZeros(n3),
    k3: makeBssnZeros(n3),
    k4: makeBssnZeros(n3),
    tmpSt: makeBssnZeros(n3),
  }
}

function getBssnScratch(n3: number): BssnScratch {
  const existing = bssnScratchCache.get(n3)
  if (existing !== undefined) return existing
  const created = makeBssnScratch(n3)
  bssnScratchCache.set(n3, created)
  return created
}

function computeLaplacianFieldInto(
  f: Float64Array,
  grid: BssnGrid,
  isD4: boolean,
  out: Float64Array,
  l1: Float64Array,
  l2: Float64Array,
): void {
  const l = grid.l
  const n3 = grid.n3
  if (!isD4) {
    const invH2 = 1 / (grid.h * grid.h)
    const p1 = grid.p1
    const m1 = grid.m1
    for (let i = 0; i < l; i++) {
      const ip = p1[i]! * l
      const im = m1[i]! * l
      const i0 = i * l
      for (let j = 0; j < l; j++) {
        const row0 = (i0 + j) * l
        const rowIp = (ip + j) * l
        const rowIm = (im + j) * l
        const rowJp = (i0 + p1[j]!) * l
        const rowJm = (i0 + m1[j]!) * l
        for (let k = 0; k < l; k++) {
          const axial =
            f[rowIp + k]! +
            f[rowIm + k]! +
            f[rowJp + k]! +
            f[rowJm + k]! +
            f[row0 + p1[k]!]! +
            f[row0 + m1[k]!]!
          out[row0 + k] = (axial - 6 * f[row0 + k]!) * invH2
        }
      }
    }
    return
  }
  lapD4Pass(f, grid, l1)
  lapD4Pass(l1, grid, l2)
  const cSym = (grid.h * grid.h) / 12
  for (let p = 0; p < n3; p++) {
    out[p] = l1[p]! - cSym * l2[p]!
  }
}

function solveLichnerowiczInitialData(
  grid: BssnGrid,
  sPhi: Float64Array,
  kappa: number,
  isD4: boolean,
  solveConstraints: boolean,
  scratch: BssnScratch,
): { psi: Float64Array; k0Init: number; maxRes: number } {
  const l = grid.l
  const n3 = grid.n3
  const psi = new Float64Array(n3)
  psi.fill(1)
  if (!solveConstraints || kappa === 0) {
    return { psi, k0Init: 0, maxRes: 0 }
  }

  const cMat = new Float64Array(n3)
  for (let i = 0; i < l; i++) {
    for (let j = 0; j < l; j++) {
      for (let k = 0; k < l; k++) {
        const dx = d1Axis(sPhi, grid, i, j, k, 0, isD4)
        const dy = d1Axis(sPhi, grid, i, j, k, 1, isD4)
        const dz = d1Axis(sPhi, grid, i, j, k, 2, isD4)
        cMat[(i * l + j) * l + k] = 0.125 * kappa * (dx * dx + dy * dy + dz * dz)
      }
    }
  }

  let k0Sq = 0
  let maxRes = 0
  const rhs = new Float64Array(n3)
  const u = new Float64Array(n3)
  const r = new Float64Array(n3)
  const pDir = new Float64Array(n3)
  const lapBuf = scratch.lapTmp

  for (let picard = 0; picard < 8; picard++) {
    let num = 0
    let den = 0
    for (let p = 0; p < n3; p++) {
      const pv = psi[p]!
      num += cMat[p]! * pv
      den += pv * pv * pv * pv * pv
    }
    k0Sq = Math.max((12 * num) / den, 0)

    let meanRhs = 0
    for (let p = 0; p < n3; p++) {
      const pv = psi[p]!
      const v = cMat[p]! * pv - (k0Sq / 12) * pv * pv * pv * pv * pv
      rhs[p] = v
      meanRhs += v
    }
    meanRhs /= n3
    for (let p = 0; p < n3; p++) {
      rhs[p] = rhs[p]! - meanRhs
      u[p] = psi[p]! - 1
    }

    computeLaplacianFieldInto(u, grid, isD4, lapBuf, scratch.l1, scratch.l2)
    let rr = 0
    for (let p = 0; p < n3; p++) {
      const rv = rhs[p]! + lapBuf[p]!
      r[p] = rv
      pDir[p] = rv
      rr += rv * rv
    }
    for (let cg = 0; cg < 60; cg++) {
      if (Math.sqrt(rr) < 1e-14) break
      computeLaplacianFieldInto(pDir, grid, isD4, lapBuf, scratch.l1, scratch.l2)
      let pap = 0
      for (let p = 0; p < n3; p++) {
        pap += pDir[p]! * -lapBuf[p]!
      }
      if (Math.abs(pap) < 1e-30) break
      const alphaCg = rr / pap
      let rrNew = 0
      for (let p = 0; p < n3; p++) {
        u[p] = u[p]! + alphaCg * pDir[p]!
        const rv = r[p]! - alphaCg * -lapBuf[p]!
        r[p] = rv
        rrNew += rv * rv
      }
      const betaCg = rrNew / rr
      for (let p = 0; p < n3; p++) {
        pDir[p] = r[p]! + betaCg * pDir[p]!
      }
      rr = rrNew
    }
    let meanU = 0
    for (let p = 0; p < n3; p++) meanU += u[p]!
    meanU /= n3
    for (let p = 0; p < n3; p++) psi[p] = 1 + (u[p]! - meanU)

    computeLaplacianFieldInto(psi, grid, isD4, lapBuf, scratch.l1, scratch.l2)
    maxRes = 0
    for (let p = 0; p < n3; p++) {
      const pv = psi[p]!
      const res = Math.abs(lapBuf[p]! - ((k0Sq / 12) * pv * pv * pv * pv * pv - cMat[p]! * pv))
      if (res > maxRes) maxRes = res
    }
    if (maxRes < 1e-13) break
  }

  return { psi, k0Init: Math.sqrt(k0Sq), maxRes }
}

function symInvSqrt3Into(g: Float64Array, out: Float64Array): void {
  out[0] = 1
  out[1] = 0
  out[2] = 0
  out[3] = 0
  out[4] = 1
  out[5] = 0
  out[6] = 0
  out[7] = 0
  out[8] = 1
  const x2 = new Float64Array(9)
  const gx2 = new Float64Array(9)
  const next = new Float64Array(9)
  for (let it = 0; it < 4; it++) {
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

interface BssnDiagnostics {
  readonly hamL2: number
  readonly momL2: number
  readonly psi4Plus: number
  readonly psi4Cross: number
  readonly psi4Im: number
  readonly ePlus: number
  readonly eCross: number
  readonly bPlus: number
  readonly bCross: number
  readonly shearRms: number
  readonly centralPhi: number
  readonly centralAlpha: number
}

function bssnRhsAndDiagnosticsInto(
  st: BssnState,
  grid: BssnGrid,
  kappa: number,
  isD4: boolean,
  computeDiag: boolean,
  rhs: BssnState,
  scratch: BssnScratch,
): BssnDiagnostics {
  const l = grid.l

  const lapPhi = scratch.lapPhi
  const lapAlpha = scratch.lapAlpha
  const lapSPhi = scratch.lapSPhi
  const lapGxx = scratch.lapGxx
  const lapGxy = scratch.lapGxy
  const lapGxz = scratch.lapGxz
  const lapGyy = scratch.lapGyy
  const lapGyz = scratch.lapGyz
  const lapGzz = scratch.lapGzz
  computeLaplacianFieldInto(st.phi, grid, isD4, lapPhi, scratch.l1, scratch.l2)
  computeLaplacianFieldInto(st.alpha, grid, isD4, lapAlpha, scratch.l1, scratch.l2)
  computeLaplacianFieldInto(st.sPhi, grid, isD4, lapSPhi, scratch.l1, scratch.l2)
  computeLaplacianFieldInto(st.gxx, grid, isD4, lapGxx, scratch.l1, scratch.l2)
  computeLaplacianFieldInto(st.gxy, grid, isD4, lapGxy, scratch.l1, scratch.l2)
  computeLaplacianFieldInto(st.gxz, grid, isD4, lapGxz, scratch.l1, scratch.l2)
  computeLaplacianFieldInto(st.gyy, grid, isD4, lapGyy, scratch.l1, scratch.l2)
  computeLaplacianFieldInto(st.gyz, grid, isD4, lapGyz, scratch.l1, scratch.l2)
  computeLaplacianFieldInto(st.gzz, grid, isD4, lapGzz, scratch.l1, scratch.l2)

  const gFields: readonly (readonly Float64Array[])[] = [
    [st.gxx, st.gxy, st.gxz],
    [st.gxy, st.gyy, st.gyz],
    [st.gxz, st.gyz, st.gzz],
  ]
  const daFields: readonly (readonly Float64Array[])[] = [
    [st.axx, st.axy, st.axz],
    [st.axy, st.ayy, st.ayz],
    [st.axz, st.ayz, st.azz],
  ]

  // Reusable small scratch arrays to avoid GC churn inside the 3D loop
  const g = new Float64Array(9)
  const ginv = new Float64Array(9)
  const aDn = new Float64Array(9)
  const aMix = new Float64Array(9)
  const aUp = new Float64Array(9)
  const dphi = new Float64Array(3)
  const dalpha = new Float64Array(3)
  const dk = new Float64Array(3)
  const dsphi = new Float64Array(3)
  const dgGamma = new Float64Array(9)
  const dg = new Float64Array(27)
  const chrisDn = new Float64Array(27)
  const chrisUp = new Float64Array(27)
  const gamMet = new Float64Array(3)
  const gamEv = new Float64Array(3)
  const ddPhi = new Float64Array(9)
  const ddAlpha = new Float64Array(9)
  const ddSphi = new Float64Array(9)
  const cdPhi = new Float64Array(9)
  const cdAlpha = new Float64Array(9)
  const physDdAlpha = new Float64Array(9)
  const rPhi = new Float64Array(9)
  const lapG = new Float64Array(9)
  const rTilde = new Float64Array(9)
  const rTot = new Float64Array(9)
  const sStress = new Float64Array(9)
  const mAb = new Float64Array(9)
  const eRaw = new Float64Array(9)
  const eTf = new Float64Array(9)
  const daDtensor = new Float64Array(27)
  const dphiUp = new Float64Array(3)
  const physChris = new Float64Array(27)
  const kPhys = new Float64Array(9)
  const dkCov = new Float64Array(27)
  const mUp = new Float64Array(27)
  const bUnsym = new Float64Array(9)
  const bSym = new Float64Array(9)
  const bTf = new Float64Array(9)
  const sTriad = new Float64Array(9)
  const eHat = new Float64Array(9)
  const bHat = new Float64Array(9)

  let hamSqSum = 0
  let momSqSum = 0
  let shearSqSum = 0
  let diagCount = 0
  let wSum = 0
  let psi4PlusSum = 0
  let psi4CrossSum = 0
  let psi4ImSum = 0
  let ePlusSum = 0
  let eCrossSum = 0
  let bPlusSum = 0
  let bCrossSum = 0
  const zExt = 1.0
  const inv2w2 = 1 / (2 * 0.65 * 0.65)

  for (let i = 0; i < l; i++) {
    const xi = grid.coords[i]!
    for (let j = 0; j < l; j++) {
      const yj = grid.coords[j]!
      for (let k = 0; k < l; k++) {
        const zk = grid.coords[k]!
        const p = (i * l + j) * l + k

        const phi = st.phi[p]!
        const e4phi = Math.exp(4 * phi)
        const em4phi = Math.exp(-4 * phi)
        const alpha = st.alpha[p]!
        const trK = st.trK[p]!

        const gxx = st.gxx[p]!
        const gxy = st.gxy[p]!
        const gxz = st.gxz[p]!
        const gyy = st.gyy[p]!
        const gyz = st.gyz[p]!
        const gzz = st.gzz[p]!
        g[0] = gxx
        g[1] = gxy
        g[2] = gxz
        g[3] = gxy
        g[4] = gyy
        g[5] = gyz
        g[6] = gxz
        g[7] = gyz
        g[8] = gzz

        const c00 = gyy * gzz - gyz * gyz
        const c01 = -(gxy * gzz - gyz * gxz)
        const c02 = gxy * gyz - gyy * gxz
        const c11 = gxx * gzz - gxz * gxz
        const c12 = -(gxx * gyz - gxy * gxz)
        const c22 = gxx * gyy - gxy * gxy
        const invDet = 1 / (gxx * c00 + gxy * c01 + gxz * c02)
        ginv[0] = c00 * invDet
        ginv[1] = c01 * invDet
        ginv[2] = c02 * invDet
        ginv[3] = c01 * invDet
        ginv[4] = c11 * invDet
        ginv[5] = c12 * invDet
        ginv[6] = c02 * invDet
        ginv[7] = c12 * invDet
        ginv[8] = c22 * invDet

        aDn[0] = st.axx[p]!
        aDn[1] = st.axy[p]!
        aDn[2] = st.axz[p]!
        aDn[3] = st.axy[p]!
        aDn[4] = st.ayy[p]!
        aDn[5] = st.ayz[p]!
        aDn[6] = st.axz[p]!
        aDn[7] = st.ayz[p]!
        aDn[8] = st.azz[p]!

        for (let a = 0; a < 3; a++) {
          const a3 = a * 3
          for (let b = 0; b < 3; b++) {
            aMix[a3 + b] =
              ginv[a3]! * aDn[b]! + ginv[a3 + 1]! * aDn[3 + b]! + ginv[a3 + 2]! * aDn[6 + b]!
          }
        }
        let aSq = 0
        for (let a = 0; a < 3; a++) {
          const a3 = a * 3
          for (let b = 0; b < 3; b++) {
            const v =
              aMix[a3]! * ginv[b]! + aMix[a3 + 1]! * ginv[3 + b]! + aMix[a3 + 2]! * ginv[6 + b]!
            aUp[a3 + b] = v
            aSq += aDn[a3 + b]! * v
          }
        }

        dphi[0] = d1Axis(st.phi, grid, i, j, k, 0, isD4)
        dphi[1] = d1Axis(st.phi, grid, i, j, k, 1, isD4)
        dphi[2] = d1Axis(st.phi, grid, i, j, k, 2, isD4)
        dalpha[0] = d1Axis(st.alpha, grid, i, j, k, 0, isD4)
        dalpha[1] = d1Axis(st.alpha, grid, i, j, k, 1, isD4)
        dalpha[2] = d1Axis(st.alpha, grid, i, j, k, 2, isD4)
        dk[0] = d1Axis(st.trK, grid, i, j, k, 0, isD4)
        dk[1] = d1Axis(st.trK, grid, i, j, k, 1, isD4)
        dk[2] = d1Axis(st.trK, grid, i, j, k, 2, isD4)
        dsphi[0] = d1Axis(st.sPhi, grid, i, j, k, 0, isD4)
        dsphi[1] = d1Axis(st.sPhi, grid, i, j, k, 1, isD4)
        dsphi[2] = d1Axis(st.sPhi, grid, i, j, k, 2, isD4)

        dgGamma[0] = d1Axis(st.gx, grid, i, j, k, 0, isD4)
        dgGamma[1] = d1Axis(st.gx, grid, i, j, k, 1, isD4)
        dgGamma[2] = d1Axis(st.gx, grid, i, j, k, 2, isD4)
        dgGamma[3] = d1Axis(st.gy, grid, i, j, k, 0, isD4)
        dgGamma[4] = d1Axis(st.gy, grid, i, j, k, 1, isD4)
        dgGamma[5] = d1Axis(st.gy, grid, i, j, k, 2, isD4)
        dgGamma[6] = d1Axis(st.gz, grid, i, j, k, 0, isD4)
        dgGamma[7] = d1Axis(st.gz, grid, i, j, k, 1, isD4)
        dgGamma[8] = d1Axis(st.gz, grid, i, j, k, 2, isD4)

        for (let dir = 0; dir < 3; dir++) {
          const base = dir * 9
          const vxx = d1Axis(st.gxx, grid, i, j, k, dir, isD4)
          const vxy = d1Axis(st.gxy, grid, i, j, k, dir, isD4)
          const vxz = d1Axis(st.gxz, grid, i, j, k, dir, isD4)
          const vyy = d1Axis(st.gyy, grid, i, j, k, dir, isD4)
          const vyz = d1Axis(st.gyz, grid, i, j, k, dir, isD4)
          const vzz = d1Axis(st.gzz, grid, i, j, k, dir, isD4)
          dg[base] = vxx
          dg[base + 1] = vxy
          dg[base + 2] = vxz
          dg[base + 3] = vxy
          dg[base + 4] = vyy
          dg[base + 5] = vyz
          dg[base + 6] = vxz
          dg[base + 7] = vyz
          dg[base + 8] = vzz
        }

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
          let gm = 0
          for (let a = 0; a < 3; a++) {
            for (let b = 0; b < 3; b++) {
              const ab = a * 3 + b
              const v =
                ginv[m3]! * chrisDn[ab]! +
                ginv[m3 + 1]! * chrisDn[9 + ab]! +
                ginv[m3 + 2]! * chrisDn[18 + ab]!
              chrisUp[m * 9 + ab] = v
              gm += ginv[ab]! * v
            }
          }
          gamMet[m] = gm
        }
        gamEv[0] = st.gx[p]!
        gamEv[1] = st.gy[p]!
        gamEv[2] = st.gz[p]!

        for (let a = 0; a < 3; a++) {
          ddPhi[a * 4] = d2Pure(st.phi, grid, i, j, k, a, isD4)
          ddAlpha[a * 4] = d2Pure(st.alpha, grid, i, j, k, a, isD4)
          ddSphi[a * 4] = d2Pure(st.sPhi, grid, i, j, k, a, isD4)
          for (let b = a + 1; b < 3; b++) {
            const mp = d2Mixed(st.phi, grid, i, j, k, a, b, isD4)
            const ma = d2Mixed(st.alpha, grid, i, j, k, a, b, isD4)
            const ms = d2Mixed(st.sPhi, grid, i, j, k, a, b, isD4)
            ddPhi[a * 3 + b] = mp
            ddPhi[b * 3 + a] = mp
            ddAlpha[a * 3 + b] = ma
            ddAlpha[b * 3 + a] = ma
            ddSphi[a * 3 + b] = ms
            ddSphi[b * 3 + a] = ms
          }
        }
        const trCorrPhi = (lapPhi[p]! - (ddPhi[0]! + ddPhi[4]! + ddPhi[8]!)) / 3
        const trCorrAlpha = (lapAlpha[p]! - (ddAlpha[0]! + ddAlpha[4]! + ddAlpha[8]!)) / 3
        const trCorrSphi = (lapSPhi[p]! - (ddSphi[0]! + ddSphi[4]! + ddSphi[8]!)) / 3
        ddPhi[0] = ddPhi[0]! + trCorrPhi
        ddPhi[4] = ddPhi[4]! + trCorrPhi
        ddPhi[8] = ddPhi[8]! + trCorrPhi
        ddAlpha[0] = ddAlpha[0]! + trCorrAlpha
        ddAlpha[4] = ddAlpha[4]! + trCorrAlpha
        ddAlpha[8] = ddAlpha[8]! + trCorrAlpha
        ddSphi[0] = ddSphi[0]! + trCorrSphi
        ddSphi[4] = ddSphi[4]! + trCorrSphi
        ddSphi[8] = ddSphi[8]! + trCorrSphi

        for (let ab = 0; ab < 9; ab++) {
          const cp =
            chrisUp[ab]! * dphi[0]! + chrisUp[9 + ab]! * dphi[1]! + chrisUp[18 + ab]! * dphi[2]!
          const ca =
            chrisUp[ab]! * dalpha[0]! +
            chrisUp[9 + ab]! * dalpha[1]! +
            chrisUp[18 + ab]! * dalpha[2]!
          cdPhi[ab] = ddPhi[ab]! - cp
          cdAlpha[ab] = ddAlpha[ab]! - ca
        }

        let dphiDotDalpha = 0
        let cdLapPhi = 0
        let dphiSq = 0
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            const ab = a * 3 + b
            const gi = ginv[ab]!
            dphiDotDalpha += gi * dphi[a]! * dalpha[b]!
            cdLapPhi += gi * cdPhi[ab]!
            dphiSq += gi * dphi[a]! * dphi[b]!
          }
        }

        let lapPhysAlpha = 0
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            const ab = a * 3 + b
            const pda =
              cdAlpha[ab]! - 2 * (dphi[a]! * dalpha[b]! + dphi[b]! * dalpha[a]! - g[ab]! * dphiDotDalpha)
            physDdAlpha[ab] = pda
            lapPhysAlpha += em4phi * ginv[ab]! * pda
            rPhi[ab] =
              -2 * cdPhi[ab]! - 2 * g[ab]! * cdLapPhi + 4 * dphi[a]! * dphi[b]! - 4 * g[ab]! * dphiSq
          }
        }

        lapG[0] = lapGxx[p]!
        lapG[1] = lapGxy[p]!
        lapG[2] = lapGxz[p]!
        lapG[3] = lapGxy[p]!
        lapG[4] = lapGyy[p]!
        lapG[5] = lapGyz[p]!
        lapG[6] = lapGxz[p]!
        lapG[7] = lapGyz[p]!
        lapG[8] = lapGzz[p]!

        for (let a = 0; a < 3; a++) {
          for (let b = a; b < 3; b++) {
            const gf = gFields[a]![b]!
            let ginvDdG = lapG[a * 3 + b]!
            for (let c = 0; c < 3; c++) {
              const dgCc = ginv[c * 4]! - 1
              if (Math.abs(dgCc) > 1e-15) {
                ginvDdG += dgCc * d2Pure(gf, grid, i, j, k, c, isD4)
              }
              for (let d = c + 1; d < 3; d++) {
                const dgCd = ginv[c * 3 + d]!
                if (Math.abs(dgCd) > 1e-15) {
                  ginvDdG += 2 * dgCd * d2Mixed(gf, grid, i, j, k, c, d, isD4)
                }
              }
            }
            let symDgam = 0
            let gamChris = 0
            for (let m = 0; m < 3; m++) {
              symDgam += g[m * 3 + a]! * dgGamma[m * 3 + b]! + g[m * 3 + b]! * dgGamma[m * 3 + a]!
              gamChris += gamMet[m]! * (chrisDn[a * 9 + b * 3 + m]! + chrisDn[b * 9 + a * 3 + m]!)
            }
            let quad = 0
            for (let l1 = 0; l1 < 3; l1++) {
              for (let m1 = 0; m1 < 3; m1++) {
                const gLm = ginv[l1 * 3 + m1]!
                if (Math.abs(gLm) < 1e-15) continue
                let inner = 0
                for (let c = 0; c < 3; c++) {
                  inner +=
                    chrisUp[c * 9 + l1 * 3 + a]! * chrisDn[b * 9 + c * 3 + m1]! +
                    chrisUp[c * 9 + l1 * 3 + b]! * chrisDn[a * 9 + c * 3 + m1]! +
                    chrisUp[c * 9 + a * 3 + m1]! * chrisDn[c * 9 + l1 * 3 + b]!
                }
                quad += gLm * inner
              }
            }
            const val = -0.5 * ginvDdG + 0.5 * symDgam + 0.5 * gamChris + quad
            rTilde[a * 3 + b] = val
            rTilde[b * 3 + a] = val
          }
        }

        let rScalar = 0
        for (let ab = 0; ab < 9; ab++) {
          const rt = rTilde[ab]! + rPhi[ab]!
          rTot[ab] = rt
          rScalar += em4phi * ginv[ab]! * rt
        }

        const sPi = st.sPi[p]!
        let gradSphiSq = 0
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            gradSphiSq += em4phi * ginv[a * 3 + b]! * dsphi[a]! * dsphi[b]!
          }
        }
        const rhoMat = 0.5 * (sPi * sPi + gradSphiSq)
        const sMom0 = -sPi * dsphi[0]!
        const sMom1 = -sPi * dsphi[1]!
        const sMom2 = -sPi * dsphi[2]!
        const isoS = 0.5 * (sPi * sPi - gradSphiSq)
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            sStress[a * 3 + b] = dsphi[a]! * dsphi[b]! + e4phi * g[a * 3 + b]! * isoS
          }
        }
        const trS = 1.5 * sPi * sPi - 0.5 * gradSphiSq

        rhs.phi[p] = -(1 / 6) * alpha * trK
        rhs.gxx[p] = -2 * alpha * aDn[0]!
        rhs.gxy[p] = -2 * alpha * aDn[1]!
        rhs.gxz[p] = -2 * alpha * aDn[2]!
        rhs.gyy[p] = -2 * alpha * aDn[4]!
        rhs.gyz[p] = -2 * alpha * aDn[5]!
        rhs.gzz[p] = -2 * alpha * aDn[8]!

        rhs.trK[p] =
          -lapPhysAlpha +
          alpha * (aSq + (1 / 3) * trK * trK) +
          0.5 * kappa * alpha * (rhoMat + trS)

        let trM = 0
        for (let ab = 0; ab < 9; ab++) {
          const mv = -physDdAlpha[ab]! + alpha * rTot[ab]! - kappa * alpha * sStress[ab]!
          mAb[ab] = mv
          trM += ginv[ab]! * mv
        }
        for (let a = 0; a < 3; a++) {
          for (let b = a; b < 3; b++) {
            const ab = a * 3 + b
            const tf = mAb[ab]! - (1 / 3) * g[ab]! * trM
            const aa =
              aDn[a * 3]! * aMix[b]! + aDn[a * 3 + 1]! * aMix[3 + b]! + aDn[a * 3 + 2]! * aMix[6 + b]!
            const val = em4phi * tf + alpha * (trK * aDn[ab]! - 2 * aa)
            if (a === 0 && b === 0) rhs.axx[p] = val
            else if (a === 0 && b === 1) rhs.axy[p] = val
            else if (a === 0 && b === 2) rhs.axz[p] = val
            else if (a === 1 && b === 1) rhs.ayy[p] = val
            else if (a === 1 && b === 2) rhs.ayz[p] = val
            else rhs.azz[p] = val
          }
        }

        for (let m = 0; m < 3; m++) {
          const m3 = m * 3
          const termDa =
            aUp[m3]! * dalpha[0]! + aUp[m3 + 1]! * dalpha[1]! + aUp[m3 + 2]! * dalpha[2]!
          const termDk = ginv[m3]! * dk[0]! + ginv[m3 + 1]! * dk[1]! + ginv[m3 + 2]! * dk[2]!
          const termDphi = aUp[m3]! * dphi[0]! + aUp[m3 + 1]! * dphi[1]! + aUp[m3 + 2]! * dphi[2]!
          const termSm = ginv[m3]! * sMom0 + ginv[m3 + 1]! * sMom1 + ginv[m3 + 2]! * sMom2
          let termCa = 0
          for (let ab = 0; ab < 9; ab++) {
            termCa += chrisUp[m * 9 + ab]! * aUp[ab]!
          }
          const rg =
            -2 * termDa +
            2 * alpha * (termCa - (2 / 3) * termDk + 6 * termDphi - kappa * termSm)
          if (m === 0) rhs.gx[p] = rg
          else if (m === 1) rhs.gy[p] = rg
          else rhs.gz[p] = rg
        }

        rhs.alpha[p] = -2 * alpha * trK

        let ginvDdSphi = 0
        let dphiDsphi = 0
        let dalphaDsphi = 0
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            const ab = a * 3 + b
            const gi = ginv[ab]!
            ginvDdSphi += gi * ddSphi[ab]!
            dphiDsphi += gi * dphi[a]! * dsphi[b]!
            dalphaDsphi += gi * dalpha[a]! * dsphi[b]!
          }
        }
        const gamDsphi = gamEv[0]! * dsphi[0]! + gamEv[1]! * dsphi[1]! + gamEv[2]! * dsphi[2]!
        rhs.sPhi[p] = alpha * sPi
        rhs.sPi[p] =
          alpha * (em4phi * (ginvDdSphi - gamDsphi + 2 * dphiDsphi) + trK * sPi) +
          em4phi * dalphaDsphi

        if (computeDiag) {
          for (let dir = 0; dir < 3; dir++) {
            const base = dir * 9
            for (let a = 0; a < 3; a++) {
              for (let b = a; b < 3; b++) {
                const v = d1Axis(daFields[a]![b]!, grid, i, j, k, dir, isD4)
                daDtensor[base + a * 3 + b] = v
                daDtensor[base + b * 3 + a] = v
              }
            }
          }

          const hVal = rScalar + (2 / 3) * trK * trK - aSq - 2 * kappa * rhoMat
          hamSqSum += hVal * hVal
          shearSqSum += aSq

          let mSq = 0
          for (let ii = 0; ii < 3; ii++) {
            let divA = 0
            let aDphi = 0
            for (let jj = 0; jj < 3; jj++) {
              aDphi += aMix[jj * 3 + ii]! * dphi[jj]!
              for (let kk = 0; kk < 3; kk++) {
                const dJAki = daDtensor[jj * 9 + kk * 3 + ii]!
                let conn = 0
                for (let ll = 0; ll < 3; ll++) {
                  conn +=
                    chrisUp[ll * 9 + jj * 3 + kk]! * aDn[ll * 3 + ii]! +
                    chrisUp[ll * 9 + jj * 3 + ii]! * aDn[kk * 3 + ll]!
                }
                divA += ginv[jj * 3 + kk]! * (dJAki - conn)
              }
            }
            const sMomI = ii === 0 ? sMom0 : ii === 1 ? sMom1 : sMom2
            const mi = divA - (2 / 3) * dk[ii]! + 6 * aDphi - kappa * sMomI
            mSq += mi * mi
          }
          momSqSum += mSq
          diagCount++

          let trE = 0
          for (let a = 0; a < 3; a++) {
            for (let b = 0; b < 3; b++) {
              const ab = a * 3 + b
              const aa =
                aDn[a * 3]! * aMix[b]! +
                aDn[a * 3 + 1]! * aMix[3 + b]! +
                aDn[a * 3 + 2]! * aMix[6 + b]!
              const ev =
                rTot[ab]! + e4phi * ((1 / 3) * trK * aDn[ab]! - aa) - 0.5 * kappa * sStress[ab]!
              eRaw[ab] = ev
              trE += ginv[ab]! * ev
            }
          }
          for (let ab = 0; ab < 9; ab++) {
            eTf[ab] = eRaw[ab]! - (1 / 3) * g[ab]! * trE
          }

          // Full Magnetic Weyl tensor B_{ij} = eps_{pq(i} D^p K^q_{j)}
          for (let m = 0; m < 3; m++) {
            const m3 = m * 3
            dphiUp[m] = ginv[m3]! * dphi[0]! + ginv[m3 + 1]! * dphi[1]! + ginv[m3 + 2]! * dphi[2]!
          }
          for (let m = 0; m < 3; m++) {
            for (let a = 0; a < 3; a++) {
              const dMa = m === a ? 1 : 0
              for (let b = 0; b < 3; b++) {
                const dMb = m === b ? 1 : 0
                const idx = m * 9 + a * 3 + b
                physChris[idx] =
                  chrisUp[idx]! + 2 * (dMa * dphi[b]! + dMb * dphi[a]! - g[a * 3 + b]! * dphiUp[m]!)
              }
            }
          }
          for (let ab = 0; ab < 9; ab++) {
            kPhys[ab] = e4phi * (aDn[ab]! + (1 / 3) * trK * g[ab]!)
          }
          for (let kk = 0; kk < 3; kk++) {
            const kBase = kk * 9
            for (let ll = 0; ll < 3; ll++) {
              for (let jj = 0; jj < 3; jj++) {
                const lj = ll * 3 + jj
                const dKKlj =
                  4 * dphi[kk]! * kPhys[lj]! +
                  e4phi *
                    (daDtensor[kBase + lj]! +
                      (1 / 3) * dk[kk]! * g[lj]! +
                      (1 / 3) * trK * dg[kBase + lj]!)
                let conn = 0
                for (let m = 0; m < 3; m++) {
                  conn +=
                    physChris[m * 9 + kk * 3 + ll]! * kPhys[m * 3 + jj]! +
                    physChris[m * 9 + kk * 3 + jj]! * kPhys[ll * 3 + m]!
                }
                dkCov[kBase + lj] = dKKlj - conn
              }
            }
          }
          const em2phi = Math.exp(-2 * phi)
          for (let pp = 0; pp < 3; pp++) {
            for (let qq = 0; qq < 3; qq++) {
              for (let jj = 0; jj < 3; jj++) {
                let s = 0
                for (let kk = 0; kk < 3; kk++) {
                  const gpk = ginv[pp * 3 + kk]!
                  for (let ll = 0; ll < 3; ll++) {
                    s += gpk * ginv[qq * 3 + ll]! * dkCov[kk * 9 + ll * 3 + jj]!
                  }
                }
                mUp[pp * 9 + qq * 3 + jj] = s
              }
            }
          }
          for (let ii = 0; ii < 3; ii++) {
            const pPlus = (ii + 1) % 3
            const qPlus = (ii + 2) % 3
            for (let jj = 0; jj < 3; jj++) {
              bUnsym[ii * 3 + jj] =
                em2phi * (mUp[pPlus * 9 + qPlus * 3 + jj]! - mUp[qPlus * 9 + pPlus * 3 + jj]!)
            }
          }
          let trB = 0
          for (let a = 0; a < 3; a++) {
            for (let b = 0; b < 3; b++) {
              const v = 0.5 * (bUnsym[a * 3 + b]! + bUnsym[b * 3 + a]!)
              bSym[a * 3 + b] = v
              trB += ginv[a * 3 + b]! * v
            }
          }
          for (let ab = 0; ab < 9; ab++) {
            bTf[ab] = bSym[ab]! - (1 / 3) * g[ab]! * trB
          }

          symInvSqrt3Into(g, sTriad)
          for (let a = 0; a < 3; a++) {
            for (let b = 0; b < 3; b++) {
              let se = 0
              let sb = 0
              for (let c = 0; c < 3; c++) {
                for (let d = 0; d < 3; d++) {
                  const fac = sTriad[c * 3 + a]! * sTriad[d * 3 + b]!
                  se += fac * eTf[c * 3 + d]!
                  sb += fac * bTf[c * 3 + d]!
                }
              }
              eHat[a * 3 + b] = em4phi * se
              bHat[a * 3 + b] = em4phi * sb
            }
          }

          const ePlus = -0.5 * (eHat[0]! - eHat[4]!)
          const eCross = -eHat[1]!
          const bPlus = bHat[1]!
          const bCross = -0.5 * (bHat[0]! - bHat[4]!)
          const rePsi4 = -0.5 * (eHat[0]! - eHat[4]! - 2 * bHat[1]!)
          const imPsi4 = 0.5 * (2 * eHat[1]! + bHat[0]! - bHat[4]!)

          const d2 = xi * xi + yj * yj + (zk - zExt) * (zk - zExt)
          const w = Math.exp(-d2 * inv2w2)
          wSum += w
          psi4PlusSum += w * rePsi4
          psi4CrossSum += w * -imPsi4
          psi4ImSum += w * imPsi4
          ePlusSum += w * ePlus
          eCrossSum += w * eCross
          bPlusSum += w * bPlus
          bCrossSum += w * bCross
        }
      }
    }
  }

  const c0 = l >> 1
  const c1 = c0 - 1
  let cPhi = 0
  let cAlpha = 0
  for (const ic of [c1, c0]) {
    for (const jc of [c1, c0]) {
      for (const kc of [c1, c0]) {
        const p = (ic * l + jc) * l + kc
        cPhi += st.phi[p]!
        cAlpha += st.alpha[p]!
      }
    }
  }
  cPhi /= 8
  cAlpha /= 8

  const invCnt = diagCount > 0 ? 1 / diagCount : 0
  const invW = wSum > 0 ? 1 / wSum : 0
  return {
    hamL2: Math.sqrt(hamSqSum * invCnt),
    momL2: Math.sqrt(momSqSum * invCnt),
    psi4Plus: psi4PlusSum * invW,
    psi4Cross: psi4CrossSum * invW,
    psi4Im: psi4ImSum * invW,
    ePlus: ePlusSum * invW,
    eCross: eCrossSum * invW,
    bPlus: bPlusSum * invW,
    bCross: bCrossSum * invW,
    shearRms: Math.sqrt(shearSqSum * invCnt),
    centralPhi: cPhi,
    centralAlpha: cAlpha,
  }
}

export interface BssnRunSummary {
  readonly l: number
  readonly h: number
  readonly stencil: StencilMode
  readonly quadrupole: QuadrupoleMode
  readonly extractionZone: string
  readonly nSteps: number
  readonly tEnd: number
  readonly initialLichRes: number
  readonly initialHamL2: number
  readonly finalHamL2: number
  readonly finalMomL2: number
  readonly finalPsi4Plus: number
  readonly finalPsi4Cross: number
  readonly finalPsi4Im: number
  readonly finalEPlus: number
  readonly finalECross: number
  readonly finalBPlus: number
  readonly finalBCross: number
  readonly finalShearRms: number
  readonly finalCentralPhi: number
  readonly finalCentralAlpha: number
}

export function runBssnEvolution(
  l: number,
  stencil: StencilMode,
  quadrupole: QuadrupoleMode,
  kappa = 8 * PI,
  solveConstraints = true,
): BssnRunSummary {
  const isD4 = stencil === 'D4_Symanzik'
  const rBox = 4.0
  const grid = makeBssnGrid(l, rBox)
  const n3 = grid.n3
  const st = makeBssnFlat(n3)

  const a0 = 0.06
  const sigma = 1.45
  const inv2s2 = 1 / (2 * sigma * sigma)
  const boxLen = 2 * rBox
  const etaQ = quadrupole === 'spherical_l0' ? 0 : 0.35

  for (let i = 0; i < l; i++) {
    const x0 = grid.coords[i]!
    for (let j = 0; j < l; j++) {
      const y0 = grid.coords[j]!
      for (let k = 0; k < l; k++) {
        const z0 = grid.coords[k]!
        let val = 0
        for (let nx = -1; nx <= 1; nx++) {
          const x = x0 + nx * boxLen
          for (let ny = -1; ny <= 1; ny++) {
            const y = y0 + ny * boxLen
            for (let nz = -1; nz <= 1; nz++) {
              const z = z0 + nz * boxLen
              const r2 = x * x + y * y + z * z
              const env = a0 * Math.exp(-r2 * inv2s2)
              const qAng =
                quadrupole === 'spherical_l0'
                  ? 0
                  : quadrupole === 'plus_Y22'
                    ? (x * x - y * y) / (sigma * sigma)
                    : (2 * x * y) / (sigma * sigma)
              val += env * (1 + etaQ * qAng)
            }
          }
        }
        st.sPhi[(i * l + j) * l + k] = val
      }
    }
  }

  const scratch = getBssnScratch(n3)
  const { psi, k0Init, maxRes } = solveLichnerowiczInitialData(
    grid,
    st.sPhi,
    kappa,
    isD4,
    solveConstraints,
    scratch,
  )
  for (let p = 0; p < n3; p++) {
    st.phi[p] = Math.log(Math.max(psi[p]!, 1e-6))
    st.trK[p] = k0Init
  }

  const initDiag = bssnRhsAndDiagnosticsInto(st, grid, kappa, isD4, true, scratch.k1, scratch)
  const tEnd = 0.30
  const nSteps = (l >> 2) + 1
  const dt = tEnd / nSteps

  for (let step = 0; step < nSteps; step++) {
    bssnRhsAndDiagnosticsInto(st, grid, kappa, isD4, false, scratch.k1, scratch)
    bssnAddScaledInto(st, scratch.k1, 0.5 * dt, scratch.tmpSt)
    enforceBssnAlgebraic(scratch.tmpSt)
    bssnRhsAndDiagnosticsInto(scratch.tmpSt, grid, kappa, isD4, false, scratch.k2, scratch)
    bssnAddScaledInto(st, scratch.k2, 0.5 * dt, scratch.tmpSt)
    enforceBssnAlgebraic(scratch.tmpSt)
    bssnRhsAndDiagnosticsInto(scratch.tmpSt, grid, kappa, isD4, false, scratch.k3, scratch)
    bssnAddScaledInto(st, scratch.k3, dt, scratch.tmpSt)
    enforceBssnAlgebraic(scratch.tmpSt)
    bssnRhsAndDiagnosticsInto(scratch.tmpSt, grid, kappa, isD4, false, scratch.k4, scratch)
    bssnRk4CombineInPlace(st, scratch.k1, scratch.k2, scratch.k3, scratch.k4, dt)
    enforceBssnAlgebraic(st)
  }

  const finDiag = bssnRhsAndDiagnosticsInto(st, grid, kappa, isD4, true, scratch.k1, scratch)

  return {
    l,
    h: grid.h,
    stencil,
    quadrupole,
    extractionZone: 'near_zone_inside_scalar_support',
    nSteps,
    tEnd,
    initialLichRes: maxRes,
    initialHamL2: initDiag.hamL2,
    finalHamL2: finDiag.hamL2,
    finalMomL2: finDiag.momL2,
    finalPsi4Plus: finDiag.psi4Plus,
    finalPsi4Cross: finDiag.psi4Cross,
    finalPsi4Im: finDiag.psi4Im,
    finalEPlus: finDiag.ePlus,
    finalECross: finDiag.eCross,
    finalBPlus: finDiag.bPlus,
    finalBCross: finDiag.bCross,
    finalShearRms: finDiag.shearRms,
    finalCentralPhi: finDiag.centralPhi,
    finalCentralAlpha: finDiag.centralAlpha,
  }
}

export interface Part1NonsphericalBssnReport {
  readonly lCoarse: number
  readonly lFine: number
  readonly kappa: number
  readonly d4PlusCoarse: BssnRunSummary
  readonly d4PlusFine: BssnRunSummary
  readonly d4CrossCoarse: BssnRunSummary
  readonly d4CrossFine: BssnRunSummary
  readonly z3PlusCoarse: BssnRunSummary
  readonly z3PlusFine: BssnRunSummary
  readonly z3CrossCoarse: BssnRunSummary
  readonly z3CrossFine: BssnRunSummary
  readonly sphericalControlD4: BssnRunSummary
  readonly sphericalControlZ3: BssnRunSummary
  readonly d4HamConvergenceOrder: number
  readonly d4MomConvergenceOrder: number
  readonly z3HamConvergenceOrder: number
  readonly z3MomConvergenceOrder: number
  readonly d4AnisotropyCoarse: number
  readonly d4AnisotropyFine: number
  readonly z3AnisotropyCoarse: number
  readonly z3AnisotropyFine: number
  readonly d4AnisotropyOrder: number
  readonly z3AnisotropyOrder: number
  readonly anisotropySuppressionRatioFine: number
}

export function runPart1NonsphericalBssn(mode: RunMode): Part1NonsphericalBssnReport {
  const lCoarse = mode === 'smoke' ? 12 : 16
  const lFine = mode === 'smoke' ? 16 : 20
  const kappa = 8 * PI

  const d4PlusCoarse = runBssnEvolution(lCoarse, 'D4_Symanzik', 'plus_Y22', kappa, true)
  const d4PlusFine = runBssnEvolution(lFine, 'D4_Symanzik', 'plus_Y22', kappa, true)
  const d4CrossCoarse = runBssnEvolution(lCoarse, 'D4_Symanzik', 'cross_Y22', kappa, true)
  const d4CrossFine = runBssnEvolution(lFine, 'D4_Symanzik', 'cross_Y22', kappa, true)

  const z3PlusCoarse = runBssnEvolution(lCoarse, 'Z3_2ndOrder', 'plus_Y22', kappa, true)
  const z3PlusFine = runBssnEvolution(lFine, 'Z3_2ndOrder', 'plus_Y22', kappa, true)
  const z3CrossCoarse = runBssnEvolution(lCoarse, 'Z3_2ndOrder', 'cross_Y22', kappa, true)
  const z3CrossFine = runBssnEvolution(lFine, 'Z3_2ndOrder', 'cross_Y22', kappa, true)

  const sphericalControlD4 = runBssnEvolution(12, 'D4_Symanzik', 'spherical_l0', kappa, true)
  const sphericalControlZ3 = runBssnEvolution(12, 'Z3_2ndOrder', 'spherical_l0', kappa, true)

  const logHRatio = Math.log(d4PlusCoarse.h / d4PlusFine.h)
  const d4HamConvergenceOrder = Math.log(d4PlusCoarse.finalHamL2 / d4PlusFine.finalHamL2) / logHRatio
  const d4MomConvergenceOrder = Math.log(d4PlusCoarse.finalMomL2 / d4PlusFine.finalMomL2) / logHRatio
  const z3HamConvergenceOrder = Math.log(z3PlusCoarse.finalHamL2 / z3PlusFine.finalHamL2) / logHRatio
  const z3MomConvergenceOrder = Math.log(z3PlusCoarse.finalMomL2 / z3PlusFine.finalMomL2) / logHRatio

  const weylAniso = (p: BssnRunSummary, c: BssnRunSummary): number => {
    const de = p.finalEPlus - c.finalECross
    const db = p.finalBPlus - c.finalBCross
    const norm = Math.max(Math.hypot(p.finalEPlus, p.finalBPlus), 1e-18)
    return Math.hypot(de, db) / norm
  }
  const d4AnisotropyCoarse = weylAniso(d4PlusCoarse, d4CrossCoarse)
  const d4AnisotropyFine = weylAniso(d4PlusFine, d4CrossFine)
  const z3AnisotropyCoarse = weylAniso(z3PlusCoarse, z3CrossCoarse)
  const z3AnisotropyFine = weylAniso(z3PlusFine, z3CrossFine)

  const d4AnisotropyOrder =
    Math.log(d4AnisotropyCoarse / Math.max(d4AnisotropyFine, 1e-18)) / logHRatio
  const z3AnisotropyOrder =
    Math.log(z3AnisotropyCoarse / Math.max(z3AnisotropyFine, 1e-18)) / logHRatio
  const anisotropySuppressionRatioFine = z3AnisotropyFine / Math.max(d4AnisotropyFine, 1e-18)

  return {
    lCoarse,
    lFine,
    kappa,
    d4PlusCoarse,
    d4PlusFine,
    d4CrossCoarse,
    d4CrossFine,
    z3PlusCoarse,
    z3PlusFine,
    z3CrossCoarse,
    z3CrossFine,
    sphericalControlD4,
    sphericalControlZ3,
    d4HamConvergenceOrder,
    d4MomConvergenceOrder,
    z3HamConvergenceOrder,
    z3MomConvergenceOrder,
    d4AnisotropyCoarse,
    d4AnisotropyFine,
    z3AnisotropyCoarse,
    z3AnisotropyFine,
    d4AnisotropyOrder,
    z3AnisotropyOrder,
    anisotropySuppressionRatioFine,
  }
}

// =================================================================================================
// PART 2: MATTER-COUPLED 4-SIMPLEX ASYMPTOTIC EPRL-REGGE EFFECTIVE STATIONARY-PHASE INTEGRAL
// =================================================================================================
//
// Evaluates the asymptotic EPRL-Regge effective stationary-phase integral on O_8 with exact P1
// simplicial FEM scalar kinetic weights (-V_4 Q_{ij}) and physical 4D GR sign
// S_Regge - 8 pi G S_{matter,E}. Live SL(2, C) vertex group integration, SU(2) coherent
// intertwiners, Barbero-Immirzi gamma, and vector-geometry sectors are explicitly open in Tier C.

function inv4x4(mat: Float64Array): { inv: Float64Array; det: number } {
  const a = new Float64Array(mat)
  const inv = new Float64Array(16)
  inv[0] = 1
  inv[5] = 1
  inv[10] = 1
  inv[15] = 1
  let det = 1
  for (let col = 0; col < 4; col++) {
    let piv = col
    let best = Math.abs(a[col * 4 + col]!)
    for (let row = col + 1; row < 4; row++) {
      const av = Math.abs(a[row * 4 + col]!)
      if (av > best) {
        best = av
        piv = row
      }
    }
    if (piv !== col) {
      for (let c = 0; c < 4; c++) {
        const tmpA = a[col * 4 + c]!
        a[col * 4 + c] = a[piv * 4 + c]!
        a[piv * 4 + c] = tmpA
        const tmpI = inv[col * 4 + c]!
        inv[col * 4 + c] = inv[piv * 4 + c]!
        inv[piv * 4 + c] = tmpI
      }
      det = -det
    }
    const diag = a[col * 4 + col]!
    det *= diag
    const invDiag = 1 / diag
    for (let c = 0; c < 4; c++) {
      a[col * 4 + c] = a[col * 4 + c]! * invDiag
      inv[col * 4 + c] = inv[col * 4 + c]! * invDiag
    }
    for (let row = 0; row < 4; row++) {
      if (row === col) continue
      const f = a[row * 4 + col]!
      for (let c = 0; c < 4; c++) {
        a[row * 4 + c] = a[row * 4 + c]! - f * a[col * 4 + c]!
        inv[row * 4 + c] = inv[row * 4 + c]! - f * inv[col * 4 + c]!
      }
    }
  }
  return { inv, det }
}

function heronArea(a: number, b: number, c: number): number {
  const s = 0.5 * (a + b + c)
  return Math.sqrt(Math.max(s * (s - a) * (s - b) * (s - c), 0))
}

const OCT_FACES: readonly (readonly [number, number, number])[] = [
  [2, 4, 6],
  [2, 4, 7],
  [2, 5, 6],
  [2, 5, 7],
  [3, 4, 6],
  [3, 4, 7],
  [3, 5, 6],
  [3, 5, 7],
]

export const DEFAULT_EPRL_PHI_V: readonly number[] = [1.4, -1.4, 0.2, -0.2, 0.1, -0.1, 0.0, 0.0]
export const DEFAULT_EPRL_MASS = 0.35

interface OctStarEval {
  readonly totalVol4: number
  readonly hingeArea: number
  readonly hingeDeficit: number
  readonly sRegge: number
  readonly sMatter: number
}

const OCT_D_CANON = new Float64Array(25)
const OCT_G4 = new Float64Array(16)
const OCT_A4 = new Float64Array(16)
const OCT_INV4 = new Float64Array(16)
const OCT_Q5 = new Float64Array(25)
const OCT_DIHEDRAL = new Float64Array(25)
const OCT_INT_THETA = new Float64Array(8)
const OCT_BND_SUM = new Float64Array(512)
const OCT_BND_SEEN = new Uint8Array(512)
const OCT_EDGE_W = new Float64Array(64)

function simplex4GeometryScratch(
  d: Float64Array,
): { vol4: number; dihedral: Float64Array; qMat: Float64Array } {
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      const d0a = d[a + 1]!
      const d0b = d[b + 1]!
      const dab = d[(a + 1) * 5 + (b + 1)]!
      OCT_G4[a * 4 + b] = 0.5 * (d0a * d0a + d0b * d0b - dab * dab)
    }
  }
  OCT_A4.set(OCT_G4)
  OCT_INV4.fill(0)
  OCT_INV4[0] = 1
  OCT_INV4[5] = 1
  OCT_INV4[10] = 1
  OCT_INV4[15] = 1
  let det = 1
  for (let col = 0; col < 4; col++) {
    let piv = col
    let best = Math.abs(OCT_A4[col * 4 + col]!)
    for (let row = col + 1; row < 4; row++) {
      const av = Math.abs(OCT_A4[row * 4 + col]!)
      if (av > best) {
        best = av
        piv = row
      }
    }
    if (piv !== col) {
      for (let c = 0; c < 4; c++) {
        const tmpA = OCT_A4[col * 4 + c]!
        OCT_A4[col * 4 + c] = OCT_A4[piv * 4 + c]!
        OCT_A4[piv * 4 + c] = tmpA
        const tmpI = OCT_INV4[col * 4 + c]!
        OCT_INV4[col * 4 + c] = OCT_INV4[piv * 4 + c]!
        OCT_INV4[piv * 4 + c] = tmpI
      }
      det = -det
    }
    const diag = OCT_A4[col * 4 + col]!
    det *= diag
    const invDiag = 1 / diag
    for (let c = 0; c < 4; c++) {
      OCT_A4[col * 4 + c] = OCT_A4[col * 4 + c]! * invDiag
      OCT_INV4[col * 4 + c] = OCT_INV4[col * 4 + c]! * invDiag
    }
    for (let row = 0; row < 4; row++) {
      if (row === col) continue
      const f = OCT_A4[row * 4 + col]!
      for (let c = 0; c < 4; c++) {
        OCT_A4[row * 4 + c] = OCT_A4[row * 4 + c]! - f * OCT_A4[col * 4 + c]!
        OCT_INV4[row * 4 + c] = OCT_INV4[row * 4 + c]! - f * OCT_INV4[col * 4 + c]!
      }
    }
  }
  const vol4 = Math.sqrt(Math.max(det, 0)) / 24
  let s00 = 0
  for (let a = 0; a < 4; a++) {
    let rowSum = 0
    for (let b = 0; b < 4; b++) {
      const mv = OCT_INV4[a * 4 + b]!
      OCT_Q5[(a + 1) * 5 + (b + 1)] = mv
      rowSum += mv
      s00 += mv
    }
    OCT_Q5[a + 1] = -rowSum
    OCT_Q5[(a + 1) * 5] = -rowSum
  }
  OCT_Q5[0] = s00
  OCT_DIHEDRAL.fill(0)
  for (let i = 0; i < 5; i++) {
    for (let j = i + 1; j < 5; j++) {
      const cosT = Math.max(
        -1,
        Math.min(1, -OCT_Q5[i * 5 + j]! / Math.sqrt(OCT_Q5[i * 5 + i]! * OCT_Q5[j * 5 + j]!)),
      )
      const th = Math.acos(cosT)
      OCT_DIHEDRAL[i * 5 + j] = th
      OCT_DIHEDRAL[j * 5 + i] = th
    }
  }
  return { vol4, dihedral: OCT_DIHEDRAL, qMat: OCT_Q5 }
}

function checkP1FemConstantGradientErr(): number {
  const grad: readonly [number, number, number, number] = [1.3, -0.7, 0.5, 1.1]
  const gradSq = grad[0] * grad[0] + grad[1] * grad[1] + grad[2] * grad[2] + grad[3] * grad[3]
  const invS2 = 1 / Math.SQRT2
  const simplices: readonly (readonly (readonly [number, number, number, number])[])[] = [
    [
      [0.0, 0.0, 0.0, 0.0],
      [1.1, 0.2, -0.1, 0.3],
      [0.1, 1.3, 0.2, -0.2],
      [-0.2, 0.1, 0.9, 0.4],
      [0.3, -0.1, 0.2, 1.2],
    ],
    [
      [0.0, 0.0, 0.0, invS2],
      [0.0, 0.0, 0.0, -invS2],
      [1.0, 0.0, 0.0, 0.0],
      [0.0, 1.0, 0.0, 0.0],
      [0.0, 0.0, 1.0, 0.0],
    ],
  ]

  const dBuf = new Float64Array(25)
  const phi = new Float64Array(5)
  let maxErr = 0
  for (const verts of simplices) {
    dBuf.fill(0)
    for (let i = 0; i < 5; i++) {
      const vi = verts[i]!
      phi[i] = grad[0] * vi[0] + grad[1] * vi[1] + grad[2] * vi[2] + grad[3] * vi[3]
      for (let j = i + 1; j < 5; j++) {
        const vj = verts[j]!
        let dist2 = 0
        for (let c = 0; c < 4; c++) {
          const df = vi[c]! - vj[c]!
          dist2 += df * df
        }
        const dist = Math.sqrt(dist2)
        dBuf[i * 5 + j] = dist
        dBuf[j * 5 + i] = dist
      }
    }
    const geom = simplex4GeometryScratch(dBuf)
    let sFem = 0
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) {
        const wIj = -geom.vol4 * geom.qMat[i * 5 + j]!
        const diff = phi[i]! - phi[j]!
        sFem += 0.5 * wIj * diff * diff
      }
    }
    const sExact = 0.5 * geom.vol4 * gradSq
    const err = Math.abs(sFem - sExact)
    if (err > maxErr) maxErr = err
  }
  return maxErr
}

function evalOctStar(lInt: number, phiV: readonly number[], mScalar: number): OctStarEval {
  const lSpoke = Math.sqrt(1.5)
  const lOct = Math.sqrt(2.0)

  OCT_D_CANON[0] = 0
  OCT_D_CANON[1] = lInt
  OCT_D_CANON[2] = lSpoke
  OCT_D_CANON[3] = lSpoke
  OCT_D_CANON[4] = lSpoke
  OCT_D_CANON[5] = lInt
  OCT_D_CANON[6] = 0
  OCT_D_CANON[7] = lSpoke
  OCT_D_CANON[8] = lSpoke
  OCT_D_CANON[9] = lSpoke
  OCT_D_CANON[10] = lSpoke
  OCT_D_CANON[11] = lSpoke
  OCT_D_CANON[12] = 0
  OCT_D_CANON[13] = lOct
  OCT_D_CANON[14] = lOct
  OCT_D_CANON[15] = lSpoke
  OCT_D_CANON[16] = lSpoke
  OCT_D_CANON[17] = lOct
  OCT_D_CANON[18] = 0
  OCT_D_CANON[19] = lOct
  OCT_D_CANON[20] = lSpoke
  OCT_D_CANON[21] = lSpoke
  OCT_D_CANON[22] = lOct
  OCT_D_CANON[23] = lOct
  OCT_D_CANON[24] = 0
  const geom = simplex4GeometryScratch(OCT_D_CANON)
  const totalVol4 = 8 * geom.vol4

  const intThetaSum = OCT_INT_THETA
  const bndTriSum = OCT_BND_SUM
  const bndTriSeen = OCT_BND_SEEN
  const edgeWeight = OCT_EDGE_W
  intThetaSum.fill(0)
  bndTriSum.fill(0)
  bndTriSeen.fill(0)
  edgeWeight.fill(0)
  let massAction = 0

  const edgeLen = (u: number, v: number): number => {
    if (u === v) return 0
    if ((u === 0 && v === 1) || (u === 1 && v === 0)) return lInt
    if (u < 2 || v < 2) return lSpoke
    return lOct
  }

  for (const face of OCT_FACES) {
    const verts = [0, 1, face[0], face[1], face[2]]
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) {
        const th = geom.dihedral[i * 5 + j]!
        let t0 = 0
        let t1 = 0
        let t2 = 0
        let idx = 0
        for (let m = 0; m < 5; m++) {
          if (m !== i && m !== j) {
            if (idx === 0) t0 = verts[m]!
            else if (idx === 1) t1 = verts[m]!
            else t2 = verts[m]!
            idx++
          }
        }
        if (t0 > t1) {
          const tmp = t0
          t0 = t1
          t1 = tmp
        }
        if (t1 > t2) {
          const tmp = t1
          t1 = t2
          t2 = tmp
        }
        if (t0 > t1) {
          const tmp = t0
          t0 = t1
          t1 = tmp
        }
        if (t0 === 0 && t1 === 1) {
          intThetaSum[t2] = intThetaSum[t2]! + th
        } else {
          const key = (t0 * 8 + t1) * 8 + t2
          bndTriSum[key] = bndTriSum[key]! + th
          bndTriSeen[key] = 1
        }
        const vi = verts[i]!
        const vj = verts[j]!
        const u = vi < vj ? vi : vj
        const v = vi < vj ? vj : vi
        edgeWeight[u * 8 + v] = edgeWeight[u * 8 + v]! - geom.vol4 * geom.qMat[i * 5 + j]!
      }
    }
    const phiBar =
      0.2 *
      (phiV[verts[0]!]! +
        phiV[verts[1]!]! +
        phiV[verts[2]!]! +
        phiV[verts[3]!]! +
        phiV[verts[4]!]!)
    massAction += 0.5 * geom.vol4 * mScalar * mScalar * phiBar * phiBar
  }

  const hingeArea = heronArea(lInt, lSpoke, lSpoke)
  let sRegge = 0
  for (let v = 2; v < 8; v++) {
    sRegge += hingeArea * (2 * PI - intThetaSum[v]!)
  }
  for (let a = 0; a < 8; a++) {
    for (let b = a + 1; b < 8; b++) {
      for (let c = b + 1; c < 8; c++) {
        const key = (a * 8 + b) * 8 + c
        if (bndTriSeen[key] === 1) {
          const aB = heronArea(edgeLen(a, b), edgeLen(b, c), edgeLen(c, a))
          sRegge += aB * (PI - bndTriSum[key]!)
        }
      }
    }
  }

  let kinAction = 0
  for (let u = 0; u < 8; u++) {
    for (let v = u + 1; v < 8; v++) {
      const w = edgeWeight[u * 8 + v]!
      if (w !== 0) {
        const diff = phiV[u]! - phiV[v]!
        kinAction += 0.5 * w * diff * diff
      }
    }
  }

  return {
    totalVol4,
    hingeArea,
    hingeDeficit: 2 * PI - intThetaSum[2]!,
    sRegge,
    sMatter: kinAction + massAction,
  }
}

function derivC6(f: (x: number) => number, x: number, h: number): number {
  return (
    (-f(x - 3 * h) +
      9 * f(x - 2 * h) -
      45 * f(x - h) +
      45 * f(x + h) -
      9 * f(x + 2 * h) +
      f(x + 3 * h)) /
    (60 * h)
  )
}

function deriv2C4(f: (x: number) => number, x: number, h: number): number {
  return (
    (-f(x + 2 * h) + 16 * f(x + h) - 30 * f(x) + 16 * f(x - h) - f(x - 2 * h)) / (12 * h * h)
  )
}

export interface EprlCouplingRow {
  readonly gVal: number
  readonly couplingFactor: number
  readonly lSaddle: number
  readonly deficitEps: number
  readonly dAreaDl: number
  readonly dSMatterDl: number
  readonly einsteinReggeResidual: number
  readonly schlafliResidual: number
  readonly totalVol4: number
}

export interface EprlScaleRow {
  readonly lambdaScale: number
  readonly globalAmpAbs: number
  readonly fresnelRatio: number
  readonly winAmpSaddle: number
  readonly winAmpFlat: number
  readonly winAmpHalfCoupling: number
  readonly winAmpWrongSign: number
  readonly flatSuppressionRatio: number
  readonly halfCouplingSuppressionRatio: number
  readonly wrongSignSuppressionRatio: number
  readonly peakLEstimate: number
  readonly peakLError: number
  readonly cosineSectorSaddleAmp: number
  readonly cosineSectorMirrorAmp: number
}

export interface PositiveLambdaControl {
  readonly edgeLength: number
  readonly gVal: number
  readonly mScalar: number
  readonly lambdaCc: number
  readonly vol4: number
  readonly dVol4Dl: number
  readonly hingeArea: number
  readonly dAreaDl: number
  readonly dSMatterDl: number
  readonly deficitEpsPhysical: number
  readonly deficitEpsAntiGravity: number
  readonly reggeRicciScalar: number
  readonly exactDeSitterRicci: number
  readonly deSitterRicciErr: number
}

export interface Part2MatterCoupledEprlReport {
  readonly lFlat: number
  readonly flatDeficitErr: number
  readonly p1FemConstantGradientErr: number
  readonly schlafliIdentityMaxErr: number
  readonly positiveLambdaControl: PositiveLambdaControl
  readonly gScan: readonly EprlCouplingRow[]
  readonly canonicalG: number
  readonly canonicalSaddle: EprlCouplingRow
  readonly halfCoupling4PiSaddle: EprlCouplingRow
  readonly halfCouplingResidualInTrue8PiEq: number
  readonly wrongSignMinus8PiSaddle: EprlCouplingRow
  readonly wrongSignResidualInTrue8PiEq: number
  readonly eprlScaleLadder: readonly EprlScaleRow[]
  readonly deficitLinearityR2: number
}

export function evalPositiveLambdaRegular4SimplexControl(
  gVal: number,
  mScalar: number,
  l0: number,
): PositiveLambdaControl {
  const dBuf = new Float64Array(25)
  const regVol4 = (l: number): number => {
    dBuf.fill(l)
    for (let i = 0; i < 5; i++) dBuf[i * 5 + i] = 0
    return simplex4GeometryScratch(dBuf).vol4
  }
  const regArea = (l: number): number => heronArea(l, l, l)
  const h = 1e-2
  const vol4 = regVol4(l0)
  const dVol4Dl = derivC6(regVol4, l0, h)
  const hingeArea = regArea(l0)
  const dAreaDl = derivC6(regArea, l0, h)
  const dSMatterDl = 0.5 * mScalar * mScalar * dVol4Dl
  const kappa = 8 * PI * gVal
  const deficitEpsPhysical = (kappa * dSMatterDl) / (10 * dAreaDl)
  const deficitEpsAntiGravity = (-kappa * dSMatterDl) / (10 * dAreaDl)
  const lambdaCc = 4 * PI * gVal * mScalar * mScalar
  const reggeRicciScalar = (2 * 10 * hingeArea * deficitEpsPhysical) / vol4
  const exactDeSitterRicci = 4 * lambdaCc
  const deSitterRicciErr = Math.abs(reggeRicciScalar - exactDeSitterRicci)

  return {
    edgeLength: l0,
    gVal,
    mScalar,
    lambdaCc,
    vol4,
    dVol4Dl,
    hingeArea,
    dAreaDl,
    dSMatterDl,
    deficitEpsPhysical,
    deficitEpsAntiGravity,
    reggeRicciScalar,
    exactDeSitterRicci,
    deSitterRicciErr,
  }
}

export function solveEprlSaddle(
  coupling: number,
  phiV: readonly number[] = DEFAULT_EPRL_PHI_V,
  mScalar = DEFAULT_EPRL_MASS,
): EprlCouplingRow {
  let l = Math.SQRT2
  const h = 1e-3
  for (let iter = 0; iter < 30; iter++) {
    const ev = evalOctStar(l, phiV, mScalar)
    const daDl = derivC6((x) => evalOctStar(x, phiV, mScalar).hingeArea, l, h)
    const dsmDl = derivC6((x) => evalOctStar(x, phiV, mScalar).sMatter, l, h)
    const fVal = 6 * daDl * ev.hingeDeficit - coupling * dsmDl
    if (Math.abs(fVal) < 1e-14) break
    const dfDl = derivC6(
      (x) => {
        const ex = evalOctStar(x, phiV, mScalar)
        const dax = derivC6((y) => evalOctStar(y, phiV, mScalar).hingeArea, x, h)
        const dsmx = derivC6((y) => evalOctStar(y, phiV, mScalar).sMatter, x, h)
        return 6 * dax * ex.hingeDeficit - coupling * dsmx
      },
      l,
      h,
    )
    l = Math.max(0.85, Math.min(1.70, l - fVal / dfDl))
  }

  const ev = evalOctStar(l, phiV, mScalar)
  const hSch = 3e-3
  const daDl = derivC6((x) => evalOctStar(x, phiV, mScalar).hingeArea, l, hSch)
  const dsmDl = derivC6((x) => evalOctStar(x, phiV, mScalar).sMatter, l, hSch)
  const dsReggeDl = derivC6((x) => evalOctStar(x, phiV, mScalar).sRegge, l, hSch)
  const schlafliResidual = Math.abs(dsReggeDl - 6 * daDl * ev.hingeDeficit)
  const einsteinReggeResidual = Math.abs(6 * daDl * ev.hingeDeficit - coupling * dsmDl)

  return {
    gVal: coupling / (8 * PI),
    couplingFactor: coupling,
    lSaddle: l,
    deficitEps: ev.hingeDeficit,
    dAreaDl: daDl,
    dSMatterDl: dsmDl,
    einsteinReggeResidual,
    schlafliResidual,
    totalVol4: ev.totalVol4,
  }
}

export function eprlWindowedAmp(
  lambda: number,
  lProbe: number,
  wSigma: number,
  coupling: number,
  phiV: readonly number[] = DEFAULT_EPRL_PHI_V,
  mScalar = DEFAULT_EPRL_MASS,
  nPanels = 240,
  bothOrientations = false,
): number {
  const halfSpan = Math.min(6.5 * wSigma, 0.28)
  const a = Math.max(lProbe - halfSpan, 0.85)
  const b = Math.min(lProbe + halfSpan, 1.75)
  const n = nPanels % 2 === 0 ? nPanels : nPanels + 1
  const dx = (b - a) / n
  const inv2w2 = 1 / (2 * wSigma * wSigma)
  const norm = 1 / (Math.sqrt(2 * PI) * wSigma)

  let re = 0
  let im = 0
  for (let i = 0; i <= n; i++) {
    const l = a + i * dx
    const wt = i === 0 || i === n ? 1 : i % 2 === 1 ? 4 : 2
    const env = norm * Math.exp(-(l - lProbe) * (l - lProbe) * inv2w2)
    const ev = evalOctStar(l, phiV, mScalar)
    const phPlus = lambda * (ev.sRegge - coupling * ev.sMatter)
    if (bothOrientations) {
      const phMinus = lambda * (-ev.sRegge - coupling * ev.sMatter)
      re += wt * env * 0.5 * (Math.cos(phPlus) + Math.cos(phMinus))
      im += wt * env * 0.5 * (Math.sin(phPlus) + Math.sin(phMinus))
    } else {
      re += wt * env * Math.cos(phPlus)
      im += wt * env * Math.sin(phPlus)
    }
  }
  re *= dx / 3
  im *= dx / 3
  return Math.hypot(re, im)
}

function eprlGlobalAmp(
  lambda: number,
  lCenter: number,
  coupling: number,
  phiV: readonly number[],
  mScalar: number,
  nPanels: number,
): number {
  const a = Math.max(lCenter - 0.25, 0.85)
  const b = Math.min(lCenter + 0.25, 1.76)
  const n = nPanels % 2 === 0 ? nPanels : nPanels + 1
  const dx = (b - a) / n
  let re = 0
  let im = 0
  for (let i = 0; i <= n; i++) {
    const l = a + i * dx
    const wt = i === 0 || i === n ? 1 : i % 2 === 1 ? 4 : 2
    const u = (l - lCenter) / 0.14
    const u2 = u * u
    const env = Math.exp(-(u2 * u2 * u2))
    const ev = evalOctStar(l, phiV, mScalar)
    const ph = lambda * (ev.sRegge - coupling * ev.sMatter)
    re += wt * env * Math.cos(ph)
    im += wt * env * Math.sin(ph)
  }
  re *= dx / 3
  im *= dx / 3
  return Math.hypot(re, im)
}

export function runPart2MatterCoupledEprl(mode: RunMode): Part2MatterCoupledEprlReport {
  const phiV = DEFAULT_EPRL_PHI_V
  const mScalar = DEFAULT_EPRL_MASS
  const lFlat = Math.SQRT2
  const flatDeficitErr = Math.abs(evalOctStar(lFlat, phiV, mScalar).hingeDeficit)
  const p1FemConstantGradientErr = checkP1FemConstantGradientErr()
  const positiveLambdaControl = evalPositiveLambdaRegular4SimplexControl(0.05, 0.80, 1.0)

  const gValues = [0.0, 0.0015, 0.003, 0.006, 0.009]
  const gScan: EprlCouplingRow[] = []
  let maxSchlafli = 0
  for (const gv of gValues) {
    const row = solveEprlSaddle(8 * PI * gv, phiV, mScalar)
    if (row.schlafliResidual > maxSchlafli) maxSchlafli = row.schlafliResidual
    gScan.push(row)
  }

  let meanG = 0
  let meanE = 0
  for (const r of gScan) {
    meanG += r.gVal
    meanE += r.deficitEps
  }
  meanG /= gScan.length
  meanE /= gScan.length
  let sgg = 0
  let sge = 0
  let see = 0
  for (const r of gScan) {
    const dg = r.gVal - meanG
    const de = r.deficitEps - meanE
    sgg += dg * dg
    sge += dg * de
    see += de * de
  }
  const deficitLinearityR2 = (sge * sge) / (sgg * see)

  const canonicalG = 0.006
  const canonicalCoupling = 8 * PI * canonicalG
  const canonicalSaddle = solveEprlSaddle(canonicalCoupling, phiV, mScalar)
  const halfCoupling4PiSaddle = solveEprlSaddle(4 * PI * canonicalG, phiV, mScalar)
  const wrongSignMinus8PiSaddle = solveEprlSaddle(-8 * PI * canonicalG, phiV, mScalar)

  const halfCouplingResidualInTrue8PiEq = Math.abs(
    6 * halfCoupling4PiSaddle.dAreaDl * halfCoupling4PiSaddle.deficitEps -
      canonicalCoupling * halfCoupling4PiSaddle.dSMatterDl,
  )
  const wrongSignResidualInTrue8PiEq = Math.abs(
    6 * wrongSignMinus8PiSaddle.dAreaDl * wrongSignMinus8PiSaddle.deficitEps -
      canonicalCoupling * wrongSignMinus8PiSaddle.dSMatterDl,
  )

  const sTotD2 = deriv2C4(
    (x) => {
      const ex = evalOctStar(x, phiV, mScalar)
      return ex.sRegge - canonicalCoupling * ex.sMatter
    },
    canonicalSaddle.lSaddle,
    5e-3,
  )

  const lambdas = mode === 'smoke' ? [100, 400, 1600] : [100, 400, 1600, 3600]
  const eprlScaleLadder: EprlScaleRow[] = []
  for (const lam of lambdas) {
    const nQuad = Math.min(1800, Math.max(240, Math.trunc(lam * 1.2)))
    const globalAmpAbs = eprlGlobalAmp(
      lam,
      canonicalSaddle.lSaddle,
      canonicalCoupling,
      phiV,
      mScalar,
      nQuad,
    )
    const fresnelPred = Math.sqrt((2 * PI) / (lam * Math.abs(sTotD2)))
    const fresnelRatio = globalAmpAbs / fresnelPred

    const wSigma = 0.5 / Math.sqrt(lam)
    const nWin = Math.min(720, Math.max(160, Math.trunc(lam * 0.5)))
    const winAmpSaddle = eprlWindowedAmp(
      lam,
      canonicalSaddle.lSaddle,
      wSigma,
      canonicalCoupling,
      phiV,
      mScalar,
      nWin,
      false,
    )
    const winAmpFlat = eprlWindowedAmp(
      lam,
      lFlat,
      wSigma,
      canonicalCoupling,
      phiV,
      mScalar,
      nWin,
      false,
    )
    const winAmpHalfCoupling = eprlWindowedAmp(
      lam,
      halfCoupling4PiSaddle.lSaddle,
      wSigma,
      canonicalCoupling,
      phiV,
      mScalar,
      nWin,
      false,
    )
    const winAmpWrongSign = eprlWindowedAmp(
      lam,
      wrongSignMinus8PiSaddle.lSaddle,
      wSigma,
      canonicalCoupling,
      phiV,
      mScalar,
      nWin,
      false,
    )

    let lo = canonicalSaddle.lSaddle - 0.04
    let hi = canonicalSaddle.lSaddle + 0.04
    const phiG = 0.5 * (Math.sqrt(5) - 1)
    let x1 = hi - phiG * (hi - lo)
    let x2 = lo + phiG * (hi - lo)
    let f1 = eprlWindowedAmp(lam, x1, wSigma, canonicalCoupling, phiV, mScalar, nWin, false)
    let f2 = eprlWindowedAmp(lam, x2, wSigma, canonicalCoupling, phiV, mScalar, nWin, false)
    for (let it = 0; it < 24; it++) {
      if (f1 < f2) {
        lo = x1
        x1 = x2
        f1 = f2
        x2 = lo + phiG * (hi - lo)
        f2 = eprlWindowedAmp(lam, x2, wSigma, canonicalCoupling, phiV, mScalar, nWin, false)
      } else {
        hi = x2
        x2 = x1
        f2 = f1
        x1 = hi - phiG * (hi - lo)
        f1 = eprlWindowedAmp(lam, x1, wSigma, canonicalCoupling, phiV, mScalar, nWin, false)
      }
    }
    const peakLEstimate = 0.5 * (lo + hi)
    const peakLError = Math.abs(peakLEstimate - canonicalSaddle.lSaddle)

    const cosineSectorSaddleAmp = eprlWindowedAmp(
      lam,
      canonicalSaddle.lSaddle,
      wSigma,
      canonicalCoupling,
      phiV,
      mScalar,
      nWin,
      true,
    )
    const cosineSectorMirrorAmp = eprlWindowedAmp(
      lam,
      wrongSignMinus8PiSaddle.lSaddle,
      wSigma,
      canonicalCoupling,
      phiV,
      mScalar,
      nWin,
      true,
    )

    eprlScaleLadder.push({
      lambdaScale: lam,
      globalAmpAbs,
      fresnelRatio,
      winAmpSaddle,
      winAmpFlat,
      winAmpHalfCoupling,
      winAmpWrongSign,
      flatSuppressionRatio: winAmpFlat / Math.max(winAmpSaddle, 1e-30),
      halfCouplingSuppressionRatio: winAmpHalfCoupling / Math.max(winAmpSaddle, 1e-30),
      wrongSignSuppressionRatio: winAmpWrongSign / Math.max(winAmpSaddle, 1e-30),
      peakLEstimate,
      peakLError,
      cosineSectorSaddleAmp,
      cosineSectorMirrorAmp,
    })
  }

  return {
    lFlat,
    flatDeficitErr,
    p1FemConstantGradientErr,
    schlafliIdentityMaxErr: maxSchlafli,
    positiveLambdaControl,
    gScan,
    canonicalG,
    canonicalSaddle,
    halfCoupling4PiSaddle,
    halfCouplingResidualInTrue8PiEq,
    wrongSignMinus8PiSaddle,
    wrongSignResidualInTrue8PiEq,
    eprlScaleLadder,
    deficitLinearityR2,
  }
}

// =================================================================================================
// PART 3: ISOTROPIC CONTINUUM-LAPLACIAN SPECTRAL OVERLAP a_1(R) + a_2(R^2, C^2, E_4) & 1-LOOP RG
// =================================================================================================
//
// Captures the isotropic O(a^2) D_4 limit on curved manifolds via Lichnerowicz's identity
// (-nabla^2 = D_slash^2 - R/4) using the isotropic continuum-Laplacian spectral Wilson kernel
// w_d4 = (a / 2) (lambda^2 - R / 4), without constructing a curved D_4 lattice discretization (Tier C).

function overlapModeSqAndGwErr(
  lam: number,
  rCurv: number,
  m0: number,
  aLat: number,
): { muSq: number; gwErr: number } {
  if (aLat === 0) return { muSq: lam * lam, gwErr: 0 }
  const m0Phys = m0 / aLat
  const lam2 = lam * lam
  const wD4 = 0.5 * aLat * (lam2 - 0.25 * rCurv)
  const mEff = wD4 - m0Phys
  const eNorm = Math.hypot(mEff, lam)
  const s00 = mEff / eNorm
  const s01 = lam / eNorm
  const s10 = lam / eNorm
  const s11 = -mEff / eNorm
  const d00 = 1 + s00
  const d01 = s01
  const d10 = -s10
  const d11 = 1 - s11
  const lhs00 = 2 * d00
  const lhs11 = -2 * d11
  const rhs00 = d00 * d00 - d01 * d10
  const rhs01 = d00 * d01 - d01 * d11
  const rhs10 = d10 * d00 - d11 * d10
  const rhs11 = d10 * d01 - d11 * d11
  const gwErr = Math.sqrt(
    (lhs00 - rhs00) * (lhs00 - rhs00) +
      rhs01 * rhs01 +
      rhs10 * rhs10 +
      (lhs11 - rhs11) * (lhs11 - rhs11),
  )
  const muSq =
    mEff < 0
      ? 2 * m0Phys * m0Phys * (lam2 / (eNorm * (eNorm - mEff)))
      : 2 * m0Phys * m0Phys * (1 + mEff / eNorm)
  return { muSq, gwErr }
}

function scalarNormalizedHk(manifold: number, rScalar: number, t: number, xi: number): number {
  if (manifold === 0) {
    const invR2 = rScalar / 12
    const s = t * invR2
    let sum = 0
    for (let l = 0; l < 220; l++) {
      const deg = ((2 * l + 3) * (l + 1) * (l + 2)) / 6
      const eig = (l * (l + 3) + 12 * xi) * invR2
      const term = deg * Math.exp(-t * eig)
      sum += term
      if (l > 20 && term < 1e-18 * sum) break
    }
    return 6 * s * s * sum
  }
  if (manifold === 1) {
    const invR2 = rScalar / 4
    const s = t * invR2
    let s2Sum = 0
    for (let l = 0; l < 220; l++) {
      const deg = 2 * l + 1
      const eig = l * (l + 1) * invR2
      const term = deg * Math.exp(-t * eig)
      s2Sum += term
      if (l > 20 && term < 1e-18 * s2Sum) break
    }
    return s * s * Math.exp(-t * xi * rScalar) * s2Sum * s2Sum
  }
  const invR2 = rScalar / 2
  const s = t * invR2
  let s2Sum = 0
  for (let l = 0; l < 220; l++) {
    const deg = 2 * l + 1
    const eig = l * (l + 1) * invR2
    const term = deg * Math.exp(-t * eig)
    s2Sum += term
    if (l > 20 && term < 1e-18 * s2Sum) break
  }
  return s * Math.exp(-t * xi * rScalar) * s2Sum
}

function overlapNormalizedHk(
  manifold: number,
  rScalar: number,
  t: number,
  m0: number,
  aLat: number,
): { val: number; maxGw: number } {
  let maxGw = 0
  if (manifold === 0) {
    const invR = Math.sqrt(rScalar / 12)
    const s = t * (rScalar / 12)
    let sum = 0
    for (let n = 0; n < 240; n++) {
      const k = n + 2
      const deg = (4 / 3) * k * (k * k - 1)
      const lam = k * invR
      const { muSq, gwErr } = overlapModeSqAndGwErr(lam, rScalar, m0, aLat)
      if (gwErr > maxGw) maxGw = gwErr
      const term = deg * Math.exp(-t * muSq)
      sum += term
      if (n > 20 && term < 1e-18 * sum) break
    }
    return { val: 6 * s * s * sum, maxGw }
  }
  if (manifold === 1) {
    const invR = Math.sqrt(rScalar / 4)
    const s = t * (rScalar / 4)
    let sum = 0
    for (let m1 = 1; m1 <= 150; m1++) {
      let rowSum = 0
      for (let m2 = 1; m2 <= 150; m2++) {
        const lam = Math.sqrt(m1 * m1 + m2 * m2) * invR
        const { muSq, gwErr } = overlapModeSqAndGwErr(lam, rScalar, m0, aLat)
        if (gwErr > maxGw) maxGw = gwErr
        const term = 16 * m1 * m2 * Math.exp(-t * muSq)
        rowSum += term
        if (m2 > 15 && term < 1e-18 * rowSum) break
      }
      sum += rowSum
      if (m1 > 15 && rowSum < 1e-18 * sum) break
    }
    return { val: s * s * sum, maxGw }
  }
  const invR2 = rScalar / 2
  const s = t * invR2
  let sum = 0
  for (let m = 1; m <= 180; m++) {
    const baseSq = m * m * invR2
    let qIntegral = 0
    if (aLat === 0) {
      qIntegral = Math.exp(-t * baseSq) / t
    } else {
      const uMax = 7.0
      const nU = 120
      const du = uMax / nU
      let acc = 0
      for (let iu = 0; iu <= nU; iu++) {
        const u = iu * du
        const q = (u * u) / t
        const lam = Math.sqrt(baseSq + q)
        const { muSq, gwErr } = overlapModeSqAndGwErr(lam, rScalar, m0, aLat)
        if (gwErr > maxGw) maxGw = gwErr
        const wt = iu === 0 || iu === nU ? 1 : iu % 2 === 1 ? 4 : 2
        acc += wt * ((2 * u) / t) * Math.exp(-t * muSq)
      }
      qIntegral = (acc * du) / 3
    }
    const term = 8 * m * qIntegral
    sum += term
    if (m > 20 && term < 1e-18 * sum) break
  }
  return { val: t * s * sum, maxGw }
}

function fitPoly3(xs: readonly [number, number, number, number], ys: readonly number[]): Float64Array {
  const a = new Float64Array(16)
  for (let i = 0; i < 4; i++) {
    const x = xs[i]!
    a[i * 4] = 1
    a[i * 4 + 1] = x
    a[i * 4 + 2] = x * x
    a[i * 4 + 3] = x * x * x
  }
  const { inv } = inv4x4(a)
  const c = new Float64Array(4)
  for (let i = 0; i < 4; i++) {
    let s = 0
    for (let j = 0; j < 4; j++) s += inv[i * 4 + j]! * ys[j]!
    c[i] = s
  }
  return c
}

export interface SeeleyDeWittExtraction {
  readonly label: string
  readonly aLat: number
  readonly m0: number
  readonly tHk: number
  readonly maxGwErr: number
  readonly b0: number
  readonly b1S4: number
  readonly b1S2S2: number
  readonly b1S2T2: number
  readonly b1Mean: number
  readonly b2S4: number
  readonly b2S2S2: number
  readonly b2S2T2: number
  readonly cR: number
  readonly cW: number
  readonly cE: number
  readonly sakharovWeight: number
}

export function extractScalarSeeleyDeWitt(xi: number, label = 'scalar'): SeeleyDeWittExtraction {
  return extractSeeleyDeWittCoeffs(label, 0, 0, 0.25, false, (m, r, t) => ({
    val: scalarNormalizedHk(m, r, t, xi),
    maxGw: 0,
  }))
}

function extractSeeleyDeWittCoeffs(
  label: string,
  aLat: number,
  m0: number,
  tHk: number,
  isFermion: boolean,
  evalFn: (manifold: number, rVal: number, t: number) => { val: number; maxGw: number },
): SeeleyDeWittExtraction {
  const xs: readonly [number, number, number, number] = [0.015, 0.03, 0.045, 0.06]
  const b0M = new Float64Array(3)
  const b1M = new Float64Array(3)
  const b2M = new Float64Array(3)
  let maxGw = 0

  for (let m = 0; m < 3; m++) {
    const ys = [0, 0, 0, 0]
    for (let i = 0; i < 4; i++) {
      const rVal = xs[i]! / tHk
      const res = evalFn(m, rVal, tHk)
      ys[i] = res.val
      if (res.maxGw > maxGw) maxGw = res.maxGw
    }
    const coeffs = fitPoly3(xs, ys)
    b0M[m] = coeffs[0]!
    b1M[m] = coeffs[1]!
    b2M[m] = coeffs[2]!
  }

  const cE = 2 * (b2M[1]! - b2M[2]!)
  const cR = b2M[0]! - (1 / 6) * cE
  const cW = 3 * (b2M[2]! - cR)
  const b1Mean = (b1M[0]! + b1M[1]! + b1M[2]!) / 3
  const sakharovWeight = isFermion ? -3 * b1Mean : 6 * b1Mean

  return {
    label,
    aLat,
    m0,
    tHk,
    maxGwErr: maxGw,
    b0: (b0M[0]! + b0M[1]! + b0M[2]!) / 3,
    b1S4: b1M[0]!,
    b1S2S2: b1M[1]!,
    b1S2T2: b1M[2]!,
    b1Mean,
    b2S4: b2M[0]!,
    b2S2S2: b2M[1]!,
    b2S2T2: b2M[2]!,
    cR,
    cW,
    cE,
    sakharovWeight,
  }
}

export interface RgFlowSummary {
  readonly label: string
  readonly n0: number
  readonly nWeyl: number
  readonly n1: number
  readonly wWeylUsed: number
  readonly cRFermionUsed: number
  readonly cWWeylUsed: number
  readonly nEffSakharov: number
  readonly betaWTotal: number
  readonly tUv: number
  readonly tIr: number
  readonly gUv: number
  readonly invGIr: number
  readonly gIr: number
  readonly alphaWUv: number
  readonly alphaWIr: number
  readonly alphaWAnalyticErr: number
  readonly lambdaWUv: number
  readonly lambdaWIr: number
  readonly alphaRUv: number
  readonly alphaRIr: number
  readonly scalaronMassSqIr: number
}

export function integrateInducedGravityRg(
  label: string,
  n0: number,
  nWeyl: number,
  n1: number,
  wWeyl: number,
  cRFermion: number,
  cWWeyl: number,
  cRScalar: number,
  cWScalar: number,
  betaWSign = 1,
): RgFlowSummary {
  const nEff = n0 + nWeyl * wWeyl - 4 * n1
  const betaWRaw = 133 / 20 + n0 * cWScalar + nWeyl * cWWeyl + n1 * 0.1
  const betaW = betaWSign * betaWRaw
  const bGrav = 46 / 3
  const inv16pi2 = 1 / (16 * PI * PI)

  const tUv = 0
  const tIr = -4 * Math.LN10
  const nSteps = 400
  const dt = (tIr - tUv) / nSteps

  let invG = 1.0
  let aw = 2.0
  let ar = 0.5
  const gUv = 1 / invG
  const awUv = aw
  const arUv = ar

  const rhs = (t: number, invGv: number, awV: number, arV: number): [number, number, number] => {
    const mu2 = Math.exp(2 * t)
    const daw = betaW * inv16pi2
    const rRatio = arV / awV
    const dar =
      (-2.5 * rRatio * rRatio -
        2.5 * rRatio -
        5 / 36 -
        n0 * cRScalar -
        nWeyl * cRFermion) *
      inv16pi2
    const f2Sq = 1 / (2 * awV)
    const f0Sq = 1 / (6 * arV)
    const hdAnom = ((5 / 3) * f2Sq + (5 / 6) * f0Sq) * inv16pi2
    const dinvG = ((bGrav - nEff) / (6 * PI)) * mu2 - hdAnom * invGv
    return [dinvG, daw, dar]
  }

  let t = tUv
  for (let step = 0; step < nSteps; step++) {
    const [k1g, k1w, k1r] = rhs(t, invG, aw, ar)
    const [k2g, k2w, k2r] = rhs(
      t + 0.5 * dt,
      invG + 0.5 * dt * k1g,
      aw + 0.5 * dt * k1w,
      ar + 0.5 * dt * k1r,
    )
    const [k3g, k3w, k3r] = rhs(
      t + 0.5 * dt,
      invG + 0.5 * dt * k2g,
      aw + 0.5 * dt * k2w,
      ar + 0.5 * dt * k2r,
    )
    const [k4g, k4w, k4r] = rhs(t + dt, invG + dt * k3g, aw + dt * k3w, ar + dt * k3r)
    invG += (dt / 6) * (k1g + 2 * k2g + 2 * k3g + k4g)
    aw += (dt / 6) * (k1w + 2 * k2w + 2 * k3w + k4w)
    ar += (dt / 6) * (k1r + 2 * k2r + 2 * k3r + k4r)
    t += dt
  }

  const awExact = awUv + betaW * inv16pi2 * (tIr - tUv)
  const gIr = 1 / invG
  const scalaronMassSqIr = 1 / (96 * PI * gIr * ar)

  return {
    label,
    n0,
    nWeyl,
    n1,
    wWeylUsed: wWeyl,
    cRFermionUsed: cRFermion,
    cWWeylUsed: cWWeyl,
    nEffSakharov: nEff,
    betaWTotal: betaW,
    tUv,
    tIr,
    gUv,
    invGIr: invG,
    gIr,
    alphaWUv: awUv,
    alphaWIr: aw,
    alphaWAnalyticErr: Math.abs(aw - awExact),
    lambdaWUv: 1 / (2 * awUv),
    lambdaWIr: 1 / (2 * aw),
    alphaRUv: arUv,
    alphaRIr: ar,
    scalaronMassSqIr,
  }
}

export interface Part3CurvedOverlapRgReport {
  readonly scalarMinimal: SeeleyDeWittExtraction
  readonly scalarConformal: SeeleyDeWittExtraction
  readonly overlapContinuumA0: SeeleyDeWittExtraction
  readonly overlapD4Scan: readonly SeeleyDeWittExtraction[]
  readonly rgSmContinuum: RgFlowSummary
  readonly rgSmD4FiniteA: RgFlowSummary
  readonly rgSpin10_220HContinuum: RgFlowSummary
  readonly rgSpin10_220HD4FiniteA: RgFlowSummary
  readonly uvDiscretizationGIrRelShiftSpin10: number
  readonly uvDiscretizationAlphaRIrRelShiftSpin10: number
}

export function runPart3CurvedOverlapAndRg(mode: RunMode): Part3CurvedOverlapRgReport {
  const tHk = 0.25
  const m0 = 1.0

  const scalarMinimal = extractScalarSeeleyDeWitt(0.0, 'scalar_minimal_xi0')
  const scalarConformal = extractScalarSeeleyDeWitt(1 / 6, 'scalar_conformal_xi1_6')
  const overlapContinuumA0 = extractSeeleyDeWittCoeffs(
    'overlap_continuum_a0',
    0.0,
    m0,
    tHk,
    true,
    (m, r, t) => overlapNormalizedHk(m, r, t, m0, 0.0),
  )

  const aValues = mode === 'smoke' ? [0.04, 0.08] : [0.04, 0.08, 0.12]
  const overlapD4Scan: SeeleyDeWittExtraction[] = []
  for (const aVal of aValues) {
    overlapD4Scan.push(
      extractSeeleyDeWittCoeffs(
        `overlap_d4_a_${aVal.toFixed(2)}`,
        aVal,
        m0,
        tHk,
        true,
        (m, r, t) => overlapNormalizedHk(m, r, t, m0, aVal),
      ),
    )
  }

  const d4Ref = overlapD4Scan[1]!
  // Grassmann fermion-loop minus sign applies uniformly to both c_W and c_R (1 Weyl = -1/2 Dirac)
  const cwWeylCont = -0.5 * overlapContinuumA0.cW
  const cwWeylD4 = -0.5 * d4Ref.cW
  const crWeylCont = -0.5 * overlapContinuumA0.cR
  const crWeylD4 = -0.5 * d4Ref.cR

  const rgSmContinuum = integrateInducedGravityRg(
    'SM_continuum_overlap',
    4,
    45,
    12,
    overlapContinuumA0.sakharovWeight,
    crWeylCont,
    cwWeylCont,
    scalarMinimal.cR,
    scalarMinimal.cW,
    1,
  )
  const rgSmD4FiniteA = integrateInducedGravityRg(
    'SM_D4_overlap_a0.08',
    4,
    45,
    12,
    d4Ref.sakharovWeight,
    crWeylD4,
    cwWeylD4,
    scalarMinimal.cR,
    scalarMinimal.cW,
    1,
  )
  const rgSpin10_220HContinuum = integrateInducedGravityRg(
    'Spin10_220H_continuum_overlap',
    220,
    48,
    45,
    overlapContinuumA0.sakharovWeight,
    crWeylCont,
    cwWeylCont,
    scalarMinimal.cR,
    scalarMinimal.cW,
    1,
  )
  const rgSpin10_220HD4FiniteA = integrateInducedGravityRg(
    'Spin10_220H_D4_overlap_a0.08',
    220,
    48,
    45,
    d4Ref.sakharovWeight,
    crWeylD4,
    cwWeylD4,
    scalarMinimal.cR,
    scalarMinimal.cW,
    1,
  )

  const uvDiscretizationGIrRelShiftSpin10 =
    Math.abs(rgSpin10_220HD4FiniteA.gIr - rgSpin10_220HContinuum.gIr) /
    Math.abs(rgSpin10_220HContinuum.gIr)
  const uvDiscretizationAlphaRIrRelShiftSpin10 =
    Math.abs(rgSpin10_220HD4FiniteA.alphaRIr - rgSpin10_220HContinuum.alphaRIr) /
    Math.abs(rgSpin10_220HContinuum.alphaRIr)

  return {
    scalarMinimal,
    scalarConformal,
    overlapContinuumA0,
    overlapD4Scan,
    rgSmContinuum,
    rgSmD4FiniteA,
    rgSpin10_220HContinuum,
    rgSpin10_220HD4FiniteA,
    uvDiscretizationGIrRelShiftSpin10,
    uvDiscretizationAlphaRIrRelShiftSpin10,
  }
}

export interface NonsphericalBssnEprlHeatKernelSuite {
  readonly mode: RunMode
  readonly part1NonsphericalBssn: Part1NonsphericalBssnReport
  readonly part2MatterCoupledEprl: Part2MatterCoupledEprlReport
  readonly part3CurvedOverlapRg: Part3CurvedOverlapRgReport
}

export function runFullNonsphericalBssnEprlHeatKernelSuite(
  mode: RunMode = 'full',
): NonsphericalBssnEprlHeatKernelSuite {
  return {
    mode,
    part1NonsphericalBssn: runPart1NonsphericalBssn(mode),
    part2MatterCoupledEprl: runPart2MatterCoupledEprl(mode),
    part3CurvedOverlapRg: runPart3CurvedOverlapAndRg(mode),
  }
}
