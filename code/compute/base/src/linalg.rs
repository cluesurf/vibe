//! Audited pure-Rust linear algebra helpers backed by `faer` and `nalgebra`.

use faer::{Mat, Side};
use nalgebra::{DMatrix, DVector};
use num_complex::Complex64;

/// Symmetric real eigendecomposition `(eigenvalues_ascending, eigenvectors_row_major)`.
/// Column `k` of the returned `n x n` row-major eigenvector matrix corresponds to `eigenvalues[k]`.
pub fn symmetric_eigen_sorted(n: usize, row_major: &[f64]) -> (Vec<f64>, Vec<f64>) {
    assert_eq!(row_major.len(), n * n, "expected n*n row-major matrix");
    if n == 0 {
        return (Vec::new(), Vec::new());
    }
    let a = Mat::from_fn(n, n, |r, c| 0.5 * (row_major[r * n + c] + row_major[c * n + r]));
    let eig = a.selfadjoint_eigendecomposition(Side::Lower);
    let s = eig.s().column_vector();
    let u = eig.u();

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| s[i].total_cmp(&s[j]));

    let mut vals = Vec::with_capacity(n);
    let mut vecs = vec![0.0f64; n * n];
    for (col_out, &col_in) in order.iter().enumerate() {
        vals.push(s[col_in]);
        for r in 0..n {
            vecs[r * n + col_out] = u[(r, col_in)];
        }
    }
    (vals, vecs)
}

/// Real symmetric eigenvalues sorted ascending via `faer`.
pub fn symmetric_eigenvalues(n: usize, row_major: &[f64]) -> Vec<f64> {
    symmetric_eigen_sorted(n, row_major).0
}

/// Hermitian complex eigenvalues sorted ascending via `faer`.
pub fn hermitian_eigenvalues(n: usize, row_major: &[Complex64]) -> Vec<f64> {
    assert_eq!(row_major.len(), n * n, "expected n*n row-major matrix");
    if n == 0 {
        return Vec::new();
    }
    let a = Mat::from_fn(n, n, |r, c| {
        let v = 0.5 * (row_major[r * n + c] + row_major[c * n + r].conj());
        faer::complex_native::c64::new(v.re, v.im)
    });
    let eig = a.selfadjoint_eigendecomposition(Side::Lower);
    let s = eig.s().column_vector();
    let mut vals: Vec<f64> = (0..n).map(|i| s[i].re).collect();
    vals.sort_by(|a, b| a.total_cmp(b));
    vals
}

/// Solves a dense real linear system `A x = b` via `nalgebra` LU with partial pivoting.
pub fn solve_linear_real(n: usize, a_row_major: &[f64], b: &[f64]) -> Option<Vec<f64>> {
    assert_eq!(a_row_major.len(), n * n);
    assert_eq!(b.len(), n);
    let mat = DMatrix::from_row_slice(n, n, a_row_major);
    let rhs = DVector::from_row_slice(b);
    mat.lu().solve(&rhs).map(|x| x.as_slice().to_vec())
}

/// Solves a dense complex linear system `A x = b` via `nalgebra` LU with partial pivoting.
pub fn solve_linear_complex(
    n: usize,
    a_row_major: &[Complex64],
    b: &[Complex64],
) -> Option<Vec<Complex64>> {
    assert_eq!(a_row_major.len(), n * n);
    assert_eq!(b.len(), n);
    let mat = DMatrix::from_row_slice(n, n, a_row_major);
    let rhs = DVector::from_row_slice(b);
    mat.lu().solve(&rhs).map(|x| x.as_slice().to_vec())
}

/// Solves symmetric positive-definite `A x = b` via `nalgebra` Cholesky factorization.
pub fn cholesky_solve_real(n: usize, a_row_major: &[f64], b: &[f64]) -> Option<Vec<f64>> {
    assert_eq!(a_row_major.len(), n * n);
    assert_eq!(b.len(), n);
    let mat = DMatrix::from_row_slice(n, n, a_row_major);
    let rhs = DVector::from_row_slice(b);
    mat.cholesky().map(|chol| chol.solve(&rhs).as_slice().to_vec())
}

/// Computes dense real matrix inverse via `nalgebra`.
pub fn invert_real(n: usize, a_row_major: &[f64]) -> Option<Vec<f64>> {
    assert_eq!(a_row_major.len(), n * n);
    let mat = DMatrix::from_row_slice(n, n, a_row_major);
    mat.try_inverse().map(|inv| {
        let mut out = Vec::with_capacity(n * n);
        for r in 0..n {
            for c in 0..n {
                out.push(inv[(r, c)]);
            }
        }
        out
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn symmetric_eigen_and_cholesky_and_lu() {
        let a = [4.0, 1.0, 1.0, 3.0];
        let (vals, vecs) = symmetric_eigen_sorted(2, &a);
        // Eigenvalues of [[4,1],[1,3]] are (7 - sqrt(5))/2 and (7 + sqrt(5))/2.
        let s5 = 5.0f64.sqrt();
        assert!((vals[0] - (7.0 - s5) * 0.5).abs() < 1e-13);
        assert!((vals[1] - (7.0 + s5) * 0.5).abs() < 1e-13);
        // Check A v0 = lambda0 v0
        let v0 = [vecs[0], vecs[2]];
        assert!((a[0] * v0[0] + a[1] * v0[1] - vals[0] * v0[0]).abs() < 1e-13);

        let b = [1.0, 2.0];
        let x_chol = cholesky_solve_real(2, &a, &b).unwrap();
        let x_lu = solve_linear_real(2, &a, &b).unwrap();
        assert!((x_chol[0] - 1.0 / 11.0).abs() < 1e-13);
        assert!((x_chol[1] - 7.0 / 11.0).abs() < 1e-13);
        assert!((x_lu[0] - x_chol[0]).abs() < 1e-13);
    }

    #[test]
    fn hermitian_eigen_pauli_y() {
        let i = Complex64::i();
        let sy = [Complex64::ZERO, -i, i, Complex64::ZERO];
        let vals = hermitian_eigenvalues(2, &sy);
        assert!((vals[0] + 1.0).abs() < 1e-13);
        assert!((vals[1] - 1.0).abs() < 1e-13);
    }
}
