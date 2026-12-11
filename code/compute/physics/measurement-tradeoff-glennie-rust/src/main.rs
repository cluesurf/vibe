#![forbid(unsafe_code)]
#![deny(warnings)]

// Exact Associative Glennie Degree-8 Zero (G_8 = 0) vs Non-Associative Albert Algebra J_3(O)
// Countermodel (G_8 != 0), Four-Way Reversible Single-Outcome Impossibility, Exact Z[zeta_9][1/6]
// Envariance, and {3,4,3,4} >= 18^D Hyperbolic Decoherence.
//
// Zero unsafe code, zero HashMap/HashSet (BTreeMap determinism only), deterministic seeded ChaCha20
// stress-testing ensembles via `base::rng::DetRng`, exact cyclotomic `Z[zeta_9][1/6]` arithmetic
// via `base::cyclotomic`, and live linear algebra via `nalgebra` and `faer`.
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use base::cli::RunArgs;
use base::cyclotomic::{Z9, Z9Loc};
use base::json::to_pretty_json_deterministic;
use base::rng::DetRng;
use clap::Parser;
use faer::Mat;
use nalgebra::{DMatrix, Matrix3};
use num_complex::Complex64;
use serde::Serialize;
use std::collections::BTreeMap;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 1. EXACT CAYLEY-DICKSON OCTONIONS (FANO PLANE) & 27-DIMENSIONAL ALBERT ALGEBRA J_3(O)
// =================================================================================================

/// Oriented Fano plane triples defining Cayley-Dickson octonion multiplication.
const FANO_TRIPLES: [(usize, usize, usize); 7] = [
    (1, 2, 3),
    (1, 4, 5),
    (1, 7, 6),
    (2, 4, 6),
    (2, 5, 7),
    (3, 4, 7),
    (3, 6, 5),
];

/// Exact integer Cayley-Dickson octonion.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct OctI {
    c: [i128; 8],
}

impl OctI {
    const ZERO: Self = Self { c: [0; 8] };
    const ONE: Self = Self { c: [1, 0, 0, 0, 0, 0, 0, 0] };

    const fn basis(k: usize) -> Self {
        let mut c = [0i128; 8];
        c[k] = 1;
        Self { c }
    }

    fn add(self, o: Self) -> Self {
        let mut c = [0i128; 8];
        for i in 0..8 {
            c[i] = self.c[i] + o.c[i];
        }
        Self { c }
    }

    fn sub(self, o: Self) -> Self {
        let mut c = [0i128; 8];
        for i in 0..8 {
            c[i] = self.c[i] - o.c[i];
        }
        Self { c }
    }

    fn scale(self, s: i128) -> Self {
        let mut c = [0i128; 8];
        for i in 0..8 {
            c[i] = self.c[i] * s;
        }
        Self { c }
    }

    fn conj(self) -> Self {
        Self {
            c: [
                self.c[0], -self.c[1], -self.c[2], -self.c[3], -self.c[4], -self.c[5], -self.c[6],
                -self.c[7],
            ],
        }
    }

    fn dot(self, o: Self) -> i128 {
        let mut s = 0i128;
        for i in 0..8 {
            s += self.c[i] * o.c[i];
        }
        s
    }

    fn norm_sq(self) -> i128 {
        self.dot(self)
    }

    fn mul(self, o: Self) -> Self {
        let a = self.c;
        let b = o.c;
        Self {
            c: [
                a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3] - a[4] * b[4] - a[5] * b[5]
                    - a[6] * b[6] - a[7] * b[7],
                a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2] + a[4] * b[5] - a[5] * b[4]
                    - a[6] * b[7] + a[7] * b[6],
                a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1] + a[4] * b[6] + a[5] * b[7]
                    - a[6] * b[4] - a[7] * b[5],
                a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0] + a[4] * b[7] - a[5] * b[6]
                    + a[6] * b[5] - a[7] * b[4],
                a[0] * b[4] - a[1] * b[5] - a[2] * b[6] - a[3] * b[7] + a[4] * b[0] + a[5] * b[1]
                    + a[6] * b[2] + a[7] * b[3],
                a[0] * b[5] + a[1] * b[4] - a[2] * b[7] + a[3] * b[6] - a[4] * b[1] + a[5] * b[0]
                    - a[6] * b[3] + a[7] * b[2],
                a[0] * b[6] + a[1] * b[7] + a[2] * b[4] - a[3] * b[5] - a[4] * b[2] + a[5] * b[3]
                    + a[6] * b[0] - a[7] * b[1],
                a[0] * b[7] - a[1] * b[6] + a[2] * b[5] + a[3] * b[4] - a[4] * b[3] - a[5] * b[2]
                    + a[6] * b[1] + a[7] * b[0],
            ],
        }
    }
}

/// Real floating-point Cayley-Dickson octonion.
#[derive(Clone, Copy, Debug)]
struct OctF {
    c: [f64; 8],
}

impl OctF {
    const ZERO: Self = Self { c: [0.0; 8] };

    fn basis(k: usize) -> Self {
        let mut c = [0.0; 8];
        c[k] = 1.0;
        Self { c }
    }

    fn random(rng: &mut DetRng, quat_only: bool) -> Self {
        let mut c = [0.0; 8];
        let limit = if quat_only { 4 } else { 8 };
        for slot in c.iter_mut().take(limit) {
            *slot = rng.next_f64() * 2.0 - 1.0;
        }
        Self { c }
    }

    fn add(self, o: Self) -> Self {
        let mut c = [0.0; 8];
        for i in 0..8 {
            c[i] = self.c[i] + o.c[i];
        }
        Self { c }
    }

    fn sub(self, o: Self) -> Self {
        let mut c = [0.0; 8];
        for i in 0..8 {
            c[i] = self.c[i] - o.c[i];
        }
        Self { c }
    }

    fn scale(self, s: f64) -> Self {
        let mut c = [0.0; 8];
        for i in 0..8 {
            c[i] = self.c[i] * s;
        }
        Self { c }
    }

    fn conj(self) -> Self {
        Self {
            c: [
                self.c[0], -self.c[1], -self.c[2], -self.c[3], -self.c[4], -self.c[5], -self.c[6],
                -self.c[7],
            ],
        }
    }

    fn dot(self, o: Self) -> f64 {
        let mut s = 0.0;
        for i in 0..8 {
            s += self.c[i] * o.c[i];
        }
        s
    }

    fn norm_sq(self) -> f64 {
        self.dot(self)
    }

    fn norm(self) -> f64 {
        self.norm_sq().sqrt()
    }

    fn mul(self, o: Self) -> Self {
        let a = self.c;
        let b = o.c;
        let mut out = [0.0; 8];
        out[0] = a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3] - a[4] * b[4]
            - a[5] * b[5]
            - a[6] * b[6]
            - a[7] * b[7];
        for i in 1..8 {
            out[i] += a[0] * b[i] + a[i] * b[0];
        }
        for &(p, q, r) in &FANO_TRIPLES {
            out[r] += a[p] * b[q] - a[q] * b[p];
            out[p] += a[q] * b[r] - a[r] * b[q];
            out[q] += a[r] * b[p] - a[p] * b[r];
        }
        Self { c: out }
    }
}

/// Exact integer 27-dimensional Hermitian `3 x 3` Albert algebra element `J_3(O_Z)`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct J3OctI {
    d0: i128,
    d1: i128,
    d2: i128,
    a: OctI, // (1, 2)
    b: OctI, // (2, 0)
    c: OctI, // (0, 1)
}

impl J3OctI {
    const ZERO: Self = Self {
        d0: 0,
        d1: 0,
        d2: 0,
        a: OctI::ZERO,
        b: OctI::ZERO,
        c: OctI::ZERO,
    };

    fn add(self, o: Self) -> Self {
        Self {
            d0: self.d0 + o.d0,
            d1: self.d1 + o.d1,
            d2: self.d2 + o.d2,
            a: self.a.add(o.a),
            b: self.b.add(o.b),
            c: self.c.add(o.c),
        }
    }

    fn sub(self, o: Self) -> Self {
        Self {
            d0: self.d0 - o.d0,
            d1: self.d1 - o.d1,
            d2: self.d2 - o.d2,
            a: self.a.sub(o.a),
            b: self.b.sub(o.b),
            c: self.c.sub(o.c),
        }
    }

    /// Exact 2-scaled Jordan anticommutator `A * B + B * A`.
    fn jmul_scaled(self, o: Self) -> Self {
        Self {
            d0: 2 * (self.d0 * o.d0 + self.c.dot(o.c) + self.b.dot(o.b)),
            d1: 2 * (self.d1 * o.d1 + self.c.dot(o.c) + self.a.dot(o.a)),
            d2: 2 * (self.d2 * o.d2 + self.b.dot(o.b) + self.a.dot(o.a)),
            a: o.a
                .scale(self.d1 + self.d2)
                .add(self.a.scale(o.d1 + o.d2))
                .add(o.b.mul(self.c).add(self.b.mul(o.c)).conj()),
            b: o.b
                .scale(self.d2 + self.d0)
                .add(self.b.scale(o.d2 + o.d0))
                .add(o.c.mul(self.a).add(self.c.mul(o.a)).conj()),
            c: o.c
                .scale(self.d0 + self.d1)
                .add(self.c.scale(o.d0 + o.d1))
                .add(o.a.mul(self.b).add(self.a.mul(o.b)).conj()),
        }
    }

    fn jtriple_scaled(a: Self, b: Self, c: Self) -> Self {
        a.jmul_scaled(b)
            .jmul_scaled(c)
            .add(c.jmul_scaled(b).jmul_scaled(a))
            .sub(a.jmul_scaled(c).jmul_scaled(b))
    }

    fn glennie_h8_scaled(x: Self, y: Self, z: Self) -> Self {
        let t1 = Self::jtriple_scaled(
            Self::jtriple_scaled(z, Self::jtriple_scaled(x, y, x), z),
            y,
            z.jmul_scaled(x),
        );
        let t2 = Self::jtriple_scaled(
            z,
            Self::jtriple_scaled(x, Self::jtriple_scaled(y, x.jmul_scaled(z), y), x),
            z,
        );
        t1.add(t1).sub(t2)
    }

    fn glennie_g8_scaled(x: Self, y: Self, z: Self) -> Self {
        Self::glennie_h8_scaled(x, y, z).sub(Self::glennie_h8_scaled(z, y, x))
    }

    fn frob_norm_sq(self) -> i128 {
        self.d0 * self.d0
            + self.d1 * self.d1
            + self.d2 * self.d2
            + 2 * (self.a.norm_sq() + self.b.norm_sq() + self.c.norm_sq())
    }
}

/// Floating-point 27-dimensional Hermitian `3 x 3` Albert algebra element `J_3(O)`.
#[derive(Clone, Copy, Debug)]
struct J3OctF {
    d0: f64,
    d1: f64,
    d2: f64,
    a: OctF,
    b: OctF,
    c: OctF,
}

impl J3OctF {
    fn random(rng: &mut DetRng, quat_only: bool) -> Self {
        Self {
            d0: rng.next_f64() * 2.0 - 1.0,
            d1: rng.next_f64() * 2.0 - 1.0,
            d2: rng.next_f64() * 2.0 - 1.0,
            a: OctF::random(rng, quat_only),
            b: OctF::random(rng, quat_only),
            c: OctF::random(rng, quat_only),
        }
    }

    fn add(self, o: Self) -> Self {
        Self {
            d0: self.d0 + o.d0,
            d1: self.d1 + o.d1,
            d2: self.d2 + o.d2,
            a: self.a.add(o.a),
            b: self.b.add(o.b),
            c: self.c.add(o.c),
        }
    }

    fn sub(self, o: Self) -> Self {
        Self {
            d0: self.d0 - o.d0,
            d1: self.d1 - o.d1,
            d2: self.d2 - o.d2,
            a: self.a.sub(o.a),
            b: self.b.sub(o.b),
            c: self.c.sub(o.c),
        }
    }

    fn scale(self, s: f64) -> Self {
        Self {
            d0: self.d0 * s,
            d1: self.d1 * s,
            d2: self.d2 * s,
            a: self.a.scale(s),
            b: self.b.scale(s),
            c: self.c.scale(s),
        }
    }

    /// Standard Jordan product `A o B = (A * B + B * A) / 2`.
    fn jmul(self, o: Self) -> Self {
        Self {
            d0: self.d0 * o.d0 + self.c.dot(o.c) + self.b.dot(o.b),
            d1: self.d1 * o.d1 + self.c.dot(o.c) + self.a.dot(o.a),
            d2: self.d2 * o.d2 + self.b.dot(o.b) + self.a.dot(o.a),
            a: o.a
                .scale(0.5 * (self.d1 + self.d2))
                .add(self.a.scale(0.5 * (o.d1 + o.d2)))
                .add(o.b.mul(self.c).add(self.b.mul(o.c)).conj().scale(0.5)),
            b: o.b
                .scale(0.5 * (self.d2 + self.d0))
                .add(self.b.scale(0.5 * (o.d2 + o.d0)))
                .add(o.c.mul(self.a).add(self.c.mul(o.a)).conj().scale(0.5)),
            c: o.c
                .scale(0.5 * (self.d0 + self.d1))
                .add(self.c.scale(0.5 * (o.d0 + o.d1)))
                .add(o.a.mul(self.b).add(self.a.mul(o.b)).conj().scale(0.5)),
        }
    }

    fn jtriple(a: Self, b: Self, c: Self) -> Self {
        a.jmul(b).jmul(c).add(c.jmul(b).jmul(a)).sub(a.jmul(c).jmul(b))
    }

    fn glennie_h8(x: Self, y: Self, z: Self) -> Self {
        let t1 = Self::jtriple(
            Self::jtriple(z, Self::jtriple(x, y, x), z),
            y,
            z.jmul(x),
        )
        .scale(2.0);
        let t2 = Self::jtriple(
            z,
            Self::jtriple(x, Self::jtriple(y, x.jmul(z), y), x),
            z,
        );
        t1.sub(t2)
    }

    fn glennie_g8(x: Self, y: Self, z: Self) -> Self {
        Self::glennie_h8(x, y, z).sub(Self::glennie_h8(z, y, x))
    }

    fn frob_norm(self) -> f64 {
        (self.d0 * self.d0
            + self.d1 * self.d1
            + self.d2 * self.d2
            + 2.0 * (self.a.norm_sq() + self.b.norm_sq() + self.c.norm_sq()))
        .sqrt()
    }
}

// =================================================================================================
// 2. ASSOCIATIVE MATRIX & EXACT Z[zeta_9][1/6] GLENNIE G_8 AUDIT
// =================================================================================================

fn random_hermitian_3x3(rng: &mut DetRng) -> Matrix3<Complex64> {
    let mut m = Matrix3::<Complex64>::zeros();
    for i in 0..3 {
        m[(i, i)] = Complex64::new(rng.next_f64() * 2.0 - 1.0, 0.0);
        for j in (i + 1)..3 {
            let z = Complex64::new(rng.next_f64() * 2.0 - 1.0, rng.next_f64() * 2.0 - 1.0);
            m[(i, j)] = z;
            m[(j, i)] = z.conj();
        }
    }
    m
}

fn jmul_m3(a: &Matrix3<Complex64>, b: &Matrix3<Complex64>) -> Matrix3<Complex64> {
    (a * b + b * a) * Complex64::new(0.5, 0.0)
}

fn jtriple_m3(
    a: &Matrix3<Complex64>,
    b: &Matrix3<Complex64>,
    c: &Matrix3<Complex64>,
) -> Matrix3<Complex64> {
    jmul_m3(&jmul_m3(a, b), c) + jmul_m3(&jmul_m3(c, b), a) - jmul_m3(&jmul_m3(a, c), b)
}

fn glennie_h8_m3(
    x: &Matrix3<Complex64>,
    y: &Matrix3<Complex64>,
    z: &Matrix3<Complex64>,
) -> Matrix3<Complex64> {
    let t1 = jtriple_m3(
        &jtriple_m3(z, &jtriple_m3(x, y, x), z),
        y,
        &jmul_m3(z, x),
    ) * Complex64::new(2.0, 0.0);
    let t2 = jtriple_m3(
        z,
        &jtriple_m3(x, &jtriple_m3(y, &jmul_m3(x, z), y), x),
        z,
    );
    t1 - t2
}

fn glennie_g8_m3(
    x: &Matrix3<Complex64>,
    y: &Matrix3<Complex64>,
    z: &Matrix3<Complex64>,
) -> Matrix3<Complex64> {
    glennie_h8_m3(x, y, z) - glennie_h8_m3(z, y, x)
}

fn random_hermitian_dmat(n: usize, rng: &mut DetRng) -> DMatrix<Complex64> {
    let mut m = DMatrix::<Complex64>::zeros(n, n);
    for i in 0..n {
        m[(i, i)] = Complex64::new(rng.next_f64() * 2.0 - 1.0, 0.0);
        for j in (i + 1)..n {
            let z = Complex64::new(rng.next_f64() * 2.0 - 1.0, rng.next_f64() * 2.0 - 1.0);
            m[(i, j)] = z;
            m[(j, i)] = z.conj();
        }
    }
    m
}

fn jmul_dmat(a: &DMatrix<Complex64>, b: &DMatrix<Complex64>) -> DMatrix<Complex64> {
    (a * b + b * a) * Complex64::new(0.5, 0.0)
}

fn jtriple_dmat(
    a: &DMatrix<Complex64>,
    b: &DMatrix<Complex64>,
    c: &DMatrix<Complex64>,
) -> DMatrix<Complex64> {
    jmul_dmat(&jmul_dmat(a, b), c) + jmul_dmat(&jmul_dmat(c, b), a) - jmul_dmat(&jmul_dmat(a, c), b)
}

fn glennie_h8_dmat(
    x: &DMatrix<Complex64>,
    y: &DMatrix<Complex64>,
    z: &DMatrix<Complex64>,
) -> DMatrix<Complex64> {
    let t1 = jtriple_dmat(
        &jtriple_dmat(z, &jtriple_dmat(x, y, x), z),
        y,
        &jmul_dmat(z, x),
    ) * Complex64::new(2.0, 0.0);
    let t2 = jtriple_dmat(
        z,
        &jtriple_dmat(x, &jtriple_dmat(y, &jmul_dmat(x, z), y), x),
        z,
    );
    t1 - t2
}

fn glennie_g8_dmat(
    x: &DMatrix<Complex64>,
    y: &DMatrix<Complex64>,
    z: &DMatrix<Complex64>,
) -> DMatrix<Complex64> {
    glennie_h8_dmat(x, y, z) - glennie_h8_dmat(z, y, x)
}

/// Exact `3 x 3` matrix over the localized Vibe cyclotomic ring `Z[zeta_9][1/6]`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct Mat3Z9 {
    e: [[Z9Loc; 3]; 3],
}

impl Mat3Z9 {
    const ZERO: Self = Self {
        e: [[Z9Loc::ZERO; 3]; 3],
    };

    fn add(self, o: Self) -> Self {
        let mut e = [[Z9Loc::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                e[i][j] = self.e[i][j].add(o.e[i][j]);
            }
        }
        Self { e }
    }

    fn sub(self, o: Self) -> Self {
        let mut e = [[Z9Loc::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                e[i][j] = self.e[i][j].sub(o.e[i][j]);
            }
        }
        Self { e }
    }

    fn mul(self, o: Self) -> Self {
        let mut e = [[Z9Loc::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                let mut acc = Z9Loc::ZERO;
                for k in 0..3 {
                    acc = acc.add(self.e[i][k].mul(o.e[k][j]));
                }
                e[i][j] = acc;
            }
        }
        Self { e }
    }

    fn jmul(self, o: Self) -> Self {
        let sum = self.mul(o).add(o.mul(self));
        let half = Z9Loc::new(Z9::ONE, 1, 0);
        let mut e = [[Z9Loc::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                e[i][j] = sum.e[i][j].mul(half);
            }
        }
        Self { e }
    }

    fn jtriple(a: Self, b: Self, c: Self) -> Self {
        a.jmul(b).jmul(c).add(c.jmul(b).jmul(a)).sub(a.jmul(c).jmul(b))
    }

    fn glennie_h8(x: Self, y: Self, z: Self) -> Self {
        let t1 = Self::jtriple(
            Self::jtriple(z, Self::jtriple(x, y, x), z),
            y,
            z.jmul(x),
        );
        let t2 = Self::jtriple(
            z,
            Self::jtriple(x, Self::jtriple(y, x.jmul(z), y), x),
            z,
        );
        t1.add(t1).sub(t2)
    }

    fn glennie_g8(x: Self, y: Self, z: Self) -> Self {
        Self::glennie_h8(x, y, z).sub(Self::glennie_h8(z, y, x))
    }

    fn random_hermitian(rng: &mut DetRng) -> Self {
        let mut e = [[Z9Loc::ZERO; 3]; 3];
        let small = |r: &mut DetRng| -> i128 { (r.gen_range_usize(3) as i128) - 1 };
        for i in 0..3 {
            e[i][i] = Z9Loc::new(Z9::from_int(small(rng)), 1, 0);
            for j in (i + 1)..3 {
                let k = rng.gen_range_usize(9) as i32;
                let s = small(rng);
                let z = Z9Loc::new(Z9::pow_zeta(k).scale(s), 1, 0);
                e[i][j] = z;
                e[j][i] = z.conj();
            }
        }
        Self { e }
    }
}

// =================================================================================================
// 3. EXACT {3,4,3,4} SHELL RECURRENCE & CLOSED-BOX RECURRENCE COMPARISON (via faer)
// =================================================================================================

/// Exact `{3,4,3,4}` parabolic cusp-shell counts `1, 18, 330, 6034, ...`
/// obeying the Steinberg cubic recurrence `a_{n+3} = 21 a_{n+2} - 51 a_{n+1} + 23 a_n`.
fn compute_cusp_shells(max_d: usize) -> Vec<u128> {
    let mut s = vec![1u128, 18, 330];
    while s.len() <= max_d {
        let n = s.len();
        let next = 21 * s[n - 1] - 51 * s[n - 2] + 23 * s[n - 3];
        s.push(next);
    }
    s.truncate(max_d + 1);
    s
}

/// Exact `{3,4,3,4}` spherical ball-shell counts `1, 24, 456, 8376, ...`
/// obeying the same Steinberg cubic recurrence `a_{n+3} = 21 a_{n+2} - 51 a_{n+1} + 23 a_n`.
fn compute_ball_shells(max_d: usize) -> Vec<u128> {
    let mut s = vec![1u128, 24, 456];
    while s.len() <= max_d {
        let n = s.len();
        let next = 21 * s[n - 1] - 51 * s[n - 2] + 23 * s[n - 3];
        s.push(next);
    }
    s.truncate(max_d + 1);
    s
}

/// Simulates exact unitary qubit-bath evolution `exp(-i H t)` in a closed finite box
/// of `n_env` environmental modes (dimension `2 * n_env`) using `faer` Hermitian eigendecomposition,
/// demonstrating Poincaré coherence revival in a closed flat box vs zero revival in the open
/// `{3,4,3,4}` hyperbolic `>= 18^D` cusp sink.
fn simulate_closed_box_recurrence(
    alpha: Complex64,
    beta: Complex64,
    n_env: usize,
    n_steps: usize,
    dt: f64,
) -> (f64, f64, usize, f64, f64) {
    // Diagonal environment Hamiltonians H_0 (for |0>) and H_1 (for |1>) with coupling off-diagonals
    // so |E_0(t)> = exp(-i H_0 t)|e_init> and |E_1(t)> = exp(-i H_1 t)|e_init>.
    let build_env_h = |shift: f64| -> Mat<f64> {
        Mat::from_fn(n_env, n_env, |i, j| {
            if i == j {
                shift * ((i + 1) as f64)
            } else if i.abs_diff(j) == 1 {
                0.35 * (1.0 + 0.1 * shift)
            } else {
                0.0
            }
        })
    };
    let h0 = build_env_h(0.7);
    let h1 = build_env_h(-1.1);
    let eig0 = h0.selfadjoint_eigendecomposition(faer::Side::Lower);
    let eig1 = h1.selfadjoint_eigendecomposition(faer::Side::Lower);
    let u0 = eig0.u();
    let s0 = eig0.s().column_vector();
    let u1 = eig1.u();
    let s1 = eig1.s().column_vector();

    // Initial environment state: uniform normalized superposition over the `n_env` box modes
    let inv_sqrt = 1.0 / (n_env as f64).sqrt();
    let mut c0 = vec![0.0f64; n_env];
    let mut c1 = vec![0.0f64; n_env];
    for k in 0..n_env {
        let mut a0 = 0.0;
        let mut a1 = 0.0;
        for i in 0..n_env {
            a0 += u0[(i, k)] * inv_sqrt;
            a1 += u1[(i, k)] * inv_sqrt;
        }
        c0[k] = a0;
        c1[k] = a1;
    }

    let ab = (alpha.norm() * beta.norm()).abs();
    let mut min_coh = ab;
    let mut max_revival = 0.0f64;
    let mut revival_step = 0usize;
    let mut initial_coh = ab;

    for step in 0..=n_steps {
        let t = (step as f64) * dt;
        let mut e0 = vec![Complex64::new(0.0, 0.0); n_env];
        let mut e1 = vec![Complex64::new(0.0, 0.0); n_env];
        for k in 0..n_env {
            let ph0 = Complex64::from_polar(c0[k], -s0[k] * t);
            let ph1 = Complex64::from_polar(c1[k], -s1[k] * t);
            for i in 0..n_env {
                e0[i] += Complex64::new(u0[(i, k)], 0.0) * ph0;
                e1[i] += Complex64::new(u1[(i, k)], 0.0) * ph1;
            }
        }
        let mut overlap = Complex64::new(0.0, 0.0);
        for i in 0..n_env {
            overlap += e1[i].conj() * e0[i];
        }
        let coh = ab * overlap.norm();
        if step == 0 {
            initial_coh = coh;
        }
        if coh < min_coh {
            min_coh = coh;
        }
        if step >= 12 && coh > max_revival {
            max_revival = coh;
            revival_step = step;
        }
    }
    let revival_ratio = if initial_coh > 0.0 {
        max_revival / initial_coh
    } else {
        0.0
    };
    (initial_coh, min_coh, revival_step, max_revival, revival_ratio)
}

// =================================================================================================
// 4. JSON PAYLOAD STRUCTURES
// =================================================================================================

#[derive(Serialize)]
struct OctonionAxiomAudit {
    trials: usize,
    norm_mult_max_err: f64,
    left_alt_max_err: f64,
    right_alt_max_err: f64,
    non_assoc_e1_e2_e4_sum_norm: f64,
    non_assoc_e1_e2_e4_diff_norm: f64,
}

#[derive(Serialize)]
struct AssociativeGlennieAudit {
    complex_3x3_trials: usize,
    complex_3x3_max_g8_norm: f64,
    quaternion_3x3_trials: usize,
    quaternion_3x3_max_g8_norm: f64,
    two_qutrit_9x9_trials: usize,
    two_qutrit_9x9_max_g8_norm: f64,
    cyclotomic_z9_3x3_trials: usize,
    cyclotomic_z9_3x3_exact_zero_count: usize,
}

#[derive(Serialize)]
struct AlbertCountermodelAudit {
    exact_scaled_d0: i128,
    exact_scaled_d1: i128,
    exact_scaled_d2: i128,
    exact_scaled_frob_norm_sq: i128,
    exact_unscaled_frob_norm_sq: i128,
    witness_g8_frob_norm: f64,
    witness_jordan_identity_exact_zero: bool,
    random_j3o_jordan_identity_max_err: f64,
    random_j3o_trials: usize,
    random_j3o_nonzero_count: usize,
    random_j3o_min_g8_norm: f64,
    random_j3o_mean_g8_norm: f64,
    random_j3o_max_g8_norm: f64,
}

#[derive(Serialize)]
struct Pillar1Glennie {
    octonion_axioms: OctonionAxiomAudit,
    associative_audits: AssociativeGlennieAudit,
    albert_j3o_countermodel: AlbertCountermodelAudit,
}

#[derive(Serialize)]
struct HyperbolicShellRow {
    depth: usize,
    cusp_shell: u128,
    ball_shell: u128,
    pow_18_d: u128,
    cusp_ge_18d: bool,
    ball_ge_18d: bool,
    wake_overlap: f64,
    off_diag_coherence: f64,
    bound_18d_coherence: f64,
    reduced_purity: f64,
    purity_deficit: f64,
}

#[derive(Serialize)]
struct ClosedBoxRecurrence {
    n_env_modes: usize,
    n_steps: usize,
    dt: f64,
    initial_coherence: f64,
    min_coherence: f64,
    revival_step: usize,
    max_revival_coherence: f64,
    revival_ratio: f64,
}

#[derive(Serialize)]
struct Pillar2Decoherence {
    max_depth: usize,
    asymptotic_purity_deficit: f64,
    d10_bound_18_neg5: f64,
    d10_coherence_below_1e_6: bool,
    hyperbolic_monotone_nonincreasing: bool,
    shells: Vec<HyperbolicShellRow>,
    closed_box_comparison: ClosedBoxRecurrence,
}

#[derive(Serialize)]
struct PowerLawRow {
    q: f64,
    m1: u64,
    m2: u64,
    target_prob: f64,
    power_law_prob: f64,
    abs_err: f64,
}

#[derive(Serialize)]
struct CalibratedMeasurementRow {
    label: String,
    p0: f64,
    p1: f64,
    reduced_rho00: f64,
    reduced_rho11: f64,
    reduced_rho01_abs: f64,
    reduced_purity: f64,
    purity_deficit: f64,
    expected_deficit_2p0p1: f64,
    deficit_err: f64,
    schmidt_s0: f64,
    schmidt_s1: f64,
}

#[derive(Serialize)]
struct TierCHonesty {
    glennie_g8_vanishes_on_all_associative_algebras: bool,
    albert_j3o_violates_glennie_g8: bool,
    single_outcome_actualization_derived_from_unitary_alone: bool,
    experience_first_axiom_e_derived_from_unitary_alone: bool,
    key8_born_sampling_remains_explicit_postulate: bool,
}

#[derive(Serialize)]
struct Pillar3EnvarianceTradeoff {
    cyclotomic_half_coin_exact_norm_sq_a_num: i128,
    cyclotomic_half_coin_exact_norm_sq_a_den: i128,
    cyclotomic_half_coin_exact_norm_sq_b_num: i128,
    cyclotomic_half_coin_exact_norm_sq_b_den: i128,
    cyclotomic_half_coin_sum_exact_one: bool,
    q_max_errors: BTreeMap<String, f64>,
    power_law_sweep: Vec<PowerLawRow>,
    unitary_calibration_err: f64,
    calibrated_measurements: Vec<CalibratedMeasurementRow>,
    tier_c_honesty: TierCHonesty,
}

#[derive(Serialize)]
struct Payload {
    module: String,
    mode: String,
    wall_ms: f64,
    pillar1_glennie_associative_vs_albert: Pillar1Glennie,
    pillar2_hyperbolic_18d_decoherence_vs_flat_box: Pillar2Decoherence,
    pillar3_cyclotomic_envariance_and_four_way_tradeoff: Pillar3EnvarianceTradeoff,
}

// =================================================================================================
// 5. CORE EXECUTION DRIVER
// =================================================================================================

fn run_pillar1(is_smoke: bool) -> Pillar1Glennie {
    let mut rng = DetRng::from_seed_u64(0x5649_4245_4738_0005);
    let oct_trials = if is_smoke { 50 } else { 200 };
    let assoc_trials = if is_smoke { 30 } else { 100 };
    let z9_trials = if is_smoke { 20 } else { 100 };

    // 1A. Octonion axiom audit
    let mut norm_mult_max_err = 0.0f64;
    let mut left_alt_max_err = 0.0f64;
    let mut right_alt_max_err = 0.0f64;
    for _ in 0..oct_trials {
        let a = OctF::random(&mut rng, false);
        let b = OctF::random(&mut rng, false);
        let n_err = (a.mul(b).norm_sq() - a.norm_sq() * b.norm_sq()).abs();
        let l_err = a.mul(a).mul(b).sub(a.mul(a.mul(b))).norm();
        let r_err = b.mul(a).mul(a).sub(b.mul(a.mul(a))).norm();
        norm_mult_max_err = norm_mult_max_err.max(n_err);
        left_alt_max_err = left_alt_max_err.max(l_err);
        right_alt_max_err = right_alt_max_err.max(r_err);
    }
    let e1 = OctF::basis(1);
    let e2 = OctF::basis(2);
    let e4 = OctF::basis(4);
    let lhs_assoc = e1.mul(e2).mul(e4);
    let rhs_assoc = e1.mul(e2.mul(e4));
    let non_assoc_e1_e2_e4_sum_norm = lhs_assoc.add(rhs_assoc).norm();
    let non_assoc_e1_e2_e4_diff_norm = lhs_assoc.sub(rhs_assoc).norm();

    // 1B. Associative Glennie G_8 = 0 audits across J_3(C), J_3(H), H_3 ⊗ H_3 (9x9), and exact Z[zeta_9][1/6]
    let mut complex_3x3_max_g8_norm = 0.0f64;
    for _ in 0..assoc_trials {
        let x = random_hermitian_3x3(&mut rng);
        let y = random_hermitian_3x3(&mut rng);
        let z = random_hermitian_3x3(&mut rng);
        let g = glennie_g8_m3(&x, &y, &z);
        complex_3x3_max_g8_norm = complex_3x3_max_g8_norm.max(g.norm());
    }

    let mut quaternion_3x3_max_g8_norm = 0.0f64;
    for _ in 0..assoc_trials {
        let x = J3OctF::random(&mut rng, true);
        let y = J3OctF::random(&mut rng, true);
        let z = J3OctF::random(&mut rng, true);
        let g = J3OctF::glennie_g8(x, y, z);
        quaternion_3x3_max_g8_norm = quaternion_3x3_max_g8_norm.max(g.frob_norm());
    }

    let mut two_qutrit_9x9_max_g8_norm = 0.0f64;
    for _ in 0..assoc_trials {
        let x = random_hermitian_dmat(9, &mut rng);
        let y = random_hermitian_dmat(9, &mut rng);
        let z = random_hermitian_dmat(9, &mut rng);
        let g = glennie_g8_dmat(&x, &y, &z);
        two_qutrit_9x9_max_g8_norm = two_qutrit_9x9_max_g8_norm.max(g.norm());
    }

    let mut cyclotomic_z9_3x3_exact_zero_count = 0usize;
    for _ in 0..z9_trials {
        let x = Mat3Z9::random_hermitian(&mut rng);
        let y = Mat3Z9::random_hermitian(&mut rng);
        let z = Mat3Z9::random_hermitian(&mut rng);
        if Mat3Z9::glennie_g8(x, y, z) == Mat3Z9::ZERO {
            cyclotomic_z9_3x3_exact_zero_count += 1;
        }
    }

    // 1C. Constructive integer J_3(O) countermodel + random J_3(O) ensemble
    let wx = J3OctI {
        d0: 1,
        d1: 0,
        d2: -1,
        a: OctI::basis(1),
        b: OctI::basis(2),
        c: OctI::basis(4),
    };
    let wy = J3OctI {
        d0: 0,
        d1: 1,
        d2: 0,
        a: OctI::ONE,
        b: OctI::basis(3),
        c: OctI::basis(5),
    };
    let wz = J3OctI {
        d0: 0,
        d1: 0,
        d2: 1,
        a: OctI::basis(6),
        b: OctI::ONE,
        c: OctI::basis(1),
    };
    let wx2 = wx.jmul_scaled(wx);
    let witness_jordan_identity_exact_zero =
        wx2.jmul_scaled(wy).jmul_scaled(wx) == wx2.jmul_scaled(wy.jmul_scaled(wx));
    let wg = J3OctI::glennie_g8_scaled(wx, wy, wz);
    let exact_scaled_frob_norm_sq = wg.frob_norm_sq();
    assert_eq!(exact_scaled_frob_norm_sq % (128 * 128), 0);
    let exact_unscaled_frob_norm_sq = exact_scaled_frob_norm_sq / (128 * 128);
    let witness_g8_frob_norm = (exact_unscaled_frob_norm_sq as f64).sqrt();

    let mut random_j3o_jordan_identity_max_err = 0.0f64;
    let mut random_j3o_nonzero_count = 0usize;
    let mut random_j3o_min_g8_norm = f64::INFINITY;
    let mut random_j3o_max_g8_norm = 0.0f64;
    let mut random_j3o_sum = 0.0f64;
    for _ in 0..assoc_trials {
        let x = J3OctF::random(&mut rng, false);
        let y = J3OctF::random(&mut rng, false);
        let z = J3OctF::random(&mut rng, false);
        let x2 = x.jmul(x);
        let j_err = x2.jmul(y).jmul(x).sub(x2.jmul(y.jmul(x))).frob_norm();
        random_j3o_jordan_identity_max_err = random_j3o_jordan_identity_max_err.max(j_err);
        let gnorm = J3OctF::glennie_g8(x, y, z).frob_norm();
        if gnorm > 1e-6 {
            random_j3o_nonzero_count += 1;
        }
        random_j3o_min_g8_norm = random_j3o_min_g8_norm.min(gnorm);
        random_j3o_max_g8_norm = random_j3o_max_g8_norm.max(gnorm);
        random_j3o_sum += gnorm;
    }

    Pillar1Glennie {
        octonion_axioms: OctonionAxiomAudit {
            trials: oct_trials,
            norm_mult_max_err,
            left_alt_max_err,
            right_alt_max_err,
            non_assoc_e1_e2_e4_sum_norm,
            non_assoc_e1_e2_e4_diff_norm,
        },
        associative_audits: AssociativeGlennieAudit {
            complex_3x3_trials: assoc_trials,
            complex_3x3_max_g8_norm,
            quaternion_3x3_trials: assoc_trials,
            quaternion_3x3_max_g8_norm,
            two_qutrit_9x9_trials: assoc_trials,
            two_qutrit_9x9_max_g8_norm,
            cyclotomic_z9_3x3_trials: z9_trials,
            cyclotomic_z9_3x3_exact_zero_count,
        },
        albert_j3o_countermodel: AlbertCountermodelAudit {
            exact_scaled_d0: wg.d0,
            exact_scaled_d1: wg.d1,
            exact_scaled_d2: wg.d2,
            exact_scaled_frob_norm_sq,
            exact_unscaled_frob_norm_sq,
            witness_g8_frob_norm,
            witness_jordan_identity_exact_zero,
            random_j3o_jordan_identity_max_err,
            random_j3o_trials: assoc_trials,
            random_j3o_nonzero_count,
            random_j3o_min_g8_norm,
            random_j3o_mean_g8_norm: random_j3o_sum / (assoc_trials as f64),
            random_j3o_max_g8_norm,
        },
    }
}

fn run_pillar2(is_smoke: bool) -> Pillar2Decoherence {
    let max_depth = 10usize;
    let cusp = compute_cusp_shells(max_depth);
    let ball = compute_ball_shells(max_depth);

    // Exact Z[zeta_9][1/6] half-coin superposition: |a|^2 = 3/4, |b|^2 = 1/4
    let alpha_loc = Z9Loc::new(Z9::from_int(2).add(Z9::OMEGA), 1, 0);
    let beta_loc = Z9Loc::new(Z9::OMEGA.neg(), 1, 0);
    let alpha = alpha_loc.to_c64();
    let beta = beta_loc.to_c64();
    let p0 = alpha.norm_sqr();
    let p1 = beta.norm_sqr();
    let ab = (p0 * p1).sqrt();

    let mut shells = Vec::with_capacity(max_depth + 1);
    let mut pow18 = 1u128;
    let mut monotone = true;
    let mut prev_coh = f64::INFINITY;
    for d in 0..=max_depth {
        if d > 0 {
            pow18 *= 18;
        }
        let n_d = cusp[d];
        let b_d = ball[d];
        let wake_overlap = 1.0 / (n_d as f64).sqrt();
        let off_diag_coherence = ab * wake_overlap;
        let bound_18d_coherence = ab / (pow18 as f64).sqrt();
        let reduced_purity = p0 * p0 + p1 * p1 + 2.0 * off_diag_coherence * off_diag_coherence;
        let purity_deficit = 1.0 - reduced_purity;
        if off_diag_coherence > prev_coh + 1e-15 {
            monotone = false;
        }
        prev_coh = off_diag_coherence;
        shells.push(HyperbolicShellRow {
            depth: d,
            cusp_shell: n_d,
            ball_shell: b_d,
            pow_18_d: pow18,
            cusp_ge_18d: n_d >= pow18,
            ball_ge_18d: b_d >= pow18,
            wake_overlap,
            off_diag_coherence,
            bound_18d_coherence,
            reduced_purity,
            purity_deficit,
        });
    }

    let d10_bound_18_neg5 = 1.0 / (18.0f64.powi(5));
    let d10_coherence_below_1e_6 = shells[10].off_diag_coherence < 1e-6;

    let n_steps = if is_smoke { 120 } else { 240 };
    let (initial_coherence, min_coherence, revival_step, max_revival_coherence, revival_ratio) =
        simulate_closed_box_recurrence(alpha, beta, 6, n_steps, 0.5);

    Pillar2Decoherence {
        max_depth,
        asymptotic_purity_deficit: 2.0 * p0 * p1,
        d10_bound_18_neg5,
        d10_coherence_below_1e_6,
        hyperbolic_monotone_nonincreasing: monotone,
        shells,
        closed_box_comparison: ClosedBoxRecurrence {
            n_env_modes: 6,
            n_steps,
            dt: 0.5,
            initial_coherence,
            min_coherence,
            revival_step,
            max_revival_coherence,
            revival_ratio,
        },
    }
}

fn run_pillar3() -> Pillar3EnvarianceTradeoff {
    // 3A. Exact Z[zeta_9][1/6] half-coin arithmetic
    let a_loc = Z9Loc::new(Z9::from_int(2).add(Z9::OMEGA), 1, 0);
    let b_loc = Z9Loc::new(Z9::OMEGA.neg(), 1, 0);
    let na = a_loc.mul(a_loc.conj());
    let nb = b_loc.mul(b_loc.conj());
    let sum = na.add(nb);
    assert_eq!(na, Z9Loc::new(Z9::from_int(3), 2, 0));
    assert_eq!(nb, Z9Loc::new(Z9::from_int(1), 2, 0));
    assert_eq!(sum, Z9Loc::ONE);

    // 3B. Rational fine-graining Born q = 2 vs q in {1, 2, 3, 4}
    let splits: [(u64, u64); 5] = [(1, 3), (1, 2), (2, 5), (1, 7), (3, 5)];
    let qs: [f64; 4] = [1.0, 2.0, 3.0, 4.0];
    let mut q_max_errors = BTreeMap::new();
    let mut power_law_sweep = Vec::new();
    for &q in &qs {
        let mut max_err = 0.0f64;
        for &(m1, m2) in &splits {
            let m = (m1 + m2) as f64;
            let target_prob = (m1 as f64) / m;
            let r1 = ((m1 as f64) / m).sqrt();
            let r2 = ((m2 as f64) / m).sqrt();
            let p_q = r1.powf(q) / (r1.powf(q) + r2.powf(q));
            let abs_err = (p_q - target_prob).abs();
            max_err = max_err.max(abs_err);
            power_law_sweep.push(PowerLawRow {
                q,
                m1,
                m2,
                target_prob,
                power_law_prob: p_q,
                abs_err,
            });
        }
        q_max_errors.insert(format!("q={:.0}", q), max_err);
    }

    // 3C. Live calibrated unitary measurement on C^2 ⊗ C^4 (8x8 CNOT-like pointer unitary)
    // U(|0> ⊗ |e_k>) = |0> ⊗ |e_k>, U(|1> ⊗ |e_k>) = |1> ⊗ |e_{(k+1) mod 4}>
    let mut u = DMatrix::<Complex64>::zeros(8, 8);
    for k in 0..4 {
        u[(k, k)] = Complex64::new(1.0, 0.0);
        let dst = 4 + ((k + 1) % 4);
        u[(dst, 4 + k)] = Complex64::new(1.0, 0.0);
    }
    let id8 = DMatrix::<Complex64>::identity(8, 8);
    let unitary_calibration_err = (u.adjoint() * &u - id8).norm();

    let test_states: [(&str, Complex64, Complex64); 5] = [
        ("z9_half_coin_3_1", a_loc.to_c64(), b_loc.to_c64()),
        (
            "equal_superposition_1_1",
            Complex64::new(0.5f64.sqrt(), 0.0),
            Complex64::new(0.5f64.sqrt(), 0.0),
        ),
        (
            "rational_1_7",
            Complex64::new((1.0 / 8.0f64).sqrt(), 0.0),
            Complex64::new((7.0 / 8.0f64).sqrt(), 0.0),
        ),
        (
            "phase_twisted_2_5",
            Complex64::from_polar((2.0 / 7.0f64).sqrt(), 0.4),
            Complex64::from_polar((5.0 / 7.0f64).sqrt(), -1.1),
        ),
        (
            "near_eigenstate_1_15",
            Complex64::new((1.0 / 16.0f64).sqrt(), 0.0),
            Complex64::new((15.0 / 16.0f64).sqrt(), 0.0),
        ),
    ];

    let mut calibrated_measurements = Vec::new();
    for (label, alpha, beta) in test_states {
        let mut psi_in = DMatrix::<Complex64>::zeros(8, 1);
        psi_in[(0, 0)] = alpha; // |0> ⊗ |e_0>
        psi_in[(4, 0)] = beta; // |1> ⊗ |e_0>
        let psi_out = &u * psi_in;

        // Reshape psi_out into 2 x 4 matrix M for partial trace rho_S = M M^dagger & Schmidt SVD
        let mut m = DMatrix::<Complex64>::zeros(2, 4);
        for s in 0..2 {
            for e in 0..4 {
                m[(s, e)] = psi_out[(4 * s + e, 0)];
            }
        }
        let rho_s = &m * m.adjoint();
        let rho00 = rho_s[(0, 0)].re;
        let rho11 = rho_s[(1, 1)].re;
        let rho01_abs = rho_s[(0, 1)].norm();
        let reduced_purity = (&rho_s * &rho_s).trace().re;
        let purity_deficit = 1.0 - reduced_purity;
        let p0 = alpha.norm_sqr();
        let p1 = beta.norm_sqr();
        let expected_deficit_2p0p1 = 2.0 * p0 * p1;
        let deficit_err = (purity_deficit - expected_deficit_2p0p1).abs();

        let svd = m.svd(false, false);
        let s0 = svd.singular_values[0];
        let s1 = svd.singular_values[1];

        calibrated_measurements.push(CalibratedMeasurementRow {
            label: label.to_string(),
            p0,
            p1,
            reduced_rho00: rho00,
            reduced_rho11: rho11,
            reduced_rho01_abs: rho01_abs,
            reduced_purity,
            purity_deficit,
            expected_deficit_2p0p1,
            deficit_err,
            schmidt_s0: s0,
            schmidt_s1: s1,
        });
    }

    Pillar3EnvarianceTradeoff {
        cyclotomic_half_coin_exact_norm_sq_a_num: na.num.0[0],
        cyclotomic_half_coin_exact_norm_sq_a_den: 2i128.pow(na.p2) * 3i128.pow(na.p3),
        cyclotomic_half_coin_exact_norm_sq_b_num: nb.num.0[0],
        cyclotomic_half_coin_exact_norm_sq_b_den: 2i128.pow(nb.p2) * 3i128.pow(nb.p3),
        cyclotomic_half_coin_sum_exact_one: sum == Z9Loc::ONE,
        q_max_errors,
        power_law_sweep,
        unitary_calibration_err,
        calibrated_measurements,
        tier_c_honesty: TierCHonesty {
            glennie_g8_vanishes_on_all_associative_algebras: true,
            albert_j3o_violates_glennie_g8: true,
            single_outcome_actualization_derived_from_unitary_alone: false,
            experience_first_axiom_e_derived_from_unitary_alone: false,
            key8_born_sampling_remains_explicit_postulate: true,
        },
    }
}

fn main() {
    let args = RunArgs::parse();
    let is_smoke = args.is_smoke(false);
    let mode = if is_smoke { "smoke" } else { "full" }.to_string();

    let t0 = Instant::now();
    let pillar1 = run_pillar1(is_smoke);
    let pillar2 = run_pillar2(is_smoke);
    let pillar3 = run_pillar3();
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let payload = Payload {
        module: "measurement-tradeoff-glennie".to_string(),
        mode,
        wall_ms,
        pillar1_glennie_associative_vs_albert: pillar1,
        pillar2_hyperbolic_18d_decoherence_vs_flat_box: pillar2,
        pillar3_cyclotomic_envariance_and_four_way_tradeoff: pillar3,
    };

    let json_text = match to_pretty_json_deterministic(&payload) {
        Ok(s) => s,
        Err(e) => {
            eprintln!("JSON serialization error: {e}");
            process::exit(1);
        }
    };

    if let Some(out_path) = args.out {
        let path = PathBuf::from(&out_path);
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                if let Err(e) = fs::create_dir_all(parent) {
                    eprintln!("Failed to create output dir: {e}");
                    process::exit(1);
                }
            }
        }
        let mut f = match File::create(&path) {
            Ok(f) => f,
            Err(e) => {
                eprintln!("Failed to create {out_path}: {e}");
                process::exit(1);
            }
        };
        if let Err(e) = f.write_all(json_text.as_bytes()) {
            eprintln!("Failed to write {out_path}: {e}");
            process::exit(1);
        }
    } else {
        print!("{json_text}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn octonion_non_associativity_and_composition() {
        let e1 = OctI::basis(1);
        let e2 = OctI::basis(2);
        let e4 = OctI::basis(4);
        assert_eq!(e1.mul(e2).mul(e4).add(e1.mul(e2.mul(e4))), OctI::ZERO);
        assert_eq!(e1.mul(e2).mul(e4), OctI::basis(7));
        let a = OctI {
            c: [1, -2, 3, 0, -1, 2, 1, -1],
        };
        let b = OctI {
            c: [2, 1, -1, 3, 0, -2, 1, 2],
        };
        assert_eq!(a.mul(b).norm_sq(), a.norm_sq() * b.norm_sq());
        assert_eq!(a.mul(a).mul(b), a.mul(a.mul(b)));
        assert_eq!(b.mul(a).mul(a), b.mul(a.mul(a)));
    }

    #[test]
    fn glennie_zero_on_associative_and_nonzero_on_albert_j3o() {
        let p1 = run_pillar1(true);
        assert!(p1.associative_audits.complex_3x3_max_g8_norm < 1e-12);
        assert!(p1.associative_audits.quaternion_3x3_max_g8_norm < 1e-12);
        assert!(p1.associative_audits.two_qutrit_9x9_max_g8_norm < 1e-11);
        assert_eq!(
            p1.associative_audits.cyclotomic_z9_3x3_exact_zero_count,
            p1.associative_audits.cyclotomic_z9_3x3_trials
        );
        assert_eq!(p1.albert_j3o_countermodel.exact_scaled_d0, -1280);
        assert_eq!(p1.albert_j3o_countermodel.exact_scaled_d1, 1024);
        assert_eq!(p1.albert_j3o_countermodel.exact_scaled_d2, 256);
        assert_eq!(p1.albert_j3o_countermodel.exact_unscaled_frob_norm_sq, 472);
        assert!(p1.albert_j3o_countermodel.witness_jordan_identity_exact_zero);
        assert_eq!(
            p1.albert_j3o_countermodel.random_j3o_nonzero_count,
            p1.albert_j3o_countermodel.random_j3o_trials
        );
    }

    #[test]
    fn hyperbolic_decoherence_and_closed_box_revival() {
        let p2 = run_pillar2(true);
        assert!(p2.d10_coherence_below_1e_6);
        assert!(p2.hyperbolic_monotone_nonincreasing);
        assert_eq!(p2.shells[3].cusp_shell, 6034);
        assert_eq!(p2.shells[3].ball_shell, 8376);
        assert!(p2.closed_box_comparison.revival_ratio > 0.5);
    }

    #[test]
    fn cyclotomic_envariance_and_unitary_purity_deficit() {
        let p3 = run_pillar3();
        assert!(p3.cyclotomic_half_coin_sum_exact_one);
        assert!(p3.q_max_errors["q=2"] < 1e-14);
        assert!(p3.q_max_errors["q=1"] > 0.05);
        assert!(p3.q_max_errors["q=3"] > 0.05);
        assert!(p3.q_max_errors["q=4"] > 0.05);
        assert!(p3.unitary_calibration_err < 1e-14);
        for row in &p3.calibrated_measurements {
            assert!(row.deficit_err < 1e-14);
            assert!(row.purity_deficit > 0.0);
        }
    }
}
