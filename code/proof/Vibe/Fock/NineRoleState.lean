module

public import Vibe.Fock.State
public import Vibe.Fock.Gates
public import Vibe.Fock.Beat
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Full 9-Role (`Fin 9`) Infinite-Honeycomb Quantum Fock Space & 8-Layer Beat

Upgrades the exact `ℤ[ζ_9][1/6]` infinite-`{3,4,3,4}` quantum Fock kernel (`Vibe.Fock.State`,
`Vibe.Fock.Gates`, `Vibe.Fock.Beat`) from `r : Bool` (2 roles) to the full **9 roles (`r : Fin 9`)**
of `test/universe.ts`:

- `SlotState9` (`empty | occ (s : Sign) (r : Fin 9)`), `FullDock9 := Fin 24 → SlotState9`,
  canonical sorted finite-excitation `HoneycombConfig9`, vacuum `v1Config9`, total charge
  `totalCharge9`, `18` per-(sign, role) counts `speciesCount9`, `216` line-species counts
  `lineSpeciesCount9` and parities `lineSpeciesParity9`, and exact global symmetries
  `C`, `R`, `P`, `CP`, `S`, `S⁻¹`.
- Full 9-role `FockUnitary` beat layers (`K9`, `D9`, `M_pair9`, `M_meet9`, `Φ_odd9`, `S9`)
  composing to `fockBeat9 = S9 ∘ Φ_odd9 ∘ D9 ∘ M_meet9 ∘ M_pair9 ∘ K9 ∘ D9 ∘ Φ_odd9`.
  In `M_meet9`, each of the `9` same-role like-sign antipodal pairs receives phase `ω` and each of
  the `36` unordered distinct-role like-sign antipodal pairs (`r₁ ≠ r₂` in `Fin 9`) evolves by the
  exact Eisenstein `2 × 2` unitary `(keep = ζ_6/2, swap = (ω - 1)/2)` (matching `test/universe.ts`
  verbatim).
- Four headline theorems (`thm_fock9_*`):
  1. `thm_fock9_embed2_isometry_and_compat`: Exact injective isometric embedding of the 2-role Fock
     space into the 9-role Fock space (`false ↦ 0, true ↦ 1`), commuting identically with vacuum,
     charge, `C / R / P / CP / S`, and the full 8-layer beat `fockBeat9`.
  2. `thm_fock9_beat_unitary_all_time`: Exact Scale-2 pairwise commutation
     (`[K9, M_pair9] = [K9, M_meet9] = [M_pair9, M_meet9] = 0`), all-time (`∀ t : Nat`) exact
     unitarity of `fockBeat9`, `|V_1⟩` stationarity, and exact `9` same-role / `36` distinct-role
     pair counts of `M_meet9`.
  3. `thm_fock9_charge_and_role_conservation`: Exact all-time conservation under `fockBeat9` of
     total charge `Q`, all `2 × 9 = 18` per-(sign, role) occupation counts, and all
     `12 × 2 × 9 = 216` `ℤ_2^{216}` line-species parities (even WITH `M_pair9` active!), plus all
     `216` integer line-species counts under the `M_pair`-inactive beat.
  4. `thm_fock9_lieb_robinson_and_tcpt`: Exact all-time 1-hop quantum Lieb-Robinson light-cone
     theorem (`∀ t : Nat`) and exact `T / CP / CPT` symmetries on the 9-role infinite honeycomb.

Zero `sorry`, zero `axiom`, zero `native_decide`, zero `open Classical`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe

/-! ## Section 1: 9-Role Single-Slot, Dock, & Infinite-Honeycomb Configuration Space -/

/-- Full 9-role single-slot Fock occupation state: empty vacuum `0` or `(sign, role : Fin 9)`. -/
inductive SlotState9 where
  | empty
  | occ (s : Sign) (r : Fin 9)
  deriving DecidableEq, Repr

def SlotState9.tone : SlotState9 → Tone
  | .empty => .zero
  | .occ s _ => s.toTone

def SlotState9.charge : SlotState9 → Int
  | .empty => 0
  | .occ s _ => s.value

def SlotState9.dual : SlotState9 → SlotState9
  | .empty => .empty
  | .occ s r => .occ s.dual r

/-- Species indicator `1` iff slot holds `(s, r)`, else `0`. -/
def SlotState9.speciesInd (s : Sign) (r : Fin 9) : SlotState9 → Int
  | .empty => 0
  | .occ s' r' => if s' = s ∧ r' = r then 1 else 0

private theorem slotState9_dual_dual (x : SlotState9) : x.dual.dual = x := by
  cases x with | empty => rfl | occ s _ => cases s <;> rfl

/-- Full 24-slot 9-role quantum dock state `Fin 24 → SlotState9`. -/
abbrev FullDock9 := Fin 24 → SlotState9

instance : DecidableEq FullDock9 := fun d₁ d₂ => decEqFin d₁ d₂

/-- Calm vacuum dock `v1FullDock9`: all 24 slots empty. -/
def v1FullDock9 : FullDock9 := fun _ => .empty

/-- Projection from `FullDock9` to `Vibe.Tone.DockState`. -/
def fullDock9ToDockState (d : FullDock9) : DockState := fun i => (d i).tone

/-- Exact integer charge of a 24-slot `FullDock9`. -/
def fullDock9Charge (d : FullDock9) : Int :=
  fockSumInt (List.finRange 24) (fun a => (d a).charge)

/-- Exact count of species `(s, r)` on a 24-slot `FullDock9`. -/
def fullDock9SpeciesCount (s : Sign) (r : Fin 9) (d : FullDock9) : Int :=
  fockSumInt (List.finRange 24) (fun a => (d a).speciesInd s r)

/-- Exact count of species `(s, r)` on antipodal line `l` of a 24-slot `FullDock9`. -/
def fullDock9LineSpeciesCount (l : Fin 12) (s : Sign) (r : Fin 9) (d : FullDock9) : Int :=
  (d (lineA l)).speciesInd s r + (d (lineB l)).speciesInd s r

/-- Slotwise charge conjugation `C`, antipodal reversal `R`, spatial parity `P`, and `CP` on `FullDock9`. -/
def conjFullDock9 (d : FullDock9) : FullDock9 := fun i => (d i).dual
def revFullDock9 (d : FullDock9) : FullDock9 := fun i => d (oppSlot i)
def parityFullDock9 (d : FullDock9) : FullDock9 := fun i => d (paritySlot i)
def cpFullDock9 (d : FullDock9) : FullDock9 := conjFullDock9 (parityFullDock9 d)

/-- Strict key-order predicate for canonical finite-excitation 9-role honeycomb maps. -/
def SortedEntries9 : List (Mat5 × FullDock9) → Prop
  | [] => True
  | (g, _) :: rest => (∀ p : Mat5 × FullDock9, p ∈ rest → mat5Lt g p.1 = true) ∧ SortedEntries9 rest

/-- Canonical finite-excitation 9-role configuration on the infinite `{3,4,3,4}` honeycomb. -/
structure HoneycombConfig9 where
  entries : List (Mat5 × FullDock9)
  sorted : SortedEntries9 entries
  nonEmpty : ∀ p : Mat5 × FullDock9, p ∈ entries → p.2 ≠ v1FullDock9

-- [helper]
theorem honeycombConfig9_eq_iff (c₁ c₂ : HoneycombConfig9) :
    c₁ = c₂ ↔ c₁.entries = c₂.entries := by
  cases c₁; cases c₂; simp

instance : DecidableEq HoneycombConfig9 := fun c₁ c₂ =>
  if h : c₁.entries = c₂.entries then
    isTrue ((honeycombConfig9_eq_iff c₁ c₂).mpr h)
  else
    isFalse (fun heq => h ((honeycombConfig9_eq_iff c₁ c₂).mp heq))

/-- Global calm vacuum 9-role configuration `v1Config9`. -/
def v1Config9 : HoneycombConfig9 := ⟨[], trivial, fun _ h => nomatch h⟩

/-- Lookup dock state at cell `g : Mat5` (`v1FullDock9` if unlisted). -/
def lookupEntries9 (g : Mat5) : List (Mat5 × FullDock9) → FullDock9
  | [] => v1FullDock9
  | (k, d) :: rest => if k = g then d else lookupEntries9 g rest

def HoneycombConfig9.lookup (c : HoneycombConfig9) (g : Mat5) : FullDock9 :=
  lookupEntries9 g c.entries

def HoneycombConfig9.activeDocks (c : HoneycombConfig9) : List Mat5 :=
  c.entries.map Prod.fst

private theorem mat5Lt_irrefl9 (g : Mat5) : mat5Lt g g = false := by
  have h1 : ∀ xs : List Int, listIntLt xs xs = false := by
    intro xs; induction xs with
    | nil => rfl
    | cons x r ih => simp only [listIntLt, ite_eq_right (by omega : ¬ x < x), ih]
  exact h1 (mat5Key g)

private theorem mat5Lt_trans9 (g₁ g₂ g₃ : Mat5)
    (h1 : mat5Lt g₁ g₂ = true) (h2 : mat5Lt g₂ g₃ = true) : mat5Lt g₁ g₃ = true := by
  have hAux : ∀ xs ys zs : List Int, listIntLt xs ys = true → listIntLt ys zs = true → listIntLt xs zs = true := by
    intro xs; induction xs with
    | nil => intro _ _ h _; simp [listIntLt] at h
    | cons x xr ih =>
      intro ys zs h1 h2
      cases ys with
      | nil => simp [listIntLt] at h1
      | cons y yr =>
        cases zs with
        | nil => simp [listIntLt] at h2
        | cons z zr =>
          simp only [listIntLt] at h1 h2 ⊢
          split_ifs at h1 h2 ⊢
          all_goals first | omega | exact ih yr zr h1 h2
  exact hAux (mat5Key g₁) (mat5Key g₂) (mat5Key g₃) h1 h2

private theorem mat5Key_inj9 (g₁ g₂ : Mat5) (h : mat5Key g₁ = mat5Key g₂) : g₁ = g₂ := by
  have hVec : ∀ u v : Vec5, vec5Key u = vec5Key v → u = v := by
    intro u v hv; unfold vec5Key at hv; simp only [List.cons.injEq] at hv
    rcases hv with ⟨h0a, h0b, h1a, h1b, h2a, h2b, h3a, h3b, h4a, h4b, _⟩
    funext i; fin_cases i <;> exact ZSqrt2.ext (by assumption) (by assumption)
  unfold mat5Key at h
  have ⟨h0123, h4⟩ := List.append_inj h rfl
  have ⟨h012, h3⟩ := List.append_inj h0123 rfl
  have ⟨h01, h2⟩ := List.append_inj h012 rfl
  have ⟨h0, h1⟩ := List.append_inj h01 rfl
  funext i; fin_cases i
  · exact hVec _ _ h0
  · exact hVec _ _ h1
  · exact hVec _ _ h2
  · exact hVec _ _ h3
  · exact hVec _ _ h4

private theorem mat5Lt_trichotomy9 (g₁ g₂ : Mat5) :
    mat5Lt g₁ g₂ = true ∨ g₁ = g₂ ∨ mat5Lt g₂ g₁ = true := by
  have hAux : ∀ xs ys : List Int, xs.length = ys.length →
      listIntLt xs ys = true ∨ xs = ys ∨ listIntLt ys xs = true := by
    intro xs; induction xs with
    | nil => intro ys hl; cases ys with | nil => exact Or.inr (Or.inl rfl) | cons _ _ => simp at hl
    | cons x xr ih =>
      intro ys hl; cases ys with
      | nil => simp at hl
      | cons y yr =>
        simp only [List.length_cons] at hl
        if hxy : x < y then exact Or.inl (by simp [listIntLt, hxy])
        else if hyx : y < x then exact Or.inr (Or.inr (by simp [listIntLt, hyx]))
        else
          have hEq : x = y := by omega
          rcases ih yr (by omega) with h1 | h2 | h3
          · exact Or.inl (by simp [listIntLt, hxy, hyx, h1])
          · exact Or.inr (Or.inl (by rw [hEq, h2]))
          · exact Or.inr (Or.inr (by simp [listIntLt, hyx, hxy, h3]))
  rcases hAux (mat5Key g₁) (mat5Key g₂) rfl with h1 | h2 | h3
  · exact Or.inl h1
  · exact Or.inr (Or.inl (mat5Key_inj9 g₁ g₂ h2))
  · exact Or.inr (Or.inr h3)

private theorem lookupEntries9_not_lt (g : Mat5) (es : List (Mat5 × FullDock9))
    (hgt : ∀ p : Mat5 × FullDock9, p ∈ es → mat5Lt g p.1 = true) :
    lookupEntries9 g es = v1FullDock9 := by
  induction es with
  | nil => rfl
  | cons p rest ih =>
    cases p with | mk k d =>
    simp only [lookupEntries9]
    have hlt := hgt (k, d) (List.Mem.head rest)
    have hne : k ≠ g := fun heq => by rw [heq, mat5Lt_irrefl9] at hlt; exact Bool.noConfusion hlt
    rw [ite_eq_right hne]
    exact ih (fun q hq => hgt q (List.Mem.tail _ hq))

-- [helper]
theorem honeycombConfig9_ext (c₁ c₂ : HoneycombConfig9)
    (h : ∀ g : Mat5, c₁.lookup g = c₂.lookup g) : c₁ = c₂ := by
  apply (honeycombConfig9_eq_iff c₁ c₂).mpr
  have hAux : ∀ es₁ es₂ : List (Mat5 × FullDock9), SortedEntries9 es₁ → SortedEntries9 es₂ →
      (∀ p, p ∈ es₁ → p.2 ≠ v1FullDock9) → (∀ p, p ∈ es₂ → p.2 ≠ v1FullDock9) →
      (∀ g, lookupEntries9 g es₁ = lookupEntries9 g es₂) → es₁ = es₂ := by
    intro es₁; induction es₁ with
    | nil =>
      intro es₂ _ _ _ hne₂ hlk
      cases es₂ with
      | nil => rfl
      | cons p rest =>
        cases p with | mk k d =>
        have h0 := hlk k; simp [lookupEntries9] at h0
        exact absurd h0.symm (hne₂ (k, d) (List.Mem.head rest))
    | cons p₁ r₁ ih =>
      intro es₂ hs₁ hs₂ hne₁ hne₂ hlk
      cases p₁ with | mk k₁ d₁ =>
      cases es₂ with
      | nil =>
        have h0 := hlk k₁; simp [lookupEntries9] at h0
        exact absurd h0 (hne₁ (k₁, d₁) (List.Mem.head r₁))
      | cons p₂ r₂ =>
        cases p₂ with | mk k₂ d₂ =>
        rcases mat5Lt_trichotomy9 k₁ k₂ with hlt | heq | hgt
        · have h0 := hlk k₁
          have hne12 : k₂ ≠ k₁ := fun e => by rw [e, mat5Lt_irrefl9] at hlt; exact Bool.noConfusion hlt
          simp only [lookupEntries9, ite_true, ite_eq_right hne12] at h0
          rw [lookupEntries9_not_lt k₁ r₂ (fun q hq => mat5Lt_trans9 k₁ k₂ q.1 hlt (hs₂.1 q hq))] at h0
          exact absurd h0 (hne₁ (k₁, d₁) (List.Mem.head r₁))
        · subst heq
          have hd : d₁ = d₂ := by simpa [lookupEntries9] using hlk k₁
          have hr : r₁ = r₂ := by
            apply ih r₂ hs₁.2 hs₂.2 (fun q hq => hne₁ q (List.Mem.tail _ hq)) (fun q hq => hne₂ q (List.Mem.tail _ hq))
            intro g
            if hgk : k₁ = g then
              subst hgk; rw [lookupEntries9_not_lt k₁ r₁ hs₁.1, lookupEntries9_not_lt k₁ r₂ hs₂.1]
            else
              simpa [lookupEntries9, hgk] using hlk g
          rw [hd, hr]
        · have h0 := hlk k₂
          have hne21 : k₁ ≠ k₂ := fun e => by rw [e, mat5Lt_irrefl9] at hgt; exact Bool.noConfusion hgt
          simp only [lookupEntries9, ite_true, ite_eq_right hne21] at h0
          rw [lookupEntries9_not_lt k₂ r₁ (fun q hq => mat5Lt_trans9 k₂ k₁ q.1 hgt (hs₁.1 q hq))] at h0
          exact absurd h0.symm (hne₂ (k₂, d₂) (List.Mem.head r₂))
  exact hAux c₁.entries c₂.entries c₁.sorted c₂.sorted c₁.nonEmpty c₂.nonEmpty h

-- [helper]
theorem activeDocks9_nodup (c : HoneycombConfig9) : IsNodup c.activeDocks := by
  unfold HoneycombConfig9.activeDocks
  have hAux : ∀ es : List (Mat5 × FullDock9), SortedEntries9 es → IsNodup (es.map Prod.fst) := by
    intro es hs; induction es with
    | nil => exact IsNodup.nil
    | cons p rest ih =>
      cases p with | mk k d =>
      refine IsNodup.cons (fun hm => ?_) (ih hs.2)
      obtain ⟨q, hq, hqk⟩ := List.mem_map.mp hm
      have hlt := hs.1 q hq; rw [hqk, mat5Lt_irrefl9] at hlt; exact Bool.noConfusion hlt
  exact hAux c.entries c.sorted

-- [helper]
theorem mem_activeDocks9_iff (c : HoneycombConfig9) (g : Mat5) :
    g ∈ c.activeDocks ↔ c.lookup g ≠ v1FullDock9 := by
  unfold HoneycombConfig9.activeDocks HoneycombConfig9.lookup
  have hAux : ∀ es : List (Mat5 × FullDock9), SortedEntries9 es → (∀ p, p ∈ es → p.2 ≠ v1FullDock9) →
      (g ∈ es.map Prod.fst ↔ lookupEntries9 g es ≠ v1FullDock9) := by
    intro es hs hne; induction es with
    | nil => simp [lookupEntries9]
    | cons p rest ih =>
      cases p with | mk k d =>
      simp only [List.map, lookupEntries9, List.mem_cons]
      split_ifs with hkg
      · subst hkg; simp [hne (k, d) (List.Mem.head rest)]
      · have hih := ih hs.2 (fun q hq => hne q (List.Mem.tail _ hq)); simp [Ne.symm hkg, hih]
  exact hAux c.entries c.sorted c.nonEmpty

def setEntries9 (g : Mat5) (d : FullDock9) : List (Mat5 × FullDock9) → List (Mat5 × FullDock9)
  | [] => if d = v1FullDock9 then [] else [(g, d)]
  | (k, dk) :: rest =>
    if mat5Lt g k then
      if d = v1FullDock9 then (k, dk) :: rest else (g, d) :: (k, dk) :: rest
    else if k = g then
      if d = v1FullDock9 then rest else (g, d) :: rest
    else
      (k, dk) :: setEntries9 g d rest

private theorem mem_setEntries9_keys (g : Mat5) (d : FullDock9) (es : List (Mat5 × FullDock9))
    (p : Mat5 × FullDock9) (hp : p ∈ setEntries9 g d es) :
    p.1 = g ∨ ∃ q : Mat5 × FullDock9, q ∈ es ∧ q.1 = p.1 := by
  induction es with
  | nil =>
    simp only [setEntries9] at hp; split_ifs at hp
    · cases hp
    · simp only [List.mem_singleton] at hp; left; rw [hp]
  | cons q rest ih =>
    cases q with | mk k dk =>
    simp only [setEntries9] at hp; split_ifs at hp
    · exact Or.inr ⟨p, hp, rfl⟩
    · rcases List.mem_cons.mp hp with rfl | h'; exact Or.inl rfl; exact Or.inr ⟨p, h', rfl⟩
    · exact Or.inr ⟨p, List.Mem.tail _ hp, rfl⟩
    · rcases List.mem_cons.mp hp with rfl | h'; exact Or.inl rfl; exact Or.inr ⟨p, List.Mem.tail _ h', rfl⟩
    · rcases List.mem_cons.mp hp with rfl | h'
      · exact Or.inr ⟨(k, dk), List.Mem.head _, rfl⟩
      · rcases ih h' with h1 | ⟨q', hq', hq'p⟩
        · exact Or.inl h1
        · exact Or.inr ⟨q', List.Mem.tail _ hq', hq'p⟩

-- [helper]
theorem setEntries9_sorted (g : Mat5) (d : FullDock9) (es : List (Mat5 × FullDock9))
    (hs : SortedEntries9 es) : SortedEntries9 (setEntries9 g d es) := by
  induction es with
  | nil => simp only [setEntries9]; by_cases hd : d = v1FullDock9 <;> simp [hd, SortedEntries9]
  | cons q rest ih =>
    cases q with | mk k dk =>
    simp only [setEntries9]; split_ifs with hlt hd hkg hd'
    · exact hs
    · refine ⟨fun p hp => ?_, hs⟩
      cases hp with | head => exact hlt | tail _ h' => exact mat5Lt_trans9 g k p.1 hlt (hs.1 p h')
    · exact hs.2
    · subst hkg; exact ⟨hs.1, hs.2⟩
    · have hklg : mat5Lt k g = true := by
        rcases mat5Lt_trichotomy9 g k with h1 | h2 | h3
        · exact absurd h1 hlt
        · exact absurd h2.symm hkg
        · exact h3
      refine ⟨fun p hp => ?_, ih hs.2⟩
      rcases mem_setEntries9_keys g d rest p hp with hpg | ⟨q', hq', hq'p⟩
      · exact hpg ▸ hklg
      · exact hq'p ▸ hs.1 q' hq'

-- [helper]
theorem setEntries9_nonEmpty (g : Mat5) (d : FullDock9) (es : List (Mat5 × FullDock9))
    (hne : ∀ p, p ∈ es → p.2 ≠ v1FullDock9) :
    ∀ p, p ∈ setEntries9 g d es → p.2 ≠ v1FullDock9 := by
  induction es with
  | nil =>
    intro p hp; simp only [setEntries9] at hp; split_ifs at hp with hd
    · cases hp
    · simp only [List.mem_singleton] at hp; rw [hp]; exact hd
  | cons q rest ih =>
    cases q with | mk k dk =>
    intro p hp; simp only [setEntries9] at hp; split_ifs at hp with hlt hd hkg hd'
    · exact hne p hp
    · rcases List.mem_cons.mp hp with rfl | h'; exact hd; exact hne p h'
    · exact hne p (List.Mem.tail _ hp)
    · rcases List.mem_cons.mp hp with rfl | h'; exact hd'; exact hne p (List.Mem.tail _ h')
    · rcases List.mem_cons.mp hp with rfl | h'
      · exact hne (k, dk) (List.Mem.head _)
      · exact ih (fun r hr => hne r (List.Mem.tail _ hr)) p h'

private theorem lookupEntries9_setEntries9 (g h : Mat5) (d : FullDock9) (es : List (Mat5 × FullDock9))
    (hs : SortedEntries9 es) :
    lookupEntries9 h (setEntries9 g d es) = if h = g then d else lookupEntries9 h es := by
  induction es with
  | nil =>
    simp only [setEntries9]
    by_cases hd : d = v1FullDock9 <;> by_cases hhg : h = g
    · simp [hd, hhg, lookupEntries9]
    · simp [hd, hhg, lookupEntries9]
    · subst hhg; simp [hd, lookupEntries9]
    · simp [hd, hhg, Ne.symm hhg, lookupEntries9]
  | cons q rest ih =>
    cases q with | mk k dk =>
    simp only [setEntries9]
    by_cases hlt : mat5Lt g k = true
    · rw [ite_eq_left hlt]
      by_cases hd : d = v1FullDock9
      · rw [ite_eq_left hd]
        by_cases hhg : h = g
        · subst hhg
          have hne : k ≠ h := fun e => by rw [e, mat5Lt_irrefl9] at hlt; exact Bool.noConfusion hlt
          simp only [lookupEntries9, ite_true, ite_eq_right hne, hd]
          exact lookupEntries9_not_lt h rest (fun p hp => mat5Lt_trans9 h k p.1 hlt (hs.1 p hp))
        · simp [hhg]
      · rw [ite_eq_right hd]; simp only [lookupEntries9]
        by_cases hhg : h = g
        · subst hhg; simp
        · simp [hhg, Ne.symm hhg]
    · rw [ite_eq_right hlt]
      by_cases hkg : k = g
      · subst hkg; rw [ite_eq_left rfl]
        by_cases hd : d = v1FullDock9
        · rw [ite_eq_left hd]
          by_cases hhg : h = k
          · subst hhg; rw [ite_eq_left rfl, hd]; exact lookupEntries9_not_lt h rest hs.1
          · simp [hhg, Ne.symm hhg, lookupEntries9]
        · rw [ite_eq_right hd]
          by_cases hhg : h = k
          · subst hhg; simp only [lookupEntries9, ite_true]
          · simp only [lookupEntries9, ite_eq_right (Ne.symm hhg), ite_eq_right hhg]
      · rw [ite_eq_right hkg]
        by_cases hkh : k = h
        · subst hkh; simp only [lookupEntries9, ite_true, ite_eq_right hkg]
        · simp only [lookupEntries9, ite_eq_right hkh]; exact ih hs.2

def HoneycombConfig9.setDock (c : HoneycombConfig9) (g : Mat5) (d : FullDock9) : HoneycombConfig9 :=
  ⟨setEntries9 g d c.entries, setEntries9_sorted g d c.entries c.sorted,
   setEntries9_nonEmpty g d c.entries c.nonEmpty⟩

-- [helper]
theorem lookup_setDock9 (c : HoneycombConfig9) (g h : Mat5) (d : FullDock9) :
    (c.setDock g d).lookup h = if h = g then d else c.lookup h :=
  lookupEntries9_setEntries9 g h d c.entries c.sorted

-- [helper]
theorem setDock9_lookup_self (c : HoneycombConfig9) (g : Mat5) :
    c.setDock g (c.lookup g) = c := by
  apply honeycombConfig9_ext; intro h; rw [lookup_setDock9]; split_ifs with hhg <;> simp_all

-- [helper]
theorem setDock9_setDock9_same (c : HoneycombConfig9) (g : Mat5) (d₁ d₂ : FullDock9) :
    (c.setDock g d₁).setDock g d₂ = c.setDock g d₂ := by
  apply honeycombConfig9_ext; intro h; simp only [lookup_setDock9]; split_ifs <;> rfl

-- [helper]
theorem setDock9_setDock9_comm (c : HoneycombConfig9) (g₁ g₂ : Mat5) (d₁ d₂ : FullDock9) (hne : g₁ ≠ g₂) :
    (c.setDock g₁ d₁).setDock g₂ d₂ = (c.setDock g₂ d₂).setDock g₁ d₁ := by
  apply honeycombConfig9_ext; intro h; simp only [lookup_setDock9]; split_ifs <;> simp_all

private theorem sortedEntries9_map_fst_eq (es₁ es₂ : List (Mat5 × FullDock9))
    (hs₁ : SortedEntries9 es₁) (hs₂ : SortedEntries9 es₂)
    (hm : ∀ k : Mat5, k ∈ es₁.map Prod.fst ↔ k ∈ es₂.map Prod.fst) :
    es₁.map Prod.fst = es₂.map Prod.fst := by
  induction es₁ generalizing es₂ with
  | nil => cases es₂ with | nil => rfl | cons p _ => cases (hm p.1).mpr (List.Mem.head _)
  | cons p₁ r₁ ih =>
    cases p₁ with | mk k₁ _ =>
    cases es₂ with
    | nil => cases (hm k₁).mp (List.Mem.head _)
    | cons p₂ r₂ =>
      cases p₂ with | mk k₂ _ =>
      simp only [List.map]
      have h12 : k₁ = k₂ := by
        cases (hm k₁).mp (List.Mem.head _) with
        | head => rfl
        | tail _ h1r =>
          obtain ⟨q2, hq2, hq2k⟩ := List.mem_map.mp h1r
          have hlt1 : mat5Lt k₂ k₁ = true := hq2k ▸ hs₂.1 q2 hq2
          cases (hm k₂).mpr (List.Mem.head _) with
          | head => rfl
          | tail _ h2r =>
            obtain ⟨q1, hq1, hq1k⟩ := List.mem_map.mp h2r
            have hlt2 : mat5Lt k₁ k₂ = true := hq1k ▸ hs₁.1 q1 hq1
            have hc := mat5Lt_trans9 k₁ k₂ k₁ hlt2 hlt1
            rw [mat5Lt_irrefl9] at hc; exact Bool.noConfusion hc
      subst h12
      apply congrArg (List.cons k₁)
      apply ih r₂ hs₁.2 hs₂.2
      intro k; constructor
      · intro hk
        have hne : k ≠ k₁ := fun heq => by
          obtain ⟨q1, hq1, hq1k⟩ := List.mem_map.mp hk
          have hlt := hs₁.1 q1 hq1; rw [hq1k, heq, mat5Lt_irrefl9] at hlt; exact Bool.noConfusion hlt
        cases (hm k).mp (List.Mem.tail _ hk) with | head => exact absurd rfl hne | tail _ h' => exact h'
      · intro hk
        have hne : k ≠ k₁ := fun heq => by
          obtain ⟨q2, hq2, hq2k⟩ := List.mem_map.mp hk
          have hlt := hs₂.1 q2 hq2; rw [hq2k, heq, mat5Lt_irrefl9] at hlt; exact Bool.noConfusion hlt
        cases (hm k).mpr (List.Mem.tail _ hk) with | head => exact absurd rfl hne | tail _ h' => exact h'

-- [helper]
theorem activeDocks9_setDock_eq (c : HoneycombConfig9) (g : Mat5) (d : FullDock9)
    (hSame : d = v1FullDock9 ↔ c.lookup g = v1FullDock9) :
    (c.setDock g d).activeDocks = c.activeDocks := by
  apply sortedEntries9_map_fst_eq (c.setDock g d).entries c.entries (c.setDock g d).sorted c.sorted
  intro h; change h ∈ (c.setDock g d).activeDocks ↔ h ∈ c.activeDocks
  rw [mem_activeDocks9_iff, mem_activeDocks9_iff, lookup_setDock9]
  split_ifs with hhg
  · subst hhg; exact not_congr hSame
  · rfl

def ofSites9 (cand : List Mat5) (f : Mat5 → FullDock9) : HoneycombConfig9 :=
  cand.foldl (fun acc g => acc.setDock g (f g)) v1Config9

private theorem lookup_ofSites9_foldl (cand : List Mat5) (f : Mat5 → FullDock9)
    (init : HoneycombConfig9) (g : Mat5) :
    (cand.foldl (fun acc k => acc.setDock k (f k)) init).lookup g =
      if memBool g cand then f g else init.lookup g := by
  induction cand generalizing init with
  | nil => rfl
  | cons k rest ih =>
    simp only [List.foldl, ih, memBool]
    by_cases hkg : k = g
    · subst hkg; by_cases hm : memBool k rest = true <;> simp [hm, lookup_setDock9]
    · by_cases hm : memBool g rest = true <;> simp [hkg, Ne.symm hkg, hm, lookup_setDock9]

-- [helper]
theorem lookup_ofSites9 (cand : List Mat5) (f : Mat5 → FullDock9)
    (hvan : ∀ g : Mat5, g ∉ cand → f g = v1FullDock9) (g : Mat5) :
    (ofSites9 cand f).lookup g = f g := by
  unfold ofSites9; rw [lookup_ofSites9_foldl]
  cases hm : memBool g cand with
  | true => rfl
  | false =>
    change v1FullDock9 = f g
    exact (hvan g (fun hmem => by rw [(memBool_eq_true_iff g cand).mpr hmem] at hm; exact Bool.noConfusion hm)).symm

/-! ### Conserved Additive & Parity Charges on `HoneycombConfig9` -/

/-- Generic additive dock-functional sum over active docks of `c : HoneycombConfig9`. -/
def sumActiveDock9 (f : FullDock9 → Int) (c : HoneycombConfig9) : Int :=
  fockSumInt c.activeDocks (fun g => f (c.lookup g))

def totalCharge9 (c : HoneycombConfig9) : Int := sumActiveDock9 fullDock9Charge c
def speciesCount9 (s : Sign) (r : Fin 9) (c : HoneycombConfig9) : Int :=
  sumActiveDock9 (fullDock9SpeciesCount s r) c
def lineSpeciesCount9 (l : Fin 12) (s : Sign) (r : Fin 9) (c : HoneycombConfig9) : Int :=
  sumActiveDock9 (fullDock9LineSpeciesCount l s r) c
def lineSpeciesParity9 (l : Fin 12) (s : Sign) (r : Fin 9) (c : HoneycombConfig9) : Bool :=
  (lineSpeciesCount9 l s r c % 2 == 1)

private theorem sumActiveDock9_over_superset (f : FullDock9 → Int) (hf0 : f v1FullDock9 = 0)
    (c : HoneycombConfig9) (V : List Mat5) (hnd : IsNodup V) (hsub : ∀ g, g ∈ c.activeDocks → g ∈ V) :
    sumActiveDock9 f c = fockSumInt V (fun g => f (c.lookup g)) := by
  unfold sumActiveDock9
  refine fockSumInt_subset_eq c.activeDocks V (fun g => f (c.lookup g)) (activeDocks9_nodup c) hnd hsub ?_
  intro g _ hgNot
  have hEmpty : c.lookup g = v1FullDock9 :=
    if h : c.lookup g = v1FullDock9 then h else absurd ((mem_activeDocks9_iff c g).mpr h) hgNot
  rw [hEmpty, hf0]

private theorem sumActiveDock9_setDock_eq (f : FullDock9 → Int) (hf0 : f v1FullDock9 = 0)
    (c : HoneycombConfig9) (g : Mat5) (d : FullDock9) (hSame : f d = f (c.lookup g)) :
    sumActiveDock9 f (c.setDock g d) = sumActiveDock9 f c := by
  let V := nodupUnion c.activeDocks (g :: (c.setDock g d).activeDocks)
  have hVnd : IsNodup V := isNodup_nodupUnion (activeDocks9_nodup c) _
  rw [sumActiveDock9_over_superset f hf0 (c.setDock g d) V hVnd
        (fun x hx => (mem_nodupUnion _ _ x).mpr (Or.inr (List.Mem.tail g hx))),
      sumActiveDock9_over_superset f hf0 c V hVnd
        (fun x hx => (mem_nodupUnion _ _ x).mpr (Or.inl hx))]
  refine fockSumInt_congr V _ _ fun x _ => ?_
  rw [lookup_setDock9]; split_ifs with hxg <;> simp_all

private theorem sumActiveDock9_setDock_mod2 (f : FullDock9 → Int) (hf0 : f v1FullDock9 = 0)
    (c : HoneycombConfig9) (g : Mat5) (d : FullDock9) (hSame : f d % 2 = f (c.lookup g) % 2) :
    sumActiveDock9 f (c.setDock g d) % 2 = sumActiveDock9 f c % 2 := by
  let V := nodupUnion c.activeDocks (g :: (c.setDock g d).activeDocks)
  have hVnd : IsNodup V := isNodup_nodupUnion (activeDocks9_nodup c) _
  rw [sumActiveDock9_over_superset f hf0 (c.setDock g d) V hVnd
        (fun x hx => (mem_nodupUnion _ _ x).mpr (Or.inr (List.Mem.tail g hx))),
      sumActiveDock9_over_superset f hf0 c V hVnd
        (fun x hx => (mem_nodupUnion _ _ x).mpr (Or.inl hx))]
  have hAux : ∀ (xs : List Mat5) (u v : Mat5 → Int),
      (∀ x, x ∈ xs → u x % 2 = v x % 2) → fockSumInt xs u % 2 = fockSumInt xs v % 2 := by
    intro xs; induction xs with
    | nil => intro _ _ _; rfl
    | cons x r ih =>
      intro u v h; simp only [fockSumInt]
      have h1 := h x (List.Mem.head r)
      have h2 := ih u v (fun y hy => h y (List.Mem.tail x hy))
      omega
  refine hAux V _ _ fun x _ => ?_
  rw [lookup_setDock9]; split_ifs with hxg
  · subst hxg; exact hSame
  · rfl

private theorem fullDock9Charge_v1 : fullDock9Charge v1FullDock9 = 0 := by decide
private theorem fullDock9SpeciesCount_v1 (s : Sign) (r : Fin 9) :
    fullDock9SpeciesCount s r v1FullDock9 = 0 := by
  unfold fullDock9SpeciesCount
  exact fockSumInt_zero_of_all_zero _ _ (fun _ _ => rfl)
private theorem fullDock9LineSpeciesCount_v1 (l : Fin 12) (s : Sign) (r : Fin 9) :
    fullDock9LineSpeciesCount l s r v1FullDock9 = 0 := rfl

/-! ### Global Configuration Maps (`S9`, `S9⁻¹`, `R9`, `C9`, `P9`, `CP9`) -/

def streamConfig9 (c : HoneycombConfig9) : HoneycombConfig9 :=
  let cand := flatMapList (fun g => (List.finRange 24).map (fun a => mat5Mul g (transport a))) c.activeDocks
  ofSites9 cand (fun g a => c.lookup (mat5Mul g (transport (oppSlot a))) a)

def streamConfigInv9 (c : HoneycombConfig9) : HoneycombConfig9 :=
  let cand := flatMapList (fun g => (List.finRange 24).map (fun a => mat5Mul g (transport (oppSlot a)))) c.activeDocks
  ofSites9 cand (fun g a => c.lookup (mat5Mul g (transport a)) a)

def revConfig9 (c : HoneycombConfig9) : HoneycombConfig9 :=
  ofSites9 c.activeDocks (fun g => revFullDock9 (c.lookup g))

def conjConfig9 (c : HoneycombConfig9) : HoneycombConfig9 :=
  ofSites9 c.activeDocks (fun g => conjFullDock9 (c.lookup g))

def parityConfig9 (c : HoneycombConfig9) : HoneycombConfig9 :=
  ofSites9 (c.activeDocks.map conjMatP) (fun g => parityFullDock9 (c.lookup (conjMatP g)))

def cpConfig9 (c : HoneycombConfig9) : HoneycombConfig9 := conjConfig9 (parityConfig9 c)

-- [helper]
theorem lookup_streamConfig9 (c : HoneycombConfig9) (g : Mat5) (a : Fin 24) :
    (streamConfig9 c).lookup g a = c.lookup (mat5Mul g (transport (oppSlot a))) a := by
  unfold streamConfig9
  have hvan : ∀ x : Mat5,
      x ∉ flatMapList (fun k => (List.finRange 24).map (fun b => mat5Mul k (transport b))) c.activeDocks →
      (fun b => c.lookup (mat5Mul x (transport (oppSlot b))) b) = v1FullDock9 := by
    intro x hx; funext b; by_contra hb
    have hAct : mat5Mul x (transport (oppSlot b)) ∈ c.activeDocks :=
      (mem_activeDocks9_iff c _).mpr (fun h0 => hb (congrFun h0 b))
    have hBack : mat5Mul (mat5Mul x (transport (oppSlot b))) (transport b) = x := by
      rw [fb_mat5Mul_assoc, transport_inv_left b, fb_mat5Mul_id_right]
    exact hx ((mem_flatMapList_iff _ _ x).mpr ⟨_, hAct, List.mem_map.mpr ⟨b, mem_finRange24 b, hBack⟩⟩)
  exact congrFun (lookup_ofSites9 _ _ hvan g) a

-- [helper]
theorem lookup_streamConfigInv9 (c : HoneycombConfig9) (g : Mat5) (a : Fin 24) :
    (streamConfigInv9 c).lookup g a = c.lookup (mat5Mul g (transport a)) a := by
  unfold streamConfigInv9
  have hvan : ∀ x : Mat5,
      x ∉ flatMapList (fun k => (List.finRange 24).map (fun b => mat5Mul k (transport (oppSlot b)))) c.activeDocks →
      (fun b => c.lookup (mat5Mul x (transport b)) b) = v1FullDock9 := by
    intro x hx; funext b; by_contra hb
    have hAct : mat5Mul x (transport b) ∈ c.activeDocks :=
      (mem_activeDocks9_iff c _).mpr (fun h0 => hb (congrFun h0 b))
    have hBack : mat5Mul (mat5Mul x (transport b)) (transport (oppSlot b)) = x := by
      rw [fb_mat5Mul_assoc, transport_inv_right b, fb_mat5Mul_id_right]
    exact hx ((mem_flatMapList_iff _ _ x).mpr ⟨_, hAct, List.mem_map.mpr ⟨b, mem_finRange24 b, hBack⟩⟩)
  exact congrFun (lookup_ofSites9 _ _ hvan g) a

-- [helper]
theorem lookup_revConfig9 (c : HoneycombConfig9) (g : Mat5) :
    (revConfig9 c).lookup g = revFullDock9 (c.lookup g) := by
  unfold revConfig9
  refine lookup_ofSites9 c.activeDocks (fun x => revFullDock9 (c.lookup x)) (fun x hx => ?_) g
  have h0 : c.lookup x = v1FullDock9 :=
    if h : c.lookup x = v1FullDock9 then h else absurd ((mem_activeDocks9_iff c x).mpr h) hx
  rw [h0]; rfl

-- [helper]
theorem lookup_conjConfig9 (c : HoneycombConfig9) (g : Mat5) :
    (conjConfig9 c).lookup g = conjFullDock9 (c.lookup g) := by
  unfold conjConfig9
  refine lookup_ofSites9 c.activeDocks (fun x => conjFullDock9 (c.lookup x)) (fun x hx => ?_) g
  have h0 : c.lookup x = v1FullDock9 :=
    if h : c.lookup x = v1FullDock9 then h else absurd ((mem_activeDocks9_iff c x).mpr h) hx
  rw [h0]; rfl

-- [helper]
theorem lookup_parityConfig9 (c : HoneycombConfig9) (g : Mat5) :
    (parityConfig9 c).lookup g = parityFullDock9 (c.lookup (conjMatP g)) := by
  unfold parityConfig9
  refine lookup_ofSites9 (c.activeDocks.map conjMatP) (fun x => parityFullDock9 (c.lookup (conjMatP x))) (fun x hx => ?_) g
  have h0 : c.lookup (conjMatP x) = v1FullDock9 :=
    if h : c.lookup (conjMatP x) = v1FullDock9 then h
    else absurd (List.mem_map.mpr ⟨conjMatP x, (mem_activeDocks9_iff c _).mpr h, conjMatP_involutive x⟩) hx
  rw [h0]; rfl

-- [helper]
theorem lookup_cpConfig9 (c : HoneycombConfig9) (g : Mat5) :
    (cpConfig9 c).lookup g = cpFullDock9 (c.lookup (conjMatP g)) := by
  unfold cpConfig9 cpFullDock9; rw [lookup_conjConfig9, lookup_parityConfig9]

private theorem activeDocks9_revConfig9 (c : HoneycombConfig9) :
    (revConfig9 c).activeDocks = c.activeDocks := by
  apply sortedEntries9_map_fst_eq (revConfig9 c).entries c.entries (revConfig9 c).sorted c.sorted
  intro g; change g ∈ (revConfig9 c).activeDocks ↔ g ∈ c.activeDocks
  rw [mem_activeDocks9_iff, mem_activeDocks9_iff, lookup_revConfig9]
  constructor
  · intro hne h0; exact hne (by rw [h0]; rfl)
  · intro hne h0; apply hne; funext a
    have := congrFun h0 (oppSlot a); unfold revFullDock9 at this
    rw [(thm_24_facets_geometry.2.1 a).1] at this; exact this

private theorem conjMatP_mul9 (g₁ g₂ : Mat5) :
    conjMatP (mat5Mul g₁ g₂) = mat5Mul (conjMatP g₁) (conjMatP g₂) := by
  have hP2 := congrArg Matrix.of thm_fock_coxeter_parity_equivariance.1
  apply Matrix.of.injective; simp only [conjMatP, toMat5_mul, toMat5_id] at hP2 ⊢
  calc Matrix.of parityMat5 * (Matrix.of g₁ * Matrix.of g₂) * Matrix.of parityMat5
      = Matrix.of parityMat5 * Matrix.of g₁ * 1 * Matrix.of g₂ * Matrix.of parityMat5 := by simp only [mul_one, mul_assoc]
    _ = Matrix.of parityMat5 * Matrix.of g₁ * (Matrix.of parityMat5 * Matrix.of parityMat5) * Matrix.of g₂ * Matrix.of parityMat5 := by rw [hP2]
    _ = Matrix.of parityMat5 * Matrix.of g₁ * Matrix.of parityMat5 * (Matrix.of parityMat5 * Matrix.of g₂ * Matrix.of parityMat5) := by simp only [mul_assoc]

private theorem stream9_slotSum_eq (w : SlotState9 → Int) (hw0 : w .empty = 0)
    (c : HoneycombConfig9) (a : Fin 24) :
    fockSumInt (streamConfig9 c).activeDocks (fun g => w ((streamConfig9 c).lookup g a)) =
      fockSumInt c.activeDocks (fun g => w (c.lookup g a)) := by
  let shifted := c.activeDocks.map (fun g => mat5Mul g (transport a))
  have hShNd : IsNodup shifted :=
    isNodup_map_inj (fun g => mat5Mul g (transport a))
      (fun x y hxy => by
        have := congrArg (fun m => mat5Mul m (transport (oppSlot a))) hxy
        rw [fb_mat5Mul_assoc, fb_mat5Mul_assoc, transport_inv_right a, fb_mat5Mul_id_right, fb_mat5Mul_id_right] at this
        exact this)
      (activeDocks9_nodup c)
  have hSup : fockSumInt (streamConfig9 c).activeDocks (fun g => w ((streamConfig9 c).lookup g a)) =
      fockSumInt shifted (fun g => w ((streamConfig9 c).lookup g a)) := by
    let u := nodupUnion (streamConfig9 c).activeDocks shifted
    have hu := isNodup_nodupUnion (activeDocks9_nodup (streamConfig9 c)) shifted
    rw [fockSumInt_subset_eq _ u _ (activeDocks9_nodup _) hu
          (fun x hx => (mem_nodupUnion _ _ x).mpr (Or.inl hx)) (fun g _ hg => by
            have h0 : (streamConfig9 c).lookup g = v1FullDock9 :=
              if h : (streamConfig9 c).lookup g = v1FullDock9 then h else absurd ((mem_activeDocks9_iff _ g).mpr h) hg
            rw [h0]; exact hw0),
        fockSumInt_subset_eq shifted u _ hShNd hu
          (fun x hx => (mem_nodupUnion _ _ x).mpr (Or.inr hx)) (fun g _ hg => by
            rw [lookup_streamConfig9]
            have h0 : c.lookup (mat5Mul g (transport (oppSlot a))) = v1FullDock9 := by
              if h : c.lookup (mat5Mul g (transport (oppSlot a))) = v1FullDock9 then exact h
              else
                have hBack : mat5Mul (mat5Mul g (transport (oppSlot a))) (transport a) = g := by
                  rw [fb_mat5Mul_assoc, transport_inv_left a, fb_mat5Mul_id_right]
                exact absurd (List.mem_map.mpr ⟨_, (mem_activeDocks9_iff c _).mpr h, hBack⟩) hg
            rw [h0]; exact hw0)]
  rw [hSup, fockSumInt_map]
  exact fockSumInt_congr _ _ _ fun g _ => by rw [lookup_streamConfig9, fb_mat5Mul_assoc, transport_inv_right a, fb_mat5Mul_id_right]

private theorem fockSumInt_add9 {α : Type} (xs : List α) (f g : α → Int) :
    fockSumInt xs (fun x => f x + g x) = fockSumInt xs f + fockSumInt xs g := by
  induction xs with | nil => rfl | cons x r ih => simp only [fockSumInt, ih]; omega

private theorem fockSumInt_swap9 {α β : Type} (xs : List α) (ys : List β) (f : α → β → Int) :
    fockSumInt xs (fun x => fockSumInt ys (fun y => f x y)) =
      fockSumInt ys (fun y => fockSumInt xs (fun x => f x y)) := by
  induction xs with
  | nil => exact (fockSumInt_zero_of_all_zero ys (fun _ => 0) (fun _ _ => rfl)).symm
  | cons x r ih => simp only [fockSumInt, ih, ← fockSumInt_add9]

-- [helper]
theorem config9_symmetries (c : HoneycombConfig9) :
    streamConfigInv9 (streamConfig9 c) = c ∧
    streamConfig9 (streamConfigInv9 c) = c ∧
    revConfig9 (revConfig9 c) = c ∧
    streamConfig9 (revConfig9 (streamConfig9 c)) = revConfig9 c ∧
    conjConfig9 (conjConfig9 c) = c ∧
    parityConfig9 (parityConfig9 c) = c ∧
    cpConfig9 (cpConfig9 c) = c ∧
    cpConfig9 (streamConfig9 c) = streamConfig9 (cpConfig9 c) ∧
    cpConfig9 (revConfig9 c) = revConfig9 (cpConfig9 c) ∧
    streamConfig9 v1Config9 = v1Config9 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · apply honeycombConfig9_ext; intro g; funext a
    rw [lookup_streamConfigInv9, lookup_streamConfig9, fb_mat5Mul_assoc, transport_inv_right a, fb_mat5Mul_id_right]
  · apply honeycombConfig9_ext; intro g; funext a
    rw [lookup_streamConfig9, lookup_streamConfigInv9, fb_mat5Mul_assoc, transport_inv_left a, fb_mat5Mul_id_right]
  · apply honeycombConfig9_ext; intro g; funext a
    rw [lookup_revConfig9, lookup_revConfig9]; unfold revFullDock9; rw [(thm_24_facets_geometry.2.1 a).1]
  · apply honeycombConfig9_ext; intro g; funext a
    rw [lookup_streamConfig9, lookup_revConfig9, lookup_revConfig9]; unfold revFullDock9
    rw [lookup_streamConfig9, (thm_24_facets_geometry.2.1 a).1, fb_mat5Mul_assoc, transport_inv_left a, fb_mat5Mul_id_right]
  · apply honeycombConfig9_ext; intro g; funext a
    rw [lookup_conjConfig9, lookup_conjConfig9]; exact slotState9_dual_dual _
  · apply honeycombConfig9_ext; intro g; funext a
    rw [lookup_parityConfig9, lookup_parityConfig9]; unfold parityFullDock9
    rw [conjMatP_involutive, (line_geom_facts.2.2.2.2.1 a).1]
  · apply honeycombConfig9_ext; intro g; funext a
    rw [lookup_cpConfig9, lookup_cpConfig9]; unfold cpFullDock9 conjFullDock9 parityFullDock9
    dsimp only; rw [conjMatP_involutive, (line_geom_facts.2.2.2.2.1 a).1, slotState9_dual_dual]
  · apply honeycombConfig9_ext; intro g; funext a
    rw [lookup_cpConfig9, lookup_streamConfig9]; unfold cpFullDock9 conjFullDock9 parityFullDock9
    rw [lookup_streamConfig9, lookup_cpConfig9]; unfold cpFullDock9 conjFullDock9 parityFullDock9
    rw [conjMatP_mul9, ← (line_geom_facts.2.2.2.2.1 a).2]
    have hT : conjMatP (transport (oppSlot a)) = transport (paritySlot (oppSlot a)) :=
      thm_fock_coxeter_parity_equivariance.2.2.2.1 (oppSlot a)
    rw [hT]
  · apply honeycombConfig9_ext; intro g; funext a
    rw [lookup_cpConfig9, lookup_revConfig9]; unfold cpFullDock9 conjFullDock9 parityFullDock9 revFullDock9
    rw [lookup_revConfig9, lookup_cpConfig9]; unfold cpFullDock9 conjFullDock9 parityFullDock9 revFullDock9
    dsimp only; rw [(line_geom_facts.2.2.2.2.1 a).2]
  · apply honeycombConfig9_ext; intro g; funext a; rw [lookup_streamConfig9]; rfl

/-! ## Section 2: 9-Role `LocalSiteFamily9` & the 6 Concrete Operators (`K9`, `D9`, `M_meet9`, `M_pair9`, `Φ_odd9`, `S9`) -/

structure LocalSiteFamily9 where
  unit : Mat5 → FockUnitary NinthLoc6 HoneycombConfig9
  local_eq : ∀ (g : Mat5) (ψ₁ ψ₂ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9),
    (∀ c' : HoneycombConfig9, c'.activeDocks = c.activeDocks →
      (∀ h : Mat5, h ≠ g → c'.lookup h = c.lookup h) → ψ₁ c' = ψ₂ c') →
    (unit g).op ψ₁ c = (unit g).op ψ₂ c
  local_dag_eq : ∀ (g : Mat5) (ψ₁ ψ₂ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9),
    (∀ c' : HoneycombConfig9, c'.activeDocks = c.activeDocks →
      (∀ h : Mat5, h ≠ g → c'.lookup h = c.lookup h) → ψ₁ c' = ψ₂ c') →
    (unit g).dag ψ₁ c = (unit g).dag ψ₂ c
  op_zero : ∀ g : Mat5, (unit g).op zeroVec = zeroVec
  dag_zero : ∀ g : Mat5, (unit g).dag zeroVec = zeroVec
  idle_empty : ∀ (g : Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9),
    c.lookup g = v1FullDock9 → (unit g).op ψ c = ψ c
  idle_dag_empty : ∀ (g : Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9),
    c.lookup g = v1FullDock9 → (unit g).dag ψ c = ψ c
  comm_sites : ∀ (g₁ g₂ : Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9),
    g₁ ≠ g₂ → (unit g₁).op ((unit g₂).op ψ) = (unit g₂).op ((unit g₁).op ψ)
  comm_dag_sites : ∀ (g₁ g₂ : Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9),
    g₁ ≠ g₂ → (unit g₁).dag ((unit g₂).dag ψ) = (unit g₂).dag ((unit g₁).dag ψ)

def applySites9 (F : LocalSiteFamily9) : List Mat5 →
    FockVec NinthLoc6 HoneycombConfig9 → FockVec NinthLoc6 HoneycombConfig9
  | [], ψ => ψ
  | g :: gs, ψ => (F.unit g).op (applySites9 F gs ψ)

def applySitesDag9 (F : LocalSiteFamily9) : List Mat5 →
    FockVec NinthLoc6 HoneycombConfig9 → FockVec NinthLoc6 HoneycombConfig9
  | [], ψ => ψ
  | g :: gs, ψ => applySitesDag9 F gs ((F.unit g).dag ψ)

def applySitesUnitary9 (F : LocalSiteFamily9) : List Mat5 → FockUnitary NinthLoc6 HoneycombConfig9
  | [] => FockUnitary.id
  | g :: gs => FockUnitary.comp (F.unit g) (applySitesUnitary9 F gs)

def globalOp9 (F : LocalSiteFamily9) (ψ : FockVec NinthLoc6 HoneycombConfig9)
    (c : HoneycombConfig9) : NinthLoc6 :=
  applySites9 F c.activeDocks ψ c

def globalDag9 (F : LocalSiteFamily9) (ψ : FockVec NinthLoc6 HoneycombConfig9)
    (c : HoneycombConfig9) : NinthLoc6 :=
  applySitesDag9 F c.activeDocks ψ c

def collectSites9 (s : List HoneycombConfig9) : List Mat5 :=
  dedupList (flatMapList HoneycombConfig9.activeDocks s)

private theorem applySitesUnitary9_op (F : LocalSiteFamily9) (gs : List Mat5) :
    (applySitesUnitary9 F gs).op = applySites9 F gs := by
  induction gs with | nil => rfl | cons g r ih => funext ψ; simp only [applySitesUnitary9, FockUnitary.comp, applySites9]; rw [ih]

private theorem applySitesUnitary9_dag (F : LocalSiteFamily9) (gs : List Mat5) :
    (applySitesUnitary9 F gs).dag = applySitesDag9 F gs := by
  induction gs with | nil => rfl | cons g r ih => funext ψ; simp only [applySitesUnitary9, FockUnitary.comp, applySitesDag9]; rw [ih]

private theorem applySites9_zero (F : LocalSiteFamily9) (gs : List Mat5) :
    applySites9 F gs zeroVec = zeroVec := by
  induction gs with | nil => rfl | cons g r ih => simp only [applySites9]; rw [ih, F.op_zero]

private theorem applySitesDag9_zero (F : LocalSiteFamily9) (gs : List Mat5) :
    applySitesDag9 F gs zeroVec = zeroVec := by
  induction gs with | nil => rfl | cons g r ih => simp only [applySitesDag9]; rw [F.dag_zero, ih]

private theorem applySites9_local_eq (F : LocalSiteFamily9) (gs : List Mat5)
    (ψ₁ ψ₂ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9)
    (h : ∀ c' : HoneycombConfig9, c'.activeDocks = c.activeDocks → ψ₁ c' = ψ₂ c') :
    applySites9 F gs ψ₁ c = applySites9 F gs ψ₂ c := by
  induction gs generalizing c with
  | nil => exact h c rfl
  | cons g r ih =>
    simp only [applySites9]
    exact F.local_eq g _ _ c fun c' hc' _ => ih c' (fun c'' hc'' => h c'' (hc''.trans hc'))

private theorem applySitesDag9_local_eq (F : LocalSiteFamily9) (gs : List Mat5)
    (ψ₁ ψ₂ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9)
    (h : ∀ c' : HoneycombConfig9, c'.activeDocks = c.activeDocks → ψ₁ c' = ψ₂ c') :
    applySitesDag9 F gs ψ₁ c = applySitesDag9 F gs ψ₂ c := by
  induction gs generalizing ψ₁ ψ₂ c with
  | nil => exact h c rfl
  | cons g r ih =>
    simp only [applySitesDag9]
    exact ih _ _ c fun c' hc' => F.local_dag_eq g _ _ c' fun c'' hc'' _ => h c'' (hc''.trans hc')

private theorem applySites9_erase (F : LocalSiteFamily9) (g : Mat5) (gs : List Mat5)
    (hmem : g ∈ gs) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    applySites9 F gs ψ = (F.unit g).op (applySites9 F (eraseOne g gs) ψ) := by
  induction gs with
  | nil => cases hmem
  | cons x r ih =>
    simp only [eraseOne, applySites9]; split_ifs with hxg
    · subst hxg; rfl
    · cases hmem with | head => exact absurd rfl hxg | tail _ h' => simp only [applySites9]; rw [ih h', F.comm_sites x g _ hxg]

private theorem applySitesDag9_erase (F : LocalSiteFamily9) (g : Mat5) (gs : List Mat5)
    (hmem : g ∈ gs) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    applySitesDag9 F gs ψ = applySitesDag9 F (eraseOne g gs) ((F.unit g).dag ψ) := by
  induction gs generalizing ψ with
  | nil => cases hmem
  | cons x r ih =>
    simp only [eraseOne, applySitesDag9]; split_ifs with hxg
    · subst hxg; rfl
    · cases hmem with | head => exact absurd rfl hxg | tail _ h' => simp only [applySitesDag9]; rw [ih h' ((F.unit x).dag ψ), F.comm_dag_sites g x ψ (Ne.symm hxg)]

private theorem applySites9_superset (F : LocalSiteFamily9) (xs V : List Mat5)
    (hxs : IsNodup xs) (hV : IsNodup V) (hsub : ∀ g, g ∈ xs → g ∈ V)
    (c : HoneycombConfig9) (hidle : ∀ g, g ∈ V → g ∉ xs → c.lookup g = v1FullDock9)
    (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    applySites9 F V ψ c = applySites9 F xs ψ c := by
  induction hxs generalizing V c ψ with
  | nil =>
    simp only [applySites9]
    induction V with
    | nil => rfl
    | cons v r ihV =>
      simp only [applySites9]
      rw [F.idle_empty v _ c (hidle v (List.Mem.head r) (fun h => nomatch h))]
      exact ihV (match hV with | IsNodup.cons _ hr => hr) (fun _ h => nomatch h) (fun g hg hnot => hidle g (List.Mem.tail v hg) hnot)
  | @cons g rest hnot _ ih =>
    rw [applySites9_erase F g V (hsub g (List.Mem.head rest)) ψ]; simp only [applySites9]
    refine F.local_eq g _ _ c fun c' _ hOther => ?_
    apply ih (eraseOne g V) (isNodup_eraseOne g hV)
    · intro x hx; exact (mem_eraseOne_iff g x hV).mpr ⟨hsub x (List.Mem.tail g hx), fun hxg => hnot (hxg ▸ hx)⟩
    · intro x hx hxnot
      have ⟨hxV, hne⟩ := (mem_eraseOne_iff g x hV).mp hx
      rw [hOther x hne]
      exact hidle x hxV (fun hm => match hm with | List.Mem.head _ => hne rfl | List.Mem.tail _ h' => hxnot h')

private theorem applySitesDag9_superset (F : LocalSiteFamily9) (xs V : List Mat5)
    (hxs : IsNodup xs) (hV : IsNodup V) (hsub : ∀ g, g ∈ xs → g ∈ V)
    (c : HoneycombConfig9) (hidle : ∀ g, g ∈ V → g ∉ xs → c.lookup g = v1FullDock9)
    (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    applySitesDag9 F V ψ c = applySitesDag9 F xs ψ c := by
  induction hxs generalizing V c ψ with
  | nil =>
    simp only [applySitesDag9]
    induction V generalizing ψ with
    | nil => rfl
    | cons v r ihV =>
      simp only [applySitesDag9]
      rw [ihV (match hV with | IsNodup.cons _ hr => hr) (fun _ h => nomatch h)
            (fun g hg hnot => hidle g (List.Mem.tail v hg) hnot) ((F.unit v).dag ψ),
          F.idle_dag_empty v ψ c (hidle v (List.Mem.head r) (fun h => nomatch h))]
  | @cons g rest hnot _ ih =>
    rw [applySitesDag9_erase F g V (hsub g (List.Mem.head rest)) ψ]; simp only [applySitesDag9]
    apply ih (eraseOne g V) (isNodup_eraseOne g hV)
    · intro x hx; exact (mem_eraseOne_iff g x hV).mpr ⟨hsub x (List.Mem.tail g hx), fun hxg => hnot (hxg ▸ hx)⟩
    · intro x hx hxnot
      have ⟨hxV, hne⟩ := (mem_eraseOne_iff g x hV).mp hx
      exact hidle x hxV (fun hm => match hm with | List.Mem.head _ => hne rfl | List.Mem.tail _ h' => hxnot h')

private theorem globalOp9_eq_applySites9_on_supp (F : LocalSiteFamily9)
    (ψ : FockVec NinthLoc6 HoneycombConfig9) (s : List HoneycombConfig9) (hs : SuppIn s ψ)
    (V : List Mat5) (hVnd : IsNodup V) (hVcov : ∀ c, c ∈ s → ∀ g, g ∈ c.activeDocks → g ∈ V) :
    globalOp9 F ψ = applySites9 F V ψ := by
  funext c; unfold globalOp9
  cases hAllB : c.activeDocks.all (fun g => memBool g V) with
  | true =>
    have hAll : ∀ g, g ∈ c.activeDocks → g ∈ V := fun g hg =>
      (memBool_eq_true_iff g V).mp ((list_all_eq_true_iff _ _).mp hAllB g hg)
    refine (applySites9_superset F c.activeDocks V (activeDocks9_nodup c) hVnd hAll c ?_ ψ).symm
    intro g _ hgNot
    exact if h : c.lookup g = v1FullDock9 then h else absurd ((mem_activeDocks9_iff c g).mpr h) hgNot
  | false =>
    have hNotAll : ¬ (∀ g, g ∈ c.activeDocks → g ∈ V) := fun hAll => by
      have hT := (list_all_eq_true_iff _ _).mpr (fun g hg => (memBool_eq_true_iff g V).mpr (hAll g hg))
      rw [hAllB] at hT; exact Bool.noConfusion hT
    have hVan : ∀ c' : HoneycombConfig9, c'.activeDocks = c.activeDocks → ψ c' = zeroVec c' := fun c' hc' =>
      hs.2 c' fun hc's => hNotAll fun g hg => hVcov c' hc's g (hc'.symm ▸ hg)
    rw [applySites9_local_eq F c.activeDocks ψ zeroVec c hVan,
        applySites9_local_eq F V ψ zeroVec c hVan, applySites9_zero, applySites9_zero]

private theorem globalDag9_eq_applySitesDag9_on_supp (F : LocalSiteFamily9)
    (ψ : FockVec NinthLoc6 HoneycombConfig9) (s : List HoneycombConfig9) (hs : SuppIn s ψ)
    (V : List Mat5) (hVnd : IsNodup V) (hVcov : ∀ c, c ∈ s → ∀ g, g ∈ c.activeDocks → g ∈ V) :
    globalDag9 F ψ = applySitesDag9 F V ψ := by
  funext c; unfold globalDag9
  cases hAllB : c.activeDocks.all (fun g => memBool g V) with
  | true =>
    have hAll : ∀ g, g ∈ c.activeDocks → g ∈ V := fun g hg =>
      (memBool_eq_true_iff g V).mp ((list_all_eq_true_iff _ _).mp hAllB g hg)
    refine (applySitesDag9_superset F c.activeDocks V (activeDocks9_nodup c) hVnd hAll c ?_ ψ).symm
    intro g _ hgNot
    exact if h : c.lookup g = v1FullDock9 then h else absurd ((mem_activeDocks9_iff c g).mpr h) hgNot
  | false =>
    have hNotAll : ¬ (∀ g, g ∈ c.activeDocks → g ∈ V) := fun hAll => by
      have hT := (list_all_eq_true_iff _ _).mpr (fun g hg => (memBool_eq_true_iff g V).mpr (hAll g hg))
      rw [hAllB] at hT; exact Bool.noConfusion hT
    have hVan : ∀ c' : HoneycombConfig9, c'.activeDocks = c.activeDocks → ψ c' = zeroVec c' := fun c' hc' =>
      hs.2 c' fun hc's => hNotAll fun g hg => hVcov c' hc's g (hc'.symm ▸ hg)
    rw [applySitesDag9_local_eq F c.activeDocks ψ zeroVec c hVan,
        applySitesDag9_local_eq F V ψ zeroVec c hVan, applySitesDag9_zero, applySitesDag9_zero]

def globalUnitary9 (F : LocalSiteFamily9) : FockUnitary NinthLoc6 HoneycombConfig9 where
  op := globalOp9 F
  dag := globalDag9 F
  leftInv := fun ψ => by
    funext c; unfold globalDag9
    rw [applySitesDag9_local_eq F c.activeDocks (globalOp9 F ψ) (applySites9 F c.activeDocks ψ) c
          (fun c' hc' => by unfold globalOp9; rw [hc'])]
    have hInv := (applySitesUnitary9 F c.activeDocks).leftInv ψ
    rw [applySitesUnitary9_op, applySitesUnitary9_dag] at hInv; exact congrFun hInv c
  rightInv := fun ψ => by
    funext c; unfold globalOp9
    rw [applySites9_local_eq F c.activeDocks (globalDag9 F ψ) (applySitesDag9 F c.activeDocks ψ) c
          (fun c' hc' => by unfold globalDag9; rw [hc'])]
    have hInv := (applySitesUnitary9 F c.activeDocks).rightInv ψ
    rw [applySitesUnitary9_op, applySitesUnitary9_dag] at hInv; exact congrFun hInv c
  preservesSupp := fun ψ s hs => by
    let V := collectSites9 s
    have hVnd : IsNodup V := isNodup_dedupList _
    have hVcov : ∀ c, c ∈ s → ∀ g, g ∈ c.activeDocks → g ∈ V := fun c hc g hg =>
      (mem_dedupList _ g).mpr ((mem_flatMapList_iff _ s g).mpr ⟨c, hc, hg⟩)
    rw [globalOp9_eq_applySites9_on_supp F ψ s hs V hVnd hVcov, ← applySitesUnitary9_op F V]
    exact (applySitesUnitary9 F V).preservesSupp ψ s hs
  preservesDagSupp := fun ψ s hs => by
    let V := collectSites9 s
    have hVnd : IsNodup V := isNodup_dedupList _
    have hVcov : ∀ c, c ∈ s → ∀ g, g ∈ c.activeDocks → g ∈ V := fun c hc g hg =>
      (mem_dedupList _ g).mpr ((mem_flatMapList_iff _ s g).mpr ⟨c, hc, hg⟩)
    rw [globalDag9_eq_applySitesDag9_on_supp F ψ s hs V hVnd hVcov, ← applySitesUnitary9_dag F V]
    exact (applySitesUnitary9 F V).preservesDagSupp ψ s hs
  preservesInner := fun ψ φ s s' hsψ hsφ hs'ψ hs'φ => by
    let V := collectSites9 s
    have hVnd : IsNodup V := isNodup_dedupList _
    have hVcov : ∀ c, c ∈ s → ∀ g, g ∈ c.activeDocks → g ∈ V := fun c hc g hg =>
      (mem_dedupList _ g).mpr ((mem_flatMapList_iff _ s g).mpr ⟨c, hc, hg⟩)
    have hEqψ : globalOp9 F ψ = (applySitesUnitary9 F V).op ψ := by
      rw [applySitesUnitary9_op]; exact globalOp9_eq_applySites9_on_supp F ψ s hsψ V hVnd hVcov
    have hEqφ : globalOp9 F φ = (applySitesUnitary9 F V).op φ := by
      rw [applySitesUnitary9_op]; exact globalOp9_eq_applySites9_on_supp F φ s hsφ V hVnd hVcov
    rw [hEqψ] at hs'ψ ⊢; rw [hEqφ] at hs'φ ⊢
    exact (applySitesUnitary9 F V).preservesInner ψ φ s s' hsψ hsφ hs'ψ hs'φ

private theorem globalOp9_comm_of_site_comm (F₁ F₂ : LocalSiteFamily9)
    (hComm : ∀ (g₁ g₂ : Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9),
      (F₁.unit g₁).op ((F₂.unit g₂).op ψ) = (F₂.unit g₂).op ((F₁.unit g₁).op ψ)) :
    ∀ ψ : FockVec NinthLoc6 HoneycombConfig9,
      globalOp9 F₁ (globalOp9 F₂ ψ) = globalOp9 F₂ (globalOp9 F₁ ψ) := by
  have hSwapOne : ∀ (g : Mat5) (gs : List Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9),
      (F₁.unit g).op (applySites9 F₂ gs ψ) = applySites9 F₂ gs ((F₁.unit g).op ψ) := by
    intro g gs; induction gs with | nil => intro _; rfl | cons x r ih => intro ψ; simp only [applySites9]; rw [hComm g x, ih]
  have hSwapList : ∀ (gs₁ gs₂ : List Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9),
      applySites9 F₁ gs₁ (applySites9 F₂ gs₂ ψ) = applySites9 F₂ gs₂ (applySites9 F₁ gs₁ ψ) := by
    intro gs₁; induction gs₁ with | nil => intro _ _; rfl | cons x r ih => intro gs₂ ψ; simp only [applySites9]; rw [ih gs₂ ψ, hSwapOne x gs₂]
  intro ψ; funext c
  change applySites9 F₁ c.activeDocks (globalOp9 F₂ ψ) c = applySites9 F₂ c.activeDocks (globalOp9 F₁ ψ) c
  rw [applySites9_local_eq F₁ c.activeDocks (globalOp9 F₂ ψ) (applySites9 F₂ c.activeDocks ψ) c
        (fun c' hc' => by unfold globalOp9; rw [hc']),
      applySites9_local_eq F₂ c.activeDocks (globalOp9 F₁ ψ) (applySites9 F₁ c.activeDocks ψ) c
        (fun c' hc' => by unfold globalOp9; rw [hc']),
      hSwapList c.activeDocks c.activeDocks ψ]

/-! ### Microscopic Dock Primitives on `FullDock9` -/

def swapLineSlotsDock9 (l : Fin 12) (d : FullDock9) : FullDock9 :=
  fun s => if s = lineA l then d (lineB l) else if s = lineB l then d (lineA l) else d s

def swapLineRolesDock9 (l : Fin 12) (d : FullDock9) : FullDock9 :=
  match d (lineA l), d (lineB l) with
  | .occ sA rA, .occ sB rB =>
    fun s => if s = lineA l then .occ sA rB else if s = lineB l then .occ sB rA else d s
  | _, _ => d

def swapLineSlotsConfig9 (g : Mat5) (l : Fin 12) (c : HoneycombConfig9) : HoneycombConfig9 :=
  c.setDock g (swapLineSlotsDock9 l (c.lookup g))

def swapLineRolesConfig9 (g : Mat5) (l : Fin 12) (c : HoneycombConfig9) : HoneycombConfig9 :=
  c.setDock g (swapLineRolesDock9 l (c.lookup g))

private theorem swapLineSlotsDock9_inv (l : Fin 12) (d : FullDock9) :
    swapLineSlotsDock9 l (swapLineSlotsDock9 l d) = d := by
  have hne : lineA l ≠ lineB l := (line_geom_facts.1 l).2.2
  funext s; unfold swapLineSlotsDock9; split_ifs <;> simp_all [Ne.symm hne]

private theorem swapLineRolesDock9_inv (l : Fin 12) (d : FullDock9) :
    swapLineRolesDock9 l (swapLineRolesDock9 l d) = d := by
  have hne : lineA l ≠ lineB l := (line_geom_facts.1 l).2.2
  unfold swapLineRolesDock9
  cases hA : d (lineA l) with
  | empty => simp only [hA]
  | occ sA rA =>
    cases hB : d (lineB l) with
    | empty => simp only [hA, hB]
    | occ sB rB => simp only [ite_true, ite_eq_right hne.symm]; funext s; split_ifs <;> simp_all

private theorem swapLineSlotsDock9_empty_iff (l : Fin 12) (d : FullDock9) :
    swapLineSlotsDock9 l d = v1FullDock9 ↔ d = v1FullDock9 := by
  have hV1 : swapLineSlotsDock9 l v1FullDock9 = v1FullDock9 := by funext s; unfold swapLineSlotsDock9; split_ifs <;> rfl
  exact ⟨fun h => by rw [← swapLineSlotsDock9_inv l d, h, hV1], fun h => by rw [h, hV1]⟩

private theorem swapLineRolesDock9_empty_iff (l : Fin 12) (d : FullDock9) :
    swapLineRolesDock9 l d = v1FullDock9 ↔ d = v1FullDock9 :=
  ⟨fun h => by rw [← swapLineRolesDock9_inv l d, h]; rfl, fun h => by rw [h]; rfl⟩

private theorem slotWeight_swapLineSlots9 (w : SlotState9 → Int) (l : Fin 12) (d : FullDock9) :
    fockSumInt (List.finRange 24) (fun a => w (swapLineSlotsDock9 l d a)) =
      fockSumInt (List.finRange 24) (fun a => w (d a)) := by
  let swapF : Fin 24 → Fin 24 := fun s => if s = lineA l then lineB l else if s = lineB l then lineA l else s
  have hne : lineA l ≠ lineB l := (line_geom_facts.1 l).2.2
  have hInv : ∀ s : Fin 24, swapF (swapF s) = s := fun s => by dsimp only [swapF]; split_ifs <;> simp_all [Ne.symm hne]
  have hEq : (fun s => w (swapLineSlotsDock9 l d s)) = (fun s => w (d (swapF s))) := by
    funext s; unfold swapLineSlotsDock9; dsimp only [swapF]; split_ifs <;> rfl
  rw [hEq, ← fockSumInt_map (List.finRange 24) swapF (fun s => w (d s))]
  have hMapNd : IsNodup ((List.finRange 24).map swapF) :=
    isNodup_map_inj swapF (fun x y h => by have := congrArg swapF h; rw [hInv, hInv] at this; exact this) finRange24_nodup
  exact fockSumInt_subset_eq _ (List.finRange 24) _ hMapNd finRange24_nodup
    (fun x _ => mem_finRange24 x)
    (fun x _ hxNot => absurd ((mem_map_iff swapF _ x).mpr ⟨swapF x, mem_finRange24 _, hInv x⟩) hxNot)

private theorem fullDock9LineSpecies_swapLineSlots (l k : Fin 12) (s : Sign) (r : Fin 9) (d : FullDock9) :
    fullDock9LineSpeciesCount k s r (swapLineSlotsDock9 l d) = fullDock9LineSpeciesCount k s r d := by
  unfold fullDock9LineSpeciesCount swapLineSlotsDock9
  if hlk : k = l then
    subst hlk; have hne := (line_geom_facts.1 k).2.2
    simp only [ite_true, ite_eq_right hne.symm]; omega
  else
    have hD := line_geom_facts.2.2.2.1 k l hlk
    simp only [ite_eq_right hD.1, ite_eq_right hD.2.1, ite_eq_right hD.2.2.1, ite_eq_right hD.2.2.2]

private theorem fullDock9Charge_swapLineRoles (l : Fin 12) (d : FullDock9) :
    fullDock9Charge (swapLineRolesDock9 l d) = fullDock9Charge d := by
  unfold fullDock9Charge; refine fockSumInt_congr _ _ _ fun a _ => ?_
  unfold swapLineRolesDock9
  cases hA : d (lineA l) with
  | empty => rfl
  | occ sA rA =>
    cases hB : d (lineB l) with
    | empty => rfl
    | occ sB rB =>
      dsimp only; split_ifs with hsA hsB
      · subst hsA; rw [hA]; rfl
      · subst hsB; rw [hB]; rfl
      · rfl

private theorem fullDock9LineSpecies_swapLineRoles_sameSign (l k : Fin 12) (s : Sign) (r : Fin 9) (d : FullDock9)
    (hSameSign : ∀ sA rA sB rB, d (lineA l) = .occ sA rA → d (lineB l) = .occ sB rB → sA = sB) :
    fullDock9LineSpeciesCount k s r (swapLineRolesDock9 l d) = fullDock9LineSpeciesCount k s r d := by
  unfold fullDock9LineSpeciesCount swapLineRolesDock9
  cases hA : d (lineA l) with
  | empty => rfl
  | occ sA rA =>
    cases hB : d (lineB l) with
    | empty => rfl
    | occ sB rB =>
      have hsEq := hSameSign sA rA sB rB hA hB; subst hsEq
      if hlk : k = l then
        subst hlk; have hne := (line_geom_facts.1 k).2.2
        simp only [ite_true, ite_eq_right hne.symm, hA, hB]; omega
      else
        have hD := line_geom_facts.2.2.2.1 k l hlk
        simp only [ite_eq_right hD.1, ite_eq_right hD.2.1, ite_eq_right hD.2.2.1, ite_eq_right hD.2.2.2]

private theorem fullDock9Species_eq_sumLines (s : Sign) (r : Fin 9) (d : FullDock9) :
    fullDock9SpeciesCount s r d = fockSumInt (List.finRange 12) (fun l => fullDock9LineSpeciesCount l s r d) := by
  unfold fullDock9SpeciesCount fullDock9LineSpeciesCount
  have hParts : ∀ (w : Fin 24 → Int),
      fockSumInt (List.finRange 24) w = fockSumInt (List.finRange 12) (fun l => w (lineA l) + w (lineB l)) := by
    intro w
    let pairs := flatMapList (fun l => [lineA l, lineB l]) (List.finRange 12)
    have hPnd : IsNodup pairs := by
      have hOfB : ∀ (xs : List (Fin 24)), (xs.Nodup → IsNodup xs) := by
        intro xs; induction xs with
        | nil => intro _; exact IsNodup.nil
        | cons x rest ih =>
          intro h; rw [List.nodup_cons] at h; exact IsNodup.cons h.1 (ih h.2)
      exact hOfB pairs (by decide)
    have hSumPairs : fockSumInt pairs w = fockSumInt (List.finRange 12) (fun l => w (lineA l) + w (lineB l)) := by
      have hAux : ∀ ls : List (Fin 12),
          fockSumInt (flatMapList (fun l => [lineA l, lineB l]) ls) w =
            fockSumInt ls (fun l => w (lineA l) + w (lineB l)) := by
        intro ls; induction ls with
        | nil => rfl
        | cons l r ih => simp only [flatMapList, List.cons_append, List.nil_append, fockSumInt, ih]; omega
      exact hAux (List.finRange 12)
    rw [← hSumPairs]
    exact fockSumInt_subset_eq (List.finRange 24) pairs w finRange24_nodup hPnd
      (fun a _ => by
        refine (mem_flatMapList_iff _ _ a).mpr ⟨lineOfSlot a, mem_finRange12 _, ?_⟩
        rcases line_geom_facts.2.2.1 a with h1 | h2
        · exact h1 ▸ List.Mem.head _
        · exact h2 ▸ List.Mem.tail _ (List.Mem.head _))
      (fun a _ hNot => absurd (mem_finRange24 a) hNot)
  exact hParts (fun a => (d a).speciesInd s r)

def isLoneLine9 (d : FullDock9) (l : Fin 12) : Bool :=
  match d (lineA l), d (lineB l) with
  | .occ _ _, .empty => true
  | .empty, .occ _ _ => true
  | _, _ => false

def isFullLine9 (d : FullDock9) (l : Fin 12) : Bool :=
  match d (lineA l), d (lineB l) with
  | .occ _ _, .occ _ _ => true
  | _, _ => false

def isOppSignLine9 (d : FullDock9) (l : Fin 12) : Bool :=
  match d (lineA l), d (lineB l) with
  | .occ sA _, .occ sB _ => decide (sA ≠ sB)
  | _, _ => false

def isSameSignEqRoleLine9 (d : FullDock9) (l : Fin 12) : Bool :=
  match d (lineA l), d (lineB l) with
  | .occ sA rA, .occ sB rB => decide (sA = sB ∧ rA = rB)
  | _, _ => false

def isSameSignDiffRoleLine9 (d : FullDock9) (l : Fin 12) : Bool :=
  match d (lineA l), d (lineB l) with
  | .occ sA rA, .occ sB rB => decide (sA = sB ∧ rA ≠ rB)
  | _, _ => false

def isSoleIdentPairAt9 (d : FullDock9) (l : Fin 12) : Bool :=
  isSameSignEqRoleLine9 d l &&
    (List.finRange 24).all (fun s => decide (s = lineA l ∨ s = lineB l ∨ d s = .empty))

def findSolePairLine9 (d : FullDock9) : Option (Fin 12) :=
  (List.finRange 12).find? (fun l => isSoleIdentPairAt9 d l)

def isSoleIdentPairDock9 (d : FullDock9) : Bool := (findSolePairLine9 d).isSome
def solePairLine9 (d : FullDock9) : Fin 12 := (findSolePairLine9 d).getD ⟨0, by decide⟩

def moveSolePairDock9 (m : Fin 12) (d : FullDock9) : FullDock9 :=
  match findSolePairLine9 d with
  | none => d
  | some l =>
    let v := d (lineA l)
    fun s => if s = lineA m ∨ s = lineB m then v else .empty

def moveSolePairConfig9 (g : Mat5) (m : Fin 12) (c : HoneycombConfig9) : HoneycombConfig9 :=
  c.setDock g (moveSolePairDock9 m (c.lookup g))

private theorem soleIdentPairAt9_unique (d : FullDock9) (l₁ l₂ : Fin 12)
    (h1 : isSoleIdentPairAt9 d l₁ = true) (h2 : isSoleIdentPairAt9 d l₂ = true) : l₁ = l₂ := by
  by_contra heq
  unfold isSoleIdentPairAt9 at h1 h2; rw [Bool.and_eq_true] at h1 h2
  have hAll1 := (list_all_eq_true_iff _ _).mp h1.2 (lineA l₂) (mem_finRange24 (lineA l₂))
  have hDisj := line_geom_facts.2.2.2.1 l₁ l₂ heq
  have hEmpty : d (lineA l₂) = .empty := by
    rcases of_decide_eq_true hAll1 with hA | hB | hE
    · exact absurd hA.symm hDisj.1
    · exact absurd hB.symm hDisj.2.2.1
    · exact hE
  have hSame := h2.1; unfold isSameSignEqRoleLine9 at hSame; rw [hEmpty] at hSame; exact Bool.noConfusion hSame

private theorem findSolePairLine9_of_at (d : FullDock9) (l : Fin 12)
    (h : isSoleIdentPairAt9 d l = true) : findSolePairLine9 d = some l := by
  unfold findSolePairLine9
  have hSome : ((List.finRange 12).find? (fun k => isSoleIdentPairAt9 d k)).isSome = true := by
    have hAux : ∀ xs : List (Fin 12), l ∈ xs → (xs.find? (fun k => isSoleIdentPairAt9 d k)).isSome = true := by
      intro xs; induction xs with
      | nil => intro hm; cases hm
      | cons x r ih =>
        intro hm; simp only [List.find?]
        cases hpx : isSoleIdentPairAt9 d x with
        | true => rfl
        | false => cases hm with | head => rw [hpx] at h; exact Bool.noConfusion h | tail _ h' => exact ih h'
    exact hAux (List.finRange 12) (mem_finRange12 l)
  cases hf : (List.finRange 12).find? (fun k => isSoleIdentPairAt9 d k) with
  | none => rw [hf] at hSome; exact Bool.noConfusion hSome
  | some k => rw [soleIdentPairAt9_unique d k l (find?_eq_some_iff _ _ _ hf).2 h]

private theorem isSoleIdentPairAt9_move (d : FullDock9) (l m : Fin 12)
    (hl : isSoleIdentPairAt9 d l = true) : isSoleIdentPairAt9 (moveSolePairDock9 m d) m = true := by
  unfold moveSolePairDock9; rw [findSolePairLine9_of_at d l hl]
  have hSame := ((Bool.and_eq_true _ _).mp hl).1; unfold isSameSignEqRoleLine9 at hSame
  cases hA : d (lineA l) with
  | empty => rw [hA] at hSame; exact Bool.noConfusion hSame
  | occ s r =>
    unfold isSoleIdentPairAt9 isSameSignEqRoleLine9; rw [Bool.and_eq_true]
    refine ⟨by dsimp only; rw [ite_eq_left (Or.inl rfl), ite_eq_left (Or.inr rfl), hA]; exact decide_eq_true ⟨rfl, rfl⟩,
            (list_all_eq_true_iff _ _).mpr fun s' _ => ?_⟩
    if hs : s' = lineA m ∨ s' = lineB m then
      rcases hs with h1 | h2
      · exact decide_eq_true (Or.inl h1)
      · exact decide_eq_true (Or.inr (Or.inl h2))
    else exact decide_eq_true (Or.inr (Or.inr (ite_eq_right hs)))

private theorem moveSolePairDock9_spec (d : FullDock9) (hAct : isSoleIdentPairDock9 d = true) :
    (∀ m : Fin 12, isSoleIdentPairDock9 (moveSolePairDock9 m d) = true) ∧
    (∀ m : Fin 12, solePairLine9 (moveSolePairDock9 m d) = m) ∧
    (∀ m₁ m₂ : Fin 12, moveSolePairDock9 m₁ (moveSolePairDock9 m₂ d) = moveSolePairDock9 m₁ d) ∧
    (moveSolePairDock9 (solePairLine9 d) d = d) ∧
    (∀ m : Fin 12, moveSolePairDock9 m d ≠ v1FullDock9) ∧
    (∀ m : Fin 12, fullDock9Charge (moveSolePairDock9 m d) = fullDock9Charge d) ∧
    (∀ (m : Fin 12) (s : Sign) (r : Fin 9), fullDock9SpeciesCount s r (moveSolePairDock9 m d) = fullDock9SpeciesCount s r d) ∧
    (∀ (m k : Fin 12) (s : Sign) (r : Fin 9),
      fullDock9LineSpeciesCount k s r (moveSolePairDock9 m d) % 2 = fullDock9LineSpeciesCount k s r d % 2) := by
  unfold isSoleIdentPairDock9 at hAct
  cases hf : findSolePairLine9 d with
  | none => rw [hf] at hAct; exact Bool.noConfusion hAct
  | some l =>
    have hl : isSoleIdentPairAt9 d l = true := (find?_eq_some_iff _ _ _ hf).2
    have hSame := ((Bool.and_eq_true _ _).mp hl).1
    have hAll := (list_all_eq_true_iff _ _).mp ((Bool.and_eq_true _ _).mp hl).2
    have hVal : ∃ (s : Sign) (r : Fin 9), d (lineA l) = .occ s r ∧ d (lineB l) = .occ s r := by
      unfold isSameSignEqRoleLine9 at hSame
      cases hA : d (lineA l) with
      | empty => rw [hA] at hSame; exact Bool.noConfusion hSame
      | occ sA rA =>
        cases hB : d (lineB l) with
        | empty => rw [hA, hB] at hSame; exact Bool.noConfusion hSame
        | occ sB rB =>
          rw [hA, hB] at hSame; have ⟨hs, hr⟩ := of_decide_eq_true hSame
          exact ⟨sA, rA, rfl, by rw [← hs, ← hr]⟩
    obtain ⟨s₀, r₀, hA0, hB0⟩ := hVal
    have hMoveFind : ∀ m : Fin 12, findSolePairLine9 (moveSolePairDock9 m d) = some m :=
      fun m => findSolePairLine9_of_at _ m (isSoleIdentPairAt9_move d l m hl)
    have hSole : solePairLine9 d = l := by unfold solePairLine9; rw [hf]; rfl
    have hOthD : ∀ a : Fin 24, a ≠ lineA l → a ≠ lineB l → d a = .empty := fun a hA hB => by
      rcases of_decide_eq_true (hAll a (mem_finRange24 a)) with h1 | h2 | h3
      · exact absurd h1 hA
      · exact absurd h2 hB
      · exact h3
    have hDockSum : ∀ (w : SlotState9 → Int) (hw0 : w .empty = 0) (k : Fin 12) (dk : FullDock9),
        dk (lineA k) = .occ s₀ r₀ → dk (lineB k) = .occ s₀ r₀ →
        (∀ a : Fin 24, a ≠ lineA k → a ≠ lineB k → dk a = .empty) →
        fockSumInt (List.finRange 24) (fun a => w (dk a)) = w (.occ s₀ r₀) + w (.occ s₀ r₀) := by
      intro w hw0 k dk hkA hkB hkOth
      have hneAB : lineA k ≠ lineB k := (line_geom_facts.1 k).2.2
      rw [fockSumInt_eraseOne (lineA k) (List.finRange 24) _ (mem_finRange24 (lineA k))]
      have hBin : lineB k ∈ eraseOne (lineA k) (List.finRange 24) :=
        (mem_eraseOne_iff (lineA k) (lineB k) finRange24_nodup).mpr ⟨mem_finRange24 (lineB k), hneAB.symm⟩
      rw [fockSumInt_eraseOne (lineB k) _ _ hBin]
      have hRest0 : fockSumInt (eraseOne (lineB k) (eraseOne (lineA k) (List.finRange 24))) (fun a => w (dk a)) = 0 := by
        refine fockSumInt_zero_of_all_zero _ _ fun a ha => ?_
        have ⟨hs1, hneB⟩ := (mem_eraseOne_iff (lineB k) a (isNodup_eraseOne (lineA k) finRange24_nodup)).mp ha
        have ⟨_, hneA⟩ := (mem_eraseOne_iff (lineA k) a finRange24_nodup).mp hs1
        rw [hkOth a hneA hneB, hw0]
      rw [hRest0, hkA, hkB]; omega
    have hMoveA : ∀ m, moveSolePairDock9 m d (lineA m) = .occ s₀ r₀ := fun m => by
      unfold moveSolePairDock9; rw [hf]; dsimp only; rw [ite_eq_left (Or.inl rfl), hA0]
    have hMoveB : ∀ m, moveSolePairDock9 m d (lineB m) = .occ s₀ r₀ := fun m => by
      unfold moveSolePairDock9; rw [hf]; dsimp only; rw [ite_eq_left (Or.inr rfl), hA0]
    have hMoveOth : ∀ m (a : Fin 24), a ≠ lineA m → a ≠ lineB m → moveSolePairDock9 m d a = .empty := fun m a hA hB => by
      unfold moveSolePairDock9; rw [hf]; dsimp only; rw [ite_eq_right (fun h => match h with | Or.inl e => hA e | Or.inr e => hB e)]
    refine ⟨fun m => by unfold isSoleIdentPairDock9; rw [hMoveFind m]; rfl,
            fun m => by unfold solePairLine9; rw [hMoveFind m]; rfl, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · intro m₁ m₂
      have h1 : moveSolePairDock9 m₁ (moveSolePairDock9 m₂ d) =
          fun s => if s = lineA m₁ ∨ s = lineB m₁ then (moveSolePairDock9 m₂ d) (lineA m₂) else .empty := by
        change (match findSolePairLine9 (moveSolePairDock9 m₂ d) with
          | none => moveSolePairDock9 m₂ d
          | some k => fun s => if s = lineA m₁ ∨ s = lineB m₁ then (moveSolePairDock9 m₂ d) (lineA k) else .empty) = _
        rw [hMoveFind m₂]
      rw [h1]; funext s; unfold moveSolePairDock9; rw [hf]; dsimp only; rw [ite_eq_left (Or.inl rfl)]
    · rw [hSole]; funext s; unfold moveSolePairDock9; rw [hf]; dsimp only
      if hsA : s = lineA l then rw [ite_eq_left (Or.inl hsA), hsA]
      else if hsB : s = lineB l then rw [ite_eq_left (Or.inr hsB), hsB, hA0, hB0]
      else rw [ite_eq_right (fun h => match h with | Or.inl e => hsA e | Or.inr e => hsB e), hOthD s hsA hsB]
    · intro m heq
      have h0 := congrFun heq (lineA m); rw [hMoveA m] at h0; exact SlotState9.noConfusion h0
    · intro m
      unfold fullDock9Charge
      rw [hDockSum SlotState9.charge rfl m _ (hMoveA m) (hMoveB m) (hMoveOth m),
          hDockSum SlotState9.charge rfl l d hA0 hB0 hOthD]
    · intro m s r
      unfold fullDock9SpeciesCount
      rw [hDockSum (SlotState9.speciesInd s r) rfl m _ (hMoveA m) (hMoveB m) (hMoveOth m),
          hDockSum (SlotState9.speciesInd s r) rfl l d hA0 hB0 hOthD]
    · intro m k s r
      have hMod0 : ∀ (j : Fin 12) (dj : FullDock9),
          dj (lineA j) = .occ s₀ r₀ → dj (lineB j) = .occ s₀ r₀ →
          (∀ a : Fin 24, a ≠ lineA j → a ≠ lineB j → dj a = .empty) →
          fullDock9LineSpeciesCount k s r dj % 2 = 0 := by
        intro j dj hjA hjB hjOth
        unfold fullDock9LineSpeciesCount
        if hkj : k = j then
          subst hkj; rw [hjA, hjB]; omega
        else
          have hD := line_geom_facts.2.2.2.1 k j hkj
          rw [hjOth (lineA k) hD.1 hD.2.1, hjOth (lineB k) hD.2.2.1 hD.2.2.2]; rfl
      rw [hMod0 m _ (hMoveA m) (hMoveB m) (hMoveOth m), hMod0 l d hA0 hB0 hOthD]

/-! ### The 6 Concrete 9-Role Fock Unitaries (`K9`, `D9`, `M_meet9`, `M_pair9`, `Φ_odd9`, `S9`) -/

def composeLines9 (f : Fin 12 → FockUnitary NinthLoc6 HoneycombConfig9) :
    List (Fin 12) → FockUnitary NinthLoc6 HoneycombConfig9
  | [] => FockUnitary.id
  | l :: ls => FockUnitary.comp (f l) (composeLines9 f ls)

def lineBounceKPerm9 (g : Mat5) (l : Fin 12) (c : HoneycombConfig9) : HoneycombConfig9 :=
  if isOppSignLine9 (c.lookup g) l then swapLineSlotsConfig9 g l c else c

-- [helper]
theorem lineBounceKPerm9_inv (g : Mat5) (l : Fin 12) (c : HoneycombConfig9) :
    lineBounceKPerm9 g l (lineBounceKPerm9 g l c) = c := by
  unfold lineBounceKPerm9
  cases h : isOppSignLine9 (c.lookup g) l with
  | false => simp [h]
  | true =>
    rw [ite_eq_left rfl]
    have hSwap : isOppSignLine9 ((swapLineSlotsConfig9 g l c).lookup g) l = true := by
      unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_left rfl]
      unfold isOppSignLine9 at h ⊢; unfold swapLineSlotsDock9
      have hne := (line_geom_facts.1 l).2.2; simp only [ite_true, ite_eq_right hne.symm]
      cases hA : c.lookup g (lineA l) <;> cases hB : c.lookup g (lineB l) <;> rw [hA, hB] at h
      all_goals try exact Bool.noConfusion h
      exact decide_eq_true (fun e => (of_decide_eq_true h) e.symm)
    rw [ite_eq_left hSwap]; unfold swapLineSlotsConfig9
    rw [lookup_setDock9, ite_eq_left rfl, setDock9_setDock9_same, swapLineSlotsDock9_inv, setDock9_lookup_self]

def lineBounceK9Unit (g : Mat5) (l : Fin 12) : FockUnitary NinthLoc6 HoneycombConfig9 :=
  FockUnitary.comp
    (phaseUnitary (R := NinthLoc6)
      (fun c => if isOppSignLine9 (c.lookup g) l then NinthLoc6.neg NinthLoc6.one else NinthLoc6.one)
      (fun c => by cases isOppSignLine9 (c.lookup g) l <;> exact Quot.sound (by decide)))
    (permUnitary (R := NinthLoc6) (lineBounceKPerm9 g l) (lineBounceKPerm9 g l)
      (lineBounceKPerm9_inv g l) (lineBounceKPerm9_inv g l))

def siteBounceK9Unit (g : Mat5) : FockUnitary NinthLoc6 HoneycombConfig9 :=
  composeLines9 (lineBounceK9Unit g) (List.finRange 12)

def lineHalfCoin9Unit (g : Mat5) (l : Fin 12) : FockUnitary NinthLoc6 HoneycombConfig9 :=
  FockUnitary.comp
    (phaseUnitary (R := NinthLoc6)
      (fun c => if isFullLine9 (c.lookup g) l then NinthLoc6.zeta6 else NinthLoc6.one)
      (fun c => by
        cases isFullLine9 (c.lookup g) l with
        | false => exact Quot.sound (by decide)
        | true => exact thm_fock_ring_and_gate_identities.2.2.2.2.1))
    (block2Unitary (R := NinthLoc6)
      (swapLineSlotsConfig9 g l)
      (fun c => isLoneLine9 (c.lookup g) l)
      NinthLoc6.coinDiag NinthLoc6.coinOff
      (fun c => by
        unfold swapLineSlotsConfig9
        rw [lookup_setDock9, ite_eq_left rfl, setDock9_setDock9_same, swapLineSlotsDock9_inv, setDock9_lookup_self])
      (fun c => by
        unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_left rfl]
        unfold isLoneLine9 swapLineSlotsDock9; have hne := (line_geom_facts.1 l).2.2
        simp only [ite_true, ite_eq_right hne.symm]
        cases c.lookup g (lineA l) <;> cases c.lookup g (lineB l) <;> rfl)
      thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.1
      thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.2.1)

def siteHalfCoin9Unit (g : Mat5) : FockUnitary NinthLoc6 HoneycombConfig9 :=
  composeLines9 (lineHalfCoin9Unit g) (List.finRange 12)

/-- Full 9-role `M_meet9` on line `l`: phase `ω` on all `9` same-role like-sign pairs `r₁ = r₂`,
    and exact Eisenstein `2 × 2` unitary `(ζ_6/2, (ω - 1)/2)` on all `36` unordered distinct-role
    like-sign pairs `r₁ ≠ r₂` in `Fin 9` (matching `test/universe.ts` verbatim). -/
def lineMeet9Unit (g : Mat5) (l : Fin 12) : FockUnitary NinthLoc6 HoneycombConfig9 :=
  FockUnitary.comp
    (phaseUnitary (R := NinthLoc6)
      (fun c => if isSameSignEqRoleLine9 (c.lookup g) l then NinthLoc6.omega else NinthLoc6.one)
      (fun c => by
        cases isSameSignEqRoleLine9 (c.lookup g) l with
        | false => exact Quot.sound (by decide)
        | true => exact thm_fock_ring_and_gate_identities.2.2.2.2.2.1))
    (block2Unitary (R := NinthLoc6)
      (swapLineRolesConfig9 g l)
      (fun c => isSameSignDiffRoleLine9 (c.lookup g) l)
      NinthLoc6.meetKeep NinthLoc6.meetSwap
      (fun c => by
        unfold swapLineRolesConfig9
        rw [lookup_setDock9, ite_eq_left rfl, setDock9_setDock9_same, swapLineRolesDock9_inv, setDock9_lookup_self])
      (fun c => by
        unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_left rfl]
        unfold isSameSignDiffRoleLine9 swapLineRolesDock9; have hne := (line_geom_facts.1 l).2.2
        cases hA : c.lookup g (lineA l) with
        | empty => dsimp only; rw [hA]
        | occ sA rA =>
          cases hB : c.lookup g (lineB l) with
          | empty => dsimp only; rw [hA, hB]
          | occ sB rB =>
            simp only [ite_true, ite_eq_right hne.symm]
            apply Bool.eq_iff_iff.mpr; simp only [decide_eq_true_eq]
            exact ⟨fun ⟨hs, hr⟩ => ⟨hs, hr.symm⟩, fun ⟨hs, hr⟩ => ⟨hs, hr.symm⟩⟩)
      thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.2.2.2.2.1
      thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.2.2.2.2.2.2.1)

def siteMeet9Unit (g : Mat5) : FockUnitary NinthLoc6 HoneycombConfig9 :=
  composeLines9 (lineMeet9Unit g) (List.finRange 12)

def siteMPair9Unit (g : Mat5) : FockUnitary NinthLoc6 HoneycombConfig9 :=
  block12Unitary (R := NinthLoc6)
    (fun c => isSoleIdentPairDock9 (c.lookup g))
    (fun c => solePairLine9 (c.lookup g))
    (fun m c => moveSolePairConfig9 g m c)
    NinthLoc6.zeta18 NinthLoc6.inv12
    (fun m c h => by unfold moveSolePairConfig9; rw [lookup_setDock9, ite_eq_left rfl]; exact (moveSolePairDock9_spec (c.lookup g) h).1 m)
    (fun m₁ m₂ c h => by unfold moveSolePairConfig9; rw [lookup_setDock9, ite_eq_left rfl, setDock9_setDock9_same, (moveSolePairDock9_spec (c.lookup g) h).2.2.1 m₁ m₂])
    (fun c h => by unfold moveSolePairConfig9; rw [(moveSolePairDock9_spec (c.lookup g) h).2.2.2.1, setDock9_lookup_self])
    (fun m c h => by unfold moveSolePairConfig9; rw [lookup_setDock9, ite_eq_left rfl]; exact (moveSolePairDock9_spec (c.lookup g) h).2.1 m)
    thm_fock_ring_and_gate_identities.2.2.1
    thm_fock_ring_and_gate_identities.2.2.2.1
    thm_fock_ring_and_gate_identities.2.2.2.2.2.2.1

/-- 9-role chiral dock invariant (`W(F_4)^+`-even, `R`-even, `CP`-even, vacuum-vanishing). -/
structure ChiralInvariant9 where
  chi : FullDock9 → Int
  chi_v1 : chi v1FullDock9 = 0
  chi_rev : ∀ d : FullDock9, chi (revFullDock9 d) = chi d
  chi_cp : ∀ d : FullDock9, chi (cpFullDock9 d) = chi d

def sitePhiOdd9Unit (χ : ChiralInvariant9) (g : Mat5) : FockUnitary NinthLoc6 HoneycombConfig9 :=
  phaseUnitary (R := NinthLoc6)
    (fun c => NinthLoc6.zeta6Pow (dockParity g * χ.chi (c.lookup g)))
    (fun _c => (thm_fock_ring_and_gate_identities.2.2.2.2.2.2.2.1 _).1)

/-! ### `LocalSiteFamily9` Instances & Global 9-Role Unitaries -/

-- [helper]
theorem lineBounceK9Unit_op (g : Mat5) (l : Fin 12) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9) :
    (lineBounceK9Unit g l).op ψ c =
      NinthLoc6.mul (if isOppSignLine9 (c.lookup g) l = true then NinthLoc6.neg NinthLoc6.one else NinthLoc6.one)
        (ψ (lineBounceKPerm9 g l c)) := rfl

-- [helper]
theorem lineBounceK9Unit_dag (g : Mat5) (l : Fin 12) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9) :
    (lineBounceK9Unit g l).dag ψ c =
      NinthLoc6.mul (NinthLoc6.conj (if isOppSignLine9 ((lineBounceKPerm9 g l c).lookup g) l = true then NinthLoc6.neg NinthLoc6.one else NinthLoc6.one))
        (ψ (lineBounceKPerm9 g l c)) := rfl

-- [helper]
theorem lineHalfCoin9Unit_op (g : Mat5) (l : Fin 12) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9) :
    (lineHalfCoin9Unit g l).op ψ c =
      NinthLoc6.mul (if isFullLine9 (c.lookup g) l = true then NinthLoc6.zeta6 else NinthLoc6.one)
        (if isLoneLine9 (c.lookup g) l = true then
          NinthLoc6.add (NinthLoc6.mul NinthLoc6.coinDiag (ψ c))
                        (NinthLoc6.mul NinthLoc6.coinOff (ψ (swapLineSlotsConfig9 g l c)))
        else ψ c) := rfl

-- [helper]
theorem lineHalfCoin9Unit_dag (g : Mat5) (l : Fin 12) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9) :
    (lineHalfCoin9Unit g l).dag ψ c =
      if isLoneLine9 (c.lookup g) l = true then
        NinthLoc6.add
          (NinthLoc6.mul (NinthLoc6.conj NinthLoc6.coinDiag)
            (NinthLoc6.mul (NinthLoc6.conj (if isFullLine9 (c.lookup g) l = true then NinthLoc6.zeta6 else NinthLoc6.one)) (ψ c)))
          (NinthLoc6.mul (NinthLoc6.conj NinthLoc6.coinOff)
            (NinthLoc6.mul (NinthLoc6.conj (if isFullLine9 ((swapLineSlotsConfig9 g l c).lookup g) l = true then NinthLoc6.zeta6 else NinthLoc6.one)) (ψ (swapLineSlotsConfig9 g l c))))
      else
        NinthLoc6.mul (NinthLoc6.conj (if isFullLine9 (c.lookup g) l = true then NinthLoc6.zeta6 else NinthLoc6.one)) (ψ c) := rfl

-- [helper]
theorem lineMeet9Unit_op (g : Mat5) (l : Fin 12) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9) :
    (lineMeet9Unit g l).op ψ c =
      NinthLoc6.mul (if isSameSignEqRoleLine9 (c.lookup g) l = true then NinthLoc6.omega else NinthLoc6.one)
        (if isSameSignDiffRoleLine9 (c.lookup g) l = true then
          NinthLoc6.add (NinthLoc6.mul NinthLoc6.meetKeep (ψ c))
                        (NinthLoc6.mul NinthLoc6.meetSwap (ψ (swapLineRolesConfig9 g l c)))
        else ψ c) := rfl

-- [helper]
theorem lineMeet9Unit_dag (g : Mat5) (l : Fin 12) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9) :
    (lineMeet9Unit g l).dag ψ c =
      if isSameSignDiffRoleLine9 (c.lookup g) l = true then
        NinthLoc6.add
          (NinthLoc6.mul (NinthLoc6.conj NinthLoc6.meetKeep)
            (NinthLoc6.mul (NinthLoc6.conj (if isSameSignEqRoleLine9 (c.lookup g) l = true then NinthLoc6.omega else NinthLoc6.one)) (ψ c)))
          (NinthLoc6.mul (NinthLoc6.conj NinthLoc6.meetSwap)
            (NinthLoc6.mul (NinthLoc6.conj (if isSameSignEqRoleLine9 ((swapLineRolesConfig9 g l c).lookup g) l = true then NinthLoc6.omega else NinthLoc6.one)) (ψ (swapLineRolesConfig9 g l c))))
      else
        NinthLoc6.mul (NinthLoc6.conj (if isSameSignEqRoleLine9 (c.lookup g) l = true then NinthLoc6.omega else NinthLoc6.one)) (ψ c) := rfl

-- [helper]
theorem siteMPair9Unit_op (g : Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9) :
    (siteMPair9Unit g).op ψ c =
      if isSoleIdentPairDock9 (c.lookup g) = true then
        NinthLoc6.add (ψ c) (NinthLoc6.mul NinthLoc6.pairHop (sumFin12 (fun m => ψ (moveSolePairConfig9 g m c))))
      else ψ c := rfl

-- [helper]
theorem siteMPair9Unit_dag (g : Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9) :
    (siteMPair9Unit g).dag ψ c =
      if isSoleIdentPairDock9 (c.lookup g) = true then
        NinthLoc6.add (ψ c)
          (NinthLoc6.mul (NinthLoc6.mul (NinthLoc6.sub (NinthLoc6.conj NinthLoc6.zeta18) NinthLoc6.one) NinthLoc6.inv12)
            (sumFin12 (fun m => ψ (moveSolePairConfig9 g m c))))
      else ψ c := rfl

-- [helper]
theorem nloc_block12Op9 (act : HoneycombConfig9 → Bool)
    (moveTo : Fin 12 → HoneycombConfig9 → HoneycombConfig9)
    (u inv12 : NinthLoc6) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9) :
    block12Op (R := NinthLoc6) act moveTo u inv12 ψ c =
      if act c = true then
        NinthLoc6.add (ψ c)
          (NinthLoc6.mul (NinthLoc6.mul (NinthLoc6.sub u NinthLoc6.one) inv12)
            (sumFin12 (fun m => ψ (moveTo m c))))
      else ψ c := rfl

-- [helper]
theorem nloc_sumFin12_mul_left (a : NinthLoc6) (f : Fin 12 → NinthLoc6) :
    sumFin12 (fun m => NinthLoc6.mul a (f m)) = NinthLoc6.mul a (sumFin12 f) :=
  sumFin12_mul_left (R := NinthLoc6) a f

-- [helper]
theorem nloc_sumFin12_add (f g : Fin 12 → NinthLoc6) :
    sumFin12 (fun m => NinthLoc6.add (f m) (g m)) = NinthLoc6.add (sumFin12 f) (sumFin12 g) :=
  sumFin12_add (R := NinthLoc6) f g

-- [helper]
theorem sitePhiOdd9Unit_op (χ : ChiralInvariant9) (g : Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9) :
    (sitePhiOdd9Unit χ g).op ψ c = NinthLoc6.mul (NinthLoc6.zeta6Pow (dockParity g * χ.chi (c.lookup g))) (ψ c) := by
  unfold sitePhiOdd9Unit phaseUnitary; rfl

-- [helper]
theorem sitePhiOdd9Unit_dag (χ : ChiralInvariant9) (g : Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9) :
    (sitePhiOdd9Unit χ g).dag ψ c = NinthLoc6.mul (NinthLoc6.conj (NinthLoc6.zeta6Pow (dockParity g * χ.chi (c.lookup g)))) (ψ c) := by
  unfold sitePhiOdd9Unit phaseUnitary; rfl

-- [helper]
theorem composeLines9_local_eq (g : Mat5) (f : Fin 12 → FockUnitary NinthLoc6 HoneycombConfig9)
    (hf : ∀ l ψ₁ ψ₂ c, (∀ c', c'.activeDocks = c.activeDocks → (∀ h, h ≠ g → c'.lookup h = c.lookup h) → ψ₁ c' = ψ₂ c') → (f l).op ψ₁ c = (f l).op ψ₂ c)
    (ls : List (Fin 12)) (ψ₁ ψ₂ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9)
    (h : ∀ c', c'.activeDocks = c.activeDocks → (∀ h, h ≠ g → c'.lookup h = c.lookup h) → ψ₁ c' = ψ₂ c') :
    (composeLines9 f ls).op ψ₁ c = (composeLines9 f ls).op ψ₂ c := by
  induction ls generalizing c with
  | nil => exact h c rfl (fun _ _ => rfl)
  | cons l rest ih =>
    simp only [composeLines9, FockUnitary.comp]
    exact hf l _ _ c fun c' hc' hOth => ih c' (fun c'' hc'' hOth' => h c'' (hc''.trans hc') (fun x hx => (hOth' x hx).trans (hOth x hx)))

-- [helper]
theorem composeLines9_local_dag_eq (g : Mat5) (f : Fin 12 → FockUnitary NinthLoc6 HoneycombConfig9)
    (hf : ∀ l ψ₁ ψ₂ c, (∀ c', c'.activeDocks = c.activeDocks → (∀ h, h ≠ g → c'.lookup h = c.lookup h) → ψ₁ c' = ψ₂ c') → (f l).dag ψ₁ c = (f l).dag ψ₂ c)
    (ls : List (Fin 12)) (ψ₁ ψ₂ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9)
    (h : ∀ c', c'.activeDocks = c.activeDocks → (∀ h, h ≠ g → c'.lookup h = c.lookup h) → ψ₁ c' = ψ₂ c') :
    (composeLines9 f ls).dag ψ₁ c = (composeLines9 f ls).dag ψ₂ c := by
  induction ls generalizing ψ₁ ψ₂ c with
  | nil => exact h c rfl (fun _ _ => rfl)
  | cons l rest ih =>
    simp only [composeLines9, FockUnitary.comp]
    exact ih _ _ c fun c' hc' hOth => hf l _ _ c' fun c'' hc'' hOth' => h c'' (hc''.trans hc') (fun x hx => (hOth' x hx).trans (hOth x hx))

-- [helper]
theorem composeLines9_zero (f : Fin 12 → FockUnitary NinthLoc6 HoneycombConfig9)
    (hf : ∀ l, (f l).op zeroVec = zeroVec) (ls : List (Fin 12)) : (composeLines9 f ls).op zeroVec = zeroVec := by
  induction ls with | nil => rfl | cons l r ih => simp only [composeLines9, FockUnitary.comp]; rw [ih, hf l]

-- [helper]
theorem composeLines9_dag_zero (f : Fin 12 → FockUnitary NinthLoc6 HoneycombConfig9)
    (hf : ∀ l, (f l).dag zeroVec = zeroVec) (ls : List (Fin 12)) : (composeLines9 f ls).dag zeroVec = zeroVec := by
  induction ls with | nil => rfl | cons l r ih => simp only [composeLines9, FockUnitary.comp]; rw [hf l, ih]

-- [helper]
theorem composeLines9_idle (f : Fin 12 → FockUnitary NinthLoc6 HoneycombConfig9)
    (c : HoneycombConfig9) (hf : ∀ l ψ, (f l).op ψ c = ψ c) (ls : List (Fin 12)) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    (composeLines9 f ls).op ψ c = ψ c := by
  induction ls with | nil => rfl | cons l r ih => simp only [composeLines9, FockUnitary.comp]; rw [hf l, ih]

-- [helper]
theorem composeLines9_dag_idle (f : Fin 12 → FockUnitary NinthLoc6 HoneycombConfig9)
    (c : HoneycombConfig9) (hf : ∀ l ψ, (f l).dag ψ c = ψ c) (ls : List (Fin 12)) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    (composeLines9 f ls).dag ψ c = ψ c := by
  induction ls generalizing ψ with | nil => rfl | cons l r ih => simp only [composeLines9, FockUnitary.comp]; rw [ih, hf l]

-- [helper]
theorem composeLines9_comm (f₁ f₂ : Fin 12 → FockUnitary NinthLoc6 HoneycombConfig9)
    (h : ∀ l₁ l₂ ψ, (f₁ l₁).op ((f₂ l₂).op ψ) = (f₂ l₂).op ((f₁ l₁).op ψ))
    (ls₁ ls₂ : List (Fin 12)) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    (composeLines9 f₁ ls₁).op ((composeLines9 f₂ ls₂).op ψ) = (composeLines9 f₂ ls₂).op ((composeLines9 f₁ ls₁).op ψ) := by
  have hOne : ∀ l₁ ls ψ, (f₁ l₁).op ((composeLines9 f₂ ls).op ψ) = (composeLines9 f₂ ls).op ((f₁ l₁).op ψ) := by
    intro l₁ ls; induction ls with | nil => intro _; rfl | cons l₂ r ih => intro ψ; simp only [composeLines9, FockUnitary.comp]; rw [h l₁ l₂, ih]
  induction ls₁ with | nil => rfl | cons l₁ r ih => simp only [composeLines9, FockUnitary.comp]; rw [ih, hOne l₁ ls₂]

-- [helper]
theorem lineBounceK9_self_adj (g : Mat5) (l : Fin 12) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    (lineBounceK9Unit g l).dag ψ = (lineBounceK9Unit g l).op ψ := by
  funext c; rw [lineBounceK9Unit_dag, lineBounceK9Unit_op]
  cases h : isOppSignLine9 (c.lookup g) l with
  | false =>
    have hEq : lineBounceKPerm9 g l c = c := by unfold lineBounceKPerm9; rw [h, ite_bool_false]
    rw [hEq, h, ite_bool_false]; exact congrArg (fun z => NinthLoc6.mul z (ψ c)) (Quot.sound (by decide))
  | true =>
    have hSwap : isOppSignLine9 ((lineBounceKPerm9 g l c).lookup g) l = true := by
      unfold lineBounceKPerm9; rw [ite_eq_left h]; unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_left rfl]
      unfold isOppSignLine9 at h ⊢; unfold swapLineSlotsDock9; have hne := (line_geom_facts.1 l).2.2
      simp only [ite_true, ite_eq_right hne.symm]
      cases hA : c.lookup g (lineA l) <;> cases hB : c.lookup g (lineB l) <;> rw [hA, hB] at h
      all_goals try exact Bool.noConfusion h
      exact decide_eq_true (fun e => (of_decide_eq_true h) e.symm)
    rw [hSwap, ite_bool_true]; exact congrArg (fun z => NinthLoc6.mul z (ψ (lineBounceKPerm9 g l c))) (Quot.sound (by decide))

-- [helper]
theorem lineBounceK9_local_eq (g : Mat5) (l : Fin 12) (ψ₁ ψ₂ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9)
    (h : ∀ c', c'.activeDocks = c.activeDocks → (∀ x, x ≠ g → c'.lookup x = c.lookup x) → ψ₁ c' = ψ₂ c') :
    (lineBounceK9Unit g l).op ψ₁ c = (lineBounceK9Unit g l).op ψ₂ c := by
  rw [lineBounceK9Unit_op, lineBounceK9Unit_op]; apply congrArg (NinthLoc6.mul _)
  apply h
  · unfold lineBounceKPerm9; cases isOppSignLine9 (c.lookup g) l with
    | false => rfl | true => exact activeDocks9_setDock_eq c g _ (swapLineSlotsDock9_empty_iff l (c.lookup g))
  · intro x hx; unfold lineBounceKPerm9; cases isOppSignLine9 (c.lookup g) l with
    | false => rfl | true => rw [ite_bool_true]; unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_right hx]

-- [helper]
theorem lineBounceK9_comm_sites (g₁ g₂ : Mat5) (l₁ l₂ : Fin 12) (hne : g₁ ≠ g₂) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    (lineBounceK9Unit g₁ l₁).op ((lineBounceK9Unit g₂ l₂).op ψ) = (lineBounceK9Unit g₂ l₂).op ((lineBounceK9Unit g₁ l₁).op ψ) := by
  funext c; simp only [lineBounceK9Unit_op]
  have hLk1 : (lineBounceKPerm9 g₁ l₁ c).lookup g₂ = c.lookup g₂ := by
    unfold lineBounceKPerm9; cases isOppSignLine9 (c.lookup g₁) l₁ with
    | false => rfl | true => rw [ite_bool_true]; unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_right hne.symm]
  have hLk2 : (lineBounceKPerm9 g₂ l₂ c).lookup g₁ = c.lookup g₁ := by
    unfold lineBounceKPerm9; cases isOppSignLine9 (c.lookup g₂) l₂ with
    | false => rfl | true => rw [ite_bool_true]; unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_right hne]
  have hPerm : lineBounceKPerm9 g₂ l₂ (lineBounceKPerm9 g₁ l₁ c) = lineBounceKPerm9 g₁ l₁ (lineBounceKPerm9 g₂ l₂ c) := by
    change (if isOppSignLine9 ((lineBounceKPerm9 g₁ l₁ c).lookup g₂) l₂ then swapLineSlotsConfig9 g₂ l₂ (lineBounceKPerm9 g₁ l₁ c) else lineBounceKPerm9 g₁ l₁ c) =
           (if isOppSignLine9 ((lineBounceKPerm9 g₂ l₂ c).lookup g₁) l₁ then swapLineSlotsConfig9 g₁ l₁ (lineBounceKPerm9 g₂ l₂ c) else lineBounceKPerm9 g₂ l₂ c)
    rw [hLk1, hLk2]; unfold lineBounceKPerm9
    cases isOppSignLine9 (c.lookup g₁) l₁ <;> cases isOppSignLine9 (c.lookup g₂) l₂
    · rfl
    · rfl
    · rfl
    · simp only [ite_true]; unfold swapLineSlotsConfig9
      rw [lookup_setDock9, ite_eq_right hne.symm, lookup_setDock9, ite_eq_right hne]
      exact setDock9_setDock9_comm c g₁ g₂ _ _ hne
  rw [hLk1, hLk2, hPerm]; change (_ : NinthLoc6) * (_ * _) = _ * (_ * _); ring

def bounceK9Family : LocalSiteFamily9 where
  unit := siteBounceK9Unit
  local_eq := fun g => composeLines9_local_eq g (lineBounceK9Unit g) (lineBounceK9_local_eq g) (List.finRange 12)
  local_dag_eq := fun g => composeLines9_local_dag_eq g (lineBounceK9Unit g)
    (fun l ψ₁ ψ₂ c h => by rw [lineBounceK9_self_adj, lineBounceK9_self_adj]; exact lineBounceK9_local_eq g l ψ₁ ψ₂ c h) (List.finRange 12)
  op_zero := fun g => composeLines9_zero (lineBounceK9Unit g) (fun l => by
    funext c; rw [lineBounceK9Unit_op]; exact NinthLoc6.mul_zero _) (List.finRange 12)
  dag_zero := fun g => composeLines9_dag_zero (lineBounceK9Unit g) (fun l => by
    rw [lineBounceK9_self_adj]; funext c; rw [lineBounceK9Unit_op]; exact NinthLoc6.mul_zero _) (List.finRange 12)
  idle_empty := fun g ψ c h0 => composeLines9_idle (lineBounceK9Unit g) c (fun l φ => by
    rw [lineBounceK9Unit_op]; have hF : isOppSignLine9 (c.lookup g) l = false := by rw [h0]; rfl
    have hP : lineBounceKPerm9 g l c = c := by unfold lineBounceKPerm9; rw [hF, ite_bool_false]
    rw [hF, hP, ite_bool_false]; exact NinthLoc6.one_mul _) (List.finRange 12) ψ
  idle_dag_empty := fun g ψ c h0 => composeLines9_dag_idle (lineBounceK9Unit g) c (fun l φ => by
    rw [lineBounceK9_self_adj, lineBounceK9Unit_op]; have hF : isOppSignLine9 (c.lookup g) l = false := by rw [h0]; rfl
    have hP : lineBounceKPerm9 g l c = c := by unfold lineBounceKPerm9; rw [hF, ite_bool_false]
    rw [hF, hP, ite_bool_false]; exact NinthLoc6.one_mul _) (List.finRange 12) ψ
  comm_sites := fun g₁ g₂ ψ hne => composeLines9_comm (lineBounceK9Unit g₁) (lineBounceK9Unit g₂) (fun l₁ l₂ => lineBounceK9_comm_sites g₁ g₂ l₁ l₂ hne) (List.finRange 12) (List.finRange 12) ψ
  comm_dag_sites := fun g₁ g₂ ψ hne => fockUnitary_comm_dag (fun φ => composeLines9_comm (lineBounceK9Unit g₁) (lineBounceK9Unit g₂) (fun l₁ l₂ => lineBounceK9_comm_sites g₁ g₂ l₁ l₂ hne) (List.finRange 12) (List.finRange 12) φ) ψ

-- [helper]
theorem lineHalfCoin9_local_eq (g : Mat5) (l : Fin 12) (ψ₁ ψ₂ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9)
    (h : ∀ c', c'.activeDocks = c.activeDocks → (∀ x, x ≠ g → c'.lookup x = c.lookup x) → ψ₁ c' = ψ₂ c') :
    (lineHalfCoin9Unit g l).op ψ₁ c = (lineHalfCoin9Unit g l).op ψ₂ c ∧
    (lineHalfCoin9Unit g l).dag ψ₁ c = (lineHalfCoin9Unit g l).dag ψ₂ c := by
  have hAct := activeDocks9_setDock_eq c g _ (swapLineSlotsDock9_empty_iff l (c.lookup g))
  have hOth : ∀ x, x ≠ g → (swapLineSlotsConfig9 g l c).lookup x = c.lookup x :=
    fun x hx => by unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_right hx]
  refine ⟨?_, ?_⟩
  · rw [lineHalfCoin9Unit_op, lineHalfCoin9Unit_op]; apply congrArg (NinthLoc6.mul _)
    cases isLoneLine9 (c.lookup g) l <;> simp only [ite_bool_false, h c rfl (fun _ _ => rfl), h (swapLineSlotsConfig9 g l c) hAct hOth]
  · rw [lineHalfCoin9Unit_dag, lineHalfCoin9Unit_dag]
    cases isLoneLine9 (c.lookup g) l <;> simp only [ite_bool_false, h c rfl (fun _ _ => rfl), h (swapLineSlotsConfig9 g l c) hAct hOth]

-- [helper]
theorem lineHalfCoin9_comm_sites (g₁ g₂ : Mat5) (l₁ l₂ : Fin 12) (hne : g₁ ≠ g₂) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    (lineHalfCoin9Unit g₁ l₁).op ((lineHalfCoin9Unit g₂ l₂).op ψ) = (lineHalfCoin9Unit g₂ l₂).op ((lineHalfCoin9Unit g₁ l₁).op ψ) := by
  funext c; simp only [lineHalfCoin9Unit_op]
  have hLk1 : (swapLineSlotsConfig9 g₁ l₁ c).lookup g₂ = c.lookup g₂ := by unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_right hne.symm]
  have hLk2 : (swapLineSlotsConfig9 g₂ l₂ c).lookup g₁ = c.lookup g₁ := by unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_right hne]
  have hSw : swapLineSlotsConfig9 g₂ l₂ (swapLineSlotsConfig9 g₁ l₁ c) = swapLineSlotsConfig9 g₁ l₁ (swapLineSlotsConfig9 g₂ l₂ c) := by
    unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_right hne.symm, lookup_setDock9, ite_eq_right hne]; exact setDock9_setDock9_comm c g₁ g₂ _ _ hne
  rw [hLk1, hLk2, hSw]
  generalize (if isFullLine9 (c.lookup g₁) l₁ = true then NinthLoc6.zeta6 else NinthLoc6.one) = p1
  generalize (if isFullLine9 (c.lookup g₂) l₂ = true then NinthLoc6.zeta6 else NinthLoc6.one) = p2
  cases isLoneLine9 (c.lookup g₁) l₁ <;> cases isLoneLine9 (c.lookup g₂) l₂
  · simp only [ite_bool_false]; change p1 * (p2 * _) = p2 * (p1 * _); ring
  · simp only [ite_bool_false, ite_true]; exact nloc_phase_block2_comm p1 p2 NinthLoc6.coinDiag NinthLoc6.coinOff _ _
  · simp only [ite_bool_false, ite_true]; exact (nloc_phase_block2_comm p2 p1 NinthLoc6.coinDiag NinthLoc6.coinOff _ _).symm
  · simp only [ite_true]; exact nloc_block2_comm p1 p2 NinthLoc6.coinDiag NinthLoc6.coinOff _ _ _ _

def halfCoin9Family : LocalSiteFamily9 where
  unit := siteHalfCoin9Unit
  local_eq := fun g => composeLines9_local_eq g (lineHalfCoin9Unit g) (fun l ψ₁ ψ₂ c h => (lineHalfCoin9_local_eq g l ψ₁ ψ₂ c h).1) (List.finRange 12)
  local_dag_eq := fun g => composeLines9_local_dag_eq g (lineHalfCoin9Unit g) (fun l ψ₁ ψ₂ c h => (lineHalfCoin9_local_eq g l ψ₁ ψ₂ c h).2) (List.finRange 12)
  op_zero := fun g => composeLines9_zero (lineHalfCoin9Unit g) (fun l => by
    funext c; rw [lineHalfCoin9Unit_op]; cases isLoneLine9 (c.lookup g) l
    · rw [ite_bool_false]; exact NinthLoc6.mul_zero _
    · rw [ite_bool_true]; change NinthLoc6.mul _ (NinthLoc6.add (NinthLoc6.mul _ NinthLoc6.zero) (NinthLoc6.mul _ NinthLoc6.zero)) = NinthLoc6.zero
      rw [NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.add_zero, NinthLoc6.mul_zero]) (List.finRange 12)
  dag_zero := fun g => composeLines9_dag_zero (lineHalfCoin9Unit g) (fun l => by
    funext c; rw [lineHalfCoin9Unit_dag]; cases isLoneLine9 (c.lookup g) l
    · rw [ite_bool_false]; exact NinthLoc6.mul_zero _
    · rw [ite_bool_true]; change NinthLoc6.add (NinthLoc6.mul _ (NinthLoc6.mul _ NinthLoc6.zero)) (NinthLoc6.mul _ (NinthLoc6.mul _ NinthLoc6.zero)) = NinthLoc6.zero
      rw [NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.add_zero]) (List.finRange 12)
  idle_empty := fun g ψ c h0 => composeLines9_idle (lineHalfCoin9Unit g) c (fun l φ => by
    rw [lineHalfCoin9Unit_op]; have hF : isFullLine9 (c.lookup g) l = false := by rw [h0]; rfl
    have hL : isLoneLine9 (c.lookup g) l = false := by rw [h0]; rfl
    rw [hF, hL, ite_bool_false, ite_bool_false]; exact NinthLoc6.one_mul _) (List.finRange 12) ψ
  idle_dag_empty := fun g ψ c h0 => composeLines9_dag_idle (lineHalfCoin9Unit g) c (fun l φ => by
    rw [lineHalfCoin9Unit_dag]; have hF : isFullLine9 (c.lookup g) l = false := by rw [h0]; rfl
    have hL : isLoneLine9 (c.lookup g) l = false := by rw [h0]; rfl
    rw [hF, hL, ite_bool_false, ite_bool_false, NinthLoc6.conj_one]; exact NinthLoc6.one_mul _) (List.finRange 12) ψ
  comm_sites := fun g₁ g₂ ψ hne => composeLines9_comm (lineHalfCoin9Unit g₁) (lineHalfCoin9Unit g₂) (fun l₁ l₂ => lineHalfCoin9_comm_sites g₁ g₂ l₁ l₂ hne) (List.finRange 12) (List.finRange 12) ψ
  comm_dag_sites := fun g₁ g₂ ψ hne => fockUnitary_comm_dag (fun φ => composeLines9_comm (lineHalfCoin9Unit g₁) (lineHalfCoin9Unit g₂) (fun l₁ l₂ => lineHalfCoin9_comm_sites g₁ g₂ l₁ l₂ hne) (List.finRange 12) (List.finRange 12) φ) ψ

-- [helper]
theorem lineMeet9_local_eq (g : Mat5) (l : Fin 12) (ψ₁ ψ₂ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9)
    (h : ∀ c', c'.activeDocks = c.activeDocks → (∀ x, x ≠ g → c'.lookup x = c.lookup x) → ψ₁ c' = ψ₂ c') :
    (lineMeet9Unit g l).op ψ₁ c = (lineMeet9Unit g l).op ψ₂ c ∧
    (lineMeet9Unit g l).dag ψ₁ c = (lineMeet9Unit g l).dag ψ₂ c := by
  have hAct := activeDocks9_setDock_eq c g _ (swapLineRolesDock9_empty_iff l (c.lookup g))
  have hOth : ∀ x, x ≠ g → (swapLineRolesConfig9 g l c).lookup x = c.lookup x :=
    fun x hx => by unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_right hx]
  refine ⟨?_, ?_⟩
  · rw [lineMeet9Unit_op, lineMeet9Unit_op]; apply congrArg (NinthLoc6.mul _)
    cases isSameSignDiffRoleLine9 (c.lookup g) l <;> simp only [ite_bool_false, h c rfl (fun _ _ => rfl), h (swapLineRolesConfig9 g l c) hAct hOth]
  · rw [lineMeet9Unit_dag, lineMeet9Unit_dag]
    cases isSameSignDiffRoleLine9 (c.lookup g) l <;> simp only [ite_bool_false, h c rfl (fun _ _ => rfl), h (swapLineRolesConfig9 g l c) hAct hOth]

-- [helper]
theorem lineMeet9_comm_sites (g₁ g₂ : Mat5) (l₁ l₂ : Fin 12) (hne : g₁ ≠ g₂) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    (lineMeet9Unit g₁ l₁).op ((lineMeet9Unit g₂ l₂).op ψ) = (lineMeet9Unit g₂ l₂).op ((lineMeet9Unit g₁ l₁).op ψ) := by
  funext c; simp only [lineMeet9Unit_op]
  have hLk1 : (swapLineRolesConfig9 g₁ l₁ c).lookup g₂ = c.lookup g₂ := by unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_right hne.symm]
  have hLk2 : (swapLineRolesConfig9 g₂ l₂ c).lookup g₁ = c.lookup g₁ := by unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_right hne]
  have hSw : swapLineRolesConfig9 g₂ l₂ (swapLineRolesConfig9 g₁ l₁ c) = swapLineRolesConfig9 g₁ l₁ (swapLineRolesConfig9 g₂ l₂ c) := by
    unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_right hne.symm, lookup_setDock9, ite_eq_right hne]; exact setDock9_setDock9_comm c g₁ g₂ _ _ hne
  rw [hLk1, hLk2, hSw]
  generalize (if isSameSignEqRoleLine9 (c.lookup g₁) l₁ = true then NinthLoc6.omega else NinthLoc6.one) = p1
  generalize (if isSameSignEqRoleLine9 (c.lookup g₂) l₂ = true then NinthLoc6.omega else NinthLoc6.one) = p2
  cases isSameSignDiffRoleLine9 (c.lookup g₁) l₁ <;> cases isSameSignDiffRoleLine9 (c.lookup g₂) l₂
  · simp only [ite_bool_false]; change p1 * (p2 * _) = p2 * (p1 * _); ring
  · simp only [ite_bool_false, ite_true]; exact nloc_phase_block2_comm p1 p2 NinthLoc6.meetKeep NinthLoc6.meetSwap _ _
  · simp only [ite_bool_false, ite_true]; exact (nloc_phase_block2_comm p2 p1 NinthLoc6.meetKeep NinthLoc6.meetSwap _ _).symm
  · simp only [ite_true]; exact nloc_block2_comm p1 p2 NinthLoc6.meetKeep NinthLoc6.meetSwap _ _ _ _

def meet9Family : LocalSiteFamily9 where
  unit := siteMeet9Unit
  local_eq := fun g => composeLines9_local_eq g (lineMeet9Unit g) (fun l ψ₁ ψ₂ c h => (lineMeet9_local_eq g l ψ₁ ψ₂ c h).1) (List.finRange 12)
  local_dag_eq := fun g => composeLines9_local_dag_eq g (lineMeet9Unit g) (fun l ψ₁ ψ₂ c h => (lineMeet9_local_eq g l ψ₁ ψ₂ c h).2) (List.finRange 12)
  op_zero := fun g => composeLines9_zero (lineMeet9Unit g) (fun l => by
    funext c; rw [lineMeet9Unit_op]; cases isSameSignDiffRoleLine9 (c.lookup g) l
    · rw [ite_bool_false]; exact NinthLoc6.mul_zero _
    · rw [ite_bool_true]; change NinthLoc6.mul _ (NinthLoc6.add (NinthLoc6.mul _ NinthLoc6.zero) (NinthLoc6.mul _ NinthLoc6.zero)) = NinthLoc6.zero
      rw [NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.add_zero, NinthLoc6.mul_zero]) (List.finRange 12)
  dag_zero := fun g => composeLines9_dag_zero (lineMeet9Unit g) (fun l => by
    funext c; rw [lineMeet9Unit_dag]; cases isSameSignDiffRoleLine9 (c.lookup g) l
    · rw [ite_bool_false]; exact NinthLoc6.mul_zero _
    · rw [ite_bool_true]; change NinthLoc6.add (NinthLoc6.mul _ (NinthLoc6.mul _ NinthLoc6.zero)) (NinthLoc6.mul _ (NinthLoc6.mul _ NinthLoc6.zero)) = NinthLoc6.zero
      rw [NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.add_zero]) (List.finRange 12)
  idle_empty := fun g ψ c h0 => composeLines9_idle (lineMeet9Unit g) c (fun l φ => by
    rw [lineMeet9Unit_op]; have hE : isSameSignEqRoleLine9 (c.lookup g) l = false := by rw [h0]; rfl
    have hD : isSameSignDiffRoleLine9 (c.lookup g) l = false := by rw [h0]; rfl
    rw [hE, hD, ite_bool_false, ite_bool_false]; exact NinthLoc6.one_mul _) (List.finRange 12) ψ
  idle_dag_empty := fun g ψ c h0 => composeLines9_dag_idle (lineMeet9Unit g) c (fun l φ => by
    rw [lineMeet9Unit_dag]; have hE : isSameSignEqRoleLine9 (c.lookup g) l = false := by rw [h0]; rfl
    have hD : isSameSignDiffRoleLine9 (c.lookup g) l = false := by rw [h0]; rfl
    rw [hE, hD, ite_bool_false, ite_bool_false, NinthLoc6.conj_one]; exact NinthLoc6.one_mul _) (List.finRange 12) ψ
  comm_sites := fun g₁ g₂ ψ hne => composeLines9_comm (lineMeet9Unit g₁) (lineMeet9Unit g₂) (fun l₁ l₂ => lineMeet9_comm_sites g₁ g₂ l₁ l₂ hne) (List.finRange 12) (List.finRange 12) ψ
  comm_dag_sites := fun g₁ g₂ ψ hne => fockUnitary_comm_dag (fun φ => composeLines9_comm (lineMeet9Unit g₁) (lineMeet9Unit g₂) (fun l₁ l₂ => lineMeet9_comm_sites g₁ g₂ l₁ l₂ hne) (List.finRange 12) (List.finRange 12) φ) ψ

-- [helper]
theorem siteMPair9_local_eq (g : Mat5) (u : NinthLoc6) (ψ₁ ψ₂ : FockVec NinthLoc6 HoneycombConfig9) (c : HoneycombConfig9)
    (h : ∀ c', c'.activeDocks = c.activeDocks → (∀ x, x ≠ g → c'.lookup x = c.lookup x) → ψ₁ c' = ψ₂ c') :
    block12Op (fun x => isSoleIdentPairDock9 (x.lookup g)) (moveSolePairConfig9 g) u NinthLoc6.inv12 ψ₁ c =
      block12Op (fun x => isSoleIdentPairDock9 (x.lookup g)) (moveSolePairConfig9 g) u NinthLoc6.inv12 ψ₂ c := by
  rw [nloc_block12Op9, nloc_block12Op9]
  cases ha : isSoleIdentPairDock9 (c.lookup g) with
  | false => rw [ite_bool_false, ite_bool_false]; exact h c rfl (fun _ _ => rfl)
  | true =>
    rw [ite_bool_true, ite_bool_true, h c rfl (fun _ _ => rfl)]
    apply congrArg (NinthLoc6.add _); apply congrArg (NinthLoc6.mul _)
    refine sumFin12_congr _ _ fun m => h _ ?_ (fun x hx => by unfold moveSolePairConfig9; rw [lookup_setDock9, ite_eq_right hx])
    apply activeDocks9_setDock_eq
    have hne1 := (moveSolePairDock9_spec (c.lookup g) ha).2.2.2.2.1 m
    have hne2 : c.lookup g ≠ v1FullDock9 := fun h0 => by rw [h0] at ha; exact Bool.noConfusion ha
    exact ⟨fun h1 => absurd h1 hne1, fun h2 => absurd h2 hne2⟩

-- [helper]
theorem siteMPair9_comm_sites (g₁ g₂ : Mat5) (u₁ u₂ : NinthLoc6) (hne : g₁ ≠ g₂) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    block12Op (fun x => isSoleIdentPairDock9 (x.lookup g₁)) (moveSolePairConfig9 g₁) u₁ NinthLoc6.inv12
      (block12Op (fun x => isSoleIdentPairDock9 (x.lookup g₂)) (moveSolePairConfig9 g₂) u₂ NinthLoc6.inv12 ψ) =
    block12Op (fun x => isSoleIdentPairDock9 (x.lookup g₂)) (moveSolePairConfig9 g₂) u₂ NinthLoc6.inv12
      (block12Op (fun x => isSoleIdentPairDock9 (x.lookup g₁)) (moveSolePairConfig9 g₁) u₁ NinthLoc6.inv12 ψ) := by
  funext c; rw [nloc_block12Op9, nloc_block12Op9]
  have hLk1 : ∀ m, (moveSolePairConfig9 g₁ m c).lookup g₂ = c.lookup g₂ := fun m => by unfold moveSolePairConfig9; rw [lookup_setDock9, ite_eq_right hne.symm]
  have hLk2 : ∀ m, (moveSolePairConfig9 g₂ m c).lookup g₁ = c.lookup g₁ := fun m => by unfold moveSolePairConfig9; rw [lookup_setDock9, ite_eq_right hne]
  have hSw : ∀ m₁ m₂, moveSolePairConfig9 g₂ m₂ (moveSolePairConfig9 g₁ m₁ c) = moveSolePairConfig9 g₁ m₁ (moveSolePairConfig9 g₂ m₂ c) := by
    intro m₁ m₂; unfold moveSolePairConfig9; rw [lookup_setDock9, ite_eq_right hne.symm, lookup_setDock9, ite_eq_right hne]; exact setDock9_setDock9_comm c g₁ g₂ _ _ hne
  cases h1 : isSoleIdentPairDock9 (c.lookup g₁) <;> cases h2 : isSoleIdentPairDock9 (c.lookup g₂)
  · rw [ite_bool_false, ite_bool_false, nloc_block12Op9, nloc_block12Op9, h1, h2, ite_bool_false, ite_bool_false]
  · rw [ite_bool_false, ite_bool_true, nloc_block12Op9, nloc_block12Op9, h1, h2, ite_bool_false, ite_bool_true]
    congr 2; exact sumFin12_congr _ _ fun m₂ => by rw [nloc_block12Op9, hLk2 m₂, h1, ite_bool_false]
  · rw [ite_bool_true, ite_bool_false, nloc_block12Op9, nloc_block12Op9, h1, h2, ite_bool_true, ite_bool_false]
    congr 2; exact sumFin12_congr _ _ fun m₁ => by rw [nloc_block12Op9, hLk1 m₁, h2, ite_bool_false]
  · rw [ite_bool_true, ite_bool_true, nloc_block12Op9, nloc_block12Op9, h1, h2, ite_bool_true, ite_bool_true]
    generalize hk1 : NinthLoc6.mul (NinthLoc6.sub u₁ NinthLoc6.one) NinthLoc6.inv12 = k1
    generalize hk2 : NinthLoc6.mul (NinthLoc6.sub u₂ NinthLoc6.one) NinthLoc6.inv12 = k2
    have hS1 : sumFin12 (fun m₁ => block12Op (fun x => isSoleIdentPairDock9 (x.lookup g₂)) (moveSolePairConfig9 g₂) u₂ NinthLoc6.inv12 ψ (moveSolePairConfig9 g₁ m₁ c)) =
      NinthLoc6.add (sumFin12 (fun m₁ => ψ (moveSolePairConfig9 g₁ m₁ c)))
        (NinthLoc6.mul k2 (sumFin12 (fun m₁ => sumFin12 (fun m₂ => ψ (moveSolePairConfig9 g₁ m₁ (moveSolePairConfig9 g₂ m₂ c)))))) := by
      rw [sumFin12_congr _ (fun m₁ => NinthLoc6.add (ψ (moveSolePairConfig9 g₁ m₁ c))
            (NinthLoc6.mul k2 (sumFin12 (fun m₂ => ψ (moveSolePairConfig9 g₁ m₁ (moveSolePairConfig9 g₂ m₂ c))))))
            (fun m₁ => by rw [nloc_block12Op9, hLk1 m₁, h2, ite_bool_true, hk2]; congr 2; exact sumFin12_congr _ _ fun m₂ => by rw [hSw m₁ m₂]),
          nloc_sumFin12_add, nloc_sumFin12_mul_left]
    have hS2 : sumFin12 (fun m₂ => block12Op (fun x => isSoleIdentPairDock9 (x.lookup g₁)) (moveSolePairConfig9 g₁) u₁ NinthLoc6.inv12 ψ (moveSolePairConfig9 g₂ m₂ c)) =
      NinthLoc6.add (sumFin12 (fun m₂ => ψ (moveSolePairConfig9 g₂ m₂ c)))
        (NinthLoc6.mul k1 (sumFin12 (fun m₂ => sumFin12 (fun m₁ => ψ (moveSolePairConfig9 g₁ m₁ (moveSolePairConfig9 g₂ m₂ c)))))) := by
      rw [sumFin12_congr _ (fun m₂ => NinthLoc6.add (ψ (moveSolePairConfig9 g₂ m₂ c))
            (NinthLoc6.mul k1 (sumFin12 (fun m₁ => ψ (moveSolePairConfig9 g₁ m₁ (moveSolePairConfig9 g₂ m₂ c))))))
            (fun m₂ => by rw [nloc_block12Op9, hLk2 m₂, h1, ite_bool_true, hk1]),
          nloc_sumFin12_add, nloc_sumFin12_mul_left]
    rw [hS1, hS2, sumFin12_swap]; change (ψ c + k2 * _) + k1 * (_ + k2 * _) = (ψ c + k1 * _) + k2 * (_ + k1 * _); ring

def mpair9Family : LocalSiteFamily9 where
  unit := siteMPair9Unit
  local_eq := fun g => siteMPair9_local_eq g NinthLoc6.zeta18
  local_dag_eq := fun g => siteMPair9_local_eq g (NinthLoc6.conj NinthLoc6.zeta18)
  op_zero := fun g => by
    funext c; rw [siteMPair9Unit_op]; cases isSoleIdentPairDock9 (c.lookup g)
    · rw [ite_bool_false]
    · rw [ite_bool_true]; change NinthLoc6.add NinthLoc6.zero (NinthLoc6.mul NinthLoc6.pairHop (sumFin12 (fun _ => NinthLoc6.zero))) = NinthLoc6.zero
      rw [nloc_sumFin12_zero, NinthLoc6.mul_zero, NinthLoc6.add_zero]
  dag_zero := fun g => by
    funext c; rw [siteMPair9Unit_dag]; cases isSoleIdentPairDock9 (c.lookup g)
    · rw [ite_bool_false]
    · rw [ite_bool_true]; change NinthLoc6.add NinthLoc6.zero (NinthLoc6.mul _ (sumFin12 (fun _ => NinthLoc6.zero))) = NinthLoc6.zero
      rw [nloc_sumFin12_zero, NinthLoc6.mul_zero, NinthLoc6.add_zero]
  idle_empty := fun g ψ c h0 => by
    rw [siteMPair9Unit_op]; have hF : isSoleIdentPairDock9 (c.lookup g) = false := by rw [h0]; decide
    rw [hF, ite_bool_false]
  idle_dag_empty := fun g ψ c h0 => by
    rw [siteMPair9Unit_dag]; have hF : isSoleIdentPairDock9 (c.lookup g) = false := by rw [h0]; decide
    rw [hF, ite_bool_false]
  comm_sites := fun g₁ g₂ ψ hne => siteMPair9_comm_sites g₁ g₂ NinthLoc6.zeta18 NinthLoc6.zeta18 hne ψ
  comm_dag_sites := fun g₁ g₂ ψ hne => siteMPair9_comm_sites g₁ g₂ (NinthLoc6.conj NinthLoc6.zeta18) (NinthLoc6.conj NinthLoc6.zeta18) hne ψ

def phiOdd9Family (χ : ChiralInvariant9) : LocalSiteFamily9 where
  unit := sitePhiOdd9Unit χ
  local_eq := fun g ψ₁ ψ₂ c h => by rw [sitePhiOdd9Unit_op, sitePhiOdd9Unit_op, h c rfl (fun _ _ => rfl)]
  local_dag_eq := fun g ψ₁ ψ₂ c h => by rw [sitePhiOdd9Unit_dag, sitePhiOdd9Unit_dag, h c rfl (fun _ _ => rfl)]
  op_zero := fun g => by funext c; rw [sitePhiOdd9Unit_op]; exact NinthLoc6.mul_zero _
  dag_zero := fun g => by funext c; rw [sitePhiOdd9Unit_dag]; exact NinthLoc6.mul_zero _
  idle_empty := fun g ψ c h0 => by rw [sitePhiOdd9Unit_op, h0, χ.chi_v1, Int.mul_zero]; exact NinthLoc6.one_mul _
  idle_dag_empty := fun g ψ c h0 => by
    rw [sitePhiOdd9Unit_dag, h0, χ.chi_v1, Int.mul_zero]; change NinthLoc6.mul (NinthLoc6.conj NinthLoc6.one) (ψ c) = ψ c
    rw [NinthLoc6.conj_one]; exact NinthLoc6.one_mul _
  comm_sites := fun g₁ g₂ ψ _ => by funext c; simp only [sitePhiOdd9Unit_op]; change (_ : NinthLoc6) * (_ * _) = _ * (_ * _); ring
  comm_dag_sites := fun g₁ g₂ ψ _ => by funext c; simp only [sitePhiOdd9Unit_dag]; change (_ : NinthLoc6) * (_ * _) = _ * (_ * _); ring

/-- The 6 concrete global 9-role Fock unitaries on infinite `{3,4,3,4}` over `ℤ[ζ_9][1/6]`. -/
def fockBounceK9Unit : FockUnitary NinthLoc6 HoneycombConfig9 := globalUnitary9 bounceK9Family
def fockMPair9Unit : FockUnitary NinthLoc6 HoneycombConfig9 := globalUnitary9 mpair9Family
def fockMeet9Unit : FockUnitary NinthLoc6 HoneycombConfig9 := globalUnitary9 meet9Family
def fockHalfCoin9Unit : FockUnitary NinthLoc6 HoneycombConfig9 := globalUnitary9 halfCoin9Family
def fockPhiOdd9Unit (χ : ChiralInvariant9) : FockUnitary NinthLoc6 HoneycombConfig9 := globalUnitary9 (phiOdd9Family χ)
def fockStream9Unit : FockUnitary NinthLoc6 HoneycombConfig9 :=
  permUnitary (R := NinthLoc6) streamConfig9 streamConfigInv9
    (fun c => (config9_symmetries c).1) (fun c => (config9_symmetries c).2.1)

abbrev fockBounceK9 := fockBounceK9Unit.op
abbrev fockMPair9 := fockMPair9Unit.op
abbrev fockMPair9Dag := fockMPair9Unit.dag
abbrev fockMeet9 := fockMeet9Unit.op
abbrev fockMeet9Dag := fockMeet9Unit.dag
abbrev fockHalfCoin9 := fockHalfCoin9Unit.op
abbrev fockHalfCoin9Dag := fockHalfCoin9Unit.dag
abbrev fockPhiOdd9 (χ : ChiralInvariant9) := (fockPhiOdd9Unit χ).op
abbrev fockPhiOdd9Dag (χ : ChiralInvariant9) := (fockPhiOdd9Unit χ).dag
abbrev fockStream9 := fockStream9Unit.op
abbrev fockStream9Dag := fockStream9Unit.dag

def fockScale2Core9Unit : FockUnitary NinthLoc6 HoneycombConfig9 :=
  FockUnitary.comp fockMeet9Unit (FockUnitary.comp fockMPair9Unit fockBounceK9Unit)

abbrev fockScale2Core9 := fockScale2Core9Unit.op
abbrev fockScale2Core9Dag := fockScale2Core9Unit.dag

/-- Full palindromic 8-layer 9-role composite beat `U_9 = S9 ∘ Φ_odd9 ∘ D9 ∘ (M_meet9 ∘ M_pair9 ∘ K9) ∘ D9 ∘ Φ_odd9`. -/
def fockBeat9Unit (χ : ChiralInvariant9) : FockUnitary NinthLoc6 HoneycombConfig9 :=
  FockUnitary.comp fockStream9Unit
    (FockUnitary.comp (fockPhiOdd9Unit χ)
      (FockUnitary.comp fockHalfCoin9Unit
        (FockUnitary.comp fockScale2Core9Unit
          (FockUnitary.comp fockHalfCoin9Unit (fockPhiOdd9Unit χ)))))

abbrev fockBeat9 (χ : ChiralInvariant9) := (fockBeat9Unit χ).op
abbrev fockBeat9Dag (χ : ChiralInvariant9) := (fockBeat9Unit χ).dag

/-- `M_pair`-inactive 9-role beat `U_{9,\mathrm{noP}} = S9 ∘ Φ_odd9 ∘ D9 ∘ (M_meet9 ∘ K9) ∘ D9 ∘ Φ_odd9`. -/
def fockBeatNoMPair9Unit (χ : ChiralInvariant9) : FockUnitary NinthLoc6 HoneycombConfig9 :=
  FockUnitary.comp fockStream9Unit
    (FockUnitary.comp (fockPhiOdd9Unit χ)
      (FockUnitary.comp fockHalfCoin9Unit
        (FockUnitary.comp fockMeet9Unit
          (FockUnitary.comp fockBounceK9Unit
            (FockUnitary.comp fockHalfCoin9Unit (fockPhiOdd9Unit χ))))))

abbrev fockBeatNoMPair9 (χ : ChiralInvariant9) := (fockBeatNoMPair9Unit χ).op

/-! ## Section 3: Exact 2-Role → 9-Role Isometric Embedding & Beat Compatibility -/

/-- Exact injective embedding `false ↦ 0, true ↦ 1` from 2-role `SlotState` into 9-role `SlotState9`. -/
def embed2To9 : SlotState → SlotState9
  | .empty => .empty
  | .occ s false => .occ s ⟨0, by decide⟩
  | .occ s true => .occ s ⟨1, by decide⟩

/-- Retraction from 9-role `SlotState9` to 2-role `SlotState` (`1 ↦ true`, all others `↦ false`). -/
def retract9To2 : SlotState9 → SlotState
  | .empty => .empty
  | .occ s r => .occ s (decide (r.val = 1))

def embedDock2To9 (d : FullDock) : FullDock9 := fun a => embed2To9 (d a)
def retractDock9To2 (d : FullDock9) : FullDock := fun a => retract9To2 (d a)

private theorem retract_embed2To9 (x : SlotState) : retract9To2 (embed2To9 x) = x := by
  cases x with | empty => rfl | occ s r => cases r <;> rfl

private theorem embed2To9_inj (x y : SlotState) (h : embed2To9 x = embed2To9 y) : x = y := by
  have := congrArg retract9To2 h; rwa [retract_embed2To9, retract_embed2To9] at this

private theorem embedDock2To9_inj (d₁ d₂ : FullDock) (h : embedDock2To9 d₁ = embedDock2To9 d₂) : d₁ = d₂ := by
  funext a; exact embed2To9_inj _ _ (congrFun h a)

private theorem embedDock2To9_v1 : embedDock2To9 v1FullDock = v1FullDock9 := by
  funext _; rfl

private theorem embedDock2To9_ne_v1_iff (d : FullDock) : embedDock2To9 d ≠ v1FullDock9 ↔ d ≠ v1FullDock :=
  ⟨fun hne h0 => hne (by rw [h0, embedDock2To9_v1]), fun hne h0 => hne (embedDock2To9_inj d v1FullDock (h0.trans embedDock2To9_v1.symm))⟩

/-- Exact injective embedding of infinite-honeycomb 2-role configurations into 9-role configurations. -/
def embedConfig2To9 (c : HoneycombConfig) : HoneycombConfig9 where
  entries := c.entries.map (fun p => (p.1, embedDock2To9 p.2))
  sorted := by
    have hAux : ∀ es : List (Mat5 × FullDock), SortedEntries es →
        SortedEntries9 (es.map (fun p => (p.1, embedDock2To9 p.2))) := by
      intro es hs; induction es with
      | nil => trivial
      | cons p r ih =>
        cases p with | mk g d =>
        refine ⟨fun q hq => ?_, ih hs.2⟩
        obtain ⟨x, hx, rfl⟩ := List.mem_map.mp hq
        exact hs.1 x hx
    exact hAux c.entries c.sorted
  nonEmpty := fun p hp => by
    obtain ⟨q, hq, rfl⟩ := List.mem_map.mp hp
    exact (embedDock2To9_ne_v1_iff q.2).mpr (c.nonEmpty q hq)

private theorem lookup_embedConfig2To9 (c : HoneycombConfig) (g : Mat5) :
    (embedConfig2To9 c).lookup g = embedDock2To9 (c.lookup g) := by
  unfold embedConfig2To9 HoneycombConfig9.lookup HoneycombConfig.lookup; dsimp only
  induction c.entries with
  | nil => exact embedDock2To9_v1.symm
  | cons p r ih =>
    cases p with | mk k d =>
    simp only [List.map, lookupEntries9, lookupEntries]
    split_ifs <;> simp_all

private theorem activeDocks_embedConfig2To9 (c : HoneycombConfig) :
    (embedConfig2To9 c).activeDocks = c.activeDocks := by
  unfold embedConfig2To9 HoneycombConfig9.activeDocks HoneycombConfig.activeDocks; dsimp only
  induction c.entries with | nil => rfl | cons p r ih => simp [ih]

private theorem embedConfig2To9_inj (c₁ c₂ : HoneycombConfig)
    (h : embedConfig2To9 c₁ = embedConfig2To9 c₂) : c₁ = c₂ := by
  apply honeycombConfig_ext; intro g
  have hL := congrArg (fun x => x.lookup g) h
  rw [lookup_embedConfig2To9, lookup_embedConfig2To9] at hL
  exact embedDock2To9_inj _ _ hL

private theorem embedConfig2To9_setDock (c : HoneycombConfig) (g : Mat5) (d : FullDock) :
    embedConfig2To9 (c.setDock g d) = (embedConfig2To9 c).setDock g (embedDock2To9 d) := by
  apply honeycombConfig9_ext; intro h
  rw [lookup_embedConfig2To9, lookup_setDock, lookup_setDock9, lookup_embedConfig2To9]
  split_ifs <;> rfl

/-- Predicate: every occupied slot in `c` carries role `0` or `1` (the exact image of `embedConfig2To9`). -/
def isTwoRoleSlot9 : SlotState9 → Bool
  | .empty => true
  | .occ _ r => decide (r.val < 2)

def isTwoRoleDock9 (d : FullDock9) : Bool := (List.finRange 24).all (fun a => isTwoRoleSlot9 (d a))
def isTwoRoleConfig9 (c : HoneycombConfig9) : Bool := c.entries.all (fun p => isTwoRoleDock9 p.2)

/-- Lift any 2-role `ChiralInvariant` to `ChiralInvariant9` via `retractDock9To2`. -/
def liftChiral2To9 (χ : ChiralInvariant) : ChiralInvariant9 where
  chi := fun d => χ.chi (retractDock9To2 d)
  chi_v1 := by
    have hV : retractDock9To2 v1FullDock9 = v1FullDock := funext fun _ => rfl
    rw [hV, χ.chi_v1]
  chi_rev := fun d => by
    have hR : retractDock9To2 (revFullDock9 d) = revFullDock (retractDock9To2 d) := rfl
    rw [hR, χ.chi_rev]
  chi_cp := fun d => by
    have hCP : retractDock9To2 (cpFullDock9 d) = cpFullDock (retractDock9To2 d) := by
      funext a; unfold retractDock9To2 cpFullDock9 conjFullDock9 parityFullDock9 cpFullDock conjFullDock parityFullDock; dsimp only
      cases d (paritySlot a) with | empty => rfl | occ s r => cases s <;> rfl
    rw [hCP, χ.chi_cp]

/-- Isometric Fock-vector lift from 2-role `FockVec NinthLoc6 HoneycombConfig` to 9-role `FockVec NinthLoc6 HoneycombConfig9`. -/
def liftVec2To9 (ψ : FockVec NinthLoc6 HoneycombConfig) : FockVec NinthLoc6 HoneycombConfig9 :=
  fun c9 =>
    if isTwoRoleConfig9 c9 then
      ψ (ofSites c9.activeDocks (fun g => retractDock9To2 (c9.lookup g)))
    else NinthLoc6.zero

private theorem isTwoRole_embedConfig2To9 (c : HoneycombConfig) : isTwoRoleConfig9 (embedConfig2To9 c) = true := by
  unfold isTwoRoleConfig9 embedConfig2To9; dsimp only
  apply (list_all_eq_true_iff _ _).mpr; intro p hp
  obtain ⟨q, _, rfl⟩ := List.mem_map.mp hp
  unfold isTwoRoleDock9; apply (list_all_eq_true_iff _ _).mpr; intro a _
  unfold embedDock2To9 isTwoRoleSlot9; dsimp only; cases q.2 a with
  | empty => rfl
  | occ _ r => cases r <;> rfl

private theorem retract_of_twoRoleSlot9 (x : SlotState9) (hx : isTwoRoleSlot9 x = true) :
    embed2To9 (retract9To2 x) = x := by
  cases x with
  | empty => rfl
  | occ s r =>
    unfold isTwoRoleSlot9 at hx; have hr := of_decide_eq_true hx
    rcases r with ⟨v, hv⟩; dsimp only at hr
    match v with
    | 0 => rfl
    | 1 => rfl
    | _ + 2 => omega

private theorem embed_retract_of_twoRoleConfig9 (c9 : HoneycombConfig9) (h2 : isTwoRoleConfig9 c9 = true) :
    embedConfig2To9 (ofSites c9.activeDocks (fun g => retractDock9To2 (c9.lookup g))) = c9 := by
  have hvan : ∀ g : Mat5, g ∉ c9.activeDocks → retractDock9To2 (c9.lookup g) = v1FullDock := by
    intro g hg
    have h0 : c9.lookup g = v1FullDock9 := if h : c9.lookup g = v1FullDock9 then h else absurd ((mem_activeDocks9_iff c9 g).mpr h) hg
    rw [h0]; funext _; rfl
  have hDock2 : ∀ g : Mat5, isTwoRoleDock9 (c9.lookup g) = true := by
    intro g
    if hg : c9.lookup g = v1FullDock9 then rw [hg]; decide
    else
      have hMem : (g, c9.lookup g) ∈ c9.entries := by
        have hAux : ∀ es : List (Mat5 × FullDock9), lookupEntries9 g es ≠ v1FullDock9 → (g, lookupEntries9 g es) ∈ es := by
          intro es; induction es with
          | nil => intro h; exact absurd rfl h
          | cons p r ih =>
            cases p with | mk k d =>
            simp only [lookupEntries9]; split_ifs with hkg
            · subst hkg; intro _; exact List.Mem.head _
            · intro h; exact List.Mem.tail _ (ih h)
        exact hAux c9.entries hg
      exact (list_all_eq_true_iff _ _).mp h2 (g, c9.lookup g) hMem
  apply honeycombConfig9_ext; intro g
  rw [lookup_embedConfig2To9, lookup_ofSites c9.activeDocks _ hvan g]
  funext a; unfold embedDock2To9 retractDock9To2
  exact retract_of_twoRoleSlot9 (c9.lookup g a) ((list_all_eq_true_iff _ _).mp (hDock2 g) a (mem_finRange24 a))

-- [helper]
theorem liftVec2To9_embed (ψ : FockVec NinthLoc6 HoneycombConfig) (c : HoneycombConfig) :
    liftVec2To9 ψ (embedConfig2To9 c) = ψ c := by
  unfold liftVec2To9; rw [isTwoRole_embedConfig2To9 c, ite_bool_true]
  have hEq : ofSites (embedConfig2To9 c).activeDocks (fun g => retractDock9To2 ((embedConfig2To9 c).lookup g)) = c := by
    apply honeycombConfig_ext; intro g
    rw [activeDocks_embedConfig2To9]
    have hvan : ∀ x : Mat5, x ∉ c.activeDocks → retractDock9To2 ((embedConfig2To9 c).lookup x) = v1FullDock := by
      intro x hx
      have h0 : c.lookup x = v1FullDock := if h : c.lookup x = v1FullDock then h else absurd ((mem_activeDocks_iff c x).mpr h) hx
      rw [lookup_embedConfig2To9, h0]; funext _; rfl
    rw [lookup_ofSites c.activeDocks _ hvan g, lookup_embedConfig2To9]
    funext a; unfold retractDock9To2 embedDock2To9; exact retract_embed2To9 (c.lookup g a)
  rw [hEq]

private theorem isTwoRole_pres_local_compat (F : LocalSiteFamily) (F9 : LocalSiteFamily9)
    (hSite : ∀ g ψ, liftVec2To9 ((F.unit g).op ψ) = (F9.unit g).op (liftVec2To9 ψ))
    (ψ : FockVec NinthLoc6 HoneycombConfig) :
    liftVec2To9 (globalOp F ψ) = globalOp9 F9 (liftVec2To9 ψ) := by
  have hList : ∀ gs φ, liftVec2To9 (applySites F gs φ) = applySites9 F9 gs (liftVec2To9 φ) := by
    intro gs; induction gs with
    | nil => intro _; rfl
    | cons g r ih => intro φ; simp only [applySites, applySites9]; rw [hSite g, ih]
  funext c9
  cases h2 : isTwoRoleConfig9 c9 with
  | true =>
    let c := ofSites c9.activeDocks (fun g => retractDock9To2 (c9.lookup g))
    have hc : embedConfig2To9 c = c9 := embed_retract_of_twoRoleConfig9 c9 h2
    rw [← hc, liftVec2To9_embed]
    unfold globalOp globalOp9; rw [activeDocks_embedConfig2To9]
    have hL := congrFun (hList c.activeDocks ψ) (embedConfig2To9 c)
    rw [liftVec2To9_embed] at hL; exact hL
  | false =>
    have hLhs : liftVec2To9 (globalOp F ψ) c9 = NinthLoc6.zero := by unfold liftVec2To9; rw [h2, ite_bool_false]
    rw [hLhs]; unfold globalOp9
    have hZero : ∀ gs (φ : FockVec NinthLoc6 HoneycombConfig),
        (∀ x, isTwoRoleConfig9 x = false → liftVec2To9 φ x = NinthLoc6.zero) →
        applySites9 F9 gs (liftVec2To9 φ) c9 = NinthLoc6.zero := by
      intro gs φ _; rw [← hList gs φ]; unfold liftVec2To9; rw [h2, ite_bool_false]
    exact (hZero c9.activeDocks ψ (fun _ hx => by unfold liftVec2To9; rw [hx, ite_bool_false])).symm

private theorem isTwoRoleDock_swapSlots (l : Fin 12) (d : FullDock9) :
    isTwoRoleDock9 (swapLineSlotsDock9 l d) = isTwoRoleDock9 d := by
  apply Bool.eq_iff_iff.mpr; simp only [isTwoRoleDock9, List.all_eq_true]
  have hne := (line_geom_facts.1 l).2.2
  constructor
  · intro h a _
    if haA : a = lineA l then
      have := h (lineB l) (mem_finRange24 _); unfold swapLineSlotsDock9 at this
      rw [ite_eq_right hne.symm, ite_eq_left rfl] at this; exact haA ▸ this
    else if haB : a = lineB l then
      have := h (lineA l) (mem_finRange24 _); unfold swapLineSlotsDock9 at this
      rw [ite_eq_left rfl] at this; exact haB ▸ this
    else
      have := h a (mem_finRange24 _); unfold swapLineSlotsDock9 at this
      rwa [ite_eq_right haA, ite_eq_right haB] at this
  · intro h a _; unfold swapLineSlotsDock9; split_ifs <;> exact h _ (mem_finRange24 _)

private theorem isTwoRoleDock_swapRoles (l : Fin 12) (d : FullDock9) :
    isTwoRoleDock9 (swapLineRolesDock9 l d) = isTwoRoleDock9 d := by
  apply Bool.eq_iff_iff.mpr; simp only [isTwoRoleDock9, List.all_eq_true]
  have hne := (line_geom_facts.1 l).2.2
  unfold swapLineRolesDock9
  cases hA : d (lineA l) with
  | empty => exact Iff.rfl
  | occ sA rA =>
    cases hB : d (lineB l) with
    | empty => exact Iff.rfl
    | occ sB rB =>
      constructor
      · intro h a _
        if haA : a = lineA l then
          have := h (lineB l) (mem_finRange24 _); simp only [ite_eq_right hne.symm, ite_true] at this
          rw [haA, hA]; exact this
        else if haB : a = lineB l then
          have := h (lineA l) (mem_finRange24 _); simp only [ite_true] at this
          rw [haB, hB]; exact this
        else
          have := h a (mem_finRange24 _); dsimp only at this; rwa [ite_eq_right haA, ite_eq_right haB] at this
      · intro h a _
        dsimp only; split_ifs with haA haB
        · have := h (lineB l) (mem_finRange24 _); rw [hB] at this; exact this
        · have := h (lineA l) (mem_finRange24 _); rw [hA] at this; exact this
        · exact h a (mem_finRange24 _)

private theorem isTwoRoleDock_moveSolePair (m : Fin 12) (d : FullDock9) (hAct : isSoleIdentPairDock9 d = true) :
    isTwoRoleDock9 (moveSolePairDock9 m d) = isTwoRoleDock9 d := by
  unfold isSoleIdentPairDock9 at hAct
  cases hf : findSolePairLine9 d with
  | none => rw [hf] at hAct; exact Bool.noConfusion hAct
  | some l =>
    have hl := (find?_eq_some_iff _ _ _ hf).2
    have hSame := ((Bool.and_eq_true _ _).mp hl).1
    have hAll := (list_all_eq_true_iff _ _).mp ((Bool.and_eq_true _ _).mp hl).2
    have hEqAB : d (lineB l) = d (lineA l) := by
      unfold isSameSignEqRoleLine9 at hSame
      cases hA : d (lineA l) <;> cases hB : d (lineB l) <;> rw [hA, hB] at hSame
      all_goals try exact Bool.noConfusion hSame
      have ⟨hs, hr⟩ := of_decide_eq_true hSame; rw [hs, hr]
    apply Bool.eq_iff_iff.mpr; simp only [isTwoRoleDock9, List.all_eq_true]
    constructor
    · intro h a _
      rcases of_decide_eq_true (hAll a (mem_finRange24 a)) with rfl | rfl | hE
      · have := h (lineA m) (mem_finRange24 _); unfold moveSolePairDock9 at this
        rw [hf] at this; dsimp only at this; rwa [ite_eq_left (Or.inl rfl)] at this
      · have := h (lineA m) (mem_finRange24 _); unfold moveSolePairDock9 at this
        rw [hf] at this; dsimp only at this; rw [ite_eq_left (Or.inl rfl)] at this; rwa [hEqAB]
      · rw [hE]; rfl
    · intro h a _; unfold moveSolePairDock9; rw [hf]; dsimp only
      split_ifs
      · exact h (lineA l) (mem_finRange24 _)
      · rfl

private theorem isTwoRoleConfig9_iff_all (c9 : HoneycombConfig9) :
    isTwoRoleConfig9 c9 = true ↔ ∀ g : Mat5, isTwoRoleDock9 (c9.lookup g) = true := by
  unfold isTwoRoleConfig9; rw [list_all_eq_true_iff]
  constructor
  · intro h g
    if hg : c9.lookup g = v1FullDock9 then rw [hg]; decide
    else
      have hMem : (g, c9.lookup g) ∈ c9.entries := by
        have hAux : ∀ es : List (Mat5 × FullDock9), lookupEntries9 g es ≠ v1FullDock9 → (g, lookupEntries9 g es) ∈ es := by
          intro es; induction es with
          | nil => intro he; exact absurd rfl he
          | cons p r ih =>
            cases p with | mk k d =>
            simp only [lookupEntries9]; split_ifs with hkg
            · subst hkg; intro _; exact List.Mem.head _
            · intro he; exact List.Mem.tail _ (ih he)
        exact hAux c9.entries hg
      exact h (g, c9.lookup g) hMem
  · intro h p hp
    have hEq : c9.lookup p.1 = p.2 := by
      have hAux : ∀ es : List (Mat5 × FullDock9), SortedEntries9 es → p ∈ es → lookupEntries9 p.1 es = p.2 := by
        intro es hs hm; induction es with
        | nil => cases hm
        | cons q r ih =>
          cases q with | mk k d =>
          simp only [lookupEntries9]
          cases hm with
          | head => simp
          | tail _ h' =>
            have hlt := hs.1 p h'
            have hne : k ≠ p.1 := fun e => by rw [e, mat5Lt_irrefl9] at hlt; exact Bool.noConfusion hlt
            rw [ite_eq_right hne]; exact ih hs.2 h'
      exact hAux c9.entries c9.sorted hp
    rw [← hEq]; exact h p.1

private theorem isTwoRoleConfig9_setDock (c9 : HoneycombConfig9) (g : Mat5) (d : FullDock9)
    (hSame : isTwoRoleDock9 d = isTwoRoleDock9 (c9.lookup g)) :
    isTwoRoleConfig9 (c9.setDock g d) = isTwoRoleConfig9 c9 := by
  apply Bool.eq_iff_iff.mpr; rw [isTwoRoleConfig9_iff_all, isTwoRoleConfig9_iff_all]
  constructor <;> intro h x
  · have hx := h x; rw [lookup_setDock9] at hx; split_ifs at hx with hxg
    · subst hxg; rwa [← hSame]
    · exact hx
  · rw [lookup_setDock9]; split_ifs with hxg
    · subst hxg; rw [hSame]; exact h x
    · exact h x

private theorem embed_preds_compat (d : FullDock) (l : Fin 12) :
    isLoneLine9 (embedDock2To9 d) l = isLoneLine d l ∧
    isFullLine9 (embedDock2To9 d) l = isFullLine d l ∧
    isOppSignLine9 (embedDock2To9 d) l = isOppSignLine d l ∧
    isSameSignEqRoleLine9 (embedDock2To9 d) l = isSameSignEqRoleLine d l ∧
    isSameSignDiffRoleLine9 (embedDock2To9 d) l = isSameSignDiffRoleLine d l ∧
    isSoleIdentPairAt9 (embedDock2To9 d) l = isSoleIdentPairAt d l := by
  have h1 : isLoneLine9 (embedDock2To9 d) l = isLoneLine d l := by
    unfold isLoneLine9 isLoneLine embedDock2To9
    cases d (lineA l) with
    | empty => cases d (lineB l) with | empty => rfl | occ _ r => cases r <;> rfl
    | occ _ rA => cases rA <;> cases d (lineB l) with | empty => rfl | occ _ rB => cases rB <;> rfl
  have h2 : isFullLine9 (embedDock2To9 d) l = isFullLine d l := by
    unfold isFullLine9 isFullLine embedDock2To9
    cases d (lineA l) with | empty => rfl | occ _ rA => cases rA <;> cases d (lineB l) with | empty => rfl | occ _ rB => cases rB <;> rfl
  have h3 : isOppSignLine9 (embedDock2To9 d) l = isOppSignLine d l := by
    unfold isOppSignLine9 isOppSignLine embedDock2To9
    cases d (lineA l) with | empty => rfl | occ sA rA => cases rA <;> cases d (lineB l) with | empty => rfl | occ sB rB => cases rB <;> rfl
  have h4 : isSameSignEqRoleLine9 (embedDock2To9 d) l = isSameSignEqRoleLine d l := by
    unfold isSameSignEqRoleLine9 isSameSignEqRoleLine embedDock2To9
    cases d (lineA l) with | empty => rfl | occ sA rA => cases d (lineB l) with | empty => cases rA <;> rfl | occ sB rB => cases sA <;> cases sB <;> cases rA <;> cases rB <;> decide
  have h5 : isSameSignDiffRoleLine9 (embedDock2To9 d) l = isSameSignDiffRoleLine d l := by
    unfold isSameSignDiffRoleLine9 isSameSignDiffRoleLine embedDock2To9
    cases d (lineA l) with | empty => rfl | occ sA rA => cases d (lineB l) with | empty => cases rA <;> rfl | occ sB rB => cases sA <;> cases sB <;> cases rA <;> cases rB <;> decide
  have h6 : isSoleIdentPairAt9 (embedDock2To9 d) l = isSoleIdentPairAt d l := by
    unfold isSoleIdentPairAt9 isSoleIdentPairAt; rw [h4]; congr 1
    apply Bool.eq_iff_iff.mpr; simp only [List.all_eq_true, decide_eq_true_eq]
    constructor <;> intro h a ha
    · rcases h a ha with hA | hB | hE
      · exact Or.inl hA
      · exact Or.inr (Or.inl hB)
      · exact Or.inr (Or.inr (embed2To9_inj (d a) .empty hE))
    · rcases h a ha with hA | hB | hE
      · exact Or.inl hA
      · exact Or.inr (Or.inl hB)
      · exact Or.inr (Or.inr (by unfold embedDock2To9; rw [hE]; rfl))
  exact ⟨h1, h2, h3, h4, h5, h6⟩

private theorem embed_solePair_compat (d : FullDock) :
    findSolePairLine9 (embedDock2To9 d) = findSolePairLine d ∧
    isSoleIdentPairDock9 (embedDock2To9 d) = isSoleIdentPairDock d ∧
    (∀ m : Fin 12, moveSolePairDock9 m (embedDock2To9 d) = embedDock2To9 (moveSolePairDock m d)) := by
  have hF : findSolePairLine9 (embedDock2To9 d) = findSolePairLine d := by
    unfold findSolePairLine9 findSolePairLine
    rw [funext (fun l => (embed_preds_compat d l).2.2.2.2.2)]
  refine ⟨hF, by unfold isSoleIdentPairDock9 isSoleIdentPairDock; rw [hF], fun m => ?_⟩
  funext a; unfold moveSolePairDock9 moveSolePairDock; rw [hF]
  cases findSolePairLine d with
  | none => rfl
  | some l => dsimp only [embedDock2To9]; split_ifs <;> rfl

/-- Headline Theorem 1 (Exact 2-Role → 9-Role Isometric Embedding & Full 8-Layer Beat Compatibility):
    the canonical embedding `embed2To9` (`false ↦ 0, true ↦ 1`) lifts to an injective map
    `embedConfig2To9 : HoneycombConfig → HoneycombConfig9` preserving vacuum `|V_1⟩`, charge `Q`,
    all global discrete symmetries (`C`, `R`, `P`, `CP`, `S`, `S⁻¹`), exact Fock inner products
    (isometry `⟨ι ψ | ι φ⟩ = ⟨ψ | φ⟩`), and commuting identically with the ENTIRE 8-layer beat
    `fockBeat9 (liftChiral2To9 χ) (liftVec2To9 ψ) = liftVec2To9 (fockBeat χ ψ)`! -/
theorem thm_fock9_embed2_isometry_and_compat (χ : ChiralInvariant) :
    (∀ x y : SlotState, embed2To9 x = embed2To9 y → x = y) ∧
    (∀ c₁ c₂ : HoneycombConfig, embedConfig2To9 c₁ = embedConfig2To9 c₂ → c₁ = c₂) ∧
    embedConfig2To9 v1Config = v1Config9 ∧
    (∀ c : HoneycombConfig,
      totalCharge9 (embedConfig2To9 c) = totalCharge c ∧
      conjConfig9 (embedConfig2To9 c) = embedConfig2To9 (conjConfig c) ∧
      revConfig9 (embedConfig2To9 c) = embedConfig2To9 (revConfig c) ∧
      parityConfig9 (embedConfig2To9 c) = embedConfig2To9 (parityConfig c) ∧
      cpConfig9 (embedConfig2To9 c) = embedConfig2To9 (cpConfig c) ∧
      streamConfig9 (embedConfig2To9 c) = embedConfig2To9 (streamConfig c) ∧
      streamConfigInv9 (embedConfig2To9 c) = embedConfig2To9 (streamConfigInv c)) ∧
    (∀ (s : List HoneycombConfig) (ψ φ : FockVec NinthLoc6 HoneycombConfig),
      SuppIn s ψ →
      SuppIn (s.map embedConfig2To9) (liftVec2To9 ψ) ∧
      innerOn (s.map embedConfig2To9) (liftVec2To9 ψ) (liftVec2To9 φ) = innerOn s ψ φ) ∧
    (∀ ψ : FockVec NinthLoc6 HoneycombConfig,
      fockBeat9 (liftChiral2To9 χ) (liftVec2To9 ψ) = liftVec2To9 (fockBeat χ ψ)) := by
  have hQ : ∀ c : HoneycombConfig, totalCharge9 (embedConfig2To9 c) = totalCharge c := fun c => by
    unfold totalCharge9 sumActiveDock9 totalCharge; rw [activeDocks_embedConfig2To9]
    refine fockSumInt_congr _ _ _ fun g _ => ?_
    rw [lookup_embedConfig2To9, fullDockCharge_eq_fockSumInt]; unfold fullDock9Charge
    refine fockSumInt_congr _ _ _ fun a _ => ?_
    unfold embedDock2To9; cases c.lookup g a with | empty => rfl | occ s r => cases r <;> rfl
  have hSym : ∀ c : HoneycombConfig,
      conjConfig9 (embedConfig2To9 c) = embedConfig2To9 (conjConfig c) ∧
      revConfig9 (embedConfig2To9 c) = embedConfig2To9 (revConfig c) ∧
      parityConfig9 (embedConfig2To9 c) = embedConfig2To9 (parityConfig c) ∧
      cpConfig9 (embedConfig2To9 c) = embedConfig2To9 (cpConfig c) ∧
      streamConfig9 (embedConfig2To9 c) = embedConfig2To9 (streamConfig c) ∧
      streamConfigInv9 (embedConfig2To9 c) = embedConfig2To9 (streamConfigInv c) := fun c => by
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · apply honeycombConfig9_ext; intro g; funext a
      rw [lookup_conjConfig9, lookup_embedConfig2To9, lookup_embedConfig2To9, lookup_conjConfig]
      unfold conjFullDock9 embedDock2To9 conjFullDock; cases c.lookup g a with | empty => rfl | occ s r => cases r <;> rfl
    · apply honeycombConfig9_ext; intro g; funext a
      rw [lookup_revConfig9, lookup_embedConfig2To9, lookup_embedConfig2To9, lookup_revConfig]; rfl
    · apply honeycombConfig9_ext; intro g; funext a
      rw [lookup_parityConfig9, lookup_embedConfig2To9, lookup_embedConfig2To9, lookup_parityConfig]; rfl
    · apply honeycombConfig9_ext; intro g; funext a
      rw [lookup_cpConfig9, lookup_embedConfig2To9, lookup_embedConfig2To9, lookup_cpConfig]
      unfold cpFullDock9 conjFullDock9 parityFullDock9 embedDock2To9 cpFullDock conjFullDock parityFullDock
      cases c.lookup (conjMatP g) (paritySlot a) with | empty => rfl | occ s r => cases r <;> rfl
    · apply honeycombConfig9_ext; intro g; funext a
      rw [lookup_streamConfig9, lookup_embedConfig2To9, lookup_embedConfig2To9]; unfold embedDock2To9; rw [lookup_streamConfig]
    · apply honeycombConfig9_ext; intro g; funext a
      rw [lookup_streamConfigInv9, lookup_embedConfig2To9, lookup_embedConfig2To9]; unfold embedDock2To9; rw [lookup_streamConfigInv]
  have hIso : ∀ (s : List HoneycombConfig) (ψ φ : FockVec NinthLoc6 HoneycombConfig), SuppIn s ψ →
      SuppIn (s.map embedConfig2To9) (liftVec2To9 ψ) ∧
      innerOn (s.map embedConfig2To9) (liftVec2To9 ψ) (liftVec2To9 φ) = innerOn s ψ φ := by
    intro s ψ φ hs; constructor
    · refine ⟨isNodup_map_inj embedConfig2To9 embedConfig2To9_inj hs.1, fun c9 hc9 => ?_⟩
      unfold liftVec2To9
      cases h2 : isTwoRoleConfig9 c9 with
      | false => rfl
      | true =>
        rw [ite_bool_true]
        let c := ofSites c9.activeDocks (fun g => retractDock9To2 (c9.lookup g))
        exact hs.2 c fun hcs => hc9 (List.mem_map.mpr ⟨c, hcs, embed_retract_of_twoRoleConfig9 c9 h2⟩)
    · unfold innerOn; rw [sumList_map]
      exact sumList_congr s _ _ fun c _ => by rw [liftVec2To9_embed, liftVec2To9_embed]
  have hSwapSlotsEmb : ∀ g l c, swapLineSlotsConfig9 g l (embedConfig2To9 c) = embedConfig2To9 (swapLineSlotsConfig g l c) := by
    intro g l c; unfold swapLineSlotsConfig9 swapLineSlotsConfig
    rw [lookup_embedConfig2To9, embedConfig2To9_setDock]; apply congrArg ((embedConfig2To9 c).setDock g)
    funext a; unfold swapLineSlotsDock9 embedDock2To9 swapLineSlotsDock; split_ifs <;> rfl
  have hSwapRolesEmb : ∀ g l c, swapLineRolesConfig9 g l (embedConfig2To9 c) = embedConfig2To9 (swapLineRolesConfig g l c) := by
    intro g l c; unfold swapLineRolesConfig9 swapLineRolesConfig
    rw [lookup_embedConfig2To9, embedConfig2To9_setDock]; apply congrArg ((embedConfig2To9 c).setDock g)
    funext a; unfold swapLineRolesDock9 embedDock2To9 swapLineRolesDock
    cases c.lookup g (lineA l) with
    | empty => rfl
    | occ sA rA =>
      cases c.lookup g (lineB l) with
      | empty => cases rA <;> rfl
      | occ sB rB => cases rA <;> cases rB <;> (dsimp only [embed2To9]; split_ifs <;> rfl)
  have hCompatLines : ∀ (f : Fin 12 → FockUnitary NinthLoc6 HoneycombConfig) (f9 : Fin 12 → FockUnitary NinthLoc6 HoneycombConfig9),
      (∀ l φ, liftVec2To9 ((f l).op φ) = (f9 l).op (liftVec2To9 φ)) →
      ∀ ls φ, liftVec2To9 ((composeLines f ls).op φ) = (composeLines9 f9 ls).op (liftVec2To9 φ) := by
    intro f f9 hl ls; induction ls with
    | nil => intro _; rfl
    | cons l r ih => intro φ; simp only [composeLines, composeLines9, FockUnitary.comp]; rw [hl l, ih]
  have hPhi : ∀ φ, fockPhiOdd9 (liftChiral2To9 χ) (liftVec2To9 φ) = liftVec2To9 (fockPhiOdd χ φ) := fun φ => by
    symm; apply isTwoRole_pres_local_compat (phiOddFamily χ) (phiOdd9Family (liftChiral2To9 χ))
    intro g ψ; funext c9; change liftVec2To9 ((sitePhiOddUnit χ g).op ψ) c9 = (sitePhiOdd9Unit (liftChiral2To9 χ) g).op (liftVec2To9 ψ) c9
    rw [sitePhiOdd9Unit_op]
    cases h2 : isTwoRoleConfig9 c9 with
    | false =>
      have hL : liftVec2To9 ((sitePhiOddUnit χ g).op ψ) c9 = NinthLoc6.zero := by unfold liftVec2To9; rw [h2, ite_bool_false]
      have hR : liftVec2To9 ψ c9 = NinthLoc6.zero := by unfold liftVec2To9; rw [h2, ite_bool_false]
      rw [hL, hR, NinthLoc6.mul_zero]
    | true =>
      let c := ofSites c9.activeDocks (fun x => retractDock9To2 (c9.lookup x))
      have hc : embedConfig2To9 c = c9 := embed_retract_of_twoRoleConfig9 c9 h2
      rw [← hc, liftVec2To9_embed, liftVec2To9_embed, sitePhiOddUnit_op, lookup_embedConfig2To9]
      unfold liftChiral2To9; dsimp only
      have hRet : retractDock9To2 (embedDock2To9 (c.lookup g)) = c.lookup g := funext fun a => retract_embed2To9 _
      rw [hRet]
  have hD : ∀ φ, fockHalfCoin9 (liftVec2To9 φ) = liftVec2To9 (fockHalfCoin φ) := fun φ => by
    symm; apply isTwoRole_pres_local_compat halfCoinFamily halfCoin9Family
    intro g ψ; apply hCompatLines (lineHalfCoinUnit g) (lineHalfCoin9Unit g)
    intro l χ'; funext c9; rw [lineHalfCoin9Unit_op]
    cases h2 : isTwoRoleConfig9 c9 with
    | false =>
      have hL : liftVec2To9 ((lineHalfCoinUnit g l).op χ') c9 = NinthLoc6.zero := by unfold liftVec2To9; rw [h2, ite_bool_false]
      have hR1 : liftVec2To9 χ' c9 = NinthLoc6.zero := by unfold liftVec2To9; rw [h2, ite_bool_false]
      have h2Sw : isTwoRoleConfig9 (swapLineSlotsConfig9 g l c9) = false := by
        unfold swapLineSlotsConfig9; rw [isTwoRoleConfig9_setDock c9 g _ (isTwoRoleDock_swapSlots l _), h2]
      have hR2 : liftVec2To9 χ' (swapLineSlotsConfig9 g l c9) = NinthLoc6.zero := by unfold liftVec2To9; rw [h2Sw, ite_bool_false]
      rw [hL, hR1, hR2]; cases isLoneLine9 (c9.lookup g) l
      · rw [ite_bool_false, NinthLoc6.mul_zero]
      · rw [ite_bool_true, NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.add_zero, NinthLoc6.mul_zero]
    | true =>
      let c := ofSites c9.activeDocks (fun x => retractDock9To2 (c9.lookup x))
      have hc : embedConfig2To9 c = c9 := embed_retract_of_twoRoleConfig9 c9 h2
      rw [← hc, liftVec2To9_embed, liftVec2To9_embed, lineHalfCoinUnit_op, hSwapSlotsEmb, liftVec2To9_embed,
          lookup_embedConfig2To9, (embed_preds_compat (c.lookup g) l).1, (embed_preds_compat (c.lookup g) l).2.1]
  have hK : ∀ φ, fockBounceK9 (liftVec2To9 φ) = liftVec2To9 (fockBounceK φ) := fun φ => by
    symm; apply isTwoRole_pres_local_compat bounceKFamily bounceK9Family
    intro g ψ; apply hCompatLines (lineBounceKUnit g) (lineBounceK9Unit g)
    intro l χ'; funext c9; rw [lineBounceK9Unit_op]
    cases h2 : isTwoRoleConfig9 c9 with
    | false =>
      have hL : liftVec2To9 ((lineBounceKUnit g l).op χ') c9 = NinthLoc6.zero := by unfold liftVec2To9; rw [h2, ite_bool_false]
      have h2P : isTwoRoleConfig9 (lineBounceKPerm9 g l c9) = false := by
        unfold lineBounceKPerm9; cases isOppSignLine9 (c9.lookup g) l with
        | false => exact h2
        | true => rw [ite_bool_true]; unfold swapLineSlotsConfig9; rw [isTwoRoleConfig9_setDock c9 g _ (isTwoRoleDock_swapSlots l _), h2]
      have hR : liftVec2To9 χ' (lineBounceKPerm9 g l c9) = NinthLoc6.zero := by unfold liftVec2To9; rw [h2P, ite_bool_false]
      rw [hL, hR, NinthLoc6.mul_zero]
    | true =>
      let c := ofSites c9.activeDocks (fun x => retractDock9To2 (c9.lookup x))
      have hc : embedConfig2To9 c = c9 := embed_retract_of_twoRoleConfig9 c9 h2
      have hPEmb : lineBounceKPerm9 g l (embedConfig2To9 c) = embedConfig2To9 (lineBounceKPerm g l c) := by
        unfold lineBounceKPerm9 lineBounceKPerm; rw [lookup_embedConfig2To9, (embed_preds_compat (c.lookup g) l).2.2.1]
        cases isOppSignLine (c.lookup g) l with | false => rfl | true => exact hSwapSlotsEmb g l c
      rw [← hc, liftVec2To9_embed, lineBounceKUnit_op, hPEmb, liftVec2To9_embed,
          lookup_embedConfig2To9, (embed_preds_compat (c.lookup g) l).2.2.1]
  have hP : ∀ φ, fockMPair9 (liftVec2To9 φ) = liftVec2To9 (fockMPair φ) := fun φ => by
    symm; apply isTwoRole_pres_local_compat mpairFamily mpair9Family
    intro g ψ; funext c9; change liftVec2To9 ((siteMPairUnit g).op ψ) c9 = (siteMPair9Unit g).op (liftVec2To9 ψ) c9
    rw [siteMPair9Unit_op]
    cases h2 : isTwoRoleConfig9 c9 with
    | false =>
      have hL : liftVec2To9 ((siteMPairUnit g).op ψ) c9 = NinthLoc6.zero := by unfold liftVec2To9; rw [h2, ite_bool_false]
      have hR0 : liftVec2To9 ψ c9 = NinthLoc6.zero := by unfold liftVec2To9; rw [h2, ite_bool_false]
      rw [hL, hR0]
      cases ha : isSoleIdentPairDock9 (c9.lookup g) with
      | false => rw [ite_bool_false]
      | true =>
        rw [ite_bool_true]
        have hS0 : sumFin12 (fun m => liftVec2To9 ψ (moveSolePairConfig9 g m c9)) = NinthLoc6.zero := by
          unfold sumFin12
          refine sumList_zero_of_all_zero (R := NinthLoc6) _ _ fun m _ => ?_
          have h2M : isTwoRoleConfig9 (moveSolePairConfig9 g m c9) = false := by
            unfold moveSolePairConfig9; rw [isTwoRoleConfig9_setDock c9 g _ (isTwoRoleDock_moveSolePair m _ ha), h2]
          unfold liftVec2To9; rw [h2M, ite_bool_false]; rfl
        rw [hS0, NinthLoc6.mul_zero, NinthLoc6.add_zero]
    | true =>
      let c := ofSites c9.activeDocks (fun x => retractDock9To2 (c9.lookup x))
      have hc : embedConfig2To9 c = c9 := embed_retract_of_twoRoleConfig9 c9 h2
      rw [← hc, liftVec2To9_embed, liftVec2To9_embed, siteMPairUnit_op, lookup_embedConfig2To9,
          (embed_solePair_compat (c.lookup g)).2.1]
      cases isSoleIdentPairDock (c.lookup g) with
      | false => rw [ite_bool_false, ite_bool_false]
      | true =>
        rw [ite_bool_true, ite_bool_true]; congr 2
        refine sumFin12_congr _ _ fun m => ?_
        have hMEmb : moveSolePairConfig9 g m (embedConfig2To9 c) = embedConfig2To9 (moveSolePairConfig g m c) := by
          unfold moveSolePairConfig9 moveSolePairConfig
          rw [lookup_embedConfig2To9, (embed_solePair_compat (c.lookup g)).2.2 m, embedConfig2To9_setDock]
        rw [hMEmb, liftVec2To9_embed]
  have hM : ∀ φ, fockMeet9 (liftVec2To9 φ) = liftVec2To9 (fockMeet φ) := fun φ => by
    symm; apply isTwoRole_pres_local_compat meetFamily meet9Family
    intro g ψ; apply hCompatLines (lineMeetUnit g) (lineMeet9Unit g)
    intro l χ'; funext c9; rw [lineMeet9Unit_op]
    cases h2 : isTwoRoleConfig9 c9 with
    | false =>
      have hL : liftVec2To9 ((lineMeetUnit g l).op χ') c9 = NinthLoc6.zero := by unfold liftVec2To9; rw [h2, ite_bool_false]
      have hR1 : liftVec2To9 χ' c9 = NinthLoc6.zero := by unfold liftVec2To9; rw [h2, ite_bool_false]
      have h2Sw : isTwoRoleConfig9 (swapLineRolesConfig9 g l c9) = false := by
        unfold swapLineRolesConfig9; rw [isTwoRoleConfig9_setDock c9 g _ (isTwoRoleDock_swapRoles l _), h2]
      have hR2 : liftVec2To9 χ' (swapLineRolesConfig9 g l c9) = NinthLoc6.zero := by unfold liftVec2To9; rw [h2Sw, ite_bool_false]
      rw [hL, hR1, hR2]; cases isSameSignDiffRoleLine9 (c9.lookup g) l
      · rw [ite_bool_false, NinthLoc6.mul_zero]
      · rw [ite_bool_true, NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.add_zero, NinthLoc6.mul_zero]
    | true =>
      let c := ofSites c9.activeDocks (fun x => retractDock9To2 (c9.lookup x))
      have hc : embedConfig2To9 c = c9 := embed_retract_of_twoRoleConfig9 c9 h2
      rw [← hc, liftVec2To9_embed, liftVec2To9_embed, lineMeetUnit_op, hSwapRolesEmb, liftVec2To9_embed,
          lookup_embedConfig2To9, (embed_preds_compat (c.lookup g) l).2.2.2.1, (embed_preds_compat (c.lookup g) l).2.2.2.2.1]
  have hS : ∀ φ, fockStream9 (liftVec2To9 φ) = liftVec2To9 (fockStream φ) := fun φ => by
    funext c9; change liftVec2To9 φ (streamConfigInv9 c9) = liftVec2To9 (fockStream φ) c9
    have h2S : isTwoRoleConfig9 (streamConfigInv9 c9) = isTwoRoleConfig9 c9 := by
      apply Bool.eq_iff_iff.mpr; rw [isTwoRoleConfig9_iff_all, isTwoRoleConfig9_iff_all]
      constructor <;> intro h g <;> unfold isTwoRoleDock9 <;> apply (list_all_eq_true_iff _ _).mpr <;> intro a _
      · have := (list_all_eq_true_iff _ _).mp (h (mat5Mul g (transport (oppSlot a)))) a (mem_finRange24 a)
        rwa [lookup_streamConfigInv9, fb_mat5Mul_assoc, transport_inv_left a, fb_mat5Mul_id_right] at this
      · rw [lookup_streamConfigInv9]; exact (list_all_eq_true_iff _ _).mp (h (mat5Mul g (transport a))) a (mem_finRange24 a)
    cases h2 : isTwoRoleConfig9 c9 with
    | false => unfold liftVec2To9; rw [h2S, h2, ite_bool_false, ite_bool_false]
    | true =>
      let c := ofSites c9.activeDocks (fun x => retractDock9To2 (c9.lookup x))
      have hc : embedConfig2To9 c = c9 := embed_retract_of_twoRoleConfig9 c9 h2
      rw [← hc, (hSym c).2.2.2.2.2, liftVec2To9_embed, liftVec2To9_embed, fockStream_eval]
  refine ⟨embed2To9_inj, embedConfig2To9_inj, by rfl, fun c => ⟨hQ c, hSym c⟩, hIso, fun ψ => ?_⟩
  change fockStream9 (fockPhiOdd9 (liftChiral2To9 χ) (fockHalfCoin9 (fockMeet9 (fockMPair9 (fockBounceK9 (fockHalfCoin9 (fockPhiOdd9 (liftChiral2To9 χ) (liftVec2To9 ψ)))))))) =
    liftVec2To9 (fockStream (fockPhiOdd χ (fockHalfCoin (fockMeet (fockMPair (fockBounceK (fockHalfCoin (fockPhiOdd χ ψ))))))))
  rw [hPhi, hD, hK, hP, hM, hD, hPhi, hS]

/-! ## Section 4: Scale-2 Commutation, All-Time Unitarity, Vacuum `|V_1⟩`, & Role-Pair Census -/

private theorem lineBounceK9_comm_same_site (g : Mat5) (l₁ l₂ : Fin 12) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    (lineBounceK9Unit g l₁).op ((lineBounceK9Unit g l₂).op ψ) = (lineBounceK9Unit g l₂).op ((lineBounceK9Unit g l₁).op ψ) := by
  if hl : l₁ = l₂ then rw [hl]
  else
    have hDisj := line_geom_facts.2.2.2.1 l₁ l₂ hl
    funext c; simp only [lineBounceK9Unit_op]
    have hLk1 : (lineBounceKPerm9 g l₁ c).lookup g (lineA l₂) = c.lookup g (lineA l₂) ∧
                (lineBounceKPerm9 g l₁ c).lookup g (lineB l₂) = c.lookup g (lineB l₂) := by
      unfold lineBounceKPerm9; cases isOppSignLine9 (c.lookup g) l₁ with
      | false => exact ⟨rfl, rfl⟩
      | true =>
        rw [ite_bool_true]; unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_left rfl]; unfold swapLineSlotsDock9
        exact ⟨by simp only [ite_eq_right hDisj.1.symm, ite_eq_right hDisj.2.2.1.symm],
               by simp only [ite_eq_right hDisj.2.1.symm, ite_eq_right hDisj.2.2.2.symm]⟩
    have hLk2 : (lineBounceKPerm9 g l₂ c).lookup g (lineA l₁) = c.lookup g (lineA l₁) ∧
                (lineBounceKPerm9 g l₂ c).lookup g (lineB l₁) = c.lookup g (lineB l₁) := by
      unfold lineBounceKPerm9; cases isOppSignLine9 (c.lookup g) l₂ with
      | false => exact ⟨rfl, rfl⟩
      | true =>
        rw [ite_bool_true]; unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_left rfl]; unfold swapLineSlotsDock9
        exact ⟨by simp only [ite_eq_right hDisj.1, ite_eq_right hDisj.2.1],
               by simp only [ite_eq_right hDisj.2.2.1, ite_eq_right hDisj.2.2.2]⟩
    have hO1 : isOppSignLine9 ((lineBounceKPerm9 g l₂ c).lookup g) l₁ = isOppSignLine9 (c.lookup g) l₁ := by unfold isOppSignLine9; rw [hLk2.1, hLk2.2]
    have hO2 : isOppSignLine9 ((lineBounceKPerm9 g l₁ c).lookup g) l₂ = isOppSignLine9 (c.lookup g) l₂ := by unfold isOppSignLine9; rw [hLk1.1, hLk1.2]
    have hPerm : lineBounceKPerm9 g l₂ (lineBounceKPerm9 g l₁ c) = lineBounceKPerm9 g l₁ (lineBounceKPerm9 g l₂ c) := by
      change (if isOppSignLine9 ((lineBounceKPerm9 g l₁ c).lookup g) l₂ then swapLineSlotsConfig9 g l₂ (lineBounceKPerm9 g l₁ c) else lineBounceKPerm9 g l₁ c) =
             (if isOppSignLine9 ((lineBounceKPerm9 g l₂ c).lookup g) l₁ then swapLineSlotsConfig9 g l₁ (lineBounceKPerm9 g l₂ c) else lineBounceKPerm9 g l₂ c)
      rw [hO1, hO2]; unfold lineBounceKPerm9; cases isOppSignLine9 (c.lookup g) l₁ <;> cases isOppSignLine9 (c.lookup g) l₂
      · rfl
      · rfl
      · rfl
      · unfold swapLineSlotsConfig9; simp only [ite_true, lookup_setDock9, setDock9_setDock9_same]
        apply congrArg (c.setDock g); funext s; unfold swapLineSlotsDock9
        by_cases h1A : s = lineA l₁
        · subst h1A; simp only [ite_true, ite_eq_right hDisj.1, ite_eq_right hDisj.2.1, ite_eq_right hDisj.2.2.1, ite_eq_right hDisj.2.2.2]
        · by_cases h1B : s = lineB l₁
          · subst h1B; simp only [ite_true, ite_eq_right h1A, ite_eq_right hDisj.1, ite_eq_right hDisj.2.1, ite_eq_right hDisj.2.2.1, ite_eq_right hDisj.2.2.2]
          · by_cases h2A : s = lineA l₂
            · subst h2A; simp only [ite_true, ite_eq_right h1A, ite_eq_right h1B, ite_eq_right hDisj.2.1.symm, ite_eq_right hDisj.2.2.2.symm]
            · by_cases h2B : s = lineB l₂
              · subst h2B; simp only [ite_true, ite_eq_right h1A, ite_eq_right h1B, ite_eq_right h2A, ite_eq_right hDisj.1.symm, ite_eq_right hDisj.2.2.1.symm]
              · simp only [ite_eq_right h1A, ite_eq_right h1B, ite_eq_right h2A, ite_eq_right h2B]
    rw [hO1, hO2, hPerm]; change (_ : NinthLoc6) * (_ * _) = _ * (_ * _); ring

private theorem lineHalfCoin9_comm_same_site (g : Mat5) (l₁ l₂ : Fin 12) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    (lineHalfCoin9Unit g l₁).op ((lineHalfCoin9Unit g l₂).op ψ) = (lineHalfCoin9Unit g l₂).op ((lineHalfCoin9Unit g l₁).op ψ) := by
  if hl : l₁ = l₂ then rw [hl]
  else
    have hDisj := line_geom_facts.2.2.2.1 l₁ l₂ hl
    funext c; simp only [lineHalfCoin9Unit_op]
    have hLk1 : (swapLineSlotsConfig9 g l₁ c).lookup g (lineA l₂) = c.lookup g (lineA l₂) ∧
                (swapLineSlotsConfig9 g l₁ c).lookup g (lineB l₂) = c.lookup g (lineB l₂) := by
      unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_left rfl]; unfold swapLineSlotsDock9
      exact ⟨by simp only [ite_eq_right hDisj.1.symm, ite_eq_right hDisj.2.2.1.symm],
             by simp only [ite_eq_right hDisj.2.1.symm, ite_eq_right hDisj.2.2.2.symm]⟩
    have hLk2 : (swapLineSlotsConfig9 g l₂ c).lookup g (lineA l₁) = c.lookup g (lineA l₁) ∧
                (swapLineSlotsConfig9 g l₂ c).lookup g (lineB l₁) = c.lookup g (lineB l₁) := by
      unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_left rfl]; unfold swapLineSlotsDock9
      exact ⟨by simp only [ite_eq_right hDisj.1, ite_eq_right hDisj.2.1],
             by simp only [ite_eq_right hDisj.2.2.1, ite_eq_right hDisj.2.2.2]⟩
    have hF1 : isFullLine9 ((swapLineSlotsConfig9 g l₂ c).lookup g) l₁ = isFullLine9 (c.lookup g) l₁ := by unfold isFullLine9; rw [hLk2.1, hLk2.2]
    have hF2 : isFullLine9 ((swapLineSlotsConfig9 g l₁ c).lookup g) l₂ = isFullLine9 (c.lookup g) l₂ := by unfold isFullLine9; rw [hLk1.1, hLk1.2]
    have hL1 : isLoneLine9 ((swapLineSlotsConfig9 g l₂ c).lookup g) l₁ = isLoneLine9 (c.lookup g) l₁ := by unfold isLoneLine9; rw [hLk2.1, hLk2.2]
    have hL2 : isLoneLine9 ((swapLineSlotsConfig9 g l₁ c).lookup g) l₂ = isLoneLine9 (c.lookup g) l₂ := by unfold isLoneLine9; rw [hLk1.1, hLk1.2]
    have hSw : swapLineSlotsConfig9 g l₂ (swapLineSlotsConfig9 g l₁ c) = swapLineSlotsConfig9 g l₁ (swapLineSlotsConfig9 g l₂ c) := by
      unfold swapLineSlotsConfig9; simp only [lookup_setDock9, ite_true, setDock9_setDock9_same]
      apply congrArg (c.setDock g); funext s; unfold swapLineSlotsDock9
      by_cases h1A : s = lineA l₁
      · subst h1A; simp only [ite_true, ite_eq_right hDisj.1, ite_eq_right hDisj.2.1, ite_eq_right hDisj.2.2.1, ite_eq_right hDisj.2.2.2]
      · by_cases h1B : s = lineB l₁
        · subst h1B; simp only [ite_true, ite_eq_right h1A, ite_eq_right hDisj.1, ite_eq_right hDisj.2.1, ite_eq_right hDisj.2.2.1, ite_eq_right hDisj.2.2.2]
        · by_cases h2A : s = lineA l₂
          · subst h2A; simp only [ite_true, ite_eq_right h1A, ite_eq_right h1B, ite_eq_right hDisj.2.1.symm, ite_eq_right hDisj.2.2.2.symm]
          · by_cases h2B : s = lineB l₂
            · subst h2B; simp only [ite_true, ite_eq_right h1A, ite_eq_right h1B, ite_eq_right h2A, ite_eq_right hDisj.1.symm, ite_eq_right hDisj.2.2.1.symm]
            · simp only [ite_eq_right h1A, ite_eq_right h1B, ite_eq_right h2A, ite_eq_right h2B]
    rw [hF1, hF2, hL1, hL2, hSw]
    generalize (if isFullLine9 (c.lookup g) l₁ = true then NinthLoc6.zeta6 else NinthLoc6.one) = p1
    generalize (if isFullLine9 (c.lookup g) l₂ = true then NinthLoc6.zeta6 else NinthLoc6.one) = p2
    cases isLoneLine9 (c.lookup g) l₁ <;> cases isLoneLine9 (c.lookup g) l₂
    · simp only [ite_bool_false]; change p1 * (p2 * _) = p2 * (p1 * _); ring
    · simp only [ite_bool_false, ite_true]; exact nloc_phase_block2_comm p1 p2 NinthLoc6.coinDiag NinthLoc6.coinOff _ _
    · simp only [ite_bool_false, ite_true]; exact (nloc_phase_block2_comm p2 p1 NinthLoc6.coinDiag NinthLoc6.coinOff _ _).symm
    · simp only [ite_true]; exact nloc_block2_comm p1 p2 NinthLoc6.coinDiag NinthLoc6.coinOff _ _ _ _

private theorem lineMeet9_comm_same_site (g : Mat5) (l₁ l₂ : Fin 12) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    (lineMeet9Unit g l₁).op ((lineMeet9Unit g l₂).op ψ) = (lineMeet9Unit g l₂).op ((lineMeet9Unit g l₁).op ψ) := by
  if hl : l₁ = l₂ then rw [hl]
  else
    have hDisj := line_geom_facts.2.2.2.1 l₁ l₂ hl
    funext c; simp only [lineMeet9Unit_op]
    have hLk1 : (swapLineRolesConfig9 g l₁ c).lookup g (lineA l₂) = c.lookup g (lineA l₂) ∧
                (swapLineRolesConfig9 g l₁ c).lookup g (lineB l₂) = c.lookup g (lineB l₂) := by
      unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_left rfl]; unfold swapLineRolesDock9
      cases c.lookup g (lineA l₁) <;> cases c.lookup g (lineB l₁)
      all_goals try exact ⟨rfl, rfl⟩
      exact ⟨by simp only [ite_eq_right hDisj.1.symm, ite_eq_right hDisj.2.2.1.symm],
             by simp only [ite_eq_right hDisj.2.1.symm, ite_eq_right hDisj.2.2.2.symm]⟩
    have hLk2 : (swapLineRolesConfig9 g l₂ c).lookup g (lineA l₁) = c.lookup g (lineA l₁) ∧
                (swapLineRolesConfig9 g l₂ c).lookup g (lineB l₁) = c.lookup g (lineB l₁) := by
      unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_left rfl]; unfold swapLineRolesDock9
      cases c.lookup g (lineA l₂) <;> cases c.lookup g (lineB l₂)
      all_goals try exact ⟨rfl, rfl⟩
      exact ⟨by simp only [ite_eq_right hDisj.1, ite_eq_right hDisj.2.1],
             by simp only [ite_eq_right hDisj.2.2.1, ite_eq_right hDisj.2.2.2]⟩
    have hE1 : isSameSignEqRoleLine9 ((swapLineRolesConfig9 g l₂ c).lookup g) l₁ = isSameSignEqRoleLine9 (c.lookup g) l₁ := by unfold isSameSignEqRoleLine9; rw [hLk2.1, hLk2.2]
    have hE2 : isSameSignEqRoleLine9 ((swapLineRolesConfig9 g l₁ c).lookup g) l₂ = isSameSignEqRoleLine9 (c.lookup g) l₂ := by unfold isSameSignEqRoleLine9; rw [hLk1.1, hLk1.2]
    have hD1 : isSameSignDiffRoleLine9 ((swapLineRolesConfig9 g l₂ c).lookup g) l₁ = isSameSignDiffRoleLine9 (c.lookup g) l₁ := by unfold isSameSignDiffRoleLine9; rw [hLk2.1, hLk2.2]
    have hD2 : isSameSignDiffRoleLine9 ((swapLineRolesConfig9 g l₁ c).lookup g) l₂ = isSameSignDiffRoleLine9 (c.lookup g) l₂ := by unfold isSameSignDiffRoleLine9; rw [hLk1.1, hLk1.2]
    have hSw : swapLineRolesConfig9 g l₂ (swapLineRolesConfig9 g l₁ c) = swapLineRolesConfig9 g l₁ (swapLineRolesConfig9 g l₂ c) := by
      unfold swapLineRolesConfig9; simp only [lookup_setDock9, ite_true, setDock9_setDock9_same]
      apply congrArg (c.setDock g); funext s
      have hA1 : swapLineRolesDock9 l₂ (c.lookup g) (lineA l₁) = c.lookup g (lineA l₁) := by simpa [swapLineRolesConfig9, lookup_setDock9] using hLk2.1
      have hB1 : swapLineRolesDock9 l₂ (c.lookup g) (lineB l₁) = c.lookup g (lineB l₁) := by simpa [swapLineRolesConfig9, lookup_setDock9] using hLk2.2
      have hA2 : swapLineRolesDock9 l₁ (c.lookup g) (lineA l₂) = c.lookup g (lineA l₂) := by simpa [swapLineRolesConfig9, lookup_setDock9] using hLk1.1
      have hB2 : swapLineRolesDock9 l₁ (c.lookup g) (lineB l₂) = c.lookup g (lineB l₂) := by simpa [swapLineRolesConfig9, lookup_setDock9] using hLk1.2
      have hOuter : ∀ l d, swapLineRolesDock9 l d s =
          match d (lineA l), d (lineB l) with
          | SlotState9.occ sA rA, SlotState9.occ sB rB =>
            if s = lineA l then SlotState9.occ sA rB else if s = lineB l then SlotState9.occ sB rA else d s
          | _, _ => d s := fun l d => by unfold swapLineRolesDock9; cases d (lineA l) <;> cases d (lineB l) <;> rfl
      rw [hOuter l₂ (swapLineRolesDock9 l₁ (c.lookup g)), hOuter l₁ (swapLineRolesDock9 l₂ (c.lookup g)),
          hA1, hB1, hA2, hB2, hOuter l₁ (c.lookup g), hOuter l₂ (c.lookup g)]
      cases c.lookup g (lineA l₁) <;> cases c.lookup g (lineB l₁) <;> cases c.lookup g (lineA l₂) <;> cases c.lookup g (lineB l₂)
      all_goals try rfl
      split_ifs <;> simp_all [hDisj.1, hDisj.2.1, hDisj.2.2.1, hDisj.2.2.2]
    rw [hE1, hE2, hD1, hD2, hSw]
    generalize (if isSameSignEqRoleLine9 (c.lookup g) l₁ = true then NinthLoc6.omega else NinthLoc6.one) = p1
    generalize (if isSameSignEqRoleLine9 (c.lookup g) l₂ = true then NinthLoc6.omega else NinthLoc6.one) = p2
    cases isSameSignDiffRoleLine9 (c.lookup g) l₁ <;> cases isSameSignDiffRoleLine9 (c.lookup g) l₂
    · simp only [ite_bool_false]; change p1 * (p2 * _) = p2 * (p1 * _); ring
    · simp only [ite_bool_false, ite_true]; exact nloc_phase_block2_comm p1 p2 NinthLoc6.meetKeep NinthLoc6.meetSwap _ _
    · simp only [ite_bool_false, ite_true]; exact (nloc_phase_block2_comm p2 p1 NinthLoc6.meetKeep NinthLoc6.meetSwap _ _).symm
    · simp only [ite_true]; exact nloc_block2_comm p1 p2 NinthLoc6.meetKeep NinthLoc6.meetSwap _ _ _ _

private theorem scale2_comm9 :
    (∀ ψ, fockBounceK9 (fockMPair9 ψ) = fockMPair9 (fockBounceK9 ψ)) ∧
    (∀ ψ, fockBounceK9 (fockMeet9 ψ) = fockMeet9 (fockBounceK9 ψ)) ∧
    (∀ ψ, fockMPair9 (fockMeet9 ψ) = fockMeet9 (fockMPair9 ψ)) ∧
    (∀ ψ, fockBounceK9Unit.dag ψ = fockBounceK9 ψ) := by
  have hKM : ∀ (g₁ g₂ : Mat5) (l₁ l₂ : Fin 12) (ψ : FockVec NinthLoc6 HoneycombConfig9),
      (lineBounceK9Unit g₁ l₁).op ((lineMeet9Unit g₂ l₂).op ψ) = (lineMeet9Unit g₂ l₂).op ((lineBounceK9Unit g₁ l₁).op ψ) := by
    intro g₁ g₂ l₁ l₂ ψ; funext c; simp only [lineBounceK9Unit_op, lineMeet9Unit_op]
    if hg : g₁ = g₂ then
      subst hg
      if hl : l₁ = l₂ then
        subst hl
        cases hOpp : isOppSignLine9 (c.lookup g₁) l₁ with
        | true =>
          have hEqF : isSameSignEqRoleLine9 (c.lookup g₁) l₁ = false := by
            unfold isOppSignLine9 at hOpp; unfold isSameSignEqRoleLine9
            cases hA : c.lookup g₁ (lineA l₁) <;> cases hB : c.lookup g₁ (lineB l₁) <;> rw [hA, hB] at hOpp
            exact decide_eq_false (fun ⟨hs, _⟩ => (of_decide_eq_true hOpp) hs)
          have hDiffF : isSameSignDiffRoleLine9 (c.lookup g₁) l₁ = false := by
            unfold isOppSignLine9 at hOpp; unfold isSameSignDiffRoleLine9
            cases hA : c.lookup g₁ (lineA l₁) <;> cases hB : c.lookup g₁ (lineB l₁) <;> rw [hA, hB] at hOpp
            exact decide_eq_false (fun ⟨hs, _⟩ => (of_decide_eq_true hOpp) hs)
          have hSwapOpp : isOppSignLine9 ((lineBounceKPerm9 g₁ l₁ c).lookup g₁) l₁ = true := by
            unfold lineBounceKPerm9; rw [ite_eq_left hOpp]; unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_left rfl]
            unfold isOppSignLine9 at hOpp ⊢; unfold swapLineSlotsDock9; have hne := (line_geom_facts.1 l₁).2.2
            simp only [ite_true, ite_eq_right hne.symm]
            cases hA : c.lookup g₁ (lineA l₁) <;> cases hB : c.lookup g₁ (lineB l₁) <;> rw [hA, hB] at hOpp
            all_goals try exact Bool.noConfusion hOpp
            exact decide_eq_true (fun e => (of_decide_eq_true hOpp) e.symm)
          have hSwapEqF : isSameSignEqRoleLine9 ((lineBounceKPerm9 g₁ l₁ c).lookup g₁) l₁ = false := by
            unfold isOppSignLine9 at hSwapOpp; unfold isSameSignEqRoleLine9
            cases hA : (lineBounceKPerm9 g₁ l₁ c).lookup g₁ (lineA l₁) <;>
            cases hB : (lineBounceKPerm9 g₁ l₁ c).lookup g₁ (lineB l₁) <;> rw [hA, hB] at hSwapOpp
            exact decide_eq_false (fun ⟨hs, _⟩ => (of_decide_eq_true hSwapOpp) hs)
          have hSwapDiffF : isSameSignDiffRoleLine9 ((lineBounceKPerm9 g₁ l₁ c).lookup g₁) l₁ = false := by
            unfold isOppSignLine9 at hSwapOpp; unfold isSameSignDiffRoleLine9
            cases hA : (lineBounceKPerm9 g₁ l₁ c).lookup g₁ (lineA l₁) <;>
            cases hB : (lineBounceKPerm9 g₁ l₁ c).lookup g₁ (lineB l₁) <;> rw [hA, hB] at hSwapOpp
            exact decide_eq_false (fun ⟨hs, _⟩ => (of_decide_eq_true hSwapOpp) hs)
          rw [hSwapEqF, hSwapDiffF, hEqF, hDiffF]; simp only [ite_bool_false, ite_true, NinthLoc6.one_mul]
        | false =>
          have hPermId : lineBounceKPerm9 g₁ l₁ c = c := by unfold lineBounceKPerm9; rw [hOpp, ite_bool_false]
          have hSwapRoleOpp : isOppSignLine9 ((swapLineRolesConfig9 g₁ l₁ c).lookup g₁) l₁ = false := by
            unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_left rfl]; unfold isOppSignLine9 at hOpp ⊢; unfold swapLineRolesDock9
            have hne := (line_geom_facts.1 l₁).2.2
            cases hA : c.lookup g₁ (lineA l₁) with
            | empty => dsimp only; rw [hA]
            | occ _ _ => cases hB : c.lookup g₁ (lineB l₁) with | empty => dsimp only; rw [hA, hB] | occ _ _ => rw [hA, hB] at hOpp; simp only [ite_true, ite_eq_right hne.symm]; exact hOpp
          have hSwapRolePerm : lineBounceKPerm9 g₁ l₁ (swapLineRolesConfig9 g₁ l₁ c) = swapLineRolesConfig9 g₁ l₁ c := by
            unfold lineBounceKPerm9; rw [hSwapRoleOpp, ite_bool_false]
          rw [hPermId, hSwapRoleOpp, hSwapRolePerm]; simp only [ite_bool_false, NinthLoc6.one_mul]
      else
        have hDisj := line_geom_facts.2.2.2.1 l₁ l₂ hl
        have hLkK : (lineBounceKPerm9 g₁ l₁ c).lookup g₁ (lineA l₂) = c.lookup g₁ (lineA l₂) ∧
                    (lineBounceKPerm9 g₁ l₁ c).lookup g₁ (lineB l₂) = c.lookup g₁ (lineB l₂) := by
          unfold lineBounceKPerm9; cases isOppSignLine9 (c.lookup g₁) l₁ with
          | false => exact ⟨rfl, rfl⟩
          | true =>
            rw [ite_bool_true]; unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_left rfl]; unfold swapLineSlotsDock9
            exact ⟨by simp only [ite_eq_right hDisj.1.symm, ite_eq_right hDisj.2.2.1.symm],
                   by simp only [ite_eq_right hDisj.2.1.symm, ite_eq_right hDisj.2.2.2.symm]⟩
        have hLkM : (swapLineRolesConfig9 g₁ l₂ c).lookup g₁ (lineA l₁) = c.lookup g₁ (lineA l₁) ∧
                    (swapLineRolesConfig9 g₁ l₂ c).lookup g₁ (lineB l₁) = c.lookup g₁ (lineB l₁) := by
          unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_left rfl]; unfold swapLineRolesDock9
          cases c.lookup g₁ (lineA l₂) <;> cases c.lookup g₁ (lineB l₂)
          all_goals try exact ⟨rfl, rfl⟩
          exact ⟨by simp only [ite_eq_right hDisj.1, ite_eq_right hDisj.2.1],
                 by simp only [ite_eq_right hDisj.2.2.1, ite_eq_right hDisj.2.2.2]⟩
        have hEqM : isSameSignEqRoleLine9 ((lineBounceKPerm9 g₁ l₁ c).lookup g₁) l₂ = isSameSignEqRoleLine9 (c.lookup g₁) l₂ := by unfold isSameSignEqRoleLine9; rw [hLkK.1, hLkK.2]
        have hDiffM : isSameSignDiffRoleLine9 ((lineBounceKPerm9 g₁ l₁ c).lookup g₁) l₂ = isSameSignDiffRoleLine9 (c.lookup g₁) l₂ := by unfold isSameSignDiffRoleLine9; rw [hLkK.1, hLkK.2]
        have hOppK : isOppSignLine9 ((swapLineRolesConfig9 g₁ l₂ c).lookup g₁) l₁ = isOppSignLine9 (c.lookup g₁) l₁ := by unfold isOppSignLine9; rw [hLkM.1, hLkM.2]
        have hSw : swapLineRolesConfig9 g₁ l₂ (lineBounceKPerm9 g₁ l₁ c) = lineBounceKPerm9 g₁ l₁ (swapLineRolesConfig9 g₁ l₂ c) := by
          unfold lineBounceKPerm9; rw [hOppK]
          cases isOppSignLine9 (c.lookup g₁) l₁ with
          | false => rfl
          | true =>
            unfold swapLineRolesConfig9 swapLineSlotsConfig9; simp only [ite_true, lookup_setDock9, setDock9_setDock9_same]
            apply congrArg (c.setDock g₁); funext s; unfold swapLineRolesDock9 swapLineSlotsDock9
            have hA2 : (if lineA l₂ = lineA l₁ then c.lookup g₁ (lineB l₁) else if lineA l₂ = lineB l₁ then c.lookup g₁ (lineA l₁) else c.lookup g₁ (lineA l₂)) = c.lookup g₁ (lineA l₂) := by
              simp only [ite_eq_right hDisj.1.symm, ite_eq_right hDisj.2.2.1.symm]
            have hB2 : (if lineB l₂ = lineA l₁ then c.lookup g₁ (lineB l₁) else if lineB l₂ = lineB l₁ then c.lookup g₁ (lineA l₁) else c.lookup g₁ (lineB l₂)) = c.lookup g₁ (lineB l₂) := by
              simp only [ite_eq_right hDisj.2.1.symm, ite_eq_right hDisj.2.2.2.symm]
            rw [hA2, hB2]
            cases c.lookup g₁ (lineA l₂) <;> cases c.lookup g₁ (lineB l₂)
            all_goals try rfl
            split_ifs <;> simp_all [hDisj.1, hDisj.2.1, hDisj.2.2.1, hDisj.2.2.2, hDisj.1.symm, hDisj.2.1.symm, hDisj.2.2.1.symm, hDisj.2.2.2.symm]
        rw [hEqM, hDiffM, hOppK, hSw]
        generalize (if isOppSignLine9 (c.lookup g₁) l₁ = true then NinthLoc6.neg NinthLoc6.one else NinthLoc6.one) = pK
        generalize (if isSameSignEqRoleLine9 (c.lookup g₁) l₂ = true then NinthLoc6.omega else NinthLoc6.one) = pM
        cases isSameSignDiffRoleLine9 (c.lookup g₁) l₂
        · simp only [ite_bool_false]; change pK * (pM * _) = pM * (pK * _); ring
        · simp only [ite_true]; exact nloc_phase_block2_comm pK pM NinthLoc6.meetKeep NinthLoc6.meetSwap _ _
    else
      have hLkK : (lineBounceKPerm9 g₁ l₁ c).lookup g₂ = c.lookup g₂ := by
        unfold lineBounceKPerm9; cases isOppSignLine9 (c.lookup g₁) l₁ with
        | false => rfl | true => rw [ite_bool_true]; unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_right (Ne.symm hg)]
      have hLkM : (swapLineRolesConfig9 g₂ l₂ c).lookup g₁ = c.lookup g₁ := by unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_right hg]
      have hSw : swapLineRolesConfig9 g₂ l₂ (lineBounceKPerm9 g₁ l₁ c) = lineBounceKPerm9 g₁ l₁ (swapLineRolesConfig9 g₂ l₂ c) := by
        unfold lineBounceKPerm9; rw [hLkM]; cases isOppSignLine9 (c.lookup g₁) l₁ with
        | false => rfl | true => simp only [ite_true]; unfold swapLineRolesConfig9 swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_right (Ne.symm hg), lookup_setDock9, ite_eq_right hg]; exact setDock9_setDock9_comm c g₁ g₂ _ _ hg
      rw [hLkK, hLkM, hSw]
      generalize (if isOppSignLine9 (c.lookup g₁) l₁ = true then NinthLoc6.neg NinthLoc6.one else NinthLoc6.one) = pK
      generalize (if isSameSignEqRoleLine9 (c.lookup g₂) l₂ = true then NinthLoc6.omega else NinthLoc6.one) = pM
      cases isSameSignDiffRoleLine9 (c.lookup g₂) l₂
      · simp only [ite_bool_false]; change pK * (pM * _) = pM * (pK * _); ring
      · simp only [ite_true]; exact nloc_phase_block2_comm pK pM NinthLoc6.meetKeep NinthLoc6.meetSwap _ _
  have hKP : ∀ (g₁ g₂ : Mat5) (l : Fin 12) (ψ : FockVec NinthLoc6 HoneycombConfig9),
      (lineBounceK9Unit g₁ l).op ((siteMPair9Unit g₂).op ψ) = (siteMPair9Unit g₂).op ((lineBounceK9Unit g₁ l).op ψ) := by
    intro g₁ g₂ l ψ; funext c; simp only [lineBounceK9Unit_op, siteMPair9Unit_op]
    if hg : g₁ = g₂ then
      subst hg
      cases hPair : isSoleIdentPairDock9 (c.lookup g₁) with
      | true =>
        have hOppFalse : ∀ d : FullDock9, isSoleIdentPairDock9 d = true → isOppSignLine9 d l = false := by
          intro d hd; unfold isSoleIdentPairDock9 at hd
          cases hf : findSolePairLine9 d with
          | none => rw [hf] at hd; exact Bool.noConfusion hd
          | some l0 =>
            have hl0 := (find?_eq_some_iff _ _ _ hf).2
            if hll : l = l0 then
              subst hll; have hSame := ((Bool.and_eq_true _ _).mp hl0).1
              unfold isSameSignEqRoleLine9 at hSame; unfold isOppSignLine9
              cases hA : d (lineA l) <;> cases hB : d (lineB l) <;> rw [hA, hB] at hSame
              exact decide_eq_false (fun hne => hne (of_decide_eq_true hSame).1)
            else
              have hAll := (list_all_eq_true_iff _ _).mp ((Bool.and_eq_true _ _).mp hl0).2 (lineA l) (mem_finRange24 _)
              have hDisj := line_geom_facts.2.2.2.1 l0 l (Ne.symm hll)
              have hE : d (lineA l) = .empty := by
                rcases of_decide_eq_true hAll with h1 | h2 | h3
                · exact absurd h1.symm hDisj.1
                · exact absurd h2.symm hDisj.2.2.1
                · exact h3
              unfold isOppSignLine9; rw [hE]
        have hOppC := hOppFalse (c.lookup g₁) hPair
        have hPermId : lineBounceKPerm9 g₁ l c = c := by unfold lineBounceKPerm9; rw [hOppC, ite_bool_false]
        rw [hOppC, hPermId, hPair]; simp only [ite_bool_false, ite_true, NinthLoc6.one_mul]; congr 2
        refine sumFin12_congr _ _ fun m => ?_
        have hPairM : isSoleIdentPairDock9 ((moveSolePairConfig9 g₁ m c).lookup g₁) = true := by
          unfold moveSolePairConfig9; rw [lookup_setDock9, ite_eq_left rfl]; exact (moveSolePairDock9_spec (c.lookup g₁) hPair).1 m
        have hOppM := hOppFalse _ hPairM
        have hPermM : lineBounceKPerm9 g₁ l (moveSolePairConfig9 g₁ m c) = moveSolePairConfig9 g₁ m c := by unfold lineBounceKPerm9; rw [hOppM, ite_bool_false]
        rw [hOppM, hPermM, ite_bool_false, NinthLoc6.one_mul]
      | false =>
        have hPermNoPair : isSoleIdentPairDock9 ((lineBounceKPerm9 g₁ l c).lookup g₁) = false := by
          unfold lineBounceKPerm9
          cases hOpp : isOppSignLine9 (c.lookup g₁) l with
          | false => rw [ite_bool_false]; exact hPair
          | true =>
            rw [ite_bool_true]; unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_left rfl]
            cases hP : isSoleIdentPairDock9 (swapLineSlotsDock9 l (c.lookup g₁)) with
            | false => rfl
            | true =>
              have hSwapOpp : isOppSignLine9 (swapLineSlotsDock9 l (c.lookup g₁)) l = true := by
                unfold isOppSignLine9 at hOpp ⊢; unfold swapLineSlotsDock9; have hne := (line_geom_facts.1 l).2.2
                simp only [ite_true, ite_eq_right hne.symm]
                cases hA : c.lookup g₁ (lineA l) <;> cases hB : c.lookup g₁ (lineB l) <;> rw [hA, hB] at hOpp
                all_goals try exact Bool.noConfusion hOpp
                exact decide_eq_true (fun e => (of_decide_eq_true hOpp) e.symm)
              unfold isSoleIdentPairDock9 at hP
              cases hf : findSolePairLine9 (swapLineSlotsDock9 l (c.lookup g₁)) with
              | none => rw [hf] at hP; exact Bool.noConfusion hP
              | some l0 =>
                have hl0 := (find?_eq_some_iff _ _ _ hf).2
                if hll : l = l0 then
                  subst hll; have hSame := ((Bool.and_eq_true _ _).mp hl0).1
                  unfold isSameSignEqRoleLine9 at hSame; unfold isOppSignLine9 at hSwapOpp
                  cases hA : swapLineSlotsDock9 l (c.lookup g₁) (lineA l) <;>
                  cases hB : swapLineSlotsDock9 l (c.lookup g₁) (lineB l) <;> rw [hA, hB] at hSame hSwapOpp
                  all_goals try exact Bool.noConfusion hSame
                  exact absurd (of_decide_eq_true hSame).1 (of_decide_eq_true hSwapOpp)
                else
                  have hAll := (list_all_eq_true_iff _ _).mp ((Bool.and_eq_true _ _).mp hl0).2 (lineA l) (mem_finRange24 _)
                  have hDisj := line_geom_facts.2.2.2.1 l0 l (Ne.symm hll)
                  have hE : swapLineSlotsDock9 l (c.lookup g₁) (lineA l) = .empty := by
                    rcases of_decide_eq_true hAll with h1 | h2 | h3
                    · exact absurd h1.symm hDisj.1
                    · exact absurd h2.symm hDisj.2.2.1
                    · exact h3
                  unfold isOppSignLine9 at hSwapOpp; rw [hE] at hSwapOpp; exact Bool.noConfusion hSwapOpp
        rw [hPermNoPair]; simp only [ite_bool_false]
    else
      have hLkK : (lineBounceKPerm9 g₁ l c).lookup g₂ = c.lookup g₂ := by
        unfold lineBounceKPerm9; cases isOppSignLine9 (c.lookup g₁) l with
        | false => rfl | true => rw [ite_bool_true]; unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_right (Ne.symm hg)]
      have hLkP : ∀ m, (moveSolePairConfig9 g₂ m c).lookup g₁ = c.lookup g₁ := fun m => by unfold moveSolePairConfig9; rw [lookup_setDock9, ite_eq_right hg]
      have hSw : ∀ m, moveSolePairConfig9 g₂ m (lineBounceKPerm9 g₁ l c) = lineBounceKPerm9 g₁ l (moveSolePairConfig9 g₂ m c) := by
        intro m; unfold lineBounceKPerm9; rw [hLkP m]; cases isOppSignLine9 (c.lookup g₁) l with
        | false => rfl | true => simp only [ite_true]; unfold moveSolePairConfig9 swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_right (Ne.symm hg), lookup_setDock9, ite_eq_right hg]; exact setDock9_setDock9_comm c g₁ g₂ _ _ hg
      rw [hLkK]; cases isSoleIdentPairDock9 (c.lookup g₂) with
      | false => simp only [ite_bool_false]
      | true =>
        simp only [ite_true]
        generalize hpK : (if isOppSignLine9 (c.lookup g₁) l = true then NinthLoc6.neg NinthLoc6.one else NinthLoc6.one) = pK
        have hSum : sumFin12 (fun m => NinthLoc6.mul (if isOppSignLine9 ((moveSolePairConfig9 g₂ m c).lookup g₁) l = true then NinthLoc6.neg NinthLoc6.one else NinthLoc6.one)
              (ψ (lineBounceKPerm9 g₁ l (moveSolePairConfig9 g₂ m c)))) =
            NinthLoc6.mul pK (sumFin12 (fun m => ψ (moveSolePairConfig9 g₂ m (lineBounceKPerm9 g₁ l c)))) := by
          rw [← nloc_sumFin12_mul_left]; exact sumFin12_congr _ _ fun m => by rw [hLkP m, hpK, hSw m]
        rw [hSum]; change pK * (_ + NinthLoc6.pairHop * _) = pK * _ + NinthLoc6.pairHop * (pK * _); ring
  have hSiteMeetSole : ∀ g ψ c, isSoleIdentPairDock9 (c.lookup g) = true → (siteMeet9Unit g).op ψ c = NinthLoc6.mul NinthLoc6.omega (ψ c) := by
    intro g ψ c hPair; unfold isSoleIdentPairDock9 at hPair
    cases hf : findSolePairLine9 (c.lookup g) with
    | none => rw [hf] at hPair; exact Bool.noConfusion hPair
    | some l0 =>
      have hl0 := (find?_eq_some_iff _ _ _ hf).2
      have hEqL0 : isSameSignEqRoleLine9 (c.lookup g) l0 = true := ((Bool.and_eq_true _ _).mp hl0).1
      have hDiffFalse : ∀ l : Fin 12, isSameSignDiffRoleLine9 (c.lookup g) l = false := fun l => by
        if hll : l = l0 then
          subst hll; unfold isSameSignEqRoleLine9 at hEqL0; unfold isSameSignDiffRoleLine9
          cases hA : c.lookup g (lineA l) <;> cases hB : c.lookup g (lineB l) <;> rw [hA, hB] at hEqL0
          exact decide_eq_false (fun ⟨_, hne⟩ => hne (of_decide_eq_true hEqL0).2)
        else
          have hAll := (list_all_eq_true_iff _ _).mp ((Bool.and_eq_true _ _).mp hl0).2 (lineA l) (mem_finRange24 _)
          have hDisj := line_geom_facts.2.2.2.1 l0 l (Ne.symm hll)
          have hE : c.lookup g (lineA l) = .empty := by rcases of_decide_eq_true hAll with h1 | h2 | h3; exact absurd h1.symm hDisj.1; exact absurd h2.symm hDisj.2.2.1; exact h3
          unfold isSameSignDiffRoleLine9; rw [hE]
      have hEqOth : ∀ l : Fin 12, l ≠ l0 → isSameSignEqRoleLine9 (c.lookup g) l = false := fun l hne => by
        have hAll := (list_all_eq_true_iff _ _).mp ((Bool.and_eq_true _ _).mp hl0).2 (lineA l) (mem_finRange24 _)
        have hDisj := line_geom_facts.2.2.2.1 l0 l hne.symm
        have hE : c.lookup g (lineA l) = .empty := by rcases of_decide_eq_true hAll with h1 | h2 | h3; exact absurd h1.symm hDisj.1; exact absurd h2.symm hDisj.2.2.1; exact h3
        unfold isSameSignEqRoleLine9; rw [hE]
      have hEval : ∀ ls, IsNodup ls → (composeLines9 (lineMeet9Unit g) ls).op ψ c = if memBool l0 ls then NinthLoc6.mul NinthLoc6.omega (ψ c) else ψ c := by
        intro ls hnd; induction hnd with
        | nil => rfl
        | @cons l rest hnot _ ih =>
          simp only [composeLines9, FockUnitary.comp]; rw [lineMeet9Unit_op, hDiffFalse l, ite_bool_false]
          if hll : l = l0 then
            subst hll; have hNotMem : memBool l rest ≠ true := fun hm => hnot ((memBool_eq_true_iff l rest).mp hm)
            simp only [memBool, ite_true, hEqL0, ih, ite_eq_right hNotMem]
          else
            have hMem : memBool l0 (l :: rest) = memBool l0 rest := by simp only [memBool, ite_eq_right hll]
            rw [hEqOth l hll, ite_bool_false, NinthLoc6.one_mul, ih, hMem]
      unfold siteMeet9Unit; rw [hEval (List.finRange 12) finRange12_nodup, (memBool_eq_true_iff l0 _).mpr (mem_finRange12 l0), ite_bool_true]
  have hPM : ∀ (g₁ g₂ : Mat5) (ψ : FockVec NinthLoc6 HoneycombConfig9),
      (siteMPair9Unit g₁).op ((siteMeet9Unit g₂).op ψ) = (siteMeet9Unit g₂).op ((siteMPair9Unit g₁).op ψ) := by
    intro g₁ g₂ ψ
    if hg : g₁ = g₂ then
      subst hg; funext c
      cases hPair : isSoleIdentPairDock9 (c.lookup g₁) with
      | true =>
        rw [hSiteMeetSole g₁ ((siteMPair9Unit g₁).op ψ) c hPair, siteMPair9Unit_op, siteMPair9Unit_op, hPair, ite_bool_true, ite_bool_true, hSiteMeetSole g₁ ψ c hPair]
        have hSum : sumFin12 (fun m => (siteMeet9Unit g₁).op ψ (moveSolePairConfig9 g₁ m c)) =
            NinthLoc6.mul NinthLoc6.omega (sumFin12 (fun m => ψ (moveSolePairConfig9 g₁ m c))) := by
          rw [← nloc_sumFin12_mul_left]; refine sumFin12_congr _ _ fun m => hSiteMeetSole g₁ ψ _ ?_
          unfold moveSolePairConfig9; rw [lookup_setDock9, ite_eq_left rfl]; exact (moveSolePairDock9_spec (c.lookup g₁) hPair).1 m
        rw [hSum]; change NinthLoc6.omega * _ + NinthLoc6.pairHop * (NinthLoc6.omega * _) = NinthLoc6.omega * (_ + NinthLoc6.pairHop * _); ring
      | false =>
        have hNoPairSw : ∀ l c', isSoleIdentPairDock9 (c'.lookup g₁) = false → isSoleIdentPairDock9 ((swapLineRolesConfig9 g₁ l c').lookup g₁) = false := by
          intro l c' hF; unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_left rfl]
          cases hSw : isSoleIdentPairDock9 (swapLineRolesDock9 l (c'.lookup g₁)) with
          | false => rfl
          | true =>
            have hId : swapLineRolesDock9 l (c'.lookup g₁) = c'.lookup g₁ := by
              unfold isSoleIdentPairDock9 at hSw
              cases hf : findSolePairLine9 (swapLineRolesDock9 l (c'.lookup g₁)) with
              | none => rw [hf] at hSw; exact Bool.noConfusion hSw
              | some l0 =>
                have hl0 := (find?_eq_some_iff _ _ _ hf).2; unfold swapLineRolesDock9
                cases hA : c'.lookup g₁ (lineA l) with
                | empty => rfl
                | occ sA rA =>
                  cases hB : c'.lookup g₁ (lineB l) with
                  | empty => rfl
                  | occ sB rB =>
                    if hll : l = l0 then
                      subst hll; have hSame := ((Bool.and_eq_true _ _).mp hl0).1
                      unfold isSameSignEqRoleLine9 swapLineRolesDock9 at hSame
                      have hne := (line_geom_facts.1 l).2.2; rw [hA, hB] at hSame; simp only [ite_true, ite_eq_right hne.symm] at hSame
                      have ⟨_, hrEq⟩ := of_decide_eq_true hSame
                      funext s; dsimp only; split_ifs with hsA hsB
                      · subst hsA; rw [hA, hrEq]
                      · subst hsB; rw [hB, hrEq]
                      · rfl
                    else
                      have hAll := (list_all_eq_true_iff _ _).mp ((Bool.and_eq_true _ _).mp hl0).2 (lineA l) (mem_finRange24 _)
                      have hDisj := line_geom_facts.2.2.2.1 l0 l (Ne.symm hll)
                      have hE : swapLineRolesDock9 l (c'.lookup g₁) (lineA l) = .empty := by
                        rcases of_decide_eq_true hAll with h1 | h2 | h3; exact absurd h1.symm hDisj.1; exact absurd h2.symm hDisj.2.2.1; exact h3
                      unfold swapLineRolesDock9 at hE; rw [hA, hB] at hE; dsimp only at hE; rw [ite_eq_left rfl] at hE; exact SlotState9.noConfusion hE
            rw [hId, hF] at hSw; exact Bool.noConfusion hSw
        rw [siteMPair9Unit_op, hPair, ite_bool_false]
        have hLine : ∀ (ls : List (Fin 12)) (c' : HoneycombConfig9), isSoleIdentPairDock9 (c'.lookup g₁) = false →
            (composeLines9 (lineMeet9Unit g₁) ls).op ψ c' = (composeLines9 (lineMeet9Unit g₁) ls).op ((siteMPair9Unit g₁).op ψ) c' := by
          intro ls; induction ls with
          | nil => intro c' hc'; change ψ c' = (siteMPair9Unit g₁).op ψ c'; rw [siteMPair9Unit_op, hc', ite_bool_false]
          | cons l rest ih =>
            intro c' hc'; simp only [composeLines9, FockUnitary.comp]; rw [lineMeet9Unit_op, lineMeet9Unit_op]; apply congrArg (NinthLoc6.mul _)
            cases isSameSignDiffRoleLine9 (c'.lookup g₁) l with
            | false => rw [ite_bool_false, ite_bool_false]; exact ih c' hc'
            | true => rw [ite_bool_true, ite_bool_true, ih c' hc', ih (swapLineRolesConfig9 g₁ l c') (hNoPairSw l c' hc')]
        exact hLine (List.finRange 12) c hPair
    else
      have hLine : ∀ (l : Fin 12) (φ : FockVec NinthLoc6 HoneycombConfig9),
          (siteMPair9Unit g₁).op ((lineMeet9Unit g₂ l).op φ) = (lineMeet9Unit g₂ l).op ((siteMPair9Unit g₁).op φ) := by
        intro l φ; funext c; simp only [siteMPair9Unit_op, lineMeet9Unit_op]
        have hLkM : (swapLineRolesConfig9 g₂ l c).lookup g₁ = c.lookup g₁ := by unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_right hg]
        have hLkP : ∀ m, (moveSolePairConfig9 g₁ m c).lookup g₂ = c.lookup g₂ := fun m => by unfold moveSolePairConfig9; rw [lookup_setDock9, ite_eq_right (Ne.symm hg)]
        have hSw : ∀ m, swapLineRolesConfig9 g₂ l (moveSolePairConfig9 g₁ m c) = moveSolePairConfig9 g₁ m (swapLineRolesConfig9 g₂ l c) := by
          intro m; unfold swapLineRolesConfig9 moveSolePairConfig9; rw [lookup_setDock9, ite_eq_right (Ne.symm hg), lookup_setDock9, ite_eq_right hg]; exact setDock9_setDock9_comm c g₁ g₂ _ _ hg
        rw [hLkM]; cases isSoleIdentPairDock9 (c.lookup g₁) with
        | false => simp only [ite_bool_false]
        | true =>
          simp only [ite_true]
          generalize hpM : (if isSameSignEqRoleLine9 (c.lookup g₂) l = true then NinthLoc6.omega else NinthLoc6.one) = pM
          cases hDiff : isSameSignDiffRoleLine9 (c.lookup g₂) l with
          | false =>
            simp only [ite_bool_false]
            have hSum : sumFin12 (fun m => NinthLoc6.mul (if isSameSignEqRoleLine9 ((moveSolePairConfig9 g₁ m c).lookup g₂) l = true then NinthLoc6.omega else NinthLoc6.one)
                  (if isSameSignDiffRoleLine9 ((moveSolePairConfig9 g₁ m c).lookup g₂) l = true then
                    NinthLoc6.add (NinthLoc6.mul NinthLoc6.meetKeep (φ (moveSolePairConfig9 g₁ m c))) (NinthLoc6.mul NinthLoc6.meetSwap (φ (swapLineRolesConfig9 g₂ l (moveSolePairConfig9 g₁ m c))))
                  else φ (moveSolePairConfig9 g₁ m c))) = NinthLoc6.mul pM (sumFin12 (fun m => φ (moveSolePairConfig9 g₁ m c))) := by
              rw [← nloc_sumFin12_mul_left]; exact sumFin12_congr _ _ fun m => by rw [hLkP m, hpM, hDiff, ite_bool_false]
            rw [hSum]; change pM * _ + NinthLoc6.pairHop * (pM * _) = pM * (_ + NinthLoc6.pairHop * _); ring
          | true =>
            simp only [ite_true]
            have hSum1 : sumFin12 (fun m => NinthLoc6.mul (if isSameSignEqRoleLine9 ((moveSolePairConfig9 g₁ m c).lookup g₂) l = true then NinthLoc6.omega else NinthLoc6.one)
                  (if isSameSignDiffRoleLine9 ((moveSolePairConfig9 g₁ m c).lookup g₂) l = true then
                    NinthLoc6.add (NinthLoc6.mul NinthLoc6.meetKeep (φ (moveSolePairConfig9 g₁ m c))) (NinthLoc6.mul NinthLoc6.meetSwap (φ (swapLineRolesConfig9 g₂ l (moveSolePairConfig9 g₁ m c))))
                  else φ (moveSolePairConfig9 g₁ m c))) =
              NinthLoc6.mul pM (NinthLoc6.add
                (NinthLoc6.mul NinthLoc6.meetKeep (sumFin12 (fun m => φ (moveSolePairConfig9 g₁ m c))))
                (NinthLoc6.mul NinthLoc6.meetSwap (sumFin12 (fun m => φ (moveSolePairConfig9 g₁ m (swapLineRolesConfig9 g₂ l c)))))) := by
              rw [sumFin12_congr _ (fun m => NinthLoc6.mul pM (NinthLoc6.add (NinthLoc6.mul NinthLoc6.meetKeep (φ (moveSolePairConfig9 g₁ m c))) (NinthLoc6.mul NinthLoc6.meetSwap (φ (moveSolePairConfig9 g₁ m (swapLineRolesConfig9 g₂ l c))))))
                    (fun m => by rw [hLkP m, hpM, hDiff, ite_bool_true, hSw m]),
                  nloc_sumFin12_mul_left, nloc_sumFin12_add, nloc_sumFin12_mul_left, nloc_sumFin12_mul_left]
            rw [hSum1]
            change pM * (NinthLoc6.meetKeep * _ + NinthLoc6.meetSwap * _) + NinthLoc6.pairHop * (pM * (NinthLoc6.meetKeep * _ + NinthLoc6.meetSwap * _)) =
              pM * (NinthLoc6.meetKeep * (_ + NinthLoc6.pairHop * _) + NinthLoc6.meetSwap * (_ + NinthLoc6.pairHop * _)); ring
      have hComp : ∀ ls φ, (siteMPair9Unit g₁).op ((composeLines9 (lineMeet9Unit g₂) ls).op φ) = (composeLines9 (lineMeet9Unit g₂) ls).op ((siteMPair9Unit g₁).op φ) := by
        intro ls; induction ls with | nil => intro _; rfl | cons l r ih => intro φ; simp only [composeLines9, FockUnitary.comp]; rw [hLine l, ih]
      exact hComp (List.finRange 12) ψ
  have hKSelf : ∀ ψ, fockBounceK9Unit.dag ψ = fockBounceK9 ψ := by
    intro ψ
    have hSite : ∀ g φ, (siteBounceK9Unit g).dag φ = (siteBounceK9Unit g).op φ := fun g => by
      have hAux : ∀ ls χ, (composeLines9 (lineBounceK9Unit g) ls).dag χ = (composeLines9 (lineBounceK9Unit g) ls).op χ := by
        intro ls; induction ls with
        | nil => intro _; rfl
        | cons l r ih =>
          intro χ; simp only [composeLines9, FockUnitary.comp]; rw [ih, lineBounceK9_self_adj]
          have hMove : ∀ rs φ, (composeLines9 (lineBounceK9Unit g) rs).op ((lineBounceK9Unit g l).op φ) = (lineBounceK9Unit g l).op ((composeLines9 (lineBounceK9Unit g) rs).op φ) := by
            intro rs; induction rs with | nil => intro _; rfl | cons a ar iha => intro φ; simp only [composeLines9, FockUnitary.comp]; rw [iha, lineBounceK9_comm_same_site g a l]
          exact hMove r χ
      exact hAux (List.finRange 12)
    funext c; change applySitesDag9 bounceK9Family c.activeDocks ψ c = applySites9 bounceK9Family c.activeDocks ψ c
    have hEq : ∀ gs φ, IsNodup gs → applySitesDag9 bounceK9Family gs φ = applySites9 bounceK9Family gs φ := by
      intro gs φ hnd; induction hnd generalizing φ with
      | nil => rfl
      | @cons g r hnot _ ih =>
        simp only [applySitesDag9, applySites9]; rw [ih]; change applySites9 bounceK9Family r ((siteBounceK9Unit g).dag φ) = _; rw [hSite g]
        have hPush : ∀ rs χ, (∀ a, a ∈ rs → a ≠ g) → applySites9 bounceK9Family rs ((bounceK9Family.unit g).op χ) = (bounceK9Family.unit g).op (applySites9 bounceK9Family rs χ) := by
          intro rs; induction rs with
          | nil => intro _ _; rfl
          | cons a ar iha => intro χ hne; simp only [applySites9]; rw [iha χ (fun x hx => hne x (List.Mem.tail a hx)), bounceK9Family.comm_sites a g _ (hne a (List.Mem.head ar))]
        exact hPush r φ (fun a ha heq => hnot (heq ▸ ha))
    rw [hEq c.activeDocks ψ (activeDocks9_nodup c)]
  refine ⟨fun ψ => globalOp9_comm_of_site_comm bounceK9Family mpair9Family (fun g₁ g₂ φ => by
            have hC : ∀ ls χ, (composeLines9 (lineBounceK9Unit g₁) ls).op ((siteMPair9Unit g₂).op χ) = (siteMPair9Unit g₂).op ((composeLines9 (lineBounceK9Unit g₁) ls).op χ) := by
              intro ls; induction ls with | nil => intro _; rfl | cons l r ih => intro χ; simp only [composeLines9, FockUnitary.comp]; rw [ih, hKP g₁ g₂ l]
            exact hC (List.finRange 12) φ) ψ,
          fun ψ => globalOp9_comm_of_site_comm bounceK9Family meet9Family (fun g₁ g₂ φ =>
            composeLines9_comm (lineBounceK9Unit g₁) (lineMeet9Unit g₂) (hKM g₁ g₂) (List.finRange 12) (List.finRange 12) φ) ψ,
          fun ψ => globalOp9_comm_of_site_comm mpair9Family meet9Family hPM ψ,
          hKSelf⟩

private theorem globalOp9_fixes_v1Ket (F : LocalSiteFamily9) :
    globalOp9 F (ket (R := NinthLoc6) v1Config9) = ket (R := NinthLoc6) v1Config9 := by
  funext c; unfold globalOp9
  if hc : c = v1Config9 then rw [hc]; rfl
  else
    have hVan : ∀ c' : HoneycombConfig9, c'.activeDocks = c.activeDocks → ket (R := NinthLoc6) v1Config9 c' = zeroVec c' := by
      intro c' hc'
      have hne' : c' ≠ v1Config9 := fun h0 => hc <| by
        subst h0; apply honeycombConfig9_ext; intro g; by_contra h
        have hm : g ∈ c.activeDocks := (mem_activeDocks9_iff c g).mpr h
        rw [← hc'] at hm; cases hm
      unfold ket zeroVec; rw [ite_eq_right hne']
    rw [applySites9_local_eq F c.activeDocks _ zeroVec c hVan, applySites9_zero]
    unfold ket zeroVec; rw [ite_eq_right hc]

/-- Headline Theorem 2 (9-Role Beat Exact Unitarity `∀ t : Nat`, Scale-2 Commutation, `|V_1⟩` Stationarity,
    & `M_meet9` `9 + 36` Role-Pair Census):
    1. Exact Scale-2 pairwise commutation `[K9, M_pair9] = [K9, M_meet9] = [M_pair9, M_meet9] = 0`.
    2. Exact all-time `FockUnitary` preservation (`∀ t : Nat`) of `fockBeat9` over `ℤ[ζ_9][1/6]`.
    3. Exact all-time `|V_1⟩` vacuum stationarity `fockBeat9^t |V_1⟩ = |V_1⟩` with unit norm.
    4. Exact `M_meet9` role-pair census over `Fin 9`: `9` same-role pairs (`r₁ = r₂`, phase `ω`)
       and `36` unordered distinct-role pairs (`r₁ < r₂`, `72` ordered pairs, `2 × 2` Eisenstein unitary). -/
theorem thm_fock9_beat_unitary_all_time (χ : ChiralInvariant9) :
    (∀ ψ, fockBounceK9 (fockMPair9 ψ) = fockMPair9 (fockBounceK9 ψ)) ∧
    (∀ ψ, fockBounceK9 (fockMeet9 ψ) = fockMeet9 (fockBounceK9 ψ)) ∧
    (∀ ψ, fockMPair9 (fockMeet9 ψ) = fockMeet9 (fockMPair9 ψ)) ∧
    (∀ t : Nat,
      (∀ ψ, iter (fockBeat9Dag χ) t (iter (fockBeat9 χ) t ψ) = ψ) ∧
      (∀ ψ, iter (fockBeat9 χ) t (iter (fockBeat9Dag χ) t ψ) = ψ) ∧
      (∀ ψ s, SuppIn s ψ → ∃ s', SuppIn s' (iter (fockBeat9 χ) t ψ)) ∧
      (∀ ψ φ s s',
        SuppIn s ψ → SuppIn s φ → SuppIn s' (iter (fockBeat9 χ) t ψ) → SuppIn s' (iter (fockBeat9 χ) t φ) →
        innerOn s' (iter (fockBeat9 χ) t ψ) (iter (fockBeat9 χ) t φ) = innerOn s ψ φ ∧
        normSqOn s' (iter (fockBeat9 χ) t ψ) = normSqOn s ψ)) ∧
    (∀ t : Nat,
      iter (fockBeat9 χ) t (ket (R := NinthLoc6) v1Config9) = ket (R := NinthLoc6) v1Config9 ∧
      normSqOn [v1Config9] (iter (fockBeat9 χ) t (ket (R := NinthLoc6) v1Config9)) = NinthLoc6.one) ∧
    (((List.finRange 9).flatMap (fun r1 => (List.finRange 9).filter (fun r2 => r1 = r2))).length = 9 ∧
     ((List.finRange 9).flatMap (fun r1 => (List.finRange 9).filter (fun r2 => r1.val < r2.val))).length = 36 ∧
     ((List.finRange 9).flatMap (fun r1 => (List.finRange 9).filter (fun r2 => r1 ≠ r2))).length = 72) := by
  have hS : fockStream9 (ket (R := NinthLoc6) v1Config9) = ket (R := NinthLoc6) v1Config9 := by
    funext c; change ket (R := NinthLoc6) v1Config9 (streamConfigInv9 c) = ket (R := NinthLoc6) v1Config9 c
    unfold ket
    if hc : c = v1Config9 then
      have hInvV1 : streamConfigInv9 v1Config9 = v1Config9 := by
        have h := (config9_symmetries v1Config9).1; rw [(config9_symmetries v1Config9).2.2.2.2.2.2.2.2.2] at h; exact h
      rw [hc, hInvV1, ite_eq_left rfl]
    else
      have hne : streamConfigInv9 c ≠ v1Config9 := fun h0 => hc <| by
        have := congrArg streamConfig9 h0
        rw [(config9_symmetries c).2.1, (config9_symmetries v1Config9).2.2.2.2.2.2.2.2.2] at this; exact this
      rw [ite_eq_right hne, ite_eq_right hc]
  have hOne : fockBeat9 χ (ket (R := NinthLoc6) v1Config9) = ket (R := NinthLoc6) v1Config9 := by
    change fockStream9 (globalOp9 (phiOdd9Family χ) (globalOp9 halfCoin9Family (globalOp9 meet9Family
      (globalOp9 mpair9Family (globalOp9 bounceK9Family (globalOp9 halfCoin9Family
        (globalOp9 (phiOdd9Family χ) (ket (R := NinthLoc6) v1Config9)))))))) = _
    simp only [globalOp9_fixes_v1Ket, hS]
  have hIter : ∀ t : Nat, iter (fockBeat9 χ) t (ket (R := NinthLoc6) v1Config9) = ket (R := NinthLoc6) v1Config9 := by
    intro t; induction t with | zero => rfl | succ k ih => simp only [iter, ih, hOne]
  refine ⟨scale2_comm9.1, scale2_comm9.2.1, scale2_comm9.2.2.1,
          thm_fock_unitary_iter_all_time (fockBeat9Unit χ),
          fun t => ⟨hIter t, ?_⟩,
          by decide⟩
  rw [hIter t]; unfold normSqOn innerOn sumList ket; dsimp only; rw [ite_eq_left rfl]
  change star (1 : NinthLoc6) * 1 + 0 = 1; rw [star_one]; ring

/-! ## Section 5: Exact All-Time Conservation (`Q`, `18` Species Counts, `ℤ_2^{216}` Line Parities, `ℤ^{216}`) -/

/-- Exact sector predicate: `ψ` vanishes on every configuration where observable `obs c ≠ val`. -/
def InObsSector9 {β : Type} (obs : HoneycombConfig9 → β) (val : β)
    (ψ : FockVec NinthLoc6 HoneycombConfig9) : Prop :=
  ∀ c : HoneycombConfig9, obs c ≠ val → ψ c = NinthLoc6.zero

private theorem globalOp9_preserves_obs {β : Type} (F : LocalSiteFamily9)
    (obs : HoneycombConfig9 → β) (val : β)
    (hSite : ∀ g ψ, InObsSector9 obs val ψ → InObsSector9 obs val ((F.unit g).op ψ))
    (ψ : FockVec NinthLoc6 HoneycombConfig9) (hψ : InObsSector9 obs val ψ) :
    InObsSector9 obs val (globalOp9 F ψ) := by
  have hList : ∀ gs φ, InObsSector9 obs val φ → InObsSector9 obs val (applySites9 F gs φ) := by
    intro gs; induction gs with
    | nil => intro _ h; exact h
    | cons g r ih => intro φ h; simp only [applySites9]; exact hSite g _ (ih φ h)
  exact fun c hc => hList c.activeDocks ψ hψ c hc

private theorem beat9_preserves_obs_of_moves {β : Type} (χ : ChiralInvariant9)
    (obs : HoneycombConfig9 → β) (val : β)
    (hSlots : ∀ g l c, obs (swapLineSlotsConfig9 g l c) = obs c)
    (hRoles : ∀ g l c, isSameSignDiffRoleLine9 (c.lookup g) l = true → obs (swapLineRolesConfig9 g l c) = obs c)
    (hPair : ∀ g m c, isSoleIdentPairDock9 (c.lookup g) = true → obs (moveSolePairConfig9 g m c) = obs c)
    (hStream : ∀ c, obs (streamConfig9 c) = obs c)
    (ψ : FockVec NinthLoc6 HoneycombConfig9) (hψ : InObsSector9 obs val ψ) :
    ∀ t : Nat, InObsSector9 obs val (iter (fockBeat9 χ) t ψ) := by
  have hPhi : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockPhiOdd9 χ φ) :=
    globalOp9_preserves_obs (phiOdd9Family χ) obs val (fun g φ hφ c hc => by
      change (sitePhiOdd9Unit χ g).op φ c = NinthLoc6.zero; rw [sitePhiOdd9Unit_op, hφ c hc, NinthLoc6.mul_zero])
  have hK : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockBounceK9 φ) :=
    globalOp9_preserves_obs bounceK9Family obs val (fun g φ hφ => by
      have hLs : ∀ ls χ', InObsSector9 obs val χ' → InObsSector9 obs val ((composeLines9 (lineBounceK9Unit g) ls).op χ') := by
        intro ls; induction ls with
        | nil => intro _ h; exact h
        | cons l r ih =>
          intro χ' h c hc; simp only [composeLines9, FockUnitary.comp]; rw [lineBounceK9Unit_op]
          have hO : obs (lineBounceKPerm9 g l c) = obs c := by
            unfold lineBounceKPerm9; cases isOppSignLine9 (c.lookup g) l with | false => rfl | true => exact hSlots g l c
          rw [ih χ' h (lineBounceKPerm9 g l c) (hO.symm ▸ hc), NinthLoc6.mul_zero]
      exact hLs (List.finRange 12) φ hφ)
  have hD : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockHalfCoin9 φ) :=
    globalOp9_preserves_obs halfCoin9Family obs val (fun g φ hφ => by
      have hLs : ∀ ls χ', InObsSector9 obs val χ' → InObsSector9 obs val ((composeLines9 (lineHalfCoin9Unit g) ls).op χ') := by
        intro ls; induction ls with
        | nil => intro _ h; exact h
        | cons l r ih =>
          intro χ' h c hc; simp only [composeLines9, FockUnitary.comp]; rw [lineHalfCoin9Unit_op]
          cases isLoneLine9 (c.lookup g) l with
          | false => rw [ite_bool_false, ih χ' h c hc, NinthLoc6.mul_zero]
          | true => rw [ite_bool_true, ih χ' h c hc, ih χ' h _ ((hSlots g l c).symm ▸ hc), NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.add_zero, NinthLoc6.mul_zero]
      exact hLs (List.finRange 12) φ hφ)
  have hM : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockMeet9 φ) :=
    globalOp9_preserves_obs meet9Family obs val (fun g φ hφ => by
      have hLs : ∀ ls χ', InObsSector9 obs val χ' → InObsSector9 obs val ((composeLines9 (lineMeet9Unit g) ls).op χ') := by
        intro ls; induction ls with
        | nil => intro _ h; exact h
        | cons l r ih =>
          intro χ' h c hc; simp only [composeLines9, FockUnitary.comp]; rw [lineMeet9Unit_op]
          cases hd : isSameSignDiffRoleLine9 (c.lookup g) l with
          | false => rw [ite_bool_false, ih χ' h c hc, NinthLoc6.mul_zero]
          | true => rw [ite_bool_true, ih χ' h c hc, ih χ' h _ ((hRoles g l c hd).symm ▸ hc), NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.add_zero, NinthLoc6.mul_zero]
      exact hLs (List.finRange 12) φ hφ)
  have hP : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockMPair9 φ) :=
    globalOp9_preserves_obs mpair9Family obs val (fun g φ hφ c hc => by
      change (siteMPair9Unit g).op φ c = NinthLoc6.zero; rw [siteMPair9Unit_op]
      cases ha : isSoleIdentPairDock9 (c.lookup g) with
      | false => rw [ite_bool_false]; exact hφ c hc
      | true =>
        rw [ite_bool_true, hφ c hc, NinthLoc6.zero_add]
        have hS0 : sumFin12 (fun m => φ (moveSolePairConfig9 g m c)) = NinthLoc6.zero :=
          sumList_zero_of_all_zero _ _ fun m _ => hφ _ ((hPair g m c ha).symm ▸ hc)
        rw [hS0, NinthLoc6.mul_zero])
  have hS : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockStream9 φ) := fun φ hφ c hc => by
    change φ (streamConfigInv9 c) = NinthLoc6.zero
    have hO : obs (streamConfigInv9 c) = obs c := by
      have h := hStream (streamConfigInv9 c); rw [(config9_symmetries c).2.1] at h; exact h.symm
    exact hφ (streamConfigInv9 c) (hO.symm ▸ hc)
  have hStep : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockBeat9 χ φ) := fun φ hφ =>
    hS _ (hPhi _ (hD _ (hM _ (hP _ (hK _ (hD _ (hPhi _ hφ)))))))
  intro t; induction t with | zero => exact hψ | succ _ ih => exact hStep _ ih

private theorem beatNoMPair9_preserves_obs_of_moves {β : Type} (χ : ChiralInvariant9)
    (obs : HoneycombConfig9 → β) (val : β)
    (hSlots : ∀ g l c, obs (swapLineSlotsConfig9 g l c) = obs c)
    (hRoles : ∀ g l c, isSameSignDiffRoleLine9 (c.lookup g) l = true → obs (swapLineRolesConfig9 g l c) = obs c)
    (hStream : ∀ c, obs (streamConfig9 c) = obs c)
    (ψ : FockVec NinthLoc6 HoneycombConfig9) (hψ : InObsSector9 obs val ψ) :
    ∀ t : Nat, InObsSector9 obs val (iter (fockBeatNoMPair9 χ) t ψ) := by
  have hPhi : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockPhiOdd9 χ φ) :=
    globalOp9_preserves_obs (phiOdd9Family χ) obs val (fun g φ hφ c hc => by
      change (sitePhiOdd9Unit χ g).op φ c = NinthLoc6.zero; rw [sitePhiOdd9Unit_op, hφ c hc, NinthLoc6.mul_zero])
  have hK : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockBounceK9 φ) :=
    globalOp9_preserves_obs bounceK9Family obs val (fun g φ hφ => by
      have hLs : ∀ ls χ', InObsSector9 obs val χ' → InObsSector9 obs val ((composeLines9 (lineBounceK9Unit g) ls).op χ') := by
        intro ls; induction ls with
        | nil => intro _ h; exact h
        | cons l r ih =>
          intro χ' h c hc; simp only [composeLines9, FockUnitary.comp]; rw [lineBounceK9Unit_op]
          have hO : obs (lineBounceKPerm9 g l c) = obs c := by
            unfold lineBounceKPerm9; cases isOppSignLine9 (c.lookup g) l with | false => rfl | true => exact hSlots g l c
          rw [ih χ' h (lineBounceKPerm9 g l c) (hO.symm ▸ hc), NinthLoc6.mul_zero]
      exact hLs (List.finRange 12) φ hφ)
  have hD : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockHalfCoin9 φ) :=
    globalOp9_preserves_obs halfCoin9Family obs val (fun g φ hφ => by
      have hLs : ∀ ls χ', InObsSector9 obs val χ' → InObsSector9 obs val ((composeLines9 (lineHalfCoin9Unit g) ls).op χ') := by
        intro ls; induction ls with
        | nil => intro _ h; exact h
        | cons l r ih =>
          intro χ' h c hc; simp only [composeLines9, FockUnitary.comp]; rw [lineHalfCoin9Unit_op]
          cases isLoneLine9 (c.lookup g) l with
          | false => rw [ite_bool_false, ih χ' h c hc, NinthLoc6.mul_zero]
          | true => rw [ite_bool_true, ih χ' h c hc, ih χ' h _ ((hSlots g l c).symm ▸ hc), NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.add_zero, NinthLoc6.mul_zero]
      exact hLs (List.finRange 12) φ hφ)
  have hM : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockMeet9 φ) :=
    globalOp9_preserves_obs meet9Family obs val (fun g φ hφ => by
      have hLs : ∀ ls χ', InObsSector9 obs val χ' → InObsSector9 obs val ((composeLines9 (lineMeet9Unit g) ls).op χ') := by
        intro ls; induction ls with
        | nil => intro _ h; exact h
        | cons l r ih =>
          intro χ' h c hc; simp only [composeLines9, FockUnitary.comp]; rw [lineMeet9Unit_op]
          cases hd : isSameSignDiffRoleLine9 (c.lookup g) l with
          | false => rw [ite_bool_false, ih χ' h c hc, NinthLoc6.mul_zero]
          | true => rw [ite_bool_true, ih χ' h c hc, ih χ' h _ ((hRoles g l c hd).symm ▸ hc), NinthLoc6.mul_zero, NinthLoc6.mul_zero, NinthLoc6.add_zero, NinthLoc6.mul_zero]
      exact hLs (List.finRange 12) φ hφ)
  have hS : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockStream9 φ) := fun φ hφ c hc => by
    change φ (streamConfigInv9 c) = NinthLoc6.zero
    have hO : obs (streamConfigInv9 c) = obs c := by
      have h := hStream (streamConfigInv9 c); rw [(config9_symmetries c).2.1] at h; exact h.symm
    exact hφ (streamConfigInv9 c) (hO.symm ▸ hc)
  have hStep : ∀ φ, InObsSector9 obs val φ → InObsSector9 obs val (fockBeatNoMPair9 χ φ) := fun φ hφ =>
    hS _ (hPhi _ (hD _ (hM _ (hK _ (hD _ (hPhi _ hφ))))))
  intro t; induction t with | zero => exact hψ | succ _ ih => exact hStep _ ih

/-- Headline Theorem 3 (Exact All-Time Conservation of Charge `Q`, All `18` `(sign, role)` Species Counts,
    All `216` `ℤ_2^{216}` Line-Species Parities under Full `fockBeat9`, and All `216` Integer Line-Species
    Counts when `M_pair9` Is Inactive):
    1. Total charge `Q` (`totalCharge9`) is conserved `∀ t : Nat` under the full 8-layer beat `fockBeat9`.
    2. All `2 × 9 = 18` per-(sign, role) occupation counts (`speciesCount9 s r`) are conserved `∀ t : Nat`
       under the full 8-layer beat `fockBeat9`.
    3. All `12 × 2 × 9 = 216` `ℤ_2^{216}` line-species parities (`lineSpeciesParity9 l s r`) are conserved
       `∀ t : Nat` EVEN WITH `M_pair9` ACTIVE (because `M_pair9` transports identical pairs `±2 ≡ 0 mod 2`!).
    4. All `216` integer line-species counts (`lineSpeciesCount9 l s r`) are conserved `∀ t : Nat` when
       `M_pair9` is inactive (`fockBeatNoMPair9`). -/
theorem thm_fock9_charge_and_role_conservation (χ : ChiralInvariant9)
    (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    (∀ q : Int, InObsSector9 totalCharge9 q ψ →
      ∀ t : Nat, InObsSector9 totalCharge9 q (iter (fockBeat9 χ) t ψ)) ∧
    (∀ (s : Sign) (r : Fin 9) (n : Int), InObsSector9 (speciesCount9 s r) n ψ →
      ∀ t : Nat, InObsSector9 (speciesCount9 s r) n (iter (fockBeat9 χ) t ψ)) ∧
    (∀ (l : Fin 12) (s : Sign) (r : Fin 9) (b : Bool), InObsSector9 (lineSpeciesParity9 l s r) b ψ →
      ∀ t : Nat, InObsSector9 (lineSpeciesParity9 l s r) b (iter (fockBeat9 χ) t ψ)) ∧
    (∀ (l : Fin 12) (s : Sign) (r : Fin 9) (n : Int), InObsSector9 (lineSpeciesCount9 l s r) n ψ →
      ∀ t : Nat, InObsSector9 (lineSpeciesCount9 l s r) n (iter (fockBeatNoMPair9 χ) t ψ)) := by
  have hDiffSameSign : ∀ (d : FullDock9) (l : Fin 12), isSameSignDiffRoleLine9 d l = true →
      ∀ sA rA sB rB, d (lineA l) = .occ sA rA → d (lineB l) = .occ sB rB → sA = sB := by
    intro d l hd sA rA sB rB hA hB; unfold isSameSignDiffRoleLine9 at hd; rw [hA, hB] at hd
    exact (of_decide_eq_true hd).1
  have hLineS : ∀ l s r c, lineSpeciesCount9 l s r (streamConfig9 c) = lineSpeciesCount9 l s r c := by
    intro l s r c; unfold lineSpeciesCount9 sumActiveDock9 fullDock9LineSpeciesCount
    rw [fockSumInt_add9, fockSumInt_add9,
        stream9_slotSum_eq (SlotState9.speciesInd s r) rfl c (lineA l),
        stream9_slotSum_eq (SlotState9.speciesInd s r) rfl c (lineB l)]
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro q hq
    refine beat9_preserves_obs_of_moves χ totalCharge9 q
      (fun g l c => sumActiveDock9_setDock_eq fullDock9Charge fullDock9Charge_v1 c g _ (slotWeight_swapLineSlots9 SlotState9.charge l _))
      (fun g l c _ => sumActiveDock9_setDock_eq fullDock9Charge fullDock9Charge_v1 c g _ (fullDock9Charge_swapLineRoles l _))
      (fun g m c ha => sumActiveDock9_setDock_eq fullDock9Charge fullDock9Charge_v1 c g _ ((moveSolePairDock9_spec (c.lookup g) ha).2.2.2.2.2.1 m))
      (fun c => by
        unfold totalCharge9 sumActiveDock9 fullDock9Charge
        rw [fockSumInt_swap9 (streamConfig9 c).activeDocks, fockSumInt_swap9 c.activeDocks]
        exact fockSumInt_congr _ _ _ fun a _ => stream9_slotSum_eq SlotState9.charge rfl c a) ψ hq
  · intro s r n hn
    refine beat9_preserves_obs_of_moves χ (speciesCount9 s r) n
      (fun g l c => sumActiveDock9_setDock_eq (fullDock9SpeciesCount s r) (fullDock9SpeciesCount_v1 s r) c g _ (slotWeight_swapLineSlots9 (SlotState9.speciesInd s r) l _))
      (fun g l c hd => sumActiveDock9_setDock_eq (fullDock9SpeciesCount s r) (fullDock9SpeciesCount_v1 s r) c g _ (by
        rw [fullDock9Species_eq_sumLines, fullDock9Species_eq_sumLines]
        exact fockSumInt_congr _ _ _ fun k _ => fullDock9LineSpecies_swapLineRoles_sameSign l k s r (c.lookup g) (hDiffSameSign _ l hd)))
      (fun g m c ha => sumActiveDock9_setDock_eq (fullDock9SpeciesCount s r) (fullDock9SpeciesCount_v1 s r) c g _ ((moveSolePairDock9_spec (c.lookup g) ha).2.2.2.2.2.2.1 m s r))
      (fun c => by
        unfold speciesCount9 sumActiveDock9 fullDock9SpeciesCount
        rw [fockSumInt_swap9 (streamConfig9 c).activeDocks, fockSumInt_swap9 c.activeDocks]
        exact fockSumInt_congr _ _ _ fun a _ => stream9_slotSum_eq (SlotState9.speciesInd s r) rfl c a) ψ hn
  · intro l s r b hb
    refine beat9_preserves_obs_of_moves χ (lineSpeciesParity9 l s r) b
      (fun g l' c => by
        unfold lineSpeciesParity9 lineSpeciesCount9 swapLineSlotsConfig9
        rw [sumActiveDock9_setDock_eq (fullDock9LineSpeciesCount l s r) (fullDock9LineSpeciesCount_v1 l s r) c g _ (fullDock9LineSpecies_swapLineSlots l' l s r _)])
      (fun g l' c hd => by
        unfold lineSpeciesParity9 lineSpeciesCount9 swapLineRolesConfig9
        rw [sumActiveDock9_setDock_eq (fullDock9LineSpeciesCount l s r) (fullDock9LineSpeciesCount_v1 l s r) c g _ (fullDock9LineSpecies_swapLineRoles_sameSign l' l s r _ (hDiffSameSign _ l' hd))])
      (fun g m c ha => by
        unfold lineSpeciesParity9 lineSpeciesCount9 moveSolePairConfig9
        rw [sumActiveDock9_setDock_mod2 (fullDock9LineSpeciesCount l s r) (fullDock9LineSpeciesCount_v1 l s r) c g _ ((moveSolePairDock9_spec (c.lookup g) ha).2.2.2.2.2.2.2 m l s r)])
      (fun c => by unfold lineSpeciesParity9; rw [hLineS l s r c]) ψ hb
  · intro l s r n hn
    refine beatNoMPair9_preserves_obs_of_moves χ (lineSpeciesCount9 l s r) n
      (fun g l' c => sumActiveDock9_setDock_eq (fullDock9LineSpeciesCount l s r) (fullDock9LineSpeciesCount_v1 l s r) c g _ (fullDock9LineSpecies_swapLineSlots l' l s r _))
      (fun g l' c hd => sumActiveDock9_setDock_eq (fullDock9LineSpeciesCount l s r) (fullDock9LineSpeciesCount_v1 l s r) c g _ (fullDock9LineSpecies_swapLineRoles_sameSign l' l s r _ (hDiffSameSign _ l' hd)))
      (hLineS l s r) ψ hn

/-! ## Section 6: Exact 9-Role Quantum Lieb-Robinson Light-Cone & `T / CP / CPT` Symmetries -/

def ConfigInBall9 (R : Nat) (c : HoneycombConfig9) : Prop :=
  ∀ g : Mat5, g ∈ c.activeDocks → InBall R g

def QuantumInBall9 (R : Nat) (ψ : FockVec NinthLoc6 HoneycombConfig9) : Prop :=
  ∀ c : HoneycombConfig9, ¬ ConfigInBall9 R c → ψ c = NinthLoc6.zero

def fockTau9 (ψ : FockVec NinthLoc6 HoneycombConfig9) : FockVec NinthLoc6 HoneycombConfig9 :=
  fun c => NinthLoc6.conj (ψ (revConfig9 c))

def fockCP9 (ψ : FockVec NinthLoc6 HoneycombConfig9) : FockVec NinthLoc6 HoneycombConfig9 :=
  fun c => ψ (cpConfig9 c)

def fockT9 (ψ : FockVec NinthLoc6 HoneycombConfig9) : FockVec NinthLoc6 HoneycombConfig9 :=
  fockStream9 (fockTau9 ψ)

def fockCPT9 (ψ : FockVec NinthLoc6 HoneycombConfig9) : FockVec NinthLoc6 HoneycombConfig9 :=
  fockCP9 (fockT9 ψ)

private theorem globalOp9_preserves_ball (F : LocalSiteFamily9) (R : Nat)
    (ψ : FockVec NinthLoc6 HoneycombConfig9) (hψ : QuantumInBall9 R ψ) :
    QuantumInBall9 R (globalOp9 F ψ) := fun c hc => by
  unfold globalOp9
  have hVan : ∀ c' : HoneycombConfig9, c'.activeDocks = c.activeDocks → ψ c' = zeroVec c' := fun c' hc' =>
    hψ c' fun hIn => hc fun g hg => hIn g (hc'.symm ▸ hg)
  rw [applySites9_local_eq F c.activeDocks ψ zeroVec c hVan, applySites9_zero]; rfl

private theorem fockTau9_involutive (ψ : FockVec NinthLoc6 HoneycombConfig9) : fockTau9 (fockTau9 ψ) = ψ := by
  funext c; unfold fockTau9; rw [(config9_symmetries c).2.2.1, NinthLoc6.conj_conj]

private theorem fockCP9_involutive (ψ : FockVec NinthLoc6 HoneycombConfig9) : fockCP9 (fockCP9 ψ) = ψ := by
  funext c; unfold fockCP9; rw [(config9_symmetries c).2.2.2.2.2.2.1]

private theorem revFullDock9_swapLineSlots (l : Fin 12) (d : FullDock9) :
    revFullDock9 (swapLineSlotsDock9 l d) = swapLineSlotsDock9 l (revFullDock9 d) := by
  have ⟨hAB, hBA, hne⟩ := line_geom_facts.1 l
  funext s; unfold revFullDock9 swapLineSlotsDock9
  if hsA : s = lineA l then simp only [hsA, hAB, hBA, ite_eq_right hne.symm, ite_true]
  else if hsB : s = lineB l then simp only [hsB, hBA, hAB, ite_eq_right hne.symm, ite_true]
  else
    have hO1 : oppSlot s ≠ lineA l := fun e => hsB (by rw [← (thm_24_facets_geometry.2.1 s).1, e, hAB])
    have hO2 : oppSlot s ≠ lineB l := fun e => hsA (by rw [← (thm_24_facets_geometry.2.1 s).1, e, hBA])
    simp only [ite_eq_right hsA, ite_eq_right hsB, ite_eq_right hO1, ite_eq_right hO2]

private theorem revFullDock9_swapLineRoles (l : Fin 12) (d : FullDock9) :
    revFullDock9 (swapLineRolesDock9 l d) = swapLineRolesDock9 l (revFullDock9 d) := by
  have ⟨hAB, hBA, hne⟩ := line_geom_facts.1 l
  funext s; unfold revFullDock9 swapLineRolesDock9; dsimp only; rw [hAB, hBA]
  cases d (lineA l) with
  | empty => cases d (lineB l) <;> rfl
  | occ sA rA =>
    cases d (lineB l) with
    | empty => rfl
    | occ sB rB =>
      if hsA : s = lineA l then simp only [hsA, hAB, ite_eq_right hne.symm, ite_true]
      else if hsB : s = lineB l then simp only [hsB, hBA, ite_eq_right hne.symm, ite_true]
      else
        have hO1 : oppSlot s ≠ lineA l := fun e => hsB (by rw [← (thm_24_facets_geometry.2.1 s).1, e, hAB])
        have hO2 : oppSlot s ≠ lineB l := fun e => hsA (by rw [← (thm_24_facets_geometry.2.1 s).1, e, hBA])
        simp only [ite_eq_right hsA, ite_eq_right hsB, ite_eq_right hO1, ite_eq_right hO2]

private theorem revConfig9_setDock (c : HoneycombConfig9) (g : Mat5) (d : FullDock9) :
    revConfig9 (c.setDock g d) = (revConfig9 c).setDock g (revFullDock9 d) := by
  apply honeycombConfig9_ext; intro h; rw [lookup_revConfig9, lookup_setDock9, lookup_setDock9]; split_ifs <;> simp [lookup_revConfig9]

private theorem cpConfig9_setDock (c : HoneycombConfig9) (g : Mat5) (d : FullDock9) :
    cpConfig9 (c.setDock g d) = (cpConfig9 c).setDock (conjMatP g) (cpFullDock9 d) := by
  apply honeycombConfig9_ext; intro h; rw [lookup_cpConfig9, lookup_setDock9, lookup_setDock9]
  if hhg : h = conjMatP g then simp only [hhg, conjMatP_involutive, ite_true]
  else
    have hne : conjMatP h ≠ g := fun e => hhg (by rw [← e, conjMatP_involutive])
    simp only [ite_eq_right hhg, ite_eq_right hne, lookup_cpConfig9]

private theorem globalOp9_tau_of_site_tau (F : LocalSiteFamily9)
    (hSite : ∀ g ψ, fockTau9 ((F.unit g).op (fockTau9 ψ)) = (F.unit g).dag ψ) :
    ∀ ψ, fockTau9 (globalOp9 F (fockTau9 ψ)) = globalDag9 F ψ := by
  have hPushNd : ∀ (gs : List Mat5), IsNodup gs → ∀ (ψ : FockVec NinthLoc6 HoneycombConfig9),
      fockTau9 (applySites9 F gs (fockTau9 ψ)) = applySitesDag9 F gs ψ := by
    intro gs hnd; induction hnd with
    | nil => exact fockTau9_involutive
    | @cons g rest hnot _ ih =>
      intro ψ; simp only [applySites9, applySitesDag9]
      have h1 : fockTau9 ((F.unit g).op (applySites9 F rest (fockTau9 ψ))) =
          (F.unit g).dag (fockTau9 (applySites9 F rest (fockTau9 ψ))) := by
        have := hSite g (fockTau9 (applySites9 F rest (fockTau9 ψ))); rw [fockTau9_involutive] at this; exact this
      rw [h1, ih ψ]
      have hCommRest : ∀ rs φ, (∀ r, r ∈ rs → r ≠ g) → (F.unit g).dag (applySitesDag9 F rs φ) = applySitesDag9 F rs ((F.unit g).dag φ) := by
        intro rs; induction rs with | nil => intro _ _; rfl | cons r rr ihr =>
          intro φ hne; simp only [applySitesDag9]; rw [ihr _ (fun x hx => hne x (List.Mem.tail r hx)), F.comm_dag_sites g r φ (Ne.symm (hne r (List.Mem.head rr)))]
      exact hCommRest rest ψ (fun r hr heq => hnot (heq ▸ hr))
  intro ψ; funext c
  change NinthLoc6.conj (applySites9 F (revConfig9 c).activeDocks (fockTau9 ψ) (revConfig9 c)) = applySitesDag9 F c.activeDocks ψ c
  rw [activeDocks9_revConfig9]; exact congrFun (hPushNd c.activeDocks (activeDocks9_nodup c) ψ) c

private theorem globalOp9_cp_of_site_cp (F : LocalSiteFamily9)
    (hSite : ∀ g ψ, fockCP9 ((F.unit g).op ψ) = (F.unit (conjMatP g)).op (fockCP9 ψ)) :
    ∀ ψ, fockCP9 (globalOp9 F ψ) = globalOp9 F (fockCP9 ψ) := by
  have hMap : ∀ gs ψ, fockCP9 (applySites9 F gs ψ) = applySites9 F (gs.map conjMatP) (fockCP9 ψ) := by
    intro gs; induction gs with | nil => intro _; rfl | cons g r ih => intro ψ; simp only [List.map, applySites9]; rw [hSite g, ih]
  intro ψ; funext c
  change fockCP9 (applySites9 F (cpConfig9 c).activeDocks ψ) c = applySites9 F c.activeDocks (fockCP9 ψ) c
  rw [congrFun (hMap (cpConfig9 c).activeDocks ψ) c]
  have hMapNd : IsNodup ((cpConfig9 c).activeDocks.map conjMatP) :=
    isNodup_map_inj conjMatP (fun x y h => by have := congrArg conjMatP h; rw [conjMatP_involutive, conjMatP_involutive] at this; exact this) (activeDocks9_nodup (cpConfig9 c))
  have hSameMem : ∀ g : Mat5, g ∈ c.activeDocks ↔ g ∈ (cpConfig9 c).activeDocks.map conjMatP := by
    intro g; rw [mem_activeDocks9_iff, mem_map_iff]; constructor
    · intro hne; refine ⟨conjMatP g, (mem_activeDocks9_iff (cpConfig9 c) (conjMatP g)).mpr ?_, conjMatP_involutive g⟩
      rw [lookup_cpConfig9, conjMatP_involutive]; intro h0; apply hne; funext a
      have h1 := congrFun h0 (paritySlot a); unfold cpFullDock9 conjFullDock9 parityFullDock9 at h1
      rw [(line_geom_facts.2.2.2.2.1 a).1] at h1
      cases hda : c.lookup g a with | empty => rfl | occ s _ => rw [hda] at h1; cases s <;> exact SlotState9.noConfusion h1
    · intro ⟨x, hx, hxg⟩; have hne := (mem_activeDocks9_iff (cpConfig9 c) x).mp hx; rw [lookup_cpConfig9, hxg] at hne
      intro h0; apply hne; rw [h0]; rfl
  exact applySites9_superset F c.activeDocks ((cpConfig9 c).activeDocks.map conjMatP)
    (activeDocks9_nodup c) hMapNd (fun g hg => (hSameMem g).mp hg) c (fun g hg hnot => absurd ((hSameMem g).mpr hg) hnot) (fockCP9 ψ)

private theorem composeLines9_tau {f : Fin 12 → FockUnitary NinthLoc6 HoneycombConfig9}
    (hComm : ∀ l₁ l₂ ψ, (f l₁).op ((f l₂).op ψ) = (f l₂).op ((f l₁).op ψ))
    (hLine : ∀ l ψ, fockTau9 ((f l).op (fockTau9 ψ)) = (f l).dag ψ)
    (ls : List (Fin 12)) (hnd : IsNodup ls) (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    fockTau9 ((composeLines9 f ls).op (fockTau9 ψ)) = (composeLines9 f ls).dag ψ := by
  have hCommDag : ∀ l₁ l₂ φ, (f l₁).dag ((f l₂).dag φ) = (f l₂).dag ((f l₁).dag φ) := fun l₁ l₂ => fockUnitary_comm_dag (hComm l₁ l₂)
  induction hnd generalizing ψ with
  | nil => exact fockTau9_involutive ψ
  | @cons l rest _ _ ih =>
    simp only [composeLines9, FockUnitary.comp]
    have h1 : fockTau9 ((f l).op ((composeLines9 f rest).op (fockTau9 ψ))) = (f l).dag (fockTau9 ((composeLines9 f rest).op (fockTau9 ψ))) := by
      have := hLine l (fockTau9 ((composeLines9 f rest).op (fockTau9 ψ))); rw [fockTau9_involutive] at this; exact this
    rw [h1, ih ψ]
    have hPush : ∀ rs φ, (f l).dag ((composeLines9 f rs).dag φ) = (composeLines9 f rs).dag ((f l).dag φ) := by
      intro rs; induction rs with | nil => intro _; rfl | cons r rr ihr => intro φ; simp only [composeLines9, FockUnitary.comp]; rw [ihr, hCommDag l r]
    exact hPush rest ψ

private theorem composeLines9_cp {f₁ f₂ : Fin 12 → FockUnitary NinthLoc6 HoneycombConfig9}
    (hComm₂ : ∀ l₁ l₂ ψ, (f₂ l₁).op ((f₂ l₂).op ψ) = (f₂ l₂).op ((f₂ l₁).op ψ))
    (hLine : ∀ l ψ, fockCP9 ((f₁ l).op ψ) = (f₂ (parityLine l)).op (fockCP9 ψ))
    (ψ : FockVec NinthLoc6 HoneycombConfig9) :
    fockCP9 ((composeLines9 f₁ (List.finRange 12)).op ψ) = (composeLines9 f₂ (List.finRange 12)).op (fockCP9 ψ) := by
  have hMap : ∀ ls φ, fockCP9 ((composeLines9 f₁ ls).op φ) = (composeLines9 f₂ (ls.map parityLine)).op (fockCP9 φ) := by
    intro ls; induction ls with | nil => intro _; rfl | cons l r ih => intro φ; simp only [List.map, composeLines9, FockUnitary.comp]; rw [hLine l, ih]
  rw [hMap]
  have hErase : ∀ a ls φ, a ∈ ls → (composeLines9 f₂ ls).op φ = (f₂ a).op ((composeLines9 f₂ (eraseOne a ls)).op φ) := by
    intro a ls; induction ls with
    | nil => intro _ h; cases h
    | cons x r ih =>
      intro φ hm; simp only [eraseOne, composeLines9, FockUnitary.comp]; split_ifs with hxa
      · subst hxa; rfl
      · simp only [composeLines9, FockUnitary.comp]; cases hm with | head => exact absurd rfl hxa | tail _ h' => rw [ih φ h', hComm₂ x a]
  have hPermEq : ∀ ls₁ ls₂, IsNodup ls₁ → IsNodup ls₂ → (∀ x, x ∈ ls₁ ↔ x ∈ ls₂) → ∀ φ, (composeLines9 f₂ ls₁).op φ = (composeLines9 f₂ ls₂).op φ := by
    intro ls₁; induction ls₁ with
    | nil => intro ls₂ _ _ hm φ; cases ls₂ with | nil => rfl | cons x _ => cases (hm x).mpr (List.Mem.head _)
    | cons a r ih =>
      intro ls₂ hnd1 hnd2 hm φ; cases hnd1 with
      | cons hnot hndR =>
        rw [hErase a ls₂ φ ((hm a).mp (List.Mem.head r))]; simp only [composeLines9, FockUnitary.comp]
        apply congrArg (f₂ a).op; refine ih (eraseOne a ls₂) hndR (isNodup_eraseOne a hnd2) (fun x => ?_) φ
        rw [mem_eraseOne_iff a x hnd2]
        exact ⟨fun hx => ⟨(hm x).mp (List.Mem.tail a hx), fun hxa => hnot (hxa ▸ hx)⟩,
               fun ⟨hx2, hne⟩ => match (hm x).mpr hx2 with | List.Mem.head _ => absurd rfl hne | List.Mem.tail _ h' => h'⟩
  have hPInv : ∀ l, parityLine (parityLine l) = l := fun l => (line_geom_facts.2.2.2.2.2 l).1
  apply hPermEq ((List.finRange 12).map parityLine) (List.finRange 12)
    (isNodup_map_inj parityLine (fun x y h => by have := congrArg parityLine h; rw [hPInv, hPInv] at this; exact this) finRange12_nodup) finRange12_nodup
  exact fun l => ⟨fun _ => mem_finRange12 l, fun _ => (mem_map_iff parityLine _ l).mpr ⟨parityLine l, mem_finRange12 _, hPInv l⟩⟩

private theorem rev_preserves_solePair9 (d : FullDock9) :
    findSolePairLine9 (revFullDock9 d) = findSolePairLine9 d ∧
    isSoleIdentPairDock9 (revFullDock9 d) = isSoleIdentPairDock9 d ∧
    (∀ m : Fin 12, isSoleIdentPairDock9 d = true → revFullDock9 (moveSolePairDock9 m d) = moveSolePairDock9 m (revFullDock9 d)) := by
  have hAt : ∀ l : Fin 12, isSoleIdentPairAt9 (revFullDock9 d) l = isSoleIdentPairAt9 d l := fun l => by
    have ⟨hAB, hBA, _⟩ := line_geom_facts.1 l; unfold isSoleIdentPairAt9 revFullDock9
    have h1 : isSameSignEqRoleLine9 (fun s => d (oppSlot s)) l = isSameSignEqRoleLine9 d l := by
      unfold isSameSignEqRoleLine9; dsimp only; rw [hAB, hBA]
      cases d (lineA l) with
      | empty => cases d (lineB l) <;> rfl
      | occ sA rA => cases d (lineB l) with | empty => rfl | occ sB rB =>
        apply Bool.eq_iff_iff.mpr; simp only [decide_eq_true_eq]
        exact ⟨fun ⟨hs, hr⟩ => ⟨hs.symm, hr.symm⟩, fun ⟨hs, hr⟩ => ⟨hs.symm, hr.symm⟩⟩
    have h2 : (List.finRange 24).all (fun s => decide (s = lineA l ∨ s = lineB l ∨ d (oppSlot s) = .empty)) =
        (List.finRange 24).all (fun s => decide (s = lineA l ∨ s = lineB l ∨ d s = .empty)) := by
      apply Bool.eq_iff_iff.mpr; simp only [List.all_eq_true, decide_eq_true_eq]; constructor <;> intro h s _
      · have hs := h (oppSlot s) (mem_finRange24 _); rw [(thm_24_facets_geometry.2.1 s).1] at hs
        rcases hs with hA | hB | hE
        · exact Or.inr (Or.inl (by rw [← (thm_24_facets_geometry.2.1 s).1, hA, hAB]))
        · exact Or.inl (by rw [← (thm_24_facets_geometry.2.1 s).1, hB, hBA])
        · exact Or.inr (Or.inr hE)
      · rcases h (oppSlot s) (mem_finRange24 _) with hA | hB | hE
        · exact Or.inr (Or.inl (by rw [← (thm_24_facets_geometry.2.1 s).1, hA, hAB]))
        · exact Or.inl (by rw [← (thm_24_facets_geometry.2.1 s).1, hB, hBA])
        · exact Or.inr (Or.inr hE)
    rw [h1, h2]
  have hFind : findSolePairLine9 (revFullDock9 d) = findSolePairLine9 d := by unfold findSolePairLine9; rw [funext hAt]
  refine ⟨hFind, by unfold isSoleIdentPairDock9; rw [hFind], fun m hAct => ?_⟩
  unfold isSoleIdentPairDock9 at hAct
  cases hf : findSolePairLine9 d with
  | none => rw [hf] at hAct; exact Bool.noConfusion hAct
  | some l =>
    have hl := (find?_eq_some_iff _ _ _ hf).2; have hSame := ((Bool.and_eq_true _ _).mp hl).1
    have hEqAB : d (lineB l) = d (lineA l) := by
      unfold isSameSignEqRoleLine9 at hSame
      cases hA : d (lineA l) <;> cases hB : d (lineB l) <;> rw [hA, hB] at hSame
      all_goals try exact Bool.noConfusion hSame
      have ⟨hs, hr⟩ := of_decide_eq_true hSame; rw [hs, hr]
    funext s; change (moveSolePairDock9 m d) (oppSlot s) = (moveSolePairDock9 m (revFullDock9 d)) s
    unfold moveSolePairDock9; rw [hFind, hf]; dsimp only; unfold revFullDock9; rw [(line_geom_facts.1 l).1, hEqAB]
    have ⟨hmAB, hmBA, _⟩ := line_geom_facts.1 m
    have hIff : (oppSlot s = lineA m ∨ oppSlot s = lineB m) ↔ (s = lineA m ∨ s = lineB m) :=
      ⟨fun h => by rcases h with h1 | h2; exact Or.inr (by rw [← (thm_24_facets_geometry.2.1 s).1, h1, hmAB]); exact Or.inl (by rw [← (thm_24_facets_geometry.2.1 s).1, h2, hmBA]),
       fun h => by rcases h with h1 | h2; exact Or.inr (by rw [h1, hmAB]); exact Or.inl (by rw [h2, hmBA])⟩
    simp only [hIff]

private theorem cp_preserves_solePair9 (d : FullDock9) :
    (∀ l : Fin 12, isSoleIdentPairAt9 (cpFullDock9 d) (parityLine l) = isSoleIdentPairAt9 d l) ∧
    isSoleIdentPairDock9 (cpFullDock9 d) = isSoleIdentPairDock9 d ∧
    (∀ m : Fin 12, isSoleIdentPairDock9 d = true → cpFullDock9 (moveSolePairDock9 m d) = moveSolePairDock9 (parityLine m) (cpFullDock9 d)) := by
  have hAt : ∀ l : Fin 12, isSoleIdentPairAt9 (cpFullDock9 d) (parityLine l) = isSoleIdentPairAt9 d l := fun l => by
    have hPInv := (line_geom_facts.2.2.2.2.2 l).1
    have hPA : paritySlot (lineA (parityLine l)) = lineA l := by rw [(line_geom_facts.2.2.2.2.2 (parityLine l)).2.1, hPInv]
    have hPB : paritySlot (lineB (parityLine l)) = lineB l := by rw [(line_geom_facts.2.2.2.2.2 (parityLine l)).2.2, hPInv]
    unfold isSoleIdentPairAt9 cpFullDock9 conjFullDock9 parityFullDock9
    have h1 : isSameSignEqRoleLine9 (fun s => (d (paritySlot s)).dual) (parityLine l) = isSameSignEqRoleLine9 d l := by
      unfold isSameSignEqRoleLine9; dsimp only; rw [hPA, hPB]
      cases d (lineA l) with
      | empty => cases d (lineB l) <;> rfl
      | occ sA rA => cases d (lineB l) with | empty => rfl | occ sB rB =>
        apply Bool.eq_iff_iff.mpr; simp only [decide_eq_true_eq]
        cases sA <;> cases sB <;> simp [SlotState9.dual, Sign.dual]
    have h2 : (List.finRange 24).all (fun s => decide (s = lineA (parityLine l) ∨ s = lineB (parityLine l) ∨ (d (paritySlot s)).dual = .empty)) =
        (List.finRange 24).all (fun s => decide (s = lineA l ∨ s = lineB l ∨ d s = .empty)) := by
      apply Bool.eq_iff_iff.mpr; simp only [List.all_eq_true, decide_eq_true_eq]; constructor <;> intro h s _
      · have hs := h (paritySlot s) (mem_finRange24 _); rw [(line_geom_facts.2.2.2.2.1 s).1] at hs
        rcases hs with hA | hB | hE
        · exact Or.inl (by rw [← (line_geom_facts.2.2.2.2.1 s).1, hA, hPA])
        · exact Or.inr (Or.inl (by rw [← (line_geom_facts.2.2.2.2.1 s).1, hB, hPB]))
        · exact Or.inr (Or.inr (by cases hx : d s with | empty => rfl | occ sx _ => rw [hx] at hE; cases sx <;> exact SlotState9.noConfusion hE))
      · rcases h (paritySlot s) (mem_finRange24 _) with hA | hB | hE
        · exact Or.inl (by rw [← (line_geom_facts.2.2.2.2.1 s).1, hA, (line_geom_facts.2.2.2.2.2 l).2.1])
        · exact Or.inr (Or.inl (by rw [← (line_geom_facts.2.2.2.2.1 s).1, hB, (line_geom_facts.2.2.2.2.2 l).2.2]))
        · exact Or.inr (Or.inr (by rw [hE]; rfl))
    rw [h1, h2]
  have hDock : isSoleIdentPairDock9 (cpFullDock9 d) = isSoleIdentPairDock9 d := by
    cases hd : isSoleIdentPairDock9 d with
    | true =>
      unfold isSoleIdentPairDock9 at hd ⊢; cases hf : findSolePairLine9 d with
      | none => rw [hf] at hd; exact Bool.noConfusion hd
      | some l =>
        have hcp := hAt l; rw [(find?_eq_some_iff _ _ _ hf).2] at hcp
        rw [findSolePairLine9_of_at (cpFullDock9 d) (parityLine l) hcp]; rfl
    | false =>
      cases hcp : isSoleIdentPairDock9 (cpFullDock9 d) with
      | false => rfl
      | true =>
        unfold isSoleIdentPairDock9 at hcp; cases hf : findSolePairLine9 (cpFullDock9 d) with
        | none => rw [hf] at hcp; exact Bool.noConfusion hcp
        | some l =>
          have hBack := hAt (parityLine l); rw [(line_geom_facts.2.2.2.2.2 l).1, (find?_eq_some_iff _ _ _ hf).2] at hBack
          have hSome := findSolePairLine9_of_at d (parityLine l) hBack.symm
          unfold isSoleIdentPairDock9 at hd; rw [hSome] at hd; exact Bool.noConfusion hd
  refine ⟨hAt, hDock, fun m hAct => ?_⟩
  unfold isSoleIdentPairDock9 at hAct; cases hf : findSolePairLine9 d with
  | none => rw [hf] at hAct; exact Bool.noConfusion hAct
  | some l =>
    have hFindCP := findSolePairLine9_of_at (cpFullDock9 d) (parityLine l) (by rw [hAt l, (find?_eq_some_iff _ _ _ hf).2])
    have hPA : paritySlot (lineA (parityLine l)) = lineA l := by rw [(line_geom_facts.2.2.2.2.2 (parityLine l)).2.1, (line_geom_facts.2.2.2.2.2 l).1]
    funext s; change ((moveSolePairDock9 m d) (paritySlot s)).dual = (moveSolePairDock9 (parityLine m) (cpFullDock9 d)) s
    unfold moveSolePairDock9; rw [hFindCP, hf]; dsimp only; unfold cpFullDock9 conjFullDock9 parityFullDock9; rw [hPA]
    have hMA : paritySlot (lineA (parityLine m)) = lineA m := by rw [(line_geom_facts.2.2.2.2.2 (parityLine m)).2.1, (line_geom_facts.2.2.2.2.2 m).1]
    have hMB : paritySlot (lineB (parityLine m)) = lineB m := by rw [(line_geom_facts.2.2.2.2.2 (parityLine m)).2.2, (line_geom_facts.2.2.2.2.2 m).1]
    have hIff : (paritySlot s = lineA m ∨ paritySlot s = lineB m) ↔ (s = lineA (parityLine m) ∨ s = lineB (parityLine m)) :=
      ⟨fun h => by rcases h with h1 | h2; exact Or.inl (by rw [← (line_geom_facts.2.2.2.2.1 s).1, h1, (line_geom_facts.2.2.2.2.2 m).2.1]); exact Or.inr (by rw [← (line_geom_facts.2.2.2.2.1 s).1, h2, (line_geom_facts.2.2.2.2.2 m).2.2]),
       fun h => by rcases h with h1 | h2; exact Or.inl (by rw [h1, hMA]); exact Or.inr (by rw [h2, hMB])⟩
    by_cases hP : paritySlot s = lineA m ∨ paritySlot s = lineB m
    · rw [ite_eq_left hP, ite_eq_left (hIff.mp hP)]
    · rw [ite_eq_right hP, ite_eq_right (fun hs => hP (hIff.mpr hs))]; rfl

/-- Headline Theorem 4 (Exact 9-Role Quantum 1-Hop Lieb-Robinson Light-Cone `∀ t : Nat` & Exact `T / CP / CPT`):
    1. Any 9-role quantum state supported inside `{3,4,3,4}` Coxeter ball `B_{R₀}` remains strictly inside
       `B_{R₀ + t}` after `t` applications of `fockBeat9` for EVERY `t : Nat`.
    2. Exact antiunitary `T`, unitary `CP`, and antiunitary `CPT` symmetries on the full 9-role Fock space:
       `T² = I`, `T U_9 T = U_9†`, `CP U_9 = U_9 CP`, `CPT² = I`, and `CPT U_9 CPT = U_9†`. -/
theorem thm_fock9_lieb_robinson_and_tcpt (χ : ChiralInvariant9) :
    (∀ (R₀ : Nat) (ψ : FockVec NinthLoc6 HoneycombConfig9),
      QuantumInBall9 R₀ ψ → ∀ t : Nat, QuantumInBall9 (R₀ + t) (iter (fockBeat9 χ) t ψ)) ∧
    (∀ ψ, fockT9 (fockT9 ψ) = ψ) ∧
    (∀ ψ, fockT9 (fockBeat9 χ (fockT9 ψ)) = fockBeat9Dag χ ψ) ∧
    (∀ ψ, fockCP9 (fockBeat9 χ ψ) = fockBeat9 χ (fockCP9 ψ)) ∧
    (∀ ψ, fockCPT9 (fockCPT9 ψ) = ψ) ∧
    (∀ ψ, fockCPT9 (fockBeat9 χ (fockCPT9 ψ)) = fockBeat9Dag χ ψ) := by
  have hLR : ∀ (R₀ : Nat) (ψ : FockVec NinthLoc6 HoneycombConfig9),
      QuantumInBall9 R₀ ψ → ∀ t : Nat, QuantumInBall9 (R₀ + t) (iter (fockBeat9 χ) t ψ) := by
    have hStream : ∀ (R : Nat) (φ : FockVec NinthLoc6 HoneycombConfig9),
        QuantumInBall9 R φ → QuantumInBall9 (R + 1) (fockStream9 φ) := by
      intro R φ hφ c hc; change φ (streamConfigInv9 c) = NinthLoc6.zero
      refine hφ (streamConfigInv9 c) fun hIn => hc fun g hg => ?_
      have hne := (mem_activeDocks9_iff c g).mp hg
      have hEx : ∃ a : Fin 24, c.lookup g a ≠ .empty := by
        by_contra h; apply hne; funext a; by_contra ha; exact h ⟨a, ha⟩
      obtain ⟨a, ha⟩ := hEx
      let gSrc := mat5Mul g (transport (oppSlot a))
      have hSrcOcc : (streamConfigInv9 c).lookup gSrc a ≠ .empty := by
        rw [lookup_streamConfigInv9, fb_mat5Mul_assoc, transport_inv_left a, fb_mat5Mul_id_right]; exact ha
      have hSrcIn : InBall R gSrc := hIn gSrc ((mem_activeDocks9_iff _ _).mpr (fun h => hSrcOcc (congrFun h a)))
      have hStep : InBall (R + 1) (mat5Mul gSrc (transport a)) := InBall.step a hSrcIn
      rwa [fb_mat5Mul_assoc, transport_inv_left a, fb_mat5Mul_id_right] at hStep
    intro R₀ ψ h0 t; induction t with
    | zero => exact h0
    | succ k ih =>
      simp only [iter]
      change QuantumInBall9 (R₀ + k + 1)
        (fockStream9 (fockPhiOdd9 χ (fockHalfCoin9 (fockMeet9 (fockMPair9 (fockBounceK9 (fockHalfCoin9 (fockPhiOdd9 χ (iter (fockBeat9 χ) k ψ)))))))))
      exact hStream (R₀ + k) _ (globalOp9_preserves_ball _ _ _ (globalOp9_preserves_ball _ _ _
        (globalOp9_preserves_ball _ _ _ (globalOp9_preserves_ball _ _ _ (globalOp9_preserves_ball _ _ _
          (globalOp9_preserves_ball _ _ _ (globalOp9_preserves_ball _ _ _ ih)))))))
  have hTauS : ∀ ψ, fockTau9 (fockStream9 (fockTau9 ψ)) = fockStream9Dag ψ := fun ψ => by
    funext c; unfold fockTau9; change NinthLoc6.conj (NinthLoc6.conj (ψ (revConfig9 (streamConfigInv9 (revConfig9 c))))) = ψ (streamConfig9 c)
    rw [NinthLoc6.conj_conj]
    have hInv : streamConfigInv9 (revConfig9 c) = revConfig9 (streamConfig9 c) := by
      have h := congrArg streamConfigInv9 (config9_symmetries c).2.2.2.1
      rw [(config9_symmetries _).1] at h; exact h.symm
    rw [hInv, (config9_symmetries _).2.2.1]
  have hTauPhi : ∀ ψ, fockTau9 (fockPhiOdd9 χ (fockTau9 ψ)) = fockPhiOdd9Dag χ ψ :=
    globalOp9_tau_of_site_tau (phiOdd9Family χ) fun g ψ => by
      funext c; unfold fockTau9 phiOdd9Family; dsimp only
      rw [sitePhiOdd9Unit_op, sitePhiOdd9Unit_dag, lookup_revConfig9, χ.chi_rev, NinthLoc6.conj_mul, NinthLoc6.conj_conj, (config9_symmetries c).2.2.1]
  have hTauD : ∀ ψ, fockTau9 (fockHalfCoin9 (fockTau9 ψ)) = fockHalfCoin9Dag ψ :=
    globalOp9_tau_of_site_tau halfCoin9Family fun g ψ =>
      composeLines9_tau (lineHalfCoin9_comm_same_site g) (fun l φ => by
        funext c; unfold fockTau9; rw [lineHalfCoin9Unit_op, lineHalfCoin9Unit_dag]
        have ⟨hAB, hBA, hne⟩ := line_geom_facts.1 l
        have hFull : isFullLine9 ((revConfig9 c).lookup g) l = isFullLine9 (c.lookup g) l := by
          rw [lookup_revConfig9]; unfold isFullLine9 revFullDock9; rw [hAB, hBA]; cases c.lookup g (lineA l) <;> cases c.lookup g (lineB l) <;> rfl
        have hLone : isLoneLine9 ((revConfig9 c).lookup g) l = isLoneLine9 (c.lookup g) l := by
          rw [lookup_revConfig9]; unfold isLoneLine9 revFullDock9; rw [hAB, hBA]; cases c.lookup g (lineA l) <;> cases c.lookup g (lineB l) <;> rfl
        have hFullSw : isFullLine9 ((swapLineSlotsConfig9 g l c).lookup g) l = isFullLine9 (c.lookup g) l := by
          unfold swapLineSlotsConfig9; rw [lookup_setDock9, ite_eq_left rfl]; unfold isFullLine9 swapLineSlotsDock9; simp only [ite_true, ite_eq_right hne.symm]; cases c.lookup g (lineA l) <;> cases c.lookup g (lineB l) <;> rfl
        have hSwRev : revConfig9 (swapLineSlotsConfig9 g l (revConfig9 c)) = swapLineSlotsConfig9 g l c := by
          unfold swapLineSlotsConfig9; rw [revConfig9_setDock, lookup_revConfig9, revFullDock9_swapLineSlots, (config9_symmetries c).2.2.1]
          have hRR : revFullDock9 (revFullDock9 (c.lookup g)) = c.lookup g := funext fun a => by unfold revFullDock9; rw [(thm_24_facets_geometry.2.1 a).1]
          rw [hRR]
        rw [hFull, hLone, hFullSw, NinthLoc6.conj_mul]
        cases isLoneLine9 (c.lookup g) l with
        | false => simp only [ite_bool_false]; rw [NinthLoc6.conj_conj, (config9_symmetries c).2.2.1]
        | true => simp only [ite_true]; rw [NinthLoc6.conj_add, NinthLoc6.conj_mul, NinthLoc6.conj_mul, NinthLoc6.conj_conj, NinthLoc6.conj_conj, (config9_symmetries c).2.2.1, hSwRev]; exact nloc_mul_add_swap _ _ _ _ _) (List.finRange 12) finRange12_nodup ψ
  have hTauK : ∀ ψ, fockTau9 (fockBounceK9 (fockTau9 ψ)) = fockBounceK9 ψ := fun ψ => by
    rw [← scale2_comm9.2.2.2 ψ]
    exact globalOp9_tau_of_site_tau bounceK9Family (fun g φ =>
      composeLines9_tau (lineBounceK9_comm_same_site g) (fun l χ' => by
        rw [lineBounceK9_self_adj]; funext c; unfold fockTau9; rw [lineBounceK9Unit_op, lineBounceK9Unit_op]
        have ⟨hAB, hBA, _⟩ := line_geom_facts.1 l
        have hOpp : isOppSignLine9 ((revConfig9 c).lookup g) l = isOppSignLine9 (c.lookup g) l := by
          rw [lookup_revConfig9]; unfold isOppSignLine9 revFullDock9; rw [hAB, hBA]
          cases c.lookup g (lineA l) with | empty => cases c.lookup g (lineB l) <;> rfl | occ sA _ => cases c.lookup g (lineB l) with | empty => rfl | occ sB _ => cases sA <;> cases sB <;> rfl
        have hPermRev : revConfig9 (lineBounceKPerm9 g l (revConfig9 c)) = lineBounceKPerm9 g l c := by
          unfold lineBounceKPerm9; rw [hOpp]; cases isOppSignLine9 (c.lookup g) l with
          | false => exact (config9_symmetries c).2.2.1
          | true =>
            simp only [ite_true]; unfold swapLineSlotsConfig9; rw [revConfig9_setDock, lookup_revConfig9, revFullDock9_swapLineSlots, (config9_symmetries c).2.2.1]
            have hRR : revFullDock9 (revFullDock9 (c.lookup g)) = c.lookup g := funext fun a => by unfold revFullDock9; rw [(thm_24_facets_geometry.2.1 a).1]
            rw [hRR]
        rw [hOpp, NinthLoc6.conj_mul, NinthLoc6.conj_conj, hPermRev]
        cases isOppSignLine9 (c.lookup g) l <;> exact congrArg (fun z => NinthLoc6.mul z _) (Quot.sound (by decide))) (List.finRange 12) finRange12_nodup φ) ψ
  have hTauMPair : ∀ ψ, fockTau9 (fockMPair9 (fockTau9 ψ)) = fockMPair9Dag ψ :=
    globalOp9_tau_of_site_tau mpair9Family fun g ψ => by
      funext c; unfold fockTau9 mpair9Family; dsimp only
      rw [siteMPair9Unit_op, siteMPair9Unit_dag, lookup_revConfig9, (rev_preserves_solePair9 (c.lookup g)).2.1]
      cases ha : isSoleIdentPairDock9 (c.lookup g) with
      | false => simp only [ite_bool_false]; rw [NinthLoc6.conj_conj, (config9_symmetries c).2.2.1]
      | true =>
        simp only [ite_true]; rw [NinthLoc6.conj_add, NinthLoc6.conj_mul, NinthLoc6.conj_conj, (config9_symmetries c).2.2.1, nloc_sumFin12_conj]
        have hConjHop : NinthLoc6.conj NinthLoc6.pairHop = NinthLoc6.mul (NinthLoc6.sub (NinthLoc6.conj NinthLoc6.zeta18) NinthLoc6.one) NinthLoc6.inv12 := Quot.sound (by decide)
        rw [hConjHop]; congr 2; refine sumFin12_congr _ _ fun m => ?_
        rw [NinthLoc6.conj_conj]; apply congrArg ψ; unfold moveSolePairConfig9
        rw [revConfig9_setDock, lookup_revConfig9, ← (rev_preserves_solePair9 (c.lookup g)).2.2 m ha, (config9_symmetries c).2.2.1]
        have hRR : ∀ d : FullDock9, revFullDock9 (revFullDock9 d) = d := fun d => funext fun a => by unfold revFullDock9; rw [(thm_24_facets_geometry.2.1 a).1]
        rw [hRR]
  have hTauMeet : ∀ ψ, fockTau9 (fockMeet9 (fockTau9 ψ)) = fockMeet9Dag ψ :=
    globalOp9_tau_of_site_tau meet9Family fun g ψ =>
      composeLines9_tau (lineMeet9_comm_same_site g) (fun l φ => by
        funext c; unfold fockTau9; rw [lineMeet9Unit_op, lineMeet9Unit_dag]
        have ⟨hAB, hBA, hne⟩ := line_geom_facts.1 l
        have hEqR : isSameSignEqRoleLine9 ((revConfig9 c).lookup g) l = isSameSignEqRoleLine9 (c.lookup g) l := by
          rw [lookup_revConfig9]; unfold isSameSignEqRoleLine9 revFullDock9; rw [hAB, hBA]
          cases c.lookup g (lineA l) with
          | empty => cases c.lookup g (lineB l) <;> rfl
          | occ sA rA => cases c.lookup g (lineB l) with | empty => rfl | occ sB rB =>
            apply Bool.eq_iff_iff.mpr; simp only [decide_eq_true_eq]
            exact ⟨fun ⟨hs, hr⟩ => ⟨hs.symm, hr.symm⟩, fun ⟨hs, hr⟩ => ⟨hs.symm, hr.symm⟩⟩
        have hDiffR : isSameSignDiffRoleLine9 ((revConfig9 c).lookup g) l = isSameSignDiffRoleLine9 (c.lookup g) l := by
          rw [lookup_revConfig9]; unfold isSameSignDiffRoleLine9 revFullDock9; rw [hAB, hBA]
          cases c.lookup g (lineA l) with
          | empty => cases c.lookup g (lineB l) <;> rfl
          | occ sA rA => cases c.lookup g (lineB l) with | empty => rfl | occ sB rB =>
            apply Bool.eq_iff_iff.mpr; simp only [decide_eq_true_eq]
            exact ⟨fun ⟨hs, hr⟩ => ⟨hs.symm, hr.symm⟩, fun ⟨hs, hr⟩ => ⟨hs.symm, hr.symm⟩⟩
        have hEqSw : isSameSignEqRoleLine9 ((swapLineRolesConfig9 g l c).lookup g) l = isSameSignEqRoleLine9 (c.lookup g) l := by
          unfold swapLineRolesConfig9; rw [lookup_setDock9, ite_eq_left rfl]; unfold isSameSignEqRoleLine9 swapLineRolesDock9
          cases hA : c.lookup g (lineA l) with
          | empty => dsimp only; rw [hA]
          | occ sA rA =>
            cases hB : c.lookup g (lineB l) with
            | empty => dsimp only; rw [hA, hB]
            | occ sB rB =>
              simp only [ite_true, ite_eq_right hne.symm]; apply Bool.eq_iff_iff.mpr; simp only [decide_eq_true_eq]
              exact ⟨fun ⟨hs, hr⟩ => ⟨hs, hr.symm⟩, fun ⟨hs, hr⟩ => ⟨hs, hr.symm⟩⟩
        have hSwRev : revConfig9 (swapLineRolesConfig9 g l (revConfig9 c)) = swapLineRolesConfig9 g l c := by
          unfold swapLineRolesConfig9; rw [revConfig9_setDock, lookup_revConfig9, revFullDock9_swapLineRoles, (config9_symmetries c).2.2.1]
          have hRR : revFullDock9 (revFullDock9 (c.lookup g)) = c.lookup g := funext fun a => by unfold revFullDock9; rw [(thm_24_facets_geometry.2.1 a).1]
          rw [hRR]
        rw [hEqR, hDiffR, hEqSw, NinthLoc6.conj_mul]
        cases isSameSignDiffRoleLine9 (c.lookup g) l with
        | false => simp only [ite_bool_false]; rw [NinthLoc6.conj_conj, (config9_symmetries c).2.2.1]
        | true => simp only [ite_true]; rw [NinthLoc6.conj_add, NinthLoc6.conj_mul, NinthLoc6.conj_mul, NinthLoc6.conj_conj, NinthLoc6.conj_conj, (config9_symmetries c).2.2.1, hSwRev]; exact nloc_mul_add_swap _ _ _ _ _) (List.finRange 12) finRange12_nodup ψ
  have hTauCore : ∀ ψ, fockTau9 (fockScale2Core9 (fockTau9 ψ)) = fockScale2Core9Dag ψ := fun ψ => by
    change fockTau9 (fockMeet9 (fockMPair9 (fockBounceK9 (fockTau9 ψ)))) = fockBounceK9Unit.dag (fockMPair9Dag (fockMeet9Dag ψ))
    have h1 : fockBounceK9 (fockTau9 ψ) = fockTau9 (fockBounceK9 ψ) := by have := congrArg fockTau9 (hTauK ψ); rw [fockTau9_involutive] at this; exact this
    have h2 : fockMPair9 (fockTau9 (fockBounceK9 ψ)) = fockTau9 (fockMPair9Dag (fockBounceK9 ψ)) := by have := congrArg fockTau9 (hTauMPair (fockBounceK9 ψ)); rw [fockTau9_involutive] at this; exact this
    have hCD1 := fockUnitary_comm_dag scale2_comm9.1
    have hCD2 := fockUnitary_comm_dag scale2_comm9.2.1
    have hCD3 := fockUnitary_comm_dag scale2_comm9.2.2.1
    rw [h1, h2, hTauMeet, hCD1, hCD2, hCD3, scale2_comm9.2.2.2]
  have hCPS : ∀ ψ, fockCP9 (fockStream9 ψ) = fockStream9 (fockCP9 ψ) := fun ψ => by
    funext c; unfold fockCP9; change ψ (streamConfigInv9 (cpConfig9 c)) = ψ (cpConfig9 (streamConfigInv9 c))
    have hInv : streamConfigInv9 (cpConfig9 c) = cpConfig9 (streamConfigInv9 c) := by
      have h1 : streamConfig9 (streamConfigInv9 (cpConfig9 c)) = streamConfig9 (cpConfig9 (streamConfigInv9 c)) := by
        rw [(config9_symmetries _).2.1, ← (config9_symmetries _).2.2.2.2.2.2.2.1, (config9_symmetries _).2.1]
      have := congrArg streamConfigInv9 h1
      rw [(config9_symmetries _).1, (config9_symmetries _).1] at this; exact this
    rw [hInv]
  have hCPPhi : ∀ ψ, fockCP9 (fockPhiOdd9 χ ψ) = fockPhiOdd9 χ (fockCP9 ψ) :=
    globalOp9_cp_of_site_cp (phiOdd9Family χ) fun g ψ => by
      funext c; unfold fockCP9 phiOdd9Family; dsimp only
      rw [sitePhiOdd9Unit_op, sitePhiOdd9Unit_op, lookup_cpConfig9, (thm_fock_coxeter_parity_equivariance.2.2.2.2 g).2, χ.chi_cp]
  have hCPD : ∀ ψ, fockCP9 (fockHalfCoin9 ψ) = fockHalfCoin9 (fockCP9 ψ) :=
    globalOp9_cp_of_site_cp halfCoin9Family fun g ψ =>
      composeLines9_cp (lineHalfCoin9_comm_same_site (conjMatP g)) (fun l φ => by
        funext c; unfold fockCP9; rw [lineHalfCoin9Unit_op, lineHalfCoin9Unit_op]
        have hPA := (line_geom_facts.2.2.2.2.2 l).2.1; have hPB := (line_geom_facts.2.2.2.2.2 l).2.2
        have hFull : isFullLine9 ((cpConfig9 c).lookup g) l = isFullLine9 (c.lookup (conjMatP g)) (parityLine l) := by
          rw [lookup_cpConfig9]; unfold isFullLine9 cpFullDock9 conjFullDock9 parityFullDock9; rw [hPA, hPB]
          cases c.lookup (conjMatP g) (lineA (parityLine l)) <;> cases c.lookup (conjMatP g) (lineB (parityLine l)) <;> rfl
        have hLone : isLoneLine9 ((cpConfig9 c).lookup g) l = isLoneLine9 (c.lookup (conjMatP g)) (parityLine l) := by
          rw [lookup_cpConfig9]; unfold isLoneLine9 cpFullDock9 conjFullDock9 parityFullDock9; rw [hPA, hPB]
          cases c.lookup (conjMatP g) (lineA (parityLine l)) <;> cases c.lookup (conjMatP g) (lineB (parityLine l)) <;> rfl
        have hSwCP : swapLineSlotsConfig9 g l (cpConfig9 c) = cpConfig9 (swapLineSlotsConfig9 (conjMatP g) (parityLine l) c) := by
          unfold swapLineSlotsConfig9; rw [cpConfig9_setDock, conjMatP_involutive, lookup_cpConfig9]
          apply congrArg ((cpConfig9 c).setDock g); funext s; unfold swapLineSlotsDock9 cpFullDock9 conjFullDock9 parityFullDock9
          if hsA : s = lineA l then simp only [hsA, hPA, hPB, ite_true]
          else if hsB : s = lineB l then simp only [hsB, hPA, hPB, ite_eq_right (line_geom_facts.1 l).2.2.symm, ite_eq_right (line_geom_facts.1 (parityLine l)).2.2.symm, ite_true]
          else
            have hP1 : paritySlot s ≠ lineA (parityLine l) := fun e => hsA (by rw [← (line_geom_facts.2.2.2.2.1 s).1, e, ← hPA, (line_geom_facts.2.2.2.2.1 _).1])
            have hP2 : paritySlot s ≠ lineB (parityLine l) := fun e => hsB (by rw [← (line_geom_facts.2.2.2.2.1 s).1, e, ← hPB, (line_geom_facts.2.2.2.2.1 _).1])
            simp only [ite_eq_right hsA, ite_eq_right hsB, ite_eq_right hP1, ite_eq_right hP2]
        rw [hFull, hLone, hSwCP]) ψ
  have hCPK : ∀ ψ, fockCP9 (fockBounceK9 ψ) = fockBounceK9 (fockCP9 ψ) :=
    globalOp9_cp_of_site_cp bounceK9Family fun g ψ =>
      composeLines9_cp (lineBounceK9_comm_same_site (conjMatP g)) (fun l φ => by
        funext c; unfold fockCP9; rw [lineBounceK9Unit_op, lineBounceK9Unit_op]
        have hPA := (line_geom_facts.2.2.2.2.2 l).2.1; have hPB := (line_geom_facts.2.2.2.2.2 l).2.2
        have hOpp : isOppSignLine9 ((cpConfig9 c).lookup g) l = isOppSignLine9 (c.lookup (conjMatP g)) (parityLine l) := by
          rw [lookup_cpConfig9]; unfold isOppSignLine9 cpFullDock9 conjFullDock9 parityFullDock9; rw [hPA, hPB]
          cases c.lookup (conjMatP g) (lineA (parityLine l)) with
          | empty => cases c.lookup (conjMatP g) (lineB (parityLine l)) <;> rfl
          | occ sA _ => cases c.lookup (conjMatP g) (lineB (parityLine l)) with | empty => rfl | occ sB _ => cases sA <;> cases sB <;> rfl
        have hPermCP : lineBounceKPerm9 g l (cpConfig9 c) = cpConfig9 (lineBounceKPerm9 (conjMatP g) (parityLine l) c) := by
          unfold lineBounceKPerm9; rw [hOpp]; cases isOppSignLine9 (c.lookup (conjMatP g)) (parityLine l) with
          | false => rfl
          | true =>
            simp only [ite_true]; unfold swapLineSlotsConfig9; rw [cpConfig9_setDock, conjMatP_involutive, lookup_cpConfig9]
            apply congrArg ((cpConfig9 c).setDock g); funext s; unfold swapLineSlotsDock9 cpFullDock9 conjFullDock9 parityFullDock9
            if hsA : s = lineA l then simp only [hsA, hPA, hPB, ite_true]
            else if hsB : s = lineB l then simp only [hsB, hPA, hPB, ite_eq_right (line_geom_facts.1 l).2.2.symm, ite_eq_right (line_geom_facts.1 (parityLine l)).2.2.symm, ite_true]
            else
              have hP1 : paritySlot s ≠ lineA (parityLine l) := fun e => hsA (by rw [← (line_geom_facts.2.2.2.2.1 s).1, e, ← hPA, (line_geom_facts.2.2.2.2.1 _).1])
              have hP2 : paritySlot s ≠ lineB (parityLine l) := fun e => hsB (by rw [← (line_geom_facts.2.2.2.2.1 s).1, e, ← hPB, (line_geom_facts.2.2.2.2.1 _).1])
              simp only [ite_eq_right hsA, ite_eq_right hsB, ite_eq_right hP1, ite_eq_right hP2]
        rw [hOpp, hPermCP]) ψ
  have hCPMeet : ∀ ψ, fockCP9 (fockMeet9 ψ) = fockMeet9 (fockCP9 ψ) :=
    globalOp9_cp_of_site_cp meet9Family fun g ψ =>
      composeLines9_cp (lineMeet9_comm_same_site (conjMatP g)) (fun l φ => by
        funext c; unfold fockCP9; rw [lineMeet9Unit_op, lineMeet9Unit_op]
        have hPA := (line_geom_facts.2.2.2.2.2 l).2.1; have hPB := (line_geom_facts.2.2.2.2.2 l).2.2
        have hEqR : isSameSignEqRoleLine9 ((cpConfig9 c).lookup g) l = isSameSignEqRoleLine9 (c.lookup (conjMatP g)) (parityLine l) := by
          rw [lookup_cpConfig9]; unfold isSameSignEqRoleLine9 cpFullDock9 conjFullDock9 parityFullDock9; rw [hPA, hPB]
          cases c.lookup (conjMatP g) (lineA (parityLine l)) with
          | empty => cases c.lookup (conjMatP g) (lineB (parityLine l)) <;> rfl
          | occ sA rA => cases c.lookup (conjMatP g) (lineB (parityLine l)) with | empty => rfl | occ sB rB =>
            apply Bool.eq_iff_iff.mpr; simp only [decide_eq_true_eq]; cases sA <;> cases sB <;> simp [SlotState9.dual, Sign.dual]
        have hDiffR : isSameSignDiffRoleLine9 ((cpConfig9 c).lookup g) l = isSameSignDiffRoleLine9 (c.lookup (conjMatP g)) (parityLine l) := by
          rw [lookup_cpConfig9]; unfold isSameSignDiffRoleLine9 cpFullDock9 conjFullDock9 parityFullDock9; rw [hPA, hPB]
          cases c.lookup (conjMatP g) (lineA (parityLine l)) with
          | empty => cases c.lookup (conjMatP g) (lineB (parityLine l)) <;> rfl
          | occ sA rA => cases c.lookup (conjMatP g) (lineB (parityLine l)) with | empty => rfl | occ sB rB =>
            apply Bool.eq_iff_iff.mpr; simp only [decide_eq_true_eq]; cases sA <;> cases sB <;> simp [SlotState9.dual, Sign.dual]
        have hSwCP : swapLineRolesConfig9 g l (cpConfig9 c) = cpConfig9 (swapLineRolesConfig9 (conjMatP g) (parityLine l) c) := by
          unfold swapLineRolesConfig9; rw [cpConfig9_setDock, conjMatP_involutive, lookup_cpConfig9]
          apply congrArg ((cpConfig9 c).setDock g); funext s; unfold swapLineRolesDock9 cpFullDock9 conjFullDock9 parityFullDock9; rw [hPA, hPB]
          cases c.lookup (conjMatP g) (lineA (parityLine l)) with
          | empty => cases c.lookup (conjMatP g) (lineB (parityLine l)) <;> rfl
          | occ sA rA =>
            cases c.lookup (conjMatP g) (lineB (parityLine l)) with
            | empty => rfl
            | occ sB rB =>
              dsimp only [SlotState9.dual]
              if hsA : s = lineA l then simp only [hsA, hPA, ite_true]
              else if hsB : s = lineB l then simp only [hsB, hPB, ite_eq_right (line_geom_facts.1 l).2.2.symm, ite_eq_right (line_geom_facts.1 (parityLine l)).2.2.symm, ite_true]
              else
                have hP1 : paritySlot s ≠ lineA (parityLine l) := fun e => hsA (by rw [← (line_geom_facts.2.2.2.2.1 s).1, e, ← hPA, (line_geom_facts.2.2.2.2.1 _).1])
                have hP2 : paritySlot s ≠ lineB (parityLine l) := fun e => hsB (by rw [← (line_geom_facts.2.2.2.2.1 s).1, e, ← hPB, (line_geom_facts.2.2.2.2.1 _).1])
                simp only [ite_eq_right hsA, ite_eq_right hsB, ite_eq_right hP1, ite_eq_right hP2]
        rw [hEqR, hDiffR, hSwCP]) ψ
  have hCPMPair : ∀ ψ, fockCP9 (fockMPair9 ψ) = fockMPair9 (fockCP9 ψ) :=
    globalOp9_cp_of_site_cp mpair9Family fun g ψ => by
      funext c; unfold fockCP9 mpair9Family; dsimp only
      rw [siteMPair9Unit_op, siteMPair9Unit_op, lookup_cpConfig9, (cp_preserves_solePair9 (c.lookup (conjMatP g))).2.1]
      cases ha : isSoleIdentPairDock9 (c.lookup (conjMatP g)) with
      | false => simp only [ite_bool_false]
      | true =>
        simp only [ite_true]; congr 2
        have hPInv : ∀ m, parityLine (parityLine m) = m := fun m => (line_geom_facts.2.2.2.2.2 m).1
        rw [← sumFin12_bijection parityLine parityLine (fun m => ψ (moveSolePairConfig9 g m (cpConfig9 c))) hPInv hPInv]
        refine sumFin12_congr _ _ fun m => congrArg ψ ?_
        unfold moveSolePairConfig9; rw [cpConfig9_setDock, conjMatP_involutive, lookup_cpConfig9, (cp_preserves_solePair9 (c.lookup (conjMatP g))).2.2 m ha]
  have hCPCore : ∀ ψ, fockCP9 (fockScale2Core9 ψ) = fockScale2Core9 (fockCP9 ψ) := fun ψ => by
    change fockCP9 (fockMeet9 (fockMPair9 (fockBounceK9 ψ))) = fockMeet9 (fockMPair9 (fockBounceK9 (fockCP9 ψ)))
    rw [hCPMeet, hCPMPair, hCPK]
  have hCPTau : ∀ ψ, fockCP9 (fockTau9 ψ) = fockTau9 (fockCP9 ψ) := fun ψ => by
    funext c; unfold fockCP9 fockTau9; dsimp only; rw [(config9_symmetries c).2.2.2.2.2.2.2.2.1]
  have hTCPT := thm_palindromic_beat_T_CP_CPT
    fockStream9 fockStream9Dag (fockPhiOdd9 χ) (fockPhiOdd9Dag χ) fockHalfCoin9 fockHalfCoin9Dag
    fockScale2Core9 fockScale2Core9Dag fockTau9 fockCP9
    fockStream9Unit.rightInv fockTau9_involutive hTauS hTauPhi hTauD hTauCore
    fockCP9_involutive hCPS hCPPhi hCPD hCPCore hCPTau
  exact ⟨hLR, hTCPT⟩

end Vibe

end
