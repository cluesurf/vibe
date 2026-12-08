// Associative Hyperbolic Interaction Net ({3,4,3,4}) 2D-Dispatched WGSL Compute Kernel
// Pass 1 (`ahin_cmp_hashcons_match`): 1-wave 3-bank 24-trit Potter .cmp. associative matching
//   with atomicMin canonical e-class representative selection.
// Pass 2 (`ahin_local_24port_collide`): exact bijective involution collision rule on the bounded
//   local 24-port cellular-automaton interaction-combinator fragment (4 x 6-port 3-bank lanes).

const PACKET_EMPTY: u32 = 0u;
const PACKET_CON: u32 = 1u;
const PACKET_DUP: u32 = 2u;
const PACKET_ERA: u32 = 3u;
const PACKET_WAKE_CON: u32 = 4u;
const PACKET_WAKE_DUP: u32 = 5u;

struct WaveParams {
  total_docks: u32,
  stride_x: u32,
  query_bank0: u32,
  query_bank1: u32,
  query_bank2: u32,
  op_bank0: u32,
  op_bank1: u32,
  op_bank2: u32,
}

struct DockWord24 {
  bank0: u32,
  bank1: u32,
  bank2: u32,
  flags: u32,
}

struct GlobalMatchState {
  min_responder: atomic<u32>,
  responder_count: atomic<u32>,
}

@group(0) @binding(0) var<uniform> params: WaveParams;
@group(0) @binding(1) var<storage, read> dock_words: array<DockWord24>;
@group(0) @binding(2) var<storage, read_write> responders: array<u32>;
@group(0) @binding(3) var<storage, read_write> match_state: GlobalMatchState;
@group(0) @binding(4) var<storage, read> ports_in: array<u32>;
@group(0) @binding(5) var<storage, read_write> ports_out: array<u32>;

const LANE_SLOTS: array<array<u32, 6>, 4> = array<array<u32, 6>, 4>(
  array<u32, 6>(0u, 3u, 4u, 7u, 8u, 11u),
  array<u32, 6>(1u, 2u, 5u, 6u, 9u, 10u),
  array<u32, 6>(20u, 23u, 16u, 19u, 12u, 15u),
  array<u32, 6>(21u, 22u, 17u, 18u, 13u, 14u),
);

fn cmp_eval(op_code: u32, cell_val: u32, query_val: u32) -> bool {
  var status: u32 = 1u;
  if (cell_val < query_val) {
    status = 4u;
  } else if (cell_val == query_val) {
    status = 2u;
  }
  return (op_code & status) != 0u;
}

fn collide_lane6(
  p0: u32,
  q0: u32,
  x1: u32,
  y1: u32,
  x2: u32,
  y2: u32,
) -> array<u32, 6> {
  if (p0 == PACKET_CON && q0 == PACKET_CON) {
    return array<u32, 6>(PACKET_WAKE_CON, PACKET_WAKE_CON, y1, x1, y2, x2);
  }
  if (p0 == PACKET_WAKE_CON && q0 == PACKET_WAKE_CON) {
    return array<u32, 6>(PACKET_CON, PACKET_CON, y1, x1, y2, x2);
  }
  if (p0 == PACKET_DUP && q0 == PACKET_DUP) {
    return array<u32, 6>(PACKET_WAKE_DUP, PACKET_WAKE_DUP, y1, x1, y2, x2);
  }
  if (p0 == PACKET_WAKE_DUP && q0 == PACKET_WAKE_DUP) {
    return array<u32, 6>(PACKET_DUP, PACKET_DUP, y1, x1, y2, x2);
  }
  if (p0 == PACKET_CON && q0 == PACKET_DUP) {
    return array<u32, 6>(PACKET_DUP, PACKET_CON, x2, y1, x1, y2);
  }
  if (p0 == PACKET_DUP && q0 == PACKET_CON) {
    return array<u32, 6>(PACKET_CON, PACKET_DUP, x2, y1, x1, y2);
  }
  if (p0 == PACKET_ERA && q0 == PACKET_CON) {
    return array<u32, 6>(PACKET_ERA, PACKET_WAKE_CON, x1, y1, x2, y2);
  }
  if (p0 == PACKET_ERA && q0 == PACKET_WAKE_CON) {
    return array<u32, 6>(PACKET_ERA, PACKET_CON, x1, y1, x2, y2);
  }
  if (p0 == PACKET_CON && q0 == PACKET_ERA) {
    return array<u32, 6>(PACKET_WAKE_CON, PACKET_ERA, x1, y1, x2, y2);
  }
  if (p0 == PACKET_WAKE_CON && q0 == PACKET_ERA) {
    return array<u32, 6>(PACKET_CON, PACKET_ERA, x1, y1, x2, y2);
  }
  if (p0 == PACKET_ERA && q0 == PACKET_DUP) {
    return array<u32, 6>(PACKET_ERA, PACKET_WAKE_DUP, x1, y1, x2, y2);
  }
  if (p0 == PACKET_ERA && q0 == PACKET_WAKE_DUP) {
    return array<u32, 6>(PACKET_ERA, PACKET_DUP, x1, y1, x2, y2);
  }
  if (p0 == PACKET_DUP && q0 == PACKET_ERA) {
    return array<u32, 6>(PACKET_WAKE_DUP, PACKET_ERA, x1, y1, x2, y2);
  }
  if (p0 == PACKET_WAKE_DUP && q0 == PACKET_ERA) {
    return array<u32, 6>(PACKET_DUP, PACKET_ERA, x1, y1, x2, y2);
  }
  return array<u32, 6>(q0, p0, y1, x1, y2, x2);
}

@compute @workgroup_size(64, 1, 1)
fn ahin_cmp_hashcons_match(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x >= params.stride_x) {
    return;
  }
  let idx: u32 = gid.y * params.stride_x + gid.x;
  if (idx >= params.total_docks) {
    return;
  }

  let w: DockWord24 = dock_words[idx];
  let active: bool = (w.flags & 1u) != 0u;
  let m0: bool = cmp_eval(params.op_bank0, w.bank0, params.query_bank0);
  let m1: bool = cmp_eval(params.op_bank1, w.bank1, params.query_bank1);
  let m2: bool = cmp_eval(params.op_bank2, w.bank2, params.query_bank2);

  if (active && m0 && m1 && m2) {
    responders[idx] = 1u;
    atomicMin(&match_state.min_responder, idx);
    atomicAdd(&match_state.responder_count, 1u);
  } else {
    responders[idx] = 0u;
  }
}

@compute @workgroup_size(64, 1, 1)
fn ahin_local_24port_collide(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x >= params.stride_x) {
    return;
  }
  let idx: u32 = gid.y * params.stride_x + gid.x;
  if (idx >= params.total_docks) {
    return;
  }

  let base: u32 = idx * 24u;
  for (var lane: u32 = 0u; lane < 4u; lane = lane + 1u) {
    let s0: u32 = LANE_SLOTS[lane][0u];
    let s1: u32 = LANE_SLOTS[lane][1u];
    let s2: u32 = LANE_SLOTS[lane][2u];
    let s3: u32 = LANE_SLOTS[lane][3u];
    let s4: u32 = LANE_SLOTS[lane][4u];
    let s5: u32 = LANE_SLOTS[lane][5u];

    let nxt: array<u32, 6> = collide_lane6(
      ports_in[base + s0],
      ports_in[base + s1],
      ports_in[base + s2],
      ports_in[base + s3],
      ports_in[base + s4],
      ports_in[base + s5],
    );

    ports_out[base + s0] = nxt[0u];
    ports_out[base + s1] = nxt[1u];
    ports_out[base + s2] = nxt[2u];
    ports_out[base + s3] = nxt[3u];
    ports_out[base + s4] = nxt[4u];
    ports_out[base + s5] = nxt[5u];
  }
}
