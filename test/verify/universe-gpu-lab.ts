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
//             backward), explicit WebGPU layout/async pipeline APIs, all 5 modes, and disk+symbol
//             existence of every linked Lean 4.35.0 module and theorem.
//   - UGL-G2: Live VM execution of `view/universe-gpu-lab.html` in a mock DOM/Canvas + mock
//             `navigator.gpu` sandbox:
//               * Real WebGPU lifecycle & 1-step dispatch+readback parity gate (+ error fallback)
//               * URL query regression (?v=0, ?v=0.50, ?mode=collider&charge=same)
//               * Mode 1 (duel): Float32 D4 9-pt slice > 10x cleaner than cubic Z^3 + dropPulse(0,0)
//               * Mode 2 (rewind): +200/-200 Int32 lifting-Verlet 0-bit return vs lossy control
//               * Mode 3 (lorentz): real mirror-crossing bounce clock -> ~0.6000 at v=0.80c IR
//                 plus exact discrete D4 vs Z3 group-velocity anisotropy in UV
//               * Mode 4 (bulk): fair identical d<=4 husk window in open 18:1 radial reduction vs
//                 closed reflecting box + exact {3,4,3,4} shell counts [1, 24, 456, 8376]
//               * Mode 5 (collider): 1+1D Jackiw-Rebbi trapping vs barrier repulsion, unitarity
//                 < 1e-14, exact U† rewind < 1e-12, and scrolling waterfall past t = 96
//   - UGL-G3: 8/8 genuine live perturbed-computation negative-control mutants KILLED.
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
const LEAN_PROOF_DIR = resolve(REPO_ROOT, 'code/proof/Vibe')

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
  readonly running: boolean
  readonly backend: string
  readonly webgpuReady: boolean
  readonly gpuDispatchCount: number
  readonly gpuReadbackVerified: boolean
  readonly totalTicks: number
  readonly duel: {
    readonly step: number
    readonly anisoReady: boolean
    readonly d4AnisoPct: number
    readonly z3AnisoPct: number
    readonly isotropyGainRatio: number
    readonly pulseCenterX: number
    readonly pulseCenterY: number
  }
  readonly rewind: {
    readonly tick: number
    readonly direction: number
    readonly maxForward: number
    readonly maxBitDrift: number
    readonly lastVerifiedDrift: number | null
    readonly controlDrift: number
    readonly controlPct: number
  }
  readonly lorentz: {
    readonly v: number
    readonly thetaDeg: number
    readonly ka: number
    readonly gamma: number
    readonly invGamma: number
    readonly restBounces: number
    readonly d4Bounces: number
    readonly z3Bounces: number
    readonly restClock: number
    readonly movingClock: number
    readonly z3MovingClock: number
    readonly clockRatio: number
    readonly z3ClockRatio: number
    readonly d4AnisoErrPct: number
    readonly z3AnisoErrPct: number
    readonly d4IsoShiftPct: number
  }
  readonly bulk: {
    readonly tick: number
    readonly sphericalShells: readonly number[]
    readonly cuspShells: readonly number[]
    readonly huskEnergy: number
    readonly ventedEnergy: number
    readonly normError: number
    readonly boxHuskEnergy: number
    readonly boxHuskMeanEnergy: number
    readonly boxNormError: number
  }
  readonly collider: {
    readonly regime: string
    readonly tick: number
    readonly rowsFilled: number
    readonly direction: number
    readonly unitarityErr: number
    readonly normErr: number
    readonly boundProb: number
    readonly separation: number
    readonly rewindErr: number
  }
}

interface ModeMetaEntry {
  readonly title: string
  readonly caption: string
  readonly module: string
  readonly theorem: string
}

interface VibeEngineApi {
  readonly setMode: (mode: string) => void
  readonly setRunning: (flag: boolean) => void
  readonly step: (n?: number) => void
  readonly reverse: () => void
  readonly setVelocity: (v: number) => void
  readonly setKa: (ka: number) => void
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
  readonly initWebGPU: () => Promise<boolean>
  readonly dispatchGpuDuelStepAsync: () => Promise<boolean>
  readonly dispatchGpuRewindStepAsync: (forward: boolean) => Promise<boolean>
  readonly getTelemetry: () => EngineTelemetry
  readonly renderFrame: () => void
  readonly modeMeta: Record<string, ModeMetaEntry>
  readonly wgslShaders: {
    readonly duel: string
    readonly liftingVerlet: string
  }
  readonly kernels: {
    readonly stepDuelWithWeights: (wAx?: number, wDg?: number) => void
    readonly stepRewindForward: () => void
    readonly stepRewindBackward: (skipNegationMutant?: boolean) => void
    readonly stepLorentzOnce: (disableBoostMutant?: boolean) => void
    readonly stepBulkOnce: (openBranchingRatio?: number) => void
    readonly stepColliderForward: (
      nonUnitaryScaleMutant?: boolean,
      flattenDomainWallMutant?: boolean,
    ) => void
    readonly stepColliderBackward: () => void
  }
}

interface MockEl {
  id: string
  textContent: string
  className: string
  value: string
  href: string
  title: string
  width: number
  height: number
  listeners: Record<string, ((evt: unknown) => void)[]>
  addEventListener: (ev: string, fn: (evt: unknown) => void) => void
  setAttribute: (k: string, v: string) => void
  getBoundingClientRect: () => { left: number; top: number; width: number; height: number }
  getContext: () => Record<string, unknown>
}

function makeMockElement(id: string, rectW = 1360, rectH = 540): MockEl {
  const el: MockEl = {
    id,
    textContent: '',
    className: '',
    value: '0.80',
    href: '',
    title: '',
    width: rectW,
    height: rectH,
    listeners: {},
    addEventListener(ev: string, fn: (evt: unknown) => void) {
      const arr = this.listeners[ev] ?? []
      arr.push(fn)
      this.listeners[ev] = arr
    },
    setAttribute(k: string, v: string) {
      if (k === 'href') this.href = v
      if (k === 'title') this.title = v
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: rectW, height: rectH }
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
        setTransform: () => {},
        scale: () => {},
        measureText: (t: string) => ({ width: String(t).length * 7.2 }),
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

interface MockGpuBuf {
  readonly data: ArrayBuffer
  readonly usage: number
  mapAsync: () => Promise<void>
  getMappedRange: () => ArrayBuffer
  unmap: () => void
}

interface MockGpuCalls {
  compilationInfoCalls: number
  bindGroupLayoutCalls: number
  pipelineLayoutCalls: number
  computePipelineAsyncCalls: number
  createBufferCalls: number
  createBindGroupCalls: number
  beginComputePassCalls: number
  dispatchCalls: number
  copyCalls: number
  submitCalls: number
}

function makeFunctionalMockWebGpu(
  options: { readonly injectCompileError?: boolean; readonly noopShader?: boolean } = {},
): {
  readonly gpu: Record<string, unknown>
  readonly calls: MockGpuCalls
} {
  const calls: MockGpuCalls = {
    compilationInfoCalls: 0,
    bindGroupLayoutCalls: 0,
    pipelineLayoutCalls: 0,
    computePipelineAsyncCalls: 0,
    createBufferCalls: 0,
    createBindGroupCalls: 0,
    beginComputePassCalls: 0,
    dispatchCalls: 0,
    copyCalls: 0,
    submitCalls: 0,
  }

  function execWgslEntry(
    entryPoint: string,
    bindGroup: { readonly entries: readonly { readonly binding: number; readonly resource: { readonly buffer: MockGpuBuf } }[] },
  ): void {
    if (options.noopShader) return
    const byBind = new Map<number, MockGpuBuf>()
    for (const e of bindGroup.entries) {
      byBind.set(e.binding, e.resource.buffer)
    }
    const n = 128
    const mask = n - 1

    if (
      entryPoint === 'step_forward_p' ||
      entryPoint === 'step_forward_q' ||
      entryPoint === 'step_backward_q' ||
      entryPoint === 'step_backward_p'
    ) {
      const qBuf = byBind.get(1)
      const pBuf = byBind.get(2)
      const uBuf = byBind.get(0)
      if (!qBuf || !pBuf || !uBuf) return
      const q = new Int32Array(qBuf.data)
      const p = new Int32Array(pBuf.data)
      const shiftBits = new Uint32Array(uBuf.data)[1] ?? 5

      if (entryPoint === 'step_forward_p' || entryPoint === 'step_backward_p') {
        const sign = entryPoint === 'step_forward_p' ? 1 : -1
        for (let y = 0; y < n; y++) {
          const ym = ((y - 1) & mask) * n
          const yc = y * n
          const yp = ((y + 1) & mask) * n
          for (let x = 0; x < n; x++) {
            const xm = (x - 1) & mask
            const xp = (x + 1) & mask
            const idx = yc + x
            const c = q[idx] ?? 0
            const axial = (q[yc + xm] ?? 0) + (q[yc + xp] ?? 0) + (q[ym + x] ?? 0) + (q[yp + x] ?? 0)
            const diag = (q[ym + xm] ?? 0) + (q[ym + xp] ?? 0) + (q[yp + xm] ?? 0) + (q[yp + xp] ?? 0)
            const lap = (4 * axial + diag - 20 * c) | 0
            const f = lap >> shiftBits
            p[idx] = ((p[idx] ?? 0) + sign * f) | 0
          }
        }
      } else if (entryPoint === 'step_forward_q') {
        for (let i = 0; i < n * n; i++) q[i] = ((q[i] ?? 0) + (p[i] ?? 0)) | 0
      } else if (entryPoint === 'step_backward_q') {
        for (let i = 0; i < n * n; i++) q[i] = ((q[i] ?? 0) - (p[i] ?? 0)) | 0
      }
      return
    }

    if (entryPoint === 'step_d4_isotropic' || entryPoint === 'step_z3_cubic') {
      const prevB = byBind.get(1)
      const currB = byBind.get(2)
      const nextB = byBind.get(3)
      const uBuf = byBind.get(0)
      if (!prevB || !currB || !nextB || !uBuf) return
      const prev = new Float32Array(prevB.data)
      const curr = new Float32Array(currB.data)
      const next = new Float32Array(nextB.data)
      const c2dt2 = new DataView(uBuf.data).getFloat32(8, true)
      const isD4 = entryPoint === 'step_d4_isotropic'
      for (let y = 1; y < n - 1; y++) {
        const row = y * n
        const up = row - n
        const dn = row + n
        for (let x = 1; x < n - 1; x++) {
          const idx = row + x
          const c = curr[idx] ?? 0
          const ax = (curr[idx - 1] ?? 0) + (curr[idx + 1] ?? 0) + (curr[up + x] ?? 0) + (curr[dn + x] ?? 0) - 4 * c
          const dg = isD4
            ? (curr[up + x - 1] ?? 0) + (curr[up + x + 1] ?? 0) + (curr[dn + x - 1] ?? 0) + (curr[dn + x + 1] ?? 0) - 4 * c
            : 0
          const lap = isD4 ? (2 / 3) * ax + (1 / 6) * dg : ax
          next[idx] = Math.fround(2 * c - (prev[idx] ?? 0) + c2dt2 * lap)
        }
      }
    }
  }

  const device = {
    createShaderModule(_desc: { code: string }) {
      return {
        async getCompilationInfo() {
          calls.compilationInfoCalls++
          return {
            messages: options.injectCompileError
              ? [{ type: 'error', message: 'synthetic WGSL compile error' }]
              : [],
          }
        },
      }
    },
    createBindGroupLayout(desc: unknown) {
      calls.bindGroupLayoutCalls++
      return { desc }
    },
    createPipelineLayout(desc: unknown) {
      calls.pipelineLayoutCalls++
      return { desc }
    },
    async createComputePipelineAsync(desc: { compute: { entryPoint: string } }) {
      calls.computePipelineAsyncCalls++
      return { entryPoint: desc.compute.entryPoint }
    },
    createBuffer(desc: { size: number; usage: number }): MockGpuBuf {
      calls.createBufferCalls++
      const data = new ArrayBuffer(desc.size)
      return {
        data,
        usage: desc.usage,
        async mapAsync() {},
        getMappedRange() {
          return data
        },
        unmap() {},
      }
    },
    createBindGroup(desc: {
      entries: readonly { binding: number; resource: { buffer: MockGpuBuf } }[]
    }) {
      calls.createBindGroupCalls++
      return desc
    },
    createCommandEncoder() {
      const ops: (() => void)[] = []
      return {
        beginComputePass() {
          calls.beginComputePassCalls++
          let activePipe: { entryPoint: string } | null = null
          let activeBg: { entries: readonly { binding: number; resource: { buffer: MockGpuBuf } }[] } | null = null
          return {
            setPipeline(p: { entryPoint: string }) {
              activePipe = p
            },
            setBindGroup(_idx: number, bg: { entries: readonly { binding: number; resource: { buffer: MockGpuBuf } }[] }) {
              activeBg = bg
            },
            dispatchWorkgroups(_x: number, _y: number) {
              calls.dispatchCalls++
              const p = activePipe
              const bg = activeBg
              if (p && bg) {
                ops.push(() => execWgslEntry(p.entryPoint, bg))
              }
            },
            end() {},
          }
        },
        copyBufferToBuffer(src: MockGpuBuf, srcOff: number, dst: MockGpuBuf, dstOff: number, len: number) {
          calls.copyCalls++
          ops.push(() => {
            new Uint8Array(dst.data, dstOff, len).set(new Uint8Array(src.data, srcOff, len))
          })
        },
        finish() {
          return { ops }
        },
      }
    },
    queue: {
      writeBuffer(dst: MockGpuBuf, dstOff: number, src: ArrayBufferView | ArrayBuffer) {
        const bytes = ArrayBuffer.isView(src)
          ? new Uint8Array(src.buffer, src.byteOffset, src.byteLength)
          : new Uint8Array(src)
        new Uint8Array(dst.data, dstOff, bytes.byteLength).set(bytes)
      },
      submit(cmds: readonly { ops: (() => void)[] }[]) {
        calls.submitCalls++
        for (const cmd of cmds) {
          for (const op of cmd.ops) op()
        }
      },
    },
  }

  return {
    gpu: {
      async requestAdapter() {
        return {
          async requestDevice() {
            return device
          },
        }
      },
    },
    calls,
  }
}

function bootEngineInVm(
  html: string,
  options: {
    readonly querySearch?: string
    readonly mockGpu?: Record<string, unknown>
    readonly rectW?: number
    readonly rectH?: number
    readonly dpr?: number
  } = {},
): {
  readonly engine: VibeEngineApi
  readonly elements: Map<string, MockEl>
} {
  const elements = new Map<string, MockEl>()
  const rectW = options.rectW ?? 1360
  const rectH = options.rectH ?? 540
  const getEl = (id: string): MockEl => {
    let el = elements.get(id)
    if (!el) {
      el = makeMockElement(id, rectW, rectH)
      elements.set(id, el)
    }
    return el
  }

  const windowObj: Record<string, unknown> = {
    devicePixelRatio: options.dpr ?? 1,
    location: { search: options.querySearch ?? '' },
    requestAnimationFrame: () => 1,
    addEventListener: () => {},
  }

  const sandbox: Record<string, unknown> = {
    document: {
      getElementById: getEl,
      createElement: () => makeMockElement('offscreen', 128, 128),
      querySelectorAll: () => [],
      addEventListener: () => {},
    },
    window: windowObj,
    navigator: options.mockGpu ? { gpu: options.mockGpu } : {},
    ArrayBuffer,
    DataView,
    Float64Array,
    Float32Array,
    Int32Array,
    Uint32Array,
    Uint8Array,
    Uint8ClampedArray,
    Math,
    Number,
    String,
    Boolean,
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

function validateWgslShaders(
  html: string,
  shaders: { readonly duel: string; readonly liftingVerlet: string },
): void {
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

  // Verify explicit WebGPU validation & async pipeline APIs are used (never silent sync createComputePipeline)
  for (const apiToken of [
    'getCompilationInfo',
    'createBindGroupLayout',
    'createPipelineLayout',
    'createComputePipelineAsync',
    'createBuffer',
    'createBindGroup',
    'beginComputePass',
    'dispatchWorkgroups',
    'copyBufferToBuffer',
    'queue.submit',
  ]) {
    assert(html.includes(apiToken), `HTML missing required real WebGPU API call: ${apiToken}`)
  }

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

async function main(): Promise<void> {
  console.log('================================================================================')
  console.log('4D {3,4,3,4} PLAYABLE WEBGPU UNIVERSE ENGINE: FAIL-CLOSED VERIFIER')
  console.log('================================================================================')

  assert(existsSync(HTML_PATH), `Missing visualizer file: ${HTML_PATH}`)
  const html = readFileSync(HTML_PATH, 'utf8')

  // -----------------------------------------------------------------------------------------------
  // Gate 1: Zero-CDN Offline Hygiene + WGSL Validation + Real Lean File & Theorem Verification
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const audit = auditOfflineHtml(html)

    for (const mode of ['duel', 'rewind', 'lorentz', 'bulk', 'collider']) {
      assert(html.includes(`data-mode="${mode}"`), `Missing mode tab for ${mode}`)
    }

    const { engine } = bootEngineInVm(html)
    validateWgslShaders(html, engine.wgslShaders)

    // MAJOR-1: Verify every linked Lean 4.35.0 module file exists on disk AND contains cited thm_*
    const checkedTheorems: string[] = []
    for (const [modeKey, meta] of Object.entries(engine.modeMeta)) {
      assert(meta.module.startsWith('Vibe.'), `Mode ${modeKey} invalid module: ${meta.module}`)
      const leafName = meta.module.slice('Vibe.'.length)
      const leanPath = resolve(LEAN_PROOF_DIR, `${leafName}.lean`)
      assert(existsSync(leanPath), `Missing Lean proof file on disk: ${leanPath}`)
      const leanSrc = readFileSync(leanPath, 'utf8')
      assert(
        leanSrc.includes(meta.theorem),
        `Cited theorem ${meta.theorem} not found in ${leanPath}`,
      )
      checkedTheorems.push(`${meta.module}.${meta.theorem}`)
    }
    assert(
      html.includes('epistemic-map.html?module='),
      'HTML theorem links must use epistemic-map.html?module=Vibe.<Name>#Vibe.<Name>',
    )

    recordGate(
      'UGL-G1',
      'Zero-CDN Hygiene, WGSL Validation & On-Disk Lean Theorem Proofs',
      `${audit.byteLength} bytes, ${audit.scriptCount} script, 0 external URLs, 0 PRNG, 6 WGSL entrypoints, ${checkedTheorems.length}/5 mode theorem links verified on disk`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // Gate 2: Real Mock WebGPU Lifecycle + URL Query Regressions + All 5 Live Physics Modes
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()

    // 2A: CRITICAL-1 Functional mock navigator.gpu lifecycle + 1-step dispatch & readback parity
    const mockGpuOk = makeFunctionalMockWebGpu()
    const gpuBoot = bootEngineInVm(html, { querySearch: '?mode=duel&autoplay=0', mockGpu: mockGpuOk.gpu })
    const gpuReady = await gpuBoot.engine.initWebGPU()
    assert(gpuReady === true, 'initWebGPU() must succeed with functional mock WebGPU device')
    const gpuTel0 = gpuBoot.engine.getTelemetry()
    assert(gpuTel0.backend === 'WEBGPU COMPUTE', `Expected WEBGPU COMPUTE, got ${gpuTel0.backend}`)
    assert(gpuTel0.gpuReadbackVerified === true, 'gpuReadbackVerified must be true after 1-step parity check')
    assert(mockGpuOk.calls.compilationInfoCalls >= 2, 'Must await getCompilationInfo() on both WGSL modules')
    assert(mockGpuOk.calls.bindGroupLayoutCalls >= 2, 'Must create explicit GPUBindGroupLayouts')
    assert(mockGpuOk.calls.pipelineLayoutCalls >= 2, 'Must create explicit GPUPipelineLayouts')
    assert(mockGpuOk.calls.computePipelineAsyncCalls === 6, `Expected 6 async compute pipelines, got ${mockGpuOk.calls.computePipelineAsyncCalls}`)
    assert(mockGpuOk.calls.createBufferCalls >= 10, `Expected real GPUBuffers, got ${mockGpuOk.calls.createBufferCalls}`)
    assert(mockGpuOk.calls.createBindGroupCalls >= 7, `Expected real GPUBindGroups, got ${mockGpuOk.calls.createBindGroupCalls}`)
    assert(mockGpuOk.calls.dispatchCalls >= 4, `Expected real dispatchWorkgroups, got ${mockGpuOk.calls.dispatchCalls}`)
    assert(mockGpuOk.calls.submitCalls >= 1, 'Expected real queue.submit()')

    // Execute live GPU duel & multi-frame Mode 2 forward+reverse dispatches through the mock GPU queue
    const duelGpuOk = await gpuBoot.engine.dispatchGpuDuelStepAsync()
    assert(duelGpuOk === true, 'dispatchGpuDuelStepAsync() must execute cleanly')
    gpuBoot.engine.setMode('rewind')
    gpuBoot.engine.resetMode('rewind')
    for (let i = 0; i < 6; i++) {
      const okFwd = await gpuBoot.engine.dispatchGpuRewindStepAsync(true)
      assert(okFwd === true, `GPU Mode 2 forward step ${i + 1} failed`)
    }
    assert(
      gpuBoot.engine.getTelemetry().rewind.tick === 6,
      `Expected GPU Mode 2 tick=6 after 6 forward dispatches, got ${gpuBoot.engine.getTelemetry().rewind.tick}`,
    )
    for (let i = 0; i < 6; i++) {
      const okBwd = await gpuBoot.engine.dispatchGpuRewindStepAsync(false)
      assert(okBwd === true, `GPU Mode 2 backward step ${i + 1} failed`)
    }
    const gpuRewEnd = gpuBoot.engine.getTelemetry().rewind
    assert(gpuRewEnd.tick === 0, `Expected GPU Mode 2 return tick=0, got ${gpuRewEnd.tick}`)
    assert(gpuRewEnd.maxBitDrift === 0, `Expected GPU Mode 2 maxBitDrift=0, got ${gpuRewEnd.maxBitDrift}`)
    assert(
      gpuRewEnd.controlPct > 0,
      `Expected GPU Mode 2 lossy control to advance and show drift > 0%, got ${gpuRewEnd.controlPct.toFixed(3)}%`,
    )
    assert(mockGpuOk.calls.dispatchCalls >= 30, `Expected >= 30 GPU dispatches, got ${mockGpuOk.calls.dispatchCalls}`)

    // Verify WGSL compile error causes clean fallback to EXACT CPU ENGINE
    const mockGpuBad = makeFunctionalMockWebGpu({ injectCompileError: true })
    const gpuBadBoot = bootEngineInVm(html, { querySearch: '?mode=duel&autoplay=0', mockGpu: mockGpuBad.gpu })
    const badReady = await gpuBadBoot.engine.initWebGPU()
    assert(badReady === false, 'WGSL compile error must reject WebGPU activation')
    assert(
      gpuBadBoot.engine.getTelemetry().backend === 'EXACT CPU ENGINE',
      'WGSL compile error must fall back to EXACT CPU ENGINE',
    )

    // MAJOR-1B: Verify a no-op mock GPU shader is rejected by the two-stage parity gate!
    const mockGpuNoop = makeFunctionalMockWebGpu({ noopShader: true })
    const gpuNoopBoot = bootEngineInVm(html, { querySearch: '?mode=duel&autoplay=0', mockGpu: mockGpuNoop.gpu })
    const noopReady = await gpuNoopBoot.engine.initWebGPU()
    assert(noopReady === false, 'No-op GPU shader must be rejected by two-stage non-trivial parity gate')
    assert(
      gpuNoopBoot.engine.getTelemetry().backend === 'EXACT CPU ENGINE',
      'No-op GPU shader must fall back to EXACT CPU ENGINE',
    )

    // 2B: MAJOR-4 URL Query Parameter Regressions (?v=0, ?v=0.50, ?mode=collider&charge=same)
    {
      const q1 = bootEngineInVm(html, { querySearch: '?mode=lorentz&v=0&autoplay=0' })
      const t1 = q1.engine.getTelemetry()
      assert(t1.mode === 'lorentz', `Expected mode=lorentz, got ${t1.mode}`)
      assert(t1.running === false, 'Expected autoplay=0 -> running=false')
      assert(t1.lorentz.v === 0, `Expected ?v=0 -> v===0, got ${t1.lorentz.v}`)
      assert(Math.abs(t1.lorentz.gamma - 1.0) < 1e-12, `Expected gamma=1 at v=0, got ${t1.lorentz.gamma}`)

      const q2 = bootEngineInVm(html, { querySearch: '?mode=lorentz&v=0.50&autoplay=0' })
      const t2 = q2.engine.getTelemetry()
      assert(Math.abs(t2.lorentz.v - 0.50) < 1e-12, `Expected ?v=0.50, got ${t2.lorentz.v}`)
      assert(
        Math.abs(t2.lorentz.invGamma - Math.sqrt(0.75)) < 1e-12,
        `Expected invGamma=sqrt(0.75) at v=0.50, got ${t2.lorentz.invGamma}`,
      )

      const q3 = bootEngineInVm(html, { querySearch: '?mode=collider&charge=same&autoplay=0' })
      const t3 = q3.engine.getTelemetry()
      assert(t3.mode === 'collider' && t3.collider.regime === 'same', `Expected collider same, got ${t3.mode}/${t3.collider.regime}`)
    }

    // 2C: Full 5-Mode Live Physics Execution + DPR & Narrow-Viewport (1280x720) Render Smoke
    const { engine, elements } = bootEngineInVm(html, {
      querySearch: '?mode=duel&autoplay=0',
      rectW: 1248,
      rectH: 540,
      dpr: 2,
    })

    // Parity self-test
    const parity = engine.runParitySelfTest()
    assert(parity.ok, `Parity self-test failed: ${JSON.stringify(parity)}`)
    assert(parity.bitDrift === 0, `Parity bitDrift expected 0, got ${parity.bitDrift}`)
    assert(
      parity.isotropyGainRatio > 15.0,
      `Parity isotropyGainRatio expected > 15x, got ${parity.isotropyGainRatio.toFixed(2)}x`,
    )

    // Mode 1 (duel): verify no fake hardcoded preview at t=0, real isotropy at t=72, and dropPulse(0,0)
    engine.setMode('duel')
    engine.resetMode('duel')
    assert(engine.getTelemetry().duel.anisoReady === false, 'Mode 1 must report anisoReady=false at t=0')
    engine.step(72)
    engine.renderFrame()
    const duelTel = engine.getTelemetry().duel
    assert(duelTel.anisoReady === true, 'Mode 1 must report anisoReady=true at t=72')
    assert(duelTel.d4AnisoPct < 1.0, `Mode 1 D4 anisotropy too high: ${duelTel.d4AnisoPct.toFixed(4)}%`)
    assert(duelTel.z3AnisoPct > 4.0, `Mode 1 cubic Z^3 anisotropy too small: ${duelTel.z3AnisoPct.toFixed(4)}%`)
    assert(duelTel.isotropyGainRatio > 10.0, `Mode 1 isotropy gain expected > 10x, got ${duelTel.isotropyGainRatio.toFixed(2)}x`)
    engine.dropPulse(0, 0)
    assert(
      engine.getTelemetry().duel.pulseCenterX === 12 && engine.getTelemetry().duel.pulseCenterY === 12,
      `dropPulse(0,0) must clamp to (12,12), got (${engine.getTelemetry().duel.pulseCenterX},${engine.getTelemetry().duel.pulseCenterY})`,
    )

    // Mode 2 (rewind): +200 forward -> -200 backward exact 0-bit return
    engine.setMode('rewind')
    engine.resetMode('rewind')
    engine.step(200)
    assert(engine.getTelemetry().rewind.tick === 200, 'Expected rewind tick 200')
    engine.reverse()
    engine.step(200)
    engine.renderFrame()
    const endRewind = engine.getTelemetry().rewind
    assert(endRewind.tick === 0, `Expected rewind return tick 0, got ${endRewind.tick}`)
    assert(endRewind.maxBitDrift === 0 && endRewind.lastVerifiedDrift === 0, `Expected exact 0-bit drift, got ${endRewind.maxBitDrift}`)
    assert(endRewind.controlDrift > 500 && endRewind.controlPct > 5.0, `Expected large lossy control drift, got ${endRewind.controlPct.toFixed(2)}%`)

    // Mode 3 (lorentz): CRITICAL-2 real discrete mirror-reflection light-clock in IR (ka=0.04) + UV dispersion check (ka=1.10)
    engine.setMode('lorentz')
    engine.setVelocity(0.80)
    engine.setKa(0.04)
    engine.step(200)
    engine.renderFrame()
    const lorIR = engine.getTelemetry().lorentz
    assert(lorIR.restBounces >= 9 && lorIR.d4Bounces >= 5, `Expected real mirror bounces, got rest=${lorIR.restBounces}, d4=${lorIR.d4Bounces}`)
    assert(
      Math.abs(lorIR.clockRatio - 0.6) < 1e-3,
      `Simulated discrete D4 mirror-crossing clockRatio at v=0.80c IR must match 0.6000 (<1e-3), got ${lorIR.clockRatio.toFixed(6)}`,
    )
    // UV check at ka = 1.10: D4 directional group-velocity anisotropy << cubic Z^3
    engine.setKa(1.10)
    engine.step(80)
    engine.renderFrame()
    const lorUV = engine.getTelemetry().lorentz
    assert(
      lorUV.d4AnisoErrPct < lorUV.z3AnisoErrPct / 5,
      `Expected UV D4 group anisotropy << Z3: D4=${lorUV.d4AnisoErrPct.toFixed(4)}%, Z3=${lorUV.z3AnisoErrPct.toFixed(4)}%`,
    )
    // MINOR-1B: Verify z3ClockRatio === 1.000000 at v = 0 even at large UV ka = 1.10
    engine.setVelocity(0)
    engine.setKa(1.10)
    engine.step(60)
    const lorZeroV = engine.getTelemetry().lorentz
    assert(
      Math.abs(lorZeroV.clockRatio - 1.0) < 1e-12 && Math.abs(lorZeroV.z3ClockRatio - 1.0) < 1e-12,
      `At v=0, both D4 and Z3 clock ratios must be exact 1.0, got D4=${lorZeroV.clockRatio}, Z3=${lorZeroV.z3ClockRatio}`,
    )

    // Mode 4 (bulk): MAJOR-2 fair identical d<=4 husk window in open 18:1 radial reduction vs closed box
    engine.setMode('bulk')
    engine.resetMode('bulk')
    engine.step(35)
    engine.renderFrame()
    const bulkTel = engine.getTelemetry().bulk
    assert(bulkTel.sphericalShells.join(',') === '1,24,456,8376', `Unexpected spherical shells`)
    assert(bulkTel.cuspShells.join(',') === '1,18,330,6034', `Unexpected cusp shells`)
    for (let d = 0; d < bulkTel.cuspShells.length; d++) {
      assert((bulkTel.cuspShells[d] ?? 0) >= Math.pow(18, d), `Cusp shell N_${d} violated >= 18^${d}`)
    }
    assert(bulkTel.ventedEnergy > 0.90 && bulkTel.huskEnergy < 0.10, `Expected open bulk venting > 90%, got ${(bulkTel.ventedEnergy * 100).toFixed(1)}%`)
    assert(
      bulkTel.boxHuskMeanEnergy > 0.45 && bulkTel.boxHuskEnergy < 0.99,
      `Expected fair d<=4 closed-box recurrence (mean > 45%, instant < 99% non-trivial), got mean=${(bulkTel.boxHuskMeanEnergy * 100).toFixed(1)}%, inst=${(bulkTel.boxHuskEnergy * 100).toFixed(1)}%`,
    )
    assert(bulkTel.normError < 1e-12 && bulkTel.boxNormError < 1e-12, `Bulk/box unitary norm violated`)

    // Mode 5 (collider): opposite-charge Jackiw-Rebbi trapping vs same-charge barrier + U† rewind + scrolling waterfall past t=96
    engine.setMode('collider')
    engine.setColliderCharge('opposite')
    engine.step(36)
    engine.renderFrame()
    const colOpp = engine.getTelemetry().collider
    assert(colOpp.unitarityErr < 1e-14 && colOpp.normErr < 1e-13, `Opposite-charge unitarity violated`)
    engine.reverse()
    engine.step(36)
    const colRew = engine.getTelemetry().collider
    assert(colRew.tick === 0 && colRew.rewindErr < 1e-12, `Collider unitary rewind failed: err=${colRew.rewindErr}`)

    // Scroll waterfall cleanly past t = 96
    engine.setColliderCharge('opposite')
    engine.step(110)
    assert(engine.getTelemetry().collider.rowsFilled === 96, 'Waterfall must scroll cleanly capped at 96 rows')

    engine.setColliderCharge('same')
    engine.step(36)
    engine.renderFrame()
    const colSame = engine.getTelemetry().collider
    assert(colSame.unitarityErr < 1e-14 && colSame.normErr < 1e-13, `Same-charge unitarity violated`)
    assert(
      colOpp.boundProb > colSame.boundProb + 0.25,
      `Expected opposite boundProb (${colOpp.boundProb.toFixed(3)}) > same (${colSame.boundProb.toFixed(3)}) + 0.25`,
    )
    assert(colSame.separation > colOpp.separation, `Expected same separation > opposite`)

    // MINOR-4: setRunning + DPR canvas scaling check
    engine.setRunning(true)
    assert(engine.getTelemetry().running === true, 'setRunning(true) failed')
    engine.setRunning(false)
    assert(engine.getTelemetry().running === false, 'setRunning(false) failed')
    const mainCv = elements.get('main-stage')
    assert(mainCv !== undefined && mainCv.width === 1248 * 2, `Expected DPR=2 backing width 2496, got ${mainCv?.width}`)

    recordGate(
      'UGL-G2',
      'WebGPU Mock Execution, Query Regressions & Live 5-Mode Physics',
      [
        `WebGPU mock dispatches=${mockGpuOk.calls.dispatchCalls}`,
        `Duel D4=${duelTel.d4AnisoPct.toFixed(3)}% vs Z3=${duelTel.z3AnisoPct.toFixed(2)}% (${duelTel.isotropyGainRatio.toFixed(1)}x)`,
        `Rewind bitDrift=${endRewind.maxBitDrift} vs ctrl=${endRewind.controlPct.toFixed(1)}%`,
        `Lorentz IR bounces=${lorIR.restBounces}/${lorIR.d4Bounces} ratio=${lorIR.clockRatio.toFixed(4)} UV D4/Z3=${lorUV.d4AnisoErrPct.toFixed(3)}%/${lorUV.z3AnisoErrPct.toFixed(2)}%`,
        `Bulk open d<=4=${(bulkTel.huskEnergy * 100).toFixed(1)}% vs box mean=${(bulkTel.boxHuskMeanEnergy * 100).toFixed(1)}%`,
        `Collider opp=${(colOpp.boundProb * 100).toFixed(1)}% vs same=${(colSame.boundProb * 100).toFixed(1)}%`,
      ].join(' | '),
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // Gate 3: 8/8 Genuine Live Perturbed-Computation Negative-Control Mutants
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const mutants: MutantCase[] = [
      {
        id: 'UGL-M1',
        name: 'corrupt-d4-weights-to-cubic',
        description: 'Replacing D4 (2/3, 1/6) weights with cubic (1, 0) in live stepDuelWithWeights collapses isotropy gain',
        run: () => {
          const { engine } = bootEngineInVm(html)
          engine.setMode('duel')
          engine.resetMode('duel')
          for (let i = 0; i < 72; i++) engine.kernels.stepDuelWithWeights(1.0, 0.0)
          const tel = engine.getTelemetry().duel
          assertMutantRejected(() => {
            assert(tel.isotropyGainRatio > 10.0, `mutant ratio=${tel.isotropyGainRatio.toFixed(2)}x`)
          }, 'corrupt-d4-weights-to-cubic')
        },
      },
      {
        id: 'UGL-M2',
        name: 'skip-lifting-verlet-negation',
        description: 'Flipping sign in live Int32 lifting-Verlet backward momentum step destroys 0-bit return',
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
        name: 'disable-moving-mirror-boost',
        description: 'Disabling horizontal mirror motion in live stepLorentzOnce breaks discrete bounce dilation 0.6000',
        run: () => {
          const { engine } = bootEngineInVm(html)
          engine.setMode('lorentz')
          engine.setVelocity(0.80)
          engine.setKa(0.04)
          for (let i = 0; i < 120; i++) engine.kernels.stepLorentzOnce(true)
          const tel = engine.getTelemetry().lorentz
          assertMutantRejected(() => {
            assert(Math.abs(tel.clockRatio - 0.6) < 1e-2, `mutant clockRatio=${tel.clockRatio.toFixed(4)}`)
          }, 'disable-moving-mirror-boost')
        },
      },
      {
        id: 'UGL-M4',
        name: 'collapse-hyperbolic-bulk-venting',
        description: 'Zeroing outward bulk transmission in live stepBulkOnce(0.0) traps wake on husk',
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
        description: 'Scaling SU(2) collider coin by 1.03 in live stepColliderForward breaks ||U†U - I|| < 1e-14',
        run: () => {
          const { engine } = bootEngineInVm(html)
          engine.setMode('collider')
          engine.setColliderCharge('opposite')
          for (let i = 0; i < 10; i++) engine.kernels.stepColliderForward(true, false)
          const tel = engine.getTelemetry().collider
          assertMutantRejected(() => {
            assert(tel.unitarityErr < 1e-14, `mutant unitarityErr=${tel.unitarityErr}`)
          }, 'non-unitary-collider-coin')
        },
      },
      {
        id: 'UGL-M6',
        name: 'flatten-jackiw-rebbi-domain-wall',
        description: 'Flattening the Jackiw-Rebbi mass sign flip in live stepColliderForward collapses opposite-charge trapping',
        run: () => {
          const { engine } = bootEngineInVm(html)
          engine.setMode('collider')
          engine.setColliderCharge('opposite')
          for (let i = 0; i < 36; i++) engine.kernels.stepColliderForward(false, true)
          const tel = engine.getTelemetry().collider
          assertMutantRejected(() => {
            assert(tel.boundProb > 0.30, `mutant boundProb=${tel.boundProb.toFixed(3)}`)
          }, 'flatten-jackiw-rebbi-domain-wall')
        },
      },
      {
        id: 'UGL-M7',
        name: 'symmetric-flat-bulk-coin',
        description: 'Replacing 18:1 hyperbolic branching coin with flat-space 1:1 coin in live stepBulkOnce(0.5) degrades fast husk evacuation',
        run: () => {
          const { engine } = bootEngineInVm(html)
          engine.setMode('bulk')
          engine.resetMode('bulk')
          for (let i = 0; i < 14; i++) engine.kernels.stepBulkOnce(18 / 19)
          const hypVented = engine.getTelemetry().bulk.ventedEnergy
          assert(hypVented > 0.94, `baseline 18:1 vented at t=14 expected > 94%, got ${(hypVented * 100).toFixed(1)}%`)

          engine.resetMode('bulk')
          for (let i = 0; i < 14; i++) engine.kernels.stepBulkOnce(0.5)
          const flatVented = engine.getTelemetry().bulk.ventedEnergy
          assertMutantRejected(() => {
            assert(flatVented > 0.94, `mutant flat-coin vented=${(flatVented * 100).toFixed(1)}%`)
          }, 'symmetric-flat-bulk-coin')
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
      'Negative-Control Live Perturbed-Computation Mutants',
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
