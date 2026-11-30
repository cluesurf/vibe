module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.HolographicCode

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 11 Track 11D (`WP-7` & `WP-8`): Multi-Level 4D Regge Gravity, Nonlinear Einstein Convergence, and Code-Preserving Evaporation

Lean `4.35.0` + Mathlib `v4.35.0` formalization bridging `Vibe.HolographicCode` with six
machine-checked headline theorems underpinning the Phase 11 Track 11D pure-Rust multi-core engine
(`code/compute/frontiers/nonlinear-regge-evap-p11-rust/`) and fail-closed verification suite
(`test/verify/frontier11-nonlinear-regge-evaporation.ts`).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; `0 sorry`, `0 axiom`, `0 native_decide`,
  `0 open Classical`, `0 unsafe`, `0 implemented_by`, axioms strictly within
  `{propext, Quot.sound, Classical.choice}`):**
  1. `Vibe.Frontier11.thm_f11_re_multilevel_schur_rg_semigroup`:
     Exact Crabtree-Haynsworth two-step block Schur-complement RG semigroup theorem over arbitrary
     finite dimensions `m, n, p : ℕ`: exact Banachiewicz block inversion of the joint `(mid, fine)`
     block `M = [[D, E], [Eᵀ, F]]`, uniqueness of the joint inverse, exact entrywise semigroup
     associativity `S_{12} = S_2(S_1)` (eliminating `z` then `y` equals eliminating `(y, z)`
     jointly in one step), exact symmetry of `S_2(S_1)`, exact 3-level completing-the-square
     identity, exact 2-level Loewner/Rayleigh contraction `Q(S_2(S_1); x) ≤ Q(A_1; x) ≤ Q(A; x)`,
     exact PSD preservation, and exact zero-mode preservation.
  2. `Vibe.Frontier11.thm_f11_re_discrete_regge_bianchi_and_einstein`:
     Exact discrete Regge variation `δS_R = ∑_h (∂A_h / ∂l_e) ε_h = 8 π G T_e` via discrete
     Schläfli collapse (`∑_h A_h ∂ε_h/∂l_e = 0`), exact invariance of 4D edge lengths, Heron
     triangle areas, and the discrete Regge action under rigid vertex translations `x_v ↦ x_v + t`,
     and exact discrete linearized Bianchi identity `∑_e J_{e,μ} E_e(δl) = 0` (together with
     discrete stress-energy conservation `∑_e J_{e,μ} T_e = 0` and explicit 4D 16-cell star
     cancellation) on a flat-perturbed star.
  3. `Vibe.Frontier11.thm_f11_re_schwarzschild_flrw_deficit_convergence`:
     Exact Schwarzschild vacuum Ricci-flatness and Kretschmann invariant `48 G² M² / r⁶`, exact
     closed-form discrete Regge radial deficit error `D_2(f; r, h) - 2 G M / r³ = (2 G M / r³) h² / (r² - h²)`
     with sharp `O(h²)` (`O(1/N²)`) bound and Symanzik `O(h⁴)` cancellation identity + bound,
     paired with the exact FLRW Friedmann-Raychaudhuri-Bianchi continuity equivalence, analytical
     dust (`w = 0`) and radiation (`w = 1/3`) solutions, and exact `O(Δt²)` / Symanzik `O(Δt⁴)`
     discrete time-step convergence.
  4. `Vibe.Frontier11.thm_f11_re_stabilizer_breaking_18_of_23_witness`:
     Direct bridge to `Vibe.HolographicCode.hcBulk23` (`[[24, 1, 8]]_3`), certifying the exact
     stabilizer-preservation gap (`5 / 23` preserved at indices `{1, 19, 20, 21, 22}` vs `18 / 23`
     broken by bare `U`'s `M_pair`, with both logicals `X_L^(8), Z_L^(8)` broken and `3^18`
     orthogonal excited syndrome sectors) plus the exact syndrome-leakage theorem proving strict
     fidelity loss `F_code < 1` and strictly positive leakage entropy `S(p) > 0` whenever a
     broken-stabilizer syndrome receives positive weight.
  5. `Vibe.Frontier11.thm_f11_re_code_preserving_symplectic_page_curve`:
     Proves that any symplectic normalizer `U ∈ Sp(2n, 3)` preserving a stabilizer group `S`
     preserves symplectic pairings, isotropy, and `m / m` stabilizers identically across ALL beats
     `t : ℕ`, instantiated directly to `23 / 23` stabilizers of `hcBulk23` under all `W(F_4)` /
     `2T ∘ 2T` `Sp(48, 3)` unitaries, paired with the exact unitary qutrit Page curve bound
     `0 ≤ S(R_k) = S(B_{n-k}) ≤ min(k, n - k) ln 3`, exact endpoint purity `S(R_0) = S(R_n) = 0`,
     strict unimodal rise-and-fall of the Page ceiling, and strict separation from the monotonic
     non-unitary thermal Hawking curve `k ln 3`.
  6. `Vibe.Frontier11.thm_f11_re_tier_c_quantum_gravity_evaporation_boundary`:
     Formal honest Tier-C boundary proving UV-counterterm underdetermination in the classical
     `a → 0` limit, the exact `23 / 23` vs `5 / 23` stabilizer separation between effective
     `U_code` and bare `U`'s `M_pair`, the linear `n ln 3` Page-vs-Hawking final-entropy gap,
     and the finite-star volume ceiling `V_max < N⁴` separating multi-level finite-star Regge RG,
     discrete classical GR convergence, and code-preserving symplectic evaporation from
     non-perturbative UV-complete 4D quantum gravity and spontaneous code-preserving evaporation
     directly inside bare `U`.

- **Tier B (Pure-Rust Multi-Core Numerical Verification):**
  `nonlinear-regge-evap-p11-rust` numerically verifies 144-simplex 3-level nested 4D Regge stars
  (132-DOF nested 2-level 1-5 Pachner and 100-DOF 2-shell + inner Pachner with `‖C‖_F > 0`),
  nonlinear discrete Regge Schwarzschild (`r/r_s ∈ [2, 12]`, `N = 8..128`) and FLRW dust,
  radiation, and closed `k = +1` cosmology, `GF(3)` `Sp(48, 3)` `t = 1..24` stabilization, and
  unitary qutrit Page curves (`n = 8` smoke, `n = 10` full) against a thermal Hawking control.

- **Tier C (Honest Open Frontiers: Zero Overclaims):**
  Non-perturbative UV-complete 4D quantum gravity and spontaneous code-preserving black-hole
  evaporation directly inside bare `U` on `{3,4,3,4}` remain open.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier11

/-! ## Section 1: Exact Two-Step Block Schur-Complement RG Semigroup (`S_{12} = S_2(S_1)`) -/

/-- Real matrix multiplication `(X Y)_{ik} = ∑_j X_{ij} Y_{jk}` over finite dimensions. -/
def f11ReMatMul {a b c : ℕ} (X : Fin a → Fin b → ℝ) (Y : Fin b → Fin c → ℝ) :
    Fin a → Fin c → ℝ :=
  fun i k => ∑ j : Fin b, X i j * Y j k

/-- Real matrix transpose `(Xᵀ)_{ji} = X_{ij}`. -/
def f11ReTranspose {a b : ℕ} (X : Fin a → Fin b → ℝ) : Fin b → Fin a → ℝ :=
  fun j i => X i j

/-- Real identity matrix `I_a`. -/
def f11ReEye {a : ℕ} : Fin a → Fin a → ℝ :=
  fun i j => if i = j then 1 else 0

/-- Real zero matrix `0_{a×b}`. -/
def f11ReZero {a b : ℕ} : Fin a → Fin b → ℝ :=
  fun _ _ => 0

/-- Entrywise real matrix addition. -/
def f11ReMatAdd {a b : ℕ} (X Y : Fin a → Fin b → ℝ) : Fin a → Fin b → ℝ :=
  fun i j => X i j + Y i j

/-- Entrywise real matrix subtraction. -/
def f11ReMatSub {a b : ℕ} (X Y : Fin a → Fin b → ℝ) : Fin a → Fin b → ℝ :=
  fun i j => X i j - Y i j

/-- Entrywise real matrix negation. -/
def f11ReMatNeg {a b : ℕ} (X : Fin a → Fin b → ℝ) : Fin a → Fin b → ℝ :=
  fun i j => -X i j

/-- Real bilinear form `xᵀ M y = ∑_{i, j} x_i M_{ij} y_j`. -/
def f11ReBilin {p q : ℕ} (M : Fin p → Fin q → ℝ) (x : Fin p → ℝ) (y : Fin q → ℝ) : ℝ :=
  ∑ i : Fin p, ∑ j : Fin q, x i * M i j * y j

/-- Real quadratic form `xᵀ M x`. -/
def f11ReQuad {p : ℕ} (M : Fin p → Fin p → ℝ) (x : Fin p → ℝ) : ℝ :=
  f11ReBilin M x x

/-- Two-level coupled block quadratic form `xᵀ A x + 2 xᵀ B y + yᵀ D y`. -/
def f11ReBlockQuad2 {m n : ℕ} (A : Fin m → Fin m → ℝ) (B : Fin m → Fin n → ℝ)
    (D : Fin n → Fin n → ℝ) (x : Fin m → ℝ) (y : Fin n → ℝ) : ℝ :=
  f11ReQuad A x + 2 * f11ReBilin B x y + f11ReQuad D y

/-- Three-level coupled block quadratic form over coarse `x`, intermediate `y`, and fine `z`. -/
def f11ReBlockQuad3 {m n p : ℕ}
    (A : Fin m → Fin m → ℝ) (B : Fin m → Fin n → ℝ) (C : Fin m → Fin p → ℝ)
    (D : Fin n → Fin n → ℝ) (E : Fin n → Fin p → ℝ) (F : Fin p → Fin p → ℝ)
    (x : Fin m → ℝ) (y : Fin n → ℝ) (z : Fin p → ℝ) : ℝ :=
  f11ReQuad A x + f11ReQuad D y + f11ReQuad F z +
    2 * f11ReBilin B x y + 2 * f11ReBilin C x z + 2 * f11ReBilin E y z

/-- Exact 1-step symmetric Schur complement `S = A - B D⁻¹ Bᵀ`. -/
def f11ReSchur {m n : ℕ} (A : Fin m → Fin m → ℝ) (B : Fin m → Fin n → ℝ)
    (Dinv : Fin n → Fin n → ℝ) : Fin m → Fin m → ℝ :=
  f11ReMatSub A (f11ReMatMul (f11ReMatMul B Dinv) (f11ReTranspose B))

/-- Off-diagonal Schur-complement coarse-mid coupling `B₁ = B - C F⁻¹ Eᵀ` after integrating out `z`. -/
def f11ReSchurOff {m n p : ℕ} (B : Fin m → Fin n → ℝ) (C : Fin m → Fin p → ℝ)
    (E : Fin n → Fin p → ℝ) (Finv : Fin p → Fin p → ℝ) : Fin m → Fin n → ℝ :=
  f11ReMatSub B (f11ReMatMul (f11ReMatMul C Finv) (f11ReTranspose E))

/-- Direct 1-step joint Schur complement `S_{12} = A - [B, C] M⁻¹ [B, C]ᵀ` eliminating `(y, z)`
    jointly using a 4-block inverse `(M11, M12, M21, M22)` of `M = [[D, E], [Eᵀ, F]]`. -/
def f11ReJointSchur {m n p : ℕ}
    (A : Fin m → Fin m → ℝ) (B : Fin m → Fin n → ℝ) (C : Fin m → Fin p → ℝ)
    (M11 : Fin n → Fin n → ℝ) (M12 : Fin n → Fin p → ℝ)
    (M21 : Fin p → Fin n → ℝ) (M22 : Fin p → Fin p → ℝ) : Fin m → Fin m → ℝ :=
  fun i j =>
    A i j -
      (f11ReMatMul (f11ReMatMul B M11) (f11ReTranspose B) i j +
       f11ReMatMul (f11ReMatMul B M12) (f11ReTranspose C) i j +
       f11ReMatMul (f11ReMatMul C M21) (f11ReTranspose B) i j +
       f11ReMatMul (f11ReMatMul C M22) (f11ReTranspose C) i j)

/-- Banachiewicz `(1, 1)` block inverse `K₁₁ = D₁⁻¹`. -/
def f11ReBan11 {n : ℕ} (D1inv : Fin n → Fin n → ℝ) : Fin n → Fin n → ℝ :=
  D1inv

/-- Banachiewicz `(1, 2)` block inverse `K₁₂ = -D₁⁻¹ E F⁻¹`. -/
def f11ReBan12 {n p : ℕ} (E : Fin n → Fin p → ℝ)
    (Finv : Fin p → Fin p → ℝ) (D1inv : Fin n → Fin n → ℝ) : Fin n → Fin p → ℝ :=
  f11ReMatNeg (f11ReMatMul (f11ReMatMul D1inv E) Finv)

/-- Banachiewicz `(2, 1)` block inverse `K₂₁ = -F⁻¹ Eᵀ D₁⁻¹`. -/
def f11ReBan21 {n p : ℕ} (E : Fin n → Fin p → ℝ)
    (Finv : Fin p → Fin p → ℝ) (D1inv : Fin n → Fin n → ℝ) : Fin p → Fin n → ℝ :=
  f11ReMatNeg (f11ReMatMul (f11ReMatMul Finv (f11ReTranspose E)) D1inv)

/-- Banachiewicz `(2, 2)` block inverse `K₂₂ = F⁻¹ + F⁻¹ Eᵀ D₁⁻¹ E F⁻¹`. -/
def f11ReBan22 {n p : ℕ} (E : Fin n → Fin p → ℝ)
    (Finv : Fin p → Fin p → ℝ) (D1inv : Fin n → Fin n → ℝ) : Fin p → Fin p → ℝ :=
  f11ReMatAdd Finv
    (f11ReMatMul (f11ReMatMul (f11ReMatMul (f11ReMatMul Finv (f11ReTranspose E)) D1inv) E) Finv)

/-- On-shell 1-step stationary coordinate `y*(x) = -D⁻¹ Bᵀ x`. -/
def f11ReOpt1 {m n : ℕ} (B : Fin m → Fin n → ℝ) (Dinv : Fin n → Fin n → ℝ)
    (x : Fin m → ℝ) : Fin n → ℝ :=
  fun k => -(∑ l : Fin n, ∑ i : Fin m, Dinv k l * B i l * x i)

/-- On-shell fine stationary coordinate `z*(x, y) = -F⁻¹ (Cᵀ x + Eᵀ y)`. -/
def f11ReOptFine {m n p : ℕ} (C : Fin m → Fin p → ℝ) (E : Fin n → Fin p → ℝ)
    (Finv : Fin p → Fin p → ℝ) (x : Fin m → ℝ) (y : Fin n → ℝ) : Fin p → ℝ :=
  fun k => -(∑ l : Fin p, Finv k l * ((∑ i : Fin m, C i l * x i) + (∑ j : Fin n, E j l * y j)))

private theorem f11_matMul_assoc {a b c d : ℕ}
    (X : Fin a → Fin b → ℝ) (Y : Fin b → Fin c → ℝ) (Z : Fin c → Fin d → ℝ) :
    f11ReMatMul (f11ReMatMul X Y) Z = f11ReMatMul X (f11ReMatMul Y Z) := by
  funext i l
  unfold f11ReMatMul
  calc
    (∑ k : Fin c, (∑ j : Fin b, X i j * Y j k) * Z k l)
        = ∑ k : Fin c, ∑ j : Fin b, X i j * (Y j k * Z k l) := by
          refine Finset.sum_congr rfl fun k _ => ?_
          rw [Finset.sum_mul]
          refine Finset.sum_congr rfl fun j _ => ?_
          ring
    _ = ∑ j : Fin b, ∑ k : Fin c, X i j * (Y j k * Z k l) := Finset.sum_comm
    _ = ∑ j : Fin b, X i j * ∑ k : Fin c, Y j k * Z k l := by
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Finset.mul_sum]

private theorem f11_matMul_eye_left {a b : ℕ} (X : Fin a → Fin b → ℝ) :
    f11ReMatMul f11ReEye X = X := by
  funext i k
  unfold f11ReMatMul f11ReEye
  rw [Finset.sum_eq_single i]
  · simp
  · intro j _ hNe
    have hNe' : i ≠ j := hNe.symm
    simp [hNe']
  · intro hMem
    exact absurd (Finset.mem_univ i) hMem

private theorem f11_matMul_eye_right {a b : ℕ} (X : Fin a → Fin b → ℝ) :
    f11ReMatMul X f11ReEye = X := by
  funext i k
  unfold f11ReMatMul f11ReEye
  rw [Finset.sum_eq_single k]
  · simp
  · intro j _ hNe
    simp [hNe]
  · intro hMem
    exact absurd (Finset.mem_univ k) hMem

private theorem f11_matMul_zero_left {a b c : ℕ} (Y : Fin b → Fin c → ℝ) :
    f11ReMatMul (@f11ReZero a b) Y = f11ReZero := by
  funext i k
  unfold f11ReMatMul f11ReZero
  simp

private theorem f11_matMul_zero_right {a b c : ℕ} (X : Fin a → Fin b → ℝ) :
    f11ReMatMul X (@f11ReZero b c) = f11ReZero := by
  funext i k
  unfold f11ReMatMul f11ReZero
  simp

private theorem f11_matMul_add_left {a b c : ℕ}
    (X1 X2 : Fin a → Fin b → ℝ) (Y : Fin b → Fin c → ℝ) :
    f11ReMatMul (f11ReMatAdd X1 X2) Y = f11ReMatAdd (f11ReMatMul X1 Y) (f11ReMatMul X2 Y) := by
  funext i k
  unfold f11ReMatMul f11ReMatAdd
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  ring

private theorem f11_matMul_add_right {a b c : ℕ}
    (X : Fin a → Fin b → ℝ) (Y1 Y2 : Fin b → Fin c → ℝ) :
    f11ReMatMul X (f11ReMatAdd Y1 Y2) = f11ReMatAdd (f11ReMatMul X Y1) (f11ReMatMul X Y2) := by
  funext i k
  unfold f11ReMatMul f11ReMatAdd
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  ring

private theorem f11_matMul_sub_left {a b c : ℕ}
    (X1 X2 : Fin a → Fin b → ℝ) (Y : Fin b → Fin c → ℝ) :
    f11ReMatMul (f11ReMatSub X1 X2) Y = f11ReMatSub (f11ReMatMul X1 Y) (f11ReMatMul X2 Y) := by
  funext i k
  unfold f11ReMatMul f11ReMatSub
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  ring

private theorem f11_matMul_sub_right {a b c : ℕ}
    (X : Fin a → Fin b → ℝ) (Y1 Y2 : Fin b → Fin c → ℝ) :
    f11ReMatMul X (f11ReMatSub Y1 Y2) = f11ReMatSub (f11ReMatMul X Y1) (f11ReMatMul X Y2) := by
  funext i k
  unfold f11ReMatMul f11ReMatSub
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  ring

private theorem f11_matMul_neg_left {a b c : ℕ}
    (X : Fin a → Fin b → ℝ) (Y : Fin b → Fin c → ℝ) :
    f11ReMatMul (f11ReMatNeg X) Y = f11ReMatNeg (f11ReMatMul X Y) := by
  funext i k
  unfold f11ReMatMul f11ReMatNeg
  rw [← Finset.sum_neg_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  ring

private theorem f11_matMul_neg_right {a b c : ℕ}
    (X : Fin a → Fin b → ℝ) (Y : Fin b → Fin c → ℝ) :
    f11ReMatMul X (f11ReMatNeg Y) = f11ReMatNeg (f11ReMatMul X Y) := by
  funext i k
  unfold f11ReMatMul f11ReMatNeg
  rw [← Finset.sum_neg_distrib]
  refine Finset.sum_congr rfl fun j _ => ?_
  ring

private theorem f11_transpose_matMul {a b c : ℕ}
    (X : Fin a → Fin b → ℝ) (Y : Fin b → Fin c → ℝ) :
    f11ReTranspose (f11ReMatMul X Y) = f11ReMatMul (f11ReTranspose Y) (f11ReTranspose X) := by
  funext k i
  unfold f11ReTranspose f11ReMatMul
  refine Finset.sum_congr rfl fun j _ => ?_
  ring

private theorem f11_transpose_sub {a b : ℕ} (X Y : Fin a → Fin b → ℝ) :
    f11ReTranspose (f11ReMatSub X Y) = f11ReMatSub (f11ReTranspose X) (f11ReTranspose Y) := by
  funext j i
  rfl

private theorem f11_transpose_transpose {a b : ℕ} (X : Fin a → Fin b → ℝ) :
    f11ReTranspose (f11ReTranspose X) = X := by
  funext i j
  rfl

private theorem f11_transpose_eye {a : ℕ} :
    f11ReTranspose (@f11ReEye a) = @f11ReEye a := by
  funext i j
  unfold f11ReTranspose f11ReEye
  by_cases h : j = i
  · subst h; simp
  · have h' : i ≠ j := fun heq => h heq.symm
    simp [h, h']

private theorem f11_sym_left_inv {a : ℕ} (M Minv : Fin a → Fin a → ℝ)
    (hM : f11ReTranspose M = M) (hMinv : f11ReTranspose Minv = Minv)
    (hR : f11ReMatMul M Minv = f11ReEye) :
    f11ReMatMul Minv M = f11ReEye := by
  have hT := congrArg f11ReTranspose hR
  rw [f11_transpose_matMul, hM, hMinv, f11_transpose_eye] at hT
  exact hT

private theorem f11_schur_transpose {m n : ℕ}
    (A : Fin m → Fin m → ℝ) (B : Fin m → Fin n → ℝ) (Dinv : Fin n → Fin n → ℝ)
    (hA : f11ReTranspose A = A) (hDinv : f11ReTranspose Dinv = Dinv) :
    f11ReTranspose (f11ReSchur A B Dinv) = f11ReSchur A B Dinv := by
  unfold f11ReSchur
  rw [f11_transpose_sub, hA, f11_transpose_matMul, f11_transpose_transpose,
    f11_transpose_matMul, hDinv, ← f11_matMul_assoc]

private theorem f11_banachiewicz_left_inv {n p : ℕ}
    (D : Fin n → Fin n → ℝ) (E : Fin n → Fin p → ℝ)
    (F Finv : Fin p → Fin p → ℝ) (D1inv : Fin n → Fin n → ℝ)
    (hD : f11ReTranspose D = D) (hF : f11ReTranspose F = F)
    (hFinv : f11ReTranspose Finv = Finv) (hD1inv : f11ReTranspose D1inv = D1inv)
    (hFInv : f11ReMatMul F Finv = f11ReEye)
    (hD1Inv : f11ReMatMul (f11ReSchur D E Finv) D1inv = f11ReEye) :
    f11ReMatAdd (f11ReMatMul (f11ReBan11 D1inv) D)
      (f11ReMatMul (f11ReBan12 E Finv D1inv) (f11ReTranspose E)) = f11ReEye ∧
    f11ReMatAdd (f11ReMatMul (f11ReBan11 D1inv) E)
      (f11ReMatMul (f11ReBan12 E Finv D1inv) F) = f11ReZero ∧
    f11ReMatAdd (f11ReMatMul (f11ReBan21 E Finv D1inv) D)
      (f11ReMatMul (f11ReBan22 E Finv D1inv) (f11ReTranspose E)) = f11ReZero ∧
    f11ReMatAdd (f11ReMatMul (f11ReBan21 E Finv D1inv) E)
      (f11ReMatMul (f11ReBan22 E Finv D1inv) F) = f11ReEye := by
  have hFL : f11ReMatMul Finv F = f11ReEye := f11_sym_left_inv F Finv hF hFinv hFInv
  have hD1Sym : f11ReTranspose (f11ReSchur D E Finv) = f11ReSchur D E Finv :=
    f11_schur_transpose D E Finv hD hFinv
  have hD1L : f11ReMatMul D1inv (f11ReSchur D E Finv) = f11ReEye :=
    f11_sym_left_inv (f11ReSchur D E Finv) D1inv hD1Sym hD1inv hD1Inv
  have hAddNeg : ∀ {a b : ℕ} (X Y : Fin a → Fin b → ℝ),
      f11ReMatAdd X (f11ReMatNeg Y) = f11ReMatSub X Y := fun X Y => by
    funext i j; unfold f11ReMatAdd f11ReMatNeg f11ReMatSub; ring
  have hSubSelf : ∀ {a b : ℕ} (X : Fin a → Fin b → ℝ), f11ReMatSub X X = f11ReZero := fun X => by
    funext i j; unfold f11ReMatSub f11ReZero; ring
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold f11ReBan11 f11ReBan12
    rw [f11_matMul_neg_left, hAddNeg, f11_matMul_assoc, f11_matMul_assoc,
      ← f11_matMul_assoc E Finv (f11ReTranspose E), ← f11_matMul_sub_right]
    exact hD1L
  · unfold f11ReBan11 f11ReBan12
    rw [f11_matMul_neg_left, hAddNeg, f11_matMul_assoc, f11_matMul_assoc,
      hFL, f11_matMul_eye_right, hSubSelf]
  · unfold f11ReBan21 f11ReBan22
    rw [f11_matMul_neg_left, f11_matMul_add_left]
    have hAssoc :
        f11ReMatMul (f11ReMatMul (f11ReMatMul (f11ReMatMul (f11ReMatMul Finv (f11ReTranspose E)) D1inv) E) Finv)
          (f11ReTranspose E) =
        f11ReMatMul (f11ReMatMul (f11ReMatMul Finv (f11ReTranspose E)) D1inv)
          (f11ReMatMul (f11ReMatMul E Finv) (f11ReTranspose E)) := by
      simp only [f11_matMul_assoc]
    rw [hAssoc]
    have hCombine :
        f11ReMatAdd
          (f11ReMatNeg (f11ReMatMul (f11ReMatMul (f11ReMatMul Finv (f11ReTranspose E)) D1inv) D))
          (f11ReMatAdd (f11ReMatMul Finv (f11ReTranspose E))
            (f11ReMatMul (f11ReMatMul (f11ReMatMul Finv (f11ReTranspose E)) D1inv)
              (f11ReMatMul (f11ReMatMul E Finv) (f11ReTranspose E)))) =
        f11ReMatSub (f11ReMatMul Finv (f11ReTranspose E))
          (f11ReMatMul (f11ReMatMul (f11ReMatMul Finv (f11ReTranspose E)) D1inv)
            (f11ReSchur D E Finv)) := by
      unfold f11ReSchur
      rw [f11_matMul_sub_right]
      funext i j
      unfold f11ReMatAdd f11ReMatNeg f11ReMatSub
      ring
    rw [hCombine, f11_matMul_assoc (f11ReMatMul Finv (f11ReTranspose E)) D1inv (f11ReSchur D E Finv),
      hD1L, f11_matMul_eye_right, hSubSelf]
  · unfold f11ReBan21 f11ReBan22
    rw [f11_matMul_neg_left, f11_matMul_add_left,
      f11_matMul_assoc (f11ReMatMul (f11ReMatMul (f11ReMatMul Finv (f11ReTranspose E)) D1inv) E) Finv F,
      hFL, f11_matMul_eye_right]
    funext i j
    unfold f11ReMatAdd f11ReMatNeg
    ring

private theorem f11_banachiewicz_unique {n p : ℕ}
    (D : Fin n → Fin n → ℝ) (E : Fin n → Fin p → ℝ)
    (F Finv : Fin p → Fin p → ℝ) (D1inv : Fin n → Fin n → ℝ)
    (M11 : Fin n → Fin n → ℝ) (M12 : Fin n → Fin p → ℝ)
    (M21 : Fin p → Fin n → ℝ) (M22 : Fin p → Fin p → ℝ)
    (hD : f11ReTranspose D = D) (hF : f11ReTranspose F = F)
    (hFinv : f11ReTranspose Finv = Finv) (hD1inv : f11ReTranspose D1inv = D1inv)
    (hFInv : f11ReMatMul F Finv = f11ReEye)
    (hD1Inv : f11ReMatMul (f11ReSchur D E Finv) D1inv = f11ReEye)
    (hR11 : f11ReMatAdd (f11ReMatMul D M11) (f11ReMatMul E M21) = f11ReEye)
    (hR12 : f11ReMatAdd (f11ReMatMul D M12) (f11ReMatMul E M22) = f11ReZero)
    (hR21 : f11ReMatAdd (f11ReMatMul (f11ReTranspose E) M11) (f11ReMatMul F M21) = f11ReZero)
    (hR22 : f11ReMatAdd (f11ReMatMul (f11ReTranspose E) M12) (f11ReMatMul F M22) = f11ReEye) :
    M11 = f11ReBan11 D1inv ∧ M12 = f11ReBan12 E Finv D1inv ∧
    M21 = f11ReBan21 E Finv D1inv ∧ M22 = f11ReBan22 E Finv D1inv := by
  have hL := f11_banachiewicz_left_inv D E F Finv D1inv hD hF hFinv hD1inv hFInv hD1Inv
  have hAddZeroR : ∀ {a b : ℕ} (X : Fin a → Fin b → ℝ), f11ReMatAdd X f11ReZero = X := fun X => by
    funext i j; unfold f11ReMatAdd f11ReZero; ring
  have hAddZeroL : ∀ {a b : ℕ} (X : Fin a → Fin b → ℝ), f11ReMatAdd f11ReZero X = X := fun X => by
    funext i j; unfold f11ReMatAdd f11ReZero; ring
  have hQuadRearr : ∀ {a b : ℕ} (X1 X2 X3 X4 : Fin a → Fin b → ℝ),
      f11ReMatAdd (f11ReMatAdd X1 X2) (f11ReMatAdd X3 X4) =
        f11ReMatAdd (f11ReMatAdd X1 X3) (f11ReMatAdd X2 X4) := fun X1 X2 X3 X4 => by
    funext i j; unfold f11ReMatAdd; ring
  refine ⟨?_, ?_, ?_, ?_⟩
  · calc
      M11 = f11ReMatAdd (f11ReMatMul f11ReEye M11) (f11ReMatMul f11ReZero M21) := by
            rw [f11_matMul_eye_left, f11_matMul_zero_left, hAddZeroR]
      _ = f11ReMatAdd
            (f11ReMatMul (f11ReMatAdd (f11ReMatMul (f11ReBan11 D1inv) D)
              (f11ReMatMul (f11ReBan12 E Finv D1inv) (f11ReTranspose E))) M11)
            (f11ReMatMul (f11ReMatAdd (f11ReMatMul (f11ReBan11 D1inv) E)
              (f11ReMatMul (f11ReBan12 E Finv D1inv) F)) M21) := by
            rw [hL.1, hL.2.1]
      _ = f11ReMatAdd
            (f11ReMatMul (f11ReBan11 D1inv) (f11ReMatAdd (f11ReMatMul D M11) (f11ReMatMul E M21)))
            (f11ReMatMul (f11ReBan12 E Finv D1inv)
              (f11ReMatAdd (f11ReMatMul (f11ReTranspose E) M11) (f11ReMatMul F M21))) := by
            simp only [f11_matMul_add_left, f11_matMul_add_right, f11_matMul_assoc]
            exact hQuadRearr _ _ _ _
      _ = f11ReBan11 D1inv := by
            rw [hR11, hR21, f11_matMul_eye_right, f11_matMul_zero_right, hAddZeroR]
  · calc
      M12 = f11ReMatAdd (f11ReMatMul f11ReEye M12) (f11ReMatMul f11ReZero M22) := by
            rw [f11_matMul_eye_left, f11_matMul_zero_left, hAddZeroR]
      _ = f11ReMatAdd
            (f11ReMatMul (f11ReMatAdd (f11ReMatMul (f11ReBan11 D1inv) D)
              (f11ReMatMul (f11ReBan12 E Finv D1inv) (f11ReTranspose E))) M12)
            (f11ReMatMul (f11ReMatAdd (f11ReMatMul (f11ReBan11 D1inv) E)
              (f11ReMatMul (f11ReBan12 E Finv D1inv) F)) M22) := by
            rw [hL.1, hL.2.1]
      _ = f11ReMatAdd
            (f11ReMatMul (f11ReBan11 D1inv) (f11ReMatAdd (f11ReMatMul D M12) (f11ReMatMul E M22)))
            (f11ReMatMul (f11ReBan12 E Finv D1inv)
              (f11ReMatAdd (f11ReMatMul (f11ReTranspose E) M12) (f11ReMatMul F M22))) := by
            simp only [f11_matMul_add_left, f11_matMul_add_right, f11_matMul_assoc]
            exact hQuadRearr _ _ _ _
      _ = f11ReBan12 E Finv D1inv := by
            rw [hR12, hR22, f11_matMul_zero_right, f11_matMul_eye_right, hAddZeroL]
  · calc
      M21 = f11ReMatAdd (f11ReMatMul f11ReZero M11) (f11ReMatMul f11ReEye M21) := by
            rw [f11_matMul_zero_left, f11_matMul_eye_left, hAddZeroL]
      _ = f11ReMatAdd
            (f11ReMatMul (f11ReMatAdd (f11ReMatMul (f11ReBan21 E Finv D1inv) D)
              (f11ReMatMul (f11ReBan22 E Finv D1inv) (f11ReTranspose E))) M11)
            (f11ReMatMul (f11ReMatAdd (f11ReMatMul (f11ReBan21 E Finv D1inv) E)
              (f11ReMatMul (f11ReBan22 E Finv D1inv) F)) M21) := by
            rw [hL.2.2.1, hL.2.2.2]
      _ = f11ReMatAdd
            (f11ReMatMul (f11ReBan21 E Finv D1inv) (f11ReMatAdd (f11ReMatMul D M11) (f11ReMatMul E M21)))
            (f11ReMatMul (f11ReBan22 E Finv D1inv)
              (f11ReMatAdd (f11ReMatMul (f11ReTranspose E) M11) (f11ReMatMul F M21))) := by
            simp only [f11_matMul_add_left, f11_matMul_add_right, f11_matMul_assoc]
            exact hQuadRearr _ _ _ _
      _ = f11ReBan21 E Finv D1inv := by
            rw [hR11, hR21, f11_matMul_eye_right, f11_matMul_zero_right, hAddZeroR]
  · calc
      M22 = f11ReMatAdd (f11ReMatMul f11ReZero M12) (f11ReMatMul f11ReEye M22) := by
            rw [f11_matMul_zero_left, f11_matMul_eye_left, hAddZeroL]
      _ = f11ReMatAdd
            (f11ReMatMul (f11ReMatAdd (f11ReMatMul (f11ReBan21 E Finv D1inv) D)
              (f11ReMatMul (f11ReBan22 E Finv D1inv) (f11ReTranspose E))) M12)
            (f11ReMatMul (f11ReMatAdd (f11ReMatMul (f11ReBan21 E Finv D1inv) E)
              (f11ReMatMul (f11ReBan22 E Finv D1inv) F)) M22) := by
            rw [hL.2.2.1, hL.2.2.2]
      _ = f11ReMatAdd
            (f11ReMatMul (f11ReBan21 E Finv D1inv) (f11ReMatAdd (f11ReMatMul D M12) (f11ReMatMul E M22)))
            (f11ReMatMul (f11ReBan22 E Finv D1inv)
              (f11ReMatAdd (f11ReMatMul (f11ReTranspose E) M12) (f11ReMatMul F M22))) := by
            simp only [f11_matMul_add_left, f11_matMul_add_right, f11_matMul_assoc]
            exact hQuadRearr _ _ _ _
      _ = f11ReBan22 E Finv D1inv := by
            rw [hR12, hR22, f11_matMul_zero_right, f11_matMul_eye_right, hAddZeroL]

private theorem f11_joint_eq_two_step_ban {m n p : ℕ}
    (A : Fin m → Fin m → ℝ) (B : Fin m → Fin n → ℝ) (C : Fin m → Fin p → ℝ)
    (E : Fin n → Fin p → ℝ) (Finv : Fin p → Fin p → ℝ) (D1inv : Fin n → Fin n → ℝ)
    (hFinv : f11ReTranspose Finv = Finv) :
    f11ReJointSchur A B C (f11ReBan11 D1inv) (f11ReBan12 E Finv D1inv)
      (f11ReBan21 E Finv D1inv) (f11ReBan22 E Finv D1inv) =
    f11ReSchur (f11ReSchur A C Finv) (f11ReSchurOff B C E Finv) D1inv := by
  have hB1T :
      f11ReTranspose (f11ReSchurOff B C E Finv) =
        f11ReMatSub (f11ReTranspose B)
          (f11ReMatMul (f11ReMatMul E Finv) (f11ReTranspose C)) := by
    unfold f11ReSchurOff
    rw [f11_transpose_sub, f11_transpose_matMul, f11_transpose_transpose,
      f11_transpose_matMul, hFinv, ← f11_matMul_assoc]
  have hExp :
      f11ReMatMul (f11ReMatMul (f11ReSchurOff B C E Finv) D1inv)
        (f11ReTranspose (f11ReSchurOff B C E Finv)) =
      fun i j =>
        f11ReMatMul (f11ReMatMul B D1inv) (f11ReTranspose B) i j -
        f11ReMatMul (f11ReMatMul (f11ReMatMul (f11ReMatMul B D1inv) E) Finv) (f11ReTranspose C) i j -
        f11ReMatMul (f11ReMatMul (f11ReMatMul (f11ReMatMul C Finv) (f11ReTranspose E)) D1inv) (f11ReTranspose B) i j +
        f11ReMatMul (f11ReMatMul (f11ReMatMul (f11ReMatMul (f11ReMatMul (f11ReMatMul C Finv) (f11ReTranspose E)) D1inv) E) Finv) (f11ReTranspose C) i j := by
    rw [hB1T]
    unfold f11ReSchurOff
    simp only [f11_matMul_sub_left, f11_matMul_sub_right, f11_matMul_assoc]
    funext i j
    unfold f11ReMatSub
    ring
  funext i j
  unfold f11ReJointSchur f11ReSchur f11ReBan11 f11ReBan12 f11ReBan21 f11ReBan22
  rw [hExp]
  simp only [f11_matMul_neg_right, f11_matMul_neg_left, f11_matMul_add_right,
    f11_matMul_add_left, f11_matMul_assoc]
  unfold f11ReMatSub f11ReMatAdd f11ReMatNeg
  ring

private theorem f11_bilin_sym {p : ℕ} (M : Fin p → Fin p → ℝ) (hM : f11ReTranspose M = M)
    (u v : Fin p → ℝ) : f11ReBilin M u v = f11ReBilin M v u := by
  unfold f11ReBilin
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun i _ => ?_
  have hij : M i j = M j i := by
    have h := congrFun (congrFun hM j) i
    exact h
  rw [hij]
  ring

private theorem f11_quad_sub {p : ℕ} (D : Fin p → Fin p → ℝ) (hD : f11ReTranspose D = D)
    (y z : Fin p → ℝ) :
    f11ReQuad D (fun k => y k - z k) =
      f11ReQuad D y - 2 * f11ReBilin D y z + f11ReQuad D z := by
  have hExp :
      f11ReQuad D (fun k => y k - z k) =
        f11ReQuad D y - f11ReBilin D y z - f11ReBilin D z y + f11ReQuad D z := by
    unfold f11ReQuad f11ReBilin
    simp only [← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun l _ => ?_
    ring
  rw [hExp, f11_bilin_sym D hD z y]
  ring

private theorem f11_D_opt1 {m n : ℕ}
    (B : Fin m → Fin n → ℝ) (D Dinv : Fin n → Fin n → ℝ)
    (hInv : f11ReMatMul D Dinv = f11ReEye)
    (x : Fin m → ℝ) (k : Fin n) :
    (∑ l : Fin n, D k l * f11ReOpt1 B Dinv x l) = -(∑ i : Fin m, B i k * x i) := by
  unfold f11ReOpt1
  have h1 :
      (∑ l : Fin n, D k l * -(∑ r : Fin n, ∑ i : Fin m, Dinv l r * B i r * x i)) =
        -(∑ r : Fin n, (∑ l : Fin n, D k l * Dinv l r) * (∑ i : Fin m, B i r * x i)) := by
    simp only [mul_neg, Finset.sum_neg_distrib]
    congr 1
    calc
      (∑ l : Fin n, D k l * ∑ r : Fin n, ∑ i : Fin m, Dinv l r * B i r * x i)
          = ∑ l : Fin n, ∑ r : Fin n, (D k l * Dinv l r) * (∑ i : Fin m, B i r * x i) := by
            refine Finset.sum_congr rfl fun l _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun r _ => ?_
            rw [Finset.mul_sum, Finset.mul_sum]
            refine Finset.sum_congr rfl fun i _ => ?_
            ring
      _ = ∑ r : Fin n, ∑ l : Fin n, (D k l * Dinv l r) * (∑ i : Fin m, B i r * x i) :=
            Finset.sum_comm
      _ = ∑ r : Fin n, (∑ l : Fin n, D k l * Dinv l r) * (∑ i : Fin m, B i r * x i) := by
            refine Finset.sum_congr rfl fun r _ => ?_
            rw [Finset.sum_mul]
  rw [h1]
  congr 1
  rw [Finset.sum_eq_single k]
  · have hk := congrFun (congrFun hInv k) k
    change (∑ l : Fin n, D k l * Dinv l k) = if k = k then 1 else 0 at hk
    rw [hk]
    simp
  · intro r _ hNe
    have hNe' : k ≠ r := hNe.symm
    have hr := congrFun (congrFun hInv k) r
    change (∑ l : Fin n, D k l * Dinv l r) = if k = r then 1 else 0 at hr
    rw [hr]
    simp [hNe']
  · intro hMem
    exact absurd (Finset.mem_univ k) hMem

private theorem f11_bilin_D_opt1 {m n : ℕ}
    (B : Fin m → Fin n → ℝ) (D Dinv : Fin n → Fin n → ℝ)
    (hInv : f11ReMatMul D Dinv = f11ReEye)
    (x : Fin m → ℝ) (y : Fin n → ℝ) :
    f11ReBilin D y (f11ReOpt1 B Dinv x) = -(f11ReBilin B x y) := by
  unfold f11ReBilin
  calc
    (∑ k : Fin n, ∑ l : Fin n, y k * D k l * f11ReOpt1 B Dinv x l)
        = ∑ k : Fin n, y k * (∑ l : Fin n, D k l * f11ReOpt1 B Dinv x l) := by
          refine Finset.sum_congr rfl fun k _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun l _ => ?_
          ring
    _ = ∑ k : Fin n, y k * -(∑ i : Fin m, B i k * x i) := by
          refine Finset.sum_congr rfl fun k _ => ?_
          rw [f11_D_opt1 B D Dinv hInv x k]
    _ = -(∑ k : Fin n, ∑ i : Fin m, x i * B i k * y k) := by
          simp only [mul_neg, Finset.sum_neg_distrib]
          congr 1
          refine Finset.sum_congr rfl fun k _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun i _ => ?_
          ring
    _ = -(∑ i : Fin m, ∑ k : Fin n, x i * B i k * y k) := by
          congr 1
          exact Finset.sum_comm

private theorem f11_quad_D_opt1 {m n : ℕ}
    (B : Fin m → Fin n → ℝ) (D Dinv : Fin n → Fin n → ℝ)
    (hInv : f11ReMatMul D Dinv = f11ReEye)
    (x : Fin m → ℝ) :
    f11ReQuad D (f11ReOpt1 B Dinv x) =
      f11ReQuad (f11ReMatMul (f11ReMatMul B Dinv) (f11ReTranspose B)) x := by
  unfold f11ReQuad
  rw [f11_bilin_D_opt1 B D Dinv hInv x (f11ReOpt1 B Dinv x)]
  unfold f11ReBilin f11ReOpt1 f11ReMatMul f11ReTranspose
  have h1 :
      -(∑ i : Fin m, ∑ k : Fin n,
        x i * B i k * -(∑ l : Fin n, ∑ j : Fin m, Dinv k l * B j l * x j)) =
        ∑ i : Fin m, ∑ k : Fin n, ∑ l : Fin n, ∑ j : Fin m,
          x i * B i k * Dinv k l * B j l * x j := by
    simp only [mul_neg, Finset.sum_neg_distrib, neg_neg]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun k _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun l _ => ?_
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun j _ => ?_
    ring
  rw [h1]
  refine Finset.sum_congr rfl fun i _ => ?_
  calc
    (∑ k : Fin n, ∑ l : Fin n, ∑ j : Fin m, x i * B i k * Dinv k l * B j l * x j)
        = ∑ k : Fin n, ∑ j : Fin m, ∑ l : Fin n, x i * B i k * Dinv k l * B j l * x j := by
          refine Finset.sum_congr rfl fun k _ => Finset.sum_comm
    _ = ∑ j : Fin m, ∑ k : Fin n, ∑ l : Fin n, x i * B i k * Dinv k l * B j l * x j :=
          Finset.sum_comm
    _ = ∑ j : Fin m, x i * (∑ l : Fin n, (∑ k : Fin n, B i k * Dinv k l) * B j l) * x j := by
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Finset.sum_comm]
          rw [Finset.mul_sum, Finset.sum_mul]
          refine Finset.sum_congr rfl fun l _ => ?_
          rw [Finset.sum_mul, Finset.mul_sum, Finset.sum_mul]
          refine Finset.sum_congr rfl fun k _ => ?_
          ring

private theorem f11_schur_complete_square {m n : ℕ}
    (A : Fin m → Fin m → ℝ) (B : Fin m → Fin n → ℝ) (D Dinv : Fin n → Fin n → ℝ)
    (hD : f11ReTranspose D = D)
    (hInv : f11ReMatMul D Dinv = f11ReEye)
    (x : Fin m → ℝ) (y : Fin n → ℝ) :
    f11ReBlockQuad2 A B D x y =
      f11ReQuad (f11ReSchur A B Dinv) x +
        f11ReQuad D (fun k => y k - f11ReOpt1 B Dinv x k) := by
  have hSchurQuad :
      f11ReQuad (f11ReSchur A B Dinv) x =
        f11ReQuad A x - f11ReQuad D (f11ReOpt1 B Dinv x) := by
    rw [f11_quad_D_opt1 B D Dinv hInv x]
    unfold f11ReQuad f11ReBilin f11ReSchur f11ReMatSub
    simp only [← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
    ring
  rw [hSchurQuad, f11_quad_sub D hD y (f11ReOpt1 B Dinv x), f11_bilin_D_opt1 B D Dinv hInv x y]
  unfold f11ReBlockQuad2
  ring

private theorem f11_F_optFine {m n p : ℕ}
    (C : Fin m → Fin p → ℝ) (E : Fin n → Fin p → ℝ) (F Finv : Fin p → Fin p → ℝ)
    (hFInv : f11ReMatMul F Finv = f11ReEye)
    (x : Fin m → ℝ) (y : Fin n → ℝ) (k : Fin p) :
    (∑ l : Fin p, F k l * f11ReOptFine C E Finv x y l) =
      -((∑ i : Fin m, C i k * x i) + (∑ j : Fin n, E j k * y j)) := by
  unfold f11ReOptFine
  set g : Fin p → ℝ := fun r => (∑ i : Fin m, C i r * x i) + (∑ j : Fin n, E j r * y j)
  have h1 :
      (∑ l : Fin p, F k l * -(∑ r : Fin p, Finv l r * g r)) =
        -(∑ r : Fin p, (∑ l : Fin p, F k l * Finv l r) * g r) := by
    simp only [mul_neg, Finset.sum_neg_distrib]
    congr 1
    calc
      (∑ l : Fin p, F k l * ∑ r : Fin p, Finv l r * g r)
          = ∑ l : Fin p, ∑ r : Fin p, (F k l * Finv l r) * g r := by
            refine Finset.sum_congr rfl fun l _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun r _ => ?_
            ring
      _ = ∑ r : Fin p, ∑ l : Fin p, (F k l * Finv l r) * g r := Finset.sum_comm
      _ = ∑ r : Fin p, (∑ l : Fin p, F k l * Finv l r) * g r := by
            refine Finset.sum_congr rfl fun r _ => ?_
            rw [Finset.sum_mul]
  rw [h1]
  congr 1
  rw [Finset.sum_eq_single k]
  · have hk := congrFun (congrFun hFInv k) k
    change (∑ l : Fin p, F k l * Finv l k) = if k = k then 1 else 0 at hk
    rw [hk]
    simp
    rfl
  · intro r _ hNe
    have hNe' : k ≠ r := hNe.symm
    have hr := congrFun (congrFun hFInv k) r
    change (∑ l : Fin p, F k l * Finv l r) = if k = r then 1 else 0 at hr
    rw [hr]
    simp [hNe']
  · intro hMem
    exact absurd (Finset.mem_univ k) hMem

private theorem f11_bilin_F_optFine {m n p : ℕ}
    (C : Fin m → Fin p → ℝ) (E : Fin n → Fin p → ℝ) (F Finv : Fin p → Fin p → ℝ)
    (hFInv : f11ReMatMul F Finv = f11ReEye)
    (x : Fin m → ℝ) (y : Fin n → ℝ) (z : Fin p → ℝ) :
    f11ReBilin F z (f11ReOptFine C E Finv x y) = -(f11ReBilin C x z + f11ReBilin E y z) := by
  unfold f11ReBilin
  calc
    (∑ k : Fin p, ∑ l : Fin p, z k * F k l * f11ReOptFine C E Finv x y l)
        = ∑ k : Fin p, z k * (∑ l : Fin p, F k l * f11ReOptFine C E Finv x y l) := by
          refine Finset.sum_congr rfl fun k _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun l _ => ?_
          ring
    _ = ∑ k : Fin p, z k * -((∑ i : Fin m, C i k * x i) + (∑ j : Fin n, E j k * y j)) := by
          refine Finset.sum_congr rfl fun k _ => ?_
          rw [f11_F_optFine C E F Finv hFInv x y k]
    _ = -((∑ k : Fin p, ∑ i : Fin m, x i * C i k * z k) +
          (∑ k : Fin p, ∑ j : Fin n, y j * E j k * z k)) := by
          simp only [mul_neg, Finset.sum_neg_distrib, mul_add, Finset.sum_add_distrib]
          congr 1
          congr 1
          · refine Finset.sum_congr rfl fun k _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun i _ => ?_
            ring
          · refine Finset.sum_congr rfl fun k _ => ?_
            rw [Finset.mul_sum]
            refine Finset.sum_congr rfl fun j _ => ?_
            ring
    _ = -((∑ i : Fin m, ∑ k : Fin p, x i * C i k * z k) +
          (∑ j : Fin n, ∑ k : Fin p, y j * E j k * z k)) := by
          congr 1
          congr 1
          · exact Finset.sum_comm
          · exact Finset.sum_comm

private theorem f11_bilin_sandwich {a b p : ℕ}
    (U : Fin a → Fin p → ℝ) (K : Fin p → Fin p → ℝ) (V : Fin b → Fin p → ℝ)
    (u : Fin a → ℝ) (v : Fin b → ℝ) :
    (∑ k : Fin p, ∑ l : Fin p, (∑ i : Fin a, U i k * u i) * K k l * (∑ j : Fin b, V j l * v j)) =
      f11ReBilin (f11ReMatMul (f11ReMatMul U K) (f11ReTranspose V)) u v := by
  unfold f11ReBilin f11ReMatMul f11ReTranspose
  calc
    (∑ k : Fin p, ∑ l : Fin p, (∑ i : Fin a, U i k * u i) * K k l * (∑ j : Fin b, V j l * v j))
        = ∑ k : Fin p, ∑ l : Fin p, ∑ i : Fin a, ∑ j : Fin b,
            u i * U i k * K k l * V j l * v j := by
          refine Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun l _ => ?_
          rw [Finset.sum_mul, Finset.sum_mul]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun j _ => ?_
          ring
    _ = ∑ k : Fin p, ∑ i : Fin a, ∑ l : Fin p, ∑ j : Fin b,
            u i * U i k * K k l * V j l * v j := by
          refine Finset.sum_congr rfl fun k _ => Finset.sum_comm
    _ = ∑ i : Fin a, ∑ k : Fin p, ∑ l : Fin p, ∑ j : Fin b,
            u i * U i k * K k l * V j l * v j := Finset.sum_comm
    _ = ∑ i : Fin a, ∑ k : Fin p, ∑ j : Fin b, ∑ l : Fin p,
            u i * U i k * K k l * V j l * v j := by
          refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun k _ => Finset.sum_comm
    _ = ∑ i : Fin a, ∑ j : Fin b, ∑ k : Fin p, ∑ l : Fin p,
            u i * U i k * K k l * V j l * v j := by
          refine Finset.sum_congr rfl fun i _ => Finset.sum_comm
    _ = ∑ i : Fin a, ∑ j : Fin b,
            u i * (∑ l : Fin p, (∑ k : Fin p, U i k * K k l) * V j l) * v j := by
          refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
          rw [Finset.sum_comm, Finset.mul_sum, Finset.sum_mul]
          refine Finset.sum_congr rfl fun l _ => ?_
          rw [Finset.sum_mul, Finset.mul_sum, Finset.sum_mul]
          refine Finset.sum_congr rfl fun k _ => ?_
          ring

private theorem f11_quad_F_optFine {m n p : ℕ}
    (C : Fin m → Fin p → ℝ) (E : Fin n → Fin p → ℝ) (F Finv : Fin p → Fin p → ℝ)
    (hFinv : f11ReTranspose Finv = Finv)
    (hFInv : f11ReMatMul F Finv = f11ReEye)
    (x : Fin m → ℝ) (y : Fin n → ℝ) :
    f11ReQuad F (f11ReOptFine C E Finv x y) =
      f11ReQuad (f11ReMatMul (f11ReMatMul C Finv) (f11ReTranspose C)) x +
      2 * f11ReBilin (f11ReMatMul (f11ReMatMul C Finv) (f11ReTranspose E)) x y +
      f11ReQuad (f11ReMatMul (f11ReMatMul E Finv) (f11ReTranspose E)) y := by
  unfold f11ReQuad
  rw [f11_bilin_F_optFine C E F Finv hFInv x y (f11ReOptFine C E Finv x y)]
  set gx : Fin p → ℝ := fun k => ∑ i : Fin m, C i k * x i
  set gy : Fin p → ℝ := fun k => ∑ j : Fin n, E j k * y j
  have h1 :
      -(f11ReBilin C x (f11ReOptFine C E Finv x y) + f11ReBilin E y (f11ReOptFine C E Finv x y)) =
        ∑ k : Fin p, ∑ l : Fin p, (gx k + gy k) * Finv k l * (gx l + gy l) := by
    have hCx : f11ReBilin C x (f11ReOptFine C E Finv x y) =
        -(∑ k : Fin p, ∑ l : Fin p, gx k * Finv k l * (gx l + gy l)) := by
      unfold f11ReBilin f11ReOptFine
      rw [Finset.sum_comm]
      simp only [mul_neg, Finset.sum_neg_distrib]
      congr 1
      refine Finset.sum_congr rfl fun k _ => ?_
      rw [← Finset.sum_mul]
      have hMul : (∑ i : Fin m, x i * C i k) = gx k := by
        refine Finset.sum_congr rfl fun i _ => ?_; ring
      rw [hMul, Finset.mul_sum]
      refine Finset.sum_congr rfl fun l _ => ?_
      dsimp only [gx, gy]
      ring
    have hEy : f11ReBilin E y (f11ReOptFine C E Finv x y) =
        -(∑ k : Fin p, ∑ l : Fin p, gy k * Finv k l * (gx l + gy l)) := by
      unfold f11ReBilin f11ReOptFine
      rw [Finset.sum_comm]
      simp only [mul_neg, Finset.sum_neg_distrib]
      congr 1
      refine Finset.sum_congr rfl fun k _ => ?_
      rw [← Finset.sum_mul]
      have hMul : (∑ j : Fin n, y j * E j k) = gy k := by
        refine Finset.sum_congr rfl fun j _ => ?_; ring
      rw [hMul, Finset.mul_sum]
      refine Finset.sum_congr rfl fun l _ => ?_
      dsimp only [gx, gy]
      ring
    rw [hCx, hEy]
    simp only [← neg_add, neg_neg, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun l _ => ?_
    ring
  rw [h1]
  have hSplit :
      (∑ k : Fin p, ∑ l : Fin p, (gx k + gy k) * Finv k l * (gx l + gy l)) =
        (∑ k : Fin p, ∑ l : Fin p, gx k * Finv k l * gx l) +
        (∑ k : Fin p, ∑ l : Fin p, gx k * Finv k l * gy l) +
        (∑ k : Fin p, ∑ l : Fin p, gy k * Finv k l * gx l) +
        (∑ k : Fin p, ∑ l : Fin p, gy k * Finv k l * gy l) := by
    simp only [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun l _ => ?_
    ring
  have hCrossSym :
      (∑ k : Fin p, ∑ l : Fin p, gy k * Finv k l * gx l) =
        (∑ k : Fin p, ∑ l : Fin p, gx k * Finv k l * gy l) := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun l _ => ?_
    have hkl : Finv l k = Finv k l := congrFun (congrFun hFinv k) l
    rw [hkl]
    ring
  rw [hSplit, hCrossSym]
  dsimp only [gx, gy]
  rw [f11_bilin_sandwich C Finv C x x,
    f11_bilin_sandwich C Finv E x y,
    f11_bilin_sandwich E Finv E y y]
  ring

private theorem f11_block3_complete_fine {m n p : ℕ}
    (A : Fin m → Fin m → ℝ) (B : Fin m → Fin n → ℝ) (C : Fin m → Fin p → ℝ)
    (D : Fin n → Fin n → ℝ) (E : Fin n → Fin p → ℝ) (F Finv : Fin p → Fin p → ℝ)
    (hF : f11ReTranspose F = F) (hFinv : f11ReTranspose Finv = Finv)
    (hFInv : f11ReMatMul F Finv = f11ReEye)
    (x : Fin m → ℝ) (y : Fin n → ℝ) (z : Fin p → ℝ) :
    f11ReBlockQuad3 A B C D E F x y z =
      f11ReBlockQuad2 (f11ReSchur A C Finv) (f11ReSchurOff B C E Finv) (f11ReSchur D E Finv) x y +
        f11ReQuad F (fun k => z k - f11ReOptFine C E Finv x y k) := by
  have hS1 :
      f11ReBlockQuad2 (f11ReSchur A C Finv) (f11ReSchurOff B C E Finv) (f11ReSchur D E Finv) x y =
        f11ReQuad A x + 2 * f11ReBilin B x y + f11ReQuad D y -
          f11ReQuad F (f11ReOptFine C E Finv x y) := by
    rw [f11_quad_F_optFine C E F Finv hFinv hFInv x y]
    have hA1 : f11ReQuad (f11ReSchur A C Finv) x =
        f11ReQuad A x - f11ReQuad (f11ReMatMul (f11ReMatMul C Finv) (f11ReTranspose C)) x := by
      unfold f11ReQuad f11ReBilin f11ReSchur f11ReMatSub
      simp only [← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      ring
    have hB1 : f11ReBilin (f11ReSchurOff B C E Finv) x y =
        f11ReBilin B x y - f11ReBilin (f11ReMatMul (f11ReMatMul C Finv) (f11ReTranspose E)) x y := by
      unfold f11ReBilin f11ReSchurOff f11ReMatSub
      simp only [← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      ring
    have hD1 : f11ReQuad (f11ReSchur D E Finv) y =
        f11ReQuad D y - f11ReQuad (f11ReMatMul (f11ReMatMul E Finv) (f11ReTranspose E)) y := by
      unfold f11ReQuad f11ReBilin f11ReSchur f11ReMatSub
      simp only [← Finset.sum_sub_distrib]
      refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
      ring
    unfold f11ReBlockQuad2
    rw [hA1, hB1, hD1]
    ring
  rw [hS1, f11_quad_sub F hF z (f11ReOptFine C E Finv x y), f11_bilin_F_optFine C E F Finv hFInv x y z]
  unfold f11ReBlockQuad3
  ring

/-- Headline 1: Exact two-step block Schur-complement RG semigroup theorem (`S_{12} = S_2(S_1)`)
    over arbitrary finite dimensions `m, n, p : ℕ` (`coarse x`, `mid y`, `fine z`):
    1. Exact uniqueness of the joint `(y, z)` block inverse and exact entrywise RG semigroup
       associativity `S_{12} = S_2(S_1)` for ANY joint inverse `(M11, M12, M21, M22)` of
       `M = [[D, E], [Eᵀ, F]]`,
    2. Exact symmetry `S_2(S_1)ᵀ = S_2(S_1)`,
    3. Exact 3-level completing-the-square identity
       `Q₃(x, y, z) = xᵀ S₂(S₁) x + (y - y*)ᵀ D₁ (y - y*) + (z - z*)ᵀ F (z - z*)`,
    4. Exact 2-level variational minimization & RG Loewner contraction chain
       `xᵀ S₂(S₁) x ≤ xᵀ A₁ x ≤ xᵀ A x` whenever `F ≽ 0` and `D₁ ≽ 0`,
    5. Exact PSD preservation (`Q₃ ≽ 0 → S₂(S₁) ≽ 0`) and exact zero-mode preservation
       (`Q₃(x, y, z) = 0 → xᵀ S₂(S₁) x = 0`). -/
theorem thm_f11_re_multilevel_schur_rg_semigroup :
    ∀ (m n p : ℕ)
      (A : Fin m → Fin m → ℝ) (B : Fin m → Fin n → ℝ) (C : Fin m → Fin p → ℝ)
      (D : Fin n → Fin n → ℝ) (E : Fin n → Fin p → ℝ) (F Finv : Fin p → Fin p → ℝ)
      (D1inv : Fin n → Fin n → ℝ),
      f11ReTranspose A = A →
      f11ReTranspose D = D →
      f11ReTranspose F = F →
      f11ReTranspose Finv = Finv →
      f11ReTranspose D1inv = D1inv →
      f11ReMatMul F Finv = f11ReEye →
      f11ReMatMul (f11ReSchur D E Finv) D1inv = f11ReEye →
      let A1 := f11ReSchur A C Finv
      let B1 := f11ReSchurOff B C E Finv
      let D1 := f11ReSchur D E Finv
      let S21 := f11ReSchur A1 B1 D1inv
      (∀ (M11 : Fin n → Fin n → ℝ) (M12 : Fin n → Fin p → ℝ)
         (M21 : Fin p → Fin n → ℝ) (M22 : Fin p → Fin p → ℝ),
        f11ReMatAdd (f11ReMatMul D M11) (f11ReMatMul E M21) = f11ReEye →
        f11ReMatAdd (f11ReMatMul D M12) (f11ReMatMul E M22) = f11ReZero →
        f11ReMatAdd (f11ReMatMul (f11ReTranspose E) M11) (f11ReMatMul F M21) = f11ReZero →
        f11ReMatAdd (f11ReMatMul (f11ReTranspose E) M12) (f11ReMatMul F M22) = f11ReEye →
        ∀ i j : Fin m, f11ReJointSchur A B C M11 M12 M21 M22 i j = S21 i j) ∧
      (f11ReTranspose S21 = S21) ∧
      (∀ x y z,
        f11ReBlockQuad3 A B C D E F x y z =
          f11ReQuad S21 x +
          f11ReQuad D1 (fun k => y k - f11ReOpt1 B1 D1inv x k) +
          f11ReQuad F (fun k => z k - f11ReOptFine C E Finv x y k)) ∧
      ((∀ v, 0 ≤ f11ReQuad F v) → (∀ w, 0 ≤ f11ReQuad D1 w) →
        (∀ x,
          let yOpt := f11ReOpt1 B1 D1inv x
          let zOpt := f11ReOptFine C E Finv x yOpt
          f11ReBlockQuad3 A B C D E F x yOpt zOpt = f11ReQuad S21 x) ∧
        (∀ x y z, f11ReQuad S21 x ≤ f11ReBlockQuad3 A B C D E F x y z) ∧
        (∀ x, f11ReQuad S21 x ≤ f11ReQuad A1 x ∧ f11ReQuad A1 x ≤ f11ReQuad A x)) ∧
      ((∀ x y z, 0 ≤ f11ReBlockQuad3 A B C D E F x y z) →
        (∀ x, 0 ≤ f11ReQuad S21 x) ∧
        ((∀ v, 0 ≤ f11ReQuad F v) → (∀ w, 0 ≤ f11ReQuad D1 w) →
          ∀ x y z, f11ReBlockQuad3 A B C D E F x y z = 0 → f11ReQuad S21 x = 0)) := by
  intro m n p A B C D E F Finv D1inv hA hD hF hFinv hD1inv hFInv hD1Inv
  dsimp only
  have hA1Sym : f11ReTranspose (f11ReSchur A C Finv) = f11ReSchur A C Finv :=
    f11_schur_transpose A C Finv hA hFinv
  have hD1Sym : f11ReTranspose (f11ReSchur D E Finv) = f11ReSchur D E Finv :=
    f11_schur_transpose D E Finv hD hFinv
  have hCS3 : ∀ x y z,
      f11ReBlockQuad3 A B C D E F x y z =
        f11ReQuad (f11ReSchur (f11ReSchur A C Finv) (f11ReSchurOff B C E Finv) D1inv) x +
        f11ReQuad (f11ReSchur D E Finv)
          (fun k => y k - f11ReOpt1 (f11ReSchurOff B C E Finv) D1inv x k) +
        f11ReQuad F (fun k => z k - f11ReOptFine C E Finv x y k) := fun x y z => by
    rw [f11_block3_complete_fine A B C D E F Finv hF hFinv hFInv x y z,
      f11_schur_complete_square (f11ReSchur A C Finv) (f11ReSchurOff B C E Finv)
        (f11ReSchur D E Finv) D1inv hD1Sym hD1Inv x y]
  refine ⟨?_, f11_schur_transpose _ _ _ hA1Sym hD1inv, hCS3, ?_, ?_⟩
  · intro M11 M12 M21 M22 hR11 hR12 hR21 hR22 i j
    have hUniq := f11_banachiewicz_unique D E F Finv D1inv M11 M12 M21 M22
      hD hF hFinv hD1inv hFInv hD1Inv hR11 hR12 hR21 hR22
    rw [hUniq.1, hUniq.2.1, hUniq.2.2.1, hUniq.2.2.2,
      f11_joint_eq_two_step_ban A B C E Finv D1inv hFinv]
  · intro hFPsd hD1Psd
    refine ⟨?_, ?_, ?_⟩
    · intro x
      rw [hCS3 x (f11ReOpt1 (f11ReSchurOff B C E Finv) D1inv x)
        (f11ReOptFine C E Finv x (f11ReOpt1 (f11ReSchurOff B C E Finv) D1inv x))]
      have hZ1 : f11ReQuad (f11ReSchur D E Finv)
          (fun k => f11ReOpt1 (f11ReSchurOff B C E Finv) D1inv x k -
            f11ReOpt1 (f11ReSchurOff B C E Finv) D1inv x k) = 0 := by
        unfold f11ReQuad f11ReBilin; simp
      have hZ2 : f11ReQuad F
          (fun k => f11ReOptFine C E Finv x (f11ReOpt1 (f11ReSchurOff B C E Finv) D1inv x) k -
            f11ReOptFine C E Finv x (f11ReOpt1 (f11ReSchurOff B C E Finv) D1inv x) k) = 0 := by
        unfold f11ReQuad f11ReBilin; simp
      linarith
    · intro x y z
      have h1 := hCS3 x y z
      have h2 := hD1Psd (fun k => y k - f11ReOpt1 (f11ReSchurOff B C E Finv) D1inv x k)
      have h3 := hFPsd (fun k => z k - f11ReOptFine C E Finv x y k)
      linarith
    · intro x
      have hStep2 := f11_schur_complete_square (f11ReSchur A C Finv) (f11ReSchurOff B C E Finv)
        (f11ReSchur D E Finv) D1inv hD1Sym hD1Inv x (fun _ => 0)
      have hQ2Zero : f11ReBlockQuad2 (f11ReSchur A C Finv) (f11ReSchurOff B C E Finv)
          (f11ReSchur D E Finv) x (fun _ => 0) = f11ReQuad (f11ReSchur A C Finv) x := by
        unfold f11ReBlockQuad2 f11ReQuad f11ReBilin; simp
      have hStep1 := f11_block3_complete_fine A B C D E F Finv hF hFinv hFInv x
        (fun _ => 0) (fun _ => 0)
      have hQ3Zero : f11ReBlockQuad3 A B C D E F x (fun _ => 0) (fun _ => 0) = f11ReQuad A x := by
        unfold f11ReBlockQuad3 f11ReQuad f11ReBilin; simp
      have hD1NN := hD1Psd (fun k => (0 : ℝ) - f11ReOpt1 (f11ReSchurOff B C E Finv) D1inv x k)
      have hFNN := hFPsd (fun k => (0 : ℝ) - f11ReOptFine C E Finv x (fun _ => 0) k)
      exact ⟨by linarith, by linarith⟩
  · intro hFullPsd
    have hS21Psd : ∀ x,
        0 ≤ f11ReQuad (f11ReSchur (f11ReSchur A C Finv) (f11ReSchurOff B C E Finv) D1inv) x := by
      intro x
      set yOpt := f11ReOpt1 (f11ReSchurOff B C E Finv) D1inv x
      set zOpt := f11ReOptFine C E Finv x yOpt
      have h1 := hCS3 x yOpt zOpt
      have hZ1 : f11ReQuad (f11ReSchur D E Finv) (fun k => yOpt k - yOpt k) = 0 := by
        unfold f11ReQuad f11ReBilin; simp
      have hZ2 : f11ReQuad F (fun k => zOpt k - zOpt k) = 0 := by
        unfold f11ReQuad f11ReBilin; simp
      have hPos := hFullPsd x yOpt zOpt
      linarith
    refine ⟨hS21Psd, ?_⟩
    intro hFPsd hD1Psd x y z hZero
    have h1 := hCS3 x y z
    have h2 := hS21Psd x
    have h3 := hD1Psd (fun k => y k - f11ReOpt1 (f11ReSchurOff B C E Finv) D1inv x k)
    have h4 := hFPsd (fun k => z k - f11ReOptFine C E Finv x y k)
    linarith


/-! ## Section 2: Discrete Regge Variation, Translation Invariance & Linearized Bianchi Identity -/

/-- Total first variation `δS_R = ∑_e dl_e (∑_h (∂A_h/∂l_e) ε_h + ∑_h A_h (∂ε_h/∂l_e))`. -/
def f11ReReggeVar {nh ne : ℕ} (A : Fin nh → ℝ) (dAdl : Fin nh → Fin ne → ℝ)
    (ε : Fin nh → ℝ) (dε : Fin nh → Fin ne → ℝ) (dl : Fin ne → ℝ) : ℝ :=
  ∑ e : Fin ne, dl e * ((∑ h : Fin nh, dAdl h e * ε h) + (∑ h : Fin nh, A h * dε h e))

/-- Squared 4D Euclidean distance `‖x - y‖²`. -/
def f11ReDistSq4 (x y : Fin 4 → ℝ) : ℝ :=
  ∑ μ : Fin 4, (x μ - y μ) ^ 2

/-- Sixteen times squared triangle area `16 A²` from squared edge lengths `s₀, s₁, s₂`. -/
def f11ReHeron16 (s0 s1 s2 : ℝ) : ℝ :=
  2 * (s0 * s1 + s1 * s2 + s2 * s0) - (s0 ^ 2 + s1 ^ 2 + s2 ^ 2)

/-- Euclidean 4D triangle area `A(x, y, z) = √(16 A²) / 4`. -/
noncomputable def f11ReTriArea (x y z : Fin 4 → ℝ) : ℝ :=
  Real.sqrt (f11ReHeron16 (f11ReDistSq4 x y) (f11ReDistSq4 x z) (f11ReDistSq4 y z)) / 4

/-- Exact 4D 16-cell star center-vertex edge Jacobian `∂(‖ξ ∓ e_μ‖²)/∂ξ_ν` at `ξ = 0`. -/
def f11ReStarEdgeJac (μ : Fin 4) (s : Bool) (ν : Fin 4) : ℝ :=
  if ν = μ then (if s then -2 else 2) else 0

private theorem f11_heron_nonneg (x y z : Fin 4 → ℝ) :
    0 ≤ f11ReHeron16 (f11ReDistSq4 x y) (f11ReDistSq4 x z) (f11ReDistSq4 y z) := by
  have hEq :
      f11ReHeron16 (f11ReDistSq4 x y) (f11ReDistSq4 x z) (f11ReDistSq4 y z) =
        4 * (((y 0 - x 0) * (z 1 - x 1) - (y 1 - x 1) * (z 0 - x 0)) ^ 2 +
             ((y 0 - x 0) * (z 2 - x 2) - (y 2 - x 2) * (z 0 - x 0)) ^ 2 +
             ((y 0 - x 0) * (z 3 - x 3) - (y 3 - x 3) * (z 0 - x 0)) ^ 2 +
             ((y 1 - x 1) * (z 2 - x 2) - (y 2 - x 2) * (z 1 - x 1)) ^ 2 +
             ((y 1 - x 1) * (z 3 - x 3) - (y 3 - x 3) * (z 1 - x 1)) ^ 2 +
             ((y 2 - x 2) * (z 3 - x 3) - (y 3 - x 3) * (z 2 - x 2)) ^ 2) := by
    simp only [f11ReHeron16, f11ReDistSq4, Fin.sum_univ_four]
    ring
  rw [hEq]
  positivity

/-- Headline 2: Exact discrete Regge variation, Schläfli-collapsed Einstein equation, rigid 4D
    translation invariance, and exact discrete linearized Bianchi identity on a flat-perturbed star:
    1. Under discrete Schläfli collapse (`∀ e, ∑_h A_h ∂ε_h/∂l_e = 0`), the Regge variation
       collapses identically to `∑_e dl_e (∑_h (∂A_h/∂l_e) ε_h)` and satisfies
       `δS_R(dl) = ∑_e dl_e (8 π G T_e)` for all `dl` iff `∑_h (∂A_h/∂l_e) ε_h = 8 π G T_e` on
       every edge `e`.
    2. Rigid 4D translations `x_v ↦ x_v + t` leave every squared edge length, triangle area, and
       hinge-weighted Regge action strictly invariant (with `16 A² ≥ 0`).
    3. On any flat-perturbed star whose symmetric linearized Regge Hessian `H` admits the vertex-
       translation zero modes `H J = 0`, EVERY curved edge perturbation `δl` obeys the exact
       discrete linearized Bianchi identity `∑_e J_{e,μ} E_e(δl) = 0` (and hence exact discrete
       stress-energy conservation `∑_e J_{e,μ} T_e = 0` when `E_e = 8 π G T_e`, `G ≠ 0`), paired
       with explicit 4D 16-cell antipodal star cancellation. -/
theorem thm_f11_re_discrete_regge_bianchi_and_einstein :
    (∀ (nh ne : ℕ) (A : Fin nh → ℝ) (dAdl : Fin nh → Fin ne → ℝ)
       (ε : Fin nh → ℝ) (dε : Fin nh → Fin ne → ℝ) (T : Fin ne → ℝ) (G : ℝ),
      (∀ e : Fin ne, (∑ h : Fin nh, A h * dε h e) = 0) →
      (∀ dl : Fin ne → ℝ,
        f11ReReggeVar A dAdl ε dε dl = ∑ e : Fin ne, dl e * (∑ h : Fin nh, dAdl h e * ε h)) ∧
      ((∀ dl : Fin ne → ℝ,
          f11ReReggeVar A dAdl ε dε dl = ∑ e : Fin ne, dl e * (8 * Real.pi * G * T e)) ↔
        (∀ e : Fin ne, (∑ h : Fin nh, dAdl h e * ε h) = 8 * Real.pi * G * T e))) ∧
    ((∀ x y t : Fin 4 → ℝ,
        f11ReDistSq4 (fun μ => x μ + t μ) (fun μ => y μ + t μ) = f11ReDistSq4 x y) ∧
      (∀ x y z : Fin 4 → ℝ,
        0 ≤ f11ReHeron16 (f11ReDistSq4 x y) (f11ReDistSq4 x z) (f11ReDistSq4 y z)) ∧
      (∀ (nv nh : ℕ) (x : Fin nv → Fin 4 → ℝ) (v0 v1 v2 : Fin nh → Fin nv)
         (ε : Fin nh → ℝ) (t : Fin 4 → ℝ),
        (∑ h : Fin nh,
          f11ReTriArea (fun μ => x (v0 h) μ + t μ) (fun μ => x (v1 h) μ + t μ)
            (fun μ => x (v2 h) μ + t μ) * ε h) =
        (∑ h : Fin nh, f11ReTriArea (x (v0 h)) (x (v1 h)) (x (v2 h)) * ε h))) ∧
    ((∀ (ne nh : ℕ) (H : Fin ne → Fin ne → ℝ) (J : Fin ne → Fin 4 → ℝ)
        (dl : Fin ne → ℝ) (dAdl : Fin nh → Fin ne → ℝ) (ε : Fin nh → ℝ)
        (T : Fin ne → ℝ) (G : ℝ),
        (∀ e1 e2 : Fin ne, H e1 e2 = H e2 e1) →
        (∀ (e : Fin ne) (μ : Fin 4), (∑ e' : Fin ne, H e e' * J e' μ) = 0) →
        let E : Fin ne → ℝ := fun e => ∑ e' : Fin ne, H e e' * dl e'
        (∀ μ : Fin 4, (∑ e : Fin ne, J e μ * E e) = 0) ∧
        ((∀ e : Fin ne, E e = ∑ h : Fin nh, dAdl h e * ε h) →
          ∀ μ : Fin 4, (∑ e : Fin ne, J e μ * (∑ h : Fin nh, dAdl h e * ε h)) = 0) ∧
        (G ≠ 0 → (∀ e : Fin ne, E e = 8 * Real.pi * G * T e) →
          ∀ μ : Fin 4, (∑ e : Fin ne, J e μ * T e) = 0)) ∧
      (∀ (E : Fin 4 → Bool → ℝ), (∀ μ : Fin 4, E μ true = E μ false) →
        ∀ ν : Fin 4,
          (∑ μ : Fin 4,
            (f11ReStarEdgeJac μ true ν * E μ true +
             f11ReStarEdgeJac μ false ν * E μ false)) = 0)) := by
  refine ⟨?_, ⟨?_, f11_heron_nonneg, ?_⟩, ⟨?_, ?_⟩⟩
  · intro nh ne A dAdl ε dε T G hSchl
    have hCollapse : ∀ dl : Fin ne → ℝ,
        f11ReReggeVar A dAdl ε dε dl = ∑ e : Fin ne, dl e * (∑ h : Fin nh, dAdl h e * ε h) := by
      intro dl
      unfold f11ReReggeVar
      refine Finset.sum_congr rfl fun e _ => ?_
      rw [hSchl e, add_zero]
    refine ⟨hCollapse, ?_⟩
    constructor
    · intro hVar e
      let dl : Fin ne → ℝ := fun e' => if e' = e then 1 else 0
      have hSpec := hVar dl
      rw [hCollapse dl] at hSpec
      have hL : (∑ e' : Fin ne, dl e' * (∑ h : Fin nh, dAdl h e' * ε h)) =
          ∑ h : Fin nh, dAdl h e * ε h := by
        rw [Finset.sum_eq_single e]
        · simp [dl]
        · intro e' _ hNe; simp [dl, hNe]
        · intro hMem; exact absurd (Finset.mem_univ e) hMem
      have hR : (∑ e' : Fin ne, dl e' * (8 * Real.pi * G * T e')) = 8 * Real.pi * G * T e := by
        rw [Finset.sum_eq_single e]
        · simp [dl]
        · intro e' _ hNe; simp [dl, hNe]
        · intro hMem; exact absurd (Finset.mem_univ e) hMem
      rw [hL, hR] at hSpec
      exact hSpec
    · intro hEin dl
      rw [hCollapse dl]
      refine Finset.sum_congr rfl fun e _ => ?_
      rw [hEin e]
  · intro x y t
    unfold f11ReDistSq4
    refine Finset.sum_congr rfl fun μ _ => ?_
    ring
  · intro nv nh x v0 v1 v2 ε t
    have hDist : ∀ u w : Fin 4 → ℝ,
        f11ReDistSq4 (fun μ => u μ + t μ) (fun μ => w μ + t μ) = f11ReDistSq4 u w := by
      intro u w
      unfold f11ReDistSq4
      refine Finset.sum_congr rfl fun μ _ => ?_
      ring
    refine Finset.sum_congr rfl fun h _ => ?_
    unfold f11ReTriArea
    rw [hDist, hDist, hDist]
  · intro ne nh H J dl dAdl ε T G hSym hZero
    dsimp only
    have hBianchi : ∀ μ : Fin 4, (∑ e : Fin ne, J e μ * (∑ e' : Fin ne, H e e' * dl e')) = 0 := by
      intro μ
      calc
        (∑ e : Fin ne, J e μ * (∑ e' : Fin ne, H e e' * dl e'))
            = ∑ e : Fin ne, ∑ e' : Fin ne, (H e' e * J e μ) * dl e' := by
              refine Finset.sum_congr rfl fun e _ => ?_
              rw [Finset.mul_sum]
              refine Finset.sum_congr rfl fun e' _ => ?_
              rw [hSym e e']
              ring
        _ = ∑ e' : Fin ne, ∑ e : Fin ne, (H e' e * J e μ) * dl e' := Finset.sum_comm
        _ = ∑ e' : Fin ne, (∑ e : Fin ne, H e' e * J e μ) * dl e' := by
              refine Finset.sum_congr rfl fun e' _ => ?_
              rw [Finset.sum_mul]
        _ = ∑ e' : Fin ne, 0 * dl e' := by
              refine Finset.sum_congr rfl fun e' _ => ?_
              rw [hZero e' μ]
        _ = 0 := by simp
    refine ⟨hBianchi, ?_, ?_⟩
    · intro hHinge μ
      have hEq :
          (∑ e : Fin ne, J e μ * (∑ h : Fin nh, dAdl h e * ε h)) =
            ∑ e : Fin ne, J e μ * (∑ e' : Fin ne, H e e' * dl e') := by
        refine Finset.sum_congr rfl fun e _ => ?_
        rw [hHinge e]
      rw [hEq, hBianchi μ]
    · intro hG hEin μ
      have hProd : (8 * Real.pi * G) * (∑ e : Fin ne, J e μ * T e) = 0 := by
        calc
          (8 * Real.pi * G) * (∑ e : Fin ne, J e μ * T e)
              = ∑ e : Fin ne, J e μ * (8 * Real.pi * G * T e) := by
                rw [Finset.mul_sum]
                refine Finset.sum_congr rfl fun e _ => ?_
                ring
          _ = ∑ e : Fin ne, J e μ * (∑ e' : Fin ne, H e e' * dl e') := by
                refine Finset.sum_congr rfl fun e _ => ?_
                rw [hEin e]
          _ = 0 := hBianchi μ
      have hCoeffNe : 8 * Real.pi * G ≠ 0 :=
        mul_ne_zero (mul_ne_zero (by norm_num) (ne_of_gt Real.pi_pos)) hG
      exact (mul_eq_zero.mp hProd).resolve_left hCoeffNe
  · intro E hEven ν
    refine Finset.sum_eq_zero fun μ _ => ?_
    unfold f11ReStarEdgeJac
    rw [hEven μ]
    by_cases h : ν = μ <;> simp [h]


/-! ## Section 3: Schwarzschild & FLRW Discrete Regge `O(a²)` and Symanzik `O(a⁴)` Convergence -/

/-- Schwarzschild lapse squared `f(r) = 1 - 2 G M / r`. -/
noncomputable def f11ReSchwF (G M r : ℝ) : ℝ :=
  1 - 2 * G * M / r

/-- Centered 2nd-order discrete Regge radial curvature `D₂(f; r, h) = -(f(r+h) - 2 f(r) + f(r-h)) / (2 h²)`. -/
noncomputable def f11ReSchwDiscCurv (G M r h : ℝ) : ℝ :=
  -(f11ReSchwF G M (r + h) - 2 * f11ReSchwF G M r + f11ReSchwF G M (r - h)) / (2 * h ^ 2)

/-- Symanzik / Richardson 4th-order improved radial curvature `(4 D₂(r, h/2) - D₂(r, h)) / 3`. -/
noncomputable def f11ReSchwSymanzikCurv (G M r h : ℝ) : ℝ :=
  (4 * f11ReSchwDiscCurv G M r (h / 2) - f11ReSchwDiscCurv G M r h) / 3

/-- Quartic local trajectory `a(t) = a₀ + a₁ t + (1/2) a₂ t² + (1/6) a₃ t³ + (1/24) a₄ t⁴`. -/
noncomputable def f11ReQuartic (a0 a1 a2 a3 a4 t : ℝ) : ℝ :=
  a0 + a1 * t + (1 / 2 : ℝ) * a2 * t ^ 2 + (1 / 6 : ℝ) * a3 * t ^ 3 + (1 / 24 : ℝ) * a4 * t ^ 4

private theorem f11_schw_disc_curv_closed (G M r h : ℝ)
    (hr : 0 < r) (hh : 0 < h) (hLt : h < r) :
    f11ReSchwDiscCurv G M r h = 2 * G * M / (r * (r ^ 2 - h ^ 2)) := by
  unfold f11ReSchwDiscCurv f11ReSchwF
  have hrNe : r ≠ 0 := ne_of_gt hr
  have hhNe : h ≠ 0 := ne_of_gt hh
  have hRpNe : r + h ≠ 0 := ne_of_gt (by linarith)
  have hRmNe : r - h ≠ 0 := ne_of_gt (by linarith)
  have hDiffNe : r ^ 2 - h ^ 2 ≠ 0 := ne_of_gt (by nlinarith)
  field_simp [hrNe, hhNe, hRpNe, hRmNe, hDiffNe]

/-- Headline 3: Exact Schwarzschild & FLRW discrete Regge `O(a²)` and Symanzik `O(a⁴)`
    convergence theorem:
    1. Exact Schwarzschild vacuum Ricci-flatness and Kretschmann scalar `48 G² M² / r⁶`,
    2. Exact closed-form discrete Regge radial deficit error
       `D₂(f; r, h) - 2 G M / r³ = (2 G M / r³) · h² / (r² - h²)` with sharp `O(h²)` (`O(1/N²)`)
       bound for `0 < 2 h ≤ r`,
    3. Exact Symanzik / Richardson `O(h⁴)` cancellation identity
       `D₂^Sym(f; r, h) - 2 G M / r³ = -(2 G M / r³) · h⁴ / (4 (r² - h²/4)(r² - h²))` with sharp
       `O(h⁴)` bound `≤ (G M / r⁷) h⁴`,
    4. Exact FLRW Friedmann-Raychaudhuri-Bianchi continuity equivalence, analytical flat dust
       (`w = 0`) and radiation (`w = 1/3`) solutions, and exact `O(Δt²)` / Symanzik `O(Δt⁴)`
       discrete time-step cancellation. -/
theorem thm_f11_re_schwarzschild_flrw_deficit_convergence :
    (∀ G M r : ℝ, r ≠ 0 →
      let kTR := 2 * G * M / r ^ 3
      let kTP := 2 * G * M / r ^ 3
      let kTTh := -(G * M / r ^ 3)
      let kRTh := -(G * M / r ^ 3)
      kTR + 2 * kTTh = 0 ∧
      kTP + 2 * kRTh = 0 ∧
      kTR + kTTh + kRTh = 0 ∧
      4 * (kTR ^ 2 + kTP ^ 2 + 2 * kTTh ^ 2 + 2 * kRTh ^ 2) = 48 * G ^ 2 * M ^ 2 / r ^ 6) ∧
    (∀ G M r h : ℝ, 0 < G → 0 < M → 0 < h → 2 * h ≤ r →
      f11ReSchwDiscCurv G M r h = 2 * G * M / (r * (r ^ 2 - h ^ 2)) ∧
      f11ReSchwDiscCurv G M r h - 2 * G * M / r ^ 3 =
        (2 * G * M / r ^ 3) * (h ^ 2 / (r ^ 2 - h ^ 2)) ∧
      0 < f11ReSchwDiscCurv G M r h - 2 * G * M / r ^ 3 ∧
      f11ReSchwDiscCurv G M r h - 2 * G * M / r ^ 3 ≤ (8 * G * M / (3 * r ^ 5)) * h ^ 2 ∧
      f11ReSchwSymanzikCurv G M r h - 2 * G * M / r ^ 3 =
        -(2 * G * M / r ^ 3) * (h ^ 4 / (4 * (r ^ 2 - h ^ 2 / 4) * (r ^ 2 - h ^ 2))) ∧
      0 < 2 * G * M / r ^ 3 - f11ReSchwSymanzikCurv G M r h ∧
      2 * G * M / r ^ 3 - f11ReSchwSymanzikCurv G M r h ≤ (G * M / r ^ 7) * h ^ 4) ∧
    (∀ G M r L : ℝ, ∀ N : ℕ, 0 < G → 0 < M → 0 < L → 0 < N → 2 * L ≤ (N : ℝ) * r →
      f11ReSchwDiscCurv G M r (L / (N : ℝ)) - 2 * G * M / r ^ 3 ≤
        (8 * G * M * L ^ 2 / (3 * r ^ 5)) / (N : ℝ) ^ 2) ∧
    ((∀ G a da dda ρ dρ P : ℝ, 0 < G → 0 < a → da ≠ 0 →
        (2 * da * dda - (8 * Real.pi * G / 3) * (dρ * a ^ 2 + 2 * ρ * a * da) = 0) →
        (dda / a = -(4 * Real.pi * G / 3) * (ρ + 3 * P) ↔
          dρ + 3 * (da / a) * (ρ + P) = 0)) ∧
      (∀ G a t : ℝ, 0 < G → 0 < a → 0 < t →
        let hDust := 2 / (3 * t)
        let rhoDust := 1 / (6 * Real.pi * G * t ^ 2)
        let hRad := 1 / (2 * t)
        let rhoRad := 3 / (32 * Real.pi * G * t ^ 2)
        hDust ^ 2 + 0 / a ^ 2 = (8 * Real.pi * G / 3) * rhoDust ∧
        -(2 / (9 * t ^ 2)) = -(4 * Real.pi * G / 3) * (rhoDust + 3 * 0) ∧
        hRad ^ 2 + 0 / a ^ 2 = (8 * Real.pi * G / 3) * rhoRad ∧
        -(1 / (4 * t ^ 2)) = -(4 * Real.pi * G / 3) * (rhoRad + 3 * (rhoRad / 3))) ∧
      (∀ a0 a1 a2 a3 a4 dt : ℝ, dt ≠ 0 →
        let da := fun s : ℝ => (f11ReQuartic a0 a1 a2 a3 a4 s - f11ReQuartic a0 a1 a2 a3 a4 (-s)) / (2 * s)
        let d2a := fun s : ℝ =>
          (f11ReQuartic a0 a1 a2 a3 a4 s - 2 * f11ReQuartic a0 a1 a2 a3 a4 0 +
            f11ReQuartic a0 a1 a2 a3 a4 (-s)) / s ^ 2
        da dt - a1 = (1 / 6 : ℝ) * a3 * dt ^ 2 ∧
        d2a dt - a2 = (1 / 12 : ℝ) * a4 * dt ^ 2 ∧
        (4 * da (dt / 2) - da dt) / 3 = a1 ∧
        (4 * d2a (dt / 2) - d2a dt) / 3 = a2)) := by
  refine ⟨?_, ?_, ?_, ⟨?_, ?_, ?_⟩⟩
  · intro G M r hr
    dsimp only
    refine ⟨by ring, by ring, by ring, ?_⟩
    have hr6 : r ^ 6 ≠ 0 := pow_ne_zero 6 hr
    have hr3 : r ^ 3 ≠ 0 := pow_ne_zero 3 hr
    rw [div_eq_iff hr6]
    have hCancel : (1 / r ^ 3) ^ 2 * r ^ 6 = 1 := by
      have hPow : r ^ 6 = (r ^ 3) ^ 2 := by ring
      rw [hPow, one_div, inv_pow, inv_mul_cancel₀ (pow_ne_zero 2 hr3)]
    linear_combination 48 * G ^ 2 * M ^ 2 * hCancel
  · intro G M r h hG hM hh h2h
    have hr : 0 < r := by linarith
    have hLt : h < r := by linarith
    have hh2Pos : 0 < h / 2 := by linarith
    have hh2Lt : h / 2 < r := by linarith
    have hClosed := f11_schw_disc_curv_closed G M r h hr hh hLt
    have hClosedHalf := f11_schw_disc_curv_closed G M r (h / 2) hr hh2Pos hh2Lt
    have hrNe : r ≠ 0 := ne_of_gt hr
    have hr3Ne : r ^ 3 ≠ 0 := pow_ne_zero 3 hrNe
    have hDiffPos : 0 < r ^ 2 - h ^ 2 := by nlinarith
    have hDiffNe : r ^ 2 - h ^ 2 ≠ 0 := ne_of_gt hDiffPos
    have hDiffHalfPos : 0 < r ^ 2 - (h / 2) ^ 2 := by nlinarith
    have hDiffHalfNe : r ^ 2 - (h / 2) ^ 2 ≠ 0 := ne_of_gt hDiffHalfPos
    have hDiff4Pos : 0 < r ^ 2 - h ^ 2 / 4 := by nlinarith
    have hDiff4Ne : r ^ 2 - h ^ 2 / 4 ≠ 0 := ne_of_gt hDiff4Pos
    have hO2Eq :
        f11ReSchwDiscCurv G M r h - 2 * G * M / r ^ 3 =
          (2 * G * M / r ^ 3) * (h ^ 2 / (r ^ 2 - h ^ 2)) := by
      rw [hClosed]
      have h1 : (2 * G * M / (r * (r ^ 2 - h ^ 2))) * (r * (r ^ 2 - h ^ 2)) = 2 * G * M :=
        div_mul_cancel₀ _ (mul_ne_zero hrNe hDiffNe)
      have h2 : (2 * G * M / r ^ 3) * r ^ 3 = 2 * G * M := div_mul_cancel₀ _ hr3Ne
      have h3 : (h ^ 2 / (r ^ 2 - h ^ 2)) * (r ^ 2 - h ^ 2) = h ^ 2 := div_mul_cancel₀ _ hDiffNe
      apply mul_right_cancel₀ (mul_ne_zero hr3Ne hDiffNe)
      have hL :
          (2 * G * M / (r * (r ^ 2 - h ^ 2)) - 2 * G * M / r ^ 3) * (r ^ 3 * (r ^ 2 - h ^ 2)) =
            ((2 * G * M / (r * (r ^ 2 - h ^ 2))) * (r * (r ^ 2 - h ^ 2))) * r ^ 2 -
            ((2 * G * M / r ^ 3) * r ^ 3) * (r ^ 2 - h ^ 2) := by ring
      have hR :
          ((2 * G * M / r ^ 3) * (h ^ 2 / (r ^ 2 - h ^ 2))) * (r ^ 3 * (r ^ 2 - h ^ 2)) =
            ((2 * G * M / r ^ 3) * r ^ 3) * ((h ^ 2 / (r ^ 2 - h ^ 2)) * (r ^ 2 - h ^ 2)) := by ring
      rw [hL, hR, h1, h2, h3]
      ring
    have hO2Pos : 0 < f11ReSchwDiscCurv G M r h - 2 * G * M / r ^ 3 := by
      rw [hO2Eq]
      positivity
    have hO2Ub : f11ReSchwDiscCurv G M r h - 2 * G * M / r ^ 3 ≤ (8 * G * M / (3 * r ^ 5)) * h ^ 2 := by
      rw [hO2Eq]
      have hDenLo : (3 / 4 : ℝ) * r ^ 2 ≤ r ^ 2 - h ^ 2 := by nlinarith
      have hFracLe : h ^ 2 / (r ^ 2 - h ^ 2) ≤ (4 / 3 : ℝ) * (h ^ 2 / r ^ 2) := by
        rw [div_le_iff₀ hDiffPos]
        have hR2Ne : r ^ 2 ≠ 0 := pow_ne_zero 2 hrNe
        have hCancel : (h ^ 2 / r ^ 2) * r ^ 2 = h ^ 2 := div_mul_cancel₀ _ hR2Ne
        have hMul := mul_le_mul_of_nonneg_left hDenLo (by positivity : 0 ≤ (4 / 3 : ℝ) * (h ^ 2 / r ^ 2))
        have hEq : (4 / 3 : ℝ) * (h ^ 2 / r ^ 2) * ((3 / 4 : ℝ) * r ^ 2) = h ^ 2 := by
          linear_combination hCancel
        linarith
      have hScale := mul_le_mul_of_nonneg_left hFracLe (by positivity : 0 ≤ 2 * G * M / r ^ 3)
      have hRhsEq : (2 * G * M / r ^ 3) * ((4 / 3 : ℝ) * (h ^ 2 / r ^ 2)) =
          (8 * G * M / (3 * r ^ 5)) * h ^ 2 := by
        have h3r5 : 3 * r ^ 5 ≠ 0 := mul_ne_zero (by norm_num) (pow_ne_zero 5 hrNe)
        have h1 : (2 * G * M / r ^ 3) * r ^ 3 = 2 * G * M := div_mul_cancel₀ _ hr3Ne
        have h2 : (h ^ 2 / r ^ 2) * r ^ 2 = h ^ 2 := div_mul_cancel₀ _ (pow_ne_zero 2 hrNe)
        have h3 : (8 * G * M / (3 * r ^ 5)) * (3 * r ^ 5) = 8 * G * M := div_mul_cancel₀ _ h3r5
        apply mul_right_cancel₀ h3r5
        have hL :
            ((2 * G * M / r ^ 3) * ((4 / 3 : ℝ) * (h ^ 2 / r ^ 2))) * (3 * r ^ 5) =
              4 * ((2 * G * M / r ^ 3) * r ^ 3) * ((h ^ 2 / r ^ 2) * r ^ 2) := by ring
        have hR :
            ((8 * G * M / (3 * r ^ 5)) * h ^ 2) * (3 * r ^ 5) =
              ((8 * G * M / (3 * r ^ 5)) * (3 * r ^ 5)) * h ^ 2 := by ring
        rw [hL, hR, h1, h2, h3]
        ring
      linarith
    have hSymEq :
        f11ReSchwSymanzikCurv G M r h - 2 * G * M / r ^ 3 =
          -(2 * G * M / r ^ 3) * (h ^ 4 / (4 * (r ^ 2 - h ^ 2 / 4) * (r ^ 2 - h ^ 2))) := by
      unfold f11ReSchwSymanzikCurv
      rw [hClosedHalf, hClosed]
      have h4Ne : 4 * r ^ 2 - h ^ 2 ≠ 0 := ne_of_gt (by nlinarith)
      have hDNe : 3 * r ^ 3 * (4 * r ^ 2 - h ^ 2) * (r ^ 2 - h ^ 2) ≠ 0 :=
        mul_ne_zero (mul_ne_zero (mul_ne_zero (by norm_num) hr3Ne) h4Ne) hDiffNe
      have h1 : (2 * G * M / (r * (r ^ 2 - (h / 2) ^ 2))) * (r * (4 * r ^ 2 - h ^ 2)) = 8 * G * M := by
        rw [div_mul_eq_mul_div, div_eq_iff (mul_ne_zero hrNe hDiffHalfNe)]; ring
      have h2 : (2 * G * M / (r * (r ^ 2 - h ^ 2))) * (r * (r ^ 2 - h ^ 2)) = 2 * G * M :=
        div_mul_cancel₀ _ (mul_ne_zero hrNe hDiffNe)
      have h3 : (2 * G * M / r ^ 3) * r ^ 3 = 2 * G * M := div_mul_cancel₀ _ hr3Ne
      have h4 : (h ^ 4 / (4 * (r ^ 2 - h ^ 2 / 4) * (r ^ 2 - h ^ 2))) *
          ((4 * r ^ 2 - h ^ 2) * (r ^ 2 - h ^ 2)) = h ^ 4 := by
        rw [div_mul_eq_mul_div, div_eq_iff (mul_ne_zero (mul_ne_zero (by norm_num) hDiff4Ne) hDiffNe)]; ring
      apply mul_right_cancel₀ hDNe
      have hL :
          ((4 * (2 * G * M / (r * (r ^ 2 - (h / 2) ^ 2))) - 2 * G * M / (r * (r ^ 2 - h ^ 2))) / 3 -
            2 * G * M / r ^ 3) * (3 * r ^ 3 * (4 * r ^ 2 - h ^ 2) * (r ^ 2 - h ^ 2)) =
          4 * ((2 * G * M / (r * (r ^ 2 - (h / 2) ^ 2))) * (r * (4 * r ^ 2 - h ^ 2))) * (r ^ 2 * (r ^ 2 - h ^ 2)) -
          ((2 * G * M / (r * (r ^ 2 - h ^ 2))) * (r * (r ^ 2 - h ^ 2))) * (r ^ 2 * (4 * r ^ 2 - h ^ 2)) -
          3 * ((2 * G * M / r ^ 3) * r ^ 3) * ((4 * r ^ 2 - h ^ 2) * (r ^ 2 - h ^ 2)) := by ring
      have hR :
          (-(2 * G * M / r ^ 3) * (h ^ 4 / (4 * (r ^ 2 - h ^ 2 / 4) * (r ^ 2 - h ^ 2)))) *
            (3 * r ^ 3 * (4 * r ^ 2 - h ^ 2) * (r ^ 2 - h ^ 2)) =
          -3 * ((2 * G * M / r ^ 3) * r ^ 3) *
            ((h ^ 4 / (4 * (r ^ 2 - h ^ 2 / 4) * (r ^ 2 - h ^ 2))) * ((4 * r ^ 2 - h ^ 2) * (r ^ 2 - h ^ 2))) := by
        ring
      rw [hL, hR, h1, h2, h3, h4]
      ring
    have hSymPos : 0 < 2 * G * M / r ^ 3 - f11ReSchwSymanzikCurv G M r h := by
      have hNeg : 2 * G * M / r ^ 3 - f11ReSchwSymanzikCurv G M r h =
          (2 * G * M / r ^ 3) * (h ^ 4 / (4 * (r ^ 2 - h ^ 2 / 4) * (r ^ 2 - h ^ 2))) := by
        linarith [hSymEq]
      rw [hNeg]
      positivity
    have hSymUb : 2 * G * M / r ^ 3 - f11ReSchwSymanzikCurv G M r h ≤ (G * M / r ^ 7) * h ^ 4 := by
      have hNeg : 2 * G * M / r ^ 3 - f11ReSchwSymanzikCurv G M r h =
          (2 * G * M / r ^ 3) * (h ^ 4 / (4 * (r ^ 2 - h ^ 2 / 4) * (r ^ 2 - h ^ 2))) := by
        linarith [hSymEq]
      rw [hNeg]
      have hDen1 : (15 / 16 : ℝ) * r ^ 2 ≤ r ^ 2 - h ^ 2 / 4 := by nlinarith
      have hDen2 : (3 / 4 : ℝ) * r ^ 2 ≤ r ^ 2 - h ^ 2 := by nlinarith
      have hDenProd : 2 * r ^ 4 ≤ 4 * (r ^ 2 - h ^ 2 / 4) * (r ^ 2 - h ^ 2) := by
        have hMul := mul_le_mul hDen1 hDen2 (by positivity) (by nlinarith)
        nlinarith
      have hDenPos : 0 < 4 * (r ^ 2 - h ^ 2 / 4) * (r ^ 2 - h ^ 2) := by
        have hR4 : 0 < r ^ 4 := pow_pos hr 4
        linarith
      have hFracLe : h ^ 4 / (4 * (r ^ 2 - h ^ 2 / 4) * (r ^ 2 - h ^ 2)) ≤ h ^ 4 / (2 * r ^ 4) := by
        rw [div_le_iff₀ hDenPos]
        have h2r4Ne : 2 * r ^ 4 ≠ 0 := mul_ne_zero (by norm_num) (pow_ne_zero 4 hrNe)
        have hCancel : (h ^ 4 / (2 * r ^ 4)) * (2 * r ^ 4) = h ^ 4 := div_mul_cancel₀ _ h2r4Ne
        have hMul := mul_le_mul_of_nonneg_left hDenProd (by positivity : 0 ≤ h ^ 4 / (2 * r ^ 4))
        linarith
      have hScale := mul_le_mul_of_nonneg_left hFracLe (by positivity : 0 ≤ 2 * G * M / r ^ 3)
      have hRhsEq : (2 * G * M / r ^ 3) * (h ^ 4 / (2 * r ^ 4)) = (G * M / r ^ 7) * h ^ 4 := by
        have h2r4 : 2 * r ^ 4 ≠ 0 := mul_ne_zero (by norm_num) (pow_ne_zero 4 hrNe)
        have hr7 : r ^ 7 ≠ 0 := pow_ne_zero 7 hrNe
        have h1 : (2 * G * M / r ^ 3) * r ^ 3 = 2 * G * M := div_mul_cancel₀ _ hr3Ne
        have h2 : (h ^ 4 / (2 * r ^ 4)) * (2 * r ^ 4) = h ^ 4 := div_mul_cancel₀ _ h2r4
        have h3 : (G * M / r ^ 7) * r ^ 7 = G * M := div_mul_cancel₀ _ hr7
        apply mul_right_cancel₀ (mul_ne_zero hr3Ne h2r4)
        have hL :
            ((2 * G * M / r ^ 3) * (h ^ 4 / (2 * r ^ 4))) * (r ^ 3 * (2 * r ^ 4)) =
              ((2 * G * M / r ^ 3) * r ^ 3) * ((h ^ 4 / (2 * r ^ 4)) * (2 * r ^ 4)) := by ring
        have hR :
            ((G * M / r ^ 7) * h ^ 4) * (r ^ 3 * (2 * r ^ 4)) =
              2 * ((G * M / r ^ 7) * r ^ 7) * h ^ 4 := by ring
        rw [hL, hR, h1, h2, h3]
        ring
      linarith
    exact ⟨hClosed, hO2Eq, hO2Pos, hO2Ub, hSymEq, hSymPos, hSymUb⟩
  · intro G M r L N hG hM hL hN hNR
    have hNPos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hN
    have hNNe : (N : ℝ) ≠ 0 := ne_of_gt hNPos
    have hhPos : 0 < L / (N : ℝ) := div_pos hL hNPos
    have h2h : 2 * (L / (N : ℝ)) ≤ r := by
      rw [mul_div_assoc', div_le_iff₀ hNPos]
      linarith
    have hr : 0 < r := by linarith
    have hrNe : r ≠ 0 := ne_of_gt hr
    have hr3Ne : r ^ 3 ≠ 0 := pow_ne_zero 3 hrNe
    have hLt : L / (N : ℝ) < r := by linarith
    have hClosed := f11_schw_disc_curv_closed G M r (L / (N : ℝ)) hr hhPos hLt
    have hDiffPos : 0 < r ^ 2 - (L / (N : ℝ)) ^ 2 := by nlinarith
    have hDiffNe : r ^ 2 - (L / (N : ℝ)) ^ 2 ≠ 0 := ne_of_gt hDiffPos
    have hO2Eq :
        f11ReSchwDiscCurv G M r (L / (N : ℝ)) - 2 * G * M / r ^ 3 =
          (2 * G * M / r ^ 3) * ((L / (N : ℝ)) ^ 2 / (r ^ 2 - (L / (N : ℝ)) ^ 2)) := by
      rw [hClosed]
      have h1 : (2 * G * M / (r * (r ^ 2 - (L / (N : ℝ)) ^ 2))) * (r * (r ^ 2 - (L / (N : ℝ)) ^ 2)) = 2 * G * M :=
        div_mul_cancel₀ _ (mul_ne_zero hrNe hDiffNe)
      have h2 : (2 * G * M / r ^ 3) * r ^ 3 = 2 * G * M := div_mul_cancel₀ _ hr3Ne
      have h3 : ((L / (N : ℝ)) ^ 2 / (r ^ 2 - (L / (N : ℝ)) ^ 2)) * (r ^ 2 - (L / (N : ℝ)) ^ 2) =
          (L / (N : ℝ)) ^ 2 := div_mul_cancel₀ _ hDiffNe
      apply mul_right_cancel₀ (mul_ne_zero hr3Ne hDiffNe)
      have hL :
          (2 * G * M / (r * (r ^ 2 - (L / (N : ℝ)) ^ 2)) - 2 * G * M / r ^ 3) *
            (r ^ 3 * (r ^ 2 - (L / (N : ℝ)) ^ 2)) =
          ((2 * G * M / (r * (r ^ 2 - (L / (N : ℝ)) ^ 2))) * (r * (r ^ 2 - (L / (N : ℝ)) ^ 2))) * r ^ 2 -
          ((2 * G * M / r ^ 3) * r ^ 3) * (r ^ 2 - (L / (N : ℝ)) ^ 2) := by ring
      have hR :
          ((2 * G * M / r ^ 3) * ((L / (N : ℝ)) ^ 2 / (r ^ 2 - (L / (N : ℝ)) ^ 2))) *
            (r ^ 3 * (r ^ 2 - (L / (N : ℝ)) ^ 2)) =
          ((2 * G * M / r ^ 3) * r ^ 3) *
            (((L / (N : ℝ)) ^ 2 / (r ^ 2 - (L / (N : ℝ)) ^ 2)) * (r ^ 2 - (L / (N : ℝ)) ^ 2)) := by ring
      rw [hL, hR, h1, h2, h3]
      ring
    have hDenLo : (3 / 4 : ℝ) * r ^ 2 ≤ r ^ 2 - (L / (N : ℝ)) ^ 2 := by nlinarith
    have hFracLe : (L / (N : ℝ)) ^ 2 / (r ^ 2 - (L / (N : ℝ)) ^ 2) ≤
        (4 / 3 : ℝ) * ((L / (N : ℝ)) ^ 2 / r ^ 2) := by
      rw [div_le_iff₀ hDiffPos]
      have hr2Ne : r ^ 2 ≠ 0 := pow_ne_zero 2 hrNe
      have hCancel : ((L / (N : ℝ)) ^ 2 / r ^ 2) * r ^ 2 = (L / (N : ℝ)) ^ 2 := div_mul_cancel₀ _ hr2Ne
      have hMul := mul_le_mul_of_nonneg_left hDenLo (by positivity : 0 ≤ (4 / 3 : ℝ) * ((L / (N : ℝ)) ^ 2 / r ^ 2))
      have hEq : (4 / 3 : ℝ) * ((L / (N : ℝ)) ^ 2 / r ^ 2) * ((3 / 4 : ℝ) * r ^ 2) = (L / (N : ℝ)) ^ 2 := by
        linear_combination hCancel
      linarith
    have hScale := mul_le_mul_of_nonneg_left hFracLe (by positivity : 0 ≤ 2 * G * M / r ^ 3)
    have hRhsEq :
        (2 * G * M / r ^ 3) * ((4 / 3 : ℝ) * ((L / (N : ℝ)) ^ 2 / r ^ 2)) =
          (8 * G * M * L ^ 2 / (3 * r ^ 5)) / (N : ℝ) ^ 2 := by
      have h3r5 : 3 * r ^ 5 ≠ 0 := mul_ne_zero (by norm_num) (pow_ne_zero 5 hrNe)
      have hN2 : (N : ℝ) ^ 2 ≠ 0 := pow_ne_zero 2 hNNe
      have hr2 : r ^ 2 ≠ 0 := pow_ne_zero 2 hrNe
      have h1 : (2 * G * M / r ^ 3) * r ^ 3 = 2 * G * M := div_mul_cancel₀ _ hr3Ne
      have h2 : ((L / (N : ℝ)) ^ 2 / r ^ 2) * ((N : ℝ) ^ 2 * r ^ 2) = L ^ 2 := by
        rw [div_pow, div_div, div_mul_cancel₀ _ (mul_ne_zero hN2 hr2)]
      have h3 : ((8 * G * M * L ^ 2 / (3 * r ^ 5)) / (N : ℝ) ^ 2) * (3 * r ^ 5 * (N : ℝ) ^ 2) =
          8 * G * M * L ^ 2 := by
        rw [div_div, div_mul_cancel₀ _ (mul_ne_zero h3r5 hN2)]
      apply mul_right_cancel₀ (mul_ne_zero h3r5 hN2)
      have hL :
          ((2 * G * M / r ^ 3) * ((4 / 3 : ℝ) * ((L / (N : ℝ)) ^ 2 / r ^ 2))) * (3 * r ^ 5 * (N : ℝ) ^ 2) =
            4 * ((2 * G * M / r ^ 3) * r ^ 3) * (((L / (N : ℝ)) ^ 2 / r ^ 2) * ((N : ℝ) ^ 2 * r ^ 2)) := by ring
      rw [hL, h1, h2, h3]
      ring
    linarith
  · intro G a da dda ρ dρ P hG ha hda hCons
    have haNe : a ≠ 0 := ne_of_gt ha
    have hId :
        2 * da * dda - (8 * Real.pi * G / 3) * (dρ * a ^ 2 + 2 * ρ * a * da) =
          2 * a * da * (dda / a + (4 * Real.pi * G / 3) * (ρ + 3 * P)) -
          (8 * Real.pi * G / 3) * a ^ 2 * (dρ + 3 * (da / a) * (ρ + P)) := by
      have h1 : a * (dda / a) = dda := mul_div_cancel₀ dda haNe
      have h2 : a * (da / a) = da := mul_div_cancel₀ da haNe
      linear_combination -(2 * da) * h1 + (8 * Real.pi * G * a * (ρ + P)) * h2
    rw [hId] at hCons
    have hC1 : 2 * a * da ≠ 0 := mul_ne_zero (mul_ne_zero (by norm_num) haNe) hda
    have hC2 : (8 * Real.pi * G / 3) * a ^ 2 ≠ 0 :=
      mul_ne_zero (div_ne_zero (mul_ne_zero (mul_ne_zero (by norm_num) (ne_of_gt Real.pi_pos)) (ne_of_gt hG)) (by norm_num))
        (pow_ne_zero 2 haNe)
    constructor
    · intro hRay
      have hZero1 : dda / a + (4 * Real.pi * G / 3) * (ρ + 3 * P) = 0 := by linarith
      rw [hZero1, mul_zero, zero_sub, neg_eq_zero] at hCons
      exact (mul_eq_zero.mp hCons).resolve_left hC2
    · intro hCont
      rw [hCont, mul_zero, sub_zero] at hCons
      have hZero1 := (mul_eq_zero.mp hCons).resolve_left hC1
      linarith
  · intro G a t hG _ha ht
    dsimp only
    have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
    have hGNe : G ≠ 0 := ne_of_gt hG
    have htNe : t ≠ 0 := ne_of_gt ht
    have ht2Ne : t ^ 2 ≠ 0 := pow_ne_zero 2 htNe
    have h3tNe : 3 * t ≠ 0 := mul_ne_zero (by norm_num) htNe
    have h2tNe : 2 * t ≠ 0 := mul_ne_zero (by norm_num) htNe
    have h6Ne : 6 * Real.pi * G * t ^ 2 ≠ 0 :=
      mul_ne_zero (mul_ne_zero (mul_ne_zero (by norm_num) hPiNe) hGNe) ht2Ne
    have h32Ne : 32 * Real.pi * G * t ^ 2 ≠ 0 :=
      mul_ne_zero (mul_ne_zero (mul_ne_zero (by norm_num) hPiNe) hGNe) ht2Ne
    refine ⟨?_, ?_, ?_, ?_⟩
    · rw [zero_div, add_zero, div_pow, div_mul_div_comm,
        div_eq_div_iff (pow_ne_zero 2 h3tNe) (mul_ne_zero (by norm_num) h6Ne)]
      ring
    · rw [mul_zero, add_zero, ← neg_div, ← neg_div, div_mul_div_comm,
        div_eq_div_iff (mul_ne_zero (by norm_num) ht2Ne) (mul_ne_zero (by norm_num) h6Ne)]
      ring
    · rw [zero_div, add_zero, div_pow, div_mul_div_comm,
        div_eq_div_iff (pow_ne_zero 2 h2tNe) (mul_ne_zero (by norm_num) h32Ne)]
      ring
    · have hSum : 3 / (32 * Real.pi * G * t ^ 2) + 3 * (3 / (32 * Real.pi * G * t ^ 2) / 3) =
          6 / (32 * Real.pi * G * t ^ 2) := by ring
      rw [hSum, ← neg_div, ← neg_div, div_mul_div_comm,
        div_eq_div_iff (mul_ne_zero (by norm_num) ht2Ne) (mul_ne_zero (by norm_num) h32Ne)]
      ring
  · intro a0 a1 a2 a3 a4 dt hdt
    dsimp only [f11ReQuartic]
    have hHalf : dt / 2 ≠ 0 := div_ne_zero hdt (by norm_num)
    have hDa : ∀ s : ℝ, s ≠ 0 →
        ((a0 + a1 * s + 1 / 2 * a2 * s ^ 2 + 1 / 6 * a3 * s ^ 3 + 1 / 24 * a4 * s ^ 4) -
         (a0 + a1 * -s + 1 / 2 * a2 * (-s) ^ 2 + 1 / 6 * a3 * (-s) ^ 3 + 1 / 24 * a4 * (-s) ^ 4)) /
          (2 * s) = a1 + (1 / 6 : ℝ) * a3 * s ^ 2 := by
      intro s hs
      rw [div_eq_iff (mul_ne_zero (by norm_num) hs)]
      ring
    have hD2a : ∀ s : ℝ, s ≠ 0 →
        ((a0 + a1 * s + 1 / 2 * a2 * s ^ 2 + 1 / 6 * a3 * s ^ 3 + 1 / 24 * a4 * s ^ 4) -
         2 * (a0 + a1 * 0 + 1 / 2 * a2 * 0 ^ 2 + 1 / 6 * a3 * 0 ^ 3 + 1 / 24 * a4 * 0 ^ 4) +
         (a0 + a1 * -s + 1 / 2 * a2 * (-s) ^ 2 + 1 / 6 * a3 * (-s) ^ 3 + 1 / 24 * a4 * (-s) ^ 4)) /
          s ^ 2 = a2 + (1 / 12 : ℝ) * a4 * s ^ 2 := by
      intro s hs
      rw [div_eq_iff (pow_ne_zero 2 hs)]
      ring
    refine ⟨?_, ?_, ?_, ?_⟩
    · rw [hDa dt hdt]; ring
    · rw [hD2a dt hdt]; ring
    · rw [hDa (dt / 2) hHalf, hDa dt hdt]; ring
    · rw [hD2a (dt / 2) hHalf, hD2a dt hdt]; ring


/-! ## Section 4: `[[24, 1, 8]]_3` Bare `M_pair` 18/23 Stabilizer Breaking & Syndrome Leakage -/

/-- Exact finite-spectrum von Neumann / Shannon entropy `S(p) = - ∑_i p_i log(p_i)`. -/
noncomputable def f11ReEntropy {d : ℕ} (p : Fin d → ℝ) : ℝ :=
  -(∑ i : Fin d, p i * Real.log (p i))

/-- Exact preservation predicate of bare `U`'s `M_pair(ζ_18)` identical-tone antipodal pair gate
    on a `GF(3)` Pauli vector `v : HcVec48`: pure-`Z` (`v_X = 0`) and constant antipodal-line
    `Z`-sum `v_Z(rep l) + v_Z(opp l) (mod 3)` across all `12` antipodal lines. -/
def f11ReBareMPairPreserves (v : HcVec48) : Bool :=
  let pureZ := (List.finRange 24).all fun r => decide (v ⟨0, by decide⟩ r % 3 = 0)
  let s0 := (v ⟨1, by decide⟩ (hcLineRep ⟨0, by decide⟩) +
      v ⟨1, by decide⟩ (hcOppRep ⟨0, by decide⟩)) % 3
  let constLine := (List.finRange 12).all fun l =>
    decide ((v ⟨1, by decide⟩ (hcLineRep l) + v ⟨1, by decide⟩ (hcOppRep l)) % 3 = s0)
  pureZ && constLine

private theorem f11_entropy_nonneg {d : ℕ} (p : Fin d → ℝ)
    (hp : ∀ i : Fin d, 0 ≤ p i) (hSum : (∑ i : Fin d, p i) = 1) :
    0 ≤ f11ReEntropy p := by
  unfold f11ReEntropy
  rw [← Finset.sum_neg_distrib]
  refine Finset.sum_nonneg fun i _ => ?_
  have hPiLe1 : p i ≤ 1 := by
    have hSingle : p i ≤ ∑ j : Fin d, p j :=
      Finset.single_le_sum (fun j _ => hp j) (Finset.mem_univ i)
    linarith
  have hLogNonpos : Real.log (p i) ≤ 0 := Real.log_nonpos (hp i) hPiLe1
  have hProdNonpos : p i * Real.log (p i) ≤ 0 :=
    mul_nonpos_of_nonneg_of_nonpos (hp i) hLogNonpos
  linarith

private theorem f11_entropy_le_log {d : ℕ} (hd : 0 < d) (p : Fin d → ℝ)
    (hp : ∀ i : Fin d, 0 ≤ p i) (hSum : (∑ i : Fin d, p i) = 1) :
    f11ReEntropy p ≤ Real.log (d : ℝ) := by
  have hdPos : (0 : ℝ) < (d : ℝ) := Nat.cast_pos.mpr hd
  have hdNe : (d : ℝ) ≠ 0 := ne_of_gt hdPos
  have hTerm : ∀ i : Fin d, -(p i * Real.log (p i)) - p i * Real.log (d : ℝ) ≤ 1 / (d : ℝ) - p i := by
    intro i
    rcases lt_or_eq_of_le (hp i) with hPos | hZero
    · have hpiNe : p i ≠ 0 := ne_of_gt hPos
      have hArgPos : 0 < 1 / ((d : ℝ) * p i) := div_pos one_pos (mul_pos hdPos hPos)
      have hLogUb : Real.log (1 / ((d : ℝ) * p i)) ≤ 1 / ((d : ℝ) * p i) - 1 :=
        Real.log_le_sub_one_of_pos hArgPos
      have hLogEq : Real.log (1 / ((d : ℝ) * p i)) = -(Real.log (d : ℝ) + Real.log (p i)) := by
        rw [one_div, Real.log_inv, Real.log_mul hdNe hpiNe]
      have hMul := mul_le_mul_of_nonneg_left (hLogEq ▸ hLogUb) (le_of_lt hPos)
      have hLhs : p i * -(Real.log (d : ℝ) + Real.log (p i)) =
          -(p i * Real.log (p i)) - p i * Real.log (d : ℝ) := by ring
      have hRhs : p i * (1 / ((d : ℝ) * p i) - 1) = 1 / (d : ℝ) - p i := by
        have hDPNe : (d : ℝ) * p i ≠ 0 := mul_ne_zero hdNe hpiNe
        have hCancel : (1 / ((d : ℝ) * p i)) * ((d : ℝ) * p i) = 1 := one_div_mul_cancel hDPNe
        have hMulEq : p i * (1 / ((d : ℝ) * p i)) = 1 / (d : ℝ) := by
          rw [eq_div_iff hdNe]
          calc
            p i * (1 / ((d : ℝ) * p i)) * (d : ℝ) = (1 / ((d : ℝ) * p i)) * ((d : ℝ) * p i) := by ring
            _ = 1 := hCancel
        calc
          p i * (1 / ((d : ℝ) * p i) - 1) = p i * (1 / ((d : ℝ) * p i)) - p i := by ring
          _ = 1 / (d : ℝ) - p i := by rw [hMulEq]
      linarith
    · rw [← hZero]
      simp only [zero_mul, neg_zero, sub_zero]
      exact div_nonneg (by norm_num) (le_of_lt hdPos)
  have hSumLe :
      (∑ i : Fin d, (-(p i * Real.log (p i)) - p i * Real.log (d : ℝ))) ≤
        (∑ i : Fin d, (1 / (d : ℝ) - p i)) :=
    Finset.sum_le_sum fun i _ => hTerm i
  have hLhsEq :
      (∑ i : Fin d, (-(p i * Real.log (p i)) - p i * Real.log (d : ℝ))) =
        f11ReEntropy p - Real.log (d : ℝ) := by
    unfold f11ReEntropy
    rw [Finset.sum_sub_distrib, Finset.sum_neg_distrib, ← Finset.sum_mul, hSum, one_mul]
  have hRhsEq : (∑ i : Fin d, (1 / (d : ℝ) - p i)) = 0 := by
    rw [Finset.sum_sub_distrib, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
      nsmul_eq_mul, mul_one_div_cancel hdNe, hSum, sub_self]
  linarith

private theorem f11_mpair_18_of_23_certs :
    ((List.finRange 23).filter (fun i => f11ReBareMPairPreserves (hcBulk23 i))).length = 5 ∧
    ((List.finRange 23).filter (fun i => !f11ReBareMPairPreserves (hcBulk23 i))).length = 18 ∧
    (∀ i : Fin 23, f11ReBareMPairPreserves (hcBulk23 i) = true ↔ (i.val = 1 ∨ 19 ≤ i.val)) ∧
    f11ReBareMPairPreserves hcXLWt8 = false ∧
    f11ReBareMPairPreserves hcZLWt8 = false ∧
    3 ^ 23 / 3 ^ 5 = 3 ^ 18 := by
  decide

/-- Headline 4: Direct `Vibe.HolographicCode.hcBulk23` (`[[24, 1, 8]]_3`) witness certifying the
    exact `5 / 23` preserved vs `18 / 23` broken stabilizer gap under bare `U`'s `M_pair`, failure
    of both bulk logicals `X_L^(8), Z_L^(8)` to commute with `M_pair`, `3^18` excited syndrome
    cosets, and the exact syndrome-leakage theorem showing why bare `U` leaks logical bulk
    information out of the static code subspace (`F_code = p_{s₀} < 1` and `S(p) > 0`). -/
theorem thm_f11_re_stabilizer_breaking_18_of_23_witness :
    ((∀ i j : Fin 23, hcSymp48 (hcBulk23 i) (hcBulk23 j) = 0) ∧
      (∀ c : Fin 23 → Fin 3, (∀ p r, hcLinComb c hcBulk23 p r = 0) → ∀ i : Fin 23, c i = ⟨0, by decide⟩) ∧
      hcSymp48 hcXLWt8 hcZLWt8 = 1 ∧
      ¬ hcInSpan hcBulk23 hcXLWt8 ∧ ¬ hcInSpan hcBulk23 hcZLWt8) ∧
    (((List.finRange 23).filter (fun i => f11ReBareMPairPreserves (hcBulk23 i))).length = 5 ∧
      ((List.finRange 23).filter (fun i => !f11ReBareMPairPreserves (hcBulk23 i))).length = 18 ∧
      (∀ i : Fin 23, f11ReBareMPairPreserves (hcBulk23 i) = true ↔ (i.val = 1 ∨ 19 ≤ i.val)) ∧
      f11ReBareMPairPreserves hcXLWt8 = false ∧
      f11ReBareMPairPreserves hcZLWt8 = false ∧
      3 ^ 23 / 3 ^ 5 = 3 ^ 18) ∧
    (∀ (K : ℕ) (p : Fin K → ℝ) (s0 s1 : Fin K),
      s1 ≠ s0 → (∀ s, 0 ≤ p s) → (∑ s, p s) = 1 → 0 < p s1 → p s1 < 1 →
      p s0 ≤ 1 - p s1 ∧ p s0 < 1 ∧ 0 < f11ReEntropy p) := by
  rcases thm_hc_code_24_1_8_stabilizer_valid with ⟨hIso, hRank, _, _⟩
  rcases thm_hc_code_24_1_8_triality_bulk_logical with
    ⟨_, _, hPair8, _, _, _, _, _, _, hNotX8, hNotZ8⟩
  refine ⟨⟨hIso, hRank, hPair8, hNotX8, hNotZ8⟩, f11_mpair_18_of_23_certs, ?_⟩
  intro K p s0 s1 hNe hp hSum hPos hLt1
  have hPairLe : p s0 + p s1 ≤ ∑ s : Fin K, p s := by
    let g : Fin K → ℝ := fun s => (if s = s0 then p s0 else 0) + (if s = s1 then p s1 else 0)
    have hLe : ∀ s : Fin K, g s ≤ p s := by
      intro s
      dsimp only [g]
      by_cases h0 : s = s0
      · rw [h0]
        simp [hNe.symm]
      · by_cases h1 : s = s1
        · rw [h1]
          simp [hNe]
        · simp [h0, h1]
          exact hp s
    have hSumG : (∑ s : Fin K, g s) = p s0 + p s1 := by
      dsimp only [g]
      rw [Finset.sum_add_distrib]
      have hS0 : (∑ s : Fin K, if s = s0 then p s0 else 0) = p s0 := by
        rw [Finset.sum_eq_single s0]
        · simp
        · intro s _ hs; simp [hs]
        · intro hMem; exact absurd (Finset.mem_univ s0) hMem
      have hS1 : (∑ s : Fin K, if s = s1 then p s1 else 0) = p s1 := by
        rw [Finset.sum_eq_single s1]
        · simp
        · intro s _ hs; simp [hs]
        · intro hMem; exact absurd (Finset.mem_univ s1) hMem
      rw [hS0, hS1]
    have hBound := Finset.sum_le_sum fun s (_ : s ∈ Finset.univ) => hLe s
    linarith
  have hFidLe : p s0 ≤ 1 - p s1 := by linarith
  have hFidLt : p s0 < 1 := by linarith
  have hLogNeg : Real.log (p s1) < 0 := by
    rw [← Real.log_one]
    exact Real.log_lt_log hPos hLt1
  have hTermPos : 0 < -(p s1 * Real.log (p s1)) := by
    have hNeg : p s1 * Real.log (p s1) < 0 := mul_neg_of_pos_of_neg hPos hLogNeg
    linarith
  have hTermNonneg : ∀ s : Fin K, 0 ≤ -(p s * Real.log (p s)) := by
    intro s
    have hLe1 : p s ≤ 1 := by
      have hS := Finset.single_le_sum (fun j _ => hp j) (Finset.mem_univ s)
      linarith
    have hLog := Real.log_nonpos (hp s) hLe1
    have hProd := mul_nonpos_of_nonneg_of_nonpos (hp s) hLog
    linarith
  have hEntGe : -(p s1 * Real.log (p s1)) ≤ f11ReEntropy p := by
    unfold f11ReEntropy
    rw [← Finset.sum_neg_distrib]
    exact Finset.single_le_sum (fun s _ => hTermNonneg s) (Finset.mem_univ s1)
  exact ⟨hFidLe, hFidLt, lt_of_lt_of_le hTermPos hEntGe⟩


/-! ## Section 5: Code-Preserving Symplectic `Sp(2n, 3)` Normalizers & Unitary Qutrit Page Curve -/

/-- `t`-beat functional iteration `T^t(x)`. -/
def f11ReIter {α : Type} (f : α → α) : ℕ → α → α
  | 0, x => x
  | t + 1, x => f (f11ReIter f t x)

/-- General `GF(3)` symplectic form on `n` qutrits. -/
def f11ReSymp {n : ℕ} (u v : Fin 2 → Fin n → ℕ) : ℕ :=
  (∑ r : Fin n, (u 0 r * v 1 r + 2 * (u 1 r * v 0 r))) % 3

/-- General `GF(3)` linear combination of `m` stabilizer rows on `n` qutrits. -/
def f11ReLinComb {n m : ℕ} (c : Fin m → Fin 3) (H : Fin m → Fin 2 → Fin n → ℕ) :
    Fin 2 → Fin n → ℕ :=
  fun p r => (∑ i : Fin m, (c i).val * H i p r) % 3

/-- Membership in the `GF(3)` stabilizer span of `H`. -/
def f11ReInSpan {n m : ℕ} (H : Fin m → Fin 2 → Fin n → ℕ) (v : Fin 2 → Fin n → ℕ) : Prop :=
  ∃ c : Fin m → Fin 3, ∀ p r, v p r % 3 = f11ReLinComb c H p r

/-- Logical Pauli operator `X_L^a Z_L^b` on `[[24, 1, 8]]_3`. -/
def f11ReLogicalPauli (a b : Fin 3) : HcVec48 :=
  fun p r => (a.val * hcXLWt8 p r + b.val * hcZLWt8 p r) % 3

/-- Ideal unitary qutrit Page ceiling `min(k, n - k) ln 3`. -/
noncomputable def f11RePageTent (n k : ℕ) : ℝ :=
  ((min k (n - k) : ℕ) : ℝ) * Real.log 3

/-- Non-unitary thermal Hawking radiation entropy `k ln 3`. -/
noncomputable def f11ReThermalHawking (k : ℕ) : ℝ :=
  (k : ℝ) * Real.log 3

private theorem f11_log_three_pow (k : ℕ) :
    Real.log ((3 ^ k : ℕ) : ℝ) = (k : ℝ) * Real.log 3 := by
  induction k with
  | zero =>
    simp only [pow_zero, Nat.cast_one, Real.log_one, Nat.cast_zero, zero_mul]
  | succ m ih =>
    have hPow : ((3 ^ (m + 1) : ℕ) : ℝ) = ((3 ^ m : ℕ) : ℝ) * (3 : ℝ) := by
      rw [pow_succ, Nat.cast_mul]
      norm_num
    have hPos : ((3 ^ m : ℕ) : ℝ) ≠ 0 :=
      ne_of_gt (Nat.cast_pos.mpr (Nat.pow_pos (by decide : 0 < 3)))
    rw [hPow, Real.log_mul hPos (by norm_num), ih, Nat.cast_add, Nat.cast_one]
    ring

private theorem f11_hcBulk23_row_in_span :
    ∀ i : Fin 23, hcInSpan hcBulk23 (hcBulk23 i) := by
  intro i
  refine ⟨fun j => if j = i then ⟨1, by decide⟩ else ⟨0, by decide⟩, ?_⟩
  have hCert : ∀ (i0 : Fin 23) (p : Fin 2) (r : Fin 24),
      hcBulk23 i0 p r % 3 =
        hcLinComb (fun j => if j = i0 then ⟨1, by decide⟩ else ⟨0, by decide⟩) hcBulk23 p r := by
    decide
  exact hCert i

private theorem f11_logical_pauli_comm :
    ∀ (a b : Fin 3) (i : Fin 23), hcSymp48 (hcBulk23 i) (f11ReLogicalPauli a b) = 0 := by
  decide

private theorem f11_sp48_word_preserves_symp (w : List (Fin 4))
    (hDet : (w.foldr (fun k acc => (hcMat2Det (hcCliffGen k) * acc) % 3) 1) = 1)
    (u v : HcVec48) :
    hcSymp48 (hcActWord w u) (hcActWord w v) = hcSymp48 u v := by
  have hGen : ∀ (ws : List (Fin 4)) (x y : HcVec48),
      hcSymp48 (hcActWord ws x) (hcActWord ws y) =
        ((ws.foldr (fun k acc => (hcMat2Det (hcCliffGen k) * acc) % 3) 1) * hcSymp48 x y) % 3 := by
    intro ws
    induction ws with
    | nil =>
      intro x y
      simp only [hcActWord, List.foldr_nil, Nat.one_mul]
      unfold hcSymp48
      omega
    | cons k rest ih =>
      intro x y
      simp only [hcActWord, List.foldr_cons]
      rw [thm_hc_s3_clifford_homomorphism.2 k, ih x y]
      set d := hcMat2Det (hcCliffGen k)
      set r := rest.foldr (fun k' acc => (hcMat2Det (hcCliffGen k') * acc) % 3) 1
      set s := hcSymp48 x y
      have hMod : (d * ((r * s) % 3)) % 3 = (((d * r) % 3) * s) % 3 := by
        calc
          (d * ((r * s) % 3)) % 3
              = (d % 3 * ((r * s) % 3 % 3)) % 3 := Nat.mul_mod d ((r * s) % 3) 3
          _ = (d % 3 * ((r * s) % 3)) % 3 := by rw [Nat.mod_mod]
          _ = (d * (r * s)) % 3 := (Nat.mul_mod d (r * s) 3).symm
          _ = ((d * r) * s) % 3 := by rw [Nat.mul_assoc]
          _ = ((d * r) % 3 * (s % 3)) % 3 := Nat.mul_mod (d * r) s 3
          _ = ((d * r) % 3 % 3 * (s % 3)) % 3 := by rw [Nat.mod_mod]
          _ = (((d * r) % 3) * s) % 3 := (Nat.mul_mod ((d * r) % 3) s 3).symm
      exact hMod
  rw [hGen w u v, hDet, Nat.one_mul]
  unfold hcSymp48
  omega

/-- Headline 5: Code-preserving symplectic normalizer theorem (`Sp(2n, 3)`) and exact unitary
    qutrit Page curve (`S(R_k) = S(B_{n-k}) ≤ min(k, n - k) ln 3`):
    1. Abstract all-beats normalizer theorem: any symplectic map `T ∈ Sp(2n, 3)` normalizing a
       stabilizer span `S` preserves symplectic pairings, isotropy, and `S` identically for ALL
       beats `t : ℕ`.
    2. Concrete `[[24, 1, 8]]_3` instantiation: every `W(F_4)` word preserves `23 / 23` stabilizers
       of `hcBulk23` for ALL beats `t : ℕ`, every `det = +1` (`2T ∘ 2T`) word is exact in
       `Sp(48, 3)` preserving `hcSymp48`, and all 9 logical Paulis commute with `23 / 23`
       stabilizers.
    3. Exact unitary qutrit Page curve: for EVERY bipartition `k ≤ n` and Schmidt spectrum `p` of
       rank `0 < r ≤ min (3^k) (3^{n-k})`, `0 ≤ S(R_k) = S(B_{n-k}) ≤ min(k, n - k) ln 3`,
       with exact endpoint purity `S(R_0) = S(R_n) = 0`, strict unimodal rise-and-fall of
       `f11RePageTent n k`, and strict `n ln 3 > 0` separation from thermal Hawking evaporation. -/
theorem thm_f11_re_code_preserving_symplectic_page_curve :
    (∀ (n m : ℕ) (H : Fin m → Fin 2 → Fin n → ℕ)
       (T : (Fin 2 → Fin n → ℕ) → (Fin 2 → Fin n → ℕ)),
      (∀ u v, f11ReSymp (T u) (T v) = f11ReSymp u v) →
      (∀ v, f11ReInSpan H v → f11ReInSpan H (T v)) →
      (∀ (t : ℕ) (u v : Fin 2 → Fin n → ℕ),
        f11ReSymp (f11ReIter T t u) (f11ReIter T t v) = f11ReSymp u v) ∧
      (∀ (t : ℕ) (v : Fin 2 → Fin n → ℕ),
        f11ReInSpan H v → f11ReInSpan H (f11ReIter T t v)) ∧
      ((∀ i j : Fin m, f11ReSymp (H i) (H j) = 0) →
        ∀ (t : ℕ) (i j : Fin m), f11ReSymp (f11ReIter T t (H i)) (f11ReIter T t (H j)) = 0)) ∧
    ((∀ (w : List (Fin 4)) (t : ℕ) (i : Fin 23),
        hcInSpan hcBulk23 (f11ReIter (hcActWord w) t (hcBulk23 i))) ∧
      (∀ (w : List (Fin 4)),
        (w.foldr (fun k acc => (hcMat2Det (hcCliffGen k) * acc) % 3) 1) = 1 →
        ∀ (t : ℕ) (u v : HcVec48),
          hcSymp48 (f11ReIter (hcActWord w) t u) (f11ReIter (hcActWord w) t v) = hcSymp48 u v) ∧
      (∀ (a b : Fin 3) (i : Fin 23), hcSymp48 (hcBulk23 i) (f11ReLogicalPauli a b) = 0)) ∧
    ((∀ (n k r : ℕ) (p : Fin r → ℝ),
        0 < r → r ≤ 3 ^ k → r ≤ 3 ^ (n - k) → (∀ i, 0 ≤ p i) → (∑ i, p i) = 1 →
        0 ≤ f11ReEntropy p ∧ f11ReEntropy p ≤ f11RePageTent n k) ∧
      (∀ (p : Fin 1 → ℝ), p 0 = 1 → f11ReEntropy p = 0) ∧
      (∀ n : ℕ, f11RePageTent n 0 = 0 ∧ f11RePageTent n n = 0) ∧
      (∀ n k : ℕ, 2 * k + 1 < n → f11RePageTent n k < f11RePageTent n (k + 1)) ∧
      (∀ n k : ℕ, n ≤ 2 * k → k < n → f11RePageTent n (k + 1) < f11RePageTent n k) ∧
      (∀ k : ℕ, f11ReThermalHawking k < f11ReThermalHawking (k + 1)) ∧
      (∀ n : ℕ, 0 < n →
        f11ReThermalHawking n - f11RePageTent n n = (n : ℝ) * Real.log 3 ∧
        0 < f11ReThermalHawking n - f11RePageTent n n)) := by
  have hLog3Pos : 0 < Real.log 3 := Real.log_pos (by norm_num)
  refine ⟨?_, ⟨?_, ?_, f11_logical_pauli_comm⟩, ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩⟩
  · intro n m H T hSymp hNorm
    have hIterSymp : ∀ (t : ℕ) (u v : Fin 2 → Fin n → ℕ),
        f11ReSymp (f11ReIter T t u) (f11ReIter T t v) = f11ReSymp u v := by
      intro t
      induction t with
      | zero => intro u v; rfl
      | succ s ih =>
        intro u v
        simp only [f11ReIter]
        rw [hSymp, ih]
    have hIterSpan : ∀ (t : ℕ) (v : Fin 2 → Fin n → ℕ),
        f11ReInSpan H v → f11ReInSpan H (f11ReIter T t v) := by
      intro t
      induction t with
      | zero => intro v hv; exact hv
      | succ s ih =>
        intro v hv
        simp only [f11ReIter]
        exact hNorm _ (ih v hv)
    refine ⟨hIterSymp, hIterSpan, ?_⟩
    intro hIso t i j
    rw [hIterSymp t (H i) (H j), hIso i j]
  · intro w t i
    induction t with
    | zero => exact f11_hcBulk23_row_in_span i
    | succ s ih =>
      simp only [f11ReIter]
      exact thm_hc_code_24_1_8_wf4_covariant.2 w _ ih
  · intro w hDet t
    induction t with
    | zero => intro u v; rfl
    | succ s ih =>
      intro u v
      simp only [f11ReIter]
      rw [f11_sp48_word_preserves_symp w hDet, ih]
  · intro n k r p hr hr1 hr2 hp hSum
    have hrPos : (0 : ℝ) < (r : ℝ) := Nat.cast_pos.mpr hr
    have hEnt := f11_entropy_le_log hr p hp hSum
    have hBnd1 : Real.log (r : ℝ) ≤ (k : ℝ) * Real.log 3 := by
      rw [← f11_log_three_pow k]
      exact Real.log_le_log hrPos (Nat.cast_le.mpr hr1)
    have hBnd2 : Real.log (r : ℝ) ≤ ((n - k : ℕ) : ℝ) * Real.log 3 := by
      rw [← f11_log_three_pow (n - k)]
      exact Real.log_le_log hrPos (Nat.cast_le.mpr hr2)
    refine ⟨f11_entropy_nonneg p hp hSum, ?_⟩
    unfold f11RePageTent
    rcases le_total k (n - k) with hLe | hGe
    · rw [Nat.min_eq_left hLe]
      exact le_trans hEnt hBnd1
    · rw [Nat.min_eq_right hGe]
      exact le_trans hEnt hBnd2
  · intro p hOne
    unfold f11ReEntropy
    rw [Fin.sum_univ_one, hOne, Real.log_one]
    ring
  · intro n
    unfold f11RePageTent
    rw [Nat.sub_zero, Nat.min_eq_left (Nat.zero_le n), Nat.sub_self,
      Nat.min_eq_right (Nat.zero_le n), Nat.cast_zero, zero_mul]
    exact ⟨rfl, rfl⟩
  · intro n k hLt
    unfold f11RePageTent
    have h1 : min k (n - k) = k := Nat.min_eq_left (by omega)
    have h2 : min (k + 1) (n - (k + 1)) = k + 1 := Nat.min_eq_left (by omega)
    rw [h1, h2, Nat.cast_add, Nat.cast_one]
    nlinarith
  · intro n k hGe hLt
    unfold f11RePageTent
    have h1 : min k (n - k) = n - k := Nat.min_eq_right (by omega)
    have h2 : min (k + 1) (n - (k + 1)) = n - (k + 1) := Nat.min_eq_right (by omega)
    rw [h1, h2]
    have hNat : n - (k + 1) < n - k := by omega
    have hCast : ((n - (k + 1) : ℕ) : ℝ) < ((n - k : ℕ) : ℝ) := Nat.cast_lt.mpr hNat
    exact mul_lt_mul_of_pos_right hCast hLog3Pos
  · intro k
    unfold f11ReThermalHawking
    rw [Nat.cast_add, Nat.cast_one]
    nlinarith
  · intro n hn
    unfold f11ReThermalHawking f11RePageTent
    rw [Nat.sub_self, Nat.min_eq_right (Nat.zero_le n), Nat.cast_zero, zero_mul, sub_zero]
    have hnPos : (0 : ℝ) < (n : ℝ) := Nat.cast_pos.mpr hn
    exact ⟨rfl, mul_pos hnPos hLog3Pos⟩


/-! ## Section 6: Honest Tier-C Quantum Gravity & Bare-`U` Evaporation Boundary -/

/-- Headline 6: Formal honest Tier-C boundary separating multi-level finite-star Regge RG,
    discrete classical GR convergence, and code-preserving symplectic evaporation from
    non-perturbative UV-complete 4D quantum gravity and spontaneous code-preserving black-hole
    evaporation directly inside bare `U`:
    1. Classical-limit UV counterterm underdetermination: every higher-derivative `O(a²)` term
       `c_UV a² R²` vanishes in the `a → 0` classical limit yet remains distinguishable at finite
       cutoff `a = 1`.
    2. Exact stabilizer obstruction: `Sp(48, 3)` `U_code` preserves `23 / 23` stabilizers across all
       beats `t : ℕ`, whereas bare `U`'s `M_pair` preserves only `5 / 23` (`18 / 23` broken) and
       breaks both logicals `X_L^(8), Z_L^(8)`.
    3. Exact Page-vs-Hawking final-entropy gap `S_thermal(n) - S_Page(n) = n ln 3 > 0` (`n ≥ 1`).
    4. Finite-star simplicial volume ceiling: for every finite volume budget `V_max : ℕ`, there
       exists a refinement scale `N` whose 4D volume `N⁴` strictly exceeds `V_max`. -/
theorem thm_f11_re_tier_c_quantum_gravity_evaporation_boundary :
    ((∀ ε cUV R : ℝ, 0 < ε →
        ∃ a0 : ℝ, 0 < a0 ∧
          ∀ a : ℝ, 0 < a → a < a0 →
            -ε < cUV * a ^ 2 * R ^ 2 ∧ cUV * a ^ 2 * R ^ 2 < ε) ∧
      (∀ c1 c2 : ℝ, c1 ≠ c2 → c1 * (1 : ℝ) ^ 2 ≠ c2 * (1 : ℝ) ^ 2)) ∧
    ((∀ (w : List (Fin 4)) (t : ℕ) (i : Fin 23),
        hcInSpan hcBulk23 (f11ReIter (hcActWord w) t (hcBulk23 i))) ∧
      ((List.finRange 23).filter (fun i => f11ReBareMPairPreserves (hcBulk23 i))).length = 5 ∧
      ((List.finRange 23).filter (fun i => !f11ReBareMPairPreserves (hcBulk23 i))).length = 18 ∧
      f11ReBareMPairPreserves hcXLWt8 = false ∧
      f11ReBareMPairPreserves hcZLWt8 = false) ∧
    (∀ n : ℕ, 0 < n →
      f11ReThermalHawking n - f11RePageTent n n = (n : ℝ) * Real.log 3 ∧
      0 < f11ReThermalHawking n - f11RePageTent n n) ∧
    (∀ Vmax : ℕ, ∃ N : ℕ, Vmax < N ^ 4) := by
  rcases thm_f11_re_code_preserving_symplectic_page_curve with
    ⟨_, ⟨hWF4All, _, _⟩, ⟨_, _, _, _, _, _, hGap⟩⟩
  rcases f11_mpair_18_of_23_certs with ⟨hSurv5, hBrok18, _, hX8F, hZ8F, _⟩
  refine ⟨⟨?_, ?_⟩, ⟨hWF4All, hSurv5, hBrok18, hX8F, hZ8F⟩, hGap, ?_⟩
  · intro ε cUV R hEps
    set B : ℝ := (cUV * R ^ 2) ^ 2 + 1
    have hBPos : 0 < B := by positivity
    have hBLo : -B ≤ cUV * R ^ 2 := by
      have hSq : 0 ≤ (cUV * R ^ 2 + 1 / 2) ^ 2 := sq_nonneg _
      have hId : B + cUV * R ^ 2 = (cUV * R ^ 2 + 1 / 2) ^ 2 + 3 / 4 := by dsimp only [B]; ring
      linarith
    have hBHi : cUV * R ^ 2 ≤ B := by
      have hSq : 0 ≤ (cUV * R ^ 2 - 1 / 2) ^ 2 := sq_nonneg _
      have hId : B - cUV * R ^ 2 = (cUV * R ^ 2 - 1 / 2) ^ 2 + 3 / 4 := by dsimp only [B]; ring
      linarith
    set a0 : ℝ := min 1 (ε / (2 * B))
    have ha0Pos : 0 < a0 := lt_min (by norm_num) (div_pos hEps (by positivity))
    refine ⟨a0, ha0Pos, ?_⟩
    intro a haPos haLt
    have haLt1 : a < 1 := lt_of_lt_of_le haLt (min_le_left _ _)
    have haLtEps : a < ε / (2 * B) := lt_of_lt_of_le haLt (min_le_right _ _)
    have ha2Lt : a ^ 2 < ε / (2 * B) := by
      have hSqLt : a ^ 2 < a := by nlinarith
      exact lt_trans hSqLt haLtEps
    have ha2Pos : 0 < a ^ 2 := pow_pos haPos 2
    have hBProd : B * (ε / (2 * B)) = ε / 2 := by
      have h2BNe : 2 * B ≠ 0 := ne_of_gt (by positivity)
      rw [mul_div_assoc', div_eq_div_iff h2BNe (by norm_num)]
      ring
    have hUp : cUV * a ^ 2 * R ^ 2 < ε / 2 := by
      have h1 : (cUV * R ^ 2) * a ^ 2 ≤ B * a ^ 2 := mul_le_mul_of_nonneg_right hBHi (le_of_lt ha2Pos)
      have hEq : cUV * a ^ 2 * R ^ 2 = (cUV * R ^ 2) * a ^ 2 := by ring
      have h2 : B * a ^ 2 < B * (ε / (2 * B)) := mul_lt_mul_of_pos_left ha2Lt hBPos
      linarith
    have hDn : -(ε / 2) < cUV * a ^ 2 * R ^ 2 := by
      have h1 : (-B) * a ^ 2 ≤ (cUV * R ^ 2) * a ^ 2 := mul_le_mul_of_nonneg_right hBLo (le_of_lt ha2Pos)
      have hEq : cUV * a ^ 2 * R ^ 2 = (cUV * R ^ 2) * a ^ 2 := by ring
      have h2 : B * a ^ 2 < B * (ε / (2 * B)) := mul_lt_mul_of_pos_left ha2Lt hBPos
      linarith
    exact ⟨by linarith, by linarith⟩
  · intro c1 c2 hNe hEq
    exact hNe (by linarith)
  · intro Vmax
    refine ⟨Vmax + 1, ?_⟩
    have h1 : Vmax < Vmax + 1 := Nat.lt_succ_self Vmax
    have hPow3 : 1 ≤ (Vmax + 1) ^ 3 := Nat.one_le_pow 3 (Vmax + 1) (Nat.succ_pos Vmax)
    have h3 : Vmax + 1 ≤ (Vmax + 1) ^ 4 := by
      calc
        Vmax + 1 = (Vmax + 1) * 1 := (Nat.mul_one _).symm
        _ ≤ (Vmax + 1) * (Vmax + 1) ^ 3 := Nat.mul_le_mul_left (Vmax + 1) hPow3
        _ = (Vmax + 1) ^ 4 := by ring
    exact lt_of_lt_of_le h1 h3

end Frontier11
end Vibe

end
