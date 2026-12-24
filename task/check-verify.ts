// One-Command Verification Gate + Automated Mutant Negative-Control Harness.
//
// Strictly deterministic (zero Math.random), memory-safe sequential execution,
// bounded per-suite timeout & peak RSS telemetry, zero disk writes during mutant probing.
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning task/check-verify.ts [--group=base|universality|standard-model|gravity|agency|all] [--suite=<substr>]
//     [--max-rss-mb=512] [--timeout-ms=30000] [--skip-typecheck] [--skip-mutants]

import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import ts from 'typescript'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../code/verify/mutant'

type SuiteGroup = 'base' | 'universality' | 'standard-model' | 'gravity' | 'agency'
type GroupSelection = SuiteGroup | 'all'

interface CliOptions {
  readonly group: GroupSelection
  readonly suiteFilter: string | null
  readonly maxRssMb: number
  readonly timeoutMs: number
  readonly skipTypecheck: boolean
  readonly skipMutants: boolean
}

interface SuiteSpec {
  readonly group: SuiteGroup
  readonly relPath: string
  readonly strictStandalone: boolean
}

interface ProbeMetrics {
  readonly rssMb: number
  readonly heapMb: number
  readonly ms: number
}

interface SuiteRunResult {
  readonly group: SuiteGroup
  readonly relPath: string
  readonly passed: boolean
  readonly exitCode: number | null
  readonly signal: NodeJS.Signals | null
  readonly timedOut: boolean
  readonly wallMs: number
  readonly metrics: ProbeMetrics | null
  readonly failureReason: string | null
  readonly diagnosticTail: string
}

interface ToolCommand {
  readonly cmd: string
  readonly prefixArgs: readonly string[]
}

const METRICS_PREFIX = '__VIBE_METRICS__='
const PI = Math.PI
const SQRT3 = Math.sqrt(3)

const SUITE_REGISTRY: readonly SuiteSpec[] = [
  // Foundational base invariants, test/universe.ts <-> code/rule/bare-beat.ts parity & anti-drift
  { group: 'base', relPath: 'test/universe.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/base-invariants-checkpoint.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/canonical-uv-rule-and-lorentz-bridge.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/challenge5b-mpair-and-fock9-audit.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/open-line-bell-zeno-born-counting.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/external-oracle-cross-check.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/curved-honeycomb-bridge.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/bell-vacuum-atomic.ts', strictStandalone: true },
  // Universality, spectral bounds & bare-U computability
  { group: 'universality', relPath: 'test/verify/turing-universality-native-3434.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/bare-u-periodic-mirrors-and-bounds.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/bare-u-arbitrary-n-and-zero-w0.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/autonomous-bare-u-computability.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/homogeneous-chiral-universality-3434.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/spectral-radius-depth5.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/trackless-emergent-universality-3434.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/spectral-submilli-and-contours-3434.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/paper0020-open-problems-1-2-5.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/associative-computing-potter-3434.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/hyperbolic-associative-memory-3434.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/compute-models-and-optimizations-3434.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/paper0020-op3-4-and-open-models-3434.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/spectral-algebraicity.ts', strictStandalone: true },
  // Standard Model gauge, chirality, Higgs/EWSB, generations, flavor, QCD & leptogenesis
  { group: 'standard-model', relPath: 'test/verify/sm-unified-gauge-chiral-fermions.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/ewsb-higgs-hosotani-fms-qca.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/three-generations-index-audit.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/ir-light-mass-and-emc2-closure.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/sm-closure-yukawa-nb-freezing.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/sm-dense-ring-gauge-continuum.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/sm-16fermion-smg-flavor-precision.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/sm-gw-depth-and-uv-stiffness.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/sm-all-vibe-relational-gauge-fermions.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/sm-native-three-generations.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/sm-bare-radion-flavor-uv-audit.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/sm-chiral-lattice-qcd-leptogenesis.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/sm-qed-atomic-g2.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/sm-ew-decays-fcnc-proton.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/sm-flavor-cabibbo-neutrino-higgs-quench.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/uv-flavor-phenomenal.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/bare-coupling-derivation.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/discrete-flavor-ckm.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/d4-perturbation-coupling.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/yukawa-hierarchy.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/dyn-smg-qcd.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/modular-flavor-higgs.ts', strictStandalone: true },
  // Gravity, Plebanski BF, holography, hardware slice, condensate & dark sector
  { group: 'gravity', relPath: 'test/verify/null-cone-bf-holography-hardware.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/condensate-flux-dark-sector.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/hardware-qasm-noise-sweep.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/unified-d4-gauge-gravity-flux.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/lorentz-ym-unimodular-cc.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/lorentz-3p1d-boost.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/ym-d4-monte-carlo.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/dynamical-cc-horizon.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/lorentz-poincare.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/ym-continuum-scaling.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/cosmo-backreaction-desi.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/nonlinear-gravity-gr.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/cosmo-dark-sector.ts', strictStandalone: true },
  // Agency, valence geometry, discrete synergy & empirical protocols
  { group: 'agency', relPath: 'test/verify/agency-valence-synergy-protocol.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/empirical-affect-tms-power-pipeline.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/experiential-boundary-dynamics.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/bare-u-multibody-4d-persistence.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/empirical-valence-protocol.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/empirical-benchmark.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/induced-uv-tomboulis.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/multiscale-hierarchies.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/bare-u-multibody-spin1.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/spectral-block-massgap.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/lorentz-curved-qft-uv.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/nonlinear-regge-evaporation.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/baryogenesis-neutrino-smg.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/inflation-dm-cosmo.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/many-electron-bcs-hydro.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/born-waveguide-hardware.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/experiential-unity-boundary.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/dynamical-qec-gauge.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/dynamical-quantum-link-qca.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/relativistic-dirac-boundary-qec.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/tractable-frontiers-closure.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/quantum-gravity-black-hole-evap.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/chiral-smg-higgs-strong-cp.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/measurement-collapse-sphaleron.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/gauge-3d4d-su3-qca.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/curved-honeycomb-dirac.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/dynamical-fermion-gauge-binding.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/unified-link-bell-qca.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/loop-lorentz-curvature.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/autonomous-local-4d-qec.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/empirical-human-eeg.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/canonical-link-autonomous-bell.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/all-loop-lorentz-hierarchy.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/dynamical-horizon-entropy-sink.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/multicohort-human-eeg-pci.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/spin-entangled-open2d-plaq-qca.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/full-twoloop-qed-lorentzian.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/bulk3434-qec-thermal-horizon.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/crosslab-human-eeg-replication.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/discrete-flavor-couplings-strongcp.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/nonpert-4d-gravity-ym-chiral.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/cosmology-realdata-baryogenesis.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/reversible-fluidic-pulse.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/open3d-gauge-bell-qca.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/coupled-3d-chiral-smg.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/continuum-d4-ym-regge.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-ym-massgap-vibe.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/chiral-gauge-smg-lorentz.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/eprl-qg-unitary-collapse.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/toric4d-memory-dynbell.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-rp-quantum-link-dtheory.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/wall2-toron-polymer-3dym.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/so5-qlm-sign-5d-coulomb.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/wilson-flow-jacobian-polchinski.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d3-d4-block-massgap-3d-balaban.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/os-continuum-massgap-audit.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/hyperbolic-hierarchy-d4-matching.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/modular-flavor-seesaw-strongcp.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/collapse-bounds-3d-sphaleron.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/dark-sector-joint-cosmology.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/human-sleep-unity-valence.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/bare-substrate-kinematics.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/lorentzian-eprl-dynamical-collapse.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/hyperbolic-dense-gauge-peterweyl.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-su3-glueball-rishon-qlm.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/dynamical-chiral-smg-lorentzian.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/ternary-4d-qec-nonabelian-bell.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-su3-continuum-multistar.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/webgpu-packed-scaling.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/cyclotomic-bound-states-and-excision.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/hyperbolic-ternary-qldpc-and-d4-isoperimetry.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/hurwitz-contours-and-catalyst-free.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/hyperbolic-routing-and-local-wf4-coin.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/spectral-survivor-and-census.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-balaban-and-integrated-arm-gap.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/distributed-associative-memory-3434.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/multiscale-hyperbolic-simulation.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/hyperbolic-morphisms-and-distortion.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/discrete-to-continuous-homomorphism.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/bulk-to-horosphere-projection.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/dynamical-gauge-fermion-scattering-3d.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/coupled-regge-gravity-waves-4d.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/unitary-open-sink-agency-3434.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/chiral-gauge-smg-4d.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/born-measure-uniqueness-3434.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/induced-coupling-flavor-3434.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/morse-fibration-and-subgroup-distillation.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/six-universe-kaluza-klein-ablation.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/boundaryless-hyperbolic-4manifolds-3434.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/six-universes-visual-engine.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/counting-signature-casimir-superfluid.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/spectral-survivor-kill-and-b2-distance.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/compacton-arc-and-finite-density-bare-u.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/spin-orbit-bands-magnetism-d4.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/free-will-architectures-3434.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/spectral-radius-full-survivor-closure.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/multi-axis-compacton-closure.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/spontaneous-boundary-nucleation.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/bare-u-stabilization-and-syndrome-protection.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/hyperbolic-qldpc-distance-scaling.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/correlated-noise-threshold.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/virtual-fibration-and-quantum-pushforward.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/cyclotomic-born-and-einselection.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/magnetic-chern-hall-and-husk-landau.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/specious-present-qualia-and-agency-gate.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/planck-length-mesh-ratio.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/theory-consistency-closure.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/chiral-walk-and-curved-horizon.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/hyperbolic-systole-and-substrates.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/physics-walls-and-identifiability.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/observer-patch-regge-equilibrium.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/combes-thomas-d4-mass-gap.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/horizon-one-hop.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/canonical-unified-qca.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/spectral-homology-and-bound-states.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/walk-induced-gravity-and-horizon-entropy.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/tensor-jacobson-and-hyperbolic-bath.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/cross-sector-locks-and-qca-foundations.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-multi-link-dobrushin-and-balaban-peierls.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/live-non-abelian-chiral-slab-smg.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/asymmetric-lorentzian-eprl-and-backreacting-ltb.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/unquenched-d4-lorentz-and-4d-toric-thermal-memory.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/curved-overlap-and-su3-unified-qca.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/dehn-filling-systole-and-su3-margin.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/hyperbolic-interaction-nets-and-pebbling.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/d4-lattice-quantization-and-hyperbolic-routing.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/holographic-mera-and-bethe-systolic-d4.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/hyperbolic-single-shot-qutrit-qldpc.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/cyclotomic-qutrit-universal-gates-and-surgery.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/hyperbolic-quantum-algorithms-and-qutrit-qcd.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/compact-hyperbolic-4d-qldpc.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/circuit-level-qutrit-single-shot-and-floquet.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/lattice-quantization-and-hyperbolic-crypto.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/certified-b17-yang-mills-and-witten-schrodinger.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/curved-overlap-gravity-and-delta3-eprl.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/foliation-free-qca-and-real-data-frontiers.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/ternary-qsvt-and-hyperbolic-quantum-algos.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/quantum-and-lattice-cryptography-3434.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/macro-gr-kerr-and-cosmology-frontiers.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/hyper-optimized-ternary-quantum-algorithms.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/hyperbolic-data-structures-and-model-ranking.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/relativistic-scattering-and-positivity.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/non-abelian-brst-and-slavnov-taylor.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/bound-states-ope-and-trace-anomaly.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/algebraic-qft-modular-and-wigner.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/generalized-symmetries-and-double-copy.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/quenched-lorentz-and-microscopic-self.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/compact-hyperbolic-circuit-qldpc.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/formal-npoint-d4-os-and-pure-interval-su3.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/e8-quantization-and-phi729-security.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/non-amenable-thermodynamics-3434.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/modular-locality-and-multi-hinge-eprl.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/spectral-radius-deep-collapse-3434.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/hyperbolic-bound-states-and-spin1-obstruction.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/chiral-gauge-golterman-shamir-smg.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/dark-matter-uv-closure-and-warp-cc.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/exact-su3-synthesis-and-qldpc-surgery.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/archival-empirical-gw-and-neural-audits.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/compact-hyperbolic-distance-and-thresholds.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/higher-block-d4-yang-mills-and-balaban-rg.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/asynchronous-covariant-qca-bounds.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/interacting-modular-locality-and-su2-mirror.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/multi-hinge-curved-eprl-and-page-dynamics.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/warp-hierarchy-moduli-and-eft-closure.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/potter-hyperbolic-associative-mesh.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/hyperbolic-tree-of-knowledge.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/local-negative-correlation-lorentz.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/curved-background-d4-balaban-rg.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/multi-plaquette-gauge-and-chiral-mirrors.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/hyperbolic-qldpc-scaling-and-vaidya-horizon.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/hyperbolic-interaction-net-engine.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/associative-hyperbolic-interaction-net.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/chained-hyperbolic-associative-memory.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/linked-qca-persistent-carrier.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/unitary-local-lorentz-balancing.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/curved-momentum-d4-rg-and-chiral-mirrors.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/backreacting-horizon-and-systolic-qldpc.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/hyperbolic-vector-index-and-tribank-filter.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/coxeter-tree-crdt-and-overlay-dht.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/reversible-bijective-db-and-asclog.ts', strictStandalone: true },
  { group: 'universality', relPath: 'test/verify/isotropic-rollback-wave-engine.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/bulk-husk-navigation.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/dynamical-entanglement-and-er-epr.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/fault-tolerant-hyperbolic-qutrit-computer.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/covariant-multiloop-lorentz-protection.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/canonical-link-base.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/noncyclic-lorentz-chromatic-odometer.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/quantum-darwinism-and-nonamenable-kms.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/curved-d4-overlap-a1-and-area-law-jacobson.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-plastic-peierls-and-nonlinear-balaban.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/unquenched-spin7-chiral-smg.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/hyperbolic-radion-and-modular-flavor.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/congruence-qldpc-qpu-and-eeg-prereg.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/multiscale-particles-to-atoms.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/husk-confinement-and-4p1d-localization.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/gauss-codazzi-husk-gravity-and-desitter-drift.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/lorentz-rg-self-sync-and-finite-link-gauge.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/yang-mills-crossover-and-tight-balaban.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/chiral-overlap-luscher-measure-and-gauged-smg.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/dynamical-husk-backreaction-and-quadrupole-gw.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/parameter-free-yukawa-and-k19-bounds.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/unified-u-star-microscopic-composites.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/real-human-eeg-unity-boundary-audit.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/asymptotic-qldpc-and-nonamenable-thermodynamics.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/ym-all-scale-balaban-and-continuum-trajectory.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/nonabelian-luscher-measure-and-chiral-smg-scaling.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/nonspherical-bssn-eprl-backreaction-and-heat-kernel-rg.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/dynamical-moduli-stabilization-and-overconstrained-flavor.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/renormalized-u-star-ttn-and-multiscale-atoms.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/polynomial-distance-4d-qldpc-and-loopy-3434-kms.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/intracranial-ecog-source-localized-eeg-and-callosotomy-audit.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/multiscale-3d-d4-atoms-and-visualization.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/multiscale-d4-wavelet-amr-and-cusp-atoms.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/multiscale-many-atom-d4-crystal-and-fmm.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/expander-qldpc-and-nonabelian-3434-quotients.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/lattice-pi4-witten-and-4d-chiral-smg.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/live-sl2c-eprl-wave-zone-bssn-and-curved-d4-overlap.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/modular-ads-ds-uplift-and-2t-joint-flavor.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/many-body-tensor-product-ttn-and-3d-atoms.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/ym-window-compression-and-curved-abg-balaban.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/dynamical-4d-self-spontaneous-lorentz-and-ccep.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/ym-16to1-coarse-block-fp-ghost-and-window-push.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/full-24d-eprl-hyperboloidal-scri-plus-and-nonconformal-overlap.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/chiral-4d-continuum-extrapolation-and-nonabelian-measure.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/single-shot-expander-soundness-radius3-quotients-and-loopy-betaf.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/discrete-flux-cc-landscape-modular-rigidity-and-clinical-meta-audit.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/iterated-2step-balaban-nonhermitian-fp.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/mixed-c2-single-shot-4d-qldpc.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/nonlinear-scri-ringdown-and-delta3-eprl.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/loopy-3434-order12-spinglass.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/firstrow-d4-molecules-and-reversible-adjoint.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/hardware-qpu-breakeven-and-e8-llm.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/gwosc-o3o4-and-expanded-intracranial.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-superlog-balaban-existence.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-loop-bootstrap-sdp.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-tomboulis-center-vortex.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/spectral-triple-24cell.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-perfect-action-and-optimal-blocking.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/u-star-soliton-collider.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/holographic-mera-rg-compiler.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/u-star-uniqueness-classification.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/e8-metal-neon-llm-engine.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/universe-gpu-lab.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/browser-visualizers-and-epistemic-map.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-purity-qutrit-bootstrap.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/d4-chiral-su5-pfaffian.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-hurwitz-o4-wave-lorentz.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-hawking-page-modular-scaling.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/measurement-tradeoff-glennie.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/d4-edge-bosonization-unified-ring.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/quantum-contextuality-born-gpt.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/spectral-triple-uniqueness-riccati.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/fci-anyons-gamow-spectral-radius.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/upstream-lgt-os-haldane-polyakov.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/e8-frontier-llm-benchmark.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/d4-reversible-fdtd-engine.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/ftq3434-qldpc-threshold-benchmark.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/chiral-su5-d4-independent-audit.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/d4-gpu-soliton-lorentz-typicality.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/cusp-surface-resolvent.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-ym-measure-provenance.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/hurwitz-prime-orbit-blocking.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/reversible-self-veiling-agency.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/relational-experience-geometry.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/higher-consciousness-integration.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/nested-selves-hierarchical-agency.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/networks-of-mind-capability-dynamics.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/experiential-coding-and-wisdom-tree.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/veil-and-tree-dynamics.ts', strictStandalone: true },
  { group: 'agency', relPath: 'test/verify/one-present-swap-and-autonomous-boundary.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/unified-husk-physics-from-work.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/curved-3434-gauge-bell-and-horosphere.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/lorentz-speed-gap-ym-crossover-cosmology.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/warped-thick-slice-lorentz-closure.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/curved-3434-nonabelian-bell-horosphere-rg.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/orthogonal-d4-chiral-su5-spin7-smg.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/d4-crossover-dobrushin-congruence-cosmology.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/hyperbolic-borel-congruence-lorentz.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/e8-triality-albert-three-generations.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/reversible-nonamenable-quantum-necessity.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/discrete-entanglement-gravity-spin10.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/d4-glueball-sdp-and-admissible-chiral-overlap-lab.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/multiplaquette-2t-qlink-fermion-and-causal-set-scattering-lab.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/multimodulus-regge-multisheet-thimble-and-nonlinear-scri-plus-lab.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/crossed-aod-qldpc-exact-distance-and-z3b-proton-safe-5d-su5-lab.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/lean-refuto-auditor-lab.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/zero-momentum-glueball-sdp-and-large-volume-overlap-lab.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/hyperboloidal-excision-ringdown-and-casimir-ds-uplift-lab.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/renormalized-4d-causal-scattering-and-unitary-2t-links-lab.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/dual-aod-bb288-f3-distance-and-rs1-z3b-su5-phenomenology-lab.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/dynamical-excision-backreacting-ringdown-lab.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/massive-causal-propagator-higher-spin-2t-lab.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/custodial-so5-rs1-neutral-lzp-lab.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/twoslice-d4-transfer-positivity-lab.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/causal-set-covariant-1loop-renormalization-lab.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/yang-mills-3d-crossover-mass-gap-lab.ts', strictStandalone: true },
  { group: 'standard-model', relPath: 'test/verify/chiral-d4-gauge-measure-cohomology-lab.ts', strictStandalone: true },
  { group: 'gravity', relPath: 'test/verify/four-d-causal-triangulation-phase-diagram-lab.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/closure-selection-and-physical-pinch.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/pathways-morphisms-into-3434.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/pathways-evolution-and-selection.ts', strictStandalone: true },
  { group: 'base', relPath: 'test/verify/pathways-no-go-walls.ts', strictStandalone: true },
]

const VALID_GROUPS: readonly GroupSelection[] = [
  'base',
  'universality',
  'standard-model',
  'gravity',
  'agency',
  'all',
]

function isGroupSelection(val: string): val is GroupSelection {
  return (VALID_GROUPS as readonly string[]).includes(val)
}

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function parsePositiveNumber(raw: string, flagName: string): number {
  const val = Number(raw)
  if (!Number.isFinite(val) || val <= 0) {
    throw new Error(`Invalid value for ${flagName}: ${raw}`)
  }
  return val
}

function parseArgs(argv: readonly string[]): CliOptions {
  let group: GroupSelection = 'all'
  let suiteFilter: string | null = null
  let maxRssMb = 512
  let timeoutMs = 45_000
  let skipTypecheck = false
  let skipMutants = false

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!
    if (arg === '--skip-typecheck') {
      skipTypecheck = true
    } else if (arg === '--skip-mutants') {
      skipMutants = true
    } else if (arg.startsWith('--group=')) {
      const val = arg.slice('--group='.length)
      if (!isGroupSelection(val)) {
        throw new Error(`Invalid --group value "${val}" (expected ${VALID_GROUPS.join(', ')})`)
      }
      group = val
    } else if (arg === '--group' && i + 1 < argv.length) {
      const val = argv[++i]!
      if (!isGroupSelection(val)) {
        throw new Error(`Invalid --group value "${val}" (expected ${VALID_GROUPS.join(', ')})`)
      }
      group = val
    } else if (arg.startsWith('--suite=')) {
      suiteFilter = arg.slice('--suite='.length)
    } else if (arg === '--suite' && i + 1 < argv.length) {
      suiteFilter = argv[++i]!
    } else if (arg.startsWith('--max-rss-mb=')) {
      maxRssMb = parsePositiveNumber(arg.slice('--max-rss-mb='.length), '--max-rss-mb')
    } else if (arg === '--max-rss-mb' && i + 1 < argv.length) {
      maxRssMb = parsePositiveNumber(argv[++i]!, '--max-rss-mb')
    } else if (arg.startsWith('--timeout-ms=')) {
      timeoutMs = Math.round(parsePositiveNumber(arg.slice('--timeout-ms='.length), '--timeout-ms'))
    } else if (arg === '--timeout-ms' && i + 1 < argv.length) {
      timeoutMs = Math.round(parsePositiveNumber(argv[++i]!, '--timeout-ms'))
    } else {
      throw new Error(`Unknown CLI argument: ${arg}`)
    }
  }

  return {
    group,
    suiteFilter,
    maxRssMb,
    timeoutMs,
    skipTypecheck,
    skipMutants,
  }
}

function resolveLocalBin(binName: 'tsc' | 'tsx'): ToolCommand {
  const localPath = join(ROOT_DIR, 'node_modules', '.bin', binName)
  if (existsSync(localPath)) {
    return { cmd: localPath, prefixArgs: [] }
  }
  return { cmd: 'npx', prefixArgs: [binName] }
}

function selectSuites(opts: CliOptions): SuiteSpec[] {
  const specs =
    opts.group === 'all'
      ? [...SUITE_REGISTRY]
      : SUITE_REGISTRY.filter(s => s.group === opts.group)
  if (opts.suiteFilter !== null && opts.suiteFilter.length > 0) {
    const needle = opts.suiteFilter.toLowerCase()
    return specs.filter(s => s.relPath.toLowerCase().includes(needle))
  }
  return specs
}

function parseProbeOutput(stdout: string): {
  readonly metrics: ProbeMetrics | null
  readonly strippedStdout: string
} {
  const lines = stdout.split(/\r?\n/)
  const cleanLines: string[] = []
  let metrics: ProbeMetrics | null = null

  for (const line of lines) {
    const markerIdx = line.indexOf(METRICS_PREFIX)
    if (markerIdx !== -1) {
      const jsonStr = line.slice(markerIdx + METRICS_PREFIX.length).trim()
      const before = line.slice(0, markerIdx)
      if (before.length > 0) {
        cleanLines.push(before)
      }
      try {
        const parsed = JSON.parse(jsonStr) as {
          readonly rssMb?: unknown
          readonly heapMb?: unknown
          readonly ms?: unknown
        }
        if (
          typeof parsed.rssMb === 'number' &&
          Number.isFinite(parsed.rssMb) &&
          typeof parsed.heapMb === 'number' &&
          Number.isFinite(parsed.heapMb) &&
          typeof parsed.ms === 'number' &&
          Number.isFinite(parsed.ms)
        ) {
          metrics = {
            rssMb: parsed.rssMb,
            heapMb: parsed.heapMb,
            ms: parsed.ms,
          }
        }
      } catch {
        // Ignore malformed marker line; fail-closed checks handle missing metrics.
      }
    } else {
      cleanLines.push(line)
    }
  }

  return {
    metrics,
    strippedStdout: cleanLines.join('\n'),
  }
}

function findUnmaskedGateFailure(stdout: string, stderr: string): string | null {
  const combined = `${stdout}\n${stderr}`
  const lines = combined.split(/\r?\n/)
  for (const line of lines) {
    if (/^\s*\[FAIL\]\b/.test(line)) {
      return line.trim()
    }
    if (/^\s*(?:HARD\s+)?ASSERTION FAILED:/.test(line)) {
      return line.trim()
    }
    if (/^\s*RESULT:\s*FAILED\b/.test(line)) {
      return line.trim()
    }
  }
  return null
}

function tailLines(text: string, maxLines = 15): string {
  const lines = text
    .split(/\r?\n/)
    .map(l => l.trimEnd())
    .filter(l => l.length > 0)
  return lines.slice(-maxLines).join('\n')
}

// =================================================================================================
// STAGE 1: STRICT TYPECHECK
// =================================================================================================

function runStage1Typecheck(
  tscBin: ToolCommand,
  selectedSuites: readonly SuiteSpec[],
  timeoutMs: number,
): { readonly ok: boolean; readonly ms: number; readonly detail: string } {
  console.log('\n=================================================================================')
  console.log('STAGE 1: STRICT TYPECHECK (tsconfig.check.json + strict harness/suite audit)')
  console.log('=================================================================================')

  const t0 = performance.now()
  const typecheckTimeout = Math.max(120_000, timeoutMs * 4)

  const existingNodeOpts = process.env.NODE_OPTIONS ?? ''
  const tscNodeOpts = existingNodeOpts.includes('--max-old-space-size=')
    ? existingNodeOpts
    : `${existingNodeOpts} --max-old-space-size=8192`.trim()

  const checkRes = spawnSync(
    tscBin.cmd,
    [...tscBin.prefixArgs, '--noEmit', '-p', join(ROOT_DIR, 'tsconfig.check.json')],
    {
      cwd: ROOT_DIR,
      env: { ...process.env, NODE_OPTIONS: tscNodeOpts },
      encoding: 'utf8',
      timeout: typecheckTimeout,
      maxBuffer: 32 * 1024 * 1024,
    },
  )

  if (checkRes.error || checkRes.status !== 0) {
    const ms = Number((performance.now() - t0).toFixed(1))
    const errText = checkRes.error
      ? checkRes.error.message
      : tailLines(`${checkRes.stdout ?? ''}\n${checkRes.stderr ?? ''}`, 25)
    console.log(`  [FAIL] tsconfig.check.json failed (${ms} ms)`)
    if (errText.length > 0) console.log(errText)
    return { ok: false, ms, detail: `tsconfig.check.json exit=${String(checkRes.status)}` }
  }

  // Explicitly enforce --strict --noUncheckedIndexedAccess on verify harness + strict suites
  const strictTargets: string[] = [
    join(ROOT_DIR, 'code/data/physical-constants.ts'),
    join(ROOT_DIR, 'code/verify/mutant.ts'),
    join(ROOT_DIR, 'code/verify/rss-probe.ts'),
    join(ROOT_DIR, 'task/check-verify.ts'),
  ]
  for (const s of selectedSuites) {
    if (s.strictStandalone) {
      const abs = join(ROOT_DIR, s.relPath)
      if (existsSync(abs)) {
        strictTargets.push(abs)
      }
    }
  }

  const strictProg = ts.createProgram(strictTargets, {
    noEmit: true,
    strict: true,
    noUncheckedIndexedAccess: true,
    noImplicitAny: true,
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    baseUrl: ROOT_DIR,
    paths: { '@/*': ['./*'] },
    types: ['node'],
    skipLibCheck: true,
  })
  const strictDiags = ts.getPreEmitDiagnostics(strictProg)
  if (strictDiags.length > 0) {
    const ms = Number((performance.now() - t0).toFixed(1))
    console.log(`  [FAIL] strict --noUncheckedIndexedAccess check failed (${strictDiags.length} errors, ${ms} ms)`)
    for (const d of strictDiags.slice(0, 25)) {
      const f = d.file ? relative(ROOT_DIR, d.file.fileName) : 'global'
      const pos = d.file && d.start !== undefined ? d.file.getLineAndCharacterOfPosition(d.start) : null
      const loc = pos ? `${f}(${pos.line + 1},${pos.character + 1})` : f
      console.log(`    ${loc}: TS${d.code}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`)
    }
    return { ok: false, ms, detail: `strict target check errors=${strictDiags.length}` }
  }

  // Also enforce --noUnusedLocals --noUnusedParameters on Wave-7 experiential-boundary-dynamics.ts when selected
  const wave7Rel = 'test/verify/experiential-boundary-dynamics.ts'
  if (selectedSuites.some(s => s.relPath === wave7Rel)) {
    const wave7Abs = join(ROOT_DIR, wave7Rel)
    const unusedRes = spawnSync(
      tscBin.cmd,
      [
        ...tscBin.prefixArgs,
        '--noEmit',
        '--strict',
        '--noUncheckedIndexedAccess',
        '--noUnusedLocals',
        '--noUnusedParameters',
        '--module',
        'ESNext',
        '--target',
        'ES2022',
        '--moduleResolution',
        'bundler',
        '--types',
        'node',
        '--skipLibCheck',
        wave7Abs,
      ],
      {
        cwd: ROOT_DIR,
        encoding: 'utf8',
        timeout: typecheckTimeout,
        maxBuffer: 32 * 1024 * 1024,
      },
    )
    if (unusedRes.error || unusedRes.status !== 0) {
      const ms = Number((performance.now() - t0).toFixed(1))
      const errText = unusedRes.error
        ? unusedRes.error.message
        : tailLines(`${unusedRes.stdout ?? ''}\n${unusedRes.stderr ?? ''}`, 25)
      console.log(`  [FAIL] strict --noUnusedLocals --noUnusedParameters check failed on ${wave7Rel} (${ms} ms)`)
      if (errText.length > 0) console.log(errText)
      return { ok: false, ms, detail: `unused-locals strict check exit=${String(unusedRes.status)}` }
    }
  }

  const ms = Number((performance.now() - t0).toFixed(1))
  console.log(
    `  [PASS] tsconfig.check.json + strict (--strict --noUncheckedIndexedAccess on ${strictTargets.length} files + --noUnusedLocals/--noUnusedParameters on Wave-7) | ${ms} ms`,
  )
  return { ok: true, ms, detail: `0 errors (${ms} ms)` }
}

// =================================================================================================
// STAGE 2: SEQUENTIAL memory-safe SUITE EXECUTION WITH RSS & TIMEOUT ENFORCEMENT
// =================================================================================================

function stripUniverseTimingLine(stdout: string): {
  readonly ok: boolean
  readonly lines: readonly string[]
  readonly error: string | null
} {
  const lines = stdout
    .replace(/\r\n/g, '\n')
    .replace(/\n+$/, '')
    .split('\n')
  const last = lines[lines.length - 1] ?? ''
  if (!/^ {2}elapsed\s+: \d+ ms {2}ALL CHECKS PASSED$/.test(last)) {
    return {
      ok: false,
      lines: [],
      error: `test/universe.ts last line did not match expected timing line: "${last}"`,
    }
  }
  return { ok: true, lines: lines.slice(0, -1), error: null }
}

function checkUniverseBareBeatParity(
  tsxBin: ToolCommand,
  universeStdout: string,
  timeoutMs: number,
): string | null {
  if (!existsSync(join(ROOT_DIR, 'test/experiment/computation/bare-beat-lab.ts'))) {
    return 'missing test/experiment/computation/bare-beat-lab.ts parity harness'
  }
  const untimed = stripUniverseTimingLine(universeStdout)
  if (!untimed.ok) {
    return untimed.error
  }
  const tsconfigPath = join(ROOT_DIR, 'tsconfig.json')
  const probe = spawnSync(
    tsxBin.cmd,
    [
      ...tsxBin.prefixArgs,
      '--no-warnings=ExperimentalWarning',
      '--tsconfig',
      tsconfigPath,
      '-',
    ],
    {
      cwd: ROOT_DIR,
      input: "import { universeReport } from './code/rule/bare-beat'\nconsole.log(universeReport().join('\\n'))\n",
      encoding: 'utf8',
      timeout: timeoutMs,
      maxBuffer: 16 * 1024 * 1024,
    },
  )
  if (probe.error || probe.status !== 0) {
    return `code/rule/bare-beat.ts universeReport() failed: ${probe.error?.message ?? tailLines(probe.stderr ?? '', 8)}`
  }
  const libLines = (probe.stdout ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\n+$/, '')
    .split('\n')
  if (untimed.lines.length !== libLines.length) {
    return `test/universe.ts <-> code/rule/bare-beat.ts line count drift (${untimed.lines.length} vs ${libLines.length})`
  }
  for (let i = 0; i < libLines.length; i++) {
    if (untimed.lines[i] !== libLines[i]) {
      return `test/universe.ts <-> code/rule/bare-beat.ts parity drift at line ${i + 1}: "${untimed.lines[i] ?? ''}" !== "${libLines[i] ?? ''}"`
    }
  }
  return null
}

function runSingleSuite(
  tsxBin: ToolCommand,
  probeUrl: string,
  spec: SuiteSpec,
  timeoutMs: number,
  maxRssMb: number,
): SuiteRunResult {
  const absPath = join(ROOT_DIR, spec.relPath)
  if (!existsSync(absPath)) {
    return {
      group: spec.group,
      relPath: spec.relPath,
      passed: false,
      exitCode: null,
      signal: null,
      timedOut: false,
      wallMs: 0,
      metrics: null,
      failureReason: `missing suite file: ${spec.relPath}`,
      diagnosticTail: '',
    }
  }

  const startMs = performance.now()
  const res = spawnSync(
    tsxBin.cmd,
    [...tsxBin.prefixArgs, '--no-warnings=ExperimentalWarning', '--import', probeUrl, absPath],
    {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      timeout: timeoutMs,
      maxBuffer: 64 * 1024 * 1024,
    },
  )
  const wallMs = Number((performance.now() - startMs).toFixed(1))

  const rawStdout = res.stdout ?? ''
  const rawStderr = res.stderr ?? ''
  const { metrics, strippedStdout } = parseProbeOutput(rawStdout)

  const errCode = (res.error as NodeJS.ErrnoException | undefined)?.code
  const timedOut = errCode === 'ETIMEDOUT' || (res.signal === 'SIGTERM' && wallMs >= timeoutMs * 0.95)

  let failureReason: string | null = null
  if (timedOut) {
    failureReason = `timeout exceeded (${wallMs} ms > ${timeoutMs} ms)`
  } else if (res.error) {
    failureReason = `spawn error: ${res.error.message}`
  } else if (res.signal !== null) {
    failureReason = `terminated by signal ${res.signal}`
  } else if (res.status !== 0) {
    failureReason = `non-zero exit code ${String(res.status)}`
  } else if (metrics === null) {
    failureReason = 'missing __VIBE_METRICS__ telemetry from rss-probe'
  } else if (metrics.rssMb > maxRssMb) {
    failureReason = `RSS budget exceeded (${metrics.rssMb.toFixed(2)} MB > ${maxRssMb} MB)`
  } else {
    const unmasked = findUnmaskedGateFailure(strippedStdout, rawStderr)
    if (unmasked !== null) {
      failureReason = `unmasked gate failure: ${unmasked}`
    } else if (spec.relPath === 'test/universe.ts') {
      const parityError = checkUniverseBareBeatParity(tsxBin, strippedStdout, timeoutMs)
      if (parityError !== null) {
        failureReason = parityError
      }
    }
  }

  const passed = failureReason === null
  const diagnosticTail = passed ? '' : tailLines(`${strippedStdout}\n${rawStderr}`, 15)

  return {
    group: spec.group,
    relPath: spec.relPath,
    passed,
    exitCode: res.status,
    signal: res.signal,
    timedOut,
    wallMs,
    metrics,
    failureReason,
    diagnosticTail,
  }
}

function runStage2Suites(
  tsxBin: ToolCommand,
  suites: readonly SuiteSpec[],
  opts: CliOptions,
): {
  readonly ok: boolean
  readonly results: SuiteRunResult[]
  readonly totalWallMs: number
  readonly peakRssMb: number
} {
  console.log('\n=================================================================================')
  console.log(
    `STAGE 2: SEQUENTIAL VERIFICATION SUITES (group=${opts.group}, count=${suites.length}, maxRss=${opts.maxRssMb} MB, timeout=${opts.timeoutMs} ms)`,
  )
  console.log('=================================================================================')

  const probePath = join(ROOT_DIR, 'code/verify/rss-probe.ts')
  const probeUrl = pathToFileURL(probePath).href

  const results: SuiteRunResult[] = []
  let peakRssMb = 0
  let totalWallMs = 0

  for (let i = 0; i < suites.length; i++) {
    const spec = suites[i]!
    const r = runSingleSuite(tsxBin, probeUrl, spec, opts.timeoutMs, opts.maxRssMb)
    results.push(r)
    totalWallMs += r.wallMs
    if (r.metrics !== null && r.metrics.rssMb > peakRssMb) {
      peakRssMb = r.metrics.rssMb
    }

    const idxTag = `${String(i + 1).padStart(2)}/${String(suites.length).padStart(2)}`
    const statusTag = r.passed ? 'PASS' : 'FAIL'
    const rssStr = r.metrics !== null ? `${r.metrics.rssMb.toFixed(1)} MB` : 'n/a'
    const heapStr = r.metrics !== null ? `${r.metrics.heapMb.toFixed(1)} MB` : 'n/a'
    console.log(
      `  [${statusTag}] ${idxTag} [${r.group.padEnd(14)}] ${r.relPath.padEnd(56)} | ${r.wallMs.toFixed(0).padStart(5)} ms | RSS ${rssStr.padStart(8)} | Heap ${heapStr.padStart(8)}`,
    )
    if (!r.passed) {
      console.log(`         Reason: ${r.failureReason ?? 'unknown failure'}`)
      if (r.diagnosticTail.length > 0) {
        for (const line of r.diagnosticTail.split('\n')) {
          console.log(`         | ${line}`)
        }
      }
    }
  }

  const passedCount = results.filter(r => r.passed).length
  const ok = passedCount === results.length
  console.log(
    `\n  Stage 2 summary: ${passedCount}/${results.length} suites passed | total wall ${(totalWallMs / 1000).toFixed(2)} s | peak RSS ${peakRssMb.toFixed(2)} MB (budget ${opts.maxRssMb} MB)`,
  )

  return { ok, results, totalWallMs, peakRssMb }
}

// =================================================================================================
// STAGE 3: AUTOMATED IN-MEMORY MUTANT NEGATIVE-CONTROL HARNESS (M1..M10, 0/10 SURVIVORS REQUIRED)
// =================================================================================================

type C2 = readonly [number, number]
const cAdd = (a: C2, b: C2): C2 => [a[0] + b[0], a[1] + b[1]]
const cSub = (a: C2, b: C2): C2 => [a[0] - b[0], a[1] - b[1]]
const cMul = (a: C2, b: C2): C2 => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const cConj = (a: C2): C2 => [a[0], -a[1]]
const cScale = (s: number, a: C2): C2 => [s * a[0], s * a[1]]
const cAbs = (a: C2): number => Math.hypot(a[0], a[1])
const cAbs2 = (a: C2): number => a[0] * a[0] + a[1] * a[1]

interface DenseCMat {
  readonly n: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function matZero(n: number): DenseCMat {
  return { n, re: new Float64Array(n * n), im: new Float64Array(n * n) }
}

function matEye(n: number): DenseCMat {
  const m = matZero(n)
  for (let i = 0; i < n; i++) m.re[i * n + i] = 1
  return m
}

function matAdd(a: DenseCMat, b: DenseCMat, scaleB = 1): DenseCMat {
  const n = a.n
  const out = matZero(n)
  for (let i = 0; i < n * n; i++) {
    out.re[i] = a.re[i]! + scaleB * b.re[i]!
    out.im[i] = a.im[i]! + scaleB * b.im[i]!
  }
  return out
}

function matScale(s: number, a: DenseCMat): DenseCMat {
  const out = matZero(a.n)
  for (let i = 0; i < a.re.length; i++) {
    out.re[i] = s * a.re[i]!
    out.im[i] = s * a.im[i]!
  }
  return out
}

function matMul(a: DenseCMat, b: DenseCMat): DenseCMat {
  const n = a.n
  const out = matZero(n)
  for (let i = 0; i < n; i++) {
    const iOff = i * n
    for (let k = 0; k < n; k++) {
      const ar = a.re[iOff + k]!
      const ai = a.im[iOff + k]!
      if (ar === 0 && ai === 0) continue
      const kOff = k * n
      for (let j = 0; j < n; j++) {
        const br = b.re[kOff + j]!
        const bi = b.im[kOff + j]!
        out.re[iOff + j] = out.re[iOff + j]! + (ar * br - ai * bi)
        out.im[iOff + j] = out.im[iOff + j]! + (ar * bi + ai * br)
      }
    }
  }
  return out
}

function matDag(a: DenseCMat): DenseCMat {
  const n = a.n
  const out = matZero(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out.re[j * n + i] = a.re[i * n + j]!
      out.im[j * n + i] = -a.im[i * n + j]!
    }
  }
  return out
}

function matFrobSq(a: DenseCMat): number {
  let s = 0
  for (let i = 0; i < a.re.length; i++) {
    s += a.re[i]! * a.re[i]! + a.im[i]! * a.im[i]!
  }
  return s
}

function assertControl(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`Unmutated control failed: ${msg}`)
  }
}

function buildMutantCases(tsxBin: ToolCommand, timeoutMs: number): MutantCase[] {
  return [
    // ---------------------------------------------------------------------------------------------
    // M1: SO(5) custodial sign flip T_Z = g^2 L_2 - g'^2 R_2 -> + g'^2 R_2
    // ---------------------------------------------------------------------------------------------
    {
      id: 'M1',
      name: 'SO(5) custodial sign flip',
      description: 'T_Z = g^2 L_2 + g\'^2 R_2 breaks custodial rho = M_W^2/(M_Z^2 cos^2 theta_W) = 1',
      run: () => {
        const mkJ6 = (a: number, b: number): DenseCMat => {
          const m = matZero(6)
          m.im[a * 6 + b] = -1
          m.im[b * 6 + a] = 1
          return m
        }
        const L0 = matScale(0.5, matAdd(mkJ6(1, 2), mkJ6(0, 3), 1))
        const L2 = matScale(0.5, matAdd(mkJ6(0, 1), mkJ6(2, 3), 1))
        const R2 = matScale(0.5, matAdd(mkJ6(0, 1), mkJ6(2, 3), -1))

        // Orbifold round-trip Wilson line W(theta_H) = exp(i * 2 theta_H * J^{34})
        const thetaH = PI / 4
        const W = matEye(6)
        const c = Math.cos(2 * thetaH)
        const s = Math.sin(2 * thetaH)
        W.re[3 * 6 + 3] = c
        W.re[3 * 6 + 4] = s
        W.re[4 * 6 + 3] = -s
        W.re[4 * 6 + 4] = c
        const Wd = matDag(W)

        const massSqOf = (op: DenseCMat): number => {
          const delta = matAdd(matMul(matMul(Wd, op), W), op, -1)
          return 0.125 * matFrobSq(delta)
        }

        const g = 0.652
        const sin2W = 0.2312
        const gp = g * Math.sqrt(sin2W / (1 - sin2W))
        const normEW = Math.hypot(g, gp)
        const cos2W = (g * g) / (g * g + gp * gp)

        const mWSq = massSqOf(matScale(g, L0))

        // Unmutated exact control: T_Z = (g^2 L_2 - g'^2 R_2) / sqrt(g^2 + g'^2)
        const tZExact = matScale(1 / normEW, matAdd(matScale(g * g, L2), matScale(gp * gp, R2), -1))
        const mZSqExact = massSqOf(tZExact)
        const rhoExact = mWSq / (mZSqExact * cos2W)
        assertControl(
          Math.abs(rhoExact - 1.0) < 1e-13,
          `M1 exact SO(5) rho=${rhoExact} must equal 1`,
        )

        // Mutant: flip sign to T_Z_mut = (g^2 L_2 + g'^2 R_2) / sqrt(g^2 + g'^2)
        const tZMut = matScale(1 / normEW, matAdd(matScale(g * g, L2), matScale(gp * gp, R2), 1))
        const mZSqMut = massSqOf(tZMut)
        const rhoMut = mWSq / (mZSqMut * cos2W)
        assertNumericMutantRejected(rhoMut, 1.0, 0.05, 'M1 SO(5) custodial rho')
      },
    },

    // ---------------------------------------------------------------------------------------------
    // M2: D_4 Villain self-duality fallacy c_kin(K^*) = c_kin(K) = 2 instead of 1/2
    // ---------------------------------------------------------------------------------------------
    {
      id: 'M2',
      name: 'D_4 Villain self-duality fallacy',
      description: 'Setting c_kin(K^*) = c_kin(K) = 2 violates c_kin(K)*c_kin(K^*) = 1 and alpha_sd^-1 = 2',
      run: () => {
        const roots: [number, number, number, number][] = []
        for (let i = 0; i < 4; i++) {
          for (let j = i + 1; j < 4; j++) {
            for (const s1 of [-1, 1]) {
              for (const s2 of [-1, 1]) {
                const v: [number, number, number, number] = [0, 0, 0, 0]
                v[i] = s1
                v[j] = s2
                roots.push(v)
              }
            }
          }
        }
        let sumArea01SqPairs = 0
        for (let i = 0; i < roots.length; i++) {
          for (let j = i + 1; j < roots.length; j++) {
            const a = roots[i]!
            const b = roots[j]!
            if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] !== 1) continue
            const a01 = 0.5 * (a[0] * b[1] - a[1] * b[0])
            sumArea01SqPairs += a01 * a01
          }
        }
        const cKinPrimal = 0.5 * (sumArea01SqPairs / 3)
        const betaSdDual = 1 / PI

        // Unmutated exact control: c_kin(K) = 2, c_kin(K^*) = 1/2
        const cKinDualExact = cKinPrimal / 4
        const prodExact = cKinPrimal * cKinDualExact
        const alphaSdDualExact = 4 * PI * cKinDualExact * betaSdDual
        assertControl(
          Math.abs(cKinPrimal - 2.0) < 1e-14 &&
            Math.abs(prodExact - 1.0) < 1e-14 &&
            Math.abs(alphaSdDualExact - 2.0) < 1e-14,
          `M2 exact D_4 duality control failed`,
        )

        // Mutant: falsely assume self-duality c_kin(K^*) = c_kin(K) = 2
        const cKinDualMut = cKinPrimal
        const prodMut = cKinPrimal * cKinDualMut
        const alphaSdDualMut = 4 * PI * cKinDualMut * betaSdDual
        assertNumericMutantRejected(prodMut, 1.0, 1e-9, 'M2 c_kin(K) * c_kin(K^*) = 1')
        assertNumericMutantRejected(alphaSdDualMut, 2.0, 1e-9, 'M2 continuum self-dual alpha_sd^-1 = 2')
      },
    },

    // ---------------------------------------------------------------------------------------------
    // M3: 2T_R character sign corruption chi_{2''}(C_1): -2 -> +2
    // ---------------------------------------------------------------------------------------------
    {
      id: 'M3',
      name: '2T_R character sign corruption',
      description: 'Flipping chi_{2\'\'}(C_1) from -2 to +2 violates <chi_1, chi_{2\'\'}> = 0',
      run: () => {
        const w: C2 = [-0.5, SQRT3 / 2]
        const w2: C2 = [-0.5, -SQRT3 / 2]
        const C0: C2 = [0, 0]
        const C1: C2 = [1, 0]
        const classSizes: readonly number[] = [1, 1, 6, 4, 4, 4, 4]

        const irreps: readonly (readonly C2[])[] = [
          [C1, C1, C1, C1, C1, C1, C1], // 1
          [C1, C1, C1, w, w2, w2, w], // 1'
          [C1, C1, C1, w2, w, w, w2], // 1''
          [[3, 0], [3, 0], [-1, 0], C0, C0, C0, C0], // 3
          [[2, 0], [-2, 0], C0, [-1, 0], [-1, 0], C1, C1], // 2
          [[2, 0], [-2, 0], C0, cScale(-1, w), cScale(-1, w2), w2, w], // 2'
          [[2, 0], [-2, 0], C0, cScale(-1, w2), cScale(-1, w), w, w2], // 2''
        ]

        const inner2T = (a: readonly C2[], b: readonly C2[]): C2 => {
          let acc: C2 = C0
          for (let c = 0; c < 7; c++) {
            acc = cAdd(acc, cScale(classSizes[c]!, cMul(cConj(a[c]!), b[c]!)))
          }
          return cScale(1 / 24, acc)
        }

        // Unmutated exact 7x7 orthogonality control
        for (let i = 0; i < 7; i++) {
          for (let j = 0; j < 7; j++) {
            const expected: C2 = i === j ? C1 : C0
            assertControl(
              cAbs(cSub(inner2T(irreps[i]!, irreps[j]!), expected)) < 1e-13,
              `M3 unmutated 2T_R orthogonality failed at (${i},${j})`,
            )
          }
        }

        // Mutant: flip chi_{2''}(C_1) from -2 to +2
        const chi1 = irreps[0]!
        const chi2ppMut = irreps[6]!.slice()
        chi2ppMut[1] = [2, 0]
        const innerMut = inner2T(chi1, chi2ppMut)
        assertNumericMutantRejected(
          cAbs(innerMut),
          0,
          1e-9,
          'M3 2T_R orthogonality <chi_1, chi_{2\'\'}> = 0',
        )
      },
    },

    // ---------------------------------------------------------------------------------------------
    // M4: Z_6 SM hypercharge shift Q_L 6Y: +1 -> +2
    // ---------------------------------------------------------------------------------------------
    {
      id: 'M4',
      name: 'Z_6 SM hypercharge shift',
      description: 'Mutating Q_L 6Y: +1 -> +2 violates both (2t+3d+6Y) mod 6 == 0 and U(1)_Y^3 anomaly = 0',
      run: () => {
        interface Multiplet {
          readonly label: string
          readonly t: number // SU(3)_C triality mod 3
          readonly d: number // SU(2)_L 2*j_L mod 2
          readonly dim: number
          readonly sixY: number
        }

        const smExact: readonly Multiplet[] = [
          { label: 'Q_L', t: 1, d: 1, dim: 6, sixY: 1 },
          { label: 'u_R^c', t: 2, d: 0, dim: 3, sixY: -4 },
          { label: 'd_R^c', t: 2, d: 0, dim: 3, sixY: 2 },
          { label: 'L_L', t: 0, d: 1, dim: 2, sixY: -3 },
          { label: 'e_R^c', t: 0, d: 0, dim: 1, sixY: 6 },
          { label: 'nu_R^c', t: 0, d: 0, dim: 1, sixY: 0 },
        ]

        const checkZ6 = (rows: readonly Multiplet[]): boolean =>
          rows.every(r => (((2 * r.t + 3 * r.d + r.sixY) % 6) + 6) % 6 === 0)

        const evalU1Y3Anomaly = (rows: readonly Multiplet[]): number => {
          let sum = 0
          for (const r of rows) {
            const y = r.sixY / 6
            sum += r.dim * y * y * y
          }
          return sum
        }

        // Unmutated exact control
        assertControl(checkZ6(smExact), 'M4 unmutated Z_6 compatibility failed')
        assertControl(Math.abs(evalU1Y3Anomaly(smExact)) < 1e-14, 'M4 unmutated U(1)_Y^3 anomaly failed')

        // Mutant: shift Q_L 6Y from +1 to +2
        const smMut: Multiplet[] = smExact.map(r => (r.label === 'Q_L' ? { ...r, sixY: 2 } : r))
        assertMutantRejected(() => checkZ6(smMut), 'M4 Z_6 quotient (2t + 3d + 6Y) mod 6 == 0')
        assertNumericMutantRejected(
          evalU1Y3Anomaly(smMut),
          0,
          1e-12,
          'M4 U(1)_Y^3 anomaly cancellation sum d_i Y_i^3 = 0',
        )
      },
    },

    // ---------------------------------------------------------------------------------------------
    // M5: Half-coin unitarity (|C_diag|^2 = 1/4 -> 1/3) & Z_2 line-parity corruption
    // ---------------------------------------------------------------------------------------------
    {
      id: 'M5',
      name: 'Half-coin unitarity & Z_2 line-parity',
      description: 'Perturbing |C_diag|^2 = 1/4 -> 1/3 breaks U^dag U = I; flipping 1 bit breaks Z_2 line parity',
      run: () => {
        // Exact Vibe coin C = D^2 with |C_diag|^2 = 1/4, |C_off|^2 = 3/4
        const cDiag: C2 = [0.25, SQRT3 / 4]
        const cOff: C2 = [0.75, -SQRT3 / 4]
        const dDiag: C2 = [0.75, SQRT3 / 4]
        const dOff: C2 = [0.25, -SQRT3 / 4]

        const unitaryErr2x2 = (a: C2, b: C2): number => {
          // Symmetric 2x2 matrix [[a, b], [b, a]]
          const diag00 = cAbs2(a) + cAbs2(b) - 1
          const off01 = cAdd(cMul(cConj(a), b), cMul(cConj(b), a))
          return Math.hypot(diag00, diag00, cAbs(off01), cAbs(off01))
        }

        // Unmutated exact controls
        assertControl(Math.abs(cAbs2(cDiag) - 0.25) < 1e-15, 'M5 |C_diag|^2 != 1/4')
        assertControl(unitaryErr2x2(dDiag, dOff) < 1e-14, 'M5 exact D unitarity failed')
        assertControl(unitaryErr2x2(cDiag, cOff) < 1e-14, 'M5 exact C unitarity failed')

        // Mutant 5a: perturb |C_diag|^2 = 1/4 -> 1/3 (and also verify on U_half D_off: 1/4 -> 1/3)
        const scaleFactor = Math.sqrt((1 / 3) / (1 / 4))
        const cDiagMut = cScale(scaleFactor, cDiag)
        const dOffMut = cScale(scaleFactor, dOff)
        assertNumericMutantRejected(
          unitaryErr2x2(cDiagMut, cOff),
          0,
          1e-6,
          'M5a coin unitarity ||U^dag U - I||_F (|C_diag|^2: 1/4 -> 1/3)',
        )
        assertNumericMutantRejected(
          unitaryErr2x2(dDiag, dOffMut),
          0,
          1e-6,
          'M5a half-coin unitarity ||U_half^dag U_half - I||_F (|D_off|^2: 1/4 -> 1/3)',
        )

        // Mutant 5b: Z_2 line-parity conservation across all 12 antipodal D_4 lines
        // Under M_pair, occupations move in antipodal pairs (delta = +-2 on source/target lines),
        // strictly preserving P_l = N_l mod 2 for every line l in 0..11.
        const lineCountsBefore = new Int32Array(12)
        lineCountsBefore[0] = 2 // antipodal pair on line 0
        const lineCountsValidAfter = new Int32Array(12)
        lineCountsValidAfter[1] = 2 // pair scattered to line 1

        const checkLineParityConserved = (before: Int32Array, after: Int32Array): boolean => {
          for (let l = 0; l < 12; l++) {
            if ((before[l]! & 1) !== (after[l]! & 1)) return false
          }
          return true
        }

        assertControl(
          checkLineParityConserved(lineCountsBefore, lineCountsValidAfter),
          'M5b valid M_pair transition failed Z_2 parity check',
        )

        // Flip 1 parity bit (single-particle leakage across line 0 -> line 1)
        const lineCountsMut = Int32Array.from(lineCountsValidAfter)
        lineCountsMut[0] = lineCountsMut[0]! ^ 1
        assertMutantRejected(
          () => checkLineParityConserved(lineCountsBefore, lineCountsMut),
          'M5b Z_2 line-parity conservation',
        )
      },
    },

    // ---------------------------------------------------------------------------------------------
    // M6: Wolpert-Krakauer R_1 U R_2 transitivity & E-HLG-0043 lumpability mutant
    // ---------------------------------------------------------------------------------------------
    {
      id: 'M6',
      name: 'Wolpert-Krakauer union & E-HLG-0043 lumpability',
      description: 'Raw union R_1 U R_2 breaks transitivity on Fin 3; Phi=[0,0,1], f=[0,2,2] breaks lumpability',
      run: () => {
        type Rel = (a: number, b: number) => boolean
        const isTransitive = (rel: Rel, n: number): boolean => {
          for (let a = 0; a < n; a++) {
            for (let b = 0; b < n; b++) {
              if (!rel(a, b)) continue
              for (let c = 0; c < n; c++) {
                if (rel(b, c) && !rel(a, c)) return false
              }
            }
          }
          return true
        }

        // Partition R1 = {{0,1}, {2}}, Partition R2 = {{0}, {1,2}}
        const r1: Rel = (a, b) => a === b || (a <= 1 && b <= 1)
        const r2: Rel = (a, b) => a === b || (a >= 1 && b >= 1)
        const rUnion: Rel = (a, b) => r1(a, b) || r2(a, b)

        assertControl(isTransitive(r1, 3) && isTransitive(r2, 3), 'M6a R1/R2 transitivity control failed')
        assertControl(rUnion(0, 1) && rUnion(1, 2) && !rUnion(0, 2), 'M6a witness (0,1)&(1,2)=>!(0,2) failed')
        assertMutantRejected(
          () => isTransitive(rUnion, 3),
          'M6a Wolpert-Krakauer R_1 U R_2 transitivity on Fin 3',
        )

        // E-HLG-0043 3-state coarse-graining lumpability
        const isLumpable = (phi: readonly number[], f: readonly number[]): boolean => {
          for (let a = 0; a < phi.length; a++) {
            for (let b = a + 1; b < phi.length; b++) {
              if (phi[a] === phi[b] && phi[f[a]!] !== phi[f[b]!]) {
                return false
              }
            }
          }
          return true
        }

        const phi: readonly number[] = [0, 0, 1]
        const fLumpable: readonly number[] = [0, 0, 2]
        const fNonLumpable: readonly number[] = [0, 2, 2]

        assertControl(isLumpable(phi, fLumpable), 'M6b lumpable control failed')
        assertControl(phi[fNonLumpable[0]!] !== phi[fNonLumpable[1]!], 'M6b witness Phi(f(0)) != Phi(f(1)) failed')
        assertMutantRejected(
          () => isLumpable(phi, fNonLumpable),
          'M6b E-HLG-0043 lumpability Phi(f(0)) == Phi(f(1))',
        )
      },
    },

    // ---------------------------------------------------------------------------------------------
    // M7: Live in-memory source-mutation probe on sm-bare-radion-flavor-uv-audit.ts (ZERO disk writes)
    // ---------------------------------------------------------------------------------------------
    {
      id: 'M7',
      name: 'Live in-memory source mutation (U3.1)',
      description: 'In-memory dual K* cKinDual geometric derivation -> cKinD4 piped to tsx stdin kills sm-bare-radion-flavor-uv-audit.ts',
      run: () => {
        const targetRel = 'test/verify/sm-bare-radion-flavor-uv-audit.ts'
        const targetAbs = join(ROOT_DIR, targetRel)
        const originalSrc = readFileSync(targetAbs, 'utf8')

        const needle = '  const cKinDual = invVcellD4 * (sumDualArea01SqFaces / 3)'
        const replacement = '  const cKinDual = cKinD4'
        const firstIdx = originalSrc.indexOf(needle)
        if (firstIdx === -1) {
          throw new Error(`M7 anchor not found in ${targetRel}: "${needle}"`)
        }
        if (originalSrc.indexOf(needle, firstIdx + 1) !== -1) {
          throw new Error(`M7 anchor is not unique in ${targetRel}: "${needle}"`)
        }

        const mutatedSrc =
          originalSrc.slice(0, firstIdx) + replacement + originalSrc.slice(firstIdx + needle.length)

        const res = spawnSync(
          tsxBin.cmd,
          [...tsxBin.prefixArgs, '--no-warnings=ExperimentalWarning', '-'],
          {
            cwd: ROOT_DIR,
            input: mutatedSrc,
            encoding: 'utf8',
            timeout: timeoutMs,
            maxBuffer: 16 * 1024 * 1024,
          },
        )

        if (res.error) {
          throw new Error(`M7 live probe execution error: ${res.error.message}`)
        }

        const combinedOutput = `${res.stdout ?? ''}\n${res.stderr ?? ''}`
        if (res.status !== 0) {
          const hitPhysicsGate =
            combinedOutput.includes('Gate U3.1 failed') ||
            combinedOutput.includes('[FAIL] U3.1')
          if (!hitPhysicsGate) {
            throw new Error(
              `M7 exited ${String(res.status)} without hitting Gate U3.1:\n${tailLines(combinedOutput, 10)}`,
            )
          }
        }
        assertMutantRejected(() => res.status === 0, 'M7 live in-memory U3.1 cKinDual mutation')
      },
    },

    // ---------------------------------------------------------------------------------------------
    // M8: Live in-memory source-mutation probes on experiential-boundary-dynamics.ts (ZERO disk writes)
    // ---------------------------------------------------------------------------------------------
    {
      id: 'M8',
      name: 'Live in-memory source mutations (E1.2/E3.1/E3.2)',
      description: 'Live stdin mutations on experiential-boundary-dynamics.ts kill [FAIL] E1.2, E3.1 & E3.2',
      run: () => {
        const targetRel = 'test/verify/experiential-boundary-dynamics.ts'
        const targetAbs = join(ROOT_DIR, targetRel)
        const originalSrc = readFileSync(targetAbs, 'utf8')

        const runLiveMutation = (
          label: string,
          needle: string,
          replacement: string,
          expectedGateTag: string,
        ): void => {
          const firstIdx = originalSrc.indexOf(needle)
          if (firstIdx === -1) {
            throw new Error(`${label} anchor not found in ${targetRel}: "${needle}"`)
          }
          if (originalSrc.indexOf(needle, firstIdx + 1) !== -1) {
            throw new Error(`${label} anchor is not unique in ${targetRel}: "${needle}"`)
          }
          const mutatedSrc =
            originalSrc.slice(0, firstIdx) + replacement + originalSrc.slice(firstIdx + needle.length)

          const res = spawnSync(
            tsxBin.cmd,
            [...tsxBin.prefixArgs, '--no-warnings=ExperimentalWarning', '-'],
            {
              cwd: ROOT_DIR,
              input: mutatedSrc,
              encoding: 'utf8',
              timeout: timeoutMs,
              maxBuffer: 16 * 1024 * 1024,
            },
          )
          if (res.error) {
            throw new Error(`${label} live probe execution error: ${res.error.message}`)
          }
          const combinedOutput = `${res.stdout ?? ''}\n${res.stderr ?? ''}`
          if (res.status !== 0 && !combinedOutput.includes(expectedGateTag)) {
            throw new Error(
              `${label} exited ${String(res.status)} without hitting ${expectedGateTag}:\n${tailLines(combinedOutput, 10)}`,
            )
          }
          assertMutantRejected(() => res.status === 0, `${label} (${expectedGateTag})`)
        }

        // M8a: Remove ambient flux P_FLUX_1: 0.12 -> 0.0 (must kill [FAIL] E1.2 protective peak)
        runLiveMutation(
          'M8a E1.2 noiseless flux mutation',
          '  const P_FLUX_1 = 0.12',
          '  const P_FLUX_1 = 0.0',
          '[FAIL] E1.2',
        )

        // M8b: Corrupt 27-state closed bijection derangement a0 + b0 * b0 + 1 -> a0 + b0 * b0 (must kill [FAIL] E3.1)
        runLiveMutation(
          'M8b E3.1 closed bijection mutation',
          '    const a1 = mod3(a0 + b0 * b0 + 1)',
          '    const a1 = mod3(a0 + b0 * b0)',
          '[FAIL] E3.1',
        )

        // M8c: Zero boundary nudge coupling NUDGE_COUPLING: 8.0 -> 0.0 (must kill [FAIL] E3.2 collapse)
        runLiveMutation(
          'M8c E3.2 zero nudge coupling mutation',
          '  const NUDGE_COUPLING = 8.0',
          '  const NUDGE_COUPLING = 0.0',
          '[FAIL] E3.2',
        )
      },
    },

    // ---------------------------------------------------------------------------------------------
    // M9: Live in-memory source-mutation probe on homogeneous-chiral-universality-3434.ts (ZERO disk writes)
    // ---------------------------------------------------------------------------------------------
    {
      id: 'M9',
      name: 'Live in-memory source mutation (H2 & H3)',
      description: 'In-memory RE bar-freeze mutation piped to tsx stdin kills >= 2 distinct gates (H2 & H3) in homogeneous-chiral-universality-3434.ts',
      run: () => {
        const targetRel = 'test/verify/homogeneous-chiral-universality-3434.ts'
        const targetAbs = join(ROOT_DIR, targetRel)
        const originalSrc = readFileSync(targetAbs, 'utf8')

        const needle = 'const pNew = info.jp[pBar]! // RE bar rotation (L_univ5)'
        const replacement = 'const pNew = pBar // RE bar rotation (L_univ5)'
        const firstIdx = originalSrc.indexOf(needle)
        if (firstIdx === -1) {
          throw new Error(`M9 anchor not found in ${targetRel}: "${needle}"`)
        }
        if (originalSrc.indexOf(needle, firstIdx + 1) !== -1) {
          throw new Error(`M9 anchor is not unique in ${targetRel}: "${needle}"`)
        }

        const mutatedSrc =
          originalSrc.slice(0, firstIdx) + replacement + originalSrc.slice(firstIdx + needle.length)

        const res = spawnSync(
          tsxBin.cmd,
          [...tsxBin.prefixArgs, '--no-warnings=ExperimentalWarning', '-'],
          {
            cwd: ROOT_DIR,
            input: mutatedSrc,
            encoding: 'utf8',
            timeout: timeoutMs,
            maxBuffer: 16 * 1024 * 1024,
          },
        )

        if (res.error) {
          throw new Error(`M9 live probe execution error: ${res.error.message}`)
        }

        const combinedOutput = `${res.stdout ?? ''}\n${res.stderr ?? ''}`
        if (res.status !== 0) {
          const hitH2 = combinedOutput.includes('[FAIL] H2.')
          const hitH3 = combinedOutput.includes('[FAIL] H3.')
          if (!hitH2 || !hitH3) {
            throw new Error(
              `M9 exited ${String(res.status)} without killing >= 2 distinct gates H2 & H3 (hitH2=${String(hitH2)}, hitH3=${String(hitH3)}):\n${tailLines(combinedOutput, 15)}`,
            )
          }
        }
        assertMutantRejected(() => res.status === 0, 'M9 live in-memory RE bar-freeze mutation (H2 & H3)')
      },
    },

    // ---------------------------------------------------------------------------------------------
    // M10: Live in-memory source-mutation probes on base-invariants-checkpoint.ts (ZERO disk writes)
    // ---------------------------------------------------------------------------------------------
    {
      id: 'M10',
      name: 'Live in-memory base-invariant mutations (B1/B5)',
      description: 'In-memory 2B Gram & dual K* cKinDual mutations piped to tsx stdin kill [FAIL] B1 and [FAIL] B5 in base-invariants-checkpoint.ts',
      run: () => {
        const targetRel = 'test/verify/base-invariants-checkpoint.ts'
        const targetAbs = join(ROOT_DIR, targetRel)
        const originalSrc = readFileSync(targetAbs, 'utf8')
        const tsconfigPath = join(ROOT_DIR, 'tsconfig.json')

        const runBaseMutation = (
          label: string,
          needle: string,
          replacement: string,
          expectedGateTag: string,
        ): void => {
          const firstIdx = originalSrc.indexOf(needle)
          if (firstIdx === -1) {
            throw new Error(`${label} anchor not found in ${targetRel}: "${needle}"`)
          }
          if (originalSrc.indexOf(needle, firstIdx + 1) !== -1) {
            throw new Error(`${label} anchor is not unique in ${targetRel}: "${needle}"`)
          }
          const mutatedSrc =
            originalSrc.slice(0, firstIdx) + replacement + originalSrc.slice(firstIdx + needle.length)

          const res = spawnSync(
            tsxBin.cmd,
            [...tsxBin.prefixArgs, '--no-warnings=ExperimentalWarning', '--tsconfig', tsconfigPath, '-'],
            {
              cwd: ROOT_DIR,
              input: mutatedSrc,
              encoding: 'utf8',
              timeout: timeoutMs,
              maxBuffer: 16 * 1024 * 1024,
            },
          )
          if (res.error) {
            throw new Error(`${label} live probe execution error: ${res.error.message}`)
          }
          const combinedOutput = `${res.stdout ?? ''}\n${res.stderr ?? ''}`
          if (res.status !== 0 && !combinedOutput.includes(expectedGateTag)) {
            throw new Error(
              `${label} exited ${String(res.status)} without hitting ${expectedGateTag}:\n${tailLines(combinedOutput, 10)}`,
            )
          }
          assertMutantRejected(() => res.status === 0, `${label} (${expectedGateTag})`)
        }

        // M10a: Perturb 2B label-4 off-diagonal entry -sqrt(2) -> -1 (must kill [FAIL] B1)
        runBaseMutation(
          'M10a B1 2B Gram label-4 mutation',
          '  const GRAM_LABEL4_ENTRY: Q2 = [0n, -1n] // -sqrt(2) off-diagonal for Schlafli label 4',
          '  const GRAM_LABEL4_ENTRY: Q2 = [-1n, 0n] // MUTATED label-4 entry',
          '[FAIL] B1',
        )

        // M10b: Corrupt dual Voronoi 24-cell geometric stiffness cKinDual -> cKinPrimal (must kill [FAIL] B5)
        runBaseMutation(
          'M10b B5 dual K* cKinDual mutation',
          '  const cKinDual = invVcellD4 * (sumDualArea01Sq / 3) // exact K*={3,4,3,3} geometric stiffness',
          '  const cKinDual = cKinPrimal // MUTATED dual stiffness',
          '[FAIL] B5',
        )
      },
    },

    // ---------------------------------------------------------------------------------------------
    // M11: Live in-memory test/universe.ts <-> code/rule/bare-beat.ts parity drift mutation
    // ---------------------------------------------------------------------------------------------
    {
      id: 'M11',
      name: 'Live test/universe.ts <-> bare-beat.ts parity drift',
      description: 'In-memory drift injected into test/universe.ts report is caught by checkUniverseBareBeatParity',
      run: () => {
        const targetAbs = join(ROOT_DIR, 'test/universe.ts')
        const originalSrc = readFileSync(targetAbs, 'utf8')
        const needle = "      'Core Tier A Microscopic QCA (zero-import, pure BigInt, Z[zeta_9][1/6] on {3,4,3,4})',"
        const replacement = "      'Core Tier A Microscopic QCA (MUTATED DRIFT LINE)',"
        const idx = originalSrc.indexOf(needle)
        if (idx === -1) {
          throw new Error('M11 anchor not found in test/universe.ts')
        }
        const mutatedSrc = originalSrc.slice(0, idx) + replacement + originalSrc.slice(idx + needle.length)
        const tsconfigPath = join(ROOT_DIR, 'tsconfig.json')
        const res = spawnSync(
          tsxBin.cmd,
          [...tsxBin.prefixArgs, '--no-warnings=ExperimentalWarning', '--tsconfig', tsconfigPath, '-'],
          {
            cwd: ROOT_DIR,
            input: mutatedSrc,
            encoding: 'utf8',
            timeout: timeoutMs,
            maxBuffer: 16 * 1024 * 1024,
          },
        )
        if (res.error || res.status !== 0) {
          throw new Error(`M11 mutated test/universe.ts failed to run: ${res.error?.message ?? tailLines(res.stderr ?? '', 8)}`)
        }
        const parityError = checkUniverseBareBeatParity(tsxBin, res.stdout ?? '', timeoutMs)
        assertMutantRejected(() => parityError === null, 'M11 test/universe.ts <-> code/rule/bare-beat.ts parity drift')
      },
    },
  ]
}

async function runStage3Mutants(
  tsxBin: ToolCommand,
  timeoutMs: number,
): Promise<{ readonly ok: boolean; readonly killed: number; readonly total: number }> {
  console.log('\n=================================================================================')
  console.log('STAGE 3: AUTOMATED IN-MEMORY MUTANT NEGATIVE-CONTROL HARNESS (11/11 KILL REQUIRED)')
  console.log('=================================================================================')

  const cases = buildMutantCases(tsxBin, timeoutMs)
  const summary = await runMutantSuite(cases)

  for (const r of summary.results) {
    const tag = r.killed ? 'KILL' : 'SURV'
    console.log(
      `  [${tag}] ${r.id} | ${r.name.padEnd(46)} | ${r.ms.toFixed(1).padStart(7)} ms | ${r.reason}`,
    )
  }

  console.log(
    `\n  Stage 3 summary: ${summary.killed}/${summary.total} mutants KILLED, ${summary.survived} survivors`,
  )
  return {
    ok: summary.survived === 0 && summary.killed === summary.total,
    killed: summary.killed,
    total: summary.total,
  }
}

// =================================================================================================
// MAIN ENTRY
// =================================================================================================

async function main(): Promise<void> {
  const globalStartMs = performance.now()
  let opts: CliOptions
  try {
    opts = parseArgs(process.argv.slice(2))
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error(`[FAIL] CLI error: ${msg}`)
    process.exit(1)
  }

  const tscBin = resolveLocalBin('tsc')
  const tsxBin = resolveLocalBin('tsx')
  const selectedSuites = selectSuites(opts)

  console.log('=================================================================================')
  console.log('VIBE VERIFICATION REGRESSION GATE & MUTANT HARNESS')
  console.log('=================================================================================')
  console.log(
    `  Group=${opts.group} | Suites=${selectedSuites.length}${opts.suiteFilter ? ` (filter="${opts.suiteFilter}")` : ''} | maxRss=${opts.maxRssMb} MB | timeout=${opts.timeoutMs} ms`,
  )

  if (selectedSuites.length === 0) {
    console.error(
      `[FAIL] No suites matched selection (group=${opts.group}, suite=${opts.suiteFilter ?? 'none'})`,
    )
    process.exit(1)
  }

  // Fail-closed existence check before executing suites
  const missingSuites = selectedSuites.filter(s => !existsSync(join(ROOT_DIR, s.relPath)))
  if (missingSuites.length > 0) {
    for (const m of missingSuites) {
      console.error(`[FAIL] Missing required ${m.group} suite: ${m.relPath}`)
    }
    process.exit(1)
  }

  let allOk = true

  // Stage 1: Strict Typecheck
  if (opts.skipTypecheck) {
    console.log('\n[SKIP] Stage 1 (typecheck skipped via --skip-typecheck)')
  } else {
    const s1 = runStage1Typecheck(tscBin, selectedSuites, opts.timeoutMs)
    if (!s1.ok) allOk = false
  }

  // Stage 2: Sequential Suites
  const s2 = runStage2Suites(tsxBin, selectedSuites, opts)
  if (!s2.ok) allOk = false

  // Stage 3: Mutant Harness
  let mutantLine = 'skipped'
  if (opts.skipMutants) {
    console.log('\n[SKIP] Stage 3 (mutant harness skipped via --skip-mutants)')
  } else {
    const s3 = await runStage3Mutants(tsxBin, opts.timeoutMs)
    mutantLine = `${s3.killed}/${s3.total} killed`
    if (!s3.ok) allOk = false
  }

  const totalSec = ((performance.now() - globalStartMs) / 1000).toFixed(2)
  const passedSuites = s2.results.filter(r => r.passed).length

  console.log('\n=================================================================================')
  console.log(
    `FINAL GATE VERDICT: ${allOk ? 'PASS' : 'FAIL'} | suites=${passedSuites}/${s2.results.length} | peakRss=${s2.peakRssMb.toFixed(2)} MB | mutants=${mutantLine} | elapsed=${totalSec} s`,
  )
  console.log('=================================================================================')

  if (!allOk) {
    process.exit(1)
  }
}

void main()

export {}
