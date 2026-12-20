// =================================================================================================
// FIVE-DIMENSIONAL {3, 3, 3, 4, 3} CLOSED CONGRUENCE QUOTIENT TOWER, EXACT CURVED AdS_5 TWO-FORM
// HODGE-STAR CALIBRATION, AND DYNAMICALLY GAUGED CHIRAL 16_L ORBIFOLD SLAB WITH Spin(7) GAPPING
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript (--strict --noUncheckedIndexedAccess).
// Strictly deterministic: zero ambient random generator calls. All algebraic, geometric, cohomological,
// quadrature, and mean-field calculations use zero random streams. Lattice Monte Carlo sweeps and
// disordered Spin(7) rotor ensembles use an explicit fixed-seed 64-bit SplitMix64 stream for 100%
// bit-reproducible trajectories across runs.
//
// Part 1: Closed {3, 3, 3, 4, 3} Congruence Quotient Tower (Q_2 -> V_4 -> Q_3^(192) -> Q_3^(384))
//   - Exact GL(6, Z) Coxeter reflection group [3, 3, 3, 4, 3] (signature (5, 1), det = -4),
//     exact W(B_5) (order 3,840), 32 facet reflections, 80 ridge triangle pairs (<n_a, n_b> = +2),
//     and 160 orthogonal facet pairs (<n_a, n_b> = 0) forming 40 equatorial octahedral 4-cycles/cell.
//   - Exact mod-2 frame quotient Q_2 (48 cells), mod-4 center congruence quotient V_4 (96 cells),
//     exact H^1(V_4, Z_2) basis (dimension 16, flat on both all 2,560 triangles and all 3,840
//     octahedral squares), and exhaustive search over all 65,535 nonzero cocycles identifying the
//     exact 16 full-killer cocycles that eliminate 512/512 (100%) of V_4's spurious non-ridge
//     3-cycles.
//   - Explicit construction of clean 32-regular closed covering manifolds Q_3^(192) (192 cells,
//     3,072 links, 5,120 triangles, 7,680 squares, 0 spurious triangles) and Q_3^(384) (384 cells,
//     6,144 links, 10,240 triangles, 15,360 squares, 0 spurious triangles, dual diameter 4).
//   - Exact S_3 global 3-coloring verification and sparse modular F_p boundary rank computation
//     confirming b_1^(3) grows logarithmically (0 -> 16 -> 20 -> 24) while pure octahedral 4-cycle
//     b_1^(4) grows linearly with volume (46 -> 142 -> 250 -> 454, exact extensive lower bound
//     b_1^(4) - b_1^(3) >= V - 2 from alternating color-signed 1-cochains on bipartite 2-color
//     octahedral subgraphs).
//   - Matched deterministic SU(2) and SU(3) Cabibbo-Marinari plaquette-action scans across the
//     volume tower paired with exact analytical strong-coupling, weak-coupling equipartition, and
//     5-plaquette mean-field diagnostics.
//
// Part 2: Exact Curved-Geodesic AdS_5 Riemannian 2-Form Inner Product & Hodge-Star Calibration
//   - Exact Klein-ball hyperbolic metric g_{ij}(x) = delta_{ij}/(1 - |x|^2) + x_i x_j/(1 - |x|^2)^2,
//     inverse metric g^{ij}(x) = (1 - |x|^2)(delta^{ij} - x^i x^j), sqrt(det g) = (1 - |x|^2)^{-3}
//     on the ideal 5-orthoplex beta_5 = {x in R^5 : sum |x_i| <= 1}.
//   - Direct 10 x 10 bivector assembly verifying W(B_5) isotropy G_{IJ}^{curved} = I * delta_{IJ}
//     to machine precision.
//   - Consistent (numerator action I, exact Stokes triangle flux Phi_3) matching across five
//     first-principles curved 2-form probes:
//       (a) Exact on-shell curved AdS_5 Maxwell harmonic 2-form (dF = 0, d^dagger F = 0) centered
//           at the cell center c_0,
//       (b) Exact on-shell curved AdS_5 Maxwell harmonic 2-form translated by exact hyperbolic
//           Mobius isometry to the dual triangle circumcenter m_3 (verifying < 0.4% origin shift),
//       (c) Radially parallel-transported constant-norm 2-form (Vol_5 = (7/12) zeta(3), A_3^{hyp}),
//       (d) Exact closed conformal Poincare 2-form F = dY^i ^ dY^j,
//       (e) Exact closed Riemann-normal-coordinate 2-form F = d xi^i ^ d xi^j and closed Klein
//           2-form F = dx^i ^ dx^j (with exact analytic radial integral),
//     plus direct contrast against circumcentric DEC Vol_3 / A_3^{hyp}, true geodesic-tangent
//     area A_3^{tan} = (2/5) d_cell^2, and the mismatched flat equilateral chord A_3^{chord}.
//
// Part 3: Coupled Dynamical 4D SU(2)_L x U(1) Gauge + Chiral 16_L 5D {3, 3, 3, 4, 3} Orbifold Slab
//   - Exact Cl(0, 7) octonionic Spin(7) Clifford algebra (Gamma_1..Gamma_7) verifying SU(2)_L
//     gauge invariance over S^6 = Spin(7)/G_2 and simultaneous SU(2)_L x U(1) gauge invariance
//     over S^3 subset S^6 (Gamma_4..Gamma_7).
//   - Finite 5D radial orbifold slab (y = 0..L_5 for L_5 in {4, 6, 8}) on the 4D D_4 horosphere
//     torus [4, 2, 4, 2] (32 D_4 sites, 24 root neighbors) coupled to thermalized 4D SU(2)_L x U(1)
//     gauge links parameterized by plaquette disorder 1 - u_p(beta), with chiral zero-mode wall at
//     y = 0 and chiral P_R-only Spin(7) mirror gapping on y = L_5 (contrasted against both ungapped
//     g_SMG = 0 and the whole-slice Golterman-Shamir-Pletcher mirror-evasion trap).
//   - Direct Hermitian Lanczos computation of the 4D D_4 Wilson mobility gap, lowest chiral mode
//     singular value sigma_0, mirror-wall leakage ||psi_0(y = L_5)||^2, mirror-mode mass gap
//     m_mirror(beta), overlap chirality violation ||(1 - gamma_5) psi_0||, and finite-L_5 Shamir
//     overlap residual across weak-to-strong gauge disorder pinpointing the critical disorder
//     threshold for mirror resurgence.
// =================================================================================================

export const PHYSICAL_UNIFICATION_G5_SQUARED = (5 * 4 * Math.PI) / 45.13
export const GOLDEN_RATIO_PHI = 0.5 * (1 + Math.sqrt(5))
export const ORTHOPLEX_CELL_STEP_ADS = 2 * Math.log(GOLDEN_RATIO_PHI)

const MASK_64 = (1n << 64n) - 1n

// =================================================================================================
// SECTION 0. BIT-EXACT 64-BIT SPLITMIX64 DETERMINISTIC STREAM & GAUSS-LEGENDRE QUADRATURE
// =================================================================================================

export class DeterministicSplitMix64 {
  private state: bigint

  constructor(seed: bigint) {
    this.state = seed & MASK_64
  }

  nextUint64(): bigint {
    this.state = (this.state + 0x9e3779b97f4a7c15n) & MASK_64
    let mixed = this.state
    mixed = ((mixed ^ (mixed >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK_64
    mixed = ((mixed ^ (mixed >> 27n)) * 0x94d049bb133111ebn) & MASK_64
    return (mixed ^ (mixed >> 31n)) & MASK_64
  }

  nextOpenUnit(): number {
    return (Number(this.nextUint64() >> 11n) + 0.5) / 9007199254740992
  }

  nextStandardNormal(): number {
    const radius = Math.sqrt(-2 * Math.log(this.nextOpenUnit()))
    const angle = 2 * Math.PI * this.nextOpenUnit()
    return radius * Math.cos(angle)
  }
}

function buildGaussLegendreRule(nodeCount: number): {
  readonly nodes: Float64Array
  readonly weights: Float64Array
} {
  const nodes = new Float64Array(nodeCount)
  const weights = new Float64Array(nodeCount)
  const halfCount = nodeCount / 2
  for (let index = 0; index < halfCount; index += 1) {
    let coordinate = Math.cos((Math.PI * (index + 0.75)) / (nodeCount + 0.5))
    let derivative = 0
    for (let iteration = 0; iteration < 32; iteration += 1) {
      let previous = 1
      let current = coordinate
      for (let order = 2; order <= nodeCount; order += 1) {
        const next = ((2 * order - 1) * coordinate * current - (order - 1) * previous) / order
        previous = current
        current = next
      }
      derivative = (nodeCount * (coordinate * current - previous)) / (coordinate * coordinate - 1)
      const step = current / derivative
      coordinate -= step
      if (Math.abs(step) < 1e-15) break
    }
    const weight = 2 / ((1 - coordinate * coordinate) * derivative * derivative)
    nodes[index] = -coordinate
    nodes[nodeCount - 1 - index] = coordinate
    weights[index] = weight
    weights[nodeCount - 1 - index] = weight
  }
  return { nodes, weights }
}

const GAUSS_LEGENDRE_64 = buildGaussLegendreRule(64)

export function evaluateClausenTwo(angleRadians: number): number {
  let sum = 0
  for (let index = 0; index < GAUSS_LEGENDRE_64.nodes.length; index += 1) {
    const unitCoordinate = 0.5 * (GAUSS_LEGENDRE_64.nodes[index]! + 1)
    const unitWeight = 0.5 * GAUSS_LEGENDRE_64.weights[index]!
    const angle = angleRadians * unitCoordinate * unitCoordinate
    const jacobian = 2 * angleRadians * unitCoordinate
    sum += unitWeight * jacobian * -Math.log(2 * Math.sin(0.5 * angle))
  }
  return sum
}

export function evaluateZetaThree(): number {
  let sum = 0
  let centralBinomial = 1
  for (let termIndex = 1; termIndex <= 30; termIndex += 1) {
    centralBinomial =
      (centralBinomial * (2 * termIndex - 1) * (2 * termIndex)) / (termIndex * termIndex)
    const sign = (termIndex & 1) === 1 ? 1 : -1
    sum += sign / (termIndex * termIndex * termIndex * centralBinomial)
  }
  return 2.5 * sum
}

export function evaluateExactBesselRatioI2OverI1(argument: number): number {
  if (argument < 1e-12) return 0
  let sumFirst = 0
  let sumSecond = 0
  const half = 0.5 * argument
  const halfSquared = half * half
  let termFirst = half
  let termSecond = 0.5 * halfSquared
  for (let termIndex = 0; termIndex < 72; termIndex += 1) {
    sumFirst += termFirst
    sumSecond += termSecond
    if (termFirst < 1e-17 * sumFirst && termSecond < 1e-17 * sumSecond) break
    const nextIndex = termIndex + 1
    termFirst *= halfSquared / (nextIndex * (nextIndex + 1))
    termSecond *= halfSquared / (nextIndex * (nextIndex + 2))
  }
  return sumSecond / sumFirst
}

// =================================================================================================
// SECTION 1. EXACT GL(6, Z) {3, 3, 3, 4, 3} COXETER GEOMETRY & CLOSED CONGRUENCE QUOTIENT TOWER
// =================================================================================================

type BigVector6 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
type BigMatrix6 = readonly [
  BigVector6,
  BigVector6,
  BigVector6,
  BigVector6,
  BigVector6,
  BigVector6,
]

const GRAM_33343: BigMatrix6 = [
  [2n, -1n, 0n, 0n, 0n, 0n],
  [-1n, 2n, -1n, 0n, 0n, 0n],
  [0n, -1n, 2n, -1n, 0n, 0n],
  [0n, 0n, -1n, 2n, -2n, 0n],
  [0n, 0n, 0n, -2n, 4n, -2n],
  [0n, 0n, 0n, 0n, -2n, 4n],
]

const IDENTITY_6: BigMatrix6 = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
]

const BASE_CELL_CENTER: BigVector6 = [2n, 4n, 6n, 8n, 5n, 2n]
const BASE_IDEAL_VERTEX: BigVector6 = [0n, 1n, 2n, 3n, 2n, 1n]
const BASE_FACET_NORMAL: BigVector6 = [0n, 0n, 0n, 0n, 0n, 1n]

function multiplyBigMatrix6Vector(matrix: BigMatrix6, vector: BigVector6): BigVector6 {
  const output: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
  for (let rowIndex = 0; rowIndex < 6; rowIndex += 1) {
    const row = matrix[rowIndex]!
    output[rowIndex] =
      row[0] * vector[0] +
      row[1] * vector[1] +
      row[2] * vector[2] +
      row[3] * vector[3] +
      row[4] * vector[4] +
      row[5] * vector[5]
  }
  return [output[0]!, output[1]!, output[2]!, output[3]!, output[4]!, output[5]!]
}

function multiplyBigMatrix6(left: BigMatrix6, right: BigMatrix6): BigMatrix6 {
  const rows: BigVector6[] = []
  for (let rowIndex = 0; rowIndex < 6; rowIndex += 1) {
    const leftRow = left[rowIndex]!
    const output: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
    for (let columnIndex = 0; columnIndex < 6; columnIndex += 1) {
      let sum = 0n
      for (let innerIndex = 0; innerIndex < 6; innerIndex += 1) {
        sum += leftRow[innerIndex]! * right[innerIndex]![columnIndex]!
      }
      output[columnIndex] = sum
    }
    rows.push([output[0]!, output[1]!, output[2]!, output[3]!, output[4]!, output[5]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

function evaluateGramPairing6(left: BigVector6, right: BigVector6): bigint {
  const gramRight = multiplyBigMatrix6Vector(GRAM_33343, right)
  return (
    left[0] * gramRight[0] +
    left[1] * gramRight[1] +
    left[2] * gramRight[2] +
    left[3] * gramRight[3] +
    left[4] * gramRight[4] +
    left[5] * gramRight[5]
  )
}

function buildReflectionMatrix6(root: BigVector6): BigMatrix6 {
  const normSquared = evaluateGramPairing6(root, root)
  const gramRoot = multiplyBigMatrix6Vector(GRAM_33343, root)
  const covector: bigint[] = []
  for (let columnIndex = 0; columnIndex < 6; columnIndex += 1) {
    covector.push((2n * gramRoot[columnIndex]!) / normSquared)
  }
  const rows: BigVector6[] = []
  for (let rowIndex = 0; rowIndex < 6; rowIndex += 1) {
    const row: bigint[] = []
    for (let columnIndex = 0; columnIndex < 6; columnIndex += 1) {
      row.push((rowIndex === columnIndex ? 1n : 0n) - root[rowIndex]! * covector[columnIndex]!)
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!, row[5]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

function bigVector6Key(vector: BigVector6): string {
  return `${vector[0]},${vector[1]},${vector[2]},${vector[3]},${vector[4]},${vector[5]}`
}

function bigMatrix6Key(matrix: BigMatrix6): string {
  return matrix.map(bigVector6Key).join(';')
}

export interface OrthoplexCoxeterContext {
  readonly simpleGenerators: readonly BigMatrix6[]
  readonly baseCellFacets: readonly BigVector6[]
  readonly baseFacetReflections: readonly BigMatrix6[]
  readonly baseIdealVertices: readonly BigVector6[]
  readonly ridgeTrianglePairs: readonly (readonly [number, number])[]
  readonly octahedralSquarePairs: readonly (readonly [number, number])[]
  readonly weylB5GroupOrder: number
}

export function buildOrthoplexCoxeterContext(): OrthoplexCoxeterContext {
  const simpleRoots: readonly BigVector6[] = [
    [1n, 0n, 0n, 0n, 0n, 0n],
    [0n, 1n, 0n, 0n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 0n, 1n, 0n, 0n],
    [0n, 0n, 0n, 0n, 1n, 0n],
    [0n, 0n, 0n, 0n, 0n, 1n],
  ]
  const simpleGenerators = simpleRoots.map(buildReflectionMatrix6)
  const seen = new Set<string>([bigMatrix6Key(IDENTITY_6)])
  const queue: BigMatrix6[] = [IDENTITY_6]
  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head]!
    for (let generatorIndex = 0; generatorIndex < 5; generatorIndex += 1) {
      const next = multiplyBigMatrix6(simpleGenerators[generatorIndex]!, current)
      const key = bigMatrix6Key(next)
      if (!seen.has(key)) {
        seen.add(key)
        queue.push(next)
      }
    }
  }
  const facetMap = new Map<string, BigVector6>()
  const vertexMap = new Map<string, BigVector6>()
  for (const element of queue) {
    const facet = multiplyBigMatrix6Vector(element, BASE_FACET_NORMAL)
    facetMap.set(bigVector6Key(facet), facet)
    const vertex = multiplyBigMatrix6Vector(element, BASE_IDEAL_VERTEX)
    vertexMap.set(bigVector6Key(vertex), vertex)
  }
  const baseCellFacets = Array.from(facetMap.values())
  const baseIdealVertices = Array.from(vertexMap.values())
  const baseFacetReflections = baseCellFacets.map(buildReflectionMatrix6)

  const ridgeTrianglePairs: [number, number][] = []
  const octahedralSquarePairs: [number, number][] = []
  for (let first = 0; first < baseCellFacets.length; first += 1) {
    for (let second = first + 1; second < baseCellFacets.length; second += 1) {
      const pairing = evaluateGramPairing6(baseCellFacets[first]!, baseCellFacets[second]!)
      if (pairing === 2n) ridgeTrianglePairs.push([first, second])
      else if (pairing === 0n) octahedralSquarePairs.push([first, second])
    }
  }
  return {
    simpleGenerators,
    baseCellFacets,
    baseFacetReflections,
    baseIdealVertices,
    ridgeTrianglePairs,
    octahedralSquarePairs,
    weylB5GroupOrder: queue.length,
  }
}

export interface PlaquetteSpecification {
  readonly links: readonly number[]
  readonly directions: readonly (1 | -1)[]
}

export interface GaugeTwoComplex {
  readonly name: string
  readonly vertexCount: number
  readonly linkCount: number
  readonly plaquetteCount: number
  readonly averageVertexDegree: number
  readonly averagePlaquettesPerLink: number
  readonly bianchiRedundancyRatio: number
  readonly linkEndpoints: readonly (readonly [number, number])[]
  readonly plaquetteOffsets: Int32Array
  readonly plaquetteLinks: Int32Array
  readonly stapleOffsets: Int32Array
  readonly stapleLength: Uint8Array
  readonly stapleLink0: Int32Array
  readonly stapleLink1: Int32Array
  readonly stapleLink2: Int32Array
}

export function buildGaugeTwoComplex(
  name: string,
  vertexCount: number,
  linkEndpoints: readonly (readonly [number, number])[],
  plaquettes: readonly PlaquetteSpecification[],
): GaugeTwoComplex {
  const linkCount = linkEndpoints.length
  const plaquetteCount = plaquettes.length
  const plaquetteOffsets = new Int32Array(plaquetteCount + 1)
  let totalPlaquetteLinks = 0
  for (let plaquetteIndex = 0; plaquetteIndex < plaquetteCount; plaquetteIndex += 1) {
    plaquetteOffsets[plaquetteIndex] = totalPlaquetteLinks
    totalPlaquetteLinks += plaquettes[plaquetteIndex]!.links.length
  }
  plaquetteOffsets[plaquetteCount] = totalPlaquetteLinks

  const plaquetteLinks = new Int32Array(totalPlaquetteLinks)
  const staplesPerLink: number[][][] = Array.from({ length: linkCount }, () => [])

  for (let plaquetteIndex = 0; plaquetteIndex < plaquetteCount; plaquetteIndex += 1) {
    const plaquette = plaquettes[plaquetteIndex]!
    const length = plaquette.links.length
    const baseOffset = plaquetteOffsets[plaquetteIndex]!
    for (let position = 0; position < length; position += 1) {
      plaquetteLinks[baseOffset + position] =
        plaquette.links[position]! * 2 + (plaquette.directions[position]! === 1 ? 0 : 1)
    }
    for (let position = 0; position < length; position += 1) {
      const linkIdentifier = plaquette.links[position]!
      const direction = plaquette.directions[position]!
      const encoded: number[] = []
      if (direction === 1) {
        for (let step = 1; step < length; step += 1) {
          const target = (position + step) % length
          encoded.push(
            plaquette.links[target]! * 2 + (plaquette.directions[target]! === 1 ? 0 : 1),
          )
        }
      } else {
        for (let step = 1; step < length; step += 1) {
          const target = (position - step + length) % length
          encoded.push(
            plaquette.links[target]! * 2 + (plaquette.directions[target]! === 1 ? 1 : 0),
          )
        }
      }
      staplesPerLink[linkIdentifier]!.push(encoded)
    }
  }

  const stapleOffsets = new Int32Array(linkCount + 1)
  let totalStaples = 0
  for (let linkIndex = 0; linkIndex < linkCount; linkIndex += 1) {
    stapleOffsets[linkIndex] = totalStaples
    totalStaples += staplesPerLink[linkIndex]!.length
  }
  stapleOffsets[linkCount] = totalStaples

  const stapleLength = new Uint8Array(totalStaples)
  const stapleLink0 = new Int32Array(totalStaples)
  const stapleLink1 = new Int32Array(totalStaples)
  const stapleLink2 = new Int32Array(totalStaples)
  for (let linkIndex = 0; linkIndex < linkCount; linkIndex += 1) {
    const entries = staplesPerLink[linkIndex]!
    const baseOffset = stapleOffsets[linkIndex]!
    for (let entryIndex = 0; entryIndex < entries.length; entryIndex += 1) {
      const encoded = entries[entryIndex]!
      stapleLength[baseOffset + entryIndex] = encoded.length
      stapleLink0[baseOffset + entryIndex] = encoded[0] ?? 0
      stapleLink1[baseOffset + entryIndex] = encoded[1] ?? 0
      stapleLink2[baseOffset + entryIndex] = encoded[2] ?? 0
    }
  }

  const physicalDegreesOfFreedom = Math.max(1, linkCount - vertexCount + 1)
  return {
    name,
    vertexCount,
    linkCount,
    plaquetteCount,
    averageVertexDegree: (2 * linkCount) / Math.max(1, vertexCount),
    averagePlaquettesPerLink: totalStaples / Math.max(1, linkCount),
    bianchiRedundancyRatio: plaquetteCount / physicalDegreesOfFreedom,
    linkEndpoints,
    plaquetteOffsets,
    plaquetteLinks,
    stapleOffsets,
    stapleLength,
    stapleLink0,
    stapleLink1,
    stapleLink2,
  }
}

export interface BoundaryCohomologySummary {
  readonly primeModulus: number
  readonly physicalLinkDegreesOfFreedom: number
  readonly boundaryRank: number
  readonly firstBettiNumber: number
}

// Fast sparse-accumulator Gaussian elimination over F_65521 (exact 16-bit prime, zero BigInt allocations)
export function computeBoundaryRankOverFiniteField(
  complex: GaugeTwoComplex,
): BoundaryCohomologySummary {
  const prime = 65521
  const inverseTable = new Int32Array(prime)
  inverseTable[1] = 1
  for (let value = 2; value < prime; value += 1) {
    inverseTable[value] = prime - ((Math.floor(prime / value) * inverseTable[prime % value]!) % prime)
  }

  const linkCount = complex.linkCount
  const pivotColumns: (Int32Array | null)[] = new Array<Int32Array | null>(linkCount).fill(null)
  const pivotValues: (Int32Array | null)[] = new Array<Int32Array | null>(linkCount).fill(null)
  let rank = 0

  // Float64Array holds exact integers up to 2^53 (~9e15), safely above 6144 * 65520^2 (~2.6e13),
  // eliminating modulo operations inside the inner elimination loop with 100% exact arithmetic
  const accumulator = new Float64Array(linkCount)
  const inActive = new Uint8Array(linkCount)
  const touchedColumns = new Int32Array(linkCount)
  const minHeap = new Int32Array(linkCount + 1)
  const sortedBuffer = new Int32Array(linkCount)

  let heapSize = 0
  const heapPush = (column: number): void => {
    heapSize += 1
    let position = heapSize
    while (position > 1) {
      const parent = position >>> 1
      if (minHeap[parent]! <= column) break
      minHeap[position] = minHeap[parent]!
      position = parent
    }
    minHeap[position] = column
  }
  const heapPop = (): number => {
    const minimum = minHeap[1]!
    const last = minHeap[heapSize]!
    heapSize -= 1
    let position = 1
    for (;;) {
      const left = position << 1
      if (left > heapSize) break
      const right = left + 1
      const smallest = right <= heapSize && minHeap[right]! < minHeap[left]! ? right : left
      if (last <= minHeap[smallest]!) break
      minHeap[position] = minHeap[smallest]!
      position = smallest
    }
    if (heapSize > 0) minHeap[position] = last
    return minimum
  }

  for (let plaquetteIndex = 0; plaquetteIndex < complex.plaquetteCount; plaquetteIndex += 1) {
    const start = complex.plaquetteOffsets[plaquetteIndex]!
    const end = complex.plaquetteOffsets[plaquetteIndex + 1]!
    let touchedCount = 0
    heapSize = 0
    for (let position = start; position < end; position += 1) {
      const encoded = complex.plaquetteLinks[position]!
      const edgeIndex = encoded >>> 1
      const sign = (encoded & 1) === 0 ? 1 : -1
      if (inActive[edgeIndex] === 0) {
        inActive[edgeIndex] = 1
        touchedColumns[touchedCount] = edgeIndex
        touchedCount += 1
        accumulator[edgeIndex] = sign
        heapPush(edgeIndex)
      } else {
        accumulator[edgeIndex] = accumulator[edgeIndex]! + sign
      }
    }

    while (heapSize > 0) {
      const leadingColumn = heapPop()
      let leadValue = accumulator[leadingColumn]! % prime
      if (leadValue < 0) leadValue += prime
      if (leadValue === 0) {
        accumulator[leadingColumn] = 0
        continue
      }
      const existingColumns = pivotColumns[leadingColumn]
      if (existingColumns === null || existingColumns === undefined) {
        accumulator[leadingColumn] = leadValue
        sortedBuffer[0] = leadingColumn
        let nonzeroCount = 1
        while (heapSize > 0) {
          const nextColumn = heapPop()
          let reduced = accumulator[nextColumn]! % prime
          if (reduced < 0) reduced += prime
          accumulator[nextColumn] = reduced
          if (reduced !== 0) {
            sortedBuffer[nonzeroCount] = nextColumn
            nonzeroCount += 1
          }
        }
        const packedColumns = new Int32Array(nonzeroCount)
        const packedValues = new Int32Array(nonzeroCount)
        const inverseLead = inverseTable[leadValue]!
        for (let index = 0; index < nonzeroCount; index += 1) {
          const column = sortedBuffer[index]!
          packedColumns[index] = column
          packedValues[index] = (accumulator[column]! * inverseLead) % prime
        }
        pivotColumns[leadingColumn] = packedColumns
        pivotValues[leadingColumn] = packedValues
        rank += 1
        break
      }
      const existingValues = pivotValues[leadingColumn]!
      const rowLength = existingColumns.length
      accumulator[leadingColumn] = 0
      for (let index = 1; index < rowLength; index += 1) {
        const column = existingColumns[index]!
        const delta = leadValue * existingValues[index]!
        if (inActive[column] === 0) {
          inActive[column] = 1
          touchedColumns[touchedCount] = column
          touchedCount += 1
          accumulator[column] = -delta
          heapPush(column)
        } else {
          accumulator[column] = accumulator[column]! - delta
        }
      }
    }

    for (let index = 0; index < touchedCount; index += 1) {
      const column = touchedColumns[index]!
      accumulator[column] = 0
      inActive[column] = 0
    }
  }

  const physicalLinkDegreesOfFreedom = Math.max(1, linkCount - complex.vertexCount + 1)
  return {
    primeModulus: prime,
    physicalLinkDegreesOfFreedom,
    boundaryRank: rank,
    firstBettiNumber: physicalLinkDegreesOfFreedom - rank,
  }
}

export interface ClosedQuotientCombinatoricsReport {
  readonly label: string
  readonly cellCount: number
  readonly linkCount: number
  readonly minimumVertexDegree: number
  readonly maximumVertexDegree: number
  readonly selfLoopCount: number
  readonly ridgeTriangleCount: number
  readonly expectedRidgeTriangleCount: number
  readonly degenerateTriangleCount: number
  readonly octahedralSquareCount: number
  readonly expectedOctahedralSquareCount: number
  readonly degenerateSquareCount: number
  readonly spuriousNonRidgeTriangleCount: number
  readonly dualGraphGirth: number
  readonly shortestNonRidgeCycleLength: number
  readonly dualGraphDiameter: number
  readonly globalThreeColorable: boolean
  readonly improperColorEdgeCount: number
  readonly strictlyTwoColoredSquareCount: number
  readonly threeCycleCohomology: BoundaryCohomologySummary
  readonly fourCycleCohomology: BoundaryCohomologySummary
  readonly extensiveOddCycleModeExcess: number
  readonly excessModesPerCell: number
  readonly exceedsUniversalLowerBoundVMinus2: boolean
}

export interface ClosedQuotientPackage {
  readonly report: ClosedQuotientCombinatoricsReport
  readonly threeCycleComplex: GaugeTwoComplex
  readonly fourCycleComplex: GaugeTwoComplex
  readonly triangles: readonly (readonly [number, number, number])[]
  readonly squares: readonly (readonly [number, number, number, number])[]
}

export interface CongruenceQuotientTower {
  readonly q2: ClosedQuotientPackage
  readonly v4: ClosedQuotientPackage
  readonly q3Index2Clean192: ClosedQuotientPackage
  readonly q3Index4Clean384: ClosedQuotientPackage
  readonly v4H1Mod2Dimension: number
  readonly v4H1Mod2DimensionIncludingSquares: number
  readonly v4FullKillerCocycleCount: number
  readonly selectedFullKillerMasks: readonly [number, number]
}

function analyzeQuotientGeometry(
  label: string,
  cellCount: number,
  linkEndpoints: readonly (readonly [number, number])[],
  triangles: readonly (readonly [number, number, number])[],
  squares: readonly (readonly [number, number, number, number])[],
  degenerateTriangleCount: number,
  degenerateSquareCount: number,
): ClosedQuotientPackage {
  const linkCount = linkEndpoints.length
  const edgeMap = new Map<string, number>()
  const adjacencySets: Set<number>[] = Array.from({ length: cellCount }, () => new Set<number>())
  let selfLoopCount = 0
  for (let edgeIndex = 0; edgeIndex < linkCount; edgeIndex += 1) {
    const [first, second] = linkEndpoints[edgeIndex]!
    if (first === second) selfLoopCount += 1
    const low = Math.min(first, second)
    const high = Math.max(first, second)
    edgeMap.set(`${low},${high}`, edgeIndex)
    adjacencySets[low]!.add(high)
    adjacencySets[high]!.add(low)
  }

  let minimumVertexDegree = Infinity
  let maximumVertexDegree = 0
  for (let cellIndex = 0; cellIndex < cellCount; cellIndex += 1) {
    const degree = adjacencySets[cellIndex]!.size
    if (degree < minimumVertexDegree) minimumVertexDegree = degree
    if (degree > maximumVertexDegree) maximumVertexDegree = degree
  }

  const getDirectedEdge = (from: number, to: number): readonly [number, 1 | -1] => {
    const low = Math.min(from, to)
    const high = Math.max(from, to)
    const edgeIndex = edgeMap.get(`${low},${high}`)!
    const [endpointStart] = linkEndpoints[edgeIndex]!
    return [edgeIndex, endpointStart === from ? 1 : -1]
  }

  const ridgeTriangleSet = new Set<number>()
  const threeCyclePlaquettes: PlaquetteSpecification[] = []
  for (const [vertexA, vertexB, vertexC] of triangles) {
    const sorted = [vertexA, vertexB, vertexC].sort((left, right) => left - right) as [
      number,
      number,
      number,
    ]
    ridgeTriangleSet.add((sorted[0] * cellCount + sorted[1]) * cellCount + sorted[2])
    const edge0 = getDirectedEdge(sorted[0], sorted[1])
    const edge1 = getDirectedEdge(sorted[1], sorted[2])
    const edge2 = getDirectedEdge(sorted[2], sorted[0])
    threeCyclePlaquettes.push({
      links: [edge0[0], edge1[0], edge2[0]],
      directions: [edge0[1], edge1[1], edge2[1]],
    })
  }

  const fourCyclePlaquettes: PlaquetteSpecification[] = []
  for (const [vertexU, vertexV, vertexW, vertexX] of squares) {
    const edge0 = getDirectedEdge(vertexU, vertexV)
    const edge1 = getDirectedEdge(vertexV, vertexW)
    const edge2 = getDirectedEdge(vertexW, vertexX)
    const edge3 = getDirectedEdge(vertexX, vertexU)
    fourCyclePlaquettes.push({
      links: [edge0[0], edge1[0], edge2[0], edge3[0]],
      directions: [edge0[1], edge1[1], edge2[1], edge3[1]],
    })
  }

  // Count spurious non-ridge graph 3-cycles
  let spuriousNonRidgeTriangleCount = 0
  for (let first = 0; first < cellCount; first += 1) {
    for (const second of adjacencySets[first]!) {
      if (second <= first) continue
      const prefixKey = (first * cellCount + second) * cellCount
      for (const third of adjacencySets[second]!) {
        if (
          third > second &&
          adjacencySets[first]!.has(third) &&
          !ridgeTriangleSet.has(prefixKey + third)
        ) {
          spuriousNonRidgeTriangleCount += 1
        }
      }
    }
  }

  // Dual graph diameter (vertex-transitive quotient -> BFS from cell 0)
  const distances = new Int32Array(cellCount).fill(-1)
  distances[0] = 0
  const queue = [0]
  let dualGraphDiameter = 0
  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head]!
    const nextDistance = distances[current]! + 1
    for (const neighbor of adjacencySets[current]!) {
      if (distances[neighbor]! === -1) {
        distances[neighbor] = nextDistance
        if (nextDistance > dualGraphDiameter) dualGraphDiameter = nextDistance
        queue.push(neighbor)
      }
    }
  }

  // Global S_3 3-coloring propagated uniquely from ridge triangles
  const cellColors = new Int32Array(cellCount).fill(-1)
  cellColors[0] = 0
  const firstNeighbor = Array.from(adjacencySets[0]!)[0]!
  cellColors[firstNeighbor] = 1
  let changed = true
  while (changed) {
    changed = false
    for (const [vertexA, vertexB, vertexC] of triangles) {
      const colorA = cellColors[vertexA]!
      const colorB = cellColors[vertexB]!
      const colorC = cellColors[vertexC]!
      const knownCount = (colorA >= 0 ? 1 : 0) + (colorB >= 0 ? 1 : 0) + (colorC >= 0 ? 1 : 0)
      if (knownCount === 2) {
        if (colorA < 0 && colorB !== colorC) {
          cellColors[vertexA] = 3 - colorB - colorC
          changed = true
        } else if (colorB < 0 && colorA !== colorC) {
          cellColors[vertexB] = 3 - colorA - colorC
          changed = true
        } else if (colorC < 0 && colorA !== colorB) {
          cellColors[vertexC] = 3 - colorA - colorB
          changed = true
        }
      }
    }
  }
  let coloredCount = 0
  for (let cellIndex = 0; cellIndex < cellCount; cellIndex += 1) {
    if (cellColors[cellIndex]! >= 0) coloredCount += 1
  }
  let improperColorEdgeCount = 0
  for (const [first, second] of linkEndpoints) {
    if (cellColors[first] === cellColors[second]) improperColorEdgeCount += 1
  }
  let strictlyTwoColoredSquareCount = 0
  for (const [vertexU, vertexV, vertexW, vertexX] of squares) {
    if (
      cellColors[vertexU] === cellColors[vertexW] &&
      cellColors[vertexV] === cellColors[vertexX] &&
      cellColors[vertexU] !== cellColors[vertexV]
    ) {
      strictlyTwoColoredSquareCount += 1
    }
  }

  const threeCycleComplex = buildGaugeTwoComplex(
    `${label} Triangular 3-Cycles`,
    cellCount,
    linkEndpoints,
    threeCyclePlaquettes,
  )
  const fourCycleComplex = buildGaugeTwoComplex(
    `${label} Octahedral 4-Cycles`,
    cellCount,
    linkEndpoints,
    fourCyclePlaquettes,
  )
  const threeCycleCohomology = computeBoundaryRankOverFiniteField(threeCycleComplex)
  const fourCycleCohomology = computeBoundaryRankOverFiniteField(fourCycleComplex)
  const extensiveOddCycleModeExcess =
    fourCycleCohomology.firstBettiNumber - threeCycleCohomology.firstBettiNumber

  return {
    report: {
      label,
      cellCount,
      linkCount,
      minimumVertexDegree,
      maximumVertexDegree,
      selfLoopCount,
      ridgeTriangleCount: triangles.length,
      expectedRidgeTriangleCount: (80 * cellCount) / 3,
      degenerateTriangleCount,
      octahedralSquareCount: squares.length,
      expectedOctahedralSquareCount: 40 * cellCount,
      degenerateSquareCount,
      spuriousNonRidgeTriangleCount,
      dualGraphGirth: 3,
      shortestNonRidgeCycleLength: spuriousNonRidgeTriangleCount > 0 ? 3 : 4,
      dualGraphDiameter,
      globalThreeColorable: coloredCount === cellCount && improperColorEdgeCount === 0,
      improperColorEdgeCount,
      strictlyTwoColoredSquareCount,
      threeCycleCohomology,
      fourCycleCohomology,
      extensiveOddCycleModeExcess,
      excessModesPerCell: extensiveOddCycleModeExcess / cellCount,
      exceedsUniversalLowerBoundVMinus2: extensiveOddCycleModeExcess >= cellCount - 2,
    },
    threeCycleComplex,
    fourCycleComplex,
    triangles,
    squares,
  }
}

function buildDirectCongruenceQuotient(
  context: OrthoplexCoxeterContext,
  mode: 'Q2' | 'V4',
): ClosedQuotientPackage {
  const modulus = mode === 'Q2' ? 2 : 4
  const modulusBig = BigInt(modulus)
  const bitMask = modulus - 1

  const reduceMatrix = (matrix: BigMatrix6): Int32Array => {
    const flat = new Int32Array(36)
    for (let rowIndex = 0; rowIndex < 6; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < 6; columnIndex += 1) {
        flat[rowIndex * 6 + columnIndex] = Number(
          ((matrix[rowIndex]![columnIndex]! % modulusBig) + modulusBig) % modulusBig,
        )
      }
    }
    return flat
  }

  const generatorsMod = context.simpleGenerators.map(reduceMatrix)
  const facetReflectionsMod = context.baseFacetReflections.map(reduceMatrix)
  const centerMod = BASE_CELL_CENTER.map((value) =>
    Number(((value % modulusBig) + modulusBig) % modulusBig),
  )
  const idealVerticesMod2 = context.baseIdealVertices.map((vertex) =>
    vertex.map((value) => Number(((value % 2n) + 2n) % 2n)),
  )

  const multiplyMatricesMod = (left: Int32Array, right: Int32Array): Int32Array => {
    const output = new Int32Array(36)
    for (let rowIndex = 0; rowIndex < 6; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < 6; columnIndex += 1) {
        let sum = 0
        for (let innerIndex = 0; innerIndex < 6; innerIndex += 1) {
          sum += left[rowIndex * 6 + innerIndex]! * right[innerIndex * 6 + columnIndex]!
        }
        output[rowIndex * 6 + columnIndex] = sum & bitMask
      }
    }
    return output
  }

  const transformVectorMod = (matrix: Int32Array, vector: readonly number[]): string => {
    let text = ''
    for (let rowIndex = 0; rowIndex < 6; rowIndex += 1) {
      let accumulator = 0
      for (let columnIndex = 0; columnIndex < 6; columnIndex += 1) {
        accumulator += matrix[rowIndex * 6 + columnIndex]! * vector[columnIndex]!
      }
      text += (mode === 'Q2' ? '' : rowIndex === 0 ? '' : ',') + (accumulator & bitMask)
    }
    return text
  }

  const quotientKey = (matrix: Int32Array): string =>
    mode === 'Q2'
      ? `${transformVectorMod(matrix, centerMod)}|${idealVerticesMod2
          .map((vertex) => transformVectorMod(matrix, vertex))
          .sort()
          .join(',')}`
      : transformVectorMod(matrix, centerMod)

  const identity = new Int32Array(36)
  for (let diagonalIndex = 0; diagonalIndex < 6; diagonalIndex += 1) identity[diagonalIndex * 7] = 1
  const representativeIndex = new Map<string, number>([[quotientKey(identity), 0]])
  const representatives: Int32Array[] = [identity]
  for (let head = 0; head < representatives.length; head += 1) {
    for (let generatorIndex = 0; generatorIndex < 6; generatorIndex += 1) {
      const candidate = multiplyMatricesMod(generatorsMod[generatorIndex]!, representatives[head]!)
      const key = quotientKey(candidate)
      if (!representativeIndex.has(key)) {
        representativeIndex.set(key, representatives.length)
        representatives.push(candidate)
      }
    }
  }

  const edgeMap = new Map<string, number>()
  const linkEndpoints: [number, number][] = []
  const ensureEdge = (first: number, second: number): void => {
    const low = Math.min(first, second)
    const high = Math.max(first, second)
    const key = `${low},${high}`
    if (!edgeMap.has(key)) {
      edgeMap.set(key, edgeMap.size)
      linkEndpoints.push([low, high])
    }
  }

  const seenTriangles = new Set<string>()
  const triangles: [number, number, number][] = []
  let degenerateTriangleCount = 0

  const seenSquares = new Set<string>()
  const squares: [number, number, number, number][] = []
  let degenerateSquareCount = 0

  for (let cellIndex = 0; cellIndex < representatives.length; cellIndex += 1) {
    const representative = representatives[cellIndex]!
    const neighbors = facetReflectionsMod.map(
      (reflection) =>
        representativeIndex.get(quotientKey(multiplyMatricesMod(representative, reflection)))!,
    )

    for (const [firstFacet, secondFacet] of context.ridgeTrianglePairs) {
      const sorted = [cellIndex, neighbors[firstFacet]!, neighbors[secondFacet]!].sort(
        (left, right) => left - right,
      ) as [number, number, number]
      if (sorted[0] === sorted[1] || sorted[1] === sorted[2]) {
        degenerateTriangleCount += 1
        continue
      }
      const key = `${sorted[0]},${sorted[1]},${sorted[2]}`
      if (!seenTriangles.has(key)) {
        seenTriangles.add(key)
        triangles.push(sorted)
        ensureEdge(sorted[0], sorted[1])
        ensureEdge(sorted[1], sorted[2])
        ensureEdge(sorted[2], sorted[0])
      }
    }

    for (const [firstFacet, secondFacet] of context.octahedralSquarePairs) {
      const vertexU = cellIndex
      const vertexV = neighbors[firstFacet]!
      const vertexX = neighbors[secondFacet]!
      const vertexW = representativeIndex.get(
        quotientKey(
          multiplyMatricesMod(
            multiplyMatricesMod(representative, facetReflectionsMod[firstFacet]!),
            facetReflectionsMod[secondFacet]!,
          ),
        ),
      )!
      if (new Set([vertexU, vertexV, vertexW, vertexX]).size !== 4) {
        degenerateSquareCount += 1
        continue
      }
      const cycle = [vertexU, vertexV, vertexW, vertexX]
      const minimumVertex = Math.min(vertexU, vertexV, vertexW, vertexX)
      const position = cycle.indexOf(minimumVertex)
      const forward = [
        cycle[position]!,
        cycle[(position + 1) & 3]!,
        cycle[(position + 2) & 3]!,
        cycle[(position + 3) & 3]!,
      ]
      const reverse = [
        cycle[position]!,
        cycle[(position + 3) & 3]!,
        cycle[(position + 2) & 3]!,
        cycle[(position + 1) & 3]!,
      ]
      const canonicalKey = (forward[1]! < reverse[1]! ? forward : reverse).join(',')
      if (!seenSquares.has(canonicalKey)) {
        seenSquares.add(canonicalKey)
        squares.push([vertexU, vertexV, vertexW, vertexX])
        ensureEdge(vertexU, vertexV)
        ensureEdge(vertexV, vertexW)
        ensureEdge(vertexW, vertexX)
        ensureEdge(vertexX, vertexU)
      }
    }
  }

  return analyzeQuotientGeometry(
    mode === 'Q2' ? 'Q_2 (48 cells)' : 'V_4 (96 cells)',
    representatives.length,
    linkEndpoints,
    triangles,
    squares,
    degenerateTriangleCount,
    degenerateSquareCount,
  )
}

export function buildCongruenceQuotientTower(
  context: OrthoplexCoxeterContext,
): CongruenceQuotientTower {
  const q2 = buildDirectCongruenceQuotient(context, 'Q2')
  const v4 = buildDirectCongruenceQuotient(context, 'V4')

  // Compute exact GF(2) cohomology basis H^1(V_4, Z_2) on non-spanning-tree links
  const cellCount = v4.report.cellCount
  const linkCount = v4.report.linkCount
  const linkEndpoints = v4.threeCycleComplex.linkEndpoints
  const edgeMap = new Map<string, number>()
  const adjacencyEdges: [number, number][][] = Array.from({ length: cellCount }, () => [])
  const adjacencySets: Set<number>[] = Array.from({ length: cellCount }, () => new Set<number>())
  for (let edgeIndex = 0; edgeIndex < linkCount; edgeIndex += 1) {
    const [first, second] = linkEndpoints[edgeIndex]!
    edgeMap.set(`${first},${second}`, edgeIndex)
    adjacencyEdges[first]!.push([second, edgeIndex])
    adjacencyEdges[second]!.push([first, edgeIndex])
    adjacencySets[first]!.add(second)
    adjacencySets[second]!.add(first)
  }

  const visited = new Uint8Array(cellCount)
  visited[0] = 1
  const isTreeEdge = new Uint8Array(linkCount)
  const queue = [0]
  for (let head = 0; head < queue.length; head += 1) {
    for (const [neighbor, edgeIndex] of adjacencyEdges[queue[head]!]!) {
      if (visited[neighbor] === 0) {
        visited[neighbor] = 1
        isTreeEdge[edgeIndex] = 1
        queue.push(neighbor)
      }
    }
  }

  const nonTreeEdges: number[] = []
  const edgeToColumn = new Int32Array(linkCount).fill(-1)
  for (let edgeIndex = 0; edgeIndex < linkCount; edgeIndex += 1) {
    if (isTreeEdge[edgeIndex] === 0) {
      edgeToColumn[edgeIndex] = nonTreeEdges.length
      nonTreeEdges.push(edgeIndex)
    }
  }

  const columnCount = nonTreeEdges.length
  const wordCount = Math.ceil(columnCount / 32)
  const countTrailingZeros = (value: number): number => 31 - Math.clz32(value & -value)

  const computeGf2Cocycles = (edgeLoops: readonly (readonly number[])[]): Uint8Array[] => {
    const pivotRows = new Map<number, Uint32Array>()
    for (const loop of edgeLoops) {
      const row = new Uint32Array(wordCount)
      for (const edgeIndex of loop) {
        const column = edgeToColumn[edgeIndex]!
        if (column >= 0) row[column >>> 5] = row[column >>> 5]! ^ (1 << (column & 31))
      }
      for (let wordIndex = 0; wordIndex < wordCount; wordIndex += 1) {
        while (row[wordIndex]! !== 0) {
          const pivotColumn = wordIndex * 32 + countTrailingZeros(row[wordIndex]!)
          const basisRow = pivotRows.get(pivotColumn)
          if (!basisRow) {
            pivotRows.set(pivotColumn, row)
            wordIndex = wordCount
            break
          }
          for (let innerWord = wordIndex; innerWord < wordCount; innerWord += 1) {
            row[innerWord] = row[innerWord]! ^ basisRow[innerWord]!
          }
        }
      }
    }
    const descendingPivots = Array.from(pivotRows.keys()).sort((left, right) => right - left)
    for (const pivotColumn of descendingPivots) {
      const pivotRow = pivotRows.get(pivotColumn)!
      for (const upperPivot of descendingPivots) {
        if (upperPivot >= pivotColumn) continue
        const upperRow = pivotRows.get(upperPivot)!
        if (((upperRow[pivotColumn >>> 5]! >>> (pivotColumn & 31)) & 1) !== 0) {
          for (let innerWord = pivotColumn >>> 5; innerWord < wordCount; innerWord += 1) {
            upperRow[innerWord] = upperRow[innerWord]! ^ pivotRow[innerWord]!
          }
        }
      }
    }
    const freeColumns: number[] = []
    for (let column = 0; column < columnCount; column += 1) {
      if (!pivotRows.has(column)) freeColumns.push(column)
    }
    return freeColumns.map((freeColumn) => {
      const cocycle = new Uint8Array(linkCount)
      cocycle[nonTreeEdges[freeColumn]!] = 1
      for (const [pivotColumn, pivotRow] of pivotRows) {
        if (((pivotRow[freeColumn >>> 5]! >>> (freeColumn & 31)) & 1) !== 0) {
          cocycle[nonTreeEdges[pivotColumn]!] = 1
        }
      }
      return cocycle
    })
  }

  const triangleEdgeLoops = v4.triangles.map(([vertexA, vertexB, vertexC]) => [
    edgeMap.get(`${vertexA},${vertexB}`)!,
    edgeMap.get(`${vertexB},${vertexC}`)!,
    edgeMap.get(`${vertexA},${vertexC}`)!,
  ])
  const squareEdgeLoops = v4.squares.map(([vertexU, vertexV, vertexW, vertexX]) => [
    edgeMap.get(`${Math.min(vertexU, vertexV)},${Math.max(vertexU, vertexV)}`)!,
    edgeMap.get(`${Math.min(vertexV, vertexW)},${Math.max(vertexV, vertexW)}`)!,
    edgeMap.get(`${Math.min(vertexW, vertexX)},${Math.max(vertexW, vertexX)}`)!,
    edgeMap.get(`${Math.min(vertexX, vertexU)},${Math.max(vertexX, vertexU)}`)!,
  ])

  const basisCocycles = computeGf2Cocycles(triangleEdgeLoops)
  const basisCocyclesWithSquares = computeGf2Cocycles([...triangleEdgeLoops, ...squareEdgeLoops])

  // Encode all 512 spurious non-ridge graph triangles of V_4 as 16-bit vectors in H_1(V_4, Z_2)
  const ridgeTriangleSet = new Set<string>(
    v4.triangles.map(([vertexA, vertexB, vertexC]) => `${vertexA},${vertexB},${vertexC}`),
  )
  const spuriousTriangleMasks: number[] = []
  for (let first = 0; first < cellCount; first += 1) {
    for (const second of adjacencySets[first]!) {
      if (second <= first) continue
      for (const third of adjacencySets[second]!) {
        if (
          third > second &&
          adjacencySets[first]!.has(third) &&
          !ridgeTriangleSet.has(`${first},${second},${third}`)
        ) {
          const edge0 = edgeMap.get(`${first},${second}`)!
          const edge1 = edgeMap.get(`${second},${third}`)!
          const edge2 = edgeMap.get(`${first},${third}`)!
          let bitMask = 0
          for (let bit = 0; bit < basisCocycles.length; bit += 1) {
            const cocycle = basisCocycles[bit]!
            if ((cocycle[edge0]! ^ cocycle[edge1]! ^ cocycle[edge2]!) === 1) {
              bitMask |= 1 << bit
            }
          }
          spuriousTriangleMasks.push(bitMask)
        }
      }
    }
  }

  const bitParity = (value: number): number => {
    let parity = 0
    let remaining = value
    while (remaining !== 0) {
      parity ^= 1
      remaining &= remaining - 1
    }
    return parity
  }

  const fullKillerMasks: number[] = []
  const totalNonzero = (1 << basisCocycles.length) - 1
  for (let candidateMask = 1; candidateMask <= totalNonzero; candidateMask += 1) {
    let killsAll = true
    for (let index = 0; index < spuriousTriangleMasks.length; index += 1) {
      if (bitParity(spuriousTriangleMasks[index]! & candidateMask) === 0) {
        killsAll = false
        break
      }
    }
    if (killsAll) fullKillerMasks.push(candidateMask)
  }

  const firstMask = fullKillerMasks[0]!
  const secondMask = fullKillerMasks[1]!

  const combineCocycleMask = (mask: number): Uint8Array => {
    const combined = new Uint8Array(linkCount)
    for (let bit = 0; bit < basisCocycles.length; bit += 1) {
      if (((mask >>> bit) & 1) !== 0) {
        const basis = basisCocycles[bit]!
        for (let edgeIndex = 0; edgeIndex < linkCount; edgeIndex += 1) {
          combined[edgeIndex] = combined[edgeIndex]! ^ basis[edgeIndex]!
        }
      }
    }
    return combined
  }

  const buildFlatCocycleCover = (label: string, masks: readonly number[]): ClosedQuotientPackage => {
    const cocycles = masks.map(combineCocycleMask)
    const sheetCount = 1 << masks.length
    const coverCellCount = cellCount * sheetCount
    const twistOfEdge = new Uint8Array(linkCount)
    const coverEndpoints: [number, number][] = []

    for (let edgeIndex = 0; edgeIndex < linkCount; edgeIndex += 1) {
      let twist = 0
      for (let bit = 0; bit < cocycles.length; bit += 1) {
        twist |= (cocycles[bit]![edgeIndex]! & 1) << bit
      }
      twistOfEdge[edgeIndex] = twist
      const [first, second] = linkEndpoints[edgeIndex]!
      for (let sheet = 0; sheet < sheetCount; sheet += 1) {
        const liftedFirst = first * sheetCount + sheet
        const liftedSecond = second * sheetCount + (sheet ^ twist)
        coverEndpoints.push([
          Math.min(liftedFirst, liftedSecond),
          Math.max(liftedFirst, liftedSecond),
        ])
      }
    }

    const coverTriangles: [number, number, number][] = []
    for (const [vertexA, vertexB, vertexC] of v4.triangles) {
      const twistAB = twistOfEdge[edgeMap.get(`${vertexA},${vertexB}`)!]!
      const twistAC = twistOfEdge[edgeMap.get(`${vertexA},${vertexC}`)!]!
      for (let sheet = 0; sheet < sheetCount; sheet += 1) {
        const liftedA = vertexA * sheetCount + sheet
        const liftedB = vertexB * sheetCount + (sheet ^ twistAB)
        const liftedC = vertexC * sheetCount + (sheet ^ twistAC)
        const sorted = [liftedA, liftedB, liftedC].sort((left, right) => left - right) as [
          number,
          number,
          number,
        ]
        coverTriangles.push(sorted)
      }
    }

    const coverSquares: [number, number, number, number][] = []
    for (const [vertexU, vertexV, vertexW, vertexX] of v4.squares) {
      const twistUV = twistOfEdge[edgeMap.get(`${Math.min(vertexU, vertexV)},${Math.max(vertexU, vertexV)}`)!]!
      const twistVW = twistOfEdge[edgeMap.get(`${Math.min(vertexV, vertexW)},${Math.max(vertexV, vertexW)}`)!]!
      const twistWX = twistOfEdge[edgeMap.get(`${Math.min(vertexW, vertexX)},${Math.max(vertexW, vertexX)}`)!]!
      const twistXU = twistOfEdge[edgeMap.get(`${Math.min(vertexX, vertexU)},${Math.max(vertexX, vertexU)}`)!]!
      if ((twistUV ^ twistVW ^ twistWX ^ twistXU) !== 0) {
        throw new Error('Cocycle failed flatness condition on octahedral 4-cycle')
      }
      for (let sheet = 0; sheet < sheetCount; sheet += 1) {
        const liftedU = vertexU * sheetCount + sheet
        const liftedV = vertexV * sheetCount + (sheet ^ twistUV)
        const liftedW = vertexW * sheetCount + (sheet ^ twistUV ^ twistVW)
        const liftedX = vertexX * sheetCount + (sheet ^ twistXU)
        coverSquares.push([liftedU, liftedV, liftedW, liftedX])
      }
    }

    return analyzeQuotientGeometry(label, coverCellCount, coverEndpoints, coverTriangles, coverSquares, 0, 0)
  }

  const q3Index2Clean192 = buildFlatCocycleCover('Q_3^(192) = V_4^(2, clean) (192 cells)', [firstMask])
  const q3Index4Clean384 = buildFlatCocycleCover('Q_3^(384) = V_4^(4, clean) (384 cells)', [
    firstMask,
    secondMask,
  ])

  return {
    q2,
    v4,
    q3Index2Clean192,
    q3Index4Clean384,
    v4H1Mod2Dimension: basisCocycles.length,
    v4H1Mod2DimensionIncludingSquares: basisCocyclesWithSquares.length,
    v4FullKillerCocycleCount: fullKillerMasks.length,
    selectedFullKillerMasks: [firstMask, secondMask],
  }
}

// =================================================================================================
// SECTION 2. EXACT SU(2) QUATERNION & SU(3) CABIBBO-MARINARI ENGINES + ANALYTIC DIAGNOSTICS
// =================================================================================================

export function sampleSu2HeatbathComponentZero(
  alpha: number,
  sequence: DeterministicSplitMix64,
): number {
  if (alpha < 1e-8) {
    for (;;) {
      const coordinate = 2 * sequence.nextOpenUnit() - 1
      const radius = sequence.nextOpenUnit()
      if (radius * radius <= 1 - coordinate * coordinate) return coordinate
    }
  }
  if (alpha < 1.5) {
    const exponentialFactor = Math.exp(-2 * alpha)
    for (;;) {
      const uniform = sequence.nextOpenUnit()
      const coordinate = 1 + Math.log(uniform + (1 - uniform) * exponentialFactor) / alpha
      const radius = sequence.nextOpenUnit()
      if (coordinate >= -1 && coordinate <= 1 && radius * radius <= 1 - coordinate * coordinate) {
        return coordinate
      }
    }
  }
  const inverseTwoAlpha = 1 / (2 * alpha)
  for (;;) {
    const uniform1 = sequence.nextOpenUnit()
    const uniform2 = sequence.nextOpenUnit()
    const uniform3 = sequence.nextOpenUnit()
    const cosine = Math.cos(2 * Math.PI * uniform2)
    const delta = -inverseTwoAlpha * (Math.log(uniform1) + cosine * cosine * Math.log(uniform3))
    if (delta > 1) continue
    const uniform4 = sequence.nextOpenUnit()
    if (uniform4 * uniform4 <= 1 - delta) return 1 - 2 * delta
  }
}

function writeHaarRandomSu2(
  buffer: Float64Array,
  offset: number,
  sequence: DeterministicSplitMix64,
): void {
  const component0 = sequence.nextStandardNormal()
  const component1 = sequence.nextStandardNormal()
  const component2 = sequence.nextStandardNormal()
  const component3 = sequence.nextStandardNormal()
  const inverseNorm = 1 / Math.hypot(component0, component1, component2, component3)
  buffer[offset] = component0 * inverseNorm
  buffer[offset + 1] = component1 * inverseNorm
  buffer[offset + 2] = component2 * inverseNorm
  buffer[offset + 3] = component3 * inverseNorm
}

function multiplySu2Quaternions(
  left0: number,
  left1: number,
  left2: number,
  left3: number,
  right0: number,
  right1: number,
  right2: number,
  right3: number,
  output: Float64Array,
  offset = 0,
): void {
  output[offset] = left0 * right0 - left1 * right1 - left2 * right2 - left3 * right3
  output[offset + 1] = left0 * right1 + left1 * right0 - (left2 * right3 - left3 * right2)
  output[offset + 2] = left0 * right2 + left2 * right0 - (left3 * right1 - left1 * right3)
  output[offset + 3] = left0 * right3 + left3 * right0 - (left1 * right2 - left2 * right1)
}

function multiplySu2ByEncodedLink(
  left0: number,
  left1: number,
  left2: number,
  left3: number,
  links: Float64Array,
  encodedLink: number,
  output: Float64Array,
): void {
  const offset = (encodedLink >>> 1) * 4
  const right0 = links[offset]!
  const sign = (encodedLink & 1) === 0 ? 1 : -1
  const right1 = sign * links[offset + 1]!
  const right2 = sign * links[offset + 2]!
  const right3 = sign * links[offset + 3]!
  output[0] = left0 * right0 - left1 * right1 - left2 * right2 - left3 * right3
  output[1] = left0 * right1 + left1 * right0 - (left2 * right3 - left3 * right2)
  output[2] = left0 * right2 + left2 * right0 - (left3 * right1 - left1 * right3)
  output[3] = left0 * right3 + left3 * right0 - (left1 * right2 - left2 * right1)
}

function initializeSu2Links(
  complex: GaugeTwoComplex,
  coldStart: boolean,
  sequence: DeterministicSplitMix64,
): Float64Array {
  const links = new Float64Array(complex.linkCount * 4)
  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    if (coldStart) links[linkIndex * 4] = 1
    else writeHaarRandomSu2(links, linkIndex * 4, sequence)
  }
  return links
}

function sweepSu2Wilson(
  complex: GaugeTwoComplex,
  links: Float64Array,
  beta: number,
  sequence: DeterministicSplitMix64,
  overRelax: boolean,
): void {
  const temporary1 = new Float64Array(4)
  const temporary2 = new Float64Array(4)
  const { stapleOffsets, stapleLength, stapleLink0, stapleLink1, stapleLink2 } = complex

  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    const start = stapleOffsets[linkIndex]!
    const end = stapleOffsets[linkIndex + 1]!
    if (start === end) continue
    let staple0 = 0
    let staple1 = 0
    let staple2 = 0
    let staple3 = 0
    for (let stapleIndex = start; stapleIndex < end; stapleIndex += 1) {
      const firstEncoded = stapleLink0[stapleIndex]!
      const firstOffset = (firstEncoded >>> 1) * 4
      const firstSign = (firstEncoded & 1) === 0 ? 1 : -1
      multiplySu2ByEncodedLink(
        links[firstOffset]!,
        firstSign * links[firstOffset + 1]!,
        firstSign * links[firstOffset + 2]!,
        firstSign * links[firstOffset + 3]!,
        links,
        stapleLink1[stapleIndex]!,
        temporary1,
      )
      if (stapleLength[stapleIndex] === 3) {
        multiplySu2ByEncodedLink(
          temporary1[0]!,
          temporary1[1]!,
          temporary1[2]!,
          temporary1[3]!,
          links,
          stapleLink2[stapleIndex]!,
          temporary2,
        )
        staple0 += beta * temporary2[0]!
        staple1 += beta * temporary2[1]!
        staple2 += beta * temporary2[2]!
        staple3 += beta * temporary2[3]!
      } else {
        staple0 += beta * temporary1[0]!
        staple1 += beta * temporary1[1]!
        staple2 += beta * temporary1[2]!
        staple3 += beta * temporary1[3]!
      }
    }
    const norm = Math.hypot(staple0, staple1, staple2, staple3)
    const linkOffset = linkIndex * 4
    if (norm < 1e-12) {
      if (!overRelax) writeHaarRandomSu2(links, linkOffset, sequence)
      continue
    }
    const inverseNorm = 1 / norm
    const unit0 = staple0 * inverseNorm
    const unit1 = staple1 * inverseNorm
    const unit2 = staple2 * inverseNorm
    const unit3 = staple3 * inverseNorm
    if (overRelax) {
      const current0 = links[linkOffset]!
      const current1 = links[linkOffset + 1]!
      const current2 = links[linkOffset + 2]!
      const current3 = links[linkOffset + 3]!
      const inner = current0 * unit0 - current1 * unit1 - current2 * unit2 - current3 * unit3
      const reflected0 = 2 * inner * unit0 - current0
      const reflected1 = -2 * inner * unit1 - current1
      const reflected2 = -2 * inner * unit2 - current2
      const reflected3 = -2 * inner * unit3 - current3
      const inverseResult = 1 / Math.hypot(reflected0, reflected1, reflected2, reflected3)
      links[linkOffset] = reflected0 * inverseResult
      links[linkOffset + 1] = reflected1 * inverseResult
      links[linkOffset + 2] = reflected2 * inverseResult
      links[linkOffset + 3] = reflected3 * inverseResult
    } else {
      const sampled0 = sampleSu2HeatbathComponentZero(norm, sequence)
      const sinTheta = Math.sqrt(Math.max(0, 1 - sampled0 * sampled0))
      const cosPhi = 2 * sequence.nextOpenUnit() - 1
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
      const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
      const sampled1 = sinTheta * sinPhi * Math.cos(azimuth)
      const sampled2 = sinTheta * sinPhi * Math.sin(azimuth)
      const sampled3 = sinTheta * cosPhi
      const conjugate1 = -unit1
      const conjugate2 = -unit2
      const conjugate3 = -unit3
      const result0 =
        sampled0 * unit0 - sampled1 * conjugate1 - sampled2 * conjugate2 - sampled3 * conjugate3
      const result1 =
        sampled0 * conjugate1 + sampled1 * unit0 - (sampled2 * conjugate3 - sampled3 * conjugate2)
      const result2 =
        sampled0 * conjugate2 + sampled2 * unit0 - (sampled3 * conjugate1 - sampled1 * conjugate3)
      const result3 =
        sampled0 * conjugate3 + sampled3 * unit0 - (sampled1 * conjugate2 - sampled2 * conjugate1)
      const inverseResult = 1 / Math.hypot(result0, result1, result2, result3)
      links[linkOffset] = result0 * inverseResult
      links[linkOffset + 1] = result1 * inverseResult
      links[linkOffset + 2] = result2 * inverseResult
      links[linkOffset + 3] = result3 * inverseResult
    }
  }
}

function measureSu2MeanPlaquette(complex: GaugeTwoComplex, links: Float64Array): number {
  const temporary = new Float64Array(4)
  let sum = 0
  for (let plaquetteIndex = 0; plaquetteIndex < complex.plaquetteCount; plaquetteIndex += 1) {
    const start = complex.plaquetteOffsets[plaquetteIndex]!
    const end = complex.plaquetteOffsets[plaquetteIndex + 1]!
    const firstEncoded = complex.plaquetteLinks[start]!
    const firstOffset = (firstEncoded >>> 1) * 4
    const firstSign = (firstEncoded & 1) === 0 ? 1 : -1
    let current0 = links[firstOffset]!
    let current1 = firstSign * links[firstOffset + 1]!
    let current2 = firstSign * links[firstOffset + 2]!
    let current3 = firstSign * links[firstOffset + 3]!
    for (let position = start + 1; position < end; position += 1) {
      multiplySu2ByEncodedLink(
        current0,
        current1,
        current2,
        current3,
        links,
        complex.plaquetteLinks[position]!,
        temporary,
      )
      current0 = temporary[0]!
      current1 = temporary[1]!
      current2 = temporary[2]!
      current3 = temporary[3]!
    }
    sum += current0
  }
  return sum / complex.plaquetteCount
}

// Exact SU(3) flat-array representation (18 Float64 per matrix: row-major real, imaginary)

const SU3_SUBGROUP_PAIRS: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [1, 2],
]

function setIdentitySu3(buffer: Float64Array, offset: number): void {
  buffer.fill(0, offset, offset + 18)
  buffer[offset] = 1
  buffer[offset + 8] = 1
  buffer[offset + 16] = 1
}

function reunitarizeSu3InPlace(buffer: Float64Array, offset: number): void {
  const normFirst = Math.hypot(
    buffer[offset]!,
    buffer[offset + 1]!,
    buffer[offset + 2]!,
    buffer[offset + 3]!,
    buffer[offset + 4]!,
    buffer[offset + 5]!,
  )
  const inverseFirst = 1 / normFirst
  for (let entry = 0; entry < 6; entry += 1) {
    buffer[offset + entry] = buffer[offset + entry]! * inverseFirst
  }

  const dotReal =
    buffer[offset]! * buffer[offset + 6]! +
    buffer[offset + 1]! * buffer[offset + 7]! +
    buffer[offset + 2]! * buffer[offset + 8]! +
    buffer[offset + 3]! * buffer[offset + 9]! +
    buffer[offset + 4]! * buffer[offset + 10]! +
    buffer[offset + 5]! * buffer[offset + 11]!
  const dotImaginary =
    buffer[offset]! * buffer[offset + 7]! -
    buffer[offset + 1]! * buffer[offset + 6]! +
    buffer[offset + 2]! * buffer[offset + 9]! -
    buffer[offset + 3]! * buffer[offset + 8]! +
    buffer[offset + 4]! * buffer[offset + 11]! -
    buffer[offset + 5]! * buffer[offset + 10]!

  for (let columnIndex = 0; columnIndex < 3; columnIndex += 1) {
    const firstReal = buffer[offset + 2 * columnIndex]!
    const firstImaginary = buffer[offset + 2 * columnIndex + 1]!
    buffer[offset + 6 + 2 * columnIndex] =
      buffer[offset + 6 + 2 * columnIndex]! - (dotReal * firstReal - dotImaginary * firstImaginary)
    buffer[offset + 7 + 2 * columnIndex] =
      buffer[offset + 7 + 2 * columnIndex]! - (dotReal * firstImaginary + dotImaginary * firstReal)
  }

  const inverseSecond =
    1 /
    Math.hypot(
      buffer[offset + 6]!,
      buffer[offset + 7]!,
      buffer[offset + 8]!,
      buffer[offset + 9]!,
      buffer[offset + 10]!,
      buffer[offset + 11]!,
    )
  for (let entry = 6; entry < 12; entry += 1) {
    buffer[offset + entry] = buffer[offset + entry]! * inverseSecond
  }

  const firstRow0Real = buffer[offset]!
  const firstRow0Imaginary = buffer[offset + 1]!
  const firstRow1Real = buffer[offset + 2]!
  const firstRow1Imaginary = buffer[offset + 3]!
  const firstRow2Real = buffer[offset + 4]!
  const firstRow2Imaginary = buffer[offset + 5]!
  const secondRow0Real = buffer[offset + 6]!
  const secondRow0Imaginary = buffer[offset + 7]!
  const secondRow1Real = buffer[offset + 8]!
  const secondRow1Imaginary = buffer[offset + 9]!
  const secondRow2Real = buffer[offset + 10]!
  const secondRow2Imaginary = buffer[offset + 11]!

  const cross0Real =
    firstRow1Real * secondRow2Real -
    firstRow1Imaginary * secondRow2Imaginary -
    (firstRow2Real * secondRow1Real - firstRow2Imaginary * secondRow1Imaginary)
  const cross0Imaginary =
    firstRow1Real * secondRow2Imaginary +
    firstRow1Imaginary * secondRow2Real -
    (firstRow2Real * secondRow1Imaginary + firstRow2Imaginary * secondRow1Real)
  const cross1Real =
    firstRow2Real * secondRow0Real -
    firstRow2Imaginary * secondRow0Imaginary -
    (firstRow0Real * secondRow2Real - firstRow0Imaginary * secondRow2Imaginary)
  const cross1Imaginary =
    firstRow2Real * secondRow0Imaginary +
    firstRow2Imaginary * secondRow0Real -
    (firstRow0Real * secondRow2Imaginary + firstRow0Imaginary * secondRow2Real)
  const cross2Real =
    firstRow0Real * secondRow1Real -
    firstRow0Imaginary * secondRow1Imaginary -
    (firstRow1Real * secondRow0Real - firstRow1Imaginary * secondRow0Imaginary)
  const cross2Imaginary =
    firstRow0Real * secondRow1Imaginary +
    firstRow0Imaginary * secondRow1Real -
    (firstRow1Real * secondRow0Imaginary + firstRow1Imaginary * secondRow0Real)

  buffer[offset + 12] = cross0Real
  buffer[offset + 13] = -cross0Imaginary
  buffer[offset + 14] = cross1Real
  buffer[offset + 15] = -cross1Imaginary
  buffer[offset + 16] = cross2Real
  buffer[offset + 17] = -cross2Imaginary
}

function writeHaarRandomSu3(
  buffer: Float64Array,
  offset: number,
  sequence: DeterministicSplitMix64,
): void {
  for (let entry = 0; entry < 12; entry += 1) {
    buffer[offset + entry] = sequence.nextStandardNormal()
  }
  reunitarizeSu3InPlace(buffer, offset)
}

function measureSu3UnitarityAndDeterminantError(
  buffer: Float64Array,
  offset: number,
): { readonly unitarityError: number; readonly determinantError: number } {
  let maximumError = 0
  for (let rowIndex = 0; rowIndex < 3; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < 3; columnIndex += 1) {
      let realSum = 0
      let imaginarySum = 0
      for (let innerIndex = 0; innerIndex < 3; innerIndex += 1) {
        const leftReal = buffer[offset + innerIndex * 6 + 2 * rowIndex]!
        const leftImaginary = -buffer[offset + innerIndex * 6 + 2 * rowIndex + 1]!
        const rightReal = buffer[offset + innerIndex * 6 + 2 * columnIndex]!
        const rightImaginary = buffer[offset + innerIndex * 6 + 2 * columnIndex + 1]!
        realSum += leftReal * rightReal - leftImaginary * rightImaginary
        imaginarySum += leftReal * rightImaginary + leftImaginary * rightReal
      }
      const error = Math.hypot(realSum - (rowIndex === columnIndex ? 1 : 0), imaginarySum)
      if (error > maximumError) maximumError = error
    }
  }
  const entryAt = (rowIndex: number, columnIndex: number): readonly [number, number] => [
    buffer[offset + rowIndex * 6 + 2 * columnIndex]!,
    buffer[offset + rowIndex * 6 + 2 * columnIndex + 1]!,
  ]
  const multiplyPair = (
    left: readonly [number, number],
    right: readonly [number, number],
  ): readonly [number, number] => [
    left[0] * right[0] - left[1] * right[1],
    left[0] * right[1] + left[1] * right[0],
  ]
  const subtractPair = (
    left: readonly [number, number],
    right: readonly [number, number],
  ): readonly [number, number] => [left[0] - right[0], left[1] - right[1]]

  const term0 = multiplyPair(
    entryAt(0, 0),
    subtractPair(multiplyPair(entryAt(1, 1), entryAt(2, 2)), multiplyPair(entryAt(1, 2), entryAt(2, 1))),
  )
  const term1 = multiplyPair(
    entryAt(0, 1),
    subtractPair(multiplyPair(entryAt(1, 0), entryAt(2, 2)), multiplyPair(entryAt(1, 2), entryAt(2, 0))),
  )
  const term2 = multiplyPair(
    entryAt(0, 2),
    subtractPair(multiplyPair(entryAt(1, 0), entryAt(2, 1)), multiplyPair(entryAt(1, 1), entryAt(2, 0))),
  )
  const determinantReal = term0[0] - term1[0] + term2[0]
  const determinantImaginary = term0[1] - term1[1] + term2[1]
  return {
    unitarityError: maximumError,
    determinantError: Math.hypot(determinantReal - 1, determinantImaginary),
  }
}

function loadEncodedSu3(links: Float64Array, encodedLink: number, output: Float64Array): void {
  const baseOffset = (encodedLink >>> 1) * 18
  if ((encodedLink & 1) === 0) {
    for (let index = 0; index < 18; index += 1) output[index] = links[baseOffset + index]!
  } else {
    for (let rowIndex = 0; rowIndex < 3; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < 3; columnIndex += 1) {
        output[rowIndex * 6 + 2 * columnIndex] = links[baseOffset + columnIndex * 6 + 2 * rowIndex]!
        output[rowIndex * 6 + 2 * columnIndex + 1] =
          -links[baseOffset + columnIndex * 6 + 2 * rowIndex + 1]!
      }
    }
  }
}

function multiplySu3ByEncodedLink(
  left: Float64Array,
  leftOffset: number,
  links: Float64Array,
  encodedLink: number,
  output: Float64Array,
  outputOffset: number,
): void {
  const baseOffset = (encodedLink >>> 1) * 18
  const isDagger = (encodedLink & 1) === 1
  for (let rowIndex = 0; rowIndex < 3; rowIndex += 1) {
    const leftRow = leftOffset + rowIndex * 6
    const outputRow = outputOffset + rowIndex * 6
    const left0Real = left[leftRow]!
    const left0Imaginary = left[leftRow + 1]!
    const left1Real = left[leftRow + 2]!
    const left1Imaginary = left[leftRow + 3]!
    const left2Real = left[leftRow + 4]!
    const left2Imaginary = left[leftRow + 5]!
    for (let columnIndex = 0; columnIndex < 3; columnIndex += 1) {
      let right0Real: number
      let right0Imaginary: number
      let right1Real: number
      let right1Imaginary: number
      let right2Real: number
      let right2Imaginary: number
      if (!isDagger) {
        right0Real = links[baseOffset + 2 * columnIndex]!
        right0Imaginary = links[baseOffset + 2 * columnIndex + 1]!
        right1Real = links[baseOffset + 6 + 2 * columnIndex]!
        right1Imaginary = links[baseOffset + 6 + 2 * columnIndex + 1]!
        right2Real = links[baseOffset + 12 + 2 * columnIndex]!
        right2Imaginary = links[baseOffset + 12 + 2 * columnIndex + 1]!
      } else {
        const rightRow = baseOffset + columnIndex * 6
        right0Real = links[rightRow]!
        right0Imaginary = -links[rightRow + 1]!
        right1Real = links[rightRow + 2]!
        right1Imaginary = -links[rightRow + 3]!
        right2Real = links[rightRow + 4]!
        right2Imaginary = -links[rightRow + 5]!
      }
      output[outputRow + 2 * columnIndex] =
        left0Real * right0Real -
        left0Imaginary * right0Imaginary +
        left1Real * right1Real -
        left1Imaginary * right1Imaginary +
        left2Real * right2Real -
        left2Imaginary * right2Imaginary
      output[outputRow + 2 * columnIndex + 1] =
        left0Real * right0Imaginary +
        left0Imaginary * right0Real +
        left1Real * right1Imaginary +
        left1Imaginary * right1Real +
        left2Real * right2Imaginary +
        left2Imaginary * right2Real
    }
  }
}

function multiplySu3Matrices(
  left: Float64Array,
  leftOffset: number,
  right: Float64Array,
  rightOffset: number,
  output: Float64Array,
): void {
  for (let rowIndex = 0; rowIndex < 3; rowIndex += 1) {
    const leftRow = leftOffset + rowIndex * 6
    const outputRow = rowIndex * 6
    const left0Real = left[leftRow]!
    const left0Imaginary = left[leftRow + 1]!
    const left1Real = left[leftRow + 2]!
    const left1Imaginary = left[leftRow + 3]!
    const left2Real = left[leftRow + 4]!
    const left2Imaginary = left[leftRow + 5]!
    for (let columnIndex = 0; columnIndex < 3; columnIndex += 1) {
      const right0Real = right[rightOffset + 2 * columnIndex]!
      const right0Imaginary = right[rightOffset + 2 * columnIndex + 1]!
      const right1Real = right[rightOffset + 6 + 2 * columnIndex]!
      const right1Imaginary = right[rightOffset + 6 + 2 * columnIndex + 1]!
      const right2Real = right[rightOffset + 12 + 2 * columnIndex]!
      const right2Imaginary = right[rightOffset + 12 + 2 * columnIndex + 1]!
      output[outputRow + 2 * columnIndex] =
        left0Real * right0Real -
        left0Imaginary * right0Imaginary +
        left1Real * right1Real -
        left1Imaginary * right1Imaginary +
        left2Real * right2Real -
        left2Imaginary * right2Imaginary
      output[outputRow + 2 * columnIndex + 1] =
        left0Real * right0Imaginary +
        left0Imaginary * right0Real +
        left1Real * right1Imaginary +
        left1Imaginary * right1Real +
        left2Real * right2Imaginary +
        left2Imaginary * right2Real
    }
  }
}

function leftMultiplySu2SubgroupInSu3(
  buffer: Float64Array,
  offset: number,
  firstRow: number,
  secondRow: number,
  entry00Real: number,
  entry00Imaginary: number,
  entry01Real: number,
  entry01Imaginary: number,
): void {
  const entry10Real = -entry01Real
  const entry10Imaginary = entry01Imaginary
  const entry11Real = entry00Real
  const entry11Imaginary = -entry00Imaginary
  const firstOffset = offset + firstRow * 6
  const secondOffset = offset + secondRow * 6
  for (let columnIndex = 0; columnIndex < 3; columnIndex += 1) {
    const shift = columnIndex * 2
    const firstReal = buffer[firstOffset + shift]!
    const firstImaginary = buffer[firstOffset + shift + 1]!
    const secondReal = buffer[secondOffset + shift]!
    const secondImaginary = buffer[secondOffset + shift + 1]!
    buffer[firstOffset + shift] =
      entry00Real * firstReal -
      entry00Imaginary * firstImaginary +
      entry01Real * secondReal -
      entry01Imaginary * secondImaginary
    buffer[firstOffset + shift + 1] =
      entry00Real * firstImaginary +
      entry00Imaginary * firstReal +
      entry01Real * secondImaginary +
      entry01Imaginary * secondReal
    buffer[secondOffset + shift] =
      entry10Real * firstReal -
      entry10Imaginary * firstImaginary +
      entry11Real * secondReal -
      entry11Imaginary * secondImaginary
    buffer[secondOffset + shift + 1] =
      entry10Real * firstImaginary +
      entry10Imaginary * firstReal +
      entry11Real * secondImaginary +
      entry11Imaginary * secondReal
  }
}

function initializeSu3Links(
  complex: GaugeTwoComplex,
  coldStart: boolean,
  sequence: DeterministicSplitMix64,
): Float64Array {
  const links = new Float64Array(complex.linkCount * 18)
  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    if (coldStart) setIdentitySu3(links, linkIndex * 18)
    else writeHaarRandomSu3(links, linkIndex * 18, sequence)
  }
  return links
}

function accumulateEncodedSu3ProductIntoStaple(
  links: Float64Array,
  encodedFirst: number,
  encodedSecond: number,
  beta: number,
  stapleSum: Float64Array,
): void {
  const firstBase = (encodedFirst >>> 1) * 18
  const firstDagger = (encodedFirst & 1) === 1
  const secondBase = (encodedSecond >>> 1) * 18
  const secondDagger = (encodedSecond & 1) === 1
  for (let rowIndex = 0; rowIndex < 3; rowIndex += 1) {
    let left0Real: number
    let left0Imaginary: number
    let left1Real: number
    let left1Imaginary: number
    let left2Real: number
    let left2Imaginary: number
    if (!firstDagger) {
      const leftRow = firstBase + rowIndex * 6
      left0Real = links[leftRow]!
      left0Imaginary = links[leftRow + 1]!
      left1Real = links[leftRow + 2]!
      left1Imaginary = links[leftRow + 3]!
      left2Real = links[leftRow + 4]!
      left2Imaginary = links[leftRow + 5]!
    } else {
      const columnShift = 2 * rowIndex
      left0Real = links[firstBase + columnShift]!
      left0Imaginary = -links[firstBase + columnShift + 1]!
      left1Real = links[firstBase + 6 + columnShift]!
      left1Imaginary = -links[firstBase + 6 + columnShift + 1]!
      left2Real = links[firstBase + 12 + columnShift]!
      left2Imaginary = -links[firstBase + 12 + columnShift + 1]!
    }
    const outputRow = rowIndex * 6
    for (let columnIndex = 0; columnIndex < 3; columnIndex += 1) {
      let right0Real: number
      let right0Imaginary: number
      let right1Real: number
      let right1Imaginary: number
      let right2Real: number
      let right2Imaginary: number
      if (!secondDagger) {
        const columnShift = 2 * columnIndex
        right0Real = links[secondBase + columnShift]!
        right0Imaginary = links[secondBase + columnShift + 1]!
        right1Real = links[secondBase + 6 + columnShift]!
        right1Imaginary = links[secondBase + 6 + columnShift + 1]!
        right2Real = links[secondBase + 12 + columnShift]!
        right2Imaginary = links[secondBase + 12 + columnShift + 1]!
      } else {
        const rightRow = secondBase + columnIndex * 6
        right0Real = links[rightRow]!
        right0Imaginary = -links[rightRow + 1]!
        right1Real = links[rightRow + 2]!
        right1Imaginary = -links[rightRow + 3]!
        right2Real = links[rightRow + 4]!
        right2Imaginary = -links[rightRow + 5]!
      }
      stapleSum[outputRow + 2 * columnIndex] =
        stapleSum[outputRow + 2 * columnIndex]! +
        beta *
          (left0Real * right0Real -
            left0Imaginary * right0Imaginary +
            left1Real * right1Real -
            left1Imaginary * right1Imaginary +
            left2Real * right2Real -
            left2Imaginary * right2Imaginary)
      stapleSum[outputRow + 2 * columnIndex + 1] =
        stapleSum[outputRow + 2 * columnIndex + 1]! +
        beta *
          (left0Real * right0Imaginary +
            left0Imaginary * right0Real +
            left1Real * right1Imaginary +
            left1Imaginary * right1Real +
            left2Real * right2Imaginary +
            left2Imaginary * right2Real)
    }
  }
}

function sweepSu3CabibboMarinari(
  complex: GaugeTwoComplex,
  links: Float64Array,
  beta: number,
  sequence: DeterministicSplitMix64,
  overRelax: boolean,
): void {
  const temporary0 = new Float64Array(18)
  const temporary1 = new Float64Array(18)
  const temporary2 = new Float64Array(18)
  const stapleSum = new Float64Array(18)
  const { stapleOffsets, stapleLength, stapleLink0, stapleLink1, stapleLink2 } = complex

  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    const start = stapleOffsets[linkIndex]!
    const end = stapleOffsets[linkIndex + 1]!
    if (start === end) continue
    stapleSum.fill(0)
    for (let stapleIndex = start; stapleIndex < end; stapleIndex += 1) {
      if (stapleLength[stapleIndex] === 2) {
        accumulateEncodedSu3ProductIntoStaple(
          links,
          stapleLink0[stapleIndex]!,
          stapleLink1[stapleIndex]!,
          beta,
          stapleSum,
        )
      } else {
        loadEncodedSu3(links, stapleLink0[stapleIndex]!, temporary0)
        multiplySu3ByEncodedLink(temporary0, 0, links, stapleLink1[stapleIndex]!, temporary1, 0)
        multiplySu3ByEncodedLink(temporary1, 0, links, stapleLink2[stapleIndex]!, temporary2, 0)
        for (let entry = 0; entry < 18; entry += 1) {
          stapleSum[entry] = stapleSum[entry]! + beta * temporary2[entry]!
        }
      }
    }
    const linkOffset = linkIndex * 18
    for (const [firstRow, secondRow] of SU3_SUBGROUP_PAIRS) {
      const firstRowOffset = linkOffset + firstRow * 6
      const secondRowOffset = linkOffset + secondRow * 6
      const uFirst0Real = links[firstRowOffset]!
      const uFirst0Imaginary = links[firstRowOffset + 1]!
      const uFirst1Real = links[firstRowOffset + 2]!
      const uFirst1Imaginary = links[firstRowOffset + 3]!
      const uFirst2Real = links[firstRowOffset + 4]!
      const uFirst2Imaginary = links[firstRowOffset + 5]!
      const uSecond0Real = links[secondRowOffset]!
      const uSecond0Imaginary = links[secondRowOffset + 1]!
      const uSecond1Real = links[secondRowOffset + 2]!
      const uSecond1Imaginary = links[secondRowOffset + 3]!
      const uSecond2Real = links[secondRowOffset + 4]!
      const uSecond2Imaginary = links[secondRowOffset + 5]!

      const columnFirst = 2 * firstRow
      const columnSecond = 2 * secondRow
      const s0FirstReal = stapleSum[columnFirst]!
      const s0FirstImaginary = stapleSum[columnFirst + 1]!
      const s1FirstReal = stapleSum[6 + columnFirst]!
      const s1FirstImaginary = stapleSum[6 + columnFirst + 1]!
      const s2FirstReal = stapleSum[12 + columnFirst]!
      const s2FirstImaginary = stapleSum[12 + columnFirst + 1]!

      const s0SecondReal = stapleSum[columnSecond]!
      const s0SecondImaginary = stapleSum[columnSecond + 1]!
      const s1SecondReal = stapleSum[6 + columnSecond]!
      const s1SecondImaginary = stapleSum[6 + columnSecond + 1]!
      const s2SecondReal = stapleSum[12 + columnSecond]!
      const s2SecondImaginary = stapleSum[12 + columnSecond + 1]!

      const productFirstFirstReal =
        uFirst0Real * s0FirstReal -
        uFirst0Imaginary * s0FirstImaginary +
        uFirst1Real * s1FirstReal -
        uFirst1Imaginary * s1FirstImaginary +
        uFirst2Real * s2FirstReal -
        uFirst2Imaginary * s2FirstImaginary
      const productFirstFirstImaginary =
        uFirst0Real * s0FirstImaginary +
        uFirst0Imaginary * s0FirstReal +
        uFirst1Real * s1FirstImaginary +
        uFirst1Imaginary * s1FirstReal +
        uFirst2Real * s2FirstImaginary +
        uFirst2Imaginary * s2FirstReal

      const productFirstSecondReal =
        uFirst0Real * s0SecondReal -
        uFirst0Imaginary * s0SecondImaginary +
        uFirst1Real * s1SecondReal -
        uFirst1Imaginary * s1SecondImaginary +
        uFirst2Real * s2SecondReal -
        uFirst2Imaginary * s2SecondImaginary
      const productFirstSecondImaginary =
        uFirst0Real * s0SecondImaginary +
        uFirst0Imaginary * s0SecondReal +
        uFirst1Real * s1SecondImaginary +
        uFirst1Imaginary * s1SecondReal +
        uFirst2Real * s2SecondImaginary +
        uFirst2Imaginary * s2SecondReal

      const productSecondFirstReal =
        uSecond0Real * s0FirstReal -
        uSecond0Imaginary * s0FirstImaginary +
        uSecond1Real * s1FirstReal -
        uSecond1Imaginary * s1FirstImaginary +
        uSecond2Real * s2FirstReal -
        uSecond2Imaginary * s2FirstImaginary
      const productSecondFirstImaginary =
        uSecond0Real * s0FirstImaginary +
        uSecond0Imaginary * s0FirstReal +
        uSecond1Real * s1FirstImaginary +
        uSecond1Imaginary * s1FirstReal +
        uSecond2Real * s2FirstImaginary +
        uSecond2Imaginary * s2FirstReal

      const productSecondSecondReal =
        uSecond0Real * s0SecondReal -
        uSecond0Imaginary * s0SecondImaginary +
        uSecond1Real * s1SecondReal -
        uSecond1Imaginary * s1SecondImaginary +
        uSecond2Real * s2SecondReal -
        uSecond2Imaginary * s2SecondImaginary
      const productSecondSecondImaginary =
        uSecond0Real * s0SecondImaginary +
        uSecond0Imaginary * s0SecondReal +
        uSecond1Real * s1SecondImaginary +
        uSecond1Imaginary * s1SecondReal +
        uSecond2Real * s2SecondImaginary +
        uSecond2Imaginary * s2SecondReal

      const staple0 = productFirstFirstReal + productSecondSecondReal
      const staple1 = -(productFirstSecondImaginary + productSecondFirstImaginary)
      const staple2 = productSecondFirstReal - productFirstSecondReal
      const staple3 = -(productFirstFirstImaginary - productSecondSecondImaginary)
      const norm = Math.hypot(staple0, staple1, staple2, staple3)
      if (norm < 1e-12) continue
      const inverseNorm = 1 / norm
      const unit0 = staple0 * inverseNorm
      const unit1 = staple1 * inverseNorm
      const unit2 = staple2 * inverseNorm
      const unit3 = staple3 * inverseNorm
      if (overRelax) {
        const rotation0 = 2 * unit0 * unit0 - 1
        const rotation1 = 2 * unit0 * unit1
        const rotation2 = 2 * unit0 * unit2
        const rotation3 = 2 * unit0 * unit3
        leftMultiplySu2SubgroupInSu3(
          links,
          linkOffset,
          firstRow,
          secondRow,
          rotation0,
          rotation3,
          rotation2,
          rotation1,
        )
      } else {
        const sampled0 = sampleSu2HeatbathComponentZero(norm / 3, sequence)
        const sinTheta = Math.sqrt(Math.max(0, 1 - sampled0 * sampled0))
        const cosPhi = 2 * sequence.nextOpenUnit() - 1
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
        const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
        const sampled1 = sinTheta * sinPhi * Math.cos(azimuth)
        const sampled2 = sinTheta * sinPhi * Math.sin(azimuth)
        const sampled3 = sinTheta * cosPhi
        const rotation0 = sampled0 * unit0 - sampled1 * unit1 - sampled2 * unit2 - sampled3 * unit3
        const rotation1 = sampled0 * unit1 + sampled1 * unit0 - (sampled2 * unit3 - sampled3 * unit2)
        const rotation2 = sampled0 * unit2 + sampled2 * unit0 - (sampled3 * unit1 - sampled1 * unit3)
        const rotation3 = sampled0 * unit3 + sampled3 * unit0 - (sampled1 * unit2 - sampled2 * unit1)
        leftMultiplySu2SubgroupInSu3(
          links,
          linkOffset,
          firstRow,
          secondRow,
          rotation0,
          rotation3,
          rotation2,
          rotation1,
        )
      }
    }
    reunitarizeSu3InPlace(links, linkOffset)
  }
}

function measureSu3MeanPlaquette(complex: GaugeTwoComplex, links: Float64Array): number {
  const current = new Float64Array(18)
  const next = new Float64Array(18)
  let sum = 0
  for (let plaquetteIndex = 0; plaquetteIndex < complex.plaquetteCount; plaquetteIndex += 1) {
    const start = complex.plaquetteOffsets[plaquetteIndex]!
    const end = complex.plaquetteOffsets[plaquetteIndex + 1]!
    loadEncodedSu3(links, complex.plaquetteLinks[start]!, current)
    for (let position = start + 1; position < end; position += 1) {
      multiplySu3ByEncodedLink(current, 0, links, complex.plaquetteLinks[position]!, next, 0)
      current.set(next)
    }
    sum += (current[0]! + current[8]! + current[16]!) / 3
  }
  return sum / complex.plaquetteCount
}

export interface DeterministicMeanFieldDiagnostics {
  readonly linkPlaquetteCoordinationZ3: number
  readonly su2MeanFieldCriticalBeta: number
  readonly su2MeanFieldJumpAmplitude: number
  readonly su3MeanFieldCriticalBeta: number
  readonly su3MeanFieldJumpAmplitude: number
  readonly su2WeakCouplingEquipartitionSlope: number
  readonly su3WeakCouplingEquipartitionSlope: number
}

export function computeDeterministicMeanFieldDiagnostics(
  coordinationZ3 = 5,
): DeterministicMeanFieldDiagnostics {
  // Deterministic 5-plaquette-per-link triangular mean-field self-consistency:
  //   SU(2): v = I_2(z * beta * v^2) / I_1(z * beta * v^2), P = v^3
  //   SU(3): v = <(1/3) Re Tr U>_{exp((beta/3) * z * v^2 * Re Tr U)} via exact 2D Weyl-Cartan quadrature, P = v^3
  const solveSu2Branch = (beta: number, cold: boolean): number => {
    let meanLink = cold ? 0.99 : 0.01
    for (let iteration = 0; iteration < 200; iteration += 1) {
      const nextLink = evaluateExactBesselRatioI2OverI1(coordinationZ3 * beta * meanLink * meanLink)
      if (Math.abs(nextLink - meanLink) < 1e-12) {
        meanLink = nextLink
        break
      }
      meanLink = nextLink
    }
    return meanLink * meanLink * meanLink
  }

  // Exact SU(3) single-link mean <(1/3) Re Tr U> with Boltzmann weight exp((2/3) * alpha * Re Tr U)
  // Using Weyl integration formula over Cartan angles (theta_1, theta_2) in [-pi, pi]^2 (24x24 midpoint rule, exact for trigonometric polynomials!)
  const su3MeanLinkAtField = (effectiveField: number): number => {
    if (effectiveField < 1e-12) return 0
    const gridCount = 24
    const step = (2 * Math.PI) / gridCount
    let maximumExponent = -Infinity
    const traces = new Float64Array(gridCount * gridCount)
    const haarWeights = new Float64Array(gridCount * gridCount)
    for (let firstIndex = 0; firstIndex < gridCount; firstIndex += 1) {
      const theta1 = -Math.PI + (firstIndex + 0.5) * step
      for (let secondIndex = 0; secondIndex < gridCount; secondIndex += 1) {
        const theta2 = -Math.PI + (secondIndex + 0.5) * step
        const theta3 = -(theta1 + theta2)
        const realTrace = Math.cos(theta1) + Math.cos(theta2) + Math.cos(theta3)
        const sin12 = Math.sin(0.5 * (theta1 - theta2))
        const sin23 = Math.sin(0.5 * (theta2 - theta3))
        const sin31 = Math.sin(0.5 * (theta3 - theta1))
        const vandermondeSquared = sin12 * sin12 * sin23 * sin23 * sin31 * sin31
        const flatIndex = firstIndex * gridCount + secondIndex
        traces[flatIndex] = realTrace
        haarWeights[flatIndex] = vandermondeSquared
        const exponent = (effectiveField * realTrace) / 3
        if (exponent > maximumExponent) maximumExponent = exponent
      }
    }
    let numerator = 0
    let denominator = 0
    for (let flatIndex = 0; flatIndex < gridCount * gridCount; flatIndex += 1) {
      const realTrace = traces[flatIndex]!
      const weight =
        haarWeights[flatIndex]! * Math.exp((effectiveField * realTrace) / 3 - maximumExponent)
      numerator += (realTrace / 3) * weight
      denominator += weight
    }
    return numerator / denominator
  }

  const solveSu3Branch = (beta: number, cold: boolean): number => {
    let meanLink = cold ? 0.99 : 0.01
    for (let iteration = 0; iteration < 200; iteration += 1) {
      const nextLink = su3MeanLinkAtField(coordinationZ3 * beta * meanLink * meanLink)
      if (Math.abs(nextLink - meanLink) < 1e-12) {
        meanLink = nextLink
        break
      }
      meanLink = nextLink
    }
    return meanLink * meanLink * meanLink
  }

  let su2CriticalBeta = 0
  let su2Jump = 0
  for (let beta = 0.5; beta <= 6.0; beta += 0.02) {
    const cold = solveSu2Branch(beta, true)
    if (cold > 0.1) {
      su2CriticalBeta = beta
      su2Jump = cold
      break
    }
  }

  let su3CriticalBeta = 0
  let su3Jump = 0
  for (let beta = 2.0; beta <= 12.0; beta += 0.04) {
    const cold = solveSu3Branch(beta, true)
    if (cold > 0.1) {
      su3CriticalBeta = beta
      su3Jump = cold
      break
    }
  }

  return {
    linkPlaquetteCoordinationZ3: coordinationZ3,
    su2MeanFieldCriticalBeta: su2CriticalBeta,
    su2MeanFieldJumpAmplitude: su2Jump,
    su3MeanFieldCriticalBeta: su3CriticalBeta,
    su3MeanFieldJumpAmplitude: su3Jump,
    su2WeakCouplingEquipartitionSlope: (3 * 15) / (2 * (80 / 3)),
    su3WeakCouplingEquipartitionSlope: (4 * 15) / (80 / 3),
  }
}

export interface GaugeEngineVerificationReport {
  readonly bitReproducible: boolean
  readonly su2HeatbathBesselMaximumZScore: number
  readonly su2GaugeInvarianceError: number
  readonly su2OverRelaxationDrift: number
  readonly su3UnitarityMaximumError: number
  readonly su3DeterminantMaximumError: number
  readonly su3GaugeInvarianceError: number
  readonly su3OverRelaxationDrift: number
  readonly su2EquipartitionRatioQ2: number
  readonly su3EquipartitionRatioQ2: number
}

export function runGaugeEngineVerification(q2: ClosedQuotientPackage): GaugeEngineVerificationReport {
  const complex = q2.threeCycleComplex
  const cohomology = q2.report.threeCycleCohomology

  // 1. SU(2) heatbath Bessel I_2 / I_1 check
  const besselSequence = new DeterministicSplitMix64(0x51535031n)
  let maximumZScore = 0
  for (const alpha of [0.5, 1.5, 4.0]) {
    const exactMean = evaluateExactBesselRatioI2OverI1(alpha)
    const sampleCount = 16000
    let sum = 0
    let sumSquared = 0
    for (let sampleIndex = 0; sampleIndex < sampleCount; sampleIndex += 1) {
      const value = sampleSu2HeatbathComponentZero(alpha, besselSequence)
      sum += value
      sumSquared += value * value
    }
    const mean = sum / sampleCount
    const standardError = Math.sqrt(
      Math.max(1e-12, (sumSquared / sampleCount - mean * mean) / sampleCount),
    )
    const zScore = Math.abs(mean - exactMean) / standardError
    if (zScore > maximumZScore) maximumZScore = zScore
  }

  // 2. SU(2) gauge invariance & over-relaxation action conservation
  const su2Sequence = new DeterministicSplitMix64(0x51535032n)
  const su2Links = initializeSu2Links(complex, false, su2Sequence)
  sweepSu2Wilson(complex, su2Links, 2.8, su2Sequence, false)
  const su2Before = measureSu2MeanPlaquette(complex, su2Links)
  const su2OverRelaxed = new Float64Array(su2Links)
  sweepSu2Wilson(complex, su2OverRelaxed, 2.8, su2Sequence, true)
  const su2OverRelaxationDrift = Math.abs(measureSu2MeanPlaquette(complex, su2OverRelaxed) - su2Before)

  const su2GaugeTransforms = new Float64Array(complex.vertexCount * 4)
  for (let vertexIndex = 0; vertexIndex < complex.vertexCount; vertexIndex += 1) {
    writeHaarRandomSu2(su2GaugeTransforms, vertexIndex * 4, su2Sequence)
  }
  const su2GaugedLinks = new Float64Array(su2Links.length)
  const temporaryQuaternion = new Float64Array(4)
  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    const [firstVertex, secondVertex] = complex.linkEndpoints[linkIndex]!
    const firstOffset = firstVertex * 4
    const secondOffset = secondVertex * 4
    const linkOffset = linkIndex * 4
    multiplySu2Quaternions(
      su2GaugeTransforms[firstOffset]!,
      su2GaugeTransforms[firstOffset + 1]!,
      su2GaugeTransforms[firstOffset + 2]!,
      su2GaugeTransforms[firstOffset + 3]!,
      su2Links[linkOffset]!,
      su2Links[linkOffset + 1]!,
      su2Links[linkOffset + 2]!,
      su2Links[linkOffset + 3]!,
      temporaryQuaternion,
    )
    multiplySu2Quaternions(
      temporaryQuaternion[0]!,
      temporaryQuaternion[1]!,
      temporaryQuaternion[2]!,
      temporaryQuaternion[3]!,
      su2GaugeTransforms[secondOffset]!,
      -su2GaugeTransforms[secondOffset + 1]!,
      -su2GaugeTransforms[secondOffset + 2]!,
      -su2GaugeTransforms[secondOffset + 3]!,
      su2GaugedLinks,
      linkOffset,
    )
  }
  const su2GaugeInvarianceError = Math.abs(
    measureSu2MeanPlaquette(complex, su2GaugedLinks) - su2Before,
  )

  // 3. SU(3) unitarity, det = 1, gauge invariance, & over-relaxation conservation
  const su3Sequence = new DeterministicSplitMix64(0x51535033n)
  const su3Links = initializeSu3Links(complex, false, su3Sequence)
  sweepSu3CabibboMarinari(complex, su3Links, 7.5, su3Sequence, false)
  let su3UnitarityMaximumError = 0
  let su3DeterminantMaximumError = 0
  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    const check = measureSu3UnitarityAndDeterminantError(su3Links, linkIndex * 18)
    if (check.unitarityError > su3UnitarityMaximumError) {
      su3UnitarityMaximumError = check.unitarityError
    }
    if (check.determinantError > su3DeterminantMaximumError) {
      su3DeterminantMaximumError = check.determinantError
    }
  }
  const su3Before = measureSu3MeanPlaquette(complex, su3Links)
  const su3OverRelaxed = new Float64Array(su3Links)
  sweepSu3CabibboMarinari(complex, su3OverRelaxed, 7.5, su3Sequence, true)
  const su3OverRelaxationDrift = Math.abs(measureSu3MeanPlaquette(complex, su3OverRelaxed) - su3Before)

  const su3GaugeTransforms = new Float64Array(complex.vertexCount * 18)
  for (let vertexIndex = 0; vertexIndex < complex.vertexCount; vertexIndex += 1) {
    writeHaarRandomSu3(su3GaugeTransforms, vertexIndex * 18, su3Sequence)
  }
  const su3GaugedLinks = new Float64Array(su3Links.length)
  const temporarySu3 = new Float64Array(18)
  const daggerSu3 = new Float64Array(18)
  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    const [firstVertex, secondVertex] = complex.linkEndpoints[linkIndex]!
    multiplySu3Matrices(su3GaugeTransforms, firstVertex * 18, su3Links, linkIndex * 18, temporarySu3)
    const secondOffset = secondVertex * 18
    for (let rowIndex = 0; rowIndex < 3; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < 3; columnIndex += 1) {
        daggerSu3[rowIndex * 6 + 2 * columnIndex] =
          su3GaugeTransforms[secondOffset + columnIndex * 6 + 2 * rowIndex]!
        daggerSu3[rowIndex * 6 + 2 * columnIndex + 1] =
          -su3GaugeTransforms[secondOffset + columnIndex * 6 + 2 * rowIndex + 1]!
      }
    }
    const productResult = new Float64Array(18)
    multiplySu3Matrices(temporarySu3, 0, daggerSu3, 0, productResult)
    su3GaugedLinks.set(productResult, linkIndex * 18)
  }
  const su3GaugeInvarianceError = Math.abs(
    measureSu3MeanPlaquette(complex, su3GaugedLinks) - su3Before,
  )

  // 4. Weak-coupling cohomology-corrected equipartition on Q_2 (SU(2) at beta=24, SU(3) at beta=48)
  const measureEquipartitionSu2 = (): number => {
    const sequence = new DeterministicSplitMix64(0x51535034n)
    const links = initializeSu2Links(complex, true, sequence)
    for (let sweepIndex = 0; sweepIndex < 22; sweepIndex += 1) {
      sweepSu2Wilson(complex, links, 24.0, sequence, false)
      sweepSu2Wilson(complex, links, 24.0, sequence, true)
    }
    let sum = 0
    for (let sweepIndex = 0; sweepIndex < 24; sweepIndex += 1) {
      sweepSu2Wilson(complex, links, 24.0, sequence, false)
      sweepSu2Wilson(complex, links, 24.0, sequence, true)
      sum += 1 - measureSu2MeanPlaquette(complex, links)
    }
    const expected = (3 * cohomology.boundaryRank) / (2 * 24.0 * complex.plaquetteCount)
    return sum / 24 / expected
  }

  const measureEquipartitionSu3 = (): number => {
    const sequence = new DeterministicSplitMix64(0x51535035n)
    const links = initializeSu3Links(complex, true, sequence)
    for (let sweepIndex = 0; sweepIndex < 16; sweepIndex += 1) {
      sweepSu3CabibboMarinari(complex, links, 48.0, sequence, false)
      sweepSu3CabibboMarinari(complex, links, 48.0, sequence, true)
    }
    let sum = 0
    for (let sweepIndex = 0; sweepIndex < 16; sweepIndex += 1) {
      sweepSu3CabibboMarinari(complex, links, 48.0, sequence, false)
      sweepSu3CabibboMarinari(complex, links, 48.0, sequence, true)
      sum += 1 - measureSu3MeanPlaquette(complex, links)
    }
    const expected = (4 * cohomology.boundaryRank) / (48.0 * complex.plaquetteCount)
    return sum / 16 / expected
  }

  // 5. Bit-reproducibility check
  const runFirst = initializeSu3Links(complex, false, new DeterministicSplitMix64(0x7001n))
  sweepSu3CabibboMarinari(complex, runFirst, 7.5, new DeterministicSplitMix64(0x7002n), false)
  const runSecond = initializeSu3Links(complex, false, new DeterministicSplitMix64(0x7001n))
  sweepSu3CabibboMarinari(complex, runSecond, 7.5, new DeterministicSplitMix64(0x7002n), false)
  let bitReproducible = true
  for (let index = 0; index < runFirst.length; index += 1) {
    if (runFirst[index] !== runSecond[index]) {
      bitReproducible = false
      break
    }
  }

  return {
    bitReproducible,
    su2HeatbathBesselMaximumZScore: maximumZScore,
    su2GaugeInvarianceError,
    su2OverRelaxationDrift,
    su3UnitarityMaximumError,
    su3DeterminantMaximumError,
    su3GaugeInvarianceError,
    su3OverRelaxationDrift,
    su2EquipartitionRatioQ2: measureEquipartitionSu2(),
    su3EquipartitionRatioQ2: measureEquipartitionSu3(),
  }
}

export interface FiniteVolumeScanPoint {
  readonly beta: number
  readonly coldPlaquette: number
  readonly hotPlaquette: number
  readonly hysteresisGap: number
  readonly coldSusceptibility: number
  readonly hotSusceptibility: number
  readonly weakCouplingEquipartitionTarget: number
}

export interface FiniteVolumeScalingSummary {
  readonly gaugeGroup: 'SU(2)' | 'SU(3)'
  readonly label: string
  readonly cellCount: number
  readonly linkCount: number
  readonly plaquetteCount: number
  readonly peakHysteresisBeta: number
  readonly peakHysteresisGap: number
  readonly hysteresisCentroidBeta: number
  readonly peakSusceptibilityBeta: number
  readonly peakSusceptibilityValue: number
  readonly rows: readonly FiniteVolumeScanPoint[]
}

export function runPlaquetteFiniteVolumeScan(
  gaugeGroup: 'SU(2)' | 'SU(3)',
  quotient: ClosedQuotientPackage,
  betaList: readonly number[],
  thermalizationSweeps: number,
  measurementSweeps: number,
  baseSeed: bigint,
): FiniteVolumeScalingSummary {
  const complex = quotient.threeCycleComplex
  const boundaryRank = quotient.report.threeCycleCohomology.boundaryRank
  const rows: FiniteVolumeScanPoint[] = []
  let peakHysteresisGap = -Infinity
  let peakHysteresisBeta = betaList[0]!
  let peakSusceptibilityValue = -Infinity
  let peakSusceptibilityBeta = betaList[0]!

  for (let pointIndex = 0; pointIndex < betaList.length; pointIndex += 1) {
    const beta = betaList[pointIndex]!
    const runBranch = (coldStart: boolean, seed: bigint) => {
      const sequence = new DeterministicSplitMix64(seed)
      let sum = 0
      let sumSquared = 0
      if (gaugeGroup === 'SU(2)') {
        const links = initializeSu2Links(complex, coldStart, sequence)
        for (let sweepIndex = 0; sweepIndex < thermalizationSweeps; sweepIndex += 1) {
          sweepSu2Wilson(complex, links, beta, sequence, false)
          sweepSu2Wilson(complex, links, beta, sequence, true)
        }
        for (let sweepIndex = 0; sweepIndex < measurementSweeps; sweepIndex += 1) {
          sweepSu2Wilson(complex, links, beta, sequence, false)
          sweepSu2Wilson(complex, links, beta, sequence, true)
          const value = measureSu2MeanPlaquette(complex, links)
          sum += value
          sumSquared += value * value
        }
      } else {
        const links = initializeSu3Links(complex, coldStart, sequence)
        for (let sweepIndex = 0; sweepIndex < thermalizationSweeps; sweepIndex += 1) {
          sweepSu3CabibboMarinari(complex, links, beta, sequence, false)
          sweepSu3CabibboMarinari(complex, links, beta, sequence, true)
        }
        for (let sweepIndex = 0; sweepIndex < measurementSweeps; sweepIndex += 1) {
          sweepSu3CabibboMarinari(complex, links, beta, sequence, false)
          sweepSu3CabibboMarinari(complex, links, beta, sequence, true)
          const value = measureSu3MeanPlaquette(complex, links)
          sum += value
          sumSquared += value * value
        }
      }
      const mean = sum / measurementSweeps
      const susceptibility =
        complex.plaquetteCount * Math.max(0, sumSquared / measurementSweeps - mean * mean)
      return { mean, susceptibility }
    }

    const cold = runBranch(true, baseSeed + BigInt(pointIndex * 97 + 1))
    const hot = runBranch(false, baseSeed + BigInt(pointIndex * 97 + 10001))
    const hysteresisGap = cold.mean - hot.mean
    if (hysteresisGap > peakHysteresisGap) {
      peakHysteresisGap = hysteresisGap
      peakHysteresisBeta = beta
    }
    const localPeakSusceptibility = Math.max(cold.susceptibility, hot.susceptibility)
    if (localPeakSusceptibility > peakSusceptibilityValue) {
      peakSusceptibilityValue = localPeakSusceptibility
      peakSusceptibilityBeta = beta
    }
    const generatorHalfFactor = gaugeGroup === 'SU(2)' ? 1.5 : 4.0
    const weakCouplingEquipartitionTarget =
      1 - (generatorHalfFactor * boundaryRank) / (beta * complex.plaquetteCount)
    rows.push({
      beta,
      coldPlaquette: cold.mean,
      hotPlaquette: hot.mean,
      hysteresisGap,
      coldSusceptibility: cold.susceptibility,
      hotSusceptibility: hot.susceptibility,
      weakCouplingEquipartitionTarget,
    })
  }

  let weightedBetaSum = 0
  let weightSum = 0
  for (const row of rows) {
    if (row.hysteresisGap > 0.015) {
      weightedBetaSum += row.beta * row.hysteresisGap
      weightSum += row.hysteresisGap
    }
  }
  const hysteresisCentroidBeta = weightSum > 0 ? weightedBetaSum / weightSum : peakHysteresisBeta

  return {
    gaugeGroup,
    label: quotient.report.label,
    cellCount: quotient.report.cellCount,
    linkCount: quotient.report.linkCount,
    plaquetteCount: complex.plaquetteCount,
    peakHysteresisBeta,
    peakHysteresisGap,
    hysteresisCentroidBeta,
    peakSusceptibilityBeta,
    peakSusceptibilityValue,
    rows,
  }
}

// =================================================================================================
// SECTION 3. EXACT CURVED-GEODESIC AdS_5 RIEMANNIAN 2-FORM INNER PRODUCT & HODGE-STAR CALIBRATION
// =================================================================================================

export interface CurvedTwoFormHodgeScheme {
  readonly label: string
  readonly consistentCurvedPairing: boolean
  readonly nearHarmonicCoreScheme: boolean
  readonly continuumTwoFormNormIntegral: number
  readonly discreteTriangleFlux: number
  readonly hodgeStarAdSUnits: number
  readonly su3PhysicalBetaAdSUnits: number
  readonly su2PhysicalBetaAdSUnits: number
  readonly relativeShiftFromOnShellMaxwellPercent: number
}

export interface ExactCurvedAdS5HodgeCalibrationReport {
  readonly idealOrthoplexVolume5ExactFormula: number
  readonly idealOrthoplexVolume5Quadrature: number
  readonly idealOrthoplexVolume5RelativeError: number
  readonly primalIdealRidgeVolume3: number
  readonly triangleHyperbolicArea: number
  readonly triangleGeodesicTangentArea: number
  readonly triangleMismatchedEuclideanChordArea: number
  readonly maxwellEquationResidualAtZ02: number
  readonly maxwellEquationResidualAtZ05: number
  readonly maxwellEquationResidualAtZ08: number
  readonly kleinTwoFormInnerProductExactAnalyticRadial: number
  readonly kleinTwoFormInnerProductDirectQuadrature: number
  readonly kleinTwoFormInnerProductRelativeError: number
  readonly kleinTenByTenDiagonalIsotropyMaximumDeviation: number
  readonly kleinTenByTenOffDiagonalMaximumMagnitude: number
  readonly onShellMaxwellCellCenteredStar2: number
  readonly onShellMaxwellCircumcenterStar2: number
  readonly onShellMaxwellOriginShiftPercent: number
  readonly schemes: readonly CurvedTwoFormHodgeScheme[]
  readonly convergedPhysicalSu3BetaExact: number
  readonly coreFourSchemeSu3BetaRange: readonly [number, number]
  readonly coreFourSchemeHalfUncertaintyPercent: number
  readonly allConsistentSixSchemeSu3BetaRange: readonly [number, number]
  readonly allConsistentSixSchemeHalfUncertaintyPercent: number
  readonly mismatchedChordArtifactBeta: number
  readonly circumcentricDiscreteExteriorCalculusOvershootFactor: number
  readonly referenceQ3Su3CriticalBeta: number
  readonly exactCoulombSafetyMarginPercent: number
  readonly exactCriticalG5SquaredOnQ3: number
}

export function computeExactCurvedAdS5HodgeCalibration(
  referenceQ3Su3CriticalBeta: number,
): ExactCurvedAdS5HodgeCalibrationReport {
  // Exact 5D curved AdS_5 Maxwell harmonic 2-form radial function g(z), z = y^2 = tanh^2(rho/2):
  //   4 z^2 (1 - z) g'' + (6 z - 2 z^2) g' - 6 (1 - z) g = 0,  g(z) = sum_{n>=1} c_n z^n, c_1 = 2,
  //   c_n / c_{n-1} = n (2 n - 5) / ((2 n + 3)(n - 1)).
  const maxwellCoefficients: number[] = [0, 2]
  for (let order = 2; order <= 120; order += 1) {
    maxwellCoefficients.push(
      (maxwellCoefficients[order - 1]! * (order * (2 * order - 5))) /
        ((2 * order + 3) * (order - 1)),
    )
  }

  const evaluateMaxwellSeries = (
    zValue: number,
  ): { readonly value: number; readonly firstDerivative: number; readonly secondDerivative: number } => {
    let value = 0
    let firstDerivative = 0
    let secondDerivative = 0
    let power = 1
    for (let order = 1; order < maxwellCoefficients.length; order += 1) {
      const coefficient = maxwellCoefficients[order]!
      value += coefficient * power * zValue
      firstDerivative += order * coefficient * power
      if (order >= 2) {
        secondDerivative += order * (order - 1) * coefficient * (power / zValue)
      }
      power *= zValue
    }
    return { value, firstDerivative, secondDerivative }
  }

  const maxwellEquationResidualAt = (zValue: number): number => {
    const evaluated = evaluateMaxwellSeries(zValue)
    return Math.abs(
      4 * zValue * zValue * (1 - zValue) * evaluated.secondDerivative +
        (6 * zValue - 2 * zValue * zValue) * evaluated.firstDerivative -
        6 * (1 - zValue) * evaluated.value,
    )
  }

  const maxwellEquationResidualAtZ02 = maxwellEquationResidualAt(0.2)
  const maxwellEquationResidualAtZ05 = maxwellEquationResidualAt(0.5)
  const maxwellEquationResidualAtZ08 = maxwellEquationResidualAt(0.8)

  const evaluateMaxwellNormSquaredAtCosh = (coshDistance: number): number => {
    const zValue = (coshDistance - 1) / (coshDistance + 1)
    let value = 0
    let firstDerivative = 0
    let power = 1
    for (let order = 1; order < maxwellCoefficients.length; order += 1) {
      const coefficient = maxwellCoefficients[order]!
      const derivativeTerm = order * coefficient * power
      const valueTerm = coefficient * power * zValue
      value += valueTerm
      firstDerivative += derivativeTerm
      power *= zValue
      if (order >= 8 && Math.abs(derivativeTerm) < 1e-15 * (Math.abs(firstDerivative) + 1e-30)) {
        break
      }
    }
    const oneMinusZ = 1 - zValue
    const radialTerm = 0.5 * oneMinusZ * oneMinusZ * firstDerivative
    const tangentialTerm = zValue < 1e-16 ? 1 : 0.5 * oneMinusZ * oneMinusZ * (value / zValue)
    return 0.4 * radialTerm * radialTerm + 0.6 * tangentialTerm * tangentialTerm
  }

  // Exact 4D stretched Gauss-Legendre quadrature over the fundamental orthoscheme of beta_5
  const simplexOrder = 10
  const radialOrder = 20
  const simplexRule = buildGaussLegendreRule(simplexOrder)
  const radialRule = buildGaussLegendreRule(radialOrder)
  const unitNodes = Array.from(simplexRule.nodes, (value) => 0.5 * (value + 1))
  const unitWeights = Array.from(simplexRule.weights, (value) => 0.5 * value)
  const radialUnitNodes = Array.from(radialRule.nodes, (value) => 0.5 * (value + 1))
  const radialUnitWeights = Array.from(radialRule.weights, (value) => 0.5 * value)

  let volume5Quadrature = 0
  let kleinAnalyticRadialIntegral = 0
  let kleinDirectIntegral = 0
  let poincareIntegral = 0
  let riemannNormalIntegral = 0
  let maxwellCellCenteredIntegral = 0
  let maxwellCircumcenterIntegral = 0

  // Build all 120 coordinate permutations in S_5 to verify W(B_5) isotropy of the 10 x 10
  // Riemannian 2-form inner product G_{IJ}^{Klein} directly without algebraic shortcuts
  const permutationsOfFive: number[][] = []
  const generatePermutations = (prefix: number[], remaining: number[]): void => {
    if (remaining.length === 0) {
      permutationsOfFive.push(prefix)
      return
    }
    for (let index = 0; index < remaining.length; index += 1) {
      generatePermutations(
        [...prefix, remaining[index]!],
        [...remaining.slice(0, index), ...remaining.slice(index + 1)],
      )
    }
  }
  generatePermutations([], [0, 1, 2, 3, 4])

  const bivectorPairs: readonly (readonly [number, number])[] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [1, 2],
    [1, 3],
    [1, 4],
    [2, 3],
    [2, 4],
    [3, 4],
  ]

  // Direct 10 x 10 metric-tensor orbit check over all 3,840 elements of W(B_5) at a generic
  // asymmetric interior point x = (0.31, 0.23, 0.17, 0.11, 0.05) inside beta_5
  const probeCoordinates = [0.31, 0.23, 0.17, 0.11, 0.05]
  const probeRadiusSquared =
    0.31 * 0.31 + 0.23 * 0.23 + 0.17 * 0.17 + 0.11 * 0.11 + 0.05 * 0.05
  const probeOneMinus = 1 - probeRadiusSquared
  const probeVolumeWeight = 1 / (probeOneMinus * probeOneMinus * probeOneMinus)
  const orbitTenByTenMatrix = new Float64Array(100)
  const permutedSignedPoint = new Float64Array(5)
  const inverseMetric = new Float64Array(25)
  for (const permutation of permutationsOfFive) {
    for (let signMask = 0; signMask < 32; signMask += 1) {
      for (let axis = 0; axis < 5; axis += 1) {
        const sign = ((signMask >>> axis) & 1) === 0 ? 1 : -1
        permutedSignedPoint[axis] = sign * probeCoordinates[permutation[axis]!]!
      }
      for (let rowIndex = 0; rowIndex < 5; rowIndex += 1) {
        for (let columnIndex = 0; columnIndex < 5; columnIndex += 1) {
          inverseMetric[rowIndex * 5 + columnIndex] =
            probeOneMinus *
            ((rowIndex === columnIndex ? 1 : 0) -
              permutedSignedPoint[rowIndex]! * permutedSignedPoint[columnIndex]!)
        }
      }
      for (let firstPair = 0; firstPair < 10; firstPair += 1) {
        const [indexA, indexB] = bivectorPairs[firstPair]!
        for (let secondPair = 0; secondPair < 10; secondPair += 1) {
          const [indexC, indexD] = bivectorPairs[secondPair]!
          const determinant2x2 =
            inverseMetric[indexA * 5 + indexC]! * inverseMetric[indexB * 5 + indexD]! -
            inverseMetric[indexA * 5 + indexD]! * inverseMetric[indexB * 5 + indexC]!
          orbitTenByTenMatrix[firstPair * 10 + secondPair] =
            orbitTenByTenMatrix[firstPair * 10 + secondPair]! +
            determinant2x2 * probeVolumeWeight
        }
      }
    }
  }
  let kleinTenByTenOffDiagonalMaximumMagnitude = 0
  for (let firstPair = 0; firstPair < 10; firstPair += 1) {
    for (let secondPair = 0; secondPair < 10; secondPair += 1) {
      if (firstPair === secondPair) continue
      const magnitude = Math.abs(orbitTenByTenMatrix[firstPair * 10 + secondPair]!) / 3840
      if (magnitude > kleinTenByTenOffDiagonalMaximumMagnitude) {
        kleinTenByTenOffDiagonalMaximumMagnitude = magnitude
      }
    }
  }

  const kleinTenDiagonalEntries = new Float64Array(10)
  const sqrtThreeOverTwo = Math.sqrt(3) / 2

  for (let index1 = 0; index1 < simplexOrder; index1 += 1) {
    const node1 = unitNodes[index1]!
    const fraction1 = node1 * node1
    const weight1 = 2 * node1 * unitWeights[index1]!
    const remaining1 = 1 - fraction1
    for (let index2 = 0; index2 < simplexOrder; index2 += 1) {
      const node2 = unitNodes[index2]!
      const fraction2 = node2 * node2
      const weight2 = 2 * node2 * unitWeights[index2]!
      const remaining2 = remaining1 * (1 - fraction2)
      for (let index3 = 0; index3 < simplexOrder; index3 += 1) {
        const node3 = unitNodes[index3]!
        const fraction3 = node3 * node3
        const weight3 = 2 * node3 * unitWeights[index3]!
        const remaining3 = remaining2 * (1 - fraction3)
        for (let index4 = 0; index4 < simplexOrder; index4 += 1) {
          const node4 = unitNodes[index4]!
          const fraction4 = node4 * node4
          const weight4 = 2 * node4 * unitWeights[index4]!
          const gap5 = fraction1
          const gap4 = remaining1 * fraction2
          const gap3 = remaining2 * fraction3
          const gap2 = remaining3 * fraction4
          const gap1 = remaining3 * (1 - fraction4)
          const coordinate5 = gap5 / 5
          const coordinate4 = coordinate5 + gap4 / 4
          const coordinate3 = coordinate4 + gap3 / 3
          const coordinate2 = coordinate3 + gap2 / 2
          const coordinate1 = coordinate2 + gap1
          const coordinates = [coordinate1, coordinate2, coordinate3, coordinate4, coordinate5]
          const coordinatesSquared = [
            coordinate1 * coordinate1,
            coordinate2 * coordinate2,
            coordinate3 * coordinate3,
            coordinate4 * coordinate4,
            coordinate5 * coordinate5,
          ]
          const radiusFactorSquared =
            coordinatesSquared[0]! +
            coordinatesSquared[1]! +
            coordinatesSquared[2]! +
            coordinatesSquared[3]! +
            coordinatesSquared[4]!
          const radiusFactor = Math.sqrt(radiusFactorSquared)
          const simplexWeight =
            32 * weight1 * weight2 * weight3 * weight4 * remaining1 * remaining2 * remaining3

          // Exact analytic radial integral for Klein 2-form:
          // int_0^1 s^4 (1 - 0.4 q s^2) / (1 - q s^2) ds = 2/25 + (3/5) (atanh(a)/a - 1 - q/3) / q^2
          const radialKleinExact =
            0.08 +
            0.6 *
              ((Math.atanh(radiusFactor) / radiusFactor - 1 - radiusFactorSquared / 3) /
                (radiusFactorSquared * radiusFactorSquared))
          kleinAnalyticRadialIntegral += simplexWeight * radialKleinExact

          let radialVolume = 0
          let radialKlein = 0
          let radialPoincare = 0
          let radialRiemannNormal = 0
          let radialMaxwellCell = 0
          let radialMaxwellCircumcenter = 0
          let radialBaseScalar = 0
          let radialSquareMoment = 0

          for (let radialIndex = 0; radialIndex < radialOrder; radialIndex += 1) {
            const parameter = radialUnitNodes[radialIndex]!
            const radialScale = 1 - (1 - parameter) * (1 - parameter)
            const radialWeight = 2 * (1 - parameter) * radialUnitWeights[radialIndex]!
            const radialMeasure =
              radialScale * radialScale * radialScale * radialScale * radialWeight
            const radiusSquared = radialScale * radialScale * radiusFactorSquared
            const radius = Math.sqrt(radiusSquared)
            const oneMinusRadiusSquared = 1 - radiusSquared
            const sqrtOneMinus = Math.sqrt(oneMinusRadiusSquared)
            const volumeElement =
              radialMeasure /
              (oneMinusRadiusSquared * oneMinusRadiusSquared * oneMinusRadiusSquared)

            radialVolume += volumeElement
            radialBaseScalar += radialMeasure / oneMinusRadiusSquared
            radialKlein += (radialMeasure * (1 - 0.4 * radiusSquared)) / oneMinusRadiusSquared
            radialSquareMoment += (radialMeasure * radialScale * radialScale) / oneMinusRadiusSquared

            const poincareRadius = radius / (1 + sqrtOneMinus)
            const oneMinusPoincareSquared = 1 - poincareRadius * poincareRadius
            radialPoincare +=
              volumeElement *
              oneMinusPoincareSquared *
              oneMinusPoincareSquared *
              oneMinusPoincareSquared *
              oneMinusPoincareSquared

            const geodesicDistance = Math.atanh(radius)
            const sinhDistance = radius / sqrtOneMinus
            const ratio = radius < 1e-12 ? 1 : geodesicDistance / sinhDistance
            const ratioSquared = ratio * ratio
            radialRiemannNormal += volumeElement * (0.4 * ratioSquared + 0.6 * ratioSquared * ratioSquared)

            radialMaxwellCell += volumeElement * evaluateMaxwellNormSquaredAtCosh(1 / sqrtOneMinus)

            // Circumcenter-shifted Maxwell field centered at m_3 = (0, 1/4, 1/4, 1/4, 1/4), averaged
            // over all 5 zero-coordinate placements and 16 sign flips (80 orbits of W(B_5))
            const inverseSqrtOneMinus = 1 / sqrtOneMinus
            let averageShiftedNorm = 0
            for (let zeroSlot = 0; zeroSlot < 5; zeroSlot += 1) {
              const componentA = coordinates[(zeroSlot + 1) % 5]!
              const componentB = coordinates[(zeroSlot + 2) % 5]!
              const componentC = coordinates[(zeroSlot + 3) % 5]!
              const componentD = coordinates[(zeroSlot + 4) % 5]!
              for (let signMask = 0; signMask < 16; signMask += 1) {
                const dotProduct =
                  0.25 *
                  radialScale *
                  (((signMask & 1) !== 0 ? componentA : -componentA) +
                    ((signMask & 2) !== 0 ? componentB : -componentB) +
                    ((signMask & 4) !== 0 ? componentC : -componentC) +
                    ((signMask & 8) !== 0 ? componentD : -componentD))
                const coshShifted = ((1 - dotProduct) * inverseSqrtOneMinus) / sqrtThreeOverTwo
                averageShiftedNorm += evaluateMaxwellNormSquaredAtCosh(coshShifted)
              }
            }
            radialMaxwellCircumcenter += volumeElement * (averageShiftedNorm / 80)
          }

          volume5Quadrature += simplexWeight * radialVolume
          kleinDirectIntegral += simplexWeight * radialKlein
          poincareIntegral += simplexWeight * radialPoincare
          riemannNormalIntegral += simplexWeight * radialRiemannNormal
          maxwellCellCenteredIntegral += simplexWeight * radialMaxwellCell
          maxwellCircumcenterIntegral += simplexWeight * radialMaxwellCircumcenter

          // Accumulate all 10 diagonal entries of G_{IJ}^{Klein} directly over all 120 S_5 permutations
          const permutationWeight = simplexWeight / 120
          for (let permutationIndex = 0; permutationIndex < 120; permutationIndex += 1) {
            const permutation = permutationsOfFive[permutationIndex]!
            for (let pairIndex = 0; pairIndex < 10; pairIndex += 1) {
              const [firstAxis, secondAxis] = bivectorPairs[pairIndex]!
              const pairSquaredSum =
                coordinatesSquared[permutation[firstAxis]!]! +
                coordinatesSquared[permutation[secondAxis]!]!
              kleinTenDiagonalEntries[pairIndex] =
                kleinTenDiagonalEntries[pairIndex]! +
                permutationWeight * (radialBaseScalar - pairSquaredSum * radialSquareMoment)
            }
          }
        }
      }
    }
  }

  let kleinTenByTenDiagonalIsotropyMaximumDeviation = 0
  for (let pairIndex = 0; pairIndex < 10; pairIndex += 1) {
    const deviation = Math.abs(kleinTenDiagonalEntries[pairIndex]! - kleinDirectIntegral)
    if (deviation > kleinTenByTenDiagonalIsotropyMaximumDeviation) {
      kleinTenByTenDiagonalIsotropyMaximumDeviation = deviation
    }
  }

  // Exact Stokes fluxes Phi_3 = oint_{partial Delta_3} A around the dual ridge triangle (0, x_a, x_b)
  // In the 2D geodesic plane of Delta_3, the far edge is X = 2/3, Y in [-1/3, +1/3], dTheta = (2/3) dY / (4/9 + Y^2).
  let fluxHyperbolic = 0
  let fluxKlein = 0
  let fluxPoincare = 0
  let fluxRiemannNormal = 0
  let fluxMaxwellCellCentered = 0
  const fluxRule = buildGaussLegendreRule(32)
  for (let index = 0; index < fluxRule.nodes.length; index += 1) {
    const yCoordinate = fluxRule.nodes[index]! / 3
    const edgeWeight = fluxRule.weights[index]! / 3
    const radiusSquared = 4 / 9 + yCoordinate * yCoordinate
    const radius = Math.sqrt(radiusSquared)
    const sqrtOneMinus = Math.sqrt(1 - radiusSquared)
    const geodesicDistance = Math.atanh(radius)
    const coshDistance = 1 / sqrtOneMinus
    const poincareRadius = radius / (1 + sqrtOneMinus)
    const angularElement = (2 / 3) / radiusSquared
    fluxHyperbolic += edgeWeight * (coshDistance - 1) * angularElement
    fluxKlein += edgeWeight * (0.5 * radiusSquared) * angularElement
    fluxPoincare += edgeWeight * (2 * poincareRadius * poincareRadius) * angularElement
    fluxRiemannNormal += edgeWeight * (0.5 * geodesicDistance * geodesicDistance) * angularElement
    fluxMaxwellCellCentered +=
      edgeWeight * evaluateMaxwellSeries(poincareRadius * poincareRadius).value * angularElement
  }

  // Exact circumcenter-shifted Stokes fluxes across ALL 80 triangles of beta_5(c_0) for F_Max centered at m_3!
  const unitAxis = [0, 0.5, 0.5, 0.5, 0.5]
  const triangleCircumcenter = [0, 0.25, 0.25, 0.25, 0.25]
  const shiftPointToCircumcenter = (point: readonly number[]): number[] => {
    const dotCircumcenter =
      point[0]! * triangleCircumcenter[0]! +
      point[1]! * triangleCircumcenter[1]! +
      point[2]! * triangleCircumcenter[2]! +
      point[3]! * triangleCircumcenter[3]! +
      point[4]! * triangleCircumcenter[4]!
    const dotAxis =
      point[0]! * unitAxis[0]! +
      point[1]! * unitAxis[1]! +
      point[2]! * unitAxis[2]! +
      point[3]! * unitAxis[3]! +
      point[4]! * unitAxis[4]!
    const denominator = 1 - dotCircumcenter
    const output = [0, 0, 0, 0, 0]
    for (let component = 0; component < 5; component += 1) {
      const parallel = dotAxis * unitAxis[component]!
      const perpendicular = point[component]! - parallel
      output[component] =
        (parallel - triangleCircumcenter[component]! + perpendicular * sqrtThreeOverTwo) / denominator
    }
    return output
  }

  const lineIntegralMaxwellTenComponents = (
    startPoint: readonly number[],
    endPoint: readonly number[],
  ): Float64Array => {
    const delta = startPoint.map((value, component) => endPoint[component]! - value)
    const result = new Float64Array(10)
    for (let index = 0; index < radialRule.nodes.length; index += 1) {
      const parameter = 0.5 * (radialRule.nodes[index]! + 1)
      const weight = 0.5 * radialRule.weights[index]!
      const x0 = startPoint[0]! + parameter * delta[0]!
      const x1 = startPoint[1]! + parameter * delta[1]!
      const x2 = startPoint[2]! + parameter * delta[2]!
      const x3 = startPoint[3]! + parameter * delta[3]!
      const x4 = startPoint[4]! + parameter * delta[4]!
      const radiusSquared = x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3 + x4 * x4
      const sqrtOneMinus = Math.sqrt(1 - radiusSquared)
      const poincareSquared = (1 - sqrtOneMinus) / (1 + sqrtOneMinus)
      const scalarFactor =
        (radiusSquared < 1e-14 ? 0.5 : evaluateMaxwellSeries(poincareSquared).value / radiusSquared) *
        weight
      const coordinates = [x0, x1, x2, x3, x4]
      let pairIndex = 0
      for (let first = 0; first < 5; first += 1) {
        for (let second = first + 1; second < 5; second += 1) {
          result[pairIndex] =
            result[pairIndex]! +
            scalarFactor *
              (coordinates[first]! * delta[second]! - coordinates[second]! * delta[first]!)
          pairIndex += 1
        }
      }
    }
    return result
  }

  const adjacentKleinCenters: number[][] = []
  for (let mask = 0; mask < 32; mask += 1) {
    adjacentKleinCenters.push([
      (mask & 1) !== 0 ? 1 / 3 : -1 / 3,
      (mask & 2) !== 0 ? 1 / 3 : -1 / 3,
      (mask & 4) !== 0 ? 1 / 3 : -1 / 3,
      (mask & 8) !== 0 ? 1 / 3 : -1 / 3,
      (mask & 16) !== 0 ? 1 / 3 : -1 / 3,
    ])
  }
  const shiftedOrigin = shiftPointToCircumcenter([0, 0, 0, 0, 0])
  const shiftedAdjacentCenters = adjacentKleinCenters.map(shiftPointToCircumcenter)
  let sumShiftedFluxSquared = 0
  for (let first = 0; first < 32; first += 1) {
    for (let second = first + 1; second < 32; second += 1) {
      const xorMask = first ^ second
      if ((xorMask & (xorMask - 1)) !== 0) continue
      const leg01 = lineIntegralMaxwellTenComponents(shiftedOrigin, shiftedAdjacentCenters[first]!)
      const leg12 = lineIntegralMaxwellTenComponents(
        shiftedAdjacentCenters[first]!,
        shiftedAdjacentCenters[second]!,
      )
      const leg20 = lineIntegralMaxwellTenComponents(shiftedAdjacentCenters[second]!, shiftedOrigin)
      for (let pairIndex = 0; pairIndex < 10; pairIndex += 1) {
        const totalFlux = leg01[pairIndex]! + leg12[pairIndex]! + leg20[pairIndex]!
        sumShiftedFluxSquared += totalFlux * totalFlux
      }
    }
  }
  const averageLatticeQuadraticPerComponentCircumcenter = sumShiftedFluxSquared / 10 / 3
  const onShellMaxwellCircumcenterStar2 =
    maxwellCircumcenterIntegral / averageLatticeQuadraticPerComponentCircumcenter
  const effectiveCircumcenterFlux = Math.sqrt(
    (10 * averageLatticeQuadraticPerComponentCircumcenter) / (80 / 3),
  )

  const idealOrthoplexVolume5ExactFormula = (7 / 12) * evaluateZetaThree()
  const idealOrthoplexVolume5RelativeError =
    Math.abs(volume5Quadrature - idealOrthoplexVolume5ExactFormula) /
    idealOrthoplexVolume5ExactFormula
  const primalIdealRidgeVolume3 = evaluateClausenTwo(Math.PI / 3)
  const triangleHyperbolicArea = Math.PI - 3 * Math.acos(3 / 5)
  const triangleGeodesicTangentArea = 0.4 * ORTHOPLEX_CELL_STEP_ADS * ORTHOPLEX_CELL_STEP_ADS
  const triangleMismatchedEuclideanChordArea =
    (Math.sqrt(3) / 4) * ORTHOPLEX_CELL_STEP_ADS * ORTHOPLEX_CELL_STEP_ADS

  const trianglesPerCell = 80 / 3
  const onShellMaxwellCellCenteredStar2 =
    (10 * maxwellCellCenteredIntegral) /
    (trianglesPerCell * fluxMaxwellCellCentered * fluxMaxwellCellCentered)
  const onShellMaxwellOriginShiftPercent =
    (100 * Math.abs(onShellMaxwellCircumcenterStar2 - onShellMaxwellCellCenteredStar2)) /
    onShellMaxwellCellCenteredStar2

  const makeScheme = (
    label: string,
    consistentCurvedPairing: boolean,
    nearHarmonicCoreScheme: boolean,
    continuumTwoFormNormIntegral: number,
    discreteTriangleFlux: number,
    explicitStar2?: number,
  ): CurvedTwoFormHodgeScheme => {
    const hodgeStarAdSUnits =
      explicitStar2 ??
      (10 * continuumTwoFormNormIntegral) /
        (trianglesPerCell * discreteTriangleFlux * discreteTriangleFlux)
    const su3PhysicalBetaAdSUnits = (6 * hodgeStarAdSUnits) / PHYSICAL_UNIFICATION_G5_SQUARED
    const su2PhysicalBetaAdSUnits = (4 * hodgeStarAdSUnits) / PHYSICAL_UNIFICATION_G5_SQUARED
    return {
      label,
      consistentCurvedPairing,
      nearHarmonicCoreScheme,
      continuumTwoFormNormIntegral,
      discreteTriangleFlux,
      hodgeStarAdSUnits,
      su3PhysicalBetaAdSUnits,
      su2PhysicalBetaAdSUnits,
      relativeShiftFromOnShellMaxwellPercent:
        (100 * (hodgeStarAdSUnits - onShellMaxwellCellCenteredStar2)) /
        onShellMaxwellCellCenteredStar2,
    }
  }

  const schemes: CurvedTwoFormHodgeScheme[] = [
    makeScheme(
      'Exact on-shell curved AdS_5 Maxwell (dF=0, d^dagger F=0, cell-centered c_0)',
      true,
      true,
      maxwellCellCenteredIntegral,
      fluxMaxwellCellCentered,
      onShellMaxwellCellCenteredStar2,
    ),
    makeScheme(
      'Exact on-shell curved AdS_5 Maxwell (translated to triangle circumcenter m_3)',
      true,
      true,
      maxwellCircumcenterIntegral,
      effectiveCircumcenterFlux,
      onShellMaxwellCircumcenterStar2,
    ),
    makeScheme(
      'Parallel-transported geodesic 2-form (Vol_5 = (7/12) zeta(3), exact A_3^{hyp})',
      true,
      true,
      idealOrthoplexVolume5ExactFormula,
      fluxHyperbolic,
    ),
    makeScheme(
      'Closed conformal Poincare 2-form (F = dY^i ^ dY^j, dF = 0)',
      true,
      true,
      poincareIntegral,
      fluxPoincare,
    ),
    makeScheme(
      'True geodesic-tangent area matched (Vol_5, A_3^{tan} = (2/5) d_cell^2)',
      true,
      false,
      idealOrthoplexVolume5ExactFormula,
      triangleGeodesicTangentArea,
    ),
    makeScheme(
      'Closed Riemann-normal-coordinate 2-form (F = d xi^i ^ d xi^j, non-harmonic)',
      true,
      false,
      riemannNormalIntegral,
      fluxRiemannNormal,
    ),
    makeScheme(
      'Closed Klein-coordinate 2-form (F = dx^i ^ dx^j, exact analytic radial integral)',
      true,
      false,
      kleinAnalyticRadialIntegral,
      fluxKlein,
    ),
    makeScheme(
      'Circumcentric flat-wedge DEC ratio (|star f_3| / |f_3| = Vol_3 / A_3^{hyp})',
      false,
      false,
      primalIdealRidgeVolume3,
      triangleHyperbolicArea,
      primalIdealRidgeVolume3 / triangleHyperbolicArea,
    ),
    makeScheme(
      'Mismatched hybrid baseline (curved Vol_5 paired with 60-deg Euclidean chord)',
      false,
      false,
      idealOrthoplexVolume5ExactFormula,
      triangleMismatchedEuclideanChordArea,
    ),
  ]

  const coreSchemes = schemes.filter((scheme) => scheme.nearHarmonicCoreScheme)
  const coreMinimumBeta = Math.min(...coreSchemes.map((scheme) => scheme.su3PhysicalBetaAdSUnits))
  const coreMaximumBeta = Math.max(...coreSchemes.map((scheme) => scheme.su3PhysicalBetaAdSUnits))
  const coreHalfUncertaintyPercent =
    (100 * (coreMaximumBeta - coreMinimumBeta)) / (coreMaximumBeta + coreMinimumBeta)

  const smoothSixSchemes = schemes.slice(0, 6)
  const sixMinimumBeta = Math.min(
    ...smoothSixSchemes.map((scheme) => scheme.su3PhysicalBetaAdSUnits),
  )
  const sixMaximumBeta = Math.max(
    ...smoothSixSchemes.map((scheme) => scheme.su3PhysicalBetaAdSUnits),
  )
  const sixHalfUncertaintyPercent =
    (100 * (sixMaximumBeta - sixMinimumBeta)) / (sixMaximumBeta + sixMinimumBeta)

  const convergedPhysicalSu3BetaExact = schemes[0]!.su3PhysicalBetaAdSUnits
  const mismatchedChordArtifactBeta = schemes[8]!.su3PhysicalBetaAdSUnits
  const circumcentricDiscreteExteriorCalculusOvershootFactor =
    schemes[7]!.hodgeStarAdSUnits / onShellMaxwellCellCenteredStar2
  const exactCoulombSafetyMarginPercent =
    (100 * (convergedPhysicalSu3BetaExact - referenceQ3Su3CriticalBeta)) /
    referenceQ3Su3CriticalBeta
  const exactCriticalG5SquaredOnQ3 =
    (6 * onShellMaxwellCellCenteredStar2) / referenceQ3Su3CriticalBeta

  return {
    idealOrthoplexVolume5ExactFormula,
    idealOrthoplexVolume5Quadrature: volume5Quadrature,
    idealOrthoplexVolume5RelativeError,
    primalIdealRidgeVolume3,
    triangleHyperbolicArea,
    triangleGeodesicTangentArea,
    triangleMismatchedEuclideanChordArea,
    maxwellEquationResidualAtZ02,
    maxwellEquationResidualAtZ05,
    maxwellEquationResidualAtZ08,
    kleinTwoFormInnerProductExactAnalyticRadial: kleinAnalyticRadialIntegral,
    kleinTwoFormInnerProductDirectQuadrature: kleinDirectIntegral,
    kleinTwoFormInnerProductRelativeError:
      Math.abs(kleinDirectIntegral - kleinAnalyticRadialIntegral) / kleinAnalyticRadialIntegral,
    kleinTenByTenDiagonalIsotropyMaximumDeviation,
    kleinTenByTenOffDiagonalMaximumMagnitude,
    onShellMaxwellCellCenteredStar2,
    onShellMaxwellCircumcenterStar2,
    onShellMaxwellOriginShiftPercent,
    schemes,
    convergedPhysicalSu3BetaExact,
    coreFourSchemeSu3BetaRange: [coreMinimumBeta, coreMaximumBeta],
    coreFourSchemeHalfUncertaintyPercent: coreHalfUncertaintyPercent,
    allConsistentSixSchemeSu3BetaRange: [sixMinimumBeta, sixMaximumBeta],
    allConsistentSixSchemeHalfUncertaintyPercent: sixHalfUncertaintyPercent,
    mismatchedChordArtifactBeta,
    circumcentricDiscreteExteriorCalculusOvershootFactor,
    referenceQ3Su3CriticalBeta,
    exactCoulombSafetyMarginPercent,
    exactCriticalG5SquaredOnQ3,
  }
}

// =================================================================================================
// SECTION 4. COUPLED 4D SU(2)_L x U(1) GAUGE + CHIRAL 16_L 5D {3, 3, 3, 4, 3} ORBIFOLD SLAB
//            WITH STRONG Cl(0, 7) Spin(7) MIRROR GAPPING ON THE FAR WALL y = L_5
// =================================================================================================

const OCTONION_CLIFFORD_PAIRS: readonly (readonly (readonly [number, number])[])[] = [
  [
    [1, 0],
    [3, 2],
    [5, 4],
    [6, 7],
  ],
  [
    [2, 0],
    [1, 3],
    [6, 4],
    [7, 5],
  ],
  [
    [3, 0],
    [2, 1],
    [7, 4],
    [5, 6],
  ],
  [
    [4, 0],
    [1, 5],
    [2, 6],
    [3, 7],
  ],
  [
    [5, 0],
    [4, 1],
    [2, 7],
    [6, 3],
  ],
  [
    [6, 0],
    [7, 1],
    [4, 2],
    [3, 5],
  ],
  [
    [7, 0],
    [1, 6],
    [5, 2],
    [4, 3],
  ],
]

export interface Spin7CliffordAlgebraAudit {
  readonly maximumAntisymmetryError: number
  readonly maximumCliffordRelationError: number
  readonly s6RotorOrthogonalityError: number
  readonly su2GaugeInvarianceError: number
  readonly u1NeutralOffDiagonalSubsetError: number
  readonly s3SubsetOrthogonalityError: number
}

export function auditSpin7MirrorGappingAlgebra(): Spin7CliffordAlgebraAudit {
  const gammas = OCTONION_CLIFFORD_PAIRS.map((pairs) => {
    const matrix = new Float64Array(64)
    for (const [first, second] of pairs) {
      matrix[first * 8 + second] = 1
      matrix[second * 8 + first] = -1
    }
    return matrix
  })

  let maximumAntisymmetryError = 0
  let maximumCliffordRelationError = 0
  for (let first = 0; first < 7; first += 1) {
    const gammaFirst = gammas[first]!
    for (let rowIndex = 0; rowIndex < 8; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < 8; columnIndex += 1) {
        const antisymmetryError = Math.abs(
          gammaFirst[rowIndex * 8 + columnIndex]! + gammaFirst[columnIndex * 8 + rowIndex]!,
        )
        if (antisymmetryError > maximumAntisymmetryError) {
          maximumAntisymmetryError = antisymmetryError
        }
      }
    }
    for (let second = 0; second < 7; second += 1) {
      const gammaSecond = gammas[second]!
      for (let rowIndex = 0; rowIndex < 8; rowIndex += 1) {
        for (let columnIndex = 0; columnIndex < 8; columnIndex += 1) {
          let sum = 0
          for (let innerIndex = 0; innerIndex < 8; innerIndex += 1) {
            sum +=
              gammaFirst[rowIndex * 8 + innerIndex]! * gammaSecond[innerIndex * 8 + columnIndex]! +
              gammaSecond[rowIndex * 8 + innerIndex]! * gammaFirst[innerIndex * 8 + columnIndex]!
          }
          const target = first === second && rowIndex === columnIndex ? -2 : 0
          const error = Math.abs(sum - target)
          if (error > maximumCliffordRelationError) maximumCliffordRelationError = error
        }
      }
    }
  }

  const sequence = new DeterministicSplitMix64(0x5350494en)
  const s6Vector = Array.from({ length: 7 }, () => sequence.nextStandardNormal())
  const s6Inverse = 1 / Math.hypot(...s6Vector)
  const a7Matrix = new Float64Array(64)
  for (let generator = 0; generator < 7; generator += 1) {
    const coefficient = s6Vector[generator]! * s6Inverse
    const gamma = gammas[generator]!
    for (let index = 0; index < 64; index += 1) {
      a7Matrix[index] = a7Matrix[index]! + coefficient * gamma[index]!
    }
  }

  let s6RotorOrthogonalityError = 0
  for (let rowIndex = 0; rowIndex < 8; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < 8; columnIndex += 1) {
      let sum = 0
      for (let innerIndex = 0; innerIndex < 8; innerIndex += 1) {
        sum += a7Matrix[innerIndex * 8 + rowIndex]! * a7Matrix[innerIndex * 8 + columnIndex]!
      }
      const error = Math.abs(sum - (rowIndex === columnIndex ? 1 : 0))
      if (error > s6RotorOrthogonalityError) s6RotorOrthogonalityError = error
    }
  }

  // Exact SU(2)_L gauge invariance of epsilon = i sigma_2 under U^T epsilon U = epsilon
  const quaternion0 = sequence.nextStandardNormal()
  const quaternion1 = sequence.nextStandardNormal()
  const quaternion2 = sequence.nextStandardNormal()
  const quaternion3 = sequence.nextStandardNormal()
  const quaternionInverseNorm = 1 / Math.hypot(quaternion0, quaternion1, quaternion2, quaternion3)
  const entry00Real = quaternion0 * quaternionInverseNorm
  const entry00Imaginary = quaternion3 * quaternionInverseNorm
  const entry01Real = quaternion2 * quaternionInverseNorm
  const entry01Imaginary = quaternion1 * quaternionInverseNorm
  const entry10Real = -quaternion2 * quaternionInverseNorm
  const entry10Imaginary = quaternion1 * quaternionInverseNorm
  const entry11Real = quaternion0 * quaternionInverseNorm
  const entry11Imaginary = -quaternion3 * quaternionInverseNorm
  // (U^T epsilon U)_{01} = det(U) = entry00 * entry11 - entry01 * entry10 = 1
  const determinantReal =
    entry00Real * entry11Real -
    entry00Imaginary * entry11Imaginary -
    (entry01Real * entry10Real - entry01Imaginary * entry10Imaginary)
  const determinantImaginary =
    entry00Real * entry11Imaginary +
    entry00Imaginary * entry11Real -
    (entry01Real * entry10Imaginary + entry01Imaginary * entry10Real)
  const su2GaugeInvarianceError = Math.hypot(determinantReal - 1, determinantImaginary)

  // Check U(1) neutrality Q^T Gamma_m + Gamma_m Q = 0 for m in {3, 4, 5, 6} (Gamma_4..Gamma_7)
  // with U(1) charges q = (+1, +1, +1, +1, -1, -1, -1, -1) on 8_s -> 4_+ + 4bar_-
  const u1Charges = [1, 1, 1, 1, -1, -1, -1, -1]
  let u1NeutralOffDiagonalSubsetError = 0
  const s3Vector = Array.from({ length: 4 }, () => sequence.nextStandardNormal())
  const s3Inverse = 1 / Math.hypot(...s3Vector)
  const a4Matrix = new Float64Array(64)
  for (let offset = 0; offset < 4; offset += 1) {
    const gamma = gammas[3 + offset]!
    const coefficient = s3Vector[offset]! * s3Inverse
    for (let rowIndex = 0; rowIndex < 8; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < 8; columnIndex += 1) {
        const entry = gamma[rowIndex * 8 + columnIndex]!
        if (entry !== 0) {
          const chargeSum = Math.abs(u1Charges[rowIndex]! + u1Charges[columnIndex]!)
          if (chargeSum > u1NeutralOffDiagonalSubsetError) {
            u1NeutralOffDiagonalSubsetError = chargeSum
          }
        }
        a4Matrix[rowIndex * 8 + columnIndex] =
          a4Matrix[rowIndex * 8 + columnIndex]! + coefficient * entry
      }
    }
  }
  let s3SubsetOrthogonalityError = 0
  for (let rowIndex = 0; rowIndex < 8; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < 8; columnIndex += 1) {
      let sum = 0
      for (let innerIndex = 0; innerIndex < 8; innerIndex += 1) {
        sum += a4Matrix[innerIndex * 8 + rowIndex]! * a4Matrix[innerIndex * 8 + columnIndex]!
      }
      const error = Math.abs(sum - (rowIndex === columnIndex ? 1 : 0))
      if (error > s3SubsetOrthogonalityError) s3SubsetOrthogonalityError = error
    }
  }

  return {
    maximumAntisymmetryError,
    maximumCliffordRelationError,
    s6RotorOrthogonalityError,
    su2GaugeInvarianceError,
    u1NeutralOffDiagonalSubsetError,
    s3SubsetOrthogonalityError,
  }
}

const D4_TORUS_DIMENSIONS = [4, 2, 4, 2] as const
const D4_ROOT_VECTORS: readonly (readonly [number, number, number, number])[] = (() => {
  const roots: [number, number, number, number][] = []
  for (let first = 0; first < 4; first += 1) {
    for (let second = first + 1; second < 4; second += 1) {
      for (const signFirst of [-1, 1] as const) {
        for (const signSecond of [-1, 1] as const) {
          const root: [number, number, number, number] = [0, 0, 0, 0]
          root[first] = signFirst
          root[second] = signSecond
          roots.push(root)
        }
      }
    }
  }
  return roots
})()

// Euclidean chiral gamma matrices (gamma_5 = diag(+1, +1, -1, -1)), row -> [column, real, imaginary]
const CHIRAL_GAMMAS_4D: readonly (readonly (readonly [number, number, number])[])[] = [
  [
    [2, 1, 0],
    [3, 1, 0],
    [0, 1, 0],
    [1, 1, 0],
  ],
  [
    [3, 0, 1],
    [2, 0, 1],
    [1, 0, -1],
    [0, 0, -1],
  ],
  [
    [3, 1, 0],
    [2, -1, 0],
    [1, -1, 0],
    [0, 1, 0],
  ],
  [
    [2, 0, 1],
    [3, 0, -1],
    [0, 0, -1],
    [1, 0, 1],
  ],
]

function ambientIndex4D(x0: number, x1: number, x2: number, x3: number): number {
  return (
    ((x0 * D4_TORUS_DIMENSIONS[1] + x1) * D4_TORUS_DIMENSIONS[2] + x2) * D4_TORUS_DIMENSIONS[3] +
    x3
  )
}

function shiftCoordinate4D(
  coordinates: readonly [number, number, number, number],
  axis: number,
  step: number,
): [number, number, number, number] {
  const shifted: [number, number, number, number] = [
    coordinates[0],
    coordinates[1],
    coordinates[2],
    coordinates[3],
  ]
  const extent = D4_TORUS_DIMENSIONS[axis]!
  shifted[axis] = (((coordinates[axis]! + step) % extent) + extent) % extent
  return shifted
}

interface ThermalD4GaugeConfiguration {
  readonly su2Links: Float64Array
  readonly u1Phases: Float64Array
  readonly meanSu2Plaquette: number
  readonly meanU1Plaquette: number
  readonly plaquetteDisorderSu2: number
  readonly plaquetteDisorderU1: number
}

function generateThermalD4GaugeConfiguration(
  betaSu2: number,
  sweeps: number,
  seed: bigint,
): ThermalD4GaugeConfiguration {
  const sequence = new DeterministicSplitMix64(seed)
  const ambientCount = 64
  const su2Links = new Float64Array(ambientCount * 4 * 4)
  for (let index = 0; index < ambientCount * 4; index += 1) su2Links[index * 4] = 1
  const u1Phases = new Float64Array(ambientCount * 4)

  const quaternionProduct = (
    a0: number,
    a1: number,
    a2: number,
    a3: number,
    b0: number,
    b1: number,
    b2: number,
    b3: number,
  ): readonly [number, number, number, number] => [
    a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3,
    a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2,
    a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3,
    a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1,
  ]

  const readLinkQuaternion = (
    siteIdentifier: number,
    axis: number,
    dagger: boolean,
  ): readonly [number, number, number, number] => {
    const offset = (siteIdentifier * 4 + axis) * 4
    return dagger
      ? [su2Links[offset]!, -su2Links[offset + 1]!, -su2Links[offset + 2]!, -su2Links[offset + 3]!]
      : [su2Links[offset]!, su2Links[offset + 1]!, su2Links[offset + 2]!, su2Links[offset + 3]!]
  }

  const decodeAmbientCoordinates = (
    siteIdentifier: number,
  ): readonly [number, number, number, number] => {
    const x3 = siteIdentifier % D4_TORUS_DIMENSIONS[3]
    const remainder3 = (siteIdentifier - x3) / D4_TORUS_DIMENSIONS[3]
    const x2 = remainder3 % D4_TORUS_DIMENSIONS[2]
    const remainder2 = (remainder3 - x2) / D4_TORUS_DIMENSIONS[2]
    const x1 = remainder2 % D4_TORUS_DIMENSIONS[1]
    const x0 = (remainder2 - x1) / D4_TORUS_DIMENSIONS[1]
    return [x0, x1, x2, x3]
  }

  const stepAmbientSite = (siteIdentifier: number, axis: number, step: number): number => {
    const shifted = shiftCoordinate4D(decodeAmbientCoordinates(siteIdentifier), axis, step)
    return ambientIndex4D(shifted[0], shifted[1], shifted[2], shifted[3])
  }

  if (betaSu2 < 1e6) {
    const betaU1 = 0.5 * betaSu2
    for (let sweepIndex = 0; sweepIndex < sweeps; sweepIndex += 1) {
      for (let siteIdentifier = 0; siteIdentifier < ambientCount; siteIdentifier += 1) {
        for (let axis = 0; axis < 4; axis += 1) {
          let staple0 = 0
          let staple1 = 0
          let staple2 = 0
          let staple3 = 0
          let u1StapleReal = 0
          let u1StapleImaginary = 0
          const forwardSite = stepAmbientSite(siteIdentifier, axis, 1)
          for (let transverseAxis = 0; transverseAxis < 4; transverseAxis += 1) {
            if (transverseAxis === axis) continue
            const transverseSite = stepAmbientSite(siteIdentifier, transverseAxis, 1)
            const forwardMinusTransverse = stepAmbientSite(forwardSite, transverseAxis, -1)
            const minusTransverseSite = stepAmbientSite(siteIdentifier, transverseAxis, -1)

            const positiveStep1 = quaternionProduct(
              ...readLinkQuaternion(forwardSite, transverseAxis, false),
              ...readLinkQuaternion(transverseSite, axis, true),
            )
            const positiveStaple = quaternionProduct(
              ...positiveStep1,
              ...readLinkQuaternion(siteIdentifier, transverseAxis, true),
            )
            staple0 += positiveStaple[0]
            staple1 += positiveStaple[1]
            staple2 += positiveStaple[2]
            staple3 += positiveStaple[3]

            const negativeStep1 = quaternionProduct(
              ...readLinkQuaternion(forwardMinusTransverse, transverseAxis, true),
              ...readLinkQuaternion(minusTransverseSite, axis, true),
            )
            const negativeStaple = quaternionProduct(
              ...negativeStep1,
              ...readLinkQuaternion(minusTransverseSite, transverseAxis, false),
            )
            staple0 += negativeStaple[0]
            staple1 += negativeStaple[1]
            staple2 += negativeStaple[2]
            staple3 += negativeStaple[3]

            const anglePositive =
              u1Phases[forwardSite * 4 + transverseAxis]! -
              u1Phases[transverseSite * 4 + axis]! -
              u1Phases[siteIdentifier * 4 + transverseAxis]!
            const angleNegative =
              -u1Phases[forwardMinusTransverse * 4 + transverseAxis]! -
              u1Phases[minusTransverseSite * 4 + axis]! +
              u1Phases[minusTransverseSite * 4 + transverseAxis]!
            u1StapleReal += Math.cos(anglePositive) + Math.cos(angleNegative)
            u1StapleImaginary += Math.sin(anglePositive) + Math.sin(angleNegative)
          }

          const stapleNorm = Math.hypot(staple0, staple1, staple2, staple3)
          const linkOffset = (siteIdentifier * 4 + axis) * 4
          if (stapleNorm < 1e-12 || betaSu2 < 1e-9) {
            writeHaarRandomSu2(su2Links, linkOffset, sequence)
          } else {
            const sampled0 = sampleSu2HeatbathComponentZero(betaSu2 * stapleNorm, sequence)
            const sinTheta = Math.sqrt(Math.max(0, 1 - sampled0 * sampled0))
            const cosPhi = 2 * sequence.nextOpenUnit() - 1
            const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
            const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
            const sampled = [
              sampled0,
              sinTheta * sinPhi * Math.cos(azimuth),
              sinTheta * sinPhi * Math.sin(azimuth),
              sinTheta * cosPhi,
            ] as const
            const updated = quaternionProduct(
              sampled[0],
              sampled[1],
              sampled[2],
              sampled[3],
              staple0 / stapleNorm,
              -staple1 / stapleNorm,
              -staple2 / stapleNorm,
              -staple3 / stapleNorm,
            )
            const inverseNorm = 1 / Math.hypot(updated[0], updated[1], updated[2], updated[3])
            su2Links[linkOffset] = updated[0] * inverseNorm
            su2Links[linkOffset + 1] = updated[1] * inverseNorm
            su2Links[linkOffset + 2] = updated[2] * inverseNorm
            su2Links[linkOffset + 3] = updated[3] * inverseNorm
          }

          let currentAngle = u1Phases[siteIdentifier * 4 + axis]!
          let currentAction =
            betaU1 *
            (Math.cos(currentAngle) * u1StapleReal - Math.sin(currentAngle) * u1StapleImaginary)
          const proposalWidth = Math.min(Math.PI, 1.5 / Math.sqrt(Math.max(0.2, betaU1)))
          for (let hit = 0; hit < 3; hit += 1) {
            const proposedAngle = currentAngle + (2 * sequence.nextOpenUnit() - 1) * proposalWidth
            const proposedAction =
              betaU1 *
              (Math.cos(proposedAngle) * u1StapleReal - Math.sin(proposedAngle) * u1StapleImaginary)
            if (
              proposedAction >= currentAction ||
              sequence.nextOpenUnit() < Math.exp(proposedAction - currentAction)
            ) {
              currentAngle = proposedAngle
              currentAction = proposedAction
            }
          }
          u1Phases[siteIdentifier * 4 + axis] = currentAngle
        }
      }
    }
  }

  // Plaquette-preserving global holonomy alignment (keeps every 4D plaquette bit-identical)
  for (let axis = 0; axis < 4; axis += 1) {
    let cosineSum = 0
    let sineSum = 0
    for (let siteIdentifier = 0; siteIdentifier < ambientCount; siteIdentifier += 1) {
      cosineSum += Math.cos(u1Phases[siteIdentifier * 4 + axis]!)
      sineSum += Math.sin(u1Phases[siteIdentifier * 4 + axis]!)
    }
    const meanAngle = Math.atan2(sineSum, cosineSum)
    for (let siteIdentifier = 0; siteIdentifier < ambientCount; siteIdentifier += 1) {
      u1Phases[siteIdentifier * 4 + axis] = u1Phases[siteIdentifier * 4 + axis]! - meanAngle
    }
    let polyakovSum = 0
    for (let siteIdentifier = 0; siteIdentifier < ambientCount; siteIdentifier += 1) {
      let currentSite = siteIdentifier
      let loop: readonly [number, number, number, number] = [1, 0, 0, 0]
      for (let step = 0; step < D4_TORUS_DIMENSIONS[axis]!; step += 1) {
        loop = quaternionProduct(...loop, ...readLinkQuaternion(currentSite, axis, false))
        currentSite = stepAmbientSite(currentSite, axis, 1)
      }
      polyakovSum += loop[0]
    }
    if (polyakovSum < 0) {
      for (let siteIdentifier = 0; siteIdentifier < ambientCount; siteIdentifier += 1) {
        const coordinates = decodeAmbientCoordinates(siteIdentifier)
        if (coordinates[axis] === 0) {
          const offset = (siteIdentifier * 4 + axis) * 4
          su2Links[offset] = -su2Links[offset]!
          su2Links[offset + 1] = -su2Links[offset + 1]!
          su2Links[offset + 2] = -su2Links[offset + 2]!
          su2Links[offset + 3] = -su2Links[offset + 3]!
        }
      }
    }
  }

  let su2PlaquetteSum = 0
  let u1PlaquetteSum = 0
  let plaquetteCount = 0
  for (let siteIdentifier = 0; siteIdentifier < ambientCount; siteIdentifier += 1) {
    for (let axis = 0; axis < 4; axis += 1) {
      for (let secondAxis = axis + 1; secondAxis < 4; secondAxis += 1) {
        const forwardAxis = stepAmbientSite(siteIdentifier, axis, 1)
        const forwardSecond = stepAmbientSite(siteIdentifier, secondAxis, 1)
        const product1 = quaternionProduct(
          ...readLinkQuaternion(siteIdentifier, axis, false),
          ...readLinkQuaternion(forwardAxis, secondAxis, false),
        )
        const product2 = quaternionProduct(
          ...product1,
          ...readLinkQuaternion(forwardSecond, axis, true),
        )
        const loop = quaternionProduct(
          ...product2,
          ...readLinkQuaternion(siteIdentifier, secondAxis, true),
        )
        su2PlaquetteSum += loop[0]
        const phaseLoop =
          u1Phases[siteIdentifier * 4 + axis]! +
          u1Phases[forwardAxis * 4 + secondAxis]! -
          u1Phases[forwardSecond * 4 + axis]! -
          u1Phases[siteIdentifier * 4 + secondAxis]!
        u1PlaquetteSum += Math.cos(phaseLoop)
        plaquetteCount += 1
      }
    }
  }

  const meanSu2Plaquette = su2PlaquetteSum / plaquetteCount
  const meanU1Plaquette = u1PlaquetteSum / plaquetteCount
  return {
    su2Links,
    u1Phases,
    meanSu2Plaquette,
    meanU1Plaquette,
    plaquetteDisorderSu2: 1 - meanSu2Plaquette,
    plaquetteDisorderU1: 1 - meanU1Plaquette,
  }
}

interface SparseD4WilsonBlock {
  readonly dimension4D: number
  readonly siteCount: number
  readonly neighborCounts: Int32Array
  readonly neighborTargets: Int32Array
  readonly blockReal: Float64Array
  readonly blockImaginary: Float64Array
  readonly transposeReal: Float64Array
  readonly transposeImaginary: Float64Array
  readonly hermitianWilsonMobilityGap: number
}

function buildSparseD4WilsonOperator(
  configuration: ThermalD4GaugeConfiguration,
  domainWallMassM5: number,
): SparseD4WilsonBlock {
  const sites: [number, number, number, number][] = []
  const siteOfAmbient = new Int32Array(64).fill(-1)
  for (let x0 = 0; x0 < D4_TORUS_DIMENSIONS[0]; x0 += 1) {
    for (let x1 = 0; x1 < D4_TORUS_DIMENSIONS[1]; x1 += 1) {
      for (let x2 = 0; x2 < D4_TORUS_DIMENSIONS[2]; x2 += 1) {
        for (let x3 = 0; x3 < D4_TORUS_DIMENSIONS[3]; x3 += 1) {
          if (((x0 + x1 + x2 + x3) & 1) === 0) {
            siteOfAmbient[ambientIndex4D(x0, x1, x2, x3)] = sites.length
            sites.push([x0, x1, x2, x3])
          }
        }
      }
    }
  }
  const siteCount = sites.length // 32 D_4 sites
  const dimension4D = siteCount * 8 // 32 * 2 SU(2)_L * 4 Dirac = 256

  const denseReal = new Float64Array(dimension4D * dimension4D)
  const denseImaginary = new Float64Array(dimension4D * dimension4D)
  const index4D = (siteIndex: number, colorIndex: number, spinorIndex: number): number =>
    (siteIndex * 2 + colorIndex) * 4 + spinorIndex
  const diagonalMass = 2.0 - domainWallMassM5
  for (let diagonal = 0; diagonal < dimension4D; diagonal += 1) {
    denseReal[diagonal * dimension4D + diagonal] = diagonalMass
  }

  const getAmbientU2 = (
    coordinates: readonly [number, number, number, number],
    axis: number,
    step: number,
  ): readonly [readonly [number, number, number, number], readonly [number, number, number, number]] => {
    const sourceCoordinates = step > 0 ? coordinates : shiftCoordinate4D(coordinates, axis, -1)
    const sourceIndex = ambientIndex4D(
      sourceCoordinates[0],
      sourceCoordinates[1],
      sourceCoordinates[2],
      sourceCoordinates[3],
    )
    const linkOffset = (sourceIndex * 4 + axis) * 4
    const sign = step > 0 ? 1 : -1
    const quaternion0 = configuration.su2Links[linkOffset]!
    const quaternion1 = sign * configuration.su2Links[linkOffset + 1]!
    const quaternion2 = sign * configuration.su2Links[linkOffset + 2]!
    const quaternion3 = sign * configuration.su2Links[linkOffset + 3]!
    const phase = sign * configuration.u1Phases[sourceIndex * 4 + axis]!
    const cosPhase = Math.cos(phase)
    const sinPhase = Math.sin(phase)
    const row0 = [quaternion0, quaternion3, quaternion2, quaternion1] as const
    const row1 = [-quaternion2, quaternion1, quaternion0, -quaternion3] as const
    return [
      [
        row0[0] * cosPhase - row0[1] * sinPhase,
        row0[0] * sinPhase + row0[1] * cosPhase,
        row0[2] * cosPhase - row0[3] * sinPhase,
        row0[2] * sinPhase + row0[3] * cosPhase,
      ],
      [
        row1[0] * cosPhase - row1[1] * sinPhase,
        row1[0] * sinPhase + row1[1] * cosPhase,
        row1[2] * cosPhase - row1[3] * sinPhase,
        row1[2] * sinPhase + row1[3] * cosPhase,
      ],
    ]
  }

  const multiplyU2 = (
    left: readonly [readonly [number, number, number, number], readonly [number, number, number, number]],
    right: readonly [readonly [number, number, number, number], readonly [number, number, number, number]],
  ): [[number, number, number, number], [number, number, number, number]] => {
    const output: [[number, number, number, number], [number, number, number, number]] = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]
    for (let rowIndex = 0; rowIndex < 2; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < 2; columnIndex += 1) {
        let realSum = 0
        let imaginarySum = 0
        for (let innerIndex = 0; innerIndex < 2; innerIndex += 1) {
          realSum +=
            left[rowIndex]![2 * innerIndex]! * right[innerIndex]![2 * columnIndex]! -
            left[rowIndex]![2 * innerIndex + 1]! * right[innerIndex]![2 * columnIndex + 1]!
          imaginarySum +=
            left[rowIndex]![2 * innerIndex]! * right[innerIndex]![2 * columnIndex + 1]! +
            left[rowIndex]![2 * innerIndex + 1]! * right[innerIndex]![2 * columnIndex]!
        }
        output[rowIndex]![2 * columnIndex] = realSum
        output[rowIndex]![2 * columnIndex + 1] = imaginarySum
      }
    }
    return output
  }

  const polarProjectU2 = (
    matrix: readonly [readonly [number, number, number, number], readonly [number, number, number, number]],
  ): readonly [readonly [number, number, number, number], readonly [number, number, number, number]] => {
    const norm = Math.hypot(
      matrix[0][0],
      matrix[0][1],
      matrix[0][2],
      matrix[0][3],
      matrix[1][0],
      matrix[1][1],
      matrix[1][2],
      matrix[1][3],
    )
    if (norm < 1e-12) {
      return [
        [1, 0, 0, 0],
        [0, 0, 1, 0],
      ]
    }
    const scale = Math.SQRT2 / norm
    let current: [[number, number, number, number], [number, number, number, number]] = [
      [matrix[0][0] * scale, matrix[0][1] * scale, matrix[0][2] * scale, matrix[0][3] * scale],
      [matrix[1][0] * scale, matrix[1][1] * scale, matrix[1][2] * scale, matrix[1][3] * scale],
    ]
    for (let iteration = 0; iteration < 8; iteration += 1) {
      const dagger: readonly [
        readonly [number, number, number, number],
        readonly [number, number, number, number],
      ] = [
        [current[0][0], -current[0][1], current[1][0], -current[1][1]],
        [current[0][2], -current[0][3], current[1][2], -current[1][3]],
      ]
      const product = multiplyU2(dagger, current)
      const correction: readonly [
        readonly [number, number, number, number],
        readonly [number, number, number, number],
      ] = [
        [3 - product[0][0], -product[0][1], -product[0][2], -product[0][3]],
        [-product[1][0], -product[1][1], 3 - product[1][2], -product[1][3]],
      ]
      const next = multiplyU2(current, correction)
      current = [
        [0.5 * next[0][0], 0.5 * next[0][1], 0.5 * next[0][2], 0.5 * next[0][3]],
        [0.5 * next[1][0], 0.5 * next[1][1], 0.5 * next[1][2], 0.5 * next[1][3]],
      ]
    }
    return current
  }

  for (let siteIndex = 0; siteIndex < siteCount; siteIndex += 1) {
    const coordinates = sites[siteIndex]!
    for (const root of D4_ROOT_VECTORS) {
      let firstAxis = 0
      let secondAxis = 0
      let firstSign = 0
      let secondSign = 0
      let foundCount = 0
      for (let axis = 0; axis < 4; axis += 1) {
        if (root[axis]! !== 0) {
          if (foundCount === 0) {
            firstAxis = axis
            firstSign = root[axis]!
          } else {
            secondAxis = axis
            secondSign = root[axis]!
          }
          foundCount += 1
        }
      }
      const intermediateA = shiftCoordinate4D(coordinates, firstAxis, firstSign)
      const intermediateB = shiftCoordinate4D(coordinates, secondAxis, secondSign)
      const targetCoordinates = shiftCoordinate4D(intermediateA, secondAxis, secondSign)
      const targetSiteIndex =
        siteOfAmbient[
          ambientIndex4D(
            targetCoordinates[0],
            targetCoordinates[1],
            targetCoordinates[2],
            targetCoordinates[3],
          )
        ]!
      const pathA = multiplyU2(
        getAmbientU2(coordinates, firstAxis, firstSign),
        getAmbientU2(intermediateA, secondAxis, secondSign),
      )
      const pathB = multiplyU2(
        getAmbientU2(coordinates, secondAxis, secondSign),
        getAmbientU2(intermediateB, firstAxis, firstSign),
      )
      const projectedLink = polarProjectU2([
        [
          pathA[0][0] + pathB[0][0],
          pathA[0][1] + pathB[0][1],
          pathA[0][2] + pathB[0][2],
          pathA[0][3] + pathB[0][3],
        ],
        [
          pathA[1][0] + pathB[1][0],
          pathA[1][1] + pathB[1][1],
          pathA[1][2] + pathB[1][2],
          pathA[1][3] + pathB[1][3],
        ],
      ])

      for (let spinorIndex = 0; spinorIndex < 4; spinorIndex += 1) {
        const [columnA, gammaAReal, gammaAImaginary] = CHIRAL_GAMMAS_4D[firstAxis]![spinorIndex]!
        const [columnB, gammaBReal, gammaBImaginary] = CHIRAL_GAMMAS_4D[secondAxis]![spinorIndex]!
        for (let colorRow = 0; colorRow < 2; colorRow += 1) {
          for (let colorColumn = 0; colorColumn < 2; colorColumn += 1) {
            const row = index4D(siteIndex, colorRow, spinorIndex)
            const linkReal = projectedLink[colorRow]![2 * colorColumn]!
            const linkImaginary = projectedLink[colorRow]![2 * colorColumn + 1]!
            const diagonalColumn = index4D(targetSiteIndex, colorColumn, spinorIndex)
            denseReal[row * dimension4D + diagonalColumn] =
              denseReal[row * dimension4D + diagonalColumn]! - linkReal / 12
            denseImaginary[row * dimension4D + diagonalColumn] =
              denseImaginary[row * dimension4D + diagonalColumn]! - linkImaginary / 12

            const gammaAColumn = index4D(targetSiteIndex, colorColumn, columnA)
            denseReal[row * dimension4D + gammaAColumn] =
              denseReal[row * dimension4D + gammaAColumn]! +
              (firstSign / 12) * (gammaAReal * linkReal - gammaAImaginary * linkImaginary)
            denseImaginary[row * dimension4D + gammaAColumn] =
              denseImaginary[row * dimension4D + gammaAColumn]! +
              (firstSign / 12) * (gammaAReal * linkImaginary + gammaAImaginary * linkReal)

            const gammaBColumn = index4D(targetSiteIndex, colorColumn, columnB)
            denseReal[row * dimension4D + gammaBColumn] =
              denseReal[row * dimension4D + gammaBColumn]! +
              (secondSign / 12) * (gammaBReal * linkReal - gammaBImaginary * linkImaginary)
            denseImaginary[row * dimension4D + gammaBColumn] =
              denseImaginary[row * dimension4D + gammaBColumn]! +
              (secondSign / 12) * (gammaBReal * linkImaginary + gammaBImaginary * linkReal)
          }
        }
      }
    }
  }

  // Measure exact 4D Hermitian Wilson mobility gap lambda_min(|gamma_5 D_4W|) via 55-step Lanczos on H_4W^2
  const gamma5Signs = [1, 1, -1, -1]
  const applyH4WSquared = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    const intermediateReal = new Float64Array(dimension4D)
    const intermediateImaginary = new Float64Array(dimension4D)
    for (let rowIndex = 0; rowIndex < dimension4D; rowIndex += 1) {
      const sign5 = gamma5Signs[rowIndex & 3]!
      const rowOffset = rowIndex * dimension4D
      let sumReal = 0
      let sumImaginary = 0
      for (let columnIndex = 0; columnIndex < dimension4D; columnIndex += 1) {
        const matrixRealEntry = denseReal[rowOffset + columnIndex]!
        const matrixImaginaryEntry = denseImaginary[rowOffset + columnIndex]!
        const vectorRealEntry = inputReal[columnIndex]!
        const vectorImaginaryEntry = inputImaginary[columnIndex]!
        sumReal += matrixRealEntry * vectorRealEntry - matrixImaginaryEntry * vectorImaginaryEntry
        sumImaginary +=
          matrixRealEntry * vectorImaginaryEntry + matrixImaginaryEntry * vectorRealEntry
      }
      intermediateReal[rowIndex] = sign5 * sumReal
      intermediateImaginary[rowIndex] = sign5 * sumImaginary
    }
    for (let rowIndex = 0; rowIndex < dimension4D; rowIndex += 1) {
      const sign5 = gamma5Signs[rowIndex & 3]!
      const rowOffset = rowIndex * dimension4D
      let sumReal = 0
      let sumImaginary = 0
      for (let columnIndex = 0; columnIndex < dimension4D; columnIndex += 1) {
        const matrixRealEntry = denseReal[rowOffset + columnIndex]!
        const matrixImaginaryEntry = denseImaginary[rowOffset + columnIndex]!
        const vectorRealEntry = intermediateReal[columnIndex]!
        const vectorImaginaryEntry = intermediateImaginary[columnIndex]!
        sumReal += matrixRealEntry * vectorRealEntry - matrixImaginaryEntry * vectorImaginaryEntry
        sumImaginary +=
          matrixRealEntry * vectorImaginaryEntry + matrixImaginaryEntry * vectorRealEntry
      }
      outputReal[rowIndex] = sign5 * sumReal
      outputImaginary[rowIndex] = sign5 * sumImaginary
    }
  }

  const lowestH4WSquared = runComplexHermitianLanczosLowest(dimension4D, applyH4WSquared, 55)
  const hermitianWilsonMobilityGap = Math.sqrt(Math.max(0, lowestH4WSquared))

  // Add Shamir bulk diagonal +1 to obtain 1 + D_4W and pack into 8x8 site-sparse blocks (<= 24 blocks/site)
  for (let diagonal = 0; diagonal < dimension4D; diagonal += 1) {
    denseReal[diagonal * dimension4D + diagonal] = denseReal[diagonal * dimension4D + diagonal]! + 1.0
  }

  const neighborCounts = new Int32Array(siteCount + 1)
  const targetsList: number[] = []
  const blockRealList: number[] = []
  const blockImaginaryList: number[] = []
  const transposeRealList: number[] = []
  const transposeImaginaryList: number[] = []

  for (let siteA = 0; siteA < siteCount; siteA += 1) {
    neighborCounts[siteA] = targetsList.length
    for (let siteB = 0; siteB < siteCount; siteB += 1) {
      let hasNonzero = false
      for (let localRow = 0; localRow < 8 && !hasNonzero; localRow += 1) {
        for (let localColumn = 0; localColumn < 8; localColumn += 1) {
          const row = siteA * 8 + localRow
          const column = siteB * 8 + localColumn
          if (
            Math.abs(denseReal[row * dimension4D + column]!) > 1e-14 ||
            Math.abs(denseImaginary[row * dimension4D + column]!) > 1e-14 ||
            Math.abs(denseReal[column * dimension4D + row]!) > 1e-14 ||
            Math.abs(denseImaginary[column * dimension4D + row]!) > 1e-14
          ) {
            hasNonzero = true
            break
          }
        }
      }
      if (!hasNonzero) continue
      targetsList.push(siteB)
      for (let localRow = 0; localRow < 8; localRow += 1) {
        for (let localColumn = 0; localColumn < 8; localColumn += 1) {
          const row = siteA * 8 + localRow
          const column = siteB * 8 + localColumn
          blockRealList.push(denseReal[row * dimension4D + column]!)
          blockImaginaryList.push(denseImaginary[row * dimension4D + column]!)
          // Transpose block at (siteA, siteB) comes from D(siteB, siteA)^T
          transposeRealList.push(denseReal[column * dimension4D + row]!)
          transposeImaginaryList.push(denseImaginary[column * dimension4D + row]!)
        }
      }
    }
  }
  neighborCounts[siteCount] = targetsList.length

  return {
    dimension4D,
    siteCount,
    neighborCounts,
    neighborTargets: Int32Array.from(targetsList),
    blockReal: Float64Array.from(blockRealList),
    blockImaginary: Float64Array.from(blockImaginaryList),
    transposeReal: Float64Array.from(transposeRealList),
    transposeImaginary: Float64Array.from(transposeImaginaryList),
    hermitianWilsonMobilityGap,
  }
}

function diagonalizeSmallRealSymmetric(matrix: number[][]): {
  readonly eigenvalues: Float64Array
  readonly eigenvectors: number[][]
} {
  const size = matrix.length
  const eigenvectors: number[][] = Array.from({ length: size }, (_, rowIndex) => {
    const row = new Array<number>(size).fill(0)
    row[rowIndex] = 1
    return row
  })
  for (let sweep = 0; sweep < 64; sweep += 1) {
    let maximumOffDiagonal = 0
    for (let first = 0; first < size; first += 1) {
      for (let second = first + 1; second < size; second += 1) {
        const entry = matrix[first]![second]!
        const absoluteEntry = Math.abs(entry)
        if (absoluteEntry > maximumOffDiagonal) maximumOffDiagonal = absoluteEntry
        if (absoluteEntry < 1e-15) continue
        const tau = (matrix[second]![second]! - matrix[first]![first]!) / (2 * entry)
        const tangent =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cosine = 1 / Math.sqrt(1 + tangent * tangent)
        const sine = tangent * cosine
        matrix[first]![first] = matrix[first]![first]! - tangent * entry
        matrix[second]![second] = matrix[second]![second]! + tangent * entry
        matrix[first]![second] = 0
        matrix[second]![first] = 0
        for (let inner = 0; inner < size; inner += 1) {
          if (inner === first || inner === second) continue
          const rowFirst = matrix[inner]![first]!
          const rowSecond = matrix[inner]![second]!
          matrix[inner]![first] = cosine * rowFirst - sine * rowSecond
          matrix[first]![inner] = matrix[inner]![first]!
          matrix[inner]![second] = sine * rowFirst + cosine * rowSecond
          matrix[second]![inner] = matrix[inner]![second]!
        }
        for (let inner = 0; inner < size; inner += 1) {
          const vectorFirst = eigenvectors[inner]![first]!
          const vectorSecond = eigenvectors[inner]![second]!
          eigenvectors[inner]![first] = cosine * vectorFirst - sine * vectorSecond
          eigenvectors[inner]![second] = sine * vectorFirst + cosine * vectorSecond
        }
      }
    }
    if (maximumOffDiagonal < 1e-14) break
  }
  const eigenvalues = new Float64Array(size)
  for (let index = 0; index < size; index += 1) eigenvalues[index] = matrix[index]![index]!
  return { eigenvalues, eigenvectors }
}

function runComplexHermitianLanczosLowest(
  dimension: number,
  applyOperator: (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ) => void,
  stepsRequested: number,
): number {
  const steps = Math.min(dimension, stepsRequested)
  const basisReal: Float64Array[] = []
  const basisImaginary: Float64Array[] = []
  const alpha: number[] = []
  const betaSubdiagonal: number[] = []

  const initialReal = new Float64Array(dimension)
  const initialImaginary = new Float64Array(dimension)
  let initialNormSquared = 0
  for (let index = 0; index < dimension; index += 1) {
    initialReal[index] = Math.cos(0.71 * (index + 1)) + 0.19 * Math.sin(1.37 * (index + 1))
    initialImaginary[index] = Math.sin(1.13 * (index + 1)) - 0.13 * Math.cos(0.53 * (index + 1))
    initialNormSquared +=
      initialReal[index]! * initialReal[index]! +
      initialImaginary[index]! * initialImaginary[index]!
  }
  const inverseNorm = 1 / Math.sqrt(initialNormSquared)
  for (let index = 0; index < dimension; index += 1) {
    initialReal[index] = initialReal[index]! * inverseNorm
    initialImaginary[index] = initialImaginary[index]! * inverseNorm
  }
  basisReal.push(initialReal)
  basisImaginary.push(initialImaginary)

  const workReal = new Float64Array(dimension)
  const workImaginary = new Float64Array(dimension)
  for (let step = 0; step < steps; step += 1) {
    const currentReal = basisReal[step]!
    const currentImaginary = basisImaginary[step]!
    applyOperator(currentReal, currentImaginary, workReal, workImaginary)
    if (step > 0) {
      const previousBeta = betaSubdiagonal[step - 1]!
      const previousReal = basisReal[step - 1]!
      const previousImaginary = basisImaginary[step - 1]!
      for (let index = 0; index < dimension; index += 1) {
        workReal[index] = workReal[index]! - previousBeta * previousReal[index]!
        workImaginary[index] = workImaginary[index]! - previousBeta * previousImaginary[index]!
      }
    }
    let diagonal = 0
    for (let index = 0; index < dimension; index += 1) {
      diagonal +=
        currentReal[index]! * workReal[index]! + currentImaginary[index]! * workImaginary[index]!
    }
    alpha.push(diagonal)
    for (let index = 0; index < dimension; index += 1) {
      workReal[index] = workReal[index]! - diagonal * currentReal[index]!
      workImaginary[index] = workImaginary[index]! - diagonal * currentImaginary[index]!
    }
    for (let pass = 0; pass < 2; pass += 1) {
      for (let inner = 0; inner <= step; inner += 1) {
        const innerReal = basisReal[inner]!
        const innerImaginary = basisImaginary[inner]!
        let dotReal = 0
        let dotImaginary = 0
        for (let index = 0; index < dimension; index += 1) {
          dotReal += innerReal[index]! * workReal[index]! + innerImaginary[index]! * workImaginary[index]!
          dotImaginary +=
            innerReal[index]! * workImaginary[index]! - innerImaginary[index]! * workReal[index]!
        }
        for (let index = 0; index < dimension; index += 1) {
          workReal[index] =
            workReal[index]! - (dotReal * innerReal[index]! - dotImaginary * innerImaginary[index]!)
          workImaginary[index] =
            workImaginary[index]! -
            (dotReal * innerImaginary[index]! + dotImaginary * innerReal[index]!)
        }
      }
    }
    let subdiagonalNormSquared = 0
    for (let index = 0; index < dimension; index += 1) {
      subdiagonalNormSquared +=
        workReal[index]! * workReal[index]! + workImaginary[index]! * workImaginary[index]!
    }
    const subdiagonalNorm = Math.sqrt(subdiagonalNormSquared)
    if (subdiagonalNorm < 1e-13 || step === steps - 1) break
    betaSubdiagonal.push(subdiagonalNorm)
    const nextReal = new Float64Array(dimension)
    const nextImaginary = new Float64Array(dimension)
    for (let index = 0; index < dimension; index += 1) {
      nextReal[index] = workReal[index]! / subdiagonalNorm
      nextImaginary[index] = workImaginary[index]! / subdiagonalNorm
    }
    basisReal.push(nextReal)
    basisImaginary.push(nextImaginary)
  }

  const size = alpha.length
  const tridiagonal: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0))
  for (let index = 0; index < size; index += 1) {
    tridiagonal[index]![index] = alpha[index]!
    if (index + 1 < size) {
      tridiagonal[index]![index + 1] = betaSubdiagonal[index]!
      tridiagonal[index + 1]![index] = betaSubdiagonal[index]!
    }
  }
  const { eigenvalues } = diagonalizeSmallRealSymmetric(tridiagonal)
  let minimumEigenvalue = Infinity
  for (let index = 0; index < size; index += 1) {
    if (eigenvalues[index]! < minimumEigenvalue) minimumEigenvalue = eigenvalues[index]!
  }
  return minimumEigenvalue
}

export interface OrbifoldSlabModeResult {
  readonly slabDepthL5: number
  readonly chiralLowestSingularValue: number
  readonly chiralWallWeightY0: number
  readonly mirrorWallLeakageYL5: number
  readonly overlapChiralityViolation: number
  readonly mirrorModeMassGap: number
  readonly mirrorModeWallWeightYL5: number
  readonly finiteL5ShamirOverlapResidual: number
}

export interface GaugeDisorderSlabRow {
  readonly betaSu2Label: string
  readonly betaSu2: number
  readonly plaquetteDisorderSu2: number
  readonly plaquetteDisorderU1: number
  readonly fourDimensionalWilsonMobilityGap: number
  readonly slabL4: OrbifoldSlabModeResult
  readonly slabL6: OrbifoldSlabModeResult
  readonly slabL8: OrbifoldSlabModeResult
  readonly chiralMassShiftL6ToL8: number
  readonly leakageDecayRatioL4ToL8: number
  readonly mirrorFreeChiralPhase: boolean
}

export interface ChiralOrbifoldSpin7Report {
  readonly spin7AlgebraAudit: Spin7CliffordAlgebraAudit
  readonly domainWallMassM5: number
  readonly mirrorGappingCouplingSpin7: number
  readonly ungappedControlFreeL6: OrbifoldSlabModeResult
  readonly gappedSpin7FreeL6: OrbifoldSlabModeResult
  readonly mirrorGapLiftFactorAtFree: number
  readonly wholeSliceGoltermanShamirPletcherControlL6: {
    readonly mirrorModeMassGap: number
    readonly chiralResidualRatioVersusChiralOnly: number
  }
  readonly disorderSweep: readonly GaugeDisorderSlabRow[]
  readonly throat1BenchmarkRow: GaugeDisorderSlabRow
  readonly mirrorResurgenceCriticalDisorderSu2Band: readonly [number, number]
  readonly mirrorResurgenceFirstViolatingDisorderSu2: number
}

function solveD4OrbifoldSlabSparse(
  d4Operator: SparseD4WilsonBlock,
  slabDepthL5: number,
  mirrorCouplingG: number,
  applyWholeSliceGoltermanShamirPletcherTrap = false,
): OrbifoldSlabModeResult {
  const dimension4D = d4Operator.dimension4D
  const siteCount = d4Operator.siteCount
  const layerCount = slabDepthL5 + 1
  const singleFieldDimension = layerCount * dimension4D
  const totalDimension = 2 * singleFieldDimension

  const {
    neighborCounts,
    neighborTargets,
    blockReal,
    blockImaginary,
    transposeReal,
    transposeImaginary,
  } = d4Operator

  const applyD5Block = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    inputOffset: number,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
    outputOffset: number,
    mode: 0 | 1 | 2 | 3,
    scale: number,
  ): void => {
    const useTranspose4D = mode === 1 || mode === 2
    const conjugate4D = mode === 2 || mode === 3
    const transpose5D = mode === 1 || mode === 2
    const matrixReal = useTranspose4D ? transposeReal : blockReal
    const matrixImaginary = useTranspose4D ? transposeImaginary : blockImaginary
    const imaginarySign = conjugate4D ? -1 : 1

    for (let siteA = 0; siteA < siteCount; siteA += 1) {
      const blockStart = neighborCounts[siteA]!
      const blockEnd = neighborCounts[siteA + 1]!
      const siteABase = siteA * 8
      for (let blockIndex = blockStart; blockIndex < blockEnd; blockIndex += 1) {
        const siteBBase = neighborTargets[blockIndex]! * 8
        const matrixOffset = blockIndex * 64
        for (let layer = 0; layer < layerCount; layer += 1) {
          const layerOffset = layer * dimension4D
          const inputBase = inputOffset + layerOffset + siteBBase
          const outputBase = outputOffset + layerOffset + siteABase
          const input0Real = inputReal[inputBase]!
          const input0Imaginary = inputImaginary[inputBase]!
          const input1Real = inputReal[inputBase + 1]!
          const input1Imaginary = inputImaginary[inputBase + 1]!
          const input2Real = inputReal[inputBase + 2]!
          const input2Imaginary = inputImaginary[inputBase + 2]!
          const input3Real = inputReal[inputBase + 3]!
          const input3Imaginary = inputImaginary[inputBase + 3]!
          const input4Real = inputReal[inputBase + 4]!
          const input4Imaginary = inputImaginary[inputBase + 4]!
          const input5Real = inputReal[inputBase + 5]!
          const input5Imaginary = inputImaginary[inputBase + 5]!
          const input6Real = inputReal[inputBase + 6]!
          const input6Imaginary = inputImaginary[inputBase + 6]!
          const input7Real = inputReal[inputBase + 7]!
          const input7Imaginary = inputImaginary[inputBase + 7]!
          for (let localRow = 0; localRow < 8; localRow += 1) {
            const rowOffset = matrixOffset + localRow * 8
            const matrix0Real = matrixReal[rowOffset]!
            const matrix0Imaginary = imaginarySign * matrixImaginary[rowOffset]!
            const matrix1Real = matrixReal[rowOffset + 1]!
            const matrix1Imaginary = imaginarySign * matrixImaginary[rowOffset + 1]!
            const matrix2Real = matrixReal[rowOffset + 2]!
            const matrix2Imaginary = imaginarySign * matrixImaginary[rowOffset + 2]!
            const matrix3Real = matrixReal[rowOffset + 3]!
            const matrix3Imaginary = imaginarySign * matrixImaginary[rowOffset + 3]!
            const matrix4Real = matrixReal[rowOffset + 4]!
            const matrix4Imaginary = imaginarySign * matrixImaginary[rowOffset + 4]!
            const matrix5Real = matrixReal[rowOffset + 5]!
            const matrix5Imaginary = imaginarySign * matrixImaginary[rowOffset + 5]!
            const matrix6Real = matrixReal[rowOffset + 6]!
            const matrix6Imaginary = imaginarySign * matrixImaginary[rowOffset + 6]!
            const matrix7Real = matrixReal[rowOffset + 7]!
            const matrix7Imaginary = imaginarySign * matrixImaginary[rowOffset + 7]!
            const sumReal =
              matrix0Real * input0Real -
              matrix0Imaginary * input0Imaginary +
              matrix1Real * input1Real -
              matrix1Imaginary * input1Imaginary +
              matrix2Real * input2Real -
              matrix2Imaginary * input2Imaginary +
              matrix3Real * input3Real -
              matrix3Imaginary * input3Imaginary +
              matrix4Real * input4Real -
              matrix4Imaginary * input4Imaginary +
              matrix5Real * input5Real -
              matrix5Imaginary * input5Imaginary +
              matrix6Real * input6Real -
              matrix6Imaginary * input6Imaginary +
              matrix7Real * input7Real -
              matrix7Imaginary * input7Imaginary
            const sumImaginary =
              matrix0Real * input0Imaginary +
              matrix0Imaginary * input0Real +
              matrix1Real * input1Imaginary +
              matrix1Imaginary * input1Real +
              matrix2Real * input2Imaginary +
              matrix2Imaginary * input2Real +
              matrix3Real * input3Imaginary +
              matrix3Imaginary * input3Real +
              matrix4Real * input4Imaginary +
              matrix4Imaginary * input4Real +
              matrix5Real * input5Imaginary +
              matrix5Imaginary * input5Real +
              matrix6Real * input6Imaginary +
              matrix6Imaginary * input6Real +
              matrix7Real * input7Imaginary +
              matrix7Imaginary * input7Real
            outputReal[outputBase + localRow] = outputReal[outputBase + localRow]! + scale * sumReal
            outputImaginary[outputBase + localRow] =
              outputImaginary[outputBase + localRow]! + scale * sumImaginary
          }
        }
      }
    }
    // 5D Shamir hopping along curved radial slab y = 0..L_5
    for (let layer = 0; layer < layerCount; layer += 1) {
      const layerOffset = layer * dimension4D
      if (layer + 1 < layerCount) {
        const nextLayerOffset = (layer + 1) * dimension4D
        const spinorStart = transpose5D ? 2 : 0
        for (let siteA = 0; siteA < siteCount; siteA += 1) {
          const rowBase = layerOffset + siteA * 8
          const nextBase = nextLayerOffset + siteA * 8
          for (let colorIndex = 0; colorIndex < 2; colorIndex += 1) {
            for (let spinor = spinorStart; spinor < spinorStart + 2; spinor += 1) {
              const localIndex = colorIndex * 4 + spinor
              outputReal[outputOffset + rowBase + localIndex] =
                outputReal[outputOffset + rowBase + localIndex]! -
                scale * inputReal[inputOffset + nextBase + localIndex]!
              outputImaginary[outputOffset + rowBase + localIndex] =
                outputImaginary[outputOffset + rowBase + localIndex]! -
                scale * inputImaginary[inputOffset + nextBase + localIndex]!
            }
          }
        }
      }
      if (layer > 0) {
        const previousLayerOffset = (layer - 1) * dimension4D
        const spinorStart = transpose5D ? 0 : 2
        for (let siteA = 0; siteA < siteCount; siteA += 1) {
          const rowBase = layerOffset + siteA * 8
          const previousBase = previousLayerOffset + siteA * 8
          for (let colorIndex = 0; colorIndex < 2; colorIndex += 1) {
            for (let spinor = spinorStart; spinor < spinorStart + 2; spinor += 1) {
              const localIndex = colorIndex * 4 + spinor
              outputReal[outputOffset + rowBase + localIndex] =
                outputReal[outputOffset + rowBase + localIndex]! -
                scale * inputReal[inputOffset + previousBase + localIndex]!
              outputImaginary[outputOffset + rowBase + localIndex] =
                outputImaginary[outputOffset + rowBase + localIndex]! -
                scale * inputImaginary[inputOffset + previousBase + localIndex]!
            }
          }
        }
      }
    }
  }

  // Exact Cl(0, 7) Spin(7) Majorana mirror wall coupling on y = L_5 (C x epsilon_SU(2) x A_7 eigenblock)
  // Using exact Euclidean charge conjugation C = g1 g3 = diag(-i sigma_2, -i sigma_2) (same sign on L and R!)
  const applyMirrorCoupling = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    inputOffset: number,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
    outputOffset: number,
    spinorStarts: readonly number[],
  ): void => {
    if (mirrorCouplingG === 0) return
    const mirrorLayerOffset = slabDepthL5 * dimension4D
    for (let siteIndex = 0; siteIndex < siteCount; siteIndex += 1) {
      const siteBase = mirrorLayerOffset + siteIndex * 8
      for (const spinorStart of spinorStarts) {
        for (let colorRow = 0; colorRow < 2; colorRow += 1) {
          const colorColumn = 1 - colorRow
          const epsilonSign = colorRow === 0 ? 1 : -1
          const coupling = mirrorCouplingG * epsilonSign
          const row0 = outputOffset + siteBase + colorRow * 4 + spinorStart
          const row1 = row0 + 1
          const column0 = inputOffset + siteBase + colorColumn * 4 + spinorStart
          const column1 = column0 + 1
          outputReal[row0] = outputReal[row0]! + coupling * inputReal[column1]!
          outputImaginary[row0] = outputImaginary[row0]! + coupling * inputImaginary[column1]!
          outputReal[row1] = outputReal[row1]! - coupling * inputReal[column0]!
          outputImaginary[row1] = outputImaginary[row1]! - coupling * inputImaginary[column0]!
        }
      }
    }
  }

  const topSpinors = applyWholeSliceGoltermanShamirPletcherTrap ? [0, 2] : [2]
  const bottomSpinors = applyWholeSliceGoltermanShamirPletcherTrap ? [0, 2] : [0]

  const temporaryReal = new Float64Array(totalDimension)
  const temporaryImaginary = new Float64Array(totalDimension)

  const applyOperatorM = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    outputReal.fill(0)
    outputImaginary.fill(0)
    applyMirrorCoupling(inputReal, inputImaginary, 0, outputReal, outputImaginary, 0, topSpinors)
    applyD5Block(
      inputReal,
      inputImaginary,
      singleFieldDimension,
      outputReal,
      outputImaginary,
      0,
      1,
      -1,
    )
    applyD5Block(
      inputReal,
      inputImaginary,
      0,
      outputReal,
      outputImaginary,
      singleFieldDimension,
      0,
      1,
    )
    applyMirrorCoupling(
      inputReal,
      inputImaginary,
      singleFieldDimension,
      outputReal,
      outputImaginary,
      singleFieldDimension,
      bottomSpinors,
    )
  }

  const applyOperatorMDagger = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    outputReal.fill(0)
    outputImaginary.fill(0)
    applyMirrorCoupling(inputReal, inputImaginary, 0, outputReal, outputImaginary, 0, topSpinors)
    applyD5Block(
      inputReal,
      inputImaginary,
      singleFieldDimension,
      outputReal,
      outputImaginary,
      0,
      2,
      1,
    )
    applyD5Block(
      inputReal,
      inputImaginary,
      0,
      outputReal,
      outputImaginary,
      singleFieldDimension,
      3,
      -1,
    )
    applyMirrorCoupling(
      inputReal,
      inputImaginary,
      singleFieldDimension,
      outputReal,
      outputImaginary,
      singleFieldDimension,
      bottomSpinors,
    )
  }

  interface ExtractedMode {
    readonly singularValue: number
    readonly chiralWallWeightY0: number
    readonly mirrorWallWeightYL5: number
    readonly overlapChiralityViolation: number
  }

  const runWallLanczos = (wall: 'chiral' | 'mirror', steps: number): ExtractedMode[] => {
    const basisReal: Float64Array[] = []
    const basisImaginary: Float64Array[] = []
    const alpha: number[] = []
    const betaSubdiagonal: number[] = []

    const seedReal = new Float64Array(totalDimension)
    const seedImaginary = new Float64Array(totalDimension)
    let seedNormSquared = 0
    const targetLayer = wall === 'chiral' ? 0 : slabDepthL5
    for (let index = 0; index < dimension4D; index += 1) {
      const spinor = index & 3
      const weightPsi = wall === 'chiral' ? (spinor < 2 ? 1.0 : 0.002) : spinor >= 2 ? 1.0 : 0.002
      const weightBar = wall === 'chiral' ? (spinor >= 2 ? 1.0 : 0.002) : spinor < 2 ? 1.0 : 0.002
      const smooth =
        wall === 'chiral'
          ? 1 + 0.05 * Math.cos(0.618 * (index + 1))
          : 1 + 0.25 * Math.cos(0.618 * (index + 1))
      const psiIndex = targetLayer * dimension4D + index
      const barIndex = singleFieldDimension + psiIndex
      seedReal[psiIndex] = weightPsi * smooth
      seedImaginary[psiIndex] = weightPsi * 0.08 * Math.sin(0.732 * (index + 1))
      seedReal[barIndex] = weightBar * smooth
      seedImaginary[barIndex] = weightBar * 0.08 * Math.cos(1.732 * (index + 1))
      seedNormSquared +=
        seedReal[psiIndex]! * seedReal[psiIndex]! +
        seedImaginary[psiIndex]! * seedImaginary[psiIndex]! +
        seedReal[barIndex]! * seedReal[barIndex]! +
        seedImaginary[barIndex]! * seedImaginary[barIndex]!
    }
    const inverseSeedNorm = 1 / Math.sqrt(seedNormSquared)
    for (let index = 0; index < totalDimension; index += 1) {
      seedReal[index] = seedReal[index]! * inverseSeedNorm
      seedImaginary[index] = seedImaginary[index]! * inverseSeedNorm
    }
    basisReal.push(seedReal)
    basisImaginary.push(seedImaginary)

    const workReal = new Float64Array(totalDimension)
    const workImaginary = new Float64Array(totalDimension)
    for (let step = 0; step < steps; step += 1) {
      const currentReal = basisReal[step]!
      const currentImaginary = basisImaginary[step]!
      applyOperatorM(currentReal, currentImaginary, temporaryReal, temporaryImaginary)
      applyOperatorMDagger(temporaryReal, temporaryImaginary, workReal, workImaginary)
      if (step > 0) {
        const previousBeta = betaSubdiagonal[step - 1]!
        const previousReal = basisReal[step - 1]!
        const previousImaginary = basisImaginary[step - 1]!
        for (let index = 0; index < totalDimension; index += 1) {
          workReal[index] = workReal[index]! - previousBeta * previousReal[index]!
          workImaginary[index] = workImaginary[index]! - previousBeta * previousImaginary[index]!
        }
      }
      let diagonal = 0
      for (let index = 0; index < totalDimension; index += 1) {
        diagonal +=
          currentReal[index]! * workReal[index]! + currentImaginary[index]! * workImaginary[index]!
      }
      alpha.push(diagonal)
      for (let index = 0; index < totalDimension; index += 1) {
        workReal[index] = workReal[index]! - diagonal * currentReal[index]!
        workImaginary[index] = workImaginary[index]! - diagonal * currentImaginary[index]!
      }
      for (let pass = 0; pass < 2; pass += 1) {
        for (let inner = 0; inner <= step; inner += 1) {
          const innerReal = basisReal[inner]!
          const innerImaginary = basisImaginary[inner]!
          let dotReal = 0
          let dotImaginary = 0
          for (let index = 0; index < totalDimension; index += 1) {
            dotReal +=
              innerReal[index]! * workReal[index]! + innerImaginary[index]! * workImaginary[index]!
            dotImaginary +=
              innerReal[index]! * workImaginary[index]! -
              innerImaginary[index]! * workReal[index]!
          }
          for (let index = 0; index < totalDimension; index += 1) {
            workReal[index] =
              workReal[index]! -
              (dotReal * innerReal[index]! - dotImaginary * innerImaginary[index]!)
            workImaginary[index] =
              workImaginary[index]! -
              (dotReal * innerImaginary[index]! + dotImaginary * innerReal[index]!)
          }
        }
      }
      let subdiagonalNormSquared = 0
      for (let index = 0; index < totalDimension; index += 1) {
        subdiagonalNormSquared +=
          workReal[index]! * workReal[index]! + workImaginary[index]! * workImaginary[index]!
      }
      const subdiagonalNorm = Math.sqrt(subdiagonalNormSquared)
      if (subdiagonalNorm < 1e-13 || step === steps - 1) break
      betaSubdiagonal.push(subdiagonalNorm)
      const nextReal = new Float64Array(totalDimension)
      const nextImaginary = new Float64Array(totalDimension)
      for (let index = 0; index < totalDimension; index += 1) {
        nextReal[index] = workReal[index]! / subdiagonalNorm
        nextImaginary[index] = workImaginary[index]! / subdiagonalNorm
      }
      basisReal.push(nextReal)
      basisImaginary.push(nextImaginary)
    }

    const size = alpha.length
    const tridiagonal: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0))
    for (let index = 0; index < size; index += 1) {
      tridiagonal[index]![index] = alpha[index]!
      if (index + 1 < size) {
        tridiagonal[index]![index + 1] = betaSubdiagonal[index]!
        tridiagonal[index + 1]![index] = betaSubdiagonal[index]!
      }
    }
    const { eigenvalues, eigenvectors } = diagonalizeSmallRealSymmetric(tridiagonal)
    const order = Array.from({ length: size }, (_, index) => index).sort(
      (left, right) => eigenvalues[left]! - eigenvalues[right]!,
    )

    const modes: ExtractedMode[] = []
    for (let rankIndex = 0; rankIndex < Math.min(8, size); rankIndex += 1) {
      const eigenIndex = order[rankIndex]!
      const vectorReal = new Float64Array(totalDimension)
      const vectorImaginary = new Float64Array(totalDimension)
      for (let basisIndex = 0; basisIndex < size; basisIndex += 1) {
        const coefficient = eigenvectors[basisIndex]![eigenIndex]!
        const basisVectorReal = basisReal[basisIndex]!
        const basisVectorImaginary = basisImaginary[basisIndex]!
        for (let index = 0; index < totalDimension; index += 1) {
          vectorReal[index] = vectorReal[index]! + coefficient * basisVectorReal[index]!
          vectorImaginary[index] =
            vectorImaginary[index]! + coefficient * basisVectorImaginary[index]!
        }
      }
      let weightY0 = 0
      let weightYL5 = 0
      let wrongChiralityWeight = 0
      let totalWeight = 0
      for (let layer = 0; layer < layerCount; layer += 1) {
        const layerOffset = layer * dimension4D
        for (let index = 0; index < dimension4D; index += 1) {
          const psiWeight =
            vectorReal[layerOffset + index]! * vectorReal[layerOffset + index]! +
            vectorImaginary[layerOffset + index]! * vectorImaginary[layerOffset + index]!
          const barIndex = singleFieldDimension + layerOffset + index
          const barWeight =
            vectorReal[barIndex]! * vectorReal[barIndex]! +
            vectorImaginary[barIndex]! * vectorImaginary[barIndex]!
          totalWeight += psiWeight + barWeight
          if (layer === 0) weightY0 += psiWeight + barWeight
          if (layer === slabDepthL5) weightYL5 += psiWeight + barWeight
          const spinor = index & 3
          if (spinor >= 2) wrongChiralityWeight += psiWeight
          if (spinor < 2) wrongChiralityWeight += barWeight
        }
      }
      modes.push({
        singularValue: Math.sqrt(Math.max(0, eigenvalues[eigenIndex]!)),
        chiralWallWeightY0: weightY0 / totalWeight,
        mirrorWallWeightYL5: weightYL5 / totalWeight,
        overlapChiralityViolation: 2 * Math.sqrt(wrongChiralityWeight / totalWeight),
      })
    }
    return modes
  }

  const chiralModes = runWallLanczos('chiral', 56)
  const mirrorModes = runWallLanczos('mirror', 56)
  const chiralMode = chiralModes[0]!
  const mirrorMode =
    mirrorModes.find((mode) => mode.overlapChiralityViolation > 1.0) ??
    mirrorModes[1] ??
    mirrorModes[0]!

  // Exact finite-L_5 Shamir overlap sign-function residual at the mobility gap lambda_min(|H_4W|):
  //   delta_GW(L_5) = 2 / (((1 + lambda_T) / (1 - lambda_T))^(L_5 + 1) + 1), lambda_T = gap / (2 + gap)
  const gap = d4Operator.hermitianWilsonMobilityGap
  const shamirTransferEigenvalue = gap / (2 + gap)
  const ratioPower = Math.pow(
    (1 + shamirTransferEigenvalue) / Math.max(1e-12, 1 - shamirTransferEigenvalue),
    slabDepthL5 + 1,
  )
  const finiteL5ShamirOverlapResidual = 2 / (ratioPower + 1)

  return {
    slabDepthL5,
    chiralLowestSingularValue: chiralMode.singularValue,
    chiralWallWeightY0: chiralMode.chiralWallWeightY0,
    mirrorWallLeakageYL5: chiralMode.mirrorWallWeightYL5,
    overlapChiralityViolation: chiralMode.overlapChiralityViolation,
    mirrorModeMassGap: mirrorMode.singularValue,
    mirrorModeWallWeightYL5: mirrorMode.mirrorWallWeightYL5,
    finiteL5ShamirOverlapResidual,
  }
}

export function runChiralOrbifoldSpin7GaugeSweep(): ChiralOrbifoldSpin7Report {
  const spin7AlgebraAudit = auditSpin7MirrorGappingAlgebra()
  const domainWallMassM5 = 0.75
  const mirrorGappingCouplingSpin7 = 2.0

  const freeConfiguration = generateThermalD4GaugeConfiguration(1e9, 0, 0x636869720001n)
  const freeOperator = buildSparseD4WilsonOperator(freeConfiguration, domainWallMassM5)
  const ungappedControlFreeL6 = solveD4OrbifoldSlabSparse(freeOperator, 6, 0.0, false)
  const gappedSpin7FreeL6 = solveD4OrbifoldSlabSparse(
    freeOperator,
    6,
    mirrorGappingCouplingSpin7,
    false,
  )
  const wholeSliceGoltermanShamirPletcherControlL6 = solveD4OrbifoldSlabSparse(
    freeOperator,
    6,
    mirrorGappingCouplingSpin7,
    true,
  )

  const betaSchedule: readonly { readonly label: string; readonly betaSu2: number; readonly seed: bigint }[] =
    [
      { label: 'free', betaSu2: 1e9, seed: 0x636869720101n },
      { label: '14.00', betaSu2: 14.0, seed: 0x636869720102n },
      { label: '8.88', betaSu2: 8.88, seed: 0x636869720103n },
      { label: '5.00', betaSu2: 5.0, seed: 0x636869720104n },
      { label: '3.60', betaSu2: 3.6, seed: 0x636869720105n },
      { label: '3.00', betaSu2: 3.0, seed: 0x636869720106n },
      { label: '2.20', betaSu2: 2.2, seed: 0x636869720107n },
      { label: '1.40', betaSu2: 1.4, seed: 0x636869720108n },
    ]

  const disorderSweep: GaugeDisorderSlabRow[] = []
  for (const point of betaSchedule) {
    const configuration =
      point.betaSu2 > 1e6
        ? freeConfiguration
        : generateThermalD4GaugeConfiguration(point.betaSu2, 24, point.seed)
    const d4Operator =
      point.betaSu2 > 1e6
        ? freeOperator
        : buildSparseD4WilsonOperator(configuration, domainWallMassM5)
    const slabL4 = solveD4OrbifoldSlabSparse(d4Operator, 4, mirrorGappingCouplingSpin7, false)
    const slabL6 =
      point.betaSu2 > 1e6
        ? gappedSpin7FreeL6
        : solveD4OrbifoldSlabSparse(d4Operator, 6, mirrorGappingCouplingSpin7, false)
    const slabL8 = solveD4OrbifoldSlabSparse(d4Operator, 8, mirrorGappingCouplingSpin7, false)
    const chiralMassShiftL6ToL8 = Math.abs(
      slabL6.chiralLowestSingularValue - slabL8.chiralLowestSingularValue,
    )
    const leakageDecayRatioL4ToL8 =
      slabL4.mirrorWallLeakageYL5 / Math.max(1e-15, slabL8.mirrorWallLeakageYL5)
    const mirrorFreeChiralPhase =
      slabL8.chiralWallWeightY0 > 0.5 &&
      slabL8.mirrorWallLeakageYL5 < 0.02 &&
      slabL8.mirrorModeMassGap > 0.15 &&
      slabL8.overlapChiralityViolation < 0.6

    disorderSweep.push({
      betaSu2Label: point.label,
      betaSu2: point.betaSu2,
      plaquetteDisorderSu2: configuration.plaquetteDisorderSu2,
      plaquetteDisorderU1: configuration.plaquetteDisorderU1,
      fourDimensionalWilsonMobilityGap: d4Operator.hermitianWilsonMobilityGap,
      slabL4,
      slabL6,
      slabL8,
      chiralMassShiftL6ToL8,
      leakageDecayRatioL4ToL8,
      mirrorFreeChiralPhase,
    })
  }

  // Locate exact last mirror-free row and first mirror-resurgent row in disorder order
  const orderedByDisorder = disorderSweep
    .slice()
    .sort((left, right) => left.plaquetteDisorderSu2 - right.plaquetteDisorderSu2)
  let lastMirrorFreeDisorder = 0
  let firstViolatingDisorder = 1
  for (const row of orderedByDisorder) {
    if (row.mirrorFreeChiralPhase) {
      lastMirrorFreeDisorder = row.plaquetteDisorderSu2
    } else {
      firstViolatingDisorder = row.plaquetteDisorderSu2
      break
    }
  }

  const throat1BenchmarkRow = disorderSweep.find((row) => row.betaSu2Label === '8.88')!
  return {
    spin7AlgebraAudit,
    domainWallMassM5,
    mirrorGappingCouplingSpin7,
    ungappedControlFreeL6,
    gappedSpin7FreeL6,
    mirrorGapLiftFactorAtFree:
      gappedSpin7FreeL6.mirrorModeMassGap /
      Math.max(1e-12, ungappedControlFreeL6.mirrorModeMassGap),
    wholeSliceGoltermanShamirPletcherControlL6: {
      mirrorModeMassGap: wholeSliceGoltermanShamirPletcherControlL6.mirrorModeMassGap,
      chiralResidualRatioVersusChiralOnly:
        wholeSliceGoltermanShamirPletcherControlL6.chiralLowestSingularValue /
        Math.max(1e-12, gappedSpin7FreeL6.chiralLowestSingularValue),
    },
    disorderSweep,
    throat1BenchmarkRow,
    mirrorResurgenceCriticalDisorderSu2Band: [lastMirrorFreeDisorder, firstViolatingDisorder],
    mirrorResurgenceFirstViolatingDisorderSu2: firstViolatingDisorder,
  }
}

// =================================================================================================
// SECTION 5. TOP-LEVEL ORCHESTRATOR
// =================================================================================================

export interface FiveDQ3CurvedHodgeAndChiralGaugeReport {
  readonly coxeterWeylB5Order: number
  readonly quotientTowerReports: readonly ClosedQuotientCombinatoricsReport[]
  readonly v4H1Mod2Dimension: number
  readonly v4H1Mod2DimensionIncludingSquares: number
  readonly v4FullKillerCocycleCount: number
  readonly selectedFullKillerMasks: readonly [number, number]
  readonly gaugeEngineVerification: GaugeEngineVerificationReport
  readonly meanFieldDiagnostics: DeterministicMeanFieldDiagnostics
  readonly su2FiniteVolumeTower: readonly FiniteVolumeScalingSummary[]
  readonly su3FiniteVolumeTower: readonly FiniteVolumeScalingSummary[]
  readonly su3Q3Confirmation384: FiniteVolumeScalingSummary
  readonly curvedHodgeCalibration: ExactCurvedAdS5HodgeCalibrationReport
  readonly chiralOrbifoldSpin7Report: ChiralOrbifoldSpin7Report
}

export function runFiveDQ3CurvedHodgeAndChiralGaugeLab(): FiveDQ3CurvedHodgeAndChiralGaugeReport {
  const coxeterContext = buildOrthoplexCoxeterContext()
  const tower = buildCongruenceQuotientTower(coxeterContext)
  const gaugeEngineVerification = runGaugeEngineVerification(tower.q2)
  const meanFieldDiagnostics = computeDeterministicMeanFieldDiagnostics(5)

  // Matched SU(2) finite-volume scaling across Q_2 (48), V_4 (96), Q_3^(192) (192), Q_3^(384) (384)
  const su2Betas = [2.2, 2.65, 2.8, 2.9, 3.0, 3.15, 3.5]
  const su2FiniteVolumeTower: FiniteVolumeScalingSummary[] = [
    runPlaquetteFiniteVolumeScan('SU(2)', tower.q2, su2Betas, 22, 16, 0x53553201n),
    runPlaquetteFiniteVolumeScan('SU(2)', tower.v4, su2Betas, 22, 16, 0x53553202n),
    runPlaquetteFiniteVolumeScan('SU(2)', tower.q3Index2Clean192, su2Betas, 22, 16, 0x53553203n),
    runPlaquetteFiniteVolumeScan('SU(2)', tower.q3Index4Clean384, su2Betas, 20, 14, 0x53553204n),
  ]

  // Matched SU(3) Cabibbo-Marinari finite-volume scaling across Q_2 (48), V_4 (96), Q_3^(192) (192)
  const su3Betas = [6.4, 7.1, 7.4, 7.8, 8.3, 8.88]
  const su3FiniteVolumeTower: FiniteVolumeScalingSummary[] = [
    runPlaquetteFiniteVolumeScan('SU(3)', tower.q2, su3Betas, 32, 12, 0x53553301n),
    runPlaquetteFiniteVolumeScan('SU(3)', tower.v4, su3Betas, 32, 12, 0x53553302n),
    runPlaquetteFiniteVolumeScan('SU(3)', tower.q3Index2Clean192, su3Betas, 34, 12, 0x53553303n),
  ]

  // Direct SU(3) Coulomb-window confirmation on Q_3^(384) (384 cells) at beta_c and exact beta_phys
  const su3Q3Confirmation384 = runPlaquetteFiniteVolumeScan(
    'SU(3)',
    tower.q3Index4Clean384,
    [7.4, 8.88],
    44,
    12,
    0x53553304n,
  )

  const q3Su3CriticalBeta = su3FiniteVolumeTower[2]!.hysteresisCentroidBeta
  const curvedHodgeCalibration = computeExactCurvedAdS5HodgeCalibration(q3Su3CriticalBeta)
  const chiralOrbifoldSpin7Report = runChiralOrbifoldSpin7GaugeSweep()

  return {
    coxeterWeylB5Order: coxeterContext.weylB5GroupOrder,
    quotientTowerReports: [
      tower.q2.report,
      tower.v4.report,
      tower.q3Index2Clean192.report,
      tower.q3Index4Clean384.report,
    ],
    v4H1Mod2Dimension: tower.v4H1Mod2Dimension,
    v4H1Mod2DimensionIncludingSquares: tower.v4H1Mod2DimensionIncludingSquares,
    v4FullKillerCocycleCount: tower.v4FullKillerCocycleCount,
    selectedFullKillerMasks: tower.selectedFullKillerMasks,
    gaugeEngineVerification,
    meanFieldDiagnostics,
    su2FiniteVolumeTower,
    su3FiniteVolumeTower,
    su3Q3Confirmation384,
    curvedHodgeCalibration,
    chiralOrbifoldSpin7Report,
  }
}
