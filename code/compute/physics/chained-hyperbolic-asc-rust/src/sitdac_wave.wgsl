// =================================================================================================
// Chained Hyperbolic SITDAC/ASC Parallel Wave & Pure-Integer Tropical Lorentz Compute Shaders
//
// 100% pure integer (u32 / i32 / atomic<u32>) WGSL 1.0 compute shader:
//   - Zero floating-point types or transcendental calls (zero exp/log/sqrt).
//   - 2D workgroup dispatch (@workgroup_size(64, 1, 1)) scaling past the WebGPU 65,535
//     maxComputeWorkgroupsPerDimension 1D limit to full B_4 (162,049), B_5 (2,962,393), and beyond.
//   - Entry point 1: sitdac_cmp_wave (parallel 3-bit .cmp. masked compare + workgroup/global OR).
//   - Entry point 2: tropical_lorentz_score (exact integer -2 * B(q, p_mu) + workgroup tree argmin).
//   - Entry point 3: tropical_reduce_workgroups (final global deterministic argmin reduction).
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
  let dock_id: u32 = gid.y * params.stride_x + gid.x;
  var matched: u32 = 0u;

  if (dock_id < params.n_docks) {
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
  energy: i32,
  pattern_idx: u32,
};

@group(1) @binding(0) var<uniform> tparams: TropicalParams;
@group(1) @binding(1) var<storage, read> patterns: array<PatternCenter>;
@group(1) @binding(2) var<storage, read_write> energies: array<i32>;
@group(1) @binding(3) var<storage, read_write> wg_mins: array<WorkgroupMin>;
@group(1) @binding(4) var<storage, read_write> global_result: WorkgroupMin;

var<workgroup> wg_min_e: array<i32, 64>;
var<workgroup> wg_min_idx: array<u32, 64>;

fn is_better_tropical(e_cand: i32, idx_cand: u32, e_cur: i32, idx_cur: u32) -> bool {
  return (e_cand < e_cur) || (e_cand == e_cur && idx_cand < idx_cur);
}

@compute @workgroup_size(64, 1, 1)
fn tropical_lorentz_score(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
  @builtin(workgroup_id) wgid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let idx: u32 = gid.y * tparams.stride_x + gid.x;
  var lane_e: i32 = 2147483647i;
  var lane_idx: u32 = 4294967295u;

  if (idx < tparams.n_patterns) {
    let p: PatternCenter = patterns[idx];
    let dot_b: i32 =
      tparams.q0 * p.p0 +
      tparams.q1 * p.p1 +
      tparams.q2 * p.p2 +
      tparams.q3 * p.p3 -
      tparams.q4 * p.p4;
    lane_e = -2i * dot_b;
    lane_idx = idx;
    energies[idx] = lane_e;
  }

  wg_min_e[lid.x] = lane_e;
  wg_min_idx[lid.x] = lane_idx;
  workgroupBarrier();

  var stride: u32 = 32u;
  loop {
    if (stride == 0u) {
      break;
    }
    if (lid.x < stride) {
      let other_e: i32 = wg_min_e[lid.x + stride];
      let other_idx: u32 = wg_min_idx[lid.x + stride];
      if (is_better_tropical(other_e, other_idx, wg_min_e[lid.x], wg_min_idx[lid.x])) {
        wg_min_e[lid.x] = other_e;
        wg_min_idx[lid.x] = other_idx;
      }
    }
    workgroupBarrier();
    stride = stride >> 1u;
  }

  if (lid.x == 0u) {
    let wg_id: u32 = wgid.y * nwg.x + wgid.x;
    wg_mins[wg_id] = WorkgroupMin(wg_min_e[0u], wg_min_idx[0u]);
  }
}

@compute @workgroup_size(64, 1, 1)
fn tropical_reduce_workgroups(
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  var best_e: i32 = 2147483647i;
  var best_idx: u32 = 4294967295u;

  var i: u32 = lid.x;
  loop {
    if (i >= tparams.n_workgroups) {
      break;
    }
    let cand: WorkgroupMin = wg_mins[i];
    if (is_better_tropical(cand.energy, cand.pattern_idx, best_e, best_idx)) {
      best_e = cand.energy;
      best_idx = cand.pattern_idx;
    }
    i = i + 64u;
  }

  wg_min_e[lid.x] = best_e;
  wg_min_idx[lid.x] = best_idx;
  workgroupBarrier();

  var stride: u32 = 32u;
  loop {
    if (stride == 0u) {
      break;
    }
    if (lid.x < stride) {
      let other_e: i32 = wg_min_e[lid.x + stride];
      let other_idx: u32 = wg_min_idx[lid.x + stride];
      if (is_better_tropical(other_e, other_idx, wg_min_e[lid.x], wg_min_idx[lid.x])) {
        wg_min_e[lid.x] = other_e;
        wg_min_idx[lid.x] = other_idx;
      }
    }
    workgroupBarrier();
    stride = stride >> 1u;
  }

  if (lid.x == 0u) {
    global_result = WorkgroupMin(wg_min_e[0u], wg_min_idx[0u]);
  }
}
