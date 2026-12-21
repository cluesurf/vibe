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
  solveTwoVertexTransverseSlice6D,
} from '../../code/physics/multivertex-curved-gribov-and-regge-softening-counterterm-lab'

function main(): void {
  const params = {
    boundaryPoints: buildTwoVertexBoundaryCoordinates(0.85, [0.42, 1.65, 1.7]),
    sharedLinkWeight: 0.3,
    vertex0BoundaryIndices: [0, 1, 2, 3, 4, 5, 6],
    vertex0BoundaryWeights: [0.95, 0.95, 1.52, 1.48, 1.53, 1.47, 0.55],
    vertex1BoundaryIndices: [0, 1, 2, 3, 4, 5, 7],
    vertex1BoundaryWeights: [0.95, 0.95, 1.49, 1.51, 1.52, 1.48, 0.55],
  }
  for (const s of [0.5, 0.54, 0.58, 0.62, 0.66]) {
    console.log(`--- s=${s} ---`)
    for (const t of [0.0, 0.15, 0.3, 0.45, 0.6, 0.8]) {
      try {
        const sl = solveTwoVertexTransverseSlice6D(params, 1, t, t, s, [-0.2, 0, 0, 0.2, 0, 0])
        const slA = solveTwoVertexTransverseSlice6D(params, 1, t, -t, s, [-0.2, 0, 0, 0.2, 0, 0])
        console.log(
          `  t=${t.toFixed(2)}: sym(c0=${sl.reducedC0.toFixed(4)}, det8=${sl.determinant8x8.toExponential(2)}, det6=${sl.determinantPerp6x6.toExponential(2)}, x0=${sl.coords8[0]!.toFixed(2)}) | anti(c0=${slA.reducedC0.toFixed(4)}, det8=${slA.determinant8x8.toExponential(2)}, det6=${slA.determinantPerp6x6.toExponential(2)})`,
        )
      } catch (e) {
        console.log(`  t=${t.toFixed(2)}: ERR ${(e as Error).message}`)
      }
    }
  }
}

main()
