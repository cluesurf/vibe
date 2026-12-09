// =================================================================================================
// FAULT-TOLERANT HYPERBOLIC QUTRIT COMPUTER (FTQ-3434, Q-ASC, Q-INet, SINGLE-SHOT DECODER)
// FAIL-CLOSED 8-GATE VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess),
// zero working-directory dependence (import.meta.url), fast (< 12 s, < 256 MB RSS), fail-closed.
//
// Gates:
//   FTQ-1: FTQ-3434 compiler (4 logical workloads, exact Z[zeta_9][1/6] ZX T_3-compression equality,
//          [[11,1,5]]_3 vs 15-to-1 distillation, compact 4D vs 2D surface spacetime-volume table).
//   FTQ-2: Runnable hardware emitters (OpenQASM 3.0 2-qubit-per-qutrit audit, QuEra Bloqade 2D AOD
//          non-crossing tweezer audit, Quantinuum QCCD linear-trap + junction transport audit).
//   FTQ-3: Q-ASC quantum associative computer (exact 4-T_3 RCCX_3 on 27/27 states, reversible .cmp.
//          + q-andcons zero-garbage uncompute, Durr-Hoyer q-mindex/q-maxdex + BBBV Omega(sqrt(N)),
//          QFT_3 O(1) hidden-shift speedup, {3,4,3,4} bucket-brigade qRAM logarithmic noise scaling).
//   FTQ-4: Q-INet photonic fusion interaction net (rewrite compilation, exact 81-dim Z[zeta_9][1/6]
//          AME(4,3) rho_AB=rho_AC=rho_AD=(1/9)I_9, [[24,1,8]]_3 100/100 7-erasure recovery + weight-8
//          negative control, 60-square quantum switch commutator witness 3/4 + zero spacelike signaling).
//   FTQ-5: TS single-shot GF(3) decoder reference + WGSL shader structural audit.
//   FTQ-6: Zero-dependency Rust crate results-smoke.json & results-full.json cross-language parity
//          (exact FNV-1a 64-bit WGSL digest match, 4D single-shot confinement vs 1-round 2D collapse,
//          4D hyperbolic-product Sigma_2 x Sigma_2 [[1472,18,9]]_3, exact spacetime & AME parity).
//   FTQ-7: Static Grade-A Lean 4.35.0 hygiene audit of FaultTolerantHyperbolicQutritComputer.lean
//          (exact 5 public headline theorems, 0 forbidden tokens) + wall/RSS budgets.
//   FTQ-8: 10/10 genuine live perturbed-computation negative-control mutants killed (runMutantSuite).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  auditSingleShotWgslShader,
  compileFtqAllWorkloads,
  compileQinetInteractionNetToFusions,
  computeFtqSpacetimeVolumeTable,
  computeGolay11VsBK15Distillation,
  emitFtqOpenQasm3Workload,
  emitFtqQuEraBloqadeSchedule,
  emitQuantinuumQccdSchedule,
  runBucketBrigadeQramSimulation,
  runBulk24ErasureEngine,
  runQascDurrHoyerMindexMaxdex,
  runQascQft3HiddenShiftBenchmark,
  runTsSingleShotGf3ParityReference,
  verifyExactAme43State,
  verifyQascReversibleComparatorAndAndcons,
  verifyQuantumSwitch60Square,
  verifyQuantumSwitchCausalNonseparabilityWitness,
  type FtqSpacetimeVolumeRow,
  type QascDurrHoyerReport,
  type QuantumSwitchProcessWitnessReport,
  type TsSingleShotParityReport,
} from '../../code/hardware/fault-tolerant-hyperbolic-qutrit-computer'
import {
  buildBulk24CodeSpec,
  cleanBulk24LogicalFromErasure,
} from '../../code/hardware/hyperbolic-qutrit-compiler'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/FaultTolerantHyperbolicQutritComputer.lean',
)
const WGSL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/ftq-hyperbolic-qutrit-rust/src/single_shot_gf3_decoder.wgsl',
)
const RUST_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/ftq-hyperbolic-qutrit-rust/results-smoke.json',
)
const RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/ftq-hyperbolic-qutrit-rust/results-full.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
const MAX_RSS_BYTES = 256 * 1024 * 1024

interface GateRecord {
  readonly id: string
  readonly title: string
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

function recordGate(id: string, title: string, detail: string, t0: number): void {
  const ms = Number((performance.now() - t0).toFixed(1))
  GATES.push({ id, title, detail, ms })
  console.log(`\n[PASS] ${id} (${ms} ms) | ${title}`)
  console.log(`       ${detail}`)
}

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLineComment = false
  let inString = false
  while (i < src.length) {
    const c = src[i]!
    const next = src[i + 1] ?? ''
    if (inLineComment) {
      if (c === '\n') {
        inLineComment = false
        out += '\n'
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (c === '/' && next === '-') {
        blockDepth++
        i += 2
      } else if (c === '-' && next === '/') {
        blockDepth--
        i += 2
      } else {
        if (c === '\n') out += '\n'
        i++
      }
      continue
    }
    if (inString) {
      out += c
      if (c === '\\' && i + 1 < src.length) {
        out += next
        i += 2
        continue
      }
      if (c === '"') inString = false
      i++
      continue
    }
    if (c === '"') {
      inString = true
      out += c
      i++
    } else if (c === '-' && next === '-') {
      inLineComment = true
      i += 2
    } else if (c === '/' && next === '-') {
      blockDepth = 1
      i += 2
    } else {
      out += c
      i++
    }
  }
  return out
}

// =================================================================================================
// GATE FTQ-1: FTQ-3434 COMPILER, EXACT ZX T_3 COMPRESSION, DISTILLATION & SPACETIME TABLE
// =================================================================================================

function gate1FtqCompilerAndSpacetime(): {
  readonly workloads: ReturnType<typeof compileFtqAllWorkloads>
  readonly spacetime: readonly FtqSpacetimeVolumeRow[]
} {
  const t0 = performance.now()
  const workloads = compileFtqAllWorkloads()
  assert(workloads.length === 4, `Expected 4 FTQ workloads, got ${workloads.length}`)

  let totalT3Before = 0
  let totalT3After = 0
  for (const w of workloads) {
    assert(w.exactUnitaryBefore, `${w.id} input circuit not unitary in Z[zeta_9][1/6]`)
    assert(w.exactUnitaryAfter, `${w.id} compressed circuit not unitary in Z[zeta_9][1/6]`)
    assert(w.exactMatrixEqual, `${w.id} compressed circuit broke exact Z[zeta_9][1/6] matrix equality`)
    assert(w.t3Saved > 0, `${w.id} expected positive T_3 reduction, got ${w.t3Saved}`)
    assert(w.t3After > 0, `${w.id} must remain genuinely non-Clifford after ZX compression (got t3After=${w.t3After})`)
    assert(w.gatesAfter < w.gatesBefore, `${w.id} expected gate count drop`)
    totalT3Before += w.t3Before
    totalT3After += w.t3After
  }

  const dist = computeGolay11VsBK15Distillation()
  assert(
    Math.abs(dist.golay11Threshold - (1 - 1 / Math.sqrt(3))) < 1e-6,
    `Golay threshold drift: ${dist.golay11Threshold}`,
  )
  assert(dist.golay11Threshold > dist.bk15Threshold * 2.5, 'Golay threshold should strongly beat BK15')
  assert(dist.golay11GammaLog3 < dist.bk15GammaLog3, 'log(11)/log(3) must be < log(15)/log(3)')
  assert(dist.golay11GammaAsymptotic < 1.5 && dist.bk15GammaAsymptotic > 2.4, 'Distillation gamma bounds failed')
  for (const pt of dist.points) {
    assert(pt.golay11Out < pt.pPhys, `Golay must beat bare at p=${pt.pPhys}`)
    assert(pt.golay11Out < pt.bk15Out, `Golay must beat BK15 at p=${pt.pPhys}`)
  }

  const spacetime = computeFtqSpacetimeVolumeTable()
  assert(spacetime.length === 9, `Expected 9 spacetime rows, got ${spacetime.length}`)
  for (const row of spacetime) {
    assert(
      row.epistemicTier === 'Tier C parameterized architectural projection',
      'Spacetime table must carry explicit Tier C parameterized projection label',
    )
    assert(
      row.kBlock4dEffective >= row.hyperbolic4dDistance * row.hyperbolic4dDistance,
      `4D k_eff (${row.kBlock4dEffective}) must scale with distance^2 (${row.hyperbolic4dDistance}^2)`,
    )
    assert(
      row.compressionRatio2dOver4d > 3.5,
      `Expected >3.5x symmetric Tier C spacetime advantage at p=${row.pPhys}, pL=${row.pLogicalTarget} (got ${row.compressionRatio2dOver4d})`,
    )
    assert(
      Math.abs(row.surface2dTotalVolume - (row.surface2dMemoryVolume + row.surface2dFactoryVolume)) < 1,
      '2D volume breakdown mismatch',
    )
    assert(
      Math.abs(row.hyperbolic4dTotalVolume - (row.hyperbolic4dMemoryVolume + row.hyperbolic4dFactoryVolume)) < 1,
      '4D volume breakdown mismatch',
    )
  }

  const peakRatio = Math.max(...spacetime.map(r => r.compressionRatio2dOver4d))
  const minRatio = Math.min(...spacetime.map(r => r.compressionRatio2dOver4d))
  recordGate(
    'FTQ-1',
    'FTQ-3434 Exact Z[zeta_9][1/6] Non-Clifford Compiler, Distillation & Tier C Spacetime Table',
    `4/4 genuinely non-Clifford workloads exact unitary & matrix-equal (T_3: ${totalT3Before}->${totalT3After}); Golay p_th=${dist.golay11Threshold.toFixed(4)} vs BK15 ${dist.bk15Threshold.toFixed(4)}; symmetric Tier C 2D/4D ratio ${minRatio.toFixed(2)}x..${peakRatio.toFixed(2)}x`,
    t0,
  )
  return { workloads, spacetime }
}

// =================================================================================================
// GATE FTQ-2: RUNNABLE HARDWARE EMITTERS (EXACT 4^n ZERO-LEAKAGE OpenQASM 3.0, Bloqade AOD, CONCURRENT QCCD)
// =================================================================================================

function gate2HardwareEmitters(workloads: ReturnType<typeof compileFtqAllWorkloads>): void {
  const t0 = performance.now()
  let maxQasmErr = 0
  let maxLeakErr = 0
  for (const w of workloads) {
    const qasm = emitFtqOpenQasm3Workload(w)
    assert(qasm.audit.valid, `OpenQASM 3.0 audit failed on ${w.id}: ${qasm.audit.errors.join('; ')}`)
    assert(qasm.totalQubits === 2 * w.nQutrits, `Unexpected qubit count on ${w.id}`)
    assert(
      qasm.unitaryAudit.exactUnitaryEquivalent,
      `OpenQASM 3.0 4^n unitary mismatch on ${w.id}: compErr=${qasm.unitaryAudit.maxComputationalEntryError}, unitErr=${qasm.unitaryAudit.maxUnitaryError}`,
    )
    assert(
      qasm.unitaryAudit.zeroLeakage,
      `OpenQASM 3.0 leakage detected on ${w.id}: maxLeak=${qasm.unitaryAudit.maxLeakageAmplitude}`,
    )
    if (qasm.unitaryAudit.maxComputationalEntryError > maxQasmErr) {
      maxQasmErr = qasm.unitaryAudit.maxComputationalEntryError
    }
    if (qasm.unitaryAudit.maxLeakageAmplitude > maxLeakErr) {
      maxLeakErr = qasm.unitaryAudit.maxLeakageAmplitude
    }
  }
  // Verify leaky-X3 mutant IS caught by the 4^n unitary/leakage auditor!
  const leakyMut = emitFtqOpenQasm3Workload(at(workloads, 0), { corruptLeakyX3: true })
  assert(!leakyMut.unitaryAudit.zeroLeakage, 'Leaky X3 negative control must fail zeroLeakage audit')

  const bloqade = emitFtqQuEraBloqadeSchedule()
  assert(bloqade.zeroCrossings, `QuEra Bloqade AOD audit failed: ${bloqade.audit.errors.join('; ')}`)
  assert(bloqade.audit.rowCrossings === 0 && bloqade.audit.colCrossings === 0, 'AOD crossing detected')
  assert(bloqade.bloqade.coherenceBudget.t2CoherenceMargin > 10, 'Insufficient neutral-atom T2 margin')

  const qccd = emitQuantinuumQccdSchedule()
  assert(qccd.nAncillaIons === 10, `Expected all 10 Golay X+Z ancilla ions, got ${qccd.nAncillaIons}`)
  assert(qccd.maxConcurrentGateZones >= 2, `Expected concurrent QCCD scheduling >= 2 zones, got ${qccd.maxConcurrentGateZones}`)
  assert(qccd.zeroZoneCollisions, 'Quantinuum QCCD ion zone collision detected')
  assert(qccd.zeroTeleportationViolations, 'Quantinuum QCCD ion teleportation violation detected')
  assert(qccd.totalJunctionSwaps > 0 && qccd.totalTransportCycles > 0, 'Expected nonzero QCCD transport accounting')
  assert(
    qccd.hSeriesProgram.qasmAudit.valid,
    `Quantinuum H-series OpenQASM audit failed: ${qccd.hSeriesProgram.qasmAudit.errors.join('; ')}`,
  )
  // Verify QCCD zone-collision audit is genuinely non-vacuous!
  const qccdBad = emitQuantinuumQccdSchedule({ corruptForceZoneCollision: true })
  assert(!qccdBad.zeroZoneCollisions, 'Forced QCCD zone collision negative control must fail collision audit')

  recordGate(
    'FTQ-2',
    'Runnable Zero-Leakage 4^n OpenQASM 3.0, QuEra Bloqade 2D AOD & Concurrent Quantinuum QCCD',
    `4/4 OpenQASM 3.0 64x64 exact unitary (maxErr=${maxQasmErr.toExponential(2)}, maxLeak=${maxLeakErr.toExponential(2)}); Bloqade AOD 0 crossings (${bloqade.audit.totalStepsAudited} steps); QCCD 10 X+Z checks, ${qccd.maxConcurrentGateZones}x concurrent zones, ${qccd.concurrentBatches} batches, 0 collisions, 0 teleportation`,
    t0,
  )
}

// =================================================================================================
// GATE FTQ-3: Q-ASC QUANTUM ASSOCIATIVE COMPUTER & BBBV / qRAM HONESTY
// =================================================================================================

function gate3QascAssociativeComputer(): QascDurrHoyerReport {
  const t0 = performance.now()
  const cmp = verifyQascReversibleComparatorAndAndcons()
  assert(cmp.sum3UnitaryAndOrder3, 'SUM_3 failed unitarity/order-3 check')
  assert(cmp.rccx3.t3GateCount === 4, `RCCX_3 must use strictly 4 T_3 gates, got ${cmp.rccx3.t3GateCount}`)
  assert(cmp.rccx3.exactUnitary27 && cmp.rccx3.inverseRestoresIdentity, 'RCCX_3 failed exact 27x27 unitarity')
  assert(
    cmp.rccx3.basisStatesVerified === 27,
    `RCCX_3 verified ${cmp.rccx3.basisStatesVerified}/27 basis states`,
  )
  assert(cmp.cmpExactMatches === 81 && cmp.andconsExactMatches === 81, '2-trit .cmp. / q-andcons failed')
  assert(cmp.uncomputeZeroGarbageExact && cmp.ancillaResidualError === 0, 'Nonzero ancilla garbage after uncompute')

  const dh = runQascDurrHoyerMindexMaxdex()
  assert(dh.allExactMinFound && dh.allExactMaxFound, 'Durr-Hoyer q-mindex/q-maxdex failed exact extremum')
  assert(dh.respectsBbbvLowerBound, 'Durr-Hoyer violated BBBV Omega(sqrt(N)) bound')
  assert(dh.exponentialUnstructuredSpeedupClaimed === false, 'Must never claim exponential unstructured speedup')

  const qft = runQascQft3HiddenShiftBenchmark()
  assert(qft.length === 2, 'Expected m=2,3 QFT_3 benchmarks')
  for (const r of qft) {
    assert(
      r.quantumFourierQueries === 1 &&
        r.recoveredProbability > 1 - 1e-12 &&
        r.secretVector.every((v, idx) => v === r.recoveredVector[idx]),
      `QFT_3 hidden-shift recovery failed for m=${r.mQutrits}`,
    )
  }

  const qram = runBucketBrigadeQramSimulation()
  assert(qram.logarithmicScalingVerified, 'Bucket-brigade qRAM logarithmic scaling check failed')
  assert(qram.routingNoiseCaveat.length > 30, 'Missing explicit qRAM routing-noise caveat')

  const dh81 = at(dh.rows, 2)
  recordGate(
    'FTQ-3',
    'Q-ASC Exact 4-T_3 RCCX_3, Zero-Garbage .cmp., Live Unknown-M Durr-Hoyer BBBV, QFT_3 & qRAM',
    `RCCX_3 4-T_3 exact on 27/27 states; 81/81 .cmp.+q-andcons with 0 ancilla garbage; live unknown-M N=81 q-mindex ${dh81.mindexOracleQueries} queries >= BBBV ${dh81.bbbvSingleTargetLowerBound}; QFT_3 1-query p=1.000000; qRAM O(p*log_3 N) verified`,
    t0,
  )
  return dh
}

// =================================================================================================
// GATE FTQ-4: Q-INet PHOTONIC FUSION NET, AME(4,3), [[24,1,8]]_3 ERASURE & 32x32 CAUSAL WITNESS
// =================================================================================================

function gate4QinetPhotonicFusionNet(): {
  readonly weight8Support: readonly number[]
  readonly processWitness: QuantumSwitchProcessWitnessReport
} {
  const t0 = performance.now()
  const fusion = compileQinetInteractionNetToFusions()
  assert(fusion.normalFormVerified && fusion.redexesCompiled === 4, 'Q-INet fusion compilation failed')

  const ame = verifyExactAme43State()
  assert(
    ame.stateDim === 81 &&
      ame.nonzeroAmplitudes === 9 &&
      ame.normExactOne &&
      ame.rhoABExactOneNinthI9 &&
      ame.rhoACExactOneNinthI9 &&
      ame.rhoADExactOneNinthI9 &&
      ame.totalEntryDefects === 0,
    `Exact Z[zeta_9][1/6] AME(4,3) failed: defects=${ame.totalEntryDefects}`,
  )

  const erasure = runBulk24ErasureEngine({ testedSets: 100 })
  assert(erasure.stabilizerRank === 23 && erasure.isoDefects === 0, '[[24,1,8]]_3 stabilizer integrity failed')
  assert(
    erasure.recoveredWeight7Sets === 100,
    `Expected 100/100 weight-7 erasures recovered, got ${erasure.recoveredWeight7Sets}`,
  )
  assert(
    erasure.weight8LogicalSupport.length === 8 &&
      erasure.weight8FailedCleanly &&
      erasure.allWeight7SubsetsOfW8Recovered,
    'Weight-8 negative control or 7-of-8 minimality failed',
  )

  const sw = verifyQuantumSwitch60Square()
  assert(
    sw.switchUnitary9x9 &&
      sw.branchesPairwiseDistinct &&
      sw.commutatorNonzero &&
      sw.causalWitnessEqualsThreeQuarters &&
      sw.zeroSpacelikeSignalingControlToTarget &&
      sw.zeroSpacelikeSignalingTargetToControl,
    '60-square switch failed unitarity, Weyl commutator P_diff = 3/4, or zero-signaling check',
  )

  const processWitness = verifyQuantumSwitchCausalNonseparabilityWitness()
  assert(
    processWitness.certifiesCausalNonseparability &&
      Math.abs(processWitness.witnessTrWSwitch - -0.5) < 1e-12 &&
      Math.abs(processWitness.witnessTrDefiniteAB - 3.5) < 1e-12 &&
      Math.abs(processWitness.witnessTrDefiniteBA - 3.5) < 1e-12 &&
      processWitness.projABMinLdltPivot > 0.005 &&
      processWitness.projBAMinLdltPivot > 0.005,
    '32x32 Araujo et al. process-matrix causal-nonseparability witness failed',
  )
  const defOrderBad = verifyQuantumSwitchCausalNonseparabilityWitness({ corruptEvaluateDefiniteOrder: true })
  assert(!defOrderBad.certifiesCausalNonseparability, 'Definite-order W^{A<B} must not pass causal witness')

  recordGate(
    'FTQ-4',
    'Q-INet Fusions, Exact AME(4,3), [[24,1,8]]_3 Erasure & 32x32 Process-Matrix Causal Witness',
    `AME(4,3) 0 defects; [[24,1,8]]_3 100/100 7-erasure + w8 [${erasure.weight8LogicalSupport.join(',')}] rejected; 32x32 causal witness Tr(W_switch S)=-0.500 vs definite +3.500 (LDL^T min pivots ${processWitness.projABMinLdltPivot.toFixed(4)} / ${processWitness.projBAMinLdltPivot.toFixed(4)})`,
    t0,
  )
  return { weight8Support: erasure.weight8LogicalSupport, processWitness }
}

// =================================================================================================
// GATE FTQ-5: TS SINGLE-SHOT GF(3) DECODER REFERENCE & WGSL STRUCTURAL + WEBGPU LIMIT AUDIT
// =================================================================================================

function gate5TsDecoderAndWgslAudit(): TsSingleShotParityReport {
  const t0 = performance.now()
  assert(existsSync(WGSL_PATH), `Missing WGSL shader at ${WGSL_PATH}`)
  const wgslSrc = readFileSync(WGSL_PATH, 'utf8')
  const wgslAudit = auditSingleShotWgslShader(wgslSrc)
  assert(wgslAudit.valid, `WGSL audit failed: ${wgslAudit.errors.join('; ')}`)
  assert(
    wgslAudit.fitsWebGpuDefaultLimit8 && wgslAudit.maxStorageBuffersPerStage <= 8,
    `WGSL exceeds W3C WebGPU default 8 storage buffers/stage (got ${wgslAudit.maxStorageBuffersPerStage})`,
  )

  const tsRef = runTsSingleShotGf3ParityReference()
  assert(tsRef.nData === 486 && tsRef.kLogical === 6, 'Unexpected 4D L=3 complex parameters')
  assert(
    tsRef.hxHzOrthoNonzeros === 0 && tsRef.mxHxOrthoNonzeros === 0 && tsRef.mzHzOrthoNonzeros === 0,
    '4D L=3 CSS/metacheck orthogonality failed',
  )
  assert(
    tsRef.totalFlipsMeta > 0 &&
      tsRef.totalFlipsData > 0 &&
      tsRef.totalFinalSynWt < tsRef.totalInitialSynWt,
    'TS single-shot GF(3) decoder failed syndrome reduction',
  )

  recordGate(
    'FTQ-5',
    'TS Real-Time Single-Shot GF(3) Reference & WGSL Compute Shader Audit',
    `WGSL valid (@workgroup_size(64), <=${wgslAudit.maxStorageBuffersPerStage}/8 storage buffers/stage); 4D L=3 [[486,6,9]]_3 ortho=0/0/0; syn_wt ${tsRef.totalInitialSynWt}->${tsRef.totalFinalSynWt}; digest=${tsRef.fnv1a64Hex}`,
    t0,
  )
  return tsRef
}

// =================================================================================================
// GATE FTQ-6: ZERO-DEPENDENCY RUST CRATE PARITY (results-smoke.json & results-full.json)
// =================================================================================================

interface RustTrialRow {
  readonly p_data: number
  readonly p_meas: number
  readonly rounds: number
  readonly trials: number
  readonly mean_residual_rate_r1: number
  readonly mean_residual_rate_r10: number
  readonly mean_residual_rate_r20: number
  readonly final_logical_survival: number
  readonly decode_us_per_round: number
}

interface RustResultsPayload {
  readonly mode: string
  readonly total_wall_ms: number
  readonly single_shot_4d_toric_l3: {
    readonly n_data: number
    readonly k_logical: number
    readonly logical_x_count: number
    readonly logical_z_count: number
    readonly distance_upper_bound: number
    readonly distance_certified_exact: boolean
    readonly hx_hz_ortho_nz: number
    readonly mx_hx_ortho_nz: number
    readonly mz_hz_ortho_nz: number
    readonly trials: readonly RustTrialRow[]
  }
  readonly single_shot_4d_hyperbolic_product: {
    readonly n_data: number
    readonly k_logical: number
    readonly logical_x_count: number
    readonly logical_z_count: number
    readonly distance_upper_bound: number
    readonly distance_certified_exact: boolean
    readonly hx_hz_ortho_nz: number
    readonly mx_hx_ortho_nz: number
    readonly mz_hz_ortho_nz: number
    readonly trials: readonly RustTrialRow[]
  }
  readonly baseline_2d_surface_codes: readonly {
    readonly l: number
    readonly n_data: number
    readonly logical_x_count: number
    readonly logical_z_count: number
    readonly hx_hz_ortho_nz: number
    readonly trials: readonly RustTrialRow[]
  }[]
  readonly wgsl_decoder_parity: {
    readonly wgsl_structure_valid: boolean
    readonly test_vectors: number
    readonly mx_num_colors: number
    readonly hx_num_colors: number
    readonly total_flips_meta: number
    readonly total_flips_data: number
    readonly total_initial_syn_wt: number
    readonly total_final_syn_wt: number
    readonly fnv1a_64_hex: string
  }
  readonly ame43_exact: {
    readonly state_dim: number
    readonly rho_ab_exact_id9: boolean
    readonly rho_ac_exact_id9: boolean
    readonly rho_ad_exact_id9: boolean
    readonly total_entry_defects: number
  }
  readonly bulk24_erasure_sweep: {
    readonly iso_defects: number
    readonly tested_weight7_sets: number
    readonly recovered_weight7_sets: number
    readonly weight8_logical_support: readonly number[]
    readonly weight8_negative_control_failed_cleanly: boolean
  }
  readonly quantum_switch_causal_witness: {
    readonly hilbert_dim: number
    readonly trace_w_switch: number
    readonly trace_w_switch_sq: number
    readonly witness_tr_w_switch: number
    readonly witness_tr_definite_ab: number
    readonly witness_tr_definite_ba: number
    readonly proj_ab_min_ldlt_pivot: number
    readonly proj_ba_min_ldlt_pivot: number
    readonly proj_ab_ldlt_recon_err: number
    readonly proj_ba_ldlt_recon_err: number
    readonly certifies_causal_nonseparability: boolean
  }
  readonly ftq_spacetime_table: readonly {
    readonly epistemic_tier: string
    readonly p_phys: number
    readonly p_logical_target: number
    readonly surface2d_distance: number
    readonly hyperbolic4d_distance: number
    readonly hyperbolic4d_k_eff: number
    readonly surface2d_volume: number
    readonly hyperbolic4d_volume: number
    readonly compression_ratio_2d_over_4d: number
  }[]
  readonly qasc_scaling: readonly {
    readonly m_qutrits: number
    readonly n_entries: number
    readonly grover_min_queries: number
    readonly grover_min_found_value: number
    readonly bbbv_lower_bound: number
    readonly qft3_hidden_shift_queries: number
    readonly qft3_peak_prob: number
    readonly classical_birthday_bound: number
  }[]
}

function gate6RustCrossLanguageParity(
  tsRef: TsSingleShotParityReport,
  tsSpacetime: readonly FtqSpacetimeVolumeRow[],
  tsDurrHoyer: QascDurrHoyerReport,
  tsProcessWitness: QuantumSwitchProcessWitnessReport,
): string {
  const t0 = performance.now()
  assert(existsSync(RUST_SMOKE_PATH), `Missing Rust smoke results at ${RUST_SMOKE_PATH}`)
  assert(existsSync(RUST_FULL_PATH), `Missing Rust full results at ${RUST_FULL_PATH}`)

  const smoke = JSON.parse(readFileSync(RUST_SMOKE_PATH, 'utf8')) as RustResultsPayload
  const full = JSON.parse(readFileSync(RUST_FULL_PATH, 'utf8')) as RustResultsPayload

  for (const res of [smoke, full]) {
    // 1. Complete dual-cocycle L_Z & primal L_X bases across ALL 3 CSS codes (C1)
    assert(
      res.single_shot_4d_toric_l3.n_data === 486 &&
        res.single_shot_4d_toric_l3.k_logical === 6 &&
        res.single_shot_4d_toric_l3.logical_x_count === 6 &&
        res.single_shot_4d_toric_l3.logical_z_count === 6 &&
        res.single_shot_4d_toric_l3.distance_upper_bound === 9 &&
        res.single_shot_4d_toric_l3.distance_certified_exact === true &&
        res.single_shot_4d_toric_l3.hx_hz_ortho_nz === 0 &&
        res.single_shot_4d_toric_l3.mx_hx_ortho_nz === 0 &&
        res.single_shot_4d_toric_l3.mz_hz_ortho_nz === 0,
      `Rust 4D Toric L=3 complete-basis check failed (${res.mode})`,
    )
    assert(
      res.single_shot_4d_hyperbolic_product.n_data === 1472 &&
        res.single_shot_4d_hyperbolic_product.k_logical === 18 &&
        res.single_shot_4d_hyperbolic_product.logical_x_count === 18 &&
        res.single_shot_4d_hyperbolic_product.logical_z_count === 18 &&
        res.single_shot_4d_hyperbolic_product.distance_upper_bound <= 9 &&
        res.single_shot_4d_hyperbolic_product.distance_certified_exact === false &&
        res.single_shot_4d_hyperbolic_product.hx_hz_ortho_nz === 0 &&
        res.single_shot_4d_hyperbolic_product.mx_hx_ortho_nz === 0 &&
        res.single_shot_4d_hyperbolic_product.mz_hz_ortho_nz === 0,
      `Rust 4D Hyperbolic-Product Sigma_2 x Sigma_2 complete 18/18 basis check failed (${res.mode})`,
    )
    for (const s2d of res.baseline_2d_surface_codes) {
      assert(
        s2d.logical_x_count === 2 && s2d.logical_z_count === 2 && s2d.hx_hz_ortho_nz === 0,
        `Rust 2D Surface L=${s2d.l} complete 2/2 basis check failed (${res.mode})`,
      )
    }

    // 2. Single-shot confinement beats 1-round 2D L=7 baseline under syndrome noise at p=0.005 & p=0.010
    const r4p005 = at(res.single_shot_4d_toric_l3.trials, 0)
    const r4p010 = at(res.single_shot_4d_toric_l3.trials, 1)
    const r2L7 = at(res.baseline_2d_surface_codes, 2)
    assert(r2L7.l === 7 && r2L7.hx_hz_ortho_nz === 0, '2D L=7 baseline mismatch')
    const r2L7p005 = at(r2L7.trials, 0)
    const r2L7p010 = at(r2L7.trials, 1)
    assert(
      r4p005.mean_residual_rate_r20 < r2L7p005.mean_residual_rate_r20 &&
        r4p010.mean_residual_rate_r20 < r2L7p010.mean_residual_rate_r20 &&
        r4p010.final_logical_survival > r2L7p010.final_logical_survival,
      `4D single-shot must strictly beat 1-round 2D L=7 under noisy syndrome (${res.mode})`,
    )

    // 3. Bit-for-bit WGSL parity digest match between Rust and TS
    const wp = res.wgsl_decoder_parity
    assert(
      wp.wgsl_structure_valid &&
        wp.test_vectors === tsRef.testVectors &&
        wp.mx_num_colors === tsRef.mxNumColors &&
        wp.hx_num_colors === tsRef.hxNumColors &&
        wp.total_flips_meta === tsRef.totalFlipsMeta &&
        wp.total_flips_data === tsRef.totalFlipsData &&
        wp.total_initial_syn_wt === tsRef.totalInitialSynWt &&
        wp.total_final_syn_wt === tsRef.totalFinalSynWt &&
        wp.fnv1a_64_hex === tsRef.fnv1a64Hex,
      `TS vs Rust WGSL parity mismatch (${res.mode}): TS=${tsRef.fnv1a64Hex}, Rust=${wp.fnv1a_64_hex}`,
    )

    // 4. Exact AME(4,3), [[24,1,8]]_3 erasure sweep & 32x32 process-matrix causal witness parity
    assert(
      res.ame43_exact.state_dim === 81 &&
        res.ame43_exact.rho_ab_exact_id9 &&
        res.ame43_exact.rho_ac_exact_id9 &&
        res.ame43_exact.rho_ad_exact_id9 &&
        res.ame43_exact.total_entry_defects === 0,
      `Rust AME(4,3) failed (${res.mode})`,
    )
    assert(
      res.bulk24_erasure_sweep.iso_defects === 0 &&
        res.bulk24_erasure_sweep.recovered_weight7_sets === res.bulk24_erasure_sweep.tested_weight7_sets &&
        res.bulk24_erasure_sweep.weight8_logical_support.length === 8 &&
        res.bulk24_erasure_sweep.weight8_negative_control_failed_cleanly,
      `Rust [[24,1,8]]_3 erasure sweep failed (${res.mode})`,
    )
    const qw = res.quantum_switch_causal_witness
    assert(
      qw.certifies_causal_nonseparability &&
        Math.abs(qw.witness_tr_w_switch - tsProcessWitness.witnessTrWSwitch) < 1e-6 &&
        Math.abs(qw.proj_ab_min_ldlt_pivot - tsProcessWitness.projABMinLdltPivot) < 1e-5 &&
        Math.abs(qw.proj_ba_min_ldlt_pivot - tsProcessWitness.projBAMinLdltPivot) < 1e-5,
      `Rust vs TS 32x32 quantum-switch causal witness mismatch (${res.mode})`,
    )

    // 5. Exact Tier C spacetime-volume table parity with TS (M1)
    assert(res.ftq_spacetime_table.length === tsSpacetime.length, 'Spacetime table length mismatch')
    for (let i = 0; i < tsSpacetime.length; i++) {
      const rr = at(res.ftq_spacetime_table, i)
      const tr = at(tsSpacetime, i)
      const relDiff =
        Math.abs(rr.compression_ratio_2d_over_4d - tr.compressionRatio2dOver4d) /
        Math.max(1, tr.compressionRatio2dOver4d)
      assert(
        rr.epistemic_tier === tr.epistemicTier &&
          rr.surface2d_distance === tr.surface2dDistance &&
          rr.hyperbolic4d_distance === tr.hyperbolic4dDistance &&
          rr.hyperbolic4d_k_eff === tr.kBlock4dEffective &&
          relDiff < 1e-5,
        `Rust vs TS spacetime mismatch at row ${i}: ${rr.compression_ratio_2d_over_4d} vs ${tr.compressionRatio2dOver4d}`,
      )
    }

    // 6. Exact integer parity on live unknown-M Durr-Hoyer & QFT_3 hidden-shift (M8)
    assert(res.qasc_scaling.length === tsDurrHoyer.rows.length, 'Q-ASC scaling row length mismatch')
    for (let i = 0; i < tsDurrHoyer.rows.length; i++) {
      const rq = at(res.qasc_scaling, i)
      const tq = at(tsDurrHoyer.rows, i)
      assert(
        rq.m_qutrits === tq.mQutrits &&
          rq.n_entries === tq.nEntries &&
          rq.grover_min_queries === tq.mindexOracleQueries &&
          rq.grover_min_found_value === 0 &&
          rq.bbbv_lower_bound === tq.bbbvSingleTargetLowerBound &&
          rq.qft3_hidden_shift_queries === 1 &&
          rq.qft3_peak_prob > 1 - 1e-6,
        `Rust vs TS live unknown-M Durr-Hoyer mismatch at m=${tq.mQutrits}: Rust=${rq.grover_min_queries} vs TS=${tq.mindexOracleQueries}`,
      )
    }
  }

  const r4Full = at(full.single_shot_4d_toric_l3.trials, 0)
  const rHypFull = at(full.single_shot_4d_hyperbolic_product.trials, 0)
  const r2Full = at(at(full.baseline_2d_surface_codes, 2).trials, 0)
  recordGate(
    'FTQ-6',
    'Zero-Dependency Rust Single-Shot Benchmark & Exact TS/Rust Cross-Language Parity',
    `full wall=${full.total_wall_ms.toFixed(1)} ms; complete dual-cocycle bases 6/6, 18/18, 2/2; WGSL digest=${full.wgsl_decoder_parity.fnv1a_64_hex}; exact TS=Rust Durr-Hoyer queries (${tsDurrHoyer.rows.map(r => r.mindexOracleQueries).join('/')}); p=0.005 R=20: 4D L=3 surv=${(r4Full.final_logical_survival * 100).toFixed(1)}%, Sigma_2xSigma_2 surv=${(rHypFull.final_logical_survival * 100).toFixed(1)}%, 1-rnd 2D L=7 surv=${(r2Full.final_logical_survival * 100).toFixed(1)}%`,
    t0,
  )
  return full.wgsl_decoder_parity.fnv1a_64_hex
}

// =================================================================================================
// GATE FTQ-7: STATIC GRADE-A LEAN 4.35.0 HYGIENE AUDIT & WALL/RSS BUDGETS
// =================================================================================================

function gate7LeanHygieneAndBudgets(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module at ${LEAN_MODULE_PATH}`)
  const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const lines = src.split('\n')

  assert(lines[0]?.trim() === 'module', 'Lean file must start with `module` on line 1')
  assert(src.includes('@[expose] public section'), 'Missing `@[expose] public section`')
  assert(
    src.trimEnd().endsWith('\nend') || src.trimEnd() === 'end',
    'Missing closing `end` for `@[expose] public section`',
  )
  assert(src.includes('set_option autoImplicit false'), 'Missing `set_option autoImplicit false`')

  const head60 = lines.slice(0, 60).join('\n')
  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]+)/.exec(head60)
  const dnpMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]+)/.exec(head60)
  assert(scopeMatch && scopeMatch[1] && scopeMatch[1].trim().length >= 20, 'Missing/short Scope: in top 60 lines')
  assert(dnpMatch && dnpMatch[1] && dnpMatch[1].trim().length >= 20, 'Missing/short Does not prove: in top 60 lines')

  const sourceForbidden: ReadonlyArray<readonly [string, RegExp]> = [
    ['em-dash', /\u2014/],
    ['en-dash', /\u2013/],
    ['home-path', /\/(Users|home)\/[A-Za-z0-9._-]+\//],
    ['private-notes', /\bnote\/project\//],
    ['worktree-path', /\b[A-Za-z0-9_-]+\.worktree\//],
    ['local-hostname', /\b[A-Za-z0-9-]+\.local\b/],
  ]
  for (const [label, re] of sourceForbidden) {
    assert(!re.test(src), `Forbidden Lean source pattern (${label}) matched: ${re}`)
  }

  const codeOnly = stripLeanComments(src)
  const forbidden = [
    /\bsorry\b/,
    /\badmit\b/,
    /\bsorryAx\b/,
    /\baxiom\b/,
    /\bopaque\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /\blemma\b/,
    /\bopen\s+(?:scoped\s+)?Classical\b/,
    /^\s*classical\b/m,
    /^\s*import\s+Mathlib\s*$/m,
  ]
  for (const re of forbidden) {
    assert(!re.test(codeOnly), `Forbidden Lean token matched: ${re}`)
  }

  const expectedHeadlines = [
    'thm_ftq_golay11_distillation_beats_bare',
    'thm_ftq_ame43_all_bipartitions_bijective',
    'thm_ftq_quantum_switch_noncommutative_witness',
    'thm_ftq_qasc_reversible_comparator_bijection',
    'thm_ftq_single_shot_spacetime_advantage',
  ]
  const publicTheorems = [...codeOnly.matchAll(/^(?!private\s+)theorem\s+([A-Za-z0-9_']+)/gm)].map(
    m => m[1]!,
  )
  assert(
    publicTheorems.length === 5,
    `Expected exact 5 public headline theorems, got ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
  )
  for (const name of expectedHeadlines) {
    assert(publicTheorems.includes(name), `Missing expected public headline theorem ${name}`)
  }

  const elapsedMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(elapsedMs < MAX_WALL_MS, `Wall budget exceeded: ${elapsedMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)

  recordGate(
    'FTQ-7',
    'Static Grade-A Lean 4.35.0 Hygiene Audit & Runtime Wall/RSS Budgets',
    `Exact 5/5 public headlines verified, 0 forbidden tokens, wall=${elapsedMs.toFixed(1)} ms, rss=${(rssBytes / 1048576).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// GATE FTQ-8: 10/10 GENUINE LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS
// =================================================================================================

async function gate8TenLiveMutants(
  rustWgslDigest: string,
  weight8Support: readonly number[],
): Promise<void> {
  const t0 = performance.now()

  const mutants: MutantCase[] = [
    {
      id: 'M1',
      name: 'corrupt-t3-compression-matrix-equality',
      description: 'Corrupting phase-polynomial compression breaks exact Z[zeta_9][1/6] 27x27 matrix equality',
      run: () => {
        const bad = compileFtqAllWorkloads({ corruptDropPhase: true })
        assertMutantRejected(
          () => bad.every(w => w.exactMatrixEqual),
          'M1 corrupted T_3 compression fails exact Z[zeta_9][1/6] matrix equality',
        )
      },
    },
    {
      id: 'M2',
      name: 'break-aod-non-crossing-tweezer-order',
      description: 'Swapping two horizontal AOD tweezer destinations triggers column-crossing audit rejection',
      run: () => {
        const bad = emitFtqQuEraBloqadeSchedule({ corruptInjectCrossing: true })
        assertMutantRejected(
          () => bad.zeroCrossings && bad.audit.colCrossings === 0,
          'M2 swapped AOD horizontal trajectories rejected by non-crossing verifier',
        )
      },
    },
    {
      id: 'M3',
      name: 'drop-rccx3-cmp-ancilla-uncompute',
      description: 'Skipping reversible .cmp. ancilla uncomputation leaves nonzero residual garbage across inputs',
      run: () => {
        const bad = verifyQascReversibleComparatorAndAndcons({ corruptSkipUncompute: true })
        assertMutantRejected(
          () => bad.uncomputeZeroGarbageExact && bad.ancillaResidualError === 0,
          'M3 skipped .cmp. uncompute leaves nonzero residual ancilla garbage',
        )
      },
    },
    {
      id: 'M4',
      name: 'violate-bbbv-unstructured-query-bound',
      description: 'Claiming O(1) unstructured q-mindex query count violates BBBV Omega(sqrt(N)) lower bound',
      run: () => {
        const bad = runQascDurrHoyerMindexMaxdex({ corruptClaimSubSqrt: true })
        assertMutantRejected(
          () => bad.respectsBbbvLowerBound,
          'M4 sub-sqrt(N) unstructured search claim violates BBBV lower bound',
        )
      },
    },
    {
      id: 'M5',
      name: 'corrupt-ame43-bipartition-coeff-2-to-1',
      description: 'Perturbing AME(4,3) codeword coefficient 2 -> 1 breaks rho_AC and rho_AD = (1/9) I_9',
      run: () => {
        const bad = verifyExactAme43State({ corruptCoeff2To1: true })
        assertMutantRejected(
          () => bad.rhoABExactOneNinthI9 && bad.rhoACExactOneNinthI9 && bad.rhoADExactOneNinthI9,
          'M5 corrupted AME(4,3) coefficient breaks maximal 9x9 entanglement on AC/AD cuts',
        )
      },
    },
    {
      id: 'M6',
      name: 'exceed-weight7-erasure-on-weight8-logical',
      description: 'Attempting erasure recovery on weight-8 logical support fails cleanly in GF(3) elimination',
      run: () => {
        const spec = buildBulk24CodeSpec()
        const bad = cleanBulk24LogicalFromErasure(spec, weight8Support)
        assertMutantRejected(
          () => bad.recoverable,
          'M6 weight-8 logical support is strictly unrecoverable on [[24,1,8]]_3',
        )
      },
    },
    {
      id: 'M7',
      name: 'commuting-switch-and-definite-order-fail-witnesses',
      description: 'Commuting (Z_3, Z_3) collapses 60-square Weyl commutator P_diff to 0 AND definite-order W^{A<B} fails 32x32 causal witness',
      run: () => {
        const badComm = verifyQuantumSwitch60Square({ corruptCommutingOps: true })
        const badOrder = verifyQuantumSwitchCausalNonseparabilityWitness({
          corruptEvaluateDefiniteOrder: true,
        })
        assertMutantRejected(
          () =>
            badComm.commutatorNonzero &&
            badComm.causalWitnessEqualsThreeQuarters &&
            badOrder.certifiesCausalNonseparability,
          'M7 commuting switch collapses Weyl commutator witness and definite-order process fails causal-nonseparability witness',
        )
      },
    },
    {
      id: 'M8',
      name: 'break-4d-css-hx-hz-orthogonality',
      description: 'Flipping one entry in 4D H_X breaks H_X H_Z^T = 0 mod 3 orthogonality',
      run: () => {
        const bad = runTsSingleShotGf3ParityReference({ corruptHxHz: true })
        assertMutantRejected(
          () => bad.hxHzOrthoNonzeros === 0,
          'M8 perturbed H_X breaks CSS orthogonality H_X H_Z^T = 0 mod 3',
        )
      },
    },
    {
      id: 'M9',
      name: 'break-4d-metacheck-mx-hx-orthogonality',
      description: 'Flipping one entry in 4D M_X breaks M_X H_X = 0 mod 3 single-shot metacheck identity',
      run: () => {
        const bad = runTsSingleShotGf3ParityReference({ corruptMxHx: true })
        assertMutantRejected(
          () => bad.mxHxOrthoNonzeros === 0,
          'M9 perturbed M_X breaks metacheck identity M_X H_X = 0 mod 3',
        )
      },
    },
    {
      id: 'M10',
      name: 'skip-wgsl-metacheck-stage-breaks-rust-parity',
      description: 'Skipping the WGSL metacheck repair stage breaks bit-for-bit FNV-1a 64-bit parity with Rust',
      run: () => {
        const bad = runTsSingleShotGf3ParityReference({ corruptParityStep: true })
        assertMutantRejected(
          () => bad.fnv1a64Hex === rustWgslDigest,
          'M10 skipped WGSL metacheck repair breaks Rust FNV-1a 64-bit parity digest',
        )
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  for (const r of summary.results) {
    console.log(`  [${r.killed ? 'KILLED' : 'SURVIVED'}] ${r.id} (${r.name}, ${r.ms} ms): ${r.reason}`)
  }
  assert(
    summary.killed === 10 && summary.survived === 0,
    `Mutant suite failed: killed=${summary.killed}/${summary.total}, survived=${summary.survived}`,
  )

  recordGate(
    'FTQ-8',
    '10/10 Genuine Live Perturbed-Computation Negative-Control Mutants',
    `${summary.killed}/${summary.total} live mutants killed, 0 survivors`,
    t0,
  )
}

// =================================================================================================
// MAIN ENTRYPOINT
// =================================================================================================

async function main(): Promise<void> {
  console.log('===================================================================================')
  console.log('FAULT-TOLERANT HYPERBOLIC QUTRIT COMPUTER: 8-GATE FAIL-CLOSED VERIFIER')
  console.log('===================================================================================')

  const { workloads, spacetime } = gate1FtqCompilerAndSpacetime()
  gate2HardwareEmitters(workloads)
  const dh = gate3QascAssociativeComputer()
  const { weight8Support, processWitness } = gate4QinetPhotonicFusionNet()
  const tsRef = gate5TsDecoderAndWgslAudit()
  const rustWgslDigest = gate6RustCrossLanguageParity(tsRef, spacetime, dh, processWitness)
  gate7LeanHygieneAndBudgets()
  await gate8TenLiveMutants(rustWgslDigest, weight8Support)

  const totalMs = Number((performance.now() - START_MS).toFixed(1))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(1))

  console.log('\n===================================================================================')
  console.log(`ALL ${GATES.length}/${GATES.length} GATES PASSED | wall=${totalMs} ms | rss=${rssMb} MB`)
  console.log('===================================================================================')
}

main().catch((err: unknown) => {
  console.error(err)
  process.exit(1)
})
