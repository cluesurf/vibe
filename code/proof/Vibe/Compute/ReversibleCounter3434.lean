import Mathlib.Logic.Function.Basic
import Vibe.CoxeterTransport
import Vibe.Generated.CounterRay

/-!
# Vibe Theory: The Reversible Counter Rule `U_rev = S ∘ L` on `{3,4,3,4}` Is a Global Bijection

The counter machine of `code/compute/counter-ray.ts` runs on a partitioned rule. A cell of the `{3,4,3,4}`
honeycomb is a frame (an exact `5 × 5` Lorentz matrix over `ℤ[√2]`, `Vibe.CoxeterTransport`), each cell has
24 ports (the slots, one per `D4` root), and each port holds one of 12 symbols (`Sym`: 0 empty, 1 `M`,
2 to 4 the walker `W0 W1 W2`, 5 `F`, 6 `G`, 7 `H`, 8 `Fr`, 9 `Gr`, 10 `Hr`, 11 `P`). One beat is

- `L`: on every cell, the line map `lineMap` on each line `(s, opp s)` with `s < opp s`, read as
  (plus port, minus port), and
- `S`: port `s` of cell `g` moves to port `s` of cell `g k_s`, `k_s = F_s Z` the transport frame of slot `s`.

The headline theorems:

- `thm_counter_line_bijective`, `thm_counter_line_vacuum`, `thm_counter_line_conserves`,
  `thm_counter_line_reflection`: the line map is a bijection of the 144 symbol pairs (its inverse is
  `lineMapInv`), fixes `(0, 0)`, keeps the number of occupied ports, and commutes with swapping the ports.
- `thm_counter_frames_antipodal`: `k_s k_opp(s) = I` for all 24 slots, checked on the code's frames.
- `thm_stream_bijective`: on any monoid of cells with slot frames `k` such that `k_s k_opp(s) = 1`, the stream
  `S` (defined by `(S x)(g k_s, s) = x(g, s)`) is a bijection of the configurations, with an explicit inverse.
- `thm_partitioned_bijective`: a stream after a line-local map whose line map has a two-sided inverse is a
  bijection of the configurations.
- `thm_counter_urev_bijective`: so `U_rev = S ∘ L` is a bijection of all configurations
  `Mat5 → Fin 24 → Sym`, with the inverse `L⁻¹ ∘ S⁻¹`.

This holds for the homogeneous rule only. The system that replaces `U_rev` on cell 0 by the origin controller of
`counter-ray.ts` is NOT a bijection of all states: two states (controller `start` with `M` on port 11 of cell 0,
and the exit beat of the third `INC` macro with `Gr` on port 7) have one image. Nothing here is said about it.

The bridges `gen_counter_line_eq`, `gen_counter_lines_eq` and `gen_counter_frames_eq` tie the rule to the code's
tables (`Vibe.Generated.CounterRay`, written by `task/lean-export.ts`): the generated line tables are `lineMap`
and `lineMapInv` on all 144 pairs, the generated lines are the pairs `(s, opp s)` with `s < opp s`, and the
generated frames are exactly `transport s` of `Vibe.CoxeterTransport`.

Zero `sorry`, zero `axiom`, zero `native_decide`; the finite checks are `decide +kernel`, in chunks.
-/

set_option autoImplicit false

namespace Vibe

namespace Compute

namespace ReversibleCounter3434

open Generated

/-! ## The line map -/

/-- A port symbol: 0 empty, 1 `M`, 2 `W0`, 3 `W1`, 4 `W2`, 5 `F`, 6 `G`, 7 `H`, 8 `Fr`, 9 `Gr`, 10 `Hr`,
    11 `P`. -/
abbrev Sym := Fin 12

/-- The line map on symbol codes (plus, minus): `M` bounces, the walker turns `W0 → W1 → W2 → W0` while
    it crosses, a pulse streams on, nine two-particle involutions, identity on every other pair. -/
def lineRuleNat : Nat → Nat → Nat × Nat
  | 1, 0 => (0, 1)
  | 2, 0 => (0, 3)
  | 3, 0 => (0, 4)
  | 4, 0 => (2, 0)
  | a, 0 => (a, 0)
  | 0, 1 => (1, 0)
  | 0, 2 => (3, 0)
  | 0, 3 => (4, 0)
  | 0, 4 => (0, 2)
  | 0, b => (0, b)
  | 5, 1 => (2, 8)
  | 2, 8 => (5, 1)
  | 1, 5 => (8, 2)
  | 8, 2 => (1, 5)
  | 6, 3 => (1, 9)
  | 1, 9 => (6, 3)
  | 3, 6 => (9, 1)
  | 9, 1 => (3, 6)
  | 7, 1 => (3, 10)
  | 3, 10 => (7, 1)
  | 1, 7 => (10, 3)
  | 10, 3 => (1, 7)
  | 6, 4 => (1, 8)
  | 1, 8 => (6, 4)
  | 4, 6 => (8, 1)
  | 8, 1 => (4, 6)
  | 11, 1 => (1, 11)
  | 1, 11 => (11, 1)
  | a, b => (a, b)

/-- The inverse line map on symbol codes: the one-particle moves run backwards, every two-particle
    collision is its own inverse. -/
def lineRuleInvNat : Nat → Nat → Nat × Nat
  | 1, 0 => (0, 1)
  | 2, 0 => (4, 0)
  | 3, 0 => (0, 2)
  | 4, 0 => (0, 3)
  | a, 0 => (a, 0)
  | 0, 1 => (1, 0)
  | 0, 2 => (0, 4)
  | 0, 3 => (2, 0)
  | 0, 4 => (3, 0)
  | 0, b => (0, b)
  | a, b => lineRuleNat a b

/-- A symbol pair from a pair of codes (codes are below 12 on every pair the rule produces). -/
def toSyms (p : Nat × Nat) : Sym × Sym :=
  (⟨p.1 % 12, Nat.mod_lt _ (by decide)⟩, ⟨p.2 % 12, Nat.mod_lt _ (by decide)⟩)

/-- The line map `L` on one line, (plus, minus) to (plus, minus). -/
def lineMap (a b : Sym) : Sym × Sym := toSyms (lineRuleNat a.val b.val)

/-- The inverse line map. -/
def lineMapInv (a b : Sym) : Sym × Sym := toSyms (lineRuleInvNat a.val b.val)

/-- Whether a port is occupied. -/
def occ (a : Sym) : Nat := if a = 0 then 0 else 1

/-- A line table of the code: entry `12 a + b` codes the image `12 a' + b'`. -/
def lineTab (t : List Nat) (a b : Sym) : Sym × Sym :=
  let c := t.getD (12 * a.val + b.val) 0
  (⟨c / 12 % 12, Nat.mod_lt _ (by decide)⟩, ⟨c % 12, Nat.mod_lt _ (by decide)⟩)

/-- Bridge for `counterLineTable` and `counterLineInverseTable`: both have 144 entries, each below 144,
    and they are `lineMap` and `lineMapInv` on every symbol pair. -/
theorem gen_counter_line_eq :
    counterLineTable.length = 144 ∧ counterLineInverseTable.length = 144 ∧
    (∀ c ∈ counterLineTable, c < 144) ∧ (∀ c ∈ counterLineInverseTable, c < 144) ∧
    (∀ a b : Sym, lineTab counterLineTable a b = lineMap a b) ∧
    (∀ a b : Sym, lineTab counterLineInverseTable a b = lineMapInv a b) := by
  refine ⟨by decide +kernel, by decide +kernel, by decide +kernel, by decide +kernel,
    by decide +kernel, by decide +kernel⟩

/-- Headline: the line map is a bijection of the 144 symbol pairs, with two-sided inverse `lineMapInv`. -/
theorem thm_counter_line_bijective :
    (∀ a b : Sym, lineMapInv (lineMap a b).1 (lineMap a b).2 = (a, b)) ∧
    (∀ a b : Sym, lineMap (lineMapInv a b).1 (lineMapInv a b).2 = (a, b)) ∧
    Function.Bijective (fun p : Sym × Sym => lineMap p.1 p.2) := by
  have hl : ∀ a b : Sym, lineMapInv (lineMap a b).1 (lineMap a b).2 = (a, b) := by decide +kernel
  have hr : ∀ a b : Sym, lineMap (lineMapInv a b).1 (lineMapInv a b).2 = (a, b) := by decide +kernel
  refine ⟨hl, hr, Function.bijective_iff_has_inverse.mpr ⟨fun p => lineMapInv p.1 p.2, ?_, ?_⟩⟩
  · intro p; exact hl p.1 p.2
  · intro p; exact hr p.1 p.2

/-- Headline: the line map fixes the empty line. -/
theorem thm_counter_line_vacuum : lineMap 0 0 = (0, 0) := by decide +kernel

/-- Headline: the line map keeps the number of occupied ports of every line (every symbol carries tone
    `+1`, so it conserves the charge too). -/
theorem thm_counter_line_conserves :
    ∀ a b : Sym, occ (lineMap a b).1 + occ (lineMap a b).2 = occ a + occ b := by decide +kernel

/-- Headline: the line map commutes with swapping the two ports of a line, so it reads the same on every
    line in either orientation. -/
theorem thm_counter_line_reflection :
    ∀ a b : Sym, lineMap b a = ((lineMap a b).2, (lineMap a b).1) := by decide +kernel

/-! ## The lines and the frames -/

/-- Bridge for `counterLines`: the code's lines are the pairs `(s, opp s)` with `s < opp s`, in slot
    order, so the plus port of each line is its smaller slot. -/
theorem gen_counter_lines_eq :
    counterLines = ((List.finRange 24).filter (fun s => decide (s < oppSlot s))).map
      (fun s => (s.val, (oppSlot s).val)) := by
  decide +kernel

/-- Digit `k` of a packed frame code, base `2 ^ 32`, shifted by `2 ^ 31`. -/
def frameDigit (x k : Nat) : Int := ((x >>> (32 * k)) % 2 ^ 32 : Nat) - 2 ^ 31

/-- A frame from its packed code: entry `(i, j)` is `a + b √2`, `a` at digit `2 (5 i + j)`, `b` next. -/
def decodeFrame (x : Nat) : Mat5 :=
  fun i j => ⟨frameDigit x (2 * (5 * i.val + j.val)), frameDigit x (2 * (5 * i.val + j.val) + 1)⟩

/-- The code's transport frame `k_s`. -/
def counterFrame (s : Fin 24) : Mat5 := decodeFrame (counterFrameCodes.getD s.val 0)

/-- `transport a` with the reflection written through `twiceGramVecFast` (the same matrix, cheaper to
    evaluate). -/
private def transportCheap (a : Fin 24) : Mat5 :=
  mat5Mul (fun i j => ZSqrt2.sub (mat5Id i j) (ZSqrt2.mul (facetNormal a i)
    (twiceGramVecFast (facetNormal a) j))) centralInversion

private theorem transport_eq_cheap (a : Fin 24) : transport a = transportCheap a := by
  unfold transport faceReflection transportCheap
  congr 1
  funext i j
  show ZSqrt2.sub (mat5Id i j) (ZSqrt2.mul (facetNormal a i) (mat5Vec twiceGram (facetNormal a) j)) = _
  rw [mat5Vec_twiceGram_eq_fast]

private def frameAgrees (s : Fin 24) : Bool :=
  (List.finRange 5).all fun i => (List.finRange 5).all fun j =>
    decide (counterFrame s i j = transportCheap s i j)

private def frameAntipodal (s : Fin 24) : Bool :=
  (List.finRange 5).all fun i => (List.finRange 5).all fun j =>
    decide (mat5Mul (counterFrame s) (counterFrame (oppSlot s)) i j = mat5Id i j)

private def chunkAll (p : Fin 24 → Bool) (lo hi : Nat) : Bool :=
  (List.finRange 24).all fun s => !(lo ≤ s.val && s.val < hi) || p s

private theorem chunkAll_all (p : Fin 24 → Bool) (h0 : chunkAll p 0 6 = true) (h1 : chunkAll p 6 12 = true)
    (h2 : chunkAll p 12 18 = true) (h3 : chunkAll p 18 24 = true) : ∀ s, p s = true := by
  have key : ∀ lo hi, chunkAll p lo hi = true → ∀ s : Fin 24, lo ≤ s.val → s.val < hi → p s = true := by
    intro lo hi h s hlo hhi
    have := List.all_eq_true.1 h s (List.mem_finRange s)
    simpa [hlo, hhi] using this
  intro s
  have hs := s.isLt
  rcases Nat.lt_or_ge s.val 6 with ha | ha
  · exact key 0 6 h0 s (Nat.zero_le _) ha
  rcases Nat.lt_or_ge s.val 12 with hb | hb
  · exact key 6 12 h1 s ha hb
  rcases Nat.lt_or_ge s.val 18 with hc | hc
  · exact key 12 18 h2 s hb hc
  · exact key 18 24 h3 s hc hs

private theorem frames_agree_0 : chunkAll frameAgrees 0 6 = true := by decide +kernel
private theorem frames_agree_1 : chunkAll frameAgrees 6 12 = true := by decide +kernel
private theorem frames_agree_2 : chunkAll frameAgrees 12 18 = true := by decide +kernel
private theorem frames_agree_3 : chunkAll frameAgrees 18 24 = true := by decide +kernel

private theorem frames_antipodal_0 : chunkAll frameAntipodal 0 6 = true := by decide +kernel
private theorem frames_antipodal_1 : chunkAll frameAntipodal 6 12 = true := by decide +kernel
private theorem frames_antipodal_2 : chunkAll frameAntipodal 12 18 = true := by decide +kernel
private theorem frames_antipodal_3 : chunkAll frameAntipodal 18 24 = true := by decide +kernel

private theorem mat5_of_all (A B : Mat5)
    (h : ((List.finRange 5).all fun i => (List.finRange 5).all fun j => decide (A i j = B i j)) = true) :
    A = B := by
  funext i j
  simp only [List.all_eq_true, List.mem_finRange, true_implies, decide_eq_true_eq] at h
  exact h i j

/-- Bridge for `counterFrameCodes`: there are 24 codes, and the code's frame of every slot is exactly
    `transport s` of `Vibe.CoxeterTransport`, so the code's stream is `honeycombStream`. -/
theorem gen_counter_frames_eq :
    counterFrameCodes.length = 24 ∧ (∀ s : Fin 24, counterFrame s = transport s) := by
  refine ⟨by decide +kernel, fun s => ?_⟩
  rw [transport_eq_cheap]
  exact mat5_of_all _ _ (chunkAll_all frameAgrees frames_agree_0 frames_agree_1 frames_agree_2
    frames_agree_3 s)

/-- Headline: `k_s k_opp(s) = I` for all 24 slots, on the code's frames. -/
theorem thm_counter_frames_antipodal :
    ∀ s : Fin 24, mat5Mul (counterFrame s) (counterFrame (oppSlot s)) = mat5Id := fun s =>
  mat5_of_all _ _ (chunkAll_all frameAntipodal frames_antipodal_0 frames_antipodal_1 frames_antipodal_2
    frames_antipodal_3 s)

/-! ## The stream and the partitioned rule, on any cells -/

section Abstract

variable {M F α : Type}

/-- The stream `S` on cells `M` with slots `F`: port `s` of cell `g` moves to port `s` of cell `g k_s`,
    so `(S x)(h, s) = x(h k_opp(s), s)`. -/
def stream (mul : M → M → M) (k : F → M) (opp : F → F) (x : M → F → α) : M → F → α :=
  fun h s => x (mul h (k (opp s))) s

/-- The inverse stream: `(S⁻¹ y)(h, s) = y(h k_s, s)`. -/
def streamInv (mul : M → M → M) (k : F → M) (y : M → F → α) : M → F → α :=
  fun h s => y (mul h (k s)) s

/-- Headline: if `k_s k_opp(s) = 1` for every slot, the stream is a bijection of the configurations,
    `(S x)(g k_s, s) = x(g, s)`, and `streamInv` is its two-sided inverse. -/
theorem thm_stream_bijective (mul : M → M → M) (one : M)
    (assoc : ∀ a b c, mul (mul a b) c = mul a (mul b c)) (mulOne : ∀ a, mul a one = a)
    (opp : F → F) (oppOpp : ∀ s, opp (opp s) = s) (k : F → M) (hk : ∀ s, mul (k s) (k (opp s)) = one) :
    (∀ (x : M → F → α) g s, stream mul k opp x (mul g (k s)) s = x g s) ∧
    (∀ x : M → F → α, streamInv mul k (stream mul k opp x) = x) ∧
    (∀ x : M → F → α, stream mul k opp (streamInv mul k x) = x) ∧
    Function.Bijective (stream mul k opp : (M → F → α) → (M → F → α)) := by
  have hk' : ∀ s, mul (k (opp s)) (k s) = one := fun s => by simpa only [oppOpp] using hk (opp s)
  have h1 : ∀ (x : M → F → α) g s, stream mul k opp x (mul g (k s)) s = x g s := by
    intro x g s
    simp only [stream, assoc, hk, mulOne]
  have h2 : ∀ x : M → F → α, streamInv mul k (stream mul k opp x) = x := by
    intro x; funext h s; exact h1 x h s
  have h3 : ∀ x : M → F → α, stream mul k opp (streamInv mul k x) = x := by
    intro x; funext h s
    simp only [stream, streamInv, assoc, hk', mulOne]
  exact ⟨h1, h2, h3, Function.bijective_iff_has_inverse.mpr ⟨streamInv mul k, h2, h3⟩⟩

variable {σ : Type} [LinearOrder F]

/-- The line-local map of one cell: the line map `f` on each line `(s, opp s)` with `s < opp s`, read as
    (plus, minus). -/
def lineLocal (opp : F → F) (f : σ → σ → σ × σ) (v : F → σ) : F → σ :=
  fun s => if s < opp s then (f (v s) (v (opp s))).1 else (f (v (opp s)) (v s)).2

private theorem lineLocal_inverse (opp : F → F) (oppOpp : ∀ s, opp (opp s) = s) (oppNe : ∀ s, opp s ≠ s)
    (f g : σ → σ → σ × σ) (hgf : ∀ a b, g (f a b).1 (f a b).2 = (a, b)) (v : F → σ) :
    lineLocal opp g (lineLocal opp f v) = v := by
  funext s
  by_cases h : s < opp s
  · have h2 : ¬ opp s < s := lt_asymm h
    simp only [lineLocal, h, h2, oppOpp, ↓reduceIte, hgf]
  · have h3 : opp s < s := lt_of_le_of_ne (not_lt.mp h) (oppNe s)
    simp only [lineLocal, h, h3, oppOpp, ↓reduceIte, hgf]

/-- Headline: a partitioned rule, a line-local map on every cell followed by the stream, is a bijection
    of the configurations when the line map has a two-sided inverse `g` and `k_s k_opp(s) = 1`; its inverse
    is `g` line-locally after `S⁻¹`. -/
theorem thm_partitioned_bijective (mul : M → M → M) (one : M)
    (assoc : ∀ a b c, mul (mul a b) c = mul a (mul b c)) (mulOne : ∀ a, mul a one = a)
    (opp : F → F) (oppOpp : ∀ s, opp (opp s) = s) (oppNe : ∀ s, opp s ≠ s)
    (k : F → M) (hk : ∀ s, mul (k s) (k (opp s)) = one)
    (f g : σ → σ → σ × σ) (hgf : ∀ a b, g (f a b).1 (f a b).2 = (a, b))
    (hfg : ∀ a b, f (g a b).1 (g a b).2 = (a, b)) :
    let U : (M → F → σ) → (M → F → σ) := fun x => stream mul k opp (fun h => lineLocal opp f (x h))
    let V : (M → F → σ) → (M → F → σ) := fun y h => lineLocal opp g (streamInv mul k y h)
    (∀ x, V (U x) = x) ∧ (∀ y, U (V y) = y) ∧ Function.Bijective U := by
  intro U V
  obtain ⟨-, hs2, hs3, -⟩ := thm_stream_bijective (α := σ) mul one assoc mulOne opp oppOpp k hk
  have hl : ∀ x, V (U x) = x := by
    intro x
    funext h
    simp only [V, U, hs2]
    exact lineLocal_inverse opp oppOpp oppNe f g hgf (x h)
  have hr : ∀ y, U (V y) = y := by
    intro y
    simp only [V, U]
    have : (fun h => lineLocal opp f (lineLocal opp g (streamInv mul k y h))) = streamInv mul k y := by
      funext h
      exact lineLocal_inverse opp oppOpp oppNe g f hfg (streamInv mul k y h)
    rw [this, hs3]
  exact ⟨hl, hr, Function.bijective_iff_has_inverse.mpr ⟨V, hl, hr⟩⟩

end Abstract

/-! ## `U_rev` on the honeycomb -/

/-- `U_rev = S ∘ L` on configurations over the frames: the line map on every line of every cell, then the
    stream along the code's frames. -/
def uRev (x : Mat5 → Fin 24 → Sym) : Mat5 → Fin 24 → Sym :=
  stream mat5Mul counterFrame oppSlot (fun h => lineLocal oppSlot lineMap (x h))

/-- `U_rev⁻¹ = L⁻¹ ∘ S⁻¹`. -/
def uRevInv (y : Mat5 → Fin 24 → Sym) : Mat5 → Fin 24 → Sym :=
  fun h => lineLocal oppSlot lineMapInv (streamInv mat5Mul counterFrame y h)

private theorem mat5Mul_assoc (a b c : Mat5) : mat5Mul (mat5Mul a b) c = mat5Mul a (mat5Mul b c) := by
  apply Matrix.of.injective
  simp only [toMat5_mul, mul_assoc]

private theorem mat5Mul_id (a : Mat5) : mat5Mul a mat5Id = a := by
  apply Matrix.of.injective
  simp only [toMat5_mul, toMat5_id, mul_one]

/-- Headline: `U_rev` is a bijection of all configurations `Mat5 → Fin 24 → Sym`, with the two-sided
    inverse `uRevInv`. The stream is `honeycombStream` of `Vibe.CoxeterTransport` (`gen_counter_frames_eq`).
    This is the homogeneous rule only: the system with the origin controller on cell 0 is not a bijection. -/
theorem thm_counter_urev_bijective :
    (∀ x, uRevInv (uRev x) = x) ∧ (∀ y, uRev (uRevInv y) = y) ∧ Function.Bijective uRev ∧
    (∀ ψ : Mat5 → Fin 24 → Sym, stream mat5Mul counterFrame oppSlot ψ = honeycombStream ψ) := by
  have h := thm_partitioned_bijective (σ := Sym) mat5Mul mat5Id mat5Mul_assoc mat5Mul_id oppSlot
    (fun s => (thm_24_facets_geometry.2.1 s).1) (fun s => (thm_24_facets_geometry.2.1 s).2)
    counterFrame thm_counter_frames_antipodal lineMap lineMapInv thm_counter_line_bijective.1
    thm_counter_line_bijective.2.1
  refine ⟨h.1, h.2.1, h.2.2, fun ψ => ?_⟩
  funext g a
  simp only [stream, honeycombStream, gen_counter_frames_eq.2]

end ReversibleCounter3434

end Compute

end Vibe
