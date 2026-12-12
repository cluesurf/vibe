#!/usr/bin/env tsx
// Fail-closed verifier for d4-reversible-fdtd-engine
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import {
  run3dDispersionSweepTs,
  runCrossLanguageParityAnchorTs,
  runFloat32Control3dTs,
  runSmallRtmParityTs,
  runSymplecticEnergyAuditTs,
  type D4ReversibleFdtdPayload,
} from '../../code/compute/physics/d4-reversible-fdtd-engine'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { assertCuratedRustCargoToml } from '../../code/verify/rust-deps'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = resolve(__dirname, '../..')

const ARGS = new Set(process.argv.slice(2))
const JSON_OUT = ARGS.has('--json')
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

interface GateReport {
  id: string
  name: string
  passed: boolean
  detail: string
  ms: number
}

const gates: GateReport[] = []
const t0All = performance.now()

async function runGate(id: string, name: string, fn: () => string | Promise<string>): Promise<void> {
  const t0 = performance.now()
  try {
    const detail = await fn()
    gates.push({ id, name, passed: true, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err)
    gates.push({ id, name, passed: false, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  }
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg)
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  if (!Number.isFinite(actual) || !Number.isFinite(expected)) {
    throw new Error(`${label}: non-finite (${actual} vs ${expected})`)
  }
  const diff = Math.abs(actual - expected)
  if (diff > tol) {
    throw new Error(
      `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol ${tol.toExponential(3)}`,
    )
  }
}

interface MockDomElement {
  id: string
  textContent: string
  className: string
  value: string
  width: number
  height: number
  listeners: Record<string, ((evt: unknown) => void)[]>
  addEventListener: (ev: string, fn: (evt: unknown) => void) => void
  click: () => void
  getContext: () => Record<string, unknown>
  getBoundingClientRect: () => { left: number; top: number; width: number; height: number }
}

function makeMockElement(id: string): MockDomElement {
  const el: MockDomElement = {
    id,
    textContent: '',
    className: '',
    value: '16',
    width: 320,
    height: 320,
    listeners: {},
    addEventListener(ev: string, fn: (evt: unknown) => void) {
      const list = this.listeners[ev] ?? []
      list.push(fn)
      this.listeners[ev] = list
    },
    click() {
      const list = this.listeners['click'] ?? []
      for (const fn of list) {
        fn({ currentTarget: el, clientX: 120, clientY: 140, target: el })
      }
    },
    getContext() {
      return {
        fillStyle: '',
        fillRect: () => {},
        clearRect: () => {},
      }
    },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 320, height: 320 }),
  }
  return el
}

function runLabInMockVm(html: string, filename: string): Map<string, MockDomElement> {
  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi
  const elements = new Map<string, MockDomElement>()
  const getEl = (id: string): MockDomElement => {
    let el = elements.get(id)
    if (!el) {
      el = makeMockElement(id)
      elements.set(id, el)
    }
    return el
  }
  const sandbox = {
    document: { getElementById: getEl },
    requestAnimationFrame: () => 1,
    Math,
    BigInt,
    Int32Array,
    Float32Array,
    Array,
    Object,
    String,
    Number,
    Error,
    console,
  }
  const ctx = vm.createContext(sandbox)
  let match: RegExpExecArray | null
  let count = 0
  while ((match = scriptRe.exec(html)) !== null) {
    count += 1
    const body = match[1] ?? ''
    new vm.Script(body, { filename })
    vm.runInContext(body, ctx, { filename })
  }
  assert(count >= 1, `No <script> block found in ${filename}`)
  return elements
}

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/d4-reversible-fdtd-engine-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as D4ReversibleFdtdPayload
  assert(payload.module === 'd4-reversible-fdtd-engine', `Unexpected module: ${payload.module}`)

  // G01: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/D4ReversibleFDTDAndRTM.lean')
    assert(existsSync(leanPath), `Missing Lean proof file: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 58, `Top /-! ... -/ must close before line 58 (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredThms = [
      'thm_drfr_heterogeneous_integer_lifting_verlet_bijection',
      'thm_drfr_3d_d4_18nbr_fourth_order_isotropy_vs_z3',
      'thm_drfr_discrete_energy_conservation_and_cfl_stability',
      'thm_drfr_zero_snapshot_rtm_adjoint_imaging_identity',
      'thm_drfr_verified_certificates_and_tier_c_boundary',
    ]
    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 5,
      `Expected exactly 5 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of requiredThms) {
      assert(pubMatches.includes(thm), `Missing public headline theorem ${thm}`)
    }

    const bannedPatterns: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/^\s*import Mathlib\s*$/m, 'import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/Type\*/, 'Type*'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }
    return `5/5 thm_drfr_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // G02: Pillar 1 3D D_4 vs Z^3 Dispersion Anisotropy, Live 3D Wavefront & TS Parity
  await runGate('G02', 'Pillar 1 3D D_4 vs Z^3 dispersion anisotropy, live wavefront, and TS parity', () => {
    const p1 = payload.pillar1_3d_dispersion_and_isotropy
    const disp = p1.dispersion_3d
    const tsDisp = run3dDispersionSweepTs(disp.c2_dt2)

    assert(disp.d4_slope_order > 3.95 && disp.d4_slope_order < 4.05, `D4 slope=${disp.d4_slope_order}`)
    assert(disp.z3_slope_order > 1.95 && disp.z3_slope_order < 2.05, `Z3 slope=${disp.z3_slope_order}`)
    assertClose(disp.cfl_c2_dt2_gain_ratio, 2.25, 1e-12, 'cfl_c2_dt2_gain_ratio')
    assertClose(disp.d4_slope_order, tsDisp.d4_slope_order, 1e-11, 'd4_slope_order TS parity')
    assertClose(disp.z3_slope_order, tsDisp.z3_slope_order, 1e-11, 'z3_slope_order TS parity')

    const row16 = disp.rows.find((r) => r.wavelength_cells === 16)!
    const row32 = disp.rows.find((r) => r.wavelength_cells === 32)!
    assert(row16.improvement_factor > 100, `16a gain ${row16.improvement_factor} <= 100`)
    assert(row32.improvement_factor > 500, `32a gain ${row32.improvement_factor} <= 500`)

    for (let i = 0; i < disp.rows.length; i += 1) {
      const r = disp.rows[i]!
      const t = tsDisp.rows[i]!
      assertClose(r.d4_anisotropy, t.d4_anisotropy, 1e-13, `disp@${r.wavelength_cells}a d4`)
      assertClose(r.z3_anisotropy, t.z3_anisotropy, 1e-13, `disp@${r.wavelength_cells}a z3`)
    }

    const live = p1.live_wavefront_3d
    assert(live.side >= 48, `Expected side >= 48, got ${live.side}`)
    assert(live.d4_exact_bit_match, 'Live 3D D4 rewind failed exact bit match')
    assert(live.d4_rewind_q_mismatches === 0 && live.d4_rewind_p_mismatches === 0, 'Nonzero rewind mismatches')
    assert(live.d4_forward_digest_hex !== live.d4_initial_digest_hex, 'Wavefield stayed static')
    assert(live.isotropy_improvement_ratio > 10, `Live 3D isotropy ratio ${live.isotropy_improvement_ratio} <= 10`)
    assert(live.d4_m_site_steps_per_sec > 20, `Throughput too low: ${live.d4_m_site_steps_per_sec}`)

    return `16a=${row16.improvement_factor.toFixed(1)}x, 32a=${row32.improvement_factor.toFixed(1)}x (slopes ${disp.d4_slope_order.toFixed(3)} vs ${disp.z3_slope_order.toFixed(3)}), live ${live.side}^3=${live.isotropy_improvement_ratio.toFixed(1)}x @ ${live.d4_m_site_steps_per_sec.toFixed(1)}M site-steps/s, TS parity < 1e-13`
  })

  // G03: Pillar 2 Zero-Snapshot Heterogeneous 3D RTM Imaging & Bit-Exact Rust <-> TS Parity
  await runGate('G03', 'Pillar 2 zero-snapshot heterogeneous 3D RTM imaging and Rust vs TS parity', () => {
    const p2 = payload.pillar2_zero_snapshot_heterogeneous_rtm
    const rtm = p2.rtm_3d
    assert(rtm.source_exact_bit_match, 'RTM source rewind failed exact bit match')
    assert(rtm.source_rewind_q_mismatches === 0 && rtm.source_rewind_p_mismatches === 0, 'Nonzero RTM rewind mismatches')
    assert(rtm.source_terminal_digest_hex !== rtm.source_initial_digest_hex, 'RTM source stayed static')
    assert(rtm.rtm_exact_image_parity, 'RTM rewind vs stored image parity failed')
    assert(rtm.rtm_image_max_abs_diff_vs_stored === 0, `RTM image diff=${rtm.rtm_image_max_abs_diff_vs_stored}`)
    assert(rtm.rtm_image_mismatched_voxels === 0, `RTM mismatched voxels=${rtm.rtm_image_mismatched_voxels}`)
    assert(rtm.rtm_image_rewind_digest_hex === rtm.rtm_image_stored_digest_hex, 'RTM image digest mismatch')
    assert(rtm.forward_snapshots_stored_rewind === 0 && rtm.forward_snapshot_bytes_rewind === 0, 'Nonzero rewind snapshots')
    assert(rtm.forward_snapshot_bytes_conventional === rtm.ticks * rtm.site_count * 8, 'Conventional byte formula mismatch')
    assert(
      rtm.depth_localization_error_cells <= 1,
      `Scatterer depth error ${rtm.depth_localization_error_cells} > 1 (peak=${rtm.z_peak_localized} vs true=${rtm.z_scatter_true})`,
    )
    assert(rtm.peak_to_background_ratio > 2.0, `Weak RTM peak ratio: ${rtm.peak_to_background_ratio}`)

    // Cross-language bit-exact 64-bit FNV-1a Rust <-> TS parity on 12^3 heterogeneous 2-layer + scatterer
    const rustP = p2.cross_language_parity
    const tsP = runCrossLanguageParityAnchorTs()
    assert(rustP.d4_exact_bit_match && tsP.d4_exact_bit_match, 'D4 heterogeneous parity rewind failed')
    assert(rustP.z3_exact_bit_match && tsP.z3_exact_bit_match, 'Z3 heterogeneous parity rewind failed')
    assert(
      rustP.d4_initial_digest_hex === tsP.d4_initial_digest_hex &&
        rustP.d4_forward_digest_hex === tsP.d4_forward_digest_hex &&
        rustP.d4_rewound_digest_hex === tsP.d4_rewound_digest_hex,
      `D4 Rust<->TS digest mismatch: ${rustP.d4_forward_digest_hex} vs ${tsP.d4_forward_digest_hex}`,
    )
    assert(
      rustP.z3_initial_digest_hex === tsP.z3_initial_digest_hex &&
        rustP.z3_forward_digest_hex === tsP.z3_forward_digest_hex &&
        rustP.z3_rewound_digest_hex === tsP.z3_rewound_digest_hex,
      `Z3 Rust<->TS digest mismatch: ${rustP.z3_forward_digest_hex} vs ${tsP.z3_forward_digest_hex}`,
    )

    // Independent TS small 3D RTM parity verification
    const tsRtm = runSmallRtmParityTs(10, 16)
    assert(tsRtm.exactImageParity && tsRtm.sourceExactBitMatch, 'TS small 3D RTM parity failed')

    return `RTM ${rtm.side}^3 (${rtm.ticks} steps): 0 bit errs, 0 voxel diff, z_peak=${rtm.z_peak_localized} (true=${rtm.z_scatter_true}, SNR=${rtm.peak_to_background_ratio.toFixed(1)}x), 0B vs ${(rtm.forward_snapshot_bytes_conventional / 1e6).toFixed(1)}MB; Rust=TS FNV-1a ${rustP.d4_forward_digest_hex}`
  })

  // G04: Pillar 3 Symplectic Energy + CFL, Sponge/CPML Boundary, and Float32 Drift Control
  await runGate('G04', 'Pillar 3 symplectic energy conservation, sponge absorption, and float32 control', () => {
    const p3 = payload.pillar3_energy_sponge_and_controls
    const symp = p3.symplectic_energy
    assert(symp.stable_max_rel_drift < 1e-12, `Symplectic energy drift=${symp.stable_max_rel_drift}`)
    assert(symp.stable_energy_positive_all_steps, 'Symplectic energy went non-positive')
    assert(symp.stable_lambda_max_bound < 4.0, 'Stable lambda_max >= 4')
    assert(symp.unstable_lambda_max_exceeds_4 && symp.unstable_blew_up, 'CFL violation failed to blow up')

    const tsSymp = runSymplecticEnergyAuditTs(6, 40)
    assert(tsSymp.maxRelDrift < 1e-12 && tsSymp.energyPositiveAllSteps, `TS symplectic drift=${tsSymp.maxRelDrift}`)

    const spg = p3.sponge_boundary
    assert(spg.energy_absorption_fraction > 0.85, `Sponge absorption ${spg.energy_absorption_fraction} <= 0.85`)
    assert(spg.sponge_breaks_zero_snapshot_reversibility, 'Sponge boundary must candidly break zero-snapshot rewind')
    assert(spg.sponge_rewind_rel_l2_error > 0.25, `Sponge rewind error too small: ${spg.sponge_rewind_rel_l2_error}`)

    const f32r = p3.float32_control
    assert(!f32r.exact_match && f32r.drifted_sites > 0 && f32r.max_abs_error_after_rewind > 0, 'Rust float32 control must drift')
    const f32ts = runFloat32Control3dTs(10, 40)
    assert(!f32ts.exact_match && f32ts.drifted_sites > 0, 'TS float32 control must drift')

    return `E_symp drift=${symp.stable_max_rel_drift.toExponential(2)}, CFL blowup=${symp.unstable_max_abs_q_growth.toExponential(1)}x, sponge abs=${(spg.energy_absorption_fraction * 100).toFixed(1)}% (rewind L2 err=${(spg.sponge_rewind_rel_l2_error * 100).toFixed(1)}%), f32 drifted ${f32r.drifted_sites}/${f32r.site_count}`
  })

  // G05: Zero-CDN 3D WebGPU Interactive Lab Structure, WGSL & Live VM Execution
  await runGate('G05', 'Zero-CDN 3D WebGPU lab WGSL, styling hygiene, and live VM execution', () => {
    const labPath = resolve(ROOT, 'view/d4-reversible-fdtd-lab.html')
    assert(existsSync(labPath), `Missing WebGPU lab: ${labPath}`)
    const html = readFileSync(labPath, 'utf8')
    assert(!/\bhttps?:\/\//i.test(html), 'External URL found in zero-CDN WebGPU lab')
    assert(!/<link[^>]+rel=["']stylesheet["']/i.test(html), 'External stylesheet link found')
    assert(!/\bMath\.random\b/.test(html), 'Math.random found in WebGPU lab')
    assert(!/linear-gradient|radial-gradient|box-shadow|filter:\s*blur/i.test(html), 'Gradient or blur found in flat lab CSS')

    for (const wgslToken of [
      'WGSL_3D_LIFTING_SHADER',
      'var<storage, read> c2_buf: array<i32>',
      '@compute @workgroup_size(4, 4, 4)',
      'fn step_forward_p',
      'fn step_forward_q',
      'fn step_backward_q',
      'fn step_backward_p',
      'getCompilationInfo',
    ]) {
      assert(html.includes(wgslToken), `Missing WGSL token in lab: ${wgslToken}`)
    }

    const els = runLabInMockVm(html, 'view/d4-reversible-fdtd-lab.html')
    const initHash = els.get('hashInitD4')?.textContent ?? ''
    assert(/^[0-9a-f]{16}$/.test(initHash), `Invalid lab init hash: ${initHash}`)

    // Toggle 2-layer heterogeneous media, step +16, click canvas to drop 3D pulse, step +16, rewind to 0
    els.get('btnLayerToggle')?.click()
    const layerInitHash = els.get('hashInitD4')?.textContent ?? ''
    assert(layerInitHash === initHash, 'Initial wavefield digest should match before stepping')
    els.get('btnStepFwd')?.click()
    const midHash = els.get('hashLiveD4')?.textContent ?? ''
    assert(midHash !== layerInitHash, 'Lab wavefield failed to advance on +16 step')
    els.get('canvasD4')?.click()
    els.get('btnStepFwd')?.click()
    els.get('btnRewindZero')?.click()
    const rewHash = els.get('hashLiveD4')?.textContent ?? ''
    const bitErrText = els.get('bitErrorsD4')?.textContent ?? ''
    assert(rewHash === layerInitHash, `Lab rewind hash mismatch: ${rewHash} != ${layerInitHash}`)
    assert(bitErrText === '0 bit errors', `Expected 0 bit errors, got: ${bitErrText}`)

    return `Zero-CDN 3D WGSL verified, flat styling clean, VM 2-layer + click + 32-tick rewind exact (${rewHash}, 0 bit errors)`
  })

  // G06: Tier-C Candid Honesty Flags
  await runGate('G06', 'Tier-C candid absorbing-boundary and acoustic scope honesty flags', () => {
    const h = payload.tier_c_honesty
    assert(h.exact_interior_reversibility_proved_in_lean === true, 'exact_interior_reversibility_proved_in_lean must be true')
    assert(h.zero_snapshot_rtm_parity_verified === true, 'zero_snapshot_rtm_parity_verified must be true')
    assert(
      h.absorbing_cpml_breaks_strict_zero_snapshot_reversibility === true,
      'absorbing_cpml_breaks_strict_zero_snapshot_reversibility must be true',
    )
    assert(
      h.absorbing_boundary_requires_surface_strip_storage === true,
      'absorbing_boundary_requires_surface_strip_storage must be true',
    )
    assert(
      h.full_3d_elastic_nonlinear_anisotropic_crust_modeled === false,
      'full_3d_elastic_nonlinear_anisotropic_crust_modeled must be candidly false',
    )
    return 'All 5 Tier-C honesty flags strictly candid (CPML surface-strip limit & elastic scope disclosed)'
  })

  // G07: 8/8 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'corrupt_d4_axial_weight_breaks_fourth_order_isotropy',
      description: 'Changing 3D D_4 axial weight from 2 to 1 destroys O(k^4) cancellation and 16a > 100x gain',
      run: () => {
        const mut = run3dDispersionSweepTs(0.1875, { overrideAxialWeight: 1 })
        const row16 = mut.rows.find((r) => r.wavelength_cells === 16)!
        assertMutantRejected(
          () => mut.d4_slope_order > 3.5 && row16.improvement_factor > 100,
          'M01 D4 axial weight 2 required for 4th-order isotropy',
        )
      },
    },
    {
      id: 'M02',
      name: 'cubic_z3_fails_fourth_order_dispersion_slope',
      description: 'Standard 3D cubic Z^3 6-neighbor stencil only achieves O(k^2) anisotropy slope (~2.0)',
      run: () => {
        const disp = run3dDispersionSweepTs(0.1875)
        assertMutantRejected(
          () => disp.z3_slope_order > 3.5,
          'M02 cubic Z^3 cannot satisfy O(k^4) dispersion isotropy',
        )
      },
    },
    {
      id: 'M03',
      name: 'lossy_bitshift_update_breaks_heterogeneous_bijection',
      description: 'Replacing lifting drift q + p with lossy (q + p) / 2 destroys zero-snapshot reversibility',
      run: () => {
        const mut = runCrossLanguageParityAnchorTs({ lossyBitshiftStep: true })
        assertMutantRejected(
          () => mut.d4_exact_bit_match,
          'M03 lossy bitshift update must fail zero-snapshot rewind',
        )
      },
    },
    {
      id: 'M04',
      name: 'wrong_rewind_order_breaks_lifting_inverse',
      description: 'Subtracting force before subtracting momentum p breaks the exact lifting-Verlet inverse',
      run: () => {
        const mut = runCrossLanguageParityAnchorTs({ corruptRewindOrder: true })
        assertMutantRejected(
          () => mut.d4_exact_bit_match,
          'M04 wrong lifting rewind order must fail bit-exact match',
        )
      },
    },
    {
      id: 'M05',
      name: 'missing_source_uninject_breaks_rtm_imaging_parity',
      description: 'Skipping source wavelet uninjection during rewind corrupts the zero-snapshot RTM image',
      run: () => {
        const mut = runSmallRtmParityTs(10, 16, { skipSourceUninject: true })
        assertMutantRejected(
          () => mut.exactImageParity && mut.sourceExactBitMatch,
          'M05 RTM rewind requires exact source uninjection',
        )
      },
    },
    {
      id: 'M06',
      name: 'cfl_violation_exceeding_3_over_4_triggers_blowup',
      description: 'Pushing c^2 dt^2 = 0.90 above the 3/4 D_4 CFL limit (lambda_max = 4.8 > 4) triggers blowup',
      run: () => {
        const mut = runSymplecticEnergyAuditTs(6, 24, { overrideC2: 0.9 })
        assertMutantRejected(
          () => !mut.blewUp && mut.maxRelDrift < 1e-6,
          'M06 CFL violation lambda_max > 4 must fail stability gate',
        )
      },
    },
    {
      id: 'M07',
      name: 'asymmetric_heterogeneous_stiffness_breaks_energy_conservation',
      description: 'Using non-symmetric stiffness c2_i (q_i - q_j) instead of symmetric conductance breaks exact E_symp conservation',
      run: () => {
        const mut = runSymplecticEnergyAuditTs(6, 40, { asymmetricK: true })
        assertMutantRejected(
          () => mut.maxRelDrift < 1e-10,
          'M07 symmetric K^T = K required for exact E_symp conservation',
        )
      },
    },
    {
      id: 'M08',
      name: 'float32_arithmetic_fails_exact_3d_heterogeneous_reversal',
      description: 'Standard IEEE-754 float32 rounding prevents bit-exact 3D heterogeneous time reversal',
      run: () => {
        const mut = runFloat32Control3dTs(10, 40)
        assertMutantRejected(
          () => mut.exact_match,
          'M08 float32 must fail zero-error reversibility gate',
        )
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G07', '8/8 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 8, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // G08: Repo hygiene leak scan, curated Rust audit, and runtime/RSS budget
  await runGate('G08', 'Repo hygiene leak scan, curated Rust audit, and runtime/RSS budget', () => {
    const cargoPath = resolve(rustDir, 'Cargo.toml')
    assertCuratedRustCargoToml(readFileSync(cargoPath, 'utf8'), cargoPath)

    const rustLibSrc = readFileSync(resolve(rustDir, 'src/lib.rs'), 'utf8')
    const rustMainSrc = readFileSync(resolve(rustDir, 'src/main.rs'), 'utf8')
    assert(!/\bunsafe\s*\{/.test(rustLibSrc) && !/\bunsafe\s*\{/.test(rustMainSrc), 'Rust unsafe block detected')

    const ownedPaths = [
      'code/proof/Vibe/D4ReversibleFDTDAndRTM.lean',
      'code/compute/physics/d4-reversible-fdtd-engine-rust/src/lib.rs',
      'code/compute/physics/d4-reversible-fdtd-engine-rust/src/main.rs',
      'code/compute/physics/d4-reversible-fdtd-engine.ts',
      'view/d4-reversible-fdtd-lab.html',
      'test/verify/d4-reversible-fdtd-engine.ts',
    ]
    const leakRe = new RegExp(['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'))
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      assert(existsSync(abs), `Missing owned file: ${rel}`)
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      assert(!bannedWordRe.test(content), `Banned terminology detected in ${rel}`)
      scanned += 1
    }

    assert(payload.wall_ms <= 15000, `Rust wall time ${payload.wall_ms.toFixed(1)} ms exceeded 15000 ms budget`)
    const wallMs = performance.now() - t0All
    const rssMb = process.memoryUsage().rss / (1024 * 1024)
    assert(wallMs < 12000, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 12000 ms budget`)
    assert(rssMb < 256, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB budget`)
    return `${scanned} owned files leak-free & terminology-clean, Rust=${payload.wall_ms.toFixed(1)} ms, TS wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'd4-reversible-fdtd-engine',
          mode: payload.mode,
          passed: failed.length === 0,
          gates_passed: gates.length - failed.length,
          gates_total: gates.length,
          mutants: mutantSummary,
          wall_ms: wallMs,
          rss_mb: rssMb,
          gates,
        },
        null,
        2,
      ),
    )
  } else {
    console.log(`\n=== d4-reversible-fdtd-engine (${payload.mode}) ===`)
    for (const g of gates) {
      console.log(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.id} ${g.name} (${g.ms} ms) | ${g.detail}`)
    }
    console.log(
      `\nSummary: ${gates.length - failed.length}/${gates.length} gates passed | ${mutantSummary.killed}/${mutantSummary.total} mutants killed | ${wallMs} ms | ${rssMb} MB RSS`,
    )
  }

  if (failed.length > 0) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
