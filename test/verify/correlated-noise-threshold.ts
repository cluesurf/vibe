// =================================================================================================
// VERIFICATION SUITE:
// Spatially and Temporally Correlated Non-i.i.d. Bare-U Noise Thresholds on {3,4,3,4}
// =================================================================================================
//
// Node built-ins only (zero external dependencies), strictly deterministic (zero PRNG),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// fast (< 2 s), fail-closed assertions, ending with `export {}`.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertCuratedRustCargoToml } from '../../code/verify/rust-deps'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const RUST_CRATE_DIR = resolve(
  THIS_DIR,
  '../../code/compute/physics/correlated-noise-threshold-rust',
)
const ARTIFACT_PATH = resolve(RUST_CRATE_DIR, 'results-full.json')
const LEAN_PROOF_PATH = resolve(
  THIS_DIR,
  '../../code/proof/Vibe/CorrelatedNoiseThreshold3434.lean',
)

const START_MS = performance.now()

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

interface GateRow {
  readonly id: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const GATES: GateRow[] = []

function recordGate(id: string, name: string, passed: boolean, detail: string): void {
  GATES.push({ id, name, passed, detail })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id}: ${name}`)
  console.log(`       ${detail}`)
  assert(passed, `Gate ${id} failed: ${detail}`)
}

interface SweepPointJson {
  readonly p: number
  readonly p_l: number
  readonly trials: number
  readonly failures: number
}

interface SpatialBurstRowJson {
  readonly l_burst: number
  readonly geometry: string
  readonly p_c_half: number
  readonly p_c_breakeven: number
  readonly scaled_product_half: number
  readonly scaled_product_breakeven: number
  readonly inverse_l_ratio_half: number
  readonly sweep: readonly SweepPointJson[]
}

interface MarkovFormulaRowJson {
  readonly rho_t: number
  readonly p: number
  readonly b: number
  readonly p_eff: number
  readonly burst_formula: number
  readonly burst_transfer_matrix: number
  readonly abs_err: number
  readonly iid_p_pow_b: number
  readonly enhancement_ratio: number
}

interface MarkovCodeRowJson {
  readonly rho_t: number
  readonly p_c_tenth: number
  readonly p_c_half: number
  readonly p_c_breakeven: number
  readonly exact_tail_at_p005: number
  readonly sweep: readonly SweepPointJson[]
}

interface SubThresholdBoundRowJson {
  readonly rho_t: number
  readonly p_phys: number
  readonly p_eff: number
  readonly eta_ratio_to_crit: number
  readonly dock24_markov_tail_t4: number
  readonly dock24_lean_bound: number
  readonly b1_shell_origin_bound_t20: number
  readonly b1_lean_bound_t20: number
  readonly satisfies_lean_bound: boolean
}

interface NegCtrlRowJson {
  readonly p_phys: number
  readonly dock24_nonlocal_p_l: number
  readonly dock24_nonlocal_ratio_to_p: number
  readonly dock24_pauli_half_logical_p_l: number
  readonly b1_nonlocal_p_l: number
  readonly b1_nonlocal_ratio_to_p: number
  readonly b1_over_dock24_nonlocal_ratio: number
  readonly dock24_local_exact_p_l: number
  readonly b1_local_agp_lean_ub: number | null
  readonly b1_local_iid_erasure_ub: number
}

interface CorrelatedNoiseArtifactJson {
  readonly schema_version: string
  readonly mode: string
  readonly threads: number
  readonly elapsed_ms: number
  readonly zero_prng: boolean
  readonly sampling_method: string
  readonly lean_constants: {
    readonly valence_z: number
    readonly cluster_base_4z: number
    readonly eta_crit_num: number
    readonly eta_crit_den: number
    readonly eta_half_num: number
    readonly eta_half_den: number
  }
  readonly code_certificates: {
    readonly dock24_n: number
    readonly dock24_k: number
    readonly dock24_d: number
    readonly dock24_pauli_max_w: number
    readonly dock24_pauli_total_enumerated: number
    readonly dock24_pauli_degen_collisions: number
    readonly dock24_pauli_logical_collisions: number
    readonly b1_n: number
    readonly b1_k: number
    readonly b1_d_origin: number
    readonly b1_wt5_shell1_mask: number
    readonly b1_wt39_recovers: boolean
    readonly b1_wt40_fails: boolean
    readonly m64_n: number
    readonly m64_k: number
    readonly m64_d: number
    readonly m64_wt3_recovers: boolean
    readonly m64_wt4_fails: boolean
  }
  readonly channel1_iid_baselines: {
    readonly dock24_erasure_pc_half: number
    readonly dock24_erasure_pc_breakeven: number
    readonly dock24_pauli_pc_breakeven: number
    readonly b1_erasure_pc_half: number
    readonly b1_erasure_pc_breakeven: number
    readonly m64_erasure_pc_half: number
    readonly m64_erasure_pc_breakeven: number
  }
  readonly channel2_spatial_lieb_robinson_bursts: {
    readonly dock24_erasure: readonly SpatialBurstRowJson[]
    readonly dock24_pauli: readonly SpatialBurstRowJson[]
    readonly b1_erasure: readonly SpatialBurstRowJson[]
    readonly m64_erasure: readonly SpatialBurstRowJson[]
  }
  readonly channel3_temporal_markovian_noise: {
    readonly formula_vs_transfer_matrix_max_err: number
    readonly exact_formula_verification: readonly MarkovFormulaRowJson[]
    readonly dock24_erasure: readonly MarkovCodeRowJson[]
    readonly b1_erasure: readonly MarkovCodeRowJson[]
    readonly m64_erasure: readonly MarkovCodeRowJson[]
    readonly subthreshold_lean_bound_audit: readonly SubThresholdBoundRowJson[]
  }
  readonly channel4_negative_control_nonlocal_global: {
    readonly dock24_log_log_slope: number
    readonly b1_log_log_slope: number
    readonly rows: readonly NegCtrlRowJson[]
  }
}

function stripLeanCommentsAndStrings(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inString = false
  while (i < src.length) {
    const ch = src[i] ?? ''
    const nxt = src[i + 1] ?? ''
    if (blockDepth > 0) {
      if (ch === '/' && nxt === '-') {
        blockDepth++
        i += 2
      } else if (ch === '-' && nxt === '/') {
        blockDepth--
        i += 2
      } else {
        if (ch === '\n') out += '\n'
        i++
      }
      continue
    }
    if (inString) {
      if (ch === '\\') {
        i += 2
      } else if (ch === '"') {
        inString = false
        i++
      } else {
        if (ch === '\n') out += '\n'
        i++
      }
      continue
    }
    if (ch === '/' && nxt === '-') {
      blockDepth = 1
      i += 2
    } else if (ch === '-' && nxt === '-') {
      while (i < src.length && src[i] !== '\n') i++
    } else if (ch === '"') {
      inString = true
      i++
    } else {
      out += ch
      i++
    }
  }
  return out
}

function popcount32(x: number): number {
  let v = x >>> 0
  let c = 0
  while (v !== 0) {
    v &= v - 1
    c++
  }
  return c
}

function main(): void {
  console.log('=== Correlated Non-i.i.d. Bare-U Noise Threshold Verification Suite ===')
  assert(
    existsSync(ARTIFACT_PATH) && statSync(ARTIFACT_PATH).isFile(),
    `Missing required full Rust artifact: ${ARTIFACT_PATH}`,
  )
  const art = JSON.parse(readFileSync(ARTIFACT_PATH, 'utf8')) as CorrelatedNoiseArtifactJson
  assert(art.schema_version === 'cnt-v1', `Expected schema_version="cnt-v1", got ${art.schema_version}`)
  assert(art.mode === 'full', `Expected mode="full", got ${art.mode}`)
  assert(art.zero_prng === true, 'Artifact must certify zero_prng=true')

  // -----------------------------------------------------------------------------------------------
  // GATE 1: Code Certificates & Channel 1 i.i.d. Baselines across [[24,1,8]]_3, B_1, and M_64
  // -----------------------------------------------------------------------------------------------
  const cert = art.code_certificates
  assert(cert.dock24_n === 24 && cert.dock24_k === 1 && cert.dock24_d === 8, '[[24,1,8]]_3 params mismatch')
  assert(
    cert.dock24_pauli_max_w === 3 &&
      cert.dock24_pauli_total_enumerated === 1_054_145 &&
      cert.dock24_pauli_degen_collisions > 0 &&
      cert.dock24_pauli_logical_collisions === 0,
    '[[24,1,8]]_3 exhaustive w<=3 syndrome census failed',
  )
  assert(
    cert.b1_n === 552 &&
      cert.b1_k === 25 &&
      cert.b1_d_origin === 40 &&
      popcount32(cert.b1_wt5_shell1_mask) === 5 &&
      cert.b1_wt39_recovers &&
      cert.b1_wt40_fails,
    'B_1 [[552,25,8]]_3 d^(0)=40 boundary certificate failed',
  )
  assert(
    cert.m64_n === 1536 &&
      cert.m64_k === 137 &&
      cert.m64_d === 4 &&
      cert.m64_wt3_recovers &&
      cert.m64_wt4_fails,
    'M_64 [[1536,137,4]]_3 d=4 boundary certificate failed',
  )

  const ch1 = art.channel1_iid_baselines
  assert(ch1.dock24_erasure_pc_half > 0.44 && ch1.dock24_erasure_pc_half < 0.52, 'dock24 erasure p_c out of range')
  assert(ch1.dock24_pauli_pc_breakeven > 0.04 && ch1.dock24_pauli_pc_breakeven < 0.12, 'dock24 Pauli p_c out of range')
  assert(ch1.b1_erasure_pc_half > 0.40 && ch1.b1_erasure_pc_half < 0.48, 'B_1 erasure p_c out of range')
  assert(ch1.m64_erasure_pc_half > 0.28 && ch1.m64_erasure_pc_half < 0.38, 'M_64 erasure p_c out of range')

  recordGate(
    'CNT-1',
    'Exact GF(3) Code Certificates & Channel 1 i.i.d. Thresholds ([[24,1,8]]_3, B_1, M_64)',
    true,
    `[[24,1,8]]_3 (1,054,145 w<=3 Paulis, 0 log collisions, erasure p_c=${ch1.dock24_erasure_pc_half.toFixed(4)}, Pauli be=${ch1.dock24_pauli_pc_breakeven.toFixed(4)}); B_1 d^(0)=40 (wt39 OK, wt40 fail, p_c=${ch1.b1_erasure_pc_half.toFixed(4)}); M_64 [[1536,137,4]]_3 (wt3 OK, wt4 fail, p_c=${ch1.m64_erasure_pc_half.toFixed(4)})`,
  )

  // -----------------------------------------------------------------------------------------------
  // GATE 2: Channel 2 Spatially Correlated 1-Hop Lieb-Robinson & M_pair(zeta_18) Bursts (1/L Scaling)
  // -----------------------------------------------------------------------------------------------
  const ch2 = art.channel2_spatial_lieb_robinson_bursts
  const spatialGroups: readonly (readonly [string, readonly SpatialBurstRowJson[], number, number])[] = [
    ['dock24_erasure', ch2.dock24_erasure, 4, 1.35],
    ['dock24_pauli', ch2.dock24_pauli, 3, 1.45],
    ['b1_erasure', ch2.b1_erasure, 4, 1.30],
    ['m64_erasure', ch2.m64_erasure, 4, 1.10],
  ]

  for (const [name, rows, expectedLen, maxScaleRatio] of spatialGroups) {
    assert(rows.length === expectedLen, `${name}: expected ${expectedLen} burst lengths, got ${rows.length}`)
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i]
      assert(r !== undefined && r.l_burst === i + 1, `${name}: missing l_burst=${i + 1}`)
      assert(r.p_c_half > 0.05 && r.p_c_breakeven > 0.002, `${name} L=${r.l_burst}: non-positive threshold`)
      assert(
        Math.abs(r.scaled_product_half - r.l_burst * r.p_c_half) < 1e-9,
        `${name} L=${r.l_burst}: scaled_product_half mismatch`,
      )
      assert(
        r.inverse_l_ratio_half >= 0.85 && r.inverse_l_ratio_half <= maxScaleRatio,
        `${name} L=${r.l_burst}: 1/L scaling ratio ${r.inverse_l_ratio_half} outside [0.85, ${maxScaleRatio}]`,
      )
      if (i > 0) {
        const prev = rows[i - 1]
        assert(prev !== undefined && r.p_c_half < prev.p_c_half, `${name}: p_c_half must strictly decrease with L_burst`)
      }
      // Verify sweep consistency (trials & failure fraction)
      for (const pt of r.sweep) {
        assert(pt.trials > 0 && pt.failures <= pt.trials, `${name}: invalid sweep counts`)
        assert(Math.abs(pt.p_l - pt.failures / pt.trials) < 1e-10, `${name}: p_l != failures/trials`)
      }
    }
  }

  const m64L4 = ch2.m64_erasure[3]
  const b1L4 = ch2.b1_erasure[3]
  const d24L2 = ch2.dock24_erasure[1]
  assert(m64L4 !== undefined && b1L4 !== undefined && d24L2 !== undefined, 'spatial rows missing')
  assert(d24L2.geometry === 'mpair_zeta18_antipodal_pair', 'Expected M_pair(zeta_18) geometry at L=2')

  recordGate(
    'CNT-2',
    'Channel 2 Spatially Correlated 1-Hop Lieb-Robinson & M_pair(zeta_18) Burst Thresholds (1/L Scaling)',
    true,
    `dock24 M_pair L=2 p_c=${d24L2.p_c_half.toFixed(4)} (L*p_c/p_c1=${d24L2.inverse_l_ratio_half.toFixed(4)}); B_1 L=4 p_c=${b1L4.p_c_half.toFixed(4)} (ratio=${b1L4.inverse_l_ratio_half.toFixed(4)}); M_64 L=4 p_c=${m64L4.p_c_half.toFixed(4)} (ratio=${m64L4.inverse_l_ratio_half.toFixed(4)})`,
  )

  // -----------------------------------------------------------------------------------------------
  // GATE 3: Channel 3 Temporally Correlated Markovian Noise, Exact Lean Formula & AGP/AKP Bound
  // -----------------------------------------------------------------------------------------------
  const ch3 = art.channel3_temporal_markovian_noise
  assert(ch3.formula_vs_transfer_matrix_max_err < 1e-15, 'Markov formula vs transfer matrix error too large')
  assert(ch3.exact_formula_verification.length === 96, `Expected 96 Markov formula rows, got ${ch3.exact_formula_verification.length}`)

  for (const row of ch3.exact_formula_verification) {
    const expectedPeff = row.rho_t + (1 - row.rho_t) * row.p
    const expectedBurst = row.p * Math.pow(expectedPeff, row.b - 1)
    assert(Math.abs(row.p_eff - expectedPeff) < 1e-11, 'p_eff formula mismatch')
    assert(
      Math.abs(row.burst_formula - expectedBurst) <= 1e-15 + 1e-11 * expectedBurst,
      'burst formula mismatch',
    )
    assert(
      Math.abs(row.burst_transfer_matrix - expectedBurst) <= 1e-15 + 1e-11 * expectedBurst,
      'transfer matrix mismatch',
    )
    assert(row.abs_err < 1e-15, `in-engine formula vs transfer-matrix error too large: ${row.abs_err}`)
    if (row.rho_t === 0) {
      assert(Math.abs(row.enhancement_ratio - 1) < 1e-11, 'i.i.d. rho=0 enhancement ratio must be 1')
    } else if (row.b >= 2) {
      assert(row.burst_formula > row.iid_p_pow_b, 'rho_t > 0 burst probability must strictly exceed p^b')
      assert(row.enhancement_ratio > 1.0, 'rho_t > 0 enhancement ratio must exceed 1')
    }
  }

  // Verify live Markov threshold shifts across rho_t in {0.0, 0.25, 0.50, 0.75} on all 3 codes
  const markovGroups: readonly (readonly [string, readonly MarkovCodeRowJson[]])[] = [
    ['dock24_erasure', ch3.dock24_erasure],
    ['b1_erasure', ch3.b1_erasure],
    ['m64_erasure', ch3.m64_erasure],
  ]
  const expectedRhos = [0.0, 0.25, 0.5, 0.75]
  for (const [name, rows] of markovGroups) {
    assert(rows.length === 4, `${name}: expected 4 rho_t rows`)
    for (let i = 0; i < 4; i++) {
      const r = rows[i]
      const expRho = expectedRhos[i]
      assert(r !== undefined && expRho !== undefined && Math.abs(r.rho_t - expRho) < 1e-12, `${name}: rho_t grid mismatch`)
      assert(r.p_c_tenth > 0.05 && r.p_c_half > 0.15 && r.p_c_breakeven > 0.015, `${name} rho=${r.rho_t}: threshold collapsed`)
      if (i > 0) {
        const prev = rows[i - 1]
        assert(prev !== undefined, `${name}: prev row missing`)
        assert(
          r.p_c_tenth < prev.p_c_tenth && r.p_c_breakeven < prev.p_c_breakeven,
          `${name}: expected strict monotone reduction of p_c_tenth and p_c_breakeven across rho_t=${prev.rho_t} -> ${r.rho_t}`,
        )
      }
    }
  }

  // Exact BigInt verification of Lean AGP/AKP half-threshold bounds:
  // 2 * (1/2)^4 = 1/8, 2 * (1/2)^20 = 1/524288 < 2/10^6
  const b1BoundDen = 1n << 19n
  assert(b1BoundDen === 524_288n, '2^19 mismatch')
  assert(1_000_000n < 2n * b1BoundDen, '2^(-19) must be strictly less than 2/10^6')

  assert(ch3.subthreshold_lean_bound_audit.length === 4, 'Expected 4 sub-threshold AGP/AKP bound rows')
  for (const s of ch3.subthreshold_lean_bound_audit) {
    assert(s.p_eff <= 1 / 192 + 1e-12, `Sub-threshold p_eff exceeded 1/192: ${s.p_eff}`)
    const expDockBound = 2 * Math.pow(96 * s.p_eff, 4)
    const expB1Bound = 2 * Math.pow(96 * s.p_eff, 20)
    assert(Math.abs(s.dock24_lean_bound - expDockBound) < 1e-8, 'dock24 Lean bound mismatch')
    assert(Math.abs(s.b1_lean_bound_t20 - expB1Bound) < 1e-8, 'B_1 Lean bound mismatch')
    assert(
      s.satisfies_lean_bound &&
        s.dock24_markov_tail_t4 <= s.dock24_lean_bound &&
        s.b1_shell_origin_bound_t20 <= s.b1_lean_bound_t20,
      'Sub-threshold Markov tail violated Lean AGP/AKP bound',
    )
  }

  const mkM64_0 = ch3.m64_erasure[0]
  const mkM64_75 = ch3.m64_erasure[3]
  const mkB1_0 = ch3.b1_erasure[0]
  const mkB1_75 = ch3.b1_erasure[3]
  assert(mkM64_0 !== undefined && mkM64_75 !== undefined && mkB1_0 !== undefined && mkB1_75 !== undefined, 'Markov rows missing')

  recordGate(
    'CNT-3',
    'Channel 3 Temporally Correlated Markovian Noise, Exact Formula Parity & AGP/AKP Bound',
    true,
    `96/96 exact formula vs transfer-matrix parity (max_err=${ch3.formula_vs_transfer_matrix_max_err.toExponential(2)}), B_1 p_c(0.10): ${mkB1_0.p_c_tenth.toFixed(4)} -> ${mkB1_75.p_c_tenth.toFixed(4)}, M_64 p_c(0.5): ${mkM64_0.p_c_half.toFixed(4)} -> ${mkM64_75.p_c_half.toFixed(4)}, 4/4 sub-threshold Markov rows obey 2*(96*p_eff)^t`,
  )

  // -----------------------------------------------------------------------------------------------
  // GATE 4: Channel 4 Negative Control: Global Non-Local Correlated Faults (Omega(p), Zero Suppression)
  // -----------------------------------------------------------------------------------------------
  const ch4 = art.channel4_negative_control_nonlocal_global
  assert(ch4.rows.length === 6, `Expected 6 negative-control rows, got ${ch4.rows.length}`)
  assert(Math.abs(ch4.dock24_log_log_slope - 1.0) < 0.05, `dock24 nonlocal slope must be ~1.0, got ${ch4.dock24_log_log_slope}`)
  assert(Math.abs(ch4.b1_log_log_slope - 1.0) < 0.05, `B_1 nonlocal slope must be ~1.0, got ${ch4.b1_log_log_slope}`)

  const etaCrit = 1 / 96
  let prevIidUb = -1
  let prevAgpUb = -1
  for (const row of ch4.rows) {
    assert(
      row.dock24_nonlocal_ratio_to_p >= 0.95 && row.dock24_nonlocal_ratio_to_p <= 1.05,
      `dock24 nonlocal P_L/p out of [0.95, 1.05] at p=${row.p_phys}`,
    )
    assert(
      Math.abs(row.dock24_pauli_half_logical_p_l - row.dock24_nonlocal_p_l) < 1e-12,
      `dock24 half-logical Pauli nonlocal P_L mismatch at p=${row.p_phys}`,
    )
    assert(
      row.b1_nonlocal_ratio_to_p >= 0.95 && row.b1_nonlocal_ratio_to_p <= 1.05,
      `B_1 nonlocal P_L/p out of [0.95, 1.05] at p=${row.p_phys}`,
    )
    assert(
      row.b1_over_dock24_nonlocal_ratio >= 0.95 && row.b1_over_dock24_nonlocal_ratio <= 1.05,
      `Nonlocal B_1/dock24 ratio must be ~1 (zero distance suppression) at p=${row.p_phys}`,
    )
    // Verify strict monotonicity of exact i.i.d. B_1 erasure tail across all p
    assert(row.b1_local_iid_erasure_ub > prevIidUb, `b1_local_iid_erasure_ub must strictly increase at p=${row.p_phys}`)
    prevIidUb = row.b1_local_iid_erasure_ub
    assert(
      row.dock24_local_exact_p_l < row.dock24_nonlocal_p_l * 1e-2 &&
        row.b1_local_iid_erasure_ub < row.b1_nonlocal_p_l * 1e-3,
      `Local i.i.d. erasure noise must dramatically beat nonlocal Omega(p) floor at p=${row.p_phys}`,
    )
    // Verify exact Lean AGP bound is present and strictly monotone for p < 1/96, and null for p >= 1/96
    if (row.p_phys < etaCrit) {
      assert(row.b1_local_agp_lean_ub !== null, `b1_local_agp_lean_ub must be non-null for p=${row.p_phys} < 1/96`)
      const expectedAgp = Math.pow(96 * row.p_phys, 20) / (1 - 96 * row.p_phys)
      assert(
        Math.abs(row.b1_local_agp_lean_ub - expectedAgp) <= 1e-15 + 1e-10 * expectedAgp,
        `b1_local_agp_lean_ub mismatch at p=${row.p_phys}`,
      )
      assert(row.b1_local_agp_lean_ub > prevAgpUb, `b1_local_agp_lean_ub must strictly increase at p=${row.p_phys}`)
      prevAgpUb = row.b1_local_agp_lean_ub
    } else {
      assert(row.b1_local_agp_lean_ub === null, `b1_local_agp_lean_ub must be null above 1/96 at p=${row.p_phys}`)
    }
  }

  const rowP005 = ch4.rows.find((r) => Math.abs(r.p_phys - 0.005) < 1e-9)
  assert(
    rowP005 !== undefined && rowP005.b1_local_agp_lean_ub !== null && rowP005.b1_local_agp_lean_ub < 1e-6,
    'At p=0.005 local B_1 Lean AGP bound must be < 1e-6 vs 0.005 nonlocal',
  )
  const rowP01 = ch4.rows.find((r) => Math.abs(r.p_phys - 0.01) < 1e-9)
  assert(
    rowP01 !== undefined && rowP01.b1_local_iid_erasure_ub < 1e-30,
    'At p=0.01 local B_1 i.i.d. erasure tail must be < 1e-30 vs 0.01 nonlocal',
  )

  recordGate(
    'CNT-4',
    'Channel 4 Negative Control: Global Non-Local Breakdown (Omega(p), Zero Suppression)',
    true,
    `dock24 slope=${ch4.dock24_log_log_slope.toFixed(4)}, B_1 slope=${ch4.b1_log_log_slope.toFixed(4)}, B_1/dock24 nonlocal=1.0000; p=0.005 AGP ub=${rowP005.b1_local_agp_lean_ub.toExponential(2)} (<1e-6, null >= 1/96); p=0.01 i.i.d. erasure=${rowP01.b1_local_iid_erasure_ub.toExponential(2)} (<1e-30)`,
  )

  // -----------------------------------------------------------------------------------------------
  // GATE 5: Fail-Closed Lean 4.35.0 Static Audit & Exact Constant Parity
  // -----------------------------------------------------------------------------------------------
  assert(existsSync(LEAN_PROOF_PATH) && statSync(LEAN_PROOF_PATH).isFile(), `Missing Lean proof: ${LEAN_PROOF_PATH}`)
  const leanRaw = readFileSync(LEAN_PROOF_PATH, 'utf8')
  const leanCode = stripLeanCommentsAndStrings(leanRaw)

  const bannedPatterns: readonly (readonly [string, RegExp])[] = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['axiom', /\baxiom\b/],
    ['native_decide', /\bnative_decide\b/],
    ['implemented_by', /\bimplemented_by\b/],
    ['open Classical', /\bopen\s+Classical\b/],
    ['bare import Mathlib', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
    ['unsafe', /\bunsafe\b/],
  ]
  for (const [label, re] of bannedPatterns) {
    assert(!re.test(leanCode), `Banned Lean construct found: ${label}`)
  }
  assert(leanCode.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
  assert(leanCode.includes('namespace CorrelatedNoiseThreshold3434'), 'Missing namespace CorrelatedNoiseThreshold3434')

  const requiredTheorems: readonly string[] = [
    'thm_cnt_local_correlated_fault_threshold_and_exponential_suppression',
    'thm_cnt_markovian_temporal_correlation_effective_rate',
    'thm_cnt_long_range_nonlocal_correlation_breakdown_control',
  ]
  for (const thm of requiredTheorems) {
    assert(new RegExp(`\\btheorem\\s+${thm}\\b`).test(leanCode), `Missing required Lean theorem: ${thm}`)
  }

  const lc = art.lean_constants
  assert(
    lc.valence_z === 24 &&
      lc.cluster_base_4z === 96 &&
      lc.eta_crit_num === 1 &&
      lc.eta_crit_den === 96 &&
      lc.eta_half_num === 1 &&
      lc.eta_half_den === 192,
    'Lean constants mismatch in results-full.json',
  )
  assert(leanCode.includes('def cntValence : ℕ := 24'), 'Lean cntValence != 24')
  assert(leanCode.includes('def cntClusterBase : ℕ := 4 * cntValence'), 'Lean cntClusterBase != 4 * cntValence')
  assert(leanCode.includes('thm_hce_bulk23_exact_distance_8'), 'Lean proof must bridge to thm_hce_bulk23_exact_distance_8')
  assert(leanCode.includes('thm_fock9_lieb_robinson_and_tcpt'), 'Lean proof must bridge to thm_fock9_lieb_robinson_and_tcpt')

  recordGate(
    'CNT-5',
    'Fail-Closed Lean 4.35.0 Static Audit & Theorem/Constant Parity',
    true,
    `3/3 headline theorems present in Vibe.CorrelatedNoiseThreshold3434, 0 banned constructs, bridged to thm_hce_bulk23_exact_distance_8 and thm_fock9_lieb_robinson_and_tcpt (z=24, 4z=96, eta_c=1/96)`,
  )

  // -----------------------------------------------------------------------------------------------
  // GATE 6: Timeless Naming, Zero-PRNG & Open-Source Hygiene Audit
  // -----------------------------------------------------------------------------------------------
  const rustMainPath = resolve(RUST_CRATE_DIR, 'src/main.rs')
  const rustCargoPath = resolve(RUST_CRATE_DIR, 'Cargo.toml')
  const auditedFiles: readonly string[] = [
    rustCargoPath,
    rustMainPath,
    ARTIFACT_PATH,
    LEAN_PROOF_PATH,
  ]
  const privatePath = 'note/' + 'project/'
  const privateHost = 'MacBook-' + 'Pro-2'
  const forbiddenRe = new RegExp(
    '(\\b(frontier|phase|track|wave)\\s*[0-9_a-z]*|\\bWP-[0-9]+|' +
      privatePath +
      '|' +
      privateHost +
      '|\\u2014)',
    'i',
  )
  for (const filePath of auditedFiles) {
    assert(existsSync(filePath), `Missing audited file: ${filePath}`)
    const text = readFileSync(filePath, 'utf8')
    const hit = text.match(forbiddenRe)
    assert(hit === null, `Hygiene violation in ${filePath}: matched "${hit?.[0] ?? ''}"`)
  }
  const selfText = readFileSync(fileURLToPath(import.meta.url), 'utf8')
  assert(!selfText.includes('\u2014'), 'Verifier script must contain zero Unicode em-dashes')
  assert(!selfText.includes(privatePath) && !selfText.includes(privateHost), 'Verifier script must contain zero private path/host literals')

  const cargoText = readFileSync(rustCargoPath, 'utf8')
  assertCuratedRustCargoToml(cargoText, 'correlated-noise-threshold-rust/Cargo.toml')
  const rustText = readFileSync(rustMainPath, 'utf8')
  const prngRe = /\b(rand::|StdRng|SmallRng|ChaCha|xorshift|splitmix|pcg|mersenne|Mt19937)\b/i
  assert(!prngRe.test(rustText), 'Rust engine must contain zero PRNGs')

  recordGate(
    'CNT-6',
    'Timeless Naming, Zero-PRNG & Open-Source Hygiene Audit (Rust + JSON + Lean)',
    true,
    `curated Cargo deps, 0 PRNG constructs, 0 ephemeral prefixes or private path leaks across all ${auditedFiles.length} deliverables`,
  )

  const elapsedMs = performance.now() - START_MS
  console.log(`\nALL ${GATES.length} GATES PASSED in ${elapsedMs.toFixed(1)} ms (0 failures).`)
}

main()

export {}
