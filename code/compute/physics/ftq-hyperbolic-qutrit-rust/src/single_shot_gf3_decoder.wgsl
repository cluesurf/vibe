// Real-Time Single-Shot GF(3) Small-Set-Flip Decoder Compute Shader
// Targets 4D metacheck CSS codes (H_X H_Z^T = 0 mod 3, M_X H_X = 0 mod 3).
// Pass 1 (`compute_gf3_syndrome`): computes CSR matrix-vector product mod 3 in parallel.
// Pass 2 (`small_set_flip_gf3_step`): deterministic color-partitioned parallel GF(3)
//   small-set-flip update with zero write-write check conflicts per color class.

struct DecoderParams {
  num_checks: u32,
  num_vars: u32,
  active_color: u32,
  sweep_index: u32,
}

struct DecoderStats {
  flips_applied: atomic<u32>,
  syndrome_weight: atomic<u32>,
}

// Bind-group split respects W3C WebGPU default maxStorageBuffersPerShaderStage = 8:
//   - compute_gf3_syndrome binds @group(0) + @group(1): 6 referenced storage buffers (<= 7 bound)
//   - small_set_flip_gf3_step binds @group(0) + @group(2): 7 referenced storage buffers (<= 7 bound)
@group(0) @binding(0) var<uniform> params: DecoderParams;
@group(0) @binding(1) var<storage, read_write> syndrome: array<u32>;
@group(0) @binding(2) var<storage, read_write> corr_out: array<u32>;
@group(0) @binding(3) var<storage, read_write> stats: DecoderStats;

@group(1) @binding(0) var<storage, read> row_ptr: array<u32>;
@group(1) @binding(1) var<storage, read> row_col_idx: array<u32>;
@group(1) @binding(2) var<storage, read> row_col_val: array<u32>;
@group(1) @binding(3) var<storage, read> state_in: array<u32>;

@group(2) @binding(0) var<storage, read> col_ptr: array<u32>;
@group(2) @binding(1) var<storage, read> col_row_idx: array<u32>;
@group(2) @binding(2) var<storage, read> col_row_val: array<u32>;
@group(2) @binding(3) var<storage, read> color_of: array<u32>;

fn sub_mod3(a: u32, b: u32) -> u32 {
  return (a + 3u - (b % 3u)) % 3u;
}

@compute @workgroup_size(64)
fn compute_gf3_syndrome(@builtin(global_invocation_id) gid: vec3<u32>) {
  let c: u32 = gid.x;
  if (c >= params.num_checks) {
    return;
  }
  let start: u32 = row_ptr[c];
  let end: u32 = row_ptr[c + 1u];
  var acc: u32 = 0u;
  for (var k: u32 = start; k < end; k = k + 1u) {
    let j: u32 = row_col_idx[k];
    let v: u32 = row_col_val[k];
    acc = (acc + v * state_in[j]) % 3u;
  }
  syndrome[c] = acc;
  if (acc != 0u) {
    atomicAdd(&stats.syndrome_weight, 1u);
  }
}

@compute @workgroup_size(64)
fn small_set_flip_gf3_step(@builtin(global_invocation_id) gid: vec3<u32>) {
  let v: u32 = gid.x;
  if (v >= params.num_vars) {
    return;
  }
  if (color_of[v] != params.active_color) {
    return;
  }

  let start: u32 = col_ptr[v];
  let end: u32 = col_ptr[v + 1u];
  var before_nz: u32 = 0u;
  var after_nz_1: u32 = 0u;
  var after_nz_2: u32 = 0u;

  for (var k: u32 = start; k < end; k = k + 1u) {
    let c: u32 = col_row_idx[k];
    let coeff: u32 = col_row_val[k];
    let cur: u32 = syndrome[c];
    if (cur != 0u) {
      before_nz = before_nz + 1u;
    }
    let nxt1: u32 = sub_mod3(cur, coeff);
    if (nxt1 != 0u) {
      after_nz_1 = after_nz_1 + 1u;
    }
    let nxt2: u32 = sub_mod3(cur, (2u * coeff) % 3u);
    if (nxt2 != 0u) {
      after_nz_2 = after_nz_2 + 1u;
    }
  }

  var best_delta: u32 = 0u;
  let gain_1: i32 = i32(before_nz) - i32(after_nz_1);
  let gain_2: i32 = i32(before_nz) - i32(after_nz_2);

  if (gain_1 > 0 && gain_1 >= gain_2) {
    best_delta = 1u;
  } else if (gain_2 > 0) {
    best_delta = 2u;
  }

  if (best_delta != 0u) {
    corr_out[v] = (corr_out[v] + best_delta) % 3u;
    for (var k: u32 = start; k < end; k = k + 1u) {
      let c: u32 = col_row_idx[k];
      let coeff: u32 = col_row_val[k];
      let prod: u32 = (coeff * best_delta) % 3u;
      syndrome[c] = sub_mod3(syndrome[c], prod);
    }
    atomicAdd(&stats.flips_applied, 1u);
  }
}
