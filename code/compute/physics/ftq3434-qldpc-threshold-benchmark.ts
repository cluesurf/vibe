// Independent TypeScript reference evaluator and parity helper for
// ftq3434-qldpc-threshold-benchmark (Compact 4D Hyperbolic Qutrit qLDPC vs 2D Rotated Surface).

export interface CrossingEstimate {
  bracket: [number, number]
  linear_estimate: number
}

export interface DepolarizingChannelAudit {
  gf3_1qutrit_non_id_count: number
  gf3_2qutrit_non_id_count: number
  gf2_2qubit_non_id_count: number
  gf3_2qutrit_marginal_factor: number
  gf2_2qubit_marginal_factor: number
  qutrit_vs_qubit_marginal_penalty_ratio: number
  sum3_order: number
  sum3_symplectic_verified: boolean
}

export interface Code4DSweepRow {
  p: number
  rounds: number
  trials: number
  repair_enabled: boolean
  fail_x: number
  fail_z: number
  fail_any: number
  rate_x: number
  rate_z: number
  rate_block: number
  ci_block: [number, number]
  rate_per_logical: number
  violated_mx_after_repair: number
  violated_mz_after_repair: number
  hook_events_total: number
  final_bp_conv_pct: number
}

export interface Code4DReport {
  id: string
  name: string
  family: string
  n: number
  k: number
  distance_known: number
  rate: number
  hx_checks: number
  hz_checks: number
  hx_max_wt: number
  hz_max_wt: number
  mx_max_deg: number
  mz_max_deg: number
  sched_x_layers: number
  sched_z_layers: number
  sched_collisions: number
  css_defects: number
  mx_defects: number
  mz_defects: number
  sweep: Code4DSweepRow[]
}

export interface Surface2DSweepRow {
  d: number
  n_phys: number
  rounds: number
  p: number
  trials: number
  fail_z_mem: number
  rate_logical: number
  ci_logical: [number, number]
  mean_detectors: number
  mwpm_exact_pct: number
}

export interface NegativeControlRow {
  code_id: string
  p: number
  p_meas_extra: number
  rounds: number
  trials: number
  rate_block_repaired: number
  rate_block_disabled: number
  degradation_delta: number
  violated_meta_repaired: number
  violated_meta_disabled: number
  confirmed_degradation: boolean
}

export interface OverheadComparisonRow {
  code_name: string
  n_4d: number
  k_4d: number
  d_4d: number
  surface_d: number
  surface_qubits_per_patch: number
  surface_total_qubits_for_k: number
  surface_spacetime_vol_for_k: number
  spatial_ratio_native_qutrits: number
  spacetime_ratio_native_qutrits: number
  spatial_ratio_2qubit_encoding: number
  spacetime_ratio_2qubit_encoding: number
}

export interface StimCircuitRecord {
  d: number
  rounds: number
  p_reference: number
  n_qubits: number
  n_detectors: number
  n_observables: number
  cnot_layers_per_round: number
  noiseless_detector_triggers: number
  noiseless_observable_flips: number
  stim_text: string
}

export interface TierCHonesty {
  finite_size_monte_carlo_verified: boolean
  metacheck_single_shot_repair_verified: boolean
  negative_control_degradation_confirmed: boolean
  stim_circuits_noiseless_verified: boolean
  analytic_infinite_volume_threshold_proved: boolean
  hardware_native_qutrit_vs_qubit_fidelity_equal_assumed: boolean
}

export interface Ftq3434QldpcThresholdPayload {
  module: string
  mode: string
  wall_ms: number
  p_grid: number[]
  depolarizing_channel_audit: DepolarizingChannelAudit
  codes_4d_single_shot: Code4DReport[]
  toric_4d_crossing_l2_vs_l3: CrossingEstimate | null
  surface_2d_rotated_d3: Surface2DSweepRow[]
  surface_2d_rotated_d5: Surface2DSweepRow[]
  surface_2d_rotated_d7: Surface2DSweepRow[]
  surface_2d_crossing_d3_vs_d5: CrossingEstimate | null
  surface_2d_crossing_d5_vs_d7: CrossingEstimate | null
  metacheck_disabled_negative_control: NegativeControlRow[]
  overhead_comparison: OverheadComparisonRow[]
  stim_circuits: StimCircuitRecord[]
  tier_c_honesty: TierCHonesty
}

export interface DepolarizingEvalOptions {
  wrongGf3TwoBodyDenom?: number
  wrongSum3ZCoeff?: number
}

export function evaluateDepolarizingChannelTs(
  p: number,
  opts: DepolarizingEvalOptions = {},
): {
  sum1Qutrit: number
  sum2Qutrit: number
  sum2Qubit: number
  gf3MarginalFactor: number
  gf2MarginalFactor: number
  penaltyRatio: number
  sum3SymplecticOk: boolean
  sum3Order3Ok: boolean
} {
  const d2 = opts.wrongGf3TwoBodyDenom ?? 80
  let sum1Qutrit = 0
  for (let i = 0; i < 9; i += 1) {
    sum1Qutrit += i === 0 ? 1 - p : p / 8
  }
  let sum2Qutrit = 0
  let margGf3 = 0
  for (let i = 0; i < 81; i += 1) {
    const prob = i === 0 ? 1 - p : p / d2
    sum2Qutrit += prob
    if (i % 9 !== 0) {
      margGf3 += prob
    }
  }
  let sum2Qubit = 0
  let margGf2 = 0
  for (let i = 0; i < 16; i += 1) {
    const prob = i === 0 ? 1 - p : p / 15
    sum2Qubit += prob
    if (i % 4 !== 0) {
      margGf2 += prob
    }
  }

  const zCoeff = opts.wrongSum3ZCoeff ?? 2
  const sum3 = (u: readonly [number, number, number, number]): [number, number, number, number] => [
    u[0],
    (u[1] + zCoeff * u[3]) % 3,
    (u[2] + u[0]) % 3,
    u[3],
  ]
  const symp = (
    u: readonly [number, number, number, number],
    v: readonly [number, number, number, number],
  ): number => (u[0] * v[1] + 2 * u[1] * v[0] + u[2] * v[3] + 2 * u[3] * v[2]) % 3

  let sum3SymplecticOk = true
  let sum3Order3Ok = true
  for (let a = 0; a < 81; a += 1) {
    const u: [number, number, number, number] = [
      a % 3,
      Math.floor(a / 3) % 3,
      Math.floor(a / 9) % 3,
      Math.floor(a / 27) % 3,
    ]
    const u3 = sum3(sum3(sum3(u)))
    if (u3[0] !== u[0] || u3[1] !== u[1] || u3[2] !== u[2] || u3[3] !== u[3]) {
      sum3Order3Ok = false
    }
    const su = sum3(u)
    for (let b = 0; b < 81; b += 1) {
      const v: [number, number, number, number] = [
        b % 3,
        Math.floor(b / 3) % 3,
        Math.floor(b / 9) % 3,
        Math.floor(b / 27) % 3,
      ]
      if (symp(su, sum3(v)) !== symp(u, v)) {
        sum3SymplecticOk = false
      }
    }
  }

  const gf3MarginalFactor = margGf3 / p
  const gf2MarginalFactor = margGf2 / p
  return {
    sum1Qutrit,
    sum2Qutrit,
    sum2Qubit,
    gf3MarginalFactor,
    gf2MarginalFactor,
    penaltyRatio: gf3MarginalFactor / gf2MarginalFactor,
    sum3SymplecticOk,
    sum3Order3Ok,
  }
}

export interface MetacheckDecouplingOptions {
  corruptMzSign?: boolean
  zeroMetacheck2D?: boolean
}

export function verifyToric4DMetacheckDecouplingTs(
  opts: MetacheckDecouplingOptions = {},
): {
  nFaces: number
  nCubes3: number
  nCubes4: number
  mzHzDefects: number
  decouplingExact: boolean
  detectedMeasSyndromeWeight: number
} {
  // Exact 4D Toric T^4 (L = 2) C_4 -> C_3 -> C_2 complex over GF(3)
  const L = 2
  const nV = 16
  const pairs: readonly [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  const vid = (c: readonly [number, number, number, number]): number =>
    (c[0] % L) + 2 * (c[1] % L) + 4 * (c[2] % L) + 8 * (c[3] % L)
  const coords = (v: number): [number, number, number, number] => [
    v & 1,
    (v >> 1) & 1,
    (v >> 2) & 1,
    (v >> 3) & 1,
  ]
  const step = (c: readonly [number, number, number, number], d: number): [number, number, number, number] => {
    const out: [number, number, number, number] = [c[0], c[1], c[2], c[3]]
    out[d] = (out[d]! + 1) % L
    return out
  }
  const pairIdx = (a: number, b: number): number =>
    pairs.findIndex(([p, q]) => p === a && q === b)

  const nFaces = 6 * nV
  const nCubes3 = 4 * nV
  const nCubes4 = nV

  const hzRows: Map<number, number>[] = Array.from({ length: nCubes3 }, () => new Map())
  for (let v = 0; v < nV; v += 1) {
    const c = coords(v)
    for (let omit = 0; omit < 4; omit += 1) {
      const cid = 4 * v + omit
      const dirs = [0, 1, 2, 3].filter((d) => d !== omit)
      for (let k = 0; k < 3; k += 1) {
        const dk = dirs[k]!
        const o0 = dirs[k === 0 ? 1 : 0]!
        const o1 = dirs[k === 2 ? 1 : 2]!
        const pi = pairIdx(o0, o1)
        const vk = vid(step(c, dk))
        const sPos = k % 2 === 0 ? 1 : 2
        const sNeg = (3 - sPos) % 3
        const f1 = 6 * vk + pi
        const f0 = 6 * v + pi
        hzRows[cid]!.set(f1, ((hzRows[cid]!.get(f1) ?? 0) + sPos) % 3)
        hzRows[cid]!.set(f0, ((hzRows[cid]!.get(f0) ?? 0) + sNeg) % 3)
      }
    }
  }

  const mzRows: Map<number, number>[] = Array.from({ length: nCubes4 }, () => new Map())
  if (!opts.zeroMetacheck2D) {
    for (let v = 0; v < nV; v += 1) {
      const c = coords(v)
      for (let k = 0; k < 4; k += 1) {
        const vk = vid(step(c, k))
        let sPos = k % 2 === 0 ? 1 : 2
        if (opts.corruptMzSign && v === 0 && k === 0) {
          sPos = (3 - sPos) % 3
        }
        const sNeg = (3 - sPos) % 3
        const c1 = 4 * vk + k
        const c0 = 4 * v + k
        mzRows[v]!.set(c1, ((mzRows[v]!.get(c1) ?? 0) + sPos) % 3)
        mzRows[v]!.set(c0, ((mzRows[v]!.get(c0) ?? 0) + sNeg) % 3)
      }
    }
  }

  // Verify M_Z * H_Z == 0 (mod 3)
  let mzHzDefects = 0
  for (let v = 0; v < nCubes4; v += 1) {
    const acc = new Map<number, number>()
    for (const [c3, mv] of mzRows[v]!.entries()) {
      if (mv === 0) continue
      for (const [f, hv] of hzRows[c3]!.entries()) {
        if (hv === 0) continue
        acc.set(f, ((acc.get(f) ?? 0) + mv * hv) % 3)
      }
    }
    for (const val of acc.values()) {
      if (val !== 0) mzHzDefects += 1
    }
  }

  // Deterministic nonzero data error `e` and measurement error `m`
  const e = new Uint8Array(nFaces)
  for (let i = 0; i < nFaces; i += 7) e[i] = ((i % 2) + 1) as 1 | 2
  const m = new Uint8Array(nCubes3)
  m[0] = 1
  m[9] = 2
  m[27] = 1

  const sObs = new Uint8Array(nCubes3)
  for (let c3 = 0; c3 < nCubes3; c3 += 1) {
    let sum = m[c3]!
    for (const [f, hv] of hzRows[c3]!.entries()) {
      sum = (sum + hv * e[f]!) % 3
    }
    sObs[c3] = sum
  }

  let decouplingExact = true
  let detectedMeasSyndromeWeight = 0
  for (let v = 0; v < nCubes4; v += 1) {
    let lhs = 0
    let rhs = 0
    for (const [c3, mv] of mzRows[v]!.entries()) {
      lhs = (lhs + mv * sObs[c3]!) % 3
      rhs = (rhs + mv * m[c3]!) % 3
    }
    if (lhs !== rhs) decouplingExact = false
    if (rhs !== 0) detectedMeasSyndromeWeight += 1
  }

  return {
    nFaces,
    nCubes3,
    nCubes4,
    mzHzDefects,
    decouplingExact,
    detectedMeasSyndromeWeight,
  }
}

export interface OverheadEvalOptions {
  wrongSurfacePatchFormula?: boolean
  wrongSingleShotRounds?: number
}

export function evaluateOverheadComparisonTs(
  n4d: number,
  k4d: number,
  dSurf: number,
  opts: OverheadEvalOptions = {},
): {
  surfaceQubitsPerPatch: number
  surfaceTotalQubitsForK: number
  surfaceSpacetimeVolForK: number
  spatialRatioNative: number
  spacetimeRatioNative: number
  spatialRatio2Qubit: number
  spacetimeRatio2Qubit: number
} {
  const surfaceQubitsPerPatch = opts.wrongSurfacePatchFormula
    ? dSurf * dSurf
    : 2 * dSurf * dSurf - 1
  const rounds4d = opts.wrongSingleShotRounds ?? 1
  const surfaceTotalQubitsForK = k4d * surfaceQubitsPerPatch
  const surfaceSpacetimeVolForK = surfaceTotalQubitsForK * dSurf
  const vol4dNative = n4d * rounds4d
  const vol4d2Qubit = 2 * n4d * rounds4d
  return {
    surfaceQubitsPerPatch,
    surfaceTotalQubitsForK,
    surfaceSpacetimeVolForK,
    spatialRatioNative: surfaceTotalQubitsForK / n4d,
    spacetimeRatioNative: surfaceSpacetimeVolForK / vol4dNative,
    spatialRatio2Qubit: surfaceTotalQubitsForK / (2 * n4d),
    spacetimeRatio2Qubit: surfaceSpacetimeVolForK / vol4d2Qubit,
  }
}

export function wilsonCi95Ts(k: number, n: number, z = 1.959963984540054): [number, number] {
  if (n <= 0) return [0, 1]
  const z2 = z * z
  const phat = k / n
  const denom = 1 + z2 / n
  const center = (phat + z2 / (2 * n)) / denom
  const half = (z * Math.sqrt((phat * (1 - phat) + z2 / (4 * n)) / n)) / denom
  return [Math.max(0, center - half), Math.min(1, center + half)]
}

export function linearCrossingTs(
  pGrid: readonly number[],
  lowRates: readonly number[],
  highRates: readonly number[],
): CrossingEstimate | null {
  const n = pGrid.length
  if (n < 2) return null
  let top = n
  while (top > 0 && highRates[top - 1]! <= lowRates[top - 1]!) {
    top -= 1
  }
  if (top === 0) return null
  let hiIdx = top - 1
  while (hiIdx > 0 && highRates[hiIdx - 1]! > lowRates[hiIdx - 1]!) {
    hiIdx -= 1
  }
  if (hiIdx === 0) return null
  const loIdx = hiIdx - 1
  const d0 = highRates[loIdx]! - lowRates[loIdx]!
  const d1 = highRates[hiIdx]! - lowRates[hiIdx]!
  if (!(d0 < 0 && d1 > 0)) return null
  const t = -d0 / (d1 - d0)
  return {
    bracket: [pGrid[loIdx]!, pGrid[hiIdx]!],
    linear_estimate: pGrid[loIdx]! + t * (pGrid[hiIdx]! - pGrid[loIdx]!),
  }
}

export interface StimValidationResult {
  valid: boolean
  nDetectors: number
  nObservables: number
  nMeasurements: number
  cnotCollisions: number
  noiselessDetectorTriggers: number
  noiselessObservableFlips: number
  error?: string
}

export function validateStimTextTs(
  stimText: string,
  nQubits: number,
  expectedDetectors: number,
  opts: { injectNoiselessXFlipQubit?: number } = {},
): StimValidationResult {
  const opRe = /^([A-Z0-9_]+)(?:\(([^)]*)\))?(?:\s+(.*))?$/
  const recRe = /^rec\[(-\d+)\]$/
  const validOps = new Set([
    'QUBIT_COORDS',
    'R',
    'TICK',
    'H',
    'CX',
    'DEPOLARIZE1',
    'DEPOLARIZE2',
    'X_ERROR',
    'Z_ERROR',
    'MR',
    'M',
    'DETECTOR',
    'OBSERVABLE_INCLUDE',
  ])

  const ex = new Uint8Array(nQubits)
  const ez = new Uint8Array(nQubits)
  const measHistory: number[] = []
  let nDetectors = 0
  let cnotCollisions = 0
  let noiselessDetectorTriggers = 0
  let injected = false
  const obsSet = new Set<number>()
  const obsParity = new Map<number, number>()

  for (const rawLine of stimText.split('\n')) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const m = opRe.exec(line)
    if (!m) {
      return {
        valid: false,
        nDetectors,
        nObservables: obsSet.size,
        nMeasurements: measHistory.length,
        cnotCollisions,
        noiselessDetectorTriggers,
        noiselessObservableFlips: 0,
        error: `Unparseable line: ${line}`,
      }
    }
    const op = m[1]!
    const argStr = m[2]
    const targets = m[3] ? m[3].trim().split(/\s+/) : []
    if (!validOps.has(op)) {
      return {
        valid: false,
        nDetectors,
        nObservables: obsSet.size,
        nMeasurements: measHistory.length,
        cnotCollisions,
        noiselessDetectorTriggers,
        noiselessObservableFlips: 0,
        error: `Invalid opcode: ${op}`,
      }
    }
    if (op === 'R') {
      for (const tok of targets) {
        const q = Number(tok)
        ex[q] = 0
        ez[q] = 0
      }
      if (!injected && opts.injectNoiselessXFlipQubit !== undefined) {
        const qFlip = opts.injectNoiselessXFlipQubit
        ex[qFlip] = (ex[qFlip] ?? 0) ^ 1
        injected = true
      }
    } else if (op === 'H') {
      for (const tok of targets) {
        const q = Number(tok)
        const tmp = ex[q]!
        ex[q] = ez[q]!
        ez[q] = tmp
      }
    } else if (op === 'CX') {
      if (targets.length === 0 || targets.length % 2 !== 0) {
        return {
          valid: false,
          nDetectors,
          nObservables: obsSet.size,
          nMeasurements: measHistory.length,
          cnotCollisions: cnotCollisions + 1,
          noiselessDetectorTriggers,
          noiselessObservableFlips: 0,
          error: 'Odd CX target count',
        }
      }
      const used = new Set<number>()
      for (let i = 0; i < targets.length; i += 2) {
        const c = Number(targets[i])
        const t = Number(targets[i + 1])
        if (c === t || used.has(c) || used.has(t)) {
          cnotCollisions += 1
        }
        used.add(c)
        used.add(t)
        ex[t] = (ex[t] ?? 0) ^ (ex[c] ?? 0)
        ez[c] = (ez[c] ?? 0) ^ (ez[t] ?? 0)
      }
    } else if (op === 'M' || op === 'MR') {
      for (const tok of targets) {
        const q = Number(tok)
        measHistory.push(ex[q]!)
        if (op === 'MR') {
          ex[q] = 0
          ez[q] = 0
        }
      }
    } else if (op === 'DETECTOR') {
      nDetectors += 1
      let parity = 0
      for (const tok of targets) {
        const rm = recRe.exec(tok)
        if (!rm) {
          return {
            valid: false,
            nDetectors,
            nObservables: obsSet.size,
            nMeasurements: measHistory.length,
            cnotCollisions,
            noiselessDetectorTriggers,
            noiselessObservableFlips: 0,
            error: `Bad rec token: ${tok}`,
          }
        }
        const idx = measHistory.length + Number(rm[1])
        if (idx < 0 || idx >= measHistory.length) {
          return {
            valid: false,
            nDetectors,
            nObservables: obsSet.size,
            nMeasurements: measHistory.length,
            cnotCollisions,
            noiselessDetectorTriggers,
            noiselessObservableFlips: 0,
            error: `rec out of bounds: ${tok}`,
          }
        }
        parity ^= measHistory[idx]!
      }
      if (parity !== 0) noiselessDetectorTriggers += 1
    } else if (op === 'OBSERVABLE_INCLUDE') {
      const oid = Number(argStr ?? '0')
      obsSet.add(oid)
      let parity = obsParity.get(oid) ?? 0
      for (const tok of targets) {
        const rm = recRe.exec(tok)
        if (!rm) {
          return {
            valid: false,
            nDetectors,
            nObservables: obsSet.size,
            nMeasurements: measHistory.length,
            cnotCollisions,
            noiselessDetectorTriggers,
            noiselessObservableFlips: 0,
            error: `Bad observable rec token: ${tok}`,
          }
        }
        const idx = measHistory.length + Number(rm[1])
        parity ^= measHistory[idx]!
      }
      obsParity.set(oid, parity)
    }
  }

  let noiselessObservableFlips = 0
  for (const v of obsParity.values()) {
    if (v !== 0) noiselessObservableFlips += 1
  }
  const valid =
    cnotCollisions === 0 &&
    nDetectors === expectedDetectors &&
    noiselessDetectorTriggers === 0 &&
    noiselessObservableFlips === 0
  return {
    valid,
    nDetectors,
    nObservables: obsSet.size,
    nMeasurements: measHistory.length,
    cnotCollisions,
    noiselessDetectorTriggers,
    noiselessObservableFlips,
  }
}
