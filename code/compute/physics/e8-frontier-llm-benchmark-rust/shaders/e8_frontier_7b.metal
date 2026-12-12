// =================================================================================================
// Apple Silicon Metal Compute Shaders: Frontier 7B/8B E8 Voronoi (2/3/4-Bit) + WHT64 LLM Matvec
// =================================================================================================
//
// Kernels:
//   1. wht64_sign_input           - Online 64-point Walsh-Hadamard transform with Rademacher signs
//   2. bf16_matvec                - 16.0000 bpw BF16 baseline (32-lane simdgroup per output row)
//   3. int4_q4km_matvec           - 4.5000 bpw Q4_K_M proxy (4-bit asymmetric per-64 FP16 scale+min)
//   4. int2_q2k_matvec            - 2.6250 bpw Q2_K exact 256-weight superblock (llama.cpp block_q2_K)
//   5. e8_2bit_voronoi_wht_matvec - 2.2500 bpw E8 / 4*E8 zero-LUT Conway-Sloane Voronoi + WHT64
//   6. e8_3bit_voronoi_wht_matvec - 3.2500 bpw E8 / 8*E8 zero-LUT Conway-Sloane Voronoi + WHT64
//   7. e8_4bit_voronoi_wht_matvec - 4.2500 bpw E8 / 16*E8 zero-LUT Conway-Sloane Voronoi + WHT64
//
// Dispatch geometry for all matvec kernels:
//   - 4 simdgroups (128 threads) per threadgroup, 1 simdgroup (32 lanes) per output row
//   - Coalesced block stride across 32 lanes + hardware simd_sum reduction.

#include <metal_stdlib>
using namespace metal;

struct MatvecParams {
    uint rows;
    uint cols;
    uint n_blocks_per_row;      // cols / 8
    uint n_groups_per_row;      // cols / 64
    uint n_superblocks_per_row; // cols / 256
};

// Exact llama.cpp block_q2_K layout: 84 bytes per 256 weights = 2.625 bpw.
struct BlockQ2K {
    uchar scales[16]; // low 4 bits = sub-scale, high 4 bits = sub-min (for 16 sub-blocks of 16w)
    uchar qs[64];     // 256 x 2-bit quants packed 4 per byte
    half  d;          // super-block scale
    half  dmin;       // super-block min scale
};

constant float4 VORONOI_DITHER_LO = float4(0.013f, 0.017f, 0.019f, 0.023f);
constant float4 VORONOI_DITHER_HI = float4(0.029f, 0.031f, 0.037f, 0.041f);

// -------------------------------------------------------------------------------------------------
// 1. Online 64-point Walsh-Hadamard Transform + Rademacher Sign Flip: x_rot = H_64 * diag(s) * x
//    Dispatch: threadgroups = (cols / 64), threadsPerThreadgroup = 64
// -------------------------------------------------------------------------------------------------
kernel void wht64_sign_input(
    device const float* x_in   [[buffer(0)]],
    device const float* signs  [[buffer(1)]],
    device float*       x_out  [[buffer(2)]],
    uint tid                   [[thread_index_in_threadgroup]],
    uint tgid                  [[threadgroup_position_in_grid]]
) {
    threadgroup float buf[64];
    uint base = tgid * 64u;
    buf[tid] = x_in[base + tid] * signs[base + tid];
    threadgroup_barrier(mem_flags::mem_threadgroup);

    for (uint h = 1u; h < 64u; h <<= 1u) {
        uint partner = tid ^ h;
        float a = buf[tid];
        float b = buf[partner];
        threadgroup_barrier(mem_flags::mem_threadgroup);
        buf[tid] = (tid < partner) ? (a + b) : (b - a);
        threadgroup_barrier(mem_flags::mem_threadgroup);
    }
    x_out[base + tid] = buf[tid] * 0.125f;
}

// -------------------------------------------------------------------------------------------------
// Exact O(8) Conway-Sloane D8 nearest-point quantizer (100% register-resident, zero stack spills)
// -------------------------------------------------------------------------------------------------
inline void quantize_d8_f4(
    float4 x0, float4 x1,
    thread float4& q0, thread float4& q1,
    thread float& dist
) {
    float4 r0 = round(x0);
    float4 r1 = round(x1);
    float4 d0 = x0 - r0;
    float4 d1 = x1 - r1;
    dist = dot(d0, d0) + dot(d1, d1);

    int4 i0 = int4(r0);
    int4 i1 = int4(r1);
    int parity = (i0.x + i0.y + i0.z + i0.w + i1.x + i1.y + i1.z + i1.w) & 1;

    float4 a0 = fabs(d0);
    float4 a1 = fabs(d1);
    float4 amax = fmax(a0, a1);
    float best = fmax(fmax(amax.x, amax.y), fmax(amax.z, amax.w));

    bool b0 = (a0.x >= best);
    bool b1 = (!b0) && (a0.y >= best);
    bool b2 = (!b0 && !b1) && (a0.z >= best);
    bool b3 = (!b0 && !b1 && !b2) && (a0.w >= best);
    bool b4 = (!b0 && !b1 && !b2 && !b3) && (a1.x >= best);
    bool b5 = (!b0 && !b1 && !b2 && !b3 && !b4) && (a1.y >= best);
    bool b6 = (!b0 && !b1 && !b2 && !b3 && !b4 && !b5) && (a1.z >= best);
    bool b7 = (!b0 && !b1 && !b2 && !b3 && !b4 && !b5 && !b6);

    float4 mask0 = float4(b0 ? 1.0f : 0.0f, b1 ? 1.0f : 0.0f, b2 ? 1.0f : 0.0f, b3 ? 1.0f : 0.0f);
    float4 mask1 = float4(b4 ? 1.0f : 0.0f, b5 ? 1.0f : 0.0f, b6 ? 1.0f : 0.0f, b7 ? 1.0f : 0.0f);

    float dw = dot(d0, mask0) + dot(d1, mask1);
    float step = (dw >= 0.0f) ? 1.0f : -1.0f;
    float p_mask = float(parity);
    float nd = dw - step;
    dist += (nd * nd - dw * dw) * p_mask;
    q0 = r0 + mask0 * (step * p_mask);
    q1 = r1 + mask1 * (step * p_mask);
}

// Exact O(8) Conway-Sloane E8 = D8 U (D8 + 1/2) nearest-point quantizer
inline void quantize_e8_f4(
    float4 x0, float4 x1,
    thread float4& out0, thread float4& out1
) {
    float4 a0, a1, b0, b1;
    float da, db;
    quantize_d8_f4(x0, x1, a0, a1, da);
    quantize_d8_f4(x0 - 0.5f, x1 - 0.5f, b0, b1, db);
    if (da <= db) {
        out0 = a0;
        out1 = a1;
    } else {
        out0 = b0 + 0.5f;
        out1 = b1 + 0.5f;
    }
}

// Decode E8 / (2^bits * E8) Voronoi code to two float4 vectors (zero LUT)
inline void decode_e8_voronoi_f4(
    uint code,
    uint bits,
    float m,
    float inv_m,
    thread float4& out0,
    thread float4& out1
) {
    uint mask = (1u << bits) - 1u;
    int z0 = int((code >> (0u * bits)) & mask);
    int z1 = int((code >> (1u * bits)) & mask);
    int z2 = int((code >> (2u * bits)) & mask);
    int z3 = int((code >> (3u * bits)) & mask);
    int z4 = int((code >> (4u * bits)) & mask);
    int z5 = int((code >> (5u * bits)) & mask);
    int z6 = int((code >> (6u * bits)) & mask);
    int z7 = int((code >> (7u * bits)) & mask);

    float h = 0.5f * float(z7);
    float4 v0 = float4(
        float(2 * z0 - z1) + h,
        float(z1 - z2) + h,
        float(z2 - z3) + h,
        float(z3 - z4) + h
    );
    float4 v1 = float4(
        float(z4 - z5) + h,
        float(z5 - z6) + h,
        float(z6) + h,
        h
    );

    float4 s0 = (v0 - VORONOI_DITHER_LO) * inv_m;
    float4 s1 = (v1 - VORONOI_DITHER_HI) * inv_m;
    float4 q0, q1;
    quantize_e8_f4(s0, s1, q0, q1);
    out0 = v0 - m * q0;
    out1 = v1 - m * q1;
}

// -------------------------------------------------------------------------------------------------
// 2. BF16 Baseline Matvec (16.0000 bpw)
// -------------------------------------------------------------------------------------------------
kernel void bf16_matvec(
    device const ushort4* w_bf16 [[buffer(0)]],
    device const float4*  x      [[buffer(1)]],
    device float*         y      [[buffer(2)]],
    constant MatvecParams& p     [[buffer(3)]],
    uint tgid                    [[threadgroup_position_in_grid]],
    uint sg_id                   [[simdgroup_index_in_threadgroup]],
    uint lane                    [[thread_index_in_simdgroup]]
) {
    uint row = tgid * 4u + sg_id;
    if (row >= p.rows) return;

    uint row_blk = row * p.n_blocks_per_row;
    float acc = 0.0f;
    for (uint b = lane; b < p.n_blocks_per_row; b += 32u) {
        uint idx2 = (row_blk + b) * 2u;
        ushort4 u0 = w_bf16[idx2];
        ushort4 u1 = w_bf16[idx2 + 1u];
        float4 f0 = as_type<float4>(uint4(u0) << 16u);
        float4 f1 = as_type<float4>(uint4(u1) << 16u);
        acc += dot(f0, x[b * 2u]) + dot(f1, x[b * 2u + 1u]);
    }
    float row_sum = simd_sum(acc);
    if (lane == 0u) {
        y[row] = row_sum;
    }
}

// -------------------------------------------------------------------------------------------------
// 3. INT4 Q4_K_M Proxy Matvec (4.5000 bpw: 4-bit payload + per-64 FP16 scale & min)
// -------------------------------------------------------------------------------------------------
kernel void int4_q4km_matvec(
    device const uchar4* w_packed  [[buffer(0)]],
    device const half2*  scale_min [[buffer(1)]],
    device const float4* x         [[buffer(2)]],
    device float*        y         [[buffer(3)]],
    constant MatvecParams& p       [[buffer(4)]],
    uint tgid                      [[threadgroup_position_in_grid]],
    uint sg_id                     [[simdgroup_index_in_threadgroup]],
    uint lane                      [[thread_index_in_simdgroup]]
) {
    uint row = tgid * 4u + sg_id;
    if (row >= p.rows) return;

    uint row_blk = row * p.n_blocks_per_row;
    uint row_grp = row * p.n_groups_per_row;
    float acc = 0.0f;
    for (uint b = lane; b < p.n_blocks_per_row; b += 32u) {
        uchar4 pk = w_packed[row_blk + b];
        float4 q0 = float4(
            float(pk.x & 0x0fu),
            float(pk.x >> 4u),
            float(pk.y & 0x0fu),
            float(pk.y >> 4u)
        );
        float4 q1 = float4(
            float(pk.z & 0x0fu),
            float(pk.z >> 4u),
            float(pk.w & 0x0fu),
            float(pk.w >> 4u)
        );
        half2 sm = scale_min[row_grp + (b >> 3u)];
        float sc = float(sm.x);
        float mn = float(sm.y);
        float4 x0 = x[b * 2u];
        float4 x1 = x[b * 2u + 1u];
        float dot_q = dot(q0, x0) + dot(q1, x1);
        float sum_x = (x0.x + x0.y + x0.z + x0.w) + (x1.x + x1.y + x1.z + x1.w);
        acc += dot_q * sc + sum_x * mn;
    }
    float row_sum = simd_sum(acc);
    if (lane == 0u) {
        y[row] = row_sum;
    }
}

// -------------------------------------------------------------------------------------------------
// 4. INT2 Q2_K Proxy Matvec (2.6250 bpw exact 256-weight llama.cpp block_q2_K superblock)
// -------------------------------------------------------------------------------------------------
kernel void int2_q2k_matvec(
    device const BlockQ2K* blocks [[buffer(0)]],
    device const float4*   x      [[buffer(1)]],
    device float*          y      [[buffer(2)]],
    constant MatvecParams& p      [[buffer(3)]],
    uint tgid                     [[threadgroup_position_in_grid]],
    uint sg_id                    [[simdgroup_index_in_threadgroup]],
    uint lane                     [[thread_index_in_simdgroup]]
) {
    uint row = tgid * 4u + sg_id;
    if (row >= p.rows) return;

    uint row_sb = row * p.n_superblocks_per_row;
    float acc = 0.0f;
    // Each lane processes 16-weight sub-blocks across the row (16 sub-blocks per 256-weight block)
    uint total_sub = p.n_superblocks_per_row * 16u;
    for (uint s = lane; s < total_sub; s += 32u) {
        uint sb = s >> 4u;
        uint sub = s & 15u;
        device const BlockQ2K& blk = blocks[row_sb + sb];
        uchar sc_byte = blk.scales[sub];
        float d = float(blk.d) * float(sc_byte & 0x0fu);
        float m = float(blk.dmin) * float(sc_byte >> 4u);

        uint q_off = sub * 4u;
        uint x_base = (sb * 256u + sub * 16u) >> 2u;
        float dot_q = 0.0f;
        float sum_x = 0.0f;
        for (uint k = 0u; k < 4u; k++) {
            uchar qb = blk.qs[q_off + k];
            float4 qv = float4(
                float(qb & 0x03u),
                float((qb >> 2u) & 0x03u),
                float((qb >> 4u) & 0x03u),
                float((qb >> 6u) & 0x03u)
            );
            float4 xv = x[x_base + k];
            dot_q += dot(qv, xv);
            sum_x += xv.x + xv.y + xv.z + xv.w;
        }
        acc += d * dot_q - m * sum_x;
    }
    float row_sum = simd_sum(acc);
    if (lane == 0u) {
        y[row] = row_sum;
    }
}

// -------------------------------------------------------------------------------------------------
// 5. E8 2-Bit Voronoi Zero-LUT Matvec (2.2500 bpw: 16-bit E8/4E8 code / 8w + fp16 scale / 64w)
// -------------------------------------------------------------------------------------------------
kernel void e8_2bit_voronoi_wht_matvec(
    device const ushort*  codes2  [[buffer(0)]],
    device const half*    scales  [[buffer(1)]],
    device const float4*  x_rot   [[buffer(2)]],
    device float*         y       [[buffer(3)]],
    constant MatvecParams& p      [[buffer(4)]],
    uint tgid                     [[threadgroup_position_in_grid]],
    uint sg_id                    [[simdgroup_index_in_threadgroup]],
    uint lane                     [[thread_index_in_simdgroup]]
) {
    uint row = tgid * 4u + sg_id;
    if (row >= p.rows) return;

    uint row_blk = row * p.n_blocks_per_row;
    uint row_grp = row * p.n_groups_per_row;
    float acc = 0.0f;
    for (uint b = lane; b < p.n_blocks_per_row; b += 32u) {
        uint code = uint(codes2[row_blk + b]);
        float4 f0, f1;
        decode_e8_voronoi_f4(code, 2u, 4.0f, 0.25f, f0, f1);
        float sc = float(scales[row_grp + (b >> 3u)]);
        acc += (dot(f0, x_rot[b * 2u]) + dot(f1, x_rot[b * 2u + 1u])) * sc;
    }
    float row_sum = simd_sum(acc);
    if (lane == 0u) {
        y[row] = row_sum;
    }
}

// -------------------------------------------------------------------------------------------------
// 6. E8 3-Bit Voronoi Zero-LUT Matvec (3.2500 bpw: 24-bit E8/8E8 code / 8w + fp16 scale / 64w)
// -------------------------------------------------------------------------------------------------
kernel void e8_3bit_voronoi_wht_matvec(
    device const uchar*   codes3  [[buffer(0)]],
    device const half*    scales  [[buffer(1)]],
    device const float4*  x_rot   [[buffer(2)]],
    device float*         y       [[buffer(3)]],
    constant MatvecParams& p      [[buffer(4)]],
    uint tgid                     [[threadgroup_position_in_grid]],
    uint sg_id                    [[simdgroup_index_in_threadgroup]],
    uint lane                     [[thread_index_in_simdgroup]]
) {
    uint row = tgid * 4u + sg_id;
    if (row >= p.rows) return;

    uint row_blk = row * p.n_blocks_per_row;
    uint row_grp = row * p.n_groups_per_row;
    float acc = 0.0f;
    for (uint b = lane; b < p.n_blocks_per_row; b += 32u) {
        uint off = (row_blk + b) * 3u;
        uint code = uint(codes3[off]) | (uint(codes3[off + 1u]) << 8u) | (uint(codes3[off + 2u]) << 16u);
        float4 f0, f1;
        decode_e8_voronoi_f4(code, 3u, 8.0f, 0.125f, f0, f1);
        float sc = float(scales[row_grp + (b >> 3u)]);
        acc += (dot(f0, x_rot[b * 2u]) + dot(f1, x_rot[b * 2u + 1u])) * sc;
    }
    float row_sum = simd_sum(acc);
    if (lane == 0u) {
        y[row] = row_sum;
    }
}

// -------------------------------------------------------------------------------------------------
// 7. E8 4-Bit Voronoi Zero-LUT Matvec (4.2500 bpw: 32-bit E8/16E8 code / 8w + fp16 scale / 64w)
// -------------------------------------------------------------------------------------------------
kernel void e8_4bit_voronoi_wht_matvec(
    device const uint*    codes4  [[buffer(0)]],
    device const half*    scales  [[buffer(1)]],
    device const float4*  x_rot   [[buffer(2)]],
    device float*         y       [[buffer(3)]],
    constant MatvecParams& p      [[buffer(4)]],
    uint tgid                     [[threadgroup_position_in_grid]],
    uint sg_id                    [[simdgroup_index_in_threadgroup]],
    uint lane                     [[thread_index_in_simdgroup]]
) {
    uint row = tgid * 4u + sg_id;
    if (row >= p.rows) return;

    uint row_blk = row * p.n_blocks_per_row;
    uint row_grp = row * p.n_groups_per_row;
    float acc = 0.0f;
    for (uint b = lane; b < p.n_blocks_per_row; b += 32u) {
        uint code = codes4[row_blk + b];
        float4 f0, f1;
        decode_e8_voronoi_f4(code, 4u, 16.0f, 0.0625f, f0, f1);
        float sc = float(scales[row_grp + (b >> 3u)]);
        acc += (dot(f0, x_rot[b * 2u]) + dot(f1, x_rot[b * 2u + 1u])) * sc;
    }
    float row_sum = simd_sum(acc);
    if (lane == 0u) {
        y[row] = row_sum;
    }
}
