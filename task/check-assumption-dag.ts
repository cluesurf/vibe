// Machine-checked Assumption & Epistemic Dependency DAG gate for `code/proof/Vibe/**/*.lean`.
//
// Fail-closed structural and epistemic invariants:
// 1. Scans every `.lean` file under `code/proof/Vibe/` and classifies every module into a
//    strict epistemic layer (`base`, `generated`, `core_substrate`, `compute_lab`,
//    `effective_bridge`, `frontier_boundary`), refusing unclassified modules.
// 2. Joins per-module headline theorem counts and axiom unions from `code/proof/comparator.json`,
//    allowing only `{Classical.choice, propext, Quot.sound}` and verifying the total count.
// 3. Verifies zero broken imports, 100% acyclicity via Kahn's topological sort, and 100%
//    transitive reachability of every module from `code/proof/Vibe.lean`.
// 4. Enforces strict upward epistemic layer monotonicity across all direct `Vibe.*` imports
//    and enforces `directVibeImports = []` and `headlineTheoremCount = 0` on `Vibe.Generated.*`.
// 5. Compares the deterministic JSON serialization byte-for-byte against
//    `code/proof/assumption-dag.json` (or writes it on `--commit`; `--report` prints a full
//    read-only DAG report without enforcing the freeze file).
//
//   npx tsx --no-warnings=ExperimentalWarning task/check-assumption-dag.ts
//   npx tsx --no-warnings=ExperimentalWarning task/check-assumption-dag.ts --report
//   npx tsx --no-warnings=ExperimentalWarning task/check-assumption-dag.ts --commit

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, posix, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export type EpistemicLayer =
  | 'base'
  | 'generated'
  | 'core_substrate'
  | 'compute_lab'
  | 'effective_bridge'
  | 'frontier_boundary'
  | 'quarantined_legacy'

export type EpistemicScope =
  | 'pure_algebraic'
  | 'generated_certificate'
  | 'discrete_substrate'
  | 'reversible_computation'
  | 'effective_extension'
  | 'frontier_closure'
  | 'quarantined_legacy'

export type ModuleDagEntry = {
  readonly module: string
  readonly file: string
  readonly isLeanModule: boolean
  readonly layer: EpistemicLayer
  readonly epistemicScope: EpistemicScope
  readonly headlineTheoremCount: number
  readonly axiomUnion: readonly string[]
  readonly depth: number
  readonly directVibeImports: readonly string[]
  readonly transitiveVibeImports: readonly string[]
}

export type AssumptionDagPayload = {
  readonly schemaVersion: 1
  readonly toolchain: string
  readonly moduleCount: number
  readonly leanModuleCount: number
  readonly theoremCount: number
  readonly maxDepth: number
  readonly allowedAxioms: readonly string[]
  readonly layerOrder: readonly EpistemicLayer[]
  readonly layerCounts: Readonly<Record<EpistemicLayer, number>>
  readonly layerTheoremCounts: Readonly<Record<EpistemicLayer, number>>
  readonly rootModule: 'Vibe'
  readonly rootDirectImports: readonly string[]
  readonly modules: readonly ModuleDagEntry[]
}

export type AssumptionDagAudit = {
  readonly payload: AssumptionDagPayload | null
  readonly serialized: string | null
  readonly failures: readonly string[]
  readonly lines: readonly string[]
}

export type CheckAssumptionDagOptions = {
  readonly commit?: boolean
  readonly report?: boolean
}

type ComparatorTheoremRecord = {
  readonly name: string
  readonly module: string
  readonly signature: string
  readonly axioms: readonly string[]
}

type ComparatorFile = {
  readonly toolchain: string
  readonly theoremCount: number
  readonly allowedAxioms: readonly string[]
  readonly theorems: readonly ComparatorTheoremRecord[]
}

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PROOF_DIR = join(REPO_ROOT, 'code', 'proof')
const VIBE_DIR = join(PROOF_DIR, 'Vibe')
const VIBE_ROOT_FILE = join(PROOF_DIR, 'Vibe.lean')
const COMPARATOR_PATH = join(PROOF_DIR, 'comparator.json')
const DAG_FREEZE_PATH = join(PROOF_DIR, 'assumption-dag.json')

const ALLOWED_AXIOMS = new Set(['Classical.choice', 'propext', 'Quot.sound'])

const LAYER_ORDER: readonly EpistemicLayer[] = [
  'base',
  'generated',
  'core_substrate',
  'compute_lab',
  'effective_bridge',
  'frontier_boundary',
  'quarantined_legacy',
]

const LAYER_TO_SCOPE: Readonly<Record<EpistemicLayer, EpistemicScope>> = {
  base: 'pure_algebraic',
  generated: 'generated_certificate',
  core_substrate: 'discrete_substrate',
  compute_lab: 'reversible_computation',
  effective_bridge: 'effective_extension',
  frontier_boundary: 'frontier_closure',
  quarantined_legacy: 'quarantined_legacy',
}

const ALLOWED_IMPORTS_BY_LAYER: Readonly<Record<EpistemicLayer, ReadonlySet<EpistemicLayer>>> = {
  base: new Set<EpistemicLayer>(['base']),
  generated: new Set<EpistemicLayer>([]),
  core_substrate: new Set<EpistemicLayer>([
    'base',
    'generated',
    'core_substrate',
    'compute_lab',
  ]),
  compute_lab: new Set<EpistemicLayer>([
    'base',
    'generated',
    'core_substrate',
    'compute_lab',
  ]),
  effective_bridge: new Set<EpistemicLayer>([
    'base',
    'generated',
    'core_substrate',
    'compute_lab',
    'effective_bridge',
  ]),
  frontier_boundary: new Set<EpistemicLayer>([
    'base',
    'generated',
    'core_substrate',
    'compute_lab',
    'effective_bridge',
    'frontier_boundary',
  ]),
  quarantined_legacy: new Set<EpistemicLayer>([
    'base',
    'generated',
    'core_substrate',
    'compute_lab',
    'effective_bridge',
    'frontier_boundary',
    'quarantined_legacy',
  ]),
}

const CORE_SUBSTRATE_MODULES = new Set<string>([
  'Vibe.Tone',
  'Vibe.Algebra',
  'Vibe.Rule',
  'Vibe.Geometry',
  'Vibe.SchurGap',
  'Vibe.Uniqueness4D',
  'Vibe.CoxeterTransport',
  'Vibe.FockBeat',
  'Vibe.Chirality',
  'Vibe.CuspGrowth',
  'Vibe.Quantum',
  'Vibe.QuantumGates',
  'Vibe.QuantumBoundary',
  'Vibe.QuantumMemory',
  'Vibe.Countermodels',
  'Vibe.ParityUniqueness',
  'Vibe.CausalFoliation',
  'Vibe.SpectralSharp',
  'Vibe.SpectralSharpExt',
  'Vibe.SpectralAndContours',
  'Vibe.SpectralAlgebraicity',
  'Vibe.BallisticDoublon',
  'Vibe.HolographicCode',
  'Vibe.HolographicCodeExt',
  'Vibe.HolographicCodes',
  'Vibe.D4MassGap',
  'Vibe.D4MassGapExt',
  'Vibe.CompositeTrion',
  'Vibe.DynamicalHolography',
  'Vibe.UniversalityObstructions',
  'Vibe.NoContraction',
  'Vibe.PairRules',
  'Vibe.PartitionedStep',
  'Vibe.LineScattering',
  'Vibe.WireInvariant',
  'Vibe.ChiralUniversality',
  'Vibe.TracklessEmergence',
  'Vibe.TracklessAndSpectralClosure',
  'Vibe.FullSymmetryAndMinState',
  'Vibe.FoundationalKernelClosure',
  'Vibe.MultiBodyPersistence3434',
  'Vibe.CyclotomicBoundStatesAndCompactonThreshold',
  'Vibe.HyperbolicTernaryQLDPCAndD4Isoperimetry',
  'Vibe.HurwitzCompositionAlgebra',
  'Vibe.UniformSteinbergContoursAndCatalystFreeCA',
  'Vibe.HyperbolicGreedyRoutingAndLocalWF4Coin',
  'Vibe.RACGCartierFoataBijectionAndCensus',
  'Vibe.SpectralDepth4Data',
  'Vibe.SpectralDepth4Bracket',
  'Vibe.DistributedAssociativeMemory3434',
  'Vibe.HyperbolicMorphismsAndDistortion',
])

const EFFECTIVE_BRIDGE_MODULES = new Set<string>([
  'Vibe.Gauge',
  'Vibe.Limits',
  'Vibe.BreakthroughAlgebra',
  'Vibe.StandardModelCore',
  'Vibe.StandardModelMathlib',
  'Vibe.LogicEmergence',
  'Vibe.CanonicalUVRule',
  'Vibe.StandardModelPrecision',
  'Vibe.PlebanskiDarkFlux',
  'Vibe.BornAndZeno',
  'Vibe.FlavorAndHiggsClosure',
  'Vibe.LorentzYMUnimodularCC',
  'Vibe.LorentzBoost',
  'Vibe.YMSymanzikMC',
  'Vibe.LorentzPoincare',
  'Vibe.YMContinuumReduction',
  'Vibe.CurvedHoneycombBridge',
  'Vibe.NonlinearGravityGR',
  'Vibe.DynSMGAndQCD',
  'Vibe.ModularFlavorHiggs',
  'Vibe.BellVacuumAtomic',
  'Vibe.MultiscaleHierarchies',
  'Vibe.BareUMultiBodySpin1',
  'Vibe.LorentzCurvedQFTUV',
  'Vibe.NonlinearReggeEvaporation',
  'Vibe.MultiscaleHyperbolicSimulation',
  'Vibe.DiscreteToContinuousHomomorphism',
  'Vibe.PlanckLengthMeshRatio',
  'Vibe.ChiralWalkAndCurvedHorizon',
  'Vibe.HyperbolicSystoleAndSubstrates',
  'Vibe.PhysicsWallsAndIdentifiability',
  'Vibe.ObserverPatchReggeEquilibrium',
  'Vibe.CanonicalUnifiedQCA',
  'Vibe.SpectralHomologyAndBoundStates',
  'Vibe.WalkInducedGravityAndHorizonEntropy',
  'Vibe.TensorJacobsonAndHyperbolicBath',
  'Vibe.CrossSectorLocksAndQCAFoundations',
  'Vibe.HyperbolicInteractionNetsAndPebbling',
  'Vibe.D4LatticeQuantizationAndHyperbolicRouting',
  'Vibe.HolographicMERAAndBetheSystolicD4',
  'Vibe.CyclotomicQutritUniversalGatesAndSurgery',
  'Vibe.CompactHyperbolic4DQLDPC',
  'Vibe.LatticeQuantizationAndHyperbolicCrypto',
  'Vibe.QuantumAndLatticeCryptography3434',
  'Vibe.HyperOptimizedTernaryQuantumAlgorithms',
  'Vibe.HyperbolicDataStructuresAndModelRanking',
  'Vibe.PotterHyperbolicAssociativeMesh',
  'Vibe.HyperbolicTreeOfKnowledge',
  'Vibe.ReversibleInteractionNets3434',
  'Vibe.AssociativeHyperbolicInteractionNet',
  'Vibe.ChainedHyperbolicAssociativeMemory',
  'Vibe.HyperbolicVectorIndexAndTriBankFilter',
  'Vibe.CoxeterTreeCRDTAndOverlayDHT',
  'Vibe.ReversibleBijectiveDBAndAscLog',
  'Vibe.IsotropicRollbackWaveEngine',
  'Vibe.FaultTolerantHyperbolicQutritComputer',
])

const FRONTIER_BOUNDARY_MODULES = new Set<string>([
  'Vibe.ExperientialUnityBoundary',
  'Vibe.DynamicalQECAndGaugeClosure',
  'Vibe.DynamicalQuantumLinkQCA',
  'Vibe.DynamicalGauge3D4DSU3',
  'Vibe.CurvedHoneycombDiracWalk',
  'Vibe.DynamicalFermionGaugeBinding',
  'Vibe.UnifiedLinkBeatAndBellTransport',
  'Vibe.LoopLorentzProtectionAndHierarchy',
  'Vibe.AutonomousLocal4DQEC',
  'Vibe.CanonicalLinkRuleAndAutonomousBell',
  'Vibe.DynamicalHorizonEntropySink',
  'Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA',
  'Vibe.FullTwoLoopQEDAndLorentzianWickProtection',
  'Vibe.Bulk3434AutonomousQECAndThermalHorizon',
  'Vibe.CosmologyRealDataAndBaryogenesis',
  'Vibe.ReversibleFluidicAndHoneycombPulseComputer',
  'Vibe.Open3DGaugeQCAAndCollimatedBell',
  'Vibe.D4YangMillsMassGapAnd24CellGauge',
  'Vibe.ChiralGaugeSMGAndNonPertLorentz',
  'Vibe.Toric4DMemoryAndDynamicalLinkBell',
  'Vibe.D4ReflectionPositivityAndQuantumLinkDTheory',
  'Vibe.SO5QuantumLinkSignAnd5DCoulomb',
  'Vibe.WilsonFlowJacobianAndPolchinskiLSI',
  'Vibe.OsterwalderSchraderContinuumMassGap',
  'Vibe.BareSubstrateKinematicsAndIsotropy',
  'Vibe.HyperbolicDenseGaugeAndDualPeterWeyl',
  'Vibe.D4BalabanCoercivityAndIntegratedArmGap',
  'Vibe.BulkToHorosphereProjection',
  'Vibe.DynamicalGaugeFermionScattering3D',
  'Vibe.ChiralGaugeSMG4D',
  'Vibe.BornMeasureUniqueness3434',
  'Vibe.InducedCouplingAndDiscreteFlavor3434',
  'Vibe.MorseFibrationAndSubgroupDistillation3434',
  'Vibe.SixUniverseKaluzaKleinAblation',
  'Vibe.BoundarylessHyperbolic4Manifolds3434',
  'Vibe.SpectralSurvivorKillAndExactB2Distance',
  'Vibe.CompactonArcClosureAndFiniteDensityBareU',
  'Vibe.FreeWillArchitectures3434',
  'Vibe.MultiAxisCompactonClosure',
  'Vibe.BareUStabilizationAndSyndromeProtection3434',
  'Vibe.HyperbolicQLDPCDistanceScaling3434',
  'Vibe.CorrelatedNoiseThreshold3434',
  'Vibe.VirtualS1FibrationAndQuantumPushforward3434',
  'Vibe.CyclotomicBornSubgroupAndEinselection3434',
  'Vibe.MagneticChernHallAndHuskLandau3434',
  'Vibe.D4MultiLinkDobrushinAndBalabanPeierls',
  'Vibe.LiveNonAbelianChiralSlabSMG',
  'Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB',
  'Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory',
  'Vibe.CurvedOverlapAndSU3UnifiedQCA',
  'Vibe.DehnFillingSystoleAndSU3Margin',
  'Vibe.HyperbolicSingleShotQutritQLDPC',
  'Vibe.HyperbolicQuantumAlgorithmsAndQutritQCD',
  'Vibe.CircuitLevelQutritSingleShotAndFloquet',
  'Vibe.CertifiedB17YangMillsAndWittenSchrodinger',
  'Vibe.CurvedOverlapGravityAndDelta3EPRL',
  'Vibe.FoliationFreeQCAAndRealDataFrontiers',
  'Vibe.TernaryQSVTAndHyperbolicQuantumAlgos',
  'Vibe.MacroGRKerrAndCosmologyFrontiers',
  'Vibe.RelativisticScatteringAndPositivity',
  'Vibe.NonAbelianBRSTAndSlavnovTaylor',
  'Vibe.BoundStatesOPEAndTraceAnomaly',
  'Vibe.AlgebraicQFTModularAndWigner',
  'Vibe.GeneralizedSymmetriesAndDoubleCopy',
  'Vibe.QuenchedLorentzAndMicroscopicSelf3434',
  'Vibe.CompactHyperbolicCircuitQLDPC',
  'Vibe.FormalNPointD4OSAndPureIntervalSU3',
  'Vibe.E8QuantizationAndPhi729Security',
  'Vibe.NonAmenableThermodynamics3434',
  'Vibe.ModularLocalityAndMultiHingeEPRL',
  'Vibe.SpectralRadiusDeepCollapse3434',
  'Vibe.HyperbolicBoundStatesAndSpin1Obstruction',
  'Vibe.ChiralGaugeGoltermanShamirSMG',
  'Vibe.DarkMatterUVClosureAndWarpCC',
  'Vibe.ExactSU3SynthesisAndQLDPCSurgery',
  'Vibe.ArchivalEmpiricalGWAndNeuralAudits',
  'Vibe.CompactHyperbolicDistanceAndThresholds',
  'Vibe.HigherBlockD4YangMillsAndBalabanRG',
  'Vibe.AsynchronousCovariantQCABounds',
  'Vibe.InteractingModularLocalityAndSU2Mirror',
  'Vibe.MultiHingeCurvedEPRLAndPageDynamics',
  'Vibe.WarpHierarchyModuliAndEFTClosure',
  'Vibe.LocalNegativeCorrelationLorentz',
  'Vibe.CurvedBackgroundD4BalabanRG',
  'Vibe.MultiPlaquetteGaugeAndChiralMirrors',
  'Vibe.HyperbolicQLDPCScalingAndVaidyaHorizon',
  'Vibe.LinkedQCAPersistentCarrier',
  'Vibe.UnitaryLocalLorentzBalancing',
  'Vibe.CurvedMomentumD4RGAndChiralMirrors',
  'Vibe.BackreactingHorizonAndSystolicQLDPC',
  'Vibe.BulkHuskNavigation',
  'Vibe.DynamicalEntanglementAndEREPR',
  'Vibe.CovariantMultiloopLorentzProtection',
  'Vibe.CanonicalLinkBase',
  'Vibe.NoncyclicLorentzChromaticOdometer',
  'Vibe.QuantumDarwinismAndNonamenableKMS',
  'Vibe.CurvedD4OverlapA1AndAreaLawJacobson',
  'Vibe.D4PlasticPeierlsAndNonlinearBalaban',
  'Vibe.UnquenchedSpin7ChiralSMG',
  'Vibe.HyperbolicRadionAndModularFlavor',
  'Vibe.CongruenceQLDPCQPUAndEEGPrereg',
  'Vibe.MultiscaleParticlesToAtoms',
  'Vibe.HuskConfinementAnd4p1DLocalization',
  'Vibe.GaussCodazziHuskGravityAndDeSitterDrift',
  'Vibe.LorentzRGSelfSyncAndFiniteLinkGauge',
  'Vibe.YangMillsCrossoverAndTightBalaban',
  'Vibe.ChiralOverlapLuscherAndGaugedSMG',
  'Vibe.DynamicalHuskBackreactionAndQuadrupoleGW',
  'Vibe.ParameterFreeYukawaAndK19Bounds',
  'Vibe.UnifiedUStarMicroscopicComposites',
  'Vibe.RealHumanEEGUnityBoundaryAudit',
  'Vibe.AsymptoticQLDPCAndNonamenableThermodynamics',
  'Vibe.YMAllScaleBalabanAndContinuumTrajectory',
  'Vibe.NonAbelianLuscherAndChiralSMGScaling',
  'Vibe.NonsphericalBSSNEPRLAndHeatKernelRG',
  'Vibe.DynamicalModuliAndOverconstrainedFlavor',
  'Vibe.RenormalizedUStarTTNAndMultiscaleAtoms',
  'Vibe.PolynomialDistance4DQLDPCAndLoopyKMS',
  'Vibe.IntracranialECoGSourceEEGAndCallosotomy',
  'Vibe.Multiscale3DD4AtomsAndVisualization',
  'Vibe.MultiscaleD4WaveletAMRAndCuspAtoms',
  'Vibe.MultiscaleManyAtomD4CrystalAndFMM',
  'Vibe.ExpanderQLDPCAndNonAbelian3434Quotients',
  'Vibe.LatticePi4WittenAnd4DChiralSMG',
  'Vibe.LiveSL2CEPRLWaveZoneBSSNAndCurvedD4Overlap',
  'Vibe.ModularAdSDeSitterUpliftAnd2TJointFlavor',
  'Vibe.ManyBodyTensorProductTTNAnd3DAtoms',
  'Vibe.YMWindowCompressionAndCurvedABgBalaban',
  'Vibe.Dynamical4DSelfSpontaneousLorentzAndCCEP',
  'Vibe.YM16To1CoarseBlockFPGhostAndWindowPush',
  'Vibe.Full24DEPRLHyperboloidalScriPlusAndNonConformalOverlap',
  'Vibe.Chiral4DContinuumExtrapolationAndNonAbelianMeasure',
  'Vibe.SingleShotExpanderSoundnessRadius3QuotientsAndLoopyBetaF',
  'Vibe.BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking',
  'Vibe.DiscreteFluxCCLandscapeModularRigidityAndClinicalMetaAudit',
  'Vibe.Iterated2StepD4BalabanNonHermitianFPAndClusterPush',
  'Vibe.MixedC2SingleShotExpander4DQLDPCAndRamanujanDecoder',
  'Vibe.NonlinearHyperboloidalScriPlusRingdownAndDelta3EPRL',
  'Vibe.Loopy3434Order12SeriesSpinGlassAndRadius4Quotients',
  'Vibe.FirstRowD4MoleculesVacuumDispersionAndReversibleAdjoint',
  'Vibe.RealHardwareNoiseQPUBreakevenAndE8LLMQuantization',
  'Vibe.GWOSCO3O4EchoDispersionAndExpandedIntracranialPool',
  'Vibe.D4SuperlogBalabanExistenceAndChessboardRP',
  'Vibe.D4LoopBootstrapSDP',
  'Vibe.D4TomboulisCenterVortex',
  'Vibe.SpectralTriple24Cell',
  'Vibe.D4PerfectActionAndOptimalBlocking',
  'Vibe.UStarSolitonCollider',
  'Vibe.HolographicMERARGCompiler',
  'Vibe.UStarUniquenessClassification',
  'Vibe.E8MetalNeonLLMEngine',
  'Vibe.D4HypercubePurityAndQutritGapBootstrap',
  'Vibe.D4ChiralSU5PfaffianAndGrassmannBlocking',
  'Vibe.D4HurwitzInclinedO4AndCurvedWaveStability',
  'Vibe.D4HawkingPagePLRigidityAndModularScaling',
  'Vibe.MeasurementTradeoffGlennieZeroAndEnvariance',
  'Vibe.D4EdgeBosonizationAndUnifiedRing',
  'Vibe.QuantumContextualityNoCloningAndBornGPT',
  'Vibe.SpectralTripleUniquenessAndRiccatiDirac',
  'Vibe.FractionalChernAnyonsGamowAndSpectralRadius',
  'Vibe.UpstreamLGTOSAdaptersHaldaneAndPolyakov',
  'Vibe.E8FrontierVoronoiRateDistortion',
  'Vibe.D4ReversibleFDTDAndRTM',
  'Vibe.HyperbolicQLDPCThresholdBounds',
  'Vibe.ChiralSU5D4AuditAndObstructions',
  'Vibe.D4SolitonLorentzAndTypicalityNoGo',
  'Vibe.CuspSurfaceResolventAndLorentzCone',
  'Vibe.D4YangMillsMeasureToGapProvenance',
  'Vibe.HurwitzPrimeOrbitDecomposition',
  'Vibe.ReversibleSelfVeilingAgency',
  'Vibe.RelationalExperienceGeometry',
  'Vibe.HigherConsciousnessIntegration',
  'Vibe.NestedSelvesAndHierarchicalAgency',
  'Vibe.NetworksOfMindAndCapabilityDynamics',
  'Vibe.ExperientialCodingAndWisdomTree',
  'Vibe.VeilAndTreeDynamics',
  'Vibe.OnePresentSwapAndAutonomousBoundary',
  'Vibe.UnifiedHuskPhysicsFromWork',
  'Vibe.Curved3434GaugeBellAndHorosphereBridge',
  'Vibe.LorentzSpeedGapYMCrossoverAndCosmology',
  'Vibe.WarpedThickSliceLorentzClosure',
  'Vibe.Curved3434NonAbelianBellAndHorosphereRG',
  'Vibe.OrthogonalD4ChiralSU5AndSignFreeSpin7SMG',
  'Vibe.D4CrossoverDobrushinLiftAndCongruenceCosmology',
  'Vibe.HyperbolicBorelCongruenceLorentzProtection',
  'Vibe.E8TrialityAlbertThreeGenerations',
  'Vibe.ReversibleNonAmenableQuantumNecessity',
  'Vibe.DiscreteEntanglementGravityAndSpin10ChiralMeasure',
  'Vibe.NonAmenableFloquetPrethermalization',
  'Vibe.FirstPrinciples4DSchlafliAndEdgeModeGravity',
  'Vibe.D4KoteckyPreissAndTransferMatrixPurity',
  'Vibe.D4ChiralAdmissibilitySMGAndConeLock',
  'Vibe.DiscreteToContinuumAlgebraicBridge',
  'Vibe.LorentzianEpsteinGlaser3434Closure',
  'Vibe.CyclotomicQutritExactSynthesisBridge',
  'Vibe.ExactUnitaryFloquetAndSpin7SMGBridge',
  'Vibe.D4YangMillsDecimationAndCrossoverPush',
  'Vibe.NonPerturbativeDynamicalLorentzianQFT',
  'Vibe.ZeroParameterSMCouplingsAndKoideRG',
  'Vibe.MultiQutritExactSynthesisAndCircuitDistillation',
  'Vibe.NonCommutativeTrotterAndReggeHessian',
  'Vibe.InfiniteWilsonGaugeAndOperatorDynamicsBridge',
  'Vibe.CliffordConnesLorentzAndSpectralGapBridge',
  'Vibe.TernaryHypercube24CellIsotropyAndSpectrum',
  'Vibe.ContinuumYangMillsReggeAndStoneQFTBridge',
  'Vibe.DenseLorentzAdelicRankAndModularFlavorBridge',
  'Vibe.BalabanBicommutantAndEFTGravityBridge',
  'Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit',
  'Vibe.SpectralActionNoGoAndDualCuspModularFlavor',
  'Vibe.WarpedSpectralActionBipartitePolarAndSeesawFlavor',
  'Vibe.QuarkDoubleCover2TModuliStabilizationAndGoldbergerWiseCusp',
  'Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding',
  'Vibe.SingleModulusGlobalMinimaSequesteringAndNonAbelianD4',
  'Vibe.Chiral33343OrbifoldBulkClockworkAndSharedSpin10Boundary',
  'Vibe.Curved5DOrbifoldD4HorosphereOSAndD4ThetaModuli',
  'Vibe.OrthoplexU1XSeesawQ24SpinorAndWarpedAdS5Gauge',
  'Vibe.LorentzianAdS5O42D31HorosphereAndTwistorCausalWalk',
  'Vibe.BranchedThroatEWHierarchyAndHyperbolicFieldWGCNoGo',
  'Vibe.E10UnimodularParentE6A2FoldingAndBorcherdsGluing',
  'Vibe.FractalHurwitzD4TowerAndBranching5DSU3RG',
  'Vibe.FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge',
  'Vibe.UnifiedTubeDomainO52AndNonlinearD4ReggeGravity',
  'Vibe.TwoTimeSp2GhostFreeFormFactorAndCDTRelativeEntropy',
  'Vibe.RadiativeLorentzO31ZWF4AndDiscreteBianchiRegge',
  'Vibe.T6Z12GreenSchwarzAnomaliesAndZ24GeorgiJarlskogSyzygy',
  'Vibe.FiveDHodgeStarOrthoplexCohomologyAndD31NonCompactness',
  'Vibe.L52SignatureSieveConformalDilatonAndCartanPalatiniBianchi',
  'Vibe.FRGSafePatiSalam20PrimeAndGaugeHiggsUnification',
  'Vibe.TwoThroatMCHM14CustodialAndZ12WilsonLineKacClassification',
  'Vibe.D4EntanglementIsotropyDobrushinDLRAndNonAmenableSwaps',
  'Vibe.PicardLefschetzGHPThimbleFLTAndL52SignatureSelection',
  'Vibe.RadiativeBraneKineticWL7SU6AndZ12DiscreteCPPhases',
  'Vibe.FiveDQ3QuotientCurvedHodgeStarAndGaugedChiralOrbifold',
  'Vibe.CurvedD4HorizonEntanglementAreaAndModularFlow',
  'Vibe.ComplexWL7CKMMCHM14NaturalnessAndKNPWGC',
  'Vibe.UnquenchedSpin7PfaffianRadial5DChiralAndMixedQ3',
  'Vibe.Interacting4DD4ReggePicardLefschetzThimbleFlow',
  'Vibe.WarpedHardWallYMConfinementAndTomboulisBounds',
  'Vibe.InhomogeneousPerfectReggeFaddeevPopovMeasure',
  'Vibe.IntegerBoostRigidityAndInteracting4DCausalNet',
  'Vibe.DiscreteOrthoplexUnificationYukawaAndSequestering',
  'Vibe.BranchingOrthoplexChiralSMGAndKramersPfaffian',
  'Vibe.SoftWallDilatonGlueballsAndFPPolymerBridge',
  'Vibe.BackreactingD4HorizonAndLevel3ReggeGribov',
  'Vibe.Unified3DD4ScatteringBLKTAndCyclotomicFlavor',
  'Vibe.GWOSCO4StackAndTweezerQLDPCShootout',
  'Vibe.IsometricBranchingGaugeAndThermodynamicD4SMG',
  'Vibe.NativeD4TetrahedralRGAndDynamicalIHQCDDilaton',
  'Vibe.MultivertexCurvedGribovAndReggeSofteningCounterterm',
  'Vibe.BPOSDBlossomD4QLDPCAndBayesianGWOSCDispersion',
  'Vibe.FiveDBraneLoopUnificationAndPredictiveZ24Flavor',
  'Vibe.LoopyD4HorosphereGaugedSMGAndOverlapPfaffian',
  'Vibe.GaugeFixedSpatialReggeLocalConformalAnd3VertexGribov',
  'Vibe.D4HXQLDPCExactDistanceAndMultimodeGWOSCDispersion',
  'Vibe.UVBraneThresholdMatchingAndSubpercentFlavorBridge',
  'Vibe.L42UnifiedCausalDynamicsAndLorentzBoundary',
  'Vibe.D4HighOrderLoopBootstrapSDP',
  'Vibe.D4LiftedQLDPCBB12Shootout',
  'Vibe.D4LargeScaleGaugeAndChiralOverlap',
  'Vibe.D4GlueballSDPAndAdmissibleChiralOverlap',
  'Vibe.MultiPlaquette2TQLinkFermionAndCausalSetScattering',
  'Vibe.MultiModulusReggeMultiSheetThimbleAndNonlinearScriPlus',
  'Vibe.CrossedAODQLDPCExactDistanceAndZ3BProtonSafe5DSU5',
  'Vibe.ZeroMomentumGlueballSDPAndLargeVolumeOverlap',
  'Vibe.HyperboloidalExcisionRingdownAndCasimirDeSitterUplift',
  'Vibe.Renormalized4DCausalScatteringAndUnitary2TLinks',
  'Vibe.DualAODBb288F3DistanceAndRS1Z3BSU5Phenomenology',
  'Vibe.DynamicalExcisionAndBackreactingRingdown',
  'Vibe.MassiveCausalPropagatorAndHigherSpin2TLinks',
  'Vibe.CustodialSO5RS1AndNeutralLZPCompletion',
  'Vibe.TwoSliceD4TransferPositivityAndRefutoFlagships',
  'Vibe.CausalSetCovariantOneLoopRenormalization',
  'Vibe.YangMills3DCrossoverMassGap',
  'Vibe.ChiralD4GaugeMeasureCohomology',
  'Vibe.FourDCausalTriangulationPhaseDiagram',
  'Vibe.ClosureSelectionAndPhysicalPinch',
  'Vibe.PathwaysMorphismsInto3434',
  'Vibe.PathwaysEvolutionAndSelection',
  'Vibe.PathwaysNoGoWalls',
])

// Quarantined legacy modules (excluded from active Vibe.lean reachability, assumption-dag.json,
// and active headline theorem counts; active layers are forbidden from importing them, and the
// verifier passes cleanly whether or not these files have already been removed from disk).
export const QUARANTINED_LEGACY_MODULES = new Set<string>([
  'Vibe.AllLoopLorentzAndScaleHierarchy',
  'Vibe.BareCoupling',
  'Vibe.BaryogenesisNeutrinoSMG',
  'Vibe.BornWaveguideHardwareClosure',
  'Vibe.ChiralSMGHiggsStrongCP',
  'Vibe.CollapseBoundsAnd3DSphaleron',
  'Vibe.Compute.Devices',
  'Vibe.Compute.QuantumWalk',
  'Vibe.Compute.Selection',
  'Vibe.ContinuumD4YangMillsScalingAndReggeRG',
  'Vibe.CosmoBackreaction',
  'Vibe.CosmoDarkSector',
  'Vibe.CountingSignatureCasimirSuperfluid3434',
  'Vibe.Coupled3DChiralSMGAndGaugeBackreaction',
  'Vibe.CoupledReggeGravityWaves4D',
  'Vibe.CrossLabHumanEEGAndAnesthesiaReplication',
  'Vibe.D3D4BlockMassGapAnd3DBalabanBridge',
  'Vibe.D4PerturbationCoupling',
  'Vibe.D4SU3ContinuumScalingAndMultiStarGap',
  'Vibe.D4SU3GlueballAndRishonQuantumLink',
  'Vibe.DarkSectorAndJointCosmology',
  'Vibe.DiscreteFlavor',
  'Vibe.DiscreteFlavorCouplingsAndStrongCP',
  'Vibe.DynamicalCC',
  'Vibe.DynamicalChiralGaugeSMGAndLorentzianQFT',
  'Vibe.EPRLQuantumGravityAndUnitaryCollapse',
  'Vibe.EmpiricalHumanEEGValidation',
  'Vibe.EmpiricalValence',
  'Vibe.Generated.Devices',
  'Vibe.HumanSleepStageUnityAndValence',
  'Vibe.HyperbolicHierarchyAndD4Matching',
  'Vibe.InducedUVAndQualia',
  'Vibe.InflationDarkMatterCosmo',
  'Vibe.LorentzianEPRLAndDynamicalCollapse',
  'Vibe.ManyElectronBCSHydro',
  'Vibe.MeasurementCollapseAndSphaleronBaryogenesis',
  'Vibe.ModularFlavorSeesawAndStrongCPRGE',
  'Vibe.MultiCohortHumanEEGAndPCI',
  'Vibe.NonPerturbative4DGravityYangMillsAndChiralSMG',
  'Vibe.QualiaIndependence',
  'Vibe.QuantumGravityBlackHoleEvap',
  'Vibe.RelativisticDiracAndBoundaryQEC',
  'Vibe.RelativisticSpinOrbitBandsMagnetismD4',
  'Vibe.SimulationContract',
  'Vibe.SpectralBlockMassGap',
  'Vibe.SpectralRadiusFullSurvivorClosure',
  'Vibe.SpeciousPresentQualiaAndAgencyGate3434',
  'Vibe.SpontaneousBoundaryNucleation3434',
  'Vibe.Ternary4DAutonomousQECAndNonAbelianBell',
  'Vibe.TractableFrontiersClosure',
  'Vibe.UVFlavorExperience',
  'Vibe.UnitaryOpenSinkAgency3434',
  'Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills',
  'Vibe.YukawaHierarchy',
])

function compareLex(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}

function toPosixRelative(baseDir: string, fullPath: string): string {
  return relative(baseDir, fullPath).split(sep).join(posix.sep)
}

function collectLeanFiles(dir: string): string[] {
  const results: string[] = []
  const stack: string[] = [dir]

  while (stack.length > 0) {
    const current = stack.pop()!
    const entries = readdirSync(current, { withFileTypes: true }).sort((a, b) =>
      compareLex(a.name, b.name),
    )

    for (const entry of entries) {
      const fullPath = join(current, entry.name)
      if (entry.isDirectory()) {
        stack.push(fullPath)
      } else if (entry.isFile() && entry.name.endsWith('.lean')) {
        results.push(fullPath)
      }
    }
  }

  return results.sort(compareLex)
}

function moduleNameFromRelativeFile(relFile: string): string {
  const withoutExt = relFile.endsWith('.lean') ? relFile.slice(0, -5) : relFile
  return withoutExt.split('/').join('.')
}

function isIdentChar(ch: string | undefined): boolean {
  return ch !== undefined && /[A-Za-z0-9_']/.test(ch)
}

// Strips Lean 4 line comments (`--`), nested block comments (`/- ... -/`), and string/char
// literals while preserving newlines so line-anchored header patterns remain exact.
export function stripLeanCommentsAndStrings(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLineComment = false
  let inString = false

  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1]

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false
        out += '\n'
      }
      i++
      continue
    }

    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
        continue
      }
      if (ch === '\n') {
        out += '\n'
      }
      i++
      continue
    }

    if (inString) {
      if (ch === '\\' && next !== undefined) {
        if (next === '\n') {
          out += '\n'
        } else {
          out += '  '
        }
        i += 2
        continue
      }
      if (ch === '"') {
        inString = false
        out += ' '
        i++
        continue
      }
      out += ch === '\n' ? '\n' : ' '
      i++
      continue
    }

    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }

    if (ch === '-' && next === '-') {
      inLineComment = true
      i += 2
      continue
    }

    if (ch === '"') {
      inString = true
      out += ' '
      i++
      continue
    }

    if (ch === "'" && !isIdentChar(src[i - 1])) {
      if (next === '\\' && src[i + 2] !== undefined && src[i + 3] === "'") {
        out += '    '
        i += 4
        continue
      }
      if (next !== undefined && next !== "'" && next !== '\n' && src[i + 2] === "'") {
        out += '   '
        i += 3
        continue
      }
    }

    out += ch
    i++
  }

  return out
}

function extractDirectVibeImports(strippedCode: string): string[] {
  const imports = new Set<string>()
  const importRe =
    /^[ \t]*(?:(?:public|private)[ \t]+)?(?:meta[ \t]+)?import[ \t]+(?:all[ \t]+)?(Vibe(?:\.[A-Za-z0-9_']+)*)\b/

  for (const line of strippedCode.split('\n')) {
    const match = importRe.exec(line)
    if (match) {
      imports.add(match[1]!)
    }
  }

  return [...imports].sort(compareLex)
}

function assertDisjointLayerRegistries(): void {
  const seen = new Map<string, EpistemicLayer>()
  const groups: ReadonlyArray<readonly [EpistemicLayer, ReadonlySet<string>]> = [
    ['core_substrate', CORE_SUBSTRATE_MODULES],
    ['effective_bridge', EFFECTIVE_BRIDGE_MODULES],
    ['frontier_boundary', FRONTIER_BOUNDARY_MODULES],
    ['quarantined_legacy', QUARANTINED_LEGACY_MODULES],
  ]

  for (const [layer, set] of groups) {
    for (const mod of set) {
      const prev = seen.get(mod)
      if (prev !== undefined) {
        throw new Error(
          `duplicate module "${mod}" in layer registries (${prev} and ${layer})`,
        )
      }
      seen.set(mod, layer)
    }
  }
}

export function classifyModuleLayer(moduleName: string): EpistemicLayer {
  if (QUARANTINED_LEGACY_MODULES.has(moduleName)) {
    return 'quarantined_legacy'
  }
  if (moduleName.startsWith('Vibe.Base.')) {
    return 'base'
  }
  if (moduleName.startsWith('Vibe.Generated.')) {
    return 'generated'
  }
  if (moduleName.startsWith('Vibe.Compute.')) {
    return 'compute_lab'
  }
  if (moduleName.startsWith('Vibe.Fock.') || CORE_SUBSTRATE_MODULES.has(moduleName)) {
    return 'core_substrate'
  }
  if (EFFECTIVE_BRIDGE_MODULES.has(moduleName)) {
    return 'effective_bridge'
  }
  if (FRONTIER_BOUNDARY_MODULES.has(moduleName)) {
    return 'frontier_boundary'
  }

  throw new Error(
    `unclassified Lean module "${moduleName}": add it to the epistemic layer registry in task/check-assumption-dag.ts`,
  )
}

function firstDifference(x: string, y: string): number {
  const a = x.split('\n')
  const b = y.split('\n')
  const n = Math.max(a.length, b.length)

  for (let i = 0; i < n; i++) {
    if (a[i] !== b[i]) {
      return i + 1
    }
  }

  return 0
}

function readComparator(failures: string[]): ComparatorFile | null {
  if (!existsSync(COMPARATOR_PATH)) {
    failures.push(`dag: missing comparator freeze file ${toPosixRelative(REPO_ROOT, COMPARATOR_PATH)}`)
    return null
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(readFileSync(COMPARATOR_PATH, 'utf8'))
  } catch (err) {
    failures.push(
      `dag: failed to parse code/proof/comparator.json: ${err instanceof Error ? err.message : String(err)}`,
    )
    return null
  }

  const file = parsed as Partial<ComparatorFile>
  if (
    typeof file.toolchain !== 'string' ||
    typeof file.theoremCount !== 'number' ||
    !Array.isArray(file.allowedAxioms) ||
    !Array.isArray(file.theorems)
  ) {
    failures.push('dag: code/proof/comparator.json has an invalid top-level schema')
    return null
  }

  for (const ax of file.allowedAxioms) {
    if (!ALLOWED_AXIOMS.has(ax)) {
      failures.push(`dag: comparator.json declares non-standard allowed axiom "${ax}"`)
    }
  }

  if (file.theorems.length !== file.theoremCount) {
    failures.push(
      `dag: comparator.json theoremCount=${file.theoremCount} does not match theorems.length=${file.theorems.length}`,
    )
  }

  return file as ComparatorFile
}

export function auditAssumptionDag(options: CheckAssumptionDagOptions = {}): AssumptionDagAudit {
  assertDisjointLayerRegistries()
  const failures: string[] = []
  const lines: string[] = []

  if (!existsSync(VIBE_DIR)) {
    return {
      payload: null,
      serialized: null,
      failures: ['dag: missing code/proof/Vibe directory'],
      lines,
    }
  }

  if (!existsSync(VIBE_ROOT_FILE)) {
    return {
      payload: null,
      serialized: null,
      failures: ['dag: missing code/proof/Vibe.lean root module'],
      lines,
    }
  }

  const comparator = readComparator(failures)
  if (!comparator) {
    return { payload: null, serialized: null, failures, lines }
  }

  const leanFiles = collectLeanFiles(VIBE_DIR)
  if (leanFiles.length === 0) {
    return {
      payload: null,
      serialized: null,
      failures: ['dag: no .lean files found under code/proof/Vibe/'],
      lines,
    }
  }

  type RawModule = {
    readonly module: string
    readonly file: string
    readonly isLeanModule: boolean
    readonly layer: EpistemicLayer
    readonly epistemicScope: EpistemicScope
    readonly directVibeImports: readonly string[]
  }

  const rawModules: RawModule[] = []
  const rawByName = new Map<string, RawModule>()
  let quarantinedOnDiskCount = 0

  for (const fullPath of leanFiles) {
    const relFile = toPosixRelative(PROOF_DIR, fullPath)
    const moduleName = moduleNameFromRelativeFile(relFile)
    const layer = classifyModuleLayer(moduleName)
    if (layer === 'quarantined_legacy') {
      quarantinedOnDiskCount++
      continue
    }
    const rawSource = readFileSync(fullPath, 'utf8')
    const stripped = stripLeanCommentsAndStrings(rawSource)
    const isLeanModule = /^module\b/m.test(stripped)
    const directVibeImports = extractDirectVibeImports(stripped)

    const entry: RawModule = {
      module: moduleName,
      file: relFile,
      isLeanModule,
      layer,
      epistemicScope: LAYER_TO_SCOPE[layer],
      directVibeImports,
    }

    rawModules.push(entry)
    rawByName.set(moduleName, entry)
  }

  rawModules.sort((a, b) => compareLex(a.module, b.module))

  // Index headline theorems and axiom unions from comparator.json per module.
  const theoremCountByModule = new Map<string, number>()
  const axiomsByModule = new Map<string, Set<string>>()

  for (const thm of comparator.theorems) {
    if (!rawByName.has(thm.module)) {
      failures.push(
        `dag: comparator.json theorem "${thm.name}" references unknown module "${thm.module}"`,
      )
      continue
    }

    theoremCountByModule.set(thm.module, (theoremCountByModule.get(thm.module) ?? 0) + 1)

    let axSet = axiomsByModule.get(thm.module)
    if (!axSet) {
      axSet = new Set<string>()
      axiomsByModule.set(thm.module, axSet)
    }

    for (const ax of thm.axioms) {
      if (!ALLOWED_AXIOMS.has(ax)) {
        failures.push(
          `dag: non-standard axiom "${ax}" found on theorem "${thm.name}" in module "${thm.module}"`,
        )
      }
      axSet.add(ax)
    }
  }

  let totalTheoremCount = 0
  for (const m of rawModules) {
    totalTheoremCount += theoremCountByModule.get(m.module) ?? 0
  }
  if (totalTheoremCount !== comparator.theoremCount) {
    failures.push(
      `dag: sum(headlineTheoremCount)=${totalTheoremCount} does not equal comparator.theoremCount=${comparator.theoremCount}`,
    )
  }

  // Verify broken imports, self-imports, and layer monotonicity.
  const dependents = new Map<string, string[]>()
  const inDegree = new Map<string, number>()

  for (const m of rawModules) {
    dependents.set(m.module, [])
    inDegree.set(m.module, 0)
  }

  for (const m of rawModules) {
    const thmCount = theoremCountByModule.get(m.module) ?? 0

    if (m.layer === 'generated') {
      if (m.directVibeImports.length > 0) {
        failures.push(
          `dag: generated module ${m.module} must have zero Vibe imports (found: ${m.directVibeImports.join(', ')})`,
        )
      }
      if (thmCount !== 0) {
        failures.push(
          `dag: generated module ${m.module} must have headlineTheoremCount=0 (found: ${thmCount})`,
        )
      }
    }

    if (m.layer === 'quarantined_legacy' && thmCount !== 0) {
      failures.push(
        `dag: quarantined_legacy module ${m.module} must have headlineTheoremCount=0 in active comparator.json (found: ${thmCount})`,
      )
    }

    const allowedTargets = ALLOWED_IMPORTS_BY_LAYER[m.layer]

    for (const imp of m.directVibeImports) {
      if (imp === m.module) {
        failures.push(`dag: module ${m.module} imports itself`)
        continue
      }

      if (QUARANTINED_LEGACY_MODULES.has(imp)) {
        failures.push(
          `dag: layer violation: active module ${m.module} (${m.layer}) imports quarantined_legacy module ${imp}`,
        )
        continue
      }

      const target = rawByName.get(imp)
      if (!target) {
        failures.push(`dag: module ${m.module} imports missing module ${imp}`)
        continue
      }

      if (!allowedTargets.has(target.layer)) {
        failures.push(
          `dag: layer violation: ${m.module} (${m.layer}) imports ${target.module} (${target.layer})`,
        )
      }

      dependents.get(imp)!.push(m.module)
      inDegree.set(m.module, (inDegree.get(m.module) ?? 0) + 1)
    }
  }

  // Kahn's topological sort for acyclicity, exact transitive imports, and depth.
  const queue: string[] = []
  for (const m of rawModules) {
    if ((inDegree.get(m.module) ?? 0) === 0) {
      queue.push(m.module)
    }
  }
  queue.sort(compareLex)

  const topoOrder: string[] = []
  while (queue.length > 0) {
    const curr = queue.shift()!
    topoOrder.push(curr)

    const nextDeps = [...(dependents.get(curr) ?? [])].sort(compareLex)
    for (const dep of nextDeps) {
      const nextDeg = (inDegree.get(dep) ?? 0) - 1
      inDegree.set(dep, nextDeg)
      if (nextDeg === 0) {
        queue.push(dep)
        queue.sort(compareLex)
      }
    }
  }

  if (topoOrder.length !== rawModules.length) {
    const visited = new Set(topoOrder)
    const cyclic = rawModules
      .filter(m => !visited.has(m.module))
      .map(m => m.module)
      .sort(compareLex)
    failures.push(
      `dag: import cycle detected (${cyclic.length} module(s) not visited by Kahn's topological sort): ${cyclic.join(', ')}`,
    )
  }

  // Reachability from code/proof/Vibe.lean.
  const rootStripped = stripLeanCommentsAndStrings(readFileSync(VIBE_ROOT_FILE, 'utf8'))
  const rootDirectImports = extractDirectVibeImports(rootStripped)

  for (const imp of rootDirectImports) {
    if (QUARANTINED_LEGACY_MODULES.has(imp)) {
      failures.push(`dag: Vibe.lean imports quarantined_legacy module ${imp}`)
    } else if (!rawByName.has(imp)) {
      failures.push(`dag: Vibe.lean imports missing module ${imp}`)
    }
  }

  const reachable = new Set<string>()
  const bfsQueue: string[] = []
  for (const imp of rootDirectImports) {
    if (rawByName.has(imp) && !reachable.has(imp)) {
      reachable.add(imp)
      bfsQueue.push(imp)
    }
  }

  while (bfsQueue.length > 0) {
    const curr = bfsQueue.shift()!
    const mod = rawByName.get(curr)
    if (!mod) {
      continue
    }
    for (const imp of mod.directVibeImports) {
      if (rawByName.has(imp) && !reachable.has(imp)) {
        reachable.add(imp)
        bfsQueue.push(imp)
      }
    }
  }

  const activeModules = rawModules.filter(m => m.layer !== 'quarantined_legacy')
  const quarantinedModules = rawModules.filter(m => m.layer === 'quarantined_legacy')

  const unreachable = activeModules
    .filter(m => !reachable.has(m.module))
    .map(m => m.module)
    .sort(compareLex)
  if (unreachable.length > 0) {
    failures.push(
      `dag: ${unreachable.length} active module(s) not transitively reachable from Vibe.lean: ${unreachable.join(', ')}`,
    )
  }

  const leakedQuarantined = quarantinedModules
    .filter(m => reachable.has(m.module))
    .map(m => m.module)
    .sort(compareLex)
  if (leakedQuarantined.length > 0) {
    failures.push(
      `dag: ${leakedQuarantined.length} quarantined_legacy module(s) reachable from Vibe.lean: ${leakedQuarantined.join(', ')}`,
    )
  }

  // Compute exact transitive closures and topological depth when acyclic.
  const depthByModule = new Map<string, number>()
  const transitiveByModule = new Map<string, readonly string[]>()

  if (topoOrder.length === rawModules.length) {
    for (const modName of topoOrder) {
      const m = rawByName.get(modName)!
      const trans = new Set<string>()
      let maxParentDepth = -1

      for (const imp of m.directVibeImports) {
        if (!rawByName.has(imp)) {
          continue
        }
        trans.add(imp)
        for (const t of transitiveByModule.get(imp) ?? []) {
          trans.add(t)
        }
        const parentDepth = depthByModule.get(imp) ?? 0
        if (parentDepth > maxParentDepth) {
          maxParentDepth = parentDepth
        }
      }

      depthByModule.set(modName, maxParentDepth < 0 ? 0 : maxParentDepth + 1)
      transitiveByModule.set(modName, [...trans].sort(compareLex))
    }
  }

  const layerCounts: Record<EpistemicLayer, number> = {
    base: 0,
    generated: 0,
    core_substrate: 0,
    compute_lab: 0,
    effective_bridge: 0,
    frontier_boundary: 0,
    quarantined_legacy: 0,
  }
  const layerTheoremCounts: Record<EpistemicLayer, number> = {
    base: 0,
    generated: 0,
    core_substrate: 0,
    compute_lab: 0,
    effective_bridge: 0,
    frontier_boundary: 0,
    quarantined_legacy: 0,
  }

  let leanModuleCount = 0
  let maxDepth = 0

  const modules: ModuleDagEntry[] = rawModules.map(m => {
    const headlineTheoremCount = theoremCountByModule.get(m.module) ?? 0
    const axiomUnion = [...(axiomsByModule.get(m.module) ?? new Set<string>())].sort(compareLex)
    const depth = depthByModule.get(m.module) ?? 0
    const transitiveVibeImports = transitiveByModule.get(m.module) ?? []

    if (m.isLeanModule) {
      leanModuleCount++
    }
    if (depth > maxDepth) {
      maxDepth = depth
    }
    layerCounts[m.layer]++
    layerTheoremCounts[m.layer] += headlineTheoremCount

    return {
      module: m.module,
      file: m.file,
      isLeanModule: m.isLeanModule,
      layer: m.layer,
      epistemicScope: m.epistemicScope,
      headlineTheoremCount,
      axiomUnion,
      depth,
      directVibeImports: m.directVibeImports,
      transitiveVibeImports,
    }
  })

  const payload: AssumptionDagPayload = {
    schemaVersion: 1,
    toolchain: comparator.toolchain,
    moduleCount: modules.length,
    leanModuleCount,
    theoremCount: totalTheoremCount,
    maxDepth,
    allowedAxioms: [...ALLOWED_AXIOMS].sort(compareLex),
    layerOrder: LAYER_ORDER,
    layerCounts,
    layerTheoremCounts,
    rootModule: 'Vibe',
    rootDirectImports,
    modules,
  }

  const serialized = `${JSON.stringify(payload, null, 2)}\n`

  const layerSummary = LAYER_ORDER.map(
    layer => `${layer}=${layerCounts[layer]} (${layerTheoremCounts[layer]} thm)`,
  ).join(', ')

  const cycleSummary =
    topoOrder.length === rawModules.length
      ? '0 cycles'
      : `${rawModules.length - topoOrder.length} cyclic`
  const reachSummary =
    unreachable.length === 0 && leakedQuarantined.length === 0
      ? `100% of ${activeModules.length} active reachable from Vibe.lean (${quarantinedOnDiskCount} quarantined_legacy on disk excluded)`
      : `${activeModules.length - unreachable.length}/${activeModules.length} active reachable, ${leakedQuarantined.length} quarantined leaked`

  lines.push(
    `dag: ${payload.moduleCount} modules (${payload.leanModuleCount} Lean module-system), ${payload.theoremCount} headline theorems, maxDepth=${payload.maxDepth}, ${cycleSummary}, ${reachSummary}`,
  )
  lines.push(`dag: layers: ${layerSummary}`)

  if (options.report) {
    const deepest = [...modules]
      .sort((a, b) => b.depth - a.depth || compareLex(a.module, b.module))
      .slice(0, 10)
    lines.push(
      `dag: deepest modules: ${deepest.map(m => `${m.module}(d=${m.depth}, tr=${m.transitiveVibeImports.length})`).join(', ')}`,
    )
    const freezeStatus = !existsSync(DAG_FREEZE_PATH)
      ? 'not yet committed (run with --commit to generate code/proof/assumption-dag.json)'
      : readFileSync(DAG_FREEZE_PATH, 'utf8') === serialized
        ? 'in sync with code/proof/assumption-dag.json'
        : 'differs from code/proof/assumption-dag.json (run with --commit to update)'
    lines.push(`dag: freeze status: ${freezeStatus}`)
  } else if (!options.commit) {
    if (!existsSync(DAG_FREEZE_PATH)) {
      failures.push(
        'dag: code/proof/assumption-dag.json does not exist (run task/check-assumption-dag.ts --commit to generate it)',
      )
    } else {
      const committed = readFileSync(DAG_FREEZE_PATH, 'utf8')
      if (committed !== serialized) {
        const diffLine = firstDifference(committed, serialized)
        failures.push(
          `dag: code/proof/assumption-dag.json drifted from the live Lean tree (first difference at line ${diffLine}): run task/check-assumption-dag.ts --commit`,
        )
      } else {
        lines.push(
          `dag: code/proof/assumption-dag.json identical to live graph (${Buffer.byteLength(serialized, 'utf8')} bytes)`,
        )
      }
    }
  }

  return { payload, serialized, failures, lines }
}

class DagCheckError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DagCheckError'
  }
}

export function checkAssumptionDag(options: CheckAssumptionDagOptions = {}): void {
  const result = auditAssumptionDag(options)

  for (const line of result.lines) {
    console.log(`check:assumption-dag  ${line}`)
  }

  if (result.failures.length > 0) {
    for (const f of result.failures) {
      console.error(`  FAIL  ${f}`)
    }
    throw new DagCheckError(
      `check:assumption-dag failed with ${result.failures.length} error(s)`,
    )
  }

  if (options.commit && result.serialized !== null) {
    writeFileSync(DAG_FREEZE_PATH, result.serialized, 'utf8')
    console.log(
      `check:assumption-dag  UPDATED ${toPosixRelative(REPO_ROOT, DAG_FREEZE_PATH)} (${Buffer.byteLength(result.serialized, 'utf8')} bytes)`,
    )
  }
}

function main(): void {
  const args = new Set(process.argv.slice(2))
  const commit = args.has('--commit')
  const report = args.has('--report')

  try {
    checkAssumptionDag({ commit, report })
    const mode = commit ? 'COMMIT' : report ? 'REPORT' : 'PASS'
    console.log(`check:assumption-dag  ${mode} (0 layer violations, 0 cycles, all invariants clean)`)
  } catch (err) {
    if (!(err instanceof DagCheckError)) {
      console.error(`  FAIL  ${err instanceof Error ? err.message : String(err)}`)
    }
    process.exit(1)
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main()
}
