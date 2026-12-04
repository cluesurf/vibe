// Scaled WebGPU runner for:
//   1. 4D D_4 24-direction bit-packed lattice gas (1 u32 per site = 24 binary channels,
//      2D workgroup dispatch, exact particle number + 4-momentum + time-reversal involution).
//   2. 2D-dispatch {3,4,3,4} Coxeter bulk wave with 8-cell-per-u32 packed ternary state.
//
// Usage:
//   npx tsx code/compute/run-gas-24dir-scaled.ts
//   npx tsx code/compute/run-gas-24dir-scaled.ts --large

import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildCellGraph } from '@/code/substrate/coxeter/cell-direct'
import {
  CELLS_PER_WORD,
  PACKED_WAVE_REVERSE_WGSL,
  PACKED_WAVE_WG_X,
  PACKED_WAVE_WG_Y,
  compute2DDispatch,
} from '@/code/compute/wave-packed.wgsl'
import {
  BULK_3434_2D_WGSL,
  GAS_24DIR_CONJUGATE_WGSL,
  GAS_24DIR_PACKED_WGSL,
  gas24DirConservation,
  gas24DirPackedBytes,
  stepBulk3434PackedCpu,
  stepGas24DirCpu,
} from '@/code/compute/bulk-3434-scaled.wgsl'
import {
  BILLION_BUFFER_BYTES,
  loadWebGpuAdapter,
  requestMaxDevice,
} from '@/code/compute/run-scale-billion'

export type Gas24DirGpuParityResult = {
  readonly side: number
  readonly siteCount: number
  readonly beats: number
  readonly forwardMismatches: number
  readonly reversalMismatches: number
  readonly particleCountStart: number
  readonly particleCountEnd: number
  readonly momentumStart: readonly [number, number, number, number]
  readonly momentumEnd: readonly [number, number, number, number]
  readonly passed: boolean
}

export type Gas24DirBenchResult = {
  readonly side: number
  readonly siteCount: number
  readonly channels: number
  readonly bufferBytes: number
  readonly beats: number
  readonly seconds: number
  readonly beatsPerSec: number
  readonly millionSitesPerSec: number
  readonly billionChannelsPerSec: number
  readonly gx: number
  readonly gy: number
}

export type Bulk3434GpuParityResult = {
  readonly cellCount: number
  readonly edgeCount: number
  readonly totalWords: number
  readonly beats: number
  readonly forwardMismatches: number
  readonly reversalMismatches: number
  readonly passed: boolean
}

// Deterministic zero-PRNG seed for 4D D_4 24-bit site masks (mixes zero-momentum and nonzero-momentum states).
export function makeDeterministicGasSeed(siteCount: number): Uint32Array {
  const out = new Uint32Array(siteCount)
  let acc = 0x9e3779b9
  for (let i = 0; i < siteCount; i++) {
    acc = (Math.imul(acc, 1664525) + 1013904223) >>> 0
    if ((i & 7) === 0) {
      // Inject exact zero-momentum pairs (0b1001 or 0b0110 across planes) to exercise both collision branches
      const p0 = (acc & 1) === 0 ? 0x9 : 0x6
      const p1 = ((acc >>> 1) & 1) === 0 ? 0x9 : 0x0
      const p2 = ((acc >>> 2) & 1) === 0 ? 0x6 : 0x0
      out[i] = (p0 | (p1 << 4) | (p2 << 8)) >>> 0
    } else {
      // Sparse general 24-bit occupancy (~25% density so head-on pairs occur frequently)
      const a = acc & 0xffffff
      acc = (Math.imul(acc, 1664525) + 1013904223) >>> 0
      const b = acc & 0xffffff
      out[i] = (a & b) & 0xffffff
    }
  }
  return out
}

// Deterministic zero-PRNG packed seed for CSR bulk graph (trailing lanes zeroed).
export function makeDeterministicBulkSeed(cellCount: number): Uint32Array {
  const totalWords = Math.ceil(cellCount / CELLS_PER_WORD)
  const out = new Uint32Array(totalWords)
  let acc = 0x243f6a88
  for (let i = 0; i < cellCount; i++) {
    acc = (Math.imul(acc, 1664525) + 1013904223) >>> 0
    const cur = (acc >>> 24) % 3
    const prev = ((acc >>> 16) & 0xff) % 3
    const w = i >>> 3
    const shift = (i & 7) * 4
    out[w] = (out[w]! | (((prev << 2) | cur) << shift)) >>> 0
  }
  return out
}

async function readBackU32(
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
  const out = new Uint32Array(staging.getMappedRange().slice(0))
  staging.unmap()
  staging.destroy()
  return out
}

// Run bit-exact GPU-vs-CPU parity + conservation + GPU time-reversal involution on 4D D_4 gas.
export async function runGas24DirGpuParity(
  device: GPUDevice,
  side: number = 6,
  beats: number = 16,
): Promise<Gas24DirGpuParityResult> {
  const siteCount = side * side * side * side
  const byteLength = siteCount * 4
  const dispatch = compute2DDispatch(
    siteCount,
    PACKED_WAVE_WG_X,
    PACKED_WAVE_WG_Y,
    Number(device.limits.maxComputeWorkgroupsPerDimension),
  )

  const seed = makeDeterministicGasSeed(siteCount)
  const startCons = gas24DirConservation(seed)

  const params = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  })
  device.queue.writeBuffer(
    params,
    0,
    new Uint32Array([side, siteCount, dispatch.strideX, 0]),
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

  const stepPipe = device.createComputePipeline({
    layout: 'auto',
    compute: {
      module: device.createShaderModule({ code: GAS_24DIR_PACKED_WGSL }),
      entryPoint: 'main',
    },
  })
  const conjPipe = device.createComputePipeline({
    layout: 'auto',
    compute: {
      module: device.createShaderModule({ code: GAS_24DIR_CONJUGATE_WGSL }),
      entryPoint: 'main',
    },
  })

  const mkBg = (pipe: GPUComputePipeline, r: GPUBuffer, w: GPUBuffer): GPUBindGroup =>
    device.createBindGroup({
      layout: pipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: params } },
        { binding: 1, resource: { buffer: r } },
        { binding: 2, resource: { buffer: w } },
      ],
    })

  const stepBg: [GPUBindGroup, GPUBindGroup] = [
    mkBg(stepPipe, bufs[0], bufs[1]),
    mkBg(stepPipe, bufs[1], bufs[0]),
  ]
  const conjBg: [GPUBindGroup, GPUBindGroup] = [
    mkBg(conjPipe, bufs[0], bufs[1]),
    mkBg(conjPipe, bufs[1], bufs[0]),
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

  const gpuForward = await readBackU32(device, bufs[src]!, byteLength)
  const endCons = gas24DirConservation(gpuForward)

  let cpuForward = seed.slice()
  for (let b = 0; b < beats; b++) {
    cpuForward = stepGas24DirCpu(cpuForward, side)
  }

  let forwardMismatches = 0
  for (let i = 0; i < siteCount; i++) {
    if (gpuForward[i] !== cpuForward[i]) {
      forwardMismatches++
    }
  }

  // Exact GPU time-reversal: (Rev o C) -> F^beats -> (Rev o C)
  {
    const enc = device.createCommandEncoder()
    {
      const pass = enc.beginComputePass()
      pass.setPipeline(conjPipe)
      pass.setBindGroup(0, conjBg[src]!)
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
      pass.setPipeline(conjPipe)
      pass.setBindGroup(0, conjBg[src]!)
      pass.dispatchWorkgroups(dispatch.gx, dispatch.gy)
      pass.end()
      src = 1 - src
    }
    device.queue.submit([enc.finish()])
  }

  const gpuReversed = await readBackU32(device, bufs[src]!, byteLength)

  let reversalMismatches = 0
  for (let i = 0; i < siteCount; i++) {
    if (gpuReversed[i] !== seed[i]) {
      reversalMismatches++
    }
  }

  bufs[0].destroy()
  bufs[1].destroy()
  params.destroy()

  const conserved =
    startCons.particleCount === endCons.particleCount &&
    startCons.momentum.every((m, idx) => m === endCons.momentum[idx])

  return {
    side,
    siteCount,
    beats,
    forwardMismatches,
    reversalMismatches,
    particleCountStart: startCons.particleCount,
    particleCountEnd: endCons.particleCount,
    momentumStart: startCons.momentum,
    momentumEnd: endCons.momentum,
    passed: forwardMismatches === 0 && reversalMismatches === 0 && conserved,
  }
}

// Benchmark 4D D_4 bit-packed lattice gas throughput on side^4 sites.
export async function benchGas24DirGpu(
  device: GPUDevice,
  side: number,
  beats: number,
): Promise<Gas24DirBenchResult> {
  const siteCount = side * side * side * side
  const bufferBytes = gas24DirPackedBytes(side)
  if (bufferBytes > Number(device.limits.maxStorageBufferBindingSize)) {
    throw new Error(
      `buffer ${(bufferBytes / (1024 * 1024)).toFixed(0)} MiB exceeds maxStorageBufferBindingSize`,
    )
  }

  const dispatch = compute2DDispatch(
    siteCount,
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
    new Uint32Array([side, siteCount, dispatch.strideX, 0]),
  )

  const mkState = (): GPUBuffer =>
    device.createBuffer({
      size: bufferBytes,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    })

  const bufs: [GPUBuffer, GPUBuffer] = [mkState(), mkState()]
  device.queue.writeBuffer(bufs[0], 0, new Uint32Array([0x009609]))

  const pipe = device.createComputePipeline({
    layout: 'auto',
    compute: {
      module: device.createShaderModule({ code: GAS_24DIR_PACKED_WGSL }),
      entryPoint: 'main',
    },
  })
  const layout = pipe.getBindGroupLayout(0)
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
      pass.setPipeline(pipe)
      pass.setBindGroup(0, bgs[w & 1]!)
      pass.dispatchWorkgroups(dispatch.gx, dispatch.gy)
      pass.end()
    }
    device.queue.submit([enc.finish()])
  }
  await device.queue.onSubmittedWorkDone()

  const startMs = performance.now()
  let src = 0
  let rem = beats
  while (rem > 0) {
    const chunk = Math.min(rem, 10)
    const enc = device.createCommandEncoder()
    for (let b = 0; b < chunk; b++) {
      const pass = enc.beginComputePass()
      pass.setPipeline(pipe)
      pass.setBindGroup(0, bgs[src]!)
      pass.dispatchWorkgroups(dispatch.gx, dispatch.gy)
      pass.end()
      src = 1 - src
    }
    device.queue.submit([enc.finish()])
    rem -= chunk
  }
  await device.queue.onSubmittedWorkDone()
  const seconds = (performance.now() - startMs) / 1000

  bufs[0].destroy()
  bufs[1].destroy()
  params.destroy()

  const beatsPerSec = beats / seconds
  const channels = siteCount * 24

  return {
    side,
    siteCount,
    channels,
    bufferBytes,
    beats,
    seconds,
    beatsPerSec,
    millionSitesPerSec: (beatsPerSec * siteCount) / 1e6,
    billionChannelsPerSec: (beatsPerSec * channels) / 1e9,
    gx: dispatch.gx,
    gy: dispatch.gy,
  }
}

// Run bit-exact GPU-vs-CPU parity + GPU time-reversal on the 2D-dispatch packed {3,4,3,4} bulk.
export async function runBulk3434GpuParity(
  device: GPUDevice,
  cellCount: number,
  offsets: Uint32Array,
  adj: Uint32Array,
  beats: number = 20,
): Promise<Bulk3434GpuParityResult> {
  const totalWords = Math.ceil(cellCount / CELLS_PER_WORD)
  const byteLength = totalWords * 4
  const dispatch = compute2DDispatch(
    totalWords,
    PACKED_WAVE_WG_X,
    PACKED_WAVE_WG_Y,
    Number(device.limits.maxComputeWorkgroupsPerDimension),
  )

  const seed = makeDeterministicBulkSeed(cellCount)

  const stepParams = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  })
  device.queue.writeBuffer(
    stepParams,
    0,
    new Uint32Array([cellCount, totalWords, dispatch.strideX, 0]),
  )

  const revParams = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  })
  device.queue.writeBuffer(
    revParams,
    0,
    new Uint32Array([totalWords, 1, totalWords, dispatch.strideX]),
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

  const offBuf = device.createBuffer({
    size: offsets.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  })
  device.queue.writeBuffer(offBuf, 0, offsets)

  const adjBuf = device.createBuffer({
    size: adj.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  })
  device.queue.writeBuffer(adjBuf, 0, adj)

  const stepPipe = device.createComputePipeline({
    layout: 'auto',
    compute: {
      module: device.createShaderModule({ code: BULK_3434_2D_WGSL }),
      entryPoint: 'main',
    },
  })
  const revPipe = device.createComputePipeline({
    layout: 'auto',
    compute: {
      module: device.createShaderModule({ code: PACKED_WAVE_REVERSE_WGSL }),
      entryPoint: 'main',
    },
  })

  const bindStep = (r: GPUBuffer, w: GPUBuffer): GPUBindGroup =>
    device.createBindGroup({
      layout: stepPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: stepParams } },
        { binding: 1, resource: { buffer: r } },
        { binding: 2, resource: { buffer: w } },
        { binding: 3, resource: { buffer: offBuf } },
        { binding: 4, resource: { buffer: adjBuf } },
      ],
    })
  const bindRev = (r: GPUBuffer, w: GPUBuffer): GPUBindGroup =>
    device.createBindGroup({
      layout: revPipe.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: revParams } },
        { binding: 1, resource: { buffer: r } },
        { binding: 2, resource: { buffer: w } },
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

  const gpuForward = await readBackU32(device, bufs[src]!, byteLength)

  let cpuForward = seed.slice()
  for (let b = 0; b < beats; b++) {
    cpuForward = stepBulk3434PackedCpu(cpuForward, cellCount, offsets, adj)
  }

  let forwardMismatches = 0
  for (let i = 0; i < totalWords; i++) {
    if (gpuForward[i] !== cpuForward[i]) {
      forwardMismatches++
    }
  }

  // Exact GPU time reversal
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

  const gpuReversed = await readBackU32(device, bufs[src]!, byteLength)

  let reversalMismatches = 0
  for (let i = 0; i < totalWords; i++) {
    if (gpuReversed[i] !== seed[i]) {
      reversalMismatches++
    }
  }

  bufs[0].destroy()
  bufs[1].destroy()
  offBuf.destroy()
  adjBuf.destroy()
  stepParams.destroy()
  revParams.destroy()

  return {
    cellCount,
    edgeCount: adj.length,
    totalWords,
    beats,
    forwardMismatches,
    reversalMismatches,
    passed: forwardMismatches === 0 && reversalMismatches === 0,
  }
}

export function buildBulk3434Csr(maxCells: number): {
  readonly cellCount: number
  readonly offsets: Uint32Array
  readonly adj: Uint32Array
} {
  const g = buildCellGraph({ symbol: [3, 4, 3, 4], maxCells })
  const n = g.cellCount
  const offsets = new Uint32Array(n + 1)
  for (let i = 0; i < n; i++) {
    offsets[i + 1] = offsets[i]! + g.neighbors[i]!.length
  }
  const adj = new Uint32Array(offsets[n]!)
  let p = 0
  for (let i = 0; i < n; i++) {
    for (const nb of g.neighbors[i]!) {
      adj[p++] = nb
    }
  }
  return { cellCount: n, offsets, adj }
}

async function main(): Promise<void> {
  const allowLarge = process.argv.includes('--large')
  const { adapter, reason } = await loadWebGpuAdapter()

  if (!adapter) {
    console.log(`WebGPU 4D D_4 bit-packed gas runner: ${reason}`)
    console.log('Headless environment detected, skipping live GPU dispatch cleanly.')
    return
  }

  const { device, limits } = await requestMaxDevice(adapter, BILLION_BUFFER_BYTES)
  console.log('WebGPU 4D D_4 24-dir bit-packed lattice gas + 2D-dispatch {3,4,3,4} bulk runner')
  console.log(
    `  negotiated limits: maxStorage=${(limits.maxStorageBufferBindingSize / (1024 * 1024)).toFixed(0)} MiB, maxBuffer=${(limits.maxBufferSize / (1024 * 1024)).toFixed(0)} MiB`,
  )

  const gasParity = await runGas24DirGpuParity(device, 8, 16)
  console.log(
    `  4D D_4 gas parity L=8 (${gasParity.siteCount} sites, ${gasParity.beats} beats): forwardMismatches=${gasParity.forwardMismatches}, reversalMismatches=${gasParity.reversalMismatches}, N=${gasParity.particleCountStart}->${gasParity.particleCountEnd}, P=[${gasParity.momentumStart.join(',')}]->[${gasParity.momentumEnd.join(',')}] -> ${gasParity.passed ? 'PASS' : 'FAIL'}`,
  )

  const sides = allowLarge ? [16, 32, 64, 96] : [16, 32, 64]
  console.log('')
  console.log(
    `  ${'4D L'.padEnd(8)} ${'sites'.padEnd(13)} ${'buf MiB'.padEnd(10)} ${'dispatch'.padEnd(12)} ${'beats/s'.padEnd(10)} ${'M sites/s'.padEnd(11)} B ch/s`,
  )
  for (const side of sides) {
    const beats = side <= 32 ? 40 : side <= 64 ? 10 : 4
    try {
      const r = await benchGas24DirGpu(device, side, beats)
      console.log(
        `  ${`L=${side}`.padEnd(8)} ${r.siteCount.toLocaleString().padEnd(13)} ${(r.bufferBytes / (1024 * 1024)).toFixed(2).padEnd(10)} ${`${r.gx}x${r.gy}`.padEnd(12)} ${r.beatsPerSec.toFixed(1).padEnd(10)} ${r.millionSitesPerSec.toFixed(1).padEnd(11)} ${r.billionChannelsPerSec.toFixed(2)}`,
      )
    } catch (err) {
      console.log(
        `  ${`L=${side}`.padEnd(8)} skipped (${err instanceof Error ? err.message : String(err)})`,
      )
    }
  }

  console.log('')
  const csr = buildBulk3434Csr(4096)
  const bulkParity = await runBulk3434GpuParity(
    device,
    csr.cellCount,
    csr.offsets,
    csr.adj,
    20,
  )
  console.log(
    `  {3,4,3,4} packed bulk parity (${bulkParity.cellCount} cells, ${bulkParity.edgeCount} edges, ${bulkParity.totalWords} words, ${bulkParity.beats} beats): forwardMismatches=${bulkParity.forwardMismatches}, reversalMismatches=${bulkParity.reversalMismatches} -> ${bulkParity.passed ? 'PASS' : 'FAIL'}`,
  )

  if (!gasParity.passed || !bulkParity.passed) {
    process.exitCode = 1
  }

  device.destroy()
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err))
    process.exitCode = 1
  })
}
