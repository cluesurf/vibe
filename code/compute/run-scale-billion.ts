// Billion-cell bit-packed WebGPU flat-field benchmark and GPU-vs-CPU parity runner.
//
// Uses 8 cells per u32 (4 bits per cell) with 2D workgroup dispatch (@workgroup_size(16, 16)),
// reducing 32,768 x 32,768 (1,073,741,824 cells) to exact 512 MiB per buffer (1.0 GiB pair).
//
// Usage:
//   npx tsx code/compute/run-scale-billion.ts                (scales up to 16384x16384)
//   npx tsx code/compute/run-scale-billion.ts --billion      (adds 32768x32768 = 1.07B cells)
//   npx tsx code/compute/run-scale-billion.ts --max-size 8192 --beats 40

import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  CELLS_PER_WORD,
  PACKED_WAVE_REVERSE_WGSL,
  PACKED_WAVE_WGSL,
  PACKED_WAVE_WG_X,
  PACKED_WAVE_WG_Y,
  compute2DDispatch,
  packedMemoryBytes,
  reversePackedState,
  stepPackedCpu,
} from '@/code/compute/wave-packed.wgsl'

export const BILLION_GRID_SIDE = 32768
export const BILLION_BUFFER_BYTES = 512 * 1024 * 1024
const DEFAULT_SIZES = [1024, 4096, 8192, 16384, 32768] as const

export type AdapterLimitSnapshot = {
  readonly maxStorageBufferBindingSize: number
  readonly maxBufferSize: number
  readonly maxComputeWorkgroupsPerDimension: number
}

export type NegotiatedLimits = {
  readonly maxStorageBufferBindingSize: number
  readonly maxBufferSize: number
  readonly maxComputeWorkgroupsPerDimension: number
  readonly supportsBillionSingleBuffer: boolean
}

export type PackedWaveBenchResult = {
  readonly side: number
  readonly cells: number
  readonly words: number
  readonly bufferBytes: number
  readonly pairBytes: number
  readonly beats: number
  readonly seconds: number
  readonly beatsPerSec: number
  readonly billionCellsPerSec: number
  readonly effectiveGibPerSec: number
  readonly gx: number
  readonly gy: number
}

export type PackedWaveParityResult = {
  readonly side: number
  readonly beats: number
  readonly forwardMismatches: number
  readonly reversalMismatches: number
  readonly passed: boolean
}

// Compute safe requested device limits clamped strictly to adapter ceilings.
export function negotiateDeviceLimits(
  adapterLimits: AdapterLimitSnapshot,
  targetBufferBytes: number = BILLION_BUFFER_BYTES,
): NegotiatedLimits {
  const availBuffer = Math.max(0, Number(adapterLimits.maxBufferSize))
  const availStorage = Math.max(0, Number(adapterLimits.maxStorageBufferBindingSize))
  const availWg = Math.max(1, Number(adapterLimits.maxComputeWorkgroupsPerDimension))

  const maxBufferSize = Math.min(Math.max(targetBufferBytes, 128 * 1024 * 1024), availBuffer)
  const maxStorageBufferBindingSize = Math.min(
    Math.max(targetBufferBytes, 128 * 1024 * 1024),
    availStorage,
    maxBufferSize,
  )

  return {
    maxStorageBufferBindingSize,
    maxBufferSize,
    maxComputeWorkgroupsPerDimension: availWg,
    supportsBillionSingleBuffer:
      maxStorageBufferBindingSize >= BILLION_BUFFER_BYTES &&
      maxBufferSize >= BILLION_BUFFER_BYTES,
  }
}

// Deterministic zero-PRNG packed seed generator (Weyl/modular integer sequence in GF(3)).
export function makeDeterministicPackedSeed(width: number, height: number): Uint32Array {
  const wordsPerRow = width / CELLS_PER_WORD
  const totalWords = wordsPerRow * height
  const out = new Uint32Array(totalWords)
  let acc = 0x12345678
  for (let w = 0; w < totalWords; w++) {
    let word = 0
    for (let k = 0; k < CELLS_PER_WORD; k++) {
      acc = (Math.imul(acc, 1664525) + 1013904223) >>> 0
      const cur = (acc >>> 24) % 3
      const prev = ((acc >>> 16) & 0xff) % 3
      word |= ((prev << 2) | cur) << (k * 4)
    }
    out[w] = word >>> 0
  }
  return out
}

// Keep the Dawn GPU instance pinned at module scope so V8 never garbage-collects
// the underlying C++ wgpu::Instance while adapters or devices are live.
let pinnedGpuInstance: GPU | null = null

// Dynamically load Dawn (webgpu) and request a WebGPU adapter without throwing in headless CI.
export async function loadWebGpuAdapter(): Promise<{
  readonly adapter: GPUAdapter | null
  readonly reason: string
}> {
  try {
    const mod = await import('webgpu')
    Object.assign(globalThis, mod.globals)
    if (!pinnedGpuInstance) {
      pinnedGpuInstance = mod.create([])
    }
    const adapter = await pinnedGpuInstance.requestAdapter()
    if (!adapter) {
      return { adapter: null, reason: 'no WebGPU adapter available on this host' }
    }
    return { adapter, reason: 'ok' }
  } catch (err) {
    return {
      adapter: null,
      reason: `webgpu module unavailable (${err instanceof Error ? err.message : String(err)})`,
    }
  }
}

export async function requestMaxDevice(
  adapter: GPUAdapter,
  targetBufferBytes: number = BILLION_BUFFER_BYTES,
): Promise<{ readonly device: GPUDevice; readonly limits: NegotiatedLimits }> {
  const limits = negotiateDeviceLimits(
    {
      maxStorageBufferBindingSize: Number(adapter.limits.maxStorageBufferBindingSize),
      maxBufferSize: Number(adapter.limits.maxBufferSize),
      maxComputeWorkgroupsPerDimension: Number(
        adapter.limits.maxComputeWorkgroupsPerDimension,
      ),
    },
    targetBufferBytes,
  )
  const device = await adapter.requestDevice({
    requiredLimits: {
      maxStorageBufferBindingSize: limits.maxStorageBufferBindingSize,
      maxBufferSize: limits.maxBufferSize,
    },
  })
  return { device, limits }
}

async function readBackBuffer(
  device: GPUDevice,
  buffer: GPUBuffer,
  byteLength: number,
): Promise<Uint32Array> {
  const staging = device.createBuffer({
    size: byteLength,
    usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
  })
  const enc = device.createCommandEncoder()
  enc.copyBufferToBuffer(buffer, 0, staging, 0, byteLength)
  device.queue.submit([enc.finish()])
  await staging.mapAsync(GPUMapMode.READ)
  const copy = new Uint32Array(staging.getMappedRange().slice(0))
  staging.unmap()
  staging.destroy()
  return copy
}

// Run bit-exact GPU-vs-CPU parity and exact GPU time-reversal involution on side x side.
export async function runPackedWaveParity(
  device: GPUDevice,
  side: number = 128,
  beats: number = 60,
): Promise<PackedWaveParityResult> {
  const wordsPerRow = side / CELLS_PER_WORD
  const totalWords = wordsPerRow * side
  const byteLength = totalWords * 4
  const dispatch = compute2DDispatch(
    totalWords,
    PACKED_WAVE_WG_X,
    PACKED_WAVE_WG_Y,
    Number(device.limits.maxComputeWorkgroupsPerDimension),
  )

  const seed = makeDeterministicPackedSeed(side, side)

  const params = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  })
  device.queue.writeBuffer(
    params,
    0,
    new Uint32Array([wordsPerRow, side, totalWords, dispatch.strideX]),
  )

  const mkState = (): GPUBuffer =>
    device.createBuffer({
      size: byteLength,
      usage:
        GPUBufferUsage.STORAGE |
        GPUBufferUsage.COPY_SRC |
        GPUBufferUsage.COPY_DST,
    })

  const bufs: [GPUBuffer, GPUBuffer] = [mkState(), mkState()]
  device.queue.writeBuffer(bufs[0], 0, seed)

  const stepMod = device.createShaderModule({ code: PACKED_WAVE_WGSL })
  const stepPipe = device.createComputePipeline({
    layout: 'auto',
    compute: { module: stepMod, entryPoint: 'main' },
  })
  const revMod = device.createShaderModule({ code: PACKED_WAVE_REVERSE_WGSL })
  const revPipe = device.createComputePipeline({
    layout: 'auto',
    compute: { module: revMod, entryPoint: 'main' },
  })

  const bindStep = (readBuf: GPUBuffer, writeBuf: GPUBuffer): GPUBindGroup =>
    device.createBindGroup({
      layout: stepPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: params } },
        { binding: 1, resource: { buffer: readBuf } },
        { binding: 2, resource: { buffer: writeBuf } },
      ],
    })
  const bindRev = (readBuf: GPUBuffer, writeBuf: GPUBuffer): GPUBindGroup =>
    device.createBindGroup({
      layout: revPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: params } },
        { binding: 1, resource: { buffer: readBuf } },
        { binding: 2, resource: { buffer: writeBuf } },
      ],
    })

  const stepBg: [GPUBindGroup, GPUBindGroup] = [
    bindStep(bufs[0], bufs[1]),
    bindStep(bufs[1], bufs[0]),
  ]
  const revBg: [GPUBindGroup, GPUBindGroup] = [
    bindRev(bufs[0], bufs[1]),
    bindRev(bufs[1], bufs[0]),
  ]

  let src = 0
  {
    const enc = device.createCommandEncoder()
    for (let b = 0; b < beats; b++) {
      const pass = enc.beginComputePass()
      pass.setPipeline(stepPipe)
      pass.setBindGroup(0, stepBg[src]!)
      pass.dispatchWorkgroups(dispatch.gx, dispatch.gy)
      pass.end()
      src = 1 - src
    }
    device.queue.submit([enc.finish()])
  }

  const gpuForward = await readBackBuffer(device, bufs[src]!, byteLength)

  let cpuForward = seed.slice()
  for (let b = 0; b < beats; b++) {
    cpuForward = stepPackedCpu(cpuForward, side, side)
  }

  let forwardMismatches = 0
  for (let i = 0; i < totalWords; i++) {
    if (gpuForward[i] !== cpuForward[i]) {
      forwardMismatches++
    }
  }

  // Time-reversal involution strictly on GPU: reverse -> forward T beats -> reverse
  {
    const enc = device.createCommandEncoder()
    {
      const pass = enc.beginComputePass()
      pass.setPipeline(revPipe)
      pass.setBindGroup(0, revBg[src]!)
      pass.dispatchWorkgroups(dispatch.gx, dispatch.gy)
      pass.end()
      src = 1 - src
    }
    for (let b = 0; b < beats; b++) {
      const pass = enc.beginComputePass()
      pass.setPipeline(stepPipe)
      pass.setBindGroup(0, stepBg[src]!)
      pass.dispatchWorkgroups(dispatch.gx, dispatch.gy)
      pass.end()
      src = 1 - src
    }
    {
      const pass = enc.beginComputePass()
      pass.setPipeline(revPipe)
      pass.setBindGroup(0, revBg[src]!)
      pass.dispatchWorkgroups(dispatch.gx, dispatch.gy)
      pass.end()
      src = 1 - src
    }
    device.queue.submit([enc.finish()])
  }

  const gpuReversed = await readBackBuffer(device, bufs[src]!, byteLength)

  let reversalMismatches = 0
  for (let i = 0; i < totalWords; i++) {
    if (gpuReversed[i] !== seed[i]) {
      reversalMismatches++
    }
  }

  // Also confirm CPU reversal matches GPU reversal identically
  const cpuCheckRev = reversePackedState(
    (() => {
      let cur = reversePackedState(cpuForward)
      for (let b = 0; b < beats; b++) {
        cur = stepPackedCpu(cur, side, side)
      }
      return cur
    })(),
  )
  for (let i = 0; i < totalWords; i++) {
    if (cpuCheckRev[i] !== seed[i]) {
      reversalMismatches++
    }
  }

  bufs[0].destroy()
  bufs[1].destroy()
  params.destroy()

  return {
    side,
    beats,
    forwardMismatches,
    reversalMismatches,
    passed: forwardMismatches === 0 && reversalMismatches === 0,
  }
}

// Benchmark packed 8-cell-per-u32 wave throughput on a side x side grid.
export async function benchPackedWaveSize(
  device: GPUDevice,
  side: number,
  beats: number,
): Promise<PackedWaveBenchResult> {
  const cells = side * side
  const wordsPerRow = side / CELLS_PER_WORD
  const totalWords = wordsPerRow * side
  const bufferBytes = packedMemoryBytes(side, side)

  if (bufferBytes > Number(device.limits.maxStorageBufferBindingSize)) {
    throw new Error(
      `buffer ${(bufferBytes / (1024 * 1024)).toFixed(0)} MiB exceeds maxStorageBufferBindingSize ${(Number(device.limits.maxStorageBufferBindingSize) / (1024 * 1024)).toFixed(0)} MiB`,
    )
  }
  if (bufferBytes > Number(device.limits.maxBufferSize)) {
    throw new Error(
      `buffer ${(bufferBytes / (1024 * 1024)).toFixed(0)} MiB exceeds maxBufferSize ${(Number(device.limits.maxBufferSize) / (1024 * 1024)).toFixed(0)} MiB`,
    )
  }

  const dispatch = compute2DDispatch(
    totalWords,
    PACKED_WAVE_WG_X,
    PACKED_WAVE_WG_Y,
    Number(device.limits.maxComputeWorkgroupsPerDimension),
  )

  const params = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  })
  device.queue.writeBuffer(
    params,
    0,
    new Uint32Array([wordsPerRow, side, totalWords, dispatch.strideX]),
  )

  const mkState = (): GPUBuffer =>
    device.createBuffer({
      size: bufferBytes,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    })

  const bufs: [GPUBuffer, GPUBuffer] = [mkState(), mkState()]

  // Seed one central pulse word without allocating a large CPU array
  const centerWord = Math.floor(side / 2) * wordsPerRow + Math.floor(wordsPerRow / 2)
  device.queue.writeBuffer(bufs[0], centerWord * 4, new Uint32Array([0x00001001]))

  const module = device.createShaderModule({ code: PACKED_WAVE_WGSL })
  const pipeline = device.createComputePipeline({
    layout: 'auto',
    compute: { module, entryPoint: 'main' },
  })
  const layout = pipeline.getBindGroupLayout(0)
  const bgs: [GPUBindGroup, GPUBindGroup] = [
    device.createBindGroup({
      layout,
      entries: [
        { binding: 0, resource: { buffer: params } },
        { binding: 1, resource: { buffer: bufs[0] } },
        { binding: 2, resource: { buffer: bufs[1] } },
      ],
    }),
    device.createBindGroup({
      layout,
      entries: [
        { binding: 0, resource: { buffer: params } },
        { binding: 1, resource: { buffer: bufs[1] } },
        { binding: 2, resource: { buffer: bufs[0] } },
      ],
    }),
  ]

  // Warm up 2 beats
  {
    const enc = device.createCommandEncoder()
    for (let w = 0; w < 2; w++) {
      const pass = enc.beginComputePass()
      pass.setPipeline(pipeline)
      pass.setBindGroup(0, bgs[w & 1]!)
      pass.dispatchWorkgroups(dispatch.gx, dispatch.gy)
      pass.end()
    }
    device.queue.submit([enc.finish()])
  }
  await device.queue.onSubmittedWorkDone()

  // Timed run in clean batches (up to 20 passes per command buffer)
  const startMs = performance.now()
  let src = 0
  let remaining = beats
  while (remaining > 0) {
    const chunk = Math.min(remaining, 20)
    const enc = device.createCommandEncoder()
    for (let b = 0; b < chunk; b++) {
      const pass = enc.beginComputePass()
      pass.setPipeline(pipeline)
      pass.setBindGroup(0, bgs[src]!)
      pass.dispatchWorkgroups(dispatch.gx, dispatch.gy)
      pass.end()
      src = 1 - src
    }
    device.queue.submit([enc.finish()])
    remaining -= chunk
  }
  await device.queue.onSubmittedWorkDone()
  const seconds = (performance.now() - startMs) / 1000

  bufs[0].destroy()
  bufs[1].destroy()
  params.destroy()

  const beatsPerSec = beats / seconds
  const billionCellsPerSec = (beatsPerSec * cells) / 1e9
  // Minimum state traffic per beat: 1 full buffer read + 1 full buffer write
  const effectiveGibPerSec = (2 * bufferBytes * beatsPerSec) / (1024 * 1024 * 1024)

  return {
    side,
    cells,
    words: totalWords,
    bufferBytes,
    pairBytes: bufferBytes * 2,
    beats,
    seconds,
    beatsPerSec,
    billionCellsPerSec,
    effectiveGibPerSec,
    gx: dispatch.gx,
    gy: dispatch.gy,
  }
}

function parseCli(): {
  readonly allowBillion: boolean
  readonly maxSide: number
  readonly beatsOverride: number | null
} {
  const argv = process.argv.slice(2)
  let allowBillion = false
  let maxSide = 16384
  let beatsOverride: number | null = null

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!
    if (arg === '--billion') {
      allowBillion = true
      maxSide = BILLION_GRID_SIDE
    } else if (arg === '--max-size') {
      const next = Number(argv[i + 1])
      if (!Number.isInteger(next) || next < 128) {
        throw new Error(`--max-size requires an integer >= 128`)
      }
      maxSide = next
      i++
    } else if (arg === '--beats') {
      const next = Number(argv[i + 1])
      if (!Number.isInteger(next) || next < 1) {
        throw new Error(`--beats requires a positive integer`)
      }
      beatsOverride = next
      i++
    } else {
      throw new Error(`unsupported argument: ${arg}`)
    }
  }

  if (maxSide >= BILLION_GRID_SIDE && !allowBillion) {
    maxSide = 16384
  }

  return { allowBillion, maxSide, beatsOverride }
}

function defaultBeatsForSide(side: number): number {
  if (side <= 1024) {
    return 120
  }
  if (side <= 4096) {
    return 80
  }
  if (side <= 8192) {
    return 40
  }
  if (side <= 16384) {
    return 20
  }
  return 10
}

async function main(): Promise<void> {
  const cli = parseCli()
  const { adapter, reason } = await loadWebGpuAdapter()

  if (!adapter) {
    console.log(`WebGPU packed billion-cell runner: ${reason}`)
    console.log('Headless environment detected, skipping live GPU dispatch cleanly.')
    return
  }

  const { device, limits } = await requestMaxDevice(adapter, BILLION_BUFFER_BYTES)

  console.log('WebGPU packed 8-cell-per-u32 billion-cell scaling runner')
  console.log(
    `  adapter negotiated: maxStorageBufferBindingSize=${(limits.maxStorageBufferBindingSize / (1024 * 1024)).toFixed(0)} MiB, maxBufferSize=${(limits.maxBufferSize / (1024 * 1024)).toFixed(0)} MiB, maxWgPerDim=${limits.maxComputeWorkgroupsPerDimension}`,
  )
  console.log(
    `  billion-cell (32768x32768, 512 MiB/buf) eligible: ${limits.supportsBillionSingleBuffer} (--billion flag: ${cli.allowBillion})`,
  )

  const parity = await runPackedWaveParity(device, 128, 60)
  console.log(
    `  parity 128x128 (60 beats): forwardMismatches=${parity.forwardMismatches}, reversalMismatches=${parity.reversalMismatches} -> ${parity.passed ? 'PASS' : 'FAIL'}`,
  )
  if (!parity.passed) {
    process.exitCode = 1
    device.destroy()
    return
  }

  console.log('')
  console.log(
    `  ${'grid'.padEnd(13)} ${'cells'.padEnd(15)} ${'buf/pair MiB'.padEnd(15)} ${'dispatch'.padEnd(12)} ${'beats/s'.padEnd(11)} ${'B cells/s'.padEnd(11)} eff GiB/s`,
  )

  for (const side of DEFAULT_SIZES) {
    if (side > cli.maxSide) {
      continue
    }
    if (side === BILLION_GRID_SIDE && !cli.allowBillion) {
      continue
    }
    const beats = cli.beatsOverride ?? defaultBeatsForSide(side)
    try {
      const r = await benchPackedWaveSize(device, side, beats)
      const bufMib = (r.bufferBytes / (1024 * 1024)).toFixed(1)
      const pairMib = (r.pairBytes / (1024 * 1024)).toFixed(1)
      console.log(
        `  ${`${side}x${side}`.padEnd(13)} ${r.cells.toLocaleString().padEnd(15)} ${`${bufMib}/${pairMib}`.padEnd(15)} ${`${r.gx}x${r.gy}`.padEnd(12)} ${r.beatsPerSec.toFixed(1).padEnd(11)} ${r.billionCellsPerSec.toFixed(2).padEnd(11)} ${r.effectiveGibPerSec.toFixed(1)}`,
      )
    } catch (err) {
      console.log(
        `  ${`${side}x${side}`.padEnd(13)} skipped (${err instanceof Error ? err.message : String(err)})`,
      )
    }
  }

  device.destroy()
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err))
    process.exitCode = 1
  })
}
