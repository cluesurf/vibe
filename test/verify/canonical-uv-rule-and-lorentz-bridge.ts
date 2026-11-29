// =================================================================================================
// CANONICAL UV RULE, FINITE-BLOCK OS REFLECTION POSITIVITY & GATE U3 LORENTZ BRIDGE (WP1-A..U3-B)
// =================================================================================================
//
// Standalone, ZERO external imports (pure TypeScript ending with `export {}`), strictly deterministic
// (zero PRNG), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), fast (< 5.0 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Theorems, BigInt Cyclotomic Proofs & Live Lattice Operators):
//   - WP1-A: Exact 729-dim GF(3)^2 edge-dual bijection (A_e, sigma_e) = (tau_L - tau_R, tau_L + tau_R)
//            on a single isolated oriented D_4 triangle (|E| = |V| = 3; bijErr = 0, roundTripErr = 0),
//            explicitly separating link-connection vertex gauge shifts A_e -> A_e + alpha_u - alpha_v
//            (preserving magnetic holonomy Phi = A_0 + A_1 + A_2) from the canonically dual electric
//            representation E_e (where plaquette shifts E_e -> E_e + delta preserve vertex Gauss charges
//            G_v = E_v - E_{v-1} - q_v), raw-basis U_tri unitarity and 3/3 Gauss commutators (< 1e-14),
//            vacuum magnetic creation (1/3, 1/3, 1/3), 27x27 rishon 3rd-order plaquette gap
//            E_1 - E_0 -> 9 lambda^3 / (2 Delta^2), explicit 27 = 3_{SU(2)} x 9_{SU(3)} half-edge
//            Lie brackets (< 1e-14) & Casimirs C_2(1)=0, C_2(2)=3/4, C_2(3)=C_2(3bar)=4/3, and exact
//            24-cell Plebanski BF geometry (96 triangles, 24 octahedral facets, 96/96 diagonal
//            simplicity, 672/672 cross-simplicity, 24/24 closure, 192-simplex P^+ = +768 I_3,
//            P^- = -768 I_3, P^{+-} = 0, V_24 = 8).
//   - WP1-B: Exact W(F_4)^+ zero-veto kinematic limits in BigInt Z[zeta_9][1/6]: exhaustive 4,096
//            spectator mask 3-smooth check (0 non-3-smooth orbits), k = 2 empty-dock 12x12 exact
//            bit-for-bit match against bare U (0/144 defect), k = 3 single-spectator M = 11 -> 3 + 8
//            22x22 exact unitarity & palindromic symmetry (0/484 defect, active pair hopping), and
//            k = 4 chiral 16x16 CP-exact / C,P-violating composite operator (0/256 defect).
//   - WP1-C: Finite-block Osterwalder-Schrader reflection positivity T = B^T B >= 0 on both the
//            canonical 3x3 D_4 Z_3 transfer block (exact spectrum {1, 1, 16}, gap 16 > 1 > 0) and
//            the full 27x27 rishon triangle half-space transfer operator T_27 = B_27^T B_27 (live
//            real symmetric Jacobi eigensolver confirming all 27 eigenvalues > 0, strict mass gap, and all
//            semigroup powers T_27^k > 0 for k = 1..6), exact zero-straddling-triangle half-space
//            check on D_4, exact Cayley-Pade unitary continuation U_Cayley(t) = (I - i t H)(I + i t H)^-1
//            (||U^dag U - I|| < 1e-13, O(dt^2) convergence to exp(-i t H)), plus indefinite ghost control.
//   - U3-A (Theorem + Diagnostics): Live degree-4 Taylor-jet 1-loop 4D Euclidean D_4^* self-energy
//            (W(F_4) dim-4 |kappa_CP| < 1e-12, dim-6 < 1e-12 for B+B and unequal B+WilsonF) vs
//            fixed-foliation 3+1D discrete-beat QCA (|kappa_CP| ~ 0.7174); live board-0036 tilted
//            staircase re-slicing test along (1,0,0,0), (1,1,0,0), and (1,1,1,1) normals integrated
//            over each staircase's exact minimal periodic S^1 x BZ_3D Brillouin zone (16^4 = 65,536 pts,
//            same m1^2=1.0, m2^2=2.25 as D_4^*) with verified 3D spatial isotropy (maxPerpDiff < 1e-11,
//            0% grid artifact), proving that any single fixed normal leaves a nonzero invariant dim-4
//            tensor T_n = 4 n n^T - I_4 and nonzero converged 1-loop |kappa_CP(n)| = (0.4883, 0.0864,
//            0.5576) (while full W(F_4) orbit averaging kills it to < 1e-12); and live 4D
//            Horava-Lifshitz / Einstein-aether khronon (alpha_1, alpha_2, c_S^2 > 0) PPN audit.
//   - U3-B: Exact bare {3,4,3,4} cusp dispersion & B-41 1/32 screen-leak audit: exact 24-cell cusp
//            facet split (6 along h = 2, 12 diag-down h = 6, 6 opp-down h = 10), explicitly constructed
//            192x192 (24 slots x 8 spinor register) real projectors Q_S and Q_D via real Cl(4) gamma
//            matrices (verified Q_S^2 = Q_S, Q_D^2 = Q_D, Q_S Q_D = 0 to < 1e-13, rank(Q_S) = rank(Q_D) = 8),
//            direct operator derivation of per-slot Gram Q_S P_a Q_D P_a Q_S = (1/576) Q_S and exact
//            incoherent 18-down-slot leak sum_{a in down} (Q_D e^{i k.r_a} P_a Q_S)^dag (...) = (1/32) Q_S
//            vs along-layer (1/96) Q_S (ratio = 3, verified k-independent to < 1e-14 across 3D cusp k),
//            exact bare D/C coin weights (3/4, 1/4) & (1/4, 3/4), exact 1D Bloch dispersion
//            cos(E(k)) = (1/2) cos(k) (bulk v_max = 1/2), and cusp 1/2/3-beat leakage.
//
// TIER B (Explicitly Disclosed Phenomenological Mappings):
//   - U3-A: Mapping the radiative Collins-Perez speed splitting |kappa_CP| ~ 0.7174 (and 1-loop
//           Chadha-Nielsen QCD RG-evolved ~0.1003 at M_Z) onto infrared Horava-Lifshitz khronon
//           couplings (alpha, beta, lambda - 1) and comparing against GW170817, LLR/pulsar |alpha_1|,
//           and solar/pulsar |alpha_2| observational bounds.
//
// TIER C (Honest Open Frontier Certified in Gate U3-A, Zero Spin):
//   - Fixed-foliation 3+1D discrete-beat QCA (including any fixed tilted board-0036 staircase slicing)
//     preserves a 1D dim-4 preferred-frame counterterm space Q * (4 n n^T - I_4) and generates O(1)
//     1-loop Collins-Perez breaking, excluded by > 6 orders of magnitude in PPN (alpha_1, alpha_2)
//     and > 13 orders of magnitude in GW170817 unless embedded in a genuinely 4D W(F_4)-symmetric
//     Euclidean path integral with OS-RP Wick continuation (or protected by an unbroken dynamical
//     Lorentz-restoration mechanism not yet proved on the discrete-beat honeycomb).
// =================================================================================================

const START_MS = performance.now()
const PI = Math.PI
const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)

// =================================================================================================
// 0. HARNESS, DETERMINISTIC LINEAR ALGEBRA & EXACT BIGINT Z[zeta_9][1/6] RING
// =================================================================================================

type GateRecord = {
  readonly id: string
  readonly tier: 'Tier A' | 'Tier A/B' | 'Tier A/B/C'
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: GateRecord['tier'],
  name: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed, summary, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(0)} ms): ${name}`)
  console.log(`       ${summary}`)
  assert(passed, `Gate ${id} (${name}) failed: ${summary}`)
}

type C = readonly [number, number]
const C_ONE: C = [1, 0]
const C_W: C = [-0.5, SQRT3 / 2]

const cAdd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]]
const cSub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]]
const cConj = (a: C): C => [a[0], -a[1]]
const cScale = (s: number, a: C): C => [s * a[0], s * a[1]]

// Fast real symmetric Jacobi eigensolver (returns sorted eigenvalues and row-wise eigenvectors)
function symJacobiEig(
  n: number,
  aIn: Float64Array,
  computeVectors: boolean,
): { readonly values: Float64Array; readonly vecs: Float64Array } {
  const a = Float64Array.from(aIn)
  const v = computeVectors ? new Float64Array(n * n) : new Float64Array(0)
  if (computeVectors) {
    for (let i = 0; i < n; i++) v[i * n + i] = 1
  }
  for (let sw = 0; sw < 60; sw++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        const absApq = Math.abs(apq)
        if (absApq > maxOff) maxOff = absApq
        if (absApq <= 1e-16 * (Math.abs(a[p * n + p]!) + Math.abs(a[q * n + q]!) + 1e-30)) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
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
        if (computeVectors) {
          for (let r = 0; r < n; r++) {
            const vrp = v[r * n + p]!
            const vrq = v[r * n + q]!
            v[r * n + p] = c * vrp - s * vrq
            v[r * n + q] = s * vrp + c * vrq
          }
        }
      }
    }
    if (maxOff < 1e-15) break
  }
  const ord = Array.from({ length: n }, (_, i) => i).sort((x, y) => a[x * n + x]! - a[y * n + y]!)
  const values = new Float64Array(n)
  const vecs = computeVectors ? new Float64Array(n * n) : new Float64Array(0)
  for (let k = 0; k < n; k++) {
    const col = ord[k]!
    values[k] = a[col * n + col]!
    if (computeVectors) {
      for (let r = 0; r < n; r++) vecs[k * n + r] = v[r * n + col]!
    }
  }
  return { values, vecs }
}

// Complex dense matrix inversion via Gauss-Jordan with partial pivoting
function complexMatInv(
  n: number,
  aReIn: Float64Array,
  aImIn: Float64Array,
): { readonly re: Float64Array; readonly im: Float64Array } {
  const re = Float64Array.from(aReIn)
  const im = Float64Array.from(aImIn)
  const invRe = new Float64Array(n * n)
  const invIm = new Float64Array(n * n)
  for (let i = 0; i < n; i++) invRe[i * n + i] = 1

  for (let col = 0; col < n; col++) {
    let piv = col
    let pivAbs = Math.hypot(re[col * n + col]!, im[col * n + col]!)
    for (let r = col + 1; r < n; r++) {
      const mag = Math.hypot(re[r * n + col]!, im[r * n + col]!)
      if (mag > pivAbs) {
        pivAbs = mag
        piv = r
      }
    }
    assert(pivAbs > 1e-15, `Singular complex matrix at pivot col=${col}`)
    if (piv !== col) {
      for (let j = 0; j < n; j++) {
        const tr = re[col * n + j]!; re[col * n + j] = re[piv * n + j]!; re[piv * n + j] = tr
        const ti = im[col * n + j]!; im[col * n + j] = im[piv * n + j]!; im[piv * n + j] = ti
        const ir = invRe[col * n + j]!; invRe[col * n + j] = invRe[piv * n + j]!; invRe[piv * n + j] = ir
        const ii = invIm[col * n + j]!; invIm[col * n + j] = invIm[piv * n + j]!; invIm[piv * n + j] = ii
      }
    }
    const pr = re[col * n + col]!
    const pi = im[col * n + col]!
    const denom = pr * pr + pi * pi
    const dr = pr / denom
    const di = -pi / denom
    for (let j = 0; j < n; j++) {
      const ar = re[col * n + j]!; const ai = im[col * n + j]!
      re[col * n + j] = ar * dr - ai * di
      im[col * n + j] = ar * di + ai * dr
      const br = invRe[col * n + j]!; const bi = invIm[col * n + j]!
      invRe[col * n + j] = br * dr - bi * di
      invIm[col * n + j] = br * di + bi * dr
    }
    for (let r = 0; r < n; r++) {
      if (r === col) continue
      const fr = re[r * n + col]!
      const fi = im[r * n + col]!
      if (fr === 0 && fi === 0) continue
      for (let j = 0; j < n; j++) {
        const cr = re[col * n + j]!; const ci = im[col * n + j]!
        re[r * n + j] = re[r * n + j]! - (fr * cr - fi * ci)
        im[r * n + j] = im[r * n + j]! - (fr * ci + fi * cr)
        const icr = invRe[col * n + j]!; const ici = invIm[col * n + j]!
        invRe[r * n + j] = invRe[r * n + j]! - (fr * icr - fi * ici)
        invIm[r * n + j] = invIm[r * n + j]! - (fr * ici + fi * icr)
      }
    }
  }
  return { re: invRe, im: invIm }
}

type CMat = { readonly n: number; readonly re: Float64Array; readonly im: Float64Array }

function cMatMul(A: CMat, B: CMat): CMat {
  const n = A.n
  const re = new Float64Array(n * n)
  const im = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      const ar = A.re[i * n + k]!
      const ai = A.im[i * n + k]!
      if (ar === 0 && ai === 0) continue
      for (let j = 0; j < n; j++) {
        const br = B.re[k * n + j]!
        const bi = B.im[k * n + j]!
        re[i * n + j] = re[i * n + j]! + (ar * br - ai * bi)
        im[i * n + j] = im[i * n + j]! + (ar * bi + ai * br)
      }
    }
  }
  return { n, re, im }
}

function cMatDag(A: CMat): CMat {
  const n = A.n
  const re = new Float64Array(n * n)
  const im = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      re[j * n + i] = A.re[i * n + j]!
      im[j * n + i] = -A.im[i * n + j]!
    }
  }
  return { n, re, im }
}

function cMatDiffEyeFrob(A: CMat): number {
  const n = A.n
  let s = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const dr = A.re[i * n + j]! - (i === j ? 1 : 0)
      const di = A.im[i * n + j]!
      s += dr * dr + di * di
    }
  }
  return Math.sqrt(s)
}

// Exact BigInt Z[zeta_9][1/6] ring arithmetic (Phi_9(z) = z^6 + z^3 + 1 = 0, denom = 2^p2 * 3^p3)
type Z9Vec = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
type Z9S6 = { readonly c: Z9Vec; readonly p2: number; readonly p3: number }

const Z9S6_ZERO: Z9S6 = { c: [0n, 0n, 0n, 0n, 0n, 0n], p2: 0, p3: 0 }
const Z9S6_ONE: Z9S6 = { c: [1n, 0n, 0n, 0n, 0n, 0n], p2: 0, p3: 0 }
const Z9S6_W: Z9S6 = { c: [0n, 0n, 0n, 1n, 0n, 0n], p2: 0, p3: 0 }
const Z9S6_W2: Z9S6 = { c: [-1n, 0n, 0n, -1n, 0n, 0n], p2: 0, p3: 0 }
const Z9S6_Z18: Z9S6 = { c: [0n, 0n, 0n, 0n, 0n, -1n], p2: 0, p3: 0 }
const Z9S6_Z6: Z9S6 = { c: [1n, 0n, 0n, 1n, 0n, 0n], p2: 0, p3: 0 }

function powBig(base: bigint, exp: number): bigint {
  let out = 1n
  for (let i = 0; i < exp; i++) out *= base
  return out
}

function z9s6Reduce(cIn: Z9Vec, p2In: number, p3In: number): Z9S6 {
  let c0 = cIn[0]; let c1 = cIn[1]; let c2 = cIn[2]
  let c3 = cIn[3]; let c4 = cIn[4]; let c5 = cIn[5]
  if (c0 === 0n && c1 === 0n && c2 === 0n && c3 === 0n && c4 === 0n && c5 === 0n) return Z9S6_ZERO
  let p2 = p2In
  let p3 = p3In
  while (
    p2 > 0 &&
    (c0 & 1n) === 0n && (c1 & 1n) === 0n && (c2 & 1n) === 0n &&
    (c3 & 1n) === 0n && (c4 & 1n) === 0n && (c5 & 1n) === 0n
  ) {
    c0 >>= 1n; c1 >>= 1n; c2 >>= 1n; c3 >>= 1n; c4 >>= 1n; c5 >>= 1n; p2--
  }
  while (
    p3 > 0 &&
    c0 % 3n === 0n && c1 % 3n === 0n && c2 % 3n === 0n &&
    c3 % 3n === 0n && c4 % 3n === 0n && c5 % 3n === 0n
  ) {
    c0 /= 3n; c1 /= 3n; c2 /= 3n; c3 /= 3n; c4 /= 3n; c5 /= 3n; p3--
  }
  return { c: [c0, c1, c2, c3, c4, c5], p2, p3 }
}

function z9s6Add(a: Z9S6, b: Z9S6): Z9S6 {
  const p2 = Math.max(a.p2, b.p2)
  const p3 = Math.max(a.p3, b.p3)
  const sa = (1n << BigInt(p2 - a.p2)) * powBig(3n, p3 - a.p3)
  const sb = (1n << BigInt(p2 - b.p2)) * powBig(3n, p3 - b.p3)
  return z9s6Reduce(
    [
      a.c[0] * sa + b.c[0] * sb, a.c[1] * sa + b.c[1] * sb, a.c[2] * sa + b.c[2] * sb,
      a.c[3] * sa + b.c[3] * sb, a.c[4] * sa + b.c[4] * sb, a.c[5] * sa + b.c[5] * sb,
    ],
    p2,
    p3,
  )
}

function z9s6Sub(a: Z9S6, b: Z9S6): Z9S6 {
  const p2 = Math.max(a.p2, b.p2)
  const p3 = Math.max(a.p3, b.p3)
  const sa = (1n << BigInt(p2 - a.p2)) * powBig(3n, p3 - a.p3)
  const sb = (1n << BigInt(p2 - b.p2)) * powBig(3n, p3 - b.p3)
  return z9s6Reduce(
    [
      a.c[0] * sa - b.c[0] * sb, a.c[1] * sa - b.c[1] * sb, a.c[2] * sa - b.c[2] * sb,
      a.c[3] * sa - b.c[3] * sb, a.c[4] * sa - b.c[4] * sb, a.c[5] * sa - b.c[5] * sb,
    ],
    p2,
    p3,
  )
}

function z9s6Mul(a: Z9S6, b: Z9S6): Z9S6 {
  const tmp: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n]
  for (let i = 0; i < 6; i++) {
    const ai = a.c[i]!
    if (ai === 0n) continue
    for (let j = 0; j < 6; j++) {
      const bj = b.c[j]!
      if (bj === 0n) continue
      tmp[i + j] = tmp[i + j]! + ai * bj
    }
  }
  for (let d = 10; d >= 6; d--) {
    const v = tmp[d]!
    if (v === 0n) continue
    tmp[d - 3] = tmp[d - 3]! - v
    tmp[d - 6] = tmp[d - 6]! - v
    tmp[d] = 0n
  }
  return z9s6Reduce([tmp[0]!, tmp[1]!, tmp[2]!, tmp[3]!, tmp[4]!, tmp[5]!], a.p2 + b.p2, a.p3 + b.p3)
}

function z9s6Conj(x: Z9S6): Z9S6 {
  const out: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
  for (let k = 0; k < 6; k++) {
    const v = x.c[k]!
    if (v === 0n) continue
    const r = (8 * k) % 9
    if (r < 6) {
      out[r] = out[r]! + v
    } else {
      out[r - 3] = out[r - 3]! - v
      out[r - 6] = out[r - 6]! - v
    }
  }
  return z9s6Reduce([out[0]!, out[1]!, out[2]!, out[3]!, out[4]!, out[5]!], x.p2, x.p3)
}

const z9s6Eq = (a: Z9S6, b: Z9S6): boolean =>
  a.p2 === b.p2 && a.p3 === b.p3 &&
  a.c[0] === b.c[0] && a.c[1] === b.c[1] && a.c[2] === b.c[2] &&
  a.c[3] === b.c[3] && a.c[4] === b.c[4] && a.c[5] === b.c[5]

function z9s6DivSmooth(x: Z9S6, m: number): Z9S6 {
  let rem = m
  let a2 = 0
  let a3 = 0
  while (rem % 2 === 0) { rem /= 2; a2++ }
  while (rem % 3 === 0) { rem /= 3; a3++ }
  assert(rem === 1, `Non-3-smooth denominator ${m} cannot divide in Z[zeta_9][1/6]`)
  return z9s6Reduce(x.c, x.p2 + a2, x.p3 + a3)
}

// =================================================================================================
// 0.1 SHARED D_4 ROOT SYSTEM, 16-CELL FRAMES & FULL W(F_4) (ORDER 1,152) / W(F_4)^+ (ORDER 576)
// =================================================================================================

type Vec4 = readonly [number, number, number, number]
type Mat4 = readonly [Vec4, Vec4, Vec4, Vec4]

const D4_ROOTS: readonly Vec4[] = (() => {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          out.push(v)
        }
      }
    }
  }
  return out
})()
assert(D4_ROOTS.length === 24, 'Expected 24 D_4 roots')

const dot4 = (a: Vec4, b: Vec4): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]

const OPP_SLOT: readonly number[] = D4_ROOTS.map(r =>
  D4_ROOTS.findIndex(o => o[0] === -r[0] && o[1] === -r[1] && o[2] === -r[2] && o[3] === -r[3]),
)

const D4_LINES: readonly (readonly [number, number])[] = (() => {
  const out: [number, number][] = []
  for (let i = 0; i < 24; i++) if (i < OPP_SLOT[i]!) out.push([i, OPP_SLOT[i]!])
  return out
})()
assert(D4_LINES.length === 12, 'Expected 12 antipodal D_4 lines')

const LINE_OF_SLOT: readonly number[] = D4_ROOTS.map((_, s) =>
  D4_LINES.findIndex(([a, b]) => a === s || b === s),
)

const FRAME_OF_SLOT: readonly number[] = D4_ROOTS.map(r => {
  const n0 = r[0] !== 0
  const n1 = r[1] !== 0
  const n2 = r[2] !== 0
  const n3 = r[3] !== 0
  return (n0 && n1) || (n2 && n3) ? 0 : (n0 && n2) || (n1 && n3) ? 1 : 2
})

const FRAME_OF_LINE: readonly number[] = D4_LINES.map(([a]) => FRAME_OF_SLOT[a]!)

type WF4Elem = {
  readonly perm24: Uint8Array
  readonly linePerm12: Uint8Array
  readonly det: number
  readonly mat4: Mat4
}

const WF4_ALL: readonly WF4Elem[] = (() => {
  const simple: readonly Vec4[] = [
    [0, 1, -1, 0],
    [0, 0, 1, -1],
    [0, 0, 0, 1],
    [1, -1, -1, -1],
  ]
  const genMats: Mat4[] = simple.map(alpha => {
    const aa = dot4(alpha, alpha)
    const rows: [number, number, number, number][] = []
    for (let i = 0; i < 4; i++) {
      const r: [number, number, number, number] = [0, 0, 0, 0]
      for (let j = 0; j < 4; j++) r[j] = (i === j ? 1 : 0) - (2 * alpha[i]! * alpha[j]!) / aa
      rows.push(r)
    }
    return [rows[0]!, rows[1]!, rows[2]!, rows[3]!]
  })
  const mulMat = (A: Mat4, B: Mat4): Mat4 => {
    const rows: [number, number, number, number][] = []
    for (let i = 0; i < 4; i++) {
      const r: [number, number, number, number] = [0, 0, 0, 0]
      for (let j = 0; j < 4; j++) {
        r[j] = A[i]![0] * B[0][j]! + A[i]![1] * B[1][j]! + A[i]![2] * B[2][j]! + A[i]![3] * B[3][j]!
      }
      rows.push(r)
    }
    return [rows[0]!, rows[1]!, rows[2]!, rows[3]!]
  }
  const permFromMat = (M: Mat4): Uint8Array => {
    const p = new Uint8Array(24)
    for (let i = 0; i < 24; i++) {
      const v = D4_ROOTS[i]!
      const w0 = M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2] + M[0][3] * v[3]
      const w1 = M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2] + M[1][3] * v[3]
      const w2 = M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2] + M[2][3] * v[3]
      const w3 = M[3][0] * v[0] + M[3][1] * v[1] + M[3][2] * v[2] + M[3][3] * v[3]
      const idx = D4_ROOTS.findIndex(
        o => Math.abs(o[0] - w0) < 1e-9 && Math.abs(o[1] - w1) < 1e-9 &&
          Math.abs(o[2] - w2) < 1e-9 && Math.abs(o[3] - w3) < 1e-9,
      )
      assert(idx >= 0, 'W(F_4) reflection failed to preserve D_4 roots')
      p[i] = idx
    }
    return p
  }
  const linePermFrom24 = (p24: Uint8Array): Uint8Array => {
    const lp = new Uint8Array(12)
    for (let l = 0; l < 12; l++) lp[l] = LINE_OF_SLOT[p24[D4_LINES[l]![0]]!]!
    return lp
  }
  const eye4: Mat4 = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]
  const id24 = Uint8Array.from({ length: 24 }, (_, i) => i)
  const elems: WF4Elem[] = [{ perm24: id24, linePerm12: linePermFrom24(id24), det: 1, mat4: eye4 }]
  const seen = new Set<string>([id24.join(',')])
  const genPerms = genMats.map(permFromMat)
  for (let h = 0; h < elems.length; h++) {
    const cur = elems[h]!
    for (let gi = 0; gi < genPerms.length; gi++) {
      const gp = genPerms[gi]!
      const nxt24 = Uint8Array.from(cur.perm24, v => gp[v]!)
      const k = nxt24.join(',')
      if (!seen.has(k)) {
        seen.add(k)
        elems.push({
          perm24: nxt24,
          linePerm12: linePermFrom24(nxt24),
          det: -cur.det,
          mat4: mulMat(genMats[gi]!, cur.mat4),
        })
      }
    }
  }
  assert(elems.length === 1152, `Expected |W(F_4)| = 1152, got ${elems.length}`)
  return elems
})()

const WF4_PLUS: readonly WF4Elem[] = WF4_ALL.filter(e => e.det === 1)
assert(WF4_PLUS.length === 576, `Expected |W(F_4)^+| = 576, got ${WF4_PLUS.length}`)

const mod3 = (x: number): number => ((x % 3) + 3) % 3

// =================================================================================================
// GATE WP1-A (Tier A): 729-DIM EDGE-DUAL GF(3)^2 BIJECTION, 27=3x9 RISHON & 24-CELL PLEBANSKI BF
// =================================================================================================

function runWP1A(): void {
  const t0 = performance.now()
  console.log('\n=================================================================================')
  console.log('GATE WP1-A (Tier A): 729-DIM EDGE-DUAL GF(3)^2, 27=3x9 RISHON & 24-CELL PLEBANSKI')
  console.log('=================================================================================')

  // 1. Exact 729-dim GF(3)^2 edge-dual bijection on a single isolated oriented D_4 triangle (|E| = |V| = 3):
  //    Separates the link-connection representation A_e = tau_L - tau_R (where vertex gauge shifts
  //    A_e -> A_e + alpha_u - alpha_v preserve magnetic holonomy Phi(A) = A_0 + A_1 + A_2) from the
  //    canonically conjugate dual electric representation E_e (where closed-loop plaquette shifts
  //    E_e -> E_e + delta generated by U_B preserve vertex Gauss charges G_v(E, q) = E_v - E_{v-1} - q_v).
  //    Scope note: |E| = |V| = 3 holds only on a single isolated triangle; on multi-plaquette lattices
  //    |E| != |V| and A_e, E_e are Fourier-dual quantum operators rather than the same coordinate.
  const DIM_TRI = 729
  const fwdMap = new Int32Array(DIM_TRI)
  const invMap = new Int32Array(DIM_TRI).fill(-1)
  const pack6 = (a0: number, a1: number, a2: number, a3: number, a4: number, a5: number): number =>
    ((((a0 * 3 + a1) * 3 + a2) * 3 + a3) * 3 + a4) * 3 + a5
  const unpack6 = (idx: number): [number, number, number, number, number, number] => {
    let t = idx
    const a5 = t % 3; t = (t - a5) / 3
    const a4 = t % 3; t = (t - a4) / 3
    const a3 = t % 3; t = (t - a3) / 3
    const a2 = t % 3; t = (t - a2) / 3
    const a1 = t % 3; t = (t - a1) / 3
    return [t, a1, a2, a3, a4, a5]
  }

  let bijErr = 0
  let roundTripErr = 0
  let holoEquivErr = 0
  for (let idx = 0; idx < DIM_TRI; idx++) {
    const [t0l, t0r, t1l, t1r, t2l, t2r] = unpack6(idx)
    const a0 = mod3(t0l - t0r); const s0 = mod3(t0l + t0r)
    const a1 = mod3(t1l - t1r); const s1 = mod3(t1l + t1r)
    const a2 = mod3(t2l - t2r); const s2 = mod3(t2l + t2r)
    const dualIdx = pack6(a0, a1, a2, s0, s1, s2)
    fwdMap[idx] = dualIdx
    if (invMap[dualIdx] !== -1) bijErr++
    invMap[dualIdx] = idx
    const r0l = mod3(2 * (s0 + a0)); const r0r = mod3(2 * (s0 - a0))
    const r1l = mod3(2 * (s1 + a1)); const r1r = mod3(2 * (s1 - a1))
    const r2l = mod3(2 * (s2 + a2)); const r2r = mod3(2 * (s2 - a2))
    if (pack6(r0l, r0r, r1l, r1r, r2l, r2r) !== idx) roundTripErr++
    const holZero = mod3(a0 + a1 + a2) === 0
    const sumEq = mod3(t0l + t1l + t2l) === mod3(t0r + t1r + t2r)
    if (holZero !== sumEq) holoEquivErr++
  }

  // Verify pairwise commutation & magnetic-holonomy invariance of all 3 vertex Z_3 gauge shifts
  // A_e -> A_e + alpha_u - alpha_v on all 27 link-connection triples A = (A_0, A_1, A_2)
  const vertexGaugeShift = (
    v: number,
    alpha: number,
    aLink: readonly [number, number, number],
  ): [number, number, number] =>
    v === 0 ? [mod3(aLink[0] + alpha), aLink[1], mod3(aLink[2] - alpha)]
    : v === 1 ? [mod3(aLink[0] - alpha), mod3(aLink[1] + alpha), aLink[2]]
    : [aLink[0], mod3(aLink[1] - alpha), mod3(aLink[2] + alpha)]
  let gaugeShiftErr = 0
  for (let a0 = 0; a0 < 3; a0++) {
    for (let a1 = 0; a1 < 3; a1++) {
      for (let a2 = 0; a2 < 3; a2++) {
        const A: [number, number, number] = [a0, a1, a2]
        const phi = mod3(a0 + a1 + a2)
        for (let u = 0; u < 3; u++) {
          for (let v = 0; v < 3; v++) {
            for (let al = 0; al < 3; al++) {
              const s1 = vertexGaugeShift(u, al, A)
              if (mod3(s1[0] + s1[1] + s1[2]) !== phi) gaugeShiftErr++
              for (let bt = 0; bt < 3; bt++) {
                const uv = vertexGaugeShift(u, al, vertexGaugeShift(v, bt, A))
                const vu = vertexGaugeShift(v, bt, vertexGaugeShift(u, al, A))
                if (uv[0] !== vu[0] || uv[1] !== vu[1] || uv[2] !== vu[2]) gaugeShiftErr++
              }
            }
          }
        }
      }
    }
  }

  // Raw-basis U_tri = P_inv o U_B o U_hop o P_fwd unitarity & 3/3 raw Gauss commutators
  const ubStay: C = cScale(1 / 3, cAdd(C_ONE, cScale(2, C_W)))
  const ubShift: C = cScale(1 / 3, cSub(C_ONE, C_W))
  const cKeep: C = [0.25, SQRT3 / 4]
  const cCross: C = [0.75, -SQRT3 / 4]

  const applyUB = (reIn: Float64Array, imIn: Float64Array, dag: boolean) => {
    const outRe = new Float64Array(DIM_TRI)
    const outIm = new Float64Array(DIM_TRI)
    const st = dag ? cConj(ubStay) : ubStay
    const sh = dag ? cConj(ubShift) : ubShift
    for (let i = 0; i < DIM_TRI; i++) {
      const ar = reIn[i]!; const ai = imIn[i]!
      if (ar === 0 && ai === 0) continue
      const [e0, e1, e2, q0, q1, q2] = unpack6(i)
      const i1 = pack6(mod3(e0 + 1), mod3(e1 + 1), mod3(e2 + 1), q0, q1, q2)
      const i2 = pack6(mod3(e0 + 2), mod3(e1 + 2), mod3(e2 + 2), q0, q1, q2)
      outRe[i] = outRe[i]! + (st[0] * ar - st[1] * ai)
      outIm[i] = outIm[i]! + (st[0] * ai + st[1] * ar)
      outRe[i1] = outRe[i1]! + (sh[0] * ar - sh[1] * ai)
      outIm[i1] = outIm[i1]! + (sh[0] * ai + sh[1] * ar)
      outRe[i2] = outRe[i2]! + (sh[0] * ar - sh[1] * ai)
      outIm[i2] = outIm[i2]! + (sh[0] * ai + sh[1] * ar)
    }
    return { re: outRe, im: outIm }
  }
  const applyHop = (edge: 0 | 1 | 2, reIn: Float64Array, imIn: Float64Array, dag: boolean) => {
    const u = edge
    const v = (edge + 1) % 3
    const other = (edge + 2) % 3
    const ck = dag ? cConj(cKeep) : cKeep
    const cr = dag ? cConj(cCross) : cCross
    const outRe = new Float64Array(DIM_TRI)
    const outIm = new Float64Array(DIM_TRI)
    for (let i = 0; i < DIM_TRI; i++) {
      const ar = reIn[i]!; const ai = imIn[i]!
      if (ar === 0 && ai === 0) continue
      const st = unpack6(i)
      const eArr = [st[0], st[1], st[2]]
      const qArr = [st[3], st[4], st[5]]
      const qu = qArr[u]!; const qv = qArr[v]!
      const ckrSign = edge === 2 && qArr[other]! !== 0 ? -1 : 1
      if (qu !== 0 && qv === 0) {
        const ne = eArr.slice(); const nq = qArr.slice()
        ne[edge] = mod3(ne[edge]! - qu); nq[u] = 0; nq[v] = qu
        const j = pack6(ne[0]!, ne[1]!, ne[2]!, nq[0]!, nq[1]!, nq[2]!)
        outRe[i] = outRe[i]! + (ck[0] * ar - ck[1] * ai)
        outIm[i] = outIm[i]! + (ck[0] * ai + ck[1] * ar)
        outRe[j] = outRe[j]! + ckrSign * (cr[0] * ar - cr[1] * ai)
        outIm[j] = outIm[j]! + ckrSign * (cr[0] * ai + cr[1] * ar)
      } else if (qu === 0 && qv !== 0) {
        const ne = eArr.slice(); const nq = qArr.slice()
        ne[edge] = mod3(ne[edge]! + qv); nq[v] = 0; nq[u] = qv
        const j = pack6(ne[0]!, ne[1]!, ne[2]!, nq[0]!, nq[1]!, nq[2]!)
        outRe[i] = outRe[i]! + (ck[0] * ar - ck[1] * ai)
        outIm[i] = outIm[i]! + (ck[0] * ai + ck[1] * ar)
        outRe[j] = outRe[j]! + ckrSign * (cr[0] * ar - cr[1] * ai)
        outIm[j] = outIm[j]! + ckrSign * (cr[0] * ai + cr[1] * ar)
      } else {
        outRe[i] = outRe[i]! + ar
        outIm[i] = outIm[i]! + ai
      }
    }
    return { re: outRe, im: outIm }
  }
  const permute = (perm: Int32Array, reIn: Float64Array, imIn: Float64Array) => {
    const outRe = new Float64Array(DIM_TRI)
    const outIm = new Float64Array(DIM_TRI)
    for (let i = 0; i < DIM_TRI; i++) {
      const ar = reIn[i]!; const ai = imIn[i]!
      if (ar === 0 && ai === 0) continue
      const dst = perm[i]!
      outRe[dst] = ar
      outIm[dst] = ai
    }
    return { re: outRe, im: outIm }
  }
  const applyUTriRaw = (reIn: Float64Array, imIn: Float64Array) => {
    const d0 = permute(fwdMap, reIn, imIn)
    const s1 = applyHop(2, d0.re, d0.im, false)
    const s2 = applyHop(1, s1.re, s1.im, false)
    const s3 = applyHop(0, s2.re, s2.im, false)
    const s4 = applyUB(s3.re, s3.im, false)
    return permute(invMap, s4.re, s4.im)
  }
  const applyUTriRawDag = (reIn: Float64Array, imIn: Float64Array) => {
    const d0 = permute(fwdMap, reIn, imIn)
    const s0 = applyUB(d0.re, d0.im, true)
    const s1 = applyHop(0, s0.re, s0.im, true)
    const s2 = applyHop(1, s1.re, s1.im, true)
    const s3 = applyHop(2, s2.re, s2.im, true)
    return permute(invMap, s3.re, s3.im)
  }
  const gaussRaw = (rawIdx: number): readonly [number, number, number] => {
    const [e0, e1, e2, q0, q1, q2] = unpack6(fwdMap[rawIdx]!)
    return [mod3(e0 - e2 - q0), mod3(e1 - e0 - q1), mod3(e2 - e1 - q2)]
  }

  let triUniErr = 0
  let maxGaussCommErr = 0
  const eBasisRe = new Float64Array(DIM_TRI)
  const eBasisIm = new Float64Array(DIM_TRI)
  for (let col = 0; col < DIM_TRI; col++) {
    eBasisRe[col] = 1
    const gIn = gaussRaw(col)
    const uCol = applyUTriRaw(eBasisRe, eBasisIm)
    for (let r = 0; r < DIM_TRI; r++) {
      const mag = Math.hypot(uCol.re[r]!, uCol.im[r]!)
      if (mag > 1e-15) {
        const gOut = gaussRaw(r)
        if (gOut[0] !== gIn[0] || gOut[1] !== gIn[1] || gOut[2] !== gIn[2]) {
          maxGaussCommErr = Math.max(maxGaussCommErr, mag)
        }
      }
    }
    const back = applyUTriRawDag(uCol.re, uCol.im)
    for (let r = 0; r < DIM_TRI; r++) {
      const err = Math.hypot(back.re[r]! - (r === col ? 1 : 0), back.im[r]!)
      if (err > triUniErr) triUniErr = err
    }
    eBasisRe[col] = 0
  }

  // Vacuum magnetic flux creation on raw basis
  const vacRe = new Float64Array(DIM_TRI)
  const vacIm = new Float64Array(DIM_TRI)
  const rawVac0 = invMap[pack6(0, 0, 0, 0, 0, 0)]!
  const rawVac1 = invMap[pack6(1, 1, 1, 0, 0, 0)]!
  const rawVac2 = invMap[pack6(2, 2, 2, 0, 0, 0)]!
  vacRe[rawVac0] = 1
  const vacOut = applyUTriRaw(vacRe, vacIm)
  const pMag0 = vacOut.re[rawVac0]! ** 2 + vacOut.im[rawVac0]! ** 2
  const pMag1 = vacOut.re[rawVac1]! ** 2 + vacOut.im[rawVac1]! ** 2
  const pMag2 = vacOut.re[rawVac2]! ** 2 + vacOut.im[rawVac2]! ** 2

  // 2. Exact 27x27 rishon perturbative 3rd-order magnetic plaquette gap E_1 - E_0 -> 9/(2 Delta^2)
  const pertRatios: number[] = []
  for (const delta of [10, 30, 100, 300]) {
    const h27 = new Float64Array(27 * 27)
    for (let s = 0; s < 27; s++) {
      const r0 = Math.floor(s / 9)
      const r1 = Math.floor(s / 3) % 3
      const r2 = s % 3
      const mis = (r0 !== r1 ? 1 : 0) + (r1 !== r2 ? 1 : 0) + (r2 !== r0 ? 1 : 0)
      h27[s * 27 + s] = delta * mis
      for (const sh of [1, 2]) {
        h27[s * 27 + ((mod3(r0 + sh) * 3 + r1) * 3 + r2)] = -1
        h27[s * 27 + ((r0 * 3 + mod3(r1 + sh)) * 3 + r2)] = -1
        h27[s * 27 + ((r0 * 3 + r1) * 3 + mod3(r2 + sh))] = -1
      }
    }
    const ev = symJacobiEig(27, h27, false).values
    pertRatios.push((ev[1]! - ev[0]!) / (9 / (2 * delta * delta)))
  }

  // 2b. Explicit 27 = 3_{SU(2)} x 9_{SU(3)} half-edge rishon Lie algebra & Casimir check:
  //     3_{SU(2)} = 1 (+) 2 (dim 3) and 9_{SU(3)} = 1 (+) 3 (+) 3bar (+) 2_{CKR/Y} (dim 9),
  //     plus lifted 27 x 27 tensor-product generators T^a (x) I_9 and I_3 (x) L^A on 3 (x) 9.
  const cMatComm = (A: CMat, B: CMat): CMat => {
    const ab = cMatMul(A, B)
    const ba = cMatMul(B, A)
    const n = A.n
    const re = new Float64Array(n * n)
    const im = new Float64Array(n * n)
    for (let i = 0; i < n * n; i++) {
      re[i] = ab.re[i]! - ba.re[i]!
      im[i] = ab.im[i]! - ba.im[i]!
    }
    return { n, re, im }
  }
  const cMatKron = (A: CMat, B: CMat): CMat => {
    const n = A.n * B.n
    const re = new Float64Array(n * n)
    const im = new Float64Array(n * n)
    for (let ia = 0; ia < A.n; ia++) {
      for (let ja = 0; ja < A.n; ja++) {
        const ar = A.re[ia * A.n + ja]!
        const ai = A.im[ia * A.n + ja]!
        if (ar === 0 && ai === 0) continue
        for (let ib = 0; ib < B.n; ib++) {
          for (let jb = 0; jb < B.n; jb++) {
            const br = B.re[ib * B.n + jb]!
            const bi = B.im[ib * B.n + jb]!
            const dst = (ia * B.n + ib) * n + (ja * B.n + jb)
            re[dst] = ar * br - ai * bi
            im[dst] = ar * bi + ai * br
          }
        }
      }
    }
    return { n, re, im }
  }
  const cEye = (n: number): CMat => {
    const re = new Float64Array(n * n)
    for (let i = 0; i < n; i++) re[i * n + i] = 1
    return { n, re, im: new Float64Array(n * n) }
  }

  // 3x3 su(2) generators on 1 (+) 2: singlet at index 0, doublet at indices 1, 2
  const su2Gens3: CMat[] = [0, 1, 2].map(a => {
    const re = new Float64Array(9)
    const im = new Float64Array(9)
    if (a === 0) { re[1 * 3 + 2] = 0.5; re[2 * 3 + 1] = 0.5 }
    if (a === 1) { im[1 * 3 + 2] = -0.5; im[2 * 3 + 1] = 0.5 }
    if (a === 2) { re[1 * 3 + 1] = 0.5; re[2 * 3 + 2] = -0.5 }
    return { n: 3, re, im }
  })
  const eps3 = (a: number, b: number, c: number): number =>
    (a === 0 && b === 1 && c === 2) || (a === 1 && b === 2 && c === 0) || (a === 2 && b === 0 && c === 1)
      ? 1
      : (a === 2 && b === 1 && c === 0) || (a === 0 && b === 2 && c === 1) || (a === 1 && b === 0 && c === 2)
        ? -1
        : 0
  let su2BracketErr = 0
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const cm = cMatComm(su2Gens3[a]!, su2Gens3[b]!)
      for (let i = 0; i < 9; i++) {
        let rhsR = 0; let rhsI = 0
        for (let c = 0; c < 3; c++) {
          const f = eps3(a, b, c)
          if (f === 0) continue
          rhsR += -f * su2Gens3[c]!.im[i]!
          rhsI += f * su2Gens3[c]!.re[i]!
        }
        su2BracketErr = Math.max(su2BracketErr, Math.hypot(cm.re[i]! - rhsR, cm.im[i]! - rhsI))
      }
    }
  }
  const c2Su2Re = new Float64Array(9)
  const c2Su2Im = new Float64Array(9)
  for (const T of su2Gens3) {
    const sq = cMatMul(T, T)
    for (let i = 0; i < 9; i++) {
      c2Su2Re[i] = c2Su2Re[i]! + sq.re[i]!
      c2Su2Im[i] = c2Su2Im[i]! + sq.im[i]!
    }
  }
  const c2Su2Target = [0, 0.75, 0.75] as const
  let su2CasimirErr = 0
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const exp = r === c ? c2Su2Target[r]! : 0
      su2CasimirErr = Math.max(su2CasimirErr, Math.hypot(c2Su2Re[r * 3 + c]! - exp, c2Su2Im[r * 3 + c]!))
    }
  }

  // Exact non-circular Gell-Mann su(3) structure constants f^{abc} (0-indexed a,b,c in 0..7)
  const fSu3 = new Float64Array(512)
  const setFSu3 = (a: number, b: number, c: number, val: number): void => {
    fSu3[(a * 8 + b) * 8 + c] = val; fSu3[(b * 8 + c) * 8 + a] = val; fSu3[(c * 8 + a) * 8 + b] = val
    fSu3[(b * 8 + a) * 8 + c] = -val; fSu3[(a * 8 + c) * 8 + b] = -val; fSu3[(c * 8 + b) * 8 + a] = -val
  }
  setFSu3(0, 1, 2, 1)
  setFSu3(0, 3, 6, 0.5)
  setFSu3(0, 4, 5, -0.5)
  setFSu3(1, 3, 5, 0.5)
  setFSu3(1, 4, 6, 0.5)
  setFSu3(2, 3, 4, 0.5)
  setFSu3(2, 5, 6, -0.5)
  setFSu3(3, 4, 7, SQRT3 / 2)
  setFSu3(5, 6, 7, SQRT3 / 2)

  // Fundamental 3x3 su(3) Gell-Mann generators t^a = lambda_a / 2
  const su3Fund: CMat[] = Array.from({ length: 8 }, () => ({ n: 3, re: new Float64Array(9), im: new Float64Array(9) }))
  su3Fund[0]!.re[0 * 3 + 1] = 0.5; su3Fund[0]!.re[1 * 3 + 0] = 0.5
  su3Fund[1]!.im[0 * 3 + 1] = -0.5; su3Fund[1]!.im[1 * 3 + 0] = 0.5
  su3Fund[2]!.re[0 * 3 + 0] = 0.5; su3Fund[2]!.re[1 * 3 + 1] = -0.5
  su3Fund[3]!.re[0 * 3 + 2] = 0.5; su3Fund[3]!.re[2 * 3 + 0] = 0.5
  su3Fund[4]!.im[0 * 3 + 2] = -0.5; su3Fund[4]!.im[2 * 3 + 0] = 0.5
  su3Fund[5]!.re[1 * 3 + 2] = 0.5; su3Fund[5]!.re[2 * 3 + 1] = 0.5
  su3Fund[6]!.im[1 * 3 + 2] = -0.5; su3Fund[6]!.im[2 * 3 + 1] = 0.5
  su3Fund[7]!.re[0 * 3 + 0] = 1 / (2 * SQRT3)
  su3Fund[7]!.re[1 * 3 + 1] = 1 / (2 * SQRT3)
  su3Fund[7]!.re[2 * 3 + 2] = -1 / SQRT3

  // 9x9 su(3) generators on 1 (+) 3 (+) 3bar (+) 2_{CKR/Y}:
  //   index 0: 1; indices 1..3: +t^a (3); indices 4..6: -(t^a)^* (3bar); indices 7..8: 2_{CKR/Y}
  const su3Gens9: CMat[] = su3Fund.map(t => {
    const re = new Float64Array(81)
    const im = new Float64Array(81)
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        re[(1 + r) * 9 + (1 + c)] = t.re[r * 3 + c]!
        im[(1 + r) * 9 + (1 + c)] = t.im[r * 3 + c]!
        re[(4 + r) * 9 + (4 + c)] = -t.re[r * 3 + c]!
        im[(4 + r) * 9 + (4 + c)] = t.im[r * 3 + c]!
      }
    }
    return { n: 9, re, im }
  })
  let su3BracketErr = 0
  for (let a = 0; a < 8; a++) {
    for (let b = 0; b < 8; b++) {
      const cm = cMatComm(su3Gens9[a]!, su3Gens9[b]!)
      for (let i = 0; i < 81; i++) {
        let rhsR = 0; let rhsI = 0
        for (let c = 0; c < 8; c++) {
          const f = fSu3[(a * 8 + b) * 8 + c]!
          if (f === 0) continue
          rhsR += -f * su3Gens9[c]!.im[i]!
          rhsI += f * su3Gens9[c]!.re[i]!
        }
        su3BracketErr = Math.max(su3BracketErr, Math.hypot(cm.re[i]! - rhsR, cm.im[i]! - rhsI))
      }
    }
  }
  const c2Su3Re = new Float64Array(81)
  const c2Su3Im = new Float64Array(81)
  for (const L of su3Gens9) {
    const sq = cMatMul(L, L)
    for (let i = 0; i < 81; i++) {
      c2Su3Re[i] = c2Su3Re[i]! + sq.re[i]!
      c2Su3Im[i] = c2Su3Im[i]! + sq.im[i]!
    }
  }
  const c2Su3Target = [0, 4 / 3, 4 / 3, 4 / 3, 4 / 3, 4 / 3, 4 / 3, 0, 0] as const
  let su3CasimirErr = 0
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const exp = r === c ? c2Su3Target[r]! : 0
      su3CasimirErr = Math.max(su3CasimirErr, Math.hypot(c2Su3Re[r * 9 + c]! - exp, c2Su3Im[r * 9 + c]!))
    }
  }

  // Lift to 27-dim half-edge rishon space 3_{SU(2)} (x) 9_{SU(3)} and verify mutual commutation & Casimirs
  const eye3 = cEye(3)
  const eye9 = cEye(9)
  const su2Gens27 = su2Gens3.map(T => cMatKron(T, eye9))
  const su3Gens27 = su3Gens9.map(L => cMatKron(eye3, L))
  let su2Su3CommErr = 0
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 8; b++) {
      const cm = cMatComm(su2Gens27[a]!, su3Gens27[b]!)
      for (let i = 0; i < 27 * 27; i++) {
        su2Su3CommErr = Math.max(su2Su3CommErr, Math.hypot(cm.re[i]!, cm.im[i]!))
      }
    }
  }
  const c2Su2_27Re = new Float64Array(27 * 27)
  const c2Su2_27Im = new Float64Array(27 * 27)
  for (const T of su2Gens27) {
    const sq = cMatMul(T, T)
    for (let i = 0; i < 27 * 27; i++) {
      c2Su2_27Re[i] = c2Su2_27Re[i]! + sq.re[i]!
      c2Su2_27Im[i] = c2Su2_27Im[i]! + sq.im[i]!
    }
  }
  const c2Su3_27Re = new Float64Array(27 * 27)
  const c2Su3_27Im = new Float64Array(27 * 27)
  for (const L of su3Gens27) {
    const sq = cMatMul(L, L)
    for (let i = 0; i < 27 * 27; i++) {
      c2Su3_27Re[i] = c2Su3_27Re[i]! + sq.re[i]!
      c2Su3_27Im[i] = c2Su3_27Im[i]! + sq.im[i]!
    }
  }
  let casimir27Err = 0
  for (let r = 0; r < 27; r++) {
    const ir = Math.floor(r / 9); const jr = r % 9
    for (let c = 0; c < 27; c++) {
      const exp2 = r === c ? c2Su2Target[ir]! : 0
      const exp3 = r === c ? c2Su3Target[jr]! : 0
      casimir27Err = Math.max(
        casimir27Err,
        Math.hypot(c2Su2_27Re[r * 27 + c]! - exp2, c2Su2_27Im[r * 27 + c]!),
        Math.hypot(c2Su3_27Re[r * 27 + c]! - exp3, c2Su3_27Im[r * 27 + c]!),
      )
    }
  }

  // 3. Exact 24-cell Plebanski BF simplicity, octahedral closure & 192-simplex wedge pairing
  const facetNormals: Vec4[] = []
  for (let a = 0; a < 4; a++) {
    for (const s of [2, -2]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[a] = s
      facetNormals.push(v)
    }
  }
  for (const s0 of [1, -1]) for (const s1 of [1, -1]) for (const s2 of [1, -1]) for (const s3 of [1, -1]) {
    facetNormals.push([s0, s1, s2, s3])
  }
  assert(facetNormals.length === 24, 'Expected 24 octahedral facet normals')

  const bivP = (u: Vec4, v: Vec4): readonly [number, number, number] => [
    (u[0] * v[1] - u[1] * v[0]) + (u[2] * v[3] - u[3] * v[2]),
    (u[0] * v[2] - u[2] * v[0]) - (u[1] * v[3] - u[3] * v[1]),
    (u[0] * v[3] - u[3] * v[0]) + (u[1] * v[2] - u[2] * v[1]),
  ]
  const bivM = (u: Vec4, v: Vec4): readonly [number, number, number] => [
    (u[0] * v[1] - u[1] * v[0]) - (u[2] * v[3] - u[3] * v[2]),
    (u[0] * v[2] - u[2] * v[0]) + (u[1] * v[3] - u[3] * v[1]),
    (u[0] * v[3] - u[3] * v[0]) - (u[1] * v[2] - u[2] * v[1]),
  ]
  const dot3 = (a: readonly [number, number, number], b: readonly [number, number, number]): number =>
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const sub4 = (a: Vec4, b: Vec4): Vec4 => [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
  const det4 = (r0: Vec4, r1: Vec4, r2: Vec4, r3: Vec4): number => {
    const d3 = (a: Vec4, b: Vec4, c: Vec4, i: number, j: number, k: number): number =>
      a[i]! * (b[j]! * c[k]! - b[k]! * c[j]!) -
      a[j]! * (b[i]! * c[k]! - b[k]! * c[i]!) +
      a[k]! * (b[i]! * c[j]! - b[j]! * c[i]!)
    return r0[0] * d3(r1, r2, r3, 1, 2, 3) - r0[1] * d3(r1, r2, r3, 0, 2, 3) +
      r0[2] * d3(r1, r2, r3, 0, 1, 3) - r0[3] * d3(r1, r2, r3, 0, 1, 2)
  }

  // All 96 equilateral triangles of the 24-cell
  let triCount = 0
  let diagSimpFail = 0
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      if (dot4(D4_ROOTS[i]!, D4_ROOTS[j]!) !== 1) continue
      for (let k = j + 1; k < 24; k++) {
        if (dot4(D4_ROOTS[i]!, D4_ROOTS[k]!) !== 1 || dot4(D4_ROOTS[j]!, D4_ROOTS[k]!) !== 1) continue
        triCount++
        const e1 = sub4(D4_ROOTS[j]!, D4_ROOTS[i]!)
        const e2 = sub4(D4_ROOTS[k]!, D4_ROOTS[i]!)
        const bp = bivP(e1, e2); const bm = bivM(e1, e2)
        if (dot3(bp, bp) !== dot3(bm, bm)) diagSimpFail++
      }
    }
  }

  let closureFail = 0
  let crossSimpFail = 0
  let crossPairs = 0
  let simplexCount = 0
  const plebPP = new Int32Array(9)
  const plebMM = new Int32Array(9)
  const plebPM = new Int32Array(9)
  let totalDetSum = 0

  for (let c = 0; c < 24; c++) {
    const nc = facetNormals[c]!
    const verts: number[] = []
    for (let v = 0; v < 24; v++) if (dot4(D4_ROOTS[v]!, nc) === 2) verts.push(v)
    assert(verts.length === 6, `Facet ${c} must have 6 vertices`)
    const fBivP: (readonly [number, number, number])[] = []
    const fBivM: (readonly [number, number, number])[] = []
    let sumP0 = 0; let sumP1 = 0; let sumP2 = 0
    let sumM0 = 0; let sumM1 = 0; let sumM2 = 0

    for (let a = 0; a < 6; a++) {
      for (let b = a + 1; b < 6; b++) {
        const va = verts[a]!; const vb = verts[b]!
        if (dot4(D4_ROOTS[va]!, D4_ROOTS[vb]!) !== 1) continue
        for (let d = b + 1; d < 6; d++) {
          const vc = verts[d]!
          if (dot4(D4_ROOTS[va]!, D4_ROOTS[vc]!) !== 1 || dot4(D4_ROOTS[vb]!, D4_ROOTS[vc]!) !== 1) continue
          const u = D4_ROOTS[va]!
          const det0 = det4(nc, u, D4_ROOTS[vb]!, D4_ROOTS[vc]!)
          const vv = det0 > 0 ? D4_ROOTS[vb]! : D4_ROOTS[vc]!
          const ww = det0 > 0 ? D4_ROOTS[vc]! : D4_ROOTS[vb]!
          const detPos = det4(nc, u, vv, ww)
          assert(detPos === 2, `Expected radial simplex det = 2, got ${detPos}`)
          totalDetSum += detPos
          simplexCount++

          const bp = bivP(sub4(vv, u), sub4(ww, u))
          const bm = bivM(sub4(vv, u), sub4(ww, u))
          fBivP.push(bp); fBivM.push(bm)
          sumP0 += bp[0]; sumP1 += bp[1]; sumP2 += bp[2]
          sumM0 += bm[0]; sumM1 += bm[1]; sumM2 += bm[2]

          const sP = [bivP(nc, u), bivP(nc, vv), bivP(nc, ww), bivP(u, vv), bivP(u, ww), bivP(vv, ww)] as const
          const sM = [bivM(nc, u), bivM(nc, vv), bivM(nc, ww), bivM(u, vv), bivM(u, ww), bivM(vv, ww)] as const
          for (let I = 0; I < 3; I++) {
            for (let J = 0; J < 3; J++) {
              const wp = (sP[0][I]! * sP[5][J]! + sP[5][I]! * sP[0][J]!) -
                (sP[1][I]! * sP[4][J]! + sP[4][I]! * sP[1][J]!) +
                (sP[2][I]! * sP[3][J]! + sP[3][I]! * sP[2][J]!)
              const wm = (sM[0][I]! * sM[5][J]! + sM[5][I]! * sM[0][J]!) -
                (sM[1][I]! * sM[4][J]! + sM[4][I]! * sM[1][J]!) +
                (sM[2][I]! * sM[3][J]! + sM[3][I]! * sM[2][J]!)
              const wpm = (sP[0][I]! * sM[5][J]! + sP[5][I]! * sM[0][J]!) -
                (sP[1][I]! * sM[4][J]! + sP[4][I]! * sM[1][J]!) +
                (sP[2][I]! * sM[3][J]! + sP[3][I]! * sM[2][J]!)
              plebPP[I * 3 + J] = plebPP[I * 3 + J]! + wp
              plebMM[I * 3 + J] = plebMM[I * 3 + J]! + wm
              plebPM[I * 3 + J] = plebPM[I * 3 + J]! + wpm
            }
          }
        }
      }
    }
    assert(fBivP.length === 8, `Facet ${c} must have 8 triangles`)
    if (sumP0 !== 0 || sumP1 !== 0 || sumP2 !== 0 || sumM0 !== 0 || sumM1 !== 0 || sumM2 !== 0) closureFail++
    for (let i = 0; i < 8; i++) {
      for (let j = i + 1; j < 8; j++) {
        crossPairs++
        if (dot3(fBivP[i]!, fBivP[j]!) !== dot3(fBivM[i]!, fBivM[j]!)) crossSimpFail++
      }
    }
  }
  let plebTensorErr = 0
  for (let I = 0; I < 3; I++) {
    for (let J = 0; J < 3; J++) {
      if (plebPP[I * 3 + J] !== (I === J ? 768 : 0)) plebTensorErr++
      if (plebMM[I * 3 + J] !== (I === J ? -768 : 0)) plebTensorErr++
      if (plebPM[I * 3 + J] !== 0) plebTensorErr++
    }
  }
  const vol24 = totalDetSum / (2 * 24) // nc is 2*center, 4-simplex vol = det / 24

  console.log(
    `  729-dim GF(3)^2 edge-dual (single triangle |E|=|V|=3): bijErr=${bijErr}, roundTripErr=${roundTripErr}, holoEquivErr=${holoEquivErr}, gaugeShiftErr=${gaugeShiftErr}`,
  )
  console.log(
    `  Raw U_tri: unitarityErr=${triUniErr.toExponential(1)}, 3/3 GaussCommErr=${maxGaussCommErr.toExponential(1)}, vacMag=(${pMag0.toFixed(4)}, ${pMag1.toFixed(4)}, ${pMag2.toFixed(4)})`,
  )
  console.log(
    `  27x27 rishon 3rd-order gap ratios at Delta=(10,30,100,300): [${pertRatios.map(x => x.toFixed(6)).join(', ')}]`,
  )
  console.log(
    `  27 = 3_{SU(2)} x 9_{SU(3)} Lie/Casimir: [su2] err=${su2BracketErr.toExponential(1)}, C2(1,2) err=${su2CasimirErr.toExponential(1)}; [su3] err=${su3BracketErr.toExponential(1)}, C2(1,3,3bar) err=${su3CasimirErr.toExponential(1)}; [su2,su3]_27 err=${su2Su3CommErr.toExponential(1)}, C2_27 err=${casimir27Err.toExponential(1)}`,
  )
  console.log(
    `  24-cell Plebanski BF: tris=${triCount}, simplices=${simplexCount}, diagSimpFail=${diagSimpFail}, crossSimpFail=${crossSimpFail}/${crossPairs}, closureFail=${closureFail}/24, plebTensorErr=${plebTensorErr}, V_24=${vol24}`,
  )

  const ok =
    bijErr === 0 && roundTripErr === 0 && holoEquivErr === 0 && gaugeShiftErr === 0 &&
    triUniErr < 1e-13 && maxGaussCommErr < 1e-14 &&
    Math.abs(pMag0 - 1 / 3) < 1e-14 && Math.abs(pMag1 - 1 / 3) < 1e-14 && Math.abs(pMag2 - 1 / 3) < 1e-14 &&
    pertRatios[0]! > pertRatios[1]! && pertRatios[1]! > pertRatios[2]! && pertRatios[2]! > pertRatios[3]! &&
    Math.abs(pertRatios[3]! - 1.0) < 0.01 &&
    su2BracketErr < 1e-14 && su2CasimirErr < 1e-14 &&
    su3BracketErr < 1e-14 && su3CasimirErr < 1e-14 &&
    su2Su3CommErr < 1e-14 && casimir27Err < 1e-14 &&
    triCount === 96 && simplexCount === 192 && diagSimpFail === 0 && crossSimpFail === 0 &&
    crossPairs === 672 && closureFail === 0 && plebTensorErr === 0 && vol24 === 8

  recordGate(
    'WP1-A',
    'Tier A',
    '729-dim GF(3)^2 edge-dual bijection, 27=3x9 rishon Casimirs/plaquette & 24-cell Plebanski BF closure',
    ok,
    `729-dim bij/Gauss exact (err<1e-13), 27=3x9 Lie/Casimir err<1e-14, 27x27 ratio@300=${pertRatios[3]!.toFixed(5)}, 24-cell 96 tris / 672 pairs / 24 closures / P^+=+768 I_3, P^-=-768 I_3, P^{+-}=0`,
    t0,
  )
}

// =================================================================================================
// GATE WP1-B (Tier A): EXACT BIGINT Z[zeta_9][1/6] KINEMATIC LIMITS (k = 2, 3, 4) & 4,096 MASKS
// =================================================================================================

function runWP1B(): void {
  const t0 = performance.now()
  console.log('\n=================================================================================')
  console.log('GATE WP1-B (Tier A): UNIFIED W(F_4)^+ ZERO-VETO LIMITS IN EXACT BIGINT Z[zeta_9][1/6]')
  console.log('=================================================================================')

  const distinctLinePerms: Uint8Array[] = []
  const seenLP = new Set<string>()
  for (const g of WF4_PLUS) {
    const k = g.linePerm12.join(',')
    if (!seenLP.has(k)) {
      seenLP.add(k)
      distinctLinePerms.push(g.linePerm12)
    }
  }
  assert(distinctLinePerms.length === 288, `Expected |W(F_4)^+/{+-I}| = 288, got ${distinctLinePerms.length}`)

  // Exhaustive 4,096 spectator mask orbit audit
  const gCount = distinctLinePerms.length
  const permImgLo = new Uint16Array(gCount * 64)
  const permImgHi = new Uint16Array(gCount * 64)
  for (let gi = 0; gi < gCount; gi++) {
    const lp = distinctLinePerms[gi]!
    for (let m = 0; m < 64; m++) {
      let loImg = 0; let hiImg = 0
      for (let b = 0; b < 6; b++) {
        if ((m & (1 << b)) !== 0) {
          loImg |= 1 << lp[b]!
          hiImg |= 1 << lp[6 + b]!
        }
      }
      permImgLo[gi * 64 + m] = loImg
      permImgHi[gi * 64 + m] = hiImg
    }
  }
  const stabIdx = new Int32Array(gCount)
  const vis = new Uint8Array(12)
  const queue = new Int32Array(12)
  let non3Smooth = 0
  let totalOrbits = 0
  let m11Split = ''
  for (let mask = 0; mask < 4096; mask++) {
    const lo = mask & 63
    const hi = mask >> 6
    let nStab = 0
    for (let gi = 0; gi < gCount; gi++) {
      if ((permImgLo[gi * 64 + lo]! | permImgHi[gi * 64 + hi]!) === mask) stabIdx[nStab++] = gi
    }
    vis.fill(0)
    const sizes: number[] = []
    for (let l = 0; l < 12; l++) {
      if ((mask & (1 << l)) !== 0 || vis[l]) continue
      let qh = 0; let qt = 0
      vis[l] = 1; queue[qt++] = l
      while (qh < qt) {
        const cur = queue[qh++]!
        for (let si = 0; si < nStab; si++) {
          const nxt = distinctLinePerms[stabIdx[si]!]![cur]!
          if (!vis[nxt]) { vis[nxt] = 1; queue[qt++] = nxt }
        }
      }
      sizes.push(qt)
      totalOrbits++
      if (288 % qt !== 0) non3Smooth++
    }
    if (mask === 1) m11Split = sizes.sort((a, b) => a - b).join('+')
  }

  // Exact BigInt N x N matrix helpers in Z[zeta_9][1/6]
  const z9MatMul = (n: number, A: readonly Z9S6[], B: readonly Z9S6[]): Z9S6[] => {
    const out: Z9S6[] = new Array<Z9S6>(n * n).fill(Z9S6_ZERO)
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < n; k++) {
        const aik = A[i * n + k]!
        if (z9s6Eq(aik, Z9S6_ZERO)) continue
        for (let j = 0; j < n; j++) {
          const bkj = B[k * n + j]!
          if (z9s6Eq(bkj, Z9S6_ZERO)) continue
          out[i * n + j] = z9s6Add(out[i * n + j]!, z9s6Mul(aik, bkj))
        }
      }
    }
    return out
  }
  const z9MatUnitSym = (n: number, M: readonly Z9S6[]): { readonly uniDef: number; readonly symDef: number } => {
    let uniDef = 0; let symDef = 0
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (!z9s6Eq(M[i * n + j]!, M[j * n + i]!)) symDef++
        let s = Z9S6_ZERO
        for (let k = 0; k < n; k++) s = z9s6Add(s, z9s6Mul(z9s6Conj(M[k * n + i]!), M[k * n + j]!))
        if (!z9s6Eq(s, i === j ? Z9S6_ONE : Z9S6_ZERO)) uniDef++
      }
    }
    return { uniDef, symDef }
  }
  const z9Diag = (n: number, vals: readonly Z9S6[]): Z9S6[] => {
    const out: Z9S6[] = new Array<Z9S6>(n * n).fill(Z9S6_ZERO)
    for (let i = 0; i < n; i++) out[i * n + i] = vals[i]!
    return out
  }

  const z18Minus1 = z9s6Sub(Z9S6_Z18, Z9S6_ONE)
  const dKeepBig = z9s6DivSmooth(z9s6Add({ c: [2n, 0n, 0n, 0n, 0n, 0n], p2: 0, p3: 0 }, Z9S6_W), 2)
  const dCrossBig = z9s6DivSmooth(z9s6Sub(Z9S6_ZERO, Z9S6_W), 2)

  // k = 2 empty-dock 12x12 bit-for-bit match against bare U
  const d12 = z9Diag(12, Array.from({ length: 12 }, () => Z9S6_Z6))
  const mMeet12 = z9Diag(12, Array.from({ length: 12 }, () => Z9S6_W))
  const hop12 = z9s6DivSmooth(z18Minus1, 12)
  const stay12 = z9s6Add(Z9S6_ONE, hop12)
  const mPair12: Z9S6[] = Array.from({ length: 144 }, (_, idx) => (Math.floor(idx / 12) === idx % 12 ? stay12 : hop12))
  const uStarK2 = z9MatMul(12, d12, z9MatMul(12, mMeet12, z9MatMul(12, mPair12, d12)))
  const k2Check = z9MatUnitSym(12, uStarK2)
  let k2BareDiff = 0
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) {
      if (!z9s6Eq(uStarK2[i * 12 + j]!, z9s6Mul(Z9S6_W2, i === j ? stay12 : hop12))) k2BareDiff++
    }
  }

  // k = 3 single-spectator 22x22 (M = 11 -> 3 + 8)
  const N22 = 22
  const d22: Z9S6[] = new Array<Z9S6>(N22 * N22).fill(Z9S6_ZERO)
  const mMeet22: Z9S6[] = new Array<Z9S6>(N22 * N22).fill(Z9S6_ZERO)
  const mPair22: Z9S6[] = new Array<Z9S6>(N22 * N22).fill(Z9S6_ZERO)
  const hop3 = z9s6DivSmooth(z18Minus1, 3)
  const stay3 = z9s6Add(Z9S6_ONE, hop3)
  const hop8 = z9s6DivSmooth(z18Minus1, 8)
  const stay8 = z9s6Add(Z9S6_ONE, hop8)
  const f0Spec = FRAME_OF_LINE[0]!
  for (let s = 0; s < 2; s++) {
    for (let li = 0; li < 11; li++) {
      const idx = s * 11 + li
      d22[idx * N22 + idx] = z9s6Mul(dKeepBig, Z9S6_Z6)
      d22[idx * N22 + ((1 - s) * 11 + li)] = z9s6Mul(dCrossBig, Z9S6_Z6)
      mMeet22[idx * N22 + idx] = Z9S6_W
      const sameA = FRAME_OF_LINE[li + 1] === f0Spec
      for (let lj = 0; lj < 11; lj++) {
        const sameB = FRAME_OF_LINE[lj + 1] === f0Spec
        if (sameA && sameB) mPair22[idx * N22 + (s * 11 + lj)] = li === lj ? stay3 : hop3
        else if (!sameA && !sameB) mPair22[idx * N22 + (s * 11 + lj)] = li === lj ? stay8 : hop8
      }
    }
  }
  const uStarK3 = z9MatMul(N22, d22, z9MatMul(N22, mMeet22, z9MatMul(N22, mPair22, d22)))
  const k3Check = z9MatUnitSym(N22, uStarK3)
  let k3ActiveHops = 0
  for (let i = 0; i < N22; i++) {
    for (let j = 0; j < N22; j++) {
      if ((i % 11) !== (j % 11) && !z9s6Eq(uStarK3[i * N22 + j]!, Z9S6_ZERO)) k3ActiveHops++
    }
  }

  // k = 4 chiral 16x16 composite with Phi_odd (CP exact, C & P broken)
  const lex4 = (a0: number, a1: number, a2: number, a3: number): number => {
    let x0 = a0; let x1 = a1; let x2 = a2; let x3 = a3
    if (x0 > x1) { const t = x0; x0 = x1; x1 = t }
    if (x2 > x3) { const t = x2; x2 = x3; x3 = t }
    if (x0 > x2) { const t = x0; x0 = x2; x2 = t }
    if (x1 > x3) { const t = x1; x1 = x3; x3 = t }
    if (x1 > x2) { const t = x1; x1 = x2; x2 = t }
    return ((x0 * 48 + x1) * 48 + x2) * 48 + x3
  }
  const chiOdd4 = (slots: readonly [number, number, number, number], tones: readonly [number, number, number, number]): number => {
    let minK = Number.POSITIVE_INFINITY
    let minS = 0
    let chiral = true
    const b0 = tones[0] > 0 ? 1 : 0; const b1 = tones[1] > 0 ? 1 : 0
    const b2 = tones[2] > 0 ? 1 : 0; const b3 = tones[3] > 0 ? 1 : 0
    for (let e = 0; e < WF4_ALL.length; e++) {
      const g = WF4_ALL[e]!
      const p0 = g.perm24[slots[0]]! << 1; const p1 = g.perm24[slots[1]]! << 1
      const p2 = g.perm24[slots[2]]! << 1; const p3 = g.perm24[slots[3]]! << 1
      const kP = lex4(p0 + b0, p1 + b1, p2 + b2, p3 + b3)
      if (kP < minK) { minK = kP; minS = g.det; chiral = true }
      else if (kP === minK && g.det !== minS) chiral = false
      const kN = lex4(p0 + (b0 ^ 1), p1 + (b1 ^ 1), p2 + (b2 ^ 1), p3 + (b3 ^ 1))
      if (kN < minK) { minK = kN; minS = -g.det; chiral = true }
      else if (kN === minK && -g.det !== minS) chiral = false
    }
    return chiral ? minS : 0
  }
  const tones4: [number, number, number, number] = [1, 1, -1, -1]
  const cTones4: [number, number, number, number] = [-1, -1, 1, 1]
  let chiralLines: [number, number, number, number] = [0, 1, 2, 3]
  findChiral: for (let l1 = 1; l1 < 10; l1++) {
    for (let l2 = l1 + 1; l2 < 11; l2++) {
      for (let l3 = l2 + 1; l3 < 12; l3++) {
        if (chiOdd4([D4_LINES[0]![0], D4_LINES[l1]![0], D4_LINES[l2]![0], D4_LINES[l3]![0]], tones4) !== 0) {
          chiralLines = [0, l1, l2, l3]
          break findChiral
        }
      }
    }
  }
  const pImp = WF4_ALL.find(e => e.det === -1)!
  const z6Conj = z9s6Conj(Z9S6_Z6)
  const phiOf = (chi: number): Z9S6 => (chi > 0 ? Z9S6_Z6 : chi < 0 ? z6Conj : Z9S6_ONE)
  const phi0: Z9S6[] = []; const phiC: Z9S6[] = []; const phiP: Z9S6[] = []; const phiCP: Z9S6[] = []
  let nChiral16 = 0
  for (let b = 0; b < 16; b++) {
    const sl: [number, number, number, number] = [
      D4_LINES[chiralLines[0]]![(b >> 0) & 1]!,
      D4_LINES[chiralLines[1]]![(b >> 1) & 1]!,
      D4_LINES[chiralLines[2]]![(b >> 2) & 1]!,
      D4_LINES[chiralLines[3]]![(b >> 3) & 1]!,
    ]
    const pSl: [number, number, number, number] = [
      pImp.perm24[sl[0]]!, pImp.perm24[sl[1]]!, pImp.perm24[sl[2]]!, pImp.perm24[sl[3]]!,
    ]
    const ch = chiOdd4(sl, tones4)
    if (ch !== 0) nChiral16++
    phi0.push(phiOf(ch))
    phiC.push(phiOf(chiOdd4(sl, cTones4)))
    phiP.push(phiOf(chiOdd4(pSl, tones4)))
    phiCP.push(phiOf(chiOdd4(pSl, cTones4)))
  }
  const d16: Z9S6[] = new Array<Z9S6>(256)
  for (let i = 0; i < 16; i++) {
    for (let j = 0; j < 16; j++) {
      const diff = i ^ j
      let prod = Z9S6_ONE
      for (let bit = 0; bit < 4; bit++) prod = z9s6Mul(prod, (diff & (1 << bit)) !== 0 ? dCrossBig : dKeepBig)
      d16[i * 16 + j] = prod
    }
  }
  const d16Sq = z9MatMul(16, d16, d16)
  const mkK4 = (ph: readonly Z9S6[]): Z9S6[] => {
    const pm = z9Diag(16, ph)
    return z9MatMul(16, pm, z9MatMul(16, d16Sq, pm))
  }
  const uK4 = mkK4(phi0); const uK4C = mkK4(phiC); const uK4P = mkK4(phiP); const uK4CP = mkK4(phiCP)
  const k4Check = z9MatUnitSym(16, uK4)
  const cViol = uK4.some((v, idx) => !z9s6Eq(v, uK4C[idx]!))
  const pViol = uK4.some((v, idx) => !z9s6Eq(v, uK4P[idx]!))
  const cpExact = uK4.every((v, idx) => z9s6Eq(v, uK4CP[idx]!))

  console.log(
    `  4,096 spectator masks: ${totalOrbits} orbits, non3Smooth=${non3Smooth}, M=11 split=${m11Split}`,
  )
  console.log(
    `  k=2 (12x12): bareDiff=${k2BareDiff}/144, uni=${k2Check.uniDef}, sym=${k2Check.symDef}`,
  )
  console.log(
    `  k=3 (22x22, M=11->3+8): uni=${k3Check.uniDef}/484, sym=${k3Check.symDef}/484, activePairHops=${k3ActiveHops}`,
  )
  console.log(
    `  k=4 (16x16 chiral): chiral=${nChiral16}/16, uni=${k4Check.uniDef}/256, sym=${k4Check.symDef}/256, CP=${cpExact}, C_viol=${cViol}, P_viol=${pViol}`,
  )

  const ok =
    non3Smooth === 0 && m11Split === '3+8' &&
    k2BareDiff === 0 && k2Check.uniDef === 0 && k2Check.symDef === 0 &&
    k3Check.uniDef === 0 && k3Check.symDef === 0 && k3ActiveHops > 100 &&
    nChiral16 >= 8 && k4Check.uniDef === 0 && k4Check.symDef === 0 && cpExact && cViol && pViol

  recordGate(
    'WP1-B',
    'Tier A',
    'Unified W(F_4)^+ zero-veto kinematic limits in exact BigInt Z[zeta_9][1/6] (k = 2, 3, 4)',
    ok,
    `4096 masks 3-smooth (M=11->3+8); k=2 bareDiff=0/144; k=3 22x22 uni=0/484 sym=0/484 hops=${k3ActiveHops}; k=4 16x16 CP=true C/P=broken`,
    t0,
  )
}

// =================================================================================================
// GATE WP1-C (Tier A): FINITE-BLOCK OS REFLECTION POSITIVITY T = B^T B, T^k & CAYLEY WICK BRIDGE
// =================================================================================================

function runWP1C(): void {
  const t0 = performance.now()
  console.log('\n=================================================================================')
  console.log('GATE WP1-C (Tier A): FINITE-BLOCK OS-RP (T = B^T B >= 0), T^k & CAYLEY WICK BRIDGE')
  console.log('=================================================================================')

  const realMatMul = (n: number, A: Float64Array, B: Float64Array): Float64Array => {
    const out = new Float64Array(n * n)
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < n; k++) {
        const aik = A[i * n + k]!
        if (aik === 0) continue
        for (let j = 0; j < n; j++) out[i * n + j] = out[i * n + j]! + aik * B[k * n + j]!
      }
    }
    return out
  }
  const realTrans = (n: number, A: Float64Array): Float64Array => {
    const out = new Float64Array(n * n)
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out[j * n + i] = A[i * n + j]!
    return out
  }

  // 1. Canonical 3x3 D_4 Z_3 transfer block T_3 = B_3^T B_3 (matching Lean uvD4TransferT)
  const b3 = Float64Array.from([2, 1, 1, 1, 2, 1, 1, 1, 2])
  const t3 = realMatMul(3, realTrans(3, b3), b3)
  const eig3 = symJacobiEig(3, t3, false).values
  const t3SpecErr = Math.max(Math.abs(eig3[0]! - 1), Math.abs(eig3[1]! - 1), Math.abs(eig3[2]! - 16))

  // 2. Full 27x27 D_4 rishon-triangle positive half-space transfer operator T_27 = B_27^T B_27
  //    Construct B_27 = exp(-(betaStep/2) * H_rishon) via exact spectral decomposition of the 27x27 rishon Hamiltonian
  const N27 = 27
  const hRishon = new Float64Array(N27 * N27)
  const deltaR = 4.0
  for (let s = 0; s < N27; s++) {
    const r0 = Math.floor(s / 9); const r1 = Math.floor(s / 3) % 3; const r2 = s % 3
    const mis = (r0 !== r1 ? 1 : 0) + (r1 !== r2 ? 1 : 0) + (r2 !== r0 ? 1 : 0)
    hRishon[s * N27 + s] = deltaR * mis + 6.0 // shift so H >= 0 strictly
    for (const sh of [1, 2]) {
      hRishon[s * N27 + ((mod3(r0 + sh) * 3 + r1) * 3 + r2)] = -1.0
      hRishon[s * N27 + ((r0 * 3 + mod3(r1 + sh)) * 3 + r2)] = -1.0
      hRishon[s * N27 + ((r0 * 3 + r1) * 3 + mod3(r2 + sh))] = -1.0
    }
  }
  const eigH = symJacobiEig(N27, hRishon, true)
  const betaStep = 0.25
  // Build B_27 = exp(-(betaStep/2) * H_rishon) from eigendecomposition, then T_27 = B_27^T B_27
  const b27 = new Float64Array(N27 * N27)
  for (let k = 0; k < N27; k++) {
    const w = Math.exp(-0.5 * betaStep * eigH.values[k]!)
    const base = k * N27
    for (let i = 0; i < N27; i++) {
      const vi = eigH.vecs[base + i]!
      for (let j = 0; j < N27; j++) b27[i * N27 + j] = b27[i * N27 + j]! + w * vi * eigH.vecs[base + j]!
    }
  }
  const t27 = realMatMul(N27, realTrans(N27, b27), b27)
  const eigT27 = symJacobiEig(N27, t27, true)
  const t27Min = eigT27.values[0]!
  const t27Max = eigT27.values[N27 - 1]!
  const t27Second = eigT27.values[N27 - 2]!
  const massGap27 = Math.log(t27Max / t27Second)

  // Verify T_27^k >= 0 for k = 1..6 and eigenvalue matching lambda^k
  let powPosOk = true
  let maxPowEigErr = 0
  let tPow = Float64Array.from(t27)
  for (let k = 1; k <= 6; k++) {
    const evk = symJacobiEig(N27, tPow, false).values
    if (evk[0]! <= 0) powPosOk = false
    maxPowEigErr = Math.max(
      maxPowEigErr,
      Math.abs(evk[0]! - Math.pow(t27Min, k)),
      Math.abs(evk[N27 - 1]! - Math.pow(t27Max, k)),
    )
    if (k < 6) tPow = realMatMul(N27, tPow, t27)
  }

  // 3. Reconstruct Hermitian H_eff = -ln(T_27) / betaStep and verify exact Cayley-Pade Wick unitarity
  //    U_Cayley(t) = (I - i t H_eff)(I + i t H_eff)^-1 for t in {0.1, 0.5, 1.0, 2.5}
  const hEff = new Float64Array(N27 * N27)
  for (let k = 0; k < N27; k++) {
    const ek = -Math.log(eigT27.values[k]!) / betaStep
    const base = k * N27
    for (let i = 0; i < N27; i++) {
      const vi = eigT27.vecs[base + i]!
      for (let j = 0; j < N27; j++) hEff[i * N27 + j] = hEff[i * N27 + j]! + ek * vi * eigT27.vecs[base + j]!
    }
  }
  const buildCayley = (tVal: number): CMat => {
    const apRe = new Float64Array(N27 * N27)
    const apIm = new Float64Array(N27 * N27)
    const amRe = new Float64Array(N27 * N27)
    const amIm = new Float64Array(N27 * N27)
    for (let i = 0; i < N27; i++) {
      apRe[i * N27 + i] = 1
      amRe[i * N27 + i] = 1
      for (let j = 0; j < N27; j++) {
        const th = tVal * hEff[i * N27 + j]!
        apIm[i * N27 + j] = th
        amIm[i * N27 + j] = -th
      }
    }
    const invAp = complexMatInv(N27, apRe, apIm)
    return cMatMul({ n: N27, re: amRe, im: amIm }, { n: N27, re: invAp.re, im: invAp.im })
  }
  let maxCayleyUniErr = 0
  for (const tVal of [0.1, 0.5, 1.0, 2.5]) {
    const U = buildCayley(tVal)
    const Ud = cMatDag(U)
    maxCayleyUniErr = Math.max(
      maxCayleyUniErr,
      cMatDiffEyeFrob(cMatMul(Ud, U)),
      cMatDiffEyeFrob(cMatMul(U, Ud)),
    )
  }

  // Verify 2nd-order Pade convergence: U_Cayley(T / (2 N))^N -> exp(-i T H_eff) as N doubles
  // Note (1 - i dt/2 H)/(1 + i dt/2 H) = exp(-i dt H) + O(dt^3) per step -> O(dt^2) global!
  const tTot = 0.4
  const exactExpRe = new Float64Array(N27 * N27)
  const exactExpIm = new Float64Array(N27 * N27)
  for (let k = 0; k < N27; k++) {
    const ek = -Math.log(eigT27.values[k]!) / betaStep
    const cs = Math.cos(tTot * ek)
    const sn = -Math.sin(tTot * ek)
    const base = k * N27
    for (let i = 0; i < N27; i++) {
      const vi = eigT27.vecs[base + i]!
      for (let j = 0; j < N27; j++) {
        const w = vi * eigT27.vecs[base + j]!
        exactExpRe[i * N27 + j] = exactExpRe[i * N27 + j]! + cs * w
        exactExpIm[i * N27 + j] = exactExpIm[i * N27 + j]! + sn * w
      }
    }
  }
  const cayleyTrotterErr = (steps: number): number => {
    const stepU = buildCayley(0.5 * (tTot / steps))
    let acc: CMat = { n: N27, re: new Float64Array(N27 * N27), im: new Float64Array(N27 * N27) }
    for (let i = 0; i < N27; i++) acc.re[i * N27 + i] = 1
    for (let s = 0; s < steps; s++) acc = cMatMul(acc, stepU)
    let err2 = 0
    for (let i = 0; i < N27 * N27; i++) {
      const dr = acc.re[i]! - exactExpRe[i]!
      const di = acc.im[i]! - exactExpIm[i]!
      err2 += dr * dr + di * di
    }
    return Math.sqrt(err2)
  }
  const padeErr16 = cayleyTrotterErr(16)
  const padeErr32 = cayleyTrotterErr(32)
  const padeConvRatio = padeErr16 / padeErr32 // expected ~ 4.0 for O(dt^2)

  // 4. Zero-straddling-triangle half-space check on D_4 box [-2, 2]^4
  let d4TrisChecked = 0
  let straddlingTris = 0
  for (let x0 = -2; x0 <= 2; x0++) {
    for (let x1 = -1; x1 <= 1; x1++) {
      for (let x2 = -1; x2 <= 1; x2++) {
        for (let x3 = -1; x3 <= 1; x3++) {
          if (((x0 + x1 + x2 + x3) & 1) !== 0) continue
          for (let i = 0; i < 24; i++) {
            const r1 = D4_ROOTS[i]!
            for (let j = i + 1; j < 24; j++) {
              const r2 = D4_ROOTS[j]!
              if (dot4(r1, r2) !== 1) continue
              d4TrisChecked++
              const y0 = x0 + r1[0]
              const z0 = x0 + r2[0]
              const hasNeg = x0 < 0 || y0 < 0 || z0 < 0
              const hasPos = x0 > 0 || y0 > 0 || z0 > 0
              if (hasNeg && hasPos) straddlingTris++
            }
          }
        }
      }
    }
  }

  // 5. Negative control: indefinite non-Gram transfer matrix breaks OS-RP (negative eigenvalue ghost)
  const tBad = Float64Array.from([1, 2, 0, 2, 1, 0, 0, 0, 1])
  const eigBad = symJacobiEig(3, tBad, false).values
  const badMinEig = eigBad[0]! // -1 < 0

  console.log(
    `  Canonical 3x3 T_3 = B_3^T B_3: eigs=[${Array.from(eig3).map(x => x.toFixed(6)).join(', ')}], err=${t3SpecErr.toExponential(1)}`,
  )
  console.log(
    `  27x27 rishon T_27 = B_27^T B_27: lambda_min=${t27Min.toExponential(3)} > 0, lambda_max=${t27Max.toFixed(6)}, lambda_2=${t27Second.toFixed(6)}, gap=${massGap27.toFixed(6)}, T^1..6 pos=${powPosOk} (maxEigErr=${maxPowEigErr.toExponential(1)})`,
  )
  console.log(
    `  Cayley-Pade Wick continuation: max ||U^dag U - I||=${maxCayleyUniErr.toExponential(1)}, O(dt^2) convergence err(16)=${padeErr16.toExponential(2)} / err(32)=${padeErr32.toExponential(2)} (ratio=${padeConvRatio.toFixed(2)})`,
  )
  console.log(
    `  D_4 zero-straddling-triangle half-space check: ${straddlingTris}/${d4TrisChecked} straddling; ghost control lambda_min=${badMinEig.toFixed(3)}`,
  )

  const ok =
    t3SpecErr < 1e-13 &&
    t27Min > 0 && t27Max > t27Second && massGap27 > 0.01 &&
    powPosOk && maxPowEigErr < 1e-12 &&
    maxCayleyUniErr < 1e-13 && padeConvRatio > 3.5 && padeConvRatio < 4.5 &&
    d4TrisChecked > 5000 && straddlingTris === 0 &&
    badMinEig < -0.9

  recordGate(
    'WP1-C',
    'Tier A',
    'Finite-block OS reflection positivity (T = B^T B >= 0), T^1..6 semigroup & Cayley-Pade Wick bridge',
    ok,
    `3x3 eigs={1,1,16}; 27x27 T^1..6>0 (gap=${massGap27.toFixed(4)}); Cayley uniErr=${maxCayleyUniErr.toExponential(1)} (O(dt^2) ratio=${padeConvRatio.toFixed(2)}); 0/${d4TrisChecked} straddling tris; ghost control=-1`,
    t0,
  )
}

// =================================================================================================
// GATE U3-A (Tier A/B/C): GATE U3 WICK/LORENTZ BRIDGE, BOARD-0036 STAIRCASE & HORAVA KHRONON AUDIT
// =================================================================================================

function runU3A(): void {
  const t0 = performance.now()
  console.log('\n=================================================================================')
  console.log('GATE U3-A (Tier A/B/C): W(F_4) vs QCA, BOARD-0036 STAIRCASE & HORAVA KHRONON AUDIT')
  console.log('=================================================================================')

  type Jet5 = readonly [number, number, number, number, number]
  const jAdd = (a: Jet5, b: Jet5): Jet5 => [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3], a[4] + b[4]]
  const jMul = (a: Jet5, b: Jet5): Jet5 => [
    a[0] * b[0],
    a[0] * b[1] + a[1] * b[0],
    a[0] * b[2] + a[1] * b[1] + a[2] * b[0],
    a[0] * b[3] + a[1] * b[2] + a[2] * b[1] + a[3] * b[0],
    a[0] * b[4] + a[1] * b[3] + a[2] * b[2] + a[3] * b[1] + a[4] * b[0],
  ]
  const jInv = (a: Jet5): Jet5 => {
    const r0 = 1 / a[0]
    const r1 = -r0 * (a[1] * r0)
    const r2 = -r0 * (a[1] * r1 + a[2] * r0)
    const r3 = -r0 * (a[1] * r2 + a[2] * r1 + a[3] * r0)
    const r4 = -r0 * (a[1] * r3 + a[2] * r2 + a[3] * r1 + a[4] * r0)
    return [r0, r1, r2, r3, r4]
  }
  const cosJet = (phi: number, d: number): Jet5 => {
    const c = Math.cos(phi); const s = Math.sin(phi); const d2 = d * d
    return [c, -s * d, -0.5 * c * d2, (s * d2 * d) / 6, (c * d2 * d2) / 24]
  }
  const sinJet = (phi: number, d: number): Jet5 => {
    const c = Math.cos(phi); const s = Math.sin(phi); const d2 = d * d
    return [s, c * d, -0.5 * s * d2, (-c * d2 * d) / 6, (s * d2 * d2) / 24]
  }
  const relSpread = (arr: readonly number[]): number => {
    const mx = Math.max(...arr); const mn = Math.min(...arr)
    const avg = arr.reduce((a, b) => a + b, 0) / arr.length
    return (mx - mn) / Math.abs(avg)
  }

  // 1. Live 1-loop 4D Euclidean D_4^* self-energy (N = 8 -> 4,096 momenta, exact W(F_4) symmetry)
  const N_GRID = 8
  const N_PTS = N_GRID ** 4
  const d4Grid = new Float64Array(N_PTS * 4)
  {
    const step = (2 * PI) / N_GRID
    let idx = 0
    for (let m0 = 0; m0 < N_GRID; m0++) {
      for (let m1 = 0; m1 < N_GRID; m1++) {
        for (let m2 = 0; m2 < N_GRID; m2++) {
          for (let m3 = 0; m3 < N_GRID; m3++) {
            const h = 0.5 * m3
            d4Grid[idx++] = step * (m0 + h)
            d4Grid[idx++] = step * (m1 + h)
            d4Grid[idx++] = step * (m2 + h)
            d4Grid[idx++] = step * h
          }
        }
      }
    }
  }
  const evalD4Loops = (u: Vec4): { readonly bbC2: number; readonly bbC4: number; readonly bfC2: number; readonly bfC4: number } => {
    const m1Sq = 1.0; const m2Sq = 2.25; const mBSq = 0.64; const mF = 1.1
    let bb2 = 0; let bb4 = 0; let bf2 = 0; let bf4 = 0
    for (let p = 0; p < N_PTS; p++) {
      const q0 = d4Grid[4 * p]!; const q1 = d4Grid[4 * p + 1]!
      const q2 = d4Grid[4 * p + 2]!; const q3 = d4Grid[4 * p + 3]!
      const cq0 = Math.cos(q0); const cq1 = Math.cos(q1); const cq2 = Math.cos(q2); const cq3 = Math.cos(q3)
      const lapQ = 4 - (2 / 3) * (cq0 * cq1 + cq0 * cq2 + cq0 * cq3 + cq1 * cq2 + cq1 * cq3 + cq2 * cq3)
      const g2 = 1 / (lapQ + m2Sq)
      const gB = 1 / (lapQ + mBSq)
      const c0 = cosJet(q0, u[0]); const c1 = cosJet(q1, u[1]); const c2 = cosJet(q2, u[2]); const c3 = cosJet(q3, u[3])
      const s0 = sinJet(q0, u[0]); const s1 = sinJet(q1, u[1]); const s2 = sinJet(q2, u[2]); const s3 = sinJet(q3, u[3])
      const pairSum = jAdd(
        jAdd(jAdd(jMul(c0, c1), jMul(c0, c2)), jAdd(jMul(c0, c3), jMul(c1, c2))),
        jAdd(jMul(c1, c3), jMul(c2, c3)),
      )
      const g1 = jInv([
        4 + m1Sq - (2 / 3) * pairSum[0],
        -(2 / 3) * pairSum[1], -(2 / 3) * pairSum[2], -(2 / 3) * pairSum[3], -(2 / 3) * pairSum[4],
      ])
      bb2 += g1[2] * g2; bb4 += g1[4] * g2

      const f0 = jMul(s0, jAdd(jAdd(c1, c2), c3))
      const f1 = jMul(s1, jAdd(jAdd(c0, c2), c3))
      const f2 = jMul(s2, jAdd(jAdd(c0, c1), c3))
      const f3 = jMul(s3, jAdd(jAdd(c0, c1), c2))
      const fSq = jAdd(jAdd(jMul(f0, f0), jMul(f1, f1)), jAdd(jMul(f2, f2), jMul(f3, f3)))
      const Mj: Jet5 = [
        mF + 2 - (1 / 3) * pairSum[0],
        -(1 / 3) * pairSum[1], -(1 / 3) * pairSum[2], -(1 / 3) * pairSum[3], -(1 / 3) * pairSum[4],
      ]
      const MSq = jMul(Mj, Mj)
      const gF = jMul(Mj, jInv([
        (1 / 9) * fSq[0] + MSq[0], (1 / 9) * fSq[1] + MSq[1], (1 / 9) * fSq[2] + MSq[2],
        (1 / 9) * fSq[3] + MSq[3], (1 / 9) * fSq[4] + MSq[4],
      ]))
      bf2 += gF[2] * gB; bf4 += gF[4] * gB
    }
    return { bbC2: bb2 / N_PTS, bbC4: bb4 / N_PTS, bfC2: bf2 / N_PTS, bfC4: bf4 / N_PTS }
  }
  const dirs4: readonly Vec4[] = [
    [1, 0, 0, 0],
    [1 / SQRT2, 1 / SQRT2, 0, 0],
    [1 / SQRT3, 1 / SQRT3, 1 / SQRT3, 0],
    [0.5, 0.5, 0.5, 0.5],
  ]
  const d4BB2: number[] = []; const d4BB4: number[] = []
  const d4BF2: number[] = []; const d4BF4: number[] = []
  for (const u of dirs4) {
    const r = evalD4Loops(u)
    d4BB2.push(r.bbC2); d4BB4.push(r.bbC4); d4BF2.push(r.bfC2); d4BF4.push(r.bfC4)
  }
  const d4BBKappa = relSpread(d4BB2); const d4BBDim6 = relSpread(d4BB4)
  const d4BFKappa = relSpread(d4BF2); const d4BFDim6 = relSpread(d4BF4)

  // 2. Fixed-foliation 3+1D discrete-beat QCA (N_t = 32 x N_s = 12, c_iso = 1/12)
  const N_QCA_T = 32; const N_QCA_S = 12; const N_QCA_PTS = N_QCA_T * N_QCA_S ** 3
  const cIso = 1 / 12
  const invSqrtCIso = Math.sqrt(12)
  const evalQcaBeat = (u: Vec4): number => {
    const stepT = (2 * PI) / N_QCA_T; const stepS = (2 * PI) / N_QCA_S
    const m1Sq = 0.25; const m2Sq = 0.81
    const cwTab = Array.from({ length: N_QCA_T }, (_, m) => cosJet(m * stepT, u[0]))
    const c1Tab = Array.from({ length: N_QCA_S }, (_, m) => cosJet(m * stepS, u[1]))
    const c2Tab = Array.from({ length: N_QCA_S }, (_, m) => cosJet(m * stepS, u[2]))
    const c3Tab = Array.from({ length: N_QCA_S }, (_, m) => cosJet(m * stepS, u[3]))
    const cosT = Float64Array.from({ length: N_QCA_T }, (_, m) => Math.cos(m * stepT))
    const cosS = Float64Array.from({ length: N_QCA_S }, (_, m) => Math.cos(m * stepS))
    let s2 = 0
    for (let m0 = 0; m0 < N_QCA_T; m0++) {
      const cw = cwTab[m0]!; const t2 = 2 * (1 - cosT[m0]!)
      for (let m1 = 0; m1 < N_QCA_S; m1++) {
        const c1 = c1Tab[m1]!; const cq1 = cosS[m1]!
        for (let m2 = 0; m2 < N_QCA_S; m2++) {
          const c12 = jAdd(c1, c2Tab[m2]!); const cq12 = cq1 + cosS[m2]!
          for (let m3 = 0; m3 < N_QCA_S; m3++) {
            const c3 = c3Tab[m3]!
            const g2 = 1 / (t2 + 2 * cIso * (3 - cq12 - cosS[m3]!) + m2Sq)
            const a0 = 2 * (1 - cw[0]) + 2 * cIso * (3 - (c12[0] + c3[0])) + m1Sq
            const a1 = -2 * cw[1] - 2 * cIso * (c12[1] + c3[1])
            const a2 = -2 * cw[2] - 2 * cIso * (c12[2] + c3[2])
            const r0 = 1 / a0
            const r1 = -r0 * (a1 * r0)
            const r2 = -r0 * (a1 * r1 + a2 * r0)
            s2 += r2 * g2
          }
        }
      }
    }
    return s2 / N_QCA_PTS
  }
  const qcaTimeC2 = evalQcaBeat([1, 0, 0, 0])
  const qcaSpaceC2 = evalQcaBeat([0, invSqrtCIso, 0, 0])
  const qcaKappaCP = Math.abs(qcaSpaceC2 - qcaTimeC2) / Math.abs(qcaTimeC2)

  // 3. Live board-0036 tilted staircase re-slicing test on 4D D_4 along 3 Cauchy normals:
  //    n_0 = (1,0,0,0), n_1 = (1,1,0,0)/sqrt(2), n_2 = (1,1,1,1)/2
  //    For each fixed normal n, check:
  //      (a) Stabilizer H_n = Stab_{W(F_4)}(+-n) preserves T_n = 4 n n^T - I_4 (err = 0),
  //          while full W(F_4) group average of T_n vanishes identically (< 1e-14).
  //      (b) Live 1-loop discrete-beat staircase self-energy splitting |kappa_CP(n)| between
  //          external momentum u || n and u perp n (with tree-level speed matched c_tree = 1).
  const rotVec4 = (M: Mat4, v: Vec4): Vec4 => [
    M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2] + M[0][3] * v[3],
    M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2] + M[1][3] * v[3],
    M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2] + M[2][3] * v[3],
    M[3][0] * v[0] + M[3][1] * v[1] + M[3][2] * v[2] + M[3][3] * v[3],
  ]
  const conjMat4 = (R: Mat4, T: Float64Array): Float64Array => {
    const out = new Float64Array(16)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        let s = 0
        for (let a = 0; a < 4; a++) {
          for (let b = 0; b < 4; b++) s += R[i]![a]! * T[a * 4 + b]! * R[j]![b]!
        }
        out[i * 4 + j] = s
      }
    }
    return out
  }

  type StaircaseCase = {
    readonly label: string
    readonly n: Vec4
    readonly f1: Vec4
    readonly f2: Vec4
    readonly f3: Vec4
    readonly periodScale: readonly [number, number, number, number]
    readonly stepScale: number
    readonly fccSpatialBZ: boolean
  }
  // Exact orthonormal frame {n, f1, f2, f3} and exact minimal periodic S^1 x BZ_3D Brillouin zone:
  //   - For (1,0,0,0) and (1,1,1,1): spatial projection is simple-cubic + face-diagonal -> minimal BZ is [0, 2*pi)^3.
  //   - For (1,1,0,0): spatial projection is 3D BCC -> minimal reciprocal BZ is the O_h-invariant FCC lattice
  //     spanned by b1 = (pi, pi, 0), b2 = (pi, 0, pi), b3 = (0, pi, pi) in (theta1, theta2, theta3) space!
  const staircases: readonly StaircaseCase[] = [
    {
      label: '(1,0,0,0)',
      n: [1, 0, 0, 0],
      f1: [0, 1, 0, 0],
      f2: [0, 0, 1, 0],
      f3: [0, 0, 0, 1],
      periodScale: [1, 1, 1, 1],
      stepScale: 1.0,
      fccSpatialBZ: false,
    },
    {
      label: '(1,1,0,0)',
      n: [1 / SQRT2, 1 / SQRT2, 0, 0],
      f1: [1 / SQRT2, -1 / SQRT2, 0, 0],
      f2: [0, 0, 1 / SQRT2, 1 / SQRT2],
      f3: [0, 0, 1 / SQRT2, -1 / SQRT2],
      periodScale: [1 / SQRT2, SQRT2, SQRT2, SQRT2],
      stepScale: SQRT2,
      fccSpatialBZ: true,
    },
    {
      label: '(1,1,1,1)',
      n: [0.5, 0.5, 0.5, 0.5],
      f1: [0.5, 0.5, -0.5, -0.5],
      f2: [0.5, -0.5, 0.5, -0.5],
      f3: [0.5, -0.5, -0.5, 0.5],
      periodScale: [0.5, 1, 1, 1],
      stepScale: 2.0,
      fccSpatialBZ: false,
    },
  ]

  // Build exact tree-matched 4D D_4 staircase dispersion for normal n:
  //   Along n: discrete clock beat (2 / stepScale^2) * (1 - cos(stepScale * q . n)) = (q . n)^2 + O(q^4)
  //   Orthogonal to n: projected D_4 spatial roots r_perp = r - (r . n) n, normalized by cPerpNorm = 1/3
  //   so (1/3) * sum_{12 lines} (1 - cos(q . r_perp)) = |q_perp|^2 + O(q^4) for EVERY unit normal n,
  //   integrated over each staircase's TRUE minimal periodic S^1 x BZ_3D Brillouin zone
  //   (N_STAIR = 16 -> 65,536 pts, using the same masses m1^2 = 1.0, m2^2 = 2.25 as D_4^* above!).
  const N_STAIR = 16
  const N_STAIR_PTS = N_STAIR ** 4
  const staircaseResults: {
    readonly label: string
    readonly stabOrder: number
    readonly stabInvErr: number
    readonly wf4AvgErr: number
    readonly periodErr: number
    readonly treeMatchErr: number
    readonly maxPerpDiff: number
    readonly kappaCP: number
  }[] = []

  for (const sc of staircases) {
    const n = sc.n
    const frame: readonly Vec4[] = [sc.n, sc.f1, sc.f2, sc.f3]
    for (let a = 0; a < 4; a++) {
      for (let b = 0; b < 4; b++) {
        assert(Math.abs(dot4(frame[a]!, frame[b]!) - (a === b ? 1 : 0)) < 1e-14, `Frame ${sc.label} not orthonormal`)
      }
    }
    // Build T_n = 4 n n^T - I_4
    const Tn = new Float64Array(16)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) Tn[i * 4 + j] = 4 * n[i]! * n[j]! - (i === j ? 1 : 0)
    }
    let stabOrder = 0
    let stabInvErr = 0
    const wf4Avg = new Float64Array(16)
    for (const g of WF4_ALL) {
      const gn = rotVec4(g.mat4, n)
      const isPos = Math.hypot(gn[0] - n[0], gn[1] - n[1], gn[2] - n[2], gn[3] - n[3]) < 1e-9
      const isNeg = Math.hypot(gn[0] + n[0], gn[1] + n[1], gn[2] + n[2], gn[3] + n[3]) < 1e-9
      const rT = conjMat4(g.mat4, Tn)
      for (let idx = 0; idx < 16; idx++) wf4Avg[idx] = wf4Avg[idx]! + rT[idx]! / 1152
      if (isPos || isNeg) {
        stabOrder++
        for (let idx = 0; idx < 16; idx++) stabInvErr = Math.max(stabInvErr, Math.abs(rT[idx]! - Tn[idx]!))
      }
    }
    let wf4AvgErr = 0
    for (let idx = 0; idx < 16; idx++) wf4AvgErr = Math.max(wf4AvgErr, Math.abs(wf4Avg[idx]!))

    // Project all 12 positive D_4 roots orthogonal to n (r_perp = r - (r.n) n)
    const posRootsPerp: Vec4[] = D4_LINES.map(([a]) => {
      const r = D4_ROOTS[a]!
      const rn = dot4(r, n)
      return [r[0] - rn * n[0], r[1] - rn * n[1], r[2] - rn * n[2], r[3] - rn * n[3]]
    })
    const timeCoeff = 2 / (sc.stepScale * sc.stepScale) // (2 / s^2) * (1 - cos(s q.n)) = (q.n)^2 + O(q^4)
    const cPerpNorm = 1 / 3
    const qFromTheta = (t0v: number, t1v: number, t2v: number, t3v: number): Vec4 => {
      const k0 = sc.periodScale[0] * t0v
      const k1 = sc.periodScale[1] * t1v
      const k2 = sc.periodScale[2] * t2v
      const k3 = sc.periodScale[3] * t3v
      return [
        k0 * sc.n[0] + k1 * sc.f1[0] + k2 * sc.f2[0] + k3 * sc.f3[0],
        k0 * sc.n[1] + k1 * sc.f1[1] + k2 * sc.f2[1] + k3 * sc.f3[1],
        k0 * sc.n[2] + k1 * sc.f1[2] + k2 * sc.f2[2] + k3 * sc.f3[2],
        k0 * sc.n[3] + k1 * sc.f1[3] + k2 * sc.f2[3] + k3 * sc.f3[3],
      ]
    }
    const evalStairDisp = (q: Vec4): number => {
      const qn = dot4(q, n)
      const timePart = timeCoeff * (1 - Math.cos(sc.stepScale * qn))
      let sp = 0
      for (let l = 0; l < 12; l++) sp += 1 - Math.cos(dot4(q, posRootsPerp[l]!))
      return timePart + cPerpNorm * sp
    }
    // Verify exact periodicity along every minimal BZ basis vector (S^1 x [0,2*pi)^3 or S^1 x BZ_FCC)
    const bzShifts: readonly (readonly [number, number, number, number])[] = sc.fccSpatialBZ
      ? [
          [2 * PI, 0, 0, 0],
          [0, PI, PI, 0],
          [0, PI, 0, PI],
          [0, 0, PI, PI],
        ]
      : [
          [2 * PI, 0, 0, 0],
          [0, 2 * PI, 0, 0],
          [0, 0, 2 * PI, 0],
          [0, 0, 0, 2 * PI],
        ]
    const probeTheta: readonly [number, number, number, number] = [0.37, 1.13, 2.09, 0.81]
    const baseDisp = evalStairDisp(qFromTheta(probeTheta[0], probeTheta[1], probeTheta[2], probeTheta[3]))
    let periodErr = 0
    for (const sh of bzShifts) {
      const dSh = evalStairDisp(
        qFromTheta(probeTheta[0] + sh[0], probeTheta[1] + sh[1], probeTheta[2] + sh[2], probeTheta[3] + sh[3]),
      )
      periodErr = Math.max(periodErr, Math.abs(dSh - baseDisp))
    }
    assert(periodErr < 1e-13, `Staircase ${sc.label} dispersion failed minimal BZ periodicity: ${periodErr}`)

    const epsProbe = 1e-4
    const fDiag: Vec4 = [
      (sc.f1[0] + sc.f2[0]) / SQRT2,
      (sc.f1[1] + sc.f2[1]) / SQRT2,
      (sc.f1[2] + sc.f2[2]) / SQRT2,
      (sc.f1[3] + sc.f2[3]) / SQRT2,
    ]
    const probes: readonly Vec4[] = [sc.n, sc.f1, sc.f2, sc.f3, fDiag]
    let treeMatchErr = 0
    for (const u of probes) {
      const treeU = evalStairDisp([epsProbe * u[0], epsProbe * u[1], epsProbe * u[2], epsProbe * u[3]]) / (epsProbe * epsProbe)
      treeMatchErr = Math.max(treeMatchErr, Math.abs(treeU - 1))
    }

    // Precompute exact integer angle coefficients c_{l,1..3} such that q(theta).r_perp[l] = c1*t1 + c2*t2 + c3*t3
    // and probe projections u.r_perp[l] for all 5 probes [n, f1, f2, f3, (f1+f2)/sqrt(2)] in a single pass!
    const rootAng1 = new Float64Array(12)
    const rootAng2 = new Float64Array(12)
    const rootAng3 = new Float64Array(12)
    for (let l = 0; l < 12; l++) {
      const rp = posRootsPerp[l]!
      rootAng1[l] = sc.periodScale[1] * dot4(sc.f1, rp)
      rootAng2[l] = sc.periodScale[2] * dot4(sc.f2, rp)
      rootAng3[l] = sc.periodScale[3] * dot4(sc.f3, rp)
    }
    const probeUN = Float64Array.from(probes, u => sc.stepScale * dot4(u, n))
    const probeUR = probes.map(u => Float64Array.from(posRootsPerp, rp => dot4(u, rp)))

    // Match the exact B+B loop masses m1^2 = 1.0, m2^2 = 2.25 from the 4D D_4^* check above
    const m1Sq = 1.0; const m2Sq = 2.25
    const step = (2 * PI) / N_STAIR
    const cosT0 = Float64Array.from({ length: N_STAIR }, (_, m) => Math.cos(m * step))
    const sinT0 = Float64Array.from({ length: N_STAIR }, (_, m) => Math.sin(m * step))
    const acc = new Float64Array(5)
    const spCos = new Float64Array(12)
    const spSin = new Float64Array(12)

    for (let m1 = 0; m1 < N_STAIR; m1++) {
      for (let m2 = 0; m2 < N_STAIR; m2++) {
        for (let m3 = 0; m3 < N_STAIR; m3++) {
          const t1 = sc.fccSpatialBZ ? (PI * (m1 + m2)) / N_STAIR : m1 * step
          const t2 = sc.fccSpatialBZ ? (PI * (m1 + m3)) / N_STAIR : m2 * step
          const t3 = sc.fccSpatialBZ ? (PI * (m2 + m3)) / N_STAIR : m3 * step
          let spDisp = 0
          for (let l = 0; l < 12; l++) {
            const ang = rootAng1[l]! * t1 + rootAng2[l]! * t2 + rootAng3[l]! * t3
            const cs = Math.cos(ang)
            spCos[l] = cs
            spSin[l] = Math.sin(ang)
            spDisp += cPerpNorm * (1 - cs)
          }
          // Spatial a1, a2 for the 4 spatial probes (index 1..4) do not depend on t0!
          const spA1 = new Float64Array(5)
          const spA2 = new Float64Array(5)
          for (let pi = 1; pi < 5; pi++) {
            const urArr = probeUR[pi]!
            let a1s = 0; let a2s = 0
            for (let l = 0; l < 12; l++) {
              const ur = urArr[l]!
              if (ur === 0) continue
              a1s += cPerpNorm * spSin[l]! * ur
              a2s += cPerpNorm * 0.5 * spCos[l]! * ur * ur
            }
            spA1[pi] = a1s
            spA2[pi] = a2s
          }
          for (let m0 = 0; m0 < N_STAIR; m0++) {
            const c0 = cosT0[m0]!
            const s0 = sinT0[m0]!
            const dispQ = timeCoeff * (1 - c0) + spDisp
            const g2 = 1 / (dispQ + m2Sq)
            const a0 = m1Sq + dispQ
            const r0 = 1 / a0
            const r0Sq = r0 * r0
            const r0Cu = r0Sq * r0
            // Probe 0: u = n (purely along clock axis)
            const un0 = probeUN[0]!
            const a1_0 = timeCoeff * s0 * un0
            const a2_0 = timeCoeff * 0.5 * c0 * un0 * un0
            acc[0] = acc[0]! + (a1_0 * a1_0 * r0Cu - a2_0 * r0Sq) * g2
            // Probes 1..4: u perp n (purely spatial)
            for (let pi = 1; pi < 5; pi++) {
              const a1s = spA1[pi]!
              const a2s = spA2[pi]!
              acc[pi] = acc[pi]! + (a1s * a1s * r0Cu - a2s * r0Sq) * g2
            }
          }
        }
      }
    }
    const c2Par = acc[0]! / N_STAIR_PTS
    const c2F1 = acc[1]! / N_STAIR_PTS
    const c2F2 = acc[2]! / N_STAIR_PTS
    const c2F3 = acc[3]! / N_STAIR_PTS
    const c2Diag = acc[4]! / N_STAIR_PTS
    const maxPerpDiff = Math.max(
      Math.abs(c2F2 - c2F1),
      Math.abs(c2F3 - c2F1),
      Math.abs(c2Diag - c2F1),
    ) / Math.abs(c2F1)
    assert(maxPerpDiff < 1e-11, `Staircase ${sc.label} failed 3D spatial isotropy: maxPerpDiff=${maxPerpDiff}`)
    const kappaCP = Math.abs(c2F1 - c2Par) / Math.abs(c2Par)
    staircaseResults.push({ label: sc.label, stabOrder, stabInvErr, wf4AvgErr, periodErr, treeMatchErr, maxPerpDiff, kappaCP })
  }

  // 4. Live 4D Horava-Lifshitz / Einstein-aether khronon (alpha_1, alpha_2, c_S^2) PPN audit
  //    Exact Foster-Jacobson (2006) / Blas-Pujolas-Sibiryakov (2011) khronometric limit (c_1 -> inf):
  //      c_T^2 = 1 / (1 - beta)
  //      alpha_1 = -4 (alpha - 2 beta) / (1 - beta)
  //      alpha_2 = (alpha_1 / 2) + ((alpha - 2 beta) * (alpha + beta + 3 (lambda - 1))) / ((beta + (lambda - 1)) * (2 - alpha))
  //      c_S^2   = ((beta + (lambda - 1)) * (2 - alpha)) / (alpha * (1 - beta) * (2 + beta + 3 (lambda - 1)))
  const horavaPPN = (alpha: number, beta: number, lamMinus1: number) => {
    const cT = 1 / Math.sqrt(1 - beta)
    const alpha1 = (-4 * (alpha - 2 * beta)) / (1 - beta)
    const alpha2 =
      0.5 * alpha1 +
      ((alpha - 2 * beta) * (alpha + beta + 3 * lamMinus1)) / ((beta + lamMinus1) * (2 - alpha))
    const cS2 = ((beta + lamMinus1) * (2 - alpha)) / (alpha * (1 - beta) * (2 + beta + 3 * lamMinus1))
    return { cT, alpha1, alpha2, cS2 }
  }
  // Exact algebraic control: alpha = 2 * beta sets alpha_1 = alpha_2 = 0 identically; GR (0,0,0) has c_T = 1
  const ctrlBPS = horavaPPN(2e-6, 1e-6, 0.05)
  assert(Math.abs(ctrlBPS.alpha1) < 1e-15 && Math.abs(ctrlBPS.alpha2) < 1e-15, 'BPS alpha=2*beta control failed')
  // Scenario A: Natural UV QCA breaking |kappa_CP| ~ 0.7174 even if beta is hand-tuned to 0 for GW170817
  const hlUV = horavaPPN(qcaKappaCP, 0, 0.5 * qcaKappaCP)
  // Scenario B: After maximum 1-loop Chadha-Nielsen QCD RG suppression (~7.15x from M_Pl -> M_Z)
  const M_PL = 1.22089e19; const M_Z = 91.1876
  const a3InvZ = 1 / 0.118
  const a3InvPl = a3InvZ + (7 / (2 * PI)) * Math.log(M_PL / M_Z)
  const cnRgFactor = Math.exp((68 / 63) * Math.log(a3InvPl / a3InvZ)) // ~7.15x
  const kappaIR = qcaKappaCP / cnRgFactor
  const hlIR = horavaPPN(kappaIR, 0, 0.5 * kappaIR)
  // Scenario C: Untuned beta ~ kappaIR vs GW170817 |c_T - 1| < 3e-15
  const hlUntunedBeta = horavaPPN(kappaIR, kappaIR, 0.5 * kappaIR)
  assert(
    ctrlBPS.cS2 > 0 && hlUV.cS2 > 0 && hlIR.cS2 > 0 && hlUntunedBeta.cS2 > 0,
    `Horava khronon gradient instability: c_S^2 = (${ctrlBPS.cS2}, ${hlUV.cS2}, ${hlIR.cS2}, ${hlUntunedBeta.cS2})`,
  )
  const BOUND_CT = 3e-15
  const BOUND_A1 = 1e-4
  const BOUND_A2 = 1e-7
  const excessA1_UV = Math.abs(hlUV.alpha1) / BOUND_A1
  const excessA2_UV = Math.abs(hlUV.alpha2) / BOUND_A2
  const excessA1_IR = Math.abs(hlIR.alpha1) / BOUND_A1
  const excessA2_IR = Math.abs(hlIR.alpha2) / BOUND_A2
  const excessGW_IR = Math.abs(hlUntunedBeta.cT - 1) / BOUND_CT

  console.log(
    `  4D Euclidean D_4^* (W(F_4)): B+B (|k_CP|=${d4BBKappa.toExponential(1)}, dim-6=${d4BBDim6.toExponential(1)}), B+WilsonF (|k_CP|=${d4BFKappa.toExponential(1)}, dim-6=${d4BFDim6.toExponential(1)})`,
  )
  console.log(
    `  3+1D discrete-beat QCA (32x12, c_iso=1/12): |k_CP|=${qcaKappaCP.toFixed(4)} (CN 1-loop QCD RG=${cnRgFactor.toFixed(2)}x -> |k_CP^IR|=${kappaIR.toFixed(4)})`,
  )
  for (const sr of staircaseResults) {
    console.log(
      `  board-0036 staircase n=${sr.label} (${N_STAIR}^4 true BZ): |Stab(+-n)|=${sr.stabOrder}, T_n invErr=${sr.stabInvErr.toExponential(1)}, W(F_4) avg=${sr.wf4AvgErr.toExponential(1)}, perErr=${sr.periodErr.toExponential(1)}, c_tree err=${sr.treeMatchErr.toExponential(1)}, perpIso=${sr.maxPerpDiff.toExponential(1)}, 1-loop |k_CP|=${sr.kappaCP.toFixed(4)}`,
    )
  }
  console.log(
    `  Horava-Lifshitz khronon PPN (Tier B/C): UV (beta=0) |a1|=${Math.abs(hlUV.alpha1).toFixed(3)} (${excessA1_UV.toExponential(1)}x bound), |a2|=${Math.abs(hlUV.alpha2).toFixed(3)} (${excessA2_UV.toExponential(1)}x bound), c_S^2=${hlUV.cS2.toFixed(4)}; IR-RG (beta=0) |a1|=${Math.abs(hlIR.alpha1).toFixed(3)} (${excessA1_IR.toExponential(1)}x), |a2|=${Math.abs(hlIR.alpha2).toFixed(4)} (${excessA2_IR.toExponential(1)}x), c_S^2=${hlIR.cS2.toFixed(4)}; untuned beta GW170817 excess=${excessGW_IR.toExponential(1)}x (c_S^2=${hlUntunedBeta.cS2.toFixed(4)})`,
  )

  const allStaircasesFailLorentz = staircaseResults.every(
    sr => sr.stabInvErr < 1e-13 && sr.wf4AvgErr < 1e-13 && sr.periodErr < 1e-13 &&
      sr.treeMatchErr < 1e-6 && sr.maxPerpDiff < 1e-11 && sr.kappaCP > 0.05,
  )
  const ok =
    d4BBKappa < 1e-12 && d4BBDim6 < 1e-12 && d4BFKappa < 1e-12 && d4BFDim6 < 1e-12 &&
    qcaKappaCP > 0.50 && Math.abs(qcaKappaCP - 0.7174) < 0.01 &&
    allStaircasesFailLorentz &&
    ctrlBPS.cS2 > 0 && hlUV.cS2 > 0 && hlIR.cS2 > 0 && hlUntunedBeta.cS2 > 0 &&
    excessA1_UV > 1e4 && excessA2_UV > 1e6 &&
    excessA1_IR > 1e3 && excessA2_IR > 1e5 &&
    excessGW_IR > 1e13

  recordGate(
    'U3-A',
    'Tier A/B/C',
    'Gate U3 Wick/Lorentz bridge: W(F_4) cancellation vs QCA, board-0036 staircase no-go & Horava PPN audit',
    ok,
    `D_4^* <1e-12 vs QCA |k_CP|=${qcaKappaCP.toFixed(4)}; staircases [${staircaseResults.map(s => `${s.label}:${s.kappaCP.toFixed(4)}`).join(', ')}] (perpIso<1e-11, W(F_4) avg=0); Horava c_S^2>0, UV |a2| ${excessA2_UV.toExponential(1)}x & IR ${excessA2_IR.toExponential(1)}x excluded`,
    t0,
  )
}

// =================================================================================================
// GATE U3-B (Tier A): BARE {3,4,3,4} CUSP DISPERSION & B-41 EXACT 1/32 SCREEN-LEAK AUDIT
// =================================================================================================

function runU3B(): void {
  const t0 = performance.now()
  console.log('\n=================================================================================')
  console.log('GATE U3-B (Tier A): BARE {3,4,3,4} CUSP DISPERSION & B-41 EXACT 1/32 SCREEN LEAK')
  console.log('=================================================================================')

  // 1. Exact {3,4,3,4} 24-cell cusp height split via O^+(4,1; Z[sqrt(2)]) Gram form
  //    Matching Vibe.CoxeterTransport: facet normal n_a = (r_a, 1/sqrt(2)) in Lorentz metric (+,+,+,+,-),
  //    baseCenter c_0 = (0,0,0,0,1), cuspVertex = (0, 1, sqrt(2), sqrt(2), 1) in Coxeter coords, or
  //    equivalently in Minkowski (x0,x1,x2,x3; x4) with metric diag(1,1,1,1,-1):
  //    cusp null ray v_cusp = (1, 1, 1, 1, 2) / sqrt(2) (since 1+1+1+1 - 4 = 0!).
  //    Wait: check inner product with facet center c_a = c_0 + 2 n_a where n_a = (r_a / sqrt(2), 1/sqrt(2))?
  //    Check directly: with n_a = (r_a, 1) (so n_a . n_a = 2 - 1 = 1!), c_0 = (0,0,0,0,1) (c_0.c_0 = -1),
  //    c_0 . n_a = -1, reflection k_a(c_0) = c_0 + 2 n_a = (2 r_a, 3) (height = -c_0 . k_a(c_0) = 3)!
  //    Null ideal vertex of the 24-cell: v_cusp = (1, 1, 1, 1, 2) (1^2+1^2+1^2+1^2 - 2^2 = 0)!
  //    Check -v_cusp . k_a(c_0) = 2*3 - 2*(r_a0 + r_a1 + r_a2 + r_a3) = 6 - 2 * sum(r_a)!
  //    Since r_a is a D_4 root (+-1, +-1, 0, 0):
  //      sum(r_a) = +2 (6 roots: (+1,+1) pairs) -> height = 6 - 4 = 2  (ALONG LAYER!)
  //      sum(r_a) =  0 (12 roots: (+1,-1) pairs) -> height = 6 - 0 = 6 (DIAGONAL DOWN!)
  //      sum(r_a) = -2 (6 roots: (-1,-1) pairs) -> height = 6 + 4 = 10 (OPPOSITE DOWN!)
  //    EXACT MATCH TO Vibe.CoxeterTransport.thm_cusp_dock0_split_and_ratio (-2, -6, -10 with counts 6, 12, 6)!
  const alongSlots: number[] = []
  const diagDownSlots: number[] = []
  const oppDownSlots: number[] = []
  for (let a = 0; a < 24; a++) {
    const r = D4_ROOTS[a]!
    const h = 6 - 2 * (r[0] + r[1] + r[2] + r[3])
    if (h === 2) alongSlots.push(a)
    else if (h === 6) diagDownSlots.push(a)
    else if (h === 10) oppDownSlots.push(a)
    else assert(false, `Unexpected cusp height ${h}`)
  }
  const downSlots = [...diagDownSlots, ...oppDownSlots]
  assert(alongSlots.length === 6 && diagDownSlots.length === 12 && oppDownSlots.length === 6, 'Expected 6+12+6 split')
  // Verify antipodal pairing: every along slot's opposite is in oppDownSlots!
  let antiPairErr = 0
  for (const a of alongSlots) if (!oppDownSlots.includes(OPP_SLOT[a]!)) antiPairErr++

  // 2. Explicit 8x8 real Euclidean Cl(4) gamma matrices ({gamma_mu, gamma_nu} = 2 delta_{mu,nu} I_8)
  //    and exact 192x192 (24 slots x 8 register) projectors 24 Q_S and 48 Q_D (E-SPN-0184 / B-41)
  const kron = (
    na: number, A: readonly number[],
    nb: number, B: readonly number[],
  ): number[] => {
    const n = na * nb
    const out = new Array<number>(n * n).fill(0)
    for (let ia = 0; ia < na; ia++) {
      for (let ja = 0; ja < na; ja++) {
        const a = A[ia * na + ja]!
        if (a === 0) continue
        for (let ib = 0; ib < nb; ib++) {
          for (let jb = 0; jb < nb; jb++) {
            out[(ia * nb + ib) * n + (ja * nb + jb)] = a * B[ib * nb + jb]!
          }
        }
      }
    }
    return out
  }
  const I2 = [1, 0, 0, 1]
  const X2 = [0, 1, 1, 0]
  const Z2 = [1, 0, 0, -1]
  const E2 = [0, -1, 1, 0] // i sigma_y (real antisymmetric, E2^2 = -I2)
  // 4 mutually anticommuting real 8x8 symmetric matrices (all square to +I_8):
  //   g0 = X (x) I (x) I
  //   g1 = Z (x) X (x) I
  //   g2 = Z (x) Z (x) X
  //   g3 = Z (x) Z (x) Z  -- wait: check pairwise anticommutation!
  //   {g0,g1}: {X,Z}=0 -> 0. {g0,g2}: {X,Z}=0 -> 0. {g0,g3}: {X,Z}=0 -> 0.
  //   {g1,g2}: Z^2=I, {X,Z}=0 -> 0. {g1,g3}: Z^2=I, {X,Z}=0 -> 0. {g2,g3}: {X,Z}=0 -> 0!
  //   And ALL FOUR are real symmetric 8x8 matrices with g_mu^2 = +I_8!
  const gammas: readonly (readonly number[])[] = [
    kron(2, X2, 4, kron(2, I2, 2, I2)),
    kron(2, Z2, 4, kron(2, X2, 2, I2)),
    kron(2, Z2, 4, kron(2, Z2, 2, X2)),
    kron(2, Z2, 4, kron(2, Z2, 2, Z2)),
  ]
  void E2
  let cliffordErr = 0
  for (let m = 0; m < 4; m++) {
    for (let n = 0; n < 4; n++) {
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
          let anti = 0
          for (let k = 0; k < 8; k++) {
            anti += gammas[m]![i * 8 + k]! * gammas[n]![k * 8 + j]! +
              gammas[n]![i * 8 + k]! * gammas[m]![k * 8 + j]!
          }
          const exp = m === n && i === j ? 2 : 0
          cliffordErr = Math.max(cliffordErr, Math.abs(anti - exp))
        }
      }
    }
  }

  // Explicitly construct the full 192 x 192 real projectors Q_S and Q_D (24 slots x 8 spinor register):
  //   (24 Q_S)_{a,b} = I_8,  (48 Q_D)_{a,b} = Gamma(r_a) Gamma(r_b)  where Gamma(r_a) = sum_mu r_{a,mu} gamma_mu.
  const N192 = 192
  const gammaRoots: Float64Array[] = D4_ROOTS.map(r => {
    const gr = new Float64Array(64)
    for (let idx = 0; idx < 64; idx++) {
      gr[idx] = r[0] * gammas[0]![idx]! + r[1] * gammas[1]![idx]! + r[2] * gammas[2]![idx]! + r[3] * gammas[3]![idx]!
    }
    return gr
  })
  const vsIsom = new Float64Array(N192 * 8) // 192 x 8 isometry V_S: Q_S = V_S V_S^T
  const vdIsom = new Float64Array(N192 * 8) // 192 x 8 isometry V_D: Q_D = V_D V_D^T
  const invSqrt24 = 1 / Math.sqrt(24)
  const invSqrt48 = 1 / Math.sqrt(48)
  for (let a = 0; a < 24; a++) {
    const gr = gammaRoots[a]!
    for (let i = 0; i < 8; i++) {
      vsIsom[(a * 8 + i) * 8 + i] = invSqrt24
      for (let j = 0; j < 8; j++) {
        vdIsom[(a * 8 + i) * 8 + j] = invSqrt48 * gr[i * 8 + j]!
      }
    }
  }
  const qS = new Float64Array(N192 * N192)
  const qD = new Float64Array(N192 * N192)
  for (let a = 0; a < 24; a++) {
    const gra = gammaRoots[a]!
    for (let b = 0; b < 24; b++) {
      const grb = gammaRoots[b]!
      for (let i = 0; i < 8; i++) {
        qS[(a * 8 + i) * N192 + (b * 8 + i)] = 1 / 24
        for (let j = 0; j < 8; j++) {
          let s = 0
          for (let k = 0; k < 8; k++) s += gra[i * 8 + k]! * grb[k * 8 + j]!
          qD[(a * 8 + i) * N192 + (b * 8 + j)] = s / 48
        }
      }
    }
  }

  // Dense 192 x 192 matrix verification: symmetry, idempotence Q^2 = Q, orthogonality Q_S Q_D = 0, rank = 8
  const mul192 = (A: Float64Array, B: Float64Array): Float64Array => {
    const out = new Float64Array(N192 * N192)
    for (let i = 0; i < N192; i++) {
      const rowA = i * N192
      for (let k = 0; k < N192; k++) {
        const aik = A[rowA + k]!
        if (aik === 0) continue
        const rowB = k * N192
        for (let j = 0; j < N192; j++) out[rowA + j] = out[rowA + j]! + aik * B[rowB + j]!
      }
    }
    return out
  }
  const frobDiff192 = (A: Float64Array, B: Float64Array): number => {
    let s = 0
    for (let i = 0; i < N192 * N192; i++) {
      const d = A[i]! - B[i]!
      s += d * d
    }
    return Math.sqrt(s)
  }
  const frobNorm192 = (A: Float64Array): number => {
    let s = 0
    for (let i = 0; i < N192 * N192; i++) s += A[i]! * A[i]!
    return Math.sqrt(s)
  }
  const qSSq = mul192(qS, qS)
  const qDSq = mul192(qD, qD)
  const qSqD = mul192(qS, qD)
  const qsIdemErr = frobDiff192(qSSq, qS)
  const qdIdemErr = frobDiff192(qDSq, qD)
  const qsqdOrthErr = frobNorm192(qSqD)
  let qsSymErr = 0; let qdSymErr = 0
  let trQS = 0; let trQD = 0
  for (let i = 0; i < N192; i++) {
    trQS += qS[i * N192 + i]!
    trQD += qD[i * N192 + i]!
    for (let j = 0; j < N192; j++) {
      qsSymErr = Math.max(qsSymErr, Math.abs(qS[i * N192 + j]! - qS[j * N192 + i]!))
      qdSymErr = Math.max(qdSymErr, Math.abs(qD[i * N192 + j]! - qD[j * N192 + i]!))
    }
  }
  // Verify V_S^T V_S = I_8, V_D^T V_D = I_8, V_S V_S^T = Q_S, V_D V_D^T = Q_D -> exact rank(Q_S) = rank(Q_D) = 8
  let isomGramErr = 0
  let isomReconErr = 0
  for (let a = 0; a < 8; a++) {
    for (let b = 0; b < 8; b++) {
      let gs = 0; let gd = 0
      for (let i = 0; i < N192; i++) {
        gs += vsIsom[i * 8 + a]! * vsIsom[i * 8 + b]!
        gd += vdIsom[i * 8 + a]! * vdIsom[i * 8 + b]!
      }
      const id = a === b ? 1 : 0
      isomGramErr = Math.max(isomGramErr, Math.abs(gs - id), Math.abs(gd - id))
    }
  }
  for (let i = 0; i < N192; i++) {
    for (let j = 0; j < N192; j++) {
      let rs = 0; let rd = 0
      for (let a = 0; a < 8; a++) {
        rs += vsIsom[i * 8 + a]! * vsIsom[j * 8 + a]!
        rd += vdIsom[i * 8 + a]! * vdIsom[j * 8 + a]!
      }
      isomReconErr = Math.max(isomReconErr, Math.abs(rs - qS[i * N192 + j]!), Math.abs(rd - qD[i * N192 + j]!))
    }
  }
  const rankQS = Math.round(trQS)
  const rankQD = Math.round(trQD)

  // Derive per-slot operator L_a = Q_S P_a Q_D P_a Q_S DIRECTLY from the 192 x 192 matrices Q_S and Q_D:
  //   Verify L_a = (1/576) Q_S for every slot a = 0..23, L_down = (1/32) Q_S, L_along = (1/96) Q_S,
  //   and exact 8x8 singlet-register Gram matrices V_S^T L_down V_S = (1/32) I_8, V_S^T L_along V_S = (1/96) I_8.
  const lDown192 = new Float64Array(N192 * N192)
  const lAlong192 = new Float64Array(N192 * N192)
  let maxSingleSlotOpErr = 0
  let qdDiagErr = 0
  const tmp192x8 = new Float64Array(N192 * 8)

  for (let a = 0; a < 24; a++) {
    const off = a * 8
    // Check diagonal block (48 Q_D)_{aa} = 2 I_8 directly from Q_D
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        qdDiagErr = Math.max(qdDiagErr, Math.abs(48 * qD[(off + r) * N192 + (off + c)]! - (r === c ? 2 : 0)))
      }
    }
    // tmp192x8 = Q_S[:, off..off+7] * Q_D[off..off+7, off..off+7]
    for (let i = 0; i < N192; i++) {
      for (let s = 0; s < 8; s++) {
        let sum = 0
        for (let r = 0; r < 8; r++) sum += qS[i * N192 + (off + r)]! * qD[(off + r) * N192 + (off + s)]!
        tmp192x8[i * 8 + s] = sum
      }
    }
    // L_a = tmp192x8 * Q_S[off..off+7, :]
    let slotErr2 = 0
    const isAlong = alongSlots.includes(a)
    for (let i = 0; i < N192; i++) {
      for (let j = 0; j < N192; j++) {
        let val = 0
        for (let s = 0; s < 8; s++) val += tmp192x8[i * 8 + s]! * qS[(off + s) * N192 + j]!
        const diff = val - (1 / 576) * qS[i * N192 + j]!
        slotErr2 += diff * diff
        if (isAlong) lAlong192[i * N192 + j] = lAlong192[i * N192 + j]! + val
        else lDown192[i * N192 + j] = lDown192[i * N192 + j]! + val
      }
    }
    maxSingleSlotOpErr = Math.max(maxSingleSlotOpErr, Math.sqrt(slotErr2))
  }
  let leakOp132Err = 0
  let alongOp196Err = 0
  for (let i = 0; i < N192 * N192; i++) {
    const dd = lDown192[i]! - (1 / 32) * qS[i]!
    const da = lAlong192[i]! - (1 / 96) * qS[i]!
    leakOp132Err += dd * dd
    alongOp196Err += da * da
  }
  leakOp132Err = Math.sqrt(leakOp132Err)
  alongOp196Err = Math.sqrt(alongOp196Err)

  // Project onto the 8-dim singlet basis V_S: G_down = V_S^T L_down V_S = (1/32) I_8, G_along = (1/96) I_8
  const gramDown = new Float64Array(64)
  const gramAlong = new Float64Array(64)
  for (let al = 0; al < 8; al++) {
    for (let bt = 0; bt < 8; bt++) {
      let sd = 0; let sa = 0
      for (let i = 0; i < N192; i++) {
        const vi = vsIsom[i * 8 + al]!
        if (vi === 0) continue
        for (let j = 0; j < N192; j++) {
          const vj = vsIsom[j * 8 + bt]!
          if (vj === 0) continue
          sd += vi * lDown192[i * N192 + j]! * vj
          sa += vi * lAlong192[i * N192 + j]! * vj
        }
      }
      gramDown[al * 8 + bt] = sd
      gramAlong[al * 8 + bt] = sa
    }
  }
  let leak132Err = 0
  let along196Err = 0
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      leak132Err = Math.max(leak132Err, Math.abs(gramDown[i * 8 + j]! - (i === j ? 1 / 32 : 0)))
      along196Err = Math.max(along196Err, Math.abs(gramAlong[i * 8 + j]! - (i === j ? 1 / 96 : 0)))
    }
  }
  const leakDiagVal = gramDown[0]!
  const alongDiagVal = gramAlong[0]!
  const leakToAlongRatio = leakDiagVal / alongDiagVal

  // Verify exact k-independence of incoherent per-down-slot Gram leak across nontrivial 3D cusp wavevectors k:
  //   A_a(k) = Q_D (e^{i k.r_a} P_a) Q_S -> G_down(k) = sum_{a in down} (V_D^T e^{i k.r_a} P_a V_S)^dag (V_D^T e^{i k.r_a} P_a V_S) = (1/32) I_8
  const cuspKProbes: readonly Vec4[] = [
    [0, 0, 0, 0],
    [0.7, -0.7, 0.3, -0.3],
    [1.2, -0.4, -0.5, -0.3],
    [PI / 2, -PI / 2, PI / 3, -PI / 3],
    [2.1, -1.3, 0.9, -1.7],
  ]
  let maxKLeakErr = 0
  for (const kv of cuspKProbes) {
    const gkRe = new Float64Array(64)
    const gkIm = new Float64Array(64)
    for (const a of downSlots) {
      const off = a * 8
      const ph = dot4(kv, D4_ROOTS[a]!)
      const cph = Math.cos(ph); const sph = Math.sin(ph)
      // M_a(k) = V_D^T (e^{i ph} P_a) V_S (8 x 8 complex)
      const mRe = new Float64Array(64)
      const mIm = new Float64Array(64)
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          let sum = 0
          for (let s = 0; s < 8; s++) sum += vdIsom[(off + s) * 8 + r]! * vsIsom[(off + s) * 8 + c]!
          mRe[r * 8 + c] = sum * cph
          mIm[r * 8 + c] = sum * sph
        }
      }
      // Accumulate M_a(k)^dag M_a(k)
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
          let sr = 0; let si = 0
          for (let r = 0; r < 8; r++) {
            const ar = mRe[r * 8 + i]!; const ai = -mIm[r * 8 + i]!
            const br = mRe[r * 8 + j]!; const bi = mIm[r * 8 + j]!
            sr += ar * br - ai * bi
            si += ar * bi + ai * br
          }
          gkRe[i * 8 + j] = gkRe[i * 8 + j]! + sr
          gkIm[i * 8 + j] = gkIm[i * 8 + j]! + si
        }
      }
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const exp = i === j ? 1 / 32 : 0
        maxKLeakErr = Math.max(maxKLeakErr, Math.hypot(gkRe[i * 8 + j]! - exp, gkIm[i * 8 + j]!))
      }
    }
  }

  // 3. Bare-U D / C coin weights, 1D bulk Bloch dispersion cos(E(k)) = (1/2) cos(k),
  //    and exact 1/2/3-beat cusp-geodesic retention audit
  const dDiag = [0.75, SQRT3 / 4] as const // (2 + w)/2
  const dOff = [0.25, -SQRT3 / 4] as const // -w/2
  const cDiag = [0.25, SQRT3 / 4] as const // (1 + w)/2
  const cOff = [0.75, -SQRT3 / 4] as const // (1 - w)/2
  const pDKeep = dDiag[0] ** 2 + dDiag[1] ** 2 // 3/4
  const pDFlip = dOff[0] ** 2 + dOff[1] ** 2 // 1/4
  const pCKeep = cDiag[0] ** 2 + cDiag[1] ** 2 // 1/4
  const pCFlip = cOff[0] ** 2 + cOff[1] ** 2 // 3/4

  // Verify 1D Bloch eigenvalues of U_1D(k) = diag(e^{ik}, e^{-ik}) * C match e^{i(pi/3 +- E(k))} with cos E(k) = (1/2) cos k
  let dispErr = 0
  let maxVgBulk = 0
  const N_K = 64
  for (let ik = 0; ik < N_K; ik++) {
    const k = (2 * PI * ik) / N_K
    // det(e^{-i pi/3} U_1D(k)) = 1, trace = 2 * (1/2) cos k = cos k -> cos E(k) = (1/2) cos k
    // Check directly from matrix trace: Tr(U_1D(k)) = cDiag * (e^{ik} + e^{-ik}) = (1 + w) cos(k)
    const trRe = cDiag[0] * 2 * Math.cos(k)
    const trIm = cDiag[1] * 2 * Math.cos(k)
    // Multiply by e^{-i pi/3} = (1/2, -sqrt(3)/2) to remove global phase pi/3
    const trRotRe = 0.5 * trRe + (SQRT3 / 2) * trIm
    const trRotIm = 0.5 * trIm - (SQRT3 / 2) * trRe
    const cosE = 0.5 * trRotRe
    dispErr = Math.max(dispErr, Math.abs(trRotIm), Math.abs(cosE - 0.5 * Math.cos(k)))
    const vg = Math.abs(0.5 * Math.sin(k) / Math.sqrt(1 - 0.25 * Math.cos(k) ** 2))
    if (vg > maxVgBulk) maxVgBulk = vg
  }

  // Exact 1D walk along a cusp-layer geodesic: sites m in Z, where layer = {0, 1}, depth 1 = {-1, 2}, depth 2 = {-2, 3}
  // Start at |m=0, +> (along-layer slot pointing to m=1; opposite slot - points to m=-1 at depth 1)
  type Amp2 = [number, number, number, number] // [re+, im+, re-, im-]
  const cMulN = (a: readonly [number, number], br: number, bi: number): [number, number] => [
    a[0] * br - a[1] * bi,
    a[0] * bi + a[1] * br,
  ]
  const walkStep = (state: Map<number, Amp2>): Map<number, Amp2> => {
    const nxt = new Map<number, Amp2>()
    const addAmp = (m: number, isPlus: boolean, r: number, im: number) => {
      const cur = nxt.get(m) ?? [0, 0, 0, 0]
      if (isPlus) { cur[0] += r; cur[1] += im } else { cur[2] += r; cur[3] += im }
      nxt.set(m, cur)
    }
    for (const [m, a] of state.entries()) {
      const [kpR, kpI] = cMulN(cDiag, a[0], a[1])
      const [fpR, fpI] = cMulN(cOff, a[0], a[1])
      const [fmR, fmI] = cMulN(cOff, a[2], a[3])
      const [kmR, kmI] = cMulN(cDiag, a[2], a[3])
      // + streams to m + 1, - streams to m - 1
      addAmp(m + 1, true, kpR + fmR, kpI + fmI)
      addAmp(m - 1, false, fpR + kmR, fpI + kmI)
    }
    return nxt
  }
  const layerWeight = (state: Map<number, Amp2>): number => {
    let w = 0
    for (const m of [0, 1]) {
      const a = state.get(m)
      if (a) w += a[0] ** 2 + a[1] ** 2 + a[2] ** 2 + a[3] ** 2
    }
    return w
  }
  const totalWeight = (state: Map<number, Amp2>): number => {
    let w = 0
    for (const a of state.values()) w += a[0] ** 2 + a[1] ** 2 + a[2] ** 2 + a[3] ** 2
    return w
  }
  let st = new Map<number, Amp2>([[0, [1, 0, 0, 0]]])
  const layerWeights: number[] = []
  const norms: number[] = []
  for (let beat = 1; beat <= 3; beat++) {
    st = walkStep(st)
    layerWeights.push(layerWeight(st))
    norms.push(totalWeight(st))
  }
  // Beat 1: |1,+> (layer, 1/4) + |-1,-> (depth 1, 3/4) -> layer weight = 1/4, immediate depth plunge = 3/4!
  // Beat 2: |2,+> (depth 1, 1/16) + |0,-> (layer, 3/16) + |0,+> (layer, 9/16) + |-2,-> (depth 2, 3/16) -> layer = 3/4
  // Beat 3: weight spreads further into depth (m = -3, 3, -1, 2) -> layer weight drops again

  console.log(
    `  24-cell cusp facet split: along=${alongSlots.length} (h=2), diagDown=${diagDownSlots.length} (h=6), oppDown=${oppDownSlots.length} (h=10), totalDown=${downSlots.length}, antiPairErr=${antiPairErr}`,
  )
  console.log(
    `  B-41 / E-SPN-0184 explicit 192x192 Q_S, Q_D: cliffordErr=${cliffordErr.toExponential(1)}, ||Q_S^2-Q_S||=${qsIdemErr.toExponential(1)}, ||Q_D^2-Q_D||=${qdIdemErr.toExponential(1)}, ||Q_S Q_D||=${qsqdOrthErr.toExponential(1)}, rank=(${rankQS}, ${rankQD}), isomErr=${Math.max(isomGramErr, isomReconErr).toExponential(1)}`,
  )
  console.log(
    `  Direct 192x192 leak ops: (48 Q_D)_aa err=${qdDiagErr.toExponential(1)}, per-slot ||L_a-(1/576)Q_S||=${maxSingleSlotOpErr.toExponential(1)}, ||L_down-(1/32)Q_S||=${leakOp132Err.toExponential(1)}, ||L_along-(1/96)Q_S||=${alongOp196Err.toExponential(1)}`,
  )
  console.log(
    `  Exact screen leak Gram (incoherent across 3D cusp k): down=${leakDiagVal.toFixed(8)} (1/32=${(1 / 32).toFixed(8)}, err=${leak132Err.toExponential(1)}, kErr=${maxKLeakErr.toExponential(1)}), along=${alongDiagVal.toFixed(8)} (1/96=${(1 / 96).toFixed(8)}, err=${along196Err.toExponential(1)}), ratio=${leakToAlongRatio.toFixed(6)}`,
  )
  console.log(
    `  Bare-U coins & dispersion: D=(${pDKeep.toFixed(4)}, ${pDFlip.toFixed(4)}), C=(${pCKeep.toFixed(4)}, ${pCFlip.toFixed(4)}), 1D Bloch err=${dispErr.toExponential(1)}, v_bulk,max=${maxVgBulk.toFixed(6)} (0.5), cusp-geodesic layer weights t=1..3: [${layerWeights.map(x => x.toFixed(4)).join(', ')}] (norms=[${norms.map(x => x.toFixed(6)).join(', ')}])`,
  )

  const ok =
    antiPairErr === 0 && cliffordErr < 1e-14 &&
    qsSymErr < 1e-14 && qdSymErr < 1e-14 &&
    qsIdemErr < 1e-13 && qdIdemErr < 1e-13 && qsqdOrthErr < 1e-13 &&
    rankQS === 8 && rankQD === 8 && Math.abs(trQS - 8) < 1e-13 && Math.abs(trQD - 8) < 1e-13 &&
    isomGramErr < 1e-13 && isomReconErr < 1e-13 &&
    qdDiagErr < 1e-14 && maxSingleSlotOpErr < 1e-14 && leakOp132Err < 1e-14 && alongOp196Err < 1e-14 &&
    leak132Err < 1e-14 && along196Err < 1e-14 && maxKLeakErr < 1e-14 &&
    Math.abs(leakToAlongRatio - 3) < 1e-13 &&
    Math.abs(pDKeep - 0.75) < 1e-15 && Math.abs(pDFlip - 0.25) < 1e-15 &&
    Math.abs(pCKeep - 0.25) < 1e-15 && Math.abs(pCFlip - 0.75) < 1e-15 &&
    dispErr < 1e-14 && Math.abs(maxVgBulk - 0.5) < 1e-14 &&
    Math.abs(layerWeights[0]! - 0.25) < 1e-14 &&
    Math.abs(layerWeights[1]! - 0.75) < 1e-14 &&
    norms.every(n => Math.abs(n - 1) < 1e-14)

  recordGate(
    'U3-B',
    'Tier A',
    'Bare {3,4,3,4} cusp dispersion & B-41 exact 1/32 screen-leak audit',
    ok,
    `6+12+6 split; explicit 192x192 Q_S,Q_D (idem/orth<1e-13, rank=8); L_down=(1/32)Q_S (err=${leakOp132Err.toExponential(1)}, kErr=${maxKLeakErr.toExponential(1)}) vs along 1/96 (ratio=3); D=(3/4,1/4), C=(1/4,3/4), v_bulk,max=0.500000`,
    t0,
  )
}

// =================================================================================================
// MAIN ENTRYPOINT
// =================================================================================================

function main(): void {
  console.log('=================================================================================')
  console.log('VIBE THEORY: PHASE 1 TRACK 1A — CANONICAL UV RULE, OS-RP & GATE U3 LORENTZ BRIDGE')
  console.log('=================================================================================')

  runWP1A()
  runWP1B()
  runWP1C()
  runU3A()
  runU3B()

  const totalMs = performance.now() - START_MS
  const passed = GATES.filter(g => g.passed).length
  console.log('\n=================================================================================')
  console.log(`FINAL SUMMARY: ${passed}/${GATES.length} GATES PASSED in ${(totalMs / 1000).toFixed(2)} s`)
  for (const g of GATES) {
    console.log(`  [${g.passed ? 'PASS' : 'FAIL'}] ${g.id.padEnd(6)} (${g.tier.padEnd(10)}, ${g.ms.toFixed(0).padStart(4)} ms): ${g.name}`)
  }
  console.log('=================================================================================')
  assert(passed === GATES.length, 'Not all gates passed')
}

main()

export {}
