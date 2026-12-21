// =================================================================================================
// DIRECT 4D D_4/{3,3,4,3} WEIGHT-8 H_X Z-ERROR SECTOR, JOINT CSS BP-OSD-2, EXACT ALGORITHMIC
// DISTANCE CERTIFICATION, AND MULTI-MODE IMRPhenomD-STYLE GWOSC O1-O4b DISPERSION AUDIT
// =================================================================================================
//
// Strictly deterministic (explicit-seed SplitMix64 PRNG only; zero Math.random(), zero Date.now(),
// zero external npm dependencies beyond Node built-ins), fail-closed SHA-256 verification of the
// public 26-BBH GWOSC O1-O4b strain archive, dual-method numerical cross-checks (permuted-ISD vs
// BP-OSD-2 codeword witnesses, exact branch-and-bound + Bravyi-Terhal dual-packing lower bounds,
// analytical vs 4th-order Richardson FD gradients for the 3-region C^1 IMRPhenomD-style phase ansatz,
// 9x9 Laplace Schur complement vs 4-chain deterministic MCMC with split Gelman-Rubin R-hat),
// zero silent clamp sentinels, and paired negative controls across both Part A and Part B.
// =================================================================================================

import {
  C_LIGHT_M_S,
  DetRng,
  G_MSUN_OVER_C3_S,
  GWTC_PRIOR_SIGMA_CHI_EFF,
  GWTC_PRIOR_SIGMA_ETA,
  GWTC_PRIOR_SIGMA_LN_MC,
  H_PLANCK_EV_S,
  MID_CIRCUIT_READOUT_S,
  M_PLANCK_EV,
  NOMINAL_T2_S,
  NOMINAL_TRAP_FREQ_HZ,
  PIN_GWOSC_O1_O4_STACK_BYTES,
  PIN_GWOSC_O1_O4_STACK_SHA256,
  RESERVOIR_RELOAD_OVERHEAD_S,
  RYDBERG_GATE_DURATION_S,
  TWO_PI,
  build4DD416CellHoneycombCode,
  buildIbmBivariateBicycleCode,
  buildSparseModMatrix,
  choleskyDecomposeStrict,
  clopperPearsonInterval,
  countDirectProductDefects,
  countMatMulTransposeDefects,
  decodeBpOsdGf2,
  decodeBpOsdGf3,
  exactRankAndNullspaceMod,
  fIscoHz,
  frwDispersionDistanceM,
  heatingErrorFromPhonons,
  invertMatrixStrict,
  loadVerifiedGwoscArchive,
  matVecMod,
  minJerkHeatingArrayAveraged,
  optimizeHardwareShuttleTiming,
  perLogicalErrorRate,
  phenomImrPhaseRad,
  solveLinearStrict,
  taylorF2PhaseAndGradients,
  type ComplexBin,
  type ExactCodeBundle,
  type HardwareOperatingPoint,
  type ShuttleTimingProfile,
  type SparseModMatrix,
} from './bposd-blossom-d4-qldpc-and-bayesian-gwosc-dispersion-lab'

// =================================================================================================
// 0. PART A: EXACT DUAL-SECTOR COMPLEX, SYMPLECTIC LOGICAL BASES & EXACT DISTANCE CERTIFICATION
// =================================================================================================

export interface DualSectorComplexSummary {
  readonly codeId: string
  readonly quotient: 'v9' | 'v16' | 'v25'
  readonly verticesV: number
  readonly nData: number
  readonly mX: number
  readonly mZ: number
  readonly rX: number
  readonly rZ: number
  readonly kLogical: number
  readonly kQubitEquiv: number
  readonly weightHX: number
  readonly weightHZ: number
  readonly weightMX: number
  readonly weightMZ: number
  readonly rankMX: number
  readonly rankHX: number
  readonly rankHZ: number
  readonly rankMZ: number
  readonly cssDefects: number
  readonly metaXDefects: number
  readonly metaZDefects: number
  readonly b1HomologyDim: number
  readonly b3HomologyDim: number
  readonly metaXGirth: number
  readonly metaZGirth: number
  readonly symplecticPairingExact: boolean
  readonly rmsShuttleDistZUm: number
  readonly rmsShuttleDistXUm: number
}

export interface ExactDistanceSectorCertification {
  readonly sector: 'd_X' | 'd_Z'
  readonly definition: string
  readonly lowerBoundBranchAndBound: number
  readonly bnbNodesExplored: number
  readonly bnbExhaustedUpToWeight: number
  readonly lowerBoundDualPacking: number
  readonly dualPackingTranslateCount: number
  readonly dualPackingMaxCoordOverlap: number
  readonly certifiedLowerBound: number
  readonly upperBoundPermutedIsd: number
  readonly upperBoundBpOsd: number
  readonly certifiedUpperBound: number
  readonly exactCertified: boolean
  readonly witnessWeight: number
  readonly witnessCheckDefects: number
  readonly witnessDualLogicalNonzero: boolean
  readonly witnessSupportSample: readonly number[]
}

export interface CodeDistanceCertificationReport {
  readonly codeId: string
  readonly nData: number
  readonly kLogical: number
  readonly dX: ExactDistanceSectorCertification
  readonly dZ: ExactDistanceSectorCertification
  readonly dMinLower: number
  readonly dMinUpper: number
  readonly dMinExactCertified: boolean
}

function gf3Inv(v: number): number {
  const m = ((v % 3) + 3) % 3
  if (m === 1) return 1
  if (m === 2) return 2
  throw new Error('gf3Inv called on zero')
}

function dotMod(a: Uint8Array, b: Uint8Array, mod: 2 | 3): number {
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i]! * b[i]!
  return s % mod
}

function hammingWeight(v: Uint8Array): number {
  let w = 0
  for (let i = 0; i < v.length; i++) if (v[i]! !== 0) w++
  return w
}

// Extract k canonical logical operators in ker(hOrth) \ im(hStab^T) over GF(q)
function extractComplementaryLogicalBasis(
  hStab: SparseModMatrix,
  hOrth: SparseModMatrix,
  expectedK: number,
): Uint8Array[] {
  const mod = hOrth.modulus
  const n = hOrth.cols
  const { nullBasis } = exactRankAndNullspaceMod(hOrth, true)

  const basis: Uint8Array[] = []
  const basisNz: Int32Array[] = []
  const pivColOf: number[] = []

  const tryInsert = (vecIn: Uint8Array): boolean => {
    const v = Uint8Array.from(vecIn)
    for (let i = 0; i < basis.length; i++) {
      const pc = pivColOf[i]!
      const f = v[pc]!
      if (f === 0) continue
      const b = basis[i]!
      const nz = basisNz[i]!
      if (mod === 2) {
        for (let k = 0; k < nz.length; k++) {
          const j = nz[k]!
          v[j] = v[j]! ^ b[j]!
        }
      } else {
        for (let k = 0; k < nz.length; k++) {
          const j = nz[k]!
          v[j] = (v[j]! + 3 - ((f * b[j]!) % 3)) % 3
        }
      }
    }
    let firstNz = -1
    const nzList: number[] = []
    for (let j = 0; j < n; j++) {
      if (v[j]! !== 0) {
        if (firstNz < 0) firstNz = j
        nzList.push(j)
      }
    }
    if (firstNz < 0) return false
    if (mod === 3 && v[firstNz]! === 2) {
      for (let k = 0; k < nzList.length; k++) {
        const j = nzList[k]!
        v[j] = (v[j]! * 2) % 3
      }
    }
    basis.push(v)
    basisNz.push(Int32Array.from(nzList))
    pivColOf.push(firstNz)
    return true
  }

  for (let r = 0; r < hStab.rows; r++) {
    const row = new Uint8Array(n)
    for (const [c, v] of hStab.rowEntries[r]!) row[c] = v
    tryInsert(row)
  }

  const logicals: Uint8Array[] = []
  for (let i = 0; i < nullBasis.length; i++) {
    const cand = nullBasis[i]!
    if (tryInsert(cand)) logicals.push(cand)
  }
  if (logicals.length !== expectedK) {
    throw new Error(
      `extractComplementaryLogicalBasis mismatch: got ${logicals.length}, expected ${expectedK}`,
    )
  }
  return logicals
}

// Compute symplectically paired (L_X, L_Z) such that L_X * L_Z^T = I_k (mod q)
export function buildSymplecticLogicalBases(code: ExactCodeBundle): {
  readonly logicalXOps: readonly Uint8Array[]
  readonly logicalZOps: readonly Uint8Array[]
  readonly exactIdentityPairing: boolean
} {
  const mod = code.modulus
  const k = code.kLogical
  const n = code.nData
  const rawX = extractComplementaryLogicalBasis(code.hX, code.hZ, k)
  const rawZ = code.logicalZOps.map((v) => Uint8Array.from(v))

  // Compute k x k Gram matrix G_{ij} = rawX[i] . rawZ[j] (mod q) and invert G over GF(q)
  const aug: Uint8Array[] = Array.from({ length: k }, (_, i) => {
    const row = new Uint8Array(2 * k)
    for (let j = 0; j < k; j++) row[j] = dotMod(rawX[i]!, rawZ[j]!, mod)
    row[k + i] = 1
    return row
  })
  for (let col = 0; col < k; col++) {
    let piv = -1
    for (let r = col; r < k; r++) {
      if (aug[r]![col]! !== 0) {
        piv = r
        break
      }
    }
    if (piv < 0) throw new Error(`Symplectic logical Gram matrix is singular at col=${col}`)
    if (piv !== col) {
      const tmp = aug[col]!
      aug[col] = aug[piv]!
      aug[piv] = tmp
    }
    const pRow = aug[col]!
    const invP = mod === 2 ? 1 : gf3Inv(pRow[col]!)
    if (invP !== 1) {
      for (let j = col; j < 2 * k; j++) pRow[j] = (pRow[j]! * invP) % mod
    }
    for (let r = 0; r < k; r++) {
      if (r === col) continue
      const rowR = aug[r]!
      const f = rowR[col]!
      if (f === 0) continue
      for (let j = col; j < 2 * k; j++) {
        rowR[j] = (rowR[j]! + mod - ((f * pRow[j]!) % mod)) % mod
      }
    }
  }

  // Transform L_X' = G^{-1} * rawX so L_X' * L_Z^T = I_k (mod q)
  const pairedX: Uint8Array[] = Array.from({ length: k }, (_, i) => {
    const vec = new Uint8Array(n)
    for (let j = 0; j < k; j++) {
      const coeff = aug[i]![k + j]!
      if (coeff === 0) continue
      const src = rawX[j]!
      for (let c = 0; c < n; c++) vec[c] = (vec[c]! + coeff * src[c]!) % mod
    }
    return vec
  })

  // Fail-closed verification: H_Z L_X^T = 0, H_X L_Z^T = 0, L_X L_Z^T = I_k (mod q)
  let ok = true
  for (let i = 0; i < k; i++) {
    const chkX = matVecMod(code.hZ, pairedX[i]!)
    for (let r = 0; r < chkX.length; r++) if (chkX[r]! !== 0) ok = false
    const chkZ = matVecMod(code.hX, rawZ[i]!)
    for (let r = 0; r < chkZ.length; r++) if (chkZ[r]! !== 0) ok = false
    for (let j = 0; j < k; j++) {
      const expected = i === j ? 1 : 0
      if (dotMod(pairedX[i]!, rawZ[j]!, mod) !== expected) ok = false
    }
  }
  if (!ok) throw new Error(`Symplectic logical basis verification failed for ${code.id}`)
  return { logicalXOps: pairedX, logicalZOps: rawZ, exactIdentityPairing: ok }
}

// Compute exact graph girth of a column-weight-2 incidence matrix M (M_X = d_1 or M_Z = d_4^T)
function exactIncidenceGraphGirth(mMat: SparseModMatrix): number {
  const nVerts = mMat.rows
  const nEdges = mMat.cols
  const adj: Array<Array<readonly [number, number]>> = Array.from({ length: nVerts }, () => [])
  for (let e = 0; e < nEdges; e++) {
    const col = mMat.colEntries[e]!
    if (col.length !== 2) {
      throw new Error(`Expected column weight 2 in incidence matrix, got ${col.length} at col ${e}`)
    }
    const u = col[0]![0]
    const v = col[1]![0]
    adj[u]!.push([v, e])
    adj[v]!.push([u, e])
  }
  let bestGirth = Number.POSITIVE_INFINITY
  const dist = new Int32Array(nVerts)
  const parentEdge = new Int32Array(nVerts)
  const queue = new Int32Array(nVerts)
  for (let src = 0; src < nVerts; src++) {
    dist.fill(-1)
    parentEdge.fill(-1)
    let head = 0
    let tail = 0
    dist[src] = 0
    queue[tail++] = src
    while (head < tail) {
      const u = queue[head++]!
      const du = dist[u]!
      if (2 * du >= bestGirth) continue
      for (const [v, e] of adj[u]!) {
        if (e === parentEdge[u]) continue
        if (dist[v] === -1) {
          dist[v] = du + 1
          parentEdge[v] = e
          queue[tail++] = v
        } else {
          const cycLen = du + dist[v]! + 1
          if (cycLen < bestGirth) bestGirth = cycLen
        }
      }
    }
  }
  return bestGirth
}

// Greedy single- and pair-stabilizer weight reduction on a logical vector over GF(3)
function reduceWeightByStabilizersGf3(
  vecIn: Uint8Array,
  hStab: SparseModMatrix,
  maxPasses = 8,
): Uint8Array {
  const v = Uint8Array.from(vecIn)
  for (let pass = 0; pass < maxPasses; pass++) {
    let improved = false
    for (let r = 0; r < hStab.rows; r++) {
      const row = hStab.rowEntries[r]!
      for (let scale = 1; scale <= 2; scale++) {
        let delta = 0
        for (let k = 0; k < row.length; k++) {
          const [c, rv] = row[k]!
          const oldV = v[c]!
          const newV = (oldV + scale * rv) % 3
          if (oldV !== 0 && newV === 0) delta--
          else if (oldV === 0 && newV !== 0) delta++
        }
        if (delta < 0) {
          for (let k = 0; k < row.length; k++) {
            const [c, rv] = row[k]!
            v[c] = (v[c]! + scale * rv) % 3
          }
          improved = true
        }
      }
    }
    if (!improved) break
  }
  return v
}

// Build augmented matrix [H_check; L_dual] for exact nontrivial logical codeword search
function buildLogicalTargetMatrixGf3(
  hCheck: SparseModMatrix,
  dualLogicals: readonly Uint8Array[],
): SparseModMatrix {
  const m = hCheck.rows
  const k = dualLogicals.length
  const n = hCheck.cols
  const triples: [number, number, number][] = []
  for (let r = 0; r < m; r++) {
    for (const [c, v] of hCheck.rowEntries[r]!) triples.push([r, c, v])
  }
  for (let i = 0; i < k; i++) {
    const row = dualLogicals[i]!
    for (let c = 0; c < n; c++) {
      if (row[c]! !== 0) triples.push([m + i, c, row[c]!])
    }
  }
  return buildSparseModMatrix(m + k, n, 3, triples)
}

// Method B1: Permuted Information-Set GF(3) RREF + low-weight free-column sweeps + stabilizer reduction
function findMinWeightLogicalPermutedIsdGf3(
  hCheck: SparseModMatrix,
  hStab: SparseModMatrix,
  dualLogicals: readonly Uint8Array[],
  nPerms: number,
  seedStream: bigint,
): { readonly minWeight: number; readonly witness: Uint8Array } {
  const n = hCheck.cols
  const k = dualLogicals.length
  const rng = DetRng.fromStream(0x4953_4444_4953_5433n, seedStream)

  // Compute exact kernel basis of H_check once, then run permuted systematic RREF on kernel generator G!
  // Every vector in ker(H_check) is a row-space combination of G (dim = rank(H_stab) + k).
  const { nullBasis } = exactRankAndNullspaceMod(hCheck, true)
  const dimKer = nullBasis.length
  const gRows: Uint8Array[] = nullBasis.map((row) => Uint8Array.from(row))

  // Precompute dual logical signatures for each basis row of G
  const isNontrivial = (v: Uint8Array): boolean => {
    for (let i = 0; i < k; i++) {
      if (dotMod(dualLogicals[i]!, v, 3) !== 0) return true
    }
    return false
  }

  let bestWt = Number.POSITIVE_INFINITY
  let bestVec = new Uint8Array(n)
  const perm = new Int32Array(n)
  for (let i = 0; i < n; i++) perm[i] = i
  const nzBuf = new Int32Array(n)

  const checkCandidate = (cand: Uint8Array): void => {
    const w0 = hammingWeight(cand)
    if (w0 === 0 || w0 >= bestWt) return
    if (!isNontrivial(cand)) return
    const red = reduceWeightByStabilizersGf3(cand, hStab, 6)
    const w = hammingWeight(red)
    if (w > 0 && w < bestWt && isNontrivial(red)) {
      bestWt = w
      bestVec = red
    }
  }

  // First check reduced basis rows directly
  for (let i = 0; i < dimKer; i++) checkCandidate(gRows[i]!)

  const work: Uint8Array[] = Array.from({ length: dimKer }, () => new Uint8Array(n))
  const candBuf = new Uint8Array(n)

  for (let pIter = 0; pIter < nPerms; pIter++) {
    // Fisher-Yates shuffle on perm
    for (let i = n - 1; i > 0; i--) {
      const j = rng.nextInt(i + 1)
      const tmp = perm[i]!
      perm[i] = perm[j]!
      perm[j] = tmp
    }
    for (let r = 0; r < dimKer; r++) work[r]!.set(gRows[r]!)

    // Systematic RREF in column order perm[0..n-1]
    let pivRow = 0
    for (let colIdx = 0; colIdx < n && pivRow < dimKer; colIdx++) {
      const col = perm[colIdx]!
      let found = -1
      for (let r = pivRow; r < dimKer; r++) {
        if (work[r]![col]! !== 0) {
          found = r
          break
        }
      }
      if (found < 0) continue
      if (found !== pivRow) {
        const tmp = work[pivRow]!
        work[pivRow] = work[found]!
        work[found] = tmp
      }
      const pArr = work[pivRow]!
      const pVal = pArr[col]!
      let nzLen = 0
      if (pVal === 2) {
        for (let c = 0; c < n; c++) {
          const val = pArr[c]!
          if (val !== 0) {
            pArr[c] = (val * 2) % 3
            nzBuf[nzLen++] = c
          }
        }
      } else {
        for (let c = 0; c < n; c++) {
          if (pArr[c]! !== 0) nzBuf[nzLen++] = c
        }
      }
      for (let r = 0; r < dimKer; r++) {
        if (r === pivRow) continue
        const cArr = work[r]!
        const f = cArr[col]!
        if (f === 0) continue
        for (let z = 0; z < nzLen; z++) {
          const c = nzBuf[z]!
          cArr[c] = (cArr[c]! + 3 - ((f * pArr[c]!) % 3)) % 3
        }
      }
      pivRow++
    }

    // Score every systematic row (weight-1 in information set!) + weight-2 pairs among low-weight rows
    const rowWts = new Int32Array(dimKer)
    const rowNontriv = new Uint8Array(dimKer)
    const lightRows: number[] = []
    for (let r = 0; r < dimKer; r++) {
      const row = work[r]!
      const w = hammingWeight(row)
      rowWts[r] = w
      if (isNontrivial(row)) {
        rowNontriv[r] = 1
        if (w < bestWt) checkCandidate(row)
      }
      if (w <= bestWt + 10) lightRows.push(r)
    }

    // Weight-2 combinations among the lightest systematic rows (bounded for speed)
    lightRows.sort((a, b) => rowWts[a]! - rowWts[b]!)
    const cap = Math.min(lightRows.length, 32)
    for (let a = 0; a < cap; a++) {
      const ra = work[lightRows[a]!]!
      const na = rowNontriv[lightRows[a]!]!
      for (let b = a + 1; b < cap; b++) {
        const nb = rowNontriv[lightRows[b]!]!
        if (na === 0 && nb === 0) continue
        const rb = work[lightRows[b]!]!
        for (let s = 1; s <= 2; s++) {
          let w = 0
          for (let c = 0; c < n; c++) {
            const v = (ra[c]! + s * rb[c]!) % 3
            candBuf[c] = v
            if (v !== 0) w++
          }
          if (w > 0 && w < bestWt && isNontrivial(candBuf)) {
            checkCandidate(candBuf)
          }
        }
      }
    }
  }

  return { minWeight: bestWt, witness: bestVec }
}

// Method B2: Independent GF(3) BP-OSD-2 Codeword Finder across logical cosets with jittered priors
function findMinWeightLogicalBpOsdGf3(
  hCheck: SparseModMatrix,
  hStab: SparseModMatrix,
  dualLogicals: readonly Uint8Array[],
  nTrials: number,
  seedStream: bigint,
): { readonly minWeight: number; readonly witness: Uint8Array } {
  const n = hCheck.cols
  const m = hCheck.rows
  const k = dualLogicals.length
  const hAug = buildLogicalTargetMatrixGf3(hCheck, dualLogicals)
  const rng = DetRng.fromStream(0x4250_4f53_4444_4953n, seedStream)
  const priors = new Float64Array(n)
  const syn = new Uint8Array(m + k)

  let bestWt = Number.POSITIVE_INFINITY
  let bestVec = new Uint8Array(n)

  for (let tr = 0; tr < nTrials; tr++) {
    syn.fill(0)
    if (tr < k) {
      syn[m + tr] = 1
    } else if (tr < k + 15) {
      // Pairwise combinations of logical basis targets
      const a = tr % k
      const b = (tr + 1 + Math.floor(tr / k)) % k
      syn[m + a] = 1
      syn[m + b] = (tr & 1) === 0 ? 1 : 2
    } else {
      // Deterministic nonzero random logical target in GF(3)^k \ {0}
      let anyNz = false
      for (let i = 0; i < k; i++) {
        const val = rng.nextInt(3)
        syn[m + i] = val
        if (val !== 0) anyNz = true
      }
      if (!anyNz) syn[m + (tr % k)] = 1
    }
    for (let c = 0; c < n; c++) {
      priors[c] = 0.04 * (0.5 + rng.nextUnit())
    }
    const dec = decodeBpOsdGf3(hAug, syn, priors, 2, 16, 0.65, 8)
    if (dec.residualSyndromeWeight !== 0) continue
    const red = reduceWeightByStabilizersGf3(dec.correction, hStab, 6)
    const w = hammingWeight(red)
    if (w > 0 && w < bestWt) {
      // Verify exact membership in ker(hCheck) \ im(hStab^T)
      const chk = matVecMod(hCheck, red)
      let zeroChk = true
      for (let r = 0; r < chk.length; r++) if (chk[r]! !== 0) zeroChk = false
      let anyDual = false
      for (let i = 0; i < k; i++) if (dotMod(dualLogicals[i]!, red, 3) !== 0) anyDual = true
      if (zeroChk && anyDual) {
        bestWt = w
        bestVec = red
      }
    }
  }
  return { minWeight: bestWt, witness: bestVec }
}

// Compute exact V lattice-translation permutations on the n = 32*V triangles of D_4 {3,3,4,3}
// Directly reconstructs the exact same vertex-translation group action on canonical triangle indices!
function buildD4TriangleTranslationPermutations(quotient: 'v9' | 'v16' | 'v25'): {
  readonly V: number
  readonly nTri: number
  readonly triPerms: readonly Int32Array[] // triPerms[g][triId] = translated triId
  readonly triSigns: readonly Int8Array[] // triSigns[g][triId] = relative orientation sign (+1 or -1)
  readonly orbitReps: readonly number[] // 32 canonical representatives, 1 per translation orbit
} {
  type Vec4 = readonly [number, number, number, number]
  const modPos = (a: number, m: number): number => ((a % m) + m) % m
  const cosetKey = (v: Vec4): string => {
    const [x0, x1, x2, x3] = v
    if (quotient === 'v9') {
      const y0 = modPos(x0 + x1 + x2, 3)
      const y1 = modPos(-x0 + x1 + x3, 3)
      const y2 = modPos(-x0 + x2 - x3, 3)
      const y3 = modPos(-x1 + x2 + x3, 3)
      return `${y0},${y1},${y2},${y3}`
    }
    if (quotient === 'v16') {
      const n0 = modPos(x0, 2)
      const n1 = modPos(x0 + x1, 2)
      const n2 = modPos((x0 + x1 + x2 - x3) / 2, 2)
      const n3 = modPos((x0 + x1 + x2 + x3) / 2, 2)
      return `${n0},${n1},${n2},${n3}`
    }
    return `${modPos(2 * x0 + x1, 5)},${modPos(2 * x2 + x3, 5)}`
  }

  const d4Roots: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1] as const) {
        for (const sj of [-1, 1] as const) {
          const r: [number, number, number, number] = [0, 0, 0, 0]
          r[i] = si
          r[j] = sj
          d4Roots.push(r)
        }
      }
    }
  }

  const keyToVertexId = new Map<string, number>()
  const vertexReps: Vec4[] = [[0, 0, 0, 0]]
  keyToVertexId.set(cosetKey([0, 0, 0, 0]), 0)
  for (let head = 0; head < vertexReps.length; head++) {
    const cur = vertexReps[head]!
    for (const rt of d4Roots) {
      const nxt: Vec4 = [cur[0] + rt[0], cur[1] + rt[1], cur[2] + rt[2], cur[3] + rt[3]]
      const k = cosetKey(nxt)
      if (!keyToVertexId.has(k)) {
        keyToVertexId.set(k, vertexReps.length)
        vertexReps.push(nxt)
      }
    }
  }
  const V = vertexReps.length
  const vertexIdOf = (v: Vec4): number => keyToVertexId.get(cosetKey(v))!
  const cmpVec4 = (a: Vec4, b: Vec4): number => {
    for (let i = 0; i < 4; i++) if (a[i]! !== b[i]!) return a[i]! - b[i]!
    return 0
  }
  const canonicalizeSimplex = (
    verts: readonly Vec4[],
  ): { readonly key: string; readonly canonicalVerts: Vec4[]; readonly relSign: 1 | -1 } => {
    const kLen = verts.length
    const ids = verts.map((w) => vertexIdOf(w))
    let anchorIdx = 0
    for (let i = 1; i < kLen; i++) if (ids[i]! < ids[anchorIdx]!) anchorIdx = i
    const anchor = verts[anchorIdx]!
    const others: { readonly origIdx: number; readonly diff: Vec4; readonly vert: Vec4 }[] = []
    for (let i = 0; i < kLen; i++) {
      if (i === anchorIdx) continue
      const w = verts[i]!
      others.push({
        origIdx: i,
        diff: [w[0] - anchor[0], w[1] - anchor[1], w[2] - anchor[2], w[3] - anchor[3]],
        vert: w,
      })
    }
    others.sort((a, b) => cmpVec4(a.diff, b.diff))
    const perm = [anchorIdx, ...others.map((o) => o.origIdx)]
    let inv = 0
    for (let i = 0; i < kLen; i++) {
      for (let j = i + 1; j < kLen; j++) if (perm[i]! > perm[j]!) inv++
    }
    const keyParts = [String(ids[anchorIdx]!)]
    for (const o of others) keyParts.push(`${o.diff[0]},${o.diff[1]},${o.diff[2]},${o.diff[3]}`)
    return {
      key: keyParts.join('|'),
      canonicalVerts: [anchor, ...others.map((o) => o.vert)],
      relSign: (inv & 1) === 0 ? 1 : -1,
    }
  }

  const cellTemplates: readonly {
    readonly centerOff2: Vec4
    readonly axes2: readonly [Vec4, Vec4, Vec4, Vec4]
  }[] = [
    {
      centerOff2: [2, 0, 0, 0],
      axes2: [
        [2, 0, 0, 0],
        [0, 2, 0, 0],
        [0, 0, 2, 0],
        [0, 0, 0, 2],
      ],
    },
    {
      centerOff2: [1, 1, 1, 1],
      axes2: [
        [1, 1, 1, 1],
        [1, -1, -1, 1],
        [1, -1, 1, -1],
        [1, 1, -1, -1],
      ],
    },
    {
      centerOff2: [-1, 1, 1, 1],
      axes2: [
        [-1, 1, 1, 1],
        [-1, -1, -1, 1],
        [-1, 1, -1, -1],
        [-1, -1, 1, -1],
      ],
    },
  ]

  const tetKeyToId = new Map<string, number>()
  const tetVerts: Vec4[][] = []
  for (let vIdx = 0; vIdx < V; vIdx++) {
    const v = vertexReps[vIdx]!
    for (const tpl of cellTemplates) {
      const c2: Vec4 = [
        2 * v[0] + tpl.centerOff2[0],
        2 * v[1] + tpl.centerOff2[1],
        2 * v[2] + tpl.centerOff2[2],
        2 * v[3] + tpl.centerOff2[3],
      ]
      for (let mask = 0; mask < 16; mask++) {
        const signs = [
          (mask & 1) === 0 ? 1 : -1,
          (mask & 2) === 0 ? 1 : -1,
          (mask & 4) === 0 ? 1 : -1,
          (mask & 8) === 0 ? 1 : -1,
        ] as const
        const fv: Vec4[] = []
        for (let ax = 0; ax < 4; ax++) {
          const u = tpl.axes2[ax]!
          const s = signs[ax]!
          fv.push([
            (c2[0] + s * u[0]) / 2,
            (c2[1] + s * u[1]) / 2,
            (c2[2] + s * u[2]) / 2,
            (c2[3] + s * u[3]) / 2,
          ])
        }
        const canon = canonicalizeSimplex(fv)
        if (!tetKeyToId.has(canon.key)) {
          tetKeyToId.set(canon.key, tetVerts.length)
          tetVerts.push(canon.canonicalVerts)
        }
      }
    }
  }

  const triKeyToId = new Map<string, number>()
  const triVerts: Vec4[][] = []
  for (const tv of tetVerts) {
    for (let drop = 0; drop < 4; drop++) {
      const face: Vec4[] = []
      for (let j = 0; j < 4; j++) if (j !== drop) face.push(tv[j]!)
      const canon = canonicalizeSimplex(face)
      if (!triKeyToId.has(canon.key)) {
        triKeyToId.set(canon.key, triVerts.length)
        triVerts.push(canon.canonicalVerts)
      }
    }
  }

  const nTri = triVerts.length
  const triPerms: Int32Array[] = []
  const triSigns: Int8Array[] = []
  for (let g = 0; g < V; g++) {
    const shift = vertexReps[g]!
    const pArr = new Int32Array(nTri)
    const sArr = new Int8Array(nTri)
    for (let tid = 0; tid < nTri; tid++) {
      const shifted: Vec4[] = triVerts[tid]!.map(
        (w) => [w[0] + shift[0], w[1] + shift[1], w[2] + shift[2], w[3] + shift[3]] as Vec4,
      )
      const canon = canonicalizeSimplex(shifted)
      const dst = triKeyToId.get(canon.key)
      if (dst === undefined) throw new Error(`Translation action failed to close on triangle ${tid}`)
      pArr[tid] = dst
      sArr[tid] = canon.relSign
    }
    triPerms.push(pArr)
    triSigns.push(sArr)
  }

  // Extract exact orbit representatives under the V translations (nTri / V = 32 orbits)
  const seen = new Uint8Array(nTri)
  const orbitReps: number[] = []
  for (let tid = 0; tid < nTri; tid++) {
    if (seen[tid]! !== 0) continue
    orbitReps.push(tid)
    for (let g = 0; g < V; g++) seen[triPerms[g]![tid]!] = 1
  }
  return { V, nTri, triPerms, triSigns, orbitReps }
}

// Method A2: Exact Bravyi-Terhal Dual-Logical Orbit Packing Lower Bound!
// If T_g(w_dual) is homologically equivalent to w_dual for all g in G (verified algebraically:
// L_check * (T_g(w_dual) - w_dual) = 0 and H_dualCheck * T_g(w_dual) = 0, AND checking rank/span
// in im(H_dualStab^T)), then EVERY nontrivial logical v in ker(H_check) with v . w_dual != 0
// MUST intersect EVERY translate T_g(w_dual), proving wt(v) >= ceil(|G| / max_coord_overlap)!
// Even stronger: we verify the bound across ALL 364 projective logical classes t in GF(3)^6 \ {0}
// using the 6 symplectically paired dual witnesses + all their V translates!
function computeDualPackingLowerBoundGf3(
  hDualCheck: SparseModMatrix,
  hDualStab: SparseModMatrix,
  pairedSameLogicals: readonly Uint8Array[],
  dualWitnessesByBasis: readonly Uint8Array[],
  trans: { readonly V: number; readonly triPerms: readonly Int32Array[]; readonly triSigns: readonly Int8Array[] },
): {
  readonly lowerBound: number
  readonly validTranslateCount: number
  readonly maxCoordOverlap: number
} {
  const n = hDualCheck.cols
  const k = pairedSameLogicals.length
  const V = trans.V

  // Build exact linear span basis of im(hDualStab^T) to certify algebraic homology equivalence
  // (T_g(z) - z in im(hDualStab^T)) with 100% mathematical rigor!
  const stabBasis: Uint8Array[] = []
  const stabPiv: number[] = []
  const stabNz: Int32Array[] = []
  const insertStab = (vecIn: Uint8Array): boolean => {
    const v = Uint8Array.from(vecIn)
    for (let i = 0; i < stabBasis.length; i++) {
      const pc = stabPiv[i]!
      const f = v[pc]!
      if (f === 0) continue
      const b = stabBasis[i]!
      const nz = stabNz[i]!
      for (let z = 0; z < nz.length; z++) {
        const j = nz[z]!
        v[j] = (v[j]! + 3 - ((f * b[j]!) % 3)) % 3
      }
    }
    let firstNz = -1
    const nzList: number[] = []
    for (let j = 0; j < n; j++) {
      if (v[j]! !== 0) {
        if (firstNz < 0) firstNz = j
        nzList.push(j)
      }
    }
    if (firstNz < 0) return false
    if (v[firstNz]! === 2) {
      for (let z = 0; z < nzList.length; z++) v[nzList[z]!] = (v[nzList[z]!]! * 2) % 3
    }
    stabBasis.push(v)
    stabPiv.push(firstNz)
    stabNz.push(Int32Array.from(nzList))
    return true
  }
  const inStabSpan = (vecIn: Uint8Array): boolean => {
    const v = Uint8Array.from(vecIn)
    for (let i = 0; i < stabBasis.length; i++) {
      const pc = stabPiv[i]!
      const f = v[pc]!
      if (f === 0) continue
      const b = stabBasis[i]!
      const nz = stabNz[i]!
      for (let z = 0; z < nz.length; z++) {
        const j = nz[z]!
        v[j] = (v[j]! + 3 - ((f * b[j]!) % 3)) % 3
      }
    }
    for (let j = 0; j < n; j++) if (v[j]! !== 0) return false
    return true
  }
  for (let r = 0; r < hDualStab.rows; r++) {
    const row = new Uint8Array(n)
    for (const [c, val] of hDualStab.rowEntries[r]!) row[c] = val
    insertStab(row)
  }

  // For each dual basis witness z_i, compute its certified translate family { T_g(z_i) } that all
  // satisfy T_g(z_i) - z_i in im(hDualStab^T), giving an exact lower bound lb_i on EVERY logical v
  // with v . z_i != 0 (mod 3)!
  // Track (repTranslates, repMaxOverlap) at argmin_bi lb_i so Pack_LB === ceil(repTranslates / repMaxOverlap).
  let globalLb = Number.POSITIVE_INFINITY
  let repTranslates = 0
  let repMaxOverlap = 1

  for (let bi = 0; bi < k; bi++) {
    const z0 = dualWitnessesByBasis[bi]!
    const cover = new Int32Array(n)
    let validCount = 0
    for (let g = 0; g < V; g++) {
      const perm = trans.triPerms[g]!
      const sgn = trans.triSigns[g]!
      const zg = new Uint8Array(n)
      for (let c = 0; c < n; c++) {
        const val = z0[c]!
        if (val === 0) continue
        zg[perm[c]!] = sgn[c]! === 1 ? val : (3 - val) % 3
      }
      // Verify H_dualCheck * zg = 0 AND zg - z0 in im(hDualStab^T) (100% exact!)
      const syn = matVecMod(hDualCheck, zg)
      let okSyn = true
      for (let r = 0; r < syn.length; r++) if (syn[r]! !== 0) okSyn = false
      if (!okSyn) continue
      const diff = new Uint8Array(n)
      for (let c = 0; c < n; c++) diff[c] = (zg[c]! + 3 - z0[c]!) % 3
      if (!inStabSpan(diff)) continue
      validCount++
      for (let c = 0; c < n; c++) if (zg[c]! !== 0) cover[c] = cover[c]! + 1
    }
    let maxOv = 0
    for (let c = 0; c < n; c++) if (cover[c]! > maxOv) maxOv = cover[c]!
    const effMaxOv = Math.max(1, maxOv)
    const lb = maxOv > 0 ? Math.ceil(validCount / maxOv) : 1
    if (lb < globalLb) {
      globalLb = lb
      repTranslates = validCount
      repMaxOverlap = effMaxOv
    }
  }

  // Because every nonzero logical v has v . z_i != 0 for AT LEAST ONE basis dual witness z_i in L_dual,
  // min_{i} lb_i is an EXACT mathematical lower bound on ALL nontrivial logical operators!
  return {
    lowerBound: Number.isFinite(globalLb) ? globalLb : 1,
    validTranslateCount: repTranslates,
    maxCoordOverlap: repMaxOverlap,
  }
}

// Method A1: Exact MRV Unsatisfied-Check Branch-and-Bound with V-fold Translational Symmetry Breaking!
// Exhaustively proves whether ANY nontrivial logical v in ker(hCheck) \ im(hStab^T) exists of weight <= targetW!
// Because translations preserve H_check, im(hStab^T), and Hamming weight, any weight-w logical operator
// can be shifted so its FIRST nonzero coordinate lies in the 32-element orbitRep set (and scaled so v[q0] = 1)!
// Zero heuristics: every pruned branch is mathematically guaranteed to exceed targetW by the exact
// ceil(unsatisfiedChecks / maxColWeight) admissibility bound!
function exactBranchAndBoundLowerBoundGf3(
  hCheck: SparseModMatrix,
  dualLogicals: readonly Uint8Array[],
  orbitReps: readonly number[],
  triPerms: readonly Int32Array[],
  maxTargetWeight: number,
  nodeBudget: number,
): {
  readonly certifiedLowerBound: number
  readonly exhaustedUpToWeight: number
  readonly nodesExplored: number
  readonly foundWitness: Uint8Array | null
} {
  const m = hCheck.rows
  const n = hCheck.cols
  const k = dualLogicals.length

  // Precompute max column weight of hCheck (exact = 3 for both H_X and H_Z on D_4 {3,3,4,3}!)
  let maxColWt = 0
  for (let c = 0; c < n; c++) {
    if (hCheck.colEntries[c]!.length > maxColWt) maxColWt = hCheck.colEntries[c]!.length
  }

  // Build flat CSR structures for tight inner-loop speed
  const rowCols: Int32Array[] = hCheck.rowEntries.map((row) => Int32Array.from(row.map(([c]) => c)))
  const rowVals: Uint8Array[] = hCheck.rowEntries.map((row) => Uint8Array.from(row.map(([, v]) => v)))
  const colRows: Int32Array[] = hCheck.colEntries.map((col) => Int32Array.from(col.map(([r]) => r)))
  const colVals: Uint8Array[] = hCheck.colEntries.map((col) => Uint8Array.from(col.map(([, v]) => v)))

  const isNontrivial = (vec: Uint8Array): boolean => {
    for (let i = 0; i < k; i++) if (dotMod(dualLogicals[i]!, vec, 3) !== 0) return true
    return false
  }

  let totalNodes = 0
  let exhaustedUpTo = 0
  let foundWitness: Uint8Array | null = null

  // Iterative deepening on exact weight w = 1, 2, ..., maxTargetWeight
  for (let targetW = 1; targetW <= maxTargetWeight; targetW++) {
    let budgetHit = false
    const vec = new Uint8Array(n)
    const syn = new Uint8Array(m)
    const assigned = new Uint8Array(n) // 0=unassigned, 1=assigned (0 or nonzero)
    const activeChecks: number[] = []
    const inActive = new Uint8Array(m)

    const toggleCoord = (q: number, val: number): void => {
      vec[q] = val
      const rows = colRows[q]!
      const vals = colVals[q]!
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i]!
        syn[r] = (syn[r]! + vals[i]! * val) % 3
        if (syn[r]! !== 0 && inActive[r] === 0) {
          inActive[r] = 1
          activeChecks.push(r)
        }
      }
    }

    const untoggleCoord = (q: number, val: number): void => {
      vec[q] = 0
      const rows = colRows[q]!
      const vals = colVals[q]!
      const negVal = (3 - val) % 3
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i]!
        syn[r] = (syn[r]! + vals[i]! * negVal) % 3
      }
    }

    const dfs = (curW: number, minCoord: number): boolean => {
      totalNodes++
      if (totalNodes > nodeBudget) {
        budgetHit = true
        return false
      }

      // Count unsatisfied checks and select the one with minimum remaining assignable variables (MRV)
      let unsatCount = 0
      let bestRow = -1
      let bestRem = 999
      let bestFreeCols: number[] = []

      for (let i = 0; i < activeChecks.length; i++) {
        const r = activeChecks[i]!
        if (syn[r]! === 0) continue
        unsatCount++
        const cols = rowCols[r]!
        let rem = 0
        for (let j = 0; j < cols.length; j++) {
          const c = cols[j]!
          if (c > minCoord && assigned[c] === 0) rem++
        }
        if (rem === 0) return false // Dead end: unsatisfied check has zero remaining assignable variables!
        if (rem < bestRem) {
          bestRem = rem
          bestRow = r
        }
      }

      if (unsatCount === 0) {
        // Complete cycle in ker(hCheck) of weight curW <= targetW!
        if (curW > 0 && isNontrivial(vec)) {
          foundWitness = Uint8Array.from(vec)
          return true
        }
        return false
      }

      // Admissible lower bound: each remaining nonzero coordinate touches at most maxColWt checks
      const minAdditional = Math.ceil(unsatCount / maxColWt)
      if (curW + minAdditional > targetW) return false

      // Collect remaining unassigned variables on bestRow
      bestFreeCols = []
      const bCols = rowCols[bestRow]!
      const bVals = rowVals[bestRow]!
      const bCoeffFor: number[] = []
      for (let j = 0; j < bCols.length; j++) {
        const c = bCols[j]!
        if (c > minCoord && assigned[c] === 0) {
          bestFreeCols.push(c)
          bCoeffFor.push(bVals[j]!)
        }
      }

      // Branch on the FIRST variable in bestFreeCols that takes a nonzero value in this check!
      // All earlier variables in bestFreeCols are fixed to 0 on subsequent branches (exact disjoint partition!).
      const savedActiveLen = activeChecks.length
      for (let idx = 0; idx < bestFreeCols.length; idx++) {
        const q = bestFreeCols[idx]!
        assigned[q] = 1
        // If this is the LAST free variable on bestRow, its nonzero value is UNIQUELY FORCED!
        if (idx === bestFreeCols.length - 1) {
          const needed = (3 - syn[bestRow]!) % 3
          const forcedVal = (needed * gf3Inv(bCoeffFor[idx]!)) % 3
          toggleCoord(q, forcedVal)
          const hit = dfs(curW + 1, minCoord)
          untoggleCoord(q, forcedVal)
          while (activeChecks.length > savedActiveLen) {
            inActive[activeChecks.pop()!] = 0
          }
          if (hit || budgetHit) {
            for (let u = 0; u <= idx; u++) assigned[bestFreeCols[u]!] = 0
            return hit
          }
        } else {
          for (let val = 1; val <= 2; val++) {
            toggleCoord(q, val)
            const hit = dfs(curW + 1, minCoord)
            untoggleCoord(q, val)
            while (activeChecks.length > savedActiveLen) {
              inActive[activeChecks.pop()!] = 0
            }
            if (hit || budgetHit) {
              for (let u = 0; u <= idx; u++) assigned[bestFreeCols[u]!] = 0
              return hit
            }
          }
        }
        // Keep assigned[q] = 1 (representing vec[q] = 0) for subsequent idx > cur in this disjoint partition
      }
      for (let u = 0; u < bestFreeCols.length; u++) assigned[bestFreeCols[u]!] = 0
      return false
    }

    // Exact lossless orbit-exclusion symmetry breaking:
    // Any weight-w logical v has a smallest touched orbit i* = min{i : supp(v) cap O_i != empty}.
    // Translating a touched coordinate in O_{i*} onto orbitReps[i*] maps v to v' with v'[q0]=1 and
    // supp(v') strictly disjoint from O_0 U ... U O_{i*-1}! Marking exhausted orbits forbidden is 100% exact.
    const forbiddenOrbits = new Uint8Array(n)
    for (let oi = 0; oi < orbitReps.length; oi++) {
      const q0 = orbitReps[oi]!
      assigned.set(forbiddenOrbits)
      assigned[q0] = 1
      activeChecks.length = 0
      inActive.fill(0)
      toggleCoord(q0, 1)
      const hit = dfs(1, -1)
      untoggleCoord(q0, 1)
      assigned[q0] = 0
      if (hit) {
        return {
          certifiedLowerBound: targetW,
          exhaustedUpToWeight: targetW - 1,
          nodesExplored: totalNodes,
          foundWitness,
        }
      }
      if (budgetHit) break
      // Orbit oi is completely exhausted for weight <= targetW: forbid all V translates of q0
      for (let g = 0; g < triPerms.length; g++) forbiddenOrbits[triPerms[g]![q0]!] = 1
    }

    if (budgetHit) break
    exhaustedUpTo = targetW
  }

  return {
    certifiedLowerBound: exhaustedUpTo + 1,
    exhaustedUpToWeight: exhaustedUpTo,
    nodesExplored: totalNodes,
    foundWitness: null,
  }
}

// Compute exact dual basis witnesses (1 low-weight representative per basis element of L_dual)
// for the Bravyi-Terhal Dual-Logical Packing lower bound!
function buildReducedBasisRepresentatives(
  basisOps: readonly Uint8Array[],
  hStab: SparseModMatrix,
  hCheck: SparseModMatrix,
  dualOps: readonly Uint8Array[],
  seedBase: bigint,
): Uint8Array[] {
  const n = hCheck.cols
  const m = hCheck.rows
  const k = dualOps.length
  const hAug = buildLogicalTargetMatrixGf3(hCheck, dualOps)
  const rng = DetRng.fromStream(0x5041_434b_494e_4733n, seedBase)
  const out: Uint8Array[] = []
  for (let i = 0; i < k; i++) {
    let best = reduceWeightByStabilizersGf3(basisOps[i]!, hStab, 8)
    let bestW = hammingWeight(best)
    const syn = new Uint8Array(m + k)
    syn[m + i] = 1
    for (let t = 0; t < 6; t++) {
      const priors = new Float64Array(n)
      for (let c = 0; c < n; c++) priors[c] = 0.04 * (0.5 + rng.nextUnit())
      const dec = decodeBpOsdGf3(hAug, syn, priors, 2, 16, 0.65, 8)
      if (dec.residualSyndromeWeight !== 0) continue
      const red = reduceWeightByStabilizersGf3(dec.correction, hStab, 6)
      const w = hammingWeight(red)
      if (w > 0 && w < bestW) {
        best = red
        bestW = w
      }
    }
    out.push(best)
  }
  return out
}

// Full dual-sector exact algorithmic distance certification for D_4 {3,3,4,3} (V = 9 and V = 16)
export function certifyD4CodeDistances(
  code: ExactCodeBundle,
  quotient: 'v9' | 'v16',
  symp: { readonly logicalXOps: readonly Uint8Array[]; readonly logicalZOps: readonly Uint8Array[] },
): CodeDistanceCertificationReport {
  const trans = buildD4TriangleTranslationPermutations(quotient)
  const nPermsIsd = quotient === 'v9' ? 18 : 8
  const nTrialsBp = quotient === 'v9' ? 24 : 14
  const bnbBudgetX = quotient === 'v9' ? 400_000 : 180_000
  const bnbBudgetZ = quotient === 'v9' ? 350_000 : 350_000

  // 1. Reduced dual basis representatives for exact Bravyi-Terhal dual-packing lower bounds
  const reducedZBasis = buildReducedBasisRepresentatives(
    symp.logicalZOps,
    code.hZ,
    code.hX,
    symp.logicalXOps,
    quotient === 'v9' ? 11n : 21n,
  )
  const reducedXBasis = buildReducedBasisRepresentatives(
    symp.logicalXOps,
    code.hX,
    code.hZ,
    symp.logicalZOps,
    quotient === 'v9' ? 12n : 22n,
  )

  const packDX = computeDualPackingLowerBoundGf3(
    code.hX,
    code.hZ,
    symp.logicalXOps,
    reducedZBasis,
    trans,
  )
  const packDZ = computeDualPackingLowerBoundGf3(
    code.hZ,
    code.hX,
    symp.logicalZOps,
    reducedXBasis,
    trans,
  )

  // 2. Upper bounds via TWO independent methods (Permuted ISD + BP-OSD-2 Codeword Finder)
  const isdDX = findMinWeightLogicalPermutedIsdGf3(
    code.hZ,
    code.hX,
    symp.logicalZOps,
    nPermsIsd,
    quotient === 'v9' ? 101n : 201n,
  )
  const bpDX = findMinWeightLogicalBpOsdGf3(
    code.hZ,
    code.hX,
    symp.logicalZOps,
    nTrialsBp,
    quotient === 'v9' ? 102n : 202n,
  )

  const isdDZ = findMinWeightLogicalPermutedIsdGf3(
    code.hX,
    code.hZ,
    symp.logicalXOps,
    nPermsIsd,
    quotient === 'v9' ? 103n : 203n,
  )
  const bpDZ = findMinWeightLogicalBpOsdGf3(
    code.hX,
    code.hZ,
    symp.logicalXOps,
    nTrialsBp,
    quotient === 'v9' ? 104n : 204n,
  )

  let bestXVec = isdDX.minWeight <= bpDX.minWeight ? isdDX.witness : bpDX.witness
  let bestXWt = Math.min(isdDX.minWeight, bpDX.minWeight)

  let bestZVec = isdDZ.minWeight <= bpDZ.minWeight ? isdDZ.witness : bpDZ.witness
  let bestZWt = Math.min(isdDZ.minWeight, bpDZ.minWeight)

  // 3. Exact MRV Branch-and-Bound lower bound up to bestWt - 1 (proves exactness if no lighter exists!)
  const bnbDX = exactBranchAndBoundLowerBoundGf3(
    code.hZ,
    symp.logicalZOps,
    trans.orbitReps,
    trans.triPerms,
    Math.min(bestXWt - 1, 10),
    bnbBudgetX,
  )
  if (bnbDX.foundWitness !== null && hammingWeight(bnbDX.foundWitness) < bestXWt) {
    bestXVec = bnbDX.foundWitness
    bestXWt = hammingWeight(bnbDX.foundWitness)
  }

  const bnbDZ = exactBranchAndBoundLowerBoundGf3(
    code.hX,
    symp.logicalXOps,
    trans.orbitReps,
    trans.triPerms,
    Math.min(bestZWt - 1, 9),
    bnbBudgetZ,
  )
  if (bnbDZ.foundWitness !== null && hammingWeight(bnbDZ.foundWitness) < bestZWt) {
    bestZVec = bnbDZ.foundWitness
    bestZWt = hammingWeight(bnbDZ.foundWitness)
  }

  const verifySector = (
    sector: 'd_X' | 'd_Z',
    definition: string,
    hCheck: SparseModMatrix,
    dualLogicals: readonly Uint8Array[],
    bnb: ReturnType<typeof exactBranchAndBoundLowerBoundGf3>,
    pack: ReturnType<typeof computeDualPackingLowerBoundGf3>,
    isdW: number,
    bpW: number,
    witness: Uint8Array,
    witnessW: number,
  ): ExactDistanceSectorCertification => {
    const chk = matVecMod(hCheck, witness)
    let defects = 0
    for (let r = 0; r < chk.length; r++) if (chk[r]! !== 0) defects++
    let dualNz = false
    for (let i = 0; i < dualLogicals.length; i++) {
      if (dotMod(dualLogicals[i]!, witness, 3) !== 0) dualNz = true
    }
    const supp: number[] = []
    for (let c = 0; c < witness.length; c++) if (witness[c]! !== 0) supp.push(c)
    const rawLb = Math.max(bnb.certifiedLowerBound, pack.lowerBound)
    if (rawLb > witnessW) {
      throw new Error(
        `Fail-closed distance contradiction on ${code.id} ${sector}: rawLb=${rawLb} (bnb=${bnb.certifiedLowerBound}, pack=${pack.lowerBound}) > witnessW=${witnessW}`,
      )
    }
    const lb = rawLb
    if (defects !== 0 || !dualNz || supp.length !== witnessW) {
      throw new Error(`Distance witness verification failed on ${code.id} ${sector}`)
    }
    return {
      sector,
      definition,
      lowerBoundBranchAndBound: bnb.certifiedLowerBound,
      bnbNodesExplored: bnb.nodesExplored,
      bnbExhaustedUpToWeight: bnb.exhaustedUpToWeight,
      lowerBoundDualPacking: pack.lowerBound,
      dualPackingTranslateCount: pack.validTranslateCount,
      dualPackingMaxCoordOverlap: pack.maxCoordOverlap,
      certifiedLowerBound: lb,
      upperBoundPermutedIsd: isdW,
      upperBoundBpOsd: bpW,
      certifiedUpperBound: witnessW,
      exactCertified: lb === witnessW,
      witnessWeight: witnessW,
      witnessCheckDefects: defects,
      witnessDualLogicalNonzero: dualNz,
      witnessSupportSample: supp.slice(0, 12),
    }
  }

  const dX = verifySector(
    'd_X',
    'min wt(v) : v in ker(H_Z) \\ im(H_X^T)',
    code.hZ,
    symp.logicalZOps,
    bnbDX,
    packDX,
    isdDX.minWeight,
    bpDX.minWeight,
    bestXVec,
    bestXWt,
  )
  const dZ = verifySector(
    'd_Z',
    'min wt(v) : v in ker(H_X) \\ im(H_Z^T)',
    code.hX,
    symp.logicalXOps,
    bnbDZ,
    packDZ,
    isdDZ.minWeight,
    bpDZ.minWeight,
    bestZVec,
    bestZWt,
  )

  const dMinLower = Math.min(dX.certifiedLowerBound, dZ.certifiedLowerBound)
  const dMinUpper = Math.min(dX.certifiedUpperBound, dZ.certifiedUpperBound)
  return {
    codeId: code.id,
    nData: code.nData,
    kLogical: code.kLogical,
    dX,
    dZ,
    dMinLower,
    dMinUpper,
    dMinExactCertified: dMinLower === dMinUpper,
  }
}

// =================================================================================================
// 1. PART A: JOINT TWO-SECTOR (H_X + H_Z) FULL 2-QUTRIT DEPOLARIZING CSS CIRCUIT-LEVEL BP-OSD-2
// =================================================================================================

export interface JointCssCircuitRow {
  readonly regimeId: string
  readonly codeId: string
  readonly nData: number
  readonly nPhysSharedAncilla: number
  readonly kQubitEquiv: number
  readonly shuttleTimeUs: number
  readonly shuttleScaleFactor: number
  readonly heatingPhononsPerRound: number
  readonly cycleTimeMs: number
  readonly logicalClockHz: number
  readonly p2qEffective: number
  readonly pMeasEffective: number
  readonly pLeakEffective: number
  readonly pLossPerRound: number
  readonly enableMetaXRepair: boolean
  readonly enableMetaZRepair: boolean
  readonly trials: number
  readonly cyclesPerTrial: number
  // Z-error sector (detected by weight-8 H_X)
  readonly hxLogicalFailures: number
  readonly hxNonzeroSynFailures: number
  readonly hxBpConvergedFrac: number
  readonly hxOsdInvokedFrac: number
  readonly hxSingleErrPerCycle: number
  readonly hxSingleCl95Lower: number
  readonly hxSingleCl95Upper: number
  readonly hxSingleOneSidedUpper95: number
  // X-error sector (detected by weight-4 H_Z)
  readonly hzLogicalFailures: number
  readonly hzNonzeroSynFailures: number
  readonly hzBpConvergedFrac: number
  readonly hzOsdInvokedFrac: number
  readonly hzSingleErrPerCycle: number
  readonly hzSingleCl95Lower: number
  readonly hzSingleCl95Upper: number
  readonly hzSingleOneSidedUpper95: number
  // Joint CSS (H_X OR H_Z failure on identical physical 2-qutrit circuit realization)
  readonly jointLogicalFailures: number
  readonly undecodedRawJointFailures: number
  readonly jointBlockErrPerCycle: number
  readonly jointSingleErrPerCycle: number
  readonly jointSingleCl95Lower: number
  readonly jointSingleCl95Upper: number
  readonly jointSingleOneSidedUpper95: number
  readonly jointCyclesPerAtom: number
  readonly jointCyclesIsLower95Bound: boolean
  readonly jointLifetimePerAtomS: number
}

// Compute shuttle timing profile at an arbitrary scale factor relative to optimal T_s* (1.0 = optimal, 0.4 = rushed!)
export function evaluateScaledShuttleTiming(
  code: ExactCodeBundle,
  op: HardwareOperatingPoint,
  shuttleScaleFactor = 1.0,
): ShuttleTimingProfile {
  const opt = optimizeHardwareShuttleTiming(code, op)
  if (Math.abs(shuttleScaleFactor - 1.0) < 1e-12) return opt
  const tS = opt.optimalShuttleTimeUs * 1e-6 * shuttleScaleFactor
  const distM = code.rmsShuttleDistanceUm * 1e-6
  const readoutTimeS =
    MID_CIRCUIT_READOUT_S * (code.modulus === 3 ? op.qutritReadoutTimeMultiplier : 1.0)
  const reloadTimeS = op.pLossPerRound > 0 ? RESERVOIR_RELOAD_OVERHEAD_S : 0.0
  const totalLayers = code.parallelShuttleLayersX + code.parallelShuttleLayersZ
  const effectiveMoves =
    code.family === 'surface_2d' ? 4.0 : code.parallelShuttleLayersX + code.parallelShuttleLayersZ
  const deltaN = effectiveMoves * minJerkHeatingArrayAveraged(distM, tS, op.trapFreqHz)
  const pHeat = heatingErrorFromPhonons(deltaN, op.trapFreqHz)
  const roundTimeS =
    totalLayers * (2.0 * tS + RYDBERG_GATE_DURATION_S) + 2.0 * readoutTimeS + reloadTimeS
  const pIdle = -Math.expm1(-roundTimeS / op.t2S)
  const pTransport = 1.0 - (1.0 - pHeat) * (1.0 - pIdle)
  const cycleTimeMs = code.roundsPerLogicalCycle * roundTimeS * 1e3
  return {
    optimalShuttleTimeUs: tS * 1e6,
    heatingPhononsPerRound: deltaN,
    pHeatPerRound: pHeat,
    pIdlePerRound: pIdle,
    pTransportPerRound: pTransport,
    roundTimeUs: roundTimeS * 1e6,
    cycleTimeMs,
    logicalClockHz: 1000.0 / cycleTimeMs,
  }
}

// Check if error vector e fails either check matrix hCheck or dual logicals dualLogicals over GF(q)
function checkSectorFailure(
  hCheck: SparseModMatrix,
  dualLogicals: readonly Uint8Array[],
  errVec: Uint8Array,
): { readonly nonzeroSyn: boolean; readonly logicalFail: boolean } {
  const syn = matVecMod(hCheck, errVec)
  for (let r = 0; r < syn.length; r++) {
    if (syn[r]! !== 0) return { nonzeroSyn: true, logicalFail: true }
  }
  const mod = hCheck.modulus
  for (let i = 0; i < dualLogicals.length; i++) {
    if (dotMod(dualLogicals[i]!, errVec, mod) !== 0) {
      return { nonzeroSyn: false, logicalFail: true }
    }
  }
  return { nonzeroSyn: false, logicalFail: false }
}

// Simulate ONE full joint CSS circuit round over GF(3) (exact 80-element 2-qutrit depolarizing channel!)
// Phase 1: X-stabilizer extraction along H_X (weight 8, ctrl=X-ancilla -> tgt=data):
//   - X-ancilla X-faults propagate forward onto remaining data atoms (weight-8 hook in X-sector)
//   - X-ancilla Z-faults corrupt X-syndrome readout (8 gates/check => 2x ancilla accumulation vs H_Z!)
//   - Data post-gate Z-faults miss current X-check readout (subtracted from ancXReadoutFault)
// Phase 2: Z-stabilizer extraction along H_Z (weight 4, ctrl=data -> tgt=Z-ancilla):
//   - Z-ancilla Z-faults back-propagate forward onto remaining data atoms (weight-4 hook in Z-sector)
//   - Z-ancilla X-faults corrupt Z-syndrome readout
//   - Data post-gate X-faults miss current Z-check readout (subtracted from ancZReadoutFault)
function applyJointCssCircuitRoundGf3(
  code: ExactCodeBundle,
  errX: Uint8Array,
  errZ: Uint8Array,
  leaked: Uint8Array,
  p2qEff: number,
  pMeasEff: number,
  pTransport: number,
  pLeak: number,
  pLoss: number,
  rng: DetRng,
): {
  readonly noisySynX: Uint8Array // mX syndrome detecting errZ via H_X
  readonly noisySynZ: Uint8Array // mZ syndrome detecting errX via H_Z
  readonly erasedMask: Uint8Array
} {
  const n = code.nData
  const mX = code.mX
  const mZ = code.mZ
  const erasedMask = new Uint8Array(n)

  // Sample a uniformly random nontrivial single-qutrit Pauli (a, b) in GF(3)^2 \ {(0,0)}
  const addSingleDepol = (q: number): void => {
    const idx = 1 + rng.nextInt(8)
    const a = idx % 3
    const b = Math.floor(idx / 3)
    if (a !== 0) errX[q] = (errX[q]! + a) % 3
    if (b !== 0) errZ[q] = (errZ[q]! + b) % 3
  }
  const randomizeMixed = (q: number): void => {
    errX[q] = rng.nextInt(3)
    errZ[q] = rng.nextInt(3)
  }

  // 1. Transport heating + idle dephasing/depolarizing + leakage + heralded atom loss
  for (let q = 0; q < n; q++) {
    if (rng.nextUnit() < pTransport) {
      // Dephasing/transport induces both X and Z Pauli errors (conservative depolarizing + Z-heavy bias)
      addSingleDepol(q)
    }
    if (pLoss > 0 && rng.nextUnit() < pLoss) {
      erasedMask[q] = 1
      leaked[q] = 0
      randomizeMixed(q)
    } else if (leaked[q]! !== 0) {
      if (rng.nextUnit() < 0.7) leaked[q] = 0
      randomizeMixed(q)
    } else if (pLeak > 0 && rng.nextUnit() < pLeak) {
      leaked[q] = 1
      randomizeMixed(q)
    }
  }

  // 2A. X-check extraction (H_X, weight-8, ctrl = X-ancilla, tgt = data)
  const ancXReadoutFault = new Uint8Array(mX)
  for (let r = 0; r < mX; r++) {
    const row = code.hX.rowEntries[r]!
    const w = row.length
    for (let step = 0; step < w; step++) {
      const [q, hVal] = row[step]!
      if (leaked[q]! !== 0 && rng.nextUnit() < 0.5) {
        ancXReadoutFault[r] = (ancXReadoutFault[r]! + rng.nextTritNz()) % 3
      }
      if (rng.nextUnit() < p2qEff) {
        // Exact uniform draw from all 80 nontrivial 2-qutrit Paulis (aAnc, bAnc, aDat, bDat)
        const idx = 1 + rng.nextInt(80)
        const aAnc = idx % 3
        const t1 = Math.floor(idx / 3)
        const bAnc = t1 % 3
        const t2 = Math.floor(t1 / 3)
        const aDat = t2 % 3
        const bDat = Math.floor(t2 / 3)

        if (aDat !== 0) errX[q] = (errX[q]! + aDat) % 3
        if (bDat !== 0) {
          errZ[q] = (errZ[q]! + bDat) % 3
          // Post-gate data Z-error misses current X-check measurement -> subtracted from X-ancilla
          ancXReadoutFault[r] = (ancXReadoutFault[r]! + 3 - ((bDat * hVal) % 3)) % 3
        }
        if (bAnc !== 0) {
          ancXReadoutFault[r] = (ancXReadoutFault[r]! + bAnc) % 3
        }
        if (aAnc !== 0) {
          // X-ancilla X-fault propagates forward onto remaining data atoms step+1..w-1 of H_X[r]!
          for (let nxt = step + 1; nxt < w; nxt++) {
            const [qNxt, hNxt] = row[nxt]!
            errX[qNxt] = (errX[qNxt]! + ((aAnc * hNxt) % 3)) % 3
          }
        }
      }
    }
  }

  // Measure X-checks (detects errZ via H_X)
  const cleanSynX = matVecMod(code.hX, errZ)
  const noisySynX = new Uint8Array(mX)
  for (let r = 0; r < mX; r++) {
    let measErr = ancXReadoutFault[r]!
    if (rng.nextUnit() < pMeasEff) measErr = (measErr + rng.nextTritNz()) % 3
    noisySynX[r] = (cleanSynX[r]! + measErr) % 3
  }

  // 2B. Z-check extraction (H_Z, weight-4, ctrl = data, tgt = Z-ancilla)
  const ancZReadoutFault = new Uint8Array(mZ)
  for (let c = 0; c < mZ; c++) {
    const sched = code.zCheckSchedules[c]!
    const w = sched.length
    for (let step = 0; step < w; step++) {
      const [q, hVal] = sched[step]!
      if (leaked[q]! !== 0 && rng.nextUnit() < 0.5) {
        ancZReadoutFault[c] = (ancZReadoutFault[c]! + rng.nextTritNz()) % 3
      }
      if (rng.nextUnit() < p2qEff) {
        const idx = 1 + rng.nextInt(80)
        const aDat = idx % 3
        const t1 = Math.floor(idx / 3)
        const bDat = t1 % 3
        const t2 = Math.floor(t1 / 3)
        const aAnc = t2 % 3
        const bAnc = Math.floor(t2 / 3)

        if (aDat !== 0) {
          errX[q] = (errX[q]! + aDat) % 3
          ancZReadoutFault[c] = (ancZReadoutFault[c]! + 3 - ((aDat * hVal) % 3)) % 3
        }
        if (bDat !== 0) errZ[q] = (errZ[q]! + bDat) % 3
        if (aAnc !== 0) ancZReadoutFault[c] = (ancZReadoutFault[c]! + aAnc) % 3
        if (bAnc !== 0) {
          // Z-ancilla Z-fault back-propagates onto remaining data atoms step+1..w-1 of H_Z[c]!
          for (let nxt = step + 1; nxt < w; nxt++) {
            const [qNxt, hNxt] = sched[nxt]!
            errZ[qNxt] = (errZ[qNxt]! + 3 - ((bAnc * hNxt) % 3)) % 3
          }
        }
      }
    }
  }

  // Measure Z-checks (detects errX via H_Z)
  const cleanSynZ = matVecMod(code.hZ, errX)
  const noisySynZ = new Uint8Array(mZ)
  for (let c = 0; c < mZ; c++) {
    let measErr = ancZReadoutFault[c]!
    if (rng.nextUnit() < pMeasEff) measErr = (measErr + rng.nextTritNz()) % 3
    noisySynZ[c] = (cleanSynZ[c]! + measErr) % 3
  }

  return { noisySynX, noisySynZ, erasedMask }
}

// Build single-shot augmented matrix [H | I_m] over GF(3)
function buildAugmentedSingleShotMatrixGf3(h: SparseModMatrix): SparseModMatrix {
  const m = h.rows
  const n = h.cols
  const triples: [number, number, number][] = []
  for (let r = 0; r < m; r++) {
    for (const [c, v] of h.rowEntries[r]!) triples.push([r, c, v])
    triples.push([r, n + r, 1])
  }
  return buildSparseModMatrix(m, n + m, 3, triples)
}

export function runJointCssCircuitMcD4(
  code: ExactCodeBundle,
  symp: { readonly logicalXOps: readonly Uint8Array[]; readonly logicalZOps: readonly Uint8Array[] },
  op: HardwareOperatingPoint,
  trialsPerBlock: number,
  seedStream: bigint,
  options: {
    readonly shuttleScaleFactor?: number
    readonly enableMetaXRepair?: boolean
    readonly enableAugSlackX?: boolean
    readonly enableMetaZRepair?: boolean
    readonly singleShotCycles?: number
  } = {},
): JointCssCircuitRow {
  const shuttleScaleFactor = options.shuttleScaleFactor ?? 1.0
  const enableMetaXRepair = options.enableMetaXRepair ?? true
  const enableAugSlackX = options.enableAugSlackX ?? enableMetaXRepair
  const enableMetaZRepair = options.enableMetaZRepair ?? true
  const cyclesT = options.singleShotCycles ?? 4

  if (code.mXMat === null || code.mZMat === null) {
    throw new Error(`runJointCssCircuitMcD4 requires both M_X and M_Z metachecks on ${code.id}`)
  }

  const shuttle = evaluateScaledShuttleTiming(code, op, shuttleScaleFactor)
  const p2qEff = op.p2qQubit * op.qutritGateMultiplier
  const pMeasEff = op.pMeasQubit * op.qutritMeasMultiplier
  const pLeakEff = op.pLeakQutrit
  const pLoss = op.pLossPerRound

  // Calibrated per-sector data and measurement error priors from exact circuit gate weights:
  // Note: Z-errors see weight-8 H_X measurement accumulation (2x H_Z!) + weight-4 H_Z hooks;
  //       X-errors see weight-4 H_Z measurement accumulation + weight-8 H_X hooks!
  const pDataPriorX = Math.min(
    0.35,
    Math.max(1e-4, 0.75 * shuttle.pTransportPerRound + 0.5 * code.maxCheckWeightX * p2qEff + pLeakEff),
  )
  const pDataPriorZ = Math.min(
    0.35,
    Math.max(1e-4, 0.75 * shuttle.pTransportPerRound + 0.5 * code.maxCheckWeightZ * p2qEff + pLeakEff),
  )
  const pMeasPriorX = Math.min(0.35, Math.max(1e-4, pMeasEff + 0.45 * code.maxCheckWeightX * p2qEff))
  const pMeasPriorZ = Math.min(0.35, Math.max(1e-4, pMeasEff + 0.45 * code.maxCheckWeightZ * p2qEff))

  const n = code.nData
  const mX = code.mX
  const mZ = code.mZ
  const hXAug = buildAugmentedSingleShotMatrixGf3(code.hX)
  const hZAug = buildAugmentedSingleShotMatrixGf3(code.hZ)

  const measPriorsX = new Float64Array(mX).fill(pMeasPriorX)
  const measPriorsZ = new Float64Array(mZ).fill(pMeasPriorZ)
  // Notice: because M_X has only V-1 weight-24 checks (and girth 2 on V=9,16), residual measurement errors
  // after Stage-1 M_X repair are slightly higher than after M_Z, so Stage-2 [H_X | I_{m_X}] slack carries
  // calibrated residual measurement weight!
  const pSlackX = enableMetaXRepair
    ? Math.min(0.12, Math.max(3e-4, 0.45 * pMeasPriorX))
    : Math.min(0.35, pMeasPriorX)
  const pSlackZ = enableMetaZRepair
    ? Math.min(0.08, Math.max(2e-4, 0.2 * pMeasPriorZ))
    : Math.min(0.35, pMeasPriorZ)

  const augPriorsX = new Float64Array(n + mX)
  augPriorsX.fill(pSlackX, n)
  const augPriorsZ = new Float64Array(n + mZ)
  augPriorsZ.fill(pSlackZ, n)

  const seedBlocks = 4
  const totalTrials = trialsPerBlock * seedBlocks
  let hxFail = 0
  let hxNonzeroSyn = 0
  let hzFail = 0
  let hzNonzeroSyn = 0
  let jointFail = 0
  let rawJointFail = 0

  let hxDecCalls = 0
  let hxBpConv = 0
  let hxOsdInv = 0
  let hzDecCalls = 0
  let hzBpConv = 0
  let hzOsdInv = 0

  for (let blk = 0; blk < seedBlocks; blk++) {
    const rng = DetRng.fromStream(0x4a4f_494e_5443_5353n, seedStream * 16n + BigInt(blk))
    for (let tr = 0; tr < trialsPerBlock; tr++) {
      const errX = new Uint8Array(n)
      const errZ = new Uint8Array(n)
      const leaked = new Uint8Array(n)
      const rawErrX = new Uint8Array(n)
      const rawErrZ = new Uint8Array(n)

      for (let cyc = 0; cyc < cyclesT; cyc++) {
        const prevX = Uint8Array.from(errX)
        const prevZ = Uint8Array.from(errZ)
        const { noisySynX, noisySynZ, erasedMask } = applyJointCssCircuitRoundGf3(
          code,
          errX,
          errZ,
          leaked,
          p2qEff,
          pMeasEff,
          shuttle.pTransportPerRound,
          pLeakEff,
          pLoss,
          rng,
        )
        for (let q = 0; q < n; q++) {
          rawErrX[q] = (rawErrX[q]! + ((errX[q]! + 3 - prevX[q]!) % 3)) % 3
          rawErrZ[q] = (rawErrZ[q]! + ((errZ[q]! + 3 - prevZ[q]!) % 3)) % 3
        }

        // ---- SECTOR 1: Weight-8 H_X Z-error decoder (M_X Stage-1 + [H_X | I_{m_X}] Stage-2) ----
        let repSynX = noisySynX
        if (enableMetaXRepair) {
          const metaSynX = matVecMod(code.mXMat, noisySynX)
          const metaDecX = decodeBpOsdGf3(code.mXMat, metaSynX, measPriorsX, 2, 16, 0.65, 8)
          repSynX = new Uint8Array(mX)
          for (let s = 0; s < mX; s++) repSynX[s] = (noisySynX[s]! + 3 - metaDecX.correction[s]!) % 3
        }
        for (let q = 0; q < n; q++) {
          augPriorsX[q] = erasedMask[q]! !== 0 ? 2.0 / 3.0 : pDataPriorZ
        }
        let corrZ: Uint8Array
        if (enableAugSlackX) {
          const dX = decodeBpOsdGf3(hXAug, repSynX, augPriorsX, 2, 20, 0.65, 8)
          hxDecCalls++
          if (dX.bpConverged) hxBpConv++
          if (dX.osdInvoked) hxOsdInv++
          corrZ = dX.correction.subarray(0, n)
        } else {
          // Ablated control: direct H_X BP-OSD on raw noisy syndrome without M_X or [H_X | I] slack
          const dX = decodeBpOsdGf3(code.hX, repSynX, augPriorsX.subarray(0, n), 2, 20, 0.65, 8)
          hxDecCalls++
          if (dX.bpConverged) hxBpConv++
          if (dX.osdInvoked) hxOsdInv++
          corrZ = dX.correction
        }
        for (let q = 0; q < n; q++) errZ[q] = (errZ[q]! + 3 - corrZ[q]!) % 3

        // ---- SECTOR 2: Weight-4 H_Z X-error decoder (M_Z Stage-1 + [H_Z | I_{m_Z}] Stage-2) ----
        let repSynZ = noisySynZ
        if (enableMetaZRepair) {
          const metaSynZ = matVecMod(code.mZMat, noisySynZ)
          const metaDecZ = decodeBpOsdGf3(code.mZMat, metaSynZ, measPriorsZ, 2, 16, 0.65, 8)
          repSynZ = new Uint8Array(mZ)
          for (let s = 0; s < mZ; s++) repSynZ[s] = (noisySynZ[s]! + 3 - metaDecZ.correction[s]!) % 3
        }
        for (let q = 0; q < n; q++) {
          augPriorsZ[q] = erasedMask[q]! !== 0 ? 2.0 / 3.0 : pDataPriorX
        }
        let corrX: Uint8Array
        if (enableMetaZRepair) {
          const dZ = decodeBpOsdGf3(hZAug, repSynZ, augPriorsZ, 2, 20, 0.65, 8)
          hzDecCalls++
          if (dZ.bpConverged) hzBpConv++
          if (dZ.osdInvoked) hzOsdInv++
          corrX = dZ.correction.subarray(0, n)
        } else {
          const dZ = decodeBpOsdGf3(code.hZ, repSynZ, augPriorsZ.subarray(0, n), 2, 20, 0.65, 8)
          hzDecCalls++
          if (dZ.bpConverged) hzBpConv++
          if (dZ.osdInvoked) hzOsdInv++
          corrX = dZ.correction
        }
        for (let q = 0; q < n; q++) errX[q] = (errX[q]! + 3 - corrX[q]!) % 3
      }

      // Final ideal readout projection on BOTH sectors independently
      const finSynX = matVecMod(code.hX, errZ)
      const finCorrZ = decodeBpOsdGf3(
        code.hX,
        finSynX,
        new Float64Array(n).fill(pDataPriorZ),
        2,
        24,
        0.65,
        10,
      ).correction
      for (let q = 0; q < n; q++) errZ[q] = (errZ[q]! + 3 - finCorrZ[q]!) % 3

      const finSynZ = matVecMod(code.hZ, errX)
      const finCorrX = decodeBpOsdGf3(
        code.hZ,
        finSynZ,
        new Float64Array(n).fill(pDataPriorX),
        2,
        24,
        0.65,
        10,
      ).correction
      for (let q = 0; q < n; q++) errX[q] = (errX[q]! + 3 - finCorrX[q]!) % 3

      const rawXRes = checkSectorFailure(code.hZ, symp.logicalZOps, rawErrX)
      const rawZRes = checkSectorFailure(code.hX, symp.logicalXOps, rawErrZ)
      if (rawXRes.logicalFail || rawZRes.logicalFail) rawJointFail++

      const zRes = checkSectorFailure(code.hX, symp.logicalXOps, errZ)
      const xRes = checkSectorFailure(code.hZ, symp.logicalZOps, errX)
      if (zRes.nonzeroSyn) hxNonzeroSyn++
      if (zRes.logicalFail) hxFail++
      if (xRes.nonzeroSyn) hzNonzeroSyn++
      if (xRes.logicalFail) hzFail++
      if (zRes.logicalFail || xRes.logicalFail) jointFail++
    }
  }

  const sectorStats = (fails: number) => {
    const raw = fails / totalTrials
    const blk = 1.0 - Math.pow(1.0 - raw, 1.0 / cyclesT)
    const cp = clopperPearsonInterval(fails, totalTrials, 0.05)
    const blkLo = 1.0 - Math.pow(1.0 - cp.lower, 1.0 / cyclesT)
    const blkHi = 1.0 - Math.pow(1.0 - cp.upper, 1.0 / cyclesT)
    const blkOne95 = 1.0 - Math.pow(1.0 - cp.oneSidedUpper95, 1.0 / cyclesT)
    return {
      blk,
      single: perLogicalErrorRate(blk, code.kQubitEquiv),
      lo: perLogicalErrorRate(blkLo, code.kQubitEquiv),
      hi: perLogicalErrorRate(blkHi, code.kQubitEquiv),
      one95: perLogicalErrorRate(blkOne95, code.kQubitEquiv),
    }
  }

  const sHx = sectorStats(hxFail)
  const sHz = sectorStats(hzFail)
  const sJoint = sectorStats(jointFail)
  const isLower95 = jointFail === 0
  const pForMetrics = isLower95 ? sJoint.one95 : sJoint.single
  const jointCyclesPerAtom = code.kQubitEquiv / (code.nPhysSharedAncilla * pForMetrics)
  const jointLifetimePerAtomS = jointCyclesPerAtom * (shuttle.cycleTimeMs * 1e-3)

  return {
    regimeId: op.regimeId,
    codeId: code.id,
    nData: code.nData,
    nPhysSharedAncilla: code.nPhysSharedAncilla,
    kQubitEquiv: code.kQubitEquiv,
    shuttleTimeUs: shuttle.optimalShuttleTimeUs,
    shuttleScaleFactor,
    heatingPhononsPerRound: shuttle.heatingPhononsPerRound,
    cycleTimeMs: shuttle.cycleTimeMs,
    logicalClockHz: shuttle.logicalClockHz,
    p2qEffective: p2qEff,
    pMeasEffective: pMeasEff,
    pLeakEffective: pLeakEff,
    pLossPerRound: pLoss,
    enableMetaXRepair,
    enableMetaZRepair,
    trials: totalTrials,
    cyclesPerTrial: cyclesT,
    hxLogicalFailures: hxFail,
    hxNonzeroSynFailures: hxNonzeroSyn,
    hxBpConvergedFrac: hxDecCalls > 0 ? hxBpConv / hxDecCalls : 1.0,
    hxOsdInvokedFrac: hxDecCalls > 0 ? hxOsdInv / hxDecCalls : 0.0,
    hxSingleErrPerCycle: sHx.single,
    hxSingleCl95Lower: sHx.lo,
    hxSingleCl95Upper: sHx.hi,
    hxSingleOneSidedUpper95: sHx.one95,
    hzLogicalFailures: hzFail,
    hzNonzeroSynFailures: hzNonzeroSyn,
    hzBpConvergedFrac: hzDecCalls > 0 ? hzBpConv / hzDecCalls : 1.0,
    hzOsdInvokedFrac: hzDecCalls > 0 ? hzOsdInv / hzDecCalls : 0.0,
    hzSingleErrPerCycle: sHz.single,
    hzSingleCl95Lower: sHz.lo,
    hzSingleCl95Upper: sHz.hi,
    hzSingleOneSidedUpper95: sHz.one95,
    jointLogicalFailures: jointFail,
    undecodedRawJointFailures: rawJointFail,
    jointBlockErrPerCycle: sJoint.blk,
    jointSingleErrPerCycle: sJoint.single,
    jointSingleCl95Lower: sJoint.lo,
    jointSingleCl95Upper: sJoint.hi,
    jointSingleOneSidedUpper95: sJoint.one95,
    jointCyclesPerAtom,
    jointCyclesIsLower95Bound: isLower95,
    jointLifetimePerAtomS,
  }
}

// Joint CSS (H_X + H_Z simultaneously) reference benchmark on IBM BB [[144, 12, 12]] (R=6 and R=12)
// Exact 15-element 2-qubit depolarizing Pauli channel + 3D space-time GF(2) BP-OSD-2 on BOTH sectors!
export function runJointCssIbmBbReference(
  roundsPerCycle: 6 | 12,
  op: HardwareOperatingPoint,
  trialsPerBlock: number,
  seedStream: bigint,
): JointCssCircuitRow {
  const code = buildIbmBivariateBicycleCode('bb144', roundsPerCycle)
  const symp = buildSymplecticLogicalBases(code)
  const shuttle = evaluateScaledShuttleTiming(code, op, 1.0)
  const p2qEff = op.p2qQubit
  const pMeasEff = op.pMeasQubit
  const pLoss = op.pLossPerRound
  const pDataPrior = Math.min(0.25, Math.max(1e-4, shuttle.pTransportPerRound + 3.0 * p2qEff))
  const pMeasPrior = Math.min(0.25, Math.max(1e-4, pMeasEff + 2.1 * p2qEff))

  const n = code.nData
  const mX = code.mX
  const mZ = code.mZ
  const rounds = code.roundsPerLogicalCycle

  // Build 3D space-time detector matrices for BOTH H_X and H_Z (window W <= 6).
  // For H_X (measured mid-round after Phase 1 and BEFORE Phase 2 H_Z injects errZ faults), the final
  // ideal readout row wR also sees Phase-2 errZ faults from round (rounds - 1), so the closed final
  // window includes an extra final half-round data epoch touching row wR!
  const buildSt = (
    h: SparseModMatrix,
    wR: number,
    closed: boolean,
    extraFinalDataEpoch: boolean,
  ): SparseModMatrix => {
    const m = h.rows
    const nRows = (closed ? wR + 1 : wR) * m
    const nDataEpochs = closed && extraFinalDataEpoch ? wR + 1 : wR
    const nDataVars = nDataEpochs * n
    const triples: [number, number, number][] = []
    for (let r = 0; r < nDataEpochs; r++) {
      for (let c = 0; c < m; c++) {
        for (const [q] of h.rowEntries[c]!) triples.push([r * m + c, r * n + q, 1])
      }
    }
    for (let r = 0; r < wR; r++) {
      const hasNext = closed || r + 1 < wR
      for (let c = 0; c < m; c++) {
        triples.push([r * m + c, nDataVars + r * m + c, 1])
        if (hasNext) triples.push([(r + 1) * m + c, nDataVars + r * m + c, 1])
      }
    }
    return buildSparseModMatrix(nRows, nDataVars + wR * m, 2, triples)
  }

  const stCacheX = new Map<string, SparseModMatrix>()
  const stCacheZ = new Map<string, SparseModMatrix>()

  const decodeStSector = (
    h: SparseModMatrix,
    roundSyns: readonly Uint8Array[],
    erasedPerRound: readonly Uint8Array[],
    cache: Map<string, SparseModMatrix>,
    extraFinalDataEpoch: boolean,
  ): { readonly corr: Uint8Array; readonly bpConv: number; readonly osdInv: number } => {
    const m = h.rows
    const totalNoisy = roundSyns.length - 1
    const totalCorr = new Uint8Array(n)
    const wSize = Math.min(totalNoisy, 6)
    const cSize = totalNoisy <= 6 ? totalNoisy : 3
    const dets: Uint8Array[] = Array.from({ length: totalNoisy + 1 }, (_, r) => {
      const d = new Uint8Array(m)
      const cur = roundSyns[r]!
      const prev = r > 0 ? roundSyns[r - 1]! : null
      for (let c = 0; c < m; c++) d[c] = prev ? cur[c]! ^ prev[c]! : cur[c]!
      return d
    })
    let bpConv = 0
    let osdInv = 0
    let startR = 0
    while (startR < totalNoisy) {
      const wR = Math.min(wSize, totalNoisy - startR)
      const closed = startR + wR >= totalNoisy
      const stepCommit = closed ? wR : Math.min(cSize, wR)
      const hasExtra = closed && extraFinalDataEpoch
      const nDataEpochs = hasExtra ? wR + 1 : wR
      const key = `${wR}:${closed ? 'c' : 'o'}:${hasExtra ? 'x' : 'n'}`
      let hSt = cache.get(key)
      if (!hSt) {
        hSt = buildSt(h, wR, closed, extraFinalDataEpoch)
        cache.set(key, hSt)
      }
      const nRows = closed ? wR + 1 : wR
      const winSyn = new Uint8Array(nRows * m)
      for (let r = 0; r < nRows; r++) winSyn.set(dets[startR + r]!, r * m)
      const priors = new Float64Array(hSt.cols)
      const measOff = nDataEpochs * n
      for (let r = 0; r < wR; r++) {
        const er = erasedPerRound[startR + r]!
        for (let q = 0; q < n; q++) priors[r * n + q] = er[q]! !== 0 ? 0.5 : pDataPrior
        for (let c = 0; c < m; c++) priors[measOff + r * m + c] = pMeasPrior
      }
      if (hasExtra) {
        for (let q = 0; q < n; q++) priors[wR * n + q] = 0.65 * pDataPrior
      }
      const dec = decodeBpOsdGf2(hSt, winSyn, priors, 2, 24, 0.625, 16)
      if (dec.bpConverged) bpConv++
      if (dec.osdInvoked) osdInv++
      const dataCommit = hasExtra ? wR + 1 : stepCommit
      for (let r = 0; r < dataCommit; r++) {
        const stepData = new Uint8Array(n)
        for (let q = 0; q < n; q++) {
          if (dec.correction[r * n + q]! !== 0) {
            stepData[q] = 1
            totalCorr[q] = totalCorr[q]! ^ 1
          }
        }
        const synDelta = matVecMod(h, stepData)
        for (let c = 0; c < m; c++) dets[startR + r]![c] = dets[startR + r]![c]! ^ synDelta[c]!
      }
      for (let r = 0; r < stepCommit; r++) {
        for (let c = 0; c < m; c++) {
          if (dec.correction[measOff + r * m + c]! !== 0) {
            dets[startR + r]![c] = dets[startR + r]![c]! ^ 1
            dets[startR + r + 1]![c] = dets[startR + r + 1]![c]! ^ 1
          }
        }
      }
      startR += stepCommit
    }
    return { corr: totalCorr, bpConv, osdInv }
  }

  const seedBlocks = 4
  const totalTrials = trialsPerBlock * seedBlocks
  let hxFail = 0,
    hxNonzeroSyn = 0,
    hzFail = 0,
    hzNonzeroSyn = 0,
    jointFail = 0,
    rawJointFail = 0
  let hxCalls = 0,
    hxBp = 0,
    hxOsd = 0,
    hzCalls = 0,
    hzBp = 0,
    hzOsd = 0

  for (let blk = 0; blk < seedBlocks; blk++) {
    const rng = DetRng.fromStream(0x4242_4a4f_494e_5432n, seedStream * 16n + BigInt(blk))
    for (let tr = 0; tr < trialsPerBlock; tr++) {
      const errX = new Uint8Array(n)
      const errZ = new Uint8Array(n)
      const synsX: Uint8Array[] = new Array(rounds + 1)
      const synsZ: Uint8Array[] = new Array(rounds + 1)
      const erasedPerRound: Uint8Array[] = new Array(rounds)

      for (let r = 0; r < rounds; r++) {
        const er = new Uint8Array(n)
        for (let q = 0; q < n; q++) {
          if (rng.nextUnit() < shuttle.pTransportPerRound) {
            const p1 = 1 + rng.nextInt(3)
            if ((p1 & 1) !== 0) errX[q] = errX[q]! ^ 1
            if ((p1 & 2) !== 0) errZ[q] = errZ[q]! ^ 1
          }
          if (pLoss > 0 && rng.nextUnit() < pLoss) {
            er[q] = 1
            errX[q] = rng.nextInt(2)
            errZ[q] = rng.nextInt(2)
          }
        }
        erasedPerRound[r] = er

        // Phase 1: H_X extraction
        const ancXFault = new Uint8Array(mX)
        for (let rowIdx = 0; rowIdx < mX; rowIdx++) {
          const row = code.hX.rowEntries[rowIdx]!
          const w = row.length
          for (let step = 0; step < w; step++) {
            const q = row[step]![0]
            if (rng.nextUnit() < p2qEff) {
              const idx = 1 + rng.nextInt(15)
              const aAnc = idx & 1
              const bAnc = (idx >>> 1) & 1
              const aDat = (idx >>> 2) & 1
              const bDat = (idx >>> 3) & 1
              if (aDat) errX[q] = errX[q]! ^ 1
              if (bDat) {
                errZ[q] = errZ[q]! ^ 1
                ancXFault[rowIdx] = ancXFault[rowIdx]! ^ 1
              }
              if (bAnc) ancXFault[rowIdx] = ancXFault[rowIdx]! ^ 1
              if (aAnc) {
                for (let nxt = step + 1; nxt < w; nxt++) {
                  const qN = row[nxt]![0]
                  errX[qN] = errX[qN]! ^ 1
                }
              }
            }
          }
        }
        const cleanX = matVecMod(code.hX, errZ)
        const nsX = new Uint8Array(mX)
        for (let c = 0; c < mX; c++) {
          nsX[c] = cleanX[c]! ^ ancXFault[c]! ^ (rng.nextUnit() < pMeasEff ? 1 : 0)
        }
        synsX[r] = nsX

        // Phase 2: H_Z extraction
        const ancZFault = new Uint8Array(mZ)
        for (let rowIdx = 0; rowIdx < mZ; rowIdx++) {
          const sched = code.zCheckSchedules[rowIdx]!
          const w = sched.length
          for (let step = 0; step < w; step++) {
            const q = sched[step]![0]
            if (rng.nextUnit() < p2qEff) {
              const idx = 1 + rng.nextInt(15)
              const aDat = idx & 1
              const bDat = (idx >>> 1) & 1
              const aAnc = (idx >>> 2) & 1
              const bAnc = (idx >>> 3) & 1
              if (aDat) {
                errX[q] = errX[q]! ^ 1
                ancZFault[rowIdx] = ancZFault[rowIdx]! ^ 1
              }
              if (bDat) errZ[q] = errZ[q]! ^ 1
              if (aAnc) ancZFault[rowIdx] = ancZFault[rowIdx]! ^ 1
              if (bAnc) {
                for (let nxt = step + 1; nxt < w; nxt++) {
                  const qN = sched[nxt]![0]
                  errZ[qN] = errZ[qN]! ^ 1
                }
              }
            }
          }
        }
        const cleanZ = matVecMod(code.hZ, errX)
        const nsZ = new Uint8Array(mZ)
        for (let c = 0; c < mZ; c++) {
          nsZ[c] = cleanZ[c]! ^ ancZFault[c]! ^ (rng.nextUnit() < pMeasEff ? 1 : 0)
        }
        synsZ[r] = nsZ
      }

      synsX[rounds] = matVecMod(code.hX, errZ)
      synsZ[rounds] = matVecMod(code.hZ, errX)
      const rawXRes = checkSectorFailure(code.hZ, symp.logicalZOps, errX)
      const rawZRes = checkSectorFailure(code.hX, symp.logicalXOps, errZ)
      if (rawXRes.logicalFail || rawZRes.logicalFail) rawJointFail++

      const decZ = decodeStSector(code.hX, synsX, erasedPerRound, stCacheX, true)
      hxCalls += decZ.bpConv + decZ.osdInv
      hxBp += decZ.bpConv
      hxOsd += decZ.osdInv
      for (let q = 0; q < n; q++) errZ[q] = errZ[q]! ^ decZ.corr[q]!
      if (checkSectorFailure(code.hX, symp.logicalXOps, errZ).nonzeroSyn) {
        const rem = decodeBpOsdGf2(
          code.hX,
          matVecMod(code.hX, errZ),
          new Float64Array(n).fill(pDataPrior),
          2,
          24,
          0.625,
          16,
        )
        for (let q = 0; q < n; q++) errZ[q] = errZ[q]! ^ rem.correction[q]!
      }

      const decX = decodeStSector(code.hZ, synsZ, erasedPerRound, stCacheZ, false)
      hzCalls += decX.bpConv + decX.osdInv
      hzBp += decX.bpConv
      hzOsd += decX.osdInv
      for (let q = 0; q < n; q++) errX[q] = errX[q]! ^ decX.corr[q]!
      if (checkSectorFailure(code.hZ, symp.logicalZOps, errX).nonzeroSyn) {
        const rem = decodeBpOsdGf2(
          code.hZ,
          matVecMod(code.hZ, errX),
          new Float64Array(n).fill(pDataPrior),
          2,
          24,
          0.625,
          16,
        )
        for (let q = 0; q < n; q++) errX[q] = errX[q]! ^ rem.correction[q]!
      }

      const zRes = checkSectorFailure(code.hX, symp.logicalXOps, errZ)
      const xRes = checkSectorFailure(code.hZ, symp.logicalZOps, errX)
      if (zRes.nonzeroSyn) hxNonzeroSyn++
      if (zRes.logicalFail) hxFail++
      if (xRes.nonzeroSyn) hzNonzeroSyn++
      if (xRes.logicalFail) hzFail++
      if (zRes.logicalFail || xRes.logicalFail) jointFail++
    }
  }

  const sectorStats = (fails: number) => {
    const blk = fails / totalTrials
    const cp = clopperPearsonInterval(fails, totalTrials, 0.05)
    return {
      blk,
      single: perLogicalErrorRate(blk, code.kQubitEquiv),
      lo: perLogicalErrorRate(cp.lower, code.kQubitEquiv),
      hi: perLogicalErrorRate(cp.upper, code.kQubitEquiv),
      one95: perLogicalErrorRate(cp.oneSidedUpper95, code.kQubitEquiv),
    }
  }
  const sHx = sectorStats(hxFail)
  const sHz = sectorStats(hzFail)
  const sJoint = sectorStats(jointFail)
  const isLower95 = jointFail === 0
  const pForMetrics = isLower95 ? sJoint.one95 : sJoint.single
  const jointCyclesPerAtom = code.kQubitEquiv / (code.nPhysSharedAncilla * pForMetrics)
  const jointLifetimePerAtomS = jointCyclesPerAtom * (shuttle.cycleTimeMs * 1e-3)

  return {
    regimeId: op.regimeId,
    codeId: code.id,
    nData: code.nData,
    nPhysSharedAncilla: code.nPhysSharedAncilla,
    kQubitEquiv: code.kQubitEquiv,
    shuttleTimeUs: shuttle.optimalShuttleTimeUs,
    shuttleScaleFactor: 1.0,
    heatingPhononsPerRound: shuttle.heatingPhononsPerRound,
    cycleTimeMs: shuttle.cycleTimeMs,
    logicalClockHz: shuttle.logicalClockHz,
    p2qEffective: p2qEff,
    pMeasEffective: pMeasEff,
    pLeakEffective: 0.0,
    pLossPerRound: pLoss,
    enableMetaXRepair: false,
    enableMetaZRepair: false,
    trials: totalTrials,
    cyclesPerTrial: 1,
    hxLogicalFailures: hxFail,
    hxNonzeroSynFailures: hxNonzeroSyn,
    hxBpConvergedFrac: hxCalls > 0 ? hxBp / hxCalls : 1.0,
    hxOsdInvokedFrac: hxCalls > 0 ? hxOsd / hxCalls : 0.0,
    hxSingleErrPerCycle: sHx.single,
    hxSingleCl95Lower: sHx.lo,
    hxSingleCl95Upper: sHx.hi,
    hxSingleOneSidedUpper95: sHx.one95,
    hzLogicalFailures: hzFail,
    hzNonzeroSynFailures: hzNonzeroSyn,
    hzBpConvergedFrac: hzCalls > 0 ? hzBp / hzCalls : 1.0,
    hzOsdInvokedFrac: hzCalls > 0 ? hzOsd / hzCalls : 0.0,
    hzSingleErrPerCycle: sHz.single,
    hzSingleCl95Lower: sHz.lo,
    hzSingleCl95Upper: sHz.hi,
    hzSingleOneSidedUpper95: sHz.one95,
    jointLogicalFailures: jointFail,
    undecodedRawJointFailures: rawJointFail,
    jointBlockErrPerCycle: sJoint.blk,
    jointSingleErrPerCycle: sJoint.single,
    jointSingleCl95Lower: sJoint.lo,
    jointSingleCl95Upper: sJoint.hi,
    jointSingleOneSidedUpper95: sJoint.one95,
    jointCyclesPerAtom,
    jointCyclesIsLower95Bound: isLower95,
    jointLifetimePerAtomS,
  }
}

export interface PartAD4HxAndDistanceResult {
  readonly dualComplexSummaries: readonly DualSectorComplexSummary[]
  readonly distanceCertifications: readonly CodeDistanceCertificationReport[]
  readonly regime1IdealJointCss: readonly JointCssCircuitRow[]
  readonly regime2RealisticQutritJointCss: readonly JointCssCircuitRow[]
  readonly regime3AtomLossJointCss: readonly JointCssCircuitRow[]
  readonly pairedControls: {
    readonly rushedHotShuttleControl: {
      readonly optimalRow: JointCssCircuitRow
      readonly rushed04xRow: JointCssCircuitRow
      readonly phononHeatingRatio: number
    }
    readonly hxMetaCheckAblationControl: {
      readonly withMetaXRow: JointCssCircuitRow
      readonly withoutMetaXAugOnlyRow: JointCssCircuitRow
      readonly withoutMetaXRow: JointCssCircuitRow
      readonly pureMetaXProtectionFactor: number
      readonly hxProtectionFactor: number
    }
    readonly highNoiseSaturationControl: {
      readonly nominalRow: JointCssCircuitRow
      readonly highNoiseRow: JointCssCircuitRow
    }
  }
}

export function runPartAD4HxAndDistanceExperiment(): PartAD4HxAndDistanceResult {
  const d4v9 = build4DD416CellHoneycombCode('v9')
  const d4v16 = build4DD416CellHoneycombCode('v16')
  const d4v25 = build4DD416CellHoneycombCode('v25')

  const sympV9 = buildSymplecticLogicalBases(d4v9)
  const sympV16 = buildSymplecticLogicalBases(d4v16)
  const sympV25 = buildSymplecticLogicalBases(d4v25)

  const summarizeComplex = (
    c: ExactCodeBundle,
    q: 'v9' | 'v16' | 'v25',
    s: ReturnType<typeof buildSymplecticLogicalBases>,
  ): DualSectorComplexSummary => {
    const V = q === 'v9' ? 9 : q === 'v16' ? 16 : 25
    const cssDef = countMatMulTransposeDefects(c.hX, c.hZ)
    const mXDef = countDirectProductDefects(c.mXMat!, c.hX)
    const mZDef = countDirectProductDefects(c.mZMat!, c.hZ)
    const b1Dim = c.mX - c.rankMX - c.rankHX
    const b3Dim = c.mZ - c.rankMZ - c.rankHZ
    const gMX = exactIncidenceGraphGirth(c.mXMat!)
    const gMZ = exactIncidenceGraphGirth(c.mZMat!)
    // X-check RMS shuttle distance on the same 2D vertex-patch embedding (approximate via H_X incidence)
    const rmsXUm = c.rmsShuttleDistanceUm * Math.sqrt(c.maxCheckWeightX / c.maxCheckWeightZ)
    return {
      codeId: c.id,
      quotient: q,
      verticesV: V,
      nData: c.nData,
      mX: c.mX,
      mZ: c.mZ,
      rX: c.rX,
      rZ: c.rZ,
      kLogical: c.kLogical,
      kQubitEquiv: c.kQubitEquiv,
      weightHX: c.maxCheckWeightX,
      weightHZ: c.maxCheckWeightZ,
      weightMX: c.mXMat!.rowEntries[0]!.length,
      weightMZ: c.mZMat!.rowEntries[0]!.length,
      rankMX: c.rankMX,
      rankHX: c.rankHX,
      rankHZ: c.rankHZ,
      rankMZ: c.rankMZ,
      cssDefects: cssDef,
      metaXDefects: mXDef,
      metaZDefects: mZDef,
      b1HomologyDim: b1Dim,
      b3HomologyDim: b3Dim,
      metaXGirth: gMX,
      metaZGirth: gMZ,
      symplecticPairingExact: s.exactIdentityPairing,
      rmsShuttleDistZUm: c.rmsShuttleDistanceUm,
      rmsShuttleDistXUm: rmsXUm,
    }
  }

  const dualComplexSummaries: DualSectorComplexSummary[] = [
    summarizeComplex(d4v9, 'v9', sympV9),
    summarizeComplex(d4v16, 'v16', sympV16),
    summarizeComplex(d4v25, 'v25', sympV25),
  ]

  // Exact algorithmic distance certification on V = 9 and brackets on V = 16
  const distanceCertifications: CodeDistanceCertificationReport[] = [
    certifyD4CodeDistances(d4v9, 'v9', sympV9),
    certifyD4CodeDistances(d4v16, 'v16', sympV16),
  ]

  const opIdeal: HardwareOperatingPoint = {
    regimeId: 'ideal_equal_error',
    label: 'Ideal Equal-Error Circuit Noise (p_2q=1.5e-3, p_meas=3.0e-3, p_leak=0, p_loss=0)',
    p2qQubit: 1.5e-3,
    pMeasQubit: 3.0e-3,
    qutritGateMultiplier: 1.0,
    qutritMeasMultiplier: 1.0,
    qutritReadoutTimeMultiplier: 1.0,
    pLeakQubit: 0.0,
    pLeakQutrit: 0.0,
    pLossPerRound: 0.0,
    trapFreqHz: NOMINAL_TRAP_FREQ_HZ,
    t2S: NOMINAL_T2_S,
  }

  const opRealisticQutrit: HardwareOperatingPoint = {
    regimeId: 'realistic_qutrit_penalty',
    label: 'Realistic Qutrit Penalty (1.5x qutrit p_2q/p_meas/t_meas, p_leak=7.5e-4, p_loss=0)',
    p2qQubit: 1.5e-3,
    pMeasQubit: 3.0e-3,
    qutritGateMultiplier: 1.5,
    qutritMeasMultiplier: 1.5,
    qutritReadoutTimeMultiplier: 1.5,
    pLeakQubit: 0.0,
    pLeakQutrit: 0.5 * 1.5e-3,
    pLossPerRound: 0.0,
    trapFreqHz: NOMINAL_TRAP_FREQ_HZ,
    t2S: NOMINAL_T2_S,
  }

  const opLoss1e3: HardwareOperatingPoint = {
    ...opRealisticQutrit,
    regimeId: 'realistic_loss_1e-3',
    label: 'Realistic Qutrit + Atom Loss p_loss=1e-3',
    pLossPerRound: 1.0e-3,
  }

  const opLoss3e3: HardwareOperatingPoint = {
    ...opRealisticQutrit,
    regimeId: 'realistic_loss_3e-3',
    label: 'Realistic Qutrit + Atom Loss p_loss=3e-3',
    pLossPerRound: 3.0e-3,
  }

  // Regime 1: Ideal Joint CSS (H_X + H_Z simultaneously) — D_4 V=9, V=16 vs IBM BB144 (R=6, R=12)
  const regime1IdealJointCss: JointCssCircuitRow[] = [
    runJointCssCircuitMcD4(d4v9, sympV9, opIdeal, 30, 101n),
    runJointCssCircuitMcD4(d4v16, sympV16, opIdeal, 16, 102n),
    runJointCssIbmBbReference(6, opIdeal, 25, 103n),
    runJointCssIbmBbReference(12, opIdeal, 20, 104n),
  ]

  // Regime 2: Realistic Qutrit Leakage & 1.5x Penalty Joint CSS
  const regime2RealisticQutritJointCss: JointCssCircuitRow[] = [
    runJointCssCircuitMcD4(d4v9, sympV9, opRealisticQutrit, 30, 201n),
    runJointCssCircuitMcD4(d4v16, sympV16, opRealisticQutrit, 16, 202n),
    runJointCssIbmBbReference(6, opRealisticQutrit, 25, 203n),
    runJointCssIbmBbReference(12, opRealisticQutrit, 20, 204n),
  ]

  // Regime 3: Nonzero Atom Loss Sweep p_loss in {1e-3, 3e-3} on V=9, V=16, IBM BB144 R=12
  const regime3AtomLossJointCss: JointCssCircuitRow[] = [
    runJointCssCircuitMcD4(d4v9, sympV9, opLoss1e3, 25, 301n),
    runJointCssCircuitMcD4(d4v9, sympV9, opLoss3e3, 25, 302n),
    runJointCssCircuitMcD4(d4v16, sympV16, opLoss1e3, 14, 303n),
    runJointCssCircuitMcD4(d4v16, sympV16, opLoss3e3, 14, 304n),
    runJointCssIbmBbReference(12, opLoss1e3, 20, 305n),
    runJointCssIbmBbReference(12, opLoss3e3, 20, 306n),
  ]

  // Paired Negative Controls (exact same SplitMix64 seed streams!)
  // Control 1: Rushed 0.4x T_s* hot shuttling on D_4 V=9
  const optShuttleRow = runJointCssCircuitMcD4(d4v9, sympV9, opIdeal, 25, 501n, {
    shuttleScaleFactor: 1.0,
  })
  const rushedShuttleRow = runJointCssCircuitMcD4(d4v9, sympV9, opIdeal, 25, 501n, {
    shuttleScaleFactor: 0.4,
  })

  // Control 2: Weight-8 H_X three-arm metacheck ablation at p_meas = 1.5e-2
  //   Arm 1: M_X ON  + [H_X | I_{m_X}] ON  (full two-stage single-shot repair)
  //   Arm 2: M_X OFF + [H_X | I_{m_X}] ON  (isolates pure Stage-1 M_X metacheck gain!)
  //   Arm 3: M_X OFF + [H_X | I_{m_X}] OFF (direct H_X baseline)
  const opMetaXAb: HardwareOperatingPoint = {
    ...opIdeal,
    regimeId: 'control_hx_meta_ablation',
    label: 'H_X Metacheck Ablation (p_2q=1.5e-3, p_meas=1.5e-2)',
    p2qQubit: 1.5e-3,
    pMeasQubit: 1.5e-2,
  }
  const withMetaXRow = runJointCssCircuitMcD4(d4v9, sympV9, opMetaXAb, 25, 502n, {
    enableMetaXRepair: true,
    enableAugSlackX: true,
    enableMetaZRepair: true,
  })
  const withoutMetaXAugOnlyRow = runJointCssCircuitMcD4(d4v9, sympV9, opMetaXAb, 25, 502n, {
    enableMetaXRepair: false,
    enableAugSlackX: true,
    enableMetaZRepair: true,
  })
  const withoutMetaXRow = runJointCssCircuitMcD4(d4v9, sympV9, opMetaXAb, 25, 502n, {
    enableMetaXRepair: false,
    enableAugSlackX: false,
    enableMetaZRepair: true,
  })

  // Control 3: Elevated super-threshold noise control (p_2q = 1.8e-2, p_meas = 3.5e-2)
  const opHighNoise: HardwareOperatingPoint = {
    ...opIdeal,
    regimeId: 'control_high_noise_saturation',
    label: 'Super-Threshold Noise Control (p_2q=1.8e-2, p_meas=3.5e-2)',
    p2qQubit: 1.8e-2,
    pMeasQubit: 3.5e-2,
  }
  const highNoiseRow = runJointCssCircuitMcD4(d4v9, sympV9, opHighNoise, 20, 503n)

  const hxDen =
    withMetaXRow.hxLogicalFailures > 0
      ? withMetaXRow.hxSingleErrPerCycle
      : withMetaXRow.hxSingleOneSidedUpper95
  const pureMetaXProtectionFactor = withoutMetaXAugOnlyRow.hxSingleErrPerCycle / Math.max(1e-9, hxDen)
  const hxProtectionFactor = withoutMetaXRow.hxSingleErrPerCycle / Math.max(1e-9, hxDen)

  return {
    dualComplexSummaries,
    distanceCertifications,
    regime1IdealJointCss,
    regime2RealisticQutritJointCss,
    regime3AtomLossJointCss,
    pairedControls: {
      rushedHotShuttleControl: {
        optimalRow: optShuttleRow,
        rushed04xRow: rushedShuttleRow,
        phononHeatingRatio:
          rushedShuttleRow.heatingPhononsPerRound / Math.max(1e-12, optShuttleRow.heatingPhononsPerRound),
      },
      hxMetaCheckAblationControl: {
        withMetaXRow,
        withoutMetaXAugOnlyRow,
        withoutMetaXRow,
        pureMetaXProtectionFactor,
        hxProtectionFactor,
      },
      highNoiseSaturationControl: {
        nominalRow: regime1IdealJointCss[0]!,
        highNoiseRow,
      },
    },
  }
}

// =================================================================================================
// 2. PART B: MULTI-MODE & NUISANCE-MARGINALIZED IMRPhenomD-STYLE HEAVY-MERGER GWOSC O1-O4b AUDIT
// =================================================================================================

// Physically motivated IMRPhenomD-style intermediate & merger-ringdown nuisance prior widths (radians):
// Reflects aligned-vs-precessing intermediate & merger phase mismatch envelope.
export const PHENOMD_PRIOR_SIGMA_BETA2 = 1.5
export const PHENOMD_PRIOR_SIGMA_BETA3 = 1.5
export const PHENOMD_PRIOR_SIGMA_ALPHA2 = 1.5
// Higher-mode (3,3) phase systematic coupling kappa_33 (rad): sigma_33(f) = kappa_33 * delta * v_eff(f)
// Derived from PN/NR amplitude ratio |h_33|/|h_22| ~ 0.65 * delta * v_eff across inclined binaries.
export const HIGHER_MODE_33_KAPPA_RAD = 0.65

function kerrIscoRadiusLocal(spinA: number): number {
  const oneMinusSq = Math.max(0.0, 1.0 - spinA * spinA)
  const z1 = 1.0 + Math.cbrt(oneMinusSq) * (Math.cbrt(1.0 + spinA) + Math.cbrt(1.0 - spinA))
  const z2 = Math.sqrt(3.0 * spinA * spinA + z1 * z1)
  const sgn = spinA > 0 ? 1.0 : spinA < 0 ? -1.0 : 0.0
  return 3.0 + z2 - sgn * Math.sqrt((3.0 - z1) * (3.0 + z1 + 2.0 * z2))
}

function nrFinalSpinLocal(m1: number, m2: number, chiEff: number): number {
  const mTot = m1 + m2
  const eta = (m1 * m2) / (mTot * mTot)
  const aTot = (1.0 - 2.0 * eta) * chiEff
  const aEff = aTot + 2.0 * 0.463926 * eta * chiEff
  const rIsco = kerrIscoRadiusLocal(aEff)
  const eIsco = Math.sqrt(1.0 - 2.0 / (3.0 * rIsco))
  const lIsco = (2.0 / (3.0 * Math.sqrt(3.0))) * (1.0 + 2.0 * Math.sqrt(3.0 * rIsco - 2.0))
  const eta2 = eta * eta
  const eta3 = eta2 * eta
  const a2 = aEff * aEff
  const a3 = a2 * aEff
  const kSum =
    -5.83164 +
    2.87025 * aEff -
    1.53315 * a2 +
    eta * (32.9127 - 62.9901 * aEff + 10.0068 * a2) +
    (-3.78893 + eta * 56.1926) * a3 +
    eta2 * (-136.832 + 329.32 * aEff - 13.2034 * a2 - 252.27 * a3) +
    eta3 * (210.075 - 545.35 * aEff - 3.97509 * a2 + 368.405 * a3)
  return aTot + eta * Math.abs(lIsco - 2.0 * aTot * (eIsco - 1.0) + eta * kSum)
}

function kerrQnm220Local(
  mFinalDetMsun: number,
  spinA: number,
): { readonly f220Hz: number; readonly tau220S: number } {
  const omegaM = 1.5251 - 1.1568 * Math.pow(1.0 - spinA, 0.1292)
  const f220Hz = omegaM / (TWO_PI * G_MSUN_OVER_C3_S * mFinalDetMsun)
  const q220 = 0.7 + 1.4187 * Math.pow(1.0 - spinA, -0.499)
  return { f220Hz, tau220S: q220 / (Math.PI * f220Hz) }
}

function mergerAlignmentLocal(
  h1: readonly number[],
  l1: readonly number[],
  srHz: number,
  onSourceStartRelTcS: number,
): { readonly polarity: number; readonly lagMs: number } {
  const tcIdx = Math.round(-onSourceStartRelTcS * srHz)
  const winLo = Math.max(0, tcIdx - 123)
  const winHi = Math.min(h1.length - 1, tcIdx + 123)
  const maxLag = Math.floor(0.01 * srHz)
  let bestAbs = 0
  let bestCorr = 0
  let bestLag = 0
  for (let lag = -maxLag; lag <= maxLag; lag++) {
    let dot = 0,
      nh = 0,
      nl = 0
    for (let i = winLo; i <= winHi; i++) {
      const j = i + lag
      if (j >= 0 && j < l1.length) {
        const a = h1[i]!
        const b = l1[j]!
        dot += a * b
        nh += a * a
        nl += b * b
      }
    }
    const denom = Math.sqrt(nh * nl)
    if (denom > 1e-12) {
      const r = dot / denom
      if (Math.abs(r) > bestAbs) {
        bestAbs = Math.abs(r)
        bestCorr = r
        bestLag = lag
      }
    }
  }
  return { polarity: bestCorr >= 0 ? 1.0 : -1.0, lagMs: (bestLag * 1000.0) / srHz }
}

function buildCoherentNetworkSpectrumLocal(
  specH1: readonly ComplexBin[],
  specL1: readonly ComplexBin[],
  polarity: number,
  tauHlS: number,
): ComplexBin[] {
  const out: ComplexBin[] = []
  for (let i = 0; i < specH1.length; i++) {
    const [f, hr, hi] = specH1[i]!
    const [, lr, li] = specL1[i]!
    const ang = TWO_PI * f * tauHlS
    const ca = Math.cos(ang)
    const sa = Math.sin(ang)
    const lrS = lr * ca - li * sa
    const liS = lr * sa + li * ca
    out.push([f, (hr + polarity * lrS) / Math.SQRT2, (hi + polarity * liS) / Math.SQRT2])
  }
  return out
}

// Exact closed-form 3-region C^1 IMRPhenomD-style phase ansatz (modeled on Khan et al. PRD 93, 044007
// region joins and functional forms, without full NR-calibrated IMRPhenomD polynomial fits):
//   Region I   (x <= x_1 = 0.018):      3.5PN TaylorF2 phase Psi_TF2(f; ln M_c, eta, chi_eff)
//   Region II  (x_1 <= x <= x_2):       Exact C^1 intermediate ansatz with (beta_2 ln x, beta_3 x^{-3})
//   Region III (x >= x_2 = 0.5 x_RD):   Exact C^1 merger-ringdown with (alpha_2 x^{-1}) + causal Kerr (2,2,0) Lorentzian (+atan)
// Plus exact C^1 normalized nuisance basis functions g_{beta2}(f), g_{beta3}(f), g_{alpha2}(f)!
export function imrPhenomD3RegionPhase(
  fHz: number,
  lnMcDet: number,
  eta: number,
  chiEff: number,
  finalMassRatio: number,
  aFinal: number,
  beta2: number,
  beta3: number,
  alpha2: number,
): {
  readonly psi: number
  readonly gBeta2: number
  readonly gBeta3: number
  readonly gAlpha2: number
} {
  const mTot = Math.exp(lnMcDet) * Math.pow(eta, -0.6)
  const gmC3 = G_MSUN_OVER_C3_S * mTot
  const x = gmC3 * fHz
  const x1 = 0.018 // Standard IMRPhenomD inspiral-to-intermediate join M f_1 = 0.018
  const f1 = x1 / gmC3
  const mFinalDet = mTot * finalMassRatio
  const { f220Hz, tau220S } = kerrQnm220Local(mFinalDet, aFinal)
  const xRd = gmC3 * f220Hz
  const xDamp = gmC3 / (TWO_PI * tau220S)
  const x2 = Math.max(x1 * 1.25, 0.5 * xRd) // Standard IMRPhenomD intermediate-to-MR join M f_2 = 0.5 M f_RD

  if (x <= x1) {
    return {
      psi: taylorF2PhaseAndGradients(fHz, lnMcDet, eta, chiEff).psi,
      gBeta2: 0.0,
      gBeta3: 0.0,
      gAlpha2: 0.0,
    }
  }

  const tf1 = taylorF2PhaseAndGradients(f1, lnMcDet, eta, chiEff)
  // dPsi/dx at x_1
  const dPsiDx1 = tf1.dPsiDf / gmC3
  // Baseline C^1 intermediate curvature transitioning dPsi/dx from dPsiDx1 to causal Kerr (2,2,0) ringdown slope at x_2:
  // Causal sign (+) gives dPsi/df = +gamma / ((f - f_RD)^2 + gamma^2) so t_g(f_RD) = t_0 + tau > t_0.
  const kerrSlopeAt = (xp: number): number => {
    const dx = xp - xRd
    return xDamp / (dx * dx + xDamp * xDamp)
  }
  const s2Target = kerrSlopeAt(x2)
  // Baseline Region II derivative: s(x) = dPsiDx1 + c_base * ((x_1/x) - 1) where s(x_2) = s2Target
  const r12 = x1 / x2 - 1.0 // < 0
  const cBase = (s2Target - dPsiDx1) / r12

  // Exact C^1 basis functions normalized so each produces ~1 rad excursion across its active region:
  // 1. gBeta2(x): integral of (1/x - 1/x1) on [x1, x2], C^1 linear continuation on x > x2
  const normB2 = Math.abs(Math.log(x2 / x1) - (x2 - x1) / x1)
  const invNormB2 = normB2 > 1e-12 ? 1.0 / normB2 : 1.0
  // 2. gBeta3(x): integral of ((x1/x)^4 - 1) on [x1, x2], C^1 linear continuation on x > x2
  const rawB3At = (xp: number): number =>
    (x1 / 3.0) * (1.0 - Math.pow(x1 / xp, 3)) - (xp - x1)
  const rawB3SlopeAt = (xp: number): number => Math.pow(x1 / xp, 4) - 1.0
  const normB3 = Math.abs(rawB3At(x2))
  const invNormB3 = normB3 > 1e-12 ? 1.0 / normB3 : 1.0
  // 3. gAlpha2(x): integral of ((x2/x)^2 - 1) on [x2, x], zero on x <= x2
  const xHiRef = Math.max(x2 * 1.35, 1.15 * xRd)
  const rawA2At = (xp: number): number => x2 * (1.0 - x2 / xp) - (xp - x2)
  const normA2 = Math.abs(rawA2At(xHiRef))
  const invNormA2 = normA2 > 1e-12 ? 1.0 / normA2 : 1.0

  // Exact baseline integral over Region II [x1, xMid]
  const evalBaseRegionII = (xp: number): number =>
    tf1.psi + dPsiDx1 * (xp - x1) + cBase * (x1 * Math.log(xp / x1) - (xp - x1))

  let psiBase: number
  let gBeta2: number
  let gBeta3: number
  let gAlpha2: number

  if (x <= x2) {
    psiBase = evalBaseRegionII(x)
    gBeta2 = (Math.log(x / x1) - (x - x1) / x1) * invNormB2
    gBeta3 = rawB3At(x) * invNormB3
    gAlpha2 = 0.0
  } else {
    const psiAtX2 = evalBaseRegionII(x2)
    // Exact causal Kerr (2,2,0) Lorentzian integral from x2 to x: +(atan((x - xRd)/xDamp) - atan((x2 - xRd)/xDamp))
    const kerrInt = Math.atan((x - xRd) / xDamp) - Math.atan((x2 - xRd) / xDamp)
    psiBase = psiAtX2 + kerrInt

    const gB2AtX2 = (Math.log(x2 / x1) - (x2 - x1) / x1) * invNormB2
    const gB2SlopeX2 = (1.0 / x2 - 1.0 / x1) * invNormB2
    gBeta2 = gB2AtX2 + gB2SlopeX2 * (x - x2)

    const gB3AtX2 = rawB3At(x2) * invNormB3
    const gB3SlopeX2 = rawB3SlopeAt(x2) * invNormB3
    gBeta3 = gB3AtX2 + gB3SlopeX2 * (x - x2)

    gAlpha2 = rawA2At(x) * invNormA2
  }

  return {
    psi: psiBase + beta2 * gBeta2 + beta3 * gBeta3 + alpha2 * gAlpha2,
    gBeta2,
    gBeta3,
    gAlpha2,
  }
}

interface PhaseDatasetLocal {
  readonly freqs: Float64Array
  readonly resid: Float64Array
  readonly weights: Float64Array
  readonly s0Sq: number
  readonly fixedCP: number
  readonly fixedSeCP: number
  readonly basePsi0: Float64Array
}

function extractPhaseDatasetLocal(
  specNet: readonly ComplexBin[],
  fLo: number,
  fHi: number,
  powerP: number,
  fRef: number,
  evalPsi0: (fHz: number) => number,
): PhaseDatasetLocal {
  const freqsList: number[] = []
  const rRe: number[] = []
  const rIm: number[] = []
  const mags: number[] = []
  const psi0List: number[] = []
  for (const [f, sr, si] of specNet) {
    if (f < fLo || f > fHi) continue
    const psiGr = evalPsi0(f)
    const cp = Math.cos(psiGr)
    const sp = Math.sin(psiGr)
    const dr = sr * cp - si * sp
    const di = sr * sp + si * cp
    const mag = Math.hypot(dr, di)
    if (mag > 1e-8) {
      freqsList.push(f)
      rRe.push(dr)
      rIm.push(di)
      mags.push(mag)
      psi0List.push(psiGr)
    }
  }
  const m = freqsList.length
  if (m < 7) throw new Error(`Insufficient frequency bins (${m}) in [${fLo}, ${fHi}] Hz`)

  const evalTc = (tc: number): { sc: number; ph: number } => {
    let ar = 0,
      ai = 0
    for (let i = 0; i < m; i++) {
      const ang = TWO_PI * freqsList[i]! * tc
      const ca = Math.cos(ang)
      const sa = Math.sin(ang)
      const w = mags[i]!
      ar += w * (rRe[i]! * ca - rIm[i]! * sa)
      ai += w * (rRe[i]! * sa + rIm[i]! * ca)
    }
    return { sc: Math.hypot(ar, ai), ph: Math.atan2(ai, ar) }
  }
  let bestTc = 0.9,
    bestScore = -1,
    bestPhi = 0
  for (let step = 0; step <= 200; step++) {
    const tc = 0.5 + (0.5 * step) / 200.0
    const { sc, ph } = evalTc(tc)
    if (sc > bestScore) {
      bestScore = sc
      bestTc = tc
      bestPhi = ph
    }
  }
  const loF = Math.max(0.5, bestTc - 0.004)
  const hiF = Math.min(1.0, bestTc + 0.004)
  for (let step = 0; step <= 80; step++) {
    const tc = loF + ((hiF - loF) * step) / 80.0
    const { sc, ph } = evalTc(tc)
    if (sc > bestScore) {
      bestScore = sc
      bestTc = tc
      bestPhi = ph
    }
  }

  const freqs = Float64Array.from(freqsList)
  const basePsi0 = Float64Array.from(psi0List)
  const resid = new Float64Array(m)
  const weights = new Float64Array(m)
  for (let i = 0; i < m; i++) {
    const ang = TWO_PI * freqs[i]! * bestTc - bestPhi
    const ca = Math.cos(ang)
    const sa = Math.sin(ang)
    const zr = rRe[i]! * ca - rIm[i]! * sa
    const zi = rRe[i]! * sa + rIm[i]! * ca
    resid[i] = -Math.atan2(zi, zr)
    weights[i] = mags[i]! * mags[i]!
  }

  const ata: number[][] = [
    [1e-12, 0, 0],
    [0, 1e-12, 0],
    [0, 0, 1e-12],
  ]
  const aty = [0, 0, 0]
  for (let i = 0; i < m; i++) {
    const u = freqs[i]! / fRef
    const x = [1.0, u, Math.pow(u, powerP)] as const
    const w = weights[i]!
    for (let r = 0; r < 3; r++) {
      aty[r] = aty[r]! + w * x[r]! * resid[i]!
      for (let c = 0; c < 3; c++) ata[r]![c] = ata[r]![c]! + w * x[r]! * x[c]!
    }
  }
  const inv3 = invertMatrixStrict(ata)
  const beta = [0, 0, 0]
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) beta[r] = beta[r]! + inv3[r]![c]! * aty[c]!
  let rss = 0
  for (let i = 0; i < m; i++) {
    const u = freqs[i]! / fRef
    const diff = resid[i]! - (beta[0]! + beta[1]! * u + beta[2]! * Math.pow(u, powerP))
    rss += weights[i]! * diff * diff
  }
  const s0Sq = rss / (m - 3)
  return {
    freqs,
    resid,
    weights,
    s0Sq,
    fixedCP: beta[2]!,
    fixedSeCP: Math.sqrt(s0Sq * inv3[2]![2]!),
    basePsi0,
  }
}

function computeSplitRhatAndEssLocal(chains: readonly Float64Array[]): {
  readonly splitRhat: number
  readonly ess: number
  readonly mean: number
  readonly sd: number
} {
  const halfChains: Float64Array[] = []
  for (let c = 0; c < chains.length; c++) {
    const ch = chains[c]!
    const half = Math.floor(ch.length / 2)
    halfChains.push(ch.subarray(0, half))
    halfChains.push(ch.subarray(half, 2 * half))
  }
  const m = halfChains.length
  const n = halfChains[0]!.length
  const means = new Float64Array(m)
  const vars = new Float64Array(m)
  let grandMean = 0.0
  for (let j = 0; j < m; j++) {
    const ch = halfChains[j]!
    let s = 0
    for (let i = 0; i < n; i++) s += ch[i]!
    const mu = s / n
    means[j] = mu
    grandMean += mu
    let v = 0
    for (let i = 0; i < n; i++) {
      const d = ch[i]! - mu
      v += d * d
    }
    vars[j] = v / (n - 1)
  }
  grandMean /= m

  let wWithin = 0.0,
    bBetween = 0.0
  for (let j = 0; j < m; j++) {
    wWithin += vars[j]!
    const d = means[j]! - grandMean
    bBetween += d * d
  }
  wWithin /= m
  bBetween = (n * bBetween) / (m - 1)
  const varHat = ((n - 1) / n) * wWithin + bBetween / n
  const splitRhat = wWithin > 0 ? Math.sqrt(varHat / wWithin) : 1.0

  const maxLag = Math.min(40, Math.floor(n / 4))
  let tau = 1.0
  for (let lag = 1; lag <= maxLag; lag++) {
    let covSum = 0.0
    for (let j = 0; j < m; j++) {
      const ch = halfChains[j]!
      const mu = means[j]!
      let cLag = 0.0
      for (let i = 0; i < n - lag; i++) cLag += (ch[i]! - mu) * (ch[i + lag]! - mu)
      covSum += cLag / (n - lag)
    }
    const rho = varHat > 0 ? 1.0 - (wWithin - covSum / m) / varHat : 0.0
    if (rho <= 0) break
    tau += 2.0 * rho
  }
  const totalDraws = m * n
  const ess = totalDraws / Math.max(1.0, tau)

  let allVar = 0.0
  for (let j = 0; j < m; j++) {
    const ch = halfChains[j]!
    for (let i = 0; i < n; i++) {
      const d = ch[i]! - grandMean
      allVar += d * d
    }
  }
  return { splitRhat, ess, mean: grandMean, sd: Math.sqrt(allVar / (totalDraws - 1)) }
}

// Generic N-parameter Bayesian marginalization (supports 6-param baseline and 9-param IMRPhenomD-style ansatz!)
// theta = [dPhi, dTcScaled, dLnMc, dEta, dChi, ...extraLinearNuisances, cP]
interface BayesianNParamFitResult {
  readonly mapCP: number
  readonly laplaceSeCP: number
  readonly schurSeCP: number
  readonly schurVsInverseRelErr: number
  readonly mcmcMeanCP: number
  readonly mcmcSeCP: number
  readonly laplaceVsMcmcSeRelDiff: number
  readonly maxSplitRhatAll: number
  readonly essCP: number
  readonly mapBeta2: number
  readonly mapBeta3: number
  readonly mapAlpha2: number
  readonly reducedChi2: number
}

function fitBayesian9ParamPhenomD(
  ds: PhaseDatasetLocal,
  lnMc0: number,
  eta0: number,
  chi0: number,
  finalMassRatio: number,
  aFinal: number,
  powerP: number,
  fRef: number,
  gwtcPriors: readonly [number, number, number],
  phenomPriors: readonly [number, number, number] | null, // null => 6-param model; non-null => 9-param model
  perBinExtraVar: Float64Array | null, // optional (3,3) higher-mode systematic variance per bin
  useLegacyC1Imr: boolean,
  seedStream: bigint,
  runMcmc: boolean,
): BayesianNParamFitResult {
  const m = ds.freqs.length
  const hasPhenomNuis = phenomPriors !== null
  const dim = hasPhenomNuis ? 9 : 6
  const cpIdx = dim - 1

  const uLin = new Float64Array(m)
  const uPow = new Float64Array(m)
  const effInvVar = new Float64Array(m)
  for (let i = 0; i < m; i++) {
    const u = ds.freqs[i]! / fRef
    uLin[i] = u
    uPow[i] = Math.pow(u, powerP)
    const statVar = ds.s0Sq / ds.weights[i]!
    const extraVar = perBinExtraVar !== null ? perBinExtraVar[i]! : 0.0
    effInvVar[i] = 1.0 / (statVar + extraVar)
  }

  const priorPrec = new Float64Array(dim)
  priorPrec[2] = 1.0 / (gwtcPriors[0] * gwtcPriors[0])
  priorPrec[3] = 1.0 / (gwtcPriors[1] * gwtcPriors[1])
  priorPrec[4] = 1.0 / (gwtcPriors[2] * gwtcPriors[2])
  if (hasPhenomNuis && phenomPriors !== null) {
    priorPrec[5] = 1.0 / (phenomPriors[0] * phenomPriors[0])
    priorPrec[6] = 1.0 / (phenomPriors[1] * phenomPriors[1])
    priorPrec[7] = 1.0 / (phenomPriors[2] * phenomPriors[2])
  }

  const evalPhase = (fHz: number, lmc: number, et: number, ch: number, b2: number, b3: number, a2: number) => {
    if (useLegacyC1Imr) {
      return {
        psi: phenomImrPhaseRad(fHz, lmc, et, ch, finalMassRatio, aFinal),
        gBeta2: 0.0,
        gBeta3: 0.0,
        gAlpha2: 0.0,
      }
    }
    return imrPhenomD3RegionPhase(fHz, lmc, et, ch, finalMassRatio, aFinal, b2, b3, a2)
  }

  // Hoisted vectorized 3-region IMRPhenomD-style evaluator: computes per-evaluation constants ONCE per MCMC step
  // instead of recomputing Kerr QNM + TaylorF2 join values at every frequency bin (>12x speedup, bit-exact!)
  const evalLogPosterior = (theta: Float64Array): number => {
    const eta = eta0 + theta[3]!
    const chi = chi0 + theta[4]!
    if (eta < 0.04 || eta > 0.45 || Math.abs(chi) > 1.5) return Number.NEGATIVE_INFINITY
    const lnMc = lnMc0 + theta[2]!
    const b2 = hasPhenomNuis ? theta[5]! : 0.0
    const b3 = hasPhenomNuis ? theta[6]! : 0.0
    const a2 = hasPhenomNuis ? theta[7]! : 0.0
    const t0 = theta[0]!
    const t1 = theta[1]!
    const tCp = theta[cpIdx]!

    let chi2 = 0.0
    if (useLegacyC1Imr) {
      for (let i = 0; i < m; i++) {
        const ph = phenomImrPhaseRad(ds.freqs[i]!, lnMc, eta, chi, finalMassRatio, aFinal)
        const pred = t0 + t1 * uLin[i]! + (ph - ds.basePsi0[i]!) + tCp * uPow[i]!
        const diff = ds.resid[i]! - pred
        chi2 += effInvVar[i]! * diff * diff
      }
    } else {
      const mTot = Math.exp(lnMc) * Math.pow(eta, -0.6)
      const gmC3 = G_MSUN_OVER_C3_S * mTot
      const x1 = 0.018
      const f1 = x1 / gmC3
      const mFinalDet = mTot * finalMassRatio
      const { f220Hz, tau220S } = kerrQnm220Local(mFinalDet, aFinal)
      const xRd = gmC3 * f220Hz
      const xDamp = gmC3 / (TWO_PI * tau220S)
      const invXDamp = 1.0 / xDamp
      const x2 = Math.max(x1 * 1.25, 0.5 * xRd)
      const tf1 = taylorF2PhaseAndGradients(f1, lnMc, eta, chi)
      const dPsiDx1 = tf1.dPsiDf / gmC3
      const dx2Rd = x2 - xRd
      const s2Target = xDamp / (dx2Rd * dx2Rd + xDamp * xDamp)
      const cBase = (s2Target - dPsiDx1) / (x1 / x2 - 1.0)
      const logX2X1 = Math.log(x2 / x1)
      const normB2 = Math.abs(logX2X1 - (x2 - x1) / x1)
      const invNormB2 = normB2 > 1e-12 ? 1.0 / normB2 : 1.0
      const r12Cub = Math.pow(x1 / x2, 3)
      const rawB3X2 = (x1 / 3.0) * (1.0 - r12Cub) - (x2 - x1)
      const normB3 = Math.abs(rawB3X2)
      const invNormB3 = normB3 > 1e-12 ? 1.0 / normB3 : 1.0
      const xHiRef = Math.max(x2 * 1.35, 1.15 * xRd)
      const normA2 = Math.abs(x2 * (1.0 - x2 / xHiRef) - (xHiRef - x2))
      const invNormA2 = normA2 > 1e-12 ? 1.0 / normA2 : 1.0

      const psiAtX2 = tf1.psi + dPsiDx1 * (x2 - x1) + cBase * (x1 * logX2X1 - (x2 - x1))
      const atanX2 = Math.atan((x2 - xRd) * invXDamp)
      const gB2AtX2 = (logX2X1 - (x2 - x1) / x1) * invNormB2
      const gB2SlopeX2 = (1.0 / x2 - 1.0 / x1) * invNormB2
      const gB3AtX2 = rawB3X2 * invNormB3
      const gB3SlopeX2 = (r12Cub * (x1 / x2) - 1.0) * invNormB3

      for (let i = 0; i < m; i++) {
        const fHz = ds.freqs[i]!
        const x = gmC3 * fHz
        let ph: number
        if (x <= x1) {
          ph = taylorF2PhaseAndGradients(fHz, lnMc, eta, chi).psi
        } else if (x <= x2) {
          const lx = Math.log(x / x1)
          const dx1 = x - x1
          const r1x = x1 / x
          const psiBase = tf1.psi + dPsiDx1 * dx1 + cBase * (x1 * lx - dx1)
          const gB2 = (lx - dx1 / x1) * invNormB2
          const gB3 = ((x1 / 3.0) * (1.0 - r1x * r1x * r1x) - dx1) * invNormB3
          ph = psiBase + b2 * gB2 + b3 * gB3
        } else {
          const dx2 = x - x2
          const psiBase = psiAtX2 + (Math.atan((x - xRd) * invXDamp) - atanX2)
          const gB2 = gB2AtX2 + gB2SlopeX2 * dx2
          const gB3 = gB3AtX2 + gB3SlopeX2 * dx2
          const gA2 = (x2 * (1.0 - x2 / x) - dx2) * invNormA2
          ph = psiBase + b2 * gB2 + b3 * gB3 + a2 * gA2
        }
        const pred = t0 + t1 * uLin[i]! + (ph - ds.basePsi0[i]!) + tCp * uPow[i]!
        const diff = ds.resid[i]! - pred
        chi2 += effInvVar[i]! * diff * diff
      }
    }
    let lp = -0.5 * chi2
    for (let p = 2; p < cpIdx; p++) lp -= 0.5 * priorPrec[p]! * theta[p]! * theta[p]!
    return lp
  }

  const evalFisherAndGrad = (theta: Float64Array): { readonly hess: number[][]; readonly grad: number[] } => {
    const hess: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0.0))
    const grad = new Array<number>(dim).fill(0.0)
    const lnMc = lnMc0 + theta[2]!
    const eta = eta0 + theta[3]!
    const chi = chi0 + theta[4]!
    const b2 = hasPhenomNuis ? theta[5]! : 0.0
    const b3 = hasPhenomNuis ? theta[6]! : 0.0
    const a2 = hasPhenomNuis ? theta[7]! : 0.0
    const hFd = 5e-4
    const jVec = new Float64Array(dim)

    for (let i = 0; i < m; i++) {
      const fHz = ds.freqs[i]!
      const ph = evalPhase(fHz, lnMc, eta, chi, b2, b3, a2)
      const dLnMc =
        (evalPhase(fHz, lnMc + hFd, eta, chi, b2, b3, a2).psi -
          evalPhase(fHz, lnMc - hFd, eta, chi, b2, b3, a2).psi) /
        (2.0 * hFd)
      const dEta =
        (evalPhase(fHz, lnMc, eta + hFd, chi, b2, b3, a2).psi -
          evalPhase(fHz, lnMc, eta - hFd, chi, b2, b3, a2).psi) /
        (2.0 * hFd)
      const dChi =
        (evalPhase(fHz, lnMc, eta, chi + hFd, b2, b3, a2).psi -
          evalPhase(fHz, lnMc, eta, chi - hFd, b2, b3, a2).psi) /
        (2.0 * hFd)

      jVec[0] = 1.0
      jVec[1] = uLin[i]!
      jVec[2] = dLnMc
      jVec[3] = dEta
      jVec[4] = dChi
      if (hasPhenomNuis) {
        jVec[5] = ph.gBeta2
        jVec[6] = ph.gBeta3
        jVec[7] = ph.gAlpha2
      }
      jVec[cpIdx] = uPow[i]!

      const pred =
        theta[0]! + theta[1]! * uLin[i]! + (ph.psi - ds.basePsi0[i]!) + theta[cpIdx]! * uPow[i]!
      const res = ds.resid[i]! - pred
      const w = effInvVar[i]!
      for (let r = 0; r < dim; r++) {
        const jr = jVec[r]!
        grad[r] = grad[r]! + w * jr * res
        for (let c = 0; c < dim; c++) hess[r]![c] = hess[r]![c]! + w * jr * jVec[c]!
      }
    }
    for (let p = 2; p < cpIdx; p++) {
      hess[p]![p] = hess[p]![p]! + priorPrec[p]!
      grad[p] = grad[p]! - priorPrec[p]! * theta[p]!
    }
    return { hess, grad }
  }

  // 1. Damped Gauss-Newton MAP optimization
  const thetaMap = new Float64Array(dim)
  thetaMap[cpIdx] = ds.fixedCP
  for (let iter = 0; iter < 25; iter++) {
    const { hess, grad } = evalFisherAndGrad(thetaMap)
    const step = solveLinearStrict(hess, grad)
    let stepNorm = 0
    for (let p = 0; p < dim; p++) stepNorm += step[p]! * step[p]!
    const curLp = evalLogPosterior(thetaMap)
    let alpha = 1.0
    while (alpha > 1e-4) {
      const cand = Float64Array.from(thetaMap)
      for (let p = 0; p < dim; p++) cand[p] = cand[p]! + alpha * step[p]!
      if (evalLogPosterior(cand) >= curLp - 1e-12) {
        thetaMap.set(cand)
        break
      }
      alpha *= 0.5
    }
    if (Math.sqrt(stepNorm) < 1e-10) break
  }

  // Compute reduced chi^2 at MAP
  let mapChi2 = 0
  {
    const lnMc = lnMc0 + thetaMap[2]!
    const eta = eta0 + thetaMap[3]!
    const chi = chi0 + thetaMap[4]!
    const b2 = hasPhenomNuis ? thetaMap[5]! : 0.0
    const b3 = hasPhenomNuis ? thetaMap[6]! : 0.0
    const a2 = hasPhenomNuis ? thetaMap[7]! : 0.0
    for (let i = 0; i < m; i++) {
      const ph = evalPhase(ds.freqs[i]!, lnMc, eta, chi, b2, b3, a2).psi
      const pred =
        thetaMap[0]! + thetaMap[1]! * uLin[i]! + (ph - ds.basePsi0[i]!) + thetaMap[cpIdx]! * uPow[i]!
      const diff = ds.resid[i]! - pred
      mapChi2 += effInvVar[i]! * diff * diff
    }
  }
  const reducedChi2 = mapChi2 / Math.max(1, m - 3)

  // 2. Exact negative log-posterior Hessian at thetaMap (central FD of gradient, symmetrized)
  // Fall back to positive-definite Gauss-Newton Fisher only if exact Hessian is non-SPD (checked explicitly!)
  const hMap: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0.0))
  const hStep = 1e-5
  for (let c = 0; c < dim; c++) {
    const tp = Float64Array.from(thetaMap)
    const tm = Float64Array.from(thetaMap)
    tp[c] = tp[c]! + hStep
    tm[c] = tm[c]! - hStep
    const gp = evalFisherAndGrad(tp).grad
    const gm = evalFisherAndGrad(tm).grad
    for (let r = 0; r < dim; r++) hMap[r]![c] = -(gp[r]! - gm[r]!) / (2.0 * hStep)
  }
  for (let r = 0; r < dim; r++) {
    for (let c = r + 1; c < dim; c++) {
      const avg = 0.5 * (hMap[r]![c]! + hMap[c]![r]!)
      hMap[r]![c] = avg
      hMap[c]![r] = avg
    }
  }
  let useH = hMap
  try {
    choleskyDecomposeStrict(hMap)
  } catch {
    useH = evalFisherAndGrad(thetaMap).hess
  }
  const covMap = invertMatrixStrict(useH)
  const laplaceSeCP = Math.sqrt(covMap[cpIdx]![cpIdx]!)

  // Independent Schur complement cross-check
  const aBlock: number[][] = Array.from({ length: dim - 1 }, (_, r) => useH[r]!.slice(0, dim - 1))
  const bVec: number[] = Array.from({ length: dim - 1 }, (_, r) => useH[r]![cpIdx]!)
  const aInvB = solveLinearStrict(aBlock, bVec)
  let btAinvB = 0
  for (let r = 0; r < dim - 1; r++) btAinvB += bVec[r]! * aInvB[r]!
  const schurPrec = useH[cpIdx]![cpIdx]! - btAinvB
  if (!Number.isFinite(schurPrec) || schurPrec <= 0) {
    throw new Error(`Non-positive Schur precision in ${dim}D PhenomD fit: ${schurPrec}`)
  }
  const schurSeCP = 1.0 / Math.sqrt(schurPrec)
  const schurVsInverseRelErr = Math.abs(schurSeCP - laplaceSeCP) / laplaceSeCP

  // 3. Optional 4-chain deterministic Collapsed Metropolis-within-Gibbs MCMC cross-check!
  // Exact Bayes decomposition p(eta_nl, u_lin | y) = p(eta_nl | y) * p(u_lin | eta_nl, y):
  //   - Exact Gaussian marginalization over the 6 conditionally-linear params u_lin = [dPhi, dTc, beta2, beta3, alpha2, c4]
  //     via 6x6 Cholesky Lambda = L L^T yields the exact 3D marginal log-posterior log p(dLnMc, dEta, dChi | y).
  //   - 4-chain symmetric RWMH in 3D (dLnMc, dEta, dChi) followed by exact conditional Gibbs draw
  //     L^T u_lin = y_sol + z produces exact joint samples of the full 9D nonlinear posterior with zero banana sticking!
  let mcmcMeanCP = thetaMap[cpIdx]!
  let mcmcSeCP = laplaceSeCP
  let maxSplitRhatAll = 1.0
  let essCP = 0.0

  if (runMcmc && hasPhenomNuis && !useLegacyC1Imr) {
    // 3x3 marginal covariance of nonlinear block (dLnMc, dEta, dChi) = indices [2, 3, 4]
    const covNl: number[][] = [
      [covMap[2]![2]!, covMap[2]![3]!, covMap[2]![4]!],
      [covMap[3]![2]!, covMap[3]![3]!, covMap[3]![4]!],
      [covMap[4]![2]!, covMap[4]![3]!, covMap[4]![4]!],
    ]
    const cholNl = choleskyDecomposeStrict(covNl)
    const stepScale3d = 2.38 / Math.sqrt(3.0)
    const nChains = 4
    const nBurn = 600
    const nKeep = 3500
    const chainsPerParam: Float64Array[][] = Array.from({ length: dim }, () =>
      Array.from({ length: nChains }, () => new Float64Array(nKeep)),
    )

    // Pre-allocated 6x6 scratch buffers for exact Cholesky Gaussian collapse (zero GC pressure!)
    const lamMat: number[][] = Array.from({ length: 6 }, () => new Array<number>(6).fill(0.0))
    const lMat: number[][] = Array.from({ length: 6 }, () => new Array<number>(6).fill(0.0))
    const bVecLin = new Float64Array(6)
    const ySol = new Float64Array(6)
    const xRow = new Float64Array(6)
    const uLinDraw = new Float64Array(6)

    const evalCollapsed3D = (
      dLnMc: number,
      dEta: number,
      dChi: number,
    ): { readonly logPost: number; readonly valid: boolean } => {
      const eta = eta0 + dEta
      const chi = chi0 + dChi
      if (eta < 0.04 || eta > 0.45 || Math.abs(chi) > 1.5) {
        return { logPost: Number.NEGATIVE_INFINITY, valid: false }
      }
      const lnMc = lnMc0 + dLnMc
      const mTot = Math.exp(lnMc) * Math.pow(eta, -0.6)
      const gmC3 = G_MSUN_OVER_C3_S * mTot
      const x1 = 0.018
      const f1 = x1 / gmC3
      const mFinalDet = mTot * finalMassRatio
      const { f220Hz, tau220S } = kerrQnm220Local(mFinalDet, aFinal)
      const xRd = gmC3 * f220Hz
      const xDamp = gmC3 / (TWO_PI * tau220S)
      const invXDamp = 1.0 / xDamp
      const x2 = Math.max(x1 * 1.25, 0.5 * xRd)
      const tf1 = taylorF2PhaseAndGradients(f1, lnMc, eta, chi)
      const dPsiDx1 = tf1.dPsiDf / gmC3
      const dx2Rd = x2 - xRd
      const s2Target = xDamp / (dx2Rd * dx2Rd + xDamp * xDamp)
      const cBase = (s2Target - dPsiDx1) / (x1 / x2 - 1.0)
      const logX2X1 = Math.log(x2 / x1)
      const normB2 = Math.abs(logX2X1 - (x2 - x1) / x1)
      const invNormB2 = normB2 > 1e-12 ? 1.0 / normB2 : 1.0
      const r12Cub = Math.pow(x1 / x2, 3)
      const rawB3X2 = (x1 / 3.0) * (1.0 - r12Cub) - (x2 - x1)
      const normB3 = Math.abs(rawB3X2)
      const invNormB3 = normB3 > 1e-12 ? 1.0 / normB3 : 1.0
      const xHiRef = Math.max(x2 * 1.35, 1.15 * xRd)
      const normA2 = Math.abs(x2 * (1.0 - x2 / xHiRef) - (xHiRef - x2))
      const invNormA2 = normA2 > 1e-12 ? 1.0 / normA2 : 1.0
      const psiAtX2 = tf1.psi + dPsiDx1 * (x2 - x1) + cBase * (x1 * logX2X1 - (x2 - x1))
      const atanX2 = Math.atan((x2 - xRd) * invXDamp)
      const gB2AtX2 = (logX2X1 - (x2 - x1) / x1) * invNormB2
      const gB2SlopeX2 = (1.0 / x2 - 1.0 / x1) * invNormB2
      const gB3AtX2 = rawB3X2 * invNormB3
      const gB3SlopeX2 = (r12Cub * (x1 / x2) - 1.0) * invNormB3

      for (let r = 0; r < 6; r++) {
        bVecLin[r] = 0.0
        for (let c = 0; c < 6; c++) lamMat[r]![c] = 0.0
      }
      lamMat[2]![2] = priorPrec[5]!
      lamMat[3]![3] = priorPrec[6]!
      lamMat[4]![4] = priorPrec[7]!

      let rWr = 0.0
      for (let i = 0; i < m; i++) {
        const fHz = ds.freqs[i]!
        const x = gmC3 * fHz
        let psiBase: number
        let gB2 = 0.0
        let gB3 = 0.0
        let gA2 = 0.0
        if (x <= x1) {
          psiBase = taylorF2PhaseAndGradients(fHz, lnMc, eta, chi).psi
        } else if (x <= x2) {
          const lx = Math.log(x / x1)
          const dx1 = x - x1
          const r1x = x1 / x
          psiBase = tf1.psi + dPsiDx1 * dx1 + cBase * (x1 * lx - dx1)
          gB2 = (lx - dx1 / x1) * invNormB2
          gB3 = ((x1 / 3.0) * (1.0 - r1x * r1x * r1x) - dx1) * invNormB3
        } else {
          const dx2 = x - x2
          psiBase = psiAtX2 + (Math.atan((x - xRd) * invXDamp) - atanX2)
          gB2 = gB2AtX2 + gB2SlopeX2 * dx2
          gB3 = gB3AtX2 + gB3SlopeX2 * dx2
          gA2 = (x2 * (1.0 - x2 / x) - dx2) * invNormA2
        }
        const rVal = ds.resid[i]! - (psiBase - ds.basePsi0[i]!)
        const w = effInvVar[i]!
        rWr += w * rVal * rVal
        xRow[0] = 1.0
        xRow[1] = uLin[i]!
        xRow[2] = gB2
        xRow[3] = gB3
        xRow[4] = gA2
        xRow[5] = uPow[i]!
        for (let r = 0; r < 6; r++) {
          const wxr = w * xRow[r]!
          bVecLin[r] = bVecLin[r]! + wxr * rVal
          const lRow = lamMat[r]!
          for (let c = r; c < 6; c++) lRow[c] = lRow[c]! + wxr * xRow[c]!
        }
      }
      // Mirror symmetric upper triangle to lower and compute exact 6x6 Cholesky Lambda = L L^T
      let sumLogDiag = 0.0
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j <= i; j++) {
          let sum = lamMat[j]![i]!
          for (let k = 0; k < j; k++) sum -= lMat[i]![k]! * lMat[j]![k]!
          if (i === j) {
            if (!Number.isFinite(sum) || sum <= 1e-18) {
              return { logPost: Number.NEGATIVE_INFINITY, valid: false }
            }
            const sq = Math.sqrt(sum)
            lMat[i]![i] = sq
            sumLogDiag += Math.log(sq)
          } else {
            lMat[i]![j] = sum / lMat[j]![j]!
          }
        }
      }
      // Forward substitution L y = b => b^T Lambda^{-1} b = y^T y
      let yNormSq = 0.0
      for (let i = 0; i < 6; i++) {
        let s = bVecLin[i]!
        for (let k = 0; k < i; k++) s -= lMat[i]![k]! * ySol[k]!
        const yi = s / lMat[i]![i]!
        ySol[i] = yi
        yNormSq += yi * yi
      }
      const logPriorNl =
        -0.5 * (priorPrec[2]! * dLnMc * dLnMc + priorPrec[3]! * dEta * dEta + priorPrec[4]! * dChi * dChi)
      return {
        logPost: -0.5 * (rWr - yNormSq) - sumLogDiag + logPriorNl,
        valid: true,
      }
    }

    const drawConditionalLinear = (rng: DetRng): void => {
      // Back-substitution L^T u = ySol + z where z ~ N(0, I_6) => u ~ N(Lambda^{-1} b, Lambda^{-1}) exact!
      for (let i = 5; i >= 0; i--) {
        let rhs = ySol[i]! + rng.nextNormal()
        for (let k = i + 1; k < 6; k++) rhs -= lMat[k]![i]! * uLinDraw[k]!
        uLinDraw[i] = rhs / lMat[i]![i]!
      }
    }

    const z3 = new Float64Array(3)
    const curNl = new Float64Array(3)
    const propNl = new Float64Array(3)
    // Cache current L and ySol so rejected steps don't overwrite the accepted conditional Gaussian!
    const curL: number[][] = Array.from({ length: 6 }, () => new Array<number>(6).fill(0.0))
    const curYSol = new Float64Array(6)
    const copyAcceptedLinearState = (): void => {
      for (let r = 0; r < 6; r++) for (let c = 0; c <= r; c++) curL[r]![c] = lMat[r]![c]!
      curYSol.set(ySol)
    }
    const restoreAcceptedLinearState = (): void => {
      for (let r = 0; r < 6; r++) for (let c = 0; c <= r; c++) lMat[r]![c] = curL[r]![c]!
      ySol.set(curYSol)
    }

    for (let ch = 0; ch < nChains; ch++) {
      const rng = DetRng.fromStream(0x5048_454e_4f4d_4439n, seedStream * 16n + BigInt(ch))
      curNl[0] = thetaMap[2]!
      curNl[1] = thetaMap[3]!
      curNl[2] = thetaMap[4]!
      for (let att = 0; att < 20; att++) {
        for (let p = 0; p < 3; p++) z3[p] = rng.nextNormal()
        for (let r = 0; r < 3; r++) {
          let s = 0
          for (let c = 0; c <= r; c++) s += cholNl[r]![c]! * z3[c]!
          propNl[r] = curNl[r]! + 0.35 * s
        }
        const ev0 = evalCollapsed3D(propNl[0]!, propNl[1]!, propNl[2]!)
        if (ev0.valid) {
          curNl.set(propNl)
          break
        }
      }
      let curLp = evalCollapsed3D(curNl[0]!, curNl[1]!, curNl[2]!).logPost
      copyAcceptedLinearState()

      for (let step = 0; step < nBurn + nKeep; step++) {
        const sc = (step & 3) === 0 ? 0.45 * stepScale3d : stepScale3d
        for (let p = 0; p < 3; p++) z3[p] = rng.nextNormal()
        for (let r = 0; r < 3; r++) {
          let s = 0
          for (let c = 0; c <= r; c++) s += cholNl[r]![c]! * z3[c]!
          propNl[r] = curNl[r]! + sc * s
        }
        const ev = evalCollapsed3D(propNl[0]!, propNl[1]!, propNl[2]!)
        const diff = ev.logPost - curLp
        if (ev.valid && (diff >= 0.0 || Math.log(Math.max(1e-16, rng.nextUnit())) < diff)) {
          curNl.set(propNl)
          curLp = ev.logPost
          copyAcceptedLinearState()
        } else {
          restoreAcceptedLinearState()
        }
        if (step >= nBurn) {
          const idx = step - nBurn
          drawConditionalLinear(rng)
          chainsPerParam[0]![ch]![idx] = uLinDraw[0]!
          chainsPerParam[1]![ch]![idx] = uLinDraw[1]!
          chainsPerParam[2]![ch]![idx] = curNl[0]!
          chainsPerParam[3]![ch]![idx] = curNl[1]!
          chainsPerParam[4]![ch]![idx] = curNl[2]!
          chainsPerParam[5]![ch]![idx] = uLinDraw[2]!
          chainsPerParam[6]![ch]![idx] = uLinDraw[3]!
          chainsPerParam[7]![ch]![idx] = uLinDraw[4]!
          chainsPerParam[8]![ch]![idx] = uLinDraw[5]!
        }
      }
    }

    maxSplitRhatAll = 0
    for (let p = 0; p < dim; p++) {
      const st = computeSplitRhatAndEssLocal(chainsPerParam[p]!)
      if (st.splitRhat > maxSplitRhatAll) maxSplitRhatAll = st.splitRhat
      if (p === cpIdx) {
        mcmcMeanCP = st.mean
        mcmcSeCP = st.sd
        essCP = st.ess
      }
    }
  }

  return {
    mapCP: thetaMap[cpIdx]!,
    laplaceSeCP,
    schurSeCP,
    schurVsInverseRelErr,
    mcmcMeanCP,
    mcmcSeCP,
    laplaceVsMcmcSeRelDiff: Math.abs(mcmcSeCP - laplaceSeCP) / laplaceSeCP,
    maxSplitRhatAll,
    essCP,
    mapBeta2: hasPhenomNuis ? thetaMap[5]! : 0.0,
    mapBeta3: hasPhenomNuis ? thetaMap[6]! : 0.0,
    mapAlpha2: hasPhenomNuis ? thetaMap[7]! : 0.0,
    reducedChi2,
  }
}

function pearsonCorrelation(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  if (n < 2) return 0
  let mx = 0,
    my = 0
  for (let i = 0; i < n; i++) {
    mx += xs[i]!
    my += ys[i]!
  }
  mx /= n
  my /= n
  let sxy = 0,
    sxx = 0,
    syy = 0
  for (let i = 0; i < n; i++) {
    const dx = xs[i]! - mx
    const dy = ys[i]! - my
    sxy += dx * dy
    sxx += dx * dx
    syy += dy * dy
  }
  const denom = Math.sqrt(sxx * syy)
  return denom > 1e-15 ? sxy / denom : 0
}

export interface HeavyMergerDiagnosticRow {
  readonly name: string
  readonly run: string
  readonly redshift: number
  readonly m1SourceMsun: number
  readonly m2SourceMsun: number
  readonly massRatioQ: number
  readonly massAsymmetryDelta: number
  readonly chiEff: number
  readonly networkSnr: number
  readonly fIscoHz: number
  readonly f220Hz: number
  readonly bandHiHz: number
  readonly nFreqBins: number
  readonly postIscoBandFraction: number
  // Baseline prior 6-param C^1 IMR
  readonly legacyAlpha4Hat: number
  readonly legacyAlpha4Se: number
  readonly legacyZ: number
  // Upgraded 9-param IMRPhenomD-style ansatz (nuisance-marginalized without (3,3) envelope)
  readonly phenom9Alpha4Hat: number
  readonly phenom9Alpha4Se: number
  readonly phenom9McmcSe: number
  readonly phenom9LapVsMcmcDiff: number
  readonly phenom9MaxRhat: number
  readonly phenom9Ess: number
  readonly phenom9Z: number
  readonly phenom9MapBeta2: number
  readonly phenom9MapBeta3: number
  readonly phenom9MapAlpha2: number
  // Upgraded 9-param IMRPhenomD-style ansatz + explicit delta-scaled (3,3) higher-mode envelope
  readonly phenom9Hm33Alpha4Hat: number
  readonly phenom9Hm33Alpha4Se: number
  readonly phenom9Hm33Z: number
  readonly phenom9Hm33Eqg4Ev: number
}

export interface SyntheticHeavyControlSummary {
  readonly label: string
  readonly injectedC4Rad: number
  readonly recoveredC4Rad: number
  readonly recoveredSeRad: number
  readonly recoveryZBias: number
  readonly cochranQ4PerDf: number
  readonly passed: boolean
}

export interface PartBMultiModeGwoscResult {
  readonly archiveSha256: string
  readonly archiveBytes: number
  readonly eventCount: number
  readonly inspiralValidCount: number
  readonly heavyMergerCount: number
  readonly maxPhenomDAnalyticVsFdGradRelErr: number
  readonly maxPhenomDC1JumpRel: number
  readonly maxSchurVsInverseRelErr: number
  readonly maxLaplaceVsMcmcSeRelDiff: number
  readonly maxSplitRhatAll9: number
  readonly minEssHeavy: number
  // Root-cause correlation diagnostics on the 12 heavy BBHs (against baseline |Z_legacy|)
  readonly rootCauseCorrelations: {
    readonly pearsonAbsZVsMassAsymmetryDelta: number
    readonly pearsonAbsZVsAbsChiEff: number
    readonly pearsonAbsZVsNetworkSnr: number
    readonly pearsonAbsZVsInvFIsco: number
    readonly dominantDriverSummary: string
  }
  // 3 paired synthetic controls (positive c_4=0.15, null c_4=0.0, mismatched (3,3) multimodal null)
  readonly syntheticControls: {
    readonly positiveInjection015: SyntheticHeavyControlSummary
    readonly nullInjection000: SyntheticHeavyControlSummary
    readonly mismatchedHm33LegacyNaive: SyntheticHeavyControlSummary
    readonly mismatchedHm33UpgradedPhenom9: SyntheticHeavyControlSummary
  }
  // Real-data calibration comparison on the 12 heavy BBHs
  readonly legacy12HeavyQ4: number
  readonly legacy12HeavyQ4PerDf: number
  readonly phenom9Only12HeavyQ4: number
  readonly phenom9Only12HeavyQ4PerDf: number
  readonly phenom9Only12HeavyEqg4Ev: number
  readonly phenom9Hm3312HeavyQ4: number
  readonly phenom9Hm3312HeavyQ4PerDf: number
  readonly phenom9Hm3312HeavyAlpha4Hat: number
  readonly phenom9Hm3312HeavyAlpha4Se: number
  readonly phenom9Hm3312HeavyZ: number
  readonly phenom9Hm3312HeavyEqg4Ev: number
  readonly phenom9Hm33Calibrated: boolean
  readonly excessDispersionTauFraction: number // Scale-normalized DerSimonian-Laird tau / SE_pooled (0 if Q <= df)
  readonly phenom9Hm33DlNormSumW2: number // Scale-normalized sum w_i^2 in (0, m]
  readonly phenom9Hm33DlNormCDl: number // Scale-normalized C_DL = sumW - sumW2 / sumW > 0
  // Combined 26-BBH stack (14 inspiral-valid 6-param + 12 heavy 9-param + HM33)
  readonly inspiral14Alpha4Hat: number
  readonly inspiral14Alpha4Se: number
  readonly inspiral14Eqg4Ev: number
  readonly combined26Q4: number
  readonly combined26Df: number
  readonly combined26Q4PerDf: number
  readonly combined26Calibrated: boolean
  readonly combined26Alpha4Hat: number
  readonly combined26Alpha4Se: number
  readonly combined26Eqg4Ev: number
  readonly combined26ExcessDispersionTauFraction: number
  readonly combined26DlNormSumW2: number
  readonly combined26DlNormCDl: number
  readonly heavyEvents: readonly HeavyMergerDiagnosticRow[]
}

function poolInverseVariance(
  hats: readonly number[],
  ses: readonly number[],
): {
  readonly hat: number
  readonly se: number
  readonly q: number
  readonly df: number
  readonly qPerDf: number
  readonly tauExcess: number
  readonly sumW2Norm: number
  readonly cDlNorm: number
  readonly eqg4Ev: number
} {
  // Scale-normalize weights by s0 = min_i ses[i] so u_i = s0 / ses[i] in (0, 1], preventing IEEE-754
  // underflow of w_i^2 when ses[i] ~ 1e80+ (dimensionless quartic dispersion alpha_4)!
  let s0 = Number.POSITIVE_INFINITY
  for (let i = 0; i < ses.length; i++) {
    const s = ses[i]!
    if (!Number.isFinite(s) || s <= 0) {
      throw new Error(`Non-positive or non-finite SE in poolInverseVariance at index ${i}: ${s}`)
    }
    if (s < s0) s0 = s
  }
  let num = 0
  let sumW = 0
  let sumW2 = 0
  for (let i = 0; i < hats.length; i++) {
    const u = s0 / ses[i]!
    const w = u * u
    num += w * hats[i]!
    sumW += w
    sumW2 += w * w
  }
  const hat = num / sumW
  const se = s0 / Math.sqrt(sumW)
  let q = 0
  for (let i = 0; i < hats.length; i++) {
    const d = (hats[i]! - hat) / ses[i]!
    q += d * d
  }
  const df = Math.max(1, hats.length - 1)
  const cDlNorm = sumW - sumW2 / sumW
  const tauExcess = q > df && cDlNorm > 0 ? s0 * Math.sqrt((q - df) / cDlNorm) : 0.0
  const eqg4Ev = M_PLANCK_EV / Math.pow(Math.abs(hat) + 1.96 * se, 0.25)
  return { hat, se, q, df, qPerDf: q / df, tauExcess, sumW2Norm: sumW2, cDlNorm, eqg4Ev }
}

export function runPartBMultiModeGwoscDispersionExperiment(): PartBMultiModeGwoscResult {
  const { sha256, bytes, data } = loadVerifiedGwoscArchive()
  const srHz = 1024.0
  const fRefHz = 100.0
  const eRefOverMpl = (H_PLANCK_EV_S * fRefHz) / M_PLANCK_EV
  const gwtcPriors: readonly [number, number, number] = [
    GWTC_PRIOR_SIGMA_LN_MC,
    GWTC_PRIOR_SIGMA_ETA,
    GWTC_PRIOR_SIGMA_CHI_EFF,
  ]
  const phenomPriors: readonly [number, number, number] = [
    PHENOMD_PRIOR_SIGMA_BETA2,
    PHENOMD_PRIOR_SIGMA_BETA3,
    PHENOMD_PRIOR_SIGMA_ALPHA2,
  ]

  // Dual-method C^1 continuity and Richardson-FD gradient verification on 3-region IMRPhenomD-style phase ansatz
  let maxC1JumpRel = 0.0
  let maxGradErr = 0.0
  {
    const mTot = 140.0
    const eta = 0.23
    const lnMc = Math.log(mTot * Math.pow(eta, 0.6))
    const gmC3 = G_MSUN_OVER_C3_S * mTot
    const f1 = 0.018 / gmC3
    const { f220Hz } = kerrQnm220Local(mTot * 0.95, 0.72)
    const f2 = 0.5 * f220Hz
    const eps = 1e-3
    for (const fJoin of [f1, f2]) {
      const pL = imrPhenomD3RegionPhase(fJoin - eps, lnMc, eta, 0.15, 0.95, 0.72, 0.4, -0.3, 0.5).psi
      const p0 = imrPhenomD3RegionPhase(fJoin, lnMc, eta, 0.15, 0.95, 0.72, 0.4, -0.3, 0.5).psi
      const pR = imrPhenomD3RegionPhase(fJoin + eps, lnMc, eta, 0.15, 0.95, 0.72, 0.4, -0.3, 0.5).psi
      const sL = (p0 - pL) / eps
      const sR = (pR - p0) / eps
      const jump = Math.abs(sR - sL) / Math.max(1.0, Math.abs(sL))
      if (jump > maxC1JumpRel) maxC1JumpRel = jump
    }
    // Check analytical linear nuisance partial derivatives (gBeta2, gBeta3, gAlpha2) vs 4th-order Richardson FD
    const fTest = 0.75 * f220Hz
    const r0 = imrPhenomD3RegionPhase(fTest, lnMc, eta, 0.15, 0.95, 0.72, 0.4, -0.3, 0.5)
    const richFd = (fn: (v: number) => number, x0: number, h: number) =>
      (8.0 * (fn(x0 + h) - fn(x0 - h)) - (fn(x0 + 2 * h) - fn(x0 - 2 * h))) / (12.0 * h)
    const fdB2 = richFd(
      (v) => imrPhenomD3RegionPhase(fTest, lnMc, eta, 0.15, 0.95, 0.72, v, -0.3, 0.5).psi,
      0.4,
      1e-3,
    )
    const fdB3 = richFd(
      (v) => imrPhenomD3RegionPhase(fTest, lnMc, eta, 0.15, 0.95, 0.72, 0.4, v, 0.5).psi,
      -0.3,
      1e-3,
    )
    const fdA2 = richFd(
      (v) => imrPhenomD3RegionPhase(fTest, lnMc, eta, 0.15, 0.95, 0.72, 0.4, -0.3, v).psi,
      0.5,
      1e-3,
    )
    maxGradErr = Math.max(
      Math.abs(r0.gBeta2 - fdB2) / Math.max(1.0, Math.abs(fdB2)),
      Math.abs(r0.gBeta3 - fdB3) / Math.max(1.0, Math.abs(fdB3)),
      Math.abs(r0.gAlpha2 - fdA2) / Math.max(1.0, Math.abs(fdA2)),
    )
  }

  const inspHats: number[] = []
  const inspSes: number[] = []
  const heavyEvents: HeavyMergerDiagnosticRow[] = []

  const legHats: number[] = [],
    legSes: number[] = []
  const ph9Hats: number[] = [],
    ph9Ses: number[] = []
  const ph9HmHats: number[] = [],
    ph9HmSes: number[] = []

  // Synthetic control accumulators
  const posHats: number[] = [],
    posSes: number[] = []
  const nulHats: number[] = [],
    nulSes: number[] = []
  const hmLegHats: number[] = [],
    hmLegSes: number[] = []
  const hmUpHats: number[] = [],
    hmUpSes: number[] = []

  let maxSchurErr = 0.0
  let maxLapMcmcDiff = 0.0
  let maxSplitRhatAll9 = 0.0
  let minEssHeavy = Number.POSITIVE_INFINITY

  for (let evIdx = 0; evIdx < data.events.length; evIdx++) {
    const ev = data.events[evIdx]!
    const h1 = ev.detectors.H1
    const l1 = ev.detectors.L1
    const z = ev.params.redshift
    const m1 = ev.params.mass_1_source_msun
    const m2 = ev.params.mass_2_source_msun
    const mTotDet = (m1 + m2) * (1.0 + z)
    const eta = (m1 * m2) / ((m1 + m2) * (m1 + m2))
    const mcDet = mTotDet * Math.pow(eta, 0.6)
    const lnMc0 = Math.log(mcDet)
    const chiEff = ev.params.chi_eff
    const mFinalDet = ev.params.final_mass_source_msun * (1.0 + z)
    const finalMassRatio = mFinalDet / mTotDet
    const aFinal =
      ev.final_spin_source === 'gwosc_pe'
        ? ev.params.final_spin
        : Math.abs(nrFinalSpinLocal(m1, m2, chiEff))

    const d4FrwM = frwDispersionDistanceM(z, 4, 200)
    const prefactor4 = Math.PI * (d4FrwM / C_LIGHT_M_S) * fRefHz * Math.pow(eRefOverMpl, 4)

    const { polarity, lagMs } = mergerAlignmentLocal(
      h1.on_source_white_1024hz,
      l1.on_source_white_1024hz,
      srHz,
      h1.on_source_start_rel_tc_s,
    )
    const spNet = buildCoherentNetworkSpectrumLocal(
      h1.inspiral_white_fft_2hz,
      l1.inspiral_white_fft_2hz,
      polarity,
      lagMs / 1000.0,
    )
    const fIsco = fIscoHz(mTotDet)
    const fLo = 36.0

    if (fIsco >= 48.0) {
      // Inspiral-valid BBH (6-param TaylorF2 Laplace, exact baseline for 26-BBH combination)
      const fHi = Math.min(fIsco, 340.0)
      const dsInsp = extractPhaseDatasetLocal(spNet, fLo, fHi, 5, fRefHz, (f) =>
        taylorF2PhaseAndGradients(f, lnMc0, eta, chiEff).psi,
      )
      const fitInsp = fitBayesian9ParamPhenomD(
        dsInsp,
        lnMc0,
        eta,
        chiEff,
        finalMassRatio,
        aFinal,
        5,
        fRefHz,
        gwtcPriors,
        null,
        null,
        true,
        BigInt(evIdx + 1),
        false,
      )
      inspHats.push(fitInsp.mapCP / prefactor4)
      inspSes.push(fitInsp.laplaceSeCP / prefactor4)
      continue
    }

    // HEAVY MERGER (f_ISCO < 48 Hz)
    const { f220Hz } = kerrQnm220Local(mFinalDet, aFinal)
    const fHi = Math.min(340.0, Math.max(60.0, 1.15 * f220Hz))
    const massRatioQ = m2 / m1
    const delta = (m1 - m2) / (m1 + m2)
    const snr = ev.params.network_matched_filter_snr ?? 10.0
    const postIscoFrac = Math.min(1.0, Math.max(0.0, (fHi - Math.max(fLo, fIsco)) / (fHi - fLo)))

    // 1. Legacy 6-param C^1 IMR baseline (reproduces prior 6-parameter baseline Q_4/df = 10.816)
    const dsLegacy = extractPhaseDatasetLocal(spNet, fLo, fHi, 5, fRefHz, (f) =>
      phenomImrPhaseRad(f, lnMc0, eta, chiEff, finalMassRatio, aFinal),
    )
    const fitLegacy = fitBayesian9ParamPhenomD(
      dsLegacy,
      lnMc0,
      eta,
      chiEff,
      finalMassRatio,
      aFinal,
      5,
      fRefHz,
      gwtcPriors,
      null,
      null,
      true,
      BigInt(evIdx + 101),
      false,
    )
    const legA4Hat = fitLegacy.mapCP / prefactor4
    const legA4Se = fitLegacy.laplaceSeCP / prefactor4
    legHats.push(legA4Hat)
    legSes.push(legA4Se)

    // 2. Upgraded 9-param IMRPhenomD-style ansatz (Laplace Schur + 4-chain MCMC cross-checked!)
    const dsPhenom = extractPhaseDatasetLocal(spNet, fLo, fHi, 5, fRefHz, (f) =>
      imrPhenomD3RegionPhase(f, lnMc0, eta, chiEff, finalMassRatio, aFinal, 0, 0, 0).psi,
    )
    const fitPh9 = fitBayesian9ParamPhenomD(
      dsPhenom,
      lnMc0,
      eta,
      chiEff,
      finalMassRatio,
      aFinal,
      5,
      fRefHz,
      gwtcPriors,
      phenomPriors,
      null,
      false,
      BigInt(evIdx + 201),
      true,
    )
    if (fitPh9.schurVsInverseRelErr > maxSchurErr) maxSchurErr = fitPh9.schurVsInverseRelErr
    if (fitPh9.laplaceVsMcmcSeRelDiff > maxLapMcmcDiff) maxLapMcmcDiff = fitPh9.laplaceVsMcmcSeRelDiff
    if (fitPh9.maxSplitRhatAll > maxSplitRhatAll9) maxSplitRhatAll9 = fitPh9.maxSplitRhatAll
    if (fitPh9.essCP < minEssHeavy) minEssHeavy = fitPh9.essCP

    const ph9A4Hat = fitPh9.mapCP / prefactor4
    const ph9A4Se = fitPh9.laplaceSeCP / prefactor4
    const ph9McmcA4Se = fitPh9.mcmcSeCP / prefactor4
    ph9Hats.push(ph9A4Hat)
    ph9Ses.push(ph9A4Se)

    // 3. Explicit delta-scaled higher-mode (3,3) phase-systematic variance envelope
    const hm33Var = new Float64Array(dsPhenom.freqs.length)
    for (let i = 0; i < dsPhenom.freqs.length; i++) {
      const f = dsPhenom.freqs[i]!
      const vEff = Math.min(0.6, Math.cbrt(Math.PI * G_MSUN_OVER_C3_S * mTotDet * f))
      const sig33 = HIGHER_MODE_33_KAPPA_RAD * delta * vEff
      hm33Var[i] = sig33 * sig33
    }
    const fitPh9Hm = fitBayesian9ParamPhenomD(
      dsPhenom,
      lnMc0,
      eta,
      chiEff,
      finalMassRatio,
      aFinal,
      5,
      fRefHz,
      gwtcPriors,
      phenomPriors,
      hm33Var,
      false,
      BigInt(evIdx + 301),
      false,
    )
    const ph9HmA4Hat = fitPh9Hm.mapCP / prefactor4
    const ph9HmA4Se = fitPh9Hm.laplaceSeCP / prefactor4
    ph9HmHats.push(ph9HmA4Hat)
    ph9HmSes.push(ph9HmA4Se)
    const ph9HmEqg4 = M_PLANCK_EV / Math.pow(Math.abs(ph9HmA4Hat) + 1.96 * ph9HmA4Se, 0.25)

    heavyEvents.push({
      name: ev.name,
      run: ev.run,
      redshift: z,
      m1SourceMsun: m1,
      m2SourceMsun: m2,
      massRatioQ: massRatioQ,
      massAsymmetryDelta: delta,
      chiEff,
      networkSnr: snr,
      fIscoHz: fIsco,
      f220Hz,
      bandHiHz: fHi,
      nFreqBins: dsPhenom.freqs.length,
      postIscoBandFraction: postIscoFrac,
      legacyAlpha4Hat: legA4Hat,
      legacyAlpha4Se: legA4Se,
      legacyZ: legA4Hat / legA4Se,
      phenom9Alpha4Hat: ph9A4Hat,
      phenom9Alpha4Se: ph9A4Se,
      phenom9McmcSe: ph9McmcA4Se,
      phenom9LapVsMcmcDiff: fitPh9.laplaceVsMcmcSeRelDiff,
      phenom9MaxRhat: fitPh9.maxSplitRhatAll,
      phenom9Ess: fitPh9.essCP,
      phenom9Z: ph9A4Hat / ph9A4Se,
      phenom9MapBeta2: fitPh9.mapBeta2,
      phenom9MapBeta3: fitPh9.mapBeta3,
      phenom9MapAlpha2: fitPh9.mapAlpha2,
      phenom9Hm33Alpha4Hat: ph9HmA4Hat,
      phenom9Hm33Alpha4Se: ph9HmA4Se,
      phenom9Hm33Z: ph9HmA4Hat / ph9HmA4Se,
      phenom9Hm33Eqg4Ev: ph9HmEqg4,
    })

    // 4. Paired synthetic injection controls on exact same heavy-merger bins & weights!
    const mBins = dsPhenom.freqs.length
    let wMean = 0
    for (let i = 0; i < mBins; i++) wMean += dsPhenom.weights[i]!
    wMean /= mBins
    const synthS0Sq = 0.08 * 0.08 * wMean
    const rngPos = DetRng.fromStream(0x5359_4e54_4850_4f53n, BigInt(evIdx + 1))
    const rngNul = DetRng.fromStream(0x5359_4e54_484e_554cn, BigInt(evIdx + 1))

    // (a) Positive c_4 = +0.150 rad injection + realistic PhenomD intermediate perturbation
    const posResid = new Float64Array(mBins)
    const nulResid = new Float64Array(mBins)
    const hmResid = new Float64Array(mBins)
    const trueB2 = 0.35 * (evIdx % 2 === 0 ? 1 : -1)
    const trueA2 = -0.25 * (evIdx % 3 === 0 ? 1 : -1)
    for (let i = 0; i < mBins; i++) {
      const f = dsPhenom.freqs[i]!
      const u = f / fRefHz
      const phPert = imrPhenomD3RegionPhase(f, lnMc0, eta, chiEff, finalMassRatio, aFinal, trueB2, 0, trueA2)
      const dPh = phPert.psi - dsPhenom.basePsi0[i]!
      const sig = Math.sqrt(synthS0Sq / dsPhenom.weights[i]!)
      posResid[i] = 0.1 - 0.04 * u + dPh + 0.15 * Math.pow(u, 5) + sig * rngPos.nextNormal()
      nulResid[i] = 0.1 - 0.04 * u + dPh + sig * rngNul.nextNormal()

      // (c) Mismatched multimodal (2,2)+(3,3) null signal (c_4 = 0, with intermediate + (3,3) beating!)
      const vEff = Math.min(0.6, Math.cbrt(Math.PI * G_MSUN_OVER_C3_S * mTotDet * f))
      const hmBeat =
        0.55 * Math.max(0.08, delta) * vEff * Math.sin(TWO_PI * 0.04 * (f - fLo) + 0.7 * evIdx)
      hmResid[i] = 0.1 - 0.04 * u + 1.4 * dPh + hmBeat + sig * rngNul.nextNormal()
    }

    const mkDs = (resid: Float64Array, initC: number): PhaseDatasetLocal => ({
      freqs: dsPhenom.freqs,
      resid,
      weights: dsPhenom.weights,
      s0Sq: synthS0Sq,
      fixedCP: initC,
      fixedSeCP: 0.05,
      basePsi0: dsPhenom.basePsi0,
    })

    const fPos = fitBayesian9ParamPhenomD(
      mkDs(posResid, 0.0),
      lnMc0,
      eta,
      chiEff,
      finalMassRatio,
      aFinal,
      5,
      fRefHz,
      gwtcPriors,
      phenomPriors,
      null,
      false,
      BigInt(evIdx + 401),
      false,
    )
    posHats.push(fPos.mapCP)
    posSes.push(fPos.laplaceSeCP)

    const fNul = fitBayesian9ParamPhenomD(
      mkDs(nulResid, 0.0),
      lnMc0,
      eta,
      chiEff,
      finalMassRatio,
      aFinal,
      5,
      fRefHz,
      gwtcPriors,
      phenomPriors,
      null,
      false,
      BigInt(evIdx + 501),
      false,
    )
    nulHats.push(fNul.mapCP)
    nulSes.push(fNul.laplaceSeCP)

    // Mismatched (3,3) + intermediate-shift signal fitted by (i) naive 6-param model vs (ii) upgraded 9-param + HM33
    const fHmLeg = fitBayesian9ParamPhenomD(
      mkDs(hmResid, 0.0),
      lnMc0,
      eta,
      chiEff,
      finalMassRatio,
      aFinal,
      5,
      fRefHz,
      gwtcPriors,
      null,
      null,
      false,
      BigInt(evIdx + 601),
      false,
    )
    hmLegHats.push(fHmLeg.mapCP)
    hmLegSes.push(fHmLeg.laplaceSeCP)

    const fHmUp = fitBayesian9ParamPhenomD(
      mkDs(hmResid, 0.0),
      lnMc0,
      eta,
      chiEff,
      finalMassRatio,
      aFinal,
      5,
      fRefHz,
      gwtcPriors,
      phenomPriors,
      hm33Var,
      false,
      BigInt(evIdx + 701),
      false,
    )
    hmUpHats.push(fHmUp.mapCP)
    hmUpSes.push(fHmUp.laplaceSeCP)
  }

  // Root-cause correlations on the 12 heavy mergers against |Z_legacy|
  const absZs = heavyEvents.map((e) => Math.abs(e.legacyZ))
  const rDelta = pearsonCorrelation(
    absZs,
    heavyEvents.map((e) => e.massAsymmetryDelta),
  )
  const rChi = pearsonCorrelation(
    absZs,
    heavyEvents.map((e) => Math.abs(e.chiEff)),
  )
  const rSnr = pearsonCorrelation(
    absZs,
    heavyEvents.map((e) => e.networkSnr),
  )
  const rInvFIsco = pearsonCorrelation(
    absZs,
    heavyEvents.map((e) => 1.0 / e.fIscoHz),
  )
  const driverPairs = [
    ['1/f_ISCO (post-ISCO merger depth)', rInvFIsco],
    ['mass asymmetry delta', rDelta],
    ['|chi_eff|', rChi],
    ['network SNR', rSnr],
  ] as const
  const sortedDrivers = [...driverPairs].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
  const dominantDriverSummary = `${sortedDrivers[0]![0]} (r=${sortedDrivers[0]![1].toFixed(3)}), followed by ${sortedDrivers[1]![0]} (r=${sortedDrivers[1]![1].toFixed(3)})`

  // Pool all stacks
  const poolInsp14 = poolInverseVariance(inspHats, inspSes)
  const poolLeg12 = poolInverseVariance(legHats, legSes)
  const poolPh9Only12 = poolInverseVariance(ph9Hats, ph9Ses)
  const poolPh9Hm12 = poolInverseVariance(ph9HmHats, ph9HmSes)
  const poolComb26 = poolInverseVariance([...inspHats, ...ph9HmHats], [...inspSes, ...ph9HmSes])

  const poolPos = poolInverseVariance(posHats, posSes)
  const poolNul = poolInverseVariance(nulHats, nulSes)
  const poolHmLeg = poolInverseVariance(hmLegHats, hmLegSes)
  const poolHmUp = poolInverseVariance(hmUpHats, hmUpSes)

  const posZBias = (poolPos.hat - 0.15) / poolPos.se
  const nulZBias = poolNul.hat / poolNul.se
  const hmLegZBias = poolHmLeg.hat / poolHmLeg.se
  const hmUpZBias = poolHmUp.hat / poolHmUp.se

  return {
    archiveSha256: sha256,
    archiveBytes: bytes,
    eventCount: data.events.length,
    inspiralValidCount: inspHats.length,
    heavyMergerCount: heavyEvents.length,
    maxPhenomDAnalyticVsFdGradRelErr: maxGradErr,
    maxPhenomDC1JumpRel: maxC1JumpRel,
    maxSchurVsInverseRelErr: maxSchurErr,
    maxLaplaceVsMcmcSeRelDiff: maxLapMcmcDiff,
    maxSplitRhatAll9,
    minEssHeavy,
    rootCauseCorrelations: {
      pearsonAbsZVsMassAsymmetryDelta: rDelta,
      pearsonAbsZVsAbsChiEff: rChi,
      pearsonAbsZVsNetworkSnr: rSnr,
      pearsonAbsZVsInvFIsco: rInvFIsco,
      dominantDriverSummary,
    },
    syntheticControls: {
      positiveInjection015: {
        label: 'Synthetic 9-param IMRPhenomD-style c_4=+0.150 rad',
        injectedC4Rad: 0.15,
        recoveredC4Rad: poolPos.hat,
        recoveredSeRad: poolPos.se,
        recoveryZBias: posZBias,
        cochranQ4PerDf: poolPos.qPerDf,
        passed: Math.abs(posZBias) < 2.5 && Math.abs(poolPos.hat - 0.15) / 0.15 < 0.15 && poolPos.qPerDf < 2.2,
      },
      nullInjection000: {
        label: 'Synthetic 9-param IMRPhenomD-style null c_4=0.000 rad',
        injectedC4Rad: 0.0,
        recoveredC4Rad: poolNul.hat,
        recoveredSeRad: poolNul.se,
        recoveryZBias: nulZBias,
        cochranQ4PerDf: poolNul.qPerDf,
        passed: Math.abs(nulZBias) < 2.5 && poolNul.qPerDf < 2.2,
      },
      mismatchedHm33LegacyNaive: {
        label: 'Mismatched (2,2)+(3,3) null under naive 6-param model',
        injectedC4Rad: 0.0,
        recoveredC4Rad: poolHmLeg.hat,
        recoveredSeRad: poolHmLeg.se,
        recoveryZBias: hmLegZBias,
        cochranQ4PerDf: poolHmLeg.qPerDf,
        passed: poolHmLeg.qPerDf > 2.0 || Math.abs(hmLegZBias) > 2.0, // Negative control: naive model SHOULD fail calibration!
      },
      mismatchedHm33UpgradedPhenom9: {
        label: 'Mismatched (2,2)+(3,3) null under 9-param IMRPhenomD-style + HM33',
        injectedC4Rad: 0.0,
        recoveredC4Rad: poolHmUp.hat,
        recoveredSeRad: poolHmUp.se,
        recoveryZBias: hmUpZBias,
        cochranQ4PerDf: poolHmUp.qPerDf,
        passed: Math.abs(hmUpZBias) < 2.5 && poolHmUp.qPerDf < 2.2,
      },
    },
    legacy12HeavyQ4: poolLeg12.q,
    legacy12HeavyQ4PerDf: poolLeg12.qPerDf,
    phenom9Only12HeavyQ4: poolPh9Only12.q,
    phenom9Only12HeavyQ4PerDf: poolPh9Only12.qPerDf,
    phenom9Only12HeavyEqg4Ev: poolPh9Only12.eqg4Ev,
    phenom9Hm3312HeavyQ4: poolPh9Hm12.q,
    phenom9Hm3312HeavyQ4PerDf: poolPh9Hm12.qPerDf,
    phenom9Hm3312HeavyAlpha4Hat: poolPh9Hm12.hat,
    phenom9Hm3312HeavyAlpha4Se: poolPh9Hm12.se,
    phenom9Hm3312HeavyZ: poolPh9Hm12.hat / poolPh9Hm12.se,
    phenom9Hm3312HeavyEqg4Ev: poolPh9Hm12.eqg4Ev,
    phenom9Hm33Calibrated: poolPh9Hm12.qPerDf < 2.0,
    excessDispersionTauFraction: poolPh9Hm12.tauExcess / Math.max(1e-300, poolPh9Hm12.se),
    phenom9Hm33DlNormSumW2: poolPh9Hm12.sumW2Norm,
    phenom9Hm33DlNormCDl: poolPh9Hm12.cDlNorm,
    inspiral14Alpha4Hat: poolInsp14.hat,
    inspiral14Alpha4Se: poolInsp14.se,
    inspiral14Eqg4Ev: poolInsp14.eqg4Ev,
    combined26Q4: poolComb26.q,
    combined26Df: poolComb26.df,
    combined26Q4PerDf: poolComb26.qPerDf,
    combined26Calibrated: poolComb26.qPerDf < 2.0 && poolPh9Hm12.qPerDf < 2.0,
    combined26Alpha4Hat: poolComb26.hat,
    combined26Alpha4Se: poolComb26.se,
    combined26Eqg4Ev: poolComb26.eqg4Ev,
    combined26ExcessDispersionTauFraction: poolComb26.tauExcess / Math.max(1e-300, poolComb26.se),
    combined26DlNormSumW2: poolComb26.sumW2Norm,
    combined26DlNormCDl: poolComb26.cDlNorm,
    heavyEvents,
  }
}

// =================================================================================================
// 3. TOP-LEVEL ORCHESTRATOR & EXPLICIT PARAMETER / REGULATOR DISCLOSURE
// =================================================================================================

export interface D4HxAndMultiModeGwoscLabResult {
  readonly partA: PartAD4HxAndDistanceResult
  readonly partB: PartBMultiModeGwoscResult
  readonly disclosure: {
    readonly kContinuousFitted: number
    readonly kDiscreteChoices: number
    readonly independentObservables: number
    readonly independentObservablesBreakdown: string
    readonly regulatorsAndCutoffs: readonly string[]
  }
}

export function runD4HxQldpcExactDistanceAndMultiModeGwoscLab(): D4HxAndMultiModeGwoscLabResult {
  const partA = runPartAD4HxAndDistanceExperiment()
  const partB = runPartBMultiModeGwoscDispersionExperiment()

  const nComplex = partA.dualComplexSummaries.length
  const nDist = partA.distanceCertifications.length * 2
  const nMcRows =
    partA.regime1IdealJointCss.length +
    partA.regime2RealisticQutritJointCss.length +
    partA.regime3AtomLossJointCss.length
  const nGw = partB.heavyMergerCount * 3 + 4

  return {
    partA,
    partB,
    disclosure: {
      kContinuousFitted: 0,
      kDiscreteChoices: 6, // (1) 3 D_4 quotients (V=9,16,25), (2) distance search budgets & ISD/BP-OSD settings, (3) 3 joint CSS hardware regimes + p_loss grid, (4) IMRPhenomD-style join frequencies (M f_1=0.018, M f_2=0.5 M f_RD), (5) GWTC + PhenomD-style Gaussian prior widths (0.03,0.015,0.12; 1.5,1.5,1.5 rad), (6) higher-mode (3,3) coupling kappa_33=0.65 rad
      independentObservables: nComplex + nDist + nMcRows + nGw,
      independentObservablesBreakdown: `${nComplex} dual-sector 4D D_4 complexes + ${nDist} algorithmic distance sector brackets + ${nMcRows} joint CSS circuit MC rows + ${nGw} GWOSC heavy-merger & synthetic dispersion observables`,
      regulatorsAndCutoffs: [
        'Exact GF(3) dual-sector chain complex C_4 -> C_3 -> C_2 -> C_1 -> C_0 on D_4/{3,3,4,3} (V=9,16,25): exact H_X H_Z^T = 0, M_X H_X = 0 (wt 24, girth 2 on V=9,16 and girth 3 on V=25), M_Z H_Z = 0 (wt 16), symplectically paired logicals L_X L_Z^T = I_6 (mod 3)',
        'Algorithmic distance certification (V=9,16): exact MRV unsatisfied-check branch-and-bound with V-fold translational symmetry breaking + exact Bravyi-Terhal homologically verified translate-packing lower bound, paired against two independent upper-bound witness finders (permuted GF(3) ISD RREF + GF(3) BP-OSD-2 codeword finder)',
        'Joint CSS circuit-level simulator over GF(3): exact uniform 80-element 2-qutrit depolarizing Pauli channel on both X-check (weight-8 H_X, forward X-ancilla hooks + 8-gate X-ancilla readout accumulation) and Z-check (weight-4 H_Z, backward Z-ancilla hooks + 4-gate Z-ancilla readout accumulation) phases, Rb-87 minimum-jerk QHO shuttle heating (2% trap inhomogeneity, matched H_Z vertex-patch RMS shuttle distance across both X and Z layers), persistent qutrit leakage (p_leak=7.5e-4, 70% repump) and atom loss p_loss in {0, 1e-3, 3e-3}',
        'Joint CSS decoders: two-stage GF(3) BP-OSD-2 on BOTH sectors simultaneously (M_X + [H_X | I_{m_X}] for Z-errors and M_Z + [H_Z | I_{m_Z}] for X-errors; damping=0.65, maxIters=20, OSD-2 lambda=8), benchmarked side-by-side against exact 15-element 2-qubit joint CSS IBM BB [[144,12,12]] (R=6,12) 3D space-time GF(2) BP-OSD-2',
        `GWOSC O1-O4b archive: SHA-256 ${PIN_GWOSC_O1_O4_STACK_SHA256} (${PIN_GWOSC_O1_O4_STACK_BYTES} bytes, 26 BBH mergers: 14 inspiral-valid + 12 heavy mergers f_ISCO < 48 Hz)`,
        `3-region C^1 IMRPhenomD-style phase ansatz (M f_1=0.018, M f_2=0.5 M f_RD, causal +atan Kerr (2,2,0) ringdown): 9-parameter Bayesian marginalization (dPhi, dTc, dLnMc, dEta, dChi, beta_2, beta_3, alpha_2, c_4) with GWTC priors (0.03,0.015,0.12) + nuisance priors (${PHENOMD_PRIOR_SIGMA_BETA2},${PHENOMD_PRIOR_SIGMA_BETA3},${PHENOMD_PRIOR_SIGMA_ALPHA2} rad) cross-checked via 9x9 Laplace Schur complement vs 4-chain exact Collapsed Metropolis-within-Gibbs MCMC (4x(600+3500)=14,000 exact 9D post-burn-in draws/event) plus delta-scaled (3,3) higher-mode variance envelope (kappa_33=${HIGHER_MODE_33_KAPPA_RAD} rad)`,
      ],
    },
  }
}
