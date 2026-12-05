export type Valence = -1 | 0 | 1

export type UniverseId =
  | 'e2_hex'
  | 'h2_hex'
  | 'e3_d3'
  | 'h3_oct'
  | 'e4_d4'
  | 'h4_3434'

export type GeometryId = UniverseId | 'bipartite_24_square'

export type Dimension = 2 | 3 | 4

export type Curvature = 0 | -1

export type PropagationMode = 'parallel' | 'radial'

export type SubdivisionSpacing = 'equal_radial' | 'equal_measure'

export const SLOTS_PER_CELL = 24 as const

export const DARK_INSTRUMENT_PALETTE = {
  ground: '#121215',
  surface: '#18181b',
  neutral: '#27272a',
  hairline: '#3f3f46',
  subtleLink: '#52525b',
  positive: '#8b5cf6',
  negative: '#f43f5e',
  balance: '#10b981',
  ink: '#e4e4e7',
  mutedInk: '#a1a1aa',
} as const

export type Vec2 = readonly [number, number]
export type Vec3 = readonly [number, number, number]
export type Vec4 = readonly [number, number, number, number]
export type Vec5 = readonly [number, number, number, number, number]
export type PointND = readonly number[]

export type Rotation4D = {
  readonly xy: number
  readonly xz: number
  readonly xw: number
  readonly yz: number
  readonly yw: number
  readonly zw: number
}

export const IDENTITY_ROTATION_4D: Rotation4D = {
  xy: 0,
  xz: 0,
  xw: 0,
  yz: 0,
  yw: 0,
  zw: 0,
}

export type GeometryGraph = {
  readonly id: GeometryId
  readonly label: string
  readonly schlafli: string
  readonly dimension: Dimension
  readonly curvature: Curvature
  readonly neighborCount: number
  readonly channelsPerNeighbor: number
  readonly slotsPerCell: 24
  readonly bipartite: boolean
  readonly cellCount: number
  readonly neighbor: (cell: number, facet: number) => number
  readonly reciprocalFacet: (cell: number, facet: number) => number
  readonly reciprocalChannel: (
    cell: number,
    facet: number,
    channel: number,
  ) => number
  readonly neighborTable: Int32Array
  readonly reciprocalFacetTable: Int32Array
  readonly reciprocalChannelTable: Int32Array
  readonly centers: readonly PointND[]
  readonly facetDirections: readonly PointND[]
  readonly antipodalFacet: readonly number[]
  readonly shellOf: Int32Array
  readonly shellCounts: readonly number[]
  readonly lorentzFrames?: readonly Float64Array[]
}

export type UniverseGeometry = {
  readonly id: UniverseId
} & GeometryGraph

export type Bipartite24SquareGeometry = {
  readonly id: 'bipartite_24_square'
  readonly latticeCoords: readonly Vec2[]
} & GeometryGraph

export type SubdividedRegion = {
  readonly slot: number
  readonly facet: number
  readonly channel: number
  readonly kind:
    | 'polygon2d'
    | 'polygon3d'
    | 'pyramid4d'
    | 'slice_polygon3d'
  readonly vertices: readonly PointND[]
  readonly holeVertices?: readonly PointND[]
  readonly coxeterVertices?: readonly Vec2[]
  readonly centroid: PointND
  readonly innerRadius: number
  readonly outerRadius: number
  readonly normal?: PointND
}

export type CellSubdivision = {
  readonly universeId: UniverseId
  readonly spacing: SubdivisionSpacing
  readonly regions: readonly SubdividedRegion[]
}

export type PolyhedronSlice3D = {
  readonly w: number
  readonly vertices: readonly Vec3[]
  readonly faces: readonly (readonly number[])[]
  readonly faceNormals: readonly Vec3[]
  readonly facetIndices: readonly number[]
}

export type MacroscopicObservables = {
  readonly cellCount: number
  readonly dimension: Dimension
  readonly netValence: Int32Array
  readonly activity: Uint8Array
  readonly directionalMoment: Float64Array
  readonly totalNetValence: number
  readonly totalActivity: number
}

export type AutomatonOptions = {
  readonly propagationMode?: PropagationMode
}

export type SvgRenderMode = 'subdivision' | 'active_surface' | 'w_slice'

export type SvgRenderOptions = {
  readonly width?: number
  readonly height?: number
  readonly mode?: SvgRenderMode
  readonly spacing?: SubdivisionSpacing
  readonly wSlice?: number
  readonly rotation4D?: Rotation4D
  readonly explosionScale?: number
  readonly showAdjacencyLinks?: boolean
  readonly showBalanceRing?: boolean
  readonly mobiusCenter?: Vec2
  readonly cameraYaw?: number
  readonly cameraPitch?: number
  readonly maxShell?: number
}
