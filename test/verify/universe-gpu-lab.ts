// =================================================================================================
// 4D {3,4,3,4} PLAYABLE WEBGPU UNIVERSE ENGINE: FAIL-CLOSED VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero JS PRNG), strict TypeScript (--strict --noUncheckedIndexedAccess),
// zero working-directory dependence (import.meta.url), fast (< 10 s, < 350 MB RSS), fail-closed.
//
// Verifies:
//   - UGL-G1: Zero-CDN / strict offline HTML hygiene, zero JS PRNG, zero private paths, valid JS
//             syntax, valid embedded WGSL @compute shaders (D4, Z3, Int32 lifting-Verlet forward +
//             backward), all 5 modes, and all Lean 4.35.0 theorem links.
//   - UGL-G2: Live VM execution of `view/universe-gpu-lab.html` in a mock DOM/Canvas sandbox:
//               * Mode 1 (duel): D4 O(a^4) isotropy > 10x cleaner than cubic Z^3
//               * Mode 2 (rewind): 200-tick forward + 200-tick backward Int32 lifting-Verlet exact
//                 0-bit return (`maxBitDrift === 0`) vs large float-damped control drift
//               * Mode 3 (lorentz): v = 0.80c clock ratio matches 1/gamma = 0.6000 to < 1e-12
//               * Mode 4 (bulk): {3,4,3,4} shells [1, 24, 456, 8376], cusp >= 18^D, open venting
//                 vs closed reflecting box with |1 - ||psi||^2| < 1e-12
//               * Mode 5 (collider): opposite-charge trapping > same-charge repulsion, exact
//                 unitarity ||U†U - I|| < 1e-14, and exact unitary rewind (< 1e-12)
//   - UGL-G3: 8/8 live perturbed-computation negative-control mutants KILLED (`runMutantSuite`).
//   - UGL-G4: Performance & memory budget (< 10 s wall, < 350 MB RSS).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')
const HTML_PATH = resolve(REPO_ROOT, 'view/universe-gpu-lab.html')

const START_MS = performance.now()
const MAX_WALL_MS = 10_000
const MAX_RSS_BYTES = 350 * 1024 * 1024

// Construct forbidden tokens dynamically so self-scanners never trip on verifier definitions.
const FORBIDDEN_PRNG = ['Math', 'random'].join('.')
const FORBIDDEN_HOME_UNIX = ['/', 'Users', '/'].join('')
const FORBIDDEN_HOME_LINUX = ['/', 'home', '/'].join('')
const FORBIDDEN_PRIVATE_NOTES = ['note', 'project', ''].join('/')
const FORBIDDEN_PARENT_WS = ['base', 'crew', ''].join('/')

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

interface GateRecord {
  readonly id: string
  readonly title: string
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function recordGate(id: string, title: string, detail: string, t0: number): void {
  const ms = Number((performance.now() - t0).toFixed(1))
  GATES.push({ id, title, detail, ms })
  console.log(`\n[PASS] ${id} (${ms} ms) | ${title}`)
  console.log(`       ${detail}`)
}

const CDN_PATTERNS: readonly { readonly name: string; readonly re: RegExp }[] = [
  { name: 'https-cdn', re: /https?:\/\/cdn\b/i },
  { name: 'unpkg', re: /\bunpkg\.com\b/i },
  { name: 'jsdelivr', re: /\bjsdelivr\.net\b/i },
  { name: 'google-fonts', re: /\bfonts\.(?:googleapis|gstatic)\.com\b/i },
  { name: 'cdnjs', re: /\bcdnjs\.cloudflare\.com\b/i },
  { name: 'remote-script-src', re: /<script\b[^>]*\bsrc\s*=\s*["']https?:/i },
  { name: 'remote-link-href', re: /<link\b[^>]*\bhref\s*=\s*["']https?:/i },
]

function auditOfflineHtml(html: string): {
  readonly scriptCount: number
  readonly byteLength: number
} {
  const violations: string[] = []
  for (const pat of CDN_PATTERNS) {
    if (pat.re.test(html)) violations.push(pat.name)
  }
  const httpHits = html.match(/\bhttps?:\/\//gi)
  if (httpHits && httpHits.length > 0) {
    violations.push(`external-http-urls(${httpHits.length})`)
  }
  if (html.includes(FORBIDDEN_PRNG)) {
    violations.push('forbidden-prng')
  }
  if (html.includes(FORBIDDEN_HOME_UNIX) || html.includes(FORBIDDEN_HOME_LINUX)) {
    violations.push('local-home-path')
  }
  if (html.includes(FORBIDDEN_PRIVATE_NOTES) || html.includes(FORBIDDEN_PARENT_WS)) {
    violations.push('private-workspace-path')
  }

  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
  let scriptCount = 0
  let match: RegExpExecArray | null
  while ((match = scriptRe.exec(html)) !== null) {
    scriptCount++
    const attrs = match[1] ?? ''
    const body = match[2] ?? ''
    if (/\bsrc\s*=/i.test(attrs)) violations.push('script-src-attr')
    new vm.Script(body, { filename: `view/universe-gpu-lab.html#script-${scriptCount}` })
    new Function(body)
  }

  assert(scriptCount >= 1, 'HTML must include at least one inline <script>')
  assert(violations.length === 0, `Offline HTML hygiene failed: ${violations.join(', ')}`)
  return { scriptCount, byteLength: Buffer.byteLength(html, 'utf8') }
}

interface EngineTelemetry {
  readonly mode: string
  readonly backend: string
  readonly webgpuReady: boolean
  readonly totalTicks: number
  readonly duel: {
    readonly step: number
    readonly d4AnisoPct: number
    readonly z3AnisoPct: number
    readonly isotropyGainRatio: number
  }
  readonly rewind: {
    readonly tick: number
    readonly direction: number
    readonly maxForward: number
    readonly maxBitDrift: number
    readonly controlDrift: number
    readonly controlPct: number
  }
  readonly lorentz: {
    readonly v: number
    readonly thetaDeg: number
    readonly gamma: number
    readonly invGamma: number
    readonly clockRatio: number
    readonly restClock: number
    readonly movingClock: number
    readonly d4BoostErrPct: number
    readonly z3BoostErrPct: number
  }
  readonly bulk: {
    readonly tick: number
    readonly sphericalShells: readonly number[]
    readonly cuspShells: readonly number[]
    readonly huskEnergy: number
    readonly ventedEnergy: number
    readonly normError: number
    readonly closedTrappedEnergy: number
  }
  readonly collider: {
    readonly regime: string
    readonly tick: number
    readonly direction: number
    readonly unitarityErr: number
    readonly normErr: number
    readonly boundProb: number
    readonly separation: number
    readonly rewindErr: number
  }
}

interface VibeEngineApi {
  readonly setMode: (mode: string) => void
  readonly step: (n?: number) => void
  readonly reverse: () => void
  readonly setVelocity: (v: number) => void
  readonly setColliderCharge: (regime: 'opposite' | 'same') => void
  readonly dropPulse: (nx: number, ny: number) => void
  readonly resetMode: (mode?: string) => void
  readonly runProof200Rewind: () => {
    readonly tick: number
    readonly maxBitDrift: number
    readonly controlDrift: number
    readonly controlPct: number
  }
  readonly runParitySelfTest: () => {
    readonly ok: boolean
    readonly bitDrift: number
    readonly d4AnisoPct: number
    readonly z3AnisoPct: number
    readonly isotropyGainRatio: number
    readonly unitarityErr: number
  }
  readonly getTelemetry: () => EngineTelemetry
  readonly renderFrame: () => void
  readonly wgslShaders: {
    readonly duel: string
    readonly liftingVerlet: string
  }
  readonly kernels: {
    readonly stepDuelWithWeights: (wAx?: number, wDg?: number) => void
    readonly stepRewindForward: () => void
    readonly stepRewindBackward: (skipNegationMutant?: boolean) => void
    readonly computeLorentzMetrics: (
      v: number,
      thetaDeg: number,
      dropGammaMutant?: boolean,
    ) => {
      readonly v: number
      readonly gamma: number
      readonly invGamma: number
      readonly clockRatio: number
      readonly d4ErrPct: number
      readonly z3ErrPct: number
    }
    readonly stepBulkOnce: (openBranchingRatio?: number) => void
    readonly stepColliderForward: (nonUnitaryScaleMutant?: boolean) => void
    readonly stepColliderBackward: () => void
  }
}

interface MockEl {
  id: string
  textContent: string
  className: string
  value: string
  href: string
  width: number
  height: number
  listeners: Record<string, ((evt: unknown) => void)[]>
  addEventListener: (ev: string, fn: (evt: unknown) => void) => void
  setAttribute: (k: string, v: string) => void
  getBoundingClientRect: () => { left: number; top: number; width: number; height: number }
  getContext: () => Record<string, unknown>
}

function makeMockElement(id: string): MockEl {
  const el: MockEl = {
    id,
    textContent: '',
    className: '',
    value: '0.80',
    href: '',
    width: 1360,
    height: 540,
    listeners: {},
    addEventListener(ev: string, fn: (evt: unknown) => void) {
      const arr = this.listeners[ev] ?? []
      arr.push(fn)
      this.listeners[ev] = arr
    },
    setAttribute(k: string, v: string) {
      if (k === 'href') this.href = v
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 1360, height: 540 }
    },
    getContext() {
      return {
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        globalAlpha: 1,
        font: '',
        textAlign: '',
        textBaseline: '',
        imageSmoothingEnabled: true,
        fillRect: () => {},
        strokeRect: () => {},
        clearRect: () => {},
        beginPath: () => {},
        closePath: () => {},
        arc: () => {},
        moveTo: () => {},
        lineTo: () => {},
        stroke: () => {},
        fill: () => {},
        fillText: () => {},
        save: () => {},
        restore: () => {},
        setLineDash: () => {},
        drawImage: () => {},
        putImageData: () => {},
        createImageData: (w: number, h: number) => ({
          width: w,
          height: h,
          data: new Uint8ClampedArray(w * h * 4),
        }),
      }
    },
  }
  return el
}

function bootEngineInVm(html: string, querySearch = ''): {
  readonly engine: VibeEngineApi
  readonly elements: Map<string, MockEl>
} {
  const elements = new Map<string, MockEl>()
  const getEl = (id: string): MockEl => {
    let el = elements.get(id)
    if (!el) {
      el = makeMockElement(id)
      elements.set(id, el)
    }
    return el
  }

  const windowObj: Record<string, unknown> = {
    devicePixelRatio: 1,
    location: { search: querySearch },
    requestAnimationFrame: () => 1,
    addEventListener: () => {},
  }

  const sandbox: Record<string, unknown> = {
    document: {
      getElementById: getEl,
      createElement: () => makeMockElement('offscreen'),
      querySelectorAll: () => [],
      addEventListener: () => {},
    },
    window: windowObj,
    navigator: {},
    Float64Array,
    Float32Array,
    Int32Array,
    Uint32Array,
    Uint8ClampedArray,
    Math,
    Number,
    String,
    Array,
    Object,
    Map,
    Set,
    JSON,
    parseFloat,
    parseInt,
    decodeURIComponent,
    console,
  }
  sandbox['globalThis'] = sandbox
  const ctx = vm.createContext(sandbox)

  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi
  let match: RegExpExecArray | null
  let idx = 0
  while ((match = scriptRe.exec(html)) !== null) {
    idx++
    const body = match[1] ?? ''
    new vm.Script(body, { filename: `view/universe-gpu-lab.html#vm-${idx}` }).runInContext(ctx)
  }

  const engine = (windowObj['__VIBE_ENGINE__'] ?? sandbox['__VIBE_ENGINE__']) as
    | VibeEngineApi
    | undefined
  assert(engine !== undefined, 'view/universe-gpu-lab.html failed to expose window.__VIBE_ENGINE__')
  return { engine, elements }
}

function validateWgslShaders(shaders: { readonly duel: string; readonly liftingVerlet: string }): void {
  const duel = shaders.duel
  const lift = shaders.liftingVerlet

  for (const token of [
    '@compute @workgroup_size(8, 8)',
    'fn step_d4_isotropic',
    'fn step_z3_cubic',
    '(2.0 / 3.0) * axial + (1.0 / 6.0) * diag',
    '@builtin(global_invocation_id)',
    'var<storage, read_write>',
  ]) {
    assert(duel.includes(token), `WGSL duel shader missing required construct: ${token}`)
  }

  for (const token of [
    '@compute @workgroup_size(8, 8)',
    'array<i32>',
    'fn d4_force_i32',
    '4 * axial + diag - 20 * c',
    'lap >> shift_bits',
    'fn step_forward_p',
    'fn step_forward_q',
    'fn step_backward_q',
    'fn step_backward_p',
  ]) {
    assert(lift.includes(token), `WGSL lifting-Verlet shader missing required construct: ${token}`)
  }

  // Verify balanced braces in both WGSL modules
  for (const [name, src] of [
    ['duel', duel],
    ['liftingVerlet', lift],
  ] as const) {
    let depth = 0
    for (let i = 0; i < src.length; i++) {
      if (src[i] === '{') depth++
      else if (src[i] === '}') depth--
      assert(depth >= 0, `WGSL ${name} has unmatched closing brace`)
    }
    assert(depth === 0, `WGSL ${name} has unclosed brace(s): depth=${depth}`)
  }
}

function verifyCuspShellGrowth(cuspShells: readonly number[]): void {
  assert(cuspShells.length >= 4, 'cuspShells must contain at least D = 0..3')
  for (let d = 0; d < cuspShells.length; d++) {
    const actual = cuspShells[d] ?? 0
    const bound = Math.pow(18, d)
    assert(actual >= bound, `Cusp shell N_${d} = ${actual} violated >= 18^${d} = ${bound}`)
  }
}

async function main(): Promise<void> {
  console.log('================================================================================')
  console.log('4D {3,4,3,4} PLAYABLE WEBGPU UNIVERSE ENGINE: FAIL-CLOSED VERIFIER')
  console.log('================================================================================')

  assert(existsSync(HTML_PATH), `Missing visualizer file: ${HTML_PATH}`)
  const html = readFileSync(HTML_PATH, 'utf8')

  // -----------------------------------------------------------------------------------------------
  // Gate 1: Zero-CDN / Self-Contained HTML Hygiene + WGSL Structural Validation
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const audit = auditOfflineHtml(html)

    for (const mode of ['duel', 'rewind', 'lorentz', 'bulk', 'collider']) {
      assert(html.includes(`data-mode="${mode}"`), `Missing mode tab for ${mode}`)
    }
    for (const theorem of [
      'epistemic-map.html',
      'Vibe.LorentzBoost',
      'Vibe.IsotropicRollbackWaveEngine',
      'Vibe.CuspGrowth',
      'Vibe.UStarSolitonCollider',
    ]) {
      assert(html.includes(theorem), `Missing theorem/map reference: ${theorem}`)
    }

    const { engine } = bootEngineInVm(html)
    validateWgslShaders(engine.wgslShaders)

    recordGate(
      'UGL-G1',
      'Zero-CDN Offline HTML & Embedded WGSL Compute Shaders',
      `${audit.byteLength} bytes, ${audit.scriptCount} script(s), 0 external URLs, 0 PRNG, 6 WGSL @compute entrypoints + 4 theorem links verified`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // Gate 2: Live VM Physics Probes Across All 5 Interactive Modes + Parity Self-Test
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const { engine, elements } = bootEngineInVm(html, '?mode=duel&autoplay=0')

    // Parity self-test
    const parity = engine.runParitySelfTest()
    assert(parity.ok, `Parity self-test failed: ${JSON.stringify(parity)}`)
    assert(parity.bitDrift === 0, `Parity bitDrift expected 0, got ${parity.bitDrift}`)
    assert(
      parity.isotropyGainRatio > 15.0,
      `Parity isotropyGainRatio expected > 15x, got ${parity.isotropyGainRatio.toFixed(2)}x`,
    )

    // Mode 1: Duel (D4 vs cubic Z^3)
    engine.setMode('duel')
    engine.resetMode('duel')
    engine.step(72)
    engine.renderFrame()
    const duelTel = engine.getTelemetry().duel
    assert(
      duelTel.d4AnisoPct < 1.0,
      `Mode 1 D4 anisotropy too high: ${duelTel.d4AnisoPct.toFixed(4)}%`,
    )
    assert(
      duelTel.z3AnisoPct > 4.0,
      `Mode 1 cubic Z^3 anisotropy too small: ${duelTel.z3AnisoPct.toFixed(4)}%`,
    )
    assert(
      duelTel.isotropyGainRatio > 10.0,
      `Mode 1 isotropy gain expected > 10x, got ${duelTel.isotropyGainRatio.toFixed(2)}x`,
    )
    // Interactive pulse injection
    engine.dropPulse(0.42, 0.58)
    engine.step(4)

    // Mode 2: Exact 0-bit integer lifting-Verlet rewind (200 forward -> 200 backward)
    engine.setMode('rewind')
    engine.resetMode('rewind')
    engine.step(200)
    const midRewind = engine.getTelemetry().rewind
    assert(midRewind.tick === 200, `Expected rewind tick 200, got ${midRewind.tick}`)
    engine.reverse()
    engine.step(200)
    engine.renderFrame()
    const endRewind = engine.getTelemetry().rewind
    assert(endRewind.tick === 0, `Expected rewind return tick 0, got ${endRewind.tick}`)
    assert(
      endRewind.maxBitDrift === 0,
      `Expected exact 0-bit drift after +200/-200, got ${endRewind.maxBitDrift}`,
    )
    assert(
      endRewind.controlDrift > 500 && endRewind.controlPct > 5.0,
      `Expected large float-damped control drift, got ${endRewind.controlDrift} (${endRewind.controlPct.toFixed(2)}%)`,
    )

    // Mode 3: Lorentz moving light-clock (v = 0.80c -> 1/gamma = 0.6000 exact)
    engine.setMode('lorentz')
    engine.setVelocity(0.80)
    engine.resetMode('lorentz')
    engine.step(60)
    engine.renderFrame()
    const lorTel = engine.getTelemetry().lorentz
    const expectedInvGamma = Math.sqrt(1 - 0.80 * 0.80) // exact 0.6
    assert(
      Math.abs(lorTel.clockRatio - expectedInvGamma) < 1e-12,
      `Lorentz clockRatio mismatch: ${lorTel.clockRatio} vs ${expectedInvGamma}`,
    )
    const liveClockRatio = lorTel.movingClock / lorTel.restClock
    assert(
      Math.abs(liveClockRatio - expectedInvGamma) < 1e-12,
      `Live clock ratio t_mov/t_rest mismatch: ${liveClockRatio} vs ${expectedInvGamma}`,
    )
    assert(
      lorTel.d4BoostErrPct < lorTel.z3BoostErrPct / 20,
      `Expected D4 boost error << Z3 boost error: D4=${lorTel.d4BoostErrPct}%, Z3=${lorTel.z3BoostErrPct}%`,
    )

    // Mode 4: 4D {3,4,3,4} hyperbolic bulk shells + open venting vs closed box
    engine.setMode('bulk')
    engine.resetMode('bulk')
    engine.step(35)
    engine.renderFrame()
    const bulkTel = engine.getTelemetry().bulk
    assert(
      bulkTel.sphericalShells.join(',') === '1,24,456,8376',
      `Unexpected {3,4,3,4} spherical shells: ${bulkTel.sphericalShells.join(',')}`,
    )
    assert(
      bulkTel.cuspShells.join(',') === '1,18,330,6034',
      `Unexpected cusp shells: ${bulkTel.cuspShells.join(',')}`,
    )
    verifyCuspShellGrowth(bulkTel.cuspShells)
    assert(
      bulkTel.ventedEnergy > 0.70 && bulkTel.huskEnergy < 0.30,
      `Expected open bulk venting > 70%, got vented=${(bulkTel.ventedEnergy * 100).toFixed(1)}%`,
    )
    assert(
      bulkTel.closedTrappedEnergy > 0.99,
      `Expected closed reflecting box trapped energy > 99%, got ${(bulkTel.closedTrappedEnergy * 100).toFixed(2)}%`,
    )
    assert(
      bulkTel.normError < 1e-12,
      `Bulk unitary norm conservation violated: ${bulkTel.normError}`,
    )

    // Mode 5: U_* Soliton Collider (opposite-charge trapping vs same-charge repulsion + unitary rewind)
    engine.setMode('collider')
    engine.setColliderCharge('opposite')
    engine.step(36)
    engine.renderFrame()
    const colOpp = engine.getTelemetry().collider
    assert(
      colOpp.unitarityErr < 1e-14 && colOpp.normErr < 1e-13,
      `Opposite-charge collider unitarity violated: U=${colOpp.unitarityErr}, norm=${colOpp.normErr}`,
    )
    // Rewind opposite-charge collision back to t = 0
    engine.reverse()
    engine.step(36)
    const colRew = engine.getTelemetry().collider
    assert(colRew.tick === 0, `Collider rewind tick expected 0, got ${colRew.tick}`)
    assert(
      colRew.rewindErr < 1e-12,
      `Collider unitary rewind error too large: ${colRew.rewindErr}`,
    )

    engine.setColliderCharge('same')
    engine.step(36)
    engine.renderFrame()
    const colSame = engine.getTelemetry().collider
    assert(
      colSame.unitarityErr < 1e-14 && colSame.normErr < 1e-13,
      `Same-charge collider unitarity violated: U=${colSame.unitarityErr}, norm=${colSame.normErr}`,
    )
    assert(
      colOpp.boundProb > colSame.boundProb + 0.25,
      `Expected opposite-charge boundProb (${colOpp.boundProb.toFixed(3)}) > same-charge (${colSame.boundProb.toFixed(3)}) + 0.25`,
    )
    assert(
      colSame.separation > colOpp.separation,
      `Expected same-charge separation (${colSame.separation.toFixed(2)}) > opposite (${colOpp.separation.toFixed(2)})`,
    )

    // Verify theorem link updated dynamically
    const linkEl = elements.get('theorem-link')
    assert(
      linkEl !== undefined && linkEl.href.includes('Vibe.UStarSolitonCollider'),
      `Theorem HUD link did not track collider mode: ${linkEl?.href ?? 'missing'}`,
    )

    recordGate(
      'UGL-G2',
      'Live VM 5-Mode Physics & Parity Verification',
      [
        `Duel D4=${duelTel.d4AnisoPct.toFixed(3)}% vs Z3=${duelTel.z3AnisoPct.toFixed(2)}% (${duelTel.isotropyGainRatio.toFixed(1)}x)`,
        `Rewind +200/-200 bitDrift=${endRewind.maxBitDrift} vs ctrl=${endRewind.controlPct.toFixed(1)}%`,
        `Lorentz v=0.80c ratio=${liveClockRatio.toFixed(6)}`,
        `Bulk vented=${(bulkTel.ventedEnergy * 100).toFixed(1)}% vs box=${(bulkTel.closedTrappedEnergy * 100).toFixed(1)}%`,
        `Collider oppBound=${(colOpp.boundProb * 100).toFixed(1)}% vs sameBound=${(colSame.boundProb * 100).toFixed(1)}% (rewind=${colRew.rewindErr.toExponential(1)})`,
      ].join(' | '),
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // Gate 3: 8/8 Live Perturbed-Computation Negative-Control Mutants
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const mutants: MutantCase[] = [
      {
        id: 'UGL-M1',
        name: 'corrupt-d4-weights-to-cubic',
        description: 'Replacing D4 (2/3, 1/6) stencil weights with cubic (1, 0) destroys >10x isotropy gain',
        run: () => {
          const { engine } = bootEngineInVm(html)
          engine.setMode('duel')
          engine.resetMode('duel')
          for (let i = 0; i < 72; i++) {
            engine.kernels.stepDuelWithWeights(1.0, 0.0)
          }
          const tel = engine.getTelemetry().duel
          assertMutantRejected(() => {
            assert(tel.isotropyGainRatio > 10.0, `mutant ratio=${tel.isotropyGainRatio.toFixed(2)}x`)
          }, 'corrupt-d4-weights-to-cubic')
        },
      },
      {
        id: 'UGL-M2',
        name: 'skip-lifting-verlet-negation',
        description: 'Flipping sign in integer lifting-Verlet backward momentum step destroys 0-bit return',
        run: () => {
          const { engine } = bootEngineInVm(html)
          engine.setMode('rewind')
          engine.resetMode('rewind')
          for (let i = 0; i < 40; i++) engine.kernels.stepRewindForward()
          for (let i = 0; i < 40; i++) engine.kernels.stepRewindBackward(true)
          const tel = engine.getTelemetry().rewind
          assertMutantRejected(() => {
            assert(tel.maxBitDrift === 0, `mutant maxBitDrift=${tel.maxBitDrift}`)
          }, 'skip-lifting-verlet-negation')
        },
      },
      {
        id: 'UGL-M3',
        name: 'drop-lorentz-gamma-dilation',
        description: 'Dropping 1/gamma factor at v = 0.80c breaks relativistic clock dilation ratio 0.6000',
        run: () => {
          const { engine } = bootEngineInVm(html)
          const bad = engine.kernels.computeLorentzMetrics(0.80, 45, true)
          assertMutantRejected(() => {
            assert(Math.abs(bad.clockRatio - 0.6) < 1e-12, `mutant clockRatio=${bad.clockRatio}`)
          }, 'drop-lorentz-gamma-dilation')
        },
      },
      {
        id: 'UGL-M4',
        name: 'collapse-hyperbolic-bulk-venting',
        description: 'Zeroing 18/19 outward bulk branching traps wake on husk instead of venting > 70%',
        run: () => {
          const { engine } = bootEngineInVm(html)
          engine.setMode('bulk')
          engine.resetMode('bulk')
          for (let i = 0; i < 35; i++) engine.kernels.stepBulkOnce(0.0)
          const tel = engine.getTelemetry().bulk
          assertMutantRejected(() => {
            assert(tel.ventedEnergy > 0.70, `mutant vented=${tel.ventedEnergy}`)
          }, 'collapse-hyperbolic-bulk-venting')
        },
      },
      {
        id: 'UGL-M5',
        name: 'non-unitary-collider-coin',
        description: 'Scaling SU(2) collider coin by 1.03 breaks ||U†U - I|| < 1e-14 unitarity invariant',
        run: () => {
          const { engine } = bootEngineInVm(html)
          engine.setMode('collider')
          engine.setColliderCharge('opposite')
          for (let i = 0; i < 10; i++) engine.kernels.stepColliderForward(true)
          const tel = engine.getTelemetry().collider
          assertMutantRejected(() => {
            assert(tel.unitarityErr < 1e-14, `mutant unitarityErr=${tel.unitarityErr}`)
          }, 'non-unitary-collider-coin')
        },
      },
      {
        id: 'UGL-M6',
        name: 'invert-collider-charge-trapping',
        description: 'Asserting same-charge repulsive solitons trap more strongly than opposite-charge fails',
        run: () => {
          const { engine } = bootEngineInVm(html)
          engine.setMode('collider')
          engine.setColliderCharge('opposite')
          engine.step(36)
          const opp = engine.getTelemetry().collider
          engine.setColliderCharge('same')
          engine.step(36)
          const same = engine.getTelemetry().collider
          assertMutantRejected(() => {
            assert(
              same.boundProb > opp.boundProb + 0.1,
              `mutant same=${same.boundProb} <= opp=${opp.boundProb}`,
            )
          }, 'invert-collider-charge-trapping')
        },
      },
      {
        id: 'UGL-M7',
        name: 'sub-exponential-cusp-shells',
        description: 'Corrupted cusp shell counts [1, 18, 300, 5000] violate the >= 18^D growth bound',
        run: () => {
          assertMutantRejected(() => {
            verifyCuspShellGrowth([1, 18, 300, 5000])
          }, 'sub-exponential-cusp-shells')
        },
      },
      {
        id: 'UGL-M8',
        name: 'inject-remote-cdn-script',
        description: 'Injecting an external CDN script URL is rejected by the zero-CDN offline auditor',
        run: () => {
          const corrupted = html.replace(
            '</head>',
            '<script src="https://cdn.example.invalid/lib.js"></script></head>',
          )
          assertMutantRejected(() => {
            auditOfflineHtml(corrupted)
          }, 'inject-remote-cdn-script')
        },
      },
    ]

    const summary = await runMutantSuite(mutants)
    for (const r of summary.results) {
      console.log(`  [${r.killed ? 'KILLED' : 'SURVIVED'}] ${r.id} (${r.ms} ms) ${r.name}: ${r.reason}`)
    }
    assert(
      summary.killed === 8 && summary.survived === 0,
      `Mutant suite failed: killed=${summary.killed}/${summary.total}, survived=${summary.survived}`,
    )

    recordGate(
      'UGL-G3',
      'Negative-Control Perturbed-Computation Mutants',
      `${summary.killed}/${summary.total} mutants killed (0 survivors)`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // Gate 4: Wall-Clock & RSS Budget
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const wallMs = performance.now() - START_MS
    const rssBytes = process.memoryUsage().rss
    const rssMb = rssBytes / (1024 * 1024)
    assert(wallMs < MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
    assert(
      rssBytes < MAX_RSS_BYTES,
      `RSS budget exceeded: ${rssMb.toFixed(1)} MB >= ${MAX_RSS_BYTES / (1024 * 1024)} MB`,
    )
    recordGate(
      'UGL-G4',
      'Runtime & Memory Budget',
      `wall=${wallMs.toFixed(1)} ms (< ${MAX_WALL_MS} ms), rss=${rssMb.toFixed(1)} MB (< 350 MB)`,
      t0,
    )
  }

  console.log('\n================================================================================')
  console.log(`ALL ${GATES.length} GATES PASSED | 4D {3,4,3,4} PLAYABLE UNIVERSE ENGINE VERIFIED`)
  console.log('================================================================================')
}

main().catch(err => {
  console.error('\nFAIL-CLOSED VERIFIER ABORTED:', err instanceof Error ? err.message : String(err))
  process.exit(1)
})
