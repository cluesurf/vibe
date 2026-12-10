// =================================================================================================
// Apple Silicon Metal Compute Shaders: Fused E8 Voronoi / Spherical-Shell + WHT64 LLM Matvec
// =================================================================================================
//
// Kernels:
//   1. wht64_sign_input       - Online 64-point Walsh-Hadamard transform with Rademacher signs
//   2. bf16_matvec            - 16.00 bpw BF16 baseline (32-lane simdgroup per output row)
//   3. int4_q4km_matvec       - 4.25 bpw INT4 symmetric per-64-group baseline
//   4. nf4_matvec             - 4.25 bpw NormalFloat4 per-64-group baseline
//   5. e8_2bit_lut_matvec     - 2.25 bpw E8 K=5 spherical-shell codebook (56,881 entries, 16b/8w)
//   6. e8_3bit_voronoi_matvec - 3.25 bpw E8 / 8*E8 zero-LUT O(8) Conway-Sloane Voronoi (24b/8w)
//   7. e8_4bit_voronoi_matvec - 4.25 bpw E8 / 16*E8 zero-LUT O(8) Conway-Sloane Voronoi (32b/8w)
//
// All matvec kernels share identical dispatch geometry:
//   - 4 simdgroups (128 threads) per threadgroup, 1 simdgroup (32 lanes) per output row
//   - Coalesced 8-weight block stride across all 32 lanes + hardware simd_sum reduction.

#include <metal_stdlib>
using namespace metal;

struct MatvecParams {
    uint rows;
    uint cols;
    uint n_blocks_per_row; // cols / 8
    uint n_groups_per_row; // cols / 64
};

constant float NF4_LUT[16] = {
    -1.0f, -0.6961928f, -0.52507305f, -0.3949175f,
    -0.28444138f, -0.18477343f, -0.091050036f, 0.0f,
     0.0795803f,  0.1609302f,   0.2461123f,    0.33791524f,
     0.44070983f, 0.562617f,    0.72295684f,   1.0f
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
    x_out[base + tid] = buf[tid] * 0.125f; // 1 / sqrt(64)
}

// -------------------------------------------------------------------------------------------------
// Exact O(8) Conway-Sloane D8 nearest-point quantizer — 100% register-resident (zero stack spill!)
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

    q0 = r0;
    q1 = r1;

    if (parity != 0) {
        float4 a0 = fabs(d0);
        float4 a1 = fabs(d1);
        float4 amax = fmax(a0, a1);
        float m01 = fmax(amax.x, amax.y);
        float m23 = fmax(amax.z, amax.w);
        float best = fmax(m01, m23);

        // First-lane tie-breaking matching scalar `for k in 1..8 { if a[k] > wabs }`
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
        float nd = dw - step;
        dist += nd * nd - dw * dw;
        q0 += mask0 * step;
        q1 += mask1 * step;
    }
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

// Decode E8 / (2^bits * E8) Voronoi code to two float4 vectors (zero LUT!)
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
// 2. BF16 Baseline Matvec (16.00 bpw)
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
// 3. INT4 Symmetric Per-64-Group Matvec (Q4_K_M-style, 4.25 bpw)
// -------------------------------------------------------------------------------------------------
kernel void int4_q4km_matvec(
    device const uchar4* w_packed [[buffer(0)]],
    device const half*   scales   [[buffer(1)]],
    device const float4* x        [[buffer(2)]],
    device float*        y        [[buffer(3)]],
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
        uchar4 pk = w_packed[row_blk + b];
        float4 f0 = float4(
            float(pk.x & 0x0fu) - 7.5f,
            float(pk.x >> 4u)   - 7.5f,
            float(pk.y & 0x0fu) - 7.5f,
            float(pk.y >> 4u)   - 7.5f
        );
        float4 f1 = float4(
            float(pk.z & 0x0fu) - 7.5f,
            float(pk.z >> 4u)   - 7.5f,
            float(pk.w & 0x0fu) - 7.5f,
            float(pk.w >> 4u)   - 7.5f
        );
        float sc = float(scales[row_grp + (b >> 3u)]);
        acc += (dot(f0, x[b * 2u]) + dot(f1, x[b * 2u + 1u])) * sc;
    }
    float row_sum = simd_sum(acc);
    if (lane == 0u) {
        y[row] = row_sum;
    }
}

// -------------------------------------------------------------------------------------------------
// 4. NF4 Per-64-Group Matvec (4.25 bpw)
// -------------------------------------------------------------------------------------------------
kernel void nf4_matvec(
    device const uchar4* w_packed [[buffer(0)]],
    device const half*   scales   [[buffer(1)]],
    device const float4* x        [[buffer(2)]],
    device float*        y        [[buffer(3)]],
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
        uchar4 pk = w_packed[row_blk + b];
        float4 f0 = float4(
            NF4_LUT[pk.x & 0x0fu],
            NF4_LUT[pk.x >> 4u],
            NF4_LUT[pk.y & 0x0fu],
            NF4_LUT[pk.y >> 4u]
        );
        float4 f1 = float4(
            NF4_LUT[pk.z & 0x0fu],
            NF4_LUT[pk.z >> 4u],
            NF4_LUT[pk.w & 0x0fu],
            NF4_LUT[pk.w >> 4u]
        );
        float sc = float(scales[row_grp + (b >> 3u)]);
        acc += (dot(f0, x[b * 2u]) + dot(f1, x[b * 2u + 1u])) * sc;
    }
    float row_sum = simd_sum(acc);
    if (lane == 0u) {
        y[row] = row_sum;
    }
}

// -------------------------------------------------------------------------------------------------
// 5. E8 2-Bit Spherical-Shell Codebook Matvec (2.25 bpw: 16-bit code / 8w + fp16 scale / 64w)
// -------------------------------------------------------------------------------------------------
kernel void e8_2bit_lut_matvec(
    device const ushort*  codes   [[buffer(0)]],
    device const char4*   lut     [[buffer(1)]],
    device const half*    scales  [[buffer(2)]],
    device const float4*  x_rot   [[buffer(3)]],
    device float*         y       [[buffer(4)]],
    constant MatvecParams& p      [[buffer(5)]],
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
        uint idx = uint(codes[row_blk + b]);
        float4 f0 = float4(lut[idx * 2u]);
        float4 f1 = float4(lut[idx * 2u + 1u]);
        float sc = float(scales[row_grp + (b >> 3u)]);
        acc += (dot(f0, x_rot[b * 2u]) + dot(f1, x_rot[b * 2u + 1u])) * sc;
    }
    float row_sum = simd_sum(acc);
    if (lane == 0u) {
        y[row] = row_sum;
    }
}

// -------------------------------------------------------------------------------------------------
// 6. E8 3-Bit Voronoi Zero-LUT Matvec (3.25 bpw: 24-bit code / 8w packed 3 bytes + fp16 scale / 64w)
// -------------------------------------------------------------------------------------------------
kernel void e8_3bit_voronoi_matvec(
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
// 7. E8 4-Bit Voronoi Zero-LUT Matvec (4.25 bpw: 32-bit code / 8w + fp16 scale / 64w)
// -------------------------------------------------------------------------------------------------
kernel void e8_4bit_voronoi_matvec(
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
