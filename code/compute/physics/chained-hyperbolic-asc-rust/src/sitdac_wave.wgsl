// =================================================================================================
// Chained Hyperbolic SITDAC/ASC Parallel Wave & Pure-Integer Emulated-64-Bit Tropical Compute Shader
//
// 100% pure integer (u32 / i32 / atomic<u32> + emulated signed 64-bit Int64 { lo: u32, hi: i32 })
// WGSL 1.0 compute shader:
//   - Zero floating-point types or transcendental calls (zero exp/log/sqrt).
//   - All bindings live cleanly in @group(0) (@binding 0..3 for SITDAC, @binding 4..8 for Tropical).
//   - Strict 2D workgroup bounds guard (gid.x < stride_x) preserving uniform workgroupBarrier() flow.
//   - Emulated exact signed 64-bit arithmetic in tropical_lorentz_score avoids 32-bit i32 wrap on
//     B_5 (|p_4| <= 3,363, S = 100) and B_6 (|p_4| <= 19,601, S = 100), matching Rust i128 bit-for-bit.
//   - Entry point 1: sitdac_cmp_wave (parallel 3-bit .cmp. masked compare + workgroup/global OR).
//   - Entry point 2: tropical_lorentz_score (exact Int64 -2 * B(q, p_mu) + workgroup tree argmin).
//   - Entry point 3: tropical_reduce_workgroups (final global deterministic Int64 argmin reduction).
// =================================================================================================

struct WaveParams {
  n_docks: u32,
  stride_x: u32,
  obj_lo_cmp: u32,
  obj_hi_cmp: u32,
  attr_cmp: u32,
  val_cmp: u32,
  obj_lo_op: u32,
  obj_hi_op: u32,
  attr_op: u32,
  val_op: u32,
  _pad0: u32,
  _pad1: u32,
};

struct ChainedDockWord {
  bank0_obj_lo: u32,
  bank1_obj_hi: u32,
  bank2_packed: u32,
  busy_and_scope: u32,
};

@group(0) @binding(0) var<uniform> params: WaveParams;
@group(0) @binding(1) var<storage, read> docks: array<ChainedDockWord>;
@group(0) @binding(2) var<storage, read_write> responders: array<u32>;
@group(0) @binding(3) var<storage, read_write> global_some_or: atomic<u32>;

var<workgroup> wg_or: array<u32, 64>;

// Exact 3-bit Potter .cmp. mask test: bit 2 = lt (4), bit 1 = eq (2), bit 0 = gt (1).
fn cmp_eval_u32(op: u32, cell_val: u32, query_val: u32) -> bool {
  var status: u32 = 1u;
  if (cell_val < query_val) {
    status = 4u;
  } else if (cell_val == query_val) {
    status = 2u;
  }
  return (op & status) != 0u;
}

@compute @workgroup_size(64, 1, 1)
fn sitdac_cmp_wave(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let in_bounds: bool = gid.x < params.stride_x;
  let dock_id: u32 = gid.y * params.stride_x + gid.x;
  var matched: u32 = 0u;

  if (in_bounds && dock_id < params.n_docks) {
    let d: ChainedDockWord = docks[dock_id];
    let active: bool = (d.busy_and_scope & 3u) == 3u;
    if (active) {
      let attr_val: u32 = (d.bank2_packed >> 4u) & 255u;
      let payload_val: u32 = (d.bank2_packed >> 12u) & 4095u;
      let ok0: bool = cmp_eval_u32(params.obj_lo_op, d.bank0_obj_lo, params.obj_lo_cmp);
      let ok1: bool = cmp_eval_u32(params.obj_hi_op, d.bank1_obj_hi, params.obj_hi_cmp);
      let ok2: bool = cmp_eval_u32(params.attr_op, attr_val, params.attr_cmp);
      let ok3: bool = cmp_eval_u32(params.val_op, payload_val, params.val_cmp);
      if (ok0 && ok1 && ok2 && ok3) {
        matched = 1u;
      }
    }
    responders[dock_id] = matched;
  }

  wg_or[lid.x] = matched;
  workgroupBarrier();

  var stride: u32 = 32u;
  loop {
    if (stride == 0u) {
      break;
    }
    if (lid.x < stride) {
      wg_or[lid.x] = wg_or[lid.x] | wg_or[lid.x + stride];
    }
    workgroupBarrier();
    stride = stride >> 1u;
  }

  if (lid.x == 0u && wg_or[0u] != 0u) {
    atomicOr(&global_some_or, wg_or[0u]);
  }
}

// =================================================================================================
// Exact Emulated Signed 64-Bit Integer Arithmetic (Two's Complement hi * 2^32 + lo)
// =================================================================================================

struct Int64 {
  lo: u32,
  hi: i32,
};

fn i64_max_val() -> Int64 {
  return Int64(4294967295u, 2147483647i);
}

fn i64_add(a: Int64, b: Int64) -> Int64 {
  let lo: u32 = a.lo + b.lo;
  let carry: u32 = select(0u, 1u, lo < a.lo);
  let hi: i32 = bitcast<i32>(bitcast<u32>(a.hi) + bitcast<u32>(b.hi) + carry);
  return Int64(lo, hi);
}

fn i64_neg(a: Int64) -> Int64 {
  let inv_lo: u32 = ~a.lo;
  let inv_hi: u32 = ~bitcast<u32>(a.hi);
  let lo: u32 = inv_lo + 1u;
  let carry: u32 = select(0u, 1u, lo == 0u);
  let hi: i32 = bitcast<i32>(inv_hi + carry);
  return Int64(lo, hi);
}

fn i64_sub(a: Int64, b: Int64) -> Int64 {
  return i64_add(a, i64_neg(b));
}

fn i64_shl1(a: Int64) -> Int64 {
  let carry: u32 = a.lo >> 31u;
  let lo: u32 = a.lo << 1u;
  let hi: i32 = bitcast<i32>((bitcast<u32>(a.hi) << 1u) | carry);
  return Int64(lo, hi);
}

fn u32_mul_u64(a: u32, b: u32) -> Int64 {
  let a_lo: u32 = a & 65535u;
  let a_hi: u32 = a >> 16u;
  let b_lo: u32 = b & 65535u;
  let b_hi: u32 = b >> 16u;
  let p00: u32 = a_lo * b_lo;
  let p01: u32 = a_lo * b_hi;
  let p10: u32 = a_hi * b_lo;
  let p11: u32 = a_hi * b_hi;
  let mid1: u32 = (p00 >> 16u) + (p01 & 65535u) + (p10 & 65535u);
  let lo: u32 = (p00 & 65535u) | ((mid1 & 65535u) << 16u);
  let hi_u: u32 = p11 + (p01 >> 16u) + (p10 >> 16u) + (mid1 >> 16u);
  return Int64(lo, bitcast<i32>(hi_u));
}

fn i32_mul_i64(a: i32, b: i32) -> Int64 {
  let neg_a: bool = a < 0i;
  let neg_b: bool = b < 0i;
  let ua: u32 = select(bitcast<u32>(a), (~bitcast<u32>(a)) + 1u, neg_a);
  let ub: u32 = select(bitcast<u32>(b), (~bitcast<u32>(b)) + 1u, neg_b);
  let prod: Int64 = u32_mul_u64(ua, ub);
  if (neg_a != neg_b) {
    return i64_neg(prod);
  }
  return prod;
}

fn i64_lt(a: Int64, b: Int64) -> bool {
  return (a.hi < b.hi) || (a.hi == b.hi && a.lo < b.lo);
}

fn i64_eq(a: Int64, b: Int64) -> bool {
  return a.hi == b.hi && a.lo == b.lo;
}

struct TropicalParams {
  n_patterns: u32,
  stride_x: u32,
  q0: i32,
  q1: i32,
  q2: i32,
  q3: i32,
  q4: i32,
  n_workgroups: u32,
};

struct PatternCenter {
  p0: i32,
  p1: i32,
  p2: i32,
  p3: i32,
  p4: i32,
  _pad0: i32,
  _pad1: i32,
  _pad2: i32,
};

struct WorkgroupMin {
  energy_lo: u32,
  energy_hi: i32,
  pattern_idx: u32,
  _pad0: u32,
};

@group(0) @binding(4) var<uniform> tparams: TropicalParams;
@group(0) @binding(5) var<storage, read> patterns: array<PatternCenter>;
@group(0) @binding(6) var<storage, read_write> energies: array<Int64>;
@group(0) @binding(7) var<storage, read_write> wg_mins: array<WorkgroupMin>;
@group(0) @binding(8) var<storage, read_write> global_result: WorkgroupMin;

var<workgroup> wg_min_lo: array<u32, 64>;
var<workgroup> wg_min_hi: array<i32, 64>;
var<workgroup> wg_min_idx: array<u32, 64>;

fn is_better_tropical(e_cand: Int64, idx_cand: u32, e_cur: Int64, idx_cur: u32) -> bool {
  return i64_lt(e_cand, e_cur) || (i64_eq(e_cand, e_cur) && idx_cand < idx_cur);
}

@compute @workgroup_size(64, 1, 1)
fn tropical_lorentz_score(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
  @builtin(workgroup_id) wgid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let in_bounds: bool = gid.x < tparams.stride_x;
  let idx: u32 = gid.y * tparams.stride_x + gid.x;
  var lane_e: Int64 = i64_max_val();
  var lane_idx: u32 = 4294967295u;

  if (in_bounds && idx < tparams.n_patterns) {
    let p: PatternCenter = patterns[idx];
    var dot_b: Int64 = i32_mul_i64(tparams.q0, p.p0);
    dot_b = i64_add(dot_b, i32_mul_i64(tparams.q1, p.p1));
    dot_b = i64_add(dot_b, i32_mul_i64(tparams.q2, p.p2));
    dot_b = i64_add(dot_b, i32_mul_i64(tparams.q3, p.p3));
    dot_b = i64_sub(dot_b, i32_mul_i64(tparams.q4, p.p4));
    lane_e = i64_neg(i64_shl1(dot_b));
    lane_idx = idx;
    energies[idx] = lane_e;
  }

  wg_min_lo[lid.x] = lane_e.lo;
  wg_min_hi[lid.x] = lane_e.hi;
  wg_min_idx[lid.x] = lane_idx;
  workgroupBarrier();

  var stride: u32 = 32u;
  loop {
    if (stride == 0u) {
      break;
    }
    if (lid.x < stride) {
      let other_e: Int64 = Int64(wg_min_lo[lid.x + stride], wg_min_hi[lid.x + stride]);
      let other_idx: u32 = wg_min_idx[lid.x + stride];
      let cur_e: Int64 = Int64(wg_min_lo[lid.x], wg_min_hi[lid.x]);
      if (is_better_tropical(other_e, other_idx, cur_e, wg_min_idx[lid.x])) {
        wg_min_lo[lid.x] = other_e.lo;
        wg_min_hi[lid.x] = other_e.hi;
        wg_min_idx[lid.x] = other_idx;
      }
    }
    workgroupBarrier();
    stride = stride >> 1u;
  }

  if (lid.x == 0u) {
    let wg_id: u32 = wgid.y * nwg.x + wgid.x;
    wg_mins[wg_id] = WorkgroupMin(wg_min_lo[0u], wg_min_hi[0u], wg_min_idx[0u], 0u);
  }
}

@compute @workgroup_size(64, 1, 1)
fn tropical_reduce_workgroups(
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  var best_e: Int64 = i64_max_val();
  var best_idx: u32 = 4294967295u;

  var i: u32 = lid.x;
  loop {
    if (i >= tparams.n_workgroups) {
      break;
    }
    let cand: WorkgroupMin = wg_mins[i];
    let cand_e: Int64 = Int64(cand.energy_lo, cand.energy_hi);
    if (is_better_tropical(cand_e, cand.pattern_idx, best_e, best_idx)) {
      best_e = cand_e;
      best_idx = cand.pattern_idx;
    }
    i = i + 64u;
  }

  wg_min_lo[lid.x] = best_e.lo;
  wg_min_hi[lid.x] = best_e.hi;
  wg_min_idx[lid.x] = best_idx;
  workgroupBarrier();

  var stride: u32 = 32u;
  loop {
    if (stride == 0u) {
      break;
    }
    if (lid.x < stride) {
      let other_e: Int64 = Int64(wg_min_lo[lid.x + stride], wg_min_hi[lid.x + stride]);
      let other_idx: u32 = wg_min_idx[lid.x + stride];
      let cur_e: Int64 = Int64(wg_min_lo[lid.x], wg_min_hi[lid.x]);
      if (is_better_tropical(other_e, other_idx, cur_e, wg_min_idx[lid.x])) {
        wg_min_lo[lid.x] = other_e.lo;
        wg_min_hi[lid.x] = other_e.hi;
        wg_min_idx[lid.x] = other_idx;
      }
    }
    workgroupBarrier();
    stride = stride >> 1u;
  }

  if (lid.x == 0u) {
    global_result = WorkgroupMin(wg_min_lo[0u], wg_min_hi[0u], wg_min_idx[0u], 0u);
  }
}
