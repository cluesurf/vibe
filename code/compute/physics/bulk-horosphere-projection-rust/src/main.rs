use std::collections::{HashMap, HashSet, VecDeque};
use std::f64::consts::PI;
use std::time::Instant;

// =================================================================================================
// 0. EXACT Z[sqrt(2)] AND COMPLEX ARITHMETIC
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug, Default, PartialOrd, Ord)]
struct Z2 {
    a: i128,
    b: i128,
}

impl Z2 {
    const ZERO: Z2 = Z2 { a: 0, b: 0 };
    const ONE: Z2 = Z2 { a: 1, b: 0 };
    const NEG_ONE: Z2 = Z2 { a: -1, b: 0 };
    const SQRT2: Z2 = Z2 { a: 0, b: 1 };

    #[inline]
    const fn new(a: i128, b: i128) -> Self {
        Self { a, b }
    }

    #[inline]
    const fn of(a: i128) -> Self {
        Self { a, b: 0 }
    }

    #[inline]
    const fn add(self, o: Self) -> Self {
        Self {
            a: self.a + o.a,
            b: self.b + o.b,
        }
    }

    #[inline]
    const fn sub(self, o: Self) -> Self {
        Self {
            a: self.a - o.a,
            b: self.b - o.b,
        }
    }

    #[inline]
    const fn scale(self, k: i128) -> Self {
        Self {
            a: self.a * k,
            b: self.b * k,
        }
    }

    #[inline]
    const fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }

    #[inline]
    fn to_f64(self) -> f64 {
        (self.a as f64) + (self.b as f64) * std::f64::consts::SQRT_2
    }

    #[inline]
    fn signum(self) -> i8 {
        if self.a == 0 && self.b == 0 {
            return 0;
        }
        if self.a >= 0 && self.b >= 0 {
            return 1;
        }
        if self.a <= 0 && self.b <= 0 {
            return -1;
        }
        let aa = self.a.unsigned_abs();
        let bb = self.b.unsigned_abs();
        if aa < (1u128 << 62) && bb < (1u128 << 62) {
            let lhs = aa * aa;
            let rhs = 2 * bb * bb;
            if self.a > 0 {
                if lhs > rhs { 1 } else { -1 }
            } else if rhs > lhs {
                1
            } else {
                -1
            }
        } else if self.to_f64() > 0.0 {
            1
        } else {
            -1
        }
    }

    #[inline]
    fn cmp_exact(self, o: Self) -> std::cmp::Ordering {
        match self.sub(o).signum() {
            1 => std::cmp::Ordering::Greater,
            -1 => std::cmp::Ordering::Less,
            _ => std::cmp::Ordering::Equal,
        }
    }
}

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
        Self { re, im }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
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
}

#[inline]
fn clean_f64(x: f64) -> f64 {
    if !x.is_finite() {
        return 0.0;
    }
    if x == 0.0 || x.abs() < 1e-18 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_f64(x);
    if v == 0.0 {
        return "0.0".to_string();
    }
    if v.abs() < 1e-6 || v.abs() >= 1e9 {
        let e = format!("{:.12e}", v);
        if e.starts_with('-') && e.trim_start_matches('-').starts_with("0.000000000000e") {
            "0.0".to_string()
        } else {
            e
        }
    } else {
        let s = format!("{:.12}", v);
        let trimmed = s.trim_end_matches('0');
        if trimmed == "-0." || trimmed == "0." {
            "0.0".to_string()
        } else if trimmed.ends_with('.') {
            format!("{}0", trimmed)
        } else {
            trimmed.to_string()
        }
    }
}

fn fmt_f64_slice(xs: &[f64]) -> String {
    let parts: Vec<String> = xs.iter().map(|&x| fmt_f64(x)).collect();
    format!("[{}]", parts.join(", "))
}

// =================================================================================================
// 1. EXACT {3,4,3,4} COXETER GEOMETRY IN O^+(4,1; Z[sqrt(2)])
// =================================================================================================

type Vec5 = [Z2; 5];
type Mat5 = [[Z2; 5]; 5];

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

const OPP_SLOT: [usize; 24] = [
    3, 2, 1, 0, 7, 6, 5, 4, 11, 10, 9, 8, 15, 14, 13, 12, 19, 18, 17, 16, 23, 22, 21, 20,
];

const LAYER_SLOTS: [usize; 6] = [0, 1, 4, 5, 8, 9];

fn mat5_id() -> Mat5 {
    let mut m = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Z2::ONE;
    }
    m
}

fn mat5_mul(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = Z2::ZERO;
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat5_vec(m: &Mat5, v: &Vec5) -> Vec5 {
    let mut out = [Z2::ZERO; 5];
    for i in 0..5 {
        let mut s = Z2::ZERO;
        for k in 0..5 {
            s = s.add(m[i][k].mul(v[k]));
        }
        out[i] = s;
    }
    out
}

fn mat5_transpose(a: &Mat5) -> Mat5 {
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn twice_gram() -> Mat5 {
    let mut g = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        g[i][i] = Z2::of(2);
    }
    g[0][1] = Z2::NEG_ONE;
    g[1][0] = Z2::NEG_ONE;
    g[1][2] = Z2::new(0, -1);
    g[2][1] = Z2::new(0, -1);
    g[2][3] = Z2::NEG_ONE;
    g[3][2] = Z2::NEG_ONE;
    g[3][4] = Z2::new(0, -1);
    g[4][3] = Z2::new(0, -1);
    g
}

fn dot5(u: &Vec5, v: &Vec5) -> Z2 {
    let mut s = Z2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(v[i]));
    }
    s
}

fn twice_form(g: &Mat5, u: &Vec5, v: &Vec5) -> Z2 {
    dot5(u, &mat5_vec(g, v))
}

fn unit_vec5(k: usize) -> Vec5 {
    let mut v = [Z2::ZERO; 5];
    v[k] = Z2::ONE;
    v
}

fn base_center() -> Vec5 {
    [
        Z2::of(2),
        Z2::of(4),
        Z2::new(0, 3),
        Z2::new(0, 2),
        Z2::of(1),
    ]
}

fn cusp_vertex() -> Vec5 {
    [Z2::ZERO, Z2::ONE, Z2::SQRT2, Z2::SQRT2, Z2::ONE]
}

fn reflection_in(g: &Mat5, n: &Vec5) -> Mat5 {
    let dual = mat5_vec(g, n);
    let mut m = mat5_id();
    for i in 0..5 {
        for j in 0..5 {
            m[i][j] = m[i][j].sub(n[i].mul(dual[j]));
        }
    }
    m
}

fn central_inversion(c0: &Vec5) -> Mat5 {
    let mut m = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Z2::NEG_ONE;
        m[i][4] = m[i][4].add(c0[i].scale(2));
    }
    m
}

fn facet_normals() -> [Vec5; 24] {
    let z = Z2::new;
    [
        [z(0, 0), z(0, 0), z(0, 0), z(0, 0), z(1, 0)],
        [z(0, 0), z(2, 0), z(0, 2), z(0, 2), z(1, 0)],
        [z(4, 0), z(6, 0), z(0, 4), z(0, 2), z(1, 0)],
        [z(4, 0), z(8, 0), z(0, 6), z(0, 4), z(1, 0)],
        [z(0, 0), z(0, 0), z(0, 0), z(0, 1), z(1, 0)],
        [z(0, 0), z(2, 0), z(0, 2), z(0, 1), z(1, 0)],
        [z(4, 0), z(6, 0), z(0, 4), z(0, 3), z(1, 0)],
        [z(4, 0), z(8, 0), z(0, 6), z(0, 3), z(1, 0)],
        [z(0, 0), z(0, 0), z(0, 1), z(0, 1), z(1, 0)],
        [z(0, 0), z(2, 0), z(0, 1), z(0, 1), z(1, 0)],
        [z(4, 0), z(6, 0), z(0, 5), z(0, 3), z(1, 0)],
        [z(4, 0), z(8, 0), z(0, 5), z(0, 3), z(1, 0)],
        [z(2, 0), z(2, 0), z(0, 1), z(0, 1), z(1, 0)],
        [z(2, 0), z(4, 0), z(0, 3), z(0, 1), z(1, 0)],
        [z(2, 0), z(4, 0), z(0, 3), z(0, 3), z(1, 0)],
        [z(2, 0), z(6, 0), z(0, 5), z(0, 3), z(1, 0)],
        [z(2, 0), z(2, 0), z(0, 2), z(0, 1), z(1, 0)],
        [z(2, 0), z(4, 0), z(0, 2), z(0, 1), z(1, 0)],
        [z(2, 0), z(4, 0), z(0, 4), z(0, 3), z(1, 0)],
        [z(2, 0), z(6, 0), z(0, 4), z(0, 3), z(1, 0)],
        [z(2, 0), z(2, 0), z(0, 2), z(0, 2), z(1, 0)],
        [z(2, 0), z(4, 0), z(0, 2), z(0, 2), z(1, 0)],
        [z(2, 0), z(4, 0), z(0, 4), z(0, 2), z(1, 0)],
        [z(2, 0), z(6, 0), z(0, 4), z(0, 2), z(1, 0)],
    ]
}

struct CoxeterSetup {
    g: Mat5,
    c0: Vec5,
    v_cusp: Vec5,
    z_inv: Mat5,
    normals: [Vec5; 24],
    faces: [Mat5; 24],
    transports: [Mat5; 24],
    stabilizer: Vec<Mat5>,
    // 1-step parabolic translations u_1, u_2, u_3 and their inverses
    u_gen: [Mat5; 3],
    u_inv: [Mat5; 3],
    // Label-preserving 2-step parabolic translations T_x, T_y, T_z
    t2_gen: [Mat5; 3],
    t2_inv: [Mat5; 3],
    // Twists phi(u_j) in W(F_4)
    u_twists: [Mat5; 3],
    u_sq_equals_t2: bool,
    // 3x3 S^{-1} for fast horosphere coordinate readout z_i(c) = B(c, a_i) / B(c, v_cusp)
    s_inv: [[f64; 3]; 3],
    z0_vec: [f64; 3],
}

fn is_parabolic_translation(m: &Mat5, v_cusp: &Vec5) -> bool {
    if mat5_vec(m, v_cusp) != *v_cusp {
        return false;
    }
    for i in 1..5 {
        let a = unit_vec5(i);
        let ma = mat5_vec(m, &a);
        let mut d = [Z2::ZERO; 5];
        for k in 0..5 {
            d[k] = ma[k].sub(a[k]);
        }
        let lambda = d[4];
        for k in 0..5 {
            if d[k] != lambda.mul(v_cusp[k]) {
                return false;
            }
        }
    }
    true
}

fn invert_3x3(s: &[[f64; 3]; 3]) -> [[f64; 3]; 3] {
    let det = s[0][0] * (s[1][1] * s[2][2] - s[1][2] * s[2][1])
        - s[0][1] * (s[1][0] * s[2][2] - s[1][2] * s[2][0])
        + s[0][2] * (s[1][0] * s[2][1] - s[1][1] * s[2][0]);
    assert!(det.abs() > 1e-9, "Singular horosphere shift matrix");
    let mut inv = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let r0 = if i == 0 { 1 } else { 0 };
            let r1 = if i == 2 { 1 } else { 2 };
            let c0 = if j == 0 { 1 } else { 0 };
            let c1 = if j == 2 { 1 } else { 2 };
            let minor = s[r0][c0] * s[r1][c1] - s[r0][c1] * s[r1][c0];
            let sgn = if (i + j) % 2 == 0 { 1.0 } else { -1.0 };
            inv[j][i] = sgn * minor / det;
        }
    }
    inv
}

impl CoxeterSetup {
    fn build() -> Self {
        let g = twice_gram();
        let c0 = base_center();
        let v_cusp = cusp_vertex();
        let z_inv = central_inversion(&c0);
        let normals = facet_normals();
        let mut faces = [[[Z2::ZERO; 5]; 5]; 24];
        let mut transports = [[[Z2::ZERO; 5]; 5]; 24];
        for a in 0..24 {
            faces[a] = reflection_in(&g, &normals[a]);
            transports[a] = mat5_mul(&faces[a], &z_inv);
        }

        // Build exact W(F_4) stabilizer <s_0, s_1, s_2, s_3> of size 1,152
        let simple_s: [Mat5; 4] = std::array::from_fn(|i| reflection_in(&g, &unit_vec5(i)));
        let mut stabilizer = vec![mat5_id()];
        let mut seen: HashSet<Mat5> = HashSet::from([stabilizer[0]]);
        let mut head = 0;
        while head < stabilizer.len() {
            let cur = stabilizer[head];
            for s in &simple_s {
                let nxt = mat5_mul(s, &cur);
                if seen.insert(nxt) {
                    stabilizer.push(nxt);
                }
            }
            head += 1;
        }
        assert_eq!(stabilizer.len(), 1152);

        // Find unique parabolic translation u_a = k_a h_a for each layer slot
        let mut by_slot: HashMap<usize, (Mat5, Mat5)> = HashMap::new();
        for &a in &LAYER_SLOTS {
            let mut found = Vec::new();
            for &h in &stabilizer {
                let cand = mat5_mul(&transports[a], &h);
                if is_parabolic_translation(&cand, &v_cusp) {
                    found.push((cand, h));
                }
            }
            assert_eq!(found.len(), 1, "Expected unique parabolic twist for layer slot {a}");
            by_slot.insert(a, found[0]);
        }

        let u1 = by_slot[&0].0;
        let u2 = by_slot[&4].0;
        let u3 = by_slot[&8].0;
        let u1_inv = by_slot[&1].0;
        let u2_inv = by_slot[&5].0;
        let u3_inv = by_slot[&9].0;
        let u_gen = [u1, u2, u3];
        let u_inv = [u1_inv, u2_inv, u3_inv];
        let u_twists = [by_slot[&0].1, by_slot[&4].1, by_slot[&8].1];

        let t2_gen = [
            mat5_mul(&faces[0], &faces[1]),
            mat5_mul(&faces[4], &faces[5]),
            mat5_mul(&faces[8], &faces[9]),
        ];
        let t2_inv = [
            mat5_mul(&faces[1], &faces[0]),
            mat5_mul(&faces[5], &faces[4]),
            mat5_mul(&faces[9], &faces[8]),
        ];

        // Check whether u_j^2 == t2_gen[j] or its inverse
        let u_sq_equals_t2 = (0..3).all(|j| {
            let u2_mat = mat5_mul(&u_gen[j], &u_gen[j]);
            u2_mat == t2_gen[j] || u2_mat == t2_inv[j]
        });

        let z_of = |c: &Vec5| -> [f64; 3] {
            let lvl = twice_form(&g, c, &v_cusp).to_f64();
            [
                twice_form(&g, c, &unit_vec5(1)).to_f64() / lvl,
                twice_form(&g, c, &unit_vec5(2)).to_f64() / lvl,
                twice_form(&g, c, &unit_vec5(3)).to_f64() / lvl,
            ]
        };
        let z0_vec = z_of(&c0);
        let mut s_mat = [[0.0; 3]; 3];
        for j in 0..3 {
            let zj = z_of(&mat5_vec(&u_gen[j], &c0));
            for i in 0..3 {
                s_mat[i][j] = zj[i] - z0_vec[i];
            }
        }
        let s_inv = invert_3x3(&s_mat);

        Self {
            g,
            c0,
            v_cusp,
            z_inv,
            normals,
            faces,
            transports,
            stabilizer,
            u_gen,
            u_inv,
            t2_gen,
            t2_inv,
            u_twists,
            u_sq_equals_t2,
            s_inv,
            z0_vec,
        }
    }

    fn pow_u(&self, m: [i32; 3]) -> Mat5 {
        let mut out = mat5_id();
        for j in 0..3 {
            let step = if m[j] >= 0 {
                &self.u_gen[j]
            } else {
                &self.u_inv[j]
            };
            for _ in 0..m[j].abs() {
                out = mat5_mul(&out, step);
            }
        }
        out
    }

    fn approx_coords(&self, c: &Vec5) -> [f64; 3] {
        let lvl = twice_form(&self.g, c, &self.v_cusp).to_f64();
        let dz = [
            twice_form(&self.g, c, &unit_vec5(1)).to_f64() / lvl - self.z0_vec[0],
            twice_form(&self.g, c, &unit_vec5(2)).to_f64() / lvl - self.z0_vec[1],
            twice_form(&self.g, c, &unit_vec5(3)).to_f64() / lvl - self.z0_vec[2],
        ];
        [
            self.s_inv[0][0] * dz[0] + self.s_inv[0][1] * dz[1] + self.s_inv[0][2] * dz[2],
            self.s_inv[1][0] * dz[0] + self.s_inv[1][1] * dz[1] + self.s_inv[1][2] * dz[2],
            self.s_inv[2][0] * dz[0] + self.s_inv[2][1] * dz[1] + self.s_inv[2][2] * dz[2],
        ]
    }

    /// Exact canonicalization of cell center `c` modulo `Z^3 = <u_1, u_2, u_3>`.
    /// Returns `(c_canon, n)` where `c = u_1^{n[0]} u_2^{n[1]} u_3^{n[2]} c_canon`
    /// and `c_canon` is the unique lexicographically minimal global minimizer of `-2 B(c', c_0)`.
    fn canonicalize_z3(&self, c: &Vec5) -> (Vec5, [i32; 3]) {
        let approx = self.approx_coords(c);
        let mut m = [
            approx[0].round() as i32,
            approx[1].round() as i32,
            approx[2].round() as i32,
        ];
        let mut cur = mat5_vec(&self.pow_u([-m[0], -m[1], -m[2]]), c);
        let mut cur_cost = twice_form(&self.g, &cur, &self.c0).scale(-1);
        loop {
            let mut improved = false;
            let mut best_c = cur;
            let mut best_cost = cur_cost;
            let mut best_dm = [0i32; 3];
            for dx in -1..=1 {
                for dy in -1..=1 {
                    for dz in -1..=1 {
                        if dx == 0 && dy == 0 && dz == 0 {
                            continue;
                        }
                        let cand = mat5_vec(&self.pow_u([-dx, -dy, -dz]), &cur);
                        let cc = twice_form(&self.g, &cand, &self.c0).scale(-1);
                        let cmp = cc.cmp_exact(best_cost);
                        if cmp == std::cmp::Ordering::Less
                            || (cmp == std::cmp::Ordering::Equal && cand < best_c)
                        {
                            best_c = cand;
                            best_cost = cc;
                            best_dm = [dx, dy, dz];
                            improved = true;
                        }
                    }
                }
            }
            if !improved {
                return (cur, m);
            }
            cur = best_c;
            cur_cost = best_cost;
            m[0] += best_dm[0];
            m[1] += best_dm[1];
            m[2] += best_dm[2];
        }
    }
}

// =================================================================================================
// 2. EXACT Z^3-BLOCH HOROSPHERE QUOTIENT GRAPH (H_0 .. H_{D_max})
// =================================================================================================

#[derive(Clone)]
struct BlochCuspSlab {
    d_max: usize,
    layer_counts: Vec<usize>,
    orbit_depth: Vec<usize>,
    orbit_centers: Vec<Vec5>,
    // For each orbit alpha: 24 edges (target_orbit, shift_x, shift_y, shift_z)
    edges: Vec<[(usize, [i32; 3]); 24]>,
    reciprocity_errors: usize,
    in_degree_H0_error: usize,
}

impl BlochCuspSlab {
    fn build(cox: &CoxeterSetup, d_max: usize) -> Self {
        let mut orbit_centers: Vec<Vec5> = vec![cox.c0];
        let mut orbit_depth: Vec<usize> = vec![0];
        let mut center_to_orbit: HashMap<Vec5, usize> = HashMap::from([(cox.c0, 0)]);
        let mut frames: Vec<Mat5> = vec![mat5_id()];
        let mut edges_tmp: Vec<[(usize, [i32; 3]); 24]> = Vec::new();

        // Notice: H_0 has ONLY 1 orbit under Z^3 = <u_1, u_2, u_3>!
        // Each layer step takes c_0 -> k_a c_0 which canonicalizes back to c_0 with shift delta in Z^3.
        let mut head = 0;
        while head < orbit_centers.len() {
            let d_here = orbit_depth[head];
            let g_here = frames[head];
            let mut row = [(usize::MAX, [0i32; 3]); 24];
            for slot in 0..24 {
                let next_frame = mat5_mul(&g_here, &cox.transports[slot]);
                let raw_c = mat5_vec(&next_frame, &cox.c0);
                let (c_canon, shift) = cox.canonicalize_z3(&raw_c);
                let target_id = if let Some(&id) = center_to_orbit.get(&c_canon) {
                    id
                } else if d_here < d_max {
                    let id = orbit_centers.len();
                    center_to_orbit.insert(c_canon, id);
                    orbit_centers.push(c_canon);
                    orbit_depth.push(d_here + 1);
                    let shifted_frame =
                        mat5_mul(&cox.pow_u([-shift[0], -shift[1], -shift[2]]), &next_frame);
                    debug_assert_eq!(mat5_vec(&shifted_frame, &cox.c0), c_canon);
                    frames.push(shifted_frame);
                    id
                } else {
                    usize::MAX
                };
                row[slot] = (target_id, shift);
            }
            edges_tmp.push(row);
            head += 1;
        }

        let mut layer_counts = vec![0usize; d_max + 1];
        for &d in &orbit_depth {
            layer_counts[d] += 1;
        }

        // Verify exact Z^3-graph reciprocity: if u --(+shift)--> v, then v has an edge --(-shift)--> u
        let mut reciprocity_errors = 0usize;
        let n_orb = orbit_centers.len();
        for u in 0..n_orb {
            for s in 0..24 {
                let (v, sh) = edges_tmp[u][s];
                if v == usize::MAX {
                    continue;
                }
                let neg_sh = [-sh[0], -sh[1], -sh[2]];
                let has_rev = edges_tmp[v]
                    .iter()
                    .any(|&(tv, tsh)| tv == u && tsh == neg_sh);
                if !has_rev {
                    reciprocity_errors += 1;
                }
            }
        }

        // Verify H_0 internal edges are exact +-e_1, +-e_2, +-e_3
        let mut h0_shifts = HashSet::new();
        for s in 0..24 {
            let (v, sh) = edges_tmp[0][s];
            if v == 0 {
                h0_shifts.insert(sh);
            }
        }
        let expected_h0: HashSet<[i32; 3]> = HashSet::from([
            [1, 0, 0],
            [-1, 0, 0],
            [0, 1, 0],
            [0, -1, 0],
            [0, 0, 1],
            [0, 0, -1],
        ]);
        let in_degree_h0_error = if h0_shifts == expected_h0 { 0 } else { 1 };

        Self {
            d_max,
            layer_counts,
            orbit_depth,
            orbit_centers,
            edges: edges_tmp,
            reciprocity_errors,
            in_degree_H0_error: in_degree_h0_error,
        }
    }

    /// Evaluate exact Bloch scalar operator `A(k_3) = Delta_{3434}(k_3) + m^2 I`
    /// where `neumann_floor = false` uses diagonal `24 + m^2` (Dirichlet 0 outside `d_max`)
    /// and `neumann_floor = true` uses internal subgraph degree `+ m^2` (Neumann floor).
    fn eval_lambda_bdy(&self, k3: [f64; 3], m_sq: f64, neumann_floor: bool) -> (f64, Vec<C64>) {
        let n = self.orbit_centers.len();
        assert!(n >= 2);
        let nb = n - 1;

        // Build A_00, A_B0 (length nb), and dense A_BB (nb x nb) when nb <= 400, else CG
        let mut a00 = m_sq + if neumann_floor { 0.0 } else { 24.0 };
        let mut deg0 = 0.0;
        let mut b_vec = vec![C64::ZERO; nb];
        for s in 0..24 {
            let (v, sh) = self.edges[0][s];
            if v == usize::MAX {
                continue;
            }
            deg0 += 1.0;
            let ph = C64::exp_i(
                k3[0] * (sh[0] as f64) + k3[1] * (sh[1] as f64) + k3[2] * (sh[2] as f64),
            );
            if v == 0 {
                a00 -= ph.re;
            } else {
                // Edge 0 -> (v, sh) contributes -ph to A_{0, v} and -conj(ph) to A_{v, 0}.
                // Store rhs = -A_B0 u_0 (+conj(ph)) so phi_b = -A_BB^{-1} A_B0 u_0 is the positive harmonic extension.
                b_vec[v - 1] = b_vec[v - 1].add(ph.conj());
            }
        }
        if neumann_floor {
            a00 += deg0;
        }

        let phi_b = if nb <= 400 {
            let mut abb = vec![C64::ZERO; nb * nb];
            for u in 1..n {
                let ui = u - 1;
                let mut deg_u = 0.0;
                for s in 0..24 {
                    let (v, sh) = self.edges[u][s];
                    if v == usize::MAX {
                        continue;
                    }
                    deg_u += 1.0;
                    if v >= 1 {
                        let vi = v - 1;
                        let ph = C64::exp_i(
                            k3[0] * (sh[0] as f64)
                                + k3[1] * (sh[1] as f64)
                                + k3[2] * (sh[2] as f64),
                        );
                        abb[ui * nb + vi] = abb[ui * nb + vi].sub(ph);
                    }
                }
                let diag = m_sq + if neumann_floor { deg_u } else { 24.0 };
                abb[ui * nb + ui] = abb[ui * nb + ui].add(C64::new(diag, 0.0));
            }
            solve_hermitian_pd_cholesky(&abb, &b_vec, nb)
        } else {
            // Matrix-free Jacobi-preconditioned Conjugate Gradient for nb = 6382 (D_max = 3)
            let mut diag_vals = vec![0.0f64; nb];
            // Precompute edge phases once for this k3
            let mut adj_list: Vec<Vec<(usize, C64)>> = vec![Vec::new(); nb];
            for u in 1..n {
                let ui = u - 1;
                let mut deg_u = 0.0;
                for s in 0..24 {
                    let (v, sh) = self.edges[u][s];
                    if v == usize::MAX {
                        continue;
                    }
                    deg_u += 1.0;
                    if v >= 1 {
                        let vi = v - 1;
                        let ph = C64::exp_i(
                            k3[0] * (sh[0] as f64)
                                + k3[1] * (sh[1] as f64)
                                + k3[2] * (sh[2] as f64),
                        );
                        adj_list[ui].push((vi, ph));
                    }
                }
                diag_vals[ui] = m_sq + if neumann_floor { deg_u } else { 24.0 };
            }
            solve_hermitian_pd_cg(&diag_vals, &adj_list, &b_vec)
        };

        // Schur complement: A_00 + A_0B phi_b = A_00 - b_vec^H phi_b (since A_0B = -b_vec^H)
        let mut dot_re = 0.0f64;
        for i in 0..nb {
            let term = b_vec[i].conj().mul(phi_b[i]);
            dot_re += term.re;
        }
        (a00 - dot_re, phi_b)
    }
}

fn solve_hermitian_pd_cholesky(a: &[C64], b: &[C64], n: usize) -> Vec<C64> {
    let mut l = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..=i {
            let mut sum = a[i * n + j];
            for k in 0..j {
                sum = sum.sub(l[i * n + k].mul(l[j * n + k].conj()));
            }
            if i == j {
                assert!(sum.re > 1e-13, "Non-PD A_BB at i={i}: {}", sum.re);
                l[i * n + j] = C64::new(sum.re.sqrt(), 0.0);
            } else {
                let diag = l[j * n + j].re;
                l[i * n + j] = sum.scale(1.0 / diag);
            }
        }
    }
    let mut y = vec![C64::ZERO; n];
    for i in 0..n {
        let mut sum = b[i];
        for k in 0..i {
            sum = sum.sub(l[i * n + k].mul(y[k]));
        }
        y[i] = sum.scale(1.0 / l[i * n + i].re);
    }
    let mut x = vec![C64::ZERO; n];
    for i in (0..n).rev() {
        let mut sum = y[i];
        for k in (i + 1)..n {
            sum = sum.sub(l[k * n + i].conj().mul(x[k]));
        }
        x[i] = sum.scale(1.0 / l[i * n + i].re);
    }
    x
}

fn solve_hermitian_pd_cg(
    diag: &[f64],
    adj: &[Vec<(usize, C64)>],
    b: &[C64],
) -> Vec<C64> {
    let n = b.len();
    let mut x = vec![C64::ZERO; n];
    let mut r = b.to_vec();
    let mut z: Vec<C64> = (0..n).map(|i| r[i].scale(1.0 / diag[i])).collect();
    let mut p = z.clone();
    let mut rz: f64 = (0..n).map(|i| r[i].conj().mul(z[i]).re).sum();
    let b_norm = b.iter().map(|v| v.norm_sq()).sum::<f64>().sqrt().max(1.0);
    let mut ap = vec![C64::ZERO; n];

    for _iter in 0..500 {
        for i in 0..n {
            let mut acc = x[i]; // dummy
            let _ = acc;
            let mut val = p[i].scale(diag[i]);
            for &(j, ph) in &adj[i] {
                val = val.sub(ph.mul(p[j]));
            }
            ap[i] = val;
        }
        let pap: f64 = (0..n).map(|i| p[i].conj().mul(ap[i]).re).sum();
        if pap <= 1e-30 {
            break;
        }
        let alpha = rz / pap;
        let mut r_norm_sq = 0.0;
        for i in 0..n {
            x[i] = x[i].add(p[i].scale(alpha));
            r[i] = r[i].sub(ap[i].scale(alpha));
            r_norm_sq += r[i].norm_sq();
        }
        if r_norm_sq.sqrt() <= 1e-13 * b_norm {
            break;
        }
        let mut rz_new = 0.0;
        for i in 0..n {
            z[i] = r[i].scale(1.0 / diag[i]);
            rz_new += r[i].conj().mul(z[i]).re;
        }
        let beta = rz_new / rz;
        for i in 0..n {
            p[i] = z[i].add(p[i].scale(beta));
        }
        rz = rz_new;
    }
    x
}

// =================================================================================================
// 3. POSITION-SPACE CROSS-CHECK, BF THRESHOLD, K(d, x), AND 24-PORT W(F4) WALK PROBE
// =================================================================================================

fn is_cholesky_pd_real(a: &[f64], n: usize) -> bool {
    let mut l = vec![0.0f64; n * n];
    for i in 0..n {
        for j in 0..=i {
            let mut sum = a[i * n + j];
            for k in 0..j {
                sum -= l[i * n + k] * l[j * n + k];
            }
            if i == j {
                if sum <= 1e-12 || !sum.is_finite() {
                    return false;
                }
                l[i * n + j] = sum.sqrt();
            } else {
                l[i * n + j] = sum / l[j * n + j];
            }
        }
    }
    true
}

fn find_min_eig_abb_k0(slab: &BlochCuspSlab, neumann_floor: bool) -> f64 {
    let n = slab.orbit_centers.len();
    let nb = n - 1;
    let mut a0 = vec![0.0f64; nb * nb];
    for u in 1..n {
        let ui = u - 1;
        let mut deg_u = 0.0;
        for s in 0..24 {
            let (v, _) = slab.edges[u][s];
            if v == usize::MAX {
                continue;
            }
            deg_u += 1.0;
            if v >= 1 {
                a0[ui * nb + (v - 1)] -= 1.0;
            }
        }
        let diag = if neumann_floor { deg_u } else { 24.0 };
        a0[ui * nb + ui] += diag;
    }
    // Bisection for smallest eigenvalue of a0
    let mut lo = 0.0f64;
    let mut hi = 24.0f64;
    for _ in 0..45 {
        let mid = 0.5 * (lo + hi);
        let mut shifted = a0.clone();
        for i in 0..nb {
            shifted[i * nb + i] -= mid;
        }
        if is_cholesky_pd_real(&shifted, nb) {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Direct full position-space cross-check for L = 8, D_max = 1 (512 boundary + 9,216 bulk nodes)
/// built directly from `edges` without Fourier decomposition, compared against `hat_Lambda_bdy(k_3)`.
fn verify_position_space_vs_bloch_l8_d1(slab_d1: &BlochCuspSlab, m_sq: f64) -> f64 {
    assert_eq!(slab_d1.layer_counts, vec![1, 18]);
    let l = 8usize;
    let l3 = l * l * l; // 512
    let n_orb = 19usize;
    let n_bulk = 18 * l3; // 9,216
    let idx_of = |x: usize, y: usize, z: usize, orb: usize| -> usize {
        ((x * l + y) * l + z) * n_orb + orb
    };

    // Apply full position-space A_BB to a bulk vector (length n_bulk)
    // Bulk node index for orb in 1..19 at (x,y,z) is ((x*l+y)*l+z)*18 + (orb-1)
    let b_idx_of = |x: usize, y: usize, z: usize, orb: usize| -> usize {
        ((x * l + y) * l + z) * 18 + (orb - 1)
    };

    // Test boundary plane wave u_0(x) = cos(k . x) with k = (2pi/8)*(1, 2, 0)
    let kx = 2.0 * PI / 8.0 * 1.0;
    let ky = 2.0 * PI / 8.0 * 2.0;
    let kz = 0.0f64;
    let mut u0 = vec![0.0f64; l3];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let p = (x * l + y) * l + z;
                u0[p] = (kx * (x as f64) + ky * (y as f64) + kz * (z as f64)).cos();
            }
        }
    }

    // RHS = -A_B0 u0
    let mut rhs = vec![0.0f64; n_bulk];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                for orb in 1..n_orb {
                    let row = b_idx_of(x, y, z, orb);
                    let mut sum = 0.0;
                    for s in 0..24 {
                        let (tgt, sh) = slab_d1.edges[orb][s];
                        if tgt == 0 {
                            let nx = (x as i32 + sh[0]).rem_euclid(l as i32) as usize;
                            let ny = (y as i32 + sh[1]).rem_euclid(l as i32) as usize;
                            let nz = (z as i32 + sh[2]).rem_euclid(l as i32) as usize;
                            sum += u0[(nx * l + ny) * l + nz];
                        }
                    }
                    rhs[row] = sum; // -(-1) = +1
                }
            }
        }
    }

    // Real CG solve on full 9,216 x 9,216 sparse matrix A_BB (Dirichlet floor)
    let apply_abb = |v: &[f64]| -> Vec<f64> {
        let mut out = vec![0.0f64; n_bulk];
        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    for orb in 1..n_orb {
                        let row = b_idx_of(x, y, z, orb);
                        let mut val = (24.0 + m_sq) * v[row];
                        for s in 0..24 {
                            let (tgt, sh) = slab_d1.edges[orb][s];
                            if tgt >= 1 && tgt < n_orb {
                                let nx = (x as i32 + sh[0]).rem_euclid(l as i32) as usize;
                                let ny = (y as i32 + sh[1]).rem_euclid(l as i32) as usize;
                                let nz = (z as i32 + sh[2]).rem_euclid(l as i32) as usize;
                                val -= v[b_idx_of(nx, ny, nz, tgt)];
                            }
                        }
                        out[row] = val;
                    }
                }
            }
        }
        out
    };

    let mut phi_b = vec![0.0f64; n_bulk];
    let mut r = rhs.clone();
    let mut p = r.clone();
    let mut rr: f64 = r.iter().map(|v| v * v).sum();
    for _ in 0..200 {
        let ap = apply_abb(&p);
        let pap: f64 = p.iter().zip(ap.iter()).map(|(a, b)| a * b).sum();
        let alpha = rr / pap;
        let mut rr_new = 0.0;
        for i in 0..n_bulk {
            phi_b[i] += alpha * p[i];
            r[i] -= alpha * ap[i];
            rr_new += r[i] * r[i];
        }
        if rr_new.sqrt() < 1e-13 {
            break;
        }
        let beta = rr_new / rr;
        for i in 0..n_bulk {
            p[i] = r[i] + beta * p[i];
        }
        rr = rr_new;
    }

    // Evaluate (Lambda_bdy u0) = A_00 u0 + A_0B phi_b in position space
    let (lam_bloch, _) = slab_d1.eval_lambda_bdy([kx, ky, kz], m_sq, false);
    let mut max_err = 0.0f64;
    let _ = idx_of;
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let p0 = (x * l + y) * l + z;
                let mut val = (24.0 + m_sq) * u0[p0];
                for s in 0..24 {
                    let (tgt, sh) = slab_d1.edges[0][s];
                    let nx = (x as i32 + sh[0]).rem_euclid(l as i32) as usize;
                    let ny = (y as i32 + sh[1]).rem_euclid(l as i32) as usize;
                    let nz = (z as i32 + sh[2]).rem_euclid(l as i32) as usize;
                    if tgt == 0 {
                        val -= u0[(nx * l + ny) * l + nz];
                    } else if tgt < n_orb {
                        val -= phi_b[b_idx_of(nx, ny, nz, tgt)];
                    }
                }
                let expected = lam_bloch * u0[p0];
                max_err = max_err.max((val - expected).abs());
            }
        }
    }
    max_err
}

/// Evaluate exact `hat_Lambda_bdy(k_3)` and depth-resolved Poisson kernel `K(d, x)` on periodic `L x L x L`
/// using W(B_3) octahedral symmetry to reduce 3D BZ solves by ~30x.
fn eval_full_bz_and_greens(slab: &BlochCuspSlab, l: usize, m_sq: f64, neumann: bool) {
    let d_max = slab.d_max;
    // Map every BZ point (nx, ny, nz) in 0..L to its sorted positive representative (a <= b <= c <= L/2)
    let fold = |n: usize| -> usize {
        if n <= l / 2 { n } else { l - n }
    };
    let mut rep_map: HashMap<[usize; 3], usize> = HashMap::new();
    let mut reps: Vec<[usize; 3]> = Vec::new();
    let mut grid_rep = vec![0usize; l * l * l];
    for nx in 0..l {
        for ny in 0..l {
            for nz in 0..l {
                let mut arr = [fold(nx), fold(ny), fold(nz)];
                arr.sort_unstable();
                let rid = if let Some(&id) = rep_map.get(&arr) {
                    id
                } else {
                    let id = reps.len();
                    rep_map.insert(arr, id);
                    reps.push(arr);
                    id
                };
                grid_rep[(nx * l + ny) * l + nz] = rid;
            }
        }
    }

    let mut rep_lam = vec![0.0f64; reps.len()];
    let mut rep_kd = vec![vec![0.0f64; d_max + 1]; reps.len()];
    let scale = 2.0 * PI / (l as f64);
    for (rid, &[ax, ay, az]) in reps.iter().enumerate() {
        let k3 = [scale * (ax as f64), scale * (ay as f64), scale * (az as f64)];
        let (lam, phi_b) = slab.eval_lambda_bdy(k3, m_sq, neumann);
        rep_lam[rid] = lam;
        rep_kd[rid][0] = 1.0; // Dirichlet u_0 = 1 at origin in DFT
        for (i, amp) in phi_b.iter().enumerate() {
            let d = slab.orbit_depth[i + 1];
            // Total layer-d scalar sum in unit cell at momentum k_3
            // Note: because of W(B_3) symmetry of the orbit sum at fixed depth d, sum_{alpha in H_d} phi(alpha, k_3) is real!
            rep_kd[rid][d] += amp.re;
        }
    }

    // Reconstruct position space along (r, 0, 0) for r = 0..=L/2
    let inv_l3 = 1.0 / ((l * l * l) as f64);
    println!("  Greens/DtN position space L={l}, D_max={d_max}, neumann={neumann}, m2={m_sq:.4} (irred reps={}):", reps.len());
    println!("    [k=0] sum_alpha phi(d) = {:?}", rep_kd[0]);
    for r in 0..=(l / 2) {
        let mut lam_x = 0.0f64;
        let mut k_x = vec![0.0f64; d_max + 1];
        for nx in 0..l {
            let cos_x = (scale * (nx as f64) * (r as f64)).cos();
            for ny in 0..l {
                for nz in 0..l {
                    let rid = grid_rep[(nx * l + ny) * l + nz];
                    lam_x += rep_lam[rid] * cos_x;
                    for d in 0..=d_max {
                        k_x[d] += rep_kd[rid][d] * cos_x;
                    }
                }
            }
        }
        lam_x *= inv_l3;
        for d in 0..=d_max {
            k_x[d] *= inv_l3;
        }
        println!("    x=({r},0,0): Lambda_bdy(x)={:.6e}, K_d(x)={:?}", lam_x, k_x.iter().map(|v| format!("{v:.6e}")).collect::<Vec<_>>());
    }
}

/// Build the exact T_1, T_2, T_3 (period-2) labelled cusp quotient slab H_0..H_{d_max}
/// and evolve the 24-port W(F_4) unitary walk from a bulk source at depth d = 1 onto H_0.
fn run_24port_wf4_walk_probe(cox: &CoxeterSetup) {
    // Use exact T_1, T_2, T_3 (period = 2 unit cell, 8 cells in H_0, 144 in H_1, 2640 in H_2 -> 2792 docks!)
    // And place a localized bulk source inside a 4x4x4 periodic supercell of T_1, T_2, T_3 (L = 8!)
    // Actually we can build ONLY the exact T_1, T_2, T_3 unit cell (2,792 docks) with shifts in Z^3 (on T-lattice),
    // and propagate on an L_T = 4 periodic T-box (which is an exact 8x8x8 H_0 horosphere!) sparsely!
    let t_d_max = 2usize;
    // Canonicalize modulo T_1, T_2, T_3 (step = 2 units on H_0)
    let canon_t = |c: &Vec5| -> (Vec5, [i32; 3]) {
        let (c_u, m_u) = cox.canonicalize_z3(c);
        // m_u = 2 * m_t + rem where rem in {0, 1}
        let mut mt = [0i32; 3];
        let mut rem = [0i32; 3];
        for j in 0..3 {
            mt[j] = m_u[j].div_euclid(2);
            rem[j] = m_u[j].rem_euclid(2);
        }
        let c_canon = mat5_vec(&cox.pow_u([rem[0], rem[1], rem[2]]), &c_u);
        (c_canon, mt)
    };

    let mut centers = vec![cox.c0];
    let mut depths = vec![0usize];
    let mut frames = vec![mat5_id()];
    let mut map: HashMap<Vec5, usize> = HashMap::from([(cox.c0, 0)]);

    // Phase 1: discover all 8 H_0 docks via exact label-preserving transports over LAYER_SLOTS
    let mut layer_head = 0usize;
    while layer_head < centers.len() {
        let g = frames[layer_head];
        for &s in &LAYER_SLOTS {
            let nf = mat5_mul(&g, &cox.transports[s]);
            let rc = mat5_vec(&nf, &cox.c0);
            let (cc, mt) = canon_t(&rc);
            if !map.contains_key(&cc) {
                let id = centers.len();
                map.insert(cc, id);
                centers.push(cc);
                depths.push(0usize);
                let shifted = mat5_mul(
                    &cox.pow_u([-2 * mt[0], -2 * mt[1], -2 * mt[2]]),
                    &nf,
                );
                frames.push(shifted);
            }
        }
        layer_head += 1;
    }
    assert_eq!(centers.len(), 8, "Expected 8 H_0 docks in T-quotient");

    let mut edges: Vec<[(i32, [i32; 3]); 24]> = Vec::new();
    let mut inconsistent_frames = 0usize;
    let mut head = 0;
    while head < centers.len() {
        let g = frames[head];
        let d = depths[head];
        let mut row = [(-1i32, [0i32; 3]); 24];
        for s in 0..24 {
            let nf = mat5_mul(&g, &cox.transports[s]);
            let rc = mat5_vec(&nf, &cox.c0);
            let (cc, mt) = canon_t(&rc);
            let shifted = mat5_mul(
                &cox.pow_u([-2 * mt[0], -2 * mt[1], -2 * mt[2]]),
                &nf,
            );
            let tid = if let Some(&id) = map.get(&cc) {
                if frames[id] != shifted {
                    inconsistent_frames += 1;
                }
                id as i32
            } else if d < t_d_max {
                let id = centers.len();
                map.insert(cc, id);
                centers.push(cc);
                depths.push(d + 1);
                frames.push(shifted);
                id as i32
            } else {
                -1
            };
            row[s] = (tid, mt);
        }
        edges.push(row);
        head += 1;
    }

    let mut t_reciprocity_errs = 0usize;
    for u in 0..centers.len() {
        for s in 0..24 {
            let (v, sh) = edges[u][s];
            if v >= 0 {
                let (back_u, back_sh) = edges[v as usize][OPP_SLOT[s]];
                if back_u != u as i32 || back_sh != [-sh[0], -sh[1], -sh[2]] {
                    t_reciprocity_errs += 1;
                }
            }
        }
    }
    assert_eq!(inconsistent_frames, 0, "Frame label inconsistency in T-quotient");
    assert_eq!(t_reciprocity_errs, 0, "Reciprocity error in T-quotient");

    let mut counts = vec![0usize; t_d_max + 1];
    for &d in &depths {
        counts[d] += 1;
    }
    println!("\nT-quotient (2x2x2 unit cell) counts for D_max={t_d_max}: {:?} (total {} docks)", counts, centers.len());

    // Propagate sparse 24-port W(F_4) unitary walk on L_T = 4 (8x8x8 H_0 horosphere)
    // State key: ((tx, ty, tz), dock_id) with [C64; 24]
    // Use W(F_4)-invariant unitary coin: U_wf4 = (I_24 + (zeta6 - 1) Q_S) * C_doublet
    // where C_doublet keeps with (1+w)/2 and flips slot<->opp(slot) with (1-w)/2!
    // (Wait: and also test pure Grover 24-port G_24 = 2 Q_S - I_24!)
    let lt = 4i32;
    let w_re = -0.5f64;
    let w_im = (3.0f64).sqrt() * 0.5;
    let c_keep = C64::new(0.5 * (1.0 + w_re), 0.5 * w_im);
    let c_flip = C64::new(0.5 * (1.0 - w_re), -0.5 * w_im);
    let z_m1 = C64::new(-0.5, (3.0f64).sqrt() * 0.5); // zeta6 - 1 = e^{i pi/3} - 1 = w!

    // Pick a bulk dock at depth 1 (first dock with depth == 1, at T = (0, 0, 0))
    let src_dock = depths.iter().position(|&d| d == 1).unwrap();
    let mut state: HashMap<([i32; 3], usize), [C64; 24]> = HashMap::new();
    let mut init_ports = [C64::ZERO; 24];
    let inv_s24 = 1.0 / (24.0f64).sqrt();
    for s in 0..24 {
        init_ports[s] = C64::new(inv_s24, 0.0);
    }
    state.insert(([0, 0, 0], src_dock), init_ports);

    println!("  24-port W(F_4) unitary walk from bulk depth d=1 (dock {src_dock}) on 8x8x8 horosphere slab:");
    let mut prev_h0_prob = 0.0f64;
    for t in 1..=10 {
        // 1. Coin: first doublet coin C_12, then W(F_4) singlet mixer (I + (zeta6 - 1) Q_S)
        // 2. Stream: across exact {3,4,3,4} edges (with reflecting frontier at bottom d = 2 missing links)
        let mut next: HashMap<([i32; 3], usize), [C64; 24]> = HashMap::new();
        for (&(tpos, d), ports) in &state {
            // Doublet coin
            let mut after_d = [C64::ZERO; 24];
            for s in 0..24 {
                let os = OPP_SLOT[s];
                after_d[s] = ports[s].mul(c_keep).add(ports[os].mul(c_flip));
            }
            // W(F_4) singlet mixer: v -> v + (zeta6 - 1) * mean(v)
            let mut sum = C64::ZERO;
            for s in 0..24 {
                sum = sum.add(after_d[s]);
            }
            let shift_amp = sum.scale(1.0 / 24.0).mul(z_m1);
            let mut after_coin = [C64::ZERO; 24];
            for s in 0..24 {
                after_coin[s] = after_d[s].add(shift_amp);
            }
            // Stream
            for s in 0..24 {
                let amp = after_coin[s];
                if amp.norm_sq() < 1e-30 {
                    continue;
                }
                let (tgt, sh) = edges[d][s];
                if tgt >= 0 {
                    let nt = [
                        (tpos[0] + sh[0]).rem_euclid(lt),
                        (tpos[1] + sh[1]).rem_euclid(lt),
                        (tpos[2] + sh[2]).rem_euclid(lt),
                    ];
                    let entry = next.entry((nt, tgt as usize)).or_insert([C64::ZERO; 24]);
                    entry[s] = entry[s].add(amp);
                } else {
                    // Reflecting floor at d = d_max
                    let entry = next.entry((tpos, d)).or_insert([C64::ZERO; 24]);
                    let os = OPP_SLOT[s];
                    entry[os] = entry[os].add(amp);
                }
            }
        }
        state = next;
        let mut norm_sq = 0.0f64;
        let mut p_d = vec![0.0f64; t_d_max + 1];
        for (&(_, d), ports) in &state {
            let p: f64 = ports.iter().map(|v| v.norm_sq()).sum();
            norm_sq += p;
            p_d[depths[d]] += p;
        }
        let flux_onto_h0 = p_d[0] - prev_h0_prob;
        prev_h0_prob = p_d[0];
        println!(
            "    t={t:2}: norm_err={:.2e}, P(H0)={:.8}, flux_H0={:+.8}, P(H1)={:.8}, P(H2)={:.8}, active_docks={}",
            (norm_sq - 1.0).abs(),
            p_d[0],
            flux_onto_h0,
            p_d[1],
            p_d[2],
            state.len()
        );
    }
}

fn main() {
    let t0 = Instant::now();
    let cox = CoxeterSetup::build();
    println!("Coxeter build: u_sq_equals_t2 = {}", cox.u_sq_equals_t2);

    let slab1 = BlochCuspSlab::build(&cox, 1);
    let pos_err = verify_position_space_vs_bloch_l8_d1(&slab1, 0.0);
    println!("Position-space L=8 D_max=1 vs Bloch max err (m^2=0): {:.3e}", pos_err);

    for d_max in [1usize, 2] {
        let slab = BlochCuspSlab::build(&cox, d_max);
        let bf_dir = find_min_eig_abb_k0(&slab, false);
        let bf_neu = find_min_eig_abb_k0(&slab, true);
        println!("D_max={d_max}: min_eig(A_BB(0)) Dirichlet = {:.8}, Neumann = {:.8}", bf_dir, bf_neu);
        eval_full_bz_and_greens(&slab, 12, 0.0, false);
        eval_full_bz_and_greens(&slab, 12, 0.0, true);
        if d_max == 2 {
            // Test near the discrete BF threshold (e.g. m^2 = -bf_dir + 0.5)
            eval_full_bz_and_greens(&slab, 12, -bf_dir + 0.5, false);
        }
    }

    run_24port_wf4_walk_probe(&cox);
    println!("\nElapsed: {:.3}s", t0.elapsed().as_secs_f64());
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_coxeter_parabolic_setup() {
        let cox = CoxeterSetup::build();
        assert!(cox.u_sq_equals_t2);
    }
}
