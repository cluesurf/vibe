// Bit-packed WebGPU compute kernel and deterministic CPU reference for the reversible
// second-order ternary wave on a 2D toroidal lattice.
//
// Memory layout: 8 cells packed per u32 (4 bits per cell).
//   bits [4k .. 4k+1] = current ternary tone in {0, 1, 2} (0 = peace, 1 = +1, 2 = -1 mod 3)
//   bits [4k+2 .. 4k+3] = previous ternary tone in {0, 1, 2}
//
// At 32,768 x 32,768 = 1,073,741,824 cells, each state buffer is exact 536,870,912 bytes
// (512 MiB), so a ping-pong pair fits inside 1.0 GiB. 2D workgroup dispatch (@workgroup_size(16, 16)
// with gid.y * strideX + gid.x) lifts WebGPU's 1D 65,535-workgroup ceiling past 1B+ words.

export const CELLS_PER_WORD = 8
export const PACKED_WAVE_WG_X = 16
export const PACKED_WAVE_WG_Y = 16
export const WEBGPU_MAX_WG_PER_DIM = 65535

export type Dispatch2D = {
  readonly gx: number
  readonly gy: number
  readonly strideX: number
  readonly wgX: number
  readonly wgY: number
  readonly totalThreads: number
}

export type TernaryGridUnpacked = {
  readonly current: Uint8Array
  readonly previous: Uint8Array
}

// Compute a 2D workgroup dispatch whose flattened index (gid.y * strideX + gid.x) bijectively
// covers [0, totalWords - 1] while keeping both gx and gy within maxWgPerDim.
export function compute2DDispatch(
  totalWords: number,
  wgX: number = PACKED_WAVE_WG_X,
  wgY: number = PACKED_WAVE_WG_Y,
  maxWgPerDim: number = WEBGPU_MAX_WG_PER_DIM,
): Dispatch2D {
  if (!Number.isInteger(totalWords) || totalWords < 0) {
    throw new Error(`totalWords must be a non-negative integer, got ${String(totalWords)}`)
  }
  if (!Number.isInteger(wgX) || wgX < 1 || !Number.isInteger(wgY) || wgY < 1) {
    throw new Error(`workgroup dimensions must be positive integers, got ${wgX}x${wgY}`)
  }
  if (!Number.isInteger(maxWgPerDim) || maxWgPerDim < 1) {
    throw new Error(`maxWgPerDim must be a positive integer, got ${String(maxWgPerDim)}`)
  }
  if (totalWords === 0) {
    return { gx: 0, gy: 0, strideX: 0, wgX, wgY, totalThreads: 0 }
  }

  const threadsPerGroup = wgX * wgY
  const totalGroups = Math.ceil(totalWords / threadsPerGroup)
  const gx = Math.min(maxWgPerDim, Math.max(1, Math.ceil(Math.sqrt(totalGroups))))
  const gy = Math.ceil(totalGroups / gx)

  if (gy > maxWgPerDim) {
    throw new Error(
      `2D dispatch exceeded maxWgPerDim=${maxWgPerDim} (needed ${gx}x${gy} for ${totalWords} words)`,
    )
  }

  const strideX = gx * wgX
  const totalThreads = strideX * (gy * wgY)

  if (totalThreads > 0xffffffff) {
    throw new Error(
      `2D dispatch linear thread index ${totalThreads} exceeds u32 range`,
    )
  }

  return { gx, gy, strideX, wgX, wgY, totalThreads }
}

// Compute exact byte size of one packed state buffer for a width x height grid.
export function packedMemoryBytes(width: number, height: number): number {
  validateGridShape(width, height)
  return (width / CELLS_PER_WORD) * height * 4
}

function validateGridShape(width: number, height: number): void {
  if (!Number.isInteger(width) || width < CELLS_PER_WORD || width % CELLS_PER_WORD !== 0) {
    throw new Error(
      `grid width must be a positive multiple of ${CELLS_PER_WORD}, got ${String(width)}`,
    )
  }
  if (!Number.isInteger(height) || height < 1) {
    throw new Error(`grid height must be a positive integer, got ${String(height)}`)
  }
}

// Encode ternary tone from {-1, 0, +1} or {0, 1, 2} into GF(3) representative {0, 1, 2}.
export function encodeTone(value: number): number {
  if (value === 0) {
    return 0
  }
  if (value === 1) {
    return 1
  }
  if (value === 2 || value === -1) {
    return 2
  }
  throw new Error(`invalid ternary tone ${String(value)}, expected -1, 0, 1, or 2`)
}

// Pack parallel current and previous tone arrays into 8 cells per u32.
export function packTernaryGrid(
  current: Uint8Array | Int8Array | Uint32Array | readonly number[],
  previous: Uint8Array | Int8Array | Uint32Array | readonly number[],
  width: number,
  height: number,
): Uint32Array {
  validateGridShape(width, height)
  const count = width * height
  if (current.length !== count || previous.length !== count) {
    throw new Error(
      `expected ${count} tones in current/previous, got ${current.length}/${previous.length}`,
    )
  }

  const totalWords = count / CELLS_PER_WORD
  const packed = new Uint32Array(totalWords)

  for (let w = 0; w < totalWords; w++) {
    const base = w * CELLS_PER_WORD
    let word = 0
    for (let k = 0; k < CELLS_PER_WORD; k++) {
      const cur = encodeTone(current[base + k]!)
      const prev = encodeTone(previous[base + k]!)
      word |= ((prev << 2) | cur) << (k * 4)
    }
    packed[w] = word >>> 0
  }

  return packed
}

// Unpack an 8-cell-per-u32 buffer into current and previous tone arrays in {0, 1, 2}.
export function unpackTernaryGrid(
  packed: Uint32Array,
  width: number,
  height: number,
): TernaryGridUnpacked {
  validateGridShape(width, height)
  const count = width * height
  const totalWords = count / CELLS_PER_WORD
  if (packed.length !== totalWords) {
    throw new Error(`expected ${totalWords} packed words, got ${packed.length}`)
  }

  const current = new Uint8Array(count)
  const previous = new Uint8Array(count)

  for (let w = 0; w < totalWords; w++) {
    const word = packed[w]!
    const base = w * CELLS_PER_WORD
    for (let k = 0; k < CELLS_PER_WORD; k++) {
      const shift = k * 4
      current[base + k] = (word >>> shift) & 3
      previous[base + k] = (word >>> (shift + 2)) & 3
    }
  }

  return { current, previous }
}

// Convert from legacy 1-cell-per-u32 state (wave.wgsl.ts layout) into 8-cell-per-u32 packed state.
export function packFromUnpackedU32(
  unpacked: Uint32Array,
  width: number,
  height: number,
): Uint32Array {
  validateGridShape(width, height)
  const count = width * height
  if (unpacked.length !== count) {
    throw new Error(`expected ${count} unpacked u32 cells, got ${unpacked.length}`)
  }
  const totalWords = count / CELLS_PER_WORD
  const packed = new Uint32Array(totalWords)
  for (let w = 0; w < totalWords; w++) {
    const base = w * CELLS_PER_WORD
    let word = 0
    for (let k = 0; k < CELLS_PER_WORD; k++) {
      word |= (unpacked[base + k]! & 0xf) << (k * 4)
    }
    packed[w] = word >>> 0
  }
  return packed
}

// Convert from 8-cell-per-u32 packed state back to legacy 1-cell-per-u32 state.
export function unpackToUnpackedU32(
  packed: Uint32Array,
  width: number,
  height: number,
): Uint32Array {
  validateGridShape(width, height)
  const count = width * height
  const totalWords = count / CELLS_PER_WORD
  if (packed.length !== totalWords) {
    throw new Error(`expected ${totalWords} packed words, got ${packed.length}`)
  }
  const unpacked = new Uint32Array(count)
  for (let w = 0; w < totalWords; w++) {
    const word = packed[w]!
    const base = w * CELLS_PER_WORD
    for (let k = 0; k < CELLS_PER_WORD; k++) {
      unpacked[base + k] = (word >>> (k * 4)) & 0xf
    }
  }
  return unpacked
}

// Exact time-reversal involution on packed state: swaps current and previous 2-bit slots
// in all 8 lanes simultaneously. Applying reversePackedState -> T steps -> reversePackedState
// recovers the exact initial state after any T forward steps.
export function reversePackedState(packed: Uint32Array): Uint32Array {
  const out = new Uint32Array(packed.length)
  for (let i = 0; i < packed.length; i++) {
    const w = packed[i]!
    out[i] = (((w & 0x33333333) << 2) | ((w >>> 2) & 0x33333333)) >>> 0
  }
  return out
}

// Unpacked CPU reference matching wave.wgsl.ts identically (1 cell per u32).
export function stepUnpackedCpu(
  state: Uint32Array,
  width: number,
  height: number,
): Uint32Array {
  const out = new Uint32Array(state.length)
  for (let y = 0; y < height; y++) {
    const yu = y === 0 ? height - 1 : y - 1
    const yd = y === height - 1 ? 0 : y + 1
    const row = y * width
    const rowU = yu * width
    const rowD = yd * width
    for (let x = 0; x < width; x++) {
      const xl = x === 0 ? width - 1 : x - 1
      const xr = x === width - 1 ? 0 : x + 1
      const cell = state[row + x]!
      const cur = cell & 3
      const prev = (cell >>> 2) & 3
      const s =
        (state[row + xl]! & 3) +
        (state[row + xr]! & 3) +
        (state[rowU + x]! & 3) +
        (state[rowD + x]! & 3)
      const nx = (s + 9 - prev) % 3
      out[row + x] = (cur << 2) | nx
    }
  }
  return out
}

// Bit-packed CPU reference executing the exact same word-parallel stencil as PACKED_WAVE_WGSL.
export function stepPackedCpu(
  packed: Uint32Array,
  width: number,
  height: number,
): Uint32Array {
  validateGridShape(width, height)
  const wordsPerRow = width / CELLS_PER_WORD
  const totalWords = wordsPerRow * height
  if (packed.length !== totalWords) {
    throw new Error(`expected ${totalWords} packed words, got ${packed.length}`)
  }

  const out = new Uint32Array(totalWords)

  for (let y = 0; y < height; y++) {
    const yu = y === 0 ? height - 1 : y - 1
    const yd = y === height - 1 ? 0 : y + 1
    const row = y * wordsPerRow
    const rowU = yu * wordsPerRow
    const rowD = yd * wordsPerRow

    for (let wx = 0; wx < wordsPerRow; wx++) {
      const wl = wx === 0 ? wordsPerRow - 1 : wx - 1
      const wr = wx === wordsPerRow - 1 ? 0 : wx + 1

      const cWord = packed[row + wx]!
      const lWord = packed[row + wl]!
      const rWord = packed[row + wr]!
      const uWord = packed[rowU + wx]!
      const dWord = packed[rowD + wx]!

      const cCur = (cWord & 0x33333333) >>> 0
      const cPrev = ((cWord >>> 2) & 0x33333333) >>> 0
      const lCur = (((cCur << 4) >>> 0) | ((lWord >>> 28) & 3)) >>> 0
      const rCur = ((cCur >>> 4) | (((rWord & 3) << 28) >>> 0)) >>> 0
      const uCur = (uWord & 0x33333333) >>> 0
      const dCur = (dWord & 0x33333333) >>> 0

      let outWord = 0
      for (let k = 0; k < CELLS_PER_WORD; k++) {
        const shift = k * 4
        const s =
          ((lCur >>> shift) & 3) +
          ((rCur >>> shift) & 3) +
          ((uCur >>> shift) & 3) +
          ((dCur >>> shift) & 3)
        const cur = (cCur >>> shift) & 3
        const prev = (cPrev >>> shift) & 3
        const nx = (s + 9 - prev) % 3
        outWord |= ((cur << 2) | nx) << shift
      }
      out[row + wx] = outWord >>> 0
    }
  }

  return out
}

// Compute shader: 8 cells per u32, branchless intra-word neighbor shifts, 2D workgroup dispatch.
export const PACKED_WAVE_WGSL = /* wgsl */ `
struct Params {
  wordsPerRow: u32,
  height: u32,
  totalWords: u32,
  strideX: u32,
};

@group(0) @binding(0) var<uniform> P: Params;
@group(0) @binding(1) var<storage, read> inState: array<u32>;
@group(0) @binding(2) var<storage, read_write> outState: array<u32>;

@compute @workgroup_size(16, 16)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.y * P.strideX + gid.x;
  if (idx >= P.totalWords) {
    return;
  }

  let wx = idx % P.wordsPerRow;
  let y = idx / P.wordsPerRow;

  let wl = select(wx - 1u, P.wordsPerRow - 1u, wx == 0u);
  let wr = select(wx + 1u, 0u, wx == P.wordsPerRow - 1u);
  let yu = select(y - 1u, P.height - 1u, y == 0u);
  let yd = select(y + 1u, 0u, y == P.height - 1u);

  let row = y * P.wordsPerRow;
  let cWord = inState[idx];
  let lWord = inState[row + wl];
  let rWord = inState[row + wr];
  let uWord = inState[yu * P.wordsPerRow + wx];
  let dWord = inState[yd * P.wordsPerRow + wx];

  let cCur = cWord & 0x33333333u;
  let cPrev = (cWord >> 2u) & 0x33333333u;
  let lCur = (cCur << 4u) | ((lWord >> 28u) & 3u);
  let rCur = (cCur >> 4u) | ((rWord & 3u) << 28u);
  let uCur = uWord & 0x33333333u;
  let dCur = dWord & 0x33333333u;

  var outWord = 0u;
  for (var k = 0u; k < 8u; k = k + 1u) {
    let shift = k * 4u;
    let s =
      ((lCur >> shift) & 3u) +
      ((rCur >> shift) & 3u) +
      ((uCur >> shift) & 3u) +
      ((dCur >> shift) & 3u);
    let cur = (cCur >> shift) & 3u;
    let prev = (cPrev >> shift) & 3u;
    let nx = (s + 9u - prev) % 3u;
    outWord = outWord | (((cur << 2u) | nx) << shift);
  }

  outState[idx] = outWord;
}
`

// Companion GPU time-reversal shader swapping current and previous 2-bit slots across all 8 lanes.
export const PACKED_WAVE_REVERSE_WGSL = /* wgsl */ `
struct Params {
  wordsPerRow: u32,
  height: u32,
  totalWords: u32,
  strideX: u32,
};

@group(0) @binding(0) var<uniform> P: Params;
@group(0) @binding(1) var<storage, read> inState: array<u32>;
@group(0) @binding(2) var<storage, read_write> outState: array<u32>;

@compute @workgroup_size(16, 16)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.y * P.strideX + gid.x;
  if (idx >= P.totalWords) {
    return;
  }
  let w = inState[idx];
  outState[idx] = ((w & 0x33333333u) << 2u) | ((w >> 2u) & 0x33333333u);
}
`
