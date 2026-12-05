import { AutomatonState, computeObservables } from './automaton'
import {
  mobiusTranslate,
  rotate4D,
  slice24CellAtW,
  sliceHyperbolic24CellAtW,
} from './geometries'
import {
  buildCellSubdivision,
  buildH2LocalKleinRegions,
  projectH2LocalKleinToPoincare,
  projectH3LocalKleinToGlobalKlein,
} from './subdivision'
import {
  DARK_INSTRUMENT_PALETTE,
  IDENTITY_ROTATION_4D,
  PointND,
  PolyhedronSlice3D,
  SLOTS_PER_CELL,
  SvgRenderMode,
  SvgRenderOptions,
  UniverseGeometry,
  Vec2,
  Vec3,
  Vec4,
} from './types'

function fmt(n: number): string {
  const clean = Math.abs(n) < 1e-9 ? 0 : n

  return clean.toFixed(2)
}

function valenceFill(valence: number, mode: SvgRenderMode): string | null {
  if (valence > 0) {return DARK_INSTRUMENT_PALETTE.positive}

  if (valence < 0) {return DARK_INSTRUMENT_PALETTE.negative}

  if (mode === 'active_surface') {return null}

  return DARK_INSTRUMENT_PALETTE.surface
}

function polygonPathD(
  outer: readonly Vec2[],
  hole?: readonly Vec2[],
): string {
  if (outer.length < 3) {return ''}

  const encodeRing = (pts: readonly Vec2[]): string => {
    const parts: string[] = []

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]

      if (p === undefined) {continue}

      parts.push(`${i === 0 ? 'M' : 'L'}${fmt(p[0])} ${fmt(p[1])}`)
    }

    parts.push('Z')

    return parts.join(' ')
  }

  if (hole !== undefined && hole.length >= 3) {
    return `${encodeRing(outer)} ${encodeRing(hole)}`
  }

  return encodeRing(outer)
}

function circleArcPathD(cx: number, cy: number, r: number): string {
  return `M${fmt(cx + r)} ${fmt(cy)} A${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(cx - r)} ${fmt(cy)} A${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(cx + r)} ${fmt(cy)} Z`
}

function project3DToScreen(
  p: Vec3,
  yaw: number,
  pitch: number,
  scale: number,
  cx: number,
  cy: number,
): { readonly screen: Vec2; readonly depth: number } {
  const cyaw = Math.cos(yaw)
  const syaw = Math.sin(yaw)
  const cpitch = Math.cos(pitch)
  const spitch = Math.sin(pitch)

  // Rotate around Y (yaw) then X (pitch)
  const x1 = cyaw * p[0] + syaw * p[2]
  const z1 = -syaw * p[0] + cyaw * p[2]
  const y2 = cpitch * p[1] - spitch * z1
  const z2 = spitch * p[1] + cpitch * z1

  // Gentle perspective projection
  const cameraDist = 7.5
  const persp = cameraDist / Math.max(1.2, cameraDist - z2)

  return {
    screen: [cx + x1 * scale * persp, cy - y2 * scale * persp],
    depth: z2,
  }
}

function renderE2HexElements(
  geom: UniverseGeometry,
  state: AutomatonState,
  opts: Required<
    Pick<
      SvgRenderOptions,
      'width' | 'height' | 'mode' | 'spacing' | 'explosionScale' | 'maxShell'
    >
  >,
): string[] {
  const sub = buildCellSubdivision('e2_hex', { spacing: opts.spacing })

  let maxCoord = 1.2

  for (let c = 0; c < geom.cellCount; c++) {
    if ((geom.shellOf[c] ?? 0) > opts.maxShell) {
      continue
    }

    const ctr = geom.centers[c] ?? [0, 0]
    const r = Math.hypot(ctr[0] ?? 0, ctr[1] ?? 0) + 1.0

    if (r > maxCoord) {
      maxCoord = r
    }
  }

  const cx = opts.width * 0.5
  const cy = opts.height * 0.5
  const scale = (Math.min(opts.width, opts.height) * 0.44) / maxCoord
  const s = opts.explosionScale

  const elements: string[] = []

  for (let c = 0; c < geom.cellCount; c++) {
    if ((geom.shellOf[c] ?? 0) > opts.maxShell) {
      continue
    }

    const center = geom.centers[c] ?? [0, 0]
    const base = c * SLOTS_PER_CELL

    for (const reg of sub.regions) {
      const v = state[base + reg.slot] ?? 0
      const fill = valenceFill(v, opts.mode)

      if (fill === null) {continue}

      const pts: Vec2[] = reg.vertices.map((pt) => [
        cx + ((center[0] ?? 0) + (pt[0] ?? 0) * s) * scale,
        cy - ((center[1] ?? 0) + (pt[1] ?? 0) * s) * scale,
      ])
      const stroke =
        v === 0
          ? DARK_INSTRUMENT_PALETTE.hairline
          : DARK_INSTRUMENT_PALETTE.ground

      elements.push(
        `<path d="${polygonPathD(pts)}" fill="${fill}" stroke="${stroke}" stroke-width="0.65"/>`,
      )
    }
  }

  return elements
}

function renderH2HexElements(
  geom: UniverseGeometry,
  state: AutomatonState,
  opts: Required<
    Pick<
      SvgRenderOptions,
      | 'width'
      | 'height'
      | 'mode'
      | 'spacing'
      | 'explosionScale'
      | 'mobiusCenter'
      | 'maxShell'
    >
  >,
): string[] {
  const kleinRegions = buildH2LocalKleinRegions(opts.spacing)
  const cx = opts.width * 0.5
  const cy = opts.height * 0.5
  const diskR = Math.min(opts.width, opts.height) * 0.44
  const s = opts.explosionScale
  const mob = opts.mobiusCenter
  const hasMobius = mob[0] !== 0 || mob[1] !== 0

  const elements: string[] = []

  elements.push(
    `<path d="${circleArcPathD(cx, cy, diskR)}" fill="${DARK_INSTRUMENT_PALETTE.surface}" stroke="${DARK_INSTRUMENT_PALETTE.hairline}" stroke-width="1.1"/>`,
  )

  for (let c = 0; c < geom.cellCount; c++) {
    if ((geom.shellOf[c] ?? 0) > opts.maxShell) {
      continue
    }

    const frame = geom.lorentzFrames?.[c]

    if (frame === undefined) {continue}

    const base = c * SLOTS_PER_CELL

    for (let slot = 0; slot < SLOTS_PER_CELL; slot++) {
      const v = state[base + slot] ?? 0
      const fill = valenceFill(v, opts.mode)

      if (fill === null) {continue}

      const kPoly = kleinRegions[slot]

      if (kPoly === undefined || kPoly.length < 3) {continue}

      const pts: Vec2[] = []
      const n = kPoly.length

      for (let i = 0; i < n; i++) {
        const a = kPoly[i]!
        const b = kPoly[(i + 1) % n]!

        for (let step = 0; step < 3; step++) {
          const t = step / 3
          const localK: Vec2 = [
            (a[0] + (b[0] - a[0]) * t) * s,
            (a[1] + (b[1] - a[1]) * t) * s,
          ]

          let p = projectH2LocalKleinToPoincare(frame, localK)

          if (hasMobius) {
            p = mobiusTranslate(p, mob)
          }

          pts.push([cx + p[0] * diskR, cy - p[1] * diskR])
        }
      }

      const stroke =
        v === 0
          ? DARK_INSTRUMENT_PALETTE.hairline
          : DARK_INSTRUMENT_PALETTE.ground

      elements.push(
        `<path d="${polygonPathD(pts)}" fill="${fill}" stroke="${stroke}" stroke-width="0.5"/>`,
      )
    }
  }

  return elements
}

type ProjectedPoly = {
  readonly depth: number
  readonly d: string
  readonly fill: string
  readonly stroke: string
  readonly evenOdd: boolean
}

function render3DPolyhedralElements(
  geom: UniverseGeometry,
  state: AutomatonState,
  opts: Required<
    Pick<
      SvgRenderOptions,
      | 'width'
      | 'height'
      | 'mode'
      | 'spacing'
      | 'explosionScale'
      | 'showAdjacencyLinks'
      | 'cameraYaw'
      | 'cameraPitch'
      | 'maxShell'
    >
  >,
): string[] {
  const isHyperbolic = geom.id === 'h3_oct'
  const sub = buildCellSubdivision(geom.id, { spacing: opts.spacing })
  const cx = opts.width * 0.5
  const cy = opts.height * 0.5
  const s = opts.explosionScale

  let maxCoord = isHyperbolic ? 1.0 : 1.5

  if (!isHyperbolic) {
    for (let c = 0; c < geom.cellCount; c++) {
      if ((geom.shellOf[c] ?? 0) > opts.maxShell) {continue}

      const ctr = geom.centers[c] ?? [0, 0, 0]
      const r = Math.hypot(ctr[0] ?? 0, ctr[1] ?? 0, ctr[2] ?? 0) + 1.0

      if (r > maxCoord) {maxCoord = r}
    }
  }

  const scale = (Math.min(opts.width, opts.height) * 0.41) / maxCoord
  const elements: string[] = []

  if (isHyperbolic) {
    elements.push(
      `<path d="${circleArcPathD(cx, cy, scale)}" fill="none" stroke="${DARK_INSTRUMENT_PALETTE.hairline}" stroke-width="0.9" stroke-dasharray="3 3"/>`,
    )
  }

  // Optional faint dotted face-to-face adjacency links for exploded view
  if (opts.showAdjacencyLinks) {
    for (let c = 0; c < geom.cellCount; c++) {
      if ((geom.shellOf[c] ?? 0) > opts.maxShell) {continue}

      const cA = geom.centers[c] ?? [0, 0, 0]
      const pA = project3DToScreen(
        [cA[0] ?? 0, cA[1] ?? 0, cA[2] ?? 0],
        opts.cameraYaw,
        opts.cameraPitch,
        scale,
        cx,
        cy,
      )

      for (let f = 0; f < geom.neighborCount; f++) {
        const nb = geom.neighbor(c, f)

        if (nb <= c || (geom.shellOf[nb] ?? 0) > opts.maxShell) {continue}

        const cB = geom.centers[nb] ?? [0, 0, 0]
        const pB = project3DToScreen(
          [cB[0] ?? 0, cB[1] ?? 0, cB[2] ?? 0],
          opts.cameraYaw,
          opts.cameraPitch,
          scale,
          cx,
          cy,
        )

        elements.push(
          `<line x1="${fmt(pA.screen[0])}" y1="${fmt(pA.screen[1])}" x2="${fmt(pB.screen[0])}" y2="${fmt(pB.screen[1])}" stroke="${DARK_INSTRUMENT_PALETTE.subtleLink}" stroke-width="0.65" stroke-opacity="0.16" stroke-dasharray="2 3"/>`,
        )
      }
    }
  }

  const polys: ProjectedPoly[] = []

  const transformPoint = (cell: number, pt: PointND): Vec3 => {
    const lx = (pt[0] ?? 0) * s
    const ly = (pt[1] ?? 0) * s
    const lz = (pt[2] ?? 0) * s

    if (isHyperbolic) {
      const frame = geom.lorentzFrames?.[cell]

      if (frame !== undefined) {
        return projectH3LocalKleinToGlobalKlein(frame, [lx, ly, lz])
      }
    }

    const ctr = geom.centers[cell] ?? [0, 0, 0]

    return [(ctr[0] ?? 0) + lx, (ctr[1] ?? 0) + ly, (ctr[2] ?? 0) + lz]
  }

  for (let c = 0; c < geom.cellCount; c++) {
    if ((geom.shellOf[c] ?? 0) > opts.maxShell) {continue}

    const base = c * SLOTS_PER_CELL

    for (const reg of sub.regions) {
      const v = state[base + reg.slot] ?? 0
      const fill = valenceFill(v, opts.mode)

      if (fill === null) {continue}

      let depthAcc = 0

      const outerScreen: Vec2[] = reg.vertices.map((pt) => {
        const proj = project3DToScreen(
          transformPoint(c, pt),
          opts.cameraYaw,
          opts.cameraPitch,
          scale,
          cx,
          cy,
        )

        depthAcc += proj.depth

        return proj.screen
      })
      const holeScreen: Vec2[] | undefined =
        reg.holeVertices !== undefined
          ? reg.holeVertices.map(
              (pt) =>
                project3DToScreen(
                  transformPoint(c, pt),
                  opts.cameraYaw,
                  opts.cameraPitch,
                  scale,
                  cx,
                  cy,
                ).screen,
            )
          : undefined

      const avgDepth =
        outerScreen.length > 0 ? depthAcc / outerScreen.length : 0
      const stroke =
        v === 0
          ? DARK_INSTRUMENT_PALETTE.hairline
          : DARK_INSTRUMENT_PALETTE.ground

      polys.push({
        depth: avgDepth,
        d: polygonPathD(outerScreen, holeScreen),
        fill,
        stroke,
        evenOdd: holeScreen !== undefined,
      })
    }
  }

  // Deterministic back-to-front painter's order
  polys.sort((a, b) => a.depth - b.depth)

  for (const poly of polys) {
    const rule = poly.evenOdd ? ' fill-rule="evenodd"' : ''

    elements.push(
      `<path d="${poly.d}" fill="${poly.fill}"${rule} stroke="${poly.stroke}" stroke-width="0.55"/>`,
    )
  }

  return elements
}

function render4DElements(
  geom: UniverseGeometry,
  state: AutomatonState,
  opts: Required<
    Pick<
      SvgRenderOptions,
      | 'width'
      | 'height'
      | 'mode'
      | 'spacing'
      | 'wSlice'
      | 'rotation4D'
      | 'explosionScale'
      | 'cameraYaw'
      | 'cameraPitch'
      | 'maxShell'
    >
  >,
): string[] {
  const cx = opts.width * 0.5
  const cy = opts.height * 0.5

  if (opts.mode === 'subdivision') {
    // Exact 2D double 12-gon Coxeter concentric 24-region inspection view
    const sub = buildCellSubdivision(geom.id, {
      spacing: opts.spacing,
      wSlice: opts.wSlice,
      rotation4D: opts.rotation4D,
    })
    const radius = Math.min(opts.width, opts.height) * 0.42
    const elements: string[] = []

    elements.push(
      `<path d="${circleArcPathD(cx, cy, radius)}" fill="none" stroke="${DARK_INSTRUMENT_PALETTE.hairline}" stroke-width="0.9"/>`,
    )

    for (const reg of sub.regions) {
      const v = state[reg.slot] ?? 0
      const fill = valenceFill(v, opts.mode)

      if (fill === null || reg.coxeterVertices === undefined) {continue}

      const pts: Vec2[] = reg.coxeterVertices.map((p) => [
        cx + p[0] * radius,
        cy - p[1] * radius,
      ])
      const stroke =
        v === 0
          ? DARK_INSTRUMENT_PALETTE.hairline
          : DARK_INSTRUMENT_PALETTE.ground

      elements.push(
        `<path d="${polygonPathD(pts)}" fill="${fill}" stroke="${stroke}" stroke-width="0.75"/>`,
      )
    }

    return elements
  }

  // Exact moving w-hyperplane 3D cross-section across cells in shell <= maxShell
  const isHyperbolic = geom.id === 'h4_3434'
  const elements: string[] = []
  const polys: ProjectedPoly[] = []
  const scale = Math.min(opts.width, opts.height) * (isHyperbolic ? 0.42 : 0.22)
  const s = opts.explosionScale

  if (isHyperbolic) {
    const ballR = Math.sqrt(Math.max(0, 1 - opts.wSlice * opts.wSlice))

    if (ballR > 1e-6) {
      elements.push(
        `<path d="${circleArcPathD(cx, cy, scale * ballR)}" fill="none" stroke="${DARK_INSTRUMENT_PALETTE.hairline}" stroke-width="0.9" stroke-dasharray="3 3"/>`,
      )
    }
  }

  for (let c = 0; c < geom.cellCount; c++) {
    if ((geom.shellOf[c] ?? 0) > opts.maxShell) {
      continue
    }

    const ctr = geom.centers[c] ?? [0, 0, 0, 0]
    const center4: Vec4 = [
      ctr[0] ?? 0,
      ctr[1] ?? 0,
      ctr[2] ?? 0,
      ctr[3] ?? 0,
    ]

    let slice: PolyhedronSlice3D

    if (isHyperbolic) {
      const frame = geom.lorentzFrames?.[c]

      if (frame === undefined) {
        continue
      }

      slice = sliceHyperbolic24CellAtW(frame, opts.wSlice, opts.rotation4D)
    } else {
      slice = slice24CellAtW(opts.wSlice, opts.rotation4D, center4)
    }

    if (slice.faces.length === 0) {
      continue
    }

    const rotCenter = rotate4D(center4, opts.rotation4D)
    const base = c * SLOTS_PER_CELL

    for (let fi = 0; fi < slice.faces.length; fi++) {
      const faceVerts = slice.faces[fi]
      const facetIdx = slice.facetIndices[fi]

      if (faceVerts === undefined || facetIdx === undefined) {
        continue
      }

      const v = state[base + facetIdx] ?? 0
      const fill = valenceFill(v, opts.mode)

      if (fill === null) {
        continue
      }

      let depthAcc = 0

      const screenPts: Vec2[] = []

      for (const vIdx of faceVerts) {
        const pt = slice.vertices[vIdx]

        if (pt === undefined) {
          continue
        }

        // Apply optional exploded linear scaling around rotated cell center
        const scaled: Vec3 = [
          rotCenter[0] + (pt[0] - rotCenter[0]) * s,
          rotCenter[1] + (pt[1] - rotCenter[1]) * s,
          rotCenter[2] + (pt[2] - rotCenter[2]) * s,
        ]
        const proj = project3DToScreen(
          scaled,
          opts.cameraYaw,
          opts.cameraPitch,
          scale,
          cx,
          cy,
        )

        depthAcc += proj.depth
        screenPts.push(proj.screen)
      }

      if (screenPts.length < 3) {
        continue
      }

      const stroke =
        v === 0
          ? DARK_INSTRUMENT_PALETTE.hairline
          : DARK_INSTRUMENT_PALETTE.ground

      polys.push({
        depth: depthAcc / screenPts.length,
        d: polygonPathD(screenPts),
        fill,
        stroke,
        evenOdd: false,
      })
    }
  }

  polys.sort((a, b) => a.depth - b.depth)

  for (const poly of polys) {
    elements.push(
      `<path d="${poly.d}" fill="${poly.fill}" stroke="${poly.stroke}" stroke-width="0.65"/>`,
    )
  }

  return elements
}

/**
 * Pure-TypeScript deterministic Dark-Instrument SVG renderer for all 6 universes.
 * Zero external dependencies, zero gradients, zero floating dot glyphs.
 */
export function renderUniverseSvg(
  geom: UniverseGeometry,
  state: AutomatonState,
  options?: SvgRenderOptions,
): string {
  const width = options?.width ?? 640
  const height = options?.height ?? 640
  const mode: SvgRenderMode =
    options?.mode ?? (geom.dimension === 4 ? 'w_slice' : 'subdivision')
  const spacing = options?.spacing ?? 'equal_radial'
  const wSlice = options?.wSlice ?? 0
  const rotation4D = options?.rotation4D ?? IDENTITY_ROTATION_4D
  const explosionScale =
    options?.explosionScale ?? (geom.dimension >= 3 ? 0.85 : 1.0)
  const showAdjacencyLinks =
    options?.showAdjacencyLinks ?? (geom.dimension === 3 && explosionScale < 0.99)
  const showBalanceRing = options?.showBalanceRing ?? true
  const mobiusCenter = options?.mobiusCenter ?? [0, 0]
  const cameraYaw = options?.cameraYaw ?? 0.62
  const cameraPitch = options?.cameraPitch ?? 0.44
  const maxShell = options?.maxShell ?? (geom.dimension >= 3 ? 1 : 2)

  const obs = computeObservables(geom, state)

  let bodyElements: string[]

  if (geom.id === 'e2_hex') {
    bodyElements = renderE2HexElements(geom, state, {
      width,
      height,
      mode,
      spacing,
      explosionScale,
      maxShell,
    })
  } else if (geom.id === 'h2_hex') {
    bodyElements = renderH2HexElements(geom, state, {
      width,
      height,
      mode,
      spacing,
      explosionScale,
      mobiusCenter,
      maxShell,
    })
  } else if (geom.id === 'e3_d3' || geom.id === 'h3_oct') {
    bodyElements = render3DPolyhedralElements(geom, state, {
      width,
      height,
      mode,
      spacing,
      explosionScale,
      showAdjacencyLinks,
      cameraYaw,
      cameraPitch,
      maxShell,
    })
  } else {
    bodyElements = render4DElements(geom, state, {
      width,
      height,
      mode,
      spacing,
      wSlice,
      rotation4D,
      explosionScale,
      cameraYaw,
      cameraPitch,
      maxShell,
    })
  }

  const lines: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" data-universe="${geom.id}" data-mode="${mode}" data-net-valence="${obs.totalNetValence}" data-activity="${obs.totalActivity}">`,
    `  <rect x="0" y="0" width="${width}" height="${height}" fill="${DARK_INSTRUMENT_PALETTE.ground}"/>`,
  ]

  // Emerald balance / reversal hairline frame accent
  if (showBalanceRing) {
    const balanceOpacity = obs.totalNetValence === 0 ? '0.85' : '0.35'

    lines.push(
      `  <rect x="8" y="8" width="${width - 16}" height="${height - 16}" fill="none" stroke="${DARK_INSTRUMENT_PALETTE.balance}" stroke-width="1" stroke-opacity="${balanceOpacity}"/>`,
    )
  }

  for (const el of bodyElements) {
    lines.push(`  ${el}`)
  }

  lines.push('</svg>')

  return lines.join('\n')
}
