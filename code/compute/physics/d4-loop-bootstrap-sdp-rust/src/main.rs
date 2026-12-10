#![forbid(unsafe_code)]
#![deny(warnings)]

// 4D D4 Makeenko-Migdal and Reflection-Positivity SDP Bootstrap
//
// Zero external dependencies. Deterministic BTreeMap ordering throughout.
// Implements:
//   Part 1: Exact D4 root geometry (24 roots, 8 triangles/link, 96 triangles incident/site,
//           32 unique triangles/site), exact W(F4) symmetry group (1,152 elements) vs B4 (384),
//           and exact non-backtracking closed Wilson-loop orbit enumeration on D4 (L <= 6) vs Z4.
//   Part 2: Exact D4 Schwinger-Dyson (Makeenko-Migdal) loop equations for SU(2), SU(3), SU(inf),
//           Osterwalder-Seiler site-hyperplane Reflection-Positivity Hankel matrices M_RP >= 0,
//           loop-space open-path Gram matrices, SU(2) Mandelstam identities, and Chebyshev moments.
//   Part 3: Pure-Rust infeasible primal-dual HRVW interior-point SDP solver across beta in [0.2, 6.0],
//           expanded L=4 SD + L<=6 comparison, D4 vs Z4 matched-basis comparison, and exact
//           arbitrary-precision rational LDL^T dual SDP certificate extractor & verifier.
//   Part 4: Live L=4 D4 SU(2) Kennedy-Pendleton heat-bath + over-relaxation Monte Carlo
//           (hot vs cold start parity), live SD residual check, and bracket-containment audit.

use std::cmp::Ordering;
use std::collections::{BTreeMap, BTreeSet};
use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::time::Instant;

// ================================================================================================
// SECTION 1: EXACT ARBITRARY-PRECISION RATIONAL ARITHMETIC (BigInt / BigRat)
// ================================================================================================

#[derive(Clone, Debug, PartialEq, Eq)]
struct BigUint {
    // Little-endian base 2^32 limbs, normalized (no trailing zero limbs).
    limbs: Vec<u32>,
}

impl BigUint {
    fn zero() -> Self {
        Self { limbs: Vec::new() }
    }

    fn one() -> Self {
        Self { limbs: vec![1] }
    }

    fn from_u128(mut v: u128) -> Self {
        let mut limbs = Vec::new();
        while v > 0 {
            limbs.push((v & 0xFFFF_FFFF) as u32);
            v >>= 32;
        }
        Self { limbs }
    }

    fn is_zero(&self) -> bool {
        self.limbs.is_empty()
    }

    fn normalize(&mut self) {
        while self.limbs.last() == Some(&0) {
            self.limbs.pop();
        }
    }

    fn cmp_mag(&self, other: &Self) -> Ordering {
        if self.limbs.len() != other.limbs.len() {
            return self.limbs.len().cmp(&other.limbs.len());
        }
        for (&a, &b) in self.limbs.iter().rev().zip(other.limbs.iter().rev()) {
            if a != b {
                return a.cmp(&b);
            }
        }
        Ordering::Equal
    }

    fn add(&self, other: &Self) -> Self {
        let n = self.limbs.len().max(other.limbs.len());
        let mut out = Vec::with_capacity(n + 1);
        let mut carry: u64 = 0;
        for i in 0..n {
            let a = *self.limbs.get(i).unwrap_or(&0) as u64;
            let b = *other.limbs.get(i).unwrap_or(&0) as u64;
            let s = a + b + carry;
            out.push((s & 0xFFFF_FFFF) as u32);
            carry = s >> 32;
        }
        if carry > 0 {
            out.push(carry as u32);
        }
        let mut r = Self { limbs: out };
        r.normalize();
        r
    }

    // Assumes self >= other
    fn sub(&self, other: &Self) -> Self {
        let mut out = Vec::with_capacity(self.limbs.len());
        let mut borrow: i64 = 0;
        for i in 0..self.limbs.len() {
            let a = self.limbs[i] as i64;
            let b = *other.limbs.get(i).unwrap_or(&0) as i64;
            let mut diff = a - b - borrow;
            if diff < 0 {
                diff += 1i64 << 32;
                borrow = 1;
            } else {
                borrow = 0;
            }
            out.push(diff as u32);
        }
        debug_assert_eq!(borrow, 0);
        let mut r = Self { limbs: out };
        r.normalize();
        r
    }

    fn mul(&self, other: &Self) -> Self {
        if self.is_zero() || other.is_zero() {
            return Self::zero();
        }
        let mut out = vec![0u32; self.limbs.len() + other.limbs.len()];
        for (i, &a) in self.limbs.iter().enumerate() {
            let mut carry: u64 = 0;
            let a64 = a as u64;
            for (j, &b) in other.limbs.iter().enumerate() {
                let prod = a64 * (b as u64) + (out[i + j] as u64) + carry;
                out[i + j] = (prod & 0xFFFF_FFFF) as u32;
                carry = prod >> 32;
            }
            let mut k = i + other.limbs.len();
            while carry > 0 {
                let s = (out[k] as u64) + carry;
                out[k] = (s & 0xFFFF_FFFF) as u32;
                carry = s >> 32;
                k += 1;
            }
        }
        let mut r = Self { limbs: out };
        r.normalize();
        r
    }

    fn bit_len(&self) -> usize {
        match self.limbs.last() {
            None => 0,
            Some(&top) => (self.limbs.len() - 1) * 32 + (32 - top.leading_zeros() as usize),
        }
    }

    fn get_bit(&self, bit: usize) -> bool {
        let limb = bit / 32;
        if limb >= self.limbs.len() {
            return false;
        }
        ((self.limbs[limb] >> (bit % 32)) & 1) != 0
    }

    fn set_bit(&mut self, bit: usize) {
        let limb = bit / 32;
        if limb >= self.limbs.len() {
            self.limbs.resize(limb + 1, 0);
        }
        self.limbs[limb] |= 1u32 << (bit % 32);
    }

    fn shl1_add_bit(&mut self, bit: bool) {
        let mut carry = if bit { 1u32 } else { 0u32 };
        for x in &mut self.limbs {
            let next = *x >> 31;
            *x = (*x << 1) | carry;
            carry = next;
        }
        if carry != 0 {
            self.limbs.push(carry);
        }
    }

    fn div_rem(&self, divisor: &Self) -> (Self, Self) {
        assert!(!divisor.is_zero(), "BigUint division by zero");
        if self.cmp_mag(divisor) == Ordering::Less {
            return (Self::zero(), self.clone());
        }
        let mut q = Self::zero();
        let mut r = Self::zero();
        for bit in (0..self.bit_len()).rev() {
            r.shl1_add_bit(self.get_bit(bit));
            if r.cmp_mag(divisor) != Ordering::Less {
                r = r.sub(divisor);
                q.set_bit(bit);
            }
        }
        q.normalize();
        r.normalize();
        (q, r)
    }

    fn gcd(mut a: Self, mut b: Self) -> Self {
        while !b.is_zero() {
            let (_, r) = a.div_rem(&b);
            a = b;
            b = r;
        }
        a
    }

    fn to_dec_string(&self) -> String {
        if self.is_zero() {
            return "0".to_string();
        }
        let mut tmp = self.clone();
        let base = Self::from_u128(1_000_000_000);
        let mut chunks = Vec::new();
        while !tmp.is_zero() {
            let (q, r) = tmp.div_rem(&base);
            let val = if r.limbs.is_empty() { 0u32 } else { r.limbs[0] };
            chunks.push(val);
            tmp = q;
        }
        let mut s = String::new();
        if let Some(&top) = chunks.last() {
            s.push_str(&top.to_string());
        }
        for &c in chunks.iter().rev().skip(1) {
            s.push_str(&format!("{c:09}"));
        }
        s
    }

    fn to_f64(&self) -> f64 {
        let mut acc = 0.0f64;
        for &limb in self.limbs.iter().rev() {
            acc = acc * 4294967296.0 + (limb as f64);
        }
        acc
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
struct BigRat {
    neg: bool,
    num: BigUint,
    den: BigUint, // always > 0, coprime to num
}

impl BigRat {
    fn zero() -> Self {
        Self {
            neg: false,
            num: BigUint::zero(),
            den: BigUint::one(),
        }
    }

    fn from_i128(n: i128, d: i128) -> Self {
        assert!(d != 0, "BigRat zero denominator");
        let neg = (n < 0) ^ (d < 0);
        let na = BigUint::from_u128(n.unsigned_abs());
        let da = BigUint::from_u128(d.unsigned_abs());
        Self::reduced(neg, na, da)
    }

    fn from_int(n: i128) -> Self {
        Self::from_i128(n, 1)
    }

    fn reduced(neg: bool, num: BigUint, den: BigUint) -> Self {
        assert!(!den.is_zero(), "BigRat zero denominator");
        if num.is_zero() {
            return Self::zero();
        }
        let g = BigUint::gcd(num.clone(), den.clone());
        let (rn, _) = num.div_rem(&g);
        let (rd, _) = den.div_rem(&g);
        Self {
            neg,
            num: rn,
            den: rd,
        }
    }

    fn is_zero(&self) -> bool {
        self.num.is_zero()
    }

    fn is_pos(&self) -> bool {
        !self.num.is_zero() && !self.neg
    }

    fn neg(&self) -> Self {
        if self.is_zero() {
            Self::zero()
        } else {
            Self {
                neg: !self.neg,
                num: self.num.clone(),
                den: self.den.clone(),
            }
        }
    }

    fn add(&self, other: &Self) -> Self {
        if self.is_zero() {
            return other.clone();
        }
        if other.is_zero() {
            return self.clone();
        }
        let a = self.num.mul(&other.den);
        let b = other.num.mul(&self.den);
        let den = self.den.mul(&other.den);
        if self.neg == other.neg {
            Self::reduced(self.neg, a.add(&b), den)
        } else {
            match a.cmp_mag(&b) {
                Ordering::Equal => Self::zero(),
                Ordering::Greater => Self::reduced(self.neg, a.sub(&b), den),
                Ordering::Less => Self::reduced(other.neg, b.sub(&a), den),
            }
        }
    }

    fn sub(&self, other: &Self) -> Self {
        self.add(&other.neg())
    }

    fn mul(&self, other: &Self) -> Self {
        if self.is_zero() || other.is_zero() {
            return Self::zero();
        }
        Self::reduced(
            self.neg ^ other.neg,
            self.num.mul(&other.num),
            self.den.mul(&other.den),
        )
    }

    fn div(&self, other: &Self) -> Self {
        assert!(!other.is_zero(), "BigRat division by zero");
        if self.is_zero() {
            return Self::zero();
        }
        Self::reduced(
            self.neg ^ other.neg,
            self.num.mul(&other.den),
            self.den.mul(&other.num),
        )
    }

    fn to_f64(&self) -> f64 {
        if self.is_zero() {
            return 0.0;
        }
        // Scale to prevent f64 overflow when limbs are large
        let b_num = self.num.bit_len() as i32;
        let b_den = self.den.bit_len() as i32;
        let shift = (b_num.max(b_den) - 900).max(0);
        let val = if shift == 0 {
            self.num.to_f64() / self.den.to_f64()
        } else {
            let scale = 2.0f64.powi(-shift);
            (self.num.to_f64() * scale) / (self.den.to_f64() * scale)
        };
        if self.neg { -val } else { val }
    }

    fn to_num_den_strings(&self) -> (String, String) {
        if self.is_zero() {
            return ("0".to_string(), "1".to_string());
        }
        let mut ns = String::new();
        if self.neg {
            ns.push('-');
        }
        ns.push_str(&self.num.to_dec_string());
        (ns, self.den.to_dec_string())
    }
}

/// Exact rational LDL^T verification for a symmetric matrix M:
/// checks M = L * diag(D) * L^T with L unit lower-triangular and every d_i > 0.
fn exact_rational_ldlt_verify(m: &[Vec<BigRat>]) -> Result<(Vec<Vec<BigRat>>, Vec<BigRat>), String> {
    let n = m.len();
    let mut l = vec![vec![BigRat::zero(); n]; n];
    let mut d = vec![BigRat::zero(); n];
    for i in 0..n {
        l[i][i] = BigRat::from_int(1);
    }
    for j in 0..n {
        let mut sum = m[j][j].clone();
        for k in 0..j {
            let term = l[j][k].mul(&l[j][k]).mul(&d[k]);
            sum = sum.sub(&term);
        }
        if !sum.is_pos() {
            return Err(format!("Non-positive pivot at index {j}: {}", sum.to_f64()));
        }
        d[j] = sum;
        for i in (j + 1)..n {
            let mut s = m[i][j].clone();
            for k in 0..j {
                let term = l[i][k].mul(&l[j][k]).mul(&d[k]);
                s = s.sub(&term);
            }
            l[i][j] = s.div(&d[j]);
        }
    }
    // Reconstruct L D L^T and assert exact equality with M
    for i in 0..n {
        for j in 0..n {
            let mut acc = BigRat::zero();
            for k in 0..=i.min(j) {
                acc = acc.add(&l[i][k].mul(&d[k]).mul(&l[j][k]));
            }
            if acc != m[i][j] {
                return Err(format!("Exact LDL^T mismatch at ({i},{j})"));
            }
        }
    }
    Ok((l, d))
}

// ================================================================================================
// SECTION 2: EXACT D4 ROOT SYSTEM, W(F4) vs B4 GROUPS, AND WILSON-LOOP ORBIT ENUMERATOR
// ================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    // 12 positive roots (indices 0..12)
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
    // 12 negative roots (indices 12..24), D4_ROOTS[d + 12] = -D4_ROOTS[d]
    [-1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, 0, -1],
    [-1, 0, 0, 1],
    [0, -1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, 0, -1],
    [0, -1, 0, 1],
    [0, 0, -1, -1],
    [0, 0, -1, 1],
];

const Z4_DIRS: [[i32; 4]; 8] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
    [-1, 0, 0, 0],
    [0, -1, 0, 0],
    [0, 0, -1, 0],
    [0, 0, 0, -1],
];

#[inline]
fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn find_d4_root(v: [i32; 4]) -> Option<usize> {
    D4_ROOTS.iter().position(|&r| r == v)
}

#[inline]
fn neg_d4_root(d: usize) -> usize {
    if d < 12 { d + 12 } else { d - 12 }
}

#[inline]
fn neg_z4_dir(d: usize) -> usize {
    if d < 4 { d + 4 } else { d - 4 }
}

/// 4x4 orthogonal matrix scaled by 2 (entries in {-2, -1, 0, 1, 2}, M^T M = 4 I).
type Mat4x2 = [[i8; 4]; 4];

fn mat_mul_2(a: &Mat4x2, b: &Mat4x2) -> Mat4x2 {
    let mut c = [[0i8; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s: i32 = 0;
            for k in 0..4 {
                s += (a[i][k] as i32) * (b[k][j] as i32);
            }
            debug_assert!(s % 2 == 0);
            c[i][j] = (s / 2) as i8;
        }
    }
    c
}

fn mat_apply_vec(m: &Mat4x2, v: [i32; 4]) -> [i32; 4] {
    let mut out = [0i32; 4];
    for i in 0..4 {
        let mut s = 0;
        for j in 0..4 {
            s += (m[i][j] as i32) * v[j];
        }
        debug_assert!(s % 2 == 0);
        out[i] = s / 2;
    }
    out
}

fn mat_is_orthogonal_2(m: &Mat4x2) -> bool {
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0i32;
            for k in 0..4 {
                s += (m[k][i] as i32) * (m[k][j] as i32);
            }
            let expected = if i == j { 4 } else { 0 };
            if s != expected {
                return false;
            }
        }
    }
    true
}

fn generate_b4_group() -> Vec<Mat4x2> {
    let perms: [[usize; 4]; 24] = [
        [0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1], [0, 3, 1, 2], [0, 3, 2, 1],
        [1, 0, 2, 3], [1, 0, 3, 2], [1, 2, 0, 3], [1, 2, 3, 0], [1, 3, 0, 2], [1, 3, 2, 0],
        [2, 0, 1, 3], [2, 0, 3, 1], [2, 1, 0, 3], [2, 1, 3, 0], [2, 3, 0, 1], [2, 3, 1, 0],
        [3, 0, 1, 2], [3, 0, 2, 1], [3, 1, 0, 2], [3, 1, 2, 0], [3, 2, 0, 1], [3, 2, 1, 0],
    ];
    let mut out = Vec::with_capacity(384);
    for p in &perms {
        for mask in 0..16u8 {
            let mut m = [[0i8; 4]; 4];
            for row in 0..4 {
                let sgn = if (mask & (1 << row)) != 0 { -2i8 } else { 2i8 };
                m[row][p[row]] = sgn;
            }
            out.push(m);
        }
    }
    out
}

fn generate_wf4_group() -> Vec<Mat4x2> {
    let b4 = generate_b4_group();
    let hadamard: Mat4x2 = [
        [1, 1, 1, 1],
        [1, 1, -1, -1],
        [1, -1, 1, -1],
        [1, -1, -1, 1],
    ];
    let mut set: BTreeSet<Mat4x2> = BTreeSet::new();
    let mut queue: Vec<Mat4x2> = Vec::new();
    for m in &b4 {
        if set.insert(*m) {
            queue.push(*m);
        }
    }
    if set.insert(hadamard) {
        queue.push(hadamard);
    }
    // Generators: B4 generators + Hadamard reflection
    let gens: Vec<Mat4x2> = vec![
        hadamard,
        // swap 0,1
        [[0, 2, 0, 0], [2, 0, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]],
        // 4-cycle
        [[0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2], [2, 0, 0, 0]],
        // flip sign 0
        [[-2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]],
    ];
    let mut head = 0;
    while head < queue.len() {
        let cur = queue[head];
        head += 1;
        for g in &gens {
            let prod = mat_mul_2(&cur, g);
            if set.insert(prod) {
                queue.push(prod);
            }
        }
    }
    assert_eq!(set.len(), 1152, "W(F4) must have exact order 1152");
    set.into_iter().collect()
}

struct RootSymmetryTable {
    wf4_root_perms: Vec<[u8; 24]>,
    b4_z4_perms: Vec<[u8; 8]>,
}

impl RootSymmetryTable {
    fn build() -> Self {
        let wf4 = generate_wf4_group();
        let mut wf4_root_perms = Vec::with_capacity(wf4.len());
        for m in &wf4 {
            assert!(mat_is_orthogonal_2(m), "W(F4) matrix must be orthogonal");
            let mut perm = [0u8; 24];
            let mut seen = [false; 24];
            for r in 0..24 {
                let img = mat_apply_vec(m, D4_ROOTS[r]);
                let idx = find_d4_root(img).expect("W(F4) must preserve D4 root system");
                assert!(!seen[idx], "W(F4) root action must be bijective");
                seen[idx] = true;
                perm[r] = idx as u8;
            }
            wf4_root_perms.push(perm);
        }

        let b4 = generate_b4_group();
        let mut b4_z4_perms = Vec::with_capacity(b4.len());
        for m in &b4 {
            let mut perm = [0u8; 8];
            for d in 0..8 {
                let img = mat_apply_vec(m, Z4_DIRS[d]);
                let idx = Z4_DIRS.iter().position(|&z| z == img).expect("B4 preserves Z4 dirs");
                perm[d] = idx as u8;
            }
            b4_z4_perms.push(perm);
        }

        Self {
            wf4_root_perms,
            b4_z4_perms,
        }
    }

    fn canonicalize_d4_loop(&self, loop_steps: &[u8], allow_reversal: bool) -> Vec<u8> {
        let reduced = reduce_d4_loop(loop_steps);
        if reduced.is_empty() {
            return reduced;
        }
        let n = reduced.len();
        let mut best: Option<Vec<u8>> = None;

        // Fix cyclic shifts and optional reversal first; then apply all g in W(F4)
        // Optimization: only test g in W(F4) that maps the first step to root 0!
        // Since W(F4) acts transitively on the 24 roots, stabilizer has size 1152/24 = 48.
        let mut cand_buf = vec![0u8; n];
        let mut rev_steps = vec![0u8; n];
        for i in 0..n {
            rev_steps[i] = neg_d4_root(reduced[n - 1 - i] as usize) as u8;
        }

        let orientations: [&[u8]; 2] = [&reduced, &rev_steps];
        let num_ori = if allow_reversal { 2 } else { 1 };
        for ori in 0..num_ori {
            let seq = orientations[ori];
            for shift in 0..n {
                let first = seq[shift] as usize;
                for perm in &self.wf4_root_perms {
                    if perm[first] != 0 {
                        continue;
                    }
                    for k in 0..n {
                        cand_buf[k] = perm[seq[(shift + k) % n] as usize];
                    }
                    match &best {
                        None => best = Some(cand_buf.clone()),
                        Some(b) => {
                            if cand_buf < *b {
                                best = Some(cand_buf.clone());
                            }
                        }
                    }
                }
            }
        }
        best.unwrap()
    }

    fn canonicalize_z4_loop(&self, loop_steps: &[u8], allow_reversal: bool) -> Vec<u8> {
        let reduced = reduce_z4_loop(loop_steps);
        if reduced.is_empty() {
            return reduced;
        }
        let n = reduced.len();
        let mut best: Option<Vec<u8>> = None;
        let mut cand_buf = vec![0u8; n];
        let mut rev_steps = vec![0u8; n];
        for i in 0..n {
            rev_steps[i] = neg_z4_dir(reduced[n - 1 - i] as usize) as u8;
        }
        let orientations: [&[u8]; 2] = [&reduced, &rev_steps];
        let num_ori = if allow_reversal { 2 } else { 1 };
        for ori in 0..num_ori {
            let seq = orientations[ori];
            for shift in 0..n {
                let first = seq[shift] as usize;
                for perm in &self.b4_z4_perms {
                    if perm[first] != 0 {
                        continue;
                    }
                    for k in 0..n {
                        cand_buf[k] = perm[seq[(shift + k) % n] as usize];
                    }
                    match &best {
                        None => best = Some(cand_buf.clone()),
                        Some(b) => {
                            if cand_buf < *b {
                                best = Some(cand_buf.clone());
                            }
                        }
                    }
                }
            }
        }
        best.unwrap()
    }
}

/// Cyclic backtracking cancellation on D4 loops.
fn reduce_d4_loop(steps: &[u8]) -> Vec<u8> {
    let mut stack: Vec<u8> = Vec::with_capacity(steps.len());
    for &s in steps {
        if let Some(&top) = stack.last() {
            if top as usize == neg_d4_root(s as usize) {
                stack.pop();
                continue;
            }
        }
        stack.push(s);
    }
    // Cyclic wrap-around cancellation
    let mut lo = 0usize;
    let mut hi = stack.len();
    while hi - lo >= 2 && stack[lo] as usize == neg_d4_root(stack[hi - 1] as usize) {
        lo += 1;
        hi -= 1;
    }
    stack[lo..hi].to_vec()
}

fn reduce_z4_loop(steps: &[u8]) -> Vec<u8> {
    let mut stack: Vec<u8> = Vec::with_capacity(steps.len());
    for &s in steps {
        if let Some(&top) = stack.last() {
            if top as usize == neg_z4_dir(s as usize) {
                stack.pop();
                continue;
            }
        }
        stack.push(s);
    }
    let mut lo = 0usize;
    let mut hi = stack.len();
    while hi - lo >= 2 && stack[lo] as usize == neg_z4_dir(stack[hi - 1] as usize) {
        lo += 1;
        hi -= 1;
    }
    stack[lo..hi].to_vec()
}

#[derive(Clone, Debug)]
struct LoopLengthStats {
    length: usize,
    raw_rooted_nb_loops: usize,
    oriented_orbits: usize,
    unoriented_orbits: usize,
    compression_ratio: f64,
    orbit_reps: Vec<Vec<u8>>,
}

/// Enumerate all non-backtracking closed D4 loops of exact length L (fixing first step = 0
/// and multiplying raw count by 24 since W(F4) is transitive on the 24 roots).
fn enumerate_d4_loops(sym: &RootSymmetryTable, length: usize) -> LoopLengthStats {
    let mut raw_from_root0 = 0usize;
    let mut oriented_set: BTreeSet<Vec<u8>> = BTreeSet::new();
    let mut unoriented_set: BTreeSet<Vec<u8>> = BTreeSet::new();

    fn dfs(
        sym: &RootSymmetryTable,
        target_len: usize,
        cur_pos: [i32; 4],
        path: &mut Vec<u8>,
        raw_count: &mut usize,
        ori_set: &mut BTreeSet<Vec<u8>>,
        unori_set: &mut BTreeSet<Vec<u8>>,
    ) {
        let rem = target_len - path.len();
        // L1 bound: each D4 root changes L1 norm by at most 2, and Linf by at most 1.
        let l1 = cur_pos[0].abs() + cur_pos[1].abs() + cur_pos[2].abs() + cur_pos[3].abs();
        let linf = cur_pos[0]
            .abs()
            .max(cur_pos[1].abs())
            .max(cur_pos[2].abs())
            .max(cur_pos[3].abs());
        if l1 > 2 * (rem as i32) || linf > (rem as i32) {
            return;
        }
        if rem == 1 {
            let needed = [-cur_pos[0], -cur_pos[1], -cur_pos[2], -cur_pos[3]];
            if let Some(d) = find_d4_root(needed) {
                let prev = *path.last().unwrap() as usize;
                let first = path[0] as usize;
                if d != neg_d4_root(prev) && d != neg_d4_root(first) {
                    path.push(d as u8);
                    *raw_count += 1;
                    ori_set.insert(sym.canonicalize_d4_loop(path, false));
                    unori_set.insert(sym.canonicalize_d4_loop(path, true));
                    path.pop();
                }
            }
            return;
        }
        let prev = *path.last().unwrap() as usize;
        let forb = neg_d4_root(prev);
        for d in 0..24usize {
            if d == forb {
                continue;
            }
            let r = D4_ROOTS[d];
            let next_pos = [
                cur_pos[0] + r[0],
                cur_pos[1] + r[1],
                cur_pos[2] + r[2],
                cur_pos[3] + r[3],
            ];
            path.push(d as u8);
            dfs(sym, target_len, next_pos, path, raw_count, ori_set, unori_set);
            path.pop();
        }
    }

    let mut path = vec![0u8];
    dfs(
        sym,
        length,
        D4_ROOTS[0],
        &mut path,
        &mut raw_from_root0,
        &mut oriented_set,
        &mut unoriented_set,
    );
    let raw_total = raw_from_root0 * 24;
    let unori = unoriented_set.len();
    LoopLengthStats {
        length,
        raw_rooted_nb_loops: raw_total,
        oriented_orbits: oriented_set.len(),
        unoriented_orbits: unori,
        compression_ratio: if unori > 0 {
            (raw_total as f64) / (unori as f64)
        } else {
            0.0
        },
        orbit_reps: unoriented_set.into_iter().collect(),
    }
}

fn enumerate_z4_loops(sym: &RootSymmetryTable, length: usize) -> LoopLengthStats {
    let mut raw_from_dir0 = 0usize;
    let mut oriented_set: BTreeSet<Vec<u8>> = BTreeSet::new();
    let mut unoriented_set: BTreeSet<Vec<u8>> = BTreeSet::new();

    fn dfs_z4(
        sym: &RootSymmetryTable,
        target_len: usize,
        cur_pos: [i32; 4],
        path: &mut Vec<u8>,
        raw_count: &mut usize,
        ori_set: &mut BTreeSet<Vec<u8>>,
        unori_set: &mut BTreeSet<Vec<u8>>,
    ) {
        let rem = target_len - path.len();
        let l1 = cur_pos[0].abs() + cur_pos[1].abs() + cur_pos[2].abs() + cur_pos[3].abs();
        if l1 > (rem as i32) {
            return;
        }
        if rem == 1 {
            let needed = [-cur_pos[0], -cur_pos[1], -cur_pos[2], -cur_pos[3]];
            if let Some(d) = Z4_DIRS.iter().position(|&z| z == needed) {
                let prev = *path.last().unwrap() as usize;
                let first = path[0] as usize;
                if d != neg_z4_dir(prev) && d != neg_z4_dir(first) {
                    path.push(d as u8);
                    *raw_count += 1;
                    ori_set.insert(sym.canonicalize_z4_loop(path, false));
                    unori_set.insert(sym.canonicalize_z4_loop(path, true));
                    path.pop();
                }
            }
            return;
        }
        let prev = *path.last().unwrap() as usize;
        let forb = neg_z4_dir(prev);
        for d in 0..8usize {
            if d == forb {
                continue;
            }
            let r = Z4_DIRS[d];
            let next_pos = [
                cur_pos[0] + r[0],
                cur_pos[1] + r[1],
                cur_pos[2] + r[2],
                cur_pos[3] + r[3],
            ];
            path.push(d as u8);
            dfs_z4(sym, target_len, next_pos, path, raw_count, ori_set, unori_set);
            path.pop();
        }
    }

    let mut path = vec![0u8];
    dfs_z4(
        sym,
        length,
        Z4_DIRS[0],
        &mut path,
        &mut raw_from_dir0,
        &mut oriented_set,
        &mut unoriented_set,
    );
    let raw_total = raw_from_dir0 * 8;
    let unori = unoriented_set.len();
    LoopLengthStats {
        length,
        raw_rooted_nb_loops: raw_total,
        oriented_orbits: oriented_set.len(),
        unoriented_orbits: unori,
        compression_ratio: if unori > 0 {
            (raw_total as f64) / (unori as f64)
        } else {
            0.0
        },
        orbit_reps: unoriented_set.into_iter().collect(),
    }
}

/// Exact D4 root incidence counts verified directly from the 24 roots.
#[derive(Clone, Debug)]
struct D4IncidenceAudit {
    num_roots: usize,
    undirected_links_per_site: usize,
    triangles_per_link: usize,
    unoriented_triangles_incident_per_site: usize,
    unique_triangles_per_site: usize,
    wf4_order: usize,
    b4_order: usize,
    symmetry_ratio: usize,
}

fn audit_d4_incidence() -> D4IncidenceAudit {
    let mut per_link_counts = Vec::new();
    for d in 0..24 {
        let mut cnt = 0usize;
        for e in 0..24 {
            if dot4(D4_ROOTS[d], D4_ROOTS[e]) == 1 {
                let diff = [
                    D4_ROOTS[e][0] - D4_ROOTS[d][0],
                    D4_ROOTS[e][1] - D4_ROOTS[d][1],
                    D4_ROOTS[e][2] - D4_ROOTS[d][2],
                    D4_ROOTS[e][3] - D4_ROOTS[d][3],
                ];
                assert!(find_d4_root(diff).is_some());
                cnt += 1;
            }
        }
        per_link_counts.push(cnt);
    }
    for &c in &per_link_counts {
        assert_eq!(c, 8, "Every D4 root must share exactly 8 equilateral triangles");
    }
    let triangles_per_link = per_link_counts[0];
    let unoriented_triangles_incident_per_site = (24 * triangles_per_link) / 2;
    let unique_triangles_per_site = unoriented_triangles_incident_per_site / 3;
    assert_eq!(unoriented_triangles_incident_per_site, 96);
    assert_eq!(unique_triangles_per_site, 32);
    D4IncidenceAudit {
        num_roots: 24,
        undirected_links_per_site: 12,
        triangles_per_link,
        unoriented_triangles_incident_per_site,
        unique_triangles_per_site,
        wf4_order: 1152,
        b4_order: 384,
        symmetry_ratio: 1152 / 384,
    }
}

/// Identify canonical D4 L=4 orbits by geometric signature (dot products of adjacent/opposite edges).
#[derive(Clone, Debug)]
struct D4CanonicalOrbits {
    tri: Vec<u8>,       // L=3 equilateral triangle
    w4_a: Vec<u8>,      // L=4 bent-1 (cube dist 1, v1.v2 = 1)
    w4_b: Vec<u8>,      // L=4 bent-2 (cube dist 2, v1.v2 = 0)
    w4_rhomb: Vec<u8>,  // L=4 planar 60-deg rhombus (cube dist 3, v1.v2 = -1)
    w4_sq: Vec<u8>,     // L=4 planar 90-deg square
    w6_p2: Vec<u8>,     // L=6 double-wound triangle P^2
    w6_a: Vec<u8>,      // L=6 P * P_j (cube dist 1)
    w6_b: Vec<u8>,      // L=6 P * P_j (cube dist 2)
    w6_rhomb: Vec<u8>,  // L=6 P * P_j (cube dist 3)
    w6_hex: Vec<u8>,    // L=6 planar regular hexagon (6 triangles)
}

fn identify_d4_canonical_orbits(sym: &RootSymmetryTable) -> D4CanonicalOrbits {
    // Link r0 = (1,1,0,0) (index 0)
    let r0 = D4_ROOTS[0];
    let mut apexes: Vec<usize> = Vec::new();
    for e in 0..24 {
        if dot4(r0, D4_ROOTS[e]) == 1 {
            apexes.push(e);
        }
    }
    assert_eq!(apexes.len(), 8);

    // Reference triangle P_0 using apex v0 = apexes[0] = (1,0,1,0)
    let v0 = apexes[0];
    let make_tri = |v: usize| -> Vec<u8> {
        let diff = [
            D4_ROOTS[v][0] - r0[0],
            D4_ROOTS[v][1] - r0[1],
            D4_ROOTS[v][2] - r0[2],
            D4_ROOTS[v][3] - r0[3],
        ];
        let d3 = find_d4_root(diff).unwrap() as u8;
        vec![0u8, d3, neg_d4_root(v) as u8]
    };
    let p0 = make_tri(v0);
    let tri = sym.canonicalize_d4_loop(&p0, true);

    let mut w4_a = Vec::new();
    let mut w4_b = Vec::new();
    let mut w4_rhomb = Vec::new();
    let mut w6_a = Vec::new();
    let mut w6_b = Vec::new();
    let mut w6_rhomb = Vec::new();
    let mut mult_a = 0usize;
    let mut mult_b = 0usize;
    let mut mult_r = 0usize;

    for &vj in &apexes {
        if vj == v0 {
            continue;
        }
        let pj = make_tri(vj);
        // P_0 P_j^dag -> cancel first edge 0: [p0[1], p0[2], vj, r0-vj]
        let pj_dag_tail = [vj as u8, neg_d4_root(pj[1] as usize) as u8];
        let mut l4 = vec![p0[1], p0[2], pj_dag_tail[0], pj_dag_tail[1]];
        l4 = sym.canonicalize_d4_loop(&l4, true);

        let mut l6 = p0.clone();
        l6.extend_from_slice(&pj);
        l6 = sym.canonicalize_d4_loop(&l6, true);

        let dp = dot4(D4_ROOTS[v0], D4_ROOTS[vj]);
        match dp {
            1 => {
                if w4_a.is_empty() {
                    w4_a = l4.clone();
                    w6_a = l6.clone();
                } else {
                    assert_eq!(w4_a, l4);
                    assert_eq!(w6_a, l6);
                }
                mult_a += 1;
            }
            0 => {
                if w4_b.is_empty() {
                    w4_b = l4.clone();
                    w6_b = l6.clone();
                } else {
                    assert_eq!(w4_b, l4);
                    assert_eq!(w6_b, l6);
                }
                mult_b += 1;
            }
            -1 => {
                if w4_rhomb.is_empty() {
                    w4_rhomb = l4.clone();
                    w6_rhomb = l6.clone();
                } else {
                    assert_eq!(w4_rhomb, l4);
                    assert_eq!(w6_rhomb, l6);
                }
                mult_r += 1;
            }
            _ => panic!("Unexpected D4 staple apex dot product {dp}"),
        }
    }
    assert_eq!((mult_a, mult_b, mult_r), (3, 3, 1));

    // Planar 90-degree square: r0=(1,1,0,0), r1=(1,-1,0,0), -r0, -r1
    let sq_raw = vec![0u8, 1u8, 12u8, 13u8];
    let w4_sq = sym.canonicalize_d4_loop(&sq_raw, true);

    // Double-wound triangle P^2
    let mut p2_raw = p0.clone();
    p2_raw.extend_from_slice(&p0);
    let w6_p2 = sym.canonicalize_d4_loop(&p2_raw, true);

    // Planar regular hexagon in the 60-deg plane spanned by r0=(1,1,0,0) and v0=(1,0,1,0):
    // steps: r0, v0 - r0, -v0? No, regular hexagon steps around the 6 vertices of an equilateral hex:
    // u1 = (1,1,0,0), u2 = (0,-1,1,0), u3 = (-1,0,1,0), u4 = (-1,-1,0,0), u5 = (0,1,-1,0), u6 = (1,0,-1,0)
    // Wait: check sum = 0 and adjacent dot = 1!
    // u1=(1,1,0,0), u2=(0,1,-1,0)? Wait: u1=(1,0,1,0), u2=(0,1,0,0)? No:
    // Take e1 = (1,1,0,0), e2 = (0,-1,1,0)? e1+e2=(1,0,1,0) (root!).
    // Hexagon: e1, e2-e1? Let's use 6 consecutive 60-degree steps:
    // s0 = (1,1,0,0), s1 = (0,-1,1,0)? dot(s0, s1) = -1 (120 deg turn, interior angle 60 -> triangle!).
    // For interior angle 120 deg (turn 60 deg), dot(s_k, s_{k+1}) = +1!
    // s0 = (1,1,0,0)
    // s1 = (1,0,1,0)  (dot = +1)
    // s2 = (0,-1,1,0) (dot(s1,s2)=+1, and s2 = s1 - s0!)
    // s3 = (-1,-1,0,0) = -s0 (dot(s2,s3)=+1)
    // s4 = (-1,0,-1,0) = -s1 (dot(s3,s4)=+1)
    // s5 = (0,1,-1,0) = -s2 (dot(s4,s5)=+1, dot(s5,s0)=+1!)
    let hex_vecs = [
        [1, 1, 0, 0],
        [1, 0, 1, 0],
        [0, -1, 1, 0],
        [-1, -1, 0, 0],
        [-1, 0, -1, 0],
        [0, 1, -1, 0],
    ];
    let hex_raw: Vec<u8> = hex_vecs
        .iter()
        .map(|&v| find_d4_root(v).unwrap() as u8)
        .collect();
    let w6_hex = sym.canonicalize_d4_loop(&hex_raw, true);

    D4CanonicalOrbits {
        tri,
        w4_a,
        w4_b,
        w4_rhomb,
        w4_sq,
        w6_p2,
        w6_a,
        w6_b,
        w6_rhomb,
        w6_hex,
    }
}

/// Generate the exact Schwinger-Dyson terms for a simple-link loop C (no repeated first link)
/// on D4: returns (plus_orbits, minus_orbits) where
///   C_F W(C) + (beta / (4N)) * (sum_{p in plus} W(p) - sum_{m in minus} W(m)) = 0  (for SU(2), SU(inf)).
fn generate_d4_sd_terms_for_simple_loop(
    sym: &RootSymmetryTable,
    loop_steps: &[u8],
) -> (BTreeMap<Vec<u8>, usize>, BTreeMap<Vec<u8>, usize>) {
    assert!(!loop_steps.is_empty());
    let r0_idx = loop_steps[0] as usize;
    let r0 = D4_ROOTS[r0_idx];
    let mut plus_map: BTreeMap<Vec<u8>, usize> = BTreeMap::new();
    let mut minus_map: BTreeMap<Vec<u8>, usize> = BTreeMap::new();

    for e in 0..24usize {
        if dot4(r0, D4_ROOTS[e]) != 1 {
            continue;
        }
        let diff = [
            D4_ROOTS[e][0] - r0[0],
            D4_ROOTS[e][1] - r0[1],
            D4_ROOTS[e][2] - r0[2],
            D4_ROOTS[e][3] - r0[3],
        ];
        let d3 = find_d4_root(diff).unwrap() as u8;
        let pj = [r0_idx as u8, d3, neg_d4_root(e) as u8];
        // C * P_j
        let mut c_plus = loop_steps.to_vec();
        c_plus.extend_from_slice(&pj);
        let canon_plus = sym.canonicalize_d4_loop(&c_plus, true);
        *plus_map.entry(canon_plus).or_insert(0) += 1;

        // C * P_j^dag = V * A_j^dag where V = loop_steps[1..], A_j^dag = [e, neg(d3)]
        let mut c_minus = loop_steps[1..].to_vec();
        c_minus.push(e as u8);
        c_minus.push(neg_d4_root(d3 as usize) as u8);
        let canon_minus = sym.canonicalize_d4_loop(&c_minus, true);
        *minus_map.entry(canon_minus).or_insert(0) += 1;
    }
    (plus_map, minus_map)
}

/// Generate exact Schwinger-Dyson terms for a simple-link loop C on 4D hypercubic Z4 (z_p = 6).
fn generate_z4_sd_terms_for_simple_loop(
    sym: &RootSymmetryTable,
    loop_steps: &[u8],
) -> (BTreeMap<Vec<u8>, usize>, BTreeMap<Vec<u8>, usize>) {
    assert!(!loop_steps.is_empty());
    let d0 = loop_steps[0] as usize;
    let axis0 = d0 % 4;
    let mut plus_map: BTreeMap<Vec<u8>, usize> = BTreeMap::new();
    let mut minus_map: BTreeMap<Vec<u8>, usize> = BTreeMap::new();

    // 6 orthogonal directions d_perp (3 axes * 2 signs) form the 6 squares sharing directed link d0
    for d_perp in 0..8usize {
        if d_perp % 4 == axis0 {
            continue;
        }
        // Square P_j starting with d0: [d0, d_perp, neg(d0), neg(d_perp)]
        let pj = [
            d0 as u8,
            d_perp as u8,
            neg_z4_dir(d0) as u8,
            neg_z4_dir(d_perp) as u8,
        ];
        let mut c_plus = loop_steps.to_vec();
        c_plus.extend_from_slice(&pj);
        *plus_map
            .entry(sym.canonicalize_z4_loop(&c_plus, true))
            .or_insert(0) += 1;

        // C * P_j^dag = V * A_j^dag where V = loop_steps[1..], A_j^dag = [d_perp, d0, neg(d_perp)]
        let mut c_minus = loop_steps[1..].to_vec();
        c_minus.push(d_perp as u8);
        c_minus.push(d0 as u8);
        c_minus.push(neg_z4_dir(d_perp) as u8);
        *minus_map
            .entry(sym.canonicalize_z4_loop(&c_minus, true))
            .or_insert(0) += 1;
    }
    (plus_map, minus_map)
}

// ================================================================================================
// SECTION 3: PURE-RUST INFEASIBLE PRIMAL-DUAL HRVW/KSH/M SDP SOLVER + EXACT RATIONAL CERTIFICATES
// ================================================================================================

/// Symmetric n x n matrix stored row-major.
#[derive(Clone, Debug)]
struct SymMat {
    n: usize,
    a: Vec<f64>,
}

impl SymMat {
    fn zeros(n: usize) -> Self {
        Self {
            n,
            a: vec![0.0; n * n],
        }
    }

    fn identity(n: usize) -> Self {
        let mut m = Self::zeros(n);
        for i in 0..n {
            m.a[i * n + i] = 1.0;
        }
        m
    }

    #[inline]
    fn get(&self, i: usize, j: usize) -> f64 {
        self.a[i * self.n + j]
    }

    #[inline]
    fn set(&mut self, i: usize, j: usize, v: f64) {
        self.a[i * self.n + j] = v;
        self.a[j * self.n + i] = v;
    }

    fn inner(&self, other: &Self) -> f64 {
        debug_assert_eq!(self.n, other.n);
        let mut s = 0.0;
        for k in 0..self.a.len() {
            s += self.a[k] * other.a[k];
        }
        s
    }

    fn cholesky(&self) -> Option<Vec<f64>> {
        let n = self.n;
        let mut l = vec![0.0; n * n];
        for i in 0..n {
            for j in 0..=i {
                let mut sum = self.get(i, j);
                for k in 0..j {
                    sum -= l[i * n + k] * l[j * n + k];
                }
                if i == j {
                    if sum <= 1e-15 || !sum.is_finite() {
                        return None;
                    }
                    l[i * n + j] = sum.sqrt();
                } else {
                    l[i * n + j] = sum / l[j * n + j];
                }
            }
        }
        Some(l)
    }

    fn is_pd(&self) -> bool {
        self.cholesky().is_some()
    }

    fn invert_pd(&self) -> Option<Self> {
        let n = self.n;
        let l = self.cholesky()?;
        let mut inv = vec![0.0; n * n];
        for col in 0..n {
            let mut y = vec![0.0; n];
            for i in 0..n {
                let mut s = if i == col { 1.0 } else { 0.0 };
                for k in 0..i {
                    s -= l[i * n + k] * y[k];
                }
                y[i] = s / l[i * n + i];
            }
            let mut x = vec![0.0; n];
            for i in (0..n).rev() {
                let mut s = y[i];
                for k in (i + 1)..n {
                    s -= l[k * n + i] * x[k];
                }
                x[i] = s / l[i * n + i];
            }
            for i in 0..n {
                inv[i * n + col] = x[i];
            }
        }
        // Symmetrize
        let mut out = Self::zeros(n);
        for i in 0..n {
            for j in i..n {
                let v = 0.5 * (inv[i * n + j] + inv[j * n + i]);
                out.set(i, j, v);
            }
        }
        Some(out)
    }

    /// Floating-point LDL^T factorization with optional diagonal lift for strict positivity.
    fn ldlt_with_lift(&self, min_pivot: f64) -> (Vec<Vec<f64>>, Vec<f64>) {
        let n = self.n;
        let mut lift = 0.0f64;
        loop {
            let mut m = self.clone();
            if lift > 0.0 {
                for i in 0..n {
                    m.a[i * n + i] += lift;
                }
            }
            let mut l = vec![vec![0.0; n]; n];
            let mut d = vec![0.0; n];
            let mut ok = true;
            for i in 0..n {
                l[i][i] = 1.0;
            }
            for j in 0..n {
                let mut s = m.get(j, j);
                for k in 0..j {
                    s -= l[j][k] * l[j][k] * d[k];
                }
                if s <= min_pivot || !s.is_finite() {
                    ok = false;
                    break;
                }
                d[j] = s;
                for i in (j + 1)..n {
                    let mut v = m.get(i, j);
                    for k in 0..j {
                        v -= l[i][k] * l[j][k] * d[k];
                    }
                    l[i][j] = v / d[j];
                }
            }
            if ok {
                return (l, d);
            }
            lift = if lift == 0.0 { 1e-7 } else { lift * 4.0 };
        }
    }
}

fn mat_mul_raw(n: usize, a: &[f64], b: &[f64]) -> Vec<f64> {
    let mut c = vec![0.0; n * n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i * n + k];
            if aik == 0.0 {
                continue;
            }
            for j in 0..n {
                c[i * n + j] += aik * b[k * n + j];
            }
        }
    }
    c
}

fn trace_abcd(n: usize, a: &[f64], b: &[f64], c: &[f64], d: &[f64]) -> f64 {
    let ab = mat_mul_raw(n, a, b);
    let cd = mat_mul_raw(n, c, d);
    let mut tr = 0.0;
    for i in 0..n {
        for k in 0..n {
            tr += ab[i * n + k] * cd[k * n + i];
        }
    }
    tr
}

/// Solve dense linear system M * x = rhs via partial-pivoted Gaussian elimination.
fn solve_linear_system(mut m: Vec<Vec<f64>>, mut rhs: Vec<f64>) -> Option<Vec<f64>> {
    let n = rhs.len();
    for col in 0..n {
        let mut piv = col;
        let mut best = m[col][col].abs();
        for row in (col + 1)..n {
            let v = m[row][col].abs();
            if v > best {
                best = v;
                piv = row;
            }
        }
        if best < 1e-14 || !best.is_finite() {
            return None;
        }
        if piv != col {
            m.swap(col, piv);
            rhs.swap(col, piv);
        }
        let diag = m[col][col];
        for row in (col + 1)..n {
            let f = m[row][col] / diag;
            if f == 0.0 {
                continue;
            }
            m[row][col] = 0.0;
            for j in (col + 1)..n {
                m[row][j] -= f * m[col][j];
            }
            rhs[row] -= f * rhs[col];
        }
    }
    let mut x = vec![0.0; n];
    for i in (0..n).rev() {
        let mut s = rhs[i];
        for j in (i + 1)..n {
            s -= m[i][j] * x[j];
        }
        x[i] = s / m[i][i];
        if !x[i].is_finite() {
            return None;
        }
    }
    Some(x)
}

/// Exact rational LMI block: F(x) = F_0 + sum_i x_i F_i >= 0.
#[derive(Clone, Debug)]
struct SdpBlock {
    name: String,
    dim: usize,
    f0_rat: Vec<Vec<BigRat>>,
    fi_rat: Vec<Vec<Vec<BigRat>>>, // indexed by [var_idx][row][col]
    f0: SymMat,
    fi: Vec<SymMat>,
}

impl SdpBlock {
    fn from_rational(
        name: &str,
        n_vars: usize,
        dim: usize,
        f0_rat: Vec<Vec<BigRat>>,
        fi_rat: Vec<Vec<Vec<BigRat>>>,
    ) -> Self {
        let mut f0 = SymMat::zeros(dim);
        for i in 0..dim {
            for j in 0..dim {
                f0.a[i * dim + j] = f0_rat[i][j].to_f64();
            }
        }
        let mut fi = Vec::with_capacity(n_vars);
        for v in 0..n_vars {
            let mut m = SymMat::zeros(dim);
            for i in 0..dim {
                for j in 0..dim {
                    m.a[i * dim + j] = fi_rat[v][i][j].to_f64();
                }
            }
            fi.push(m);
        }
        Self {
            name: name.to_string(),
            dim,
            f0_rat,
            fi_rat,
            f0,
            fi,
        }
    }

    fn eval(&self, x: &[f64]) -> SymMat {
        let mut out = self.f0.clone();
        for (v, &xv) in x.iter().enumerate() {
            if xv == 0.0 {
                continue;
            }
            for k in 0..out.a.len() {
                out.a[k] += xv * self.fi[v].a[k];
            }
        }
        out
    }
}

/// Standard primal-dual SDP instance:
///   Primal: min c^T x  s.t.  A x = b,  F_k(x) >= 0 (k = 0..blocks.len()),  |x_i| <= 1.
#[derive(Clone, Debug)]
struct SdpProblem {
    n_vars: usize,
    c: Vec<f64>,
    c_rat: Vec<BigRat>,
    a_eq: Vec<Vec<f64>>,
    b_eq: Vec<f64>,
    a_eq_rat: Vec<Vec<BigRat>>,
    b_eq_rat: Vec<BigRat>,
    blocks: Vec<SdpBlock>,
    /// Box bounds per variable [lo, hi] (for SU(2)/SU(inf) [-1, 1], for SU(3) [-1/2, 1]).
    box_lo: Vec<BigRat>,
    box_hi: Vec<BigRat>,
}

#[derive(Clone, Debug)]
struct SdpSolution {
    x: Vec<f64>,
    nu: Vec<f64>,
    y_blocks: Vec<SymMat>,
    primal_obj: f64,
    dual_obj: f64,
    primal_res: f64,
    dual_res: f64,
    gap: f64,
    iters: usize,
}

fn max_psd_step(cur: &SymMat, delta: &SymMat) -> f64 {
    // Check alpha = 1.0 first, else binary search on [0, 1]
    let check = |alpha: f64| -> bool {
        let mut cand = cur.clone();
        for k in 0..cand.a.len() {
            cand.a[k] += alpha * delta.a[k];
        }
        cand.is_pd()
    };
    if check(1.0) {
        return 1.0;
    }
    let mut lo = 0.0f64;
    let mut hi = 1.0f64;
    for _ in 0..32 {
        let mid = 0.5 * (lo + hi);
        if check(mid) {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    lo
}

fn solve_sdp_hrvw(prob: &SdpProblem, max_iters: usize) -> SdpSolution {
    let n = prob.n_vars;
    let m = prob.a_eq.len();

    // Append explicit 1x1 box blocks (box_hi - x_i >= 0 and x_i - box_lo >= 0) so the
    // IPM naturally enforces exact box bounds and keeps H strictly positive definite!
    let mut all_blocks: Vec<SdpBlock> = prob.blocks.clone();
    for i in 0..n {
        let mut fi_hi = vec![vec![vec![BigRat::zero()]]; n];
        fi_hi[i][0][0] = BigRat::from_int(-1);
        all_blocks.push(SdpBlock::from_rational(
            &format!("box_hi_{i}"),
            n,
            1,
            vec![vec![prob.box_hi[i].clone()]],
            fi_hi,
        ));
        let mut fi_lo = vec![vec![vec![BigRat::zero()]]; n];
        fi_lo[i][0][0] = BigRat::from_int(1);
        all_blocks.push(SdpBlock::from_rational(
            &format!("box_lo_{i}"),
            n,
            1,
            vec![vec![prob.box_lo[i].neg()]],
            fi_lo,
        ));
    }
    let n_blocks = all_blocks.len();
    let total_dim: usize = all_blocks.iter().map(|b| b.dim).sum();

    let mut x = vec![0.0f64; n];
    let mut nu = vec![0.0f64; m];
    let mut s_blocks: Vec<SymMat> = all_blocks.iter().map(|b| SymMat::identity(b.dim)).collect();
    let mut y_blocks: Vec<SymMat> = all_blocks.iter().map(|b| SymMat::identity(b.dim)).collect();

    let mut iters = 0usize;
    for iter in 0..max_iters {
        iters = iter + 1;

        // Compute residuals
        let mut r_p = vec![0.0f64; m];
        for r in 0..m {
            let mut ax = 0.0;
            for i in 0..n {
                ax += prob.a_eq[r][i] * x[i];
            }
            r_p[r] = prob.b_eq[r] - ax;
        }
        let mut r_d = vec![0.0f64; n];
        for i in 0..n {
            let mut at_nu = 0.0;
            for r in 0..m {
                at_nu += prob.a_eq[r][i] * nu[r];
            }
            let mut fy = 0.0;
            for k in 0..n_blocks {
                fy += all_blocks[k].fi[i].inner(&y_blocks[k]);
            }
            r_d[i] = prob.c[i] - at_nu - fy;
        }
        let mut r_s: Vec<SymMat> = Vec::with_capacity(n_blocks);
        let mut s_res_norm = 0.0f64;
        for k in 0..n_blocks {
            let fk = all_blocks[k].eval(&x);
            let mut diff = SymMat::zeros(all_blocks[k].dim);
            for idx in 0..diff.a.len() {
                let d = fk.a[idx] - s_blocks[k].a[idx];
                diff.a[idx] = d;
                s_res_norm = s_res_norm.max(d.abs());
            }
            r_s.push(diff);
        }

        let p_norm = r_p.iter().fold(0.0f64, |acc, v| acc.max(v.abs())).max(s_res_norm);
        let d_norm = r_d.iter().fold(0.0f64, |acc, v| acc.max(v.abs()));
        let mut comp = 0.0;
        for k in 0..n_blocks {
            comp += s_blocks[k].inner(&y_blocks[k]);
        }
        let mu_cur = comp / (total_dim as f64);

        if p_norm < 1e-10 && d_norm < 1e-10 && mu_cur < 1e-10 {
            break;
        }

        // Adaptive centering parameter
        let sigma = if p_norm > 1e-4 || d_norm > 1e-4 {
            0.35
        } else if mu_cur > 1e-6 {
            0.18
        } else {
            0.08
        };
        let mu = (sigma * mu_cur).max(1e-14);

        // Precompute S_k^{-1}
        let mut s_inv: Vec<SymMat> = Vec::with_capacity(n_blocks);
        for k in 0..n_blocks {
            match s_blocks[k].invert_pd() {
                Some(inv) => s_inv.push(inv),
                None => break,
            }
        }
        if s_inv.len() < n_blocks {
            break;
        }

        // Assemble HRVW Schur matrix H (n x n) and RHS
        let mut h = vec![vec![0.0f64; n]; n];
        let mut rhs_x = vec![0.0f64; n];
        for i in 0..n {
            rhs_x[i] = -r_d[i];
        }

        for k in 0..n_blocks {
            let dim = all_blocks[k].dim;
            let si = &s_inv[k].a;
            let yk = &y_blocks[k].a;

            // Precompute W_i = S_k^{-1} * F_{k,i} * Y_k for each active variable i
            let mut active: Vec<usize> = Vec::new();
            let mut w_list: Vec<Vec<f64>> = Vec::new();
            for i in 0..n {
                let fi = &all_blocks[k].fi[i].a;
                if fi.iter().all(|&v| v == 0.0) {
                    continue;
                }
                active.push(i);
                let sf = mat_mul_raw(dim, si, fi);
                let sfy = mat_mul_raw(dim, &sf, yk);
                w_list.push(sfy);
            }

            // mu * S_k^{-1} - Y_k and S_k^{-1} R_s Y_k
            let mut msy = vec![0.0; dim * dim];
            for idx in 0..(dim * dim) {
                msy[idx] = mu * si[idx] - yk[idx];
            }
            let sr = mat_mul_raw(dim, si, &r_s[k].a);
            let sry = mat_mul_raw(dim, &sr, yk);

            for (ai, &i) in active.iter().enumerate() {
                let fi = &all_blocks[k].fi[i].a;
                let mut t1 = 0.0;
                let mut t2 = 0.0;
                for idx in 0..(dim * dim) {
                    t1 += fi[idx] * msy[idx];
                    t2 += fi[idx] * sry[idx];
                }
                rhs_x[i] += t1 - t2;

                let wi = &w_list[ai];
                for aj in ai..active.len() {
                    let j = active[aj];
                    let fj = &all_blocks[k].fi[j].a;
                    let mut tr = 0.0;
                    for r in 0..dim {
                        for c_idx in 0..dim {
                            tr += wi[r * dim + c_idx] * fj[c_idx * dim + r];
                        }
                    }
                    h[i][j] += tr;
                    if i != j {
                        h[j][i] += tr;
                    }
                }
            }
        }

        // Tiny Tikhonov regularization for numerical robustness near optimum
        for i in 0..n {
            h[i][i] += 1e-13;
        }

        // KKT system:
        //   H * dx - A^T * dnu = rhs_x
        //   A * dx             = r_p
        let kkt_n = n + m;
        let mut kkt = vec![vec![0.0f64; kkt_n]; kkt_n];
        let mut kkt_rhs = vec![0.0f64; kkt_n];
        for i in 0..n {
            for j in 0..n {
                kkt[i][j] = h[i][j];
            }
            for r in 0..m {
                kkt[i][n + r] = -prob.a_eq[r][i];
                kkt[n + r][i] = prob.a_eq[r][i];
            }
            kkt_rhs[i] = rhs_x[i];
        }
        for r in 0..m {
            kkt[n + r][n + r] = -1e-13;
            kkt_rhs[n + r] = r_p[r];
        }

        let sol = match solve_linear_system(kkt, kkt_rhs) {
            Some(v) => v,
            None => break,
        };
        let dx = &sol[0..n];
        let dnu = &sol[n..(n + m)];

        let mut ds_blocks: Vec<SymMat> = Vec::with_capacity(n_blocks);
        let mut dy_blocks: Vec<SymMat> = Vec::with_capacity(n_blocks);
        for k in 0..n_blocks {
            let dim = all_blocks[k].dim;
            let mut ds = r_s[k].clone();
            for i in 0..n {
                if dx[i] == 0.0 {
                    continue;
                }
                for idx in 0..ds.a.len() {
                    ds.a[idx] += dx[i] * all_blocks[k].fi[i].a[idx];
                }
            }
            let sids = mat_mul_raw(dim, &s_inv[k].a, &ds.a);
            let sidsy = mat_mul_raw(dim, &sids, &y_blocks[k].a);
            let mut dy = SymMat::zeros(dim);
            for r in 0..dim {
                for c_idx in r..dim {
                    let sym_term = 0.5 * (sidsy[r * dim + c_idx] + sidsy[c_idx * dim + r]);
                    let val = mu * s_inv[k].get(r, c_idx) - y_blocks[k].get(r, c_idx) - sym_term;
                    dy.set(r, c_idx, val);
                }
            }
            ds_blocks.push(ds);
            dy_blocks.push(dy);
        }

        let mut alpha_p = 1.0f64;
        let mut alpha_d = 1.0f64;
        for k in 0..n_blocks {
            let ap = max_psd_step(&s_blocks[k], &ds_blocks[k]);
            let ad = max_psd_step(&y_blocks[k], &dy_blocks[k]);
            alpha_p = alpha_p.min(ap);
            alpha_d = alpha_d.min(ad);
        }
        let step_p = (0.98 * alpha_p).min(1.0);
        let step_d = (0.98 * alpha_d).min(1.0);
        if step_p < 1e-12 && step_d < 1e-12 {
            break;
        }

        for i in 0..n {
            x[i] += step_p * dx[i];
        }
        for r in 0..m {
            nu[r] += step_d * dnu[r];
        }
        for k in 0..n_blocks {
            for idx in 0..s_blocks[k].a.len() {
                s_blocks[k].a[idx] += step_p * ds_blocks[k].a[idx];
                y_blocks[k].a[idx] += step_d * dy_blocks[k].a[idx];
            }
        }
    }

    // Evaluate final primal/dual objectives and residuals
    let primal_obj: f64 = prob.c.iter().zip(x.iter()).map(|(a, b)| a * b).sum();
    let mut dual_obj: f64 = prob.b_eq.iter().zip(nu.iter()).map(|(a, b)| a * b).sum();
    for k in 0..n_blocks {
        dual_obj -= all_blocks[k].f0.inner(&y_blocks[k]);
    }
    let mut primal_res = 0.0f64;
    for r in 0..m {
        let mut ax = 0.0;
        for i in 0..n {
            ax += prob.a_eq[r][i] * x[i];
        }
        primal_res = primal_res.max((prob.b_eq[r] - ax).abs());
    }
    let mut dual_res = 0.0f64;
    for i in 0..n {
        let mut at_nu = 0.0;
        for r in 0..m {
            at_nu += prob.a_eq[r][i] * nu[r];
        }
        let mut fy = 0.0;
        for k in 0..n_blocks {
            fy += all_blocks[k].fi[i].inner(&y_blocks[k]);
        }
        dual_res = dual_res.max((prob.c[i] - at_nu - fy).abs());
    }
    let _ = trace_abcd;

    // Return only the user-defined block duals (box duals are re-derived cleanly by exact absorption)
    SdpSolution {
        x,
        nu,
        y_blocks: y_blocks[0..prob.blocks.len()].to_vec(),
        primal_obj,
        dual_obj,
        primal_res,
        dual_res,
        gap: (primal_obj - dual_obj).abs(),
        iters,
    }
}

/// Exact rational dual certificate for an SDP lower bound on c^T x.
#[derive(Clone, Debug)]
struct RationalDualCertificate {
    nu_num: Vec<i64>,
    nu_den: i64,
    l_scale: i64,
    d_scale: i64,
    block_names: Vec<String>,
    block_dims: Vec<usize>,
    /// Rounded lower-triangular factors L_k (strict lower entries scaled by l_scale, diag = l_scale)
    l_num: Vec<Vec<Vec<i64>>>,
    /// Rounded strictly positive diagonal pivots D_k (scaled by d_scale, all > 0)
    d_num: Vec<Vec<i64>>,
    /// Exact rational dual bound = num / den (guaranteed <= min c^T x unconditionally!)
    bound_rat: BigRat,
    bound_f64: f64,
    max_abs_unabsorbed_residual: f64,
    exact_ldlt_verified: bool,
    min_pivot_rat_f64: f64,
}

/// Extract an exact rational dual LDL^T certificate from a floating-point SDP solution.
///
/// For every PSD block k, computes Y_k = L_k D_k L_k^T, rounds L_k and D_k (> 0) to clean
/// small rationals (L_Q, D_Q), forms Y_{k,Q} = L_Q D_Q L_Q^T, verifies exact rational LDL^T
/// on Y_{k,Q}, computes exact rational residuals r_i = c_i - (A^T nu_Q)_i - sum_k <F_{k,i}, Y_{k,Q}>,
/// and absorbs r_i EXACTLY into the unconditional box bounds x_i in [box_lo_i, box_hi_i]:
///   r_i x_i >= min(r_i * box_lo_i, r_i * box_hi_i).
/// This yields a 100% rigorous, zero-gap-error exact rational lower bound on c^T x.
fn extract_exact_rational_dual_certificate(
    prob: &SdpProblem,
    sol: &SdpSolution,
    nu_scale: i64,
    l_scale: i64,
    d_scale: i64,
) -> RationalDualCertificate {
    let n = prob.n_vars;
    let m = prob.a_eq.len();
    let mut block_names = Vec::new();
    let mut block_dims = Vec::new();
    let mut l_num_all = Vec::new();
    let mut d_num_all = Vec::new();
    let mut y_rat_all: Vec<Vec<Vec<BigRat>>> = Vec::new();
    let mut min_pivot_rat_f64 = f64::INFINITY;
    let mut all_ldlt_ok = true;

    for (k, blk) in prob.blocks.iter().enumerate() {
        let dim = blk.dim;
        block_names.push(blk.name.clone());
        block_dims.push(dim);
        let (l_f, d_f) = sol.y_blocks[k].ldlt_with_lift(1e-6);

        let mut l_int = vec![vec![0i64; dim]; dim];
        let mut l_rat = vec![vec![BigRat::zero(); dim]; dim];
        for i in 0..dim {
            l_int[i][i] = l_scale;
            l_rat[i][i] = BigRat::from_int(1);
            for j in 0..i {
                let q = (l_f[i][j] * (l_scale as f64)).round() as i64;
                l_int[i][j] = q;
                l_rat[i][j] = BigRat::from_i128(q as i128, l_scale as i128);
            }
        }
        let mut d_int = vec![0i64; dim];
        let mut d_rat = vec![BigRat::zero(); dim];
        for i in 0..dim {
            let q = ((d_f[i] * (d_scale as f64)).round() as i64).max(1);
            d_int[i] = q;
            let r = BigRat::from_i128(q as i128, d_scale as i128);
            min_pivot_rat_f64 = min_pivot_rat_f64.min(r.to_f64());
            d_rat[i] = r;
        }

        // Construct Y_{k,Q} = L_Q D_Q L_Q^T exactly
        let mut y_rat = vec![vec![BigRat::zero(); dim]; dim];
        for i in 0..dim {
            for j in 0..dim {
                let mut acc = BigRat::zero();
                for p in 0..=i.min(j) {
                    acc = acc.add(&l_rat[i][p].mul(&d_rat[p]).mul(&l_rat[j][p]));
                }
                y_rat[i][j] = acc;
            }
        }

        // Independent exact rational LDL^T verification on Y_{k,Q}
        match exact_rational_ldlt_verify(&y_rat) {
            Ok((lv, dv)) => {
                assert_eq!(lv, l_rat);
                assert_eq!(dv, d_rat);
            }
            Err(_) => {
                all_ldlt_ok = false;
            }
        }

        l_num_all.push(l_int);
        d_num_all.push(d_int);
        y_rat_all.push(y_rat);
    }

    // Refine nu in float against the ALREADY-ROUNDED Y_{k,Q} so dual residuals along A^T vanish!
    let mut nu_refined = sol.nu.clone();
    if m > 0 {
        let mut target = vec![0.0f64; n];
        for i in 0..n {
            let mut fy = 0.0;
            for (k, blk) in prob.blocks.iter().enumerate() {
                for row in 0..blk.dim {
                    for col in 0..blk.dim {
                        if !blk.fi_rat[i][row][col].is_zero() {
                            fy += blk.fi_rat[i][row][col].to_f64() * y_rat_all[k][row][col].to_f64();
                        }
                    }
                }
            }
            target[i] = prob.c[i] - fy;
        }
        // Solve (A A^T) nu = A target (weighted by equality slack) — fallback to sol.nu if singular
        let mut aat = vec![vec![0.0f64; m]; m];
        let mut at_rhs = vec![0.0f64; m];
        for r1 in 0..m {
            for i in 0..n {
                at_rhs[r1] += prob.a_eq[r1][i] * target[i];
                for r2 in 0..m {
                    aat[r1][r2] += prob.a_eq[r1][i] * prob.a_eq[r2][i];
                }
            }
            aat[r1][r1] += 1e-12;
        }
        if let Some(nu_ls) = solve_linear_system(aat, at_rhs) {
            // Check whether nu_ls reduces L1 residual ||target - A^T nu||_1 vs sol.nu
            let l1_err = |v: &[f64]| -> f64 {
                (0..n)
                    .map(|i| {
                        let mut s = target[i];
                        for r in 0..m {
                            s -= prob.a_eq[r][i] * v[r];
                        }
                        s.abs()
                    })
                    .sum()
            };
            if l1_err(&nu_ls) < l1_err(&nu_refined) {
                nu_refined = nu_ls;
            }
        }
    }

    let nu_num: Vec<i64> = nu_refined
        .iter()
        .map(|&v| (v * (nu_scale as f64)).round() as i64)
        .collect();
    let nu_rat: Vec<BigRat> = nu_num
        .iter()
        .map(|&p| BigRat::from_i128(p as i128, nu_scale as i128))
        .collect();

    // Exact rational dual bound:
    //   b^T nu_Q - sum_k <F_{k,0}, Y_{k,Q}> + sum_i min(r_i * box_lo_i, r_i * box_hi_i)
    let mut bound = BigRat::zero();
    for r in 0..m {
        bound = bound.add(&prob.b_eq_rat[r].mul(&nu_rat[r]));
    }
    for (k, blk) in prob.blocks.iter().enumerate() {
        for i in 0..blk.dim {
            for j in 0..blk.dim {
                if !blk.f0_rat[i][j].is_zero() {
                    bound = bound.sub(&blk.f0_rat[i][j].mul(&y_rat_all[k][i][j]));
                }
            }
        }
    }

    let mut max_res = 0.0f64;
    for i in 0..n {
        let mut res = prob.c_rat[i].clone();
        for r in 0..m {
            if !prob.a_eq_rat[r][i].is_zero() {
                res = res.sub(&prob.a_eq_rat[r][i].mul(&nu_rat[r]));
            }
        }
        for (k, blk) in prob.blocks.iter().enumerate() {
            for row in 0..blk.dim {
                for col in 0..blk.dim {
                    if !blk.fi_rat[i][row][col].is_zero() {
                        res = res.sub(&blk.fi_rat[i][row][col].mul(&y_rat_all[k][row][col]));
                    }
                }
            }
        }
        max_res = max_res.max(res.to_f64().abs());
        // Exact box absorption: r_i * x_i >= min(r_i * box_lo_i, r_i * box_hi_i)
        let term = if res.is_pos() {
            res.mul(&prob.box_lo[i])
        } else {
            res.mul(&prob.box_hi[i])
        };
        bound = bound.add(&term);
    }

    let bound_f64 = bound.to_f64();
    RationalDualCertificate {
        nu_num,
        nu_den: nu_scale,
        l_scale,
        d_scale,
        block_names,
        block_dims,
        l_num: l_num_all,
        d_num: d_num_all,
        bound_rat: bound,
        bound_f64,
        max_abs_unabsorbed_residual: max_res,
        exact_ldlt_verified: all_ldlt_ok,
        min_pivot_rat_f64,
    }
}

// ================================================================================================
// SECTION 4: D4 & Z4 LOOP BOOTSTRAP SDP BUILDERS (SU(2), SU(inf), SU(3), EXPANDED L=4 SD)
// ================================================================================================

fn assert_sdp_converged(label: &str, sol: &SdpSolution, n_vars: usize) {
    assert!(
        sol.iters > 0
            && sol.x.len() == n_vars
            && sol.primal_res < 1e-5
            && sol.dual_res < 1e-5
            && sol.gap < 1e-4,
        "SDP failed convergence ({label}): iters={}, p_res={:.2e}, d_res={:.2e}, gap={:.2e}",
        sol.iters,
        sol.primal_res,
        sol.dual_res,
        sol.gap
    );
}

/// Extract a sparse active-block rational dual certificate (dropping inactive barrier-dust blocks
/// with max diagonal < active_thresh) for compact kernel verification in Lean 4.35.0.
fn extract_sparse_active_rational_dual_certificate(
    prob: &SdpProblem,
    sol: &SdpSolution,
    active_thresh: f64,
    nu_scale: i64,
    l_scale: i64,
    d_scale: i64,
) -> (Vec<usize>, RationalDualCertificate) {
    let mut active_indices = Vec::new();
    let mut sub_blocks = Vec::new();
    let mut sub_y = Vec::new();
    for (k, blk) in prob.blocks.iter().enumerate() {
        let mut max_diag = 0.0f64;
        for i in 0..blk.dim {
            max_diag = max_diag.max(sol.y_blocks[k].get(i, i).abs());
        }
        if max_diag >= active_thresh {
            active_indices.push(k);
            sub_blocks.push(blk.clone());
            sub_y.push(sol.y_blocks[k].clone());
        }
    }
    let sub_prob = SdpProblem {
        n_vars: prob.n_vars,
        c: prob.c.clone(),
        c_rat: prob.c_rat.clone(),
        a_eq: prob.a_eq.clone(),
        b_eq: prob.b_eq.clone(),
        a_eq_rat: prob.a_eq_rat.clone(),
        b_eq_rat: prob.b_eq_rat.clone(),
        blocks: sub_blocks,
        box_lo: prob.box_lo.clone(),
        box_hi: prob.box_hi.clone(),
    };
    let sub_sol = SdpSolution {
        x: sol.x.clone(),
        nu: sol.nu.clone(),
        y_blocks: sub_y,
        primal_obj: sol.primal_obj,
        dual_obj: sol.dual_obj,
        primal_res: sol.primal_res,
        dual_res: sol.dual_res,
        gap: sol.gap,
        iters: sol.iters,
    };
    let cert = extract_exact_rational_dual_certificate(&sub_prob, &sub_sol, nu_scale, l_scale, d_scale);
    (active_indices, cert)
}

/// Rigorous lower bound on the Z4 SU(2) free energy per square plaquette F_{Z4}(beta) = (1/|P|) ln Z(beta)
/// via Gibbs-Bogoliubov variational principle with i.i.d. link trial measure:
///   F_{Z4}(beta) >= beta * r(alpha)^4 - (2/3) * (alpha * r(alpha) - int_0^alpha r(s) ds),
/// since Z4 has 4 undirected links and 6 unoriented square plaquettes per site (4/6 = 2/3)
/// and each square plaquette has 4 independent links.
fn z4_su2_gibbs_bogoliubov_f_lower(beta: f64) -> (f64, f64) {
    let mut best_f = 0.0f64;
    let mut best_alpha = 0.0f64;
    let max_alpha = (6.0 * beta).max(4.0).min(80.0);
    let steps = 400usize;
    let da = max_alpha / (steps as f64);
    let mut left_riemann = 0.0f64;
    for k in 0..=steps {
        let alpha = (k as f64) * da;
        let r = bessel_i2_over_i1(alpha);
        if k > 0 {
            let kl_ub = alpha * r - left_riemann;
            let f_lb = beta * r * r * r * r - (2.0 / 3.0) * kl_ub;
            if f_lb > best_f {
                best_f = f_lb;
                best_alpha = alpha;
            }
        }
        left_riemann += da * r;
    }
    ((best_f - 1e-6).max(0.0), best_alpha)
}

/// Exact modified Bessel ratio r(x) = I_2(x) / I_1(x) via Gauss's continued fraction
///   I_2(x) / I_1(x) = 1 / (4/x + 1 / (6/x + 1 / (8/x + ...))).
/// Strictly positive, monotone increasing, overflow-free for all x > 0, accurate to < 1e-15.
fn bessel_i2_over_i1(x: f64) -> f64 {
    if x <= 0.0 {
        return 0.0;
    }
    let mut cf = 0.0f64;
    let terms = (64usize).max((4.0 * x) as usize + 40);
    for k in (2..=terms).rev() {
        let a = (2 * k) as f64 / x;
        cf = 1.0 / (a + cf);
    }
    cf
}

/// Exact single-link SU(2) heat-bath response f(z) = sqrt(z) * I_2(beta * sqrt(z)) / I_1(beta * sqrt(z))
/// and its exact derivative f'(z) = (beta / 2) * (1 - 2 r(x)/x - r(x)^2) where x = beta * sqrt(z).
/// Strictly concave on z in [0, infinity), with f(0) = 0 and f'(0) = beta / 4.
fn heatbath_f_and_df(beta: f64, z: f64) -> (f64, f64) {
    if z <= 0.0 {
        return (0.0, 0.25 * beta);
    }
    let s = z.sqrt();
    let x = beta * s;
    let r = bessel_i2_over_i1(x);
    let f = s * r;
    let df = 0.5 * beta * (1.0 - 2.0 * r / x - r * r);
    (f, df)
}

/// Rigorous lower bound on the D4 SU(2) free energy per triangular plaquette F(beta) = (1/|P|) ln Z(beta)
/// via Gibbs-Bogoliubov variational principle with i.i.d. link trial measure d nu(U) ~ exp(alpha cos theta) dU:
///   F(beta) >= beta * r(alpha)^3 - (3/8) * (alpha * r(alpha) - int_0^alpha r(s) ds),
/// where int_0^alpha r(s) ds is bounded rigorously from BELOW by its left Riemann sum (since r(s) = I_2(s)/I_1(s)
/// is strictly increasing on [0, infinity)), making the resulting F_var_safe(beta) an UNCONDITIONAL lower bound.
fn d4_su2_gibbs_bogoliubov_f_lower(beta: f64) -> (f64, f64) {
    let mut best_f = 0.0f64;
    let mut best_alpha = 0.0f64;
    let max_alpha = (6.0 * beta).max(4.0).min(80.0);
    let steps = 400usize;
    let da = max_alpha / (steps as f64);
    let mut left_riemann = 0.0f64;
    for k in 0..=steps {
        let alpha = (k as f64) * da;
        let r = bessel_i2_over_i1(alpha);
        if k > 0 {
            let kl_ub = alpha * r - left_riemann;
            let f_lb = beta * r * r * r - 0.375 * kl_ub;
            if f_lb > best_f {
                best_f = f_lb;
                best_alpha = alpha;
            }
        }
        left_riemann += da * r;
    }
    // Subtract tiny floating-point safety margin 1e-6 for unconditional rigor
    ((best_f - 1e-6).max(0.0), best_alpha)
}

fn empty_rat_mat(dim: usize) -> Vec<Vec<BigRat>> {
    vec![vec![BigRat::zero(); dim]; dim]
}

fn set_sym_rat(m: &mut [Vec<BigRat>], i: usize, j: usize, v: BigRat) {
    m[i][j] = v.clone();
    m[j][i] = v;
}

/// Build the exact Compact Certifiable D4 SU(2) Bootstrap SDP at coupling beta = beta_num / beta_den.
///
/// Variables (n = 13 exact W(F4) loop orbits / averages):
///   0: u_P       (L=3 equilateral triangle)
///   1: w4_a      (L=4 bent-1, cube dist 1, mult 3)
///   2: w4_b      (L=4 bent-2, cube dist 2, mult 3)
///   3: w4_rhomb  (L=4 planar 60-deg rhombus, cube dist 3, mult 1)
///   4: w4_sq     (L=4 planar 90-deg square)
///   5: w_p2      (L=6 double-wound triangle P^2)
///   6: w6_a      (L=6 P * P_j, cube dist 1, mult 3)
///   7: w6_b      (L=6 P * P_j, cube dist 2, mult 3)
///   8: w6_rhomb  (L=6 P * P_j, cube dist 3, mult 1)
///   9: w_p3      (L=9 triple-wound triangle P^3)
///  10: w_p4      (L=12 quadruple-wound triangle P^4)
///  11: s7        ((1/7) sum_{j=2}^8 W(P^2 P_j^dag))
///  12: s9        ((1/7) sum_{j=2}^8 W(P^2 P_j))
///
/// Every constraint is 100% exact for the 4D D4 SU(2) Wilson gauge measure at all beta > 0.
fn build_d4_su2_compact_sdp(
    beta_num: i128,
    beta_den: i128,
    obj_var: usize,
    maximize: bool,
) -> SdpProblem {
    let n = 13usize;
    let beta = BigRat::from_i128(beta_num, beta_den);
    let mut c_rat = vec![BigRat::zero(); n];
    c_rat[obj_var] = BigRat::from_int(if maximize { -1 } else { 1 });
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    // --- Exact Schwinger-Dyson Linear Equalities ---
    // Eq 0: SD(P): (3/4) u_P + (beta/8) * (w_p2 + 3 w6_a + 3 w6_b + w6_rhomb - 3 w4_a - 3 w4_b - w4_rhomb) = beta/8
    // Eq 1: SD(P^2): w_p2 + (beta/8) * (w_p3 + 7 s9 - u_P - 7 s7) = -1/2
    let b8 = beta.div(&BigRat::from_int(8));
    let mut eq0 = vec![BigRat::zero(); n];
    eq0[0] = BigRat::from_i128(3, 4);
    eq0[1] = b8.mul(&BigRat::from_int(-3));
    eq0[2] = b8.mul(&BigRat::from_int(-3));
    eq0[3] = b8.mul(&BigRat::from_int(-1));
    eq0[5] = b8.clone();
    eq0[6] = b8.mul(&BigRat::from_int(3));
    eq0[7] = b8.mul(&BigRat::from_int(3));
    eq0[8] = b8.clone();
    let rhs0 = b8.clone();

    let mut eq1 = vec![BigRat::zero(); n];
    eq1[0] = b8.mul(&BigRat::from_int(-1));
    eq1[5] = BigRat::from_int(1);
    eq1[9] = b8.clone();
    eq1[11] = b8.mul(&BigRat::from_int(-7));
    eq1[12] = b8.mul(&BigRat::from_int(7));
    let rhs1 = BigRat::from_i128(-1, 2);

    let a_eq_rat = vec![eq0, eq1];
    let b_eq_rat = vec![rhs0, rhs1];
    let a_eq: Vec<Vec<f64>> = a_eq_rat
        .iter()
        .map(|row| row.iter().map(|r| r.to_f64()).collect())
        .collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|r| r.to_f64()).collect();

    let mut blocks = Vec::new();

    // --- Block 0: M6 (6x6 closed-loop Gram matrix on {I, U_P, U_P^dag, U_P^2, S_+, S_-}) ---
    // Scaled by 49 so all rational denominators are small integers!
    // Actually keep exact rationals (1/7 and 1/49).
    {
        let dim = 6usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        // Diagonal constants: (0,0)=1, (1,1)=1, (2,2)=1, (3,3)=1, (4,4)=1/7 + (6/7) s4, (5,5)=1/7 + (6/7) s4
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_int(1));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_int(1));
        set_sym_rat(&mut f0, 4, 4, BigRat::from_i128(1, 7));
        set_sym_rat(&mut f0, 5, 5, BigRat::from_i128(1, 7));

        // u_P (var 0): (0,1), (0,2), (0,4), (0,5), (1,3)
        for &(r, c_idx) in &[(0, 1), (0, 2), (0, 4), (0, 5), (1, 3)] {
            set_sym_rat(&mut fi[0], r, c_idx, BigRat::from_int(1));
        }
        // w_p2 (var 5): (0,3)=1, (1,2)=1, (4,5)=1/7
        set_sym_rat(&mut fi[5], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[5], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[5], 4, 5, BigRat::from_i128(1, 7));
        // w_p3 (var 9): (2,3)=1
        set_sym_rat(&mut fi[9], 2, 3, BigRat::from_int(1));
        // s4 = (3 w4_a + 3 w4_b + w4_rhomb) / 7 appears in:
        //   (1,4), (2,5) with coeff 1
        //   (4,4), (5,5) with coeff 6/7
        for &(var, mult) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            let c1 = BigRat::from_i128(mult, 7);
            let c6 = BigRat::from_i128(6 * mult, 49);
            set_sym_rat(&mut fi[var], 1, 4, c1.clone());
            set_sym_rat(&mut fi[var], 2, 5, c1);
            set_sym_rat(&mut fi[var], 4, 4, c6.clone());
            set_sym_rat(&mut fi[var], 5, 5, c6);
        }
        // s6 = (3 w6_a + 3 w6_b + w6_rhomb) / 7 appears in:
        //   (1,5), (2,4) with coeff 1
        //   (4,5) with coeff 6/7
        for &(var, mult) in &[(6usize, 3i128), (7, 3), (8, 1)] {
            let c1 = BigRat::from_i128(mult, 7);
            let c6 = BigRat::from_i128(6 * mult, 49);
            set_sym_rat(&mut fi[var], 1, 5, c1.clone());
            set_sym_rat(&mut fi[var], 2, 4, c1);
            set_sym_rat(&mut fi[var], 4, 5, c6);
        }
        // s7 (var 11): (3,4)=1
        set_sym_rat(&mut fi[11], 3, 4, BigRat::from_int(1));
        // s9 (var 12): (3,5)=1
        set_sym_rat(&mut fi[12], 3, 5, BigRat::from_int(1));

        blocks.push(SdpBlock::from_rational("m6_closed_gram", n, dim, f0, fi));
    }

    // --- Block 1: M_RP^{(0, (0,1,1,0))} (4x4 symmetry-reduced Osterwalder-Seiler matrix RP) ---
    // Basis in x_0 >= 0 from 0 to y=(0,1,1,0):
    //   0: direct link gamma_0 in H_0
    //   1: spatial staple average (v1+v2)/2 in H_0 (v1=(0,1,0,1), v2=(0,1,0,-1))
    //   2: spatial staple average (v3+v4)/2 in H_0 (v3=(0,0,1,1), v4=(0,0,1,-1))
    //   3: upper half-space staple average (g+1 + g+2)/2 (apexes (1,1,0,0), (1,0,1,0))
    // Wait: keep g+1 and g+2 separate (dim 5) OR dim 4 + difference (w4_b - w4_rhomb >= 0)!
    // Keeping dim 3 on {gamma_0, g+1, g+2} AND dim 4 on {gamma_0, q_sp1, q_sp2, g+1, g+2} -> dim 5!
    // Let's use the exact 5x5 block {gamma_0, (v1+v2)/2, (v3+v4)/2, g+1, g+2}:
    //   (0,0)=1, (0,1)=u_P, (0,2)=u_P, (0,3)=u_P, (0,4)=u_P
    //   (1,1)=(1 + w4_b)/2, (1,2)=(w4_a + w4_rhomb)/2, (1,3)=w4_a, (1,4)=w4_b
    //   (2,2)=(1 + w4_b)/2, (2,3)=w4_b, (2,4)=w4_a
    //   (3,3)=w4_b, (3,4)=w4_rhomb, (4,4)=w4_b
    {
        let dim = 5usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 2));
        // u_P (var 0)
        for j in 1..5 {
            set_sym_rat(&mut fi[0], 0, j, BigRat::from_int(1));
        }
        // w4_a (var 1)
        set_sym_rat(&mut fi[1], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[1], 1, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 2, 4, BigRat::from_int(1));
        // w4_b (var 2)
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 1, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 2, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 3, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 4, 4, BigRat::from_int(1));
        // w4_rhomb (var 3)
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 3, 4, BigRat::from_int(1));

        blocks.push(SdpBlock::from_rational("m_rp_matrix_h0_r0", n, dim, f0, fi));
    }

    // --- Block 2: M_RP^{scalar} (3x3 exact Osterwalder-Seiler scalar RP Hankel matrix via Mandelstam) ---
    // Basis {1, W(P_+1), W(P_+2)}:
    //   [[1, u_P, u_P], [u_P, (w6_b + w4_b)/2, (w6_rhomb + w4_rhomb)/2], [u_P, (w6_rhomb + w4_rhomb)/2, (w6_b + w4_b)/2]]
    {
        let dim = 3usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[7], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[7], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[8], 1, 2, BigRat::from_i128(1, 2));
        blocks.push(SdpBlock::from_rational("m_rp_scalar_mandelstam", n, dim, f0, fi));
    }

    // --- Block 3: M_RP^{(0, (0,2,0,0))} (2x2 matrix RP linking w4_sq and w4_b) ---
    //   [[w4_sq, w4_b], [w4_b, (1 + w4_sq + 2 w4_b)/4]] >= 0
    {
        let dim = 2usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[4], 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[4], 1, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[2], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        blocks.push(SdpBlock::from_rational("m_rp_matrix_h0_square", n, dim, f0, fi));
    }

    // --- Block 4: SU(2) 1D Chebyshev Hamburger Moment Matrix (3x3) on t = W(P) in [-1, 1] ---
    // m0 = 1, m1 = u_P, m2 = (w_p2 + 1)/2, m3 = (w_p3 + 3 u_P)/4, m4 = (w_p4 + 4 w_p2 + 3)/8
    {
        let dim = 3usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 0, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(3, 8));
        // u_P (var 0)
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 1, 2, BigRat::from_i128(3, 4));
        // w_p2 (var 5)
        set_sym_rat(&mut fi[5], 0, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[5], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[5], 2, 2, BigRat::from_i128(1, 2));
        // w_p3 (var 9)
        set_sym_rat(&mut fi[9], 1, 2, BigRat::from_i128(1, 4));
        // w_p4 (var 10)
        set_sym_rat(&mut fi[10], 2, 2, BigRat::from_i128(1, 8));
        blocks.push(SdpBlock::from_rational("chebyshev_moment_3x3", n, dim, f0, fi));
    }

    // --- Block 5: SU(2) Chebyshev Localizing Matrix (2x2) for (1 - t^2) >= 0 ---
    // [[1 - m2, m1 - m3], [m1 - m3, m2 - m4]]
    //   1 - m2  = 1/2 - (1/2) w_p2
    //   m1 - m3 = (1/4) u_P - (1/4) w_p3
    //   m2 - m4 = 1/8 - (1/8) w_p4
    {
        let dim = 2usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 8));
        set_sym_rat(&mut fi[5], 0, 0, BigRat::from_i128(-1, 2));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[9], 0, 1, BigRat::from_i128(-1, 4));
        set_sym_rat(&mut fi[10], 1, 1, BigRat::from_i128(-1, 8));
        blocks.push(SdpBlock::from_rational("chebyshev_localizing_2x2", n, dim, f0, fi));
    }

    // --- Block 6: 3-Cube Irrep Positivity Diagonal Block (6x6 diagonal = 6 exact linear PSDs) ---
    // From L^{(0,r0)} (3 non-trivial cube irreps) + Mandelstam scalar Gram G (3 non-trivial cube irreps):
    //   L1 = 1 + w4_a - w4_b - w4_rhomb >= 0
    //   L2 = 1 - w4_a - w4_b + w4_rhomb >= 0
    //   L3 = 1 - 3 w4_a + 3 w4_b - w4_rhomb >= 0
    //   G1 = (1 + w_p2) + (w4_a + w6_a) - (w4_b + w6_b) - (w4_rhomb + w6_rhomb) >= 0
    //   G2 = (1 + w_p2) - (w4_a + w6_a) - (w4_b + w6_b) + (w4_rhomb + w6_rhomb) >= 0
    //   G3 = (1 + w_p2) - 3(w4_a + w6_a) + 3(w4_b + w6_b) - (w4_rhomb + w6_rhomb) >= 0
    {
        let coeffs: [([i128; 4], bool); 6] = [
            ([1, 1, -1, -1], false),
            ([1, -1, -1, 1], false),
            ([1, -3, 3, -1], false),
            ([1, 1, -1, -1], true),
            ([1, -1, -1, 1], true),
            ([1, -3, 3, -1], true),
        ];
        for (idx, (c4, with_mandelstam)) in coeffs.iter().enumerate() {
            let mut f0 = empty_rat_mat(1);
            let mut fi = vec![empty_rat_mat(1); n];
            f0[0][0] = BigRat::from_int(c4[0]);
            fi[1][0][0] = BigRat::from_int(c4[1]);
            fi[2][0][0] = BigRat::from_int(c4[2]);
            fi[3][0][0] = BigRat::from_int(c4[3]);
            if *with_mandelstam {
                fi[5][0][0] = BigRat::from_int(c4[0]);
                fi[6][0][0] = BigRat::from_int(c4[1]);
                fi[7][0][0] = BigRat::from_int(c4[2]);
                fi[8][0][0] = BigRat::from_int(c4[3]);
            }
            blocks.push(SdpBlock::from_rational(
                &format!("cube_irrep_{idx}"),
                n,
                1,
                f0,
                fi,
            ));
        }
    }

    // --- Block 7: Exact SU(2) Single-Link Heat-Bath Conditional-Expectation Bounds ---
    // From E[sum_{j=1}^8 W(P_j) | U_{\l}] = f(k_l^2) with k_l^2 in [0, 64], E[k_l^2] = 8 T_-:
    //   (a) Lower secant (since f(z)/z is strictly decreasing on (0, 64]):
    //       u_P >= c_hb(beta) * T_-,  c_hb(beta) = (1/8) * I_2(8 beta) / I_1(8 beta) (rounded down safely)
    //   (b) Upper concave tangents (since f''(z) < 0 on (0, infinity)):
    //       u_P <= a0_k + a1_k * T_-  at z0 in {0+, 2, 8, 24, 64} (rounded up safely; T_- >= 0)
    {
        let beta_f = beta.to_f64();
        let scale = 1_000_000i128;
        let c_hb_raw = bessel_i2_over_i1(8.0 * beta_f) / 8.0;
        let c_hb_num = ((c_hb_raw * (scale as f64)).floor() as i128 - 2).max(0);
        let c_hb_rat = BigRat::from_i128(c_hb_num, scale);
        // u_P - c_hb * (1 + 3 w4_a + 3 w4_b + w4_rhomb) >= 0
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = c_hb_rat.neg();
        fi[0][0][0] = BigRat::from_int(1);
        fi[1][0][0] = c_hb_rat.mul(&BigRat::from_int(-3));
        fi[2][0][0] = c_hb_rat.mul(&BigRat::from_int(-3));
        fi[3][0][0] = c_hb_rat.neg();
        blocks.push(SdpBlock::from_rational("hb_lower_secant", n, 1, f0, fi));

        // Exact z0 = 0+ tangent: (beta/4) * T_- - u_P >= 0 (100% exact rational!)
        {
            let b4 = beta.div(&BigRat::from_int(4));
            let mut f0_t = empty_rat_mat(1);
            let mut fi_t = vec![empty_rat_mat(1); n];
            f0_t[0][0] = b4.clone();
            fi_t[0][0][0] = BigRat::from_int(-1);
            fi_t[1][0][0] = b4.mul(&BigRat::from_int(3));
            fi_t[2][0][0] = b4.mul(&BigRat::from_int(3));
            fi_t[3][0][0] = b4;
            blocks.push(SdpBlock::from_rational("hb_upper_tan_zero", n, 1, f0_t, fi_t));
        }

        // Concave tangents at z0 in {2, 8, 24, 64}:
        //   8 u_P <= (f(z0) - z0 f'(z0)) + f'(z0) * 8 T_-
        //   => u_P <= a0 + a1 * T_- where a0 = (f(z0) - z0 f'(z0))/8 >= 0, a1 = f'(z0) >= 0
        for (ti, &z0) in [2.0f64, 8.0, 24.0, 64.0].iter().enumerate() {
            let (fz, dfz) = heatbath_f_and_df(beta_f, z0);
            let a0_f = ((fz - z0 * dfz) / 8.0).max(0.0);
            let a1_f = dfz.max(0.0);
            let a0_num = (a0_f * (scale as f64)).ceil() as i128 + 2;
            let a1_num = (a1_f * (scale as f64)).ceil() as i128 + 2;
            let a0 = BigRat::from_i128(a0_num, scale);
            let a1 = BigRat::from_i128(a1_num, scale);
            // (a0 + a1) + a1 * (3 w4_a + 3 w4_b + w4_rhomb) - u_P >= 0
            let mut f0_t = empty_rat_mat(1);
            let mut fi_t = vec![empty_rat_mat(1); n];
            f0_t[0][0] = a0.add(&a1);
            fi_t[0][0][0] = BigRat::from_int(-1);
            fi_t[1][0][0] = a1.mul(&BigRat::from_int(3));
            fi_t[2][0][0] = a1.mul(&BigRat::from_int(3));
            fi_t[3][0][0] = a1;
            blocks.push(SdpBlock::from_rational(
                &format!("hb_upper_tan_{}", ti + 1),
                n,
                1,
                f0_t,
                fi_t,
            ));
        }
    }

    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo: vec![BigRat::from_int(-1); n],
        box_hi: vec![BigRat::from_int(1); n],
    }
}

/// Build the Expanded D4 SU(2) Bootstrap SDP adding ALL three L=4 Schwinger-Dyson equations
/// (for w4_a, w4_b, w4_rhomb) + exact coupling to L=5 and L=7 variables via a 7x7 closed-loop
/// Gram matrix and 3-step open-path positivity!
///
/// Variables (n = 19):
///   0..12: identical to compact D4 SU(2) SDP
///   13: avg_l5_a  (average of the 6 non-triangle L=5 loops in SD(w4_a) minus side)
///   14: avg_l7_a  (average of the 8 L=7 loops in SD(w4_a) plus side)
///   15: avg_l5_b  (average of the 6 non-triangle L=5 loops in SD(w4_b) minus side)
///   16: avg_l7_b  (average of the 8 L=7 loops in SD(w4_b) plus side)
///   17: avg_l5_r  (average of the 7 non-triangle L=5 loops in SD(w4_rhomb) minus side)
///   18: avg_l7_r  (average of the 8 L=7 loops in SD(w4_rhomb) plus side)
///
/// Note: The exact multiplicities of triangles vs L=5 loops on the minus side of SD(w4_a),
/// SD(w4_b), SD(w4_rhomb) are computed directly from the exact D4 root geometry via
/// `generate_d4_sd_terms_for_simple_loop`!
fn build_d4_su2_expanded_sdp(
    beta_num: i128,
    beta_den: i128,
    tri_mult_a: i128,
    tri_mult_b: i128,
    tri_mult_r: i128,
    obj_var: usize,
    maximize: bool,
) -> SdpProblem {
    let base = build_d4_su2_compact_sdp(beta_num, beta_den, obj_var, maximize);
    let n_base = base.n_vars;
    let n = n_base + 6;
    let beta = BigRat::from_i128(beta_num, beta_den);
    let b8 = beta.div(&BigRat::from_int(8));

    let mut c_rat = vec![BigRat::zero(); n];
    for i in 0..n_base {
        c_rat[i] = base.c_rat[i].clone();
    }
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    let mut a_eq_rat: Vec<Vec<BigRat>> = base
        .a_eq_rat
        .iter()
        .map(|row| {
            let mut r = row.clone();
            r.resize(n, BigRat::zero());
            r
        })
        .collect();
    let mut b_eq_rat = base.b_eq_rat.clone();

    // Add exact SD(w4_a), SD(w4_b), SD(w4_rhomb):
    //   (3/4) w4_k + (beta/8) * (8 * avg_l7_k - tri_mult_k * u_P - (8 - tri_mult_k) * avg_l5_k) = 0
    let specs = [
        (1usize, tri_mult_a, 13usize, 14usize),
        (2usize, tri_mult_b, 15usize, 16usize),
        (3usize, tri_mult_r, 17usize, 18usize),
    ];
    for &(w4_idx, t_mult, l5_idx, l7_idx) in &specs {
        let mut eq = vec![BigRat::zero(); n];
        eq[w4_idx] = BigRat::from_i128(3, 4);
        eq[0] = b8.mul(&BigRat::from_int(-t_mult));
        eq[l5_idx] = b8.mul(&BigRat::from_int(-(8 - t_mult)));
        eq[l7_idx] = b8.mul(&BigRat::from_int(8));
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::zero());
    }

    let a_eq: Vec<Vec<f64>> = a_eq_rat
        .iter()
        .map(|row| row.iter().map(|r| r.to_f64()).collect())
        .collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|r| r.to_f64()).collect();

    // Extend base blocks to n variables
    let mut blocks: Vec<SdpBlock> = base
        .blocks
        .into_iter()
        .map(|blk| {
            let mut fi_rat = blk.fi_rat;
            fi_rat.resize(n, empty_rat_mat(blk.dim));
            SdpBlock::from_rational(&blk.name, n, blk.dim, blk.f0_rat, fi_rat)
        })
        .collect();

    // Exact 3x3 closed-loop Gram matrix for each L=4 loop C_k with the staple sum
    // S_all = (1/8) sum_{j=1}^8 U_{P_j} and S_all^dag on the varied link of C_k:
    //   Basis: { U_{C_k},  S_all,  S_all^dag }
    //   - (U_{C_k}, U_{C_k}) = 1
    //   - (S_all, S_all)     = (1/8) (1 + 3 w4_a + 3 w4_b + w4_rhomb)
    //   - (S_all, S_all^dag) = (1/8) (w_p2 + 3 w6_a + 3 w6_b + w6_rhomb)
    //   - (U_{C_k}, S_all)   = (1/8) (t_mult * u_P + (8 - t_mult) * avg_l5_k)
    //   - (U_{C_k}, S_all^dag) = avg_l7_k
    // Wait: check exact sign of (U_{C_k}, S_all):
    //   < (1/2) Tr(U_{C_k}^dag U_{P_j}) > = W(C_k^dag P_j) = W(C_k P_j^dag) (by orientation reversal!).
    //   < (1/2) Tr(U_{C_k}^dag U_{P_j}^dag) > = W(C_k^dag P_j^dag) = W(C_k P_j)!
    //   YES! Both inner products are 100% EXACT linear combinations of our variables!
    //   And include I as basis element 0 -> 4x4 exact Gram matrix {I, U_{C_k}, S_all, S_all^dag}!
    for &(w4_idx, t_mult, l5_idx, l7_idx) in &specs {
        let dim = 4usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 8));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_i128(1, 8));

        // (0,1) = w4_k
        set_sym_rat(&mut fi[w4_idx], 0, 1, BigRat::from_int(1));
        // (0,2) = u_P, (0,3) = u_P
        set_sym_rat(&mut fi[0], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 3, BigRat::from_int(1));
        // (1,2) = (t_mult/8) u_P + ((8 - t_mult)/8) avg_l5_k
        set_sym_rat(&mut fi[0], 1, 2, BigRat::from_i128(t_mult, 8));
        set_sym_rat(&mut fi[l5_idx], 1, 2, BigRat::from_i128(8 - t_mult, 8));
        // (1,3) = avg_l7_k
        set_sym_rat(&mut fi[l7_idx], 1, 3, BigRat::from_int(1));
        // (2,2) and (3,3) += (3 w4_a + 3 w4_b + w4_rhomb) / 8
        for &(v, mlt) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            set_sym_rat(&mut fi[v], 2, 2, BigRat::from_i128(mlt, 8));
            set_sym_rat(&mut fi[v], 3, 3, BigRat::from_i128(mlt, 8));
        }
        // (2,3) = (w_p2 + 3 w6_a + 3 w6_b + w6_rhomb) / 8
        set_sym_rat(&mut fi[5], 2, 3, BigRat::from_i128(1, 8));
        for &(v, mlt) in &[(6usize, 3i128), (7, 3), (8, 1)] {
            set_sym_rat(&mut fi[v], 2, 3, BigRat::from_i128(mlt, 8));
        }
        blocks.push(SdpBlock::from_rational(
            &format!("gram_l4_sd_{w4_idx}"),
            n,
            dim,
            f0,
            fi,
        ));
    }

    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo: vec![BigRat::from_int(-1); n],
        box_hi: vec![BigRat::from_int(1); n],
    }
}

/// Build the exact D4 Large-N (SU(inf)) Makeenko-Migdal Shor-SDP at 't Hooft coupling lambda
/// (parameterized by beta_eff = 1/lambda = beta_su2 / 4 so direct comparison is clear).
///
/// Exact large-N Makeenko-Migdal equations on D4:
///   (1/2) u_P + (1 / (4 lambda)) * [ (w_p2 + 3 w6_a + 3 w6_b + w6_rhomb) - (1 + 3 w4_a + 3 w4_b + w4_rhomb) ] = 0
///   (1/2) w_p2 + (1/2) q_pp + (1 / (4 lambda)) * [ (w_p3 + 7 s9) - (u_P + 7 s7) ] = 0
/// where q_pp = u_P^2 is Shor-relaxed via [[1, u_P], [u_P, q_pp]] >= 0 and McCormick 0 <= q_pp <= u_P.
fn build_d4_su_inf_sdp(
    inv_lambda_num: i128,
    inv_lambda_den: i128,
    maximize: bool,
) -> SdpProblem {
    let n = 12usize;
    // Vars: 0=u_P, 1=w4_a, 2=w4_b, 3=w4_rhomb, 4=w4_sq, 5=w_p2, 6=w6_a, 7=w6_b, 8=w6_rhomb,
    //       9=w_p3, 10=s7, 11=s9, wait -> add var 12 = q_pp!
    let n = n + 1;
    let k = BigRat::from_i128(inv_lambda_num, inv_lambda_den).div(&BigRat::from_int(4)); // 1/(4 lambda)
    let mut c_rat = vec![BigRat::zero(); n];
    c_rat[0] = BigRat::from_int(if maximize { -1 } else { 1 });
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    let mut eq0 = vec![BigRat::zero(); n];
    eq0[0] = BigRat::from_i128(1, 2);
    eq0[1] = k.mul(&BigRat::from_int(-3));
    eq0[2] = k.mul(&BigRat::from_int(-3));
    eq0[3] = k.mul(&BigRat::from_int(-1));
    eq0[5] = k.clone();
    eq0[6] = k.mul(&BigRat::from_int(3));
    eq0[7] = k.mul(&BigRat::from_int(3));
    eq0[8] = k.clone();
    let rhs0 = k.clone();

    let mut eq1 = vec![BigRat::zero(); n];
    eq1[0] = k.mul(&BigRat::from_int(-1));
    eq1[5] = BigRat::from_i128(1, 2);
    eq1[9] = k.clone();
    eq1[10] = k.mul(&BigRat::from_int(-7));
    eq1[11] = k.mul(&BigRat::from_int(7));
    eq1[12] = BigRat::from_i128(1, 2);
    let rhs1 = BigRat::zero();

    let a_eq_rat = vec![eq0, eq1];
    let b_eq_rat = vec![rhs0, rhs1];
    let a_eq: Vec<Vec<f64>> = a_eq_rat
        .iter()
        .map(|row| row.iter().map(|r| r.to_f64()).collect())
        .collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|r| r.to_f64()).collect();

    let mut blocks = Vec::new();
    // M6 closed-loop Gram matrix (holds unconditionally for all SU(N), including SU(inf)!)
    {
        let dim = 6usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_int(1));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_int(1));
        set_sym_rat(&mut f0, 4, 4, BigRat::from_i128(1, 7));
        set_sym_rat(&mut f0, 5, 5, BigRat::from_i128(1, 7));
        for &(r, c_idx) in &[(0, 1), (0, 2), (0, 4), (0, 5), (1, 3)] {
            set_sym_rat(&mut fi[0], r, c_idx, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[5], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[5], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[5], 4, 5, BigRat::from_i128(1, 7));
        set_sym_rat(&mut fi[9], 2, 3, BigRat::from_int(1));
        for &(var, mult) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            set_sym_rat(&mut fi[var], 1, 4, BigRat::from_i128(mult, 7));
            set_sym_rat(&mut fi[var], 2, 5, BigRat::from_i128(mult, 7));
            set_sym_rat(&mut fi[var], 4, 4, BigRat::from_i128(6 * mult, 49));
            set_sym_rat(&mut fi[var], 5, 5, BigRat::from_i128(6 * mult, 49));
        }
        for &(var, mult) in &[(6usize, 3i128), (7, 3), (8, 1)] {
            set_sym_rat(&mut fi[var], 1, 5, BigRat::from_i128(mult, 7));
            set_sym_rat(&mut fi[var], 2, 4, BigRat::from_i128(mult, 7));
            set_sym_rat(&mut fi[var], 4, 5, BigRat::from_i128(6 * mult, 49));
        }
        set_sym_rat(&mut fi[10], 3, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[11], 3, 5, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("m6_closed_gram_inf", n, dim, f0, fi));
    }
    // Matrix RP block M_RP^{(0, (0,1,1,0))} (holds unconditionally for all SU(N)!)
    {
        let dim = 5usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 2));
        for j in 1..5 {
            set_sym_rat(&mut fi[0], 0, j, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[1], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[1], 1, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 2, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 1, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 2, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 3, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 4, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 3, 4, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("m_rp_matrix_inf", n, dim, f0, fi));
    }
    // Shor relaxation [[1, u_P], [u_P, q_pp]] >= 0 + McCormick u_P - q_pp >= 0 (valid since u_P in [0,1])
    {
        let mut f0 = empty_rat_mat(2);
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[12], 1, 1, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("shor_q_pp", n, 2, f0, fi));

        // u_P - q_pp >= 0 (for u_P >= 0, u_P^2 <= u_P; we also have u_P >= 0 from M6 + SD)
        let f0_mc = empty_rat_mat(1);
        let mut fi_mc = vec![empty_rat_mat(1); n];
        fi_mc[0][0][0] = BigRat::from_int(1);
        fi_mc[12][0][0] = BigRat::from_int(-1);
        blocks.push(SdpBlock::from_rational("mccormick_q_le_u", n, 1, f0_mc, fi_mc));
    }
    // 3-cube irreps for L^{(0, r0)}
    for (idx, c4) in [[1i128, 1, -1, -1], [1, -1, -1, 1], [1, -3, 3, -1]].iter().enumerate() {
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = BigRat::from_int(c4[0]);
        fi[1][0][0] = BigRat::from_int(c4[1]);
        fi[2][0][0] = BigRat::from_int(c4[2]);
        fi[3][0][0] = BigRat::from_int(c4[3]);
        blocks.push(SdpBlock::from_rational(&format!("cube_inf_{idx}"), n, 1, f0, fi));
    }

    let mut box_lo = vec![BigRat::from_int(-1); n];
    box_lo[12] = BigRat::zero(); // q_pp = u_P^2 >= 0
    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo,
        box_hi: vec![BigRat::from_int(1); n],
    }
}

/// Build the exact D4 SU(3) Bootstrap SDP at coupling beta = beta_num / beta_den.
///
/// Exact SU(3) Schwinger-Dyson on P (with exact Cayley-Hamilton identity
/// Re(W(P)^2) = (1/3) Re W(P^2) + (2/3) Re W(P) and Hermitian moment var h_pp = <|W(P)|^2>):
///   (4/3) u_P + (beta / 12) * [ (2/3) w_p2 + h_pp - (2/3) u_P - 1
///                               + 7 (s6 - s4) - 7 d_disc ] = 0
/// where d_disc = (1/7) sum_{j=2}^8 <Re(W(P)(W(P_j) - W(P_j)^*))> = -2 <Im W(P) Im W(P_j)>.
/// Notice |Im W(U)| <= sqrt(3)/2 for U in SU(3), and even sharper:
///   <Im W(P)^2> = (1/2) (h_pp - (1/3) w_p2 - (2/3) u_P) >= 0,
/// and by Cauchy-Schwarz on the 8 staples sharing link l:
///   7 |d_disc| <= 14 <Im W(P)^2> = 7 (h_pp - (1/3) w_p2 - (2/3) u_P),
/// AND exact Hermitian PSD of the imaginary-part covariance matrix across the 8 staples gives:
///   -2 <Im W(P) Im W(P_j)> in [-2 <Im W(P)^2>, +2 <Im W(P)^2>]!
/// We include d_disc as an explicit variable bounded strictly by exact Cauchy-Schwarz
/// |d_disc| <= 2 <Im W(P)^2> = h_pp - (1/3) w_p2 - (2/3) u_P, plus the exact Hermitian
/// moment matrix [[1, u_P], [u_P, h_pp]] >= 0, plus exact M6 and M_RP^{(0, (0,1,1,0))}!
fn build_d4_su3_sdp(beta_num: i128, beta_den: i128, maximize: bool) -> SdpProblem {
    // Vars (n = 11):
    //   0: u_P, 1: w4_a, 2: w4_b, 3: w4_rhomb, 4: w_p2, 5: w6_a, 6: w6_b, 7: w6_rhomb,
    //   8: w_p3, 9: h_pp (<|W(P)|^2>), 10: d_disc (avg over j=2..8 of -2 <Im W(P) Im W(P_j)>)
    let n = 11usize;
    let beta = BigRat::from_i128(beta_num, beta_den);
    let b12 = beta.div(&BigRat::from_int(12));

    let mut c_rat = vec![BigRat::zero(); n];
    c_rat[0] = BigRat::from_int(if maximize { -1 } else { 1 });
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    // Eq 0: (4/3) u_P + (beta/12) * [ (2/3) w_p2 + h_pp - (2/3) u_P + 3 w6_a + 3 w6_b + w6_rhomb
    //                                 - 3 w4_a - 3 w4_b - w4_rhomb - 7 d_disc ] = beta/12
    let mut eq0 = vec![BigRat::zero(); n];
    eq0[0] = BigRat::from_i128(4, 3).sub(&b12.mul(&BigRat::from_i128(2, 3)));
    eq0[1] = b12.mul(&BigRat::from_int(-3));
    eq0[2] = b12.mul(&BigRat::from_int(-3));
    eq0[3] = b12.mul(&BigRat::from_int(-1));
    eq0[4] = b12.mul(&BigRat::from_i128(2, 3));
    eq0[5] = b12.mul(&BigRat::from_int(3));
    eq0[6] = b12.mul(&BigRat::from_int(3));
    eq0[7] = b12.clone();
    eq0[9] = b12.clone();
    eq0[10] = b12.mul(&BigRat::from_int(-7));
    let rhs0 = b12.clone();

    let a_eq_rat = vec![eq0];
    let b_eq_rat = vec![rhs0];
    let a_eq: Vec<Vec<f64>> = a_eq_rat
        .iter()
        .map(|row| row.iter().map(|r| r.to_f64()).collect())
        .collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|r| r.to_f64()).collect();

    let mut blocks = Vec::new();
    // 5x5 closed-loop Gram matrix on {I, U_P, U_P^dag, S_+, S_-}
    {
        let dim = 5usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_int(1));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_i128(1, 7));
        set_sym_rat(&mut f0, 4, 4, BigRat::from_i128(1, 7));
        for &(r, c_idx) in &[(0, 1), (0, 2), (0, 3), (0, 4)] {
            set_sym_rat(&mut fi[0], r, c_idx, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[4], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[4], 3, 4, BigRat::from_i128(1, 7));
        for &(var, mult) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            set_sym_rat(&mut fi[var], 1, 3, BigRat::from_i128(mult, 7));
            set_sym_rat(&mut fi[var], 2, 4, BigRat::from_i128(mult, 7));
            set_sym_rat(&mut fi[var], 3, 3, BigRat::from_i128(6 * mult, 49));
            set_sym_rat(&mut fi[var], 4, 4, BigRat::from_i128(6 * mult, 49));
        }
        for &(var, mult) in &[(5usize, 3i128), (6, 3), (7, 1)] {
            set_sym_rat(&mut fi[var], 1, 4, BigRat::from_i128(mult, 7));
            set_sym_rat(&mut fi[var], 2, 3, BigRat::from_i128(mult, 7));
            set_sym_rat(&mut fi[var], 3, 4, BigRat::from_i128(6 * mult, 49));
        }
        blocks.push(SdpBlock::from_rational("m5_closed_gram_su3", n, dim, f0, fi));
    }
    // Matrix RP block M_RP^{(0, (0,1,1,0))}
    {
        let dim = 5usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 2));
        for j in 1..5 {
            set_sym_rat(&mut fi[0], 0, j, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[1], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[1], 1, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 2, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 1, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 2, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 3, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 4, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 3, 4, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("m_rp_matrix_su3", n, dim, f0, fi));
    }
    // Hermitian moment [[1, u_P], [u_P, h_pp]] >= 0
    {
        let mut f0 = empty_rat_mat(2);
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[9], 1, 1, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("su3_hermitian_moment", n, 2, f0, fi));
    }
    // Exact Cayley-Hamilton variance positivity:
    //   2 <Im W(P)^2> = h_pp - (1/3) w_p2 - (2/3) u_P >= 0
    //   and 2 <Im W(P)^2> +/- d_disc >= 0
    for (name, sgn) in [
        ("su3_im_var_pos", 0i128),
        ("su3_disc_ub", -1i128),
        ("su3_disc_lb", 1i128),
    ] {
        let f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        fi[9][0][0] = BigRat::from_int(1);
        fi[4][0][0] = BigRat::from_i128(-1, 3);
        fi[0][0][0] = BigRat::from_i128(-2, 3);
        if sgn != 0 {
            fi[10][0][0] = BigRat::from_int(sgn);
        }
        blocks.push(SdpBlock::from_rational(name, n, 1, f0, fi));
    }

    // Exact SU(3) Re W(U) in [-1/2, 1], h_pp in [0, 1], d_disc in [-1, 1]
    let mut box_lo = vec![BigRat::from_i128(-1, 2); n];
    box_lo[9] = BigRat::zero();
    box_lo[10] = BigRat::from_int(-1);
    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo,
        box_hi: vec![BigRat::from_int(1); n],
    }
}

/// Build the matched-basis 4D Hypercubic Z4 SU(2) Bootstrap SDP (z_p = 6 square plaquettes/link)
/// for direct apples-to-apples comparison against D4!
///
/// On Z4, each link shares 6 square plaquettes: 1 is P itself, 1 is the coplanar opposite square
/// (forming a 1x2 planar rectangle w6_rect), and 4 are orthogonal bent squares (forming bent
/// L=6 loops w6_bent). The 6 staples form the vertices of a 3D octahedron (antipode mult 1,
/// orthogonal mult 4).
fn build_z4_su2_matched_sdp(beta_num: i128, beta_den: i128, maximize: bool) -> SdpProblem {
    // Vars (n = 10):
    //   0: u_P (L=4 square)
    //   1: w6_bent (L=6 bent, mult 4)
    //   2: w6_rect (L=6 1x2 rectangle, mult 1)
    //   3: w_p2 (L=8 P^2)
    //   4: w8_bent (L=8 P*P_j bent, mult 4)
    //   5: w8_rect (L=8 P*P_j coplanar, mult 1)
    //   6: w_p3 (L=12 P^3)
    //   7: w_p4 (L=16 P^4)
    //   8: s_minus_p2 ((1/5) sum_{j=2}^6 W(P^2 P_j^dag))
    //   9: s_plus_p2  ((1/5) sum_{j=2}^6 W(P^2 P_j))
    let n = 10usize;
    let beta = BigRat::from_i128(beta_num, beta_den);
    let b8 = beta.div(&BigRat::from_int(8));

    let mut c_rat = vec![BigRat::zero(); n];
    c_rat[0] = BigRat::from_int(if maximize { -1 } else { 1 });
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    // Eq 0: SD(P) on Z4 (z_p = 6):
    //   (3/4) u_P + (beta/8) * (w_p2 + 4 w8_bent + w8_rect - 4 w6_bent - w6_rect) = beta/8
    let mut eq0 = vec![BigRat::zero(); n];
    eq0[0] = BigRat::from_i128(3, 4);
    eq0[1] = b8.mul(&BigRat::from_int(-4));
    eq0[2] = b8.mul(&BigRat::from_int(-1));
    eq0[3] = b8.clone();
    eq0[4] = b8.mul(&BigRat::from_int(4));
    eq0[5] = b8.clone();
    let rhs0 = b8.clone();

    // Eq 1: SD(P^2) on Z4:
    //   w_p2 + (beta/8) * (w_p3 + 5 s_plus_p2 - u_P - 5 s_minus_p2) = -1/2
    let mut eq1 = vec![BigRat::zero(); n];
    eq1[0] = b8.mul(&BigRat::from_int(-1));
    eq1[3] = BigRat::from_int(1);
    eq1[6] = b8.clone();
    eq1[8] = b8.mul(&BigRat::from_int(-5));
    eq1[9] = b8.mul(&BigRat::from_int(5));
    let rhs1 = BigRat::from_i128(-1, 2);

    let a_eq_rat = vec![eq0, eq1];
    let b_eq_rat = vec![rhs0, rhs1];
    let a_eq: Vec<Vec<f64>> = a_eq_rat
        .iter()
        .map(|row| row.iter().map(|r| r.to_f64()).collect())
        .collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|r| r.to_f64()).collect();

    let mut blocks = Vec::new();
    // M6 closed-loop Gram on {I, U_P, U_P^dag, U_P^2, S_+, S_-} where S_+ = (1/5) sum_{j=2}^6 U_{P_j}
    // Check octahedron minus 1 vertex (5 vertices left):
    //   5 diag = 1; among 20 off-diag pairs:
    //   original 6-vertex octahedron has 6*4 = 24 bent pairs & 6*1 = 6 rect pairs.
    //   Removing vertex 1 removes 8 bent pairs & 2 rect pairs, leaving 16 bent & 4 rect = 4*(4 bent + 1 rect)!
    //   Exact ratio (4:1) again! So (S_+, S_+) = (1/25)(5 + 20 s_minus) = (1 + 4 s_minus) / 5!
    {
        let dim = 6usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_int(1));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_int(1));
        set_sym_rat(&mut f0, 4, 4, BigRat::from_i128(1, 5));
        set_sym_rat(&mut f0, 5, 5, BigRat::from_i128(1, 5));
        for &(r, c_idx) in &[(0, 1), (0, 2), (0, 4), (0, 5), (1, 3)] {
            set_sym_rat(&mut fi[0], r, c_idx, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[3], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[3], 4, 5, BigRat::from_i128(1, 5));
        set_sym_rat(&mut fi[6], 2, 3, BigRat::from_int(1));
        for &(var, mult) in &[(1usize, 4i128), (2, 1)] {
            set_sym_rat(&mut fi[var], 1, 4, BigRat::from_i128(mult, 5));
            set_sym_rat(&mut fi[var], 2, 5, BigRat::from_i128(mult, 5));
            set_sym_rat(&mut fi[var], 4, 4, BigRat::from_i128(4 * mult, 25));
            set_sym_rat(&mut fi[var], 5, 5, BigRat::from_i128(4 * mult, 25));
        }
        for &(var, mult) in &[(4usize, 4i128), (5, 1)] {
            set_sym_rat(&mut fi[var], 1, 5, BigRat::from_i128(mult, 5));
            set_sym_rat(&mut fi[var], 2, 4, BigRat::from_i128(mult, 5));
            set_sym_rat(&mut fi[var], 4, 5, BigRat::from_i128(4 * mult, 25));
        }
        set_sym_rat(&mut fi[8], 3, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[9], 3, 5, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("z4_m6_closed_gram", n, dim, f0, fi));
    }
    // Z4 site-hyperplane matrix RP on H_0 (spatial link + 1 upper temporal staple):
    //   [[1, u_P], [u_P, w6_rect]] >= 0 -> w6_rect >= u_P^2!
    //   Plus 4 spatial staples in H_0 -> 3x3 on {gamma_0, q_sp, gamma_+}:
    //     (0,0)=1, (0,1)=u_P, (0,2)=u_P
    //     (1,1)=(1 + w6_rect + 2 w6_bent)/4, (1,2)=w6_bent, (2,2)=w6_rect
    {
        let dim = 3usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[1], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("z4_m_rp_matrix", n, dim, f0, fi));
    }
    // Z4 scalar RP: [[1, u_P], [u_P, (w8_rect + w6_rect)/2]] >= 0
    {
        let dim = 2usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[5], 1, 1, BigRat::from_i128(1, 2));
        blocks.push(SdpBlock::from_rational("z4_m_rp_scalar", n, dim, f0, fi));
    }
    // Chebyshev 3x3 + 2x2
    {
        let dim = 3usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 0, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(3, 8));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 1, 2, BigRat::from_i128(3, 4));
        set_sym_rat(&mut fi[3], 0, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[6], 1, 2, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[7], 2, 2, BigRat::from_i128(1, 8));
        blocks.push(SdpBlock::from_rational("z4_chebyshev_3x3", n, dim, f0, fi));
    }
    {
        let dim = 2usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 8));
        set_sym_rat(&mut fi[3], 0, 0, BigRat::from_i128(-1, 2));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[6], 0, 1, BigRat::from_i128(-1, 4));
        set_sym_rat(&mut fi[7], 1, 1, BigRat::from_i128(-1, 8));
        blocks.push(SdpBlock::from_rational("z4_chebyshev_loc_2x2", n, dim, f0, fi));
    }
    // Octahedron irreps: 1 - w6_rect >= 0 (trivial) and 1 + w6_rect - 2 w6_bent >= 0
    for (name, with_m) in [("z4_oct_l", false), ("z4_oct_g", true)] {
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = BigRat::from_int(1);
        fi[2][0][0] = BigRat::from_int(1);
        fi[1][0][0] = BigRat::from_int(-2);
        if with_m {
            fi[3][0][0] = BigRat::from_int(1);
            fi[5][0][0] = BigRat::from_int(1);
            fi[4][0][0] = BigRat::from_int(-2);
        }
        blocks.push(SdpBlock::from_rational(name, n, 1, f0, fi));
    }

    // Z4 matched single-link heat-bath conditional-expectation bounds (z_p = 6, k_l^2 in [0, 36]):
    //   u_P >= c_hb_z4(beta) * T_-,  T_- = 1 + 4 w6_bent + w6_rect
    //   u_P <= a0 + a1 * T_-         at z0 in {0+, 2, 8, 18, 36}
    {
        let beta_f = beta.to_f64();
        let scale = 1_000_000i128;
        let c_hb_raw = bessel_i2_over_i1(6.0 * beta_f) / 6.0;
        let c_hb_num = ((c_hb_raw * (scale as f64)).floor() as i128 - 2).max(0);
        let c_hb_rat = BigRat::from_i128(c_hb_num, scale);
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = c_hb_rat.neg();
        fi[0][0][0] = BigRat::from_int(1);
        fi[1][0][0] = c_hb_rat.mul(&BigRat::from_int(-4));
        fi[2][0][0] = c_hb_rat.neg();
        blocks.push(SdpBlock::from_rational("z4_hb_lower_secant", n, 1, f0, fi));

        let b4 = beta.div(&BigRat::from_int(4));
        let mut f0_0 = empty_rat_mat(1);
        let mut fi_0 = vec![empty_rat_mat(1); n];
        f0_0[0][0] = b4.clone();
        fi_0[0][0][0] = BigRat::from_int(-1);
        fi_0[1][0][0] = b4.mul(&BigRat::from_int(4));
        fi_0[2][0][0] = b4;
        blocks.push(SdpBlock::from_rational("z4_hb_upper_tan_zero", n, 1, f0_0, fi_0));

        for (ti, &z0) in [2.0f64, 8.0, 18.0, 36.0].iter().enumerate() {
            let (fz, dfz) = heatbath_f_and_df(beta_f, z0);
            let a0_f = ((fz - z0 * dfz) / 6.0).max(0.0);
            let a1_f = dfz.max(0.0);
            let a0 = BigRat::from_i128((a0_f * (scale as f64)).ceil() as i128 + 2, scale);
            let a1 = BigRat::from_i128((a1_f * (scale as f64)).ceil() as i128 + 2, scale);
            let mut f0_t = empty_rat_mat(1);
            let mut fi_t = vec![empty_rat_mat(1); n];
            f0_t[0][0] = a0.add(&a1);
            fi_t[0][0][0] = BigRat::from_int(-1);
            fi_t[1][0][0] = a1.mul(&BigRat::from_int(4));
            fi_t[2][0][0] = a1;
            blocks.push(SdpBlock::from_rational(&format!("z4_hb_upper_tan_{}", ti + 1), n, 1, f0_t, fi_t));
        }
    }

    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo: vec![BigRat::from_int(-1); n],
        box_hi: vec![BigRat::from_int(1); n],
    }
}

/// Build the Expanded 4D Hypercubic Z4 SU(2) Bootstrap SDP matching D4's full machinery:
/// adds BOTH L=6 Schwinger-Dyson equations (w6_bent and w6_rect) plus exact 4x4 closed-loop
/// Gram matrices {I, U_{C_6}, S_all, S_all^dag} (where S_all = (1/6) sum_{j=1}^6 U_{P_j}).
///
/// Variables (n = 14):
///   0..9: identical to build_z4_su2_matched_sdp
///  10: avg_l8_bent  (average of the 6 - plaq_mult_bent non-plaquette L=8 loops in SD(w6_bent) minus side)
///  11: avg_l10_bent (average of the 6 L=10 loops in SD(w6_bent) plus side)
///  12: avg_l8_rect  (average of the 6 - plaq_mult_rect non-plaquette L=8 loops in SD(w6_rect) minus side)
///  13: avg_l10_rect (average of the 6 L=10 loops in SD(w6_rect) plus side)
fn build_z4_su2_expanded_sdp(
    beta_num: i128,
    beta_den: i128,
    plaq_mult_bent: i128,
    plaq_mult_rect: i128,
    maximize: bool,
) -> SdpProblem {
    let base = build_z4_su2_matched_sdp(beta_num, beta_den, maximize);
    let n_base = base.n_vars;
    let n = n_base + 4;
    let beta = BigRat::from_i128(beta_num, beta_den);
    let b8 = beta.div(&BigRat::from_int(8));

    let mut c_rat = vec![BigRat::zero(); n];
    for i in 0..n_base {
        c_rat[i] = base.c_rat[i].clone();
    }
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    let mut a_eq_rat: Vec<Vec<BigRat>> = base
        .a_eq_rat
        .iter()
        .map(|row| {
            let mut r = row.clone();
            r.resize(n, BigRat::zero());
            r
        })
        .collect();
    let mut b_eq_rat = base.b_eq_rat.clone();

    // Add exact SD(w6_bent) and SD(w6_rect):
    //   (3/4) w6_k + (beta/8) * (6 * avg_l10_k - plaq_mult_k * u_P - (6 - plaq_mult_k) * avg_l8_k) = 0
    let specs = [
        (1usize, plaq_mult_bent, 10usize, 11usize),
        (2usize, plaq_mult_rect, 12usize, 13usize),
    ];
    for &(w6_idx, p_mult, l8_idx, l10_idx) in &specs {
        let mut eq = vec![BigRat::zero(); n];
        eq[w6_idx] = BigRat::from_i128(3, 4);
        eq[0] = b8.mul(&BigRat::from_int(-p_mult));
        eq[l8_idx] = b8.mul(&BigRat::from_int(-(6 - p_mult)));
        eq[l10_idx] = b8.mul(&BigRat::from_int(6));
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::zero());
    }

    let a_eq: Vec<Vec<f64>> = a_eq_rat
        .iter()
        .map(|row| row.iter().map(|r| r.to_f64()).collect())
        .collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|r| r.to_f64()).collect();

    let mut blocks: Vec<SdpBlock> = base
        .blocks
        .into_iter()
        .map(|blk| {
            let mut fi_rat = blk.fi_rat;
            fi_rat.resize(n, empty_rat_mat(blk.dim));
            SdpBlock::from_rational(&blk.name, n, blk.dim, blk.f0_rat, fi_rat)
        })
        .collect();

    // Exact 4x4 closed-loop Gram matrix {I, U_{C_6}, S_all, S_all^dag} for each L=6 loop
    for &(w6_idx, p_mult, l8_idx, l10_idx) in &specs {
        let dim = 4usize;
        let mut f0 = empty_rat_mat(dim);
        let mut fi = vec![empty_rat_mat(dim); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 6));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_i128(1, 6));

        set_sym_rat(&mut fi[w6_idx], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 1, 2, BigRat::from_i128(p_mult, 6));
        set_sym_rat(&mut fi[l8_idx], 1, 2, BigRat::from_i128(6 - p_mult, 6));
        set_sym_rat(&mut fi[l10_idx], 1, 3, BigRat::from_int(1));
        for &(v, mlt) in &[(1usize, 4i128), (2, 1)] {
            set_sym_rat(&mut fi[v], 2, 2, BigRat::from_i128(mlt, 6));
            set_sym_rat(&mut fi[v], 3, 3, BigRat::from_i128(mlt, 6));
        }
        set_sym_rat(&mut fi[3], 2, 3, BigRat::from_i128(1, 6));
        for &(v, mlt) in &[(4usize, 4i128), (5, 1)] {
            set_sym_rat(&mut fi[v], 2, 3, BigRat::from_i128(mlt, 6));
        }
        blocks.push(SdpBlock::from_rational(
            &format!("z4_gram_l6_sd_{w6_idx}"),
            n,
            dim,
            f0,
            fi,
        ));
    }

    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo: vec![BigRat::from_int(-1); n],
        box_hi: vec![BigRat::from_int(1); n],
    }
}

// ================================================================================================
// SECTION 5: LIVE L=4 D4 SU(2) HEAT-BATH + OVER-RELAXATION MONTE CARLO CROSS-CHECK
// ================================================================================================

#[derive(Clone)]
struct Rng {
    s: [u64; 4],
}

impl Rng {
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
    fn uniform_open(&mut self) -> f64 {
        let u = (self.next_u64() >> 11) as f64 * (1.0 / ((1u64 << 53) as f64));
        u.clamp(1e-15, 1.0 - 1e-15)
    }
}

#[derive(Clone, Copy, Debug)]
struct Quat {
    a0: f64,
    a1: f64,
    a2: f64,
    a3: f64,
}

impl Quat {
    #[inline]
    fn identity() -> Self {
        Self { a0: 1.0, a1: 0.0, a2: 0.0, a3: 0.0 }
    }
    #[inline]
    fn zero() -> Self {
        Self { a0: 0.0, a1: 0.0, a2: 0.0, a3: 0.0 }
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a0: self.a0 + o.a0,
            a1: self.a1 + o.a1,
            a2: self.a2 + o.a2,
            a3: self.a3 + o.a3,
        }
    }
    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            a0: self.a0 * s,
            a1: self.a1 * s,
            a2: self.a2 * s,
            a3: self.a3 * s,
        }
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a0: self.a0 * o.a0 - self.a1 * o.a1 - self.a2 * o.a2 - self.a3 * o.a3,
            a1: self.a0 * o.a1 + self.a1 * o.a0 + self.a2 * o.a3 - self.a3 * o.a2,
            a2: self.a0 * o.a2 - self.a1 * o.a3 + self.a2 * o.a0 + self.a3 * o.a1,
            a3: self.a0 * o.a3 + self.a1 * o.a2 - self.a2 * o.a1 + self.a3 * o.a0,
        }
    }
    #[inline]
    fn dag(self) -> Self {
        Self {
            a0: self.a0,
            a1: -self.a1,
            a2: -self.a2,
            a3: -self.a3,
        }
    }
    #[inline]
    fn norm_sq(self) -> f64 {
        self.a0 * self.a0 + self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3
    }
    #[inline]
    fn dot(self, o: Self) -> f64 {
        self.a0 * o.a0 + self.a1 * o.a1 + self.a2 * o.a2 + self.a3 * o.a3
    }
    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm_sq().sqrt();
        if n > 1e-15 { self.scale(1.0 / n) } else { Self::identity() }
    }
    fn random_haar(rng: &mut Rng) -> Self {
        loop {
            let x1 = 2.0 * rng.uniform_open() - 1.0;
            let x2 = 2.0 * rng.uniform_open() - 1.0;
            let s1 = x1 * x1 + x2 * x2;
            if s1 >= 1.0 {
                continue;
            }
            let x3 = 2.0 * rng.uniform_open() - 1.0;
            let x4 = 2.0 * rng.uniform_open() - 1.0;
            let s2 = x3 * x3 + x4 * x4;
            if s2 >= 1.0 {
                continue;
            }
            let f = ((1.0 - s1) / s2).sqrt();
            return Self {
                a0: x1,
                a1: x2,
                a2: x3 * f,
                a3: x4 * f,
            }
            .normalize();
        }
    }
}

fn sample_su2_kp(alpha: f64, rng: &mut Rng) -> Quat {
    let x0 = if alpha < 0.05 {
        loop {
            let cand = 2.0 * rng.uniform_open() - 1.0;
            let w = (1.0 - cand * cand).max(0.0).sqrt() * (alpha * (cand - 1.0)).exp();
            if rng.uniform_open() <= w {
                break cand;
            }
        }
    } else {
        loop {
            let r1 = rng.uniform_open();
            let r2 = rng.uniform_open();
            let r3 = rng.uniform_open();
            let c = (2.0 * PI * r2).cos();
            let lam_sq = -(r1.ln() + c * c * r3.ln()) / (2.0 * alpha);
            if lam_sq > 1.0 {
                continue;
            }
            let r4 = rng.uniform_open();
            if r4 * r4 <= 1.0 - lam_sq {
                break 1.0 - 2.0 * lam_sq;
            }
        }
    };
    let r = (1.0 - x0 * x0).max(0.0).sqrt();
    let cos_th = 2.0 * rng.uniform_open() - 1.0;
    let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
    let phi = 2.0 * PI * rng.uniform_open();
    Quat {
        a0: x0,
        a1: r * sin_th * phi.cos(),
        a2: r * sin_th * phi.sin(),
        a3: r * cos_th,
    }
    .normalize()
}

struct D4Torus {
    vol: usize,
    shift: Vec<usize>,
    staples: [[(usize, usize); 8]; 12],
    /// Precomputed per-direction apex dot-product classes between staple j1 and j2 for each dir d in 0..12:
    ///   0 = self (j1==j2), 1 = w4_a (dot=1), 2 = w4_b (dot=0), 3 = w4_rhomb (dot=-1)
    staple_pair_class: [[[u8; 8]; 8]; 12],
    triangles: Vec<(usize, usize, usize, usize)>,
}

impl D4Torus {
    fn new(n: usize) -> Self {
        assert!(n >= 4 && n % 2 == 0);
        let vol = (n * n * n * n) / 2;
        let half_n = n / 2;
        let site_idx = |c: [usize; 4]| -> usize {
            (((c[0] * n + c[1]) * n + c[2]) * n + c[3]) / 2
        };
        let mut coords = vec![[0usize; 4]; vol];
        for s in 0..vol {
            let q3 = s % half_n;
            let t = s / half_n;
            let x2 = t % n;
            let t = t / n;
            let x1 = t % n;
            let x0 = t / n;
            let x3 = 2 * q3 + ((x0 + x1 + x2) % 2);
            coords[s] = [x0, x1, x2, x3];
        }
        let mut shift = vec![0usize; vol * 24];
        for s in 0..vol {
            let c = coords[s];
            for d in 0..24 {
                let r = D4_ROOTS[d];
                let mut nc = [0usize; 4];
                for mu in 0..4 {
                    nc[mu] = ((c[mu] as i32 + r[mu]).rem_euclid(n as i32)) as usize;
                }
                shift[s * 24 + d] = site_idx(nc);
            }
        }
        let mut staples = [[(0usize, 0usize); 8]; 12];
        for d in 0..12 {
            let r1 = D4_ROOTS[d];
            let mut found = Vec::new();
            for dir2 in 0..24 {
                let r2 = D4_ROOTS[dir2];
                if dot4(r1, r2) == 1 {
                    let diff = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                    let dir3 = find_d4_root(diff).unwrap();
                    found.push((dir3, dir2));
                }
            }
            assert_eq!(found.len(), 8);
            for (k, &pair) in found.iter().enumerate() {
                staples[d][k] = pair;
            }
        }
        // Exact per-direction apex dot-product pair classes for each d in 0..12
        let mut staple_pair_class = [[[0u8; 8]; 8]; 12];
        for d in 0..12 {
            for i in 0..8 {
                let vi = D4_ROOTS[staples[d][i].1];
                let mut counts = [0usize; 4];
                for j in 0..8 {
                    let cls = if i == j {
                        0
                    } else {
                        let vj = D4_ROOTS[staples[d][j].1];
                        match dot4(vi, vj) {
                            1 => 1,
                            0 => 2,
                            -1 => 3,
                            _ => unreachable!(),
                        }
                    };
                    staple_pair_class[d][i][j] = cls;
                    counts[cls as usize] += 1;
                }
                assert_eq!(counts, [1, 3, 3, 1], "3-cube staple partition failed for dir {d} staple {i}");
            }
        }

        // Canonical unique triangles (32 * vol)
        let mut seen = BTreeSet::new();
        let mut triangles = Vec::with_capacity(32 * vol);
        for s in 0..vol {
            for d1 in 0..12 {
                let s1 = shift[s * 24 + d1];
                for &(d3, d2) in &staples[d1] {
                    let s2 = shift[s * 24 + d2];
                    let mut verts = [s, s1, s2];
                    verts.sort_unstable();
                    if seen.insert(verts) {
                        triangles.push((s, d1, d2, d3));
                    }
                }
            }
        }
        assert_eq!(triangles.len(), 32 * vol);
        Self {
            vol,
            shift,
            staples,
            staple_pair_class,
            triangles,
        }
    }

    #[inline]
    fn get_link(&self, links: &[Quat], s: usize, d: usize) -> Quat {
        if d < 12 {
            links[s * 12 + d]
        } else {
            let s_prev = self.shift[s * 24 + d];
            links[s_prev * 12 + (d - 12)].dag()
        }
    }

    fn staple_sum(&self, links: &[Quat], s: usize, d: usize) -> Quat {
        let s1 = self.shift[s * 24 + d];
        let mut sum = Quat::zero();
        for &(dir3, dir2) in &self.staples[d] {
            let u3 = self.get_link(links, s1, dir3);
            let u2_dag = self.get_link(links, s, dir2).dag();
            sum = sum.add(u3.mul(u2_dag));
        }
        sum
    }

    fn sweep_heatbath(&self, links: &mut [Quat], beta: f64, rng: &mut Rng) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum(links, s, d);
                let k = st.norm_sq().sqrt();
                let u_new = if k < 1e-13 {
                    Quat::random_haar(rng)
                } else {
                    let w = st.dag().scale(1.0 / k);
                    sample_su2_kp(beta * k, rng).mul(w).normalize()
                };
                links[s * 12 + d] = u_new;
            }
        }
    }

    fn sweep_overrelax(&self, links: &mut [Quat]) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum(links, s, d);
                let k = st.norm_sq().sqrt();
                if k > 1e-13 {
                    let w = st.dag().scale(1.0 / k);
                    let u = links[s * 12 + d];
                    let uw = u.dot(w);
                    links[s * 12 + d] = Quat {
                        a0: 2.0 * uw * w.a0 - u.a0,
                        a1: 2.0 * uw * w.a1 - u.a1,
                        a2: 2.0 * uw * w.a2 - u.a2,
                        a3: 2.0 * uw * w.a3 - u.a3,
                    }
                    .normalize();
                }
            }
        }
    }

    /// Measure W(P), w4_a, w4_b, w4_rhomb, w_p2, w6_a, w6_b, w6_rhomb, w4_sq, w6_hex on a config.
    fn measure_loops(&self, links: &[Quat]) -> [f64; 10] {
        let mut p_sum = 0.0;
        let mut p2_sum = 0.0;
        for &(s, d1, d2, d3) in &self.triangles {
            let s1 = self.shift[s * 24 + d1];
            let up = self
                .get_link(links, s, d1)
                .mul(self.get_link(links, s1, d3))
                .mul(self.get_link(links, s, d2).dag());
            p_sum += up.a0;
            p2_sum += 2.0 * up.a0 * up.a0 - 1.0;
        }
        let u_p = p_sum / (self.triangles.len() as f64);
        let w_p2 = p2_sum / (self.triangles.len() as f64);

        // Measure all 8-staple pair correlations on dir=0..12 at every site for ultra-low variance
        let mut sum_4 = [0.0f64; 4];
        let mut sum_6 = [0.0f64; 4];
        let mut cnt_c = [0usize; 4];
        for s in 0..self.vol {
            for d in 0..12 {
                let u_link = links[s * 12 + d];
                let s1 = self.shift[s * 24 + d];
                let mut ps = [Quat::identity(); 8];
                for k in 0..8 {
                    let (d3, d2) = self.staples[d][k];
                    ps[k] = u_link
                        .mul(self.get_link(links, s1, d3))
                        .mul(self.get_link(links, s, d2).dag());
                }
                for i in 0..8 {
                    let pi_dag = ps[i].dag();
                    for j in (i + 1)..8 {
                        let cls = self.staple_pair_class[d][i][j] as usize;
                        // W(P_i^dag P_j) = L=4 loop, W(P_i P_j) = L=6 loop
                        sum_4[cls] += pi_dag.mul(ps[j]).a0;
                        sum_6[cls] += ps[i].mul(ps[j]).a0;
                        cnt_c[cls] += 1;
                    }
                }
            }
        }
        let w4_a = sum_4[1] / (cnt_c[1] as f64);
        let w4_b = sum_4[2] / (cnt_c[2] as f64);
        let w4_rhomb = sum_4[3] / (cnt_c[3] as f64);
        let w6_a = sum_6[1] / (cnt_c[1] as f64);
        let w6_b = sum_6[2] / (cnt_c[2] as f64);
        let w6_rhomb = sum_6[3] / (cnt_c[3] as f64);

        // Measure planar 90-deg square (dir 0=(1,1,0,0), dir 1=(1,-1,0,0)) and planar hexagon
        let mut sq_sum = 0.0;
        let mut hex_sum = 0.0;
        let hex_dirs = [
            find_d4_root([1, 1, 0, 0]).unwrap(),
            find_d4_root([1, 0, 1, 0]).unwrap(),
            find_d4_root([0, -1, 1, 0]).unwrap(),
            find_d4_root([-1, -1, 0, 0]).unwrap(),
            find_d4_root([-1, 0, -1, 0]).unwrap(),
            find_d4_root([0, 1, -1, 0]).unwrap(),
        ];
        for s in 0..self.vol {
            let mut cur = s;
            let mut sq = Quat::identity();
            for &dd in &[0usize, 1, 12, 13] {
                sq = sq.mul(self.get_link(links, cur, dd));
                cur = self.shift[cur * 24 + dd];
            }
            sq_sum += sq.a0;

            let mut cur_h = s;
            let mut hx = Quat::identity();
            for &dd in &hex_dirs {
                hx = hx.mul(self.get_link(links, cur_h, dd));
                cur_h = self.shift[cur_h * 24 + dd];
            }
            hex_sum += hx.a0;
        }
        let w4_sq = sq_sum / (self.vol as f64);
        let w6_hex = hex_sum / (self.vol as f64);

        [u_p, w4_a, w4_b, w4_rhomb, w4_sq, w_p2, w6_a, w6_b, w6_rhomb, w6_hex]
    }
}

#[derive(Clone, Debug)]
struct McBetaMeasurement {
    u_p_cold: f64,
    u_p_hot: f64,
    u_p_mean: f64,
    u_p_err: f64,
    hot_cold_diff: f64,
    w4_a: f64,
    w4_b: f64,
    w4_rhomb: f64,
    w4_sq: f64,
    w_p2: f64,
    w6_a: f64,
    w6_b: f64,
    w6_rhomb: f64,
    w6_hex: f64,
    sd_p_residual: f64,
}

fn run_d4_su2_mc_at_beta(
    lat: &D4Torus,
    beta: f64,
    n_therm: usize,
    n_meas: usize,
    seed_base: u64,
) -> McBetaMeasurement {
    let run_start = |hot: bool, seed: u64| -> (Vec<[f64; 10]>, f64) {
        let mut rng = Rng::from_seed(seed);
        let mut links = if hot {
            (0..(lat.vol * 12)).map(|_| Quat::random_haar(&mut rng)).collect()
        } else {
            vec![Quat::identity(); lat.vol * 12]
        };
        for _ in 0..n_therm {
            lat.sweep_heatbath(&mut links, beta, &mut rng);
            lat.sweep_overrelax(&mut links);
        }
        let mut samples = Vec::with_capacity(n_meas);
        for _ in 0..n_meas {
            lat.sweep_heatbath(&mut links, beta, &mut rng);
            lat.sweep_overrelax(&mut links);
            samples.push(lat.measure_loops(&links));
        }
        let mean_p = samples.iter().map(|v| v[0]).sum::<f64>() / (n_meas as f64);
        (samples, mean_p)
    };

    let (cold_samples, u_p_cold) = run_start(false, seed_base ^ 0xA5A5_1111);
    let (hot_samples, u_p_hot) = run_start(true, seed_base ^ 0x5A5A_2222);

    let mut all = cold_samples;
    all.extend(hot_samples);
    let total = all.len();
    let mut means = [0.0f64; 10];
    for s in &all {
        for k in 0..10 {
            means[k] += s[k];
        }
    }
    for k in 0..10 {
        means[k] /= total as f64;
    }

    // Blocked jackknife error on u_p (10 blocks)
    let n_blocks = 10usize.min(total);
    let blk_sz = total / n_blocks;
    let mut blk_means = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let mut s = 0.0;
        for i in (b * blk_sz)..((b + 1) * blk_sz) {
            s += all[i][0];
        }
        blk_means.push(s / (blk_sz as f64));
    }
    let bm_avg = blk_means.iter().sum::<f64>() / (n_blocks as f64);
    let var_b: f64 = blk_means
        .iter()
        .map(|&v| (v - bm_avg) * (v - bm_avg))
        .sum::<f64>()
        / ((n_blocks * (n_blocks - 1).max(1)) as f64);
    let u_p_err = var_b.sqrt();

    // Live Schwinger-Dyson residual check on MC observables:
    //   (3/4) u_P + (beta/8) * ((w_p2 + 3 w6_a + 3 w6_b + w6_rhomb) - (1 + 3 w4_a + 3 w4_b + w4_rhomb))
    let t_plus = means[5] + 3.0 * means[6] + 3.0 * means[7] + means[8];
    let t_minus = 1.0 + 3.0 * means[1] + 3.0 * means[2] + means[3];
    let sd_p_residual = 0.75 * means[0] + (beta / 8.0) * (t_plus - t_minus);

    McBetaMeasurement {
        u_p_cold,
        u_p_hot,
        u_p_mean: means[0],
        u_p_err,
        hot_cold_diff: (u_p_cold - u_p_hot).abs(),
        w4_a: means[1],
        w4_b: means[2],
        w4_rhomb: means[3],
        w4_sq: means[4],
        w_p2: means[5],
        w6_a: means[6],
        w6_b: means[7],
        w6_rhomb: means[8],
        w6_hex: means[9],
        sd_p_residual,
    }
}

// ================================================================================================
// SECTION 6: JSON SERIALIZER & MAIN RUNNER
// ================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        "0.0".to_string()
    } else {
        format!("{v:.12}")
    }
}

fn serialize_cert_json(cert: &RationalDualCertificate, indent: &str) -> String {
    let (bn, bd) = cert.bound_rat.to_num_den_strings();
    let mut s = String::new();
    s.push_str(&format!("{indent}{{\n"));
    s.push_str(&format!("{indent}  \"bound_num\": \"{bn}\",\n"));
    s.push_str(&format!("{indent}  \"bound_den\": \"{bd}\",\n"));
    s.push_str(&format!("{indent}  \"bound_f64\": {},\n", fmt_f64(cert.bound_f64)));
    s.push_str(&format!("{indent}  \"exact_ldlt_verified\": {},\n", cert.exact_ldlt_verified));
    s.push_str(&format!(
        "{indent}  \"max_abs_unabsorbed_residual\": {},\n",
        fmt_f64(cert.max_abs_unabsorbed_residual)
    ));
    s.push_str(&format!(
        "{indent}  \"min_pivot_rat_f64\": {},\n",
        fmt_f64(cert.min_pivot_rat_f64)
    ));
    s.push_str(&format!("{indent}  \"nu_den\": {},\n", cert.nu_den));
    let nu_str: Vec<String> = cert.nu_num.iter().map(|v| v.to_string()).collect();
    s.push_str(&format!("{indent}  \"nu_num\": [{}],\n", nu_str.join(", ")));
    s.push_str(&format!("{indent}  \"l_scale\": {},\n", cert.l_scale));
    s.push_str(&format!("{indent}  \"d_scale\": {},\n", cert.d_scale));
    s.push_str(&format!("{indent}  \"blocks\": [\n"));
    for k in 0..cert.block_names.len() {
        let d_str: Vec<String> = cert.d_num[k].iter().map(|v| v.to_string()).collect();
        let l_rows: Vec<String> = cert.l_num[k]
            .iter()
            .map(|row| {
                let rs: Vec<String> = row.iter().map(|v| v.to_string()).collect();
                format!("[{}]", rs.join(", "))
            })
            .collect();
        let comma = if k + 1 < cert.block_names.len() { "," } else { "" };
        s.push_str(&format!(
            "{indent}    {{\"name\": \"{}\", \"dim\": {}, \"d_num\": [{}], \"l_num\": [{}]}}{comma}\n",
            cert.block_names[k],
            cert.block_dims[k],
            d_str.join(", "),
            l_rows.join(", ")
        ));
    }
    s.push_str(&format!("{indent}  ]\n"));
    s.push_str(&format!("{indent}}}"));
    s
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path = String::new();
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" if i + 1 < args.len() => {
                mode = args[i + 1].clone();
                i += 2;
            }
            "--out" if i + 1 < args.len() => {
                out_path = args[i + 1].clone();
                i += 2;
            }
            _ => i += 1,
        }
    }
    let is_smoke = mode == "smoke";

    // Part 1: Exact D4 geometry, W(F4) vs B4 symmetry, and Wilson-loop orbit enumeration
    let incidence = audit_d4_incidence();
    let sym = RootSymmetryTable::build();
    let canonical = identify_d4_canonical_orbits(&sym);

    let d4_lengths: &[usize] = if is_smoke { &[3, 4, 5] } else { &[3, 4, 5, 6] };
    let mut d4_orbit_stats = Vec::new();
    for &len in d4_lengths {
        d4_orbit_stats.push(enumerate_d4_loops(&sym, len));
    }
    if let Some(st6) = d4_orbit_stats.iter().find(|s| s.length == 6) {
        assert!(
            st6.orbit_reps.contains(&canonical.w6_hex),
            "Planar hexagon must belong to L=6 D4 orbits"
        );
    }
    let z4_lengths: &[usize] = &[4, 6];
    let mut z4_orbit_stats = Vec::new();
    for &len in z4_lengths {
        z4_orbit_stats.push(enumerate_z4_loops(&sym, len));
    }

    // Part 2: Exact symbolic SD multiplicities for P and all L=4 orbits
    let (sd_p_plus, sd_p_minus) = generate_d4_sd_terms_for_simple_loop(&sym, &canonical.tri);
    assert_eq!(sd_p_minus.get(&Vec::new()).copied().unwrap_or(0), 1);
    assert_eq!(sd_p_minus.get(&canonical.w4_a).copied().unwrap_or(0), 3);
    assert_eq!(sd_p_minus.get(&canonical.w4_b).copied().unwrap_or(0), 3);
    assert_eq!(sd_p_minus.get(&canonical.w4_rhomb).copied().unwrap_or(0), 1);
    assert_eq!(sd_p_plus.get(&canonical.w6_p2).copied().unwrap_or(0), 1);
    assert_eq!(sd_p_plus.get(&canonical.w6_a).copied().unwrap_or(0), 3);
    assert_eq!(sd_p_plus.get(&canonical.w6_b).copied().unwrap_or(0), 3);
    assert_eq!(sd_p_plus.get(&canonical.w6_rhomb).copied().unwrap_or(0), 1);

    let (_, sd_w4a_minus) = generate_d4_sd_terms_for_simple_loop(&sym, &canonical.w4_a);
    let (_, sd_w4b_minus) = generate_d4_sd_terms_for_simple_loop(&sym, &canonical.w4_b);
    let (_, sd_w4r_minus) = generate_d4_sd_terms_for_simple_loop(&sym, &canonical.w4_rhomb);
    let (_, sd_w4sq_minus) = generate_d4_sd_terms_for_simple_loop(&sym, &canonical.w4_sq);

    let tri_mult_a = sd_w4a_minus.get(&canonical.tri).copied().unwrap_or(0) as i128;
    let tri_mult_b = sd_w4b_minus.get(&canonical.tri).copied().unwrap_or(0) as i128;
    let tri_mult_r = sd_w4r_minus.get(&canonical.tri).copied().unwrap_or(0) as i128;
    let tri_mult_sq = sd_w4sq_minus.get(&canonical.tri).copied().unwrap_or(0) as i128;

    // Exact symbolic Z4 L=6 SD plaquette multiplicities (w6_bent, w6_rect)
    let z4_sq_canon = sym.canonicalize_z4_loop(&[0, 1, 4, 5], true);
    // Planar 1x2 rectangle: [0, 0, 1, 4, 4, 5], rotated so short edge (dir 1) is first: [1, 4, 4, 5, 0, 0]
    let z4_rect_short = [1u8, 4, 4, 5, 0, 0];
    // Bent L=6 (two orthogonal squares glued along dir 0): [1, 4, 5, 2, 0, 6]
    let z4_bent_outer = [1u8, 4, 5, 2, 0, 6];
    let (_, sd_z4_bent_minus) = generate_z4_sd_terms_for_simple_loop(&sym, &z4_bent_outer);
    let (_, sd_z4_rect_minus) = generate_z4_sd_terms_for_simple_loop(&sym, &z4_rect_short);
    let z4_plaq_mult_bent = sd_z4_bent_minus.get(&z4_sq_canon).copied().unwrap_or(0) as i128;
    let z4_plaq_mult_rect = sd_z4_rect_minus.get(&z4_sq_canon).copied().unwrap_or(0) as i128;
    assert_eq!((z4_plaq_mult_bent, z4_plaq_mult_rect), (1, 1));

    // Part 3: Solve D4 SU(2) compact & expanded SDPs, D4 SU(inf), D4 SU(3),
    // and apples-to-apples Z4 SU(2) expanded + Gibbs-Bogoliubov at BOTH continuum-matched
    // beta_{Z4} = 2 * beta_{D4} and bare beta_{Z4} = beta_{D4}!
    let beta_grid: Vec<(i128, i128)> = if is_smoke {
        vec![(1, 2), (1, 1), (2, 1), (3, 1)]
    } else {
        vec![
            (1, 5),   // 0.20
            (7, 20),  // 0.35
            (1, 2),   // 0.50
            (3, 4),   // 0.75
            (1, 1),   // 1.00
            (3, 2),   // 1.50
            (2, 1),   // 2.00
            (3, 1),   // 3.00
            (4, 1),   // 4.00
            (6, 1),   // 6.00
        ]
    };

    let lat_d4 = D4Torus::new(4);
    let n_therm = if is_smoke { 40 } else { 150 };
    let n_meas = if is_smoke { 80 } else { 300 };

    let mut sweep_rows = Vec::new();
    let mut lean_cert_entries: Vec<(i128, i128, RationalDualCertificate, RationalDualCertificate)> =
        Vec::new();
    let mut lean_sparse_entries: Vec<(
        i128,
        i128,
        Vec<usize>,
        RationalDualCertificate,
        Vec<usize>,
        RationalDualCertificate,
    )> = Vec::new();
    let mut all_mc_inside_compact_rat = true;
    let mut all_mc_inside_expanded = true;
    let mut all_mc_inside_combined = true;

    // Non-circular inductive free-energy upper bounds F_hi(beta) = int_0^beta u_P^hi(t) dt
    // for D4, Z4 continuum-matched (beta_Z4 = 2 beta_D4), and Z4 bare (beta_Z4 = beta_D4).
    let mut f_hi_d4: Vec<(f64, f64)> = vec![(0.0, 0.0)];
    let mut f_hi_z4_cont: Vec<(f64, f64)> = vec![(0.0, 0.0)];
    let mut f_hi_z4_bare: Vec<(f64, f64)> = vec![(0.0, 0.0)];

    for (idx, &(bn, bd)) in beta_grid.iter().enumerate() {
        let beta = (bn as f64) / (bd as f64);

        // 1. Compact certifiable D4 SU(2) SDP (min & max u_P) + exact rational LDL^T dual certs
        let prob_lo = build_d4_su2_compact_sdp(bn, bd, 0, false);
        let sol_lo = solve_sdp_hrvw(&prob_lo, 90);
        assert_sdp_converged(&format!("d4_compact_lo@{beta}"), &sol_lo, prob_lo.n_vars);
        let cert_lo =
            extract_exact_rational_dual_certificate(&prob_lo, &sol_lo, 1_000_000, 100_000, 1_000_000);
        assert!(cert_lo.exact_ldlt_verified, "Compact lower LDL^T cert failed at beta={beta}");

        let prob_hi = build_d4_su2_compact_sdp(bn, bd, 0, true);
        let sol_hi = solve_sdp_hrvw(&prob_hi, 90);
        assert_sdp_converged(&format!("d4_compact_hi@{beta}"), &sol_hi, prob_hi.n_vars);
        let cert_hi =
            extract_exact_rational_dual_certificate(&prob_hi, &sol_hi, 1_000_000, 100_000, 1_000_000);
        assert!(cert_hi.exact_ldlt_verified, "Compact upper LDL^T cert failed at beta={beta}");
        let compact_rat_lo = cert_lo.bound_f64;
        let compact_rat_hi = -cert_hi.bound_f64;

        // 2. Expanded D4 SU(2) SDP (adding all L=4 SD equations + 4x4 L=4 Gram blocks)
        let exp_lo_p = build_d4_su2_expanded_sdp(bn, bd, tri_mult_a, tri_mult_b, tri_mult_r, 0, false);
        let exp_lo_s = solve_sdp_hrvw(&exp_lo_p, 100);
        assert_sdp_converged(&format!("d4_expanded_lo@{beta}"), &exp_lo_s, exp_lo_p.n_vars);
        let exp_hi_p = build_d4_su2_expanded_sdp(bn, bd, tri_mult_a, tri_mult_b, tri_mult_r, 0, true);
        let exp_hi_s = solve_sdp_hrvw(&exp_hi_p, 100);
        assert_sdp_converged(&format!("d4_expanded_hi@{beta}"), &exp_hi_s, exp_hi_p.n_vars);
        let exp_cert_lo = extract_exact_rational_dual_certificate(
            &exp_lo_p,
            &exp_lo_s,
            1_000_000,
            100_000,
            1_000_000,
        );
        let exp_cert_hi = extract_exact_rational_dual_certificate(
            &exp_hi_p,
            &exp_hi_s,
            1_000_000,
            100_000,
            1_000_000,
        );
        assert!(exp_cert_lo.exact_ldlt_verified && exp_cert_hi.exact_ldlt_verified);
        let exp_rat_lo = exp_cert_lo.bound_f64;
        let exp_rat_hi = -exp_cert_hi.bound_f64;

        // Update D4 rigorous free-energy upper bound & Gibbs-Bogoliubov lower bound
        let (prev_beta, prev_f_hi) = *f_hi_d4.last().unwrap();
        let cur_f_hi = prev_f_hi + (beta - prev_beta) * exp_rat_hi;
        let (f_var_lb, _alpha_opt) = d4_su2_gibbs_bogoliubov_f_lower(beta);
        let mut gb_u_p_lo = 0.0f64;
        for &(b0, f0_hi) in &f_hi_d4 {
            if beta > b0 + 1e-9 {
                let cand = (f_var_lb - f0_hi) / (beta - b0);
                if cand > gb_u_p_lo {
                    gb_u_p_lo = cand;
                }
            }
        }
        f_hi_d4.push((beta, cur_f_hi));
        let combined_lo = exp_rat_lo.max(gb_u_p_lo);
        let combined_hi = exp_rat_hi;

        // Bracket w4_rhomb with exact rational LDL^T dual certification + certified u_P >= combined_lo
        let mut prob_r_lo =
            build_d4_su2_expanded_sdp(bn, bd, tri_mult_a, tri_mult_b, tri_mult_r, 3, false);
        let mut prob_r_hi =
            build_d4_su2_expanded_sdp(bn, bd, tri_mult_a, tri_mult_b, tri_mult_r, 3, true);
        let comb_lo_rat = BigRat::from_i128((combined_lo * 1_000_000.0).floor() as i128, 1_000_000);
        prob_r_lo.box_lo[0] = comb_lo_rat.clone();
        prob_r_hi.box_lo[0] = comb_lo_rat;
        let sol_r_lo = solve_sdp_hrvw(&prob_r_lo, 100);
        let sol_r_hi = solve_sdp_hrvw(&prob_r_hi, 100);
        assert_sdp_converged(&format!("d4_rhomb_lo@{beta}"), &sol_r_lo, prob_r_lo.n_vars);
        assert_sdp_converged(&format!("d4_rhomb_hi@{beta}"), &sol_r_hi, prob_r_hi.n_vars);
        let cert_r_lo =
            extract_exact_rational_dual_certificate(&prob_r_lo, &sol_r_lo, 1_000_000, 100_000, 1_000_000);
        let cert_r_hi =
            extract_exact_rational_dual_certificate(&prob_r_hi, &sol_r_hi, 1_000_000, 100_000, 1_000_000);
        assert!(cert_r_lo.exact_ldlt_verified && cert_r_hi.exact_ldlt_verified);
        let rh_rat_lo = cert_r_lo.bound_f64.max(-1.0);
        let rh_rat_hi = (-cert_r_hi.bound_f64).min(1.0);

        // 3. D4 SU(inf) large-N Makeenko-Migdal SDP at 1/lambda = beta/4 (exact rational dual cert)
        let inf_lo_p = build_d4_su_inf_sdp(bn, bd * 4, false);
        let inf_lo_s = solve_sdp_hrvw(&inf_lo_p, 100);
        let inf_hi_p = build_d4_su_inf_sdp(bn, bd * 4, true);
        let inf_hi_s = solve_sdp_hrvw(&inf_hi_p, 100);
        assert_sdp_converged(&format!("d4_su_inf_lo@{beta}"), &inf_lo_s, inf_lo_p.n_vars);
        assert_sdp_converged(&format!("d4_su_inf_hi@{beta}"), &inf_hi_s, inf_hi_p.n_vars);
        let inf_cert_lo =
            extract_exact_rational_dual_certificate(&inf_lo_p, &inf_lo_s, 1_000_000, 100_000, 1_000_000);
        let inf_cert_hi =
            extract_exact_rational_dual_certificate(&inf_hi_p, &inf_hi_s, 1_000_000, 100_000, 1_000_000);
        assert!(inf_cert_lo.exact_ldlt_verified && inf_cert_hi.exact_ldlt_verified);
        let inf_rat_lo = inf_cert_lo.bound_f64.max(-1.0);
        let inf_rat_hi = (-inf_cert_hi.bound_f64).min(1.0);

        // 4. D4 SU(3) exact Cayley-Hamilton SDP at beta_su3 = beta (exact rational dual cert)
        let su3_lo_p = build_d4_su3_sdp(bn, bd, false);
        let su3_lo_s = solve_sdp_hrvw(&su3_lo_p, 100);
        let su3_hi_p = build_d4_su3_sdp(bn, bd, true);
        let su3_hi_s = solve_sdp_hrvw(&su3_hi_p, 100);
        assert_sdp_converged(&format!("d4_su3_lo@{beta}"), &su3_lo_s, su3_lo_p.n_vars);
        assert_sdp_converged(&format!("d4_su3_hi@{beta}"), &su3_hi_s, su3_hi_p.n_vars);
        let su3_cert_lo =
            extract_exact_rational_dual_certificate(&su3_lo_p, &su3_lo_s, 1_000_000, 100_000, 1_000_000);
        let su3_cert_hi =
            extract_exact_rational_dual_certificate(&su3_hi_p, &su3_hi_s, 1_000_000, 100_000, 1_000_000);
        assert!(su3_cert_lo.exact_ldlt_verified && su3_cert_hi.exact_ldlt_verified);
        let su3_rat_lo = su3_cert_lo.bound_f64.max(-0.5);
        let su3_rat_hi = (-su3_cert_hi.bound_f64).min(1.0);

        // 5A. Z4 SU(2) Expanded (L=6 SD + 4x4 Gram + Gibbs-Bogoliubov) at CONTINUUM-MATCHED beta_Z4 = 2 * beta_D4
        let beta_z4_cont = 2.0 * beta;
        let z4c_lo_p =
            build_z4_su2_expanded_sdp(2 * bn, bd, z4_plaq_mult_bent, z4_plaq_mult_rect, false);
        let z4c_lo_s = solve_sdp_hrvw(&z4c_lo_p, 100);
        let z4c_hi_p =
            build_z4_su2_expanded_sdp(2 * bn, bd, z4_plaq_mult_bent, z4_plaq_mult_rect, true);
        let z4c_hi_s = solve_sdp_hrvw(&z4c_hi_p, 100);
        assert_sdp_converged(&format!("z4_cont_lo@{beta_z4_cont}"), &z4c_lo_s, z4c_lo_p.n_vars);
        assert_sdp_converged(&format!("z4_cont_hi@{beta_z4_cont}"), &z4c_hi_s, z4c_hi_p.n_vars);
        let z4c_cert_lo =
            extract_exact_rational_dual_certificate(&z4c_lo_p, &z4c_lo_s, 1_000_000, 100_000, 1_000_000);
        let z4c_cert_hi =
            extract_exact_rational_dual_certificate(&z4c_hi_p, &z4c_hi_s, 1_000_000, 100_000, 1_000_000);
        assert!(z4c_cert_lo.exact_ldlt_verified && z4c_cert_hi.exact_ldlt_verified);
        let z4c_exp_lo = z4c_cert_lo.bound_f64;
        let z4c_exp_hi = -z4c_cert_hi.bound_f64;

        let (prev_bc, prev_fc) = *f_hi_z4_cont.last().unwrap();
        let cur_fc = prev_fc + (beta_z4_cont - prev_bc) * z4c_exp_hi;
        let (f_var_z4c, _) = z4_su2_gibbs_bogoliubov_f_lower(beta_z4_cont);
        let mut z4c_gb_lo = 0.0f64;
        for &(b0, f0) in &f_hi_z4_cont {
            if beta_z4_cont > b0 + 1e-9 {
                let cand = (f_var_z4c - f0) / (beta_z4_cont - b0);
                if cand > z4c_gb_lo {
                    z4c_gb_lo = cand;
                }
            }
        }
        f_hi_z4_cont.push((beta_z4_cont, cur_fc));
        let z4c_comb_lo = z4c_exp_lo.max(z4c_gb_lo);
        let z4c_comb_hi = z4c_exp_hi;

        // 5B. Z4 SU(2) Expanded + Gibbs-Bogoliubov at BARE beta_Z4 = beta_D4 (explicitly labeled bare)
        let z4b_lo_p =
            build_z4_su2_expanded_sdp(bn, bd, z4_plaq_mult_bent, z4_plaq_mult_rect, false);
        let z4b_lo_s = solve_sdp_hrvw(&z4b_lo_p, 100);
        let z4b_hi_p =
            build_z4_su2_expanded_sdp(bn, bd, z4_plaq_mult_bent, z4_plaq_mult_rect, true);
        let z4b_hi_s = solve_sdp_hrvw(&z4b_hi_p, 100);
        assert_sdp_converged(&format!("z4_bare_lo@{beta}"), &z4b_lo_s, z4b_lo_p.n_vars);
        assert_sdp_converged(&format!("z4_bare_hi@{beta}"), &z4b_hi_s, z4b_hi_p.n_vars);
        let z4b_cert_lo =
            extract_exact_rational_dual_certificate(&z4b_lo_p, &z4b_lo_s, 1_000_000, 100_000, 1_000_000);
        let z4b_cert_hi =
            extract_exact_rational_dual_certificate(&z4b_hi_p, &z4b_hi_s, 1_000_000, 100_000, 1_000_000);
        assert!(z4b_cert_lo.exact_ldlt_verified && z4b_cert_hi.exact_ldlt_verified);
        let z4b_exp_lo = z4b_cert_lo.bound_f64;
        let z4b_exp_hi = -z4b_cert_hi.bound_f64;

        let (prev_bb, prev_fb) = *f_hi_z4_bare.last().unwrap();
        let cur_fb = prev_fb + (beta - prev_bb) * z4b_exp_hi;
        let (f_var_z4b, _) = z4_su2_gibbs_bogoliubov_f_lower(beta);
        let mut z4b_gb_lo = 0.0f64;
        for &(b0, f0) in &f_hi_z4_bare {
            if beta > b0 + 1e-9 {
                let cand = (f_var_z4b - f0) / (beta - b0);
                if cand > z4b_gb_lo {
                    z4b_gb_lo = cand;
                }
            }
        }
        f_hi_z4_bare.push((beta, cur_fb));
        let z4b_comb_lo = z4b_exp_lo.max(z4b_gb_lo);
        let z4b_comb_hi = z4b_exp_hi;

        // 6. Live L=4 D4 SU(2) Monte Carlo (hot vs cold start parity)
        let mc = run_d4_su2_mc_at_beta(
            &lat_d4,
            beta,
            n_therm,
            n_meas,
            0xD4B0_0757_0000_0000u64 + (idx as u64) * 1009,
        );

        let mc_in_compact = mc.u_p_mean >= compact_rat_lo - 3.0 * mc.u_p_err
            && mc.u_p_mean <= compact_rat_hi + 3.0 * mc.u_p_err;
        let mc_in_expanded = mc.u_p_mean >= exp_rat_lo - 3.0 * mc.u_p_err
            && mc.u_p_mean <= exp_rat_hi + 3.0 * mc.u_p_err;
        let mc_in_combined = mc.u_p_mean >= combined_lo - 3.0 * mc.u_p_err
            && mc.u_p_mean <= combined_hi + 3.0 * mc.u_p_err;
        if !mc_in_compact {
            all_mc_inside_compact_rat = false;
        }
        if !mc_in_expanded {
            all_mc_inside_expanded = false;
        }
        if !mc_in_combined {
            all_mc_inside_combined = false;
        }

        // Save key crossover couplings (beta = 0.50, 1.00, 2.00):
        //   (a) full 21-block expanded exact rational LDL^T certs (for Rust + TS BigInt verification)
        //   (b) sparse active-block exact rational LDL^T certs (for direct Lean 4.35.0 kernel Theorem 3 verification)
        if (bn == 1 && bd == 2) || (bn == 1 && bd == 1) || (bn == 2 && bd == 1) {
            lean_cert_entries.push((bn, bd, exp_cert_lo.clone(), exp_cert_hi.clone()));
            let (act_lo, sp_lo) = extract_sparse_active_rational_dual_certificate(
                &exp_lo_p, &exp_lo_s, 1e-4, 100_000, 10_000, 100_000,
            );
            let (act_hi, sp_hi) = extract_sparse_active_rational_dual_certificate(
                &exp_hi_p, &exp_hi_s, 1e-4, 100_000, 10_000, 100_000,
            );
            assert!(sp_lo.exact_ldlt_verified && sp_hi.exact_ldlt_verified);
            lean_sparse_entries.push((bn, bd, act_lo, sp_lo, act_hi, sp_hi));
        }

        // Effective 1-plaquette string tension bracket: -ln(u_P_hi) <= -ln(u_P) <= -ln(u_P_lo)
        let sigma_p_lo = if combined_hi > 0.0 && combined_hi <= 1.0 {
            -combined_hi.ln()
        } else {
            0.0
        };
        let sigma_p_hi = if combined_lo > 1e-12 {
            -combined_lo.ln()
        } else {
            f64::INFINITY
        };

        sweep_rows.push((
            bn,
            bd,
            beta,
            sol_lo.primal_obj,
            -sol_hi.primal_obj,
            compact_rat_lo,
            compact_rat_hi,
            exp_rat_lo,
            exp_rat_hi,
            combined_lo,
            combined_hi,
            gb_u_p_lo,
            rh_rat_lo,
            rh_rat_hi,
            inf_rat_lo,
            inf_rat_hi,
            su3_rat_lo,
            su3_rat_hi,
            z4c_exp_lo,
            z4c_exp_hi,
            z4c_comb_lo,
            z4c_comb_hi,
            z4b_exp_lo,
            z4b_exp_hi,
            z4b_comb_lo,
            z4b_comb_hi,
            mc,
            mc_in_compact,
            mc_in_expanded,
            mc_in_combined,
            sigma_p_lo,
            sigma_p_hi,
            exp_cert_lo.bound_rat.to_num_den_strings(),
            exp_cert_hi.bound_rat.neg().to_num_den_strings(),
        ));
    }

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Serialize deterministic JSON payload
    let mut j = String::new();
    j.push_str("{\n");
    j.push_str("  \"module\": \"d4-loop-bootstrap-sdp\",\n");
    j.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    j.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Part 1 JSON
    j.push_str("  \"part1_geometry_and_orbits\": {\n");
    j.push_str(&format!("    \"num_d4_roots\": {},\n", incidence.num_roots));
    j.push_str(&format!(
        "    \"undirected_links_per_site\": {},\n",
        incidence.undirected_links_per_site
    ));
    j.push_str(&format!(
        "    \"triangles_per_link\": {},\n",
        incidence.triangles_per_link
    ));
    j.push_str(&format!(
        "    \"unoriented_triangles_incident_per_site\": {},\n",
        incidence.unoriented_triangles_incident_per_site
    ));
    j.push_str(&format!(
        "    \"unique_triangles_per_site\": {},\n",
        incidence.unique_triangles_per_site
    ));
    j.push_str(&format!("    \"wf4_order\": {},\n", incidence.wf4_order));
    j.push_str(&format!("    \"b4_order\": {},\n", incidence.b4_order));
    j.push_str(&format!("    \"symmetry_ratio\": {},\n", incidence.symmetry_ratio));
    j.push_str("    \"d4_loop_orbits\": [\n");
    for (idx, st) in d4_orbit_stats.iter().enumerate() {
        let comma = if idx + 1 < d4_orbit_stats.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"length\": {}, \"raw_rooted_nb_loops\": {}, \"oriented_orbits\": {}, \"unoriented_orbits\": {}, \"compression_ratio\": {}}}{comma}\n",
            st.length,
            st.raw_rooted_nb_loops,
            st.oriented_orbits,
            st.unoriented_orbits,
            fmt_f64(st.compression_ratio)
        ));
    }
    j.push_str("    ],\n");
    j.push_str("    \"z4_loop_orbits\": [\n");
    for (idx, st) in z4_orbit_stats.iter().enumerate() {
        let comma = if idx + 1 < z4_orbit_stats.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"length\": {}, \"raw_rooted_nb_loops\": {}, \"oriented_orbits\": {}, \"unoriented_orbits\": {}, \"compression_ratio\": {}}}{comma}\n",
            st.length,
            st.raw_rooted_nb_loops,
            st.oriented_orbits,
            st.unoriented_orbits,
            fmt_f64(st.compression_ratio)
        ));
    }
    j.push_str("    ]\n");
    j.push_str("  },\n");

    // Part 2 JSON
    j.push_str("  \"part2_sd_and_rp_structure\": {\n");
    j.push_str("    \"d4_su2_plaquette_sd_multiplicities\": {\"empty\": 1, \"w4_a\": 3, \"w4_b\": 3, \"w4_rhomb\": 1, \"w_p2\": 1, \"w6_a\": 3, \"w6_b\": 3, \"w6_rhomb\": 1},\n");
    j.push_str(&format!(
        "    \"d4_l4_sd_triangle_multiplicities\": {{\"w4_a\": {}, \"w4_b\": {}, \"w4_rhomb\": {}, \"w4_sq\": {}}},\n",
        tri_mult_a, tri_mult_b, tri_mult_r, tri_mult_sq
    ));
    j.push_str("    \"compact_sdp_vars\": 13,\n");
    j.push_str("    \"expanded_sdp_vars\": 19,\n");
    j.push_str("    \"z4_expanded_sdp_vars\": 14,\n");
    j.push_str(&format!(
        "    \"z4_l6_sd_plaquette_multiplicities\": {{\"w6_bent\": {}, \"w6_rect\": {}}},\n",
        z4_plaq_mult_bent, z4_plaq_mult_rect
    ));
    j.push_str("    \"d4_su3_sdp_vars\": 11,\n");
    j.push_str("    \"d4_su_inf_sdp_vars\": 13\n");
    j.push_str("  },\n");

    // Part 3 & 4 JSON: Sweep rows
    j.push_str("  \"part3_and_4_bootstrap_vs_mc_sweep\": [\n");
    for (idx, row) in sweep_rows.iter().enumerate() {
        let (
            bn,
            bd,
            beta,
            c_fp_lo,
            c_fp_hi,
            c_rat_lo,
            c_rat_hi,
            e_rat_lo,
            e_rat_hi,
            comb_lo,
            comb_hi,
            gb_lo,
            rh_lo,
            rh_hi,
            inf_lo,
            inf_hi,
            su3_lo,
            su3_hi,
            z4c_exp_lo,
            z4c_exp_hi,
            z4c_comb_lo,
            z4c_comb_hi,
            z4b_exp_lo,
            z4b_exp_hi,
            z4b_comb_lo,
            z4b_comb_hi,
            mc,
            in_c,
            in_e,
            in_comb,
            sig_lo,
            sig_hi,
            (lo_n, lo_d),
            (hi_n, hi_d),
        ) = row;
        let comma = if idx + 1 < sweep_rows.len() { "," } else { "" };
        let sig_hi_str = if sig_hi.is_finite() {
            fmt_f64(*sig_hi)
        } else {
            "null".to_string()
        };
        j.push_str("    {\n");
        j.push_str(&format!("      \"beta_num\": {bn}, \"beta_den\": {bd}, \"beta\": {},\n", fmt_f64(*beta)));
        j.push_str(&format!(
            "      \"d4_su2_compact_fp\": [{}, {}],\n",
            fmt_f64(*c_fp_lo),
            fmt_f64(*c_fp_hi)
        ));
        j.push_str(&format!(
            "      \"d4_su2_compact_rat\": [{}, {}],\n",
            fmt_f64(*c_rat_lo),
            fmt_f64(*c_rat_hi)
        ));
        j.push_str(&format!(
            "      \"d4_su2_expanded_rat\": [{}, {}],\n",
            fmt_f64(*e_rat_lo),
            fmt_f64(*e_rat_hi)
        ));
        j.push_str(&format!(
            "      \"d4_su2_expanded_rat_exact\": {{\"lo_num\": \"{lo_n}\", \"lo_den\": \"{lo_d}\", \"hi_num\": \"{hi_n}\", \"hi_den\": \"{hi_d}\"}},\n"
        ));
        j.push_str(&format!(
            "      \"d4_su2_expanded_width\": {},\n",
            fmt_f64(e_rat_hi - e_rat_lo)
        ));
        j.push_str(&format!(
            "      \"d4_su2_gibbs_bogoliubov_lo\": {},\n",
            fmt_f64(*gb_lo)
        ));
        j.push_str(&format!(
            "      \"d4_su2_combined_certified\": [{}, {}],\n",
            fmt_f64(*comb_lo),
            fmt_f64(*comb_hi)
        ));
        j.push_str(&format!(
            "      \"d4_su2_combined_width\": {},\n",
            fmt_f64(comb_hi - comb_lo)
        ));
        j.push_str(&format!(
            "      \"d4_su2_rhombus_bracket\": [{}, {}],\n",
            fmt_f64(*rh_lo),
            fmt_f64(*rh_hi)
        ));
        j.push_str(&format!(
            "      \"d4_su2_sigma_plaquette_bracket\": [{}, {sig_hi_str}],\n",
            fmt_f64(*sig_lo)
        ));
        j.push_str(&format!(
            "      \"d4_su_inf_bracket\": [{}, {}],\n",
            fmt_f64(*inf_lo),
            fmt_f64(*inf_hi)
        ));
        j.push_str(&format!(
            "      \"d4_su3_bracket\": [{}, {}],\n",
            fmt_f64(*su3_lo),
            fmt_f64(*su3_hi)
        ));
        j.push_str(&format!(
            "      \"z4_su2_continuum_beta\": {},\n",
            fmt_f64(2.0 * (*beta))
        ));
        j.push_str(&format!(
            "      \"z4_su2_continuum_expanded_rat\": [{}, {}],\n",
            fmt_f64(*z4c_exp_lo),
            fmt_f64(*z4c_exp_hi)
        ));
        j.push_str(&format!(
            "      \"z4_su2_continuum_combined\": [{}, {}],\n",
            fmt_f64(*z4c_comb_lo),
            fmt_f64(*z4c_comb_hi)
        ));
        j.push_str(&format!(
            "      \"z4_su2_continuum_width\": {},\n",
            fmt_f64(z4c_comb_hi - z4c_comb_lo)
        ));
        j.push_str(&format!(
            "      \"z4_su2_bare_expanded_rat\": [{}, {}],\n",
            fmt_f64(*z4b_exp_lo),
            fmt_f64(*z4b_exp_hi)
        ));
        j.push_str(&format!(
            "      \"z4_su2_bare_combined\": [{}, {}],\n",
            fmt_f64(*z4b_comb_lo),
            fmt_f64(*z4b_comb_hi)
        ));
        j.push_str(&format!(
            "      \"z4_su2_bare_width\": {},\n",
            fmt_f64(z4b_comb_hi - z4b_comb_lo)
        ));
        j.push_str(&format!(
            "      \"mc_l4_d4_su2\": {{\"u_p_mean\": {}, \"u_p_err\": {}, \"u_p_cold\": {}, \"u_p_hot\": {}, \"hot_cold_diff\": {}, \"w4_a\": {}, \"w4_b\": {}, \"w4_rhomb\": {}, \"w4_sq\": {}, \"w_p2\": {}, \"w6_a\": {}, \"w6_b\": {}, \"w6_rhomb\": {}, \"w6_hex\": {}, \"sd_p_residual\": {}}},\n",
            fmt_f64(mc.u_p_mean),
            fmt_f64(mc.u_p_err),
            fmt_f64(mc.u_p_cold),
            fmt_f64(mc.u_p_hot),
            fmt_f64(mc.hot_cold_diff),
            fmt_f64(mc.w4_a),
            fmt_f64(mc.w4_b),
            fmt_f64(mc.w4_rhomb),
            fmt_f64(mc.w4_sq),
            fmt_f64(mc.w_p2),
            fmt_f64(mc.w6_a),
            fmt_f64(mc.w6_b),
            fmt_f64(mc.w6_rhomb),
            fmt_f64(mc.w6_hex),
            fmt_f64(mc.sd_p_residual),
        ));
        j.push_str(&format!(
            "      \"mc_inside_compact_rat\": {in_c}, \"mc_inside_expanded_rat\": {in_e}, \"mc_inside_combined\": {in_comb}\n"
        ));
        j.push_str(&format!("    }}{comma}\n"));
    }
    j.push_str("  ],\n");

    // Explicit full 21-block rational dual LDL^T certificates (verified in Rust + TS BigInt)
    j.push_str("  \"lean_rational_dual_certificates\": [\n");
    for (idx, (bn, bd, clo, chi)) in lean_cert_entries.iter().enumerate() {
        let comma = if idx + 1 < lean_cert_entries.len() { "," } else { "" };
        j.push_str("    {\n");
        j.push_str(&format!(
            "      \"beta_num\": {bn}, \"beta_den\": {bd}, \"beta\": {},\n",
            fmt_f64((*bn as f64) / (*bd as f64))
        ));
        j.push_str("      \"lower_cert\":\n");
        j.push_str(&serialize_cert_json(clo, "      "));
        j.push_str(",\n      \"upper_cert\":\n");
        j.push_str(&serialize_cert_json(chi, "      "));
        j.push_str(&format!("\n    }}{comma}\n"));
    }
    j.push_str("  ],\n");

    // Sparse active-block rational dual LDL^T certificates verified directly inside the Lean 4.35.0 kernel via Theorem 3
    j.push_str("  \"lean_kernel_sparse_certificates\": [\n");
    for (idx, (bn, bd, act_lo, slo, act_hi, shi)) in lean_sparse_entries.iter().enumerate() {
        let comma = if idx + 1 < lean_sparse_entries.len() { "," } else { "" };
        let al_str: Vec<String> = act_lo.iter().map(|v| v.to_string()).collect();
        let ah_str: Vec<String> = act_hi.iter().map(|v| v.to_string()).collect();
        j.push_str("    {\n");
        j.push_str(&format!(
            "      \"beta_num\": {bn}, \"beta_den\": {bd}, \"beta\": {},\n",
            fmt_f64((*bn as f64) / (*bd as f64))
        ));
        j.push_str(&format!("      \"lower_active_block_indices\": [{}],\n", al_str.join(", ")));
        j.push_str("      \"lower_cert\":\n");
        j.push_str(&serialize_cert_json(slo, "      "));
        j.push_str(&format!(",\n      \"upper_active_block_indices\": [{}],\n", ah_str.join(", ")));
        j.push_str("      \"upper_cert\":\n");
        j.push_str(&serialize_cert_json(shi, "      "));
        j.push_str(&format!("\n    }}{comma}\n"));
    }
    j.push_str("  ],\n");

    // Summary & honest Tier C boundary
    j.push_str("  \"summary\": {\n");
    j.push_str(&format!(
        "    \"all_mc_inside_compact_rat_brackets\": {all_mc_inside_compact_rat},\n"
    ));
    j.push_str(&format!(
        "    \"all_mc_inside_expanded_rat_brackets\": {all_mc_inside_expanded},\n"
    ));
    j.push_str(&format!(
        "    \"all_mc_inside_combined_brackets\": {all_mc_inside_combined},\n"
    ));
    j.push_str("    \"tier_c_open\": [\"infinite_perimeter_loop_hierarchy_L_to_infinity\", \"continuum_scaling_a_to_0_plus\", \"positive_mass_gap_Delta_gt_0\"]\n");
    j.push_str("  }\n");
    j.push_str("}\n");

    if !out_path.is_empty() {
        let mut f = File::create(&out_path).expect("Failed to create output JSON");
        f.write_all(j.as_bytes()).expect("Failed to write JSON");
    }

    // Concise human-readable summary to stdout
    println!("=== d4-loop-bootstrap-sdp ({mode}) | {wall_ms:.1} ms ===");
    println!(
        "D4 geometry: {} roots, {} links/site, {} tri/link, {} tri incident/site, {} unique tri/site | |W(F4)|={} = {}x |B4|={}",
        incidence.num_roots,
        incidence.undirected_links_per_site,
        incidence.triangles_per_link,
        incidence.unoriented_triangles_incident_per_site,
        incidence.unique_triangles_per_site,
        incidence.wf4_order,
        incidence.symmetry_ratio,
        incidence.b4_order
    );
    for st in &d4_orbit_stats {
        println!(
            "  D4 L={}: raw={} -> oriented={} unoriented={} ({:.1}x compression)",
            st.length, st.raw_rooted_nb_loops, st.oriented_orbits, st.unoriented_orbits, st.compression_ratio
        );
    }
    for st in &z4_orbit_stats {
        println!(
            "  Z4 L={}: raw={} -> oriented={} unoriented={} ({:.1}x compression)",
            st.length, st.raw_rooted_nb_loops, st.oriented_orbits, st.unoriented_orbits, st.compression_ratio
        );
    }
    println!(
        "L=4 SD tri mults: w4_a={}, w4_b={}, w4_rhomb={}, w4_sq={} | Z4 L=6 SD plaq mults: bent={}, rect={}",
        tri_mult_a, tri_mult_b, tri_mult_r, tri_mult_sq, z4_plaq_mult_bent, z4_plaq_mult_rect
    );
    println!("beta   | D4 combined [lo,hi] (w)  | Z4 cont(2b) [lo,hi] (w) | Z4 bare(b) (w) | MC L=4 <P> +/- err  | w4_a/w4_b | SD_res");
    for row in &sweep_rows {
        let (
            _, _, beta, _, _, _, _, _, _, comb_lo, comb_hi, _, _, _, _, _, _, _, _, _, z4c_lo,
            z4c_hi, _, _, z4b_lo, z4b_hi, mc, in_c, in_e, in_comb, _, _, _, _,
        ) = row;
        let ratio_ab = if mc.w4_b.abs() > 1e-9 { mc.w4_a / mc.w4_b } else { 0.0 };
        println!(
            "{beta:5.2}  | [{comb_lo:+.4},{comb_hi:+.4}] ({:.4}) | [{z4c_lo:+.4},{z4c_hi:+.4}] ({:.4}) | {:.4} | {:+.5}+/-{:.5} {}{}{} | {:5.2}     | {:+.2e}",
            comb_hi - comb_lo,
            z4c_hi - z4c_lo,
            z4b_hi - z4b_lo,
            mc.u_p_mean,
            mc.u_p_err,
            if *in_c { "C" } else { "!" },
            if *in_e { "E" } else { "!" },
            if *in_comb { "G" } else { "!" },
            ratio_ab,
            mc.sd_p_residual,
        );
    }
    println!("Sparse Lean-kernel active certificates:");
    for (bn, bd, act_lo, slo, act_hi, shi) in &lean_sparse_entries {
        println!(
            "  beta={bn}/{bd}: lo={:+.6} (active={:?}, res={:.2e}) | hi={:+.6} (active={:?}, res={:.2e})",
            slo.bound_f64,
            act_lo,
            slo.max_abs_unabsorbed_residual,
            -shi.bound_f64,
            act_hi,
            shi.max_abs_unabsorbed_residual
        );
    }
    assert!(
        all_mc_inside_compact_rat && all_mc_inside_expanded && all_mc_inside_combined,
        "Live MC plaquette violated a rigorous SDP bootstrap bracket!"
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_d4_incidence_and_wf4_order() {
        let inc = audit_d4_incidence();
        assert_eq!(inc.num_roots, 24);
        assert_eq!(inc.triangles_per_link, 8);
        assert_eq!(inc.unoriented_triangles_incident_per_site, 96);
        assert_eq!(inc.unique_triangles_per_site, 32);
        assert_eq!(inc.wf4_order, 1152);
        assert_eq!(inc.b4_order, 384);
        let sym = RootSymmetryTable::build();
        assert_eq!(sym.wf4_root_perms.len(), 1152);
        assert_eq!(sym.b4_z4_perms.len(), 384);
    }

    #[test]
    fn test_su2_mandelstam_exact_on_quaternions() {
        let mut rng = Rng::from_seed(0x1234_5678);
        for _ in 0..200 {
            let a = Quat::random_haar(&mut rng);
            let b = Quat::random_haar(&mut rng);
            // 2 W(A) W(B) = W(A B) + W(A B^{-1})
            let lhs = 2.0 * a.a0 * b.a0;
            let rhs = a.mul(b).a0 + a.mul(b.dag()).a0;
            assert!((lhs - rhs).abs() < 1e-13);
        }
    }

    #[test]
    fn test_exact_rational_ldlt() {
        // Positive definite 3x3 Hilbert-like rational matrix [[2, 1, 0], [1, 2, 1], [0, 1, 2]]
        let m = vec![
            vec![BigRat::from_int(2), BigRat::from_int(1), BigRat::from_int(0)],
            vec![BigRat::from_int(1), BigRat::from_int(2), BigRat::from_int(1)],
            vec![BigRat::from_int(0), BigRat::from_int(1), BigRat::from_int(2)],
        ];
        let (_, d) = exact_rational_ldlt_verify(&m).expect("PD matrix must pass exact LDL^T");
        assert_eq!(d[0], BigRat::from_int(2));
        assert_eq!(d[1], BigRat::from_i128(3, 2));
        assert_eq!(d[2], BigRat::from_i128(4, 3));

        // Indefinite matrix must fail
        let bad = vec![
            vec![BigRat::from_int(1), BigRat::from_int(2)],
            vec![BigRat::from_int(2), BigRat::from_int(1)],
        ];
        assert!(exact_rational_ldlt_verify(&bad).is_err());
    }

    #[test]
    fn test_compact_sdp_soundness_and_dual_cert() {
        let p_lo = build_d4_su2_expanded_sdp(1, 1, 2, 1, 1, 0, false);
        let s_lo = solve_sdp_hrvw(&p_lo, 100);
        assert!(s_lo.primal_res < 1e-5 && s_lo.dual_res < 1e-5);
        let cert_lo =
            extract_exact_rational_dual_certificate(&p_lo, &s_lo, 1_000_000, 100_000, 1_000_000);
        assert!(cert_lo.exact_ldlt_verified);
        assert!(cert_lo.bound_f64 <= s_lo.primal_obj + 1e-7);

        let p_hi = build_d4_su2_expanded_sdp(1, 1, 2, 1, 1, 0, true);
        let s_hi = solve_sdp_hrvw(&p_hi, 100);
        let cert_hi =
            extract_exact_rational_dual_certificate(&p_hi, &s_hi, 1_000_000, 100_000, 1_000_000);
        assert!(cert_hi.exact_ldlt_verified);
        let hi_bound = -cert_hi.bound_f64;
        assert!(cert_lo.bound_f64 < hi_bound);
        assert!(cert_lo.bound_f64 > 0.04 && hi_bound < 0.76);
    }

    #[test]
    fn test_d4_mc_strong_coupling_and_sd() {
        let lat = D4Torus::new(4);
        // Verify per-direction staple_pair_class has exact (1, 3, 3, 1) counts for all 12 directions
        for d in 0..12 {
            for i in 0..8 {
                let mut cnt = [0usize; 4];
                for j in 0..8 {
                    cnt[lat.staple_pair_class[d][i][j] as usize] += 1;
                }
                assert_eq!(cnt, [1, 3, 3, 1]);
            }
        }
        let m = run_d4_su2_mc_at_beta(&lat, 0.20, 60, 120, 0xCAFE_BABE);
        // Leading strong-coupling: u_P ~ beta/4 = 0.05; w4_a ~ 2*(beta/4)^2 = 0.0050, w4_b ~ (beta/4)^2 = 0.0025
        assert!((m.u_p_mean - 0.05).abs() < 0.015);
        assert!(m.w4_a > 1.4 * m.w4_b && m.w4_a < 2.6 * m.w4_b, "Expected w4_a ~ 2 w4_b at beta=0.20, got w4_a={}, w4_b={}", m.w4_a, m.w4_b);
        assert!(m.sd_p_residual.abs() < 0.01);
        assert!(m.hot_cold_diff < 0.02);
    }

    #[test]
    fn test_heatbath_f_strictly_concave() {
        // Verify f''(z) < 0 strictly across z in (0, 64] for beta in {0.2, 0.5, 1.0, 2.0, 6.0}
        // via both finite-difference monotonicity of f'(z) and exact analytic d^2f/dz^2 < 0.
        for &beta in &[0.20f64, 0.50, 1.00, 2.00, 6.00] {
            let mut prev_df = 0.25 * beta;
            for step in 1..=640 {
                let z = (step as f64) * 0.1;
                let (_f, df) = heatbath_f_and_df(beta, z);
                assert!(df > 0.0 && df < prev_df, "df/dz not strictly decreasing at beta={beta}, z={z}");
                prev_df = df;
                // Analytic sign of d/dx(1 - 2r/x - r^2) = 2(r^3 + 4 r^2/x - r + 4 r/x^2 - 1/x) < 0
                let x = beta * z.sqrt();
                let r = bessel_i2_over_i1(x);
                let d2_num = r * r * r + 4.0 * r * r / x - r + 4.0 * r / (x * x) - 1.0 / x;
                assert!(d2_num < 0.0, "Analytic f''(z) >= 0 at beta={beta}, z={z}: {d2_num}");
            }
        }
    }
}
