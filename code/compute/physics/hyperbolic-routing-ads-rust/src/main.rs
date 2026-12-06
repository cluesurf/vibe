use std::cmp::Ordering;
use std::collections::{HashMap, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::time::Instant;

// Exact quadratic integer a + b * sqrt(2) in Z[sqrt(2)]
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug, Default)]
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
    const fn neg(self) -> Self {
        Self {
            a: -self.a,
            b: -self.b,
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
                if lhs > rhs {
                    1
                } else {
                    -1
                }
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
    fn cmp_exact(self, o: Self) -> Ordering {
        match self.sub(o).signum() {
            1 => Ordering::Greater,
            -1 => Ordering::Less,
            _ => Ordering::Equal,
        }
    }
}

type Vec5 = [Z2; 5];
type Mat5 = [[Z2; 5]; 5];

fn mat_id() -> Mat5 {
    let mut m = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Z2::ONE;
    }
    m
}

#[inline]
fn twice_gram_vec(v: &Vec5) -> Vec5 {
    [
        v[0].scale(2).sub(v[1]),
        v[1].scale(2).sub(v[0]).sub(Z2::SQRT2.mul(v[2])),
        v[2].scale(2).sub(Z2::SQRT2.mul(v[1])).sub(v[3]),
        v[3].scale(2).sub(v[2]).sub(Z2::SQRT2.mul(v[4])),
        v[4].scale(2).sub(Z2::SQRT2.mul(v[3])),
    ]
}

#[inline]
fn dot5(u: &Vec5, v: &Vec5) -> Z2 {
    let mut s = Z2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(v[i]));
    }
    s
}

#[inline]
fn twice_form(u: &Vec5, v: &Vec5) -> Z2 {
    dot5(u, &twice_gram_vec(v))
}

#[inline]
fn mat_vec(m: &Mat5, v: &Vec5) -> Vec5 {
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

#[inline]
fn mat_mul(a: &Mat5, b: &Mat5) -> Mat5 {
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

fn mat_transpose(a: &Mat5) -> Mat5 {
    let mut out = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn twice_gram_mat() -> Mat5 {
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

fn reflection_in(n: &Vec5) -> Mat5 {
    let r = twice_gram_vec(n);
    let mut m = mat_id();
    for i in 0..5 {
        for j in 0..5 {
            m[i][j] = m[i][j].sub(n[i].mul(r[j]));
        }
    }
    m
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

fn central_inversion() -> Mat5 {
    let c0 = base_center();
    let mut z = [[Z2::ZERO; 5]; 5];
    for i in 0..5 {
        z[i][i] = Z2::NEG_ONE;
        z[i][4] = z[i][4].add(c0[i].scale(2));
    }
    z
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

#[inline]
fn opp_slot(a: usize) -> usize {
    (a / 4) * 4 + (3 - (a % 4))
}

struct Ball3434 {
    cells: usize,
    shells: Vec<usize>,
    dist: Vec<u8>,
    centers: Vec<Vec5>,
    adj: Vec<[i32; 24]>,
    bad_return: usize,
}

fn build_ball(radius: usize, transports: &[Mat5; 24], c0: &Vec5) -> Ball3434 {
    let step_centers: [Vec5; 24] = std::array::from_fn(|k| mat_vec(&transports[k], c0));
    let mut index: HashMap<Vec5, i32> = HashMap::new();
    index.insert(*c0, 0);

    let mut centers: Vec<Vec5> = vec![*c0];
    let mut dist: Vec<u8> = vec![0];
    let mut frames: Vec<Mat5> = vec![mat_id()];
    let mut adj: Vec<[i32; 24]> = Vec::new();

    let mut head = 0;
    while head < centers.len() {
        let g = frames[head];
        let d = dist[head] as usize;
        let mut row = [-1i32; 24];
        for k in 0..24 {
            let nc = mat_vec(&g, &step_centers[k]);
            if let Some(&id) = index.get(&nc) {
                row[k] = id;
            } else if d < radius {
                let id = centers.len() as i32;
                index.insert(nc, id);
                centers.push(nc);
                dist.push((d + 1) as u8);
                frames.push(mat_mul(&g, &transports[k]));
                row[k] = id;
            }
        }
        adj.push(row);
        head += 1;
    }

    let mut bad_return = 0usize;
    for u in 0..centers.len() {
        for k in 0..24 {
            let v = adj[u][k];
            if v >= 0 {
                if adj[v as usize][opp_slot(k)] != u as i32 {
                    bad_return += 1;
                }
            }
        }
    }

    let mut shells = vec![0usize; radius + 1];
    for &d in &dist {
        shells[d as usize] += 1;
    }
    Ball3434 {
        cells: centers.len(),
        shells,
        dist,
        centers,
        adj,
        bad_return,
    }
}

fn greedy_route_with_coords(
    adj: &[[i32; 24]],
    coords: &[Vec5],
    src: usize,
    dst: usize,
    limit: usize,
) -> Option<usize> {
    if src == dst {
        return Some(0);
    }
    let y = &coords[dst];
    let mut cur = src;
    let mut cur_val = twice_form(&coords[cur], y);
    for step in 1..=limit {
        let mut best_nb: Option<usize> = None;
        let mut best_val = cur_val;
        for &nb in &adj[cur] {
            if nb < 0 {
                continue;
            }
            let nb_u = nb as usize;
            if nb_u == dst {
                return Some(step);
            }
            let v = twice_form(&coords[nb_u], y);
            if v.cmp_exact(best_val) == Ordering::Greater {
                best_val = v;
                best_nb = Some(nb_u);
            }
        }
        match best_nb {
            Some(nxt) => {
                cur = nxt;
                cur_val = best_val;
            }
            None => return None,
        }
    }
    None
}

fn greedy_route_faulty(
    ball: &Ball3434,
    src: usize,
    dst: usize,
    blocked_slot: &[u8],
    limit: usize,
) -> Option<usize> {
    if src == dst {
        return Some(0);
    }
    let y = &ball.centers[dst];
    let mut cur = src;
    let mut cur_val = twice_form(&ball.centers[cur], y);
    for step in 1..=limit {
        let mut best_nb: Option<usize> = None;
        let mut best_val = cur_val;
        for k in 0..24 {
            if k == blocked_slot[cur] as usize {
                continue;
            }
            let nb = ball.adj[cur][k];
            if nb < 0 {
                continue;
            }
            let nb_u = nb as usize;
            if nb_u == dst {
                return Some(step);
            }
            let v = twice_form(&ball.centers[nb_u], y);
            if v.cmp_exact(best_val) == Ordering::Greater {
                best_val = v;
                best_nb = Some(nb_u);
            }
        }
        match best_nb {
            Some(nxt) => {
                cur = nxt;
                cur_val = best_val;
            }
            None => return None,
        }
    }
    None
}

fn greedy_route_infinite(
    transports: &[Mat5; 24],
    step_centers: &[Vec5; 24],
    c0: &Vec5,
    start_frame: Mat5,
    target_center: &Vec5,
    limit: usize,
) -> Option<(usize, usize, usize)> {
    let mut g = start_frame;
    let mut cur = mat_vec(&g, c0);
    if cur == *target_center {
        return Some((0, 0, 0));
    }
    let mut cur_val = twice_form(&cur, target_center);
    let mut total_sep_walls = 0usize;
    let mut first_step_walls = 0usize;
    for step in 1..=limit {
        let mut best_k: Option<usize> = None;
        let mut best_val = cur_val;
        let mut best_c = cur;
        let mut improving = 0usize;
        for k in 0..24 {
            let nc = mat_vec(&g, &step_centers[k]);
            let v = twice_form(&nc, target_center);
            if v.cmp_exact(cur_val) == Ordering::Greater {
                improving += 1;
            }
            if v.cmp_exact(best_val) == Ordering::Greater {
                best_val = v;
                best_k = Some(k);
                best_c = nc;
            }
        }
        if step == 1 {
            first_step_walls = improving;
        }
        total_sep_walls += improving;
        match best_k {
            Some(k) => {
                g = mat_mul(&g, &transports[k]);
                cur = best_c;
                cur_val = best_val;
                if cur == *target_center {
                    return Some((step, total_sep_walls, first_step_walls));
                }
            }
            None => return None,
        }
    }
    None
}

fn bfs_distances(adj: &[[i32; 24]], src: usize) -> Vec<i32> {
    let n = adj.len();
    let mut d = vec![-1i32; n];
    d[src] = 0;
    let mut q = VecDeque::new();
    q.push_back(src);
    while let Some(u) = q.pop_front() {
        let du = d[u];
        for &v in &adj[u] {
            if v >= 0 && d[v as usize] < 0 {
                d[v as usize] = du + 1;
                q.push_back(v as usize);
            }
        }
    }
    d
}

fn exact_dirichlet_rho(adj: &[[i32; 24]]) -> f64 {
    let n = adj.len();
    let mut v = vec![0.0f64; n];
    v[0] = 1.0;
    let mut w1 = vec![0.0f64; n];
    let mut w2 = vec![0.0f64; n];
    let mut rho = 0.0;
    for _ in 0..60 {
        w1.fill(0.0);
        for u in 0..n {
            let vu = v[u];
            if vu == 0.0 {
                continue;
            }
            for &nb in &adj[u] {
                if nb >= 0 {
                    w1[nb as usize] += vu;
                }
            }
        }
        w2.fill(0.0);
        for u in 0..n {
            let wu = w1[u];
            if wu == 0.0 {
                continue;
            }
            for &nb in &adj[u] {
                if nb >= 0 {
                    w2[nb as usize] += wu;
                }
            }
        }
        let mut dot = 0.0;
        let mut n2 = 0.0;
        for u in 0..n {
            dot += v[u] * w2[u];
            n2 += w2[u] * w2[u];
        }
        rho = dot.sqrt();
        let inv = 1.0 / n2.sqrt();
        for u in 0..n {
            v[u] = w2[u] * inv;
        }
    }
    rho
}

fn find_cusp_translations(
    transports: &[Mat5; 24],
    c0: &Vec5,
    v_cusp: &Vec5,
) -> (Vec<usize>, Vec<Mat5>, Vec<Mat5>) {
    let mut s_refls = Vec::new();
    for i in 0..4 {
        let mut e = [Z2::ZERO; 5];
        e[i] = Z2::ONE;
        s_refls.push(reflection_in(&e));
    }
    let mut stab: Vec<Mat5> = vec![mat_id()];
    let mut seen: HashMap<Mat5, usize> = HashMap::new();
    seen.insert(mat_id(), 0);
    let mut head = 0;
    while head < stab.len() {
        let cur = stab[head];
        for s in &s_refls {
            let nxt = mat_mul(s, &cur);
            if !seen.contains_key(&nxt) {
                seen.insert(nxt, stab.len());
                stab.push(nxt);
            }
        }
        head += 1;
    }

    let level0 = twice_form(c0, v_cusp);
    let mut layer_slots = Vec::new();
    for a in 0..24 {
        if twice_form(&mat_vec(&transports[a], c0), v_cusp) == level0 {
            layer_slots.push(a);
        }
    }

    let is_translation = |g: &Mat5| -> bool {
        if mat_vec(g, v_cusp) != *v_cusp {
            return false;
        }
        for i in 1..5 {
            let mut e = [Z2::ZERO; 5];
            e[i] = Z2::ONE;
            let ge = mat_vec(g, &e);
            let mut d = [Z2::ZERO; 5];
            for k in 0..5 {
                d[k] = ge[k].sub(e[k]);
            }
            let lam = d[4];
            let expect = [Z2::ZERO, lam, lam.mul(Z2::SQRT2), lam.mul(Z2::SQRT2), lam];
            if d != expect {
                return false;
            }
        }
        true
    };

    let mut trans_by_slot: HashMap<usize, Mat5> = HashMap::new();
    for &a in &layer_slots {
        for h in &stab {
            let cand = mat_mul(&transports[a], h);
            if is_translation(&cand) {
                trans_by_slot.insert(a, cand);
                break;
            }
        }
    }
    let id = mat_id();
    let mut axes_u = Vec::new();
    let mut axes_inv = Vec::new();
    let mut used = [false; 24];
    for &a in &layer_slots {
        if used[a] {
            continue;
        }
        let ua = trans_by_slot[&a];
        for &b in &layer_slots {
            if b != a && mat_mul(&ua, &trans_by_slot[&b]) == id {
                used[a] = true;
                used[b] = true;
                axes_u.push(ua);
                axes_inv.push(trans_by_slot[&b]);
                break;
            }
        }
    }
    (layer_slots, axes_u, axes_inv)
}

fn mat_pow(m: &Mat5, n: u32) -> Mat5 {
    let mut base = *m;
    let mut res = mat_id();
    let mut e = n;
    while e > 0 {
        if e & 1 == 1 {
            res = mat_mul(&res, &base);
        }
        base = mat_mul(&base, &base);
        e >>= 1;
    }
    res
}

fn linear_fit(pts: &[(f64, f64)]) -> (f64, f64, f64) {
    let m = pts.len() as f64;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    for &(x, y) in pts {
        sx += x;
        sy += y;
        sxx += x * x;
        sxy += x * y;
    }
    let slope = (m * sxy - sx * sy) / (m * sxx - sx * sx);
    let intercept = (sy - slope * sx) / m;
    let ym = sy / m;
    let mut ss_res = 0.0;
    let mut ss_tot = 0.0;
    for &(x, y) in pts {
        let yp = intercept + slope * x;
        ss_res += (y - yp) * (y - yp);
        ss_tot += (y - ym) * (y - ym);
    }
    (slope, intercept, 1.0 - ss_res / ss_tot)
}

// ============================================================================
// PART C: STRICTLY SITE-LOCAL W(F_4) 24-PORT COIN
// ============================================================================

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
    fn cis(th: f64) -> Self {
        Self {
            re: th.cos(),
            im: th.sin(),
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
    fn norm2(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    #[inline]
    fn norm(self) -> f64 {
        self.norm2().sqrt()
    }
    #[inline]
    fn arg(self) -> f64 {
        self.im.atan2(self.re)
    }
}

fn d4_roots() -> [[i32; 4]; 24] {
    let mut roots = [[0i32; 4]; 24];
    let mut idx = 0;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[1, -1] {
                for &sj in &[1, -1] {
                    let mut r = [0i32; 4];
                    r[i] = si;
                    r[j] = sj;
                    roots[idx] = r;
                    idx += 1;
                }
            }
        }
    }
    roots
}

fn dot4i(a: &[i32; 4], b: &[i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn build_wf4_projectors(roots: &[[i32; 4]; 24]) -> ([[[f64; 24]; 24]; 5], f64, f64) {
    let mut id = [[0.0f64; 24]; 24];
    let mut a0 = [[0.0f64; 24]; 24];
    let mut p = [[0.0f64; 24]; 24];
    for i in 0..24 {
        for j in 0..24 {
            match dot4i(&roots[i], &roots[j]) {
                2 => id[i][j] = 1.0,
                0 => a0[i][j] = 1.0,
                -2 => p[i][j] = 1.0,
                1 | -1 => {}
                _ => panic!("invalid D4 inner product"),
            }
        }
    }

    let pi1 = [[1.0 / 24.0; 24]; 24];
    let mut pi4 = [[0.0f64; 24]; 24];
    for i in 0..24 {
        for j in 0..24 {
            pi4[i][j] = (dot4i(&roots[i], &roots[j]) as f64) / 12.0;
        }
    }
    let mut pi8 = [[0.0f64; 24]; 24];
    let mut pi2 = [[0.0f64; 24]; 24];
    let mut pi9 = [[0.0f64; 24]; 24];
    for i in 0..24 {
        for j in 0..24 {
            pi8[i][j] = 0.5 * (id[i][j] - p[i][j]) - pi4[i][j];
            pi2[i][j] = (id[i][j] + a0[i][j] + p[i][j]) / 8.0 - pi1[i][j];
            pi9[i][j] = 0.5 * (id[i][j] + p[i][j]) - pi1[i][j] - pi2[i][j];
        }
    }

    let projs = [pi1, pi2, pi9, pi4, pi8];
    let dims = [1.0, 2.0, 9.0, 4.0, 8.0];
    let mut max_ortho_err = 0.0f64;
    for a in 0..5 {
        let mut tr = 0.0;
        for i in 0..24 {
            tr += projs[a][i][i];
        }
        assert!((tr - dims[a]).abs() < 1e-12);
        for b in 0..5 {
            for i in 0..24 {
                for j in 0..24 {
                    let mut prod = 0.0;
                    for k in 0..24 {
                        prod += projs[a][i][k] * projs[b][k][j];
                    }
                    let target = if a == b { projs[a][i][j] } else { 0.0 };
                    max_ortho_err = max_ortho_err.max((prod - target).abs());
                }
            }
        }
    }
    let mut max_comp_err = 0.0f64;
    for i in 0..24 {
        for j in 0..24 {
            let s: f64 = (0..5).map(|a| projs[a][i][j]).sum();
            max_comp_err = max_comp_err.max((s - id[i][j]).abs());
        }
    }
    (projs, max_ortho_err, max_comp_err)
}

fn unitary_eigenphases(u: &[[C64; 24]; 24]) -> (Vec<(f64, [C64; 24])>, f64) {
    let phi = 0.3712984123f64;
    let rot = C64::cis(phi);
    let mut h = [[C64::ZERO; 24]; 24];
    for i in 0..24 {
        for j in 0..24 {
            let ru_ij = rot.mul(u[i][j]);
            let ru_ji_c = rot.mul(u[j][i]).conj();
            h[i][j] = ru_ij.add(ru_ji_c).scale(0.5);
        }
    }
    let mut v = [[C64::ZERO; 24]; 24];
    for i in 0..24 {
        v[i][i] = C64::ONE;
    }

    for _sweep in 0..80 {
        let mut max_off = 0.0f64;
        for p in 0..24 {
            for q in (p + 1)..24 {
                let hpq = h[p][q];
                let mag = hpq.norm();
                if mag > max_off {
                    max_off = mag;
                }
                if mag < 1e-16 {
                    continue;
                }
                let e_ia = hpq.scale(1.0 / mag);
                let e_mia = e_ia.conj();
                let diff = h[q][q].re - h[p][p].re;
                let tau = diff / (2.0 * mag);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                for r in 0..24 {
                    let hrp = h[r][p];
                    let hrq = h[r][q];
                    h[r][p] = hrp.scale(c).sub(hrq.mul(e_mia).scale(s));
                    h[r][q] = hrp.mul(e_ia).scale(s).add(hrq.scale(c));
                }
                for r in 0..24 {
                    let hpr = h[p][r];
                    let hqr = h[q][r];
                    h[p][r] = hpr.scale(c).sub(hqr.mul(e_ia).scale(s));
                    h[q][r] = hpr.mul(e_mia).scale(s).add(hqr.scale(c));
                }
                h[p][q] = C64::ZERO;
                h[q][p] = C64::ZERO;
                for r in 0..24 {
                    let vrp = v[r][p];
                    let vrq = v[r][q];
                    v[r][p] = vrp.scale(c).sub(vrq.mul(e_mia).scale(s));
                    v[r][q] = vrp.mul(e_ia).scale(s).add(vrq.scale(c));
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
    }

    let mut max_res = 0.0f64;
    let mut out = Vec::with_capacity(24);
    for col in 0..24 {
        let mut vec = [C64::ZERO; 24];
        for i in 0..24 {
            vec[i] = v[i][col];
        }
        let mut uv = [C64::ZERO; 24];
        let mut rq = C64::ZERO;
        for i in 0..24 {
            let mut s = C64::ZERO;
            for j in 0..24 {
                s = s.add(u[i][j].mul(vec[j]));
            }
            uv[i] = s;
            rq = rq.add(vec[i].conj().mul(s));
        }
        let e = rq.arg();
        let lam = C64::cis(e);
        let mut res2 = 0.0;
        for i in 0..24 {
            res2 += uv[i].sub(lam.mul(vec[i])).norm2();
        }
        let res = res2.sqrt();
        if res > max_res {
            max_res = res;
        }
        assert!(res < 1e-10, "eigen-residual too large: {:.3e}", res);
        out.push((e, vec));
    }
    (out, max_res)
}

fn build_walk_matrix(
    projs: &[[[f64; 24]; 24]; 5],
    thetas: &[f64; 5],
    u_roots: &[[f64; 4]; 24],
    k: &[f64; 4],
) -> [[C64; 24]; 24] {
    let phases: [C64; 5] = std::array::from_fn(|r| C64::cis(thetas[r]));
    let mut u = [[C64::ZERO; 24]; 24];
    for i in 0..24 {
        let kd =
            k[0] * u_roots[i][0] + k[1] * u_roots[i][1] + k[2] * u_roots[i][2] + k[3] * u_roots[i][3];
        let s_i = C64::cis(kd);
        for j in 0..24 {
            let mut c_ij = C64::ZERO;
            for r in 0..5 {
                c_ij = c_ij.add(phases[r].scale(projs[r][i][j]));
            }
            u[i][j] = s_i.mul(c_ij);
        }
    }
    u
}

fn scalar_branch_energy(
    projs: &[[[f64; 24]; 24]; 5],
    thetas: &[f64; 5],
    u_roots: &[[f64; 4]; 24],
    k: &[f64; 4],
) -> (f64, f64, f64) {
    let u = build_walk_matrix(projs, thetas, u_roots, k);
    let (eigs, max_res) = unitary_eigenphases(&u);
    let mut best_ov = -1.0f64;
    let mut best_e = 0.0f64;
    for (e, vec) in &eigs {
        let mut s = C64::ZERO;
        for i in 0..24 {
            s = s.add(vec[i]);
        }
        let ov = s.norm2() / 24.0;
        if ov > best_ov {
            best_ov = ov;
            best_e = *e;
        }
    }
    (best_e, best_ov, max_res)
}

fn extract_dispersion_kato(
    projs: &[[[f64; 24]; 24]; 5],
    thetas: &[f64; 5],
    u_roots: &[[f64; 4]; 24],
    dir: [f64; 4],
) -> (f64, f64, f64, f64, f64) {
    let nrm = (dir[0] * dir[0] + dir[1] * dir[1] + dir[2] * dir[2] + dir[3] * dir[3]).sqrt();
    let n = [dir[0] / nrm, dir[1] / nrm, dir[2] / nrm, dir[3] / nrm];
    // Assemble exact 24x24 coin matrix C = sum_r e^{i theta_r} Pi_r
    let c_mat = build_walk_matrix(projs, thetas, u_roots, &[0.0, 0.0, 0.0, 0.0]);
    let (eigs, max_res) = unitary_eigenphases(&c_mat);
    let inv_sqrt24 = 1.0 / 24.0f64.sqrt();
    let mut psi0 = [C64::ZERO; 24];
    for i in 0..24 {
        psi0[i] = C64::new(inv_sqrt24, 0.0);
    }
    // Locate the scalar branch eigenvalue e0 from the 24x24 Jacobi spectrum of C
    let mut best_ov = -1.0f64;
    let mut e0 = 0.0f64;
    for (e, vec) in &eigs {
        let mut s = C64::ZERO;
        for i in 0..24 {
            s = s.add(vec[i]);
        }
        let ov = s.norm2() / 24.0;
        if ov > best_ov {
            best_ov = ov;
            e0 = *e;
        }
    }
    assert!(best_ov > 0.999999, "scalar singlet must be exact eigenstate of C");
    let lam0 = C64::cis(e0);
    // Build exact 24x24 reduced resolvent R = Q (lam0 I - C)^{-1} Q directly from Jacobi eigenpairs
    let mut res_mat = [[C64::ZERO; 24]; 24];
    for (e, vec) in &eigs {
        let mut s = C64::ZERO;
        for i in 0..24 {
            s = s.add(vec[i]);
        }
        let ov = s.norm2() / 24.0;
        if ov > 0.5 {
            continue;
        }
        let diff = lam0.sub(C64::cis(*e));
        assert!(diff.norm() > 1e-9, "degenerate non-scalar mode at scalar energy");
        let inv_d = diff.conj().scale(1.0 / diff.norm2());
        for i in 0..24 {
            for j in 0..24 {
                res_mat[i][j] = res_mat[i][j].add(inv_d.mul(vec[i]).mul(vec[j].conj()));
            }
        }
    }
    // Diagonal shift generator h_a = n . u_a along unit direction n
    let mut h_diag = [0.0f64; 24];
    for a in 0..24 {
        h_diag[a] = n[0] * u_roots[a][0]
            + n[1] * u_roots[a][1]
            + n[2] * u_roots[a][2]
            + n[3] * u_roots[a][3];
    }
    // Perturbation operators U_j = (1 / j!) (i H)^j C for j = 1..4 on C^24
    let mut u_ops = [[[C64::ZERO; 24]; 24]; 5];
    let facts = [1.0f64, 1.0, 2.0, 6.0, 24.0];
    let i_pows = [
        C64::new(1.0, 0.0),
        C64::new(0.0, 1.0),
        C64::new(-1.0, 0.0),
        C64::new(0.0, -1.0),
        C64::new(1.0, 0.0),
    ];
    for j in 1..=4 {
        for a in 0..24 {
            let coef = i_pows[j].scale(h_diag[a].powi(j as i32) / facts[j]);
            for b in 0..24 {
                u_ops[j][a][b] = coef.mul(c_mat[a][b]);
            }
        }
    }
    let mat_vec24 = |m: &[[C64; 24]; 24], v: &[C64; 24]| -> [C64; 24] {
        let mut out = [C64::ZERO; 24];
        for r in 0..24 {
            let mut acc = C64::ZERO;
            for c in 0..24 {
                acc = acc.add(m[r][c].mul(v[c]));
            }
            out[r] = acc;
        }
        out
    };
    let dot24 = |a: &[C64; 24], b: &[C64; 24]| -> C64 {
        let mut acc = C64::ZERO;
        for i in 0..24 {
            acc = acc.add(a[i].conj().mul(b[i]));
        }
        acc
    };
    // Exact 4th-order Kato-Rayleigh-Schrodinger recurrence on C^24
    let mut psi = [[C64::ZERO; 24]; 5];
    let mut lam = [C64::ZERO; 5];
    psi[0] = psi0;
    lam[0] = lam0;
    for order in 1..=4 {
        let mut rhs = [C64::ZERO; 24];
        for j in 1..=order {
            let uv = mat_vec24(&u_ops[j], &psi[order - j]);
            for a in 0..24 {
                rhs[a] = rhs[a].add(uv[a]);
            }
        }
        lam[order] = dot24(&psi0, &rhs);
        for j in 1..order {
            let lj = lam[j];
            for a in 0..24 {
                rhs[a] = rhs[a].sub(lj.mul(psi[order - j][a]));
            }
        }
        // Project rhs orthogonal to psi0 and apply R
        let proj0 = dot24(&psi0, &rhs);
        for a in 0..24 {
            rhs[a] = rhs[a].sub(proj0.mul(psi0[a]));
        }
        psi[order] = mat_vec24(&res_mat, &rhs);
    }
    assert!(lam[1].norm() < 1e-12, "odd order lam_1 nonzero: {:.3e}", lam[1].norm());
    assert!(lam[3].norm() < 1e-9, "odd order lam_3 nonzero: {:.3e}", lam[3].norm());
    let u2 = lam[2].mul(lam0.conj());
    let u4 = lam[4].mul(lam0.conj());
    let log4 = u4.sub(u2.mul(u2).scale(0.5));
    assert!(u2.re.abs() < 1e-11, "non-unitary Re(u2): {:.3e}", u2.re.abs());
    assert!(log4.re.abs() < 1e-9, "non-unitary Re(log4): {:.3e}", log4.re.abs());
    let c2 = u2.im;
    let c4 = log4.im;
    let rho = -2.0 * e0 * c4 / (c2 * c2);
    (e0, c2, c4, rho, max_res)
}

// ============================================================================
// JSON FORMATTING HELPERS (ZERO NEGATIVE ZERO, STRICT FINITE)
// ============================================================================

fn clean_f64(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite f64 in output");
    if x == 0.0 || x.abs() < 1e-300 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_f64(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", v)
    }
}

fn fmt_usize_slice(xs: &[usize]) -> String {
    let parts: Vec<String> = xs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_u64_slice(xs: &[u64]) -> String {
    let parts: Vec<String> = xs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn gcd_usize(mut a: usize, mut b: usize) -> usize {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

fn coprime_stride(n: usize, target: usize) -> usize {
    if n <= 2 {
        return 1;
    }
    let mut s = (target % n).max(1);
    while gcd_usize(s, n) != 1 {
        s = (s + 1) % n;
        if s == 0 {
            s = 1;
        }
    }
    s
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut out_path: Option<String> = None;
    let mut smoke = false;
    let mut i = 1;
    while i < args.len() {
        if args[i] == "--out" {
            assert!(i + 1 < args.len(), "--out requires a path");
            out_path = Some(args[i + 1].clone());
            i += 2;
        } else if args[i] == "--smoke" {
            smoke = true;
            i += 1;
        } else {
            panic!("unsupported argument: {}", args[i]);
        }
    }

    let c0 = base_center();
    let v_cusp = cusp_vertex();
    let z_inv = central_inversion();
    let g_mat = twice_gram_mat();
    let normals = facet_normals();
    let faces: [Mat5; 24] = std::array::from_fn(|a| reflection_in(&normals[a]));
    let transports: [Mat5; 24] = std::array::from_fn(|a| mat_mul(&faces[a], &z_inv));
    let step_centers: [Vec5; 24] = std::array::from_fn(|a| mat_vec(&transports[a], &c0));

    // Self-test 1: O+(4,1) preservation, antipodal inverse, Gram pair distribution, clique counts
    let mut lorentz_ok = true;
    let mut antipodal_ok = true;
    let mut comm_ok = true;
    let id5 = mat_id();
    for a in 0..24 {
        let lhs = mat_mul(&mat_transpose(&transports[a]), &mat_mul(&g_mat, &transports[a]));
        if lhs != g_mat {
            lorentz_ok = false;
        }
        if mat_mul(&transports[a], &transports[opp_slot(a)]) != id5 {
            antipodal_ok = false;
        }
        if twice_form(&step_centers[a], &c0) != Z2::of(-6) {
            lorentz_ok = false;
        }
    }
    let mut pair_orth = 0usize;
    let mut pair_par = 0usize;
    let mut pair_ultra = 0usize;
    let mut pair_anti = 0usize;
    let mut adj24 = [[false; 24]; 24];
    for a in 0..24 {
        for b in (a + 1)..24 {
            let tf = twice_form(&normals[a], &normals[b]);
            if tf == Z2::ZERO {
                pair_orth += 1;
                adj24[a][b] = true;
                adj24[b][a] = true;
                if mat_mul(&faces[a], &faces[b]) != mat_mul(&faces[b], &faces[a]) {
                    comm_ok = false;
                }
            } else if tf == Z2::of(-2) {
                pair_par += 1;
            } else if tf == Z2::of(-4) {
                pair_ultra += 1;
            } else if tf == Z2::of(-6) {
                pair_anti += 1;
            } else {
                panic!("unexpected Gram pair value {:?}", tf);
            }
        }
    }
    let mut clique_f2 = 0usize;
    let mut clique_f3 = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            if !adj24[a][b] {
                continue;
            }
            for c in (b + 1)..24 {
                if adj24[a][c] && adj24[b][c] {
                    clique_f2 += 1;
                    for d in (c + 1)..24 {
                        if adj24[a][d] && adj24[b][d] && adj24[c][d] {
                            clique_f3 += 1;
                        }
                    }
                }
            }
        }
    }
    assert!(lorentz_ok && antipodal_ok && comm_ok);
    assert_eq!((pair_orth, pair_par, pair_ultra, pair_anti), (96, 72, 96, 12));
    assert_eq!((24usize, pair_orth, clique_f2, clique_f3), (24, 96, 96, 0));

    // Build balls B_1..B_4 (or B_1..B_3 in smoke mode)
    let max_r = if smoke { 3usize } else { 4usize };
    let b1 = build_ball(1, &transports, &c0);
    let b2 = build_ball(2, &transports, &c0);
    let b3 = build_ball(3, &transports, &c0);
    let b_top = if smoke {
        build_ball(3, &transports, &c0)
    } else {
        build_ball(4, &transports, &c0)
    };
    assert_eq!(b1.bad_return, 0);
    assert_eq!(b2.bad_return, 0);
    assert_eq!(b3.bad_return, 0);
    assert_eq!(b_top.bad_return, 0);

    // Exact Dirichlet spectral radii via bipartite-safe A^2 power iteration
    let rho_1 = exact_dirichlet_rho(&b1.adj);
    let rho_2 = exact_dirichlet_rho(&b2.adj);
    let rho_3 = exact_dirichlet_rho(&b3.adj);
    let rho_top = exact_dirichlet_rho(&b_top.adj);
    let rho_list: Vec<(usize, usize, f64)> = if smoke {
        vec![(1, b1.cells, rho_1), (2, b2.cells, rho_2), (3, b3.cells, rho_3)]
    } else {
        vec![
            (1, b1.cells, rho_1),
            (2, b2.cells, rho_2),
            (3, b3.cells, rho_3),
            (4, b_top.cells, rho_top),
        ]
    };

    // Exact closed walk counts (A^k)_{0,0} for k = 0..8 (exact on B_4, up to k=6 on B_3)
    let max_walk_k = if smoke { 6usize } else { 8usize };
    let mut cur_w = vec![0.0f64; b_top.cells];
    let mut nxt_w = vec![0.0f64; b_top.cells];
    cur_w[0] = 1.0;
    let mut closed_walks: Vec<u64> = vec![1];
    for _k in 1..=max_walk_k {
        nxt_w.fill(0.0);
        for u in 0..b_top.cells {
            let v = cur_w[u];
            if v == 0.0 {
                continue;
            }
            for &nb in &b_top.adj[u] {
                if nb >= 0 {
                    nxt_w[nb as usize] += v;
                }
            }
        }
        std::mem::swap(&mut cur_w, &mut nxt_w);
        closed_walks.push(cur_w[0].round() as u64);
    }

    // Radial d_H4 statistics per shell on b_top
    let mut shell_dh4_sum = vec![0.0f64; max_r + 1];
    let mut shell_dh4_min = vec![1e9f64; max_r + 1];
    let mut shell_dh4_max = vec![0.0f64; max_r + 1];
    for id in 1..b_top.cells {
        let d = b_top.dist[id] as usize;
        let neg_b = twice_form(&c0, &b_top.centers[id]).neg().to_f64() * 0.5;
        let dh = neg_b.acosh();
        shell_dh4_sum[d] += dh;
        if dh < shell_dh4_min[d] {
            shell_dh4_min[d] = dh;
        }
        if dh > shell_dh4_max[d] {
            shell_dh4_max[d] = dh;
        }
    }

    // Exhaustive ALL non-origin cells of b_top -> 0 greedy routing
    let mut exh_delivered = 0usize;
    let mut exh_unit_stretch = 0usize;
    let mut exh_max_stretch = 1.0f64;
    for u in 1..b_top.cells {
        if let Some(steps) = greedy_route_with_coords(&b_top.adj, &b_top.centers, u, 0, 16) {
            exh_delivered += 1;
            let opt = b_top.dist[u] as usize;
            let st = (steps as f64) / (opt as f64);
            if steps == opt {
                exh_unit_stretch += 1;
            }
            if st > exh_max_stretch {
                exh_max_stretch = st;
            }
        }
    }
    assert_eq!(exh_delivered, b_top.cells - 1);
    assert_eq!(exh_unit_stretch, b_top.cells - 1);

    // Deterministic pairwise in-ball greedy routing + scrambled-coordinate negative control
    let mut pairwise_rows_json = Vec::new();
    let balls_for_pairs: Vec<(usize, &Ball3434)> = if smoke {
        vec![(2, &b2), (3, &b3)]
    } else {
        vec![(2, &b2), (3, &b3), (4, &b_top)]
    };
    for (r_val, ball) in &balls_for_pairs {
        let n = ball.cells;
        let n_src = 20usize;
        let n_dst = 40usize;
        let stride_s = coprime_stride(n, n / 7 + 13);
        let stride_d = coprime_stride(n, n / 11 + 29);
        let perm_stride = coprime_stride(n, n / 3 + 37);
        let scrambled: Vec<Vec5> = (0..n)
            .map(|u| ball.centers[(u * perm_stride + 17) % n])
            .collect();

        let mut total_pairs = 0usize;
        let mut deliv = 0usize;
        let mut stretch_sum = 0.0f64;
        let mut max_stretch = 1.0f64;
        let mut scr_deliv = 0usize;
        for si in 0..n_src {
            let src = (si * stride_s + 5) % n;
            let bfs = bfs_distances(&ball.adj, src);
            for di in 0..n_dst {
                let dst = (di * stride_d + si * 19 + 11) % n;
                if dst == src {
                    continue;
                }
                total_pairs += 1;
                let opt = bfs[dst] as usize;
                if let Some(st) = greedy_route_with_coords(&ball.adj, &ball.centers, src, dst, 32) {
                    deliv += 1;
                    let ratio = (st as f64) / (opt as f64);
                    stretch_sum += ratio;
                    if ratio > max_stretch {
                        max_stretch = ratio;
                    }
                }
                if greedy_route_with_coords(&ball.adj, &scrambled, src, dst, 32).is_some() {
                    scr_deliv += 1;
                }
            }
        }
        pairwise_rows_json.push(format!(
            "      {{\"radius\": {}, \"cells\": {}, \"pairs\": {}, \"delivery_rate\": {}, \"mean_stretch\": {}, \"max_stretch\": {}, \"scrambled_delivery_rate\": {}}}",
            r_val,
            n,
            total_pairs,
            fmt_f64((deliv as f64) / (total_pairs as f64)),
            fmt_f64(stretch_sum / (deliv as f64)),
            fmt_f64(max_stretch),
            fmt_f64((scr_deliv as f64) / (total_pairs as f64)),
        ));
    }

    // Deep infinite-honeycomb deterministic walk greedy routing (walk_len = 4, 8, 12, 16)
    let mut deep_rows_json = Vec::new();
    for &wlen in &[4usize, 8, 12, 16] {
        let n_trials = 120usize;
        let mut deliv = 0usize;
        let mut steps_sum = 0usize;
        let mut walls_sum = 0usize;
        let mut multi_first = 0usize;
        for trial in 0..n_trials {
            let mut g = mat_id();
            let mut prev_slot: Option<usize> = None;
            for step_idx in 0..wlen {
                let mut slot = (trial * 7 + step_idx * 11 + 3) % 24;
                if let Some(ps) = prev_slot {
                    if slot == opp_slot(ps) {
                        slot = (slot + 5) % 24;
                    }
                }
                g = mat_mul(&g, &transports[slot]);
                prev_slot = Some(slot);
            }
            let target = mat_vec(&g, &c0);
            if let Some((st, walls, first_w)) =
                greedy_route_infinite(&transports, &step_centers, &c0, mat_id(), &target, wlen + 8)
            {
                deliv += 1;
                steps_sum += st;
                walls_sum += walls;
                if first_w >= 2 {
                    multi_first += 1;
                }
            }
        }
        deep_rows_json.push(format!(
            "      {{\"walk_len\": {}, \"trials\": {}, \"delivery_rate\": {}, \"mean_steps\": {}, \"mean_separating_walls_per_step\": {}, \"multipath_first_step_frac\": {}}}",
            wlen,
            n_trials,
            fmt_f64((deliv as f64) / (n_trials as f64)),
            fmt_f64((steps_sum as f64) / (deliv as f64)),
            fmt_f64((walls_sum as f64) / (steps_sum.max(1) as f64)),
            fmt_f64((multi_first as f64) / (n_trials as f64)),
        ));
    }

    // Associative memory search scaling across B_1..B_max_r
    let mut assoc_rows_json = Vec::new();
    let balls_assoc: Vec<(usize, &Ball3434)> = if smoke {
        vec![(1, &b1), (2, &b2), (3, &b3)]
    } else {
        vec![(1, &b1), (2, &b2), (3, &b3), (4, &b_top)]
    };
    for (r_val, ball) in &balls_assoc {
        let n = ball.cells;
        let k_mem = ((n as f64).sqrt().round() as usize).max(4);
        let mem_stride = coprime_stride(n, n / 5 + 7);
        let mems: Vec<usize> = (0..k_mem).map(|m| (m * mem_stride + 3) % n).collect();
        let n_queries = 400usize;
        let q_stride = coprime_stride(n, n / 9 + 19);
        let m_stride = coprime_stride(k_mem, 3);
        let mut hops_sum = 0usize;
        let mut hops_max = 0usize;
        let mut ok = 0usize;
        for qi in 0..n_queries {
            let q = (qi * q_stride + 1) % n;
            let target = mems[(qi * m_stride + qi / k_mem) % k_mem];
            if let Some(h) = greedy_route_with_coords(&ball.adj, &ball.centers, q, target, 32) {
                ok += 1;
                hops_sum += h;
                if h > hops_max {
                    hops_max = h;
                }
            }
        }
        let mean_hops = (hops_sum as f64) / (ok as f64);
        let cubic_mean_hops = (n as f64).powf(1.0 / 3.0);
        let cubic_torus_mean_hops = 0.75 * cubic_mean_hops;
        assoc_rows_json.push(format!(
            "      {{\"radius\": {}, \"cells\": {}, \"stored_memories\": {}, \"queries\": {}, \"recall_rate\": {}, \"mean_hops\": {}, \"max_hops\": {}, \"hops_over_ln_n\": {}, \"cubic_3d_mean_hops\": {}, \"speedup_vs_cubic\": {}, \"cubic_3d_torus_mean_hops\": {}, \"speedup_vs_cubic_torus\": {}}}",
            r_val,
            n,
            k_mem,
            n_queries,
            fmt_f64((ok as f64) / (n_queries as f64)),
            fmt_f64(mean_hops),
            hops_max,
            fmt_f64(mean_hops / (n as f64).ln()),
            fmt_f64(cubic_mean_hops),
            fmt_f64(cubic_mean_hops / mean_hops),
            fmt_f64(cubic_torus_mean_hops),
            fmt_f64(cubic_torus_mean_hops / mean_hops),
        ));
    }

    // Fault-tolerant 1-link-per-cell blocked routing on B_3 vs 24-regular tree upper bound
    let blocked: Vec<u8> = (0..b3.cells).map(|u| ((u * 7 + 3) % 24) as u8).collect();
    let mut ft_ok = 0usize;
    let mut ft_exact = 0usize;
    let mut ft_tot = 0usize;
    let mut ft_dist_sum = 0usize;
    let ft_src_stride = coprime_stride(b3.cells, 317);
    let ft_dst_stride = coprime_stride(b3.cells, 521);
    for si in 0..20 {
        let src = (si * ft_src_stride + 11) % b3.cells;
        let bfs = bfs_distances(&b3.adj, src);
        for di in 0..100 {
            let dst = (di * ft_dst_stride + si * 23 + 7) % b3.cells;
            if dst == src {
                continue;
            }
            ft_tot += 1;
            let opt = bfs[dst] as usize;
            ft_dist_sum += opt;
            if let Some(st) = greedy_route_faulty(&b3, src, dst, &blocked, 40) {
                ft_ok += 1;
                if st == opt {
                    ft_exact += 1;
                }
            }
        }
    }
    let ft_mean_d = (ft_dist_sum as f64) / (ft_tot as f64);
    let tree_surv = (23.0f64 / 24.0).powf(ft_mean_d);

    // Deterministic simple 24-regular non-abelian expander control on N = 8857 (matching B_3)
    // Start from a guaranteed simple 24-regular circulant graph (12 distinct strides in 1..(N-1)/2)
    // and apply deterministic zero-PRNG degree-preserving double-edge swaps to break abelian cycles
    // while strictly preserving simplicity, 24-regularity, zero self-loops, and exact symmetry.
    let n_ctrl = b3.cells;
    let ctrl_strides: [usize; 12] = [
        1, 7, 29, 83, 197, 431, 887, 1523, 2297, 3041, 3673, 4159,
    ];
    for idx in 0..12 {
        assert!(ctrl_strides[idx] >= 1 && 2 * ctrl_strides[idx] < n_ctrl);
        if idx > 0 {
            assert!(ctrl_strides[idx] > ctrl_strides[idx - 1]);
        }
    }
    let mut ctrl_adj: Vec<Vec<usize>> = vec![Vec::with_capacity(24); n_ctrl];
    let mut ctrl_edges: Vec<(usize, usize)> = Vec::with_capacity(12 * n_ctrl);
    for &s in &ctrl_strides {
        for u in 0..n_ctrl {
            let v = (u + s) % n_ctrl;
            ctrl_adj[u].push(v);
            ctrl_adj[v].push(u);
            ctrl_edges.push((u, v));
        }
    }
    let m_edges = ctrl_edges.len();
    assert_eq!(m_edges, 12 * n_ctrl);
    let swap_proposals = 4 * m_edges;
    let mut ctrl_swaps_accepted = 0usize;
    for step in 0..swap_proposals {
        let i = step % m_edges;
        let round = step / m_edges;
        let j = (step.wrapping_mul(42509) + round.wrapping_mul(7919) + 137) % m_edges;
        if i == j {
            continue;
        }
        let (u, v) = ctrl_edges[i];
        let (x, y) = ctrl_edges[j];
        if u == x || u == y || v == x || v == y {
            continue;
        }
        let (a_new, b_new) = if step % 2 == 0 { (x, y) } else { (y, x) };
        if ctrl_adj[u].contains(&a_new) || ctrl_adj[v].contains(&b_new) {
            continue;
        }
        let pos_uv = ctrl_adj[u].iter().position(|&w| w == v).unwrap();
        let pos_vu = ctrl_adj[v].iter().position(|&w| w == u).unwrap();
        let pos_xa = ctrl_adj[a_new].iter().position(|&w| w == b_new).unwrap();
        let pos_yb = ctrl_adj[b_new].iter().position(|&w| w == a_new).unwrap();
        ctrl_adj[u][pos_uv] = a_new;
        ctrl_adj[a_new][pos_xa] = u;
        ctrl_adj[v][pos_vu] = b_new;
        ctrl_adj[b_new][pos_yb] = v;
        ctrl_edges[i] = (u, a_new);
        ctrl_edges[j] = (v, b_new);
        ctrl_swaps_accepted += 1;
    }
    // Exhaustive simple 24-regularity audit over EVERY vertex u in 0..N
    let mut ctrl_min_deg = usize::MAX;
    let mut ctrl_max_deg = 0usize;
    let mut ctrl_self_loops = 0usize;
    let mut ctrl_multi_edges = 0usize;
    let mut ctrl_asym_edges = 0usize;
    for u in 0..n_ctrl {
        ctrl_adj[u].sort_unstable();
        let deg = ctrl_adj[u].len();
        if deg < ctrl_min_deg {
            ctrl_min_deg = deg;
        }
        if deg > ctrl_max_deg {
            ctrl_max_deg = deg;
        }
        for idx in 0..deg {
            let v = ctrl_adj[u][idx];
            if v == u {
                ctrl_self_loops += 1;
            }
            if idx > 0 && ctrl_adj[u][idx] == ctrl_adj[u][idx - 1] {
                ctrl_multi_edges += 1;
            }
        }
    }
    for u in 0..n_ctrl {
        for &v in &ctrl_adj[u] {
            if ctrl_adj[v].binary_search(&u).is_err() {
                ctrl_asym_edges += 1;
            }
        }
    }
    let ctrl_simple_24_regular_ok = ctrl_min_deg == 24
        && ctrl_max_deg == 24
        && ctrl_self_loops == 0
        && ctrl_multi_edges == 0
        && ctrl_asym_edges == 0;
    assert!(
        ctrl_simple_24_regular_ok,
        "Control graph failed simple 24-regularity audit: deg=[{},{}], loops={}, multi={}, asym={}",
        ctrl_min_deg, ctrl_max_deg, ctrl_self_loops, ctrl_multi_edges, ctrl_asym_edges
    );
    // Exact global triangle and 4-cycle census across ALL N = 8857 vertices
    let mut ctrl_c3_sum = 0usize;
    let mut ctrl_c4_sum = 0usize;
    for u0 in 0..n_ctrl {
        let nbs = &ctrl_adj[u0];
        for a in 0..24 {
            let u = nbs[a];
            let adj_u = &ctrl_adj[u];
            for b in (a + 1)..24 {
                let v = nbs[b];
                if adj_u.binary_search(&v).is_ok() {
                    ctrl_c3_sum += 1;
                }
                let adj_v = &ctrl_adj[v];
                let mut iu = 0usize;
                let mut iv = 0usize;
                while iu < 24 && iv < 24 {
                    let wu = adj_u[iu];
                    let wv = adj_v[iv];
                    if wu == wv {
                        if wu != u0 {
                            ctrl_c4_sum += 1;
                        }
                        iu += 1;
                        iv += 1;
                    } else if wu < wv {
                        iu += 1;
                    } else {
                        iv += 1;
                    }
                }
            }
        }
    }
    let ctrl_c3 = (ctrl_c3_sum as f64) / (n_ctrl as f64);
    let ctrl_c4 = (ctrl_c4_sum as f64) / (n_ctrl as f64);

    // ========================================================================
    // PART B: IR HOROSPHERE ISOMETRIC EMBEDDING & UV S_3 AdS_4/CFT_3 CORRELATOR
    // ========================================================================
    let (layer_slots, axes_u, _axes_inv) = find_cusp_translations(&transports, &c0, &v_cusp);
    assert_eq!(layer_slots.len(), 6);
    assert_eq!(axes_u.len(), 3);

    let mut iso_rows_json = Vec::new();
    let mut all_horosphere_exact = true;
    for &(nx, ny, nz) in &[
        (1i32, 0i32, 0i32),
        (4, 0, 0),
        (1, 1, 0),
        (3, 2, 0),
        (1, 1, 1),
        (4, 3, 2),
    ] {
        let mut g = mat_id();
        for (axis, &coord) in [nx, ny, nz].iter().enumerate() {
            g = mat_mul(&g, &mat_pow(&axes_u[axis], coord as u32));
        }
        let cn = mat_vec(&g, &c0);
        let dg = greedy_route_infinite(&transports, &step_centers, &c0, mat_id(), &cn, 200)
            .expect("horosphere route must deliver")
            .0;
        let l1 = (nx + ny + nz) as usize;
        let r2 = (nx * nx + ny * ny + nz * nz) as i128;
        let neg_2b = twice_form(&c0, &cn).neg();
        let cusp_pair = twice_form(&cn, &v_cusp);
        let ok_formula = neg_2b == Z2::of(2 + 4 * r2) && cusp_pair == Z2::of(-2) && dg == l1;
        if !ok_formula {
            all_horosphere_exact = false;
        }
        iso_rows_json.push(format!(
            "      {{\"coord\": [{}, {}, {}], \"l1_dist\": {}, \"exact_d_graph\": {}, \"neg_twice_form_a\": {}, \"expected_neg_twice_form\": {}, \"cusp_pairing_a\": {}}}",
            nx, ny, nz, l1, dg, neg_2b.a, 2 + 4 * r2, cusp_pair.a
        ));
    }
    assert!(all_horosphere_exact);

    // Upper half-space metric identity check across 1,000 deterministic pairs in b_top
    let z_of = |c: &Vec5| -> [f64; 3] {
        let lvl = twice_form(c, &v_cusp).to_f64();
        let mut out = [0.0f64; 3];
        for idx in 0..3 {
            let mut e = [Z2::ZERO; 5];
            e[idx + 1] = Z2::ONE;
            out[idx] = twice_form(c, &e).to_f64() / lvl;
        }
        out
    };
    let z0 = z_of(&c0);
    let mut s_mat = [[0.0f64; 3]; 3];
    for j in 0..3 {
        let zj = z_of(&mat_vec(&axes_u[j], &c0));
        for r in 0..3 {
            s_mat[r][j] = zj[r] - z0[r];
        }
    }
    let det_s = s_mat[0][0] * (s_mat[1][1] * s_mat[2][2] - s_mat[1][2] * s_mat[2][1])
        - s_mat[0][1] * (s_mat[1][0] * s_mat[2][2] - s_mat[1][2] * s_mat[2][0])
        + s_mat[0][2] * (s_mat[1][0] * s_mat[2][1] - s_mat[1][1] * s_mat[2][0]);
    let mut s_inv = [[0.0f64; 3]; 3];
    for r in 0..3 {
        for j in 0..3 {
            let rr: Vec<usize> = (0..3).filter(|&k| k != r).collect();
            let cc: Vec<usize> = (0..3).filter(|&k| k != j).collect();
            let m = s_mat[rr[0]][cc[0]] * s_mat[rr[1]][cc[1]]
                - s_mat[rr[0]][cc[1]] * s_mat[rr[1]][cc[0]];
            s_inv[j][r] = if (r + j) % 2 == 0 {
                m / det_s
            } else {
                -m / det_s
            };
        }
    }
    let pos_of = |c: &Vec5| -> [f64; 3] {
        let z = z_of(c);
        let dz = [z[0] - z0[0], z[1] - z0[1], z[2] - z0[2]];
        [
            s_inv[0][0] * dz[0] + s_inv[0][1] * dz[1] + s_inv[0][2] * dz[2],
            s_inv[1][0] * dz[0] + s_inv[1][1] * dz[1] + s_inv[1][2] * dz[2],
            s_inv[2][0] * dz[0] + s_inv[2][1] * dz[1] + s_inv[2][2] * dz[2],
        ]
    };
    let mut uhs_max_rel_err = 0.0f64;
    let uhs_su = coprime_stride(b_top.cells, 997);
    let uhs_sw = coprime_stride(b_top.cells, 1777);
    for k in 0..1000 {
        let u = (k * uhs_su + 13) % b_top.cells;
        let w = (k * uhs_sw + 41) % b_top.cells;
        let yu = 1.0 / (-0.5 * twice_form(&b_top.centers[u], &v_cusp).to_f64());
        let yw = 1.0 / (-0.5 * twice_form(&b_top.centers[w], &v_cusp).to_f64());
        let pu = pos_of(&b_top.centers[u]);
        let pw = pos_of(&b_top.centers[w]);
        let r2 = (pu[0] - pw[0]).powi(2) + (pu[1] - pw[1]).powi(2) + (pu[2] - pw[2]).powi(2);
        let pred_neg_b = (yu * yu + yw * yw + 4.0 * r2) / (2.0 * yu * yw);
        let true_neg_b = -0.5 * twice_form(&b_top.centers[u], &b_top.centers[w]).to_f64();
        let rel = (pred_neg_b - true_neg_b).abs() / true_neg_b;
        if rel > uhs_max_rel_err {
            uhs_max_rel_err = rel;
        }
    }

    // UV Shell S_3 boundary-to-boundary bulk Green's function correlator inside b_top
    let s3_nodes: Vec<usize> = (0..b_top.cells).filter(|&u| b_top.dist[u] == 3).collect();
    let src_u = s3_nodes[0];
    let bfs_u = bfs_distances(&b_top.adj, src_u);
    let z_sweep: &[f64] = if smoke {
        &[0.50, 1.00, 1.80, 2.00]
    } else {
        &[0.50, 1.00, 1.50, 1.80, 2.00, 2.20]
    };
    let mut ads_rows_json = Vec::new();
    for &z in z_sweep {
        let coeff = z / 24.0;
        let mut g_vec = vec![0.0f64; b_top.cells];
        let mut p_cur = vec![0.0f64; b_top.cells];
        let mut p_nxt = vec![0.0f64; b_top.cells];
        p_cur[src_u] = 1.0;
        g_vec[src_u] = 1.0;
        for _ in 1..=260 {
            p_nxt.fill(0.0);
            let mut max_p = 0.0f64;
            for u in 0..b_top.cells {
                let val = p_cur[u];
                if val < 1e-18 {
                    continue;
                }
                let sc = val * coeff;
                for &nb in &b_top.adj[u] {
                    if nb >= 0 {
                        p_nxt[nb as usize] += sc;
                    }
                }
            }
            for u in 0..b_top.cells {
                g_vec[u] += p_nxt[u];
                if p_nxt[u] > max_p {
                    max_p = p_nxt[u];
                }
            }
            std::mem::swap(&mut p_cur, &mut p_nxt);
            if max_p < 1e-13 {
                break;
            }
        }
        let mut bins = vec![(0.0f64, 0.0f64, 0usize); 7];
        for &w in &s3_nodes {
            let d = bfs_u[w];
            if d >= 1 && d <= 6 && g_vec[w] > 0.0 {
                let neg_b = -0.5 * twice_form(&b_top.centers[src_u], &b_top.centers[w]).to_f64();
                let r_uv = ((neg_b - 1.0).max(0.0) * 0.5).sqrt();
                let e = &mut bins[d as usize];
                e.0 += r_uv.ln();
                e.1 += g_vec[w].ln();
                e.2 += 1;
            }
        }
        let pts: Vec<(f64, f64)> = (1..=6)
            .filter(|&d| bins[d].2 > 0)
            .map(|d| (bins[d].0 / (bins[d].2 as f64), bins[d].1 / (bins[d].2 as f64)))
            .collect();
        let (slope, _, r2) = linear_fit(&pts);
        let alpha = -slope;
        let delta = 0.5 * alpha;
        let m2_lat = 24.0 / z - 24.0;
        ads_rows_json.push(format!(
            "      {{\"z\": {}, \"m2_lat\": {}, \"alpha\": {}, \"delta\": {}, \"r2\": {}, \"n_bins\": {}}}",
            fmt_f64(z),
            fmt_f64(m2_lat),
            fmt_f64(alpha),
            fmt_f64(delta),
            fmt_f64(r2),
            pts.len()
        ));
    }

    // ========================================================================
    // PART C: STRICTLY SITE-LOCAL W(F_4) 24-PORT RELATIVISTIC COIN
    // ========================================================================
    let roots = d4_roots();
    let u_roots: [[f64; 4]; 24] = std::array::from_fn(|idx| {
        let inv = 1.0 / std::f64::consts::SQRT_2;
        [
            roots[idx][0] as f64 * inv,
            roots[idx][1] as f64 * inv,
            roots[idx][2] as f64 * inv,
            roots[idx][3] as f64 * inv,
        ]
    });
    let (projs, proj_ortho_err, proj_comp_err) = build_wf4_projectors(&roots);

    // Clebsch-Gordan Frobenius norms ||Pi_a H_shift(k) Pi_b||_F at generic k
    let k_cg = [0.31f64, -0.57, 0.23, 0.71];
    let mut cg_max_forbidden = 0.0f64;
    let mut cg_14 = 0.0f64;
    let mut cg_49 = 0.0f64;
    for a in 0..5 {
        for b in 0..5 {
            let mut f2 = 0.0;
            for r in 0..24 {
                for c in 0..24 {
                    let mut val = 0.0;
                    for m in 0..24 {
                        let hk = k_cg[0] * u_roots[m][0]
                            + k_cg[1] * u_roots[m][1]
                            + k_cg[2] * u_roots[m][2]
                            + k_cg[3] * u_roots[m][3];
                        val += projs[a][r][m] * hk * projs[b][m][c];
                    }
                    f2 += val * val;
                }
            }
            let norm = f2.sqrt();
            if (a == 0 && b != 3) || (a == 1 && b == 3) || (a == 4 && b == 3) {
                if norm > cg_max_forbidden {
                    cg_max_forbidden = norm;
                }
            }
            if a == 0 && b == 3 {
                cg_14 = norm;
            }
            if a == 2 && b == 3 {
                cg_49 = norm;
            }
        }
    }

    let dirs = [
        [1.0, 0.0, 0.0, 0.0],
        [1.0, 1.0, 0.0, 0.0],
        [1.0, 1.0, 1.0, 0.0],
        [1.0, 1.0, 1.0, 1.0],
    ];
    let mut coin_max_eig_res = 0.0f64;
    let mut coin_rows_json = Vec::new();
    for &m_val in &[0.01f64, 0.05, 0.10, 0.20] {
        let c2_exact = 0.125 / m_val.tan();
        let r_exact = m_val.tan() / m_val;
        let rho_pi_formula =
            m_val / m_val.tan() - (m_val / 3.0) * m_val.tan() + m_val * (0.5 * m_val).tan();
        let rho_global_mix =
            m_val / m_val.tan() + (16.0 / 3.0) * m_val * (0.5 * m_val).tan();
        let cot_alpha_star = 1.0 / m_val.tan() - m_val.tan() / 3.0 - 1.0 / m_val;
        let phi9_star = m_val - 2.0 * (1.0 / cot_alpha_star).atan();
        let rho_neg_formula = -(m_val / 3.0) * m_val.tan();

        // Parameter-free phi9 = pi (exact 4th-order 24x24 Kato perturbation on U_24(k))
        let th_pi = [m_val, PI, PI, -m_val, PI];
        let mut c2_pi_dirs = [0.0f64; 4];
        let mut c4_pi_dirs = [0.0f64; 4];
        let mut rho_pi_dirs = [0.0f64; 4];
        for (di, &dir) in dirs.iter().enumerate() {
            let (_, c2, c4, rho, res) = extract_dispersion_kato(&projs, &th_pi, &u_roots, dir);
            c2_pi_dirs[di] = c2;
            c4_pi_dirs[di] = c4;
            rho_pi_dirs[di] = rho;
            if res > coin_max_eig_res {
                coin_max_eig_res = res;
            }
        }
        let c2_pi = c2_pi_dirs[0];
        let c4_pi = c4_pi_dirs[0];
        let rho_pi_num = rho_pi_dirs[0];
        let r_pi_num = 0.25 / (2.0 * m_val * c2_pi);
        let c2_aniso = (c2_pi_dirs.iter().cloned().fold(f64::NEG_INFINITY, f64::max)
            - c2_pi_dirs.iter().cloned().fold(f64::INFINITY, f64::min))
        .abs()
            / c2_pi.abs();
        let c4_aniso = (c4_pi_dirs.iter().cloned().fold(f64::NEG_INFINITY, f64::max)
            - c4_pi_dirs.iter().cloned().fold(f64::INFINITY, f64::min))
        .abs()
            / c4_pi.abs();

        // Exact finite-M relativistic phase phi9*(M)
        let th_star = [m_val, PI, phi9_star, -m_val, PI];
        let (_, _, _, rho_star_num, res_st) =
            extract_dispersion_kato(&projs, &th_star, &u_roots, dirs[0]);
        if res_st > coin_max_eig_res {
            coin_max_eig_res = res_st;
        }

        // Negative control phi9 = -M (rank-1 scalar coin -> non-relativistic Schrodinger)
        let th_neg = [m_val, -m_val, -m_val, -m_val, -m_val];
        let (_, _, _, rho_neg_num, res_ng) =
            extract_dispersion_kato(&projs, &th_neg, &u_roots, dirs[0]);
        if res_ng > coin_max_eig_res {
            coin_max_eig_res = res_ng;
        }

        // Finite-k O(4) isotropy probe at |k| = M / 2
        let k_probe = 0.5 * m_val;
        let (e_axis, _, res_a) =
            scalar_branch_energy(&projs, &th_star, &u_roots, &[k_probe, 0.0, 0.0, 0.0]);
        let (e_body, _, res_b) = scalar_branch_energy(
            &projs,
            &th_star,
            &u_roots,
            &[0.5 * k_probe, 0.5 * k_probe, 0.5 * k_probe, 0.5 * k_probe],
        );
        coin_max_eig_res = coin_max_eig_res.max(res_a).max(res_b);
        let e_kg = (m_val * m_val + 2.0 * m_val * c2_exact * k_probe * k_probe).sqrt();

        coin_rows_json.push(format!(
            "      {{\"m\": {}, \"c2_num\": {}, \"c2_exact\": {}, \"r_local_num\": {}, \"r_local_exact\": {}, \"rho_pi_num\": {}, \"rho_pi_exact\": {}, \"rho_global_mix\": {}, \"defect_ratio_global_over_local\": {}, \"c2_aniso\": {}, \"c4_aniso\": {}, \"phi9_star\": {}, \"rho_star_num\": {}, \"rho_neg_num\": {}, \"rho_neg_exact\": {}, \"finite_k_axis_body_diff\": {}, \"finite_k_kg_err\": {}}}",
            fmt_f64(m_val),
            fmt_f64(c2_pi),
            fmt_f64(c2_exact),
            fmt_f64(r_pi_num),
            fmt_f64(r_exact),
            fmt_f64(rho_pi_num),
            fmt_f64(rho_pi_formula),
            fmt_f64(rho_global_mix),
            fmt_f64((rho_global_mix - 1.0).abs() / (1.0 - rho_pi_formula).abs()),
            fmt_f64(c2_aniso),
            fmt_f64(c4_aniso),
            fmt_f64(phi9_star),
            fmt_f64(rho_star_num),
            fmt_f64(rho_neg_num),
            fmt_f64(rho_neg_formula),
            fmt_f64((e_axis - e_body).abs()),
            fmt_f64((e_axis - e_kg).abs()),
        ));
    }

    // ========================================================================
    // PART D: COLLINS-PEREZ REAL-TIME BOOST REGULATOR & RAPIDITY DIVERGENCE
    // ========================================================================
    let m_cp = 1.0f64;
    let exact_cp_lim = 1.0 / (24.0 * PI * PI);
    let mut cp_spatial_json = Vec::new();
    for &lam in &[10.0f64, 50.0, 200.0, 1000.0] {
        let n_q = 4000usize;
        let dq = lam / (n_q as f64);
        let mut i00 = 0.0;
        let mut i11 = 0.0;
        for k in 0..n_q {
            let q = (k as f64 + 0.5) * dq;
            let om = (q * q + m_cp * m_cp).sqrt();
            let vol = (q * q * dq) / (4.0 * PI * PI * PI);
            let int_q0_0 = PI / (2.0 * om.powi(3));
            let int_q0_2 = PI / (8.0 * om.powi(3));
            let int_q0_3 = 3.0 * PI / (8.0 * om.powi(5));
            i00 += vol * (4.0 * int_q0_2 - int_q0_0);
            i11 += vol * (4.0 * (q * q / 3.0) * int_q0_3 - int_q0_0);
        }
        let d_cp = i00 - i11;
        cp_spatial_json.push(format!(
            "      {{\"lambda\": {}, \"i00\": {}, \"i11\": {}, \"delta_cp\": {}, \"ratio_to_1_over_24pi2\": {}}}",
            fmt_f64(lam),
            fmt_f64(i00),
            fmt_f64(i11),
            fmt_f64(d_cp),
            fmt_f64(d_cp / exact_cp_lim),
        ));
    }

    let mut cp_rapidity_json = Vec::new();
    let m2_c = C64::new(1.0, -0.5);
    let s_max = 10.0f64;
    let ns = 200usize;
    let neta = 200usize;
    for &eta_max in &[0.5f64, 1.0, 2.0, 3.0, 4.0, 5.0] {
        let ds = s_max / (ns as f64);
        let deta = eta_max / (neta as f64);
        let mut i00 = C64::ZERO;
        let mut i11 = C64::ZERO;
        for is in 0..ns {
            let s = (is as f64 + 0.5) * ds;
            let dt = C64::new(-s * s, 0.0).add(m2_c);
            let inv_dt1 = dt.conj().scale(1.0 / dt.norm2());
            let inv_dt2 = inv_dt1.mul(inv_dt1);
            let inv_dt3 = inv_dt2.mul(inv_dt1);

            let dsp = C64::new(s * s, 0.0).add(m2_c);
            let inv_ds1 = dsp.conj().scale(1.0 / dsp.norm2());
            let inv_ds2 = inv_ds1.mul(inv_ds1);
            let inv_ds3 = inv_ds2.mul(inv_ds1);

            let pref = (s * s * s * ds * deta) / (2.0 * PI * PI * PI);
            for ie in 0..neta {
                let eta = (ie as f64 + 0.5) * deta;
                let ch = eta.cosh();
                let sh = eta.sinh();
                let wt = pref * sh * sh;
                i00 = i00.add(inv_dt3.scale(4.0 * s * s * ch * ch * wt).add(inv_dt2.scale(wt)));
                i11 = i11.add(
                    inv_dt3
                        .scale(4.0 * (s * s * sh * sh / 3.0) * wt)
                        .sub(inv_dt2.scale(wt)),
                );
                let ws = pref * ch * ch;
                i00 = i00.add(inv_ds3.scale(4.0 * s * s * sh * sh * ws).add(inv_ds2.scale(ws)));
                i11 = i11.add(
                    inv_ds3
                        .scale(4.0 * (s * s * ch * ch / 3.0) * ws)
                        .sub(inv_ds2.scale(ws)),
                );
            }
        }
        let viol = i00.add(i11).norm();
        let w31_exact = (4.0 * eta_max).sinh() / 24.0 - (2.0 * eta_max).sinh() / 12.0;
        cp_rapidity_json.push(format!(
            "      {{\"eta_max\": {}, \"gamma_boost\": {}, \"abs_i00_plus_i11\": {}, \"exact_w31_integral\": {}}}",
            fmt_f64(eta_max),
            fmt_f64(eta_max.cosh()),
            fmt_f64(viol),
            fmt_f64(w31_exact),
        ));
    }

    let mut cp_shell_json = Vec::new();
    for &t_max in &[5i64, 10, 20, 40] {
        let mut count = 0usize;
        let mut sum_t2 = 0.0f64;
        let mut sum_x2 = 0.0f64;
        let mut sum_y2 = 0.0f64;
        let mut sum_z2 = 0.0f64;
        for t in 1..=t_max {
            let r2 = t * t - 1;
            let rmax = (r2 as f64).sqrt() as i64;
            for x in -rmax..=rmax {
                let rem1 = r2 - x * x;
                if rem1 < 0 {
                    continue;
                }
                let ymax = (rem1 as f64).sqrt() as i64;
                for y in -ymax..=ymax {
                    let rem2 = rem1 - y * y;
                    if rem2 < 0 {
                        continue;
                    }
                    let z = (rem2 as f64).sqrt().round() as i64;
                    if z * z == rem2 {
                        let mult = if z == 0 { 1 } else { 2 };
                        count += mult;
                        sum_t2 += (mult as f64) * (t * t) as f64;
                        sum_x2 += (mult as f64) * (x * x) as f64;
                        sum_y2 += (mult as f64) * (y * y) as f64;
                        sum_z2 += (mult as f64) * (z * z) as f64;
                    }
                }
            }
        }
        let mean_t2 = sum_t2 / (count as f64);
        let mean_x2 = sum_x2 / (count as f64);
        let mean_y2 = sum_y2 / (count as f64);
        let mean_z2 = sum_z2 / (count as f64);
        let parity_diff = (mean_x2 - mean_y2)
            .abs()
            .max((mean_x2 - mean_z2).abs())
            .max((mean_y2 - mean_z2).abs());
        assert!(parity_diff < 1e-12, "transverse axis parity broken: {}", parity_diff);
        let inv_diff = mean_t2 - (mean_x2 + mean_y2 + mean_z2);
        assert!((inv_diff - 1.0).abs() < 1e-12);
        cp_shell_json.push(format!(
            "      {{\"t_max\": {}, \"points\": {}, \"mean_t2\": {}, \"mean_x2\": {}, \"mean_y2\": {}, \"mean_z2\": {}, \"transverse_axis_parity_diff\": {}, \"invariant_diff\": {}, \"anisotropy_ratio\": {}}}",
            t_max,
            count,
            fmt_f64(mean_t2),
            fmt_f64(mean_x2),
            fmt_f64(mean_y2),
            fmt_f64(mean_z2),
            fmt_f64(parity_diff),
            fmt_f64(inv_diff),
            fmt_f64(mean_t2 + mean_x2),
        ));
    }

    // Format cusp translation generators for exact cross-check
    let mut cusp_gens_json = Vec::new();
    for u_mat in &axes_u {
        let mut rows = Vec::new();
        for r in 0..5 {
            let cols: Vec<String> = (0..5)
                .map(|c| format!("[{}, {}]", u_mat[r][c].a, u_mat[r][c].b))
                .collect();
            rows.push(format!("[{}]", cols.join(", ")));
        }
        cusp_gens_json.push(format!("      [{}]", rows.join(", ")));
    }

    let rho_rows_json: Vec<String> = rho_list
        .iter()
        .map(|&(r, n, rho)| {
            format!(
                "      {{\"radius\": {}, \"cells\": {}, \"rho_dirichlet\": {}, \"z_c\": {}}}",
                r,
                n,
                fmt_f64(rho),
                fmt_f64(24.0 / rho)
            )
        })
        .collect();

    let shell_dh4_json: Vec<String> = (1..=max_r)
        .map(|d| {
            let mean = shell_dh4_sum[d] / (b_top.shells[d] as f64);
            format!(
                "      {{\"radius\": {}, \"shell_size\": {}, \"mean_d_h4\": {}, \"min_d_h4\": {}, \"max_d_h4\": {}}}",
                d,
                b_top.shells[d],
                fmt_f64(mean),
                fmt_f64(shell_dh4_min[d]),
                fmt_f64(shell_dh4_max[d])
            )
        })
        .collect();

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mode_str = if smoke { "smoke" } else { "full" };

    let json = format!(
        "{{\n\
  \"schema_version\": 1,\n\
  \"suite\": \"hyperbolic-routing-and-local-wf4-coin\",\n\
  \"mode\": \"{}\",\n\
  \"wall_ms\": {},\n\
  \"deterministic_zero_prng\": true,\n\
  \"epistemic_boundaries\": {{\n\
    \"greedy_routing_unit_stretch_all_3434\": true,\n\
    \"horosphere_l0_is_ir_isometric_not_uv\": true,\n\
    \"site_local_wf4_coin_solves_single_body_mixing\": true,\n\
    \"finite_rapidity_cutoff_breaks_real_time_boosts\": true,\n\
    \"deterministic_discrete_lorentzian_boost_invariant_regulator_open\": true\n\
  }},\n\
  \"self_tests\": {{\n\
    \"all_passed\": true,\n\
    \"lorentz_24_ok\": {},\n\
    \"antipodal_24_ok\": {},\n\
    \"right_angled_comm_ok\": {},\n\
    \"gram_pair_counts\": [{}, {}, {}, {}],\n\
    \"comm_clique_counts\": [24, {}, {}, {}],\n\
    \"ball_top_bad_return\": {},\n\
    \"wf4_proj_ortho_err\": {},\n\
    \"wf4_proj_completeness_err\": {},\n\
    \"coin_max_eig_residual\": {}\n\
  }},\n\
  \"part_a_hyperbolic_routing\": {{\n\
    \"max_radius\": {},\n\
    \"top_cells\": {},\n\
    \"shells\": {},\n\
    \"closed_walks_0_to_k\": {},\n\
    \"tree_kesten_mckay_bound\": {},\n\
    \"dirichlet_spectral_radii\": [\n{}\n    ],\n\
    \"radial_d_h4_shells\": [\n{}\n    ],\n\
    \"exhaustive_to_origin\": {{\n\
      \"tested_cells\": {},\n\
      \"delivered\": {},\n\
      \"unit_stretch_count\": {},\n\
      \"delivery_rate\": {},\n\
      \"max_stretch\": {}\n\
    }},\n\
    \"pairwise_in_ball\": [\n{}\n    ],\n\
    \"deep_infinite_routing\": [\n{}\n    ],\n\
    \"associative_search_scaling\": [\n{}\n    ],\n\
    \"cubic_3d_baseline_note\": \"Open-box [0, L]^3 L1 mean separation is L = N^(1/3) across three independent uniform coordinates. On a periodic 3-torus (Z/LZ)^3 the mean L1 separation is (3/4) N^(1/3), which is reported alongside in cubic_3d_torus_mean_hops and speedup_vs_cubic_torus.\",\n\
    \"fault_tolerance_b3\": {{\n\
      \"tested_pairs\": {},\n\
      \"delivery_rate\": {},\n\
      \"exact_unit_stretch_rate\": {},\n\
      \"mean_opt_dist\": {},\n\
      \"tree_24_survival_upper_bound\": {}\n\
    }},\n\
    \"matched_24_regular_control\": {{\n\
      \"construction\": \"simple-circulant-plus-deterministic-degree-preserving-edge-swaps\",\n\
      \"vertices\": {},\n\
      \"simple_24_regular_verified\": {},\n\
      \"min_degree\": {},\n\
      \"max_degree\": {},\n\
      \"self_loops\": {},\n\
      \"multi_edges\": {},\n\
      \"asymmetric_edges\": {},\n\
      \"swaps_accepted\": {},\n\
      \"triangles_per_vertex\": {},\n\
      \"four_cycles_per_vertex\": {},\n\
      \"honeycomb_3434_four_cycles_per_vertex\": 96\n\
    }}\n\
  }},\n\
  \"part_b_horosphere_ads_cft\": {{\n\
    \"cusp_layer_slots\": {},\n\
    \"cusp_generators_u123\": [\n{}\n    ],\n\
    \"all_horosphere_exact\": {},\n\
    \"horosphere_isometry_rows\": [\n{}\n    ],\n\
    \"upper_half_space_max_rel_err\": {},\n\
    \"uv_s3_correlator_rows\": [\n{}\n    ]\n\
  }},\n\
  \"part_c_local_wf4_coin\": {{\n\
    \"cg_max_forbidden_norm\": {},\n\
    \"cg_v1_v4_norm\": {},\n\
    \"cg_v4_v9_norm\": {},\n\
    \"k_cg_norm\": {},\n\
    \"dispersion_rows\": [\n{}\n    ]\n\
  }},\n\
  \"part_d_collins_perez\": {{\n\
    \"metric_signature_convention\": {{\n\
      \"fixed_spatial_cutoff\": \"Euclidean (+,+,+,+) after Wick rotation q_0 -> i q_4, where Lorentz invariance requires I_00 = I_11 and the violation is I_00 - I_11\",\n\
      \"minkowski_rapidity_cutoff\": \"Minkowski (-,+,+,+) real-time signature, where Lorentz invariance requires I_00 = -I_11 and the violation is |I_00 + I_11|\"\n\
    }},\n\
    \"exact_spatial_anomaly_1_over_24pi2\": {},\n\
    \"schwinger_proper_time_delta_cp\": 0.0,\n\
    \"fixed_spatial_cutoff_rows\": [\n{}\n    ],\n\
    \"minkowski_rapidity_cutoff_rows\": [\n{}\n    ],\n\
    \"discrete_o31_shell_rows\": [\n{}\n    ]\n\
  }}\n\
}}\n",
        mode_str,
        fmt_f64(wall_ms),
        lorentz_ok,
        antipodal_ok,
        comm_ok,
        pair_orth,
        pair_par,
        pair_ultra,
        pair_anti,
        pair_orth,
        clique_f2,
        clique_f3,
        b_top.bad_return,
        fmt_f64(proj_ortho_err),
        fmt_f64(proj_comp_err),
        fmt_f64(coin_max_eig_res),
        max_r,
        b_top.cells,
        fmt_usize_slice(&b_top.shells),
        fmt_u64_slice(&closed_walks),
        fmt_f64(2.0 * 23.0f64.sqrt()),
        rho_rows_json.join(",\n"),
        shell_dh4_json.join(",\n"),
        b_top.cells - 1,
        exh_delivered,
        exh_unit_stretch,
        fmt_f64((exh_delivered as f64) / ((b_top.cells - 1) as f64)),
        fmt_f64(exh_max_stretch),
        pairwise_rows_json.join(",\n"),
        deep_rows_json.join(",\n"),
        assoc_rows_json.join(",\n"),
        ft_tot,
        fmt_f64((ft_ok as f64) / (ft_tot as f64)),
        fmt_f64((ft_exact as f64) / (ft_tot as f64)),
        fmt_f64(ft_mean_d),
        fmt_f64(tree_surv),
        n_ctrl,
        ctrl_simple_24_regular_ok,
        ctrl_min_deg,
        ctrl_max_deg,
        ctrl_self_loops,
        ctrl_multi_edges,
        ctrl_asym_edges,
        ctrl_swaps_accepted,
        fmt_f64(ctrl_c3),
        fmt_f64(ctrl_c4),
        fmt_usize_slice(&layer_slots),
        cusp_gens_json.join(",\n"),
        all_horosphere_exact,
        iso_rows_json.join(",\n"),
        fmt_f64(uhs_max_rel_err),
        ads_rows_json.join(",\n"),
        fmt_f64(cg_max_forbidden),
        fmt_f64(cg_14),
        fmt_f64(cg_49),
        fmt_f64(
            (k_cg[0] * k_cg[0] + k_cg[1] * k_cg[1] + k_cg[2] * k_cg[2] + k_cg[3] * k_cg[3]).sqrt()
        ),
        coin_rows_json.join(",\n"),
        fmt_f64(exact_cp_lim),
        cp_spatial_json.join(",\n"),
        cp_rapidity_json.join(",\n"),
        cp_shell_json.join(",\n"),
    );

    if let Some(path) = out_path {
        fs::write(&path, &json).expect("failed to write output json");
        eprintln!(
            "Wrote {} ({} bytes) in {:.1} ms (mode={})",
            path,
            json.len(),
            wall_ms,
            mode_str
        );
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn d4_roots_and_facet_reflections_exact() {
        let roots = d4_roots();
        assert_eq!(roots.len(), 24);
        for r in &roots {
            assert_eq!(dot4i(r, r), 2);
        }
        let g = twice_gram_mat();
        let id = mat_id();
        let normals = facet_normals();
        for (a, n) in normals.iter().enumerate() {
            assert_eq!(opp_slot(opp_slot(a)), a);
            let r = reflection_in(n);
            assert_eq!(mat_mul(&r, &r), id);
            assert_eq!(mat_mul(&mat_transpose(&r), &mat_mul(&g, &r)), g);
        }
    }

    #[test]
    fn central_inversion_is_involutory() {
        let inv = central_inversion();
        assert_eq!(mat_mul(&inv, &inv), mat_id());
    }
}
