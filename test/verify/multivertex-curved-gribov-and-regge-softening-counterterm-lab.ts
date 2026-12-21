// =================================================================================================
// EXECUTABLE VERIFIER: MULTI-VERTEX CURVED S^4 GRIBOV COPIES (ZERO EXTERNAL QUARTIC) AND
// KUHN-FREUDENTHAL PHYSICAL-MODE SOFTENING DIAGNOSTICS WITH HIGHER-CURVATURE REGGE COUNTERTERMS
// =================================================================================================
//
// Run directly:
//   npx tsx --tsconfig tsconfig.json test/verify/multivertex-curved-gribov-and-regge-softening-counterterm-lab.ts
// =================================================================================================

import {
  buildTwoVertexBoundaryCoordinates,
  evaluateTwoVertexHarmonicZeroQuartic,
  solveTwoVertexTransverseSlice6D,
} from '../../code/physics/multivertex-curved-gribov-and-regge-softening-counterterm-lab'

function main(): void {
  const params = {
    boundaryPoints: buildTwoVertexBoundaryCoordinates(0.14, [1.62, 1.65, 1.68]),
    sharedLinkWeight: 0.08,
    vertex0BoundaryIndices: [0, 1, 2, 3, 4, 5, 6],
    vertex0BoundaryWeights: [1.51, 1.49, 1.52, 1.48, 1.53, 1.47, 0.45],
    vertex1BoundaryIndices: [0, 1, 2, 3, 4, 5, 7],
    vertex1BoundaryWeights: [1.49, 1.51, 1.48, 1.52, 1.51, 1.49, 0.45],
  }
  const solveN = (s: number, t0: number, t1: number) => {
    let x = [t0, 0, 0, 0, t1, 0, 0, 0]
    for (let it = 0; it < 40; it += 1) {
      const ev = evaluateTwoVertexHarmonicZeroQuartic(
        params,
        [x[0]!, x[1]!, x[2]!, x[3]!],
        [x[4]!, x[5]!, x[6]!, x[7]!],
        s,
      )
      const rn = Math.hypot(...ev.gradient8)
      if (rn < 1e-13) return { x, rn, h: ev.hessian8 }
      // Simple damped Newton on 2D slice (axis 0) first using solveTwoVertexTransverseSlice6D
      const sl = solveTwoVertexTransverseSlice6D(params, 0, x[0]!, x[4]!, s, [x[1]!, x[2]!, x[3]!, x[5]!, x[6]!, x[7]!])
      x = sl.coords8.slice()
      const hStep = 1e-6
      const p0 = solveTwoVertexTransverseSlice6D(params, 0, x[0]! + hStep, x[4]!, s, sl.transverse6)
      const p1 = solveTwoVertexTransverseSlice6D(params, 0, x[0]!, x[4]! + hStep, s, sl.transverse6)
      const j00 = (p0.reducedC0 - sl.reducedC0) / hStep
      const j10 = (p0.reducedC1 - sl.reducedC1) / hStep
      const j01 = (p1.reducedC0 - sl.reducedC0) / hStep
      const j11 = (p1.reducedC1 - sl.reducedC1) / hStep
      const det = j00 * j11 - j01 * j10
      if (Math.abs(det) < 1e-12) break
      let d0 = -(j11 * sl.reducedC0 - j01 * sl.reducedC1) / det
      let d1 = -(-j10 * sl.reducedC0 + j00 * sl.reducedC1) / det
      const sn = Math.hypot(d0, d1)
      if (sn > 0.35) { d0 *= 0.35 / sn; d1 *= 0.35 / sn }
      x[0] = x[0]! + d0
      x[4] = x[4]! + d1
    }
    const ev = evaluateTwoVertexHarmonicZeroQuartic(
      params,
      [x[0]!, x[1]!, x[2]!, x[3]!],
      [x[4]!, x[5]!, x[6]!, x[7]!],
      s,
    )
    return { x, rn: Math.hypot(...ev.gradient8), h: ev.hessian8 }
  }

  for (const s of [0.375, 0.380, 0.384, 0.388, 0.392, 0.395, 0.398]) {
    const found: { t0: number; t1: number; det8: number; det6: number }[] = []
    const grid = [-1.1, -0.8, -0.5, -0.2, 0.0, 0.2, 0.5, 0.8, 1.1]
    for (const g0 of grid) {
      for (const g1 of grid) {
        try {
          const sol = solveN(s, g0, g1)
          if (sol.rn > 1e-10) continue
          if (Math.abs(sol.x[0]!) > 1.3 || Math.abs(sol.x[4]!) > 1.3) continue
          if (found.some((f) => Math.hypot(f.t0 - sol.x[0]!, f.t1 - sol.x[4]!) < 1e-3)) continue
          const sl = solveTwoVertexTransverseSlice6D(params, 0, sol.x[0]!, sol.x[4]!, s, [
            sol.x[1]!, sol.x[2]!, sol.x[3]!, sol.x[5]!, sol.x[6]!, sol.x[7]!,
          ])
          found.push({ t0: sol.x[0]!, t1: sol.x[4]!, det8: sl.determinant8x8, det6: sl.determinantPerp6x6 })
        } catch {}
      }
    }
    const wSigned = found.reduce((acc, f) => acc + (f.det8 >= 0 ? 1 : -1), 0)
    console.log(`\n=== s=${s}: found=${found.length}, W_signed=${wSigned} ===`)
    for (const f of found) {
      console.log(`  (t0=${f.t0.toFixed(4)}, t1=${f.t1.toFixed(4)}) det8=${f.det8.toExponential(3)} (sgn=${f.det8 >= 0 ? '+1' : '-1'}) det6=${f.det6.toExponential(2)}`)
    }
  }
}

main()
