import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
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
  H2_CIRCUMRADIUS_POINCARE,
  H3_OCT_SIGNS,
  hyperbolicCircleInvert,
  kleinToPoincare2D,
  mobiusTranslate,
  poincareToKlein2D,
  projectD4CoxeterPlane,
  rotate4D,
  slice24CellAtW,
} from '../../code/visual/six-universes/geometries'
import {
  buildCellSubdivision,
  polygonArea2D,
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
    console.error(`FAIL: ${name}${detail !== undefined ? ` — ${detail}` : ''}`)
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

  // E3 D3 equal-volume radius 2^(-1/3)
  const e3EqVol = buildCellSubdivision('e3_d3', { spacing: 'equal_measure' })

  check(
    'subdivision e3_d3 (equal_measure): split radius === 2^(-1/3)',
    approxEq(e3EqVol.regions[0]?.outerRadius ?? 0, Math.cbrt(0.5), 1e-12) &&
      e3EqVol.regions.filter((r) => r.holeVertices !== undefined).length === 12,
  )

  // H3 {3,4,4} concentric triangular rings
  const h3Sub = buildCellSubdivision('h3_oct', { spacing: 'equal_radial' })

  check(
    'subdivision h3_oct: 8 inner triangles + 16 concentric triangular rings',
    h3Sub.regions.filter((r) => r.holeVertices === undefined).length === 8 &&
      h3Sub.regions.filter((r) => r.holeVertices !== undefined).length === 16,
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
verifySvgExport(geoms)
verifySourceHygiene()

console.log(
  `six-universes-visual-engine: ${passed} passed, ${failed} failed`,
)

if (failed > 0) {
  process.exit(1)
}
