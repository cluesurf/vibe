// =================================================================================================
// ZERO-SNAPSHOT EXACT-ARITHMETIC D_4 ISOTROPIC ROLLBACK WAVE ENGINE & PLAYGROUNDS: VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess),
// zero working-directory dependence (import.meta.url), fast (< 12 s, < 256 MB RSS), fail-closed.
//
// Verifies:
//   - Live TS kernel `code/compute/isotropic-rollback-wave-engine.ts`
//   - Zero-dep Rust crate `code/compute/physics/isotropic-rollback-wave-rust/`
//     (exact bit-for-bit 64-bit FNV-1a checksum parity across TS & Rust + 16^4/2 & 1000-tick runs)
//   - All four standalone zero-CDN HTML/JS browser playgrounds under `view/`
//     (JS syntax, zero external CDN URLs, zero Math.random, zero private paths, live VM execution)
//   - Static Grade-A Lean 4.35.0 hygiene of `code/proof/Vibe/IsotropicRollbackWaveEngine.lean` (5 thms)
//   - Technical dossier `note/isotropic-rollback-wave-engine.md`
//   - 10/10 live perturbed-computation negative-control mutants KILLED (`runMutantSuite`)
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import {
  ExactIsotropicWaveEngine,
  auditD4FourthMomentIsotropy,
  runDispersionAnisotropyAudit,
  runFloat32LossyControl,
  runLiveWavefrontIsotropyAudit,
  runMultiplayerRollbackNetcodeAudit,
  runZeroSnapshotRollbackAudit,
} from '../../code/compute/isotropic-rollback-wave-engine'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { scanFiles } from '../../task/check-private'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')

const TS_LIB_PATH = resolve(REPO_ROOT, 'code/compute/isotropic-rollback-wave-engine.ts')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/IsotropicRollbackWaveEngine.lean')
const RUST_CARGO_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/isotropic-rollback-wave-rust/Cargo.toml',
)
const RUST_SRC_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/isotropic-rollback-wave-rust/src/main.rs',
)
const RUST_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/isotropic-rollback-wave-rust/results-smoke.json',
)
const RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/isotropic-rollback-wave-rust/results-full.json',
)
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/isotropic-rollback-wave-engine.md')

const PLAYGROUND_PATHS = [
  resolve(REPO_ROOT, 'view/vibenet-playground.html'),
  resolve(REPO_ROOT, 'view/coxeter-crdt-playground.html'),
  resolve(REPO_ROOT, 'view/d4-rollback-wave-playground.html'),
  resolve(REPO_ROOT, 'view/qutrit-zx-holographic-playground.html'),
] as const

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

interface RustRollbackRow {
  readonly kind: string
  readonly side: number
  readonly site_count: number
  readonly forward_ticks: number
  readonly snapshots_stored: number
  readonly snapshot_bytes_saved_60f: number
  readonly initial_digest_hex: string
  readonly forward_digest_hex: string
  readonly rewound_digest_hex: string
  readonly q_mismatches: number
  readonly p_mismatches: number
  readonly exact_bit_match: boolean
  readonly max_abs_q_forward: number
  readonly max_abs_p_forward: number
  readonly wall_ms: number
  readonly site_steps_per_sec: number
}

interface RustNetcodeRow {
  readonly kind: string
  readonly side: number
  readonly site_count: number
  readonly t_inject: number
  readonly lag_ticks: number
  readonly t_final: number
  readonly snapshots_stored: number
  readonly snapshot_bytes_saved: number
  readonly authoritative_digest_hex: string
  readonly rolled_back_digest_hex: string
  readonly unpatched_predicted_digest_hex: string
  readonly q_mismatches: number
  readonly p_mismatches: number
  readonly exact_match_with_authoritative: boolean
  readonly diverged_from_unpatched: boolean
  readonly wall_ms: number
}

interface RustPayload {
  readonly mode: string
  readonly wall_ms: number
  readonly dispersion_4d: {
    readonly d4_slope_order: number
    readonly z4_slope_order: number
    readonly rows: readonly {
      readonly k_mag: number
      readonly wavelength_cells: number
      readonly d4_anisotropy: number
      readonly z4_anisotropy: number
      readonly improvement_factor: number
    }[]
  }
  readonly live_wavefront_isotropy: {
    readonly side_4d: number
    readonly ticks_4d: number
    readonly d4_orbit_pair_rel_diff: number
    readonly z4_orbit_pair_rel_diff: number
    readonly d4_non_orbit_pair_rel_diff: number
    readonly z4_non_orbit_pair_rel_diff: number
    readonly side_3d: number
    readonly ticks_3d: number
    readonly d4_slice_3d_rel_diff: number
    readonly z3_rel_diff: number
    readonly side_2d: number
    readonly ticks_2d: number
    readonly d4_slice_2d_rel_diff: number
    readonly z2_rel_diff: number
  }
  readonly rollback_benchmarks: readonly RustRollbackRow[]
  readonly netcode_rollback_benchmarks: readonly RustNetcodeRow[]
  readonly float32_lossy_control: {
    readonly side: number
    readonly ticks: number
    readonly max_abs_error_after_rewind: number
    readonly drifted_sites: number
    readonly exact_match: boolean
  }
}

interface PlaygroundAuditResult {
  readonly file: string
  readonly scriptCount: number
  readonly syntaxOk: boolean
  readonly externalUrlHits: number
  readonly mathRandomHits: number
  readonly privatePathHits: number
}

function auditPlaygroundHtml(fileName: string, html: string): PlaygroundAuditResult {
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
  let scriptCount = 0
  let externalUrlHits = 0
  let mathRandomHits = 0
  let privatePathHits = 0

  if (/\bhttps?:\/\//i.test(html)) externalUrlHits++
  if (/<link[^>]+rel=["']stylesheet["']/i.test(html)) externalUrlHits++
  if (/\/(Users|home)\/[A-Za-z0-9._-]+\//.test(html)) privatePathHits++

  let match: RegExpExecArray | null
  while ((match = scriptRe.exec(html)) !== null) {
    scriptCount++
    const attrs = match[1] ?? ''
    const body = match[2] ?? ''
    if (/\bsrc\s*=/i.test(attrs)) externalUrlHits++
    if (/\bMath\.random\b/.test(body)) mathRandomHits++
    // Parse with Node vm.Script to guarantee valid JS syntax
    new vm.Script(body, { filename: fileName })
  }

  return {
    file: fileName,
    scriptCount,
    syntaxOk: scriptCount >= 1,
    externalUrlHits,
    mathRandomHits,
    privatePathHits,
  }
}

interface MockElement {
  id: string
  textContent: string
  innerHTML: string
  className: string
  value: string
  max: string
  width: number
  height: number
  classList: { toggle: (c: string, f?: boolean) => void }
  listeners: Record<string, ((evt: unknown) => void)[]>
  children: MockElement[]
  addEventListener: (ev: string, fn: (evt: unknown) => void) => void
  click: () => void
  getContext: () => Record<string, unknown>
  appendChild: (child: MockElement) => void
  querySelectorAll: () => readonly unknown[]
  getAttribute: () => string
  getBoundingClientRect: () => { left: number; top: number; width: number; height: number }
}

function makeMockElement(id: string): MockElement {
  let htmlStore = ''
  const children: MockElement[] = []
  const el: MockElement = {
    id,
    textContent: '',
    get innerHTML() {
      return htmlStore
    },
    set innerHTML(v: string) {
      htmlStore = v
      if (v === '') children.length = 0
    },
    className: '',
    value: 'let d = (\\x. x + x) in d (d (3 + 4))',
    max: '0',
    width: 384,
    height: 384,
    classList: { toggle: () => {} },
    listeners: {},
    children,
    addEventListener(ev: string, fn: (evt: unknown) => void) {
      const list = this.listeners[ev] ?? []
      list.push(fn)
      this.listeners[ev] = list
    },
    click() {
      const list = this.listeners['click'] ?? []
      for (const fn of list) {
        fn({
          currentTarget: el,
          clientX: 100,
          clientY: 100,
          target: el,
        })
      }
    },
    getContext() {
      return {
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        font: '',
        textAlign: '',
        textBaseline: '',
        fillRect: () => {},
        clearRect: () => {},
        beginPath: () => {},
        arc: () => {},
        moveTo: () => {},
        lineTo: () => {},
        quadraticCurveTo: () => {},
        stroke: () => {},
        fill: () => {},
        fillText: () => {},
        save: () => {},
        restore: () => {},
        setLineDash: () => {},
      }
    },
    appendChild: (child: MockElement) => {
      children.push(child)
    },
    querySelectorAll: () => [],
    getAttribute: () => '0',
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 384, height: 384 }),
  }
  return el
}

function runPlaygroundInMockVm(html: string, filename: string): Map<string, MockElement> {
  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi
  const elements = new Map<string, MockElement>()
  const getEl = (id: string): MockElement => {
    let el = elements.get(id)
    if (!el) {
      el = makeMockElement(id)
      elements.set(id, el)
    }
    return el
  }
  const sandbox = {
    document: {
      getElementById: getEl,
      createElement: () => makeMockElement('dyn'),
    },
    requestAnimationFrame: () => 1,
    Math,
    BigInt,
    Int32Array,
    Int8Array,
    Float32Array,
    Map,
    Set,
    Array,
    Object,
    String,
    Number,
    Error,
    RegExp,
    console,
  }
  const ctx = vm.createContext(sandbox)
  let match: RegExpExecArray | null
  while ((match = scriptRe.exec(html)) !== null) {
    const body = match[1] ?? ''
    vm.runInContext(body, ctx, { filename })
  }
  return elements
}

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('ZERO-SNAPSHOT D_4 ISOTROPIC ROLLBACK WAVE ENGINE & PLAYGROUNDS: VERIFIER')
  console.log('=================================================================================')

  // Gate 1: Exact D_4 4th-Moment Isotropy & Derived 3D/2D Slice Isotropy
  {
    const t0 = performance.now()
    const m = auditD4FourthMomentIsotropy(false)
    assert(m.d4RootCount === 24, `expected 24 D4 roots, got ${m.d4RootCount}`)
    assert(m.d4SecondMomentDiag === 12 && m.d4SecondMomentOff === 0, 'D4 2nd moment mismatch')
    assert(m.d4FourthMomentAxial === 12 && m.d4FourthMomentMixed === 4, 'D4 4th moment mismatch')
    assert(m.d4IsotropicExact, 'D4 rank-4 256-component isotropy failed')
    assert(m.d4Slice3DWeightSum === 24 && m.d4Slice3DIsotropicExact, 'D4 3D slice isotropy failed')
    assert(m.d4Slice2DWeightSum === 20 && m.d4Slice2DIsotropicExact, 'D4 2D slice isotropy failed')
    assert(m.z4RootCount === 8 && m.z4FourthMomentAxial === 2 && m.z4FourthMomentMixed === 0 && m.z4FailsIsotropy, 'Z4 negative control failed')
    recordGate(
      'G1-MOMENTS',
      'Exact D_4 256-component rank-4 isotropy & derived 3D/2D slices vs Z^4',
      `D4: 24 roots, m4=${m.d4FourthMomentAxial}=3*${m.d4FourthMomentMixed}, 3D-slice wt=${m.d4Slice3DWeightSum}, 2D-slice wt=${m.d4Slice2DWeightSum}; Z4 control: m4=${m.z4FourthMomentAxial}!=3*${m.z4FourthMomentMixed}`,
      t0,
    )
  }

  // Gate 2: Analytical Fourier Dispersion O(k^4 a^4) vs O(k^2 a^2)
  {
    const t0 = performance.now()
    const disp = runDispersionAnisotropyAudit()
    assert(disp.d4SlopeOrder > 3.95 && disp.d4SlopeOrder < 4.05, `D4 slope=${disp.d4SlopeOrder}`)
    assert(disp.z4SlopeOrder > 1.95 && disp.z4SlopeOrder < 2.05, `Z4 slope=${disp.z4SlopeOrder}`)
    assert(disp.d4Slice3DSlopeOrder > 3.95 && disp.z3SlopeOrder < 2.05, '3D slice slope mismatch')
    assert(disp.d4Slice2DSlopeOrder > 3.95 && disp.z2SlopeOrder < 2.05, '2D slice slope mismatch')
    const row8a = at(disp.rows, 1)
    const row32a = at(disp.rows, 3)
    assert(row8a.d4ToZ4Improvement > 70, `expected >70x at lambda=8a, got ${row8a.d4ToZ4Improvement}`)
    assert(row32a.d4ToZ4Improvement > 1100, `expected >1100x at lambda=32a, got ${row32a.d4ToZ4Improvement}`)
    recordGate(
      'G2-DISPERSION',
      'Exact Fourier dispersion O(k^4 a^4) vs O(k^2 a^2) scaling across 4D, 3D, and 2D',
      `4D slopes: D4=${disp.d4SlopeOrder.toFixed(3)} vs Z4=${disp.z4SlopeOrder.toFixed(3)}; improvement: ${row8a.d4ToZ4Improvement.toFixed(1)}x at 8a, ${row32a.d4ToZ4Improvement.toFixed(1)}x at 32a`,
      t0,
    )
  }

  // Gate 3: Live Time-Domain Wavefront Equal-Radius Isotropy
  const liveIso = runLiveWavefrontIsotropyAudit(12, 10, 24, 14, 64, 28)
  {
    const t0 = performance.now()
    assert(
      liveIso.d4OrbitPairRelDiff * 20 < liveIso.z4OrbitPairRelDiff,
      `4D orbit pair failed: D4=${liveIso.d4OrbitPairRelDiff} vs Z4=${liveIso.z4OrbitPairRelDiff}`,
    )
    assert(
      liveIso.d4NonOrbitPairRelDiff * 10 < liveIso.z4NonOrbitPairRelDiff,
      `4D non-orbit pair failed: D4=${liveIso.d4NonOrbitPairRelDiff} vs Z4=${liveIso.z4NonOrbitPairRelDiff}`,
    )
    assert(
      liveIso.d4Slice3DRelDiff * 5 < liveIso.z3RelDiff,
      `3D pair failed: D4=${liveIso.d4Slice3DRelDiff} vs Z3=${liveIso.z3RelDiff}`,
    )
    assert(
      liveIso.d4Slice2DRelDiff * 20 < liveIso.z2RelDiff,
      `2D pair failed: D4=${liveIso.d4Slice2DRelDiff} vs Z2=${liveIso.z2RelDiff}`,
    )
    recordGate(
      'G3-LIVE-ISOTROPY',
      'Live integer time-domain equal-radius wavefront isotropy (4D, 3D, 2D)',
      `4D orb: ${(liveIso.d4OrbitPairRelDiff * 100).toFixed(2)}% vs ${(liveIso.z4OrbitPairRelDiff * 100).toFixed(2)}%; 4D non-orb: ${(liveIso.d4NonOrbitPairRelDiff * 100).toFixed(2)}% vs ${(liveIso.z4NonOrbitPairRelDiff * 100).toFixed(2)}%; 3D: ${(liveIso.d4Slice3DRelDiff * 100).toFixed(2)}% vs ${(liveIso.z3RelDiff * 100).toFixed(2)}%; 2D: ${(liveIso.d4Slice2DRelDiff * 100).toFixed(2)}% vs ${(liveIso.z2RelDiff * 100).toFixed(2)}%`,
      t0,
    )
  }

  // Gate 4: Zero-Snapshot Rollback Exactness (200 fwd + 200 back, 0 snapshots) & Float32 Control
  const rbD4_12 = runZeroSnapshotRollbackAudit('d4_4d', 12, 200)
  const rbZ4_12 = runZeroSnapshotRollbackAudit('z4_4d', 12, 200)
  const rbD4_3d = runZeroSnapshotRollbackAudit('d4_3d', 24, 200)
  const rbD4_2d = runZeroSnapshotRollbackAudit('d4_2d', 64, 200)
  const f32Ctrl = runFloat32LossyControl(32, 200)
  {
    const t0 = performance.now()
    for (const r of [rbD4_12, rbZ4_12, rbD4_3d, rbD4_2d]) {
      assert(r.exactBitMatch, `rollback failed for ${r.kind}`)
      assert(r.qMismatches === 0 && r.pMismatches === 0, `mismatches for ${r.kind}`)
      assert(r.snapshotsStored === 0, `snapshotsStored != 0 for ${r.kind}`)
      assert(r.forwardDigestHex !== r.initialDigestHex, `trivially static state for ${r.kind}`)
    }
    assert(!f32Ctrl.exactMatch && f32Ctrl.driftedSites === 1024, 'float32 negative control must drift')
    recordGate(
      'G4-ROLLBACK',
      'Zero-snapshot 200-tick forward + 200-tick backward exactness across 4D/3D/2D',
      `D4-4D(12)=${rbD4_12.initialDigestHex}, D4-3D(24)=${rbD4_3d.initialDigestHex}, D4-2D(64)=${rbD4_2d.initialDigestHex} (0 mismatches, 0 snapshots); Float32 control drifted ${f32Ctrl.driftedSites}/1024 sites`,
      t0,
    )
  }

  // Gate 5: Zero-Snapshot Multiplayer Rollback Netcode (tInject=140, lag=60, 0 snapshots)
  const ncD4_12 = runMultiplayerRollbackNetcodeAudit('d4_4d', 12, 140, 60)
  const ncD4_3d = runMultiplayerRollbackNetcodeAudit('d4_3d', 24, 140, 60)
  const ncD4_2d = runMultiplayerRollbackNetcodeAudit('d4_2d', 64, 140, 60)
  {
    const t0 = performance.now()
    for (const n of [ncD4_12, ncD4_3d, ncD4_2d]) {
      assert(n.exactMatchWithAuthoritative, `netcode mismatch on ${n.kind}`)
      assert(n.divergedFromUnpatched, `late input had no effect on ${n.kind}`)
      assert(n.qMismatches === 0 && n.pMismatches === 0 && n.snapshotsStored === 0, `nonzero drift on ${n.kind}`)
    }
    recordGate(
      'G5-NETCODE',
      'Zero-snapshot multiplayer rollback netcode equivalence (tInject=140, lag=60)',
      `4D D4=${ncD4_12.authoritativeDigestHex}, 3D D4=${ncD4_3d.authoritativeDigestHex}, 2D D4=${ncD4_2d.authoritativeDigestHex} (0 mismatches, 0 snapshots)`,
      t0,
    )
  }

  // Gate 6: Bit-Exact Cross-Language Rust <-> TypeScript Parity & Zero-Dep Crate Audit
  {
    const t0 = performance.now()
    assert(existsSync(RUST_CARGO_PATH), 'missing Cargo.toml')
    assert(existsSync(RUST_SRC_PATH), 'missing src/main.rs')
    assert(existsSync(RUST_SMOKE_PATH), 'missing results-smoke.json')
    assert(existsSync(RUST_FULL_PATH), 'missing results-full.json')

    const cargoText = readFileSync(RUST_CARGO_PATH, 'utf8')
    const depsBlock = cargoText.split('[dependencies]')[1]?.split('[')[0]?.trim() ?? ''
    assert(depsBlock === '', `Rust crate must have 0 dependencies, got: ${depsBlock}`)
    const rustSrc = readFileSync(RUST_SRC_PATH, 'utf8')
    assert(!/\bunsafe\b/.test(rustSrc), 'Rust src must contain 0 unsafe blocks')

    const smoke = JSON.parse(readFileSync(RUST_SMOKE_PATH, 'utf8')) as RustPayload
    const full = JSON.parse(readFileSync(RUST_FULL_PATH, 'utf8')) as RustPayload
    assert(smoke.mode === 'smoke' && full.mode === 'full', 'invalid rust json modes')

    const findRb = (kind: string, side: number, ticks: number): RustRollbackRow => {
      const row = full.rollback_benchmarks.find(
        r => r.kind === kind && r.side === side && r.forward_ticks === ticks,
      )
      assert(row !== undefined, `missing Rust rollback row ${kind} L=${side} T=${ticks}`)
      return row
    }
    const findNc = (kind: string, side: number): RustNetcodeRow => {
      const row = full.netcode_rollback_benchmarks.find(r => r.kind === kind && r.side === side)
      assert(row !== undefined, `missing Rust netcode row ${kind} L=${side}`)
      return row
    }

    // Exact bit-for-bit TS === Rust FNV-1a checksum parity!
    for (const [tsRow, rustRow] of [
      [rbD4_12, findRb('d4_4d', 12, 200)],
      [rbZ4_12, findRb('z4_4d', 12, 200)],
      [rbD4_3d, findRb('d4_3d', 24, 200)],
      [rbD4_2d, findRb('d4_2d', 64, 200)],
    ] as const) {
      assert(
        tsRow.initialDigestHex === rustRow.initial_digest_hex,
        `TS/Rust init digest mismatch on ${tsRow.kind}: ${tsRow.initialDigestHex} vs ${rustRow.initial_digest_hex}`,
      )
      assert(
        tsRow.forwardDigestHex === rustRow.forward_digest_hex,
        `TS/Rust fwd digest mismatch on ${tsRow.kind}: ${tsRow.forwardDigestHex} vs ${rustRow.forward_digest_hex}`,
      )
      assert(
        tsRow.rewoundDigestHex === rustRow.rewound_digest_hex,
        `TS/Rust rewind digest mismatch on ${tsRow.kind}: ${tsRow.rewoundDigestHex} vs ${rustRow.rewound_digest_hex}`,
      )
    }

    for (const [tsNc, rustNc] of [
      [ncD4_12, findNc('d4_4d', 12)],
      [ncD4_3d, findNc('d4_3d', 24)],
      [ncD4_2d, findNc('d4_2d', 64)],
    ] as const) {
      assert(
        tsNc.authoritativeDigestHex === rustNc.authoritative_digest_hex &&
          tsNc.rolledBackDigestHex === rustNc.rolled_back_digest_hex,
        `TS/Rust netcode digest mismatch on ${tsNc.kind}`,
      )
    }

    // Also verify Rust 16^4/2 = 32,768-site 4D D4 & 1000-tick stability rows
    const rb16 = findRb('d4_4d', 16, 200)
    const nc16 = findNc('d4_4d', 16)
    const rb1000 = findRb('d4_2d', 64, 1000)
    assert(rb16.site_count === 32768 && rb16.exact_bit_match && rb16.snapshots_stored === 0, 'Rust 16^4/2 rollback failed')
    assert(nc16.site_count === 32768 && nc16.exact_match_with_authoritative && nc16.snapshot_bytes_saved === 31457280, 'Rust 16^4/2 netcode failed')
    assert(rb1000.exact_bit_match && rb1000.max_abs_q_forward < 1_000_000, 'Rust 1000-tick stability failed')
    assert(!full.float32_lossy_control.exact_match && full.float32_lossy_control.drifted_sites === 1024, 'Rust float32 control failed')

    recordGate(
      'G6-RUST-PARITY',
      'Bit-exact TS <-> Rust 64-bit FNV-1a parity & zero-dep Rust 16^4/2 + 1000-tick audit',
      `100% bit-identical across all 7 TS/Rust rollback & netcode digests; Rust 16^4/2 (${rb16.site_count} sites) ran at ${(rb16.site_steps_per_sec / 1e6).toFixed(1)}M site-steps/s (total ${full.wall_ms.toFixed(1)} ms)`,
      t0,
    )
  }

  // Gate 7: Four Standalone Zero-CDN Interactive Browser Playgrounds
  {
    const t0 = performance.now()
    const summaries: string[] = []
    for (const p of PLAYGROUND_PATHS) {
      assert(existsSync(p), `missing playground ${p}`)
      const html = readFileSync(p, 'utf8')
      const res = auditPlaygroundHtml(p, html)
      assert(res.syntaxOk, `JS syntax failed in ${p}`)
      assert(res.externalUrlHits === 0, `external URLs found in ${p}`)
      assert(res.mathRandomHits === 0, `Math.random found in ${p}`)
      assert(res.privatePathHits === 0, `private path found in ${p}`)

      // Live VM execution + interactive button probe!
      const els = runPlaygroundInMockVm(html, p)

      if (p.endsWith('d4-rollback-wave-playground.html')) {
        const initHash = els.get('hashInitD4')?.textContent ?? ''
        assert(
          initHash === rbD4_2d.initialDigestHex,
          `d4 playground init hash ${initHash} != TS/Rust ${rbD4_2d.initialDigestHex}`,
        )
        assert(html.includes('2^31'), 'd4 playground must disclose Int32 2^31 precision bound')
        els.get('btnRun200')?.click()
        const fwdHash = els.get('hashLiveD4')?.textContent ?? ''
        assert(
          fwdHash === rbD4_2d.forwardDigestHex,
          `d4 playground +200 hash ${fwdHash} != TS/Rust ${rbD4_2d.forwardDigestHex}`,
        )
        els.get('btnRewind200')?.click()
        const rewHash = els.get('hashLiveD4')?.textContent ?? ''
        assert(
          rewHash === rbD4_2d.initialDigestHex,
          `d4 playground -200 hash ${rewHash} != init ${rbD4_2d.initialDigestHex}`,
        )
        // Interactive click at tick > 0 must be logged and inverted bit-exact on rewind
        els.get('btnStepFwd')?.click()
        els.get('canvasD4')?.click()
        els.get('btnStepFwd')?.click()
        els.get('btnStepBack')?.click()
        els.get('btnStepBack')?.click()
        assert(
          (els.get('hashLiveD4')?.textContent ?? '') === rbD4_2d.initialDigestHex,
          'd4 playground failed to invert logged canvas impulse on rewind',
        )
        // Netcode rollback must report exact Int32 1.97 MB RAM saved and update both D4 and Cubic
        els.get('btnNetcode')?.click()
        const ncBanner = els.get('verifyBanner')?.textContent ?? ''
        assert(
          ncBanner.includes('1.97 MB') && ncBanner.includes('EXACT MATCH') && ncBanner.includes('Cubic Auth='),
          `d4 netcode banner unexpected: ${ncBanner}`,
        )
        summaries.push(`d4-wave(hash=${initHash}, netcode=1.97MB)`)
      } else if (p.endsWith('coxeter-crdt-playground.html')) {
        els.get('btnCyclicScenario')?.click()
        els.get('btnSync')?.click()
        const badge = els.get('syncBadge')?.textContent ?? ''
        const cycles = els.get('cyclesBadge')?.textContent ?? ''
        const prevented = els.get('mPrevented')?.textContent ?? ''
        const movesBadge = els.get('movesBadge')?.textContent ?? ''
        assert(badge.startsWith('CONVERGED'), `CRDT playground failed to converge: ${badge}`)
        assert(cycles === 'Cycles: 0', `CRDT playground had cycles: ${cycles}`)
        assert(Number(prevented) >= 1, `CRDT playground did not prevent cycle: ${prevented}`)
        assert(movesBadge === 'Slot Relocations: 0', `unexpected movesBadge: ${movesBadge}`)
        // True from-scratch reverse-order audit on empty replicas
        els.get('btnRevAudit')?.click()
        const revBanner = els.get('statusBanner')?.textContent ?? ''
        assert(
          revBanner.includes('FRESH-REPLICA COMMUTATIVITY AUDIT') && revBanner.includes('EXACT MATCH'),
          `CRDT reverse audit failed: ${revBanner}`,
        )
        // 18-sibling fanout must produce 18 distinct collision-free codes and Coxeter words
        els.get('btnReset')?.click()
        for (let k = 0; k < 18; k++) els.get('aInsert')?.click()
        const slotRows = els.get('slotsA')?.children ?? []
        const activeCodes = new Set<string>()
        const activeWords = new Set<string>()
        let activeCount = 0
        for (const tr of slotRows) {
          if (!tr.innerHTML.includes('ACTIVE')) continue
          activeCount++
          const cells = [...tr.innerHTML.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(m => m[1] ?? '')
          activeCodes.add(cells[3] ?? '')
          activeWords.add(cells[4] ?? '')
        }
        assert(activeCount >= 22, `expected >= 22 active nodes after 18 inserts, got ${activeCount}`)
        assert(activeCodes.size === activeCount, `Potter code collision: ${activeCodes.size} != ${activeCount}`)
        assert(activeWords.size === activeCount, `Coxeter word collision: ${activeWords.size} != ${activeCount}`)
        // Deleting parent #1 must cascade-tombstone child #3 (zero unreachable ACTIVE orphans with code 0x00)
        els.get('btnReset')?.click()
        els.get('aDelete')?.click()
        const afterDelRows = els.get('slotsA')?.children ?? []
        const activeAfterDel = afterDelRows.filter(tr => tr.innerHTML.includes('ACTIVE'))
        assert(
          activeAfterDel.length === 3 && !activeAfterDel.some(tr => tr.innerHTML.includes('Docs')),
          `deleted parent #1 failed to cascade child #3 (Docs): active=${activeAfterDel.length}`,
        )
        summaries.push(`coxeter-crdt(${badge}, blocked=${prevented}, 18-sib-unique)`)
      } else if (p.endsWith('vibenet-playground.html')) {
        assert(!/\bcloneGraph\b/.test(html), 'vibenet must not use full-graph cloneGraph snapshots')
        const d0 = els.get('mDigest0')?.textContent ?? ''
        assert(d0.length === 8, `vibenet initial digest invalid: ${d0}`)
        els.get('btnRunAll')?.click()
        const resVal = els.get('mResult')?.textContent ?? ''
        assert(resVal === '28', `vibenet default expr expected 28, got ${resVal}`)
        els.get('btnRewindZero')?.click()
        const dRew = els.get('mDigestNow')?.textContent ?? ''
        assert(dRew === d0, `vibenet inverse wake-delta rewind mismatch: ${dRew} != ${d0}`)
        // Capture-avoiding beta reduction: (\x.\y. x + y) y must alpha-rename bound y -> y_1
        els.get('btnPresetCapture')?.click()
        const dCap0 = els.get('mDigest0')?.textContent ?? ''
        els.get('btnRunAll')?.click()
        const capRes = els.get('mResult')?.textContent ?? ''
        assert(
          capRes === '(\\y_1. (y + y_1))',
          `vibenet capture-avoiding beta failed: got ${capRes}`,
        )
        els.get('btnRewindZero')?.click()
        assert(
          (els.get('mDigestNow')?.textContent ?? '') === dCap0,
          'vibenet capture preset rewind failed',
        )
        // Genuine parallel disjoint beta redexes firing simultaneously in wave 1
        const exprEl = els.get('exprInput')
        if (exprEl) exprEl.value = '((\\x. x + 1) 2) + ((\\y. y * 3) 4)'
        els.get('btnCompile')?.click()
        const dPar0 = els.get('mDigest0')?.textContent ?? ''
        els.get('btnStep')?.click()
        assert(
          (els.get('mInteractions')?.textContent ?? '') === '2',
          `vibenet failed to fire 2 disjoint APP-LAM redexes in parallel wave 1: got ${els.get('mInteractions')?.textContent}`,
        )
        els.get('btnRunAll')?.click()
        assert((els.get('mResult')?.textContent ?? '') === '15', `vibenet parallel expr expected 15, got ${els.get('mResult')?.textContent}`)
        els.get('btnRewindZero')?.click()
        assert((els.get('mDigestNow')?.textContent ?? '') === dPar0, 'vibenet parallel expr rewind failed')
        // Church 2^2 = 4 with alpha-renaming
        els.get('btnPresetChurch')?.click()
        els.get('btnRunAll')?.click()
        assert((els.get('mResult')?.textContent ?? '') === '4', `vibenet Church 2^2 expected 4, got ${els.get('mResult')?.textContent}`)
        summaries.push(`vibenet(val=${resVal}, par=2, cap=OK, rewind=${dRew})`)
      } else if (p.endsWith('qutrit-zx-holographic-playground.html')) {
        els.get('zxOptAll')?.click()
        const zxBanner = els.get('zxBanner')?.textContent ?? ''
        assert(zxBanner.includes('EXACT MATCH'), `qutrit ZX optimizer failed: ${zxBanner}`)
        assert(
          zxBanner.includes('1/6]') && !html.includes('1/3]'),
          `qutrit ZX ring label must consistently use 1/6, got: ${zxBanner}`,
        )
        els.get('hcErase7Of8')?.click()
        const b7 = els.get('hcBanner')?.textContent ?? ''
        assert(b7.includes('100% RECOVERED'), `[[24,1,8]]_3 7-erasure recovery failed: ${b7}`)
        els.get('hcErase8Fail')?.click()
        const b8 = els.get('hcBanner')?.textContent ?? ''
        assert(b8.includes('FAILED AT 8 ERASURES'), `[[24,1,8]]_3 8-erasure fail gate failed: ${b8}`)
        summaries.push(`qutrit-zx-holo(ring=1/6, 7->OK, 8->FAIL)`)
      }
    }
    recordGate(
      'G7-PLAYGROUNDS',
      'Four standalone zero-CDN interactive browser playgrounds verified live in VM',
      summaries.join(' | '),
      t0,
    )
  }

  // Gate 8: Static Grade-A Lean 4.35.0 Hygiene & Technical Dossier Audit
  {
    const t0 = performance.now()
    assert(existsSync(TS_LIB_PATH), 'missing TS library')
    assert(existsSync(LEAN_MODULE_PATH), 'missing Lean module')
    assert(existsSync(DOSSIER_PATH), 'missing dossier')

    const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
    const lines = leanSrc.split('\n')
    assert(lines[0]?.trim() === 'module', 'Lean module line 1 must be `module`')
    assert(leanSrc.includes('Scope:'), 'Lean docstring missing Scope:')
    assert(leanSrc.includes('Does not prove:'), 'Lean docstring missing Does not prove:')
    assert(leanSrc.includes('set_option autoImplicit false'), 'missing set_option autoImplicit false')
    assert(leanSrc.includes('@[expose] public section'), 'missing @[expose] public section')

    const stripped = leanSrc
      .replace(/\/-[\s\S]*?-\//g, '')
      .replace(/--.*$/gm, '')
    for (const banned of [
      /\bsorry\b/,
      /\badmit\b/,
      /\baxiom\b/,
      /\bopaque\b/,
      /\bnative_decide\b/,
      /\bunsafe\b/,
      /\bimplemented_by\b/,
      /\bopen\s+Classical\b/,
      /^\s*(?:public\s+)?import\s+Mathlib\s*$/m,
      /^\s*(?:private\s+)?lemma\s+/m,
    ]) {
      assert(!banned.test(stripped), `Lean hygiene violation matched ${banned}`)
    }

    const expectedThms = [
      'thm_irwe_lifting_verlet_step_exact_bijection',
      'thm_irwe_multistep_zero_snapshot_rollback_exact',
      'thm_irwe_late_input_rollback_matches_authoritative',
      'thm_irwe_d4_fourth_moment_isotropy_cancels_oa2',
      'thm_irwe_lossy_bitshift_non_invertible_control',
    ]
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map(m => m[1] ?? '')
    assert(
      pubMatches.length === 5,
      `expected exactly 5 public theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const name of expectedThms) {
      assert(pubMatches.includes(name), `missing headline theorem ${name}`)
    }

    const dossier = readFileSync(DOSSIER_PATH, 'utf8')
    assert(dossier.length > 1500, 'dossier too short')
    assert(!/\/(Users|home)\/[A-Za-z0-9._-]+\//.test(dossier), 'private path in dossier')
    assert(!dossier.includes('\u2014'), 'em-dash found in dossier')
    for (const h of dossier.split('\n').filter(l => l.startsWith('#'))) {
      assert(!h.includes(','), `comma in dossier heading: ${h}`)
    }

    const privateHits = scanFiles({
      root: REPO_ROOT,
      files: [
        'code/compute/isotropic-rollback-wave-engine.ts',
        'code/compute/physics/isotropic-rollback-wave-rust/Cargo.toml',
        'code/compute/physics/isotropic-rollback-wave-rust/src/main.rs',
        'code/compute/physics/isotropic-rollback-wave-rust/results-smoke.json',
        'code/compute/physics/isotropic-rollback-wave-rust/results-full.json',
        'code/proof/Vibe/IsotropicRollbackWaveEngine.lean',
        'test/verify/isotropic-rollback-wave-engine.ts',
        'note/isotropic-rollback-wave-engine.md',
        'view/vibenet-playground.html',
        'view/coxeter-crdt-playground.html',
        'view/d4-rollback-wave-playground.html',
        'view/qutrit-zx-holographic-playground.html',
      ],
    })
    assert(
      privateHits.length === 0,
      `check:private hits in Module 10 files: ${privateHits.map(h => `${h.file}:${h.line}:${h.rule}`).join(', ')}`,
    )

    recordGate(
      'G8-LEAN-HYGIENE',
      'Static Grade-A Lean 4.35.0 hygiene (5/5 headline theorems), dossier & privacy audit',
      `5/5 public theorems verified, 0 banned tokens, 0 private hits across all 12 module files, dossier clean (${dossier.length} chars)`,
      t0,
    )
  }

  // Gate 9: 10/10 Live Perturbed-Computation Negative-Control Mutants KILLED
  {
    const t0 = performance.now()
    const mutants: MutantCase[] = [
      {
        id: 'M01',
        name: 'corrupt-d4-drop-diagonal-roots',
        description: 'Dropping 4 D_4 root vectors breaks 256-component SO(4) rank-4 isotropy',
        run: () => {
          assertMutantRejected(() => {
            const m = auditD4FourthMomentIsotropy(true)
            return m.d4IsotropicExact
          }, 'M01')
        },
      },
      {
        id: 'M02',
        name: 'cubic-z4-substituted-for-d4-isotropy',
        description: 'Cubic Z^4 lattice fails 4th-moment isotropy and O(k^4 a^4) dispersion slope',
        run: () => {
          assertMutantRejected(() => {
            const m = auditD4FourthMomentIsotropy(false)
            const d = runDispersionAnisotropyAudit()
            return m.z4FourthMomentAxial === 3 * m.z4FourthMomentMixed && d.z4SlopeOrder > 3.5
          }, 'M02')
        },
      },
      {
        id: 'M03',
        name: 'corrupt-rewind-force-before-q-recover',
        description: 'Computing F(q\') before recovering q = q\' - p\' destroys zero-snapshot reversibility',
        run: () => {
          assertMutantRejected(() => {
            const r = runZeroSnapshotRollbackAudit('d4_2d', 32, 40, { corruptRewindOrder: true })
            return r.exactBitMatch
          }, 'M03')
        },
      },
      {
        id: 'M04',
        name: 'corrupt-lossy-right-shift-step',
        description: 'Lossy right-shift position update discards LSBs and cannot roll back',
        run: () => {
          assertMutantRejected(() => {
            const r = runZeroSnapshotRollbackAudit('d4_2d', 32, 20, { corruptLossyShift: true })
            return r.exactBitMatch
          }, 'M04')
        },
      },
      {
        id: 'M05',
        name: 'corrupt-forward-force-sign',
        description: 'Flipping forward stencil sign breaks lifting rewind exactness and Rust digest parity',
        run: () => {
          assertMutantRejected(() => {
            const r = runZeroSnapshotRollbackAudit('d4_2d', 32, 20, { corruptWrongForceSign: true })
            return r.exactBitMatch
          }, 'M05')
        },
      },
      {
        id: 'M06',
        name: 'naive-float32-non-lifting-drift',
        description: 'IEEE-754 float32 leapfrog drifts across 1024/1024 sites after 200-tick rewind',
        run: () => {
          assertMutantRejected(() => {
            const r = runFloat32LossyControl(32, 200)
            return r.exactMatch
          }, 'M06')
        },
      },
      {
        id: 'M07',
        name: 'netcode-omit-late-input-on-rollback',
        description: 'Omitting late impulse after rewind fails authoritative server digest match',
        run: () => {
          assertMutantRejected(() => {
            const r = runMultiplayerRollbackNetcodeAudit('d4_2d', 32, 30, 15, {
              corruptOmitInputOnRollback: true,
            })
            return r.exactMatchWithAuthoritative
          }, 'M07')
        },
      },
      {
        id: 'M08',
        name: 'single-bit-terminal-perturbation-before-rewind',
        description: 'A +1 integer perturbation at terminal tick propagates backward and breaks t=0 digest',
        run: () => {
          assertMutantRejected(() => {
            const eng = new ExactIsotropicWaveEngine({ kind: 'd4_2d', side: 32 })
            eng.seedRadialBump()
            const h0 = eng.digestHex()
            eng.stepN(40)
            eng.q[0] = (eng.q[0] ?? 0n) + 1n
            eng.rewindN(40)
            return eng.digestHex() === h0
          }, 'M08')
        },
      },
      {
        id: 'M09',
        name: 'wrong-rewind-horizon-off-by-one',
        description: 'Rewinding T-1 ticks instead of T ticks fails exact t=0 digest recovery',
        run: () => {
          assertMutantRejected(() => {
            const eng = new ExactIsotropicWaveEngine({ kind: 'd4_4d', side: 8 })
            eng.seedRadialBump()
            const h0 = eng.digestHex()
            eng.stepN(30)
            eng.rewindN(29)
            return eng.digestHex() === h0
          }, 'M09')
        },
      },
      {
        id: 'M10',
        name: 'playground-external-cdn-or-math-random-injection',
        description: 'Injecting external CDN URL or Math.random into playground HTML is rejected fail-closed',
        run: () => {
          assertMutantRejected(() => {
            const badHtml = '<html><script src="https://cdn.example.com/x.js"></script><script>const r = Math.random();</script></html>'
            const res = auditPlaygroundHtml('bad.html', badHtml)
            return res.externalUrlHits === 0 && res.mathRandomHits === 0
          }, 'M10')
        },
      },
    ]

    const summary = await runMutantSuite(mutants)
    for (const r of summary.results) {
      console.log(`       [${r.killed ? 'KILLED' : 'SURVIVED'}] ${r.id} ${r.name} (${r.ms} ms)`)
    }
    assert(
      summary.killed === 10 && summary.survived === 0,
      `Mutant suite failed: killed ${summary.killed}/${summary.total}`,
    )
    recordGate(
      'G9-MUTANTS',
      'Live perturbed-computation negative-control mutant suite (runMutantSuite)',
      `${summary.killed}/${summary.total} mutants killed, 0 survived`,
      t0,
    )
  }

  const totalMs = Number((performance.now() - START_MS).toFixed(1))
  const rssBytes = process.memoryUsage().rss
  assert(totalMs < MAX_WALL_MS, `Verifier exceeded wall budget: ${totalMs} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier exceeded RSS budget: ${rssBytes} >= ${MAX_RSS_BYTES}`)

  console.log('\n=================================================================================')
  console.log(
    `ALL ${GATES.length}/${GATES.length} GATES PASSED | 10/10 MUTANTS KILLED | ${totalMs} ms | RSS ${(rssBytes / (1024 * 1024)).toFixed(1)} MB`,
  )
  console.log('=================================================================================')
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
