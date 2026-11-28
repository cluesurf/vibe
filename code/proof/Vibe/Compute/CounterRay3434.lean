import Vibe.Compute.ReversibleCounter3434

/-!
# Vibe Theory: The Counter Macros of `U_rev` on One Ray, for Every Counter Value

The counter machine of `code/compute/counter-ray.ts` runs on five integer lines glued at one origin cell. Each
line (a ray) is `ℤ`, every cell `n` has a plus port (streams to `n + 1`) and a minus port (streams to `n - 1`),
and one beat applies the line map `lineMap` of `Vibe.Compute.ReversibleCounter3434` on every cell, read as
(plus, minus), then streams. A counter of value `c` is one marker `M` (symbol 1) on the minus port of cell `2 c` at
even beats. The origin cell is driven by the controller: before `L` it may put a pulse on the plus port of cell 0
(a launch), and after `L` it takes what cell 0 sends to its minus port (an absorption, the symbol that would
otherwise land on the minus port of cell `-1`).

A configuration is a sparse list of particles (`Port`: cell, port, symbol). The headline theorems:

- `thm_counter_ray_sparse`: on a list with nonzero symbols and at most one particle per port, the list step
  `stepPorts` is the cell-local rule `rayStep` on `ℤ → Sym × Sym`, and it keeps that form;
  `thm_counter_ray_beat_sparse` does the same for the driven beat `beat` and `rayBeat`, and
  `thm_counter_ray_beats_sparse` for whole runs when every launch port is free.
- `thm_counter_ray_free`: free flight. Particles in pairwise distinct cells move one by one (`move1`), and
  `thm_counter_ray_kinematics` gives the moves: pulses `F G H P` go `+1`, returns `Fr Gr Hr` go `-1`, `M`
  bounces between (`2c`, minus) and (`2c + 1`, plus), and each walker repeats a 3-beat cycle moving one cell.
- `thm_counter_ray_shift`: the homogeneous step commutes with every translation of the line.
- `thm_counter_ray_inc` (every `c`): launch `F` at beat 0 and `G` at beat 6; `Fr` is absorbed at beat `4c`,
  `Gr` at beat `4c + 10`, nothing else is ever absorbed, and after the `4c + 11` beats of the macro the marker sits
  on the plus port of cell `2c + 3`; one more plain (odd) beat makes it the counter `c + 1`, `4c + 12` beats in
  all. The launch port is free at both launch beats.
- `thm_counter_ray_dec` (every `c ≥ 1`): launch `H` at beat 0 and `G` at beat 10; `Hr` is absorbed at beat
  `4c`, `Fr` at `4c + 6`, the macro is `4c + 7` beats, and with the plain odd beat the counter is `c - 1` after
  `4c + 8` beats.
- `thm_counter_ray_idle`: a lone marker returns every 2 beats under a plain origin, so an idle counter is
  unchanged by every even number of beats; both totals `4c + 12` and `4c + 8` are even.
- `thm_counter_ray_zero_test`: the minus port of cell 0 holds `M` at an even beat iff the counter is 0.

Beat convention: beat 0 of a macro is its launch beat (for a decrement that is the dispatch beat of the
controller itself, which launches `H` on the beat it reads the zero test), the macro proper is beats 0 to
`4c + 10` (INC) or `4c + 6` (DEC), and the plain odd exit beat after it is counted in the totals `4c + 12` and
`4c + 8`.

For `c < 5` (INC) and `1 ≤ c ≤ 5` (DEC) the run is checked by `decide +kernel`. For larger `c` it splits into
free flight to beat `2c`, the translate by `2c` of one fixed 9-beat collision window (checked once), and free
flight of the returns back to the origin.

Zero `sorry`, zero `axiom`, zero `native_decide`.
-/

set_option autoImplicit false

namespace Vibe

namespace Compute

namespace CounterRay3434

open ReversibleCounter3434

/-! ## Rays and sparse configurations -/

/-- A particle on a ray: its cell, its port (`plus` true for the plus port) and its symbol. -/
structure Port where
  pos : Int
  plus : Bool
  sym : Sym
  deriving DecidableEq, Repr

/-- A configuration of one ray: the (plus, minus) symbols of every cell. -/
abbrev Ray := Int → Sym × Sym

/-- One beat of the homogeneous rule on a ray: `L` on every cell, then the plus output of cell `n - 1` moves to
    the plus port of `n` and the minus output of cell `n + 1` to the minus port of `n`. -/
def rayStep (x : Ray) : Ray :=
  fun n => ((lineMap (x (n - 1)).1 (x (n - 1)).2).1, (lineMap (x (n + 1)).1 (x (n + 1)).2).2)

/-- The symbol on port `(n, s)` of a sparse list: the first particle there, 0 when none. -/
def portSym (ps : List Port) (n : Int) (s : Bool) : Sym :=
  match ps.find? (fun q => decide (q.pos = n) && q.plus == s) with
  | some q => q.sym
  | none => 0

/-- The ray configuration of a sparse list. -/
def toRay (ps : List Port) : Ray := fun n => (portSym ps n true, portSym ps n false)

/-- A sparse list proper: nonzero symbols, at most one particle on each port. -/
def Sparse (ps : List Port) : Prop :=
  (∀ p ∈ ps, p.sym ≠ 0) ∧ ∀ p ∈ ps, ∀ q ∈ ps, p.pos = q.pos → p.plus = q.plus → p = q

/-- Where a particle goes in one beat, given the symbol `b` on the other port of its cell: with a partner it
    keeps its port's output; alone it follows the one nonzero output. -/
def outPort (p : Port) (b : Sym) : Port :=
  let r := if p.plus then lineMap p.sym b else lineMap b p.sym
  if b = 0 then (if r.1 = 0 then ⟨p.pos - 1, false, r.2⟩ else ⟨p.pos + 1, true, r.1⟩)
  else if p.plus then ⟨p.pos + 1, true, r.1⟩ else ⟨p.pos - 1, false, r.2⟩

/-- The move of a lone particle. -/
def move1 (p : Port) : Port := outPort p 0

/-- One homogeneous beat of a sparse list. -/
def stepPorts (ps : List Port) : List Port := ps.map fun p => outPort p (portSym ps p.pos (!p.plus))

/-- Translation of a sparse list by `d` cells. -/
def shift (d : Int) (ps : List Port) : List Port := ps.map fun p => ⟨p.pos + d, p.plus, p.sym⟩

/-! ### Port lookups -/

private theorem portSym_cons (q : Port) (ps : List Port) (n : Int) (s : Bool) :
    portSym (q :: ps) n s = if q.pos = n ∧ q.plus = s then q.sym else portSym ps n s := by
  unfold portSym
  by_cases h1 : q.pos = n <;> by_cases h2 : q.plus = s <;> simp [h1, h2]

private theorem portSym_eq_of (l : List Port) (n : Int) (s : Bool) (x : Sym)
    (hall : ∀ q ∈ l, q.pos = n → q.plus = s → q.sym = x)
    (hex : x ≠ 0 → ∃ q ∈ l, q.pos = n ∧ q.plus = s) : portSym l n s = x := by
  induction l with
  | nil =>
    by_contra hx
    obtain ⟨q, hq, -⟩ := hex (Ne.symm hx)
    simp at hq
  | cons q l ih =>
    rw [portSym_cons]
    by_cases h : q.pos = n ∧ q.plus = s
    · simp only [h, and_self, ↓reduceIte]
      exact hall q (by simp) h.1 h.2
    · simp only [h, ↓reduceIte]
      apply ih (fun r hr => hall r (List.mem_cons_of_mem _ hr))
      intro hx
      obtain ⟨r, hr, h1, h2⟩ := hex hx
      rcases List.mem_cons.1 hr with rfl | hr
      · exact absurd ⟨h1, h2⟩ h
      · exact ⟨r, hr, h1, h2⟩

private theorem portSym_of_none (l : List Port) (n : Int) (s : Bool)
    (h : ∀ q ∈ l, ¬(q.pos = n ∧ q.plus = s)) : portSym l n s = 0 :=
  portSym_eq_of l n s 0 (fun q hq h1 h2 => absurd ⟨h1, h2⟩ (h q hq)) (fun h0 => absurd rfl h0)

private theorem portSym_of_mem (l : List Port) (hl : Sparse l) (p : Port) (hp : p ∈ l) :
    portSym l p.pos p.plus = p.sym :=
  portSym_eq_of l _ _ _ (fun q hq h1 h2 => by rw [hl.2 q hq p hp h1 h2]) (fun _ => ⟨p, hp, rfl, rfl⟩)

private theorem exists_of_portSym (l : List Port) (n : Int) (s : Bool) (h : portSym l n s ≠ 0) :
    ∃ q ∈ l, q.pos = n ∧ q.plus = s ∧ q.sym = portSym l n s := by
  unfold portSym at h ⊢
  cases hf : l.find? (fun q => decide (q.pos = n) && q.plus == s) with
  | none => rw [hf] at h; exact absurd rfl h
  | some q =>
    have hq := List.find?_some hf
    simp only [Bool.and_eq_true, decide_eq_true_eq, beq_iff_eq] at hq
    exact ⟨q, List.mem_of_find?_eq_some hf, hq.1, hq.2, rfl⟩

/-! ### The list step is the ray step -/

/-- The image of the particle on port `s` of cell `m` whose cell holds `(a, b)`. -/
private def cellOut (s : Bool) (m : Int) (a b : Sym) : Port :=
  if s then
    (if b = 0 ∧ (lineMap a b).1 = 0 then ⟨m - 1, false, (lineMap a b).2⟩ else ⟨m + 1, true, (lineMap a b).1⟩)
  else
    (if a ≠ 0 ∨ (lineMap a b).1 = 0 then ⟨m - 1, false, (lineMap a b).2⟩ else ⟨m + 1, true, (lineMap a b).1⟩)

private theorem outPort_mem (ps : List Port) (hs : Sparse ps) (p : Port) (hp : p ∈ ps) :
    outPort p (portSym ps p.pos (!p.plus)) =
      cellOut p.plus p.pos (portSym ps p.pos true) (portSym ps p.pos false) := by
  have h := portSym_of_mem ps hs p hp
  obtain ⟨m, s, x⟩ := p
  cases s
  · simp only at h ⊢
    rw [h]
    unfold outPort cellOut
    by_cases ha : portSym ps m true = 0 <;> simp [ha]
  · simp only at h ⊢
    rw [h]
    unfold outPort cellOut
    by_cases hb : portSym ps m false = 0 <;> simp [hb]

private theorem cellOut_plus (s : Bool) (m : Int) (a b : Sym) (h : (cellOut s m a b).plus = true) :
    (cellOut s m a b).pos = m + 1 ∧ (cellOut s m a b).sym = (lineMap a b).1 := by
  unfold cellOut at h ⊢
  split_ifs at h ⊢ <;> simp_all

private theorem cellOut_minus (s : Bool) (m : Int) (a b : Sym) (h : (cellOut s m a b).plus = false) :
    (cellOut s m a b).pos = m - 1 ∧ (cellOut s m a b).sym = (lineMap a b).2 := by
  unfold cellOut at h ⊢
  split_ifs at h ⊢ <;> simp_all

private theorem occ_pair : ∀ a b : Sym, (a ≠ 0 ∨ b ≠ 0) → (lineMap a b).1 ≠ 0 ∨ (lineMap a b).2 ≠ 0 := by
  decide +kernel

private theorem one_out : ∀ a b : Sym, (a = 0 ∨ b = 0) → (lineMap a b).2 ≠ 0 → (lineMap a b).1 = 0 := by
  decide +kernel

private theorem two_out : ∀ a b : Sym, a ≠ 0 → b ≠ 0 → (lineMap a b).1 ≠ 0 ∧ (lineMap a b).2 ≠ 0 := by
  decide +kernel

private theorem lineMap_zero : lineMap 0 0 = (0, 0) := by decide +kernel

private theorem out_mem (ps : List Port) (p : Port) (hp : p ∈ ps) :
    outPort p (portSym ps p.pos (!p.plus)) ∈ stepPorts ps := List.mem_map.2 ⟨p, hp, rfl⟩

private theorem step_plus (ps : List Port) (hs : Sparse ps) (n : Int) :
    portSym (stepPorts ps) n true = (lineMap (portSym ps (n - 1) true) (portSym ps (n - 1) false)).1 := by
  apply portSym_eq_of
  · intro q hq h1 h2
    obtain ⟨p, hp, rfl⟩ := List.mem_map.1 hq
    rw [outPort_mem ps hs p hp] at h1 h2 ⊢
    obtain ⟨e1, e2⟩ := cellOut_plus _ _ _ _ h2
    rw [e2, show n - 1 = p.pos by omega]
  · intro hx
    by_cases hA : portSym ps (n - 1) true = 0
    · have hB : portSym ps (n - 1) false ≠ 0 := by
        intro hB; rw [hA, hB, lineMap_zero] at hx; exact hx rfl
      obtain ⟨p, hp, h1, h2, -⟩ := exists_of_portSym ps _ _ hB
      refine ⟨_, out_mem ps p hp, ?_⟩
      rw [outPort_mem ps hs p hp, h1, h2]
      rw [hA] at hx
      unfold cellOut
      simp [hA, hx]
    · obtain ⟨p, hp, h1, h2, -⟩ := exists_of_portSym ps _ _ hA
      refine ⟨_, out_mem ps p hp, ?_⟩
      rw [outPort_mem ps hs p hp, h1, h2]
      unfold cellOut
      simp [hx]

private theorem step_minus (ps : List Port) (hs : Sparse ps) (n : Int) :
    portSym (stepPorts ps) n false = (lineMap (portSym ps (n + 1) true) (portSym ps (n + 1) false)).2 := by
  apply portSym_eq_of
  · intro q hq h1 h2
    obtain ⟨p, hp, rfl⟩ := List.mem_map.1 hq
    rw [outPort_mem ps hs p hp] at h1 h2 ⊢
    obtain ⟨e1, e2⟩ := cellOut_minus _ _ _ _ h2
    rw [e2, show n + 1 = p.pos by omega]
  · intro hx
    by_cases hB : portSym ps (n + 1) false = 0
    · have hA : portSym ps (n + 1) true ≠ 0 := by
        intro hA; rw [hA, hB, lineMap_zero] at hx; exact hx rfl
      have h0 := one_out _ _ (Or.inr hB) hx
      rw [hB] at h0
      obtain ⟨p, hp, h1, h2, -⟩ := exists_of_portSym ps _ _ hA
      refine ⟨_, out_mem ps p hp, ?_⟩
      rw [outPort_mem ps hs p hp, h1, h2]
      unfold cellOut
      simp [hB, h0]
    · obtain ⟨p, hp, h1, h2, -⟩ := exists_of_portSym ps _ _ hB
      refine ⟨_, out_mem ps p hp, ?_⟩
      rw [outPort_mem ps hs p hp, h1, h2]
      unfold cellOut
      by_cases hA : portSym ps (n + 1) true = 0
      · have h0 := one_out _ _ (Or.inl hA) hx
        simp [h0]
      · simp [hA]

private theorem own_ne (ps : List Port) (hs : Sparse ps) (p : Port) (hp : p ∈ ps) :
    portSym ps p.pos p.plus ≠ 0 := by
  rw [portSym_of_mem ps hs p hp]; exact hs.1 p hp

private theorem cellOut_sym (s : Bool) (m : Int) (a b : Sym) : (cellOut s m a b).sym = (cellOut s 0 a b).sym := by
  unfold cellOut; split_ifs <;> rfl

private theorem cellOut_plusf (s : Bool) (m : Int) (a b : Sym) :
    (cellOut s m a b).plus = (cellOut s 0 a b).plus := by
  unfold cellOut; split_ifs <;> rfl

private theorem cellOut_sym_ne :
    ∀ (s : Bool) (a b : Sym), (if s then a ≠ 0 else b ≠ 0) → (cellOut s 0 a b).sym ≠ 0 := by
  decide +kernel

private theorem cellOut_two :
    ∀ a b : Sym, a ≠ 0 → b ≠ 0 → (cellOut true 0 a b).plus = true ∧ (cellOut false 0 a b).plus = false := by
  decide +kernel

private theorem step_sparse (ps : List Port) (hs : Sparse ps) : Sparse (stepPorts ps) := by
  refine ⟨?_, ?_⟩
  · intro q hq
    obtain ⟨p, hp, rfl⟩ := List.mem_map.1 hq
    rw [outPort_mem ps hs p hp, cellOut_sym]
    apply cellOut_sym_ne
    have hown := own_ne ps hs p hp
    cases hpl : p.plus <;> rw [hpl] at hown <;> simpa using hown
  · intro q1 hq1 q2 hq2 hpos hpl
    obtain ⟨p1, hp1, rfl⟩ := List.mem_map.1 hq1
    obtain ⟨p2, hp2, rfl⟩ := List.mem_map.1 hq2
    rw [outPort_mem ps hs p1 hp1, outPort_mem ps hs p2 hp2] at hpos hpl ⊢
    have hcell : p1.pos = p2.pos := by
      cases h : (cellOut p1.plus p1.pos (portSym ps p1.pos true) (portSym ps p1.pos false)).plus
      · have := (cellOut_minus _ _ _ _ h).1; have := (cellOut_minus _ _ _ _ (hpl ▸ h)).1; omega
      · have := (cellOut_plus _ _ _ _ h).1; have := (cellOut_plus _ _ _ _ (hpl ▸ h)).1; omega
    by_cases hsame : p1.plus = p2.plus
    · rw [hs.2 p1 hp1 p2 hp2 hcell hsame]
    · exfalso
      have o1 := own_ne ps hs p1 hp1
      have o2 := own_ne ps hs p2 hp2
      rw [← hcell] at o2 hpl
      rw [cellOut_plusf p1.plus, cellOut_plusf p2.plus] at hpl
      have hAB : portSym ps p1.pos true ≠ 0 ∧ portSym ps p1.pos false ≠ 0 := by
        cases h1 : p1.plus <;> cases h2 : p2.plus <;> simp_all
      have h3 := cellOut_two _ _ hAB.1 hAB.2
      cases h1 : p1.plus <;> cases h2 : p2.plus <;> rw [h1, h2] at hpl <;> rw [h1, h2] at hsame <;>
        simp only [h3.1, h3.2, Bool.false_eq_true, Bool.true_eq_false, not_true_eq_false] at hpl hsame

/-- Headline: on a sparse list (nonzero symbols, one particle per port at most), the list step is the
    cell-local ray step, and the result is again a sparse list. -/
theorem thm_counter_ray_sparse (ps : List Port) (hs : Sparse ps) :
    rayStep (toRay ps) = toRay (stepPorts ps) ∧ Sparse (stepPorts ps) := by
  refine ⟨?_, step_sparse ps hs⟩
  funext n
  simp only [rayStep, toRay, step_plus ps hs, step_minus ps hs]

/-! ## Free flight and translation -/

/-- Headline (free flight): particles in pairwise distinct cells move one by one. -/
theorem thm_counter_ray_free (ps : List Port) (h : ps.Pairwise fun p q => p.pos ≠ q.pos) :
    stepPorts ps = ps.map move1 := by
  have : Std.Symm (fun p q : Port => p.pos ≠ q.pos) := ⟨fun _ _ h => Ne.symm h⟩
  unfold stepPorts
  apply List.map_congr_left
  intro p hp
  have : portSym ps p.pos (!p.plus) = 0 := by
    apply portSym_of_none
    rintro q hq ⟨h1, h2⟩
    have hne : q ≠ p := by
      intro e; subst e; cases hq' : q.plus <;> simp_all
    exact (h.forall hq hp hne) h1
  rw [this]
  rfl

private theorem move1_plus (n : Int) (s a b : Sym) (h : lineMap s 0 = (a, b)) :
    move1 ⟨n, true, s⟩ = if a = 0 then ⟨n - 1, false, b⟩ else ⟨n + 1, true, a⟩ := by
  simp [move1, outPort, h]

private theorem move1_minus (n : Int) (s a b : Sym) (h : lineMap 0 s = (a, b)) :
    move1 ⟨n, false, s⟩ = if a = 0 then ⟨n - 1, false, b⟩ else ⟨n + 1, true, a⟩ := by
  simp [move1, outPort, h]

@[simp] private theorem move1_F (n : Int) : move1 ⟨n, true, 5⟩ = ⟨n + 1, true, 5⟩ := by
  rw [move1_plus n 5 5 0 (by decide +kernel)]; rfl
@[simp] private theorem move1_G (n : Int) : move1 ⟨n, true, 6⟩ = ⟨n + 1, true, 6⟩ := by
  rw [move1_plus n 6 6 0 (by decide +kernel)]; rfl
@[simp] private theorem move1_H (n : Int) : move1 ⟨n, true, 7⟩ = ⟨n + 1, true, 7⟩ := by
  rw [move1_plus n 7 7 0 (by decide +kernel)]; rfl
@[simp] private theorem move1_P (n : Int) : move1 ⟨n, true, 11⟩ = ⟨n + 1, true, 11⟩ := by
  rw [move1_plus n 11 11 0 (by decide +kernel)]; rfl
@[simp] private theorem move1_Fr (n : Int) : move1 ⟨n, false, 8⟩ = ⟨n - 1, false, 8⟩ := by
  rw [move1_minus n 8 0 8 (by decide +kernel)]; rfl
@[simp] private theorem move1_Gr (n : Int) : move1 ⟨n, false, 9⟩ = ⟨n - 1, false, 9⟩ := by
  rw [move1_minus n 9 0 9 (by decide +kernel)]; rfl
@[simp] private theorem move1_Hr (n : Int) : move1 ⟨n, false, 10⟩ = ⟨n - 1, false, 10⟩ := by
  rw [move1_minus n 10 0 10 (by decide +kernel)]; rfl
@[simp] private theorem move1_M_minus (n : Int) : move1 ⟨n, false, 1⟩ = ⟨n + 1, true, 1⟩ := by
  rw [move1_minus n 1 1 0 (by decide +kernel)]; rfl
@[simp] private theorem move1_M_plus (n : Int) : move1 ⟨n, true, 1⟩ = ⟨n - 1, false, 1⟩ := by
  rw [move1_plus n 1 0 1 (by decide +kernel)]; rfl
private theorem move1_W0_plus (n : Int) : move1 ⟨n, true, 2⟩ = ⟨n - 1, false, 3⟩ := by
  rw [move1_plus n 2 0 3 (by decide +kernel)]; rfl
private theorem move1_W1_minus (n : Int) : move1 ⟨n, false, 3⟩ = ⟨n + 1, true, 4⟩ := by
  rw [move1_minus n 3 4 0 (by decide +kernel)]; rfl
private theorem move1_W2_plus (n : Int) : move1 ⟨n, true, 4⟩ = ⟨n + 1, true, 2⟩ := by
  rw [move1_plus n 4 2 0 (by decide +kernel)]; rfl
private theorem move1_W1_plus (n : Int) : move1 ⟨n, true, 3⟩ = ⟨n - 1, false, 4⟩ := by
  rw [move1_plus n 3 0 4 (by decide +kernel)]; rfl
private theorem move1_W2_minus (n : Int) : move1 ⟨n, false, 4⟩ = ⟨n - 1, false, 2⟩ := by
  rw [move1_minus n 4 0 2 (by decide +kernel)]; rfl
private theorem move1_W0_minus (n : Int) : move1 ⟨n, false, 2⟩ = ⟨n + 1, true, 3⟩ := by
  rw [move1_minus n 2 3 0 (by decide +kernel)]; rfl

/-- Headline: the lone-particle moves. Pulses `F G H P` (5, 6, 7, 11) on a plus port go `+1`, returns
    `Fr Gr Hr` (8, 9, 10) on a minus port go `-1`, `M` bounces between (`n`, minus) and (`n + 1`, plus), the walker
    `W0` on a plus port is back on a plus port one cell further after 3 beats, and `W1` on a plus port one cell
    back. -/
theorem thm_counter_ray_kinematics :
    (∀ (n : Int) (s : Sym), s = 5 ∨ s = 6 ∨ s = 7 ∨ s = 11 → move1 ⟨n, true, s⟩ = ⟨n + 1, true, s⟩) ∧
    (∀ (n : Int) (s : Sym), s = 8 ∨ s = 9 ∨ s = 10 → move1 ⟨n, false, s⟩ = ⟨n - 1, false, s⟩) ∧
    (∀ n : Int, move1 ⟨n, false, 1⟩ = ⟨n + 1, true, 1⟩ ∧ move1 ⟨n + 1, true, 1⟩ = ⟨n, false, 1⟩) ∧
    (∀ n : Int, move1^[3] ⟨n, true, 2⟩ = ⟨n + 1, true, 2⟩) ∧
    (∀ n : Int, move1^[3] ⟨n, true, 3⟩ = ⟨n - 1, true, 3⟩) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · rintro n s (rfl | rfl | rfl | rfl) <;> simp
  · rintro n s (rfl | rfl | rfl) <;> simp
  · intro n; simp
  · intro n
    simp only [Function.iterate_succ, Function.iterate_zero, Function.comp_apply, id]
    rw [move1_W0_plus, move1_W1_minus, move1_W2_plus]
    simp
  · intro n
    simp only [Function.iterate_succ, Function.iterate_zero, Function.comp_apply, id]
    rw [move1_W1_plus, move1_W2_minus, move1_W0_minus]
    simp only [Port.mk.injEq, and_true]
    omega

private theorem portSym_shift (d n : Int) (s : Bool) (ps : List Port) :
    portSym (shift d ps) (n + d) s = portSym ps n s := by
  unfold portSym shift
  rw [List.find?_map]
  have : ((fun q : Port => decide (q.pos = n + d) && q.plus == s) ∘ fun p : Port => (⟨p.pos + d, p.plus, p.sym⟩ : Port)) =
      fun q => decide (q.pos = n) && q.plus == s := by
    funext q; simp
  rw [this]
  cases List.find? _ ps <;> rfl

private theorem outPort_shift (p : Port) (d : Int) (b : Sym) :
    outPort ⟨p.pos + d, p.plus, p.sym⟩ b = ⟨(outPort p b).pos + d, (outPort p b).plus, (outPort p b).sym⟩ := by
  obtain ⟨m, s, x⟩ := p
  unfold outPort
  dsimp only
  split_ifs <;> simp only [Port.mk.injEq, and_true] <;> omega

/-- Headline (translation): the homogeneous step commutes with every shift of the line, on sparse lists and on
    ray configurations. -/
theorem thm_counter_ray_shift :
    (∀ (d : Int) (ps : List Port), stepPorts (shift d ps) = shift d (stepPorts ps)) ∧
    (∀ (d : Int) (x : Ray), rayStep (fun n => x (n + d)) = fun n => rayStep x (n + d)) := by
  refine ⟨fun d ps => ?_, fun d x => ?_⟩
  · unfold stepPorts
    simp only [shift, List.map_map]
    apply List.map_congr_left
    intro p _
    simp only [Function.comp_apply]
    have := portSym_shift d p.pos (!p.plus) ps
    unfold shift at this
    rw [this, outPort_shift]
  · funext n
    simp only [rayStep]
    rw [show n - 1 + d = n + d - 1 by omega, show n + 1 + d = n + d + 1 by omega]

/-! ## The driven origin -/

/-- The launch: `inj` on the plus port of cell 0 (none when `inj = 0`). -/
def launch (inj : Sym) (ps : List Port) : List Port := if inj = 0 then ps else ⟨0, true, inj⟩ :: ps

/-- Whether a particle stays on the ray: everything except the minus port of cell `-1`. -/
def keep (q : Port) : Bool := !(decide (q.pos = -1) && !q.plus)

/-- One beat with a driven origin: launch `inj`, step, and absorb what cell 0 sends to its minus port (the
    particle that lands on the minus port of cell `-1`); returns the new list and the absorbed symbol (0 when
    none). -/
def beat (inj : Sym) (ps : List Port) : List Port × Sym :=
  ((stepPorts (launch inj ps)).filter keep, portSym (stepPorts (launch inj ps)) (-1) false)

/-- `k` driven beats from beat `t` under the launch schedule `sched`: the final list and the absorbed symbol of
    each beat. -/
def beats (sched : Nat → Sym) : Nat → Nat → List Port → List Port × List Sym
  | _, 0, ps => (ps, [])
  | t, k + 1, ps =>
    let r := beat (sched t) ps
    let s := beats sched (t + 1) k r.1
    (s.1, r.2 :: s.2)

/-- The same beat on a ray configuration. -/
def rayBeat (inj : Sym) (x : Ray) : Ray × Sym :=
  let x' : Ray := fun n => if n = 0 ∧ inj ≠ 0 then (inj, (x 0).2) else x n
  let y := rayStep x'
  (fun n => if n = -1 then ((y n).1, 0) else y n, (y (-1)).2)

/-- `k` driven beats on a ray configuration. -/
def rayBeats (sched : Nat → Sym) : Nat → Nat → Ray → Ray × List Sym
  | _, 0, x => (x, [])
  | t, k + 1, x =>
    let r := rayBeat (sched t) x
    let s := rayBeats sched (t + 1) k r.1
    (s.1, r.2 :: s.2)

private theorem launch_sparse (inj : Sym) (ps : List Port) (hs : Sparse ps)
    (hfree : inj = 0 ∨ portSym ps 0 true = 0) :
    Sparse (launch inj ps) ∧ toRay (launch inj ps) = fun n => if n = 0 ∧ inj ≠ 0 then (inj, (toRay ps 0).2) else toRay ps n := by
  unfold launch
  by_cases hi : inj = 0
  · refine ⟨by simpa [hi] using hs, ?_⟩
    funext n
    simp [hi]
  · have h0 : portSym ps 0 true = 0 := hfree.resolve_left hi
    simp only [hi, ↓reduceIte]
    refine ⟨⟨?_, ?_⟩, ?_⟩
    · intro p hp
      rcases List.mem_cons.1 hp with rfl | hp
      · exact hi
      · exact hs.1 p hp
    · have hno : ∀ p ∈ ps, ¬(p.pos = 0 ∧ p.plus = true) := by
        rintro p hp ⟨h1, h2⟩
        have := portSym_of_mem ps hs p hp
        rw [h1, h2, h0] at this
        exact hs.1 p hp this.symm
      intro p hp q hq h1 h2
      rcases List.mem_cons.1 hp with rfl | hp <;> rcases List.mem_cons.1 hq with rfl | hq
      · rfl
      · exact absurd ⟨h1.symm, h2.symm⟩ (hno q hq)
      · exact absurd ⟨h1, h2⟩ (hno p hp)
      · exact hs.2 p hp q hq h1 h2
    · funext n
      simp only [toRay, portSym_cons, hi, ne_eq, not_false_eq_true, and_true]
      by_cases hn : n = 0
      · subst hn; simp
      · simp [hn, Ne.symm hn]

private theorem filter_sparse (qs : List Port) (hs : Sparse qs) :
    Sparse (qs.filter keep) ∧
      toRay (qs.filter keep) = fun n => if n = -1 then ((toRay qs n).1, 0) else toRay qs n := by
  refine ⟨⟨fun p hp => hs.1 p (List.mem_filter.1 hp).1,
    fun p hp q hq => hs.2 p (List.mem_filter.1 hp).1 q (List.mem_filter.1 hq).1⟩, ?_⟩
  have key : ∀ n s, portSym (qs.filter keep) n s = if n = -1 ∧ s = false then 0 else portSym qs n s := by
    intro n s
    by_cases h : n = -1 ∧ s = false
    · simp only [h, and_self, ↓reduceIte]
      apply portSym_of_none
      rintro q hq ⟨h1, h2⟩
      have := (List.mem_filter.1 hq).2
      simp [keep, h1, h2] at this
    · simp only [h, ↓reduceIte]
      apply portSym_eq_of
      · intro q hq h1 h2
        have := portSym_of_mem qs hs q (List.mem_filter.1 hq).1
        rw [h1, h2] at this
        exact this.symm
      · intro hx
        obtain ⟨q, hq, h1, h2, -⟩ := exists_of_portSym qs n s hx
        refine ⟨q, List.mem_filter.2 ⟨hq, ?_⟩, h1, h2⟩
        have : ¬(q.pos = -1 ∧ q.plus = false) := by rw [h1, h2]; exact h
        cases hq' : q.plus <;> simp_all [keep]
  funext n
  simp only [toRay, key]
  by_cases hn : n = -1 <;> simp [hn]

/-- Headline: on a sparse list whose launch port is free (when it launches), the driven list beat is the driven
    ray beat, and the result is again sparse. -/
theorem thm_counter_ray_beat_sparse (inj : Sym) (ps : List Port) (hs : Sparse ps)
    (hfree : inj = 0 ∨ portSym ps 0 true = 0) :
    rayBeat inj (toRay ps) = (toRay (beat inj ps).1, (beat inj ps).2) ∧ Sparse (beat inj ps).1 := by
  obtain ⟨hl, hlr⟩ := launch_sparse inj ps hs hfree
  obtain ⟨hst, hss⟩ := thm_counter_ray_sparse _ hl
  obtain ⟨hf, hfr⟩ := filter_sparse _ hss
  refine ⟨?_, hf⟩
  unfold rayBeat beat
  simp only
  rw [← hlr, hst, hfr]
  rfl

/-- Headline: `k` driven list beats are `k` driven ray beats, from a sparse list whose launch port is free at
    every beat that launches. -/
theorem thm_counter_ray_beats_sparse (sched : Nat → Sym) (t k : Nat) (ps : List Port) (hs : Sparse ps)
    (hfree : ∀ i < k, sched (t + i) = 0 ∨ portSym (beats sched t i ps).1 0 true = 0) :
    rayBeats sched t k (toRay ps) = (toRay (beats sched t k ps).1, (beats sched t k ps).2) := by
  induction k generalizing t ps with
  | zero => rfl
  | succ k ih =>
    have h0 := hfree 0 (by omega)
    simp only [Nat.add_zero, beats] at h0
    obtain ⟨e, hs'⟩ := thm_counter_ray_beat_sparse (sched t) ps hs h0
    simp only [rayBeats, beats, e]
    rw [ih (t + 1) _ hs']
    intro i hi
    have := hfree (i + 1) (by omega)
    rwa [show t + (i + 1) = t + 1 + i by omega] at this

/-! ## Runs as phases -/

/-- `k` beats from beat `t` take `ps` to `qs` and absorb `f (t + i)` at beat `t + i`. -/
def Runs (sched f : Nat → Sym) (t k : Nat) (ps qs : List Port) : Prop :=
  beats sched t k ps = (qs, (List.range k).map fun i => f (t + i))

private theorem runs_phase (sched f : Nat → Sym) (t0 k : Nat) (S : Nat → List Port)
    (h : ∀ t, t0 ≤ t → t < t0 + k → beat (sched t) (S t) = (S (t + 1), f t)) :
    Runs sched f t0 k (S t0) (S (t0 + k)) := by
  induction k generalizing t0 with
  | zero => rfl
  | succ k ih =>
    have h0 := h t0 (le_refl _) (by omega)
    have ih' := ih (t0 + 1) (fun t h1 h2 => h t (by omega) (by omega))
    unfold Runs at ih' ⊢
    simp only [beats, h0, ih']
    rw [show t0 + 1 + k = t0 + (k + 1) by omega, List.range_succ_eq_map]
    simp only [List.map_cons, List.map_map, Nat.add_zero, Prod.mk.injEq, List.cons.injEq, true_and]
    apply List.map_congr_left
    intro i _
    simp only [Function.comp_apply, Nat.succ_eq_add_one]
    rw [show t0 + 1 + i = t0 + (i + 1) by omega]

private theorem beats_add (sched : Nat → Sym) (t a b : Nat) (ps : List Port) :
    beats sched t (a + b) ps =
      ((beats sched (t + a) b (beats sched t a ps).1).1,
        (beats sched t a ps).2 ++ (beats sched (t + a) b (beats sched t a ps).1).2) := by
  induction a generalizing t ps with
  | zero => simp [beats]
  | succ a ih =>
    rw [show a + 1 + b = (a + b) + 1 by omega]
    simp only [beats, ih, List.cons_append]
    rw [show t + 1 + a = t + (a + 1) by omega]

private theorem runs_chain {sched f : Nat → Sym} {t t' a b : Nat} {ps qs rs : List Port}
    (h1 : Runs sched f t a ps qs) (h2 : Runs sched f t' b qs rs) (ht : t' = t + a) :
    Runs sched f t (a + b) ps rs := by
  subst ht
  unfold Runs at h1 h2 ⊢
  rw [beats_add, h1]
  simp only [h2, List.range_add, List.map_append, List.map_map]
  congr 2
  apply List.map_congr_left
  intro i _
  simp only [Function.comp_apply, Nat.add_assoc]

private theorem runs_congr {sched f : Nat → Sym} {t k k' : Nat} {ps ps' qs qs' : List Port}
    (h : Runs sched f t k ps qs) (hk : k' = k) (hp : ps' = ps) (hq : qs' = qs) : Runs sched f t k' ps' qs' := by
  subst hk hp hq; exact h

private theorem runs_one {sched f : Nat → Sym} {t : Nat} {ps qs : List Port}
    (h : beat (sched t) ps = (qs, f t)) : Runs sched f t 1 ps qs := by
  unfold Runs
  simp [beats, h]

private theorem launch_zero (ps : List Port) : launch 0 ps = ps := by simp [launch]

private theorem launch_ne (s : Sym) (ps : List Port) (h : s ≠ 0) : launch s ps = ⟨0, true, s⟩ :: ps := by
  simp [launch, h]

private theorem beat_free (inj : Sym) (ps qs : List Port)
    (hfree : (launch inj ps).Pairwise fun p q => p.pos ≠ q.pos)
    (hmap : (launch inj ps).map move1 = qs) (hpos : ∀ q ∈ qs, 0 ≤ q.pos) :
    beat inj ps = (qs, 0) := by
  unfold beat
  rw [thm_counter_ray_free _ hfree, hmap]
  refine Prod.ext ?_ ?_
  · apply List.filter_eq_self.2
    intro q hq
    have : q.pos ≠ -1 := by have := hpos q hq; omega
    simp [keep, this]
  · apply portSym_of_none
    rintro q hq ⟨h, -⟩
    have := hpos q hq
    omega

private theorem beat_absorb (inj : Sym) (ps qs : List Port) (a : Sym)
    (hfree : (launch inj ps).Pairwise fun p q => p.pos ≠ q.pos)
    (hmap : (launch inj ps).map move1 = qs ++ [⟨-1, false, a⟩]) (hpos : ∀ q ∈ qs, 0 ≤ q.pos) :
    beat inj ps = (qs, a) := by
  unfold beat
  rw [thm_counter_ray_free _ hfree, hmap]
  refine Prod.ext ?_ ?_
  · rw [List.filter_append]
    have h1 : qs.filter keep = qs := List.filter_eq_self.2 (fun q hq => by
      have : q.pos ≠ -1 := by have := hpos q hq; omega
      simp [keep, this])
    simp [h1, keep]
  · apply portSym_eq_of
    · intro q hq h1 h2
      rcases List.mem_append.1 hq with hq | hq
      · have := hpos q hq; omega
      · simp only [List.mem_singleton] at hq; rw [hq]
    · intro _; exact ⟨⟨-1, false, a⟩, by simp, rfl, rfl⟩

private theorem pw2 (a b : Port) (h : a.pos ≠ b.pos) : [a, b].Pairwise fun p q => p.pos ≠ q.pos := by
  simp [h]

private theorem pw3 (a b c : Port) (h1 : a.pos ≠ b.pos) (h2 : a.pos ≠ c.pos) (h3 : b.pos ≠ c.pos) :
    [a, b, c].Pairwise fun p q => p.pos ≠ q.pos := by
  simp [h1, h2, h3]

private theorem runs_window (sched f : Nat → Sym) (W : List Port) (d : Int) (t0 k : Nat)
    (hs : ∀ i < k, sched (t0 + i) = 0) (hf : ∀ i < k, f (t0 + i) = 0)
    (hpos : ∀ i < k, ∀ q ∈ stepPorts^[i + 1] W, 0 ≤ q.pos + d) :
    Runs sched f t0 k (shift d W) (shift d (stepPorts^[k] W)) := by
  have := runs_phase sched f t0 k (fun t => shift d (stepPorts^[t - t0] W)) (by
    intro t h1 h2
    obtain ⟨i, rfl⟩ : ∃ i, t = t0 + i := ⟨t - t0, by omega⟩
    have hi : i < k := by omega
    simp only [Nat.add_sub_cancel_left, show t0 + i + 1 - t0 = i + 1 by omega]
    rw [hs i hi, hf i hi]
    unfold beat
    rw [launch_zero, thm_counter_ray_shift.1, ← Function.iterate_succ_apply' stepPorts i W]
    have hp : ∀ q ∈ shift d (stepPorts^[i + 1] W), 0 ≤ q.pos := by
      intro q hq
      obtain ⟨p, hp, rfl⟩ := List.mem_map.1 hq
      exact hpos i hi p hp
    refine Prod.ext ?_ ?_
    · apply List.filter_eq_self.2
      intro q hq
      have : q.pos ≠ -1 := by have := hp q hq; omega
      simp [keep, this]
    · apply portSym_of_none
      rintro q hq ⟨h, -⟩
      have := hp q hq
      omega)
  simpa only [Nat.sub_self, Function.iterate_zero, id, Nat.add_sub_cancel_left] using this

/-! ## Counters and macros -/

/-- A counter of value `c` at an even beat: `M` on the minus port of cell `2 c`. -/
def counter (c : Nat) : List Port := [⟨2 * (c : Int), false, 1⟩]

/-- The marker of a counter at cell `b` at beat `t`: (`b`, minus) at even beats, (`b + 1`, plus) at odd. -/
def marker (b : Int) (t : Nat) : Port := if t % 2 = 0 then ⟨b, false, 1⟩ else ⟨b + 1, true, 1⟩

/-- The INC launch schedule: `F` at beat 0, `G` at beat 6. -/
def incLaunch (t : Nat) : Sym := if t = 0 then 5 else if t = 6 then 6 else 0

/-- The DEC launch schedule: `H` at beat 0, `G` at beat 10. -/
def decLaunch (t : Nat) : Sym := if t = 0 then 7 else if t = 10 then 6 else 0

/-- What INC absorbs at each beat: `Fr` at `4c`, `Gr` at `4c + 10`, nothing else. -/
def incAbsorb (c t : Nat) : Sym := if t = 4 * c then 8 else if t = 4 * c + 10 then 9 else 0

/-- What DEC absorbs at each beat: `Hr` at `4c`, `Fr` at `4c + 6`, nothing else. -/
def decAbsorb (c t : Nat) : Sym := if t = 4 * c then 10 else if t = 4 * c + 6 then 8 else 0

/-- The INC collision window at beat `2c`, translated to cell 0: `G`, `F`, and the marker. -/
def incWindow : List Port := [⟨-6, true, 6⟩, ⟨0, true, 5⟩, ⟨0, false, 1⟩]

/-- The DEC collision window at beat `2c`, translated to cell 0: `G`, `H`, and the marker. -/
def decWindow : List Port := [⟨-10, true, 6⟩, ⟨0, true, 7⟩, ⟨0, false, 1⟩]

private theorem inc_window_end :
    stepPorts^[9] incWindow = [⟨3, true, 1⟩, ⟨1, false, 9⟩, ⟨-9, false, 8⟩] := by decide +kernel

private theorem inc_window_low : ∀ i < 9, ∀ q ∈ stepPorts^[i + 1] incWindow, -9 ≤ q.pos := by decide +kernel

private theorem dec_window_end :
    stepPorts^[9] decWindow = [⟨-1, true, 1⟩, ⟨-3, false, 8⟩, ⟨-9, false, 10⟩] := by decide +kernel

private theorem dec_window_low : ∀ i < 9, ∀ q ∈ stepPorts^[i + 1] decWindow, -9 ≤ q.pos := by decide +kernel

private theorem move1_marker (b : Int) (t : Nat) : move1 (marker b t) = marker b (t + 1) := by
  unfold marker
  by_cases h : t % 2 = 0
  · simp [h, show ¬((t + 1) % 2 = 0) by omega]
  · simp [h, show (t + 1) % 2 = 0 by omega]

private theorem marker_pos (b : Int) (t : Nat) : b ≤ (marker b t).pos ∧ (marker b t).pos ≤ b + 1 := by
  unfold marker; split_ifs <;> simp

private theorem marker_even (b : Int) (t : Nat) (h : t % 2 = 0) : marker b t = ⟨b, false, 1⟩ := by
  simp [marker, h]

private theorem marker_odd (b : Int) (t : Nat) (h : t % 2 = 1) : marker b t = ⟨b + 1, true, 1⟩ := by
  simp [marker, h]

/-! ### INC -/

private def incA (c t : Nat) : List Port := [⟨t, true, 5⟩, marker (2 * c) t]
private def incB (c t : Nat) : List Port := [⟨(t : Int) - 6, true, 6⟩, ⟨t, true, 5⟩, marker (2 * c) t]
private def incC (c t : Nat) : List Port :=
  [marker (2 * c + 2) t, ⟨4 * c + 10 - t, false, 9⟩, ⟨4 * c - t, false, 8⟩]
private def incD (c t : Nat) : List Port := [marker (2 * c + 2) t, ⟨4 * c + 10 - t, false, 9⟩]

private theorem inc_large (c : Nat) (hc : 5 ≤ c) :
    Runs incLaunch (incAbsorb c) 0 (4 * c + 11) (counter c) [⟨2 * c + 3, true, 1⟩] ∧
    Runs incLaunch (incAbsorb c) 0 6 (counter c) (incA c 6) := by
  have hs : ∀ t, t ≠ 0 → t ≠ 6 → incLaunch t = 0 := fun t h1 h2 => by simp [incLaunch, h1, h2]
  have hf : ∀ t, t ≠ 4 * c → t ≠ 4 * c + 10 → incAbsorb c t = 0 := fun t h1 h2 => by
    simp [incAbsorb, h1, h2]
  -- beat 0: launch F
  have r0 : Runs incLaunch (incAbsorb c) 0 1 (counter c) (incA c 1) := by
    apply runs_one
    rw [show incLaunch 0 = 5 by decide, hf 0 (by omega) (by omega)]
    apply beat_free
    · simp only [launch, counter]; exact pw2 _ _ (by simp only; omega)
    · simp [launch, counter, incA, marker]
    · intro q hq; simp only [incA, List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl
      · simp
      · have := marker_pos (2 * c) 1; omega
  -- beats 1 to 5
  have r1 : Runs incLaunch (incAbsorb c) 1 5 (incA c 1) (incA c 6) := by
    apply runs_phase incLaunch (incAbsorb c) 1 5 (incA c)
    intro t h1 h2
    rw [hs t (by omega) (by omega), hf t (by omega) (by omega)]
    have hm := marker_pos (2 * c) t
    have hm' := marker_pos (2 * c) (t + 1)
    apply beat_free
    · rw [launch_zero]; exact pw2 _ _ (by simp only; omega)
    · simp [launch_zero, incA, move1_marker]
    · intro q hq; simp only [incA, List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl
      · simp only; omega
      · omega
  -- beat 6: launch G
  have r2 : Runs incLaunch (incAbsorb c) 6 1 (incA c 6) (incB c 7) := by
    apply runs_one
    rw [show incLaunch 6 = 6 by decide, hf 6 (by omega) (by omega)]
    have hm := marker_pos (2 * c) 6
    apply beat_free
    · simp only [launch, incA]; exact pw3 _ _ _ (by simp) (by simp only; omega) (by simp only; omega)
    · rw [launch_ne 6 _ (by decide)]
      simp only [incA, incB, List.map_cons, List.map_nil, move1_G, move1_F, move1_marker]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, and_self]
      omega
    · intro q hq; simp only [incB, List.mem_cons, List.not_mem_nil, or_false] at hq
      have := marker_pos (2 * c) 7
      rcases hq with rfl | rfl | rfl <;> (try dsimp only) <;> omega
  -- beats 7 to 2c - 1
  have r3 : Runs incLaunch (incAbsorb c) 7 (2 * c - 7) (incB c 7) (incB c (2 * c)) := by
    refine runs_congr (runs_phase incLaunch (incAbsorb c) 7 (2 * c - 7) (incB c) ?_) rfl rfl
      (by rw [show 7 + (2 * c - 7) = 2 * c by omega])
    intro t h1 h2
    rw [hs t (by omega) (by omega), hf t (by omega) (by omega)]
    have hm := marker_pos (2 * c) t
    have hm' := marker_pos (2 * c) (t + 1)
    apply beat_free
    · rw [launch_zero]; exact pw3 _ _ _ (by simp only; omega) (by simp only; omega) (by simp only; omega)
    · simp only [launch_zero, incB, List.map_cons, List.map_nil, move1_G, move1_F, move1_marker]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, and_self]
      omega
    · intro q hq; simp only [incB, List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl | rfl <;> (try dsimp only) <;> omega
  -- the window, beats 2c to 2c + 8
  have r4 : Runs incLaunch (incAbsorb c) (2 * c) 9 (incB c (2 * c)) (incC c (2 * c + 9)) := by
    refine runs_congr (runs_window incLaunch (incAbsorb c) incWindow (2 * c) (2 * c) 9 ?_ ?_ ?_) rfl ?_ ?_
    · intro i hi; exact hs _ (by omega) (by omega)
    · intro i hi; exact hf _ (by omega) (by omega)
    · intro i hi q hq; have := inc_window_low i hi q hq; omega
    · simp only [incB, incWindow, shift, List.map_cons, List.map_nil,
        marker_even _ _ (show 2 * c % 2 = 0 by omega)]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, and_self]
      omega
    · rw [inc_window_end]
      simp only [incC, shift, List.map_cons, List.map_nil, marker_odd _ _ (show (2 * c + 9) % 2 = 1 by omega)]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, and_self]
      omega
  -- beats 2c + 9 to 4c - 1: free returns
  have r5 : Runs incLaunch (incAbsorb c) (2 * c + 9) (2 * c - 9) (incC c (2 * c + 9)) (incC c (4 * c)) := by
    refine runs_congr (runs_phase incLaunch (incAbsorb c) (2 * c + 9) (2 * c - 9) (incC c) ?_) rfl rfl
      (by rw [show 2 * c + 9 + (2 * c - 9) = 4 * c by omega])
    intro t h1 h2
    rw [hs t (by omega) (by omega), hf t (by omega) (by omega)]
    have hm := marker_pos (2 * c + 2) t
    have hm' := marker_pos (2 * c + 2) (t + 1)
    apply beat_free
    · rw [launch_zero]; exact pw3 _ _ _ (by simp only; omega) (by simp only; omega) (by simp only; omega)
    · simp only [launch_zero, incC, List.map_cons, List.map_nil, move1_Gr, move1_Fr, move1_marker]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, true_and, and_self]
      omega
    · intro q hq; simp only [incC, List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl | rfl <;> (try dsimp only) <;> omega
  -- beat 4c: absorb Fr
  have r6 : Runs incLaunch (incAbsorb c) (4 * c) 1 (incC c (4 * c)) (incD c (4 * c + 1)) := by
    apply runs_one
    rw [hs _ (by omega) (by omega), show incAbsorb c (4 * c) = 8 by simp [incAbsorb]]
    have hm := marker_pos (2 * c + 2) (4 * c)
    have hm' := marker_pos (2 * c + 2) (4 * c + 1)
    apply beat_absorb
    · rw [launch_zero]; exact pw3 _ _ _ (by simp only; omega) (by simp only; omega) (by simp only; omega)
    · simp only [launch_zero, incC, incD, List.map_cons, List.map_nil, move1_Gr, move1_Fr, move1_marker,
        List.cons_append, List.nil_append]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, true_and, and_self]
      omega
    · intro q hq; simp only [incD, List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl <;> (try dsimp only) <;> omega
  -- beats 4c + 1 to 4c + 9
  have r7 : Runs incLaunch (incAbsorb c) (4 * c + 1) 9 (incD c (4 * c + 1)) (incD c (4 * c + 10)) := by
    refine runs_congr (runs_phase incLaunch (incAbsorb c) (4 * c + 1) 9 (incD c) ?_) rfl rfl rfl
    intro t h1 h2
    rw [hs t (by omega) (by omega), hf t (by omega) (by omega)]
    have hm := marker_pos (2 * c + 2) t
    have hm' := marker_pos (2 * c + 2) (t + 1)
    apply beat_free
    · rw [launch_zero]; exact pw2 _ _ (by simp only; omega)
    · simp only [launch_zero, incD, List.map_cons, List.map_nil, move1_Gr, move1_marker]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, true_and, and_self]
      omega
    · intro q hq; simp only [incD, List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl <;> (try dsimp only) <;> omega
  -- beat 4c + 10: absorb Gr
  have r8 : Runs incLaunch (incAbsorb c) (4 * c + 10) 1 (incD c (4 * c + 10)) [⟨2 * c + 3, true, 1⟩] := by
    apply runs_one
    rw [hs _ (by omega) (by omega), show incAbsorb c (4 * c + 10) = 9 by simp [incAbsorb]]
    have hm := marker_pos (2 * c + 2) (4 * c + 10)
    apply beat_absorb
    · rw [launch_zero]; exact pw2 _ _ (by simp only; omega)
    · simp only [launch_zero, incD, List.map_cons, List.map_nil, move1_Gr, move1_marker,
        marker_odd _ _ (show (4 * c + 10 + 1) % 2 = 1 by omega), List.cons_append, List.nil_append]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, and_self]
      omega
    · intro q hq; simp only [List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl; simp only; omega
  have r01 := runs_chain r0 r1 rfl
  refine ⟨?_, r01⟩
  have := runs_chain (runs_chain (runs_chain (runs_chain (runs_chain (runs_chain (runs_chain r01 r2 rfl) r3 rfl)
    r4 (by omega)) r5 (by omega)) r6 (by omega)) r7 (by omega)) r8 (by omega)
  exact runs_congr this (by omega) rfl rfl

private theorem inc_small : ∀ c < 5,
    Runs incLaunch (incAbsorb c) 0 (4 * c + 11) (counter c) [⟨2 * c + 3, true, 1⟩] ∧
    portSym (beats incLaunch 0 6 (counter c)).1 0 true = 0 := by
  unfold Runs; decide +kernel

private theorem runs_exit {sched f : Nat → Sym} {t : Nat} (b : Int) (hb : 0 ≤ b)
    (hs : sched t = 0) (hf : f t = 0) : Runs sched f t 1 [⟨b + 1, true, 1⟩] [⟨b, false, 1⟩] := by
  apply runs_one
  rw [hs, hf]
  apply beat_free
  · rw [launch_zero]; simp
  · simp [launch_zero]
  · intro q hq; simp only [List.mem_cons, List.not_mem_nil, or_false] at hq; rcases hq with rfl; simpa

/-- Headline (INC, every `c`): from the counter `c` at beat 0, the INC schedule (`F` at beat 0, `G` at beat 6)
    absorbs `Fr` at beat `4c` and `Gr` at beat `4c + 10` and nothing else; after the `4c + 11` beats of the macro
    (beats 0 to `4c + 10`) the marker is on the plus port of cell `2c + 3`; with the plain odd exit beat, beat
    `4c + 11`, the ray holds the counter `c + 1` at beat `4c + 12`. The launch port (plus port of cell 0) is free
    at both launch beats. -/
theorem thm_counter_ray_inc (c : Nat) :
    beats incLaunch 0 (4 * c + 11) (counter c) =
      ([⟨2 * c + 3, true, 1⟩], (List.range (4 * c + 11)).map (incAbsorb c)) ∧
    beats incLaunch 0 (4 * c + 12) (counter c) =
      (counter (c + 1), (List.range (4 * c + 12)).map (incAbsorb c)) ∧
    portSym (counter c) 0 true = 0 ∧ portSym (beats incLaunch 0 6 (counter c)).1 0 true = 0 := by
  have main : Runs incLaunch (incAbsorb c) 0 (4 * c + 11) (counter c) [⟨2 * c + 3, true, 1⟩] ∧
      portSym (beats incLaunch 0 6 (counter c)).1 0 true = 0 := by
    by_cases hc : c < 5
    · exact inc_small c hc
    · obtain ⟨h1, h2⟩ := inc_large c (by omega)
      refine ⟨h1, ?_⟩
      unfold Runs at h2
      rw [h2]
      simp only [incA]
      have hm := marker_pos (2 * c) 6
      apply portSym_of_none
      intro q hq
      simp only [List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl
      · simp
      · omega
  have ex := runs_exit (sched := incLaunch) (f := incAbsorb c) (t := 4 * c + 11)
    (2 * c + 2) (by omega)
    (by simp only [incLaunch, show 4 * c + 11 ≠ 0 by omega, show 4 * c + 11 ≠ 6 by omega, ↓reduceIte])
    (by simp only [incAbsorb, show 4 * c + 11 ≠ 4 * c by omega, show 4 * c + 11 ≠ 4 * c + 10 by omega,
      ↓reduceIte])
  have he : (2 * (c : Int) + 2 + 1) = 2 * c + 3 := by omega
  rw [he] at ex
  have hexit := runs_chain main.1 ex (by omega)
  refine ⟨?_, ?_, by simp [counter, portSym], main.2⟩
  · have := main.1; unfold Runs at this; simpa using this
  · unfold Runs at hexit
    rw [show 4 * c + 11 + 1 = 4 * c + 12 by omega] at hexit
    rw [hexit]
    simp only [counter, Nat.zero_add, Prod.mk.injEq, List.cons.injEq, Port.mk.injEq, and_true]
    omega

/-! ### DEC -/

private def decA (c t : Nat) : List Port := [⟨t, true, 7⟩, marker (2 * c) t]
private def decB (c t : Nat) : List Port := [⟨(t : Int) - 10, true, 6⟩, ⟨t, true, 7⟩, marker (2 * c) t]
private def decC (c t : Nat) : List Port :=
  [marker (2 * c - 2) t, ⟨4 * c + 6 - t, false, 8⟩, ⟨4 * c - t, false, 10⟩]
private def decD (c t : Nat) : List Port := [marker (2 * c - 2) t, ⟨4 * c + 6 - t, false, 8⟩]

private theorem dec_large (c : Nat) (hc : 6 ≤ c) :
    Runs decLaunch (decAbsorb c) 0 (4 * c + 7) (counter c) [⟨2 * c - 1, true, 1⟩] ∧
    Runs decLaunch (decAbsorb c) 0 10 (counter c) (decA c 10) := by
  have hs : ∀ t, t ≠ 0 → t ≠ 10 → decLaunch t = 0 := fun t h1 h2 => by simp [decLaunch, h1, h2]
  have hf : ∀ t, t ≠ 4 * c → t ≠ 4 * c + 6 → decAbsorb c t = 0 := fun t h1 h2 => by
    simp [decAbsorb, h1, h2]
  have r0 : Runs decLaunch (decAbsorb c) 0 1 (counter c) (decA c 1) := by
    apply runs_one
    rw [show decLaunch 0 = 7 by decide, hf 0 (by omega) (by omega)]
    apply beat_free
    · simp only [launch, counter]; exact pw2 _ _ (by simp only; omega)
    · simp [launch, counter, decA, marker]
    · intro q hq; simp only [decA, List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl
      · simp
      · have := marker_pos (2 * c) 1; omega
  have r1 : Runs decLaunch (decAbsorb c) 1 9 (decA c 1) (decA c 10) := by
    apply runs_phase decLaunch (decAbsorb c) 1 9 (decA c)
    intro t h1 h2
    rw [hs t (by omega) (by omega), hf t (by omega) (by omega)]
    have hm := marker_pos (2 * c) t
    have hm' := marker_pos (2 * c) (t + 1)
    apply beat_free
    · rw [launch_zero]; exact pw2 _ _ (by simp only; omega)
    · simp [launch_zero, decA, move1_marker]
    · intro q hq; simp only [decA, List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl
      · simp only; omega
      · omega
  have r2 : Runs decLaunch (decAbsorb c) 10 1 (decA c 10) (decB c 11) := by
    apply runs_one
    rw [show decLaunch 10 = 6 by decide, hf 10 (by omega) (by omega)]
    have hm := marker_pos (2 * c) 10
    apply beat_free
    · simp only [launch, decA]; exact pw3 _ _ _ (by simp) (by simp only; omega) (by simp only; omega)
    · rw [launch_ne 6 _ (by decide)]
      simp only [decA, decB, List.map_cons, List.map_nil, move1_G, move1_H, move1_marker]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, and_self]
      omega
    · intro q hq; simp only [decB, List.mem_cons, List.not_mem_nil, or_false] at hq
      have := marker_pos (2 * c) 11
      rcases hq with rfl | rfl | rfl <;> (try dsimp only) <;> omega
  have r3 : Runs decLaunch (decAbsorb c) 11 (2 * c - 11) (decB c 11) (decB c (2 * c)) := by
    refine runs_congr (runs_phase decLaunch (decAbsorb c) 11 (2 * c - 11) (decB c) ?_) rfl rfl
      (by rw [show 11 + (2 * c - 11) = 2 * c by omega])
    intro t h1 h2
    rw [hs t (by omega) (by omega), hf t (by omega) (by omega)]
    have hm := marker_pos (2 * c) t
    have hm' := marker_pos (2 * c) (t + 1)
    apply beat_free
    · rw [launch_zero]; exact pw3 _ _ _ (by simp only; omega) (by simp only; omega) (by simp only; omega)
    · simp only [launch_zero, decB, List.map_cons, List.map_nil, move1_G, move1_H, move1_marker]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, and_self]
      omega
    · intro q hq; simp only [decB, List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl | rfl <;> (try dsimp only) <;> omega
  have r4 : Runs decLaunch (decAbsorb c) (2 * c) 9 (decB c (2 * c)) (decC c (2 * c + 9)) := by
    refine runs_congr (runs_window decLaunch (decAbsorb c) decWindow (2 * c) (2 * c) 9 ?_ ?_ ?_) rfl ?_ ?_
    · intro i hi; exact hs _ (by omega) (by omega)
    · intro i hi; exact hf _ (by omega) (by omega)
    · intro i hi q hq; have := dec_window_low i hi q hq; omega
    · simp only [decB, decWindow, shift, List.map_cons, List.map_nil,
        marker_even _ _ (show 2 * c % 2 = 0 by omega)]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, and_self]
      omega
    · rw [dec_window_end]
      simp only [decC, shift, List.map_cons, List.map_nil, marker_odd _ _ (show (2 * c + 9) % 2 = 1 by omega)]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, and_self]
      omega
  have r5 : Runs decLaunch (decAbsorb c) (2 * c + 9) (2 * c - 9) (decC c (2 * c + 9)) (decC c (4 * c)) := by
    refine runs_congr (runs_phase decLaunch (decAbsorb c) (2 * c + 9) (2 * c - 9) (decC c) ?_) rfl rfl
      (by rw [show 2 * c + 9 + (2 * c - 9) = 4 * c by omega])
    intro t h1 h2
    rw [hs t (by omega) (by omega), hf t (by omega) (by omega)]
    have hm := marker_pos (2 * c - 2) t
    have hm' := marker_pos (2 * c - 2) (t + 1)
    apply beat_free
    · rw [launch_zero]; exact pw3 _ _ _ (by simp only; omega) (by simp only; omega) (by simp only; omega)
    · simp only [launch_zero, decC, List.map_cons, List.map_nil, move1_Hr, move1_Fr, move1_marker]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, true_and, and_self]
      omega
    · intro q hq; simp only [decC, List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl | rfl <;> (try dsimp only) <;> omega
  have r6 : Runs decLaunch (decAbsorb c) (4 * c) 1 (decC c (4 * c)) (decD c (4 * c + 1)) := by
    apply runs_one
    rw [hs _ (by omega) (by omega), show decAbsorb c (4 * c) = 10 by simp [decAbsorb]]
    have hm := marker_pos (2 * c - 2) (4 * c)
    have hm' := marker_pos (2 * c - 2) (4 * c + 1)
    apply beat_absorb
    · rw [launch_zero]; exact pw3 _ _ _ (by simp only; omega) (by simp only; omega) (by simp only; omega)
    · simp only [launch_zero, decC, decD, List.map_cons, List.map_nil, move1_Hr, move1_Fr, move1_marker,
        List.cons_append, List.nil_append]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, true_and, and_self]
      omega
    · intro q hq; simp only [decD, List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl <;> (try dsimp only) <;> omega
  have r7 : Runs decLaunch (decAbsorb c) (4 * c + 1) 5 (decD c (4 * c + 1)) (decD c (4 * c + 6)) := by
    refine runs_congr (runs_phase decLaunch (decAbsorb c) (4 * c + 1) 5 (decD c) ?_) rfl rfl rfl
    intro t h1 h2
    rw [hs t (by omega) (by omega), hf t (by omega) (by omega)]
    have hm := marker_pos (2 * c - 2) t
    have hm' := marker_pos (2 * c - 2) (t + 1)
    apply beat_free
    · rw [launch_zero]; exact pw2 _ _ (by simp only; omega)
    · simp only [launch_zero, decD, List.map_cons, List.map_nil, move1_Fr, move1_marker]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, true_and, and_self]
      omega
    · intro q hq; simp only [decD, List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl <;> (try dsimp only) <;> omega
  have r8 : Runs decLaunch (decAbsorb c) (4 * c + 6) 1 (decD c (4 * c + 6)) [⟨2 * c - 1, true, 1⟩] := by
    apply runs_one
    rw [hs _ (by omega) (by omega), show decAbsorb c (4 * c + 6) = 8 by simp [decAbsorb]]
    have hm := marker_pos (2 * c - 2) (4 * c + 6)
    apply beat_absorb
    · rw [launch_zero]; exact pw2 _ _ (by simp only; omega)
    · simp only [launch_zero, decD, List.map_cons, List.map_nil, move1_Fr, move1_marker,
        marker_odd _ _ (show (4 * c + 6 + 1) % 2 = 1 by omega), List.cons_append, List.nil_append]
      simp only [List.cons.injEq, Port.mk.injEq, and_true, and_self]
      omega
    · intro q hq; simp only [List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl; simp only; omega
  have r01 := runs_chain r0 r1 rfl
  refine ⟨?_, r01⟩
  have := runs_chain (runs_chain (runs_chain (runs_chain (runs_chain (runs_chain (runs_chain r01 r2 rfl) r3 rfl)
    r4 (by omega)) r5 (by omega)) r6 (by omega)) r7 (by omega)) r8 (by omega)
  exact runs_congr this (by omega) rfl rfl

private theorem dec_small : ∀ c < 6, 1 ≤ c →
    Runs decLaunch (decAbsorb c) 0 (4 * c + 7) (counter c) [⟨2 * c - 1, true, 1⟩] ∧
    portSym (beats decLaunch 0 10 (counter c)).1 0 true = 0 := by
  unfold Runs; decide +kernel

/-- Headline (DEC, every `c ≥ 1`): from the counter `c` at beat 0, the DEC schedule (`H` at beat 0, `G` at
    beat 10) absorbs `Hr` at beat `4c` and `Fr` at beat `4c + 6` and nothing else; after the `4c + 7` beats of the
    macro (beats 0 to `4c + 6`) the marker is on the plus port of cell `2c - 1`; with the plain odd exit beat, beat
    `4c + 7`, the ray holds the counter `c - 1` at beat `4c + 8`. The launch port is free at both launch beats. -/
theorem thm_counter_ray_dec (c : Nat) (hc : 1 ≤ c) :
    beats decLaunch 0 (4 * c + 7) (counter c) =
      ([⟨2 * c - 1, true, 1⟩], (List.range (4 * c + 7)).map (decAbsorb c)) ∧
    beats decLaunch 0 (4 * c + 8) (counter c) =
      (counter (c - 1), (List.range (4 * c + 8)).map (decAbsorb c)) ∧
    portSym (counter c) 0 true = 0 ∧ portSym (beats decLaunch 0 10 (counter c)).1 0 true = 0 := by
  have main : Runs decLaunch (decAbsorb c) 0 (4 * c + 7) (counter c) [⟨2 * c - 1, true, 1⟩] ∧
      portSym (beats decLaunch 0 10 (counter c)).1 0 true = 0 := by
    by_cases h6 : c < 6
    · exact dec_small c h6 hc
    · obtain ⟨h1, h2⟩ := dec_large c (by omega)
      refine ⟨h1, ?_⟩
      unfold Runs at h2
      rw [h2]
      simp only [decA]
      have hm := marker_pos (2 * c) 10
      apply portSym_of_none
      intro q hq
      simp only [List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl | rfl
      · simp
      · omega
  have ex := runs_exit (sched := decLaunch) (f := decAbsorb c) (t := 4 * c + 7)
    (2 * c - 2) (by omega)
    (by simp only [decLaunch, show 4 * c + 7 ≠ 0 by omega, show 4 * c + 7 ≠ 10 by omega, ↓reduceIte])
    (by simp only [decAbsorb, show 4 * c + 7 ≠ 4 * c by omega, show 4 * c + 7 ≠ 4 * c + 6 by omega,
      ↓reduceIte])
  have he : (2 * (c : Int) - 2 + 1) = 2 * c - 1 := by omega
  rw [he] at ex
  have hexit := runs_chain main.1 ex (by omega)
  refine ⟨?_, ?_, by simp [counter, portSym], main.2⟩
  · have := main.1; unfold Runs at this; simpa using this
  · unfold Runs at hexit
    rw [show 4 * c + 7 + 1 = 4 * c + 8 by omega] at hexit
    rw [hexit]
    simp only [counter, Nat.zero_add, Prod.mk.injEq, List.cons.injEq, Port.mk.injEq, and_true]
    omega

/-! ## Idle rays and the zero test -/

/-- Headline (idle rays): under a plain origin a lone counter marker returns every 2 beats and is never
    absorbed, so every even number of beats leaves the counter as it was; both macro totals with their odd exit
    beat, `4c + 12` and `4c + 8`, are even. -/
theorem thm_counter_ray_idle (c t k : Nat) :
    beat 0 (counter c) = ([⟨2 * c + 1, true, 1⟩], 0) ∧ beat 0 [⟨2 * c + 1, true, 1⟩] = (counter c, 0) ∧
    beats (fun _ => 0) t (2 * k) (counter c) = (counter c, List.replicate (2 * k) 0) ∧
    (4 * c + 11 + 1) % 2 = 0 ∧ (4 * c + 7 + 1) % 2 = 0 := by
  have h := runs_phase (fun _ => 0) (fun _ => 0) t (2 * k) (fun u => [marker (2 * c) (u - t)]) (by
    intro u _ _
    apply beat_free
    · simp [launch_zero]
    · simp only [launch_zero, List.map_cons, List.map_nil, move1_marker]
      rw [show u + 1 - t = u - t + 1 by omega]
    · intro q hq
      simp only [List.mem_cons, List.not_mem_nil, or_false] at hq
      rcases hq with rfl
      have := marker_pos (2 * c) (u + 1 - t)
      omega)
  have e0 : marker (2 * c) (t - t) = ⟨2 * c, false, 1⟩ := marker_even _ _ (by simp)
  have e1 : marker (2 * c) (t + 2 * k - t) = ⟨2 * c, false, 1⟩ := marker_even _ _ (by omega)
  refine ⟨?_, ?_, ?_, by omega, by omega⟩
  · apply beat_free
    · simp [launch_zero, counter]
    · simp [launch_zero, counter]
    · simp; omega
  · apply beat_free
    · simp [launch_zero]
    · simp [launch_zero, counter]
    · simp [counter]
  · unfold Runs at h
    rw [e0, e1] at h
    rw [show (counter c) = [⟨2 * (c : Int), false, 1⟩] from rfl, h]
    simp

/-- Headline (zero test): at an even beat the minus port of cell 0 holds `M` iff the counter is 0. -/
theorem thm_counter_ray_zero_test (c : Nat) : portSym (counter c) 0 false = 1 ↔ c = 0 := by
  by_cases h : c = 0
  · subst h; simp [counter, portSym_cons]
  · have : (2 * (c : Int)) ≠ 0 := by omega
    simp [counter, this, h, portSym]

end CounterRay3434

end Compute

end Vibe
