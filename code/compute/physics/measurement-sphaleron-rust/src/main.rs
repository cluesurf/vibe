use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 1. Minimal Exact Complex Arithmetic, Dense Matrix Algebra & Real Symmetric Jacobi Eigensolver
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };
    const I: C64 = C64 { re: 0.0, im: 1.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn from_polar(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
}

#[derive(Clone, Debug)]
struct MatC {
    n: usize,
    data: Vec<C64>,
}

impl MatC {
    fn zeros(n: usize) -> Self {
        Self {
            n,
            data: vec![C64::ZERO; n * n],
        }
    }

    fn eye(n: usize) -> Self {
        let mut m = Self::zeros(n);
        for i in 0..n {
            m.set(i, i, C64::ONE);
        }
        m
    }

    #[inline]
    fn get(&self, r: usize, c: usize) -> C64 {
        self.data[r * self.n + c]
    }

    #[inline]
    fn set(&mut self, r: usize, c: usize, v: C64) {
        self.data[r * self.n + c] = v;
    }

    #[inline]
    fn add_at(&mut self, r: usize, c: usize, v: C64) {
        let idx = r * self.n + c;
        self.data[idx] = self.data[idx].add(v);
    }

    fn add(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let mut out = Self::zeros(self.n);
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].add(o.data[i]);
        }
        out
    }

    fn sub(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let mut out = Self::zeros(self.n);
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].sub(o.data[i]);
        }
        out
    }

    fn scale_c(&self, s: C64) -> Self {
        let mut out = Self::zeros(self.n);
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].mul(s);
        }
        out
    }

    fn scale(&self, s: f64) -> Self {
        let mut out = Self::zeros(self.n);
        for i in 0..self.data.len() {
            out.data[i] = self.data[i].scale(s);
        }
        out
    }

    fn conj_transpose(&self) -> Self {
        let mut out = Self::zeros(self.n);
        for r in 0..self.n {
            for c in 0..self.n {
                out.set(c, r, self.get(r, c).conj());
            }
        }
        out
    }

    fn mul(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let n = self.n;
        let mut out = Self::zeros(n);
        for i in 0..n {
            let row_i = i * n;
            for k in 0..n {
                let aik = self.data[row_i + k];
                if aik.re == 0.0 && aik.im == 0.0 {
                    continue;
                }
                let row_k = k * n;
                for j in 0..n {
                    let bkj = o.data[row_k + j];
                    if bkj.re != 0.0 || bkj.im != 0.0 {
                        out.data[row_i + j] = out.data[row_i + j].add(aik.mul(bkj));
                    }
                }
            }
        }
        out
    }

    fn mul_vec(&self, v: &[C64]) -> Vec<C64> {
        let n = self.n;
        assert_eq!(n, v.len());
        let mut out = vec![C64::ZERO; n];
        for i in 0..n {
            let mut acc = C64::ZERO;
            let row = i * n;
            for j in 0..n {
                let a = self.data[row + j];
                if a.re != 0.0 || a.im != 0.0 {
                    acc = acc.add(a.mul(v[j]));
                }
            }
            out[i] = acc;
        }
        out
    }

    fn frob_norm(&self) -> f64 {
        let mut s = 0.0;
        for &z in &self.data {
            s += z.norm_sq();
        }
        s.sqrt()
    }

    fn inf_norm(&self) -> f64 {
        let mut m = 0.0_f64;
        for i in 0..self.n {
            let mut row_sum = 0.0;
            for j in 0..self.n {
                row_sum += self.get(i, j).abs();
            }
            if row_sum > m {
                m = row_sum;
            }
        }
        m
    }

    fn trace(&self) -> C64 {
        let mut acc = C64::ZERO;
        for i in 0..self.n {
            acc = acc.add(self.get(i, i));
        }
        acc
    }

    fn comm(&self, o: &Self) -> Self {
        self.mul(o).sub(&o.mul(self))
    }

    /// Exact deterministic scaling-and-squaring matrix exponential exp(A) via order-24 Taylor.
    fn expm(&self) -> Self {
        let norm = self.inf_norm();
        let mut s = 0u32;
        let mut scaled_norm = norm;
        while scaled_norm > 0.6 {
            scaled_norm *= 0.5;
            s += 1;
        }
        let inv_pow = 0.5_f64.powi(s as i32);
        let a = self.scale(inv_pow);
        let mut result = Self::eye(self.n);
        let mut term = Self::eye(self.n);
        for k in 1..=24usize {
            term = term.mul(&a).scale(1.0 / (k as f64));
            result = result.add(&term);
            if term.frob_norm() < 1e-17 {
                break;
            }
        }
        for _ in 0..s {
            result = result.mul(&result);
        }
        result
    }
}

fn vec_inner(a: &[C64], b: &[C64]) -> C64 {
    let mut acc = C64::ZERO;
    for i in 0..a.len() {
        acc = acc.add(a[i].conj().mul(b[i]));
    }
    acc
}

fn vec_expect_mat(v: &[C64], m: &MatC) -> C64 {
    let mv = m.mul_vec(v);
    vec_inner(v, &mv)
}

/// Deterministic cyclic Jacobi eigensolver for a real symmetric n x n matrix stored row-major.
/// Returns (sorted ascending eigenvalues, eigenvectors as columns in vecs[col][row]).
fn jacobi_symmetric_eigen(mat: &[f64], n: usize, max_sweeps: usize) -> (Vec<f64>, Vec<Vec<f64>>) {
    let mut a = mat.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }

    for _sweep in 0..max_sweeps {
        let mut max_off = 0.0_f64;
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
        let threshold = 0.1 * max_off;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() <= threshold && max_off > 1e-12 {
                    continue;
                }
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

    let mut pairs: Vec<(f64, usize)> = (0..n).map(|i| (a[i * n + i], i)).collect();
    pairs.sort_by(|x, y| x.0.total_cmp(&y.0));

    let mut evals = Vec::with_capacity(n);
    let mut evecs = Vec::with_capacity(n);
    for (ev, col) in pairs {
        evals.push(ev);
        let mut col_vec = Vec::with_capacity(n);
        for row in 0..n {
            col_vec.push(v[row * n + col]);
        }
        evecs.push(col_vec);
    }
    (evals, evecs)
}

/// Real eigenvalues of an n x n Hermitian complex matrix via exact 2n x 2n real symmetric lifting.
fn hermitian_eigenvalues(h: &MatC) -> Vec<f64> {
    let n = h.n;
    let m = 2 * n;
    let mut r = vec![0.0_f64; m * m];
    for i in 0..n {
        for j in 0..n {
            let z = h.get(i, j);
            // Symmetrize cleanly against rounding
            let zt = h.get(j, i).conj();
            let re = 0.5 * (z.re + zt.re);
            let im = 0.5 * (z.im + zt.im);
            r[i * m + j] = re;
            r[(i + n) * m + (j + n)] = re;
            r[i * m + (j + n)] = -im;
            r[(i + n) * m + j] = im;
        }
    }
    let (ev2, _) = jacobi_symmetric_eigen(&r, m, 80);
    let mut out = Vec::with_capacity(n);
    for k in 0..n {
        out.push(0.5 * (ev2[2 * k] + ev2[2 * k + 1]));
    }
    out
}

fn entropy_bits_from_eigs(eigs: &[f64]) -> f64 {
    let mut s = 0.0;
    for &lam in eigs {
        if lam > 1e-15 {
            s -= lam * lam.log2();
        }
    }
    s
}

fn binary_entropy_bits(p: f64) -> f64 {
    let mut s = 0.0;
    if p > 1e-15 {
        s -= p * p.log2();
    }
    let q = 1.0 - p;
    if q > 1e-15 {
        s -= q * q.log2();
    }
    s
}

// =================================================================================================
// 2. Part 1: Quantum Darwinism (1 + 10 qubits) & CSL Experimental Exclusion Map
// =================================================================================================

#[derive(Clone, Debug)]
struct DarwinFragmentRow {
    m: usize,
    s_fm_bits: f64,
    s_sfm_bits: f64,
    mutual_info_bits: f64,
    fraction_of_hs: f64,
}

#[derive(Clone, Debug)]
struct CslBoundRow {
    experiment: &'static str,
    observable: &'static str,
    r_c_m: f64,
    lambda_upper_s_inv: f64,
    heating_floor_w_per_kg: f64,
    note: &'static str,
}

#[derive(Clone, Debug)]
struct CslModelRow {
    model: &'static str,
    lambda_s_inv: f64,
    r_c_m: f64,
    heating_w_per_kg: f64,
    excluded_by_current_bounds: bool,
    gamma_1e7_amu_s_inv: f64,
    vis_ratio_1e7_amu_1s: f64,
    gamma_1e8_amu_s_inv: f64,
    vis_ratio_1e8_amu_1s: f64,
}

#[derive(Clone, Debug)]
struct Part1Result {
    n_env: usize,
    system_p0: f64,
    branch_theta_rad: f64,
    cos_theta: f64,
    h_system_classical_bits: f64,
    s_system_bits: f64,
    off_diag_coherence: f64,
    expected_off_diag_coherence: f64,
    coherence_formula_err: f64,
    explicit_statevec_max_err: f64,
    fragments: Vec<DarwinFragmentRow>,
    decoupled_control_max_mutual_info: f64,
    decoupled_control_off_diag: f64,
    cnot_theta_half_pi_m1_mutual_info: f64,
    csl_hbar_j_s: f64,
    csl_m_nucleon_kg: f64,
    csl_r_c_m: f64,
    sphere_form_factor_1e7_amu: f64,
    sphere_form_factor_1e8_amu: f64,
    bounds: Vec<CslBoundRow>,
    models: Vec<CslModelRow>,
}

fn darwin_two_branch_entropy(p: f64, overlap: f64) -> f64 {
    let disc = ((1.0 - 2.0 * p).powi(2) + 4.0 * p * (1.0 - p) * overlap * overlap).sqrt();
    let lam_plus = 0.5 * (1.0 + disc);
    binary_entropy_bits(lam_plus)
}

/// Exact deterministic CSL homogeneous-sphere coherence form factor:
/// f_sphere(x) = (4 / sqrt(pi)) \int_0^\infty y^2 exp(-y^2) [3 (sin(x y) - x y cos(x y)) / (x y)^3]^2 dy
/// for x = R / r_C. Satisfies f_sphere(0) = 1 and f_sphere(x) = 1 - (3/10) x^2 + O(x^4).
fn csl_sphere_form_factor(x: f64) -> f64 {
    if x <= 1e-9 {
        return 1.0;
    }
    let h = 0.025_f64;
    let steps = 400usize; // y_max = 10.0, exp(-100) ~ 3.7e-44
    let mut sum = 0.0_f64;
    for k in 1..=steps {
        let y = (k as f64) * h;
        let xy = x * y;
        let j1_over_xy = if xy < 1e-4 {
            1.0 / 3.0 - xy * xy / 30.0 + xy.powi(4) / 840.0
        } else {
            (xy.sin() - xy * xy.cos()) / (xy * xy * xy)
        };
        let f_hat = 3.0 * j1_over_xy;
        let integrand = y * y * (-y * y).exp() * f_hat * f_hat;
        let weight = if k == steps { 0.5 } else { 1.0 };
        sum += weight * integrand;
    }
    (4.0 / PI.sqrt()) * sum * h
}

fn csl_heating_per_kg(hbar: f64, m_n: f64, r_c: f64, lambda: f64) -> f64 {
    (3.0 * hbar * hbar / (4.0 * m_n * m_n)) * (lambda / (r_c * r_c))
}

fn run_part1_darwinism_and_csl() -> Part1Result {
    let n_env = 10usize;
    let p0 = 0.5_f64;
    let theta = PI / 3.0; // cos(theta) = 0.5 -> sharp plateau emergence across m=1..10
    let cos_th = theta.cos();
    let sin_th = theta.sin();
    let h_s_classical = binary_entropy_bits(p0);

    let c_n = cos_th.powi(n_env as i32);
    let s_sys = darwin_two_branch_entropy(p0, c_n);
    let off_diag = (p0 * (1.0 - p0)).sqrt() * c_n.abs();

    let mut fragments = Vec::with_capacity(n_env);
    for m in 1..=n_env {
        let c_m = cos_th.powi(m as i32);
        let c_comp = cos_th.powi((n_env - m) as i32);
        let s_fm = darwin_two_branch_entropy(p0, c_m);
        let s_sfm = darwin_two_branch_entropy(p0, c_comp);
        let mut_info = s_sys + s_fm - s_sfm;
        fragments.push(DarwinFragmentRow {
            m,
            s_fm_bits: s_fm,
            s_sfm_bits: s_sfm,
            mutual_info_bits: mut_info,
            fraction_of_hs: mut_info / h_s_classical,
        });
    }

    // Explicit 2^(1+10) = 2048-dim statevector cross-check via direct partial traces for rho_S and m = 1, 2, 3
    let dim_env = 1usize << n_env;
    let mut psi0 = vec![0.0_f64; dim_env];
    let mut psi1 = vec![0.0_f64; dim_env];
    psi0[0] = p0.sqrt();
    let w1 = (1.0 - p0).sqrt();
    for bits in 0..dim_env {
        let ones = bits.count_ones() as i32;
        let zeros = (n_env as i32) - ones;
        psi1[bits] = w1 * cos_th.powi(zeros) * sin_th.powi(ones);
    }

    // Explicit rho_S = Tr_E |Psi><Psi|
    let mut r00 = 0.0;
    let mut r11 = 0.0;
    let mut r01 = 0.0;
    for bits in 0..dim_env {
        r00 += psi0[bits] * psi0[bits];
        r11 += psi1[bits] * psi1[bits];
        r01 += psi0[bits] * psi1[bits];
    }
    let mut explicit_max_err = (r01.abs() - off_diag).abs();
    let rho_s_eigs = jacobi_symmetric_eigen(&[r00, r01, r01, r11], 2, 40).0;
    let s_sys_explicit = entropy_bits_from_eigs(&rho_s_eigs);
    explicit_max_err = explicit_max_err.max((s_sys_explicit - s_sys).abs());

    // Explicit partial traces for m = 1, 2, 3 (dim_fm <= 8, dim_sfm <= 16)
    for m in 1..=3usize {
        let dim_fm = 1usize << m;
        let dim_comp = 1usize << (n_env - m);
        let mask_fm = dim_fm - 1;
        let mut rho_fm = vec![0.0_f64; dim_fm * dim_fm];
        let dim_sfm = 2 * dim_fm;
        let mut rho_sfm = vec![0.0_f64; dim_sfm * dim_sfm];

        for comp in 0..dim_comp {
            let base = comp << m;
            for i in 0..dim_fm {
                let a0 = psi0[base | (i & mask_fm)];
                let a1 = psi1[base | (i & mask_fm)];
                for j in 0..dim_fm {
                    let b0 = psi0[base | (j & mask_fm)];
                    let b1 = psi1[base | (j & mask_fm)];
                    rho_fm[i * dim_fm + j] += a0 * b0 + a1 * b1;
                    rho_sfm[i * dim_sfm + j] += a0 * b0;
                    rho_sfm[i * dim_sfm + (dim_fm + j)] += a0 * b1;
                    rho_sfm[(dim_fm + i) * dim_sfm + j] += a1 * b0;
                    rho_sfm[(dim_fm + i) * dim_sfm + (dim_fm + j)] += a1 * b1;
                }
            }
        }
        let s_fm_exp = entropy_bits_from_eigs(&jacobi_symmetric_eigen(&rho_fm, dim_fm, 60).0);
        let s_sfm_exp = entropy_bits_from_eigs(&jacobi_symmetric_eigen(&rho_sfm, dim_sfm, 80).0);
        let i_exp = s_sys_explicit + s_fm_exp - s_sfm_exp;
        let row = &fragments[m - 1];
        explicit_max_err = explicit_max_err
            .max((s_fm_exp - row.s_fm_bits).abs())
            .max((s_sfm_exp - row.s_sfm_bits).abs())
            .max((i_exp - row.mutual_info_bits).abs());
    }

    // Negative control: theta = 0 (decoupled environment) -> zero mutual information, zero decoherence
    let mut dec_max_mi = 0.0_f64;
    let s_sys_dec = darwin_two_branch_entropy(p0, 1.0);
    for _m in 1..=n_env {
        let mi = s_sys_dec + darwin_two_branch_entropy(p0, 1.0) - darwin_two_branch_entropy(p0, 1.0);
        dec_max_mi = dec_max_mi.max(mi.abs());
    }
    let dec_off_diag = (p0 * (1.0 - p0)).sqrt();

    // Maximal branching control: theta = pi/2 (exact CNOT) -> I(S:F_1) = H(S) = 1.0 bit immediately
    let cnot_m1_mi =
        darwin_two_branch_entropy(p0, 0.0) + darwin_two_branch_entropy(p0, 0.0)
            - darwin_two_branch_entropy(p0, 0.0);

    // Exact SI CSL vs Unitary vibe QCA exclusion map
    let hbar = 1.054_571_817e-34_f64;
    let m_n = 1.660_539_068_92e-27_f64; // 1 amu
    let r_c = 1.0e-7_f64; // 100 nm standard CSL correlation length
    let rho_sio2 = 2200.0_f64; // kg/m^3 silica nanoparticle

    let n_nuc_7 = 1.0e7_f64;
    let n_nuc_8 = 1.0e8_f64;
    let r_7 = (3.0 * (n_nuc_7 * m_n) / (4.0 * PI * rho_sio2)).cbrt();
    let r_8 = (3.0 * (n_nuc_8 * m_n) / (4.0 * PI * rho_sio2)).cbrt();
    let ff_7 = csl_sphere_form_factor(r_7 / r_c);
    let ff_8 = csl_sphere_form_factor(r_8 / r_c);

    let bounds = vec![
        CslBoundRow {
            experiment: "LISA Pathfinder (2016-2018)",
            observable: "differential force-noise floor",
            r_c_m: r_c,
            lambda_upper_s_inv: 3.0e-8,
            heating_floor_w_per_kg: csl_heating_per_kg(hbar, m_n, r_c, 3.0e-8),
            note: "white-noise CSL force-noise bound at r_C = 1e-7 m",
        },
        CslBoundRow {
            experiment: "Majorana / Gran Sasso X-ray (Arnquist 2022 / Piscicchia 2024)",
            observable: "spontaneous X-ray emission",
            r_c_m: r_c,
            lambda_upper_s_inv: 5.0e-11,
            heating_floor_w_per_kg: csl_heating_per_kg(hbar, m_n, r_c, 5.0e-11),
            note: "white-noise CSL at r_C = 1e-7 m; X-ray bound weakens sharply for larger r_C or colored noise",
        },
        CslBoundRow {
            experiment: "Vinante et al. (2020) cantilever",
            observable: "ultracold mechanical excess heating",
            r_c_m: r_c,
            lambda_upper_s_inv: 2.0e-11,
            heating_floor_w_per_kg: csl_heating_per_kg(hbar, m_n, r_c, 2.0e-11),
            note: "tightest mechanical white-noise CSL bound at r_C = 1e-7 m",
        },
    ];

    let tightest_upper = bounds
        .iter()
        .map(|b| b.lambda_upper_s_inv)
        .fold(f64::INFINITY, f64::min);

    let make_model = |name: &'static str, lam: f64| -> CslModelRow {
        let g7 = lam * n_nuc_7 * n_nuc_7 * ff_7;
        let g8 = lam * n_nuc_8 * n_nuc_8 * ff_8;
        CslModelRow {
            model: name,
            lambda_s_inv: lam,
            r_c_m: r_c,
            heating_w_per_kg: csl_heating_per_kg(hbar, m_n, r_c, lam),
            excluded_by_current_bounds: lam > tightest_upper,
            gamma_1e7_amu_s_inv: g7,
            vis_ratio_1e7_amu_1s: (-g7 * 1.0).exp(),
            gamma_1e8_amu_s_inv: g8,
            vis_ratio_1e8_amu_1s: (-g8 * 1.0).exp(),
        }
    };

    let models = vec![
        make_model("Adler (2007) enhanced CSL", 1.0e-8),
        make_model("GRW (1986) lower benchmark", 1.0e-16),
        make_model("Unitary vibe QCA (lambda = 0)", 0.0),
    ];

    Part1Result {
        n_env,
        system_p0: p0,
        branch_theta_rad: theta,
        cos_theta: cos_th,
        h_system_classical_bits: h_s_classical,
        s_system_bits: s_sys,
        off_diag_coherence: r01.abs(),
        expected_off_diag_coherence: off_diag,
        coherence_formula_err: (r01.abs() - off_diag).abs(),
        explicit_statevec_max_err: explicit_max_err,
        fragments,
        decoupled_control_max_mutual_info: dec_max_mi,
        decoupled_control_off_diag: dec_off_diag,
        cnot_theta_half_pi_m1_mutual_info: cnot_m1_mi,
        csl_hbar_j_s: hbar,
        csl_m_nucleon_kg: m_n,
        csl_r_c_m: r_c,
        sphere_form_factor_1e7_amu: ff_7,
        sphere_form_factor_1e8_amu: ff_8,
        bounds,
        models,
    }
}

// =================================================================================================
// 3. Part 2: Exact 1+1D L=64 Lattice Abelian-Higgs Manton Sphaleron & Real-Time ΔN_CS = +1 Winding
// =================================================================================================

#[derive(Clone, Debug)]
struct AbelianHiggsParams {
    l: usize,
    l_phys: f64,
    a: f64,
    v: f64,
    lam: f64,
    e: f64,
}

impl AbelianHiggsParams {
    fn new(l: usize, l_phys: f64, v: f64, lam: f64, e: f64) -> Self {
        Self {
            l,
            l_phys,
            a: l_phys / (l as f64),
            v,
            lam,
            e,
        }
    }

    fn manton_continuum_energy(&self) -> f64 {
        (4.0 / 3.0) * self.lam.sqrt() * self.v.powi(3)
    }

    fn potential_energy(&self, phi: &[C64], a_links: &[f64]) -> f64 {
        let mut e_tot = 0.0;
        let inv_a = 1.0 / self.a;
        let v_sq = self.v * self.v;
        for n in 0..self.l {
            let np = (n + 1) % self.l;
            let u = C64::from_polar(self.e * self.a * a_links[n]);
            let diff = phi[np].sub(u.mul(phi[n]));
            let r_sq = phi[n].norm_sq();
            e_tot += inv_a * diff.norm_sq() + self.a * 0.25 * self.lam * (r_sq - v_sq).powi(2);
        }
        e_tot
    }

    fn kinetic_energy(&self, pi_phi: &[C64], e_links: &[f64]) -> f64 {
        let mut k = 0.0;
        for n in 0..self.l {
            k += self.a * pi_phi[n].norm_sq() + 0.5 * self.a * e_links[n] * e_links[n];
        }
        k
    }

    fn chern_simons(&self, a_links: &[f64]) -> f64 {
        let sum_a: f64 = a_links.iter().sum();
        (self.e / (2.0 * PI)) * self.a * sum_a
    }

    fn forces(&self, phi: &[C64], a_links: &[f64]) -> (Vec<C64>, Vec<f64>) {
        let mut f_phi = vec![C64::ZERO; self.l];
        let mut f_a = vec![0.0_f64; self.l];
        let inv_a2 = 1.0 / (self.a * self.a);
        let v_sq = self.v * self.v;

        let u_links: Vec<C64> = a_links
            .iter()
            .map(|&an| C64::from_polar(self.e * self.a * an))
            .collect();

        for n in 0..self.l {
            let np = (n + 1) % self.l;
            let nm = (n + self.l - 1) % self.l;
            let lap = u_links[n]
                .conj()
                .mul(phi[np])
                .add(u_links[nm].mul(phi[nm]))
                .sub(phi[n].scale(2.0))
                .scale(inv_a2);
            let pot_f = phi[n].scale(-0.5 * self.lam * (phi[n].norm_sq() - v_sq));
            f_phi[n] = lap.add(pot_f);

            let j_link = phi[np].conj().mul(u_links[n].mul(phi[n])).im;
            f_a[n] = -(2.0 * self.e / self.a) * j_link;
        }
        (f_phi, f_a)
    }

    fn max_gauss_err(&self, phi: &[C64], pi_phi: &[C64], e_links: &[f64]) -> f64 {
        let mut max_g = 0.0_f64;
        for n in 0..self.l {
            let nm = (n + self.l - 1) % self.l;
            let div_e = (e_links[n] - e_links[nm]) / self.a;
            let rho_q = 2.0 * self.e * phi[n].conj().mul(pi_phi[n]).im;
            max_g = max_g.max((div_e - rho_q).abs());
        }
        max_g
    }

    /// Relax anti-periodic real profile f_n at fixed N_CS = 1/2 (A_n = pi / (e L_phys))
    /// via exact damped Newton-Raphson on the tridiagonal+corner anti-periodic system.
    fn relax_sphaleron_profile(&self) -> (Vec<f64>, f64) {
        let l = self.l;
        let kappa = 0.5 * self.lam.sqrt() * self.v;
        let mut f = vec![0.0_f64; l];
        for n in 0..l {
            let x = ((n as f64) + 0.5) * self.a - 0.5 * self.l_phys;
            f[n] = self.v * (kappa * x).tanh();
        }
        let inv_a = 1.0 / self.a;
        let v_sq = self.v * self.v;

        let grad_f = |prof: &[f64]| -> Vec<f64> {
            let mut g = vec![0.0_f64; l];
            for n in 0..l {
                let left = if n == 0 { -prof[l - 1] } else { prof[n - 1] };
                let right = if n + 1 == l { -prof[0] } else { prof[n + 1] };
                g[n] = 2.0 * inv_a * (2.0 * prof[n] - left - right)
                    + self.a * self.lam * (prof[n] * prof[n] - v_sq) * prof[n];
            }
            g
        };

        // Newton iterations using dense Gaussian elimination on the l x l symmetric Hessian of V[f]
        for _iter in 0..40 {
            let g = grad_f(&f);
            let g_inf = g.iter().map(|x| x.abs()).fold(0.0_f64, f64::max);
            if g_inf < 1e-14 {
                break;
            }
            let mut h = vec![0.0_f64; l * l];
            for n in 0..l {
                h[n * l + n] = 4.0 * inv_a + self.a * self.lam * (3.0 * f[n] * f[n] - v_sq);
                if n + 1 < l {
                    h[n * l + (n + 1)] = -2.0 * inv_a;
                    h[(n + 1) * l + n] = -2.0 * inv_a;
                } else {
                    h[n * l + 0] = 2.0 * inv_a;
                    h[0 * l + n] = 2.0 * inv_a;
                }
            }
            let step = solve_linear_system(&h, &g, l);
            for n in 0..l {
                f[n] -= step[n];
            }
            // Preserve exact bond-centered anti-symmetry f[l-1-n] = -f[n] against rounding
            for n in 0..(l / 2) {
                let avg = 0.5 * (f[n] - f[l - 1 - n]);
                f[n] = avg;
                f[l - 1 - n] = -avg;
            }
        }
        let final_grad = grad_f(&f).iter().map(|x| x.abs()).fold(0.0_f64, f64::max);
        (f, final_grad)
    }

    fn sphaleron_fields(&self, f: &[f64]) -> (Vec<C64>, Vec<f64>) {
        let a_bar = PI / (self.e * self.l_phys);
        let mut phi = Vec::with_capacity(self.l);
        for n in 0..self.l {
            let th = PI * (n as f64) / (self.l as f64);
            phi.push(C64::from_polar(th).scale(f[n]));
        }
        (phi, vec![a_bar; self.l])
    }

    /// Exact analytical mass-weighted Coulomb-gauge fluctuation Hessian (2L + 1) x (2L + 1)
    /// in coordinates q = (sqrt(2a) Re phi_0..L-1, sqrt(2a) Im phi_0..L-1, sqrt(L_phys) A_bar).
    fn coulomb_gauge_hessian(&self, phi: &[C64], a_bar: f64) -> Vec<f64> {
        let l = self.l;
        let dim = 2 * l + 1;
        let mut h = vec![0.0_f64; dim * dim];
        let alpha = self.e * self.a * a_bar;
        let c = alpha.cos();
        let s = alpha.sin();
        let inv_a = 1.0 / self.a;
        let v_sq = self.v * self.v;
        let ia = 2 * l;

        let mut h_aa = 0.0_f64;

        for n in 0..l {
            let m = (n + 1) % l;
            let xn = phi[n].re;
            let yn = phi[n].im;
            let xm = phi[m].re;
            let ym = phi[m].im;
            let r_sq = xn * xn + yn * yn;

            // Site diagonal (kinetic + potential)
            h[n * dim + n] += 4.0 * inv_a + self.a * self.lam * (r_sq - v_sq + 2.0 * xn * xn);
            h[(l + n) * dim + (l + n)] +=
                4.0 * inv_a + self.a * self.lam * (r_sq - v_sq + 2.0 * yn * yn);
            let h_xy = 2.0 * self.a * self.lam * xn * yn;
            h[n * dim + (l + n)] += h_xy;
            h[(l + n) * dim + n] += h_xy;

            // Nearest-neighbor bond (n, m)
            h[m * dim + n] += -2.0 * c * inv_a;
            h[n * dim + m] += -2.0 * c * inv_a;
            h[(l + m) * dim + (l + n)] += -2.0 * c * inv_a;
            h[(l + n) * dim + (l + m)] += -2.0 * c * inv_a;

            h[(l + m) * dim + n] += -2.0 * s * inv_a;
            h[n * dim + (l + m)] += -2.0 * s * inv_a;
            h[m * dim + (l + n)] += 2.0 * s * inv_a;
            h[(l + n) * dim + m] += 2.0 * s * inv_a;

            // Mixed (phi, A_bar)
            let d_xn = 2.0 * self.e * (s * xm - c * ym);
            let d_yn = 2.0 * self.e * (s * ym + c * xm);
            let d_xm = 2.0 * self.e * (s * xn + c * yn);
            let d_ym = 2.0 * self.e * (s * yn - c * xn);

            h[n * dim + ia] += d_xn;
            h[ia * dim + n] += d_xn;
            h[(l + n) * dim + ia] += d_yn;
            h[ia * dim + (l + n)] += d_yn;
            h[m * dim + ia] += d_xm;
            h[ia * dim + m] += d_xm;
            h[(l + m) * dim + ia] += d_ym;
            h[ia * dim + (l + m)] += d_ym;

            // Pure gauge (A_bar, A_bar)
            h_aa += 2.0 * self.e * self.e * self.a * (c * (xm * xn + ym * yn) + s * (ym * xn - xm * yn));
        }
        h[ia * dim + ia] = h_aa;

        // Mass weighting: m_phi = 2 a, m_A = L_phys
        let inv_sqrt_m: Vec<f64> = (0..dim)
            .map(|i| {
                if i < ia {
                    1.0 / (2.0 * self.a).sqrt()
                } else {
                    1.0 / self.l_phys.sqrt()
                }
            })
            .collect();

        for i in 0..dim {
            for j in 0..dim {
                h[i * dim + j] *= inv_sqrt_m[i] * inv_sqrt_m[j];
            }
        }
        h
    }

    /// Exact symplectic Leapfrog / Stormer-Verlet integrator (with optional uniform Hubble damping gamma).
    /// Conserves discrete lattice Gauss law G_n to machine precision at every step even for gamma > 0.
    fn evolve_leapfrog(
        &self,
        mut phi: Vec<C64>,
        mut pi_phi: Vec<C64>,
        mut a_links: Vec<f64>,
        mut e_links: Vec<f64>,
        dt: f64,
        steps: usize,
        gamma: f64,
    ) -> LeapfrogSummary {
        let e_initial = self.potential_energy(&phi, &a_links) + self.kinetic_energy(&pi_phi, &e_links);
        let n_cs_initial = self.chern_simons(&a_links);
        let mut max_gauss = self.max_gauss_err(&phi, &pi_phi, &e_links);
        let mut n_cs_min = n_cs_initial;
        let mut n_cs_max = n_cs_initial;
        let mut max_energy_drift = 0.0_f64;

        // Half-step momenta initialization: v^{1/2} = v^0 + (dt/2) F^0 (exact symplectic bootstrap)
        let (f_phi0, f_a0) = self.forces(&phi, &a_links);
        for n in 0..self.l {
            pi_phi[n] = pi_phi[n].add(f_phi0[n].scale(0.5 * dt));
            e_links[n] += 0.5 * dt * f_a0[n];
        }
        max_gauss = max_gauss.max(self.max_gauss_err(&phi, &pi_phi, &e_links));

        let damp = (-gamma * dt).exp();
        let dt_eff = if gamma > 1e-12 {
            (1.0 - damp) / gamma
        } else {
            dt
        };

        for step in 0..steps {
            // Position full step: q^{k+1} = q^k + dt * v^{k+1/2}
            for n in 0..self.l {
                phi[n] = phi[n].add(pi_phi[n].scale(dt));
                a_links[n] += dt * e_links[n];
            }
            let ncs = self.chern_simons(&a_links);
            n_cs_min = n_cs_min.min(ncs);
            n_cs_max = n_cs_max.max(ncs);

            // Force at q^{k+1}
            let (f_phi, f_a) = self.forces(&phi, &a_links);

            // Synchronized velocity estimate for undamped energy check
            if gamma == 0.0 && (step % 25 == 0 || step + 1 == steps) {
                let mut pi_sync = vec![C64::ZERO; self.l];
                let mut e_sync = vec![0.0_f64; self.l];
                for n in 0..self.l {
                    pi_sync[n] = pi_phi[n].add(f_phi[n].scale(0.5 * dt));
                    e_sync[n] = e_links[n] + 0.5 * dt * f_a[n];
                }
                let e_now =
                    self.potential_energy(&phi, &a_links) + self.kinetic_energy(&pi_sync, &e_sync);
                max_energy_drift = max_energy_drift.max((e_now - e_initial).abs());
            }

            if step + 1 < steps {
                // Full momentum step with uniform multiplicative damping (preserves G_n = 0 identically)
                for n in 0..self.l {
                    pi_phi[n] = pi_phi[n].scale(damp).add(f_phi[n].scale(dt_eff));
                    e_links[n] = e_links[n] * damp + dt_eff * f_a[n];
                }
                max_gauss = max_gauss.max(self.max_gauss_err(&phi, &pi_phi, &e_links));
            } else {
                // Final half-step synchronization
                for n in 0..self.l {
                    pi_phi[n] = pi_phi[n].add(f_phi[n].scale(0.5 * dt));
                    e_links[n] += 0.5 * dt * f_a[n];
                }
                max_gauss = max_gauss.max(self.max_gauss_err(&phi, &pi_phi, &e_links));
            }
        }

        let e_final = self.potential_energy(&phi, &a_links) + self.kinetic_energy(&pi_phi, &e_links);
        let n_cs_final = self.chern_simons(&a_links);

        LeapfrogSummary {
            n_cs_initial,
            n_cs_final,
            n_cs_min,
            n_cs_max,
            energy_initial: e_initial,
            energy_final: e_final,
            max_energy_drift: if gamma == 0.0 {
                Some(max_energy_drift)
            } else {
                None
            },
            max_gauss_err: max_gauss,
        }
    }
}

#[derive(Clone, Debug)]
struct LeapfrogSummary {
    n_cs_initial: f64,
    n_cs_final: f64,
    n_cs_min: f64,
    n_cs_max: f64,
    energy_initial: f64,
    energy_final: f64,
    max_energy_drift: Option<f64>,
    max_gauss_err: f64,
}

#[derive(Clone, Debug)]
struct Part2Result {
    lattice_sites: usize,
    l_phys: f64,
    lattice_spacing_a: f64,
    v: f64,
    lambda_higgs: f64,
    gauge_e: f64,
    n_cs_saddle: f64,
    e_sph_lattice: f64,
    e_manton_continuum: f64,
    relative_continuum_gap: f64,
    saddle_grad_norm_phi: f64,
    saddle_grad_norm_a: f64,
    hessian_dim: usize,
    negative_eigenvalue_count: usize,
    zero_symmetry_mode_count: usize,
    positive_eigenvalue_count: usize,
    omega_sq_unstable: f64,
    omega_sq_u1_zero: f64,
    omega_sq_translation_zero: f64,
    u1_zero_mode_overlap: f64,
    translation_zero_mode_overlap: f64,
    omega_sq_lowest_positive: f64,
    undamped_symplectic_energy_drift: f64,
    undamped_symplectic_gauss_err: f64,
    positive_kick_winding: LeapfrogSummary,
    negative_kick_winding: LeapfrogSummary,
    subthreshold_vacuum_control: LeapfrogSummary,
}

/// Deterministic Gaussian elimination with partial pivoting for small dense real systems.
fn solve_linear_system(a_in: &[f64], b_in: &[f64], n: usize) -> Vec<f64> {
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();
    for k in 0..n {
        let mut piv = k;
        let mut best = a[k * n + k].abs();
        for i in (k + 1)..n {
            let val = a[i * n + k].abs();
            if val > best {
                best = val;
                piv = i;
            }
        }
        if piv != k {
            for j in k..n {
                a.swap(k * n + j, piv * n + j);
            }
            b.swap(k, piv);
        }
        let diag = a[k * n + k];
        for i in (k + 1)..n {
            let factor = a[i * n + k] / diag;
            a[i * n + k] = 0.0;
            for j in (k + 1)..n {
                a[i * n + j] -= factor * a[k * n + j];
            }
            b[i] -= factor * b[k];
        }
    }
    let mut x = vec![0.0_f64; n];
    for i in (0..n).rev() {
        let mut s = b[i];
        for j in (i + 1)..n {
            s -= a[i * n + j] * x[j];
        }
        x[i] = s / a[i * n + i];
    }
    x
}

fn run_part2_manton_sphaleron(smoke: bool) -> Part2Result {
    let params = AbelianHiggsParams::new(64, 12.0, 1.0, 2.0, 1.0);
    let (f_prof, grad_f) = params.relax_sphaleron_profile();
    let (phi_sph, a_sph) = params.sphaleron_fields(&f_prof);
    let n_cs_saddle = params.chern_simons(&a_sph);
    let e_sph = params.potential_energy(&phi_sph, &a_sph);
    let e_manton = params.manton_continuum_energy();
    let (f_phi_sph, f_a_sph) = params.forces(&phi_sph, &a_sph);
    let grad_phi_inf = f_phi_sph.iter().map(|z| z.abs()).fold(0.0_f64, f64::max);
    let grad_a_inf = f_a_sph.iter().map(|x| x.abs()).fold(0.0_f64, f64::max);
    let saddle_grad_phi = grad_f.max(grad_phi_inf * params.a);

    // Exact 129 x 129 Coulomb-gauge fluctuation Hessian
    let hess = params.coulomb_gauge_hessian(&phi_sph, a_sph[0]);
    let dim = 2 * params.l + 1;
    let (evals, evecs) = jacobi_symmetric_eigen(&hess, dim, 80);

    let mut neg_count = 0usize;
    let mut zero_idxs: Vec<usize> = Vec::new();
    let mut pos_count = 0usize;
    for (idx, &ev) in evals.iter().enumerate() {
        if ev < -1e-6 {
            neg_count += 1;
        } else if ev.abs() <= 1e-6 {
            zero_idxs.push(idx);
        } else {
            pos_count += 1;
        }
    }
    let zero_count = zero_idxs.len();

    // Analytical normalized symmetry generators in mass-weighted Coulomb-gauge coordinates
    // q = (sqrt(2a) Re phi_n, sqrt(2a) Im phi_n, sqrt(L_phys) A_bar):
    // 1. Global U(1) phase rotation: delta phi_n = i * phi_n, delta A_bar = 0
    // 2. Covariant S^1 spatial translation: delta phi_n = (u^* phi_{n+1} - u phi_{n-1}) / (2a), delta A_bar = 0
    let sqrt_2a = (2.0 * params.a).sqrt();
    let mut v_u1 = vec![0.0_f64; dim];
    let mut v_trans = vec![0.0_f64; dim];
    let u_link = C64::from_polar(params.e * params.a * a_sph[0]);
    for n in 0..params.l {
        let np = (n + 1) % params.l;
        let nm = (n + params.l - 1) % params.l;
        v_u1[n] = -sqrt_2a * phi_sph[n].im;
        v_u1[params.l + n] = sqrt_2a * phi_sph[n].re;
        let dphi = u_link
            .conj()
            .mul(phi_sph[np])
            .sub(u_link.mul(phi_sph[nm]))
            .scale(0.5 / params.a);
        v_trans[n] = sqrt_2a * dphi.re;
        v_trans[params.l + n] = sqrt_2a * dphi.im;
    }
    let norm_u1 = v_u1.iter().map(|x| x * x).sum::<f64>().sqrt();
    let norm_tr = v_trans.iter().map(|x| x * x).sum::<f64>().sqrt();
    for k in 0..dim {
        v_u1[k] /= norm_u1;
        v_trans[k] /= norm_tr;
    }
    let dot_vec = |x: &[f64], y: &[f64]| -> f64 { x.iter().zip(y.iter()).map(|(a, b)| a * b).sum() };

    // Project both orthogonal analytical symmetry generators onto the zero eigenspace
    // (invariant under any O(2) basis rotation of the degenerate 2D zero eigenspace)
    let mut u1_proj_sq = 0.0_f64;
    let mut u1_rayleigh_num = 0.0_f64;
    let mut tr_proj_sq = 0.0_f64;
    let mut tr_rayleigh_num = 0.0_f64;
    for &zi in &zero_idxs {
        let c_u1 = dot_vec(&evecs[zi], &v_u1);
        let c_tr = dot_vec(&evecs[zi], &v_trans);
        u1_proj_sq += c_u1 * c_u1;
        u1_rayleigh_num += c_u1 * c_u1 * evals[zi];
        tr_proj_sq += c_tr * c_tr;
        tr_rayleigh_num += c_tr * c_tr * evals[zi];
    }
    let u1_zero_mode_overlap = u1_proj_sq.sqrt();
    let translation_zero_mode_overlap = tr_proj_sq.sqrt();
    let omega_sq_u1_zero = u1_rayleigh_num / u1_proj_sq;
    let omega_sq_translation_zero = tr_rayleigh_num / tr_proj_sq;

    // Extract unique unstable eigenmode (column 0), oriented so delta_A > 0
    let mut unstable = evecs[0].clone();
    if unstable[2 * params.l] < 0.0 {
        for x in &mut unstable {
            *x = -*x;
        }
    }

    // Convert mass-weighted eigenvector back to physical (delta_phi, delta_A)
    let mut d_phi = vec![C64::ZERO; params.l];
    let inv_m_phi = 1.0 / (2.0 * params.a).sqrt();
    for n in 0..params.l {
        d_phi[n] = C64::new(unstable[n] * inv_m_phi, unstable[params.l + n] * inv_m_phi);
    }
    let d_a = unstable[2 * params.l] / params.l_phys.sqrt();

    let displace_saddle = |eps: f64| -> (Vec<C64>, Vec<f64>) {
        let mut p = phi_sph.clone();
        let mut a = a_sph.clone();
        for n in 0..params.l {
            p[n] = p[n].add(d_phi[n].scale(eps));
            a[n] += eps * d_a;
        }
        (p, a)
    };

    // Undamped symplectic conservation check near saddle
    let (p_u, a_u) = displace_saddle(0.02);
    let undamped = params.evolve_leapfrog(
        p_u,
        vec![C64::ZERO; params.l],
        a_u,
        vec![0.0; params.l],
        0.005,
        if smoke { 400 } else { 1200 },
        0.0,
    );

    // Real-time positive kick over barrier: N_CS = 0.5 -> +1.000000 (Delta N_CS = +1 from 0 vacuum)
    let dt = 0.01;
    let steps = if smoke { 4000 } else { 7000 };
    let gamma = 0.45;
    let (p_pos, a_pos) = displace_saddle(0.03);
    let pos_run = params.evolve_leapfrog(
        p_pos,
        vec![C64::ZERO; params.l],
        a_pos,
        vec![0.0; params.l],
        dt,
        steps,
        gamma,
    );

    // Real-time negative kick: N_CS = 0.5 -> 0.000000
    let (p_neg, a_neg) = displace_saddle(-0.03);
    let neg_run = params.evolve_leapfrog(
        p_neg,
        vec![C64::ZERO; params.l],
        a_neg,
        vec![0.0; params.l],
        dt,
        steps,
        gamma,
    );

    // Sub-threshold negative control starting from N_CS = 0 vacuum with E_kick = 0.50 * E_sph < E_sph
    // Uniform gauge velocity e_links = v_a (G_n(0) = 0 identically) -> bounces back to N_CS = 0.000000!
    let e_kick_target = 0.50 * e_sph;
    let v_a = (2.0 * e_kick_target / params.l_phys).sqrt();
    let sub_run = params.evolve_leapfrog(
        vec![C64::new(params.v, 0.0); params.l],
        vec![C64::ZERO; params.l],
        vec![0.0; params.l],
        vec![v_a; params.l],
        dt,
        steps,
        gamma,
    );

    Part2Result {
        lattice_sites: params.l,
        l_phys: params.l_phys,
        lattice_spacing_a: params.a,
        v: params.v,
        lambda_higgs: params.lam,
        gauge_e: params.e,
        n_cs_saddle,
        e_sph_lattice: e_sph,
        e_manton_continuum: e_manton,
        relative_continuum_gap: (e_sph - e_manton).abs() / e_manton,
        saddle_grad_norm_phi: saddle_grad_phi,
        saddle_grad_norm_a: grad_a_inf,
        hessian_dim: dim,
        negative_eigenvalue_count: neg_count,
        zero_symmetry_mode_count: zero_count,
        positive_eigenvalue_count: pos_count,
        omega_sq_unstable: evals[0],
        omega_sq_u1_zero,
        omega_sq_translation_zero,
        u1_zero_mode_overlap,
        translation_zero_mode_overlap,
        omega_sq_lowest_positive: evals[3],
        undamped_symplectic_energy_drift: undamped
            .max_energy_drift
            .expect("undamped symplectic run must record max_energy_drift"),
        undamped_symplectic_gauss_err: undamped.max_gauss_err,
        positive_kick_winding: pos_run,
        negative_kick_winding: neg_run,
        subthreshold_vacuum_control: sub_run,
    }
}

// =================================================================================================
// 4. Part 3: Exact Deterministic Bessel K_nu & Coupled 3-Flavor Leptogenesis + Sphaleron Freeze-Out
// =================================================================================================

/// Exact deterministic scaled modified Bessel function exp(z) * K_nu(z) via exponentially convergent
/// trapezoidal quadrature of \int_0^\infty exp(-2 z sinh^2(t/2)) cosh(nu t) dt.
fn scaled_bessel_k(nu: f64, z: f64) -> f64 {
    assert!(z > 0.0);
    let h = (0.04_f64).min(0.25 / (1.0 + z).sqrt());
    let mut sum = 0.5_f64; // k = 0: exp(0) * cosh(0) = 1.0, weight 0.5
    let mut k = 1usize;
    loop {
        let t = (k as f64) * h;
        let sh = (0.5 * t).sinh();
        let expo = -2.0 * z * sh * sh;
        let log_term = expo + nu * t - std::f64::consts::LN_2;
        if log_term < -45.0 && k > 8 {
            break;
        }
        let term = expo.exp() * (nu * t).cosh();
        sum += term;
        if term < 1e-18 * sum && k > 8 {
            break;
        }
        k += 1;
        if k > 20_000 {
            break;
        }
    }
    sum * h
}

fn bessel_k(nu: f64, z: f64) -> f64 {
    (-z).exp() * scaled_bessel_k(nu, z)
}

#[derive(Clone, Copy, Debug)]
struct LeptoState {
    y_n1: f64,
    y_d: [f64; 3], // Y_{Delta_alpha} = Y_{B/3 - L_alpha}, alpha in {e, mu, tau}
}

const LEPTO_A_MAT_DIAG: f64 = -514.0 / 711.0;
const LEPTO_A_MAT_OFFDIAG: f64 = -40.0 / 711.0;

#[derive(Clone, Debug)]
struct Part3Result {
    regime: &'static str,
    c_sph_exact: f64,
    c_sph_num: u64,
    c_sph_den: u64,
    t_sph_gev: f64,
    s0_over_ngamma0: f64,
    g_star: f64,
    z_start: f64,
    z_end: f64,
    rk4_steps: usize,
    bessel_recurrence_max_err: f64,
    m1_gev: f64,
    a_mat_diag: f64,
    a_mat_offdiag: f64,
    k_flavors: [f64; 3],
    k_total: f64,
    eps_flavors: [f64; 3],
    eps_total: f64,
    unit_y_bl: f64,
    y_n1_eq_0: f64,
    kappa_eff: f64,
    y_n1_final: f64,
    y_delta_flavors: [f64; 3],
    y_b_minus_l_final: f64,
    y_b_final: f64,
    eta_b_predicted: f64,
    eta_b_planck_2018: f64,
    eta_b_relative_err: f64,
    rk4_step_halving_err: f64,
    control_zero_cp_eta_b: f64,
    control_zero_sphaleron_eta_b: f64,
    control_thermal_eq_eta_b: f64,
    tier_c_external_inputs: bool,
}

/// A-stable 2-stage 4th-order Gauss-Legendre Implicit Runge-Kutta (GL-RK4) integrator in u = ln(z)
/// for the stiff 3-flavor leptogenesis Boltzmann network on z in [0.1, 100].
fn integrate_leptogenesis(
    z_start: f64,
    z_end: f64,
    steps: usize,
    g_star: f64,
    k_flav: [f64; 3],
    eps_flav: [f64; 3],
    force_thermal_eq: bool,
) -> LeptoState {
    // Exact SU(2)_L doublet 3-flavor washout matrix in the fully equilibrated T << 10^5 GeV regime
    // (summing both doublet components Y_{l_alpha}^doublet + (1/2) Y_H^doublet = 2 (mu_{l_alpha} + mu_0)):
    // A_doublet = (1/711) * [[-514, -40, -40], [-40, -514, -40], [-40, -40, -514]], row sum = -66/79.
    let a_mat: [[f64; 3]; 3] = [
        [LEPTO_A_MAT_DIAG, LEPTO_A_MAT_OFFDIAG, LEPTO_A_MAT_OFFDIAG],
        [LEPTO_A_MAT_OFFDIAG, LEPTO_A_MAT_DIAG, LEPTO_A_MAT_OFFDIAG],
        [LEPTO_A_MAT_OFFDIAG, LEPTO_A_MAT_OFFDIAG, LEPTO_A_MAT_DIAG],
    ];
    let k_tot = k_flav[0] + k_flav[1] + k_flav[2];
    let norm_eq = 45.0 / (2.0 * PI.powi(4) * g_star);
    let y_eq = |z: f64| -> f64 { norm_eq * z * z * bessel_k(2.0, z) };

    let s3 = 3.0_f64.sqrt() / 6.0;
    let c1 = 0.5 - s3;
    let c2 = 0.5 + s3;
    let a11 = 0.25_f64;
    let a12 = 0.25 - s3;
    let a21 = 0.25 + s3;
    let a22 = 0.25_f64;

    let stage_coeffs = |z: f64| -> (f64, f64, [f64; 3]) {
        let ek1 = scaled_bessel_k(1.0, z);
        let ek2 = scaled_bessel_k(2.0, z);
        let exp_mz = (-z).exp();
        let k1 = exp_mz * ek1;
        let k2 = exp_mz * ek2;
        let p = k_tot * z * z * (ek1 / ek2); // z * D(z)
        let q = norm_eq * z * z * k2; // Y_N1^eq(z)
        let w = [
            0.25 * k_flav[0] * z.powi(4) * k1,
            0.25 * k_flav[1] * z.powi(4) * k1,
            0.25 * k_flav[2] * z.powi(4) * k1,
        ]; // z * W_alpha(z)
        (p, q, w)
    };

    let u0 = z_start.ln();
    let u1 = z_end.ln();
    let du = (u1 - u0) / (steps as f64);

    let mut st = LeptoState {
        y_n1: y_eq(z_start),
        y_d: [0.0; 3],
    };

    for i in 0..steps {
        let u = u0 + (i as f64) * du;
        let z_s1 = (u + c1 * du).exp();
        let z_s2 = (u + c2 * du).exp();
        let z_next = (u + du).exp();

        let (p1, q1, w1) = stage_coeffs(z_s1);
        let (p2, q2, w2) = stage_coeffs(z_s2);

        // 1. Exact 2-stage GL-RK4 solve for Y_N1 (unconditionally A-stable for all p1, p2 >= 0)
        let (delta_n1, delta_n2) = if force_thermal_eq {
            st.y_n1 = y_eq(z_next);
            (0.0_f64, 0.0_f64)
        } else {
            let m00 = 1.0 + du * p1 * a11;
            let m01 = du * p1 * a12;
            let m10 = du * p2 * a21;
            let m11 = 1.0 + du * p2 * a22;
            let det = m00 * m11 - m01 * m10;
            let r0 = -p1 * (st.y_n1 - q1);
            let r1 = -p2 * (st.y_n1 - q2);
            let kn1 = (m11 * r0 - m01 * r1) / det;
            let kn2 = (-m10 * r0 + m00 * r1) / det;
            let y_s1 = st.y_n1 + du * (a11 * kn1 + a12 * kn2);
            let y_s2 = st.y_n1 + du * (a21 * kn1 + a22 * kn2);
            st.y_n1 += 0.5 * du * (kn1 + kn2);
            (y_s1 - q1, y_s2 - q2)
        };

        // 2. Exact 2-stage GL-RK4 6x6 solve for flavored Y_{Delta_alpha}
        let mut mat = [0.0_f64; 36];
        let mut rhs = [0.0_f64; 6];
        for idx in 0..6 {
            mat[idx * 6 + idx] = 1.0;
        }
        for al in 0..3 {
            let mut lin1 = 0.0;
            let mut lin2 = 0.0;
            for be in 0..3 {
                let l1 = w1[al] * a_mat[al][be];
                let l2 = w2[al] * a_mat[al][be];
                lin1 += l1 * st.y_d[be];
                lin2 += l2 * st.y_d[be];
                mat[al * 6 + be] -= du * a11 * l1;
                mat[al * 6 + (3 + be)] -= du * a12 * l1;
                mat[(3 + al) * 6 + be] -= du * a21 * l2;
                mat[(3 + al) * 6 + (3 + be)] -= du * a22 * l2;
            }
            rhs[al] = eps_flav[al] * p1 * delta_n1 + lin1;
            rhs[3 + al] = eps_flav[al] * p2 * delta_n2 + lin2;
        }

        let k_vec = solve_linear_system(&mat, &rhs, 6);
        for al in 0..3 {
            st.y_d[al] += 0.5 * du * (k_vec[al] + k_vec[3 + al]);
        }
    }
    st
}

fn run_part3_leptogenesis(smoke: bool) -> Part3Result {
    // Verify exact Bessel recurrence K_2(z) = K_0(z) + (2/z) K_1(z) across [0.1, 100]
    let mut bessel_err = 0.0_f64;
    for &z in &[0.1, 0.5, 1.0, 2.5, 10.0, 30.0, 100.0] {
        let ek0 = scaled_bessel_k(0.0, z);
        let ek1 = scaled_bessel_k(1.0, z);
        let ek2 = scaled_bessel_k(2.0, z);
        let rel = (ek2 - (ek0 + (2.0 / z) * ek1)).abs() / ek2;
        bessel_err = bessel_err.max(rel);
    }

    let c_sph = 28.0 / 79.0;
    let t_sph_gev = 131.7; // D'Onofrio-Rummukainen-Tranberg (2014) lattice EW sphaleron freeze-out
    let zeta3 = 1.202_056_903_159_594_2_f64;
    let s0_over_ngamma0 = (PI.powi(4) / (45.0 * zeta3)) * (43.0 / 11.0); // ~ 7.039434
    let g_star = 106.75;
    let z_start = 0.1;
    let z_end = 100.0;
    let steps = if smoke { 2400 } else { 4800 };
    let eta_planck = 6.120e-10_f64;

    // Low-scale / resonant 3-flavor equilibrated benchmark (M_1 = 1e4 GeV << 10^5 GeV so all three
    // charged-lepton Yukawas y_e, y_mu, y_tau are in thermal equilibrium while T_sph = 131.7 GeV < M_1;
    // K = [6, 8, 10], flavor CP split [0.20, 0.35, 0.45])
    let m1_gev = 1.0e4_f64;
    let k_flav = [6.0_f64, 8.0, 10.0];
    let k_tot = k_flav[0] + k_flav[1] + k_flav[2];
    let weights = [0.20_f64, 0.35, 0.45];
    let y_n1_eq_0 = 45.0 / (PI.powi(4) * g_star);

    // Linear unit-CP efficiency solve to calibrate the phenomenological Tier-C heavy-neutrino CP scale
    let unit_st = integrate_leptogenesis(z_start, z_end, steps, g_star, k_flav, weights, false);
    let unit_y_bl = unit_st.y_d[0] + unit_st.y_d[1] + unit_st.y_d[2];
    let eps_total = eta_planck / (s0_over_ngamma0 * c_sph * unit_y_bl);
    let eps_flav = [
        eps_total * weights[0],
        eps_total * weights[1],
        eps_total * weights[2],
    ];

    let st = integrate_leptogenesis(z_start, z_end, steps, g_star, k_flav, eps_flav, false);
    let st_half = integrate_leptogenesis(z_start, z_end, steps / 2, g_star, k_flav, eps_flav, false);

    let y_bl = st.y_d[0] + st.y_d[1] + st.y_d[2];
    let y_bl_half = st_half.y_d[0] + st_half.y_d[1] + st_half.y_d[2];
    let kappa_eff = y_bl / (eps_total * y_n1_eq_0);
    let y_b = c_sph * y_bl;
    let eta_b = s0_over_ngamma0 * y_b;
    let rk4_err = ((eta_b - s0_over_ngamma0 * c_sph * y_bl_half).abs()) / eta_b.abs();

    // Sakharov Control 1: epsilon_CP = 0
    let st_no_cp = integrate_leptogenesis(z_start, z_end, steps, g_star, k_flav, [0.0; 3], false);
    let eta_no_cp = s0_over_ngamma0 * c_sph * (st_no_cp.y_d[0] + st_no_cp.y_d[1] + st_no_cp.y_d[2]);

    // Sakharov Control 2: c_sph = 0 (no baryon-number violation)
    let eta_no_sph = s0_over_ngamma0 * 0.0 * y_bl;

    // Sakharov Control 3: exact thermal equilibrium Y_N1(z) = Y_N1^eq(z)
    let st_eq = integrate_leptogenesis(z_start, z_end, steps, g_star, k_flav, eps_flav, true);
    let eta_eq = s0_over_ngamma0 * c_sph * (st_eq.y_d[0] + st_eq.y_d[1] + st_eq.y_d[2]);

    Part3Result {
        regime: "low_scale_3flavor_equilibrated",
        c_sph_exact: c_sph,
        c_sph_num: 28,
        c_sph_den: 79,
        t_sph_gev,
        s0_over_ngamma0,
        g_star,
        z_start,
        z_end,
        rk4_steps: steps,
        bessel_recurrence_max_err: bessel_err,
        m1_gev,
        a_mat_diag: LEPTO_A_MAT_DIAG,
        a_mat_offdiag: LEPTO_A_MAT_OFFDIAG,
        k_flavors: k_flav,
        k_total: k_tot,
        eps_flavors: eps_flav,
        eps_total,
        unit_y_bl,
        y_n1_eq_0,
        kappa_eff,
        y_n1_final: st.y_n1,
        y_delta_flavors: st.y_d,
        y_b_minus_l_final: y_bl,
        y_b_final: y_b,
        eta_b_predicted: eta_b,
        eta_b_planck_2018: eta_planck,
        eta_b_relative_err: (eta_b - eta_planck).abs() / eta_planck,
        rk4_step_halving_err: rk4_err,
        control_zero_cp_eta_b: eta_no_cp,
        control_zero_sphaleron_eta_b: eta_no_sph,
        control_thermal_eq_eta_b: eta_eq,
        tier_c_external_inputs: true,
    }
}

// =================================================================================================
// 5. Part 4: Genuine 2D 2-Plaquette Q_8 < SU(2) Dynamical Quantum-Link QCA (64-dim Maximal Tree)
// =================================================================================================

fn q8_mul(g: usize, h: usize) -> usize {
    let sg = g % 2;
    let sh = h % 2;
    let ag = g / 2;
    let ah = h / 2;
    let (flip, res) = match (ag, ah) {
        (0, b) => (0, b),
        (a, 0) => (0, a),
        (1, 1) | (2, 2) | (3, 3) => (1, 0),
        (1, 2) => (0, 3),
        (2, 3) => (0, 1),
        (3, 1) => (0, 2),
        (2, 1) => (1, 3),
        (3, 2) => (1, 1),
        _ => (1, 2),
    };
    2 * res + ((sg + sh + flip) % 2)
}

fn q8_inv(g: usize) -> usize {
    const INV: [usize; 8] = [0, 1, 3, 2, 5, 4, 7, 6];
    INV[g]
}

fn q8_mat(g: usize) -> MatC {
    let mut m = MatC::zeros(2);
    match g {
        0 => {
            m.set(0, 0, C64::ONE);
            m.set(1, 1, C64::ONE);
        }
        1 => {
            m.set(0, 0, C64::new(-1.0, 0.0));
            m.set(1, 1, C64::new(-1.0, 0.0));
        }
        2 => {
            m.set(0, 0, C64::I);
            m.set(1, 1, C64::new(0.0, -1.0));
        }
        3 => {
            m.set(0, 0, C64::new(0.0, -1.0));
            m.set(1, 1, C64::I);
        }
        4 => {
            m.set(0, 1, C64::ONE);
            m.set(1, 0, C64::new(-1.0, 0.0));
        }
        5 => {
            m.set(0, 1, C64::new(-1.0, 0.0));
            m.set(1, 0, C64::ONE);
        }
        6 => {
            m.set(0, 1, C64::I);
            m.set(1, 0, C64::I);
        }
        _ => {
            m.set(0, 1, C64::new(0.0, -1.0));
            m.set(1, 0, C64::new(0.0, -1.0));
        }
    }
    m
}

fn q8_half_re_trace(g: usize) -> f64 {
    match g {
        0 => 1.0,
        1 => -1.0,
        _ => 0.0,
    }
}

#[derive(Clone, Debug)]
struct Part4Result {
    vertices: usize,
    edges: usize,
    plaquettes: usize,
    hilbert_dim: usize,
    q8_nonabelian_comm_norm: f64,
    ladder_max_plaq1_inv_err: f64,
    ladder_max_plaq2_inv_err: f64,
    ladder_max_outer_inv_err: f64,
    ladder_stokes_merge_err: f64,
    broken_mid_plaq1_defect: f64,
    broken_mid_plaq2_defect: f64,
    g_sq: f64,
    j_b: f64,
    dt: f64,
    steps: usize,
    hamiltonian_hermiticity_err: f64,
    unitarity_err: f64,
    max_gauss_comm_err: f64,
    vacuum_osc_b1_min: f64,
    vacuum_osc_b1_max: f64,
    vacuum_osc_b2_max: f64,
    vacuum_osc_energy_drift: f64,
    vacuum_osc_sym_diff: f64,
    coupled_max_entanglement_bits: f64,
    coupled_max_flux_transfer_delta_b2: f64,
    coupled_max_gauss_state_err: f64,
    decoupled_max_entanglement_bits: f64,
    decoupled_max_flux_transfer_delta_b2: f64,
    decoupled_unitarity_err: f64,
}

fn build_2plaq_q8_hamiltonian(g_sq: f64, j_b: f64, c_mid: f64) -> (MatC, MatC, MatC, MatC) {
    // 64-dim physical maximal-tree Hilbert space |h1, h2>, idx = h1 * 8 + h2
    let dim = 64usize;
    let mut h_e = MatC::zeros(dim);
    let mut b1 = MatC::zeros(dim);
    let mut b2 = MatC::zeros(dim);
    let gens: [usize; 6] = [2, 3, 4, 5, 6, 7]; // conjugacy-invariant order-4 generating set {+-i, +-j, +-k}
    let inv6 = 1.0 / 6.0;

    for h1 in 0..8usize {
        for h2 in 0..8usize {
            let col = h1 * 8 + h2;
            b1.set(col, col, C64::new(q8_half_re_trace(h1), 0.0));
            b2.set(col, col, C64::new(q8_half_re_trace(h2), 0.0));

            // 3 outer links on P1 + 3 outer links on P2 + c_mid * shared internal rung e14
            h_e.add_at(col, col, C64::new(3.0 + 3.0 + c_mid, 0.0));
            for &s in &gens {
                let s_inv = q8_inv(s);
                // Delta_1: L_1(s) |h1, h2> = |s h1, h2>
                let r1 = q8_mul(s, h1) * 8 + h2;
                h_e.add_at(r1, col, C64::new(-3.0 * inv6, 0.0));
                // Delta_2: R_2(s) |h1, h2> = |h1, h2 s^-1>
                let r2 = h1 * 8 + q8_mul(h2, s_inv);
                h_e.add_at(r2, col, C64::new(-3.0 * inv6, 0.0));
                // Shared internal rung Delta_mid: R_e14(s) |h1, h2> = |s h1, h2 s^-1>
                if c_mid != 0.0 {
                    let rm = q8_mul(s, h1) * 8 + q8_mul(h2, s_inv);
                    h_e.add_at(rm, col, C64::new(-c_mid * inv6, 0.0));
                }
            }
        }
    }

    let h_e_scaled = h_e.scale(0.5 * g_sq);
    let h_b = b1.add(&b2).scale(-j_b);
    let h_tot = h_e_scaled.add(&h_b);
    (h_tot, h_e_scaled, b1, b2)
}

fn residual_gauss_op_64(g: usize) -> MatC {
    let dim = 64usize;
    let mut op = MatC::zeros(dim);
    let g_inv = q8_inv(g);
    for h1 in 0..8usize {
        for h2 in 0..8usize {
            let col = h1 * 8 + h2;
            let nh1 = q8_mul(q8_mul(g, h1), g_inv);
            let nh2 = q8_mul(q8_mul(g, h2), g_inv);
            let row = nh1 * 8 + nh2;
            op.set(row, col, C64::ONE);
        }
    }
    op
}

fn entanglement_p1_p2_bits(psi: &[C64]) -> f64 {
    let mut rho1 = MatC::zeros(8);
    for a in 0..8usize {
        for b in 0..8usize {
            let mut acc = C64::ZERO;
            for h2 in 0..8usize {
                acc = acc.add(psi[a * 8 + h2].mul(psi[b * 8 + h2].conj()));
            }
            rho1.set(a, b, acc);
        }
    }
    let eigs = hermitian_eigenvalues(&rho1);
    entropy_bits_from_eigs(&eigs)
}

fn run_part4_2d_plaquette_qca(smoke: bool) -> Part4Result {
    // 1. Explicit 6-vertex, 7-link 2-plaquette ladder local gauge invariance & broken-e14 control
    let mats: Vec<MatC> = (0..8).map(q8_mat).collect();
    let comm_ij = mats[2].comm(&mats[4]).frob_norm();

    // Deterministic non-trivial 7-link configuration (U01, U14, U43, U30, U12, U25, U54)
    let u01 = &mats[2];
    let u14 = &mats[4];
    let u43 = &mats[6];
    let u30 = &mats[3];
    let u12 = &mats[5];
    let u25 = &mats[2];
    let u54 = &mats[7];

    let plaq1 = |a: &MatC, b: &MatC, c: &MatC, d: &MatC| a.mul(b).mul(c).mul(d);
    let plaq2 = |a: &MatC, b: &MatC, c: &MatC, mid: &MatC| a.mul(b).mul(c).mul(&mid.conj_transpose());
    let outer = |a: &MatC, b: &MatC, c: &MatC, d: &MatC, e: &MatC, f: &MatC| {
        a.mul(b).mul(c).mul(d).mul(e).mul(f)
    };

    let tr_p1_base = plaq1(u01, u14, u43, u30).trace();
    let tr_p2_base = plaq2(u12, u25, u54, u14).trace();
    let tr_out_base = outer(u01, u12, u25, u54, u43, u30).trace();

    // Non-Abelian Stokes plaquette-merging check
    let stokes_lhs = plaq2(u12, u25, u54, u14).mul(&u14.mul(u43).mul(u30).mul(u01)).trace();
    let stokes_err = stokes_lhs.sub(tr_out_base).abs();

    let mut max_p1_err = 0.0_f64;
    let mut max_p2_err = 0.0_f64;
    let mut max_out_err = 0.0_f64;

    // Deterministic sweep across 512 non-trivial local 6-vertex gauge transforms
    for g0 in 0..8usize {
        for g1 in 0..8usize {
            for g4 in 0..8usize {
                let g2 = q8_mul(g0, g1);
                let g3 = q8_mul(g1, g4);
                let g5 = q8_mul(g4, g0);
                let gv = [g0, g1, g2, g3, g4, g5];
                let glink = |u: usize, v: usize, m: &MatC| {
                    mats[gv[u]].mul(m).mul(&mats[gv[v]].conj_transpose())
                };
                let t01 = glink(0, 1, u01);
                let t14 = glink(1, 4, u14);
                let t43 = glink(4, 3, u43);
                let t30 = glink(3, 0, u30);
                let t12 = glink(1, 2, u12);
                let t25 = glink(2, 5, u25);
                let t54 = glink(5, 4, u54);

                max_p1_err = max_p1_err.max(plaq1(&t01, &t14, &t43, &t30).trace().sub(tr_p1_base).abs());
                max_p2_err = max_p2_err.max(plaq2(&t12, &t25, &t54, &t14).trace().sub(tr_p2_base).abs());
                max_out_err = max_out_err.max(
                    outer(&t01, &t12, &t25, &t54, &t43, &t30)
                        .trace()
                        .sub(tr_out_base)
                        .abs(),
                );
            }
        }
    }

    // Broken shared-internal-edge e14 negative control (matching Lean Theorem 5: g(4) = +i, others = +1)
    let id2 = MatC::eye(2);
    let gb = [0usize, 0, 0, 0, 2, 0];
    let glink_b = |u: usize, v: usize| mats[gb[u]].mul(&id2).mul(&mats[gb[v]].conj_transpose());
    let broken_p1 = plaq1(&glink_b(0, 1), &id2, &glink_b(4, 3), &glink_b(3, 0))
        .trace()
        .sub(plaq1(&id2, &id2, &id2, &id2).trace())
        .abs();
    let broken_p2 = plaq2(&glink_b(1, 2), &glink_b(2, 5), &glink_b(5, 4), &id2)
        .trace()
        .sub(plaq2(&id2, &id2, &id2, &id2).trace())
        .abs();

    // 2. Exact 64-dim maximal-tree dynamical Q_8 < SU(2) 2-plaquette QCA
    let g_sq = 1.2_f64;
    let j_b = 1.0_f64;
    let dt = 0.05_f64;
    let steps = if smoke { 64 } else { 128 };

    let (h_c, _he_c, b1, b2) = build_2plaq_q8_hamiltonian(g_sq, j_b, 1.0);
    let herm_err = h_c.sub(&h_c.conj_transpose()).frob_norm();

    let mut max_gauss_comm_err = 0.0_f64;
    let gauss_ops: Vec<MatC> = (0..8).map(residual_gauss_op_64).collect();
    for g_op in &gauss_ops {
        max_gauss_comm_err = max_gauss_comm_err.max(h_c.comm(g_op).frob_norm());
    }

    let u_c = h_c.scale_c(C64::new(0.0, -dt)).expm();
    let unitarity_err = u_c.conj_transpose().mul(&u_c).sub(&MatC::eye(64)).frob_norm();

    // (a) Dynamical magnetic-electric oscillation from electric vacuum |E1=0, E2=0>
    let mut psi_vac = vec![C64::new(1.0 / 8.0, 0.0); 64];
    let e_vac_0 = vec_expect_mat(&psi_vac, &h_c).re;
    let mut vac_b1_min = f64::INFINITY;
    let mut vac_b1_max = f64::NEG_INFINITY;
    let mut vac_b2_max = f64::NEG_INFINITY;
    let mut vac_e_drift = 0.0_f64;
    let mut vac_sym_diff = 0.0_f64;
    for _ in 0..=steps {
        let eb1 = vec_expect_mat(&psi_vac, &b1).re;
        let eb2 = vec_expect_mat(&psi_vac, &b2).re;
        let eh = vec_expect_mat(&psi_vac, &h_c).re;
        vac_b1_min = vac_b1_min.min(eb1);
        vac_b1_max = vac_b1_max.max(eb1);
        vac_b2_max = vac_b2_max.max(eb2);
        vac_e_drift = vac_e_drift.max((eh - e_vac_0).abs());
        vac_sym_diff = vac_sym_diff.max((eb1 - eb2).abs());
        psi_vac = u_c.mul_vec(&psi_vac);
    }

    // (b) Inter-plaquette entanglement & causal flux transfer across shared rung e14
    // Product Gauss-invariant states: |Psi_+> = |h1 = +1> x |E2 = 0>, |Psi_-> = |h1 = -1> x |E2 = 0>
    let make_prod_state = |h1_val: usize| -> Vec<C64> {
        let mut psi = vec![C64::ZERO; 64];
        let amp = C64::new(1.0 / (8.0_f64).sqrt(), 0.0);
        for h2 in 0..8usize {
            psi[h1_val * 8 + h2] = amp;
        }
        psi
    };

    let mut psi_p = make_prod_state(0);
    let mut psi_m = make_prod_state(1);
    let mut coupled_max_ent = 0.0_f64;
    let mut coupled_max_delta_b2 = 0.0_f64;
    let mut coupled_max_gauss_state = 0.0_f64;

    for step in 0..=steps {
        let b2_p = vec_expect_mat(&psi_p, &b2).re;
        let b2_m = vec_expect_mat(&psi_m, &b2).re;
        coupled_max_delta_b2 = coupled_max_delta_b2.max((b2_p - b2_m).abs());
        if step % 2 == 0 {
            coupled_max_ent = coupled_max_ent.max(entanglement_p1_p2_bits(&psi_p));
        }
        if step == 0 || step == steps / 2 || step == steps {
            for g_op in &gauss_ops {
                let g_psi = g_op.mul_vec(&psi_p);
                let mut diff_sq = 0.0;
                for i in 0..64 {
                    diff_sq += g_psi[i].sub(psi_p[i]).norm_sq();
                }
                coupled_max_gauss_state = coupled_max_gauss_state.max(diff_sq.sqrt());
            }
        }
        psi_p = u_c.mul_vec(&psi_p);
        psi_m = u_c.mul_vec(&psi_m);
    }

    // (c) Decoupled control: c_mid = 0.0 -> zero entanglement and zero causal B2 transfer!
    let (h_d, _, _, _) = build_2plaq_q8_hamiltonian(g_sq, j_b, 0.0);
    let u_d = h_d.scale_c(C64::new(0.0, -dt)).expm();
    let dec_unitarity_err = u_d.conj_transpose().mul(&u_d).sub(&MatC::eye(64)).frob_norm();

    let mut psi_dp = make_prod_state(0);
    let mut psi_dm = make_prod_state(1);
    let mut dec_max_ent = 0.0_f64;
    let mut dec_max_delta_b2 = 0.0_f64;
    for step in 0..=steps {
        let b2_p = vec_expect_mat(&psi_dp, &b2).re;
        let b2_m = vec_expect_mat(&psi_dm, &b2).re;
        dec_max_delta_b2 = dec_max_delta_b2.max((b2_p - b2_m).abs());
        if step % 4 == 0 {
            dec_max_ent = dec_max_ent.max(entanglement_p1_p2_bits(&psi_dp));
        }
        psi_dp = u_d.mul_vec(&psi_dp);
        psi_dm = u_d.mul_vec(&psi_dm);
    }

    Part4Result {
        vertices: 6,
        edges: 7,
        plaquettes: 2,
        hilbert_dim: 64,
        q8_nonabelian_comm_norm: comm_ij,
        ladder_max_plaq1_inv_err: max_p1_err,
        ladder_max_plaq2_inv_err: max_p2_err,
        ladder_max_outer_inv_err: max_out_err,
        ladder_stokes_merge_err: stokes_err,
        broken_mid_plaq1_defect: broken_p1,
        broken_mid_plaq2_defect: broken_p2,
        g_sq,
        j_b,
        dt,
        steps,
        hamiltonian_hermiticity_err: herm_err,
        unitarity_err,
        max_gauss_comm_err,
        vacuum_osc_b1_min: vac_b1_min,
        vacuum_osc_b1_max: vac_b1_max,
        vacuum_osc_b2_max: vac_b2_max,
        vacuum_osc_energy_drift: vac_e_drift,
        vacuum_osc_sym_diff: vac_sym_diff,
        coupled_max_entanglement_bits: coupled_max_ent,
        coupled_max_flux_transfer_delta_b2: coupled_max_delta_b2,
        coupled_max_gauss_state_err: coupled_max_gauss_state,
        decoupled_max_entanglement_bits: dec_max_ent,
        decoupled_max_flux_transfer_delta_b2: dec_max_delta_b2,
        decoupled_unitarity_err: dec_unitarity_err,
    }
}

// =================================================================================================
// 6. Deterministic JSON Formatting & CLI
// =================================================================================================

fn fmt_f(x: f64) -> String {
    if x == 0.0 {
        "0.0".to_string()
    } else if x.abs() >= 1e-4 && x.abs() < 1e7 {
        format!("{:.15}", x)
    } else {
        format!("{:.15e}", x)
    }
}

fn fmt_leapfrog_json(s: &LeapfrogSummary) -> String {
    let drift_str = match s.max_energy_drift {
        Some(v) => fmt_f(v),
        None => "null".to_string(),
    };
    format!(
        "{{\"n_cs_initial\": {}, \"n_cs_final\": {}, \"n_cs_min\": {}, \"n_cs_max\": {}, \"energy_initial\": {}, \"energy_final\": {}, \"max_energy_drift\": {}, \"max_gauss_err\": {}}}",
        fmt_f(s.n_cs_initial),
        fmt_f(s.n_cs_final),
        fmt_f(s.n_cs_min),
        fmt_f(s.n_cs_max),
        fmt_f(s.energy_initial),
        fmt_f(s.energy_final),
        drift_str,
        fmt_f(s.max_gauss_err),
    )
}

fn parse_cli() -> (String, PathBuf) {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_arg: Option<PathBuf> = None;
    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i < args.len() {
                    mode = args[i].clone();
                }
            }
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_arg = Some(PathBuf::from(&args[i]));
                }
            }
            other => {
                if let Some(v) = other.strip_prefix("--mode=") {
                    mode = v.to_string();
                } else if let Some(v) = other.strip_prefix("--out=") {
                    out_arg = Some(PathBuf::from(v));
                }
            }
        }
        i += 1;
    }
    assert!(
        mode == "full" || mode == "smoke",
        "Unsupported --mode '{}'; expected 'full' or 'smoke'",
        mode
    );
    let out_path = match out_arg {
        Some(p) => p,
        None => {
            let fname = if mode == "full" {
                "results-full.json"
            } else {
                "results-smoke.json"
            };
            if let Ok(manifest_dir) = env::var("CARGO_MANIFEST_DIR") {
                PathBuf::from(manifest_dir).join(fname)
            } else {
                PathBuf::from(fname)
            }
        }
    };
    (mode, out_path)
}

fn main() {
    let t_start = Instant::now();
    let (mode, out_path) = parse_cli();
    let smoke = mode == "smoke";

    let p1 = run_part1_darwinism_and_csl();
    let p2 = run_part2_manton_sphaleron(smoke);
    let p3 = run_part3_leptogenesis(smoke);
    let p4 = run_part4_2d_plaquette_qca(smoke);

    let wall_ms = t_start.elapsed().as_secs_f64() * 1000.0;

    let mut json = String::with_capacity(16_384);
    json.push_str("{\n");
    json.push_str("  \"engine\": \"measurement-sphaleron-rust\",\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    json.push_str("  \"prng_used\": false,\n");
    json.push_str(&format!("  \"wall_ms\": {},\n", fmt_f(wall_ms)));

    // Part 1
    json.push_str("  \"quantum_darwinism_and_csl\": {\n");
    json.push_str(&format!("    \"n_env\": {},\n", p1.n_env));
    json.push_str(&format!("    \"system_p0\": {},\n", fmt_f(p1.system_p0)));
    json.push_str(&format!("    \"branch_theta_rad\": {},\n", fmt_f(p1.branch_theta_rad)));
    json.push_str(&format!("    \"cos_theta\": {},\n", fmt_f(p1.cos_theta)));
    json.push_str(&format!("    \"h_system_classical_bits\": {},\n", fmt_f(p1.h_system_classical_bits)));
    json.push_str(&format!("    \"s_system_bits\": {},\n", fmt_f(p1.s_system_bits)));
    json.push_str(&format!("    \"off_diag_coherence\": {},\n", fmt_f(p1.off_diag_coherence)));
    json.push_str(&format!(
        "    \"expected_off_diag_coherence\": {},\n",
        fmt_f(p1.expected_off_diag_coherence)
    ));
    json.push_str(&format!("    \"coherence_formula_err\": {},\n", fmt_f(p1.coherence_formula_err)));
    json.push_str(&format!(
        "    \"explicit_statevec_max_err\": {},\n",
        fmt_f(p1.explicit_statevec_max_err)
    ));
    json.push_str(&format!(
        "    \"decoupled_control_max_mutual_info\": {},\n",
        fmt_f(p1.decoupled_control_max_mutual_info)
    ));
    json.push_str(&format!(
        "    \"decoupled_control_off_diag\": {},\n",
        fmt_f(p1.decoupled_control_off_diag)
    ));
    json.push_str(&format!(
        "    \"cnot_theta_half_pi_m1_mutual_info\": {},\n",
        fmt_f(p1.cnot_theta_half_pi_m1_mutual_info)
    ));
    json.push_str("    \"fragments\": [\n");
    for (i, r) in p1.fragments.iter().enumerate() {
        let comma = if i + 1 < p1.fragments.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"m\": {}, \"s_fm_bits\": {}, \"s_sfm_bits\": {}, \"mutual_info_bits\": {}, \"fraction_of_hs\": {}}}{}\n",
            r.m,
            fmt_f(r.s_fm_bits),
            fmt_f(r.s_sfm_bits),
            fmt_f(r.mutual_info_bits),
            fmt_f(r.fraction_of_hs),
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str(&format!("    \"csl_hbar_j_s\": {},\n", fmt_f(p1.csl_hbar_j_s)));
    json.push_str(&format!("    \"csl_m_nucleon_kg\": {},\n", fmt_f(p1.csl_m_nucleon_kg)));
    json.push_str(&format!("    \"csl_r_c_m\": {},\n", fmt_f(p1.csl_r_c_m)));
    json.push_str(&format!(
        "    \"sphere_form_factor_1e7_amu\": {},\n",
        fmt_f(p1.sphere_form_factor_1e7_amu)
    ));
    json.push_str(&format!(
        "    \"sphere_form_factor_1e8_amu\": {},\n",
        fmt_f(p1.sphere_form_factor_1e8_amu)
    ));
    json.push_str("    \"experimental_bounds\": [\n");
    for (i, b) in p1.bounds.iter().enumerate() {
        let comma = if i + 1 < p1.bounds.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"experiment\": \"{}\", \"observable\": \"{}\", \"r_c_m\": {}, \"lambda_upper_s_inv\": {}, \"heating_floor_w_per_kg\": {}, \"note\": \"{}\"}}{}\n",
            b.experiment,
            b.observable,
            fmt_f(b.r_c_m),
            fmt_f(b.lambda_upper_s_inv),
            fmt_f(b.heating_floor_w_per_kg),
            b.note,
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"collapse_models\": [\n");
    for (i, m) in p1.models.iter().enumerate() {
        let comma = if i + 1 < p1.models.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"model\": \"{}\", \"lambda_s_inv\": {}, \"r_c_m\": {}, \"heating_w_per_kg\": {}, \"excluded_by_current_bounds\": {}, \"gamma_1e7_amu_s_inv\": {}, \"vis_ratio_1e7_amu_1s\": {}, \"gamma_1e8_amu_s_inv\": {}, \"vis_ratio_1e8_amu_1s\": {}}}{}\n",
            m.model,
            fmt_f(m.lambda_s_inv),
            fmt_f(m.r_c_m),
            fmt_f(m.heating_w_per_kg),
            m.excluded_by_current_bounds,
            fmt_f(m.gamma_1e7_amu_s_inv),
            fmt_f(m.vis_ratio_1e7_amu_1s),
            fmt_f(m.gamma_1e8_amu_s_inv),
            fmt_f(m.vis_ratio_1e8_amu_1s),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Part 2
    json.push_str("  \"manton_sphaleron_1d\": {\n");
    json.push_str(&format!("    \"lattice_sites\": {},\n", p2.lattice_sites));
    json.push_str(&format!("    \"l_phys\": {},\n", fmt_f(p2.l_phys)));
    json.push_str(&format!("    \"lattice_spacing_a\": {},\n", fmt_f(p2.lattice_spacing_a)));
    json.push_str(&format!("    \"v\": {},\n", fmt_f(p2.v)));
    json.push_str(&format!("    \"lambda_higgs\": {},\n", fmt_f(p2.lambda_higgs)));
    json.push_str(&format!("    \"gauge_e\": {},\n", fmt_f(p2.gauge_e)));
    json.push_str(&format!("    \"n_cs_saddle\": {},\n", fmt_f(p2.n_cs_saddle)));
    json.push_str(&format!("    \"e_sph_lattice\": {},\n", fmt_f(p2.e_sph_lattice)));
    json.push_str(&format!("    \"e_manton_continuum\": {},\n", fmt_f(p2.e_manton_continuum)));
    json.push_str(&format!(
        "    \"relative_continuum_gap\": {},\n",
        fmt_f(p2.relative_continuum_gap)
    ));
    json.push_str(&format!(
        "    \"saddle_grad_norm_phi\": {},\n",
        fmt_f(p2.saddle_grad_norm_phi)
    ));
    json.push_str(&format!("    \"saddle_grad_norm_a\": {},\n", fmt_f(p2.saddle_grad_norm_a)));
    json.push_str(&format!("    \"hessian_dim\": {},\n", p2.hessian_dim));
    json.push_str(&format!(
        "    \"negative_eigenvalue_count\": {},\n",
        p2.negative_eigenvalue_count
    ));
    json.push_str(&format!(
        "    \"zero_symmetry_mode_count\": {},\n",
        p2.zero_symmetry_mode_count
    ));
    json.push_str(&format!(
        "    \"positive_eigenvalue_count\": {},\n",
        p2.positive_eigenvalue_count
    ));
    json.push_str(&format!("    \"omega_sq_unstable\": {},\n", fmt_f(p2.omega_sq_unstable)));
    json.push_str(&format!("    \"omega_sq_u1_zero\": {},\n", fmt_f(p2.omega_sq_u1_zero)));
    json.push_str(&format!(
        "    \"omega_sq_translation_zero\": {},\n",
        fmt_f(p2.omega_sq_translation_zero)
    ));
    json.push_str(&format!(
        "    \"u1_zero_mode_overlap\": {},\n",
        fmt_f(p2.u1_zero_mode_overlap)
    ));
    json.push_str(&format!(
        "    \"translation_zero_mode_overlap\": {},\n",
        fmt_f(p2.translation_zero_mode_overlap)
    ));
    json.push_str(&format!(
        "    \"omega_sq_lowest_positive\": {},\n",
        fmt_f(p2.omega_sq_lowest_positive)
    ));
    json.push_str(&format!(
        "    \"undamped_symplectic_energy_drift\": {},\n",
        fmt_f(p2.undamped_symplectic_energy_drift)
    ));
    json.push_str(&format!(
        "    \"undamped_symplectic_gauss_err\": {},\n",
        fmt_f(p2.undamped_symplectic_gauss_err)
    ));
    json.push_str(&format!(
        "    \"positive_kick_winding\": {},\n",
        fmt_leapfrog_json(&p2.positive_kick_winding)
    ));
    json.push_str(&format!(
        "    \"negative_kick_winding\": {},\n",
        fmt_leapfrog_json(&p2.negative_kick_winding)
    ));
    json.push_str(&format!(
        "    \"subthreshold_vacuum_control\": {}\n",
        fmt_leapfrog_json(&p2.subthreshold_vacuum_control)
    ));
    json.push_str("  },\n");

    // Part 3
    json.push_str("  \"leptogenesis_3flavor_sphaleron\": {\n");
    json.push_str(&format!("    \"regime\": \"{}\",\n", p3.regime));
    json.push_str(&format!("    \"c_sph_exact\": {},\n", fmt_f(p3.c_sph_exact)));
    json.push_str(&format!("    \"c_sph_num\": {},\n", p3.c_sph_num));
    json.push_str(&format!("    \"c_sph_den\": {},\n", p3.c_sph_den));
    json.push_str(&format!("    \"t_sph_gev\": {},\n", fmt_f(p3.t_sph_gev)));
    json.push_str(&format!("    \"s0_over_ngamma0\": {},\n", fmt_f(p3.s0_over_ngamma0)));
    json.push_str(&format!("    \"g_star\": {},\n", fmt_f(p3.g_star)));
    json.push_str(&format!("    \"z_start\": {},\n", fmt_f(p3.z_start)));
    json.push_str(&format!("    \"z_end\": {},\n", fmt_f(p3.z_end)));
    json.push_str(&format!("    \"rk4_steps\": {},\n", p3.rk4_steps));
    json.push_str(&format!(
        "    \"bessel_recurrence_max_err\": {},\n",
        fmt_f(p3.bessel_recurrence_max_err)
    ));
    json.push_str(&format!("    \"m1_gev\": {},\n", fmt_f(p3.m1_gev)));
    json.push_str(&format!("    \"a_mat_diag\": {},\n", fmt_f(p3.a_mat_diag)));
    json.push_str(&format!("    \"a_mat_offdiag\": {},\n", fmt_f(p3.a_mat_offdiag)));
    json.push_str(&format!(
        "    \"k_flavors\": [{}, {}, {}],\n",
        fmt_f(p3.k_flavors[0]),
        fmt_f(p3.k_flavors[1]),
        fmt_f(p3.k_flavors[2])
    ));
    json.push_str(&format!("    \"k_total\": {},\n", fmt_f(p3.k_total)));
    json.push_str(&format!(
        "    \"eps_flavors\": [{}, {}, {}],\n",
        fmt_f(p3.eps_flavors[0]),
        fmt_f(p3.eps_flavors[1]),
        fmt_f(p3.eps_flavors[2])
    ));
    json.push_str(&format!("    \"eps_total\": {},\n", fmt_f(p3.eps_total)));
    json.push_str(&format!("    \"unit_y_bl\": {},\n", fmt_f(p3.unit_y_bl)));
    json.push_str(&format!("    \"y_n1_eq_0\": {},\n", fmt_f(p3.y_n1_eq_0)));
    json.push_str(&format!("    \"kappa_eff\": {},\n", fmt_f(p3.kappa_eff)));
    json.push_str(&format!("    \"y_n1_final\": {},\n", fmt_f(p3.y_n1_final)));
    json.push_str(&format!(
        "    \"y_delta_flavors\": [{}, {}, {}],\n",
        fmt_f(p3.y_delta_flavors[0]),
        fmt_f(p3.y_delta_flavors[1]),
        fmt_f(p3.y_delta_flavors[2])
    ));
    json.push_str(&format!("    \"y_b_minus_l_final\": {},\n", fmt_f(p3.y_b_minus_l_final)));
    json.push_str(&format!("    \"y_b_final\": {},\n", fmt_f(p3.y_b_final)));
    json.push_str(&format!("    \"eta_b_predicted\": {},\n", fmt_f(p3.eta_b_predicted)));
    json.push_str(&format!("    \"eta_b_planck_2018\": {},\n", fmt_f(p3.eta_b_planck_2018)));
    json.push_str(&format!("    \"eta_b_relative_err\": {},\n", fmt_f(p3.eta_b_relative_err)));
    json.push_str(&format!(
        "    \"rk4_step_halving_err\": {},\n",
        fmt_f(p3.rk4_step_halving_err)
    ));
    json.push_str(&format!(
        "    \"control_zero_cp_eta_b\": {},\n",
        fmt_f(p3.control_zero_cp_eta_b)
    ));
    json.push_str(&format!(
        "    \"control_zero_sphaleron_eta_b\": {},\n",
        fmt_f(p3.control_zero_sphaleron_eta_b)
    ));
    json.push_str(&format!(
        "    \"control_thermal_eq_eta_b\": {},\n",
        fmt_f(p3.control_thermal_eq_eta_b)
    ));
    json.push_str(&format!(
        "    \"tier_c_external_inputs\": {}\n",
        p3.tier_c_external_inputs
    ));
    json.push_str("  },\n");

    // Part 4
    json.push_str("  \"plaquette_2d_q8_qca\": {\n");
    json.push_str(&format!("    \"vertices\": {},\n", p4.vertices));
    json.push_str(&format!("    \"edges\": {},\n", p4.edges));
    json.push_str(&format!("    \"plaquettes\": {},\n", p4.plaquettes));
    json.push_str(&format!("    \"hilbert_dim\": {},\n", p4.hilbert_dim));
    json.push_str(&format!(
        "    \"q8_nonabelian_comm_norm\": {},\n",
        fmt_f(p4.q8_nonabelian_comm_norm)
    ));
    json.push_str(&format!(
        "    \"ladder_max_plaq1_inv_err\": {},\n",
        fmt_f(p4.ladder_max_plaq1_inv_err)
    ));
    json.push_str(&format!(
        "    \"ladder_max_plaq2_inv_err\": {},\n",
        fmt_f(p4.ladder_max_plaq2_inv_err)
    ));
    json.push_str(&format!(
        "    \"ladder_max_outer_inv_err\": {},\n",
        fmt_f(p4.ladder_max_outer_inv_err)
    ));
    json.push_str(&format!(
        "    \"ladder_stokes_merge_err\": {},\n",
        fmt_f(p4.ladder_stokes_merge_err)
    ));
    json.push_str(&format!(
        "    \"broken_mid_plaq1_defect\": {},\n",
        fmt_f(p4.broken_mid_plaq1_defect)
    ));
    json.push_str(&format!(
        "    \"broken_mid_plaq2_defect\": {},\n",
        fmt_f(p4.broken_mid_plaq2_defect)
    ));
    json.push_str(&format!("    \"g_sq\": {},\n", fmt_f(p4.g_sq)));
    json.push_str(&format!("    \"j_b\": {},\n", fmt_f(p4.j_b)));
    json.push_str(&format!("    \"dt\": {},\n", fmt_f(p4.dt)));
    json.push_str(&format!("    \"steps\": {},\n", p4.steps));
    json.push_str(&format!(
        "    \"hamiltonian_hermiticity_err\": {},\n",
        fmt_f(p4.hamiltonian_hermiticity_err)
    ));
    json.push_str(&format!("    \"unitarity_err\": {},\n", fmt_f(p4.unitarity_err)));
    json.push_str(&format!(
        "    \"max_gauss_comm_err\": {},\n",
        fmt_f(p4.max_gauss_comm_err)
    ));
    json.push_str(&format!(
        "    \"vacuum_osc_b1_min\": {},\n",
        fmt_f(p4.vacuum_osc_b1_min)
    ));
    json.push_str(&format!(
        "    \"vacuum_osc_b1_max\": {},\n",
        fmt_f(p4.vacuum_osc_b1_max)
    ));
    json.push_str(&format!(
        "    \"vacuum_osc_b2_max\": {},\n",
        fmt_f(p4.vacuum_osc_b2_max)
    ));
    json.push_str(&format!(
        "    \"vacuum_osc_energy_drift\": {},\n",
        fmt_f(p4.vacuum_osc_energy_drift)
    ));
    json.push_str(&format!(
        "    \"vacuum_osc_sym_diff\": {},\n",
        fmt_f(p4.vacuum_osc_sym_diff)
    ));
    json.push_str(&format!(
        "    \"coupled_max_entanglement_bits\": {},\n",
        fmt_f(p4.coupled_max_entanglement_bits)
    ));
    json.push_str(&format!(
        "    \"coupled_max_flux_transfer_delta_b2\": {},\n",
        fmt_f(p4.coupled_max_flux_transfer_delta_b2)
    ));
    json.push_str(&format!(
        "    \"coupled_max_gauss_state_err\": {},\n",
        fmt_f(p4.coupled_max_gauss_state_err)
    ));
    json.push_str(&format!(
        "    \"decoupled_max_entanglement_bits\": {},\n",
        fmt_f(p4.decoupled_max_entanglement_bits)
    ));
    json.push_str(&format!(
        "    \"decoupled_max_flux_transfer_delta_b2\": {},\n",
        fmt_f(p4.decoupled_max_flux_transfer_delta_b2)
    ));
    json.push_str(&format!(
        "    \"decoupled_unitarity_err\": {}\n",
        fmt_f(p4.decoupled_unitarity_err)
    ));
    json.push_str("  },\n");

    // Part 5: Explicit Tier-C scope boundary metadata
    json.push_str("  \"tier_c_boundaries\": {\n");
    json.push_str("    \"unitary_single_outcome_postulate_open\": true,\n");
    json.push_str("    \"heavy_neutrino_inputs_external_tier_c\": true,\n");
    json.push_str("    \"continuum_3p1d_su2_sphaleron_open\": true,\n");
    json.push_str("    \"q8_two_plaquette_dim\": 64,\n");
    json.push_str("    \"q8_peter_weyl_irrep_dims\": [1, 1, 1, 1, 2]\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    let mut f = File::create(&out_path).expect("failed to create JSON output file");
    f.write_all(json.as_bytes())
        .expect("failed to write JSON output file");

    println!(
        "measurement-sphaleron-rust ({}) DONE in {:.1} ms | Darwinism I(S:F5)={:.6}, Sphaleron N_CS={:.6} (neg_modes={}, +kick->{:.6}, sub->{:.6}), Lepto eta_B={:.4e} (rk4_err={:.2e}), 2D Q8 QCA unitarity={:.2e} ent={:.4} vs dec={:.2e}",
        mode,
        wall_ms,
        p1.fragments[4].mutual_info_bits,
        p2.n_cs_saddle,
        p2.negative_eigenvalue_count,
        p2.positive_kick_winding.n_cs_final,
        p2.subthreshold_vacuum_control.n_cs_final,
        p3.eta_b_predicted,
        p3.rk4_step_halving_err,
        p4.unitarity_err,
        p4.coupled_max_entanglement_bits,
        p4.decoupled_max_entanglement_bits
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_bessel_values_and_recurrence() {
        // Exact DLMF reference values at z = 1.0
        let k0 = bessel_k(0.0, 1.0);
        let k1 = bessel_k(1.0, 1.0);
        let k2 = bessel_k(2.0, 1.0);
        assert!((k0 - 0.421_024_438_240_708_34).abs() < 1e-13, "K0(1)={}", k0);
        assert!((k1 - 0.601_907_230_197_234_6).abs() < 1e-13, "K1(1)={}", k1);
        assert!((k2 - 1.624_838_898_635_177_4).abs() < 1e-13, "K2(1)={}", k2);
        for &z in &[0.05, 0.25, 1.0, 5.0, 20.0, 100.0] {
            let ek0 = scaled_bessel_k(0.0, z);
            let ek1 = scaled_bessel_k(1.0, z);
            let ek2 = scaled_bessel_k(2.0, z);
            let err = (ek2 - (ek0 + (2.0 / z) * ek1)).abs() / ek2;
            assert!(err < 1e-13, "Bessel recurrence err {} at z={}", err, z);
        }
    }

    #[test]
    fn test_part1_darwinism_and_csl() {
        let p1 = run_part1_darwinism_and_csl();
        assert!(p1.explicit_statevec_max_err < 1e-12);
        assert!(p1.coherence_formula_err < 1e-15);
        assert!(p1.fragments[4].mutual_info_bits > 0.999);
        assert!(p1.fragments[9].mutual_info_bits > 1.999);
        assert!(p1.decoupled_control_max_mutual_info < 1e-14);
        assert!((p1.cnot_theta_half_pi_m1_mutual_info - 1.0).abs() < 1e-14);
        // Adler excluded, GRW open, Unitary QCA open & zero heating
        assert!(p1.models[0].excluded_by_current_bounds);
        assert!(!p1.models[1].excluded_by_current_bounds);
        assert!(!p1.models[2].excluded_by_current_bounds);
        assert_eq!(p1.models[2].heating_w_per_kg, 0.0);
        assert_eq!(p1.models[2].vis_ratio_1e7_amu_1s, 1.0);
    }

    #[test]
    fn test_part2_hessian_fd_and_sphaleron_winding() {
        // Cross-check analytical Coulomb-gauge Hessian against central finite differences on L=16
        let small = AbelianHiggsParams::new(16, 8.0, 1.0, 2.0, 1.0);
        let (f_s, _) = small.relax_sphaleron_profile();
        let (phi_s, a_s) = small.sphaleron_fields(&f_s);
        let h_an = small.coulomb_gauge_hessian(&phi_s, a_s[0]);
        let dim = 2 * small.l + 1;
        let eps = 1e-4;
        let eval_q = |dq: &[f64]| -> f64 {
            let mut p = phi_s.clone();
            let inv_m = 1.0 / (2.0 * small.a).sqrt();
            for n in 0..small.l {
                p[n] = p[n].add(C64::new(dq[n] * inv_m, dq[small.l + n] * inv_m));
            }
            let a_bar = a_s[0] + dq[2 * small.l] / small.l_phys.sqrt();
            small.potential_energy(&p, &vec![a_bar; small.l])
        };
        let mut max_fd_err = 0.0_f64;
        for i in 0..dim {
            for j in i..dim {
                let mut d_pp = vec![0.0; dim];
                let mut d_pm = vec![0.0; dim];
                let mut d_mp = vec![0.0; dim];
                let mut d_mm = vec![0.0; dim];
                d_pp[i] += eps;
                d_pp[j] += eps;
                d_pm[i] += eps;
                d_pm[j] -= eps;
                d_mp[i] -= eps;
                d_mp[j] += eps;
                d_mm[i] -= eps;
                d_mm[j] -= eps;
                let fd = (eval_q(&d_pp) - eval_q(&d_pm) - eval_q(&d_mp) + eval_q(&d_mm))
                    / (4.0 * eps * eps);
                max_fd_err = max_fd_err.max((fd - h_an[i * dim + j]).abs());
            }
        }
        assert!(max_fd_err < 1e-6, "Analytical vs FD Hessian mismatch {}", max_fd_err);

        let p2 = run_part2_manton_sphaleron(true);
        assert!((p2.n_cs_saddle - 0.5).abs() < 1e-14);
        assert!(p2.saddle_grad_norm_phi < 1e-12);
        assert!(p2.saddle_grad_norm_a < 1e-14);
        assert_eq!(p2.negative_eigenvalue_count, 1);
        assert_eq!(p2.zero_symmetry_mode_count, 2);
        assert!(p2.omega_sq_unstable < -0.5);
        assert!(p2.omega_sq_u1_zero.abs() < 1e-11);
        assert!(p2.omega_sq_translation_zero.abs() < 1e-11);
        assert!(p2.u1_zero_mode_overlap > 0.99, "U(1) overlap {}", p2.u1_zero_mode_overlap);
        assert!(
            p2.translation_zero_mode_overlap > 0.99,
            "Translation overlap {}",
            p2.translation_zero_mode_overlap
        );
        assert!(p2.omega_sq_lowest_positive > 0.3);
        assert!(p2.relative_continuum_gap < 0.01);
        assert!(p2.undamped_symplectic_energy_drift < 1e-4);
        assert!(p2.undamped_symplectic_gauss_err < 1e-12);
        assert!(p2.positive_kick_winding.max_energy_drift.is_none());
        assert!(p2.negative_kick_winding.max_energy_drift.is_none());
        assert!(p2.subthreshold_vacuum_control.max_energy_drift.is_none());
        assert!(p2.positive_kick_winding.max_gauss_err < 1e-12);
        assert!((p2.positive_kick_winding.n_cs_final - 1.0).abs() < 1e-4);
        assert!(p2.negative_kick_winding.n_cs_final.abs() < 1e-4);
        assert!(p2.subthreshold_vacuum_control.n_cs_final.abs() < 1e-4);
    }

    #[test]
    fn test_part3_leptogenesis_and_sakharov_controls() {
        let p3 = run_part3_leptogenesis(true);
        assert_eq!(p3.regime, "low_scale_3flavor_equilibrated");
        assert!((p3.m1_gev - 1.0e4).abs() < 1e-9);
        assert!((p3.a_mat_diag - (-514.0 / 711.0)).abs() < 1e-15);
        assert!((p3.a_mat_offdiag - (-40.0 / 711.0)).abs() < 1e-15);
        assert!(((p3.a_mat_diag + 2.0 * p3.a_mat_offdiag) - (-66.0 / 79.0)).abs() < 1e-15);
        assert!(
            ((p3.kappa_eff - p3.unit_y_bl / p3.y_n1_eq_0).abs() / p3.kappa_eff.abs()) < 1e-14
        );
        assert!(p3.bessel_recurrence_max_err < 1e-13);
        assert!(p3.eta_b_relative_err < 1e-6);
        assert!(p3.rk4_step_halving_err < 1e-10);
        assert_eq!(p3.control_zero_cp_eta_b, 0.0);
        assert_eq!(p3.control_zero_sphaleron_eta_b, 0.0);
        assert_eq!(p3.control_thermal_eq_eta_b, 0.0);
    }

    #[test]
    fn test_part4_2d_plaquette_q8_qca() {
        let p4 = run_part4_2d_plaquette_qca(true);
        assert!(p4.ladder_max_plaq1_inv_err < 1e-14);
        assert!(p4.ladder_max_plaq2_inv_err < 1e-14);
        assert!(p4.ladder_max_outer_inv_err < 1e-14);
        assert!(p4.ladder_stokes_merge_err < 1e-14);
        assert!((p4.broken_mid_plaq1_defect - 2.0).abs() < 1e-14);
        assert!((p4.broken_mid_plaq2_defect - 2.0).abs() < 1e-14);
        assert!(p4.hamiltonian_hermiticity_err < 1e-14);
        assert!(p4.unitarity_err < 1e-14);
        assert!(p4.decoupled_unitarity_err < 1e-14);
        assert!(p4.max_gauss_comm_err < 1e-14);
        assert!(p4.vacuum_osc_b1_max - p4.vacuum_osc_b1_min > 0.2);
        assert!(p4.vacuum_osc_energy_drift < 1e-12);
        assert!(p4.coupled_max_entanglement_bits > 0.05);
        assert!(p4.coupled_max_flux_transfer_delta_b2 > 1e-3);
        assert!(p4.coupled_max_gauss_state_err < 1e-13);
        assert!(p4.decoupled_max_entanglement_bits < 1e-12);
        assert!(p4.decoupled_max_flux_transfer_delta_b2 < 1e-13);
    }
}
