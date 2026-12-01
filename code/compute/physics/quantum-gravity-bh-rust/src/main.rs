// Quantum Gravity, Nonsingular Bounces, Unitary Evaporation, and Hayden-Preskill Mirroring
//
// Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic):
//   Part 1: Exact 4-simplex / S^4 / 24-cell combinatorics, 4D Plebanski bivector closure &
//           simplicity, and 4D 16-cell star Hartle-Sorkin Regge vertex-translation Hessian
//           demonstrating exact flat-space 4D diffeomorphism zero modes vs O(eps^2) lifting.
//   Part 2: Exact RK4 holonomy-regularized FLRW cosmological bounce (radiation w=1/3 and stiff
//           matter w=1, with step-halving convergence and classical singular negative control)
//           plus nonsingular Hayward black-hole core Kretschmann ceiling 96/l_0^4 vs Schwarzschild.
//   Part 3: Exact deterministic many-body unitary black-hole evaporation and dynamical Page curves
//           on N=10 qubits (1024-dim) and N=6 qutrits (729-dim) vs Hawking thermal negative control.
//   Part 4: Exact 10-qubit dynamical Hayden-Preskill information mirroring across the Page time
//           (mutual information jump I(R:Rad) and exact decoupling trace distance) vs young-BH control.
//   Part 5: Honest Tier-C scope ledger and perturbative 4D gravity non-renormalizability table.
//
// CLI: --mode full|smoke [--out <path>]

use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =========================================================================
// CLI & Formatting Utilities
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

fn fmt_f(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    let v = if x.abs() < 1e-300 { 0.0 } else { x };
    format!("{:.15e}", v)
}

fn fmt_opt_f(x: Option<f64>) -> String {
    match x {
        Some(v) => fmt_f(v),
        None => "null".to_string(),
    }
}

fn clean_zero(x: f64) -> f64 {
    if x.abs() < 1e-16 { 0.0 } else { x }
}

fn clean_nonneg(x: f64) -> f64 {
    assert!(
        x > -1e-12,
        "unexpectedly negative non-negative physical quantity: {x}"
    );
    if x <= 0.0 || x < 1e-16 { 0.0 } else { x }
}

// =========================================================================
// Complex Numbers & Real Symmetric Jacobi Eigensolver
// =========================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        C64 { re, im }
    }

    #[inline]
    fn from_polar(theta: f64) -> Self {
        C64 {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn conj(self) -> Self {
        C64 {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        C64 {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        C64 {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        C64 {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        C64 {
            re: self.re * s,
            im: self.im * s,
        }
    }
}

/// Real symmetric cyclic Jacobi eigensolver returning eigenvalues sorted ascending.
fn sym_eigenvalues(n: usize, mat: &[f64]) -> Vec<f64> {
    assert_eq!(mat.len(), n * n);
    if n == 0 {
        return Vec::new();
    }
    if n == 1 {
        return vec![mat[0]];
    }
    let mut a = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..n {
            a[i * n + j] = 0.5 * (mat[i * n + j] + mat[j * n + i]);
        }
    }

    let max_sweeps = 120;
    for _ in 0..max_sweeps {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let v = a[p * n + q].abs();
                if v > max_off {
                    max_off = v;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() <= 1e-16 {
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
                }
            }
        }
    }

    let mut eigs: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    eigs.sort_by(|x, y| x.partial_cmp(y).unwrap());
    eigs
}

/// Eigenvalues of an n x n complex Hermitian matrix via exact 2n x 2n real symmetric lift
/// M = [[Re H, -Im H], [Im H, Re H]] (each real eigenvalue appears with multiplicity 2).
fn hermitian_eigenvalues(n: usize, h: &[C64]) -> Vec<f64> {
    assert_eq!(h.len(), n * n);
    let m = 2 * n;
    let mut rmat = vec![0.0_f64; m * m];
    for i in 0..n {
        for j in 0..n {
            // Symmetrize Hermitian part explicitly
            let hij = h[i * n + j].add(h[j * n + i].conj()).scale(0.5);
            rmat[i * m + j] = hij.re;
            rmat[i * m + (n + j)] = -hij.im;
            rmat[(n + i) * m + j] = hij.im;
            rmat[(n + i) * m + (n + j)] = hij.re;
        }
    }
    let eigs2 = sym_eigenvalues(m, &rmat);
    let mut eigs = Vec::with_capacity(n);
    for k in 0..n {
        eigs.push(0.5 * (eigs2[2 * k] + eigs2[2 * k + 1]));
    }
    eigs
}

fn von_neumann_entropy_from_eigs(eigs: &[f64]) -> f64 {
    let mut s = 0.0_f64;
    for &lam in eigs {
        if lam > 1e-15 {
            s -= lam * lam.ln();
        }
    }
    clean_zero(s)
}

// =========================================================================
// PART 1: 4D 4-Simplex / S^4 / 24-Cell Bivector Closure & 4D Regge Diffeo
// =========================================================================

type Vec4 = [f64; 4];
type Mat4 = [[f64; 4]; 4];

fn v4_sub(a: Vec4, b: Vec4) -> Vec4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

fn v4_wedge(u: Vec4, v: Vec4) -> Mat4 {
    let mut m = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            m[i][j] = u[i] * v[j] - u[j] * v[i];
        }
    }
    m
}

fn tri_bivector(p: Vec4, q: Vec4, r: Vec4) -> Mat4 {
    v4_wedge(v4_sub(q, p), v4_sub(r, p))
}

fn mat4_add(a: Mat4, b: Mat4) -> Mat4 {
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[i][j] + b[i][j];
        }
    }
    out
}

fn mat4_frob(a: Mat4) -> f64 {
    let mut s = 0.0_f64;
    for row in &a {
        for &val in row {
            s += val * val;
        }
    }
    s.sqrt()
}

fn mat4_antisym_err(a: Mat4) -> f64 {
    let mut s = 0.0_f64;
    for i in 0..4 {
        for j in 0..4 {
            let d = a[i][j] + a[j][i];
            s += d * d;
        }
    }
    s.sqrt()
}

/// Exact Plebanski wedge pairing (1/4) eps^{ijkl} B_{ij} B'_{kl} = det([u,v,x,y]) for B=u^v, B'=x^y.
fn plebanski_pair(a: Mat4, b: Mat4) -> f64 {
    a[0][1] * b[2][3] - a[0][2] * b[1][3] + a[0][3] * b[1][2] + a[1][2] * b[0][3]
        - a[1][3] * b[0][2]
        + a[2][3] * b[0][1]
}

/// Exact 4x4 Gauss-Jordan inverse and determinant with partial pivoting.
fn invert_4x4(m: [[f64; 4]; 4]) -> ([[f64; 4]; 4], f64) {
    let mut aug = [[0.0_f64; 8]; 4];
    for i in 0..4 {
        for j in 0..4 {
            aug[i][j] = m[i][j];
            aug[i][4 + j] = if i == j { 1.0 } else { 0.0 };
        }
    }
    let mut det = 1.0_f64;
    for col in 0..4 {
        let mut piv = col;
        let mut max_v = aug[col][col].abs();
        for r in (col + 1)..4 {
            if aug[r][col].abs() > max_v {
                max_v = aug[r][col].abs();
                piv = r;
            }
        }
        assert!(max_v > 1e-14, "singular 4x4 Gram matrix");
        if piv != col {
            aug.swap(piv, col);
            det = -det;
        }
        let diag = aug[col][col];
        det *= diag;
        for c in 0..8 {
            aug[col][c] /= diag;
        }
        for r in 0..4 {
            if r != col {
                let factor = aug[r][col];
                if factor.abs() > 0.0 {
                    for c in 0..8 {
                        aug[r][c] -= factor * aug[col][c];
                    }
                }
            }
        }
    }
    let mut inv = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            inv[i][j] = aug[i][4 + j];
        }
    }
    (inv, det)
}

/// Heron area of a triangle given squared side lengths (s01, s02, s12).
fn tri_area_from_sq(s01: f64, s02: f64, s12: f64) -> f64 {
    let val = 2.0 * (s01 * s02 + s02 * s12 + s12 * s01) - s01 * s01 - s02 * s02 - s12 * s12;
    assert!(val > 0.0, "degenerate triangle Heron argument: {val}");
    0.25 * val.sqrt()
}

/// Given squared edge lengths lsq[a][b] for a,b in 0..5 of a 4-simplex, returns:
/// (volume, dihedral_angles[a][b]) where dihedral_angles[a][b] (a != b) is the interior
/// dihedral angle between facets opposite vertices a and b (hinge = triangle excluding {a,b}).
fn simplex4_geom(lsq: &[[f64; 5]; 5]) -> (f64, [[f64; 5]; 5]) {
    let mut gram = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            gram[i][j] = 0.5 * (lsq[0][i + 1] + lsq[0][j + 1] - lsq[i + 1][j + 1]);
        }
    }
    let (pinv, det) = invert_4x4(gram);
    assert!(det > 0.0, "non-positive 4-simplex Gram det: {det}");
    let vol = det.sqrt() / 24.0;

    // 5x5 outward-normal Gram matrix N_{ab} = n_a . n_b
    let mut nmat = [[0.0_f64; 5]; 5];
    let mut sum_all = 0.0_f64;
    for i in 0..4 {
        let mut row_sum = 0.0_f64;
        for j in 0..4 {
            nmat[i + 1][j + 1] = pinv[i][j];
            row_sum += pinv[i][j];
        }
        nmat[0][i + 1] = -row_sum;
        nmat[i + 1][0] = -row_sum;
        sum_all += row_sum;
    }
    nmat[0][0] = sum_all;

    let mut dih = [[0.0_f64; 5]; 5];
    for a in 0..5 {
        for b in (a + 1)..5 {
            let cos_th = (-nmat[a][b] / (nmat[a][a] * nmat[b][b]).sqrt()).clamp(-1.0, 1.0);
            let th = cos_th.acos();
            dih[a][b] = th;
            dih[b][a] = th;
        }
    }
    (vol, dih)
}

struct ReggeStarEval {
    s_hartle_sorkin: f64,
    s_interior_only: f64,
    total_volume: f64,
    mean_int_deficit: f64,
    max_abs_int_deficit: f64,
}

/// Evaluate the 4D 16-cell vertex star (1 interior vertex x, 8 boundary vertices +/- e_mu,
/// 16 4-simplices, 24 interior hinges, 32 boundary hinges) with boundary squared length 2*(1-alpha).
fn eval_16cell_regge_star(x: Vec4, alpha: f64) -> ReggeStarEval {
    // Vertices: 0 is interior x; 1 + 2*mu is +e_mu; 2 + 2*mu is -e_mu.
    let mut bnd = [[0.0_f64; 4]; 8];
    for mu in 0..4 {
        bnd[2 * mu][mu] = 1.0;
        bnd[2 * mu + 1][mu] = -1.0;
    }

    // Helper: squared length between any two vertices in 0..9
    let mut vlsq = [[0.0_f64; 9]; 9];
    for b in 0..8 {
        let d = v4_sub(x, bnd[b]);
        let l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + d[3] * d[3];
        vlsq[0][1 + b] = l2;
        vlsq[1 + b][0] = l2;
    }
    let l2_bnd = 2.0 * (1.0 - alpha);
    for b1 in 0..8 {
        for b2 in (b1 + 1)..8 {
            // Orthogonal boundary vertices (different coordinate axes) are connected by edges
            if (b1 / 2) != (b2 / 2) {
                vlsq[1 + b1][1 + b2] = l2_bnd;
                vlsq[1 + b2][1 + b1] = l2_bnd;
            }
        }
    }

    // Accumulate dihedral angles at the 24 interior hinges and 32 boundary hinges.
    // Interior hinge key: (mu < nu, s_mu in 0..2, s_nu in 0..2) -> 6 * 4 = 24
    let pair_idx = |mu: usize, nu: usize| -> usize {
        match (mu, nu) {
            (0, 1) => 0,
            (0, 2) => 1,
            (0, 3) => 2,
            (1, 2) => 3,
            (1, 3) => 4,
            (2, 3) => 5,
            _ => unreachable!(),
        }
    };
    let mut int_angle_sum = [0.0_f64; 24];
    let mut int_area = [0.0_f64; 24];

    // Boundary hinge key: excluded axis rho in 0..4, signs of other 3 axes -> 4 * 8 = 32
    let mut bnd_angle_sum = [0.0_f64; 32];
    let mut bnd_area = [0.0_f64; 32];

    let mut total_volume = 0.0_f64;

    for mask in 0..16usize {
        let s0 = mask & 1;
        let s1 = (mask >> 1) & 1;
        let s2 = (mask >> 2) & 1;
        let s3 = (mask >> 3) & 1;
        let signs = [s0, s1, s2, s3];
        let verts = [0usize, 1 + s0, 3 + s1, 5 + s2, 7 + s3];

        let mut lsq = [[0.0_f64; 5]; 5];
        for a in 0..5 {
            for b in 0..5 {
                lsq[a][b] = vlsq[verts[a]][verts[b]];
            }
        }
        let (vol, dih) = simplex4_geom(&lsq);
        total_volume += vol;

        // 6 interior triangles of this simplex: opposite pairs (a, b) with 1 <= a < b <= 4
        // The triangle contains vertex 0 and the two axes NOT in {a-1, b-1}.
        for a in 1..5usize {
            for b in (a + 1)..5usize {
                let mut kept = [0usize; 2];
                let mut k = 0;
                for axis in 0..4usize {
                    if axis != a - 1 && axis != b - 1 {
                        kept[k] = axis;
                        k += 1;
                    }
                }
                let mu = kept[0];
                let nu = kept[1];
                let h_id = pair_idx(mu, nu) * 4 + signs[mu] * 2 + signs[nu];
                int_angle_sum[h_id] += dih[a][b];
                let v_mu = 1 + 2 * mu + signs[mu];
                let v_nu = 1 + 2 * nu + signs[nu];
                int_area[h_id] = tri_area_from_sq(vlsq[0][v_mu], vlsq[0][v_nu], vlsq[v_mu][v_nu]);
            }
        }

        // 4 boundary triangles of this simplex: opposite pairs (0, a) with a in 1..5
        // Excluded axis is rho = a - 1.
        for a in 1..5usize {
            let rho = a - 1;
            let mut sub_bits = 0usize;
            let mut bit_pos = 0usize;
            let mut b_verts = [0usize; 3];
            for axis in 0..4usize {
                if axis != rho {
                    if signs[axis] == 1 {
                        sub_bits |= 1 << bit_pos;
                    }
                    b_verts[bit_pos] = 1 + 2 * axis + signs[axis];
                    bit_pos += 1;
                }
            }
            let b_id = rho * 8 + sub_bits;
            bnd_angle_sum[b_id] += dih[0][a];
            bnd_area[b_id] = tri_area_from_sq(
                vlsq[b_verts[0]][b_verts[1]],
                vlsq[b_verts[0]][b_verts[2]],
                vlsq[b_verts[1]][b_verts[2]],
            );
        }
    }

    let mut s_int = 0.0_f64;
    let mut sum_def = 0.0_f64;
    let mut max_abs_def = 0.0_f64;
    for h in 0..24 {
        let eps = 2.0 * PI - int_angle_sum[h];
        s_int += int_area[h] * eps;
        sum_def += eps;
        max_abs_def = max_abs_def.max(eps.abs());
    }

    let mut s_bnd = 0.0_f64;
    for b in 0..32 {
        let k_b = PI - bnd_angle_sum[b];
        s_bnd += bnd_area[b] * k_b;
    }

    ReggeStarEval {
        s_hartle_sorkin: s_int + s_bnd,
        s_interior_only: s_int,
        total_volume,
        mean_int_deficit: sum_def / 24.0,
        max_abs_int_deficit: max_abs_def,
    }
}

/// Exact analytical Schlaefli gradient g_mu(x, alpha) = sum_{h int} (dA_h/dx_mu) * eps_h(x, alpha).
/// By the 4D Schlaefli identity (verified independently against 4th-order finite differences of S_HS),
/// g(x, alpha) == grad_x S_HS(x, alpha) identically, eliminating O(1/h^2) cancellation in Hess_x S_HS.
fn regge_schlaefli_grad(x: Vec4, alpha: f64) -> Vec4 {
    let bnd: [Vec4; 8] = [
        [1.0, 0.0, 0.0, 0.0],
        [-1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, -1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, -1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
        [0.0, 0.0, 0.0, -1.0],
    ];
    let mut vlsq = [[0.0_f64; 9]; 9];
    for b in 0..8 {
        let d = v4_sub(x, bnd[b]);
        let l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + d[3] * d[3];
        vlsq[0][1 + b] = l2;
        vlsq[1 + b][0] = l2;
    }
    let l2_bnd = 2.0 * (1.0 - alpha);
    for b1 in 0..8 {
        for b2 in (b1 + 1)..8 {
            if (b1 / 2) != (b2 / 2) {
                vlsq[1 + b1][1 + b2] = l2_bnd;
                vlsq[1 + b2][1 + b1] = l2_bnd;
            }
        }
    }
    let pair_idx = |mu: usize, nu: usize| -> usize {
        match (mu, nu) {
            (0, 1) => 0,
            (0, 2) => 1,
            (0, 3) => 2,
            (1, 2) => 3,
            (1, 3) => 4,
            (2, 3) => 5,
            _ => unreachable!(),
        }
    };
    let mut angle_sum = [0.0_f64; 24];
    for mask in 0..16usize {
        let signs = [mask & 1, (mask >> 1) & 1, (mask >> 2) & 1, (mask >> 3) & 1];
        let verts = [0, 1 + signs[0], 3 + signs[1], 5 + signs[2], 7 + signs[3]];
        let mut lsq = [[0.0_f64; 5]; 5];
        for a in 0..5 {
            for b in 0..5 {
                lsq[a][b] = vlsq[verts[a]][verts[b]];
            }
        }
        let (_, dih) = simplex4_geom(&lsq);
        for a in 1..5usize {
            for b in (a + 1)..5usize {
                let mut kept = [0usize; 2];
                let mut k = 0;
                for ax in 0..4 {
                    if ax != a - 1 && ax != b - 1 {
                        kept[k] = ax;
                        k += 1;
                    }
                }
                let h_id = pair_idx(kept[0], kept[1]) * 4 + signs[kept[0]] * 2 + signs[kept[1]];
                angle_sum[h_id] += dih[a][b];
            }
        }
    }

    let mut grad = [0.0_f64; 4];
    for ax1 in 0..4usize {
        for ax2 in (ax1 + 1)..4usize {
            for s1 in 0..2usize {
                for s2 in 0..2usize {
                    let h_id = pair_idx(ax1, ax2) * 4 + s1 * 2 + s2;
                    let eps_h = 2.0 * PI - angle_sum[h_id];
                    let b1 = bnd[2 * ax1 + s1];
                    let b2 = bnd[2 * ax2 + s2];
                    let d1 = v4_sub(x, b1);
                    let d2 = v4_sub(x, b2);
                    let s01 = d1[0] * d1[0] + d1[1] * d1[1] + d1[2] * d1[2] + d1[3] * d1[3];
                    let s02 = d2[0] * d2[0] + d2[1] * d2[1] + d2[2] * d2[2] + d2[3] * d2[3];
                    let area = tri_area_from_sq(s01, s02, l2_bnd);
                    let c1 = s02 + l2_bnd - s01;
                    let c2 = s01 + l2_bnd - s02;
                    for mu in 0..4 {
                        let da_dmu = (c1 * d1[mu] + c2 * d2[mu]) / (8.0 * area);
                        grad[mu] += da_dmu * eps_h;
                    }
                }
            }
        }
    }
    grad
}

/// Compute 4x4 Hessian of S_HS(x, alpha) at x = 0 via 4th-order central differences of the exact
/// Schlaefli gradient g(x, alpha) = grad_x S_HS(x, alpha).
fn regge_hessian_hs(alpha: f64) -> [[f64; 4]; 4] {
    let h = 2e-3_f64;
    let mut mat = [[0.0_f64; 4]; 4];
    for nu in 0..4 {
        let mut xm2 = [0.0; 4];
        let mut xm1 = [0.0; 4];
        let mut xp1 = [0.0; 4];
        let mut xp2 = [0.0; 4];
        xm2[nu] = -2.0 * h;
        xm1[nu] = -h;
        xp1[nu] = h;
        xp2[nu] = 2.0 * h;
        let gm2 = regge_schlaefli_grad(xm2, alpha);
        let gm1 = regge_schlaefli_grad(xm1, alpha);
        let gp1 = regge_schlaefli_grad(xp1, alpha);
        let gp2 = regge_schlaefli_grad(xp2, alpha);
        for mu in 0..4 {
            mat[mu][nu] = (gm2[mu] - 8.0 * gm1[mu] + 8.0 * gp1[mu] - gp2[mu]) / (12.0 * h);
        }
    }
    // Symmetrize to machine precision (check asymmetry < 1e-12)
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            assert!((mat[i][j] - mat[j][i]).abs() < 1e-11, "Hessian asymmetry");
            out[i][j] = 0.5 * (mat[i][j] + mat[j][i]);
        }
    }
    out
}

struct ReggeCurvatureRow {
    alpha: f64,
    deficit_eps: f64,
    max_abs_int_deficit: f64,
    hess_eigs: [f64; 4],
    mean_abs_eig: f64,
    eig_over_eps_sq: f64,
    s_interior_only: f64,
}

struct Part1Report {
    simplex4_f_vec: [usize; 4],
    sphere4_boundary_f_vec: [usize; 5],
    sphere4_euler_char: i64,
    cell24_f_vec: [usize; 4],
    cell24_euler_char: i64,
    unit_bivector_antisym_err: f64,
    unit_tetra_closure_err: f64,
    unit_diag_simplicity_err: f64,
    unit_offdiag_simplicity_err: f64,
    unit_volume_v4: f64,
    unit_opposite_wedge_pairing: f64,
    aniso_tetra_closure_err: f64,
    aniso_simplicity_err: f64,
    aniso_volume_v4: f64,
    aniso_opposite_wedge_pairing: f64,
    flat_star_total_volume: f64,
    schlaefli_identity_err: f64,
    flat_regge_max_abs_eig: f64,
    flat_regge_eigs: [f64; 4],
    curved_sweep: Vec<ReggeCurvatureRow>,
    fitted_scaling_exponent: f64,
}

fn check_simplex_bivectors(scales: [f64; 4]) -> (f64, f64, f64, f64, f64, f64) {
    let verts: [Vec4; 5] = [
        [0.0, 0.0, 0.0, 0.0],
        [scales[0], 0.0, 0.0, 0.0],
        [0.0, scales[1], 0.0, 0.0],
        [0.0, 0.0, scales[2], 0.0],
        [0.0, 0.0, 0.0, scales[3]],
    ];
    let tets: [[usize; 4]; 5] = [
        [1, 2, 3, 4],
        [0, 2, 3, 4],
        [0, 1, 3, 4],
        [0, 1, 2, 4],
        [0, 1, 2, 3],
    ];
    let mut max_antisym = 0.0_f64;
    let mut max_closure = 0.0_f64;
    let mut max_diag = 0.0_f64;
    let mut max_offdiag = 0.0_f64;

    for &[p, q, r, s] in &tets {
        let faces = [
            tri_bivector(verts[q], verts[r], verts[s]),
            tri_bivector(verts[p], verts[s], verts[r]),
            tri_bivector(verts[p], verts[q], verts[s]),
            tri_bivector(verts[p], verts[r], verts[q]),
        ];
        let mut sum = [[0.0_f64; 4]; 4];
        for f in &faces {
            max_antisym = max_antisym.max(mat4_antisym_err(*f));
            sum = mat4_add(sum, *f);
        }
        max_closure = max_closure.max(mat4_frob(sum));
        for i in 0..4 {
            for j in 0..4 {
                let pair_val = plebanski_pair(faces[i], faces[j]).abs();
                if i == j {
                    max_diag = max_diag.max(pair_val);
                } else {
                    max_offdiag = max_offdiag.max(pair_val);
                }
            }
        }
    }
    let b012 = tri_bivector(verts[0], verts[1], verts[2]);
    let b034 = tri_bivector(verts[0], verts[3], verts[4]);
    let opp_pair = plebanski_pair(b012, b034);
    let v4 = (scales[0] * scales[1] * scales[2] * scales[3]) / 24.0;
    (
        max_antisym,
        max_closure,
        max_diag,
        max_offdiag,
        v4,
        opp_pair,
    )
}

fn run_part1_simplicial_regge() -> Part1Report {
    let (u_anti, u_clos, u_diag, u_off, u_v4, u_opp) = check_simplex_bivectors([1.0, 1.0, 1.0, 1.0]);
    let (_, a_clos, a_diag, a_off, a_v4, a_opp) = check_simplex_bivectors([1.3, 0.9, 1.7, 1.1]);
    assert!(u_anti < 1e-15 && u_clos < 1e-15 && u_diag < 1e-15 && u_off < 1e-15);
    assert!((u_opp - 24.0 * u_v4).abs() < 1e-14);
    assert!(a_clos < 1e-14 && a_diag.max(a_off) < 1e-14);
    assert!((a_opp - 24.0 * a_v4).abs() < 1e-13);

    // Direct 4D Schlaefli identity verification on a displaced curved 4-simplex:
    // Compare 4th-order finite difference of full S_HS against the analytical Schlaefli gradient.
    let x_disp = [0.07, -0.05, 0.04, -0.03];
    let alpha_test = 0.03;
    let dh = 5e-4;
    let g_schlaefli = regge_schlaefli_grad(x_disp, alpha_test);
    let mut max_schlaefli_err = 0.0_f64;
    for mu in 0..4 {
        let mut xm2 = x_disp;
        let mut xm1 = x_disp;
        let mut xp1 = x_disp;
        let mut xp2 = x_disp;
        xm2[mu] -= 2.0 * dh;
        xm1[mu] -= dh;
        xp1[mu] += dh;
        xp2[mu] += 2.0 * dh;
        let ds_fd = (eval_16cell_regge_star(xm2, alpha_test).s_hartle_sorkin
            - 8.0 * eval_16cell_regge_star(xm1, alpha_test).s_hartle_sorkin
            + 8.0 * eval_16cell_regge_star(xp1, alpha_test).s_hartle_sorkin
            - eval_16cell_regge_star(xp2, alpha_test).s_hartle_sorkin)
            / (12.0 * dh);
        max_schlaefli_err = max_schlaefli_err.max((ds_fd - g_schlaefli[mu]).abs());
    }
    assert!(
        max_schlaefli_err < 1e-10,
        "4D Schlaefli gradient identity error too large: {max_schlaefli_err}"
    );

    // Direct finite-displacement flatness check: S_HS(x, 0) is strictly constant under vertex translation
    let flat_eval = eval_16cell_regge_star([0.0; 4], 0.0);
    let flat_disp = eval_16cell_regge_star(x_disp, 0.0);
    assert!(
        (flat_disp.s_hartle_sorkin - flat_eval.s_hartle_sorkin).abs() < 1e-13,
        "Flat S_HS must be invariant under finite vertex translation"
    );
    let flat_star_total_volume = flat_eval.total_volume;
    assert!((flat_star_total_volume - 2.0 / 3.0).abs() < 1e-14);
    assert!(flat_eval.max_abs_int_deficit < 1e-14);
    let flat_h = regge_hessian_hs(0.0);
    let flat_slice: Vec<f64> = flat_h.iter().flat_map(|r| r.iter().copied()).collect();
    let flat_eigs_v = sym_eigenvalues(4, &flat_slice);
    let flat_regge_eigs = [flat_eigs_v[0], flat_eigs_v[1], flat_eigs_v[2], flat_eigs_v[3]];
    let flat_regge_max_abs_eig = flat_regge_eigs
        .iter()
        .map(|v| v.abs())
        .fold(0.0_f64, f64::max);
    assert!(
        flat_regge_max_abs_eig < 1e-11,
        "Flat 4D Regge vertex-translation modes must vanish, got {flat_regge_max_abs_eig}"
    );

    // Curved background sweep alpha > 0 verifying strict O(eps^2) Bahr-Dittrich lift
    let alphas = [0.0025_f64, 0.005, 0.01, 0.02, 0.04];
    let mut curved_sweep = Vec::with_capacity(alphas.len());
    for &al in &alphas {
        let ev = eval_16cell_regge_star([0.0; 4], al);
        let hmat = regge_hessian_hs(al);
        let hslice: Vec<f64> = hmat.iter().flat_map(|r| r.iter().copied()).collect();
        let evs = sym_eigenvalues(4, &hslice);
        let arr = [evs[0], evs[1], evs[2], evs[3]];
        let mean_abs = arr.iter().map(|v| v.abs()).sum::<f64>() / 4.0;
        let eps = ev.mean_int_deficit;
        assert!(eps.abs() > 1e-4, "Curved star must have nonzero deficit");
        assert!(mean_abs > 1e-7, "Curved star must lift vertex-translation Hessian");
        curved_sweep.push(ReggeCurvatureRow {
            alpha: al,
            deficit_eps: eps,
            max_abs_int_deficit: ev.max_abs_int_deficit,
            hess_eigs: arr,
            mean_abs_eig: mean_abs,
            eig_over_eps_sq: mean_abs / (eps * eps),
            s_interior_only: ev.s_interior_only,
        });
    }

    // Fit log-log slope of mean_abs_eig vs |deficit_eps| on the two smallest alphas
    let r0 = &curved_sweep[0];
    let r1 = &curved_sweep[1];
    let fitted_scaling_exponent =
        (r1.mean_abs_eig / r0.mean_abs_eig).ln() / (r1.deficit_eps.abs() / r0.deficit_eps.abs()).ln();
    assert!(
        (fitted_scaling_exponent - 2.0).abs() < 0.05,
        "Expected O(eps^2) Bahr-Dittrich scaling, got exponent {fitted_scaling_exponent}"
    );

    Part1Report {
        simplex4_f_vec: [5, 10, 10, 5],
        sphere4_boundary_f_vec: [6, 15, 20, 15, 6],
        sphere4_euler_char: 6 - 15 + 20 - 15 + 6,
        cell24_f_vec: [24, 96, 96, 24],
        cell24_euler_char: 24 - 96 + 96 - 24,
        unit_bivector_antisym_err: u_anti,
        unit_tetra_closure_err: u_clos,
        unit_diag_simplicity_err: u_diag,
        unit_offdiag_simplicity_err: u_off,
        unit_volume_v4: u_v4,
        unit_opposite_wedge_pairing: u_opp,
        aniso_tetra_closure_err: a_clos,
        aniso_simplicity_err: a_diag.max(a_off),
        aniso_volume_v4: a_v4,
        aniso_opposite_wedge_pairing: a_opp,
        flat_star_total_volume,
        schlaefli_identity_err: max_schlaefli_err,
        flat_regge_max_abs_eig,
        flat_regge_eigs,
        curved_sweep,
        fitted_scaling_exponent,
    }
}

// =========================================================================
// PART 2: Holonomy-Regularized FLRW Bounce & Hayward Black-Hole Core
// =========================================================================

struct BounceBranchReport {
    eos_w: f64,
    rho_c: f64,
    dt: f64,
    n_steps: usize,
    a_initial: f64,
    a_bounce_min: f64,
    a_final: f64,
    h_initial: f64,
    h_at_bounce: f64,
    h_final: f64,
    rho_peak: f64,
    dot_h_bounce_sim: f64,
    dot_h_bounce_analytic: f64,
    max_constraint_err: f64,
    rk4_step_halving_err: f64,
    k_bounce_max: f64,
    k_bounce_analytic: f64,
    classical_singularity_time: f64,
    classical_k_near_singularity: f64,
}

fn integrate_holonomy_flrw(w: f64, rho_c: f64, t_total: f64, n_steps: usize) -> (f64, f64, f64, f64, f64, f64, f64, f64, f64) {
    let dt = t_total / (n_steps as f64);
    let mut a = 1.0_f64;
    let mut rho = 0.05_f64;
    let mut h = -(rho * (1.0 - rho / rho_c)).sqrt();

    let deriv = |a_v: f64, r_v: f64, h_v: f64| -> (f64, f64, f64) {
        let da = a_v * h_v;
        let dr = -3.0 * (1.0 + w) * h_v * r_v;
        let dh = -1.5 * (1.0 + w) * r_v * (1.0 - 2.0 * r_v / rho_c);
        (da, dr, dh)
    };

    let mut a_min = a;
    let mut rho_peak = rho;
    let mut h_at_peak = h;
    let mut dot_h_at_peak = 0.0_f64;
    let mut max_c_err = 0.0_f64;
    let mut k_max = 0.0_f64;

    for _ in 0..n_steps {
        let (_, _, dh_now) = deriv(a, rho, h);
        let c_err = (h * h - rho * (1.0 - rho / rho_c)).abs();
        max_c_err = max_c_err.max(c_err);
        let k_now = 12.0 * (h.powi(4) + (dh_now + h * h).powi(2));
        k_max = k_max.max(k_now);
        if rho > rho_peak {
            rho_peak = rho;
            a_min = a;
            h_at_peak = h;
            dot_h_at_peak = dh_now;
        }

        let (k1a, k1r, k1h) = deriv(a, rho, h);
        let (k2a, k2r, k2h) = deriv(
            a + 0.5 * dt * k1a,
            rho + 0.5 * dt * k1r,
            h + 0.5 * dt * k1h,
        );
        let (k3a, k3r, k3h) = deriv(
            a + 0.5 * dt * k2a,
            rho + 0.5 * dt * k2r,
            h + 0.5 * dt * k2h,
        );
        let (k4a, k4r, k4h) = deriv(a + dt * k3a, rho + dt * k3r, h + dt * k3h);

        a += (dt / 6.0) * (k1a + 2.0 * k2a + 2.0 * k3a + k4a);
        rho += (dt / 6.0) * (k1r + 2.0 * k2r + 2.0 * k3r + k4r);
        h += (dt / 6.0) * (k1h + 2.0 * k2h + 2.0 * k3h + k4h);
    }

    let c_err = (h * h - rho * (1.0 - rho / rho_c)).abs();
    max_c_err = max_c_err.max(c_err);
    (a, h, a_min, rho_peak, h_at_peak, dot_h_at_peak, max_c_err, k_max, rho)
}

fn run_bounce_eos(w: f64, n_steps: usize) -> BounceBranchReport {
    let rho_c = 1.0_f64;
    let rho_0 = 0.05_f64;
    let h_0 = -(rho_0 * (1.0 - rho_0 / rho_c)).sqrt();
    // Exact analytical time from rho_0 to bounce rho_c in holonomy FLRW:
    // H(t) = -(3/2)(1+w) sqrt(rho_c) * t / (1 + (9/4)(1+w)^2 rho_c t^2) ...
    // Actually exact solution: rho(t) = rho_c / (1 + (9/4)(1+w)^2 rho_c t^2)!!
    // Check: rho(0) = rho_c, 1 - rho/rho_c = c t^2 / (1 + c t^2), H^2 = rho_c c t^2 / (1 + c t^2)^2,
    // H = sqrt(rho_c c) t / (1 + c t^2), d rho / dt = -2 rho_c c t / (1 + c t^2)^2 = -2 sqrt(c/rho_c) H rho.
    // Match 2 sqrt(c/rho_c) = 3(1+w) => c = (9/4)(1+w)^2 rho_c!
    let c_rate = 2.25 * (1.0 + w) * (1.0 + w) * rho_c;
    let t_half = ((rho_c / rho_0 - 1.0) / c_rate).sqrt();
    let t_total = 2.0 * t_half;

    let (a_fin, h_fin, a_min, rho_peak, h_at_peak, dot_h_peak, max_c_err, k_max, _rho_fin) =
        integrate_holonomy_flrw(w, rho_c, t_total, n_steps);
    let (a_fin2, _, _, _, _, _, _, _, _) =
        integrate_holonomy_flrw(w, rho_c, t_total, n_steps * 2);

    let rk4_err = (a_fin - a_fin2).abs();
    let dot_h_analytic = 1.5 * (1.0 + w) * rho_c;
    let k_analytic = 12.0 * dot_h_analytic * dot_h_analytic;

    // Classical FLRW singular negative control starting from same rho_0 with H_class = -sqrt(rho_0):
    // a_class(t) = (1 - t / t_sing)^{2 / (3(1+w))}, t_sing = 2 / (3(1+w) sqrt(rho_0)).
    // Evaluate near singularity at delta_t = 1e-5 * t_sing:
    let t_sing = 2.0 / (3.0 * (1.0 + w) * rho_0.sqrt());
    let eps_t = 1e-5 * t_sing;
    let h_sing = -2.0 / (3.0 * (1.0 + w) * eps_t);
    let dot_h_sing = -1.5 * (1.0 + w) * h_sing * h_sing;
    let k_sing = 12.0 * (h_sing.powi(4) + (dot_h_sing + h_sing * h_sing).powi(2));

    assert!(max_c_err < 1e-12, "Holonomy Friedmann constraint error {max_c_err}");
    assert!(rk4_err < 1e-10, "RK4 step-halving convergence error {rk4_err}");
    assert!((rho_peak - rho_c).abs() < 1e-6, "Bounce peak density mismatch {rho_peak}");
    assert!(h_0 < 0.0 && h_fin > 0.0 && h_at_peak.abs() < 1e-3);
    assert!((dot_h_peak - dot_h_analytic).abs() < 1e-5);
    assert!(k_sing > 1e14 * k_max);

    BounceBranchReport {
        eos_w: w,
        rho_c,
        dt: t_total / (n_steps as f64),
        n_steps,
        a_initial: 1.0,
        a_bounce_min: a_min,
        a_final: a_fin,
        h_initial: h_0,
        h_at_bounce: h_at_peak,
        h_final: h_fin,
        rho_peak,
        dot_h_bounce_sim: dot_h_peak,
        dot_h_bounce_analytic: dot_h_analytic,
        max_constraint_err: max_c_err,
        rk4_step_halving_err: rk4_err,
        k_bounce_max: k_max,
        k_bounce_analytic: k_analytic,
        classical_singularity_time: t_sing,
        classical_k_near_singularity: k_sing,
    }
}

struct HaywardRadialRow {
    r_over_rs: f64,
    r: f64,
    f_hayward: f64,
    k_hayward: f64,
    k_schwarzschild: Option<f64>,
    k_ratio_schw_over_hayward: Option<f64>,
}

struct HaywardCoreReport {
    mass_gm: f64,
    r_s: f64,
    l_0: f64,
    r_outer_horizon: f64,
    r_inner_horizon: f64,
    k_core_zero: f64,
    k_core_analytic_96_over_l0_4: f64,
    k_max_across_sweep: f64,
    exterior_10rs_rel_err: f64,
    schw_k_at_1e4_rs: f64,
    sweep: Vec<HaywardRadialRow>,
}

fn hayward_f(mu: f64, l0: f64, r: f64) -> f64 {
    let c = mu * l0 * l0;
    1.0 - (2.0 * mu * r * r) / (r * r * r + c)
}

fn hayward_kretschmann(mu: f64, l0: f64, r: f64) -> f64 {
    let c = mu * l0 * l0;
    let u = r * r * r;
    let d = u + c;
    let poly = u.powi(4) - 4.0 * u.powi(3) * c + 18.0 * u * u * c * c - 2.0 * u * c.powi(3)
        + 2.0 * c.powi(4);
    48.0 * mu * mu * poly / d.powi(6)
}

fn bisect_root<F: Fn(f64) -> f64>(f: F, mut lo: f64, mut hi: f64) -> f64 {
    let mut flo = f(lo);
    let fhi = f(hi);
    assert!(flo * fhi <= 0.0, "bisect bracket does not straddle root");
    for _ in 0..100 {
        let mid = 0.5 * (lo + hi);
        let fmid = f(mid);
        if flo * fmid <= 0.0 {
            hi = mid;
        } else {
            lo = mid;
            flo = fmid;
        }
    }
    0.5 * (lo + hi)
}

fn run_hayward_bh() -> HaywardCoreReport {
    let mu = 1.0_f64;
    let r_s = 2.0 * mu;
    let l_0 = 0.1_f64;
    let k_analytic = 96.0 / l_0.powi(4);

    // f(0) = 1 > 0, f(0.5) < 0, f(r_s) > 0: inner Cauchy horizon in (0, 0.5), outer horizon in (0.5, r_s)
    let r_inner = bisect_root(|r| hayward_f(mu, l_0, r), 1e-4, 0.5);
    let r_outer = bisect_root(|r| hayward_f(mu, l_0, r), 0.5, r_s);
    assert!(hayward_f(mu, l_0, r_outer).abs() < 1e-14);
    assert!(hayward_f(mu, l_0, r_inner).abs() < 1e-14);

    let ratios = [
        10.0_f64, 5.0, 2.0, 1.0, 0.5, 0.1, 1e-2, 1e-3, 1e-4, 0.0,
    ];
    let mut sweep = Vec::with_capacity(ratios.len());
    let mut k_max = 0.0_f64;
    for &rat in &ratios {
        let r = rat * r_s;
        let fh = hayward_f(mu, l_0, r);
        let kh = hayward_kretschmann(mu, l_0, r);
        k_max = k_max.max(kh);
        let ks = if r > 0.0 {
            Some(48.0 * mu * mu / r.powi(6))
        } else {
            None // classical Schwarzschild diverges to +infinity at r = 0
        };
        let k_ratio = ks.map(|v| v / kh);
        sweep.push(HaywardRadialRow {
            r_over_rs: rat,
            r,
            f_hayward: fh,
            k_hayward: kh,
            k_schwarzschild: ks,
            k_ratio_schw_over_hayward: k_ratio,
        });
    }

    let k_core_zero = hayward_kretschmann(mu, l_0, 0.0);
    assert!((k_core_zero - k_analytic).abs() < 1e-9);
    assert!(k_max <= k_analytic + 1e-9);
    let ext_row = &sweep[0];
    let ext_ks = ext_row
        .k_schwarzschild
        .expect("exterior r = 10 r_s has finite Schwarzschild Kretschmann");
    let exterior_10rs_rel_err = ((ext_row.k_hayward / ext_ks) - 1.0).abs();
    // Exact asymptotic IR expansion: K_Hayward / K_Schw = 1 - 10 * (G M l_0^2) / r^3 + O(r^{-6})
    let asymp_pred = 10.0 * (mu * l_0 * l_0) / ext_row.r.powi(3);
    assert!((exterior_10rs_rel_err - asymp_pred).abs() < 1e-8);
    assert!(exterior_10rs_rel_err < 2e-5);
    let r_1e4_row = sweep
        .iter()
        .find(|row| (row.r_over_rs - 1e-4).abs() < 1e-12)
        .unwrap();
    let schw_1e4 = r_1e4_row
        .k_schwarzschild
        .expect("r = 1e-4 r_s has finite Schwarzschild Kretschmann");
    assert!(schw_1e4 > 1e20);

    HaywardCoreReport {
        mass_gm: mu,
        r_s,
        l_0,
        r_outer_horizon: r_outer,
        r_inner_horizon: r_inner,
        k_core_zero,
        k_core_analytic_96_over_l0_4: k_analytic,
        k_max_across_sweep: k_max,
        exterior_10rs_rel_err,
        schw_k_at_1e4_rs: schw_1e4,
        sweep,
    }
}

struct Part2Report {
    radiation_bounce: BounceBranchReport,
    stiff_bounce: BounceBranchReport,
    hayward_bh: HaywardCoreReport,
}

fn run_part2_bounces(mode: RunMode) -> Part2Report {
    let n_steps = match mode {
        RunMode::Smoke => 4000,
        RunMode::Full => 12000,
    };
    let radiation_bounce = run_bounce_eos(1.0 / 3.0, n_steps);
    let stiff_bounce = run_bounce_eos(1.0, n_steps);
    let hayward_bh = run_hayward_bh();
    Part2Report {
        radiation_bounce,
        stiff_bounce,
        hayward_bh,
    }
}

// =========================================================================
// PART 3: Deterministic Many-Body Unitary Evaporation & Page Curves
// =========================================================================

const PHI_GOLD: f64 = 1.6180339887498949;
const SQRT_2: f64 = 1.4142135623730951;
const SQRT_3: f64 = 1.7320508075688772;
const SQRT_7: f64 = 2.6457513110645907;

/// Deterministic 2x2 SU(2) gate built from exact irrational phases (zero PRNG).
fn det_su2(tag: usize) -> [[C64; 2]; 2] {
    let t = (tag as f64) + 1.0;
    let alpha = (t * PHI_GOLD) % (2.0 * PI);
    let beta = ((t * SQRT_2 + 0.37) % 1.0) * PI;
    let gamma = (t * SQRT_3) % (2.0 * PI);
    let cb = beta.cos();
    let sb = beta.sin();
    let ep = C64::from_polar(alpha + gamma);
    let em = C64::from_polar(alpha - gamma);
    [
        [ep.scale(cb), em.scale(sb)],
        [em.conj().scale(-sb), ep.conj().scale(cb)],
    ]
}

/// Apply an exact 2-qubit entangling deterministic unitary U_2(tag) on qubits (q1, q2) of a state vector.
fn apply_2qubit_gate(state: &mut [C64], n_qubits: usize, q1: usize, q2: usize, tag: usize) {
    assert!(q1 < n_qubits && q2 < n_qubits && q1 != q2);
    let u_a = det_su2(tag * 4 + 1);
    let u_b = det_su2(tag * 4 + 2);
    let u_c = det_su2(tag * 4 + 3);
    let u_d = det_su2(tag * 4 + 4);
    let t = (tag as f64) + 1.0;
    let chi = 0.65 + 0.55 * ((t * SQRT_7) % 1.0); // strong entangling swap angle
    let psi = 1.15 + 1.45 * ((t * PHI_GOLD) % 1.0); // non-Clifford CPHASE angle
    let c_chi = chi.cos();
    let s_chi = chi.sin();
    let e_psi = C64::from_polar(psi);

    let dim = state.len();
    let b1 = 1usize << q1;
    let b2 = 1usize << q2;
    for base in 0..dim {
        if (base & b1) != 0 || (base & b2) != 0 {
            continue;
        }
        let i00 = base;
        let i01 = base | b2;
        let i10 = base | b1;
        let i11 = base | b1 | b2;
        let v = [state[i00], state[i01], state[i10], state[i11]];

        // Step 1: (u_a x u_b)
        let mut t1 = [C64::ZERO; 4];
        for r1 in 0..2 {
            for r2 in 0..2 {
                let mut acc = C64::ZERO;
                for c1 in 0..2 {
                    for c2 in 0..2 {
                        acc = acc.add(u_a[r1][c1].mul(u_b[r2][c2]).mul(v[c1 * 2 + c2]));
                    }
                }
                t1[r1 * 2 + r2] = acc;
            }
        }
        // Step 2: ISWAP_frac(chi) on (01, 10) + CPHASE(psi) on 11
        let t2 = [
            t1[0],
            t1[1].scale(c_chi).add(C64::new(0.0, s_chi).mul(t1[2])),
            C64::new(0.0, s_chi).mul(t1[1]).add(t1[2].scale(c_chi)),
            e_psi.mul(t1[3]),
        ];
        // Step 3: (u_c x u_d)
        let mut out = [C64::ZERO; 4];
        for r1 in 0..2 {
            for r2 in 0..2 {
                let mut acc = C64::ZERO;
                for c1 in 0..2 {
                    for c2 in 0..2 {
                        acc = acc.add(u_c[r1][c1].mul(u_d[r2][c2]).mul(t2[c1 * 2 + c2]));
                    }
                }
                out[r1 * 2 + r2] = acc;
            }
        }
        state[i00] = out[0];
        state[i01] = out[1];
        state[i10] = out[2];
        state[i11] = out[3];
    }
}

/// Apply D_scram deterministic brickwork layers on the subset `active_qubits`.
fn scramble_qubits(state: &mut [C64], n_qubits: usize, active: &[usize], layers: usize, step_tag: usize) {
    let m = active.len();
    if m < 2 {
        return;
    }
    for l in 0..layers {
        let start = l % 2;
        let mut idx = start;
        while idx + 1 < m {
            let q1 = active[idx];
            let q2 = active[idx + 1];
            let tag = step_tag * 1009 + l * 97 + idx * 17 + q1 * 7 + q2 * 3;
            apply_2qubit_gate(state, n_qubits, q1, q2, tag);
            idx += 2;
        }
        // Wrap-around bond for fast all-to-all scrambling on small m
        if m >= 3 && l % 2 == 1 {
            let q1 = active[m - 1];
            let q2 = active[0];
            let tag = step_tag * 1009 + l * 97 + 53 + q1 * 11 + q2 * 5;
            apply_2qubit_gate(state, n_qubits, q1, q2, tag);
        }
    }
}

/// Reduced density matrix of subset `sub` (ordered ascending) of an N-qubit pure state.
fn reduced_rho_qubits(state: &[C64], n_qubits: usize, sub: &[usize]) -> Vec<C64> {
    let k = sub.len();
    let d_sub = 1usize << k;
    let mut is_sub = vec![false; n_qubits];
    for &q in sub {
        is_sub[q] = true;
    }
    let mut comp = Vec::with_capacity(n_qubits - k);
    for q in 0..n_qubits {
        if !is_sub[q] {
            comp.push(q);
        }
    }
    let d_comp = 1usize << comp.len();

    // Map (sub_idx, comp_idx) -> full_idx
    let mut sub_masks = vec![0usize; d_sub];
    for a in 0..d_sub {
        let mut m = 0usize;
        for (bit, &q) in sub.iter().enumerate() {
            if (a >> bit) & 1 == 1 {
                m |= 1usize << q;
            }
        }
        sub_masks[a] = m;
    }
    let mut comp_masks = vec![0usize; d_comp];
    for c in 0..d_comp {
        let mut m = 0usize;
        for (bit, &q) in comp.iter().enumerate() {
            if (c >> bit) & 1 == 1 {
                m |= 1usize << q;
            }
        }
        comp_masks[c] = m;
    }

    let mut rho = vec![C64::ZERO; d_sub * d_sub];
    for a in 0..d_sub {
        for b in a..d_sub {
            let mut acc = C64::ZERO;
            let ma = sub_masks[a];
            let mb = sub_masks[b];
            for &mc in &comp_masks {
                acc = acc.add(state[ma | mc].mul(state[mb | mc].conj()));
            }
            rho[a * d_sub + b] = acc;
            rho[b * d_sub + a] = acc.conj();
        }
    }
    rho
}

/// Exact von Neumann entropy of subset `sub` of an N-qubit pure state (always diagonalizes smaller side).
fn subset_entropy_qubits(state: &[C64], n_qubits: usize, sub: &[usize]) -> f64 {
    if sub.is_empty() || sub.len() == n_qubits {
        return 0.0;
    }
    let target: Vec<usize> = if sub.len() * 2 <= n_qubits {
        sub.to_vec()
    } else {
        let mut is_sub = vec![false; n_qubits];
        for &q in sub {
            is_sub[q] = true;
        }
        (0..n_qubits).filter(|&q| !is_sub[q]).collect()
    };
    let d = 1usize << target.len();
    let rho = reduced_rho_qubits(state, n_qubits, &target);
    let eigs = hermitian_eigenvalues(d, &rho);
    von_neumann_entropy_from_eigs(&eigs)
}

/// Exact 3x3 deterministic SU(3) unitary via 3 Givens rotations + diagonal phases (zero PRNG).
fn det_su3(tag: usize) -> [[C64; 3]; 3] {
    let mut u = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        let ph = (((tag * 3 + i + 1) as f64) * PHI_GOLD) % (2.0 * PI);
        u[i][i] = C64::from_polar(ph);
    }
    let pairs = [(0usize, 1usize), (1, 2), (0, 2)];
    for (p_idx, &(a, b)) in pairs.iter().enumerate() {
        let g = det_su2(tag * 5 + p_idx + 1);
        let mut next = u;
        for col in 0..3 {
            next[a][col] = g[0][0].mul(u[a][col]).add(g[0][1].mul(u[b][col]));
            next[b][col] = g[1][0].mul(u[a][col]).add(g[1][1].mul(u[b][col]));
        }
        u = next;
    }
    u
}

/// Apply exact 2-qutrit entangling deterministic unitary on qutrits (q1, q2) of an N-qutrit state.
fn apply_2qutrit_gate(state: &mut [C64], pow3: &[usize], q1: usize, q2: usize, tag: usize) {
    let u_a = det_su3(tag * 4 + 1);
    let u_b = det_su3(tag * 4 + 2);
    let u_c = det_su3(tag * 4 + 3);
    let u_d = det_su3(tag * 4 + 4);
    let t = (tag as f64) + 1.0;
    let ph_int = 1.1 + 1.3 * ((t * SQRT_7) % 1.0);
    let ph_lin = 0.7 + 1.1 * ((t * SQRT_3) % 1.0);
    let swap_ang = 0.75 + 0.5 * ((t * SQRT_2) % 1.0);
    let cs = swap_ang.cos();
    let ss = swap_ang.sin();

    let s1 = pow3[q1];
    let s2 = pow3[q2];
    let dim = state.len();

    for base in 0..dim {
        if (base / s1) % 3 != 0 || (base / s2) % 3 != 0 {
            continue;
        }
        let mut idx = [0usize; 9];
        let mut v = [C64::ZERO; 9];
        for a in 0..3 {
            for b in 0..3 {
                let id = base + a * s1 + b * s2;
                idx[a * 3 + b] = id;
                v[a * 3 + b] = state[id];
            }
        }
        // Step 1: u_a x u_b
        let mut t1 = [C64::ZERO; 9];
        for r1 in 0..3 {
            for r2 in 0..3 {
                let mut acc = C64::ZERO;
                for c1 in 0..3 {
                    for c2 in 0..3 {
                        acc = acc.add(u_a[r1][c1].mul(u_b[r2][c2]).mul(v[c1 * 3 + c2]));
                    }
                }
                t1[r1 * 3 + r2] = acc;
            }
        }
        // Step 2: qutrit entangling controlled phase + partial swap on off-diagonal pairs
        let mut t2 = [C64::ZERO; 9];
        for a in 0..3 {
            for b in 0..3 {
                let ph = ph_int * ((a * b) as f64) + ph_lin * (((a + 2 * b) % 3) as f64);
                t2[a * 3 + b] = t1[a * 3 + b].mul(C64::from_polar(ph));
            }
        }
        let mut t3 = t2;
        for &(a, b) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            let iab = a * 3 + b;
            let iba = b * 3 + a;
            t3[iab] = t2[iab].scale(cs).add(C64::new(0.0, ss).mul(t2[iba]));
            t3[iba] = C64::new(0.0, ss).mul(t2[iab]).add(t2[iba].scale(cs));
        }
        // Step 3: u_c x u_d
        for r1 in 0..3 {
            for r2 in 0..3 {
                let mut acc = C64::ZERO;
                for c1 in 0..3 {
                    for c2 in 0..3 {
                        acc = acc.add(u_c[r1][c1].mul(u_d[r2][c2]).mul(t3[c1 * 3 + c2]));
                    }
                }
                state[idx[r1 * 3 + r2]] = acc;
            }
        }
    }
}

fn scramble_qutrits(state: &mut [C64], pow3: &[usize], active: &[usize], layers: usize, step_tag: usize) {
    let m = active.len();
    if m < 2 {
        return;
    }
    for l in 0..layers {
        let start = l % 2;
        let mut idx = start;
        while idx + 1 < m {
            let q1 = active[idx];
            let q2 = active[idx + 1];
            let tag = step_tag * 1013 + l * 89 + idx * 19 + q1 * 7 + q2 * 3;
            apply_2qutrit_gate(state, pow3, q1, q2, tag);
            idx += 2;
        }
        if m >= 3 && l % 2 == 1 {
            let q1 = active[m - 1];
            let q2 = active[0];
            let tag = step_tag * 1013 + l * 89 + 59 + q1 * 11 + q2 * 5;
            apply_2qutrit_gate(state, pow3, q1, q2, tag);
        }
    }
}

fn prefix_entropy_qutrits(state: &[C64], n_qutrits: usize, pow3: &[usize], t: usize) -> f64 {
    if t == 0 || t == n_qutrits {
        return 0.0;
    }
    let d_rad = pow3[t];
    let d_bh = pow3[n_qutrits - t];
    // state index = rad + d_rad * bh
    if d_rad <= d_bh {
        let mut rho = vec![C64::ZERO; d_rad * d_rad];
        for a in 0..d_rad {
            for b in a..d_rad {
                let mut acc = C64::ZERO;
                for c in 0..d_bh {
                    acc = acc.add(state[a + c * d_rad].mul(state[b + c * d_rad].conj()));
                }
                rho[a * d_rad + b] = acc;
                rho[b * d_rad + a] = acc.conj();
            }
        }
        let eigs = hermitian_eigenvalues(d_rad, &rho);
        von_neumann_entropy_from_eigs(&eigs)
    } else {
        let mut rho = vec![C64::ZERO; d_bh * d_bh];
        for a in 0..d_bh {
            for b in a..d_bh {
                let mut acc = C64::ZERO;
                for c in 0..d_rad {
                    acc = acc.add(state[c + a * d_rad].mul(state[c + b * d_rad].conj()));
                }
                rho[a * d_bh + b] = acc;
                rho[b * d_bh + a] = acc.conj();
            }
        }
        let eigs = hermitian_eigenvalues(d_bh, &rho);
        von_neumann_entropy_from_eigs(&eigs)
    }
}

/// Exact analytical Page (1993) entropy for Haar-random pure state on H_A x H_B.
fn page_analytic(d_a: usize, d_b: usize) -> f64 {
    let (m, n) = if d_a <= d_b { (d_a, d_b) } else { (d_b, d_a) };
    if m <= 1 {
        return 0.0;
    }
    let mut sum = 0.0_f64;
    for k in (n + 1)..=(m * n) {
        sum += 1.0 / (k as f64);
    }
    sum - ((m - 1) as f64) / (2.0 * (n as f64))
}

struct PageStepRow {
    t_emitted: usize,
    n_bh_remaining: usize,
    s_vn_unitary: f64,
    s_page_analytic: f64,
    s_hawking_thermal: f64,
    norm_err: f64,
}

struct EvaporationCurveReport {
    local_dim: usize,
    n_sites: usize,
    hilbert_dim: usize,
    scram_layers: usize,
    t_page: usize,
    s_initial: f64,
    s_peak_sim: f64,
    s_peak_page_analytic: f64,
    s_final_unitary: f64,
    s_final_hawking: f64,
    max_norm_err: f64,
    max_page_dev: f64,
    schmidt_consistency_err: f64,
    rows: Vec<PageStepRow>,
}

struct Part3Report {
    qubit_10_evap: EvaporationCurveReport,
    qutrit_6_evap: EvaporationCurveReport,
}

fn run_qubit_evaporation(n_sites: usize, layers: usize) -> EvaporationCurveReport {
    let dim = 1usize << n_sites;
    let mut state = vec![C64::ZERO; dim];
    state[0] = C64::ONE;

    // Initial pre-evaporation scrambling of the black hole into a pure typical state
    let all_sites: Vec<usize> = (0..n_sites).collect();
    scramble_qubits(&mut state, n_sites, &all_sites, layers, 1);

    let mut rows = Vec::with_capacity(n_sites + 1);
    let mut max_norm_err = 0.0_f64;
    let mut max_page_dev = 0.0_f64;
    let mut schmidt_err = 0.0_f64;

    for t in 0..=n_sites {
        let norm_sq: f64 = state.iter().map(|z| z.norm_sq()).sum();
        let n_err = (norm_sq - 1.0).abs();
        max_norm_err = max_norm_err.max(n_err);

        let rad: Vec<usize> = (0..t).collect();
        let s_vn = subset_entropy_qubits(&state, n_sites, &rad);

        // At the midpoint t = n_sites / 2, directly construct and diagonalize BOTH the 32x32
        // radiation density matrix rho_rad and the distinct 32x32 black-hole density matrix rho_bh
        // without complement redirection to verify exact Schmidt symmetry S(rad) == S(bh).
        if t == n_sites / 2 {
            let bh: Vec<usize> = (t..n_sites).collect();
            let rho_r = reduced_rho_qubits(&state, n_sites, &rad);
            let e_r = hermitian_eigenvalues(1 << rad.len(), &rho_r);
            let s_r = von_neumann_entropy_from_eigs(&e_r);
            let rho_b = reduced_rho_qubits(&state, n_sites, &bh);
            let e_b = hermitian_eigenvalues(1 << bh.len(), &rho_b);
            let s_b = von_neumann_entropy_from_eigs(&e_b);
            schmidt_err = (s_r - s_b).abs();
        }

        let d_rad = 1usize << t;
        let d_bh = 1usize << (n_sites - t);
        let s_page = page_analytic(d_rad, d_bh);
        let s_hawk = (t as f64) * 2.0_f64.ln();
        max_page_dev = max_page_dev.max((s_vn - s_page).abs());

        rows.push(PageStepRow {
            t_emitted: t,
            n_bh_remaining: n_sites - t,
            s_vn_unitary: s_vn,
            s_page_analytic: s_page,
            s_hawking_thermal: s_hawk,
            norm_err: n_err,
        });

        // Scramble remaining BH sites before next Hawking emission
        if t < n_sites {
            let rem: Vec<usize> = ((t + 1)..n_sites).collect();
            if rem.len() >= 2 {
                scramble_qubits(&mut state, n_sites, &rem, layers / 2 + 2, t + 10);
            }
        }
    }

    let t_page = n_sites / 2;
    let s_peak_sim = rows[t_page].s_vn_unitary;
    let s_peak_page = rows[t_page].s_page_analytic;
    let s_final_u = rows[n_sites].s_vn_unitary;
    let s_final_h = rows[n_sites].s_hawking_thermal;

    assert!(max_norm_err < 1e-12);
    assert!(rows[0].s_vn_unitary < 1e-13);
    assert!(s_final_u < 1e-13);
    assert!(s_peak_sim > rows[t_page + 1].s_vn_unitary);
    assert!(s_peak_sim > rows[t_page - 1].s_vn_unitary);
    assert!(max_page_dev < 0.25, "Qubit Page deviation too large: {max_page_dev}");

    EvaporationCurveReport {
        local_dim: 2,
        n_sites,
        hilbert_dim: dim,
        scram_layers: layers,
        t_page,
        s_initial: rows[0].s_vn_unitary,
        s_peak_sim,
        s_peak_page_analytic: s_peak_page,
        s_final_unitary: s_final_u,
        s_final_hawking: s_final_h,
        max_norm_err,
        max_page_dev,
        schmidt_consistency_err: schmidt_err,
        rows,
    }
}

fn run_qutrit_evaporation(n_sites: usize, layers: usize) -> EvaporationCurveReport {
    let mut pow3 = vec![1usize; n_sites + 1];
    for i in 0..n_sites {
        pow3[i + 1] = pow3[i] * 3;
    }
    let dim = pow3[n_sites];
    let mut state = vec![C64::ZERO; dim];
    state[0] = C64::ONE;

    let all_sites: Vec<usize> = (0..n_sites).collect();
    scramble_qutrits(&mut state, &pow3, &all_sites, layers, 1);

    let mut rows = Vec::with_capacity(n_sites + 1);
    let mut max_norm_err = 0.0_f64;
    let mut max_page_dev = 0.0_f64;
    let mut schmidt_err = 0.0_f64;

    for t in 0..=n_sites {
        let norm_sq: f64 = state.iter().map(|z| z.norm_sq()).sum();
        let n_err = (norm_sq - 1.0).abs();
        max_norm_err = max_norm_err.max(n_err);

        let s_vn = prefix_entropy_qutrits(&state, n_sites, &pow3, t);
        if t == n_sites / 2 {
            // Compute both d_rad and d_bh reduced density matrices explicitly at the midpoint (27x27 each)
            let d_mid = pow3[t];
            let mut rho_a = vec![C64::ZERO; d_mid * d_mid];
            let mut rho_b = vec![C64::ZERO; d_mid * d_mid];
            for a in 0..d_mid {
                for b in a..d_mid {
                    let mut aa = C64::ZERO;
                    let mut bb = C64::ZERO;
                    for c in 0..d_mid {
                        aa = aa.add(state[a + c * d_mid].mul(state[b + c * d_mid].conj()));
                        bb = bb.add(state[c + a * d_mid].mul(state[c + b * d_mid].conj()));
                    }
                    rho_a[a * d_mid + b] = aa;
                    rho_a[b * d_mid + a] = aa.conj();
                    rho_b[a * d_mid + b] = bb;
                    rho_b[b * d_mid + a] = bb.conj();
                }
            }
            let sa = von_neumann_entropy_from_eigs(&hermitian_eigenvalues(d_mid, &rho_a));
            let sb = von_neumann_entropy_from_eigs(&hermitian_eigenvalues(d_mid, &rho_b));
            schmidt_err = (sa - sb).abs();
        }

        let d_rad = pow3[t];
        let d_bh = pow3[n_sites - t];
        let s_page = page_analytic(d_rad, d_bh);
        let s_hawk = (t as f64) * 3.0_f64.ln();
        max_page_dev = max_page_dev.max((s_vn - s_page).abs());

        rows.push(PageStepRow {
            t_emitted: t,
            n_bh_remaining: n_sites - t,
            s_vn_unitary: s_vn,
            s_page_analytic: s_page,
            s_hawking_thermal: s_hawk,
            norm_err: n_err,
        });

        if t < n_sites {
            let rem: Vec<usize> = ((t + 1)..n_sites).collect();
            if rem.len() >= 2 {
                scramble_qutrits(&mut state, &pow3, &rem, layers / 2 + 2, t + 20);
            }
        }
    }

    let t_page = n_sites / 2;
    let s_peak_sim = rows[t_page].s_vn_unitary;
    let s_peak_page = rows[t_page].s_page_analytic;
    let s_final_u = rows[n_sites].s_vn_unitary;
    let s_final_h = rows[n_sites].s_hawking_thermal;

    assert!(max_norm_err < 1e-12);
    assert!(schmidt_err < 1e-12);
    assert!(rows[0].s_vn_unitary < 1e-13);
    assert!(s_final_u < 1e-13);
    assert!(s_peak_sim > rows[t_page + 1].s_vn_unitary);
    assert!(s_peak_sim > rows[t_page - 1].s_vn_unitary);
    assert!(max_page_dev < 0.25, "Qutrit Page deviation too large: {max_page_dev}");

    EvaporationCurveReport {
        local_dim: 3,
        n_sites,
        hilbert_dim: dim,
        scram_layers: layers,
        t_page,
        s_initial: rows[0].s_vn_unitary,
        s_peak_sim,
        s_peak_page_analytic: s_peak_page,
        s_final_unitary: s_final_u,
        s_final_hawking: s_final_h,
        max_norm_err,
        max_page_dev,
        schmidt_consistency_err: schmidt_err,
        rows,
    }
}

fn run_part3_evaporation(mode: RunMode) -> Part3Report {
    let layers = match mode {
        RunMode::Smoke => 6,
        RunMode::Full => 10,
    };
    let qubit_10_evap = run_qubit_evaporation(10, layers);
    let qutrit_6_evap = run_qutrit_evaporation(6, layers);
    Part3Report {
        qubit_10_evap,
        qutrit_6_evap,
    }
}

// =========================================================================
// PART 4: Dynamical Hayden-Preskill Mirroring vs Young-BH Control
// =========================================================================

struct HpStepRow {
    m_emitted: usize,
    delta_k_extra: i64,
    s_ref: f64,
    s_rad: f64,
    s_ref_rad: f64,
    mutual_info_nats: f64,
    mutual_info_bits: f64,
    decoupling_l1_dist: f64,
    hp_l1_bound: f64,
}

struct Part4Report {
    total_qubits: usize,
    diary_qubits: usize,
    old_bh_early_rad_qubits: usize,
    old_bh_initial_qubits: usize,
    old_bh_norm_err: f64,
    old_bh_rows: Vec<HpStepRow>,
    young_bh_norm_err: f64,
    young_bh_rows: Vec<HpStepRow>,
}

/// Direct full-basis computation of ||rho_{R B'} - rho_R x rho_{B'}||_1 when |B'| is small.
fn decoupling_l1_distance_direct(state: &[C64], n_qubits: usize, ref_q: usize, bp: &[usize]) -> f64 {
    if bp.is_empty() {
        return 0.0;
    }
    let mut sub = Vec::with_capacity(1 + bp.len());
    sub.push(ref_q);
    sub.extend_from_slice(bp);
    let d_bp = 1usize << bp.len();
    let d_tot = 2 * d_bp;
    let rho_rb = reduced_rho_qubits(state, n_qubits, &sub);
    let rho_r = reduced_rho_qubits(state, n_qubits, &[ref_q]);
    let rho_b = reduced_rho_qubits(state, n_qubits, bp);

    // Index in sub: bit 0 is ref_q, bits 1..=bp.len() are bp.
    let mut delta = vec![C64::ZERO; d_tot * d_tot];
    for r1 in 0..2 {
        for b1 in 0..d_bp {
            let i1 = r1 | (b1 << 1);
            for r2 in 0..2 {
                for b2 in 0..d_bp {
                    let i2 = r2 | (b2 << 1);
                    let prod = rho_r[r1 * 2 + r2].mul(rho_b[b1 * d_bp + b2]);
                    delta[i1 * d_tot + i2] = rho_rb[i1 * d_tot + i2].sub(prod);
                }
            }
        }
    }
    let eigs = hermitian_eigenvalues(d_tot, &delta);
    clean_nonneg(eigs.iter().map(|v| v.abs()).sum::<f64>())
}

/// Exact low-rank support projection for ||rho_{R B'} - rho_R x rho_{B'}||_1.
/// Since |Psi> on R x B' x Rad is pure, both rho_{R B'} and rho_R x rho_{B'} act strictly inside
/// H_R x span{|psi_{r, rad}>_{B'}} of rank r <= 2 * d_Rad. Two-pass Modified Gram-Schmidt builds
/// an orthonormal basis {|u_a>} of that support, projecting Delta onto a (2r) x (2r) Hermitian matrix
/// with the exact same nonzero spectrum.
fn decoupling_l1_distance_low_rank(
    state: &[C64],
    n_qubits: usize,
    ref_q: usize,
    bp: &[usize],
) -> f64 {
    if bp.is_empty() {
        return 0.0;
    }
    let mut rad = Vec::with_capacity(n_qubits - 1 - bp.len());
    for q in 0..n_qubits {
        if q != ref_q && !bp.contains(&q) {
            rad.push(q);
        }
    }
    let d_bp = 1usize << bp.len();
    let d_rad = 1usize << rad.len();
    let n_vec = 2 * d_rad;
    let mut psi = vec![vec![C64::ZERO; d_bp]; n_vec];

    for (idx, &amp) in state.iter().enumerate() {
        let r = (idx >> ref_q) & 1;
        let mut b = 0usize;
        for (k, &q) in bp.iter().enumerate() {
            if ((idx >> q) & 1) == 1 {
                b |= 1 << k;
            }
        }
        let mut e = 0usize;
        for (k, &q) in rad.iter().enumerate() {
            if ((idx >> q) & 1) == 1 {
                e |= 1 << k;
            }
        }
        psi[r * d_rad + e][b] = amp;
    }

    // Two-pass Modified Gram-Schmidt to machine-precision orthonormality
    let mut basis: Vec<Vec<C64>> = Vec::with_capacity(n_vec);
    for vec_in in &psi {
        let mut w = vec_in.clone();
        for _pass in 0..2 {
            for u in &basis {
                let mut ip = C64::ZERO;
                for b in 0..d_bp {
                    ip = ip.add(u[b].conj().mul(w[b]));
                }
                for b in 0..d_bp {
                    w[b] = w[b].sub(u[b].mul(ip));
                }
            }
        }
        let norm_sq: f64 = w.iter().map(|z| z.norm_sq()).sum();
        if norm_sq > 1e-26 {
            let inv = 1.0 / norm_sq.sqrt();
            for z in &mut w {
                *z = z.scale(inv);
            }
            basis.push(w);
        }
    }

    let r_dim = basis.len();
    assert!(r_dim >= 1 && r_dim <= n_vec);

    // Coordinates coords[(r * d_rad + e) * r_dim + a] = <u_a | psi_{r, e}>
    let mut coords = vec![C64::ZERO; n_vec * r_dim];
    for v_idx in 0..n_vec {
        for a in 0..r_dim {
            let mut ip = C64::ZERO;
            for b in 0..d_bp {
                ip = ip.add(basis[a][b].conj().mul(psi[v_idx][b]));
            }
            coords[v_idx * r_dim + a] = ip;
        }
    }

    let d_tot = 2 * r_dim;
    let mut rho_rb = vec![C64::ZERO; d_tot * d_tot];
    for r1 in 0..2 {
        for a1 in 0..r_dim {
            let i1 = r1 * r_dim + a1;
            for r2 in 0..2 {
                for a2 in 0..r_dim {
                    let i2 = r2 * r_dim + a2;
                    let mut sum = C64::ZERO;
                    for e in 0..d_rad {
                        let c1 = coords[(r1 * d_rad + e) * r_dim + a1];
                        let c2 = coords[(r2 * d_rad + e) * r_dim + a2];
                        sum = sum.add(c1.mul(c2.conj()));
                    }
                    rho_rb[i1 * d_tot + i2] = sum;
                }
            }
        }
    }

    let mut rho_r = [C64::ZERO; 4];
    for r1 in 0..2 {
        for r2 in 0..2 {
            let mut tr = C64::ZERO;
            for a in 0..r_dim {
                tr = tr.add(rho_rb[(r1 * r_dim + a) * d_tot + (r2 * r_dim + a)]);
            }
            rho_r[r1 * 2 + r2] = tr;
        }
    }

    let mut rho_b = vec![C64::ZERO; r_dim * r_dim];
    for a1 in 0..r_dim {
        for a2 in 0..r_dim {
            rho_b[a1 * r_dim + a2] = rho_rb[a1 * d_tot + a2]
                .add(rho_rb[(r_dim + a1) * d_tot + (r_dim + a2)]);
        }
    }

    let mut delta = vec![C64::ZERO; d_tot * d_tot];
    for r1 in 0..2 {
        for a1 in 0..r_dim {
            let i1 = r1 * r_dim + a1;
            for r2 in 0..2 {
                for a2 in 0..r_dim {
                    let i2 = r2 * r_dim + a2;
                    let prod = rho_r[r1 * 2 + r2].mul(rho_b[a1 * r_dim + a2]);
                    delta[i1 * d_tot + i2] = rho_rb[i1 * d_tot + i2].sub(prod);
                }
            }
        }
    }

    let eigs = hermitian_eigenvalues(d_tot, &delta);
    clean_nonneg(eigs.iter().map(|v| v.abs()).sum::<f64>())
}

/// Compute exact 1-norm decoupling distance ||rho_{R B'} - rho_R x rho_{B'}||_1 for any |B'|.
fn decoupling_l1_distance(state: &[C64], n_qubits: usize, ref_q: usize, bp: &[usize]) -> f64 {
    if bp.is_empty() {
        0.0
    } else if bp.len() <= 5 {
        decoupling_l1_distance_direct(state, n_qubits, ref_q, bp)
    } else {
        decoupling_l1_distance_low_rank(state, n_qubits, ref_q, bp)
    }
}

fn run_part4_hayden_preskill(mode: RunMode) -> Part4Report {
    let n_qubits = 10usize;
    let dim = 1usize << n_qubits;
    let layers = match mode {
        RunMode::Smoke => 8,
        RunMode::Full => 12,
    };
    let ln2 = 2.0_f64.ln();

    // ---------------------------------------------------------------------
    // 4A. OLD BLACK HOLE (maximally entangled with 4 early-radiation qubits)
    //     Qubit 0 = Ref R, Qubit 1 = Diary D (Bell pair with R)
    //     Qubits 2..6 = Early radiation E (4 qubits)
    //     Qubits 6..10 = Old BH B (4 qubits, pairwise Bell-entangled with E)
    // ---------------------------------------------------------------------
    let mut state_old = vec![C64::ZERO; dim];
    let amp = (0.5_f64).sqrt().powi(5); // 5 Bell pairs => 2^{-5/2}
    for rd in 0..2usize {
        for eb in 0..16usize {
            let mut idx = 0usize;
            if rd == 1 {
                idx |= (1 << 0) | (1 << 1);
            }
            for j in 0..4usize {
                if (eb >> j) & 1 == 1 {
                    idx |= (1 << (2 + j)) | (1 << (6 + j));
                }
            }
            state_old[idx] = C64::new(amp, 0.0);
        }
    }
    let bh_old_sites = [1usize, 6, 7, 8, 9];
    scramble_qubits(&mut state_old, n_qubits, &bh_old_sites, layers, 77);
    let old_bh_norm_err = (state_old.iter().map(|z| z.norm_sq()).sum::<f64>() - 1.0).abs();
    assert!(old_bh_norm_err < 1e-12);

    let mut old_bh_rows = Vec::with_capacity(6);
    for m in 0..=5usize {
        let mut rad = vec![2usize, 3, 4, 5];
        for j in 0..m {
            rad.push(bh_old_sites[j]);
        }
        let bp: Vec<usize> = bh_old_sites[m..].to_vec();
        let mut ref_rad = vec![0usize];
        ref_rad.extend_from_slice(&rad);

        let s_ref = subset_entropy_qubits(&state_old, n_qubits, &[0]);
        let s_rad = subset_entropy_qubits(&state_old, n_qubits, &rad);
        let s_ref_rad = subset_entropy_qubits(&state_old, n_qubits, &ref_rad);
        let mi_nats = clean_nonneg(s_ref + s_rad - s_ref_rad);
        let mi_bits = mi_nats / ln2;
        let l1_dist = decoupling_l1_distance(&state_old, n_qubits, 0, &bp);
        let delta_k = (m as i64) - 1;
        // Exact Hayden-Preskill old-BH Haar bound: ||Delta||_1 <= 2^{-(m - k)} = 2^{-delta_k}
        // (at m = 5, B' is empty so ||Delta||_1 = 0 identically)
        let hp_bound = if bp.is_empty() {
            0.0
        } else {
            2.0_f64.powi(-(delta_k as i32))
        };

        old_bh_rows.push(HpStepRow {
            m_emitted: m,
            delta_k_extra: delta_k,
            s_ref,
            s_rad,
            s_ref_rad,
            mutual_info_nats: mi_nats,
            mutual_info_bits: mi_bits,
            decoupling_l1_dist: l1_dist,
            hp_l1_bound: hp_bound,
        });
    }

    assert!(old_bh_rows[0].mutual_info_bits < 1e-10);
    assert!(
        old_bh_rows[3].mutual_info_bits > 1.70,
        "Old BH m=3 recovery too weak: {}",
        old_bh_rows[3].mutual_info_bits
    );
    assert!(
        old_bh_rows[4].mutual_info_bits > 1.92,
        "Old BH m=4 recovery too weak: {}",
        old_bh_rows[4].mutual_info_bits
    );
    assert!((old_bh_rows[5].mutual_info_bits - 2.0).abs() < 1e-12);

    // ---------------------------------------------------------------------
    // 4B. YOUNG BLACK HOLE NEGATIVE CONTROL (no early radiation, pure 8-qubit BH)
    //     Qubit 0 = Ref R, Qubit 1 = Diary D (Bell pair with R)
    //     Qubits 2..10 = Young BH B (pure |00000000>)
    // ---------------------------------------------------------------------
    let mut state_young = vec![C64::ZERO; dim];
    let s2inv = (0.5_f64).sqrt();
    state_young[0] = C64::new(s2inv, 0.0);
    state_young[(1 << 0) | (1 << 1)] = C64::new(s2inv, 0.0);

    let bh_young_sites: Vec<usize> = (1..n_qubits).collect();
    scramble_qubits(&mut state_young, n_qubits, &bh_young_sites, layers, 131);
    let young_bh_norm_err = (state_young.iter().map(|z| z.norm_sq()).sum::<f64>() - 1.0).abs();
    assert!(young_bh_norm_err < 1e-12);

    let mut young_bh_rows = Vec::with_capacity(10);
    for m in 0..=9usize {
        let rad: Vec<usize> = bh_young_sites[..m].to_vec();
        let bp: Vec<usize> = bh_young_sites[m..].to_vec();
        let mut ref_rad = vec![0usize];
        ref_rad.extend_from_slice(&rad);

        let s_ref = subset_entropy_qubits(&state_young, n_qubits, &[0]);
        let s_rad = subset_entropy_qubits(&state_young, n_qubits, &rad);
        let s_ref_rad = subset_entropy_qubits(&state_young, n_qubits, &ref_rad);
        let mi_nats = clean_nonneg(s_ref + s_rad - s_ref_rad);
        let mi_bits = mi_nats / ln2;

        // Exact trace distance ||rho_{R B'} - rho_R x rho_{B'}||_1 for every m = 0..9
        // (uses exact low-rank support projection when |B'| > 5 and direct diagonalization when |B'| <= 5)
        let l1_dist = decoupling_l1_distance(&state_young, n_qubits, 0, &bp);
        assert!(
            l1_dist <= 1.5 + 1e-12,
            "Young BH trace distance exceeded exact maximally-entangled qubit ceiling 1.5 at m={m}: {l1_dist}"
        );
        let delta_k = (m as i64) - 1;
        // Young BH bound: d_E = 1, d_B = 2^8 => bound^2 = 2^{8 - 2*delta_k} => bound = 2^{4 - delta_k}
        let hp_bound = if bp.is_empty() {
            0.0
        } else {
            2.0_f64.powi(4 - (delta_k as i32))
        };

        young_bh_rows.push(HpStepRow {
            m_emitted: m,
            delta_k_extra: delta_k,
            s_ref,
            s_rad,
            s_ref_rad,
            mutual_info_nats: mi_nats,
            mutual_info_bits: mi_bits,
            decoupling_l1_dist: l1_dist,
            hp_l1_bound: hp_bound,
        });
    }

    assert!(
        young_bh_rows[2].mutual_info_bits < 0.08,
        "Young BH m=2 must keep diary strongly trapped, got {}",
        young_bh_rows[2].mutual_info_bits
    );
    assert!(
        young_bh_rows[3].mutual_info_bits < 0.25,
        "Young BH m=3 must keep diary pre-Page trapped, got {}",
        young_bh_rows[3].mutual_info_bits
    );
    assert!(
        young_bh_rows[4].mutual_info_bits < 0.70,
        "Young BH m=4 (exact Page crossing, Haar prediction 0.541 bits) exceeded bound: {}",
        young_bh_rows[4].mutual_info_bits
    );
    assert!(
        old_bh_rows[4].mutual_info_bits - young_bh_rows[4].mutual_info_bits > 1.25,
        "Old BH must outpace young BH by > 1.25 bits at m=4"
    );
    assert!(
        young_bh_rows[8].mutual_info_bits > 1.85,
        "Young BH must recover after crossing Page time, got {}",
        young_bh_rows[8].mutual_info_bits
    );
    assert!((young_bh_rows[9].mutual_info_bits - 2.0).abs() < 1e-12);

    Part4Report {
        total_qubits: n_qubits,
        diary_qubits: 1,
        old_bh_early_rad_qubits: 4,
        old_bh_initial_qubits: 4,
        old_bh_norm_err,
        old_bh_rows,
        young_bh_norm_err,
        young_bh_rows,
    }
}

// =========================================================================
// JSON Serializer & Entry Point
// =========================================================================

fn serialize_bounce(b: &BounceBranchReport) -> String {
    format!(
        "    {{\n\
         \x20     \"eos_w\": {},\n\
         \x20     \"rho_c\": {},\n\
         \x20     \"dt\": {},\n\
         \x20     \"n_steps\": {},\n\
         \x20     \"a_initial\": {},\n\
         \x20     \"a_bounce_min\": {},\n\
         \x20     \"a_final\": {},\n\
         \x20     \"h_initial\": {},\n\
         \x20     \"h_at_bounce\": {},\n\
         \x20     \"h_final\": {},\n\
         \x20     \"rho_peak\": {},\n\
         \x20     \"dot_h_bounce_sim\": {},\n\
         \x20     \"dot_h_bounce_analytic\": {},\n\
         \x20     \"max_constraint_err\": {},\n\
         \x20     \"rk4_step_halving_err\": {},\n\
         \x20     \"k_bounce_max\": {},\n\
         \x20     \"k_bounce_analytic\": {},\n\
         \x20     \"classical_singularity_time\": {},\n\
         \x20     \"classical_k_near_singularity\": {}\n\
         \x20   }}",
        fmt_f(b.eos_w),
        fmt_f(b.rho_c),
        fmt_f(b.dt),
        b.n_steps,
        fmt_f(b.a_initial),
        fmt_f(b.a_bounce_min),
        fmt_f(b.a_final),
        fmt_f(b.h_initial),
        fmt_f(b.h_at_bounce),
        fmt_f(b.h_final),
        fmt_f(b.rho_peak),
        fmt_f(b.dot_h_bounce_sim),
        fmt_f(b.dot_h_bounce_analytic),
        fmt_f(b.max_constraint_err),
        fmt_f(b.rk4_step_halving_err),
        fmt_f(b.k_bounce_max),
        fmt_f(b.k_bounce_analytic),
        fmt_f(b.classical_singularity_time),
        fmt_f(b.classical_k_near_singularity),
    )
}

fn serialize_evap(e: &EvaporationCurveReport) -> String {
    let mut s = String::new();
    s.push_str("    {\n");
    s.push_str(&format!("      \"local_dim\": {},\n", e.local_dim));
    s.push_str(&format!("      \"n_sites\": {},\n", e.n_sites));
    s.push_str(&format!("      \"hilbert_dim\": {},\n", e.hilbert_dim));
    s.push_str(&format!("      \"scram_layers\": {},\n", e.scram_layers));
    s.push_str(&format!("      \"t_page\": {},\n", e.t_page));
    s.push_str(&format!("      \"s_initial\": {},\n", fmt_f(e.s_initial)));
    s.push_str(&format!("      \"s_peak_sim\": {},\n", fmt_f(e.s_peak_sim)));
    s.push_str(&format!(
        "      \"s_peak_page_analytic\": {},\n",
        fmt_f(e.s_peak_page_analytic)
    ));
    s.push_str(&format!(
        "      \"s_final_unitary\": {},\n",
        fmt_f(e.s_final_unitary)
    ));
    s.push_str(&format!(
        "      \"s_final_hawking\": {},\n",
        fmt_f(e.s_final_hawking)
    ));
    s.push_str(&format!(
        "      \"max_norm_err\": {},\n",
        fmt_f(e.max_norm_err)
    ));
    s.push_str(&format!(
        "      \"max_page_dev\": {},\n",
        fmt_f(e.max_page_dev)
    ));
    s.push_str(&format!(
        "      \"schmidt_consistency_err\": {},\n",
        fmt_f(e.schmidt_consistency_err)
    ));
    s.push_str("      \"rows\": [\n");
    for (i, r) in e.rows.iter().enumerate() {
        let comma = if i + 1 < e.rows.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{\"t_emitted\": {}, \"n_bh_remaining\": {}, \"s_vn_unitary\": {}, \"s_page_analytic\": {}, \"s_hawking_thermal\": {}, \"norm_err\": {}}}{}\n",
            r.t_emitted,
            r.n_bh_remaining,
            fmt_f(r.s_vn_unitary),
            fmt_f(r.s_page_analytic),
            fmt_f(r.s_hawking_thermal),
            fmt_f(r.norm_err),
            comma
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    }");
    s
}

fn serialize_hp_rows(rows: &[HpStepRow]) -> String {
    let mut s = String::new();
    s.push_str("[\n");
    for (i, r) in rows.iter().enumerate() {
        let comma = if i + 1 < rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"m_emitted\": {}, \"delta_k_extra\": {}, \"s_ref\": {}, \"s_rad\": {}, \"s_ref_rad\": {}, \"mutual_info_nats\": {}, \"mutual_info_bits\": {}, \"decoupling_l1_dist\": {}, \"hp_l1_bound\": {}}}{}\n",
            r.m_emitted,
            r.delta_k_extra,
            fmt_f(r.s_ref),
            fmt_f(r.s_rad),
            fmt_f(r.s_ref_rad),
            fmt_f(r.mutual_info_nats),
            fmt_f(r.mutual_info_bits),
            fmt_f(r.decoupling_l1_dist),
            fmt_f(r.hp_l1_bound),
            comma
        ));
    }
    s.push_str("    ]");
    s
}

fn main() {
    let cli = parse_cli();
    let t0 = Instant::now();

    let part1 = run_part1_simplicial_regge();
    let part2 = run_part2_bounces(cli.mode);
    let part3 = run_part3_evaporation(cli.mode);
    let part4 = run_part4_hayden_preskill(cli.mode);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let mut json = String::with_capacity(32 * 1024);
    json.push_str("{\n");
    json.push_str("  \"schema\": \"vibe-quantum-gravity-bh-evap-v1\",\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", cli.mode.as_str()));
    json.push_str("  \"deterministic\": true,\n");
    json.push_str(&format!("  \"wall_ms\": {},\n", fmt_f(wall_ms)));

    // Part 1
    json.push_str("  \"simplicial_regge_diffeo\": {\n");
    json.push_str(&format!(
        "    \"simplex4_f_vec\": [{}, {}, {}, {}],\n",
        part1.simplex4_f_vec[0],
        part1.simplex4_f_vec[1],
        part1.simplex4_f_vec[2],
        part1.simplex4_f_vec[3]
    ));
    json.push_str(&format!(
        "    \"sphere4_boundary_f_vec\": [{}, {}, {}, {}, {}],\n",
        part1.sphere4_boundary_f_vec[0],
        part1.sphere4_boundary_f_vec[1],
        part1.sphere4_boundary_f_vec[2],
        part1.sphere4_boundary_f_vec[3],
        part1.sphere4_boundary_f_vec[4]
    ));
    json.push_str(&format!(
        "    \"sphere4_euler_char\": {},\n",
        part1.sphere4_euler_char
    ));
    json.push_str(&format!(
        "    \"cell24_f_vec\": [{}, {}, {}, {}],\n",
        part1.cell24_f_vec[0],
        part1.cell24_f_vec[1],
        part1.cell24_f_vec[2],
        part1.cell24_f_vec[3]
    ));
    json.push_str(&format!(
        "    \"cell24_euler_char\": {},\n",
        part1.cell24_euler_char
    ));
    json.push_str(&format!(
        "    \"unit_bivector_antisym_err\": {},\n",
        fmt_f(part1.unit_bivector_antisym_err)
    ));
    json.push_str(&format!(
        "    \"unit_tetra_closure_err\": {},\n",
        fmt_f(part1.unit_tetra_closure_err)
    ));
    json.push_str(&format!(
        "    \"unit_diag_simplicity_err\": {},\n",
        fmt_f(part1.unit_diag_simplicity_err)
    ));
    json.push_str(&format!(
        "    \"unit_offdiag_simplicity_err\": {},\n",
        fmt_f(part1.unit_offdiag_simplicity_err)
    ));
    json.push_str(&format!(
        "    \"unit_volume_v4\": {},\n",
        fmt_f(part1.unit_volume_v4)
    ));
    json.push_str(&format!(
        "    \"unit_opposite_wedge_pairing\": {},\n",
        fmt_f(part1.unit_opposite_wedge_pairing)
    ));
    json.push_str(&format!(
        "    \"aniso_tetra_closure_err\": {},\n",
        fmt_f(part1.aniso_tetra_closure_err)
    ));
    json.push_str(&format!(
        "    \"aniso_simplicity_err\": {},\n",
        fmt_f(part1.aniso_simplicity_err)
    ));
    json.push_str(&format!(
        "    \"aniso_volume_v4\": {},\n",
        fmt_f(part1.aniso_volume_v4)
    ));
    json.push_str(&format!(
        "    \"aniso_opposite_wedge_pairing\": {},\n",
        fmt_f(part1.aniso_opposite_wedge_pairing)
    ));
    json.push_str(&format!(
        "    \"flat_star_total_volume\": {},\n",
        fmt_f(part1.flat_star_total_volume)
    ));
    json.push_str(&format!(
        "    \"schlaefli_identity_err\": {},\n",
        fmt_f(part1.schlaefli_identity_err)
    ));
    json.push_str(&format!(
        "    \"flat_regge_max_abs_eig\": {},\n",
        fmt_f(part1.flat_regge_max_abs_eig)
    ));
    json.push_str(&format!(
        "    \"flat_regge_eigs\": [{}, {}, {}, {}],\n",
        fmt_f(part1.flat_regge_eigs[0]),
        fmt_f(part1.flat_regge_eigs[1]),
        fmt_f(part1.flat_regge_eigs[2]),
        fmt_f(part1.flat_regge_eigs[3])
    ));
    json.push_str(&format!(
        "    \"fitted_scaling_exponent\": {},\n",
        fmt_f(part1.fitted_scaling_exponent)
    ));
    json.push_str("    \"curved_sweep\": [\n");
    for (i, r) in part1.curved_sweep.iter().enumerate() {
        let comma = if i + 1 < part1.curved_sweep.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"alpha\": {}, \"deficit_eps\": {}, \"max_abs_int_deficit\": {}, \"hess_eigs\": [{}, {}, {}, {}], \"mean_abs_eig\": {}, \"eig_over_eps_sq\": {}, \"s_interior_only\": {}}}{}\n",
            fmt_f(r.alpha),
            fmt_f(r.deficit_eps),
            fmt_f(r.max_abs_int_deficit),
            fmt_f(r.hess_eigs[0]),
            fmt_f(r.hess_eigs[1]),
            fmt_f(r.hess_eigs[2]),
            fmt_f(r.hess_eigs[3]),
            fmt_f(r.mean_abs_eig),
            fmt_f(r.eig_over_eps_sq),
            fmt_f(r.s_interior_only),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Part 2
    json.push_str("  \"holonomy_bounce_and_bh\": {\n");
    json.push_str("    \"radiation_bounce\":\n");
    json.push_str(&serialize_bounce(&part2.radiation_bounce));
    json.push_str(",\n");
    json.push_str("    \"stiff_bounce\":\n");
    json.push_str(&serialize_bounce(&part2.stiff_bounce));
    json.push_str(",\n");
    let hb = &part2.hayward_bh;
    json.push_str("    \"hayward_bh\": {\n");
    json.push_str(&format!("      \"mass_gm\": {},\n", fmt_f(hb.mass_gm)));
    json.push_str(&format!("      \"r_s\": {},\n", fmt_f(hb.r_s)));
    json.push_str(&format!("      \"l_0\": {},\n", fmt_f(hb.l_0)));
    json.push_str(&format!(
        "      \"r_outer_horizon\": {},\n",
        fmt_f(hb.r_outer_horizon)
    ));
    json.push_str(&format!(
        "      \"r_inner_horizon\": {},\n",
        fmt_f(hb.r_inner_horizon)
    ));
    json.push_str(&format!(
        "      \"k_core_zero\": {},\n",
        fmt_f(hb.k_core_zero)
    ));
    json.push_str(&format!(
        "      \"k_core_analytic_96_over_l0_4\": {},\n",
        fmt_f(hb.k_core_analytic_96_over_l0_4)
    ));
    json.push_str(&format!(
        "      \"k_max_across_sweep\": {},\n",
        fmt_f(hb.k_max_across_sweep)
    ));
    json.push_str(&format!(
        "      \"exterior_10rs_rel_err\": {},\n",
        fmt_f(hb.exterior_10rs_rel_err)
    ));
    json.push_str(&format!(
        "      \"schw_k_at_1e4_rs\": {},\n",
        fmt_f(hb.schw_k_at_1e4_rs)
    ));
    json.push_str("      \"sweep\": [\n");
    for (i, r) in hb.sweep.iter().enumerate() {
        let comma = if i + 1 < hb.sweep.len() { "," } else { "" };
        json.push_str(&format!(
            "        {{\"r_over_rs\": {}, \"r\": {}, \"f_hayward\": {}, \"k_hayward\": {}, \"k_schwarzschild\": {}, \"k_ratio_schw_over_hayward\": {}}}{}\n",
            fmt_f(r.r_over_rs),
            fmt_f(r.r),
            fmt_f(r.f_hayward),
            fmt_f(r.k_hayward),
            fmt_opt_f(r.k_schwarzschild),
            fmt_opt_f(r.k_ratio_schw_over_hayward),
            comma
        ));
    }
    json.push_str("      ]\n");
    json.push_str("    }\n");
    json.push_str("  },\n");

    // Part 3
    json.push_str("  \"unitary_page_evaporation\": {\n");
    json.push_str("    \"qubit_10_evap\":\n");
    json.push_str(&serialize_evap(&part3.qubit_10_evap));
    json.push_str(",\n");
    json.push_str("    \"qutrit_6_evap\":\n");
    json.push_str(&serialize_evap(&part3.qutrit_6_evap));
    json.push_str("\n  },\n");

    // Part 4
    json.push_str("  \"hayden_preskill_mirroring\": {\n");
    json.push_str(&format!("    \"total_qubits\": {},\n", part4.total_qubits));
    json.push_str(&format!("    \"diary_qubits\": {},\n", part4.diary_qubits));
    json.push_str(&format!(
        "    \"old_bh_early_rad_qubits\": {},\n",
        part4.old_bh_early_rad_qubits
    ));
    json.push_str(&format!(
        "    \"old_bh_initial_qubits\": {},\n",
        part4.old_bh_initial_qubits
    ));
    json.push_str(&format!(
        "    \"old_bh_norm_err\": {},\n",
        fmt_f(part4.old_bh_norm_err)
    ));
    json.push_str("    \"old_bh_rows\": ");
    json.push_str(&serialize_hp_rows(&part4.old_bh_rows));
    json.push_str(",\n");
    json.push_str(&format!(
        "    \"young_bh_norm_err\": {},\n",
        fmt_f(part4.young_bh_norm_err)
    ));
    json.push_str("    \"young_bh_rows\": ");
    json.push_str(&serialize_hp_rows(&part4.young_bh_rows));
    json.push_str("\n  },\n");

    // Part 5: Honest Tier-C Scope Ledger
    json.push_str("  \"tier_c_scope_ledger\": {\n");
    json.push_str("    \"continuum_4d_uv_qg_solved\": false,\n");
    json.push_str("    \"backreacting_3p1d_hawking_evaporation_solved\": false,\n");
    json.push_str("    \"continuum_diffeomorphism_invariance_solved\": false,\n");
    json.push_str("    \"discrete_bounce_exact\": true,\n");
    json.push_str("    \"unitary_finite_n_page_curve_exact\": true,\n");
    json.push_str("    \"hayden_preskill_finite_n_mirroring_exact\": true,\n");
    json.push_str("    \"perturbative_4d_grav_coupling_dim\": -2,\n");
    json.push_str("    \"perturbative_4d_ym_coupling_dim\": 0,\n");
    json.push_str("    \"loop_counterterm_dims\": [\n");
    json.push_str("      {\"loop_order\": 0, \"dim\": 2, \"operator\": \"R\"},\n");
    json.push_str("      {\"loop_order\": 1, \"dim\": 4, \"operator\": \"R^2\"},\n");
    json.push_str("      {\"loop_order\": 2, \"dim\": 6, \"operator\": \"R^3 (Goroff-Sagnotti)\"},\n");
    json.push_str("      {\"loop_order\": 3, \"dim\": 8, \"operator\": \"R^4\"}\n");
    json.push_str("    ]\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    let out_path = cli.out_path.unwrap_or_else(|| {
        if let Ok(manifest_dir) = env::var("CARGO_MANIFEST_DIR") {
            PathBuf::from(manifest_dir).join("results-full.json")
        } else {
            PathBuf::from("results-full.json")
        }
    });
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output parent directory");
        }
    }
    let mut f = File::create(&out_path).expect("failed to create output JSON");
    f.write_all(json.as_bytes())
        .expect("failed to write output JSON");

    println!(
        "quantum-gravity-bh-rust DONE ({}) in {:.1} ms | Regge flat_eig={:.2e} slope={:.3} | bounce_C_err={:.2e} | Hayward K(0)={:.1} vs Schw={:.2e} | 10q S_peak={:.3} S_end={:.2e} | 6qt S_peak={:.3} S_end={:.2e} | HP old_m4={:.3}b vs young_m4={:.3}b",
        cli.mode.as_str(),
        wall_ms,
        part1.flat_regge_max_abs_eig,
        part1.fitted_scaling_exponent,
        part2.radiation_bounce.max_constraint_err,
        part2.hayward_bh.k_core_zero,
        part2.hayward_bh.schw_k_at_1e4_rs,
        part3.qubit_10_evap.s_peak_sim,
        part3.qubit_10_evap.s_final_unitary,
        part3.qutrit_6_evap.s_peak_sim,
        part3.qutrit_6_evap.s_final_unitary,
        part4.old_bh_rows[4].mutual_info_bits,
        part4.young_bh_rows[4].mutual_info_bits
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_plebanski_and_regge_diffeo() {
        let rep = run_part1_simplicial_regge();
        assert_eq!(rep.sphere4_euler_char, 2);
        assert_eq!(rep.cell24_euler_char, 0);
        assert!(rep.unit_tetra_closure_err < 1e-15);
        assert!(rep.unit_diag_simplicity_err < 1e-15);
        assert!(rep.unit_offdiag_simplicity_err < 1e-15);
        assert!(rep.schlaefli_identity_err < 1e-9);
        assert!(rep.flat_regge_max_abs_eig < 1e-11);
        assert!((rep.fitted_scaling_exponent - 2.0).abs() < 0.05);
    }

    #[test]
    fn test_part2_bounces_and_hayward() {
        let rep = run_part2_bounces(RunMode::Smoke);
        assert!(rep.radiation_bounce.max_constraint_err < 1e-12);
        assert!(rep.radiation_bounce.rk4_step_halving_err < 1e-10);
        assert!(rep.stiff_bounce.max_constraint_err < 1e-12);
        assert!(rep.stiff_bounce.rk4_step_halving_err < 1e-10);
        assert!(
            (rep.hayward_bh.k_core_zero - rep.hayward_bh.k_core_analytic_96_over_l0_4).abs() < 1e-9
        );
        assert!(rep.hayward_bh.schw_k_at_1e4_rs > 1e20);
        let core_row = rep.hayward_bh.sweep.last().unwrap();
        assert_eq!(core_row.r, 0.0);
        assert!(core_row.k_schwarzschild.is_none());
        assert!(core_row.k_ratio_schw_over_hayward.is_none());
    }

    #[test]
    fn test_part3_unitary_page_curves() {
        let rep = run_part3_evaporation(RunMode::Smoke);
        assert!(rep.qubit_10_evap.s_initial < 1e-13);
        assert!(rep.qubit_10_evap.s_final_unitary < 1e-13);
        assert!(rep.qubit_10_evap.s_peak_sim > 2.8);
        assert!(rep.qubit_10_evap.schmidt_consistency_err < 1e-12);
        assert!(rep.qutrit_6_evap.s_initial < 1e-13);
        assert!(rep.qutrit_6_evap.s_final_unitary < 1e-13);
        assert!(rep.qutrit_6_evap.s_peak_sim > 2.6);
        assert!(rep.qutrit_6_evap.schmidt_consistency_err < 1e-12);
    }

    #[test]
    fn test_part4_hayden_preskill_jump() {
        let rep = run_part4_hayden_preskill(RunMode::Smoke);
        assert_eq!(rep.old_bh_rows[0].mutual_info_nats, 0.0);
        assert_eq!(rep.old_bh_rows[0].mutual_info_bits, 0.0);
        assert!((rep.old_bh_rows[0].decoupling_l1_dist - 1.5).abs() < 1e-12);
        assert!(rep.old_bh_rows[3].mutual_info_bits > 1.70);
        assert!(rep.old_bh_rows[4].mutual_info_bits > 1.92);
        assert!((rep.young_bh_rows[0].decoupling_l1_dist - 1.5).abs() < 1e-12);
        for row in &rep.young_bh_rows {
            assert!(row.decoupling_l1_dist >= 0.0 && row.decoupling_l1_dist <= 1.5 + 1e-12);
        }
        assert!(rep.young_bh_rows[2].mutual_info_bits < 0.08);
        assert!(rep.young_bh_rows[3].mutual_info_bits < 0.25);
        assert!(rep.young_bh_rows[4].mutual_info_bits < 0.70);
        assert!(rep.old_bh_rows[4].mutual_info_bits - rep.young_bh_rows[4].mutual_info_bits > 1.25);
        assert!((rep.young_bh_rows[9].mutual_info_bits - 2.0).abs() < 1e-12);
    }

    #[test]
    fn test_low_rank_vs_direct_decoupling_exact() {
        // Cross-check exact equivalence of low-rank support projection vs direct full-basis
        // diagonalization on a scrambled 8-qubit state across |B'| = 2..=5.
        let n_qubits = 8usize;
        let mut state = vec![C64::ZERO; 1 << n_qubits];
        let s2inv = (0.5_f64).sqrt();
        state[0] = C64::new(s2inv, 0.0);
        state[(1 << 0) | (1 << 1)] = C64::new(s2inv, 0.0);
        let bh_sites: Vec<usize> = (1..n_qubits).collect();
        scramble_qubits(&mut state, n_qubits, &bh_sites, 6, 99);
        for bp_len in 2..=5usize {
            let bp: Vec<usize> = bh_sites[(bh_sites.len() - bp_len)..].to_vec();
            let d_dir = decoupling_l1_distance_direct(&state, n_qubits, 0, &bp);
            let d_lr = decoupling_l1_distance_low_rank(&state, n_qubits, 0, &bp);
            assert!(
                (d_dir - d_lr).abs() < 1e-12,
                "low-rank vs direct mismatch at |B'|={bp_len}: {d_dir} vs {d_lr}"
            );
        }
    }
}
