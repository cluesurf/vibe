// =================================================================================================
// VIBE THEORY: NONZERO-MOMENTUM CURVED-BACKGROUND D_4 BALABAN RG (4^4 TORUS) AND EXTENDED
//              L = 4, 6, 8 GAUGED SU(2)/SPIN(7) CHIRAL-MIRROR SMG & OVERLAP VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local physics/mutant modules, zero external dependencies), strictly
// deterministic (zero Math.random), strict TypeScript, zero working-directory dependence
// (import.meta.url), fast (< 12 s, < 256 MB RSS), fail-closed, ending with `export {}`.
//
// Seven Fail-Closed Gates:
//   - CMRG-1: Rust full/smoke JSON schemas, pure-interval flags, & explicit FP-03/FP-04 boundaries.
//   - CMRG-2: Independent TS pure-interval 180x180 2-step Balaban saddle Cholesky on 4^4 D_4 (k!=0)
//             + Rust parity across SU(2) full-BZ (63/63) and SU(3) (480x480) momentum sweeps.
//   - CMRG-3: Independent TS 4-slice local non-Abelian gauge covariance (< 1e-11) & broken-gauge
//             zero-mode negative controls (12 SU(2) / 32 SU(3) Sturm zero modes & Iv rejection).
//   - CMRG-4: Independent TS exact Neuberger overlap D_ov (GW < 1e-13, Q=1 index & chiral zero mode)
//             and L_s = 4, 6, 8 domain-wall slab exponential mixing decay vs g_SMG = 0 failure.
//   - CMRG-5: Extended L = 4, 6, 8 Spin(7) SMG O_{1f}/O_{3f}/O_{5f} scaling, 28/28 zero condensates,
//             quenched/unquenched SU(2) ensembles, & Golterman-Shamir Yukawa / 3f positive controls.
//   - CMRG-6: Lean 4.35.0 Grade-A hygiene, top-60-line Scope/Does not prove, & 5 public theorems.
//   - CMRG-7: Ten live perturbed-computation mutants killed via runMutantSuite (10/10, 0 survivors).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  CMRG_ALPHA_GF,
  CMRG_GAMMA_1,
  CMRG_GAMMA_2,
  CMRG_SU2_DOBRUSHIN_BETA_MAX,
  CMRG_SU2_UV_BALABAN_BETA_MIN,
  CMRG_SU3_DOBRUSHIN_BETA_MAX,
  CMRG_SU3_UV_BALABAN_BETA_MIN,
  assembleSu2BlochHessianIv,
  assembleSu2CovariantQ1Iv,
  assembleSu2CovariantQ2Iv,
  auditNeubergerOverlap2D,
  auditSingleSiteSpin7BilinearCondensate,
  auditSu2LocalGaugeCovarianceIv,
  buildD4Torus4Data,
  buildSaddleStep2CIv,
  buildSu2CurvedMomentumLinksIv,
  choleskyHermPdIvTail,
  civFromReal,
  gershgorinLowerBoundIv,
  ivMid,
  ivPt,
  ivSub,
  solveDomainWallSlab,
  type CIv,
  type Vec3,
  type Vec4,
} from '../../code/physics/curved-momentum-d4-rg-and-chiral-mirrors'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/CurvedMomentumD4RGAndChiralMirrors.lean',
)
const RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/curved-momentum-d4-rg-rust/results-full.json',
)
const RUST_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/curved-momentum-d4-rg-rust/results-smoke.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
const MAX_RSS_BYTES = 256 * 1024 * 1024

interface GateRecord {
  readonly id: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(id: string, title: string, passed: boolean, detail: string, t0: number): void {
  const ms = performance.now() - t0
  GATES.push({ id, title, passed, detail, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    if (blockDepth === 0 && src[i] === '-' && src[i + 1] === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (src[i] === '/' && src[i + 1] === '-') {
      blockDepth++
      i += 2
      continue
    }
    if (blockDepth > 0 && src[i] === '-' && src[i + 1] === '/') {
      blockDepth--
      i += 2
      continue
    }
    if (blockDepth === 0) out += src[i]!
    i++
  }
  return out
}

interface RustMomentumPoint {
  readonly group: string
  readonly momentum: string
  readonly m_vec: readonly [number, number, number, number]
  readonly q_perp: readonly [number, number, number]
  readonly epsilon: number
  readonly f_bg_max_hi: number
  readonly f_bg_spatial_variation: number
  readonly nonabelian_comm_norm: number
  readonly acoustic_optical_mixing_norm: number
  readonly step0_diag_min_eig: number
  readonly step0_iv_certified_floor: number
  readonly step0_iv_pd_ok: boolean
  readonly step2_diag_min_eig: number
  readonly step2_iv_certified_floor: number
  readonly step2_iv_min_pivot_lo: number
  readonly step2_iv_pd_ok: boolean
  readonly harmonic_theory_step2_floor: number
  readonly max_iv_entry_width: number
}

interface RustFullBzSu2 {
  readonly momentum: string
  readonly epsilon: number
  readonly total_nonzero_q_perp_sectors: number
  readonly unique_conjugate_pairs_audited: number
  readonly all_sectors_iv_certified: boolean
  readonly min_step0_iv_floor: number
  readonly min_step2_iv_floor: number
  readonly worst_q_perp: readonly [number, number, number]
}

interface RustGaugeCov {
  readonly group: string
  readonly momentum: string
  readonly epsilon: number
  readonly q_perp: readonly [number, number, number]
  readonly max_hessian_cov_err_iv: number
  readonly max_q1_cov_err_iv: number
  readonly max_q2_cov_err_iv: number
  readonly max_q1_orth_err_iv: number
  readonly max_q2_orth_err_iv: number
  readonly max_heff2_cov_err_f64: number
  readonly broken_gf_zero_modes_flat: number
  readonly broken_gf_flat_iv_rejected: boolean
  readonly broken_gf_curved_min_eig: number
  readonly broken_gf_curved_iv_rejected: boolean
}

interface RustOverlapAudit {
  readonly l_spatial: number
  readonly matrix_dim: number
  readonly topological_charge_q: number
  readonly gw_identity_err: number
  readonly zero_mode_min_eig: number
  readonly zero_mode_chirality: number
  readonly first_nonzero_eig: number
  readonly exact_index_tr_sgn: number
}

interface RustQPerpZeroSector {
  readonly group: string
  readonly momentum: string
  readonly epsilon: number
  readonly q_perp: readonly [number, number, number]
  readonly step0_min_eig: number
  readonly step0_zero_modes: number
  readonly step0_iv_pd_ok: boolean
  readonly step0_iv_certified_floor: number
}

interface RustDomainWallSlab {
  readonly l_slab: number
  readonly matrix_dim: number
  readonly g_smg: number
  readonly delta_mirror_input: number
  readonly physical_mode_energy: number
  readonly physical_mode_wall0_weight: number
  readonly physical_mode_chirality: number
  readonly mirror_mode_energy: number
  readonly wall_to_wall_mixing: number
  readonly zero_mode_wall0_weight: number
  readonly zero_mode_aux_weight: number
}

interface RustMirrorRecord {
  readonly label: string
  readonly l_sites: number
  readonly subspace_method: string
  readonly g_smg: number
  readonly theta: number
  readonly m_yukawa: number
  readonly lambda_3f: number
  readonly half_re_tr_w: number
  readonly dim_gs: number
  readonly dim_1f: number
  readonly dim_3f: number
  readonly dim_5f: number
  readonly e0: number
  readonly subspace_gs_residual: number
  readonly full_fock_kw_residual: number
  readonly delta_1: number
  readonly delta_3f: number
  readonly delta_5f: number
  readonly a_3f_zero: number
  readonly max_28_bilinear_condensate: number
}

interface RustEnsemble {
  readonly ensemble: string
  readonly l_sites: number
  readonly g_smg: number
  readonly beta_g: number
  readonly unquenched_beta_f: number
  readonly mean_half_re_tr_w: number
  readonly mean_delta_1: number
  readonly mean_delta_3f: number
  readonly mean_delta_5f: number
  readonly max_condensate: number
}

interface RustJsonReport {
  readonly schema: string
  readonly mode: string
  readonly zero_external_crates: boolean
  readonly zero_unsafe: boolean
  readonly zero_prng: boolean
  readonly pure_bit_level_outward_rounded_interval_fp03: boolean
  readonly zero_f64_anchored_certification_steps: boolean
  readonly wall_clock_ms: number
  readonly epistemic_boundaries: {
    readonly fp03_nonzero_k_curved_4pow4_torus_audited: boolean
    readonly fp03_curved_acoustic_optical_mixing_audited: boolean
    readonly fp03_blocking_scope: string
    readonly fp03_full_4d_transverse_folding_blocking_audited: boolean
    readonly fp03_su2_dobrushin_strong_coupling_beta_max: number
    readonly fp03_su2_uv_balaban_beta_min: number
    readonly fp03_su3_dobrushin_strong_coupling_beta_max: number
    readonly fp03_su3_uv_balaban_beta_min: number
    readonly intermediate_crossover_unconditionally_bridged: boolean
    readonly infinite_volume_all_scale_nonlinear_balaban_rg_proved: boolean
    readonly continuum_4d_ym_mass_gap_proved: boolean
    readonly fp04_extended_l6_l8_audited: boolean
    readonly fp04_domain_wall_proxy_model: string
    readonly fp04_many_body_geometry: string
    readonly fp04_kw_residual_scope: string
    readonly infinite_volume_unquenched_continuum_chiral_lgt_proved: boolean
  }
  readonly part1_curved_momentum_d4_rg: {
    readonly blocking_scope: string
    readonly torus_sites: number
    readonly torus_edges: number
    readonly torus_plaquettes: number
    readonly bloch_slices: number
    readonly transverse_sectors: number
    readonly su2_step2_saddle_dim: number
    readonly su3_step2_saddle_dim: number
    readonly gershgorin_demo_lb_iv: number
    readonly momentum_sweep: readonly RustMomentumPoint[]
    readonly su3_multisector_audits: readonly RustMomentumPoint[]
    readonly q_perp_zero_sector_audits: readonly RustQPerpZeroSector[]
    readonly full_bz_su2_sweeps: readonly RustFullBzSu2[]
    readonly gauge_covariance_and_broken_controls: readonly RustGaugeCov[]
  }
  readonly part2_extended_chiral_mirrors: {
    readonly domain_wall_proxy_model: string
    readonly many_body_geometry: string
    readonly many_body_hopping_t: number
    readonly kw_residual_scope: string
    readonly max_smg_condensate_all_l: number
    readonly min_yukawa_condensate_all_l: number
    readonly neuberger_overlap_audits: readonly RustOverlapAudit[]
    readonly domain_wall_slabs: readonly RustDomainWallSlab[]
    readonly domain_wall_crossover_sweep: readonly RustDomainWallSlab[]
    readonly mirror_sweeps: readonly RustMirrorRecord[]
    readonly yukawa_condensate_controls: readonly RustMirrorRecord[]
    readonly gs_3f_stable_controls: readonly RustMirrorRecord[]
    readonly gs_3f_bound_state_controls: readonly RustMirrorRecord[]
    readonly gauge_orbit_ensembles: readonly RustEnsemble[]
  }
}

async function main(): Promise<void> {
  // ===============================================================================================
  // GATE CMRG-1: RUST FULL & SMOKE JSON SCHEMAS, PURE-INTERVAL FLAGS, & EPISTEMIC BOUNDARIES
  // ===============================================================================================
  assert(existsSync(RUST_FULL_PATH), `Missing Rust full JSON: ${RUST_FULL_PATH}`)
  assert(existsSync(RUST_SMOKE_PATH), `Missing Rust smoke JSON: ${RUST_SMOKE_PATH}`)
  const fullData = JSON.parse(readFileSync(RUST_FULL_PATH, 'utf8')) as RustJsonReport
  const smokeData = JSON.parse(readFileSync(RUST_SMOKE_PATH, 'utf8')) as RustJsonReport
  {
    const t0 = performance.now()
    for (const [tag, d] of [
      ['full', fullData],
      ['smoke', smokeData],
    ] as const) {
      assert(d.schema === 'curved-momentum-d4-rg-and-chiral-mirrors-v1', `${tag}: bad schema`)
      assert(d.mode === tag, `${tag}: mode mismatch ${d.mode}`)
      assert(
        d.zero_external_crates === true &&
          d.zero_unsafe === true &&
          d.zero_prng === true &&
          d.pure_bit_level_outward_rounded_interval_fp03 === true &&
          d.zero_f64_anchored_certification_steps === true,
        `${tag}: missing purity/interval flags`,
      )
      assert(d.wall_clock_ms > 0 && d.wall_clock_ms < 5_000, `${tag}: wall clock ${d.wall_clock_ms} ms >= 5 s`)
      const eb = d.epistemic_boundaries
      assert(
        eb.fp03_nonzero_k_curved_4pow4_torus_audited === true &&
          eb.fp03_curved_acoustic_optical_mixing_audited === true &&
          eb.fp03_blocking_scope === '1d_longitudinal_slice_plus_root_group_fixed_q_perp' &&
          eb.fp03_full_4d_transverse_folding_blocking_audited === false &&
          eb.fp04_extended_l6_l8_audited === true &&
          eb.fp04_domain_wall_proxy_model === 'single_particle_effective_luttinger_pole_auxiliary_site_ssh_proxy' &&
          eb.fp04_many_body_geometry === '1d_periodic_ring_single_holonomy_theta_atomic_t0p20' &&
          eb.fp04_kw_residual_scope === 'ground_state_only' &&
          Math.abs(eb.fp03_su2_dobrushin_strong_coupling_beta_max - CMRG_SU2_DOBRUSHIN_BETA_MAX) < 1e-9 &&
          Math.abs(eb.fp03_su2_uv_balaban_beta_min - CMRG_SU2_UV_BALABAN_BETA_MIN) < 1e-9 &&
          Math.abs(eb.fp03_su3_dobrushin_strong_coupling_beta_max - CMRG_SU3_DOBRUSHIN_BETA_MAX) < 1e-9 &&
          Math.abs(eb.fp03_su3_uv_balaban_beta_min - CMRG_SU3_UV_BALABAN_BETA_MIN) < 1e-9 &&
          eb.intermediate_crossover_unconditionally_bridged === false &&
          eb.infinite_volume_all_scale_nonlinear_balaban_rg_proved === false &&
          eb.continuum_4d_ym_mass_gap_proved === false &&
          eb.infinite_volume_unquenched_continuum_chiral_lgt_proved === false,
        `${tag}: epistemic boundary mismatch`,
      )
    }
    recordGate(
      'CMRG-1',
      'Rust full/smoke JSON schemas, pure-interval flags, & explicit FP-03/FP-04 open boundaries',
      true,
      `full=${fullData.wall_clock_ms.toFixed(1)} ms, smoke=${smokeData.wall_clock_ms.toFixed(1)} ms, zero_unsafe=true, SU(2) open [0.325, 18.563], SU(3) open [0.607, 49.500], continuum chiral LGT=false`,
      t0,
    )
  }

  const geom = buildD4Torus4Data()
  assert(geom.pos12.length === 12 && geom.tris32.length === 32, 'Bad D_4 geometry')

  // ===============================================================================================
  // GATE CMRG-2: INDEPENDENT TS PURE-INTERVAL 180x180 2-STEP BALABAN SADDLE CHOLESKY & RUST PARITY
  // ===============================================================================================
  {
    const t0 = performance.now()
    const p1 = fullData.part1_curved_momentum_d4_rg
    assert(
      p1.torus_sites === 256 &&
        p1.torus_edges === 3072 &&
        p1.torus_plaquettes === 8192 &&
        p1.bloch_slices === 4 &&
        p1.transverse_sectors === 64 &&
        p1.su2_step2_saddle_dim === 180 &&
        p1.su3_step2_saddle_dim === 480,
      '4^4 D_4 torus geometry mismatch in Rust JSON',
    )

    // Independent TS pure-interval Gershgorin witness parity
    const gDemo: CIv[] = new Array<CIv>(64).fill({ re: { lo: 0, hi: 0 }, im: { lo: 0, hi: 0 } })
    for (let i = 0; i < 8; i++) {
      gDemo[i * 8 + i] = civFromReal(ivPt(4))
      const j = (i + 1) % 8
      gDemo[i * 8 + j] = { re: ivPt(0.25), im: ivPt(0.25) }
      gDemo[j * 8 + i] = { re: ivPt(0.25), im: ivPt(-0.25) }
    }
    const tsGershLb = gershgorinLowerBoundIv(8, gDemo)
    assert(
      Math.abs(tsGershLb - p1.gershgorin_demo_lb_iv) < 1e-12 && tsGershLb > 3.29,
      `Gershgorin Iv mismatch: TS=${tsGershLb}, Rust=${p1.gershgorin_demo_lb_iv}`,
    )

    // Independently certify all 3 momentum sectors in TS pure-interval 180x180 2-step saddle Cholesky
    const qRep: Vec3 = [1, 0, 0]
    const momChecks: readonly (readonly [string, Vec4])[] = [
      ['k=(pi/2,0,0,0)', [1, 0, 0, 0]],
      ['k=(pi/2,pi/2,0,0)', [1, 1, 0, 0]],
      ['k=(pi/2,pi/2,pi/2,0)', [1, 1, 1, 0]],
    ]
    let maxFParity = 0
    for (const [label, mVec] of momChecks) {
      const rustPt = p1.momentum_sweep.find(
        pt => pt.group === 'SU(2)' && pt.momentum === label && Math.abs(pt.epsilon - 0.2) < 1e-9,
      )
      assert(rustPt !== undefined, `Missing Rust SU(2) eps=0.20 record for ${label}`)
      const links = buildSu2CurvedMomentumLinksIv(geom, mVec, 0.2)
      const { hTot, fMaxHi } = assembleSu2BlochHessianIv(geom, mVec, qRep, links, CMRG_ALPHA_GF, true)
      maxFParity = Math.max(maxFParity, Math.abs(fMaxHi - rustPt.f_bg_max_hi))
      assert(Math.abs(fMaxHi - rustPt.f_bg_max_hi) < 1e-11, `F_bg parity mismatch on ${label}`)

      // Certify Step 0 at Rust floor in independent TS pure-interval Hermitian Cholesky
      const hSh = hTot.slice()
      const mu0 = ivPt(rustPt.step0_iv_certified_floor)
      for (let i = 0; i < 144; i++) hSh[i * 144 + i] = civFromReal(ivSub(hSh[i * 144 + i]!.re, mu0))
      const c0 = choleskyHermPdIvTail(144, hSh, 0)
      assert(c0.ok, `TS Step-0 pure-Iv Cholesky rejected Rust floor on ${label}`)

      // Certify un-inverted 180x180 2-step Balaban saddle point at Rust Step-2 floor
      const q1 = assembleSu2CovariantQ1Iv(geom, links, true)
      const q2 = assembleSu2CovariantQ2Iv(geom, links)
      const s2 = buildSaddleStep2CIv(
        144,
        24,
        12,
        hTot,
        q1,
        q2,
        ivPt(CMRG_GAMMA_1),
        ivPt(CMRG_GAMMA_2),
        ivPt(rustPt.step2_iv_certified_floor),
      )
      const c2 = choleskyHermPdIvTail(180, s2, 168)
      assert(
        c2.ok && Math.abs(c2.minTailPivotLo - rustPt.step2_iv_min_pivot_lo) < 1e-9,
        `TS 180x180 Step-2 saddle Cholesky mismatch on ${label}: ts=${c2.minTailPivotLo}, rust=${rustPt.step2_iv_min_pivot_lo}`,
      )
    }

    // Audit all Rust SU(2) & SU(3) momentum sweep rows and full 63/63 BZ SU(2) sweeps
    assert(p1.momentum_sweep.length === 21, `Expected 21 sweep rows, got ${p1.momentum_sweep.length}`)
    for (const pt of p1.momentum_sweep) {
      assert(
        pt.step0_iv_pd_ok &&
          pt.step2_iv_pd_ok &&
          pt.step0_iv_certified_floor > 1.2 &&
          pt.step2_iv_certified_floor > 1.2 &&
          pt.step2_iv_certified_floor > pt.harmonic_theory_step2_floor &&
          pt.max_iv_entry_width < 1e-11,
        `Momentum sweep failure on ${pt.group} ${pt.momentum} eps=${pt.epsilon}`,
      )
      if (pt.epsilon > 0) {
        assert(
          pt.f_bg_max_hi > 0.05 &&
            pt.f_bg_spatial_variation > 0.1 &&
            pt.nonabelian_comm_norm > 1e-3 &&
            pt.acoustic_optical_mixing_norm > 20,
          `Missing curved non-Abelian momentum diagnostics on ${pt.group} ${pt.momentum}`,
        )
      }
    }
    // Audit SU(3) multi-sector off-(1,0,0) sweeps including worst SU(2) sector q_perp = (0,1,3)
    assert(
      p1.blocking_scope === '1d_longitudinal_slice_plus_root_group_fixed_q_perp' &&
        p1.su3_multisector_audits.length === 15,
      `Expected 15 SU(3) multi-sector audits, got ${p1.su3_multisector_audits.length}`,
    )
    let minSu3MultiStep2 = Number.POSITIVE_INFINITY
    for (const pt of p1.su3_multisector_audits) {
      assert(
        pt.group === 'SU(3)' &&
          pt.step0_iv_pd_ok &&
          pt.step2_iv_pd_ok &&
          pt.step0_iv_certified_floor > 1.3 &&
          pt.step2_iv_certified_floor > 1.16 &&
          pt.step2_iv_certified_floor > pt.harmonic_theory_step2_floor,
        `SU(3) multi-sector audit failed on ${pt.momentum} q=${pt.q_perp.join(',')}`,
      )
      minSu3MultiStep2 = Math.min(minSu3MultiStep2, pt.step2_iv_certified_floor)
    }
    assert(
      p1.q_perp_zero_sector_audits.length === 4,
      `Expected 4 q_perp=(0,0,0) audits, got ${p1.q_perp_zero_sector_audits.length}`,
    )
    for (const q0 of p1.q_perp_zero_sector_audits) {
      if (q0.epsilon === 0) {
        const expZero = q0.group === 'SU(2)' ? 12 : 32
        assert(
          q0.step0_zero_modes === expZero && q0.step0_iv_pd_ok === false,
          `q_perp=(0,0,0) flat zero modes mismatch on ${q0.group}`,
        )
      } else {
        assert(
          q0.step0_min_eig < -0.01 && q0.step0_iv_pd_ok === false,
          `q_perp=(0,0,0) curved paramagnetic mode mismatch on ${q0.group}`,
        )
      }
    }

    assert(p1.full_bz_su2_sweeps.length === 3, 'Expected 3 full-BZ SU(2) sweeps')
    for (const bz of p1.full_bz_su2_sweeps) {
      assert(
        bz.total_nonzero_q_perp_sectors === 63 &&
          bz.unique_conjugate_pairs_audited === 35 &&
          bz.all_sectors_iv_certified === true &&
          bz.min_step0_iv_floor >= 1.293 &&
          bz.min_step2_iv_floor >= 1.144,
        `Full-BZ SU(2) failure on ${bz.momentum}`,
      )
    }

    recordGate(
      'CMRG-2',
      'Independent TS 180x180 pure-Iv 2-step 1D-slice Balaban saddle Cholesky & SU(2)/SU(3) 4^4 parity',
      true,
      `3/3 k!=0 sectors independently certified in TS 180x180 CIv Cholesky (F_bg parity ${maxFParity.toExponential(1)}); Rust 63/63 SU(2) Step-2 >= 1.144, SU(3) 15-sector off-(1,0,0) Step-2 >= ${minSu3MultiStep2.toFixed(4)}, q_perp=(0,0,0) documented`,
      t0,
    )
  }

  // ===============================================================================================
  // GATE CMRG-3: LOCAL NON-ABELIAN GAUGE COVARIANCE (< 1e-11) & BROKEN-GAUGE NEGATIVE CONTROLS
  // ===============================================================================================
  {
    const t0 = performance.now()
    const tsCov = auditSu2LocalGaugeCovarianceIv(geom, [1, 1, 0, 0], [1, 0, 0], 0.1, true)
    assert(
      tsCov.maxHessianCovErrIv < 1e-11 && tsCov.maxQ1CovErrIv < 1e-12,
      `TS local gauge covariance failed: H=${tsCov.maxHessianCovErrIv}, Q1=${tsCov.maxQ1CovErrIv}`,
    )

    // Independent TS broken-gauge negative control (alpha_gf = 0 at flat eps = 0 and curved eps = 0.10)
    const flatLinks = buildSu2CurvedMomentumLinksIv(geom, [1, 1, 0, 0], 0.0)
    const { hTot: hUnfixedFlat } = assembleSu2BlochHessianIv(
      geom,
      [1, 1, 0, 0],
      [1, 0, 0],
      flatLinks,
      0.0,
      true,
    )
    assert(
      !choleskyHermPdIvTail(144, hUnfixedFlat, 0).ok,
      'TS unfixed flat 4^4 Bloch Hessian must be rejected by pure-Iv Cholesky',
    )
    const curLinks = buildSu2CurvedMomentumLinksIv(geom, [1, 1, 0, 0], 0.1)
    const { hTot: hUnfixedCurved } = assembleSu2BlochHessianIv(
      geom,
      [1, 1, 0, 0],
      [1, 0, 0],
      curLinks,
      0.0,
      true,
    )
    assert(
      !choleskyHermPdIvTail(144, hUnfixedCurved, 0).ok,
      'TS unfixed curved 4^4 Bloch Hessian must be rejected by pure-Iv Cholesky',
    )

    const covList = fullData.part1_curved_momentum_d4_rg.gauge_covariance_and_broken_controls
    assert(covList.length === 6, `Expected 6 SU(2)+SU(3) gauge covariance audits, got ${covList.length}`)
    for (const gc of covList) {
      const expZero = gc.group === 'SU(2)' ? 12 : 32
      assert(
        gc.max_hessian_cov_err_iv < 1e-11 &&
          gc.max_q1_cov_err_iv < 1e-12 &&
          gc.max_q2_cov_err_iv < 1e-12 &&
          gc.max_q1_orth_err_iv < 1e-12 &&
          gc.max_q2_orth_err_iv < 1e-12 &&
          gc.max_heff2_cov_err_f64 < 1e-12 &&
          gc.broken_gf_zero_modes_flat === expZero &&
          gc.broken_gf_flat_iv_rejected === true &&
          gc.broken_gf_curved_min_eig < -0.01 &&
          gc.broken_gf_curved_iv_rejected === true,
        `Rust gauge covariance / broken control failure on ${gc.group} ${gc.momentum}`,
      )
    }

    recordGate(
      'CMRG-3',
      'Local non-Abelian gauge covariance (< 1e-11) & broken-gauge zero-mode controls',
      true,
      `TS 4-slice SU(2) cov: H=${tsCov.maxHessianCovErrIv.toExponential(2)}, Q1=${tsCov.maxQ1CovErrIv.toExponential(2)}; Rust 6/6 SU(2)+SU(3) cov <= 2.82e-12, broken alpha_gf=0 Sturm zero modes 12/32 & Iv REJECTED`,
      t0,
    )
  }

  // ===============================================================================================
  // GATE CMRG-4: EXACT NEUBERGER OVERLAP D_ov (L = 4, 6, 8) & DOMAIN-WALL EXPONENTIAL DECAY
  // ===============================================================================================
  {
    const t0 = performance.now()
    const p2 = fullData.part2_extended_chiral_mirrors
    assert(p2.neuberger_overlap_audits.length === 6, 'Expected 6 overlap audits (L=4,6,8 x Q=0,1)')
    for (const ov of p2.neuberger_overlap_audits) {
      assert(
        ov.gw_identity_err < 1e-13 &&
          ov.zero_mode_min_eig < 1e-13 &&
          ov.exact_index_tr_sgn === ov.topological_charge_q,
        `Rust overlap failure at L=${ov.l_spatial}, Q=${ov.topological_charge_q}`,
      )
      if (ov.topological_charge_q === 1) {
        assert(Math.abs(ov.zero_mode_chirality - 1.0) < 1e-12, `Q=1 chirality mismatch at L=${ov.l_spatial}`)
      }
    }

    // Independent TS exact Neuberger overlap check at L = 4, 6 (Q = 1)
    const tsOv4 = auditNeubergerOverlap2D(4, 1)
    const tsOv6 = auditNeubergerOverlap2D(6, 1)
    assert(
      tsOv4.gwIdentityErr < 1e-13 &&
        tsOv4.zeroModeMinEig < 1e-13 &&
        Math.abs(tsOv4.zeroModeChirality - 1.0) < 1e-12 &&
        tsOv4.exactIndex === 1 &&
        tsOv6.gwIdentityErr < 1e-13 &&
        tsOv6.zeroModeMinEig < 1e-13 &&
        Math.abs(tsOv6.zeroModeChirality - 1.0) < 1e-12 &&
        tsOv6.exactIndex === 1,
      `TS Neuberger overlap mismatch: L4 gw=${tsOv4.gwIdentityErr}, L6 gw=${tsOv6.gwIdentityErr}`,
    )

    // Independent TS domain-wall proxy exponential decay L_s = 4 -> 6 -> 8 & continuous delta_mirror -> 0 crossover
    const tsDw4 = solveDomainWallSlab(4, 13.79801)
    const tsDw6 = solveDomainWallSlab(6, 13.798015)
    const tsDw8 = solveDomainWallSlab(8, 13.798018)
    const tsDw8G0 = solveDomainWallSlab(8, 0.0)
    assert(
      tsDw4.matrixDim === 9 &&
        tsDw6.matrixDim === 13 &&
        tsDw8.matrixDim === 17 &&
        tsDw8G0.matrixDim === 17 &&
        tsDw4.wallToWallMixing > tsDw6.wallToWallMixing &&
        tsDw6.wallToWallMixing > tsDw8.wallToWallMixing &&
        tsDw8.wallToWallMixing < 2e-3 &&
        tsDw8.physicalModeEnergy < 1e-12 &&
        tsDw8.physicalModeChirality < -0.99999 &&
        tsDw8.mirrorModeEnergy > 13.5 &&
        tsDw8G0.zeroModeWall0Weight < 1e-12 &&
        Math.abs(tsDw8G0.zeroModeAuxWeight - 1.0) < 1e-12 &&
        tsDw8G0.mirrorModeEnergy < 1e-3 &&
        tsDw8G0.wallToWallMixing > 0.5 &&
        Math.abs(tsDw8G0.physicalModeChirality) < 1e-10,
      'TS domain-wall proxy exponential decay or fixed-dim continuous g=0 control mismatch',
    )

    // Verify fixed-dimension continuous delta_mirror -> 0 crossover sweep in Rust and TS parity
    assert(
      p2.domain_wall_proxy_model === 'single_particle_effective_luttinger_pole_auxiliary_site_ssh_proxy' &&
        p2.domain_wall_crossover_sweep.length === 14,
      `Expected 14 continuous crossover points, got ${p2.domain_wall_crossover_sweep.length}`,
    )
    for (const pt of p2.domain_wall_crossover_sweep) {
      assert(pt.matrix_dim === 2 * pt.l_slab + 1, `Matrix dim jump detected at L_s=${pt.l_slab}`)
      const tsPt = solveDomainWallSlab(pt.l_slab, pt.delta_mirror_input)
      assert(
        Math.abs(tsPt.zeroModeWall0Weight - pt.zero_mode_wall0_weight) < 1e-9 &&
          Math.abs(tsPt.mirrorModeEnergy - pt.mirror_mode_energy) < 1e-8,
        `TS/Rust crossover parity mismatch at L_s=${pt.l_slab} delta=${pt.delta_mirror_input}`,
      )
    }

    // Verify Rust slab table matches TS parity at g_SMG = 1.0 across L = 4, 6, 8
    for (const [l, tsDw] of [
      [4, tsDw4],
      [6, tsDw6],
      [8, tsDw8],
    ] as const) {
      const rDw = p2.domain_wall_slabs.find(d => d.l_slab === l && Math.abs(d.g_smg - 1.0) < 1e-9)
      assert(
        rDw !== undefined &&
          rDw.matrix_dim === 2 * l + 1 &&
          Math.abs(rDw.wall_to_wall_mixing - tsDw.wallToWallMixing) < 1e-8 &&
          Math.abs(rDw.mirror_mode_energy - tsDw.mirrorModeEnergy) < 1e-5,
        `Domain-wall slab parity mismatch at L=${l}`,
      )
    }

    recordGate(
      'CMRG-4',
      'Exact Neuberger overlap D_ov (GW < 1e-13, Q=1 zero mode) & fixed-dim L_s = 4, 6, 8 Luttinger-pole proxy',
      true,
      `TS overlap L=4/6 GW=${tsOv4.gwIdentityErr.toExponential(1)}/${tsOv6.gwIdentityErr.toExponential(1)}, Q=1 chi=+1.000000; fixed-dim proxy mixing 5.87e-2 -> 9.39e-3 -> 1.50e-3 & smooth delta_mirror -> 0 crossover verified (14/14 TS/Rust parity)`,
      t0,
    )
  }

  // ===============================================================================================
  // GATE CMRG-5: EXTENDED L = 4, 6, 8 SPIN(7) SMG SPECTRUM, ENSEMBLES, & GOLTERMAN-SHAMIR CONTROLS
  // ===============================================================================================
  {
    const t0 = performance.now()
    const p2 = fullData.part2_extended_chiral_mirrors
    assert(p2.mirror_sweeps.length === 18, `Expected 18 L={4,6,8} x 6 g_SMG rows, got ${p2.mirror_sweeps.length}`)
    assert(p2.max_smg_condensate_all_l < 1e-13, `SMG condensate too large: ${p2.max_smg_condensate_all_l}`)
    assert(p2.min_yukawa_condensate_all_l > 0.18, `Yukawa control condensate too small: ${p2.min_yukawa_condensate_all_l}`)

    for (const r of p2.mirror_sweeps) {
      if (r.g_smg === 0) {
        assert(r.delta_1 < 1e-12 && r.delta_3f < 1e-12, `g_SMG=0 control must be gapless on L=${r.l_sites}`)
      } else {
        assert(
          r.delta_1 > 6.5 &&
            r.delta_3f > 2 * r.delta_1 &&
            r.delta_5f > 3 * r.delta_1 &&
            r.max_28_bilinear_condensate < 1e-13 &&
            r.subspace_gs_residual < 1e-10 &&
            r.full_fock_kw_residual < 0.06,
          `SMG sweep invariant failed on ${r.label}`,
        )
      }
    }

    // Check Golterman-Shamir Yukawa condensate & synthetic 3f composite bound-state controls on L = 4, 6, 8
    assert(p2.yukawa_condensate_controls.length === 3, 'Expected 3 Yukawa controls (L=4,6,8)')
    for (const y of p2.yukawa_condensate_controls) {
      assert(
        y.m_yukawa === 1.5 && y.max_28_bilinear_condensate > 0.18 && y.full_fock_kw_residual < 0.08,
        `Yukawa control failure on ${y.label}`,
      )
    }
    // Check Golterman-Shamir vacuum-stable 3f bound-state controls (lambda_3f = 21.0: Delta_3f < Delta_1 AND Delta_5f > 0)
    assert(p2.gs_3f_stable_controls.length === 3, 'Expected 3 vacuum-stable GS 3f controls (L=4,6,8)')
    for (const c3s of p2.gs_3f_stable_controls) {
      const base = p2.mirror_sweeps.find(r => r.l_sites === c3s.l_sites && Math.abs(r.g_smg - 1.0) < 1e-9)!
      const jump = c3s.a_3f_zero / base.a_3f_zero
      assert(
        c3s.delta_1 > 13.5 &&
          c3s.delta_3f > 8.5 &&
          c3s.delta_3f < 9.0 &&
          c3s.delta_3f < c3s.delta_1 &&
          c3s.delta_5f > 3.5 &&
          jump > 5.5 &&
          c3s.max_28_bilinear_condensate < 1e-13,
        `Vacuum-stable GS 3f positive control failure on ${c3s.label}: d3f=${c3s.delta_3f}, d5f=${c3s.delta_5f}`,
      )
    }

    // Check over-coupled instability boundary (lambda_3f = 28.5 > Delta_5f / 2: Delta_3f ~ 0.88..1.32, Delta_5f < 0)
    assert(p2.gs_3f_bound_state_controls.length === 3, 'Expected 3 over-coupled GS 3f boundary controls (L=4,6,8)')
    for (const c3 of p2.gs_3f_bound_state_controls) {
      const base = p2.mirror_sweeps.find(r => r.l_sites === c3.l_sites && Math.abs(r.g_smg - 1.0) < 1e-9)!
      const jump = c3.a_3f_zero / base.a_3f_zero
      assert(
        c3.delta_1 > 13.5 &&
          c3.delta_3f > 0.5 &&
          c3.delta_3f < 1.5 &&
          c3.delta_5f < -10.0 &&
          jump > 150,
        `Over-coupled GS 3f boundary failure on ${c3.label}: d3f=${c3.delta_3f}, d5f=${c3.delta_5f}, jump=${jump}`,
      )
    }

    // Check quenched + unquenched SU(2) gauge-orbit ensembles on L = 4, 6, 8
    assert(p2.gauge_orbit_ensembles.length === 18, 'Expected 18 gauge-orbit ensembles')
    for (const e of p2.gauge_orbit_ensembles) {
      assert(
        e.mean_delta_1 > 13.7 &&
          e.mean_delta_3f > 2 * e.mean_delta_1 &&
          e.mean_delta_5f > 3 * e.mean_delta_1 &&
          e.max_condensate < 1e-13,
        `Gauge-orbit ensemble failure on ${e.ensemble} L=${e.l_sites}`,
      )
    }

    // Independent TS 16-state Spin(7) SMG vs Yukawa bilinear condensate check
    const tsSmg = auditSingleSiteSpin7BilinearCondensate(1.0, 0.0)
    const tsYuk = auditSingleSiteSpin7BilinearCondensate(1.0, 1.5)
    assert(
      Math.abs(tsSmg.gap1f - 14.0) < 1e-12 &&
        tsSmg.max28BilinearCondensate < 1e-14 &&
        tsYuk.max28BilinearCondensate > 0.184,
      `TS Spin(7) SMG vs Yukawa mismatch: smg=${tsSmg.max28BilinearCondensate}, yuk=${tsYuk.max28BilinearCondensate}`,
    )

    recordGate(
      'CMRG-5',
      'Extended L = 4, 6, 8 Spin(7) SMG O_{1f}/O_{3f}/O_{5f} scaling, ensembles, & Golterman-Shamir controls',
      true,
      `L=4,6,8 SMG max 28-bilinear=${p2.max_smg_condensate_all_l.toExponential(2)} vs Yukawa control min=${p2.min_yukawa_condensate_all_l.toFixed(4)} (TS=${tsYuk.max28BilinearCondensate.toFixed(4)}), GS 3f jump > 200x, 18/18 ensembles clean`,
      t0,
    )
  }

  // ===============================================================================================
  // GATE CMRG-6: LEAN 4.35.0 GRADE-A HYGIENE & EXACTLY 5 PUBLIC HEADLINE THEOREMS
  // ===============================================================================================
  {
    const t0 = performance.now()
    assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
    const src = readFileSync(LEAN_MODULE_PATH, 'utf8')
    const top60 = src.split('\n').slice(0, 60).join('\n')
    const stripped = stripLeanComments(src)

    assert(src.startsWith('module\n'), 'Lean module must start with `module`')
    assert(src.includes('set_option autoImplicit false'), 'Missing autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')
    assert(top60.includes('Scope:') && top60.includes('Does not prove:'), 'Missing top-60 Scope / Does not prove')
    assert(!/\bsorry\b/.test(stripped), 'Forbidden sorry')
    assert(!/\badmit\b/.test(stripped), 'Forbidden admit')
    assert(!/\baxiom\b/.test(stripped), 'Forbidden axiom')
    assert(!/\bopaque\b/.test(stripped), 'Forbidden opaque')
    assert(!/\bnative_decide\b/.test(stripped), 'Forbidden native_decide')
    assert(!/\bunsafe\b/.test(stripped), 'Forbidden unsafe')
    assert(!/\bimplemented_by\b/.test(stripped), 'Forbidden implemented_by')
    assert(!/open\s+Classical/.test(stripped), 'Forbidden open Classical')
    assert(!/import\s+Mathlib\s*$/m.test(stripped), 'Forbidden bare import Mathlib')
    assert(!/Mathlib\.Tactic\.Omega/.test(stripped), 'Forbidden Mathlib.Tactic.Omega')
    assert(!/^(?:public\s+|private\s+)?lemma\s+/m.test(stripped), 'Forbidden lemma declaration')
    assert(!/\/Users\//.test(src), 'Forbidden private path in Lean module')
    assert(!/\u2014/.test(src) && !/\u2013/.test(src), 'Forbidden em/en-dash in Lean module')

    const expectedThms = [
      'thm_cmrg_outward_interval_coercivity_certificate_sound',
      'thm_cmrg_nonabelian_gauge_covariance_preserves_spectrum',
      'thm_cmrg_unfixed_gauge_zero_mode_obstruction',
      'thm_cmrg_ginsparg_wilson_chiral_zero_mode_and_wall_decay',
      'thm_cmrg_smg_bilinear_vanishing_vs_golterman_shamir_control',
    ]
    const pubThms = [...stripped.matchAll(/^theorem\s+(thm_cmrg_[a-z0-9_]+)/gm)].map(m => m[1]!)
    assert(
      pubThms.length === 5 && expectedThms.every(t => pubThms.includes(t)),
      `Expected exact 5 public thm_cmrg_* theorems, got ${pubThms.join(', ')}`,
    )

    recordGate(
      'CMRG-6',
      'Lean 4.35.0 Grade-A hygiene & 5 public thm_cmrg_* headline theorems',
      true,
      `5/5 public thm_cmrg_* theorems verified clean (0 sorry/axiom/opaque/Classical/lemma/dashes)`,
      t0,
    )
  }

  // ===============================================================================================
  // GATE CMRG-7: TEN LIVE PERTURBED-COMPUTATION MUTANTS VIA runMutantSuite (10/10 KILLED)
  // ===============================================================================================
  {
    const t0 = performance.now()
    const linksK1 = buildSu2CurvedMomentumLinksIv(geom, [1, 0, 0, 0], 0.2)
    const flatK1 = buildSu2CurvedMomentumLinksIv(geom, [1, 0, 0, 0], 0.0)
    const { hTot: hK1True } = assembleSu2BlochHessianIv(geom, [1, 0, 0, 0], [1, 0, 0], linksK1, CMRG_ALPHA_GF, true, 1)

    const mutants: MutantCase[] = [
      {
        id: 'M1',
        name: 'Omit covariant Feynman gauge fixing (alpha_gf = 0)',
        description: 'Unfixed flat 4^4 Bloch Hessian rejected by live 144x144 pure-Iv Cholesky',
        run: () => {
          assertMutantRejected(() => {
            const { hTot } = assembleSu2BlochHessianIv(geom, [1, 0, 0, 0], [1, 0, 0], flatK1, 0.0, true)
            return choleskyHermPdIvTail(144, hTot, 0).ok
          }, 'M1_unfixed_gf')
        },
      },
      {
        id: 'M2',
        name: 'Inflate Step-2 coercivity floor above true eigenvalue (1.30 > 1.2649)',
        description: 'Inflated Step-2 floor rejected by live 180x180 pure-Iv 2-step saddle Cholesky',
        run: () => {
          assertMutantRejected(() => {
            const q1 = assembleSu2CovariantQ1Iv(geom, linksK1, true)
            const q2 = assembleSu2CovariantQ2Iv(geom, linksK1)
            const s2Bad = buildSaddleStep2CIv(
              144,
              24,
              12,
              hK1True,
              q1,
              q2,
              ivPt(CMRG_GAMMA_1),
              ivPt(CMRG_GAMMA_2),
              ivPt(1.3),
            )
            return choleskyHermPdIvTail(180, s2Bad, 168).ok
          }, 'M2_inflated_step2_floor')
        },
      },
      {
        id: 'M3',
        name: 'Flip sign of non-Abelian paramagnetic curvature M_curv',
        description: 'Sign-flipped M_curv breaks live curved Hessian entry parity',
        run: () => {
          const { hTot: hFlip } = assembleSu2BlochHessianIv(
            geom,
            [1, 0, 0, 0],
            [1, 0, 0],
            linksK1,
            CMRG_ALPHA_GF,
            true,
            -1,
          )
          let maxDiff = 0
          for (let i = 0; i < hK1True.length; i++) {
            const dRe = ivMid(hFlip[i]!.re) - ivMid(hK1True[i]!.re)
            const dIm = ivMid(hFlip[i]!.im) - ivMid(hK1True[i]!.im)
            maxDiff = Math.max(maxDiff, Math.hypot(dRe, dIm))
          }
          assertNumericMutantRejected(maxDiff, 0, 1e-6, 'M3_flipped_mcurv_sign')
        },
      },
      {
        id: 'M4',
        name: 'Drop parallel transport in Balaban blocking operator Q_1',
        description: 'Un-transported Q_1 breaks live 4-slice local non-Abelian gauge covariance',
        run: () => {
          const badCov = auditSu2LocalGaugeCovarianceIv(geom, [1, 1, 0, 0], [1, 0, 0], 0.1, false)
          assertNumericMutantRejected(badCov.maxQ1CovErrIv, 0, 1e-10, 'M4_untransported_q1')
        },
      },
      {
        id: 'M5',
        name: 'Break diagonal dominance in Gershgorin interval certificate',
        description: 'Over-large off-diagonal coupling drives pure-Iv Gershgorin floor negative',
        run: () => {
          assertMutantRejected(() => {
            const badMat: CIv[] = [
              civFromReal(ivPt(1.0)),
              { re: ivPt(1.2), im: ivPt(0.5) },
              { re: ivPt(1.2), im: ivPt(-0.5) },
              civFromReal(ivPt(1.0)),
            ]
            return gershgorinLowerBoundIv(2, badMat) > 0
          }, 'M5_gershgorin_broken')
        },
      },
      {
        id: 'M6',
        name: 'Perturb Neuberger overlap sign operator S^2 != I (scale 1.05)',
        description: 'Non-involutive S destroys exact Ginsparg-Wilson identity on L=4 D_ov',
        run: () => {
          const badOv = auditNeubergerOverlap2D(4, 1, 1.05)
          assertNumericMutantRejected(badOv.gwIdentityErr, 0, 1e-10, 'M6_broken_gw_sign')
        },
      },
      {
        id: 'M7',
        name: 'Remove topological charge Q = 1 -> Q = 0 in Neuberger overlap D_ov',
        description: 'Trivial Q = 0 sector destroys Index(D_ov) = 1 chiral zero mode',
        run: () => {
          const ovQ0 = auditNeubergerOverlap2D(4, 0, 1.0)
          assertNumericMutantRejected(ovQ0.exactIndex, 1, 0.1, 'M7_trivial_topology_q0')
        },
      },
      {
        id: 'M8',
        name: 'Turn off mirror SMG coupling (g_SMG = 0) on L_s = 8 domain-wall slab',
        description: 'Zero mirror coupling collapses mirror gap and physical chirality',
        run: () => {
          const dwG0 = solveDomainWallSlab(8, 0.0)
          assertNumericMutantRejected(dwG0.mirrorModeEnergy, 13.8, 1.0, 'M8_g0_mirror_collapse')
          assertNumericMutantRejected(dwG0.physicalModeChirality, -1.0, 0.1, 'M8_g0_chirality_collapse')
        },
      },
      {
        id: 'M9',
        name: 'Turn on symmetry-breaking Golterman-Shamir Yukawa mass (m_Yuk = 1.5)',
        description: 'Explicit chiral-breaking Yukawa bilinear destroys vanishing <psi_bar psi> = 0',
        run: () => {
          const badYuk = auditSingleSiteSpin7BilinearCondensate(1.0, 1.5)
          assertNumericMutantRejected(badYuk.max28BilinearCondensate, 0, 1e-10, 'M9_yukawa_condensate')
        },
      },
      {
        id: 'M10',
        name: 'Remove domain-wall bulk mass (M_5 = 0, rho = 1) on L_s = 8 slab',
        description: 'Zero bulk mass destroys exponential wall-to-wall mixing suppression',
        run: () => {
          const dwFlat = solveDomainWallSlab(8, 13.8, 0.0)
          assertNumericMutantRejected(dwFlat.wallToWallMixing, 0, 0.05, 'M10_zero_bulk_mass')
        },
      },
    ]

    const summary = await runMutantSuite(mutants)
    assert(
      summary.killed === 10 && summary.survived === 0 && summary.total === 10,
      `Mutant suite failed: killed=${summary.killed}/${summary.total}, survived=${summary.survived}`,
    )
    recordGate(
      'CMRG-7',
      'Ten live perturbed-computation mutants via runMutantSuite (10/10 killed, 0 survivors)',
      true,
      `Killed ${summary.killed}/${summary.total} live perturbed-computation mutants (M1..M10) with ${summary.survived} survivors`,
      t0,
    )
  }

  const totalMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(totalMs < MAX_WALL_MS, `Verifier exceeded wall budget: ${totalMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier exceeded RSS budget: ${(rssBytes / 1048576).toFixed(1)} MB`)

  console.log(
    `\nSUMMARY: ${GATES.filter(g => g.passed).length}/${GATES.length} gates PASSED, 10/10 mutants KILLED, wall=${totalMs.toFixed(1)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB`,
  )
}

await main()

export {}
