// =================================================================================================
// NON-HIERARCHICAL 5D SU(2) & SU(3) LATTICE MONTE CARLO ON FLAT D_4 x Z, Z^5, AND CURVED {3,3,3,4,3}
// =================================================================================================
//
// Strictly deterministic (zero platform Math.random calls; explicit SplitMix32-seeded 53-bit
// xoshiro128++ sequence), zero external imports, strict TypeScript.
//
// Directly tests the non-hierarchical 5D gauge phase diagram beyond the hierarchical Migdal-Kadanoff
// approximation across six interlocking non-perturbative investigations:
//
//   1. Exact Deterministic Engine Verification (Fail-Closed):
//        - Hybrid Creutz + Kennedy-Pendleton SU(2) heatbath vs exact Bessel ratio I_2(alpha)/I_1(alpha)
//        - SU(2) fundamental-adjoint Metropolis vs exact 64-point Gauss-Legendre 1-plaquette integral
//        - Exact local SU(2) and SU(3) gauge invariance, microcanonical over-relaxation conservation,
//          SU(3) unitarity/determinant preservation, and weak-coupling equipartition on {3,3,3,4,3}
//
//   2. Flat 5D Benchmarks (Periodic Z^5 and D_4 x Z):
//        - Z^5 (L=4, z_plaq=8 squares, rho_Bianchi=2.500): textbook 5D first-order bulk transition
//        - D_4 x Z (L_4=4, L_5=4, rho_Bianchi=3.666): equal-beta bulk transition and continuum-matched
//          (beta_5 = beta_4 / 3) layer-decoupling transition, plus 4D rhombic Wilson loops W(R,T)
//          and Creutz ratio chi(2,2)
//        - Anisotropic Fu-Nielsen layer phase (beta_4, beta_5) separating smooth 4D-layered crossover
//          from 5D first-order bulk ordering
//        - Fundamental-adjoint plane (beta_F, beta_A) testing whether negative beta_A weakens or
//          eliminates the 5D first-order bulk hysteresis on D_4 x Z
//
//   3. Exact Curved 5D {3, 3, 3, 4, 3} Dual 2-Complexes (GL(6, Z) Coxeter Construction):
//        - Exact 32-facet 5-orthoplex cell, 80 3-simplex ridge triangles (<n_a, n_b> = +2),
//          exact plaquette-per-link coordination z_plaq = 5, exact Bianchi ratio rho_Bianchi = 16/9 = 1.778
//        - Closed boundary-free congruence manifolds Q_2 (48 cells, 768 links, 1,280 triangles),
//          V_4 (96 cells, 1,536 links, 2,560 triangles, dim H^1(V_4, Z_2) = 16), and exact 4-fold
//          H^1 flat-cocycle cover V_4^(4) (384 cells, 6,144 links, 10,240 triangles)
//        - Open hyperbolic dual ball B_2 (625 cells, 3,184 links, 3,120 triangles) separating
//          interior bulk triangles (all z_plaq = 5) from outer boundary shell under both free
//          and cold-fixed boundaries, plus embedded 4D horosphere H_0 (121 cells) Wilson loops
//          W_1(P=3, A=1), W_2(P=4, A=2), W_4(P=6, A=4) and perimeter-canceling Creutz ratio chi_horo
//        - Closed embedded 4D hyperbolic {3, 4, 3, 4} mod-3 quotient (90 cells, 1,080 links,
//          2,160 squares, z_plaq = 8, rho_Bianchi = 2.180) as an exact matched-z_plaq control vs Z^5
//
//   4. Non-Hierarchical Branching D_4 Horosphere Star Control (B = 1 vs B = 4):
//        - Directly tests the coordination mechanism separating hierarchical MK bond-moving from
//          the uniform z_plaq = 5 dual complex: raising IR link coordination z_plaq = 8 + B via
//          branching daughter D_4 slices genuinely shifts beta_c downward on the shared IR slice
//
//   5. Non-Hierarchical SU(3) Cabibbo-Marinari Spot-Check:
//        - Direct hot/cold SU(3) comparison across flat D_4 x Z (equal-beta and continuum-matched),
//          closed {3,3,3,4,3} V_4, and open {3,3,3,4,3} B_2 at beta = 1.0, 1.66, 2.5, 4.8, 6.0,
//          7.2, 7.6, and 8.4 directly testing hierarchical MK predictions against full 5D MC.
// =================================================================================================

export const HIERARCHICAL_MK_SU3_FLAT_5D_BETA_C = 4.7976
export const HIERARCHICAL_MK_SU3_BRANCHING_BETA_C_TARGET = 1.66
export const HIERARCHICAL_MK_SU3_33343_B147_BETA_C = 1.04491
export const PHYSICAL_UNIFICATION_G5_SQUARED = (5 * 4 * Math.PI) / 45.13 // 1.3922416...

// =================================================================================================
// SECTION 0. DETERMINISTIC 53-BIT XOSHIRO128++ SEQUENCE (SPLITMIX32 SEEDED)
// =================================================================================================

export class DeterministicSequence {
  private s0: number
  private s1: number
  private s2: number
  private s3: number

  constructor(seed: number) {
    let state = seed >>> 0
    const splitMixNext = (): number => {
      state = (state + 0x9e3779b9) >>> 0
      let z = state
      z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0
      z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0
      return (z ^ (z >>> 16)) >>> 0
    }
    this.s0 = splitMixNext()
    this.s1 = splitMixNext()
    this.s2 = splitMixNext()
    this.s3 = splitMixNext()
    if ((this.s0 | this.s1 | this.s2 | this.s3) === 0) {
      this.s0 = 0x6d2b79f5
    }
  }

  nextUint32(): number {
    const sum = (this.s0 + this.s3) >>> 0
    const rot = ((sum << 7) | (sum >>> 25)) >>> 0
    const result = (rot + this.s0) >>> 0
    const t = (this.s1 << 9) >>> 0

    this.s2 = (this.s2 ^ this.s0) >>> 0
    this.s3 = (this.s3 ^ this.s1) >>> 0
    this.s1 = (this.s1 ^ this.s2) >>> 0
    this.s0 = (this.s0 ^ this.s3) >>> 0
    this.s2 = (this.s2 ^ t) >>> 0
    this.s3 = ((this.s3 << 11) | (this.s3 >>> 21)) >>> 0
    return result
  }

  // Open interval (0, 1) with full 53-bit resolution so Math.log never sees 0.
  nextOpenUnit(): number {
    const hi = this.nextUint32() >>> 5
    const lo = this.nextUint32() >>> 6
    return (hi * 67108864 + lo + 0.5) / 9007199254740992
  }
}

// =================================================================================================
// SECTION 1. EXACT SU(2) QUATERNION & SU(3) MATRIX ENGINE
// =================================================================================================

// SU(2) quaternion convention: U = a0 I + i (a1 sigma_1 + a2 sigma_2 + a3 sigma_3), |a|^2 = 1.
// Multiplication: (a0, a) * (b0, b) = (a0 b0 - a.b, a0 b + b0 a - a x b), (1/2) Tr(U) = a0.

export function sampleSu2HeatbathX0(alpha: number, sequence: DeterministicSequence): number {
  if (alpha < 1e-8) {
    for (;;) {
      const x = 2 * sequence.nextOpenUnit() - 1
      const r = sequence.nextOpenUnit()
      if (r * r <= 1 - x * x) return x
    }
  }
  if (alpha < 1.5) {
    const expNeg2Alpha = Math.exp(-2 * alpha)
    for (;;) {
      const u = sequence.nextOpenUnit()
      const x = 1 + Math.log(u + (1 - u) * expNeg2Alpha) / alpha
      const r = sequence.nextOpenUnit()
      if (x >= -1 && x <= 1 && r * r <= 1 - x * x) return x
    }
  }
  const inv2Alpha = 1 / (2 * alpha)
  for (;;) {
    const r1 = sequence.nextOpenUnit()
    const r2 = sequence.nextOpenUnit()
    const r3 = sequence.nextOpenUnit()
    const c = Math.cos(2 * Math.PI * r2)
    const delta = -inv2Alpha * (Math.log(r1) + c * c * Math.log(r3))
    if (delta > 1) continue
    const r4 = sequence.nextOpenUnit()
    if (r4 * r4 <= 1 - delta) return 1 - 2 * delta
  }
}

function writeHaarRandomSu2(buffer: Float64Array, offset: number, sequence: DeterministicSequence): void {
  const r1 = Math.sqrt(-2 * Math.log(sequence.nextOpenUnit()))
  const ang1 = 2 * Math.PI * sequence.nextOpenUnit()
  const r2 = Math.sqrt(-2 * Math.log(sequence.nextOpenUnit()))
  const ang2 = 2 * Math.PI * sequence.nextOpenUnit()
  const a0 = r1 * Math.cos(ang1)
  const a1 = r1 * Math.sin(ang1)
  const a2 = r2 * Math.cos(ang2)
  const a3 = r2 * Math.sin(ang2)
  const inv = 1 / Math.hypot(a0, a1, a2, a3)
  buffer[offset] = a0 * inv
  buffer[offset + 1] = a1 * inv
  buffer[offset + 2] = a2 * inv
  buffer[offset + 3] = a3 * inv
}

function mulSu2ByEncodedLink(
  a0: number,
  a1: number,
  a2: number,
  a3: number,
  links: Float64Array,
  encodedLink: number,
  output: Float64Array,
): void {
  const offset = (encodedLink >>> 1) * 4
  const b0 = links[offset]!
  const sign = (encodedLink & 1) === 0 ? 1 : -1
  const b1 = sign * links[offset + 1]!
  const b2 = sign * links[offset + 2]!
  const b3 = sign * links[offset + 3]!
  output[0] = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
  output[1] = a0 * b1 + a1 * b0 - (a2 * b3 - a3 * b2)
  output[2] = a0 * b2 + a2 * b0 - (a3 * b1 - a1 * b3)
  output[3] = a0 * b3 + a3 * b0 - (a1 * b2 - a2 * b1)
}

function mulSu2Quat(
  a0: number,
  a1: number,
  a2: number,
  a3: number,
  b0: number,
  b1: number,
  b2: number,
  b3: number,
  output: Float64Array,
  offset = 0,
): void {
  output[offset] = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
  output[offset + 1] = a0 * b1 + a1 * b0 - (a2 * b3 - a3 * b2)
  output[offset + 2] = a0 * b2 + a2 * b0 - (a3 * b1 - a1 * b3)
  output[offset + 3] = a0 * b3 + a3 * b0 - (a1 * b2 - a2 * b1)
}

// Modified Bessel function ratio I_2(alpha) / I_1(alpha) via exact power series (alpha <= 20)
export function exactBesselRatioI2OverI1(alpha: number): number {
  if (alpha < 1e-12) return 0
  let sum1 = 0
  let sum2 = 0
  const half = 0.5 * alpha
  const halfSq = half * half
  let term1 = half
  let term2 = 0.5 * halfSq
  for (let k = 0; k < 60; k += 1) {
    sum1 += term1
    sum2 += term2
    if (term1 < 1e-17 * sum1 && term2 < 1e-17 * sum2) break
    const nextK = k + 1
    term1 *= halfSq / (nextK * (nextK + 1))
    term2 *= halfSq / (nextK * (nextK + 2))
  }
  return sum2 / sum1
}

// 64-point Gauss-Legendre nodes/weights on [-1, 1] for exact 1-plaquette SU(2) fundamental-adjoint integral
function buildGaussLegendre64(): { readonly nodes: Float64Array; readonly weights: Float64Array } {
  const n = 64
  const nodes = new Float64Array(n)
  const weights = new Float64Array(n)
  const half = n / 2
  for (let i = 0; i < half; i += 1) {
    let x = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5))
    let dp = 0
    for (let iter = 0; iter < 30; iter += 1) {
      let p0 = 1
      let p1 = x
      for (let k = 2; k <= n; k += 1) {
        const pk = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k
        p0 = p1
        p1 = pk
      }
      dp = (n * (x * p1 - p0)) / (x * x - 1)
      const dx = p1 / dp
      x -= dx
      if (Math.abs(dx) < 1e-15) break
    }
    const w = 2 / ((1 - x * x) * dp * dp)
    nodes[i] = -x
    nodes[n - 1 - i] = x
    weights[i] = w
    weights[n - 1 - i] = w
  }
  return { nodes, weights }
}

export function exactSinglePlaquetteSu2FundAdjMean(betaF: number, betaA: number): number {
  const { nodes, weights } = buildGaussLegendre64()
  let maxLog = -Infinity
  const exponents = new Float64Array(nodes.length)
  for (let i = 0; i < nodes.length; i += 1) {
    const x = nodes[i]!
    const e = betaF * x + (betaA * (4 * x * x - 1)) / 3
    exponents[i] = e
    if (e > maxLog) maxLog = e
  }
  let num = 0
  let den = 0
  for (let i = 0; i < nodes.length; i += 1) {
    const x = nodes[i]!
    const measure = weights[i]! * Math.sqrt(Math.max(0, 1 - x * x)) * Math.exp(exponents[i]! - maxLog)
    num += x * measure
    den += measure
  }
  return num / den
}

// --- Exact SU(3) flat-array (18 Float64 per matrix, row-major re/im) ---

function setIdentitySu3(buffer: Float64Array, offset: number): void {
  buffer.fill(0, offset, offset + 18)
  buffer[offset] = 1
  buffer[offset + 8] = 1
  buffer[offset + 16] = 1
}

function reunitarizeSu3InPlace(buffer: Float64Array, offset: number): void {
  const n0 = Math.hypot(
    buffer[offset]!,
    buffer[offset + 1]!,
    buffer[offset + 2]!,
    buffer[offset + 3]!,
    buffer[offset + 4]!,
    buffer[offset + 5]!,
  )
  const inv0 = 1 / n0
  for (let k = 0; k < 6; k += 1) buffer[offset + k] = buffer[offset + k]! * inv0

  const dr =
    buffer[offset]! * buffer[offset + 6]! +
    buffer[offset + 1]! * buffer[offset + 7]! +
    buffer[offset + 2]! * buffer[offset + 8]! +
    buffer[offset + 3]! * buffer[offset + 9]! +
    buffer[offset + 4]! * buffer[offset + 10]! +
    buffer[offset + 5]! * buffer[offset + 11]!
  const di =
    buffer[offset]! * buffer[offset + 7]! -
    buffer[offset + 1]! * buffer[offset + 6]! +
    buffer[offset + 2]! * buffer[offset + 9]! -
    buffer[offset + 3]! * buffer[offset + 8]! +
    buffer[offset + 4]! * buffer[offset + 11]! -
    buffer[offset + 5]! * buffer[offset + 10]!

  for (let k = 0; k < 3; k += 1) {
    const r0r = buffer[offset + 2 * k]!
    const r0i = buffer[offset + 2 * k + 1]!
    buffer[offset + 6 + 2 * k] = buffer[offset + 6 + 2 * k]! - (dr * r0r - di * r0i)
    buffer[offset + 7 + 2 * k] = buffer[offset + 7 + 2 * k]! - (dr * r0i + di * r0r)
  }

  const inv1 =
    1 /
    Math.hypot(
      buffer[offset + 6]!,
      buffer[offset + 7]!,
      buffer[offset + 8]!,
      buffer[offset + 9]!,
      buffer[offset + 10]!,
      buffer[offset + 11]!,
    )
  for (let k = 6; k < 12; k += 1) buffer[offset + k] = buffer[offset + k]! * inv1

  const a0r = buffer[offset]!, a0i = buffer[offset + 1]!
  const a1r = buffer[offset + 2]!, a1i = buffer[offset + 3]!
  const a2r = buffer[offset + 4]!, a2i = buffer[offset + 5]!
  const b0r = buffer[offset + 6]!, b0i = buffer[offset + 7]!
  const b1r = buffer[offset + 8]!, b1i = buffer[offset + 9]!
  const b2r = buffer[offset + 10]!, b2i = buffer[offset + 11]!

  const c0r = a1r * b2r - a1i * b2i - (a2r * b1r - a2i * b1i)
  const c0i = a1r * b2i + a1i * b2r - (a2r * b1i + a2i * b1r)
  const c1r = a2r * b0r - a2i * b0i - (a0r * b2r - a0i * b2i)
  const c1i = a2r * b0i + a2i * b0r - (a0r * b2i + a0i * b2r)
  const c2r = a0r * b1r - a0i * b1i - (a1r * b0r - a1i * b0i)
  const c2i = a0r * b1i + a0i * b1r - (a1r * b0i + a1i * b0r)

  buffer[offset + 12] = c0r
  buffer[offset + 13] = -c0i
  buffer[offset + 14] = c1r
  buffer[offset + 15] = -c1i
  buffer[offset + 16] = c2r
  buffer[offset + 17] = -c2i
}

function writeHaarRandomSu3(buffer: Float64Array, offset: number, sequence: DeterministicSequence): void {
  for (let k = 0; k < 6; k += 1) {
    const rad = Math.sqrt(-2 * Math.log(sequence.nextOpenUnit()))
    const ang = 2 * Math.PI * sequence.nextOpenUnit()
    buffer[offset + 2 * k] = rad * Math.cos(ang)
    buffer[offset + 2 * k + 1] = rad * Math.sin(ang)
  }
  reunitarizeSu3InPlace(buffer, offset)
}

function su3UnitarityAndDetError(buffer: Float64Array, offset: number): {
  readonly unitarityError: number
  readonly detError: number
} {
  let maxErr = 0
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      let re = 0
      let im = 0
      for (let k = 0; k < 3; k += 1) {
        const aR = buffer[offset + k * 6 + 2 * i]!
        const aI = -buffer[offset + k * 6 + 2 * i + 1]!
        const bR = buffer[offset + k * 6 + 2 * j]!
        const bI = buffer[offset + k * 6 + 2 * j + 1]!
        re += aR * bR - aI * bI
        im += aR * bI + aI * bR
      }
      const err = Math.hypot(re - (i === j ? 1 : 0), im)
      if (err > maxErr) maxErr = err
    }
  }
  const m = (r: number, c: number): readonly [number, number] => [
    buffer[offset + r * 6 + 2 * c]!,
    buffer[offset + r * 6 + 2 * c + 1]!,
  ]
  const cmul = (x: readonly [number, number], y: readonly [number, number]): readonly [number, number] => [
    x[0] * y[0] - x[1] * y[1],
    x[0] * y[1] + x[1] * y[0],
  ]
  const csub = (x: readonly [number, number], y: readonly [number, number]): readonly [number, number] => [
    x[0] - y[0],
    x[1] - y[1],
  ]
  const t0 = cmul(m(0, 0), csub(cmul(m(1, 1), m(2, 2)), cmul(m(1, 2), m(2, 1))))
  const t1 = cmul(m(0, 1), csub(cmul(m(1, 0), m(2, 2)), cmul(m(1, 2), m(2, 0))))
  const t2 = cmul(m(0, 2), csub(cmul(m(1, 0), m(2, 1)), cmul(m(1, 1), m(2, 0))))
  const detR = t0[0] - t1[0] + t2[0]
  const detI = t0[1] - t1[1] + t2[1]
  return { unitarityError: maxErr, detError: Math.hypot(detR - 1, detI) }
}

function loadEncodedSu3(links: Float64Array, encodedLink: number, output: Float64Array): void {
  const base = (encodedLink >>> 1) * 18
  if ((encodedLink & 1) === 0) {
    for (let k = 0; k < 18; k += 1) output[k] = links[base + k]!
  } else {
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        output[r * 6 + 2 * c] = links[base + c * 6 + 2 * r]!
        output[r * 6 + 2 * c + 1] = -links[base + c * 6 + 2 * r + 1]!
      }
    }
  }
}

function mulSu3ByEncodedLink(
  left: Float64Array,
  leftOff: number,
  links: Float64Array,
  encodedLink: number,
  output: Float64Array,
  outOff: number,
): void {
  const base = (encodedLink >>> 1) * 18
  const isDag = (encodedLink & 1) === 1
  for (let r = 0; r < 3; r += 1) {
    const ar = leftOff + r * 6
    const dr = outOff + r * 6
    const a0r = left[ar]!, a0i = left[ar + 1]!
    const a1r = left[ar + 2]!, a1i = left[ar + 3]!
    const a2r = left[ar + 4]!, a2i = left[ar + 5]!
    for (let c = 0; c < 3; c += 1) {
      let b0r: number, b0i: number, b1r: number, b1i: number, b2r: number, b2i: number
      if (!isDag) {
        b0r = links[base + 2 * c]!
        b0i = links[base + 2 * c + 1]!
        b1r = links[base + 6 + 2 * c]!
        b1i = links[base + 6 + 2 * c + 1]!
        b2r = links[base + 12 + 2 * c]!
        b2i = links[base + 12 + 2 * c + 1]!
      } else {
        const br = base + c * 6
        b0r = links[br]!
        b0i = -links[br + 1]!
        b1r = links[br + 2]!
        b1i = -links[br + 3]!
        b2r = links[br + 4]!
        b2i = -links[br + 5]!
      }
      output[dr + 2 * c] = a0r * b0r - a0i * b0i + a1r * b1r - a1i * b1i + a2r * b2r - a2i * b2i
      output[dr + 2 * c + 1] = a0r * b0i + a0i * b0r + a1r * b1i + a1i * b1r + a2r * b2i + a2i * b2r
    }
  }
}

function mulSu3Matrices(
  left: Float64Array,
  leftOff: number,
  right: Float64Array,
  rightOff: number,
  output: Float64Array,
): void {
  for (let r = 0; r < 3; r += 1) {
    const ar = leftOff + r * 6
    const dr = r * 6
    const a0r = left[ar]!, a0i = left[ar + 1]!
    const a1r = left[ar + 2]!, a1i = left[ar + 3]!
    const a2r = left[ar + 4]!, a2i = left[ar + 5]!
    for (let c = 0; c < 3; c += 1) {
      const b0r = right[rightOff + 2 * c]!, b0i = right[rightOff + 2 * c + 1]!
      const b1r = right[rightOff + 6 + 2 * c]!, b1i = right[rightOff + 6 + 2 * c + 1]!
      const b2r = right[rightOff + 12 + 2 * c]!, b2i = right[rightOff + 12 + 2 * c + 1]!
      output[dr + 2 * c] = a0r * b0r - a0i * b0i + a1r * b1r - a1i * b1i + a2r * b2r - a2i * b2i
      output[dr + 2 * c + 1] = a0r * b0i + a0i * b0r + a1r * b1i + a1i * b1r + a2r * b2i + a2i * b2r
    }
  }
}

function leftMulSu2SubgroupInSu3(
  buffer: Float64Array,
  offset: number,
  rowP: number,
  rowQ: number,
  r00r: number,
  r00i: number,
  r01r: number,
  r01i: number,
): void {
  const r10r = -r01r
  const r10i = r01i
  const r11r = r00r
  const r11i = -r00i
  const rp = offset + rowP * 6
  const rq = offset + rowQ * 6
  for (let col = 0; col < 3; col += 1) {
    const c = col * 2
    const mpr = buffer[rp + c]!, mpi = buffer[rp + c + 1]!
    const mqr = buffer[rq + c]!, mqi = buffer[rq + c + 1]!
    buffer[rp + c] = r00r * mpr - r00i * mpi + r01r * mqr - r01i * mqi
    buffer[rp + c + 1] = r00r * mpi + r00i * mpr + r01r * mqi + r01i * mqr
    buffer[rq + c] = r10r * mpr - r10i * mpi + r11r * mqr - r11i * mqi
    buffer[rq + c + 1] = r10r * mpi + r10i * mpr + r11r * mqi + r11i * mqr
  }
}

// =================================================================================================
// SECTION 2. GENERAL 2-COMPLEX GAUGE STRUCTURE & SWEEP / OBSERVABLE KERNELS
// =================================================================================================

export interface PlaquetteInput {
  readonly links: readonly number[]
  readonly dirs: readonly (1 | -1)[]
  readonly kind: 0 | 1
  readonly isBulk: boolean
}

export interface ClosedLoopSpec {
  readonly encodedLinks: Int32Array
}

export interface GaugeTwoComplex {
  readonly name: string
  readonly numVertices: number
  readonly numLinks: number
  readonly numPlaquettes: number
  readonly numKind0Plaquettes: number
  readonly numKind1Plaquettes: number
  readonly numBulkKind0Plaquettes: number
  readonly averageVertexDegree: number
  readonly averagePlaquettePerLink: number
  readonly bianchiRedundancyRatio: number
  readonly linkEndpoints: readonly (readonly [number, number])[]
  readonly plaqOffsets: Int32Array
  readonly plaqLinks: Int32Array
  readonly plaqKind: Uint8Array
  readonly plaqBulk: Uint8Array
  readonly stapleOffsets: Int32Array
  readonly stapleKind: Uint8Array
  readonly stapleLength: Uint8Array
  readonly stapleLink0: Int32Array
  readonly stapleLink1: Int32Array
  readonly stapleLink2: Int32Array
  readonly linkFixed?: Uint8Array
}

export function buildGaugeTwoComplex(
  name: string,
  numVertices: number,
  linkEndpoints: readonly (readonly [number, number])[],
  plaquettes: readonly PlaquetteInput[],
  linkFixed?: Uint8Array,
): GaugeTwoComplex {
  const numLinks = linkEndpoints.length
  const numPlaquettes = plaquettes.length
  const plaqOffsets = new Int32Array(numPlaquettes + 1)
  let totalPlaqLinks = 0
  for (let p = 0; p < numPlaquettes; p += 1) {
    plaqOffsets[p] = totalPlaqLinks
    totalPlaqLinks += plaquettes[p]!.links.length
  }
  plaqOffsets[numPlaquettes] = totalPlaqLinks

  const plaqLinks = new Int32Array(totalPlaqLinks)
  const plaqKind = new Uint8Array(numPlaquettes)
  const plaqBulk = new Uint8Array(numPlaquettes)
  let numKind0Plaquettes = 0
  let numKind1Plaquettes = 0
  let numBulkKind0Plaquettes = 0

  const staplesPerLink: { kind: number; enc: number[] }[][] = Array.from(
    { length: numLinks },
    () => [],
  )

  for (let p = 0; p < numPlaquettes; p += 1) {
    const pl = plaquettes[p]!
    plaqKind[p] = pl.kind
    plaqBulk[p] = pl.isBulk ? 1 : 0
    if (pl.kind === 0) {
      numKind0Plaquettes += 1
      if (pl.isBulk) numBulkKind0Plaquettes += 1
    } else {
      numKind1Plaquettes += 1
    }
    const length = pl.links.length
    const base = plaqOffsets[p]!
    for (let k = 0; k < length; k += 1) {
      plaqLinks[base + k] = pl.links[k]! * 2 + (pl.dirs[k]! === 1 ? 0 : 1)
    }
    for (let k = 0; k < length; k += 1) {
      const linkId = pl.links[k]!
      const dir = pl.dirs[k]!
      const enc: number[] = []
      if (dir === 1) {
        for (let step = 1; step < length; step += 1) {
          const j = (k + step) % length
          enc.push(pl.links[j]! * 2 + (pl.dirs[j]! === 1 ? 0 : 1))
        }
      } else {
        for (let step = 1; step < length; step += 1) {
          const j = (k - step + length) % length
          enc.push(pl.links[j]! * 2 + (pl.dirs[j]! === 1 ? 1 : 0))
        }
      }
      staplesPerLink[linkId]!.push({ kind: pl.kind, enc })
    }
  }

  const stapleOffsets = new Int32Array(numLinks + 1)
  let totalStaples = 0
  for (let e = 0; e < numLinks; e += 1) {
    stapleOffsets[e] = totalStaples
    totalStaples += staplesPerLink[e]!.length
  }
  stapleOffsets[numLinks] = totalStaples

  const stapleKind = new Uint8Array(totalStaples)
  const stapleLength = new Uint8Array(totalStaples)
  const stapleLink0 = new Int32Array(totalStaples)
  const stapleLink1 = new Int32Array(totalStaples)
  const stapleLink2 = new Int32Array(totalStaples)

  for (let e = 0; e < numLinks; e += 1) {
    const entries = staplesPerLink[e]!
    const base = stapleOffsets[e]!
    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i]!
      stapleKind[base + i] = entry.kind
      stapleLength[base + i] = entry.enc.length
      stapleLink0[base + i] = entry.enc[0] ?? 0
      stapleLink1[base + i] = entry.enc[1] ?? 0
      stapleLink2[base + i] = entry.enc[2] ?? 0
    }
  }

  const physicalDof = Math.max(1, numLinks - numVertices + 1)
  return {
    name,
    numVertices,
    numLinks,
    numPlaquettes,
    numKind0Plaquettes,
    numKind1Plaquettes,
    numBulkKind0Plaquettes,
    averageVertexDegree: (2 * numLinks) / Math.max(1, numVertices),
    averagePlaquettePerLink: totalStaples / Math.max(1, numLinks),
    bianchiRedundancyRatio: numPlaquettes / physicalDof,
    linkEndpoints,
    plaqOffsets,
    plaqLinks,
    plaqKind,
    plaqBulk,
    stapleOffsets,
    stapleKind,
    stapleLength,
    stapleLink0,
    stapleLink1,
    stapleLink2,
    linkFixed,
  }
}

export function initSu2Links(
  complex: GaugeTwoComplex,
  coldStart: boolean,
  sequence: DeterministicSequence,
): Float64Array {
  const links = new Float64Array(complex.numLinks * 4)
  for (let e = 0; e < complex.numLinks; e += 1) {
    if (coldStart || (complex.linkFixed && complex.linkFixed[e] === 1)) {
      links[e * 4] = 1
    } else {
      writeHaarRandomSu2(links, e * 4, sequence)
    }
  }
  return links
}

export function sweepSu2Wilson(
  complex: GaugeTwoComplex,
  links: Float64Array,
  beta0: number,
  beta1: number,
  sequence: DeterministicSequence,
  overRelax: boolean,
): void {
  const t1 = new Float64Array(4)
  const t2 = new Float64Array(4)
  const { stapleOffsets, stapleKind, stapleLength, stapleLink0, stapleLink1, stapleLink2, linkFixed } = complex

  for (let e = 0; e < complex.numLinks; e += 1) {
    if (linkFixed && linkFixed[e] === 1) continue
    const start = stapleOffsets[e]!
    const end = stapleOffsets[e + 1]!
    if (start === end) continue
    let s0 = 0, s1 = 0, s2 = 0, s3 = 0
    for (let i = start; i < end; i += 1) {
      const beta = stapleKind[i] === 0 ? beta0 : beta1
      if (beta === 0) continue
      const e0 = stapleLink0[i]!
      const o0 = (e0 >>> 1) * 4
      const sg0 = (e0 & 1) === 0 ? 1 : -1
      mulSu2ByEncodedLink(
        links[o0]!,
        sg0 * links[o0 + 1]!,
        sg0 * links[o0 + 2]!,
        sg0 * links[o0 + 3]!,
        links,
        stapleLink1[i]!,
        t1,
      )
      if (stapleLength[i] === 3) {
        mulSu2ByEncodedLink(t1[0]!, t1[1]!, t1[2]!, t1[3]!, links, stapleLink2[i]!, t2)
        s0 += beta * t2[0]!
        s1 += beta * t2[1]!
        s2 += beta * t2[2]!
        s3 += beta * t2[3]!
      } else {
        s0 += beta * t1[0]!
        s1 += beta * t1[1]!
        s2 += beta * t1[2]!
        s3 += beta * t1[3]!
      }
    }
    const norm = Math.hypot(s0, s1, s2, s3)
    const eo = e * 4
    if (norm < 1e-12) {
      if (!overRelax) writeHaarRandomSu2(links, eo, sequence)
      continue
    }
    const invNorm = 1 / norm
    const v0 = s0 * invNorm, v1 = s1 * invNorm, v2 = s2 * invNorm, v3 = s3 * invNorm
    if (overRelax) {
      const u0 = links[eo]!, u1 = links[eo + 1]!, u2 = links[eo + 2]!, u3 = links[eo + 3]!
      const dot = u0 * v0 - u1 * v1 - u2 * v2 - u3 * v3
      const r0 = 2 * dot * v0 - u0
      const r1 = -2 * dot * v1 - u1
      const r2 = -2 * dot * v2 - u2
      const r3 = -2 * dot * v3 - u3
      const invR = 1 / Math.hypot(r0, r1, r2, r3)
      links[eo] = r0 * invR
      links[eo + 1] = r1 * invR
      links[eo + 2] = r2 * invR
      links[eo + 3] = r3 * invR
    } else {
      const w0 = sampleSu2HeatbathX0(norm, sequence)
      const sinT = Math.sqrt(Math.max(0, 1 - w0 * w0))
      const cosPhi = 2 * sequence.nextOpenUnit() - 1
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
      const psi = 2 * Math.PI * sequence.nextOpenUnit()
      const w1 = sinT * sinPhi * Math.cos(psi)
      const w2 = sinT * sinPhi * Math.sin(psi)
      const w3 = sinT * cosPhi
      const vd1 = -v1, vd2 = -v2, vd3 = -v3
      const r0 = w0 * v0 - w1 * vd1 - w2 * vd2 - w3 * vd3
      const r1 = w0 * vd1 + w1 * v0 - (w2 * vd3 - w3 * vd2)
      const r2 = w0 * vd2 + w2 * v0 - (w3 * vd1 - w1 * vd3)
      const r3 = w0 * vd3 + w3 * v0 - (w1 * vd2 - w2 * vd1)
      const invR = 1 / Math.hypot(r0, r1, r2, r3)
      links[eo] = r0 * invR
      links[eo + 1] = r1 * invR
      links[eo + 2] = r2 * invR
      links[eo + 3] = r3 * invR
    }
  }
}

export function sweepSu2FundamentalAdjoint(
  complex: GaugeTwoComplex,
  links: Float64Array,
  betaF: number,
  betaA: number,
  stepEpsilon: number,
  hitsPerLink: number,
  sequence: DeterministicSequence,
): void {
  const t1 = new Float64Array(4)
  const t2 = new Float64Array(4)
  let maxStaples = 32
  for (let e = 0; e < complex.numLinks; e += 1) {
    const count = complex.stapleOffsets[e + 1]! - complex.stapleOffsets[e]!
    if (count > maxStaples) maxStaples = count
  }
  const stapleBuffer = new Float64Array(maxStaples * 4)
  const { stapleOffsets, stapleLength, stapleLink0, stapleLink1, stapleLink2, linkFixed } = complex

  for (let e = 0; e < complex.numLinks; e += 1) {
    if (linkFixed && linkFixed[e] === 1) continue
    const start = stapleOffsets[e]!
    const end = stapleOffsets[e + 1]!
    const numS = end - start
    if (numS === 0) continue

    for (let i = 0; i < numS; i += 1) {
      const idx = start + i
      const e0 = stapleLink0[idx]!
      const o0 = (e0 >>> 1) * 4
      const sg0 = (e0 & 1) === 0 ? 1 : -1
      mulSu2ByEncodedLink(
        links[o0]!,
        sg0 * links[o0 + 1]!,
        sg0 * links[o0 + 2]!,
        sg0 * links[o0 + 3]!,
        links,
        stapleLink1[idx]!,
        t1,
      )
      const src =
        stapleLength[idx] === 3
          ? (mulSu2ByEncodedLink(t1[0]!, t1[1]!, t1[2]!, t1[3]!, links, stapleLink2[idx]!, t2), t2)
          : t1
      stapleBuffer[i * 4] = src[0]!
      stapleBuffer[i * 4 + 1] = src[1]!
      stapleBuffer[i * 4 + 2] = src[2]!
      stapleBuffer[i * 4 + 3] = src[3]!
    }

    const eo = e * 4
    let u0 = links[eo]!, u1 = links[eo + 1]!, u2 = links[eo + 2]!, u3 = links[eo + 3]!
    const evalMinusAction = (x0: number, x1: number, x2: number, x3: number): number => {
      let acc = 0
      for (let i = 0; i < numS; i += 1) {
        const o = i * 4
        const p =
          x0 * stapleBuffer[o]! -
          x1 * stapleBuffer[o + 1]! -
          x2 * stapleBuffer[o + 2]! -
          x3 * stapleBuffer[o + 3]!
        acc += betaF * p + (betaA * (4 * p * p - 1)) / 3
      }
      return acc
    }
    let current = evalMinusAction(u0, u1, u2, u3)

    for (let hit = 0; hit < hitsPerLink; hit += 1) {
      const dx1 = (2 * sequence.nextOpenUnit() - 1) * stepEpsilon
      const dx2 = (2 * sequence.nextOpenUnit() - 1) * stepEpsilon
      const dx3 = (2 * sequence.nextOpenUnit() - 1) * stepEpsilon
      const d0 = Math.sqrt(Math.max(0.01, 1 - dx1 * dx1 - dx2 * dx2 - dx3 * dx3))
      const invD = 1 / Math.hypot(d0, dx1, dx2, dx3)
      const r0 = d0 * invD, r1 = dx1 * invD, r2 = dx2 * invD, r3 = dx3 * invD
      const n0 = r0 * u0 - r1 * u1 - r2 * u2 - r3 * u3
      const n1 = r0 * u1 + r1 * u0 - (r2 * u3 - r3 * u2)
      const n2 = r0 * u2 + r2 * u0 - (r3 * u1 - r1 * u3)
      const n3 = r0 * u3 + r3 * u0 - (r1 * u2 - r2 * u1)
      const proposed = evalMinusAction(n0, n1, n2, n3)
      if (proposed >= current || sequence.nextOpenUnit() < Math.exp(proposed - current)) {
        const invN = 1 / Math.hypot(n0, n1, n2, n3)
        u0 = n0 * invN
        u1 = n1 * invN
        u2 = n2 * invN
        u3 = n3 * invN
        current = proposed
      }
    }
    links[eo] = u0
    links[eo + 1] = u1
    links[eo + 2] = u2
    links[eo + 3] = u3
  }
}

export interface PlaquetteSnapshot {
  readonly bulkKind0: number
  readonly allKind0: number
  readonly boundaryKind0: number
  readonly bulkKind1: number
  readonly allCombined: number
  readonly totalActionWilson: number
}

export function measureSu2Plaquettes(
  complex: GaugeTwoComplex,
  links: Float64Array,
  beta0: number,
  beta1: number,
): PlaquetteSnapshot {
  const tmp = new Float64Array(4)
  let sumBulk0 = 0, cntBulk0 = 0
  let sumAll0 = 0, cntAll0 = 0
  let sumBdry0 = 0, cntBdry0 = 0
  let sumBulk1 = 0, cntBulk1 = 0
  let totalAction = 0

  for (let p = 0; p < complex.numPlaquettes; p += 1) {
    const start = complex.plaqOffsets[p]!
    const end = complex.plaqOffsets[p + 1]!
    const e0 = complex.plaqLinks[start]!
    const o0 = (e0 >>> 1) * 4
    const sg0 = (e0 & 1) === 0 ? 1 : -1
    let a0 = links[o0]!, a1 = sg0 * links[o0 + 1]!, a2 = sg0 * links[o0 + 2]!, a3 = sg0 * links[o0 + 3]!
    for (let k = start + 1; k < end; k += 1) {
      mulSu2ByEncodedLink(a0, a1, a2, a3, links, complex.plaqLinks[k]!, tmp)
      a0 = tmp[0]!
      a1 = tmp[1]!
      a2 = tmp[2]!
      a3 = tmp[3]!
    }
    if (complex.plaqKind[p] === 0) {
      sumAll0 += a0
      cntAll0 += 1
      totalAction += beta0 * (1 - a0)
      if (complex.plaqBulk[p] === 1) {
        sumBulk0 += a0
        cntBulk0 += 1
      } else {
        sumBdry0 += a0
        cntBdry0 += 1
      }
    } else {
      sumBulk1 += a0
      cntBulk1 += 1
      totalAction += beta1 * (1 - a0)
    }
  }
  return {
    bulkKind0: cntBulk0 > 0 ? sumBulk0 / cntBulk0 : 0,
    allKind0: cntAll0 > 0 ? sumAll0 / cntAll0 : 0,
    boundaryKind0: cntBdry0 > 0 ? sumBdry0 / cntBdry0 : cntBulk0 > 0 ? sumBulk0 / cntBulk0 : 0,
    bulkKind1: cntBulk1 > 0 ? sumBulk1 / cntBulk1 : 0,
    allCombined: (sumAll0 + sumBulk1) / Math.max(1, cntAll0 + cntBulk1),
    totalActionWilson: totalAction,
  }
}

export function measureSu2Loops(loops: readonly ClosedLoopSpec[], links: Float64Array): number {
  if (loops.length === 0) return 0
  const tmp = new Float64Array(4)
  let sum = 0
  for (let i = 0; i < loops.length; i += 1) {
    const enc = loops[i]!.encodedLinks
    const e0 = enc[0]!
    const o0 = (e0 >>> 1) * 4
    const sg0 = (e0 & 1) === 0 ? 1 : -1
    let a0 = links[o0]!, a1 = sg0 * links[o0 + 1]!, a2 = sg0 * links[o0 + 2]!, a3 = sg0 * links[o0 + 3]!
    for (let k = 1; k < enc.length; k += 1) {
      mulSu2ByEncodedLink(a0, a1, a2, a3, links, enc[k]!, tmp)
      a0 = tmp[0]!
      a1 = tmp[1]!
      a2 = tmp[2]!
      a3 = tmp[3]!
    }
    sum += a0
  }
  return sum / loops.length
}

// --- SU(3) Cabibbo-Marinari sweeps & plaquettes ---

const SU3_SUBGROUPS: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [1, 2],
]

export function initSu3Links(
  complex: GaugeTwoComplex,
  coldStart: boolean,
  sequence: DeterministicSequence,
): Float64Array {
  const links = new Float64Array(complex.numLinks * 18)
  for (let e = 0; e < complex.numLinks; e += 1) {
    if (coldStart || (complex.linkFixed && complex.linkFixed[e] === 1)) {
      setIdentitySu3(links, e * 18)
    } else {
      writeHaarRandomSu3(links, e * 18, sequence)
    }
  }
  return links
}

export function sweepSu3CabibboMarinari(
  complex: GaugeTwoComplex,
  links: Float64Array,
  beta0: number,
  beta1: number,
  sequence: DeterministicSequence,
  overRelax: boolean,
): void {
  const t0 = new Float64Array(18)
  const t1 = new Float64Array(18)
  const t2 = new Float64Array(18)
  const stapleSum = new Float64Array(18)
  const productW = new Float64Array(18)
  const { stapleOffsets, stapleKind, stapleLength, stapleLink0, stapleLink1, stapleLink2, linkFixed } = complex

  for (let e = 0; e < complex.numLinks; e += 1) {
    if (linkFixed && linkFixed[e] === 1) continue
    const start = stapleOffsets[e]!
    const end = stapleOffsets[e + 1]!
    if (start === end) continue
    stapleSum.fill(0)
    for (let i = start; i < end; i += 1) {
      const beta = stapleKind[i] === 0 ? beta0 : beta1
      if (beta === 0) continue
      loadEncodedSu3(links, stapleLink0[i]!, t0)
      mulSu3ByEncodedLink(t0, 0, links, stapleLink1[i]!, t1, 0)
      const src =
        stapleLength[i] === 3
          ? (mulSu3ByEncodedLink(t1, 0, links, stapleLink2[i]!, t2, 0), t2)
          : t1
      for (let k = 0; k < 18; k += 1) stapleSum[k] = stapleSum[k]! + beta * src[k]!
    }
    const eo = e * 18
    for (const [rowP, rowQ] of SU3_SUBGROUPS) {
      mulSu3Matrices(links, eo, stapleSum, 0, productW)
      const wpp = rowP * 6 + 2 * rowP
      const wpq = rowP * 6 + 2 * rowQ
      const wqp = rowQ * 6 + 2 * rowP
      const wqq = rowQ * 6 + 2 * rowQ
      const s0 = productW[wpp]! + productW[wqq]!
      const s1 = -(productW[wpq + 1]! + productW[wqp + 1]!)
      const s2 = productW[wqp]! - productW[wpq]!
      const s3 = -(productW[wpp + 1]! - productW[wqq + 1]!)
      const norm = Math.hypot(s0, s1, s2, s3)
      if (norm < 1e-12) continue
      const invNorm = 1 / norm
      const v0 = s0 * invNorm, v1 = s1 * invNorm, v2 = s2 * invNorm, v3 = s3 * invNorm
      if (overRelax) {
        const r0 = 2 * v0 * v0 - 1
        const r1 = 2 * v0 * v1
        const r2 = 2 * v0 * v2
        const r3 = 2 * v0 * v3
        leftMulSu2SubgroupInSu3(links, eo, rowP, rowQ, r0, r3, r2, r1)
      } else {
        const x0 = sampleSu2HeatbathX0(norm / 3, sequence)
        const sinT = Math.sqrt(Math.max(0, 1 - x0 * x0))
        const cosPhi = 2 * sequence.nextOpenUnit() - 1
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
        const psi = 2 * Math.PI * sequence.nextOpenUnit()
        const x1 = sinT * sinPhi * Math.cos(psi)
        const x2 = sinT * sinPhi * Math.sin(psi)
        const x3 = sinT * cosPhi
        const r0 = x0 * v0 - x1 * v1 - x2 * v2 - x3 * v3
        const r1 = x0 * v1 + x1 * v0 - (x2 * v3 - x3 * v2)
        const r2 = x0 * v2 + x2 * v0 - (x3 * v1 - x1 * v3)
        const r3 = x0 * v3 + x3 * v0 - (x1 * v2 - x2 * v1)
        leftMulSu2SubgroupInSu3(links, eo, rowP, rowQ, r0, r3, r2, r1)
      }
    }
    reunitarizeSu3InPlace(links, eo)
  }
}

export function measureSu3Plaquettes(
  complex: GaugeTwoComplex,
  links: Float64Array,
  beta0: number,
  beta1: number,
): PlaquetteSnapshot {
  const cur = new Float64Array(18)
  const nxt = new Float64Array(18)
  let sumBulk0 = 0, cntBulk0 = 0
  let sumAll0 = 0, cntAll0 = 0
  let sumBdry0 = 0, cntBdry0 = 0
  let sumBulk1 = 0, cntBulk1 = 0
  let totalAction = 0

  for (let p = 0; p < complex.numPlaquettes; p += 1) {
    const start = complex.plaqOffsets[p]!
    const end = complex.plaqOffsets[p + 1]!
    loadEncodedSu3(links, complex.plaqLinks[start]!, cur)
    for (let k = start + 1; k < end; k += 1) {
      mulSu3ByEncodedLink(cur, 0, links, complex.plaqLinks[k]!, nxt, 0)
      cur.set(nxt)
    }
    const tr = (cur[0]! + cur[8]! + cur[16]!) / 3
    if (complex.plaqKind[p] === 0) {
      sumAll0 += tr
      cntAll0 += 1
      totalAction += beta0 * (1 - tr)
      if (complex.plaqBulk[p] === 1) {
        sumBulk0 += tr
        cntBulk0 += 1
      } else {
        sumBdry0 += tr
        cntBdry0 += 1
      }
    } else {
      sumBulk1 += tr
      cntBulk1 += 1
      totalAction += beta1 * (1 - tr)
    }
  }
  return {
    bulkKind0: cntBulk0 > 0 ? sumBulk0 / cntBulk0 : 0,
    allKind0: cntAll0 > 0 ? sumAll0 / cntAll0 : 0,
    boundaryKind0: cntBdry0 > 0 ? sumBdry0 / cntBdry0 : cntBulk0 > 0 ? sumBulk0 / cntBulk0 : 0,
    bulkKind1: cntBulk1 > 0 ? sumBulk1 / cntBulk1 : 0,
    allCombined: (sumAll0 + sumBulk1) / Math.max(1, cntAll0 + cntBulk1),
    totalActionWilson: totalAction,
  }
}

// =================================================================================================
// SECTION 3. EXACT LATTICE & COXETER {3, 3, 3, 4, 3} / {3, 4, 3, 4} COMPLEX BUILDERS
// =================================================================================================

// --- 3A. Periodic Flat 5D Z^5 ---

export function buildFlatZ5Complex(sizeL: number): GaugeTwoComplex {
  const numV = sizeL ** 5
  const idx = (x0: number, x1: number, x2: number, x3: number, x4: number): number =>
    ((((x0 * sizeL + x1) * sizeL + x2) * sizeL + x3) * sizeL + x4)
  const linkEndpoints: [number, number][] = []
  for (let x0 = 0; x0 < sizeL; x0 += 1)
    for (let x1 = 0; x1 < sizeL; x1 += 1)
      for (let x2 = 0; x2 < sizeL; x2 += 1)
        for (let x3 = 0; x3 < sizeL; x3 += 1)
          for (let x4 = 0; x4 < sizeL; x4 += 1) {
            const c = [x0, x1, x2, x3, x4]
            const s = idx(x0, x1, x2, x3, x4)
            for (let mu = 0; mu < 5; mu += 1) {
              const cn = [...c]
              cn[mu] = (cn[mu]! + 1) % sizeL
              linkEndpoints.push([s, idx(cn[0]!, cn[1]!, cn[2]!, cn[3]!, cn[4]!)])
            }
          }
  const plaquettes: PlaquetteInput[] = []
  for (let x0 = 0; x0 < sizeL; x0 += 1)
    for (let x1 = 0; x1 < sizeL; x1 += 1)
      for (let x2 = 0; x2 < sizeL; x2 += 1)
        for (let x3 = 0; x3 < sizeL; x3 += 1)
          for (let x4 = 0; x4 < sizeL; x4 += 1) {
            const c = [x0, x1, x2, x3, x4]
            const s = idx(x0, x1, x2, x3, x4)
            for (let mu = 0; mu < 5; mu += 1) {
              for (let nu = mu + 1; nu < 5; nu += 1) {
                const cm = [...c]
                cm[mu] = (cm[mu]! + 1) % sizeL
                const cn = [...c]
                cn[nu] = (cn[nu]! + 1) % sizeL
                const sm = idx(cm[0]!, cm[1]!, cm[2]!, cm[3]!, cm[4]!)
                const sn = idx(cn[0]!, cn[1]!, cn[2]!, cn[3]!, cn[4]!)
                plaquettes.push({
                  links: [s * 5 + mu, sm * 5 + nu, sn * 5 + mu, s * 5 + nu],
                  dirs: [1, 1, -1, -1],
                  kind: nu === 4 ? 1 : 0,
                  isBulk: true,
                })
              }
            }
          }
  return buildGaugeTwoComplex(`Flat 5D Z^5 (L=${sizeL})`, numV, linkEndpoints, plaquettes)
}

// --- 3B. Periodic Flat 5D D_4 x Z with Exact 4D 60-Deg Rhombic Wilson Loops ---

export interface FlatD4ZBundle {
  readonly complex: GaugeTwoComplex
  readonly wilson1x1Loops: readonly ClosedLoopSpec[]
  readonly wilson1x2Loops: readonly ClosedLoopSpec[]
  readonly wilson2x2Loops: readonly ClosedLoopSpec[]
}

export function buildFlatD4ZBundle(size4D: number, size5D: number): FlatD4ZBundle {
  const forwardVecs: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = mu + 1; nu < 4; nu += 1) {
      for (const sign of [1, -1] as const) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[mu] = 1
        v[nu] = sign
        forwardVecs.push(v)
      }
    }
  }
  const sites4D: [number, number, number, number][] = []
  const coordToId = new Map<number, number>()
  const coordKey = (a: number, b: number, c: number, d: number): number =>
    (((a * size4D + b) * size4D + c) * size4D + d)
  for (let a = 0; a < size4D; a += 1)
    for (let b = 0; b < size4D; b += 1)
      for (let c = 0; c < size4D; c += 1)
        for (let d = 0; d < size4D; d += 1)
          if (((a + b + c + d) & 1) === 0) {
            coordToId.set(coordKey(a, b, c, d), sites4D.length)
            sites4D.push([a, b, c, d])
          }
  const n4 = sites4D.length
  const stride = 13
  const stepSite4 = (s: number, v: readonly [number, number, number, number]): number => {
    const [a, b, c, d] = sites4D[s]!
    return coordToId.get(
      coordKey(
        (a + v[0] + size4D) % size4D,
        (b + v[1] + size4D) % size4D,
        (c + v[2] + size4D) % size4D,
        (d + v[3] + size4D) % size4D,
      ),
    )!
  }
  const directed4D = new Map<string, readonly [number, number, 1 | -1]>()
  for (let s = 0; s < n4; s += 1) {
    for (let f = 0; f < 12; f += 1) {
      const t = stepSite4(s, forwardVecs[f]!)
      directed4D.set(`${s},${t}`, [s, f, 1])
      directed4D.set(`${t},${s}`, [s, f, -1])
    }
  }

  const linkEndpoints: [number, number][] = []
  for (let y = 0; y < size5D; y += 1) {
    const yOff = y * n4
    const ypOff = ((y + 1) % size5D) * n4
    for (let s = 0; s < n4; s += 1) {
      for (let f = 0; f < 12; f += 1) {
        linkEndpoints.push([yOff + s, yOff + stepSite4(s, forwardVecs[f]!)])
      }
      linkEndpoints.push([yOff + s, ypOff + s])
    }
  }

  const all24: [number, number, number, number][] = []
  for (const v of forwardVecs) {
    all24.push(v)
    all24.push([-v[0], -v[1], -v[2], -v[3]])
  }
  const seenTri = new Set<string>()
  const layer0Tris: [number, number, number][] = []
  for (let s0 = 0; s0 < n4; s0 += 1) {
    for (let i = 0; i < 24; i += 1) {
      const u = all24[i]!
      for (let j = i + 1; j < 24; j += 1) {
        const w = all24[j]!
        if (u[0] * w[0] + u[1] * w[1] + u[2] * w[2] + u[3] * w[3] !== 1) continue
        const s1 = stepSite4(s0, u)
        const s2 = stepSite4(s0, w)
        const srt = [s0, s1, s2].sort((x, y) => x - y)
        const tk = `${srt[0]},${srt[1]},${srt[2]}`
        if (!seenTri.has(tk)) {
          seenTri.add(tk)
          layer0Tris.push([srt[0]!, srt[1]!, srt[2]!])
        }
      }
    }
  }

  const plaquettes: PlaquetteInput[] = []
  for (let y = 0; y < size5D; y += 1) {
    const yOff = y * n4
    const ypOff = ((y + 1) % size5D) * n4
    for (const [s0, s1, s2] of layer0Tris) {
      const e0 = directed4D.get(`${s0},${s1}`)!
      const e1 = directed4D.get(`${s1},${s2}`)!
      const e2 = directed4D.get(`${s2},${s0}`)!
      plaquettes.push({
        links: [
          (yOff + e0[0]) * stride + e0[1],
          (yOff + e1[0]) * stride + e1[1],
          (yOff + e2[0]) * stride + e2[1],
        ],
        dirs: [e0[2], e1[2], e2[2]],
        kind: 0,
        isBulk: true,
      })
    }
    for (let s = 0; s < n4; s += 1) {
      for (let f = 0; f < 12; f += 1) {
        const t = stepSite4(s, forwardVecs[f]!)
        plaquettes.push({
          links: [
            (yOff + s) * stride + f,
            (yOff + t) * stride + 12,
            (ypOff + s) * stride + f,
            (yOff + s) * stride + 12,
          ],
          dirs: [1, 1, -1, -1],
          kind: 1,
          isBulk: true,
        })
      }
    }
  }

  // Exact 60-deg rhombic Wilson loops W(1,1), W(1,2), W(2,2) on layer y = 0 (subset of 12 pairs for fast sampling)
  const rhombPairs: [number, number][] = []
  for (let i = 0; i < 12; i += 1) {
    const u = forwardVecs[i]!
    for (let j = i + 1; j < 12; j += 1) {
      const w = forwardVecs[j]!
      if (u[0] * w[0] + u[1] * w[1] + u[2] * w[2] + u[3] * w[3] === 1 && rhombPairs.length < 8) {
        rhombPairs.push([i, j])
      }
    }
  }
  const buildRhombLoops = (rSteps: number, tSteps: number): ClosedLoopSpec[] => {
    const loops: ClosedLoopSpec[] = []
    for (let s0 = 0; s0 < n4; s0 += 2) {
      for (const [ia, ib] of rhombPairs) {
        const va = forwardVecs[ia]!
        const vb = forwardVecs[ib]!
        const vNegA: [number, number, number, number] = [-va[0], -va[1], -va[2], -va[3]]
        const vNegB: [number, number, number, number] = [-vb[0], -vb[1], -vb[2], -vb[3]]
        const enc: number[] = []
        let cur = s0
        const pushStep = (vec: readonly [number, number, number, number]): void => {
          const nxt = stepSite4(cur, vec)
          const ed = directed4D.get(`${cur},${nxt}`)!
          enc.push((ed[0] * stride + ed[1]) * 2 + (ed[2] === 1 ? 0 : 1))
          cur = nxt
        }
        for (let k = 0; k < rSteps; k += 1) pushStep(va)
        for (let k = 0; k < tSteps; k += 1) pushStep(vb)
        for (let k = 0; k < rSteps; k += 1) pushStep(vNegA)
        for (let k = 0; k < tSteps; k += 1) pushStep(vNegB)
        loops.push({ encodedLinks: Int32Array.from(enc) })
      }
    }
    return loops
  }

  return {
    complex: buildGaugeTwoComplex(
      `Flat 5D D_4 x Z (L4=${size4D}, L5=${size5D})`,
      n4 * size5D,
      linkEndpoints,
      plaquettes,
    ),
    wilson1x1Loops: buildRhombLoops(1, 1),
    wilson1x2Loops: buildRhombLoops(1, 2),
    wilson2x2Loops: buildRhombLoops(2, 2),
  }
}

// --- 3C. Non-Hierarchical Branching D_4 Horosphere Star (1 shared IR D_4 + B daughter D_4 slices) ---

export function buildBranchingD4HorosphereStar(size4D: number, branchingB: number): GaugeTwoComplex {
  const forwardVecs: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu += 1)
    for (let nu = mu + 1; nu < 4; nu += 1)
      for (const sign of [1, -1] as const) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[mu] = 1
        v[nu] = sign
        forwardVecs.push(v)
      }
  const sites4D: [number, number, number, number][] = []
  const coordToId = new Map<number, number>()
  const coordKey = (a: number, b: number, c: number, d: number): number =>
    (((a * size4D + b) * size4D + c) * size4D + d)
  for (let a = 0; a < size4D; a += 1)
    for (let b = 0; b < size4D; b += 1)
      for (let c = 0; c < size4D; c += 1)
        for (let d = 0; d < size4D; d += 1)
          if (((a + b + c + d) & 1) === 0) {
            coordToId.set(coordKey(a, b, c, d), sites4D.length)
            sites4D.push([a, b, c, d])
          }
  const n4 = sites4D.length
  const stepSite4 = (s: number, v: readonly [number, number, number, number]): number => {
    const [a, b, c, d] = sites4D[s]!
    return coordToId.get(
      coordKey(
        (a + v[0] + size4D) % size4D,
        (b + v[1] + size4D) % size4D,
        (c + v[2] + size4D) % size4D,
        (d + v[3] + size4D) % size4D,
      ),
    )!
  }
  const directed4D = new Map<string, readonly [number, number, 1 | -1]>()
  for (let s = 0; s < n4; s += 1) {
    for (let f = 0; f < 12; f += 1) {
      const t = stepSite4(s, forwardVecs[f]!)
      directed4D.set(`${s},${t}`, [s, f, 1])
      directed4D.set(`${t},${s}`, [s, f, -1])
    }
  }
  const all24: [number, number, number, number][] = []
  for (const v of forwardVecs) {
    all24.push(v)
    all24.push([-v[0], -v[1], -v[2], -v[3]])
  }
  const seenTri = new Set<string>()
  const layer0Tris: [number, number, number][] = []
  for (let s0 = 0; s0 < n4; s0 += 1) {
    for (let i = 0; i < 24; i += 1) {
      const u = all24[i]!
      for (let j = i + 1; j < 24; j += 1) {
        const w = all24[j]!
        if (u[0] * w[0] + u[1] * w[1] + u[2] * w[2] + u[3] * w[3] !== 1) continue
        const s1 = stepSite4(s0, u)
        const s2 = stepSite4(s0, w)
        const srt = [s0, s1, s2].sort((x, y) => x - y)
        const tk = `${srt[0]},${srt[1]},${srt[2]}`
        if (!seenTri.has(tk)) {
          seenTri.add(tk)
          layer0Tris.push([srt[0]!, srt[1]!, srt[2]!])
        }
      }
    }
  }

  const baseLink = (s: number, f: number): number => s * 12 + f
  const daughterLink = (b: number, s: number, f: number): number => (1 + b) * 12 * n4 + s * 12 + f
  const verticalLink = (b: number, s: number): number => (1 + branchingB) * 12 * n4 + b * n4 + s

  const linkEndpoints: [number, number][] = []
  for (let s = 0; s < n4; s += 1) {
    for (let f = 0; f < 12; f += 1) linkEndpoints.push([s, stepSite4(s, forwardVecs[f]!)])
  }
  for (let b = 0; b < branchingB; b += 1) {
    const vOff = (1 + b) * n4
    for (let s = 0; s < n4; s += 1) {
      for (let f = 0; f < 12; f += 1) linkEndpoints.push([vOff + s, vOff + stepSite4(s, forwardVecs[f]!)])
    }
  }
  for (let b = 0; b < branchingB; b += 1) {
    const vOff = (1 + b) * n4
    for (let s = 0; s < n4; s += 1) linkEndpoints.push([s, vOff + s])
  }

  const plaquettes: PlaquetteInput[] = []
  // Kind 0: shared IR base D_4 horosphere triangles (each IR 4D link has z_plaq = 8 + branchingB)
  for (const [s0, s1, s2] of layer0Tris) {
    const e0 = directed4D.get(`${s0},${s1}`)!
    const e1 = directed4D.get(`${s1},${s2}`)!
    const e2 = directed4D.get(`${s2},${s0}`)!
    plaquettes.push({
      links: [baseLink(e0[0], e0[1]), baseLink(e1[0], e1[1]), baseLink(e2[0], e2[1])],
      dirs: [e0[2], e1[2], e2[2]],
      kind: 0,
      isBulk: true,
    })
  }
  // Kind 1: daughter 4D triangles and vertical 5D rectangles connecting IR base to each daughter
  for (let b = 0; b < branchingB; b += 1) {
    for (const [s0, s1, s2] of layer0Tris) {
      const e0 = directed4D.get(`${s0},${s1}`)!
      const e1 = directed4D.get(`${s1},${s2}`)!
      const e2 = directed4D.get(`${s2},${s0}`)!
      plaquettes.push({
        links: [daughterLink(b, e0[0], e0[1]), daughterLink(b, e1[0], e1[1]), daughterLink(b, e2[0], e2[1])],
        dirs: [e0[2], e1[2], e2[2]],
        kind: 1,
        isBulk: true,
      })
    }
    for (let s = 0; s < n4; s += 1) {
      for (let f = 0; f < 12; f += 1) {
        const t = stepSite4(s, forwardVecs[f]!)
        plaquettes.push({
          links: [baseLink(s, f), verticalLink(b, t), daughterLink(b, s, f), verticalLink(b, s)],
          dirs: [1, 1, -1, -1],
          kind: 1,
          isBulk: true,
        })
      }
    }
  }
  return buildGaugeTwoComplex(
    `Branching D_4 Horosphere Star (B=${branchingB}, z_IR=${8 + branchingB})`,
    (1 + branchingB) * n4,
    linkEndpoints,
    plaquettes,
  )
}

// --- 3D. Exact GL(6, Z) Coxeter [3, 3, 3, 4, 3] & Embedded [3, 4, 3, 4] Complexes ---

type BigVec6 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
type BigMat6 = readonly [BigVec6, BigVec6, BigVec6, BigVec6, BigVec6, BigVec6]

const GRAM_33343: BigMat6 = [
  [2n, -1n, 0n, 0n, 0n, 0n],
  [-1n, 2n, -1n, 0n, 0n, 0n],
  [0n, -1n, 2n, -1n, 0n, 0n],
  [0n, 0n, -1n, 2n, -2n, 0n],
  [0n, 0n, 0n, -2n, 4n, -2n],
  [0n, 0n, 0n, 0n, -2n, 4n],
]

const IDENTITY_6: BigMat6 = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
]

const BASE_CELL_CENTER_C0: BigVec6 = [2n, 4n, 6n, 8n, 5n, 2n]
const IDEAL_CUSP_V: BigVec6 = [0n, 1n, 2n, 3n, 2n, 1n]
const BASE_FACET_NORMAL_N0: BigVec6 = [0n, 0n, 0n, 0n, 0n, 1n]
const EMBEDDED_24CELL_CENTER: BigVec6 = [1n, 2n, 4n, 6n, 4n, 2n]
const EMBEDDED_3434_FIFTH_ROOT: BigVec6 = [1n, 2n, 2n, 2n, 1n, 0n]

function bigMat6Vec(mat: BigMat6, vec: BigVec6): BigVec6 {
  const out: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
  for (let i = 0; i < 6; i += 1) {
    const r = mat[i]!
    out[i] =
      r[0] * vec[0] + r[1] * vec[1] + r[2] * vec[2] + r[3] * vec[3] + r[4] * vec[4] + r[5] * vec[5]
  }
  return [out[0]!, out[1]!, out[2]!, out[3]!, out[4]!, out[5]!]
}

function bigMat6Mul(left: BigMat6, right: BigMat6): BigMat6 {
  const rows: BigVec6[] = []
  for (let i = 0; i < 6; i += 1) {
    const rowA = left[i]!
    const out: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
    for (let j = 0; j < 6; j += 1) {
      let s = 0n
      for (let k = 0; k < 6; k += 1) s += rowA[k]! * right[k]![j]!
      out[j] = s
    }
    rows.push([out[0]!, out[1]!, out[2]!, out[3]!, out[4]!, out[5]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

function gramPair6(a: BigVec6, b: BigVec6): bigint {
  const gb = bigMat6Vec(GRAM_33343, b)
  return a[0] * gb[0] + a[1] * gb[1] + a[2] * gb[2] + a[3] * gb[3] + a[4] * gb[4] + a[5] * gb[5]
}

function buildReflection6(root: BigVec6): BigMat6 {
  const normSq = gramPair6(root, root)
  const gRoot = bigMat6Vec(GRAM_33343, root)
  const cov: bigint[] = []
  for (let j = 0; j < 6; j += 1) cov.push((2n * gRoot[j]!) / normSq)
  const rows: BigVec6[] = []
  for (let i = 0; i < 6; i += 1) {
    const row: bigint[] = []
    for (let j = 0; j < 6; j += 1) row.push((i === j ? 1n : 0n) - root[i]! * cov[j]!)
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!, row[5]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

function bigVec6Key(v: BigVec6): string {
  return `${v[0]},${v[1]},${v[2]},${v[3]},${v[4]},${v[5]}`
}

function bigMat6Key(m: BigMat6): string {
  return m.map(bigVec6Key).join(';')
}

export interface OrthoplexGeometryContext {
  readonly simpleGenerators: readonly BigMat6[]
  readonly baseCellFacets: readonly BigVec6[]
  readonly baseFacetReflections: readonly BigMat6[]
  readonly baseIdealVertices: readonly BigVec6[]
  readonly baseRidgePairs: readonly (readonly [number, number])[]
  readonly wb5Order: number
}

export function buildOrthoplexGeometryContext(): OrthoplexGeometryContext {
  const simpleRoots: readonly BigVec6[] = [
    [1n, 0n, 0n, 0n, 0n, 0n],
    [0n, 1n, 0n, 0n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 0n, 1n, 0n, 0n],
    [0n, 0n, 0n, 0n, 1n, 0n],
    [0n, 0n, 0n, 0n, 0n, 1n],
  ]
  const simpleGenerators = simpleRoots.map(buildReflection6)
  // Exact W(B_5) = <s_0, s_1, s_2, s_3, s_4>, order 3,840
  const stabSeen = new Set<string>([bigMat6Key(IDENTITY_6)])
  const stabQueue: BigMat6[] = [IDENTITY_6]
  for (let q = 0; q < stabQueue.length; q += 1) {
    const cur = stabQueue[q]!
    for (let k = 0; k < 5; k += 1) {
      const nxt = bigMat6Mul(simpleGenerators[k]!, cur)
      const key = bigMat6Key(nxt)
      if (!stabSeen.has(key)) {
        stabSeen.add(key)
        stabQueue.push(nxt)
      }
    }
  }
  const facetMap = new Map<string, BigVec6>()
  const vertexMap = new Map<string, BigVec6>()
  for (const h of stabQueue) {
    const f = bigMat6Vec(h, BASE_FACET_NORMAL_N0)
    facetMap.set(bigVec6Key(f), f)
    const v = bigMat6Vec(h, IDEAL_CUSP_V)
    vertexMap.set(bigVec6Key(v), v)
  }
  const baseCellFacets = Array.from(facetMap.values())
  const baseIdealVertices = Array.from(vertexMap.values())
  const baseFacetReflections = baseCellFacets.map(buildReflection6)
  const baseRidgePairs: [number, number][] = []
  for (let a = 0; a < baseCellFacets.length; a += 1) {
    for (let b = a + 1; b < baseCellFacets.length; b += 1) {
      if (gramPair6(baseCellFacets[a]!, baseCellFacets[b]!) === 2n) {
        baseRidgePairs.push([a, b])
      }
    }
  }
  return {
    simpleGenerators,
    baseCellFacets,
    baseFacetReflections,
    baseIdealVertices,
    baseRidgePairs,
    wb5Order: stabQueue.length,
  }
}

export interface HorosphereLoopSet {
  readonly oneTriLoops: readonly ClosedLoopSpec[]
  readonly twoTriRhombLoops: readonly ClosedLoopSpec[]
  readonly fourTriPatchLoops: readonly ClosedLoopSpec[]
}

// Extract exact 1-triangle (P=3, A=1), 2-triangle diamond (P=4, A=2), and 4-triangle patch (P=6, A=4)
// closed loops strictly inside a triangle subset (either horosphere H_0 or closed V_4).
function extractTriangularLoopSet(
  numLinks: number,
  linkEndpoints: readonly (readonly [number, number])[],
  triangles: readonly (readonly [number, number, number])[],
  maxLoopsPerKind: number,
): HorosphereLoopSet {
  const edgeMap = new Map<string, number>()
  const adj: Set<number>[] = []
  for (let e = 0; e < numLinks; e += 1) {
    const [u, v] = linkEndpoints[e]!
    const a = Math.min(u, v)
    const b = Math.max(u, v)
    edgeMap.set(`${a},${b}`, e)
    while (adj.length <= b) adj.push(new Set<number>())
    adj[a]!.add(b)
    adj[b]!.add(a)
  }
  const encodeStep = (u: number, v: number): number => {
    const a = Math.min(u, v)
    const b = Math.max(u, v)
    const e = edgeMap.get(`${a},${b}`)!
    const [eu] = linkEndpoints[e]!
    return e * 2 + (eu === u ? 0 : 1)
  }
  const edgeToTris = new Map<string, (readonly [number, number, number])[]>()
  for (const t of triangles) {
    const [a, b, c] = t
    for (const [u, v] of [
      [a, b],
      [a, c],
      [b, c],
    ] as [number, number][]) {
      const k = `${Math.min(u, v)},${Math.max(u, v)}`
      if (!edgeToTris.has(k)) edgeToTris.set(k, [])
      edgeToTris.get(k)!.push(t)
    }
  }

  const oneTriLoops: ClosedLoopSpec[] = []
  for (let i = 0; i < triangles.length && oneTriLoops.length < maxLoopsPerKind; i += 1) {
    const [a, b, c] = triangles[i]!
    oneTriLoops.push({
      encodedLinks: Int32Array.from([encodeStep(a, b), encodeStep(b, c), encodeStep(c, a)]),
    })
  }

  const twoTriRhombLoops: ClosedLoopSpec[] = []
  const seenRhomb = new Set<string>()
  for (const [ek, ts] of edgeToTris) {
    if (twoTriRhombLoops.length >= maxLoopsPerKind) break
    const [a, b] = ek.split(',').map(Number) as [number, number]
    for (let i = 0; i < ts.length && twoTriRhombLoops.length < maxLoopsPerKind; i += 1) {
      for (let j = i + 1; j < ts.length && twoTriRhombLoops.length < maxLoopsPerKind; j += 1) {
        const c = ts[i]!.find((x) => x !== a && x !== b)!
        const d = ts[j]!.find((x) => x !== a && x !== b)!
        if (c === d || adj[c]!.has(d)) continue
        const key = [a, b, c, d].sort((x, y) => x - y).join(',')
        if (seenRhomb.has(key)) continue
        seenRhomb.add(key)
        twoTriRhombLoops.push({
          encodedLinks: Int32Array.from([
            encodeStep(a, c),
            encodeStep(c, b),
            encodeStep(b, d),
            encodeStep(d, a),
          ]),
        })
      }
    }
  }

  const fourTriPatchLoops: ClosedLoopSpec[] = []
  const seenFour = new Set<string>()
  for (const [a, b, c] of triangles) {
    if (fourTriPatchLoops.length >= maxLoopsPerKind) break
    const ab = edgeToTris
      .get(`${Math.min(a, b)},${Math.max(a, b)}`)!
      .filter((t) => t[0] !== a || t[1] !== b || t[2] !== c)
    const bc = edgeToTris
      .get(`${Math.min(b, c)},${Math.max(b, c)}`)!
      .filter((t) => t[0] !== a || t[1] !== b || t[2] !== c)
    const ac = edgeToTris
      .get(`${Math.min(a, c)},${Math.max(a, c)}`)!
      .filter((t) => t[0] !== a || t[1] !== b || t[2] !== c)
    if (ab.length === 0 || bc.length === 0 || ac.length === 0) continue
    const d = ab[0]!.find((x) => x !== a && x !== b)!
    const e = bc[0]!.find((x) => x !== b && x !== c)!
    const f = ac[0]!.find((x) => x !== a && x !== c)!
    if (new Set([a, b, c, d, e, f]).size !== 6) continue
    const key = [a, b, c, d, e, f].sort((x, y) => x - y).join(',')
    if (seenFour.has(key)) continue
    seenFour.add(key)
    fourTriPatchLoops.push({
      encodedLinks: Int32Array.from([
        encodeStep(a, d),
        encodeStep(d, b),
        encodeStep(b, e),
        encodeStep(e, c),
        encodeStep(c, f),
        encodeStep(f, a),
      ]),
    })
  }
  return { oneTriLoops, twoTriRhombLoops, fourTriPatchLoops }
}

export interface ClosedQuotientBundle {
  readonly complex: GaugeTwoComplex
  readonly loopSet: HorosphereLoopSet
  readonly triangles: readonly (readonly [number, number, number])[]
}

export function buildOrthoplexMod2FrameQuotient(ctx: OrthoplexGeometryContext): ClosedQuotientBundle {
  const mod2 = (x: bigint): number => Number(((x % 2n) + 2n) % 2n)
  const toArr = (m: BigMat6): Int32Array => {
    const a = new Int32Array(36)
    for (let i = 0; i < 6; i += 1) for (let j = 0; j < 6; j += 1) a[i * 6 + j] = mod2(m[i]![j]!)
    return a
  }
  const g2 = ctx.simpleGenerators.map(toArr)
  const fr2 = ctx.baseFacetReflections.map(toArr)
  const c0 = BASE_CELL_CENTER_C0.map(mod2)
  const verts = ctx.baseIdealVertices.map((v) => v.map(mod2))
  const mul2 = (a: Int32Array, b: Int32Array): Int32Array => {
    const out = new Int32Array(36)
    for (let i = 0; i < 6; i += 1)
      for (let j = 0; j < 6; j += 1) {
        let s = 0
        for (let k = 0; k < 6; k += 1) s += a[i * 6 + k]! * b[k * 6 + j]!
        out[i * 6 + j] = s & 1
      }
    return out
  }
  const mv = (m: Int32Array, v: readonly number[]): string => {
    let s = ''
    for (let i = 0; i < 6; i += 1) {
      let acc = 0
      for (let j = 0; j < 6; j += 1) acc += m[i * 6 + j]! * v[j]!
      s += String(acc & 1)
    }
    return s
  }
  const fKey = (m: Int32Array): string => `${mv(m, c0)}|${verts.map((v) => mv(m, v)).sort().join(',')}`
  const id = new Int32Array(36)
  for (let i = 0; i < 6; i += 1) id[i * 7] = 1
  const idx = new Map<string, number>([[fKey(id), 0]])
  const reps: Int32Array[] = [id]
  for (let q = 0; q < reps.length; q += 1) {
    for (let k = 0; k < 6; k += 1) {
      const nxt = mul2(g2[k]!, reps[q]!)
      const ks = fKey(nxt)
      if (!idx.has(ks)) {
        idx.set(ks, reps.length)
        reps.push(nxt)
      }
    }
  }
  const edgeMap = new Map<string, number>()
  const linkEndpoints: [number, number][] = []
  const getEdge = (u: number, v: number): readonly [number, 1 | -1] => {
    const a = Math.min(u, v)
    const b = Math.max(u, v)
    const k = `${a},${b}`
    let eid = edgeMap.get(k)
    if (eid === undefined) {
      eid = edgeMap.size
      edgeMap.set(k, eid)
      linkEndpoints.push([a, b])
    }
    return [eid, u < v ? 1 : -1]
  }
  const triSet = new Set<string>()
  const triangles: [number, number, number][] = []
  const plaquettes: PlaquetteInput[] = []
  for (let i = 0; i < reps.length; i += 1) {
    const nbrs = fr2.map((fr) => idx.get(fKey(mul2(reps[i]!, fr)))!)
    for (const [a, b] of ctx.baseRidgePairs) {
      const srt = [i, nbrs[a]!, nbrs[b]!].sort((x, y) => x - y) as [number, number, number]
      const tk = `${srt[0]},${srt[1]},${srt[2]}`
      if (!triSet.has(tk)) {
        triSet.add(tk)
        triangles.push(srt)
        const e0 = getEdge(srt[0], srt[1])
        const e1 = getEdge(srt[1], srt[2])
        const e2 = getEdge(srt[2], srt[0])
        plaquettes.push({
          links: [e0[0], e1[0], e2[0]],
          dirs: [e0[1], e1[1], e2[1]],
          kind: 0,
          isBulk: true,
        })
      }
    }
  }
  const complex = buildGaugeTwoComplex(
    'Closed {3,3,3,4,3} Q_2 Quotient (48 cells, z_plaq=5)',
    reps.length,
    linkEndpoints,
    plaquettes,
  )
  return { complex, loopSet: extractTriangularLoopSet(linkEndpoints.length, linkEndpoints, triangles, 240), triangles }
}

export interface V4AndCoverBundle {
  readonly v4: ClosedQuotientBundle
  readonly cover384: ClosedQuotientBundle
  readonly h1RankMod2: number
  readonly v4SpuriousThreeCycles: number
  readonly cover384SpuriousThreeCycles: number
}

export function buildOrthoplexMod4QuotientAndH1Cover(ctx: OrthoplexGeometryContext): V4AndCoverBundle {
  const mod4 = (x: bigint): number => Number(((x % 4n) + 4n) % 4n)
  const toArr = (m: BigMat6): Int32Array => {
    const a = new Int32Array(36)
    for (let i = 0; i < 6; i += 1) for (let j = 0; j < 6; j += 1) a[i * 6 + j] = mod4(m[i]![j]!)
    return a
  }
  const g4 = ctx.simpleGenerators.map(toArr)
  const fr4 = ctx.baseFacetReflections.map(toArr)
  const c0 = BASE_CELL_CENTER_C0.map(mod4)
  const mul4 = (a: Int32Array, b: Int32Array): Int32Array => {
    const out = new Int32Array(36)
    for (let i = 0; i < 6; i += 1)
      for (let j = 0; j < 6; j += 1) {
        let s = 0
        for (let k = 0; k < 6; k += 1) s += a[i * 6 + k]! * b[k * 6 + j]!
        out[i * 6 + j] = s & 3
      }
    return out
  }
  const vKey = (m: Int32Array): string => {
    let s = ''
    for (let i = 0; i < 6; i += 1) {
      let acc = 0
      for (let j = 0; j < 6; j += 1) acc += m[i * 6 + j]! * c0[j]!
      s += (i === 0 ? '' : ',') + (acc & 3)
    }
    return s
  }
  const id = new Int32Array(36)
  for (let i = 0; i < 6; i += 1) id[i * 7] = 1
  const idx = new Map<string, number>([[vKey(id), 0]])
  const reps: Int32Array[] = [id]
  for (let q = 0; q < reps.length; q += 1) {
    for (let k = 0; k < 6; k += 1) {
      const nxt = mul4(g4[k]!, reps[q]!)
      const ks = vKey(nxt)
      if (!idx.has(ks)) {
        idx.set(ks, reps.length)
        reps.push(nxt)
      }
    }
  }
  const numV = reps.length
  const edgeMap = new Map<string, number>()
  const linkEndpoints: [number, number][] = []
  const getEdge = (u: number, v: number): readonly [number, 1 | -1] => {
    const a = Math.min(u, v)
    const b = Math.max(u, v)
    const k = `${a},${b}`
    let eid = edgeMap.get(k)
    if (eid === undefined) {
      eid = edgeMap.size
      edgeMap.set(k, eid)
      linkEndpoints.push([a, b])
    }
    return [eid, u < v ? 1 : -1]
  }
  const triSet = new Set<string>()
  const triangles: [number, number, number][] = []
  const plaquettes: PlaquetteInput[] = []
  for (let i = 0; i < numV; i += 1) {
    const nbrs = fr4.map((fr) => idx.get(vKey(mul4(reps[i]!, fr)))!)
    for (const [a, b] of ctx.baseRidgePairs) {
      const srt = [i, nbrs[a]!, nbrs[b]!].sort((x, y) => x - y) as [number, number, number]
      const tk = `${srt[0]},${srt[1]},${srt[2]}`
      if (!triSet.has(tk)) {
        triSet.add(tk)
        triangles.push(srt)
        const e0 = getEdge(srt[0], srt[1])
        const e1 = getEdge(srt[1], srt[2])
        const e2 = getEdge(srt[2], srt[0])
        plaquettes.push({
          links: [e0[0], e1[0], e2[0]],
          dirs: [e0[1], e1[1], e2[1]],
          kind: 0,
          isBulk: true,
        })
      }
    }
  }
  const numE = linkEndpoints.length
  const v4Complex = buildGaugeTwoComplex(
    'Closed {3,3,3,4,3} V_4 Quotient (96 cells, z_plaq=5)',
    numV,
    linkEndpoints,
    plaquettes,
  )

  // Compute exact GF(2) cohomology basis H^1(V_4, Z_2) on non-spanning-tree edges
  const adjList: [number, number][][] = Array.from({ length: numV }, () => [])
  const adjSets: Set<number>[] = Array.from({ length: numV }, () => new Set())
  for (let e = 0; e < numE; e += 1) {
    const [u, v] = linkEndpoints[e]!
    adjList[u]!.push([v, e])
    adjList[v]!.push([u, e])
    adjSets[u]!.add(v)
    adjSets[v]!.add(u)
  }
  const visited = new Uint8Array(numV)
  visited[0] = 1
  const isTreeEdge = new Uint8Array(numE)
  const queue = [0]
  for (let h = 0; h < queue.length; h += 1) {
    for (const [v, e] of adjList[queue[h]!]!) {
      if (!visited[v]) {
        visited[v] = 1
        isTreeEdge[e] = 1
        queue.push(v)
      }
    }
  }
  const nonTreeEdges: number[] = []
  const edgeToCol = new Int32Array(numE).fill(-1)
  for (let e = 0; e < numE; e += 1) {
    if (!isTreeEdge[e]) {
      edgeToCol[e] = nonTreeEdges.length
      nonTreeEdges.push(e)
    }
  }
  const nCols = nonTreeEdges.length
  const words = Math.ceil(nCols / 32)
  const ctz32 = (x: number): number => 31 - Math.clz32(x & -x)
  const pivotRows = new Map<number, Uint32Array>()
  for (const pl of plaquettes) {
    const row = new Uint32Array(words)
    for (const e of pl.links) {
      const col = edgeToCol[e]!
      if (col >= 0) row[col >>> 5] = row[col >>> 5]! ^ (1 << (col & 31))
    }
    for (let w = 0; w < words; w += 1) {
      while (row[w] !== 0) {
        const p = w * 32 + ctz32(row[w]!)
        const basisRow = pivotRows.get(p)
        if (!basisRow) {
          pivotRows.set(p, row)
          w = words
          break
        }
        for (let j = w; j < words; j += 1) row[j] = row[j]! ^ basisRow[j]!
      }
    }
  }
  const pivotList = Array.from(pivotRows.keys()).sort((a, b) => b - a)
  for (const p of pivotList) {
    const rp = pivotRows.get(p)!
    for (const q of pivotList) {
      if (q >= p) continue
      const rq = pivotRows.get(q)!
      if ((rq[p >>> 5]! >>> (p & 31)) & 1) {
        for (let j = p >>> 5; j < words; j += 1) rq[j] = rq[j]! ^ rp[j]!
      }
    }
  }
  const freeCols: number[] = []
  for (let c = 0; c < nCols; c += 1) if (!pivotRows.has(c)) freeCols.push(c)
  const cocycles: Uint8Array[] = freeCols.map((fc) => {
    const om = new Uint8Array(numE)
    om[nonTreeEdges[fc]!] = 1
    for (const [p, rp] of pivotRows) {
      if ((rp[fc >>> 5]! >>> (fc & 31)) & 1) om[nonTreeEdges[p]!] = 1
    }
    return om
  })

  // Count spurious non-ridge graph 3-cycles in V_4 and greedily pick the 2 best cocycles for 384-cell cover
  const spuriousTriEdges: [number, number, number][] = []
  for (let i = 0; i < numV; i += 1) {
    for (const j of adjSets[i]!) {
      if (j <= i) continue
      for (const k of adjSets[j]!) {
        if (k > j && adjSets[i]!.has(k) && !triSet.has(`${i},${j},${k}`)) {
          spuriousTriEdges.push([
            edgeMap.get(`${i},${j}`)!,
            edgeMap.get(`${j},${k}`)!,
            edgeMap.get(`${i},${k}`)!,
          ])
        }
      }
    }
  }
  let bestA = 0
  let bestB = 1
  let bestKilled = -1
  for (let a = 0; a < cocycles.length; a += 1) {
    for (let b = a + 1; b < cocycles.length; b += 1) {
      let killed = 0
      const oa = cocycles[a]!
      const ob = cocycles[b]!
      for (const [e0, e1, e2] of spuriousTriEdges) {
        if ((oa[e0]! ^ oa[e1]! ^ oa[e2]!) !== 0 || (ob[e0]! ^ ob[e1]! ^ ob[e2]!) !== 0) killed += 1
      }
      if (killed > bestKilled) {
        bestKilled = killed
        bestA = a
        bestB = b
      }
    }
  }
  const omegaA = cocycles[bestA]!
  const omegaB = cocycles[bestB]!

  // Build exact 4-fold Z_2^2 flat-cocycle cover V_4^(4) (384 cells, 6,144 links, 10,240 ridge triangles)
  const coverEndpoints: [number, number][] = []
  const coverEdgeLookup = new Map<string, number>()
  const twistOfEdge = new Uint8Array(numE)
  for (let e = 0; e < numE; e += 1) {
    twistOfEdge[e] = (omegaA[e]! & 1) | ((omegaB[e]! & 1) << 1)
    const [u, v] = linkEndpoints[e]!
    for (let sheet = 0; sheet < 4; sheet += 1) {
      const cu = u * 4 + sheet
      const cv = v * 4 + (sheet ^ twistOfEdge[e]!)
      const a = Math.min(cu, cv)
      const b = Math.max(cu, cv)
      const eid = coverEndpoints.length
      coverEndpoints.push([a, b])
      coverEdgeLookup.set(`${a},${b}`, eid)
    }
  }
  const coverTriangles: [number, number, number][] = []
  const coverPlaquettes: PlaquetteInput[] = []
  const getCoverEdge = (u: number, v: number): readonly [number, 1 | -1] => {
    const a = Math.min(u, v)
    const b = Math.max(u, v)
    const eid = coverEdgeLookup.get(`${a},${b}`)!
    const [eu] = coverEndpoints[eid]!
    return [eid, eu === u ? 1 : -1]
  }
  for (const [u, v, w] of triangles) {
    const tUV = twistOfEdge[edgeMap.get(`${u},${v}`)!]!
    const tUW = twistOfEdge[edgeMap.get(`${u},${w}`)!]!
    for (let sheet = 0; sheet < 4; sheet += 1) {
      const cu = u * 4 + sheet
      const cv = v * 4 + (sheet ^ tUV)
      const cw = w * 4 + (sheet ^ tUW)
      const srt = [cu, cv, cw].sort((x, y) => x - y) as [number, number, number]
      coverTriangles.push(srt)
      const e0 = getCoverEdge(srt[0], srt[1])
      const e1 = getCoverEdge(srt[1], srt[2])
      const e2 = getCoverEdge(srt[2], srt[0])
      coverPlaquettes.push({
        links: [e0[0], e1[0], e2[0]],
        dirs: [e0[1], e1[1], e2[1]],
        kind: 0,
        isBulk: true,
      })
    }
  }
  const coverComplex = buildGaugeTwoComplex(
    'Closed {3,3,3,4,3} V_4^(4) H^1 Cover (384 cells, z_plaq=5)',
    numV * 4,
    coverEndpoints,
    coverPlaquettes,
  )

  return {
    v4: {
      complex: v4Complex,
      loopSet: extractTriangularLoopSet(numE, linkEndpoints, triangles, 240),
      triangles,
    },
    cover384: {
      complex: coverComplex,
      loopSet: extractTriangularLoopSet(coverEndpoints.length, coverEndpoints, coverTriangles, 240),
      triangles: coverTriangles,
    },
    h1RankMod2: cocycles.length,
    v4SpuriousThreeCycles: spuriousTriEdges.length,
    cover384SpuriousThreeCycles: (spuriousTriEdges.length - bestKilled) * 4,
  }
}

export interface OpenBallB2Bundle {
  readonly freeComplex: GaugeTwoComplex
  readonly fixedBoundaryComplex: GaugeTwoComplex
  readonly shellCounts: readonly [number, number, number]
  readonly interiorLinkCount: number
  readonly boundaryLinkCount: number
  readonly horosphereH0CellCount: number
  readonly horosphereH0LoopSet: HorosphereLoopSet
}

export function buildOrthoplexOpenBallB2(ctx: OrthoplexGeometryContext): OpenBallB2Bundle {
  const frInt = ctx.baseFacetReflections.map((m) => {
    const a = new Int32Array(36)
    for (let i = 0; i < 6; i += 1) for (let j = 0; j < 6; j += 1) a[i * 6 + j] = Number(m[i]![j]!)
    return a
  })
  const c0 = BASE_CELL_CENTER_C0.map(Number)
  const vCusp = IDEAL_CUSP_V.map(Number)
  const gramInt = GRAM_33343.map((row) => row.map(Number))
  const pairInt = (a: readonly number[], b: readonly number[]): number => {
    let s = 0
    for (let i = 0; i < 6; i += 1) {
      let gb = 0
      for (let j = 0; j < 6; j += 1) gb += gramInt[i]![j]! * b[j]!
      s += a[i]! * gb
    }
    return s
  }
  const mulInt = (a: Int32Array, b: Int32Array): Int32Array => {
    const out = new Int32Array(36)
    for (let i = 0; i < 6; i += 1)
      for (let k = 0; k < 6; k += 1) {
        const aik = a[i * 6 + k]!
        if (aik === 0) continue
        for (let j = 0; j < 6; j += 1) out[i * 6 + j] = out[i * 6 + j]! + aik * b[k * 6 + j]!
      }
    return out
  }
  const centerOf = (m: Int32Array): number[] => {
    const out = [0, 0, 0, 0, 0, 0]
    for (let i = 0; i < 6; i += 1)
      for (let j = 0; j < 6; j += 1) out[i] = out[i]! + m[i * 6 + j]! * c0[j]!
    return out
  }
  const id = new Int32Array(36)
  for (let i = 0; i < 6; i += 1) id[i * 7] = 1
  const idx = new Map<string, number>([[centerOf(id).join(','), 0]])
  const reps: Int32Array[] = [id]
  const shellOf: number[] = [0]
  const cuspHeight: number[] = [-pairInt(c0, vCusp)]
  let frontier = [0]
  const shellCounts: [number, number, number] = [1, 0, 0]
  for (let sh = 1; sh <= 2; sh += 1) {
    const next: number[] = []
    for (const u of frontier) {
      for (let f = 0; f < 32; f += 1) {
        const gn = mulInt(reps[u]!, frInt[f]!)
        const cn = centerOf(gn)
        const ks = cn.join(',')
        if (!idx.has(ks)) {
          const nid = reps.length
          idx.set(ks, nid)
          reps.push(gn)
          shellOf.push(sh)
          cuspHeight.push(-pairInt(cn, vCusp))
          next.push(nid)
        }
      }
    }
    shellCounts[sh] = next.length
    frontier = next
  }

  const numV = reps.length
  const edgeMap = new Map<string, number>()
  const linkEndpoints: [number, number][] = []
  const getEdge = (u: number, v: number): readonly [number, 1 | -1] => {
    const a = Math.min(u, v)
    const b = Math.max(u, v)
    const k = `${a},${b}`
    let eid = edgeMap.get(k)
    if (eid === undefined) {
      eid = edgeMap.size
      edgeMap.set(k, eid)
      linkEndpoints.push([a, b])
    }
    return [eid, u < v ? 1 : -1]
  }
  const triSet = new Set<string>()
  const plaquettes: PlaquetteInput[] = []
  const h0Triangles: [number, number, number][] = []
  for (let i = 0; i < numV; i += 1) {
    const nbrs = frInt.map((fr) => idx.get(centerOf(mulInt(reps[i]!, fr)).join(',')))
    for (const [a, b] of ctx.baseRidgePairs) {
      const v = nbrs[a]
      const w = nbrs[b]
      if (v === undefined || w === undefined) continue
      const srt = [i, v, w].sort((x, y) => x - y) as [number, number, number]
      const tk = `${srt[0]},${srt[1]},${srt[2]}`
      if (!triSet.has(tk)) {
        triSet.add(tk)
        const e0 = getEdge(srt[0], srt[1])
        const e1 = getEdge(srt[1], srt[2])
        const e2 = getEdge(srt[2], srt[0])
        const isBulk = shellOf[srt[0]]! <= 1 && shellOf[srt[1]]! <= 1 && shellOf[srt[2]]! <= 1
        plaquettes.push({
          links: [e0[0], e1[0], e2[0]],
          dirs: [e0[1], e1[1], e2[1]],
          kind: 0,
          isBulk,
        })
        if (cuspHeight[srt[0]] === 2 && cuspHeight[srt[1]] === 2 && cuspHeight[srt[2]] === 2) {
          h0Triangles.push(srt)
        }
      }
    }
  }

  const linkFixed = new Uint8Array(linkEndpoints.length)
  let interiorLinkCount = 0
  let boundaryLinkCount = 0
  for (let e = 0; e < linkEndpoints.length; e += 1) {
    const [u, v] = linkEndpoints[e]!
    if (shellOf[u] === 2 && shellOf[v] === 2) {
      linkFixed[e] = 1
      boundaryLinkCount += 1
    } else {
      interiorLinkCount += 1
    }
  }
  const horosphereH0CellCount = cuspHeight.filter((h) => h === 2).length
  const horosphereH0LoopSet = extractTriangularLoopSet(
    linkEndpoints.length,
    linkEndpoints,
    h0Triangles,
    240,
  )

  return {
    freeComplex: buildGaugeTwoComplex(
      'Open {3,3,3,4,3} Ball B_2 (625 cells, free bdry)',
      numV,
      linkEndpoints,
      plaquettes,
    ),
    fixedBoundaryComplex: buildGaugeTwoComplex(
      'Open {3,3,3,4,3} Ball B_2 (625 cells, cold-fixed bdry)',
      numV,
      linkEndpoints,
      plaquettes,
      linkFixed,
    ),
    shellCounts,
    interiorLinkCount,
    boundaryLinkCount,
    horosphereH0CellCount,
    horosphereH0LoopSet,
  }
}

export function buildEmbedded3434Mod3Quotient(ctx: OrthoplexGeometryContext): GaugeTwoComplex {
  const s = ctx.simpleGenerators
  const rStarRefl = buildReflection6(EMBEDDED_3434_FIFTH_ROOT)
  const embGens: readonly BigMat6[] = [s[2]!, s[3]!, s[4]!, s[5]!, rStarRefl]
  // F_4 = <s_2, s_3, s_4, s_5> fixes EMBEDDED_24CELL_CENTER
  const f4Seen = new Set<string>([bigMat6Key(IDENTITY_6)])
  const f4Queue: BigMat6[] = [IDENTITY_6]
  for (let q = 0; q < f4Queue.length; q += 1) {
    const cur = f4Queue[q]!
    for (let k = 0; k < 4; k += 1) {
      const nxt = bigMat6Mul(embGens[k]!, cur)
      const key = bigMat6Key(nxt)
      if (!f4Seen.has(key)) {
        f4Seen.add(key)
        f4Queue.push(nxt)
      }
    }
  }
  const f24Map = new Map<string, BigVec6>()
  for (const h of f4Queue) {
    const n = bigMat6Vec(h, EMBEDDED_3434_FIFTH_ROOT)
    f24Map.set(bigVec6Key(n), n)
  }
  const f24 = Array.from(f24Map.values())
  const f24Refls = f24.map(buildReflection6)
  const ridgePairs: [number, number][] = []
  for (let a = 0; a < f24.length; a += 1) {
    for (let b = a + 1; b < f24.length; b += 1) {
      if (gramPair6(f24[a]!, f24[b]!) === 0n) ridgePairs.push([a, b])
    }
  }

  const mod3 = (x: bigint): number => Number(((x % 3n) + 3n) % 3n)
  const toArr3 = (m: BigMat6): Int32Array => {
    const a = new Int32Array(36)
    for (let i = 0; i < 6; i += 1) for (let j = 0; j < 6; j += 1) a[i * 6 + j] = mod3(m[i]![j]!)
    return a
  }
  const mul3 = (a: Int32Array, b: Int32Array): Int32Array => {
    const out = new Int32Array(36)
    for (let i = 0; i < 6; i += 1)
      for (let j = 0; j < 6; j += 1) {
        let acc = 0
        for (let k = 0; k < 6; k += 1) acc += a[i * 6 + k]! * b[k * 6 + j]!
        out[i * 6 + j] = acc % 3
      }
    return out
  }
  const eg3 = embGens.map(toArr3)
  const fr3 = f24Refls.map(toArr3)
  const c24 = EMBEDDED_24CELL_CENTER.map(mod3)
  const vKey3 = (m: Int32Array): string => {
    let str = ''
    for (let i = 0; i < 6; i += 1) {
      let acc = 0
      for (let j = 0; j < 6; j += 1) acc += m[i * 6 + j]! * c24[j]!
      str += (i === 0 ? '' : ',') + (acc % 3)
    }
    return str
  }
  const id = new Int32Array(36)
  for (let i = 0; i < 6; i += 1) id[i * 7] = 1
  const idx = new Map<string, number>([[vKey3(id), 0]])
  const reps: Int32Array[] = [id]
  for (let q = 0; q < reps.length; q += 1) {
    for (let k = 0; k < 5; k += 1) {
      const nxt = mul3(eg3[k]!, reps[q]!)
      const ks = vKey3(nxt)
      if (!idx.has(ks)) {
        idx.set(ks, reps.length)
        reps.push(nxt)
      }
    }
  }
  const edgeMap = new Map<string, number>()
  const linkEndpoints: [number, number][] = []
  const getEdge = (u: number, v: number): readonly [number, 1 | -1] => {
    const a = Math.min(u, v)
    const b = Math.max(u, v)
    const k = `${a},${b}`
    let eid = edgeMap.get(k)
    if (eid === undefined) {
      eid = edgeMap.size
      edgeMap.set(k, eid)
      linkEndpoints.push([a, b])
    }
    return [eid, u < v ? 1 : -1]
  }
  const sqSet = new Set<string>()
  const plaquettes: PlaquetteInput[] = []
  for (let i = 0; i < reps.length; i += 1) {
    const m = reps[i]!
    const nbrs = fr3.map((fr) => idx.get(vKey3(mul3(m, fr)))!)
    for (const [a, b] of ridgePairs) {
      const u = i
      const v = nbrs[a]!
      const x = nbrs[b]!
      const w = idx.get(vKey3(mul3(mul3(m, fr3[a]!), fr3[b]!)))!
      if (new Set([u, v, w, x]).size !== 4) continue
      const key = [u, v, w, x].sort((p, q) => p - q).join(',')
      if (!sqSet.has(key)) {
        sqSet.add(key)
        const e0 = getEdge(u, v)
        const e1 = getEdge(v, w)
        const e2 = getEdge(w, x)
        const e3 = getEdge(x, u)
        plaquettes.push({
          links: [e0[0], e1[0], e2[0], e3[0]],
          dirs: [e0[1], e1[1], e2[1], e3[1]],
          kind: 0,
          isBulk: true,
        })
      }
    }
  }
  return buildGaugeTwoComplex(
    'Closed {3,4,3,4} Embedded Mod-3 Quotient (90 cells, z_plaq=8 sq)',
    reps.length,
    linkEndpoints,
    plaquettes,
  )
}

// =================================================================================================
// SECTION 4. PHASE-SCAN & VERIFICATION RUNNERS
// =================================================================================================

export interface EngineVerificationReport {
  readonly besselChecks: readonly {
    readonly alpha: number
    readonly exactMean: number
    readonly sampledMean: number
    readonly zScore: number
  }[]
  readonly maxBesselZScore: number
  readonly fundAdjSinglePlaqExact: number
  readonly fundAdjSinglePlaqSampled: number
  readonly fundAdjSinglePlaqZScore: number
  readonly su2GaugeInvarianceActionError: number
  readonly su2GaugeInvariancePlaqError: number
  readonly su2OverRelaxActionDrift: number
  readonly su3UnitarityError: number
  readonly su3DetError: number
  readonly su3GaugeInvarianceActionError: number
  readonly su3OverRelaxActionDrift: number
  readonly v4WeakCouplingEquipartitionRatio: number
  readonly bitReproducible: boolean
}

export function runEngineVerification(v4Complex: GaugeTwoComplex): EngineVerificationReport {
  const rng = new DeterministicSequence(0x56494245)

  // 1. SU(2) heatbath Bessel ratio check
  const besselChecks: { alpha: number; exactMean: number; sampledMean: number; zScore: number }[] = []
  let maxBesselZScore = 0
  for (const alpha of [0.5, 1.5, 4.0]) {
    const exactMean = exactBesselRatioI2OverI1(alpha)
    const nSamples = 24000
    let sum = 0
    let sumSq = 0
    for (let i = 0; i < nSamples; i += 1) {
      const x = sampleSu2HeatbathX0(alpha, rng)
      sum += x
      sumSq += x * x
    }
    const mean = sum / nSamples
    const stdErr = Math.sqrt(Math.max(1e-12, (sumSq / nSamples - mean * mean) / nSamples))
    const zScore = Math.abs(mean - exactMean) / stdErr
    if (zScore > maxBesselZScore) maxBesselZScore = zScore
    besselChecks.push({ alpha, exactMean, sampledMean: mean, zScore })
  }

  // 2. Single-plaquette SU(2) fundamental-adjoint Metropolis vs exact Gauss-Legendre integral
  const testBetaF = 1.5
  const testBetaA = -0.8
  const fundAdjSinglePlaqExact = exactSinglePlaquetteSu2FundAdjMean(testBetaF, testBetaA)
  let faSum = 0
  let faSq = 0
  const faSamples = 20000
  let u0 = 1, u1 = 0, u2 = 0, u3 = 0
  const eval1 = (x: number): number => testBetaF * x + (testBetaA * (4 * x * x - 1)) / 3
  let curVal = eval1(u0)
  for (let i = 0; i < 2000 + faSamples; i += 1) {
    for (let hit = 0; hit < 4; hit += 1) {
      const dx1 = (2 * rng.nextOpenUnit() - 1) * 0.65
      const dx2 = (2 * rng.nextOpenUnit() - 1) * 0.65
      const dx3 = (2 * rng.nextOpenUnit() - 1) * 0.65
      const d0 = Math.sqrt(Math.max(0.01, 1 - dx1 * dx1 - dx2 * dx2 - dx3 * dx3))
      const invD = 1 / Math.hypot(d0, dx1, dx2, dx3)
      const r0 = d0 * invD, r1 = dx1 * invD, r2 = dx2 * invD, r3 = dx3 * invD
      const n0 = r0 * u0 - r1 * u1 - r2 * u2 - r3 * u3
      const n1 = r0 * u1 + r1 * u0 - (r2 * u3 - r3 * u2)
      const n2 = r0 * u2 + r2 * u0 - (r3 * u1 - r1 * u3)
      const n3 = r0 * u3 + r3 * u0 - (r1 * u2 - r2 * u1)
      const prop = eval1(n0)
      if (prop >= curVal || rng.nextOpenUnit() < Math.exp(prop - curVal)) {
        const invN = 1 / Math.hypot(n0, n1, n2, n3)
        u0 = n0 * invN
        u1 = n1 * invN
        u2 = n2 * invN
        u3 = n3 * invN
        curVal = prop
      }
    }
    if (i >= 2000) {
      faSum += u0
      faSq += u0 * u0
    }
  }
  const fundAdjSinglePlaqSampled = faSum / faSamples
  // Account for modest autocorrelation (~2x) in standard error
  const faStdErr = Math.sqrt((2.0 * (faSq / faSamples - fundAdjSinglePlaqSampled ** 2)) / faSamples)
  const fundAdjSinglePlaqZScore = Math.abs(fundAdjSinglePlaqSampled - fundAdjSinglePlaqExact) / faStdErr

  // 3. SU(2) gauge invariance & over-relaxation conservation on V_4
  const su2Links = initSu2Links(v4Complex, false, new DeterministicSequence(12345))
  sweepSu2Wilson(v4Complex, su2Links, 2.5, 2.5, new DeterministicSequence(12346), false)
  const beforeSu2 = measureSu2Plaquettes(v4Complex, su2Links, 2.5, 2.5)
  const orLinks = new Float64Array(su2Links)
  sweepSu2Wilson(v4Complex, orLinks, 2.5, 2.5, new DeterministicSequence(12347), true)
  const afterOrSu2 = measureSu2Plaquettes(v4Complex, orLinks, 2.5, 2.5)
  const su2OverRelaxActionDrift = Math.abs(afterOrSu2.totalActionWilson - beforeSu2.totalActionWilson)

  // Apply random SU(2) local gauge transform g_u U_{uv} g_v^dag
  const gSu2 = new Float64Array(v4Complex.numVertices * 4)
  for (let v = 0; v < v4Complex.numVertices; v += 1) writeHaarRandomSu2(gSu2, v * 4, rng)
  const gaugedSu2 = new Float64Array(su2Links.length)
  const tmpQ = new Float64Array(4)
  for (let e = 0; e < v4Complex.numLinks; e += 1) {
    const [u, v] = v4Complex.linkEndpoints[e]!
    const uo = u * 4, vo = v * 4, eo = e * 4
    mulSu2Quat(
      gSu2[uo]!, gSu2[uo + 1]!, gSu2[uo + 2]!, gSu2[uo + 3]!,
      su2Links[eo]!, su2Links[eo + 1]!, su2Links[eo + 2]!, su2Links[eo + 3]!,
      tmpQ,
    )
    mulSu2Quat(
      tmpQ[0]!, tmpQ[1]!, tmpQ[2]!, tmpQ[3]!,
      gSu2[vo]!, -gSu2[vo + 1]!, -gSu2[vo + 2]!, -gSu2[vo + 3]!,
      gaugedSu2,
      eo,
    )
  }
  const afterGaugeSu2 = measureSu2Plaquettes(v4Complex, gaugedSu2, 2.5, 2.5)
  const su2GaugeInvarianceActionError = Math.abs(afterGaugeSu2.totalActionWilson - beforeSu2.totalActionWilson)
  const su2GaugeInvariancePlaqError = Math.abs(afterGaugeSu2.bulkKind0 - beforeSu2.bulkKind0)

  // 4. SU(3) unitarity, det, gauge invariance, and over-relaxation conservation on V_4
  const su3Links = initSu3Links(v4Complex, false, new DeterministicSequence(54321))
  sweepSu3CabibboMarinari(v4Complex, su3Links, 6.0, 6.0, new DeterministicSequence(54322), false)
  let su3UnitarityError = 0
  let su3DetError = 0
  for (let e = 0; e < Math.min(64, v4Complex.numLinks); e += 1) {
    const errs = su3UnitarityAndDetError(su3Links, e * 18)
    if (errs.unitarityError > su3UnitarityError) su3UnitarityError = errs.unitarityError
    if (errs.detError > su3DetError) su3DetError = errs.detError
  }
  const beforeSu3 = measureSu3Plaquettes(v4Complex, su3Links, 6.0, 6.0)
  const orSu3 = new Float64Array(su3Links)
  sweepSu3CabibboMarinari(v4Complex, orSu3, 6.0, 6.0, new DeterministicSequence(54323), true)
  const afterOrSu3 = measureSu3Plaquettes(v4Complex, orSu3, 6.0, 6.0)
  const su3OverRelaxActionDrift = Math.abs(afterOrSu3.totalActionWilson - beforeSu3.totalActionWilson)

  const gSu3 = new Float64Array(v4Complex.numVertices * 18)
  for (let v = 0; v < v4Complex.numVertices; v += 1) writeHaarRandomSu3(gSu3, v * 18, rng)
  const gaugedSu3 = new Float64Array(su3Links.length)
  const tmpM = new Float64Array(18)
  const gDag = new Float64Array(18)
  for (let e = 0; e < v4Complex.numLinks; e += 1) {
    const [u, v] = v4Complex.linkEndpoints[e]!
    mulSu3Matrices(gSu3, u * 18, su3Links, e * 18, tmpM)
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        gDag[r * 6 + 2 * c] = gSu3[v * 18 + c * 6 + 2 * r]!
        gDag[r * 6 + 2 * c + 1] = -gSu3[v * 18 + c * 6 + 2 * r + 1]!
      }
    }
    const outM = new Float64Array(18)
    mulSu3Matrices(tmpM, 0, gDag, 0, outM)
    gaugedSu3.set(outM, e * 18)
  }
  const afterGaugeSu3 = measureSu3Plaquettes(v4Complex, gaugedSu3, 6.0, 6.0)
  const su3GaugeInvarianceActionError = Math.abs(afterGaugeSu3.totalActionWilson - beforeSu3.totalActionWilson)

  // 5. Weak-coupling equipartition on V_4 at beta = 20: <1 - P> / [3 / (2 beta rho_Bianchi)] -> 1
  const eqBeta = 20.0
  const eqRng = new DeterministicSequence(77777)
  const eqLinks = initSu2Links(v4Complex, true, eqRng)
  for (let s = 0; s < 30; s += 1) {
    sweepSu2Wilson(v4Complex, eqLinks, eqBeta, eqBeta, eqRng, false)
    sweepSu2Wilson(v4Complex, eqLinks, eqBeta, eqBeta, eqRng, true)
  }
  let oneMinusPSum = 0
  for (let s = 0; s < 40; s += 1) {
    sweepSu2Wilson(v4Complex, eqLinks, eqBeta, eqBeta, eqRng, false)
    sweepSu2Wilson(v4Complex, eqLinks, eqBeta, eqBeta, eqRng, true)
    oneMinusPSum += 1 - measureSu2Plaquettes(v4Complex, eqLinks, eqBeta, eqBeta).bulkKind0
  }
  const expectedOneMinusP = 3 / (2 * eqBeta * v4Complex.bianchiRedundancyRatio)
  const v4WeakCouplingEquipartitionRatio = oneMinusPSum / 40 / expectedOneMinusP

  // 6. Bit-reproducibility check
  const repA = initSu2Links(v4Complex, false, new DeterministicSequence(9999))
  sweepSu2Wilson(v4Complex, repA, 2.0, 2.0, new DeterministicSequence(9998), false)
  const repB = initSu2Links(v4Complex, false, new DeterministicSequence(9999))
  sweepSu2Wilson(v4Complex, repB, 2.0, 2.0, new DeterministicSequence(9998), false)
  let bitReproducible = true
  for (let i = 0; i < repA.length; i += 1) {
    if (repA[i] !== repB[i]) {
      bitReproducible = false
      break
    }
  }

  return {
    besselChecks,
    maxBesselZScore,
    fundAdjSinglePlaqExact,
    fundAdjSinglePlaqSampled,
    fundAdjSinglePlaqZScore,
    su2GaugeInvarianceActionError,
    su2GaugeInvariancePlaqError,
    su2OverRelaxActionDrift,
    su3UnitarityError,
    su3DetError,
    su3GaugeInvarianceActionError,
    su3OverRelaxActionDrift,
    v4WeakCouplingEquipartitionRatio,
    bitReproducible,
  }
}

export interface HysteresisPoint {
  readonly beta0: number
  readonly beta1: number
  readonly coldBulk0: number
  readonly hotBulk0: number
  readonly gapBulk0: number
  readonly coldBdry0: number
  readonly hotBdry0: number
  readonly coldBulk1: number
  readonly hotBulk1: number
  readonly gapBulk1: number
  readonly coldSusceptibility: number
  readonly hotSusceptibility: number
}

export interface WilsonCreutzRow {
  readonly beta: number
  readonly wSmall: number
  readonly wMedium: number
  readonly wLarge: number
  readonly creutzRatio: number | null
}

function runSu2HysteresisScan(
  complex: GaugeTwoComplex,
  points: readonly (readonly [number, number])[],
  thermSweeps: number,
  measSweeps: number,
  baseSeed: number,
): HysteresisPoint[] {
  const rows: HysteresisPoint[] = []
  for (let pIdx = 0; pIdx < points.length; pIdx += 1) {
    const [beta0, beta1] = points[pIdx]!
    const runOne = (coldStart: boolean, seed: number) => {
      const sequence = new DeterministicSequence(seed)
      const links = initSu2Links(complex, coldStart, sequence)
      for (let s = 0; s < thermSweeps; s += 1) {
        sweepSu2Wilson(complex, links, beta0, beta1, sequence, false)
        sweepSu2Wilson(complex, links, beta0, beta1, sequence, true)
      }
      let sB0 = 0, sB0Sq = 0, sBd0 = 0, sB1 = 0
      for (let s = 0; s < measSweeps; s += 1) {
        sweepSu2Wilson(complex, links, beta0, beta1, sequence, false)
        sweepSu2Wilson(complex, links, beta0, beta1, sequence, true)
        const snap = measureSu2Plaquettes(complex, links, beta0, beta1)
        sB0 += snap.bulkKind0
        sB0Sq += snap.bulkKind0 * snap.bulkKind0
        sBd0 += snap.boundaryKind0
        sB1 += snap.bulkKind1
      }
      const m0 = sB0 / measSweeps
      const chi = complex.numBulkKind0Plaquettes * Math.max(0, sB0Sq / measSweeps - m0 * m0)
      return { m0, bdry0: sBd0 / measSweeps, m1: sB1 / measSweeps, chi }
    }
    const c = runOne(true, baseSeed + pIdx * 17 + 1)
    const h = runOne(false, baseSeed + pIdx * 17 + 9001)
    rows.push({
      beta0,
      beta1,
      coldBulk0: c.m0,
      hotBulk0: h.m0,
      gapBulk0: c.m0 - h.m0,
      coldBdry0: c.bdry0,
      hotBdry0: h.bdry0,
      coldBulk1: c.m1,
      hotBulk1: h.m1,
      gapBulk1: c.m1 - h.m1,
      coldSusceptibility: c.chi,
      hotSusceptibility: h.chi,
    })
  }
  return rows
}

function runFundAdjScan(
  complex: GaugeTwoComplex,
  betaA: number,
  betaFValues: readonly number[],
  thermSweeps: number,
  measSweeps: number,
  baseSeed: number,
): readonly {
  readonly betaF: number
  readonly betaA: number
  readonly coldPlaq: number
  readonly hotPlaq: number
  readonly gapPlaq: number
}[] {
  const out: {
    betaF: number
    betaA: number
    coldPlaq: number
    hotPlaq: number
    gapPlaq: number
  }[] = []
  for (let i = 0; i < betaFValues.length; i += 1) {
    const betaF = betaFValues[i]!
    const runOne = (coldStart: boolean, seed: number): number => {
      const sequence = new DeterministicSequence(seed)
      const links = initSu2Links(complex, coldStart, sequence)
      for (let s = 0; s < thermSweeps; s += 1) {
        sweepSu2FundamentalAdjoint(complex, links, betaF, betaA, 0.55, 4, sequence)
      }
      let sum = 0
      for (let s = 0; s < measSweeps; s += 1) {
        sweepSu2FundamentalAdjoint(complex, links, betaF, betaA, 0.55, 4, sequence)
        sum += measureSu2Plaquettes(complex, links, betaF, betaF).allCombined
      }
      return sum / measSweeps
    }
    const c = runOne(true, baseSeed + i * 29 + 1)
    const h = runOne(false, baseSeed + i * 29 + 7001)
    out.push({ betaF, betaA, coldPlaq: c, hotPlaq: h, gapPlaq: c - h })
  }
  return out
}

function runSu3HysteresisScan(
  complex: GaugeTwoComplex,
  points: readonly (readonly [number, number])[],
  thermSweeps: number,
  measSweeps: number,
  baseSeed: number,
): HysteresisPoint[] {
  const rows: HysteresisPoint[] = []
  for (let pIdx = 0; pIdx < points.length; pIdx += 1) {
    const [beta0, beta1] = points[pIdx]!
    const runOne = (coldStart: boolean, seed: number) => {
      const sequence = new DeterministicSequence(seed)
      const links = initSu3Links(complex, coldStart, sequence)
      for (let s = 0; s < thermSweeps; s += 1) {
        sweepSu3CabibboMarinari(complex, links, beta0, beta1, sequence, false)
        sweepSu3CabibboMarinari(complex, links, beta0, beta1, sequence, true)
      }
      let sB0 = 0, sB0Sq = 0, sBd0 = 0, sB1 = 0
      for (let s = 0; s < measSweeps; s += 1) {
        sweepSu3CabibboMarinari(complex, links, beta0, beta1, sequence, false)
        sweepSu3CabibboMarinari(complex, links, beta0, beta1, sequence, true)
        const snap = measureSu3Plaquettes(complex, links, beta0, beta1)
        sB0 += snap.bulkKind0
        sB0Sq += snap.bulkKind0 * snap.bulkKind0
        sBd0 += snap.boundaryKind0
        sB1 += snap.bulkKind1
      }
      const m0 = sB0 / measSweeps
      const chi = complex.numBulkKind0Plaquettes * Math.max(0, sB0Sq / measSweeps - m0 * m0)
      return { m0, bdry0: sBd0 / measSweeps, m1: sB1 / measSweeps, chi }
    }
    const c = runOne(true, baseSeed + pIdx * 31 + 3)
    const h = runOne(false, baseSeed + pIdx * 31 + 11003)
    rows.push({
      beta0,
      beta1,
      coldBulk0: c.m0,
      hotBulk0: h.m0,
      gapBulk0: c.m0 - h.m0,
      coldBdry0: c.bdry0,
      hotBdry0: h.bdry0,
      coldBulk1: c.m1,
      hotBulk1: h.m1,
      gapBulk1: c.m1 - h.m1,
      coldSusceptibility: c.chi,
      hotSusceptibility: h.chi,
    })
  }
  return rows
}

function measureFlatD4WilsonCurve(
  bundle: FlatD4ZBundle,
  betas: readonly number[],
  ratio5: number,
  thermSweeps: number,
  measSweeps: number,
  baseSeed: number,
): WilsonCreutzRow[] {
  const out: WilsonCreutzRow[] = []
  for (let i = 0; i < betas.length; i += 1) {
    const beta = betas[i]!
    const sequence = new DeterministicSequence(baseSeed + i * 41)
    const links = initSu2Links(bundle.complex, true, sequence)
    for (let s = 0; s < thermSweeps; s += 1) {
      sweepSu2Wilson(bundle.complex, links, beta, beta * ratio5, sequence, false)
      sweepSu2Wilson(bundle.complex, links, beta, beta * ratio5, sequence, true)
    }
    let w11 = 0, w12 = 0, w22 = 0
    for (let s = 0; s < measSweeps; s += 1) {
      sweepSu2Wilson(bundle.complex, links, beta, beta * ratio5, sequence, false)
      sweepSu2Wilson(bundle.complex, links, beta, beta * ratio5, sequence, true)
      w11 += measureSu2Loops(bundle.wilson1x1Loops, links)
      w12 += measureSu2Loops(bundle.wilson1x2Loops, links)
      w22 += measureSu2Loops(bundle.wilson2x2Loops, links)
    }
    w11 /= measSweeps
    w12 /= measSweeps
    w22 /= measSweeps
    const creutzRatio = w11 > 0.005 && w12 > 0.003 && w22 > 0.002 ? -Math.log((w22 * w11) / (w12 * w12)) : null
    out.push({ beta, wSmall: w11, wMedium: w12, wLarge: w22, creutzRatio })
  }
  return out
}

function measureHorosphereWilsonCurve(
  complex: GaugeTwoComplex,
  loopSet: HorosphereLoopSet,
  betas: readonly number[],
  thermSweeps: number,
  measSweeps: number,
  baseSeed: number,
): WilsonCreutzRow[] {
  const out: WilsonCreutzRow[] = []
  for (let i = 0; i < betas.length; i += 1) {
    const beta = betas[i]!
    const sequence = new DeterministicSequence(baseSeed + i * 53)
    const links = initSu2Links(complex, true, sequence)
    for (let s = 0; s < thermSweeps; s += 1) {
      sweepSu2Wilson(complex, links, beta, beta, sequence, false)
      sweepSu2Wilson(complex, links, beta, beta, sequence, true)
    }
    let w1 = 0, w2 = 0, w4 = 0
    for (let s = 0; s < measSweeps; s += 1) {
      sweepSu2Wilson(complex, links, beta, beta, sequence, false)
      sweepSu2Wilson(complex, links, beta, beta, sequence, true)
      w1 += measureSu2Loops(loopSet.oneTriLoops, links)
      w2 += measureSu2Loops(loopSet.twoTriRhombLoops, links)
      w4 += measureSu2Loops(loopSet.fourTriPatchLoops, links)
    }
    w1 /= measSweeps
    w2 /= measSweeps
    w4 /= measSweeps
    // Perimeter-canceling horosphere area-law Creutz ratio: P(W_4) = 6 = 2 * P(W_1), Delta A = 4 - 2 = 2
    const creutzRatio = w1 > 0.01 && w4 > 0.003 ? -0.5 * Math.log(w4 / (w1 * w1)) : null
    out.push({ beta, wSmall: w1, wMedium: w2, wLarge: w4, creutzRatio })
  }
  return out
}

// =================================================================================================
// SECTION 5. TOP-LEVEL NON-HIERARCHICAL 5D ORTHOPLEX GAUGE MC REPORT
// =================================================================================================

export interface ComplexGeometrySummary {
  readonly name: string
  readonly vertices: number
  readonly links: number
  readonly plaquettes: number
  readonly averageVertexDegree: number
  readonly averagePlaquettePerLink: number
  readonly bianchiRedundancyRatio: number
}

export interface FiveDNonhierarchicalOrthoplexReport {
  readonly verification: EngineVerificationReport
  readonly geometries: readonly ComplexGeometrySummary[]
  readonly orthoplexCombinatorics: {
    readonly wb5Order: number
    readonly baseCellFacetCount: number
    readonly baseCellRidgeTriangleCount: number
    readonly plaquettesPerLinkExact: number
    readonly theoreticalBianchiRatio: number
    readonly h1V4RankMod2: number
    readonly v4SpuriousThreeCycles: number
    readonly cover384SpuriousThreeCycles: number
    readonly b2ShellCounts: readonly [number, number, number]
    readonly b2InteriorLinks: number
    readonly b2BoundaryLinks: number
    readonly b2HorosphereH0Cells: number
  }
  readonly flatZ5Su2Scan: readonly HysteresisPoint[]
  readonly flatD4ZEqualBetaSu2Scan: readonly HysteresisPoint[]
  readonly flatD4ZContinuumSu2Scan: readonly HysteresisPoint[]
  readonly flatD4ZWilsonCurve: readonly WilsonCreutzRow[]
  readonly anisotropicLayerPhaseScans: readonly {
    readonly beta5: number
    readonly rows: readonly HysteresisPoint[]
  }[]
  readonly fundamentalAdjointScans: readonly {
    readonly betaA: number
    readonly peakGap: number
    readonly peakBetaF: number
    readonly rows: readonly {
      readonly betaF: number
      readonly betaA: number
      readonly coldPlaq: number
      readonly hotPlaq: number
      readonly gapPlaq: number
    }[]
  }[]
  readonly curvedQ2Su2Scan: readonly HysteresisPoint[]
  readonly curvedV4Su2Scan: readonly HysteresisPoint[]
  readonly curvedCover384Su2Scan: readonly HysteresisPoint[]
  readonly curvedB2FreeSu2Scan: readonly HysteresisPoint[]
  readonly curvedB2FixedSu2Scan: readonly HysteresisPoint[]
  readonly curvedV4HorosphereWilsonCurve: readonly WilsonCreutzRow[]
  readonly curvedB2HorosphereWilsonCurve: readonly WilsonCreutzRow[]
  readonly embedded3434Su2Scan: readonly HysteresisPoint[]
  readonly branchingD4StarControl: {
    readonly b1Rows: readonly HysteresisPoint[]
    readonly b4Rows: readonly HysteresisPoint[]
  }
  readonly su3SpotChecks: {
    readonly flatD4ZEqualBeta: readonly HysteresisPoint[]
    readonly flatD4ZContinuum: readonly HysteresisPoint[]
    readonly curvedV4Quotient: readonly HysteresisPoint[]
    readonly curvedB2OpenFree: readonly HysteresisPoint[]
  }
}

function summarizeGeometry(cx: GaugeTwoComplex): ComplexGeometrySummary {
  return {
    name: cx.name,
    vertices: cx.numVertices,
    links: cx.numLinks,
    plaquettes: cx.numPlaquettes,
    averageVertexDegree: cx.averageVertexDegree,
    averagePlaquettePerLink: cx.averagePlaquettePerLink,
    bianchiRedundancyRatio: cx.bianchiRedundancyRatio,
  }
}

export function runFiveDNonhierarchicalOrthoplexGaugeMcLab(): FiveDNonhierarchicalOrthoplexReport {
  // 1. Construct all exact geometries
  const orthoCtx = buildOrthoplexGeometryContext()
  const q2Bundle = buildOrthoplexMod2FrameQuotient(orthoCtx)
  const v4AndCover = buildOrthoplexMod4QuotientAndH1Cover(orthoCtx)
  const b2Bundle = buildOrthoplexOpenBallB2(orthoCtx)
  const embedded3434 = buildEmbedded3434Mod3Quotient(orthoCtx)

  const z5Complex = buildFlatZ5Complex(4)
  const d4zBundle4 = buildFlatD4ZBundle(4, 4)
  const d4zBundle3 = buildFlatD4ZBundle(4, 3)
  const d4zBundle2 = buildFlatD4ZBundle(4, 2)
  const starB1 = buildBranchingD4HorosphereStar(4, 1)
  const starB4 = buildBranchingD4HorosphereStar(4, 4)

  // 2. Run fail-closed engine verification on V_4
  const verification = runEngineVerification(v4AndCover.v4.complex)

  const geometries: ComplexGeometrySummary[] = [
    summarizeGeometry(z5Complex),
    summarizeGeometry(d4zBundle4.complex),
    summarizeGeometry(q2Bundle.complex),
    summarizeGeometry(v4AndCover.v4.complex),
    summarizeGeometry(v4AndCover.cover384.complex),
    summarizeGeometry(b2Bundle.freeComplex),
    summarizeGeometry(embedded3434),
    summarizeGeometry(starB1),
    summarizeGeometry(starB4),
  ]

  // 3. Flat 5D SU(2) benchmarks (Z^5 and D_4 x Z)
  const flatZ5Su2Scan = runSu2HysteresisScan(
    z5Complex,
    [
      [1.2, 1.2],
      [1.55, 1.55],
      [1.64, 1.64],
      [1.68, 1.68],
      [1.8, 1.8],
      [2.2, 2.2],
    ],
    18,
    16,
    10100,
  )

  const flatD4ZEqualBetaSu2Scan = runSu2HysteresisScan(
    d4zBundle4.complex,
    [
      [0.7, 0.7],
      [0.92, 0.92],
      [1.0, 1.0],
      [1.06, 1.06],
      [1.2, 1.2],
      [1.6, 1.6],
    ],
    18,
    16,
    11200,
  )

  const flatD4ZContinuumSu2Scan = runSu2HysteresisScan(
    d4zBundle4.complex,
    [
      [0.9, 0.3],
      [1.15, 1.15 / 3],
      [1.3, 1.3 / 3],
      [1.4, 1.4 / 3],
      [1.6, 1.6 / 3],
    ],
    18,
    16,
    12300,
  )

  const flatD4ZWilsonCurve = measureFlatD4WilsonCurve(
    d4zBundle4,
    [0.8, 1.0, 1.2, 1.6],
    1.0,
    18,
    14,
    13400,
  )

  // 4. Anisotropic Fu-Nielsen layer phase on D_4 x Z (L4=4, L5=3)
  const anisotropicLayerPhaseScans = (
    [
      [0.0, [1.2, 1.35, 1.45, 1.6]],
      [0.2, [1.1, 1.3, 1.45, 1.6]],
      [0.5, [1.0, 1.2, 1.26, 1.4]],
    ] as readonly (readonly [number, readonly number[]])[]
  ).map(([beta5, beta4List], idx) => ({
    beta5,
    rows: runSu2HysteresisScan(
      d4zBundle3.complex,
      beta4List.map((b4) => [b4, beta5] as const),
      18,
      14,
      14500 + idx * 500,
    ),
  }))

  // 5. Fundamental-adjoint plane (beta_F, beta_A) on D_4 x Z (L4=4, L5=3)
  const fundamentalAdjointScans = (
    [
      [0.3, [0.65, 0.74, 0.82]],
      [0.0, [0.95, 1.0, 1.06]],
      [-0.4, [1.22, 1.3, 1.4]],
      [-0.8, [1.4, 1.5, 1.65]],
      [-1.2, [1.6, 1.75, 1.95]],
    ] as readonly (readonly [number, readonly number[]])[]
  ).map(([betaA, betaFs], idx) => {
    const rows = runFundAdjScan(d4zBundle3.complex, betaA, betaFs, 28, 16, 16000 + idx * 700)
    let peakGap = -Infinity
    let peakBetaF = betaFs[0]!
    for (const r of rows) {
      if (r.gapPlaq > peakGap) {
        peakGap = r.gapPlaq
        peakBetaF = r.betaF
      }
    }
    return { betaA, peakGap, peakBetaF, rows }
  })

  // 6. Curved 5D {3, 3, 3, 4, 3} dual 2-complexes (Q_2, V_4, 384-cell H^1 cover, open B_2 free & fixed)
  const curvedQ2Su2Scan = runSu2HysteresisScan(
    q2Bundle.complex,
    [
      [1.0, 1.0],
      [2.0, 2.0],
      [2.7, 2.7],
      [2.86, 2.86],
      [2.92, 2.92],
      [3.1, 3.1],
      [3.8, 3.8],
    ],
    28,
    24,
    20100,
  )

  const curvedV4Su2Scan = runSu2HysteresisScan(
    v4AndCover.v4.complex,
    [
      [0.4, 0.4],
      [1.0, 1.0],
      [1.6, 1.6],
      [2.2, 2.2],
      [2.7, 2.7],
      [2.84, 2.84],
      [2.88, 2.88],
      [2.96, 2.96],
      [3.2, 3.2],
      [4.0, 4.0],
    ],
    30,
    26,
    21200,
  )

  const curvedCover384Su2Scan = runSu2HysteresisScan(
    v4AndCover.cover384.complex,
    [
      [2.7, 2.7],
      [2.84, 2.84],
      [2.88, 2.88],
      [2.98, 2.98],
    ],
    22,
    18,
    22300,
  )

  const curvedB2FreeSu2Scan = runSu2HysteresisScan(
    b2Bundle.freeComplex,
    [
      [1.0, 1.0],
      [2.0, 2.0],
      [2.7, 2.7],
      [2.88, 2.88],
      [3.1, 3.1],
      [3.6, 3.6],
    ],
    24,
    22,
    23400,
  )

  const curvedB2FixedSu2Scan = runSu2HysteresisScan(
    b2Bundle.fixedBoundaryComplex,
    [
      [1.0, 1.0],
      [1.9, 1.9],
      [2.0, 2.0],
      [2.4, 2.4],
      [2.88, 2.88],
      [3.6, 3.6],
    ],
    24,
    22,
    24500,
  )

  const curvedV4HorosphereWilsonCurve = measureHorosphereWilsonCurve(
    v4AndCover.v4.complex,
    v4AndCover.v4.loopSet,
    [1.6, 2.4, 2.88, 3.3, 4.0],
    24,
    22,
    25600,
  )

  const curvedB2HorosphereWilsonCurve = measureHorosphereWilsonCurve(
    b2Bundle.freeComplex,
    b2Bundle.horosphereH0LoopSet,
    [1.6, 2.4, 2.88, 3.3, 4.0],
    20,
    18,
    26700,
  )

  // 7. Embedded 4D {3, 4, 3, 4} closed mod-3 quotient (matched z_plaq = 8 squares vs flat Z^5!)
  const embedded3434Su2Scan = runSu2HysteresisScan(
    embedded3434,
    [
      [1.2, 1.2],
      [1.64, 1.64],
      [2.0, 2.0],
      [2.45, 2.45],
      [2.52, 2.52],
      [2.7, 2.7],
    ],
    28,
    24,
    27800,
  )

  // 8. Positive control: non-hierarchical branching D_4 horosphere star (B=1 vs B=4)
  const branchingD4StarControl = {
    b1Rows: runSu2HysteresisScan(
      starB1,
      [
        [0.85, 0.85],
        [0.95, 0.95],
        [1.05, 1.05],
        [1.15, 1.15],
      ],
      16,
      14,
      28900,
    ),
    b4Rows: runSu2HysteresisScan(
      starB4,
      [
        [0.85, 0.85],
        [0.95, 0.95],
        [1.05, 1.05],
        [1.15, 1.15],
      ],
      16,
      14,
      29500,
    ),
  }

  // 9. SU(3) Cabibbo-Marinari spot-check across flat D_4 x Z and curved {3, 3, 3, 4, 3}
  const su3SpotChecks = {
    flatD4ZEqualBeta: runSu3HysteresisScan(
      d4zBundle2.complex,
      [
        [1.0, 1.0],
        [1.66, 1.66],
        [2.5, 2.5],
        [2.82, 2.82],
        [4.8, 4.8],
        [6.0, 6.0],
      ],
      16,
      12,
      30100,
    ),
    flatD4ZContinuum: runSu3HysteresisScan(
      d4zBundle2.complex,
      [
        [1.66, 1.66 / 3],
        [2.5, 2.5 / 3],
        [3.6, 3.6 / 3],
        [4.8, 4.8 / 3],
        [6.0, 6.0 / 3],
      ],
      16,
      12,
      31200,
    ),
    curvedV4Quotient: runSu3HysteresisScan(
      v4AndCover.v4.complex,
      [
        [1.0, 1.0],
        [1.66, 1.66],
        [2.5, 2.5],
        [4.8, 4.8],
        [6.0, 6.0],
        [7.2, 7.2],
        [7.6, 7.6],
        [8.4, 8.4],
      ],
      22,
      18,
      32300,
    ),
    curvedB2OpenFree: runSu3HysteresisScan(
      b2Bundle.freeComplex,
      [
        [1.0, 1.0],
        [1.66, 1.66],
        [2.5, 2.5],
        [4.8, 4.8],
        [6.0, 6.0],
        [7.6, 7.6],
        [8.4, 8.4],
      ],
      14,
      12,
      33400,
    ),
  }

  return {
    verification,
    geometries,
    orthoplexCombinatorics: {
      wb5Order: orthoCtx.wb5Order,
      baseCellFacetCount: orthoCtx.baseCellFacets.length,
      baseCellRidgeTriangleCount: orthoCtx.baseRidgePairs.length,
      plaquettesPerLinkExact: 5,
      theoreticalBianchiRatio: 16 / 9,
      h1V4RankMod2: v4AndCover.h1RankMod2,
      v4SpuriousThreeCycles: v4AndCover.v4SpuriousThreeCycles,
      cover384SpuriousThreeCycles: v4AndCover.cover384SpuriousThreeCycles,
      b2ShellCounts: b2Bundle.shellCounts,
      b2InteriorLinks: b2Bundle.interiorLinkCount,
      b2BoundaryLinks: b2Bundle.boundaryLinkCount,
      b2HorosphereH0Cells: b2Bundle.horosphereH0CellCount,
    },
    flatZ5Su2Scan,
    flatD4ZEqualBetaSu2Scan,
    flatD4ZContinuumSu2Scan,
    flatD4ZWilsonCurve,
    anisotropicLayerPhaseScans,
    fundamentalAdjointScans,
    curvedQ2Su2Scan,
    curvedV4Su2Scan,
    curvedCover384Su2Scan,
    curvedB2FreeSu2Scan,
    curvedB2FixedSu2Scan,
    curvedV4HorosphereWilsonCurve,
    curvedB2HorosphereWilsonCurve,
    embedded3434Su2Scan,
    branchingD4StarControl,
    su3SpotChecks,
  }
}
