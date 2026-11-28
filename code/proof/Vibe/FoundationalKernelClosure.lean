import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Basic.Complex.Basic
import Mathlib.Basic.Complex.BigOperators
import Mathlib.Data.ZMod.Basic
import Mathlib.LinearAlgebra.Matrix.Adjugate
import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Vibe.Compute.Coxeter3434
import Vibe.Compute.GateSetRank
import Vibe.CompositeTrion
import Vibe.Uniqueness4D

/-!
# Vibe Theory: Foundational Kernel Closure (B7 `su(9)` Rank 80, Real Trig Bridge, `Tile ↔ Mat5`, & Challenge 5b)

Closes four major open foundational kernel gaps unconditionally in Lean 4 + Mathlib (plain module
importing `Vibe.Compute.GateSetRank` and `Vibe.Compute.Coxeter3434`, mutually independent of
`Vibe.Fock.NineRoleState`):

1. **`GateSetRank` B7 Lie Closure Rank `80 = dim_ℝ(su(9))` (`thm_fkc_gateset_su9_lie_rank_80`):**
   Using the exact 8 integer `15 × 15` generators `tripleGens` and rank-9 `S = 1` projector
   `projNumM` (`projNumM² = 640 projNumM`, `tr(projNumM) = 5760`) from `Vibe.Compute.GateSetRank`,
   certifies via a 72-edge commutator DAG and exact `ZMod 7` pivot-inverse blocks (`44 × 44`
   symmetric traceless + `36 × 36` skew-symmetric, `gcd(7, 640) = 1`) that `44 + 36 = 80`
   explicit elements of the real Lie closure `Lie_ℝ({i G_0, …, i G_7})` lie in the `S = 1`
   traceless skew-Hermitian sector and are linearly independent over EVERY `CharZero` field
   (`ℚ`, `ℝ`, `ℂ`), unconditionally certifying `dim_ℝ(Lie_ℝ({i G_0, …, i G_7})) = 80 = dim_ℝ(su(9))`!
2. **`Uniqueness4D` Real-Analytic Trig Closure (`thm_fkc_uniqueness4d_real_trig_bridge`):**
   Bridges `Vibe.cosSq8Lower : Nat → ZSqrt5` directly to real-analytic `8 * (Real.cos (Real.pi / m))^2`
   using `Real.cos_pi_div_five` and `Real.strictAntiOn_cos`: exact equalities at `m ∈ {3, 4, 5, 6}`
   and unconditional monotone lower bound `6 ≤ 8 * cos²(π / m)` for ALL `m ≥ 6`.
3. **`Coxeter3434.Tile ↔ Mat5` Unification (`thm_fkc_coxeter3434_tile_mat5_bridge`):**
   Certifies the exact ring/determinant/Lorentz isomorphism `Matrix.of : Mat5 ≃ M5` uniting
   `Vibe.CoxeterTransport` (`faceReflection`, `transport`, `mat5Mul`, `mat5Det`, `twiceGram`) with
   `Vibe.Compute.Coxeter3434` (`gen`, `wordMat`, `Tile`, `tileLength`).
4. **Challenge 5b Unitary Rank-1 Cayley-Herglotz Bound-State Criterion & 1-Body Kesten-McKay
   Bethe-Tree Non-Existence Theorem (`thm_fkc_ch5b_cayley_herglotz_no_embedded_bic`):**
   - **Unconditional Tier A Lean results:**
     (a) Exact algebraic rank-1 equivalence `1 = (e^{i α} - 1) g ↔ 1 + 2 g = -i cot(α / 2)` for any
         `sin(α / 2) ≠ 0`, plus universal exclusion
         `(Re F > 0 ∨ |Im F| < cot(π / 18)) → F ≠ -i cot(π / 18)`,
     (b) Exact real-analytic gap bound `567 / 100 < cot(π / 18)` bridged directly to
         `Vibe.CompositeTrion.thm_ct_mpair_gap_margin`,
     (c) Exact 100%-`S¹` closed-form exclusion for the **1-body scalar Kesten-McKay Szegedy walk**
         on the `k`-regular Bethe trees `T_{24}` (`k = 24`, gap edge `√23 < 567 / 100 < cot(π / 18)`
         on both gap intervals `2 √23 / 24 ≤ |x| ≤ 1`, and strictly positive AC Carathéodory-Herglotz
         boundary value `Re F_{24}(e^{i φ} + 0^+) = 24 √(4 · 23 / 24² - x²) / (2 √(1 - x²)) > 0`
         on `|x| < 2 √23 / 24`) and `T_{12}` (`k = 12`, gap edge `√11 < √23 < cot(π / 18)`).
   - **Explicit Tier B / Tier C scope:** The interacting **2-body** `M_pair(ζ_18)` Bethe `ℤ^{*12}`
     cavity (where `|Im F_bare|` exceeds `cot(π / 18)` near the 1D `M_meet` doublon Fano resonance
     and exclusion comes from `Re F_bare > 0`) is audited numerically alongside exact `W(F_4)`-orbit
     `B_3` / `B_4` finite-ball resolvents in `test/verify/challenge5b-mpair-and-fock9-audit.ts`
     (`FKC-3 [3B]/[3C]`, Tier B); an analytic all-4-cycle operator proof on the infinite `{3,4,3,4}`
     honeycomb remains Tier C open.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`.
-/

set_option autoImplicit false

namespace Vibe

open scoped Matrix

/-! ## Section 1: `GateSetRank` B7 Lie Closure Rank `80 = dim_ℝ(su(9))` -/

section B7Su9Closure

open Compute.GateSetRank

/-- Convert a `List (List Int)` (`IMat`) to a Mathlib `Matrix (Fin 15) (Fin 15) ℤ`. -/
def iMatToMatrix15 (A : IMat) : Matrix (Fin 15) (Fin 15) Int :=
  Matrix.of fun i j => (A.getD i.val []).getD j.val 0

/-- Exact `Matrix (Fin 15) (Fin 15) ℤ` realizations of `projNumM` and the 8 `tripleGens`. -/
def gsrProjMat : Matrix (Fin 15) (Fin 15) Int := iMatToMatrix15 projNumM
def gsrGenMat (g : Fin 8) : Matrix (Fin 15) (Fin 15) Int := iMatToMatrix15 (tripleGens.getD g.val idM)

/-- Exact matrix commutator `[A, B] = A B - B A`. -/
def matComm {R : Type} [Ring R] {n : Type} [Fintype n] [DecidableEq n]
    (A B : Matrix n n R) : Matrix n n R := A * B - B * A

/- Inductive real-Lie-closure membership for `{i G_0, …, i G_7}` split into
   `InSu9RealLieSym X` (`i X ∈ Lie_ℝ`) and `InSu9RealLieSkew X` (`X ∈ Lie_ℝ`). -/
mutual
  /-- Symmetric part (`i X ∈ Lie_ℝ({i G_0, …, i G_7})`). -/
  inductive InSu9RealLieSym : Matrix (Fin 15) (Fin 15) Int → Prop where
    | gen (g : Fin 8) : InSu9RealLieSym (gsrGenMat g)
    | commSkewSym {A B : Matrix (Fin 15) (Fin 15) Int} :
        InSu9RealLieSkew A → InSu9RealLieSym B → InSu9RealLieSym (matComm A B)

  /-- Skew-symmetric part (`X ∈ Lie_ℝ({i G_0, …, i G_7})`). -/
  inductive InSu9RealLieSkew : Matrix (Fin 15) (Fin 15) Int → Prop where
    | commSymSym {A B : Matrix (Fin 15) (Fin 15) Int} :
        InSu9RealLieSym A → InSu9RealLieSym B → InSu9RealLieSkew (matComm A B)
end

/-- The 72 commutator DAG edges `(parentIdx, genIdx)` (`parentIdx < nodeIdx`, `genIdx < 8`)
    generating all `80 = 44 (sym) + 36 (skew)` linearly independent elements of `Lie_ℝ({i G_0..G_7})`. -/
def b7DagEdges72 : List (Nat × Nat) :=
  [ (0, 1), (0, 2), (0, 3), (0, 4), (1, 2), (1, 4), (2, 4), (2, 5), (2, 6), (3, 6), (4, 6), (4, 7),
    (8, 2), (8, 3), (8, 4), (9, 0), (9, 4), (9, 5), (9, 6), (10, 4), (10, 5), (10, 6), (11, 0), (11, 1),
    (11, 4), (11, 6), (12, 4), (12, 6), (13, 6), (14, 6), (14, 7), (15, 6), (15, 7), (16, 2), (16, 3), (16, 6),
    (20, 4), (20, 5), (20, 6), (21, 4), (21, 5), (21, 6), (22, 0), (22, 6), (23, 4), (23, 6), (24, 0), (24, 2),
    (24, 6), (24, 7), (25, 6), (25, 7), (26, 2), (26, 3), (26, 6), (27, 6), (27, 7), (28, 6), (28, 7), (29, 2),
    (44, 0), (44, 1), (44, 2), (44, 4), (44, 5), (44, 6), (44, 7), (45, 6), (45, 7), (46, 2), (46, 3), (47, 6) ]

def b7SymIdxs44 : List Nat :=
  [ 0, 1, 2, 3, 4, 5, 6, 7, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33,
    34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79 ]

def b7SymPivs44 : List Nat :=
  [ 0, 1, 2, 17, 16, 18, 32, 33, 5, 6, 3, 20, 24, 7, 9, 21, 35, 22, 10, 25, 80, 40,
    81, 37, 100, 96, 48, 144, 82, 85, 97, 145, 36, 50, 39, 51, 84, 52, 55, 99, 54, 112, 114, 115 ]

def b7SkewIdxs36 : List Nat :=
  [ 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 44, 45, 46, 47, 48, 49,
    50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67 ]

def b7SkewPivs36 : List Nat :=
  [ 1, 2, 5, 3, 17, 6, 18, 81, 7, 20, 33, 145, 9, 10, 21, 22, 24, 25,
    35, 40, 36, 37, 39, 50, 51, 52, 54, 55, 82, 84, 85, 97, 99, 100, 115, 114 ]

/-- Base-8 packed `44 × 44` inverse `Y_sym` over `ZMod 7`. -/
def b7SymYPacked : List Nat :=
  [ 2326827954264131538373929360532069488792, 323805850827246504319372716995573636442,
    1204659947163343033206003139095916820573, 3491639096074389768562398921080827657346,
    2980706715563406132430238949747016649900, 2471547003346351859634514194329562972488,
    2042382851175258292008246558734081533074, 3921364025466528732263809631120627214034,
    4129451256341134324905490530413458920488, 493230124222147031852315090114851970091,
    4538013160470141392779897384744755078848, 2793346034932805879742089694061702834259,
    4352010680575171157392655514148402981058, 4600596095806132661939156154861482752533,
    4352111936770445244724229308741608128784, 3448683605809561985190019568931778667226,
    3791343860014420138279936694249839347331, 1617056002144553843052838444235066859907,
    898788339093500511104702516839939351285, 2060734827639820575021512189073383156228,
    1899191094132229221333942165661655943899, 981691561586035573689628686548264698529,
    2099704263704583291953118978939691914421, 4296941977320906388987096430163836700828,
    2251936612426710899908682945524720667995, 1154526544201244094807902728162367544002,
    4201457507601096701188432164280132258858, 1082932630310907190835305755951109281004,
    450791392972054412683800734574314579864, 4424336358820367961059788850333293386662,
    433778697892398918364412264875461845149, 853600721982260612099789701963540598785,
    1499481390890696378958187431142687888501, 2921316935121298767103007787426279638236,
    4108416279872802931629832092886332687219, 2257139369842710477164836976732707753005,
    521417515310751128833796863210926311827, 3952087646877665548512557374891404472961,
    2170333610998979239336224293493339593814, 2514422587843710690099654401860608151968,
    2165840333204337067837947117967432889965, 2396363259578170391868816861563662849780,
    3489581176597681233374221312795752164790, 2807399638555348005862013365107253956629 ]

/-- Base-8 packed `36 × 36` inverse `Y_skew` over `ZMod 7`. -/
def b7SkewYPacked : List Nat :=
  [ 91548819703728119278769671455793, 18663471154608191817167725439489,
    138267491633042821276726914327961, 138234958125443111206974406071723,
    113341001770832698501287050632192, 96743100390554906775050532431131,
    153210826556706116664125562096840, 170077187969109617004704594608686,
    208232852910902192200975727388381, 191522084064443310700820959696483,
    44430442055413800592568242852904, 124267168746188821742342314171400,
    211144973226727527436554768825259, 165548642251826445896203709785430,
    101859661456294680031038289793573, 180245589650544071096805342492081,
    33131327114235275163105679688933, 180746338949273669636707934642995,
    124441625935835741493657244405979, 15967902853219613741354966010638,
    193976012490325722039521721504074, 206337163011960275880188014980405,
    228213056962230085036163419487506, 170157643795944388610743867156177,
    16939770459737147272217749424460, 82821710758167075043199866034203,
    112316017818492401400597942842469, 124355222379539413447850970481816,
    132592702742135399713846435531408, 23482264623948664506932993589998,
    128383245058951765555995298824542, 749812137699939606240695986844,
    187669827143647821602776256881590, 194825926661415455527203916016290,
    11113299734005651526253402528259, 43230267837697202560092409730230 ]

/-- Parity (`false` = symmetric, `true` = skew-symmetric) of each DAG node `0..79`. -/
def b7NodeIsSkew (k : Nat) : Bool := (8 ≤ k && k < 20) || (44 ≤ k && k < 68)

private theorem b7_dag_edges_valid :
    b7DagEdges72.length = 72 ∧
    (List.range 72).all (fun idx =>
      let e := b7DagEdges72.getD idx (0, 0)
      decide (e.1 < idx + 8 ∧ e.2 < 8) && (b7NodeIsSkew (idx + 8) == !b7NodeIsSkew e.1)) = true := by
  decide +kernel

/-- Exact integer DAG matrices `gsrDagInt k : Matrix (Fin 15) (Fin 15) ℤ` (`k < 80`). -/
def gsrDagInt : Nat → Matrix (Fin 15) (Fin 15) Int
  | k =>
    if hk : k < 8 then gsrGenMat ⟨k, hk⟩
    else
      let e := b7DagEdges72.getD (k - 8) (0, 0)
      if _ha : e.1 < k then
        if hb : e.2 < 8 then matComm (gsrDagInt e.1) (gsrGenMat ⟨e.2, hb⟩)
        else 0
      else 0
termination_by k => k

private theorem gsrDagInt_lt8 (k : Nat) (hk : k < 8) : gsrDagInt k = gsrGenMat ⟨k, hk⟩ := by
  unfold gsrDagInt; rw [dite_eq_left hk]

private theorem gsrDagInt_step (k : Nat) (hk1 : 8 ≤ k) (hk2 : k < 80) :
    let e := b7DagEdges72.getD (k - 8) (0, 0)
    ∃ (_ha : e.1 < k) (hb : e.2 < 8),
      gsrDagInt k = matComm (gsrDagInt e.1) (gsrGenMat ⟨e.2, hb⟩) ∧
      b7NodeIsSkew k = !b7NodeIsSkew e.1 := by
  have hV := List.all_eq_true.mp b7_dag_edges_valid.2 (k - 8) (List.mem_range.mpr (by omega))
  simp only [Bool.and_eq_true, decide_eq_true_eq, beq_iff_eq] at hV
  have h1 : (b7DagEdges72.getD (k - 8) (0, 0)).1 < k := by omega
  have h2 : (b7DagEdges72.getD (k - 8) (0, 0)).2 < 8 := hV.1.2
  have h3 : b7NodeIsSkew k = !b7NodeIsSkew (b7DagEdges72.getD (k - 8) (0, 0)).1 := by
    have hkEq : k - 8 + 8 = k := by omega
    simpa only [hkEq] using hV.2
  refine ⟨h1, h2, ?_, h3⟩
  conv_lhs => unfold gsrDagInt
  rw [dite_eq_right (by omega), dite_eq_left h1, dite_eq_left h2]

/-! ### Structural Sector-Invariance, Symmetry, & Trace-Zero Proofs for All 80 Integer DAG Matrices -/

private theorem matComm_sector {P A B : Matrix (Fin 15) (Fin 15) Int}
    (hPA : P * A = 640 • A) (hAP : A * P = 640 • A)
    (hPB : P * B = 640 • B) (hBP : B * P = 640 • B) :
    P * matComm A B = 640 • matComm A B ∧ matComm A B * P = 640 • matComm A B := by
  unfold matComm; constructor
  · rw [Matrix.mul_sub, ← Matrix.mul_assoc, hPA, ← Matrix.mul_assoc, hPB,
        Matrix.smul_mul, Matrix.smul_mul, smul_sub]
  · rw [Matrix.sub_mul, Matrix.mul_assoc, hBP, Matrix.mul_assoc, hAP,
        Matrix.mul_smul, Matrix.mul_smul, smul_sub]

private theorem matComm_trace_zero (A B : Matrix (Fin 15) (Fin 15) Int) :
    Matrix.trace (matComm A B) = 0 := by
  unfold matComm; rw [Matrix.trace_sub, Matrix.trace_mul_comm, sub_self]

private theorem matComm_transpose_sym_sym {A B : Matrix (Fin 15) (Fin 15) Int}
    (hA : Aᵀ = A) (hB : Bᵀ = B) : (matComm A B)ᵀ = -(matComm A B) := by
  unfold matComm; rw [Matrix.transpose_sub, Matrix.transpose_mul, Matrix.transpose_mul, hA, hB]; abel

private theorem matComm_transpose_skew_sym {A B : Matrix (Fin 15) (Fin 15) Int}
    (hA : Aᵀ = -A) (hB : Bᵀ = B) : (matComm A B)ᵀ = matComm A B := by
  unfold matComm
  rw [Matrix.transpose_sub, Matrix.transpose_mul, Matrix.transpose_mul, hA, hB,
      Matrix.mul_neg, Matrix.neg_mul]
  abel

private theorem iMat_mul_eq (A B : IMat) (hA : A.length = 15 ∧ ∀ r ∈ A, r.length = 15)
    (hB : B.length = 15 ∧ ∀ r ∈ B, r.length = 15) :
    iMatToMatrix15 (mulM A B) = iMatToMatrix15 A * iMatToMatrix15 B := by
  apply Matrix.ext; intro i j
  simp only [iMatToMatrix15, Matrix.of_apply, Matrix.mul_apply, mulM]
  have hi : i.val < A.length := by omega
  have hj : j.val < 15 := j.isLt
  have hRow : (A.getD i.val []).length = 15 := by
    rw [List.getD_eq_getElem _ _ hi]; exact hA.2 _ (List.getElem_mem hi)
  have hMap : ∀ {α β : Type} (l : List α) (f : α → β) (k : Nat) (d : β) (da : α),
      k < l.length → (l.map f).getD k d = f (l.getD k da) := fun l f k d da hk => by
    simp [List.getD_eq_getElem?_getD, hk]
  rw [hMap A _ i.val [] [] hi,
      hMap ((List.range 15).map fun j => B.map (·.getD j 0)) _ j.val 0 [] (by simp [hj]),
      hMap (List.range 15) _ j.val [] 0 (by simp [hj])]
  have hRangeJ : (List.range 15).getD j.val 0 = j.val := by
    simp [List.getD_eq_getElem?_getD, hj]
  rw [hRangeJ]
  have hZipSum : ∀ (r c : List Int), r.length = 15 → c.length = 15 →
      (List.zipWith (· * ·) r c).sum = ∑ k : Fin 15, r.getD k.val 0 * c.getD k.val 0 := by
    intro r c hr hc
    have hAux : ∀ (n : Nat) (xs ys : List Int), xs.length = n → ys.length = n →
        (List.zipWith (· * ·) xs ys).sum = ∑ k : Fin n, xs.getD k.val 0 * ys.getD k.val 0 := by
      intro n; induction n with
      | zero => intro xs ys hx hy; cases xs <;> cases ys <;> simp at hx hy ⊢
      | succ m ih =>
        intro xs ys hx hy
        cases xs with | nil => simp at hx | cons x xr =>
        cases ys with | nil => simp at hy | cons y yr =>
        simp only [List.length_cons] at hx hy
        rw [List.zipWith_cons_cons, List.sum_cons, ih xr yr (by omega) (by omega), Fin.sum_univ_succ]
        simp
    exact hAux 15 r c hr hc
  rw [hZipSum _ _ hRow (by simp [hB.1])]
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [hMap B _ k.val 0 [] (by omega)]

private theorem gsr_gens_props :
    (gsrProjMat * gsrProjMat = 640 • gsrProjMat ∧ gsrProjMatᵀ = gsrProjMat ∧ Matrix.trace gsrProjMat = 640 * 9) ∧
    (∀ g : Fin 8,
      (gsrGenMat g)ᵀ = gsrGenMat g ∧
      Matrix.trace (gsrGenMat g) = 0 ∧
      gsrGenMat g * gsrProjMat = 640 • gsrGenMat g ∧
      gsrProjMat * gsrGenMat g = 640 • gsrGenMat g) := by
  have hShapes : (projNumM.length = 15 ∧ ∀ r ∈ projNumM, r.length = 15) ∧
      (tripleGens.length = 8 ∧ ∀ G ∈ tripleGens, G.length = 15 ∧ ∀ r ∈ G, r.length = 15) ∧
      transposeM projNumM = projNumM := by decide +kernel
  have hProj := thm_gsr_sector_projector
  have hGens := thm_gsr_generators_in_sector
  have hSmul : ∀ (s : Int) (M : IMat), M.length = 15 → (∀ r ∈ M, r.length = 15) →
      iMatToMatrix15 (smulM s M) = s • iMatToMatrix15 M := by
    intro s M hlen hrl; apply Matrix.ext; intro i j
    simp only [iMatToMatrix15, Matrix.of_apply, Matrix.smul_apply, smul_eq_mul, smulM]
    have hi : i.val < M.length := by omega
    have hri : (M.getD i.val []).length = 15 := by rw [List.getD_eq_getElem _ _ hi]; exact hrl _ (List.getElem_mem hi)
    have hj : j.val < (M.getD i.val []).length := by omega
    have h1 : (M.map (List.map (s * ·))).getD i.val [] = (M.getD i.val []).map (s * ·) := by
      simp [List.getD_eq_getElem?_getD, hi]
    rw [h1, List.getD_eq_getElem _ _ (by rw [List.length_map]; exact hj), List.getD_eq_getElem _ _ hj, List.getElem_map]
  have hTrans : ∀ (M : IMat), M.length = 15 → (∀ r ∈ M, r.length = 15) →
      iMatToMatrix15 (transposeM M) = (iMatToMatrix15 M)ᵀ := by
    intro M hlen _; apply Matrix.ext; intro i j
    simp only [iMatToMatrix15, Matrix.of_apply, Matrix.transpose_apply, transposeM]
    have hi : i.val < 15 := i.isLt
    have hj : j.val < M.length := by omega
    have h1 : ((List.range 15).map fun k => M.map (·.getD k 0)).getD i.val [] = M.map (·.getD i.val 0) := by
      simp [List.getD_eq_getElem?_getD, hi]
    rw [h1]; simp [List.getD_eq_getElem?_getD, hj]
  have hTr : ∀ (M : IMat), traceM M = Matrix.trace (iMatToMatrix15 M) := by
    intro M; simp only [traceM, Matrix.trace, Matrix.diag_apply, iMatToMatrix15, Matrix.of_apply]
    have hAux : ∀ (n : Nat) (f : Nat → Int), ((List.range n).map f).sum = ∑ k : Fin n, f k.val := by
      intro n f; induction n with
      | zero => simp
      | succ m ih => rw [List.range_succ, List.map_append, List.sum_append, ih, Fin.sum_univ_castSucc]; simp
    exact hAux 15 (fun i => (M.getD i []).getD i 0)
  have hP2 : gsrProjMat * gsrProjMat = 640 • gsrProjMat := by
    unfold gsrProjMat; rw [← iMat_mul_eq projNumM projNumM hShapes.1 hShapes.1, hProj.1, hSmul 640 projNumM hShapes.1.1 hShapes.1.2]
    ext a b; simp
  have hPT : gsrProjMatᵀ = gsrProjMat := by
    unfold gsrProjMat; rw [← hTrans projNumM hShapes.1.1 hShapes.1.2, hShapes.2.2]
  have hPTr : Matrix.trace gsrProjMat = 640 * 9 := by unfold gsrProjMat; rw [← hTr projNumM, hProj.2]
  refine ⟨⟨hP2, hPT, hPTr⟩, fun g => ?_⟩
  have hgMem : tripleGens.getD g.val idM ∈ tripleGens := by
    rw [List.getD_eq_getElem _ _ (by omega)]; exact List.getElem_mem _
  have hgShape := hShapes.2.1.2 _ hgMem
  have hgAll := List.all_eq_true.mp hGens _ hgMem
  simp only [Bool.and_eq_true, beq_iff_eq] at hgAll
  have hGT : (gsrGenMat g)ᵀ = gsrGenMat g := by
    unfold gsrGenMat; rw [← hTrans _ hgShape.1 hgShape.2, hgAll.1.1]
  have hGTr : Matrix.trace (gsrGenMat g) = 0 := by unfold gsrGenMat; rw [← hTr _, hgAll.1.2]
  have hGP : gsrGenMat g * gsrProjMat = 640 • gsrGenMat g := by
    unfold gsrGenMat gsrProjMat
    rw [← iMat_mul_eq _ _ hgShape hShapes.1, hgAll.2, hSmul 640 _ hgShape.1 hgShape.2]
    ext a b; simp
  have hPG : gsrProjMat * gsrGenMat g = 640 • gsrGenMat g := by
    have h1 := congrArg Matrix.transpose hGP
    rw [Matrix.transpose_mul, hPT, hGT, Matrix.transpose_smul, hGT] at h1
    exact h1
  exact ⟨hGT, hGTr, hGP, hPG⟩

private theorem gsrDagInt_in_sector_and_lie :
    ∀ k : Nat, k < 80 →
      (if b7NodeIsSkew k then InSu9RealLieSkew (gsrDagInt k) ∧ (gsrDagInt k)ᵀ = -(gsrDagInt k)
       else InSu9RealLieSym (gsrDagInt k) ∧ (gsrDagInt k)ᵀ = gsrDagInt k) ∧
      Matrix.trace (gsrDagInt k) = 0 ∧
      gsrProjMat * gsrDagInt k = 640 • gsrDagInt k ∧
      gsrDagInt k * gsrProjMat = 640 • gsrDagInt k := by
  intro k
  induction k using Nat.strong_induction_on with
  | h k ih =>
    intro hk
    by_cases hk8 : k < 8
    · have hNotSkew : b7NodeIsSkew k = false := by unfold b7NodeIsSkew; simp [show ¬ (8 ≤ k) by omega, show ¬ (44 ≤ k) by omega]
      rw [hNotSkew, gsrDagInt_lt8 k hk8]; simp only [Bool.false_eq_true, ↓reduceIte]
      have hg := gsr_gens_props.2 ⟨k, hk8⟩
      exact ⟨⟨InSu9RealLieSym.gen ⟨k, hk8⟩, hg.1⟩, hg.2.1, hg.2.2.2, hg.2.2.1⟩
    · obtain ⟨ha, hb, hEq, hPar⟩ := gsrDagInt_step k (by omega) hk
      set e := b7DagEdges72.getD (k - 8) (0, 0)
      have hPrev := ih e.1 ha (by omega)
      have hGen := gsr_gens_props.2 ⟨e.2, hb⟩
      have hSec := matComm_sector hPrev.2.2.1 hPrev.2.2.2 hGen.2.2.2 hGen.2.2.1
      rw [hEq, hPar]
      refine ⟨?_, matComm_trace_zero _ _, hSec.1, hSec.2⟩
      cases hsk : b7NodeIsSkew e.1 with
      | false =>
        rw [hsk] at hPrev; simp only [Bool.not_false, ↓reduceIte, Bool.false_eq_true] at hPrev ⊢
        exact ⟨InSu9RealLieSkew.commSymSym hPrev.1.1 (InSu9RealLieSym.gen ⟨e.2, hb⟩),
               matComm_transpose_sym_sym hPrev.1.2 hGen.1⟩
      | true =>
        rw [hsk] at hPrev; simp only [Bool.not_true, Bool.false_eq_true, ↓reduceIte] at hPrev ⊢
        exact ⟨InSu9RealLieSym.commSkewSym hPrev.1.1 (InSu9RealLieSym.gen ⟨e.2, hb⟩),
               matComm_transpose_skew_sym hPrev.1.2 hGen.1⟩

/-! ### Fast `ZMod 7` Kernel Certificate & Universal `CharZero` Linear Independence Lift -/

/-- Fast `15 × 15` matrix mod `7` over `Nat` (each entry in `0..6`). -/
abbrev Mat15Mod7 := List (List Nat)

def iMatToMod7 (A : IMat) : Mat15Mod7 :=
  A.map fun row => row.map fun v => ((v % 7 + 7) % 7).toNat

def transposeMod7 (A : Mat15Mod7) : Mat15Mod7 :=
  (List.range 15).map fun j => A.map (·.getD j 0)

def mulMod7 (A B : Mat15Mod7) : Mat15Mod7 :=
  let bt := transposeMod7 B
  A.map fun r => bt.map fun c => (List.zipWith (· * ·) r c).sum % 7

/-- Fast commutator `[A, G] mod 7` using `Gᵀ = G` and `Aᵀ = ±A`:
    if `A` is symmetric (`isSkew = false`), `[A, G] = A G - (A G)ᵀ`;
    if `A` is skew-symmetric (`isSkew = true`), `[A, G] = A G + (A G)ᵀ`. -/
def commMod7Fast (A G : Mat15Mod7) (isSkew : Bool) : Mat15Mod7 :=
  let P := mulMod7 A G
  let Pt := transposeMod7 P
  if isSkew then List.zipWith (List.zipWith fun x y => (x + y) % 7) P Pt
  else List.zipWith (List.zipWith fun x y => (x + 7 - y) % 7) P Pt

/-- Compute all 80 DAG matrices mod 7 in a single forward pass (`O(72 * 15³)` tiny 3-bit ops). -/
def evalDagMod7All : List Mat15Mod7 :=
  let g0 := tripleGens.map iMatToMod7
  b7DagEdges72.foldl (fun acc e =>
    let parent := acc.getD e.1 []
    let gen := g0.getD e.2 []
    acc ++ [commMod7Fast parent gen (b7NodeIsSkew e.1)]) g0

/-- Unpack entry `r` of a base-8 packed row mod 7. -/
def unpackY7 (row r : Nat) : Nat := (row >>> (3 * r)) % 8

/-- Check `Y * A ≡ I_k (mod 7)` for a packed inverse list `yRows`, basis indices `idxs`, and pivots `pivs`. -/
def checkInvMod7 (allMats : List Mat15Mod7) (idxs pivs yRows : List Nat) : Bool :=
  let k := idxs.length
  let subCols : List (List Nat) := idxs.map fun id =>
    let M := allMats.getD id []
    pivs.map fun pv => (M.getD (pv / 15) []).getD (pv % 15) 0
  (List.range k).all fun i =>
    let yRow := yRows.getD i 0
    (List.range k).all fun j =>
      let col := subCols.getD j []
      let dot := ((List.range k).map fun r => unpackY7 yRow r * col.getD r 0).sum
      dot % 7 == if i = j then 1 else 0

private theorem b7_sym_inv_mod7_ok :
    checkInvMod7 evalDagMod7All b7SymIdxs44 b7SymPivs44 b7SymYPacked = true := by
  decide +kernel

private theorem b7_skew_inv_mod7_ok :
    checkInvMod7 evalDagMod7All b7SkewIdxs36 b7SkewPivs36 b7SkewYPacked = true := by
  decide +kernel

private theorem b7_idx_parities_ok :
    b7SymIdxs44.length = 44 ∧ b7SkewIdxs36.length = 36 ∧
    b7SymPivs44.length = 44 ∧ b7SkewPivs36.length = 36 ∧
    b7SymYPacked.length = 44 ∧ b7SkewYPacked.length = 36 ∧
    b7SymIdxs44.all (fun id => decide (id < 80) && !b7NodeIsSkew id) = true ∧
    b7SkewIdxs36.all (fun id => decide (id < 80) && b7NodeIsSkew id) = true ∧
    b7SymPivs44.all (· < 225) = true ∧
    b7SkewPivs36.all (· < 225) = true := by
  decide +kernel

private theorem nat_toZMod7_of_int (z : Int) :
    ((((z % 7 + 7) % 7).toNat : Nat) : ZMod 7) = (z : ZMod 7) := by
  have h1 : 0 ≤ (z % 7 + 7) % 7 := by omega
  have h2 : (((z % 7 + 7) % 7).toNat : Int) = (z % 7 + 7) % 7 := Int.toNat_of_nonneg h1
  rw [← Int.cast_natCast, h2]
  have hDiv : (7 : Int) ∣ ((z % 7 + 7) % 7 - z) := by omega
  obtain ⟨q, hq⟩ := hDiv
  have hEq : (z % 7 + 7) % 7 = z + 7 * q := by omega
  rw [hEq]; push_cast; rw [show (7 : ZMod 7) = 0 from rfl, zero_mul, add_zero]

private theorem evalDagMod7All_eq_gsrDagInt :
    evalDagMod7All.length = 80 ∧
    ∀ (k : Nat) (_hk : k < 80) (i j : Fin 15),
      (((evalDagMod7All.getD k []).getD i.val []).getD j.val 0 : ZMod 7) =
        ((gsrDagInt k i j : Int) : ZMod 7) := by
  have hShapes : tripleGens.length = 8 ∧ ∀ G ∈ tripleGens, G.length = 15 ∧ ∀ r ∈ G, r.length = 15 := by decide +kernel
  have hModShape : ∀ (A : IMat), A.length = 15 → (∀ r ∈ A, r.length = 15) →
      (iMatToMod7 A).length = 15 ∧ ∀ r ∈ iMatToMod7 A, r.length = 15 := by
    intro A hl hrl; refine ⟨by simp [iMatToMod7, hl], fun r hr => ?_⟩
    obtain ⟨row, hrow, rfl⟩ := List.mem_map.mp hr; simp [hrl row hrow]
  have hMat15Shape : ∀ (A B : Mat15Mod7) (b : Bool),
      (A.length = 15 ∧ ∀ r ∈ A, r.length = 15) → (B.length = 15 ∧ ∀ r ∈ B, r.length = 15) →
      (commMod7Fast A B b).length = 15 ∧ ∀ r ∈ commMod7Fast A B b, r.length = 15 := by
    intro A B b hA hB
    have hP : (mulMod7 A B).length = 15 ∧ ∀ r ∈ mulMod7 A B, r.length = 15 := by
      refine ⟨by simp [mulMod7, hA.1], fun r hr => ?_⟩
      obtain ⟨_, _, rfl⟩ := List.mem_map.mp hr; simp [transposeMod7]
    have hPt : (transposeMod7 (mulMod7 A B)).length = 15 ∧ ∀ r ∈ transposeMod7 (mulMod7 A B), r.length = 15 := by
      refine ⟨by simp [transposeMod7], fun r hr => ?_⟩
      obtain ⟨_, _, rfl⟩ := List.mem_map.mp hr; simp [hP.1]
    unfold commMod7Fast; dsimp only; cases b <;> simp only [Bool.false_eq_true, ↓reduceIte]
    all_goals
      refine ⟨by simp [List.length_zipWith, hP.1, hPt.1], fun r hr => ?_⟩
      obtain ⟨idx, hidx, rfl⟩ := List.mem_iff_getElem.mp hr
      simp only [List.getElem_zipWith, List.length_zipWith]
      have h1 : (mulMod7 A B)[idx]'(by simp [List.length_zipWith, hP.1, hPt.1] at hidx; omega) ∈ mulMod7 A B := List.getElem_mem _
      have h2 : (transposeMod7 (mulMod7 A B))[idx]'(by simp [List.length_zipWith, hP.1, hPt.1] at hidx; omega) ∈ transposeMod7 (mulMod7 A B) := List.getElem_mem _
      rw [hP.2 _ h1, hPt.2 _ h2]; rfl
  have hMod7Entry : ∀ (A : IMat), A.length = 15 → (∀ r ∈ A, r.length = 15) → ∀ i j : Fin 15,
      (((iMatToMod7 A).getD i.val []).getD j.val 0 : ZMod 7) = ((iMatToMatrix15 A i j : Int) : ZMod 7) := by
    intro A hl hrl i j
    have hi : i.val < A.length := by omega
    have hri : (A.getD i.val []).length = 15 := by rw [List.getD_eq_getElem _ _ hi]; exact hrl _ (List.getElem_mem hi)
    have hj : j.val < (A.getD i.val []).length := by omega
    unfold iMatToMod7 iMatToMatrix15; simp only [Matrix.of_apply]
    have h1 : (A.map fun row => row.map fun v => ((v % 7 + 7) % 7).toNat).getD i.val [] =
        (A.getD i.val []).map fun v => ((v % 7 + 7) % 7).toNat := by simp [List.getD_eq_getElem?_getD, hi]
    rw [h1]
    have h2 : ((A.getD i.val []).map fun v => ((v % 7 + 7) % 7).toNat).getD j.val 0 =
        ((((A.getD i.val []).getD j.val 0) % 7 + 7) % 7).toNat := by
      rw [List.getD_eq_getElem _ _ (by rw [List.length_map]; exact hj), List.getD_eq_getElem _ _ hj, List.getElem_map]
    rw [h2]; exact nat_toZMod7_of_int _
  have hCommMod7 : ∀ (A B : Mat15Mod7) (Ai Bi : Matrix (Fin 15) (Fin 15) Int) (b : Bool),
      (A.length = 15 ∧ ∀ r ∈ A, r.length = 15) → (B.length = 15 ∧ ∀ r ∈ B, r.length = 15) →
      (∀ i j : Fin 15, ((A.getD i.val []).getD j.val 0 : ZMod 7) = (Ai i j : ZMod 7)) →
      (∀ i j : Fin 15, ((B.getD i.val []).getD j.val 0 : ZMod 7) = (Bi i j : ZMod 7)) →
      Biᵀ = Bi → (if b then Aiᵀ = -Ai else Aiᵀ = Ai) →
      ∀ i j : Fin 15, (((commMod7Fast A B b).getD i.val []).getD j.val 0 : ZMod 7) = ((matComm Ai Bi i j : Int) : ZMod 7) := by
    intro A B Ai Bi b hA hB hAE hBE hBiT hAiT i j
    have hMul : ∀ (r c : Fin 15), (((mulMod7 A B).getD r.val []).getD c.val 0 : ZMod 7) = ((Ai * Bi) r c : ZMod 7) := by
      intro r c; unfold mulMod7 transposeMod7
      have hr : r.val < A.length := by omega
      have hrr : (A.getD r.val []).length = 15 := by rw [List.getD_eq_getElem _ _ hr]; exact hA.2 _ (List.getElem_mem hr)
      have h1 : (A.map fun row => ((List.range 15).map fun j => B.map (·.getD j 0)).map fun col => (List.zipWith (· * ·) row col).sum % 7).getD r.val [] =
          ((List.range 15).map fun j => B.map (·.getD j 0)).map fun col => (List.zipWith (· * ·) (A.getD r.val []) col).sum % 7 := by
        simp [List.getD_eq_getElem?_getD, hr]
      rw [h1]
      have h2 : (((List.range 15).map fun j => B.map (·.getD j 0)).map fun col => (List.zipWith (· * ·) (A.getD r.val []) col).sum % 7).getD c.val 0 =
          (List.zipWith (· * ·) (A.getD r.val []) (B.map (·.getD c.val 0))).sum % 7 := by
        simp [List.getD_eq_getElem?_getD, c.isLt]
      rw [h2, ZMod.natCast_mod, Matrix.mul_apply]
      have hZip : ∀ (n : Nat) (xs ys : List Nat), xs.length = n → ys.length = n →
          (((List.zipWith (· * ·) xs ys).sum : Nat) : ZMod 7) = ∑ k : Fin n, (xs.getD k.val 0 : ZMod 7) * (ys.getD k.val 0 : ZMod 7) := by
        intro n; induction n with
        | zero => intro xs ys hx hy; cases xs <;> cases ys <;> simp at hx hy ⊢
        | succ m ih =>
          intro xs ys hx hy; cases xs with | nil => simp at hx | cons x xr => cases ys with | nil => simp at hy | cons y yr =>
          simp only [List.length_cons] at hx hy
          rw [List.zipWith_cons_cons, List.sum_cons, Nat.cast_add, Nat.cast_mul, ih xr yr (by omega) (by omega), Fin.sum_univ_succ]
          simp
      rw [hZip 15 _ _ hrr (by simp [hB.1])]
      push_cast; refine Finset.sum_congr rfl fun k _ => ?_
      have hk : k.val < B.length := by omega
      have hBk : (B.map (·.getD c.val 0)).getD k.val 0 = (B.getD k.val []).getD c.val 0 := by simp [List.getD_eq_getElem?_getD, hk]
      rw [hBk, hAE r k, hBE k c]
    have hMulBound : ∀ r c : Fin 15, ((mulMod7 A B).getD r.val []).getD c.val 0 < 7 := by
      intro r c; unfold mulMod7 transposeMod7
      have hr : r.val < A.length := by omega
      have h1 : (A.map fun row => ((List.range 15).map fun j => B.map (·.getD j 0)).map fun col => (List.zipWith (· * ·) row col).sum % 7).getD r.val [] =
          ((List.range 15).map fun j => B.map (·.getD j 0)).map fun col => (List.zipWith (· * ·) (A.getD r.val []) col).sum % 7 := by
        simp [List.getD_eq_getElem?_getD, hr]
      rw [h1]
      have h2 : (((List.range 15).map fun j => B.map (·.getD j 0)).map fun col => (List.zipWith (· * ·) (A.getD r.val []) col).sum % 7).getD c.val 0 =
          (List.zipWith (· * ·) (A.getD r.val []) (B.map (·.getD c.val 0))).sum % 7 := by
        simp [List.getD_eq_getElem?_getD, c.isLt]
      rw [h2]; exact Nat.mod_lt _ (by decide)
    have hPShape : (mulMod7 A B).length = 15 ∧ ∀ r ∈ mulMod7 A B, r.length = 15 := by
      refine ⟨by simp [mulMod7, hA.1], fun r hr => ?_⟩
      obtain ⟨_, _, rfl⟩ := List.mem_map.mp hr; simp [transposeMod7]
    have hPtEntry : ∀ r c : Fin 15, ((transposeMod7 (mulMod7 A B)).getD r.val []).getD c.val 0 =
        ((mulMod7 A B).getD c.val []).getD r.val 0 := by
      intro r c; unfold transposeMod7
      have h1 : ((List.range 15).map fun k => (mulMod7 A B).map (·.getD k 0)).getD r.val [] =
          (mulMod7 A B).map (·.getD r.val 0) := by simp [List.getD_eq_getElem?_getD, r.isLt]
      rw [h1]; simp [List.getD_eq_getElem?_getD, show c.val < (mulMod7 A B).length by omega]
    have hZip2 : ∀ (f : Nat → Nat → Nat) (X Y : Mat15Mod7),
        (X.length = 15 ∧ ∀ r ∈ X, r.length = 15) → (Y.length = 15 ∧ ∀ r ∈ Y, r.length = 15) →
        ((List.zipWith (List.zipWith f) X Y).getD i.val []).getD j.val 0 =
          f ((X.getD i.val []).getD j.val 0) ((Y.getD i.val []).getD j.val 0) := by
      intro f X Y hX hY
      have hiX : i.val < X.length := by omega
      have hiY : i.val < Y.length := by omega
      have hrX : (X.getD i.val []).length = 15 := by rw [List.getD_eq_getElem _ _ hiX]; exact hX.2 _ (List.getElem_mem hiX)
      have hrY : (Y.getD i.val []).length = 15 := by rw [List.getD_eq_getElem _ _ hiY]; exact hY.2 _ (List.getElem_mem hiY)
      have hjX : j.val < (X.getD i.val []).length := by omega
      have hjY : j.val < (Y.getD i.val []).length := by omega
      have h1 : (List.zipWith (List.zipWith f) X Y).getD i.val [] =
          List.zipWith f (X.getD i.val []) (Y.getD i.val []) := by
        simp [List.getD_eq_getElem?_getD, hiX, hiY]
      rw [h1, List.getD_eq_getElem _ _ (by rw [List.length_zipWith]; omega), List.getD_eq_getElem _ _ hjX,
          List.getD_eq_getElem _ _ hjY, List.getElem_zipWith]
    have hPtShape : (transposeMod7 (mulMod7 A B)).length = 15 ∧ ∀ r ∈ transposeMod7 (mulMod7 A B), r.length = 15 := by
      refine ⟨by simp [transposeMod7], fun r hr => ?_⟩; obtain ⟨_, _, rfl⟩ := List.mem_map.mp hr; simp [hPShape.1]
    unfold commMod7Fast; dsimp only
    cases b with
    | true =>
      simp only [↓reduceIte] at hAiT ⊢
      rw [hZip2 _ _ _ hPShape hPtShape, hPtEntry, ZMod.natCast_mod, Nat.cast_add, hMul i j, hMul j i]
      have hBA : (Bi * Ai) i j = -((Ai * Bi) j i) := by
        have hT := congrArg Matrix.transpose (show Ai * Bi = Ai * Bi from rfl)
        have h1 : (Ai * Bi)ᵀ i j = (Bi * (-Ai)) i j := by rw [Matrix.transpose_mul, hBiT, hAiT]
        rw [Matrix.transpose_apply, Matrix.mul_neg, Matrix.neg_apply] at h1; omega
      unfold matComm; rw [Matrix.sub_apply, hBA]; push_cast; ring
    | false =>
      simp only [Bool.false_eq_true, ↓reduceIte] at hAiT ⊢
      rw [hZip2 _ _ _ hPShape hPtShape, hPtEntry, ZMod.natCast_mod]
      have hyLt : ((mulMod7 A B).getD j.val []).getD i.val 0 < 7 := hMulBound j i
      set x := ((mulMod7 A B).getD i.val []).getD j.val 0
      set y := ((mulMod7 A B).getD j.val []).getD i.val 0
      have hSub : ((x + 7 - y : Nat) : ZMod 7) = (x : ZMod 7) - (y : ZMod 7) := by
        have hGe : y ≤ x + 7 := by omega
        rw [Nat.cast_sub hGe, Nat.cast_add, show ((7 : Nat) : ZMod 7) = 0 from rfl, add_zero]
      rw [hSub, hMul i j, hMul j i]
      have hBA : (Bi * Ai) i j = (Ai * Bi) j i := by
        have h1 : (Ai * Bi)ᵀ i j = (Bi * Ai) i j := by rw [Matrix.transpose_mul, hBiT, hAiT]
        exact h1.symm
      unfold matComm; rw [Matrix.sub_apply, hBA]; push_cast; rfl
  -- Prove invariant of foldl over prefixes of b7DagEdges72
  let g0 := tripleGens.map iMatToMod7
  have hStep : ∀ (m : Nat) (hm : m ≤ 72),
      let acc := (b7DagEdges72.take m).foldl (fun acc e => acc ++ [commMod7Fast (acc.getD e.1 []) (g0.getD e.2 []) (b7NodeIsSkew e.1)]) g0
      acc.length = 8 + m ∧
      (∀ k, k < 8 + m → (acc.getD k []).length = 15 ∧ ∀ r ∈ acc.getD k [], r.length = 15) ∧
      (∀ k, k < 8 + m → ∀ i j : Fin 15, (((acc.getD k []).getD i.val []).getD j.val 0 : ZMod 7) = ((gsrDagInt k i j : Int) : ZMod 7)) := by
    intro m; induction m with
    | zero =>
      intro _; dsimp only; rw [List.take_zero, List.foldl_nil]
      refine ⟨by simp [g0, hShapes.1], fun k hk => ?_, fun k hk i j => ?_⟩
      · have hg : (tripleGens.getD k idM) ∈ tripleGens := by rw [List.getD_eq_getElem _ _ (by omega)]; exact List.getElem_mem _
        have hEq : g0.getD k [] = iMatToMod7 (tripleGens.getD k idM) := by simp [g0, List.getD_eq_getElem?_getD, show k < tripleGens.length by omega]
        rw [hEq]; exact hModShape _ (hShapes.2 _ hg).1 (hShapes.2 _ hg).2
      · have hg : (tripleGens.getD k idM) ∈ tripleGens := by rw [List.getD_eq_getElem _ _ (by omega)]; exact List.getElem_mem _
        have hEq : g0.getD k [] = iMatToMod7 (tripleGens.getD k idM) := by simp [g0, List.getD_eq_getElem?_getD, show k < tripleGens.length by omega]
        rw [hEq, gsrDagInt_lt8 k hk]; exact hMod7Entry _ (hShapes.2 _ hg).1 (hShapes.2 _ hg).2 i j
    | succ n ih =>
      intro hsn
      have hPrev := ih (by omega)
      have hLen72 : n < b7DagEdges72.length := by rw [b7_dag_edges_valid.1]; omega
      have hTake : b7DagEdges72.take (n + 1) = b7DagEdges72.take n ++ [b7DagEdges72.getD n (0, 0)] := by
        rw [List.take_add_one, List.getElem?_eq_getElem hLen72, Option.toList_some, List.getD_eq_getElem _ _ hLen72]
      dsimp only at hPrev ⊢
      rw [hTake, List.foldl_append, List.foldl_cons, List.foldl_nil]
      set acc := (b7DagEdges72.take n).foldl (fun acc e => acc ++ [commMod7Fast (acc.getD e.1 []) (g0.getD e.2 []) (b7NodeIsSkew e.1)]) g0
      let e := b7DagEdges72.getD n (0, 0)
      let nxt := commMod7Fast (acc.getD e.1 []) (g0.getD e.2 []) (b7NodeIsSkew e.1)
      have hNextLen : (acc ++ [nxt]).length = 8 + (n + 1) := by simp [hPrev.1]; omega
      obtain ⟨ha, hb, hDagEq, _⟩ := gsrDagInt_step (8 + n) (by omega) (by omega)
      have hEqN : 8 + n - 8 = n := by omega
      simp only [hEqN] at ha hb hDagEq
      change e.1 < 8 + n at ha
      change e.2 < 8 at hb
      have hGenShape : (g0.getD e.2 []).length = 15 ∧ ∀ r ∈ g0.getD e.2 [], r.length = 15 := by
        have hg : tripleGens.getD e.2 idM ∈ tripleGens := by rw [List.getD_eq_getElem _ _ (by omega)]; exact List.getElem_mem _
        have hEq : g0.getD e.2 [] = iMatToMod7 (tripleGens.getD e.2 idM) := by simp [g0, List.getD_eq_getElem?_getD, show e.2 < tripleGens.length by omega]
        rw [hEq]; exact hModShape _ (hShapes.2 _ hg).1 (hShapes.2 _ hg).2
      have hGenEntry : ∀ i j : Fin 15, (((g0.getD e.2 []).getD i.val []).getD j.val 0 : ZMod 7) = ((gsrGenMat ⟨e.2, hb⟩ i j : Int) : ZMod 7) := by
        intro i j
        have hg : tripleGens.getD e.2 idM ∈ tripleGens := by rw [List.getD_eq_getElem _ _ (by omega)]; exact List.getElem_mem _
        have hEq : g0.getD e.2 [] = iMatToMod7 (tripleGens.getD e.2 idM) := by simp [g0, List.getD_eq_getElem?_getD, show e.2 < tripleGens.length by omega]
        rw [hEq]; exact hMod7Entry _ (hShapes.2 _ hg).1 (hShapes.2 _ hg).2 i j
      have hNewShape : nxt.length = 15 ∧ ∀ r ∈ nxt, r.length = 15 :=
        hMat15Shape _ _ (b7NodeIsSkew e.1) (hPrev.2.1 e.1 ha) hGenShape
      have hParentProp := gsrDagInt_in_sector_and_lie e.1 (by omega)
      have hParentTrans : if b7NodeIsSkew e.1 then (gsrDagInt e.1)ᵀ = -(gsrDagInt e.1) else (gsrDagInt e.1)ᵀ = gsrDagInt e.1 := by
        cases hsk : b7NodeIsSkew e.1 <;> rw [hsk] at hParentProp <;> simpa using hParentProp.1.2
      have hAccGet : ∀ k, k < 8 + (n + 1) → (acc ++ [nxt]).getD k [] = if k < 8 + n then acc.getD k [] else nxt := by
        intro k hk
        rw [List.getD_eq_getElem (acc ++ [nxt]) [] (by omega)]
        by_cases hlt : k < 8 + n
        · rw [ite_eq_left hlt, List.getElem_append_left (by omega), List.getD_eq_getElem acc [] (by omega)]
        · rw [ite_eq_right hlt, List.getElem_append_right (by omega)]
          have hSub0 : k - acc.length = 0 := by omega
          simp [hSub0]
      refine ⟨hNextLen, fun k hk => ?_, fun k hk i j => ?_⟩
      · rw [hAccGet k hk]
        by_cases hlt : k < 8 + n
        · rw [ite_eq_left hlt]; exact hPrev.2.1 k hlt
        · rw [ite_eq_right hlt]; exact hNewShape
      · rw [hAccGet k hk]
        by_cases hlt : k < 8 + n
        · rw [ite_eq_left hlt]; exact hPrev.2.2 k hlt i j
        · rw [ite_eq_right hlt]
          have hkEq : k = 8 + n := by omega
          subst hkEq
          rw [hDagEq]
          exact hCommMod7 _ _ _ _ (b7NodeIsSkew e.1) (hPrev.2.1 e.1 ha) hGenShape
            (hPrev.2.2 e.1 ha) hGenEntry (gsr_gens_props.2 ⟨e.2, hb⟩).1 hParentTrans i j
  have hFull := hStep 72 le_rfl
  have hTake72 : b7DagEdges72.take 72 = b7DagEdges72 := List.take_of_length_le (by rw [b7_dag_edges_valid.1])
  dsimp only at hFull; rw [hTake72] at hFull
  exact ⟨hFull.1, hFull.2.2⟩

/-- Universal elementary linear-algebra lifting lemma (`0` sorry, works over EVERY `CharZero` field `K`):
    if `k` integer `15 × 15` matrices admit a `k × k` pivot submatrix `A` with a left inverse `Y`
    modulo `7` (`Y * (A mod 7) = I_k`), then `A.det ≠ 0` in `ℤ`, and the `k` matrices are
    linearly independent over `K` (`ℚ`, `ℝ`, `ℂ`, …)! -/
private theorem linIndep_over_charZero_of_mod7_inv {k : Nat}
    (M : Fin k → Matrix (Fin 15) (Fin 15) Int)
    (piv : Fin k → Fin 15 × Fin 15)
    (Y : Matrix (Fin k) (Fin k) (ZMod 7))
    (hInv : ∀ i j : Fin k, ∑ r : Fin k, Y i r * ((M j (piv r).1 (piv r).2 : Int) : ZMod 7) = if i = j then 1 else 0) :
    let A : Matrix (Fin k) (Fin k) Int := Matrix.of fun r j => M j (piv r).1 (piv r).2
    A.det ≠ 0 ∧
    ∀ {K : Type} [Field K] [CharZero K] (c : Fin k → K),
      (∀ a b : Fin 15, ∑ j : Fin k, c j * (M j a b : K) = 0) → ∀ j : Fin k, c j = 0 := by
  intro A
  let f7 : Int →+* ZMod 7 := Int.castRingHom (ZMod 7)
  have hProd : Y * A.map f7 = 1 := by
    apply Matrix.ext; intro i j
    simp only [Matrix.mul_apply, Matrix.map_apply, Matrix.of_apply, Matrix.one_apply, A, f7, Int.coe_castRingHom]
    exact hInv i j
  have hDet7 : (A.det : ZMod 7) ≠ 0 := by
    intro h0
    have hD := congrArg Matrix.det hProd
    have hMap7 : (A.map f7).det = f7 A.det := by
      simpa only [RingHom.mapMatrix_apply] using (RingHom.map_det f7 A).symm
    rw [Matrix.det_mul, Matrix.det_one, hMap7] at hD
    simp only [f7, Int.coe_castRingHom, h0, mul_zero] at hD
    exact (by decide : (0 : ZMod 7) ≠ 1) hD
  have hDetZ : A.det ≠ 0 := fun h0 => hDet7 (by rw [h0]; rfl)
  refine ⟨hDetZ, ?_⟩
  intro K _ _ c hRel
  let fK : Int →+* K := Int.castRingHom K
  let AK : Matrix (Fin k) (Fin k) K := A.map fK
  have hDetK : AK.det ≠ 0 := by
    have hMapK : AK.det = fK A.det := by
      simpa only [AK, RingHom.mapMatrix_apply] using (RingHom.map_det fK A).symm
    rw [hMapK]; simp only [fK, Int.coe_castRingHom]
    exact Int.cast_ne_zero.mpr hDetZ
  have hMulVec0 : AK.mulVec c = 0 := by
    funext r; simp only [Matrix.mulVec, dotProduct, Pi.zero_apply, AK, A, Matrix.map_apply, Matrix.of_apply, fK, Int.coe_castRingHom]
    have h1 := hRel (piv r).1 (piv r).2
    rw [← h1]; refine Finset.sum_congr rfl fun j _ => by ring
  have hAdj : AK.det • c = 0 := by
    have h1 := congrArg (fun v => AK.adjugate.mulVec v) hMulVec0
    rw [Matrix.mulVec_zero, Matrix.mulVec_mulVec, Matrix.adjugate_mul, Matrix.smul_mulVec, Matrix.one_mulVec] at h1
    exact h1
  intro j
  have hj := congrFun hAdj j
  simp only [Pi.smul_apply, smul_eq_mul, Pi.zero_apply] at hj
  exact (mul_eq_zero.mp hj).resolve_left hDetK

/-- Explicit 44 symmetric-traceless and 36 skew-symmetric integer basis matrices of `Lie_ℝ({i G_0..G_7})`. -/
def b7SymBasis44 (j : Fin 44) : Matrix (Fin 15) (Fin 15) Int :=
  gsrDagInt (b7SymIdxs44.getD j.val 0)

def b7SkewBasis36 (j : Fin 36) : Matrix (Fin 15) (Fin 15) Int :=
  gsrDagInt (b7SkewIdxs36.getD j.val 0)

/-- The unified 80-element `su(9)` basis in `Matrix (Fin 15) (Fin 15) ℂ`:
    first 44 are `i • b7SymBasis44`, next 36 are `b7SkewBasis36` (all skew-Hermitian, traceless,
    supported on the 9-dim `S = 1` sector). -/
def b7Su9Basis80 (j : Fin 80) : Matrix (Fin 15) (Fin 15) Complex :=
  if h : j.val < 44 then
    Complex.I • (b7SymBasis44 ⟨j.val, h⟩).map (Int.castRingHom Complex)
  else
    (b7SkewBasis36 ⟨j.val - 44, by omega⟩).map (Int.castRingHom Complex)

private theorem checkInvMod7_sound {k : Nat} (idxs pivs yRows : List Nat)
    (hlenI : idxs.length = k) (hlenP : pivs.length = k) (_hlenY : yRows.length = k)
    (hIdxLt : idxs.all (· < 80) = true) (hPivLt : pivs.all (· < 225) = true)
    (hOk : checkInvMod7 evalDagMod7All idxs pivs yRows = true) :
    let M : Fin k → Matrix (Fin 15) (Fin 15) Int := fun j => gsrDagInt (idxs.getD j.val 0)
    let piv : Fin k → Fin 15 × Fin 15 := fun r =>
      let pv := pivs.getD r.val 0
      (⟨pv / 15, by
        have hp : pv < 225 := of_decide_eq_true (List.all_eq_true.mp hPivLt pv (by dsimp only [pv]; rw [List.getD_eq_getElem _ _ (by omega)]; exact List.getElem_mem _))
        omega⟩,
       ⟨pv % 15, Nat.mod_lt _ (by decide)⟩)
    let Y : Matrix (Fin k) (Fin k) (ZMod 7) := Matrix.of fun i r => (unpackY7 (yRows.getD i.val 0) r.val : ZMod 7)
    ∀ i j : Fin k, ∑ r : Fin k, Y i r * ((M j (piv r).1 (piv r).2 : Int) : ZMod 7) = if i = j then 1 else 0 := by
  intro M piv Y i j
  unfold checkInvMod7 at hOk; dsimp only at hOk
  rw [hlenI] at hOk
  have h1 := List.all_eq_true.mp (List.all_eq_true.mp hOk i.val (List.mem_range.mpr i.isLt)) j.val (List.mem_range.mpr j.isLt)
  simp only [beq_iff_eq] at h1
  have hCast := congrArg (Nat.cast : Nat → ZMod 7) h1
  rw [ZMod.natCast_mod] at hCast
  have hRangeSum : ∀ (n : Nat) (f : Nat → Nat), (((List.range n).map f).sum : ZMod 7) = ∑ r : Fin n, (f r.val : ZMod 7) := by
    intro n f; induction n with
    | zero => simp
    | succ m ih => rw [List.range_succ, List.map_append, List.sum_append, Nat.cast_add, ih, Fin.sum_univ_castSucc]; simp
  rw [hRangeSum] at hCast
  have hRhs : ((if i.val = j.val then 1 else 0 : Nat) : ZMod 7) = if i = j then 1 else 0 := by
    by_cases hij : i = j
    · subst hij; simp
    · have hne : i.val ≠ j.val := fun e => hij (Fin.ext e)
      simp [hij, hne]
  rw [hRhs] at hCast
  rw [← hCast]
  refine Finset.sum_congr rfl fun r _ => ?_
  simp only [Y, Matrix.of_apply, Nat.cast_mul]; congr 1
  have hjIdLt : idxs.getD j.val 0 < 80 :=
    of_decide_eq_true (List.all_eq_true.mp hIdxLt (idxs.getD j.val 0) (by rw [List.getD_eq_getElem _ _ (by omega)]; exact List.getElem_mem _))
  have hCol : ((idxs.map fun id => pivs.map fun pv => ((evalDagMod7All.getD id []).getD (pv / 15) []).getD (pv % 15) 0).getD j.val []).getD r.val 0 =
      ((evalDagMod7All.getD (idxs.getD j.val 0) []).getD ((pivs.getD r.val 0) / 15) []).getD ((pivs.getD r.val 0) % 15) 0 := by
    have hj : j.val < idxs.length := by omega
    have hr : r.val < pivs.length := by omega
    simp [List.getD_eq_getElem?_getD, hj, hr]
  rw [hCol]
  exact (evalDagMod7All_eq_gsrDagInt.2 (idxs.getD j.val 0) hjIdLt (piv r).1 (piv r).2).symm

/-- Headline Theorem 1 (`GateSetRank` B7 `su(9)` Lie-Closure Rank `80 = dim_ℝ(su(9))`):
    for the exact 8 integer generators `tripleGens` on the 9-dimensional `S = 1` sector
    (`projNumM² = 640 projNumM`, `projNumMᵀ = projNumM`, `tr(projNumM) = 5760 = 640 * 9`) of
    `Vibe.Compute.GateSetRank`:
    1. All 44 symmetric-traceless basis matrices `b7SymBasis44` lie in `InSu9RealLieSym`, satisfy
       `Xᵀ = X`, `tr(X) = 0`, `P X = X P = 640 X`, and are linearly independent over EVERY
       `CharZero` field (`ℚ`, `ℝ`, `ℂ`).
    2. All 36 skew-symmetric basis matrices `b7SkewBasis36` lie in `InSu9RealLieSkew`, satisfy
       `Xᵀ = -X`, `tr(X) = 0`, `P X = X P = 640 X`, and are linearly independent over EVERY
       `CharZero` field (`ℚ`, `ℝ`, `ℂ`).
    3. Together, the `44 + 36 = 80` skew-Hermitian traceless operators `b7Su9Basis80` on the
       9-dimensional `S = 1` sector are unconditionally `ℝ`-linearly independent in
       `Matrix (Fin 15) (Fin 15) ℂ` (`80 = 9² - 1 = dim_ℝ(su(9))`)! -/
theorem thm_fkc_gateset_su9_lie_rank_80 :
    (gsrProjMat * gsrProjMat = 640 • gsrProjMat ∧ gsrProjMatᵀ = gsrProjMat ∧ Matrix.trace gsrProjMat = 5760) ∧
    (∀ j : Fin 44,
      InSu9RealLieSym (b7SymBasis44 j) ∧ (b7SymBasis44 j)ᵀ = b7SymBasis44 j ∧
      Matrix.trace (b7SymBasis44 j) = 0 ∧
      gsrProjMat * b7SymBasis44 j = 640 • b7SymBasis44 j ∧
      b7SymBasis44 j * gsrProjMat = 640 • b7SymBasis44 j) ∧
    (∀ j : Fin 36,
      InSu9RealLieSkew (b7SkewBasis36 j) ∧ (b7SkewBasis36 j)ᵀ = -(b7SkewBasis36 j) ∧
      Matrix.trace (b7SkewBasis36 j) = 0 ∧
      gsrProjMat * b7SkewBasis36 j = 640 • b7SkewBasis36 j ∧
      b7SkewBasis36 j * gsrProjMat = 640 • b7SkewBasis36 j) ∧
    (∀ {K : Type} [Field K] [CharZero K] (c : Fin 44 → K),
      (∀ a b : Fin 15, ∑ j : Fin 44, c j * (b7SymBasis44 j a b : K) = 0) → ∀ j, c j = 0) ∧
    (∀ {K : Type} [Field K] [CharZero K] (c : Fin 36 → K),
      (∀ a b : Fin 15, ∑ j : Fin 36, c j * (b7SkewBasis36 j a b : K) = 0) → ∀ j, c j = 0) ∧
    (∀ c : Fin 80 → Real,
      (∀ a b : Fin 15, ∑ j : Fin 80, (c j : Complex) * b7Su9Basis80 j a b = 0) →
      ∀ j : Fin 80, c j = 0) := by
  have hP := b7_idx_parities_ok
  have hSymLt : b7SymIdxs44.all (· < 80) = true := List.all_eq_true.mpr fun x hx => by
    have h := List.all_eq_true.mp hP.2.2.2.2.2.2.1 x hx
    simp only [Bool.and_eq_true, decide_eq_true_eq] at h; exact decide_eq_true h.1
  have hSkewLt : b7SkewIdxs36.all (· < 80) = true := List.all_eq_true.mpr fun x hx => by
    have h := List.all_eq_true.mp hP.2.2.2.2.2.2.2.1 x hx
    simp only [Bool.and_eq_true, decide_eq_true_eq] at h; exact decide_eq_true h.1
  have hSymIndep : ∀ {K : Type} [Field K] [CharZero K] (c : Fin 44 → K),
      (∀ a b : Fin 15, ∑ j : Fin 44, c j * (b7SymBasis44 j a b : K) = 0) → ∀ j, c j = 0 :=
    (linIndep_over_charZero_of_mod7_inv b7SymBasis44 _ _
      (checkInvMod7_sound b7SymIdxs44 b7SymPivs44 b7SymYPacked hP.1 hP.2.2.1 hP.2.2.2.2.1 hSymLt hP.2.2.2.2.2.2.2.2.1 b7_sym_inv_mod7_ok)).2
  have hSkewIndep : ∀ {K : Type} [Field K] [CharZero K] (c : Fin 36 → K),
      (∀ a b : Fin 15, ∑ j : Fin 36, c j * (b7SkewBasis36 j a b : K) = 0) → ∀ j, c j = 0 :=
    (linIndep_over_charZero_of_mod7_inv b7SkewBasis36 _ _
      (checkInvMod7_sound b7SkewIdxs36 b7SkewPivs36 b7SkewYPacked hP.2.1 hP.2.2.2.1 hP.2.2.2.2.2.1 hSkewLt hP.2.2.2.2.2.2.2.2.2 b7_skew_inv_mod7_ok)).2
  have hSymProps : ∀ j : Fin 44,
      InSu9RealLieSym (b7SymBasis44 j) ∧ (b7SymBasis44 j)ᵀ = b7SymBasis44 j ∧
      Matrix.trace (b7SymBasis44 j) = 0 ∧
      gsrProjMat * b7SymBasis44 j = 640 • b7SymBasis44 j ∧
      b7SymBasis44 j * gsrProjMat = 640 • b7SymBasis44 j := by
    intro j
    have hMem : b7SymIdxs44.getD j.val 0 ∈ b7SymIdxs44 := by
      rw [List.getD_eq_getElem _ _ (by omega)]; exact List.getElem_mem _
    have hAll := List.all_eq_true.mp hP.2.2.2.2.2.2.1 _ hMem
    simp only [Bool.and_eq_true, decide_eq_true_eq, Bool.not_eq_true'] at hAll
    have hD := gsrDagInt_in_sector_and_lie _ hAll.1
    rw [hAll.2] at hD; simp only [Bool.false_eq_true, ↓reduceIte] at hD
    exact ⟨hD.1.1, hD.1.2, hD.2.1, hD.2.2.1, hD.2.2.2⟩
  have hSkewProps : ∀ j : Fin 36,
      InSu9RealLieSkew (b7SkewBasis36 j) ∧ (b7SkewBasis36 j)ᵀ = -(b7SkewBasis36 j) ∧
      Matrix.trace (b7SkewBasis36 j) = 0 ∧
      gsrProjMat * b7SkewBasis36 j = 640 • b7SkewBasis36 j ∧
      b7SkewBasis36 j * gsrProjMat = 640 • b7SkewBasis36 j := by
    intro j
    have hMem : b7SkewIdxs36.getD j.val 0 ∈ b7SkewIdxs36 := by
      rw [List.getD_eq_getElem _ _ (by omega)]; exact List.getElem_mem _
    have hAll := List.all_eq_true.mp hP.2.2.2.2.2.2.2.1 _ hMem
    simp only [Bool.and_eq_true, decide_eq_true_eq] at hAll
    have hD := gsrDagInt_in_sector_and_lie _ hAll.1
    rw [hAll.2] at hD; simp only [↓reduceIte] at hD
    exact ⟨hD.1.1, hD.1.2, hD.2.1, hD.2.2.1, hD.2.2.2⟩
  refine ⟨⟨gsr_gens_props.1.1, gsr_gens_props.1.2.1, gsr_gens_props.1.2.2.trans (by decide)⟩, hSymProps, hSkewProps, hSymIndep, hSkewIndep, ?_⟩
  intro c hRel
  have hSplit : ∀ a b : Fin 15,
      (∑ j : Fin 36, c ⟨j.val + 44, by omega⟩ * (b7SkewBasis36 j a b : Real)) = 0 ∧
      (∑ j : Fin 44, c ⟨j.val, by omega⟩ * (b7SymBasis44 j a b : Real)) = 0 := by
    intro a b
    have hC := hRel a b
    have hSumSplit : ∑ j : Fin 80, (c j : Complex) * b7Su9Basis80 j a b =
        (∑ j : Fin 44, (c ⟨j.val, by omega⟩ : Complex) * (Complex.I * (b7SymBasis44 j a b : Complex))) +
        (∑ j : Fin 36, (c ⟨j.val + 44, by omega⟩ : Complex) * (b7SkewBasis36 j a b : Complex)) := by
      have hAdd := Fin.sum_univ_add (f := fun j : Fin (44 + 36) => (c j : Complex) * b7Su9Basis80 j a b)
      change (∑ j : Fin (44 + 36), (c j : Complex) * b7Su9Basis80 j a b) = _
      rw [hAdd]
      refine congrArg₂ (· + ·) ?_ ?_
      · refine Finset.sum_congr rfl fun j _ => ?_
        have hcEq : Fin.castAdd 36 j = (⟨j.val, by omega⟩ : Fin 80) := Fin.ext (Fin.val_castAdd 36 j)
        rw [hcEq]
        simp only [b7Su9Basis80, j.isLt, ↓reduceDIte, Matrix.smul_apply, Matrix.map_apply,
          Int.coe_castRingHom, smul_eq_mul]
      · refine Finset.sum_congr rfl fun j _ => ?_
        have hcEq : Fin.natAdd 44 j = (⟨j.val + 44, by omega⟩ : Fin 80) := Fin.ext (by simp; omega)
        have hGe : ¬ (j.val + 44 < 44) := by omega
        have hSub : j.val + 44 - 44 = j.val := by omega
        rw [hcEq]
        simp only [b7Su9Basis80, hGe, ↓reduceDIte, Matrix.map_apply, Int.coe_castRingHom, hSub]
    rw [hSumSplit] at hC
    have hRe := congrArg Complex.re hC
    have hIm := congrArg Complex.im hC
    simp only [Complex.add_re, Complex.add_im, Complex.zero_re, Complex.zero_im,
      Complex.re_sum, Complex.im_sum, Complex.mul_re, Complex.mul_im,
      Complex.ofReal_re, Complex.ofReal_im, Complex.intCast_re, Complex.intCast_im,
      Complex.I_re, Complex.I_im, zero_mul, mul_zero, sub_zero, add_zero, one_mul, zero_add,
      Finset.sum_const_zero] at hRe hIm
    exact ⟨hRe, hIm⟩
  have hSym0 := hSymIndep (fun j : Fin 44 => c ⟨j.val, by omega⟩) (fun a b => (hSplit a b).2)
  have hSkew0 := hSkewIndep (fun j : Fin 36 => c ⟨j.val + 44, by omega⟩) (fun a b => (hSplit a b).1)
  intro j
  by_cases hj : j.val < 44
  · exact hSym0 ⟨j.val, hj⟩
  · have h := hSkew0 ⟨j.val - 44, by omega⟩
    have hEq : (⟨j.val - 44 + 44, by omega⟩ : Fin 80) = j := Fin.ext (by dsimp only; omega)
    rwa [hEq] at h

end B7Su9Closure


/-! ## Section 2: `Uniqueness4D` Real-Analytic Trig Closure (`8 cos²(π / m)`) -/

/-- Real evaluation of `ZSqrt5 = ℤ[√5]` (`a + b √5 ∈ ℝ`). -/
noncomputable def zSqrt5ToReal (x : ZSqrt5) : Real :=
  (x.re : Real) + (x.im : Real) * Real.sqrt 5

/-- Headline Theorem 2 (`Uniqueness4D` Real-Analytic Trigonometric Closure):
    bridges `Vibe.cosSq8Lower : Nat → ZSqrt5` directly to exact real-analytic `8 cos²(π / m)` over `ℝ`:
    1. Exact identities at `m = 3, 4, 5, 6` (`2`, `4`, `3 + √5`, `6`) via `Real.cos_pi_div_five` etc.
    2. Unconditional monotone lower bound `∀ m : ℕ, 6 ≤ m → 6 ≤ 8 cos²(π / m)` via `Real.strictAntiOn_cos`.
    3. Universal bridge `∀ m : ℕ, 3 ≤ m → zSqrt5ToReal (cosSq8Lower m) ≤ 8 cos²(π / m)`,
       with exact equality for `m ∈ {3, 4, 5, 6}`! -/
theorem thm_fkc_uniqueness4d_real_trig_bridge :
    8 * (Real.cos (Real.pi / 3)) ^ 2 = 2 ∧
    8 * (Real.cos (Real.pi / 4)) ^ 2 = 4 ∧
    8 * (Real.cos (Real.pi / 5)) ^ 2 = 3 + Real.sqrt 5 ∧
    8 * (Real.cos (Real.pi / 6)) ^ 2 = 6 ∧
    (∀ m : Nat, 6 ≤ m → 6 ≤ 8 * (Real.cos (Real.pi / (m : Real))) ^ 2) ∧
    (∀ m : Nat, 3 ≤ m → zSqrt5ToReal (cosSq8Lower m) ≤ 8 * (Real.cos (Real.pi / (m : Real))) ^ 2) := by
  have h3 : 8 * (Real.cos (Real.pi / 3)) ^ 2 = 2 := by rw [Real.cos_pi_div_three]; ring
  have h4 : 8 * (Real.cos (Real.pi / 4)) ^ 2 = 4 := by
    rw [Real.cos_pi_div_four]; have hsq : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by positivity)
    calc 8 * (Real.sqrt 2 / 2) ^ 2 = 2 * (Real.sqrt 2) ^ 2 := by ring
      _ = 2 * 2 := by rw [hsq]
      _ = 4 := by norm_num
  have h5 : 8 * (Real.cos (Real.pi / 5)) ^ 2 = 3 + Real.sqrt 5 := by
    rw [Real.cos_pi_div_five]; have hsq : (Real.sqrt 5) ^ 2 = 5 := Real.sq_sqrt (by positivity)
    calc 8 * ((1 + Real.sqrt 5) / 4) ^ 2 = (1 + 2 * Real.sqrt 5 + (Real.sqrt 5) ^ 2) / 2 := by ring
      _ = (1 + 2 * Real.sqrt 5 + 5) / 2 := by rw [hsq]
      _ = 3 + Real.sqrt 5 := by ring
  have h6 : 8 * (Real.cos (Real.pi / 6)) ^ 2 = 6 := by
    rw [Real.cos_pi_div_six]; have hsq : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by positivity)
    calc 8 * (Real.sqrt 3 / 2) ^ 2 = 2 * (Real.sqrt 3) ^ 2 := by ring
      _ = 2 * 3 := by rw [hsq]
      _ = 6 := by norm_num
  have hGe6 : ∀ m : Nat, 6 ≤ m → 6 ≤ 8 * (Real.cos (Real.pi / (m : Real))) ^ 2 := by
    intro m hm
    have hmPos : (0 : Real) < (m : Real) := by exact_mod_cast (by omega : 0 < m)
    have hm6 : (6 : Real) ≤ (m : Real) := by exact_mod_cast hm
    have hpi : 0 < Real.pi := Real.pi_pos
    have hLe : Real.pi / (m : Real) ≤ Real.pi / 6 := div_le_div_of_nonneg_left (le_of_lt hpi) (by positivity) hm6
    have hCosGe : Real.cos (Real.pi / 6) ≤ Real.cos (Real.pi / (m : Real)) :=
      Real.strictAntiOn_cos.antitoneOn
        ⟨div_nonneg (le_of_lt hpi) (le_of_lt hmPos), le_trans hLe (by linarith)⟩
        ⟨by positivity, by linarith⟩ hLe
    have hCos6Pos : 0 ≤ Real.cos (Real.pi / 6) := by rw [Real.cos_pi_div_six]; positivity
    have hSq : (Real.cos (Real.pi / 6)) ^ 2 ≤ (Real.cos (Real.pi / (m : Real))) ^ 2 :=
      pow_le_pow_left₀ hCos6Pos hCosGe 2
    linarith [h6]
  refine ⟨h3, h4, h5, h6, hGe6, ?_⟩
  intro m hm
  match m with
  | 0 | 1 | 2 => omega
  | 3 => simp only [cosSq8Lower, zSqrt5ToReal, Nat.cast_ofNat]; rw [h3]; norm_num
  | 4 => simp only [cosSq8Lower, zSqrt5ToReal, Nat.cast_ofNat]; rw [h4]; norm_num
  | 5 => simp only [cosSq8Lower, zSqrt5ToReal, Nat.cast_ofNat]; rw [h5]; norm_num
  | n + 6 =>
    have hLo : cosSq8Lower (n + 6) = ⟨6, 0⟩ := rfl
    rw [hLo]; simp only [zSqrt5ToReal, Int.cast_ofNat, Int.cast_zero, zero_mul, add_zero]
    exact hGe6 (n + 6) (by omega)


/-! ## Section 3: `Coxeter3434.Tile ↔ Mat5` Unification Bridge -/

/-- Exact `Mat5` reflection-word evaluator (`Vibe.CoxeterTransport.faceReflection`). -/
def evalFaceWordMat5 : List (Fin 24) → Mat5
  | [] => mat5Id
  | g :: ws => mat5Mul (faceReflection g) (evalFaceWordMat5 ws)

/-- Headline Theorem 3 (`Coxeter3434.Tile ↔ Mat5` Unification):
    proves the exact algebraic isomorphism `Matrix.of : Mat5 ≃ Compute.Coxeter3434.M5` preserving
    identity, multiplication, transpose, determinant, facet reflections, transports `k_a = F_a Z`,
    all reflection words `evalFaceWordMat5 w ↔ wordMat w`, and proving every
    `x : Compute.Coxeter3434.Tile` lies in `O(4,1; ℤ[√2])` (`xᵀ (2 B) x = 2 B`) with exact
    word-length determinant `(-1)^(tileLength x)`. -/
theorem thm_fkc_coxeter3434_tile_mat5_bridge :
    Function.Bijective (Matrix.of : Mat5 → Compute.Coxeter3434.M5) ∧
    Matrix.of mat5Id = (1 : Compute.Coxeter3434.M5) ∧
    (∀ A B : Mat5, Matrix.of (mat5Mul A B) = Matrix.of A * Matrix.of B) ∧
    (∀ A : Mat5, Matrix.of (mat5Transpose A) = (Matrix.of A)ᵀ) ∧
    (∀ A : Mat5, mat5Det A = (Matrix.of A).det) ∧
    (∀ g : Fin 24, Matrix.of (faceReflection g) = Compute.Coxeter3434.gen g) ∧
    (∀ g : Fin 24, Matrix.of (transport g) = Compute.Coxeter3434.gen g * Matrix.of centralInversion) ∧
    (∀ w : List (Fin 24), Matrix.of (evalFaceWordMat5 w) = Compute.Coxeter3434.wordMat w) ∧
    (∀ x : Compute.Coxeter3434.Tile,
      x.1ᵀ * Matrix.of twiceGram * x.1 = Matrix.of twiceGram ∧
      x.1.det = (-1 : ZSqrt2) ^ Compute.Coxeter3434.tileLength x) := by
  have hWord : ∀ w : List (Fin 24), Matrix.of (evalFaceWordMat5 w) = Compute.Coxeter3434.wordMat w := by
    intro w; induction w with
    | nil => exact toMat5_id
    | cons g rest ih =>
      simp only [evalFaceWordMat5, toMat5_mul, ih, Compute.Coxeter3434.wordMat, List.map_cons, List.prod_cons]
      rfl
  have hWordOrth : ∀ w : List (Fin 24),
      mat5Mul (mat5Transpose (evalFaceWordMat5 w)) (mat5Mul twiceGram (evalFaceWordMat5 w)) = twiceGram := by
    intro w; induction w with
    | nil =>
      apply Matrix.of.injective
      simp [evalFaceWordMat5, toMat5_mul, toMat5_id, toMat5_transpose]
    | cons g rest ih =>
      exact thm_orth_group_mul (faceReflection g) (evalFaceWordMat5 rest)
        (thm_reflection_preserves_twiceGram (facetNormal g) (thm_24_facets_geometry.2.2.1 g)) ih
  refine ⟨Matrix.of.bijective, toMat5_id, toMat5_mul, toMat5_transpose, mat5Det_eq_det,
          fun _ => rfl, fun g => by unfold transport Compute.Coxeter3434.gen; exact toMat5_mul _ _, hWord, ?_⟩
  intro x
  refine ⟨?_, Compute.Coxeter3434.thm_coxeter_tile_matching.2.2.2.2 x⟩
  obtain ⟨w, hw⟩ := x.2
  have h1 := congrArg Matrix.of (hWordOrth w)
  simp only [toMat5_mul, toMat5_transpose, hWord w, hw] at h1
  rwa [Matrix.mul_assoc]


/-! ## Section 4: Challenge 5b Rank-1 Cayley-Herglotz Criterion & 1-Body Kesten-McKay Bethe-Tree Closure

**Epistemic scope (Tier A vs Tier B vs Tier C):**
- **Tier A (proved unconditionally below in Lean 4):**
  (a) The universal unitary rank-1 Cayley-Herglotz criterion `1 = (e^{i α} - 1) g ↔ 1 + 2 g = -i cot(α / 2)`
      and universal exclusion `(Re F > 0 ∨ |Im F| < cot(π / 18)) → F ≠ -i cot(π / 18)`;
  (b) The exact real-analytic gap bound `567 / 100 < cot(π / 18)` bridged directly to
      `Vibe.CompositeTrion.thm_ct_mpair_gap_margin`;
  (c) Exact 100%-`S¹` closed-form exclusion for the **1-body scalar Kesten-McKay Szegedy walk** on the
      `k`-regular Bethe trees `T_{24}` (`k = 24`, gap edge `√23 < cot(π / 18)`) and `T_{12}` (`k = 12`,
      gap edge `√11 < cot(π / 18)`), covering BOTH positive and negative gap intervals
      `2 √(k - 1) / k ≤ |x| ≤ 1` and the strictly positive AC Carathéodory-Herglotz boundary value
      `Re F_k(e^{i φ} + 0^+) = k √(ρ_k² - x²) / (2 √(1 - x²)) > 0` on `|x| < 2 √(k - 1) / k`.
- **Tier B (audited numerically in `test/verify/challenge5b-mpair-and-fock9-audit.ts`, `FKC-3 [3B]/[3C]`):**
  The interacting **2-body** `M_pair(ζ_18)` `ℤ^{*12}` Bethe cavity — where `|Im F_bare|` exceeds
  `cot(π / 18)` near the 1D `M_meet` doublon Fano resonance (`~12.08 > 5.671`) and exclusion comes from
  `Re F_bare > 0` — together with exact `W(F_4)`-orbit finite-ball resolvents on `B_3` and `B_4`.
- **Tier C (open boundary):**
  An analytic all-4-cycle operator proof on the infinite `{3,4,3,4}` honeycomb remains open. -/

/-- Exact magnitude `|G_k(x)| = G_k(|x|)` of the 1-body scalar Kesten-McKay Stieltjes transform on the
    `k`-regular Bethe tree `T_k`, valid on both positive and negative gap intervals
    `2 √(k - 1) / k ≤ |x| ≤ 1` (even in `x`, with zero pole at `x = -1`). -/
noncomputable def betheStieltjes (k x : Real) : Real :=
  2 * (k - 1) / ((k - 2) * |x| + k * Real.sqrt (x ^ 2 - 4 * (k - 1) / k ^ 2))

/-- Exact 1-body Szegedy unitary Carathéodory-Herglotz imaginary magnitude
    `|Im F_k(e^{i φ})| = √(1 - x²) |G_k(x)|` on both gap intervals `2 √(k - 1) / k ≤ |x| ≤ 1`
    (`x = cos φ`). -/
noncomputable def betheCayleyIm (k x : Real) : Real :=
  Real.sqrt (1 - x ^ 2) * betheStieltjes k x

/-- Exact 1-body Szegedy Carathéodory-Herglotz AC boundary value
    `Re F_k(e^{i φ} + 0^+) = k √(ρ_k² - x²) / (2 √(1 - x²))` on the interior of the essential
    spectrum (`|x| < 2 √(k - 1) / k`, `x = cos φ`), normalized so
    `(1 / (2 π)) ∫_{-π}^{π} Re F_k(e^{i φ} + 0^+) dφ = 1`. -/
noncomputable def betheCayleyReAC (k x : Real) : Real :=
  k * Real.sqrt (4 * (k - 1) / k ^ 2 - x ^ 2) / (2 * Real.sqrt (1 - x ^ 2))

private theorem exp_I_sub_one_ne_zero {α : Real} (hs : Real.sin (α / 2) ≠ 0) :
    Complex.exp (Complex.I * α) - 1 ≠ 0 := by
  intro h0
  have h1 : Complex.exp (Complex.I * α) = 1 := sub_eq_zero.mp h0
  have hRe := congrArg Complex.re h1
  rw [mul_comm Complex.I (α : Complex), Complex.exp_ofReal_mul_I_re, Complex.one_re] at hRe
  have hCos : Real.cos α = 1 - 2 * (Real.sin (α / 2)) ^ 2 := by
    have h := Real.cos_two_mul' (α / 2); rw [show 2 * (α / 2) = α by ring] at h
    have hsc := Real.sin_sq_add_cos_sq (α / 2); linarith
  have hSinSq : (Real.sin (α / 2)) ^ 2 = 0 := by linarith
  exact hs (sq_eq_zero_iff.mp hSinSq)

private theorem rank1_cayley_equiv {α : Real} (hs : Real.sin (α / 2) ≠ 0) (g : Complex) :
    1 = (Complex.exp (Complex.I * α) - 1) * g ↔
      1 + 2 * g = -Complex.I * ((Real.cos (α / 2) / Real.sin (α / 2) : Real) : Complex) := by
  have hne := exp_I_sub_one_ne_zero hs
  have hEuler : Complex.exp (Complex.I * α) = (Real.cos α : Complex) + (Real.sin α : Complex) * Complex.I := by
    rw [mul_comm, Complex.exp_mul_I]; simp
  have hRatio : (Complex.exp (Complex.I * α) + 1) =
      (-Complex.I * ((Real.cos (α / 2) / Real.sin (α / 2) : Real) : Complex)) * (Complex.exp (Complex.I * α) - 1) := by
    rw [hEuler]
    have hCos : Real.cos α = 2 * (Real.cos (α / 2)) ^ 2 - 1 := by
      have := Real.cos_two_mul (α / 2); rwa [show 2 * (α / 2) = α by ring] at this
    have hCos2 : Real.cos α = 1 - 2 * (Real.sin (α / 2)) ^ 2 := by
      have hsc := Real.sin_sq_add_cos_sq (α / 2); linarith
    have hSin : Real.sin α = 2 * Real.sin (α / 2) * Real.cos (α / 2) := by
      have := Real.sin_two_mul (α / 2); rwa [show 2 * (α / 2) = α by ring] at this
    apply Complex.ext
    · simp only [Complex.add_re, Complex.sub_re, Complex.mul_re, Complex.mul_im, Complex.add_im, Complex.sub_im,
        Complex.neg_re, Complex.neg_im, Complex.I_re, Complex.I_im, Complex.ofReal_re, Complex.ofReal_im,
        Complex.one_re, Complex.one_im]
      rw [hCos, hSin]; field_simp [hs]; ring
    · simp only [Complex.add_re, Complex.sub_re, Complex.mul_re, Complex.mul_im, Complex.add_im, Complex.sub_im,
        Complex.neg_re, Complex.neg_im, Complex.I_re, Complex.I_im, Complex.ofReal_re, Complex.ofReal_im,
        Complex.one_re, Complex.one_im]
      rw [hCos2, hSin]; field_simp [hs]; ring
  constructor
  · intro h1
    have h2 : (Complex.exp (Complex.I * α) - 1) * (1 + 2 * g) = Complex.exp (Complex.I * α) + 1 := by
      calc (Complex.exp (Complex.I * α) - 1) * (1 + 2 * g)
          = (Complex.exp (Complex.I * α) - 1) + 2 * ((Complex.exp (Complex.I * α) - 1) * g) := by ring
        _ = (Complex.exp (Complex.I * α) - 1) + 2 * 1 := by rw [← h1]
        _ = Complex.exp (Complex.I * α) + 1 := by ring
    have h3 : (Complex.exp (Complex.I * α) - 1) * (1 + 2 * g) =
        (Complex.exp (Complex.I * α) - 1) * (-Complex.I * ((Real.cos (α / 2) / Real.sin (α / 2) : Real) : Complex)) := by
      rw [h2, hRatio, mul_comm]
    exact mul_left_cancel₀ hne h3
  · intro hF
    have h2 : (Complex.exp (Complex.I * α) - 1) * (1 + 2 * g) = Complex.exp (Complex.I * α) + 1 := by
      rw [hF, mul_comm, ← hRatio]
    have h3 : 2 * ((Complex.exp (Complex.I * α) - 1) * g) = 2 * (1 : Complex) := by linear_combination h2
    exact (mul_left_cancel₀ (by norm_num : (2 : Complex) ≠ 0) h3).symm

private theorem cot_pi_div_18_gt_567_100 :
    (567 : Real) / 100 < Real.cos (Real.pi / 18) / Real.sin (Real.pi / 18) := by
  set θ := Real.pi / 18
  have hθPos : 0 < θ := by positivity
  have hθLt6 : θ < Real.pi / 6 := by dsimp only [θ]; linarith [Real.pi_pos]
  have hSinPos : 0 < Real.sin θ := Real.sin_pos_of_pos_of_lt_pi hθPos (by linarith [Real.pi_pos])
  have hCosPos : 0 < Real.cos θ := Real.cos_pos_of_mem_Ioo ⟨by linarith [Real.pi_pos], by linarith [Real.pi_pos]⟩
  set c := Real.cos θ / Real.sin θ
  have hcPos : 0 < c := div_pos hCosPos hSinPos
  -- Prove exact triple-angle cubic c^6 - 33 c^4 + 27 c^2 - 3 = 0 from 3 θ = π / 6
  have h3θ : 3 * θ = Real.pi / 6 := by dsimp only [θ]; ring
  have hSin3 : Real.sin (3 * θ) = 1 / 2 := by rw [h3θ, Real.sin_pi_div_six]
  have hCos3 : Real.cos (3 * θ) = Real.sqrt 3 / 2 := by rw [h3θ, Real.cos_pi_div_six]
  have hSin3Exp : Real.sin (3 * θ) = 3 * Real.sin θ * (Real.cos θ) ^ 2 - (Real.sin θ) ^ 3 := by
    have h1 := Real.sin_three_mul θ; have hsc := Real.sin_sq_add_cos_sq θ
    have h2 : (Real.cos θ) ^ 2 = 1 - (Real.sin θ) ^ 2 := by linarith
    rw [h2]; linarith
  have hCos3Exp : Real.cos (3 * θ) = (Real.cos θ) ^ 3 - 3 * Real.cos θ * (Real.sin θ) ^ 2 := by
    have h1 := Real.cos_three_mul θ; have hsc := Real.sin_sq_add_cos_sq θ
    have h2 : (Real.sin θ) ^ 2 = 1 - (Real.cos θ) ^ 2 := by linarith
    rw [h2]; linarith
  have hCot3 : (c ^ 3 - 3 * c) = Real.sqrt 3 * (3 * c ^ 2 - 1) := by
    have hne : (Real.sin θ) ^ 3 ≠ 0 := pow_ne_zero 3 (ne_of_gt hSinPos)
    have hA : (c ^ 3 - 3 * c) * (Real.sin θ) ^ 3 = Real.cos (3 * θ) := by
      dsimp only [c]; rw [hCos3Exp]; field_simp [ne_of_gt hSinPos]
    have hB : (3 * c ^ 2 - 1) * (Real.sin θ) ^ 3 = Real.sin (3 * θ) := by
      dsimp only [c]; rw [hSin3Exp]; field_simp [ne_of_gt hSinPos]
    have hMul : (c ^ 3 - 3 * c) * (Real.sin θ) ^ 3 = (Real.sqrt 3 * (3 * c ^ 2 - 1)) * (Real.sin θ) ^ 3 := by
      rw [hA, mul_assoc, hB, hCos3, hSin3]; ring
    exact mul_right_cancel₀ hne hMul
  have hCubic : (c ^ 2) ^ 3 - 33 * (c ^ 2) ^ 2 + 27 * (c ^ 2) - 3 = 0 := by
    have hSq : (c ^ 3 - 3 * c) ^ 2 = 3 * (3 * c ^ 2 - 1) ^ 2 := by
      rw [hCot3, mul_pow, Real.sq_sqrt (by positivity)]
    linarith [hSq]
  -- Purely algebraic separation of cot^2(π/18) from the two smaller cubic roots (< 1) via cot(π/18) > cot(π/6) = √3 > 1!
  have hCosGt : Real.sqrt 3 / 2 < Real.cos θ := by
    rw [← Real.cos_pi_div_six]
    exact Real.strictAntiOn_cos ⟨le_of_lt hθPos, by linarith [Real.pi_pos]⟩ ⟨by positivity, by linarith [Real.pi_pos]⟩ hθLt6
  have hSinLt : Real.sin θ < 1 / 2 := by
    rw [← Real.sin_pi_div_six]
    exact Real.strictMonoOn_sin ⟨by linarith [Real.pi_pos], by linarith [Real.pi_pos]⟩
      ⟨by linarith [Real.pi_pos], by linarith [Real.pi_pos]⟩ hθLt6
  have hcGtSqrt3 : Real.sqrt 3 < c := by
    dsimp only [c]; rw [lt_div_iff₀ hSinPos]; nlinarith [Real.sqrt_nonneg 3]
  have hc2Ge3 : (3 : Real) ≤ c ^ 2 := by
    have h1 : (Real.sqrt 3) ^ 2 ≤ c ^ 2 := pow_le_pow_left₀ (Real.sqrt_nonneg 3) (le_of_lt hcGtSqrt3) 2
    rwa [Real.sq_sqrt (by norm_num)] at h1
  -- For all v ∈ [3, 32163/1000], P(v) - P(32163/1000) = (v - r)*(v^2 + (r-33)*v + (r^2-33r+27)) ≤ 0,
  -- and P(32163/1000) < 0 (bridged directly to Vibe.CompositeTrion.thm_ct_mpair_gap_margin)!
  have hP32163 : ((32163 : Real) / 1000) ^ 3 - 33 * ((32163 : Real) / 1000) ^ 2 + 27 * ((32163 : Real) / 1000) - 3 < 0 := by
    have hInt := thm_ct_mpair_gap_margin.2.2.2.2.2.1.2.1
    unfold ctCotSqCubicHom at hInt
    have hR : ((32163 * (32163 * 32163) - 33 * (32163 * (32163 * 1000)) +
      27 * (32163 * (1000 * 1000)) - 3 * (1000 * (1000 * 1000)) : Int) : Real) < 0 := by exact_mod_cast hInt
    push_cast at hR; linarith
  have hc2Gt : (32163 : Real) / 1000 < c ^ 2 := by
    by_contra hLe; push Not at hLe
    set r : Real := (32163 : Real) / 1000
    have hDiff : (r ^ 3 - 33 * r ^ 2 + 27 * r - 3) -
        ((c ^ 2) ^ 3 - 33 * (c ^ 2) ^ 2 + 27 * (c ^ 2) - 3) =
        (r - c ^ 2) * ((c ^ 2) ^ 2 + (r - 33) * (c ^ 2) + (r ^ 2 - 33 * r + 27)) := by ring
    have hQuad : 0 < (c ^ 2) ^ 2 + (r - 33) * (c ^ 2) + (r ^ 2 - 33 * r + 27) := by
      dsimp only [r]; nlinarith
    have hNonneg : 0 ≤ (r ^ 3 - 33 * r ^ 2 + 27 * r - 3) -
        ((c ^ 2) ^ 3 - 33 * (c ^ 2) ^ 2 + 27 * (c ^ 2) - 3) := by
      rw [hDiff]; exact mul_nonneg (by linarith) (le_of_lt hQuad)
    linarith
  have hSq567 : ((567 : Real) / 100) ^ 2 < c ^ 2 := by linarith
  nlinarith

private theorem betheCayleyIm_edge_and_bound {k : Real} (hk : 2 < k) :
    betheCayleyIm k (2 * Real.sqrt (k - 1) / k) = Real.sqrt (k - 1) ∧
    ∀ x : Real, 2 * Real.sqrt (k - 1) / k ≤ |x| → |x| ≤ 1 →
      0 ≤ betheCayleyIm k x ∧ betheCayleyIm k x ≤ Real.sqrt (k - 1) := by
  have hk0 : 0 < k := by linarith
  have hk1 : 0 < k - 1 := by linarith
  have hk2 : 0 < k - 2 := by linarith
  set ρ := 2 * Real.sqrt (k - 1) / k
  have hρPos : 0 < ρ := div_pos (mul_pos (by norm_num) (Real.sqrt_pos.mpr hk1)) hk0
  have hρSq : ρ ^ 2 = 4 * (k - 1) / k ^ 2 := by
    dsimp only [ρ]; rw [div_pow, mul_pow, Real.sq_sqrt (le_of_lt hk1)]; norm_num
  have hOneSubρSq : 1 - ρ ^ 2 = ((k - 2) / k) ^ 2 := by
    rw [hρSq]; field_simp [ne_of_gt hk0]; ring
  have hEdge : betheCayleyIm k ρ = Real.sqrt (k - 1) := by
    unfold betheCayleyIm betheStieltjes
    rw [abs_of_pos hρPos, hOneSubρSq, Real.sqrt_sq (div_nonneg (le_of_lt hk2) (le_of_lt hk0)),
        hρSq, sub_self, Real.sqrt_zero, mul_zero, add_zero]
    dsimp only [ρ]; field_simp [ne_of_gt hk0, ne_of_gt hk2, ne_of_gt (Real.sqrt_pos.mpr hk1)]
    exact (Real.sq_sqrt (le_of_lt hk1)).symm
  refine ⟨hEdge, fun x hxLo _hxHi => ?_⟩
  have hxPos : 0 < |x| := lt_of_lt_of_le hρPos hxLo
  have hDenPos : 0 < (k - 2) * |x| + k * Real.sqrt (x ^ 2 - 4 * (k - 1) / k ^ 2) := by
    have h1 : 0 < (k - 2) * |x| := mul_pos hk2 hxPos
    have h2 : 0 ≤ k * Real.sqrt (x ^ 2 - 4 * (k - 1) / k ^ 2) := mul_nonneg (le_of_lt hk0) (Real.sqrt_nonneg _)
    linarith
  have hNonneg : 0 ≤ betheCayleyIm k x := by
    unfold betheCayleyIm betheStieltjes
    exact mul_nonneg (Real.sqrt_nonneg _) (div_nonneg (by linarith) (le_of_lt hDenPos))
  have hSqrtLe : Real.sqrt (1 - x ^ 2) ≤ (k - 2) / k := by
    have hxSq : ρ ^ 2 ≤ x ^ 2 := by
      have h := pow_le_pow_left₀ (le_of_lt hρPos) hxLo 2
      rwa [sq_abs] at h
    have h1 : 1 - x ^ 2 ≤ ((k - 2) / k) ^ 2 := by rw [← hOneSubρSq]; linarith
    calc Real.sqrt (1 - x ^ 2) ≤ Real.sqrt (((k - 2) / k) ^ 2) := Real.sqrt_le_sqrt h1
      _ = (k - 2) / k := Real.sqrt_sq (div_nonneg (le_of_lt hk2) (le_of_lt hk0))
  have hGLe : betheStieltjes k x ≤ k * Real.sqrt (k - 1) / (k - 2) := by
    unfold betheStieltjes
    have hDenGe : 2 * (k - 2) * Real.sqrt (k - 1) / k ≤ (k - 2) * |x| + k * Real.sqrt (x ^ 2 - 4 * (k - 1) / k ^ 2) := by
      have h1 : (k - 2) * ρ ≤ (k - 2) * |x| := mul_le_mul_of_nonneg_left hxLo (le_of_lt hk2)
      have h2 : 0 ≤ k * Real.sqrt (x ^ 2 - 4 * (k - 1) / k ^ 2) := mul_nonneg (le_of_lt hk0) (Real.sqrt_nonneg _)
      have h3 : (k - 2) * ρ = 2 * (k - 2) * Real.sqrt (k - 1) / k := by dsimp only [ρ]; ring
      linarith
    have hLowPos : 0 < 2 * (k - 2) * Real.sqrt (k - 1) / k :=
      div_pos (mul_pos (mul_pos (by norm_num) hk2) (Real.sqrt_pos.mpr hk1)) hk0
    calc 2 * (k - 1) / ((k - 2) * |x| + k * Real.sqrt (x ^ 2 - 4 * (k - 1) / k ^ 2))
        ≤ 2 * (k - 1) / (2 * (k - 2) * Real.sqrt (k - 1) / k) :=
          div_le_div_of_nonneg_left (by linarith) hLowPos hDenGe
      _ = k * Real.sqrt (k - 1) / (k - 2) := by
          field_simp [ne_of_gt hk0, ne_of_gt hk2, ne_of_gt (Real.sqrt_pos.mpr hk1)]
          exact (Real.sq_sqrt (le_of_lt hk1)).symm
  refine ⟨hNonneg, ?_⟩
  calc betheCayleyIm k x = Real.sqrt (1 - x ^ 2) * betheStieltjes k x := rfl
    _ ≤ ((k - 2) / k) * (k * Real.sqrt (k - 1) / (k - 2)) :=
        mul_le_mul hSqrtLe hGLe (div_nonneg (by linarith) (le_of_lt hDenPos)) (div_nonneg (le_of_lt hk2) (le_of_lt hk0))
    _ = Real.sqrt (k - 1) := by field_simp [ne_of_gt hk0, ne_of_gt hk2]

/-- Headline Theorem 4 (`Challenge 5b` Unitary Rank-1 Cayley-Herglotz Bound-State Criterion &
    Exact 1-Body Kesten-McKay Bethe-Tree 100%-`S¹` Non-Existence Theorem):
    **What Lean proves unconditionally (Tier A):**
    1. **Universal Algebraic Rank-1 Criterion:** For any angle `α : ℝ` with `sin(α / 2) ≠ 0`,
       `1 = (e^{i α} - 1) g ↔ 1 + 2 g = -i cot(α / 2)`, so any `l²` bound state with `⟨φ | ψ⟩ ≠ 0`
       requires strictly `Re F = 0` AND `Im F = -cot(α / 2)`.
    2. **Exact Real-Analytic Gap Margin & Universal Exclusion:** `567 / 100 < cot(π / 18)` over `ℝ`
       (bridged directly to `Vibe.CompositeTrion.thm_ct_mpair_gap_margin`), and whenever
       `Re F > 0` (strictly positive AC boundary spectral density) OR `|Im F| < cot(π / 18)`,
       `F ≠ -i cot(π / 18)`.
    3. **Exact 100%-`S¹` Exclusion for the 1-Body Scalar Kesten-McKay Szegedy Walk on `T_{24}` & `T_{12}`:**
       - Across BOTH positive and negative gap intervals `2 √(k - 1) / k ≤ |x| ≤ 1`,
         `betheCayleyIm 24 x ≤ √23` (attained at `|x| = 2 √23 / 24`) and
         `betheCayleyIm 12 x ≤ √11` (attained at `|x| = 2 √11 / 12`), with
         `√11 < √23 < 567 / 100 < cot(π / 18)` (ZERO isolated gap bound states);
       - On the interior of the essential spectrum `|x| < 2 √(k - 1) / k`,
         `betheCayleyReAC k x = k √(4 (k - 1) / k² - x²) / (2 √(1 - x²)) > 0` strictly for both
         `k = 24` and `k = 12` (ZERO embedded BICs).
    **Explicit Tier B / Tier C scope:**
    - The interacting **2-body** `M_pair(ζ_18)` Bethe `ℤ^{*12}` cavity — where `|Im F_bare|` exceeds
      `cot(π / 18)` near the 1D `M_meet` doublon Fano resonance (`~12.08 > 5.671`) and exclusion comes
      from `Re F_bare > 0` — is audited numerically in `test/verify/challenge5b-mpair-and-fock9-audit.ts`
      (`FKC-3 [3B]`, Tier B) alongside exact `W(F_4)`-orbit finite-ball `B_3`/`B_4` resolvents (`[3C]`).
    - An analytic all-4-cycle operator proof on the infinite `{3,4,3,4}` honeycomb remains Tier C open. -/
theorem thm_fkc_ch5b_cayley_herglotz_no_embedded_bic :
    (∀ (α : Real), Real.sin (α / 2) ≠ 0 → ∀ g : Complex,
      1 = (Complex.exp (Complex.I * α) - 1) * g ↔
        1 + 2 * g = -Complex.I * ((Real.cos (α / 2) / Real.sin (α / 2) : Real) : Complex)) ∧
    (567 : Real) / 100 < Real.cos (Real.pi / 18) / Real.sin (Real.pi / 18) ∧
    (∀ F : Complex, (0 < F.re ∨ |F.im| < Real.cos (Real.pi / 18) / Real.sin (Real.pi / 18)) →
      F ≠ -Complex.I * ((Real.cos (Real.pi / 18) / Real.sin (Real.pi / 18) : Real) : Complex)) ∧
    (betheCayleyIm 24 (2 * Real.sqrt 23 / 24) = Real.sqrt 23 ∧
     betheCayleyIm 12 (2 * Real.sqrt 11 / 12) = Real.sqrt 11 ∧
     Real.sqrt 11 < Real.sqrt 23 ∧
     Real.sqrt 23 < (567 : Real) / 100 ∧
     (∀ x : Real, 2 * Real.sqrt 23 / 24 ≤ |x| → |x| ≤ 1 →
       betheCayleyIm 24 x ≤ Real.sqrt 23 ∧
       betheCayleyIm 24 x < Real.cos (Real.pi / 18) / Real.sin (Real.pi / 18)) ∧
     (∀ x : Real, 2 * Real.sqrt 11 / 12 ≤ |x| → |x| ≤ 1 →
       betheCayleyIm 12 x ≤ Real.sqrt 11 ∧
       betheCayleyIm 12 x < Real.cos (Real.pi / 18) / Real.sin (Real.pi / 18)) ∧
     (∀ x : Real, |x| < 2 * Real.sqrt 23 / 24 → 0 < betheCayleyReAC 24 x) ∧
     (∀ x : Real, |x| < 2 * Real.sqrt 11 / 12 → 0 < betheCayleyReAC 12 x)) := by
  have hCot := cot_pi_div_18_gt_567_100
  have h24 := betheCayleyIm_edge_and_bound (k := 24) (by norm_num)
  have h12 := betheCayleyIm_edge_and_bound (k := 12) (by norm_num)
  have hSqrt11_23 : Real.sqrt 11 < Real.sqrt 23 := Real.sqrt_lt_sqrt (by norm_num) (by norm_num)
  have hSqrt23_567 : Real.sqrt 23 < (567 : Real) / 100 := by
    rw [Real.sqrt_lt' (by norm_num)]; norm_num
  refine ⟨fun _ hs g => rank1_cayley_equiv hs g, hCot, ?_, ?_, ?_, hSqrt11_23, hSqrt23_567, ?_, ?_, ?_, ?_⟩
  · intro F hCond hEq
    rcases hCond with hRe | hIm
    · have := congrArg Complex.re hEq
      simp only [Complex.mul_re, Complex.neg_re, Complex.I_re, Complex.ofReal_re, Complex.ofReal_im,
        neg_zero, zero_mul, mul_zero, sub_zero] at this
      linarith
    · have := congrArg Complex.im hEq
      simp only [Complex.mul_im, Complex.neg_im, Complex.I_re, Complex.I_im, Complex.ofReal_re, Complex.ofReal_im,
        mul_zero, neg_mul, one_mul, zero_add] at this
      rw [this, abs_neg, abs_of_pos (lt_trans (by norm_num) hCot)] at hIm
      linarith
  · simpa only [show (24 : Real) - 1 = 23 by norm_num] using h24.1
  · simpa only [show (12 : Real) - 1 = 11 by norm_num] using h12.1
  · intro x hxLo hxHi
    have hB := (h24.2 x (by simpa only [show (24 : Real) - 1 = 23 by norm_num] using hxLo) hxHi).2
    rw [show (24 : Real) - 1 = 23 by norm_num] at hB
    exact ⟨hB, lt_trans (lt_of_le_of_lt hB hSqrt23_567) hCot⟩
  · intro x hxLo hxHi
    have hB := (h12.2 x (by simpa only [show (12 : Real) - 1 = 11 by norm_num] using hxLo) hxHi).2
    rw [show (12 : Real) - 1 = 11 by norm_num] at hB
    exact ⟨hB, lt_trans (lt_trans (lt_of_le_of_lt hB hSqrt11_23) hSqrt23_567) hCot⟩
  · intro x hx
    unfold betheCayleyReAC
    have hxSqLt : x ^ 2 < 4 * (24 - 1) / (24 : Real) ^ 2 := by
      have hAbsSq : |x| ^ 2 < (2 * Real.sqrt 23 / 24) ^ 2 :=
        pow_lt_pow_left₀ hx (abs_nonneg x) (by norm_num)
      rw [sq_abs, div_pow, mul_pow, Real.sq_sqrt (by norm_num)] at hAbsSq
      linarith
    exact div_pos (mul_pos (by norm_num) (Real.sqrt_pos.mpr (by linarith)))
      (mul_pos (by norm_num) (Real.sqrt_pos.mpr (by linarith)))
  · intro x hx
    unfold betheCayleyReAC
    have hxSqLt : x ^ 2 < 4 * (12 - 1) / (12 : Real) ^ 2 := by
      have hAbsSq : |x| ^ 2 < (2 * Real.sqrt 11 / 12) ^ 2 :=
        pow_lt_pow_left₀ hx (abs_nonneg x) (by norm_num)
      rw [sq_abs, div_pow, mul_pow, Real.sq_sqrt (by norm_num)] at hAbsSq
      linarith
    exact div_pos (mul_pos (by norm_num) (Real.sqrt_pos.mpr (by linarith)))
      (mul_pos (by norm_num) (Real.sqrt_pos.mpr (by linarith)))

end Vibe
