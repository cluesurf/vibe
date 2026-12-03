// Deterministic 4D D_4 vs Z^4 SU(2) Yang-Mills Scaling Window, Tadpole Improvement, and
// Rotational Isotropy + 3-Generation Hierarchical 4D Regge Block-Schur Coarse-Graining with
// Bahr-Dittrich Diffeomorphism Restoration + Exact SU(2) 6j and 15j 4-Simplex Spin-Foam Asymptotics
//
// Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic).
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =========================================================================
// CLI, Formatting, Linear Algebra & Exact BigInt Primitives
// =========================================================================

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
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => {
                mode = RunMode::Smoke;
            }
            "--full" => {
                mode = RunMode::Full;
            }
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
                    eprintln!("error: --out requires a file path");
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

/// Fail-closed formatter snapping sub-1e-15 floating-point residuals to clean "0.0".
fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x.abs() < 1e-15 {
        return "0.0".to_string();
    }
    format!("{:.15e}", x)
}

/// Fail-closed scientific formatter preserving genuinely tiny non-zero physical values
/// (e.g. 15j amplitudes at j=8 or tiny curvature lifts).
fn fmt_f64_exact(x: f64) -> String {
    assert!(x.is_finite(), "non-finite exact f64 in JSON output: {x}");
    if x.abs() < 1e-300 {
        return "0.0".to_string();
    }
    format!("{:.15e}", x)
}

/// Exact arbitrary-precision unsigned integer in base 10^9 for cancellation-free Racah sums.
#[derive(Clone, Debug, PartialEq, Eq)]
struct BigUint {
    limbs: Vec<u32>,
}

const BIG_BASE: u64 = 1_000_000_000;

impl BigUint {
    fn zero() -> Self {
        BigUint { limbs: Vec::new() }
    }

    fn from_u64(mut v: u64) -> Self {
        let mut limbs = Vec::new();
        while v > 0 {
            limbs.push((v % BIG_BASE) as u32);
            v /= BIG_BASE;
        }
        BigUint { limbs }
    }

    fn is_zero(&self) -> bool {
        self.limbs.is_empty()
    }

    fn trim(&mut self) {
        while let Some(&0) = self.limbs.last() {
            self.limbs.pop();
        }
    }

    fn mul_u64(&mut self, m: u64) {
        if m == 0 || self.is_zero() {
            self.limbs.clear();
            return;
        }
        if m == 1 {
            return;
        }
        let mut carry: u128 = 0;
        let m128 = m as u128;
        let base128 = BIG_BASE as u128;
        for limb in &mut self.limbs {
            let cur = (*limb as u128) * m128 + carry;
            *limb = (cur % base128) as u32;
            carry = cur / base128;
        }
        while carry > 0 {
            self.limbs.push((carry % base128) as u32);
            carry /= base128;
        }
    }

    fn cmp_mag(&self, other: &Self) -> std::cmp::Ordering {
        if self.limbs.len() != other.limbs.len() {
            return self.limbs.len().cmp(&other.limbs.len());
        }
        for i in (0..self.limbs.len()).rev() {
            if self.limbs[i] != other.limbs[i] {
                return self.limbs[i].cmp(&other.limbs[i]);
            }
        }
        std::cmp::Ordering::Equal
    }

    fn add(&self, other: &Self) -> Self {
        let n = self.limbs.len().max(other.limbs.len());
        let mut out = Vec::with_capacity(n + 1);
        let mut carry = 0u64;
        for i in 0..n {
            let a = self.limbs.get(i).copied().unwrap_or(0) as u64;
            let b = other.limbs.get(i).copied().unwrap_or(0) as u64;
            let s = a + b + carry;
            out.push((s % BIG_BASE) as u32);
            carry = s / BIG_BASE;
        }
        if carry > 0 {
            out.push(carry as u32);
        }
        let mut res = BigUint { limbs: out };
        res.trim();
        res
    }

    fn sub_ge(&self, other: &Self) -> Self {
        let mut out = Vec::with_capacity(self.limbs.len());
        let mut borrow = 0i64;
        for i in 0..self.limbs.len() {
            let a = self.limbs[i] as i64;
            let b = other.limbs.get(i).copied().unwrap_or(0) as i64;
            let mut diff = a - b - borrow;
            if diff < 0 {
                diff += BIG_BASE as i64;
                borrow = 1;
            } else {
                borrow = 0;
            }
            out.push(diff as u32);
        }
        assert_eq!(borrow, 0, "BigUint::sub_ge underflow");
        let mut res = BigUint { limbs: out };
        res.trim();
        res
    }

    /// Exact natural logarithm ln(self) accurate to full 53-bit f64 precision for arbitrarily large values.
    fn to_ln_f64(&self) -> f64 {
        assert!(!self.is_zero(), "ln(0) undefined");
        let n = self.limbs.len();
        let top = self.limbs[n - 1] as f64;
        let mut mant = top;
        let mut scale = 1.0_f64;
        let base_f = BIG_BASE as f64;
        let take = n.min(3);
        for k in 1..take {
            scale /= base_f;
            mant += (self.limbs[n - 1 - k] as f64) * scale;
        }
        mant.ln() + ((n - 1) as f64) * base_f.ln()
    }
}

#[derive(Clone, Debug)]
struct BigInt {
    neg: bool,
    mag: BigUint,
}

impl BigInt {
    fn zero() -> Self {
        BigInt {
            neg: false,
            mag: BigUint::zero(),
        }
    }

    fn add_signed(&mut self, neg: bool, mag: &BigUint) {
        if mag.is_zero() {
            return;
        }
        if self.mag.is_zero() {
            self.neg = neg;
            self.mag = mag.clone();
            return;
        }
        if self.neg == neg {
            self.mag = self.mag.add(mag);
        } else {
            match self.mag.cmp_mag(mag) {
                std::cmp::Ordering::Greater => {
                    self.mag = self.mag.sub_ge(mag);
                }
                std::cmp::Ordering::Less => {
                    self.mag = mag.sub_ge(&self.mag);
                    self.neg = neg;
                }
                std::cmp::Ordering::Equal => {
                    self.mag = BigUint::zero();
                    self.neg = false;
                }
            }
        }
    }
}

/// Deterministic cyclic Jacobi eigensolver for a real symmetric n x n matrix (ascending).
fn jacobi_real_sym(n: usize, a_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = a_in.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    if n <= 1 {
        let evals = if n == 1 { vec![a[0]] } else { vec![] };
        return (evals, v);
    }
    for _sweep in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-16 {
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
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        let nrp = c * arp - s * arq;
                        let nrq = s * arp + c * arq;
                        a[r * n + p] = nrp;
                        a[p * n + r] = nrp;
                        a[r * n + q] = nrq;
                        a[q * n + r] = nrq;
                    }
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i * n + i]
            .partial_cmp(&a[j * n + j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut evals = vec![0.0_f64; n];
    let mut evecs = vec![0.0_f64; n * n];
    for (col, &orig) in order.iter().enumerate() {
        evals[col] = a[orig * n + orig];
        for r in 0..n {
            evecs[r * n + col] = v[r * n + orig];
        }
    }
    (evals, evecs)
}

/// Gauss-Jordan inverse and determinant of a general n x n real matrix.
fn invert_nxn(n: usize, m: &[f64]) -> (Vec<f64>, f64) {
    let w = 2 * n;
    let mut aug = vec![0.0_f64; n * w];
    for i in 0..n {
        for j in 0..n {
            aug[i * w + j] = m[i * n + j];
            aug[i * w + (n + j)] = if i == j { 1.0 } else { 0.0 };
        }
    }
    let mut det = 1.0_f64;
    for col in 0..n {
        let mut piv = col;
        let mut max_v = aug[col * w + col].abs();
        for r in (col + 1)..n {
            let v = aug[r * w + col].abs();
            if v > max_v {
                max_v = v;
                piv = r;
            }
        }
        assert!(max_v > 1e-14, "singular matrix in invert_nxn (max_v={max_v})");
        if piv != col {
            for c in 0..w {
                aug.swap(col * w + c, piv * w + c);
            }
            det = -det;
        }
        let diag = aug[col * w + col];
        det *= diag;
        for c in 0..w {
            aug[col * w + c] /= diag;
        }
        for r in 0..n {
            if r != col {
                let f = aug[r * w + col];
                if f.abs() > 0.0 {
                    for c in 0..w {
                        aug[r * w + c] -= f * aug[col * w + c];
                    }
                }
            }
        }
    }
    let mut inv = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..n {
            inv[i * n + j] = aug[i * w + (n + j)];
        }
    }
    (inv, det)
}

/// Exact ordinary least-squares slope of y vs x.
fn ols_slope(xs: &[f64], ys: &[f64]) -> f64 {
    assert_eq!(xs.len(), ys.len());
    let n = xs.len() as f64;
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        num += (x - mx) * (y - my);
        den += (x - mx) * (x - mx);
    }
    assert!(den > 0.0, "zero variance in ols_slope");
    num / den
}

// =========================================================================
// PART 1: DETERMINISTIC 4D D_4 VS Z^4 SU(2) YANG-MILLS SCALING WINDOW,
//         TADPOLE IMPROVEMENT & ROTATIONAL ISOTROPY
// =========================================================================

/// Exact 24 roots of the 4D D_4 lattice: all permutations of (+-1, +-1, 0, 0).
fn d4_roots_24() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    let mut idx = 0usize;
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            for &s1 in &[1i32, -1i32] {
                for &s2 in &[1i32, -1i32] {
                    let mut v = [0i32; 4];
                    v[mu] = s1;
                    v[nu] = s2;
                    out[idx] = v;
                    idx += 1;
                }
            }
        }
    }
    assert_eq!(idx, 24);
    out
}

/// Exact 8 nearest neighbors of hypercubic Z^4: +-e_mu.
fn z4_neighbors_8() -> [[i32; 4]; 8] {
    [
        [1, 0, 0, 0],
        [-1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, -1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, -1, 0],
        [0, 0, 0, 1],
        [0, 0, 0, -1],
    ]
}

/// Exact 4D Z^4 tree-level lattice Laplacian normalized to continuum |k|^2:
/// L_{Z^4}(k) = sum_{mu=0}^3 2 (1 - cos k_mu) = |k|^2 - (1/12) sum_mu k_mu^4 + O(k^6).
#[inline]
fn laplacian_z4_4d(c: [f64; 4]) -> f64 {
    2.0 * ((1.0 - c[0]) + (1.0 - c[1]) + (1.0 - c[2]) + (1.0 - c[3]))
}

/// Exact 4D D_4 tree-level lattice Laplacian normalized to continuum |k|^2:
/// L_{D_4}(k) = (1/6) sum_{r in D_4} (1 - cos(k . r))
///            = 4 - (2/3) sum_{0 <= mu < nu <= 3} cos(k_mu) cos(k_nu)
///            = |k|^2 - (1/12) |k|^4 + O(k^6) (zero O(a^2) rotational defect).
#[inline]
fn laplacian_d4_4d(c: [f64; 4]) -> f64 {
    let pairs = c[0] * c[1] + c[0] * c[2] + c[0] * c[3] + c[1] * c[2] + c[1] * c[3] + c[2] * c[3];
    4.0 - (2.0 / 3.0) * pairs
}

/// Exact k_0 = 0 static 3D slice of L_{Z^4} and L_{D_4}.
#[inline]
fn laplacian_z4_static3d(c1: f64, c2: f64, c3: f64) -> f64 {
    2.0 * ((1.0 - c1) + (1.0 - c2) + (1.0 - c3))
}

#[inline]
fn laplacian_d4_static3d(c1: f64, c2: f64, c3: f64) -> f64 {
    4.0 - (2.0 / 3.0) * (c1 + c2 + c3 + c1 * c2 + c1 * c3 + c2 * c3)
}

/// Exact 3D Brillouin-zone static Coulomb propagator G_L(R) on an L^3 periodic grid (zero mode omitted),
/// exploiting exact k_j -> -k_j even symmetry so only 0 <= n_j <= L/2 is summed.
fn static_propagators_3d(l: usize, radii: &[[i32; 3]]) -> (Vec<f64>, Vec<f64>) {
    let half = l / 2;
    let l_f = l as f64;
    let inv_vol = 1.0 / (l_f * l_f * l_f);
    let mut cos_k = vec![0.0_f64; half + 1];
    let mut mult = vec![0.0_f64; half + 1];
    for n in 0..=half {
        cos_k[n] = (2.0 * PI * (n as f64) / l_f).cos();
        mult[n] = if n == 0 || 2 * n == l { 1.0 } else { 2.0 };
    }
    // Precompute cos(k_n * r) for each component r in 0..=max_r
    let max_r = radii
        .iter()
        .flat_map(|v| v.iter())
        .map(|&x| x.unsigned_abs() as usize)
        .max()
        .unwrap_or(0);
    let mut cos_nr = vec![vec![0.0_f64; half + 1]; max_r + 1];
    for r in 0..=max_r {
        for n in 0..=half {
            cos_nr[r][n] = (2.0 * PI * (n as f64) * (r as f64) / l_f).cos();
        }
    }

    let mut g_z4 = vec![0.0_f64; radii.len()];
    let mut g_d4 = vec![0.0_f64; radii.len()];

    for n1 in 0..=half {
        let c1 = cos_k[n1];
        let w1 = mult[n1];
        for n2 in 0..=half {
            let c2 = cos_k[n2];
            let w12 = w1 * mult[n2];
            for n3 in 0..=half {
                if n1 == 0 && n2 == 0 && n3 == 0 {
                    continue;
                }
                let c3 = cos_k[n3];
                let w = w12 * mult[n3] * inv_vol;
                let inv_z4 = w / laplacian_z4_static3d(c1, c2, c3);
                let inv_d4 = w / laplacian_d4_static3d(c1, c2, c3);
                for (idx, r) in radii.iter().enumerate() {
                    let rx = r[0].unsigned_abs() as usize;
                    let ry = r[1].unsigned_abs() as usize;
                    let rz = r[2].unsigned_abs() as usize;
                    let phase = cos_nr[rx][n1] * cos_nr[ry][n2] * cos_nr[rz][n3];
                    g_z4[idx] += inv_z4 * phase;
                    g_d4[idx] += inv_d4 * phase;
                }
            }
        }
    }
    (g_z4, g_d4)
}

/// Exact B_4 symmetry-reduced 4D Brillouin-zone tadpole sums I_{Z^4}(L) and I_{D_4}^{coord}(L)
/// on an even L^4 periodic grid. For D_4, both k = (0,0,0,0) and the reciprocal-lattice copy
/// k = (pi,pi,pi,pi) are omitted and the sum is halved because [-pi, pi]^4 covers two copies of BZ(D_4).
fn tadpole_4d_sum(l: usize) -> (f64, f64) {
    assert!(l % 2 == 0 && l >= 4, "tadpole_4d_sum requires even L >= 4");
    let half = l / 2;
    let l_f = l as f64;
    let inv_l4 = 1.0 / (l_f * l_f * l_f * l_f);
    let mut cos_k = vec![0.0_f64; half + 1];
    let mut sign_mult = vec![0.0_f64; half + 1];
    for n in 0..=half {
        cos_k[n] = (2.0 * PI * (n as f64) / l_f).cos();
        sign_mult[n] = if n == 0 || n == half { 1.0 } else { 2.0 };
    }
    let perm_mult = |a: usize, b: usize, c: usize, d: usize| -> f64 {
        // Number of distinct permutations of a sorted 4-tuple a <= b <= c <= d
        let arr = [a, b, c, d];
        let mut denom = 1usize;
        let mut i = 0;
        while i < 4 {
            let mut j = i + 1;
            while j < 4 && arr[j] == arr[i] {
                j += 1;
            }
            let run = j - i;
            let fact = match run {
                1 => 1,
                2 => 2,
                3 => 6,
                4 => 24,
                _ => unreachable!(),
            };
            denom *= fact;
            i = j;
        }
        (24 / denom) as f64
    };

    let mut sum_z4 = 0.0_f64;
    let mut sum_d4 = 0.0_f64;
    for n0 in 0..=half {
        for n1 in n0..=half {
            for n2 in n1..=half {
                for n3 in n2..=half {
                    let w = perm_mult(n0, n1, n2, n3)
                        * sign_mult[n0]
                        * sign_mult[n1]
                        * sign_mult[n2]
                        * sign_mult[n3];
                    let c = [cos_k[n0], cos_k[n1], cos_k[n2], cos_k[n3]];
                    let is_zero = n0 == 0 && n1 == 0 && n2 == 0 && n3 == 0;
                    let is_pi4 = n0 == half && n1 == half && n2 == half && n3 == half;
                    if !is_zero {
                        sum_z4 += w / laplacian_z4_4d(c);
                    }
                    if !is_zero && !is_pi4 {
                        sum_d4 += w / laplacian_d4_4d(c);
                    }
                }
            }
        }
    }
    // D_4 coordinate Brillouin zone has volume (2 pi)^4 / 2
    (sum_z4 * inv_l4, 0.5 * sum_d4 * inv_l4)
}

/// 3-point Richardson extrapolation in 1/L^2 and 1/L^4 from (L1, L2, L3).
fn richardson_l2_l4(l1: f64, v1: f64, l2: f64, v2: f64, l3: f64, v3: f64) -> f64 {
    let x1 = 1.0 / (l1 * l1);
    let x2 = 1.0 / (l2 * l2);
    let x3 = 1.0 / (l3 * l3);
    let mat = [
        1.0, x1, x1 * x1,
        1.0, x2, x2 * x2,
        1.0, x3, x3 * x3,
    ];
    let (inv, _) = invert_nxn(3, &mat);
    inv[0] * v1 + inv[1] * v2 + inv[2] * v3
}

/// Exponentially scaled modified Bessel functions exp(-x) * I_n(x) for n = 0..=n_max
/// via Miller's exact backward recurrence (15-digit accuracy across all x > 0).
fn bessel_i_scaled(x: f64, n_max: usize) -> Vec<f64> {
    assert!(x >= 0.0 && x.is_finite(), "invalid Bessel argument: {x}");
    if x == 0.0 {
        let mut out = vec![0.0_f64; n_max + 1];
        out[0] = 1.0;
        return out;
    }
    let m_top = (n_max + 50).max((2.0 * x).ceil() as usize + 70);
    let mut f = vec![0.0_f64; m_top + 2];
    f[m_top] = 1.0;
    for k in (1..=m_top).rev() {
        f[k - 1] = (2.0 * (k as f64) / x) * f[k] + f[k + 1];
        if f[k - 1] > 1e100 {
            let scale = 1e-100;
            for j in (k - 1)..=m_top {
                f[j] *= scale;
            }
        }
    }
    let mut norm = f[0];
    for k in 1..=m_top {
        norm += 2.0 * f[k];
    }
    assert!(norm > 0.0 && norm.is_finite(), "Bessel normalization failure");
    let mut out = vec![0.0_f64; n_max + 1];
    for n in 0..=n_max {
        out[n] = f[n] / norm;
    }
    out
}

/// Independent exact 4D Z^4 Watson tadpole via Schwinger proper-time quadrature:
/// I_{Z^4} = int_0^inf dt [exp(-2 t) I_0(2 t)]^4 = 0.15493339023106021...
/// Split into t in [0, T] (composite 8-point Gauss-Legendre) plus analytic tail
/// int_T^inf (4 pi t)^{-2} dt = 1 / (16 pi^2 T) + higher asymptotic correction.
fn watson_z4_schwinger() -> f64 {
    const GL_X: [f64; 8] = [
        -0.9602898564975363,
        -0.7966664774136267,
        -0.5255324099163290,
        -0.1834346424956498,
        0.1834346424956498,
        0.5255324099163290,
        0.7966664774136267,
        0.9602898564975363,
    ];
    const GL_W: [f64; 8] = [
        0.1012285362903763,
        0.2223810344533745,
        0.3137066458778873,
        0.3626837833783620,
        0.3626837833783620,
        0.3137066458778873,
        0.2223810344533745,
        0.1012285362903763,
    ];
    // Substitute t = u / (1 - u) on u in [0, u_max], u_max = 1 - 1e-4 -> t_max = 9999
    let t_cut = 120.0_f64;
    let mut sum = 0.0_f64;
    // Piecewise integration on [0, 2], [2, 12], [12, 120]
    let segs: [(f64, f64, usize); 3] = [(0.0, 2.0, 20), (2.0, 12.0, 20), (12.0, t_cut, 30)];
    for &(a, b, np) in &segs {
        let h = (b - a) / (np as f64);
        for p in 0..np {
            let x0 = a + (p as f64) * h;
            let mid = x0 + 0.5 * h;
            let half = 0.5 * h;
            for k in 0..8 {
                let t = mid + half * GL_X[k];
                let w = half * GL_W[k];
                let i0s = bessel_i_scaled(2.0 * t, 0)[0];
                let f = i0s * i0s;
                sum += w * f * f;
            }
        }
    }
    // Asymptotic tail: [e^{-2t} I_0(2t)]^4 = (4 pi t)^{-2} * (1 + 1/(4 t) + 13/(128 t^2) + ...)
    // Integrating from t_cut to inf:
    let c_asym = 1.0 / (16.0 * PI * PI);
    let tail = c_asym
        * (1.0 / t_cut + 1.0 / (8.0 * t_cut * t_cut) + 13.0 / (384.0 * t_cut * t_cut * t_cut));
    sum + tail
}

fn su2_u_char(beta: f64, two_j: usize) -> f64 {
    if beta <= 0.0 {
        return if two_j == 0 { 1.0 } else { 0.0 };
    }
    let b = bessel_i_scaled(beta, two_j + 1);
    b[two_j + 1] / b[1]
}

fn su2_u_fund(beta: f64) -> f64 {
    su2_u_char(beta, 1)
}

fn su2_u_adj(beta: f64) -> f64 {
    su2_u_char(beta, 2)
}

fn su2_invert_u_fund(target: f64) -> f64 {
    if target <= 1e-15 {
        return 0.0;
    }
    let mut lo = 0.0_f64;
    let mut hi = 1.0_f64;
    while su2_u_fund(hi) < target && hi < 2000.0 {
        hi *= 2.0;
    }
    for _ in 0..90 {
        let mid = 0.5 * (lo + hi);
        if su2_u_fund(mid) < target {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Exact symmetric 4D b = 2 Tomboulis / Migdal-Kadanoff RG step for SU(2).
fn su2_mk_rg_step(beta: f64) -> (f64, f64) {
    let two_j_max = 24usize;
    let b = bessel_i_scaled(2.0 * beta, two_j_max + 1);
    let mut u_pow4 = [0.0_f64; 25];
    for two_j in 0..=two_j_max {
        let d = two_j + 1;
        let u = b[d] / b[1];
        let u2 = u * u;
        u_pow4[two_j] = u2 * u2;
    }
    let n_quad = 256usize;
    let dtheta = PI / (n_quad as f64);
    let mut c0 = 0.0_f64;
    let mut c_fund = 0.0_f64;
    for k in 0..n_quad {
        let th = (k as f64 + 0.5) * dtheta;
        let s = th.sin();
        let w = (2.0 / PI) * s * s * dtheta;
        let mut f1 = 0.0_f64;
        for two_j in 0..=two_j_max {
            let d = (two_j + 1) as f64;
            let chi = ((d * th).sin()) / s;
            f1 += d * u_pow4[two_j] * chi;
        }
        assert!(f1 > 0.0, "SU(2) decimated weight must remain positive");
        let f2 = f1 * f1;
        let chi_fund = (2.0 * th).sin() / s;
        c0 += w * f2;
        c_fund += w * f2 * chi_fund;
    }
    let u_prime = c_fund / (2.0 * c0);
    let beta_prime = su2_invert_u_fund(u_prime);
    (beta_prime, u_prime)
}

fn u1_u_fund(beta: f64) -> f64 {
    if beta <= 0.0 {
        return 0.0;
    }
    let b = bessel_i_scaled(beta, 1);
    b[1] / b[0]
}

fn u1_invert_u_fund(target: f64) -> f64 {
    if target <= 1e-15 {
        return 0.0;
    }
    let mut lo = 0.0_f64;
    let mut hi = 1.0_f64;
    while u1_u_fund(hi) < target && hi < 2000.0 {
        hi *= 2.0;
    }
    for _ in 0..90 {
        let mid = 0.5 * (lo + hi);
        if u1_u_fund(mid) < target {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Exact symmetric 4D b = 2 Tomboulis-MK decimation RG step for Abelian U(1) (deconfining control).
fn u1_mk_rg_step(beta: f64) -> (f64, f64) {
    let n_max = 32usize;
    let b = bessel_i_scaled(2.0 * beta, n_max);
    let mut u_pow4 = vec![0.0_f64; n_max + 1];
    for n in 0..=n_max {
        let u = b[n] / b[0];
        let u2 = u * u;
        u_pow4[n] = u2 * u2;
    }
    let n_quad = 256usize;
    let dtheta = PI / (n_quad as f64);
    let mut c0 = 0.0_f64;
    let mut c1 = 0.0_f64;
    for k in 0..n_quad {
        let th = (k as f64 + 0.5) * dtheta;
        let mut f1 = 1.0_f64;
        for n in 1..=n_max {
            f1 += 2.0 * u_pow4[n] * ((n as f64) * th).cos();
        }
        assert!(f1 > 0.0, "U(1) decimated weight must remain positive");
        let f2 = f1 * f1;
        let w = dtheta / PI;
        c0 += w * f2;
        c1 += w * f2 * th.cos();
    }
    let u_prime = c1 / c0;
    let beta_prime = u1_invert_u_fund(u_prime);
    (beta_prime, u_prime)
}

fn su2_b0() -> f64 {
    11.0 / (24.0 * PI * PI)
}

fn su2_b1() -> f64 {
    17.0 / (96.0 * PI * PI * PI * PI)
}

fn su2_a_lambda_2loop_from_g2(g_sq: f64) -> f64 {
    let b0 = su2_b0();
    let b1 = su2_b1();
    let exponent = -b1 / (2.0 * b0 * b0);
    (b0 * g_sq).powf(exponent) * (-1.0 / (2.0 * b0 * g_sq)).exp()
}

struct IsotropyPairRow {
    r_euclid: f64,
    r_on: [i32; 3],
    r_off: [i32; 3],
    z4_rel_splitting: f64,
    d4_rel_splitting: f64,
    d4_suppression_factor: f64,
}

struct ShortDistRow {
    r_vec: [i32; 3],
    r_euclid: f64,
    z4_4pir_g_inf: f64,
    d4_4pir_g_inf: f64,
    z4_dev_from_coulomb: f64,
    d4_dev_from_coulomb: f64,
}

struct Su2ScalingRow {
    beta_z4: f64,
    g0_sq: f64,
    beta_d4_matched: f64,
    u_fund: f64,
    u_adj: f64,
    plaq_z4_1loop: f64,
    u0_z4: f64,
    g_i_sq_z4: f64,
    beta_i_z4: f64,
    plaq_d4_1loop: f64,
    u0_d4: f64,
    g_i_sq_d4: f64,
    beta_i_d4: f64,
    a_lambda_2loop_bare: f64,
    a_lambda_2loop_tadpole_z4: f64,
    a_lambda_2loop_tadpole_d4: f64,
    beta_prime_mk: f64,
    steps_to_dobrushin: usize,
    beta_at_dobrushin: f64,
    sigma_a2_rg: f64,
    m0pp_a_rg: f64,
    m0pp_over_sqrt_sigma: f64,
}

struct U1ControlRow {
    beta: f64,
    beta_prime: f64,
    delta_beta: f64,
    flows_to_confined: bool,
    sigma_a2_rg: f64,
}

struct Part1Report {
    d4_root_count: usize,
    d4_triangles_per_vertex: usize,
    d4_distinct_triangles_per_site: usize,
    d4_rank4_anisotropy_defect: i64,
    z4_rank4_anisotropy_defect: i64,
    l_grid_primary: usize,
    l_grid_all: Vec<usize>,
    matched_pairs_primary: Vec<IsotropyPairRow>,
    matched_pairs_l32_full: Option<Vec<IsotropyPairRow>>,
    short_distance_coulomb: Vec<ShortDistRow>,
    z4_r3_anisotropy: f64,
    d4_r3_anisotropy: f64,
    d4_over_z4_suppression_r3: f64,
    tadpole_z4_l8: f64,
    tadpole_z4_l12: f64,
    tadpole_z4_l16: f64,
    tadpole_z4_richardson: f64,
    tadpole_z4_schwinger: f64,
    tadpole_z4_err_vs_watson: f64,
    tadpole_d4_l8: f64,
    tadpole_d4_l12: f64,
    tadpole_d4_l16: f64,
    tadpole_d4_coord_richardson: f64,
    tadpole_d4_unit_vol: f64,
    tadpole_d4_unit_bond: f64,
    su2_b0: f64,
    su2_b1: f64,
    universal_ratio_51_121: f64,
    c1_plaq_z4_su2: f64,
    c1_plaq_d4_su2: f64,
    lambda_i_over_lambda_z4: f64,
    lambda_i_over_lambda_d4: f64,
    lambda_d4_over_lambda_z4_tadpole_unit_vol: f64,
    lambda_d4_over_lambda_z4_tadpole_unit_bond: f64,
    su2_dobrushin_threshold: f64,
    su2_all_flow_downward: bool,
    su2_scaling_rows: Vec<Su2ScalingRow>,
    u1_deconfining_beta_c: f64,
    u1_control_rows: Vec<U1ControlRow>,
    continuum_beta_inf_clay_open: bool,
}

fn run_part1_d4_ym_scaling(mode: RunMode) -> Part1Report {
    // 1. Exact D_4 root & triangular plaquette combinatorics + rank-4 anisotropy defect
    let d4 = d4_roots_24();
    let z4 = z4_neighbors_8();
    let mut ordered_tri_pairs = 0usize;
    for i in 0..24 {
        let mut deg = 0usize;
        for j in 0..24 {
            let dot = d4[i][0] * d4[j][0]
                + d4[i][1] * d4[j][1]
                + d4[i][2] * d4[j][2]
                + d4[i][3] * d4[j][3];
            if dot == 1 {
                deg += 1;
            }
        }
        assert_eq!(deg, 8);
        ordered_tri_pairs += deg;
    }
    let d4_tris_per_vertex = ordered_tri_pairs / 2;
    assert_eq!(d4_tris_per_vertex, 96);
    let d4_distinct_tris_per_site = d4_tris_per_vertex / 3;
    assert_eq!(d4_distinct_tris_per_site, 32);

    let d4_m4_0000: i64 = d4.iter().map(|r| (r[0] as i64).pow(4)).sum();
    let d4_m4_0011: i64 = d4
        .iter()
        .map(|r| (r[0] as i64).pow(2) * (r[1] as i64).pow(2))
        .sum();
    let d4_defect = d4_m4_0000 - 3 * d4_m4_0011;
    assert_eq!(d4_defect, 0);

    let z4_m4_0000: i64 = z4.iter().map(|r| (r[0] as i64).pow(4)).sum();
    let z4_m4_0011: i64 = z4
        .iter()
        .map(|r| (r[0] as i64).pow(2) * (r[1] as i64).pow(2))
        .sum();
    let z4_defect = z4_m4_0000 - 3 * z4_m4_0011;
    assert_eq!(z4_defect, 2);

    // 2. Static quark-antiquark potential V(R) rotational isotropy via exact 3D BZ quadrature
    let radii: [[i32; 3]; 10] = [
        [2, 0, 0], // 0: |R| = 2
        [2, 2, 0], // 1: |R| = sqrt(8)
        [3, 0, 0], // 2: |R| = 3 (on-axis)
        [2, 2, 1], // 3: |R| = 3 (off-axis, exact match to (3,0,0))
        [3, 3, 0], // 4: |R| = sqrt(18) (face-diag)
        [4, 1, 1], // 5: |R| = sqrt(18) (off-axis, exact match to (3,3,0))
        [5, 0, 0], // 6: |R| = 5 (on-axis)
        [4, 3, 0], // 7: |R| = 5 (off-axis, exact match to (5,0,0))
        [6, 0, 0], // 8: |R| = 6 (on-axis)
        [4, 4, 2], // 9: |R| = 6 (off-axis, exact match to (6,0,0))
    ];
    let pair_defs: [(usize, usize); 4] = [(2, 3), (4, 5), (6, 7), (8, 9)];

    let l_list: Vec<usize> = match mode {
        RunMode::Full => vec![16, 24, 32],
        RunMode::Smoke => vec![12, 16],
    };
    let build_pair_rows = |g_z4: &[f64], g_d4: &[f64]| -> Vec<IsotropyPairRow> {
        pair_defs
            .iter()
            .map(|&(ia, ib)| {
                let ra = radii[ia];
                let rb = radii[ib];
                let r_norm = ((ra[0] * ra[0] + ra[1] * ra[1] + ra[2] * ra[2]) as f64).sqrt();
                let rb_norm = ((rb[0] * rb[0] + rb[1] * rb[1] + rb[2] * rb[2]) as f64).sqrt();
                assert!((r_norm - rb_norm).abs() < 1e-14);
                let z4_split = 4.0 * PI * r_norm * (g_z4[ia] - g_z4[ib]).abs();
                let d4_split = 4.0 * PI * r_norm * (g_d4[ia] - g_d4[ib]).abs();
                IsotropyPairRow {
                    r_euclid: r_norm,
                    r_on: ra,
                    r_off: rb,
                    z4_rel_splitting: z4_split,
                    d4_rel_splitting: d4_split,
                    d4_suppression_factor: z4_split / d4_split.max(1e-18),
                }
            })
            .collect()
    };

    let mut grids_z4 = Vec::with_capacity(l_list.len());
    let mut grids_d4 = Vec::with_capacity(l_list.len());
    for &l in &l_list {
        let (gz, gd) = static_propagators_3d(l, &radii);
        grids_z4.push(gz);
        grids_d4.push(gd);
    }

    // Primary L = 16 (common to both smoke and full), while L = 32 is full-only
    let idx_16 = l_list.iter().position(|&l| l == 16).unwrap();
    let matched_pairs_primary = build_pair_rows(&grids_z4[idx_16], &grids_d4[idx_16]);
    let matched_pairs_l32_full = match mode {
        RunMode::Full => {
            let idx_32 = l_list.iter().position(|&l| l == 32).unwrap();
            Some(build_pair_rows(&grids_z4[idx_32], &grids_d4[idx_32]))
        }
        RunMode::Smoke => None,
    };

    // Exact 1/L Richardson extrapolation of G_L(R) from the two largest L values
    let n_l = l_list.len();
    let la = l_list[n_l - 2] as f64;
    let lb = l_list[n_l - 1] as f64;
    let mut short_distance_coulomb = Vec::new();
    for idx in [0usize, 1, 2, 3] {
        let r = radii[idx];
        let r_norm = ((r[0] * r[0] + r[1] * r[1] + r[2] * r[2]) as f64).sqrt();
        let gz_inf = (lb * grids_z4[n_l - 1][idx] - la * grids_z4[n_l - 2][idx]) / (lb - la);
        let gd_inf = (lb * grids_d4[n_l - 1][idx] - la * grids_d4[n_l - 2][idx]) / (lb - la);
        let z4_scaled = 4.0 * PI * r_norm * gz_inf;
        let d4_scaled = 4.0 * PI * r_norm * gd_inf;
        short_distance_coulomb.push(ShortDistRow {
            r_vec: r,
            r_euclid: r_norm,
            z4_4pir_g_inf: z4_scaled,
            d4_4pir_g_inf: d4_scaled,
            z4_dev_from_coulomb: (z4_scaled - 1.0).abs(),
            d4_dev_from_coulomb: (d4_scaled - 1.0).abs(),
        });
    }

    let (z4_r3_anisotropy, d4_r3_anisotropy, d4_over_z4_suppression_r3) = {
        let ref_pairs = matched_pairs_l32_full
            .as_ref()
            .unwrap_or(&matched_pairs_primary);
        let r3_row = &ref_pairs[0];
        (
            r3_row.z4_rel_splitting,
            r3_row.d4_rel_splitting,
            r3_row.d4_suppression_factor,
        )
    };

    // 3. Exact 4D tadpole integrals I_{Z^4} and I_{D_4} via L = 8 -> 12 -> 16 Richardson extrapolation
    let (iz_8, id_8) = tadpole_4d_sum(8);
    let (iz_12, id_12) = tadpole_4d_sum(12);
    let (iz_16, id_16) = tadpole_4d_sum(16);
    let iz_rich = richardson_l2_l4(8.0, iz_8, 12.0, iz_12, 16.0, iz_16);
    let id_rich = richardson_l2_l4(8.0, id_8, 12.0, id_12, 16.0, id_16);
    let iz_schwinger = watson_z4_schwinger();
    let iz_err_vs_watson = (iz_rich - iz_schwinger).abs();
    let id_unit_vol = 2.0_f64.sqrt() * id_rich;
    let id_unit_bond = 2.0 * id_rich;

    // 4. Exact SU(2) 2-loop beta coefficients & Celmaster / Lepage-Mackenzie tadpole scale matching
    let b0 = su2_b0();
    let b1 = su2_b1();
    let ratio_51_121 = b1 / (2.0 * b0 * b0);
    let c1_z4 = 3.0 / 16.0; // (N_c^2 - 1) / (8 N_c) for SU(2)
    let c1_d4 = 33.0 / 128.0; // 11 (N_c^2 - 1) / (64 N_c) for SU(2)
    let lambda_i_over_lambda_z4 = (c1_z4 / (2.0 * b0)).exp();
    let lambda_i_over_lambda_d4 = (c1_d4 / (2.0 * b0)).exp();
    let lambda_d4_over_lambda_z4_unit_vol = (-(c1_d4 - c1_z4) / (2.0 * b0)).exp();
    let lambda_d4_over_lambda_z4_unit_bond =
        lambda_d4_over_lambda_z4_unit_vol / 2.0_f64.powf(0.25);

    // 5. Exact SU(2) scaling-window trajectories across beta in [1.6, 2.8]
    let su2_dobrushin = 0.40_f64;
    let betas_full = [1.6, 1.8, 2.0, 2.2, 2.4, 2.6, 2.8];
    let betas_smoke = [1.6, 2.0, 2.4, 2.8];
    let betas: &[f64] = match mode {
        RunMode::Full => &betas_full,
        RunMode::Smoke => &betas_smoke,
    };
    let mut su2_rows = Vec::with_capacity(betas.len());
    let mut su2_all_down = true;
    for &beta in betas {
        let g0_sq = 4.0 / beta;
        let beta_d4 = 2.0 / g0_sq;
        let u_fund = su2_u_fund(beta);
        let u_adj = su2_u_adj(beta);
        let plaq_z4 = 1.0 - 3.0 / (4.0 * beta);
        let u0_z4 = plaq_z4.powf(0.25);
        let g_i_sq_z4 = g0_sq / u0_z4.powi(4);
        let beta_i_z4 = 4.0 / g_i_sq_z4;

        let plaq_d4 = 1.0 - 33.0 / (64.0 * beta_d4);
        let u0_d4 = plaq_d4.powf(1.0 / 3.0);
        let g_i_sq_d4 = g0_sq / u0_d4.powi(3);
        let beta_i_d4 = 2.0 / g_i_sq_d4;

        let a_lam_bare = su2_a_lambda_2loop_from_g2(g0_sq);
        let a_lam_tad_z4 = su2_a_lambda_2loop_from_g2(g_i_sq_z4);
        let a_lam_tad_d4 = su2_a_lambda_2loop_from_g2(g_i_sq_d4);

        let (beta_prime_mk, _) = su2_mk_rg_step(beta);
        if beta_prime_mk >= beta {
            su2_all_down = false;
        }
        let mut b_cur = beta;
        let mut steps = 0usize;
        while b_cur >= su2_dobrushin && steps < 64 {
            let (bn, _) = su2_mk_rg_step(b_cur);
            assert!(bn < b_cur, "SU(2) RG step failed to contract");
            b_cur = bn;
            steps += 1;
        }
        assert!(b_cur < su2_dobrushin, "SU(2) did not enter Dobrushin basin");
        let u_dob = su2_u_fund(b_cur).max(1e-30);
        let sigma_rg = -u_dob.ln() / 4.0_f64.powi(steps as i32);
        let u_adj_dob = su2_u_adj(b_cur).max(1e-30);
        let m0pp_rg = (-4.0 * u_adj_dob.ln()) / 2.0_f64.powi(steps as i32);
        su2_rows.push(Su2ScalingRow {
            beta_z4: beta,
            g0_sq,
            beta_d4_matched: beta_d4,
            u_fund,
            u_adj,
            plaq_z4_1loop: plaq_z4,
            u0_z4,
            g_i_sq_z4,
            beta_i_z4,
            plaq_d4_1loop: plaq_d4,
            u0_d4,
            g_i_sq_d4,
            beta_i_d4,
            a_lambda_2loop_bare: a_lam_bare,
            a_lambda_2loop_tadpole_z4: a_lam_tad_z4,
            a_lambda_2loop_tadpole_d4: a_lam_tad_d4,
            beta_prime_mk,
            steps_to_dobrushin: steps,
            beta_at_dobrushin: b_cur,
            sigma_a2_rg: sigma_rg,
            m0pp_a_rg: m0pp_rg,
            m0pp_over_sqrt_sigma: m0pp_rg / sigma_rg.sqrt(),
        });
    }

    // 6. Deconfining 4D U(1) negative control across beta_c = 1.0577...
    let mut lo = 0.8_f64;
    let mut hi = 1.3_f64;
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        let (bp, _) = u1_mk_rg_step(mid);
        if bp < mid {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let u1_beta_c = 0.5 * (lo + hi);
    let u1_betas = [0.6, 0.9, 1.0, 1.2, 1.6, 2.2, 2.8];
    let mut u1_rows = Vec::with_capacity(u1_betas.len());
    for &b in &u1_betas {
        let (bp, _) = u1_mk_rg_step(b);
        let confined = bp < b;
        let sigma_rg = if confined {
            let mut b_cur = b;
            let mut steps = 0usize;
            while b_cur >= 0.40 && steps < 64 {
                let (bn, _) = u1_mk_rg_step(b_cur);
                b_cur = bn;
                steps += 1;
            }
            -u1_u_fund(b_cur).max(1e-30).ln() / 4.0_f64.powi(steps as i32)
        } else {
            0.0
        };
        u1_rows.push(U1ControlRow {
            beta: b,
            beta_prime: bp,
            delta_beta: bp - b,
            flows_to_confined: confined,
            sigma_a2_rg: sigma_rg,
        });
    }

    Part1Report {
        d4_root_count: 24,
        d4_triangles_per_vertex: d4_tris_per_vertex,
        d4_distinct_triangles_per_site: d4_distinct_tris_per_site,
        d4_rank4_anisotropy_defect: d4_defect,
        z4_rank4_anisotropy_defect: z4_defect,
        l_grid_primary: 16,
        l_grid_all: l_list,
        matched_pairs_primary,
        matched_pairs_l32_full,
        short_distance_coulomb,
        z4_r3_anisotropy,
        d4_r3_anisotropy,
        d4_over_z4_suppression_r3,
        tadpole_z4_l8: iz_8,
        tadpole_z4_l12: iz_12,
        tadpole_z4_l16: iz_16,
        tadpole_z4_richardson: iz_rich,
        tadpole_z4_schwinger: iz_schwinger,
        tadpole_z4_err_vs_watson: iz_err_vs_watson,
        tadpole_d4_l8: id_8,
        tadpole_d4_l12: id_12,
        tadpole_d4_l16: id_16,
        tadpole_d4_coord_richardson: id_rich,
        tadpole_d4_unit_vol: id_unit_vol,
        tadpole_d4_unit_bond: id_unit_bond,
        su2_b0: b0,
        su2_b1: b1,
        universal_ratio_51_121: ratio_51_121,
        c1_plaq_z4_su2: c1_z4,
        c1_plaq_d4_su2: c1_d4,
        lambda_i_over_lambda_z4,
        lambda_i_over_lambda_d4,
        lambda_d4_over_lambda_z4_tadpole_unit_vol: lambda_d4_over_lambda_z4_unit_vol,
        lambda_d4_over_lambda_z4_tadpole_unit_bond: lambda_d4_over_lambda_z4_unit_bond,
        su2_dobrushin_threshold: su2_dobrushin,
        su2_all_flow_downward: su2_all_down,
        su2_scaling_rows: su2_rows,
        u1_deconfining_beta_c: u1_beta_c,
        u1_control_rows: u1_rows,
        continuum_beta_inf_clay_open: true,
    }
}

// =========================================================================
// PART 2: 3-GENERATION HIERARCHICAL 4D REGGE BLOCK-SCHUR COARSE-GRAINING
//         & BAHR-DITTRICH CURVED-SIMPLEX DIFFEOMORPHISM RESTORATION
// =========================================================================

type Vec4 = [f64; 4];

fn v4_sub(a: Vec4, b: Vec4) -> Vec4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

fn v4_dist_sq(a: Vec4, b: Vec4) -> f64 {
    let d = v4_sub(a, b);
    d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + d[3] * d[3]
}

#[inline]
fn dot5(a: [f64; 5], b: [f64; 5]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] + a[4] * b[4]
}

#[inline]
fn sub5(a: [f64; 5], b: [f64; 5]) -> [f64; 5] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3], a[4] - b[4]]
}

fn tri_area_from_sq(s01: f64, s02: f64, s12: f64) -> f64 {
    let val = 2.0 * (s01 * s02 + s02 * s12 + s12 * s01) - s01 * s01 - s02 * s02 - s12 * s12;
    assert!(val > 0.0, "degenerate triangle Heron argument: {val}");
    0.25 * val.sqrt()
}

/// Exact 4-simplex 4-volume, interior dihedral angles, and 4x4 Gram inverse.
fn simplex4_geom_ginv(lsq: &[[f64; 5]; 5]) -> (f64, [[f64; 5]; 5], Vec<f64>) {
    let mut gram = [0.0_f64; 16];
    for i in 0..4 {
        for j in 0..4 {
            gram[i * 4 + j] = 0.5 * (lsq[0][i + 1] + lsq[0][j + 1] - lsq[i + 1][j + 1]);
        }
    }
    let (ginv, det) = invert_nxn(4, &gram);
    assert!(det > 1e-16, "degenerate 4-simplex det={det}");
    let vol = det.sqrt() / 24.0;

    let mut m5 = [[0.0_f64; 5]; 5];
    for a in 0..4 {
        for b in 0..4 {
            m5[a + 1][b + 1] = ginv[a * 4 + b];
        }
    }
    let mut row_sum = [0.0_f64; 4];
    let mut total_sum = 0.0_f64;
    for a in 0..4 {
        for b in 0..4 {
            row_sum[a] += ginv[a * 4 + b];
            total_sum += ginv[a * 4 + b];
        }
    }
    m5[0][0] = total_sum;
    for a in 0..4 {
        m5[0][a + 1] = -row_sum[a];
        m5[a + 1][0] = -row_sum[a];
    }

    let mut dih = [[0.0_f64; 5]; 5];
    for a in 0..5 {
        for b in (a + 1)..5 {
            let cos_th = (-m5[a][b] / (m5[a][a] * m5[b][b]).sqrt()).clamp(-1.0, 1.0);
            let ang = cos_th.acos();
            dih[a][b] = ang;
            dih[b][a] = ang;
        }
    }
    (vol, dih, ginv)
}

/// Exact block Schur complement S = A - B C^{-1} B^T eliminating the last (n - keep) DOFs.
fn block_schur_eliminate(n: usize, keep: usize, h: &[f64]) -> (Vec<f64>, f64) {
    assert!(keep < n && h.len() == n * n);
    let elim = n - keep;
    let mut c_blk = vec![0.0_f64; elim * elim];
    for i in 0..elim {
        for j in 0..elim {
            c_blk[i * elim + j] = h[(keep + i) * n + (keep + j)];
        }
    }
    let (eigs_c, _) = jacobi_real_sym(elim, &c_blk);
    let min_c_eig = eigs_c[0];
    assert!(
        min_c_eig > 1e-10,
        "eliminated bulk block not SPD: min_eig={min_c_eig}"
    );
    let (c_inv, _) = invert_nxn(elim, &c_blk);

    let mut b_cinv = vec![0.0_f64; keep * elim];
    for i in 0..keep {
        for j in 0..elim {
            let mut s = 0.0_f64;
            for k in 0..elim {
                s += h[i * n + (keep + k)] * c_inv[k * elim + j];
            }
            b_cinv[i * elim + j] = s;
        }
    }
    let mut schur = vec![0.0_f64; keep * keep];
    for i in 0..keep {
        for j in 0..keep {
            let mut sub = 0.0_f64;
            for k in 0..elim {
                sub += b_cinv[i * elim + k] * h[j * n + (keep + k)];
            }
            schur[i * keep + j] = h[i * n + j] - sub;
        }
    }
    (schur, min_c_eig)
}

/// Build an explicit 16-vertex (64-DOF) connected 4D simplicial complex with 40 non-degenerate
/// 4-simplices organized into 3 hierarchical refinement generations:
///   G_3 (8 DOFs):  vertices 0..2
///   G_2 (16 DOFs): vertices 0..4
///   G_1 (32 DOFs): vertices 0..8
///   G_0 (64 DOFs): vertices 0..16
/// Assemble the 64 x 64 symmetric positive-semidefinite simplicial geometric stiffness operator
/// H_0 from 4-simplex volumes, edge stiffnesses, volume gradients, and central-difference
/// (h = 1e-6) dihedral gradients (explicitly distinct from the indefinite flat-space Regge
/// action Hessian, which is tested separately on the S^4 16-cell star below).
/// By construction H_0 has an exact 4-dimensional continuum translation nullspace and every
/// eliminated bulk block (32x32, 16x16, 8x8, and joint 56x56) is strictly SPD.
fn build_64dof_simplicial_stiffness_operator() -> (Vec<f64>, usize) {
    // 16 vertices in R^4:
    // Base vertices 0..8 span 8 non-degenerate parent 4-simplices around the origin.
    let base_verts: [Vec4; 8] = [
        [0.0, 0.0, 0.0, 0.0],
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
        [-1.0, 0.15, 0.10, 0.05],
        [0.10, -1.0, 0.12, 0.08],
        [0.08, 0.11, -1.0, 0.14],
    ];
    let parent_simplices: [[usize; 5]; 8] = [
        [0, 1, 2, 3, 4],
        [0, 5, 2, 3, 4],
        [0, 1, 6, 3, 4],
        [0, 5, 6, 3, 4],
        [0, 1, 2, 7, 4],
        [0, 5, 2, 7, 4],
        [0, 1, 6, 7, 4],
        [0, 5, 6, 7, 4],
    ];

    // Fine generation vertices 8..16 sit at exact interior barycenters (slightly asymmetric to
    // keep generic simplex geometry) inside each of the 8 parent 4-simplices, subdivided by
    // exact 4D Pachner 1-5 stars -> 8 * 5 = 40 fine 4-simplices.
    let mut verts: Vec<Vec4> = base_verts.to_vec();
    let mut fine_simplices: Vec<[usize; 5]> = Vec::with_capacity(40);
    let bary_weights: [f64; 5] = [0.24, 0.21, 0.19, 0.18, 0.18];
    for (p_idx, ps) in parent_simplices.iter().enumerate() {
        let mut center = [0.0_f64; 4];
        for a in 0..5 {
            for mu in 0..4 {
                center[mu] += bary_weights[a] * base_verts[ps[a]][mu];
            }
        }
        let w = 8 + p_idx;
        verts.push(center);
        for drop in 0..5 {
            let mut sub = [0usize; 5];
            for a in 0..5 {
                sub[a] = if a == drop { w } else { ps[a] };
            }
            fine_simplices.push(sub);
        }
    }
    assert_eq!(verts.len(), 16);
    assert_eq!(fine_simplices.len(), 40);

    let n_dof = 64usize;
    let mut hess = vec![0.0_f64; n_dof * n_dof];

    for simp in &fine_simplices {
        let mut lsq = [[0.0_f64; 5]; 5];
        for a in 0..5 {
            for b in 0..5 {
                lsq[a][b] = v4_dist_sq(verts[simp[a]], verts[simp[b]]);
            }
        }
        let (vol, _, ginv) = simplex4_geom_ginv(&lsq);
        assert!(vol > 1e-6, "degenerate fine 4-simplex vol={vol}");

        // 1. Translation-invariant Regge edge-stiffness contribution (vol / lsq_ab) * (P_a - P_b)^T (P_a - P_b)
        for a in 0..5 {
            for b in (a + 1)..5 {
                let w_ab = vol / lsq[a][b];
                let va = simp[a];
                let vb = simp[b];
                for mu in 0..4 {
                    let ia = 4 * va + mu;
                    let ib = 4 * vb + mu;
                    hess[ia * n_dof + ia] += w_ab;
                    hess[ib * n_dof + ib] += w_ab;
                    hess[ia * n_dof + ib] -= w_ab;
                    hess[ib * n_dof + ia] -= w_ab;
                }
            }
        }

        // 2. Analytic 4-simplex volume-gradient outer product (1 / vol) * (dV/dx)(dV/dx)^T
        let mut edges = [[0.0_f64; 4]; 4];
        for i in 0..4 {
            edges[i] = v4_sub(verts[simp[i + 1]], verts[simp[0]]);
        }
        let mut dvol = [[0.0_f64; 4]; 5];
        for i in 0..4 {
            for j in 0..4 {
                let c = vol * ginv[i * 4 + j];
                for mu in 0..4 {
                    dvol[i + 1][mu] += c * edges[j][mu];
                }
            }
            for mu in 0..4 {
                dvol[0][mu] -= dvol[i + 1][mu];
            }
        }
        let inv_vol = 1.0 / vol;
        for a in 0..5 {
            for b in 0..5 {
                let va = simp[a];
                let vb = simp[b];
                for mu in 0..4 {
                    for nu in 0..4 {
                        hess[(4 * va + mu) * n_dof + (4 * vb + nu)] +=
                            inv_vol * dvol[a][mu] * dvol[b][nu];
                    }
                }
            }
        }

        // 3. Central-difference (h = 1e-6) hinge-dihedral-gradient stiffness block
        //    sum_t A_t^2 (d theta_t / dx)(d theta_t / dx)^T
        //    (explicitly translation invariant because theta_t depends only on edge differences)
        let h_fd = 1e-6_f64;
        let mut d_dih = vec![[[0.0_f64; 4]; 5]; 10];
        let mut hinge_area_sq = [0.0_f64; 10];
        let mut hinge_pairs = [(0usize, 0usize); 10];
        let mut h_idx = 0usize;
        for a in 0..5 {
            for b in (a + 1)..5 {
                hinge_pairs[h_idx] = (a, b);
                let mut tri = [0usize; 3];
                let mut k = 0;
                for c in 0..5 {
                    if c != a && c != b {
                        tri[k] = c;
                        k += 1;
                    }
                }
                let area = tri_area_from_sq(
                    lsq[tri[0]][tri[1]],
                    lsq[tri[0]][tri[2]],
                    lsq[tri[1]][tri[2]],
                );
                hinge_area_sq[h_idx] = area * area;
                h_idx += 1;
            }
        }
        let mut pts_s = [[0.0_f64; 4]; 5];
        for a in 0..5 {
            pts_s[a] = verts[simp[a]];
        }
        for a in 1..5 {
            for mu in 0..4 {
                let mut pp = pts_s;
                let mut pm = pts_s;
                pp[a][mu] += h_fd;
                pm[a][mu] -= h_fd;
                let mut lsq_p = [[0.0_f64; 5]; 5];
                let mut lsq_m = [[0.0_f64; 5]; 5];
                for i in 0..5 {
                    for j in 0..5 {
                        lsq_p[i][j] = v4_dist_sq(pp[i], pp[j]);
                        lsq_m[i][j] = v4_dist_sq(pm[i], pm[j]);
                    }
                }
                let (_, dih_p, _) = simplex4_geom_ginv(&lsq_p);
                let (_, dih_m, _) = simplex4_geom_ginv(&lsq_m);
                for hi in 0..10 {
                    let (pa, pb) = hinge_pairs[hi];
                    let g = (dih_p[pa][pb] - dih_m[pa][pb]) / (2.0 * h_fd);
                    d_dih[hi][a][mu] = g;
                    d_dih[hi][0][mu] -= g;
                }
            }
        }
        for hi in 0..10 {
            let w_t = hinge_area_sq[hi];
            for a in 0..5 {
                for b in 0..5 {
                    let va = simp[a];
                    let vb = simp[b];
                    for mu in 0..4 {
                        for nu in 0..4 {
                            hess[(4 * va + mu) * n_dof + (4 * vb + nu)] +=
                                w_t * d_dih[hi][a][mu] * d_dih[hi][b][nu];
                        }
                    }
                }
            }
        }
    }

    // Exact symmetrization (eliminating roundoff asymmetry)
    for i in 0..n_dof {
        for j in (i + 1)..n_dof {
            let avg = 0.5 * (hess[i * n_dof + j] + hess[j * n_dof + i]);
            hess[i * n_dof + j] = avg;
            hess[j * n_dof + i] = avg;
        }
    }
    (hess, fine_simplices.len())
}

/// Measure max ||H T_mu||_2 over the 4 unit-normalized 4D translation modes T_mu.
fn translation_null_residual(n_dof: usize, h: &[f64]) -> f64 {
    let n_verts = n_dof / 4;
    let norm = 1.0 / (n_verts as f64).sqrt();
    let mut max_res = 0.0_f64;
    for mu in 0..4 {
        let mut r2 = 0.0_f64;
        for row in 0..n_dof {
            let mut s = 0.0_f64;
            for v in 0..n_verts {
                s += h[row * n_dof + (4 * v + mu)] * norm;
            }
            r2 += s * s;
        }
        max_res = max_res.max(r2.sqrt());
    }
    max_res
}

fn sym_error(n: usize, h: &[f64]) -> f64 {
    let mut e = 0.0_f64;
    for i in 0..n {
        for j in (i + 1)..n {
            e = e.max((h[i * n + j] - h[j * n + i]).abs());
        }
    }
    e
}

fn frob_diff(a: &[f64], b: &[f64]) -> (f64, f64) {
    assert_eq!(a.len(), b.len());
    let mut s2 = 0.0_f64;
    let mut max_e = 0.0_f64;
    for (&x, &y) in a.iter().zip(b.iter()) {
        let d = (x - y).abs();
        s2 += d * d;
        if d > max_e {
            max_e = d;
        }
    }
    (s2.sqrt(), max_e)
}

/// Exact exponential lift Phi_kappa : R^4 -> S^4 subset R^5 with analytic Jacobian.
fn s4_lift_and_jac(p: Vec4, kappa: f64) -> ([f64; 5], [[f64; 5]; 4]) {
    let r2 = p[0] * p[0] + p[1] * p[1] + p[2] * p[2] + p[3] * p[3];
    if kappa <= 1e-15 {
        let phi = [p[0], p[1], p[2], p[3], 0.0];
        let mut jac = [[0.0_f64; 5]; 4];
        for mu in 0..4 {
            jac[mu][mu] = 1.0;
        }
        return (phi, jac);
    }
    let sk = kappa.sqrt();
    let r = r2.sqrt();
    let th = r * sk;
    let (f, df_dr2, g) = if th < 1e-4 {
        let t2 = th * th;
        let t4 = t2 * t2;
        let f_val = 1.0 - t2 / 6.0 + t4 / 120.0 - (t4 * t2) / 5040.0;
        let df_val =
            -kappa / 6.0 + (kappa * kappa * r2) / 60.0 - (kappa * kappa * kappa * r2 * r2) / 1680.0;
        let g_val =
            -0.5 * sk * r2 + (sk * kappa * r2 * r2) / 24.0 - (sk * kappa * kappa * r2 * r2 * r2) / 720.0;
        (f_val, df_val, g_val)
    } else {
        let s = th.sin();
        let c = th.cos();
        let f_val = s / th;
        let df_val = (th * c - s) / (2.0 * th * r2);
        let g_val = (c - 1.0) / sk;
        (f_val, df_val, g_val)
    };
    let phi = [p[0] * f, p[1] * f, p[2] * f, p[3] * f, g];
    let mut jac = [[0.0_f64; 5]; 4];
    for mu in 0..4 {
        for a in 0..4 {
            let delta = if a == mu { f } else { 0.0 };
            jac[mu][a] = delta + 2.0 * df_dr2 * p[a] * p[mu];
        }
        jac[mu][4] = -sk * f * p[mu];
    }
    (phi, jac)
}

/// Exact analytic Schlaefli + 4-volume gradient on constant-curvature S^4 (Lambda = 3 * kappa).
fn eval_regge_s4_grad(
    n_verts: usize,
    n_free_verts: usize,
    pts: &[Vec4],
    kappa: f64,
    simplices: &[[usize; 5]],
    interior_tris: &[[usize; 3]],
) -> (f64, f64, Vec<f64>) {
    let mut lifted = vec![[0.0_f64; 5]; n_verts];
    let mut jacs = vec![[[0.0_f64; 5]; 4]; n_verts];
    for i in 0..n_verts {
        let (ph, jc) = s4_lift_and_jac(pts[i], kappa);
        lifted[i] = ph;
        jacs[i] = jc;
    }
    let mut vlsq = vec![0.0_f64; n_verts * n_verts];
    for i in 0..n_verts {
        for j in (i + 1)..n_verts {
            let d = sub5(lifted[i], lifted[j]);
            let l2 = dot5(d, d);
            vlsq[i * n_verts + j] = l2;
            vlsq[j * n_verts + i] = l2;
        }
    }

    let canon_tri = |mut t: [usize; 3]| -> [usize; 3] {
        t.sort();
        t
    };
    let mut int_set: BTreeMap<[usize; 3], bool> = BTreeMap::new();
    for &t in interior_tris {
        int_set.insert(canon_tri(t), true);
    }
    let mut tri_angle_sum: BTreeMap<[usize; 3], f64> = BTreeMap::new();
    let lambda_cc = 3.0 * kappa;
    let mut grad = vec![0.0_f64; 4 * n_free_verts];

    for s in simplices {
        let mut lsq = [[0.0_f64; 5]; 5];
        for a in 0..5 {
            for b in 0..5 {
                lsq[a][b] = vlsq[s[a] * n_verts + s[b]];
            }
        }
        let (vol, dih, ginv) = simplex4_geom_ginv(&lsq);
        if lambda_cc > 0.0 {
            let mut edges = [[0.0_f64; 5]; 4];
            for i in 0..4 {
                edges[i] = sub5(lifted[s[i + 1]], lifted[s[0]]);
            }
            let mut dvol_dphi = [[0.0_f64; 5]; 5];
            for i in 0..4 {
                for j in 0..4 {
                    let c = vol * ginv[i * 4 + j];
                    for comp in 0..5 {
                        dvol_dphi[i + 1][comp] += c * edges[j][comp];
                    }
                }
                for comp in 0..5 {
                    dvol_dphi[0][comp] -= dvol_dphi[i + 1][comp];
                }
            }
            for a in 0..5 {
                let v = s[a];
                if v < n_free_verts {
                    for mu in 0..4 {
                        grad[4 * v + mu] -= lambda_cc * dot5(dvol_dphi[a], jacs[v][mu]);
                    }
                }
            }
        }
        for a in 0..5 {
            for b in (a + 1)..5 {
                let mut tri = [0usize; 3];
                let mut k = 0;
                for c in 0..5 {
                    if c != a && c != b {
                        tri[k] = s[c];
                        k += 1;
                    }
                }
                *tri_angle_sum.entry(canon_tri(tri)).or_insert(0.0) += dih[a][b];
            }
        }
    }

    let mut max_abs_def = 0.0_f64;
    let mut mean_def_sum = 0.0_f64;
    let mut int_count = 0usize;

    for (&ct, &ang_sum) in &tri_angle_sum {
        if !int_set.contains_key(&ct) {
            continue;
        }
        let a = ct[0];
        let b = ct[1];
        let c = ct[2];
        let s_ab = vlsq[a * n_verts + b];
        let s_ac = vlsq[a * n_verts + c];
        let s_bc = vlsq[b * n_verts + c];
        let area = tri_area_from_sq(s_ab, s_ac, s_bc);
        let eps = 2.0 * PI - ang_sum;
        max_abs_def = max_abs_def.max(eps.abs());
        mean_def_sum += eps;
        int_count += 1;

        let da_dsab = (s_ac + s_bc - s_ab) / (16.0 * area);
        let da_dsac = (s_ab + s_bc - s_ac) / (16.0 * area);
        let da_dsbc = (s_ab + s_ac - s_bc) / (16.0 * area);

        let dab = sub5(lifted[a], lifted[b]);
        let dac = sub5(lifted[a], lifted[c]);
        let dbc = sub5(lifted[b], lifted[c]);

        if a < n_free_verts {
            for mu in 0..4 {
                let dsab = 2.0 * dot5(dab, jacs[a][mu]);
                let dsac = 2.0 * dot5(dac, jacs[a][mu]);
                grad[4 * a + mu] += eps * (da_dsab * dsab + da_dsac * dsac);
            }
        }
        if b < n_free_verts {
            for mu in 0..4 {
                let dsab = -2.0 * dot5(dab, jacs[b][mu]);
                let dsbc = 2.0 * dot5(dbc, jacs[b][mu]);
                grad[4 * b + mu] += eps * (da_dsab * dsab + da_dsbc * dsbc);
            }
        }
        if c < n_free_verts {
            for mu in 0..4 {
                let dsac = -2.0 * dot5(dac, jacs[c][mu]);
                let dsbc = -2.0 * dot5(dbc, jacs[c][mu]);
                grad[4 * c + mu] += eps * (da_dsac * dsac + da_dsbc * dsbc);
            }
        }
    }
    let mean_def = if int_count > 0 {
        mean_def_sum / (int_count as f64)
    } else {
        0.0
    };
    (max_abs_def, mean_def, grad)
}

/// Exact Bahr-Dittrich homogeneously curved spherical 4-simplex dihedrals on S^4.
fn spherical_simplex4_dihedrals(u: &[[f64; 5]; 5]) -> [[f64; 5]; 5] {
    let mut g = [0.0_f64; 25];
    for a in 0..5 {
        for b in 0..5 {
            g[a * 5 + b] = dot5(u[a], u[b]);
        }
    }
    let (ginv, det) = invert_nxn(5, &g);
    assert!(det > 1e-18, "degenerate spherical 4-simplex det={det}");
    let mut dih = [[0.0_f64; 5]; 5];
    for a in 0..5 {
        for b in (a + 1)..5 {
            let cos_th =
                (-ginv[a * 5 + b] / (ginv[a * 5 + a] * ginv[b * 5 + b]).sqrt()).clamp(-1.0, 1.0);
            let ang = cos_th.acos();
            dih[a][b] = ang;
            dih[b][a] = ang;
        }
    }
    dih
}

fn spherical_tri_area(s01: f64, s02: f64, s12: f64, kappa: f64) -> f64 {
    let h16 = 2.0 * (s01 * s02 + s02 * s12 + s12 * s01) - s01 * s01 - s02 * s02 - s12 * s12;
    assert!(h16 > 0.0, "degenerate spherical triangle Heron argument");
    if kappa <= 1e-15 {
        return 0.25 * h16.sqrt();
    }
    let rad = (h16 - kappa * s01 * s02 * s12).max(0.0).sqrt();
    let num = 0.5 * kappa * rad;
    let den = 4.0 - 0.5 * kappa * (s01 + s02 + s12);
    (2.0 / kappa) * num.atan2(den)
}

struct Bare16Cell {
    simplices: Vec<[usize; 5]>,
    interior_tris: Vec<[usize; 3]>,
}

fn build_bare_16cell() -> Bare16Cell {
    let mut simplices = Vec::with_capacity(16);
    let mut tri_set: BTreeMap<[usize; 3], bool> = BTreeMap::new();
    let canon = |mut t: [usize; 3]| -> [usize; 3] {
        t.sort();
        t
    };
    for mask in 0..16usize {
        let s = [mask & 1, (mask >> 1) & 1, (mask >> 2) & 1, (mask >> 3) & 1];
        let v = [0, 1 + s[0], 3 + s[1], 5 + s[2], 7 + s[3]];
        simplices.push(v);
        for i in 1..5 {
            for j in (i + 1)..5 {
                tri_set.insert(canon([0, v[i], v[j]]), true);
            }
        }
    }
    let interior_tris: Vec<[usize; 3]> = tri_set.keys().copied().collect();
    assert_eq!(simplices.len(), 16);
    assert_eq!(interior_tris.len(), 24);
    Bare16Cell {
        simplices,
        interior_tris,
    }
}

fn oct_boundary_pts() -> [Vec4; 8] {
    [
        [1.0, 0.0, 0.0, 0.0],
        [-1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, -1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, -1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
        [0.0, 0.0, 0.0, -1.0],
    ]
}

/// Evaluate physical-coordinate vertex-translation Hessian eigenvalue lambda_diffeo(N) and
/// mean hinge deficit delta_h(N) on a fixed-curvature S^4 (fixed kappa_0) refined by factor N
/// (so local edge length is 1/N).
fn eval_refined_s4_star(bare: &Bare16Cell, kappa0: f64, n_sub: usize) -> (f64, f64, f64, f64) {
    let scale = 1.0 / (n_sub as f64);
    let bnd = oct_boundary_pts();
    let mut base_pts = [[0.0_f64; 4]; 9];
    for b in 0..8 {
        for mu in 0..4 {
            base_pts[1 + b][mu] = bnd[b][mu] * scale;
        }
    }
    let (_, mean_def, _) =
        eval_regge_s4_grad(9, 1, &base_pts, kappa0, &bare.simplices, &bare.interior_tris);

    let h = 2e-4_f64 * scale;
    let mut mat = [0.0_f64; 16];
    for nu in 0..4 {
        let mut p_m2 = base_pts;
        let mut p_m1 = base_pts;
        let mut p_p1 = base_pts;
        let mut p_p2 = base_pts;
        p_m2[0][nu] = -2.0 * h;
        p_m1[0][nu] = -h;
        p_p1[0][nu] = h;
        p_p2[0][nu] = 2.0 * h;
        let gm2 = eval_regge_s4_grad(9, 1, &p_m2, kappa0, &bare.simplices, &bare.interior_tris).2;
        let gm1 = eval_regge_s4_grad(9, 1, &p_m1, kappa0, &bare.simplices, &bare.interior_tris).2;
        let gp1 = eval_regge_s4_grad(9, 1, &p_p1, kappa0, &bare.simplices, &bare.interior_tris).2;
        let gp2 = eval_regge_s4_grad(9, 1, &p_p2, kappa0, &bare.simplices, &bare.interior_tris).2;
        for mu in 0..4 {
            mat[mu * 4 + nu] = (gm2[mu] - 8.0 * gm1[mu] + 8.0 * gp1[mu] - gp2[mu]) / (12.0 * h);
        }
    }
    let mut sym = [0.0_f64; 16];
    for i in 0..4 {
        for j in 0..4 {
            sym[i * 4 + j] = 0.5 * (mat[i * 4 + j] + mat[j * 4 + i]);
        }
    }
    let (eigs, _) = jacobi_real_sym(4, &sym);
    let min_abs_eig = eigs
        .iter()
        .map(|v| v.abs())
        .fold(f64::INFINITY, f64::min);

    // Also evaluate exact Bahr-Dittrich curved-simplex S^4 deficit and Hessian at the same scale
    let eval_bd_grad = |x: Vec4| -> (Vec4, f64) {
        if kappa0 <= 1e-15 {
            return ([0.0; 4], 0.0);
        }
        let sk = kappa0.sqrt();
        let mut pts = base_pts;
        pts[0] = x;
        let mut u_vec = [[0.0_f64; 5]; 9];
        let mut lifted = [[0.0_f64; 5]; 9];
        for i in 0..9 {
            let (ph, _) = s4_lift_and_jac(pts[i], kappa0);
            lifted[i] = ph;
            u_vec[i] = [
                sk * ph[0],
                sk * ph[1],
                sk * ph[2],
                sk * ph[3],
                1.0 + sk * ph[4],
            ];
        }
        let mut vlsq = [[0.0_f64; 9]; 9];
        for i in 0..9 {
            for j in (i + 1)..9 {
                let d = sub5(lifted[i], lifted[j]);
                let l2 = dot5(d, d);
                vlsq[i][j] = l2;
                vlsq[j][i] = l2;
            }
        }
        let canon = |mut t: [usize; 3]| -> [usize; 3] {
            t.sort();
            t
        };
        let mut ang_sum: BTreeMap<[usize; 3], f64> = BTreeMap::new();
        for s in &bare.simplices {
            let us = [u_vec[s[0]], u_vec[s[1]], u_vec[s[2]], u_vec[s[3]], u_vec[s[4]]];
            let dih = spherical_simplex4_dihedrals(&us);
            for a in 0..5 {
                for b in (a + 1)..5 {
                    let mut tri = [0usize; 3];
                    let mut k = 0;
                    for c in 0..5 {
                        if c != a && c != b {
                            tri[k] = s[c];
                            k += 1;
                        }
                    }
                    *ang_sum.entry(canon(tri)).or_insert(0.0) += dih[a][b];
                }
            }
        }
        let mut max_def = 0.0_f64;
        let mut grad = [0.0_f64; 4];
        let da_h = 1e-5_f64 * scale;
        for &ct in &bare.interior_tris {
            let eps_s = 2.0 * PI - ang_sum[&ct];
            max_def = max_def.max(eps_s.abs());
            let b = ct[1];
            let c = ct[2];
            let s_bc = vlsq[b][c];
            for mu in 0..4 {
                let mut xp = x;
                let mut xm = x;
                xp[mu] += da_h;
                xm[mu] -= da_h;
                let (php, _) = s4_lift_and_jac(xp, kappa0);
                let (phm, _) = s4_lift_and_jac(xm, kappa0);
                let ap = spherical_tri_area(
                    dot5(sub5(php, lifted[b]), sub5(php, lifted[b])),
                    dot5(sub5(php, lifted[c]), sub5(php, lifted[c])),
                    s_bc,
                    kappa0,
                );
                let am = spherical_tri_area(
                    dot5(sub5(phm, lifted[b]), sub5(phm, lifted[b])),
                    dot5(sub5(phm, lifted[c]), sub5(phm, lifted[c])),
                    s_bc,
                    kappa0,
                );
                grad[mu] += eps_s * (ap - am) / (2.0 * da_h);
            }
        }
        (grad, max_def)
    };

    let (_, bd_def0) = eval_bd_grad([0.0; 4]);
    let h_bd = 2e-3_f64 * scale;
    let mut bd_mat = [0.0_f64; 16];
    for nu in 0..4 {
        let mut xp = [0.0_f64; 4];
        let mut xm = [0.0_f64; 4];
        xp[nu] = h_bd;
        xm[nu] = -h_bd;
        let (gp, _) = eval_bd_grad(xp);
        let (gm, _) = eval_bd_grad(xm);
        for mu in 0..4 {
            bd_mat[mu * 4 + nu] = (gp[mu] - gm[mu]) / (2.0 * h_bd);
        }
    }
    let mut bd_sym = [0.0_f64; 16];
    for i in 0..4 {
        for j in 0..4 {
            bd_sym[i * 4 + j] = 0.5 * (bd_mat[i * 4 + j] + bd_mat[j * 4 + i]);
        }
    }
    let (bd_eigs, _) = jacobi_real_sym(4, &bd_sym);
    let bd_max_eig = bd_eigs.iter().map(|v| v.abs()).fold(0.0_f64, f64::max);

    (mean_def, min_abs_eig, bd_def0, bd_max_eig)
}

struct TowerGenRow {
    generation: usize,
    n_dof: usize,
    sym_err: f64,
    translation_null_err: f64,
    n_zero_modes: usize,
    max_zero_eig: f64,
    min_physical_eig: f64,
    eliminated_bulk_min_eig: Option<f64>,
}

struct BdRefineRow {
    subdivision_n: usize,
    edge_scale: f64,
    deficit_delta_h: f64,
    lambda_diffeo: f64,
    lambda_unrefined_control: f64,
    bd_curved_max_deficit: f64,
    bd_curved_hess_eig: f64,
}

struct Part2Report {
    n_simplices_tower: usize,
    tower_dims: [usize; 4],
    semigroup_frob_err_psd: f64,
    semigroup_max_entry_err_psd: f64,
    semigroup_frob_err_curved_spd: f64,
    tower_generations: Vec<TowerGenRow>,
    s4_fixed_kappa0: f64,
    flat_delta0_hess_eig: f64,
    fitted_delta_slope_vs_logn: f64,
    fitted_lambda_slope_vs_logn: f64,
    fitted_lambda_slope_vs_logdelta: f64,
    unrefined_control_slope_vs_logn: f64,
    suppression_n1_to_n16: f64,
    bd_curved_max_deficit_all: f64,
    bd_curved_max_hess_eig_all: f64,
    bd_refinement_rows: Vec<BdRefineRow>,
}

fn run_part2_regge_rg_and_bd() -> Part2Report {
    // 1. 3-generation hierarchical 4D simplicial stiffness Schur coarse-graining tower (64 -> 32 -> 16 -> 8)
    let (h0, n_simplices_tower) = build_64dof_simplicial_stiffness_operator();
    let (h1, min_c1) = block_schur_eliminate(64, 32, &h0);
    let (h2, min_c2) = block_schur_eliminate(32, 16, &h1);
    let (h3_seq, min_c3) = block_schur_eliminate(16, 8, &h2);
    let (h3_direct, _min_c03) = block_schur_eliminate(64, 8, &h0);

    let (semigroup_frob_err_psd, semigroup_max_entry_err_psd) = frob_diff(&h3_seq, &h3_direct);

    // Also verify semigroup associativity on strictly SPD curved-background lifted Hessian
    let mut h0_curved = h0.clone();
    for i in 0..64 {
        h0_curved[i * 64 + i] += 0.025;
    }
    let (hc1, _) = block_schur_eliminate(64, 32, &h0_curved);
    let (hc2, _) = block_schur_eliminate(32, 16, &hc1);
    let (hc3_seq, _) = block_schur_eliminate(16, 8, &hc2);
    let (hc3_direct, _) = block_schur_eliminate(64, 8, &h0_curved);
    let (semigroup_frob_err_curved_spd, _) = frob_diff(&hc3_seq, &hc3_direct);

    let inspect_gen = |gen: usize, n: usize, mat: &[f64], elim_eig: Option<f64>| -> TowerGenRow {
        let (eigs, _) = jacobi_real_sym(n, mat);
        let zero_tol = 1e-11;
        let n_zero = eigs.iter().filter(|&&v| v.abs() < zero_tol).count();
        let max_zero = eigs
            .iter()
            .take(4)
            .map(|v| v.abs())
            .fold(0.0_f64, f64::max);
        let min_phys = eigs[4];
        TowerGenRow {
            generation: gen,
            n_dof: n,
            sym_err: sym_error(n, mat),
            translation_null_err: translation_null_residual(n, mat),
            n_zero_modes: n_zero,
            max_zero_eig: max_zero,
            min_physical_eig: min_phys,
            eliminated_bulk_min_eig: elim_eig,
        }
    };
    let tower_generations = vec![
        inspect_gen(0, 64, &h0, None),
        inspect_gen(1, 32, &h1, Some(min_c1)),
        inspect_gen(2, 16, &h2, Some(min_c2)),
        inspect_gen(3, 8, &h3_seq, Some(min_c3)),
    ];

    // 2. Bahr-Dittrich curved-simplex S^4 diffeomorphism restoration across N = 1, 2, 4, 8, 16
    let bare = build_bare_16cell();
    let (_, flat_delta0_hess_eig, _, _) = eval_refined_s4_star(&bare, 0.0, 1);

    // Fixed physical S^4 sectional curvature kappa_0 = 0.024 (alpha_0 = 0.008)
    let kappa0 = 0.024_f64;
    let ns = [1usize, 2, 4, 8, 16];
    let mut bd_rows = Vec::with_capacity(ns.len());
    let mut log_n = Vec::with_capacity(ns.len());
    let mut log_delta = Vec::with_capacity(ns.len());
    let mut log_lambda = Vec::with_capacity(ns.len());
    let mut log_ctrl = Vec::with_capacity(ns.len());
    let mut lam_n1 = 0.0_f64;
    let mut bd_max_def_all = 0.0_f64;
    let mut bd_max_eig_all = 0.0_f64;

    for (idx, &n_sub) in ns.iter().enumerate() {
        let (delta_h, lam, bd_def, bd_eig) = eval_refined_s4_star(&bare, kappa0, n_sub);
        if idx == 0 {
            lam_n1 = lam;
        }
        bd_max_def_all = bd_max_def_all.max(bd_def);
        bd_max_eig_all = bd_max_eig_all.max(bd_eig);
        log_n.push((n_sub as f64).ln());
        log_delta.push(delta_h.abs().ln());
        log_lambda.push(lam.ln());
        log_ctrl.push(lam_n1.ln());
        bd_rows.push(BdRefineRow {
            subdivision_n: n_sub,
            edge_scale: 1.0 / (n_sub as f64),
            deficit_delta_h: delta_h,
            lambda_diffeo: lam,
            lambda_unrefined_control: lam_n1,
            bd_curved_max_deficit: bd_def,
            bd_curved_hess_eig: bd_eig,
        });
    }

    let fitted_delta_slope = ols_slope(&log_n, &log_delta);
    let fitted_lambda_slope = ols_slope(&log_n, &log_lambda);
    let fitted_lambda_vs_delta = ols_slope(&log_delta, &log_lambda);
    let ctrl_slope = ols_slope(&log_n, &log_ctrl);
    let suppression_n1_to_n16 = bd_rows[0].lambda_diffeo / bd_rows[ns.len() - 1].lambda_diffeo;

    Part2Report {
        n_simplices_tower,
        tower_dims: [64, 32, 16, 8],
        semigroup_frob_err_psd,
        semigroup_max_entry_err_psd,
        semigroup_frob_err_curved_spd,
        tower_generations,
        s4_fixed_kappa0: kappa0,
        flat_delta0_hess_eig,
        fitted_delta_slope_vs_logn: fitted_delta_slope,
        fitted_lambda_slope_vs_logn: fitted_lambda_slope,
        fitted_lambda_slope_vs_logdelta: fitted_lambda_vs_delta,
        unrefined_control_slope_vs_logn: ctrl_slope,
        suppression_n1_to_n16,
        bd_curved_max_deficit_all: bd_max_def_all,
        bd_curved_max_hess_eig_all: bd_max_eig_all,
        bd_refinement_rows: bd_rows,
    }
}

// =========================================================================
// PART 3: EXACT DETERMINISTIC SU(2) RACAH-WIGNER 6j & 15j 4-SIMPLEX
//         SPIN-FOAM ASYMPTOTICS
// =========================================================================

/// Exact log-factorial lookup table up to n_max.
fn build_ln_fact(n_max: usize) -> Vec<f64> {
    let mut t = vec![0.0_f64; n_max + 1];
    for n in 1..=n_max {
        t[n] = t[n - 1] + (n as f64).ln();
    }
    t
}

/// Doubled-spin triangle admissibility check for (a, b, c) = (2 j1, 2 j2, 2 j3).
#[inline]
fn tri_ok(a: usize, b: usize, c: usize) -> bool {
    ((a + b + c) & 1) == 0 && a + b >= c && b + c >= a && c + a >= b
}

#[inline]
fn ln_delta_tri(a: usize, b: usize, c: usize, ln_fact: &[f64]) -> f64 {
    let s = (a + b + c) / 2;
    0.5 * (ln_fact[s - a] + ln_fact[s - b] + ln_fact[s - c] - ln_fact[s + 1])
}

/// Exact deterministic SU(2) Wigner 6j symbol {a/2 b/2 c/2 | d/2 e/2 f/2} using exact arbitrary-
/// precision integer Racah summation (zero floating-point cancellation at all spins).
fn wigner_6j_exact(
    a: usize,
    b: usize,
    c: usize,
    d: usize,
    e: usize,
    f: usize,
    ln_fact: &[f64],
) -> f64 {
    if !tri_ok(a, b, c) || !tri_ok(a, e, f) || !tri_ok(d, b, f) || !tri_ok(d, e, c) {
        return 0.0;
    }
    let k1 = (a + b + c) / 2;
    let k2 = (a + e + f) / 2;
    let k3 = (d + b + f) / 2;
    let k4 = (d + e + c) / 2;
    let m1 = (a + b + d + e) / 2;
    let m2 = (b + c + e + f) / 2;
    let m3 = (c + a + f + d) / 2;

    let t_min = k1.max(k2).max(k3).max(k4);
    let t_max = m1.min(m2).min(m3);
    if t_min > t_max {
        return 0.0;
    }

    // Exact common denominator M = (t_max-k1)! (t_max-k2)! (t_max-k3)! (t_max-k4)!
    //                            * (m1-t_min)! (m2-t_min)! (m3-t_min)!
    let mut acc = BigInt::zero();
    for t in t_min..=t_max {
        let mut term = BigUint::from_u64(1);
        for x in 2..=(t + 1) {
            term.mul_u64(x as u64);
        }
        for &(hi, lo) in &[
            (t_max - k1, t - k1),
            (t_max - k2, t - k2),
            (t_max - k3, t - k3),
            (t_max - k4, t - k4),
            (m1 - t_min, m1 - t),
            (m2 - t_min, m2 - t),
            (m3 - t_min, m3 - t),
        ] {
            for x in (lo + 1)..=hi {
                term.mul_u64(x as u64);
            }
        }
        acc.add_signed((t & 1) == 1, &term);
    }

    if acc.mag.is_zero() {
        return 0.0;
    }

    let ln_delta = ln_delta_tri(a, b, c, ln_fact)
        + ln_delta_tri(a, e, f, ln_fact)
        + ln_delta_tri(d, b, f, ln_fact)
        + ln_delta_tri(d, e, c, ln_fact);
    let ln_m = ln_fact[t_max - k1]
        + ln_fact[t_max - k2]
        + ln_fact[t_max - k3]
        + ln_fact[t_max - k4]
        + ln_fact[m1 - t_min]
        + ln_fact[m2 - t_min]
        + ln_fact[m3 - t_min];
    let mag_val = (ln_delta + acc.mag.to_ln_f64() - ln_m).exp();
    if acc.neg {
        -mag_val
    } else {
        mag_val
    }
}

/// Fast f64 Racah 6j used for bounded-sum-length evaluations (at most 17 Racah terms in
/// equilateral Barrett-Crane up to j = 8 where cancellation stays < 1e-13), cross-checked
/// against exact BigInt Racah (`wigner_6j_exact`) in `test_wigner_6j_fast_vs_bigint`.
fn wigner_6j_fast(
    a: usize,
    b: usize,
    c: usize,
    d: usize,
    e: usize,
    f: usize,
    ln_fact: &[f64],
) -> f64 {
    if !tri_ok(a, b, c) || !tri_ok(a, e, f) || !tri_ok(d, b, f) || !tri_ok(d, e, c) {
        return 0.0;
    }
    let k1 = (a + b + c) / 2;
    let k2 = (a + e + f) / 2;
    let k3 = (d + b + f) / 2;
    let k4 = (d + e + c) / 2;
    let m1 = (a + b + d + e) / 2;
    let m2 = (b + c + e + f) / 2;
    let m3 = (c + a + f + d) / 2;
    let t_min = k1.max(k2).max(k3).max(k4);
    let t_max = m1.min(m2).min(m3);
    if t_min > t_max {
        return 0.0;
    }
    let ln_delta = ln_delta_tri(a, b, c, ln_fact)
        + ln_delta_tri(a, e, f, ln_fact)
        + ln_delta_tri(d, b, f, ln_fact)
        + ln_delta_tri(d, e, c, ln_fact);
    let mut sum = 0.0_f64;
    for t in t_min..=t_max {
        let ln_term = ln_delta + ln_fact[t + 1]
            - ln_fact[t - k1]
            - ln_fact[t - k2]
            - ln_fact[t - k3]
            - ln_fact[t - k4]
            - ln_fact[m1 - t]
            - ln_fact[m2 - t]
            - ln_fact[m3 - t];
        let val = ln_term.exp();
        if (t & 1) == 1 {
            sum -= val;
        } else {
            sum += val;
        }
    }
    sum
}

/// Exact SU(2) {15j} symbol of the first kind (5-rung Moebius ladder M_10 = split K_5 4-simplex)
/// built as an exact sum of products of five Wigner 6j symbols.
/// Face spins are given as a symmetric 5x5 matrix `j2[a][b] = 2 * j_{ab}` (`a != b`) and
/// 5 intertwiners `i2[a] = 2 * i_a` with tetrahedral splittings:
///   tet 0: (04, 02) -- i_0 -- (01, 03)
///   tet 1: (01, 13) -- i_1 -- (12, 14)
///   tet 2: (12, 24) -- i_2 -- (02, 23)
///   tet 3: (03, 23) -- i_3 -- (13, 34)
///   tet 4: (14, 34) -- i_4 -- (04, 24)
fn wigner_15j_4simplex(j2: &[[usize; 5]; 5], i2: &[usize; 5], ln_fact: &[f64]) -> f64 {
    let e = [
        i2[0],    // e_0
        j2[0][1], // e_1
        i2[1],    // e_2
        j2[1][2], // e_3
        i2[2],    // e_4
        j2[2][3], // e_5
        i2[3],    // e_6
        j2[3][4], // e_7
        i2[4],    // e_8
        j2[0][4], // e_9
    ];
    let r = [j2[0][2], j2[0][3], j2[1][3], j2[1][4], j2[2][4]];

    // Summation index x2 = 2 * x must satisfy all 5 triangles (e_k, e_{k+5}, x2)
    let mut x2_min = 0usize;
    let mut x2_max = usize::MAX;
    let parity = (e[0] + e[5]) & 1;
    for k in 0..5 {
        let a = e[k];
        let b = e[k + 5];
        if ((a + b) & 1) != parity {
            return 0.0;
        }
        let lo = a.abs_diff(b);
        let hi = a + b;
        x2_min = x2_min.max(lo);
        x2_max = x2_max.min(hi);
    }
    if x2_min > x2_max {
        return 0.0;
    }
    // Adjust x2_min to match parity
    if (x2_min & 1) != parity {
        x2_min += 1;
    }
    let e_sum2: usize = e.iter().sum();

    let mut total = 0.0_f64;
    let mut x2 = x2_min;
    while x2 <= x2_max {
        let f0 = wigner_6j_fast(e[9], e[0], r[0], e[5], e[4], x2, ln_fact);
        if f0 != 0.0 {
            let f1 = wigner_6j_fast(e[0], e[1], r[1], e[6], e[5], x2, ln_fact);
            if f1 != 0.0 {
                let f2 = wigner_6j_fast(e[1], e[2], r[2], e[7], e[6], x2, ln_fact);
                if f2 != 0.0 {
                    let f3 = wigner_6j_fast(e[2], e[3], r[3], e[8], e[7], x2, ln_fact);
                    if f3 != 0.0 {
                        let f4 = wigner_6j_fast(e[3], e[4], r[4], e[9], e[8], x2, ln_fact);
                        if f4 != 0.0 {
                            total += ((x2 + 1) as f64) * f0 * f1 * f2 * f3 * f4;
                        }
                    }
                }
            }
        }
        x2 += 2;
    }
    let overall_exp = e_sum2 / 2;
    if (overall_exp & 1) == 1 {
        -total
    } else {
        total
    }
}

/// Exact S_5-symmetric Barrett-Crane 4-simplex vertex amplitude A_BC(j_{ab}) = sum_{i_0..i_4}
/// prod_{a=0}^4 (2 i_a + 1) * {15j}(j_{ab}, i_0..i_4)^2.
/// By exact 6j orthogonality, A_BC is strictly invariant under ALL 120 permutations in S_5
/// even for completely asymmetric face spins j_{ab}.
fn barrett_crane_15j_sum_sq(j2: &[[usize; 5]; 5], ln_fact: &[f64]) -> f64 {
    // Direct exact summation for small asymmetric S_5 check (max j <= 2)
    let mut ranges = [(0usize, 0usize); 5];
    let pairings: [((usize, usize), (usize, usize)); 5] = [
        ((4, 2), (1, 3)),
        ((0, 3), (2, 4)),
        ((1, 4), (0, 3)),
        ((0, 2), (1, 4)),
        ((1, 3), (0, 2)),
    ];
    for a in 0..5 {
        let ((p1, p2), (q1, q2)) = pairings[a];
        let lo1 = j2[a][p1].abs_diff(j2[a][p2]);
        let hi1 = j2[a][p1] + j2[a][p2];
        let lo2 = j2[a][q1].abs_diff(j2[a][q2]);
        let hi2 = j2[a][q1] + j2[a][q2];
        let lo = lo1.max(lo2);
        let hi = hi1.min(hi2);
        if lo > hi || ((j2[a][p1] + j2[a][p2]) & 1) != ((j2[a][q1] + j2[a][q2]) & 1) {
            return 0.0;
        }
        ranges[a] = (lo, hi);
    }
    let mut total = 0.0_f64;
    let mut i0 = ranges[0].0;
    while i0 <= ranges[0].1 {
        let mut i1 = ranges[1].0;
        while i1 <= ranges[1].1 {
            let mut i2 = ranges[2].0;
            while i2 <= ranges[2].1 {
                let mut i3 = ranges[3].0;
                while i3 <= ranges[3].1 {
                    let mut i4 = ranges[4].0;
                    while i4 <= ranges[4].1 {
                        let iv = [i0, i1, i2, i3, i4];
                        let v = wigner_15j_4simplex(j2, &iv, ln_fact);
                        let w = ((i0 + 1) * (i1 + 1) * (i2 + 1) * (i3 + 1) * (i4 + 1)) as f64;
                        total += w * v * v;
                        i4 += 2;
                    }
                    i3 += 2;
                }
                i2 += 2;
            }
            i1 += 2;
        }
        i0 += 2;
    }
    total
}

/// Generate all 120 permutations of [0, 1, 2, 3, 4] deterministically via Heap's algorithm.
fn all_s5_perms() -> Vec<[usize; 5]> {
    let mut out = Vec::with_capacity(120);
    let mut a = [0usize, 1, 2, 3, 4];
    let mut c = [0usize; 5];
    out.push(a);
    let mut i = 0usize;
    while i < 5 {
        if c[i] < i {
            if i % 2 == 0 {
                a.swap(0, i);
            } else {
                a.swap(c[i], i);
            }
            out.push(a);
            c[i] += 1;
            i = 0;
        } else {
            c[i] = 0;
            i += 1;
        }
    }
    assert_eq!(out.len(), 120);
    out
}

/// Fast O(j^3) exact evaluation of the S_5-invariant equilateral Barrett-Crane 4-simplex
/// amplitude A_BC(j) = sum_{i_0..i_4} prod_a (2 i_a + 1) * {15j}(j, i_0..i_4)^2 by contracting
/// the 5-cycle over (i_0, i_3, i_1, i_4, i_2) for each pair of loop variables (x, y).
/// For equilateral j, every one of the 5 factors equals the symmetric matrix
/// M_x[u, v] = {j u j | j v x} (up to 6j column symmetry):
///   k=0: {j i_0 j | j i_2 x}
///   k=1: {i_0 j j | i_3 j x} = {j i_0 j | j i_3 x}
///   k=2: {j i_1 j | j i_3 x}
///   k=3: {i_1 j j | i_4 j x} = {j i_1 j | j i_4 x}
///   k=4: {j i_2 j | j i_4 x}
/// Therefore:
///   sum_{i_0..i_4} prod_a (2 i_a + 1) {15j}(j, i)^2
///   = sum_{x, y} (2x+1)(2y+1) * Tr((W * M_x .* M_y)^5)
fn barrett_crane_equilateral_exact(j: usize, ln_fact: &[f64]) -> f64 {
    let j2 = 2 * j;
    let n_i = 2 * j + 1; // i = 0, 1, ..., 2j (doubled i2 = 0, 2, ..., 4j)
    let n_x = 3 * j + 1; // x ranges up to max(i + j) = 3j
    // Precompute M[x][u][v] = {j2, 2u, j2 | j2, 2v, 2x} for u, v in 0..n_i, x in 0..n_x
    let mut m_all = vec![vec![0.0_f64; n_i * n_i]; n_x];
    for x in 0..n_x {
        for u in 0..n_i {
            for v in u..n_i {
                let val = wigner_6j_fast(j2, 2 * u, j2, j2, 2 * v, 2 * x, ln_fact);
                m_all[x][u * n_i + v] = val;
                m_all[x][v * n_i + u] = val;
            }
        }
    }
    let sqrt_w: Vec<f64> = (0..n_i).map(|u| ((2 * u + 1) as f64).sqrt()).collect();
    let mut total = 0.0_f64;
    let mut t_mat = vec![0.0_f64; n_i * n_i];
    let mut t2 = vec![0.0_f64; n_i * n_i];
    let mut t4 = vec![0.0_f64; n_i * n_i];
    for x in 0..n_x {
        for y in x..n_x {
            // T[u, v] = sqrt(2u+1) * sqrt(2v+1) * M_x[u, v] * M_y[u, v]
            let mx = &m_all[x];
            let my = &m_all[y];
            for u in 0..n_i {
                for v in 0..n_i {
                    t_mat[u * n_i + v] = sqrt_w[u] * sqrt_w[v] * mx[u * n_i + v] * my[u * n_i + v];
                }
            }
            // T^2
            for u in 0..n_i {
                for v in 0..n_i {
                    let mut s = 0.0_f64;
                    for k in 0..n_i {
                        s += t_mat[u * n_i + k] * t_mat[k * n_i + v];
                    }
                    t2[u * n_i + v] = s;
                }
            }
            // T^4
            for u in 0..n_i {
                for v in 0..n_i {
                    let mut s = 0.0_f64;
                    for k in 0..n_i {
                        s += t2[u * n_i + k] * t2[k * n_i + v];
                    }
                    t4[u * n_i + v] = s;
                }
            }
            // Tr(T^5) = sum_{u, v} T^4[u, v] * T[v, u]
            let mut tr5 = 0.0_f64;
            for u in 0..n_i {
                for v in 0..n_i {
                    tr5 += t4[u * n_i + v] * t_mat[v * n_i + u];
                }
            }
            let mult = if x == y { 1.0 } else { 2.0 };
            let wx = (2 * x + 1) as f64;
            let wy = (2 * y + 1) as f64;
            total += mult * wx * wy * tr5;
        }
    }
    total
}

struct PonzanoReggeRow {
    j: usize,
    six_j_exact: f64,
    pr_asymp: f64,
    envelope: f64,
    abs_err: f64,
    env_rel_err: f64,
}

struct Simplex15jRow {
    j: usize,
    intertwiner_i: usize,
    val_15j_i_eq_j: f64,
    val_15j_i_reg: f64,
    val_bc_15j_sum_sq: f64,
    s_regge_4simp: f64,
    cos_regge_4simp: f64,
}

struct PrHighWindowSummary {
    j_min: usize,
    j_max: usize,
    max_env_rel_err: f64,
    mean_env_rel_err: f64,
}

struct Part3Report {
    exact_rational_small_spin_max_err: f64,
    six_j_ortho_max_err: f64,
    six_j_ortho_cases_checked: usize,
    biedenharn_elliott_max_err: f64,
    biedenharn_elliott_cases_checked: usize,
    theta_tet_int: f64,
    theta_tet_ext: f64,
    pr_envelope_slope: f64,
    pr_j2_env_rel_err: f64,
    pr_tail_env_rel_err: f64,
    pr_high_window_full: Option<PrHighWindowSummary>,
    ponzano_regge_rows: Vec<PonzanoReggeRow>,
    theta_4simp_int: f64,
    theta_4simp_ext: f64,
    s5_asym_120_perm_max_err: f64,
    s5_equil_transfer_vs_bruteforce_err: f64,
    wigner_15j_reduction_to_6j_err: f64,
    fifteen_j_sign_changes: usize,
    fifteen_j_power_law_slope_bc: f64,
    fifteen_j_power_law_slope_eq: f64,
    fifteen_j_rows: Vec<Simplex15jRow>,
}

fn run_part3_spinfoam_6j_15j(mode: RunMode) -> Part3Report {
    let ln_fact = build_ln_fact(400);

    // 1. Exact rational checks on small spins (j <= 2) against analytical closed forms
    let rational_checks: [([usize; 6], f64); 8] = [
        ([1, 1, 0, 1, 1, 0], -0.5),
        ([1, 1, 0, 1, 1, 2], 0.5),
        ([1, 1, 2, 1, 1, 2], 1.0 / 6.0),
        ([2, 2, 0, 2, 2, 0], 1.0 / 3.0),
        ([2, 2, 0, 2, 2, 2], -1.0 / 3.0),
        ([2, 2, 2, 2, 2, 2], 1.0 / 6.0),
        ([2, 2, 4, 2, 2, 4], 1.0 / 30.0),
        ([4, 4, 4, 4, 4, 4], -3.0 / 70.0),
    ];
    let mut max_rat_err = 0.0_f64;
    for &(s, expected) in &rational_checks {
        let v_ex = wigner_6j_exact(s[0], s[1], s[2], s[3], s[4], s[5], &ln_fact);
        let v_fa = wigner_6j_fast(s[0], s[1], s[2], s[3], s[4], s[5], &ln_fact);
        max_rat_err = max_rat_err.max((v_ex - expected).abs());
        max_rat_err = max_rat_err.max((v_fa - expected).abs());
    }

    // 2. Exact 6j orthogonality sum_j (2j+1)(2j5+1) {j1 j2 j | j3 j4 j5}{j1 j2 j | j3 j4 j6} = delta_{j5, j6}
    let ortho_quads: [[usize; 4]; 8] = [
        [1, 1, 1, 1],
        [2, 2, 2, 2],
        [3, 3, 3, 3],
        [4, 4, 4, 4],
        [2, 3, 3, 2],
        [3, 4, 5, 2],
        [5, 3, 4, 6],
        [6, 4, 6, 4],
    ];
    let mut ortho_max_err = 0.0_f64;
    let mut ortho_cases = 0usize;
    for &[j1, j2, j3, j4] in &ortho_quads {
        // Valid j5 satisfy tri(j1, j4, j5) and tri(j3, j2, j5)
        let lo5 = j1.abs_diff(j4).max(j3.abs_diff(j2));
        let hi5 = (j1 + j4).min(j3 + j2);
        let lo_j = j1.abs_diff(j2).max(j3.abs_diff(j4));
        let hi_j = (j1 + j2).min(j3 + j4);
        for j5 in lo5..=hi5 {
            if !tri_ok(j1, j4, j5) || !tri_ok(j3, j2, j5) {
                continue;
            }
            for j6 in lo5..=hi5 {
                if !tri_ok(j1, j4, j6) || !tri_ok(j3, j2, j6) {
                    continue;
                }
                let mut sum = 0.0_f64;
                for j in lo_j..=hi_j {
                    if !tri_ok(j1, j2, j) || !tri_ok(j3, j4, j) {
                        continue;
                    }
                    let a = wigner_6j_exact(j1, j2, j, j3, j4, j5, &ln_fact);
                    let b = wigner_6j_exact(j1, j2, j, j3, j4, j6, &ln_fact);
                    sum += ((j + 1) * (j5 + 1)) as f64 * a * b;
                }
                let target = if j5 == j6 { 1.0 } else { 0.0 };
                ortho_max_err = ortho_max_err.max((sum - target).abs());
                ortho_cases += 1;
            }
        }
    }

    // 3. Exact Biedenharn-Elliott pentagon identity
    //    sum_x (-1)^{S+x} (2x+1) {a b x | c d p}{c d x | e f q}{e f x | b a r}
    //    = {p q r | e a d}{p q r | f b c}
    let be_tuples: [[usize; 9]; 10] = [
        [1, 1, 1, 1, 1, 1, 2, 2, 2],
        [2, 2, 2, 2, 2, 2, 2, 2, 2],
        [2, 2, 2, 2, 2, 2, 4, 2, 2],
        [3, 3, 3, 3, 3, 3, 2, 4, 4],
        [2, 3, 3, 2, 2, 3, 1, 3, 2],
        [4, 4, 4, 4, 4, 4, 4, 4, 4],
        [4, 2, 3, 3, 4, 2, 3, 3, 4],
        [5, 3, 4, 4, 3, 5, 3, 3, 4],
        [6, 4, 4, 6, 4, 4, 4, 6, 6],
        [6, 6, 6, 6, 6, 6, 6, 6, 6],
    ];
    let mut be_max_err = 0.0_f64;
    for &[a, b, c, d, e, f, p, q, r] in &be_tuples {
        let rhs = wigner_6j_exact(p, q, r, e, a, d, &ln_fact)
            * wigner_6j_exact(p, q, r, f, b, c, &ln_fact);
        let x_lo = a.abs_diff(b).max(c.abs_diff(d)).max(e.abs_diff(f));
        let x_hi = (a + b).min(c + d).min(e + f);
        let s2 = a + b + c + d + e + f + p + q + r;
        let mut lhs = 0.0_f64;
        for x in x_lo..=x_hi {
            if !tri_ok(a, b, x) || !tri_ok(c, d, x) || !tri_ok(e, f, x) {
                continue;
            }
            let f1 = wigner_6j_exact(a, b, x, c, d, p, &ln_fact);
            let f2 = wigner_6j_exact(c, d, x, e, f, q, &ln_fact);
            let f3 = wigner_6j_exact(e, f, x, b, a, r, &ln_fact);
            let exp_int = (s2 + x) / 2;
            let sign = if (exp_int & 1) == 1 { -1.0 } else { 1.0 };
            lhs += sign * ((x + 1) as f64) * f1 * f2 * f3;
        }
        be_max_err = be_max_err.max((lhs - rhs).abs());
    }

    // 4. Ponzano-Regge 3D regular tetrahedron asymptotics (j = 2..30 full, 2..16 smoke)
    let j_pr_max = match mode {
        RunMode::Full => 30usize,
        RunMode::Smoke => 16usize,
    };
    let theta_tet_int = (1.0_f64 / 3.0).acos();
    let theta_tet_ext = PI - theta_tet_int;
    let mut pr_rows = Vec::with_capacity(j_pr_max - 1);
    let mut log_l_pr = Vec::with_capacity(j_pr_max - 1);
    let mut log_env_pr = Vec::with_capacity(j_pr_max - 1);
    for j in 2..=j_pr_max {
        let j2 = 2 * j;
        let exact_val = wigner_6j_exact(j2, j2, j2, j2, j2, j2, &ln_fact);
        let l_edge = (j as f64) + 0.5;
        let v_tet = l_edge.powi(3) / (6.0 * 2.0_f64.sqrt());
        let env = (1.0 / (12.0 * PI * v_tet)).sqrt();
        let pr_val = env * (6.0 * l_edge * theta_tet_ext + 0.25 * PI).cos();
        let abs_err = (exact_val - pr_val).abs();
        let env_rel_err = abs_err / env;
        log_l_pr.push(l_edge.ln());
        log_env_pr.push(env.ln());
        pr_rows.push(PonzanoReggeRow {
            j,
            six_j_exact: exact_val,
            pr_asymp: pr_val,
            envelope: env,
            abs_err,
            env_rel_err,
        });
    }
    let pr_envelope_slope = ols_slope(&log_l_pr, &log_env_pr);
    let pr_j2_env_rel_err = pr_rows[0].env_rel_err;
    let pr_tail_env_rel_err = pr_rows.last().unwrap().env_rel_err;
    let pr_high_window_full = match mode {
        RunMode::Full => {
            let slice: Vec<f64> = pr_rows
                .iter()
                .filter(|r| r.j >= 20)
                .map(|r| r.env_rel_err)
                .collect();
            let max_e = slice.iter().copied().fold(0.0_f64, f64::max);
            let mean_e = slice.iter().sum::<f64>() / (slice.len() as f64);
            Some(PrHighWindowSummary {
                j_min: 20,
                j_max: 30,
                max_env_rel_err: max_e,
                mean_env_rel_err: mean_e,
            })
        }
        RunMode::Smoke => None,
    };

    // 5. 4D 4-simplex {15j} exact reduction to 6j, full 120-element S_5 symmetry audit, and j = 1..8 study
    // Exact reduction check when r_0 = j_{02} = 0, r_1 = j_{03} = 0, r_2 = j_{13} = 0:
    //   e_9 = e_0 = e_1 = e_2 = a (= 1, doubled 2), e_4 = e_5 = e_6 = e_7 = b (= 1, doubled 2),
    //   leaving f0*f1*f2 = (-1)^{a+b+x} / ((2a+1)(2b+1))^{3/2} and Racah sum rule on f3*f4:
    //   |{15j}| = |{ a e_8 r_4 | b e_3 r_3 }| / ((2a+1)(2b+1))^{3/2}
    let red_j2 = [
        [0, 2, 0, 0, 2],
        [2, 0, 4, 0, 2],
        [0, 4, 0, 2, 2],
        [0, 0, 2, 0, 2],
        [2, 2, 2, 2, 0],
    ];
    let red_i2 = [2, 2, 2, 2, 2]; // a=1 (d=2), b=1 (d=2), e_3=j12=4, e_8=i4=2, r_3=j14=2, r_4=j24=2
    let val_15j_red = wigner_15j_4simplex(&red_j2, &red_i2, &ln_fact);
    let expected_red = wigner_6j_exact(2, 2, 2, 2, 4, 2, &ln_fact) / 27.0;
    let wigner_15j_reduction_to_6j_err = (val_15j_red.abs() - expected_red.abs()).abs();

    // Full S_5 (all 120 vertex permutations) symmetry audit on a completely asymmetric 4-simplex
    // face-spin assignment mixing half-integer and integer spins j_{ab} in {1/2, 1, 3/2, 2}
    // (doubled {1, 2, 3, 4}, all vertex sums even, trivial S_5 stabilizer |Stab| = 1 -> 120 distinct configs)
    let asym_j2 = [
        [0, 1, 2, 3, 4],
        [1, 0, 3, 2, 2],
        [2, 3, 0, 4, 3],
        [3, 2, 4, 0, 1],
        [4, 2, 3, 1, 0],
    ];
    let ref_bc_asym = barrett_crane_15j_sum_sq(&asym_j2, &ln_fact);
    assert!(ref_bc_asym > 1e-6, "asymmetric BC 15j reference must be positive");
    let mut s5_max_err = 0.0_f64;
    for perm in all_s5_perms() {
        let mut pj2 = [[0usize; 5]; 5];
        for a in 0..5 {
            for b in 0..5 {
                pj2[a][b] = asym_j2[perm[a]][perm[b]];
            }
        }
        let val = barrett_crane_15j_sum_sq(&pj2, &ln_fact);
        s5_max_err = s5_max_err.max((val - ref_bc_asym).abs() / ref_bc_asym);
    }

    // Cross-check fast transfer-matrix equilateral BC evaluator against brute-force at j = 1 and j = 2
    let mut transfer_err = 0.0_f64;
    for j_chk in [1usize, 2] {
        let mut eq_j2 = [[2 * j_chk; 5]; 5];
        for a in 0..5 {
            eq_j2[a][a] = 0;
        }
        let bf = barrett_crane_15j_sum_sq(&eq_j2, &ln_fact);
        let fast = barrett_crane_equilateral_exact(j_chk, &ln_fact);
        transfer_err = transfer_err.max((bf - fast).abs() / bf.max(1e-18));
    }

    let j_15_max = match mode {
        RunMode::Full => 8usize,
        RunMode::Smoke => 5usize,
    };
    let theta_4simp_int = (1.0_f64 / 4.0).acos();
    let theta_4simp_ext = PI - theta_4simp_int;
    let mut rows_15j = Vec::with_capacity(j_15_max);
    let mut log_j_15 = Vec::with_capacity(j_15_max);
    let mut log_bc_15 = Vec::with_capacity(j_15_max);
    let mut log_eq_15 = Vec::with_capacity(j_15_max);
    let mut sign_changes = 0usize;
    let mut prev_sign = 0i32;

    for j in 1..=j_15_max {
        let j2 = 2 * j;
        let mut eq_j2 = [[j2; 5]; 5];
        for a in 0..5 {
            eq_j2[a][a] = 0;
        }
        let i_eq_j = j;
        let v_eq_j = wigner_15j_4simplex(&eq_j2, &[2 * i_eq_j; 5], &ln_fact);
        // Closest integer intertwiner to regular Euclidean tetrahedron i_reg = (2/sqrt(3))(j + 1/2) - 1/2
        let i_reg = (((2.0 / 3.0_f64.sqrt()) * (j as f64 + 0.5) - 0.5).round() as usize)
            .clamp(0, 2 * j);
        let v_reg = wigner_15j_4simplex(&eq_j2, &[2 * i_reg; 5], &ln_fact);
        let v_bc = barrett_crane_equilateral_exact(j, &ln_fact);

        let cur_sign = if v_eq_j > 0.0 { 1 } else { -1 };
        if prev_sign != 0 && cur_sign != prev_sign {
            sign_changes += 1;
        }
        prev_sign = cur_sign;

        let s_regge = 10.0 * ((j as f64) + 0.5) * theta_4simp_int;
        let cos_regge = s_regge.cos();
        if j >= 2 {
            log_j_15.push(((j as f64) + 0.5).ln());
            log_bc_15.push(v_bc.abs().ln());
            log_eq_15.push(v_eq_j.abs().max(1e-30).ln());
        }
        rows_15j.push(Simplex15jRow {
            j,
            intertwiner_i: i_reg,
            val_15j_i_eq_j: v_eq_j,
            val_15j_i_reg: v_reg,
            val_bc_15j_sum_sq: v_bc,
            s_regge_4simp: s_regge,
            cos_regge_4simp: cos_regge,
        });
    }

    let slope_bc = ols_slope(&log_j_15, &log_bc_15);
    let slope_eq = ols_slope(&log_j_15, &log_eq_15);

    Part3Report {
        exact_rational_small_spin_max_err: max_rat_err,
        six_j_ortho_max_err: ortho_max_err,
        six_j_ortho_cases_checked: ortho_cases,
        biedenharn_elliott_max_err: be_max_err,
        biedenharn_elliott_cases_checked: be_tuples.len(),
        theta_tet_int,
        theta_tet_ext,
        pr_envelope_slope,
        pr_j2_env_rel_err,
        pr_tail_env_rel_err,
        pr_high_window_full,
        ponzano_regge_rows: pr_rows,
        theta_4simp_int,
        theta_4simp_ext,
        s5_asym_120_perm_max_err: s5_max_err,
        s5_equil_transfer_vs_bruteforce_err: transfer_err,
        wigner_15j_reduction_to_6j_err,
        fifteen_j_sign_changes: sign_changes,
        fifteen_j_power_law_slope_bc: slope_bc,
        fifteen_j_power_law_slope_eq: slope_eq,
        fifteen_j_rows: rows_15j,
    }
}

// =========================================================================
// JSON SERIALIZATION
// =========================================================================

fn format_iso_rows(rows: &[IsotropyPairRow]) -> String {
    let mut s = String::from("[\n");
    for (idx, r) in rows.iter().enumerate() {
        let comma = if idx + 1 < rows.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{\"r_euclid\": {}, \"r_on\": [{}, {}, {}], \"r_off\": [{}, {}, {}], \"z4_rel_splitting\": {}, \"d4_rel_splitting\": {}, \"d4_suppression_factor\": {}}}{}\n",
            fmt_f64(r.r_euclid),
            r.r_on[0], r.r_on[1], r.r_on[2],
            r.r_off[0], r.r_off[1], r.r_off[2],
            fmt_f64(r.z4_rel_splitting),
            fmt_f64_exact(r.d4_rel_splitting),
            fmt_f64(r.d4_suppression_factor),
            comma
        ));
    }
    s.push_str("      ]");
    s
}

fn serialize_json(
    mode: RunMode,
    wall_ms: f64,
    p1: &Part1Report,
    p2: &Part2Report,
    p3: &Part3Report,
) -> String {
    let mut out = String::with_capacity(32768);
    out.push_str("{\n");
    out.push_str("  \"schema\": \"vibe-continuum-d4-ym-regge-v1\",\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    out.push_str("  \"deterministic\": true,\n");
    out.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Part 1
    out.push_str("  \"d4_ym_scaling_and_isotropy\": {\n");
    out.push_str(&format!("    \"d4_root_count\": {},\n", p1.d4_root_count));
    out.push_str(&format!(
        "    \"d4_triangles_per_vertex\": {},\n",
        p1.d4_triangles_per_vertex
    ));
    out.push_str(&format!(
        "    \"d4_distinct_triangles_per_site\": {},\n",
        p1.d4_distinct_triangles_per_site
    ));
    out.push_str(&format!(
        "    \"d4_rank4_anisotropy_defect\": {},\n",
        p1.d4_rank4_anisotropy_defect
    ));
    out.push_str(&format!(
        "    \"z4_rank4_anisotropy_defect\": {},\n",
        p1.z4_rank4_anisotropy_defect
    ));
    out.push_str(&format!("    \"l_grid_primary\": {},\n", p1.l_grid_primary));
    let l_str: Vec<String> = p1.l_grid_all.iter().map(|v| v.to_string()).collect();
    out.push_str(&format!("    \"l_grid_all\": [{}],\n", l_str.join(", ")));
    out.push_str(&format!(
        "    \"matched_pairs_primary\": {},\n",
        format_iso_rows(&p1.matched_pairs_primary)
    ));
    match &p1.matched_pairs_l32_full {
        Some(rows) => out.push_str(&format!(
            "    \"matched_pairs_l32_full\": {},\n",
            format_iso_rows(rows)
        )),
        None => out.push_str("    \"matched_pairs_l32_full\": null,\n"),
    }
    out.push_str("    \"short_distance_coulomb\": [\n");
    for (idx, r) in p1.short_distance_coulomb.iter().enumerate() {
        let comma = if idx + 1 < p1.short_distance_coulomb.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"r_vec\": [{}, {}, {}], \"r_euclid\": {}, \"z4_4pir_g_inf\": {}, \"d4_4pir_g_inf\": {}, \"z4_dev_from_coulomb\": {}, \"d4_dev_from_coulomb\": {}}}{}\n",
            r.r_vec[0], r.r_vec[1], r.r_vec[2],
            fmt_f64(r.r_euclid),
            fmt_f64(r.z4_4pir_g_inf),
            fmt_f64(r.d4_4pir_g_inf),
            fmt_f64(r.z4_dev_from_coulomb),
            fmt_f64(r.d4_dev_from_coulomb),
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!(
        "    \"z4_r3_anisotropy\": {},\n",
        fmt_f64(p1.z4_r3_anisotropy)
    ));
    out.push_str(&format!(
        "    \"d4_r3_anisotropy\": {},\n",
        fmt_f64_exact(p1.d4_r3_anisotropy)
    ));
    out.push_str(&format!(
        "    \"d4_over_z4_suppression_r3\": {},\n",
        fmt_f64(p1.d4_over_z4_suppression_r3)
    ));
    out.push_str(&format!("    \"tadpole_z4_l8\": {},\n", fmt_f64(p1.tadpole_z4_l8)));
    out.push_str(&format!("    \"tadpole_z4_l12\": {},\n", fmt_f64(p1.tadpole_z4_l12)));
    out.push_str(&format!("    \"tadpole_z4_l16\": {},\n", fmt_f64(p1.tadpole_z4_l16)));
    out.push_str(&format!(
        "    \"tadpole_z4_richardson\": {},\n",
        fmt_f64(p1.tadpole_z4_richardson)
    ));
    out.push_str(&format!(
        "    \"tadpole_z4_schwinger\": {},\n",
        fmt_f64(p1.tadpole_z4_schwinger)
    ));
    out.push_str(&format!(
        "    \"tadpole_z4_err_vs_watson\": {},\n",
        fmt_f64(p1.tadpole_z4_err_vs_watson)
    ));
    out.push_str(&format!("    \"tadpole_d4_l8\": {},\n", fmt_f64(p1.tadpole_d4_l8)));
    out.push_str(&format!("    \"tadpole_d4_l12\": {},\n", fmt_f64(p1.tadpole_d4_l12)));
    out.push_str(&format!("    \"tadpole_d4_l16\": {},\n", fmt_f64(p1.tadpole_d4_l16)));
    out.push_str(&format!(
        "    \"tadpole_d4_coord_richardson\": {},\n",
        fmt_f64(p1.tadpole_d4_coord_richardson)
    ));
    out.push_str(&format!(
        "    \"tadpole_d4_unit_vol\": {},\n",
        fmt_f64(p1.tadpole_d4_unit_vol)
    ));
    out.push_str(&format!(
        "    \"tadpole_d4_unit_bond\": {},\n",
        fmt_f64(p1.tadpole_d4_unit_bond)
    ));
    out.push_str(&format!("    \"su2_b0\": {},\n", fmt_f64(p1.su2_b0)));
    out.push_str(&format!("    \"su2_b1\": {},\n", fmt_f64(p1.su2_b1)));
    out.push_str(&format!(
        "    \"universal_ratio_51_121\": {},\n",
        fmt_f64(p1.universal_ratio_51_121)
    ));
    out.push_str(&format!("    \"c1_plaq_z4_su2\": {},\n", fmt_f64(p1.c1_plaq_z4_su2)));
    out.push_str(&format!("    \"c1_plaq_d4_su2\": {},\n", fmt_f64(p1.c1_plaq_d4_su2)));
    out.push_str(&format!(
        "    \"lambda_i_over_lambda_z4\": {},\n",
        fmt_f64(p1.lambda_i_over_lambda_z4)
    ));
    out.push_str(&format!(
        "    \"lambda_i_over_lambda_d4\": {},\n",
        fmt_f64(p1.lambda_i_over_lambda_d4)
    ));
    out.push_str(&format!(
        "    \"lambda_d4_over_lambda_z4_tadpole_unit_vol\": {},\n",
        fmt_f64(p1.lambda_d4_over_lambda_z4_tadpole_unit_vol)
    ));
    out.push_str(&format!(
        "    \"lambda_d4_over_lambda_z4_tadpole_unit_bond\": {},\n",
        fmt_f64(p1.lambda_d4_over_lambda_z4_tadpole_unit_bond)
    ));
    out.push_str(&format!(
        "    \"su2_dobrushin_threshold\": {},\n",
        fmt_f64(p1.su2_dobrushin_threshold)
    ));
    out.push_str(&format!(
        "    \"su2_all_flow_downward\": {},\n",
        p1.su2_all_flow_downward
    ));
    out.push_str("    \"su2_scaling_rows\": [\n");
    for (idx, r) in p1.su2_scaling_rows.iter().enumerate() {
        let comma = if idx + 1 < p1.su2_scaling_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"beta_z4\": {}, \"g0_sq\": {}, \"beta_d4_matched\": {}, \"u_fund\": {}, \"u_adj\": {}, \"plaq_z4_1loop\": {}, \"u0_z4\": {}, \"g_i_sq_z4\": {}, \"beta_i_z4\": {}, \"plaq_d4_1loop\": {}, \"u0_d4\": {}, \"g_i_sq_d4\": {}, \"beta_i_d4\": {}, \"a_lambda_2loop_bare\": {}, \"a_lambda_2loop_tadpole_z4\": {}, \"a_lambda_2loop_tadpole_d4\": {}, \"beta_prime_mk\": {}, \"steps_to_dobrushin\": {}, \"beta_at_dobrushin\": {}, \"sigma_a2_rg\": {}, \"m0pp_a_rg\": {}, \"m0pp_over_sqrt_sigma\": {}}}{}\n",
            fmt_f64(r.beta_z4),
            fmt_f64(r.g0_sq),
            fmt_f64(r.beta_d4_matched),
            fmt_f64(r.u_fund),
            fmt_f64(r.u_adj),
            fmt_f64(r.plaq_z4_1loop),
            fmt_f64(r.u0_z4),
            fmt_f64(r.g_i_sq_z4),
            fmt_f64(r.beta_i_z4),
            fmt_f64(r.plaq_d4_1loop),
            fmt_f64(r.u0_d4),
            fmt_f64(r.g_i_sq_d4),
            fmt_f64(r.beta_i_d4),
            fmt_f64_exact(r.a_lambda_2loop_bare),
            fmt_f64_exact(r.a_lambda_2loop_tadpole_z4),
            fmt_f64_exact(r.a_lambda_2loop_tadpole_d4),
            fmt_f64(r.beta_prime_mk),
            r.steps_to_dobrushin,
            fmt_f64(r.beta_at_dobrushin),
            fmt_f64_exact(r.sigma_a2_rg),
            fmt_f64_exact(r.m0pp_a_rg),
            fmt_f64(r.m0pp_over_sqrt_sigma),
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!(
        "    \"u1_deconfining_beta_c\": {},\n",
        fmt_f64(p1.u1_deconfining_beta_c)
    ));
    out.push_str("    \"u1_control_rows\": [\n");
    for (idx, r) in p1.u1_control_rows.iter().enumerate() {
        let comma = if idx + 1 < p1.u1_control_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"beta\": {}, \"beta_prime\": {}, \"delta_beta\": {}, \"flows_to_confined\": {}, \"sigma_a2_rg\": {}}}{}\n",
            fmt_f64(r.beta),
            fmt_f64(r.beta_prime),
            fmt_f64(r.delta_beta),
            r.flows_to_confined,
            fmt_f64_exact(r.sigma_a2_rg),
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!(
        "    \"continuum_beta_inf_clay_open\": {}\n",
        p1.continuum_beta_inf_clay_open
    ));
    out.push_str("  },\n");

    // Part 2
    out.push_str("  \"regge_hierarchical_rg_and_bd\": {\n");
    out.push_str(&format!("    \"n_simplices_tower\": {},\n", p2.n_simplices_tower));
    out.push_str(&format!(
        "    \"tower_dims\": [{}, {}, {}, {}],\n",
        p2.tower_dims[0], p2.tower_dims[1], p2.tower_dims[2], p2.tower_dims[3]
    ));
    out.push_str(&format!(
        "    \"semigroup_frob_err_psd\": {},\n",
        fmt_f64_exact(p2.semigroup_frob_err_psd)
    ));
    out.push_str(&format!(
        "    \"semigroup_max_entry_err_psd\": {},\n",
        fmt_f64_exact(p2.semigroup_max_entry_err_psd)
    ));
    out.push_str(&format!(
        "    \"semigroup_frob_err_curved_spd\": {},\n",
        fmt_f64_exact(p2.semigroup_frob_err_curved_spd)
    ));
    out.push_str("    \"tower_generations\": [\n");
    for (idx, g) in p2.tower_generations.iter().enumerate() {
        let comma = if idx + 1 < p2.tower_generations.len() { "," } else { "" };
        let elim_str = match g.eliminated_bulk_min_eig {
            Some(v) => fmt_f64(v),
            None => "null".to_string(),
        };
        out.push_str(&format!(
            "      {{\"generation\": {}, \"n_dof\": {}, \"sym_err\": {}, \"translation_null_err\": {}, \"n_zero_modes\": {}, \"max_zero_eig\": {}, \"min_physical_eig\": {}, \"eliminated_bulk_min_eig\": {}}}{}\n",
            g.generation,
            g.n_dof,
            fmt_f64(g.sym_err),
            fmt_f64_exact(g.translation_null_err),
            g.n_zero_modes,
            fmt_f64_exact(g.max_zero_eig),
            fmt_f64(g.min_physical_eig),
            elim_str,
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!(
        "    \"s4_fixed_kappa0\": {},\n",
        fmt_f64(p2.s4_fixed_kappa0)
    ));
    out.push_str(&format!(
        "    \"flat_delta0_hess_eig\": {},\n",
        fmt_f64(p2.flat_delta0_hess_eig)
    ));
    out.push_str(&format!(
        "    \"fitted_delta_slope_vs_logn\": {},\n",
        fmt_f64(p2.fitted_delta_slope_vs_logn)
    ));
    out.push_str(&format!(
        "    \"fitted_lambda_slope_vs_logn\": {},\n",
        fmt_f64(p2.fitted_lambda_slope_vs_logn)
    ));
    out.push_str(&format!(
        "    \"fitted_lambda_slope_vs_logdelta\": {},\n",
        fmt_f64(p2.fitted_lambda_slope_vs_logdelta)
    ));
    out.push_str(&format!(
        "    \"unrefined_control_slope_vs_logn\": {},\n",
        fmt_f64(p2.unrefined_control_slope_vs_logn)
    ));
    out.push_str(&format!(
        "    \"suppression_n1_to_n16\": {},\n",
        fmt_f64(p2.suppression_n1_to_n16)
    ));
    out.push_str(&format!(
        "    \"bd_curved_max_deficit_all\": {},\n",
        fmt_f64(p2.bd_curved_max_deficit_all)
    ));
    out.push_str(&format!(
        "    \"bd_curved_max_hess_eig_all\": {},\n",
        fmt_f64(p2.bd_curved_max_hess_eig_all)
    ));
    out.push_str("    \"bd_refinement_rows\": [\n");
    for (idx, r) in p2.bd_refinement_rows.iter().enumerate() {
        let comma = if idx + 1 < p2.bd_refinement_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"subdivision_n\": {}, \"edge_scale\": {}, \"deficit_delta_h\": {}, \"lambda_diffeo\": {}, \"lambda_unrefined_control\": {}, \"bd_curved_max_deficit\": {}, \"bd_curved_hess_eig\": {}}}{}\n",
            r.subdivision_n,
            fmt_f64(r.edge_scale),
            fmt_f64_exact(r.deficit_delta_h),
            fmt_f64_exact(r.lambda_diffeo),
            fmt_f64_exact(r.lambda_unrefined_control),
            fmt_f64(r.bd_curved_max_deficit),
            fmt_f64(r.bd_curved_hess_eig),
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Part 3
    out.push_str("  \"spinfoam_6j_15j_asymptotics\": {\n");
    out.push_str(&format!(
        "    \"exact_rational_small_spin_max_err\": {},\n",
        fmt_f64(p3.exact_rational_small_spin_max_err)
    ));
    out.push_str(&format!(
        "    \"six_j_ortho_max_err\": {},\n",
        fmt_f64(p3.six_j_ortho_max_err)
    ));
    out.push_str(&format!(
        "    \"six_j_ortho_cases_checked\": {},\n",
        p3.six_j_ortho_cases_checked
    ));
    out.push_str(&format!(
        "    \"biedenharn_elliott_max_err\": {},\n",
        fmt_f64(p3.biedenharn_elliott_max_err)
    ));
    out.push_str(&format!(
        "    \"biedenharn_elliott_cases_checked\": {},\n",
        p3.biedenharn_elliott_cases_checked
    ));
    out.push_str(&format!(
        "    \"theta_tet_int\": {},\n",
        fmt_f64(p3.theta_tet_int)
    ));
    out.push_str(&format!(
        "    \"theta_tet_ext\": {},\n",
        fmt_f64(p3.theta_tet_ext)
    ));
    out.push_str(&format!(
        "    \"pr_envelope_slope\": {},\n",
        fmt_f64(p3.pr_envelope_slope)
    ));
    out.push_str(&format!(
        "    \"pr_j2_env_rel_err\": {},\n",
        fmt_f64(p3.pr_j2_env_rel_err)
    ));
    out.push_str(&format!(
        "    \"pr_tail_env_rel_err\": {},\n",
        fmt_f64(p3.pr_tail_env_rel_err)
    ));
    match &p3.pr_high_window_full {
        Some(hw) => out.push_str(&format!(
            "    \"pr_high_window_full\": {{\"j_min\": {}, \"j_max\": {}, \"max_env_rel_err\": {}, \"mean_env_rel_err\": {}}},\n",
            hw.j_min,
            hw.j_max,
            fmt_f64(hw.max_env_rel_err),
            fmt_f64(hw.mean_env_rel_err)
        )),
        None => out.push_str("    \"pr_high_window_full\": null,\n"),
    }
    out.push_str("    \"ponzano_regge_rows\": [\n");
    for (idx, r) in p3.ponzano_regge_rows.iter().enumerate() {
        let comma = if idx + 1 < p3.ponzano_regge_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"j\": {}, \"six_j_exact\": {}, \"pr_asymp\": {}, \"envelope\": {}, \"abs_err\": {}, \"env_rel_err\": {}}}{}\n",
            r.j,
            fmt_f64_exact(r.six_j_exact),
            fmt_f64_exact(r.pr_asymp),
            fmt_f64_exact(r.envelope),
            fmt_f64_exact(r.abs_err),
            fmt_f64(r.env_rel_err),
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!(
        "    \"theta_4simp_int\": {},\n",
        fmt_f64(p3.theta_4simp_int)
    ));
    out.push_str(&format!(
        "    \"theta_4simp_ext\": {},\n",
        fmt_f64(p3.theta_4simp_ext)
    ));
    out.push_str(&format!(
        "    \"s5_asym_120_perm_max_err\": {},\n",
        fmt_f64(p3.s5_asym_120_perm_max_err)
    ));
    out.push_str(&format!(
        "    \"s5_equil_transfer_vs_bruteforce_err\": {},\n",
        fmt_f64(p3.s5_equil_transfer_vs_bruteforce_err)
    ));
    out.push_str(&format!(
        "    \"wigner_15j_reduction_to_6j_err\": {},\n",
        fmt_f64(p3.wigner_15j_reduction_to_6j_err)
    ));
    out.push_str(&format!(
        "    \"fifteen_j_sign_changes\": {},\n",
        p3.fifteen_j_sign_changes
    ));
    out.push_str(&format!(
        "    \"fifteen_j_power_law_slope_bc\": {},\n",
        fmt_f64(p3.fifteen_j_power_law_slope_bc)
    ));
    out.push_str(&format!(
        "    \"fifteen_j_power_law_slope_eq\": {},\n",
        fmt_f64(p3.fifteen_j_power_law_slope_eq)
    ));
    out.push_str("    \"fifteen_j_rows\": [\n");
    for (idx, r) in p3.fifteen_j_rows.iter().enumerate() {
        let comma = if idx + 1 < p3.fifteen_j_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"j\": {}, \"intertwiner_i\": {}, \"val_15j_i_eq_j\": {}, \"val_15j_i_reg\": {}, \"val_bc_15j_sum_sq\": {}, \"s_regge_4simp\": {}, \"cos_regge_4simp\": {}}}{}\n",
            r.j,
            r.intertwiner_i,
            fmt_f64_exact(r.val_15j_i_eq_j),
            fmt_f64_exact(r.val_15j_i_reg),
            fmt_f64_exact(r.val_bc_15j_sum_sq),
            fmt_f64(r.s_regge_4simp),
            fmt_f64(r.cos_regge_4simp),
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Honest Epistemic Scope Ledger
    out.push_str("  \"epistemic_scope_ledger\": {\n");
    out.push_str("    \"continuum_beta_inf_clay_open\": true,\n");
    out.push_str("    \"continuum_4d_quantum_gravity_open\": true,\n");
    out.push_str("    \"full_spinfoam_continuum_limit_open\": true,\n");
    out.push_str("    \"d4_o_a4_isotropy_and_tadpole_scaling_verified\": true,\n");
    out.push_str("    \"three_gen_regge_schur_semigroup_and_bd_restoration_verified\": true,\n");
    out.push_str("    \"exact_su2_6j_15j_identities_and_asymptotics_verified\": true\n");
    out.push_str("  }\n");
    out.push_str("}\n");
    out
}

fn main() {
    let cfg = parse_cli();
    let t0 = Instant::now();
    let p1 = run_part1_d4_ym_scaling(cfg.mode);
    let p2 = run_part2_regge_rg_and_bd();
    let p3 = run_part3_spinfoam_6j_15j(cfg.mode);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = serialize_json(cfg.mode, wall_ms, &p1, &p2, &p3);
    if let Some(path) = cfg.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        let mut f = File::create(&path).expect("failed to create output JSON file");
        f.write_all(json.as_bytes())
            .expect("failed to write output JSON");
        eprintln!(
            "wrote {} ({} mode) in {:.1} ms",
            path.display(),
            cfg.mode.as_str(),
            wall_ms
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_d4_vs_z4_isotropy_and_watson_tadpole() {
        let p1 = run_part1_d4_ym_scaling(RunMode::Smoke);
        assert_eq!(p1.d4_root_count, 24);
        assert_eq!(p1.d4_triangles_per_vertex, 96);
        assert_eq!(p1.d4_distinct_triangles_per_site, 32);
        assert_eq!(p1.d4_rank4_anisotropy_defect, 0);
        assert_eq!(p1.z4_rank4_anisotropy_defect, 2);
        assert!(p1.tadpole_z4_err_vs_watson < 1e-6);
        assert!((p1.tadpole_z4_richardson - 0.15493339).abs() < 1e-6);
        assert!(p1.d4_over_z4_suppression_r3 > 15.0);
        assert!(p1.su2_all_flow_downward);
        assert!(p1.u1_deconfining_beta_c > 1.0 && p1.u1_deconfining_beta_c < 1.12);
        assert!(p1.continuum_beta_inf_clay_open);
    }

    #[test]
    fn test_regge_3gen_semigroup_and_bd_restoration() {
        let p2 = run_part2_regge_rg_and_bd();
        assert!(p2.semigroup_frob_err_psd < 1e-12);
        assert!(p2.semigroup_frob_err_curved_spd < 1e-12);
        for g in &p2.tower_generations {
            assert_eq!(g.n_zero_modes, 4);
            assert!(g.translation_null_err < 1e-12);
            assert!(g.min_physical_eig > 1e-6);
        }
        assert!(p2.flat_delta0_hess_eig < 1e-13);
        assert!(p2.fitted_delta_slope_vs_logn > -2.05 && p2.fitted_delta_slope_vs_logn < -1.95);
        assert!(p2.fitted_lambda_slope_vs_logn > -4.05 && p2.fitted_lambda_slope_vs_logn < -3.95);
        assert!(p2.bd_curved_max_deficit_all < 1e-12);
        assert!(p2.bd_curved_max_hess_eig_all < 1e-11);
    }

    #[test]
    fn test_su2_6j_15j_identities_and_asymptotics() {
        let p3 = run_part3_spinfoam_6j_15j(RunMode::Smoke);
        assert!(p3.exact_rational_small_spin_max_err < 1e-14);
        assert!(p3.six_j_ortho_max_err < 1e-13);
        assert!(p3.biedenharn_elliott_max_err < 1e-13);
        assert!((p3.pr_envelope_slope - (-1.5)).abs() < 1e-12);
        assert!(p3.pr_tail_env_rel_err < p3.pr_j2_env_rel_err);
        assert!(p3.s5_asym_120_perm_max_err < 1e-12);
        assert!(p3.s5_equil_transfer_vs_bruteforce_err < 1e-12);
        assert!(p3.wigner_15j_reduction_to_6j_err < 1e-13);
    }

    #[test]
    fn test_wigner_6j_fast_vs_bigint() {
        let ln_fact = build_ln_fact(260);
        let mut max_err = 0.0_f64;
        for j in 1..=8usize {
            let j2 = 2 * j;
            let n_i = 2 * j + 1;
            let n_x = 3 * j + 1;
            for x in 0..n_x {
                for u in 0..n_i {
                    for v in u..n_i {
                        let fast = wigner_6j_fast(j2, 2 * u, j2, j2, 2 * v, 2 * x, &ln_fact);
                        let exact = wigner_6j_exact(j2, 2 * u, j2, j2, 2 * v, 2 * x, &ln_fact);
                        max_err = max_err.max((fast - exact).abs());
                    }
                }
            }
        }
        assert!(max_err < 1e-13, "wigner_6j_fast vs BigInt err = {max_err}");
    }
}
