import Vibe.Compute.CounterRay3434

/-!
# Vibe Theory: Bennett's Counter Program on `{3,4,3,4}`, for Every Input

DRAFT HEADER (rewritten at the end).
-/

set_option autoImplicit false

namespace Vibe

namespace Compute

namespace BennettCounter3434

open ReversibleCounter3434 CounterRay3434

/-! ## The origin cell and the controller -/

/-- The 24 ports of one cell. -/
abbrev Dock := Fin 24 → Sym

/-- `L` on one cell: the line map on each line `(s, opp s)`, `s < opp s`, read as (plus, minus). -/
def cellMap (v : Dock) : Dock := lineLocal oppSlot lineMap v

/-- `L⁻¹` on one cell. -/
def cellMapInv (v : Dock) : Dock := lineLocal oppSlot lineMapInv v

/-- The plus slot of each of the five rays: the counters on rays 0, 1, 2 (slots 0, 1, 4), the two park lines on
    rays 3, 4 (slots 5, 8). -/
def rayPlus (r : Fin 5) : Fin 24 :=
  match r.val with
  | 0 => 0
  | 1 => 1
  | 2 => 4
  | 3 => 5
  | _ => 8

/-- The minus slot of each ray, `opp` of its plus slot. -/
def rayMinus (r : Fin 5) : Fin 24 :=
  match r.val with
  | 0 => 3
  | 1 => 2
  | 2 => 7
  | 3 => 6
  | _ => 11

/-- The pulse launched from park 0 at macro beat 0: `F` (INC) or `H` (DEC). -/
def firstSym (inc : Bool) : Sym := if inc then 5 else 7

/-- The macro beat at which `G` is launched from park 1. -/
def launchG (inc : Bool) : Nat := if inc then 6 else 10

/-- The first return, absorbed into park 0: `Fr` (INC) or `Hr` (DEC). -/
def ret1Sym (inc : Bool) : Sym := if inc then 8 else 10

/-- Beats from the first absorption to the second. -/
def retDone (inc : Bool) : Nat := if inc then 10 else 6

/-- The second return, absorbed into park 1: `Gr` (INC) or `Fr` (DEC). -/
def ret2Sym (inc : Bool) : Sym := if inc then 9 else 8

/-- A controller state: one of 17 phases, and the macro sub-state (`launch`, `ret`). -/
structure Ctrl where
  phase : Fin 17
  launch : Nat
  ret : Nat
  deriving DecidableEq, Repr

/-- The next value of the launch counter. -/
def nextLaunch (inc : Bool) (l : Nat) : Nat :=
  if l = 0 then 1 else if l < launchG inc then l + 1 else if l = launchG inc then launchG inc + 1 else l

/-- One beat of a macro on counter ray `j` (phase `P`, sub-state `l`, `r`), as in `macroForward` of
    `code/compute/counter-ray.ts`: launch before `L` (the first pulse from park 0's wait port 6 at `l = 0`, `G`
    from park 1's wait port 11 at `l = launchG`), `L` on every line, then absorb after `L` (the first return
    into park 0's land port 5 while `r = 0`, the second into park 1's land port 8 at `r = retDone`, which exits
    to phase `e`). The guards of the code are left out: the theorems prove they hold on every reachable state. -/
def macroFwd (v : Dock) (P : Fin 17) (l r : Nat) (j : Fin 5) (inc : Bool) (e : Fin 17) : Dock × Ctrl :=
  let pre : Dock :=
    if l = 0 then Function.update (Function.update v 6 0) (rayPlus j) (firstSym inc)
    else if l = launchG inc then Function.update (Function.update v 11 0) (rayPlus j) 6
    else v
  let nl := nextLaunch inc l
  let out := cellMap pre
  if r = 0 then
    if out (rayMinus j) = ret1Sym inc then (Function.update (Function.update out (rayMinus j) 0) 5 1, ⟨P, nl, 1⟩)
    else (out, ⟨P, nl, 0⟩)
  else if r < retDone inc then (out, ⟨P, nl, r + 1⟩)
  else (Function.update (Function.update out (rayMinus j) 0) 8 1, ⟨e, 0, 0⟩)

/-- A row of the controller: a plain beat to `next`; a dispatch (the local zero test on counter ray `ray`: to
    `zero` if its minus port holds `M`, else the first beat of the DEC macro `macro` exiting to `exit`); a macro
    beat; or the halt. -/
inductive Row where
  | plain (next : Fin 17)
  | dispatch (ray : Fin 5) (zero mac exit : Fin 17)
  | mac (ray : Fin 5) (inc : Bool) (exit : Fin 17)
  | halt
  deriving DecidableEq, Repr

/-- The 17 phases of `CONTROLLER_PHASES` in `code/compute/counter-ray.ts`, in order: 0 start, 1 loop1HeadOdd,
    2 loop1DispatchEven, 3 loop1Dec1, 4 loop1Dec1Odd, 5 loop1Inc2a, 6 loop1Inc2aOdd, 7 loop1Inc2b,
    8 loop1Inc2bOdd, 9 loop1Inc3, 10 loop2HeadOdd, 11 loop2DispatchEven, 12 loop2Dec3, 13 loop2Dec3Odd,
    14 loop2Inc1, 15 haltOdd, 16 haltEven. Loop 1: while `c1 > 0`, DEC `c1`, INC `c2` twice, INC `c3`. Loop 2:
    while `c3 > 0`, DEC `c3`, INC `c1`. -/
def bennettRow (p : Fin 17) : Row :=
  match p.val with
  | 0 => .plain 1
  | 1 => .plain 2
  | 2 => .dispatch 0 10 3 4
  | 3 => .mac0 false 4
  | 4 => .plain 5
  | 5 => .mac1 true 6
  | 6 => .plain 7
  | 7 => .mac1 true 8
  | 8 => .plain 9
  | 9 => .mac2 true 1
  | 10 => .plain 11
  | 11 => .dispatch 2 15 12 13
  | 12 => .mac2 false 13
  | 13 => .plain 14
  | 14 => .mac0 true 10
  | 15 => .plain 16
  | _ => .halt

/-- One forward beat of the origin cell under the controller, before the stream. The halt is absorbing: a
    plain beat that keeps the state (the code has no step past `haltEven`). -/
def ctrlFwd (q : Ctrl) (v : Dock) : Dock × Ctrl :=
  match bennettRow q.phase with
  | .plain n => (cellMap v, ⟨n, 0, 0⟩)
  | .dispatch j z m e => if v (rayMinus j) = 1 then (cellMap v, ⟨z, 0, 0⟩) else macroFwd v m 0 0 j false e
  | .mac j inc e => macroFwd v q.phase q.launch q.ret j inc e
  | .halt => (cellMap v, q)

/-! ## The inverse controller -/

/-- The inverse of a macro beat that is not the exit (`macroInverse` of `counter-ray.ts`): undo the first
    absorption when `r = 1`, `L⁻¹`, then undo a launch: `G` if the plus port holds `G` at `l = launchG + 1`, the
    first pulse at `l = 1` (back to phase `pe`). -/
def macroInv (v : Dock) (P : Fin 17) (l r : Nat) (j : Fin 5) (inc : Bool) (pe : Fin 17) : Dock × Ctrl :=
  let pre : Dock := if r = 1 then Function.update (Function.update v 5 0) (rayMinus j) (ret1Sym inc) else v
  let out := cellMapInv pre
  if l = launchG inc + 1 then
    if out (rayPlus j) = 6 then (Function.update (Function.update out (rayPlus j) 0) 11 1, ⟨P, launchG inc, r - 1⟩)
    else (out, ⟨P, launchG inc + 1, r - 1⟩)
  else if 1 < l then (out, ⟨P, l - 1, r - 1⟩)
  else (Function.update (Function.update out (rayPlus j) 0) 6 1, ⟨pe, 0, 0⟩)

/-- The inverse of a macro's exit beat (`macroExitInverse`): undo the second absorption, `L⁻¹`, undo a launch of
    `G` on the same beat. -/
def exitInv (v : Dock) (P : Fin 17) (j : Fin 5) (inc : Bool) : Dock × Ctrl :=
  let pre : Dock := Function.update (Function.update v 8 0) (rayMinus j) (ret2Sym inc)
  let out := cellMapInv pre
  if out (rayPlus j) = 6 then
    (Function.update (Function.update out (rayPlus j) 0) 11 1, ⟨P, launchG inc, retDone inc⟩)
  else (out, ⟨P, launchG inc + 1, retDone inc⟩)

/-- A row of the inverse controller: a plain beat back to `prev`; a merge (the phases entered from two places:
    back to `prev` by a plain beat if the plus port of ray `ray` holds `M`, else the exit inverse of `macro`);
    the exit inverse of `macro`; a macro beat (with a plain entry from `entry` at sub-state (0, 0) for INC, and
    the first pulse undone back to `prevEntry`); or the start, which has no predecessor. -/
inductive InvRow where
  | plain (prev : Fin 17)
  | merge (ray : Fin 5) (prev mac : Fin 17) (inc : Bool)
  | exit (mac : Fin 17) (ray : Fin 5) (inc : Bool)
  | mac (ray : Fin 5) (inc : Bool) (entry : Option (Fin 17)) (prevEntry : Fin 17)
  | first
  deriving DecidableEq, Repr

/-- The inverse rows, as `controllerInverse` of `counter-ray.ts`. -/
def bennettInvRow (p : Fin 17) : InvRow :=
  match p.val with
  | 0 => .first
  | 1 => .merge 2 0 9 true
  | 2 => .plain 1
  | 3 => .mac0 false none 2
  | 4 => .exit 3 0 false
  | 5 => .mac1 true (some 4) 5
  | 6 => .exit 5 1 true
  | 7 => .mac1 true (some 6) 7
  | 8 => .exit 7 1 true
  | 9 => .mac2 true (some 8) 9
  | 10 => .merge 0 2 14 true
  | 11 => .plain 10
  | 12 => .mac2 false none 11
  | 13 => .exit 12 2 false
  | 14 => .mac0 true (some 13) 14
  | 15 => .plain 11
  | _ => .plain 15

/-- One inverse beat of the origin cell, applied after `S⁻¹`. Its merge tests are local reads that tell the two
    predecessors apart only on states reachable from an encoded seed. -/
def ctrlInv (q : Ctrl) (v : Dock) : Dock × Ctrl :=
  match bennettInvRow q.phase with
  | .plain p => (cellMapInv v, ⟨p, 0, 0⟩)
  | .merge j p m inc => if v (rayPlus j) = 1 then (cellMapInv v, ⟨p, 0, 0⟩) else exitInv v m j inc
  | .exit m j inc => exitInv v m j inc
  | .mac j inc ent pe =>
    match ent with
    | some p => if q.launch = 0 ∧ q.ret = 0 then (cellMapInv v, ⟨p, 0, 0⟩) else macroInv v q.phase q.launch q.ret j inc pe
    | none => macroInv v q.phase q.launch q.ret j inc pe
  | .first => (v, q)

/-! ## Line lemmas -/

theorem cellMap_plus (w : Dock) (r : Fin 5) :
    cellMap w (rayPlus r) = (lineMap (w (rayPlus r)) (w (rayMinus r))).1 := by
  fin_cases r <;> rfl

theorem cellMap_minus (w : Dock) (r : Fin 5) :
    cellMap w (rayMinus r) = (lineMap (w (rayPlus r)) (w (rayMinus r))).2 := by
  fin_cases r <;> rfl

theorem cellMapInv_cellMap (w : Dock) : cellMapInv (cellMap w) = w := by
  funext s
  unfold cellMapInv cellMap lineLocal
  have ho := (thm_24_facets_geometry.2.1 s).1
  have hn := (thm_24_facets_geometry.2.1 s).2
  by_cases h : s < oppSlot s
  · have h2 : ¬ oppSlot s < s := lt_asymm h
    simp only [h, h2, ho, ↓reduceIte, thm_counter_line_bijective.1]
  · have h3 : oppSlot s < s := lt_of_le_of_ne (not_lt.mp h) hn
    simp only [h, h3, ho, ↓reduceIte, thm_counter_line_bijective.1]

end BennettCounter3434

end Compute

end Vibe
