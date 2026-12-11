use std::collections::{HashMap, HashSet, VecDeque};
use std::thread;

pub const D4_POS_ROOTS: [[i32; 4]; 12] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
];

pub fn d4_roots() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    for i in 0..12 {
        out[i] = D4_POS_ROOTS[i];
        out[i + 12] = [
            -D4_POS_ROOTS[i][0],
            -D4_POS_ROOTS[i][1],
            -D4_POS_ROOTS[i][2],
            -D4_POS_ROOTS[i][3],
        ];
    }
    out
}

#[inline]
pub fn dot4(u: [i32; 4], v: [i32; 4]) -> i32 {
    base::d4::dot4_i32(u, v)
}

#[inline]
pub fn x_to_d4_basis(x: [i32; 4]) -> [i32; 4] {
    let [x0, x1, x2, x3] = x;
    let n3 = x3;
    let n2 = x2 - x3;
    let n0 = (x0 + x1 - x2 + x3) / 2;
    let n1 = (x0 - x1 + x2 - x3) / 2;
    [n0, n1, n2, n3]
}

#[inline]
pub fn d4_basis_to_x(n: [i32; 4]) -> [i32; 4] {
    let [n0, n1, n2, n3] = n;
    [n0 + n1, n0 - n1 + n2, n2 + n3, n3]
}

#[inline]
pub fn mod3_i32(x: i32) -> u8 {
    x.rem_euclid(3) as u8
}

#[inline]
pub fn mod_pos(x: i32, m: usize) -> usize {
    x.rem_euclid(m as i32) as usize
}

// Deterministic SplitMix64 RNG (zero external crates)
#[derive(Clone)]
pub struct DetRng {
    state: u64,
}

impl DetRng {
    pub fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    pub fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e3779b97f4a7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
        z ^ (z >> 31)
    }

    #[inline]
    pub fn next_unit(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }

    /// Sample a uniform non-identity 1-qutrit Pauli (x, z) in GF(3)^2 \ {(0,0)} (8 choices).
    #[inline]
    pub fn sample_pauli1(&mut self) -> (u8, u8) {
        let idx = (self.next_u64() % 8) as u8 + 1;
        (idx % 3, idx / 3)
    }

    /// Sample a uniform non-identity 2-qutrit Pauli (x0, z0, x1, z1) in GF(3)^4 \ {0} (80 choices).
    #[inline]
    pub fn sample_pauli2(&mut self) -> (u8, u8, u8, u8) {
        let mut idx = (self.next_u64() % 80) as u8 + 1;
        let x0 = idx % 3;
        idx /= 3;
        let z0 = idx % 3;
        idx /= 3;
        let x1 = idx % 3;
        let z1 = idx / 3;
        (x0, z0, x1, z1)
    }

    /// Sample uniform nonzero trit in {1, 2}.
    #[inline]
    pub fn sample_trit_nz(&mut self) -> u8 {
        if (self.next_u64() & 1) == 0 { 1 } else { 2 }
    }
}

pub fn wilson_ci95(k: usize, n: usize) -> [f64; 2] {
    if n == 0 {
        return [0.0, 1.0];
    }
    let z = 1.959963984540054_f64;
    let z2 = z * z;
    let nf = n as f64;
    let phat = (k as f64) / nf;
    let denom = 1.0 + z2 / nf;
    let center = (phat + z2 / (2.0 * nf)) / denom;
    let half = (z * ((phat * (1.0 - phat) + z2 / (4.0 * nf)) / nf).sqrt()) / denom;
    [(center - half).max(0.0), (center + half).min(1.0)]
}

/// Generic oriented regular graph meta-check `M` where every edge `e` goes `edge_u[e] -> edge_v[e]`
/// with `M[u, e] = 2 (-1)` and `M[v, e] = 1 (+1)`. Covers BOTH `M_X = d_1` (deg=24) and
/// coherently oriented `M_Z = d_4^T` (deg=16)!
pub struct GraphMetaCheck {
    pub n_verts: usize,
    pub n_edges: usize,
    pub deg: usize,
    pub edge_u: Vec<usize>,
    pub edge_v: Vec<usize>,
    pub edge_slot_u: Vec<usize>,
    pub edge_slot_v: Vec<usize>,
    pub v_adj_edge: Vec<usize>, // deg * n_verts
    pub v_adj_vert: Vec<usize>, // deg * n_verts
    pub v_adj_sign: Vec<u8>,    // deg * n_verts: 2 if outgoing (u->v), 1 if incoming (v<-u)
    pub v_dist: Vec<u8>,        // n_verts * n_verts
    pub v_next_slot: Vec<i8>,   // n_verts * n_verts
}

impl GraphMetaCheck {
    pub fn build(n_verts: usize, deg: usize, edges: &[(usize, usize)]) -> Self {
        let n_edges = edges.len();
        let mut edge_u = vec![0usize; n_edges];
        let mut edge_v = vec![0usize; n_edges];
        let mut edge_slot_u = vec![0usize; n_edges];
        let mut edge_slot_v = vec![0usize; n_edges];
        let mut v_adj_edge = vec![usize::MAX; deg * n_verts];
        let mut v_adj_vert = vec![usize::MAX; deg * n_verts];
        let mut v_adj_sign = vec![0u8; deg * n_verts];
        let mut v_deg = vec![0usize; n_verts];

        for (eid, &(u, v)) in edges.iter().enumerate() {
            edge_u[eid] = u;
            edge_v[eid] = v;
            let su = v_deg[u];
            v_deg[u] += 1;
            let sv = v_deg[v];
            v_deg[v] += 1;
            assert!(su < deg && sv < deg, "GraphMetaCheck degree overflow");
            edge_slot_u[eid] = su;
            edge_slot_v[eid] = sv;
            v_adj_edge[u * deg + su] = eid;
            v_adj_vert[u * deg + su] = v;
            v_adj_sign[u * deg + su] = 2; // outgoing: M[u, e] = -1 = 2 mod 3
            v_adj_edge[v * deg + sv] = eid;
            v_adj_vert[v * deg + sv] = u;
            v_adj_sign[v * deg + sv] = 1; // incoming: M[v, e] = +1
        }
        for u in 0..n_verts {
            assert_eq!(v_deg[u], deg, "GraphMetaCheck must be regular");
        }

        let mut v_dist = vec![255u8; n_verts * n_verts];
        let mut v_next_slot = vec![-1i8; n_verts * n_verts];
        let mut q = VecDeque::with_capacity(n_verts);
        for dst in 0..n_verts {
            v_dist[dst * n_verts + dst] = 0;
            q.clear();
            q.push_back(dst);
            while let Some(cur) = q.pop_front() {
                let d_cur = v_dist[cur * n_verts + dst];
                for s in 0..deg {
                    let prev = v_adj_vert[cur * deg + s];
                    if v_dist[prev * n_verts + dst] == 255 {
                        v_dist[prev * n_verts + dst] = d_cur + 1;
                        // Find slot at prev pointing to cur
                        let mut back_s = -1i8;
                        for ps in 0..deg {
                            if v_adj_vert[prev * deg + ps] == cur {
                                back_s = ps as i8;
                                break;
                            }
                        }
                        v_next_slot[prev * n_verts + dst] = back_s;
                        q.push_back(prev);
                    }
                }
            }
        }

        Self {
            n_verts,
            n_edges,
            deg,
            edge_u,
            edge_v,
            edge_slot_u,
            edge_slot_v,
            v_adj_edge,
            v_adj_vert,
            v_adj_sign,
            v_dist,
            v_next_slot,
        }
    }

    pub fn apply(&self, s: &[u8], out_sigma: &mut [u8]) {
        out_sigma.fill(0);
        for e in 0..self.n_edges {
            let se = s[e];
            if se != 0 {
                let u = self.edge_u[e];
                let v = self.edge_v[e];
                out_sigma[v] = (out_sigma[v] + se) % 3;
                out_sigma[u] = (out_sigma[u] + 2 * se) % 3;
            }
        }
    }
}

pub struct BpScratch {
    prior0: Vec<f64>,
    prior1: Vec<f64>,
    prior2: Vec<f64>,
    v2e0: Vec<f64>,
    v2e1: Vec<f64>,
    v2e2: Vec<f64>,
    e2u0: Vec<f64>,
    e2u1: Vec<f64>,
    e2u2: Vec<f64>,
    e2v0: Vec<f64>,
    e2v1: Vec<f64>,
    e2v2: Vec<f64>,
    pref0: Vec<f64>,
    pref1: Vec<f64>,
    pref2: Vec<f64>,
    suff0: Vec<f64>,
    suff1: Vec<f64>,
    suff2: Vec<f64>,
    post_err: Vec<f64>,
    post_val: Vec<u8>,
}

impl BpScratch {
    pub fn new(g: &GraphMetaCheck) -> Self {
        Self {
            prior0: vec![0.0; g.n_edges],
            prior1: vec![0.0; g.n_edges],
            prior2: vec![0.0; g.n_edges],
            v2e0: vec![0.0; g.deg * g.n_verts],
            v2e1: vec![0.0; g.deg * g.n_verts],
            v2e2: vec![0.0; g.deg * g.n_verts],
            e2u0: vec![0.0; g.n_edges],
            e2u1: vec![0.0; g.n_edges],
            e2u2: vec![0.0; g.n_edges],
            e2v0: vec![0.0; g.n_edges],
            e2v1: vec![0.0; g.n_edges],
            e2v2: vec![0.0; g.n_edges],
            pref0: vec![0.0; g.deg + 1],
            pref1: vec![0.0; g.deg + 1],
            pref2: vec![0.0; g.deg + 1],
            suff0: vec![0.0; g.deg + 1],
            suff1: vec![0.0; g.deg + 1],
            suff2: vec![0.0; g.deg + 1],
            post_err: vec![0.0; g.n_edges],
            post_val: vec![0u8; g.n_edges],
        }
    }
}

/// Syndrome-informed GF(3) damped sum-product BP + BP-guided peeling + geodesic charge-annihilation OSD
/// on ANY regular oriented graph meta-check (`M_X` or `M_Z`). Guarantees `M m_hat = sigma (mod 3)`.
pub fn decode_graph_metacheck_bposd(
    g: &GraphMetaCheck,
    s_obs: &[u8],
    sigma_in: &[u8],
    p_true_syndrome_nz: f64,
    p_meas_eff: f64,
    ws: &mut BpScratch,
    m_hat: &mut [u8],
) {
    m_hat.fill(0);
    let mut sigma = sigma_in.to_vec();
    let mut active_cnt = 0usize;
    for &sv in &sigma {
        if sv != 0 {
            active_cnt += 1;
        }
    }
    if active_cnt == 0 {
        return;
    }

    let p_s0 = (1.0 - p_true_syndrome_nz).clamp(0.05, 0.999999);
    let p_s1 = (1.0 - p_s0) * 0.5;
    let p_m = p_meas_eff.clamp(1e-6, 0.45);
    let p_m0 = 1.0 - p_m;
    let p_m1 = p_m * 0.5;

    for e in 0..g.n_edges {
        let y = s_obs[e];
        let w0 = p_m0 * if y == 0 { p_s0 } else { p_s1 };
        let w1 = p_m1 * if y == 1 { p_s0 } else { p_s1 };
        let w2 = p_m1 * if y == 2 { p_s0 } else { p_s1 };
        let s = w0 + w1 + w2 + 1e-30;
        let pr0 = w0 / s;
        let pr1 = w1 / s;
        let pr2 = w2 / s;
        ws.prior0[e] = pr0;
        ws.prior1[e] = pr1;
        ws.prior2[e] = pr2;
        ws.e2u0[e] = pr0;
        ws.e2u1[e] = pr1;
        ws.e2u2[e] = pr2;
        ws.e2v0[e] = pr0;
        ws.e2v1[e] = pr1;
        ws.e2v2[e] = pr2;
    }

    let deg = g.deg;
    for _iter in 0..6 {
        for v in 0..g.n_verts {
            let base = deg * v;
            ws.pref0[0] = 1.0;
            ws.pref1[0] = 0.0;
            ws.pref2[0] = 0.0;
            for k in 0..deg {
                let e = g.v_adj_edge[base + k];
                let sgn = g.v_adj_sign[base + k];
                let (q0, q1r, q2r) = if sgn == 2 {
                    (ws.e2u0[e], ws.e2u1[e], ws.e2u2[e])
                } else {
                    (ws.e2v0[e], ws.e2v1[e], ws.e2v2[e])
                };
                let (c1, c2) = if sgn == 1 { (q1r, q2r) } else { (q2r, q1r) };
                let (a0, a1, a2) = (ws.pref0[k], ws.pref1[k], ws.pref2[k]);
                ws.pref0[k + 1] = a0 * q0 + a1 * c2 + a2 * c1;
                ws.pref1[k + 1] = a0 * c1 + a1 * q0 + a2 * c2;
                ws.pref2[k + 1] = a0 * c2 + a1 * c1 + a2 * q0;
            }
            ws.suff0[deg] = 1.0;
            ws.suff1[deg] = 0.0;
            ws.suff2[deg] = 0.0;
            for k in (0..deg).rev() {
                let e = g.v_adj_edge[base + k];
                let sgn = g.v_adj_sign[base + k];
                let (q0, q1r, q2r) = if sgn == 2 {
                    (ws.e2u0[e], ws.e2u1[e], ws.e2u2[e])
                } else {
                    (ws.e2v0[e], ws.e2v1[e], ws.e2v2[e])
                };
                let (c1, c2) = if sgn == 1 { (q1r, q2r) } else { (q2r, q1r) };
                let (b0, b1, b2) = (ws.suff0[k + 1], ws.suff1[k + 1], ws.suff2[k + 1]);
                ws.suff0[k] = b0 * q0 + b1 * c2 + b2 * c1;
                ws.suff1[k] = b0 * c1 + b1 * q0 + b2 * c2;
                ws.suff2[k] = b0 * c2 + b1 * c1 + b2 * q0;
            }
            let target = sigma[v] as usize;
            for k in 0..deg {
                let sgn = g.v_adj_sign[base + k] as usize;
                let o0 = ws.pref0[k] * ws.suff0[k + 1]
                    + ws.pref1[k] * ws.suff2[k + 1]
                    + ws.pref2[k] * ws.suff1[k + 1];
                let o1 = ws.pref0[k] * ws.suff1[k + 1]
                    + ws.pref1[k] * ws.suff0[k + 1]
                    + ws.pref2[k] * ws.suff2[k + 1];
                let o2 = ws.pref0[k] * ws.suff2[k + 1]
                    + ws.pref1[k] * ws.suff1[k + 1]
                    + ws.pref2[k] * ws.suff0[k + 1];
                let other = [o0, o1, o2];
                let m0 = other[target];
                let m1 = other[(target + 3 - sgn) % 3];
                let m2 = other[(target + 6 - 2 * sgn) % 3];
                let norm = m0 + m1 + m2 + 1e-30;
                ws.v2e0[base + k] = m0 / norm;
                ws.v2e1[base + k] = m1 / norm;
                ws.v2e2[base + k] = m2 / norm;
            }
        }
        for e in 0..g.n_edges {
            let u_idx = deg * g.edge_u[e] + g.edge_slot_u[e];
            let v_idx = deg * g.edge_v[e] + g.edge_slot_v[e];
            let nu0 = ws.prior0[e] * ws.v2e0[v_idx];
            let nu1 = ws.prior1[e] * ws.v2e1[v_idx];
            let nu2 = ws.prior2[e] * ws.v2e2[v_idx];
            let su = nu0 + nu1 + nu2 + 1e-30;
            ws.e2u0[e] = 0.3 * ws.e2u0[e] + 0.7 * (nu0 / su);
            ws.e2u1[e] = 0.3 * ws.e2u1[e] + 0.7 * (nu1 / su);
            ws.e2u2[e] = 0.3 * ws.e2u2[e] + 0.7 * (nu2 / su);

            let nv0 = ws.prior0[e] * ws.v2e0[u_idx];
            let nv1 = ws.prior1[e] * ws.v2e1[u_idx];
            let nv2 = ws.prior2[e] * ws.v2e2[u_idx];
            let sv = nv0 + nv1 + nv2 + 1e-30;
            ws.e2v0[e] = 0.3 * ws.e2v0[e] + 0.7 * (nv0 / sv);
            ws.e2v1[e] = 0.3 * ws.e2v1[e] + 0.7 * (nv1 / sv);
            ws.e2v2[e] = 0.3 * ws.e2v2[e] + 0.7 * (nv2 / sv);
        }
    }

    let mut cand_edges = Vec::new();
    for e in 0..g.n_edges {
        let u_idx = deg * g.edge_u[e] + g.edge_slot_u[e];
        let v_idx = deg * g.edge_v[e] + g.edge_slot_v[e];
        let b0 = ws.prior0[e] * ws.v2e0[u_idx] * ws.v2e0[v_idx];
        let b1 = ws.prior1[e] * ws.v2e1[u_idx] * ws.v2e1[v_idx];
        let b2 = ws.prior2[e] * ws.v2e2[u_idx] * ws.v2e2[v_idx];
        let norm = b0 + b1 + b2 + 1e-30;
        let p1 = b1 / norm;
        let p2 = b2 / norm;
        if p1 >= p2 {
            ws.post_err[e] = p1;
            ws.post_val[e] = 1;
        } else {
            ws.post_err[e] = p2;
            ws.post_val[e] = 2;
        }
        if ws.post_err[e] > 0.1 {
            cand_edges.push(e);
        }
    }

    cand_edges.sort_by(|&a, &b| {
        ws.post_err[b]
            .partial_cmp(&ws.post_err[a])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    for e in cand_edges {
        let u = g.edge_u[e];
        let v = g.edge_v[e];
        if sigma[u] == 0 && sigma[v] == 0 {
            continue;
        }
        let val = ws.post_val[e];
        let nu = (sigma[u] + val) % 3;
        let nv = (sigma[v] + 2 * val) % 3;
        let before = (sigma[u] != 0) as u8 + (sigma[v] != 0) as u8;
        let after = (nu != 0) as u8 + (nv != 0) as u8;
        if after < before {
            m_hat[e] = (m_hat[e] + val) % 3;
            sigma[u] = nu;
            sigma[v] = nv;
        }
    }

    let mut active: Vec<usize> = (0..g.n_verts).filter(|&v| sigma[v] != 0).collect();
    while active.len() >= 2 {
        let mut best_i = 0usize;
        let mut best_j = 1usize;
        let mut best_score = f64::INFINITY;
        for i in 0..active.len() {
            let u = active[i];
            let su = sigma[u];
            for j in (i + 1)..active.len() {
                let v = active[j];
                let d = g.v_dist[u * g.n_verts + v] as f64;
                let opp = (su + sigma[v]) % 3 == 0;
                let mut bonus = 0.0;
                if d == 1.0 {
                    for s in 0..deg {
                        if g.v_adj_vert[u * deg + s] == v && s_obs[g.v_adj_edge[u * deg + s]] != 0 {
                            bonus = 0.6;
                            break;
                        }
                    }
                }
                let sc = if opp { d } else { d + 0.5 } - bonus;
                if sc < best_score {
                    best_score = sc;
                    best_i = i;
                    best_j = j;
                }
            }
        }
        let u = active[best_i];
        let v = active[best_j];
        let q = sigma[u];
        let mut cur = u;
        while cur != v {
            let mut chosen_s: Option<usize> = None;
            if g.v_dist[cur * g.n_verts + v] == 1 {
                let mut best_bp = -1.0_f64;
                for s in 0..deg {
                    if g.v_adj_vert[cur * deg + s] == v {
                        let eid = g.v_adj_edge[cur * deg + s];
                        let sc = ws.post_err[eid] + if s_obs[eid] != 0 { 1.0 } else { 0.0 };
                        if sc > best_bp {
                            best_bp = sc;
                            chosen_s = Some(s);
                        }
                    }
                }
            }
            let sl = chosen_s.unwrap_or_else(|| g.v_next_slot[cur * g.n_verts + v] as usize);
            let eid = g.v_adj_edge[cur * deg + sl];
            let nxt = g.v_adj_vert[cur * deg + sl];
            let sgn = g.v_adj_sign[cur * deg + sl];
            // M[cur, eid] = sgn (2 if cur->nxt, 1 if nxt->cur).
            // We want delta * M[cur, eid] == q (mod 3) so subtracting delta removes q from sigma[cur]:
            //Wait: sigma_new[u] = sigma[u] - delta * M[u, e] = sigma[u] + (3 - delta) * M[u, e].
            // Wait: in apply(), edge u->v has M[u]=-1(2), M[v]=+1(1).
            // Adding delta to m_hat[eid] adds (-delta) at u and (+delta) at v to M*m_hat.
            // So to match sigma[cur] = q (which we want M*m_hat to match, i.e., subtract from residual sigma):
            //   if sgn == 2 (cur == edge_u): M*m_hat gets (-delta) at cur, so we need -delta == q => delta = (3 - q) % 3!
            //   if sgn == 1 (cur == edge_v): M*m_hat gets (+delta) at cur, so we need +delta == q => delta = q!
            let delta = if sgn == 2 { (3 - q) % 3 } else { q };
            m_hat[eid] = (m_hat[eid] + delta) % 3;
            cur = nxt;
        }
        sigma[u] = (sigma[u] + 3 - q) % 3;
        sigma[v] = (sigma[v] + q) % 3;
        active.remove(best_j);
        active.remove(best_i);
        if sigma[v] != 0 {
            active.push(v);
        }
    }
}

/// Generic single-shot triangle Peierls + 2-face diamond contraction decoder over GF(3).
/// Works identically for primal X-sector (`face_edges`, `face_signs`) and dual Z-sector (`face_tets`, `face_tet_signs`).
pub fn decode_triangles_peierls(
    n_checks: usize,
    n_faces: usize,
    face_checks: &[[usize; 3]],
    face_signs: &[[u8; 3]],
    check_to_faces: &[Vec<(usize, u8)>],
    l_side: usize,
    s_in: &[u8],
    e_hat: &mut [u8],
) {
    e_hat.fill(0);
    let mut s = s_in.to_vec();
    let max_passes = 2 * l_side + 6;
    for _pass in 0..max_passes {
        let mut changed = 0usize;
        for f in 0..n_faces {
            let [e0, e1, e2] = face_checks[f];
            let s0 = s[e0];
            let s1 = s[e1];
            let s2 = s[e2];
            let v0 = (s0 != 0) as u8 + (s1 != 0) as u8 + (s2 != 0) as u8;
            if v0 < 2 {
                continue;
            }
            let [c0, c1, c2] = face_signs[f];
            let n01 = (s0 + 2 * c0) % 3;
            let n11 = (s1 + 2 * c1) % 3;
            let n21 = (s2 + 2 * c2) % 3;
            let v1 = (n01 != 0) as u8 + (n11 != 0) as u8 + (n21 != 0) as u8;
            let n02 = (s0 + c0) % 3;
            let n12 = (s1 + c1) % 3;
            let n22 = (s2 + c2) % 3;
            let v2 = (n02 != 0) as u8 + (n12 != 0) as u8 + (n22 != 0) as u8;
            if v1 < v0 && v1 <= v2 {
                e_hat[f] = (e_hat[f] + 1) % 3;
                s[e0] = n01;
                s[e1] = n11;
                s[e2] = n21;
                changed += 1;
            } else if v2 < v0 {
                e_hat[f] = (e_hat[f] + 2) % 3;
                s[e0] = n02;
                s[e1] = n12;
                s[e2] = n22;
                changed += 1;
            }
        }
        if changed == 0 {
            break;
        }
    }

    let rem: usize = s.iter().filter(|&&x| x != 0).count();
    if rem > 0 && rem <= 64 {
        for _pass in 0..3 {
            let mut improved = false;
            for e in 0..n_checks {
                if s[e] == 0 {
                    continue;
                }
                let mut done = false;
                for &(f1, s1) in &check_to_faces[e] {
                    let delta1 = (s[e] * s1) % 3;
                    let [a0, a1, a2] = face_checks[f1];
                    let [c0, c1, c2] = face_signs[f1];
                    let (old0, old1, old2) = (s[a0], s[a1], s[a2]);
                    let mul = (3 - delta1) % 3;
                    s[a0] = (old0 + mul * c0) % 3;
                    s[a1] = (old1 + mul * c1) % 3;
                    s[a2] = (old2 + mul * c2) % 3;
                    let before1 = (old0 != 0) as i32 + (old1 != 0) as i32 + (old2 != 0) as i32;
                    let after1 = (s[a0] != 0) as i32 + (s[a1] != 0) as i32 + (s[a2] != 0) as i32;
                    let step1_delta = after1 - before1;

                    let mut best_f2: Option<usize> = None;
                    let mut best_d2 = 0u8;
                    let mut best_net = 0i32;
                    for ae in [a0, a1, a2] {
                        if s[ae] == 0 {
                            continue;
                        }
                        for &(f2, _) in &check_to_faces[ae] {
                            if f2 == f1 {
                                continue;
                            }
                            let [b0, b1, b2] = face_checks[f2];
                            let vb0 = (s[b0] != 0) as i32 + (s[b1] != 0) as i32 + (s[b2] != 0) as i32;
                            if vb0 < 2 {
                                continue;
                            }
                            let [d0, d1, d2] = face_signs[f2];
                            for cand_d in [1u8, 2u8] {
                                let m2 = (3 - cand_d) % 3;
                                let nb0 = (s[b0] + m2 * d0) % 3;
                                let nb1 = (s[b1] + m2 * d1) % 3;
                                let nb2 = (s[b2] + m2 * d2) % 3;
                                let vb1 =
                                    (nb0 != 0) as i32 + (nb1 != 0) as i32 + (nb2 != 0) as i32;
                                let net = step1_delta + (vb1 - vb0);
                                if net < best_net {
                                    best_net = net;
                                    best_f2 = Some(f2);
                                    best_d2 = cand_d;
                                }
                            }
                        }
                    }
                    if let Some(f2) = best_f2 {
                        e_hat[f1] = (e_hat[f1] + delta1) % 3;
                        e_hat[f2] = (e_hat[f2] + best_d2) % 3;
                        let m2 = (3 - best_d2) % 3;
                        for j in 0..3 {
                            let ed = face_checks[f2][j];
                            s[ed] = (s[ed] + m2 * face_signs[f2][j]) % 3;
                        }
                        improved = true;
                        done = true;
                        break;
                    } else {
                        s[a0] = old0;
                        s[a1] = old1;
                        s[a2] = old2;
                    }
                }
                if done {
                    break;
                }
            }
            if !improved {
                break;
            }
        }
    }
}

fn signed_tri_hit_2d(
    qx: f64,
    qy: f64,
    ax: f64,
    ay: f64,
    bx: f64,
    by: f64,
    cx: f64,
    cy: f64,
) -> i32 {
    let area2 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if area2.abs() < 1e-9 {
        return 0;
    }
    let c1 = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax);
    let c2 = (cx - bx) * (qy - by) - (cy - by) * (qx - bx);
    let c3 = (ax - cx) * (qy - cy) - (ay - cy) * (qx - cx);
    if area2 > 0.0 {
        if c1 > 0.0 && c2 > 0.0 && c3 > 0.0 { 1 } else { 0 }
    } else if c1 < 0.0 && c2 < 0.0 && c3 < 0.0 {
        -1
    } else {
        0
    }
}

/// Exact GF(3) solver for small linear system `A x = b` where `A` has `n_rows` rows and `n_cols` cols.
/// Returns `Some(x)` if solvable, `None` otherwise.
pub fn solve_small_gf3_linear(
    n_rows: usize,
    n_cols: usize,
    rows: &[Vec<(usize, u8)>],
    rhs: &[u8],
) -> Option<Vec<u8>> {
    let mut mat = vec![vec![0u8; n_cols + 1]; n_rows];
    for r in 0..n_rows {
        for &(c, v) in &rows[r] {
            mat[r][c] = (mat[r][c] + v) % 3;
        }
        mat[r][n_cols] = rhs[r] % 3;
    }
    let mut piv_col = vec![None; n_rows];
    let mut r_cur = 0usize;
    for c in 0..n_cols {
        let mut found = None;
        for r in r_cur..n_rows {
            if mat[r][c] != 0 {
                found = Some(r);
                break;
            }
        }
        let Some(pr) = found else {
            continue;
        };
        mat.swap(r_cur, pr);
        let inv = mat[r_cur][c]; // 1->1, 2->2 in GF(3)
        for j in c..=n_cols {
            mat[r_cur][j] = (mat[r_cur][j] * inv) % 3;
        }
        for r in 0..n_rows {
            if r == r_cur {
                continue;
            }
            let f = mat[r][c];
            if f != 0 {
                let nf = (3 - f) % 3;
                for j in c..=n_cols {
                    mat[r][j] = (mat[r][j] + nf * mat[r_cur][j]) % 3;
                }
            }
        }
        piv_col[r_cur] = Some(c);
        r_cur += 1;
        if r_cur == n_rows {
            break;
        }
    }
    for r in r_cur..n_rows {
        if mat[r][n_cols] != 0 {
            return None;
        }
    }
    let mut x = vec![0u8; n_cols];
    for r in 0..r_cur {
        if let Some(c) = piv_col[r] {
            x[c] = mat[r][n_cols];
        }
    }
    Some(x)
}

pub struct D4Complex4D {
    pub l: usize,
    pub n_verts: usize,
    pub n_edges: usize,
    pub n_faces: usize,
    pub n_tets: usize,
    pub n_cells4: usize,

    // Primal M_X = d_1 graph (n_verts, n_edges, deg=24)
    pub mx_graph: GraphMetaCheck,
    #[allow(dead_code)]
    pub edge_disp_x: Vec<[i32; 4]>, // exact D_4 root vector edge_u -> edge_v in x-coords

    // Primal X-checks H_X = d_2 (n_edges x n_faces, uniform row weight 8, col weight 3)
    pub face_edges: Vec<[usize; 3]>,
    pub face_signs: Vec<[u8; 3]>,
    pub edge_to_faces: Vec<Vec<(usize, u8)>>, // ordered 8-gate schedule per X-check!
    pub edge_link_tets: Vec<Vec<usize>>,      // exact 12 tetrahedra in the octahedral link of each edge e!

    // Dual Z-checks H_Z = d_3^T (n_tets x n_faces, uniform row weight 4, col weight 3)
    pub tet_faces: Vec<[usize; 4]>,
    pub tet_signs: Vec<[u8; 4]>,
    pub face_tets: Vec<[usize; 3]>,
    pub face_tet_signs: Vec<[u8; 3]>,
    pub tet_to_faces: Vec<Vec<(usize, u8)>>, // ordered 4-gate schedule per Z-check!

    // Dual M_Z = d_4^T coherently oriented graph (n_cells4, n_tets, deg=16)
    pub mz_graph: GraphMetaCheck,
    pub tet_disp_2x: Vec<[i32; 4]>, // exact integer displacement in 2*x coords: tet_u -> tet_v
    pub cell4_tets: Vec<[usize; 16]>,
    pub cell4_signs: Vec<[u8; 16]>,

    // 6 dual 2-cocycles (H^2) detecting Z-error logicals in ker(H_X) \ im(H_Z^T)
    pub dual_sheets: [Vec<(usize, u8)>; 6],
    // 6 primal 2-cycles (H_2) detecting X-error logicals in ker(H_Z) \ im(H_X^T)
    pub primal_cycles: [Vec<(usize, u8)>; 6],
    pub pairing_rank_f3: usize,
    pub pairing_det_f3: u8,

    // Fast lookup for primal D_4 radial shell-peeling closer
    pub tri_lookup: Vec<i32>,
    pub opp_root: [usize; 24],
    pub root_adj: [u32; 24],
    pub v_adj_edge_root: Vec<usize>, // 24 * n_verts (by root index)
    pub v_adj_vert_root: Vec<usize>, // 24 * n_verts (by root index)
}

impl D4Complex4D {
    pub fn build(l: usize) -> Self {
        assert!(l >= 2);
        let roots = d4_roots();
        let roots_n: [[i32; 4]; 24] = std::array::from_fn(|r| x_to_d4_basis(roots[r]));
        let n_verts = l * l * l * l;

        let decode_v = |idx: usize| -> [i32; 4] {
            let n0 = idx % l;
            let t1 = (idx - n0) / l;
            let n1 = t1 % l;
            let t2 = (t1 - n1) / l;
            let n2 = t2 % l;
            let n3 = (t2 - n2) / l;
            [n0 as i32, n1 as i32, n2 as i32, n3 as i32]
        };
        let encode_v = |c0: i32, c1: i32, c2: i32, c3: i32| -> usize {
            mod_pos(c0, l) + l * (mod_pos(c1, l) + l * (mod_pos(c2, l) + l * mod_pos(c3, l)))
        };

        let n_edges = 12 * n_verts;
        let mut mx_edges = Vec::with_capacity(n_edges);
        let mut edge_disp_x = Vec::with_capacity(n_edges);
        let mut v_adj_edge_root = vec![0usize; 24 * n_verts];
        let mut v_adj_vert_root = vec![0usize; 24 * n_verts];

        for u in 0..n_verts {
            let cu = decode_v(u);
            for r in 0..12 {
                let d = roots_n[r];
                let v = encode_v(cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]);
                let eid = 12 * u + r;
                mx_edges.push((u, v));
                edge_disp_x.push(roots[r]);
                v_adj_edge_root[24 * u + r] = eid;
                v_adj_vert_root[24 * u + r] = v;
                v_adj_edge_root[24 * v + (r + 12)] = eid;
                v_adj_vert_root[24 * v + (r + 12)] = u;
            }
        }
        let mx_graph = GraphMetaCheck::build(n_verts, 24, &mx_edges);

        let mut root_map = HashMap::new();
        for r in 0..24 {
            root_map.insert(roots[r], r);
        }
        let get_edge_along_root = |u: usize, r24: usize| -> (usize, u8) {
            if r24 < 12 {
                (12 * u + r24, 1)
            } else {
                let r_pos = r24 - 12;
                let cu = decode_v(u);
                let d = roots_n[r24];
                let w = encode_v(cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]);
                (12 * w + r_pos, 2)
            }
        };

        let mut tri_pairs = Vec::new();
        for r1 in 0..24 {
            for r2 in (r1 + 1)..24 {
                if dot4(roots[r1], roots[r2]) == 1 {
                    tri_pairs.push((r1, r2));
                }
            }
        }
        let mut tet_triples = Vec::new();
        for r1 in 0..24 {
            for r2 in (r1 + 1)..24 {
                if dot4(roots[r1], roots[r2]) != 1 {
                    continue;
                }
                for r3 in (r2 + 1)..24 {
                    if dot4(roots[r1], roots[r3]) == 1 && dot4(roots[r2], roots[r3]) == 1 {
                        tet_triples.push((r1, r2, r3));
                    }
                }
            }
        }

        let tri_edge_boundary = |u: usize, r1: usize, r2: usize| -> ([usize; 3], [usize; 3], [u8; 3], [i32; 4], [i32; 4], [i32; 4]) {
            let cu = decode_v(u);
            let d1 = roots_n[r1];
            let d2 = roots_n[r2];
            let p1 = [cu[0] + d1[0], cu[1] + d1[1], cu[2] + d1[2], cu[3] + d1[3]];
            let p2 = [cu[0] + d2[0], cu[1] + d2[1], cu[2] + d2[2], cu[3] + d2[3]];
            let v1 = encode_v(p1[0], p1[1], p1[2], p1[3]);
            let r12 = root_map[&[
                roots[r2][0] - roots[r1][0],
                roots[r2][1] - roots[r1][1],
                roots[r2][2] - roots[r1][2],
                roots[r2][3] - roots[r1][3],
            ]];
            let (e01, s01) = get_edge_along_root(u, r1);
            let (e12, s12) = get_edge_along_root(v1, r12);
            let (e02, s02) = get_edge_along_root(u, r2);
            let s02_neg = if s02 == 1 { 2 } else { 1 };
            let mut key = [e01, e12, e02];
            key.sort_unstable();
            (key, [e01, e12, e02], [s01, s12, s02_neg], cu, p1, p2)
        };

        let planes: [(usize, usize); 6] = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)];
        let mut face_by_key: HashMap<[usize; 3], (usize, [usize; 3], [u8; 3])> = HashMap::new();
        let mut face_edges = Vec::with_capacity(32 * n_verts);
        let mut face_signs = Vec::with_capacity(32 * n_verts);
        let mut dual_sheets: [Vec<(usize, u8)>; 6] = std::array::from_fn(|_| Vec::new());

        for u in 0..n_verts {
            for &(r1, r2) in &tri_pairs {
                let (key, es, ss, p0, p1, p2) = tri_edge_boundary(u, r1, r2);
                if face_by_key.contains_key(&key) {
                    continue;
                }
                let fid = face_edges.len();
                face_by_key.insert(key, (fid, es, ss));
                face_edges.push(es);
                face_signs.push(ss);

                for (pi, &(a, b)) in planes.iter().enumerate() {
                    let min_a = p0[a].min(p1[a]).min(p2[a]);
                    let max_a = p0[a].max(p1[a]).max(p2[a]);
                    let min_b = p0[b].min(p1[b]).min(p2[b]);
                    let max_b = p0[b].max(p1[b]).max(p2[b]);
                    let ka_lo = min_a.div_euclid(l as i32);
                    let ka_hi = max_a.div_euclid(l as i32);
                    let kb_lo = min_b.div_euclid(l as i32);
                    let kb_hi = max_b.div_euclid(l as i32);
                    let mut signed_sum = 0i32;
                    for ka in ka_lo..=ka_hi {
                        let qx = 0.37 + (ka as f64) * (l as f64);
                        for kb in kb_lo..=kb_hi {
                            let qy = 0.61 + (kb as f64) * (l as f64);
                            signed_sum += signed_tri_hit_2d(
                                qx,
                                qy,
                                p0[a] as f64,
                                p0[b] as f64,
                                p1[a] as f64,
                                p1[b] as f64,
                                p2[a] as f64,
                                p2[b] as f64,
                            );
                        }
                    }
                    let coeff = mod3_i32(signed_sum);
                    if coeff != 0 {
                        dual_sheets[pi].push((fid, coeff));
                    }
                }
            }
        }
        let n_faces = face_edges.len();
        assert_eq!(n_faces, 32 * n_verts);

        let match_face_sign = |u: usize, r_a: usize, r_b: usize| -> (usize, u8) {
            let (key, es, ss, _, _, _) = tri_edge_boundary(u, r_a, r_b);
            let &(fid, rec_e, rec_s) = &face_by_key[&key];
            let mut stored_s = 0u8;
            for j in 0..3 {
                if rec_e[j] == es[0] {
                    stored_s = rec_s[j];
                }
            }
            (fid, if stored_s == ss[0] { 1 } else { 2 })
        };

        // Build 6 explicit primal 2-cycles in ker(d_2) spanning H_2(T^4; F_3)
        // Basis roots in x-coords: b0=(1,1,0,0), b1=(1,-1,0,0), b2=(0,1,1,0), b3=(0,0,1,1)
        let basis_x: [[i32; 4]; 4] = [
            d4_basis_to_x([1, 0, 0, 0]),
            d4_basis_to_x([0, 1, 0, 0]),
            d4_basis_to_x([0, 0, 1, 0]),
            d4_basis_to_x([0, 0, 0, 1]),
        ];
        let mut primal_cycles: [Vec<(usize, u8)>; 6] = std::array::from_fn(|_| Vec::new());
        for (pi, &(a, b)) in planes.iter().enumerate() {
            let ba = basis_x[a];
            let bb = basis_x[b];
            let dp = dot4(ba, bb);
            let mut acc = vec![0u8; n_faces];
            let mut add_oriented_tri = |v_n: [i32; 4], x_a: [i32; 4], x_b: [i32; 4], sgn: u8| {
                let u_id = encode_v(v_n[0], v_n[1], v_n[2], v_n[3]);
                let ra = root_map[&x_a];
                let rb = root_map[&x_b];
                let (fid, rel) = match_face_sign(u_id, ra, rb);
                acc[fid] = (acc[fid] + rel * sgn) % 3;
            };
            for ia in 0..(l as i32) {
                for ib in 0..(l as i32) {
                    let mut v0 = [0i32; 4];
                    v0[a] = ia;
                    v0[b] = ib;
                    if dp == 1 {
                        // Diagonal bb - ba is a root!
                        // [0, ba, bb] + [ba, ba+bb, bb] = [0, ba, bb] - [ba, bb, ba+bb]
                        add_oriented_tri(v0, ba, bb, 1);
                        let mut va = v0;
                        va[a] += 1;
                        let diag = [bb[0] - ba[0], bb[1] - ba[1], bb[2] - ba[2], bb[3] - ba[3]];
                        // Oriented triangle [va, va+bb, va+diag] has boundary (va->va+bb) + (va+bb->va+diag) - (va->va+diag)
                        // Note va+diag = v0+bb! Wait: boundary of [va, va+bb, v0+bb] is (va->vab) + (vab->vb) + (vb->va),
                        // cancelling (vb->va) against [v0, va, vb] which has (va->vb)!
                        add_oriented_tri(va, bb, diag, 1);
                    } else if dp == -1 {
                        // Diagonal ba + bb is a root!
                        // [v0, v0+ba, v0+ba+bb] + [v0, v0+ba+bb, v0+bb]
                        let diag = [ba[0] + bb[0], ba[1] + bb[1], ba[2] + bb[2], ba[3] + bb[3]];
                        add_oriented_tri(v0, ba, diag, 1);
                        add_oriented_tri(v0, diag, bb, 1);
                    } else {
                        // dp == 0: triangulate square [v0, va, vab, vb] with apex m = v0 + apex_x
                        // Find a root m with dot(m, ba)=1 and dot(m, bb)=1
                        let m_x = roots
                            .iter()
                            .copied()
                            .find(|&r| dot4(r, ba) == 1 && dot4(r, bb) == 1)
                            .expect("Must find apex root for orthogonal basis pair");
                        let m_minus_ba = [m_x[0] - ba[0], m_x[1] - ba[1], m_x[2] - ba[2], m_x[3] - ba[3]];
                        let m_minus_bb = [m_x[0] - bb[0], m_x[1] - bb[1], m_x[2] - bb[2], m_x[3] - bb[3]];
                        let mut va = v0;
                        va[a] += 1;
                        let mut vb = v0;
                        vb[b] += 1;
                        // 4 triangles around m_x:
                        // [v0, va, m] + [va, vab, m] + [vb, m, vab] + [v0, m, vb]
                        // Check signs:
                        // [v0, va, m]: +(v0->va) + (va->m) - (v0->m)
                        // [va, vab, m]: +(va->vab) + (vab->m) - (va->m)
                        // [vb, m, vab]: +(vb->m) + (m->vab) - (vb->vab) => cancels (vab->m) and gives -(vb->vab) = +(vab->vb)!
                        // [v0, m, vb]: +(v0->m) + (m->vb) - (v0->vb) => cancels (v0->m), (vb->m) and gives +(vb->v0)!
                        add_oriented_tri(v0, ba, m_x, 1);
                        add_oriented_tri(va, bb, m_minus_ba, 1);
                        add_oriented_tri(vb, m_minus_bb, ba, 1);
                        add_oriented_tri(v0, m_x, bb, 1);
                    }
                }
            }
            for f in 0..n_faces {
                if acc[f] != 0 {
                    primal_cycles[pi].push((f, acc[f]));
                }
            }
        }

        // Verify 6x6 pairing matrix P[p][q] = <primal_cycles[p], dual_sheets[q]> mod 3 has full rank 6!
        let mut pmat = [[0u8; 6]; 6];
        let mut mask = vec![0u8; n_faces];
        for q in 0..6 {
            for &(f, c) in &dual_sheets[q] {
                mask[f] = c;
            }
            for p in 0..6 {
                let mut s = 0u32;
                for &(f, c) in &primal_cycles[p] {
                    s += (c as u32) * (mask[f] as u32);
                }
                pmat[p][q] = (s % 3) as u8;
            }
            for &(f, _) in &dual_sheets[q] {
                mask[f] = 0;
            }
        }
        let (pairing_rank_f3, pairing_det_f3) = rank_and_det_6x6_f3(pmat);
        assert_eq!(pairing_rank_f3, 6, "6x6 H_2 x H^2 pairing must have rank 6 over F_3");
        assert_ne!(pairing_det_f3, 0, "6x6 H_2 x H^2 pairing det must be nonzero mod 3");

        // Build 24 * n_verts tetrahedra (Z-checks H_Z = d_3^T)
        let mut tet_by_key: HashMap<[usize; 4], (usize, [usize; 4], [u8; 4])> = HashMap::new();
        let mut tet_faces = Vec::with_capacity(24 * n_verts);
        let mut tet_signs = Vec::with_capacity(24 * n_verts);
        for u in 0..n_verts {
            let cu = decode_v(u);
            for &(r1, r2, r3) in &tet_triples {
                let d1 = roots_n[r1];
                let v1 = encode_v(cu[0] + d1[0], cu[1] + d1[1], cu[2] + d1[2], cu[3] + d1[3]);
                let r12 = root_map[&[
                    roots[r2][0] - roots[r1][0],
                    roots[r2][1] - roots[r1][1],
                    roots[r2][2] - roots[r1][2],
                    roots[r2][3] - roots[r1][3],
                ]];
                let r13 = root_map[&[
                    roots[r3][0] - roots[r1][0],
                    roots[r3][1] - roots[r1][1],
                    roots[r3][2] - roots[r1][2],
                    roots[r3][3] - roots[r1][3],
                ]];
                let (f0, m0) = match_face_sign(v1, r12, r13);
                let (f1, m1) = match_face_sign(u, r2, r3);
                let (f2, m2) = match_face_sign(u, r1, r3);
                let (f3, m3) = match_face_sign(u, r1, r2);
                let mut key = [f0, f1, f2, f3];
                key.sort_unstable();
                if tet_by_key.contains_key(&key) {
                    continue;
                }
                let tid = tet_faces.len();
                let fs = [f0, f1, f2, f3];
                let ss = [m0, (2 * m1) % 3, m2, (2 * m3) % 3];
                tet_by_key.insert(key, (tid, fs, ss));
                tet_faces.push(fs);
                tet_signs.push(ss);
            }
        }
        let n_tets = tet_faces.len();
        assert_eq!(n_tets, 24 * n_verts);

        // Build 3 * n_verts 16-cell 4-cells (M_Z = d_4^T) and record lifted centroid vectors!
        let cell4_specs: [([i32; 4], [[i32; 4]; 4]); 3] = [
            ([2, 0, 0, 0], [[2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]]),
            ([1, 1, 1, 1], [[1, 1, 1, 1], [1, 1, -1, -1], [1, -1, 1, -1], [1, -1, -1, 1]]),
            ([1, 1, 1, -1], [[1, 1, 1, -1], [1, 1, -1, 1], [1, -1, 1, 1], [-1, 1, 1, 1]]),
        ];
        let n_cells4 = 3 * n_verts;
        let mut cell4_tets = vec![[0usize; 16]; n_cells4];
        let mut cell4_signs = vec![[0u8; 16]; n_cells4];
        // For each tet t, store its two incident (cid, sign, rel_centroid_2x = 2*sum(xs)/4 - c2 = sum(xs)/2 - c2 -> use exact 4*rel = 2*sum(xs) - 4*c2? Wait: in 2*x coords, sum(2*xs)/4 - c2 = sum(xs)/2 - c2; use 2*rel = sum(xs) - 2*c2!)
        // Wait: 2*c_pos = 2*c2 (relative to 2*x(u)), and 2*cent4 = sum(2*xs)/4 = sum(xs)/2.
        // Better: vertex x_k in 2*x coords is c2 + s_k * ax_k!
        // So the centroid of the 4 vertices in 2*x coords is c2 + (1/4) sum_k (s_k * ax_k)!
        // Let d4_vec = sum_k (s_k * ax_k) (integer 4-vector!).
        // Then c_pos_v - c_pos_u = (d4_vec_u - d4_vec_v) / 4 in 2*x coords (exact integer!).
        let mut tet_inc: Vec<Vec<(usize, u8, [i32; 4])>> = vec![Vec::new(); n_tets];

        for u in 0..n_verts {
            let cu = decode_v(u);
            for (ct, &(c2, axes2)) in cell4_specs.iter().enumerate() {
                let cid = 3 * u + ct;
                for mask in 0..16usize {
                    let s_vec = [
                        if (mask & 1) == 0 { 1i32 } else { -1 },
                        if (mask & 2) == 0 { 1i32 } else { -1 },
                        if (mask & 4) == 0 { 1i32 } else { -1 },
                        if (mask & 8) == 0 { 1i32 } else { -1 },
                    ];
                    let mut xs = [[0i32; 4]; 4];
                    let mut d4_vec = [0i32; 4];
                    for k in 0..4 {
                        for j in 0..4 {
                            xs[k][j] = (c2[j] + s_vec[k] * axes2[k][j]) / 2;
                            d4_vec[j] += s_vec[k] * axes2[k][j];
                        }
                    }
                    let n0 = x_to_d4_basis(xs[0]);
                    let v0 = encode_v(cu[0] + n0[0], cu[1] + n0[1], cu[2] + n0[2], cu[3] + n0[3]);
                    let r1 = root_map[&[
                        xs[1][0] - xs[0][0],
                        xs[1][1] - xs[0][1],
                        xs[1][2] - xs[0][2],
                        xs[1][3] - xs[0][3],
                    ]];
                    let r2 = root_map[&[
                        xs[2][0] - xs[0][0],
                        xs[2][1] - xs[0][1],
                        xs[2][2] - xs[0][2],
                        xs[2][3] - xs[0][3],
                    ]];
                    let r3 = root_map[&[
                        xs[3][0] - xs[0][0],
                        xs[3][1] - xs[0][1],
                        xs[3][2] - xs[0][2],
                        xs[3][3] - xs[0][3],
                    ]];
                    let r12 = root_map[&[
                        xs[2][0] - xs[1][0],
                        xs[2][1] - xs[1][1],
                        xs[2][2] - xs[1][2],
                        xs[2][3] - xs[1][3],
                    ]];
                    let r13 = root_map[&[
                        xs[3][0] - xs[1][0],
                        xs[3][1] - xs[1][1],
                        xs[3][2] - xs[1][2],
                        xs[3][3] - xs[1][3],
                    ]];
                    let d1 = roots_n[r1];
                    let v1 = encode_v(
                        cu[0] + n0[0] + d1[0],
                        cu[1] + n0[1] + d1[1],
                        cu[2] + n0[2] + d1[2],
                        cu[3] + n0[3] + d1[3],
                    );
                    let (f0, m0) = match_face_sign(v1, r12, r13);
                    let (f1, _) = match_face_sign(v0, r2, r3);
                    let (f2, _) = match_face_sign(v0, r1, r3);
                    let (f3, _) = match_face_sign(v0, r1, r2);
                    let mut tkey = [f0, f1, f2, f3];
                    tkey.sort_unstable();
                    let &(tid, rec_f, rec_s) = &tet_by_key[&tkey];
                    let mut stored_s = 0u8;
                    for j in 0..4 {
                        if rec_f[j] == f0 {
                            stored_s = rec_s[j];
                        }
                    }
                    let tet_rel = if stored_s == m0 { 1u8 } else { 2u8 };
                    let parity = if s_vec[0] * s_vec[1] * s_vec[2] * s_vec[3] == 1 {
                        1u8
                    } else {
                        2u8
                    };
                    let sgn = (parity * tet_rel) % 3;
                    cell4_tets[cid][mask] = tid;
                    cell4_signs[cid][mask] = sgn;
                    tet_inc[tid].push((cid, sgn, d4_vec));
                }
            }
        }

        // Compute coherent orientation of all 3*L^4 16-cells via BFS so every tet has +1 and -1 (2 mod 3)!
        let mut c4_orient = vec![0u8; n_cells4];
        c4_orient[0] = 1;
        let mut oq = VecDeque::new();
        oq.push_back(0usize);
        while let Some(c) = oq.pop_front() {
            let oc = c4_orient[c];
            for m in 0..16 {
                let tid = cell4_tets[c][m];
                let sc = (oc * cell4_signs[c][m]) % 3;
                for &(c2, s2, _) in &tet_inc[tid] {
                    if c2 == c {
                        continue;
                    }
                    // Want oc2 * s2 = -sc (mod 3) => oc2 = (3 - sc) * s2 % 3 (since s2^-1 = s2)
                    let want = ((3 - sc) * s2) % 3;
                    if c4_orient[c2] == 0 {
                        c4_orient[c2] = want;
                        oq.push_back(c2);
                    } else {
                        assert_eq!(c4_orient[c2], want, "D_4 4-torus 16-cells must be coherently orientable");
                    }
                }
            }
        }
        for c in 0..n_cells4 {
            assert_ne!(c4_orient[c], 0);
            let oc = c4_orient[c];
            if oc == 2 {
                for m in 0..16 {
                    cell4_signs[c][m] = (2 * cell4_signs[c][m]) % 3;
                }
            }
        }

        // Build coherently oriented M_Z graph (edge u -> v where M_Z[u, t] = 2 and M_Z[v, t] = 1)
        let mut mz_edges = Vec::with_capacity(n_tets);
        let mut tet_disp_2x = Vec::with_capacity(n_tets);
        for tid in 0..n_tets {
            assert_eq!(tet_inc[tid].len(), 2);
            let (c0, s0_raw, d0) = tet_inc[tid][0];
            let (c1, s1_raw, d1) = tet_inc[tid][1];
            let s0 = (c4_orient[c0] * s0_raw) % 3;
            let s1 = (c4_orient[c1] * s1_raw) % 3;
            assert_eq!((s0 + s1) % 3, 0, "Coherent M_Z signs must sum to 0 mod 3");
            let (u, v, du, dv) = if s0 == 2 {
                (c0, c1, d0, d1)
            } else {
                (c1, c0, d1, d0)
            };
            mz_edges.push((u, v));
            let mut disp = [0i32; 4];
            for j in 0..4 {
                assert_eq!((du[j] - dv[j]).rem_euclid(4), 0);
                disp[j] = (du[j] - dv[j]) / 4;
            }
            tet_disp_2x.push(disp);
        }
        let mz_graph = GraphMetaCheck::build(n_cells4, 16, &mz_edges);

        // Edge->Faces (8 faces per edge) and Face->Tets (3 tets per face) and Tet->Faces (4 faces per tet)
        let mut edge_to_faces = vec![Vec::with_capacity(8); n_edges];
        for f in 0..n_faces {
            for j in 0..3 {
                edge_to_faces[face_edges[f][j]].push((f, face_signs[f][j]));
            }
        }
        for e in 0..n_edges {
            assert_eq!(edge_to_faces[e].len(), 8);
        }

        let mut face_tets_tmp: Vec<Vec<(usize, u8)>> = vec![Vec::with_capacity(3); n_faces];
        let mut tet_to_faces = vec![Vec::with_capacity(4); n_tets];
        for t in 0..n_tets {
            for k in 0..4 {
                let f = tet_faces[t][k];
                let s = tet_signs[t][k];
                face_tets_tmp[f].push((t, s));
                tet_to_faces[t].push((f, s));
            }
        }
        let mut face_tets = vec![[0usize; 3]; n_faces];
        let mut face_tet_signs = vec![[0u8; 3]; n_faces];
        for f in 0..n_faces {
            assert_eq!(face_tets_tmp[f].len(), 3, "Every D_4 face belongs to 3 tetrahedra");
            for j in 0..3 {
                face_tets[f][j] = face_tets_tmp[f][j].0;
                face_tet_signs[f][j] = face_tets_tmp[f][j].1;
            }
        }

        // Exact 12 link-tetrahedra around each primal edge e (forming the 12 edges of an octahedral dual 2-sphere!)
        let mut edge_link_tets = vec![Vec::with_capacity(12); n_edges];
        for e in 0..n_edges {
            let mut tset = HashSet::with_capacity(16);
            for &(f, _) in &edge_to_faces[e] {
                for j in 0..3 {
                    tset.insert(face_tets[f][j]);
                }
            }
            let mut tv: Vec<usize> = tset.into_iter().collect();
            tv.sort_unstable();
            assert_eq!(tv.len(), 12, "Every D_4 edge link has exactly 12 tetrahedra");
            edge_link_tets[e] = tv;
        }

        // Fast lookup tables for primal D_4 radial shell-peeling
        let mut opp_root = [0usize; 24];
        let mut root_adj = [0u32; 24];
        for r1 in 0..24 {
            opp_root[r1] = if r1 < 12 { r1 + 12 } else { r1 - 12 };
            for r2 in 0..24 {
                if dot4(roots[r1], roots[r2]) == 1 {
                    root_adj[r1] |= 1u32 << r2;
                }
            }
        }
        let mut tri_lookup = vec![-1i32; n_verts * 576];
        for u in 0..n_verts {
            for r1 in 0..24 {
                for r2 in 0..24 {
                    if dot4(roots[r1], roots[r2]) == 1 {
                        let (fid, rel) = match_face_sign(u, r1, r2);
                        tri_lookup[(u * 24 + r1) * 24 + r2] = (fid as i32) * 3 + (rel as i32);
                    }
                }
            }
        }

        Self {
            l,
            n_verts,
            n_edges,
            n_faces,
            n_tets,
            n_cells4,
            mx_graph,
            edge_disp_x,
            face_edges,
            face_signs,
            edge_to_faces,
            edge_link_tets,
            tet_faces,
            tet_signs,
            face_tets,
            face_tet_signs,
            tet_to_faces,
            mz_graph,
            tet_disp_2x,
            cell4_tets,
            cell4_signs,
            dual_sheets,
            primal_cycles,
            pairing_rank_f3,
            pairing_det_f3,
            tri_lookup,
            opp_root,
            root_adj,
            v_adj_edge_root,
            v_adj_vert_root,
        }
    }

    pub fn apply_hx(&self, e_z: &[u8], s_x: &mut [u8]) {
        s_x.fill(0);
        for f in 0..self.n_faces {
            let ef = e_z[f];
            if ef != 0 {
                for j in 0..3 {
                    let ed = self.face_edges[f][j];
                    s_x[ed] = (s_x[ed] + ef * self.face_signs[f][j]) % 3;
                }
            }
        }
    }

    pub fn apply_hz(&self, e_x: &[u8], s_z: &mut [u8]) {
        s_z.fill(0);
        for f in 0..self.n_faces {
            let ef = e_x[f];
            if ef != 0 {
                for j in 0..3 {
                    let t = self.face_tets[f][j];
                    s_z[t] = (s_z[t] + ef * self.face_tet_signs[f][j]) % 3;
                }
            }
        }
    }

    pub fn verify_five_term_nilpotency(&self) -> (usize, usize, usize, usize, usize) {
        // (d1d2, d2d3, d3d4, dual_cocycle_viol, primal_cycle_viol)
        let mut d1d2 = 0usize;
        let mut s = vec![0u8; self.n_edges];
        let mut sig = vec![0u8; self.n_verts];
        for f in 0..self.n_faces {
            for j in 0..3 {
                let ed = self.face_edges[f][j];
                let fs = self.face_signs[f][j];
                let u = self.mx_graph.edge_u[ed];
                let v = self.mx_graph.edge_v[ed];
                sig[v] = (sig[v] + fs) % 3;
                sig[u] = (sig[u] + 2 * fs) % 3;
            }
            for j in 0..3 {
                let ed = self.face_edges[f][j];
                let u = self.mx_graph.edge_u[ed];
                let v = self.mx_graph.edge_v[ed];
                if sig[u] != 0 {
                    d1d2 += 1;
                    sig[u] = 0;
                }
                if sig[v] != 0 {
                    d1d2 += 1;
                    sig[v] = 0;
                }
            }
        }

        let mut d2d3 = 0usize;
        for t in 0..self.n_tets {
            for k in 0..4 {
                let f = self.tet_faces[t][k];
                let ts = self.tet_signs[t][k];
                for j in 0..3 {
                    let ed = self.face_edges[f][j];
                    s[ed] = (s[ed] + ts * self.face_signs[f][j]) % 3;
                }
            }
            for k in 0..4 {
                let f = self.tet_faces[t][k];
                for j in 0..3 {
                    let ed = self.face_edges[f][j];
                    if s[ed] != 0 {
                        d2d3 += 1;
                        s[ed] = 0;
                    }
                }
            }
        }

        let mut d3d4 = 0usize;
        let mut acc_f = vec![0u8; self.n_faces];
        for cid in 0..self.n_cells4 {
            for m in 0..16 {
                let t = self.cell4_tets[cid][m];
                let cs = self.cell4_signs[cid][m];
                for k in 0..4 {
                    let f = self.tet_faces[t][k];
                    acc_f[f] = (acc_f[f] + cs * self.tet_signs[t][k]) % 3;
                }
            }
            for m in 0..16 {
                let t = self.cell4_tets[cid][m];
                for k in 0..4 {
                    let f = self.tet_faces[t][k];
                    if acc_f[f] != 0 {
                        d3d4 += 1;
                        acc_f[f] = 0;
                    }
                }
            }
        }

        let mut dual_viol = 0usize;
        for p in 0..6 {
            let mut v = vec![0u8; self.n_faces];
            for &(f, c) in &self.dual_sheets[p] {
                v[f] = c;
            }
            let mut sz = vec![0u8; self.n_tets];
            self.apply_hz(&v, &mut sz);
            dual_viol += sz.iter().filter(|&&x| x != 0).count();
        }

        let mut primal_viol = 0usize;
        for p in 0..6 {
            let mut v = vec![0u8; self.n_faces];
            for &(f, c) in &self.primal_cycles[p] {
                v[f] = c;
            }
            let mut sx = vec![0u8; self.n_edges];
            self.apply_hx(&v, &mut sx);
            primal_viol += sx.iter().filter(|&&x| x != 0).count();
        }

        (d1d2, d2d3, d3d4, dual_viol, primal_viol)
    }

    pub fn check_logical_z_error(&self, e_z: &[u8], s_x: &[u8]) -> bool {
        if s_x.iter().any(|&x| x != 0) {
            return true;
        }
        for p in 0..6 {
            let mut sum = 0u32;
            for &(f, c) in &self.dual_sheets[p] {
                sum += (c as u32) * (e_z[f] as u32);
            }
            if sum % 3 != 0 {
                return true;
            }
        }
        false
    }

    pub fn check_logical_x_error(&self, e_x: &[u8], s_z: &[u8]) -> bool {
        if s_z.iter().any(|&x| x != 0) {
            return true;
        }
        for p in 0..6 {
            let mut sum = 0u32;
            for &(f, c) in &self.primal_cycles[p] {
                sum += (c as u32) * (e_x[f] as u32);
            }
            if sum % 3 != 0 {
                return true;
            }
        }
        false
    }

    /// Universal-cover radial shell-peeling ideal closer for primal X-sector (Z-errors).
    pub fn close_ideal_x(&self, e_z: &mut [u8], s_in: &[u8]) -> bool {
        let mut s = s_in.to_vec();
        if s.iter().all(|&x| x == 0) {
            return self.check_logical_z_error(e_z, &s);
        }
        let roots = d4_roots();

        let add_tri = |u: usize, r1: usize, r2: usize, mult: u8, e_z: &mut [u8], s: &mut [u8]| {
            let packed = self.tri_lookup[(u * 24 + r1) * 24 + r2] as usize;
            let fid = packed / 3;
            let sign = (packed % 3) as u8;
            let delta = (sign * mult) % 3;
            e_z[fid] = (e_z[fid] + delta) % 3;
            for j in 0..3 {
                let ed = self.face_edges[fid][j];
                s[ed] = (s[ed] + delta * self.face_signs[fid][j]) % 3;
            }
        };

        let mut visited_v = vec![false; self.n_verts];
        for v0 in 0..self.n_verts {
            if visited_v[v0] {
                continue;
            }
            let has_act = (0..24).any(|r| s[self.v_adj_edge_root[24 * v0 + r]] != 0);
            if !has_act {
                continue;
            }
            let mut mod_to_lift: HashMap<usize, [i32; 4]> = HashMap::new();
            let mut q = VecDeque::new();
            visited_v[v0] = true;
            mod_to_lift.insert(v0, [0, 0, 0, 0]);
            q.push_back(v0);
            while let Some(u) = q.pop_front() {
                let cu = mod_to_lift[&u];
                for r in 0..24 {
                    let eid = self.v_adj_edge_root[24 * u + r];
                    if s[eid] == 0 {
                        continue;
                    }
                    let nb = self.v_adj_vert_root[24 * u + r];
                    let d = roots[r];
                    let cn = [cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]];
                    if let Some(&prev) = mod_to_lift.get(&nb) {
                        if prev != cn {
                            return true; // non-contractible wrap
                        }
                    } else {
                        visited_v[nb] = true;
                        mod_to_lift.insert(nb, cn);
                        q.push_back(nb);
                    }
                }
            }

            let (mut mn, mut mx) = ([i32::MAX; 4], [i32::MIN; 4]);
            for &pt in mod_to_lift.values() {
                for j in 0..4 {
                    mn[j] = mn[j].min(pt[j]);
                    mx[j] = mx[j].max(pt[j]);
                }
            }
            let mut cen = [
                (mn[0] + mx[0]).div_euclid(2),
                (mn[1] + mx[1]).div_euclid(2),
                (mn[2] + mx[2]).div_euclid(2),
                (mn[3] + mx[3]).div_euclid(2),
            ];
            if ((cen[0] + cen[1] + cen[2] + cen[3]) & 1) != 0 {
                cen[0] += 1;
            }

            let mut active: HashMap<[i32; 4], (usize, [u8; 24])> = HashMap::new();
            let add_flux = |c1: [i32; 4],
                            v1: usize,
                            r12: usize,
                            qval: u8,
                            active: &mut HashMap<[i32; 4], (usize, [u8; 24])>| {
                if qval == 0 {
                    return;
                }
                let d = roots[r12];
                let c2 = [c1[0] + d[0], c1[1] + d[1], c1[2] + d[2], c1[3] + d[3]];
                let r21 = self.opp_root[r12];
                let v2 = self.v_adj_vert_root[24 * v1 + r12];
                let ent1 = active.entry(c1).or_insert((v1, [0u8; 24]));
                ent1.1[r12] = (ent1.1[r12] + qval) % 3;
                if ent1.1.iter().all(|&x| x == 0) {
                    active.remove(&c1);
                }
                let ent2 = active.entry(c2).or_insert((v2, [0u8; 24]));
                ent2.1[r21] = (ent2.1[r21] + 3 - qval) % 3;
                if ent2.1.iter().all(|&x| x == 0) {
                    active.remove(&c2);
                }
            };

            let mut seen_e = HashSet::new();
            for (&u, &cu) in &mod_to_lift {
                let c_sh = [cu[0] - cen[0], cu[1] - cen[1], cu[2] - cen[2], cu[3] - cen[3]];
                for r in 0..24 {
                    let eid = self.v_adj_edge_root[24 * u + r];
                    let sv = s[eid];
                    if sv != 0 && seen_e.insert(eid) {
                        let out_q = if r < 12 { sv } else { (3 - sv) % 3 };
                        add_flux(c_sh, u, r, out_q, &mut active);
                    }
                }
            }

            for _step in 0..4096 {
                if active.is_empty() {
                    break;
                }
                let (&best_c, &(best_v, best_flux)) = active
                    .iter()
                    .max_by(|(a, _), (b, _)| d4_shell_cmp(**a, **b))
                    .unwrap();
                let lower_m = lower_link_mask(best_c, &roots);
                let mut act_roots = Vec::new();
                for r in 0..24 {
                    if best_flux[r] != 0 {
                        if ((lower_m >> r) & 1) == 0 {
                            return true;
                        }
                        act_roots.push(r);
                    }
                }
                if act_roots.len() < 2 {
                    return true;
                }
                let r_src = act_roots[0];
                let r_dst = act_roots[1];
                let qval = best_flux[r_src];
                let mut prev_r = [-1i8; 24];
                let mut qr = VecDeque::new();
                prev_r[r_src] = r_src as i8;
                qr.push_back(r_src);
                while let Some(cur) = qr.pop_front() {
                    if cur == r_dst {
                        break;
                    }
                    let adj = self.root_adj[cur] & lower_m;
                    for nb in 0..24 {
                        if ((adj >> nb) & 1) != 0 && prev_r[nb] == -1 {
                            prev_r[nb] = cur as i8;
                            qr.push_back(nb);
                        }
                    }
                }
                if prev_r[r_dst] == -1 {
                    return true;
                }
                let mut path = Vec::new();
                let mut cur = r_dst;
                while cur != r_src {
                    path.push(cur);
                    cur = prev_r[cur] as usize;
                }
                path.push(r_src);
                path.reverse();
                for k in 0..(path.len() - 1) {
                    let ra = path[k];
                    let rb = path[k + 1];
                    let mult = (3 - qval) % 3;
                    add_tri(best_v, ra, rb, mult, e_z, &mut s);
                    add_flux(best_c, best_v, ra, mult, &mut active);
                    add_flux(best_c, best_v, rb, qval, &mut active);
                    let da = roots[ra];
                    let db = roots[rb];
                    let ca = [
                        best_c[0] + da[0],
                        best_c[1] + da[1],
                        best_c[2] + da[2],
                        best_c[3] + da[3],
                    ];
                    let va = self.v_adj_vert_root[24 * best_v + ra];
                    let diff = [db[0] - da[0], db[1] - da[1], db[2] - da[2], db[3] - da[3]];
                    let rab = (0..24).find(|&rr| roots[rr] == diff).unwrap();
                    add_flux(ca, va, rab, mult, &mut active);
                }
            }
            if !active.is_empty() {
                return true;
            }
        }
        self.check_logical_z_error(e_z, &s)
    }

    /// Local O(1) octahedral edge-link hook-contraction pass for dual Z-sector (X-errors):
    /// A weight-8 X-check hook error on edge `e` flips up to 4 of the 8 faces in `edge_to_faces[e]`,
    /// creating a 4-edge equatorial dual syndrome loop on the 12 link tetrahedra `edge_link_tets[e]`
    /// that 1-face/2-face Peierls cannot reduce. Solving the tiny 12x7 local GF(3) link system
    /// (min-weight mod the 8-face X-stabilizer) annihilates every local X-check hook error in O(1)!
    pub fn contract_edge_link_hooks_z(&self, s_z: &mut [u8], e_hat_x: &mut [u8]) {
        for e in 0..self.n_edges {
            let link = &self.edge_link_tets[e];
            let act_cnt = link.iter().filter(|&&t| s_z[t] != 0).count();
            if act_cnt < 3 {
                continue;
            }
            let faces8 = &self.edge_to_faces[e];
            // Build 12 x 7 local GF(3) boundary matrix (fixing face 7 to 0 mod the X-stabilizer)
            let mut rows = vec![Vec::new(); 12];
            for fi in 0..7 {
                let fid = faces8[fi].0;
                for j in 0..3 {
                    let t = self.face_tets[fid][j];
                    let pos = link.binary_search(&t).unwrap();
                    rows[pos].push((fi, self.face_tet_signs[fid][j]));
                }
            }
            let rhs: Vec<u8> = link.iter().map(|&t| s_z[t]).collect();
            if let Some(sol7) = solve_small_gf3_linear(12, 7, &rows, &rhs) {
                let mut x8 = [0u8; 8];
                for fi in 0..7 {
                    x8[fi] = sol7[fi];
                }
                // Pick minimum Hamming-weight representative modulo the 8-face X-stabilizer!
                let mut best_x = x8;
                let mut best_w = x8.iter().filter(|&&v| v != 0).count();
                for mult in [1u8, 2u8] {
                    let mut cand = [0u8; 8];
                    for fi in 0..8 {
                        cand[fi] = (x8[fi] + mult * faces8[fi].1) % 3;
                    }
                    let w = cand.iter().filter(|&&v| v != 0).count();
                    if w < best_w {
                        best_w = w;
                        best_x = cand;
                    }
                }
                for fi in 0..8 {
                    let v = best_x[fi];
                    if v != 0 {
                        let fid = faces8[fi].0;
                        e_hat_x[fid] = (e_hat_x[fid] + v) % 3;
                        let sub = (3 - v) % 3;
                        for j in 0..3 {
                            let t = self.face_tets[fid][j];
                            s_z[t] = (s_z[t] + sub * self.face_tet_signs[fid][j]) % 3;
                        }
                    }
                }
            }
        }
    }

    /// Universal-cover lift + exact local GF(3) filling closer for dual Z-sector (X-errors).
    pub fn close_ideal_z(&self, e_x: &mut [u8], s_in: &[u8]) -> bool {
        let mut s = s_in.to_vec();
        if s.iter().all(|&x| x == 0) {
            return self.check_logical_x_error(e_x, &s);
        }
        let g = &self.mz_graph;
        let deg = g.deg;

        let mut visited_c = vec![false; self.n_cells4];
        for c0 in 0..self.n_cells4 {
            if visited_c[c0] {
                continue;
            }
            let has_act = (0..deg).any(|k| s[g.v_adj_edge[c0 * deg + k]] != 0);
            if !has_act {
                continue;
            }
            // Lift connected component of active dual edges (tets) to Z^4 via tet_disp_2x
            let mut mod_to_lift: HashMap<usize, [i32; 4]> = HashMap::new();
            let mut q = VecDeque::new();
            visited_c[c0] = true;
            mod_to_lift.insert(c0, [0, 0, 0, 0]);
            q.push_back(c0);
            let mut comp_tets = HashSet::new();
            while let Some(u) = q.pop_front() {
                let cu = mod_to_lift[&u];
                for k in 0..deg {
                    let tid = g.v_adj_edge[u * deg + k];
                    if s[tid] == 0 {
                        continue;
                    }
                    comp_tets.insert(tid);
                    let nb = g.v_adj_vert[u * deg + k];
                    let sgn = g.v_adj_sign[u * deg + k];
                    let d = self.tet_disp_2x[tid];
                    let cn = if sgn == 2 {
                        [cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]]
                    } else {
                        [cu[0] - d[0], cu[1] - d[1], cu[2] - d[2], cu[3] - d[3]]
                    };
                    if let Some(&prev) = mod_to_lift.get(&nb) {
                        if prev != cn {
                            return true; // wraps around T^4 -> logical failure
                        }
                    } else {
                        visited_c[nb] = true;
                        mod_to_lift.insert(nb, cn);
                        q.push_back(nb);
                    }
                }
            }
            if mod_to_lift.len() > 120 {
                return true;
            }
            // Compute tight 4D bounding box of the lifted component so local hook loops stay tiny!
            let (mut mn, mut mx) = ([i32::MAX; 4], [i32::MIN; 4]);
            for &pt in mod_to_lift.values() {
                for a in 0..4 {
                    mn[a] = mn[a].min(pt[a]);
                    mx[a] = mx[a].max(pt[a]);
                }
            }

            let mut solved = false;
            let mut lift_verts: HashMap<[i32; 4], usize> = HashMap::new();
            for (&cid, &pt) in &mod_to_lift {
                lift_verts.insert(pt, cid);
            }
            // Stage 0: expand 1 hop restricted strictly inside tight bounding box (padding 0)
            // Stage 1: expand 1 hop restricted inside padded bounding box (padding 1)
            // Stage 2: unrestricted 1-hop ball from component
            for stage in 0..3usize {
                let pad: i32 = match stage {
                    0 => 0,
                    1 => 1,
                    _ => 100,
                };
                let cur_pts: Vec<([i32; 4], usize)> = if stage == 0 {
                    mod_to_lift.iter().map(|(&c, &p)| (p, c)).collect()
                } else {
                    lift_verts.iter().map(|(&p, &c)| (p, c)).collect()
                };
                for (pt, cid) in cur_pts {
                    for k in 0..deg {
                        let tid = g.v_adj_edge[cid * deg + k];
                        let nb = g.v_adj_vert[cid * deg + k];
                        let sgn = g.v_adj_sign[cid * deg + k];
                        let d = self.tet_disp_2x[tid];
                        let np = if sgn == 2 {
                            [pt[0] + d[0], pt[1] + d[1], pt[2] + d[2], pt[3] + d[3]]
                        } else {
                            [pt[0] - d[0], pt[1] - d[1], pt[2] - d[2], pt[3] - d[3]]
                        };
                        let in_box = (0..4).all(|a| np[a] >= mn[a] - pad && np[a] <= mx[a] + pad);
                        if in_box {
                            lift_verts.entry(np).or_insert(nb);
                        }
                    }
                }
                if lift_verts.len() > 600 {
                    break;
                }
                let mut lifted_edges: HashMap<([i32; 4], usize), usize> = HashMap::new();
                let mut edge_list: Vec<([i32; 4], usize, u8)> = Vec::new();
                for (&pt, &cid) in &lift_verts {
                    for k in 0..deg {
                        let sgn = g.v_adj_sign[cid * deg + k];
                        if sgn != 2 {
                            continue;
                        }
                        let tid = g.v_adj_edge[cid * deg + k];
                        let d = self.tet_disp_2x[tid];
                        let np = [pt[0] + d[0], pt[1] + d[1], pt[2] + d[2], pt[3] + d[3]];
                        if lift_verts.contains_key(&np) {
                            let idx = edge_list.len();
                            lifted_edges.insert((pt, tid), idx);
                            let rhs_v = if comp_tets.contains(&tid)
                                && mod_to_lift.get(&cid) == Some(&pt)
                            {
                                s[tid]
                            } else {
                                0
                            };
                            edge_list.push((pt, tid, rhs_v));
                        }
                    }
                }
                let mut face_cols: Vec<(usize, [(usize, u8); 3])> = Vec::new();
                let mut seen_lifted_f: HashSet<([i32; 4], usize)> = HashSet::new();
                for &(pt, tid, _) in &edge_list {
                    for &(fid, _) in &self.tet_to_faces[tid] {
                        let ts = self.face_tets[fid];
                        let ss = self.face_tet_signs[fid];
                        let pos_in_f = (0..3).find(|&j| ts[j] == tid).unwrap();
                        let mut tet_u_pos = [None; 3];
                        tet_u_pos[pos_in_f] = Some(pt);
                        for _ in 0..3 {
                            for j in 0..3 {
                                let Some(pu) = tet_u_pos[j] else { continue };
                                let tj = ts[j];
                                let dj = self.tet_disp_2x[tj];
                                let pv = [pu[0] + dj[0], pu[1] + dj[1], pu[2] + dj[2], pu[3] + dj[3]];
                                let cu_j = g.edge_u[tj];
                                let cv_j = g.edge_v[tj];
                                for j2 in 0..3 {
                                    if tet_u_pos[j2].is_some() {
                                        continue;
                                    }
                                    let t2 = ts[j2];
                                    let d2 = self.tet_disp_2x[t2];
                                    let cu2 = g.edge_u[t2];
                                    let cv2 = g.edge_v[t2];
                                    if cu2 == cu_j {
                                        tet_u_pos[j2] = Some(pu);
                                    } else if cu2 == cv_j {
                                        tet_u_pos[j2] = Some(pv);
                                    } else if cv2 == cu_j {
                                        tet_u_pos[j2] = Some([
                                            pu[0] - d2[0],
                                            pu[1] - d2[1],
                                            pu[2] - d2[2],
                                            pu[3] - d2[3],
                                        ]);
                                    } else if cv2 == cv_j {
                                        tet_u_pos[j2] = Some([
                                            pv[0] - d2[0],
                                            pv[1] - d2[1],
                                            pv[2] - d2[2],
                                            pv[3] - d2[3],
                                        ]);
                                    }
                                }
                            }
                        }
                        if let (Some(p0), Some(p1), Some(p2)) =
                            (tet_u_pos[0], tet_u_pos[1], tet_u_pos[2])
                        {
                            if seen_lifted_f.insert((p0, fid)) {
                                if let (Some(&e0), Some(&e1), Some(&e2)) = (
                                    lifted_edges.get(&(p0, ts[0])),
                                    lifted_edges.get(&(p1, ts[1])),
                                    lifted_edges.get(&(p2, ts[2])),
                                ) {
                                    face_cols.push((fid, [(e0, ss[0]), (e1, ss[1]), (e2, ss[2])]));
                                }
                            }
                        }
                    }
                }
                let n_rows = edge_list.len();
                let n_cols = face_cols.len();
                if n_rows > 1600 || n_cols > 1600 || n_cols == 0 {
                    continue;
                }
                let mut rows = vec![Vec::new(); n_rows];
                for (col_idx, &(_, entries)) in face_cols.iter().enumerate() {
                    for (r_idx, coeff) in entries {
                        rows[r_idx].push((col_idx, coeff));
                    }
                }
                let rhs: Vec<u8> = edge_list.iter().map(|e| e.2).collect();
                if let Some(sol) = solve_small_gf3_linear(n_rows, n_cols, &rows, &rhs) {
                    for (col_idx, &val) in sol.iter().enumerate() {
                        if val != 0 {
                            let fid = face_cols[col_idx].0;
                            let sub = (3 - val) % 3;
                            e_x[fid] = (e_x[fid] + sub) % 3;
                            for j in 0..3 {
                                let t = self.face_tets[fid][j];
                                s[t] = (s[t] + sub * self.face_tet_signs[fid][j]) % 3;
                            }
                        }
                    }
                    solved = true;
                    break;
                }
            }
            if !solved {
                return true;
            }
        }
        self.check_logical_x_error(e_x, &s)
    }
}

fn d4_shell_cmp(a: [i32; 4], b: [i32; 4]) -> std::cmp::Ordering {
    let ra = a[0] * a[0] + a[1] * a[1] + a[2] * a[2] + a[3] * a[3];
    let rb = b[0] * b[0] + b[1] * b[1] + b[2] * b[2] + b[3] * b[3];
    ra.cmp(&rb).then_with(|| a.cmp(&b))
}

fn lower_link_mask(c: [i32; 4], roots: &[[i32; 4]; 24]) -> u32 {
    let mut mask = 0u32;
    for r in 0..24 {
        let d = roots[r];
        let nb = [c[0] + d[0], c[1] + d[1], c[2] + d[2], c[3] + d[3]];
        if d4_shell_cmp(nb, c) == std::cmp::Ordering::Less {
            mask |= 1u32 << r;
        }
    }
    mask
}

fn rank_and_det_6x6_f3(mut m: [[u8; 6]; 6]) -> (usize, u8) {
    let mut det = 1u8;
    let mut rank = 0usize;
    for c in 0..6 {
        let mut piv = None;
        for r in rank..6 {
            if m[r][c] != 0 {
                piv = Some(r);
                break;
            }
        }
        let Some(pr) = piv else {
            return (rank, 0);
        };
        if pr != rank {
            m.swap(rank, pr);
            det = (2 * det) % 3;
        }
        let v = m[rank][c];
        det = (det * v) % 3;
        let inv = v; // 1^-1=1, 2^-1=2 mod 3
        for j in c..6 {
            m[rank][j] = (m[rank][j] * inv) % 3;
        }
        for r in (rank + 1)..6 {
            let f = m[r][c];
            if f != 0 {
                let nf = (3 - f) % 3;
                for j in c..6 {
                    m[r][j] = (m[r][j] + nf * m[rank][j]) % 3;
                }
            }
        }
        rank += 1;
    }
    (rank, det)
}

#[derive(Clone, Debug)]
pub struct CircuitDualSectorStats {
    pub l: usize,
    pub p: f64,
    pub trials: usize,
    pub rounds: usize,
    pub fail_x_sector: usize, // Z-error logical failure (decoded via M_X = d_1)
    pub fail_z_sector: usize, // X-error logical failure (decoded via M_Z = d_4^T)
    pub fail_any: usize,
    pub rate_x: f64,
    pub ci_x: [f64; 2],
    pub rate_z: f64,
    pub ci_z: [f64; 2],
    pub rate_any: f64,
    pub ci_any: [f64; 2],
    pub mean_res_z_density: f64,
    pub mean_res_x_density: f64,
    pub violated_mx_after_repair: usize,
    pub violated_mz_after_repair: usize,
    pub hook_events_x_to_data: usize,
    pub hook_events_z_to_data: usize,
}

/// Genuine circuit-level ternary depolarizing single-shot simulation on 4D D_4 {3,3,4,3} across BOTH
/// primal X-checks (M_X = d_1, weight-8 checks, 8 SUM_3 gates/check) and dual Z-checks (M_Z = d_4^T,
/// weight-4 checks, 4 SUM_3 gates/check) with full hook-error propagation!
///
/// Noise model (parameterized by single physical circuit error rate `p`):
///   - Idle 1-qutrit depolarizing `p` on every data qutrit at start of round (uniform over 8 Paulis)
///   - Ancilla preparation flip `p` on every X-check ancilla (|+>_3 -> Z^{1,2}) and Z-check ancilla (|0>_3 -> X^{1,2})
///   - Every 2-qutrit SUM_3^{s} gate has depolarizing error `p` (uniform over all 80 non-identity 2-qutrit Paulis),
///     with exact GF(3) symplectic propagation of ancilla errors onto all remaining data faces in check order!
///   - Ancilla readout error `p` (uniform ±1 mod 3) on every check outcome
pub fn eval_4d_circuit_level_dual_sector(
    c: &D4Complex4D,
    p: f64,
    rounds: usize,
    trials: usize,
    base_seed: u64,
) -> CircuitDualSectorStats {
    let n_threads = thread::available_parallelism()
        .map(|n| n.get().min(10))
        .unwrap_or(4);
    let chunk = (trials + n_threads - 1) / n_threads;

    let partial: Vec<(usize, usize, usize, f64, f64, usize, usize, usize, usize)> =
        thread::scope(|scope| {
            let mut handles = Vec::new();
            for tid in 0..n_threads {
                let start = tid * chunk;
                if start >= trials {
                    break;
                }
                let end = (start + chunk).min(trials);
                let count = end - start;
                handles.push(scope.spawn(move || {
                    let mut rng = DetRng::new(
                        base_seed.wrapping_add((tid as u64).wrapping_mul(0x9e3779b97f4a7c15)),
                    );
                    let mut bp_mx = BpScratch::new(&c.mx_graph);
                    let mut bp_mz = BpScratch::new(&c.mz_graph);
                    let mut e_x = vec![0u8; c.n_faces];
                    let mut e_z = vec![0u8; c.n_faces];
                    let mut s_obs_x = vec![0u8; c.n_edges];
                    let mut s_obs_z = vec![0u8; c.n_tets];
                    let mut sig_x = vec![0u8; c.n_verts];
                    let mut sig_z = vec![0u8; c.n_cells4];
                    let mut m_hat_x = vec![0u8; c.n_edges];
                    let mut m_hat_z = vec![0u8; c.n_tets];
                    let mut s_hat_x = vec![0u8; c.n_edges];
                    let mut s_hat_z = vec![0u8; c.n_tets];
                    let mut sig_chk_x = vec![0u8; c.n_verts];
                    let mut sig_chk_z = vec![0u8; c.n_cells4];
                    let mut e_hat_z = vec![0u8; c.n_faces];
                    let mut e_hat_x = vec![0u8; c.n_faces];

                    // Analytical effective circuit-level priors for BP:
                    // Each 2-qutrit SUM_3 gate injects nonzero ancilla-readout error with prob (54/80)*p = 0.675*p
                    // X-check (weight 8): prep p + 8 gates * 0.675*p + readout p ~ 7.4*p
                    // Z-check (weight 4): prep p + 4 gates * 0.675*p + readout p ~ 4.7*p
                    let p_meas_eff_x = (1.0 - (1.0 - p).powi(2) * (1.0 - 0.675 * p).powi(8)).min(0.45);
                    let p_meas_eff_z = (1.0 - (1.0 - p).powi(2) * (1.0 - 0.675 * p).powi(4)).min(0.45);
                    // Effective per-face Z-error density ~ 6*p -> 8-face X-check nonzero prob
                    let p_syn_nz_x = (1.0 - (1.0 - (6.0 * p).min(0.3)).powi(8)).clamp(1e-4, 0.45);
                    // Effective per-face X-error density ~ 8*p (includes wt-8 X-ancilla hooks) -> 4-face Z-check nonzero prob
                    let p_syn_nz_z = (1.0 - (1.0 - (8.0 * p).min(0.3)).powi(4)).clamp(1e-4, 0.45);

                    let mut fail_x = 0usize;
                    let mut fail_z = 0usize;
                    let mut fail_any = 0usize;
                    let mut res_z_sum = 0.0_f64;
                    let mut res_x_sum = 0.0_f64;
                    let mut viol_mx = 0usize;
                    let mut viol_mz = 0usize;
                    let mut hooks_x = 0usize;
                    let mut hooks_z = 0usize;

                    for _tr in 0..count {
                        e_x.fill(0);
                        e_z.fill(0);

                        for _r in 0..rounds {
                            // 1. Idle 1-qutrit data depolarizing p on all data faces
                            if p > 0.0 {
                                for f in 0..c.n_faces {
                                    if rng.next_unit() < p {
                                        let (dx, dz) = rng.sample_pauli1();
                                        e_x[f] = (e_x[f] + dx) % 3;
                                        e_z[f] = (e_z[f] + dz) % 3;
                                    }
                                }
                            }

                            // 2. Circuit-level X-check extraction (M_X = d_1, 8 SUM_3 gates per check)
                            // Measuring prod X_f^{s} via SUM_3^{s}(anc -> f) with anc prepared in |+>_3:
                            //   SUM_3^s(a -> f):
                            //     X_a -> X_a X_f^s   (e_x[f] += s * ax)  [HOOK PROPAGATION!]
                            //     Z_f -> Z_a^{2s} Z_f (az += 2*s * e_z[f]) -> readout -az gives +s*e_z[f]
                            for ed in 0..c.n_edges {
                                let mut ax = 0u8;
                                let mut az = if p > 0.0 && rng.next_unit() < p {
                                    rng.sample_trit_nz()
                                } else {
                                    0
                                };
                                for &(f, sgn) in &c.edge_to_faces[ed] {
                                    if ax != 0 {
                                        e_x[f] = (e_x[f] + sgn * ax) % 3;
                                        hooks_x += 1;
                                    }
                                    // Accumulate syndrome: we read out s_obs = (-az) mod 3, so az += 2*sgn*e_z[f] => -az += sgn*e_z[f]!
                                    az = (az + 2 * sgn * e_z[f]) % 3;
                                    if p > 0.0 && rng.next_unit() < p {
                                        let (dax, daz, dfx, dfz) = rng.sample_pauli2();
                                        ax = (ax + dax) % 3;
                                        az = (az + daz) % 3;
                                        e_x[f] = (e_x[f] + dfx) % 3;
                                        e_z[f] = (e_z[f] + dfz) % 3;
                                    }
                                }
                                let mut meas = (3 - az) % 3;
                                if p > 0.0 && rng.next_unit() < p {
                                    meas = (meas + rng.sample_trit_nz()) % 3;
                                }
                                s_obs_x[ed] = meas;
                            }

                            // 3. Circuit-level Z-check extraction (M_Z = d_4^T, 4 SUM_3 gates per check)
                            // Measuring prod Z_f^{s} via SUM_3^{s}(f -> anc) with anc prepared in |0>_3:
                            //   SUM_3^s(f -> a):
                            //     X_f -> X_f X_a^s   (ax += s * e_x[f])  [SYNDROME ACCUMULATION]
                            //     Z_a -> Z_f^{2s} Z_a (e_z[f] += 2*s * az) [DUAL HOOK PROPAGATION!]
                            for t in 0..c.n_tets {
                                let mut ax = if p > 0.0 && rng.next_unit() < p {
                                    rng.sample_trit_nz()
                                } else {
                                    0
                                };
                                let mut az = 0u8;
                                for &(f, sgn) in &c.tet_to_faces[t] {
                                    ax = (ax + sgn * e_x[f]) % 3;
                                    if az != 0 {
                                        e_z[f] = (e_z[f] + 2 * sgn * az) % 3;
                                        hooks_z += 1;
                                    }
                                    if p > 0.0 && rng.next_unit() < p {
                                        let (dfx, dfz, dax, daz) = rng.sample_pauli2();
                                        e_x[f] = (e_x[f] + dfx) % 3;
                                        e_z[f] = (e_z[f] + dfz) % 3;
                                        ax = (ax + dax) % 3;
                                        az = (az + daz) % 3;
                                    }
                                }
                                let mut meas = ax;
                                if p > 0.0 && rng.next_unit() < p {
                                    meas = (meas + rng.sample_trit_nz()) % 3;
                                }
                                s_obs_z[t] = meas;
                            }

                            // 4a. Single-shot X-sector decode (M_X BP+OSD -> Peierls on e_z)
                            c.mx_graph.apply(&s_obs_x, &mut sig_x);
                            decode_graph_metacheck_bposd(
                                &c.mx_graph,
                                &s_obs_x,
                                &sig_x,
                                p_syn_nz_x,
                                p_meas_eff_x,
                                &mut bp_mx,
                                &mut m_hat_x,
                            );
                            for ed in 0..c.n_edges {
                                s_hat_x[ed] = (s_obs_x[ed] + 2 * m_hat_x[ed]) % 3;
                            }
                            c.mx_graph.apply(&s_hat_x, &mut sig_chk_x);
                            viol_mx += sig_chk_x.iter().filter(|&&v| v != 0).count();
                            decode_triangles_peierls(
                                c.n_edges,
                                c.n_faces,
                                &c.face_edges,
                                &c.face_signs,
                                &c.edge_to_faces,
                                c.l,
                                &s_hat_x,
                                &mut e_hat_z,
                            );
                            for f in 0..c.n_faces {
                                e_z[f] = (e_z[f] + 2 * e_hat_z[f]) % 3;
                            }

                            // 4b. Single-shot Z-sector decode (M_Z BP+OSD -> Peierls on e_x)
                            c.mz_graph.apply(&s_obs_z, &mut sig_z);
                            decode_graph_metacheck_bposd(
                                &c.mz_graph,
                                &s_obs_z,
                                &sig_z,
                                p_syn_nz_z,
                                p_meas_eff_z,
                                &mut bp_mz,
                                &mut m_hat_z,
                            );
                            for t in 0..c.n_tets {
                                s_hat_z[t] = (s_obs_z[t] + 2 * m_hat_z[t]) % 3;
                            }
                            c.mz_graph.apply(&s_hat_z, &mut sig_chk_z);
                            viol_mz += sig_chk_z.iter().filter(|&&v| v != 0).count();
                            decode_triangles_peierls(
                                c.n_tets,
                                c.n_faces,
                                &c.face_tets,
                                &c.face_tet_signs,
                                &c.tet_to_faces,
                                c.l,
                                &s_hat_z,
                                &mut e_hat_x,
                            );
                            for f in 0..c.n_faces {
                                if e_hat_x[f] != 0 {
                                    let sub = (3 - e_hat_x[f]) % 3;
                                    for j in 0..3 {
                                        let t = c.face_tets[f][j];
                                        s_hat_z[t] = (s_hat_z[t] + sub * c.face_tet_signs[f][j]) % 3;
                                    }
                                }
                            }
                            c.contract_edge_link_hooks_z(&mut s_hat_z, &mut e_hat_x);
                            for f in 0..c.n_faces {
                                e_x[f] = (e_x[f] + 2 * e_hat_x[f]) % 3;
                            }
                        }

                        res_z_sum +=
                            (e_z.iter().filter(|&&x| x != 0).count() as f64) / (c.n_faces as f64);
                        res_x_sum +=
                            (e_x.iter().filter(|&&x| x != 0).count() as f64) / (c.n_faces as f64);

                        // Final ideal readout projection in BOTH sectors
                        c.apply_hx(&e_z, &mut s_hat_x);
                        decode_triangles_peierls(
                            c.n_edges,
                            c.n_faces,
                            &c.face_edges,
                            &c.face_signs,
                            &c.edge_to_faces,
                            c.l,
                            &s_hat_x,
                            &mut e_hat_z,
                        );
                        for f in 0..c.n_faces {
                            e_z[f] = (e_z[f] + 2 * e_hat_z[f]) % 3;
                        }
                        c.apply_hx(&e_z, &mut s_hat_x);
                        let fx = c.close_ideal_x(&mut e_z, &s_hat_x);

                        c.apply_hz(&e_x, &mut s_hat_z);
                        decode_triangles_peierls(
                            c.n_tets,
                            c.n_faces,
                            &c.face_tets,
                            &c.face_tet_signs,
                            &c.tet_to_faces,
                            c.l,
                            &s_hat_z,
                            &mut e_hat_x,
                        );
                        for f in 0..c.n_faces {
                            if e_hat_x[f] != 0 {
                                let sub = (3 - e_hat_x[f]) % 3;
                                for j in 0..3 {
                                    let t = c.face_tets[f][j];
                                    s_hat_z[t] = (s_hat_z[t] + sub * c.face_tet_signs[f][j]) % 3;
                                }
                            }
                        }
                        c.contract_edge_link_hooks_z(&mut s_hat_z, &mut e_hat_x);
                        for f in 0..c.n_faces {
                            e_x[f] = (e_x[f] + 2 * e_hat_x[f]) % 3;
                        }
                        c.apply_hz(&e_x, &mut s_hat_z);
                        let fz = c.close_ideal_z(&mut e_x, &s_hat_z);

                        if fx {
                            fail_x += 1;
                        }
                        if fz {
                            fail_z += 1;
                        }
                        if fx || fz {
                            fail_any += 1;
                        }
                    }

                    (
                        fail_x, fail_z, fail_any, res_z_sum, res_x_sum, viol_mx, viol_mz, hooks_x,
                        hooks_z,
                    )
                }));
            }
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });

    let mut fail_x = 0usize;
    let mut fail_z = 0usize;
    let mut fail_any = 0usize;
    let mut res_z = 0.0_f64;
    let mut res_x = 0.0_f64;
    let mut viol_mx = 0usize;
    let mut viol_mz = 0usize;
    let mut hooks_x = 0usize;
    let mut hooks_z = 0usize;
    for (fx, fz, fa, rz, rx, vmx, vmz, hx, hz) in partial {
        fail_x += fx;
        fail_z += fz;
        fail_any += fa;
        res_z += rz;
        res_x += rx;
        viol_mx += vmx;
        viol_mz += vmz;
        hooks_x += hx;
        hooks_z += hz;
    }

    let tf = trials as f64;
    CircuitDualSectorStats {
        l: c.l,
        p,
        trials,
        rounds,
        fail_x_sector: fail_x,
        fail_z_sector: fail_z,
        fail_any,
        rate_x: (fail_x as f64) / tf,
        ci_x: wilson_ci95(fail_x, trials),
        rate_z: (fail_z as f64) / tf,
        ci_z: wilson_ci95(fail_z, trials),
        rate_any: (fail_any as f64) / tf,
        ci_any: wilson_ci95(fail_any, trials),
        mean_res_z_density: res_z / tf,
        mean_res_x_density: res_x / tf,
        violated_mx_after_repair: viol_mx,
        violated_mz_after_repair: viol_mz,
        hook_events_x_to_data: hooks_x,
        hook_events_z_to_data: hooks_z,
    }
}

#[derive(Clone, Debug)]
pub struct Toric2DCircuitStats {
    pub l: usize,
    pub p: f64,
    pub trials: usize,
    pub rounds: usize,
    pub fail_x_sector: usize,
    pub fail_z_sector: usize,
    pub fail_any: usize,
    pub rate_x: f64,
    pub ci_x: [f64; 2],
    pub rate_z: f64,
    pub ci_z: [f64; 2],
    pub rate_any: f64,
    pub ci_any: [f64; 2],
}

/// Fair R-round circuit-level 2D GF(3) toric code control (WITHOUT O(d) spacetime matching),
/// using the EXACT SAME 80-Pauli SUM_3 circuit-level noise model, hook propagation, prep/readout `p`,
/// and final ideal readout rule as 4D!
pub fn eval_2d_toric_circuit_level(
    l: usize,
    p: f64,
    rounds: usize,
    trials: usize,
    seed: u64,
) -> Toric2DCircuitStats {
    let n_v = l * l;
    let n_e = 2 * n_v;
    let mut rng = DetRng::new(seed);

    // Precompute 4-edge schedules for each X-star (vertex u) and Z-plaquette (face u)
    // Edge (u, 0): horizontal (x,y)->(x+1,y); Edge (u, 1): vertical (x,y)->(x,y+1)
    // X-star at u=(x,y): d_1(u) = -e_H(x,y) - e_V(x,y) + e_H(x-1,y) + e_V(x,y-1)
    let mut star_sched = vec![[(0usize, 0u8); 4]; n_v];
    let mut plaq_sched = vec![[(0usize, 0u8); 4]; n_v];
    for y in 0..l {
        for x in 0..l {
            let u = x + l * y;
            let xm = (x + l - 1) % l;
            let ym = (y + l - 1) % l;
            let xp = (x + 1) % l;
            let yp = (y + 1) % l;
            // Interleaved N-E-W-S hook-safe order
            star_sched[u] = [
                (2 * u + 1, 2),
                (2 * u + 0, 2),
                (2 * (xm + l * y) + 0, 1),
                (2 * (x + l * ym) + 1, 1),
            ];
            // Z-plaquette at (x,y): +e_H(x,y) + e_V(x+1,y) - e_H(x,y+1) - e_V(x,y)
            plaq_sched[u] = [
                (2 * u + 0, 1),
                (2 * (xp + l * y) + 1, 1),
                (2 * (x + l * yp) + 0, 2),
                (2 * u + 1, 2),
            ];
        }
    }

    let pair_defects_2d = |s_work: &mut [u8], e_tgt: &mut [u8], is_dual: bool| {
        let mut defects: Vec<usize> = (0..n_v).filter(|&v| s_work[v] != 0).collect();
        while defects.len() >= 2 {
            let mut best_i = 0usize;
            let mut best_j = 1usize;
            let mut best_sc = f64::INFINITY;
            for i in 0..defects.len() {
                let u = defects[i];
                let (ux, uy) = (u % l, u / l);
                for j in (i + 1)..defects.len() {
                    let v = defects[j];
                    let (vx, vy) = (v % l, v / l);
                    let dx = ((vx + l - ux) % l).min((ux + l - vx) % l) as f64;
                    let dy = ((vy + l - uy) % l).min((uy + l - vy) % l) as f64;
                    let opp = (s_work[u] + s_work[v]) % 3 == 0;
                    let sc = dx + dy + if opp { 0.0 } else { 0.5 };
                    if sc < best_sc {
                        best_sc = sc;
                        best_i = i;
                        best_j = j;
                    }
                }
            }
            let u = defects[best_i];
            let v = defects[best_j];
            let q = s_work[u];
            let (mut cx, mut cy) = (u % l, u / l);
            let (tx, ty) = (v % l, v / l);
            let dx_f = (tx + l - cx) % l;
            let dx_b = (cx + l - tx) % l;
            if dx_f <= dx_b {
                for _ in 0..dx_f {
                    if !is_dual {
                        let ed = 2 * (cx + l * cy) + 0;
                        e_tgt[ed] = (e_tgt[ed] + q) % 3;
                    } else {
                        // Moving right from plaquette (cx,cy) to (cx+1,cy) crosses vertical edge at (cx+1,cy)
                        // Plaquette (cx,cy) has +1 on v-edge(cx+1,cy), plaquette (cx+1,cy) has -1(2) on v-edge(cx+1,cy)
                        // So adding (3-q) on v-edge(cx+1,cy) removes q from (cx,cy) and adds q to (cx+1,cy)!
                        let ed = 2 * (((cx + 1) % l) + l * cy) + 1;
                        e_tgt[ed] = (e_tgt[ed] + 3 - q) % 3;
                    }
                    cx = (cx + 1) % l;
                }
            } else {
                for _ in 0..dx_b {
                    if !is_dual {
                        cx = (cx + l - 1) % l;
                        let ed = 2 * (cx + l * cy) + 0;
                        e_tgt[ed] = (e_tgt[ed] + 2 * q) % 3;
                    } else {
                        let ed = 2 * (cx + l * cy) + 1;
                        e_tgt[ed] = (e_tgt[ed] + q) % 3;
                        cx = (cx + l - 1) % l;
                    }
                }
            }
            let dy_f = (ty + l - cy) % l;
            let dy_b = (cy + l - ty) % l;
            if dy_f <= dy_b {
                for _ in 0..dy_f {
                    if !is_dual {
                        let ed = 2 * (cx + l * cy) + 1;
                        e_tgt[ed] = (e_tgt[ed] + q) % 3;
                    } else {
                        // Moving up from (cx,cy) to (cx,cy+1) crosses horizontal edge at (cx,cy+1)
                        // Plaq (cx,cy) has -1(2) on h-edge(cx,cy+1), plaq (cx,cy+1) has +1 on h-edge(cx,cy+1)
                        let ed = 2 * (cx + l * ((cy + 1) % l)) + 0;
                        e_tgt[ed] = (e_tgt[ed] + q) % 3;
                    }
                    cy = (cy + 1) % l;
                }
            } else {
                for _ in 0..dy_b {
                    if !is_dual {
                        cy = (cy + l - 1) % l;
                        let ed = 2 * (cx + l * cy) + 1;
                        e_tgt[ed] = (e_tgt[ed] + 2 * q) % 3;
                    } else {
                        let ed = 2 * (cx + l * cy) + 0;
                        e_tgt[ed] = (e_tgt[ed] + 3 - q) % 3;
                        cy = (cy + l - 1) % l;
                    }
                }
            }
            s_work[u] = 0;
            s_work[v] = (s_work[v] + q) % 3;
            defects.remove(best_j);
            defects.remove(best_i);
            if s_work[v] != 0 {
                defects.push(v);
            }
        }
    };

    let mut e_x = vec![0u8; n_e];
    let mut e_z = vec![0u8; n_e];
    let mut s_x = vec![0u8; n_v];
    let mut s_z = vec![0u8; n_v];
    let mut fail_x = 0usize;
    let mut fail_z = 0usize;
    let mut fail_any = 0usize;

    for _tr in 0..trials {
        e_x.fill(0);
        e_z.fill(0);
        for _r in 0..rounds {
            if p > 0.0 {
                for ed in 0..n_e {
                    if rng.next_unit() < p {
                        let (dx, dz) = rng.sample_pauli1();
                        e_x[ed] = (e_x[ed] + dx) % 3;
                        e_z[ed] = (e_z[ed] + dz) % 3;
                    }
                }
            }
            // Circuit-level X-star checks
            for u in 0..n_v {
                let mut ax = 0u8;
                let mut az = if p > 0.0 && rng.next_unit() < p {
                    rng.sample_trit_nz()
                } else {
                    0
                };
                for &(ed, sgn) in &star_sched[u] {
                    if ax != 0 {
                        e_x[ed] = (e_x[ed] + sgn * ax) % 3;
                    }
                    az = (az + 2 * sgn * e_z[ed]) % 3;
                    if p > 0.0 && rng.next_unit() < p {
                        let (dax, daz, dfx, dfz) = rng.sample_pauli2();
                        ax = (ax + dax) % 3;
                        az = (az + daz) % 3;
                        e_x[ed] = (e_x[ed] + dfx) % 3;
                        e_z[ed] = (e_z[ed] + dfz) % 3;
                    }
                }
                let mut meas = (3 - az) % 3;
                if p > 0.0 && rng.next_unit() < p {
                    meas = (meas + rng.sample_trit_nz()) % 3;
                }
                s_x[u] = meas;
            }
            // Circuit-level Z-plaquette checks
            for u in 0..n_v {
                let mut ax = if p > 0.0 && rng.next_unit() < p {
                    rng.sample_trit_nz()
                } else {
                    0
                };
                let mut az = 0u8;
                for &(ed, sgn) in &plaq_sched[u] {
                    ax = (ax + sgn * e_x[ed]) % 3;
                    if az != 0 {
                        e_z[ed] = (e_z[ed] + 2 * sgn * az) % 3;
                    }
                    if p > 0.0 && rng.next_unit() < p {
                        let (dfx, dfz, dax, daz) = rng.sample_pauli2();
                        e_x[ed] = (e_x[ed] + dfx) % 3;
                        e_z[ed] = (e_z[ed] + dfz) % 3;
                        ax = (ax + dax) % 3;
                        az = (az + daz) % 3;
                    }
                }
                let mut meas = ax;
                if p > 0.0 && rng.next_unit() < p {
                    meas = (meas + rng.sample_trit_nz()) % 3;
                }
                s_z[u] = meas;
            }
            // Fair 1-round 2D decode (skip if global charge != 0, NO early abort)
            let qx: u32 = s_x.iter().map(|&x| x as u32).sum();
            if qx % 3 == 0 {
                pair_defects_2d(&mut s_x, &mut e_z, false);
            }
            let qz: u32 = s_z.iter().map(|&x| x as u32).sum();
            if qz % 3 == 0 {
                pair_defects_2d(&mut s_z, &mut e_x, true);
            }
        }

        // Final ideal readout in BOTH sectors
        for u in 0..n_v {
            let mut sx = 0u8;
            for &(ed, sgn) in &star_sched[u] {
                sx = (sx + sgn * e_z[ed]) % 3;
            }
            s_x[u] = sx;
            let mut sz = 0u8;
            for &(ed, sgn) in &plaq_sched[u] {
                sz = (sz + sgn * e_x[ed]) % 3;
            }
            s_z[u] = sz;
        }
        pair_defects_2d(&mut s_x, &mut e_z, false);
        pair_defects_2d(&mut s_z, &mut e_x, true);

        let mut hz_h = 0u32;
        let mut hz_v = 0u32;
        let mut hx_h = 0u32;
        let mut hx_v = 0u32;
        for y in 0..l {
            hz_h += e_z[2 * (0 + l * y) + 0] as u32;
            hx_v += e_x[2 * (0 + l * y) + 1] as u32;
        }
        for x in 0..l {
            hz_v += e_z[2 * (x + l * 0) + 1] as u32;
            hx_h += e_x[2 * (x + l * 0) + 0] as u32;
        }
        let fx = (hz_h % 3 != 0) || (hz_v % 3 != 0);
        let fz = (hx_h % 3 != 0) || (hx_v % 3 != 0);
        if fx {
            fail_x += 1;
        }
        if fz {
            fail_z += 1;
        }
        if fx || fz {
            fail_any += 1;
        }
    }

    let tf = trials as f64;
    Toric2DCircuitStats {
        l,
        p,
        trials,
        rounds,
        fail_x_sector: fail_x,
        fail_z_sector: fail_z,
        fail_any,
        rate_x: (fail_x as f64) / tf,
        ci_x: wilson_ci95(fail_x, trials),
        rate_z: (fail_z as f64) / tf,
        ci_z: wilson_ci95(fail_z, trials),
        rate_any: (fail_any as f64) / tf,
        ci_any: wilson_ci95(fail_any, trials),
    }
}
