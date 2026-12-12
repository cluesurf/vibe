module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Algebra.Order.Field.Rat
public import Mathlib.Data.Fin.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Card
public import Mathlib.Data.Fintype.Prod
public import Mathlib.Data.Rat.Defs

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Networks of Mind and Capability Dynamics

Scope: Seven constructive theorems formalizing distributed mind architectures, capability transfer,
cooperative extraction, multi-objective optima, and community graph distinctions:
(1) exact 4-slot 2-dipole state `|psi(x,y,z)>` with universal 100% decoding `D_z`, constant `1/4`
basis probabilities, product-vs-maximally-mixed local reduction (`z = 1` vs `z = -1`), and
unconditioned mixture collapse to `(1/4) I_4`;
(2) `6 x 6 = 36` consciousness-intelligence atlas, extreme corners, multiplicative symbiotic
dominance, and 6-model AI consciousness I/O underdetermination;
(3) sum-hides-harm ledger (`(8,8)` vs `(10,7)` vs `(9,9)`), teacher-vs-captor post-withdrawal
separation at matched assisted accuracy, and 6-cell valence-vs-orientation independence;
(4) exact repeated-game cooperation threshold `delta >= 1/2`, cooperative-insider extractive-outsider
witness, and reversible bijective no-permanent-sink theorem;
(5) Pareto-maximal vs greatest separation, ascending-chain no-greatest, budgeted mutual-exclusion
obstruction, and strict `Source` vs `Subject` containment on `Fin 4`;
(6) five pairwise distinct community graphs on `Fin 3` and finite signal-speed `2d` round-trip bound;
(7) live fork vs static replay separation and two-model epistemic scope boundary.

Does not prove: Collective phenomenal sentience, existence of bulk beings, psychophysical bridge
laws (`AxiomE`), or moral consent from finite foresight.

Seven public headline theorems:
1. `Vibe.NetworksOfMindAndCapabilityDynamics.thm_nmcd_four_slot_same_answer_different_integration`
2. `Vibe.NetworksOfMindAndCapabilityDynamics.thm_nmcd_consciousness_intelligence_orthogonality_and_symbiosis`
3. `Vibe.NetworksOfMindAndCapabilityDynamics.thm_nmcd_capability_transfer_and_teacher_vs_captor_asymmetry`
4. `Vibe.NetworksOfMindAndCapabilityDynamics.thm_nmcd_cooperative_extraction_stability_and_reversible_basin`
5. `Vibe.NetworksOfMindAndCapabilityDynamics.thm_nmcd_pareto_maximal_vs_greatest_and_god_source_distinction`
6. `Vibe.NetworksOfMindAndCapabilityDynamics.thm_nmcd_five_community_graphs_and_finite_speed_opposition`
7. `Vibe.NetworksOfMindAndCapabilityDynamics.thm_nmcd_fork_vs_replay_and_mind_scope_boundary`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace NetworksOfMindAndCapabilityDynamics

/-! ## Section 1: Four-Slot Same-Answer Different-Integration Theorem -/

/-- Exact Gaussian rational `r + i j` (`i^2 = -1`) represented as `(r, j) : ℚ × ℚ`. -/
abbrev QGauss := ℚ × ℚ

/-- Addition in `ℚ(i)`. -/
def qgaussAdd (u v : QGauss) : QGauss :=
  (u.1 + v.1, u.2 + v.2)

/-- Subtraction in `ℚ(i)`. -/
def qgaussSub (u v : QGauss) : QGauss :=
  (u.1 - v.1, u.2 - v.2)

/-- Multiplication in `ℚ(i)`. -/
def qgaussMul (u v : QGauss) : QGauss :=
  (u.1 * v.1 - u.2 * v.2, u.1 * v.2 + u.2 * v.1)

/-- Complex conjugation in `ℚ(i)`. -/
def qgaussConj (u : QGauss) : QGauss :=
  (u.1, -u.2)

/-- Rational scaling in `ℚ(i)`. -/
def qgaussScale (c : ℚ) (u : QGauss) : QGauss :=
  (c * u.1, c * u.2)

/-- Exact squared modulus `|r + i j|^2 = r^2 + j^2` in `ℚ`. -/
def qgaussNormSq (u : QGauss) : ℚ :=
  u.1 * u.1 + u.2 * u.2

/-- Sign `(-1)^(x * a)` for Boolean bits `x, a`. -/
def signBit (x a : Bool) : ℚ :=
  match x, a with
  | true, true => -1
  | _, _ => 1

/-- Joint sign `(-1)^(x * a + y * b)` for target bits `(x, y)` and dipole bits `(a, b)`. -/
def signXY (x y a b : Bool) : ℚ :=
  signBit x a * signBit y b

/-- Inter-dipole phase factor `z^(a * b)` in `ℚ(i)`. -/
def zFactor (z : QGauss) (a b : Bool) : QGauss :=
  match a, b with
  | true, true => z
  | _, _ => (1, 0)

/-- Exact 4-slot 2-dipole state amplitude
    `psi(x, y, z; a, b) = (1/2) * (-1)^(x a + y b) * z^(a b)`. -/
def psiFourSlot (x y : Bool) (z : QGauss) (a b : Bool) : QGauss :=
  qgaussScale ((1 / 2 : ℚ) * signXY x y a b) (zFactor z a b)

/-- Exact matched decoder `D_z = W · diag(1, 1, 1, z*)` with `W = (H ⊗ H) / 2`. -/
def decodeFourSlot (z : QGauss) (psi : Bool → Bool → QGauss) (u v : Bool) : QGauss :=
  let t00 := qgaussScale ((1 / 2 : ℚ) * signXY u v false false) (psi false false)
  let t01 := qgaussScale ((1 / 2 : ℚ) * signXY u v false true) (psi false true)
  let t10 := qgaussScale ((1 / 2 : ℚ) * signXY u v true false) (psi true false)
  let t11 :=
    qgaussScale ((1 / 2 : ℚ) * signXY u v true true)
      (qgaussMul (qgaussConj z) (psi true true))
  qgaussAdd (qgaussAdd t00 t01) (qgaussAdd t10 t11)

/-- Determinant of the `2 x 2` dipole coefficient matrix `M_{a,b} = psi(x, y, z; a, b)`. -/
def dipoleMatrixDet (x y : Bool) (z : QGauss) : QGauss :=
  qgaussSub
    (qgaussMul (psiFourSlot x y z false false) (psiFourSlot x y z true true))
    (qgaussMul (psiFourSlot x y z false true) (psiFourSlot x y z true false))

/-- Dipole-A reduced density matrix entry `rho_A(a1, a2) = sum_b M_{a1,b} conj(M_{a2,b})`. -/
def dipoleReducedRho (x y : Bool) (z : QGauss) (a1 a2 : Bool) : QGauss :=
  qgaussAdd
    (qgaussMul (psiFourSlot x y z a1 false) (qgaussConj (psiFourSlot x y z a2 false)))
    (qgaussMul (psiFourSlot x y z a1 true) (qgaussConj (psiFourSlot x y z a2 true)))

/-- Determinant of the `2 x 2` dipole-A reduced density matrix `rho_A`. -/
def dipoleReducedDet (x y : Bool) (z : QGauss) : QGauss :=
  qgaussSub
    (qgaussMul (dipoleReducedRho x y z false false) (dipoleReducedRho x y z true true))
    (qgaussMul (dipoleReducedRho x y z false true) (dipoleReducedRho x y z true false))

/-- Maximally mixed `2 x 2` density matrix `(1/2) I_2`. -/
def halfIdentity2 (a1 a2 : Bool) : QGauss :=
  match a1, a2 with
  | false, false => (1 / 2, 0)
  | true, true => (1 / 2, 0)
  | _, _ => (0, 0)

/-- Unconditioned uniform mixture `(1/4) sum_{x,y} |psi(x,y,z)><psi(x,y,z)|` entry. -/
def unconditionedDensity (z : QGauss) (a1 b1 a2 b2 : Bool) : QGauss :=
  qgaussScale (1 / 4 : ℚ)
    (qgaussAdd
      (qgaussAdd
        (qgaussMul (psiFourSlot false false z a1 b1) (qgaussConj (psiFourSlot false false z a2 b2)))
        (qgaussMul (psiFourSlot false true z a1 b1) (qgaussConj (psiFourSlot false true z a2 b2))))
      (qgaussAdd
        (qgaussMul (psiFourSlot true false z a1 b1) (qgaussConj (psiFourSlot true false z a2 b2)))
        (qgaussMul (psiFourSlot true true z a1 b1) (qgaussConj (psiFourSlot true true z a2 b2)))))

/-- Maximally mixed `4 x 4` density matrix `(1/4) I_4`. -/
def quarterIdentity4 (a1 b1 a2 b2 : Bool) : QGauss :=
  if a1 = a2 ∧ b1 = b2 then (1 / 4, 0) else (0, 0)

private theorem qgaussMul_conj_scale (c : ℚ) (z : QGauss) (hz : qgaussNormSq z = 1) :
    qgaussMul (qgaussConj z) (qgaussScale c z) = (c, 0) := by
  apply Prod.ext
  · change z.1 * (c * z.1) - (-z.2) * (c * z.2) = c
    have h1 : z.1 * (c * z.1) - (-z.2) * (c * z.2) = c * (z.1 * z.1 + z.2 * z.2) := by ring
    rw [h1]
    unfold qgaussNormSq at hz
    rw [hz]
    ring
  · change z.1 * (c * z.2) + (-z.2) * (c * z.1) = 0
    ring

private theorem qgaussMul_self_conj (z : QGauss) (hz : qgaussNormSq z = 1) :
    qgaussMul z (qgaussConj z) = (1, 0) := by
  apply Prod.ext
  · change z.1 * z.1 - z.2 * (-z.2) = 1
    unfold qgaussNormSq at hz
    linarith
  · change z.1 * (-z.2) + z.2 * z.1 = 0
    ring

private theorem decodeFourSlot_eq_unphased (z : QGauss) (hz : qgaussNormSq z = 1)
    (x y u v : Bool) :
    decodeFourSlot z (psiFourSlot x y z) u v =
      decodeFourSlot (1, 0) (psiFourSlot x y (1, 0)) u v := by
  dsimp only [decodeFourSlot, psiFourSlot, zFactor]
  rw [qgaussMul_conj_scale ((1 / 2 : ℚ) * signXY x y true true) z hz]
  rw [qgaussMul_conj_scale ((1 / 2 : ℚ) * signXY x y true true) (1, 0)
    (by unfold qgaussNormSq; norm_num)]

private theorem decodeFourSlot_match (z : QGauss) (hz : qgaussNormSq z = 1) (x y : Bool) :
    decodeFourSlot z (psiFourSlot x y z) x y = (1, 0) := by
  rw [decodeFourSlot_eq_unphased z hz]
  cases x <;> cases y <;>
    (dsimp only [decodeFourSlot, psiFourSlot, zFactor, signXY, signBit,
      qgaussAdd, qgaussMul, qgaussConj, qgaussScale]
     apply Prod.ext <;> norm_num)

private theorem decodeFourSlot_mismatch (z : QGauss) (hz : qgaussNormSq z = 1)
    (x y u v : Bool) (hne : u ≠ x ∨ v ≠ y) :
    decodeFourSlot z (psiFourSlot x y z) u v = (0, 0) := by
  rw [decodeFourSlot_eq_unphased z hz]
  rcases hne with hux | hvy
  · cases u <;> cases x
    · exact absurd rfl hux
    · cases y <;> cases v <;>
        (dsimp only [decodeFourSlot, psiFourSlot, zFactor, signXY, signBit,
          qgaussAdd, qgaussMul, qgaussConj, qgaussScale]
         apply Prod.ext <;> norm_num)
    · cases y <;> cases v <;>
        (dsimp only [decodeFourSlot, psiFourSlot, zFactor, signXY, signBit,
          qgaussAdd, qgaussMul, qgaussConj, qgaussScale]
         apply Prod.ext <;> norm_num)
    · exact absurd rfl hux
  · cases v <;> cases y
    · exact absurd rfl hvy
    · cases x <;> cases u <;>
        (dsimp only [decodeFourSlot, psiFourSlot, zFactor, signXY, signBit,
          qgaussAdd, qgaussMul, qgaussConj, qgaussScale]
         apply Prod.ext <;> norm_num)
    · cases x <;> cases u <;>
        (dsimp only [decodeFourSlot, psiFourSlot, zFactor, signXY, signBit,
          qgaussAdd, qgaussMul, qgaussConj, qgaussScale]
         apply Prod.ext <;> norm_num)
    · exact absurd rfl hvy

private theorem qgaussNormSq_scale (c : ℚ) (u : QGauss) :
    qgaussNormSq (qgaussScale c u) = c * c * qgaussNormSq u := by
  unfold qgaussNormSq qgaussScale
  ring

private theorem signBit_sq (x a : Bool) : signBit x a * signBit x a = 1 := by
  cases x <;> cases a <;> unfold signBit <;> norm_num

private theorem signXY_sq (x y a b : Bool) : signXY x y a b * signXY x y a b = 1 := by
  unfold signXY
  have h1 := signBit_sq x a
  have h2 := signBit_sq y b
  calc (signBit x a * signBit y b) * (signBit x a * signBit y b)
      = (signBit x a * signBit x a) * (signBit y b * signBit y b) := by ring
    _ = 1 * 1 := by rw [h1, h2]
    _ = 1 := by norm_num

private theorem zFactor_normSq (z : QGauss) (hz : qgaussNormSq z = 1) (a b : Bool) :
    qgaussNormSq (zFactor z a b) = 1 := by
  cases a <;> cases b
  · unfold zFactor qgaussNormSq; norm_num
  · unfold zFactor qgaussNormSq; norm_num
  · unfold zFactor qgaussNormSq; norm_num
  · unfold zFactor; exact hz

private theorem psiFourSlot_prob_quarter (z : QGauss) (hz : qgaussNormSq z = 1)
    (x y a b : Bool) :
    qgaussNormSq (psiFourSlot x y z a b) = 1 / 4 := by
  unfold psiFourSlot
  rw [qgaussNormSq_scale, zFactor_normSq z hz a b]
  have hs := signXY_sq x y a b
  calc ((1 / 2 : ℚ) * signXY x y a b) * ((1 / 2 : ℚ) * signXY x y a b) * 1
      = (1 / 4 : ℚ) * (signXY x y a b * signXY x y a b) := by ring
    _ = (1 / 4 : ℚ) * 1 := by rw [hs]
    _ = 1 / 4 := by norm_num

private theorem dipoleMatrixDet_product_zero (x y : Bool) :
    dipoleMatrixDet x y (1, 0) = (0, 0) := by
  cases x <;> cases y <;>
    (dsimp only [dipoleMatrixDet, psiFourSlot, zFactor, signXY, signBit,
      qgaussSub, qgaussMul, qgaussScale]
     apply Prod.ext <;> norm_num)

private theorem dipoleReducedDet_product_zero (x y : Bool) :
    dipoleReducedDet x y (1, 0) = (0, 0) := by
  cases x <;> cases y <;>
    (dsimp only [dipoleReducedDet, dipoleReducedRho, psiFourSlot, zFactor, signXY, signBit,
      qgaussAdd, qgaussSub, qgaussMul, qgaussConj, qgaussScale]
     apply Prod.ext <;> norm_num)

private theorem dipoleReducedRho_maximally_mixed (x y a1 a2 : Bool) :
    dipoleReducedRho x y (-1, 0) a1 a2 = halfIdentity2 a1 a2 := by
  cases x <;> cases y <;> cases a1 <;> cases a2 <;>
    (dsimp only [dipoleReducedRho, halfIdentity2, psiFourSlot, zFactor, signXY, signBit,
      qgaussAdd, qgaussMul, qgaussConj, qgaussScale]
     apply Prod.ext <;> norm_num)

private theorem dipoleReducedDet_maximally_mixed (x y : Bool) :
    dipoleReducedDet x y (-1, 0) = (1 / 4, 0) := by
  cases x <;> cases y <;>
    (dsimp only [dipoleReducedDet, dipoleReducedRho, psiFourSlot, zFactor, signXY, signBit,
      qgaussAdd, qgaussSub, qgaussMul, qgaussConj, qgaussScale]
     apply Prod.ext <;> norm_num)

private theorem qgaussMul_scale_conj (c1 c2 : ℚ) (u v : QGauss) :
    qgaussMul (qgaussScale c1 u) (qgaussConj (qgaussScale c2 v)) =
      qgaussScale (c1 * c2) (qgaussMul u (qgaussConj v)) := by
  apply Prod.ext <;> (unfold qgaussMul qgaussConj qgaussScale; ring)

private theorem qgaussAdd_scale_factor (c1 c2 : ℚ) (u : QGauss) :
    qgaussAdd (qgaussScale c1 u) (qgaussScale c2 u) = qgaussScale (c1 + c2) u := by
  apply Prod.ext <;> (unfold qgaussAdd qgaussScale; ring)

private theorem qgaussScale_comp (c1 c2 : ℚ) (u : QGauss) :
    qgaussScale c1 (qgaussScale c2 u) = qgaussScale (c1 * c2) u := by
  apply Prod.ext <;> (unfold qgaussScale; ring)

private theorem unconditionedDensity_factor (z : QGauss) (a1 b1 a2 b2 : Bool) :
    unconditionedDensity z a1 b1 a2 b2 =
      qgaussScale
        ((1 / 4 : ℚ) *
          (((1 / 2 : ℚ) * signXY false false a1 b1) * ((1 / 2 : ℚ) * signXY false false a2 b2) +
           ((1 / 2 : ℚ) * signXY false true a1 b1) * ((1 / 2 : ℚ) * signXY false true a2 b2) +
           (((1 / 2 : ℚ) * signXY true false a1 b1) * ((1 / 2 : ℚ) * signXY true false a2 b2) +
            ((1 / 2 : ℚ) * signXY true true a1 b1) * ((1 / 2 : ℚ) * signXY true true a2 b2))))
        (qgaussMul (zFactor z a1 b1) (qgaussConj (zFactor z a2 b2))) := by
  unfold unconditionedDensity psiFourSlot
  rw [qgaussMul_scale_conj, qgaussMul_scale_conj, qgaussMul_scale_conj, qgaussMul_scale_conj]
  rw [qgaussAdd_scale_factor, qgaussAdd_scale_factor, qgaussAdd_scale_factor, qgaussScale_comp]

private theorem unconditionedDensity_collapse (z : QGauss) (hz : qgaussNormSq z = 1)
    (a1 b1 a2 b2 : Bool) :
    unconditionedDensity z a1 b1 a2 b2 = quarterIdentity4 a1 b1 a2 b2 := by
  rw [unconditionedDensity_factor]
  have hdiag : ∀ a b : Bool,
      qgaussMul (zFactor z a b) (qgaussConj (zFactor z a b)) = (1, 0) :=
    fun a b => qgaussMul_self_conj (zFactor z a b) (zFactor_normSq z hz a b)
  cases a1 <;> cases b1 <;> cases a2 <;> cases b2
  · rw [hdiag false false]
    dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [and_self, ↓reduceIte]
    apply Prod.ext <;> norm_num
  · dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [Bool.false_eq_true, and_false, ↓reduceIte]
    apply Prod.ext <;> ring
  · dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [Bool.false_eq_true, false_and, ↓reduceIte]
    apply Prod.ext <;> ring
  · dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [Bool.false_eq_true, false_and, ↓reduceIte]
    apply Prod.ext <;> ring
  · dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [Bool.true_eq_false, and_false, ↓reduceIte]
    apply Prod.ext <;> ring
  · rw [hdiag false true]
    dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [and_self, ↓reduceIte]
    apply Prod.ext <;> norm_num
  · dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [Bool.false_eq_true, false_and, ↓reduceIte]
    apply Prod.ext <;> ring
  · dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [Bool.false_eq_true, false_and, ↓reduceIte]
    apply Prod.ext <;> ring
  · dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [Bool.true_eq_false, false_and, ↓reduceIte]
    apply Prod.ext <;> ring
  · dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [Bool.true_eq_false, false_and, ↓reduceIte]
    apply Prod.ext <;> ring
  · rw [hdiag true false]
    dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [and_self, ↓reduceIte]
    apply Prod.ext <;> norm_num
  · dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [Bool.false_eq_true, and_false, ↓reduceIte]
    apply Prod.ext <;> ring
  · dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [Bool.true_eq_false, false_and, ↓reduceIte]
    apply Prod.ext <;> ring
  · dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [Bool.true_eq_false, false_and, ↓reduceIte]
    apply Prod.ext <;> ring
  · dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [Bool.true_eq_false, and_false, ↓reduceIte]
    apply Prod.ext <;> ring
  · rw [hdiag true true]
    dsimp only [quarterIdentity4, signXY, signBit, qgaussScale]
    simp only [and_self, ↓reduceIte]
    apply Prod.ext <;> norm_num

/-- Theorem 1 (Four-Slot Same-Answer Different-Integration Theorem):
    For every unit-modulus phase `z` (`|z|^2 = 1`) and every 2-bit target `(x, y)`:
    1. Exact `100%` recovery under `D_z = W · diag(1, 1, 1, z*)`: amplitude `(1, 0)` on `(x, y)`
       and `(0, 0)` on every `(u, v) ≠ (x, y)`.
    2. Identical `1/4` basis probabilities across all four configurations `(a, b)` regardless of
       `z` or `(x, y)`.
    3. At `z = +1` (`k = 0`), the dipole matrix has determinant `0` and pure rank-1 reduced density
       matrix (`det rho_A = 0`, product state, `B = 0`); at `z = -1` (`k = 9`), the local dipole
       reduced density matrix is `(1/2) I_2` (`det rho_A = 1/4`, maximally mixed locally, `B = 2`
       bits, answer held purely in the joint relation).
    4. Unconditioned Mixture Factorization Collapse: averaging `|psi(x,y,z)><psi(x,y,z)|` uniformly
       over all four targets `(x, y)` equals `(1/4) I_4` identically for every unit-modulus `z`. -/
theorem thm_nmcd_four_slot_same_answer_different_integration :
    (∀ (z : QGauss), qgaussNormSq z = 1 → ∀ (x y : Bool),
      decodeFourSlot z (psiFourSlot x y z) x y = (1, 0) ∧
      ∀ (u v : Bool), (u ≠ x ∨ v ≠ y) →
        decodeFourSlot z (psiFourSlot x y z) u v = (0, 0)) ∧
    (∀ (z : QGauss), qgaussNormSq z = 1 → ∀ (x y a b : Bool),
      qgaussNormSq (psiFourSlot x y z a b) = 1 / 4) ∧
    (∀ (x y : Bool),
      dipoleMatrixDet x y (1, 0) = (0, 0) ∧
      dipoleReducedDet x y (1, 0) = (0, 0) ∧
      (∀ (a1 a2 : Bool), dipoleReducedRho x y (-1, 0) a1 a2 = halfIdentity2 a1 a2) ∧
      dipoleReducedDet x y (-1, 0) = (1 / 4, 0)) ∧
    (∀ (z : QGauss), qgaussNormSq z = 1 → ∀ (a1 b1 a2 b2 : Bool),
      unconditionedDensity z a1 b1 a2 b2 = quarterIdentity4 a1 b1 a2 b2) := by
  refine ⟨fun z hz x y => ⟨decodeFourSlot_match z hz x y, decodeFourSlot_mismatch z hz x y⟩,
    fun z hz x y a b => psiFourSlot_prob_quarter z hz x y a b,
    fun x y => ⟨dipoleMatrixDet_product_zero x y, dipoleReducedDet_product_zero x y,
      dipoleReducedRho_maximally_mixed x y, dipoleReducedDet_maximally_mixed x y⟩,
    fun z hz a1 b1 a2 b2 => unconditionedDensity_collapse z hz a1 b1 a2 b2⟩

/-! ## Section 2: Consciousness-Intelligence Orthogonality and Symbiosis -/

/-- Two-axis `(consciousness, intelligence)` profile on `Fin 6 x Fin 6` (`36` classes). -/
structure MindProfile where
  consciousness : Fin 6
  intelligence : Fin 6
  deriving DecidableEq

/-- Full 6-axis mind state vector separating consciousness, intelligence, valence, concern,
    power, and wisdom. -/
structure MindVector where
  c : ℚ
  i : ℚ
  valence : ℚ
  concern : ℚ
  power : ℚ
  wisdom : ℚ

/-- Vivid-witness 6-axis profile: high consciousness and concern, zero search power. -/
def mindVectorVividWitness : MindVector := ⟨5, 0, 1, 5, 0, 4⟩

/-- Optimal-federation 6-axis profile: zero unified consciousness, maximal search power. -/
def mindVectorOptimalFederation : MindVector := ⟨0, 5, 0, 2, 5, 3⟩

/-- Vivid witness with maximal consciousness tier and zero search tier `(5, 0)`. -/
def profileVividWitness : MindProfile := ⟨5, 0⟩

/-- Optimal federation with zero unified subject tier and maximal search tier `(0, 5)`. -/
def profileOptimalFederation : MindProfile := ⟨0, 5⟩

/-- Joint maximum `(5, 5)`. -/
def profileJointMax : MindProfile := ⟨5, 5⟩

/-- Elementary baseline `(0, 0)`. -/
def profileElementary : MindProfile := ⟨0, 0⟩

/-- Multiplicative joint task value `v * s` coupling vivid salience detection `v` and search `s`. -/
def jointValue (v s : ℕ) : ℕ :=
  v * s

/-- Six competing models of AI consciousness under identical observable I/O transcripts. -/
inductive AiConsciousnessModel where
  | noModelSubject
  | fragmented
  | intermittent
  | persistent
  | functional
  | collective
  deriving DecidableEq

/-- Canonical enumeration of the six AI consciousness models by `Fin 6`. -/
def aiModelOfFin : Fin 6 → AiConsciousnessModel
  | 0 => AiConsciousnessModel.noModelSubject
  | 1 => AiConsciousnessModel.fragmented
  | 2 => AiConsciousnessModel.intermittent
  | 3 => AiConsciousnessModel.persistent
  | 4 => AiConsciousnessModel.functional
  | 5 => AiConsciousnessModel.collective

/-- Observable I/O transcript map shared identically by all six AI consciousness hypotheses. -/
def aiObservableTranscript (_m : AiConsciousnessModel) (query : ℕ) : ℕ :=
  2 * query + 1

private theorem aiModelOfFin_injective : Function.Injective aiModelOfFin := by
  intro a b hab
  fin_cases a <;> fin_cases b <;> first | rfl | cases hab

/-- Theorem 2 (Consciousness-Intelligence Orthogonality, Symbiotic Dominance, and AI Underdetermination):
    1. `Fintype.card (Fin 6 × Fin 6) = 36`, with four pairwise distinct extreme corners `(5, 0)`
       (vivid witness), `(0, 5)` (optimal federation), `(5, 5)` (joint max), and `(0, 0)`
       (elementary), plus a 6-axis `MindVector` realizing opposing consciousness/intelligence axes.
    2. Symbiotic Dominance: for `jointValue(v, s) = v * s`, a pure witness `(10, 0)` scores `0`,
       a pure solver `(0, 10)` scores `0`, and their non-merged symbiotic coupling
       `(10 + 0, 0 + 10)` scores `100 > 0` (and generally `vA * sB > 0` for all `vA, sB > 0`).
    3. Six-Model AI Consciousness Underdetermination: all six distinct AI consciousness hypotheses
       map to the exact same observable I/O transcript function. -/
theorem thm_nmcd_consciousness_intelligence_orthogonality_and_symbiosis :
    (Fintype.card (Fin 6 × Fin 6) = 36 ∧
      profileVividWitness.consciousness = 5 ∧ profileVividWitness.intelligence = 0 ∧
      profileOptimalFederation.consciousness = 0 ∧ profileOptimalFederation.intelligence = 5 ∧
      profileJointMax.consciousness = 5 ∧ profileJointMax.intelligence = 5 ∧
      profileElementary.consciousness = 0 ∧ profileElementary.intelligence = 0 ∧
      profileVividWitness ≠ profileOptimalFederation ∧
      profileVividWitness ≠ profileJointMax ∧
      profileVividWitness ≠ profileElementary ∧
      profileOptimalFederation ≠ profileJointMax ∧
      profileOptimalFederation ≠ profileElementary ∧
      profileJointMax ≠ profileElementary ∧
      mindVectorVividWitness.c > mindVectorOptimalFederation.c ∧
      mindVectorOptimalFederation.i > mindVectorVividWitness.i) ∧
    (jointValue 10 0 = 0 ∧
      jointValue 0 10 = 0 ∧
      jointValue (10 + 0) (0 + 10) = 100 ∧
      0 < jointValue (10 + 0) (0 + 10) ∧
      ∀ (vA sB : ℕ), 0 < vA → 0 < sB →
        jointValue vA 0 = 0 ∧ jointValue 0 sB = 0 ∧ 0 < jointValue (vA + 0) (0 + sB)) ∧
    (Function.Injective aiModelOfFin ∧
      Fintype.card (Fin 6) = 6 ∧
      ∀ (m1 m2 : AiConsciousnessModel),
        aiObservableTranscript m1 = aiObservableTranscript m2) := by
  refine ⟨⟨by rw [Fintype.card_prod, Fintype.card_fin],
      rfl, rfl, rfl, rfl, rfl, rfl, rfl, rfl,
      by decide, by decide, by decide, by decide, by decide, by decide,
      by unfold mindVectorVividWitness mindVectorOptimalFederation; norm_num,
      by unfold mindVectorVividWitness mindVectorOptimalFederation; norm_num⟩,
    ⟨by unfold jointValue; norm_num, by unfold jointValue; norm_num,
      by unfold jointValue; norm_num, by unfold jointValue; norm_num, ?_⟩,
    ⟨aiModelOfFin_injective, Fintype.card_fin 6, fun _ _ => rfl⟩⟩
  intro vA sB hv hs
  unfold jointValue
  exact ⟨Nat.mul_zero vA, Nat.zero_mul sB, Nat.mul_pos (by omega) (by omega)⟩

/-! ## Section 3: Capability Transfer and Teacher vs Captor Asymmetry -/

/-- Sum of a two-party capability ledger. -/
def ledgerSum (p : ℚ × ℚ) : ℚ :=
  p.1 + p.2

/-- Worst-off (minimum) entry of a two-party capability ledger. -/
def ledgerMin (p : ℚ × ℚ) : ℚ :=
  min p.1 p.2

/-- Separate baseline `(8, 8)`. -/
def arrangementSeparate : ℚ × ℚ := (8, 8)

/-- Extractive arrangement A `(10, 7)`: total rises while the second party is harmed. -/
def arrangementExtractiveA : ℚ × ℚ := (10, 7)

/-- Pareto-improving arrangement B `(9, 9)`: both total and worst-off strictly improve. -/
def arrangementParetoB : ℚ × ℚ := (9, 9)

/-- Assisted, post-withdrawal, and baseline competency record for a teaching/capture intervention. -/
structure InterventionRecord where
  assistedScore : ℚ
  postWithdrawalScore : ℚ
  baselineScore : ℚ

/-- Durable post-withdrawal capability delta `postWithdrawalScore - baselineScore`. -/
def durableGain (r : InterventionRecord) : ℚ :=
  r.postWithdrawalScore - r.baselineScore

/-- Genuine teacher record `(9, 9, 4)`: high assisted score and durable post-withdrawal gain. -/
def teacherRecord : InterventionRecord := ⟨9, 9, 4⟩

/-- False-teacher / captor record `(9, 3, 4)`: identical assisted score, collapse after withdrawal. -/
def captorRecord : InterventionRecord := ⟨9, 3, 4⟩

/-- Three-valued felt valence axis (`0 = Pleasure`, `1 = Peace`, `2 = Pain`). -/
abbrev Valence3 := Fin 3

/-- Two-valued moral orientation axis (`0 = ExpandsOthers`, `1 = ShrinksOthers`). -/
abbrev Orientation2 := Fin 2

/-- Pleasure valence. -/
def valencePleasure : Valence3 := 0

/-- Peace valence. -/
def valencePeace : Valence3 := 1

/-- Pain valence. -/
def valencePain : Valence3 := 2

/-- Capability-expanding moral orientation. -/
def orientExpandsOthers : Orientation2 := 0

/-- Capability-shrinking moral orientation. -/
def orientShrinksOthers : Orientation2 := 1

/-- Theorem 3 (Capability Transfer, Sum-Hides-Harm Ledger, and Teacher vs Captor Asymmetry):
    1. Sum-Hides-Harm Ledger: comparing Separate `(8, 8)`, Extractive A `(10, 7)`, and Pareto B
       `(9, 9)`, `sum A = 17 > 16 = sum Separate` while `min A = 7 < 8 = min Separate` (total rises
       while worst-off is harmed), whereas `sum B = 18 > 17` and `min B = 9 > 8`.
    2. Teacher vs Captor Withdrawal Separation: `teacherRecord (9, 9, 4)` and `captorRecord (9, 3, 4)`
       have identical assisted scores (`9 = 9`) and baselines (`4 = 4`), yet strictly separate after
       withdrawal (`9 > 4`, durable gain `+5`, vs `3 < 4`, dependency loss `-1`).
    3. Valence vs Moral Orientation Independence: `Valence3 × Orientation2` has cardinality `6`,
       and calm indifference `(Peace, ShrinksOthers)` is strictly distinct from distressed repair
       `(Pain, ExpandsOthers)`. -/
theorem thm_nmcd_capability_transfer_and_teacher_vs_captor_asymmetry :
    (ledgerSum arrangementSeparate = 16 ∧
      ledgerSum arrangementExtractiveA = 17 ∧
      ledgerSum arrangementParetoB = 18 ∧
      ledgerSum arrangementSeparate < ledgerSum arrangementExtractiveA ∧
      ledgerMin arrangementSeparate = 8 ∧
      ledgerMin arrangementExtractiveA = 7 ∧
      ledgerMin arrangementParetoB = 9 ∧
      ledgerMin arrangementExtractiveA < ledgerMin arrangementSeparate ∧
      ledgerSum arrangementExtractiveA < ledgerSum arrangementParetoB ∧
      ledgerMin arrangementSeparate < ledgerMin arrangementParetoB) ∧
    (teacherRecord.assistedScore = captorRecord.assistedScore ∧
      teacherRecord.baselineScore = captorRecord.baselineScore ∧
      teacherRecord.baselineScore < teacherRecord.postWithdrawalScore ∧
      captorRecord.postWithdrawalScore < captorRecord.baselineScore ∧
      durableGain teacherRecord = 5 ∧
      durableGain captorRecord = -1 ∧
      captorRecord.postWithdrawalScore < teacherRecord.postWithdrawalScore) ∧
    (Fintype.card (Valence3 × Orientation2) = 6 ∧
      (valencePeace, orientShrinksOthers) ≠ (valencePain, orientExpandsOthers) ∧
      (valencePleasure, orientShrinksOthers) ≠ (valencePeace, orientExpandsOthers)) := by
  refine ⟨⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩,
    ⟨rfl, rfl, ?_, ?_, ?_, ?_, ?_⟩,
    ⟨by rw [Fintype.card_prod, Fintype.card_fin, Fintype.card_fin], by decide, by decide⟩⟩
  · unfold ledgerSum arrangementSeparate; norm_num
  · unfold ledgerSum arrangementExtractiveA; norm_num
  · unfold ledgerSum arrangementParetoB; norm_num
  · unfold ledgerSum arrangementSeparate arrangementExtractiveA; norm_num
  · unfold ledgerMin arrangementSeparate; norm_num
  · unfold ledgerMin arrangementExtractiveA; norm_num
  · unfold ledgerMin arrangementParetoB; norm_num
  · unfold ledgerMin arrangementSeparate arrangementExtractiveA; norm_num
  · unfold ledgerSum arrangementExtractiveA arrangementParetoB; norm_num
  · unfold ledgerMin arrangementSeparate arrangementParetoB; norm_num
  · unfold teacherRecord; norm_num
  · unfold captorRecord; norm_num
  · unfold durableGain teacherRecord; norm_num
  · unfold durableGain captorRecord; norm_num
  · unfold teacherRecord captorRecord; norm_num

/-! ## Section 4: Cooperative Extraction Stability and Reversible Basin Theorem -/

private theorem alliance_threshold_iff (δ : ℚ) (hδ1 : δ < 1) :
    3 / (1 - δ) ≥ 5 + δ / (1 - δ) ↔ 1 / 2 ≤ δ := by
  have hpos : 0 < 1 - δ := by linarith
  have hne : 1 - δ ≠ 0 := ne_of_gt hpos
  constructor
  · intro h
    have hm : (5 + δ / (1 - δ)) * (1 - δ) ≤ (3 / (1 - δ)) * (1 - δ) :=
      mul_le_mul_of_nonneg_right h (le_of_lt hpos)
    have hL : (5 + δ / (1 - δ)) * (1 - δ) = 5 * (1 - δ) + δ := by
      rw [add_mul, div_mul_eq_mul_div, mul_div_assoc, div_self hne, mul_one]
    have hR : (3 / (1 - δ)) * (1 - δ) = 3 := by
      rw [div_mul_eq_mul_div, mul_div_assoc, div_self hne, mul_one]
    rw [hL, hR] at hm
    linarith
  · intro hd
    have hnum : 5 * (1 - δ) + δ ≤ 3 := by linarith
    have hdiv : (5 * (1 - δ) + δ) / (1 - δ) ≤ 3 / (1 - δ) :=
      div_le_div_of_nonneg_right hnum (le_of_lt hpos)
    have hEq : (5 * (1 - δ) + δ) / (1 - δ) = 5 + δ / (1 - δ) := by
      rw [add_div, mul_div_assoc, div_self hne, mul_one]
    rw [hEq] at hdiv
    exact hdiv

private theorem bijective_iterate_ne {S : Type} (U : S → S) (hU : Function.Bijective U) :
    ∀ (k : ℕ) (x y : S), x ≠ y → U^[k] x ≠ U^[k] y := by
  intro k
  induction k with
  | zero =>
    intro x y hxy
    exact hxy
  | succ m ih =>
    intro x y hxy
    exact ih (U x) (U y) (fun h => hxy (hU.1 h))

/-- Theorem 4 (Cooperative Extraction Stability and Reversible No-Permanent-Sink Theorem):
    1. Exact Repeated-Game Alliance Threshold: for `R = 3`, `T = 5`, `P = 1` and any discount
       `0 ≤ δ < 1`, grim-trigger cooperation `3 / (1 - δ) ≥ 5 + δ / (1 - δ)` holds if and only if
       `1 / 2 ≤ δ`.
    2. Internal Cooperation + External Extraction Witness: at `δ = 3 / 4 ≥ 1 / 2`, two insiders
       sustain strictly profitable mutual cooperation (`12 ≥ 8`) while imposing `-2 < 0` per round
       (`-8 < 0` discounted) on an outsider.
    3. Reversible No-Permanent-Sink Theorem: for any type `S` and bijective update `U : S → S`,
       distinct states `x ≠ y` remain distinct `U^[k] x ≠ U^[k] y` for every `k : ℕ`, ruling out
       many-to-one permanent state-merging sinks under reversible dynamics. -/
theorem thm_nmcd_cooperative_extraction_stability_and_reversible_basin :
    (∀ (δ : ℚ), 0 ≤ δ → δ < 1 →
      (3 / (1 - δ) ≥ 5 + δ / (1 - δ) ↔ 1 / 2 ≤ δ)) ∧
    ((0 : ℚ) ≤ 3 / 4 ∧ (3 / 4 : ℚ) < 1 ∧ (1 / 2 : ℚ) ≤ 3 / 4 ∧
      (3 : ℚ) / (1 - 3 / 4) = 12 ∧
      (5 : ℚ) + (3 / 4) / (1 - 3 / 4) = 8 ∧
      (5 : ℚ) + (3 / 4) / (1 - 3 / 4) ≤ 3 / (1 - 3 / 4) ∧
      (-2 : ℚ) < 0 ∧
      (-2 : ℚ) / (1 - 3 / 4) = -8 ∧
      (-2 : ℚ) / (1 - 3 / 4) < 0) ∧
    (∀ (S : Type) (U : S → S), Function.Bijective U →
      ∀ (k : ℕ) (x y : S), x ≠ y → U^[k] x ≠ U^[k] y) := by
  refine ⟨fun δ _ hδ1 => alliance_threshold_iff δ hδ1,
    ⟨by norm_num, by norm_num, by norm_num, by norm_num, by norm_num,
      by norm_num, by norm_num, by norm_num, by norm_num⟩,
    fun _ U hU k x y hxy => bijective_iterate_ne U hU k x y hxy⟩

/-! ## Section 5: Pareto Maximal vs Greatest and Source vs Subject Distinction -/

/-- Componentwise Pareto dominance on `ℕ × ℕ`. -/
def dom2 (a b : ℕ × ℕ) : Prop :=
  a.1 ≤ b.1 ∧ a.2 ≤ b.2

/-- Maximal proper subject subset `{0, 1, 2}` inside the 4-element universal `Source` `Fin 4`. -/
def maximalProperSubject4 : Finset (Fin 4) :=
  {0, 1, 2}

/-- Theorem 5 (Pareto Maximal vs Greatest, Ascending Chains, Trade-Offs, and Source vs Subject):
    1. Pareto Maximal ≠ Greatest: `A = (100, 60)` and `B = (60, 100)` are mutually incomparable
       (`¬ dom2 A B ∧ ¬ dom2 B A`), whereas `G = (100, 100)` dominates both when jointly attainable.
    2. Ascending Chain No-Greatest: no strictly increasing `f : ℕ → ℕ` admits a greatest value.
    3. Budgeted Consciousness-Intelligence Trade-Off: under `c + i ≤ K` with `K ≥ 2`, no single
       point attains `(K, K)`.
    4. Source vs Subject Strict Containment: `maximalProperSubject4 = {0, 1, 2}` is strictly
       contained in `Finset.univ : Finset (Fin 4)` with private interior `3` outside the subject
       and inside `Source`. -/
theorem thm_nmcd_pareto_maximal_vs_greatest_and_god_source_distinction :
    (¬ dom2 (100, 60) (60, 100) ∧
      ¬ dom2 (60, 100) (100, 60) ∧
      dom2 (100, 60) (100, 100) ∧
      dom2 (60, 100) (100, 100)) ∧
    (∀ (f : ℕ → ℕ), (∀ n : ℕ, f n < f (n + 1)) → ¬ ∃ m : ℕ, ∀ n : ℕ, f n ≤ f m) ∧
    (∀ (K c i : ℕ), 2 ≤ K → c + i ≤ K → ¬ (c = K ∧ i = K)) ∧
    (maximalProperSubject4 ⊂ (Finset.univ : Finset (Fin 4)) ∧
      (3 : Fin 4) ∉ maximalProperSubject4 ∧
      (3 : Fin 4) ∈ (Finset.univ : Finset (Fin 4))) := by
  refine ⟨⟨?_, ?_, ?_, ?_⟩, ?_, ?_, ⟨?_, by decide, Finset.mem_univ 3⟩⟩
  · intro h; unfold dom2 at h; omega
  · intro h; unfold dom2 at h; omega
  · unfold dom2; omega
  · unfold dom2; omega
  · intro f hinc ⟨m, hm⟩
    have h1 : f m < f (m + 1) := hinc m
    have h2 : f (m + 1) ≤ f m := hm (m + 1)
    omega
  · intro K c i hK hsum ⟨hc, hi⟩
    omega
  · rw [Finset.ssubset_iff_subset_ne]
    refine ⟨Finset.subset_univ _, ?_⟩
    intro hEq
    have hmem : (3 : Fin 4) ∈ maximalProperSubject4 := by
      rw [hEq]
      exact Finset.mem_univ 3
    have hnot : (3 : Fin 4) ∉ maximalProperSubject4 := by decide
    exact hnot hmem

/-! ## Section 6: Five Community Graphs and Finite Signal-Speed Opposition -/

/-- Graph 1: Laminar antisymmetric inclusion chain `0 -> 1 -> 2` (transitive). -/
def relInclusion (u v : Fin 3) : Bool :=
  Nat.blt u.val v.val

/-- Graph 2: Symmetric non-laminar alignment triangle on `Fin 3`. -/
def relAlignment (u v : Fin 3) : Bool :=
  u.val != v.val

/-- Graph 3: Information broadcast from `0` to `1` and `2` without control. -/
def relInformation (u v : Fin 3) : Bool :=
  u.val == 0 && v.val != 0

/-- Graph 4: Control gate from `1` to `2` without knowing `0`'s broadcast channel. -/
def relControl (u v : Fin 3) : Bool :=
  u.val == 1 && v.val == 2

/-- Graph 5: Dependence relation reversing authority (`2 -> 1`). -/
def relDependence (u v : Fin 3) : Bool :=
  u.val == 2 && v.val == 1

/-- Indexed family of the five distinct community graphs on `Fin 3`. -/
def communityGraph : Fin 5 → (Fin 3 → Fin 3 → Bool)
  | 0 => relInclusion
  | 1 => relAlignment
  | 2 => relInformation
  | 3 => relControl
  | 4 => relDependence

private theorem rel_ne_at (r1 r2 : Fin 3 → Fin 3 → Bool) (a b : Fin 3)
    (h : r1 a b ≠ r2 a b) : r1 ≠ r2 := by
  intro hEq
  exact h (congrFun (congrFun hEq a) b)

private theorem communityGraph_injective : Function.Injective communityGraph := by
  intro i j hij
  fin_cases i <;> fin_cases j
  · rfl
  · exact False.elim ((rel_ne_at relInclusion relAlignment 1 0 (by decide)) hij)
  · exact False.elim ((rel_ne_at relInclusion relInformation 1 2 (by decide)) hij)
  · exact False.elim ((rel_ne_at relInclusion relControl 0 1 (by decide)) hij)
  · exact False.elim ((rel_ne_at relInclusion relDependence 0 1 (by decide)) hij)
  · exact False.elim ((rel_ne_at relAlignment relInclusion 1 0 (by decide)) hij)
  · rfl
  · exact False.elim ((rel_ne_at relAlignment relInformation 1 0 (by decide)) hij)
  · exact False.elim ((rel_ne_at relAlignment relControl 0 1 (by decide)) hij)
  · exact False.elim ((rel_ne_at relAlignment relDependence 0 1 (by decide)) hij)
  · exact False.elim ((rel_ne_at relInformation relInclusion 1 2 (by decide)) hij)
  · exact False.elim ((rel_ne_at relInformation relAlignment 1 0 (by decide)) hij)
  · rfl
  · exact False.elim ((rel_ne_at relInformation relControl 0 1 (by decide)) hij)
  · exact False.elim ((rel_ne_at relInformation relDependence 0 1 (by decide)) hij)
  · exact False.elim ((rel_ne_at relControl relInclusion 0 1 (by decide)) hij)
  · exact False.elim ((rel_ne_at relControl relAlignment 0 1 (by decide)) hij)
  · exact False.elim ((rel_ne_at relControl relInformation 0 1 (by decide)) hij)
  · rfl
  · exact False.elim ((rel_ne_at relControl relDependence 1 2 (by decide)) hij)
  · exact False.elim ((rel_ne_at relDependence relInclusion 0 1 (by decide)) hij)
  · exact False.elim ((rel_ne_at relDependence relAlignment 0 1 (by decide)) hij)
  · exact False.elim ((rel_ne_at relDependence relInformation 0 1 (by decide)) hij)
  · exact False.elim ((rel_ne_at relDependence relControl 1 2 (by decide)) hij)
  · rfl

/-- Theorem 6 (Five Non-Equivalent Community Graphs and Finite Signal-Speed Round-Trip Bound):
    1. Five Non-Equivalent Community Graphs on `Fin 3`: `inclusion`, `alignment`, `information`,
       `control`, and `dependence` are pairwise distinct relations (`communityGraph` is injective
       on `Fin 5`): `inclusion` is antisymmetric, `alignment` is symmetric and non-laminar,
       `information` broadcasts without `control`, `control` gates without `information`, and
       `dependence` reverses `control`.
    2. Finite Signal-Speed Round-Trip Bound (`2d` Beats): at propagation speed `≤ 1` hop per beat,
       any causal detection time `t_detect ≥ d` and round-trip response `t_respond ≥ t_detect + d`
       satisfies `t_respond ≥ 2 * d`, leaving a strictly open window `[0, 2 * d)` (`0 < 2 * d` for
       `d ≥ 1`) before central round-trip intervention can arrive. -/
theorem thm_nmcd_five_community_graphs_and_finite_speed_opposition :
    (Function.Injective communityGraph ∧
      (∀ u v : Fin 3, relInclusion u v = true → relInclusion v u = false) ∧
      (∀ u v : Fin 3, relAlignment u v = relAlignment v u) ∧
      (relAlignment 0 1 = true ∧ relAlignment 1 0 = true ∧ relAlignment 1 2 = true ∧ relAlignment 2 0 = true) ∧
      (relInformation 0 1 = true ∧ relControl 0 1 = false) ∧
      (relControl 1 2 = true ∧ relInformation 1 2 = false) ∧
      (relControl 1 2 = true ∧ relDependence 2 1 = true ∧ relDependence 1 2 = false)) ∧
    (∀ (d tDetect tRespond : ℕ),
      d ≤ tDetect →
      tDetect + d ≤ tRespond →
      2 * d ≤ tRespond ∧
      (1 ≤ d → 0 < 2 * d ∧ ∀ t : ℕ, t < 2 * d → t < tRespond)) := by
  refine ⟨⟨communityGraph_injective, ?_, ?_, by decide, by decide, by decide, by decide⟩, ?_⟩
  · intro u v huv
    fin_cases u <;> fin_cases v <;> first | rfl | cases huv
  · intro u v
    fin_cases u <;> fin_cases v <;> rfl
  · intro d tDetect tRespond hd hr
    refine ⟨by omega, fun hd1 => ⟨by omega, fun t ht => by omega⟩⟩

/-! ## Section 7: Fork vs Replay Separation and Mind Epistemic Scope Boundary -/

/-- Live stateful responder updating output directly from incoming branch evidence. -/
def liveRespond (evidence : Bool) : Bool :=
  evidence

/-- Static replay device returning a pre-recorded constant regardless of incoming evidence. -/
def staticReplay (_evidence : Bool) : Bool :=
  true

/-- Competing bridge policies on whether a coordinated collective possesses an overarching subject. -/
inductive CollectiveSubjectBridge where
  | noCollectiveSubjectC0
  | overarchingSubjectC4
  deriving DecidableEq

/-- Competing ethical bridge policies on whether limited foresight implies consent to harm. -/
inductive ForesightConsentPolicy where
  | foresightDoesNotImplyConsent
  | foresightImpliesConsent
  deriving DecidableEq

/-- Complete formal mind-dynamics model recording observable task, cooperative, I/O, and assisted
    scores alongside two independent non-derived bridge policies. -/
structure MindDynamicsModel where
  fourSlotMatchProb : ℚ
  cooperativeDiscountThreshold : ℚ
  observableTranscript : AiConsciousnessModel → (ℕ → ℕ)
  teacherAssistedScore : ℚ
  captorAssistedScore : ℚ
  collectiveBridge : CollectiveSubjectBridge
  consentPolicy : ForesightConsentPolicy

/-- Model A: formal dynamics paired with `C0` (no collective subject) and no consent from foresight. -/
def mindModelNoCollectiveNoConsent : MindDynamicsModel where
  fourSlotMatchProb := 1
  cooperativeDiscountThreshold := 1 / 2
  observableTranscript := aiObservableTranscript
  teacherAssistedScore := teacherRecord.assistedScore
  captorAssistedScore := captorRecord.assistedScore
  collectiveBridge := CollectiveSubjectBridge.noCollectiveSubjectC0
  consentPolicy := ForesightConsentPolicy.foresightDoesNotImplyConsent

/-- Model B: identical formal dynamics paired with `C4` collective subject and consent-from-foresight. -/
def mindModelCollectiveAndConsent : MindDynamicsModel where
  fourSlotMatchProb := 1
  cooperativeDiscountThreshold := 1 / 2
  observableTranscript := aiObservableTranscript
  teacherAssistedScore := teacherRecord.assistedScore
  captorAssistedScore := captorRecord.assistedScore
  collectiveBridge := CollectiveSubjectBridge.overarchingSubjectC4
  consentPolicy := ForesightConsentPolicy.foresightImpliesConsent

/-- Theorem 7 (Fork vs Replay Separation and Two-Model Mind Scope Boundary):
    1. Fork vs Replay Separation: after forking on `(true, false)`, `liveRespond true ≠ liveRespond false`
       whereas `staticReplay true = staticReplay false`, cleanly separating live responsiveness from
       pre-recorded playback.
    2. Two-Model Epistemic Scope Boundary: `mindModelNoCollectiveNoConsent` and
       `mindModelCollectiveAndConsent` agree identically on every task score, cooperative threshold,
       I/O transcript, and assisted score while disagreeing on both overarching collective sentience
       (`C0` vs `C4`) and whether finite foresight implies consent to harm — proving neither
       collective sentience, bulk-being existence, nor consent to suffering follows from the formal
       dynamics alone. -/
theorem thm_nmcd_fork_vs_replay_and_mind_scope_boundary :
    (liveRespond true ≠ liveRespond false ∧
      staticReplay true = staticReplay false) ∧
    (mindModelNoCollectiveNoConsent.fourSlotMatchProb =
        mindModelCollectiveAndConsent.fourSlotMatchProb ∧
      mindModelNoCollectiveNoConsent.cooperativeDiscountThreshold =
        mindModelCollectiveAndConsent.cooperativeDiscountThreshold ∧
      mindModelNoCollectiveNoConsent.observableTranscript =
        mindModelCollectiveAndConsent.observableTranscript ∧
      mindModelNoCollectiveNoConsent.teacherAssistedScore =
        mindModelCollectiveAndConsent.teacherAssistedScore ∧
      mindModelNoCollectiveNoConsent.captorAssistedScore =
        mindModelCollectiveAndConsent.captorAssistedScore ∧
      mindModelNoCollectiveNoConsent.collectiveBridge ≠
        mindModelCollectiveAndConsent.collectiveBridge ∧
      mindModelNoCollectiveNoConsent.consentPolicy ≠
        mindModelCollectiveAndConsent.consentPolicy) := by
  exact ⟨⟨by decide, rfl⟩, ⟨rfl, rfl, rfl, rfl, rfl, by decide, by decide⟩⟩

end NetworksOfMindAndCapabilityDynamics
end Vibe
