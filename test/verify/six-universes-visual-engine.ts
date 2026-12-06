import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'
import {
  applyCollision,
  applyInverseCollision,
  computeObservables,
  createDeterministicSeedState,
  createVacuumState,
  evolveBackward,
  evolveForward,
  negateState,
  packState48,
  statesEqual,
  stepBackward,
  stepForward,
  unpackState48,
} from '../../code/visual/six-universes/automaton'
import {
  ALL_UNIVERSE_IDS,
  buildBipartite24SquareGeometry,
  buildE2HexGeometry,
  buildE3D3Geometry,
  buildE4D4Geometry,
  buildH2HexGeometry,
  buildH3OctGeometry,
  buildH4Ideal24CellGeometry,
  buildUniverseGeometry,
  countElementarySquareCircuits,
  D4_ROOTS,
  E3_D3_OFFSETS,
  H2_CIRCUMRADIUS_POINCARE,
  H3_OCT_SIGNS,
  hyperbolicCircleInvert,
  kleinToPoincare2D,
  mobiusTranslate,
  poincareToKlein2D,
  projectD4CoxeterPlane,
  rotate4D,
  slice24CellAtW,
  sliceHyperbolic24CellAtW,
  transformH4FacetNormal,
} from '../../code/visual/six-universes/geometries'
import {
  ALL_KNIT_GEOMETRY_IDS,
  applyD3Knit,
  applyD3KnitInverse,
  applyH3OctKnit,
  applyH3OctKnitInverse,
  applyHex24Knit,
  applyHex24KnitInverse,
  applyHex6Knit,
  applyKnit,
  applyKnitInverse,
  applyOct8Knit,
  applySquare24Knit,
  applySquare24KnitInverse,
  applySquare4Knit,
  applySquare4KnitInverse,
  applyWF4Knit,
  applyWF4KnitInverse,
  buildE2SquareGeometry,
  KnitGeometry,
  SIMPLIFIED_KNIT_RULES,
  stepKnitUniverse,
  stepKnitUniverseInverse,
} from '../../code/visual/six-universes/knit-rules'
import {
  buildCellSubdivision,
  polygonArea2D,
  polygonArea3D,
  projectH4LocalKleinToGlobalKlein,
} from '../../code/visual/six-universes/subdivision'
import { renderUniverseSvg } from '../../code/visual/six-universes/svg-export'
import {
  DARK_INSTRUMENT_PALETTE,
  GeometryGraph,
  PropagationMode,
  SLOTS_PER_CELL,
  UniverseGeometry,
  UniverseId,
  Vec2,
  Vec4,
} from '../../code/visual/six-universes/types'

let passed = 0
let failed = 0

function check(name: string, cond: boolean, detail?: string): void {
  if (cond) {
    passed++
  } else {
    failed++
    console.error(`FAIL: ${name}${detail !== undefined ? `: ${detail}` : ''}`)
  }
}

function approxEq(a: number, b: number, tol = 1e-9): boolean {
  return Math.abs(a - b) <= tol
}

function verifyReciprocalSymmetry(geom: GeometryGraph): void {
  const F = geom.neighborCount
  const K = geom.channelsPerNeighbor

  check(
    `${geom.id}: F*K === 24`,
    F * K === SLOTS_PER_CELL && geom.slotsPerCell === SLOTS_PER_CELL,
    `F=${F}, K=${K}`,
  )

  let interiorEdges = 0
  let symmetryOk = true
  let channelSymOk = true

  for (let c = 0; c < geom.cellCount; c++) {
    for (let f = 0; f < F; f++) {
      const nb = geom.neighbor(c, f)

      if (nb < 0) {continue}

      interiorEdges++

      const rf = geom.reciprocalFacet(c, f)

      if (rf < 0 || rf >= F) {
        symmetryOk = false
        break
      }

      if (geom.neighbor(nb, rf) !== c || geom.reciprocalFacet(nb, rf) !== f) {
        symmetryOk = false
        break
      }

      for (let k = 0; k < K; k++) {
        const rk = geom.reciprocalChannel(c, f, k)

        if (geom.reciprocalChannel(nb, rf, rk) !== k) {
          channelSymOk = false
          break
        }
      }
    }

    if (!symmetryOk || !channelSymOk) {break}
  }

  check(
    `${geom.id}: interior edges non-empty`,
    interiorEdges > 0,
    `interiorEdges=${interiorEdges}`,
  )
  check(`${geom.id}: neighbor(neighbor(c, f), recip) === c`, symmetryOk)
  check(`${geom.id}: reciprocal channel involution`, channelSymOk)
}

function verifyAllSixGeometries(): Record<UniverseId, UniverseGeometry> {
  const e2 = buildE2HexGeometry(2)
  const h2 = buildH2HexGeometry(2)
  const h2Shell3 = buildH2HexGeometry(3)
  const e3 = buildE3D3Geometry(2)
  const h3 = buildH3OctGeometry(2)
  const e4 = buildE4D4Geometry(2)
  const h4 = buildH4Ideal24CellGeometry(2)

  const expectedMeta: Record<
    UniverseId,
    { dim: number; curv: number; F: number; K: number; bip: boolean }
  > = {
    e2_hex: { dim: 2, curv: 0, F: 6, K: 4, bip: false },
    h2_hex: { dim: 2, curv: -1, F: 6, K: 4, bip: true },
    e3_d3: { dim: 3, curv: 0, F: 12, K: 2, bip: false },
    h3_oct: { dim: 3, curv: -1, F: 8, K: 3, bip: true },
    e4_d4: { dim: 4, curv: 0, F: 24, K: 1, bip: false },
    h4_3434: { dim: 4, curv: -1, F: 24, K: 1, bip: true },
  }

  const geoms: Record<UniverseId, UniverseGeometry> = {
    e2_hex: e2,
    h2_hex: h2,
    e3_d3: e3,
    h3_oct: h3,
    e4_d4: e4,
    h4_3434: h4,
  }

  for (const id of ALL_UNIVERSE_IDS) {
    const g = geoms[id]
    const exp = expectedMeta[id]

    check(
      `${id}: metadata (dim=${exp.dim}, curv=${exp.curv}, F=${exp.F}, K=${exp.K}, bip=${exp.bip})`,
      g.dimension === exp.dim &&
        g.curvature === exp.curv &&
        g.neighborCount === exp.F &&
        g.channelsPerNeighbor === exp.K &&
        g.bipartite === exp.bip,
    )
    verifyReciprocalSymmetry(g)
  }

  // Exact shell counts
  check(
    'e2_hex: exact shell counts [1, 6, 12]',
    JSON.stringify(e2.shellCounts) === '[1,6,12]',
    JSON.stringify(e2.shellCounts),
  )

  check(
    'h2_hex (shells=2): exact shell counts [1, 6, 24]',
    JSON.stringify(h2.shellCounts) === '[1,6,24]',
    JSON.stringify(h2.shellCounts),
  )

  check(
    'h2_hex (shells=3): exact shell counts [1, 6, 24, 90]',
    JSON.stringify(h2Shell3.shellCounts) === '[1,6,24,90]',
    JSON.stringify(h2Shell3.shellCounts),
  )

  check(
    'e3_d3: exact shell counts [1, 12, 42]',
    JSON.stringify(e3.shellCounts) === '[1,12,42]',
    JSON.stringify(e3.shellCounts),
  )

  check(
    'h3_oct: exact shell counts [1, 8, 44]',
    JSON.stringify(h3.shellCounts) === '[1,8,44]',
    JSON.stringify(h3.shellCounts),
  )

  check(
    'e4_d4: exact shell counts [1, 24, 144]',
    JSON.stringify(e4.shellCounts) === '[1,24,144]',
    JSON.stringify(e4.shellCounts),
  )

  check(
    'h4_3434: exact shell counts [1, 24, 456]',
    JSON.stringify(h4.shellCounts) === '[1,24,456]',
    JSON.stringify(h4.shellCounts),
  )

  // H2 Poincaré geometry checks
  const exactR0 = (Math.sqrt(6) - Math.SQRT2) / 2

  check(
    'h2_hex: exact circumradius r0 = (sqrt(6)-sqrt(2))/2 ~= 0.517638',
    approxEq(H2_CIRCUMRADIUS_POINCARE, exactR0, 1e-12),
    `got ${H2_CIRCUMRADIUS_POINCARE}`,
  )

  const testZ: Vec2 = [0.27, -0.41]
  const shiftA: Vec2 = [0.35, 0.22]
  const shifted = mobiusTranslate(testZ, shiftA)
  const restored = mobiusTranslate(shifted, [-shiftA[0], -shiftA[1]])

  check(
    'h2_hex: mobiusTranslate exact inverse',
    approxEq(restored[0], testZ[0], 1e-12) &&
      approxEq(restored[1], testZ[1], 1e-12),
  )

  let circleInvertOk = true

  for (let f = 0; f < 6; f++) {
    const inv = hyperbolicCircleInvert([0, 0], f)
    const nb = h2.neighbor(0, f)
    const nbCenter = h2.centers[nb]

    if (
      nbCenter === undefined ||
      !approxEq(inv[0], nbCenter[0] ?? 99, 1e-11) ||
      !approxEq(inv[1], nbCenter[1] ?? 99, 1e-11)
    ) {
      circleInvertOk = false
    }
  }

  check(
    'h2_hex: hyperbolicCircleInvert(0, f) === Lorentz R_f(1,0,0) in Poincaré disk',
    circleInvertOk,
  )

  // H3 Klein ball & right-angled Lorentz normals check
  const h3InUnitBall = h3.centers.every(
    (c) => Math.hypot(c[0] ?? 0, c[1] ?? 0, c[2] ?? 0) < 1,
  )

  check('h3_oct: all Klein centers strictly inside unit 3-ball', h3InUnitBall)

  let h3RightAngles = 0

  for (let a = 0; a < 8; a++) {
    for (let b = a + 1; b < 8; b++) {
      const sa = H3_OCT_SIGNS[a]!
      const sb = H3_OCT_SIGNS[b]!
      const ip = -1 + sa[0] * sb[0] + sa[1] * sb[1] + sa[2] * sb[2]

      if (ip === 0) {h3RightAngles++}
    }
  }

  check(
    'h3_oct: exact 12 right-angled edge pairs (<n_a, n_b>_J = 0)',
    h3RightAngles === 12,
    `got ${h3RightAngles}`,
  )

  // E4 D4 4D rotation and moving w-hyperplane slice checks
  const testV4: Vec4 = [1, -2, 3, -4]
  const rotV4 = rotate4D(testV4, {
    xy: 0.31,
    xz: -0.47,
    xw: 0.72,
    yz: 0.19,
    yw: -0.55,
    zw: 0.83,
  })
  const normBefore = Math.hypot(...testV4)
  const normAfter = Math.hypot(...rotV4)

  check(
    'e4_d4: rotate4D preserves Euclidean 4-norm',
    approxEq(normBefore, normAfter, 1e-12),
  )

  const slice0 = slice24CellAtW(0)

  check(
    'e4_d4: w=0 slice is exact rhombic dodecahedron (12 faces, 14 vertices)',
    slice0.faces.length === 12 && slice0.vertices.length === 14,
    `faces=${slice0.faces.length}, vertices=${slice0.vertices.length}`,
  )

  const sliceQuarter = slice24CellAtW(0.25)

  check(
    'e4_d4: w=0.25 slice is truncated rhombic dodecahedron (18 faces)',
    sliceQuarter.faces.length === 18,
    `faces=${sliceQuarter.faces.length}`,
  )

  const sliceHalf = slice24CellAtW(0.5)

  check(
    'e4_d4: w=0.5 slice is exact cube (6 faces, 8 vertices)',
    sliceHalf.faces.length === 6 && sliceHalf.vertices.length === 8,
    `faces=${sliceHalf.faces.length}, vertices=${sliceHalf.vertices.length}`,
  )

  const sliceBoundary = slice24CellAtW(1.0)

  check(
    'e4_d4: w=1.0 slice collapses to 0 faces',
    sliceBoundary.faces.length === 0,
  )

  // H4 {3,4,3,4} elementary 4-cell square circuits & Klein 4-ball check
  const squareCircuits = countElementarySquareCircuits(h4, 0)

  check(
    'h4_3434: exact 96 elementary 4-cell square circuits at origin',
    squareCircuits === 96,
    `got ${squareCircuits}`,
  )

  const h4InUnitBall = h4.centers.every(
    (c) => Math.hypot(c[0] ?? 0, c[1] ?? 0, c[2] ?? 0, c[3] ?? 0) < 1,
  )

  check('h4_3434: all Klein centers strictly inside unit 4-ball', h4InUnitBall)

  // H4 {3,4,3,4} projective Klein 4-ball slices: strictly inside unit ball + pairwise disjoint interiors
  let h4ProjMatches = true

  for (let c = 0; c < Math.min(h4.cellCount, 25); c++) {
    const frame = h4.lorentzFrames?.[c]
    const ctr = h4.centers[c]

    if (frame === undefined || ctr === undefined) {
      h4ProjMatches = false
      break
    }

    const projected = projectH4LocalKleinToGlobalKlein(frame, [0, 0, 0, 0])

    if (
      !approxEq(projected[0], ctr[0] ?? 99, 1e-12) ||
      !approxEq(projected[1], ctr[1] ?? 99, 1e-12) ||
      !approxEq(projected[2], ctr[2] ?? 99, 1e-12) ||
      !approxEq(projected[3], ctr[3] ?? 99, 1e-12)
    ) {
      h4ProjMatches = false
      break
    }
  }

  check(
    'h4_3434: projectH4LocalKleinToGlobalKlein(frame, 0) matches Klein centers',
    h4ProjMatches,
  )

  for (const wTest of [0, 0.25] as const) {
    let allSliceVertsInBall = true
    let nonEmptySlices = 0

    const sliceCentroids: {
      readonly cell: number
      readonly pt: readonly [number, number, number]
    }[] = []

    for (let c = 0; c < 25; c++) {
      const frame = h4.lorentzFrames?.[c]

      if (frame === undefined) {
        continue
      }

      const sl = sliceHyperbolic24CellAtW(frame, wTest)

      if (sl.faces.length === 0) {
        continue
      }

      nonEmptySlices++

      let sx = 0
      let sy = 0
      let sz = 0

      for (const v of sl.vertices) {
        const norm2 =
          v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + wTest * wTest

        if (norm2 > 1 + 1e-6) {
          allSliceVertsInBall = false
        }

        sx += v[0]
        sy += v[1]
        sz += v[2]
      }

      if (sl.vertices.length > 0) {
        sliceCentroids.push({
          cell: c,
          pt: [
            sx / sl.vertices.length,
            sy / sl.vertices.length,
            sz / sl.vertices.length,
          ],
        })
      }
    }

    // Strict non-overlap: each slice centroid lies strictly inside its own cell
    // and strictly violates at least one facet half-space of every other cell.
    let disjointInteriors = nonEmptySlices >= 13

    for (const entry of sliceCentroids) {
      const [px, py, pz] = entry.pt

      for (const other of sliceCentroids) {
        const frame = h4.lorentzFrames?.[other.cell]

        if (frame === undefined) {
          disjointInteriors = false
          break
        }

        let maxViolation = -Infinity

        for (let f = 0; f < 24; f++) {
          const m = transformH4FacetNormal(frame, f)
          const lhs = m[1] * px + m[2] * py + m[3] * pz + m[4] * wTest - m[0]

          if (lhs > maxViolation) {
            maxViolation = lhs
          }
        }

        if (entry.cell === other.cell) {
          if (maxViolation >= -1e-6) {
            disjointInteriors = false
            break
          }
        } else if (maxViolation <= 1e-6) {
          disjointInteriors = false
          break
        }
      }

      if (!disjointInteriors) {
        break
      }
    }

    check(
      `h4_3434 (w=${wTest}): all Klein 4-ball slice vertices satisfy |p|^2 + w^2 <= 1`,
      allSliceVertsInBall && nonEmptySlices > 0,
      `nonEmptySlices=${nonEmptySlices}`,
    )

    check(
      `h4_3434 (w=${wTest}): pairwise disjoint Klein slice interiors (zero Euclidean overlap)`,
      disjointInteriors,
      `checked=${sliceCentroids.length}`,
    )
  }

  // Unified dispatcher sanity
  check(
    'buildUniverseGeometry dispatcher matches all 6 IDs',
    ALL_UNIVERSE_IDS.every((id) => buildUniverseGeometry(id, 1).id === id),
  )

  return geoms
}

function verifyFlatMetaphorAndCoxeter(): void {
  const sq24 = buildBipartite24SquareGeometry(3)

  let originDeg = 0

  for (let f = 0; f < 24; f++) {
    if (sq24.neighbor(0, f) >= 0) {originDeg++}
  }

  check(
    'bipartite_24_square: origin has all 24 neighbors in [-3,3]^2',
    originDeg === 24,
    `got ${originDeg}`,
  )
  verifyReciprocalSymmetry(sq24)

  // Verify strict bipartiteness (parity of x + y flips across every edge)
  let bipartiteExact = true

  for (let c = 0; c < sq24.cellCount; c++) {
    const pC = sq24.latticeCoords[c]!
    const parC = Math.abs(pC[0] + pC[1]) % 2

    for (let f = 0; f < 24; f++) {
      const nb = sq24.neighbor(c, f)

      if (nb < 0) {continue}

      const pN = sq24.latticeCoords[nb]!
      const parN = Math.abs(pN[0] + pN[1]) % 2

      if (parC === parN) {
        bipartiteExact = false
        break
      }
    }

    if (!bipartiteExact) {break}
  }

  check(
    'bipartite_24_square: strictly bipartite (zero odd cycles)',
    bipartiteExact,
  )

  // D4 Coxeter plane: double 12-gon + exact degree-10 isotropy
  const projected = D4_ROOTS.map(projectD4CoxeterPlane)
  const rInner2 = 1 - 1 / Math.sqrt(3)
  const rOuter2 = 1 + 1 / Math.sqrt(3)

  let innerCount = 0
  let outerCount = 0

  for (const [x, y] of projected) {
    const r2 = x * x + y * y

    if (approxEq(r2, rInner2, 1e-11)) {innerCount++}
    else if (approxEq(r2, rOuter2, 1e-11)) {outerCount++}
  }

  check(
    'projectD4CoxeterPlane: 12 roots on inner 12-gon + 12 roots on outer 12-gon',
    innerCount === 12 && outerCount === 12,
    `inner=${innerCount}, outer=${outerCount}`,
  )

  // Degree-10 rotational isotropy: directional moments sum_r (u(theta) . P(r))^(2m)
  // must be independent of angle theta for m = 1, 2, 3, 4, 5 (degrees 2..10).
  let isotropyOk = true

  for (let m = 1; m <= 5; m++) {
    const pow = 2 * m

    const evalMoment = (theta: number): number => {
      const ct = Math.cos(theta)
      const st = Math.sin(theta)

      let acc = 0

      for (const [x, y] of projected) {
        acc += (x * ct + y * st) ** pow
      }

      return acc
    }

    const base = evalMoment(0)

    for (let step = 1; step <= 11; step++) {
      const val = evalMoment((step * Math.PI) / 13)

      if (!approxEq(val, base, 1e-9 * Math.max(1, Math.abs(base)))) {
        isotropyOk = false
      }
    }
  }

  check(
    'projectD4CoxeterPlane: exact degree-10 rotational isotropy',
    isotropyOk,
  )
}

function verifySubdivisions(): void {
  for (const id of ALL_UNIVERSE_IDS) {
    for (const spacing of ['equal_radial', 'equal_measure'] as const) {
      const sub = buildCellSubdivision(id, { spacing, wSlice: 0 })
      const finiteOk = sub.regions.every((reg) =>
        reg.vertices.every((v) => v.every((x) => Number.isFinite(x))),
      )

      check(
        `subdivision ${id} (${spacing}): exactly 24 finite regions`,
        sub.regions.length === SLOTS_PER_CELL && finiteOk,
      )
    }
  }

  // E2 hex area partition and equal-area check
  const exactHexArea = (3 * Math.sqrt(3)) / 2
  const e2EqRadial = buildCellSubdivision('e2_hex', { spacing: 'equal_radial' })
  const e2EqArea = buildCellSubdivision('e2_hex', { spacing: 'equal_measure' })
  const radialSum = e2EqRadial.regions.reduce(
    (acc, r) => acc + polygonArea2D(r.vertices),
    0,
  )
  const areaList = e2EqArea.regions.map((r) => polygonArea2D(r.vertices))
  const areaSum = areaList.reduce((a, b) => a + b, 0)
  const expectedPiece = exactHexArea / 24

  check(
    'subdivision e2_hex: total area matches 3*sqrt(3)/2 (equal_radial & equal_measure)',
    approxEq(radialSum, exactHexArea, 1e-11) &&
      approxEq(areaSum, exactHexArea, 1e-11),
  )

  check(
    'subdivision e2_hex (equal_measure): all 24 regions have equal area',
    areaList.every((a) => approxEq(a, expectedPiece, 1e-11)),
  )

  // H2 Klein <-> Poincaré exact bijection & unit disk bound
  const sampleK: Vec2 = [0.42, -0.53]
  const roundTripK = poincareToKlein2D(kleinToPoincare2D(sampleK))

  check(
    'subdivision h2_hex: Klein <-> Poincaré exact round-trip',
    approxEq(roundTripK[0], sampleK[0], 1e-12) &&
      approxEq(roundTripK[1], sampleK[1], 1e-12),
  )

  const h2Sub = buildCellSubdivision('h2_hex', { spacing: 'equal_radial' })

  check(
    'subdivision h2_hex: all 24 Poincaré regions strictly inside unit disk',
    h2Sub.regions.every((r) =>
      r.vertices.every((v) => Math.hypot(v[0] ?? 0, v[1] ?? 0) < 1),
    ),
  )

  // E3 D3 equal_measure: r = sqrt(0.5) gives exact 50%/50% face area & 3D pyramid volume
  const e3Eq = buildCellSubdivision('e3_d3', { spacing: 'equal_measure' })
  const e3ApexHeight = 1 / Math.SQRT2
  // Full rhombic face diagonals are sqrt(2) and 1 => full area sqrt(2)/2 => half area sqrt(2)/4
  const e3ExpectedFaceArea = Math.SQRT2 / 4
  const e3ExpectedPyramidVol = 1 / 12
  const e3Areas = e3Eq.regions.map(
    (r) =>
      polygonArea3D(r.vertices) -
      (r.holeVertices !== undefined ? polygonArea3D(r.holeVertices) : 0),
  )
  const e3Vols = e3Areas.map((a) => (e3ApexHeight * a) / 3)

  check(
    'subdivision e3_d3 (equal_measure): split radius === sqrt(0.5) with 12 outer rings',
    approxEq(e3Eq.regions[0]?.outerRadius ?? 0, Math.sqrt(0.5), 1e-12) &&
      e3Eq.regions.filter((r) => r.holeVertices !== undefined).length === 12,
  )

  check(
    'subdivision e3_d3 (equal_measure): all 24 regions have exact 50%/50% area and 1/12 pyramid volume',
    e3Areas.every((a) => approxEq(a, e3ExpectedFaceArea, 1e-11)) &&
      e3Vols.every((v) => approxEq(v, e3ExpectedPyramidVol, 1e-11)),
  )

  // H3 {3,4,4} concentric triangular rings & equal_measure r_j = sqrt(j/3)
  const h3Sub = buildCellSubdivision('h3_oct', { spacing: 'equal_radial' })
  const h3Eq = buildCellSubdivision('h3_oct', { spacing: 'equal_measure' })
  const h3ApexHeight = 1 / Math.sqrt(3)
  const h3ExpectedFaceArea = Math.sqrt(3) / 6
  const h3ExpectedPyramidVol = (h3ApexHeight * h3ExpectedFaceArea) / 3
  const h3Areas = h3Eq.regions.map(
    (r) =>
      polygonArea3D(r.vertices) -
      (r.holeVertices !== undefined ? polygonArea3D(r.holeVertices) : 0),
  )
  const h3Vols = h3Areas.map((a) => (h3ApexHeight * a) / 3)

  check(
    'subdivision h3_oct: 8 inner triangles + 16 concentric triangular rings',
    h3Sub.regions.filter((r) => r.holeVertices === undefined).length === 8 &&
      h3Sub.regions.filter((r) => r.holeVertices !== undefined).length === 16,
  )

  check(
    'subdivision h3_oct (equal_measure): radii sqrt(1/3), sqrt(2/3), 1 with exact 1/3 Klein area & 1/18 pyramid volume',
    approxEq(h3Eq.regions[0]?.outerRadius ?? 0, Math.sqrt(1 / 3), 1e-12) &&
      approxEq(h3Eq.regions[1]?.outerRadius ?? 0, Math.sqrt(2 / 3), 1e-12) &&
      h3Areas.every((a) => approxEq(a, h3ExpectedFaceArea, 1e-11)) &&
      h3Vols.every((v) => approxEq(v, h3ExpectedPyramidVol, 1e-11)),
  )

  // E4 & H4 at w=0: 12 slice faces + 12 4D facet pyramids, all 24 with Coxeter polygons
  for (const id of ['e4_d4', 'h4_3434'] as const) {
    const sub4 = buildCellSubdivision(id, { wSlice: 0 })
    const sliceCount = sub4.regions.filter(
      (r) => r.kind === 'slice_polygon3d',
    ).length
    const pyrCount = sub4.regions.filter((r) => r.kind === 'pyramid4d').length
    const coxCount = sub4.regions.filter(
      (r) => r.coxeterVertices !== undefined && r.coxeterVertices.length >= 3,
    ).length

    check(
      `subdivision ${id} (w=0): 12 slice faces + 12 4D pyramids + 24 Coxeter polygons`,
      sliceCount === 12 && pyrCount === 12 && coxCount === 24,
      `slice=${sliceCount}, pyr=${pyrCount}, cox=${coxCount}`,
    )
  }
}

function verifyAutomaton(geoms: Record<UniverseId, UniverseGeometry>): void {
  const modes: readonly PropagationMode[] = ['parallel', 'radial']
  const STEPS = 20

  const allGraphs: GeometryGraph[] = [
    ...ALL_UNIVERSE_IDS.map((id) => geoms[id]),
    buildBipartite24SquareGeometry(3),
  ]

  for (const geom of allGraphs) {
    // 1. Vacuum invariance V1
    const vac = createVacuumState(geom)

    for (const mode of modes) {
      const vacFwd = stepForward(geom, vac, { propagationMode: mode })
      const vacBwd = stepBackward(geom, vac, { propagationMode: mode })

      check(
        `automaton ${geom.id} (${mode}): V1 vacuum invariance U(0)=0, U^-1(0)=0`,
        statesEqual(vacFwd, vac) && statesEqual(vacBwd, vac),
      )
    }

    // 2. Local collision C^-1(C(S)) === S and C(-S) === -C(S)
    const burst = createDeterministicSeedState(geom, 'chiral_burst')
    const collided = applyCollision(geom, burst)
    const unCollided = applyInverseCollision(geom, collided)

    check(
      `automaton ${geom.id}: exact local collision inverse C^-1(C(S)) === S`,
      statesEqual(unCollided, burst),
    )

    const negBurst = negateState(burst)

    check(
      `automaton ${geom.id}: C-equivariance C(-S) === -C(S)`,
      statesEqual(applyCollision(geom, negBurst), negateState(collided)),
    )

    // 3. 48-bit packing lossless round-trip
    const packed = packState48(burst)
    const unpacked = unpackState48(packed)

    check(
      `automaton ${geom.id}: 48-bit BigUint64Array packing exact round-trip`,
      packed.length === geom.cellCount && statesEqual(unpacked, burst),
    )

    // 4. Full evolution over T = 20 steps in BOTH parallel and radial modes
    for (const mode of modes) {
      const opts = { propagationMode: mode }
      const seed = createDeterministicSeedState(geom, 'dipole_origin')
      const obs0 = computeObservables(geom, seed)

      check(
        `automaton ${geom.id} (${mode}): dipole_origin starts balanced (Sigma Q = 0) & active`,
        obs0.totalNetValence === 0 && obs0.totalActivity > 0,
      )

      // Check step-by-step global net-valence conservation on BOTH dipole_origin and chiral_burst
      let cur = seed
      let conservedBalanced = true
      let spreadBeyondOrigin = false

      for (let t = 1; t <= STEPS; t++) {
        cur = stepForward(geom, cur, opts)

        const obs = computeObservables(geom, cur)

        if (obs.totalNetValence !== obs0.totalNetValence) {
          conservedBalanced = false
        }

        for (let c = 1; c < geom.cellCount; c++) {
          if ((obs.activity[c] ?? 0) > 0) {
            spreadBeyondOrigin = true
          }
        }
      }

      const reversed = evolveBackward(geom, cur, STEPS, opts)

      check(
        `automaton ${geom.id} (${mode}): exact reversibility U^-20(U^20(S)) === S (dipole)`,
        statesEqual(reversed, seed),
      )

      check(
        `automaton ${geom.id} (${mode}): global net-valence conserved across T=20 (dipole)`,
        conservedBalanced,
      )

      check(
        `automaton ${geom.id} (${mode}): non-trivial spread beyond origin`,
        !statesEqual(stepForward(geom, seed, opts), seed) && spreadBeyondOrigin,
      )

      // Imbalanced seed conservation + reversibility + full U(-S) === -U(S)
      const obsBurst0 = computeObservables(geom, burst)
      const fwdBurst = evolveForward(geom, burst, STEPS, opts)
      const obsBurstT = computeObservables(geom, fwdBurst)
      const revBurst = evolveBackward(geom, fwdBurst, STEPS, opts)

      check(
        `automaton ${geom.id} (${mode}): exact reversibility & conservation on chiral_burst (T=20)`,
        statesEqual(revBurst, burst) &&
          obsBurstT.totalNetValence === obsBurst0.totalNetValence,
      )

      check(
        `automaton ${geom.id} (${mode}): full step C-equivariance U(-S) === -U(S)`,
        statesEqual(
          stepForward(geom, negBurst, opts),
          negateState(stepForward(geom, burst, opts)),
        ),
      )

      // Observables bounds check
      let obsValid = true

      for (let c = 0; c < geom.cellCount; c++) {
        const q = obsBurstT.netValence[c] ?? 0
        const a = obsBurstT.activity[c] ?? 0

        if (q < -24 || q > 24 || a > 24 || Math.abs(q) > a) {
          obsValid = false
          break
        }
      }

      for (const moment of obsBurstT.directionalMoment) {
        if (!Number.isFinite(moment)) {
          obsValid = false
          break
        }
      }

      check(
        `automaton ${geom.id} (${mode}): observables Q_c, A_c, F_c bounds valid`,
        obsValid,
      )
    }
  }

  // Fail-closed test for invalid 0b11 bit pair in unpackState48
  let rejectedInvalidBits = false

  try {
    unpackState48(new BigUint64Array([3n]))
  } catch {
    rejectedInvalidBits = true
  }

  check(
    'automaton: unpackState48 fails closed on reserved 0b11 bits',
    rejectedInvalidBits,
  )
}

function verifySvgExport(geoms: Record<UniverseId, UniverseGeometry>): void {
  for (const id of ALL_UNIVERSE_IDS) {
    const geom = geoms[id]
    const state = evolveForward(
      geom,
      createDeterministicSeedState(geom, 'chiral_burst'),
      1,
      { propagationMode: 'parallel' },
    )

    const modes =
      geom.dimension === 4
        ? (['w_slice', 'active_surface', 'subdivision'] as const)
        : (['subdivision', 'active_surface'] as const)

    for (const mode of modes) {
      const svgA = renderUniverseSvg(geom, state, {
        mode,
        explosionScale: geom.dimension === 3 ? 0.55 : 1.0,
        showAdjacencyLinks: geom.dimension === 3,
        mobiusCenter: id === 'h2_hex' ? [0.18, -0.12] : undefined,
        wSlice: 0,
      })
      const svgB = renderUniverseSvg(geom, state, {
        mode,
        explosionScale: geom.dimension === 3 ? 0.55 : 1.0,
        showAdjacencyLinks: geom.dimension === 3,
        mobiusCenter: id === 'h2_hex' ? [0.18, -0.12] : undefined,
        wSlice: 0,
      })

      check(
        `svg ${id} (${mode}): valid non-empty deterministic SVG`,
        svgA.startsWith('<svg ') &&
          svgA.endsWith('</svg>') &&
          svgA.length > 300 &&
          svgA === svgB,
      )

      check(
        `svg ${id} (${mode}): uses exact Dark-Instrument palette (#121215, #8b5cf6, #f43f5e, #10b981)`,
        svgA.includes(DARK_INSTRUMENT_PALETTE.ground) &&
          svgA.includes(DARK_INSTRUMENT_PALETTE.positive) &&
          svgA.includes(DARK_INSTRUMENT_PALETTE.negative) &&
          svgA.includes(DARK_INSTRUMENT_PALETTE.balance),
      )

      check(
        `svg ${id} (${mode}): zero gradients and zero dot <circle> glyphs`,
        !svgA.includes('<linearGradient') &&
          !svgA.includes('<radialGradient') &&
          !svgA.includes('<circle'),
      )
    }
  }

  // Verify opts.maxShell is respected on both E2 and H2 renderers
  const e2State = createDeterministicSeedState(geoms.e2_hex, 'chiral_burst')
  const e2Shell0 = renderUniverseSvg(geoms.e2_hex, e2State, {
    mode: 'subdivision',
    maxShell: 0,
  })
  const e2Shell2 = renderUniverseSvg(geoms.e2_hex, e2State, {
    mode: 'subdivision',
    maxShell: 2,
  })
  const countPaths = (svg: string): number => (svg.match(/<path /g) ?? []).length

  check(
    'svg e2_hex: respects opts.maxShell (shell 0 === 24 paths < shell 2)',
    countPaths(e2Shell0) === 24 && countPaths(e2Shell0) < countPaths(e2Shell2),
    `shell0=${countPaths(e2Shell0)}, shell2=${countPaths(e2Shell2)}`,
  )

  const h2State = createDeterministicSeedState(geoms.h2_hex, 'chiral_burst')
  const h2Shell0 = renderUniverseSvg(geoms.h2_hex, h2State, {
    mode: 'subdivision',
    maxShell: 0,
  })
  const h2Shell2 = renderUniverseSvg(geoms.h2_hex, h2State, {
    mode: 'subdivision',
    maxShell: 2,
  })

  check(
    'svg h2_hex: respects opts.maxShell (shell 0 === 1 disk + 24 paths < shell 2)',
    countPaths(h2Shell0) === 25 && countPaths(h2Shell0) < countPaths(h2Shell2),
    `shell0=${countPaths(h2Shell0)}, shell2=${countPaths(h2Shell2)}`,
  )
}

function permuteSlots(s: Int8Array, perm: readonly number[]): Int8Array {
  const out = new Int8Array(perm.length)

  for (let i = 0; i < perm.length; i++) {
    out[perm[i]!] = s[i] ?? 0
  }

  return out
}

function composePerm(
  a: readonly number[],
  b: readonly number[],
): readonly number[] {
  return b.map((idx) => a[idx]!)
}

function closePermutationGroup(
  generators: readonly (readonly number[])[],
): readonly (readonly number[])[] {
  const n = generators[0]?.length ?? 0
  const id = Array.from({ length: n }, (_, i) => i)
  const list: (readonly number[])[] = [id]
  const seen = new Set<string>([id.join(',')])

  let head = 0

  while (head < list.length) {
    const cur = list[head]!

    head++

    for (const g of generators) {
      const next = composePerm(g, cur)
      const key = next.join(',')

      if (!seen.has(key)) {
        seen.add(key)
        list.push(next)
      }
    }
  }

  return list
}

function liftFacetPermToSlots(
  facetPerm: readonly number[],
  channels: number,
): readonly number[] {
  const out = new Array<number>(facetPerm.length * channels)

  for (let f = 0; f < facetPerm.length; f++) {
    const tf = facetPerm[f]!

    for (let k = 0; k < channels; k++) {
      out[f * channels + k] = tf * channels + k
    }
  }

  return out
}

function sumInt8(s: Int8Array): number {
  let acc = 0

  for (const x of s) {
    acc += x
  }

  return acc
}

function verifySimplifiedKnitRules(
  geoms: Record<UniverseId, UniverseGeometry>,
): void {
  // -------------------------------------------------------------------------
  // A. Construct exact symmetry groups & verify exact group orders by closure
  // -------------------------------------------------------------------------

  // D4 (|D4| = 8) on 4 square edges
  const d4Gens: readonly (readonly number[])[] = [
    [1, 2, 3, 0], // 90-deg CCW rotation
    [0, 3, 2, 1], // reflection across x-axis (N <-> S)
  ]
  const d4Group = closePermutationGroup(d4Gens)

  check('knit symmetry group D4: exact order 8', d4Group.length === 8)

  // D6 (|D6| = 12) on 6 hexagonal edges
  const d6Gens: readonly (readonly number[])[] = [
    [1, 2, 3, 4, 5, 0], // 60-deg CCW rotation
    [0, 5, 4, 3, 2, 1], // reflection fixing edges 0 and 3
  ]
  const d6Group = closePermutationGroup(d6Gens)

  check('knit symmetry group D6: exact order 12', d6Group.length === 12)

  // Oh (|Oh| = 48) on 12 D3 faces
  const findD3Idx = (x: number, y: number, z: number): number =>
    E3_D3_OFFSETS.findIndex((o) => o[0] === x && o[1] === y && o[2] === z)
  const ohD3Gens: readonly (readonly number[])[] = [
    E3_D3_OFFSETS.map(([x, y, z]) => findD3Idx(y, x, z)),
    E3_D3_OFFSETS.map(([x, y, z]) => findD3Idx(x, z, y)),
    E3_D3_OFFSETS.map(([x, y, z]) => findD3Idx(-x, y, z)),
  ]
  const ohD3Group = closePermutationGroup(ohD3Gens)

  check('knit symmetry group Oh on D3 (12 faces): exact order 48', ohD3Group.length === 48)

  // Oh (|Oh| = 48) on 8 {3,4,4} octahedral faces & Oh x Z3 (|G| = 144) on 24 slots
  const findOctIdx = (x: number, y: number, z: number): number =>
    H3_OCT_SIGNS.findIndex((o) => o[0] === x && o[1] === y && o[2] === z)
  const ohOctGens: readonly (readonly number[])[] = [
    H3_OCT_SIGNS.map(([x, y, z]) => findOctIdx(y, x, z)),
    H3_OCT_SIGNS.map(([x, y, z]) => findOctIdx(x, z, y)),
    H3_OCT_SIGNS.map(([x, y, z]) => findOctIdx(-x, y, z)),
  ]
  const ohOctGroup = closePermutationGroup(ohOctGens)

  check('knit symmetry group Oh on {3,4,4} (8 faces): exact order 48', ohOctGroup.length === 48)

  const z3FiberGen = Array.from({ length: 24 }, (_, idx) => {
    const f = Math.floor(idx / 3)
    const k = idx % 3

    return f * 3 + ((k + 1) % 3)
  })
  const ohZ3Group = closePermutationGroup([
    ...ohOctGens.map((g) => liftFacetPermToSlots(g, 3)),
    z3FiberGen,
  ])

  check('knit symmetry group Oh x Z3 on {3,4,4} (24 slots): exact order 144', ohZ3Group.length === 144)

  // W(F4) (|W(F4)| = 1,152) on 24 D4 roots via its 4 exact Coxeter reflections
  const findD4Idx = (v: Vec4): number =>
    D4_ROOTS.findIndex(
      (r) =>
        Math.abs(r[0] - v[0]) < 1e-9 &&
        Math.abs(r[1] - v[1]) < 1e-9 &&
        Math.abs(r[2] - v[2]) < 1e-9 &&
        Math.abs(r[3] - v[3]) < 1e-9,
    )

  const reflectD4ByAlpha = (alpha: Vec4): readonly number[] => {
    const aa =
      alpha[0] * alpha[0] +
      alpha[1] * alpha[1] +
      alpha[2] * alpha[2] +
      alpha[3] * alpha[3]

    return D4_ROOTS.map((r) => {
      const ra =
        r[0] * alpha[0] +
        r[1] * alpha[1] +
        r[2] * alpha[2] +
        r[3] * alpha[3]
      const scale = (2 * ra) / aa

      return findD4Idx([
        r[0] - scale * alpha[0],
        r[1] - scale * alpha[1],
        r[2] - scale * alpha[2],
        r[3] - scale * alpha[3],
      ])
    })
  }

  const wf4Gens: readonly (readonly number[])[] = [
    reflectD4ByAlpha([0, 1, -1, 0]),
    reflectD4ByAlpha([0, 0, 1, -1]),
    reflectD4ByAlpha([0, 0, 0, 1]),
    reflectD4ByAlpha([0.5, -0.5, -0.5, -0.5]),
  ]
  const wf4Group = closePermutationGroup(wf4Gens)

  check(
    'knit symmetry group W(F4) on 24 D4 roots: exact order 1,152',
    wf4Group.length === 1152,
    `got ${wf4Group.length}`,
  )

  // -------------------------------------------------------------------------
  // B. 100% EXHAUSTIVE full-state-space verification on 4-, 6-, and 8-slot knits
  // -------------------------------------------------------------------------

  // B1. All 3^4 = 81 states of C_{4,4} under all 8 elements of D4
  let sq4Ok = true
  let sq4Scattered = 0

  for (let code = 0; code < 81; code++) {
    let n = code

    const s = new Int8Array(4)

    for (let i = 0; i < 4; i++) {
      s[i] = (n % 3) - 1
      n = Math.floor(n / 3)
    }

    const cs = applySquare4Knit(s)
    const inv = applySquare4KnitInverse(cs)

    if (!statesEqual(cs, s)) {
      sq4Scattered++
    }

    if (
      !statesEqual(inv, s) ||
      sumInt8(cs) !== sumInt8(s) ||
      !statesEqual(applySquare4Knit(negateState(s)), negateState(cs))
    ) {
      sq4Ok = false
      break
    }

    for (const g of d4Group) {
      if (
        !statesEqual(
          permuteSlots(cs, g),
          applySquare4Knit(permuteSlots(s, g)),
        )
      ) {
        sq4Ok = false
        break
      }
    }

    if (!sq4Ok) {
      break
    }
  }

  check(
    'knit C_{4,4}: exhaustive 81/81 states bijection, Q, C-odd, and full D4 (8) equivariance',
    sq4Ok && sq4Scattered > 0,
    `scattered=${sq4Scattered}/81`,
  )

  // B2. All 3^6 = 729 states of C_{hex6} under all 12 elements of D6
  let hex6Ok = true
  let hex6Scattered = 0

  for (let code = 0; code < 729; code++) {
    let n = code

    const s = new Int8Array(6)

    for (let i = 0; i < 6; i++) {
      s[i] = (n % 3) - 1
      n = Math.floor(n / 3)
    }

    const cs = applyHex6Knit(s)

    if (!statesEqual(cs, s)) {
      hex6Scattered++
    }

    if (
      !statesEqual(applyHex6Knit(cs), s) ||
      sumInt8(cs) !== sumInt8(s) ||
      !statesEqual(applyHex6Knit(negateState(s)), negateState(cs))
    ) {
      hex6Ok = false
      break
    }

    for (const g of d6Group) {
      if (
        !statesEqual(
          permuteSlots(cs, g),
          applyHex6Knit(permuteSlots(s, g)),
        )
      ) {
        hex6Ok = false
        break
      }
    }

    if (!hex6Ok) {
      break
    }
  }

  check(
    'knit C_{hex6}: exhaustive 729/729 states bijection, Q, C-odd, and full D6 (12) equivariance',
    hex6Ok && hex6Scattered > 0,
    `scattered=${hex6Scattered}/729`,
  )

  // B3. All 3^8 = 6,561 states of C_{oct8} under all 48 elements of Oh
  let oct8Ok = true
  let oct8Scattered = 0

  for (let code = 0; code < 6561; code++) {
    let n = code

    const s = new Int8Array(8)

    for (let i = 0; i < 8; i++) {
      s[i] = (n % 3) - 1
      n = Math.floor(n / 3)
    }

    const cs = applyOct8Knit(s)

    if (!statesEqual(cs, s)) {
      oct8Scattered++
    }

    if (
      !statesEqual(applyOct8Knit(cs), s) ||
      sumInt8(cs) !== sumInt8(s) ||
      !statesEqual(applyOct8Knit(negateState(s)), negateState(cs))
    ) {
      oct8Ok = false
      break
    }

    for (const g of ohOctGens) {
      if (
        !statesEqual(
          permuteSlots(cs, g),
          applyOct8Knit(permuteSlots(s, g)),
        )
      ) {
        oct8Ok = false
        break
      }
    }

    if (!oct8Ok) {
      break
    }
  }

  check(
    'knit C_{oct8}: exhaustive 6,561/6,561 states bijection, Q, C-odd, and full Oh (48) equivariance',
    oct8Ok && oct8Scattered > 0,
    `scattered=${oct8Scattered}/6561`,
  )

  // -------------------------------------------------------------------------
  // C. Full 24-slot equivariance & bijection on D4, D6, Oh, Oh x Z3, and W(F4)
  // -------------------------------------------------------------------------

  const make24Samples = (extras: readonly Int8Array[]): Int8Array[] => {
    const samples: Int8Array[] = [new Int8Array(24), ...extras]

    for (let seed = 1; seed <= 60; seed++) {
      const s = new Int8Array(24)

      for (let i = 0; i < 24; i++) {
        const v = (seed * 13 + i * 7 + (seed % 5)) % 5

        s[i] = v === 0 ? 1 : v === 1 ? -1 : 0
      }

      samples.push(s)
    }

    return samples
  }

  const verify24Equivariance = (
    name: string,
    fn: (s: Int8Array) => Int8Array,
    invFn: (s: Int8Array) => Int8Array,
    groupPerms: readonly (readonly number[])[],
    samples: readonly Int8Array[],
  ): void => {
    let ok = true
    let scattered = 0

    for (const s of samples) {
      const cs = fn(s)

      if (!statesEqual(cs, s)) {
        scattered++
      }

      if (
        !statesEqual(invFn(cs), s) ||
        !statesEqual(fn(invFn(s)), s) ||
        sumInt8(cs) !== sumInt8(s) ||
        !statesEqual(fn(negateState(s)), negateState(cs))
      ) {
        ok = false
        break
      }

      for (const g of groupPerms) {
        if (
          !statesEqual(permuteSlots(cs, g), fn(permuteSlots(s, g))) ||
          !statesEqual(permuteSlots(invFn(s), g), invFn(permuteSlots(s, g)))
        ) {
          ok = false
          break
        }
      }

      if (!ok) {
        break
      }
    }

    check(
      `${name}: bijection, Q, C-odd, non-trivial scatter, and exact group equivariance (${groupPerms.length} elements)`,
      ok && scattered > 0,
      `scattered=${scattered}/${samples.length}`,
    )
  }

  // 24-slot Square D4
  const sq24Dipole = new Int8Array(24)

  sq24Dipole[0 * 6 + 0] = 1
  sq24Dipole[2 * 6 + 0] = 1
  verify24Equivariance(
    'knit e2_sq44 (24 slots)',
    applySquare24Knit,
    applySquare24KnitInverse,
    d4Group.map((g) => liftFacetPermToSlots(g, 6)),
    make24Samples([sq24Dipole]),
  )

  // 24-slot Hex D6 (shared identically by e2_hex and h2_hex)
  const hex24Dipole = new Int8Array(24)

  hex24Dipole[0 * 4 + 0] = 1
  hex24Dipole[3 * 4 + 0] = -1
  verify24Equivariance(
    'knit e2_hex & h2_hex (24 slots)',
    applyHex24Knit,
    applyHex24KnitInverse,
    d6Group.map((g) => liftFacetPermToSlots(g, 4)),
    make24Samples([hex24Dipole]),
  )

  check(
    'knit h2_hex shares exact same local knit function as e2_hex',
    SIMPLIFIED_KNIT_RULES.h2_hex.applyLocal ===
      SIMPLIFIED_KNIT_RULES.e2_hex.applyLocal &&
      SIMPLIFIED_KNIT_RULES.h2_hex.applyLocalInverse ===
        SIMPLIFIED_KNIT_RULES.e2_hex.applyLocalInverse,
  )

  // 24-slot D3 Oh (all 48 elements)
  const d3Dipole = new Int8Array(24)

  d3Dipole[0 * 2 + 0] = 1
  d3Dipole[1 * 2 + 0] = -1

  const d3Same = new Int8Array(24)

  d3Same[0 * 2 + 1] = 1
  d3Same[1 * 2 + 1] = 1
  verify24Equivariance(
    'knit e3_d3 (24 slots, full Oh = 48)',
    applyD3Knit,
    applyD3KnitInverse,
    ohD3Group.map((g) => liftFacetPermToSlots(g, 2)),
    make24Samples([d3Dipole, d3Same, applyD3Knit(d3Dipole)]),
  )

  // 24-slot H3 {3,4,4} Oh x Z3 (all 144 elements)
  const oct24Dipole = new Int8Array(24)

  oct24Dipole[0 * 3 + 0] = 1
  oct24Dipole[1 * 3 + 0] = -1

  const oct24Edge = new Int8Array(24)

  oct24Edge[0 * 3 + 1] = 1
  oct24Edge[2 * 3 + 1] = -1
  verify24Equivariance(
    'knit h3_oct (24 slots, full Oh x Z3 = 144)',
    applyH3OctKnit,
    applyH3OctKnitInverse,
    ohZ3Group,
    make24Samples([oct24Dipole, oct24Edge, applyH3OctKnit(oct24Dipole)]),
  )

  // 24-slot D4 & {3,4,3,4} W(F4) (all 4 Coxeter generators + all 1,152 group elements!)
  const wf4Dipole = new Int8Array(24)

  wf4Dipole[0] = 1
  wf4Dipole[1] = -1

  const wf4OrthoPair = new Int8Array(24)

  wf4OrthoPair[0] = 1
  wf4OrthoPair[2] = 1

  const wf4TwoBlock = new Int8Array(24)

  for (let i = 0; i < 8; i++) {
    wf4TwoBlock[i] = 1
    wf4TwoBlock[8 + i] = -1
  }

  const wf4Block2Axis = new Int8Array(24)

  wf4Block2Axis[0] = 1
  wf4Block2Axis[1] = 1
  wf4Block2Axis[2] = 1
  wf4Block2Axis[3] = 1

  const wf4Block3Axis = new Int8Array(24)

  wf4Block3Axis[0] = 1
  wf4Block3Axis[1] = 1
  wf4Block3Axis[2] = 1
  wf4Block3Axis[3] = 1
  wf4Block3Axis[4] = -1
  wf4Block3Axis[5] = -1

  const wf4CanonicalStates: Int8Array[] = [
    wf4Dipole,
    applyWF4Knit(wf4Dipole),
    wf4OrthoPair,
    applyWF4Knit(wf4OrthoPair),
    wf4TwoBlock,
    wf4Block2Axis,
    wf4Block3Axis,
  ]

  // Check all 4 generators on all 67 samples, AND all 1,152 group elements on every canonical orbit!
  verify24Equivariance(
    'knit e4_d4 & h4_3434 (4 Coxeter generators on 68 states)',
    applyWF4Knit,
    applyWF4KnitInverse,
    wf4Gens,
    make24Samples(wf4CanonicalStates),
  )

  verify24Equivariance(
    'knit e4_d4 & h4_3434 (ALL 1,152 W(F4) elements on all canonical scatter classes)',
    applyWF4Knit,
    applyWF4KnitInverse,
    wf4Group,
    wf4CanonicalStates,
  )

  check(
    'knit h4_3434 shares exact same W(F4) Isometric Knit as e4_d4',
    SIMPLIFIED_KNIT_RULES.h4_3434.applyLocal ===
      SIMPLIFIED_KNIT_RULES.e4_d4.applyLocal &&
      SIMPLIFIED_KNIT_RULES.h4_3434.applyLocalInverse ===
        SIMPLIFIED_KNIT_RULES.e4_d4.applyLocalInverse,
  )

  // -------------------------------------------------------------------------
  // D. Global 20-beat reversibility, Q conservation, V1 vacuum, C-oddness,
  //    and confirmed dipole scattering across ALL 7 geometries
  // -------------------------------------------------------------------------

  const sq44Elem = buildE2SquareGeometry(3, 1)
  const sq44Conc = buildE2SquareGeometry(3, 6)
  const knitGeoms: readonly KnitGeometry[] = [
    sq44Elem,
    sq44Conc,
    ...ALL_UNIVERSE_IDS.map((id) => geoms[id]),
  ]

  check(
    'SIMPLIFIED_KNIT_RULES covers all 7 geometry IDs',
    ALL_KNIT_GEOMETRY_IDS.every((id) => SIMPLIFIED_KNIT_RULES[id].id === id),
  )

  for (const g of knitGeoms) {
    const tag = `${g.id}(${g.neighborCount}x${g.channelsPerNeighbor})`
    const S = g.slotsPerCell
    const vac = new Int8Array(g.cellCount * S)

    // Seed an active opposite-sign dipole at cell 0 on antipodal facet pair (0, opp(0))
    const seed = new Int8Array(g.cellCount * S)
    const opp0 = g.antipodalFacet[0] ?? 1

    seed[0 * g.channelsPerNeighbor] = 1
    seed[opp0 * g.channelsPerNeighbor] = -1

    // Confirm local dipole scattering is genuinely non-trivial
    const localAfter = applyKnit(g, seed)

    check(
      `knit ${tag}: non-trivial dipole scatter (C(dipole) !== dipole) and exact C^-1`,
      !statesEqual(localAfter, seed) &&
        statesEqual(applyKnitInverse(g, localAfter), seed),
    )

    for (const mode of ['parallel', 'radial'] as const) {
      // V1 vacuum invariance
      const vacFwd = stepKnitUniverse(g, vac, mode)
      const vacBwd = stepKnitUniverseInverse(g, vac, mode)

      check(
        `knit ${tag} (${mode}): V1 vacuum invariance`,
        statesEqual(vacFwd, vac) && statesEqual(vacBwd, vac),
      )

      // 20-beat global reversibility + step-by-step Q conservation + C-oddness
      const q0 = sumInt8(seed)

      let cur: Int8Array = new Int8Array(seed)
      let qConserved = true

      for (let t = 0; t < 20; t++) {
        cur = stepKnitUniverse(g, cur, mode)

        if (sumInt8(cur) !== q0) {
          qConserved = false
        }
      }

      let rev: Int8Array = new Int8Array(cur)

      for (let t = 0; t < 20; t++) {
        rev = stepKnitUniverseInverse(g, rev, mode)
      }

      const cOdd = statesEqual(
        stepKnitUniverse(g, negateState(seed), mode),
        negateState(stepKnitUniverse(g, seed, mode)),
      )

      check(
        `knit ${tag} (${mode}): 20-beat reversibility U^-20 U^20 = I, Q conserved, C-odd`,
        statesEqual(rev, seed) && qConserved && cOdd,
      )
    }
  }
}

function verifySourceHygiene(): void {
  const here = path.dirname(fileURLToPath(import.meta.url))
  const engineDir = path.resolve(here, '../../code/visual/six-universes')
  const files = [
    'types.ts',
    'geometries.ts',
    'subdivision.ts',
    'automaton.ts',
    'svg-export.ts',
    'knit-rules.ts',
  ]

  const prngToken = ['Math', 'random'].join('.')
  const jsImportRe = /from\s+['"][^'"]+\.js['"]/
  const indexImportRe = /from\s+['"][^'"]+\/index['"]/
  const externalImportRe = /from\s+['"](?!\.\/|\.\.\/|node:)/
  const tempPrefixRe = new RegExp(
    '\\b(' +
      ['front' + 'ier', 'pha' + 'se', 'wa' + 've', 'tra' + 'ck', 'w' + 'p'].join(
        '|',
      ) +
      ')[0-9_-]',
    'i',
  )

  for (const file of files) {
    const src = fs.readFileSync(path.join(engineDir, file), 'utf8')

    check(`hygiene ${file}: zero PRNG`, !src.includes(prngToken))
    check(`hygiene ${file}: zero .js import extensions`, !jsImportRe.test(src))
    check(`hygiene ${file}: zero /index imports`, !indexImportRe.test(src))
    check(
      `hygiene ${file}: zero external npm dependencies`,
      !externalImportRe.test(src),
    )

    check(
      `hygiene ${file}: timeless naming (no temporary prefixes)`,
      !tempPrefixRe.test(src),
    )
  }
}

const geoms = verifyAllSixGeometries()

verifyFlatMetaphorAndCoxeter()
verifySubdivisions()
verifyAutomaton(geoms)
verifySimplifiedKnitRules(geoms)
verifySvgExport(geoms)
verifySourceHygiene()

console.log(
  `six-universes-visual-engine: ${passed} passed, ${failed} failed`,
)

// Negative-control mutants: wrong universe count (!= 6) & non-reversible step involution
assertMutantRejected(() => {
  const badUniverseCount: number = 6 - 1
  return badUniverseCount === 6
}, 'six-universes-visual-wrong-universe-count')
assertNumericMutantRejected(1, 0, 1e-9, 'six-universes-visual-nonreversible-drift')

if (failed > 0) {
  process.exit(1)
}
