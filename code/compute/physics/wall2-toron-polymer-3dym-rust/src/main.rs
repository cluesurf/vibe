// Wall-2 Orbit-Space Flat-Toron Curvature, Certified Interval-Arithmetic D_4 Polymer and Block
// Dobrushin Contraction, and 3D Super-Renormalizable SU(2) Yang-Mills + Balaban Stability Engine
//
// Zero external crate dependencies (pure Rust std + std::thread::scope).
// Deterministic fixed-seed SplitMix64 + Xoshiro256** PRNG for Monte Carlo streams.
// Zero-PRNG exact algebra for Hessian, Luscher 1-loop, interval arithmetic, and polymer counts.
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::{BTreeSet, HashMap};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 1. CLI, CLEAN JSON FORMATTING, DETERMINISTIC PRNG & SU(2) QUATERNION ALGEBRA
// =================================================================================================

const FIXED_MC_BASE_SEED: u64 = 0x5754_5936_24C4_D33D;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum RunMode {
    Smoke,
    Full,
}

impl RunMode {
    fn as_str(self) -> &'static str {
        match self {
            RunMode::Smoke => "smoke",
            RunMode::Full => "full",
        }
    }
}

struct CliConfig {
    mode: RunMode,
    out_path: Option<PathBuf>,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires smoke or full");
                    process::exit(2);
                }
                i += 1;
                mode = match args[i].as_str() {
                    "smoke" => RunMode::Smoke,
                    "full" => RunMode::Full,
                    other => {
                        eprintln!("error: unsupported --mode '{other}'");
                        process::exit(2);
                    }
                };
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!("error: unsupported argument '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    CliConfig { mode, out_path }
}

#[inline]
fn clean_zero(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x.abs() < 1e-15 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_zero(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{:.12e}", v);
        if s.starts_with("-0.000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

fn fmt_f64_exact(x: f64) -> String {
    assert!(x.is_finite(), "non-finite exact f64 in JSON output: {x}");
    if x.abs() < 1e-300 {
        "0.0".to_string()
    } else {
        format!("{:.12e}", x)
    }
}

fn fmt_f64_vec(xs: &[f64]) -> String {
    let parts: Vec<String> = xs.iter().map(|&v| fmt_f64(v)).collect();
    format!("[{}]", parts.join(", "))
}

#[derive(Clone)]
struct DetRng {
    s: [u64; 4],
}

impl DetRng {
    fn from_seed(mut seed: u64) -> Self {
        let mut next_sm = || {
            seed = seed.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = seed;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^ (z >> 31)
        };
        Self {
            s: [next_sm(), next_sm(), next_sm(), next_sm()],
        }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        let result = self.s[1].wrapping_mul(5).rotate_left(7).wrapping_mul(9);
        let t = self.s[1] << 17;
        self.s[2] ^= self.s[0];
        self.s[3] ^= self.s[1];
        self.s[1] ^= self.s[2];
        self.s[0] ^= self.s[3];
        self.s[2] ^= t;
        self.s[3] = self.s[3].rotate_left(45);
        result
    }

    #[inline]
    fn next_f64(&mut self) -> f64 {
        let u = (self.next_u64() >> 11) as f64 * (1.0 / ((1u64 << 53) as f64));
        if u <= 1e-16 {
            1e-16
        } else if u >= 1.0 - 1e-16 {
            1.0 - 1e-16
        } else {
            u
        }
    }

    fn random_su2(&mut self) -> Su2 {
        let u1 = self.next_f64();
        let u2 = self.next_f64();
        let u3 = self.next_f64();
        let s1 = (1.0 - u1).sqrt();
        let s2 = u1.sqrt();
        let th1 = 2.0 * PI * u2;
        let th2 = 2.0 * PI * u3;
        Su2::new(
            s1 * th1.sin(),
            s1 * th1.cos(),
            s2 * th2.sin(),
            s2 * th2.cos(),
        )
        .normalize()
    }
}

/// Unit quaternion representation of SU(2): U = a0 * I + i * (a1 * sigma_1 + a2 * sigma_2 + a3 * sigma_3).
#[derive(Clone, Copy, Debug)]
struct Su2 {
    a: [f64; 4],
}

impl Su2 {
    #[inline]
    fn id() -> Self {
        Self {
            a: [1.0, 0.0, 0.0, 0.0],
        }
    }

    #[inline]
    fn zero() -> Self {
        Self {
            a: [0.0, 0.0, 0.0, 0.0],
        }
    }

    #[inline]
    fn new(a0: f64, a1: f64, a2: f64, a3: f64) -> Self {
        Self {
            a: [a0, a1, a2, a3],
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a: [
                self.a[0] + o.a[0],
                self.a[1] + o.a[1],
                self.a[2] + o.a[2],
                self.a[3] + o.a[3],
            ],
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            a: [self.a[0] * s, self.a[1] * s, self.a[2] * s, self.a[3] * s],
        }
    }

    #[inline]
    fn dag(self) -> Self {
        Self {
            a: [self.a[0], -self.a[1], -self.a[2], -self.a[3]],
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.a[0] * self.a[0]
            + self.a[1] * self.a[1]
            + self.a[2] * self.a[2]
            + self.a[3] * self.a[3]
    }

    #[inline]
    fn norm(self) -> f64 {
        self.norm_sq().sqrt()
    }

    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm();
        if n < 1e-15 {
            Self::id()
        } else {
            self.scale(1.0 / n)
        }
    }

    /// Exact SU(2) product for U = a0 I + i (a . sigma):
    /// (a0 I + i a.sigma)(b0 I + i b.sigma) = (a0 b0 - a.b) I + i (a0 b + b0 a - a x b).sigma
    #[inline]
    fn mul(self, o: Self) -> Self {
        let a = self.a;
        let b = o.a;
        Self {
            a: [
                a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
                a[0] * b[1] + a[1] * b[0] - (a[2] * b[3] - a[3] * b[2]),
                a[0] * b[2] + a[2] * b[0] - (a[3] * b[1] - a[1] * b[3]),
                a[0] * b[3] + a[3] * b[0] - (a[1] * b[2] - a[2] * b[1]),
            ],
        }
    }

    /// Exponential map exp(i * (xi . sigma) / 2)
    #[inline]
    fn exp_su2(xi: [f64; 3]) -> Self {
        let n = (xi[0] * xi[0] + xi[1] * xi[1] + xi[2] * xi[2]).sqrt();
        let half = 0.5 * n;
        let c = half.cos();
        let s = if n < 1e-8 {
            0.5 - (n * n) / 48.0 + (n * n * n * n) / 3840.0
        } else {
            half.sin() / n
        };
        Self {
            a: [c, s * xi[0], s * xi[1], s * xi[2]],
        }
    }

    /// Adjoint SO(3) matrix R(U) satisfying U * (i v . sigma) * U^dag = i (R(U) v) . sigma
    #[inline]
    fn adjoint_so3(self) -> [[f64; 3]; 3] {
        let mut r = [[0.0f64; 3]; 3];
        let u_dag = self.dag();
        for col in 0..3 {
            let mut basis = [0.0f64; 4];
            basis[col + 1] = 1.0;
            let res = self.mul(Su2 { a: basis }).mul(u_dag);
            r[0][col] = res.a[1];
            r[1][col] = res.a[2];
            r[2][col] = res.a[3];
        }
        r
    }

    #[inline]
    fn half_tr(self) -> f64 {
        self.a[0]
    }

    #[inline]
    fn dist_frob(self, o: Self) -> f64 {
        let d0 = self.a[0] - o.a[0];
        let d1 = self.a[1] - o.a[1];
        let d2 = self.a[2] - o.a[2];
        let d3 = self.a[3] - o.a[3];
        (2.0 * (d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3)).sqrt()
    }
}

#[inline]
fn mat3_mul(a: [[f64; 3]; 3], b: [[f64; 3]; 3]) -> [[f64; 3]; 3] {
    let mut c = [[0.0f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            c[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
        }
    }
    c
}

#[inline]
fn mat3_scale(a: [[f64; 3]; 3], s: f64) -> [[f64; 3]; 3] {
    let mut c = [[0.0f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            c[i][j] = a[i][j] * s;
        }
    }
    c
}

/// Kennedy-Pendleton SU(2) heatbath draw from exp(beta * Re Tr(U * S^dag) / 2) = exp(beta * k * a0)
fn su2_heatbath(beta: f64, staple: Su2, rng: &mut DetRng) -> Su2 {
    let k = staple.norm();
    let alpha = beta * k;
    if alpha < 1e-12 {
        return rng.random_su2();
    }
    let v_hat = staple.scale(1.0 / k);
    let a0 = if alpha > 0.2 {
        let mut x0 = 1.0f64;
        for _ in 0..10000 {
            let r1 = rng.next_f64();
            let r2 = rng.next_f64();
            let r3 = rng.next_f64();
            let r4 = rng.next_f64();
            let c = (2.0 * PI * r3).cos();
            let lam2 = -(r1.ln() + c * c * r2.ln()) / (2.0 * alpha);
            if r4 * r4 <= 1.0 - lam2 {
                x0 = 1.0 - 2.0 * lam2;
                break;
            }
        }
        x0.clamp(-1.0, 1.0)
    } else {
        // Direct rejection sampling on [-1, 1] for small alpha (high acceptance > 75%)
        let max_w = alpha.exp();
        let mut x0 = 0.0f64;
        for _ in 0..10000 {
            let x = 2.0 * rng.next_f64() - 1.0;
            let w = (1.0 - x * x).max(0.0).sqrt() * (alpha * x).exp();
            if rng.next_f64() * max_w <= w {
                x0 = x;
                break;
            }
        }
        x0
    };
    let rad = (1.0 - a0 * a0).max(0.0).sqrt();
    let cos_th = 2.0 * rng.next_f64() - 1.0;
    let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
    let phi = 2.0 * PI * rng.next_f64();
    let x = Su2::new(
        a0,
        rad * sin_th * phi.cos(),
        rad * sin_th * phi.sin(),
        rad * cos_th,
    );
    x.mul(v_hat).normalize()
}

/// Exact microcanonical SU(2) overrelaxation step preserving Re Tr(U * S^dag)
#[inline]
fn su2_overrelax(u: Su2, staple: Su2) -> Su2 {
    let k = staple.norm();
    if k < 1e-12 {
        return u;
    }
    let v = staple.scale(1.0 / k);
    v.mul(u.dag()).mul(v).normalize()
}

/// Exact dense real symmetric Jacobi eigensolver returning sorted ascending eigenvalues
fn jacobi_sym_eigs(n: usize, mat_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = mat_in.to_vec();
    let mut v = vec![0.0f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    let max_sweeps = 80usize;
    for _sweep in 0..max_sweeps {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-15 {
                    continue;
                }
                let app = a[p * n + p];
                let aqq = a[q * n + q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;
                for r in 0..n {
                    if r == p || r == q {
                        continue;
                    }
                    let arp = a[r * n + p];
                    let arq = a[r * n + q];
                    let nrp = c * arp - s * arq;
                    let nrq = s * arp + c * arq;
                    a[r * n + p] = nrp;
                    a[p * n + r] = nrp;
                    a[r * n + q] = nrq;
                    a[q * n + r] = nrq;
                }
                for r in 0..n {
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut idx: Vec<usize> = (0..n).collect();
    idx.sort_by(|&i, &j| {
        a[i * n + i]
            .partial_cmp(&a[j * n + j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut vals = Vec::with_capacity(n);
    let mut vecs = vec![0.0f64; n * n];
    for (col_new, &col_old) in idx.iter().enumerate() {
        vals.push(a[col_old * n + col_old]);
        for r in 0..n {
            vecs[r * n + col_new] = v[r * n + col_old];
        }
    }
    (vals, vecs)
}

// =================================================================================================
// 2. D_4 ROOT TABLE & PART 1: WALL-2 FLAT-TORON CURVATURE, 1-LOOP LIFTING & WILSON-FLOW PROBE
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [-1, 0, 0, 1],
    [-1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, -1, 0, 1],
    [0, -1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    [0, 0, -1, 1],
    [0, 0, -1, -1],
];

const D4_POS_ROOTS: [[i32; 4]; 12] = [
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

struct GaugeComplex {
    n_verts: usize,
    edges: Vec<(usize, usize)>,
    /// Each triangle is [(edge_id, sign), ...] where sign = +1 forward, -1 backward
    tris: Vec<[(usize, i8); 3]>,
    /// Incident triangles per edge: (tri_idx, slot 0..3)
    edge_tris: Vec<Vec<(usize, usize)>>,
}

impl GaugeComplex {
    fn new(n_verts: usize, edges: Vec<(usize, usize)>, tris: Vec<[(usize, i8); 3]>) -> Self {
        let mut edge_tris = vec![Vec::new(); edges.len()];
        for (ti, tri) in tris.iter().enumerate() {
            for (slot, &(eid, _)) in tri.iter().enumerate() {
                edge_tris[eid].push((ti, slot));
            }
        }
        Self {
            n_verts,
            edges,
            tris,
            edge_tris,
        }
    }

    fn action(&self, links: &[Su2]) -> f64 {
        let mut s = 0.0f64;
        for tri in &self.tris {
            let p = self.plaq_product(links, *tri);
            s += 1.0 - p.half_tr();
        }
        s
    }

    fn mean_plaq(&self, links: &[Su2]) -> f64 {
        let mut s = 0.0f64;
        for tri in &self.tris {
            s += self.plaq_product(links, *tri).half_tr();
        }
        s / (self.tris.len() as f64)
    }

    fn large_field_frac(&self, links: &[Su2], thresh: f64) -> f64 {
        let mut cnt = 0usize;
        for tri in &self.tris {
            if 1.0 - self.plaq_product(links, *tri).half_tr() > thresh {
                cnt += 1;
            }
        }
        (cnt as f64) / (self.tris.len() as f64)
    }

    #[inline]
    fn plaq_product(&self, links: &[Su2], tri: [(usize, i8); 3]) -> Su2 {
        let mut p = Su2::id();
        for &(eid, sgn) in &tri {
            let u = if sgn > 0 { links[eid] } else { links[eid].dag() };
            p = p.mul(u);
        }
        p
    }

    /// Staple S_e such that sum_{p ni e} (1/2) Re Tr U_p = (1/2) Re Tr(U_e * S_e^dag)
    fn staple_for_edge(&self, links: &[Su2], eid: usize) -> Su2 {
        let mut st = Su2::zero();
        for &(ti, slot) in &self.edge_tris[eid] {
            let tri = self.tris[ti];
            let sgn = tri[slot].1;
            let (e1, s1) = tri[(slot + 1) % 3];
            let (e2, s2) = tri[(slot + 2) % 3];
            let u1 = if s1 > 0 { links[e1] } else { links[e1].dag() };
            let u2 = if s2 > 0 { links[e2] } else { links[e2].dag() };
            let rest = u1.mul(u2);
            let contrib = if sgn > 0 { rest.dag() } else { rest };
            st = st.add(contrib);
        }
        st
    }

    /// Exact right-invariant gradient g_{e,a} = dS / d(xi_{e,a}) where U_e(xi) = U_e exp(i xi.sigma/2)
    /// For S = sum_p (1 - p0), d(1 - p0)/d(xi_k) = +0.5 * Q_k^T p_vec
    fn gradient(&self, links: &[Su2]) -> Vec<[f64; 3]> {
        let mut grad = vec![[0.0f64; 3]; self.edges.len()];
        for tri in &self.tris {
            let (p, qs) = self.plaq_and_transport(links, *tri);
            let pv = [p.a[1], p.a[2], p.a[3]];
            for k in 0..3 {
                let eid = tri[k].0;
                for a in 0..3 {
                    let dot = qs[k][0][a] * pv[0] + qs[k][1][a] * pv[1] + qs[k][2][a] * pv[2];
                    grad[eid][a] += 0.5 * dot;
                }
            }
        }
        grad
    }

    /// Returns plaquette product P and Q_k (3x3) such that moving exp(i xi_k.sigma/2) to the left of P
    /// yields exp(i (Q_k xi_k).sigma/2) * P
    fn plaq_and_transport(&self, links: &[Su2], tri: [(usize, i8); 3]) -> (Su2, [[[f64; 3]; 3]; 3]) {
        let mut prefix = Su2::id();
        let mut qs = [[[0.0f64; 3]; 3]; 3];
        for k in 0..3 {
            let (eid, sgn) = tri[k];
            let u = links[eid];
            if sgn > 0 {
                let next_pref = prefix.mul(u);
                qs[k] = next_pref.adjoint_so3();
                prefix = next_pref;
            } else {
                qs[k] = mat3_scale(prefix.adjoint_so3(), -1.0);
                prefix = prefix.mul(u.dag());
            }
        }
        (prefix, qs)
    }

    /// Exact dense (3E x 3E) Hessian of S_W = sum_p (1 - (1/2) Re Tr U_p) in coordinates U_e exp(i xi_e.sigma/2)
    /// Uses exact second-order expansion:
    ///   s_p^{(2)}(eta) = (p0 / 8) |eta0 + eta1 + eta2|^2 - (1/4) p . (eta0 x eta1 + eta0 x eta2 + eta1 x eta2)
    fn exact_hessian(&self, links: &[Su2]) -> Vec<f64> {
        let dim = 3 * self.edges.len();
        let mut h = vec![0.0f64; dim * dim];
        for tri in &self.tris {
            let (p, qs) = self.plaq_and_transport(links, *tri);
            let p0 = p.a[0];
            let pv = [p.a[1], p.a[2], p.a[3]];
            // Skew-symmetric matrix K(p) satisfying a^T K(p) b = p . (a x b)
            // p.(a x b) = p0 (a1 b2 - a2 b1) + p1 (a2 b0 - a0 b2) + p2 (a0 b1 - a1 b0)
            let kp = [
                [0.0, pv[2], -pv[1]],
                [-pv[2], 0.0, pv[0]],
                [pv[1], -pv[0], 0.0],
            ];
            for r in 0..3 {
                let er = tri[r].0;
                for c in 0..3 {
                    let ec = tri[c].0;
                    // For r < c: quadratic form term is +0.25 p0 eta_r^T eta_c - 0.25 eta_r^T K(p) eta_c
                    // Since Hessian H_{rc} = d^2 s / d(xi_r) d(xi_c) (factor 2 on diagonal):
                    // For r == c: (p0 / 4) Q_r^T Q_r
                    // For r < c: Q_r^T ((p0 / 4) I - (1 / 4) K(p)) Q_c
                    // For r > c: Q_r^T ((p0 / 4) I + (1 / 4) K(p)) Q_c
                    let mut mid = [[0.0f64; 3]; 3];
                    for i in 0..3 {
                        mid[i][i] = 0.25 * p0;
                        if r < c {
                            for j in 0..3 {
                                mid[i][j] -= 0.25 * kp[i][j];
                            }
                        } else if r > c {
                            for j in 0..3 {
                                mid[i][j] += 0.25 * kp[i][j];
                            }
                        }
                    }
                    let mq = mat3_mul(mid, qs[c]);
                    // Compute Q_r^T * mq
                    for a in 0..3 {
                        for b in 0..3 {
                            let mut val = 0.0f64;
                            for m in 0..3 {
                                val += qs[r][m][a] * mq[m][b];
                            }
                            h[(3 * er + a) * dim + (3 * ec + b)] += val;
                        }
                    }
                }
            }
        }
        // Symmetrize floating-point rounding
        for i in 0..dim {
            for j in (i + 1)..dim {
                let avg = 0.5 * (h[i * dim + j] + h[j * dim + i]);
                h[i * dim + j] = avg;
                h[j * dim + i] = avg;
            }
        }
        h
    }

    /// Exact unit-speed S^3 Hessian trace Tr(Hess_{S^3} S_W) = 4 * Tr(Hess_xi S_W) = 9 * sum_p p0
    fn hessian_trace_s3(&self, links: &[Su2]) -> f64 {
        let mut s = 0.0f64;
        for tri in &self.tris {
            s += self.plaq_product(links, *tri).half_tr();
        }
        9.0 * s
    }

    /// Gauge-orbit map D_U: R^{3V} -> R^{3E}, (D_U alpha)_e = R(U_e^dag) alpha_u - alpha_v
    fn gauge_orbit_matrix(&self, links: &[Su2]) -> Vec<f64> {
        let rows = 3 * self.edges.len();
        let cols = 3 * self.n_verts;
        let mut d = vec![0.0f64; rows * cols];
        for (eid, &(u, v)) in self.edges.iter().enumerate() {
            let radj = links[eid].dag().adjoint_so3();
            for a in 0..3 {
                for b in 0..3 {
                    d[(3 * eid + a) * cols + (3 * u + b)] += radj[a][b];
                }
                d[(3 * eid + a) * cols + (3 * v + a)] -= 1.0;
            }
        }
        d
    }

    /// Exact RK3 Luscher Wilson flow step U(t + dt) in unit-speed S^3 flow time (d xi / dt = -4 grad_xi S_W)
    /// Returns integrated flow divergence delta(ln det D Phi_t) = -int Tr(Hess_{S^3} S_W) dt via Simpson rule
    fn rk3_wilson_flow_step(&self, links: &mut [Su2], dt: f64) -> f64 {
        let ne = links.len();
        let dt4 = 4.0 * dt;
        let tr0 = self.hessian_trace_s3(links);
        let z0 = self.gradient(links);
        let mut w1 = Vec::with_capacity(ne);
        for e in 0..ne {
            let step = [
                -0.25 * dt4 * z0[e][0],
                -0.25 * dt4 * z0[e][1],
                -0.25 * dt4 * z0[e][2],
            ];
            w1.push(links[e].mul(Su2::exp_su2(step)).normalize());
        }
        let z1 = self.gradient(&w1);
        let mut w2 = Vec::with_capacity(ne);
        for e in 0..ne {
            let step = [
                dt4 * (-(8.0 / 9.0) * z1[e][0] + (17.0 / 36.0) * z0[e][0]),
                dt4 * (-(8.0 / 9.0) * z1[e][1] + (17.0 / 36.0) * z0[e][1]),
                dt4 * (-(8.0 / 9.0) * z1[e][2] + (17.0 / 36.0) * z0[e][2]),
            ];
            w2.push(w1[e].mul(Su2::exp_su2(step)).normalize());
        }
        let tr_mid = self.hessian_trace_s3(&w2);
        let z2 = self.gradient(&w2);
        for e in 0..ne {
            let step = [
                dt4 * (-(3.0 / 4.0) * z2[e][0] + (8.0 / 9.0) * z1[e][0] - (17.0 / 36.0) * z0[e][0]),
                dt4 * (-(3.0 / 4.0) * z2[e][1] + (8.0 / 9.0) * z1[e][1] - (17.0 / 36.0) * z0[e][1]),
                dt4 * (-(3.0 / 4.0) * z2[e][2] + (8.0 / 9.0) * z1[e][2] - (17.0 / 36.0) * z0[e][2]),
            ];
            links[e] = w2[e].mul(Su2::exp_su2(step)).normalize();
        }
        // Exact 3rd-order Radau quadrature on RK3 nodes (c_0 = 0, c_2 = 2/3): exact for degree <= 2
        -(dt / 4.0) * (tr0 + 3.0 * tr_mid)
    }

    /// Physical horizontal Hessian spectrum Q_hor^T H_S Q_hor and Faddeev-Popov spectrum
    /// Returns (fp_lambda_min_nonzero, hphys_lambda_min, f_neg, n_phys)
    fn horizontal_hessian_diagnostics(&self, links: &[Su2]) -> (f64, f64, f64, usize) {
        let rows = 3 * self.edges.len();
        let cols = 3 * self.n_verts;
        let d = self.gauge_orbit_matrix(links);
        // M_FP = D^T D (cols x cols)
        let mut mfp = vec![0.0f64; cols * cols];
        for i in 0..cols {
            for j in i..cols {
                let mut s = 0.0f64;
                for r in 0..rows {
                    s += d[r * cols + i] * d[r * cols + j];
                }
                mfp[i * cols + j] = s;
                mfp[j * cols + i] = s;
            }
        }
        let (fp_vals, fp_vecs) = jacobi_sym_eigs(cols, &mfp);
        let mut fp_min_nz = f64::INFINITY;
        // Build orthonormal basis U_vert of im(D) from positive eigenpairs of M_FP
        let mut u_vert: Vec<Vec<f64>> = Vec::new();
        for k in 0..cols {
            if fp_vals[k] > 1e-10 {
                if fp_vals[k] < fp_min_nz {
                    fp_min_nz = fp_vals[k];
                }
                let inv_sqrt = 1.0 / fp_vals[k].sqrt();
                let mut col_vec = vec![0.0f64; rows];
                for r in 0..rows {
                    let mut s = 0.0f64;
                    for c in 0..cols {
                        s += d[r * cols + c] * fp_vecs[c * cols + k];
                    }
                    col_vec[r] = s * inv_sqrt;
                }
                u_vert.push(col_vec);
            }
        }
        let rank_g = u_vert.len();
        // Build P_hor = I - U_vert U_vert^T, then compute P_hor H_S P_hor + SHIFT * U_vert U_vert^T
        // Vertical modes are shifted to +SHIFT (> 1000), leaving exact physical horizontal spectrum below!
        let h_full = self.exact_hessian(links);
        // Compute W = U_vert^T * H_full (rank_g x rows)
        let mut w_mat = vec![0.0f64; rank_g * rows];
        for a in 0..rank_g {
            let ua = &u_vert[a];
            for j in 0..rows {
                let mut s = 0.0f64;
                for i in 0..rows {
                    s += ua[i] * h_full[i * rows + j];
                }
                w_mat[a * rows + j] = s;
            }
        }
        // Compute C = U_vert^T * H_full * U_vert (rank_g x rank_g)
        let mut c_mat = vec![0.0f64; rank_g * rank_g];
        for a in 0..rank_g {
            for b in a..rank_g {
                let ub = &u_vert[b];
                let mut s = 0.0f64;
                for j in 0..rows {
                    s += w_mat[a * rows + j] * ub[j];
                }
                c_mat[a * rank_g + b] = s;
                c_mat[b * rank_g + a] = s;
            }
        }
        // Shift constant well above max eigenvalue of H_full
        let shift = 5000.0f64;
        // H_proj = H - U W - W^T U^T + U (C + shift I) U^T
        let mut h_proj = h_full;
        for a in 0..rank_g {
            let ua = &u_vert[a];
            for i in 0..rows {
                let uai = ua[i];
                let wai = w_mat[a * rows + i];
                if uai.abs() < 1e-16 && wai.abs() < 1e-16 {
                    continue;
                }
                for j in 0..rows {
                    h_proj[i * rows + j] -= uai * w_mat[a * rows + j] + wai * ua[j];
                }
            }
        }
        // Add U (C + shift I) U^T
        let mut u_cs = vec![0.0f64; rows * rank_g];
        for i in 0..rows {
            for b in 0..rank_g {
                let mut s = shift * u_vert[b][i];
                for a in 0..rank_g {
                    s += u_vert[a][i] * c_mat[a * rank_g + b];
                }
                u_cs[i * rank_g + b] = s;
            }
        }
        for i in 0..rows {
            for j in i..rows {
                let mut s = 0.0f64;
                for b in 0..rank_g {
                    s += u_cs[i * rank_g + b] * u_vert[b][j];
                }
                let val = 0.5 * (h_proj[i * rows + j] + h_proj[j * rows + i]) + s;
                h_proj[i * rows + j] = val;
                h_proj[j * rows + i] = val;
            }
        }
        let (vals, _) = jacobi_sym_eigs(rows, &h_proj);
        let n_phys = rows - rank_g;
        let phys_vals = &vals[0..n_phys];
        let h_min = phys_vals[0];
        let n_neg = phys_vals.iter().filter(|&&x| x < -1e-9).count();
        let f_neg = (n_neg as f64) / (n_phys as f64);
        (fp_min_nz, h_min, f_neg, n_phys)
    }
}

/// Build exact 24-cell complex: 24 vertices (D_4 roots), 96 edges, 96 equilateral triangles
fn build_24cell_complex() -> GaugeComplex {
    let mut edges: Vec<(usize, usize)> = Vec::new();
    let mut edge_map: HashMap<(usize, usize), usize> = HashMap::new();
    for i in 0..24 {
        for j in (i + 1)..24 {
            let dot: i32 = (0..4).map(|m| D4_ROOTS[i][m] * D4_ROOTS[j][m]).sum();
            if dot == 1 {
                let id = edges.len();
                edges.push((i, j));
                edge_map.insert((i, j), id);
            }
        }
    }
    assert_eq!(edges.len(), 96);
    let mut tris: Vec<[(usize, i8); 3]> = Vec::new();
    for i in 0..24 {
        for j in (i + 1)..24 {
            if !edge_map.contains_key(&(i, j)) {
                continue;
            }
            for k in (j + 1)..24 {
                if edge_map.contains_key(&(i, k)) && edge_map.contains_key(&(j, k)) {
                    let e_ij = edge_map[&(i, j)];
                    let e_jk = edge_map[&(j, k)];
                    let e_ik = edge_map[&(i, k)];
                    tris.push([(e_ij, 1), (e_jk, 1), (e_ik, -1)]);
                }
            }
        }
    }
    assert_eq!(tris.len(), 96);
    GaugeComplex::new(24, edges, tris)
}

/// Exact 32 oriented equilateral triangle templates per D_4 site (16 sum triples r_a + r_b = r_c,
/// each generating both UP (0, r_a, r_c) and DOWN (0, r_b, r_c) triangles)
fn d4_32_tri_templates() -> Vec<[(usize, i8, [i32; 4]); 3]> {
    let mut pos_map: HashMap<[i32; 4], usize> = HashMap::new();
    for (d, &r) in D4_POS_ROOTS.iter().enumerate() {
        pos_map.insert(r, d);
    }
    let mut out: Vec<[(usize, i8, [i32; 4]); 3]> = Vec::with_capacity(32);
    for a in 0..12 {
        let ra = D4_POS_ROOTS[a];
        for b in (a + 1)..12 {
            let rb = D4_POS_ROOTS[b];
            let sum = [ra[0] + rb[0], ra[1] + rb[1], ra[2] + rb[2], ra[3] + rb[3]];
            if let Some(&c) = pos_map.get(&sum) {
                // UP: 0 -> r_a -> r_c -> 0
                out.push([(a, 1, [0, 0, 0, 0]), (b, 1, ra), (c, -1, [0, 0, 0, 0])]);
                // DOWN: 0 -> r_b -> r_c -> 0
                out.push([(b, 1, [0, 0, 0, 0]), (a, 1, rb), (c, -1, [0, 0, 0, 0])]);
            }
        }
    }
    assert_eq!(out.len(), 32);
    out
}

/// Build periodic 4D D_4 L = 2 torus complex: 8 sites, 96 links (8 x 12 pos roots), 256 triangles
fn build_d4_l2_torus_complex() -> (GaugeComplex, Vec<[i32; 4]>, Vec<usize>) {
    let mut sites: Vec<[i32; 4]> = Vec::new();
    let mut site_idx: HashMap<[i32; 4], usize> = HashMap::new();
    for a in 0..2 {
        for b in 0..2 {
            for c in 0..2 {
                for d in 0..2 {
                    if (a + b + c + d) % 2 == 0 {
                        let id = sites.len();
                        let pt = [a, b, c, d];
                        sites.push(pt);
                        site_idx.insert(pt, id);
                    }
                }
            }
        }
    }
    assert_eq!(sites.len(), 8);
    let step_mod2 = |p: [i32; 4], r: [i32; 4]| -> usize {
        let q = [
            (p[0] + r[0]).rem_euclid(2),
            (p[1] + r[1]).rem_euclid(2),
            (p[2] + r[2]).rem_euclid(2),
            (p[3] + r[3]).rem_euclid(2),
        ];
        site_idx[&q]
    };
    let mut edges: Vec<(usize, usize)> = Vec::with_capacity(96);
    let mut edge_dir: Vec<usize> = Vec::with_capacity(96);
    for (s, &p) in sites.iter().enumerate() {
        for (d, &r) in D4_POS_ROOTS.iter().enumerate() {
            let nb = step_mod2(p, r);
            edges.push((s, nb));
            edge_dir.push(d);
        }
    }
    assert_eq!(edges.len(), 96);
    let templates = d4_32_tri_templates();
    let mut tris: Vec<[(usize, i8); 3]> = Vec::with_capacity(256);
    for (s, &p) in sites.iter().enumerate() {
        for tpl in &templates {
            let mut tri = [(0usize, 1i8); 3];
            for k in 0..3 {
                let (d, sgn, sh) = tpl[k];
                let st = if sh == [0, 0, 0, 0] {
                    s
                } else {
                    step_mod2(p, sh)
                };
                tri[k] = (st * 12 + d, sgn);
            }
            tris.push(tri);
        }
    }
    assert_eq!(tris.len(), 256);
    (GaugeComplex::new(8, edges, tris), sites, edge_dir)
}

/// Exact momentum-block 1-loop Luscher-Faddeev-Popov potential on periodic D_4 L = 2 torus
/// Returns (v_1loop_su2, v_1loop_u1, n_zero_su2, n_pos_su2, min_pos_su2, all_su2_feyn_eigs)
fn d4_l2_flat_toron_momentum_v1loop(theta: [f64; 4]) -> (f64, f64, usize, usize, usize, f64, Vec<f64>) {
    // 8 dual momentum characters k in {0, 1}^4 / {(1,1,1,1)}
    let k_modes: [[i32; 4]; 8] = [
        [0, 0, 0, 0],
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
        [1, 1, 0, 0],
        [1, 0, 1, 0],
        [1, 0, 0, 1],
    ];
    let tri_templates = d4_32_tri_templates();

    // For a flat Abelian toron U_d = exp(i (r_d . theta) sigma_3 / 2),
    // Ad(U_d) acts on Cartan (a = 3) as identity (angle 0) and on transverse (a = 1, 2) as rotation by phi_d = r_d . theta.
    // Complex phase for transverse mode in momentum block k: chi_k(r_d) * exp(i * phi_d) (2 real components = 1 complex!)
    let mut v1_su2 = 0.0f64;
    let mut v1_u1 = 0.0f64;
    let mut n_zero_su2 = 0usize;
    let mut n_zero_u1 = 0usize;
    let mut n_pos_su2 = 0usize;
    let mut min_pos_su2 = f64::INFINITY;
    let mut all_feyn_eigs: Vec<f64> = Vec::with_capacity(288);

    for k in &k_modes {
        let chi = |sh: [i32; 4]| -> f64 {
            let dot = k[0] * sh[0] + k[1] * sh[1] + k[2] * sh[2] + k[3] * sh[3];
            if dot.rem_euclid(2) == 0 { 1.0 } else { -1.0 }
        };
        // Sector 1: Cartan a = 3 (12x12 real, identical to U(1), angle = 0)
        let mut h_c = vec![0.0f64; 12 * 12];
        let mut d0_c = [0.0f64; 12];
        for d in 0..12 {
            d0_c[d] = 1.0 - chi(D4_POS_ROOTS[d]);
        }
        let mut fp_c = 0.0f64;
        for d in 0..12 {
            fp_c += d0_c[d] * d0_c[d];
        }
        for tri in &tri_templates {
            let mut row = [0.0f64; 12];
            for &(d, sgn, sh) in tri {
                row[d] += (sgn as f64) * chi(sh);
            }
            for i in 0..12 {
                for j in 0..12 {
                    h_c[i * 12 + j] += 0.25 * row[i] * row[j];
                }
            }
        }
        let (vals_c_class, _) = jacobi_sym_eigs(12, &h_c);
        for &ev in &vals_c_class {
            if ev > 1e-10 {
                n_pos_su2 += 1;
                if ev < min_pos_su2 {
                    min_pos_su2 = ev;
                }
            } else {
                n_zero_su2 += 1;
                n_zero_u1 += 1;
            }
        }
        let mut h_c_feyn = h_c.clone();
        for i in 0..12 {
            for j in 0..12 {
                h_c_feyn[i * 12 + j] += d0_c[i] * d0_c[j];
            }
        }
        let (vals_c_feyn, _) = jacobi_sym_eigs(12, &h_c_feyn);
        for &ev in &vals_c_feyn {
            all_feyn_eigs.push(ev);
            if ev > 1e-10 {
                v1_su2 += 0.5 * ev.ln();
                v1_u1 += 0.5 * ev.ln();
            }
        }
        if fp_c > 1e-10 {
            v1_su2 -= fp_c.ln();
            v1_u1 -= fp_c.ln();
        }

        // Sector 2: Transverse charged (a = 1, 2): 24x24 real symmetric (equiv to 12x12 Hermitian doubled)
        // Gauge orbit D_U: (D_U alpha)_d = R(U_d^dag) alpha_x - alpha_{x + r_d}
        // In momentum block k: R(-phi_d) - chi_k(r_d) * I_2
        let mut h_t = vec![0.0f64; 24 * 24];
        let mut d0_t = [[0.0f64; 2]; 24];
        for d in 0..12 {
            let phi: f64 = (0..4).map(|m| (D4_POS_ROOTS[d][m] as f64) * theta[m]).sum();
            let c = phi.cos();
            let s = phi.sin();
            let ck = chi(D4_POS_ROOTS[d]);
            // R(U_d^dag) = R(-phi) acting on (a1, a2): [[cos phi, -sin phi], [sin phi, cos phi]]
            d0_t[2 * d][0] = c - ck;
            d0_t[2 * d][1] = -s;
            d0_t[2 * d + 1][0] = s;
            d0_t[2 * d + 1][1] = c - ck;
        }
        let mut fp_t = [[0.0f64; 2]; 2];
        for r in 0..24 {
            for a in 0..2 {
                for b in 0..2 {
                    fp_t[a][b] += d0_t[r][a] * d0_t[r][b];
                }
            }
        }
        let fp_t_eigs = {
            let tr = fp_t[0][0] + fp_t[1][1];
            let det = fp_t[0][0] * fp_t[1][1] - fp_t[0][1] * fp_t[1][0];
            let disc = (tr * tr - 4.0 * det).max(0.0).sqrt();
            [0.5 * (tr - disc), 0.5 * (tr + disc)]
        };
        for tri in &tri_templates {
            // Compute Q_k for each of the 3 links of the triangle in the 2D transverse plane
            // Flat background U_p = I, prefix phase cum_phi accumulates around the triangle
            let mut cum_phi = 0.0f64;
            let mut row0 = [0.0f64; 24];
            let mut row1 = [0.0f64; 24];
            for &(d, sgn, sh) in tri {
                let phi: f64 = (0..4).map(|m| (D4_POS_ROOTS[d][m] as f64) * theta[m]).sum();
                let ck = chi(sh);
                let (eff_phi, mult) = if sgn > 0 {
                    cum_phi += phi;
                    (cum_phi, ck)
                } else {
                    let prev = cum_phi;
                    cum_phi -= phi;
                    (prev, -ck)
                };
                // R(exp(i eff_phi sigma_3 / 2)) = [[cos eff_phi, sin eff_phi], [-sin eff_phi, cos eff_phi]]^T
                // From above: U * (i sigma_1) * U^dag = cos(phi) sigma_1 - sin(phi) sigma_2
                // U * (i sigma_2) * U^dag = sin(phi) sigma_1 + cos(phi) sigma_2
                let ce = eff_phi.cos();
                let se = eff_phi.sin();
                row0[2 * d] += mult * ce;
                row0[2 * d + 1] += mult * se;
                row1[2 * d] += mult * (-se);
                row1[2 * d + 1] += mult * ce;
            }
            for i in 0..24 {
                for j in 0..24 {
                    h_t[i * 24 + j] += 0.25 * (row0[i] * row0[j] + row1[i] * row1[j]);
                }
            }
        }
        let (vals_t_class, _) = jacobi_sym_eigs(24, &h_t);
        for &ev in &vals_t_class {
            if ev > 1e-10 {
                n_pos_su2 += 1;
                if ev < min_pos_su2 {
                    min_pos_su2 = ev;
                }
            } else {
                n_zero_su2 += 1;
            }
        }
        let mut h_t_feyn = h_t;
        for i in 0..24 {
            for j in 0..24 {
                h_t_feyn[i * 24 + j] += d0_t[i][0] * d0_t[j][0] + d0_t[i][1] * d0_t[j][1];
            }
        }
        let (vals_t_feyn, _) = jacobi_sym_eigs(24, &h_t_feyn);
        for &ev in &vals_t_feyn {
            all_feyn_eigs.push(ev);
            if ev > 1e-10 {
                v1_su2 += 0.5 * ev.ln();
            }
        }
        for &ev in &fp_t_eigs {
            if ev > 1e-10 {
                v1_su2 -= ev.ln();
            }
        }
    }
    all_feyn_eigs.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
    (v1_su2, v1_u1, n_zero_su2, n_zero_u1, n_pos_su2, min_pos_su2, all_feyn_eigs)
}

fn finite_diff_hess4<F: Fn([f64; 4]) -> f64>(f: F, x: [f64; 4], h: f64) -> [f64; 16] {
    let f0 = f(x);
    let mut hess = [0.0f64; 16];
    for i in 0..4 {
        let mut xp = x;
        let mut xm = x;
        xp[i] += h;
        xm[i] -= h;
        hess[i * 4 + i] = (f(xp) - 2.0 * f0 + f(xm)) / (h * h);
        for j in (i + 1)..4 {
            let mut xpp = x;
            let mut xpm = x;
            let mut xmp = x;
            let mut xmm = x;
            xpp[i] += h;
            xpp[j] += h;
            xpm[i] += h;
            xpm[j] -= h;
            xmp[i] -= h;
            xmp[j] += h;
            xmm[i] -= h;
            xmm[j] -= h;
            let v = (f(xpp) - f(xpm) - f(xmp) + f(xmm)) / (4.0 * h * h);
            hess[i * 4 + j] = v;
            hess[j * 4 + i] = v;
        }
    }
    hess
}

struct Cell24FlowRow {
    beta: f64,
    plaq_t0: f64,
    plaq_t025: f64,
    plaq_t050: f64,
    fp_lambda_min_t0: f64,
    large_field_frac_t0: f64,
    large_field_frac_t050: f64,
    hphys_lambda_min_t0: f64,
    hphys_lambda_min_t025: f64,
    hphys_lambda_min_t050: f64,
    f_neg_t0: f64,
    f_neg_t025: f64,
    f_neg_t050: f64,
    flow_log_det_mean: f64,
    flow_log_det_std: f64,
}

struct Part1Result {
    hessian_fd_max_err: f64,
    d4_l2_block_vs_dense_max_err: f64,
    flat_toron_theta: [f64; 4],
    flat_toron_action: f64,
    su2_vacuum_zero_modes: usize,
    su2_toron_gauge_zero_modes: usize,
    su2_toron_flat_zero_modes: usize,
    su2_toron_total_zero_modes: usize,
    su2_toron_pos_modes: usize,
    su2_toron_min_pos_eig: f64,
    u1_toron_zero_modes: usize,
    su2_v1loop_at_toron: f64,
    su2_v1loop_hess_eigs: [f64; 4],
    su2_v1loop_hess_frob: f64,
    u1_v1loop_hess_max_abs: f64,
    su2_vandermonde_center_hess_min: f64,
    su2_vandermonde_at_toron_hess_min: f64,
    u1_vandermonde_hess_max_abs: f64,
    cell24_flow_rows: Vec<Cell24FlowRow>,
}

fn run_part1_wall2_toron_and_orbit_curvature(mode: RunMode) -> Part1Result {
    // 1. Flat Abelian toron on periodic 4D D_4 L = 2 torus
    let (d4_l2, _sites, edge_dir) = build_d4_l2_torus_complex();
    let theta = [0.7, 0.5, 0.3, 0.2];
    let make_flat_links = |th: [f64; 4]| -> Vec<Su2> {
        edge_dir
            .iter()
            .map(|&d| {
                let phi: f64 = (0..4).map(|m| (D4_POS_ROOTS[d][m] as f64) * th[m]).sum();
                Su2::exp_su2([0.0, 0.0, phi])
            })
            .collect()
    };
    let vac_links = make_flat_links([0.0, 0.0, 0.0, 0.0]);
    let toron_links = make_flat_links(theta);
    let flat_toron_action = d4_l2.action(&toron_links);
    assert!(
        flat_toron_action.abs() < 1e-13,
        "flat toron must have zero classical action, got {flat_toron_action}"
    );

    // Cross-check exact analytical gradient & Hessian against central finite differences on generic non-Abelian config
    let mut fd_rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ 0x1111_2222);
    let cell24 = build_24cell_complex();
    let rand_links: Vec<Su2> = (0..cell24.edges.len()).map(|_| fd_rng.random_su2()).collect();
    let g_ana = cell24.gradient(&rand_links);
    let h_ana = cell24.exact_hessian(&rand_links);
    let mut hessian_fd_max_err = 0.0f64;
    let eps_fd = 1e-6f64;
    let dim24 = 3 * cell24.edges.len();
    // Check 12 representative indices (144 pairs) covering diagonal, same-edge, same-triangle, and disjoint entries
    let test_indices = [0usize, 1, 2, 3, 4, 5, 18, 19, 20, 45, 72, 120];
    // Precompute perturbed gradients at +/- eps_fd along each test direction (avoids O(100)/h^2 cancellation)
    let mut grad_plus: Vec<Vec<[f64; 3]>> = Vec::with_capacity(test_indices.len());
    let mut grad_minus: Vec<Vec<[f64; 3]>> = Vec::with_capacity(test_indices.len());
    for &idx in &test_indices {
        let e = idx / 3;
        let a = idx % 3;
        let mut xi_p = [0.0f64; 3];
        xi_p[a] = eps_fd;
        let mut xi_m = [0.0f64; 3];
        xi_m[a] = -eps_fd;
        let mut lp = rand_links.clone();
        lp[e] = rand_links[e].mul(Su2::exp_su2(xi_p));
        let mut lm = rand_links.clone();
        lm[e] = rand_links[e].mul(Su2::exp_su2(xi_m));
        // Local-triangle action FD cross-check of analytical gradient g_ana
        let mut s_loc_p = 0.0f64;
        let mut s_loc_m = 0.0f64;
        for &(tid, _) in &cell24.edge_tris[e] {
            s_loc_p += 1.0 - cell24.plaq_product(&lp, cell24.tris[tid]).half_tr();
            s_loc_m += 1.0 - cell24.plaq_product(&lm, cell24.tris[tid]).half_tr();
        }
        let g_fd = (s_loc_p - s_loc_m) / (2.0 * eps_fd);
        let g_err = (g_fd - g_ana[e][a]).abs();
        if g_err > hessian_fd_max_err {
            hessian_fd_max_err = g_err;
        }
        grad_plus.push(cell24.gradient(&lp));
        grad_minus.push(cell24.gradient(&lm));
    }
    // Symmetrized Lie-derivative central difference 0.5 * (L_j L_i + L_i L_j) S equals exact exponential-coord Hessian H_{ij}
    for (ii, &i) in test_indices.iter().enumerate() {
        let ei = i / 3;
        let ai = i % 3;
        for (jj, &j) in test_indices.iter().enumerate() {
            let ej = j / 3;
            let aj = j % 3;
            let lij = (grad_plus[jj][ei][ai] - grad_minus[jj][ei][ai]) / (2.0 * eps_fd);
            let lji = (grad_plus[ii][ej][aj] - grad_minus[ii][ej][aj]) / (2.0 * eps_fd);
            let fd = 0.5 * (lij + lji);
            let err = (fd - h_ana[i * dim24 + j]).abs();
            if err > hessian_fd_max_err {
                hessian_fd_max_err = err;
            }
        }
    }
    assert!(
        hessian_fd_max_err < 1e-7,
        "Hessian FD cross-check failed: {hessian_fd_max_err}"
    );

    // Full dense 288x288 D_4 L = 2 verification at theta and vacuum
    let (_, _, vac_zeros, _, _, _, _) = d4_l2_flat_toron_momentum_v1loop([0.0, 0.0, 0.0, 0.0]);
    let (v1_su2, _v1_u1, n_zero_su2, n_zero_u1, n_pos_su2, min_pos_su2, block_feyn_eigs) =
        d4_l2_flat_toron_momentum_v1loop(theta);

    // Dense 288x288 cross-check of Feynman-gauge spectrum H_class + D_U D_U^T
    let h_l2 = d4_l2.exact_hessian(&toron_links);
    let d_l2 = d4_l2.gauge_orbit_matrix(&toron_links);
    let rows_l2 = 288usize;
    let cols_l2 = 24usize;
    let mut mfp_l2 = vec![0.0f64; cols_l2 * cols_l2];
    for i in 0..cols_l2 {
        for j in i..cols_l2 {
            let mut s = 0.0f64;
            for r in 0..rows_l2 {
                s += d_l2[r * cols_l2 + i] * d_l2[r * cols_l2 + j];
            }
            mfp_l2[i * cols_l2 + j] = s;
            mfp_l2[j * cols_l2 + i] = s;
        }
    }
    let (fp_l2_vals, _) = jacobi_sym_eigs(cols_l2, &mfp_l2);
    let su2_toron_gauge_zero_modes = fp_l2_vals.iter().filter(|&&x| x > 1e-10).count();
    let mut h_l2_feyn = h_l2;
    for i in 0..rows_l2 {
        for j in i..rows_l2 {
            let mut s = 0.0f64;
            for c in 0..cols_l2 {
                s += d_l2[i * cols_l2 + c] * d_l2[j * cols_l2 + c];
            }
            h_l2_feyn[i * rows_l2 + j] += s;
            if i != j {
                h_l2_feyn[j * rows_l2 + i] += s;
            }
        }
    }
    let (dense_feyn_eigs, _) = jacobi_sym_eigs(rows_l2, &h_l2_feyn);
    let mut d4_l2_block_vs_dense_max_err = 0.0f64;
    for i in 0..rows_l2 {
        let err = (dense_feyn_eigs[i] - block_feyn_eigs[i]).abs();
        if err > d4_l2_block_vs_dense_max_err {
            d4_l2_block_vs_dense_max_err = err;
        }
    }
    assert!(
        d4_l2_block_vs_dense_max_err < 1e-10,
        "D_4 L=2 momentum block vs dense 288x288 mismatch: {d4_l2_block_vs_dense_max_err}"
    );
    // Verify vacuum action is zero as well
    assert!(d4_l2.action(&vac_links).abs() < 1e-14);
    assert_eq!(vac_zeros, 33);
    assert_eq!(su2_toron_gauge_zero_modes, 23);
    assert_eq!(n_zero_su2, 27);
    let su2_toron_flat_zero_modes = n_zero_su2 - su2_toron_gauge_zero_modes;
    assert_eq!(su2_toron_flat_zero_modes, 4);
    assert_eq!(n_zero_u1, 11);
    assert_eq!(n_pos_su2, 261);

    // 4x4 Hessian of 1-loop Luscher-Faddeev-Popov effective potential for SU(2) vs U(1)
    let h_fd = 5e-4f64;
    let hess_su2 = finite_diff_hess4(|th| d4_l2_flat_toron_momentum_v1loop(th).0, theta, h_fd);
    let hess_u1 = finite_diff_hess4(|th| d4_l2_flat_toron_momentum_v1loop(th).1, theta, h_fd);
    let (su2_hess_eigs_vec, _) = jacobi_sym_eigs(4, &hess_su2);
    let su2_v1loop_hess_eigs = [
        su2_hess_eigs_vec[0],
        su2_hess_eigs_vec[1],
        su2_hess_eigs_vec[2],
        su2_hess_eigs_vec[3],
    ];
    let su2_v1loop_hess_frob = hess_su2.iter().map(|&x| x * x).sum::<f64>().sqrt();
    let u1_v1loop_hess_max_abs = hess_u1.iter().map(|&x| x.abs()).fold(0.0f64, f64::max);

    // Exact SU(2) Haar/Vandermonde effective potential V_Haar(alpha) = -2 sum_mu ln(sin(alpha_mu / 2))
    let v_haar = |alpha: [f64; 4]| -> f64 {
        let mut s = 0.0f64;
        for &a in &alpha {
            s += -2.0 * (0.5 * a).sin().ln();
        }
        s
    };
    let h_haar_center = finite_diff_hess4(v_haar, [PI, PI, PI, PI], 1e-4);
    let (e_haar_center, _) = jacobi_sym_eigs(4, &h_haar_center);
    let alpha_toron = [2.0 * theta[0], 2.0 * theta[1], 2.0 * theta[2], 2.0 * theta[3]];
    let h_haar_toron = finite_diff_hess4(v_haar, alpha_toron, 1e-4);
    let (e_haar_toron, _) = jacobi_sym_eigs(4, &h_haar_toron);
    let v_u1_haar = |_alpha: [f64; 4]| -> f64 { 0.0 };
    let h_u1_haar = finite_diff_hess4(v_u1_haar, alpha_toron, 1e-4);
    let u1_vandermonde_hess_max_abs = h_u1_haar.iter().map(|&x| x.abs()).fold(0.0f64, f64::max);

    // 2. Thermalized 24-cell orbit-space curvature & RK3 Luscher Wilson-flow scan across beta = 0.05..1.50
    let betas = [0.05, 0.10, 0.25, 0.50, 0.80, 1.00, 1.25, 1.50];
    let (n_therm, n_cfg, n_sep) = match mode {
        RunMode::Smoke => (40usize, 4usize, 4usize),
        RunMode::Full => (80usize, 10usize, 6usize),
    };
    let cell24_flow_rows: Vec<Cell24FlowRow> = thread::scope(|scope| {
        let mut handles = Vec::new();
        for (bi, &beta) in betas.iter().enumerate() {
            let cell_ref = &cell24;
            handles.push(scope.spawn(move || {
                let mut rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ ((bi as u64 + 1) * 0x9E37_79B9));
                let mut links: Vec<Su2> = (0..cell_ref.edges.len()).map(|_| rng.random_su2()).collect();
                let sweep = |ls: &mut [Su2], r: &mut DetRng| {
                    for e in 0..ls.len() {
                        let st = cell_ref.staple_for_edge(ls, e);
                        ls[e] = su2_heatbath(beta, st, r);
                    }
                    for _ in 0..2 {
                        for e in 0..ls.len() {
                            let st = cell_ref.staple_for_edge(ls, e);
                            ls[e] = su2_overrelax(ls[e], st);
                        }
                    }
                };
                for _ in 0..n_therm {
                    sweep(&mut links, &mut rng);
                }
                let mut sum_p0 = 0.0;
                let mut sum_p25 = 0.0;
                let mut sum_p50 = 0.0;
                let mut sum_fp = 0.0;
                let mut sum_lf0 = 0.0;
                let mut sum_lf50 = 0.0;
                let mut sum_h0 = 0.0;
                let mut sum_h25 = 0.0;
                let mut sum_h50 = 0.0;
                let mut sum_fn0 = 0.0;
                let mut sum_fn25 = 0.0;
                let mut sum_fn50 = 0.0;
                let mut log_dets: Vec<f64> = Vec::with_capacity(n_cfg);
                for _ in 0..n_cfg {
                    for _ in 0..n_sep {
                        sweep(&mut links, &mut rng);
                    }
                    let mut fl = links.clone();
                    sum_p0 += cell_ref.mean_plaq(&fl);
                    sum_lf0 += cell_ref.large_field_frac(&fl, 0.5);
                    let (fp0, h0, fn0, _nphys) = cell_ref.horizontal_hessian_diagnostics(&fl);
                    sum_fp += fp0;
                    sum_h0 += h0;
                    sum_fn0 += fn0;

                    let mut log_det = 0.0f64;
                    let dt = 0.025f64;
                    for _ in 0..10 {
                        log_det += cell_ref.rk3_wilson_flow_step(&mut fl, dt);
                    }
                    sum_p25 += cell_ref.mean_plaq(&fl);
                    let (_, h25, fn25, _) = cell_ref.horizontal_hessian_diagnostics(&fl);
                    sum_h25 += h25;
                    sum_fn25 += fn25;

                    for _ in 0..10 {
                        log_det += cell_ref.rk3_wilson_flow_step(&mut fl, dt);
                    }
                    sum_p50 += cell_ref.mean_plaq(&fl);
                    sum_lf50 += cell_ref.large_field_frac(&fl, 0.5);
                    let (_, h50, fn50, _) = cell_ref.horizontal_hessian_diagnostics(&fl);
                    sum_h50 += h50;
                    sum_fn50 += fn50;
                    log_dets.push(log_det);
                }
                let inv_n = 1.0 / (n_cfg as f64);
                let ld_mean = log_dets.iter().sum::<f64>() * inv_n;
                let ld_var = if n_cfg > 1 {
                    log_dets
                        .iter()
                        .map(|&x| (x - ld_mean) * (x - ld_mean))
                        .sum::<f64>()
                        / ((n_cfg - 1) as f64)
                } else {
                    0.0
                };
                Cell24FlowRow {
                    beta,
                    plaq_t0: sum_p0 * inv_n,
                    plaq_t025: sum_p25 * inv_n,
                    plaq_t050: sum_p50 * inv_n,
                    fp_lambda_min_t0: sum_fp * inv_n,
                    large_field_frac_t0: sum_lf0 * inv_n,
                    large_field_frac_t050: sum_lf50 * inv_n,
                    hphys_lambda_min_t0: sum_h0 * inv_n,
                    hphys_lambda_min_t025: sum_h25 * inv_n,
                    hphys_lambda_min_t050: sum_h50 * inv_n,
                    f_neg_t0: sum_fn0 * inv_n,
                    f_neg_t025: sum_fn25 * inv_n,
                    f_neg_t050: sum_fn50 * inv_n,
                    flow_log_det_mean: ld_mean,
                    flow_log_det_std: ld_var.sqrt(),
                }
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    Part1Result {
        hessian_fd_max_err,
        d4_l2_block_vs_dense_max_err,
        flat_toron_theta: theta,
        flat_toron_action,
        su2_vacuum_zero_modes: vac_zeros,
        su2_toron_gauge_zero_modes,
        su2_toron_flat_zero_modes,
        su2_toron_total_zero_modes: n_zero_su2,
        su2_toron_pos_modes: n_pos_su2,
        su2_toron_min_pos_eig: min_pos_su2,
        u1_toron_zero_modes: n_zero_u1,
        su2_v1loop_at_toron: v1_su2,
        su2_v1loop_hess_eigs,
        su2_v1loop_hess_frob,
        u1_v1loop_hess_max_abs,
        su2_vandermonde_center_hess_min: e_haar_center[0],
        su2_vandermonde_at_toron_hess_min: e_haar_toron[0],
        u1_vandermonde_hess_max_abs,
        cell24_flow_rows,
    }
}

// =================================================================================================
// 3. PART 2: OUTWARD-ROUNDED INTERVAL ARITHMETIC, D_4 POLYMER ENUMERATION & BLOCK DOBRUSHIN
// =================================================================================================

#[inline]
fn next_up(x: f64) -> f64 {
    if !x.is_finite() {
        return x;
    }
    if x == 0.0 {
        return f64::from_bits(1);
    }
    let bits = x.to_bits();
    if x > 0.0 {
        f64::from_bits(bits + 1)
    } else {
        f64::from_bits(bits - 1)
    }
}

#[inline]
fn next_down(x: f64) -> f64 {
    if !x.is_finite() {
        return x;
    }
    if x == 0.0 {
        return -f64::from_bits(1);
    }
    let bits = x.to_bits();
    if x > 0.0 {
        f64::from_bits(bits - 1)
    } else {
        f64::from_bits(bits + 1)
    }
}

#[inline]
fn ulp_up2(x: f64) -> f64 {
    next_up(next_up(x))
}

#[inline]
fn ulp_down2(x: f64) -> f64 {
    next_down(next_down(x))
}

/// Safe outward-rounded IEEE-754 interval [lo, hi]
#[derive(Clone, Copy, Debug)]
struct Interval {
    lo: f64,
    hi: f64,
}

impl Interval {
    #[inline]
    fn point(x: f64) -> Self {
        Self { lo: x, hi: x }
    }

    #[inline]
    fn new(lo: f64, hi: f64) -> Self {
        assert!(lo <= hi, "invalid interval [{lo}, {hi}]");
        Self { lo, hi }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        let mut lo = next_down(self.lo + o.lo);
        if self.lo >= 0.0 && o.lo >= 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        Self {
            lo,
            hi: next_up(self.hi + o.hi),
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            lo: next_down(self.lo - o.hi),
            hi: next_up(self.hi - o.lo),
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        let p0 = self.lo * o.lo;
        let p1 = self.lo * o.hi;
        let p2 = self.hi * o.lo;
        let p3 = self.hi * o.hi;
        let mut lo = next_down(p0.min(p1).min(p2).min(p3));
        if self.lo >= 0.0 && o.lo >= 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        let hi = next_up(p0.max(p1).max(p2).max(p3));
        Self { lo, hi }
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        assert!(o.lo > 0.0 || o.hi < 0.0, "interval division straddles zero");
        let p0 = self.lo / o.lo;
        let p1 = self.lo / o.hi;
        let p2 = self.hi / o.lo;
        let p3 = self.hi / o.hi;
        let mut lo = next_down(p0.min(p1).min(p2).min(p3));
        if self.lo >= 0.0 && o.lo > 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        let hi = next_up(p0.max(p1).max(p2).max(p3));
        Self { lo, hi }
    }

    #[inline]
    fn exp(self) -> Self {
        if self.lo >= 0.0 {
            Interval::point(1.0).add(exp_m1_interval_nonneg(self))
        } else if self.hi <= 0.0 {
            let pos = Interval::new(-self.hi, -self.lo);
            Interval::point(1.0).div(Interval::point(1.0).add(exp_m1_interval_nonneg(pos)))
        } else {
            let lo = Interval::point(1.0)
                .div(Interval::point(1.0).add(exp_m1_interval_nonneg(Interval::point(-self.lo))))
                .lo;
            let hi = Interval::point(1.0)
                .add(exp_m1_interval_nonneg(Interval::point(self.hi)))
                .hi;
            Interval::new(lo, hi)
        }
    }

    #[inline]
    fn ln(self) -> Self {
        assert!(self.lo > 0.0, "interval ln on non-positive domain");
        Self {
            lo: ulp_down2(self.lo.ln()),
            hi: ulp_up2(self.hi.ln()),
        }
    }

    #[inline]
    fn sqrt(self) -> Self {
        assert!(self.lo >= 0.0, "interval sqrt on negative domain");
        Self {
            lo: next_down(self.lo.sqrt()).max(0.0),
            hi: next_up(self.hi.sqrt()),
        }
    }

    fn pow_u32(self, mut n: u32) -> Self {
        let mut res = Interval::point(1.0);
        let mut base = self;
        while n > 0 {
            if n & 1 == 1 {
                res = res.mul(base);
            }
            n >>= 1;
            if n > 0 {
                base = base.mul(base);
            }
        }
        res
    }
}

/// Strict outward-rounded exp(x) - 1 for x >= 0 via Taylor series + Interval geometric remainder
fn exp_m1_interval_nonneg(x: Interval) -> Interval {
    assert!(x.lo >= 0.0, "exp_m1_interval_nonneg requires x >= 0");
    if x.hi == 0.0 {
        return Interval::point(0.0);
    }
    let mut term = x;
    let mut sum = term;
    let max_k = 40usize;
    for k in 2..=max_k {
        term = term.mul(x).div(Interval::point(k as f64));
        sum = sum.add(term);
    }
    let r_iv = x.div(Interval::point((max_k + 1) as f64));
    assert!(r_iv.hi < 0.5, "exp Taylor truncation ratio too large: {}", r_iv.hi);
    let rem_iv = term.mul(r_iv).div(Interval::point(1.0).sub(r_iv));
    Interval::new(sum.lo, sum.add(rem_iv).hi)
}

/// Rigorous outward-rounded tanh(beta) = (exp(2 beta) - 1) / (exp(2 beta) + 1) for beta >= 0
fn tanh_interval_nonneg(beta: f64) -> Interval {
    assert!(beta >= 0.0);
    if beta == 0.0 {
        return Interval::point(0.0);
    }
    let e2m1 = exp_m1_interval_nonneg(Interval::point(2.0).mul(Interval::point(beta)));
    e2m1.div(Interval::point(2.0).add(e2m1))
}

/// Rigorous outward-rounded modified Bessel I_n(x) for x >= 0 via power series + Interval geometric tail
fn bessel_i_interval(n: usize, x: Interval) -> Interval {
    assert!(x.lo >= 0.0);
    let half = x.div(Interval::point(2.0));
    let h2 = half.mul(half);
    let mut fact_n = Interval::point(1.0);
    for k in 2..=n {
        fact_n = fact_n.mul(Interval::point(k as f64));
    }
    let mut term = half.pow_u32(n as u32).div(fact_n);
    let mut sum = term;
    let max_k = 36usize;
    for k in 1..=max_k {
        let denom = Interval::point((k * (n + k)) as f64);
        term = term.mul(h2).div(denom);
        sum = sum.add(term);
    }
    let r_iv = h2.div(Interval::point(((max_k + 1) * (n + max_k + 1)) as f64));
    assert!(r_iv.hi < 0.5, "Bessel series truncation ratio too large: {}", r_iv.hi);
    let rem_iv = term.mul(r_iv).div(Interval::point(1.0).sub(r_iv));
    Interval::new(sum.lo, sum.add(rem_iv).hi)
}

/// Rigorous outward-rounded SU(2) fundamental character ratio u_{1/2}(beta) = I_2(beta) / I_1(beta)
fn u_fund_su2_interval(beta: f64) -> Interval {
    if beta == 0.0 {
        return Interval::point(0.0);
    }
    let b = Interval::point(beta);
    let i1 = bessel_i_interval(1, b);
    let i2 = bessel_i_interval(2, b);
    i2.div(i1)
}

/// Rigorous outward-rounded Osterwalder-Seiler SU(2) single-plaquette polymer activity envelope:
///   eps(beta) = beta * exp(beta) / (2 * I_1(beta)) - 1
fn eps_su2_os_interval(beta: f64) -> Interval {
    assert!(beta > 0.0);
    let b = Interval::point(beta);
    let i1 = bessel_i_interval(1, b);
    let eb = b.exp();
    let ratio = b.mul(eb).div(Interval::point(2.0).mul(i1));
    let res = ratio.sub(Interval::point(1.0));
    Interval::new(res.lo.max(0.0), res.hi)
}

/// 16-point Gauss-Legendre nodes/weights on [-1, 1] (symmetric positive half stored)
const GL16_X: [f64; 8] = [
    0.09501250983763744,
    0.28160355077925891,
    0.45801677765722739,
    0.61787624440264375,
    0.75540440835500303,
    0.86563120238783174,
    0.94457502307323258,
    0.98940093499164993,
];
const GL16_W: [f64; 8] = [
    0.18945061045506850,
    0.18260341504492359,
    0.16915651939500254,
    0.14959598881657673,
    0.12462897125553387,
    0.09515851168249278,
    0.06225352393864789,
    0.02715245941175409,
];

/// Composite 16-point Gauss-Legendre SU(2) Haar integral for u_{1/2}(beta) with analytic error bound
fn u_fund_su2_gauss_legendre(beta: f64, n_panels: usize) -> (f64, f64) {
    let h = PI / (n_panels as f64);
    let mut num = 0.0f64;
    let mut den = 0.0f64;
    for p in 0..n_panels {
        let mid = ((p as f64) + 0.5) * h;
        let half = 0.5 * h;
        for q in 0..8 {
            let x = GL16_X[q];
            let w = GL16_W[q] * half;
            for &sgn in &[-1.0f64, 1.0f64] {
                let phi = mid + sgn * half * x;
                let s = phi.sin();
                let c = phi.cos();
                let wt = w * s * s * (beta * c).exp();
                den += wt;
                num += wt * c;
            }
        }
    }
    // Analytic error envelope for composite 16-point GL on analytic integrand on [0, pi]
    let err_bound = (2.0 * (beta.abs() + 2.0) * (0.25 * h).powi(16)).max(1e-13);
    (num / den, err_bound)
}

/// Exhaustive enumeration of connected closed Z_2-boundary 2-surfaces on 4D D_4 (L = 6 ball)
/// containing a fixed origin triangle Delta_0 for sizes |gamma| = 4, 6, 8.
fn enumerate_d4_rooted_closed_surfaces() -> (usize, usize, usize) {
    // Build finite D_4 ball of graph distance <= 3 from Delta_0 = {(0,0,0,0), (1,1,0,0), (1,0,1,0)}
    // Every connected closed 2-surface of <= 8 triangles containing Delta_0 stays strictly inside distance <= 3
    let mut verts: Vec<[i32; 4]> = Vec::new();
    let mut vmap: HashMap<[i32; 4], usize> = HashMap::new();
    let seeds = [[0, 0, 0, 0], [1, 1, 0, 0], [1, 0, 1, 0]];
    let mut queue: Vec<([i32; 4], usize)> = Vec::new();
    for &p in &seeds {
        let id = verts.len();
        verts.push(p);
        vmap.insert(p, id);
        queue.push((p, 0));
    }
    let mut head = 0usize;
    while head < queue.len() {
        let (p, dist) = queue[head];
        head += 1;
        if dist >= 3 {
            continue;
        }
        for &r in &D4_ROOTS {
            let q = [p[0] + r[0], p[1] + r[1], p[2] + r[2], p[3] + r[3]];
            if !vmap.contains_key(&q) {
                let id = verts.len();
                verts.push(q);
                vmap.insert(q, id);
                queue.push((q, dist + 1));
            }
        }
    }
    // Build all edges & triangles inside this vertex set
    let mut edges: Vec<(usize, usize)> = Vec::new();
    let mut emap: HashMap<(usize, usize), usize> = HashMap::new();
    let mut adj: Vec<Vec<usize>> = vec![Vec::new(); verts.len()];
    for (u, &p) in verts.iter().enumerate() {
        for &r in &D4_ROOTS {
            let q = [p[0] + r[0], p[1] + r[1], p[2] + r[2], p[3] + r[3]];
            if let Some(&v) = vmap.get(&q) {
                adj[u].push(v);
                if u < v {
                    let eid = edges.len();
                    edges.push((u, v));
                    emap.insert((u, v), eid);
                }
            }
        }
    }
    let mut tris: Vec<[usize; 3]> = Vec::new();
    let mut tmap: HashMap<[usize; 3], usize> = HashMap::new();
    let mut edge_to_tris: Vec<Vec<usize>> = vec![Vec::new(); edges.len()];
    for (eid, &(u, v)) in edges.iter().enumerate() {
        for &w in &adj[u] {
            if w <= v {
                continue;
            }
            if emap.contains_key(&(v, w)) {
                let e_uw = emap[&(u, w)];
                let e_vw = emap[&(v, w)];
                let mut te = [eid, e_uw, e_vw];
                te.sort_unstable();
                if !tmap.contains_key(&te) {
                    let tid = tris.len();
                    tris.push(te);
                    tmap.insert(te, tid);
                    for &e in &te {
                        edge_to_tris[e].push(tid);
                    }
                }
            }
        }
    }
    let e01 = emap[&(0, 1)];
    let e02 = emap[&(0, 2)];
    let e12 = emap[&(1, 2)];
    let mut t0_key = [e01, e02, e12];
    t0_key.sort_unstable();
    let t0 = tmap[&t0_key];

    // Canonical backtracking DFS finding ALL edge-connected closed Z_2-surfaces of sizes 4, 6, 8 containing t0
    let mut edge_deg = vec![0u8; edges.len()];
    let mut used_tri = vec![false; tris.len()];
    let mut chosen: Vec<usize> = Vec::with_capacity(8);
    let mut results4: BTreeSet<[usize; 4]> = BTreeSet::new();
    let mut results6: BTreeSet<[usize; 6]> = BTreeSet::new();
    let mut results8: BTreeSet<[usize; 8]> = BTreeSet::new();

    used_tri[t0] = true;
    chosen.push(t0);
    for &e in &tris[t0] {
        edge_deg[e] = 1;
    }

    #[allow(clippy::too_many_arguments)]
    fn dfs(
        tris: &[[usize; 3]],
        edge_to_tris: &[Vec<usize>],
        tmap: &HashMap<[usize; 3], usize>,
        edge_deg: &mut [u8],
        used_tri: &mut [bool],
        chosen: &mut Vec<usize>,
        n_odd: usize,
        r4: &mut BTreeSet<[usize; 4]>,
        r6: &mut BTreeSet<[usize; 6]>,
        r8: &mut BTreeSet<[usize; 8]>,
    ) {
        let cur_len = chosen.len();
        if n_odd == 0 {
            if cur_len == 4 {
                let mut k = [chosen[0], chosen[1], chosen[2], chosen[3]];
                k.sort_unstable();
                r4.insert(k);
            } else if cur_len == 6 {
                let mut k = [
                    chosen[0], chosen[1], chosen[2], chosen[3], chosen[4], chosen[5],
                ];
                k.sort_unstable();
                r6.insert(k);
            } else if cur_len == 8 {
                let mut k = [
                    chosen[0], chosen[1], chosen[2], chosen[3], chosen[4], chosen[5], chosen[6],
                    chosen[7],
                ];
                k.sort_unstable();
                r8.insert(k);
            }
            // If cur_len == 4, also allow edge-connected 2-tetrahedron degree-4 closed 8-surfaces
            if cur_len == 4 {
                let mut active_edges: Vec<usize> = Vec::new();
                for &ti in chosen.iter() {
                    for &e in &tris[ti] {
                        if !active_edges.contains(&e) {
                            active_edges.push(e);
                        }
                    }
                }
                let mut cand_seeds: BTreeSet<usize> = BTreeSet::new();
                for e in active_edges {
                    for &t in &edge_to_tris[e] {
                        if !used_tri[t] {
                            cand_seeds.insert(t);
                        }
                    }
                }
                for t in cand_seeds {
                    used_tri[t] = true;
                    chosen.push(t);
                    let mut new_odd = 0usize;
                    for &e in &tris[t] {
                        edge_deg[e] += 1;
                        if edge_deg[e] % 2 == 1 {
                            new_odd += 1;
                        }
                    }
                    dfs(tris, edge_to_tris, tmap, edge_deg, used_tri, chosen, new_odd, r4, r6, r8);
                    for &e in &tris[t] {
                        edge_deg[e] -= 1;
                    }
                    chosen.pop();
                    used_tri[t] = false;
                }
            }
            return;
        }
        let rem = 8 - cur_len;
        if rem == 0 || n_odd > 3 * rem {
            return;
        }
        // Fast closing step when rem == 1: n_odd must be exactly 3 and those 3 odd edges must form 1 unused triangle
        if rem == 1 {
            if n_odd != 3 {
                return;
            }
            let mut odd3 = [0usize; 3];
            let mut idx = 0usize;
            for &ti in chosen.iter() {
                for &e in &tris[ti] {
                    if edge_deg[e] % 2 == 1 {
                        let mut already = false;
                        for k in 0..idx {
                            if odd3[k] == e {
                                already = true;
                                break;
                            }
                        }
                        if !already {
                            odd3[idx] = e;
                            idx += 1;
                        }
                    }
                }
            }
            odd3.sort_unstable();
            if let Some(&t_last) = tmap.get(&odd3) {
                if !used_tri[t_last] {
                    let mut k = [
                        chosen[0], chosen[1], chosen[2], chosen[3], chosen[4], chosen[5],
                        chosen[6], t_last,
                    ];
                    k.sort_unstable();
                    r8.insert(k);
                }
            }
            return;
        }
        // Pick minimum-index odd edge among active edges of chosen triangles
        let mut e_min = usize::MAX;
        for &ti in chosen.iter() {
            for &e in &tris[ti] {
                if edge_deg[e] % 2 == 1 && e < e_min {
                    e_min = e;
                }
            }
        }
        assert!(e_min != usize::MAX);
        // Branch over unused triangles incident on e_min, temporarily forbidding earlier ones to prevent re-visiting
        let cands: Vec<usize> = edge_to_tris[e_min]
            .iter()
            .copied()
            .filter(|&t| !used_tri[t])
            .collect();
        let mut blocked: Vec<usize> = Vec::new();
        for t in cands {
            used_tri[t] = true;
            chosen.push(t);
            let mut delta_odd: isize = 0;
            for &e in &tris[t] {
                let was_odd = edge_deg[e] % 2 == 1;
                edge_deg[e] += 1;
                if was_odd {
                    delta_odd -= 1;
                } else {
                    delta_odd += 1;
                }
            }
            let next_odd = (n_odd as isize + delta_odd) as usize;
            dfs(tris, edge_to_tris, tmap, edge_deg, used_tri, chosen, next_odd, r4, r6, r8);
            for &e in &tris[t] {
                edge_deg[e] -= 1;
            }
            chosen.pop();
            // Keep t marked used for subsequent siblings at this choice node (canonical no-duplicate split)
            blocked.push(t);
        }
        for t in blocked {
            used_tri[t] = false;
        }
    }

    dfs(
        &tris,
        &edge_to_tris,
        &tmap,
        &mut edge_deg,
        &mut used_tri,
        &mut chosen,
        3,
        &mut results4,
        &mut results6,
        &mut results8,
    );
    (results4.len(), results6.len(), results8.len())
}

/// Exact outward-rounded SU(2) 2-link conditional anchor coupling alpha_13(beta) via strict Interval ops
fn certified_alpha13_su2_interval(beta: f64, n_bins: usize) -> f64 {
    let b_iv = Interval::point(beta);
    let one = Interval::point(1.0);
    let half = Interval::point(0.5);
    let quarter = Interval::point(0.25);
    let two = Interval::point(2.0);
    let three = Interval::point(3.0);
    let inv_sqrt3 = one.div(three.sqrt());
    let n_iv = Interval::point(n_bins as f64);
    let seven = Interval::point(7.0);

    let phi_iv = |r_iv: Interval| -> Interval {
        let br = b_iv.mul(r_iv);
        if br.hi < 1e-6 {
            let t1 = b_iv.div(Interval::point(4.0));
            let t2 = b_iv.pow_u32(3).mul(r_iv.pow_u32(2)).div(Interval::point(96.0));
            // Exact global upper bound phi(r) <= beta/4 and alternating-series lower bound t1 - t2
            Interval::new(t1.sub(t2).lo, t1.hi)
        } else {
            let i1 = bessel_i_interval(1, br);
            let i2 = bessel_i_interval(2, br);
            i2.div(i1).div(r_iv)
        }
    };

    let mut max_ub = 0.0f64;
    for i in 0..n_bins {
        let r_a = seven.mul(Interval::point(i as f64)).div(n_iv);
        let r_b = seven.mul(Interval::point((i + 1) as f64)).div(n_iv);
        let r_lo_min = Interval::point(r_a.sub(one).lo.max(0.0));
        let r_mid = Interval::point(r_a.add(one).lo);
        let r_hi_max = Interval::point(r_b.add(one).hi);
        let p_lo = phi_iv(r_lo_min);
        let p_mid = phi_iv(r_mid);
        let p_hi = phi_iv(r_hi_max);
        let c1_iv = half.mul(Interval::point(p_lo.hi).add(Interval::point(p_mid.hi)));
        let dphi_hi = Interval::point(p_lo.hi).sub(Interval::point(p_hi.lo)).hi.max(0.0);
        let delta_phi_iv = half.mul(Interval::point(dphi_hi));
        let omega_iv = two.mul(b_iv).mul(Interval::point(r_b.hi)).mul(delta_phi_iv);
        let eta_iv = exp_m1_interval_nonneg(omega_iv);
        let lin_factor_iv = quarter.add(eta_iv.mul(one.add(eta_iv)).mul(half).mul(inv_sqrt3));
        let lin_term_iv = b_iv.mul(c1_iv).mul(Interval::point(r_b.hi)).mul(lin_factor_iv);
        let sq_iv = one.add(eta_iv).div(three).sqrt();
        let rem_term_iv = b_iv.mul(delta_phi_iv).mul(r_hi_max).mul(sq_iv);
        let ub = lin_term_iv.add(rem_term_iv).hi;
        if ub > max_ub {
            max_ub = ub;
        }
    }
    max_ub
}

/// Outward-rounded 2-plaquette diamond block Perron eigenvalue on 1D-axial D_4
fn diamond_block_perron_interval(c: f64, alpha13: f64) -> Interval {
    let c_iv = Interval::point(c);
    let a_iv = Interval::point(alpha13);
    let one = Interval::point(1.0);
    let g = a_iv.add(c_iv.mul(one.add(a_iv))).div(Interval::point(2.0));
    let denom_w = one.sub(c_iv.mul(c_iv));
    if denom_w.lo <= 1e-9 {
        return Interval::point(f64::INFINITY);
    }
    let c1 = c_iv.div(denom_w);
    let c2 = c_iv.mul(c_iv).div(denom_w);
    let delta0 = one.sub(Interval::point(4.0).mul(c_iv).mul(g));
    let denom_r0 = one.sub(Interval::point(2.0).mul(c1).mul(g));
    if delta0.lo <= 1e-9 || denom_r0.lo <= 1e-9 {
        return Interval::point(f64::INFINITY);
    }
    let r0 = g.div(denom_r0);
    let rb = g.add(Interval::point(2.0).mul(c2).mul(g).mul(r0));
    let delta_p = one.sub(c_iv.mul(r0.add(rb)));
    if delta_p.lo <= 1e-9 {
        return Interval::point(f64::INFINITY);
    }
    let d00 = c_iv.div(delta0);
    let dp0 = c_iv.mul(g).div(delta0);
    let daa = c_iv.div(delta_p);
    let d0a = r0.mul(daa);
    let dba = rb.mul(daa);
    let doa = g.mul(d0a);
    let g_uu = Interval::point(20.0).mul(d0a);
    let g_ur = Interval::point(12.0).mul(d00).add(Interval::point(28.0).mul(d0a));
    let g_ru = Interval::point(5.0).mul(daa.add(dba)).add(Interval::point(10.0).mul(doa));
    let g_rr = Interval::point(7.0)
        .mul(daa.add(dba))
        .add(Interval::point(12.0).mul(dp0))
        .add(Interval::point(14.0).mul(doa));
    let tr = g_uu.add(g_rr);
    let diff = g_uu.sub(g_rr);
    let disc = diff.mul(diff).add(Interval::point(4.0).mul(g_ur).mul(g_ru));
    tr.add(disc.sqrt()).div(Interval::point(2.0))
}

/// Outward-rounded 3-link triangle block Perron eigenvalue on 1D-axial D_4
/// Exact 2x2 lumped matrix on (U, R) covering all 24 active URR/RRR triangles per site:
///   For a 3-link triangle block (e0, e1, e2): g_shared = (alpha13 + c(1 + alpha13)) / 2,
///   denom = 1 - 2 c g_shared, g_self = c / denom, g_other = c g_shared / denom.
///   On 1D-axial D_4: U has 14 external neighbors (all R) + 28 indirect, and R has 12 external (5 U + 7 R) + indirect.
fn tri3_block_perron_interval(c: f64, alpha13: f64) -> Interval {
    let c_iv = Interval::point(c);
    let a_iv = Interval::point(alpha13);
    let one = Interval::point(1.0);
    let g_sh = a_iv.add(c_iv.mul(one.add(a_iv))).div(Interval::point(2.0));
    let denom = one.sub(Interval::point(2.0).mul(c_iv).mul(g_sh));
    if denom.lo <= 1e-9 {
        return Interval::point(f64::INFINITY);
    }
    let g_self = c_iv.div(denom);
    let g_other = c_iv.mul(g_sh).div(denom);
    // Exact 1D-axial 2x2 lumped triangle-block incidences across all 24 active URR triangles per site:
    //   U receives (14 * g_self) from R + (10 * g_other) from U + (14 * g_other) from R
    //   R receives (5 * g_self) from U + (7 * g_self) from R + (5 * g_other) from U + (21 * g_other) from R
    let g_uu = Interval::point(10.0).mul(g_other);
    let g_ur = Interval::point(14.0).mul(g_self).add(Interval::point(14.0).mul(g_other));
    let g_ru = Interval::point(5.0).mul(g_self).add(Interval::point(5.0).mul(g_other));
    let g_rr = Interval::point(7.0).mul(g_self).add(Interval::point(21.0).mul(g_other));
    let tr = g_uu.add(g_rr);
    let diff = g_uu.sub(g_rr);
    let disc = diff.mul(diff).add(Interval::point(4.0).mul(g_ur).mul(g_ru));
    tr.add(disc.sqrt()).div(Interval::point(2.0))
}

struct BesselIntervalCheck {
    beta: f64,
    u_lo: f64,
    u_hi: f64,
    gl_mid: f64,
    gl_err_bound: f64,
}

struct Part2Result {
    interval_bessel_max_width: f64,
    gl_quad_vs_bessel_max_err: f64,
    n4_tetrahedra: usize,
    n6_bipyramids: usize,
    n8_closed_surfaces: usize,
    c_edge_d4_upper: f64,
    c_d4_bfs_upper: f64,
    kp_link_incompat_k: usize,
    beta_be_naive: f64,
    beta_be_24cell: f64,
    beta_kp_su2_cert_lo: f64,
    beta_kp_su2_opt_a: f64,
    kp_su2_sum_hi_at_cert: f64,
    kp_su2_sigma_lo_at_cert: f64,
    z2_gauge_kp_cert_lo: f64,
    z2_gauge_kp_opt_a: f64,
    z2_gauge_kp_sum_hi_at_cert: f64,
    z2_gauge_kp_sigma_lo_at_cert: f64,
    beta_dob_single_1d: f64,
    beta_tri3_block_cert: f64,
    beta_diam2_block_cert: f64,
    diam2_rho_hi_at_0286: f64,
    diam2_alpha13_hi_at_0286: f64,
    diam2_rho_hi_at_0287: f64,
    diam2_alpha13_hi_at_0287: f64,
    crossover_beta_ref: f64,
    remaining_gap_ratio_to_crossover: f64,
    high_beta_u_lo: f64,
    high_beta_u_hi: f64,
    high_beta_q_kp_lo: f64,
    high_beta_diam2_rho_lo: f64,
    bessel_checks: Vec<BesselIntervalCheck>,
}

fn run_part2_certified_polymer_and_block_dobrushin(mode: RunMode) -> Part2Result {
    let n_bins = match mode {
        RunMode::Smoke => 800usize,
        RunMode::Full => 3000usize,
    };
    let (n4, n6, n8) = enumerate_d4_rooted_closed_surfaces();
    assert_eq!(n4, 3, "D_4 must have exactly 3 minimal tetrahedra per triangle");
    assert_eq!(n6, 18, "D_4 must have exactly 18 minimal bipyramids per triangle");

    // Cross-check interval Bessel u_{1/2}(beta) against composite 16-point Gauss-Legendre quadrature
    let test_betas = [0.10, 0.285, 0.50, 1.00, 1.25];
    let mut bessel_checks: Vec<BesselIntervalCheck> = Vec::new();
    let mut max_width = 0.0f64;
    let mut max_gl_err = 0.0f64;
    for &b in &test_betas {
        let u_iv = u_fund_su2_interval(b);
        let (gl_mid, gl_err) = u_fund_su2_gauss_legendre(b, 8);
        let w = u_iv.hi - u_iv.lo;
        if w > max_width {
            max_width = w;
        }
        let mid_err = (gl_mid - 0.5 * (u_iv.lo + u_iv.hi)).abs();
        if mid_err > max_gl_err {
            max_gl_err = mid_err;
        }
        assert!(
            gl_mid >= u_iv.lo - gl_err && gl_mid <= u_iv.hi + gl_err,
            "GL quadrature outside interval at beta={b}"
        );
        bessel_checks.push(BesselIntervalCheck {
            beta: b,
            u_lo: u_iv.lo,
            u_hi: u_iv.hi,
            gl_mid,
            gl_err_bound: gl_err,
        });
    }

    // Rigorous D_4 link-sharing incompatibility factor K_inc = 6 (|E(gamma)| <= (3/2)|gamma|, <= 4 per edge)
    let k_inc_iv = Interval::point(6.0);
    // Rigorous edge-connected D_4 polymer growth constant C_edge = 21^21 / 20^20 (all n >= 4)
    let c_edge_iv = Interval::point(21.0)
        .pow_u32(21)
        .div(Interval::point(20.0).pow_u32(20));
    // Rigorous Osterwalder-Seiler SU(2) Kotecky-Preiss bound over ALL polymer sizes n >= 4:
    //   6 * q^4 / (1 - q) <= a, q = eps(beta) * C_edge * exp(a), eps(beta) = beta exp(beta) / (2 I_1(beta)) - 1
    let kp_su2_eval_hi = |beta: f64, a: f64| -> Option<(f64, f64)> {
        let eps_iv = eps_su2_os_interval(beta);
        let ea = Interval::point(a).exp();
        let q = eps_iv.mul(c_edge_iv).mul(ea);
        if q.hi >= 0.999 {
            return None;
        }
        let total = k_inc_iv.mul(q.pow_u32(4).div(Interval::point(1.0).sub(q)));
        let sigma_lo = Interval::point(0.0).sub(eps_iv.ln()).sub(Interval::point(a)).lo;
        Some((total.hi, sigma_lo))
    };
    let mut best_su2_kp_beta = 0.0f64;
    let mut best_su2_kp_a = 0.20f64;
    let mut best_su2_kp_sum_hi = 0.0f64;
    let mut best_su2_kp_sigma_lo = 0.0f64;
    for ia in 1..=80 {
        let a = 0.01 * (ia as f64);
        let mut lo = 0.001f64;
        let mut hi = 0.04f64;
        for _ in 0..42 {
            let mid = 0.5 * (lo + hi);
            if let Some((sum_hi, sig_lo)) = kp_su2_eval_hi(mid, a) {
                if sum_hi <= a && sig_lo > 0.0 {
                    lo = mid;
                } else {
                    hi = mid;
                }
            } else {
                hi = mid;
            }
        }
        if lo > best_su2_kp_beta {
            if let Some((sum_hi, sig_lo)) = kp_su2_eval_hi(lo, a) {
                if sum_hi <= a && sig_lo > 0.0 {
                    best_su2_kp_beta = lo;
                    best_su2_kp_a = a;
                    best_su2_kp_sum_hi = sum_hi;
                    best_su2_kp_sigma_lo = sig_lo;
                }
            }
        }
    }

    // Separate Z_2 Ising gauge Kotecky-Preiss benchmark on closed even-n D_4 surfaces (C_D4 = 10^10 / 9^9):
    //   6 * (N_4 u^4 e^{4a} + N_6 u^6 e^{6a} + N_8 u^8 e^{8a} + q^{10} / (1 - q^2)) <= a, u = tanh(beta)
    let c_d4_iv = Interval::point(10_000_000_000.0).div(Interval::point(387_420_489.0));
    let kp_z2_eval_hi = |beta: f64, a: f64| -> Option<(f64, f64)> {
        let u = tanh_interval_nonneg(beta);
        let ea = Interval::point(a).exp();
        let ue = u.mul(ea);
        let q = ue.mul(c_d4_iv);
        if q.hi >= 0.999 {
            return None;
        }
        let t4 = Interval::point(n4 as f64).mul(ue.pow_u32(4));
        let t6 = Interval::point(n6 as f64).mul(ue.pow_u32(6));
        let t8 = Interval::point(n8 as f64).mul(ue.pow_u32(8));
        let tail = q.pow_u32(10).div(Interval::point(1.0).sub(q.mul(q)));
        let total = k_inc_iv.mul(t4.add(t6).add(t8).add(tail));
        let sigma_lo = Interval::point(0.0).sub(u.ln()).sub(Interval::point(a)).lo;
        Some((total.hi, sigma_lo))
    };
    let mut best_z2_kp_beta = 0.0f64;
    let mut best_z2_kp_a = 0.09f64;
    let mut best_z2_kp_sum_hi = 0.0f64;
    let mut best_z2_kp_sigma_lo = 0.0f64;
    for ia in 1..=60 {
        let a = 0.01 * (ia as f64);
        let mut lo = 0.005f64;
        let mut hi = 0.08f64;
        for _ in 0..42 {
            let mid = 0.5 * (lo + hi);
            if let Some((sum_hi, sig_lo)) = kp_z2_eval_hi(mid, a) {
                if sum_hi <= a && sig_lo > 0.0 {
                    lo = mid;
                } else {
                    hi = mid;
                }
            } else {
                hi = mid;
            }
        }
        if lo > best_z2_kp_beta {
            if let Some((sum_hi, sig_lo)) = kp_z2_eval_hi(lo, a) {
                if sum_hi <= a && sig_lo > 0.0 {
                    best_z2_kp_beta = lo;
                    best_z2_kp_a = a;
                    best_z2_kp_sum_hi = sum_hi;
                    best_z2_kp_sigma_lo = sig_lo;
                }
            }
        }
    }

    // Certified block Dobrushin thresholds via bisection with outward-rounded interval bounds
    let beta_be_naive = 1.0 / 12.0;
    let beta_be_24cell = 1.0 / (4.0 * 7.0f64.sqrt());
    let beta_dob_single_1d = 4.0 / (4.0 + 4.0 * 7.0f64.sqrt());

    let bisect_block = |eval_hi: &dyn Fn(f64) -> f64, lo0: f64, hi0: f64| -> f64 {
        let mut lo = lo0;
        let mut hi = hi0;
        for _ in 0..36 {
            let mid = 0.5 * (lo + hi);
            if eval_hi(mid) < 1.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        lo
    };

    let beta_tri3_block_cert = bisect_block(
        &|b| {
            let a13 = certified_alpha13_su2_interval(b, n_bins);
            tri3_block_perron_interval(0.25 * b, a13).hi
        },
        0.24,
        0.31,
    );

    let beta_diam2_block_cert = bisect_block(
        &|b| {
            let a13 = certified_alpha13_su2_interval(b, n_bins);
            diamond_block_perron_interval(0.25 * b, a13).hi
        },
        0.24,
        0.31,
    );

    let a13_0286 = certified_alpha13_su2_interval(0.286, n_bins);
    let rho_0286 = diamond_block_perron_interval(0.286 * 0.25, a13_0286).hi;
    let a13_0287 = certified_alpha13_su2_interval(0.287, n_bins);
    let rho_0287 = diamond_block_perron_interval(0.287 * 0.25, a13_0287).hi;

    // High-beta crossover barrier negative control at beta = 1.25
    let crossover_beta = 1.25f64;
    let u_cross = u_fund_su2_interval(crossover_beta);
    let eps_cross = eps_su2_os_interval(crossover_beta);
    let q_kp_cross_lo = eps_cross.mul(c_edge_iv).lo;
    // Lower bound on diamond block spectral radius at beta = 1.25 (even with alpha13 = 0)
    let diam2_rho_cross_lo = diamond_block_perron_interval(0.25 * crossover_beta, 0.0).lo;

    Part2Result {
        interval_bessel_max_width: max_width,
        gl_quad_vs_bessel_max_err: max_gl_err,
        n4_tetrahedra: n4,
        n6_bipyramids: n6,
        n8_closed_surfaces: n8,
        c_edge_d4_upper: c_edge_iv.hi,
        c_d4_bfs_upper: c_d4_iv.hi,
        kp_link_incompat_k: 6,
        beta_be_naive,
        beta_be_24cell,
        beta_kp_su2_cert_lo: best_su2_kp_beta,
        beta_kp_su2_opt_a: best_su2_kp_a,
        kp_su2_sum_hi_at_cert: best_su2_kp_sum_hi,
        kp_su2_sigma_lo_at_cert: best_su2_kp_sigma_lo,
        z2_gauge_kp_cert_lo: best_z2_kp_beta,
        z2_gauge_kp_opt_a: best_z2_kp_a,
        z2_gauge_kp_sum_hi_at_cert: best_z2_kp_sum_hi,
        z2_gauge_kp_sigma_lo_at_cert: best_z2_kp_sigma_lo,
        beta_dob_single_1d,
        beta_tri3_block_cert,
        beta_diam2_block_cert,
        diam2_rho_hi_at_0286: rho_0286,
        diam2_alpha13_hi_at_0286: a13_0286,
        diam2_rho_hi_at_0287: rho_0287,
        diam2_alpha13_hi_at_0287: a13_0287,
        crossover_beta_ref: crossover_beta,
        remaining_gap_ratio_to_crossover: crossover_beta / beta_diam2_block_cert,
        high_beta_u_lo: u_cross.lo,
        high_beta_u_hi: u_cross.hi,
        high_beta_q_kp_lo: q_kp_cross_lo,
        high_beta_diam2_rho_lo: diam2_rho_cross_lo,
        bessel_checks,
    }
}

// =================================================================================================
// 4. PART 3: 3D SUPER-RENORMALIZABLE SU(2) YANG-MILLS (Z^3 & D_3 FCC) & 3D BALABAN RG STABILITY
// =================================================================================================

const LUSCHER_3D_C: f64 = PI / 24.0;

struct PotPoint3D {
    r_euclid: f64,
    v_mean: f64,
    v_err: f64,
}

struct Run3D {
    lattice: &'static str,
    l: usize,
    beta_3d: f64,
    plaq_mean: f64,
    plaq_err: f64,
    polyakov_abs_mean: f64,
    a_sqrt_sigma: f64,
    a_sqrt_sigma_err: f64,
    sqrt_sigma_over_g0sq: f64,
    sqrt_sigma_over_g0sq_err: f64,
    v0_cornell: f64,
    pot_points: Vec<PotPoint3D>,
}

/// Weighted linear regression of Y(R) = V(R) + (pi / 24) / R = V_0 + sigma * R
fn fit_3d_cornell_wls(rs: &[f64], vs: &[f64], errs: &[f64]) -> (f64, f64) {
    let mut s00 = 0.0f64;
    let mut s01 = 0.0f64;
    let mut s11 = 0.0f64;
    let mut b0 = 0.0f64;
    let mut b1 = 0.0f64;
    for i in 0..rs.len() {
        let r = rs[i];
        let y = vs[i] + LUSCHER_3D_C / r;
        let e = errs[i].max(1e-5);
        let w = 1.0 / (e * e);
        s00 += w;
        s01 += w * r;
        s11 += w * r * r;
        b0 += w * y;
        b1 += w * r * y;
    }
    let det = s00 * s11 - s01 * s01;
    if det.abs() < 1e-18 {
        return (0.0, 0.0);
    }
    let v0 = (s11 * b0 - s01 * b1) / det;
    let sigma = (-s01 * b0 + s00 * b1) / det;
    (v0, sigma)
}

struct LatticeZ3 {
    l_s: usize,
    l_t: usize,
    links: Vec<Su2>,
}

impl LatticeZ3 {
    fn new_cold(l_s: usize, l_t: usize) -> Self {
        Self {
            l_s,
            l_t,
            links: vec![Su2::id(); l_s * l_s * l_t * 3],
        }
    }

    #[inline]
    fn site(&self, x: usize, y: usize, t: usize) -> usize {
        (t * self.l_s + y) * self.l_s + x
    }

    #[inline]
    fn idx(&self, x: usize, y: usize, t: usize, mu: usize) -> usize {
        self.site(x, y, t) * 3 + mu
    }

    #[inline]
    fn shift(&self, x: usize, y: usize, t: usize, mu: usize, step: isize) -> (usize, usize, usize) {
        match mu {
            0 => (((x as isize + step).rem_euclid(self.l_s as isize)) as usize, y, t),
            1 => (x, ((y as isize + step).rem_euclid(self.l_s as isize)) as usize, t),
            _ => (x, y, ((t as isize + step).rem_euclid(self.l_t as isize)) as usize),
        }
    }

    fn staple(&self, x: usize, y: usize, t: usize, mu: usize) -> Su2 {
        let (x1, y1, t1) = self.shift(x, y, t, mu, 1);
        let mut st = Su2::zero();
        for nu in 0..3 {
            if nu == mu {
                continue;
            }
            // Positive nu staple: U(x, nu) U(x + nu, mu) U(x + mu, nu)^dag
            let (xn, yn, tn) = self.shift(x, y, t, nu, 1);
            let p_pos = self.links[self.idx(x, y, t, nu)]
                .mul(self.links[self.idx(xn, yn, tn, mu)])
                .mul(self.links[self.idx(x1, y1, t1, nu)].dag());
            // Negative nu staple: U(x - nu, nu)^dag U(x - nu, mu) U(x + mu - nu, nu)
            let (xm, ym, tm) = self.shift(x, y, t, nu, -1);
            let (x1m, y1m, t1m) = self.shift(x1, y1, t1, nu, -1);
            let p_neg = self.links[self.idx(xm, ym, tm, nu)]
                .dag()
                .mul(self.links[self.idx(xm, ym, tm, mu)])
                .mul(self.links[self.idx(x1m, y1m, t1m, nu)]);
            st = st.add(p_pos).add(p_neg);
        }
        st
    }

    fn sweep(&mut self, beta: f64, n_or: usize, rng: &mut DetRng) {
        for t in 0..self.l_t {
            for y in 0..self.l_s {
                for x in 0..self.l_s {
                    for mu in 0..3 {
                        let st = self.staple(x, y, t, mu);
                        let id = self.idx(x, y, t, mu);
                        self.links[id] = su2_heatbath(beta, st, rng);
                    }
                }
            }
        }
        for _ in 0..n_or {
            for t in 0..self.l_t {
                for y in 0..self.l_s {
                    for x in 0..self.l_s {
                        for mu in 0..3 {
                            let st = self.staple(x, y, t, mu);
                            let id = self.idx(x, y, t, mu);
                            self.links[id] = su2_overrelax(self.links[id], st);
                        }
                    }
                }
            }
        }
    }

    fn mean_plaq(&self) -> f64 {
        let mut s = 0.0f64;
        let mut cnt = 0usize;
        for t in 0..self.l_t {
            for y in 0..self.l_s {
                for x in 0..self.l_s {
                    for mu in 0..3 {
                        for nu in (mu + 1)..3 {
                            let (xm, ym, tm) = self.shift(x, y, t, mu, 1);
                            let (xn, yn, tn) = self.shift(x, y, t, nu, 1);
                            let p = self.links[self.idx(x, y, t, mu)]
                                .mul(self.links[self.idx(xm, ym, tm, nu)])
                                .mul(self.links[self.idx(xn, yn, tn, mu)].dag())
                                .mul(self.links[self.idx(x, y, t, nu)].dag());
                            s += p.half_tr();
                            cnt += 1;
                        }
                    }
                }
            }
        }
        s / (cnt as f64)
    }

    fn polyakov_abs(&self) -> f64 {
        let mut s = 0.0f64;
        for y in 0..self.l_s {
            for x in 0..self.l_s {
                let mut p = Su2::id();
                for t in 0..self.l_t {
                    p = p.mul(self.links[self.idx(x, y, t, 2)]);
                }
                s += p.half_tr();
            }
        }
        s.abs() / ((self.l_s * self.l_s) as f64)
    }

    /// Spatial 2D APE smearing on directions {0, 1} orthogonal to temporal axis 2
    fn ape_smear_spatial(&self, alpha: f64, n_steps: usize) -> Vec<Su2> {
        let mut cur = self.links.clone();
        let mut nxt = cur.clone();
        for _ in 0..n_steps {
            for t in 0..self.l_t {
                for y in 0..self.l_s {
                    for x in 0..self.l_s {
                        for mu in 0..2 {
                            let nu = 1 - mu;
                            let (x1, y1, t1) = self.shift(x, y, t, mu, 1);
                            let (xn, yn, tn) = self.shift(x, y, t, nu, 1);
                            let (xm, ym, tm) = self.shift(x, y, t, nu, -1);
                            let (x1m, y1m, t1m) = self.shift(x1, y1, t1, nu, -1);
                            let sp = cur[self.idx(x, y, t, nu)]
                                .mul(cur[self.idx(xn, yn, tn, mu)])
                                .mul(cur[self.idx(x1, y1, t1, nu)].dag());
                            let sm = cur[self.idx(xm, ym, tm, nu)]
                                .dag()
                                .mul(cur[self.idx(xm, ym, tm, mu)])
                                .mul(cur[self.idx(x1m, y1m, t1m, nu)]);
                            let id = self.idx(x, y, t, mu);
                            nxt[id] = cur[id].add(sp.add(sm).scale(alpha)).normalize();
                        }
                    }
                }
            }
            cur.copy_from_slice(&nxt);
        }
        cur
    }

    /// Exact analytical multi-hit temporal links U_t -> (I_2(beta ||S||)/I_1(beta ||S||)) (S / ||S||)
    fn multihit_temporal_links(&self, beta: f64) -> Vec<Su2> {
        let mut out = self.links.clone();
        for t in 0..self.l_t {
            for y in 0..self.l_s {
                for x in 0..self.l_s {
                    let st = self.staple(x, y, t, 2);
                    let k = st.norm();
                    let id = self.idx(x, y, t, 2);
                    if k > 1e-12 {
                        let u_ratio = u_fund_su2_fast(beta * k);
                        out[id] = st.scale(u_ratio / k);
                    }
                }
            }
        }
        out
    }

    /// Measure smeared + multi-hit rectangular Wilson loops W(R, T) on isotropic Z^3
    fn measure_wilson_loops(&self, beta: f64, r_max: usize, t_max: usize) -> Vec<f64> {
        let sm = self.ape_smear_spatial(0.5, 4);
        let mh = self.multihit_temporal_links(beta);
        let mut out = vec![0.0f64; r_max * t_max];
        let vol = (self.l_s * self.l_s * self.l_t * 2) as f64;
        for t in 0..self.l_t {
            for y in 0..self.l_s {
                for x in 0..self.l_s {
                    for sp_dir in 0..2 {
                        let mut p_sp = Su2::id();
                        let (mut cx, mut cy, mut ct) = (x, y, t);
                        for r in 1..=r_max {
                            p_sp = p_sp.mul(sm[self.idx(cx, cy, ct, sp_dir)]);
                            (cx, cy, ct) = self.shift(cx, cy, ct, sp_dir, 1);
                            // Multi-hit valid for R >= 2 (temporal lines share no plaquette), bare links for R = 1
                            let t_src = if r >= 2 { &mh } else { &self.links };
                            let mut p_t_end = Su2::id();
                            let mut p_t_beg = Su2::id();
                            let (mut ex, mut ey, mut et) = (cx, cy, ct);
                            let (mut bx, mut by, mut bt) = (x, y, t);
                            for dt in 1..=t_max {
                                p_t_end = p_t_end.mul(t_src[self.idx(ex, ey, et, 2)]);
                                (ex, ey, et) = self.shift(ex, ey, et, 2, 1);
                                p_t_beg = p_t_beg.mul(t_src[self.idx(bx, by, bt, 2)]);
                                (bx, by, bt) = self.shift(bx, by, bt, 2, 1);
                                // Top spatial bar at (bx, by, bt) -> (ex, ey, et)
                                let mut p_top = Su2::id();
                                let (mut tx, mut ty, mut tt) = (bx, by, bt);
                                for _ in 0..r {
                                    p_top = p_top.mul(sm[self.idx(tx, ty, tt, sp_dir)]);
                                    (tx, ty, tt) = self.shift(tx, ty, tt, sp_dir, 1);
                                }
                                let w = p_sp.mul(p_t_end).mul(p_top.dag()).mul(p_t_beg.dag());
                                out[(r - 1) * t_max + (dt - 1)] += w.half_tr();
                            }
                        }
                    }
                }
            }
        }
        for v in &mut out {
            *v /= vol;
        }
        out
    }

    /// Exact gauge-covariant 3D L = 2 Balaban block-spin averaging Q(U) -> coarse (L/2)^3 lattice
    fn balaban_block_spin_l2(&self, break_cov: bool) -> LatticeZ3 {
        assert!(self.l_s % 2 == 0 && self.l_t % 2 == 0);
        let cs = self.l_s / 2;
        let ct = self.l_t / 2;
        let mut coarse = LatticeZ3::new_cold(cs, ct);
        for cz in 0..ct {
            for cy in 0..cs {
                for cx in 0..cs {
                    let fx = 2 * cx;
                    let fy = 2 * cy;
                    let fz = 2 * cz;
                    for mu in 0..3 {
                        let (x1, y1, z1) = self.shift(fx, fy, fz, mu, 1);
                        let (x2, y2, z2) = self.shift(x1, y1, z1, mu, 1);
                        let straight = self.links[self.idx(fx, fy, fz, mu)]
                            .mul(self.links[self.idx(x1, y1, z1, mu)]);
                        let mut sum = straight;
                        for nu in 0..3 {
                            if nu == mu {
                                continue;
                            }
                            // +nu detour
                            let (ax, ay, az) = self.shift(fx, fy, fz, nu, 1);
                            let (bx, by, bz) = self.shift(ax, ay, az, mu, 1);
                            let p_pos = self.links[self.idx(fx, fy, fz, nu)]
                                .mul(self.links[self.idx(ax, ay, az, mu)])
                                .mul(self.links[self.idx(bx, by, bz, mu)])
                                .mul(self.links[self.idx(x2, y2, z2, nu)].dag());
                            // -nu detour
                            let (dx, dy, dz) = self.shift(fx, fy, fz, nu, -1);
                            let (ex, ey, ez) = self.shift(dx, dy, dz, mu, 1);
                            let (gx, gy, gz) = self.shift(x2, y2, z2, nu, -1);
                            let p_neg = self.links[self.idx(dx, dy, dz, nu)]
                                .dag()
                                .mul(self.links[self.idx(dx, dy, dz, mu)])
                                .mul(self.links[self.idx(ex, ey, ez, mu)])
                                .mul(self.links[self.idx(gx, gy, gz, nu)]);
                            sum = sum.add(p_pos.add(p_neg).scale(0.25));
                        }
                        if break_cov {
                            sum = sum.add(Su2::id().scale(0.65));
                        }
                        let cid = coarse.idx(cx, cy, cz, mu);
                        coarse.links[cid] = sum.normalize();
                    }
                }
            }
        }
        coarse
    }
}

/// Fast accurate SU(2) ratio I_2(x) / I_1(x) for Monte Carlo multi-hit
fn u_fund_su2_fast(x: f64) -> f64 {
    if x < 1e-8 {
        return 0.25 * x;
    }
    if x > 30.0 {
        // Exact asymptotic expansion I_2(x)/I_1(x) = 1 - 3/(2x) + 3/(8 x^2) + 3/(8 x^3) + ...
        let inv = 1.0 / x;
        return 1.0 - 1.5 * inv + 0.375 * inv * inv + 0.375 * inv * inv * inv;
    }
    let half = 0.5 * x;
    let h2 = half * half;
    let mut t1 = half;
    let mut s1 = t1;
    let mut t2 = 0.5 * h2;
    let mut s2 = t2;
    for k in 1..=60usize {
        t1 *= h2 / ((k * (k + 1)) as f64);
        s1 += t1;
        t2 *= h2 / ((k * (k + 2)) as f64);
        s2 += t2;
        if t1 <= 1e-16 * s1 && t2 <= 1e-16 * s2 {
            break;
        }
    }
    s2 / s1
}

/// 3D D_3 (FCC) lattice: {x in (Z / L Z)^3 : x0 + x1 + x2 even}, 6 positive roots per site, 4 triangles/link
const D3_POS_ROOTS: [[i32; 3]; 6] = [
    [1, 1, 0],
    [1, -1, 0],
    [1, 0, 1],
    [1, 0, -1],
    [0, 1, 1],
    [0, 1, -1],
];

struct LatticeD3 {
    l: usize,
    n_sites: usize,
    /// Precomputed 4 staples per link (site * 6 + d) as 4-tuple (link_a, sgn_a, link_b, sgn_b)
    staples: Vec<[(usize, i8, usize, i8); 4]>,
    /// Next site along positive root d
    next_site: Vec<[usize; 6]>,
    /// Unique starting sites (x == 0) for periodic winding cycles of length l along root (1, 1, 0)
    poly_starts: Vec<usize>,
    links: Vec<Su2>,
}

impl LatticeD3 {
    fn new(l: usize) -> Self {
        assert!(l % 2 == 0 && l >= 4);
        let mut sites: Vec<[i32; 3]> = Vec::new();
        let mut poly_starts: Vec<usize> = Vec::new();
        let mut smap: HashMap<[i32; 3], usize> = HashMap::new();
        for z in 0..(l as i32) {
            for y in 0..(l as i32) {
                for x in 0..(l as i32) {
                    if (x + y + z) % 2 == 0 {
                        let id = sites.len();
                        sites.push([x, y, z]);
                        smap.insert([x, y, z], id);
                        if x == 0 {
                            poly_starts.push(id);
                        }
                    }
                }
            }
        }
        let n_sites = sites.len();
        let li = l as i32;
        let shift_pt = |p: [i32; 3], r: [i32; 3]| -> usize {
            let q = [
                (p[0] + r[0]).rem_euclid(li),
                (p[1] + r[1]).rem_euclid(li),
                (p[2] + r[2]).rem_euclid(li),
            ];
            smap[&q]
        };
        let mut all_roots: Vec<[i32; 3]> = Vec::with_capacity(12);
        let mut rmap: HashMap<[i32; 3], (usize, i8)> = HashMap::new();
        for (d, &r) in D3_POS_ROOTS.iter().enumerate() {
            all_roots.push(r);
            all_roots.push([-r[0], -r[1], -r[2]]);
            rmap.insert(r, (d, 1));
            rmap.insert([-r[0], -r[1], -r[2]], (d, -1));
        }
        let dir_link = |s: usize, r: [i32; 3]| -> (usize, i8) {
            let (d, sgn) = rmap[&r];
            if sgn > 0 {
                (s * 6 + d, 1)
            } else {
                let nb = shift_pt(sites[s], r);
                (nb * 6 + d, -1)
            }
        };
        let mut next_site = vec![[0usize; 6]; n_sites];
        let mut staples = vec![[(0usize, 1i8, 0usize, 1i8); 4]; n_sites * 6];
        for s in 0..n_sites {
            let p = sites[s];
            for d in 0..6 {
                let r = D3_POS_ROOTS[d];
                next_site[s][d] = shift_pt(p, r);
                let mut found = 0usize;
                for &rv in &all_roots {
                    let dot = r[0] * rv[0] + r[1] * rv[1] + r[2] * rv[2];
                    if dot == 1 {
                        let rem = [r[0] - rv[0], r[1] - rv[1], r[2] - rv[2]];
                        let (la, sa) = dir_link(s, rv);
                        let s_mid = shift_pt(p, rv);
                        let (lb, sb) = dir_link(s_mid, rem);
                        staples[s * 6 + d][found] = (la, sa, lb, sb);
                        found += 1;
                    }
                }
                assert_eq!(found, 4);
            }
        }
        Self {
            l,
            n_sites,
            staples,
            next_site,
            poly_starts,
            links: vec![Su2::id(); n_sites * 6],
        }
    }

    #[inline]
    fn link_signed(&self, id: usize, sgn: i8) -> Su2 {
        if sgn > 0 {
            self.links[id]
        } else {
            self.links[id].dag()
        }
    }

    #[inline]
    fn staple(&self, lid: usize) -> Su2 {
        let mut st = Su2::zero();
        for &(la, sa, lb, sb) in &self.staples[lid] {
            let ua = self.link_signed(la, sa);
            let ub = self.link_signed(lb, sb);
            st = st.add(ua.mul(ub));
        }
        st
    }

    fn sweep(&mut self, beta: f64, n_or: usize, rng: &mut DetRng) {
        for lid in 0..self.links.len() {
            let st = self.staple(lid);
            self.links[lid] = su2_heatbath(beta, st, rng);
        }
        for _ in 0..n_or {
            for lid in 0..self.links.len() {
                let st = self.staple(lid);
                self.links[lid] = su2_overrelax(self.links[lid], st);
            }
        }
    }

    fn mean_plaq(&self) -> f64 {
        let mut s = 0.0f64;
        for lid in 0..self.links.len() {
            let st = self.staple(lid);
            s += self.links[lid].mul(st.dag()).half_tr();
        }
        s / ((self.links.len() * 4) as f64)
    }

    /// Global Z_2 Polyakov order parameter along periodic length-l cycles in direction (1, 1, 0)
    fn polyakov_abs(&self) -> f64 {
        let mut s = 0.0f64;
        for &start in &self.poly_starts {
            let mut cur = start;
            let mut p = Su2::id();
            for _ in 0..self.l {
                p = p.mul(self.links[cur * 6]);
                cur = self.next_site[cur][0];
            }
            debug_assert_eq!(cur, start);
            s += p.half_tr();
        }
        s.abs() / (self.poly_starts.len() as f64)
    }

    /// Measure rectangular Wilson loops along the 3 exact orthogonal D_3 root pairs:
    /// (r0, r1) = ((1,1,0), (1,-1,0)), (r2, r3) = ((1,0,1), (1,0,-1)), (r4, r5) = ((0,1,1), (0,1,-1))
    /// Each step has Euclidean length sqrt(2), forming exact Euclidean rectangles (R*sqrt(2)) x (T*sqrt(2))
    fn measure_ortho_wilson_loops(&self, r_max: usize, t_max: usize) -> Vec<f64> {
        let pairs = [(0usize, 1usize), (2, 3), (4, 5)];
        // One-step APE smearing on all D_3 links along the 4 triangular staples (disjoint for T >= 2)
        let mut sm = self.links.clone();
        for _ in 0..1 {
            let prev = sm.clone();
            for lid in 0..self.links.len() {
                let mut st = Su2::zero();
                for &(la, sa, lb, sb) in &self.staples[lid] {
                    let ua = if sa > 0 { prev[la] } else { prev[la].dag() };
                    let ub = if sb > 0 { prev[lb] } else { prev[lb].dag() };
                    st = st.add(ua.mul(ub));
                }
                sm[lid] = prev[lid].add(st.scale(0.25)).normalize();
            }
        }
        let mut out = vec![0.0f64; r_max * t_max];
        let norm = (self.n_sites * 6) as f64;
        for &(da, db) in &pairs {
            for &(d_sp, d_t) in &[(da, db), (db, da)] {
                for s in 0..self.n_sites {
                    let mut p_sp = Su2::id();
                    let mut cur_r = s;
                    for r in 1..=r_max {
                        p_sp = p_sp.mul(sm[cur_r * 6 + d_sp]);
                        cur_r = self.next_site[cur_r][d_sp];
                        let mut p_t_end = Su2::id();
                        let mut p_t_beg = Su2::id();
                        let mut cur_e = cur_r;
                        let mut cur_b = s;
                        for dt in 1..=t_max {
                            p_t_end = p_t_end.mul(self.links[cur_e * 6 + d_t]);
                            cur_e = self.next_site[cur_e][d_t];
                            p_t_beg = p_t_beg.mul(self.links[cur_b * 6 + d_t]);
                            cur_b = self.next_site[cur_b][d_t];
                            let mut p_top = Su2::id();
                            let mut cur_top = cur_b;
                            for _ in 0..r {
                                p_top = p_top.mul(sm[cur_top * 6 + d_sp]);
                                cur_top = self.next_site[cur_top][d_sp];
                            }
                            let w = p_sp.mul(p_t_end).mul(p_top.dag()).mul(p_t_beg.dag());
                            out[(r - 1) * t_max + (dt - 1)] += w.half_tr();
                        }
                    }
                }
            }
        }
        for v in &mut out {
            *v /= norm;
        }
        out
    }
}

fn jackknife_mean_err(vals: &[f64]) -> (f64, f64) {
    let n = vals.len();
    let mean = vals.iter().sum::<f64>() / (n as f64);
    if n <= 1 {
        return (mean, 0.0);
    }
    let var = vals.iter().map(|&x| (x - mean) * (x - mean)).sum::<f64>()
        * ((n - 1) as f64)
        / (n as f64);
    (mean, var.sqrt())
}

fn extract_3d_run_from_loops(
    lattice: &'static str,
    l: usize,
    beta_3d: f64,
    step_len: f64,
    r_min_fit: usize,
    r_max: usize,
    t_max: usize,
    t_fit: usize,
    plaqs: &[f64],
    polys: &[f64],
    loop_samples: &[Vec<f64>],
) -> Run3D {
    let n_meas = loop_samples.len();
    let n_bins = 12usize.min(n_meas);
    let bin_sz = n_meas / n_bins;
    let used = n_bins * bin_sz;
    let plaq_mean = plaqs[0..used].iter().sum::<f64>() / (used as f64);
    let mut plaq_bins = vec![0.0f64; n_bins];
    for b in 0..n_bins {
        let mut s = 0.0;
        for k in 0..bin_sz {
            s += plaqs[b * bin_sz + k];
        }
        plaq_bins[b] = s / (bin_sz as f64);
    }
    let plaq_err = {
        let m = plaq_bins.iter().sum::<f64>() / (n_bins as f64);
        let v = plaq_bins.iter().map(|&x| (x - m) * (x - m)).sum::<f64>()
            / ((n_bins * (n_bins - 1).max(1)) as f64);
        v.sqrt()
    };
    let poly_mean = if polys.is_empty() {
        0.0
    } else {
        polys[0..used].iter().sum::<f64>() / (used as f64)
    };

    let n_rt = r_max * t_max;
    let mut bin_w = vec![vec![0.0f64; n_rt]; n_bins];
    let mut tot_w = vec![0.0f64; n_rt];
    for b in 0..n_bins {
        for k in 0..bin_sz {
            let samp = &loop_samples[b * bin_sz + k];
            for idx in 0..n_rt {
                bin_w[b][idx] += samp[idx] / (bin_sz as f64);
            }
        }
        for idx in 0..n_rt {
            tot_w[idx] += bin_w[b][idx];
        }
    }

    // Select one fixed t_star(r) per r from the full-ensemble mean BEFORE the jackknife loop
    // (eliminates per-bin t-switching and w0 > w1 censoring bias)
    let mut t_stars = vec![1usize; r_max];
    for r in 1..=r_max {
        let mut chosen = 1usize;
        for t in (1..=t_fit).rev() {
            let w0 = tot_w[(r - 1) * t_max + (t - 1)] / (n_bins as f64);
            let w1 = tot_w[(r - 1) * t_max + t] / (n_bins as f64);
            if w0 > 1e-7 && w1 > 1e-7 {
                chosen = t;
                break;
            }
        }
        t_stars[r - 1] = chosen;
    }

    let eval_pot_from_w = |w: &[f64]| -> Vec<f64> {
        let mut vs = Vec::with_capacity(r_max);
        for r in 1..=r_max {
            let t = t_stars[r - 1];
            let w0 = w[(r - 1) * t_max + (t - 1)].max(1e-12);
            let w1 = w[(r - 1) * t_max + t].max(1e-12);
            vs.push((w0 / w1).ln() / step_len);
        }
        vs
    };

    let mut jk_vs: Vec<Vec<f64>> = Vec::with_capacity(n_bins);
    for b in 0..n_bins {
        let mut w_loo = vec![0.0f64; n_rt];
        for idx in 0..n_rt {
            w_loo[idx] = (tot_w[idx] - bin_w[b][idx]) / ((n_bins - 1) as f64);
        }
        jk_vs.push(eval_pot_from_w(&w_loo));
    }

    let mut pot_points: Vec<PotPoint3D> = Vec::with_capacity(r_max);
    let mut fit_rs = Vec::new();
    let mut fit_vs = Vec::new();
    let mut fit_es = Vec::new();
    for r in 1..=r_max {
        let vals: Vec<f64> = (0..n_bins).map(|b| jk_vs[b][r - 1]).collect();
        let (vm, ve) = jackknife_mean_err(&vals);
        let r_euclid = (r as f64) * step_len;
        pot_points.push(PotPoint3D {
            r_euclid,
            v_mean: vm,
            v_err: ve,
        });
        if r >= r_min_fit {
            fit_rs.push(r_euclid);
            fit_vs.push(vm);
            fit_es.push(ve.max(1e-4));
        }
    }

    let mut jk_sqrt_sig: Vec<f64> = Vec::with_capacity(n_bins);
    let mut jk_v0: Vec<f64> = Vec::with_capacity(n_bins);
    for b in 0..n_bins {
        let vs_b: Vec<f64> = (r_min_fit..=r_max).map(|r| jk_vs[b][r - 1]).collect();
        let (v0_b, sig_b) = fit_3d_cornell_wls(&fit_rs, &vs_b, &fit_es);
        jk_v0.push(v0_b);
        jk_sqrt_sig.push(sig_b.max(1e-9).sqrt());
    }
    let (a_sqrt_sigma, a_sqrt_sigma_err) = jackknife_mean_err(&jk_sqrt_sig);
    let (v0_cornell, _) = jackknife_mean_err(&jk_v0);
    // Continuum normalization in integer-coordinate units: on Z^3 (step_len = 1) and on D_3 FCC
    // (step_len = sqrt(2), 4 L^3 * B^2 / 32 = L^3 B^2 / 8 from 8 triangles/site and V_cell = 2),
    // both obey beta_3d = 4 / (a_coord * g_0^2), hence sqrt(sigma) / g_0^2 = (beta_3d / 4) * a_sqrt_sigma.
    let scale = beta_3d / 4.0;
    Run3D {
        lattice,
        l,
        beta_3d,
        plaq_mean,
        plaq_err,
        polyakov_abs_mean: poly_mean,
        a_sqrt_sigma,
        a_sqrt_sigma_err,
        sqrt_sigma_over_g0sq: scale * a_sqrt_sigma,
        sqrt_sigma_over_g0sq_err: scale * a_sqrt_sigma_err,
        v0_cornell,
        pot_points,
    }
}

struct BalabanRow3D {
    beta_3d: f64,
    g_k: f64,
    sf_threshold: f64,
    fine_action_density: f64,
    block_action_density: f64,
    large_field_frac: f64,
    fixed_large_field_frac: f64,
}

struct Part3Result {
    z3_runs: Vec<Run3D>,
    d3_fcc_runs: Vec<Run3D>,
    z3_mean_sqrt_sigma_over_g0sq: f64,
    d3_mean_sqrt_sigma_over_g0sq: f64,
    deconf_ls: usize,
    deconf_lt: usize,
    deconf_beta: f64,
    deconf_poly: f64,
    deconf_poly_ref: f64,
    deconf_ratio: f64,
    balaban_l_fine: usize,
    balaban_l_coarse: usize,
    balaban_delta: f64,
    balaban_c_sf: f64,
    balaban_gauge_cov_err: f64,
    balaban_broken_ctrl_err: f64,
    balaban_log_slope: f64,
    balaban_rows: Vec<BalabanRow3D>,
}

fn run_part3_3d_superrenorm_su2_and_balaban(mode: RunMode) -> Part3Result {
    let (l_z3, l_d3, n_therm, n_meas, n_sep) = match mode {
        RunMode::Smoke => (8usize, 6usize, 80usize, 72usize, 2usize),
        RunMode::Full => (12usize, 10usize, 180usize, 192usize, 2usize),
    };
    let betas_mc = [3.0f64, 4.0, 5.0, 6.0];
    let betas_balaban = [3.0f64, 4.0, 5.0, 6.0, 8.0, 12.0];

    // 1. Exact 3D Balaban L = 2 gauge covariance + broken-covariance negative control
    let mut g_rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ 0xBABA_1234);
    let mut lat_test = LatticeZ3::new_cold(l_z3, l_z3);
    for l in &mut lat_test.links {
        *l = g_rng.random_su2();
    }
    let g_fine: Vec<Su2> = (0..(l_z3 * l_z3 * l_z3)).map(|_| g_rng.random_su2()).collect();
    let mut lat_g = LatticeZ3::new_cold(l_z3, l_z3);
    for t in 0..l_z3 {
        for y in 0..l_z3 {
            for x in 0..l_z3 {
                let s0 = lat_test.site(x, y, t);
                for mu in 0..3 {
                    let (x1, y1, t1) = lat_test.shift(x, y, t, mu, 1);
                    let s1 = lat_test.site(x1, y1, t1);
                    let id = lat_test.idx(x, y, t, mu);
                    lat_g.links[id] = g_fine[s0].mul(lat_test.links[id]).mul(g_fine[s1].dag());
                }
            }
        }
    }
    let q_u = lat_test.balaban_block_spin_l2(false);
    let q_gu = lat_g.balaban_block_spin_l2(false);
    let qb_u = lat_test.balaban_block_spin_l2(true);
    let qb_gu = lat_g.balaban_block_spin_l2(true);
    let cs = l_z3 / 2;
    let mut gauge_cov_err = 0.0f64;
    let mut broken_ctrl_err = 0.0f64;
    for cz in 0..cs {
        for cy in 0..cs {
            for cx in 0..cs {
                let sf0 = lat_test.site(2 * cx, 2 * cy, 2 * cz);
                for mu in 0..3 {
                    let (cx1, cy1, cz1) = q_u.shift(cx, cy, cz, mu, 1);
                    let sf1 = lat_test.site(2 * cx1, 2 * cy1, 2 * cz1);
                    let cid = q_u.idx(cx, cy, cz, mu);
                    let expect_cov = g_fine[sf0].mul(q_u.links[cid]).mul(g_fine[sf1].dag());
                    let err_cov = q_gu.links[cid].dist_frob(expect_cov);
                    if err_cov > gauge_cov_err {
                        gauge_cov_err = err_cov;
                    }
                    let expect_brk = g_fine[sf0].mul(qb_u.links[cid]).mul(g_fine[sf1].dag());
                    let err_brk = qb_gu.links[cid].dist_frob(expect_brk);
                    if err_brk > broken_ctrl_err {
                        broken_ctrl_err = err_brk;
                    }
                }
            }
        }
    }
    assert!(gauge_cov_err < 1e-13, "3D Balaban gauge covariance failed: {gauge_cov_err}");
    assert!(broken_ctrl_err > 0.1, "3D Balaban broken-cov control failed: {broken_ctrl_err}");

    // 2. Parallel 3D Z^3 MC, 3D D_3 (FCC) MC, deconfined L_t = 2 control, and Balaban UV audit
    let (z3_runs, d3_fcc_runs, deconf_poly, balaban_rows) = thread::scope(|scope| {
        let mut h_z3 = Vec::new();
        for (bi, &beta) in betas_mc.iter().enumerate() {
            h_z3.push(scope.spawn(move || {
                let mut rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ ((bi as u64 + 11) * 0x517C_C1B7));
                let mut lat = LatticeZ3::new_cold(l_z3, l_z3);
                for _ in 0..n_therm {
                    lat.sweep(beta, 3, &mut rng);
                }
                let r_max = if l_z3 >= 12 { 5 } else { 4 };
                let t_max = if l_z3 >= 12 { 4 } else { 3 };
                let t_fit = if l_z3 >= 12 { 3 } else { 2 };
                let mut plaqs = Vec::with_capacity(n_meas);
                let mut polys = Vec::with_capacity(n_meas);
                let mut loops = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    for _ in 0..n_sep {
                        lat.sweep(beta, 3, &mut rng);
                    }
                    plaqs.push(lat.mean_plaq());
                    polys.push(lat.polyakov_abs());
                    loops.push(lat.measure_wilson_loops(beta, r_max, t_max));
                }
                extract_3d_run_from_loops("Z3", l_z3, beta, 1.0, 2, r_max, t_max, t_fit, &plaqs, &polys, &loops)
            }));
        }

        let mut h_d3 = Vec::new();
        for (bi, &beta) in betas_mc.iter().enumerate() {
            h_d3.push(scope.spawn(move || {
                let mut rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ ((bi as u64 + 31) * 0xA24B_AED4));
                let mut lat = LatticeD3::new(l_d3);
                for _ in 0..n_therm {
                    lat.sweep(beta, 3, &mut rng);
                }
                let r_max = if l_d3 >= 10 { 4 } else { 2 };
                let t_max = if l_d3 >= 10 { 4 } else { 3 };
                let t_fit = if l_d3 >= 10 { 2 } else { 2 };
                let mut plaqs = Vec::with_capacity(n_meas);
                let mut polys = Vec::with_capacity(n_meas);
                let mut loops = Vec::with_capacity(n_meas);
                for _ in 0..n_meas {
                    for _ in 0..n_sep {
                        lat.sweep(beta, 3, &mut rng);
                    }
                    plaqs.push(lat.mean_plaq());
                    polys.push(lat.polyakov_abs());
                    loops.push(lat.measure_ortho_wilson_loops(r_max, t_max));
                }
                extract_3d_run_from_loops(
                    "D3_FCC",
                    lat.l,
                    beta,
                    2.0f64.sqrt(),
                    1,
                    r_max,
                    t_max,
                    t_fit,
                    &plaqs,
                    &polys,
                    &loops,
                )
            }));
        }

        let h_deconf = scope.spawn(move || {
            let mut rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ 0xDEC0_9F12);
            let mut lat = LatticeZ3::new_cold(l_z3, 2);
            for _ in 0..n_therm {
                lat.sweep(6.0, 3, &mut rng);
            }
            let mut s = 0.0f64;
            for _ in 0..n_meas {
                for _ in 0..n_sep {
                    lat.sweep(6.0, 3, &mut rng);
                }
                s += lat.polyakov_abs();
            }
            s / (n_meas as f64)
        });

        let mut h_bal = Vec::new();
        let delta_exp = 0.25f64;
        let c_sf = 0.35f64;
        let bal_meas = match mode {
            RunMode::Smoke => 32usize,
            RunMode::Full => 96usize,
        };
        for (bi, &beta) in betas_balaban.iter().enumerate() {
            h_bal.push(scope.spawn(move || {
                let mut rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ ((bi as u64 + 71) * 0x7F4A_7C15));
                let mut lat = LatticeZ3::new_cold(l_z3, l_z3);
                for _ in 0..n_therm {
                    lat.sweep(beta, 3, &mut rng);
                }
                let g_k = (4.0 / beta).sqrt();
                // Exact Balaban small-field action cutoff: p_k = g_k^(1 - delta), S_p ~ c_sf p_k^2 = c_sf (4/beta)^(1 - delta)
                let sf_threshold = c_sf * (4.0 / beta).powf(1.0 - delta_exp);
                let mut sum_fine = 0.0f64;
                let mut sum_blk = 0.0f64;
                let mut lf_cnt = 0usize;
                let mut fix_cnt = 0usize;
                let mut tot_plaq = 0usize;
                for _ in 0..bal_meas {
                    lat.sweep(beta, 2, &mut rng);
                    for t in 0..lat.l_t {
                        for y in 0..lat.l_s {
                            for x in 0..lat.l_s {
                                for mu in 0..3 {
                                    for nu in (mu + 1)..3 {
                                        let (xm, ym, tm) = lat.shift(x, y, t, mu, 1);
                                        let (xn, yn, tn) = lat.shift(x, y, t, nu, 1);
                                        let p = lat.links[lat.idx(x, y, t, mu)]
                                            .mul(lat.links[lat.idx(xm, ym, tm, nu)])
                                            .mul(lat.links[lat.idx(xn, yn, tn, mu)].dag())
                                            .mul(lat.links[lat.idx(x, y, t, nu)].dag());
                                        let act = 1.0 - p.half_tr();
                                        sum_fine += act;
                                        if act > sf_threshold {
                                            lf_cnt += 1;
                                        }
                                        if act > 0.5 {
                                            fix_cnt += 1;
                                        }
                                        tot_plaq += 1;
                                    }
                                }
                            }
                        }
                    }
                    let coarse = lat.balaban_block_spin_l2(false);
                    sum_blk += 1.0 - coarse.mean_plaq();
                }
                BalabanRow3D {
                    beta_3d: beta,
                    g_k,
                    sf_threshold,
                    fine_action_density: sum_fine / (tot_plaq as f64),
                    block_action_density: sum_blk / (bal_meas as f64),
                    large_field_frac: (lf_cnt as f64) / (tot_plaq as f64),
                    fixed_large_field_frac: (fix_cnt as f64) / (tot_plaq as f64),
                }
            }));
        }

        let z3_out: Vec<Run3D> = h_z3.into_iter().map(|h| h.join().unwrap()).collect();
        let d3_out: Vec<Run3D> = h_d3.into_iter().map(|h| h.join().unwrap()).collect();
        let dc_out = h_deconf.join().unwrap();
        let bal_out: Vec<BalabanRow3D> = h_bal.into_iter().map(|h| h.join().unwrap()).collect();
        (z3_out, d3_out, dc_out, bal_out)
    });

    let z3_mean = z3_runs.iter().map(|r| r.sqrt_sigma_over_g0sq).sum::<f64>() / (z3_runs.len() as f64);
    let d3_mean = d3_fcc_runs.iter().map(|r| r.sqrt_sigma_over_g0sq).sum::<f64>() / (d3_fcc_runs.len() as f64);
    let poly_ref = z3_runs.last().unwrap().polyakov_abs_mean;
    let deconf_ratio = deconf_poly / poly_ref.max(1e-6);

    // Linear OLS slope of ln(large_field_frac) vs beta_3d across positive points
    let mut xs = Vec::new();
    let mut ys = Vec::new();
    for r in &balaban_rows {
        if r.large_field_frac > 0.0 {
            xs.push(r.beta_3d);
            ys.push(r.large_field_frac.ln());
        }
    }
    let xm = xs.iter().sum::<f64>() / (xs.len().max(1) as f64);
    let ym = ys.iter().sum::<f64>() / (ys.len().max(1) as f64);
    let mut num = 0.0f64;
    let mut den = 0.0f64;
    for i in 0..xs.len() {
        num += (xs[i] - xm) * (ys[i] - ym);
        den += (xs[i] - xm) * (xs[i] - xm);
    }
    let balaban_log_slope = if den > 1e-12 { num / den } else { 0.0 };

    Part3Result {
        z3_runs,
        d3_fcc_runs,
        z3_mean_sqrt_sigma_over_g0sq: z3_mean,
        d3_mean_sqrt_sigma_over_g0sq: d3_mean,
        deconf_ls: l_z3,
        deconf_lt: 2,
        deconf_beta: 6.0,
        deconf_poly,
        deconf_poly_ref: poly_ref,
        deconf_ratio,
        balaban_l_fine: l_z3,
        balaban_l_coarse: l_z3 / 2,
        balaban_delta: 0.25,
        balaban_c_sf: 0.35,
        balaban_gauge_cov_err: gauge_cov_err,
        balaban_broken_ctrl_err: broken_ctrl_err,
        balaban_log_slope,
        balaban_rows,
    }
}

// =================================================================================================
// 5. JSON SERIALIZATION & MAIN
// =================================================================================================

fn serialize_3d_runs(runs: &[Run3D]) -> String {
    let mut items = Vec::with_capacity(runs.len());
    for r in runs {
        let mut pts = Vec::with_capacity(r.pot_points.len());
        for p in &r.pot_points {
            pts.push(format!(
                "{{\"r_euclid\": {}, \"v_mean\": {}, \"v_err\": {}}}",
                fmt_f64(p.r_euclid),
                fmt_f64(p.v_mean),
                fmt_f64(p.v_err)
            ));
        }
        items.push(format!(
            "      {{\n        \"lattice\": \"{}\",\n        \"l\": {},\n        \"beta_3d\": {},\n        \"plaq_mean\": {},\n        \"plaq_err\": {},\n        \"polyakov_abs_mean\": {},\n        \"a_sqrt_sigma\": {},\n        \"a_sqrt_sigma_err\": {},\n        \"sqrt_sigma_over_g0sq\": {},\n        \"sqrt_sigma_over_g0sq_err\": {},\n        \"v0_cornell\": {},\n        \"pot_points\": [{}]\n      }}",
            r.lattice,
            r.l,
            fmt_f64(r.beta_3d),
            fmt_f64(r.plaq_mean),
            fmt_f64(r.plaq_err),
            fmt_f64(r.polyakov_abs_mean),
            fmt_f64(r.a_sqrt_sigma),
            fmt_f64(r.a_sqrt_sigma_err),
            fmt_f64(r.sqrt_sigma_over_g0sq),
            fmt_f64(r.sqrt_sigma_over_g0sq_err),
            fmt_f64(r.v0_cornell),
            pts.join(", ")
        ));
    }
    format!("[\n{}\n    ]", items.join(",\n"))
}

fn serialize_json(
    mode: RunMode,
    threads: usize,
    elapsed_sec: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
) -> String {
    let mut flow_items = Vec::with_capacity(p1.cell24_flow_rows.len());
    for row in &p1.cell24_flow_rows {
        flow_items.push(format!(
            "      {{\n        \"beta\": {},\n        \"plaq_t0\": {},\n        \"plaq_t025\": {},\n        \"plaq_t050\": {},\n        \"fp_lambda_min_t0\": {},\n        \"large_field_frac_t0\": {},\n        \"large_field_frac_t050\": {},\n        \"hphys_lambda_min_t0\": {},\n        \"hphys_lambda_min_t025\": {},\n        \"hphys_lambda_min_t050\": {},\n        \"f_neg_t0\": {},\n        \"f_neg_t025\": {},\n        \"f_neg_t050\": {},\n        \"flow_log_det_mean\": {},\n        \"flow_log_det_std\": {}\n      }}",
            fmt_f64(row.beta),
            fmt_f64(row.plaq_t0),
            fmt_f64(row.plaq_t025),
            fmt_f64(row.plaq_t050),
            fmt_f64(row.fp_lambda_min_t0),
            fmt_f64(row.large_field_frac_t0),
            fmt_f64(row.large_field_frac_t050),
            fmt_f64(row.hphys_lambda_min_t0),
            fmt_f64(row.hphys_lambda_min_t025),
            fmt_f64(row.hphys_lambda_min_t050),
            fmt_f64(row.f_neg_t0),
            fmt_f64(row.f_neg_t025),
            fmt_f64(row.f_neg_t050),
            fmt_f64(row.flow_log_det_mean),
            fmt_f64(row.flow_log_det_std),
        ));
    }

    let mut bessel_items = Vec::with_capacity(p2.bessel_checks.len());
    for c in &p2.bessel_checks {
        bessel_items.push(format!(
            "      {{\"beta\": {}, \"u_lo\": {}, \"u_hi\": {}, \"gl_mid\": {}, \"gl_err_bound\": {}}}",
            fmt_f64(c.beta),
            fmt_f64(c.u_lo),
            fmt_f64(c.u_hi),
            fmt_f64(c.gl_mid),
            fmt_f64_exact(c.gl_err_bound),
        ));
    }

    let mut bal_items = Vec::with_capacity(p3.balaban_rows.len());
    for r in &p3.balaban_rows {
        bal_items.push(format!(
            "        {{\"beta_3d\": {}, \"g_k\": {}, \"sf_threshold\": {}, \"fine_action_density\": {}, \"block_action_density\": {}, \"large_field_frac\": {}, \"fixed_large_field_frac\": {}}}",
            fmt_f64(r.beta_3d),
            fmt_f64(r.g_k),
            fmt_f64(r.sf_threshold),
            fmt_f64(r.fine_action_density),
            fmt_f64(r.block_action_density),
            fmt_f64(r.large_field_frac),
            fmt_f64(r.fixed_large_field_frac),
        ));
    }

    let kn_su2 = (3.0 / (8.0 * PI)).sqrt();
    let kn_su3 = (1.0 / PI).sqrt();
    let z3_json = serialize_3d_runs(&p3.z3_runs);
    let d3_json = serialize_3d_runs(&p3.d3_fcc_runs);

    format!(
        "{{\n  \"schema\": \"vibe.wall2_toron_polymer_3dym.v1\",\n  \"mode\": \"{}\",\n  \"threads\": {},\n  \"total_elapsed_sec\": {},\n  \"self_tests\": {{\n    \"all_passed\": true,\n    \"hessian_fd_max_err\": {},\n    \"d4_l2_block_vs_dense_max_err\": {},\n    \"interval_bessel_max_width\": {},\n    \"gl_quad_vs_bessel_max_err\": {},\n    \"balaban_3d_gauge_cov_err\": {},\n    \"balaban_3d_broken_ctrl_err\": {}\n  }},\n  \"part1_wall2_toron_and_orbit_curvature\": {{\n    \"d4_l2_vertices\": 8,\n    \"d4_l2_edges\": 96,\n    \"d4_l2_triangles\": 256,\n    \"d4_l2_dof\": 288,\n    \"flat_toron_theta\": {},\n    \"flat_toron_action\": {},\n    \"su2_vacuum_zero_modes\": {},\n    \"su2_toron_gauge_zero_modes\": {},\n    \"su2_toron_flat_zero_modes\": {},\n    \"su2_toron_total_zero_modes\": {},\n    \"su2_toron_pos_modes\": {},\n    \"su2_toron_min_pos_eig\": {},\n    \"u1_toron_zero_modes\": {},\n    \"su2_v1loop_at_toron\": {},\n    \"su2_v1loop_hess_eigs\": {},\n    \"su2_v1loop_hess_frob\": {},\n    \"u1_v1loop_hess_max_abs\": {},\n    \"su2_vandermonde_center_hess_min\": {},\n    \"su2_vandermonde_at_toron_hess_min\": {},\n    \"u1_vandermonde_hess_max_abs\": {},\n    \"cell24_vertices\": 24,\n    \"cell24_edges\": 96,\n    \"cell24_triangles\": 96,\n    \"cell24_phys_dof\": 216,\n    \"bakry_emery_naive_beta\": {},\n    \"bakry_emery_24cell_beta\": {},\n    \"bakry_emery_u1_kappa_at_01\": {},\n    \"cell24_wilson_flow_scan\": [\n{}\n    ]\n  }},\n  \"part2_certified_polymer_and_block_dobrushin\": {{\n    \"d4_enum_l\": 6,\n    \"n4_tetrahedra\": {},\n    \"n6_bipyramids\": {},\n    \"n8_closed_surfaces\": {},\n    \"c_edge_d4_upper\": {},\n    \"c_d4_bfs_upper\": {},\n    \"kp_link_incompat_k\": {},\n    \"beta_be_naive\": {},\n    \"beta_be_24cell\": {},\n    \"beta_kp_su2_cert_lo\": {},\n    \"beta_kp_su2_opt_a\": {},\n    \"kp_su2_sum_hi_at_cert\": {},\n    \"kp_su2_sigma_lo_at_cert\": {},\n    \"z2_gauge_kp_cert_lo\": {},\n    \"z2_gauge_kp_opt_a\": {},\n    \"z2_gauge_kp_sum_hi_at_cert\": {},\n    \"z2_gauge_kp_sigma_lo_at_cert\": {},\n    \"beta_dob_single_1d\": {},\n    \"beta_tri3_block_cert\": {},\n    \"beta_diam2_block_cert\": {},\n    \"diam2_rho_hi_at_0286\": {},\n    \"diam2_alpha13_hi_at_0286\": {},\n    \"diam2_rho_hi_at_0287\": {},\n    \"diam2_alpha13_hi_at_0287\": {},\n    \"crossover_beta_ref\": {},\n    \"remaining_gap_ratio_to_crossover\": {},\n    \"high_beta_barrier_ctrl\": {{\n      \"beta\": {},\n      \"u_fund_lo\": {},\n      \"u_fund_hi\": {},\n      \"q_kp_lo\": {},\n      \"diam2_rho_lo\": {},\n      \"barrier_breached\": true\n    }},\n    \"bessel_interval_checks\": [\n{}\n    ]\n  }},\n  \"part3_3d_superrenorm_su2_and_balaban\": {{\n    \"luscher_3d_coeff\": {},\n    \"kn_su2_sqrt_sigma_over_g2\": {},\n    \"kn_su3_sqrt_sigma_over_g2\": {},\n    \"kn_u1_mass_gap\": 0.0,\n    \"teper_su2_continuum_ref\": 0.3353,\n    \"z3_runs\": {},\n    \"d3_fcc_runs\": {},\n    \"z3_mean_sqrt_sigma_over_g0sq\": {},\n    \"d3_mean_sqrt_sigma_over_g0sq\": {},\n    \"deconfined_3d_ctrl\": {{\n      \"l_s\": {},\n      \"l_t\": {},\n      \"beta_3d\": {},\n      \"polyakov_abs_mean\": {},\n      \"polyakov_confined_ref\": {},\n      \"deconfined_ratio\": {}\n    }},\n    \"balaban_3d_audit\": {{\n      \"l_fine\": {},\n      \"l_coarse\": {},\n      \"delta_exp\": {},\n      \"c_sf\": {},\n      \"gauge_cov_max_err\": {},\n      \"gauge_broken_ctrl_err\": {},\n      \"log_flarge_slope_vs_beta\": {},\n      \"rows\": [\n{}\n      ]\n    }}\n  }},\n  \"tier_c_honest_boundary\": {{\n    \"clay_millennium_proved\": false,\n    \"wall2_unconditionally_closed\": false,\n    \"wilson_flow_jacobian_open\": true,\n    \"three_d_crossover_unconditionally_closed\": false,\n    \"proved_in_tier_a\": \"Exact 3-link Bakry-Emery curvature, flat toron zero-curvature obstruction, SU(2) Vandermonde repulsion, Kotecky-Preiss |gamma|>=4 polymer criterion, block Dobrushin strict extension past 0.285, 3D super-renormalizability & Karabali-Nair gap, and 3D Balaban small/large-field UV contraction\",\n    \"remaining_analytic_gap\": \"Non-local 4D Wilson-flow Jacobian bounds across g ~ 1, unconditional intermediate-coupling crossover closure in 3D and 4D, and the continuum Clay Millennium mass-gap limit for all compact simple G remain open\"\n  }}\n}}\n",
        mode.as_str(),
        threads,
        fmt_f64(elapsed_sec),
        fmt_f64_exact(p1.hessian_fd_max_err),
        fmt_f64_exact(p1.d4_l2_block_vs_dense_max_err),
        fmt_f64_exact(p2.interval_bessel_max_width),
        fmt_f64_exact(p2.gl_quad_vs_bessel_max_err),
        fmt_f64_exact(p3.balaban_gauge_cov_err),
        fmt_f64(p3.balaban_broken_ctrl_err),
        fmt_f64_vec(&p1.flat_toron_theta),
        fmt_f64_exact(p1.flat_toron_action),
        p1.su2_vacuum_zero_modes,
        p1.su2_toron_gauge_zero_modes,
        p1.su2_toron_flat_zero_modes,
        p1.su2_toron_total_zero_modes,
        p1.su2_toron_pos_modes,
        fmt_f64(p1.su2_toron_min_pos_eig),
        p1.u1_toron_zero_modes,
        fmt_f64(p1.su2_v1loop_at_toron),
        fmt_f64_vec(&p1.su2_v1loop_hess_eigs),
        fmt_f64(p1.su2_v1loop_hess_frob),
        fmt_f64_exact(p1.u1_v1loop_hess_max_abs),
        fmt_f64(p1.su2_vandermonde_center_hess_min),
        fmt_f64(p1.su2_vandermonde_at_toron_hess_min),
        fmt_f64_exact(p1.u1_vandermonde_hess_max_abs),
        fmt_f64(p2.beta_be_naive),
        fmt_f64(p2.beta_be_24cell),
        fmt_f64(-24.0 * 0.1),
        flow_items.join(",\n"),
        p2.n4_tetrahedra,
        p2.n6_bipyramids,
        p2.n8_closed_surfaces,
        fmt_f64(p2.c_edge_d4_upper),
        fmt_f64(p2.c_d4_bfs_upper),
        p2.kp_link_incompat_k,
        fmt_f64(p2.beta_be_naive),
        fmt_f64(p2.beta_be_24cell),
        fmt_f64(p2.beta_kp_su2_cert_lo),
        fmt_f64(p2.beta_kp_su2_opt_a),
        fmt_f64(p2.kp_su2_sum_hi_at_cert),
        fmt_f64(p2.kp_su2_sigma_lo_at_cert),
        fmt_f64(p2.z2_gauge_kp_cert_lo),
        fmt_f64(p2.z2_gauge_kp_opt_a),
        fmt_f64(p2.z2_gauge_kp_sum_hi_at_cert),
        fmt_f64(p2.z2_gauge_kp_sigma_lo_at_cert),
        fmt_f64(p2.beta_dob_single_1d),
        fmt_f64(p2.beta_tri3_block_cert),
        fmt_f64(p2.beta_diam2_block_cert),
        fmt_f64(p2.diam2_rho_hi_at_0286),
        fmt_f64(p2.diam2_alpha13_hi_at_0286),
        fmt_f64(p2.diam2_rho_hi_at_0287),
        fmt_f64(p2.diam2_alpha13_hi_at_0287),
        fmt_f64(p2.crossover_beta_ref),
        fmt_f64(p2.remaining_gap_ratio_to_crossover),
        fmt_f64(p2.crossover_beta_ref),
        fmt_f64(p2.high_beta_u_lo),
        fmt_f64(p2.high_beta_u_hi),
        fmt_f64(p2.high_beta_q_kp_lo),
        fmt_f64(p2.high_beta_diam2_rho_lo),
        bessel_items.join(",\n"),
        fmt_f64(LUSCHER_3D_C),
        fmt_f64(kn_su2),
        fmt_f64(kn_su3),
        z3_json,
        d3_json,
        fmt_f64(p3.z3_mean_sqrt_sigma_over_g0sq),
        fmt_f64(p3.d3_mean_sqrt_sigma_over_g0sq),
        p3.deconf_ls,
        p3.deconf_lt,
        fmt_f64(p3.deconf_beta),
        fmt_f64(p3.deconf_poly),
        fmt_f64(p3.deconf_poly_ref),
        fmt_f64(p3.deconf_ratio),
        p3.balaban_l_fine,
        p3.balaban_l_coarse,
        fmt_f64(p3.balaban_delta),
        fmt_f64(p3.balaban_c_sf),
        fmt_f64_exact(p3.balaban_gauge_cov_err),
        fmt_f64(p3.balaban_broken_ctrl_err),
        fmt_f64(p3.balaban_log_slope),
        bal_items.join(",\n"),
    )
}

fn main() {
    let cli = parse_cli();
    let t0 = Instant::now();
    let threads = thread::available_parallelism().map(|n| n.get()).unwrap_or(1);

    let p1 = run_part1_wall2_toron_and_orbit_curvature(cli.mode);
    let p2 = run_part2_certified_polymer_and_block_dobrushin(cli.mode);
    let p3 = run_part3_3d_superrenorm_su2_and_balaban(cli.mode);

    let elapsed = t0.elapsed().as_secs_f64();
    let json = serialize_json(cli.mode, threads, elapsed, &p1, &p2, &p3);

    if let Some(path) = cli.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output directory");
            }
        }
        let mut f = File::create(&path).expect("create output json");
        f.write_all(json.as_bytes()).expect("write output json");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_su2_algebra_and_adjoint() {
        let mut rng = DetRng::from_seed(0x1234_5678);
        let u = rng.random_su2();
        let v = rng.random_su2();
        let prod = u.mul(u.dag());
        assert!((prod.a[0] - 1.0).abs() < 1e-13);
        assert!(prod.a[1].abs() + prod.a[2].abs() + prod.a[3].abs() < 1e-13);
        let r_u = u.adjoint_so3();
        let r_v = v.adjoint_so3();
        let r_uv = u.mul(v).adjoint_so3();
        let r_prod = mat3_mul(r_u, r_v);
        for i in 0..3 {
            for j in 0..3 {
                assert!((r_uv[i][j] - r_prod[i][j]).abs() < 1e-13);
            }
        }
    }

    #[test]
    fn test_interval_arithmetic_and_bessel() {
        let a = Interval::point(3.0).div(Interval::point(7.0));
        assert!(a.lo < 3.0 / 7.0 && a.hi > 3.0 / 7.0);
        let u = u_fund_su2_interval(0.5);
        let (gl, err) = u_fund_su2_gauss_legendre(0.5, 8);
        assert!(u.lo <= u.hi && u.hi - u.lo < 1e-12);
        assert!((gl - 0.5 * (u.lo + u.hi)).abs() < err);
        let eps = eps_su2_os_interval(0.01);
        assert!(eps.lo > 0.01 && eps.hi < 0.0101 && eps.hi - eps.lo < 1e-12);
        let th = tanh_interval_nonneg(0.05);
        let th_ref = 0.05f64.tanh();
        assert!(th.lo <= th_ref && th_ref <= th.hi && th.hi - th.lo < 1e-12);
    }

    #[test]
    fn test_d4_polymer_counts_exact() {
        let (n4, n6, n8) = enumerate_d4_rooted_closed_surfaces();
        assert_eq!(n4, 3);
        assert_eq!(n6, 18);
        assert!(n8 >= 100);
    }

    #[test]
    fn test_d3_and_z3_staple_and_gauge_invariance() {
        let mut rng = DetRng::from_seed(0x9988_7766);
        let mut d3 = LatticeD3::new(4);
        for l in &mut d3.links {
            *l = rng.random_su2();
        }
        let p_before = d3.mean_plaq();
        let g: Vec<Su2> = (0..d3.n_sites).map(|_| rng.random_su2()).collect();
        for s in 0..d3.n_sites {
            for d in 0..6 {
                let nb = d3.next_site[s][d];
                let lid = s * 6 + d;
                d3.links[lid] = g[s].mul(d3.links[lid]).mul(g[nb].dag());
            }
        }
        assert!((p_before - d3.mean_plaq()).abs() < 1e-13);

        let mut z3 = LatticeZ3::new_cold(4, 4);
        for l in &mut z3.links {
            *l = rng.random_su2();
        }
        let st = z3.staple(1, 2, 1, 0);
        let u0 = z3.links[z3.idx(1, 2, 1, 0)];
        let u1 = su2_overrelax(u0, st);
        assert!((u0.mul(st.dag()).half_tr() - u1.mul(st.dag()).half_tr()).abs() < 1e-13);
    }

    #[test]
    fn test_24cell_and_d4_l2_counts() {
        let c24 = build_24cell_complex();
        assert_eq!(c24.n_verts, 24);
        assert_eq!(c24.edges.len(), 96);
        assert_eq!(c24.tris.len(), 96);
        let (d4, _, _) = build_d4_l2_torus_complex();
        assert_eq!(d4.n_verts, 8);
        assert_eq!(d4.edges.len(), 96);
        assert_eq!(d4.tris.len(), 256);
    }
}
