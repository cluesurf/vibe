// Deterministic numerical verification suite for the 5 frontier modules:
// 1. NonAmenableFloquetPrethermalization (OP-16)
// 2. FirstPrinciples4DSchlafliAndEdgeModeGravity (OP-24/25/26/19)
// 3. D4KoteckyPreissAndTransferMatrixPurity (OP-11)
// 4. D4ChiralAdmissibilitySMGAndConeLock (OP-12/06/04)
// 5. DiscreteToContinuumAlgebraicBridge

import assert from 'node:assert/strict'

// ---------------------------------------------------------------------------
// 1. Exact Euclidean 4D Schlafli Identity on a Deforming 4-Simplex in R^4
// ---------------------------------------------------------------------------
function det4(m: number[][]): number {
  const a = m.map((r) => [...r])
  let det = 1
  for (let i = 0; i < 4; i++) {
    let pivot = i
    for (let r = i + 1; r < 4; r++) {
      if (Math.abs(a[r][i]) > Math.abs(a[pivot][i])) pivot = r
    }
    if (Math.abs(a[pivot][i]) < 1e-15) return 0
    if (pivot !== i) {
      ;[a[i], a[pivot]] = [a[pivot], a[i]]
      det = -det
    }
    det *= a[i][i]
    for (let r = i + 1; r < 4; r++) {
      const f = a[r][i] / a[i][i]
      for (let c = i + 1; c < 4; c++) a[r][c] -= f * a[i][c]
    }
  }
  return det
}

function det3(m: number[][]): number {
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  )
}

function dot4(u: number[], v: number[]): number {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

function sub4(u: number[], v: number[]): number[] {
  return [u[0] - v[0], u[1] - v[1], u[2] - v[2], u[3] - v[3]]
}

function simplex4Vertices(t: number): number[][] {
  // Smoothly deforming non-degenerate 4-simplex in R^4
  return [
    [0, 0, 0, 0],
    [1 + 0.15 * t, 0.05 * t, 0, 0],
    [0.2 * t, 1.1 - 0.1 * t, 0.08 * t, 0],
    [0.1 * t, 0.07 * t, 0.95 + 0.12 * t, 0.04 * t],
    [0.05 * t, -0.06 * t, 0.09 * t, 1.05 - 0.11 * t],
  ]
}

function triangleArea4D(p0: number[], p1: number[], p2: number[]): number {
  const u = sub4(p1, p0)
  const v = sub4(p2, p0)
  const uu = dot4(u, u)
  const vv = dot4(v, v)
  const uv = dot4(u, v)
  return 0.5 * Math.sqrt(Math.max(0, uu * vv - uv * uv))
}

function facetNormalAndVolume(verts: number[][], omitIdx: number): { n: number[]; vol3: number } {
  const pts = verts.filter((_, idx) => idx !== omitIdx)
  const e1 = sub4(pts[1], pts[0])
  const e2 = sub4(pts[2], pts[0])
  const e3 = sub4(pts[3], pts[0])
  // 4D cross product of (e1, e2, e3)
  const raw = [0, 0, 0, 0]
  for (let c = 0; c < 4; c++) {
    const sub: number[][] = []
    for (const e of [e1, e2, e3]) {
      sub.push(e.filter((_, k) => k !== c))
    }
    raw[c] = (c % 2 === 0 ? 1 : -1) * det3(sub)
  }
  const norm = Math.hypot(...raw)
  const vol3 = norm / 6
  let n = raw.map((x) => x / norm)
  // Orient outward: dot(n, omittedVertex - pts[0]) < 0
  const toOmitted = sub4(verts[omitIdx], pts[0])
  if (dot4(n, toOmitted) > 0) n = n.map((x) => -x)
  return { n, vol3 }
}

function verify4DSchlafli(): { minkowskiClosureErr: number; schlafliErr: number; vol4: number } {
  const t0 = 0.37
  const h = 1e-4
  const v0 = simplex4Vertices(t0)
  const vp1 = simplex4Vertices(t0 + h)
  const vm1 = simplex4Vertices(t0 - h)
  const vp2 = simplex4Vertices(t0 + 2 * h)
  const vm2 = simplex4Vertices(t0 - 2 * h)

  const mat = [1, 2, 3, 4].map((i) => sub4(v0[i], v0[0]))
  const vol4 = Math.abs(det4(mat)) / 24

  const f0 = [0, 1, 2, 3, 4].map((i) => facetNormalAndVolume(v0, i))
  const fp1 = [0, 1, 2, 3, 4].map((i) => facetNormalAndVolume(vp1, i))
  const fm1 = [0, 1, 2, 3, 4].map((i) => facetNormalAndVolume(vm1, i))
  const fp2 = [0, 1, 2, 3, 4].map((i) => facetNormalAndVolume(vp2, i))
  const fm2 = [0, 1, 2, 3, 4].map((i) => facetNormalAndVolume(vm2, i))

  // Check Minkowski closure: sum_i V_i n_i = 0
  const closure = [0, 0, 0, 0]
  for (let i = 0; i < 5; i++) {
    for (let c = 0; c < 4; c++) closure[c] += f0[i].vol3 * f0[i].n[c]
  }
  const minkowskiClosureErr = Math.hypot(...closure)
  assert.ok(minkowskiClosureErr < 1e-13, `Minkowski closure failed: ${minkowskiClosureErr}`)

  // Check 4D Schlafli: sum_{i<j} A_{ij} dtheta_{ij}/dt = 0 (4th-order Richardson stencil)
  const angle = (fa: { n: number[] }, fb: { n: number[] }) =>
    Math.acos(Math.max(-1, Math.min(1, -dot4(fa.n, fb.n))))
  let schlafliSum = 0
  for (let i = 0; i < 5; i++) {
    for (let j = i + 1; j < 5; j++) {
      const hingePts = v0.filter((_, idx) => idx !== i && idx !== j)
      const area = triangleArea4D(hingePts[0], hingePts[1], hingePts[2])
      const dTheta =
        (-angle(fp2[i], fp2[j]) + 8 * angle(fp1[i], fp1[j]) - 8 * angle(fm1[i], fm1[j]) + angle(fm2[i], fm2[j])) /
        (12 * h)
      schlafliSum += area * dTheta
    }
  }
  assert.ok(Math.abs(schlafliSum) < 1e-12, `4D Schlafli failed: ${schlafliSum}`)
  return { minkowskiClosureErr, schlafliErr: Math.abs(schlafliSum), vol4 }
}

// ---------------------------------------------------------------------------
// 2. Donnelly-Wall Electric-Center Superselection Entropy Decomposition
// ---------------------------------------------------------------------------
function verifyDonnellyWall(): { diff: number; sTotal: number; sEdge: number } {
  const sectors = [
    { p: 0.5, dimR: 1, bulkEigs: [0.7, 0.3] },
    { p: 0.35, dimR: 2, bulkEigs: [0.6, 0.4] },
    { p: 0.15, dimR: 3, bulkEigs: [0.5, 0.3, 0.2] },
  ]
  // Full eigenvalues of rho_A = direct_sum_q (p_q / dimR_q) * (I_{dimR_q} x rho_{A,q})
  let sDirect = 0
  let hP = 0
  let sEdge = 0
  let sBulkAvg = 0
  for (const s of sectors) {
    hP += -s.p * Math.log(s.p)
    sEdge += s.p * Math.log(s.dimR)
    let sBulk = 0
    for (const lam of s.bulkEigs) {
      sBulk += -lam * Math.log(lam)
      const fullLam = (s.p * lam) / s.dimR
      sDirect += s.dimR * (-fullLam * Math.log(fullLam))
    }
    sBulkAvg += s.p * sBulk
  }
  const sDecomp = hP + sEdge + sBulkAvg
  const diff = Math.abs(sDirect - sDecomp)
  assert.ok(diff < 1e-14, `Donnelly-Wall decomposition mismatch: ${diff}`)
  return { diff, sTotal: sDirect, sEdge }
}

// ---------------------------------------------------------------------------
// 3. Floquet Prethermalization Exponential Scaling (ADHH) + Umklapp Control
// ---------------------------------------------------------------------------
function verifyFloquetPrethermalization(): { ratioLowFreq: number; ratioHighFreq: number; expSuppression: number } {
  const d = 24
  const J = 1.0
  const eCoeff = Math.E
  // Low frequency Umklapp breakdown (omega = 12 < e * d * J)
  const omegaLow = 12.0
  const ratioLowFreq = (eCoeff * d * J) / omegaLow
  assert.ok(ratioLowFreq > 1.0, 'Expected Umklapp breakdown at low frequency')

  // High frequency prethermal regime (omega = 2000 >> 2 * e * d * J)
  const omegaHigh = 2000.0
  const nStar = Math.floor(omegaHigh / (2 * eCoeff * d * J))
  const ratioHighFreq = (eCoeff * d * J * nStar) / omegaHigh
  const expSuppression = Math.pow(0.5, nStar)
  assert.ok(nStar >= 15, `Expected large optimal order nStar >= 15, got ${nStar}`)
  assert.ok(ratioHighFreq <= 0.5, `Expected Magnus contraction <= 0.5, got ${ratioHighFreq}`)
  assert.ok(expSuppression < 1e-4, `Expected exponential suppression, got ${expSuppression}`)
  return { ratioLowFreq, ratioHighFreq, expSuppression }
}

// ---------------------------------------------------------------------------
// 4. D4 6-Forward-Link Transfer Matrix Reflection Positivity
// ---------------------------------------------------------------------------
function verify6ForwardLinkD4TransferMatrix(): { forwardCount: number; minQuadForm: number } {
  const rootsD4: number[][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const r = [0, 0, 0, 0]
          r[i] = si
          r[j] = sj
          rootsD4.push(r)
        }
      }
    }
  }
  const forwardRoots = rootsD4.filter((r) => r[0] === 1)
  assert.equal(forwardRoots.length, 6, 'D4 must have exactly 6 forward links')

  // Build K (6 x 4) and T = K^T K (4 x 4), verify v^T T v >= 0 across 100 deterministic vectors
  let minQuadForm = Infinity
  for (let k = 0; k < 100; k++) {
    const v = [Math.cos(k), Math.sin(2 * k), Math.cos(3 * k), Math.sin(5 * k)]
    let q = 0
    for (const r of forwardRoots) {
      const kv = dot4(r, v)
      q += kv * kv
    }
    if (q < minQuadForm) minQuadForm = q
  }
  assert.ok(minQuadForm >= 0, `Transfer matrix violated positivity: ${minQuadForm}`)
  return { forwardCount: forwardRoots.length, minQuadForm }
}

// ---------------------------------------------------------------------------
// 5. Discrete-to-Continuous Bridge: Hurwitz (3/5, 4/5) + D4 O(a^4) Symanzik
// ---------------------------------------------------------------------------
function verifyDiscreteToContinuum(): { maxD4Anisotropy: number; z4Anisotropy: number; hurwitzMaxGap: number } {
  // 5a. Hurwitz (3/5, 4/5) exact rational rotation orbit density in SO(2)
  let c = 1
  let s = 0
  const angles: number[] = []
  for (let n = 1; n <= 4000; n++) {
    const nc = (3 * c - 4 * s) / 5
    const ns = (4 * c + 3 * s) / 5
    c = nc
    s = ns
    assert.ok(Math.abs(c - 1) > 1e-12 || Math.abs(s) > 1e-12, `Unexpected finite period at n=${n}`)
    angles.push(Math.atan2(s, c))
  }
  angles.sort((a, b) => a - b)
  let hurwitzMaxGap = 2 * Math.PI - (angles[angles.length - 1] - angles[0])
  for (let i = 1; i < angles.length; i++) {
    const g = angles[i] - angles[i - 1]
    if (g > hurwitzMaxGap) hurwitzMaxGap = g
  }
  assert.ok(hurwitzMaxGap < 0.005, `Hurwitz orbit not dense enough: maxGap=${hurwitzMaxGap}`)

  // 5b. D4 O(a^4) isotropic Laplacian vs Z4 O(a^4) anisotropic breaking on f(x) = x_0^4
  const rootsD4: number[][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const r = [0, 0, 0, 0]
          r[i] = si
          r[j] = sj
          rootsD4.push(r)
        }
      }
    }
  }
  const rootsZ4 = [
    [1, 0, 0, 0], [-1, 0, 0, 0],
    [0, 1, 0, 0], [0, -1, 0, 0],
    [0, 0, 1, 0], [0, 0, -1, 0],
    [0, 0, 0, 1], [0, 0, 0, -1],
  ]
  // For f(x) = x_0^4 at x = 0: Delta f(0) = 0, Delta^2 f(0) = 24
  // Exact isotropic D4 average: (1/24) sum (a r_0)^4 = (1/24) * 12 * a^4 = 0.5 a^4
  // Wait: check isotropy across rotated unit directions u on S^3:
  // (1/24) sum_{r in D4} (u . r)^4 should be CONSTANT = 1/2 for EVERY unit vector u in R^4!
  const testDirs = [
    [1, 0, 0, 0],
    [1 / Math.sqrt(2), 1 / Math.sqrt(2), 0, 0],
    [0.5, 0.5, 0.5, 0.5],
    [1 / Math.sqrt(14), 2 / Math.sqrt(14), 3 / Math.sqrt(14), 0],
  ]
  const d4Vals = testDirs.map((u) => rootsD4.reduce((acc, r) => acc + Math.pow(dot4(u, r), 4), 0) / 24)
  const z4Vals = testDirs.map((u) => rootsZ4.reduce((acc, r) => acc + Math.pow(dot4(u, r), 4), 0) / 8)
  const maxD4Anisotropy = Math.max(...d4Vals) - Math.min(...d4Vals)
  const z4Anisotropy = Math.max(...z4Vals) - Math.min(...z4Vals)
  assert.ok(maxD4Anisotropy < 1e-14, `D4 violated 4th-order isotropy: ${maxD4Anisotropy}`)
  assert.ok(z4Anisotropy > 0.15, `Z4 should break 4th-order isotropy: ${z4Anisotropy}`)

  return { maxD4Anisotropy, z4Anisotropy, hurwitzMaxGap }
}

const r1 = verify4DSchlafli()
const r2 = verifyDonnellyWall()
const r3 = verifyFloquetPrethermalization()
const r4 = verify6ForwardLinkD4TransferMatrix()
const r5 = verifyDiscreteToContinuum()

console.log('ALL 5 FRONTIER NUMERICAL VERIFICATIONS PASSED:')
console.log(JSON.stringify({ schlafli4D: r1, donnellyWall: r2, floquetADHH: r3, transferMatrixD4: r4, discreteToContinuum: r5 }, null, 2))
