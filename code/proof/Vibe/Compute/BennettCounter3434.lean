import Vibe.Compute.CounterRay3434
import Vibe.Generated.BennettController

/-!
# Vibe Theory: Bennett's Counter Program on `{3,4,3,4}`, for Every Input

A Lean model of the coupled system of `code/compute/counter-ray.ts` runs one fixed program, Bennett's `(c1, c2, 0) ↦ (c1, c2 + 2 c1, 0)`
(loop 1: while `c1 > 0`, DEC `c1`, INC `c2` twice, INC `c3`; loop 2: while `c3 > 0`, DEC `c3`, INC `c1`). It is
`U_sys`: the 17-phase origin controller on cell 0 (frame `mat5Id`), the homogeneous rule `U_rev = S ∘ L` of
`Vibe.Compute.ReversibleCounter3434` on every other cell. The structure added to the bare rule is named: an alphabet
of 12 symbols per port, and one origin controller with its own state (phase, launch counter, return counter). This is
one program, not a universal machine.

A counter `j` of value `c` is one `M` on the minus port of cell `k^(2c)` of its ray (slots 0, 1, 4 for `c1, c2, c3`);
the two work tokens are `M` on the origin's ports 6 and 11. The headline theorems:

- `thm_bennett_counter` (every `c1`, `c2`): from the encoded seed of `(c1, c2, 0)` at phase `start`, `U_sys` reaches the
  encoded seed of `(c1, c2 + 2 c1, 0)` at phase `haltEven` after exactly `bennettTime c1 c2` beats, an even number.
- `thm_bennett_time`: `bennettTime c1 c2 = 16 c1² + 8 c1 c2 + 60 c1 + 6`, which is 6, 354, 746 on `(0, 2)`, `(3, 1)`,
  `(5, 1)`, the three runs the code checks.
- `thm_bennett_reversal`: an inverse `V = sysInv` (`S⁻¹`, then the inverse controller `ctrlInv` on the origin and `L⁻¹`
  elsewhere) undoes every beat of that run: `V (U_sys x_(t+1)) = x_t`. **`U_sys` is not a bijection, and nothing here
  says it is**: two different states (controller `start` with `M` on port 11 of the origin, and the exit beat of the
  third INC macro with `Gr` on port 7) step to one state. The inverse controller tells its two predecessors apart by
  a local read that is right only on states reachable from an encoded seed, so the reversal holds along such runs.
- `thm_bennett_reduction`: on configurations whose nonzero ports lie on the five rays (`OnRays`), one beat of `U_sys`
  stays on the rays and, read off the rays (`restrict`), is one beat of the glued system `glueStep` of five integer
  lines joined at the origin; such a configuration is determined by its rays; the seed reads as the glued encoding.
  Lines of different rays never interact, even at a shared cell, because `L` acts line by line.
- `thm_bennett_ray_cells`: `k_s² c0 = 6 k_s c0 - c0` on the ten slots of the five rays (checked by `decide`), so the
  heights of `k_s^n c0` follow the Pell recurrence `h_(n+2) = 6 h_(n+1) - h_n` from `1, 3` and grow strictly; only cell
  0 of a ray is the origin, and the cells of a ray are distinct.
- `thm_bennett_glued`: the same run on the glued system, with the inverse controller undoing the origin at every beat.
- `gen_bennett_controller_eq`: the controller table that `task/lean-export.ts` reads off `controllerForward` phase by
  phase (`Vibe.Generated.BennettController`) is `bennettRow` with its macro schedules, and the park ports and the
  rays' slots are the code's. This bridge ties Lean to the code's table on the exporter's probe inputs only; the
  theorems above are about the Lean model, not a proof of the TypeScript controller.

The proof: each macro on the glued system is the macro of `Vibe.Compute.CounterRay3434` on its ray (INC `4c + 11`
beats, DEC `4c + 7`, then one plain odd beat), the idle counters and park tokens bounce, and the park tokens leave and
return exactly at the launch and absorption beats; particles never reach a negative cell, so the launch port is free.
Loop 1 after `k` iterations is at `(c1 - k, c2 + 2k, k)`, loop 2 after `k` at `(k, c2 + 2c1, c1 - k)`, by induction.

Two differences from the code: the guards of `controllerForward` are left out (the run's local facts that they
check are proved on the way to the reversal), and the halt is absorbing (a plain beat that keeps `haltEven`) where the
code throws past `haltEven`. So any statement here that a run stays on its halt row is a property of the Lean model,
with no counterpart in the code.

Zero `sorry`, zero `axiom`, zero `native_decide`.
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
  | 3 => .mac 0 false 4
  | 4 => .plain 5
  | 5 => .mac 1 true 6
  | 6 => .plain 7
  | 7 => .mac 1 true 8
  | 8 => .plain 9
  | 9 => .mac 2 true 1
  | 10 => .plain 11
  | 11 => .dispatch 2 15 12 13
  | 12 => .mac 2 false 13
  | 13 => .plain 14
  | 14 => .mac 0 true 10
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

/-- A row as the code's table codes it (see `Vibe.Generated.BennettController`). -/
def rowCode : Row → List Nat
  | .plain n => [0, 0, 0, n.val, 0, 0, 0, 0, 0]
  | .dispatch j z m e => [1, j.val, 0, z.val, m.val, e.val, 0, 0, 0]
  | .mac j inc e =>
    [2, j.val, if inc then 1 else 0, e.val, (firstSym inc).val, launchG inc, (ret1Sym inc).val, retDone inc,
      (ret2Sym inc).val]
  | .halt => [3, 0, 0, 0, 0, 0, 0, 0, 0]

/-- Bridge for `bennettControllerTable` and `bennettParkSlots`: the table read off `controllerForward` of
    `code/compute/counter-ray.ts`, phase by phase, is `bennettRow` with the macro schedules `firstSym`, `launchG`,
    `ret1Sym`, `retDone`, `ret2Sym`; the park ports are 6, 11 (wait) and 5, 8 (land), the minus and plus slots of
    rays 3 and 4; and ray `r` is line `r` of the code's `LINES`. The table is read on the exporter's probe inputs,
    which do not cover every dock content, so this ties Lean to the code's table on those probes; it does not prove
    `controllerForward` itself. -/
theorem gen_bennett_controller_eq :
    Generated.bennettControllerTable = (List.finRange 17).flatMap (fun p => rowCode (bennettRow p)) ∧
    Generated.bennettParkSlots = [(rayMinus 3).val, (rayMinus 4).val, (rayPlus 3).val, (rayPlus 4).val] ∧
    (∀ r : Fin 5, Generated.counterLines.getD r.val (0, 0) = ((rayPlus r).val, (rayMinus r).val)) :=
  ⟨by decide +kernel, by decide +kernel, by decide +kernel⟩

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
  | 3 => .mac 0 false none 2
  | 4 => .exit 3 0 false
  | 5 => .mac 1 true (some 4) 5
  | 6 => .exit 5 1 true
  | 7 => .mac 1 true (some 6) 7
  | 8 => .exit 7 1 true
  | 9 => .mac 2 true (some 8) 9
  | 10 => .merge 0 2 14 true
  | 11 => .plain 10
  | 12 => .mac 2 false none 11
  | 13 => .exit 12 2 false
  | 14 => .mac 0 true (some 13) 14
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

-- [helper]
theorem cellMap_plus (w : Dock) (r : Fin 5) :
    cellMap w (rayPlus r) = (lineMap (w (rayPlus r)) (w (rayMinus r))).1 := by
  fin_cases r <;> rfl

-- [helper]
theorem cellMap_minus (w : Dock) (r : Fin 5) :
    cellMap w (rayMinus r) = (lineMap (w (rayPlus r)) (w (rayMinus r))).2 := by
  fin_cases r <;> rfl

-- [helper]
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

-- [helper]
theorem cellMap_inv_eq (w : Dock) (u : Dock) (h : cellMap w = u) : cellMapInv u = w := by
  rw [← h]; exact cellMapInv_cellMap w

-- [helper]
theorem cellMap_5 (w : Dock) : cellMap w 5 = (lineMap (w 5) (w 6)).1 := rfl
-- [helper]
theorem cellMap_6 (w : Dock) : cellMap w 6 = (lineMap (w 5) (w 6)).2 := rfl
-- [helper]
theorem cellMap_8 (w : Dock) : cellMap w 8 = (lineMap (w 8) (w 11)).1 := rfl
-- [helper]
theorem cellMap_11 (w : Dock) : cellMap w 11 = (lineMap (w 8) (w 11)).2 := rfl

/-- The slots of the three counter rays are distinct from each other and from the park slots 5, 6, 8, 11. -/
-- [helper]
theorem slots_ne : ∀ j k : Fin 5, j.val < 3 → k.val < 3 → k ≠ j →
    rayPlus k ≠ rayPlus j ∧ rayPlus k ≠ rayMinus j ∧ rayMinus k ≠ rayPlus j ∧ rayMinus k ≠ rayMinus j := by
  decide

-- [helper]
theorem slots_park : ∀ j : Fin 5, j.val < 3 →
    rayPlus j ≠ 5 ∧ rayPlus j ≠ 6 ∧ rayPlus j ≠ 8 ∧ rayPlus j ≠ 11 ∧
    rayMinus j ≠ 5 ∧ rayMinus j ≠ 6 ∧ rayMinus j ≠ 8 ∧ rayMinus j ≠ 11 ∧ rayMinus j ≠ rayPlus j := by
  decide

/-! ## Macro beats, line by line -/

section Pairs

variable (v : Dock) (P : Fin 17) (l r : Nat) (j : Fin 5) (inc : Bool) (e : Fin 17)

/-- What sits on the plus port of the active ray before `L`: the launched pulse, or the port's own symbol. -/
def launched : Sym := if l = 0 then firstSym inc else if l = launchG inc then 6 else v (rayPlus j)

/-- The active line after `L`. -/
def actOut : Sym × Sym := lineMap (launched v l j inc) (v (rayMinus j))

private theorem launchG_ne : launchG inc ≠ 0 := by cases inc <;> decide

private theorem mf_unfold (hj : j.val < 3) :
    macroFwd v P l r j inc e =
      let w : Dock := fun s =>
        if s = rayPlus j then launched v l j inc
        else if s = 6 ∧ l = 0 then 0 else if s = 11 ∧ l = launchG inc then 0 else v s
      let out := cellMap w
      if r = 0 then
        if (actOut v l j inc).2 = ret1Sym inc then
          (Function.update (Function.update out (rayMinus j) 0) 5 1, ⟨P, nextLaunch inc l, 1⟩)
        else (out, ⟨P, nextLaunch inc l, 0⟩)
      else if r < retDone inc then (out, ⟨P, nextLaunch inc l, r + 1⟩)
      else (Function.update (Function.update out (rayMinus j) 0) 8 1, ⟨e, 0, 0⟩) := by
  obtain ⟨p5, p6, p8, p11, m5, m6, m8, m11, mp⟩ := slots_park j hj
  have hw : (if l = 0 then Function.update (Function.update v 6 0) (rayPlus j) (firstSym inc)
      else if l = launchG inc then Function.update (Function.update v 11 0) (rayPlus j) 6 else v) =
      fun s => if s = rayPlus j then launched v l j inc
        else if s = 6 ∧ l = 0 then 0 else if s = 11 ∧ l = launchG inc then 0 else v s := by
    funext s
    unfold launched
    have hg := launchG_ne inc
    by_cases h0 : l = 0
    · subst h0
      by_cases hs : s = rayPlus j
      · subst hs; simp
      · by_cases h6 : s = 6 <;> simp [Function.update_apply, hs, h6, Ne.symm hg]
    · by_cases hG : l = launchG inc
      · subst hG
        by_cases hs : s = rayPlus j
        · subst hs; simp [hg]
        · by_cases h11 : s = 11
          · subst h11; simp [hg, Ne.symm p11]
          · simp [hs, h11, hg]
      · by_cases hs : s = rayPlus j
        · subst hs; simp [h0, hG]
        · simp [hs, h0, hG]
  have ha : (cellMap (fun s => if s = rayPlus j then launched v l j inc
        else if s = 6 ∧ l = 0 then 0 else if s = 11 ∧ l = launchG inc then 0 else v s)) (rayMinus j) =
      (actOut v l j inc).2 := by
    rw [cellMap_minus]; simp [actOut, mp, m6, m11]
  unfold macroFwd
  simp only [hw]
  rw [ha]

/-- An idle counter ray: the controller applies the plain `L` on its line. -/
-- [helper]
theorem mf_idle (k : Fin 5) (hj : j.val < 3) (hk : k.val < 3) (hkj : k ≠ j) :
    ((macroFwd v P l r j inc e).1 (rayPlus k), (macroFwd v P l r j inc e).1 (rayMinus k)) =
      lineMap (v (rayPlus k)) (v (rayMinus k)) := by
  obtain ⟨h1, h2, h3, h4⟩ := slots_ne j k hj hk hkj
  obtain ⟨p5, p6, p8, p11, m5, m6, m8, m11, -⟩ := slots_park k hk
  rw [mf_unfold v P l r j inc e hj]
  simp only
  split_ifs <;> simp [cellMap_plus, cellMap_minus, h1, h2, h3, h4, p5, p6, p8, p11, m5,
    m6, m8, m11]

/-- The active ray: its line after `L`, with the minus output removed on an absorbing beat. -/
-- [helper]
theorem mf_act (hj : j.val < 3) :
    ((macroFwd v P l r j inc e).1 (rayPlus j), (macroFwd v P l r j inc e).1 (rayMinus j)) =
      ((actOut v l j inc).1,
        if (r = 0 ∧ (actOut v l j inc).2 = ret1Sym inc) ∨ (r ≠ 0 ∧ ¬ r < retDone inc) then 0
        else (actOut v l j inc).2) := by
  obtain ⟨p5, p6, p8, p11, m5, m6, m8, m11, mp⟩ := slots_park j hj
  rw [mf_unfold v P l r j inc e hj]
  simp only
  split_ifs <;> simp_all [cellMap_plus, cellMap_minus, actOut, Ne.symm mp]

/-- Park 0 (ray 3): its wait port 6 is emptied by the first launch, and the first return lands on port 5. -/
-- [helper]
theorem mf_park0 (hj : j.val < 3) :
    ((macroFwd v P l r j inc e).1 5, (macroFwd v P l r j inc e).1 6) =
      (if r = 0 ∧ (actOut v l j inc).2 = ret1Sym inc then 1
        else (lineMap (v 5) (if l = 0 then 0 else v 6)).1, (lineMap (v 5) (if l = 0 then 0 else v 6)).2) := by
  obtain ⟨p5, p6, p8, p11, m5, m6, m8, m11, -⟩ := slots_park j hj
  rw [mf_unfold v P l r j inc e hj]
  simp only
  split_ifs <;> simp_all [cellMap_5, cellMap_6, Ne.symm p5, Ne.symm p6, Ne.symm m5,
    Ne.symm m6]

/-- Park 1 (ray 4): its wait port 11 is emptied by the launch of `G`, and the second return lands on port 8. -/
-- [helper]
theorem mf_park1 (hj : j.val < 3) :
    ((macroFwd v P l r j inc e).1 8, (macroFwd v P l r j inc e).1 11) =
      (if r ≠ 0 ∧ ¬ r < retDone inc then 1
        else (lineMap (v 8) (if l = launchG inc then 0 else v 11)).1,
        (lineMap (v 8) (if l = launchG inc then 0 else v 11)).2) := by
  obtain ⟨p5, p6, p8, p11, m5, m6, m8, m11, -⟩ := slots_park j hj
  rw [mf_unfold v P l r j inc e hj]
  simp only
  have hg := launchG_ne inc
  split_ifs <;> simp_all [cellMap_8, cellMap_11, Ne.symm p8, Ne.symm p11, Ne.symm m8,
    Ne.symm m11]

/-- The controller state after a macro beat. -/
-- [helper]
theorem mf_ctrl (hj : j.val < 3) :
    (macroFwd v P l r j inc e).2 =
      if r = 0 then ⟨P, nextLaunch inc l, if (actOut v l j inc).2 = ret1Sym inc then 1 else 0⟩
      else if r < retDone inc then ⟨P, nextLaunch inc l, r + 1⟩ else ⟨e, 0, 0⟩ := by
  rw [mf_unfold v P l r j inc e hj]
  simp only
  split_ifs <;> simp_all

end Pairs

/-! ## The glued five-ray system -/

/-- Five rays glued at their cell 0, the origin. -/
abbrev Glue := Fin 5 → Ray

/-- The 24 ports of the origin: cell 0 of every ray on its two slots, 0 on the seven unused lines. -/
def dock (x : Glue) : Dock := fun s =>
  match s.val with
  | 0 => (x 0 0).1
  | 1 => (x 1 0).1
  | 2 => (x 1 0).2
  | 3 => (x 0 0).2
  | 4 => (x 2 0).1
  | 5 => (x 3 0).1
  | 6 => (x 3 0).2
  | 7 => (x 2 0).2
  | 8 => (x 4 0).1
  | 11 => (x 4 0).2
  | _ => 0

-- [helper]
theorem dock_plus (x : Glue) (r : Fin 5) : dock x (rayPlus r) = (x r 0).1 := by fin_cases r <;> rfl

-- [helper]
theorem dock_minus (x : Glue) (r : Fin 5) : dock x (rayMinus r) = (x r 0).2 := by fin_cases r <;> rfl

/-- One beat of a ray whose cell 0 outputs `o` (the controller's output) and every other cell applies `L`, then
    the stream. -/
def rayOut (x : Ray) (o : Sym × Sym) : Ray := fun n =>
  ((if n - 1 = 0 then o else lineMap (x (n - 1)).1 (x (n - 1)).2).1,
    (if n + 1 = 0 then o else lineMap (x (n + 1)).1 (x (n + 1)).2).2)

/-- One beat of the glued system: the controller on the origin, `L` on every other cell, then the stream. -/
def glueStep (p : Glue × Ctrl) : Glue × Ctrl :=
  (fun k => rayOut (p.1 k) ((ctrlFwd p.2 (dock p.1)).1 (rayPlus k), (ctrlFwd p.2 (dock p.1)).1 (rayMinus k)),
    (ctrlFwd p.2 (dock p.1)).2)

/-- The inverse controller undoes the beat at the origin. -/
def Rev (p : Glue × Ctrl) : Prop :=
  ctrlInv (ctrlFwd p.2 (dock p.1)).2 (ctrlFwd p.2 (dock p.1)).1 = (dock p.1, p.2)

/-- `k` beats take `a` to `b`, and the inverse controller undoes the origin at each of them. -/
def Path (k : Nat) (a b : Glue × Ctrl) : Prop := glueStep^[k] a = b ∧ ∀ i < k, Rev (glueStep^[i] a)

-- [helper]
theorem path_one {a b : Glue × Ctrl} (h : glueStep a = b) (hr : Rev a) : Path 1 a b :=
  ⟨h, fun i hi => by obtain rfl : i = 0 := by omega
                     exact hr⟩

-- [helper]
theorem path_trans {k m : Nat} {a b c : Glue × Ctrl} (h1 : Path k a b) (h2 : Path m b c) :
    Path (k + m) a c := by
  refine ⟨?_, fun i hi => ?_⟩
  · rw [Nat.add_comm, Function.iterate_add_apply, h1.1, h2.1]
  · by_cases hik : i < k
    · exact h1.2 i hik
    · obtain ⟨d, rfl⟩ : ∃ d, i = k + d := ⟨i - k, by omega⟩
      rw [Nat.add_comm, Function.iterate_add_apply, h1.1]
      exact h2.2 d (by omega)

-- [helper]
theorem path_congr {k k' : Nat} {a b : Glue × Ctrl} (h : Path k a b) (hk : k = k') : Path k' a b := hk ▸ h

/-! ## Rays: the driven beat of `Vibe.Compute.CounterRay3434` is `rayOut` -/

-- [helper]
theorem rayBeat_out (inj : Sym) (x : Ray) (a b : Sym)
    (hab : (if inj ≠ 0 then (inj, (x 0).2) else x 0) = (a, b)) :
    rayBeat inj x = (rayOut x ((lineMap a b).1, 0), (lineMap a b).2) := by
  have hx : ∀ m : Int, (if m = 0 ∧ inj ≠ 0 then (inj, (x 0).2) else x m) = if m = 0 then (a, b) else x m := by
    intro m
    by_cases hm : m = 0
    · subst hm; rw [← hab]; by_cases hi : inj = 0 <;> simp [hi]
    · simp [hm]
  simp only [rayBeat, rayStep, hx]
  refine Prod.ext ?_ ?_
  · funext n
    by_cases h1 : n = -1
    · subst h1; simp [rayOut]
    · have h3 : n + 1 ≠ 0 := by omega
      by_cases h2 : n - 1 = 0 <;> simp [rayOut, h1, h2, h3]
  · simp

-- [helper]
theorem rayStep_out (x : Ray) : rayStep x = rayOut x (lineMap (x 0).1 (x 0).2) := by
  funext n
  unfold rayStep rayOut
  by_cases h1 : n - 1 = 0 <;> by_cases h2 : n + 1 = 0 <;> simp [h1, h2]

-- [helper]
theorem active_out (inj : Sym) (ps : List Port) (hs : Sparse ps) (hfree : inj = 0 ∨ portSym ps 0 true = 0)
    (a b : Sym) (hab : (if inj ≠ 0 then (inj, (toRay ps 0).2) else toRay ps 0) = (a, b)) :
    (lineMap a b).2 = (beat inj ps).2 ∧ rayOut (toRay ps) ((lineMap a b).1, 0) = toRay (beat inj ps).1 := by
  have h := (thm_counter_ray_beat_sparse inj ps hs hfree).1
  rw [rayBeat_out inj _ a b hab] at h
  exact ⟨(Prod.mk.inj h).2, (Prod.mk.inj h).1⟩

/-- A counter of value `c` at beat `t`: `M` on (`2c`, minus) at even beats, on (`2c + 1`, plus) at odd. -/
def cnt (c t : Nat) : List Port := if t % 2 = 0 then counter c else [⟨2 * (c : Int) + 1, true, 1⟩]

-- [helper]
theorem cnt_sparse (c t : Nat) : Sparse (cnt c t) := by
  unfold cnt Sparse counter; split_ifs <;> simp

-- [helper]
theorem cnt_beat (c t : Nat) : beat 0 (cnt c t) = (cnt c (t + 1), 0) := by
  obtain ⟨h1, h2, -⟩ := thm_counter_ray_idle c 0 0
  unfold cnt
  by_cases ht : t % 2 = 0
  · simp only [ht, ↓reduceIte, show ¬ (t + 1) % 2 = 0 by omega, h1]
  · simp only [ht, ↓reduceIte, show (t + 1) % 2 = 0 by omega, h2]

-- [helper]
theorem idle_out (c t : Nat) :
    rayOut (toRay (cnt c t)) (lineMap (toRay (cnt c t) 0).1 (toRay (cnt c t) 0).2) = toRay (cnt c (t + 1)) := by
  obtain ⟨h1, h2⟩ := active_out 0 (cnt c t) (cnt_sparse c t) (Or.inl rfl) (toRay (cnt c t) 0).1
    (toRay (cnt c t) 0).2 (by simp)
  rw [cnt_beat] at h1 h2
  have e : lineMap (toRay (cnt c t) 0).1 (toRay (cnt c t) 0).2 =
      ((lineMap (toRay (cnt c t) 0).1 (toRay (cnt c t) 0).2).1, 0) := Prod.ext rfl h1
  rw [e]; exact h2

/-- A ray holding at most `o.1` on (1, plus) and `o.2` on (-1, minus). -/
def point (o : Sym × Sym) : Ray := fun n => (if n = 1 then o.1 else 0, if n = -1 then o.2 else 0)

-- [helper]
theorem rayOut_point (x : Ray) (hx : ∀ m, m ≠ 0 → x m = (0, 0)) (o : Sym × Sym) : rayOut x o = point o := by
  funext n
  by_cases h1 : n = 1
  · subst h1; simp [rayOut, point, hx 2 (by decide), thm_counter_line_vacuum]
  · by_cases h2 : n = -1
    · subst h2; simp [rayOut, point, hx (-2) (by decide), thm_counter_line_vacuum]
    · have e1 : n - 1 ≠ 0 := by omega
      have e2 : n + 1 ≠ 0 := by omega
      simp [rayOut, point, h1, h2, e1, e2, hx (n - 1) e1, hx (n + 1) e2, thm_counter_line_vacuum]

-- [helper]
theorem toRay_nil : toRay [] = point (0, 0) := by
  funext n; simp [toRay, portSym, point]

-- [helper]
theorem toRay_land : toRay [⟨1, true, 1⟩] = point (1, 0) := by
  funext n
  by_cases h : n = 1
  · subst h; simp [toRay, portSym, point]
  · simp [toRay, portSym, point, h, Ne.symm h]

-- [helper]
theorem cnt_zero (c t : Nat) : toRay (cnt c t) 0 = (0, if t % 2 = 0 ∧ c = 0 then 1 else 0) := by
  unfold cnt counter
  by_cases ht : t % 2 = 0
  · by_cases hc : c = 0
    · subst hc; simp [ht, toRay, portSym]
    · have : (2 * (c : Int)) ≠ 0 := by omega
      simp [ht, hc, toRay, portSym, this]
  · have : (2 * (c : Int) + 1) ≠ 0 := by omega
    simp [ht, toRay, portSym, this]

-- [helper]
theorem cnt0_even (t : Nat) (ht : t % 2 = 0) : ∀ m, m ≠ 0 → toRay (cnt 0 t) m = (0, 0) := by
  intro m hm
  simp [cnt, ht, counter, toRay, portSym, Ne.symm hm]

-- [helper]
theorem cnt0_odd (t : Nat) (ht : t % 2 = 1) : toRay (cnt 0 t) = point (1, 0) := by
  rw [← toRay_land]; simp [cnt, show ¬ t % 2 = 0 by omega]

/-! ### Particles never reach negative cells -/

/-- A sparse list with every particle at a cell `≥ 0` and every plus-port particle at a cell `≥ 1`: then the
    launch port (plus port of cell 0) is free. -/
def Low (ps : List Port) : Prop := Sparse ps ∧ ∀ q ∈ ps, 0 ≤ q.pos ∧ (q.plus = true → 1 ≤ q.pos)

-- [helper]
theorem portSym_ne_zero (ps : List Port) (n : Int) (s : Bool) (h : portSym ps n s ≠ 0) :
    ∃ q ∈ ps, q.pos = n ∧ q.plus = s := by
  unfold portSym at h
  cases hf : ps.find? (fun q => decide (q.pos = n) && q.plus == s) with
  | none => rw [hf] at h; exact absurd rfl h
  | some q =>
    have hq := List.find?_some hf
    simp only [Bool.and_eq_true, decide_eq_true_eq, beq_iff_eq] at hq
    exact ⟨q, List.mem_of_find?_eq_some hf, hq.1, hq.2⟩

-- [helper]
theorem low_plus0 (ps : List Port) (h : Low ps) : portSym ps 0 true = 0 := by
  by_contra hne
  obtain ⟨q, hq, h1, h2⟩ := portSym_ne_zero ps 0 true hne
  have := (h.2 q hq).2 h2
  omega

-- [helper]
theorem outPort_shape (p : Port) (b : Sym) :
    ((outPort p b).plus = true ∧ (outPort p b).pos = p.pos + 1) ∨
      ((outPort p b).plus = false ∧ (outPort p b).pos = p.pos - 1) := by
  simp only [outPort]; split_ifs <;> simp

-- [helper]
theorem low_beat (inj : Sym) (ps : List Port) (h : Low ps) : Low (beat inj ps).1 := by
  refine ⟨(thm_counter_ray_beat_sparse inj ps h.1 (Or.inr (low_plus0 ps h))).2, ?_⟩
  intro q hq
  unfold beat at hq
  rw [List.mem_filter] at hq
  obtain ⟨hq, hk⟩ := hq
  unfold stepPorts at hq
  obtain ⟨p, hp, rfl⟩ := List.mem_map.1 hq
  have hp0 : 0 ≤ p.pos := by
    unfold CounterRay3434.launch at hp
    split_ifs at hp
    · exact (h.2 p hp).1
    · rcases List.mem_cons.1 hp with rfl | hp
      · simp
      · exact (h.2 p hp).1
  rcases outPort_shape p (portSym (CounterRay3434.launch inj ps) p.pos (!p.plus)) with ⟨h1, h2⟩ | ⟨h1, h2⟩
  · rw [h2]; exact ⟨by omega, fun _ => by omega⟩
  · have hne : p.pos - 1 ≠ -1 := by
      intro e
      simp [keep, h1, h2, e] at hk
    rw [h2, h1]
    exact ⟨by omega, fun h => absurd h (by decide)⟩

/-! ### The macros of `Vibe.Compute.CounterRay3434`, beat by beat -/

/-- The launch schedule of a macro. -/
def schedOf (inc : Bool) : Nat → Sym := if inc then incLaunch else decLaunch

/-- What a macro absorbs at each beat. -/
def absorbOf (inc : Bool) (c : Nat) : Nat → Sym := if inc then incAbsorb c else decAbsorb c

/-- A macro's length from its launch beat through its second absorption: `4c + 11` (INC), `4c + 7` (DEC). -/
def macroLen (inc : Bool) (c : Nat) : Nat := 4 * c + retDone inc + 1

/-- The active ray `t` beats into a macro from the counter `c`. -/
def act (inc : Bool) (c t : Nat) : List Port := (beats (schedOf inc) 0 t (counter c)).1

-- [helper]
theorem beats_fst_succ (s : Nat → Sym) (t0 n : Nat) (ps : List Port) :
    (beats s t0 (n + 1) ps).1 = (beat (s (t0 + n)) (beats s t0 n ps).1).1 := by
  induction n generalizing t0 ps with
  | zero => simp [beats]
  | succ n ih =>
    show (beats s (t0 + 1) (n + 1) (beat (s t0) ps).1).1 =
      (beat (s (t0 + (n + 1))) (beats s (t0 + 1) n (beat (s t0) ps).1).1).1
    rw [ih, show t0 + 1 + n = t0 + (n + 1) by omega]

-- [helper]
theorem beats_snd_get (s : Nat → Sym) (t0 n : Nat) (ps : List Port) (i : Nat) (hi : i < n) :
    (beats s t0 n ps).2[i]? = some (beat (s (t0 + i)) (beats s t0 i ps).1).2 := by
  induction n generalizing t0 ps i with
  | zero => omega
  | succ n ih =>
    cases i with
    | zero => simp [beats]
    | succ i =>
      simp only [beats, List.getElem?_cons_succ]
      rw [ih (t0 + 1) _ i (by omega), show t0 + 1 + i = t0 + (i + 1) by omega]

-- [helper]
theorem low_act (inc : Bool) (c t : Nat) : Low (act inc c t) := by
  induction t with
  | zero =>
    refine ⟨by simp [act, beats, counter, Sparse], ?_⟩
    simp [act, beats, counter]
  | succ t ih =>
    unfold act; rw [beats_fst_succ]; exact low_beat _ _ ih

-- [helper]
theorem act_succ (inc : Bool) (c t : Nat) : act inc c (t + 1) = (beat (schedOf inc t) (act inc c t)).1 := by
  unfold act; rw [beats_fst_succ, Nat.zero_add]

-- [helper]
theorem schedOf_eq (inc : Bool) (t : Nat) :
    schedOf inc t = if t = 0 then firstSym inc else if t = launchG inc then 6 else 0 := by
  cases inc <;> simp [schedOf, incLaunch, decLaunch, firstSym, launchG]

-- [helper]
theorem absorbOf_eq (inc : Bool) (c t : Nat) :
    absorbOf inc c t = if t = 4 * c then ret1Sym inc else if t = 4 * c + retDone inc then ret2Sym inc else 0 := by
  cases inc <;> simp [absorbOf, incAbsorb, decAbsorb, ret1Sym, ret2Sym, retDone]

-- [helper]
theorem macro_run (inc : Bool) (c : Nat) (hc : inc = false → 1 ≤ c) :
    (∀ i < macroLen inc c, (beat (schedOf inc i) (act inc c i)).2 = absorbOf inc c i) ∧
    act inc c (macroLen inc c) = cnt (if inc then c + 1 else c - 1) 1 := by
  have get : ∀ f : Nat → Sym, (beats (schedOf inc) 0 (macroLen inc c) (counter c)).2 =
      (List.range (macroLen inc c)).map f → ∀ i < macroLen inc c, (beat (schedOf inc i) (act inc c i)).2 = f i := by
    intro f hf i hi
    have h := beats_snd_get (schedOf inc) 0 (macroLen inc c) (counter c) i hi
    rw [hf, List.getElem?_map, List.getElem?_range hi, Nat.zero_add] at h
    exact (Option.some.inj h).symm
  cases inc with
  | true =>
    have h := (thm_counter_ray_inc c).1
    have hl : macroLen true c = 4 * c + 11 := by simp [macroLen, retDone]
    have hs : schedOf true = incLaunch := rfl
    rw [← hl, ← hs] at h
    refine ⟨get _ (by rw [h]; rfl), ?_⟩
    unfold act; rw [h]
    simp [cnt]; omega
  | false =>
    have h := (thm_counter_ray_dec c (hc rfl)).1
    have hl : macroLen false c = 4 * c + 7 := by simp [macroLen, retDone]
    have hs : schedOf false = decLaunch := rfl
    rw [← hl, ← hs] at h
    refine ⟨get _ (by rw [h]; rfl), ?_⟩
    unfold act; rw [h]
    have := hc rfl
    simp [cnt]; omega

-- [helper]
theorem sched_facts (inc : Bool) (c : Nat) (hdec : inc = false → 1 ≤ c) :
    ret1Sym inc ≠ 0 ∧ ret2Sym inc ≠ 0 ∧ 6 ≤ retDone inc ∧ retDone inc % 2 = 0 ∧ launchG inc % 2 = 0 ∧
      6 ≤ launchG inc ∧ launchG inc ≤ 4 * c + retDone inc := by
  cases inc
  · have := hdec rfl
    simp [ret1Sym, ret2Sym, retDone, launchG]
    omega
  · simp [ret1Sym, ret2Sym, retDone, launchG]

-- [helper]
theorem nextLaunch_min (inc : Bool) (t : Nat) :
    nextLaunch inc (min t (launchG inc + 1)) = min (t + 1) (launchG inc + 1) := by
  cases inc <;> simp only [nextLaunch, launchG] <;> split_ifs <;> omega

-- [helper]
theorem nil_out (o : Sym × Sym) : rayOut (toRay []) o = point o :=
  rayOut_point _ (fun m _ => by rw [toRay_nil]; simp [point]) o

-- [helper]
theorem even_out (t : Nat) (ht : t % 2 = 0) (o : Sym × Sym) : rayOut (toRay (cnt 0 t)) o = point o :=
  rayOut_point _ (cnt0_even t ht) o

/-! ## One macro on the glued system -/

/-- The glued state `t` beats into a macro on counter ray `j` (counter values `cs`): the active ray as in
    `Vibe.Compute.CounterRay3434`, the other counters idle, park 0 away from beat 1 through `4c`, park 1 away from
    beat `launchG + 1` through `4c + retDone`. -/
def macroGlue (j : Fin 5) (inc : Bool) (cs : Fin 5 → Nat) (t : Nat) : Glue := fun k =>
  if k = j then toRay (act inc (cs j) t)
  else if k = 3 then toRay (if t = 0 ∨ 4 * cs j < t then cnt 0 t else [])
  else if k = 4 then toRay (if t ≤ launchG inc ∨ 4 * cs j + retDone inc < t then cnt 0 t else [])
  else toRay (cnt (cs k) t)

/-- The controller `t` beats into a macro. -/
def macroCtrl (P : Fin 17) (inc : Bool) (c t : Nat) : Ctrl := ⟨P, min t (launchG inc + 1), t - 4 * c⟩

-- [helper]
theorem macro_out (j : Fin 5) (inc : Bool) (cs : Fin 5 → Nat) (P e : Fin 17) (t : Nat)
    (hj : j.val < 3) (hdec : inc = false → 1 ≤ cs j) (ht : t < macroLen inc (cs j)) :
    (fun k => rayOut (macroGlue j inc cs t k)
        ((macroFwd (dock (macroGlue j inc cs t)) P (min t (launchG inc + 1)) (t - 4 * cs j) j inc e).1 (rayPlus k),
         (macroFwd (dock (macroGlue j inc cs t)) P (min t (launchG inc + 1)) (t - 4 * cs j) j inc e).1
          (rayMinus k))) = macroGlue j inc cs (t + 1) ∧
    (macroFwd (dock (macroGlue j inc cs t)) P (min t (launchG inc + 1)) (t - 4 * cs j) j inc e).2 =
      (if t + 1 = macroLen inc (cs j) then ⟨e, 0, 0⟩ else macroCtrl P inc (cs j) (t + 1)) := by
  obtain ⟨f1, -, f3, f4, f5, f6, f7⟩ := sched_facts inc (cs j) hdec
  have hlen : macroLen inc (cs j) = 4 * cs j + retDone inc + 1 := rfl
  set x := macroGlue j inc cs t with hx
  set v := dock x with hv
  set l := min t (launchG inc + 1) with hl
  have hlow := low_act inc (cs j) t
  obtain ⟨hRunOut, -⟩ := macro_run inc (cs j) hdec
  have hxj : x j = toRay (act inc (cs j) t) := by simp [hx, macroGlue]
  have hv0 : v (rayPlus j) = 0 := by rw [hv, dock_plus, hxj]; exact low_plus0 _ hlow
  have hlaunch : launched v l j inc = schedOf inc t := by
    rw [schedOf_eq]; unfold launched
    by_cases h0 : t = 0
    · have : l = 0 := by omega
      simp [this, h0]
    · by_cases hG : t = launchG inc
      · have : l = launchG inc := by omega
        simp [this, hG, launchG_ne inc]
      · have h1 : l ≠ 0 := by omega
        have h2 : l ≠ launchG inc := by omega
        simp [h1, h2, h0, hG, hv0]
  have hpre : (if schedOf inc t ≠ 0 then (schedOf inc t, (toRay (act inc (cs j) t) 0).2)
      else toRay (act inc (cs j) t) 0) = (launched v l j inc, v (rayMinus j)) := by
    rw [hlaunch, hv, dock_minus, hxj]
    by_cases h : schedOf inc t = 0
    · simp only [h, ne_eq, not_true_eq_false, ↓reduceIte]
      exact Prod.ext (low_plus0 _ hlow) rfl
    · simp [h]
  obtain ⟨hA2, hA1⟩ := active_out _ _ hlow.1 (Or.inr (low_plus0 _ hlow)) _ _ hpre
  have hout2 : (actOut v l j inc).2 = absorbOf inc (cs j) t := by rw [actOut, hA2, hRunOut t ht]
  have hab1 : (t - 4 * cs j = 0 ∧ (actOut v l j inc).2 = ret1Sym inc) ↔ t = 4 * cs j := by
    rw [hout2, absorbOf_eq]
    constructor
    · rintro ⟨h1, h2⟩
      by_contra hne
      have hne2 : t ≠ 4 * cs j + retDone inc := by omega
      simp [hne, hne2] at h2
      exact f1 h2.symm
    · intro h; simp [h]
  have hex : (t - 4 * cs j ≠ 0 ∧ ¬ t - 4 * cs j < retDone inc) ↔ t = 4 * cs j + retDone inc := by omega
  have hzero : t ≠ 4 * cs j → t ≠ 4 * cs j + retDone inc → (actOut v l j inc).2 = 0 := by
    intro h1 h2; rw [hout2, absorbOf_eq]; simp [h1, h2]
  refine ⟨?_, ?_⟩
  · funext k
    by_cases hkj : k = j
    · rw [hkj, mf_act v P l _ j inc e hj]
      have h0 : (if (t - 4 * cs j = 0 ∧ (actOut v l j inc).2 = ret1Sym inc) ∨
          (t - 4 * cs j ≠ 0 ∧ ¬ t - 4 * cs j < retDone inc) then 0 else (actOut v l j inc).2) = 0 := by
        split_ifs with h
        · rfl
        · rw [hab1, hex, not_or] at h
          exact hzero h.1 h.2
      rw [h0, hxj]
      unfold actOut
      rw [hA1, ← act_succ]
      simp [macroGlue]
    · have hj3 : j ≠ 3 := fun h => by rw [h] at hj; exact absurd hj (by decide)
      have hj4 : j ≠ 4 := fun h => by rw [h] at hj; exact absurd hj (by decide)
      by_cases hk3 : k = 3
      · rw [hk3]
        have e1 : (macroFwd v P l (t - 4 * cs j) j inc e).1 (rayPlus 3) =
            (macroFwd v P l (t - 4 * cs j) j inc e).1 5 := rfl
        have e2 : (macroFwd v P l (t - 4 * cs j) j inc e).1 (rayMinus 3) =
            (macroFwd v P l (t - 4 * cs j) j inc e).1 6 := rfl
        rw [e1, e2, mf_park0 v P l _ j inc e hj]
        simp only [hab1]
        have hv5 : v 5 = (x 3 0).1 := rfl
        have hv6 : v 6 = (x 3 0).2 := rfl
        have hx3 : x 3 = toRay (if t = 0 ∨ 4 * cs j < t then cnt 0 t else []) := by
          simp [hx, macroGlue, Ne.symm hj3]
        have hy3 : macroGlue j inc cs (t + 1) 3 =
            toRay (if t + 1 = 0 ∨ 4 * cs j < t + 1 then cnt 0 (t + 1) else []) := by
          simp [macroGlue, Ne.symm hj3]
        rw [hy3, hv5, hv6, hx3]
        by_cases h0 : t = 0
        · have hl0 : l = 0 := by omega
          subst h0
          simp only [hl0, true_or, ↓reduceIte, cnt_zero, Nat.zero_mod, thm_counter_line_vacuum,
            even_out 0 rfl]
          by_cases hc : cs j = 0
          · simp [hc, cnt0_odd 1 rfl]
          · simp [hc, toRay_nil]
        · have hl0 : l ≠ 0 := by omega
          by_cases hp : 4 * cs j < t
          · have hn : ¬ t = 4 * cs j := by omega
            simp only [h0, hp, or_true, ↓reduceIte, hl0, hn, show 4 * cs j < t + 1 by omega]
            exact idle_out 0 t
          · have hz : toRay ([] : List Port) 0 = (0, 0) := rfl
            simp only [h0, hp, or_false, ↓reduceIte, hl0, hz, thm_counter_line_vacuum, nil_out]
            by_cases hn : t = 4 * cs j
            · simp only [hn, ↓reduceIte, show 4 * cs j < 4 * cs j + 1 by omega, or_true]
              rw [cnt0_odd _ (by omega)]
            · simp only [hn, ↓reduceIte, show ¬ 4 * cs j < t + 1 by omega, or_false, show t + 1 ≠ 0 by omega,
                toRay_nil]
      by_cases hk4 : k = 4
      · rw [hk4]
        have e1 : (macroFwd v P l (t - 4 * cs j) j inc e).1 (rayPlus 4) =
            (macroFwd v P l (t - 4 * cs j) j inc e).1 8 := rfl
        have e2 : (macroFwd v P l (t - 4 * cs j) j inc e).1 (rayMinus 4) =
            (macroFwd v P l (t - 4 * cs j) j inc e).1 11 := rfl
        rw [e1, e2, mf_park1 v P l _ j inc e hj]
        simp only [hex]
        have hv8 : v 8 = (x 4 0).1 := rfl
        have hv11 : v 11 = (x 4 0).2 := rfl
        have hx4 : x 4 = toRay (if t ≤ launchG inc ∨ 4 * cs j + retDone inc < t then cnt 0 t else []) := by
          simp [hx, macroGlue, Ne.symm hj4]
        have hy4 : macroGlue j inc cs (t + 1) 4 =
            toRay (if t + 1 ≤ launchG inc ∨ 4 * cs j + retDone inc < t + 1 then cnt 0 (t + 1) else []) := by
          simp [macroGlue, Ne.symm hj4]
        rw [hy4, hv8, hv11, hx4]
        by_cases hlt : t < launchG inc
        · have hlG : l ≠ launchG inc := by omega
          have hn : ¬ t = 4 * cs j + retDone inc := by omega
          simp only [show t ≤ launchG inc by omega, true_or, ↓reduceIte, hlG, hn,
            show t + 1 ≤ launchG inc by omega]
          exact idle_out 0 t
        · by_cases hG : t = launchG inc
          · have hlG : l = launchG inc := by omega
            simp only [show t ≤ launchG inc by omega, true_or, ↓reduceIte, hlG, cnt_zero,
              show t % 2 = 0 by omega, true_and, thm_counter_line_vacuum, even_out t (by omega)]
            by_cases hn : t = 4 * cs j + retDone inc
            · simp only [hn, ↓reduceIte, show 4 * cs j + retDone inc < 4 * cs j + retDone inc + 1 by omega,
                or_true]
              rw [cnt0_odd _ (by omega)]
            · simp only [hn, ↓reduceIte, show ¬ t + 1 ≤ launchG inc by omega,
                show ¬ 4 * cs j + retDone inc < t + 1 by omega, or_false, toRay_nil]
          · have hlG : l ≠ launchG inc := by omega
            have hz : toRay ([] : List Port) 0 = (0, 0) := rfl
            simp only [show ¬ t ≤ launchG inc by omega, show ¬ 4 * cs j + retDone inc < t by omega, or_false,
              ↓reduceIte, hlG, hz, thm_counter_line_vacuum, nil_out]
            by_cases hn : t = 4 * cs j + retDone inc
            · simp only [hn, ↓reduceIte, show 4 * cs j + retDone inc < 4 * cs j + retDone inc + 1 by omega,
                or_true]
              rw [cnt0_odd _ (by omega)]
            · simp only [hn, ↓reduceIte, show ¬ t + 1 ≤ launchG inc by omega,
                show ¬ 4 * cs j + retDone inc < t + 1 by omega, or_false, toRay_nil]
      · have hk : k.val < 3 := by
          have h3 : k.val ≠ 3 := fun h => hk3 (Fin.ext h)
          have h4 : k.val ≠ 4 := fun h => hk4 (Fin.ext h)
          omega
        rw [mf_idle v P l _ j inc e k hj hk hkj, hv, dock_plus, dock_minus]
        have hxk : x k = toRay (cnt (cs k) t) := by simp [hx, macroGlue, hkj, hk3, hk4]
        rw [hxk, idle_out]
        simp [macroGlue, hkj, hk3, hk4]
  · rw [mf_ctrl v P l _ j inc e hj, hout2, absorbOf_eq, hl, nextLaunch_min]
    unfold macroCtrl
    by_cases h1 : t - 4 * cs j = 0
    · have hn : t + 1 ≠ macroLen inc (cs j) := by omega
      simp only [h1, ↓reduceIte, hn, Ctrl.mk.injEq, true_and]
      by_cases h2 : t = 4 * cs j
      · simp [h2]
      · have h3 : t ≠ 4 * cs j + retDone inc := by omega
        simp only [h2, h3, ↓reduceIte]
        simp only [f1.symm, ↓reduceIte]
        omega
    · by_cases h2 : t - 4 * cs j < retDone inc
      · have hn : t + 1 ≠ macroLen inc (cs j) := by omega
        simp only [h1, h2, ↓reduceIte, hn, Ctrl.mk.injEq, true_and]
        omega
      · have hn : t + 1 = macroLen inc (cs j) := by omega
        simp [h1, h2, hn]

/-! ## Reversal of a macro beat at the origin -/

section Reverse

variable (v : Dock) (P : Fin 17) (l r : Nat) (j : Fin 5) (inc : Bool) (e : Fin 17)

/-- The origin before `L` on a macro beat. -/
def preOf : Dock :=
  if l = 0 then Function.update (Function.update v 6 0) (rayPlus j) (firstSym inc)
  else if l = launchG inc then Function.update (Function.update v 11 0) (rayPlus j) 6 else v

-- [helper]
theorem macroFwd_pre : macroFwd v P l r j inc e =
    if r = 0 then
      if cellMap (preOf v l j inc) (rayMinus j) = ret1Sym inc then
        (Function.update (Function.update (cellMap (preOf v l j inc)) (rayMinus j) 0) 5 1, ⟨P, nextLaunch inc l, 1⟩)
      else (cellMap (preOf v l j inc), ⟨P, nextLaunch inc l, 0⟩)
    else if r < retDone inc then (cellMap (preOf v l j inc), ⟨P, nextLaunch inc l, r + 1⟩)
    else (Function.update (Function.update (cellMap (preOf v l j inc)) (rayMinus j) 0) 8 1, ⟨e, 0, 0⟩) := rfl

/-- The tail of `macroInv` after `L⁻¹`. -/
def invTail (w : Dock) (rr : Nat) (pe : Fin 17) : Dock × Ctrl :=
  if l = launchG inc + 1 then
    if w (rayPlus j) = 6 then (Function.update (Function.update w (rayPlus j) 0) 11 1, ⟨P, launchG inc, rr⟩)
    else (w, ⟨P, launchG inc + 1, rr⟩)
  else if 1 < l then (w, ⟨P, l - 1, rr⟩)
  else (Function.update (Function.update w (rayPlus j) 0) 6 1, ⟨pe, 0, 0⟩)

-- [helper]
theorem macroInv_eq (pe : Fin 17) : macroInv v P l r j inc pe =
    invTail P l j inc (cellMapInv (if r = 1 then Function.update (Function.update v 5 0) (rayMinus j) (ret1Sym inc)
      else v)) (r - 1) pe := rfl

private theorem upd_cancel {α β : Type} [DecidableEq α] (f : α → β) (a b : α) (x y : β) (hab : a ≠ b) :
    Function.update (Function.update (Function.update (Function.update f a x) b y) b (f b)) a (f a) = f := by
  funext s
  by_cases h1 : s = a
  · subst h1; simp
  · by_cases h2 : s = b
    · subst h2; simp [h1]
    · simp [h1, h2]

-- [helper]
theorem pre_plus : preOf v l j inc (rayPlus j) = launched v l j inc := by
  unfold preOf launched; split_ifs <;> simp

-- [helper]
theorem pre_cell (hj : j.val < 3) :
    cellMap (preOf v l j inc) (rayPlus j) = (actOut v l j inc).1 ∧
    cellMap (preOf v l j inc) (rayMinus j) = (actOut v l j inc).2 ∧
    cellMap (preOf v l j inc) 5 = (lineMap (v 5) (if l = 0 then 0 else v 6)).1 ∧
    cellMap (preOf v l j inc) 8 = (lineMap (v 8) (if l = launchG inc then 0 else v 11)).1 := by
  obtain ⟨p5, p6, p8, p11, m5, m6, m8, m11, mp⟩ := slots_park j hj
  have hg := launchG_ne inc
  rw [cellMap_plus, cellMap_minus, cellMap_5, cellMap_8, pre_plus v l j inc]
  unfold preOf actOut
  split_ifs with h0 h1 <;> simp_all [Ne.symm p5, Ne.symm p6, Ne.symm p8, Ne.symm p11, Ne.symm hg]

/-- Undoing the launches recovers the origin and the launch counter. -/
-- [helper]
theorem unlaunch (pe : Fin 17) (rr : Nat) (hl : l ≤ launchG inc + 1) (m1 : v (rayPlus j) = 0)
    (m2 : l = 0 → v 6 = 1) (m3 : l = launchG inc → v 11 = 1) (hj : j.val < 3) :
    invTail P (nextLaunch inc l) j inc (preOf v l j inc) rr pe =
      (v, ⟨if l = 0 then pe else P, l, if l = 0 then 0 else rr⟩) := by
  obtain ⟨p5, p6, p8, p11, -⟩ := slots_park j hj
  have hg : 6 ≤ launchG inc := by cases inc <;> decide
  unfold invTail
  by_cases h0 : l = 0
  · subst h0
    have hn : nextLaunch inc 0 = 1 := by simp [nextLaunch]
    have hpre : preOf v 0 j inc = Function.update (Function.update v 6 0) (rayPlus j) (firstSym inc) := by
      simp [preOf]
    have e := upd_cancel v 6 (rayPlus j) (0 : Sym) (firstSym inc) (Ne.symm p6)
    rw [m1, m2 rfl] at e
    simp only [hn, show (1 : Nat) ≠ launchG inc + 1 by omega, ↓reduceIte, lt_irrefl, hpre, e]
  · by_cases hG : l = launchG inc
    · subst hG
      have hn : nextLaunch inc (launchG inc) = launchG inc + 1 := by simp [nextLaunch, h0]
      have hpre : preOf v (launchG inc) j inc = Function.update (Function.update v 11 0) (rayPlus j) 6 := by
        simp [preOf, h0]
      have h6 : preOf v (launchG inc) j inc (rayPlus j) = 6 := by rw [hpre]; simp
      have e := upd_cancel v 11 (rayPlus j) (0 : Sym) 6 (Ne.symm p11)
      rw [m1, m3 rfl] at e
      simp only [hn, ↓reduceIte, h6, h0, hpre, e]
    · have hpre : preOf v l j inc = v := by simp [preOf, h0, hG]
      by_cases hL : l = launchG inc + 1
      · subst hL
        have hn : nextLaunch inc (launchG inc + 1) = launchG inc + 1 := by
          simp only [nextLaunch, show launchG inc + 1 ≠ 0 by omega, show ¬ launchG inc + 1 < launchG inc by omega,
            show launchG inc + 1 ≠ launchG inc by omega, ↓reduceIte]
        simp [hn, hpre, m1]
      · have hn : nextLaunch inc l = l + 1 := by
          simp only [nextLaunch, h0, ↓reduceIte, show l < launchG inc by omega]
        simp only [hn, show l + 1 ≠ launchG inc + 1 by omega, ↓reduceIte, show 1 < l + 1 by omega, hpre, h0,
          Nat.add_sub_cancel]

-- [helper]
theorem exit_tail (hj : j.val < 3) (m1 : v (rayPlus j) = 0) (m3 : l = launchG inc → v 11 = 1)
    (hl : l = launchG inc ∨ l = launchG inc + 1) :
    (if preOf v l j inc (rayPlus j) = 6 then
      (Function.update (Function.update (preOf v l j inc) (rayPlus j) 0) 11 1, (⟨P, launchG inc, retDone inc⟩ : Ctrl))
      else (preOf v l j inc, ⟨P, launchG inc + 1, retDone inc⟩)) = (v, ⟨P, l, retDone inc⟩) := by
  obtain ⟨p5, p6, p8, p11, -⟩ := slots_park j hj
  have hg := launchG_ne inc
  rcases hl with hG | hG
  · subst hG
    have hpre : preOf v (launchG inc) j inc = Function.update (Function.update v 11 0) (rayPlus j) 6 := by
      simp [preOf, hg]
    have h6 : preOf v (launchG inc) j inc (rayPlus j) = 6 := by rw [hpre]; simp
    have e := upd_cancel v 11 (rayPlus j) (0 : Sym) 6 (Ne.symm p11)
    rw [m1, m3 rfl] at e
    simp only [h6, ↓reduceIte, hpre, e]
  · subst hG
    have hpre : preOf v (launchG inc + 1) j inc = v := by simp [preOf]
    simp [hpre, m1]

-- [helper]
theorem ctrlInv_mac (pe : Fin 17) (ent : Option (Fin 17)) (hinv : bennettInvRow P = .mac j inc ent pe)
    (q : Ctrl) (u : Dock) (hq : q.phase = P) (h1 : q.launch ≠ 0) :
    ctrlInv q u = macroInv u P q.launch q.ret j inc pe := by
  unfold ctrlInv
  rw [hq, hinv]
  cases ent <;> simp [h1]

/-- The inverse controller undoes a macro beat, given the local facts that hold on every reachable state: the
    active plus port is free, the park tokens wait where the launches take them, the land ports are free where
    the returns land, and the second return is the expected symbol. -/
-- [helper]
theorem macro_rev (hj : j.val < 3) (pe : Fin 17) (ent : Option (Fin 17))
    (hinv : bennettInvRow P = .mac j inc ent pe)
    (hl : l ≤ launchG inc + 1) (hr : r ≤ retDone inc) (hl0 : l = 0 → r = 0)
    (m1 : v (rayPlus j) = 0) (m2 : l = 0 → v 6 = 1) (m3 : l = launchG inc → v 11 = 1)
    (m4 : r = 0 → (actOut v l j inc).2 = ret1Sym inc → (lineMap (v 5) (if l = 0 then 0 else v 6)).1 = 0)
    (m5 : r = retDone inc → (actOut v l j inc).2 = ret2Sym inc ∧
      (lineMap (v 8) (if l = launchG inc then 0 else v 11)).1 = 0 ∧ launchG inc ≤ l)
    (hexit : r = retDone inc → bennettInvRow e = .exit P j inc ∨
      ∃ p, bennettInvRow e = .merge j p P inc ∧ (actOut v l j inc).1 ≠ 1) :
    ctrlInv (macroFwd v P l r j inc e).2 (macroFwd v P l r j inc e).1 = (v, ⟨if l = 0 then pe else P, l, r⟩) := by
  obtain ⟨p5, p6, p8, p11, m5', m6', m8', m11', mp⟩ := slots_park j hj
  obtain ⟨c1, c2, c5, c8⟩ := pre_cell v l j inc hj
  have hD : 6 ≤ retDone inc := by cases inc <;> decide
  have hG : 6 ≤ launchG inc := by cases inc <;> decide
  have hnl : nextLaunch inc l ≠ 0 := by unfold nextLaunch; split_ifs <;> omega
  rw [macroFwd_pre]
  by_cases hr0 : r = 0
  · subst hr0
    by_cases hab : cellMap (preOf v l j inc) (rayMinus j) = ret1Sym inc
    · simp only [↓reduceIte, hab]
      rw [ctrlInv_mac P j inc pe ent hinv _ _ rfl hnl, macroInv_eq]
      simp only [↓reduceIte]
      have h5 : cellMap (preOf v l j inc) 5 = 0 := by rw [c5]; exact m4 rfl (c2 ▸ hab)
      rw [show (0 : Sym) = cellMap (preOf v l j inc) 5 from h5.symm, ← hab,
        upd_cancel _ (rayMinus j) 5 _ _ m5', cellMapInv_cellMap, unlaunch v P l j inc pe _ hl m1 m2 m3 hj]
      simp
    · simp only [↓reduceIte, hab]
      rw [ctrlInv_mac P j inc pe ent hinv _ _ rfl hnl, macroInv_eq]
      simp only [show (0 : Nat) ≠ 1 by decide, ↓reduceIte]
      rw [cellMapInv_cellMap, unlaunch v P l j inc pe _ hl m1 m2 m3 hj]
      simp
  · have hl1 : l ≠ 0 := fun h => hr0 (hl0 h)
    by_cases hrD : r < retDone inc
    · simp only [hr0, ↓reduceIte, hrD]
      rw [ctrlInv_mac P j inc pe ent hinv _ _ rfl hnl, macroInv_eq]
      simp only [show r + 1 ≠ 1 by omega, ↓reduceIte]
      rw [cellMapInv_cellMap, unlaunch v P l j inc pe _ hl m1 m2 m3 hj]
      simp [hl1]
    · have hrD' : r = retDone inc := by omega
      obtain ⟨n2, n8, nG⟩ := m5 hrD'
      simp only [hr0, ↓reduceIte, hrD]
      have hv' : ctrlInv ⟨e, 0, 0⟩ (Function.update (Function.update (cellMap (preOf v l j inc)) (rayMinus j) 0) 8 1) =
          exitInv (Function.update (Function.update (cellMap (preOf v l j inc)) (rayMinus j) 0) 8 1) P j inc := by
        rcases hexit hrD' with h | ⟨p, h, hne⟩
        · unfold ctrlInv; rw [h]
        · unfold ctrlInv; rw [h]
          have : Function.update (Function.update (cellMap (preOf v l j inc)) (rayMinus j) 0) 8 1 (rayPlus j) ≠ 1 := by
            simp [Ne.symm mp, p8, c1, hne]
          simp only [this, ↓reduceIte]
      rw [hv']
      unfold exitInv
      simp only
      have h8 : cellMap (preOf v l j inc) 8 = 0 := by rw [c8]; exact n8
      have hm : cellMap (preOf v l j inc) (rayMinus j) = ret2Sym inc := by rw [c2]; exact n2
      have ec := upd_cancel (cellMap (preOf v l j inc)) (rayMinus j) 8 (0 : Sym) 1 m8'
      rw [h8, hm] at ec
      rw [ec, cellMapInv_cellMap, exit_tail v P l j inc hj m1 m3 (by omega)]
      simp [hl1, hrD']

end Reverse

/-! ## A whole macro as a reversible path -/

-- [helper]
theorem macro_act (j : Fin 5) (inc : Bool) (cs : Fin 5 → Nat) (t : Nat) (hdec : inc = false → 1 ≤ cs j) (ht : t < macroLen inc (cs j)) :
    dock (macroGlue j inc cs t) (rayPlus j) = 0 ∧
    launched (dock (macroGlue j inc cs t)) (min t (launchG inc + 1)) j inc = schedOf inc t ∧
    (actOut (dock (macroGlue j inc cs t)) (min t (launchG inc + 1)) j inc).2 = absorbOf inc (cs j) t := by
  set x := macroGlue j inc cs t with hx
  set v := dock x with hv
  set l := min t (launchG inc + 1) with hl
  have hlow := low_act inc (cs j) t
  obtain ⟨hRunOut, -⟩ := macro_run inc (cs j) hdec
  have hxj : x j = toRay (act inc (cs j) t) := by simp [hx, macroGlue]
  have hv0 : v (rayPlus j) = 0 := by rw [hv, dock_plus, hxj]; exact low_plus0 _ hlow
  have hlaunch : launched v l j inc = schedOf inc t := by
    rw [schedOf_eq]; unfold launched
    by_cases h0 : t = 0
    · have : l = 0 := by omega
      simp [this, h0]
    · by_cases hG : t = launchG inc
      · have : l = launchG inc := by omega
        simp [this, hG, launchG_ne inc]
      · have h1 : l ≠ 0 := by omega
        have h2 : l ≠ launchG inc := by omega
        simp [h1, h2, h0, hG, hv0]
  have hpre : (if schedOf inc t ≠ 0 then (schedOf inc t, (toRay (act inc (cs j) t) 0).2)
      else toRay (act inc (cs j) t) 0) = (launched v l j inc, v (rayMinus j)) := by
    rw [hlaunch, hv, dock_minus, hxj]
    by_cases h : schedOf inc t = 0
    · simp only [h, ne_eq, not_true_eq_false, ↓reduceIte]
      exact Prod.ext (low_plus0 _ hlow) rfl
    · simp [h]
  obtain ⟨hA2, -⟩ := active_out _ _ hlow.1 (Or.inr (low_plus0 _ hlow)) _ _ hpre
  exact ⟨hv0, hlaunch, by rw [actOut, hA2, hRunOut t ht]⟩

private theorem gr_plus : ∀ b : Sym, (lineMap 0 b).2 = 9 → (lineMap 0 b).1 ≠ 1 := by decide

/-- On every beat of a macro, the inverse controller undoes the origin. -/
-- [helper]
theorem macro_rev_at (j : Fin 5) (inc : Bool) (cs : Fin 5 → Nat) (P e pe : Fin 17) (ent : Option (Fin 17))
    (t : Nat) (hj : j.val < 3) (hdec : inc = false → 1 ≤ cs j) (ht : t < macroLen inc (cs j))
    (hinv : bennettInvRow P = .mac j inc ent pe)
    (hexit : bennettInvRow e = .exit P j inc ∨ (inc = true ∧ ∃ p, bennettInvRow e = .merge j p P inc)) :
    ctrlInv (macroFwd (dock (macroGlue j inc cs t)) P (min t (launchG inc + 1)) (t - 4 * cs j) j inc e).2
      (macroFwd (dock (macroGlue j inc cs t)) P (min t (launchG inc + 1)) (t - 4 * cs j) j inc e).1 =
      (dock (macroGlue j inc cs t), ⟨if min t (launchG inc + 1) = 0 then pe else P, min t (launchG inc + 1),
        t - 4 * cs j⟩) := by
  obtain ⟨f1, f2, f3, f4, f5, f6, f7⟩ := sched_facts inc (cs j) hdec
  have hlen : macroLen inc (cs j) = 4 * cs j + retDone inc + 1 := rfl
  obtain ⟨hv0, hla, hout⟩ := macro_act j inc cs t hdec ht
  have hj3 : j ≠ 3 := fun h => by rw [h] at hj; exact absurd hj (by decide)
  have hj4 : j ≠ 4 := fun h => by rw [h] at hj; exact absurd hj (by decide)
  set x := macroGlue j inc cs t with hx
  have hx3 : x 3 = toRay (if t = 0 ∨ 4 * cs j < t then cnt 0 t else []) := by
    simp [hx, macroGlue, Ne.symm hj3]
  have hx4 : x 4 = toRay (if t ≤ launchG inc ∨ 4 * cs j + retDone inc < t then cnt 0 t else []) := by
    simp [hx, macroGlue, Ne.symm hj4]
  have hv5 : dock x 5 = (x 3 0).1 := rfl
  have hv6 : dock x 6 = (x 3 0).2 := rfl
  have hv8 : dock x 8 = (x 4 0).1 := rfl
  have hv11 : dock x 11 = (x 4 0).2 := rfl
  have hz : toRay ([] : List Port) 0 = (0, 0) := rfl
  rw [absorbOf_eq] at hout
  apply macro_rev _ P _ _ j inc e hj pe ent hinv (by omega) (by omega) (by omega) hv0
  · intro h0
    have : t = 0 := by omega
    subst this
    rw [hv6, hx3]; simp [cnt_zero]
  · intro hG
    have : t = launchG inc := by omega
    rw [hv11, hx4]
    simp only [show t ≤ launchG inc by omega, true_or, ↓reduceIte, cnt_zero]
    simp [show t % 2 = 0 by omega]
  · intro hr0 hab
    have h4 : t = 4 * cs j := by
      by_contra hne
      have hne2 : t ≠ 4 * cs j + retDone inc := by omega
      simp [hne, hne2] at hout
      rw [hout] at hab
      exact f1 hab.symm
    rw [hv5, hv6, hx3]
    by_cases h0 : t = 0
    · subst h0
      simp [cnt_zero, thm_counter_line_vacuum]
    · simp [h0, show ¬ 4 * cs j < t by omega, hz, thm_counter_line_vacuum]
  · intro hrD
    have hT : t = 4 * cs j + retDone inc := by omega
    refine ⟨by rw [hout]; simp [hT, show retDone inc ≠ 0 by omega], ?_, by omega⟩
    rw [hv8, hv11, hx4]
    by_cases hG : t = launchG inc
    · have hl : min t (launchG inc + 1) = launchG inc := by omega
      simp only [hl, ↓reduceIte, show t ≤ launchG inc by omega, true_or, cnt_zero]
      simp [thm_counter_line_vacuum]
    · have hl : min t (launchG inc + 1) ≠ launchG inc := by omega
      simp [hl, show ¬ t ≤ launchG inc by omega, show ¬ 4 * cs j + retDone inc < t by omega, hz,
        thm_counter_line_vacuum]
  · intro hrD
    rcases hexit with h | ⟨hinc, p, h⟩
    · exact Or.inl h
    · refine Or.inr ⟨p, h, ?_⟩
      subst hinc
      have hD : retDone true = 10 := rfl
      have hT : t = 4 * cs j + 10 := by omega
      have hG6 : launchG true = 6 := rfl
      have hs : schedOf true t = 0 := by
        rw [schedOf_eq, hG6]; simp only [show t ≠ 0 by omega, show t ≠ 6 by omega, ↓reduceIte]
      unfold actOut
      rw [hla, hs]
      apply gr_plus
      have := hout
      unfold actOut at this
      rw [hla, hs] at this
      rw [this]; simp [hT, ret2Sym, retDone]

/-- A whole macro: from the counters `cs` (counter `j` active) at the macro's first beat, controller `⟨pe, 0, 0⟩`
    (the macro's own entry for INC, the dispatch for DEC), `macroLen` beats reach the exit phase `e` with
    counter `j` moved by one, and the inverse controller undoes every beat. -/
-- [helper]
theorem macro_path (j : Fin 5) (inc : Bool) (cs : Fin 5 → Nat) (P e pe : Fin 17) (ent : Option (Fin 17))
    (hj : j.val < 3) (hdec : inc = false → 1 ≤ cs j)
    (hrow : bennettRow P = .mac j inc e) (hinv : bennettInvRow P = .mac j inc ent pe)
    (hexit : bennettInvRow e = .exit P j inc ∨ (inc = true ∧ ∃ p, bennettInvRow e = .merge j p P inc))
    (h0 : ctrlFwd ⟨pe, 0, 0⟩ (dock (macroGlue j inc cs 0)) = macroFwd (dock (macroGlue j inc cs 0)) P 0 0 j inc e) :
    Path (macroLen inc (cs j)) (macroGlue j inc cs 0, ⟨pe, 0, 0⟩)
      (macroGlue j inc cs (macroLen inc (cs j)), ⟨e, 0, 0⟩) := by
  set N := macroLen inc (cs j) with hN
  let cq : Nat → Ctrl := fun t => if t = 0 then ⟨pe, 0, 0⟩ else if t = N then ⟨e, 0, 0⟩ else macroCtrl P inc (cs j) t
  have hN1 : 1 ≤ N := by simp [hN, macroLen]
  have hfwd : ∀ t < N, ctrlFwd (cq t) (dock (macroGlue j inc cs t)) =
      macroFwd (dock (macroGlue j inc cs t)) P (min t (launchG inc + 1)) (t - 4 * cs j) j inc e := by
    intro t ht
    by_cases h : t = 0
    · subst h; simp only [cq, ↓reduceIte, h0, Nat.zero_min, Nat.zero_sub]
    · simp only [cq, h, ↓reduceIte, show t ≠ N by omega, macroCtrl]
      unfold ctrlFwd; rw [hrow]
  have key : ∀ t ≤ N, Path t (macroGlue j inc cs 0, ⟨pe, 0, 0⟩) (macroGlue j inc cs t, cq t) := by
    intro t
    induction t with
    | zero => intro _; exact ⟨rfl, fun i hi => absurd hi (Nat.not_lt_zero _)⟩
    | succ t ih =>
      intro ht
      refine path_trans (ih (by omega)) (path_one ?_ ?_)
      · obtain ⟨o1, o2⟩ := macro_out j inc cs P e t hj hdec (by omega)
        unfold glueStep
        simp only [hfwd t (by omega)]
        rw [o1, o2]
        simp only [cq, show t + 1 ≠ 0 by omega, ↓reduceIte]
        rw [← hN]
      · unfold Rev
        simp only [hfwd t (by omega)]
        rw [macro_rev_at j inc cs P e pe ent t hj hdec (by omega) hinv hexit]
        by_cases h : t = 0
        · subst h; simp [cq]
        · simp only [cq, h, ↓reduceIte, show t ≠ N by omega, macroCtrl, show min t (launchG inc + 1) ≠ 0 by omega]
  have := key N le_rfl
  simpa [cq, show N ≠ 0 by omega] using this

/-! ## Encoded states and plain beats -/

/-- The encoded glued state of counter values `cs` (rays 3 and 4 hold the two park tokens, value 0) at a beat of
    parity `t`. -/
def enc (cs : Fin 5 → Nat) (t : Nat) : Glue := fun k => toRay (cnt (cs k) t)

/-- The counter vector `(c1, c2, c3)` on rays 0, 1, 2. -/
def cv (a b c : Nat) : Fin 5 → Nat := fun k => if k = 0 then a else if k = 1 then b else if k = 2 then c else 0

-- [helper]
theorem cnt_add_two (c t : Nat) : cnt c (t + 2) = cnt c t := by
  unfold cnt; simp

-- [helper]
theorem cnt_odd_eq (c t : Nat) (ht : t % 2 = 1) : cnt c t = cnt c 1 := by
  unfold cnt; simp [ht]

-- [helper]
theorem enc_two (cs : Fin 5 → Nat) : enc cs 2 = enc cs 0 := by
  funext k; simp [enc, cnt_add_two _ 0]

-- [helper]
theorem path_enc_two {k : Nat} {a : Glue × Ctrl} {cs : Fin 5 → Nat} {q : Ctrl} (h : Path k a (enc cs 2, q)) :
    Path k a (enc cs 0, q) := by rw [enc_two] at h; exact h

-- [helper]
theorem inv_plain (n p : Fin 17) (v : Dock) (h : bennettInvRow n = .plain p) :
    ctrlInv ⟨n, 0, 0⟩ (cellMap v) = (v, ⟨p, 0, 0⟩) := by
  unfold ctrlInv; rw [h]; simp only [cellMapInv_cellMap]

-- [helper]
theorem inv_entry (n p pe : Fin 17) (j : Fin 5) (inc : Bool) (v : Dock) (h : bennettInvRow n = .mac j inc (some p) pe) :
    ctrlInv ⟨n, 0, 0⟩ (cellMap v) = (v, ⟨p, 0, 0⟩) := by
  unfold ctrlInv; rw [h]; simp only [and_self, ↓reduceIte, cellMapInv_cellMap]

-- [helper]
theorem inv_merge (n p m : Fin 17) (j : Fin 5) (inc : Bool) (v : Dock) (h : bennettInvRow n = .merge j p m inc)
    (hm : cellMap v (rayPlus j) = 1) : ctrlInv ⟨n, 0, 0⟩ (cellMap v) = (v, ⟨p, 0, 0⟩) := by
  unfold ctrlInv; rw [h]; simp only [hm, ↓reduceIte, cellMapInv_cellMap]

/-- The glued step when the origin applies the plain `L`. -/
-- [helper]
theorem step_plain (cs : Fin 5 → Nat) (t : Nat) (q q' : Ctrl) (h : ctrlFwd q (dock (enc cs t)) = (cellMap (dock (enc cs t)), q')) :
    glueStep (enc cs t, q) = (enc cs (t + 1), q') := by
  unfold glueStep
  rw [h]
  refine Prod.ext ?_ rfl
  funext k
  simp only [cellMap_plus, cellMap_minus, dock_plus, dock_minus]
  exact idle_out _ _

/-- A plain beat of phase `p` to `n`, undone by the inverse row of `n`. -/
-- [helper]
theorem plain_path (cs : Fin 5 → Nat) (t : Nat) (p n : Fin 17) (hrow : bennettRow p = .plain n)
    (hinv : ctrlInv ⟨n, 0, 0⟩ (cellMap (dock (enc cs t))) = (dock (enc cs t), ⟨p, 0, 0⟩)) :
    Path 1 (enc cs t, ⟨p, 0, 0⟩) (enc cs (t + 1), ⟨n, 0, 0⟩) := by
  have hf : ctrlFwd ⟨p, 0, 0⟩ (dock (enc cs t)) = (cellMap (dock (enc cs t)), ⟨n, 0, 0⟩) := by
    unfold ctrlFwd; rw [hrow]
  refine path_one (step_plain cs t _ _ hf) ?_
  unfold Rev; simp only [hf, hinv]

/-- The plus port of ray `j` after `L` holds `M` at an even beat iff counter `j` is 0. -/
-- [helper]
theorem enc_plus_M (cs : Fin 5 → Nat) (j : Fin 5) (h : cs j = 0) :
    cellMap (dock (enc cs 0)) (rayPlus j) = 1 := by
  rw [cellMap_plus, dock_plus, dock_minus]
  simp [enc, cnt_zero, h]
  decide

-- [helper]
theorem enc_minus (cs : Fin 5 → Nat) (j : Fin 5) : dock (enc cs 0) (rayMinus j) = if cs j = 0 then 1 else 0 := by
  rw [dock_minus]; simp [enc, cnt_zero]

/-- A macro from an encoded even state to the encoded odd state with counter `j` moved by one. -/
-- [helper]
theorem macro_enc (j : Fin 5) (inc : Bool) (cs : Fin 5 → Nat) (P e pe : Fin 17) (ent : Option (Fin 17))
    (hj : j.val < 3) (hdec : inc = false → 1 ≤ cs j) (h3 : cs 3 = 0) (h4 : cs 4 = 0)
    (hrow : bennettRow P = .mac j inc e) (hinv : bennettInvRow P = .mac j inc ent pe)
    (hexit : bennettInvRow e = .exit P j inc ∨ (inc = true ∧ ∃ p, bennettInvRow e = .merge j p P inc))
    (h0 : ctrlFwd ⟨pe, 0, 0⟩ (dock (enc cs 0)) = macroFwd (dock (enc cs 0)) P 0 0 j inc e) :
    Path (macroLen inc (cs j)) (enc cs 0, ⟨pe, 0, 0⟩)
      (enc (Function.update cs j (if inc then cs j + 1 else cs j - 1)) 1, ⟨e, 0, 0⟩) := by
  obtain ⟨-, -, -, f4, -⟩ := sched_facts inc (cs j) hdec
  have hj3 : j ≠ 3 := fun h => by rw [h] at hj; exact absurd hj (by decide)
  have hj4 : j ≠ 4 := fun h => by rw [h] at hj; exact absurd hj (by decide)
  have e0 : macroGlue j inc cs 0 = enc cs 0 := by
    funext k
    by_cases hk : k = j
    · subst hk; simp [macroGlue, enc, act, beats, cnt]
    · by_cases hk3 : k = 3
      · subst hk3; simp [macroGlue, enc, hk, h3]
      · by_cases hk4 : k = 4
        · subst hk4; simp [macroGlue, enc, hk, h4]
        · simp [macroGlue, enc, hk, hk3, hk4]
  have eN : macroGlue j inc cs (macroLen inc (cs j)) =
      enc (Function.update cs j (if inc then cs j + 1 else cs j - 1)) 1 := by
    have hodd : macroLen inc (cs j) % 2 = 1 := by unfold macroLen; omega
    funext k
    by_cases hk : k = j
    · subst hk; simp [macroGlue, enc, (macro_run inc (cs k) hdec).2]
    · by_cases hk3 : k = 3
      · subst hk3
        simp [macroGlue, enc, hk, h3, show 4 * cs j < macroLen inc (cs j) by unfold macroLen; omega,
          cnt_odd_eq 0 _ hodd]
      · by_cases hk4 : k = 4
        · subst hk4
          simp [macroGlue, enc, hk, h4, show 4 * cs j + retDone inc < macroLen inc (cs j) by unfold macroLen; omega,
            cnt_odd_eq 0 _ hodd]
        · simp [macroGlue, enc, hk, hk3, hk4, cnt_odd_eq _ _ hodd]
  have := macro_path j inc cs P e pe ent hj hdec hrow hinv hexit (by rw [e0]; exact h0)
  rw [e0, eN] at this
  exact this

-- [helper]
theorem upd_cv0 (a b c x : Nat) : Function.update (cv a b c) 0 x = cv x b c := by
  funext k; fin_cases k <;> simp [cv]
-- [helper]
theorem upd_cv1 (a b c x : Nat) : Function.update (cv a b c) 1 x = cv a x c := by
  funext k; fin_cases k <;> simp [cv]
-- [helper]
theorem upd_cv2 (a b c x : Nat) : Function.update (cv a b c) 2 x = cv a b x := by
  funext k; fin_cases k <;> simp [cv]

/-! ## Bennett's program on the glued system -/

/-- The DEC macro at a dispatch whose zero test fails: the controller's first beat is the macro's. -/
-- [helper]
theorem dispatch_dec (cs : Fin 5 → Nat) (D z m e : Fin 17) (j : Fin 5) (hrow : bennettRow D = .dispatch j z m e)
    (hc : cs j ≠ 0) :
    ctrlFwd ⟨D, 0, 0⟩ (dock (enc cs 0)) = macroFwd (dock (enc cs 0)) m 0 0 j false e := by
  unfold ctrlFwd; rw [hrow]; dsimp only; rw [enc_minus]; simp [hc]

/-- A dispatch whose zero test reads `M`: one plain beat to `z`. -/
-- [helper]
theorem dispatch_zero (cs : Fin 5 → Nat) (D z m e : Fin 17) (j : Fin 5) (hrow : bennettRow D = .dispatch j z m e)
    (hc : cs j = 0) (hinv : ctrlInv ⟨z, 0, 0⟩ (cellMap (dock (enc cs 0))) = (dock (enc cs 0), ⟨D, 0, 0⟩)) :
    Path 1 (enc cs 0, ⟨D, 0, 0⟩) (enc cs 1, ⟨z, 0, 0⟩) := by
  have hf : ctrlFwd ⟨D, 0, 0⟩ (dock (enc cs 0)) = (cellMap (dock (enc cs 0)), ⟨z, 0, 0⟩) := by
    unfold ctrlFwd; rw [hrow]; dsimp only; rw [enc_minus]; simp [hc]
  refine path_one (step_plain cs 0 _ _ hf) ?_
  unfold Rev; simp only [hf, hinv]

/-- One iteration of loop 1: `(a + 1, b, c)` to `(a, b + 2, c + 1)`, from dispatch to dispatch. -/
-- [helper]
theorem loop1_step (a b c : Nat) :
    Path (4 * a + 8 * b + 4 * c + 52) (enc (cv (a + 1) b c) 0, ⟨2, 0, 0⟩) (enc (cv a (b + 2) (c + 1)) 0, ⟨2, 0, 0⟩) := by
  have d := macro_enc 0 false (cv (a + 1) b c) 3 4 2 none (by decide) (fun _ => by simp [cv]) rfl rfl rfl rfl
    (Or.inl rfl) (dispatch_dec _ 2 10 3 4 0 rfl (by simp [cv]))
  simp only [cv, ↓reduceIte, Bool.false_eq_true] at d
  rw [upd_cv0] at d
  have p1 := path_enc_two (plain_path (cv a b c) 1 4 5 rfl (inv_entry 5 4 5 1 true _ rfl))
  have i1 := macro_enc 1 true (cv a b c) 5 6 5 (some 4) (by decide) (by simp) rfl rfl rfl rfl (Or.inl rfl)
    (by unfold ctrlFwd; rfl)
  simp only [cv, ↓reduceIte, Fin.isValue] at i1
  rw [upd_cv1] at i1
  have p2 := path_enc_two (plain_path (cv a (b + 1) c) 1 6 7 rfl (inv_entry 7 6 7 1 true _ rfl))
  have i2 := macro_enc 1 true (cv a (b + 1) c) 7 8 7 (some 6) (by decide) (by simp) rfl rfl rfl rfl (Or.inl rfl)
    (by unfold ctrlFwd; rfl)
  simp only [cv, ↓reduceIte, Fin.isValue] at i2
  rw [upd_cv1] at i2
  have p3 := path_enc_two (plain_path (cv a (b + 2) c) 1 8 9 rfl (inv_entry 9 8 9 2 true _ rfl))
  have i3 := macro_enc 2 true (cv a (b + 2) c) 9 1 9 (some 8) (by decide) (by simp) rfl rfl rfl rfl
    (Or.inr ⟨rfl, 0, rfl⟩) (by unfold ctrlFwd; rfl)
  simp only [cv, ↓reduceIte, Fin.isValue] at i3
  rw [upd_cv2] at i3
  have p4 := path_enc_two (plain_path (cv a (b + 2) (c + 1)) 1 1 2 rfl (inv_plain 2 1 _ rfl))
  have := path_trans (path_trans (path_trans (path_trans (path_trans (path_trans (path_trans d p1) i1) p2) i2) p3)
    i3) p4
  refine path_congr this ?_
  simp [macroLen, retDone]
  ring

-- [helper]
theorem path_refl (a : Glue × Ctrl) : Path 0 a a := ⟨rfl, fun _ hi => absurd hi (Nat.not_lt_zero _)⟩

/-- Loop 1 from `(a, b, c)` at its dispatch: after `12a² + 8ab + 4ac + 40a` beats it is at `(0, b + 2a, c + a)`. -/
-- [helper]
theorem loop1 (a : Nat) : ∀ b c : Nat,
    Path (12 * a * a + 8 * a * b + 4 * a * c + 40 * a) (enc (cv a b c) 0, ⟨2, 0, 0⟩)
      (enc (cv 0 (b + 2 * a) (c + a)) 0, ⟨2, 0, 0⟩) := by
  induction a with
  | zero => intro b c; simpa using path_refl (enc (cv 0 b c) 0, ⟨2, 0, 0⟩)
  | succ a ih =>
    intro b c
    have h := path_trans (loop1_step a b c) (ih (b + 2) (c + 1))
    rw [show b + 2 + 2 * a = b + 2 * (a + 1) by ring, show c + 1 + a = c + (a + 1) by ring] at h
    exact path_congr h (by ring)

/-- Loop 1 ends: the zero test on `c1` reads `M`, two plain beats to loop 2's dispatch. -/
-- [helper]
theorem loop1_exit (b c : Nat) : Path 2 (enc (cv 0 b c) 0, ⟨2, 0, 0⟩) (enc (cv 0 b c) 0, ⟨11, 0, 0⟩) := by
  have z := dispatch_zero (cv 0 b c) 2 10 3 4 0 rfl (by simp [cv])
    (inv_merge 10 2 14 0 true _ rfl (enc_plus_M _ 0 (by simp [cv])))
  have p := path_enc_two (plain_path (cv 0 b c) 1 10 11 rfl (inv_plain 11 10 _ rfl))
  exact path_trans z p

/-- One iteration of loop 2: `(a, b, c + 1)` to `(a + 1, b, c)`. -/
-- [helper]
theorem loop2_step (a b c : Nat) :
    Path (4 * a + 4 * c + 24) (enc (cv a b (c + 1)) 0, ⟨11, 0, 0⟩) (enc (cv (a + 1) b c) 0, ⟨11, 0, 0⟩) := by
  have d := macro_enc 2 false (cv a b (c + 1)) 12 13 11 none (by decide) (fun _ => by simp [cv]) rfl rfl rfl rfl
    (Or.inl rfl) (dispatch_dec _ 11 15 12 13 2 rfl (by simp [cv]))
  simp only [cv, ↓reduceIte, Bool.false_eq_true, Fin.isValue] at d
  rw [upd_cv2] at d
  have p1 := path_enc_two (plain_path (cv a b c) 1 13 14 rfl (inv_entry 14 13 14 0 true _ rfl))
  have i := macro_enc 0 true (cv a b c) 14 10 14 (some 13) (by decide) (by simp) rfl rfl rfl rfl
    (Or.inr ⟨rfl, 2, rfl⟩) (by unfold ctrlFwd; rfl)
  simp only [cv, ↓reduceIte, Fin.isValue] at i
  rw [upd_cv0] at i
  have p2 := path_enc_two (plain_path (cv (a + 1) b c) 1 10 11 rfl (inv_plain 11 10 _ rfl))
  refine path_congr (path_trans (path_trans (path_trans d p1) i) p2) ?_
  simp [macroLen, retDone]
  ring

/-- Loop 2 from `(a, b, c)` at its dispatch: after `4ac + 4c² + 20c` beats it is at `(a + c, b, 0)`. -/
-- [helper]
theorem loop2 (c : Nat) : ∀ a b : Nat,
    Path (4 * a * c + 4 * c * c + 20 * c) (enc (cv a b c) 0, ⟨11, 0, 0⟩) (enc (cv (a + c) b 0) 0, ⟨11, 0, 0⟩) := by
  induction c with
  | zero => intro a b; simpa using path_refl (enc (cv a b 0) 0, ⟨11, 0, 0⟩)
  | succ c ih =>
    intro a b
    have h := path_trans (loop2_step a b c) (ih (a + 1) b)
    rw [show a + 1 + c = a + (c + 1) by ring] at h
    exact path_congr h (by ring)

/-- Loop 2 ends: the zero test on `c3` reads `M`, two plain beats to `haltEven`. -/
-- [helper]
theorem loop2_exit (a b : Nat) : Path 2 (enc (cv a b 0) 0, ⟨11, 0, 0⟩) (enc (cv a b 0) 0, ⟨16, 0, 0⟩) := by
  have z := dispatch_zero (cv a b 0) 11 15 12 13 2 rfl (by simp [cv]) (inv_plain 15 11 _ rfl)
  have p := path_enc_two (plain_path (cv a b 0) 1 15 16 rfl (inv_plain 16 15 _ rfl))
  exact path_trans z p

/-- The start: two plain beats to loop 1's dispatch (the inverse of the first reads `M` on ray 2's plus port, since
    `c3 = 0`). -/
-- [helper]
theorem start_path (a b : Nat) : Path 2 (enc (cv a b 0) 0, ⟨0, 0, 0⟩) (enc (cv a b 0) 0, ⟨2, 0, 0⟩) := by
  have p0 := plain_path (cv a b 0) 0 0 1 rfl (inv_merge 1 0 9 2 true _ rfl (enc_plus_M _ 2 (by simp [cv])))
  have p1 := path_enc_two (plain_path (cv a b 0) 1 1 2 rfl (inv_plain 2 1 _ rfl))
  exact path_trans p0 p1

/-- The run time of Bennett's program from `(c1, c2, 0)`: `16 c1² + 8 c1 c2 + 60 c1 + 6` beats. -/
def bennettTime (c1 c2 : Nat) : Nat := 16 * c1 * c1 + 8 * c1 * c2 + 60 * c1 + 6

-- [helper]
theorem bennett_path (c1 c2 : Nat) :
    Path (bennettTime c1 c2) (enc (cv c1 c2 0) 0, ⟨0, 0, 0⟩) (enc (cv c1 (c2 + 2 * c1) 0) 0, ⟨16, 0, 0⟩) := by
  have h1 := start_path c1 c2
  have h2 := loop1 c1 c2 0
  have h3 := loop1_exit (c2 + 2 * c1) (0 + c1)
  have h4 := loop2 (0 + c1) 0 (c2 + 2 * c1)
  have h5 := loop2_exit (0 + (0 + c1)) (c2 + 2 * c1)
  have h := path_trans (path_trans (path_trans (path_trans h1 h2) h3) h4) h5
  simp only [Nat.zero_add] at h
  exact path_congr h (by unfold bennettTime; ring)

/-! ## The honeycomb -/

/-- A configuration of the honeycomb: a symbol on each of the 24 ports of every cell. -/
abbrev Config := Mat5 → Fin 24 → Sym

/-- One beat of the coupled system `U_sys`: the controller on the origin cell (frame `mat5Id`), `L` on every
    other cell, then the stream `S` along the code's frames. -/
def sysStep (p : Config × Ctrl) : Config × Ctrl :=
  (stream mat5Mul counterFrame oppSlot
      (fun h => if h = mat5Id then (ctrlFwd p.2 (p.1 mat5Id)).1 else cellMap (p.1 h)),
    (ctrlFwd p.2 (p.1 mat5Id)).2)

/-- The candidate inverse `V`: `S⁻¹`, then the inverse controller on the origin and `L⁻¹` on every other cell. -/
def sysInv (p : Config × Ctrl) : Config × Ctrl :=
  ((fun h => if h = mat5Id then (ctrlInv p.2 (streamInv mat5Mul counterFrame p.1 mat5Id)).1
      else cellMapInv (streamInv mat5Mul counterFrame p.1 h)),
    (ctrlInv p.2 (streamInv mat5Mul counterFrame p.1 mat5Id)).2)

-- [helper]
theorem mat5Mul_assoc' (a b c : Mat5) : mat5Mul (mat5Mul a b) c = mat5Mul a (mat5Mul b c) := by
  apply Matrix.of.injective; simp only [toMat5_mul, mul_assoc]

-- [helper]
theorem mat5Mul_id' (a : Mat5) : mat5Mul a mat5Id = a := by
  apply Matrix.of.injective; simp only [toMat5_mul, toMat5_id, mul_one]

-- [helper]
theorem mat5_id_mul (a : Mat5) : mat5Mul mat5Id a = a := by
  apply Matrix.of.injective; simp only [toMat5_mul, toMat5_id, one_mul]

/-- `V` undoes a beat of `U_sys` whenever the inverse controller undoes the origin. -/
-- [helper]
theorem sys_inv_step (y : Config) (q : Ctrl)
    (h : ctrlInv (ctrlFwd q (y mat5Id)).2 (ctrlFwd q (y mat5Id)).1 = (y mat5Id, q)) :
    sysInv (sysStep (y, q)) = (y, q) := by
  obtain ⟨-, hs, -, -⟩ := thm_stream_bijective (α := Sym) mat5Mul mat5Id mat5Mul_assoc' mat5Mul_id' oppSlot
    (fun s => (thm_24_facets_geometry.2.1 s).1) counterFrame thm_counter_frames_antipodal
  unfold sysInv sysStep
  simp only [hs, ↓reduceIte, h]
  refine Prod.ext ?_ rfl
  funext g
  by_cases hg : g = mat5Id
  · subst hg; simp
  · simp [hg, cellMapInv_cellMap]

/-! ### The cells of a ray, and their Pell heights -/

/-- The frame of the plus slot of ray `r`. -/
def kp (r : Fin 5) : Mat5 := counterFrame (rayPlus r)

/-- The frame of the minus slot of ray `r`. -/
def km (r : Fin 5) : Mat5 := counterFrame (rayMinus r)

/-- `k ^ n`, multiplied on the right. -/
def mpow (k : Mat5) : Nat → Mat5
  | 0 => mat5Id
  | n + 1 => mat5Mul (mpow k n) k

/-- Cell `n` of ray `r`: `k_plus ^ n` for `n ≥ 0`, `k_minus ^ (-n)` for `n < 0`. -/
def rayCell (r : Fin 5) : Int → Mat5
  | .ofNat n => mpow (kp r) n
  | .negSucc n => mpow (km r) (n + 1)

-- [helper]
theorem opp_plus (r : Fin 5) : oppSlot (rayPlus r) = rayMinus r := by fin_cases r <;> rfl

-- [helper]
theorem opp_minus (r : Fin 5) : oppSlot (rayMinus r) = rayPlus r := by fin_cases r <;> rfl

-- [helper]
theorem kp_km (r : Fin 5) : mat5Mul (kp r) (km r) = mat5Id := by
  have := thm_counter_frames_antipodal (rayPlus r); rwa [opp_plus] at this

-- [helper]
theorem km_kp (r : Fin 5) : mat5Mul (km r) (kp r) = mat5Id := by
  have := thm_counter_frames_antipodal (rayMinus r); rwa [opp_minus] at this

-- [helper]
theorem cell_zero (r : Fin 5) : rayCell r 0 = mat5Id := rfl

-- [helper]
theorem cell_succ (r : Fin 5) (n : Int) : mat5Mul (rayCell r n) (kp r) = rayCell r (n + 1) := by
  rcases n with n | n
  · rfl
  · cases n with
    | zero =>
      show mat5Mul (mat5Mul mat5Id (km r)) (kp r) = rayCell r 0
      rw [mat5_id_mul, km_kp]; rfl
    | succ m =>
      rw [show Int.negSucc (m + 1) + 1 = Int.negSucc m by omega]
      show mat5Mul (mat5Mul (mpow (km r) (m + 1)) (km r)) (kp r) = mpow (km r) (m + 1)
      rw [mat5Mul_assoc', km_kp, mat5Mul_id']

-- [helper]
theorem cell_pred (r : Fin 5) (n : Int) : mat5Mul (rayCell r n) (km r) = rayCell r (n - 1) := by
  rcases n with n | n
  · cases n with
    | zero =>
      rw [show Int.ofNat 0 - 1 = Int.negSucc 0 by rfl]
      rfl
    | succ m =>
      rw [show Int.ofNat (m + 1) - 1 = Int.ofNat m by rw [Int.ofNat_eq_natCast, Int.ofNat_eq_natCast]; omega]
      show mat5Mul (mat5Mul (mpow (kp r) m) (kp r)) (km r) = mpow (kp r) m
      rw [mat5Mul_assoc', kp_km, mat5Mul_id']
  · rw [show Int.negSucc n - 1 = Int.negSucc (n + 1) by omega]
    rfl

/-- `6 w - z`, entry by entry. -/
def comb (w z : Vec5) : Vec5 := fun k => ⟨6 * (w k).a - (z k).a, 6 * (w k).b - (z k).b⟩

-- [helper]
theorem mat5Vec_comb (A : Mat5) (w z : Vec5) : mat5Vec A (comb w z) = comb (mat5Vec A w) (mat5Vec A z) := by
  funext i
  apply ZSqrt2.ext <;> simp only [mat5Vec, comb, sum5, ZSqrt2.add, ZSqrt2.mul] <;> ring

-- [helper]
theorem mat5Vec_mul (A B : Mat5) (v : Vec5) : mat5Vec (mat5Mul A B) v = mat5Vec A (mat5Vec B v) := by
  rw [mat5Vec_eq_mulVec, mat5Vec_eq_mulVec, mat5Vec_eq_mulVec, toMat5_mul, Matrix.mulVec_mulVec]

-- [helper]
theorem mat5Vec_id (v : Vec5) : mat5Vec mat5Id v = v := by
  rw [mat5Vec_eq_mulVec, toMat5_id, Matrix.one_mulVec]

/-- The finite check: `k_s² c0 = 6 k_s c0 - c0`, and the height of `k_s c0` is 3. -/
def pellOK (s : Fin 24) : Bool :=
  decide (mat5Vec (counterFrame s) (mat5Vec (counterFrame s) baseCenter) =
    comb (mat5Vec (counterFrame s) baseCenter) baseCenter) &&
  decide ((mat5Vec (counterFrame s) baseCenter 4).a = 3)

-- [helper]
theorem pell_slots : ∀ r : Fin 5, pellOK (rayPlus r) = true ∧ pellOK (rayMinus r) = true := by
  decide +kernel

/-- The heights `h_n` (entry 4 of `k ^ n c0`, rational part) of a frame with `k² c0 = 6 k c0 - c0` and
    `h_1 = 3`: `h_(n+2) = 6 h_(n+1) - h_n`, so `1 = h_0 < h_1 < h_2 < ...` (1, 3, 17, 99, ...). -/
-- [helper]
theorem height_grow (k : Mat5)
    (hP : mat5Vec k (mat5Vec k baseCenter) = comb (mat5Vec k baseCenter) baseCenter)
    (h1 : (mat5Vec k baseCenter 4).a = 3) :
    ∀ n, 1 ≤ (mat5Vec (mpow k n) baseCenter 4).a ∧
      (mat5Vec (mpow k n) baseCenter 4).a < (mat5Vec (mpow k (n + 1)) baseCenter 4).a := by
  have hrec : ∀ n, mat5Vec (mpow k (n + 2)) baseCenter =
      comb (mat5Vec (mpow k (n + 1)) baseCenter) (mat5Vec (mpow k n) baseCenter) := by
    intro n
    show mat5Vec (mat5Mul (mat5Mul (mpow k n) k) k) baseCenter =
      comb (mat5Vec (mat5Mul (mpow k n) k) baseCenter) (mat5Vec (mpow k n) baseCenter)
    rw [mat5Vec_mul, mat5Vec_mul, hP, mat5Vec_comb, mat5Vec_mul]
  have x0 : (mat5Vec (mpow k 0) baseCenter 4).a = 1 := by
    show (mat5Vec mat5Id baseCenter 4).a = 1
    rw [mat5Vec_id]; rfl
  have x1 : (mat5Vec (mpow k 1) baseCenter 4).a = 3 := by
    show (mat5Vec (mat5Mul mat5Id k) baseCenter 4).a = 3
    rw [mat5_id_mul, h1]
  intro n
  induction n with
  | zero => exact ⟨by rw [x0], by rw [x0, x1]; decide⟩
  | succ n ih =>
    have hr : (mat5Vec (mpow k (n + 1 + 1)) baseCenter 4).a =
        6 * (mat5Vec (mpow k (n + 1)) baseCenter 4).a - (mat5Vec (mpow k n) baseCenter 4).a := by
      have := congrArg (fun v => (v 4).a) (hrec n)
      simpa [comb] using this
    refine ⟨by omega, ?_⟩
    rw [hr]; omega

-- [helper]
theorem mpow_ne_id (k : Mat5)
    (hP : mat5Vec k (mat5Vec k baseCenter) = comb (mat5Vec k baseCenter) baseCenter)
    (h1 : (mat5Vec k baseCenter 4).a = 3) (n : Nat) (hn : 1 ≤ n) : mpow k n ≠ mat5Id := by
  intro h
  obtain ⟨m, rfl⟩ : ∃ m, n = m + 1 := ⟨n - 1, by omega⟩
  have g := height_grow k hP h1 m
  rw [h, mat5Vec_id] at g
  have hb : (baseCenter 4).a = 1 := rfl
  omega

-- [helper]
theorem pell_of (s : Fin 24) (h : pellOK s = true) :
    mat5Vec (counterFrame s) (mat5Vec (counterFrame s) baseCenter) =
      comb (mat5Vec (counterFrame s) baseCenter) baseCenter ∧ (mat5Vec (counterFrame s) baseCenter 4).a = 3 := by
  simp only [pellOK, Bool.and_eq_true, decide_eq_true_eq] at h; exact h

/-- Only cell 0 of a ray is the origin. -/
-- [helper]
theorem cell_id (r : Fin 5) (n : Int) (h : rayCell r n = mat5Id) : n = 0 := by
  rcases n with n | n
  · by_contra hn
    have hn' : 1 ≤ n := by rw [Int.ofNat_eq_natCast] at hn; omega
    obtain ⟨hP, h1⟩ := pell_of _ (pell_slots r).1
    exact mpow_ne_id (kp r) hP h1 n hn' h
  · obtain ⟨hP, h1⟩ := pell_of _ (pell_slots r).2
    exact absurd h (mpow_ne_id (km r) hP h1 (n + 1) (by omega))

-- [helper]
theorem cell_add (r : Fin 5) (n d : Int) : rayCell r (n + d) = mat5Mul (rayCell r n) (rayCell r d) := by
  refine Int.induction_on d ?_ ?_ ?_
  · rw [Int.add_zero, cell_zero, mat5Mul_id']
  · intro i ih
    rw [← Int.add_assoc, ← cell_succ, ih, mat5Mul_assoc', cell_succ]
  · intro i ih
    rw [show n + (-(i : Int) - 1) = n + -(i : Int) - 1 by omega, ← cell_pred, ih, mat5Mul_assoc', cell_pred]

/-- The cells of a ray are pairwise distinct. -/
-- [helper]
theorem cell_inj (r : Fin 5) (n m : Int) (h : rayCell r n = rayCell r m) : n = m := by
  have e1 : rayCell r n = mat5Mul (rayCell r m) (rayCell r (n - m)) := by
    rw [← cell_add]; congr 1; omega
  have e2 : mat5Mul (rayCell r (-m)) (rayCell r m) = mat5Id := by
    rw [← cell_add, show -m + m = 0 by omega, cell_zero]
  have h3 : mat5Mul (rayCell r (-m)) (rayCell r m) =
      mat5Mul (rayCell r (-m)) (mat5Mul (rayCell r m) (rayCell r (n - m))) := by rw [← e1, h]
  rw [← mat5Mul_assoc', e2, mat5_id_mul] at h3
  have := cell_id r (n - m) h3.symm
  omega

/-! ### Configurations on the five rays -/

/-- A slot of one of the five rays. -/
def IsRaySlot (s : Fin 24) : Prop := ∃ r : Fin 5, s = rayPlus r ∨ s = rayMinus r

instance (s : Fin 24) : Decidable (IsRaySlot s) := by unfold IsRaySlot; infer_instance

/-- Every nonzero port lies on a ray: on the plus or minus slot of ray `r` at one of its cells. -/
def OnRays (y : Config) : Prop :=
  ∀ g s, y g s ≠ 0 → ∃ r : Fin 5, ∃ n : Int, g = rayCell r n ∧ (s = rayPlus r ∨ s = rayMinus r)

/-- The glued state read off the honeycomb: cell `n` of ray `r`, on its two slots. -/
def restrict (y : Config) : Glue := fun r n => (y (rayCell r n) (rayPlus r), y (rayCell r n) (rayMinus r))

-- [helper]
theorem dock_off (x : Glue) (s : Fin 24) (hs : ¬ IsRaySlot s) : dock x s = 0 := by
  fin_cases s <;> first | rfl | (exfalso; exact hs (by decide))

-- [helper]
theorem opp_ray : ∀ s : Fin 24, ¬ IsRaySlot s → ¬ IsRaySlot (oppSlot s) := by decide

-- [helper]
theorem cellMap_off (w : Dock) (hw : ∀ s, ¬ IsRaySlot s → w s = 0) (s : Fin 24) (hs : ¬ IsRaySlot s) :
    cellMap w s = 0 := by
  have h1 := hw s hs
  have h2 := hw (oppSlot s) (opp_ray s hs)
  unfold cellMap lineLocal; split_ifs <;> simp [h1, h2, thm_counter_line_vacuum]

-- [helper]
theorem cellMap_line (w : Dock) (s : Fin 24) (h : cellMap w s ≠ 0) : w s ≠ 0 ∨ w (oppSlot s) ≠ 0 := by
  by_contra hc
  rw [not_or, not_not, not_not] at hc
  apply h
  unfold cellMap lineLocal; split_ifs <;> simp [hc.1, hc.2, thm_counter_line_vacuum]

-- [helper]
theorem macro_off (v : Dock) (P : Fin 17) (l r : Nat) (j : Fin 5) (inc : Bool) (e : Fin 17)
    (hv : ∀ s, ¬ IsRaySlot s → v s = 0) (s : Fin 24) (hs : ¬ IsRaySlot s) : (macroFwd v P l r j inc e).1 s = 0 := by
  have n1 : s ≠ rayMinus j := fun h => hs ⟨j, Or.inr h⟩
  have n5 : s ≠ 5 := fun h => hs ⟨3, Or.inl h⟩
  have n8 : s ≠ 8 := fun h => hs ⟨4, Or.inl h⟩
  have hpre : ∀ s', ¬ IsRaySlot s' → preOf v l j inc s' = 0 := by
    intro s' hs'
    have m1 : s' ≠ rayPlus j := fun h => hs' ⟨j, Or.inl h⟩
    have m6 : s' ≠ 6 := fun h => hs' ⟨3, Or.inr h⟩
    have m11 : s' ≠ 11 := fun h => hs' ⟨4, Or.inr h⟩
    unfold preOf; split_ifs <;> simp [m1, m6, m11, hv s' hs']
  have hc := cellMap_off _ hpre s hs
  rw [macroFwd_pre]; split_ifs <;> simp [n1, n5, n8, hc]

/-- The controller writes only on the five rays' slots. -/
-- [helper]
theorem ctrl_off (q : Ctrl) (v : Dock) (hv : ∀ s, ¬ IsRaySlot s → v s = 0) (s : Fin 24) (hs : ¬ IsRaySlot s) :
    (ctrlFwd q v).1 s = 0 := by
  unfold ctrlFwd
  rcases hrow : bennettRow q.phase with n | ⟨j, z, m, e⟩ | ⟨j, inc, e⟩ | _
  · exact cellMap_off v hv s hs
  · dsimp only; split_ifs
    · exact cellMap_off v hv s hs
    · exact macro_off v m 0 0 j false e hv s hs
  · exact macro_off v _ _ _ j inc e hv s hs
  · exact cellMap_off v hv s hs

-- [helper]
theorem sys_onRays (y : Config) (q : Ctrl) (hy : OnRays y) : OnRays (sysStep (y, q)).1 := by
  have hv : ∀ s, ¬ IsRaySlot s → y mat5Id s = 0 := by
    intro s hs; by_contra h; obtain ⟨r, n, -, hr⟩ := hy _ _ h; exact hs ⟨r, hr⟩
  intro h s hne
  simp only [sysStep, stream] at hne
  have hh : h = mat5Mul (mat5Mul h (counterFrame (oppSlot s))) (counterFrame s) := by
    rw [mat5Mul_assoc']
    have := thm_counter_frames_antipodal (oppSlot s)
    rw [(thm_24_facets_geometry.2.1 s).1] at this
    rw [this, mat5Mul_id']
  have hcase : ∀ r : Fin 5, ∀ n : Int, mat5Mul h (counterFrame (oppSlot s)) = rayCell r n →
      (s = rayPlus r ∨ s = rayMinus r) →
      ∃ r' : Fin 5, ∃ n' : Int, h = rayCell r' n' ∧ (s = rayPlus r' ∨ s = rayMinus r') := by
    intro r n hgn hs
    refine ⟨r, ?_⟩
    rcases hs with hs | hs
    · exact ⟨n + 1, by rw [hh, hgn, hs, ← cell_succ]; try rfl, Or.inl hs⟩
    · exact ⟨n - 1, by rw [hh, hgn, hs, ← cell_pred]; try rfl, Or.inr hs⟩
  by_cases hid : mat5Mul h (counterFrame (oppSlot s)) = mat5Id
  · simp only [hid, ↓reduceIte] at hne
    have hs : IsRaySlot s := by by_contra hs; exact hne (ctrl_off q _ hv s hs)
    obtain ⟨r, hr⟩ := hs
    exact hcase r 0 (by rw [hid]; rfl) hr
  · simp only [hid, ↓reduceIte] at hne
    rcases cellMap_line _ s hne with h1 | h1
    · obtain ⟨r, n, hgn, hr⟩ := hy _ s h1
      exact hcase r n hgn hr
    · obtain ⟨r, n, hgn, hr⟩ := hy _ (oppSlot s) h1
      refine hcase r n hgn ?_
      rcases hr with hr | hr
      · right; rw [← opp_plus, ← hr, (thm_24_facets_geometry.2.1 s).1]
      · left; rw [← opp_minus, ← hr, (thm_24_facets_geometry.2.1 s).1]

-- [helper]
theorem dock_restrict (y : Config) (hy : OnRays y) : dock (restrict y) = y mat5Id := by
  funext s
  by_cases hs : IsRaySlot s
  · obtain ⟨r, h | h⟩ := hs <;> subst h
    · rw [dock_plus]; rfl
    · rw [dock_minus]; rfl
  · rw [dock_off _ s hs]
    by_contra h
    obtain ⟨r, n, -, hr⟩ := hy _ _ (Ne.symm h)
    exact hs ⟨r, hr⟩

-- [helper]
theorem sys_restrict (y : Config) (q : Ctrl) (hy : OnRays y) :
    glueStep (restrict y, q) = (restrict (sysStep (y, q)).1, (sysStep (y, q)).2) := by
  have hd := dock_restrict y hy
  refine Prod.ext ?_ (by simp [sysStep, glueStep, hd])
  funext r n
  have e1 : rayCell r (n - 1) = mat5Id ↔ n - 1 = 0 := ⟨cell_id r _, fun h => by rw [h]; rfl⟩
  have e2 : rayCell r (n + 1) = mat5Id ↔ n + 1 = 0 := ⟨cell_id r _, fun h => by rw [h]; rfl⟩
  have c1 : mat5Mul (rayCell r n) (counterFrame (oppSlot (rayPlus r))) = rayCell r (n - 1) := by
    rw [opp_plus]; exact cell_pred r n
  have c2 : mat5Mul (rayCell r n) (counterFrame (oppSlot (rayMinus r))) = rayCell r (n + 1) := by
    rw [opp_minus]; exact cell_succ r n
  simp only [restrict, sysStep, stream, glueStep, hd, c1, c2, rayOut, e1, e2]
  by_cases h1 : n - 1 = 0 <;> by_cases h2 : n + 1 = 0 <;> simp [h1, h2, cellMap_plus, cellMap_minus]

/-- The reduction, run by run: on configurations supported on the five rays, `k` beats of the honeycomb system
    read off the rays are `k` beats of the glued system, and the support stays on the rays. -/
-- [helper]
theorem sys_run (k : Nat) : ∀ (y : Config) (q : Ctrl), OnRays y →
    OnRays (sysStep^[k] (y, q)).1 ∧
      glueStep^[k] (restrict y, q) = (restrict (sysStep^[k] (y, q)).1, (sysStep^[k] (y, q)).2) := by
  induction k with
  | zero => intro y q hy; exact ⟨hy, rfl⟩
  | succ k ih =>
    intro y q hy
    have := ih (sysStep (y, q)).1 (sysStep (y, q)).2 (sys_onRays y q hy)
    rw [Prod.mk.eta] at this
    simp only [Function.iterate_succ_apply, sys_restrict y q hy]
    exact this

-- [helper]
theorem faithful (y1 y2 : Config) (h1 : OnRays y1) (h2 : OnRays y2) (h : restrict y1 = restrict y2) : y1 = y2 := by
  funext g s
  by_cases hz : y1 g s = 0 ∧ y2 g s = 0
  · rw [hz.1, hz.2]
  · have : ∃ r : Fin 5, ∃ n : Int, g = rayCell r n ∧ (s = rayPlus r ∨ s = rayMinus r) := by
      rcases not_and_or.1 hz with a | a
      · exact h1 g s a
      · exact h2 g s a
    obtain ⟨r, n, rfl, hr⟩ := this
    have e := congrFun (congrFun h r) n
    simp only [restrict, Prod.mk.injEq] at e
    rcases hr with rfl | rfl
    · exact e.1
    · exact e.2

/-! ### The encoded seed -/

/-- The encoded seed on the honeycomb: one `M` on the minus port of cell `k^(2 c)` of each ray (`c` its counter
    value; the park rays 3 and 4 hold value 0, so their `M` is on the origin's ports 6 and 11). Five particles. -/
def seed (cs : Fin 5 → Nat) : Config := fun g s =>
  if ∃ r : Fin 5, g = rayCell r (2 * (cs r : Int)) ∧ s = rayMinus r then 1 else 0

-- [helper]
theorem seed_onRays (cs : Fin 5 → Nat) : OnRays (seed cs) := by
  intro g s h
  unfold seed at h
  split_ifs at h with hc
  · obtain ⟨r, h1, h2⟩ := hc
    exact ⟨r, _, h1, Or.inr h2⟩
  · exact absurd rfl h

-- [helper]
theorem plus_ne_minus : ∀ r r' : Fin 5, rayPlus r ≠ rayMinus r' := by decide

-- [helper]
theorem minus_inj : ∀ r r' : Fin 5, rayMinus r = rayMinus r' → r = r' := by decide

-- [helper]
theorem toRay_counter (c : Nat) (n : Int) :
    toRay (counter c) n = (0, if n = 2 * (c : Int) then 1 else 0) := by
  by_cases h : n = 2 * (c : Int)
  · subst h; simp [toRay, portSym, counter]
  · simp [toRay, portSym, counter, h, Ne.symm h]

-- [helper]
theorem restrict_seed (cs : Fin 5 → Nat) : restrict (seed cs) = enc cs 0 := by
  funext r n
  have hp : ¬ ∃ r' : Fin 5, rayCell r n = rayCell r' (2 * (cs r' : Int)) ∧ rayPlus r = rayMinus r' :=
    fun ⟨r', _, h⟩ => plus_ne_minus r r' h
  have hm : (∃ r' : Fin 5, rayCell r n = rayCell r' (2 * (cs r' : Int)) ∧ rayMinus r = rayMinus r') ↔
      n = 2 * (cs r : Int) := by
    constructor
    · rintro ⟨r', h1, h2⟩
      obtain rfl := minus_inj r r' h2
      exact cell_inj r _ _ h1
    · intro h; exact ⟨r, by rw [h], rfl⟩
  simp only [restrict, seed, enc, cnt, Nat.zero_mod, ↓reduceIte, toRay_counter, hp, hm]

/-! ## The headline theorems -/

/-- Headline (the reduction to five lines): on configurations whose nonzero ports lie on the five rays, one beat of
    the honeycomb system `U_sys` keeps them on the rays and, read off the rays, is one beat of the glued system;
    a configuration on the rays is determined by its rays; and the encoded seed is on the rays and reads as the
    glued encoding. Lines of different rays never interact, even at a shared cell, because `L` acts line by line;
    only the origin couples them, through the controller. -/
theorem thm_bennett_reduction :
    (∀ (y : Config) (q : Ctrl), OnRays y →
      OnRays (sysStep (y, q)).1 ∧ glueStep (restrict y, q) = (restrict (sysStep (y, q)).1, (sysStep (y, q)).2)) ∧
    (∀ y1 y2 : Config, OnRays y1 → OnRays y2 → restrict y1 = restrict y2 → y1 = y2) ∧
    (∀ cs : Fin 5 → Nat, OnRays (seed cs) ∧ restrict (seed cs) = enc cs 0) :=
  ⟨fun y q hy => ⟨sys_onRays y q hy, sys_restrict y q hy⟩, faithful,
    fun cs => ⟨seed_onRays cs, restrict_seed cs⟩⟩

/-- Headline (the cells of a ray are distinct): for the five rays, `k_s² c0 = 6 k_s c0 - c0` on both slots, so the
    heights `h_n` of `k_s^n c0` follow `h_(n+2) = 6 h_(n+1) - h_n` from `1, 3` and grow strictly; hence only cell 0 is
    the origin and `n ↦ rayCell r n` is injective on `ℤ`. -/
theorem thm_bennett_ray_cells :
    (∀ r : Fin 5, pellOK (rayPlus r) = true ∧ pellOK (rayMinus r) = true) ∧
    (∀ (r : Fin 5) (n : Nat), (mat5Vec (mpow (kp r) n) baseCenter 4).a < (mat5Vec (mpow (kp r) (n + 1)) baseCenter 4).a) ∧
    (∀ (r : Fin 5) (n : Int), rayCell r n = mat5Id ↔ n = 0) ∧
    (∀ (r : Fin 5) (n m : Int), rayCell r n = rayCell r m → n = m) := by
  refine ⟨pell_slots, fun r n => ?_, fun r n => ⟨cell_id r n, fun h => by rw [h]; rfl⟩, cell_inj⟩
  obtain ⟨hP, h1⟩ := pell_of _ (pell_slots r).1
  exact (height_grow (kp r) hP h1 n).2

/-- Headline (Bennett on the glued five rays, with reversal): from `(c1, c2, 0)` at controller `start`, the glued
    system reaches `(c1, c2 + 2 c1, 0)` at `haltEven` after exactly `bennettTime c1 c2 = 16 c1² + 8 c1 c2 + 60 c1 + 6`
    beats, and at every one of those beats the inverse controller undoes the origin. -/
theorem thm_bennett_glued (c1 c2 : Nat) :
    glueStep^[bennettTime c1 c2] (enc (cv c1 c2 0) 0, ⟨0, 0, 0⟩) = (enc (cv c1 (c2 + 2 * c1) 0) 0, ⟨16, 0, 0⟩) ∧
    ∀ t < bennettTime c1 c2, Rev (glueStep^[t] (enc (cv c1 c2 0) 0, ⟨0, 0, 0⟩)) :=
  bennett_path c1 c2

/-- Headline (the closed-form time): `bennettTime c1 c2 = 16 c1² + 8 c1 c2 + 60 c1 + 6`, always even, and 6, 354,
    746 on the three runs the code checks, `(0, 2)`, `(3, 1)`, `(5, 1)`. -/
theorem thm_bennett_time :
    (∀ c1 c2 : Nat, bennettTime c1 c2 = 2 * (8 * c1 * c1 + 4 * c1 * c2 + 30 * c1 + 3)) ∧
    bennettTime 0 2 = 6 ∧ bennettTime 3 1 = 354 ∧ bennettTime 5 1 = 746 :=
  ⟨fun c1 c2 => by unfold bennettTime; ring, by decide, by decide, by decide⟩

/-- Headline (Bennett's program on the honeycomb, for every input): from the encoded seed of `(c1, c2, 0)`, the
    coupled system `U_sys` (the origin controller on cell 0, `U_rev` on every other cell) reaches the encoded seed of
    `(c1, c2 + 2 c1, 0)` at `haltEven` after exactly `bennettTime c1 c2` beats, an even number. -/
theorem thm_bennett_counter (c1 c2 : Nat) :
    sysStep^[bennettTime c1 c2] (seed (cv c1 c2 0), ⟨0, 0, 0⟩) = (seed (cv c1 (c2 + 2 * c1) 0), ⟨16, 0, 0⟩) ∧
    bennettTime c1 c2 % 2 = 0 := by
  refine ⟨?_, by rw [thm_bennett_time.1]; exact Nat.mul_mod_right 2 _⟩
  obtain ⟨hon, hrun⟩ := sys_run (bennettTime c1 c2) (seed (cv c1 c2 0)) ⟨0, 0, 0⟩ (seed_onRays _)
  rw [restrict_seed, (bennett_path c1 c2).1] at hrun
  have e1 : restrict (sysStep^[bennettTime c1 c2] (seed (cv c1 c2 0), ⟨0, 0, 0⟩)).1 =
      restrict (seed (cv c1 (c2 + 2 * c1) 0)) := by
    rw [restrict_seed]; exact (Prod.mk.inj hrun).1.symm
  exact Prod.ext (faithful _ _ hon (seed_onRays _) e1) (Prod.mk.inj hrun).2.symm

/-- Headline (reversal along the run): the inverse `V = sysInv` undoes every beat of the run from the encoded seed,
    `V (U_sys x_(t+1)) = x_t` for `t < bennettTime c1 c2`. This is reversal along reachable runs only: `U_sys` is not
    injective on all states, and nothing here says it is. -/
theorem thm_bennett_reversal (c1 c2 : Nat) :
    ∀ t < bennettTime c1 c2,
      sysInv (sysStep^[t + 1] (seed (cv c1 c2 0), ⟨0, 0, 0⟩)) = sysStep^[t] (seed (cv c1 c2 0), ⟨0, 0, 0⟩) := by
  intro t ht
  obtain ⟨hon, hrun⟩ := sys_run t (seed (cv c1 c2 0)) ⟨0, 0, 0⟩ (seed_onRays _)
  rw [restrict_seed] at hrun
  have hrev := (bennett_path c1 c2).2 t ht
  rw [hrun] at hrev
  unfold Rev at hrev
  simp only [dock_restrict _ hon] at hrev
  rw [Function.iterate_succ_apply']
  have := sys_inv_step _ _ hrev
  rwa [Prod.mk.eta] at this

end BennettCounter3434

end Compute

end Vibe
