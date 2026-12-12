// =================================================================================================
// Apple Silicon Metal Compute Shaders: 4D D4 Dynamical-Link U_* Soliton & 24-Neighbor A4 Sync
// =================================================================================================
//
// Exact 4D D4 torus of N = L^4 sites (L = 8 -> 4,096 sites; L = 12 -> 20,736 sites) in the
// primitive D4 simple-root basis, where every site has 24 exact D4 nearest neighbors.
//
// Kernels:
//   1. d4_density_pass        - Local matter density rho_x = |psi_x|^2
//   2. d4_confining_phase     - Waveguide-free 24-neighbor D4 dynamical-link confining phase step
//   3. d4_bond_givens_gate    - Exact 2x2 unitary Givens hop on disjoint D4 root matchings
//   4. d4_a4_sync_step        - 24-neighbor D4 coupled SO(3)/A4 frame sync + Newton-Schulz polar
//   5. d4_a4_quad_accum       - Live 9-component Sym^2_0(R^4) quadrupole tensor accumulation
//   6. d4_sym2_lyapunov_step  - 24-neighbor Sym^2_0(R^4) damped quadrupole contraction step

#include <metal_stdlib>
using namespace metal;

// 12 canonical positive D4 roots in primitive simple-root coordinates (n0, n1, n2, n3).
// Each root has pivot coordinate equal to +1 (odd), yielding exact disjoint 2-color matchings
// on every even-L 4D torus (L = 8, 12, ...).
constant int4 D4_POS_ROOTS[12] = {
    int4(1, 0, 0, 0),
    int4(0, 1, 0, 0),
    int4(0, 0, 1, 0),
    int4(0, 0, 0, 1),
    int4(1, 1, 0, 0),
    int4(0, 1, 1, 0),
    int4(0, 1, 0, 1),
    int4(1, 1, 1, 0),
    int4(1, 1, 0, 1),
    int4(0, 1, 1, 1),
    int4(1, 1, 1, 1),
    int4(1, 2, 1, 1)
};

constant int D4_PIVOT_AXIS[12] = { 0, 1, 2, 3, 0, 1, 1, 0, 0, 1, 0, 0 };

// 12 unit quaternions representing A4 = 2T / {+-1}
constant float4 A4_QUATS[12] = {
    float4(1.0f, 0.0f, 0.0f, 0.0f),
    float4(0.0f, 1.0f, 0.0f, 0.0f),
    float4(0.0f, 0.0f, 1.0f, 0.0f),
    float4(0.0f, 0.0f, 0.0f, 1.0f),
    float4(0.5f, 0.5f, 0.5f, 0.5f),
    float4(0.5f, 0.5f, 0.5f, -0.5f),
    float4(0.5f, 0.5f, -0.5f, 0.5f),
    float4(0.5f, 0.5f, -0.5f, -0.5f),
    float4(0.5f, -0.5f, 0.5f, 0.5f),
    float4(0.5f, -0.5f, 0.5f, -0.5f),
    float4(0.5f, -0.5f, -0.5f, 0.5f),
    float4(0.5f, -0.5f, -0.5f, -0.5f)
};

inline int wrap_mod(int x, int L) {
    int r = x % L;
    return (r < 0) ? (r + L) : r;
}

inline int4 idx_to_coords(uint idx, int L) {
    int i = int(idx);
    int n3 = i % L; i /= L;
    int n2 = i % L; i /= L;
    int n1 = i % L; i /= L;
    int n0 = i;
    return int4(n0, n1, n2, n3);
}

inline uint coords_to_idx(int4 c, int L) {
    int n0 = wrap_mod(c.x, L);
    int n1 = wrap_mod(c.y, L);
    int n2 = wrap_mod(c.z, L);
    int n3 = wrap_mod(c.w, L);
    return uint(((n0 * L + n1) * L + n2) * L + n3);
}

// Deterministic hash in [-1, 1] with exact parity across Metal, Swift, Rust, and TS (zero PRNG)
inline float deterministic_unit_signed(uint site, uint step, uint salt) {
    uint h = site * 2654435761u ^ (step * 2246822519u) ^ (salt * 3266489917u);
    h ^= (h >> 16);
    h *= 2246822519u;
    h ^= (h >> 13);
    h *= 3266489917u;
    h ^= (h >> 16);
    float u = float(h & 0x00ffffffu) * (1.0f / 16777216.0f);
    return 2.0f * u - 1.0f;
}

// =================================================================================================
// PILLAR 1: 4D D4 Waveguide-Free Dynamical-Link U_* Confining Soliton Kernels
// =================================================================================================

struct SolitonParams {
    uint side_l;
    uint n_sites;
    uint root_idx;
    uint parity;
    float dt_half;
    float g_conf;
    float w_onsite;
    float cos_theta;
    float sin_theta;
};

kernel void d4_density_pass(
    device const float2* psi [[buffer(0)]],
    device float*        rho [[buffer(1)]],
    constant SolitonParams& p [[buffer(2)]],
    uint gid [[thread_position_in_grid]]
) {
    if (gid >= p.n_sites) return;
    float2 v = psi[gid];
    rho[gid] = v.x * v.x + v.y * v.y;
}

kernel void d4_confining_phase(
    device float2*      psi [[buffer(0)]],
    device const float* rho [[buffer(1)]],
    constant SolitonParams& p [[buffer(2)]],
    uint gid [[thread_position_in_grid]]
) {
    if (gid >= p.n_sites) return;
    int L = int(p.side_l);
    int4 c = idx_to_coords(gid, L);
    float nbr_sum = 0.0f;
    for (int m = 0; m < 12; m++) {
        int4 r = D4_POS_ROOTS[m];
        nbr_sum += rho[coords_to_idx(c + r, L)];
        nbr_sum += rho[coords_to_idx(c - r, L)];
    }
    float mean_nbr = nbr_sum * (1.0f / 24.0f);
    float rho_x = rho[gid];
    // Waveguide-free translation-invariant 24-neighbor Z3-flux-saturated dynamical-link bag potential:
    // F_x = w_onsite * rho_x + 3.0 * mean_nbr, V_x = -g_conf * F_x / (1 + 4.0 * F_x).
    // Flux saturation mirrors bounded Z3 link energy (E^2 in {0, 1}), arresting 4D single-site collapse
    // and suppressing the discrete Peierls-Nabarro pinning barrier.
    float f_bag = p.w_onsite * rho_x + 3.0f * mean_nbr;
    float phi = p.dt_half * p.g_conf * (f_bag / (1.0f + 4.0f * f_bag));
    float cp = precise::cos(phi);
    float sp = precise::sin(phi);
    float2 v = psi[gid];
    psi[gid] = float2(v.x * cp - v.y * sp, v.x * sp + v.y * cp);
}

kernel void d4_bond_givens_gate(
    device float2* psi [[buffer(0)]],
    constant SolitonParams& p [[buffer(1)]],
    uint gid [[thread_position_in_grid]]
) {
    if (gid >= p.n_sites) return;
    int L = int(p.side_l);
    int4 c = idx_to_coords(gid, L);
    int axis = D4_PIVOT_AXIS[p.root_idx];
    int coord = (axis == 0) ? c.x : ((axis == 1) ? c.y : ((axis == 2) ? c.z : c.w));
    if ((coord & 1) != int(p.parity)) return;

    uint nbr = coords_to_idx(c + D4_POS_ROOTS[p.root_idx], L);
    float2 a = psi[gid];
    float2 b = psi[nbr];
    float ct = p.cos_theta;
    float st = p.sin_theta;
    // Exact 2x2 unitary Givens hop: [[cos, i sin], [i sin, cos]]
    float2 a_new = float2(ct * a.x - st * b.y, ct * a.y + st * b.x);
    float2 b_new = float2(ct * b.x - st * a.y, ct * b.y + st * a.x);
    psi[gid] = a_new;
    psi[nbr] = b_new;
}

// =================================================================================================
// PILLAR 2: 4D D4 24-Neighbor Coupled A4 / SO(3) Lorentz Locking & Sym^2_0(R^4) Contraction
// =================================================================================================

struct A4SyncParams {
    uint side_l;
    uint n_sites;
    uint step_idx;
    uint cycle_idx;
    float alpha;
    float sigma_jitter;
    float gamma_sym2;
    uint disable_sync;
};

inline void polar_so3_newton_schulz(thread const float M[9], thread const float fallback[9], thread float out[9]) {
    float det =
        M[0] * (M[4] * M[8] - M[5] * M[7]) -
        M[1] * (M[3] * M[8] - M[5] * M[6]) +
        M[2] * (M[3] * M[7] - M[4] * M[6]);
    float norm_sq = 0.0f;
    for (int k = 0; k < 9; k++) norm_sq += M[k] * M[k];
    if (det <= 1e-6f || norm_sq <= 1e-12f) {
        for (int k = 0; k < 9; k++) out[k] = fallback[k];
        return;
    }
    float inv_norm = rsqrt(norm_sq);
    float X[9];
    for (int k = 0; k < 9; k++) X[k] = M[k] * inv_norm;

    // 10 Newton-Schulz iterations: X_{k+1} = 0.5 * X_k * (3 I - X_k^T X_k)
    for (int it = 0; it < 10; it++) {
        float G[9];
        for (int i = 0; i < 3; i++) {
            for (int j = 0; j < 3; j++) {
                float s = X[0 * 3 + i] * X[0 * 3 + j]
                        + X[1 * 3 + i] * X[1 * 3 + j]
                        + X[2 * 3 + i] * X[2 * 3 + j];
                G[i * 3 + j] = (i == j ? 3.0f : 0.0f) - s;
            }
        }
        float Xn[9];
        for (int i = 0; i < 3; i++) {
            for (int j = 0; j < 3; j++) {
                float s = X[i * 3 + 0] * G[0 * 3 + j]
                        + X[i * 3 + 1] * G[1 * 3 + j]
                        + X[i * 3 + 2] * G[2 * 3 + j];
                Xn[i * 3 + j] = 0.5f * s;
            }
        }
        for (int k = 0; k < 9; k++) X[k] = Xn[k];
    }
    for (int k = 0; k < 9; k++) out[k] = X[k];
}

inline void rodrigues_rot(float3 axis, float angle, thread float R[9]) {
    float c = cos(angle);
    float s = sin(angle);
    float t = 1.0f - c;
    float x = axis.x, y = axis.y, z = axis.z;
    R[0] = t * x * x + c;     R[1] = t * x * y - s * z; R[2] = t * x * z + s * y;
    R[3] = t * x * y + s * z; R[4] = t * y * y + c;     R[5] = t * y * z - s * x;
    R[6] = t * x * z - s * y; R[7] = t * y * z + s * x; R[8] = t * z * z + c;
}

kernel void d4_a4_sync_step(
    device const float* rots_in  [[buffer(0)]],
    device float*       rots_out [[buffer(1)]],
    constant A4SyncParams& p     [[buffer(2)]],
    uint gid [[thread_position_in_grid]]
) {
    if (gid >= p.n_sites) return;
    uint base_off = gid * 9u;
    float Rx[9];
    for (int k = 0; k < 9; k++) Rx[k] = rots_in[base_off + uint(k)];

    if (p.disable_sync != 0u) {
        for (int k = 0; k < 9; k++) rots_out[base_off + uint(k)] = Rx[k];
        return;
    }

    int L = int(p.side_l);
    int4 c = idx_to_coords(gid, L);
    float nbr_acc[9] = {0, 0, 0, 0, 0, 0, 0, 0, 0};
    for (int m = 0; m < 12; m++) {
        int4 r = D4_POS_ROOTS[m];
        uint n1 = coords_to_idx(c + r, L) * 9u;
        uint n2 = coords_to_idx(c - r, L) * 9u;
        for (int k = 0; k < 9; k++) {
            nbr_acc[k] += rots_in[n1 + uint(k)] + rots_in[n2 + uint(k)];
        }
    }

    // Per-site asynchronous clock-jitter coupling modulation when sigma_jitter > 0
    float alpha_eff = p.alpha;
    if (p.sigma_jitter > 0.0f) {
        float u_a = deterministic_unit_signed(gid, p.step_idx, 101u);
        alpha_eff = clamp(p.alpha * (1.0f + 0.4f * p.sigma_jitter * u_a), 0.1f, 0.9f);
    }
    float w_self = 1.0f - alpha_eff;
    float w_nbr = alpha_eff * (1.0f / 24.0f);

    float M[9];
    for (int k = 0; k < 9; k++) {
        M[k] = w_self * Rx[k] + w_nbr * nbr_acc[k];
    }

    float R_proj[9];
    polar_so3_newton_schulz(M, Rx, R_proj);

    if (p.sigma_jitter > 0.0f) {
        float ux = deterministic_unit_signed(gid, p.step_idx, 203u);
        float uy = deterministic_unit_signed(gid, p.step_idx, 307u);
        float uz = deterministic_unit_signed(gid, p.step_idx, 409u);
        float3 ax = float3(ux, uy, uz);
        float an = length(ax);
        ax = (an > 1e-6f) ? (ax / an) : float3(1.0f, 0.0f, 0.0f);
        float angle = 0.25f * p.sigma_jitter * deterministic_unit_signed(gid, p.step_idx, 503u);
        float J[9];
        rodrigues_rot(ax, angle, J);
        float R_jit[9];
        for (int i = 0; i < 3; i++) {
            for (int j = 0; j < 3; j++) {
                R_jit[i * 3 + j] = J[i * 3 + 0] * R_proj[0 * 3 + j]
                                 + J[i * 3 + 1] * R_proj[1 * 3 + j]
                                 + J[i * 3 + 2] * R_proj[2 * 3 + j];
            }
        }
        for (int k = 0; k < 9; k++) rots_out[base_off + uint(k)] = R_jit[k];
    } else {
        for (int k = 0; k < 9; k++) rots_out[base_off + uint(k)] = R_proj[k];
    }
}

inline float4 so3_to_quat_f32(thread const float r[9]) {
    float tr = r[0] + r[4] + r[8];
    float4 q;
    if (tr > 0.0f) {
        float s = 2.0f * sqrt(max(tr + 1.0f, 1e-12f));
        q = float4(0.25f * s, (r[7] - r[5]) / s, (r[2] - r[6]) / s, (r[3] - r[1]) / s);
    } else if (r[0] > r[4] && r[0] > r[8]) {
        float s = 2.0f * sqrt(max(1.0f + r[0] - r[4] - r[8], 1e-12f));
        q = float4((r[7] - r[5]) / s, 0.25f * s, (r[1] + r[3]) / s, (r[2] + r[6]) / s);
    } else if (r[4] > r[8]) {
        float s = 2.0f * sqrt(max(1.0f + r[4] - r[0] - r[8], 1e-12f));
        q = float4((r[2] - r[6]) / s, (r[1] + r[3]) / s, 0.25f * s, (r[5] + r[7]) / s);
    } else {
        float s = 2.0f * sqrt(max(1.0f + r[8] - r[0] - r[4], 1e-12f));
        q = float4((r[3] - r[1]) / s, (r[2] + r[6]) / s, (r[5] + r[7]) / s, 0.25f * s);
    }
    return q * rsqrt(max(dot(q, q), 1e-12f));
}

inline float4 quat_mul_f32(float4 p, float4 q) {
    return float4(
        p.x * q.x - p.y * q.y - p.z * q.z - p.w * q.w,
        p.x * q.y + p.y * q.x + p.z * q.w - p.w * q.z,
        p.x * q.z - p.y * q.w + p.z * q.x + p.w * q.y,
        p.x * q.w + p.y * q.z - p.z * q.y + p.w * q.x
    );
}

kernel void d4_a4_quad_accum(
    device const float* rots_in   [[buffer(0)]],
    device float*       site_quad [[buffer(1)]],
    constant A4SyncParams& p      [[buffer(2)]],
    uint gid [[thread_position_in_grid]]
) {
    if (gid >= p.n_sites) return;
    uint r_off = gid * 9u;
    float R[9];
    for (int k = 0; k < 9; k++) R[k] = rots_in[r_off + uint(k)];

    float4 qx = so3_to_quat_f32(R);
    float4 q = quat_mul_f32(qx, A4_QUATS[p.cycle_idx % 12u]);
    float a = q.x, b = q.y, c = q.z, d = q.w;

    float Lmat[16] = {
        a, -b, -c, -d,
        b,  a, -d,  c,
        c,  d,  a, -b,
        d, -c,  b,  a
    };
    // BARE_QUAD_Q0 = [[0.5, 0.5, 0, 0], [0.5, 0.5, 0, 0], [0, 0, -0.5, 0], [0, 0, 0, -0.5]]
    float tmp[16];
    for (int i = 0; i < 4; i++) {
        float l0 = Lmat[i * 4 + 0];
        float l1 = Lmat[i * 4 + 1];
        float l2 = Lmat[i * 4 + 2];
        float l3 = Lmat[i * 4 + 3];
        tmp[i * 4 + 0] = 0.5f * (l0 + l1);
        tmp[i * 4 + 1] = 0.5f * (l0 + l1);
        tmp[i * 4 + 2] = -0.5f * l2;
        tmp[i * 4 + 3] = -0.5f * l3;
    }

    float w = 1.0f;
    if (p.sigma_jitter > 0.0f) {
        float u = deterministic_unit_signed(gid, p.step_idx, 709u);
        w = 1.0f + 1.7320508f * p.sigma_jitter * u;
    }

    uint q_off = gid * 16u;
    for (int i = 0; i < 4; i++) {
        for (int j = 0; j < 4; j++) {
            float s = tmp[i * 4 + 0] * Lmat[j * 4 + 0]
                    + tmp[i * 4 + 1] * Lmat[j * 4 + 1]
                    + tmp[i * 4 + 2] * Lmat[j * 4 + 2]
                    + tmp[i * 4 + 3] * Lmat[j * 4 + 3];
            site_quad[q_off + uint(i * 4 + j)] += w * s;
        }
    }
}

// Direct 24-neighbor Sym^2_0(R^4) damped Lyapunov contraction kernel:
// Q'_x = (1 - gamma) * Q_x - gamma * (1/24) * sum_{y in N(x)} Q_y
// Minimizes Phi(Q) = (1/2) sum_x ||Q_x||_F^2 + (1/2) sum_x <Q_x, m_x>
kernel void d4_sym2_lyapunov_step(
    device const float* q_in  [[buffer(0)]],
    device float*       q_out [[buffer(1)]],
    constant A4SyncParams& p  [[buffer(2)]],
    uint gid [[thread_position_in_grid]]
) {
    if (gid >= p.n_sites) return;
    int L = int(p.side_l);
    int4 c = idx_to_coords(gid, L);
    float nbr_acc[9] = {0, 0, 0, 0, 0, 0, 0, 0, 0};
    for (int m = 0; m < 12; m++) {
        int4 r = D4_POS_ROOTS[m];
        uint n1 = coords_to_idx(c + r, L) * 9u;
        uint n2 = coords_to_idx(c - r, L) * 9u;
        for (int k = 0; k < 9; k++) {
            nbr_acc[k] += q_in[n1 + uint(k)] + q_in[n2 + uint(k)];
        }
    }
    uint base_off = gid * 9u;
    float g = p.gamma_sym2;
    float inv24 = 1.0f / 24.0f;
    for (int k = 0; k < 9; k++) {
        float qx = q_in[base_off + uint(k)];
        float mx = nbr_acc[k] * inv24;
        q_out[base_off + uint(k)] = (1.0f - g) * qx - g * mx;
    }
}
