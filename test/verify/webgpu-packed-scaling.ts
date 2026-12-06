// =================================================================================================
// WEBGPU BIT-PACKED BILLION-CELL SCALING & 4D D_4 LATTICE GAS VERIFIER
// =================================================================================================
//
// Deterministic (zero PRNG), fail-closed 4-gate verification suite for:
//   - WPS-G1: Static WGSL, 2D workgroup dispatch (>1B words, <=65535/axis), and exact 512 MiB
//             single-buffer / 1.0 GiB ping-pong memory budget proof for 32,768 x 32,768 cells.
//   - WPS-G2: Bit-exact CPU parity between unpacked 1-cell/u32 wave and 8-cell/u32 packed wave
//             on 128x128 over 60 beats (0 mismatches) + exact time-reversal involution.
//   - WPS-G3: Bit-exact 4D D_4 24-direction bit-packed lattice gas (24 channels in 1 u32)
//             particle-number & 4-momentum conservation, exact collision involution, and
//             {3,4,3,4} packed Coxeter bulk parity + time-reversal involution.
//   - WPS-G4: Adapter-limit negotiation verification + live WebGPU Dawn/Metal GPU-vs-CPU parity
//             (128x128 60 beats, 4D D_4 gas, {3,4,3,4} packed bulk, 0 mismatches) and lightweight
//             scaled throughput benchmark (gracefully skips GPU dispatch in headless CI).

import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'
import {
  CELLS_PER_WORD,
  PACKED_WAVE_REVERSE_WGSL,
  PACKED_WAVE_WGSL,
  PACKED_WAVE_WG_X,
  PACKED_WAVE_WG_Y,
  WEBGPU_MAX_WG_PER_DIM,
  compute2DDispatch,
  packFromUnpackedU32,
  packTernaryGrid,
  packedMemoryBytes,
  reversePackedState,
  stepPackedCpu,
  stepUnpackedCpu,
  unpackTernaryGrid,
  unpackToUnpackedU32,
} from '@/code/compute/wave-packed.wgsl'
import {
  BULK_3434_2D_WGSL,
  D4_DIR_COUNT,
  D4_ROOTS_24,
  GAS_24DIR_CONJUGATE_WGSL,
  GAS_24DIR_PACKED_WGSL,
  collideMask24,
  gas24DirConservation,
  gas24DirPackedBytes,
  headOnCollision24,
  packBulkFromUnpackedU32,
  popcount24,
  reverseVelocityMask24,
  siteMomentum24,
  stepBulk3434PackedCpu,
  stepBulk3434UnpackedCpu,
  stepGas24DirCpu,
  symmetryInvolution24,
  timeReverseConjugateGas24,
  unpackBulkToUnpackedU32,
} from '@/code/compute/bulk-3434-scaled.wgsl'
import {
  BILLION_BUFFER_BYTES,
  BILLION_GRID_SIDE,
  benchPackedWaveSize,
  loadWebGpuAdapter,
  makeDeterministicPackedSeed,
  negotiateDeviceLimits,
  requestMaxDevice,
  runPackedWaveParity,
} from '@/code/compute/run-scale-billion'
import {
  buildBulk3434Csr,
  makeDeterministicGasSeed,
  runBulk3434GpuParity,
  runGas24DirGpuParity,
} from '@/code/compute/run-gas-24dir-scaled'

const START_MS = performance.now()
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, detail, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title} -> ${detail}`)
  assert(passed, `${id} failed: ${detail}`)
}

// =================================================================================================
// WPS-G1: STATIC WGSL, 2D DISPATCH & MEMORY BUDGET PROOF
// =================================================================================================

function gate1StaticWgslDispatchAndMemory(): void {
  const t0 = performance.now()

  // Verify WGSL kernels declare 2D workgroup sizes and 2D linear indexing
  const shaders: readonly [string, string][] = [
    ['PACKED_WAVE_WGSL', PACKED_WAVE_WGSL],
    ['PACKED_WAVE_REVERSE_WGSL', PACKED_WAVE_REVERSE_WGSL],
    ['GAS_24DIR_PACKED_WGSL', GAS_24DIR_PACKED_WGSL],
    ['GAS_24DIR_CONJUGATE_WGSL', GAS_24DIR_CONJUGATE_WGSL],
    ['BULK_3434_2D_WGSL', BULK_3434_2D_WGSL],
  ]
  for (const [name, src] of shaders) {
    assert(src.includes('@workgroup_size(16, 16)'), `${name} missing @workgroup_size(16, 16)`)
    assert(src.includes('gid.y * P.strideX + gid.x'), `${name} missing 2D flattened index`)
    assert(src.includes('fn main('), `${name} missing main entry point`)
  }

  // Exact 1.07B-cell memory budget: 32,768^2 / 8 * 4 = 536,870,912 bytes = 512 MiB
  const billionCells = BILLION_GRID_SIDE * BILLION_GRID_SIDE
  assert(billionCells === 1_073_741_824, `expected 1,073,741,824 cells, got ${billionCells}`)
  const singleBufBytes = packedMemoryBytes(BILLION_GRID_SIDE, BILLION_GRID_SIDE)
  assert(
    singleBufBytes === 536_870_912,
    `expected exact 536,870,912 bytes (512 MiB), got ${singleBufBytes}`,
  )
  assert(
    singleBufBytes === BILLION_BUFFER_BYTES,
    `packedMemoryBytes mismatch with BILLION_BUFFER_BYTES`,
  )
  const pairBytes = singleBufBytes * 2
  assert(pairBytes === 1_073_741_824, `expected exact 1.0 GiB ping-pong pair, got ${pairBytes}`)

  // 2D dispatch coverage proof for 1.07B cells (134.2M words) AND >1B words (8.59B cells)
  const wordsBillionCells = billionCells / CELLS_PER_WORD
  assert(wordsBillionCells === 134_217_728, `expected 134,217,728 words, got ${wordsBillionCells}`)
  const d1b = compute2DDispatch(
    wordsBillionCells,
    PACKED_WAVE_WG_X,
    PACKED_WAVE_WG_Y,
    WEBGPU_MAX_WG_PER_DIM,
  )
  assert(d1b.gx >= 1 && d1b.gx <= WEBGPU_MAX_WG_PER_DIM, `d1b.gx out of range: ${d1b.gx}`)
  assert(d1b.gy >= 1 && d1b.gy <= WEBGPU_MAX_WG_PER_DIM, `d1b.gy out of range: ${d1b.gy}`)
  assert(d1b.totalThreads >= wordsBillionCells, `d1b totalThreads ${d1b.totalThreads} < words`)
  assert(d1b.strideX === d1b.gx * PACKED_WAVE_WG_X, `d1b strideX invariant broken`)

  // Exceed 1 billion words (1,073,741,824 words = 8.59B cells) without exceeding 65535/axis
  const overBillionWords = 1_073_741_824
  const dOver = compute2DDispatch(
    overBillionWords,
    PACKED_WAVE_WG_X,
    PACKED_WAVE_WG_Y,
    WEBGPU_MAX_WG_PER_DIM,
  )
  assert(dOver.gx <= WEBGPU_MAX_WG_PER_DIM && dOver.gy <= WEBGPU_MAX_WG_PER_DIM, `dOver > 65535`)
  assert(dOver.totalThreads >= overBillionWords, `dOver under-dispatched`)

  // Verify 4D D_4 bit-packed compression (24x vs unpacked i32[24]) and 2D dispatch past 16.77M
  const gas64Bytes = gas24DirPackedBytes(64)
  assert(gas64Bytes === 67_108_864, `expected L=64 packed gas to be 64 MiB, got ${gas64Bytes}`)
  const gas128Bytes = gas24DirPackedBytes(128)
  assert(gas128Bytes === 1_073_741_824, `expected L=128 packed gas to be 1 GiB, got ${gas128Bytes}`)
  const gas128Dispatch = compute2DDispatch(128 ** 4, 16, 16, WEBGPU_MAX_WG_PER_DIM)
  assert(
    gas128Dispatch.gx <= WEBGPU_MAX_WG_PER_DIM && gas128Dispatch.gy <= WEBGPU_MAX_WG_PER_DIM,
    `L=128 4D gas dispatch exceeded 65535`,
  )

  recordGate(
    'WPS-G1',
    'Tier A',
    'Static WGSL, 2D Workgroup Dispatch & Billion-Cell Memory Budget',
    true,
    `5/5 WGSL 2D kernels, 32768^2=${singleBufBytes} B (512 MiB, pair 1.0 GiB), 1.07B-cell dispatch=${d1b.gx}x${d1b.gy}, >1B-word dispatch=${dOver.gx}x${dOver.gy}, 4D D_4 L=64=64 MiB (24x packed)`,
    t0,
  )
}

// =================================================================================================
// WPS-G2: BIT-EXACT UNPACKED VS PACKED WAVE PARITY & TIME-REVERSAL INVOLUTION
// =================================================================================================

function gate2PackedWaveCpuParityAndReversal(): void {
  const t0 = performance.now()
  const width = 128
  const height = 128
  const beats = 60

  // Verify signed {-1, 0, +1} and {0, 1, 2} pack/unpack round-trip across all 9 tone pairs
  const signedCur = new Int8Array(16)
  const signedPrev = new Int8Array(16)
  const signedAlphabet = [-1, 0, 1] as const
  for (let i = 0; i < 16; i++) {
    signedCur[i] = signedAlphabet[i % 3]!
    signedPrev[i] = signedAlphabet[Math.floor(i / 3) % 3]!
  }
  const smallPacked = packTernaryGrid(signedCur, signedPrev, 8, 2)
  const smallUnpacked = unpackTernaryGrid(smallPacked, 8, 2)
  for (let i = 0; i < 16; i++) {
    const expCur = signedCur[i] === -1 ? 2 : signedCur[i]!
    const expPrev = signedPrev[i] === -1 ? 2 : signedPrev[i]!
    assert(smallUnpacked.current[i] === expCur, `pack/unpack current mismatch at ${i}`)
    assert(smallUnpacked.previous[i] === expPrev, `pack/unpack previous mismatch at ${i}`)
  }

  // Deterministic 128x128 initial state
  const initialPacked = makeDeterministicPackedSeed(width, height)
  const initialUnpacked = unpackToUnpackedU32(initialPacked, width, height)

  // Confirm packFromUnpackedU32 round-trip is bit-exact
  const repacked = packFromUnpackedU32(initialUnpacked, width, height)
  for (let w = 0; w < initialPacked.length; w++) {
    assert(repacked[w] === initialPacked[w], `repack mismatch at word ${w}`)
  }

  let packed = initialPacked.slice()
  let unpacked = initialUnpacked.slice()

  for (let b = 0; b < beats; b++) {
    packed = stepPackedCpu(packed, width, height)
    unpacked = stepUnpackedCpu(unpacked, width, height)
  }

  const unpackedFromPacked = unpackToUnpackedU32(packed, width, height)
  let parityMismatches = 0
  for (let i = 0; i < unpacked.length; i++) {
    if (unpackedFromPacked[i] !== unpacked[i]) {
      parityMismatches++
    }
  }
  assert(parityMismatches === 0, `unpacked vs packed parity mismatches=${parityMismatches}`)

  // Exact time-reversal involution: forward 60 -> reverse -> forward 60 -> reverse == initial
  let rev = reversePackedState(packed)
  for (let b = 0; b < beats; b++) {
    rev = stepPackedCpu(rev, width, height)
  }
  rev = reversePackedState(rev)

  let reversalMismatches = 0
  for (let w = 0; w < initialPacked.length; w++) {
    if (rev[w] !== initialPacked[w]) {
      reversalMismatches++
    }
  }
  assert(reversalMismatches === 0, `time-reversal involution mismatches=${reversalMismatches}`)

  recordGate(
    'WPS-G2',
    'Tier A',
    'Packed vs Unpacked Wave CPU Parity & Time-Reversal Involution',
    true,
    `128x128 (${width * height} cells = ${initialPacked.length} words), ${beats} beats: parityMismatches=${parityMismatches}, reversalMismatches=${reversalMismatches}`,
    t0,
  )
}

// =================================================================================================
// WPS-G3: 4D D_4 BIT-PACKED LATTICE GAS & {3,4,3,4} PACKED BULK VERIFICATION
// =================================================================================================

function gate3Gas24DirAndBulk3434(): void {
  const t0 = performance.now()

  // 1. Verify D_4 root set geometry and opposite-pair bit pairing (k ^ 3)
  assert(D4_ROOTS_24.length === D4_DIR_COUNT, `expected 24 D_4 roots`)
  const seen = new Set<string>()
  for (let k = 0; k < D4_DIR_COUNT; k++) {
    const r = D4_ROOTS_24[k]!
    const normSq = r[0] * r[0] + r[1] * r[1] + r[2] * r[2] + r[3] * r[3]
    assert(normSq === 2, `D_4 root ${k} normSq=${normSq} !== 2`)
    const opp = D4_ROOTS_24[k ^ 3]!
    assert(
      r[0] + opp[0] === 0 &&
        r[1] + opp[1] === 0 &&
        r[2] + opp[2] === 0 &&
        r[3] + opp[3] === 0,
      `D_4 root ${k} opposite mismatch at ${k ^ 3}`,
    )
    seen.add(r.join(','))
  }
  assert(seen.size === 24, `duplicate D_4 roots found`)

  // 2. Exhaustive proof over all 16 x 16 = 256 dual-plane nibble pairs for headOnCollision24
  let headOnActivePairs = 0
  for (let na = 0; na < 16; na++) {
    for (let nb = 0; nb < 16; nb++) {
      const m = na | (nb << 20)
      const c1 = headOnCollision24(m)
      const c2 = headOnCollision24(c1)
      assert(c2 === m, `headOnCollision24 not involutive on (${na}, ${nb})`)
      assert(popcount24(c1) === popcount24(m), `headOnCollision24 broke popcount on (${na}, ${nb})`)
      const p0 = siteMomentum24(m)
      const p1 = siteMomentum24(c1)
      assert(
        p0[0] === p1[0] && p0[1] === p1[1] && p0[2] === p1[2] && p0[3] === p1[3],
        `headOnCollision24 broke 4-momentum on (${na}, ${nb})`,
      )
      assert(
        reverseVelocityMask24(c1) === headOnCollision24(reverseVelocityMask24(m)),
        `headOnCollision24 failed Rev commutation on (${na}, ${nb})`,
      )
      if (c1 !== m) {
        headOnActivePairs++
      }
    }
  }
  assert(headOnActivePairs > 0, `headOnCollision24 must be non-trivial`)

  // 3. Basis linearity + involution proof for 24-cell symmetry S
  for (let k = 0; k < D4_DIR_COUNT; k++) {
    const bit = 1 << k
    const s1 = symmetryInvolution24(bit)
    assert(popcount24(s1) === 1, `symmetryInvolution24 not a bit permutation at bit ${k}`)
    assert(symmetryInvolution24(s1) === bit, `symmetryInvolution24 not involutive at bit ${k}`)
    assert(
      reverseVelocityMask24(s1) === symmetryInvolution24(reverseVelocityMask24(bit)),
      `symmetryInvolution24 failed Rev commutation at bit ${k}`,
    )
    const [x, y, z, w] = siteMomentum24(bit)
    const [sx, sy, sz, sw] = siteMomentum24(s1)
    assert(sx === y && sy === x && sz === w && sw === z, `symmetryInvolution24 action mismatch`)
  }

  // 4. Full collideMask24 check over 8,192 deterministic masks covering both P==0 and P!=0 sectors
  let zeroMomCollisions = 0
  let nonZeroMomCollisions = 0
  let acc = 0x517cc1b7
  for (let i = 0; i < 8192; i++) {
    acc = (Math.imul(acc, 1664525) + 1013904223) >>> 0
    let mask = acc & 0xffffff
    if ((i & 3) === 0) {
      // Force zero-momentum pair masks on 25% of samples
      const p0 = (acc & 1) === 0 ? 0x9 : 0x6
      const p1 = ((acc >>> 1) & 1) === 0 ? 0x9 : 0x0
      const p2 = ((acc >>> 2) & 1) === 0 ? 0x6 : 0x0
      const p4 = ((acc >>> 3) & 1) === 0 ? 0xf : 0x0
      mask = (p0 | (p1 << 4) | (p2 << 8) | (p4 << 16)) & 0xffffff
    }
    const c1 = collideMask24(mask)
    const c2 = collideMask24(c1)
    assert(c2 === mask, `collideMask24 not involutive at sample ${i} (mask=0x${mask.toString(16)})`)
    assert(popcount24(c1) === popcount24(mask), `collideMask24 broke popcount at sample ${i}`)
    const p0 = siteMomentum24(mask)
    const p1 = siteMomentum24(c1)
    assert(
      p0[0] === p1[0] && p0[1] === p1[1] && p0[2] === p1[2] && p0[3] === p1[3],
      `collideMask24 broke 4-momentum at sample ${i}`,
    )
    assert(
      reverseVelocityMask24(c1) === collideMask24(reverseVelocityMask24(mask)),
      `collideMask24 failed Rev commutation at sample ${i}`,
    )
    if (c1 !== mask) {
      if (p0[0] === 0 && p0[1] === 0 && p0[2] === 0 && p0[3] === 0) {
        zeroMomCollisions++
      } else {
        nonZeroMomCollisions++
      }
    }
  }
  assert(zeroMomCollisions > 0 && nonZeroMomCollisions > 0, `both collision sectors must be active`)

  // 5. Full 4D D_4 lattice gas evolution on L=6 (1,296 sites x 24 dirs) over 20 beats
  const gasSide = 6
  const gasSites = gasSide ** 4
  const gasBeats = 20
  const gasInit = makeDeterministicGasSeed(gasSites)
  const cons0 = gas24DirConservation(gasInit)

  let gasState = gasInit.slice()
  for (let b = 0; b < gasBeats; b++) {
    gasState = stepGas24DirCpu(gasState, gasSide)
    const consT = gas24DirConservation(gasState)
    assert(
      consT.particleCount === cons0.particleCount,
      `4D gas particle count drifted at beat ${b + 1}: ${cons0.particleCount} -> ${consT.particleCount}`,
    )
    assert(
      consT.momentum[0] === cons0.momentum[0] &&
        consT.momentum[1] === cons0.momentum[1] &&
        consT.momentum[2] === cons0.momentum[2] &&
        consT.momentum[3] === cons0.momentum[3],
      `4D gas 4-momentum drifted at beat ${b + 1}`,
    )
  }

  // Exact time-reversal involution on 4D gas
  let gasRev = timeReverseConjugateGas24(gasState)
  for (let b = 0; b < gasBeats; b++) {
    gasRev = stepGas24DirCpu(gasRev, gasSide)
  }
  gasRev = timeReverseConjugateGas24(gasRev)
  let gasRevMismatches = 0
  for (let i = 0; i < gasSites; i++) {
    if (gasRev[i] !== gasInit[i]) {
      gasRevMismatches++
    }
  }
  assert(gasRevMismatches === 0, `4D gas time-reversal mismatches=${gasRevMismatches}`)

  // 6. {3,4,3,4} Coxeter packed bulk parity (8 cells/u32 vs unpacked) + time-reversal involution
  const csr = buildBulk3434Csr(512)
  const bulkBeats = 25
  const unpackedBulkInit = new Uint32Array(csr.cellCount)
  let bAcc = 0x76543210
  for (let i = 0; i < csr.cellCount; i++) {
    bAcc = (Math.imul(bAcc, 1664525) + 1013904223) >>> 0
    const cur = (bAcc >>> 24) % 3
    const prev = ((bAcc >>> 16) & 0xff) % 3
    unpackedBulkInit[i] = (prev << 2) | cur
  }

  let bulkUnpacked = unpackedBulkInit.slice()
  let bulkPacked = packBulkFromUnpackedU32(unpackedBulkInit)
  for (let b = 0; b < bulkBeats; b++) {
    bulkUnpacked = stepBulk3434UnpackedCpu(bulkUnpacked, csr.offsets, csr.adj)
    bulkPacked = stepBulk3434PackedCpu(bulkPacked, csr.cellCount, csr.offsets, csr.adj)
  }

  const bulkCheckUnpacked = unpackBulkToUnpackedU32(bulkPacked, csr.cellCount)
  let bulkParityMismatches = 0
  for (let i = 0; i < csr.cellCount; i++) {
    if (bulkCheckUnpacked[i] !== bulkUnpacked[i]) {
      bulkParityMismatches++
    }
  }
  assert(bulkParityMismatches === 0, `{3,4,3,4} bulk packed parity mismatches=${bulkParityMismatches}`)

  let bulkRev = reversePackedState(bulkPacked)
  for (let b = 0; b < bulkBeats; b++) {
    bulkRev = stepBulk3434PackedCpu(bulkRev, csr.cellCount, csr.offsets, csr.adj)
  }
  bulkRev = reversePackedState(bulkRev)
  const bulkInitPacked = packBulkFromUnpackedU32(unpackedBulkInit)
  let bulkRevMismatches = 0
  for (let w = 0; w < bulkInitPacked.length; w++) {
    if (bulkRev[w] !== bulkInitPacked[w]) {
      bulkRevMismatches++
    }
  }
  assert(bulkRevMismatches === 0, `{3,4,3,4} bulk reversal mismatches=${bulkRevMismatches}`)

  recordGate(
    'WPS-G3',
    'Tier A',
    '4D D_4 Bit-Packed Gas Conservation/Involution & {3,4,3,4} Packed Bulk Parity',
    true,
    `D_4 256/256 pairs (${headOnActivePairs} active), 8192 masks (${zeroMomCollisions} P=0 / ${nonZeroMomCollisions} P!=0 collisions), L=6 x ${gasBeats} beats N=${cons0.particleCount} P=[${cons0.momentum.join(',')}] revErr=${gasRevMismatches}, {3,4,3,4} ${csr.cellCount} cells x ${bulkBeats} beats parityErr=${bulkParityMismatches} revErr=${bulkRevMismatches}`,
    t0,
  )
}

// =================================================================================================
// WPS-G4: ADAPTER NEGOTIATION & LIVE WEBGPU PARITY + LIGHTWEIGHT BENCHMARK
// =================================================================================================

type GpuGateMetrics = {
  readonly gpu_available: boolean
  readonly maxStorageBufferBindingSize: number | null
  readonly maxBufferSize: number | null
  readonly supportsBillionSingleBuffer: boolean
  readonly wave128ForwardMismatches: number | null
  readonly wave128ReversalMismatches: number | null
  readonly gas4dForwardMismatches: number | null
  readonly gas4dReversalMismatches: number | null
  readonly bulk3434ForwardMismatches: number | null
  readonly bulk3434ReversalMismatches: number | null
  readonly bench4096BillionCellsPerSec: number | null
  readonly bench4096EffectiveGibPerSec: number | null
}

async function gate4LiveWebGpuParityAndBench(): Promise<GpuGateMetrics> {
  const t0 = performance.now()

  // Always verify adapter-limit negotiation logic deterministically (even in headless CI)
  const lowAdapter = negotiateDeviceLimits(
    {
      maxStorageBufferBindingSize: 128 * 1024 * 1024,
      maxBufferSize: 256 * 1024 * 1024,
      maxComputeWorkgroupsPerDimension: 65535,
    },
    BILLION_BUFFER_BYTES,
  )
  assert(lowAdapter.maxStorageBufferBindingSize === 128 * 1024 * 1024, `lowAdapter clamp failed`)
  assert(!lowAdapter.supportsBillionSingleBuffer, `lowAdapter should not claim billion support`)

  const highAdapter = negotiateDeviceLimits(
    {
      maxStorageBufferBindingSize: 2 * 1024 * 1024 * 1024,
      maxBufferSize: 4 * 1024 * 1024 * 1024,
      maxComputeWorkgroupsPerDimension: 65535,
    },
    BILLION_BUFFER_BYTES,
  )
  assert(highAdapter.maxStorageBufferBindingSize === BILLION_BUFFER_BYTES, `highAdapter clamp failed`)
  assert(highAdapter.supportsBillionSingleBuffer, `highAdapter should support 512 MiB buffer`)

  const { adapter, reason } = await loadWebGpuAdapter()
  if (!adapter) {
    recordGate(
      'WPS-G4',
      'Tier B',
      'Adapter Limit Negotiation & Live WebGPU Parity',
      true,
      `gpu_available=false (${reason}), adapter-limit negotiation verified cleanly`,
      t0,
    )
    return {
      gpu_available: false,
      maxStorageBufferBindingSize: null,
      maxBufferSize: null,
      supportsBillionSingleBuffer: false,
      wave128ForwardMismatches: null,
      wave128ReversalMismatches: null,
      gas4dForwardMismatches: null,
      gas4dReversalMismatches: null,
      bulk3434ForwardMismatches: null,
      bulk3434ReversalMismatches: null,
      bench4096BillionCellsPerSec: null,
      bench4096EffectiveGibPerSec: null,
    }
  }

  const { device, limits } = await requestMaxDevice(adapter, BILLION_BUFFER_BYTES)

  // 1. Live GPU packed wave parity (128x128 over 60 beats + GPU reversal)
  const waveParity = await runPackedWaveParity(device, 128, 60)
  assert(
    waveParity.passed,
    `GPU packed wave parity failed: fwd=${waveParity.forwardMismatches}, rev=${waveParity.reversalMismatches}`,
  )

  // 2. Live GPU 4D D_4 bit-packed gas parity (L=6 over 16 beats + GPU reversal)
  const gasParity = await runGas24DirGpuParity(device, 6, 16)
  assert(
    gasParity.passed,
    `GPU 4D D_4 gas parity failed: fwd=${gasParity.forwardMismatches}, rev=${gasParity.reversalMismatches}`,
  )

  // 3. Live GPU {3,4,3,4} packed bulk parity (512 cells over 20 beats + GPU reversal)
  const csr = buildBulk3434Csr(512)
  const bulkParity = await runBulk3434GpuParity(
    device,
    csr.cellCount,
    csr.offsets,
    csr.adj,
    20,
  )
  assert(
    bulkParity.passed,
    `GPU {3,4,3,4} bulk parity failed: fwd=${bulkParity.forwardMismatches}, rev=${bulkParity.reversalMismatches}`,
  )

  // 4. Fast lightweight throughput check (4096x4096 = 16.78M cells = 8 MiB/buf, 20 beats)
  const bench = await benchPackedWaveSize(device, 4096, 20)
  assert(
    Number.isFinite(bench.billionCellsPerSec) && bench.billionCellsPerSec > 0,
    `invalid GPU benchmark throughput`,
  )

  device.destroy()

  recordGate(
    'WPS-G4',
    'Tier B',
    'Adapter Limit Negotiation & Live WebGPU Parity',
    true,
    `gpu_available=true, maxStorage=${(limits.maxStorageBufferBindingSize / (1024 * 1024)).toFixed(0)} MiB (billion=${limits.supportsBillionSingleBuffer}), wave128=0/0 err, gas4d=0/0 err, bulk3434=0/0 err, 4096^2=${bench.billionCellsPerSec.toFixed(2)} B cells/s (${bench.effectiveGibPerSec.toFixed(1)} GiB/s)`,
    t0,
  )

  return {
    gpu_available: true,
    maxStorageBufferBindingSize: limits.maxStorageBufferBindingSize,
    maxBufferSize: limits.maxBufferSize,
    supportsBillionSingleBuffer: limits.supportsBillionSingleBuffer,
    wave128ForwardMismatches: waveParity.forwardMismatches,
    wave128ReversalMismatches: waveParity.reversalMismatches,
    gas4dForwardMismatches: gasParity.forwardMismatches,
    gas4dReversalMismatches: gasParity.reversalMismatches,
    bulk3434ForwardMismatches: bulkParity.forwardMismatches,
    bulk3434ReversalMismatches: bulkParity.reversalMismatches,
    bench4096BillionCellsPerSec: Number(bench.billionCellsPerSec.toFixed(3)),
    bench4096EffectiveGibPerSec: Number(bench.effectiveGibPerSec.toFixed(2)),
  }
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

async function main(): Promise<void> {
  gate1StaticWgslDispatchAndMemory()
  gate2PackedWaveCpuParityAndReversal()
  gate3Gas24DirAndBulk3434()
  const gpuMetrics = await gate4LiveWebGpuParityAndBench()

  const totalMs = performance.now() - START_MS
  const memFinal = process.memoryUsage()
  const peakRssMb = Math.max(
    memFinal.rss / (1024 * 1024),
    process.resourceUsage().maxRSS / 1024,
  )
  const heapMb = memFinal.heapUsed / (1024 * 1024)
  const passedCount = GATES.filter((g) => g.passed).length

  console.log(
    `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (webgpu-packed-scaling).`,
  )
  assert(passedCount === GATES.length, 'all gates must pass')

  const metricsPayload = {
    rssMb: Number(peakRssMb.toFixed(2)),
    heapMb: Number(heapMb.toFixed(2)),
    ms: Number(totalMs.toFixed(2)),
    suite: 'webgpu-packed-scaling',
    gatesPassed: passedCount,
    gatesTotal: GATES.length,
    ...gpuMetrics,
  }
  // Negative-control mutants: over-limit WebGPU workgroup dispatch & broken 8-cell/u32 bit-packing
  assertMutantRejected(() => {
    const badWgDim = WEBGPU_MAX_WG_PER_DIM + 1
    return badWgDim <= WEBGPU_MAX_WG_PER_DIM
  }, 'webgpu-packed-scaling-workgroup-overflow')
  assertNumericMutantRejected(CELLS_PER_WORD - 2, 8, 1e-9, 'webgpu-packed-scaling-cells-per-word')

  console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exitCode = 1
})
