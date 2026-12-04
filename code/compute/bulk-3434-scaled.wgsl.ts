// Scaled WebGPU compute kernels and deterministic CPU references for:
//   1. 4D D_4 24-direction bit-packed lattice gas (all 24 binary occupancy channels packed
//      into 1 u32 per site, 24x memory reduction over unpacked i32 arrays, 2D workgroup dispatch).
//   2. 2D-dispatch {3,4,3,4} Coxeter bulk step with 8-cell-per-u32 packed ternary state,
//      lifting the 1D 16.77M-site dispatch ceiling.

import { CELLS_PER_WORD, encodeTone } from '@/code/compute/wave-packed.wgsl'

export const D4_DIR_COUNT = 24

// Canonical 24 roots of D_4 (+-e_a +- e_b for 0 <= a < b < 4), grouped into 6 coordinate
// planes of 4 directions each. Within every 4-bit nibble, direction k is opposite to k ^ 3.
export const D4_ROOTS_24: readonly (readonly [number, number, number, number])[] = [
  // Plane 0: (x, y)
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [-1, 1, 0, 0],
  [-1, -1, 0, 0],
  // Plane 1: (x, z)
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [-1, 0, 1, 0],
  [-1, 0, -1, 0],
  // Plane 2: (x, w)
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  [-1, 0, 0, 1],
  [-1, 0, 0, -1],
  // Plane 3: (y, z)
  [0, 1, 1, 0],
  [0, 1, -1, 0],
  [0, -1, 1, 0],
  [0, -1, -1, 0],
  // Plane 4: (y, w)
  [0, 1, 0, 1],
  [0, 1, 0, -1],
  [0, -1, 0, 1],
  [0, -1, 0, -1],
  // Plane 5: (z, w)
  [0, 0, 1, 1],
  [0, 0, 1, -1],
  [0, 0, -1, 1],
  [0, 0, -1, -1],
]

export type Gas24DirConservation = {
  readonly particleCount: number
  readonly momentum: readonly [number, number, number, number]
}

// Compute exact byte size of one bit-packed 4D D_4 lattice gas buffer of side L.
export function gas24DirPackedBytes(side: number): number {
  if (!Number.isInteger(side) || side < 2) {
    throw new Error(`4D lattice side must be an integer >= 2, got ${String(side)}`)
  }
  return side * side * side * side * 4
}

// Count set bits in the low 24 bits of a site mask.
export function popcount24(mask: number): number {
  let v = mask & 0xffffff
  v = v - ((v >>> 1) & 0x555555)
  v = (v & 0x333333) + ((v >>> 2) & 0x333333)
  v = (v + (v >>> 4)) & 0x0f0f0f
  return (v + (v >>> 8) + (v >>> 16)) & 0x3f
}

// Compute local 4-momentum of one 24-bit site mask.
export function siteMomentum24(mask: number): readonly [number, number, number, number] {
  const m = mask & 0xffffff
  let mx = 0
  let my = 0
  let mz = 0
  let mw = 0
  for (let k = 0; k < D4_DIR_COUNT; k++) {
    if (((m >>> k) & 1) !== 0) {
      const r = D4_ROOTS_24[k]!
      mx += r[0]
      my += r[1]
      mz += r[2]
      mw += r[3]
    }
  }
  return [mx, my, mz, mw]
}

// Velocity-reversal involution on a 24-bit site mask: swaps bit k with opposite bit k ^ 3
// across all 6 coordinate-plane nibbles simultaneously.
export function reverseVelocityMask24(mask: number): number {
  const m = mask & 0xffffff
  return (
    (((m & 0x111111) << 3) |
      ((m & 0x222222) << 1) |
      ((m & 0x444444) >>> 1) |
      ((m & 0x888888) >>> 3)) &
    0xffffff
  )
}

// 24-cell Weyl symmetry involution S corresponding to (x, y, z, w) -> (y, x, w, z):
//   Plane 0 (x,y): swaps bits 1 <-> 2
//   Plane 1 (x,z) <-> Plane 4 (y,w)
//   Plane 2 (x,w) <-> Plane 3 (y,z)
//   Plane 5 (z,w): swaps bits 21 <-> 22
export function symmetryInvolution24(mask: number): number {
  const m = mask & 0xffffff
  const n0Raw = m & 0xf
  const n0 = (n0Raw & 0x9) | ((n0Raw & 0x2) << 1) | ((n0Raw & 0x4) >>> 1)
  const n1 = (m >>> 4) & 0xf
  const n2 = (m >>> 8) & 0xf
  const n3 = (m >>> 12) & 0xf
  const n4 = (m >>> 16) & 0xf
  const n5Raw = (m >>> 20) & 0xf
  const n5 = (n5Raw & 0x9) | ((n5Raw & 0x2) << 1) | ((n5Raw & 0x4) >>> 1)
  return (n0 | (n4 << 4) | (n3 << 8) | (n2 << 12) | (n1 << 16) | (n5 << 20)) & 0xffffff
}

// 4D head-on 2-body collision involution H acting on dual coordinate-plane couples
// (0, 5), (1, 4), (2, 3). Conserves particle count and exact 4-momentum on every mask
// while mixing momentum-zero head-on pairs both in-plane and across orthogonal 2-planes.
export function headOnCollision24(mask: number): number {
  const m = mask & 0xffffff
  let out = 0
  for (let c = 0; c < 3; c++) {
    const sa = c * 4
    const sb = (5 - c) * 4
    let na = (m >>> sa) & 0xf
    let nb = (m >>> sb) & 0xf
    const ha = na === 9 || na === 6
    const hb = nb === 9 || nb === 6
    if ((ha && nb === 0) || (na === 0 && hb)) {
      const tmp = na
      na = nb
      nb = tmp
    } else {
      if (ha) {
        na = na ^ 0xf
      }
      if (hb) {
        nb = nb ^ 0xf
      }
    }
    out |= (na << sa) | (nb << sb)
  }
  return out & 0xffffff
}

// Full local collision involution C on 24-bit site masks:
//   - If net 4-momentum is (0, 0, 0, 0): apply 24-cell symmetry involution S(m).
//   - Otherwise: apply 4D head-on scattering involution H(m).
// Both branches preserve their momentum domain and commute with velocity reversal Rev, so
// C(C(m)) === m, popcount(C(m)) === popcount(m), P(C(m)) === P(m), and Rev(C(m)) === C(Rev(m))
// hold identically for all 2^24 site masks.
export function collideMask24(mask: number): number {
  const m = mask & 0xffffff
  const [mx, my, mz, mw] = siteMomentum24(m)
  if (mx === 0 && my === 0 && mz === 0 && mw === 0) {
    return symmetryInvolution24(m)
  }
  return headOnCollision24(m)
}

// Local time-reversal conjugation operator Rev(C(m)) for the stream-then-collide step F.
// Because F = C o Stream and Rev commutes with C, (Rev o C) o F^T o (Rev o C) o F^T === Id.
export function timeReverseConjugateGas24(state: Uint32Array): Uint32Array {
  const out = new Uint32Array(state.length)
  for (let i = 0; i < state.length; i++) {
    out[i] = reverseVelocityMask24(collideMask24(state[i]!)) >>> 0
  }
  return out
}

// Compute exact global particle number and 4-momentum across the 4D lattice.
export function gas24DirConservation(state: Uint32Array): Gas24DirConservation {
  let particleCount = 0
  let mx = 0
  let my = 0
  let mz = 0
  let mw = 0
  for (let i = 0; i < state.length; i++) {
    const m = state[i]! & 0xffffff
    if (m === 0) {
      continue
    }
    particleCount += popcount24(m)
    const [sx, sy, sz, sw] = siteMomentum24(m)
    mx += sx
    my += sy
    mz += sz
    mw += sw
  }
  return { particleCount, momentum: [mx, my, mz, mw] }
}

// CPU reference for one forward step (Stream then Collide) of the bit-packed 4D D_4 gas.
export function stepGas24DirCpu(state: Uint32Array, side: number): Uint32Array {
  if (!Number.isInteger(side) || side < 2) {
    throw new Error(`4D lattice side must be an integer >= 2, got ${String(side)}`)
  }
  const l2 = side * side
  const l3 = l2 * side
  const siteCount = l3 * side
  if (state.length !== siteCount) {
    throw new Error(`expected ${siteCount} 4D lattice sites, got ${state.length}`)
  }

  const out = new Uint32Array(siteCount)

  for (let cell = 0; cell < siteCount; cell++) {
    const x = cell % side
    const y = Math.floor(cell / side) % side
    const z = Math.floor(cell / l2) % side
    const w = Math.floor(cell / l3)

    let streamed = 0
    for (let k = 0; k < D4_DIR_COUNT; k++) {
      const r = D4_ROOTS_24[k]!
      const nx = (x + side - r[0]) % side
      const ny = (y + side - r[1]) % side
      const nz = (z + side - r[2]) % side
      const nw = (w + side - r[3]) % side
      const nbIdx = ((nw * side + nz) * side + ny) * side + nx
      if (((state[nbIdx]! >>> k) & 1) !== 0) {
        streamed |= 1 << k
      }
    }

    out[cell] = collideMask24(streamed) >>> 0
  }

  return out
}

// Compute shader: bit-packed 4D D_4 24-direction lattice gas with 2D workgroup dispatch.
export const GAS_24DIR_PACKED_WGSL = /* wgsl */ `
struct Params {
  side: u32,
  siteCount: u32,
  strideX: u32,
  pad0: u32,
};

@group(0) @binding(0) var<uniform> P: Params;
@group(0) @binding(1) var<storage, read> inState: array<u32>;
@group(0) @binding(2) var<storage, read_write> outState: array<u32>;

var<private> D4_OFF: array<vec4<i32>, 24> = array<vec4<i32>, 24>(
  vec4<i32>(1, 1, 0, 0),
  vec4<i32>(1, -1, 0, 0),
  vec4<i32>(-1, 1, 0, 0),
  vec4<i32>(-1, -1, 0, 0),
  vec4<i32>(1, 0, 1, 0),
  vec4<i32>(1, 0, -1, 0),
  vec4<i32>(-1, 0, 1, 0),
  vec4<i32>(-1, 0, -1, 0),
  vec4<i32>(1, 0, 0, 1),
  vec4<i32>(1, 0, 0, -1),
  vec4<i32>(-1, 0, 0, 1),
  vec4<i32>(-1, 0, 0, -1),
  vec4<i32>(0, 1, 1, 0),
  vec4<i32>(0, 1, -1, 0),
  vec4<i32>(0, -1, 1, 0),
  vec4<i32>(0, -1, -1, 0),
  vec4<i32>(0, 1, 0, 1),
  vec4<i32>(0, 1, 0, -1),
  vec4<i32>(0, -1, 0, 1),
  vec4<i32>(0, -1, 0, -1),
  vec4<i32>(0, 0, 1, 1),
  vec4<i32>(0, 0, 1, -1),
  vec4<i32>(0, 0, -1, 1),
  vec4<i32>(0, 0, -1, -1)
);

fn symmetryInvolution(m: u32) -> u32 {
  let n0Raw = m & 0xfu;
  let n0 = (n0Raw & 0x9u) | ((n0Raw & 0x2u) << 1u) | ((n0Raw & 0x4u) >> 1u);
  let n1 = (m >> 4u) & 0xfu;
  let n2 = (m >> 8u) & 0xfu;
  let n3 = (m >> 12u) & 0xfu;
  let n4 = (m >> 16u) & 0xfu;
  let n5Raw = (m >> 20u) & 0xfu;
  let n5 = (n5Raw & 0x9u) | ((n5Raw & 0x2u) << 1u) | ((n5Raw & 0x4u) >> 1u);
  return (n0 | (n4 << 4u) | (n3 << 8u) | (n2 << 12u) | (n1 << 16u) | (n5 << 20u)) & 0xffffffu;
}

fn headOnCollision(m: u32) -> u32 {
  var out = 0u;
  for (var c = 0u; c < 3u; c = c + 1u) {
    let sa = c * 4u;
    let sb = (5u - c) * 4u;
    var na = (m >> sa) & 0xfu;
    var nb = (m >> sb) & 0xfu;
    let ha = (na == 9u) || (na == 6u);
    let hb = (nb == 9u) || (nb == 6u);
    if ((ha && nb == 0u) || (na == 0u && hb)) {
      let tmp = na;
      na = nb;
      nb = tmp;
    } else {
      if (ha) {
        na = na ^ 0xfu;
      }
      if (hb) {
        nb = nb ^ 0xfu;
      }
    }
    out = out | (na << sa) | (nb << sb);
  }
  return out & 0xffffffu;
}

fn collide24(m: u32) -> u32 {
  var mx = 0i;
  var my = 0i;
  var mz = 0i;
  var mw = 0i;
  for (var k = 0u; k < 24u; k = k + 1u) {
    if (((m >> k) & 1u) != 0u) {
      let o = D4_OFF[k];
      mx = mx + o.x;
      my = my + o.y;
      mz = mz + o.z;
      mw = mw + o.w;
    }
  }
  if (mx == 0i && my == 0i && mz == 0i && mw == 0i) {
    return symmetryInvolution(m);
  }
  return headOnCollision(m);
}

@compute @workgroup_size(16, 16)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let cell = gid.y * P.strideX + gid.x;
  if (cell >= P.siteCount) {
    return;
  }

  let side = P.side;
  let sideI = i32(side);
  let l2 = side * side;
  let l3 = l2 * side;

  let x = i32(cell % side);
  let y = i32((cell / side) % side);
  let z = i32((cell / l2) % side);
  let w = i32(cell / l3);

  var streamed = 0u;
  for (var k = 0u; k < 24u; k = k + 1u) {
    let o = D4_OFF[k];
    let nx = u32(x + sideI - o.x) % side;
    let ny = u32(y + sideI - o.y) % side;
    let nz = u32(z + sideI - o.z) % side;
    let nw = u32(w + sideI - o.w) % side;
    let nb = ((nw * side + nz) * side + ny) * side + nx;
    streamed = streamed | (((inState[nb] >> k) & 1u) << k);
  }

  outState[cell] = collide24(streamed);
}
`

// Companion GPU time-reversal conjugation shader applying Rev(C(m)) per site in 2D dispatch.
export const GAS_24DIR_CONJUGATE_WGSL = /* wgsl */ `
struct Params {
  side: u32,
  siteCount: u32,
  strideX: u32,
  pad0: u32,
};

@group(0) @binding(0) var<uniform> P: Params;
@group(0) @binding(1) var<storage, read> inState: array<u32>;
@group(0) @binding(2) var<storage, read_write> outState: array<u32>;

var<private> D4_OFF: array<vec4<i32>, 24> = array<vec4<i32>, 24>(
  vec4<i32>(1, 1, 0, 0),
  vec4<i32>(1, -1, 0, 0),
  vec4<i32>(-1, 1, 0, 0),
  vec4<i32>(-1, -1, 0, 0),
  vec4<i32>(1, 0, 1, 0),
  vec4<i32>(1, 0, -1, 0),
  vec4<i32>(-1, 0, 1, 0),
  vec4<i32>(-1, 0, -1, 0),
  vec4<i32>(1, 0, 0, 1),
  vec4<i32>(1, 0, 0, -1),
  vec4<i32>(-1, 0, 0, 1),
  vec4<i32>(-1, 0, 0, -1),
  vec4<i32>(0, 1, 1, 0),
  vec4<i32>(0, 1, -1, 0),
  vec4<i32>(0, -1, 1, 0),
  vec4<i32>(0, -1, -1, 0),
  vec4<i32>(0, 1, 0, 1),
  vec4<i32>(0, 1, 0, -1),
  vec4<i32>(0, -1, 0, 1),
  vec4<i32>(0, -1, 0, -1),
  vec4<i32>(0, 0, 1, 1),
  vec4<i32>(0, 0, 1, -1),
  vec4<i32>(0, 0, -1, 1),
  vec4<i32>(0, 0, -1, -1)
);

fn symmetryInvolution(m: u32) -> u32 {
  let n0Raw = m & 0xfu;
  let n0 = (n0Raw & 0x9u) | ((n0Raw & 0x2u) << 1u) | ((n0Raw & 0x4u) >> 1u);
  let n1 = (m >> 4u) & 0xfu;
  let n2 = (m >> 8u) & 0xfu;
  let n3 = (m >> 12u) & 0xfu;
  let n4 = (m >> 16u) & 0xfu;
  let n5Raw = (m >> 20u) & 0xfu;
  let n5 = (n5Raw & 0x9u) | ((n5Raw & 0x2u) << 1u) | ((n5Raw & 0x4u) >> 1u);
  return (n0 | (n4 << 4u) | (n3 << 8u) | (n2 << 12u) | (n1 << 16u) | (n5 << 20u)) & 0xffffffu;
}

fn headOnCollision(m: u32) -> u32 {
  var out = 0u;
  for (var c = 0u; c < 3u; c = c + 1u) {
    let sa = c * 4u;
    let sb = (5u - c) * 4u;
    var na = (m >> sa) & 0xfu;
    var nb = (m >> sb) & 0xfu;
    let ha = (na == 9u) || (na == 6u);
    let hb = (nb == 9u) || (nb == 6u);
    if ((ha && nb == 0u) || (na == 0u && hb)) {
      let tmp = na;
      na = nb;
      nb = tmp;
    } else {
      if (ha) {
        na = na ^ 0xfu;
      }
      if (hb) {
        nb = nb ^ 0xfu;
      }
    }
    out = out | (na << sa) | (nb << sb);
  }
  return out & 0xffffffu;
}

fn reverseVel(m: u32) -> u32 {
  return (
    ((m & 0x111111u) << 3u) |
    ((m & 0x222222u) << 1u) |
    ((m & 0x444444u) >> 1u) |
    ((m & 0x888888u) >> 3u)
  ) & 0xffffffu;
}

@compute @workgroup_size(16, 16)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let cell = gid.y * P.strideX + gid.x;
  if (cell >= P.siteCount) {
    return;
  }
  let m = inState[cell] & 0xffffffu;
  var mx = 0i;
  var my = 0i;
  var mz = 0i;
  var mw = 0i;
  for (var k = 0u; k < 24u; k = k + 1u) {
    if (((m >> k) & 1u) != 0u) {
      let o = D4_OFF[k];
      mx = mx + o.x;
      my = my + o.y;
      mz = mz + o.z;
      mw = mw + o.w;
    }
  }
  let collided = select(headOnCollision(m), symmetryInvolution(m), mx == 0i && my == 0i && mz == 0i && mw == 0i);
  outState[cell] = reverseVel(collided);
}
`

// =================================================================================================
// 2D-DISPATCH {3,4,3,4} COXETER BULK STEP (8 CELLS PER U32)
// =================================================================================================

// Pack an arbitrary-length CSR bulk graph state (current/previous tones) into 8 cells per u32.
export function packBulkState(
  current: Uint8Array | Int8Array | Uint32Array | readonly number[],
  previous: Uint8Array | Int8Array | Uint32Array | readonly number[],
): Uint32Array {
  const cellCount = current.length
  if (previous.length !== cellCount) {
    throw new Error(
      `mismatched bulk tone array lengths: ${cellCount} vs ${previous.length}`,
    )
  }
  const totalWords = Math.ceil(cellCount / CELLS_PER_WORD)
  const packed = new Uint32Array(totalWords)
  for (let i = 0; i < cellCount; i++) {
    const cur = encodeTone(current[i]!)
    const prev = encodeTone(previous[i]!)
    const wordIdx = i >>> 3
    const shift = (i & 7) * 4
    packed[wordIdx] = (packed[wordIdx]! | (((prev << 2) | cur) << shift)) >>> 0
  }
  return packed
}

// Pack legacy 1-cell-per-u32 CSR bulk state into 8 cells per u32.
export function packBulkFromUnpackedU32(unpacked: Uint32Array): Uint32Array {
  const cellCount = unpacked.length
  const totalWords = Math.ceil(cellCount / CELLS_PER_WORD)
  const packed = new Uint32Array(totalWords)
  for (let i = 0; i < cellCount; i++) {
    const wordIdx = i >>> 3
    const shift = (i & 7) * 4
    packed[wordIdx] = (packed[wordIdx]! | ((unpacked[i]! & 0xf) << shift)) >>> 0
  }
  return packed
}

// Unpack 8-cell-per-u32 CSR bulk state back to 1-cell-per-u32 layout.
export function unpackBulkToUnpackedU32(
  packed: Uint32Array,
  cellCount: number,
): Uint32Array {
  const out = new Uint32Array(cellCount)
  for (let i = 0; i < cellCount; i++) {
    out[i] = (packed[i >>> 3]! >>> ((i & 7) * 4)) & 0xf
  }
  return out
}

// Unpacked CSR bulk CPU reference (matches legacy BULK_STEP_WGSL identically).
export function stepBulk3434UnpackedCpu(
  state: Uint32Array,
  offsets: Uint32Array | Int32Array,
  adj: Uint32Array | Int32Array,
): Uint32Array {
  const cellCount = state.length
  const out = new Uint32Array(cellCount)
  for (let i = 0; i < cellCount; i++) {
    const cur = state[i]! & 3
    const prev = (state[i]! >>> 2) & 3
    let s = 0
    const start = offsets[i]!
    const end = offsets[i + 1]!
    for (let p = start; p < end; p++) {
      s += state[adj[p]!]! & 3
    }
    const nx = (s + 51 - prev) % 3
    out[i] = (cur << 2) | nx
  }
  return out
}

// Bit-packed CSR bulk CPU reference (8 cells per u32) matching BULK_3434_2D_WGSL identically.
export function stepBulk3434PackedCpu(
  packed: Uint32Array,
  cellCount: number,
  offsets: Uint32Array | Int32Array,
  adj: Uint32Array | Int32Array,
): Uint32Array {
  const totalWords = Math.ceil(cellCount / CELLS_PER_WORD)
  if (packed.length !== totalWords) {
    throw new Error(`expected ${totalWords} packed words for ${cellCount} cells, got ${packed.length}`)
  }

  const out = new Uint32Array(totalWords)
  for (let w = 0; w < totalWords; w++) {
    const inWord = packed[w]!
    let outWord = 0
    const baseCell = w * CELLS_PER_WORD
    const laneLimit = Math.min(CELLS_PER_WORD, cellCount - baseCell)
    for (let k = 0; k < laneLimit; k++) {
      const cell = baseCell + k
      const shift = k * 4
      const cur = (inWord >>> shift) & 3
      const prev = (inWord >>> (shift + 2)) & 3
      let s = 0
      const start = offsets[cell]!
      const end = offsets[cell + 1]!
      for (let p = start; p < end; p++) {
        const nb = adj[p]!
        s += (packed[nb >>> 3]! >>> ((nb & 7) * 4)) & 3
      }
      const nx = (s + 51 - prev) % 3
      outWord |= ((cur << 2) | nx) << shift
    }
    out[w] = outWord >>> 0
  }
  return out
}

// Compute shader: 2D-dispatch {3,4,3,4} Coxeter bulk wave step with 8-cell-per-u32 packed state.
// Each thread owns one full packed u32 word (up to 8 cells), avoiding all cross-thread write races.
export const BULK_3434_2D_WGSL = /* wgsl */ `
struct Params {
  cellCount: u32,
  totalWords: u32,
  strideX: u32,
  pad0: u32,
};

@group(0) @binding(0) var<uniform> P: Params;
@group(0) @binding(1) var<storage, read> inState: array<u32>;
@group(0) @binding(2) var<storage, read_write> outState: array<u32>;
@group(0) @binding(3) var<storage, read> offsets: array<u32>;
@group(0) @binding(4) var<storage, read> adj: array<u32>;

@compute @workgroup_size(16, 16)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let w = gid.y * P.strideX + gid.x;
  if (w >= P.totalWords) {
    return;
  }

  let inWord = inState[w];
  var outWord = 0u;
  let baseCell = w << 3u;

  for (var k = 0u; k < 8u; k = k + 1u) {
    let cell = baseCell + k;
    if (cell >= P.cellCount) {
      break;
    }
    let shift = k * 4u;
    let cur = (inWord >> shift) & 3u;
    let prev = (inWord >> (shift + 2u)) & 3u;

    var s = 0u;
    let start = offsets[cell];
    let end = offsets[cell + 1u];
    for (var p = start; p < end; p = p + 1u) {
      let nb = adj[p];
      s = s + ((inState[nb >> 3u] >> ((nb & 7u) * 4u)) & 3u);
    }

    let nx = (s + 51u - prev) % 3u;
    outWord = outWord | (((cur << 2u) | nx) << shift);
  }

  outState[w] = outWord;
}
`
