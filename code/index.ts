// @cluesurf/vibe: deterministic discrete-spacetime and Vibe Theory library.
// Public API barrel. See note/open/ for the open problems and
// note/master-closure-ledger.md for the verified ledger.

// model
export * from './model/vibe'

// core
export * from './tool/weyl'
export * from './tool/bitset'
export * from './tool/embedding'
export * from './tool/graph'
export * from './tool/poset'
export * from './tool/substrate'
export * from './tool/gauge-field'
export * from './tool/mesh'
export * from './tool/integer'

// algebra/linear
export * from './algebra/linear/complex'
export * from './algebra/linear/complex-vector'
export * from './algebra/linear/dense'
export * from './algebra/linear/sparse'
export * from './algebra/linear/eig-jacobi'
export * from './algebra/linear/eig-lanczos'
export * from './algebra/linear/eig-hermitian'
export * from './algebra/linear/kernel-polynomial'
export * from './algebra/linear/bethe-resolvent'
export * from './measure/regression'
export * from './measure/tone-census'
export * from './measure/connected-correlation'

// tone
export * from './tone/alphabet'
export * from './tone/configuration'

// substrate generators
export * from './substrate/sprinkle-minkowski'
export * from './substrate/sprinkle-curved'
export * from './substrate/lattice'
export * from './substrate/tiling-pq'
export * from './substrate/hyperbolic-graph'
export * from './substrate/grow-csg'
export * from './substrate/triangulated-surface'
export * from './substrate/layered-order'
export * from './substrate/regular-graph'
export * from './substrate/perfect-tensor-tree'
export * from './substrate/modular-group'

// rules
export * from './rule/rule'
export * from './rule/synchronous'
export * from './rule/asynchronous'
export * from './rule/reversible'
export * from './rule/rewrite'
export * from './rule/gauge'

// the directional lattice-gas, the committed v10 rule
export * from './rule/collision'
export * from './rule/lattice-gas'
export * from './tone/will'
export * from './check/invariant'

// operators
export * from './operator/block'
export * from './operator/laplacian'
export * from './operator/dirac'
export * from './operator/evolution'
export * from './operator/gauge-dirac'
export * from './operator/lattice-fermion'
export * from './operator/gauge-index'
export * from './operator/overlap-condensate'
export * from './operator/overlap-su2'
export * from './operator/ca-hamiltonian'
export * from './operator/unitary-evolution'
export * from './operator/block-ca'

// measures
export * from './measure/dimension'
export * from './measure/order-stats'
export * from './measure/distance'
export * from './measure/curvature'
export * from './measure/manifoldlike'
export * from './measure/lorentz'
export * from './measure/navigation'
export * from './measure/bell'
export * from './measure/locality'
export * from './measure/integration'
export * from './measure/wilson-loop'
export * from './measure/aharonov-bohm'
export * from './measure/entanglement'

// dynamics and search
export * from './dynamics/action'
export * from './dynamics/mcmc'
export * from './dynamics/coarsegrain'
export * from './dynamics/wilson'
export * from './dynamics/su2-lattice'
export * from './dynamics/parallel-tempering'
export * from './dynamics/exact-enumeration'
export * from './dynamics/uniform-sampler'

// bare beat, cyclotomic arithmetic, physical constants, and negative-control verification
export * as bareBeat from './rule/bare-beat'
export {
  applyBeat,
  applyBeatInverse,
  applyBeats,
  applyBeatsInverse,
  basisKet,
  countStateDiffs,
  hasExactUnitNorm,
  universeReport,
  verifyD4Isotropy,
  verifyDiscreteSymmetries,
  verifyGlobalWF4PlusCovariance,
  verifyHoneycombShells,
  verifyReversibleTrajectory,
  withFreshMesh,
  type BeatState,
  type Vibe,
  type Z9,
} from './rule/bare-beat'
export * as ninthField from './algebra/ninth-field'
export { ninth, zetaPower, type Ninth } from './algebra/ninth-field'
export * from './data/physical-constants'
export * from './verify/mutant'
export * as hyperbolicQutritCompiler from './hardware/hyperbolic-qutrit-compiler'
export * as hyperbolicRuntime from './compute/hyperbolic-runtime'
